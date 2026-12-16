// Lo que la caja (js-sandbox/world.js) usa para manejar su Node (D142): prender los archivos y el .env, entregar pedidos a
// los servidores del programa y correr sus pruebas.
import { Buffer } from 'buffer';
import { archivos, cargar } from './node/fs.js';
import { closeAll, onServers, pedir, ports } from './node/http.js';
import process from './node/process.js';
import { correr, hay } from './node/test.js';

export { archivos, Buffer, cargar, closeAll, correr, hay, onServers, pedir, ports, process };

/** Un .env como lo lee Node: NOMBRE=valor, con comillas o sin ellas y con # para los comentarios. */
export function leerEnv(text) {
    const env = {};
    for (const line of String(text ?? '').split(/\r?\n/)) {
        const m = line.match(/^\s*(?:export\s+)?([\w.-]+)\s*=\s*(.*?)\s*$/);
        if (!m) continue;
        const quoted = m[2].match(/^(["'`])([\s\S]*?)\1/);
        env[m[1]] = quoted ? (quoted[1] === '"' ? quoted[2].replace(/\\n/g, '\n') : quoted[2]) : m[2].replace(/\s*#.*$/, '');
    }
    return env;
}

// ───────────────────────────── Los pedidos .http (los de la extensión REST Client) ─────────────────────────────

const METHOD = /^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s+(\S.*?)(?:\s+HTTP\/[\d.]+)?$/;

/** Un archivo .http: sus pedidos, con las variables y los nombres tal como están (se completan al mandar cada uno). */
export function leerPedidos(text) {
    const requests = [];
    for (const block of String(text ?? '').replace(/\r/g, '').split(/^###.*$/m)) {
        const request = { variables: [], name: null, show: [], method: null, url: '', headers: [], body: '' };
        const lines = block.split('\n');
        let i = 0;
        for (; i < lines.length; i++) {
            const line = lines[i].trim();
            const variable = line.match(/^@([\w-]+)\s*=\s*(.*)$/);
            const note = line.match(/^(?:#|\/\/)\s*@(name|cabeceras)\s+(.+)$/);
            if (variable) request.variables.push([variable[1], variable[2].trim()]);
            else if (note?.[1] === 'name') request.name = note[2].trim();
            else if (note) request.show = note[2].split(/[\s,]+/).filter(Boolean);
            else if (line && !/^(#|\/\/)/.test(line)) break;
        }
        const first = lines[i]?.trim();
        const m = first?.match(METHOD);
        if (first) {
            request.method = m ? m[1] : /^(https?:|\/|\{\{)/.test(first) ? 'GET' : null;
            request.url = m ? m[2] : first;
            if (!request.method) request.bad = first;
            for (i++; i < lines.length && /^\s*[?&]/.test(lines[i]); i++) request.url += lines[i].trim();
            for (; i < lines.length && lines[i].trim(); i++) {
                const header = lines[i].match(/^\s*([^:\s]+)\s*:\s*(.*)$/);
                if (header && !/^\s*#/.test(lines[i])) request.headers.push([header[1], header[2].trim()]);
            }
            request.body = lines.slice(i + 1).join('\n').trim();
        }
        if (request.method || request.bad || request.variables.length) requests.push(request);
    }
    return requests;
}

/** Un JSON para leer: en un renglón si entra; si no, un renglón por elemento. */
export function bonito(value, pad = '') {
    const flat = (v) => (Array.isArray(v) ? (v.length ? `[${v.map(flat).join(', ')}]` : '[]')
        : v && typeof v === 'object' ? (Object.keys(v).length ? `{ ${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${flat(x)}`).join(', ')} }` : '{}') : JSON.stringify(v));
    const one = flat(value);
    if (one.length + pad.length <= 100 || value === null || typeof value !== 'object') return one;
    const inner = `${pad}  `;
    const items = Array.isArray(value) ? value.map((v) => inner + bonito(v, inner)) : Object.entries(value).map(([k, v]) => `${inner}${JSON.stringify(k)}: ${bonito(v, inner)}`);
    return Array.isArray(value) ? `[\n${items.join(',\n')}\n${pad}]` : `{\n${items.join(',\n')}\n${pad}}`;
}

/** Quien manda los pedidos: recuerda las variables y las respuestas con nombre ({{login.response.body.token}}). */
export function cliente() {
    const variables = new Map();
    const named = new Map();
    const fill = (text, problems) => String(text).replace(/\{\{\s*([^}]+?)\s*\}\}/g, (all, key) => {
        if (variables.has(key)) return fill(variables.get(key), problems);
        const [name, side, part, ...path] = key.split('.');
        if (named.has(name) && side === 'response') {
            const answer = named.get(name);
            if (part === 'headers') return answer.headers.find(([n]) => n.toLowerCase() === path.join('.').toLowerCase())?.[1] ?? '';
            const value = path.filter((p) => p !== '$' && p !== '*').join('.').split(/[.[\]]+/).filter(Boolean).reduce((v, p) => v?.[p], answer.json);
            if (value !== undefined) return typeof value === 'object' ? JSON.stringify(value) : String(value);
            problems.push(`la respuesta de «${name}» no trajo «${path.join('.')}»`);
            return '';
        }
        problems.push(side === 'response' ? `todavía no se mandó el pedido «${name}»` : `no existe la variable «${key}»`);
        return '';
    });

    return {
        preparar(request) {
            for (const [key, value] of request.variables) variables.set(key, value);
            if (!request.method) return request.bad ? { error: `No se entiende el pedido «${request.bad}»: empieza con GET, POST, PUT, PATCH o DELETE y la dirección.` } : { skip: true, error: null };
            const problems = [];
            let url = fill(request.url, problems);
            if (url.startsWith('/')) url = `http://localhost:${ports()[0] ?? 3000}${url}`;
            let target;
            try {
                target = new URL(url);
            } catch {
                return { error: `La dirección «${url}» no es válida.` };
            }
            return {
                error: null, problems, name: request.name, show: request.show, method: request.method, target, path: target.pathname + target.search,
                headers: request.headers.map(([key, value]) => [key, fill(value, problems)]), body: fill(request.body, problems),
            };
        },

        async mandar({ name, show, method, target, path, headers, body, problems }) {
            const notes = problems.length ? `(Ojo: ${problems.join('; ')}.)\n` : '';
            if (!['localhost', '127.0.0.1'].includes(target.hostname)) return { text: `${notes}✗ La caja no tiene internet: los pedidos van a tu servidor (http://localhost:3000).`, error: true };
            const port = Number(target.port || 80);
            let answer;
            try {
                answer = await pedir({ port, method, path, headers: [...[['User-Agent', 'pedidos'], ['Accept', '*/*']].filter(([name]) => !headers.some(([given]) => given.toLowerCase() === name.toLowerCase())), ...headers], body: body || null });
            } catch (error) {
                if (error.code !== 'ECONNREFUSED') return { text: `${notes}✗ ${error.message}`, error: true };
                const open = ports();
                return { text: `${notes}✗ No hay ningún servidor en el puerto ${port}${open.length ? ` (el tuyo está en el ${open.join(', ')})` : ': ¿llamaste a listen(3000)?'}`, error: true };
            }
            const type = answer.headers.find(([key]) => key.toLowerCase() === 'content-type')?.[1] ?? '';
            const raw = answer.body.toString('utf8');
            let json;
            let shown = raw.trimEnd();
            if (/json/.test(type)) {
                try {
                    json = JSON.parse(raw);
                    shown = bonito(json);
                } catch {
                    // Dice que es JSON y no lo es: se muestra como vino.
                }
            } else if (/html/.test(type)) {
                const pre = raw.match(/<pre>([\s\S]*?)<\/pre>/)?.[1];
                if (pre !== undefined) shown = `(página HTML) ${pre.split('<br>')[0].replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')}`;
            }
            if (name) named.set(name, { ...answer, json });
            const listed = show.map((key) => `${key}: ${answer.headers.filter(([n]) => n.toLowerCase() === key.toLowerCase()).map(([, v]) => v).join(', ') || '(no vino)'}`);
            const text = `${notes}← ${answer.status} ${answer.statusText}${listed.length ? `\n${listed.join('\n')}` : ''}${shown ? `\n${shown}` : ''}`;
            return { text, status: answer.status, statusText: answer.statusText, headers: answer.headers, body: shown, json: json !== undefined, method, path, notes };
        },
    };
}
