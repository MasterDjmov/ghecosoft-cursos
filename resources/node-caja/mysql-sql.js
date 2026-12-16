// MySQL → SQLite (D142): lee una consulta como la escribe el alumno para MySQL 8 o MariaDB y la pasa a lo que entiende el
// SQLite de la caja. Solo lee y reescribe (sin red ni base): la base está en mysql.js.

export class SqlError extends Error {
    constructor(code, errno, sqlState, message, sql) {
        super(message);
        Object.assign(this, { code, errno, sqlState, sqlMessage: message, sql });
    }
}
const near = (tokens, i) => tokens.slice(i).map((t) => t.raw).join(' ').slice(0, 80);
export const syntaxError = (text, sql) => new SqlError('ER_PARSE_ERROR', 1064, '42000', `You have an error in your SQL syntax; check the manual that corresponds to your MySQL server version for the right syntax to use near '${text}' at line 1`, sql);

/** Las partes de una consulta: { t: word|id|str|num|op|param, v, raw }. */
export function tokenize(sql) {
    const tokens = [];
    let i = 0;
    const space = () => i > 0 && /\s/.test(sql[i - 1]);
    while (i < sql.length) {
        const c = sql[i];
        if (/\s/.test(c)) {
            i++;
            continue;
        }
        if (c === '#' || (c === '-' && sql[i + 1] === '-' && (i + 2 >= sql.length || /\s/.test(sql[i + 2])))) {
            while (i < sql.length && sql[i] !== '\n') i++;
            continue;
        }
        if (c === '/' && sql[i + 1] === '*') {
            const end = sql.indexOf('*/', i + 2);
            i = end < 0 ? sql.length : end + 2;
            continue;
        }
        const start = i;
        const gap = space();
        if (c === "'" || c === '"') {
            let value = '';
            i++;
            for (;;) {
                if (i >= sql.length) throw syntaxError(sql.slice(start), sql);
                if (sql[i] === '\\') {
                    const next = sql[i + 1];
                    value += { n: '\n', t: '\t', r: '\r', 0: '\0', b: '\b', Z: '\x1a', '%': '\\%', _: '\\_' }[next] ?? next ?? '';
                    i += 2;
                } else if (sql[i] === c) {
                    if (sql[i + 1] !== c) break;
                    value += c;
                    i += 2;
                } else value += sql[i++];
            }
            i++;
            tokens.push({ t: 'str', v: value, raw: sql.slice(start, i), gap });
        } else if (c === '`') {
            const end = sql.indexOf('`', i + 1);
            if (end < 0) throw syntaxError(sql.slice(start), sql);
            i = end + 1;
            tokens.push({ t: 'id', v: sql.slice(start + 1, end), raw: sql.slice(start, i), gap });
        } else if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(sql[i + 1] ?? ''))) {
            const m = sql.slice(i).match(/^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i);
            i += m[0].length;
            tokens.push({ t: 'num', v: m[0], raw: m[0], gap });
        } else if (/[A-Za-z_$@\u0080-￿]/.test(c)) {
            const m = sql.slice(i).match(/^[\w$@\u0080-￿]+/);
            i += m[0].length;
            tokens.push({ t: 'word', v: m[0], raw: m[0], gap });
        } else if (c === '?') {
            i++;
            tokens.push({ t: 'param', v: '?', raw: '?', gap });
        } else {
            const op = ['<=>', '->>', '<=', '>=', '<>', '!=', '&&', '||', '->', ':='].find((o) => sql.startsWith(o, i)) ?? c;
            i += op.length;
            tokens.push({ t: 'op', v: op, raw: op, gap });
        }
    }
    return tokens;
}

export const is = (token, ...words) => Boolean(token) && ((token.t === 'word' && words.includes(token.v.toUpperCase())) || (token.t === 'op' && words.includes(token.v)));
const name = (token) => (token && (token.t === 'word' || token.t === 'id') ? token.v : null);
const quote = (text) => `"${String(text).replace(/"/g, '""')}"`;
const literal = (text) => `'${String(text).replace(/'/g, "''")}'`;

/** Separa en sentencias por los «;» de afuera de los textos. */
export function statements(tokens) {
    const all = [[]];
    for (const token of tokens) {
        if (is(token, ';')) all.push([]);
        else all.at(-1).push(token);
    }
    return all.filter((s) => s.length);
}

/** Separa por comas sin entrar en los paréntesis. */
export function splitCommas(tokens) {
    const all = [[]];
    let depth = 0;
    for (const token of tokens) {
        if (is(token, '(')) depth++;
        if (is(token, ')')) depth--;
        if (depth === 0 && is(token, ',')) all.push([]);
        else all.at(-1).push(token);
    }
    return all;
}
const closing = (tokens, open) => {
    let depth = 0;
    for (let i = open; i < tokens.length; i++) {
        if (is(tokens[i], '(')) depth++;
        if (is(tokens[i], ')') && --depth === 0) return i;
    }
    throw syntaxError('');
};

const UNITS = { DAY: 'days', MONTH: 'months', YEAR: 'years', HOUR: 'hours', MINUTE: 'minutes', SECOND: 'seconds', WEEK: 'days' };

/** Una expresión o una consulta: los tokens, ya como texto de SQLite. */
export function render(tokens) {
    let out = '';
    const put = (text, gap = true) => (out += (out && gap ? ' ' : '') + text);
    for (let i = 0; i < tokens.length; i++) {
        const token = tokens[i];
        const call = token.t === 'word' && is(tokens[i + 1], '(') ? token.v.toUpperCase() : null;
        if (token.t === 'str') put(literal(token.v));
        else if (token.t === 'id') put(quote(token.v), !out.endsWith('.'));
        else if (is(token, '.')) put('.', false);
        else if (is(token, '/')) put('* 1.0 /');
        else if (is(token, '&&')) put('AND');
        else if (is(token, '||')) put('OR');
        else if (is(token, '<=>')) put('IS');
        else if (call) {
            const end = closing(tokens, i + 1);
            const inside = tokens.slice(i + 2, end);
            const args = inside.length ? splitCommas(inside) : [];
            const one = (n) => render(args[n] ?? []);
            const all = args.map(render);
            const interval = () => {
                // DATE_ADD(x, INTERVAL 3 DAY)
                const amount = render(args[1].slice(1, -1));
                const unit = args[1].at(-1).v.toUpperCase();
                const sign = call.includes('SUB') ? '-' : '';
                return `datetime(${one(0)}, (${sign}(${amount})${unit === 'WEEK' ? ' * 7' : ''}) || ' ${UNITS[unit] ?? 'days'}')`;
            };
            const text = {
                CONCAT: () => `(${all.map((a) => `CAST(${a} AS TEXT)`).join(' || ')})`,
                IF: () => `iif(${all.join(', ')})`,
                NOW: () => 'ahora()',
                CURRENT_TIMESTAMP: () => 'ahora()',
                LOCALTIME: () => 'ahora()',
                SYSDATE: () => 'ahora()',
                CURDATE: () => 'hoy()',
                CURRENT_DATE: () => 'hoy()',
                CHAR_LENGTH: () => `length(${one(0)})`,
                CHARACTER_LENGTH: () => `length(${one(0)})`,
                LENGTH: () => `length(CAST(${one(0)} AS BLOB))`,
                UPPER: () => `mayusculas(${one(0)})`,
                UCASE: () => `mayusculas(${one(0)})`,
                LOWER: () => `minusculas(${one(0)})`,
                LCASE: () => `minusculas(${one(0)})`,
                SUBSTRING: () => `substr(${all.join(', ')})`,
                MID: () => `substr(${all.join(', ')})`,
                LEFT: () => `substr(${one(0)}, 1, ${one(1)})`,
                RIGHT: () => `substr(${one(0)}, -(${one(1)}))`,
                LOCATE: () => `instr(${one(1)}, ${one(0)})`,
                YEAR: () => `CAST(strftime('%Y', ${one(0)}) AS INTEGER)`,
                MONTH: () => `CAST(strftime('%m', ${one(0)}) AS INTEGER)`,
                DAY: () => `CAST(strftime('%d', ${one(0)}) AS INTEGER)`,
                HOUR: () => `CAST(strftime('%H', ${one(0)}) AS INTEGER)`,
                DATEDIFF: () => `CAST(julianday(date(${one(0)})) - julianday(date(${one(1)})) AS INTEGER)`,
                TIMESTAMPDIFF: () => {
                    const unit = inside[0].v.toUpperCase();
                    const days = `(julianday(${one(2)}) - julianday(${one(1)}))`;
                    const per = { WEEK: 1 / 7, DAY: 1, HOUR: 24, MINUTE: 1440, SECOND: 86400, MONTH: 12 / 365.2425, YEAR: 1 / 365.2425 }[unit] ?? 1;
                    return `CAST(round(${days} * ${per}, 5) AS INTEGER)`;
                },
                DATE_ADD: interval,
                DATE_SUB: interval,
                DATE_FORMAT: () => `strftime(formato_fecha(${one(1)}), ${one(0)})`,
                RAND: () => 'azar()',
                CEILING: () => `ceil(${one(0)})`,
                TRUNCATE: () => `trunc(${one(0)})`,
                LAST_INSERT_ID: () => 'ultimo_id()',
                VALUES: () => `excluded.${one(0)}`,
                DATABASE: () => 'base_actual()',
                VERSION: () => "'8.4.0'",
                GROUP_CONCAT: () => {
                    // SQLite lleva el separador antes del ORDER BY; con DISTINCT no acepta otro que la coma.
                    const sep = inside.findIndex((t) => is(t, 'SEPARATOR'));
                    const body = sep < 0 ? inside : inside.slice(0, sep);
                    const by = body.findIndex((t) => is(t, 'ORDER'));
                    const what = render(by < 0 ? body : body.slice(0, by));
                    const keys = by < 0 ? [] : splitCommas(body.slice(by + 2)).map((k) => {
                        const down = is(k.at(-1), 'ASC', 'DESC') ? ` ${k.at(-1).v}` : '';
                        return `orden(${render(down ? k.slice(0, -1) : k)})${down}`;
                    });
                    return `group_concat(${what}${sep < 0 || is(body[0], 'DISTINCT') ? (is(body[0], 'DISTINCT') ? '' : ", ','") : `, ${literal(inside[sep + 1].v)}`}${keys.length ? ` ORDER BY ${keys.join(', ')}` : ''})`;
                },
            }[call];
            // VALUES (…) del INSERT no es una función; LEFT y RIGHT de un JOIN tampoco llevan paréntesis.
            if (text && !(call === 'VALUES' && (inside.length !== 1 || !out.includes('DO UPDATE')))) {
                put(text());
                i = end;
            } else put(token.v);
        } else if (is(token, 'CURRENT_TIMESTAMP', 'CURRENT_DATE') && token.t === 'word') put(is(token, 'CURRENT_DATE') ? 'hoy()' : 'ahora()');
        else if (is(token, 'BINARY') && !is(tokens[i + 1], '(')) continue;
        else if (is(token, 'FOR') && is(tokens[i + 1], 'UPDATE', 'SHARE')) i++;
        else if (is(token, 'REGEXP', 'RLIKE')) put('REGEXP');
        else put(token.raw, !(out.endsWith('.') || is(token, ',', ')') || (is(token, '(') && !token.gap)));
    }
    return out;
}

const TEXTS = new Set(['CHAR', 'VARCHAR', 'TEXT', 'TINYTEXT', 'MEDIUMTEXT', 'LONGTEXT', 'ENUM', 'SET']);
const INTS = { TINYINT: 127, SMALLINT: 32767, MEDIUMINT: 8388607, INT: 2147483647, INTEGER: 2147483647, BIGINT: Number.MAX_SAFE_INTEGER };
const DATES = new Set(['DATE', 'DATETIME', 'TIMESTAMP', 'TIME']);

/** Una columna de CREATE TABLE. */
function readColumn(tokens) {
    const column = { name: name(tokens[0]), type: '', args: [], nullable: true, auto: false, primary: false, unique: false, unsigned: false, default: undefined, checks: [], references: null };
    if (column.name === null || !tokens[1]) throw syntaxError(near(tokens, 1));
    let i = 1;
    column.type = String(tokens[i++].v).toUpperCase();
    if (['BOOLEAN', 'BOOL'].includes(column.type)) column.type = 'TINYINT';
    if (column.type === 'NUMERIC' || column.type === 'DEC') column.type = 'DECIMAL';
    if (column.type === 'DOUBLE' && is(tokens[i], 'PRECISION')) i++;
    if (is(tokens[i], '(')) {
        const end = closing(tokens, i);
        column.args = splitCommas(tokens.slice(i + 1, end)).map(([t]) => t.v);
        i = end + 1;
    }
    for (; i < tokens.length; i++) {
        const token = tokens[i];
        if (is(token, 'UNSIGNED')) column.unsigned = true;
        else if (is(token, 'NOT') && is(tokens[i + 1], 'NULL')) (column.nullable = false), i++;
        else if (is(token, 'NULL')) column.nullable = true;
        else if (is(token, 'AUTO_INCREMENT')) column.auto = true;
        else if (is(token, 'PRIMARY')) (column.primary = true), (column.nullable = false), i++;
        else if (is(token, 'UNIQUE')) column.unique = true, is(tokens[i + 1], 'KEY') && i++;
        else if (is(token, 'DEFAULT')) {
            const value = [tokens[++i]];
            if (is(value[0], '-')) value.push(tokens[++i]);
            if (is(tokens[i + 1], '(')) {
                const end = closing(tokens, i + 1);
                value.push(...tokens.slice(i + 1, end + 1));
                i = end;
            } else if (is(value[0], '(')) {
                const end = closing(tokens, i);
                value.push(...tokens.slice(i + 1, end + 1));
                i = end;
            }
            column.default = value;
        } else if (is(token, 'CHECK')) {
            const end = closing(tokens, i + 1);
            column.checks.push(tokens.slice(i + 2, end));
            i = end;
        } else if (is(token, 'REFERENCES')) {
            const [reference, end] = readReference(tokens, i);
            column.references = reference;
            i = end;
        } else if (is(token, 'COMMENT', 'COLLATE')) i++;
        else if (is(token, 'CHARACTER')) i += 2;
        else if (is(token, 'ON') && is(tokens[i + 1], 'UPDATE')) {
            column.touch = true;
            i += is(tokens[i + 3], '(') ? 4 : 2;
        } else if (!is(token, 'SIGNED', 'ZEROFILL', 'KEY', 'VISIBLE')) throw syntaxError(near(tokens, i));
    }
    return column;
}
function readReference(tokens, i) {
    const table = name(tokens[i + 1]);
    const end = closing(tokens, i + 2);
    const reference = { table, to: splitCommas(tokens.slice(i + 3, end)).map(([t]) => t.v), actions: '' };
    let at = end;
    while (is(tokens[at + 1], 'ON')) {
        const words = [tokens[at + 2], tokens[at + 3], ...(is(tokens[at + 3], 'SET', 'NO') ? [tokens[at + 4]] : [])];
        reference.actions += ` ON ${words.map((t) => t.v.toUpperCase()).join(' ')}`;
        at += 1 + words.length;
    }
    return [reference, at];
}

/** CREATE TABLE: la tabla (para saber los tipos después) y su versión de SQLite. */
export function createTable(tokens, sql) {
    let i = 2;
    const ifNot = is(tokens[2], 'IF');
    if (ifNot) i = 5;
    let table = name(tokens[i]);
    if (is(tokens[i + 1], '.')) table = name(tokens[(i += 2)]);
    if (table === null || !is(tokens[i + 1], '(')) throw syntaxError(near(tokens, i), sql);
    let end;
    try {
        end = closing(tokens, i + 1);
    } catch {
        throw syntaxError('', sql);
    }
    const schema = { name: table, columns: [], primary: [], uniques: [], foreigns: [], checks: [] };
    for (const part of splitCommas(tokens.slice(i + 2, end))) {
        if (!part.length) throw syntaxError(near(tokens, end), sql);
        let own = null;
        let p = part;
        if (is(p[0], 'CONSTRAINT')) {
            own = is(p[1], 'PRIMARY', 'UNIQUE', 'FOREIGN', 'CHECK') ? null : name(p[1]);
            p = p.slice(own === null ? 1 : 2);
        }
        const open = p.findIndex((t) => is(t, '('));
        const list = () => splitCommas(p.slice(open + 1, closing(p, open))).map(([t]) => t.v);
        if (is(p[0], 'PRIMARY')) schema.primary = list();
        else if (is(p[0], 'UNIQUE') && open > 0) schema.uniques.push({ name: own ?? (is(p[1], 'KEY', 'INDEX') ? name(p[2]) : name(p[1])) ?? list()[0], columns: list() });
        else if (is(p[0], 'KEY', 'INDEX', 'FULLTEXT')) continue;
        else if (is(p[0], 'CHECK')) schema.checks.push({ name: own ?? `${table}_chk_${schema.checks.length + 1}`, tokens: p.slice(open + 1, closing(p, open)) });
        else if (is(p[0], 'FOREIGN')) {
            const [reference] = readReference(p, p.findIndex((t) => is(t, 'REFERENCES')));
            schema.foreigns.push({ name: own ?? `${table}_ibfk_${schema.foreigns.length + 1}`, columns: list(), ...reference });
        } else {
            const column = readColumn(p);
            if (column.references) schema.foreigns.push({ name: `${table}_ibfk_${schema.foreigns.length + 1}`, columns: [column.name], ...column.references });
            for (const check of column.checks) schema.checks.push({ name: `${table}_chk_${schema.checks.length + 1}`, tokens: check });
            schema.columns.push(column);
        }
    }
    for (const column of schema.columns) {
        if (column.primary) schema.primary = [column.name];
        if (column.unique) schema.uniques.push({ name: column.name, columns: [column.name] });
    }
    for (const key of schema.primary) {
        const column = schema.columns.find((c) => c.name.toLowerCase() === String(key).toLowerCase());
        if (!column) throw new SqlError('ER_KEY_COLUMN_DOES_NOT_EXITS', 1072, '42000', `Key column '${key}' doesn't exist in table`, sql);
        column.nullable = false;
    }
    if (schema.columns.some((c) => c.auto && !schema.primary.includes(c.name) && !schema.uniques.some((u) => u.columns.includes(c.name)))) {
        throw new SqlError('ER_WRONG_AUTO_KEY', 1075, '42000', 'Incorrect table definition; there can be only one auto column and it must be defined as a key', sql);
    }
    return { schema, ifNot, sql: tableSql(schema) };
}

export function columnSql(column, schema) {
    const id = quote(column.name);
    if (column.auto && schema.primary.length === 1 && schema.primary[0] === column.name) return `${id} INTEGER PRIMARY KEY AUTOINCREMENT`;
    const parts = [id];
    const checks = [];
    const add = (kind, rule) => checks.push(`CONSTRAINT ${quote(`${kind}:${column.name}`)} CHECK (${rule})`);
    if (TEXTS.has(column.type)) {
        parts.push('TEXT COLLATE NOCASE');
        if (['CHAR', 'VARCHAR'].includes(column.type)) add('largo', `length(${id}) <= ${Number(column.args[0] ?? (column.type === 'CHAR' ? 1 : 255))}`);
        if (column.type === 'ENUM') add('opciones', `${id} IN (${column.args.map(literal).join(', ')})`);
    } else if (INTS[column.type]) {
        parts.push('INTEGER');
        const max = INTS[column.type];
        add('entero', `${id} IS NULL OR typeof(${id}) IN ('integer')`);
        add('rango', column.unsigned ? `${id} BETWEEN 0 AND ${Math.min(max * 2 + 1, Number.MAX_SAFE_INTEGER)}` : `${id} BETWEEN ${-max - 1} AND ${max}`);
    } else if (['DECIMAL', 'FLOAT', 'DOUBLE', 'REAL'].includes(column.type)) {
        parts.push('REAL');
        add('decimal', `${id} IS NULL OR typeof(${id}) IN ('integer', 'real')`);
        if (column.unsigned) add('rango', `${id} >= 0`);
    } else if (DATES.has(column.type)) {
        parts.push('TEXT');
        if (column.type !== 'TIME') add('fecha', `${id} IS NULL OR date(${id}) IS NOT NULL`);
    } else if (column.type === 'JSON') {
        parts.push('TEXT');
        add('json', `${id} IS NULL OR json_valid(${id})`);
    } else if (['BLOB', 'BINARY', 'VARBINARY', 'LONGBLOB', 'MEDIUMBLOB'].includes(column.type)) parts.push('BLOB');
    else if (column.type === 'YEAR') parts.push('INTEGER');
    else throw syntaxError(`${column.type} …`);
    if (!column.nullable) parts.push('NOT NULL');
    if (column.default !== undefined) parts.push(`DEFAULT (${render(column.default)})`);
    return [...parts, ...checks].join(' ');
}

function tableSql(schema) {
    const lines = schema.columns.map((column) => columnSql(column, schema));
    const auto = schema.columns.find((c) => c.auto);
    const list = (names) => names.map(quote).join(', ');
    if (schema.primary.length && !(auto && schema.primary.length === 1 && schema.primary[0] === auto.name)) lines.push(`PRIMARY KEY (${list(schema.primary)})`);
    for (const unique of schema.uniques) lines.push(`UNIQUE (${list(unique.columns)})`);
    for (const check of schema.checks) lines.push(`CONSTRAINT ${quote(`regla:${check.name}`)} CHECK (${render(check.tokens)})`);
    for (const foreign of schema.foreigns) lines.push(`FOREIGN KEY (${list(foreign.columns)}) REFERENCES ${quote(foreign.table)} (${list(foreign.to)})${foreign.actions}`);
    return `CREATE TABLE ${quote(schema.name)} (${lines.join(', ')})`;
}

export { closing, literal, name, near, quote, readColumn, INTS };
