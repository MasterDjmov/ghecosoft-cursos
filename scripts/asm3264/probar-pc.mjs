// La PC de mentira contra QEMU (D139, fase 8): corre el mismo disco en las dos y compara la pantalla entera (letras y
// colores), el modo y los registros de control. Usa los programas de abajo, los del material (42 a 45) y las soluciones del
// curso que son «format binary».
//
//   node scripts/asm3264/probar-pc.mjs [filtro] [--ver]
//
// Necesita qemu-system-x86_64. A QEMU se le limpia el cartel de su BIOS justo antes de la primera orden (por gdb), para
// que las dos arranquen con la pantalla vacía.

import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { build, createProcess, missionOf, faultMessage } from '../../resources/js/runners/x86/index.js';
import { parseEvent } from '../../resources/js/runners/x86/desktop.js';

const args = process.argv.slice(2);
const filter = args.find((a) => !a.startsWith('--')) ?? '';
const show = args.includes('--ver');
const MATERIAL = '/home/djmov/Programas/Cursos/FullCursos/28-Ensamblador-32-64/5-El-Despertar';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const HEAD = 'format binary\nuse16\norg 7C00h\n xor ax, ax\n mov ds, ax\n mov es, ax\n mov ss, ax\n mov sp, 7C00h\n';
const TAIL = '\nfinal: cli\n hlt\n jmp final\n';
const SIGN = '\ntimes 510-($-$$) db 0\ndw 0AA55h\n';
const own = {
    'teletipo: renglones, retroceso y campana': HEAD + ` mov si, t\n.l: lodsb\n test al, al\n jz final\n mov ah, 0Eh\n mov bx, 7\n int 10h\n jmp .l\nt db 'uno', 13, 10, 'dos', 8, 'X', 7, 13, 10, 10, 'tres', 13, 'T', 0` + TAIL + SIGN,
    'teletipo: la pantalla sube': HEAD + ` mov cx, 60\n.l: mov al, cl\n and al, 15\n add al, 'A'\n mov ah, 0Eh\n mov bx, 7\n int 10h\n mov al, 13\n int 10h\n mov al, 10\n int 10h\n loop .l` + TAIL + SIGN,
    'colores, cursor y leer la pantalla': HEAD + ` mov ax, 3\n int 10h\n mov ah, 2\n mov bh, 0\n mov dx, 0510h\n int 10h\n mov ax, 0941h\n mov bx, 1Eh\n mov cx, 5\n int 10h\n mov ah, 8\n mov bh, 0\n int 10h\n mov [0B00h], ax\n mov ah, 3\n int 10h\n mov [0B02h], dx\n mov ax, 0B800h\n mov es, ax\n mov ax, [0B00h]\n mov [es:0], ax\n mov ax, [0B02h]\n mov [es:2], ax\n mov ax, 0A42h\n mov cx, 3\n int 10h` + TAIL + SIGN,
    'correr un pedazo de pantalla (AH = 06h y 07h)': HEAD + ` mov cx, 200\n.l: mov ax, 0E00h+'a'\n add al, cl\n and al, 63\n add al, 32\n mov bx, 7\n int 10h\n loop .l\n mov ax, 0601h\n mov bh, 4Fh\n mov cx, 0005h\n mov dx, 0214h\n int 10h\n mov ax, 0701h\n mov bh, 20h\n mov cx, 0118h\n mov dx, 0328h\n int 10h\n mov ax, 0600h\n mov bh, 70h\n mov cx, 0A00h\n mov dx, 0C4Fh\n int 10h` + TAIL + SIGN,
    'un texto de una vez (AH = 13h)': HEAD + ` mov ax, 1301h\n mov bx, 2Fh\n mov cx, 6\n mov dx, 0304h\n mov bp, t\n int 10h\n mov ax, 0E21h\n int 10h` + TAIL + `t db 'Kernel'` + SIGN,
    'disco: errores y tamaño': HEAD + ` mov di, 0\n mov ax, 0B800h\n mov gs, ax\n mov ax, 0201h\n mov cx, 2\n mov dh, 0\n mov dl, 0\n mov bx, 8000h\n int 13h\n call ver\n mov ax, 0201h\n mov cx, 0\n mov dx, 0\n int 13h\n call ver\n mov ax, 0201h\n mov cx, 1\n mov dx, 0FFh\n int 13h\n call ver\n mov ah, 0\n mov dl, 0\n int 13h\n call ver\n mov ax, [8000h]\n mov [gs:di], ax\n jmp final\nver: setc al\n add al, '0'\n mov [gs:di], al\n add di, 2\n ret` + TAIL + SIGN + `dw 1F4Eh\ntimes 510 db 0`,
    'segmentos: org 0 con jmp 07C0h': `format binary\nuse16\norg 0\n jmp 7C0h:ya\nya: mov ax, cs\n mov ds, ax\n mov ax, 0B800h\n mov es, ax\n mov si, t\n xor di, di\n mov cx, 4\n rep movsw\n xor ax, ax\n mov ss, ax\n mov sp, 7C00h\n push word 1234h\n mov bp, sp\n mov ax, [bp]\n mov [es:8], ax` + TAIL + `t db 'N', 1Eh, 'o', 1Eh, 'v', 1Eh, 'a', 1Eh` + SIGN,
    'cuentas de 16 y 32 bits en modo real': HEAD + ` mov ax, 0B800h\n mov es, ax\n xor di, di\n mov eax, 123456789\n mov ecx, 1000\n xor edx, edx\n div ecx\n mov [es:di], eax\n mov [es:di+4], edx\n mov ax, 0FFFFh\n add ax, 2\n pushf\n pop bx\n mov [es:di+8], ax\n mov [es:di+10], bx\n mov eax, 80000000h\n sar eax, 4\n mov [es:di+12], eax\n movsx eax, word [menos]\n mov [es:di+16], eax\n lea esi, [eax+ecx*4+8]\n mov [es:di+20], esi\n mov bp, 7C00h\n mov ax, [bp]\n mov [es:di+24], ax\n enter 8, 0\n mov [es:di+26], sp\n leave\n mov [es:di+28], sp\n mov bx, tabla\n mov al, 2\n xlatb\n mov [es:di+30], al\n bswap ecx\n mov [es:di+32], ecx\n pusha\n popa\n pushad\n popad\n mov [es:di+36], sp\n bt word [menos], 3\n setc al\n mov [es:di+38], al` + TAIL + `menos dw -300\ntabla db 'abcd'` + SIGN,
    'int 21h propio': HEAD + ` mov word [21h*4], mio\n mov [21h*4+2], cs\n mov dl, 'K'\n mov ah, 2\n int 21h\n int 21h\n jmp final\nmio: push ax\n push bx\n mov al, dl\n mov ah, 0Eh\n mov bx, 7\n int 10h\n pop bx\n pop ax\n iret` + TAIL + SIGN,
    'división por cero propia (int 0)': HEAD + ` mov word [0], cero\n mov [2], cs\n xor bx, bx\n mov ax, 5\n div bx\nvuelve: mov ax, 0E53h\n int 10h\n jmp final\ncero: mov bp, sp\n mov word [bp], vuelve\n mov ax, 0E30h\n mov bx, 7\n int 10h\n iret` + TAIL + SIGN,
    'reloj enganchado en int 1Ch': HEAD + ` cli\n mov word [1Ch*4], late\n mov [1Ch*4+2], cs\n sti\n.e: hlt\n cmp byte [n], 5\n jb .e\n mov ax, 0E46h\n mov bx, 7\n int 10h\n jmp final\nlate: inc byte [cs:n]\n iret\nn db 0` + TAIL + SIGN,
    'reloj propio encadenado al de la BIOS (int 8)': HEAD + ` cli\n mov eax, [8*4]\n mov [viejo], eax\n mov word [8*4], late\n mov [8*4+2], cs\n sti\n.e: hlt\n cmp byte [n], 4\n jb .e\n mov ax, 0E46h\n mov bx, 7\n int 10h\n mov ax, [46Ch]\n test ax, ax\n jz final\n mov al, 'T'\n mov ah, 0Eh\n int 10h\n jmp final\nlate: inc byte [cs:n]\n jmp far [cs:viejo]\nviejo dd 0\nn db 0` + TAIL + SIGN,
    'dirección fuera del segmento en 32 bits': HEAD + ` cli\n lgdt [d]\n mov eax, cr0\n or al, 1\n mov cr0, eax\n jmp 8:p\nuse32\np: mov ax, 10h\n mov ds, ax\n mov es, ax\n mov ss, ax\n mov esp, 90000h\n mov ax, 18h\n mov fs, ax\n mov byte [fs:4], 'x'\n mov edi, 0B8000h\n mov ah, 2Fh\n mov al, 'P'\n stosw\n push 41h\n call pon\n pop eax\n mov eax, cs\n add al, '0'\n mov [edi], al\n str ax\n sgdt [0A00h]\n mov ax, [0A00h]\n mov [edi+2], ax\n.f: hlt\n jmp .f\npon: mov eax, [esp+4]\n mov [edi], al\n add edi, 2\n ret\nalign 8\ng: dq 0\n dq 00CF9A000000FFFFh\n dq 00CF92000000FFFFh\n dq 004092080000001Fh\nd: dw $ - g - 1\n dd g` + SIGN,
};

// ── QEMU, con el depurador para limpiar la pantalla y mirar cómo quedó ──

class Gdb {
    constructor(port) { this.port = port; this.buf = ''; this.waiting = null; }
    async open() {
        for (let k = 0; k < 100; k++) {
            try {
                await new Promise((ok, no) => { this.s = net.connect(this.port, '127.0.0.1', ok); this.s.once('error', no); });
                this.s.on('error', () => {});
                this.s.on('data', (d) => { this.buf += d; this.drain(); });
                return;
            } catch { await wait(50); }
        }
        throw new Error('QEMU no abrió el depurador');
    }
    drain() {
        const m = /\$([^#]*)#..(.*)$/s.exec(this.buf);
        if (!m) return;
        this.buf = m[2];
        this.s.write('+');
        this.waiting?.(m[1]);
    }
    ask(cmd) {
        const sum = [...cmd].reduce((a, c) => (a + c.charCodeAt(0)) & 255, 0).toString(16).padStart(2, '0');
        return new Promise((r, no) => { this.waiting = r; this.s.write(`$${cmd}#${sum}`); setTimeout(() => no(new Error(`QEMU no contestó a ${cmd.slice(0, 12)}`)), 8000).unref(); });
    }
}

const QKEY = { 13: 'ret', 27: 'esc', 32: 'spc', 37: 'left', 38: 'up', 39: 'right', 40: 'down', 8: 'backspace', 9: 'tab' };
const PUNCT = { ' ': 'spc', '.': 'dot', ',': 'comma', '-': 'minus', '=': 'equal', '/': 'slash', ';': 'semicolon' };
function qemuKeys(stdin) {
    return stdin.split('\n').map(parseEvent).filter(Boolean).flatMap((e) => {
        if (e.type === 'type') return [...e.text].map((c) => PUNCT[c] ?? (/[A-Z]/.test(c) ? `shift-${c.toLowerCase()}` : c));
        if (e.type === 'key') return [QKEY[e.vk] ?? String.fromCharCode(e.vk).toLowerCase()];
        return e.type === 'wait' ? [e.ms] : [];
    });
}

/** Las soluciones del curso: con su Entrada y sus otros archivos. */
function exercisesOf(dir) {
    const block = (t) => /```[\w+-]*\n([\s\S]*?)\n```/.exec(t ?? '')?.[1] ?? '';
    return fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort().flatMap((f) => fs.readFileSync(path.join(dir, f), 'utf8').split(/\n(?=### )/).filter((s) => s.startsWith('### Micro-misión')).map((s) => {
        const parts = s.split(/\n(?=#### )/);
        const get = (t) => parts.find((x) => x.startsWith(`#### ${t}`));
        const files = Object.fromEntries([...(get('Archivos') ?? '').matchAll(/^`?([\w.-]+\.(?:asm|inc))`?\s*\n```\w*\n([\s\S]*?)\n```/gm)].map((m) => [m[1], m[2]]));
        return { id: /### Micro-misión (\S+)/.exec(s)[1], solution: block(get('Solución')), stdin: block(get('Entrada')), checks: Object.keys(files).length ? JSON.stringify({ state: '', files }) : '' };
    }));
}

let port = 21000 + (process.pid % 2000);
/** El mismo disco en QEMU: la pantalla y los registros de control como quedaron. Los archivos se pisan en cada corrida. */
async function qemu(image, stdin, ms, slot) {
    const img = path.join(os.tmpdir(), `probar-pc-${slot}.img`);
    const out = path.join(os.tmpdir(), `probar-pc-${slot}.bin`);
    fs.writeFileSync(img, image);
    fs.writeFileSync(out, '');
    const p = port++;
    const q = spawn('qemu-system-x86_64', ['-drive', `file=${img},format=raw,if=floppy`, '-display', 'none', '-no-reboot', '-S', '-gdb', `tcp:127.0.0.1:${p}`, '-monitor', 'stdio', '-serial', 'none'], { stdio: ['pipe', 'pipe', 'ignore'] });
    let said = '';
    q.stdout.on('data', (d) => { said += d; });
    q.stdin.on('error', () => {});
    try {
        const g = new Gdb(p);
        await g.open();
        await g.ask('Z1,7c00,1');
        await g.ask('c'); // contesta cuando llega al primer sector
        await g.ask('z1,7c00,1');
        // En 600h: pusha · mov ax, 3 · int 10h · popa · jmp 0:7C00h, y a correr desde ahí
        await g.ask('M600,c:60b80300cd1061ea007c0000');
        await g.ask('P10=0006000000000000');
        await g.ask('D'); // suelta la máquina: sigue sola
        await wait(400);
        for (const k of qemuKeys(stdin)) {
            if (typeof k === 'number') { await wait(k); continue; }
            q.stdin.write(`sendkey ${k} 40\n`);
            await wait(120);
        }
        await wait(ms);
        said = '';
        q.stdin.write(`stop\npmemsave 0xb8000 4000 "${out}"\ninfo registers\n`);
        for (let k = 0; k < 40 && !/EFER=[0-9a-f]+/.test(said); k++) await wait(50);
        const cr = (n) => parseInt(new RegExp(`${n}=([0-9a-f]+)`).exec(said)?.[1] ?? 'NaN', 16);
        return { video: fs.readFileSync(out), cr0: cr('CR0'), cr3: cr('CR3'), cr4: cr('CR4'), efer: cr('EFER') };
    } finally {
        q.kill();
    }
}

/** Los bytes de fasm2 para el mismo código (si está el material). Los archivos se pisan en cada corrida. */
function fasm2(code, files, slot) {
    const tool = path.join(MATERIAL, '../herramientas/bin/fasm2');
    if (!fs.existsSync(tool)) return null;
    const dir = path.join(os.tmpdir(), `probar-pc-fasm-${slot}`);
    fs.mkdirSync(dir, { recursive: true });
    for (const [name, text] of Object.entries({ ...files, 'main.asm': code })) fs.writeFileSync(path.join(dir, name), text);
    execFileSync(tool, ['main.asm', 'main.img'], { cwd: dir, stdio: 'pipe' });
    return fs.readFileSync(path.join(dir, 'main.img'));
}

const rows = (v) => Array.from({ length: 25 }, (_, y) => Array.from({ length: 80 }, (__, x) => { const c = v[(y * 80 + x) * 2]; return c >= 32 && c < 127 ? String.fromCharCode(c) : c ? '·' : ' '; }).join('').trimEnd());

/** ¿Es la misma pantalla? El 0 y el espacio se ven igual. */
function same(a, b) {
    for (let k = 0; k < 2000; k++) {
        const ch = (v) => v[2 * k] || 32;
        if (ch(a) !== ch(b)) return k;
        const at = (v) => (ch(a) === 32 ? v[2 * k + 1] & 0x70 : v[2 * k + 1]);
        if (at(a) !== at(b)) return k;
    }
    return -1;
}

const cases = Object.entries(own).map(([name, code]) => ({ name, code, stdin: '' }));
cases.push({ name: 'teclado: letras, mayúsculas y flechas', stdin: 'escribir Hola 5\ntecla arriba\ntecla Enter', code: `${HEAD} mov di, 0\n mov ax, 0B800h\n mov es, ax\n.l: xor ah, ah\n int 16h\n mov [es:di], ax\n add di, 2\n cmp al, 13\n jne .l${TAIL}${SIGN}` });
cases.push({ name: 'teclado: los códigos crudos (int 9 propio)', stdin: 'escribir ab\ntecla Enter', code: `${HEAD} mov ax, 0B800h\n mov es, ax\n cli\n mov word [9*4], tecla\n mov [9*4+2], cs\n sti\nq: hlt\n jmp q\ntecla: push ax\n in al, 60h\n mov di, [cs:p]\n mov [es:di], al\n add word [cs:p], 2\n mov al, 20h\n out 20h, al\n pop ax\n iret\np dw 0${SIGN}` });
for (const d of fs.existsSync(MATERIAL) ? fs.readdirSync(MATERIAL).filter((x) => /^4[2-5]/.test(x)) : []) cases.push({ name: `material ${d}`, code: fs.readFileSync(`${MATERIAL}/${d}/arranque.asm`, 'utf8'), stdin: d.startsWith('42') ? 'escribir nova\ntecla Enter' : '' });
for (const e of exercisesOf('cursos/ensamblador-32-64')) if (/^\s*format\s+binary/im.test(e.solution) && /AA55h/i.test(e.solution + e.checks)) cases.push({ name: e.id, code: e.solution, stdin: e.stdin, checks: e.checks });

let bad = 0;
async function one(c, slot) {
    const mission = missionOf(c.checks ?? '');
    const program = build(c.code, mission);
    const bytes = fasm2(c.code, mission.files, slot);
    if (bytes && Buffer.compare(bytes, Buffer.from(program.image))) { bad++; console.log(`MAL ${c.name}: los bytes no son los de fasm2 (${program.image.length} y ${bytes.length})`); return; }
    const pc = createProcess(program, { stdin: c.stdin });
    let s = 'running';
    for (let n = 0; s === 'running' && n < 300; n++) s = pc.run(100_000);
    if (s === 'fault') { bad++; console.log(`MAL ${c.name}: ${faultMessage(pc.fault)}`); return; }
    const mine = pc.ram.pages.get(0xb8).subarray(0, 4000);
    let real = await qemu(program.image, c.stdin, 900, slot);
    let at = same(mine, real.video);
    if (at >= 0) { real = await qemu(program.image, c.stdin, 3000, slot); at = same(mine, real.video); } // los que esperan al reloj
    const regs = ['cr0', 'cr3', 'cr4', 'efer'].filter((k) => pc[k] !== real[k]).map((k) => `${k}: ${pc[k].toString(16)} y ${real[k]?.toString(16)}`);
    if (at < 0 && !regs.length) { console.log(`bien ${c.name}`); if (show) console.log(rows(mine).join('\n').trimEnd()); return; }
    bad++;
    console.log(`MAL ${c.name}${regs.length ? ` (${regs.join(', ')})` : ''}`);
    if (at >= 0) {
        const y = Math.floor(at / 80);
        const cell = (v) => v[2 * at].toString(16) + '/' + v[2 * at + 1].toString(16);
        console.log(`   fila ${y}, columna ${at % 80}: acá ${cell(mine)}, QEMU ${cell(real.video)}\n   acá : ${rows(mine)[y]}\n   QEMU: ${rows(real.video)[y]}`);
    }
}
const todo = cases.filter((c) => c.name.includes(filter));
await Promise.all([0, 1, 2].map(async (slot) => { for (let c; (c = todo.shift());) { try { await one(c, slot); } catch (e) { bad++; console.log(`MAL ${c.name}: ${e.message}`); } } }));
console.log(bad ? `${bad} distintas` : 'Todo igual a QEMU');
process.exit(bad ? 1 : 0);
