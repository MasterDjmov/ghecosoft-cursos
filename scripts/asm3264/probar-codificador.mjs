// Compara nuestro codificador de 64 bits con fasm2, orden por orden (D139, fase 5): arma miles de órdenes al azar
// (registros de los cuatro tamaños, direcciones, inmediatos del borde) y mira que los bytes sean los mismos y que
// los dos rechacen las mismas. Correrlo después de tocar encoder64.js.
//
//   node scripts/asm3264/probar-codificador.mjs [cantidad] [semilla]

import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join } from 'node:path';
import { assemble } from '../../resources/js/runners/x86/assembler.js';

const FASM2 = join(homedir(), 'Programas/Cursos/FullCursos/28-Ensamblador-32-64/herramientas/bin/fasm2');
const COUNT = Number(process.argv[2] ?? 4000);
let seed = Number(process.argv[3] ?? 7);
const rnd = (n) => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return Math.floor((((t ^ (t >>> 14)) >>> 0) / 2 ** 32) * n); };
const pick = (a) => a[rnd(a.length)];

const R64 = ['rax', 'rcx', 'rdx', 'rbx', 'rsp', 'rbp', 'rsi', 'rdi', 'r8', 'r9', 'r10', 'r11', 'r12', 'r13', 'r14', 'r15'];
const R32 = ['eax', 'ecx', 'edx', 'ebx', 'esp', 'ebp', 'esi', 'edi', 'r8d', 'r9d', 'r12d', 'r13d', 'r15d'];
const R16 = ['ax', 'cx', 'bx', 'sp', 'bp', 'di', 'r8w', 'r13w'];
const R8 = ['al', 'cl', 'dl', 'bl', 'ah', 'bh', 'spl', 'bpl', 'sil', 'dil', 'r8b', 'r12b', 'r15b'];
const REGS = { 8: R64, 4: R32, 2: R16, 1: R8 };
const NAME = { 8: 'qword', 4: 'dword', 2: 'word', 1: 'byte' };
const IMMS = ['0', '1', '-1', '7', '127', '128', '-128', '-129', '255', '256', '1000', '32767', '0xFFFF', '0x7FFFFFFF', '0x80000000', '-0x80000000', '0xFFFFFFFF', '0x100000000', '0x7FFFFFFFFFFFFFFF', '0xFFFFFFFFFFFFFFFF', '0xFFFFFFFF80000000', 'dato', 'largo'];
const size = () => pick([8, 8, 8, 4, 4, 2, 1]);
const mem = () => {
    const set = rnd(8) === 0 ? R32 : R64;
    const disp = () => pick(['', '', ' + 8', ' - 8', ' + 127', ' + 128', ' - 128', ' - 129', ' + 100000', ' + dato']);
    return pick([
        () => '[dato]', () => '[dato + 4]', () => `[${pick(set)}${disp()}]`, () => `[${pick(set)} + ${pick(set)}${disp()}]`,
        () => `[${pick(set)} + ${pick(set)}*${pick([1, 2, 4, 8])}${disp()}]`, () => `[${pick(set)}*${pick([2, 3, 4, 5, 8, 9])}${disp()}]`, () => '[rip]', () => '[rip + 16]',
    ])();
};
const smem = (s) => `${NAME[s]} ${mem()}`;
const rm = (s) => (rnd(2) ? pick(REGS[s]) : smem(s));
// Las de la fase 7: SSE, AVX y el x87
const XN = [0, 1, 7, 8, 15];
const X = () => `xmm${pick(XN)}`;
const Y = () => `ymm${pick(XN)}`;
const sized = (s, m = mem()) => pick([m, m, `${{ 4: 'dword', 8: 'qword', 16: 'dqword', 32: 'yword', 10: 'tword', 2: 'word' }[pick([s, s, s, 4, 8, 16])]} ${m}`]);
const xm = (s) => (rnd(2) ? X() : sized(s));
const INT = ['paddb', 'paddw', 'paddd', 'paddq', 'psubb', 'psubw', 'psubd', 'psubq', 'paddusb', 'paddusw', 'paddsb', 'paddsw', 'psubusb', 'psubusw', 'psubsb', 'psubsw', 'pcmpeqb', 'pcmpeqw', 'pcmpeqd', 'pcmpgtb', 'pcmpgtw', 'pcmpgtd', 'pminub', 'pmaxub', 'pminsw', 'pmaxsw', 'pavgb', 'pavgw', 'pmullw', 'pmulhw', 'pmuludq', 'pand', 'pandn', 'por', 'pxor', 'punpcklbw', 'punpckhbw', 'punpcklwd', 'punpckhwd', 'punpckldq', 'punpckhdq', 'punpcklqdq', 'punpckhqdq', 'packuswb', 'packsswb', 'packssdw', 'pmaddwd', 'psadbw', 'pshufb'];
const FP = ['add', 'sub', 'mul', 'div', 'min', 'max', 'sqrt'];
const PS = ['andps', 'andnps', 'orps', 'xorps', 'andpd', 'xorpd', 'unpcklps', 'unpckhps', 'unpcklpd', 'haddps', ...FP.flatMap((f) => [`${f}ps`, `${f}pd`])];
const SH = ['psllw', 'pslld', 'psllq', 'psrlw', 'psrld', 'psrlq', 'psraw', 'psrad'];
const IMM8 = ['0', '1', '4', '15', '27', '255', '-1', '300'];
const ST = () => `st${rnd(8)}`;
const BIG = ['movaps', 'movups', 'movapd', 'movupd', 'movdqa', 'movdqu'];
function simdLine() {
    return pick([
        () => { const o = pick(BIG); return pick([`${o} ${X()}, ${xm(16)}`, `${o} ${sized(16)}, ${X()}`]); },
        () => { const o = pick(BIG); return pick([`v${o} ${Y()}, ${pick([Y(), sized(32)])}`, `v${o} ${X()}, ${xm(16)}`, `v${o} ${sized(32)}, ${Y()}`, `v${o} ${Y()}, ${X()}`]); },
        () => { const [o, s] = pick([['movss', 4], ['movsd', 8]]); return pick([`${o} ${X()}, ${xm(s)}`, `${o} ${sized(s)}, ${X()}`, `v${o} ${X()}, ${sized(s)}`, `v${o} ${X()}, ${X()}, ${X()}`]); },
        () => `${pick([...INT, ...PS])} ${X()}, ${xm(16)}`,
        () => `v${pick([...INT, ...PS.filter((p) => !p.startsWith('sqrt'))])} ${pick([`${X()}, ${X()}, ${xm(16)}`, `${Y()}, ${Y()}, ${pick([Y(), sized(32)])}`, `${Y()}, ${X()}, ${Y()}`])}`,
        () => { const f = pick(FP); const [t, s] = pick([['ss', 4], ['sd', 8]]); return pick([`${f}${t} ${X()}, ${xm(s)}`, `v${f}${t} ${X()}, ${X()}, ${xm(s)}`]); },
        () => { const [o, s] = pick([['comiss', 4], ['ucomiss', 4], ['comisd', 8], ['ucomisd', 8], ['cvtss2sd', 4], ['cvtsd2ss', 8]]); return `${o} ${X()}, ${xm(s)}`; },
        () => `${pick(['cvtsi2ss', 'cvtsi2sd'])} ${X()}, ${pick([rm(4), rm(8), mem()])}`,
        () => { const [o, s] = pick([['cvttss2si', 4], ['cvtss2si', 4], ['cvttsd2si', 8], ['cvtsd2si', 8]]); return `${o} ${pick([...R64, ...R32, 'ax'])}, ${xm(s)}`; },
        () => `${pick(['cvtdq2ps', 'cvtps2dq', 'cvttps2dq'])} ${X()}, ${xm(16)}`,
        () => pick([`movd ${X()}, ${rm(4)}`, `movd ${rm(4)}, ${X()}`, `movq ${X()}, ${pick([rm(8), X()])}`, `movq ${rm(8)}, ${X()}`, `movd ${X()}, ${pick(R64)}`, `vmovd ${X()}, ${rm(4)}`, `vmovq ${X()}, ${rm(8)}`]),
        () => `${pick(['pmovmskb', 'movmskps'])} ${pick([...R32, ...R64])}, ${X()}`,
        () => `vpmovmskb ${pick(R32)}, ${pick([X(), Y()])}`,
        () => `${pick(['pshufd', 'pshuflw', 'pshufhw', 'shufps', 'shufpd'])} ${X()}, ${xm(16)}, ${pick(IMM8)}`,
        () => `${pick(['', 'v'])}pshufd ${pick([X(), Y()])}, ${pick([X(), Y()])}, ${pick(IMM8)}`,
        () => `${pick(SH)} ${X()}, ${pick([xm(16), pick(IMM8)])}`,
        () => `v${pick(SH)} ${pick([`${X()}, ${X()}`, `${Y()}, ${Y()}`])}, ${pick([xm(16), pick(IMM8)])}`,
        () => `${pick(['pslldq', 'psrldq'])} ${X()}, ${pick(IMM8)}`,
        () => pick([`vpbroadcastb ${pick([X(), Y()])}, ${pick([X(), `byte ${mem()}`, mem()])}`, `vbroadcastss ${pick([X(), Y()])}, ${xm(4)}`, `vextracti128 ${xm(16)}, ${Y()}, ${pick(['0', '1'])}`]),
        () => pick(['lfence', 'mfence', 'sfence', 'xgetbv', 'vzeroupper', 'vzeroall', 'movsd', 'pause']),
        () => `popcnt ${pick(R64)}, ${rm(8)}`,
        () => { const o = pick(['fld', 'fst', 'fstp', 'fild', 'fist', 'fistp', 'fadd', 'fsub', 'fsubr', 'fmul', 'fdiv', 'fdivr']); return `${o} ${sized(pick([4, 8, 10, 2]))}`; },
        () => pick([`fld ${ST()}`, `fst ${ST()}`, `fstp ${ST()}`, `fxch ${ST()}`, 'fxch', `fcomi ${ST()}`, `fcomip ${ST()}`, `fucomip ${ST()}`]),
        () => { const o = pick(['fadd', 'fsub', 'fsubr', 'fmul', 'fdiv', 'fdivr']); return pick([`${o} st0, ${ST()}`, `${o} ${ST()}, st0`, `${o}p`, `${o}p ${ST()}, st0`, `${o} st1, st2`]); },
        () => pick(['fsqrt', 'fabs', 'fchs', 'fld1', 'fldpi', 'fldz', 'fsin', 'fcos', 'frndint', 'finit', 'fninit', 'fwait']),
        () => { const n = `${rnd(2) ? '-' : ''}${rnd(1000)}.${rnd(100000)}${pick(['', '', 'e5', 'e-7', 'f'])}`; return pick([`dd ${n}`, `dq ${n}`, `dt ${rnd(1000)}.${pick(['0', '5', '25'])}`, `mov eax, ${n}`, `mov dword ${mem()}, ${n}`, `dd ${n} / 3`, `mov r9, ${n}`]); },
    ])();
}
const CC = ['o', 'b', 'ae', 'e', 'ne', 'be', 'a', 's', 'ns', 'l', 'ge', 'le', 'g', 'p'];

function line() {
    const s = size();
    const r = () => pick(REGS[s]);
    return pick([
        () => `${pick(['add', 'or', 'adc', 'sbb', 'and', 'sub', 'xor', 'cmp', 'mov', 'test', 'xchg'])} ${pick([`${r()}, ${rm(s)}`, `${rm(s)}, ${r()}`])}`,
        () => `${pick(['add', 'or', 'and', 'sub', 'cmp', 'mov', 'mov', 'test'])} ${rm(s)}, ${pick(IMMS)}`,
        () => `${pick(['inc', 'dec', 'not', 'neg', 'mul', 'imul', 'div', 'idiv'])} ${rm(s)}`,
        () => `${pick(['push', 'pop'])} ${rm(pick([8, 8, 8, 2, 4]))}`,
        () => `push ${pick(IMMS)}`,
        () => `imul ${r()}, ${rm(s)}`,
        () => `imul ${r()}, ${rm(s)}, ${pick(IMMS)}`,
        () => `${pick(['shl', 'shr', 'sar', 'rol', 'ror', 'rcl', 'rcr', 'sal'])} ${rm(s)}, ${pick(['1', '4', '63', 'cl'])}`,
        () => `lea ${r()}, ${mem()}`,
        () => `${pick(['movzx', 'movsx'])} ${r()}, ${rm(pick([1, 2]))}`,
        () => `movsxd ${pick(R64)}, ${rm(4)}`,
        () => `set${pick(CC)} ${rm(1)}`,
        () => `cmov${pick(CC)} ${r()}, ${rm(s)}`,
        () => `bswap ${r()}`,
        () => `${pick(['bt', 'bts', 'btr', 'btc'])} ${rm(pick([8, 4, 2]))}, ${pick(['3', '31', '63'])}`,
        () => `${pick(['bt', 'bts', 'xadd', 'cmpxchg'])} ${rm(s)}, ${r()}`,
        () => `${pick(['bsf', 'bsr'])} ${r()}, ${rm(s)}`,
        () => `${pick(['shld', 'shrd'])} ${rm(s)}, ${r()}, ${pick(['5', 'cl'])}`,
        () => `${pick(['call', 'jmp'])} ${rm(pick([8, 8, 4]))}`,
        () => pick(['cqo', 'cdq', 'cdqe', 'cwde', 'cbw', 'cwd', 'syscall', 'leave', 'pushfq', 'popfq', 'rep stosb', 'rep movsq', 'repne scasb', 'lodsq', 'stosd', 'cmpsq', 'ret', 'ret 16', 'cpuid', 'rdtsc', 'int 0x80', 'int3', 'lock xadd [dato], rax', 'nop', 'xlatb', 'pushad', 'popad', 'pushfd']),
    ])();
}

const HEAD = 'format binary\nuse64\norg 0x401000\ndato = 0x402010\nlargo = 33\n';
const ours = new Map();
// «mov bl, -129»: fasm2 la deja pasar (recorta el byte sin avisar) y el nuestro avisa que no entra, a propósito.
const BYTE129 = new RegExp(`(byte .*|\\b(${R8.join('|')})), -129$`);
// Con AVX y ciertos desplazamientos, fasm2 pasa a la forma de AVX-512 (62h), que
// casi ninguna PC tiene; el nuestro se queda en AVX. (Y los dt se guardan con la precisión de un double.)
const lines = [...new Set(Array.from({ length: COUNT }, (_, k) => (k % 2 ? line() : simdLine())))].filter((l) => !BYTE129.test(l) );
for (const l of lines) {
    try {
        ours.set(l, Buffer.from(assemble(`${HEAD}${l}\n`).image).toString('hex'));
    } catch (e) {
        ours.set(l, null);
    }
}
const dir = mkdtempSync(join(tmpdir(), 'cod64-'));
// Las que rechaza fasm2: todas en un archivo, con -e para que las liste.
writeFileSync(join(dir, 'a.asm'), HEAD + lines.join('\n') + '\n');
const r = spawnSync(FASM2, ['-e', '100000', 'a.asm', 'a.bin'], { cwd: dir, encoding: 'utf8', maxBuffer: 1 << 28 });
const rejected = new Set([...(r.stdout + r.stderr).matchAll(/^a\.asm \[(\d+)\]/gm)].map((m) => lines[Number(m[1]) - 6]));
const good = lines.filter((l) => !rejected.has(l));
// Las demás, una por una con org al mismo lugar: cada orden queda en su área y se copia con su largo adelante.
writeFileSync(join(dir, 'b.asm'), `format binary\nuse64\ndato = 0x402010\nlargo = 33\n${good.map((l, k) => `virtual at 0x401000\nA${k}::\n${l}\nend virtual\ndb sizeof A${k}\nload V${k}: sizeof A${k} from A${k}:0x401000\ndb V${k}`).join('\n')}\n`);
execFileSync(FASM2, ['b.asm', 'b.bin'], { cwd: dir, stdio: 'pipe' });
const bin = readFileSync(join(dir, 'b.bin'));
rmSync(dir, { recursive: true });
let at = 0;
let bad = 0;
const say = (t) => { if (++bad <= 60) console.log(`  ✘ ${t}`); };
for (const l of good) {
    const n = bin[at];
    const real = bin.subarray(at + 1, at + 1 + n).toString('hex');
    at += 1 + n;
    if (ours.get(l) === null && /^cvt\w+2si .*(dqword|dword|qword) \[/.test(l)) continue; // fasm2 no mira el tamaño ahí
    if (ours.get(l) === null) say(`${l}: fasm2 la acepta (${real}) y el nuestro no`);
    else if (ours.get(l) !== real && !(l[0] === 'v' && /^(67)?62/.test(real))) say(`${l}: ${ours.get(l)} / fasm2: ${real}`);
}
for (const l of rejected) if (ours.get(l) !== null) say(`${l}: fasm2 la rechaza y el nuestro da ${ours.get(l)}`);

// Las órdenes anchas que leen una variable, en un objeto (D139, fase 7): la dirección va en el 2.º, 3.er o 4.º dato.
for (const format of ['ELF64', 'MS64 COFF']) {
    const src = `format ${format}\npublic main\nsection '.text' executable\nmain:\n vpaddusb ymm0, ymm0, yword [luz]\n vaddss xmm1, xmm2, [uno]\n vpaddd ymm9, ymm8, yword [luz + 32]\n vpshufd xmm1, dqword [luz], 1\n vmovdqu yword [luz], ymm3\n pshufd xmm9, dqword [luz], 27\n mulss xmm0, [uno]\n fld [uno]\n ret\nsection '.data' writeable\nluz db 64 dup 1\nuno dd 1.5\n`;
    const d3 = mkdtempSync(join(tmpdir(), 'obj64-'));
    writeFileSync(join(d3, 'o.asm'), src);
    const f = spawnSync(FASM2, ['o.asm', 'o.o'], { cwd: d3, encoding: 'utf8' });
    if (f.status) { console.log(f.stdout + f.stderr); process.exit(1); }
    const real = readFileSync(join(d3, 'o.o'));
    rmSync(d3, { recursive: true });
    try {
        const mine = Buffer.from(assemble(src).image);
        // La fecha de un COFF (bytes 4 a 7) es la del momento.
        if (format !== 'ELF64') { mine.fill(0, 4, 8); real.fill(0, 4, 8); }
        if (!mine.equals(real)) say(`objeto ${format}: distinto del de fasm2`);
    } catch (e) {
        say(`objeto ${format}: ${e.message}`);
    }
}

// Las macros de proc64.inc, en un .exe entero (sin y con prolijo.inc).
const PROLIJO = join(homedir(), 'Programas/Cursos/FullCursos/28-Ensamblador-32-64/2-x86-64-Supernova/grimorio/prolijo.inc');
for (const prolijo of [false, true]) {
    const src = `format PE64 console 5.0
entry inicio
include 'win64a.inc'
${prolijo ? `include '${PROLIJO}'` : ''}
section '.text' code readable executable
inicio:
        sub     rsp, 8
        invoke  WriteFile, <invoke GetStdHandle, STD_OUTPUT_HANDLE>, 'Hola', 4, addr escritos, 0
        invoke  MessageBoxA, 0, <'Con ', 'dos partes', 13, 10>, titulo, MB_OK + MB_ICONINFORMATION
        invoke  CreateFileA, nombre, GENERIC_WRITE, 0, 0, CREATE_ALWAYS, FILE_ATTRIBUTE_NORMAL, 0
        fastcall muchos, 1, rax, [corto], bl, -5, 0x80000000, [grande], [corto], addr grande, cx, 'texto', 0xFFFFFFFFFFFFFFF0
        fastcall doble, <fastcall doble, 2, 3>, <fastcall doble, <fastcall doble, 4, 5>, 6>
        fastcall muchos, 1, 2, 3, 4, <fastcall doble, 1, 2>, <fastcall doble, 3, 4>
        frame
        fastcall doble, 7, 8
        invoke  MessageBoxA, 0, titulo, titulo, MB_YESNO
        fastcall muchos, rcx, rdx, r8, r9, rsi, rdi, r10
        endf
        invoke  ExitProcess, 0
proc muchos uses rbx rsi rdi, a, b, c, d, e, f:DWORD, g
  locals
    total dq 0
    veces dd 7
    letra db 'x', 0
    otra  dw ?
    tabla rd 5
    maximo dq 0x1122334455667788
    copia dq ?
  endl
        mov     rax, [a]
        add     rax, [e]
        mov     [total], rax
        mov     eax, [f]
        add     [veces], eax
        mov     al, [letra]
        lea     rdi, [tabla]
        ret
endp
proc doble x, y
        lea     rax, [rcx + rdx*2]
        cmp     rax, 100
        ja      .fuera
        ret
  .fuera:
        xor     eax, eax
        ret
endp
proc sinnada
        local   uno:DWORD, dos[3]:BYTE, tres
        mov     [uno], 4
        mov     [tres], rax
        ret
endp
proc nadie x
        ret
endp
        call    sinnada
section '.data' data readable writeable
titulo   db 'Nova', 0
nombre   db 'nota.txt', 0
grande   dq 5
escritos dd ?
corto    dw 3
section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', user32, 'USER32.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
`;
    const d2 = mkdtempSync(join(tmpdir(), 'mac64-'));
    writeFileSync(join(d2, 'm.asm'), src);
    const f = spawnSync(FASM2, ['m.asm', 'm.exe'], { cwd: d2, encoding: 'utf8' });
    if (f.status) { console.log(f.stdout + f.stderr); process.exit(1); }
    const real = readFileSync(join(d2, 'm.exe'));
    rmSync(d2, { recursive: true });
    let mine;
    try {
        mine = assemble(src, { stamp: real.readUInt32LE(0x88) });
    } catch (e) {
        say(`macros: ${e.message} en ${e.loc?.line} «${e.loc?.text}»`);
        continue;
    }
    const differs = (b, i) => b !== real[i];
    // La suma de control (0xd8) depende de todo lo demás: primero se busca en otro lado.
    const inner = mine.image.findIndex((b, i) => differs(b, i) && (i < 0xd8 || i > 0xdb));
    const k = inner >= 0 ? inner : mine.image.findIndex(differs);
    if (k >= 0 || mine.image.length !== real.length) {
        const e = mine.lineMap.find((l) => Number(l.addr) - mine.segments[0].vaddr + 0x400 <= k && k < Number(l.addr) - mine.segments[0].vaddr + 0x400 + l.size);
        say(`macros${prolijo ? ' con prolijo.inc' : ''}: distinto en 0x${k.toString(16)} (${mine.image.length}/${real.length}) ${e ? `renglón ${e.line} «${e.text}»` : ''}: ${Buffer.from(mine.image.subarray(k - 4, k + 12)).toString('hex')} / ${real.subarray(k - 4, k + 12).toString('hex')}`);
    }
}
console.log(`\n${lines.length} órdenes (${rejected.size} que fasm2 rechaza): ${bad} distintas.`);
process.exit(bad ? 1 : 0);
