// El mundo virtual de la caja de JavaScript (D115). Corre ADENTRO del <iframe sandbox="allow-scripts"> (sin mismo
// origen, sin red), antes que el código del alumno, y reemplaza todo lo que tocaría algo de verdad por una versión
// simulada que vive solo mientras dura la ejecución:
//   - el reloj (Date, performance.now) y los temporizadores (setTimeout, setInterval, requestAnimationFrame):
//     avanzan con un reloj propio, así una animación de 10 segundos se comprueba en un instante y da siempre igual;
//   - Math.random, con semilla fija;
//   - las cookies, localStorage y sessionStorage (empiezan vacíos o con lo que trae la consigna);
//   - fetch, contra el Puerto de Elefa simulado (/puerto/...); lo demás no sale: no hay red;
//   - alert, confirm y prompt (las respuestas salen de la Entrada), el portapapeles, la ubicación, la vibración,
//     las notificaciones y el sonido;
//   - un tope de vueltas en cada bucle y en cada función (__tick__, que inyecta js-instrument.js).
// Además graba lo que se dibuja en cada <canvas>, ejecuta los eventos de la consigna (click, escribir, teclas,
// esperar) y arma el «Estado» que se compara. Este archivo se inyecta como texto (no puede importar nada).
(() => {
    'use strict';

    const configNode = document.getElementById('caja-config');
    const CONFIG = JSON.parse(configNode.textContent);
    configNode.remove();

    const TOKEN = CONFIG.token;
    const real = {
        now: performance.now.bind(performance),
        Date: window.Date,
        setTimeout: window.setTimeout.bind(window),
        raf: window.requestAnimationFrame.bind(window),
        MessageChannel: window.MessageChannel,
        Response: window.Response,
        Request: window.Request,
        Headers: window.Headers,
        URL: window.URL,
        Blob: window.Blob,
        createObjectURL: URL.createObjectURL.bind(URL),
    };
    const post = (type, data = {}) => parent.postMessage({ caja: TOKEN, type, ...data }, '*');
    const define = (target, name, value) => Object.defineProperty(target, name, { value, configurable: true, writable: true });

    // ───────────────────────────── La salida ─────────────────────────────

    const MAX_OUTPUT = 200000;
    let output = '';
    let liveOutput = '';
    let phase = 'check';
    let cut = false;
    let indent = '';
    const notices = [];

    function write(text) {
        if (cut) return;
        if (CONFIG.node) text = nodeText(text);
        const lines = String(text).split('\n').map((l) => indent + l).join('\n') + '\n';
        if (phase === 'live') {
            liveOutput += lines;
            scheduleFlush();
            return;
        }
        if (output.length + lines.length > MAX_OUTPUT) {
            output += '… (la salida es demasiado larga: se cortó acá)\n';
            cut = true;
            return;
        }
        output += lines;
    }

    function notice(kind, text) {
        if (notices.length < 200) notices.push({ kind, text, at: Math.round(now) });
        boardChanged();
    }

    // ───────────────────────────── El reloj y los temporizadores ─────────────────────────────

    // El reloj de la Feria arranca el 2 de marzo de 2026 a las 21:00 (hora argentina).
    const START = CONFIG.epoch ?? Date.UTC(2026, 2, 3, 0, 0, 0);
    const FRAME = 1000 / 60;
    // `now` cuenta los milisegundos desde START (un número chico: con el absoluto se pierden decimales y los
    // cuadros de 16,67 ms dejan de avanzar).
    let now = 0;
    let timerSeq = 0;
    let order = 0;
    let fired = 0;
    let nesting = 0;
    const MAX_FIRINGS = 200000;
    const timers = new Map();

    function schedule(kind, fn, delay, args, repeat) {
        if (typeof fn !== 'function') {
            throw new TypeError(`${kind === 'raf' ? 'requestAnimationFrame' : kind === 'interval' ? 'setInterval' : 'setTimeout'} necesita una función (en la caja no se ejecuta código escrito en un texto).`);
        }
        let wait = Math.max(0, Number(delay) || 0);
        // Como los navegadores: a partir del quinto temporizador anidado, menos de 4 ms cuenta como 4 ms.
        if (nesting >= 5 && wait < 4) wait = 4;
        const id = ++timerSeq;
        const at = kind === 'raf' ? (Math.floor(now / FRAME + 1e-6) + 1) * FRAME : now + wait;
        timers.set(id, { id, kind, fn, args: args ?? [], at, seq: ++order, repeat: repeat ? Math.max(wait, 1) : 0, nesting: nesting + 1 });
        boardChanged();
        return id;
    }

    function cancel(id) {
        if (timers.delete(Number(id))) boardChanged();
    }

    function nextTimer() {
        let best = null;
        for (const t of timers.values()) {
            if (!best || t.at < best.at || (t.at === best.at && t.seq < best.seq)) best = t;
        }
        return best;
    }

    /** Dispara el próximo temporizador (o todos los cuadros de animación de ese instante, juntos). */
    function fire(timer) {
        now = Math.max(now, timer.at);
        if (timer.kind === 'raf') {
            const batch = [...timers.values()].filter((t) => t.kind === 'raf' && t.at === timer.at).sort((a, b) => a.seq - b.seq);
            for (const t of batch) timers.delete(t.id);
            newFrame();
            const stamp = now;
            for (const t of batch) runCallback(t, [stamp]);
            return;
        }
        if (timer.repeat) {
            timer.at = now + timer.repeat;
            timer.seq = ++order;
        } else {
            timers.delete(timer.id);
        }
        runCallback(timer, timer.args);
    }

    function runCallback(timer, args) {
        if (++fired > MAX_FIRINGS) {
            stop('Se dispararon demasiados temporizadores: ¿hay uno que se vuelve a programar sin fin?');
            return;
        }
        const before = nesting;
        nesting = timer.nesting;
        startSegment();
        try {
            timer.fn(...args);
        } catch (error) {
            uncaught(error);
        } finally {
            nesting = before;
        }
    }

    window.setTimeout = (fn, delay, ...args) => schedule('timeout', fn, delay, args, false);
    window.setInterval = (fn, delay, ...args) => schedule('interval', fn, delay, args, true);
    window.clearTimeout = cancel;
    window.clearInterval = cancel;
    window.requestAnimationFrame = (fn) => schedule('raf', fn, 0, [], false);
    window.cancelAnimationFrame = cancel;
    window.requestIdleCallback = (fn) => schedule('timeout', () => fn({ didTimeout: false, timeRemaining: () => 50 }), 1, [], false);
    window.cancelIdleCallback = cancel;

    function VirtualDate(...args) {
        if (!new.target) return new real.Date(START + Math.floor(now)).toString();
        return Reflect.construct(real.Date, args.length ? args : [START + Math.floor(now)], new.target);
    }
    VirtualDate.prototype = real.Date.prototype;
    VirtualDate.now = () => START + Math.floor(now);
    VirtualDate.parse = real.Date.parse;
    VirtualDate.UTC = real.Date.UTC;
    Object.defineProperty(VirtualDate, 'name', { value: 'Date' });
    window.Date = VirtualDate;
    define(performance, 'now', () => now);

    const realTimeout = AbortSignal.timeout?.bind(AbortSignal);
    if (realTimeout) {
        define(AbortSignal, 'timeout', (ms) => {
            const controller = new AbortController();
            schedule('timeout', () => controller.abort(new DOMException('signal timed out', 'TimeoutError')), ms, [], false);
            return controller.signal;
        });
    }

    // Math.random con semilla (mulberry32): la misma ejecución da los mismos números.
    let seed = (CONFIG.seed ?? 2026) >>> 0;
    define(Math, 'random', () => {
        seed = (seed + 0x6d2b79f5) >>> 0;
        let t = seed;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    });

    // ───────────────────────────── El tope de vueltas y de tiempo ─────────────────────────────

    let dead = false;
    let timedOut = false;
    let stopReason = null;
    let ticks = 0;
    let deadline = real.now() + (CONFIG.timeout ?? 5000);

    class Stopped extends Error {}

    function startSegment() {
        // En vivo, cada evento o temporizador tiene su propio tiempo; al comprobar, vale el total de la ejecución.
        if (phase === 'live') deadline = real.now() + 1500;
    }

    function stop(reason) {
        if (dead) return;
        dead = true;
        stopReason = reason;
        timers.clear();
    }

    // js-instrument.js pone __begin__(n) al principio de cada script: hasta que arranca no se lo da por trabado.
    const started = new Set();
    Object.defineProperty(window, '__begin__', { value: (index) => started.add(index) });

    // js-instrument.js envuelve cada import() en __load__: lo que carga de verdad (React.lazy) se espera antes del Estado.
    const loads = new Set();
    let loaded = 0;
    Object.defineProperty(window, '__load__', {
        value(promise) {
            loaded++;
            loads.add(promise);
            const done = () => loads.delete(promise);
            promise.then(done, done);
            return promise;
        },
    });

    Object.defineProperty(window, '__tick__', {
        value() {
            if (dead) throw new Stopped(stopReason ?? 'Se cortó la ejecución.');
            if ((++ticks & 1023) === 0 && real.now() > deadline) {
                timedOut = true;
                stop(phase === 'live'
                    ? 'Se cortó: algo tardó más de un segundo y medio sin terminar. ¿Hay un bucle que no termina?'
                    : `Se cortó a los ${(CONFIG.timeout ?? 5000) / 1000} segundos. ¿Hay un bucle que no termina?`);
                throw new Stopped(stopReason);
            }
        },
    });

    // ───────────────────────────── Los errores ─────────────────────────────

    const scriptOffsets = new Map();
    // Node (D142): de qué línea del programa salió cada error (el rastro que ve el alumno se arma en nodo.js).
    const nodeStacks = new WeakMap();
    let firstError = null;
    let errorCount = 0;

    function lineOf(error) {
        const stack = String(error?.stack ?? '');
        if (nodeStacks.has(error)) return nodeStacks.get(error);
        for (const match of stack.matchAll(/(blob:[^\s)]+?):(\d+):(\d+)/g)) {
            const where = scriptOffsets.get(match[1]);
            if (where) return { line: Number(match[2]) + where.offset, file: where.file };
        }
        return null;
    }

    function describeError(error, promise = false) {
        if (error instanceof Stopped) return null;
        const isError = error instanceof Error || (error && typeof error === 'object' && 'message' in error && 'name' in error);
        const where = isError ? lineOf(error) : null;
        return {
            name: isError ? String(error.name) : 'Error',
            message: isError ? String(error.message) : inspect(error),
            thrown: !isError,
            line: where?.line ?? null,
            file: where?.file ?? null,
            promise,
        };
    }

    function uncaught(error, promise = false) {
        const info = describeError(error, promise);
        if (!info) return;
        errorCount++;
        redBox(info);
        // En Node, un error que nadie ataja termina el programa (y el servidor se cae).
        if (CONFIG.node) crash(info);
        if (phase === 'live') {
            post('error', { error: info });
            return;
        }
        firstError ??= info;
    }

    window.addEventListener('error', (event) => {
        event.preventDefault();
        uncaught(event.error ?? new Error(event.message));
    });
    window.addEventListener('unhandledrejection', (event) => {
        event.preventDefault();
        uncaught(event.reason, true);
    });

    // ───────────────────────────── React (D132): los componentes, sus dibujos y sus avisos ─────────────────────────────

    // React en modo desarrollo avisa por console.error (una lista sin key, un campo sin onChange): esos avisos no van a la
    // salida que se compara, van a las notas (con la criatura). Los que solo repiten un error ya mostrado se descartan.
    const reactWarnings = [];
    function reactWarning(text) {
        // El error que atrapó un límite de error (R05) llega como «Error: …\n\nThe above error occurred in…»: lo muestra el límite.
        if (/(^|\n)(An error occurred in the|The above error occurred in|Consider adding an error boundary|React will try to recreate)/.test(text)) return true;
        if (!/^(Warning: )?(Each child in a list|Encountered two children|A component is changing|You provided a `(value|checked)` prop|Cannot update a component|Functions are not valid as a React child|Invalid DOM property|React does not recognize|Received `(true|false)` for a non-boolean|Invalid prop|Failed prop type|Maximum update depth|In HTML, |validateDOMNesting|The tag <|Unknown event handler|Expected `onClick`|A props object containing a "key"|Each child|Function components cannot|useEffect must not return|React has detected a change in the order of Hooks|The result of getSnapshot should be cached|%s)/.test(text)) return false;
        const first = text.split('\n')[0].replace(/^Warning: /, '');
        if (!reactWarnings.includes(first) && reactWarnings.length < 20) reactWarnings.push(first);
        notice('react', first);
        return true;
    }

    // El mismo gancho que usan las React Developer Tools: React lo llama en cada «commit» (cada vez que la pantalla cambia).
    // Con eso se cuenta cuántas veces se dibujó cada componente (la Bestia del Parpadeo) y se arma el árbol del tablero.
    const FUNCTION_LIKE = new Set([0, 1, 11, 14, 15]);
    const renders = new Map();
    let reactRoot = null;
    const componentName = (fiber) => {
        const type = fiber.tag === 14 || fiber.tag === 15 ? (fiber.type?.type ?? fiber.type) : fiber.tag === 11 ? (fiber.type?.render ?? fiber.type) : fiber.type;
        return type?.displayName || type?.name || 'Anónimo';
    };
    function eachFiber(fiber, visit, depth = 0) {
        for (let node = fiber; node; node = node.sibling) {
            const isComponent = FUNCTION_LIKE.has(node.tag) && !node.type?.__caja;
            visit(node, depth, isComponent);
            eachFiber(node.child, visit, depth + (isComponent ? 1 : 0));
        }
    }
    // Como las React Developer Tools: una pieza se dibujó si React llamó a su función en este «commit» (la marca
    // PerformedWork). Una rama que React ni tocó (sus hijos son los mismos de antes) conserva marcas viejas: se saltea.
    // Así se cuentan también las piezas que solo leen un contexto, sin props ni estado que cambien.
    const PERFORMED_WORK = 1;
    function countRenders(fiber, untouched) {
        for (let node = fiber; node; node = node.sibling) {
            if (!untouched && FUNCTION_LIKE.has(node.tag) && !node.type?.__caja && (node.flags & PERFORMED_WORK)) {
                const name = componentName(node);
                renders.set(name, (renders.get(name) ?? 0) + 1);
            }
            countRenders(node.child, untouched || (node.alternate !== null && node.child === node.alternate.child));
        }
    }
    if (CONFIG.react) {
        define(window, '__REACT_DEVTOOLS_GLOBAL_HOOK__', {
            supportsFiber: true,
            renderers: new Map(),
            inject() { return 1; },
            checkDCE() {},
            onScheduleFiberRoot() {},
            onPostCommitFiberRoot() {},
            onCommitFiberUnmount() {},
            onCommitFiberRoot(id, root) {
                reactRoot = root;
                // React Native (D133): lo que cambió de tamaño avisa su onLayout (nativo.js).
                if (celular) layoutChanged();
                countRenders(root.current.child, root.current.alternate !== null && root.current.child === root.current.alternate.child);
                boardChanged();
            },
        });
    }

    /** Lo que guarda un componente: el valor de cada useState y useReducer, en orden. */
    function hookStates(fiber) {
        const states = [];
        for (let hook = fiber.memoizedState; hook && typeof hook === 'object' && 'next' in hook && states.length < 8; hook = hook.next) {
            if (hook.queue && 'dispatch' in hook.queue) states.push(inspect(hook.memoizedState, 1, new Set(), false).slice(0, 80));
        }
        return states;
    }
    function shownProps(props) {
        return Object.entries(props ?? {})
            .filter(([key, value]) => key !== 'children' && typeof value !== 'function')
            .slice(0, 6)
            .map(([key, value]) => `${key}=${inspect(value, 1, new Set(), false).slice(0, 40)}`);
    }
    /** El árbol de componentes (para el tablero y para «componentes» en el Estado). */
    function componentTree() {
        const lines = [];
        if (!reactRoot) return lines;
        eachFiber(reactRoot.current.child, (fiber, depth, isComponent) => {
            if (!isComponent || lines.length >= 60) return;
            const props = shownProps(fiber.memoizedProps);
            const states = fiber.tag === 1 ? [] : hookStates(fiber);
            lines.push({ depth, name: componentName(fiber), props, states });
        });
        return lines;
    }

    // ───────────────────────────── La consola ─────────────────────────────

    const IDENT = /^[A-Za-z_$][\w$]*$/;
    const quote = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`;

    function functionLabel(fn) {
        const source = Function.prototype.toString.call(fn);
        if (/^class\b/.test(source)) {
            const parent = Object.getPrototypeOf(fn);
            return `[class ${fn.name || '(anonymous)'}${parent && parent.name ? ` extends ${parent.name}` : ''}]`;
        }
        const kind = fn.constructor?.name === 'AsyncFunction' ? 'AsyncFunction' : fn.constructor?.name === 'GeneratorFunction' ? 'GeneratorFunction' : 'Function';
        return `[${kind}${fn.name ? `: ${fn.name}` : ' (anonymous)'}]`;
    }

    function wrap(open, items, close, level) {
        if (!items.length) return `${open.trimEnd()}${close.trimStart()}`.replace(/\s+/g, ' ').replace('{ }', '{}').replace('[ ]', '[]');
        const single = `${open}${items.join(', ')}${close}`;
        if (single.length + level * 2 <= 76 && !items.some((i) => i.includes('\n'))) return single;
        const pad = '  '.repeat(level + 1);
        return `${open.trimEnd()}\n${items.map((i) => pad + i.replace(/\n/g, '\n' + pad)).join(',\n')}\n${'  '.repeat(level)}${close.trimStart()}`;
    }

    function inspect(value, level = 0, seen = new Set(), top = true) {
        switch (typeof value) {
            case 'string': return top ? value : quote(value);
            case 'number': return Object.is(value, -0) ? '-0' : String(value);
            case 'bigint': return `${value}n`;
            case 'boolean':
            case 'undefined': return String(value);
            case 'symbol': return value.toString();
            case 'function': return functionLabel(value);
        }
        if (value === null) return 'null';
        if (seen.has(value)) return '[Circular]';
        if (CONFIG.node && ArrayBuffer.isView(value) && value._isBuffer) return nodeBuffer(value);
        if (value instanceof Error) return value.message ? `${value.name}: ${value.message}` : value.name;
        if (value instanceof real.Date) return Number.isNaN(value.getTime()) ? 'Invalid Date' : value.toISOString();
        if (value instanceof RegExp) return String(value);
        if (value instanceof Promise) return 'Promise { … }';
        if (typeof Node !== 'undefined' && value instanceof Node) return nodeLabel(value);
        if (value === localStorage || value === sessionStorage) {
            return wrap('Storage { ', [...storageMaps.get(value)].map(([k, v]) => `${IDENT.test(k) ? k : quote(k)}: ${quote(v)}`), ' }', level);
        }
        if (level > 2) return Array.isArray(value) ? '[Array]' : '[Object]';

        seen.add(value);
        try {
            if (Array.isArray(value) || ArrayBuffer.isView(value)) {
                const items = [];
                let holes = 0;
                const max = Math.min(value.length, 100);
                for (let i = 0; i < max; i++) {
                    if (!(i in value)) { holes++; continue; }
                    if (holes) { items.push(`<${holes} empty item${holes > 1 ? 's' : ''}>`); holes = 0; }
                    items.push(inspect(value[i], level + 1, seen, false));
                }
                if (holes) items.push(`<${holes} empty item${holes > 1 ? 's' : ''}>`);
                if (value.length > 100) items.push(`... ${value.length - 100} more item${value.length - 100 > 1 ? 's' : ''}`);
                const prefix = Array.isArray(value) ? (value.constructor && value.constructor !== Array ? `${value.constructor.name}(${value.length}) ` : '') : `${value.constructor.name}(${value.length}) `;
                return prefix + wrap('[ ', items, ' ]', level);
            }
            if (value instanceof Map) {
                return `Map(${value.size}) ` + wrap('{ ', [...value].slice(0, 100).map(([k, v]) => `${inspect(k, level + 1, seen, false)} => ${inspect(v, level + 1, seen, false)}`), ' }', level);
            }
            if (value instanceof Set) {
                return `Set(${value.size}) ` + wrap('{ ', [...value].slice(0, 100).map((v) => inspect(v, level + 1, seen, false)), ' }', level);
            }
            const proto = Object.getPrototypeOf(value);
            const name = proto === null ? '[Object: null prototype]' : proto.constructor && proto.constructor !== Object ? proto.constructor.name : '';
            const items = [];
            for (const key of Reflect.ownKeys(value)) {
                const desc = Object.getOwnPropertyDescriptor(value, key);
                if (!desc.enumerable) continue;
                const label = typeof key === 'symbol' ? `[${key.toString()}]` : IDENT.test(key) ? key : quote(key);
                const shown = desc.get ? (desc.set ? '[Getter/Setter]' : '[Getter]') : desc.set ? '[Setter]' : inspect(desc.value, level + 1, seen, false);
                items.push(`${label}: ${shown}`);
            }
            return (name ? `${name} ` : '') + wrap('{ ', items, ' }', level);
        } finally {
            seen.delete(value);
        }
    }

    function nodeLabel(node) {
        if (node instanceof Element) {
            const id = node.id ? `#${node.id}` : '';
            const classes = node.classList.length ? '.' + [...node.classList].join('.') : '';
            return `<${node.tagName.toLowerCase()}${id}${classes}>`;
        }
        if (node instanceof Text) return quote(node.textContent);
        return node.nodeName;
    }

    /** console.log("Hola %s, tenés %d fichas", nombre, n) */
    function format(args) {
        if (typeof args[0] === 'string' && /%[sdifoOjc%]/.test(args[0])) {
            let rest = args.slice(1);
            const text = args[0].replace(/%([sdifoOjc%])/g, (all, kind) => {
                if (kind === '%') return '%';
                if (!rest.length) return all;
                const value = rest.shift();
                switch (kind) {
                    case 's': return typeof value === 'string' ? value : inspect(value, 1, new Set(), false);
                    case 'd':
                    case 'i': return typeof value === 'object' ? 'NaN' : String(kind === 'i' ? Math.trunc(Number(value)) : Number(value));
                    case 'f': return String(Number(value));
                    case 'j': return JSON.stringify(value);
                    case 'c': return '';
                    default: return inspect(value, 0, new Set(), false);
                }
            });
            args = [text, ...rest];
        }
        return args.map((a) => inspect(a)).join(' ');
    }

    function table(data, columns) {
        if (data === null || typeof data !== 'object') return write(format([data]));
        const rows = data instanceof Map ? [...data] : Object.entries(data);
        const keys = [];
        const hasValues = rows.some(([, v]) => v === null || typeof v !== 'object');
        for (const [, v] of rows) {
            if (v && typeof v === 'object') for (const k of Object.keys(v)) if (!keys.includes(k)) keys.push(k);
        }
        const cols = columns ?? keys;
        const head = ['(index)', ...cols, ...(hasValues ? ['Values'] : [])];
        const body = rows.map(([k, v]) => [String(k), ...cols.map((c) => (v && typeof v === 'object' && c in v ? inspect(v[c], 1, new Set(), false) : '')), ...(hasValues ? [v && typeof v === 'object' ? '' : inspect(v, 1, new Set(), false)] : [])]);
        const widths = head.map((h, i) => Math.max(h.length, ...body.map((r) => r[i].length)) + 2);
        const line = (l, m, r) => l + widths.map((w) => '─'.repeat(w)).join(m) + r;
        const row = (cells) => '│' + cells.map((c, i) => ' ' + c.padEnd(widths[i] - 1)).join('│') + '│';
        write([line('┌', '┬', '┐'), row(head), line('├', '┼', '┤'), ...body.map(row), line('└', '┴', '┘')].join('\n'));
    }

    const counts = new Map();
    const timersByLabel = new Map();
    const virtualConsole = {
        log: (...a) => write(format(a)),
        info: (...a) => write(format(a)),
        debug: (...a) => write(format(a)),
        // React 19 avisa el error de una pieza por console.warn: ya se muestra explicado, no va a la salida.
        warn: (...a) => (CONFIG.react && reactWarning(format(a)) ? undefined : write(format(a))),
        error: (...a) => (CONFIG.react && reactWarning(format(a)) ? undefined : write(format(a))),
        trace: (...a) => write(`Trace${a.length ? ': ' + format(a) : ''}`),
        dir: (v) => write(inspect(v, 0, new Set(), false)),
        table,
        assert: (ok, ...a) => { if (!ok) write(`Assertion failed${a.length ? ': ' + format(a) : ''}`); },
        group: (...a) => { if (a.length) write(format(a)); indent += '  '; },
        groupCollapsed: (...a) => { if (a.length) write(format(a)); indent += '  '; },
        groupEnd: () => { indent = indent.slice(2); },
        count: (label = 'default') => { counts.set(label, (counts.get(label) ?? 0) + 1); write(`${label}: ${counts.get(label)}`); },
        countReset: (label = 'default') => counts.delete(label),
        time: (label = 'default') => timersByLabel.set(label, now),
        timeLog: (label = 'default', ...a) => write(`${label}: ${Math.round((now - (timersByLabel.get(label) ?? now)) * 1000) / 1000}ms${a.length ? ' ' + format(a) : ''}`),
        timeEnd: (label = 'default') => { write(`${label}: ${Math.round((now - (timersByLabel.get(label) ?? now)) * 1000) / 1000}ms`); timersByLabel.delete(label); },
        clear: () => { if (phase === 'live') liveOutput = ''; else output = ''; },
    };
    define(window, 'console', virtualConsole);

    // ───────────────────────────── Ventanitas: alert, confirm, prompt ─────────────────────────────

    const input = String(CONFIG.stdin ?? '').replace(/\r/g, '').split('\n');
    if (input.length && input[input.length - 1] === '') input.pop();

    define(window, 'alert', (message = '') => { write(`[alerta] ${String(message)}`); notice('alerta', String(message)); });
    define(window, 'confirm', (message = '') => {
        const answer = input.length ? !/^(n|no|false|0|cancelar)$/i.test(input.shift().trim()) : true;
        write(`[confirmar] ${String(message)} → ${answer ? 'Aceptar' : 'Cancelar'}`);
        return answer;
    });
    define(window, 'prompt', (message = '', fallback) => {
        const answer = input.length ? input.shift() : fallback === undefined ? null : String(fallback);
        write(`[pregunta] ${String(message)} → ${answer === null ? '(cancelado)' : answer}`);
        return answer;
    });
    define(window, 'print', () => notice('imprimir', 'window.print()'));
    define(window, 'open', (url = '') => { notice('ventana', `window.open(${String(url)}): en la caja no se abren ventanas`); return null; });

    // ───────────────────────────── Almacenamiento y cookies ─────────────────────────────

    const storageMaps = new Map();

    function makeStorage(initial, label) {
        const map = new Map(Object.entries(initial ?? {}).map(([k, v]) => [String(k), String(v)]));
        const size = () => [...map].reduce((n, [k, v]) => n + k.length + v.length, 0);
        const api = {
            getItem: (k) => (map.has(String(k)) ? map.get(String(k)) : null),
            setItem: (k, v) => {
                map.set(String(k), String(v));
                if (size() > 5_000_000) {
                    map.delete(String(k));
                    throw new DOMException(`Se llenó el ${label} (5 MB).`, 'QuotaExceededError');
                }
                boardChanged();
            },
            removeItem: (k) => { map.delete(String(k)); boardChanged(); },
            clear: () => { map.clear(); boardChanged(); },
            key: (i) => [...map.keys()][i] ?? null,
        };
        const proxy = new Proxy(api, {
            get(target, prop) {
                if (prop === 'length') return map.size;
                if (prop in target) return target[prop];
                if (prop === Symbol.toStringTag) return 'Storage';
                return typeof prop === 'string' && map.has(prop) ? map.get(prop) : undefined;
            },
            set(target, prop, value) { api.setItem(prop, value); return true; },
            deleteProperty(target, prop) { api.removeItem(prop); return true; },
            has(target, prop) { return map.has(prop) || prop in target; },
            ownKeys() { return [...map.keys()]; },
            getOwnPropertyDescriptor(target, prop) {
                return map.has(prop) ? { value: map.get(prop), enumerable: true, configurable: true, writable: true } : undefined;
            },
        });
        storageMaps.set(proxy, map);
        return proxy;
    }

    const localStorage = makeStorage(CONFIG.storage?.local, 'localStorage');
    const sessionStorage = makeStorage(CONFIG.storage?.session, 'sessionStorage');
    define(window, 'localStorage', localStorage);
    define(window, 'sessionStorage', sessionStorage);

    // name → { value, expires (ms del reloj de la caja, o null), httpOnly }
    const jar = new Map();

    function purgeCookies() {
        for (const [name, cookie] of jar) if (cookie.expires !== null && cookie.expires <= now) jar.delete(name);
    }

    function setCookie(text, fromServer = false) {
        const [pair, ...attributes] = String(text).split(';');
        const eq = pair.indexOf('=');
        const name = (eq === -1 ? '' : pair.slice(0, eq)).trim();
        const value = (eq === -1 ? pair : pair.slice(eq + 1)).trim();
        let expires = null;
        let httpOnly = false;
        for (const attribute of attributes) {
            const [key, ...rest] = attribute.split('=');
            const k = key.trim().toLowerCase();
            const v = rest.join('=').trim();
            if (k === 'max-age') expires = now + Number(v) * 1000;
            else if (k === 'expires' && expires === null) expires = real.Date.parse(v) - START;
            else if (k === 'httponly') httpOnly = true;
        }
        // Desde JavaScript no se puede crear una cookie HttpOnly (el navegador la ignora), ni pisar una.
        if (!fromServer && (httpOnly || jar.get(name)?.httpOnly)) return;
        if (expires !== null && (Number.isNaN(expires) || expires <= now)) jar.delete(name);
        else jar.set(name, { value, expires, httpOnly });
        boardChanged();
    }

    for (const part of String(CONFIG.cookies ?? '').split(';')) if (part.trim()) setCookie(part.trim());

    Object.defineProperty(document, 'cookie', {
        configurable: true,
        get() {
            purgeCookies();
            return [...jar].filter(([, c]) => !c.httpOnly).map(([n, c]) => (n ? `${n}=${c.value}` : c.value)).join('; ');
        },
        set(text) { setCookie(text); },
    });

    function cookieHeader() {
        purgeCookies();
        return [...jar].map(([n, c]) => `${n}=${c.value}`).join('; ');
    }

    // ───────────────────────────── El Puerto de Elefa (fetch sin red) ─────────────────────────────

    const requests = [];
    /* @puerto */
    const puerto = crearPuerto(real.Date, () => START + Math.floor(now));
    const { json, STATUS } = puerto;
    const matchRoute = (method, path) => puerto.matchRoute(method, path, CONFIG.port);

    async function bodyText(body) {
        if (body === undefined || body === null) return null;
        if (typeof body === 'string') return body;
        if (body instanceof URLSearchParams) return body.toString();
        if (body instanceof FormData) return JSON.stringify(Object.fromEntries(body));
        if (body instanceof real.Blob) return body.text();
        return String(body);
    }

    function parseBody(text) {
        if (text === null) return null;
        try {
            return JSON.parse(text);
        } catch {
            const params = new URLSearchParams(text);
            return text.includes('=') ? Object.fromEntries(params) : text;
        }
    }

    async function virtualFetch(resource, init = {}) {
        let url = resource;
        let method = init.method;
        let body = init.body;
        const signal = init.signal ?? (resource instanceof real.Request ? resource.signal : undefined);
        if (resource instanceof real.Request) {
            url = resource.url;
            method ??= resource.method;
            if (body === undefined && !['GET', 'HEAD'].includes(resource.method)) body = await resource.clone().text();
        }
        method = String(method ?? 'GET').toUpperCase();
        let target;
        try {
            target = new real.URL(String(url), document.baseURI);
        } catch {
            throw new TypeError(`Failed to parse URL from ${String(url)}`);
        }
        const path = target.pathname;
        const isPort = (path === '/puerto' || path.startsWith('/puerto/')) && (target.origin === new real.URL(document.baseURI).origin || target.host === 'puerto.feria');
        const request = { method, url: path + target.search, status: '…', sent: Math.round(now), ms: null };
        requests.push(request);
        boardChanged();
        if (signal?.aborted) {
            request.status = 'cancelado';
            throw signal.reason ?? new DOMException('This operation was aborted', 'AbortError');
        }
        // React Native (D133): sin señal en el celular, el pedido no sale (el mismo error que en un celular).
        if (celular && !celular.online) {
            request.status = 'sin señal';
            throw new TypeError('Network request failed');
        }
        // Otro origen (la Senda S05 de React): un servidor que contesta, pero sin dar permiso a esta página (CORS).
        if (target.host === 'almacen.prismalia') {
            request.status = 'bloqueado por CORS';
            notice('red', `El navegador bloqueó la respuesta de ${target.origin} (CORS): ese servidor no mandó Access-Control-Allow-Origin para esta página.`);
            throw new TypeError('Failed to fetch');
        }
        if (!isPort) {
            request.status = 'sin red';
            notice('red', `${method} ${target.href}: la caja no tiene internet; usá el Puerto (/puerto/…)`);
            throw new TypeError('Failed to fetch');
        }

        const sent = Object.fromEntries(new real.Headers(init.headers ?? (resource instanceof real.Request ? resource.headers : undefined)));
        const text = await bodyText(body);
        const handler = matchRoute(method, path.replace(/\/$/, '') || '/');
        let answer = handler
            ? handler(parseBody(text), cookieHeader(), target.searchParams, sent)
            : json(404, { error: `El Puerto no tiene esa dirección: ${path}` }, 200);
        if (target.searchParams.get('falla') === '1') answer = json(503, { error: 'El Puerto está cerrado por tormenta.' });
        const delay = target.searchParams.has('demora') ? Number(target.searchParams.get('demora')) || 0 : answer.delay;

        return new Promise((resolve, reject) => {
            const timer = schedule('timeout', () => {
                signal?.removeEventListener('abort', onAbort);
                for (const cookie of answer.cookies ?? []) setCookie(cookie, true);
                const response = new real.Response(answer.status === 204 ? null : answer.body, {
                    status: answer.status,
                    statusText: STATUS[answer.status] ?? '',
                    headers: { 'content-type': answer.type },
                });
                Object.defineProperty(response, 'url', { value: target.href });
                request.status = answer.status;
                request.ms = delay;
                boardChanged();
                resolve(response);
            }, delay, [], false);
            const onAbort = () => {
                cancel(timer);
                request.status = 'cancelado';
                boardChanged();
                reject(signal.reason ?? new DOMException('This operation was aborted', 'AbortError'));
            };
            signal?.addEventListener('abort', onAbort, { once: true });
        });
    }
    if (!CONFIG.node) define(window, 'fetch', virtualFetch);

    const noNetwork = (name) => class {
        constructor() {
            throw new Error(`${name} no está en la caja: no hay red. Para pedirle algo al Puerto, usá fetch('/puerto/…').`);
        }
    };
    define(window, 'XMLHttpRequest', noNetwork('XMLHttpRequest'));
    define(window, 'WebSocket', noNetwork('WebSocket'));
    define(window, 'EventSource', noNetwork('EventSource'));
    if (navigator.sendBeacon) define(navigator, 'sendBeacon', () => { notice('red', 'sendBeacon: no hay red'); return false; });

    // ───────────────────────────── El navegador: portapapeles, ubicación, vibración, sonido ─────────────────────────────

    let clipboard = '';
    define(navigator, 'clipboard', {
        writeText: (text) => { clipboard = String(text); notice('portapapeles', `copió «${clipboard}»`); return Promise.resolve(); },
        readText: () => Promise.resolve(clipboard),
    });
    // La Feria está en La Rioja.
    const position = () => ({ coords: { latitude: -29.4131, longitude: -66.8558, accuracy: 20, altitude: null, altitudeAccuracy: null, heading: null, speed: null }, timestamp: START + Math.floor(now) });
    define(navigator, 'geolocation', {
        getCurrentPosition: (ok) => { notice('ubicación', 'pidió la ubicación'); schedule('timeout', () => ok(position()), 200, [], false); },
        watchPosition: (ok) => schedule('timeout', () => ok(position()), 200, [], false),
        clearWatch: cancel,
    });
    define(navigator, 'vibrate', (pattern) => { notice('vibración', `vibró ${JSON.stringify(pattern)}`); return true; });
    define(window, 'Notification', class {
        static permission = 'granted';
        static requestPermission() { return Promise.resolve('granted'); }
        constructor(title, options = {}) { notice('notificación', `${title}${options.body ? ': ' + options.body : ''}`); }
        close() {}
    });
    define(HTMLMediaElement.prototype, 'play', function play() {
        notice('sonido', `suena ${this.currentSrc || this.src || 'un sonido'}`.replace(location.origin, ''));
        return Promise.resolve();
    });
    define(HTMLMediaElement.prototype, 'pause', function pause() {});

    // Los enlaces no sacan de la página (la caja no navega). Se frenan al final, en window: así el programa los atiende
    // antes (React Router, D132, hace su propio preventDefault); si alguno corta la propagación, se frenan igual.
    document.addEventListener('click', (event) => {
        if (!(event.target instanceof Element) || !event.target.closest('a[href]')) return;
        for (const name of ['stopPropagation', 'stopImmediatePropagation']) {
            const original = event[name].bind(event);
            define(event, name, () => {
                event.preventDefault();
                original();
            });
        }
    }, true);
    window.addEventListener('click', (event) => {
        const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
        if (!link || event.defaultPrevented) return;
        event.preventDefault();
        // Un «#seccion» tampoco: la página de la caja no tiene dirección propia y el salto la recargaría.
        if (link.getAttribute('href').startsWith('#')) {
            const id = decodeURIComponent(link.getAttribute('href').slice(1));
            if (id) document.getElementById(id)?.scrollIntoView();
            return;
        }
        notice('enlace', `iría a ${link.getAttribute('href')} (en la caja no se sale de la página)`);
    });
    // location.href = … (no se puede impedir): se avisa, y la caja la saca.
    let left = false;
    window.addEventListener('beforeunload', () => {
        left = true;
        post('left');
    });
    document.addEventListener('submit', (event) => {
        if (!event.defaultPrevented) notice('formulario', 'se envió un formulario sin preventDefault(): la página se habría recargado');
    });

    // La caja no tiene permiso de formularios, así que el navegador ni siquiera dispara «submit».
    // Se simula el envío: el botón del formulario, Enter en un campo, requestSubmit() y el evento «enviar».
    function submitForm(form, submitter = null) {
        form.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true, submitter }));
    }
    define(HTMLFormElement.prototype, 'requestSubmit', function requestSubmit(submitter = null) {
        submitForm(this, submitter);
    });
    define(HTMLFormElement.prototype, 'submit', function submit() {
        notice('formulario', 'form.submit(): la página se habría recargado (sin pasar por el evento submit)');
    });
    // La caja corre sin el foco del navegador: ahí focus() no mueve document.activeElement.
    // Se recuerda la última pieza enfocada, para que las teclas de la consigna le lleguen a ella.
    let lastFocused = null;
    const nativeFocus = HTMLElement.prototype.focus;
    const nativeBlur = HTMLElement.prototype.blur;
    // Con las pruebas de React (R05-N07), el foco se simula entero: userEvent escribe en document.activeElement y
    // espera los eventos de foco (focus, focusin, blur, focusout), que el navegador no da sin foco.
    const simulateFocus = Boolean(CONFIG.react?.tests);
    const activeGetter = (Object.getOwnPropertyDescriptor(Document.prototype, 'activeElement') ?? Object.getOwnPropertyDescriptor(HTMLDocument.prototype, 'activeElement'))?.get
        ?? function active() { return this.body; };
    const focusable = (el) => el.isConnected && !el.disabled
        && (el.matches('input:not([type=hidden]), select, textarea, button, a[href], [contenteditable=""], [contenteditable=true]') || el.hasAttribute('tabindex'));
    const fireFocus = (el, type, related) => {
        const bubbles = type === 'focusin' || type === 'focusout';
        el.dispatchEvent(new FocusEvent(type, { bubbles, relatedTarget: related ?? null }));
    };
    if (simulateFocus) {
        Object.defineProperty(Document.prototype, 'activeElement', {
            configurable: true,
            get() {
                const real = activeGetter.call(this);
                if (real && real !== this.body) return real;
                return lastFocused?.isConnected ? lastFocused : this.body;
            },
        });
    }
    define(HTMLElement.prototype, 'focus', function focus(options) {
        const before = lastFocused?.isConnected ? lastFocused : null;
        if (simulateFocus && (before === this || !focusable(this))) return undefined;
        lastFocused = this;
        const result = nativeFocus.call(this, options);
        if (simulateFocus && activeGetter.call(document) !== this) {
            if (before) {
                fireFocus(before, 'blur', this);
                fireFocus(before, 'focusout', this);
            }
            fireFocus(this, 'focus', before);
            fireFocus(this, 'focusin', before);
        }
        return result;
    });
    define(HTMLElement.prototype, 'blur', function blur() {
        const was = lastFocused === this && this.isConnected;
        if (lastFocused === this) lastFocused = null;
        const result = nativeBlur.call(this);
        if (simulateFocus && was && activeGetter.call(document) !== this) {
            fireFocus(this, 'blur', null);
            fireFocus(this, 'focusout', null);
        }
        return result;
    });
    const focusedElement = () => {
        if (document.activeElement && document.activeElement !== document.body) return document.activeElement;
        return lastFocused?.isConnected ? lastFocused : null;
    };
    const isSubmitter = (el) => el instanceof HTMLButtonElement ? el.type === 'submit' : el instanceof HTMLInputElement && ['submit', 'image'].includes(el.type);
    document.addEventListener('click', (event) => {
        const button = event.target instanceof Element ? event.target.closest('button, input') : null;
        if (event.defaultPrevented || !button || !isSubmitter(button) || !button.form || button.disabled) return;
        event.preventDefault();
        submitForm(button.form, button);
    });
    document.addEventListener('keydown', (event) => {
        const field = event.target;
        if (event.defaultPrevented || event.key !== 'Enter' || !(field instanceof HTMLInputElement) || !field.form) return;
        if (['button', 'checkbox', 'radio', 'submit', 'reset', 'file', 'image'].includes(field.type)) return;
        event.preventDefault();
        submitForm(field.form, field.form.querySelector('button:not([type]), button[type=submit], input[type=submit]'));
    });

    // ───────────────────────────── El lienzo (canvas): lo que se dibuja ─────────────────────────────

    const canvasLogs = new Map();
    // Las transformaciones también se anotan: sin ellas, girar o no girar dejaría el mismo registro.
    const DRAWING = ['fillRect', 'strokeRect', 'clearRect', 'fillText', 'strokeText', 'arc', 'rect', 'ellipse', 'moveTo', 'lineTo', 'fill', 'stroke', 'drawImage', 'save', 'restore', 'translate', 'rotate', 'scale'];
    const STYLED = { fillRect: 'fillStyle', fillText: 'fillStyle', fill: 'fillStyle', strokeRect: 'strokeStyle', strokeText: 'strokeStyle', stroke: 'strokeStyle' };
    const round = (n) => (typeof n === 'number' ? String(Math.round(n * 100) / 100) : typeof n === 'string' ? quote(n) : '…');

    for (const name of DRAWING) {
        const original = CanvasRenderingContext2D.prototype[name];
        if (!original) continue;
        define(CanvasRenderingContext2D.prototype, name, function drawn(...args) {
            const canvas = this.canvas;
            if (!canvasLogs.has(canvas)) canvasLogs.set(canvas, { frame: [], last: [] });
            const log = canvasLogs.get(canvas);
            if (log.frame.length < 500) {
                const shown = name === 'drawImage'
                    ? [`imagen ${String(args[0]?.currentSrc || args[0]?.src || args[0]?.id || '').replace(location.origin + '/', '').split('/').pop() || '…'}`, ...args.slice(1).map(round)]
                    : args.map(round);
                log.frame.push(`${name}(${shown.join(', ')})${STYLED[name] ? ` ${this[STYLED[name]]}` : ''}`);
            }
            return original.apply(this, args);
        });
    }

    function newFrame() {
        for (const log of canvasLogs.values()) {
            if (log.frame.length) {
                log.last = log.frame;
                log.frame = [];
            }
        }
    }

    // ───────────────────────────── El Estado (lo que se compara) ─────────────────────────────

    const squish = (text) => String(text ?? '').replace(/\s+/g, ' ').trim();

    function queryAll(selector) {
        try {
            let found = [...document.querySelectorAll(selector)];
            // React Native (D133): «#mas» también es el testID="mas" (react-native-web lo pone en data-testid).
            const id = !found.length && CONFIG.react?.native && String(selector).match(/^#([\w-]+)$/);
            if (id) found = [...document.querySelectorAll(`[data-testid="${id[1]}"]`)];
            // Con Expo Router, las pantallas de atrás quedan montadas pero ocultas: cuenta lo que se ve.
            const shown = CONFIG.react?.native ? found.filter((el) => el.getClientRects().length) : [];
            return (shown.length ? shown : found).slice(0, 20);
        } catch {
            return null;
        }
    }

    function elementValue(el, attribute) {
        if (attribute === 'value' && 'value' in el) return el.value === '' ? '(vacío)' : String(el.value);
        if (attribute === 'checked' && 'checked' in el) return el.checked ? 'sí' : 'no';
        if (attribute === 'disabled' && 'disabled' in el) return el.disabled ? 'sí' : 'no';
        if (attribute === 'hidden') return el.hidden ? 'sí' : 'no';
        if (!el.hasAttribute(attribute)) return '(no tiene)';
        return squish(el.getAttribute(attribute)) || '(vacío)';
    }

    function stateLines(requests_) {
        const lines = [];
        for (const raw of String(requests_ ?? '').split('\n')) {
            const request = squish(raw);
            if (!request || request.startsWith('//')) continue;
            const words = request.split(' ');
            const head = words[0].toLowerCase();
            const rest = words.slice(1).join(' ');

            if (head === 'cookie' && rest) {
                purgeCookies();
                lines.push(`${request}: ${jar.has(rest) ? jar.get(rest).value || '(vacía)' : '(no hay)'}`);
            } else if (request === 'cookies') {
                purgeCookies();
                lines.push(`${request}: ${jar.size ? [...jar].map(([n, c]) => `${n}=${c.value}${c.httpOnly ? ' (HttpOnly)' : ''}`).join('; ') : '(ninguna)'}`);
            } else if ((head === 'local' || head === 'session') && words.length <= 2) {
                const storage = head === 'local' ? localStorage : sessionStorage;
                const map = storageMaps.get(storage);
                lines.push(rest
                    ? `${request}: ${map.has(rest) ? map.get(rest) : '(no hay)'}`
                    : `${request}: ${map.size ? [...map].map(([k, v]) => `${k}=${v}`).join('; ') : '(vacío)'}`);
            } else if (head === 'lienzo') {
                const canvas = rest ? document.querySelector(rest) : document.querySelector('canvas');
                const log = canvas && canvasLogs.get(canvas);
                const calls = log ? (log.frame.length ? log.frame : log.last) : [];
                if (!canvas) lines.push(`${request}: (no hay lienzo)`);
                else if (!calls.length) lines.push(`${request}: (no dibujó nada)`);
                else for (const call of calls.slice(0, 60)) lines.push(`${request}: ${call}`);
            } else if (request === 'pedidos') {
                if (!requests.length) lines.push(`${request}: (ninguno)`);
                for (const r of requests) lines.push(`${request}: ${r.method} ${r.url} → ${r.status}`);
            } else if (request === 'temporizadores') {
                lines.push(`${request}: ${timers.size}`);
            } else if (request === 'reloj') {
                lines.push(`${request}: ${Math.round(now)} ms`);
            } else if (head === 'estilo') {
                const match = rest.match(/^(.+?)\s*\{\s*([\w-]+)\s*\}$/);
                const el = match && queryAll(match[1])?.[0];
                lines.push(`${request}: ${!match ? '(pedido mal escrito)' : !el ? '(no hay)' : getComputedStyle(el).getPropertyValue(match[2]) || '(vacío)'}`);
            } else if (request === 'pantalla' && celular) {
                // React Native (D133): lo que se lee en la pantalla, renglón por renglón.
                const seen = screenLines();
                if (!seen.length) lines.push(`${request}: (vacía)`);
                for (const text of seen.slice(0, 40)) lines.push(`${request}: ${text}`);
            } else if (head === 'guardado' && celular) {
                // React Native (D133): lo que guardó AsyncStorage (va sobre el almacenamiento de la caja).
                const map = storageMaps.get(localStorage);
                lines.push(rest
                    ? `${request}: ${map.has(rest) ? map.get(rest) : '(no hay)'}`
                    : `${request}: ${map.size ? [...map].map(([k, v]) => `${k}=${v}`).join('; ') : '(vacío)'}`);
            } else if (request === 'alerta' && celular) {
                const open = celular.dialogs.at(-1);
                lines.push(`${request}: ${open ? [open.title, open.message].filter(Boolean).join(' · ') + ` [${open.buttons.map((b) => b.text ?? 'OK').join(' | ')}]` : '(ninguna)'}`);
            } else if (request === 'voz' && celular) {
                if (!celular.voice.length) lines.push(`${request}: (nada)`);
                for (const said of celular.voice) lines.push(`${request}: ${said}`);
            } else if (request === 'vibró' && celular) {
                lines.push(`${request}: ${celular.vibrations.length ? celular.vibrations.join(', ') : 'no'}`);
            } else if (request === 'permisos' && celular) {
                const names = Object.keys(celular.permissions);
                lines.push(`${request}: ${names.length ? names.map((n) => `${n} ${celular.permissions[n] === 'granted' ? 'sí' : 'no'}`).join(', ') : '(ninguno pedido)'}`);
            } else if (request === 'señal' && celular) {
                lines.push(`${request}: ${celular.online ? 'sí' : 'no'}`);
            } else if (request === 'portapapeles' && celular) {
                lines.push(`${request}: ${celular.clipboard || '(vacío)'}`);
            } else if (request === 'notificaciones' && celular) {
                if (!celular.delivered.length && !celular.scheduled.size) lines.push(`${request}: (ninguna)`);
                for (const item of celular.delivered) lines.push(`${request}: ${item.body ? `${item.title}: ${item.body}` : item.title}`);
                if (celular.scheduled.size) lines.push(`${request}: ${celular.scheduled.size} esperando`);
            } else if (request === 'orientación' && celular) {
                lines.push(`${request}: ${celular.orientation}`);
            } else if (request === 'barra' && celular) {
                const bar = celular.bar;
                lines.push(`${request}: ${bar.hidden ? 'oculta' : `texto ${bar.style === 'light' ? 'claro' : 'oscuro'}${bar.background ? `, fondo ${bar.background}` : ''}`}`);
            } else if (request === 'accesible' && celular) {
                // React Native (D133): lo que lee TalkBack, en orden, con lo que le falta.
                const read = accessibleLines();
                if (!read.length) lines.push(`${request}: (nada para leer)`);
                for (const text of read) lines.push(`${request}: ${text}`);
            } else if (request === 'acelerómetro' && celular) {
                const { x, y, z } = celular.motion;
                lines.push(`${request}: ${celular.tiltName} (x ${x}, y ${y}, z ${z})${celular.motionListeners.size ? '' : ', nadie lo escucha'}`);
            } else if (request === 'pantallas' && celular) {
                // Expo Router (D133): las pantallas abiertas, de la primera a la que se ve.
                const screens = celular.navigator?.screens?.() ?? [];
                lines.push(`${request}: ${screens.length ? screens.join(' › ') : '(sin Expo Router)'}`);
            } else if (request === 'ruta') {
                lines.push(`${request}: ${route ?? '(sin rutas)'}`);
            } else if (head === 'dibujos' && rest) {
                // React (D132): cuántas veces se dibujó ese componente (todas sus copias juntas).
                lines.push(`${request}: ${renders.get(rest) ?? 0}`);
            } else if (request === 'avisos') {
                // React (D132): los avisos de React (una lista sin key, un campo sin onChange…), uno por renglón.
                if (!reactWarnings.length) lines.push(`${request}: (ninguno)`);
                for (const w of reactWarnings) lines.push(`${request}: ${w.split(/[.:]\s/)[0].slice(0, 90)}`);
            } else if (request === 'componentes') {
                const tree = componentTree();
                if (!tree.length) lines.push(`${request}: (ninguno)`);
                for (const c of tree) lines.push(`${request}: ${'  '.repeat(c.depth)}${c.name}${c.props.length ? ` (${c.props.join(', ')})` : ''}${c.states.length ? ` estado: ${c.states.join(', ')}` : ''}`);
            } else if (request === 'foco') {
                // Dónde quedó el foco (R05, accesibilidad): «input#nombre», «button "Cerrar"».
                const el = focusedElement();
                const tag = el?.tagName.toLowerCase();
                const name = el && (el.id ? `#${el.id}` : ` "${squish(el.getAttribute('aria-label') || el.textContent || el.getAttribute('name') || '')}"`);
                lines.push(`${request}: ${el ? tag + name : '(ninguno)'}`);
            } else if (head === 'título') {
                lines.push(`${request}: ${document.title || '(vacío)'}`);
            } else {
                const count = request.match(/^(.+?)\s+#$/);
                const attribute = request.match(/^(.+?)\s+@([\w:-]+)$/);
                const selector = count ? count[1] : attribute ? attribute[1] : request;
                const found = queryAll(selector);
                if (found === null) lines.push(`${request}: (selector mal escrito)`);
                else if (count) lines.push(`${request}: ${document.querySelectorAll(selector).length}`);
                else if (!found.length) lines.push(`${request}: (no hay)`);
                else for (const el of found) lines.push(`${request}: ${attribute ? elementValue(el, attribute[2]) : squish(el.textContent) || '(vacío)'}`);
            }
        }
        return lines;
    }

    // ───────────────────────────── Los eventos de la consigna ─────────────────────────────

    const KEYS = { espacio: [' ', 'Space'], enter: ['Enter', 'Enter'], escape: ['Escape', 'Escape'], tab: ['Tab', 'Tab'] };
    const keyInfo = (name) => {
        const known = KEYS[name.toLowerCase()];
        if (known) return { key: known[0], code: known[1] };
        if (name.length === 1) return { key: name, code: /[a-z]/i.test(name) ? `Key${name.toUpperCase()}` : /\d/.test(name) ? `Digit${name}` : name };
        return { key: name, code: name };
    };
    const eventProblems = [];

    /** «click canvas 120 80»: si los dos últimos son números, son el punto; el resto es el selector (puede tener espacios). */
    function withPoint(words) {
        const n = words.length;
        if (n >= 3 && /^-?\d+(\.\d+)?$/.test(words[n - 1]) && /^-?\d+(\.\d+)?$/.test(words[n - 2])) {
            return { selector: words.slice(0, -2).join(' '), x: Number(words[n - 2]), y: Number(words[n - 1]) };
        }
        return { selector: words.join(' ') };
    }

    /** Con el setter del navegador y no el del elemento: React (D132) vigila el del elemento y, si no, ignora el cambio. */
    function setValue(el, value) {
        const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value')?.set;
        if (setter) setter.call(el, value);
        else el.value = value;
    }

    async function runEvent(line) {
        const [verb, ...rest] = squish(line).split(' ');
        const action = verb.toLowerCase();
        // «click button "Curar"»: el primero de ese selector cuyo texto (o valor, o etiqueta) es ese (React, D132).
        // Con «tocar», lo que se toca en React Native: lo que tiene role="button" (Pressable), un enlace o un testID.
        // Un Pressable sin accessibilityRole es un div con tabindex.
        const TOUCHABLE = '[role="button"], button, a, [role="link"], [role="switch"], [role="checkbox"], [tabindex], [data-testid], label, input';
        const target = (selector, touch = false) => {
            const named = String(selector).match(/^(.*?)\s*"([^"]+)"$/);
            // Lo que se ve primero: con Expo Router, las pantallas de atrás siguen montadas pero ocultas.
            const visible = (list) => list.find((e) => e.getClientRects?.().length) ?? list[0];
            const el = named
                ? visible((() => { try { return [...document.querySelectorAll(named[1] || (touch ? TOUCHABLE : 'button, a, label, input'))]; } catch { return []; } })().filter((e) => [e.textContent, e.value, e.getAttribute?.('aria-label')].some((t) => squish(t) === named[2])))
                : visible([...(queryAll(selector) ?? [])]);
            if (!el) eventProblems.push(`${line}: no hay ningún elemento «${selector}»`);
            return el;
        };
        const mouse = (el, type, x, y) => {
            const box = el.getBoundingClientRect();
            const clientX = box.left + (x === undefined ? box.width / 2 : Number(x));
            const clientY = box.top + (y === undefined ? box.height / 2 : Number(y));
            el.dispatchEvent(new MouseEvent(type, { bubbles: !['mouseenter', 'mouseleave'].includes(type), cancelable: true, clientX, clientY, view: window }));
        };
        // Apoyar o levantar el dedo: los eventos de puntero y de mouse que escucha react-native-web.
        const press = (el, phase_) => {
            const box = el.getBoundingClientRect();
            const at = { bubbles: true, cancelable: true, clientX: box.left + box.width / 2, clientY: box.top + box.height / 2, view: window, button: 0, buttons: phase_ === 'down' ? 1 : 0, pointerId: 1, pointerType: 'touch', isPrimary: true };
            el.dispatchEvent(new PointerEvent(phase_ === 'down' ? 'pointerdown' : 'pointerup', at));
            el.dispatchEvent(new MouseEvent(phase_ === 'down' ? 'mousedown' : 'mouseup', at));
        };
        const keyboardTarget = () => focusedElement() ?? document.body;
        const key = (type, name) => keyboardTarget().dispatchEvent(new KeyboardEvent(type, { ...keyInfo(name), bubbles: true, cancelable: true }));

        switch (action) {
            case 'click': {
                const { selector, x, y } = withPoint(rest);
                const el = target(selector);
                if (!el) break;
                if (x !== undefined) {
                    mouse(el, 'mousedown', x, y);
                    mouse(el, 'mouseup', x, y);
                    mouse(el, 'click', x, y);
                } else {
                    el.click();
                }
                break;
            }
            case 'doble': { const el = target(rest.join(' ')); if (el) mouse(el, 'dblclick'); break; }
            case 'pasar': { const el = target(rest.join(' ')); if (el) { mouse(el, 'mouseover'); mouse(el, 'mouseenter'); } break; }
            case 'salir': { const el = target(rest.join(' ')); if (el) { mouse(el, 'mouseout'); mouse(el, 'mouseleave'); } break; }
            case 'mover': { const { selector, x, y } = withPoint(rest); const el = target(selector); if (el) mouse(el, 'mousemove', x, y); break; }
            case 'escribir': {
                const el = target(rest[0]);
                if (!el) break;
                el.focus();
                setValue(el, rest.slice(1).join(' '));
                el.dispatchEvent(new InputEvent('input', { bubbles: true, data: el.value, inputType: 'insertText' }));
                el.dispatchEvent(new Event('change', { bubbles: true }));
                break;
            }
            case 'elegir': {
                const el = target(rest[0]);
                if (!el) break;
                setValue(el, rest.slice(1).join(' '));
                el.dispatchEvent(new Event('input', { bubbles: true }));
                el.dispatchEvent(new Event('change', { bubbles: true }));
                break;
            }
            case 'marcar': { const el = target(rest.join(' ')); if (el) el.click(); break; }
            case 'foco': { const el = target(rest.join(' ')); if (el) el.focus(); break; }
            case 'enviar': {
                const el = target(rest.join(' '));
                const form = el?.closest('form') ?? el;
                if (form) submitForm(form);
                break;
            }
            case 'tecla': key('keydown', rest[0] ?? ''); key('keyup', rest[0] ?? ''); break;
            case 'apretar': key('keydown', rest[0] ?? ''); break;
            case 'soltar': key('keyup', rest[0] ?? ''); break;
            // React Router (D132): «atrás» y «ir /tienda» son la flecha y la barra de direcciones del navegador.
            // React Native (D133): tocar es un click; el toque largo deja el dedo apoyado más de medio segundo; girar y
            // «atrás» son los botones del celular.
            case 'tocar': {
                const el = target(rest.join(' '), true);
                if (el) el.click();
                break;
            }
            case 'tocar-largo': {
                const el = target(rest.join(' '), true);
                if (!el) break;
                press(el, 'down');
                await advance(now + 600);
                press(el, 'up');
                break;
            }
            // «deslizar abajo», «deslizar #lista final», «deslizar abajo 300»: la lista que se ve (o la de ese elemento)
            // baja, sube, va a la punta («final», «inicio») o de costado; «abajo» es ver lo de más abajo.
            case 'deslizar': {
                if (!celular) { eventProblems.push(`${line}: deslizar es del celular (React Native)`); break; }
                const words = [...rest];
                const amount = /^\d+$/.test(words.at(-1) ?? '') ? Number(words.pop()) : undefined;
                const direction = (words.pop() ?? '').toLowerCase();
                const el = words.length ? target(words.join(' ')) : firstScroller();
                if (!el) { if (!words.length) eventProblems.push(`${line}: no hay ninguna lista que se deslice`); break; }
                const scroller = scrollerOf(el) ?? el;
                // FlatList dibuja los renglones de a tandas (cada 50 ms) y los mide: recién con el último dibujado sabe si
                // llegó al final (onEndReached). Con «final», el dedo sigue empujando hasta que la lista dibujó todo.
                const list = direction === 'final' ? virtualListOf(scroller) : null;
                for (let push = 0; push < 8; push++) {
                    const allDrawn = list && list.state.cellsAroundViewport.last >= list.props.getItemCount(list.props.data) - 1;
                    if (!slide(scroller, direction, amount)) {
                        eventProblems.push(`${line}: deslizar abajo, arriba, izquierda, derecha, final o inicio`);
                        break;
                    }
                    await advance(now + 200);
                    if (!list || allDrawn) break;
                }
                break;
            }
            // «recargar» (o «recargar #lista»): tirar la lista para abajo desde arriba de todo (RefreshControl).
            case 'recargar': {
                if (!celular) { eventProblems.push(`${line}: recargar es del celular (React Native)`); break; }
                const el = rest.length ? target(rest.join(' ')) : firstScroller();
                if (el && !celular.pull(el)) eventProblems.push(`${line}: esa lista no se recarga (le falta refreshControl, o onRefresh en FlatList)`);
                else if (!el && !rest.length) eventProblems.push(`${line}: no hay ninguna lista`);
                break;
            }
            // «arrastrar #ficha 120 -40»: apoya el dedo en el medio, lo mueve de a poco (diez cuadros) y lo levanta
            // (PanResponder, en puntos del celular: x a la derecha, y para abajo).
            case 'arrastrar': {
                const dy = Number(rest.at(-1));
                const dx = Number(rest.at(-2));
                if (rest.length < 3 || !Number.isFinite(dx) || !Number.isFinite(dy)) {
                    eventProblems.push(`${line}: arrastrar <qué> <x> <y>, por ejemplo «arrastrar #ficha 100 0»`);
                    break;
                }
                const el = target(rest.slice(0, -2).join(' '), true);
                if (!el) break;
                // En puntos de la página: lo mismo que recibe PanResponder (dx, dy), aunque el celular esté achicado.
                const scale = 1;
                const box = el.getBoundingClientRect();
                const x0 = box.left + box.width / 2;
                const y0 = box.top + box.height / 2;
                // Los eventos llevan la hora del reloj de la caja (PanResponder calcula la velocidad con eso).
                const finger = (type, x, y, down) => {
                    const at = { bubbles: true, cancelable: true, clientX: x, clientY: y, screenX: x, screenY: y, view: window, button: 0, buttons: down ? 1 : 0, pointerId: 1, pointerType: 'touch', isPrimary: true };
                    for (const event of [new PointerEvent(`pointer${type}`, at), new MouseEvent(`mouse${type}`, at)]) {
                        Object.defineProperty(event, 'timeStamp', { value: now });
                        el.dispatchEvent(event);
                    }
                };
                finger('down', x0, y0, true);
                const STEPS = 10;
                for (let i = 1; i <= STEPS; i++) {
                    await advance(now + FRAME);
                    finger('move', x0 + (dx * scale * i) / STEPS, y0 + (dy * scale * i) / STEPS, true);
                }
                await advance(now + FRAME);
                finger('up', x0 + dx * scale, y0 + dy * scale, false);
                break;
            }
            // El acelerómetro (expo-sensors): «inclinar derecha» (izquierda, adelante, atrás, plano) y «sacudir».
            case 'inclinar':
                if (!celular) eventProblems.push(`${line}: inclinar es del celular (React Native)`);
                else if (!celular.tilt((rest[0] ?? '').toLowerCase().replace(/^atras$/, 'atrás'))) eventProblems.push(`${line}: inclinar izquierda, derecha, adelante, atrás o plano`);
                break;
            case 'sacudir':
                if (!celular) { eventProblems.push(`${line}: sacudir es del celular (React Native)`); break; }
                celular.shake();
                await advance(now + 250);
                return;
            case 'girar':
                if (!celular) eventProblems.push(`${line}: girar es del celular (React Native)`);
                else celular.rotate();
                break;
            case 'sin-señal':
            case 'con-señal':
                if (!celular) eventProblems.push(`${line}: la señal es del celular (React Native)`);
                else celular.setOnline(action === 'con-señal');
                break;
            case 'atrás':
            case 'atras':
            case 'ir':
                if (celular && action !== 'ir') celular.back();
                else if (!window.__cajaNavegar) eventProblems.push(`${line}: no hay ningún router en la página`);
                else window.__cajaNavegar(action === 'ir' ? (rest[0] ?? '/') : -1);
                break;
            case 'esperar': await advance(now + (Number(rest[0]) || 0)); return;
            case 'cuadros': await advance(now + (Number(rest[0]) || 0) * FRAME); return;
            default: eventProblems.push(`${line}: no conozco el evento «${verb}»`);
        }
        await advance(now);
    }

    // ───────────────────────────── El tablero (lo que se ve al costado) ─────────────────────────────

    function board() {
        purgeCookies();
        return {
            clock: Math.round(now),
            timers: timers.size,
            fired,
            cookies: [...jar].map(([name, c]) => ({ name, value: c.value, httpOnly: c.httpOnly, expires: c.expires === null ? null : Math.round(c.expires) })),
            local: [...storageMaps.get(localStorage)],
            session: [...storageMaps.get(sessionStorage)],
            requests: requests.slice(-50),
            notices: notices.slice(-50),
            route,
            node: CONFIG.node ? nodeBoard() : null,
            components: CONFIG.react ? componentTree().map((c) => ({ ...c, renders: renders.get(c.name) ?? 0 })) : null,
        };
    }

    let flushPending = false;
    function scheduleFlush() {
        if (flushPending || phase !== 'live') return;
        flushPending = true;
        real.setTimeout(() => {
            flushPending = false;
            post('live', { output: liveOutput, board: board() });
            liveOutput = '';
        }, 120);
    }
    function boardChanged() {
        if (phase === 'live') scheduleFlush();
    }

    // ───────────────────────────── El motor ─────────────────────────────

    function idle() {
        return new Promise((resolve) => {
            const channel = new real.MessageChannel();
            channel.port1.onmessage = () => resolve();
            channel.port2.postMessage(0);
        });
    }

    /** Dispara los temporizadores hasta `until` (en el reloj de la caja), dejando correr las promesas entre uno y otro. */
    async function advance(until, isDone = () => false, isRunning = () => true, jump = true) {
        let quiet = 0;
        for (;;) {
            await idle();
            if (dead || isDone()) break;
            if (real.now() > deadline) {
                timedOut = true;
                stop(`Se cortó a los ${(CONFIG.timeout ?? 5000) / 1000} segundos. ¿Hay algo que no termina?`);
                break;
            }
            const timer = nextTimer();
            if (timer && timer.at <= until) {
                quiet = 0;
                fire(timer);
                continue;
            }
            // Lo que el navegador resuelve solo (leer un Response, un Blob) puede tardar un par de vueltas.
            if (isRunning() && ++quiet > 8) break;
        }
        // «esperar 1000» mueve el reloj aunque no pase nada; el horizonte, solo si quedó algo andando.
        if (!dead && Number.isFinite(until) && (jump || timers.size)) now = Math.max(now, until);
    }

    /** Los otros archivos de la consigna (import … from './vec2.js'): js-instrument.js los renombró a «caja/vec2.js». */
    // React Router en la caja (D132): BrowserRouter y createBrowserRouter pasan a ser de memoria, empiezan en la ruta de
    // la consigna (o en /) y le cuentan al mundo adónde fueron; el mundo los puede mandar «atrás» o a otra ruta.
    const ROUTER_SHIM = `import { createElement, useEffect } from 'react';
// Con basename (la app publicada en una carpeta, como /borde/), la dirección completa lleva la carpeta adelante.
const conBase = (base, ruta) => {
    const b = String(base ?? '').replace(/\\/+$/, '');
    if (!b || ruta === b || ruta.startsWith(b + '/')) return ruta;
    return b + (ruta === '/' ? '' : ruta);
};
const inicio = (base) => [conBase(base, window.__cajaRutaInicial ?? '/')];
function Direccion({ base }) {
    const lugar = M.useLocation();
    const navegar = M.useNavigate();
    useEffect(() => { window.__cajaNavegar = navegar; }, [navegar]);
    useEffect(() => { window.__cajaRuta(conBase(base, lugar.pathname) + lugar.search + lugar.hash); }, [lugar]);
    return null;
}
export function BrowserRouter({ children, basename }) {
    return createElement(M.MemoryRouter, { initialEntries: inicio(basename), basename }, createElement(Direccion, { base: basename }), children);
}
export const HashRouter = BrowserRouter;
export function createBrowserRouter(routes, options = {}) {
    const router = M.createMemoryRouter(routes, { ...options, initialEntries: inicio(options.basename) });
    const avisar = (state) => window.__cajaRuta(conBase(options.basename, state.location.pathname) + state.location.search + state.location.hash);
    avisar(router.state);
    router.subscribe(avisar);
    window.__cajaNavegar = (destino) => router.navigate(destino);
    return router;
}
export const createHashRouter = createBrowserRouter;
`;
    let route = null;
    if (CONFIG.react) {
        define(window, '__cajaRutaInicial', CONFIG.route ?? '/');
        define(window, '__cajaRuta', (path) => {
            if (path === route) return;
            route = path;
            notice('ruta', `la dirección pasó a ser ${path}`);
        });
    }

    /* @nativo */

    /* @nodo */

    function loadFiles() {
        const imports = {};
        // React (D132): el paquete armado (react, react-dom, Zustand, React Router) y un módulo chiquito por nombre.
        if (CONFIG.react) {
            const lib = real.createObjectURL(new real.Blob([CONFIG.react.bundle], { type: 'text/javascript' }));
            imports['caja-react'] = lib;
            Object.entries(CONFIG.react.exports).forEach(([name, keys], i) => {
                // React Router: la caja no tiene dirección propia, así que los routers «del navegador» son de memoria y
                // avisan la ruta al tablero (y a «ruta» en el Estado).
                const replaced = name === 'react-router' ? ROUTER_SHIM : '';
                const own = replaced ? ['BrowserRouter', 'HashRouter', 'createBrowserRouter', 'createHashRouter'] : [];
                const rest = keys.filter((key) => !own.includes(key));
                const shim = `import { m${i} as M } from 'caja-react';\n${replaced}export default (M.default ?? M);\n`
                    + (rest.length ? `export const { ${rest.join(', ')} } = M;\n` : '');
                imports[name] = real.createObjectURL(new real.Blob([shim], { type: 'text/javascript' }));
            });
            // React Native (R07 y D133): react-native-web, que se importa como 'react-native' y toma React de arriba.
            // El paquete de react-native-web es 'caja-rnw'; 'react-native' y los módulos de Expo son los de js-sandbox/nativo/,
            // con lo que en un celular Android es distinto (nativo.js).
            if (CONFIG.react.native) {
                imports['caja-rnw'] = real.createObjectURL(new real.Blob([CONFIG.react.native], { type: 'text/javascript' }));
                for (const [name, code] of Object.entries(CONFIG.react.nativeModules ?? {})) {
                    imports[name] = real.createObjectURL(new real.Blob([code], { type: 'text/javascript' }));
                }
            }
            // Las pruebas (R05-N07): Testing Library y el vitest de la caja, en otro paquete, con un módulo por nombre.
            if (CONFIG.react.tests) {
                imports['caja-pruebas'] = real.createObjectURL(new real.Blob([CONFIG.react.tests.bundle], { type: 'text/javascript' }));
                Object.entries(CONFIG.react.tests.exports).forEach(([name, keys], i) => {
                    const shim = `import { m${i} as M } from 'caja-pruebas';\nexport default (M.default ?? M);\n`
                        + (keys.length ? `export const { ${keys.join(', ')} } = M;\n` : '');
                    imports[name] = real.createObjectURL(new real.Blob([shim], { type: 'text/javascript' }));
                });
            }
        }
        if (CONFIG.node) nodeModules(imports);
        for (const file of CONFIG.files ?? []) {
            const url = real.createObjectURL(new real.Blob([file.code], { type: 'text/javascript' }));
            scriptOffsets.set(url, { offset: 0, file: file.name });
            imports[`caja/${file.name}`] = url;
        }
        if (!Object.keys(imports).length) return;
        const map = document.createElement('script');
        map.type = 'importmap';
        map.textContent = JSON.stringify({ imports });
        document.head.append(map);
    }

    async function runScripts() {
        loadFiles();
        if (CONFIG.node) await nodeStart();
        for (const [index, script] of (CONFIG.scripts ?? []).entries()) {
            if (dead) return;
            const url = real.createObjectURL(new real.Blob([script.code], { type: 'text/javascript' }));
            scriptOffsets.set(url, { offset: script.offset ?? 0, file: null });
            let settled = false;
            import(url).then(() => (settled = true), (error) => {
                settled = true;
                uncaught(error);
            });
            // Mientras el programa espera (un await de un temporizador o del Puerto), el reloj avanza.
            const before = errorCount;
            await advance(Infinity, () => settled, () => started.has(index) && !nodeBusy());
            if (!settled && !dead) {
                notice('espera', `el programa ${CONFIG.scripts.length > 1 ? `(script ${index + 1}) ` : ''}quedó esperando algo que nunca llegó (un await sin respuesta)`);
                stalled = true;
            }
            if (errorCount > before && !settled) break;
        }
    }

    let stalled = false;

    async function main() {
        const started = real.now();
        phoneButtons();
        await runScripts();
        if (CONFIG.node && !dead) await nodeAfter();
        const events = String(CONFIG.events ?? '').split('\n').map(squish).filter((l) => l && !l.startsWith('//'));
        // Sin eventos, el reloj sigue hasta el horizonte (10 s de la Feria): así se ven las animaciones y los avisos.
        if (!dead && !(CONFIG.node && (nodeServers().length || nodeRequests))) await advance(events.length ? now : (CONFIG.horizon ?? 10000), undefined, undefined, false);
        for (const line of events) {
            if (dead) break;
            await runEvent(line);
        }
        // Lo que dejó volando el último evento (un pedido al Puerto, y los que salen de su respuesta) se espera, como
        // en un navegador; los temporizadores no, porque un bucle del juego no termina nunca.
        const flying = () => loads.size > 0 || requests.some((r) => r.status === '…');
        for (let calm = 0; (events.length || loads.size) && !dead && calm < 4;) {
            if (flying()) {
                calm = 0;
                await advance(Infinity, () => !flying());
            } else {
                calm++;
                await idle();
            }
        }
        // Después de un React.lazy, React tarda un poco (300 ms, con un temporizador) en cambiar el «Cargando…» por
        // la pieza: el reloj avanza un segundo.
        if (loaded && !dead) await advance(now + 1000, undefined, undefined, false);
        const state = CONFIG.checks ? [...eventProblems.map((p) => `! ${p}`), ...stateLines(CONFIG.checks)].join('\n') : null;
        post('done', {
            output,
            state,
            error: firstError,
            errors: errorCount,
            stopped: stopReason,
            timedOut,
            stalled,
            pending: timers.size,
            board: board(),
            ms: Math.round(real.now() - started),
            clock: Math.round(now),
            left,
            warnings: reactWarnings,
            servers: CONFIG.node ? nodeServers() : undefined,
            exitCode: CONFIG.node ? nodeExit : undefined,
        });
        if (CONFIG.live && !dead) goLive();
    }

    // En vivo (la página que se ve): el reloj de la caja sigue al reloj de verdad, y el alumno puede tocar.
    function goLive() {
        phase = 'live';
        const base = now;
        const realBase = real.now();
        const loop = () => {
            deadline = real.now() + 1500;
            if (dead) {
                post('live', { output: liveOutput, board: board(), stopped: stopReason });
                return;
            }
            const until = base + (real.now() - realBase);
            let budget = 2000;
            for (let timer = nextTimer(); timer && timer.at <= until && budget-- > 0 && !dead; timer = nextTimer()) fire(timer);
            now = Math.max(now, until);
            again(loop);
        };
        // El Node de la caja no se ve: su cuadro está escondido, y ahí el navegador no dibuja (D142).
        const again = CONFIG.node ? (fn) => real.setTimeout(fn, 25) : real.raf;
        again(loop);
        post('live', { output: '', board: board() });
    }

    document.addEventListener('DOMContentLoaded', () => {
        main().catch((error) => post('done', { output, state: null, error: describeError(error), board: board(), ms: 0, clock: 0 }));
    });
})();
