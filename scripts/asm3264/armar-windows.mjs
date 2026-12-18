// Arma resources/js/runners/x86/windows-api.js (D139, fase 3) desde los include de fasm2 del cap. 28 de FullCursos:
// las constantes de win32a.inc (equates/kernel32, user32 y gdi32: STD_OUTPUT_HANDLE, MB_OK…) ya calculadas, y las
// listas de api/kernel32.inc y api/user32.inc (import + api), para que include 'api/kernel32.inc' funcione igual que
// en la compu sin mandar los archivos enteros. Correrlo cuando cambie fasm2 en el material.
//
//   node scripts/asm3264/armar-windows.mjs

import { readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { Lin, evaluate, tokenize, stripComment } from '../../resources/js/runners/x86/expr.js';

const INC = join(homedir(), 'Programas/Cursos/FullCursos/28-Ensamblador-32-64/herramientas/fasm2/include');
const read = (f) => readFileSync(join(INC, f), 'utf8').replace(/\r/g, '');
// Renglones lógicos: sin comentarios y con los \ del final pegados.
const logical = (text) => {
    const out = [];
    let cur = '';
    for (const raw of text.split('\n')) {
        const t = stripComment(raw);
        if (/\\\s*$/.test(t)) { cur += t.replace(/\\\s*$/, ' '); continue; }
        out.push(cur + t);
        cur = '';
    }
    return out.map((l) => l.trim()).filter(Boolean);
};

// ── Las constantes ──
function constants(files) {
    const equates = {};
    for (const f of files) {
        let inStruct = false;
        for (const line of logical(read(f))) {
            if (/^struct\b/i.test(line)) { inStruct = true; continue; }
            if (/^ends\b/i.test(line)) { inStruct = false; continue; }
            if (inStruct) continue;
            const m = /^([A-Za-z_][\w]*)\s*=\s*(.+)$/.exec(line);
            if (!m) continue;
            const v = evaluate(tokenize(m[2]), (n) => {
                if (!(n in equates)) throw new Error(`${f}: ${n} sin definir (en ${m[1]})`);
                return Lin.of(BigInt(equates[n]));
            }, { here: 0n, base: 0n });
            equates[m[1]] = Number(BigInt.asIntN(64, v.k));
        }
    }
    return equates;
}
const equates = constants(['equates/kernel32.inc', 'equates/user32.inc', 'equates/gdi32.inc']);
// Las de win64a.inc: casi todas iguales; solo se guardan las que cambian, se suman o faltan (null).
const equates64 = constants(['equates/kernel64.inc', 'equates/user64.inc', 'equates/gdi64.inc']);
const diff = {};
for (const [k, v] of Object.entries(equates64)) if (equates[k] !== v) diff[k] = v;
for (const k of Object.keys(equates)) if (!(k in equates64)) diff[k] = null;

// ── Las estructuras (WNDCLASSEX, MSG, RECT…): sus renglones, para armarlas con «struct» ──
function structs(files) {
    const all = {};
    for (const f of files) {
        let cur = null;
        for (const line of logical(read(f))) {
            const m = /^struct\s+(\w+)/i.exec(line);
            if (m) { cur = { name: m[1], fields: [], union: false }; continue; }
            if (!cur) continue;
            if (/^union\b/i.test(line)) cur.union = true;
            if (/^ends\b/i.test(line)) {
                if (cur.union) { cur.union = false; cur.skip = true; continue; }
                if (!cur.skip) all[cur.name] = cur.fields;
                cur = null;
                continue;
            }
            cur.fields.push(line.replace(/\s+/g, ' '));
        }
    }
    return all;
}
const structs32 = structs(['equates/kernel32.inc', 'equates/user32.inc', 'equates/gdi32.inc']);
const structs64 = structs(['equates/kernel64.inc', 'equates/user64.inc', 'equates/gdi64.inc']);

// ── Las listas de funciones ──
const api = {};
for (const dll of ['kernel32', 'user32']) {
    const lines = logical(read(`api/${dll}.inc`));
    const imp = lines.find((l) => /^import\b/i.test(l));
    const names = imp.replace(/^import\s+\w+\s*,/i, '').split(',').map((s) => s.trim());
    const pairs = [];
    for (let i = 0; i < names.length; i += 2) {
        const label = names[i];
        const str = names[i + 1].replace(/^'|'$/g, '');
        pairs.push(label === str ? label : [label, str]);
    }
    const apiLine = lines.find((l) => /^api\b/i.test(l));
    api[dll] = { imports: pairs, api: apiLine ? apiLine.replace(/^api\s+/i, '').split(',').map((s) => s.trim()) : [] };
}

writeFileSync(
    'resources/js/runners/x86/windows-api.js',
    `// Generado por scripts/asm3264/armar-windows.mjs desde los include de fasm2 (cap. 28 de FullCursos): no editar a mano.\n` +
        `// Las constantes de win32a.inc y las listas de api/kernel32.inc y api/user32.inc (D139, fase 3).\n\n` +
        `export const EQUATES = ${JSON.stringify(equates)};\n\n` +
        `const DIFF64 = ${JSON.stringify(diff)};\n` +
        `export const EQUATES64 = Object.fromEntries(Object.entries({ ...EQUATES, ...DIFF64 }).filter(([, v]) => v !== null));\n\n` +
        `export const STRUCTS = ${JSON.stringify(structs32)};\n` +
        `export const STRUCTS64 = ${JSON.stringify(structs64)};\n\n` +
        `export const API = ${JSON.stringify(api)};\n`,
);
console.log(`Listo: ${Object.keys(equates).length} constantes (${Object.keys(diff).length} distintas en 64 bits); kernel32 ${api.kernel32.imports.length} funciones, user32 ${api.user32.imports.length}.`);
