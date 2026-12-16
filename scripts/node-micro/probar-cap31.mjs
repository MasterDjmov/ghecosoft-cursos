// La prueba de aceptación del Node de la caja (D142): los archivos de prueba del capítulo 31 de FullCursos (node:test,
// Express, mysql2, JWT…) corren SIN CAMBIOS en la caja, en Chrome. Los mismos pasan en Node de verdad con su MariaDB
// (verificar.sh del capítulo).
// Uso: node scripts/node-micro/probar-cap31.mjs [filtro] [--ver]   (antes: node scripts/build-node-toolchain.mjs)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { openBench } from './banco.mjs';

const CAP31 = process.env.CAP31 ?? path.join(os.homedir(), 'Programas/Cursos/FullCursos/31-Node-Express');
const filter = process.argv.slice(2).find((a) => !a.startsWith('--')) ?? '';
const files = {};
const read = (folder, prefix = '') => {
    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
        if (['node_modules', '13-React-Auth', 'package-lock.json', 'probar-web.js', 'dist'].includes(entry.name) || (entry.name.startsWith('.') && entry.name !== '.env.ejemplo')) continue;
        if (entry.isDirectory()) read(path.join(folder, entry.name), `${prefix}${entry.name}/`);
        else if (/\.(js|json|sql|http)$/.test(entry.name)) files[prefix + entry.name] = fs.readFileSync(path.join(folder, entry.name), 'utf8');
    }
};
read(CAP31);
files['.env'] = fs.readFileSync(path.join(CAP31, '.env.ejemplo'), 'utf8');
const programs = Object.keys(files).filter((name) => (/\.test\.js$/.test(name) || ['01-Hola-Node/main.js', '09-Contrasenas/main.js', '10-JWT/main.js', '06-MySQL/inyeccion.js'].includes(name)) && name.includes(filter)).sort();

const bench = await openBench();
let bad = 0;
try {
    for (const name of programs) {
        // Solo lo que hace falta: la carpeta de la prueba, la base y las herramientas.
        const result = await bench.run(files[name], { files, mainFile: name, timeout: 60000 });
        const fails = Number(result.output.match(/^ℹ fail (\d+)/m)?.[1] ?? 0);
        const ok = !result.error && !fails && (!/\.test\.js$/.test(name) || /^ℹ pass [1-9]/m.test(result.output));
        if (!ok) bad++;
        console.log(`${ok ? '✔' : '✖'} ${name}  ${result.output.match(/^ℹ pass \d+/m)?.[0].slice(2) ?? ''}  ${result.ms} ms`);
        if (!ok || process.argv.includes('--ver')) console.log([result.output, result.error, ...result.notes].filter(Boolean).join('\n').replace(/^/gm, '    '));
    }
} finally {
    await bench.close();
}
console.log(bad ? `${bad} de ${programs.length} con problemas` : `Todo OK: ${programs.length} programas`);
process.exit(bad ? 1 : 0);
