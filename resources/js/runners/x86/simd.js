// Los poderes de la estrella (D139, fase 7): SSE, SSE2, SSSE3, AVX, AVX2 y el x87. Una sola tabla dice cómo se escribe
// cada orden (sus bytes) y qué hace, y la usan los dos: el codificador (encoder64.js) y la CPU (cpu64.js). Los XMM0 a
// XMM15 son la mitad de abajo de los YMM0 a YMM15; viven en un bloque de 512 bytes que se mira de a 1, 2, 4 u 8.

import { Fault } from './memory.js';
import { AsmError } from './expr.js';
import { le } from './encoder.js';

const P0 = 0, P66 = 0x66, PF3 = 0xf3, PF2 = 0xf2;
const SIGN64 = 1n << 63n;
const s64 = (v) => BigInt.asIntN(64, v);
const u64 = (v) => BigInt.asUintN(64, v);

/** Un bloque de bytes que se puede leer de a bytes, words, dwords, qwords o números con coma. */
export function lanes(buffer) {
    return { u8: new Uint8Array(buffer), i8: new Int8Array(buffer), u16: new Uint16Array(buffer), i16: new Int16Array(buffer), u32: new Uint32Array(buffer), i32: new Int32Array(buffer), f32: new Float32Array(buffer), f64: new Float64Array(buffer), q: new BigUint64Array(buffer) };
}

// ── La tabla ─────────────────────────────────────────────────────────────────────────────────────────────

const OPS = new Map(); // nombre → orden
const DECODE = new Map(); // mapa, prefijo y código → orden
const keyOf = (map, p, op) => (map << 16) | (p << 8) | op;
function add(name, o) {
    o.name = name;
    o.map ??= 1;
    if (!OPS.has(name)) OPS.set(name, o);
    if (o.op !== undefined) DECODE.set(keyOf(o.map, o.p, o.op) | (o.group ?? -1) + 1 << 20, o);
    if (o.store !== undefined) DECODE.set(keyOf(o.map, o.p, o.store), { ...o, storing: true });
    return o;
}

/** Una cuenta casillero por casillero: `lane` es de qué es cada uno; scalar, solo el de abajo. */
const each = (name, p, op, lane, fn, extra = {}) => add(name, { kind: 'lanes', p, op, lane, fn, ...extra });
/** Una que mezcla casilleros: trabaja de a 16 bytes (en un YMM, cada mitad por separado). */
const mix = (name, p, op, lane, fn, extra = {}) => add(name, { kind: 'mix', p, op, lane, fn, ...extra });
const move = (name, p, load, store, size, lane, aligned = false) => add(name, { kind: 'move', p, op: load, store, size, lane, aligned });

const clamp = (min, max) => (v) => (v < min ? min : v > max ? max : v);
const U8 = clamp(0, 255), I8 = clamp(-128, 127), U16 = clamp(0, 65535), I16 = clamp(-32768, 32767);

move('movaps', P0, 0x28, 0x29, 16, 'f32', true);
move('movups', P0, 0x10, 0x11, 16, 'f32');
move('movapd', P66, 0x28, 0x29, 16, 'f64', true);
move('movupd', P66, 0x10, 0x11, 16, 'f64');
move('movdqa', P66, 0x6f, 0x7f, 16, null, true);
move('movdqu', PF3, 0x6f, 0x7f, 16, null);
move('movss', PF3, 0x10, 0x11, 4, 'f32');
move('movsd', PF2, 0x10, 0x11, 8, 'f64');

const FLOATS = [
    ['add', 0x58, (a, b) => a + b], ['mul', 0x59, (a, b) => a * b], ['sub', 0x5c, (a, b) => a - b], ['div', 0x5e, (a, b) => a / b],
    ['min', 0x5d, (a, b) => (a < b ? a : b)], ['max', 0x5f, (a, b) => (a > b ? a : b)], ['sqrt', 0x51, (_, b) => Math.sqrt(b)],
];
for (const [name, op, fn] of FLOATS) {
    const one = name === 'sqrt';
    each(`${name}ss`, PF3, op, 'f32', fn, { scalar: true });
    each(`${name}sd`, PF2, op, 'f64', fn, { scalar: true });
    each(`${name}ps`, P0, op, 'f32', fn, { unary: one });
    each(`${name}pd`, P66, op, 'f64', fn, { unary: one });
}
for (const [name, op, fn] of [['and', 0x54, (a, b) => a & b], ['andn', 0x55, (a, b) => ~a & b], ['or', 0x56, (a, b) => a | b], ['xor', 0x57, (a, b) => a ^ b]]) {
    each(`${name}ps`, P0, op, 'u32', fn, { shows: 'f32' });
    each(`${name}pd`, P66, op, 'u32', fn, { shows: 'f64' });
}
for (const [name, op, fn] of [['pand', 0xdb, (a, b) => a & b], ['pandn', 0xdf, (a, b) => ~a & b], ['por', 0xeb, (a, b) => a | b], ['pxor', 0xef, (a, b) => a ^ b]]) each(name, P66, op, 'u32', fn, { shows: null });

const sum = (a, b) => a + b, less = (a, b) => a - b;
each('paddb', P66, 0xfc, 'u8', sum); each('paddw', P66, 0xfd, 'u16', sum); each('paddd', P66, 0xfe, 'u32', sum); each('paddq', P66, 0xd4, 'q', (a, b) => u64(a + b));
each('psubb', P66, 0xf8, 'u8', less); each('psubw', P66, 0xf9, 'u16', less); each('psubd', P66, 0xfa, 'u32', less); each('psubq', P66, 0xfb, 'q', (a, b) => u64(a - b));
each('paddusb', P66, 0xdc, 'u8', (a, b) => U8(a + b)); each('paddusw', P66, 0xdd, 'u16', (a, b) => U16(a + b));
each('paddsb', P66, 0xec, 'i8', (a, b) => I8(a + b)); each('paddsw', P66, 0xed, 'i16', (a, b) => I16(a + b));
each('psubusb', P66, 0xd8, 'u8', (a, b) => U8(a - b)); each('psubusw', P66, 0xd9, 'u16', (a, b) => U16(a - b));
each('psubsb', P66, 0xe8, 'i8', (a, b) => I8(a - b)); each('psubsw', P66, 0xe9, 'i16', (a, b) => I16(a - b));
const equal = (a, b) => (a === b ? -1 : 0), greater = (a, b) => (a > b ? -1 : 0);
each('pcmpeqb', P66, 0x74, 'i8', equal, { shows: 'u8' }); each('pcmpeqw', P66, 0x75, 'i16', equal, { shows: 'u16' }); each('pcmpeqd', P66, 0x76, 'i32', equal, { shows: 'u32' });
each('pcmpgtb', P66, 0x64, 'i8', greater, { shows: 'u8' }); each('pcmpgtw', P66, 0x65, 'i16', greater, { shows: 'u16' }); each('pcmpgtd', P66, 0x66, 'i32', greater, { shows: 'u32' });
each('pminub', P66, 0xda, 'u8', Math.min); each('pmaxub', P66, 0xde, 'u8', Math.max); each('pminsw', P66, 0xea, 'i16', Math.min); each('pmaxsw', P66, 0xee, 'i16', Math.max);
each('pavgb', P66, 0xe0, 'u8', (a, b) => (a + b + 1) >> 1); each('pavgw', P66, 0xe3, 'u16', (a, b) => (a + b + 1) >> 1);
each('pmullw', P66, 0xd5, 'i16', (a, b) => a * b); each('pmulhw', P66, 0xe5, 'i16', (a, b) => (a * b) >> 16);
each('pmuludq', P66, 0xf4, 'q', (a, b) => (a & 0xffffffffn) * (b & 0xffffffffn));

// Las que mezclan: `a` y `b` son 16 bytes (ya mirados de todas las formas), `r` el resultado.
const unpack = (lane, high) => (r, a, b) => {
    const n = r[lane].length / 2;
    for (let k = 0; k < n; k++) {
        r[lane][2 * k] = a[lane][k + (high ? n : 0)];
        r[lane][2 * k + 1] = b[lane][k + (high ? n : 0)];
    }
};
[['bw', 'u8', 0x60], ['wd', 'u16', 0x61], ['dq', 'u32', 0x62], ['qdq', 'q', 0x6c]].forEach(([s, lane, op]) => {
    mix(`punpckl${s}`, P66, op, lane, unpack(lane, false));
    mix(`punpckh${s}`, P66, s === 'qdq' ? 0x6d : op + 8, lane, unpack(lane, true));
});
mix('unpcklps', P0, 0x14, 'f32', unpack('u32', false)); mix('unpckhps', P0, 0x15, 'f32', unpack('u32', true));
mix('unpcklpd', P66, 0x14, 'f64', unpack('q', false)); mix('unpckhpd', P66, 0x15, 'f64', unpack('q', true));
const pack = (from, to, fit) => (r, a, b) => {
    const n = a[from].length;
    for (let k = 0; k < n; k++) { r[to][k] = fit(a[from][k]); r[to][k + n] = fit(b[from][k]); }
};
mix('packuswb', P66, 0x67, 'u8', pack('i16', 'u8', U8)); mix('packsswb', P66, 0x63, 'u8', pack('i16', 'i8', I8)); mix('packssdw', P66, 0x6b, 'u16', pack('i32', 'i16', I16));
mix('pmaddwd', P66, 0xf5, 'i32', (r, a, b) => { for (let k = 0; k < 4; k++) r.i32[k] = a.i16[2 * k] * b.i16[2 * k] + a.i16[2 * k + 1] * b.i16[2 * k + 1]; });
mix('psadbw', P66, 0xf6, 'q', (r, a, b) => { for (let h = 0; h < 2; h++) { let s = 0; for (let k = 0; k < 8; k++) s += Math.abs(a.u8[8 * h + k] - b.u8[8 * h + k]); r.q[h] = BigInt(s); } });
mix('pshufb', P66, 0x00, 'u8', (r, a, b) => { for (let k = 0; k < 16; k++) r.u8[k] = b.u8[k] & 0x80 ? 0 : a.u8[b.u8[k] & 15]; }, { map: 2 });
mix('haddps', PF2, 0x7c, 'f32', (r, a, b) => { r.f32[0] = a.f32[0] + a.f32[1]; r.f32[1] = a.f32[2] + a.f32[3]; r.f32[2] = b.f32[0] + b.f32[1]; r.f32[3] = b.f32[2] + b.f32[3]; });
const pick4 = (r, a, i) => { for (let k = 0; k < 4; k++) r.u32[k] = a.u32[(i >> (2 * k)) & 3]; };
mix('pshufd', P66, 0x70, 'u32', (r, _, b, i) => pick4(r, b, i), { unary: true, imm: true });
mix('pshuflw', PF2, 0x70, 'u16', (r, _, b, i) => { r.q[1] = b.q[1]; for (let k = 0; k < 4; k++) r.u16[k] = b.u16[(i >> (2 * k)) & 3]; }, { unary: true, imm: true });
mix('pshufhw', PF3, 0x70, 'u16', (r, _, b, i) => { r.q[0] = b.q[0]; for (let k = 0; k < 4; k++) r.u16[4 + k] = b.u16[4 + ((i >> (2 * k)) & 3)]; }, { unary: true, imm: true });
mix('shufps', P0, 0xc6, 'f32', (r, a, b, i) => { r.u32[0] = a.u32[i & 3]; r.u32[1] = a.u32[(i >> 2) & 3]; r.u32[2] = b.u32[(i >> 4) & 3]; r.u32[3] = b.u32[(i >> 6) & 3]; }, { imm: true });
mix('shufpd', P66, 0xc6, 'f64', (r, a, b, i) => { r.q[0] = a.q[i & 1]; r.q[1] = b.q[(i >> 1) & 1]; }, { imm: true });

// Correr bits: la cantidad va escrita (grupo) o en otro XMM.
for (const [name, lane, op, group, bits, fn] of [
    ['psrlw', 'u16', 0x71, 2, 16, (v, n) => v >>> n], ['psraw', 'i16', 0x71, 4, 16, (v, n) => v >> n], ['psllw', 'u16', 0x71, 6, 16, (v, n) => v << n],
    ['psrld', 'u32', 0x72, 2, 32, (v, n) => v >>> n], ['psrad', 'i32', 0x72, 4, 32, (v, n) => v >> n], ['pslld', 'u32', 0x72, 6, 32, (v, n) => v << n],
    ['psrlq', 'q', 0x73, 2, 64, (v, n) => v >> BigInt(n)], ['psllq', 'q', 0x73, 6, 64, (v, n) => u64(v << BigInt(n))],
]) {
    const by = { psrlw: 0xd1, psraw: 0xe1, psllw: 0xf1, psrld: 0xd2, psrad: 0xe2, pslld: 0xf2, psrlq: 0xd3, psllq: 0xf3 }[name];
    const arithmetic = name[2] === 'r' && name[3] === 'a';
    const shift = (r, a, n) => a[lane].forEach((v, k) => { r[lane][k] = n >= bits ? (arithmetic ? fn(v, bits - 1) : lane === 'q' ? 0n : 0) : fn(v, n); });
    const o = mix(name, P66, by, lane, (r, a, _, __, c) => shift(r, a, c > 255n ? 255 : Number(c)), { count: true });
    o.byImm = add(`${name} imm`, { kind: 'shift', p: P66, op, group, lane, fn: shift });
}
const slide = (name, group, by) => { const o = add(`${name} imm`, { kind: 'shift', p: P66, op: 0x73, group, lane: 'u8', fn: (r, a, n) => { for (let k = 0; k < 16; k++) { const from = k + by * n; r.u8[k] = n < 16 && from >= 0 && from < 16 ? a.u8[from] : 0; } } }); OPS.set(name, { name, kind: 'slide', byImm: o }); };
slide('psrldq', 3, 1); slide('pslldq', 7, -1);

// Comparar, convertir y pasar a los registros de siempre.
for (const [name, p, op, lane] of [['ucomiss', P0, 0x2e, 'f32'], ['comiss', P0, 0x2f, 'f32'], ['ucomisd', P66, 0x2e, 'f64'], ['comisd', P66, 0x2f, 'f64']]) add(name, { kind: 'compare', p, op, lane, scalar: true });
add('cvtsi2ss', { kind: 'fromInt', p: PF3, op: 0x2a, lane: 'f32' }); add('cvtsi2sd', { kind: 'fromInt', p: PF2, op: 0x2a, lane: 'f64' });
add('cvttss2si', { kind: 'toInt', p: PF3, op: 0x2c, lane: 'f32', trunc: true }); add('cvttsd2si', { kind: 'toInt', p: PF2, op: 0x2c, lane: 'f64', trunc: true });
add('cvtss2si', { kind: 'toInt', p: PF3, op: 0x2d, lane: 'f32' }); add('cvtsd2si', { kind: 'toInt', p: PF2, op: 0x2d, lane: 'f64' });
add('cvtss2sd', { kind: 'resize', p: PF3, op: 0x5a, from: 'f32', lane: 'f64', scalar: true }); add('cvtsd2ss', { kind: 'resize', p: PF2, op: 0x5a, from: 'f64', lane: 'f32', scalar: true });
const near = (v) => { const f = Math.floor(v); const d = v - f; return d > 0.5 || (d === 0.5 && f % 2 !== 0) ? f + 1 : f; };
const toInt32 = (v, trunc) => { const n = trunc ? Math.trunc(v) : near(v); return Number.isFinite(v) && n >= -2147483648 && n <= 2147483647 ? n : -2147483648; };
mix('cvtdq2ps', P0, 0x5b, 'f32', (r, _, b) => { for (let k = 0; k < 4; k++) r.f32[k] = b.i32[k]; }, { unary: true });
mix('cvtps2dq', P66, 0x5b, 'i32', (r, _, b) => { for (let k = 0; k < 4; k++) r.i32[k] = toInt32(b.f32[k], false); }, { unary: true });
mix('cvttps2dq', PF3, 0x5b, 'i32', (r, _, b) => { for (let k = 0; k < 4; k++) r.i32[k] = toInt32(b.f32[k], true); }, { unary: true });
add('pmovmskb', { kind: 'mask', p: P66, op: 0xd7, lane: 'i8' }); add('movmskps', { kind: 'mask', p: P0, op: 0x50, lane: 'i32' });
add('movd', { kind: 'gpr', p: P66, op: 0x6e, store: 0x7e, lane: 'u32' });
DECODE.set(keyOf(1, PF3, 0x7e), { name: 'movq', kind: 'low', p: PF3, op: 0x7e, lane: 'q' });
DECODE.set(keyOf(1, P66, 0xd6), { name: 'movq', kind: 'low', p: P66, op: 0xd6, lane: 'q', storing: true });
OPS.set('movq', { name: 'movq', kind: 'gpr', lane: 'q' });
add('vpbroadcastb', { kind: 'spread', p: P66, map: 2, op: 0x78, lane: 'u8', only: 'avx' }); add('vpbroadcastd', { kind: 'spread', p: P66, map: 2, op: 0x58, lane: 'u32', only: 'avx' });
add('vbroadcastss', { kind: 'spread', p: P66, map: 2, op: 0x18, lane: 'f32', only: 'avx' });
add('vextracti128', { kind: 'half', p: P66, map: 3, op: 0x39, lane: null, only: 'avx' });

// Las que no llevan operandos.
const PLAIN = { lfence: [0x0f, 0xae, 0xe8], mfence: [0x0f, 0xae, 0xf0], sfence: [0x0f, 0xae, 0xf8], xgetbv: [0x0f, 0x01, 0xd0], vzeroupper: [0xc5, 0xf8, 0x77], vzeroall: [0xc5, 0xfc, 0x77] };

// ── El x87, la pila vieja ────────────────────────────────────────────────────────────────────────────────

const X87 = { fsqrt: [0xd9, 0xfa], fabs: [0xd9, 0xe1], fchs: [0xd9, 0xe0], fld1: [0xd9, 0xe8], fldpi: [0xd9, 0xeb], fldz: [0xd9, 0xee], fsin: [0xd9, 0xfe], fcos: [0xd9, 0xff], frndint: [0xd9, 0xfc], finit: [0x9b, 0xdb, 0xe3], fninit: [0xdb, 0xe3], fwait: [0x9b], wait: [0x9b] };
const X87_MEM = { fld: { 4: [0xd9, 0], 8: [0xdd, 0], 10: [0xdb, 5] }, fst: { 4: [0xd9, 2], 8: [0xdd, 2] }, fstp: { 4: [0xd9, 3], 8: [0xdd, 3], 10: [0xdb, 7] }, fild: { 2: [0xdf, 0], 4: [0xdb, 0], 8: [0xdf, 5] }, fist: { 2: [0xdf, 2], 4: [0xdb, 2] }, fistp: { 2: [0xdf, 3], 4: [0xdb, 3], 8: [0xdf, 7] } };
const X87_ALU = { fadd: 0, fmul: 1, fsub: 4, fsubr: 5, fdiv: 6, fdivr: 7 };
const swapped = (k) => (k >= 4 ? k ^ 1 : k); // con el destino en ST(i), sub y div tienen los códigos cruzados

function encodeX87(m, ops, ins, err, need) {
    const st = (o) => o?.kind === 'reg' && o.r.cls === 'st';
    if (m in X87) { need(0); return X87[m]; }
    if (m in X87_MEM && ops[0]?.kind === 'mem') {
        need(1);
        const size = ops[0].size;
        if (!size) throw err('no-size', 'operand size not specified.');
        const f = X87_MEM[m][size];
        if (!f) throw err('invalid-size', 'invalid operand size.', { why: 'x87' });
        return ins(4, [f[0]], f[1], ops[0], [], { w: false });
    }
    if ((m === 'fld' || m === 'fst' || m === 'fstp') && st(ops[0])) {
        need(1);
        return [m === 'fld' ? 0xd9 : 0xdd, { fld: 0xc0, fst: 0xd0, fstp: 0xd8 }[m] + ops[0].r.n];
    }
    if (m === 'fxch') return [0xd9, 0xc8 + (ops.length ? ops[0].r?.n ?? 1 : 1)];
    if (m === 'fcomi' || m === 'fcomip' || m === 'fucomip') {
        if (ops.length > 1 || (ops.length && !st(ops[0]))) throw err();
        const n = ops.length ? ops[0].r.n : 1;
        return m === 'fcomi' ? [0xdb, 0xf0 + n] : [0xdf, (m === 'fcomip' ? 0xf0 : 0xe8) + n];
    }
    if (m in X87_ALU) {
        const k = X87_ALU[m];
        if (ops.length === 1 && ops[0].kind === 'mem') {
            if (!ops[0].size) throw err('no-size', 'operand size not specified.');
            if (ops[0].size !== 4 && ops[0].size !== 8) throw err('invalid-size', 'invalid operand size.', { why: 'x87' });
            return ins(4, [ops[0].size === 4 ? 0xd8 : 0xdc], k, ops[0], [], { w: false });
        }
        need(2);
        if (!st(ops[0]) || !st(ops[1])) throw err();
        if (ops[0].r.n === 0) return [0xd8, 0xc0 + 8 * k + ops[1].r.n];
        if (ops[1].r.n === 0) return [0xdc, 0xc0 + 8 * swapped(k) + ops[0].r.n];
        throw err();
    }
    if (m.endsWith('p') && m.slice(0, -1) in X87_ALU) {
        const k = swapped(X87_ALU[m.slice(0, -1)]);
        if (!ops.length) return [0xde, 0xc1 + 8 * k];
        if (!st(ops[0]) || (ops[1] && !(st(ops[1]) && ops[1].r.n === 0)) || ops.length > 2) throw err();
        return [0xde, 0xc0 + 8 * k + ops[0].r.n];
    }
    return null;
}

// ── Escribir una orden ───────────────────────────────────────────────────────────────────────────────────

const laneSize = { u8: 1, i8: 1, u16: 2, i16: 2, u32: 4, i32: 4, f32: 4, f64: 8, q: 8 };

/** Los bytes de una orden SIMD o del x87, o null si no es una de ellas. `ins` y `err` son los de encode64. */
export function encodeSimd(m, ops, { ins, err, need }) {
    const n = ops.length;
    if (m in PLAIN) { need(0); return PLAIN[m]; }
    if (m[0] === 'f' || m === 'wait') return encodeX87(m, ops, ins, err, need);
    if (m === 'movsd' && !n) return null; // la de cadenas
    const vex = m[0] === 'v';
    const o = OPS.get(m) ?? (vex ? OPS.get(m.slice(1)) : null);
    if (!o || m.includes(' ') || (o.only && !vex)) return null;
    const isX = (x) => x?.kind === 'reg' && (x.r.cls === 'xmm' || (vex && x.r.cls === 'ymm'));
    const gpr = (x) => x?.kind === 'reg' && x.r.cls === 'gpr';
    const isMem = (x) => x?.kind === 'mem';
    // El tamaño de una memoria: el de la etiqueta, el que se escribió, o el que pide la orden si no se dijo ninguno.
    const fits = (x, size) => { if (isMem(x) && x.size && x.size !== size) throw err(o.kind === 'move' && !vex ? 'invalid-size' : 'sizes', o.kind === 'move' && !vex ? 'invalid operand size.' : 'operand sizes do not match.', { why: 'simd', size }); };
    const widthOf = (...list) => {
        const w = list.filter((x) => x?.kind === 'reg').map((x) => x.r.size);
        if (w.some((s) => s !== w[0])) throw err('sizes', 'operand sizes do not match.', { why: 'xmm-ymm' });
        return w[0];
    };
    const put = (e, reg, rm, imm = [], { L = false, v = null, w = false, op = e.op, p = e.p, map = e.map ?? 1 } = {}) => (vex
        ? ins(4, [op], reg, rm, imm, { w, vex: { p, map, L, v: v ? v.r.n : 0 } })
        : ins(4, [0x0f, ...(map === 2 ? [0x38] : map === 3 ? [0x3a] : []), op], reg, rm, imm, { w, prefix: p }));
    const imm8 = (x) => {
        if (x?.kind !== 'imm') throw err();
        if (!x.unknown && (x.v < -128n || x.v > 255n)) throw err('value', 'value out of range.');
        return le(x.v, 1);
    };
    const [a, b, c, d] = ops;

    if (o.kind === 'move') {
        const scalar = o.size < 16;
        if (scalar && vex && n === 3) {
            if (!ops.every((x) => isX(x) && x.r.size === 16)) throw err();
            return put(o, a.r, c, [], { v: b });
        }
        need(2);
        const size = scalar ? o.size : isX(a) ? a.r.size : b?.r?.size ?? 16;
        if (isX(a) && isX(b)) {
            if (scalar && vex) throw err('invalid-operand', 'missing argument.');
            const L = widthOf(a, b) === 32;
            return put(o, a.r, b, [], { L });
        }
        const [reg, mem, store] = isX(a) ? [a, b, false] : [b, a, true];
        if (!isX(reg) || !isMem(mem)) throw err();
        if (scalar && reg.r.size === 32) throw err('invalid-size', 'invalid operand size.');
        fits(mem, size);
        return put(o, reg.r, mem, [], { L: reg.r.size === 32, op: store ? o.store : o.op });
    }
    if (o.kind === 'gpr') {
        need(2);
        const whole = m.endsWith('q');
        const size = whole ? 8 : 4;
        const x = [a, b].filter((r) => isX(r));
        if (!x.length || x.some((r) => r.r.size !== 16)) throw err();
        if (whole && (x.length === 2 || isMem(a) || isMem(b))) {
            const mem = isMem(a) ? a : b;
            fits(mem, 8);
            return isMem(a) ? put({ p: P66, op: 0xd6 }, b.r, a) : put({ p: PF3, op: 0x7e }, a.r, b);
        }
        const other = isX(a) ? b : a;
        if (x.length === 2 || (!gpr(other) && !isMem(other))) throw err();
        if ((gpr(other) ? other.r.size : other.size || size) !== size) throw err('invalid-size', 'invalid operand size.', { why: 'movd', word: m });
        return put({ p: P66, op: isX(a) ? 0x6e : 0x7e }, x[0].r, other, [], { w: whole });
    }
    if (o.kind === 'compare') {
        need(2);
        if (!isX(a) || a.r.size !== 16 || (!isX(b) && !isMem(b)) || b.r?.size === 32) throw err();
        fits(b, laneSize[o.lane]);
        return put(o, a.r, b);
    }
    if (o.kind === 'fromInt') {
        need(vex ? 3 : 2);
        const from = vex ? c : b;
        if (!isX(a) || a.r.size !== 16 || (vex && !isX(b)) || (!gpr(from) && !isMem(from))) throw err();
        const size = gpr(from) ? from.r.size : from.size;
        if (!size) throw err('no-size', 'operand size not specified.');
        if (size !== 4 && size !== 8) throw err('invalid-size', 'invalid operand size.');
        return put(o, a.r, from, [], { w: size === 8, v: vex ? b : null });
    }
    if (o.kind === 'toInt') {
        need(2);
        if (!gpr(a) || a.r.size < 4 || (!isX(b) && !isMem(b)) || b.r?.size === 32) throw err();
        fits(b, laneSize[o.lane]);
        return put(o, a.r, b, [], { w: a.r.size === 8 });
    }
    if (o.kind === 'mask') {
        need(2);
        if (!gpr(a) || a.r.size < 4 || !isX(b)) throw err();
        return put(o, a.r, b, [], { L: b.r.size === 32 });
    }
    if (o.kind === 'spread') {
        need(2);
        if (!isX(a) || (!isX(b) && !isMem(b)) || b.r?.size === 32) throw err();
        fits(b, laneSize[o.lane]);
        return put(o, a.r, b, [], { L: a.r.size === 32 });
    }
    if (o.kind === 'half') {
        need(3);
        if (!isX(b) || b.r.size !== 32 || (!isMem(a) && !(isX(a) && a.r.size === 16))) throw err();
        fits(a, 16);
        return put(o, b.r, a, imm8(c), { L: true });
    }
    // lanes, mix, shift y slide: destino, (fuente,) fuente y a veces un número
    const three = vex && !o.unary;
    const srcs = three ? [b, c, d] : [a, b, c];
    if (!isX(a) || (three && !isX(b))) throw err();
    const width = o.scalar ? 16 : a.r.size;
    if (o.scalar && a.r.size !== 16) throw err('invalid-size', 'invalid operand size.');
    if (three) widthOf(a, b);
    if (o.byImm && srcs[1]?.kind === 'imm') {
        need(three ? 3 : 2);
        return put(o.byImm, o.byImm.group, srcs[0], imm8(srcs[1]), { L: width === 32, v: vex ? a : null });
    }
    if (o.kind === 'slide') throw err();
    need((three ? 3 : 2) + (o.imm ? 1 : 0));
    const s = srcs[1];
    if (!isX(s) && !isMem(s)) throw err();
    const size = o.scalar || o.kind === 'resize' ? laneSize[o.from ?? o.lane] : o.count ? 16 : width;
    if (isX(s) && s.r.size !== (o.scalar || o.count ? 16 : width)) throw err('sizes', 'operand sizes do not match.', { why: 'xmm-ymm' });
    fits(s, size);
    return put(o, a.r, s, o.imm ? imm8(srcs[2]) : [], { L: width === 32, v: three ? b : null });
}

/** ¿Es una orden de estas? (para el mensaje de una de 32 bits o mal escrita) */
const own = Object.hasOwn;
export const isSimd = (m) => own(PLAIN, m) || own(X87, m) || own(X87_MEM, m) || own(X87_ALU, m) || (m.endsWith('p') && own(X87_ALU, m.slice(0, -1))) || ['fxch', 'fcomi', 'fcomip', 'fucomip'].includes(m)
    || (OPS.has(m) && !m.includes(' ')) || (m[0] === 'v' && OPS.has(m.slice(1)));

// ── Ejecutarla ───────────────────────────────────────────────────────────────────────────────────────────

const scratch = () => { const b = new ArrayBuffer(32); return { all: lanes(b), half: [0, 16].map((at) => { const v = {}; for (const [k, C] of Object.entries({ u8: Uint8Array, i8: Int8Array, u16: Uint16Array, i16: Int16Array, u32: Uint32Array, i32: Int32Array, f32: Float32Array, f64: Float64Array, q: BigUint64Array })) v[k] = new C(b, at, 16 / C.BYTES_PER_ELEMENT); return v; }) }; };
const A = scratch(), B = scratch(), R = scratch();

/** Lo que la CPU de 64 bits suma con esta fase: los XMM, los YMM y la pila del x87. */
export const Simd = (Base) => class extends Base {
    initSimd(copy = null) {
        this.x = lanes(copy ? copy.x.u8.slice().buffer : new ArrayBuffer(512));
        this.xSeen = copy ? structuredClone(copy.xSeen) : {}; // qué XMM usó el programa y de qué es cada casillero (para el tablero)
        this.reals = new Set(copy?.reals); // dónde guardó números con coma (para mostrar así esas variables)
        this.st = copy ? [...copy.st] : []; // la pila del x87: st[0] es ST0
    }

    /** Trae `size` bytes de la memoria o de un registro a un casillero de trabajo. */
    loadX(to, size, aligned) {
        if (this.ea < 0) { to.all.u8.set(this.x.u8.subarray(this.rm * 32, this.rm * 32 + size)); return; }
        if (aligned && this.ea % 16) throw new Fault('SIGSEGV', 'simd-align', this.ea);
        if (size < 8) { to.all.u32[0] = this.mem.read(this.ea, size); return; }
        for (let k = 0; k < size; k += 8) to.all.q[k / 8] = this.mem.read(this.ea + k, 8);
    }

    storeX(from, size, aligned = false) {
        if (this.ea < 0) { this.x.u8.set(from.subarray(0, size), this.rm * 32); return; }
        if (aligned && this.ea % 16) throw new Fault('SIGSEGV', 'simd-align', this.ea);
        const v = new DataView(from.buffer, from.byteOffset);
        if (size < 8) { this.mem.write(this.ea, size, size === 4 ? v.getUint32(0, true) : size === 2 ? v.getUint16(0, true) : v.getUint8(0)); return; }
        for (let k = 0; k < size; k += 8) this.mem.write(this.ea + k, 8, v.getBigUint64(k, true));
    }

    /** Deja el resultado en un XMM (en AVX, lo de arriba queda en 0) y anota cómo mostrarlo. */
    setX(n, bytes, width, vex, lane, scalar = false) {
        this.x.u8.set(bytes.subarray(0, width), n * 32);
        if (vex && width < 32) this.x.u8.fill(0, n * 32 + width, n * 32 + 32);
        this.seen(n, lane, scalar, vex ? width === 32 : undefined);
    }

    seen(n, lane, scalar = false, wide = this.xSeen[n]?.wide ?? false) {
        const before = this.xSeen[n];
        this.xSeen[n] = { lane: lane === undefined || lane === null ? before?.lane ?? 'u8' : lane === 'i8' ? 'u8' : lane === 'i16' ? 'u16' : lane, scalar, wide };
    }

    /** Una orden de la tabla. `v` y `L` vienen del prefijo VEX (v = null en las de siempre). */
    simd(map, op, vexInfo = null) {
        const vex = vexInfo !== null;
        const p = vex ? vexInfo.p : this.rep || (this.op66 ? P66 : 0);
        const key = keyOf(map, p, op);
        let o = DECODE.get(key);
        if (!o && op >= 0x71 && op <= 0x73) o = DECODE.get(key | (((this.mem.read8(this.eip) >> 3) & 7) + 1) << 20);
        if (!o || (o.only === 'avx' && !vex)) return false;
        const width = vex && vexInfo.L ? 32 : 16;
        this.modrm(o.imm || o.kind === 'shift' || o.kind === 'half' ? 1 : 0);
        const d = this.reg;
        const x = this.x;
        const first = vex ? vexInfo.v : d; // la primera fuente: el destino mismo, salvo en AVX
        const strict = !vex && o.kind !== 'move';
        switch (o.kind) {
            case 'move': {
                const size = o.size === 16 ? width : o.size;
                if (o.storing) {
                    const from = x.u8.subarray(d * 32, d * 32 + size);
                    this.storeX(from.slice(), size, o.aligned);
                    if (this.ea >= 0 && this.reals.size < 4096) this.reals[o.lane === 'f32' || o.lane === 'f64' ? 'add' : 'delete'](this.ea);
                    if (this.ea < 0) { if (vex) x.u8.fill(0, this.rm * 32 + size, this.rm * 32 + 32); this.seen(this.rm, o.lane, false, vex ? size === 32 : undefined); }
                    return true;
                }
                this.loadX(A, size, o.aligned);
                const lane = o.lane ?? (this.ea < 0 ? this.xSeen[this.rm]?.lane : null) ?? 'u8';
                if (o.size < 16) {
                    // De la memoria, lo de arriba queda en 0; de otro XMM, solo cambia lo de abajo.
                    if (this.ea >= 0) A.all.u8.fill(0, size, 16);
                    else A.all.u8.set(x.u8.subarray((vex ? first : d) * 32 + size, (vex ? first : d) * 32 + 16), size);
                    this.setX(d, A.all.u8, 16, vex, lane, true);
                } else this.setX(d, A.all.u8, width, vex, lane);
                return true;
            }
            case 'low':
                if (o.storing) this.storeX(this.lowQ(d), this.ea < 0 ? 16 : 8);
                else { this.loadX(A, 8, false); A.all.u8.fill(0, 8, 16); this.setX(d, A.all.u8, 16, vex, 'q', true); }
                return true;
            case 'gpr': {
                const wide = vex ? vexInfo.W : this.rex & 8;
                const size = wide ? 8 : 4;
                if (o.storing) this.writeRM(size, wide ? x.q[d * 4] : x.u32[d * 8]);
                else { A.all.u8.fill(0); A.all.q[0] = BigInt(this.readRM(size)); this.setX(d, A.all.u8, 16, vex, wide ? 'q' : 'u32', true); }
                return true;
            }
            case 'compare': {
                this.loadX(B, laneSize[o.lane], false);
                const a = o.lane === 'f32' ? x.f32[d * 8] : x.f64[d * 4];
                const b = B.all[o.lane][0];
                this.compareFlags(a, b);
                return true;
            }
            case 'fromInt': {
                const wide = vex ? vexInfo.W : this.rex & 8;
                const v = wide ? Number(s64(this.readRM(8))) : this.readRM(4) | 0;
                A.all.u8.set(x.u8.subarray(first * 32, first * 32 + 16));
                A.all[o.lane][0] = v;
                this.setX(d, A.all.u8, 16, vex, o.lane, true);
                return true;
            }
            case 'toInt': {
                const wide = vex ? vexInfo.W : this.rex & 8;
                this.loadX(B, laneSize[o.lane], false);
                const v = B.all[o.lane][0];
                if (!wide) this.set(d, 4, toInt32(v, o.trunc) >>> 0);
                else { const n = Number.isFinite(v) ? BigInt(o.trunc ? Math.trunc(v) : near(v)) : SIGN64; this.q[d] = u64(s64(n) === n ? n : SIGN64); }
                return true;
            }
            case 'resize': {
                this.loadX(B, laneSize[o.from], false);
                const v = B.all[o.from][0];
                A.all.u8.set(x.u8.subarray(first * 32, first * 32 + 16));
                A.all[o.lane][0] = v;
                this.setX(d, A.all.u8, 16, vex, o.lane, true);
                return true;
            }
            case 'mask': {
                const view = x[o.lane];
                const size = laneSize[o.lane];
                let r = 0;
                for (let k = 0; k < width / size; k++) if (view[(this.rm * 32) / size + k] < 0) r |= 1 << k;
                this.set(d, 4, r >>> 0);
                return true;
            }
            case 'spread': {
                this.loadX(B, laneSize[o.lane], false);
                R.all[o.lane].fill(B.all[o.lane][0]);
                this.setX(d, R.all.u8, width, true, o.lane);
                return true;
            }
            case 'half': {
                const from = d * 32 + (this.fetch8() & 1) * 16;
                this.storeX(x.u8.slice(from, from + 16), 16);
                if (this.ea < 0) { x.u8.fill(0, this.rm * 32 + 16, this.rm * 32 + 32); this.seen(this.rm, this.xSeen[d]?.lane, false, false); }
                return true;
            }
            case 'shift': {
                const n = this.fetch8();
                A.all.u8.set(x.u8.subarray(this.rm * 32, this.rm * 32 + 32));
                for (let h = 0; h < width / 16; h++) o.fn(R.half[h], A.half[h], n);
                this.setX(vex ? vexInfo.v : this.rm, R.all.u8, width, vex, o.lane);
                return true;
            }
            case 'mix': {
                this.loadX(B, o.count ? 16 : width, strict);
                const i = o.imm ? this.fetch8() : 0;
                const count = o.count ? B.all.q[0] : 0n;
                A.all.u8.set(x.u8.subarray(first * 32, first * 32 + 32));
                for (let h = 0; h < width / 16; h++) o.fn(R.half[h], A.half[h], B.half[h], i, count);
                this.setX(d, R.all.u8, width, vex, o.lane);
                return true;
            }
            case 'lanes': {
                const size = laneSize[o.lane];
                this.loadX(B, o.scalar ? size : width, strict && !o.scalar);
                const view = x[o.lane];
                const at = (first * 32) / size;
                const r = R.all[o.lane];
                const b = B.all[o.lane];
                const count = o.scalar ? 1 : width / size;
                for (let k = 0; k < count; k++) r[k] = o.fn(view[at + k], b[k]);
                if (o.lane === 'f32' || o.lane === 'f64') this.fixNaN(R.all, x, B.all, o, at, count);
                if (o.scalar) R.all.u8.set(x.u8.subarray(first * 32 + size, first * 32 + 16), size);
                this.setX(d, R.all.u8, width, vex, o.shows === undefined ? o.lane : o.shows, !!o.scalar);
                return true;
            }
        }
        return false;
    }

    /** Lo que no es un número (0/0, raíz de -1) queda con los mismos bytes que en la CPU: el «-nan» de printf. */
    fixNaN(r, x, b, o, at, count) {
        if (o.name.startsWith('min') || o.name.startsWith('max')) {
            for (let k = 0; k < count; k++) if (Number.isNaN(r[o.lane][k])) this.copyLane(r, b, o.lane, k, k, false);
            return;
        }
        for (let k = 0; k < count; k++) {
            if (!Number.isNaN(r[o.lane][k])) continue;
            const first = !o.name.startsWith('sqrt') && Number.isNaN(x[o.lane][at + k]);
            if (first) this.copyLane(r, x, o.lane, k, at + k, true);
            else if (Number.isNaN(b[o.lane][k])) this.copyLane(r, b, o.lane, k, k, true);
            else if (o.lane === 'f32') r.u32[k] = 0xffc00000;
            else r.q[k] = 0xfff8000000000000n;
        }
    }

    copyLane(r, from, lane, k, at, quiet) {
        if (lane === 'f32') r.u32[k] = from.u32[at] | (quiet ? 0x400000 : 0);
        else r.q[k] = from.q[at] | (quiet ? 0x8000000000000n : 0n);
    }

    lowQ(n) {
        const out = new Uint8Array(16);
        out.set(this.x.u8.subarray(n * 32, n * 32 + 8));
        return out;
    }

    /** comiss y compañía: como cmp sin signo. Con algo que no es un número, las tres quedan prendidas. */
    compareFlags(a, b) {
        const lost = Number.isNaN(a) || Number.isNaN(b);
        this.zf = lost || a === b ? 1 : 0;
        this.pf = lost ? 1 : 0;
        this.cf = lost || a < b ? 1 : 0;
        this.of = this.sf = this.af = 0;
    }

    /** El prefijo VEX (C5 de dos bytes, C4 de tres): lleva adentro lo que antes eran 66, F2, F3 y REX. */
    vex(three) {
        const b1 = this.fetch8();
        let map = 1;
        let last = b1;
        let rex = b1 & 0x80 ? 0 : 4;
        if (three) {
            map = b1 & 31;
            rex |= (b1 & 0x40 ? 0 : 2) | (b1 & 0x20 ? 0 : 1);
            last = this.fetch8();
        }
        const W = three && last & 0x80 ? 1 : 0;
        this.rex = rex | (W ? 8 : 0);
        const info = { v: (~last >> 3) & 15, L: (last >> 2) & 1, W, p: [0, P66, PF3, PF2][last & 3] };
        const op = this.fetch8();
        if (map === 1 && op === 0x77) { // vzeroupper y vzeroall
            for (let n = 0; n < 16; n++) this.x.u8.fill(0, n * 32 + (info.L ? 0 : 16), n * 32 + 32);
            for (const s of Object.values(this.xSeen)) if (s && typeof s === 'object') s.wide = false;
            return;
        }
        if (!this.simd(map, op, info)) throw new Fault('SIGILL', 'illegal', this.start, 'una orden AVX que el tablero todavía no tiene');
    }

    // ── x87 ──────────────────────────────────────────────────────────────────────────────────────────────

    pushSt(v) {
        if (this.st.length === 8) { this.st.pop(); v = NaN; } // la pila llena: la CPU deja «no es un número»
        this.st.unshift(v);
    }

    popSt() {
        return this.st.length ? this.st.shift() : NaN;
    }

    x87(op) {
        const st = this.st;
        const top = (k) => st[k] ?? NaN;
        const cross = (k) => (k >= 4 ? k ^ 1 : k);
        const math = (k, a, b) => [a + b, a * b, 0, 0, a - b, b - a, a / b, b / a][k];
        this.xSeen.st = true;
        this.modrm();
        const k = this.reg & 7;
        const i = this.rm & 7;
        if (this.ea >= 0) {
            const at = this.ea;
            const real = (size) => { if (size === 4) B.all.u32[0] = this.mem.read(at, 4); else B.all.q[0] = this.mem.read(at, 8); return B.all[size === 4 ? 'f32' : 'f64'][0]; };
            const save = (size, v) => { A.all[size === 4 ? 'f32' : 'f64'][0] = v; if (size === 4) this.mem.write(at, 4, A.all.u32[0]); else this.mem.write(at, 8, A.all.q[0]); };
            const saveInt = (size) => {
                const n = near(top(0));
                const lim = 2 ** (size * 8 - 1);
                const v = Number.isFinite(n) && n >= -lim && n < lim ? BigInt(n) : -(1n << BigInt(size * 8 - 1));
                this.mem.write(at, size, size === 8 ? u64(v) : Number(BigInt.asUintN(size * 8, v)));
            };
            const store = (fn, pop) => { fn(); if (pop) this.popSt(); };
            if ((op === 0xd8 || op === 0xdc) && k !== 2 && k !== 3) { st[0] = math(k, top(0), real(op === 0xd8 ? 4 : 8)); return; }
            if (op === 0xd9 || op === 0xdd) {
                const size = op === 0xd9 ? 4 : 8;
                if (k === 0) return this.pushSt(real(size));
                if (k === 2 || k === 3) return store(() => save(size, top(0)), k === 3);
            }
            if (op === 0xdb) {
                if (k === 0) return this.pushSt(this.mem.read(at, 4) | 0);
                if (k === 2 || k === 3) return store(() => saveInt(4), k === 3);
                if (k === 5) return this.pushSt(this.readTen(at));
                if (k === 7) return store(() => this.writeTen(at, top(0)), true);
            }
            if (op === 0xdf) {
                if (k === 0) return this.pushSt((this.mem.read(at, 2) << 16) >> 16);
                if (k === 2 || k === 3) return store(() => saveInt(2), k === 3);
                if (k === 5) return this.pushSt(Number(s64(this.mem.read(at, 8))));
                if (k === 7) return store(() => saveInt(8), true);
            }
        } else {
            if (op === 0xd8 && k !== 2 && k !== 3) { st[0] = math(k, top(0), top(i)); return; }
            if ((op === 0xdc || op === 0xde) && k !== 2 && k !== 3) { st[i] = math(cross(k), top(i), top(0)); if (op === 0xde) this.popSt(); return; }
            if (op === 0xd9) {
                if (k === 0) return this.pushSt(top(i));
                if (k === 1) { [st[0], st[i]] = [top(i), top(0)]; return; }
                const one = { 0xe0: (v) => -v, 0xe1: Math.abs, 0xfa: Math.sqrt, 0xfe: Math.sin, 0xff: Math.cos, 0xfc: near }[0xc0 | (k << 3) | i];
                if (one) { st[0] = one(top(0)); return; }
                const constant = { 0xe8: 1, 0xeb: Math.PI, 0xee: 0 }[0xc0 | (k << 3) | i];
                if (constant !== undefined) return this.pushSt(constant);
            }
            if (op === 0xdb && k === 4 && i === 3) { this.st = []; return; } // finit
            if (op === 0xdb && k === 6) return this.compareFlags(top(0), top(i));
            if (op === 0xdd && (k === 2 || k === 3)) { st[i] = top(0); if (k === 3) this.popSt(); return; }
            if (op === 0xdf && (k === 6 || k === 5)) { this.compareFlags(top(0), top(i)); this.popSt(); return; }
        }
        throw new Fault('SIGILL', 'illegal', this.start, 'una orden del x87 que el tablero no tiene');
    }

    /** Un número de 80 bits (dt): acá se guarda como double, que alcanza para 15 cifras. */
    readTen(at) {
        const m = this.mem.read(at, 8);
        const e = this.mem.read(at + 8, 2);
        const v = m === 0n ? 0 : (e & 0x7fff) === 0x7fff ? (m === SIGN64 ? Infinity : NaN) : Number(m) * 2 ** ((e & 0x7fff) - 16383 - 63);
        return e & 0x8000 ? -v : v;
    }

    writeTen(at, v) {
        const [m, e] = tenBytes(v);
        this.mem.write(at, 8, m);
        this.mem.write(at + 8, 2, e);
    }
};

/** Un double en el formato de 80 bits: la mantisa (con su 1 a la vista) y el exponente con el signo. */
export function tenBytes(v) {
    A.all.f64[0] = v;
    const bits = A.all.q[0];
    const sign = bits >> 63n ? 0x8000 : 0;
    let e = Number((bits >> 52n) & 0x7ffn);
    let m = bits & 0xfffffffffffffn;
    if (e === 0 && m === 0n) return [0n, sign];
    if (e === 0x7ff) return [SIGN64 | (m << 11n), sign | 0x7fff];
    if (e === 0) { e = 1; while (!(m >> 52n)) { m <<= 1n; e--; } } else m |= 1n << 52n;
    return [m << 11n, sign | (e - 1023 + 16383)];
}

// ── Números con coma en el código (dd 9.8) ───────────────────────────────────────────────────────────────

/** Los bytes de un número con coma del tamaño que pide el dato: 2, 4, 8 o 10. */
export function floatBytes(v, size) {
    if (size === 4) { A.all.f32[0] = v; return [...A.all.u8.subarray(0, 4)]; }
    if (size === 8) { A.all.f64[0] = v; return [...A.all.u8.subarray(0, 8)]; }
    if (size === 10) { const [m, e] = tenBytes(v); return [...le(m, 8), ...le(BigInt(e), 2)]; }
    throw new AsmError('invalid-arg', 'invalid argument.', { why: 'float-size' });
}
