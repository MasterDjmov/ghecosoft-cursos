// El codificador de órdenes x86 de 32 bits (D139) y, desde la fase 8, de 16 (el modo real en que arranca la PC): elige la misma codificación que fasm (la forma corta del
// acumulador, el inmediato de 8 bits con signo, el salto corto cuando alcanza…), para que los bytes que ve el
// alumno en el tablero sean los mismos que arma fasm en su compu.

import { isSimd } from './simd.js';
import { AsmError, REGS, SIZES, tokenize, evaluate, Lin } from './expr.js';

export const ALU = { add: 0, or: 1, adc: 2, sbb: 3, and: 4, sub: 5, xor: 6, cmp: 7 };
export const SHIFT = { rol: 0, ror: 1, rcl: 2, rcr: 3, shl: 4, sal: 4, shr: 5, sar: 7 };
export const GROUP3 = { not: 2, neg: 3, mul: 4, div: 6, idiv: 7 };
export const CONDITIONS = {
    o: 0, no: 1, b: 2, c: 2, nae: 2, ae: 3, nb: 3, nc: 3, e: 4, z: 4, ne: 5, nz: 5, be: 6, na: 6, a: 7, nbe: 7,
    s: 8, ns: 9, p: 0xa, pe: 0xa, np: 0xb, po: 0xb, l: 0xc, nge: 0xc, ge: 0xd, nl: 0xd, le: 0xe, ng: 0xe, g: 0xf, nle: 0xf,
};
const SIMPLE = {
    nop: [0x90], ret: [0xc3], retn: [0xc3], retd: [0xc3], leave: [0xc9], leaved: [0xc9], hlt: [0xf4], cmc: [0xf5], clc: [0xf8], stc: [0xf9],
    cli: [0xfa], sti: [0xfb], cld: [0xfc], std: [0xfd], cdq: [0x99], cwde: [0x98], cbw: [0x66, 0x98], cwd: [0x66, 0x99],
    pushad: [0x60], popad: [0x61], pusha: [0x60], popa: [0x61], pushfd: [0x9c], popfd: [0x9d], pushf: [0x9c], popf: [0x9d],
    lahf: [0x9f], sahf: [0x9e], int3: [0xcc], into: [0xce], cpuid: [0x0f, 0xa2], rdtsc: [0x0f, 0x31], ud2: [0x0f, 0x0b],
    syscall: [0x0f, 0x05], xlatb: [0xd7], xlat: [0xd7],
    movsb: [0xa4], movsw: [0x66, 0xa5], movsd: [0xa5], cmpsb: [0xa6], cmpsw: [0x66, 0xa7], cmpsd: [0xa7],
    stosb: [0xaa], stosw: [0x66, 0xab], stosd: [0xab], lodsb: [0xac], lodsw: [0x66, 0xad], lodsd: [0xad],
    scasb: [0xae], scasw: [0x66, 0xaf], scasd: [0xaf],
};
/** Las del sistema: solo el anillo 0 las puede usar (D139, fase 8). */
export const SYSTEM = { wrmsr: [0x0f, 0x30], rdmsr: [0x0f, 0x32], clts: [0x0f, 0x06], wbinvd: [0x0f, 0x09], invd: [0x0f, 0x08] };
export const TABLES = { sgdt: [1, 0], sidt: [1, 1], lgdt: [1, 2], lidt: [1, 3], invlpg: [1, 7], str: [0, 1], ltr: [0, 3] };
// En 16 bits (o en 32) estas llevan el prefijo 66h cuando el dato no es del tamaño del modo: palabra → bytes sin prefijo y tamaño.
const SIZED = {
    cbw: [0x98, 2], cwde: [0x98, 4], cwd: [0x99, 2], cdq: [0x99, 4], pushad: [0x60, 4], popad: [0x61, 4], pushaw: [0x60, 2], popaw: [0x61, 2],
    pushfd: [0x9c, 4], popfd: [0x9d, 4], pushfw: [0x9c, 2], popfw: [0x9d, 2], iretd: [0xcf, 4], iretw: [0xcf, 2],
    movsw: [0xa5, 2], movsd: [0xa5, 4], cmpsw: [0xa7, 2], cmpsd: [0xa7, 4], stosw: [0xab, 2], stosd: [0xab, 4],
    lodsw: [0xad, 2], lodsd: [0xad, 4], scasw: [0xaf, 2], scasd: [0xaf, 4],
};
const PREFIXES = { rep: 0xf3, repe: 0xf3, repz: 0xf3, repne: 0xf2, repnz: 0xf2, lock: 0xf0 };

export function isInstruction(name) {
    const n = name.toLowerCase();
    return n in SIMPLE || n in SYSTEM || n in TABLES || n in SIZED || ONLY64.has(n) || n in ALU || n in SHIFT || n in GROUP3 || n in PREFIXES || INSTR.has(n)
        || isSimd(n) || (/^j/.test(n) && n.slice(1) in CONDITIONS) || (/^set/.test(n) && n.slice(3) in CONDITIONS) || (/^cmov/.test(n) && n.slice(4) in CONDITIONS);
}

// Las del modo largo (encoder64.js): en 32 bits dan «illegal instruction», como en fasm2.
const ONLY64 = new Set(['cqo', 'cdqe', 'movsxd', 'pushfq', 'popfq', 'movsq', 'stosq', 'lodsq', 'scasq', 'cmpsq', 'jrcxz', 'retq', 'leaveq', 'pause', 'popcnt']);

const INSTR = new Set(['mov', 'test', 'xchg', 'inc', 'dec', 'push', 'pop', 'imul', 'lea', 'jmp', 'call', 'loop', 'loope', 'loopz', 'loopne', 'loopnz',
    'jecxz', 'jcxz', 'int', 'movzx', 'movsx', 'bswap', 'bt', 'bts', 'btr', 'btc', 'bsf', 'bsr', 'xadd', 'cmpxchg', 'shld', 'shrd', 'enter', 'in', 'out', 'iret', 'retf', 'iretq', 'retfq']);

// ── Operandos ────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Lee un operando: registro, [memoria] con tamaño opcional, o un valor.
 * @param {string} text
 * @param {(toks, opts) => Lin} ev  evaluador del ensamblador (resuelve etiquetas)
 * @param {32|64} bits
 */
export function parseOperand(text, ev, bits = 32) {
    let toks = tokenize(text);
    if (!toks.length) throw new AsmError('invalid-operand', 'invalid operand.');
    let size = 0;
    let jump = null;
    const first = toks[0].t === 'id' ? toks[0].v.toLowerCase() : '';
    if (first === 'far' && toks[1]?.t === 'id' && toks[1].v.toLowerCase() in SIZES && toks.length > 2) { // jmp far dword [x]
        jump = 'far';
        size = SIZES[toks[1].v.toLowerCase()];
        toks = toks.slice(2);
    } else if (first in SIZES && toks.length > 1) {
        size = SIZES[first];
        toks = toks.slice(1);
        if (toks[0]?.t === 'id' && toks[0].v.toLowerCase() === 'ptr') toks = toks.slice(1);
    } else if ((first === 'short' || first === 'near' || first === 'far') && toks.length > 1) {
        jump = first;
        toks = toks.slice(1);
    }
    // segmento: [fs:x] o fs:[x]
    let seg = null;
    if (toks.length > 2 && toks[0].t === 'id' && REGS[toks[0].v.toLowerCase()]?.cls === 'sreg' && toks[1].v === ':') {
        seg = REGS[toks[0].v.toLowerCase()];
        toks = toks.slice(2);
    }
    if (toks[0].t === 'op' && toks[0].v === '[') {
        if (toks[toks.length - 1].v !== ']') throw new AsmError('invalid-operand', 'invalid operand.');
        let inner = toks.slice(1, -1);
        if (inner.length > 2 && inner[0].t === 'id' && REGS[inner[0].v.toLowerCase()]?.cls === 'sreg' && inner[1].v === ':') {
            seg = REGS[inner[0].v.toLowerCase()];
            inner = inner.slice(2);
        }
        // [dword x]: el tamaño también puede ir adentro
        if (inner[0]?.t === 'id' && inner[0].v.toLowerCase() in SIZES && inner.length > 1 && !size) {
            size = SIZES[inner[0].v.toLowerCase()];
            inner = inner.slice(1);
        }
        const v = ev(inner, { regs: true });
        const op = bits === 64 ? memFromLin64(v, size, seg) : memFromLin(v, size, seg, bits);
        if (jump) op.jump = jump;
        return op;
    }
    if (toks.length === 1 && toks[0].t === 'id' && REGS[toks[0].v.toLowerCase()]) {
        const r = REGS[toks[0].v.toLowerCase()];
        if (bits !== 64 && (r.size === 8 || r.n > 7 || r.rex)) throw new AsmError('reg64', 'instruction requires long mode.', { register: r.name });
        if (size && size !== r.size) throw new AsmError('sizes', 'operand sizes do not match.');
        return { kind: 'reg', r };
    }
    // selector:dirección, el destino de un salto lejano (jmp 8:protegido)
    const colon = toks.findIndex((t) => t.t === 'op' && t.v === ':');
    if (colon > 0 && colon < toks.length - 1) {
        const sel = ev(toks.slice(0, colon), {});
        const off = ev(toks.slice(colon + 1), {});
        if (!sel.isConst || !off.isConst) throw new AsmError('invalid-operand', 'invalid operand.');
        return { kind: 'far', sel: sel.k, v: off.k, size, unknown: sel.unknown || off.unknown };
    }
    const v = ev(toks, { regs: true });
    if (!v.isConst) {
        // un nombre que vale ebp+8 (los parámetros de proc) se usa entre corchetes
        throw new AsmError('invalid-operand', 'invalid operand.');
    }
    return { kind: 'imm', v: v.k, size, unknown: v.unknown, jump, label: v.label, real: v.real };
}

/** Las ocho direcciones del 8086: BX o BP más SI o DI (o uno solo), más un número. */
const RM16 = { 'bx+si': 0, 'bx+di': 1, 'bp+si': 2, 'bp+di': 3, si: 4, di: 5, bp: 6, bx: 7 };

function memFromLin(v, size, seg, bits = 32) {
    const names = Object.keys(v.regs);
    if (names.some((n) => REGS[n].size === 2) || (bits === 16 && !names.length && (v.unknown || (v.k >= -0x8000n && v.k <= 0xffffn)))) {
        const key = ['bx', 'bp', 'si', 'di'].filter((n) => v.regs[n] !== undefined).join('+');
        if (names.some((n) => v.regs[n] !== 1n) || (names.length && (RM16[key] === undefined || key.split('+').length !== names.length))) throw new AsmError('invalid-address', 'invalid address.', { why: 'addr16' });
        return { kind: 'mem', size: size || v.sized || 0, base: null, index: null, scale: 1, disp: v.k, unknown: v.unknown, seg, rm16: names.length ? RM16[key] : -1, flip: bits !== 16 };
    }
    let base = null;
    let index = null;
    let scale = 1;
    const regs = Object.entries(v.regs);
    for (const [name, c] of regs) {
        const r = REGS[name];
        if (r.size === 8 || r.n > 7) throw new AsmError('reg64', 'instruction requires long mode.', { register: name });
        if (r.size !== 4) throw new AsmError('invalid-address', 'invalid address.', { register: name });
        if (c === 1n && base === null) base = r.n;
        else if (c === 1n && index === null) index = r.n;
        else if ([2n, 4n, 8n].includes(c) && index === null) { index = r.n; scale = Number(c); }
        else if ([3n, 5n, 9n].includes(c) && index === null && base === null) { base = r.n; index = r.n; scale = Number(c) - 1; }
        else throw new AsmError('invalid-address', 'invalid address.');
    }
    // fasm: con un solo registro por 1 y otro por 1, el primero es la base. [x*2] sin base es [x+x].
    if (base === null && index !== null && scale === 2) { base = index; scale = 1; }
    if (index === 4) {
        if (scale === 1 && base !== 4) [base, index] = [index, base];
        else throw new AsmError('invalid-address', 'invalid address.');
    }
    return { kind: 'mem', size: size || v.sized || 0, base, index, scale, disp: v.k, unknown: v.unknown, seg, flip: bits === 16 };
}

/** Igual, en el modo largo: registros de 64 bits (o de 32, con el prefijo 67h) y [etiqueta] relativa a RIP. */
function memFromLin64(v, size, seg) {
    let base = null;
    let index = null;
    let scale = 1;
    let width = 0;
    if (v.regs.rip) {
        if (Object.keys(v.regs).length > 1 || v.regs.rip !== 1n) throw new AsmError('invalid-address', 'invalid address.', { register: 'rip' });
        return { kind: 'mem', size: size || v.sized || 0, base: null, index: null, scale: 1, disp: v.k, unknown: v.unknown, seg, ripLiteral: true };
    }
    for (const [name, c] of Object.entries(v.regs)) {
        const r = REGS[name];
        if ((r.size !== 8 && r.size !== 4) || (width && r.size !== width)) throw new AsmError('invalid-address', 'invalid address.', { register: name });
        width = r.size;
        if (c === 1n && base === null) base = r.n;
        else if (c === 1n && index === null) index = r.n;
        else if ([2n, 4n, 8n].includes(c) && index === null) { index = r.n; scale = Number(c); }
        else if ([3n, 5n, 9n].includes(c) && index === null && base === null) { base = r.n; index = r.n; scale = Number(c) - 1; }
        else throw new AsmError('invalid-address', 'invalid address.');
    }
    if (base === null && index !== null && scale === 2) { base = index; scale = 1; }
    if (index === 4) {
        if (scale === 1 && base !== 4) [base, index] = [index, base];
        else throw new AsmError('invalid-address', 'invalid address.');
    } else if (base === 5 && index !== null && scale === 1) [base, index] = [index, base]; // así RBP no pide un desplazamiento
    return { kind: 'mem', size: size || v.sized || 0, base, index, scale, disp: v.k, unknown: v.unknown, seg, addr32: width === 4, rip: !width && !(seg && seg.n >= 4) };
}

// ── Bytes ────────────────────────────────────────────────────────────────────────────────────────────────

function le(v, n) {
    const out = [];
    let x = BigInt.asUintN(n * 8, BigInt(v));
    for (let i = 0; i < n; i++) {
        out.push(Number(x & 0xffn));
        x >>= 8n;
    }
    return out;
}

export const fits8 = (v) => v >= -128n && v <= 127n;

/** Comprueba que el valor entre en `size` bytes (con o sin signo), como fasm: «value out of range». */
export function checkImm(v, size, unknown) {
    if (unknown) return;
    const bits = BigInt(size * 8);
    const min = -(1n << (bits - 1n));
    const max = (1n << bits) - 1n;
    if (v < min || v > max) throw new AsmError('value', 'value out of range.');
}

/** El byte ModR/M (y SIB y desplazamiento) de un operando r/m. */
function modrm(reg, op) {
    if (op.kind === 'reg') return [0xc0 | (reg << 3) | op.r.n];
    if (op.rm16 !== undefined) { // las direcciones de 16 bits no llevan SIB
        const v = BigInt.asIntN(16, op.disp);
        if (op.rm16 < 0) return [(reg << 3) | 6, ...le(v, 2)];
        const mod = op.unknown ? 2 : v === 0n && op.rm16 !== 6 ? 0 : fits8(v) ? 1 : 2;
        return [(mod << 6) | (reg << 3) | op.rm16, ...(mod === 1 ? le(v, 1) : mod === 2 ? le(v, 2) : [])];
    }
    const { base, index, scale } = op;
    const d = BigInt.asIntN(32, op.disp);
    const ss = { 1: 0, 2: 1, 4: 2, 8: 3 }[scale];
    if (base === null && index === null) return [(reg << 3) | 5, ...le(d, 4)];
    const dispMod = (b) => (d === 0n && b !== 5 ? 0 : fits8(d) ? 1 : 2);
    const disp = (mod) => (mod === 1 ? le(d, 1) : mod === 2 ? le(d, 4) : []);
    if (index === null && base !== 4) {
        const mod = dispMod(base);
        return [(mod << 6) | (reg << 3) | base, ...disp(mod)];
    }
    if (base === null) return [(reg << 3) | 4, (ss << 6) | (index << 3) | 5, ...le(d, 4)];
    const mod = dispMod(base);
    return [(mod << 6) | (reg << 3) | 4, (ss << 6) | ((index ?? 4) << 3) | base, ...disp(mod)];
}

function segPrefix(op) {
    if (op.kind !== 'mem') return [];
    const flip = op.flip ? [0x67] : []; // una dirección que no es del tamaño del modo
    if (!op.seg) return flip;
    return [...flip, [0x26, 0x2e, 0x36, 0x3e, 0x64, 0x65][op.seg.n]];
}

// ── Las órdenes ──────────────────────────────────────────────────────────────────────────────────────────

/**
 * Codifica una orden.
 * @param {string} mnem
 * @param {object[]} ops  operandos ya leídos
 * @param {{ addr: bigint, isLong(site): boolean, setLong(site): void, site: number }} ctx
 * @returns {number[]}
 */
export function encode(mnem, ops, ctx) {
    const bytes = encodeOrder(mnem, ops, ctx);
    // Los prefijos, en el orden de fasm: el segmento, el tamaño de la dirección (67h) y el del dato (66h).
    let n = 0;
    while (n < bytes.length && n < 3 && PREFIX_ORDER.has(bytes[n])) n++;
    return n < 2 ? bytes : [...bytes.slice(0, n).sort((a, b) => PREFIX_ORDER.get(a) - PREFIX_ORDER.get(b)), ...bytes.slice(n)];
}

const PREFIX_ORDER = new Map([[0x26, 0], [0x2e, 0], [0x36, 0], [0x3e, 0], [0x64, 0], [0x65, 0], [0x67, 1], [0x66, 2]]);

function encodeOrder(mnem, ops, ctx) {
    const m = mnem.toLowerCase();
    const n = ops.length;
    const err = (code = 'invalid-operand', msg = 'invalid operand.', d) => new AsmError(code, msg, d);
    const need = (k) => { if (n !== k) throw err('invalid-operand', k > n ? 'missing argument.' : 'extra characters on line.'); };

    // El tamaño de la operación a partir de los operandos (y el error de fasm si no se sabe o no coinciden).
    const sizeOf = (...list) => {
        let s = 0;
        for (const o of list) {
            const os = o.kind === 'reg' ? o.r.size : o.kind === 'mem' ? o.size : o.size;
            if (!os) continue;
            if (s && os !== s) throw err('sizes', 'operand sizes do not match.');
            s = os;
        }
        return s;
    };
    const real = ctx.bits === 16;
    const natural = real ? 2 : 4; // el tamaño que no lleva prefijo
    const opsz = (s) => (s === 6 - natural ? [0x66] : []);
    const rm = (o) => o.kind === 'reg' || o.kind === 'mem';
    const gpr = (o) => o.kind === 'reg' && o.r.cls === 'gpr';

    const sys = systemOrder(m, ops, { modrm, segPrefix, opsz, natural, err, need, sizeOf });
    if (sys) return sys;
    if (m in SIZED) {
        need(0);
        return [...opsz(SIZED[m][1]), SIZED[m][0]];
    }
    if (m === 'iret' || m === 'retf') {
        if (m === 'retf' && n === 1 && ops[0].kind === 'imm') return [0xca, ...le(ops[0].v, 2)];
        need(0);
        return [m === 'iret' ? 0xcf : 0xcb];
    }
    if (m in SIMPLE) {
        if (real && m === 'syscall') throw err('illegal', 'illegal instruction.');
        if (m === 'ret' || m === 'retn' || m === 'retd') {
            if (n === 1 && ops[0].kind === 'imm') {
                checkImm(ops[0].v, 2, ops[0].unknown);
                return [0xc2, ...le(ops[0].v, 2)];
            }
        }
        need(0);
        return SIMPLE[m];
    }

    if (m in ALU) {
        need(2);
        const [a, b] = ops;
        const code = ALU[m];
        if (b.kind === 'imm') {
            if (!rm(a)) throw err();
            const s = sizeOf(a, b);
            if (!s) throw err('no-size', 'operand size not specified.');
            checkImm(b.v, s, b.unknown);
            const v = BigInt.asIntN(s * 8, b.v);
            if (s === 1) {
                if (gpr(a) && a.r.n === 0) return [code * 8 + 4, ...le(v, 1)];
                return [...segPrefix(a), 0x80, ...modrm(code, a), ...le(v, 1)];
            }
            if (fits8(v) && !b.unknown) return [...opsz(s), ...segPrefix(a), 0x83, ...modrm(code, a), ...le(v, 1)];
            if (gpr(a) && a.r.n === 0) return [...opsz(s), code * 8 + 5, ...le(v, s)];
            return [...opsz(s), ...segPrefix(a), 0x81, ...modrm(code, a), ...le(v, s)];
        }
        const s = sizeOf(a, b);
        if (gpr(b) && rm(a)) return [...opsz(s), ...segPrefix(a), code * 8 + (s === 1 ? 0 : 1), ...modrm(b.r.n, a)];
        if (gpr(a) && b.kind === 'mem') return [...opsz(s), ...segPrefix(b), code * 8 + (s === 1 ? 2 : 3), ...modrm(a.r.n, b)];
        throw err();
    }

    if (m === 'mov') {
        need(2);
        const [a, b] = ops;
        if (b.kind === 'imm') {
            const s = sizeOf(a, b);
            if (!s) throw err('no-size', 'operand size not specified.');
            checkImm(b.v, s, b.unknown);
            if (gpr(a)) return [...opsz(s), (s === 1 ? 0xb0 : 0xb8) + a.r.n, ...le(b.v, s)];
            if (a.kind === 'mem') return [...opsz(s), ...segPrefix(a), s === 1 ? 0xc6 : 0xc7, ...modrm(0, a), ...le(b.v, s)];
            throw err();
        }
        const s = sizeOf(a, b);
        // la forma corta del acumulador con una dirección fija: A0–A3
        if (gpr(a) && a.r.n === 0 && b.kind === 'mem' && b.base === null && b.index === null && !(b.rm16 >= 0)) {
            return [...opsz(s), ...segPrefix(b), s === 1 ? 0xa0 : 0xa1, ...le(b.disp, b.rm16 === undefined ? 4 : 2)];
        }
        if (gpr(b) && b.r.n === 0 && a.kind === 'mem' && a.base === null && a.index === null && !(a.rm16 >= 0)) {
            return [...opsz(s), ...segPrefix(a), s === 1 ? 0xa2 : 0xa3, ...le(a.disp, a.rm16 === undefined ? 4 : 2)];
        }
        if (gpr(b) && rm(a)) return [...opsz(s), ...segPrefix(a), s === 1 ? 0x88 : 0x89, ...modrm(b.r.n, a)];
        if (gpr(a) && b.kind === 'mem') return [...opsz(s), ...segPrefix(b), s === 1 ? 0x8a : 0x8b, ...modrm(a.r.n, b)];
        throw err();
    }

    if (m === 'test') {
        need(2);
        let [a, b] = ops;
        if (a.kind === 'imm') [a, b] = [b, a];
        const s = sizeOf(a, b);
        if (b.kind === 'imm') {
            if (!s) throw err('no-size', 'operand size not specified.');
            checkImm(b.v, s, b.unknown);
            if (gpr(a) && a.r.n === 0) return [...opsz(s), s === 1 ? 0xa8 : 0xa9, ...le(b.v, s)];
            return [...opsz(s), ...segPrefix(a), s === 1 ? 0xf6 : 0xf7, ...modrm(0, a), ...le(b.v, s)];
        }
        if (gpr(b) && rm(a)) return [...opsz(s), ...segPrefix(a), s === 1 ? 0x84 : 0x85, ...modrm(b.r.n, a)];
        if (gpr(a) && b.kind === 'mem') return [...opsz(s), ...segPrefix(b), s === 1 ? 0x84 : 0x85, ...modrm(a.r.n, b)];
        throw err();
    }

    if (m === 'xchg') {
        need(2);
        const [a, b] = ops;
        const s = sizeOf(a, b);
        if (s !== 1 && gpr(a) && gpr(b) && (a.r.n === 0 || b.r.n === 0)) return [...opsz(s), 0x90 + (a.r.n === 0 ? b.r.n : a.r.n)];
        // fasm: con dos registros, el primero va en el campo reg
        if (gpr(a) && rm(b)) return [...opsz(s), ...segPrefix(b), s === 1 ? 0x86 : 0x87, ...modrm(a.r.n, b)];
        if (gpr(b) && rm(a)) return [...opsz(s), ...segPrefix(a), s === 1 ? 0x86 : 0x87, ...modrm(b.r.n, a)];
        throw err();
    }

    if (m === 'inc' || m === 'dec') {
        need(1);
        const [a] = ops;
        const s = sizeOf(a);
        if (!s) throw err('no-size', 'operand size not specified.');
        if (!rm(a)) throw err();
        if (gpr(a) && s !== 1) return [...opsz(s), (m === 'inc' ? 0x40 : 0x48) + a.r.n];
        return [...opsz(s), ...segPrefix(a), s === 1 ? 0xfe : 0xff, ...modrm(m === 'inc' ? 0 : 1, a)];
    }

    if (m === 'push' || m === 'pop') {
        // fasm permite varios operandos separados por espacios: push eax ebx
        if (n !== 1) throw err('invalid-operand', n ? 'extra characters on line.' : 'missing argument.');
        const [a] = ops;
        if (a.kind === 'imm') {
            if (m === 'pop') throw err();
            const s = a.size || natural;
            const v = BigInt.asIntN(s * 8, a.v);
            checkImm(a.v, s, a.unknown);
            if (fits8(v) && !a.unknown) return [...opsz(s), 0x6a, ...le(v, 1)];
            return [...opsz(s), 0x68, ...le(v, s)];
        }
        if (a.kind === 'reg' && a.r.cls === 'sreg') {
            const t = m === 'push' ? { es: [0x06], cs: [0x0e], ss: [0x16], ds: [0x1e], fs: [0x0f, 0xa0], gs: [0x0f, 0xa8] } : { es: [0x07], ss: [0x17], ds: [0x1f], fs: [0x0f, 0xa1], gs: [0x0f, 0xa9] };
            if (!t[a.r.name]) throw err();
            return t[a.r.name];
        }
        const s = sizeOf(a);
        if (!s) throw err('no-size', 'operand size not specified.');
        if (s === 1) throw err('invalid-size', 'invalid size of operand.');
        if (gpr(a)) return [...opsz(s), (m === 'push' ? 0x50 : 0x58) + a.r.n];
        return [...opsz(s), ...segPrefix(a), m === 'push' ? 0xff : 0x8f, ...modrm(m === 'push' ? 6 : 0, a)];
    }

    if (m in GROUP3 || (m === 'imul' && n === 1)) {
        need(1);
        const [a] = ops;
        const s = sizeOf(a);
        if (!s) throw err('no-size', 'operand size not specified.');
        if (!rm(a)) throw err();
        return [...opsz(s), ...segPrefix(a), s === 1 ? 0xf6 : 0xf7, ...modrm(m === 'imul' ? 5 : GROUP3[m], a)];
    }

    if (m === 'imul') {
        const [a, b, c] = ops;
        if (!gpr(a)) throw err();
        if (n === 2 && b.kind === 'imm') return encode('imul', [a, a, b], ctx);
        if (n === 2) {
            const s = sizeOf(a, b);
            if (s === 1) throw err('invalid-size', 'invalid size of operand.');
            return [...opsz(s), ...segPrefix(b), 0x0f, 0xaf, ...modrm(a.r.n, b)];
        }
        need(3);
        const s = sizeOf(a, b);
        if (c.kind !== 'imm') throw err();
        if (s === 1) throw err('invalid-size', 'invalid size of operand.');
        checkImm(c.v, s, c.unknown);
        const v = BigInt.asIntN(s * 8, c.v);
        if (fits8(v) && !c.unknown) return [...opsz(s), ...segPrefix(b), 0x6b, ...modrm(a.r.n, b), ...le(v, 1)];
        return [...opsz(s), ...segPrefix(b), 0x69, ...modrm(a.r.n, b), ...le(v, s)];
    }

    if (m in SHIFT) {
        need(2);
        const [a, b] = ops;
        const s = sizeOf(a);
        if (!s) throw err('no-size', 'operand size not specified.');
        const code = SHIFT[m];
        if (b.kind === 'reg' && b.r.name === 'cl') return [...opsz(s), ...segPrefix(a), s === 1 ? 0xd2 : 0xd3, ...modrm(code, a)];
        if (b.kind !== 'imm') throw err();
        checkImm(b.v, 1, b.unknown);
        if (b.v === 1n && !b.unknown) return [...opsz(s), ...segPrefix(a), s === 1 ? 0xd0 : 0xd1, ...modrm(code, a)];
        return [...opsz(s), ...segPrefix(a), s === 1 ? 0xc0 : 0xc1, ...modrm(code, a), ...le(b.v, 1)];
    }

    if (m === 'lea') {
        need(2);
        const [a, b] = ops;
        if (!gpr(a) || b.kind !== 'mem' || a.r.size === 1) throw err();
        return [...opsz(a.r.size), ...segPrefix(b), 0x8d, ...modrm(a.r.n, b)];
    }

    if (m === 'movzx' || m === 'movsx') {
        need(2);
        const [a, b] = ops;
        if (!gpr(a) || !rm(b)) throw err();
        const from = b.kind === 'reg' ? b.r.size : b.size;
        if (!from) throw err('no-size', 'operand size not specified.');
        if (from >= a.r.size) throw err('sizes', 'operand sizes do not match.');
        return [...opsz(a.r.size), ...segPrefix(b), 0x0f, (m === 'movzx' ? 0xb6 : 0xbe) + (from === 2 ? 1 : 0), ...modrm(a.r.n, b)];
    }

    if (/^set/.test(m) && m.slice(3) in CONDITIONS) {
        need(1);
        const [a] = ops;
        if (sizeOf(a) && sizeOf(a) !== 1) throw err('sizes', 'operand sizes do not match.');
        if (!rm(a)) throw err();
        return [...segPrefix(a), 0x0f, 0x90 + CONDITIONS[m.slice(3)], ...modrm(0, a)];
    }

    if (/^cmov/.test(m) && m.slice(4) in CONDITIONS) {
        need(2);
        const [a, b] = ops;
        const s = sizeOf(a, b);
        if (!gpr(a) || !rm(b) || s === 1) throw err();
        return [...opsz(s), ...segPrefix(b), 0x0f, 0x40 + CONDITIONS[m.slice(4)], ...modrm(a.r.n, b)];
    }

    if (m === 'bswap') {
        need(1);
        if (!gpr(ops[0]) || ops[0].r.size !== 4) throw err();
        return [...opsz(4), 0x0f, 0xc8 + ops[0].r.n];
    }

    if (m === 'bt' || m === 'bts' || m === 'btr' || m === 'btc') {
        need(2);
        const [a, b] = ops;
        const k = { bt: 0, bts: 1, btr: 2, btc: 3 }[m];
        if (b.kind === 'imm') {
            const s = sizeOf(a);
            if (!s) throw err('no-size', 'operand size not specified.');
            return [...opsz(s), ...segPrefix(a), 0x0f, 0xba, ...modrm(4 + k, a), ...le(b.v, 1)];
        }
        const s = sizeOf(a, b);
        return [...opsz(s), ...segPrefix(a), 0x0f, 0xa3 + k * 8, ...modrm(b.r.n, a)];
    }

    if (m === 'bsf' || m === 'bsr') {
        need(2);
        const [a, b] = ops;
        const s = sizeOf(a, b);
        return [...opsz(s), ...segPrefix(b), 0x0f, m === 'bsf' ? 0xbc : 0xbd, ...modrm(a.r.n, b)];
    }

    if (m === 'xadd' || m === 'cmpxchg') {
        need(2);
        const [a, b] = ops;
        const s = sizeOf(a, b);
        if (!gpr(b)) throw err();
        return [...opsz(s), ...segPrefix(a), 0x0f, (m === 'xadd' ? 0xc0 : 0xb0) + (s === 1 ? 0 : 1), ...modrm(b.r.n, a)];
    }

    if (m === 'shld' || m === 'shrd') {
        need(3);
        const [a, b, c] = ops;
        const s = sizeOf(a, b);
        const base = m === 'shld' ? 0xa4 : 0xac;
        if (c.kind === 'reg' && c.r.name === 'cl') return [...opsz(s), ...segPrefix(a), 0x0f, base + 1, ...modrm(b.r.n, a)];
        return [...opsz(s), ...segPrefix(a), 0x0f, base, ...modrm(b.r.n, a), ...le(c.v, 1)];
    }

    if (m === 'enter') {
        need(2);
        return [0xc8, ...le(ops[0].v, 2), ...le(ops[1].v, 1)];
    }

    if (m === 'int') {
        need(1);
        if (ops[0].kind !== 'imm') throw err();
        checkImm(ops[0].v, 1, ops[0].unknown);
        return [0xcd, ...le(ops[0].v, 1)];
    }

    if (m === 'in' || m === 'out') {
        // existen, pero en modo usuario el sistema no las deja: el programa recibe la falla al ejecutarlas.
        need(2);
        const [port, acc] = m === 'in' ? [ops[1], ops[0]] : [ops[0], ops[1]];
        const s = sizeOf(acc);
        const w = s === 1 ? 0 : 1;
        if (!gpr(acc) || acc.r.n !== 0) throw err();
        if (port.kind === 'imm') checkImm(port.v, 1, port.unknown);
        else if (port.kind !== 'reg' || port.r.name !== 'dx') throw err();
        if (port.kind === 'reg') return [...opsz(s), (m === 'in' ? 0xec : 0xee) + w];
        return [...opsz(s), (m === 'in' ? 0xe4 : 0xe6) + w, ...le(port.v, 1)];
    }

    // ── Saltos ──
    const isFar = (o) => o.jump === 'far' || o.size === 6 || (real && o.kind === 'mem' && o.size === 4); // en 16 bits, un dword es segmento:dirección
    const farOrNear = (o) => {
        if (o.kind === 'mem' && isFar(o)) {
            if (o.size && o.size !== 4 && o.size !== 6) throw err('invalid-size', 'invalid size of operand.');
            return o.size ? opsz(o.size - 2) : [];
        }
        const s = sizeOf(o);
        if (s === 1) throw err('invalid-size', 'invalid size of operand.');
        return s ? opsz(s) : [];
    };
    if ((m === 'jmp' || m === 'call') && ops[0]?.kind === 'far') { // selector:dirección, los dos adentro de la orden
        need(1);
        const s = ops[0].size ? ops[0].size - 2 : natural; // el tamaño es el del puntero entero: fword = 2 del selector + 4
        if (s !== 2 && s !== 4) throw err('invalid-size', 'invalid size of operand.');
        checkImm(ops[0].v, s, ops[0].unknown);
        checkImm(ops[0].sel, 2, ops[0].unknown);
        return [...opsz(s), m === 'jmp' ? 0xea : 0x9a, ...le(ops[0].v, s), ...le(ops[0].sel, 2)];
    }
    const target = () => {
        const t = ops[0];
        if (t.kind !== 'imm') return null;
        return t;
    };
    if (m === 'call') {
        need(1);
        const t = target();
        if (!t) {
            if (!rm(ops[0])) throw err();
            return [...farOrNear(ops[0]), ...segPrefix(ops[0]), 0xff, ...modrm(ops[0].kind === 'mem' && isFar(ops[0]) ? 3 : 2, ops[0])];
        }
        if (t.jump === 'far') throw err();
        return [0xe8, ...le(t.v - (ctx.addr + 1n + BigInt(natural)), natural)];
    }
    const isJcc = /^j/.test(m) && m.slice(1) in CONDITIONS;
    if (m === 'jmp' || isJcc) {
        need(1);
        const t = target();
        if (!t) {
            if (m !== 'jmp' || !rm(ops[0])) throw err();
            return [...farOrNear(ops[0]), ...segPrefix(ops[0]), 0xff, ...modrm(ops[0].kind === 'mem' && isFar(ops[0]) ? 5 : 4, ops[0])];
        }
        const rel8 = t.v - (ctx.addr + 2n);
        const short = t.jump === 'short' || (t.jump !== 'near' && !ctx.isLong(ctx.site) && (t.unknown || ctx.shifted || fits8(rel8)));
        if (t.jump === 'short' && !t.unknown && !ctx.shifted && !fits8(rel8)) throw err('range', 'relative jump out of range.');
        if (short) {
            if (!t.unknown && !ctx.shifted && !fits8(rel8)) ctx.setLong(ctx.site);
            else return [m === 'jmp' ? 0xeb : 0x70 + CONDITIONS[m.slice(1)], ...le(rel8, 1)];
        }
        if (m === 'jmp') return [0xe9, ...le(t.v - (ctx.addr + 1n + BigInt(natural)), natural)];
        return [0x0f, 0x80 + CONDITIONS[m.slice(1)], ...le(t.v - (ctx.addr + 2n + BigInt(natural)), natural)];
    }
    const LOOPS = { loop: 0xe2, loope: 0xe1, loopz: 0xe1, loopne: 0xe0, loopnz: 0xe0, jecxz: 0xe3 };
    if (m in LOOPS) {
        need(1);
        const t = target();
        if (!t) throw err();
        const flip = m === 'jecxz' && real ? [0x67] : []; // en 16 bits, loop cuenta con CX
        const rel8 = t.v - (ctx.addr + 2n + BigInt(flip.length));
        if (!t.unknown && !fits8(rel8)) throw err('range', 'relative jump out of range.');
        return [...flip, LOOPS[m], ...le(rel8, 1)];
    }
    if (m === 'jcxz') {
        need(1);
        const t = target();
        const flip = real ? [] : [0x67];
        const rel8 = t.v - (ctx.addr + 2n + BigInt(flip.length));
        if (!t.unknown && !fits8(rel8)) throw err('range', 'relative jump out of range.');
        return [...flip, 0xe3, ...le(rel8, 1)];
    }

    throw new AsmError('illegal', 'illegal instruction.', isSimd(m) ? { why: 'simd32', word: m } : undefined);
}

/**
 * Las órdenes del sistema (D139, fase 8), iguales en los tres modos: los registros de control y de segmento, las tablas
 * (GDT, IDT) y los MSR. `tools`: cómo se arma un ModR/M en ese modo. null si la orden es otra.
 */
export function systemOrder(m, ops, tools) {
    const { modrm, segPrefix, opsz, natural, err, need, long = false } = tools;
    if (m in SYSTEM) {
        need(0);
        return SYSTEM[m];
    }
    if (m in TABLES) {
        need(1);
        const [group, reg] = TABLES[m];
        const word = group === 0;
        if (ops[0].kind !== 'mem' && !word) throw err();
        if (ops[0].kind === 'imm' || (word && ops[0].kind === 'reg' && ops[0].r.size !== 2 && !(m === 'str' && ops[0].r.size === 4))) throw err();
        const wide = m === 'str' && ops[0].kind === 'reg' && ops[0].r.size === (natural === 2 ? 4 : 2) ? [0x66] : [];
        return [...wide, ...segPrefix(ops[0]), 0x0f, group, ...modrm(reg, ops[0])];
    }
    if (m !== 'mov' || ops.length !== 2) return null;
    const [a, b] = ops;
    const cls = (o) => (o.kind === 'reg' ? o.r.cls : '');
    if (cls(a) === 'creg' || cls(b) === 'creg') {
        const [cr, gp] = cls(a) === 'creg' ? [a, b] : [b, a];
        if (cls(gp) !== 'gpr' || gp.r.size !== (long ? 8 : 4)) throw err(gp.kind === 'reg' ? 'sizes' : 'invalid-operand', gp.kind === 'reg' ? 'operand sizes do not match.' : 'invalid operand.');
        return [...(gp.r.n & 8 ? [0x41] : []), 0x0f, cls(a) === 'creg' ? 0x22 : 0x20, 0xc0 | (cr.r.n << 3) | (gp.r.n & 7)];
    }
    if (cls(a) !== 'sreg' && cls(b) !== 'sreg') return null;
    const store = cls(b) === 'sreg';
    const [seg, other] = store ? [b, a] : [a, b];
    if (!store && seg.r.name === 'cs') throw err();
    if (other.kind === 'imm') throw err('invalid-operand', 'invalid operand.', { why: 'sreg-imm' });
    if (cls(other) === 'sreg') throw err('invalid-operand', 'invalid operand.', { why: 'sreg-imm' });
    if (other.kind === 'mem' && other.size && other.size !== 2) throw err('invalid-size', 'invalid size of operand.');
    if (other.kind === 'reg' && (cls(other) !== 'gpr' || other.r.size === 1)) throw err('invalid-size', 'invalid size of operand.');
    const size = other.kind === 'reg' && store ? other.r.size : natural;
    return [...opsz(size), ...segPrefix(other), store ? 0x8c : 0x8e, ...modrm(seg.r.n, other)];
}

export { le, Lin };
