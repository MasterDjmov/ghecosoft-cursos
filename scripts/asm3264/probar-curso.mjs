#!/usr/bin/env node
// Verifica un curso de Ensamblador 32/64 (D139): cada micro-misión se resuelve con su «Solución» (salida y estado
// esperados), su «Código inicial» todavía no la resuelve, y cada «Código de ejemplo» da su «Salida esperada».
//   node scripts/asm3264/probar-curso.mjs cursos/ensamblador-32-64 [filtro]
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { objectFor } from '../../resources/js/runners/x86/c-objetos.js';
import { runX86 as runAsm, normalizeStateLine, STATE_HEADER } from '../../resources/js/runners/x86/index.js';

const dir = process.argv[2] ?? 'cursos/ensamblador-32-64';
const filter = process.argv[3] ?? '';
const clean = (s) => (s ?? '').replace(/\r/g, '').split('\n').map((l) => l.replace(/\s+$/, '')).join('\n').replace(/^\n+|\n+$/g, '');
const block = (text) => {
    const m = /```[\w+-]*\n([\s\S]*?)\n```/.exec(text ?? '');
    return m ? m[1] : (text ?? '').trim();
};

function expectedOf(salida, estado) {
    const report = estado ? clean(estado).split('\n').map(normalizeStateLine).filter(Boolean) : [];
    const state = report.length ? `${STATE_HEADER}\n${report.join('\n')}` : '';
    const out = clean(salida);
    return out && state ? `${out}\n${state}` : out + state;
}

/** «nombre.asm» y su bloque, uno detrás del otro (los «#### Archivos» y los ejemplos de varios archivos). */
const filesOf = (text) => Object.fromEntries([...(text ?? '').matchAll(/^`?([\w.-]+\.(?:asm|inc|c|h|txt))`?\s*\n```\w*\n([\s\S]*?)\n```/gm)].map((m) => [m[1], m[2]]));
/** El proyecto como lo recibe el tablero (App\Support\X86Project). */
const project = (state, files, main) => (Object.keys(files).length || main ? JSON.stringify({ state, files, main: main || undefined }) : state);
/** Un .c que no está compilado para el tablero: falta correr armar-c.mjs. */
const missingC = (files) => Object.keys(files).filter((f) => f.endsWith('.c') && !objectFor(files[f], false));

let ok = 0;
let bad = 0;
const fail = (where, msg) => { bad++; console.log(`✗ ${where}: ${msg}`); };

for (const file of readdirSync(dir).filter((f) => f.endsWith('.md')).sort()) {
    const text = readFileSync(join(dir, file), 'utf8');
    // Partes de nivel ### (micro-misiones y secciones del nodo) dentro de cada ## nodo.
    const nodes = text.split(/\n(?=## )/);
    for (const node of nodes) {
        const nodeId = /^## (\S+)/.exec(node)?.[1];
        if (!nodeId) continue;
        const sections = node.split(/\n(?=### )/);
        const get = (title) => sections.find((s) => s.startsWith(`### ${title}`));
        const example = get('Código de ejemplo');
        if (example && (!filter || nodeId.includes(filter))) {
            const body = example.split('\n').slice(1).join('\n');
            const files = filesOf(body);
            const [first, ...rest] = Object.keys(files);
            const checks = rest.length ? project('', Object.fromEntries(rest.map((f) => [f, files[f]])), first) : '';
            if (missingC(files).length) { fail(`${nodeId} ejemplo`, `falta compilar ${missingC(files)} (armar-c.mjs)`); continue; }
            const r = runAsm(rest.length ? files[first] : block(body), { checks, stdin: block(get('Entrada de ejemplo')?.split('\n').slice(1).join('\n') ?? '') });
            const want = clean(block(get('Salida esperada')?.split('\n').slice(1).join('\n')));
            if (r.error) fail(`${nodeId} ejemplo`, r.error);
            else if (clean(r.output) !== want) fail(`${nodeId} ejemplo`, `obtuvo ${JSON.stringify(clean(r.output))}, esperaba ${JSON.stringify(want)}`);
            else ok++;
        }
        for (const s of sections.filter((x) => x.startsWith('### Micro-misión'))) {
            const id = /### Micro-misión (\S+)/.exec(s)[1];
            if (filter && !id.includes(filter)) continue;
            const parts = Object.fromEntries(s.split(/\n(?=#### )/).slice(1).map((p) => [p.split('\n')[0].slice(5).trim(), p.split('\n').slice(1).join('\n')]));
            const estado = parts['Estado esperado'] ? block(parts['Estado esperado']) : '';
            const expected = expectedOf(parts['Salida esperada'] ? block(parts['Salida esperada']) : '', estado);
            const stdin = parts.Entrada ? block(parts.Entrada) : '';
            if (!expected) { fail(id, 'no tiene salida ni estado esperado'); continue; }
            if (!parts['Solución']) { fail(id, 'no tiene Solución'); continue; }
            const files = filesOf(parts.Archivos);
            if (missingC(files).length) { fail(id, `falta compilar ${missingC(files)} (armar-c.mjs)`); continue; }
            const checks = project(estado, files, parts.Archivo?.trim());
            const r = runAsm(block(parts['Solución']), { stdin, checks });
            if (r.error) fail(id, `la solución falla: ${r.error}`);
            else if (clean(r.output) !== expected) fail(id, `la solución da ${JSON.stringify(clean(r.output))}, se esperaba ${JSON.stringify(expected)}`);
            else ok++;
            if (parts['Código inicial']) {
                const start = runAsm(block(parts['Código inicial']), { stdin, checks });
                if (!start.error && clean(start.output) === expected) fail(id, 'el código inicial ya la resuelve');
            }
        }
    }
}
console.log(`\n${ok} bien, ${bad} mal`);
process.exit(bad ? 1 : 0);
