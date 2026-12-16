// mysql2 en la caja (D142): la misma forma de usarlo (createConnection, createPool, execute, query, transacciones) sobre un
// SQLite en memoria (sql.js en JavaScript puro: la política de la caja no admite WebAssembly y no se afloja). Los errores
// salen con el código y el mensaje de MySQL. Lo que cambia respecto de MySQL está en docs/NODE-EXPRESS.md § 7.
import initSqlJs from 'sql.js/dist/sql-asm.js';
import { Buffer } from 'buffer';
import { EventEmitter } from 'events';
import sqlstring from 'sqlstring';
import { closing, columnSql, createTable, INTS, is, literal, name, near, quote, readColumn, render, splitCommas, SqlError, statements, syntaxError, tokenize } from './mysql-sql.js';

const LOCK_WAIT = 50000;
let lib = null;
let server = null;
/** Cada consulta que llega a la base, para el tablero. */
export const onQuery = { ran: () => {} };

const pad = (n, size = 2) => String(n).padStart(size, '0');
const stamp = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
const plain = (text) => String(text).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const like = (pattern, text) => {
    if (pattern === null || text === null) return null;
    const rule = plain(pattern).replace(/\\([%_])|([%_])|([.*+?^${}()|[\]\\])/g, (all, escaped, wild, special) => (escaped ? escaped : wild === '%' ? '[\\s\\S]*' : wild ? '[\\s\\S]' : `\\${special}`));
    return new RegExp(`^${rule}$`).test(plain(text)) ? 1 : 0;
};
const FORMATS = { Y: '%Y', y: '%Y', m: '%m', c: '%m', d: '%d', e: '%d', H: '%H', i: '%M', s: '%S', S: '%S', T: '%H:%M:%S' };

/** El servidor de base de datos: las bases, sus tablas y el usuario que puede entrar. */
class Servidor {
    constructor(users) {
        this.users = new Map(users);
        this.databases = new Map();
        this.owner = null; // la conexión con una transacción abierta
        this.waiting = [];
    }

    database(key) {
        if (!this.databases.has(key)) {
            const db = new lib.Database();
            const base = { name: key, db, tables: new Map(), lastId: 0 };
            db.run('PRAGMA foreign_keys = ON');
            db.create_function('ahora', () => stamp(new Date()));
            db.create_function('hoy', () => stamp(new Date()).slice(0, 10));
            db.create_function('azar', () => Math.random());
            db.create_function('ultimo_id', () => base.lastId);
            db.create_function('base_actual', () => key);
            db.create_function('mayusculas', (v) => (v === null ? null : String(v).toUpperCase()));
            db.create_function('minusculas', (v) => (v === null ? null : String(v).toLowerCase()));
            db.create_function('formato_fecha', (v) => String(v).replace(/%(\w)/g, (all, k) => FORMATS[k] ?? all));
            db.create_function('orden', (v) => (typeof v === 'string' ? plain(v) : v));
            db.create_function('like', (pattern, text) => like(pattern, text));
            db.create_function('regexp', (pattern, text) => (text === null ? null : new RegExp(pattern, 'i').test(String(text)) ? 1 : 0));
            this.databases.set(key, base);
        }
        return this.databases.get(key);
    }

    /** Espera a que otra conexión termine su transacción (MySQL bloquea las filas; acá, la base). */
    async turn(connection) {
        if (!this.owner || this.owner === connection) return;
        await new Promise((resolve, reject) => {
            const waiter = { resolve: () => (clearTimeout(timer), resolve()) };
            const timer = setTimeout(() => {
                this.waiting = this.waiting.filter((w) => w !== waiter);
                reject(new SqlError('ER_LOCK_WAIT_TIMEOUT', 1205, 'HY000', 'Lock wait timeout exceeded; try restarting transaction'));
            }, LOCK_WAIT);
            this.waiting.push(waiter);
        });
        return this.turn(connection);
    }

    release(connection) {
        if (this.owner !== connection) return;
        this.owner = null;
        const ready = this.waiting;
        this.waiting = [];
        for (const waiter of ready) waiter.resolve();
    }
}

class ResultSetHeader {
    constructor(values = {}) {
        Object.assign(this, { fieldCount: 0, affectedRows: 0, insertId: 0, info: '', serverStatus: 2, warningStatus: 0, ...values });
    }
}

const findTable = (base, key) => [...base.tables.values()].find((t) => t.name === key);
const findColumn = (table, key) => table?.columns.find((c) => c.name.toLowerCase() === String(key).toLowerCase());
const same = (a, b) => a === b || (typeof a === 'string' && typeof b === 'string' && a.toLowerCase() === b.toLowerCase());

/** Las tablas que nombra la consulta, con su alias (para saber de qué tipo es cada columna). */
function sources(tokens, base) {
    const found = [];
    tokens.forEach((token, i) => {
        if (!(is(token, 'FROM', 'JOIN', 'UPDATE', 'INTO') || (is(token, ',') && found.length && !found.closed))) return;
        let at = i + 1;
        if (is(tokens[at + 1], '.')) at += 2;
        const table = name(tokens[at]) && findTable(base, name(tokens[at]));
        if (is(token, ',') && !table) return;
        if (!table) return;
        let alias = tokens[at + 1];
        if (is(alias, 'AS')) alias = tokens[at + 2];
        const word = name(alias);
        found.push({ table, alias: word && !is(alias, 'ON', 'WHERE', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'CROSS', 'GROUP', 'ORDER', 'LIMIT', 'SET', 'HAVING', 'USING', 'UNION', 'VALUES', 'FOR') ? word : table.name });
    });
    return found;
}

/** El tipo de una expresión del SELECT: { kind: 'DECIMAL', scale } … o null si es común. */
function typeOf(tokens, tables) {
    const lookup = (parts) => {
        if (parts.length === 3 && is(parts[1], '.')) return findColumn(tables.find((s) => same(s.alias, name(parts[0])))?.table, name(parts[2]));
        if (parts.length === 1 && name(parts[0])) return tables.map((s) => findColumn(s.table, name(parts[0]))).find(Boolean);
        return null;
    };
    const column = lookup(tokens);
    if (column) return { kind: column.type, scale: Number(column.args[1] ?? 0) };
    if (is(tokens[0], 'SUM', 'AVG') && is(tokens[1], '(') && is(tokens.at(-1), ')') && closing(tokens, 1) === tokens.length - 1) {
        const inner = typeOf(tokens.slice(2, -1).filter((t) => !is(t, 'DISTINCT')), tables);
        if (['FLOAT', 'DOUBLE', 'REAL'].includes(inner?.kind)) return null;
        const scale = inner?.kind === 'DECIMAL' ? inner.scale : 0;
        return { kind: 'DECIMAL', scale: is(tokens[0], 'AVG') ? scale + 4 : scale, loose: !inner };
    }
    if (is(tokens[0], 'MIN', 'MAX') && is(tokens[1], '(')) return typeOf(tokens.slice(2, -1), tables);
    if (is(tokens[0], 'NOW', 'CURRENT_TIMESTAMP', 'SYSDATE')) return { kind: 'DATETIME' };
    if (is(tokens[0], 'CURDATE', 'CURRENT_DATE')) return { kind: 'DATE' };
    const whole = is(tokens[1], '(') && closing(tokens, 1) === tokens.length - 1;
    if (whole && is(tokens[0], 'DATE')) return { kind: 'DATE' };
    if (whole && is(tokens[0], 'DATE_ADD', 'DATE_SUB')) return { kind: 'DATETIME' };
    if (whole && is(tokens[0], 'ROUND')) {
        const [body, places] = splitCommas(tokens.slice(2, -1));
        return typeOf(body, tables)?.kind === 'DECIMAL' ? { kind: 'DECIMAL', scale: Number(places?.[0]?.v ?? 0) } : null;
    }
    if (whole && is(tokens[0], 'COALESCE', 'IFNULL')) {
        const all = splitCommas(tokens.slice(2, -1)).map((part) => typeOf(part, tables));
        return all[0]?.kind === 'DECIMAL' ? all[0] : null;
    }
    if (tokens.length === 1 && tokens[0].t === 'num') return { kind: tokens[0].v.includes('.') ? 'DECIMAL' : 'INT', scale: tokens[0].v.split('.')[1]?.length ?? 0 };
    if (is(tokens[0], '(') && closing(tokens, 0) === tokens.length - 1) return typeOf(tokens.slice(1, -1), tables);
    // Una cuenta: con decimales (o una división) MySQL contesta DECIMAL, que llega como texto.
    let depth = 0;
    let at = -1;
    tokens.forEach((t, i) => {
        if (is(t, '(')) depth++;
        if (is(t, ')')) depth--;
        if (depth === 0 && i > 0 && is(t, '+', '-', '*', '/') && (at < 0 || is(t, '+', '-') || !is(tokens[at], '+', '-'))) at = i;
    });
    if (at < 0) return null;
    const [left, right] = [typeOf(tokens.slice(0, at), tables), typeOf(tokens.slice(at + 1), tables)];
    const number = (type) => type && (type.kind === 'DECIMAL' || INTS[type.kind]);
    if (!number(left) || !number(right)) return null;
    const [a, b] = [left, right].map((type) => (type.kind === 'DECIMAL' ? type.scale : 0));
    if (is(tokens[at], '/')) return { kind: 'DECIMAL', scale: a + 4 };
    if (left.kind !== 'DECIMAL' && right.kind !== 'DECIMAL') return { kind: 'INT', scale: 0 };
    return { kind: 'DECIMAL', scale: is(tokens[at], '*') ? a + b : Math.max(a, b) };
}

/** Los tipos de las columnas que devuelve un SELECT, en orden, y el nombre que les da MySQL. */
function resultTypes(tokens, base) {
    const tables = sources(tokens, base);
    let depth = 0;
    let end = tokens.length;
    for (let i = 1; i < tokens.length; i++) {
        if (is(tokens[i], '(')) depth++;
        if (is(tokens[i], ')')) depth--;
        if (depth === 0 && is(tokens[i], 'FROM', 'LIMIT', 'UNION', 'WHERE')) {
            end = i;
            break;
        }
    }
    const items = splitCommas(tokens.slice(is(tokens[1], 'DISTINCT', 'ALL') ? 2 : 1, end));
    return items.flatMap((item) => {
        if (is(item.at(-1), '*') && item.length <= 3) {
            const from = item.length === 3 ? tables.filter((s) => same(s.alias, name(item[0]))) : tables;
            return from.flatMap((s) => s.table.columns.map((c) => ({ kind: c.type, scale: Number(c.args[1] ?? 0), name: c.name })));
        }
        const as = item.findIndex((t, i) => i > 0 && is(t, 'AS'));
        const alias = as > 0 ? item[as + 1]?.v : item.length > 1 && (item.at(-1).t === 'id' || item.at(-1).t === 'word') && !is(item.at(-2), '.', '+', '-', '*', '/') && !is(item.at(-1), 'END') ? item.at(-1).v : null;
        const body = as > 0 ? item.slice(0, as) : alias !== null ? item.slice(0, -1) : item;
        const label = alias ?? (body.length === 1 || (body.length === 3 && is(body[1], '.')) ? body.at(-1).v : body.map((t, i) => (i && t.gap ? ' ' : '') + t.raw).join(''));
        return [{ ...(typeOf(body, tables) ?? { kind: null }), name: label }];
    });
}

function convert(value, type) {
    if (value === null || value === undefined) return null;
    if (value instanceof Uint8Array) return Buffer.from(value);
    switch (type?.kind) {
        case 'DECIMAL': return typeof value === 'number' ? value.toFixed(type.scale || (type.loose && !Number.isInteger(value) ? 2 : 0)) : value;
        case 'DATE':
        case 'DATETIME':
        case 'TIMESTAMP': {
            const m = String(value).match(/^(\d+)-(\d+)-(\d+)(?:[ T](\d+):(\d+)(?::(\d+))?)?/);
            return m ? new Date(Number(m[1]), m[2] - 1, Number(m[3]), Number(m[4] ?? 0), Number(m[5] ?? 0), Number(m[6] ?? 0)) : value;
        }
        case 'JSON': return JSON.parse(value);
        default: return value;
    }
}

/** ORDER BY de un texto: como MySQL, sin distinguir mayúsculas ni tildes. */
function sortable(tokens, tables) {
    if (tokens.some((t) => is(t, 'UNION'))) return tokens;
    let depth = 0;
    const start = tokens.findIndex((t, i) => {
        if (is(t, '(')) depth++;
        if (is(t, ')')) depth--;
        return depth === 0 && is(t, 'ORDER') && is(tokens[i + 1], 'BY');
    });
    if (start < 0) return tokens;
    let end = tokens.findIndex((t, i) => i > start && is(t, 'LIMIT', 'FOR'));
    if (end < 0) end = tokens.length;
    const word = (v) => ({ t: 'word', v, raw: v, gap: true });
    const op = (v) => ({ t: 'op', v, raw: v, gap: false });
    const items = splitCommas(tokens.slice(start + 2, end)).map((item) => {
        const direction = is(item.at(-1), 'ASC', 'DESC') ? [item.at(-1)] : [];
        const body = direction.length ? item.slice(0, -1) : item;
        const plainName = (body.length === 1 && name(body[0])) || (body.length === 3 && is(body[1], '.'));
        const numeric = plainName && !['CHAR', 'VARCHAR', 'TEXT', 'ENUM', undefined].includes(typeOf(body, tables)?.kind);
        return plainName && !numeric ? [word('orden'), op('('), ...body, op(')'), ...direction] : item;
    });
    return [...tokens.slice(0, start + 2), ...items.flatMap((item, i) => (i ? [op(','), ...item] : item)), ...tokens.slice(end)];
}

/** Los valores que quiso guardar un INSERT o un UPDATE, por columna (para contar el error como MySQL). */
function attempted(tokens, params, base) {
    const values = new Map();
    let used = 0;
    const read = (part) => {
        const count = part.filter((t) => t.t === 'param').length;
        const value = part.length === 1 && part[0].t === 'param' ? params[used] : part.length === 1 && part[0].t !== 'word' ? (part[0].t === 'num' ? Number(part[0].v) : part[0].v) : undefined;
        used += count;
        return value;
    };
    const rows = [];
    if (is(tokens[0], 'INSERT', 'REPLACE')) {
        const into = tokens.findIndex((t) => is(t, 'INTO'));
        const table = findTable(base, name(tokens[into + 1]));
        const open = is(tokens[into + 2], '(') ? into + 2 : -1;
        const columns = open > 0 ? splitCommas(tokens.slice(open + 1, closing(tokens, open))).map(([t]) => t?.v) : table?.columns.map((c) => c.name) ?? [];
        let at = tokens.findIndex((t) => is(t, 'VALUES', 'VALUE'));
        while (at > 0 && is(tokens[at + 1], '(')) {
            const end = closing(tokens, at + 1);
            rows.push(new Map(splitCommas(tokens.slice(at + 2, end)).map((part, i) => [String(columns[i]).toLowerCase(), read(part)])));
            at = end + 1;
        }
        return { table, columns, rows, insert: true };
    }
    if (is(tokens[0], 'UPDATE')) {
        const set = tokens.findIndex((t) => is(t, 'SET'));
        let end = tokens.findIndex((t, i) => i > set && is(t, 'WHERE', 'ORDER', 'LIMIT'));
        if (end < 0) end = tokens.length;
        for (const part of splitCommas(tokens.slice(set + 1, end))) {
            const eq = part.findIndex((t) => is(t, '='));
            values.set(String(part[eq - 1]?.v).toLowerCase(), read(part.slice(eq + 1)));
        }
        rows.push(values);
        return { table: findTable(base, name(tokens[1])), columns: [...values.keys()], rows, insert: false };
    }
    return { table: findTable(base, name(tokens.find((t, i) => i > 0 && is(tokens[i - 1], 'FROM')))), columns: [], rows, insert: false };
}

/** El error de SQLite, contado como lo cuenta MySQL. */
function translateError(error, { tokens, params, base, sql }) {
    if (error instanceof SqlError) return Object.assign(error, { sql });
    const text = String(error?.message ?? error);
    const make = (code, errno, state, message) => new SqlError(code, errno, state, message, sql);
    let m;
    if ((m = text.match(/^no such table: (?:main\.)?(.+)/))) return make('ER_NO_SUCH_TABLE', 1146, '42S02', `Table '${base.name}.${m[1]}' doesn't exist`);
    if ((m = text.match(/^no such column: (.+)/) ?? text.match(/has no column named (.+)/))) {
        const last = m[1].replace(/"/g, '').split(' - ')[0];
        const at = tokens.findIndex((t) => t.v === last.split('.').at(-1));
        const before = (word) => tokens.findIndex((t) => is(t, word));
        const place = before('ORDER') >= 0 && at > before('ORDER') ? 'order clause' : before('WHERE') >= 0 && at > before('WHERE') ? 'where clause' : before('ON') >= 0 && at > before('ON') && is(tokens[0], 'SELECT') ? 'on clause' : 'field list';
        return make('ER_BAD_FIELD_ERROR', 1054, '42S22', `Unknown column '${last}' in '${place}'`);
    }
    if ((m = text.match(/^ambiguous column name: (.+)/))) return make('ER_NON_UNIQ_ERROR', 1052, '23000', `Column '${m[1]}' in field list is ambiguous`);
    if ((m = text.match(/near "([^"]*)": syntax error/))) {
        const at = tokens.findIndex((t) => t.raw === m[1] || t.v === m[1]);
        return syntaxError(at < 0 ? m[1] : near(tokens, at), sql);
    }
    if (/incomplete input/.test(text)) return syntaxError('', sql);
    if (/values for \d+ columns|has \d+ columns but \d+ values/.test(text)) return make('ER_WRONG_VALUE_COUNT_ON_ROW', 1136, '21S01', "Column count doesn't match value count at row 1");
    if ((m = text.match(/no such function: (.+)/))) return make('ER_SP_DOES_NOT_EXIST', 1305, '42000', `FUNCTION ${base.name}.${m[1]} does not exist`);

    const tried = attempted(tokens, params, base);
    const valueOf = (column) => tried.rows.map((row) => row.get(column.toLowerCase())).find((v) => v !== undefined);
    if ((m = text.match(/^UNIQUE constraint failed: (.+)/))) {
        const columns = m[1].split(', ').map((c) => c.split('.').at(-1));
        const table = m[1].split('.')[0];
        const schema = findTable(base, table);
        const key = schema && same(columns.join(), schema.primary.join()) ? 'PRIMARY' : schema?.uniques.find((u) => same(u.columns.join(), columns.join()))?.name ?? columns[0];
        // Con varias filas, la que choca: la que ya está en la tabla o la repetida.
        const row = tried.rows.find((r) => {
            try {
                return base.db.exec(`SELECT 1 FROM ${quote(table)} WHERE ${columns.map((c) => `${quote(c)} = ?`).join(' AND ')}`, columns.map((c) => bind(r.get(c.toLowerCase())))).length > 0;
            } catch {
                return false;
            }
        }) ?? tried.rows.at(-1);
        return make('ER_DUP_ENTRY', 1062, '23000', `Duplicate entry '${columns.map((c) => row?.get(c.toLowerCase()) ?? '').join('-')}' for key '${table}.${key}'`);
    }
    if ((m = text.match(/^NOT NULL constraint failed: \S+\.(\S+)/))) {
        const given = tried.columns.some((c) => same(c, m[1]));
        return given || !tried.insert
            ? make('ER_BAD_NULL_ERROR', 1048, '23000', `Column '${m[1]}' cannot be null`)
            : make('ER_NO_DEFAULT_FOR_FIELD', 1364, 'HY000', `Field '${m[1]}' doesn't have a default value`);
    }
    if (/^FOREIGN KEY constraint failed/.test(text)) {
        const clause = (table, f) => `(\`${base.name}\`.\`${table}\`, CONSTRAINT \`${f.name}\` FOREIGN KEY (${f.columns.map((c) => `\`${c}\``).join(', ')}) REFERENCES \`${f.table}\` (${f.to.map((c) => `\`${c}\``).join(', ')}))`;
        const child = is(tokens[0], 'INSERT', 'REPLACE', 'UPDATE') && tried.table?.foreigns.find((f) => f.columns.some((c) => {
            const value = valueOf(c);
            return value !== undefined && value !== null && base.db.exec(`SELECT 1 FROM ${quote(f.table)} WHERE ${quote(f.to[0])} = ?`, [bind(value)]).length === 0;
        }));
        if (child) return make('ER_NO_REFERENCED_ROW_2', 1452, '23000', `Cannot add or update a child row: a foreign key constraint fails ${clause(tried.table.name, child)}`);
        for (const table of base.tables.values()) {
            const f = table.foreigns.find((x) => x.table === tried.table?.name);
            if (f) return make('ER_ROW_IS_REFERENCED_2', 1451, '23000', `Cannot delete or update a parent row: a foreign key constraint fails ${clause(table.name, f)}`);
        }
        return make('ER_NO_REFERENCED_ROW_2', 1452, '23000', 'Cannot add or update a child row: a foreign key constraint fails');
    }
    if ((m = text.match(/^CHECK constraint failed: (\w+):(.+)/))) {
        const [, kind, column] = m;
        const value = valueOf(column);
        if (kind === 'largo') return make('ER_DATA_TOO_LONG', 1406, '22001', `Data too long for column '${column}' at row 1`);
        if (kind === 'opciones') return make('WARN_DATA_TRUNCATED', 1265, '01000', `Data truncated for column '${column}' at row 1`);
        if (kind === 'entero') return make('ER_TRUNCATED_WRONG_VALUE_FOR_FIELD', 1366, 'HY000', `Incorrect integer value: '${value}' for column '${column}' at row 1`);
        if (kind === 'decimal') return make('ER_TRUNCATED_WRONG_VALUE_FOR_FIELD', 1366, 'HY000', `Incorrect decimal value: '${value}' for column '${column}' at row 1`);
        if (kind === 'fecha') return make('ER_TRUNCATED_WRONG_VALUE', 1292, '22007', `Incorrect datetime value: '${value}' for column '${column}' at row 1`);
        if (kind === 'rango') return make('ER_WARN_DATA_OUT_OF_RANGE', 1264, '22003', `Out of range value for column '${column}' at row 1`);
        if (kind === 'json') return make('ER_INVALID_JSON_TEXT', 3140, '22032', `Invalid JSON text: "Invalid value." at position 0 in value for column '${tried.table?.name}.${column}'.`);
        return make('ER_CHECK_CONSTRAINT_VIOLATED', 3819, 'HY000', `Check constraint '${column}' is violated.`);
    }
    return make('ER_UNKNOWN_ERROR', 1105, 'HY000', text);
}

/** Un valor de JavaScript como lo guarda la base. */
function bind(value) {
    if (value === undefined || value === null) return null;
    if (typeof value === 'boolean') return value ? 1 : 0;
    if (typeof value === 'bigint') return Number(value);
    if (value instanceof Date) return stamp(value);
    if (value instanceof Uint8Array) return value;
    if (typeof value === 'object') return JSON.stringify(value);
    return value;
}

const table2 = (tokens, at) => (is(tokens[at + 1], '.') ? name(tokens[at + 2]) : name(tokens[at]));

/** Corre una sentencia en la base de esa conexión. Devuelve lo mismo que mysql2: [filas, columnas] o [cabecera, undefined]. */
function run(connection, tokens, params, sql) {
    const base = connection.base;
    const ok = (values) => [new ResultSetHeader(values), undefined];
    if (is(tokens[0], 'CREATE') && is(tokens[1], 'USER')) {
        const by = tokens.findIndex((t) => is(t, 'BY'));
        const who = tokens[is(tokens[2], 'IF') ? 5 : 2];
        if (!server.users.has(who.v)) server.users.set(who.v, by > 0 ? tokens[by + 1].v : '');
        return ok();
    }
    const first = tokens[0];
    const context = { tokens, params, base, sql };

    if (is(first, 'USE')) {
        const key = name(tokens[1]);
        if (!server.databases.has(key)) throw new SqlError('ER_BAD_DB_ERROR', 1049, '42000', `Unknown database '${key}'`, sql);
        connection.base = server.database(key);
        return ok();
    }
    if (is(first, 'CREATE', 'DROP') && is(tokens[1], 'DATABASE', 'SCHEMA')) {
        const key = name(tokens[is(tokens[2], 'IF') ? (is(first, 'CREATE') ? 5 : 4) : 2]);
        if (is(first, 'CREATE')) server.database(key);
        else server.databases.delete(key);
        return ok({ affectedRows: 1 });
    }
    if (is(first, 'GRANT', 'REVOKE', 'FLUSH', 'SET') || (is(first, 'CREATE', 'ALTER', 'DROP') && is(tokens[1], 'USER'))) return ok();
    if (!base) throw new SqlError('ER_NO_DB_ERROR', 1046, '3D000', 'No database selected', sql);
    const { db } = base;

    if (is(first, 'START', 'BEGIN')) {
        connection.begin();
        return ok();
    }
    if (is(first, 'COMMIT', 'ROLLBACK')) {
        connection.finish(is(first, 'COMMIT'));
        return ok();
    }
    if (is(first, 'SHOW')) {
        if (is(tokens[1], 'TABLES')) return [[...base.tables.keys()].sort().map((t) => ({ [`Tables_in_${base.name}`]: t })), []];
        if (is(tokens[1], 'DATABASES')) return [[...server.databases.keys()].sort().map((Database) => ({ Database })), []];
        if (is(tokens[1], 'COLUMNS')) return describe(base, table2(tokens, 3), sql);
        throw new Error('La base de la caja no conoce esa orden SHOW. En tu MySQL sí anda.');
    }
    if (is(first, 'DESCRIBE', 'DESC') || (is(first, 'EXPLAIN') && tokens.length === 2)) return describe(base, table2(tokens, 1), sql);
    if (is(first, 'CREATE') && is(tokens[1], 'TABLE')) {
        const created = createTable(tokens, sql);
        if (findTable(base, created.schema.name)) {
            if (created.ifNot) return ok();
            throw new SqlError('ER_TABLE_EXISTS_ERROR', 1050, '42S01', `Table '${created.schema.name}' already exists`, sql);
        }
        for (const f of created.schema.foreigns) {
            if (f.table !== created.schema.name && !findTable(base, f.table)) throw new SqlError('ER_FK_CANNOT_OPEN_PARENT', 1824, 'HY000', `Failed to open the referenced table '${f.table}'`, sql);
        }
        db.run(created.sql);
        base.tables.set(created.schema.name, created.schema);
        return ok();
    }
    if (is(first, 'DROP') && is(tokens[1], 'TABLE')) {
        const exists = is(tokens[2], 'IF');
        const names = splitCommas(tokens.slice(exists ? 4 : 2)).map((part) => table2(part, 0));
        for (const key of names) {
            if (!findTable(base, key)) {
                if (exists) continue;
                throw new SqlError('ER_BAD_TABLE_ERROR', 1051, '42S02', `Unknown table '${base.name}.${key}'`, sql);
            }
            const child = [...base.tables.values()].find((t) => t.name !== key && !names.includes(t.name) && t.foreigns.some((f) => f.table === key));
            if (child) throw new SqlError('ER_FK_CANNOT_DROP_PARENT', 3730, 'HY000', `Cannot drop table '${key}' referenced by a foreign key constraint '${child.foreigns.find((f) => f.table === key).name}' on table '${child.name}'.`, sql);
        }
        db.run('PRAGMA foreign_keys = OFF');
        for (const key of names) {
            db.run(`DROP TABLE IF EXISTS ${quote(key)}`);
            base.tables.delete(key);
        }
        db.run('PRAGMA foreign_keys = ON');
        return ok();
    }
    if (is(first, 'TRUNCATE')) {
        const key = table2(tokens, is(tokens[1], 'TABLE') ? 2 : 1);
        if (!findTable(base, key)) throw new SqlError('ER_NO_SUCH_TABLE', 1146, '42S02', `Table '${base.name}.${key}' doesn't exist`, sql);
        db.run(`DELETE FROM ${quote(key)}`);
        db.run('DELETE FROM sqlite_sequence WHERE name = ?', [key]);
        return ok();
    }
    if (is(first, 'ALTER') && is(tokens[1], 'TABLE')) return alter(base, tokens, sql, ok);
    if (is(first, 'CREATE') && is(tokens[1], 'INDEX', 'UNIQUE')) {
        const unique = is(tokens[1], 'UNIQUE');
        const index = name(tokens[unique ? 3 : 2]);
        const key = table2(tokens, tokens.findIndex((t) => is(t, 'ON')) + 1);
        try {
            db.run(render(tokens));
        } catch (error) {
            throw translateError(error, context);
        }
        if (unique) findTable(base, key)?.uniques.push({ name: index, columns: splitCommas(tokens.slice(tokens.findIndex((t) => is(t, '(')) + 1, -1)).map(([t]) => t.v) });
        return ok();
    }

    if (is(first, 'SELECT', 'WITH', '(')) {
        const types = is(first, 'SELECT') ? resultTypes(tokens, base) : [];
        let statement;
        try {
            statement = db.prepare(render(sortable(tokens, sources(tokens, base))));
            statement.bind(params.map(bind));
            const columns = statement.getColumnNames();
            const known = types.length === columns.length;
            const names = columns.map((c, i) => (known ? types[i].name : c));
            const rows = [];
            while (statement.step()) {
                const row = {};
                statement.get().forEach((value, i) => (row[names[i]] = convert(value, known ? types[i] : null)));
                rows.push(row);
            }
            return [rows, names.map((key) => ({ name: key }))];
        } catch (error) {
            throw translateError(error, context);
        } finally {
            statement?.free();
        }
    }
    if (is(first, 'INSERT', 'REPLACE', 'UPDATE', 'DELETE')) {
        const written = write(tokens, base);
        const before = sequence(base);
        const upsert = tokens.some((t, i) => is(t, 'DUPLICATE') && is(tokens[i + 1], 'KEY')) ? name(tokens[2]) : null;
        const count = () => (upsert && findTable(base, upsert) ? db.exec(`SELECT COUNT(*) FROM ${quote(upsert)}`)[0].values[0][0] : 0);
        const had = count();
        try {
            db.run(written, params.map(bind));
        } catch (error) {
            const translated = translateError(error, context);
            // InnoDB gasta el número de AUTO_INCREMENT aunque la fila no entre.
            if (is(first, 'INSERT') && ['ER_DUP_ENTRY', 'ER_NO_REFERENCED_ROW_2'].includes(translated.code)) bump(base, attempted(tokens, params, base).table, before);
            throw translated;
        }
        let affectedRows = db.getRowsModified();
        // ON DUPLICATE KEY UPDATE: cada fila que ya estaba y se cambió cuenta por dos.
        if (upsert) affectedRows += affectedRows - (count() - had);
        const insert = is(first, 'INSERT', 'REPLACE');
        let insertId = 0;
        if (insert && affectedRows) {
            const tried = attempted(tokens, params, base);
            const auto = tried.table?.columns.find((c) => c.auto);
            // mysql2 da el id de la primera fila que guardó esa sentencia.
            if (auto) insertId = Number(db.exec('SELECT last_insert_rowid()')[0].values[0][0]) - Math.max(0, (upsert ? count() - had : affectedRows) - 1);
            base.lastId = insertId || base.lastId;
        }
        if (is(first, 'UPDATE')) touch(base, tokens, params);
        return ok({ affectedRows, insertId, ...(is(first, 'UPDATE') ? { changedRows: affectedRows, info: `Rows matched: ${affectedRows}  Changed: ${affectedRows}  Warnings: 0` } : {}) });
    }
    throw syntaxError(near(tokens, 0), sql);
}

const sequence = (base) => {
    const rows = base.db.exec("SELECT name FROM sqlite_master WHERE name = 'sqlite_sequence'").length ? base.db.exec('SELECT name, seq FROM sqlite_sequence')[0]?.values ?? [] : [];
    return new Map(rows);
};
function bump(base, table, before) {
    if (!table?.columns.some((c) => c.auto)) return;
    setSequence(base, table.name, (before.get(table.name) ?? 0) + 1);
}
function setSequence(base, key, value) {
    base.db.run('DELETE FROM sqlite_sequence WHERE name = ?', [key]);
    base.db.run('INSERT INTO sqlite_sequence (name, seq) VALUES (?, ?)', [key, value]);
}

/** TIMESTAMP … ON UPDATE CURRENT_TIMESTAMP. */
function touch(base, tokens, params) {
    const table = findTable(base, name(tokens[1]));
    const column = table?.columns.find((c) => c.touch);
    const where = tokens.findIndex((t) => is(t, 'WHERE'));
    if (!column || where < 0) return;
    const skip = tokens.slice(0, where).filter((t) => t.t === 'param').length;
    base.db.run(`UPDATE ${quote(table.name)} SET ${quote(column.name)} = ahora() ${render(tokens.slice(where))}`, params.slice(skip).map(bind));
}

/** INSERT, UPDATE y DELETE: lo que se escribe distinto que en SQLite. */
function write(tokens, base) {
    let t = tokens;
    if (is(t[1], 'IGNORE')) return render(t).replace(/^(\w+) IGNORE/i, '$1 OR IGNORE');
    const set = t.findIndex((x) => is(x, 'SET'));
    // DELETE p FROM productos p JOIN … : se borran las filas que elige esa consulta.
    if (is(t[0], 'DELETE') && name(t[1]) && !is(t[1], 'FROM')) {
        const alias = name(t[1]);
        const table = sources(t, base).find((s) => same(s.alias, alias))?.table.name ?? alias;
        return `DELETE FROM ${quote(table)} WHERE rowid IN (SELECT ${quote(alias)}.rowid ${render(t.slice(2))})`;
    }
    // UPDATE a JOIN b ON … SET … WHERE … : en SQLite es UPDATE a SET … FROM b WHERE …
    if (is(t[0], 'UPDATE') && set > 2) {
        const where = t.findIndex((x) => is(x, 'WHERE'));
        const join = t.findIndex((x) => is(x, 'JOIN'));
        const on = t.findIndex((x) => is(x, 'ON'));
        const alias = t.slice(1, join > 0 ? join : set).filter((x) => !is(x, 'AS', 'INNER', 'LEFT'));
        const changes = splitCommas(t.slice(set + 1, where > 0 ? where : undefined)).map((p) => render(is(p[1], '.') ? p.slice(2) : p)).join(', ');
        const rules = [...(join > 0 ? [render(t.slice(on + 1, set))] : []), ...(where > 0 ? [render(t.slice(where + 1))] : [])];
        return `UPDATE ${quote(name(alias[0]))} AS ${quote(name(alias[1] ?? alias[0]))} SET ${changes}${join > 0 ? ` FROM ${render(t.slice(join + 1, on))}` : ''}${rules.length ? ` WHERE ${rules.map((x) => `(${x})`).join(' AND ')}` : ''}`;
    }
    // INSERT INTO t SET a = 1, b = 2
    if (is(t[0], 'INSERT') && set === 3) {
        const pairs = splitCommas(t.slice(4));
        return `INSERT INTO ${render([t[2]])} (${pairs.map((p) => render([p[0]])).join(', ')}) VALUES (${pairs.map((p) => render(p.slice(2))).join(', ')})`;
    }
    const duplicate = t.findIndex((x, i) => is(x, 'ON') && is(t[i + 1], 'DUPLICATE'));
    if (duplicate > 0) {
        const updates = splitCommas(t.slice(duplicate + 4)).map((part) => {
            const eq = part.findIndex((x) => is(x, '='));
            const right = part.slice(eq + 1);
            for (let i = 0; i < right.length; i++) {
                if (is(right[i], 'VALUES') && is(right[i + 1], '(')) right.splice(i, 4, { t: 'word', v: 'excluded', raw: 'excluded', gap: true }, { t: 'op', v: '.', raw: '.' }, right[i + 2]);
            }
            return `${render(part.slice(0, eq))} = ${render(right)}`;
        });
        return `${render(t.slice(0, duplicate))} ON CONFLICT DO UPDATE SET ${updates.join(', ')}`;
    }
    // UPDATE o DELETE con LIMIT: el SQLite de la caja no lo trae.
    const limit = t.findIndex((x) => is(x, 'ORDER', 'LIMIT'));
    if (limit > 0 && is(t[0], 'UPDATE', 'DELETE')) {
        const table = name(t[is(t[0], 'UPDATE') ? 1 : 2]);
        const where = t.findIndex((x) => is(x, 'WHERE'));
        const head = t.slice(0, where > 0 ? where : limit);
        return `${render(head)} WHERE rowid IN (SELECT rowid FROM ${quote(table)} ${where > 0 ? render(t.slice(where)) : render(t.slice(limit))})`;
    }
    return render(t);
}

function describe(base, key, sql) {
    const table = findTable(base, key);
    if (!table) throw new SqlError('ER_NO_SUCH_TABLE', 1146, '42S02', `Table '${base.name}.${key}' doesn't exist`, sql);
    const rows = table.columns.map((c) => ({
        Field: c.name,
        Type: c.type.toLowerCase() + (c.args.length ? `(${c.args.map((a) => (c.type === 'ENUM' ? literal(a) : a)).join(',')})` : c.type === 'TINYINT' ? '(1)' : '') + (c.unsigned ? ' unsigned' : ''),
        Null: c.nullable ? 'YES' : 'NO',
        Key: table.primary.includes(c.name) ? 'PRI' : table.uniques.some((u) => u.columns[0] === c.name) ? 'UNI' : table.foreigns.some((f) => f.columns[0] === c.name) ? 'MUL' : '',
        Default: c.default === undefined || is(c.default[0], 'NULL') ? null : (c.type === 'DECIMAL' && c.default.length === 1 ? [{ v: Number(c.default[0].v).toFixed(Number(c.args[1] ?? 0)) }] : c.default).map((t) => ({ TRUE: '1', FALSE: '0' })[String(t.v).toUpperCase()] ?? t.v).join(''),
        Extra: c.auto ? 'auto_increment' : '',
    }));
    return [rows, []];
}

function alter(base, tokens, sql, ok) {
    const table = findTable(base, name(tokens[2]));
    if (!table) throw new SqlError('ER_NO_SUCH_TABLE', 1146, '42S02', `Table '${base.name}.${name(tokens[2])}' doesn't exist`, sql);
    for (const part of splitCommas(tokens.slice(3))) {
        const at = is(part[1], 'COLUMN') ? 2 : 1;
        if (is(part[0], 'ADD') && !is(part[1], 'CONSTRAINT', 'FOREIGN', 'PRIMARY', 'UNIQUE', 'INDEX', 'KEY', 'CHECK')) {
            const end = part.findIndex((t, i) => i > at && is(t, 'AFTER', 'FIRST'));
            const column = readColumn(part.slice(at, end < 0 ? undefined : end));
            if (findColumn(table, column.name)) throw new SqlError('ER_DUP_FIELDNAME', 1060, '42S21', `Duplicate column name '${column.name}'`, sql);
            // MySQL llena las filas que ya estaban con el valor vacío de ese tipo; SQLite pide un DEFAULT.
            const filled = !column.nullable && column.default === undefined ? { ...column, default: tokenize(['CHAR', 'VARCHAR', 'TEXT'].includes(column.type) ? "''" : '0') } : column;
            base.db.run(`ALTER TABLE ${quote(table.name)} ADD COLUMN ${columnSql(filled, table).replace(/DEFAULT \((.+?)\)(?= CONSTRAINT|$)/, 'DEFAULT $1')}`);
            table.columns.push(column);
        } else if (is(part[0], 'DROP') && !is(part[1], 'FOREIGN', 'PRIMARY', 'INDEX', 'KEY', 'CONSTRAINT', 'CHECK')) {
            const key = name(part[at]);
            if (!findColumn(table, key)) throw new SqlError('ER_CANT_DROP_FIELD_OR_KEY', 1091, '42000', `Can't DROP '${key}'; check that column/key exists`, sql);
            base.db.run(`ALTER TABLE ${quote(table.name)} DROP COLUMN ${quote(key)}`);
            table.columns = table.columns.filter((c) => !same(c.name, key));
        } else throw new Error('La base de la caja solo agrega y saca columnas con ALTER TABLE. En tu MySQL se puede todo lo demás.');
    }
    return ok();
}

// ───────────────────────────── Las conexiones, como las de mysql2 ─────────────────────────────

const later = () => new Promise((resolve) => setTimeout(resolve, 0));

class Connection extends EventEmitter {
    constructor(config, base) {
        super();
        this.config = config;
        this.base = base;
        this.threadId = 1;
        this.closed = false;
    }

    begin() {
        if (server.owner === this) this.finish(true);
        server.owner = this;
        this.base.db.run('BEGIN');
    }

    finish(keep) {
        if (server.owner !== this) return;
        const before = sequence(this.base);
        this.base.db.run(keep ? 'COMMIT' : 'ROLLBACK');
        // Un ROLLBACK no devuelve los números de AUTO_INCREMENT que ya se usaron.
        if (!keep) for (const [key, value] of before) if (findTable(this.base, key) && (sequence(this.base).get(key) ?? 0) < value) setSequence(this.base, key, value);
        server.release(this);
    }

    async #send(sql, params) {
        if (this.closed) throw Object.assign(new Error("Can't add new command when connection is in closed state"), { code: 'PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR', fatal: true });
        await later();
        await server.turn(this);
        const parts = statements(tokenize(sql));
        if (!parts.length) throw new SqlError('ER_EMPTY_QUERY', 1065, '42000', 'Query was empty', sql);
        if (parts.length > 1 && !this.config.multipleStatements) throw syntaxError(parts[1].map((t) => t.raw).join(' ').slice(0, 80), sql);
        const entry = { sql: sql.replace(/\s+/g, ' ').trim(), params, error: null, rows: null };
        try {
            const results = parts.map((tokens) => run(this, tokens, params, sql));
            const last = results.at(-1);
            entry.rows = Array.isArray(last[0]) ? last[0].length : last[0].affectedRows;
            return results.length > 1 ? [results.map((r) => r[0]), results.map((r) => r[1])] : last;
        } catch (error) {
            entry.error = error.message;
            throw error;
        } finally {
            onQuery.ran(entry);
        }
    }

    /** Consulta preparada: los valores van aparte y nunca se leen como SQL. */
    async execute(sql, params = []) {
        [sql, params] = options(sql, params);
        const list = Array.isArray(params) ? params : [params];
        if (list.some((v) => v === undefined)) throw new TypeError('Bind parameters must not contain undefined. To pass SQL NULL specify JS null');
        if (list.some((v) => typeof v === 'function')) throw new TypeError('Bind parameters must not contain function(s). To pass the body of a function as a string call .toString() first');
        const wanted = tokenize(sql).filter((t) => t.t === 'param').length;
        if (wanted !== list.length) throw new SqlError('ER_WRONG_ARGUMENTS', 1210, 'HY000', 'Incorrect arguments to mysqld_stmt_execute', sql);
        return this.#send(sql, list);
    }

    /** Arma el texto acá (con los valores entre comillas y escapados) y lo manda entero. */
    async query(sql, params) {
        [sql, params] = options(sql, params);
        return this.#send(params === undefined ? sql : sqlstring.format(sql, params), []);
    }

    async beginTransaction() {
        await later();
        await server.turn(this);
        this.begin();
    }

    async commit() {
        await later();
        this.finish(true);
    }

    async rollback() {
        await later();
        this.finish(false);
    }

    async ping() {
        await later();
    }

    async end() {
        await later();
        this.finish(false);
        this.closed = true;
    }

    destroy() {
        this.finish(false);
        this.closed = true;
    }

    escape(value) {
        return sqlstring.escape(value);
    }

    escapeId(value) {
        return sqlstring.escapeId(value);
    }

    format(sql, params) {
        return sqlstring.format(sql, params);
    }
}
const options = (sql, params) => (sql && typeof sql === 'object' ? [sql.sql, sql.values ?? params] : [String(sql), params]);

/** Entrar: el mismo control que haría el servidor, en el mismo orden. */
async function enter(config) {
    await later();
    const { host = 'localhost', port = 3306, user = '', password = '', database } = typeof config === 'string' ? fromUri(config) : config ?? {};
    if (!['localhost', '127.0.0.1', '::1'].includes(host)) throw Object.assign(new Error(`getaddrinfo ENOTFOUND ${host}`), { code: 'ENOTFOUND', errno: -3008, syscall: 'getaddrinfo', hostname: host, fatal: true });
    if (Number(port) !== server.port) throw Object.assign(new Error(`connect ECONNREFUSED 127.0.0.1:${port}`), { code: 'ECONNREFUSED', errno: -111, syscall: 'connect', address: '127.0.0.1', port: Number(port), fatal: true });
    if (server.users.get(user) !== String(password)) {
        throw Object.assign(new SqlError('ER_ACCESS_DENIED_ERROR', 1045, '28000', `Access denied for user '${user ?? ''}'@'localhost' (using password: ${password ? 'YES' : 'NO'})`), { fatal: true });
    }
    if (database && !server.databases.has(database)) throw Object.assign(new SqlError('ER_BAD_DB_ERROR', 1049, '42000', `Unknown database '${database}'`), { fatal: true });
    return new Connection(typeof config === 'string' ? fromUri(config) : config, database ? server.database(database) : null);
}
const fromUri = (uri) => {
    const url = new URL(uri);
    return { host: url.hostname, port: Number(url.port || 3306), user: decodeURIComponent(url.username), password: decodeURIComponent(url.password), database: url.pathname.slice(1) || undefined };
};

class Pool extends EventEmitter {
    constructor(config) {
        super();
        this.config = typeof config === 'string' ? fromUri(config) : config;
        this.limit = this.config?.connectionLimit ?? 10;
        this.free = [];
        this.busy = 0;
        this.waiting = [];
        this.closed = false;
    }

    async getConnection() {
        if (this.closed) throw new Error('Pool is closed.');
        if (this.free.length) {
            this.busy++;
            return this.free.pop();
        }
        // Sin conexiones libres se espera: si alguien se olvidó de release(), se espera para siempre (como en MySQL).
        if (this.busy >= this.limit) return new Promise((resolve) => this.waiting.push(resolve));
        this.busy++;
        try {
            const connection = await enter(this.config);
            connection.release = () => this.give(connection);
            return connection;
        } catch (error) {
            this.busy--;
            throw error;
        }
    }

    give(connection) {
        const next = this.waiting.shift();
        if (next) {
            next(connection);
            return;
        }
        this.busy--;
        this.free.push(connection);
    }

    releaseConnection(connection) {
        this.give(connection);
    }

    async #use(job) {
        const connection = await this.getConnection();
        try {
            return await job(connection);
        } finally {
            this.give(connection);
        }
    }

    execute(sql, params) {
        return this.#use((c) => c.execute(sql, params));
    }

    query(sql, params) {
        return this.#use((c) => c.query(sql, params));
    }

    async end() {
        this.closed = true;
    }

    escape(value) {
        return sqlstring.escape(value);
    }

    format(sql, params) {
        return sqlstring.format(sql, params);
    }
}

/**
 * Prende la base (la caja lo llama antes del programa).
 *
 * @param {{user?: string, password?: string, database?: string, port?: number, sql?: string[]}} config el usuario que ya
 *   existe (los demás, con CREATE USER) y los archivos .sql del proyecto, que se corren primero como lo haría el alumno
 */
export async function prender({ user = 'central', password = 'central123', database = null, port = 3306, sql = [] } = {}) {
    lib ??= await initSqlJs();
    server = new Servidor([[user, password]]);
    server.port = port;
    const root = new Connection({ multipleStatements: true }, database ? server.database(database) : null);
    for (const text of sql) {
        for (const tokens of statements(tokenize(text))) run(root, tokens, [], text);
    }
    if (server.owner) root.finish(true);
}

/** Las tablas con sus filas, para el tablero. */
export function tablas() {
    return [...(server?.databases.values() ?? [])].flatMap((base) => [...base.tables.values()].map((table) => ({
        base: base.name,
        name: table.name,
        columns: table.columns.map((c) => c.name),
        rows: (base.db.exec(`SELECT * FROM ${quote(table.name)} LIMIT 50`)[0]?.values ?? []).map((row) => row.map((v) => (v instanceof Uint8Array ? '(datos)' : v))),
        total: base.db.exec(`SELECT COUNT(*) FROM ${quote(table.name)}`)[0].values[0][0],
    })));
}

export const createConnection = (config) => enter(config);
export const createPool = (config) => new Pool(config);
export const escape = sqlstring.escape;
export const escapeId = sqlstring.escapeId;
export const format = sqlstring.format;
const mysql = { createConnection, createPool, escape, escapeId, format };
export default mysql;
