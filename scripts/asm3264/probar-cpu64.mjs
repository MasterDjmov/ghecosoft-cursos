// Compara nuestra CPU de 64 bits con el procesador de verdad (D139, fase 5): arma un programa de Linux con órdenes al
// azar sobre registros con valores del borde, lo corre en esta compu y en el emulador, y mira que los registros y las
// banderas (las que la orden define) queden iguales. Solo en Linux de 64 bits. Correrlo después de tocar cpu64.js.
//
//   node scripts/asm3264/probar-cpu64.mjs [cantidad] [semilla]

import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { assemble } from '../../resources/js/runners/x86/assembler.js';
import { LinuxProcess } from '../../resources/js/runners/x86/linux.js';

const COUNT = Number(process.argv[2] ?? 3000);
let seed = Number(process.argv[3] ?? 11);
const rnd = (n) => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return Math.floor((((t ^ (t >>> 14)) >>> 0) / 2 ** 32) * n); };
const pick = (a) => a[rnd(a.length)];
const FL = { cf: 1, pf: 4, af: 16, zf: 64, sf: 128, df: 1024, of: 2048 };
const ALL = 1 + 4 + 16 + 64 + 128 + 2048;
const VALS = ['0', '1', '2', '0x7F', '0x80', '0xFF', '0x7FFF', '0x8000', '0xFFFF', '0x7FFFFFFF', '0x80000000', '0xFFFFFFFF', '0x100000000', '0x7FFFFFFFFFFFFFFF', '0x8000000000000000', '0xFFFFFFFFFFFFFFFF', '0xFFFFFFFF80000000', '0x123456789ABCDEF0'];
const val = () => (rnd(2) ? pick(VALS) : '0x' + [0, 1, 2, 3].map(() => rnd(65536).toString(16).padStart(4, '0')).join(''));
const R = { 8: ['rax', 'rbx', 'rcx', 'rdx', 'r8', 'r12'], 4: ['eax', 'ebx', 'ecx', 'edx', 'r8d', 'r12d'], 2: ['ax', 'bx', 'cx', 'dx', 'r8w', 'r12w'], 1: ['al', 'bl', 'ah', 'bh', 'dl', 'r8b', 'r12b', 'ch'] };
const NAME = { 8: 'qword', 4: 'dword', 2: 'word', 1: 'byte' };
const CC = ['o', 'no', 'b', 'ae', 'e', 'ne', 'be', 'a', 's', 'ns', 'p', 'np', 'l', 'ge', 'le', 'g'];
const IMM = { 8: ['5', '-1', '0x7FFFFFFF', '-0x80000000', '127', '-128'], 4: ['5', '-1', '0x80000000', '300'], 2: ['5', '-1', '0x8000'], 1: ['5', '-1', '0x80'] };

/** [texto, banderas que define] */
function one() {
    const s = pick([8, 8, 8, 4, 4, 2, 1]);
    const r = () => pick(R[s]);
    const high = (x) => /^[abcd]h$/.test(x);
    const two = () => { for (;;) { const a = r(), b = r(); if (!((high(a) && /^r/.test(b)) || (high(b) && /^r/.test(a)))) return [a, b]; } };
    const src = () => (rnd(3) ? null : `${NAME[s]} [dato + ${rnd(9)}]`);
    const w = s === 1 ? 8 : s;
    return pick([
        () => { const [a, b] = two(); const op = pick(['add', 'adc', 'sub', 'sbb', 'cmp', 'and', 'or', 'xor', 'test']); return [`${op} ${a}, ${op === 'test' ? b : (src() && !high(a) ? `${NAME[s]} [dato + ${rnd(9)}]` : b)}`, /^(and|or|xor|test)$/.test(op) ? ALL - 16 : ALL]; },
        () => { const op = pick(['add', 'adc', 'sub', 'sbb', 'cmp', 'and', 'or', 'xor', 'test']); return [`${op} ${pick([r(), `${NAME[s]} [dato + ${rnd(9)}]`])}, ${pick(IMM[s])}`, /^(and|or|xor|test)$/.test(op) ? ALL - 16 : ALL]; },
        () => [`${pick(['inc', 'dec', 'neg'])} ${pick([r(), `${NAME[s]} [dato + 3]`])}`, ALL],
        () => [`not ${r()}`, ALL],
        () => { const n = pick([0, 1, 1, 3, 31, 33, 63]); const op = pick(['shl', 'shr', 'sar', 'rol', 'ror', 'rcl', 'rcr']); const cnt = n & (s === 8 ? 63 : 31); const rot = /^r/.test(op);
            if (cnt >= s * 8 && !rot && op !== 'sar') return null;
            if (/^rc/.test(op) && s < 4) return null;
            return [`${op} ${r()}, ${n}`, cnt === 0 ? ALL : (rot ? ALL : ALL - 16) - (cnt === 1 ? 0 : 2048)]; },
        () => { const op = pick(['shl', 'shr', 'sar', 'rol']); const n = rnd(s === 8 ? 64 : Math.min(32, s * 8)); const t = pick(R[s].filter((x) => !/^(c|ecx|rcx|cx)/.test(x) && x !== 'cl' && x !== 'ch')); return [`mov cl, ${n}\n${op} ${t}, cl`, n === 0 ? ALL : (op === 'rol' ? ALL : ALL - 16) - (n === 1 ? 0 : 2048)]; },
        () => [`${pick(['mul', 'imul'])} ${r()}`, 1 + 2048],
        () => { const x = w; return [`imul ${pick(R[x])}, ${pick(R[x])}`, 1 + 2048]; },
        () => { const x = w; return [`imul ${pick(R[x])}, ${pick(R[x])}, ${pick(IMM[x])}`, 1 + 2048]; },
        () => [pick(['xor edx, edx\nor rbx, 1\ndiv rbx', 'cqo\nor rbx, 2\nbtr rbx, 63\nidiv rbx', 'xor edx, edx\nor ebx, 1\ndiv ebx', 'cdq\nor ebx, 2\nand ebx, 0x7FFFFFFF\nidiv ebx', 'movzx eax, al\nor bl, 1\ndiv bl']), 0],
        () => { const x = pick([8, 4]); const f = pick([1, 2]); const b = pick(R[f].filter((y) => !high(y))); return [`${pick(['movzx', 'movsx'])} ${pick(R[x])}, ${b}`, ALL]; },
        () => [`movsxd ${pick(R[8])}, ${pick(R[4])}`, ALL],
        () => [pick(['cbw', 'cwde', 'cdqe', 'cwd', 'cdq', 'cqo', 'stc', 'clc', 'cmc', 'lahf']), ALL],
        () => [`set${pick(CC)} ${pick(R[1])}`, ALL],
        () => { const x = w; return [`cmov${pick(CC)} ${pick(R[x])}, ${pick(R[x])}`, ALL]; },
        () => [`bswap ${pick([...R[8], ...R[4]])}`, ALL],
        () => { const x = w; return [`${pick(['bt', 'bts', 'btr', 'btc'])} ${pick(R[x])}, ${pick(R[x])}`, 1]; },
        () => [`and r8, 63\n${pick(['bt', 'bts', 'btr', 'btc'])} qword [dato + 8], r8`, 1],
        () => { const x = w; return [`or ${pick(R[x]).replace(/.*/, 'rbx')}, 4096\n${pick(['bsf', 'bsr'])} rdx, rbx`, 64]; },
        () => { const x = pick([8, 4]); const n = 1 + rnd(x * 8 - 1); return [`${pick(['shld', 'shrd'])} ${pick(R[x])}, ${pick(R[x])}, ${n}`, n === 1 ? ALL - 16 : ALL - 16 - 2048]; },
        () => { const [a, b] = two(); return [`${pick(['xadd', 'xchg'])} ${a}, ${b}`, ALL]; },
        () => { const [a, b] = two(); return [`cmpxchg ${a}, ${b}`, ALL]; },
        () => [`lea ${pick([...R[8], ...R[4]])}, [${pick(R[8])} + ${pick(R[8])}*${pick([1, 2, 4, 8])} + ${pick([0, -5, 1000000])}]`, ALL],
        () => [pick(['push rbx\npop r12', 'push -7\npop rax', 'push bx\npop dx', 'pushfq\npop rax\nand eax, 0x8C5', 'lea rsi, [dato]\nlea rdi, [dato + 32]\nmov ecx, 4\nrep movsq\nmov rax, [dato + 40]', 'lea rdi, [dato + 32]\nmov ecx, 5\nrep stosb\nmov rdx, [dato + 32]', 'lea rdi, [dato]\nmov ecx, 64\nmov al, byte [dato + 5]\nrepne scasb\nmov rbx, rcx']), 0],
        () => [`mov ${pick(R[4])}, ${pick(R[4])}`, ALL],
        () => [`mov ${pick(R[2])}, ${pick(R[2])}`, ALL],
        () => [`mov r12, 3\nsub r12, 1\nloop @f\nmov rbx, 9\n@@:`, 0],
    ])();
}
// Las de la fase 7: cuentan con XMM0 a XMM3 llenos de valores del borde (x[0..3], 32 bytes cada uno)
const FV = ['1.0', '-1.0', '0.0', '-0.8', '9.8', '100.0', '0.1', '1e30', '-1e-30', '2147483648.0', '2.5', '3.5', '-2.5', '16777217.0'];
const XR = ['xmm0', 'xmm1', 'xmm2', 'xmm3'];
const YR = ['ymm0', 'ymm1', 'ymm2', 'ymm3'];
const INTOPS = ['paddb', 'paddw', 'paddd', 'paddq', 'psubb', 'psubw', 'psubd', 'psubq', 'paddusb', 'paddusw', 'paddsb', 'paddsw', 'psubusb', 'psubusw', 'psubsb', 'psubsw', 'pcmpeqb', 'pcmpeqw', 'pcmpeqd', 'pcmpgtb', 'pcmpgtw', 'pcmpgtd', 'pminub', 'pmaxub', 'pminsw', 'pmaxsw', 'pavgb', 'pavgw', 'pmullw', 'pmulhw', 'pmuludq', 'pand', 'pandn', 'por', 'pxor', 'punpcklbw', 'punpckhbw', 'punpcklwd', 'punpckhwd', 'punpckldq', 'punpckhdq', 'punpcklqdq', 'punpckhqdq', 'packuswb', 'packsswb', 'packssdw', 'pmaddwd', 'psadbw', 'pshufb'];
const BIN = ['add', 'sub', 'mul', 'div', 'min', 'max', 'sqrt'];
function simdOne() {
    const x = () => pick(XR), y = () => pick(YR), i = () => rnd(256);
    const src = (n) => (rnd(3) ? x() : `${{ 4: 'dword', 8: 'qword', 16: 'dqword' }[n]} [dato${n < 16 ? ` + ${rnd(9)}` : ''}]`);
    return pick([
        () => [`${pick(INTOPS)} ${x()}, ${src(16)}`, ALL, 'int'],
        () => [`v${pick(INTOPS)} ${y()}, ${y()}, ${y()}`, ALL, 'int'],
        () => [`v${pick(INTOPS)} ${x()}, ${x()}, ${x()}`, ALL, 'int'],
        () => { const t = pick([['ss', 4, 'f32'], ['ps', 16, 'f32'], ['sd', 8, 'f64'], ['pd', 16, 'f64']]); return [`${pick(BIN)}${t[0]} ${x()}, ${src(t[1])}`, ALL, t[2]]; },
        () => { const t = pick([['ss', 'f32', x], ['ps', 'f32', y], ['sd', 'f64', x], ['pd', 'f64', y]]); return [`v${pick(BIN.slice(0, 6))}${t[0]} ${t[2]()}, ${t[2]()}, ${t[2]()}`, ALL, t[1]]; },
        () => [`${pick(['comiss', 'ucomiss'])} ${x()}, ${src(4)}`, ALL, 'f32'], () => [`comisd ${x()}, ${src(8)}`, ALL, 'f64'],
        () => [`${pick(['cvtss2sd', 'cvtps2dq', 'cvttps2dq', 'haddps', 'unpcklps', 'unpckhps', 'andps', 'xorps', 'andnps', 'orps'])} ${x()}, ${x()}`, ALL, 'f32'],
        () => [`cvtsd2ss ${x()}, ${x()}`, ALL, 'f64'], () => [`cvtdq2ps ${x()}, ${x()}`, ALL, 'int'],
        () => [`${pick(['cvtsi2ss', 'cvtsi2sd'])} ${x()}, ${pick(R[4])}`, ALL, 'int'], () => [`cvtsi2sd ${x()}, ${pick(R[8])}`, ALL, 'int'],
        () => [`${pick(['cvttss2si', 'cvtss2si'])} ${pick([...R[4], ...R[8]])}, ${x()}`, ALL, 'f32'], () => [`${pick(['cvttsd2si', 'cvtsd2si'])} ${pick([...R[4], ...R[8]])}, ${x()}`, ALL, 'f64'],
        () => [`${pick(['pshufd', 'pshuflw', 'pshufhw', 'shufps', 'shufpd'])} ${x()}, ${x()}, ${i()}`, ALL, 'int'],
        () => { const o = pick(['psllw', 'pslld', 'psllq', 'psrlw', 'psrld', 'psrlq', 'psraw', 'psrad']); return [pick([`${o} ${x()}, ${rnd(70)}`, `v${o} ${y()}, ${y()}, ${rnd(20)}`, `and rax, 63\nmovq xmm3, rax\n${o} xmm1, xmm3`]), 0, 'int']; },
        () => [`${pick(['pslldq', 'psrldq'])} ${x()}, ${rnd(18)}`, ALL, 'int'],
        () => [`${pick(['pmovmskb', 'movmskps'])} ${pick(R[4])}, ${x()}`, ALL, 'int'], () => [`vpmovmskb ${pick(R[4])}, ${y()}`, ALL, 'int'],
        () => [pick([`movd ${x()}, ${pick(R[4])}`, `movq ${x()}, ${pick(R[8])}`, `movd ${pick(R[4])}, ${x()}`, `movq ${pick(R[8])}, ${x()}`, `movq ${x()}, ${x()}`, `movq [dato], ${x()}`, `movq ${x()}, [dato + 3]`, `movd dword [dato + 1], ${x()}`]), ALL, 'int'],
        () => [pick([`movss ${x()}, ${x()}`, `movsd ${x()}, ${x()}`, `movss ${x()}, dword [dato + 4]`, `movsd [dato + 1], ${x()}`, `movups dqword [dato], ${x()}`, `movdqu ${x()}, dqword [dato]`, `movaps ${x()}, ${x()}`, `vmovdqu ${x()}, ${x()}`, `vmovdqa ${y()}, ${y()}`, `vmovss ${x()}, ${x()}, ${x()}`, 'vzeroupper']), ALL, 'int'],
        () => [pick([`vpbroadcastb ${y()}, ${x()}`, `vpbroadcastd ${x()}, ${x()}`, `vbroadcastss ${y()}, ${x()}`, `vextracti128 ${x()}, ${y()}, ${rnd(2)}`]), ALL, 'int'],
        () => [`popcnt ${pick(R[8])}, ${pick(R[8])}`, ALL, 'int'],
        // el x87: entra y sale por la memoria
        () => { const o = pick(['fadd', 'fsub', 'fsubr', 'fmul', 'fdiv', 'fdivr']); return [`fninit\nmovsd [dato], xmm0\nmovsd [dato + 8], xmm1\nfld qword [dato]\nfld qword [dato + 8]\n${pick([`${o} st0, st1`, `${o} st1, st0\nfxch`, `${o}p st1, st0`, `${o} qword [dato]`])}\nfstp qword [dato]`, 0, 'near']; },
        () => [`fninit\nmovsd [dato], xmm0\nfld qword [dato]\n${pick(['fabs', 'fchs', 'fabs\nfsqrt', 'fld st0\nfaddp', 'fld1\nfaddp st1, st0'])}\nfstp qword [dato]`, 0, 'near'],
        () => ['fninit\nmov dword [dato], eax\nfild dword [dato]\nfistp qword [dato + 8]', 0, 'int'],
        () => ['fninit\nmovsd [dato], xmm0\nmovsd [dato + 8], xmm1\nfld qword [dato]\nfld qword [dato + 8]\nfcomip st1\nfstp st0', ALL, 'near'],
    ])();
}
const tests = [];
while (tests.length < COUNT) {
    const t = tests.length % 2 ? simdOne() : one();
    if (t) tests.push({ text: t[0], flags: t[1], init: Array.from({ length: 6 }, val), data: Array.from({ length: 4 }, val), x: t[2] ? Array.from({ length: 16 }, () => (t[2] === 'int' ? val() : t[2] === 'f32' ? { f: [pick(FV), pick(FV)] } : pick(FV))) : null, fl: rnd(2) | (rnd(2) << 2) | (rnd(2) << 6) | (rnd(2) << 7) | (rnd(2) << 11) | 2 });
}
const SIZE = 72 + 128; // lo que guarda cada prueba: registros, banderas, dato y cuatro YMM
const SAVE = ['rax', 'rbx', 'rcx', 'rdx', 'r8', 'r12'];
let src = 'format ELF64 executable 3\nentry inicio\nsegment readable executable\ninicio:\nlea r15, [salida]\n';
for (const t of tests) {
    t.data.forEach((v, k) => { src += `mov rax, ${v}\nmov [dato + ${8 * k}], rax\n`; });
    if (t.x) src += `${t.x.map((v, k) => (v.f ? `mov dword [equis + ${8 * k}], ${v.f[0]}\nmov dword [equis + ${8 * k + 4}], ${v.f[1]}` : `mov rax, ${v}\nmov [equis + ${8 * k}], rax`)).join('\n')}\n${[0, 1, 2, 3].map((n) => `vmovdqu ymm${n}, yword [equis + ${32 * n}]`).join('\n')}\n`;
    src += `push ${t.fl}\npopfq\n${SAVE.map((r, k) => `mov ${r}, ${t.init[k]}`).join('\n')}\n${t.text}\n`;
    src += `${SAVE.map((r, k) => `mov [r15 + ${8 * k}], ${r}`).join('\n')}\npushfq\npop rax\nmov [r15 + 48], rax\nmov rax, [dato]\nmov [r15 + 56], rax\nmov rax, [dato + 8]\nmov [r15 + 64], rax\n${[0, 1, 2, 3].map((n) => `vmovdqu yword [r15 + ${72 + 32 * n}], ymm${n}`).join('\n')}\nadd r15, ${SIZE}\n`;
}
src += `mov eax, 1\nmov edi, 1\nlea rsi, [salida]\nmov edx, ${SIZE * COUNT}\nsyscall\nmov eax, 60\nxor edi, edi\nsyscall\nsegment readable writeable\nalign 16\ndato rq 16\nequis rq 16\nsalida rb ${SIZE * COUNT}\n`;
const program = assemble(src);
const dir = mkdtempSync(join(tmpdir(), 'cpu64-'));
writeFileSync(join(dir, 'prueba'), program.image, { mode: 0o755 });
const real = execFileSync(join(dir, 'prueba'), { maxBuffer: 1 << 28 });
rmSync(dir, { recursive: true });
const proc = new LinuxProcess(program.image);
let st;
while ((st = proc.run(5_000_000)) === 'running');
if (st !== 'exit') { console.log(`El emulador terminó con ${st}:`, proc.fault); process.exit(1); }
const ours = Buffer.from(proc.output);
let bad = 0;
tests.forEach((t, k) => {
    const diff = [];
    for (let i = 0; i < SIZE / 8; i++) {
        if (i > 8 && !t.x) break;
        let a = ours.readBigUInt64LE(SIZE * k + 8 * i);
        let b = real.readBigUInt64LE(SIZE * k + 8 * i);
        if (i === 6) { a &= BigInt(t.flags); b &= BigInt(t.flags); }
        if (a !== b) diff.push(`${i === 6 ? 'banderas' : i > 8 ? `ymm${(i - 9) >> 2}[${(i - 9) & 3}]` : i > 6 ? `dato+${8 * (i - 7)}` : SAVE[i]} ${a.toString(16)} / CPU: ${b.toString(16)}`);
    }
    if (diff.length && ++bad <= 40) console.log(`  ✘ ${t.text.replace(/\n/g, ' | ')}  (${t.x ? JSON.stringify(t.x.map((v) => v.f ?? v)) : t.init.join(' ')}; fl ${t.fl.toString(16)}): ${diff.join('; ')}`);
});
console.log(`\n${COUNT} órdenes contra el procesador: ${bad} distintas.`);
process.exit(bad ? 1 : 0);
