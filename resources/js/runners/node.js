// Node y Express en el navegador de quien ejecuta (D142). El programa del alumno corre en la misma caja de JavaScript
// (js-caja.js: sandbox sin mismo origen y sin red), con los módulos de Node y los paquetes del curso en un paquete que se
// le pasa como texto (public/toolchains/node, lo arma scripts/build-node-toolchain.mjs). `listen(3000)` no abre ningún
// puerto: los pedidos (.http, el panel o el propio fetch del programa) se entregan adentro de la caja.
import { NODE_BASE, NODE_BUILTINS, NODE_VERSION } from './node-config.js';
import { runJavaScript } from './javascript.js';

export { stopCaja } from './javascript.js';
export { sendToCaja } from './js-caja.js';

let library = null;
let database = null;

async function download(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`No se pudo bajar ${url} (${response.status}).`);
    let bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes[0] === 0x1f && bytes[1] === 0x8b) {
        bytes = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    }

    return new TextDecoder().decode(bytes);
}

function loadLibrary() {
    library ??= Promise.all([download(`${NODE_BASE}/node-${NODE_VERSION}.js.gz`), download(`${NODE_BASE}/modulos-${NODE_VERSION}.json.gz`)])
        .then(([bundle, data]) => ({ bundle, ...JSON.parse(data) }), (error) => {
            library = null;
            throw error;
        });

    return library;
}

function loadDatabase() {
    database ??= download(`${NODE_BASE}/mysql-${NODE_VERSION}.js.gz`).catch((error) => {
        database = null;
        throw error;
    });

    return database;
}

const isCode = (name) => /\.m?js$/.test(name);

/**
 * @param {string} code el archivo del editor (`mainFile`, por defecto index.js)
 * @param {object} options los de runJavaScript (js-caja.js), más `files` (los otros archivos del proyecto: .js, .json, .sql,
 *   .env…), `requests` (los pedidos, como un archivo .http) y `onStatus`
 */
export async function runNode(code, options = {}) {
    const main = options.mainFile ?? 'index.js';
    const project = { ...(options.files ?? {}), [main]: code };
    const usesBase = Object.entries(project).some(([name, text]) => isCode(name) && /['"]mysql2(?:\/promise)?['"]/.test(String(text)));
    options.onStatus?.('Prendiendo Node…');
    let lib;
    let sql = null;
    try {
        [lib, sql] = await Promise.all([loadLibrary(), usesBase ? loadDatabase() : null]);
    } catch (error) {
        return { output: '', error: `✗ No se pudo cargar Node: ${error.message}\n  Revisá la conexión y probá de nuevo.`, stderr: '', ms: 0, state: null, board: null, notes: [], line: null };
    }
    const files = {};
    for (const [name, text] of Object.entries(project)) {
        if (name === main) continue;
        if (isCode(name)) files[name] = text;
        if (name.endsWith('.json')) files[name] = `export default ${text};`;
    }
    const builtins = Object.keys(NODE_BUILTINS);
    options.onStatus?.('Ejecutando…');

    return runJavaScript(code, {
        ...options,
        timeout: options.timeout ?? 15000,
        files,
        page: '',
        node: {
            main,
            bundle: lib.bundle,
            names: lib.names,
            exports: lib.exports,
            builtins: builtins.length,
            modules: [...lib.names.filter((name) => name !== 'test'), ...builtins.map((name) => `node:${name}`), ...lib.sql],
            project,
            requests: options.requests ?? '',
            sql,
            sqlNames: lib.sql,
            sqlFiles: Object.entries(project).filter(([name]) => name.endsWith('.sql')).map(([, text]) => text),
        },
    });
}
