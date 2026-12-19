#!/usr/bin/env node
// Compila los .c de «#### Archivos» del curso de Ensamblador 32/64 (D139, fase 6) para Linux (gcc) y para Windows (mingw) y
// los guarda en resources/js/runners/x86/c-objetos.js: el tablero los enlaza con el .asm del alumno. Correrlo cada vez
// que se agrega o se cambia un .c en el curso (probar-curso.mjs avisa si falta).
//   node scripts/asm3264/armar-c.mjs [cursos/ensamblador-32-64]
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fingerprint } from '../../resources/js/runners/x86/c-objetos.js';
import { compileC } from './material3.mjs';

const dir = process.argv[2] ?? 'cursos/ensamblador-32-64';
const target = new URL('../../resources/js/runners/x86/c-objetos.js', import.meta.url);
const tmp = mkdtempSync(join(tmpdir(), 'armar-c-'));
const found = new Map();
for (const f of readdirSync(dir).filter((x) => x.endsWith('.md')).sort()) {
    for (const m of readFileSync(join(dir, f), 'utf8').matchAll(/^`?([\w.-]+\.c)`?\s*\n```c\n([\s\S]*?)\n```/gm)) found.set(fingerprint(m[2]), { name: m[1], text: m[2] });
}
const rows = [];
let n = 0;
for (const [key, { name, text }] of [...found].sort(([a], [b]) => (a < b ? -1 : 1))) {
    const path = join(tmp, `${n++}.c`);
    writeFileSync(path, `${text}\n`);
    const both = [false, true].map((windows) => Buffer.from(compileC(path, windows)).toString('base64'));
    rows.push(`    '${key}': ['${both[0]}', '${both[1]}'], // ${name}`);
}
const source = readFileSync(target, 'utf8');
writeFileSync(target, source.replace(/const OBJECTS = \{[\s\S]*?\};\n/, `const OBJECTS = {${rows.length ? `\n${rows.join('\n')}\n` : ''}};\n`));
console.log(`${rows.length} archivos .c compilados para los dos sistemas`);
