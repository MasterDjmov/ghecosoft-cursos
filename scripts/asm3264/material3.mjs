// Lo común de las pruebas de las partes 3 y 4 del cap. 28 (bibliotecas, ventanas y ganchos; SIMD y el juego): qué programas hay, qué archivos necesita
// cada uno al lado y los .c compilados con gcc o mingw.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { directives } from '../../resources/js/runners/x86/project.js';

export const PART3 = join(homedir(), 'Programas/Cursos/FullCursos/28-Ensamblador-32-64/3-Bibliotecas-Ventanas-Ganchos');
export const PART4 = join(PART3, '../4-SIMD-y-el-Juego');
const cache = new Map();
const tmp = mkdtempSync(join(tmpdir(), 'asm3264-c-'));

/** Un .c en objeto, sin los registros XMM (la CPU del navegador no los tiene) y sin las funciones «reforzadas» de la libc. */
export function compileC(path, windows) {
    const key = `${path}|${windows}`;
    if (cache.has(key)) return cache.get(key);
    const out = join(tmp, `${cache.size}.o`);
    const flags = ['-O1', '-mno-sse', '-U_FORTIFY_SOURCE', '-fno-stack-protector', '-fno-asynchronous-unwind-tables', '-fcf-protection=none', '-c', path, '-o', out];
    execFileSync(windows ? 'x86_64-w64-mingw32-gcc' : 'gcc', windows ? ['-D__USE_MINGW_ANSI_STDIO=0', ...flags] : ['-fPIE', ...flags]);
    const bytes = new Uint8Array(readFileSync(out));
    cache.set(key, bytes);
    return bytes;
}

export const cObjectFrom = (dir) => (name, windows) => (existsSync(join(dir, name)) ? compileC(join(dir, name), windows) : null);

/** Los .asm de al lado que arman lo que este usa (la biblioteca o el programa auxiliar). */
export function projectFiles(p) {
    const wanted = new Set([p.uses, ...[...(p.link ?? '').matchAll(/-l(\w+)/g)].map((m) => `lib${m[1]}.so`)].filter(Boolean));
    const text = readFileSync(p.asm, 'utf8');
    const files = {};
    const dirs = [dirname(p.asm), join(dirname(p.asm), '..', p.windows ? 'windows' : 'linux')];
    for (const dir of dirs) {
        for (const f of readdirSync(dir).filter((x) => x.endsWith('.asm') && join(dir, x) !== p.asm)) {
            const t = readFileSync(join(dir, f), 'utf8');
            const d = directives(t);
            if (d.output && (wanted.has(d.output) || text.toLowerCase().includes(`'${d.output.toLowerCase()}'`) || text.includes(`/${d.output}'`)) && !(f in files)) files[f] = t;
        }
    }
    return files;
}

export function parts3(ROOT = PART3) {
    const list = [];
    for (const ej of readdirSync(ROOT).filter((d) => /^\d\d-/.test(d)).sort()) {
        for (const sub of ['linux', 'windows', 'soluciones', 'cofre']) {
            const dir = join(ROOT, ej, sub);
            if (!existsSync(dir)) continue;
            for (const f of readdirSync(dir).filter((x) => x.endsWith('.asm')).sort()) {
                const asm = join(dir, f);
                const d = directives(readFileSync(asm, 'utf8'));
                if (d.output) continue; // se arma junto con el que lo usa
                const windows = /windows/.test(`${sub}/${f}`);
                list.push({ id: `${ej}/${sub}/${f}`, asm, windows, x11: /-lX11/.test(d.link ?? ''), ...d });
            }
        }
    }
    return list;
}
export { basename };
