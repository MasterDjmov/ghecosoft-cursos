// Prueba las micro-misiones de un curso de JavaScript (D115) en la misma caja que usa el alumno, en Chrome sin
// ventana: corre la «Solución» de cada una (con su Página, Eventos, Estado, Almacenamiento y Entrada) y la compara
// con la «Salida esperada». Con --fill escribe la salida esperada que falte (o la que cambió, con --force).
// También avisa si el «Código inicial» ya da la salida (la micro-misión se resolvería sin hacer nada) y prueba el
// «Código de ejemplo» de cada nodo contra su «Salida esperada».
// TypeScript (D115, fase 5): si el curso es `lenguaje: typescript`, cada código pasa antes por el compilador (el mismo
// del navegador, en Node: scripts/ts-micro/compilador.mjs). Las micro-misiones con «#### Compilador» no ejecutan: su
// salida son los errores de tipos.
// React (D132): si el curso es `lenguaje: react`, cada código corre con runReact en Chrome (scripts/react-micro/banco.mjs:
// compila el .tsx con sus tipos, monta el componente y suma la «#### Ruta» y los archivos .tsx y .css).
//   node scripts/js-micro/probar.mjs cursos/javascript [--only=R01] [--fill] [--force]
import fs from 'node:fs';
import path from 'node:path';
import { openChrome } from './chrome.mjs';
import { summarizeTypeErrors, explainTypeErrors } from '../../resources/js/runners/ts-errors.js';

const args = process.argv.slice(2);
const folder = path.resolve(args.find((a) => !a.startsWith('--')) ?? 'cursos/javascript');
const only = (args.find((a) => a.startsWith('--only=')) ?? '').slice(7);
const fill = args.includes('--fill');
const force = args.includes('--force');

const FIELD = { 'solución': 'solution', 'código inicial': 'starter', 'página': 'page', 'eventos': 'events', 'estado': 'checks', 'almacenamiento': 'storage', 'entrada': 'stdin', 'salida esperada': 'expected', archivos: 'files', compilador: 'compiler', tsconfig: 'tsconfig', ruta: 'route', pantalla: 'main' };
const header = fs.existsSync(path.join(folder, '00-curso.md')) ? fs.readFileSync(path.join(folder, '00-curso.md'), 'utf8') : '';
const typescript = /^lenguaje:\s*typescript\s*$/m.test(header);
const react = /^lenguaje:\s*react\s*$/m.test(header);
const { compileFiles } = typescript ? await import('../ts-micro/compilador.mjs') : {};
const { splitFiles, cajaFiles } = typescript ? await import('../../resources/js/runners/ts-files.js') : {};

/**
 * Corre un código en la caja; en TypeScript, antes lo compila (con sus módulos .ts). Una micro-misión de tipo
 * Compilador no ejecuta: su salida son los errores.
 */
async function runCode(chrome, code, options = {}, compiler = false) {
    if (react) {
        const { tsconfig, ...rest } = options;
        return chrome.run(code, { ...rest, compiler, tsconfig: tsconfig ? JSON.parse(tsconfig) : undefined });
    }
    if (!typescript) return chrome.run(code, options);
    const { sources, raw } = splitFiles(code, options.files);
    const compiled = compileFiles(sources, options.tsconfig ? JSON.parse(options.tsconfig) : null);
    if (compiler) return { output: summarizeTypeErrors(compiled.diagnostics), error: null };
    if (compiled.diagnostics.length) return { output: '', error: explainTypeErrors(compiled.diagnostics) };
    return chrome.run(compiled.js['main.js'], { ...options, files: { ...raw, ...cajaFiles(sources, compiled.js) } });
}

function block(text) {
    const fenced = text.match(/^\s*(`{3,}|~{3,})[\w+-]*[ \t]*\n([\s\S]*?)\n[ \t]*\1\s*$/);
    return fenced ? fenced[2] : text.trim();
}

/** Las micro-misiones del archivo: { code, start, end, fields: { solution, starter, page, … } }. */
function missions(text) {
    const found = [];
    const re = /^### Micro-misión ([A-Z0-9-]+) · .*$/gm;
    const heads = [];
    let m;
    while ((m = re.exec(text))) heads.push({ code: m[1], start: m.index });
    heads.forEach((h, i) => {
        const lineEnd = text.indexOf('\n', h.start);
        const next = text.slice(lineEnd).search(/^#{2,3} /m);
        const end = next === -1 ? text.length : lineEnd + next;
        const body = text.slice(h.start, end);
        const fields = {};
        const parts = body.split(/^#### /m).slice(1);
        for (const part of parts) {
            const newline = part.indexOf('\n');
            const title = part.slice(0, newline).trim().toLowerCase();
            if (FIELD[title]) fields[FIELD[title]] = block(part.slice(newline + 1).replace(/\n+$/, ''));
        }
        found.push({ code: h.code, start: h.start, end, fields });
    });
    return found;
}

function filesOf(text) {
    const files = {};
    for (const m of String(text ?? '').matchAll(/^\s*((?:[\w.()\[\]+-]+\/)*[\w.()\[\]+-]+\.(?:[jt]sx?|css)|\.env(?:\.[a-z]+)?)\s*\n(`{3,}|~{3,})[\w-]*\n([\s\S]*?)\n\s*\2\s*$/gm)) files[m[1]] = m[3];
    return files;
}

function storageOf(text) {
    const storage = {};
    const cookies = [];
    for (const line of String(text ?? '').split('\n')) {
        const m = line.match(/^\s*(local|session|cookie)\s+([^=\s]+)\s*=\s*(.*?)\s*$/);
        if (!m) continue;
        if (m[1] === 'cookie') cookies.push(`${m[2]}=${m[3]}`);
        else (storage[m[1]] ??= {})[m[2]] = m[3];
    }
    return { storage, cookies: cookies.join('; ') };
}

const normalize = (t) => String(t ?? '').replace(/\r\n?/g, '\n').replace(/[ \t]+$/gm, '').replace(/^\n+|\n+$/g, '');

function writeExpected(file, mission, output) {
    let text = fs.readFileSync(file, 'utf8');
    const start = text.indexOf(`### Micro-misión ${mission.code} ·`);
    const lineEnd = text.indexOf('\n', start);
    const next = text.slice(lineEnd).search(/^#{2,3} /m);
    const end = next === -1 ? text.length : lineEnd + next;
    let body = text.slice(start, end);
    const section = `#### Salida esperada\n\`\`\`\n${output}\n\`\`\`\n\n`;
    body = /^#### Salida esperada\n[\s\S]*?(?=^#### |(?![\s\S]))/m.test(body)
        ? body.replace(/^#### Salida esperada\n[\s\S]*?(?=^#### |(?![\s\S]))/m, section)
        : body.replace(/^#### Solución/m, section + '#### Solución');
    fs.writeFileSync(file, text.slice(0, start) + body + text.slice(end));
}

/** El «Código de ejemplo» de cada nodo con su «Salida esperada» (la de ### del nodo, no la de las micro-misiones). */
function examples(text) {
    const found = [];
    for (const node of text.split(/^## /m).slice(1)) {
        const code = node.match(/^### Código de ejemplo\s*\n+(`{3,})(?:javascript|typescript|tsx|jsx)\n([\s\S]*?)\n\1/m);
        const expected = node.match(/^### Salida esperada\s*\n+(`{3,})\w*\n([\s\S]*?)\n\1/m);
        if (code) found.push({ code: node.slice(0, node.indexOf(' ')), source: code[2], expected: expected?.[2] ?? null });
    }
    return found;
}

const chrome = react ? await (await import('../react-micro/banco.mjs')).openBench() : await openChrome();
let ok = 0;
let bad = 0;
let filled = 0;
for (const name of fs.readdirSync(folder).filter((f) => f.endsWith('.md')).sort()) {
    const file = path.join(folder, name);
    for (const example of examples(fs.readFileSync(file, 'utf8'))) {
        if (only && !example.code.startsWith(only)) continue;
        const result = await runCode(chrome, example.source);
        if (result.error || normalize(result.output) !== normalize(example.expected)) {
            console.log(`  ✗ ${example.code}: el código de ejemplo no da su salida esperada.${result.error ? ` ${result.error}` : `\n    da: ${JSON.stringify(normalize(result.output))}`}`);
            bad++;
        } else {
            ok++;
        }
    }
    for (const mission of missions(fs.readFileSync(file, 'utf8'))) {
        if (only && !mission.code.startsWith(only)) continue;
        const f = mission.fields;
        if (!f.solution) {
            console.log(`  ? ${mission.code}: no tiene «Solución»`);
            bad++;
            continue;
        }
        const { storage, cookies } = storageOf(f.storage);
        const options = { page: f.page, events: f.events, checks: f.checks, stdin: f.stdin, storage, cookies, files: filesOf(f.files), tsconfig: f.tsconfig, ...(f.route ? { route: f.route } : {}), ...(f.main ? { mainFile: f.main.trim() } : {}) };
        const result = await runCode(chrome, f.solution, options, Boolean(f.compiler));
        if (result.error) {
            console.log(`  ✗ ${mission.code}: la solución falla: ${result.error}`);
            bad++;
            continue;
        }
        const output = normalize(result.output);
        if (!f.expected || (force && normalize(f.expected) !== output)) {
            if (fill) {
                writeExpected(file, mission, output);
                filled++;
                console.log(`  ✎ ${mission.code}: salida esperada escrita`);
            } else {
                console.log(`  ? ${mission.code}: falta la salida esperada (correr con --fill). Da:\n${output}`);
                bad++;
            }
            continue;
        }
        if (normalize(f.expected) !== output) {
            console.log(`  ✗ ${mission.code}: la solución no da la salida esperada.\n    esperada: ${JSON.stringify(normalize(f.expected))}\n    da:       ${JSON.stringify(output)}`);
            bad++;
            continue;
        }
        if (f.starter) {
            const starter = await runCode(chrome, f.starter, options, Boolean(f.compiler));
            if (!starter.error && normalize(starter.output) === output) {
                console.log(`  ! ${mission.code}: el código inicial ya da la salida esperada`);
                bad++;
                continue;
            }
        }
        ok++;
    }
}
await chrome.close();
console.log(`\n${ok} bien${filled ? `, ${filled} escritas` : ''}${bad ? `, ${bad} con problemas` : ''}.`);
process.exit(bad ? 1 : 0);
