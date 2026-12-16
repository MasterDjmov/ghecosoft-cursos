// Prueba de aceptación del Node de la caja (D142) en Chrome: la consola, los módulos, los pedidos .http, los errores en
// criollo, la base, el servidor en vivo y que no toque nada de afuera. Correrla después de tocar resources/node-caja,
// runners/node.js, js-caja.js, js-instrument.js o js-sandbox/.
// Uso: node scripts/node-micro/probar-caja.mjs [--ver] [--catedra=carpeta]   (antes: node scripts/build-node-toolchain.mjs)
import fs from 'node:fs';
import path from 'node:path';
import { openBench } from './banco.mjs';
import { splitProject } from '../../resources/js/tools/node-project.js';

const SQL = `CREATE DATABASE central; USE central; CREATE TABLE p (id INT AUTO_INCREMENT PRIMARY KEY, nombre VARCHAR(20) NOT NULL UNIQUE); INSERT INTO p (nombre) VALUES ('Pan'), ('Leche');`;
const EXPRESS = "import express from 'express';\nconst app = express();\napp.use(express.json());\n";
const DB = "import mysql from 'mysql2/promise';\nconst db = mysql.createPool({ host: 'localhost', user: 'central', password: 'central123', database: 'central' });\n";
const CASES = [
    ['la consola y los globales', "console.log(typeof document, typeof process, process.version.split('.')[0], Buffer.from('hola').toString('base64'), Buffer.from('hi'));", {}, { output: 'undefined object v24 aG9sYQ== <Buffer 68 69>' }],
    ['módulos, JSON, .env y archivos', "import { sumar } from './lib/cuentas.js';\nimport datos from './datos.json' with { type: 'json' };\nimport { readFile } from 'node:fs/promises';\nimport path from 'path';\nconsole.log(sumar(1, 2), datos.a, process.env.PUERTO, (await readFile('datos.json', 'utf8')).length, path.join('a', '..', 'b'), import.meta.url);",
        { files: { 'lib/cuentas.js': "import { uno } from '../uno.js';\nexport const sumar = (a, b) => a + b * uno;", 'uno.js': 'export const uno = 1;', 'datos.json': '{"a":5}', '.env': '# el puerto\nPUERTO=3000 # acá\n' } }, { output: '3 5 3000 7 b file:///proyecto/index.js' }],
    ['los pedidos .http', `${EXPRESS}const lista = [{ id: 1, nombre: 'Pan' }];\napp.get('/productos', (req, res) => res.json(lista));\napp.post('/productos', (req, res) => { const nuevo = { id: lista.length + 1, ...req.body }; lista.push(nuevo); res.status(201).location('/productos/' + nuevo.id).json(nuevo); });\napp.delete('/productos/:id', (req, res) => res.status(204).end());\napp.listen(3000, () => console.log('escuchando'));`,
        { requests: "@url=http://localhost:3000\n\n### Todos\nGET {{url}}/productos\n\n### Crear\n# @name alta\n# @cabeceras Location\nPOST {{url}}/productos\nContent-Type: application/json\n\n{ \"nombre\": \"Leche\" }\n\n###\n@nuevo = {{alta.response.body.id}}\n\n### Borrar\nDELETE {{url}}/productos/{{nuevo}}\n\n### No está\nGET /nada" },
        { output: 'escuchando\n\n→ GET /productos\n← 200 OK\n[{ "id": 1, "nombre": "Pan" }]\n\n→ POST /productos\n← 201 Created\nLocation: /productos/2\n{ "id": 2, "nombre": "Leche" }\n\n→ DELETE /productos/2\n← 204 No Content\n\n→ GET /nada\n← 404 Not Found\n(página HTML) Cannot GET /nada' }],
    ['un pedido que nadie contesta', `${EXPRESS}app.get('/', (req, res) => {});\napp.listen(3000);`, { requests: 'GET /' }, { has: 'Sin respuesta' }],
    ['sin listen', `${EXPRESS}app.get('/', (req, res) => {});`, { requests: 'GET http://localhost:3000/' }, { has: '¿llamaste a app.listen(3000)?' }],
    ['dos respuestas', `${EXPRESS}app.get('/', (req, res) => { res.json(1); res.json(2); });\napp.listen(3000);`, { requests: 'GET /' }, { has: '← 200 OK' }],
    ['un error en la ruta, con su línea', `${EXPRESS}app.get('/', (req, res) => {\n  res.json(nada.x);\n});\napp.use((e, req, res, next) => res.status(500).json({ error: e.message, linea: e.stack.split('\\n')[1].trim() }));\napp.listen(3000);`, { requests: 'GET /' }, { has: '"linea": "at file:///proyecto/index.js:5:12"' }],
    ['la base', `${DB}const [filas] = await db.execute('SELECT * FROM p WHERE id = ?', [2]);\nconsole.log(filas);\ntry { await db.execute('INSERT INTO p (nombre) VALUES (?)', ['Pan']); } catch (e) { console.log(e.code, e.message); }`, { files: { 'base.sql': SQL } }, { output: "[ { id: 2, nombre: 'Leche' } ]\nER_DUP_ENTRY Duplicate entry 'Pan' for key 'p.nombre'" }],
    ['una transacción que se deshace', `${DB}const c = await db.getConnection();\nawait c.beginTransaction();\nawait c.execute("INSERT INTO p (nombre) VALUES ('Té')");\nawait c.rollback();\nc.release();\nconst [r] = await db.execute("INSERT INTO p (nombre) VALUES ('Mate')");\nconsole.log(r.insertId, (await db.query('SELECT COUNT(*) AS n FROM p'))[0][0].n);`, { files: { 'base.sql': SQL } }, { output: '4 3' }],
    ['la clave equivocada', `import mysql from 'mysql2/promise';\nawait mysql.createConnection({ host: 'localhost', user: 'central', password: 'mala', database: 'central' });`, { files: { 'base.sql': SQL } }, { error: 'La base no dejó entrar al usuario «central»', line: 2 }],
    ['bcrypt y JWT', "import bcrypt from 'bcrypt';\nimport jwt from 'jsonwebtoken';\nconst h = await bcrypt.hash('hola', 4);\nconst t = jwt.sign({ id: 1 }, 's', { expiresIn: '1h' });\nconsole.log(h.length, await bcrypt.compare('hola', h), jwt.verify(t, 's').id);", {}, { output: '60 true 1' }],
    ['import sin la extensión', "import { a } from './lib';", { files: { 'lib.js': 'export const a = 1;' } }, { error: '¿Querías «lib.js»?', line: 1 }],
    ['un paquete que no está', "import _ from 'lodash';", {}, { error: "Cannot find package 'lodash'", line: 1 }],
    ['require', "const express = require('express');", {}, { error: 'import, no con require', line: 1 }],
    ['document no existe', "console.log(1);\ndocument.title = 'x';", {}, { error: '«document» es del navegador', line: 2 }],
    ['el puerto ocupado', `${EXPRESS}app.listen(3000);\napp.listen(3000);`, {}, { error: 'El puerto 3000 ya está ocupado' }],
    ['process.exit corta', "console.log('a');\nprocess.exit(1);\nconsole.log('b');", {}, { output: 'a' }],
    ['un bucle sin fin', 'while (true) {}', { timeout: 2000 }, { error: 'Se cortó a los 2 segundos' }],
    ['node:test', "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\ntest('suma', () => assert.equal(1 + 1, 2));\ntest('mal', () => assert.equal(1, 2));", {}, { output: '✔ suma\n✖ mal\n    AssertionError: se esperaba 2 y llegó 1\n\nℹ tests 2\nℹ pass 1\nℹ fail 1' }],
    ['readline', "import readline from 'node:readline/promises';\nconst rl = readline.createInterface({ input: process.stdin, output: process.stdout });\nconst n = await rl.question('¿Nombre? ');\nrl.close();\nconsole.log('Hola', n);", { stdin: 'Nima' }, { output: '¿Nombre? Nima\nHola Nima' }],
    ['no hay red', "try { await fetch('https://example.com'); } catch (e) { console.log(e.message, e.cause.code); }", {}, { output: 'fetch failed ENOTFOUND' }],
    ['no se ve la página de afuera', "try { console.log(globalThis.parent.document.cookie); } catch (e) { console.log(e.name); }", {}, { output: 'SecurityError' }],
    ['el límite de pedidos', `${EXPRESS}import { rateLimit } from 'express-rate-limit';\napp.use(rateLimit({ windowMs: 60000, limit: 1 }));\napp.get('/', (req, res) => res.json(1));\napp.listen(3000);`, { requests: 'GET /\n###\nGET /' }, { has: '← 429 Too Many Requests' }],
];

const bench = await openBench();
const show = process.argv.includes('--ver');
let bad = 0;
const check = (name, ok, detail) => {
    if (!ok) bad++;
    console.log(`${ok ? '✔' : '✖'} ${name}`);
    if (!ok || show) console.log(String(detail).replace(/^/gm, '    '));
};
try {
    for (const [name, code, options, want] of CASES) {
        const r = await bench.run(code, options);
        const ok = (want.output === undefined || (r.output === want.output && !r.error)) && (!want.has || r.output.includes(want.has)) && (!want.error || String(r.error).includes(want.error)) && (!want.line || r.line === want.line);
        check(name, ok, `${r.output}\n[error] ${r.error}\n[línea] ${r.line}\n[notas] ${r.notes.join(' | ')}`);
    }

    // En vivo: el servidor queda prendido y recuerda lo que pasó entre un pedido y otro.
    const live = await bench.run(`${EXPRESS}let n = 0;\napp.get('/suma', (req, res) => res.json({ n: ++n }));\napp.get('/log', (req, res) => { console.log('pasó'); setTimeout(() => res.send('tarde'), 200); });\napp.get('/cae', () => { setTimeout(() => { throw new Error('pum'); }, 5); });\napp.listen(3000);`, { live: true });
    check('en vivo: queda escuchando', JSON.stringify(live.servers) === '[3000]' && !live.error, JSON.stringify(live));
    await bench.evaluate("pedir('GET /suma')");
    const second = await bench.evaluate("pedir('GET http://localhost:3000/suma')");
    check('en vivo: recuerda', second[0].body === '{ "n": 2 }', JSON.stringify(second));
    const late = await bench.evaluate("pedir('GET /log')");
    await new Promise((r) => setTimeout(r, 300));
    check('en vivo: espera y escribe en la consola', late[0].body === 'tarde' && (await bench.evaluate('vivo.output')).includes('pasó'), JSON.stringify(late));
    bench.evaluate("pedir('GET /cae')").catch(() => {});
    await new Promise((r) => setTimeout(r, 800));
    check('en vivo: el servidor se cae', /se cayó \(línea 7\)/.test(await bench.evaluate('String(window.vivo.stopped)')), await bench.evaluate('JSON.stringify(window.vivo)'));
    await bench.evaluate('parar()');

    // Los ejemplos de La Central (resources/node-caja/ejemplos), con sus propios pedidos.
    const folderOf = new URL('../../resources/node-caja/ejemplos/', import.meta.url);
    const EXAMPLES = { servidor: [200, 200, 404], memoria: [200, 200, 201, 400, 200, 204, 404], base: [200, 200, 201, 400, 204], login: [200, 401, 200, 403], pruebas: [] };
    for (const [key, codes] of Object.entries(EXAMPLES)) {
        const [first, ...rest] = splitProject(fs.readFileSync(new URL(`${key}.txt`, folderOf), 'utf8'));
        const r = await bench.run(first.text, { mainFile: first.name, files: Object.fromEntries(rest.map((f) => [f.name, f.text])), requests: rest.find((f) => f.name.endsWith('.http'))?.text });
        const got = [...r.output.matchAll(/^← (\d+)/gm)].map((m) => Number(m[1]));
        check(`el ejemplo «${key}»`, !r.error && got.join() === codes.join() && (codes.length || r.output.includes('ℹ fail 0')), `${r.output}\n${r.error}`);
    }

    // La API final de la cátedra, sin tocarla, con sus archivos .http.
    const folder = process.argv.find((a) => a.startsWith('--catedra='))?.slice(10);
    if (folder) {
        const files = Object.fromEntries(fs.readdirSync(folder).filter((f) => /\.js$/.test(f)).map((f) => [f, fs.readFileSync(path.join(folder, f), 'utf8')]));
        files['base.sql'] = fs.readFileSync(process.argv.find((a) => a.startsWith('--sql='))?.slice(6), 'utf8');
        files['.env'] = 'DB_HOST=localhost\nDB_USER=central\nDB_PASS=central123\nDB_DATABASE=central\nJWT_SECRET=secreto\n';
        for (const http of fs.readdirSync(folder).filter((f) => f.endsWith('.http'))) {
            const r = await bench.run(files['index.js'], { files, requests: fs.readFileSync(path.join(folder, http), 'utf8'), timeout: 30000 });
            console.log(`── ${http} ──\n${r.output}\n${r.error ?? ''}${r.notes.join('\n')}`);
        }
    }
} finally {
    await bench.close();
}
console.log(bad ? `${bad} con problemas` : 'Todo OK');
process.exit(bad ? 1 : 0);
