// Prueba de aceptación del emulador x86 de la Constelación (D139): cada programa (Linux y Windows, 32 y 64 bits) del cap. 28 de
// FullCursos tiene que dar en el emulador la misma salida y el mismo código de salida que en la PC.
//
//   node scripts/asm3264/probar-material.mjs [--parte=1|2|3|4] [--fasm] [filtro]
//
// Con --fasm corre los binarios que arma el fasm2 real del material (prueba solo la CPU y el Linux);
// sin --fasm, los arma nuestro ensamblador y además compara los bytes con los de fasm2.
// Necesita el material en ~/Programas/Cursos/FullCursos (solo se lee: los binarios van a una carpeta temporal).

import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { LinuxProcess, Folder } from '../../resources/js/runners/x86/linux.js';
import { WindowsProcess } from '../../resources/js/runners/x86/windows.js';
import { assemble } from '../../resources/js/runners/x86/assembler.js';
import { buildProject } from '../../resources/js/runners/x86/project.js';
import { parts3, PART3, PART4, cObjectFrom, projectFiles } from './material3.mjs';

const MATERIAL = join(homedir(), 'Programas/Cursos/FullCursos/28-Ensamblador-32-64');
const PARTS = { 1: '1-x86-32-La-Forja', 2: '2-x86-64-Supernova', 3: '3-Bibliotecas-Ventanas-Ganchos', 4: '4-SIMD-y-el-Juego' };
const args = process.argv.slice(2);
const part = PARTS[(args.find((a) => a.startsWith('--parte=')) ?? '--parte=1').split('=')[1]];
const useFasm = args.includes('--fasm');
const filter = args.find((a) => !a.startsWith('--')) ?? '';
const verbose = args.includes('--verbose');
const fasm2 = join(MATERIAL, 'herramientas/bin/fasm2');
const out = mkdtempSync(join(tmpdir(), 'asm3264-'));

const read = (f) => (existsSync(f) ? readFileSync(f) : null);

// Los de la parte 3 (D139, fase 6) pueden necesitar enlazador, un .c y bibliotecas o programas armados al lado.
function programs() {
    if (part === PARTS[3] || part === PARTS[4]) {
        return parts3(part === PARTS[3] ? PART3 : PART4).filter((p) => p.id.includes(filter)).map((p) => {
            const format = /^\s*format\s+([^\n;]*)/im.exec(readFileSync(p.asm, 'utf8'))[1].toLowerCase();
            return { ...p, base: p.asm.slice(0, -4), gui: /\bgui\b/.test(format), project: true };
        });
    }
    const root = join(MATERIAL, part);
    const list = [];
    for (const ej of readdirSync(root).filter((d) => /^\d\d-/.test(d)).sort()) {
        for (const sub of ['linux', 'windows', 'soluciones']) {
            const dir = join(root, ej, sub);
            if (!existsSync(dir)) continue;
            for (const f of readdirSync(dir).filter((x) => x.endsWith('.asm')).sort()) {
                const asm = join(dir, f);
                const src = readFileSync(asm, 'utf8');
                let fmt = (src.match(/^\s*format\s+([^\n;]*)/im)?.[1] ?? '').toLowerCase();
                if (/plataforma\/linux(32|64)\.inc/.test(src) || /^; verificar: linux/m.test(src)) fmt = 'elf';
                if (/plataforma\/windows32\.inc/.test(src)) fmt = 'pe console';
                if (/plataforma\/windows64\.inc/.test(src)) fmt = 'pe64';
                if (/^; (enlazar|biblioteca|programa):/m.test(src)) continue;
                if (!fmt.includes('elf') && !/^pe\b/.test(fmt) && fmt !== 'pe64') continue;
                const id = `${ej}/${sub}/${f}`;
                if (filter && !id.includes(filter)) continue;
                list.push({ id, asm, base: asm.slice(0, -4), windows: fmt.startsWith('pe'), gui: /^pe\s+gui/.test(fmt) });
            }
        }
    }
    return list;
}

const hexdump = (b, at) => [...b.subarray(Math.max(0, at - 4), at + 8)].map((x) => x.toString(16).padStart(2, '0')).join(' ');
let ok = 0;
let bad = 0;
/** Los bytes de fasm2 para un .asm (para comparar con los nuestros). */
function real(asm) {
    const bin = join(out, `${basename(asm)}.real`);
    execFileSync(fasm2, [basename(asm), bin], { cwd: dirname(asm), stdio: 'pipe' });
    return new Uint8Array(readFileSync(bin));
}

const same = (a, b) => a.length === b.length && a.every((x, k) => x === b[k]);

for (const p of programs()) {
    if (p.project) {
        let program;
        try {
            const bytes = real(p.asm);
            const view = new DataView(bytes.buffer);
            const stamp = bytes[0] === 0x4d ? view.getUint32(0x88, true) : bytes[0] === 0x64 ? view.getUint32(4, true) : undefined;
            // $OUT es la carpeta de verificar.sh donde queda todo: acá, la del programa.
            const here = (f) => join(dirname(p.asm), f);
            program = buildProject(readFileSync(p.asm, 'utf8').replaceAll('$OUT', '.'), { name: basename(p.asm), files: projectFiles(p), cObject: cObjectFrom(dirname(p.asm)), stamp, include: (f) => (existsSync(here(f)) ? readFileSync(here(f), 'utf8') : null) });
            if (!same(program.object ?? program.image, bytes)) throw new Error('los bytes no son los de fasm2');
        } catch (e) {
            bad++;
            console.log(`  ✘ ${p.id}: ${e.message} ${e.loc ? `«${e.loc.text}»` : ''}${verbose ? e.stack : ''}`);
            continue;
        }
        check(p, program.image, './main', program.built);
        continue;
    }
    const bin = join(out, p.id.replace(/\//g, '_') + '.bin');
    try {
        execFileSync(fasm2, [basename(p.asm), bin], { cwd: dirname(p.asm), stdio: 'pipe' });
    } catch (e) {
        console.log(`  ✘ ${p.id}: fasm2 no lo ensambla`);
        bad++;
        continue;
    }
    let image = new Uint8Array(readFileSync(bin));
    if (!useFasm) {
        // Nuestro ensamblador: los archivos se leen del material (el include es relativo a cada archivo).
        let res;
        try {
            res = assemble(readFileSync(p.asm, 'utf8'), {
                name: p.asm,
                // la fecha del .exe de fasm2, para que la cabecera (y su suma de control) sea la misma
                stamp: p.windows && image.length > 0x8c ? new DataView(image.buffer, image.byteOffset).getUint32(0x88, true) : undefined,
                files: (f) => (existsSync(f) ? readFileSync(f, 'utf8') : null),
            });
        } catch (e) {
            bad++;
            const l = e.loc ? `${e.loc.file.split('/').slice(-2).join('/')}:${e.loc.line} «${e.loc.text}»${e.loc.inner ? ` (adentro: ${e.loc.inner.file.split('/').pop()}:${e.loc.inner.line} «${e.loc.inner.text}»)` : ''}` : '';
            console.log(`  ✘ ${p.id}: nuestro ensamblador dice «${e.message}» en ${l}`);
            if (verbose && e.code === 'internal') console.log(e.stack);
            continue;
        }
        const ours = res.image;
        if (ours.length !== image.length || ours.some((b, k) => b !== image[k])) {
            const k = ours.findIndex((b, j) => b !== image[j]);
            const at = k < 0 ? Math.min(ours.length, image.length) : k;
            console.log(`  ✘ ${p.id}: los bytes no son los de fasm2 (${ours.length} contra ${image.length}; primera diferencia en 0x${at.toString(16)}: ${hexdump(ours, at)} / fasm2: ${hexdump(image, at)})`);
            bad++;
            continue;
        }
        image = ours;
    }
    check(p, image, bin);
}

/** Corre el programa en el sistema de mentira y compara la salida y el código con los del material. */
function check(p, image, name, built = new Map()) {
    const cwd = dirname(p.asm);
    const folder = new Folder({}, cwd);
    folder.loader = (f) => (existsSync(f) && !f.endsWith('/') ? new Uint8Array(readFileSync(f)) : null);
    for (const [file, b] of built) folder.put(file, b.image);
    const stdin = read(p.base + '.entrada.txt') ?? new Uint8Array();
    const argv = (read(p.base + '.args.txt')?.toString().trim().split(/\s+/).filter(Boolean)) ?? [];
    const expectedCode = Number(read(p.base + '.codigo.txt')?.toString().trim() ?? 0);
    const expected = read(p.base + '.salida.txt')?.toString().replace(/\r/g, '');
    let proc;
    try {
        const opts = { stdin: new Uint8Array(stdin), args: argv, folder, name, now: Date.UTC(2026, 11, 14) };
        proc = p.windows ? new WindowsProcess(image, opts) : new LinuxProcess(image, opts);
    } catch (e) {
        console.log(`  ✘ ${p.id}: no carga (${e.message} ${e.detail ?? ''})${verbose ? e.stack : ''}`);
        bad++;
        return;
    }
    let status = 'running';
    let total = 0;
    while (status === 'running' && total < 50_000_000) {
        status = proc.run(1_000_000);
        total += 1_000_000;
    }
    const text = proc.text.replace(/\r/g, '');
    const code = proc.exitCode === null ? null : proc.exitCode & 0xff; // como lo ve la consola (wine, $?)
    const problems = [];
    if (status === 'running') problems.push('no terminó (bucle eterno)');
    if (status === 'window') problems.push('se quedó esperando un mensaje de ventana');
    if (status === 'deadlock') problems.push(`abrazo mortal: ${JSON.stringify(proc.waitingFor)}`);
    if (status === 'input') problems.push('se quedó esperando entrada');
    if (status === 'dialog') problems.push('se quedó esperando una MessageBox');
    if (status === 'fault') problems.push(`falla ${proc.fault.signal} (${proc.fault.kind}${proc.fault.detail ? ': ' + proc.fault.detail : ''}) en 0x${proc.fault.addr?.toString(16)}`);
    if (code !== null && code !== expectedCode) problems.push(`código ${code} (se esperaba ${expectedCode})`);
    // Como verificar.sh: "$(...)" se come los saltos de renglón del final.
    if (expected !== undefined && text.replace(/\n+$/, '') !== expected.replace(/\n+$/, '')) {
        const a = text.split('\n');
        const b = expected.split('\n');
        const i = a.findIndex((l, k) => l !== b[k]);
        problems.push(`la salida no coincide en el renglón ${i + 1}:\n      sale:     ${JSON.stringify(a[i])}\n      esperada: ${JSON.stringify(b[i])}`);
    }
    if (problems.length) {
        bad++;
        console.log(`  ✘ ${p.id}: ${problems.join('; ')}`);
    } else {
        ok++;
        if (verbose) console.log(`  ✔ ${p.id}`);
    }
}
console.log(`\nResultado: ${ok} bien, ${bad} mal.`);
process.exit(bad ? 1 : 0);
