// Compara la base de la caja (D142, resources/node-caja/mysql.js) con una MariaDB de verdad, consulta por consulta: filas,
// cabeceras y códigos de error. La MariaDB es descartable: la levanta el capítulo 31 de FullCursos.
// Uso: CAP31=…/31-Node-Express; $CAP31/herramientas/con-base-temporal.sh node scripts/node-micro/probar-base.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { NODE_VERSION } from '../../resources/js/runners/node-config.js';
import { CONSULTAS } from './consultas.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CAP31 = process.env.CAP31 ?? path.join(os.homedir(), 'Programas/Cursos/FullCursos/31-Node-Express');
const real = createRequire(path.join(CAP31, 'package.json'))('mysql2/promise');
const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'base-caja-'));
const file = path.join(folder, 'mysql.mjs');
fs.writeFileSync(file, zlib.gunzipSync(fs.readFileSync(path.join(ROOT, `public/toolchains/node/mysql-${NODE_VERSION}.js.gz`))));
const box = await import(pathToFileURL(file));
await box.prender({ user: 'central', password: 'central123', sql: [fs.readFileSync(path.join(CAP31, 'base/usuario.sql'), 'utf8'), fs.readFileSync(path.join(CAP31, 'base/central.sql'), 'utf8')] });

const a = await real.createConnection({ host: process.env.DB_HOST, port: Number(process.env.DB_PORT), user: 'central', password: 'central123', database: 'central' });
const b = await box.createConnection({ host: 'localhost', user: 'central', password: 'central123', database: 'central' });
const ask = async (connection, text, values) => {
    try {
        const [result] = text.startsWith('q:') ? await connection.query(text.slice(2), values) : await connection.execute(text, values ?? []);
        return Array.isArray(result) ? JSON.stringify(result) : JSON.stringify({ affectedRows: result.affectedRows, insertId: result.insertId });
    } catch (error) {
        return { code: error.code ?? error.name, message: error.message };
    }
};
// Donde MySQL 8 y MariaDB contestan distinto, la caja sigue a MySQL 8: no se cuentan.
const MYSQL8 = ['ER_CHECK_CONSTRAINT_VIOLATED', 'ER_FK_CANNOT_DROP_PARENT'];
const tidy = (text) => text.replace(/\b(int|tinyint)\(\d+\)( unsigned)?/g, '$1$2').replaceAll('current_timestamp()', 'CURRENT_TIMESTAMP');
let bad = 0;
for (const [text, values] of CONSULTAS) {
    const [one, two] = [await ask(a, text, values), await ask(b, text, values)];
    const same = typeof one === 'string' && typeof two === 'string' ? tidy(one) === tidy(two) : one.code === two.code || MYSQL8.includes(two.code);
    if (!same) bad++;
    if (!same || process.argv.includes('--ver')) console.log(`${same ? '✔' : '✖'} ${text} ${values ? JSON.stringify(values).slice(0, 80) : ''}\n   MariaDB ${JSON.stringify(one)}\n   caja    ${JSON.stringify(two)}`);
}
console.log(bad ? `${bad} de ${CONSULTAS.length} distintas` : `Todo igual: ${CONSULTAS.length} consultas`);
await a.end();
fs.rmSync(folder, { recursive: true });
process.exit(bad ? 1 : 0);
