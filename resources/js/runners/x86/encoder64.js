// El codificador de órdenes de 64 bits (D139, fase 5): las mismas decisiones que fasm2 en el modo largo. El prefijo
// REX (48h: datos de 64 bits; 41h, 42h, 44h: los registros R8 a R15), las direcciones relativas a RIP ([etiqueta])
// y los inmediatos de 32 bits extendidos con signo. El de 32 bits está en encoder.js: los operandos se leen ahí.

import { AsmError } from './expr.js';
import { encodeSimd } from './simd.js';
import { ALU, SHIFT, GROUP3, CONDITIONS, SYSTEM, TABLES, checkImm, fits8, le, systemOrder } from './encoder.js';

const SIMPLE64 = {
    nop: [0x90], ret: [0xc3], retn: [0xc3], retq: [0xc3], leave: [0xc9], leaveq: [0xc9], hlt: [0xf4], cmc: [0xf5], clc: [0xf8], stc: [0xf9],
    cli: [0xfa], sti: [0xfb], cld: [0xfc], std: [0xfd], cdq: [0x99], cqo: [0x48, 0x99], cwde: [0x98], cdqe: [0x48, 0x98], cbw: [0x66, 0x98], cwd: [0x66, 0x99],
    pushfq: [0x9c], popfq: [0x9d], pushf: [0x9c], popf: [0x9d], lahf: [0x9f], sahf: [0x9e], int3: [0xcc],
    cpuid: [0x0f, 0xa2], rdtsc: [0x0f, 0x31], ud2: [0x0f, 0x0b], syscall: [0x0f, 0x05], xlatb: [0xd7], xlat: [0xd7], pause: [0xf3, 0x90],
    movsb: [0xa4], movsw: [0x66, 0xa5], movsd: [0xa5], movsq: [0x48, 0xa5], cmpsb: [0xa6], cmpsw: [0x66, 0xa7], cmpsd: [0xa7], cmpsq: [0x48, 0xa7],
    stosb: [0xaa], stosw: [0x66, 0xab], stosd: [0xab], stosq: [0x48, 0xab], lodsb: [0xac], lodsw: [0x66, 0xad], lodsd: [0xad], lodsq: [0x48, 0xad],
    scasb: [0xae], scasw: [0x66, 0xaf], scasd: [0xaf], scasq: [0x48, 0xaf],
};
const S31 = 1n << 31n;
const S64 = 1n << 64n;

/** Un inmediato para una orden de 64 bits: entra en 32 bits con signo (o es un negativo escrito sin signo). */
function simm32(v, unknown) {
    if (unknown) return 0n;
    if (v >= S64 - S31 && v < S64) v -= S64;
    if (v < -S31 || v >= S31) throw new AsmError('value64', 'immediate value out of signed range.');
    return v;
}

export function encode64(mnem, ops, ctx) {
    const m = mnem;
    const n = ops.length;
    const err = (code = 'invalid-operand', msg = 'invalid operand.', d) => new AsmError(code, msg, d);
    const need = (k) => { if (n !== k) throw err('invalid-operand', k > n ? 'missing argument.' : 'extra characters on line.'); };
    const gpr = (o) => o.kind === 'reg' && o.r.cls === 'gpr';
    const rm = (o) => gpr(o) || o.kind === 'mem';
    const sizeOf = (...list) => {
        let s = 0;
        for (const o of list) {
            const os = o.kind === 'reg' ? o.r.size : o.size;
            if (!os) continue;
            if (s && os !== s) throw err('sizes', 'operand sizes do not match.');
            s = os;
        }
        return s;
    };
    const sized = (...list) => {
        const s = sizeOf(...list);
        if (!s) throw err('no-size', 'operand size not specified.');
        if (s !== 1 && s !== 2 && s !== 4 && s !== 8) throw err('invalid-size', 'invalid operand size.');
        return s;
    };
    const wide = (s) => { // las que no tienen versión de un byte
        if (s === 1) throw err('invalid-size', 'invalid operand size.');
        return s;
    };
    const any = (o) => (o.kind === 'reg' ? o.r : null);

    /** Una orden con ModR/M: prefijos, REX, código, dirección e inmediato. `reg`: un registro o el número del grupo. */
    const ins = (size, op, reg, r, imm = [], { w = size === 8, prefix = 0, vex = null } = {}) => {
        const out = [];
        const rn = typeof reg === 'number' ? reg : reg.n;
        const mem = r.kind === 'mem' ? r : null;
        if (mem?.seg && mem.seg.n >= 4) out.push([0, 0, 0, 0, 0x64, 0x65][mem.seg.n]);
        if (mem?.addr32) out.push(0x67);
        if (size === 2) out.push(0x66);
        if (prefix) out.push(prefix);
        let rex = w ? 0x48 : 0;
        const regs = [typeof reg === 'number' ? null : reg, any(r)];
        if (regs.some((x) => x?.rex)) rex |= 0x40;
        if (rn & 8) rex |= 0x44;
        if (!mem) { if (r.r.n & 8) rex |= 0x41; } else {
            if (mem.base !== null && mem.base & 8) rex |= 0x41;
            if (mem.index !== null && mem.index & 8) rex |= 0x42;
        }
        if (rex && regs.some((x) => x?.high)) throw err('high-rex', 'disallowed combination of registers.');
        if (vex) { // el de AVX: C5 con dos bytes, C4 con tres; los bits de REX van adentro, al revés
            const last = ((~vex.v & 15) << 3) | (vex.L ? 4 : 0) | { 0: 0, 0x66: 1, 0xf3: 2, 0xf2: 3 }[vex.p];
            const r8 = rex & 4 ? 0 : 0x80;
            if (vex.map === 1 && !w && !(rex & 3)) out.push(0xc5, r8 | last);
            else out.push(0xc4, r8 | (rex & 2 ? 0 : 0x40) | (rex & 1 ? 0 : 0x20) | vex.map, (w ? 0x80 : 0) | last);
        } else if (rex) out.push(rex);
        out.push(...op);
        const g = (rn & 7) << 3;
        if (!mem) return [...out, 0xc0 | g | (r.r.n & 7), ...imm];
        const { base, index, scale } = mem;
        if (base === null && index === null) {
            if (mem.ripLiteral) return [...out, g | 5, ...le(mem.disp, 4), ...imm];
            if (mem.rip) {
                out.push(g | 5);
                const at = ctx.addr + BigInt(out.length + 4 + imm.length);
                const d = mem.disp - at;
                if (!mem.unknown && (d < -S31 || d >= S31)) throw err('value64', 'address value out of signed range.');
                return [...out, ...le(d, 4), ...imm];
            }
            return [...out, g | 4, 0x25, ...le(mem.disp, 4), ...imm];
        }
        let d = mem.disp;
        const wrap = 1n << (mem.addr32 ? 32n : 64n);
        if (!mem.unknown) {
            if (d >= wrap - S31 && d < wrap) d -= wrap;
            if (!mem.addr32 && (d < -S31 || d >= S31)) throw err('value64', 'address value out of signed range.');
        }
        if (base === 5 && index === 5 && scale === 1 && !fits8(d)) return [...out, g | 4, 0x6d, ...le(d, 4), ...imm]; // [rbp*2 + d]
        const ss = { 1: 0, 2: 1, 4: 2, 8: 3 }[scale] << 6;
        if (base === null) return [...out, g | 4, ss | ((index & 7) << 3) | 5, ...le(d, 4), ...imm];
        const mod = mem.unknown ? 2 : d === 0n && (base & 7) !== 5 ? 0 : fits8(d) ? 1 : 2;
        if (index === null && (base & 7) !== 4) out.push((mod << 6) | g | (base & 7));
        else out.push((mod << 6) | g | 4, ss | (((index ?? 4) & 7) << 3) | (base & 7));
        return [...out, ...(mod === 1 ? le(d, 1) : mod === 2 ? le(d, 4) : []), ...imm];
    };
    /** Una orden con el registro adentro del código (push, pop, mov reg, imm, bswap). */
    const short = (size, op, r, imm = [], w = size === 8) => {
        const rex = (w ? 0x48 : 0) | (r.n & 8 ? 0x41 : 0) | (r.rex ? 0x40 : 0);
        const last = op[op.length - 1] + (r.n & 7);
        return [...(size === 2 ? [0x66] : []), ...(rex ? [rex] : []), ...op.slice(0, -1), last, ...imm];
    };
    /** El inmediato de una orden de `s` bytes (en 64 bits van 4, con signo). */
    const immOf = (b, s) => {
        if (s === 8) return le(simm32(b.v, b.unknown), 4);
        checkImm(b.v, s, b.unknown);
        return le(b.v, s);
    };

    const simd = encodeSimd(m, ops, { ins, err, need });
    if (simd) return simd;
    const sys = system64(m, ops, { ins, err, need });
    if (sys) return sys;
    if (m in SIMPLE64) {
        if ((m === 'ret' || m === 'retn') && n === 1 && ops[0].kind === 'imm') {
            checkImm(ops[0].v, 2, ops[0].unknown);
            return [0xc2, ...le(ops[0].v, 2)];
        }
        need(0);
        return SIMPLE64[m];
    }
    if (['pushad', 'popad', 'pusha', 'popa', 'pushfd', 'popfd', 'into', 'jcxz'].includes(m)) throw err('only32', 'illegal instruction.', { word: m });

    if (m in ALU) {
        need(2);
        const [a, b] = ops;
        const code = ALU[m];
        if (b.kind === 'imm') {
            if (!rm(a)) throw err();
            const s = sized(a, b);
            if (s === 1) {
                checkImm(b.v, 1, b.unknown);
                if (gpr(a) && a.r.n === 0) return [code * 8 + 4, ...le(b.v, 1)];
                return ins(1, [0x80], code, a, le(b.v, 1));
            }
            let v = b.v;
            if (s === 8) v = simm32(v, b.unknown);
            else { checkImm(v, s, b.unknown); v = BigInt.asIntN(s * 8, v); }
            if (fits8(v) && !b.unknown) return ins(s, [0x83], code, a, le(v, 1));
            const imm = le(v, Math.min(s, 4));
            if (gpr(a) && a.r.n === 0) return [...(s === 2 ? [0x66] : s === 8 ? [0x48] : []), code * 8 + 5, ...imm];
            return ins(s, [0x81], code, a, imm);
        }
        const s = sized(a, b);
        if (gpr(b) && rm(a)) return ins(s, [code * 8 + (s === 1 ? 0 : 1)], b.r, a);
        if (gpr(a) && b.kind === 'mem') return ins(s, [code * 8 + (s === 1 ? 2 : 3)], a.r, b);
        throw err();
    }

    if (m === 'mov') {
        need(2);
        const [a, b] = ops;
        if (b.kind === 'imm') {
            const s = sized(a, b);
            if (gpr(a)) {
                if (s === 8) {
                    let v = b.v;
                    if (!b.unknown) {
                        if (v < -(1n << 63n) || v >= S64) throw err('value', 'value out of range.');
                        if (v >= S64 - S31) v -= S64;
                    }
                    if (b.unknown || (v >= -S31 && v < S31)) return ins(8, [0xc7], 0, a, le(v, 4));
                    return short(8, [0xb8], a.r, le(v, 8));
                }
                checkImm(b.v, s, b.unknown);
                return short(s, [s === 1 ? 0xb0 : 0xb8], a.r, le(b.v, s));
            }
            if (a.kind !== 'mem') throw err();
            return ins(s, [s === 1 ? 0xc6 : 0xc7], 0, a, immOf(b, s));
        }
        const s = sized(a, b);
        if (gpr(b) && rm(a)) return ins(s, [s === 1 ? 0x88 : 0x89], b.r, a);
        if (gpr(a) && b.kind === 'mem') return ins(s, [s === 1 ? 0x8a : 0x8b], a.r, b);
        throw err();
    }

    if (m === 'test') {
        need(2);
        let [a, b] = ops;
        if (a.kind === 'imm') [a, b] = [b, a];
        const s = sized(a, b);
        if (b.kind === 'imm') {
            const imm = immOf(b, s);
            if (gpr(a) && a.r.n === 0) return [...(s === 2 ? [0x66] : s === 8 ? [0x48] : []), s === 1 ? 0xa8 : 0xa9, ...imm];
            return ins(s, [s === 1 ? 0xf6 : 0xf7], 0, a, imm);
        }
        if (gpr(b) && rm(a)) return ins(s, [s === 1 ? 0x84 : 0x85], b.r, a);
        if (gpr(a) && b.kind === 'mem') return ins(s, [s === 1 ? 0x84 : 0x85], a.r, b);
        throw err();
    }

    if (m === 'xchg') {
        need(2);
        const [a, b] = ops;
        const s = sized(a, b);
        if (s !== 1 && gpr(a) && gpr(b) && (a.r.n === 0 || b.r.n === 0) && !(s === 4 && a.r.n === b.r.n)) return short(s, [0x90], a.r.n === 0 ? b.r : a.r);
        if (gpr(a) && rm(b)) return ins(s, [s === 1 ? 0x86 : 0x87], a.r, b);
        if (gpr(b) && rm(a)) return ins(s, [s === 1 ? 0x86 : 0x87], b.r, a);
        throw err();
    }

    if (m === 'inc' || m === 'dec') {
        need(1);
        if (!rm(ops[0])) throw err();
        const s = sized(ops[0]);
        return ins(s, [s === 1 ? 0xfe : 0xff], m === 'inc' ? 0 : 1, ops[0]);
    }

    if (m === 'push' || m === 'pop') {
        if (n !== 1) throw err('invalid-operand', n ? 'extra characters on line.' : 'missing argument.');
        const [a] = ops;
        if (a.kind === 'imm') {
            if (m === 'pop') throw err();
            const s = a.size || 8;
            if (s !== 8 && s !== 2) throw err('push32', 'invalid operand size.');
            let v = a.v;
            if (s === 8) v = simm32(v, a.unknown);
            else { checkImm(v, 2, a.unknown); v = BigInt.asIntN(16, v); }
            const p = s === 2 ? [0x66] : [];
            return fits8(v) && !a.unknown ? [...p, 0x6a, ...le(v, 1)] : [...p, 0x68, ...le(v, s === 2 ? 2 : 4)];
        }
        if (!rm(a)) throw err();
        const s = sized(a);
        if (s !== 8 && s !== 2) throw err('push32', 'invalid operand size.');
        if (gpr(a)) return short(s, [m === 'push' ? 0x50 : 0x58], a.r, [], false);
        return ins(s, [m === 'push' ? 0xff : 0x8f], m === 'push' ? 6 : 0, a, [], { w: false });
    }

    if (m in GROUP3 || (m === 'imul' && n === 1)) {
        need(1);
        if (!rm(ops[0])) throw err();
        const s = sized(ops[0]);
        return ins(s, [s === 1 ? 0xf6 : 0xf7], m === 'imul' ? 5 : GROUP3[m], ops[0]);
    }

    if (m === 'imul') {
        const [a, b, c] = ops;
        if (!a || !gpr(a)) throw err();
        if (n === 2 && b.kind === 'imm') return encode64('imul', [a, a, b], ctx);
        const s = sized(a, b);
        if (s === 1 || !rm(b)) throw err('invalid-size', 'invalid operand size.');
        if (n === 2) return ins(s, [0x0f, 0xaf], a.r, b);
        need(3);
        if (c.kind !== 'imm') throw err();
        let v = c.v;
        if (s === 8) v = simm32(v, c.unknown);
        else { checkImm(v, s, c.unknown); v = BigInt.asIntN(s * 8, v); }
        if (fits8(v) && !c.unknown) return ins(s, [0x6b], a.r, b, le(v, 1));
        return ins(s, [0x69], a.r, b, le(v, Math.min(s, 4)));
    }

    if (m in SHIFT) {
        need(2);
        const [a, b] = ops;
        if (!rm(a)) throw err();
        const s = sized(a);
        const w = s === 1 ? 0 : 1;
        if (b.kind === 'reg' && b.r.name === 'cl') return ins(s, [0xd2 + w], SHIFT[m], a);
        if (b.kind !== 'imm') throw err();
        checkImm(b.v, 1, b.unknown);
        if (b.v === 1n && !b.unknown) return ins(s, [0xd0 + w], SHIFT[m], a);
        return ins(s, [0xc0 + w], SHIFT[m], a, le(b.v, 1));
    }

    if (m === 'lea') {
        need(2);
        const [a, b] = ops;
        if (!gpr(a) || b.kind !== 'mem' || a.r.size === 1) throw err();
        return ins(a.r.size, [0x8d], a.r, b);
    }

    if (m === 'movzx' || m === 'movsx' || m === 'movsxd') {
        need(2);
        const [a, b] = ops;
        if (!gpr(a) || !rm(b)) throw err();
        const from = sizeOf(b);
        if (m === 'movsxd') {
            if ((from && from !== 4) || a.r.size < 8) throw err('invalid-size', 'invalid operand size.');
            return ins(a.r.size, [0x63], a.r, b);
        }
        if (!from) throw err('no-size', 'operand size not specified.');
        if (from >= a.r.size || from > 2) throw err('movsxd', 'invalid operand size.', { word: m });
        return ins(a.r.size, [0x0f, (m === 'movzx' ? 0xb6 : 0xbe) + (from === 2 ? 1 : 0)], a.r, b);
    }

    if (/^set/.test(m) && m.slice(3) in CONDITIONS) {
        need(1);
        if (!rm(ops[0])) throw err();
        if (sizeOf(ops[0]) > 1) throw err('sizes', 'operand sizes do not match.');
        return ins(1, [0x0f, 0x90 + CONDITIONS[m.slice(3)]], 0, ops[0]);
    }

    if (/^cmov/.test(m) && m.slice(4) in CONDITIONS) {
        need(2);
        const [a, b] = ops;
        const s = sized(a, b);
        if (!gpr(a) || !rm(b) || s === 1) throw err();
        return ins(s, [0x0f, 0x40 + CONDITIONS[m.slice(4)]], a.r, b);
    }

    if (m === 'bswap') {
        need(1);
        if (!gpr(ops[0]) || ops[0].r.size < 4) throw err('invalid-size', 'invalid operand size.');
        return short(ops[0].r.size, [0x0f, 0xc8], ops[0].r);
    }

    if (['bt', 'bts', 'btr', 'btc'].includes(m)) {
        need(2);
        const [a, b] = ops;
        const k = ['bt', 'bts', 'btr', 'btc'].indexOf(m);
        if (!rm(a)) throw err();
        if (b.kind === 'imm') return ins(wide(sized(a)), [0x0f, 0xba], 4 + k, a, le(b.v, 1));
        if (!gpr(b)) throw err();
        return ins(wide(sized(a, b)), [0x0f, 0xa3 + k * 8], b.r, a);
    }

    if (m === 'popcnt') {
        need(2);
        const [a, b] = ops;
        if (!gpr(a) || !rm(b)) throw err();
        const s = wide(sized(a, b));
        return ins(s, [0x0f, 0xb8], a.r, b, [], { w: s === 8, prefix: 0xf3 });
    }

    if (m === 'bsf' || m === 'bsr') {
        need(2);
        const [a, b] = ops;
        if (!gpr(a) || !rm(b)) throw err();
        return ins(wide(sized(a, b)), [0x0f, m === 'bsf' ? 0xbc : 0xbd], a.r, b);
    }

    if (m === 'xadd' || m === 'cmpxchg') {
        need(2);
        const [a, b] = ops;
        if (!gpr(b) || !rm(a)) throw err();
        const s = sized(a, b);
        return ins(s, [0x0f, (m === 'xadd' ? 0xc0 : 0xb0) + (s === 1 ? 0 : 1)], b.r, a);
    }

    if (m === 'shld' || m === 'shrd') {
        need(3);
        const [a, b, c] = ops;
        if (!gpr(b) || !rm(a)) throw err();
        const s = sized(a, b);
        wide(s);
        const op = m === 'shld' ? 0xa4 : 0xac;
        if (c.kind === 'reg' && c.r.name === 'cl') return ins(s, [0x0f, op + 1], b.r, a);
        return ins(s, [0x0f, op], b.r, a, le(c.v, 1));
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

    // ── Saltos ──
    const isJcc = /^j/.test(m) && m.slice(1) in CONDITIONS;
    const t = ops[0]?.kind === 'imm' ? ops[0] : null;
    if (m === 'call' || m === 'jmp' || isJcc) {
        need(1);
        if (!t) {
            if (isJcc || !rm(ops[0])) throw err();
            const s = sizeOf(ops[0]) || 8;
            if (s !== 8) throw err('jump64', 'invalid operand size.');
            return ins(s, [0xff], m === 'call' ? 2 : 4, ops[0], [], { w: false });
        }
        if (m === 'call') return [0xe8, ...le(t.v - (ctx.addr + 5n), 4)];
        const rel8 = t.v - (ctx.addr + 2n);
        if (t.jump === 'short' && !t.unknown && !ctx.shifted && !fits8(rel8)) throw err('range', 'relative jump out of range.');
        if (t.jump === 'short' || (t.jump !== 'near' && !ctx.isLong(ctx.site) && !(ctx.far && (rel8 >= 0n || !fits8(rel8))) && (t.unknown || ctx.shifted || fits8(rel8)))) {
            return [m === 'jmp' ? 0xeb : 0x70 + CONDITIONS[m.slice(1)], ...le(rel8, 1)];
        }
        if (t.jump !== 'near' && !ctx.far && !ctx.isLong(ctx.site)) ctx.setLong(ctx.site);
        if (m === 'jmp') return [0xe9, ...le(t.v - (ctx.addr + 5n), 4)];
        return [0x0f, 0x80 + CONDITIONS[m.slice(1)], ...le(t.v - (ctx.addr + 6n), 4)];
    }
    const LOOPS = { loop: 0xe2, loope: 0xe1, loopz: 0xe1, loopne: 0xe0, loopnz: 0xe0, jrcxz: 0xe3, jecxz: 0xe3 };
    if (m in LOOPS) {
        need(1);
        if (!t) throw err();
        const p = m === 'jecxz' ? [0x67] : [];
        const rel8 = t.v - (ctx.addr + BigInt(p.length) + 2n);
        if (!t.unknown && !ctx.shifted && !fits8(rel8)) throw err('range', 'relative jump out of range.');
        return [...p, LOOPS[m], ...le(rel8, 1)];
    }
    if (m === 'in' || m === 'out') {
        need(2);
        const [port, acc] = m === 'in' ? [ops[1], ops[0]] : [ops[0], ops[1]];
        const s = sizeOf(acc);
        const w = s === 1 ? 0 : 1;
        const p = s === 2 ? [0x66] : [];
        if (!gpr(acc) || acc.r.n !== 0 || s === 8) throw err();
        if (port.kind === 'imm') checkImm(port.v, 1, port.unknown);
        else if (port.kind !== 'reg' || port.r.name !== 'dx') throw err();
        return port.kind === 'reg' ? [...p, (m === 'in' ? 0xec : 0xee) + w] : [...p, (m === 'in' ? 0xe4 : 0xe6) + w, ...le(port.v, 1)];
    }

    throw new AsmError('illegal', 'illegal instruction.');
}

/** Las del anillo 0 en 64 bits (D139, fase 8): las direcciones van como en cualquier otra orden de 64 bits. */
function system64(m, ops, { ins, err, need }) {
    const RET = { iret: [0x48, 0xcf], iretd: [0xcf], iretq: [0x48, 0xcf], iretw: [0x66, 0xcf], retf: [0x48, 0xcb], retfd: [0xcb], retfq: [0x48, 0xcb] };
    if (m in RET) {
        need(0);
        return RET[m];
    }
    if ((m === 'jmp' || m === 'call') && ops[0]?.kind === 'far') throw err('far64', 'invalid operand.');
    if ((m === 'jmp' || m === 'call') && ops[0]?.kind === 'mem' && (ops[0].jump === 'far' || ops[0].size === 6)) {
        need(1);
        const s = ops[0].size || 10;
        if (![6, 10].includes(s)) throw err('invalid-size', 'invalid size of operand.');
        return ins({ 6: 4, 10: 8 }[s], [0xff], m === 'jmp' ? 5 : 3, ops[0]);
    }
    if (m in TABLES && ops[0]?.kind === 'mem') {
        need(1);
        return ins(4, [0x0f, TABLES[m][0]], TABLES[m][1], ops[0]);
    }
    const other = ops.find((o) => o.kind === 'mem');
    if (m === 'mov' && other && ops.some((o) => o.kind === 'reg' && o.r.cls === 'sreg')) {
        const seg = ops.find((o) => o.kind === 'reg').r;
        if (other.size && other.size !== 2) throw err('invalid-size', 'invalid size of operand.');
        return ins(4, [ops[0].kind === 'mem' ? 0x8c : 0x8e], { n: seg.n }, other);
    }
    if (!(m in SYSTEM) && !(m in TABLES) && m !== 'mov') return null;
    if (m === 'mov' && ops[0]?.kind === 'reg' && ops[0].r.cls === 'gpr' && ops[1]?.kind === 'reg' && ops[1].r.cls === 'sreg') { // mov rax, ds
        const { n, size } = ops[0].r;
        if (size === 1) throw err('invalid-size', 'invalid size of operand.');
        const rex = (size === 8 ? 0x48 : 0) | (n & 8 ? 0x41 : 0);
        return [...(size === 2 ? [0x66] : []), ...(rex ? [rex] : []), 0x8c, 0xc0 | (ops[1].r.n << 3) | (n & 7)];
    }
    return systemOrder(m, ops, { modrm: (reg, o) => [0xc0 | (reg << 3) | (o.r.n & 7)], segPrefix: () => [], opsz: () => [], natural: 4, err, need, long: true });
}
