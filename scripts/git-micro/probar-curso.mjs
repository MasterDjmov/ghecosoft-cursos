#!/usr/bin/env node
// Verifica el curso de Git (D143): la «Solución» de cada micro-misión llega al «Estado esperado», el «Código inicial»
// todavía no lo cumple, ningún comando del inicio ni de los ejemplos falla, y los comandos que la solución no puede
// hacer bien se avisan. Correrlo antes de reimportar.
//   node scripts/git-micro/probar-curso.mjs cursos/git [filtro] [--ver]
//   node scripts/git-micro/probar-curso.mjs cursos/git --guiones    escribe cada uno como guion para probar-motor.mjs (contra el Git de verdad)
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { World } from '../../resources/js/runners/git/index.js';
import { evaluate, normalizeStateLine } from '../../resources/js/runners/git/state.js';

const args = process.argv.slice(2);
const [dir = 'cursos/git', filter = ''] = args.filter((a) => !a.startsWith('--'));
const show = args.includes('--ver');
const guiones = [];
const block = (text) => /```[\w+-]*\n([\s\S]*?)\n```/.exec(text ?? '')?.[1] ?? '';
let ok = 0;
let bad = 0;
const fail = (where, message) => { bad++; console.log(`✗ ${where}: ${message}`); };

function setup(script) {
    const world = new World();
    world.computer('vos', { user: 'Alfa', email: 'alfa@codigo.test' });
    const done = world.script(script);
    return { world, pc: world.computer('vos'), done };
}

/** Corre como si lo escribiera el alumno; si un comando abre el editor, se guarda lo que propone. */
function type(world, pc, lines) {
    return lines.map((command) => {
        const done = (r) => { if (show) console.log(`${command}\n${r.map((x) => x.out).join('')}`); return { command, ok: r.every((x) => x.code === 0), out: r.map((x) => x.out).join('') }; };
        if (command.startsWith('github:')) return done([world.github.run(command.slice(7).trim())]);
        if (command.startsWith('botón:')) return done(world.script(world.buttons.find((b) => b.label === command.slice(6).trim())?.script ?? 'github: no existe ese botón'));
        let r = pc.run(command);
        if (r.editor) r = r.editor.resume(r.editor.text);
        if (show) console.log(`$ ${command}\n${r.out}`);
        return { command, ok: r.code === 0, out: r.out };
    });
}

for (const file of readdirSync(dir).filter((f) => f.endsWith('.md')).sort()) {
    for (const node of readFileSync(join(dir, file), 'utf8').split(/\n(?=## )/)) {
        const nodeId = /^## (\S+)/.exec(node)?.[1];
        if (!nodeId) continue;
        const sections = node.split(/\n(?=### )/);
        const example = block(sections.find((s) => s.startsWith('### Código de ejemplo')));
        if (example && nodeId.includes(filter)) {
            const { world, pc } = setup('');
            const ran = type(world, pc, example.split('\n').map((l) => l.replace(/^\$ /, '')));
            const broken = ran.find((r) => !r.ok && !/CONFLICT/.test(r.out));
            if (broken) fail(`${nodeId} ejemplo`, `${broken.command} → ${broken.out}`); else ok++;
            guiones.push(`=== ${nodeId} ejemplo\n${example}`);
        }
        for (const s of sections.filter((x) => x.startsWith('### Micro-misión'))) {
            const id = /### Micro-misión (\S+)/.exec(s)[1];
            if (!id.includes(filter)) continue;
            const parts = Object.fromEntries(s.split(/\n(?=#### )/).slice(1).map((p) => [p.split('\n')[0].slice(5).trim(), block(p)]));
            const checks = parts['Estado esperado'];
            for (const line of checks.split('\n')) if (!normalizeStateLine(line)) fail(id, `no se entiende «${line}»`);
            const { world, pc, done } = setup(parts['Código inicial']);
            for (const r of done) if (r.code !== 0 && !/CONFLICT/.test(r.out)) fail(id, `el inicio falla: ${r.command} → ${r.out}`);
            const start = pc.cwd;
            if (evaluate(checks, pc, { start }).passed) fail(id, 'el código inicial ya la resuelve');
            if (show) console.log(`\n────── ${id}`);
            const solution = parts['Solución'].split('\n').filter(Boolean);
            const ran = type(world, pc, solution);
            const { passed, goals } = evaluate(checks, pc, { ran, start });
            if (!passed) fail(id, `la solución no llega:\n   ${goals.filter((g) => !g.ok).map((g) => `${g.key}: quedó «${g.have}»`).join('\n   ')}\n   ${ran.filter((r) => !r.ok).map((r) => `${r.command} → ${r.out}`).join('\n   ')}`);
            else ok++;
            if (!/sin identidad/.test(parts['Código inicial'])) guiones.push(`=== ${id}\n${parts['Código inicial'].split('\n').filter((l) => !l.startsWith('botón ')).join('\n')}\n${solution.map((l) => (l.startsWith('github:') ? l : l.startsWith('botón:') ? world.buttons.find((b) => b.label === l.slice(6).trim()).script : `$ ${l}`)).join('\n')}`);
        }
    }
}
if (args.includes('--guiones')) { writeFileSync('/tmp/guiones-curso-git.txt', guiones.join('\n')); console.log('Guiones en /tmp/guiones-curso-git.txt: GUIONES=/tmp/guiones-curso-git.txt node scripts/git-micro/probar-motor.mjs'); }
console.log(`\n${ok} bien, ${bad} mal`);
process.exit(bad ? 1 : 0);
