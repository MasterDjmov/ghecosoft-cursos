// El firmware de mentira contra uno de verdad (D139, fase 8, bloque 2): corre el mismo BOOTX64.EFI en el tablero y en QEMU
// con OVMF, y compara los bytes (con fasm2), el texto de la pantalla y los puntos pintados. Los programas con
// «; arrancar: /init» van con un kernel Linux de verdad. Usa los programas de abajo, los del material (46 a 49) y las
// soluciones del curso.
//
//   node scripts/asm3264/probar-uefi.mjs [filtro] [--ver] [--fotos=carpeta]
//
// Necesita qemu-system-x86_64 y ovmf; para /init, cpio y el kernel de GolemOS del material (o KERNEL=/ruta).

import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build, createProcess, missionOf, faultMessage, isInit } from '../../resources/js/runners/x86/index.js';
import { parseEvent } from '../../resources/js/runners/x86/desktop.js';

const args = process.argv.slice(2);
const filter = args.find((a) => !a.startsWith('--')) ?? '';
const show = args.includes('--ver');
const shots = args.find((a) => a.startsWith('--fotos='))?.slice(8);
const ROOT = '/home/djmov/Programas/Cursos/FullCursos/28-Ensamblador-32-64';
const MATERIAL = `${ROOT}/5-El-Despertar`;
const OVMF = process.env.OVMF ?? '/usr/share/ovmf/OVMF.fd';
const KERNEL = process.env.KERNEL ?? `${ROOT}/laboratorio/golemos/out/vmlinuz-golemos`;
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'probar-uefi-'));
const KVM = process.env.SIN_KVM ? [] : (() => { try { fs.accessSync('/dev/kvm', fs.constants.R_OK | fs.constants.W_OK); return ['-enable-kvm']; } catch { return []; } })();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const HEAD = `format PE64 efi
entry inicio
section '.text' code executable readable
inicio: push rbx
 push r12
 push r13
 sub rsp, 80
 mov rbx, rdx
 mov r12, [rbx+64]
 mov r13, [rbx+96]
 mov rcx, r12
 call qword [r12+48]
 jmp cuerpo
ver: sub rsp, 40
 mov rcx, r12
 call qword [r12+8]
 add rsp, 40
 ret
; RAX en 16 cifras
num: push rbx
 sub rsp, 32
 mov rbx, rax
 lea r9, [cifras]
 mov ecx, 16
.d: rol rbx, 4
 mov eax, ebx
 and eax, 15
 cmp eax, 10
 jb @f
 add eax, 7
@@: add eax, '0'
 mov [r9], ax
 add r9, 2
 dec ecx
 jnz .d
 lea rdx, [cifras]
 mov rcx, r12
 call qword [r12+8]
 add rsp, 32
 pop rbx
 ret
cuerpo:
`;
const TAIL = `
quieta: jmp quieta
section '.data' data readable writeable
cifras du 16 dup '0', 13, 10, 0
gop_guid dd 09042A9DEh
 dw 023DCh, 04A38h
 db 096h, 0FBh, 07Ah, 0DEh, 0D0h, 080h, 051h, 06Ah
mio dd 11223344h, 55667788h, 1, 2
gop dq 0
a dq 0
b dq 0
c dq 0
d dq 0
`;
const FIX = "\nsection '.reloc' fixups data readable discardable\n";
const app = (code, data = '') => HEAD + code + TAIL + data + FIX;
const say = (n) => ` lea rdx, [${n}]\n call ver\n`;
const own = {
    'texto: renglones, retroceso y marcos': app(say('t') + say('u'), "t du 'uno', 13, 10, 'dos', 8, 'X', 13, 10, 10, 'tres', 13, 'T', 13, 10, 0\nu du 2554h, 2550h, 2557h, ' ', 2588h, 2591h, ' ', 0F1h, 0E1h, 0BFh, 13, 10, 0"),
    'texto: la pantalla sube y el renglón largo dobla': app(` mov r14d, 40\n.l: ${say('t')} dec r14d\n jnz .l\n mov r14d, 30\n.m: ${say('u')} dec r14d\n jnz .m`, "t du 'renglon', 13, 10, 0\nu du 'abcde ', 0"),
    'texto: colores y posición': app(` mov rcx, r12\n mov edx, 1Eh\n call qword [r12+40]\n mov rcx, r12\n call qword [r12+48]\n mov rcx, r12\n mov edx, 10\n mov r8d, 5\n call qword [r12+56]\n${say('t')} mov rcx, r12\n mov edx, 4Fh\n call qword [r12+40]\n mov rcx, r12\n mov edx, 60\n mov r8d, 20\n call qword [r12+56]\n call num\n mov rcx, r12\n mov edx, 100\n xor r8d, r8d\n call qword [r12+56]\n call num\n mov rcx, r12\n mov edx, 80h\n call qword [r12+40]\n call num`, "t du 'Amarillo sobre azul', 13, 10, 0"),
    'texto: el modo 0 (80 × 25)': app(` mov rcx, r12\n xor edx, edx\n call qword [r12+32]\n${say('t')} mov rax, [r12+72]\n mov eax, [rax+4]\n call num\n mov rcx, r12\n mov edx, 2\n call qword [r12+32]\n${say('t')} mov rax, [r12+72]\n mov rax, [rax+4]\n call num`, "t du 'modo', 13, 10, 0"),
    'los registros de control que deja el firmware': app(` mov rax, cr0\n and eax, 80000001h\n call num\n mov rax, cr4\n and eax, 20h\n call num\n mov ecx, 0C0000080h\n rdmsr\n and eax, 500h\n call num\n xor eax, eax\n mov ax, cs\n call num`),
    'pantalla: datos del GOP y un degradé': app(` lea rcx, [gop_guid]\n xor edx, edx\n lea r8, [gop]\n call qword [r13+320]\n call num\n mov rax, [gop]\n mov rax, [rax+24]\n mov [a], rax\n mov rax, [rax+24]\n mov [b], rax\n mov rax, [a]\n mov rcx, [rax+8]\n mov eax, [rcx+4]\n call num\n mov rax, [a]\n mov rcx, [rax+8]\n mov eax, [rcx+8]\n call num\n mov rax, [a]\n mov rcx, [rax+8]\n mov eax, [rcx+32]\n mov [c], rax\n call num\n mov rdi, [b]\n xor r8d, r8d\n.y: xor r9d, r9d\n.x: mov eax, r9d\n shl eax, 16\n mov edx, r8d\n shl edx, 8\n or eax, edx\n mov [rdi+r9*4], eax\n inc r9d\n cmp r9d, 200\n jb .x\n mov rax, [c]\n lea rdi, [rdi+rax*4]\n inc r8d\n cmp r8d, 200\n jb .y`),
    'pantalla: Blt pinta y dibuja': app(` lea rcx, [gop_guid]\n xor edx, edx\n lea r8, [gop]\n call qword [r13+320]\nmacro blt buf, op, sx, sy, dx_, dy_, w, h, delta\n mov rcx, [gop]\n lea rdx, [buf]\n mov r8d, op\n mov r9d, sx\n mov qword [rsp+32], sy\n mov qword [rsp+40], dx_\n mov qword [rsp+48], dy_\n mov qword [rsp+56], w\n mov qword [rsp+64], h\n mov qword [rsp+72], delta\n mov rax, rcx\n call qword [rax+16]\nend macro\n blt rojo, 0, 0, 0, 10, 10, 100, 50, 0\n call num\n blt dibujo, 2, 0, 0, 20, 700, 2, 2, 0\n blt rojo, 0, 0, 0, 1270, 10, 100, 50, 0\n call num`, 'rojo dd 0CC2200h\ndibujo dd 0FFh, 0FF00h, 0FF0000h, 0FFFFFFh'),
    'servicios: respuestas y memoria': app(` lea rcx, [mio]\n xor edx, edx\n lea r8, [gop]\n call qword [r13+320]\n call num\n mov rax, [gop]\n call num\n mov ecx, 2\n mov edx, 100\n lea r8, [a]\n call qword [r13+64]\n call num\n mov rcx, [a]\n mov edx, 100\n mov r8d, 41h\n call qword [r13+360]\n mov rax, [a]\n movzx eax, word [rax+98]\n call num\n mov rcx, [a]\n call qword [r13+72]\n call num\n mov rcx, [rbx+48]\n lea rdx, [d]\n call qword [rcx+8]\n call num\n mov r14, [rbx+88]\n lea rcx, [nombre]\n lea rdx, [mio]\n xor r8d, r8d\n lea r9, [c]\n lea rax, [a]\n mov [rsp+32], rax\n mov qword [c], 4\n call qword [r14+72]\n call num\n mov dword [a], 1234h\n lea rcx, [nombre]\n lea rdx, [mio]\n mov r8d, 7\n mov r9d, 4\n lea rax, [a]\n mov [rsp+32], rax\n call qword [r14+88]\n call num\n mov qword [c], 2\n lea rcx, [nombre]\n lea rdx, [mio]\n xor r8d, r8d\n lea r9, [c]\n lea rax, [b]\n mov [rsp+32], rax\n call qword [r14+72]\n call num\n mov rax, [c]\n call num\n lea rcx, [nombre]\n lea rdx, [mio]\n xor r8d, r8d\n lea r9, [c]\n lea rax, [b]\n mov [rsp+32], rax\n call qword [r14+72]\n call num\n mov eax, dword [b]\n call num`, "nombre du 'Record', 0"),
    'reloj: un evento que se repite y CheckEvent': app(` mov ecx, 80000000h\n mov edx, 4\n xor r8d, r8d\n xor r9d, r9d\n lea rax, [a]\n mov [rsp+32], rax\n call qword [r13+80]\n call num\n mov rcx, [a]\n call qword [r13+120]\n call num\n mov rcx, [a]\n mov edx, 1\n mov r8d, 500000\n call qword [r13+88]\n call num\n mov r14d, 3\n.l: mov ecx, 1\n lea rdx, [a]\n lea r8, [b]\n mov qword [b], 9\n call qword [r13+96]\n call num\n mov rax, [b]\n call num\n dec r14d\n jnz .l\n mov ecx, 100000\n call qword [r13+248]\n mov rcx, [a]\n call qword [r13+120]\n call num\n mov rcx, [a]\n call qword [r13+112]\n call num`),
};
const keyed = {
    'teclado: letras, flechas, Enter y Esc': { stdin: 'escribir aZ\ntecla arriba\ntecla izquierda\ntecla Enter\ntecla Esc', code: app(` mov r14d, 6\n.l: mov ecx, 1\n mov rax, [rbx+48]\n mov rax, [rax+16]\n mov [a], rax\n lea rdx, [a]\n lea r8, [b]\n call qword [r13+96]\n mov rcx, [rbx+48]\n lea rdx, [d]\n call qword [rcx+8]\n mov eax, dword [d]\n call num\n dec r14d\n jnz .l`) },
};

const QKEY = { 13: 'ret', 27: 'esc', 32: 'spc', 37: 'left', 38: 'up', 39: 'right', 40: 'down', 8: 'backspace', 9: 'tab' };
/** Lo que hace la persona, para el monitor de QEMU: teclas (con cuánto se aprietan) y esperas. */
const qemuKeys = (stdin) => (stdin ?? '').split('\n').map(parseEvent).filter(Boolean).flatMap((e) => {
    if (e.type === 'type') return [...e.text].map((c) => (/[A-Z]/.test(c) ? `shift-${c.toLowerCase()}` : c === ' ' ? 'spc' : c));
    if (e.type === 'key') return [QKEY[e.vk] ?? String.fromCharCode(e.vk).toLowerCase()];
    return e.type === 'wait' ? [e.ms] : [];
});

const serialOf = (file) => fs.readFileSync(file).toString('latin1');
/** Lo que mandó el firmware por el puerto serie (la pantalla de texto también sale por ahí), dibujado en una de 100 × 31. */
function terminal(raw, reboots = 0) {
    const from = reboots ? raw.lastIndexOf('BdsDxe: starting') : raw.indexOf('BdsDxe: starting');
    if (from < 0) return null;
    let s = Buffer.from(raw.slice(raw.indexOf('\n', from) + 1), 'latin1').toString('utf8');
    const back = s.indexOf('BdsDxe:'); // el programa volvió, y el firmware siguió con lo suyo
    if (back >= 0) s = s.slice(0, back);
    let cols = 100, rows = 31, x = 0, y = 0;
    let cells = [];
    const clear = () => { cells = Array.from({ length: rows }, () => new Array(cols).fill(' ')); };
    clear();
    const down = () => { if (y < rows - 1) y++; else { cells.shift(); cells.push(new Array(cols).fill(' ')); } };
    for (let k = 0; k < s.length; k++) {
        const esc = /^\x1b\[([=\d;]*)([A-Za-z])/.exec(s.slice(k, k + 16));
        if (esc) {
            const n = esc[1].split(';').map(Number);
            if (esc[2] === 'H') { y = Math.min(rows, n[0] || 1) - 1; x = Math.min(cols, n[1] || 1) - 1; }
            else if (esc[2] === 'J') clear();
            else if (esc[2] === 'C') x = Math.min(cols - 1, x + (n[0] || 1));
            else if (esc[2] === 'D') x = Math.max(0, x - (n[0] || 1));
            k += esc[0].length - 1;
            continue;
        }
        const ch = s[k];
        if (ch === '\r') x = 0;
        else if (ch === '\n') down();
        else if (ch === '\b') x = Math.max(0, x - 1);
        else if (ch >= ' ') { cells[y][x] = ch; if (++x === cols) { x = 0; down(); } }
    }
    return { text: cells.map((r) => r.join('').trimEnd()).join('\n').trimEnd(), returned: back >= 0, raw: s };
}

/** El mismo archivo en QEMU con OVMF. */
async function firmware(image, stdin, ms, slot) {
    const dir = path.join(TMP, `s${slot}`);
    fs.mkdirSync(`${dir}/esp/EFI/BOOT`, { recursive: true });
    fs.writeFileSync(`${dir}/esp/EFI/BOOT/BOOTX64.EFI`, image);
    fs.rmSync(`${dir}/esp/NvVars`, { force: true }); // ahí deja OVMF sus variables: cada prueba empieza de cero
    fs.writeFileSync(`${dir}/com.txt`, '');
    fs.rmSync(`${dir}/pantalla.ppm`, { force: true });
    const q = spawn('qemu-system-x86_64', [...KVM, '-bios', OVMF, '-drive', `file=fat:rw:${dir}/esp,format=raw`, '-net', 'none', '-serial', `file:${dir}/com.txt`, '-device', 'isa-debug-exit,iobase=0x501,iosize=1', '-display', 'none', '-monitor', 'stdio'], { stdio: ['pipe', 'pipe', 'ignore'] });
    let ended = false;
    q.on('exit', () => { ended = true; });
    q.stdin.on('error', () => {});
    q.stdout.on('data', () => {});
    try {
        for (let k = 0; !ended && k < 400 && !serialOf(`${dir}/com.txt`).includes('BdsDxe: starting'); k++) await wait(50);
        await wait(700);
        for (const k of qemuKeys(stdin)) {
            if (typeof k === 'number') { await wait(k); continue; }
            q.stdin.write(`sendkey ${k} 40\n`);
            await wait(150);
        }
        // Hasta que no diga nada más, y un rato de yapa.
        let size = -1;
        for (let k = 0; !ended && k < 40; k++) {
            const now = fs.statSync(`${dir}/com.txt`).size;
            if (now === size && k * 300 >= ms) break;
            size = now;
            await wait(300);
        }
        if (!ended) {
            q.stdin.write(`screendump ${dir}/pantalla.ppm\n`);
            for (let k = 0; k < 40 && !(fs.existsSync(`${dir}/pantalla.ppm`) && fs.statSync(`${dir}/pantalla.ppm`).size > 3_000_000); k++) await wait(50);
        }
        const com = serialOf(`${dir}/com.txt`);
        return { com, screen: fs.existsSync(`${dir}/pantalla.ppm`) ? ppm(fs.readFileSync(`${dir}/pantalla.ppm`)) : null };
    } finally {
        q.kill();
        await wait(50);
    }
}

function ppm(b) {
    const m = /^P6\s+(\d+)\s+(\d+)\s+255\s/.exec(b.subarray(0, 40).toString('latin1'));
    const [w, h, start] = [Number(m[1]), Number(m[2]), m[0].length];
    return { w, h, get: (x, y) => b.readUIntBE(start + 3 * (y * w + x), 3) };
}

/** El mismo /init en un kernel de verdad. */
async function kernel(image, stdin, slot, hello) {
    const dir = path.join(TMP, `k${slot}`);
    fs.mkdirSync(`${dir}/root`, { recursive: true });
    fs.writeFileSync(`${dir}/root/init`, image, { mode: 0o755 });
    execFileSync('sh', ['-c', 'cd root && echo init | cpio -o -H newc 2>/dev/null | gzip > ../initramfs.gz'], { cwd: dir });
    const q = spawn('qemu-system-x86_64', [...KVM, '-kernel', KERNEL, '-initrd', `${dir}/initramfs.gz`, '-append', 'console=ttyS0 quiet panic=-1', '-serial', 'stdio', '-monitor', 'none', '-display', 'none', '-no-reboot'], { stdio: ['pipe', 'pipe', 'ignore'] });
    let said = '';
    let ended = false;
    let heard = 0;
    q.stdin.on('error', () => {});
    q.on('exit', () => { ended = true; });
    q.stdout.on('data', (d) => { said += d.toString('latin1'); });
    const lines = (stdin ?? '').split('\n').filter((l) => l !== '');
    for (let k = 0; !ended && k < 150; k++) {
        await wait(100);
        // Recién cuando el programa habló: lo que se escribe antes, el kernel lo tira al abrir la consola.
        if (said.includes(hello)) { if (++heard % 5 === 0 && lines.length) q.stdin.write(`${lines.shift()}\n`); }
    }
    q.kill();
    return Buffer.from(said, 'latin1').toString('utf8').replace(/\r/g, '');
}

/** Los bytes de fasm2 para el mismo código. */
function fasm2(code, files, slot) {
    const tool = `${ROOT}/herramientas/bin/fasm2`;
    if (!fs.existsSync(tool)) return null;
    const dir = path.join(TMP, `f${slot}`);
    fs.mkdirSync(dir, { recursive: true });
    for (const [name, text] of Object.entries({ ...files, 'main.asm': code })) fs.writeFileSync(path.join(dir, name), text);
    execFileSync(tool, ['main.asm', 'main.bin'], { cwd: dir, stdio: 'pipe' });
    return fs.readFileSync(path.join(dir, 'main.bin'));
}
/** Un .exe lleva la hora en que se armó: es lo único que puede cambiar. */
function sameBytes(a, b) {
    if (a.length !== b.length) return false;
    const h = b[0] === 0x4d ? b.readUInt32LE(0x3c) : -1;
    const skip = h > 0 ? new Set([0, 1, 2, 3].flatMap((k) => [h + 8 + k, h + 0x58 + k])) : new Set();
    for (let k = 0; k < a.length; k++) if (a[k] !== b[k] && !skip.has(k)) return false;
    return true;
}

function exercisesOf(dir) {
    const block = (t) => /```[\w+-]*\n([\s\S]*?)\n```/.exec(t ?? '')?.[1] ?? '';
    return fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort().flatMap((f) => fs.readFileSync(path.join(dir, f), 'utf8').split(/\n(?=### )/).filter((s) => s.startsWith('### Micro-misión')).map((s) => {
        const parts = s.split(/\n(?=#### )/);
        const get = (t) => parts.find((x) => x.startsWith(`#### ${t}`));
        const files = Object.fromEntries([...(get('Archivos') ?? '').matchAll(/^`?([\w.-]+\.(?:asm|inc))`?\s*\n```\w*\n([\s\S]*?)\n```/gm)].map((m) => [m[1], m[2]]));
        return { name: /### Micro-misión (\S+)/.exec(s)[1], code: block(get('Solución')), stdin: block(get('Entrada')), checks: Object.keys(files).length ? JSON.stringify({ state: '', files }) : '' };
    }));
}

// (El «mover» de Blt, la operación 3, no se prueba ni se usa en el curso: OVMF deja una columna sin copiar.)
const cases = [...Object.entries(own).map(([name, code]) => ({ name, code })), ...Object.entries(keyed).map(([name, c]) => ({ name, ...c }))];
if (fs.existsSync(MATERIAL)) {
    // En el 47 y el 49, el «sub rsp, 8» de antes de ReadKeyStroke desalinea la pila: OVMF lo perdona, el tablero no.
    const fix = (t) => t.replace(/\n\s+sub\s+rsp, 8\n(.*ReadKeyStroke.*)\n\s+add\s+rsp, 8\n/, '\n$1\n');
    for (const [d, f] of [['46-UEFI', 'nova.asm'], ['47-Teclado-y-tiempo-UEFI', 'nova.asm'], ['49-Proyecto-juego-que-arranca', 'nova.asm'], ['48-Tu-propio-Linux', 'init.asm']]) {
        cases.push({ name: `material ${d}`, code: (f === 'init.asm' ? '; arrancar: /init\n' : '') + fix(fs.readFileSync(`${MATERIAL}/${d}/${f}`, 'utf8')) });
    }
}
for (const e of exercisesOf('cursos/ensamblador-32-64')) if (/^\s*format\s+PE64\s+efi/im.test(e.code) || /^\s*include\s+'efi\.inc'/im.test(e.code) || isInit(e.code)) cases.push(e);

let bad = 0;
const fail = (c, why) => { bad++; console.log(`MAL ${c.name}: ${why}`); };
async function one(c, slot) {
    const mission = missionOf(c.checks ?? '');
    const program = build(c.code, mission);
    const bytes = fasm2(c.code, mission.files, slot);
    if (bytes && !sameBytes(program.image, bytes)) return fail(c, `los bytes no son los de fasm2 (${program.image.length} y ${bytes.length})`);
    const pc = createProcess(program, { stdin: c.stdin ?? '' });
    let s = 'running';
    for (let n = 0; s === 'running' && n < 4000; n++) s = pc.run(100_000);
    if (s === 'fault' && pc.fault.kind !== 'panic') return fail(c, faultMessage(pc.fault));
    if (isInit(c.code)) {
        const real = await kernel(program.image, c.stdin, slot, pc.text.trim().slice(0, 6));
        const lost = pc.text.split('\n').map((l) => l.replace(/^[^>?]*[>?] /, '')).filter((l) => // (después de lo que pregunta va el eco de lo escrito)
            l.trim() && !real.includes(l.trim()) && !/^(Linux version|Mem|\d)/.test(l.trim()));
        const died = pc.fault ? /Attempted to kill init! exitcode=(0x[0-9a-f]+)/.exec(real)?.[1] === pc.fault.detail : !/Kernel panic/.test(real);
        if (show) console.log(real.slice(-1500));
        return lost.length || !died ? fail(c, `el kernel no dijo: ${lost.join(' | ') || (pc.fault ? pc.fault.detail : 'hubo pánico')}\n${real.slice(-600)}`) : console.log(`bien ${c.name}`);
    }
    const real = await firmware(program.image, c.stdin, 900 + (pc.desktop.clock > 3000 ? pc.desktop.clock : 0) + 6000 * pc.reboots, slot);
    const t = terminal(real.com, pc.reboots);
    // Con un reloj que se repite, cuántas veces suena depende de lo que tarde cada uno: se compara lo que dice, no cuánto.
    const ticking = pc.log.some((l) => l.name === 'BootServices->SetTimer') && !!c.stdin;
    if (!t) return fail(c, 'QEMU no llegó a arrancar el programa');
    if (pc.serial.length) {
        const lines = pc.text.split('\n').filter((l) => l.trim());
        const miss = lines.filter((l) => !t.raw.includes(l));
        if (miss.length) return fail(c, `por el puerto serie falta: ${miss.join(' | ')}\n${t.raw.slice(0, 600)}`);
    } else {
        const mine = pc.screenText().trimEnd();
        // El firmware de verdad se presenta con otro nombre, y la hora es la de cada uno.
        const words = (s) => (ticking ? [...new Set(s.split(/\s+/))].join(' ') : s);
        if (words(mine) !== words(t.text)) return fail(c, `la pantalla de texto no es la misma\n── acá\n${mine}\n── QEMU\n${t.text}`);
    }
    if (shots && real.screen) {
        fs.mkdirSync(shots, { recursive: true });
        const sheet = pc.paint();
        const b = Buffer.alloc(1280 * 800 * 3);
        for (let k = 0; k < 1280 * 800; k++) b.writeUIntBE(sheet.px[k], 3 * k, 3);
        fs.writeFileSync(path.join(shots, `${c.name.replace(/[^\w-]+/g, '-')}-aca.ppm`), Buffer.concat([Buffer.from('P6\n1280 800\n255\n'), b]));
        fs.copyFileSync(path.join(TMP, `s${slot}`, 'pantalla.ppm'), path.join(shots, `${c.name.replace(/[^\w-]+/g, '-')}-qemu.ppm`));
    }
    // (Sin ClearScreen, en QEMU quedan los avisos del firmware: ahí no se comparan los puntos.)
    if (real.screen && !ticking && !t.returned && pc.log.some((l) => l.name === 'ConOut->ClearScreen')) {
        // Punto por punto, salvo adentro de los casilleros con letras (la tipografía es otra) y del cursor.
        const [ox, oy] = pc.origin;
        const con = pc.console;
        const letters = (x, y) => {
            const [cx, cy] = [Math.floor((x - ox) / 8), Math.floor((y - oy) / 19)];
            return cx >= 0 && cy >= 0 && cx < con.cols && cy < con.rows && (con.cells[cy][cx] !== ' ' || (cx === con.x && cy === con.y));
        };
        const sheet = pc.paint();
        let diff = 0;
        let first = null;
        for (let y = 0; y < 800; y++) for (let x = 0; x < 1280; x++) if (sheet.px[y * 1280 + x] !== real.screen.get(x, y) && !letters(x, y)) { diff++; first ??= [x, y]; }
        if (diff) return fail(c, `${diff} puntos distintos; el primero, en ${first}: acá ${sheet.get(...first).toString(16)}, QEMU ${real.screen.get(...first).toString(16)}`);
    }
    console.log(`bien ${c.name}`);
    if (show) console.log(pc.text.trimEnd());
}
const todo = cases.filter((c) => c.name.includes(filter));
const total = todo.length;
if (!total) { console.log(`Ningún programa se llama «${filter}»`); process.exit(1); }
await Promise.all([0, 1, 2].map(async (slot) => { for (let c; (c = todo.shift());) { try { await one(c, slot); } catch (e) { fail(c, e.stack); } } }));
fs.rmSync(TMP, { recursive: true, force: true });
console.log(bad ? `${bad} distintas` : `${total} programas, todo igual a QEMU`);
process.exit(bad ? 1 : 0);
