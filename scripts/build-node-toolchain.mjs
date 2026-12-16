#!/usr/bin/env node
// Arma el Node de la caja (D142), en public/toolchains/node/:
//   node-<n>.js.gz      Express y los demás paquetes del curso con los módulos de Node en versión de navegador
//                       (resources/node-caja/node/), en un solo módulo
//   modulos-<n>.json.gz para cada nombre que se puede importar, sus exportaciones
//   mysql-<n>.js.gz     mysql2 sobre un SQLite en memoria (resources/node-caja/mysql.js); se baja solo si se usa
// Uso: node scripts/build-node-toolchain.mjs [--legible]   (después de npm install; lo corre solo deploy.sh)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public/toolchains/node');
const SHIMS = path.join(ROOT, 'resources/node-caja/node');
const { NODE_VERSION, NODE_BUILTINS, NODE_PACKAGES, NODE_SQL } = await import(pathToFileURL(path.join(ROOT, 'resources/js/runners/node-config.js')));
const readable = process.argv.includes('--legible');
const identifiers = (module) => Object.keys(module).filter((key) => key !== 'default' && key !== 'module.exports' && key !== '__esModule' && /^[A-Za-z_$][\w$]*$/.test(key)).sort();

// Los módulos que piden los paquetes por adentro: los de la caja o su versión de navegador.
const npm = (file) => path.join(ROOT, 'node_modules', file);
const REPLACED = {
    http: 'http.js', https: 'http.js', fs: 'fs.js', 'fs/promises': 'fs-promises.js', url: 'url.js', util: 'util.js', os: 'os.js', crypto: 'crypto.js', assert: 'assert.js',
    net: 'varios.js', zlib: 'varios.js', tty: 'varios.js', async_hooks: 'varios.js', diagnostics_channel: 'diagnostics_channel.js', process: 'process.js', 'process/': 'process.js',
    path: npm('path-browserify/index.js'), events: npm('events/events.js'), buffer: 'buffer-npm.js', stream: npm('readable-stream/lib/ours/browser.js'),
    string_decoder: npm('string_decoder/lib/string_decoder.js'), querystring: npm('querystring-es3/index.js'), 'node:test': 'test.js',
};
const builtins = {
    name: 'node-de-la-caja',
    enforce: 'pre',
    resolveId(id) {
        const file = REPLACED[id] ?? REPLACED[id.replace(/^node:/, '')];
        if (!file) return null;
        return path.isAbsolute(file) ? file : path.join(SHIMS, file);
    },
};

async function bundle(code, { inject = {}, define = {} } = {}) {
    const entry = path.join(ROOT, 'resources/node-caja/.entrada.js');
    fs.writeFileSync(entry, code);
    try {
        const result = await build({
            configFile: false,
            logLevel: 'warn',
            root: ROOT,
            publicDir: false,
            plugins: [builtins],
            define: { 'process.env.NODE_ENV': '"development"', ...define },
            build: {
                write: false,
                minify: !readable,
                lib: { entry, formats: ['es'], fileName: 'node' },
                rollupOptions: { transform: { inject }, output: { codeSplitting: false } },
            },
        });
        return (Array.isArray(result) ? result[0] : result).output.find((o) => o.type === 'chunk').code;
    } finally {
        fs.rmSync(entry, { force: true });
    }
}

// 1. Cada módulo, con sus exportaciones: las de los paquetes, como las ve Node de verdad.
const names = [];
const exportsOf = {};
const lines = [];
const add = async (name, source, keys) => {
    lines.push(`export * as m${names.length} from ${JSON.stringify(source)};`);
    names.push(name);
    exportsOf[name] = keys;
};
for (const [name, file] of Object.entries(NODE_BUILTINS)) {
    const source = fs.readFileSync(path.join(SHIMS, `${file}.js`), 'utf8');
    const keys = new Set();
    for (const m of source.matchAll(/^export (?:async )?(?:const|let|function\*?|class) (\w+)/gm)) keys.add(m[1]);
    for (const m of source.matchAll(/^export (?:const )?\{([^}]+)\}/gm)) for (const part of m[1].split(',')) if (part.trim()) keys.add(part.trim().split(/\s+as\s+|\s*:\s*/).at(-1));
    await add(name, path.join(SHIMS, `${file}.js`), [...keys].sort());
}
for (const [name, source] of Object.entries(NODE_PACKAGES)) await add(name, source, identifiers(await import(source)));
// Lo que usa la caja para manejarlo.
lines.push(`export * as caja from ${JSON.stringify(path.join(ROOT, 'resources/node-caja/caja.js'))};`);

const global = path.join(SHIMS, 'global.js');
const inject = Object.fromEntries(['Buffer', 'process', 'setImmediate', 'global'].map((key) => [key, [global, key]]));
const main = await bundle(`${lines.join('\n')}\n`, { inject });
const sql = await bundle(`export * from ${JSON.stringify(path.join(ROOT, 'resources/node-caja/mysql.js'))};\nexport { default } from ${JSON.stringify(path.join(ROOT, 'resources/node-caja/mysql.js'))};\n`, { define: { process: 'undefined', 'globalThis.process': 'undefined' } });

const gzip = (text) => zlib.gzipSync(Buffer.from(text), { level: 9 });
fs.mkdirSync(OUT, { recursive: true });
for (const old of fs.readdirSync(OUT)) fs.rmSync(path.join(OUT, old));
fs.writeFileSync(path.join(OUT, `node-${NODE_VERSION}.js.gz`), gzip(main));
fs.writeFileSync(path.join(OUT, `modulos-${NODE_VERSION}.json.gz`), gzip(JSON.stringify({ names, exports: exportsOf, sql: NODE_SQL })));
fs.writeFileSync(path.join(OUT, `mysql-${NODE_VERSION}.js.gz`), gzip(sql));
for (const file of fs.readdirSync(OUT)) console.log(`${file}  ${(fs.statSync(path.join(OUT, file)).size / 1024).toFixed(0)} KB`);
