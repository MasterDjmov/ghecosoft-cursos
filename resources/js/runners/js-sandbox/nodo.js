    // ───────────────────────────── Node (D142): el programa es un servidor ─────────────────────────────
    // Va adentro de world.js cuando el curso es de Node (CONFIG.node). Los módulos de Node y los paquetes (Express,
    // mysql2…) vienen en un paquete aparte (resources/node-caja); acá se conectan con el mundo virtual: el reloj, la
    // consola, los archivos, fetch contra los servidores del propio programa, los pedidos .http y las pruebas.
    let N = null; // lo que exporta resources/node-caja/caja.js
    let SQL = null; // resources/node-caja/mysql.js, si el programa usa la base
    let nodeExit = null;
    // Lo que el navegador hace de verdad (leer el cuerpo de un pedido, cargar un módulo): no es estar trabado.
    let nodeReading = 0;
    const nodeBusy = () => nodeReading > 0 || (Boolean(CONFIG.node) && loads.size > 0);
    let nodeClient = null;
    const nodeQueries = [];
    const nodeRequests = Boolean(String(CONFIG.node?.requests ?? '').trim());
    const nodeServers = () => N?.ports() ?? [];
    const nodeBuffer = (value) => `<Buffer${[...value.slice(0, 50)].map((b) => ` ${b.toString(16).padStart(2, '0')}`).join('')}${value.length > 50 ? ` ... ${value.length - 50} more bytes` : ''}>`;
    /** Un rastro de error muestra solo las líneas del programa (las demás son direcciones de la caja). */
    const nodeText = (text) => (String(text).includes('blob:') ? String(text).split('\n').filter((line) => !line.includes('blob:')).join('\n') : text);
    const nodeBoard = () => ({
        servers: nodeServers(),
        queries: nodeQueries.slice(-30),
        tables: SQL ? SQL.tablas() : [],
        files: N ? N.archivos() : [],
    });

    function crash(info) {
        nodeExit = 1;
        const where = info.line ? ` (línea ${info.line}${info.file ? ` de ${info.file}` : ''})` : '';
        const had = nodeServers().length > 0;
        N?.closeAll();
        stop(phase === 'live' && had ? `El servidor se cayó${where}: un error que nadie atajó termina el programa.` : null);
        // Se avisa ya: el reloj de una caja escondida puede tardar un segundo en dar la próxima vuelta.
        if (phase === 'live') post('live', { output: liveOutput, board: board(), stopped: stopReason });
    }

    if (CONFIG.node) {
        class Timeout {
            #id;

            constructor(id, refresh) {
                this.#id = id;
                Object.defineProperty(this, 'refresh', { value: () => ((this.#id = refresh(this.#id)), this), enumerable: false });
            }

            ref() {
                return this;
            }

            unref() {
                return this;
            }

            hasRef() {
                return true;
            }

            close() {
                cancel(this.#id);
                return this;
            }

            [Symbol.toPrimitive]() {
                return this.#id;
            }
        }
        const timer = (kind, repeat) => (fn, delay, ...args) => {
            const set = () => schedule(kind, fn, Math.max(1, Number(delay) || 1), args, repeat);
            return new Timeout(set(), (old) => (cancel(old), set()));
        };
        window.setTimeout = timer('timeout', false);
        window.setInterval = timer('interval', true);
        window.clearTimeout = window.clearInterval = window.clearImmediate = (id) => cancel(id ?? 0);
        window.setImmediate = (fn, ...args) => new Timeout(schedule('timeout', fn, 0, args, false), (id) => id);
        define(window, 'global', window);
        define(window, '__cajaInspect', (value) => inspect(value, 0, new Set(), false));
        Object.defineProperty(window, '__nohay__', { value(name) { throw new ReferenceError(`${name} is not defined`); } });

        // El azar, con semilla: la misma ejecución da los mismos tokens y las mismas sales.
        define(crypto, 'getRandomValues', (array) => {
            const bytes = new Uint8Array(array.buffer, array.byteOffset, array.byteLength);
            for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
            return array;
        });
        define(crypto, 'randomUUID', () => {
            const hex = [...crypto.getRandomValues(new Uint8Array(16))].map((b, i) => (i === 6 ? (b & 15) | 64 : i === 8 ? (b & 63) | 128 : b).toString(16).padStart(2, '0')).join('');
            return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
        });

        const lines = String(CONFIG.stdin ?? '').replace(/\r/g, '').split('\n');
        if (lines.at(-1) === '') lines.pop();
        define(window, '__cajaLeer', () => (lines.length ? lines.shift() : null));

        // El rastro de un error (error.stack), con las líneas del programa y sin las de adentro de la caja.
        Error.prepareStackTrace = (error, frames) => {
            const own = [];
            for (const frame of frames) {
                const where = scriptOffsets.get(frame.getFileName?.() ?? '');
                if (!where) continue;
                if (!own.length) nodeStacks.set(error, { line: frame.getLineNumber() + where.offset, file: where.file });
                const name = frame.getFunctionName?.();
                const place = `file:///proyecto/${where.file ?? CONFIG.node.main}:${frame.getLineNumber()}:${frame.getColumnNumber()}`;
                own.push(`\n    at ${name ? `${name} (${place})` : place}`);
            }
            let head;
            try {
                head = String(error);
            } catch {
                head = 'Error';
            }
            return head + own.join('');
        };

        // fetch: solo contra los servidores del propio programa. Los errores, como los de Node («fetch failed» y la causa).
        define(window, 'fetch', async (resource, init = {}) => {
            let request;
            try {
                const { signal, ...rest } = init;
                request = new real.Request(resource instanceof real.URL ? resource.href : resource, rest);
                if (typeof resource === 'string') new real.URL(resource);
            } catch (error) {
                const bad = new TypeError(`Failed to parse URL from ${String(resource)}`);
                throw String(error?.message).includes('URL') || typeof resource === 'string' && !/^https?:/.test(resource) ? bad : error;
            }
            const target = new real.URL(request.url);
            const failed = (code, message) => Object.assign(new TypeError('fetch failed'), { cause: Object.assign(new Error(message), { code }) });
            const entry = { method: request.method, url: target.host + target.pathname + target.search, status: '…', sent: Math.round(now), ms: null };
            requests.push(entry);
            if (!['localhost', '127.0.0.1', '[::1]'].includes(target.hostname)) {
                entry.status = 'sin red';
                notice('red', `${request.method} ${target.href}: la caja no tiene internet; solo llega a tu propio servidor (http://localhost:…)`);
                throw failed('ENOTFOUND', `getaddrinfo ENOTFOUND ${target.hostname}`);
            }
            const given = new real.Headers(request.headers);
            // El navegador no deja poner estas cabeceras en un Request, y Node sí.
            const raw = init.headers instanceof real.Headers ? [...init.headers] : Array.isArray(init.headers) ? init.headers : Object.entries(init.headers ?? {});
            for (const [name, value] of raw) if (!given.has(name)) given.append(name, value);
            if (!given.has('accept')) given.set('accept', '*/*');
            let body = null;
            if (typeof init.body === 'string') body = new TextEncoder().encode(init.body);
            else if (!['GET', 'HEAD'].includes(request.method)) {
                nodeReading++;
                try {
                    body = new Uint8Array(await request.arrayBuffer());
                } finally {
                    nodeReading--;
                }
            }
            const start = now;
            const headers = [...given];
            for (const [name, value] of raw) if (!headers.some(([n]) => n === String(name).toLowerCase())) headers.push([name, value]);
            let answer;
            try {
                answer = await Promise.race([
                    N.pedir({ port: Number(target.port || 80), method: request.method, path: target.pathname + target.search, headers, body }),
                    ...(init.signal ? [new Promise((resolve, reject) => {
                        if (init.signal.aborted) reject(init.signal.reason);
                        init.signal.addEventListener('abort', () => reject(init.signal.reason), { once: true });
                    })] : []),
                ]);
            } catch (error) {
                entry.status = error.code ?? 'cancelado';
                if (error.code) throw failed(error.code, error.message);
                throw error;
            }
            entry.status = answer.status;
            entry.ms = Math.round(now - start);
            boardChanged();
            const back = new real.Headers();
            for (const [name, value] of answer.headers) back.append(name, value);
            const response = new real.Response([204, 205, 304].includes(answer.status) || request.method === 'HEAD' ? null : answer.body, { status: answer.status, statusText: answer.statusText, headers: back });
            Object.defineProperty(response, 'url', { value: request.url });
            // El cuerpo ya está entero: se lee en el acto, una sola vez (como en Node).
            let used = false;
            const read = (turn) => async () => {
                if (used) throw new TypeError('Body is unusable: Body has already been read');
                used = true;
                return turn(new TextDecoder().decode(answer.body));
            };
            define(response, 'text', read((text) => text));
            define(response, 'json', read((text) => JSON.parse(text)));
            return response;
        });
    }

    function nodeModules(imports) {
        const blob = (code) => real.createObjectURL(new real.Blob([code], { type: 'text/javascript' }));
        imports['caja-node'] = blob(CONFIG.node.bundle);
        CONFIG.node.names.forEach((name, i) => {
            const keys = CONFIG.node.exports[name];
            const url = blob(`import { m${i} as M } from 'caja-node';\nexport default (M.default ?? M);\n${keys.map((key, k) => `const e${k} = M.${key};\n`).join('')}export { ${keys.map((key, k) => `e${k} as ${key}`).join(', ')} };\n`);
            if (name !== 'test') imports[name] = url;
            if (i < CONFIG.node.builtins) imports[`node:${name}`] = url;
        });
        if (!CONFIG.node.sql) return;
        imports['caja-mysql'] = blob(CONFIG.node.sql);
        for (const name of CONFIG.node.sqlNames) imports[name] = blob("export * from 'caja-mysql';\nexport { default } from 'caja-mysql';\n");
    }

    /** Antes del programa: los globales de Node, los archivos del proyecto, el .env y la base. */
    async function nodeStart() {
        let ready = null;
        const load = (async () => {
            const { caja } = await import('caja-node');
            N = caja;
            define(window, 'process', N.process);
            define(window, 'Buffer', N.Buffer);
            N.cargar(CONFIG.node.project);
            Object.assign(N.process.env, N.leerEnv(CONFIG.node.project['.env']));
            N.process.argv = ['/usr/bin/node', `/proyecto/${CONFIG.node.main}`];
            N.process.exit = (code) => {
                nodeExit = code ?? N.process.exitCode ?? 0;
                N.closeAll();
                dead = true;
                timers.clear();
                throw new Stopped('process.exit');
            };
            const stream = { isTTY: false, write: (text) => (write(String(text).replace(/\n$/, '')), true) };
            N.process.stdout = stream;
            N.process.stderr = stream;
            N.onServers.changed = () => boardChanged();
            nodeClient = N.cliente();
            if (CONFIG.node.sql) {
                SQL = await import('caja-mysql');
                SQL.onQuery.ran = (query) => (nodeQueries.push({ ...query, params: query.params?.map((v) => inspect(v, 1, new Set(), false)) }), boardChanged());
                await SQL.prender({ sql: CONFIG.node.sqlFiles ?? [] });
            }
        })();
        load.then(() => (ready = true), (error) => {
            ready = true;
            uncaught(error);
        });
        while (!ready) await idle();
        deadline = real.now() + (CONFIG.timeout ?? 5000);
    }

    /** Espera una promesa moviendo el reloj de la caja, hasta `limit` milisegundos. Devuelve si llegó. */
    async function nodeWait(promise, limit = 30000) {
        let settled = false;
        promise.then(() => (settled = true), () => (settled = true));
        const end = now + limit;
        await advance(Infinity, () => settled || now > end, () => !nodeBusy());
        return settled;
    }

    /** Después del programa: sus pruebas (node:test) y los pedidos de la consigna. */
    async function nodeAfter() {
        if (N.hay()) {
            const run = N.correr();
            run.then((count) => (nodeExit ??= count.fail ? 1 : 0), uncaught);
            if (!(await nodeWait(run, 600000)) && !dead) {
                notice('espera', 'una prueba quedó esperando algo que nunca llegó (un await sin respuesta)');
                stalled = true;
            }
        }
        if (!nodeRequests || dead) return;
        // Que el servidor llegue a escuchar (app.listen avisa un momento después).
        await advance(Infinity, () => nodeServers().length > 0 || now > 10000);
        // Puede haber más de un servidor (un intermediario en el 3001): se espera a que escuchen todos.
        await advance(now + 1);
        for (const request of N.leerPedidos(CONFIG.node.requests)) {
            if (dead) return;
            if (output && request.method && !output.endsWith('\n\n')) write('');
            const answer = await nodeSend(request);
            if (dead) return;
            if (!answer.skip) write(answer.text);
        }
    }

    /** Un pedido de la consigna o del panel: lo manda, espera y devuelve lo que se muestra. */
    async function nodeSend(request) {
        let answer = null;
        const ready = nodeClient.preparar(request);
        if (ready.skip) return { skip: true };
        if (ready.error) return { text: `✗ ${ready.error}`, error: true };
        if (phase !== 'live') write(`→ ${ready.method} ${ready.path}`);
        const entry = { method: ready.method, url: ready.path, status: '…', sent: Math.round(now), ms: null };
        requests.push(entry);
        boardChanged();
        const before = now;
        const sent = nodeClient.mandar(ready).then((value) => (answer = value));
        if (phase === 'live') {
            await Promise.race([sent, new Promise((resolve) => real.setTimeout(resolve, 8000))]);
        } else await nodeWait(sent);
        entry.ms = Math.round(now - before);
        entry.status = answer?.status ?? (answer ? 'sin servidor' : 'sin respuesta');
        boardChanged();
        return answer ?? { text: '✗ Sin respuesta: el servidor recibió el pedido y nunca contestó. ¿Falta un res.json(…), un res.end() o un next()?', error: true };
    }

    if (CONFIG.node && CONFIG.live) {
        window.addEventListener('message', async (event) => {
            if (event.source !== parent || event.data?.caja !== TOKEN || event.data.type !== 'request') return;
            const { id, text } = event.data;
            const answers = [];
            for (const request of N.leerPedidos(text)) answers.push(await nodeSend(request));
            post('answer', { id, answers, board: board() });
        });
    }
