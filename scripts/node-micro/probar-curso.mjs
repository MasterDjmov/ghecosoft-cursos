// Prueba las micro-misiones de un curso de Node (D142) en la misma caja que usa el alumno, en Chrome sin ventana: corre la
// «Solución» de cada una (con sus Archivos y Pedidos) y la compara con la «Salida esperada». Con --fill escribe la que falte
// (o la que cambió, con --force). Avisa si el «Código inicial» ya la resuelve, y prueba el «Código de ejemplo» de cada nodo
// contra su «Salida esperada». Correrlo antes de reimportar el curso.
//   node scripts/node-micro/probar-curso.mjs cursos/node [R01-N02] [--fill] [--force] [--ver]
import fs from 'node:fs';
import path from 'node:path';
import { openBench } from './banco.mjs';
import { nodeProject } from '../../resources/js/runners/node-mission.js';

const args = process.argv.slice(2);
const [folder = 'cursos/node', only = ''] = args.filter((a) => !a.startsWith('--'));
const [fill, force, show] = ['--fill', '--force', '--ver'].map((f) => args.includes(f));
const FIELD = { 'solución': 'solution', 'código inicial': 'starter', archivo: 'main', archivos: 'files', pedidos: 'requests', entrada: 'stdin', 'salida esperada': 'expected' };

const block = (text) => text.match(/^\s*(`{3,}|~{3,})[\w+-]*[ \t]*\n([\s\S]*?)\n[ \t]*\1\s*$/)?.[2] ?? text.trim();
const normalize = (t) => String(t ?? '').replace(/\r\n?/g, '\n').replace(/[ \t]+$/gm, '').replace(/^\n+|\n+$/g, '');
const filesOf = (text) => Object.fromEntries([...String(text ?? '').matchAll(/^\s*`?((?:[\w.()\[\]+-]+\/)*[\w.()\[\]+-]+\.(?:m?js|json|sql|txt|xml|http|css|html)|\.env(?:\.[a-z]+)?)`?\s*\n+(`{3,}|~{3,})[\w-]*\n([\s\S]*?)\n\s*\2\s*$/gm)].map((m) => [m[1], m[3]]));

/** El mismo texto con el # de adentro de los bloques tapado (los pedidos .http separan con ###): no cuenta como título. */
function masked(text) {
    let fence = null;
    return text.split('\n').map((line) => {
        const mark = line.match(/^\s*(`{3,}|~{3,})/)?.[1];
        if (fence) {
            if (mark === fence) fence = null;
            return line.replace(/^#/, '\u0001');
        }
        if (mark) fence = mark;
        return line;
    }).join('\n');
}
const unmask = (text) => text.replace(/^\u0001/gm, '#');

/** Cada micro-misión del archivo, con sus partes (#### …). */
function missions(text) {
    const heads = [...text.matchAll(/^### Micro-misión ([A-Z0-9-]+) · .*$/gm)];
    return heads.map((head) => {
        const from = text.indexOf('\n', head.index);
        const next = text.slice(from).search(/^#{2,3} /m);
        const body = text.slice(from, next === -1 ? undefined : from + next);
        const fields = {};
        for (const part of body.split(/^#### /m).slice(1)) {
            const cut = part.indexOf('\n');
            const key = FIELD[part.slice(0, cut).trim().toLowerCase()];
            const content = unmask(part.slice(cut + 1));
            if (key) fields[key] = key === 'files' ? content : block(content.replace(/\n+$/, ''));
        }
        return { code: head[1], ...fields };
    });
}

/** El ejemplo de cada nodo: un bloque solo (index.js) o varios con su nombre, y la salida del nodo. */
function examples(text) {
    return text.split(/^## /m).slice(1).flatMap((node) => {
        const section = node.match(/^### Código de ejemplo\s*\n([\s\S]*?)(?=^### )/m)?.[1];
        const expected = node.match(/^### Salida esperada\s*\n+(`{3,})\w*\n([\s\S]*?)\n\1/m)?.[2];
        if (!section) return [];
        const named = filesOf(unmask(section));
        const files = Object.keys(named).length ? named : { 'index.js': section.match(/(`{3,})\w*\n([\s\S]*?)\n\1/)?.[2] ?? '' };
        // Lo que se escriba después del bloque entraría en la salida al importar, y el ejemplo nunca daría bien.
        const after = node.match(/^### Salida esperada\s*\n([\s\S]*?)(?=^###? )/m)?.[1] ?? '';
        const loose = after.includes('```') && !/```$/.test(after.trim());
        return [{ code: node.split(' ')[0], files, expected, loose, bare: unmask(section).match(/^([\w./-]*\.\w+)[ \t]*\n+`{3}/m)?.[1] }];
    });
}

function writeExpected(file, title, output) {
    const text = masked(fs.readFileSync(file, 'utf8'));
    const start = text.indexOf(title);
    const from = text.indexOf('\n', start);
    const next = text.slice(from).search(/^#{2,3} /m);
    const end = next === -1 ? text.length : from + next;
    const section = `#### Salida esperada\n\`\`\`\n${output}\n\`\`\`\n\n`;
    const body = text.slice(start, end).replace(/^#### Salida esperada\n[\s\S]*?(?=^#### )/m, '').replace(/^#### Solución/m, () => `${section}#### Solución`);
    fs.writeFileSync(file, unmask(text.slice(0, start) + body + text.slice(end)));
}

/** La «### Salida esperada» del ejemplo de un nodo: cambia su bloque, o la marca @SALIDA@. */
function writeExample(file, title, output) {
    const text = masked(fs.readFileSync(file, 'utf8'));
    const start = text.indexOf('### Salida esperada', text.indexOf(`\n${title}`));
    const rest = text.slice(start).replace(/@SALIDA@|(`{3,})\w*\n[\s\S]*?\n\1/, () => `\`\`\`\n${output}\n\`\`\``);
    fs.writeFileSync(file, unmask(text.slice(0, start) + rest));
}

const bench = await openBench();
const run = (files, edited, requests, stdin) => {
    const project = nodeProject(files, edited, requests);
    return bench.run(project.code, { files: project.files, mainFile: project.main, requests: project.requests, stdin });
};
let ok = 0;
let bad = 0;
const fail = (text) => {
    bad++;
    console.log(`  ✗ ${text}`);
};
try {
    for (const name of fs.readdirSync(folder).filter((f) => f.endsWith('.md')).sort()) {
        const file = path.join(folder, name);
        const text = masked(fs.readFileSync(file, 'utf8'));
        for (const example of examples(text)) {
            if (!example.code.startsWith(only)) continue;
            if (example.bare) fail(`${example.code}: en el ejemplo, «${example.bare}» va entre comillas invertidas (si no, la plataforma no le pone el nombre).`);
            if (example.loose) fail(`${example.code}: hay texto después de la «Salida esperada» del ejemplo (movelo a otra sección).`);
            const result = await run(example.files, 'index.js');
            if (show || result.error || normalize(result.output) !== normalize(example.expected)) {
                console.log(`── ${example.code}, el ejemplo:\n${result.output}${result.error ?? ''}`);
            }
            if (fill && !result.error && (!example.expected || force) && normalize(result.output) !== normalize(example.expected)) {
                writeExample(file, `## ${example.code} ·`, normalize(result.output));
                console.log(`  ✎ ${example.code}: la salida del ejemplo, escrita`);
                ok++;
                continue;
            }
            if (result.error || normalize(result.output) !== normalize(example.expected)) fail(`${example.code}: el código de ejemplo no da su salida esperada.`);
            else ok++;
        }
        for (const mission of missions(text)) {
            if (!mission.code.startsWith(only)) continue;
            const files = filesOf(mission.files);
            const edited = mission.main ?? 'index.js';
            if (!mission.solution) {
                fail(`${mission.code}: no tiene «Solución»`);
                continue;
            }
            const result = await run({ ...files, [edited]: mission.solution }, edited, mission.requests, mission.stdin);
            const output = normalize(result.output);
            if (show) console.log(`── ${mission.code}\n${output}`);
            if (result.error) {
                fail(`${mission.code}: la solución falla: ${result.error}`);
                continue;
            }
            if (normalize(mission.expected) !== output) {
                if (fill && (!mission.expected || force)) {
                    writeExpected(file, `### Micro-misión ${mission.code} ·`, output);
                    console.log(`  ✎ ${mission.code}: salida esperada escrita`);
                } else {
                    fail(`${mission.code}: la solución no da la salida esperada. Da:\n${output}`);
                    continue;
                }
            }
            const starter = await run({ ...files, [edited]: mission.starter ?? '' }, edited, mission.requests, mission.stdin);
            if (show) console.log(`   · el código inicial da:\n${[starter.output, starter.error].filter(Boolean).join('\n').replace(/^/gm, '     ')}`);
            if (!starter.error && normalize(starter.output) === output) {
                fail(`${mission.code}: el código inicial ya da la salida esperada`);
                continue;
            }
            ok++;
        }
    }
} finally {
    await bench.close();
}
console.log(`\n${ok} bien${bad ? `, ${bad} con problemas` : ''}.`);
process.exit(bad ? 1 : 0);
