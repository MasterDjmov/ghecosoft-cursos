// Copia el grimorio y la capa de plataforma del cap. 28 de FullCursos a resources/js/runners/x86/includes.js
// (D139): lo que el alumno incluye con include '../../grimorio/linux32.inc' (o win32.inc) en el tablero. Correrlo cuando
// cambien esos archivos en el material.
//
//   node scripts/asm3264/armar-includes.mjs

import { readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const MATERIAL = join(homedir(), 'Programas/Cursos/FullCursos/28-Ensamblador-32-64');
const FILES = {
    'grimorio/linux32.inc': '1-x86-32-La-Forja/grimorio/linux32.inc',
    'plataforma/linux32.inc': '1-x86-32-La-Forja/plataforma/linux32.inc',
    'plataforma/comun.inc': '1-x86-32-La-Forja/plataforma/comun.inc',
    'grimorio/win32.inc': '1-x86-32-La-Forja/grimorio/win32.inc',
    'grimorio/linux64.inc': '2-x86-64-Supernova/grimorio/linux64.inc',
    'grimorio/win64.inc': '2-x86-64-Supernova/grimorio/win64.inc',
    'plataforma/linux64.inc': '2-x86-64-Supernova/plataforma/linux64.inc',
    'plataforma/windows64.inc': '2-x86-64-Supernova/plataforma/windows64.inc',
    'plataforma/comun64.inc': '2-x86-64-Supernova/plataforma/comun64.inc',
    'plataforma/windows32.inc': '1-x86-32-La-Forja/plataforma/windows32.inc',
};
const out = {};
for (const [key, rel] of Object.entries(FILES)) out[key] = readFileSync(join(MATERIAL, rel), 'utf8').replace(/\r/g, '');
writeFileSync(
    'resources/js/runners/x86/includes.js',
    `// Generado por scripts/asm3264/armar-includes.mjs desde FullCursos (cap. 28): no editar a mano.\n` +
        `// El grimorio y la capa de plataforma que el alumno incluye en el tablero (D139).\n\n` +
        `export const INCLUDES = ${JSON.stringify(out, null, 4)};\n`,
);
console.log(`Listo: ${Object.keys(out).length} archivos.`);
