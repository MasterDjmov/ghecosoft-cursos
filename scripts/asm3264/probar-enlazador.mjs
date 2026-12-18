// Prueba del enlazador (D139, fase 6): arma con nuestro fasm y nuestro enlazador los programas de la parte 3 del cap. 28 que
// en la compu usan gcc o mingw, y los corre en el Linux real y en Wine contra su salida esperada.
//
//   node scripts/asm3264/probar-enlazador.mjs [filtro]
//
// Los que abren ventanas (-lX11) solo se arman. Necesita gcc, mingw y wine.

import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { buildProject } from '../../resources/js/runners/x86/project.js';
import { parts3, cObjectFrom, projectFiles } from './material3.mjs';

const filter = process.argv[2] ?? '';
let ok = 0;
let bad = 0;
for (const p of parts3().filter((x) => x.id.includes(filter) && x.link)) {
    const dir = mkdtempSync(join(tmpdir(), 'enlazador-'));
    let program;
    try {
        program = buildProject(readFileSync(p.asm, 'utf8'), { name: basename(p.asm), files: projectFiles(p), cObject: cObjectFrom(dirname(p.asm)) });
    } catch (e) {
        bad++;
        console.log(`  ✘ ${p.id}: ${e.message} ${e.loc ? `«${e.loc.text}»` : ''} ${JSON.stringify(e.info ?? {})} ${e.code ? '' : e.stack}`);
        continue;
    }
    for (const [name, b] of program.built) { writeFileSync(join(dir, name), b.image); chmodSync(join(dir, name), 0o755); }
    const exe = join(dir, p.windows ? 'main.exe' : 'main');
    writeFileSync(exe, program.image);
    chmodSync(exe, 0o755);
    if (p.x11) { ok++; continue; }
    const base = p.asm.slice(0, -4);
    const input = existsSync(`${base}.entrada.txt`) ? readFileSync(`${base}.entrada.txt`) : '';
    const env = { ...process.env, WINEDEBUG: '-all', LD_LIBRARY_PATH: dir };
    const cwd = p.uses ? dir : dirname(p.asm);
    const args = existsSync(`${base}.args.txt`) ? readFileSync(`${base}.args.txt`, 'utf8').trim().split(/\s+/) : [];
    const code = existsSync(`${base}.codigo.txt`) ? Number(readFileSync(`${base}.codigo.txt`, 'utf8')) : 0;
    const r = spawnSync(p.windows ? 'wine' : exe, p.windows ? [exe, ...args] : args, { input, env, cwd, timeout: 20_000 });
    const text = r.stdout.toString().replace(/\r/g, '').trimEnd();
    const want = existsSync(`${base}.salida.txt`) ? readFileSync(`${base}.salida.txt`, 'utf8').replace(/\r/g, '').trimEnd() : null;
    if (r.status !== code || (want !== null && text !== want)) {
        bad++;
        console.log(`  ✘ ${p.id}: código ${r.status ?? r.signal}\n${text.slice(0, 600)}\n${r.stderr.toString().slice(0, 300)}`);
    } else ok++;
}
console.log(`\nResultado: ${ok} bien, ${bad} mal.`);
process.exit(bad ? 1 : 0);
