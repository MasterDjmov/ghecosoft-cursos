// Copia los archivos de muestra del Visor (cap. 28 de FullCursos, ejemplo 15) a resources/js/runners/x86/muestras.js
// (D139): la carpeta «muestras/» que los programas del tablero encuentran en su Linux y en su Windows de mentira.
// Son los «hola» de la Forja en los cuatro formatos, un .EXE de DOS y una nota. Correrlo si cambian en el material.
//
//   node scripts/asm3264/armar-muestras.mjs

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const DIR = join(homedir(), 'Programas/Cursos/FullCursos/28-Ensamblador-32-64/1-x86-32-La-Forja/15-Proyecto-Visor/muestras');
const out = {};
for (const f of readdirSync(DIR).sort()) out[f] = readFileSync(join(DIR, f)).toString('base64');
writeFileSync(
    'resources/js/runners/x86/muestras.js',
    `// Generado por scripts/asm3264/armar-muestras.mjs desde FullCursos (cap. 28): no editar a mano.\n` +
        `// Los archivos de la carpeta «muestras/» (en base64): solo se leen como datos, nunca se ejecutan.\n\n` +
        `const FILES = ${JSON.stringify(out, null, 4)};\n\n` +
        `/** Las muestras, con su ruta en la carpeta del programa: { 'muestras/hola32': Uint8Array, … } */\n` +
        `export function sampleFiles() {\n` +
        `    return Object.fromEntries(Object.entries(FILES).map(([name, data]) => [\`muestras/\${name}\`, Uint8Array.from(atob(data), (c) => c.charCodeAt(0))]));\n` +
        `}\n`,
);
console.log(`Listo: ${Object.keys(out).length} muestras.`);
