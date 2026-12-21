// La CPU en modo largo (D139, fase 5): dieciséis registros de 64 bits (RAX a R15), el prefijo REX, las direcciones
// relativas a RIP y syscall. Parte de la de 32 bits (cpu.js): las cuentas de 1, 2 y 4 bytes son las mismas; las de
// 8 se hacen con BigInt. Los registros viven en un solo bloque que se mira de dos formas: `q` (enteros, BigInt) y
// `lo` (de a 4 bytes: lo[2n] es la mitad de abajo, EAX, y lo[2n + 1], la de arriba).

import { Fault, PERM } from './memory.js';
import { Cpu, signed } from './cpu.js';
import { Simd } from './simd.js';

export const REG64 = ['rax', 'rcx', 'rdx', 'rbx', 'rsp', 'rbp', 'rsi', 'rdi', 'r8', 'r9', 'r10', 'r11', 'r12', 'r13', 'r14', 'r15'];

const RAX = 0, RCX = 1, RDX = 2, RBX = 3, RSP = 4, RBP = 5, RSI = 6, RDI = 7;
const M64 = (1n << 64n) - 1n;
const S64 = 1n << 63n;
const TWO32 = 4294967296;
const BITS = { 1: 8, 2: 16, 4: 32, 8: 64 };
const u64 = (v) => BigInt.asUintN(64, v);
const s64 = (v) => BigInt.asIntN(64, v);

export class Cpu64 extends Simd(Cpu) {
    constructor(mem, system) {
        super(mem, system);
        this.bits = 64;
        this.q = new BigUint64Array(16);
        this.lo = new Uint32Array(this.q.buffer);
        this.r = null; // los de 32 bits no se usan acá: un descuido tiene que fallar, no dar un valor viejo
        this.rex = 0;
        this.op66 = false;
        this.initSimd();
    }

    // ── Registros ────────────────────────────────────────────────────────────────────────────────────────

    get(n, size) {
        if (size === 8) return this.q[n];
        if (size === 4) return this.lo[2 * n];
        if (size === 2) return this.lo[2 * n] & 0xffff;
        return n < 4 || n > 7 || this.rex ? this.lo[2 * n] & 0xff : (this.lo[2 * (n - 4)] >>> 8) & 0xff;
    }

    set(n, size, v) {
        if (size === 8) this.q[n] = v;
        else if (size === 4) {
            // La regla del modo largo: escribir EAX deja la mitad de arriba de RAX en 0 (con AX o AL no pasa).
            this.lo[2 * n] = v;
            this.lo[2 * n + 1] = 0;
        } else if (size === 2) this.lo[2 * n] = (this.lo[2 * n] & 0xffff0000) | (v & 0xffff);
        else if (n < 4 || n > 7 || this.rex) this.lo[2 * n] = (this.lo[2 * n] & 0xffffff00) | (v & 0xff);
        else this.lo[2 * (n - 4)] = (this.lo[2 * (n - 4)] & 0xffff00ff) | ((v & 0xff) << 8);
    }

    get sp() {
        return Number(this.q[RSP]);
    }

    saved() {
        return { q: BigUint64Array.from(this.q), x: this.x.u8.slice(), st: [...this.st], eflags: this.eflags, eip: this.eip };
    }

    /** El registro como número exacto para armar una dirección (negativo si tiene la mitad de arriba en FFFFFFFF). */
    addrOf(n) {
        const lo = this.lo[2 * n];
        const hi = this.lo[2 * n + 1];
        if (hi === 0) return lo;
        return hi >= 0x80000000 ? (hi - TWO32) * TWO32 + lo : hi * TWO32 + lo;
    }

    // ── Lectura de la orden ──────────────────────────────────────────────────────────────────────────────

    fetch8() {
        return this.mem.read8(this.eip++, PERM.X);
    }

    fetch(size) {
        if (size === 8) return u64(BigInt(signed(this.fetch(4), 4))); // en 64 bits el inmediato es de 32, con signo
        const v = this.mem.read(this.eip, size, PERM.X);
        this.eip += size;
        return v;
    }

    fetchSx(size) {
        const v = signed(this.fetch8(), 1);
        if (size === 8) return u64(BigInt(v));
        return size === 4 ? v >>> 0 : v & (size === 2 ? 0xffff : 0xff);
    }

    /** `imm`: los bytes de inmediato que siguen (RIP se cuenta desde el final de la orden). */
    modrm(imm = 0) {
        const b = this.fetch8();
        const mod = b >> 6;
        this.reg = ((b >> 3) & 7) | (this.rex & 4 ? 8 : 0);
        const low = b & 7;
        this.rm = low | (this.rex & 1 ? 8 : 0);
        this.ea = -1;
        if (mod === 3) return;
        let base = -1;
        let index = -1;
        let scale = 1;
        let disp = 0;
        if (low === 4) {
            const sib = this.fetch8();
            scale = 1 << (sib >> 6);
            index = ((sib >> 3) & 7) | (this.rex & 2 ? 8 : 0);
            if (index === 4) index = -1;
            if ((sib & 7) === 5 && mod === 0) disp = signed(this.fetch(4), 4);
            else base = (sib & 7) | (this.rex & 1 ? 8 : 0);
        } else if (low === 5 && mod === 0) {
            disp = signed(this.fetch(4), 4) + this.eip + imm; // relativa a RIP: a la orden que sigue
        } else base = this.rm;
        if (mod === 1) disp = this.fetchS8();
        else if (mod === 2) disp = signed(this.fetch(4), 4);
        this.mBase = base; this.mIndex = index; this.mScale = scale; this.mDisp = disp;
        if (this.addr32) {
            this.ea = ((base < 0 ? 0 : this.lo[2 * base]) + (index < 0 ? 0 : this.lo[2 * index] * scale) + disp) % TWO32;
            if (this.ea < 0) this.ea += TWO32;
            return;
        }
        let ea = disp;
        if (base >= 0) ea += this.addrOf(base);
        if (index >= 0) ea += this.addrOf(index) * scale;
        this.ea = ea < 0 ? (ea % 2 ** 64) + 2 ** 64 : ea; // una dirección «negativa» está arriba de todo, donde no hay nada
    }

    /** La dirección exacta, para lea (que hace cuentas de 64 bits, no solo direcciones). */
    exact() {
        if (this.addr32) return BigInt(this.ea);
        let v = BigInt(this.mDisp);
        if (this.mBase >= 0) v += this.q[this.mBase];
        if (this.mIndex >= 0) v += this.q[this.mIndex] * BigInt(this.mScale);
        return u64(v);
    }

    // ── La pila ──────────────────────────────────────────────────────────────────────────────────────────

    push(v, size = 8) {
        const sp = u64(this.q[RSP] - BigInt(size));
        this.mem.write(Number(sp), size, v);
        this.q[RSP] = sp;
    }

    pop(size = 8) {
        const v = this.mem.read(Number(this.q[RSP]), size);
        this.q[RSP] += BigInt(size);
        return v;
    }

    // ── Cuentas de 8 bytes (las demás, en cpu.js) ────────────────────────────────────────────────────────

    szp(r, size) {
        if (size !== 8) return super.szp(r, size);
        super.szp(Number(r & 0xffn), 1); // la paridad mira solo el byte de abajo
        this.zf = r === 0n ? 1 : 0;
        this.sf = r >= S64 ? 1 : 0;
    }

    alu(op, a, b, size) {
        if (size !== 8) return super.alu(op, a, b, size);
        let r;
        switch (op) {
            case 0: case 2: {
                const full = a + b + (op === 2 && this.cf ? 1n : 0n);
                r = u64(full);
                this.cf = full > M64 ? 1 : 0;
                this.of = ((a ^ r) & (b ^ r) & S64) ? 1 : 0;
                this.af = ((a ^ b ^ r) & 0x10n) ? 1 : 0;
                break;
            }
            case 3: case 5: case 7: {
                const full = a - b - (op === 3 && this.cf ? 1n : 0n);
                r = u64(full);
                this.cf = full < 0n ? 1 : 0;
                this.of = ((a ^ b) & (a ^ r) & S64) ? 1 : 0;
                this.af = ((a ^ b ^ r) & 0x10n) ? 1 : 0;
                break;
            }
            case 1: r = a | b; this.cf = this.of = this.af = 0; break;
            case 4: r = a & b; this.cf = this.of = this.af = 0; break;
            case 6: r = a ^ b; this.cf = this.of = this.af = 0; break;
        }
        this.szp(r, 8);
        return r;
    }

    inc(a, size, dec) {
        if (size !== 8) return super.inc(a, size, dec);
        const r = u64(dec ? a - 1n : a + 1n);
        this.of = dec ? (a === S64 ? 1 : 0) : (r === S64 ? 1 : 0);
        this.af = ((a ^ 1n ^ r) & 0x10n) ? 1 : 0;
        this.szp(r, 8);
        return r;
    }

    shift(op, a, count, size) {
        if (size !== 8) return super.shift(op, a, count, size);
        count &= 63;
        if (count === 0) return a;
        const c = BigInt(count);
        const top = (v) => (v >= S64 ? 1 : 0);
        let r = a;
        switch (op) {
            case 0:
                r = u64(a << c) | (a >> (64n - c));
                this.cf = Number(r & 1n);
                this.of = top(r) ^ this.cf;
                return r;
            case 1:
                r = (a >> c) | u64(a << (64n - c));
                this.cf = top(r);
                this.of = this.cf ^ Number((r >> 62n) & 1n);
                return r;
            case 2:
                for (let i = 0; i < count; i++) {
                    const out = top(r);
                    r = u64(r << 1n) | BigInt(this.cf);
                    this.cf = out;
                }
                this.of = top(r) ^ this.cf;
                return r;
            case 3:
                this.of = top(r) ^ this.cf;
                for (let i = 0; i < count; i++) {
                    const out = Number(r & 1n);
                    r = (r >> 1n) | (this.cf ? S64 : 0n);
                    this.cf = out;
                }
                return r;
            case 4: case 6:
                this.cf = Number((a >> (64n - c)) & 1n);
                r = u64(a << c);
                this.of = top(r) ^ this.cf;
                break;
            case 5:
                this.cf = Number((a >> (c - 1n)) & 1n);
                r = a >> c;
                this.of = top(a);
                break;
            case 7:
                this.cf = Number((s64(a) >> (c - 1n)) & 1n);
                r = u64(s64(a) >> c);
                this.of = 0;
                break;
        }
        this.af = 0;
        this.szp(r, 8);
        return r;
    }

    mul(src, size, isSigned) {
        if (size !== 8) return super.mul(src, size, isSigned);
        const a = this.q[RAX];
        const p = isSigned ? s64(a) * s64(src) : a * src;
        this.q[RAX] = u64(p);
        this.q[RDX] = u64(p >> 64n);
        this.cf = this.of = (isSigned ? s64(p) === p : this.q[RDX] === 0n) ? 0 : 1;
        this.szp(this.q[RAX], 8);
    }

    imul(a, b, size) {
        if (size !== 8) return super.imul(a, b, size);
        const p = s64(a) * s64(b);
        const r = u64(p);
        this.cf = this.of = s64(p) === p ? 0 : 1;
        this.szp(r, 8);
        return r;
    }

    div(src, size, isSigned) {
        if (size !== 8) return super.div(src, size, isSigned);
        let n = (this.q[RDX] << 64n) | this.q[RAX];
        let d = src;
        if (isSigned) {
            n = BigInt.asIntN(128, n);
            d = s64(d);
        }
        if (d === 0n) throw new Fault('SIGFPE', 'divide', this.start);
        const q = n / d;
        if (isSigned ? s64(q) !== q : q > M64) throw new Fault('SIGFPE', 'overflow', this.start);
        this.q[RAX] = u64(q);
        this.q[RDX] = u64(n % d);
    }

    // ── Cadenas ──────────────────────────────────────────────────────────────────────────────────────────

    string(op, size) {
        const step = BigInt(this.df ? -size : size);
        const rep = this.rep;
        const q = this.q;
        for (;;) {
            if (rep && q[RCX] === 0n) return;
            const si = Number(q[RSI]);
            const di = Number(q[RDI]);
            switch (op) {
                case 'movs': this.mem.write(di, size, this.mem.read(si, size)); break;
                case 'stos': this.mem.write(di, size, this.get(RAX, size)); break;
                case 'lods': this.set(RAX, size, this.mem.read(si, size)); break;
                case 'scas': this.alu(7, this.get(RAX, size), this.mem.read(di, size), size); break;
                case 'cmps': this.alu(7, this.mem.read(si, size), this.mem.read(di, size), size); break;
            }
            if (op === 'movs' || op === 'lods' || op === 'cmps') q[RSI] += step;
            if (op !== 'lods') q[RDI] += step;
            if (!rep) return;
            q[RCX] -= 1n;
            this.ticks++;
            if (op === 'scas' || op === 'cmps') {
                if (rep === 0xf3 && !this.zf) return;
                if (rep === 0xf2 && this.zf) return;
            }
            if (this.ticks > this.tickLimit) {
                this.eip = this.start;
                return;
            }
        }
    }

    jump(target) {
        this.eip = typeof target === 'bigint' ? Number(target) : target;
    }

    // ── Ejecutar una orden ───────────────────────────────────────────────────────────────────────────────

    step() {
        this.start = this.eip;
        this.ticks++;
        let size = 4;
        this.rep = 0;
        this.rex = 0;
        this.addr32 = false;
        this.op66 = false;
        let op;
        for (;;) {
            op = this.fetch8();
            if (op === 0x66) { size = 2; this.op66 = true; }
            else if (op === 0x67) this.addr32 = true;
            else if (op === 0xf2 || op === 0xf3) this.rep = op;
            else if (op === 0xf0 || op === 0x2e || op === 0x36 || op === 0x3e || op === 0x26 || op === 0x64 || op === 0x65) continue;
            else break;
        }
        if (op >= 0x40 && op <= 0x4f) { // el prefijo REX, pegado a la orden
            this.rex = op;
            if (op & 8) size = 8;
            op = this.fetch8();
        }
        const hiBit = this.rex & 1 ? 8 : 0;

        if (op < 0x40 && (op & 7) < 6) {
            const alu = op >> 3;
            const form = op & 7;
            if (form >= 4) {
                const sz = form === 4 ? 1 : size;
                const r = this.alu(alu, this.get(RAX, sz), this.fetch(sz), sz);
                if (alu !== 7) this.set(RAX, sz, r);
                return;
            }
            const sz = form & 1 ? size : 1;
            this.modrm();
            if (form < 2) {
                const r = this.alu(alu, this.readRM(sz), this.get(this.reg, sz), sz);
                if (alu !== 7) this.writeRM(sz, r);
            } else {
                const r = this.alu(alu, this.get(this.reg, sz), this.readRM(sz), sz);
                if (alu !== 7) this.set(this.reg, sz, r);
            }
            return;
        }
        const wide = size === 2 ? 2 : 8; // push, pop y compañía: de 8 bytes aunque no haya prefijo
        if (op >= 0x50 && op <= 0x57) { this.push(this.get((op & 7) | hiBit, wide), wide); return; }
        if (op >= 0x58 && op <= 0x5f) { const v = this.pop(wide); this.set((op & 7) | hiBit, wide, v); return; }
        if (op >= 0x70 && op <= 0x7f) {
            const d = this.fetchS8();
            if (this.cond(op & 0xf)) this.eip += d;
            return;
        }
        if (op >= 0x90 && op <= 0x97) {
            const n = (op & 7) | hiBit;
            if (n === 0) return; // nop
            const t = this.get(RAX, size);
            this.set(RAX, size, this.get(n, size));
            this.set(n, size, t);
            return;
        }
        if (op >= 0xb0 && op <= 0xb7) { this.set((op & 7) | hiBit, 1, this.fetch8()); return; }
        if (op >= 0xb8 && op <= 0xbf) {
            if (size === 8) {
                const v = this.mem.read(this.eip, 8, PERM.X);
                this.eip += 8;
                this.q[(op & 7) | hiBit] = v;
            } else this.set((op & 7) | hiBit, size, this.fetch(size));
            return;
        }

        const immSize = size === 8 ? 4 : size;
        switch (op) {
            case 0x0f: return this.twoByte(size);
            case 0x63: // movsxd
                this.modrm();
                this.set(this.reg, size, size === 8 ? u64(BigInt(signed(this.readRM(4), 4))) : this.readRM(size));
                return;
            case 0x68: this.push(this.fetch(wide), wide); return;
            case 0x6a: this.push(this.fetchSx(wide), wide); return;
            case 0x69: case 0x6b: {
                this.modrm(op === 0x6b ? 1 : immSize);
                const a = this.readRM(size);
                const b = op === 0x6b ? this.fetchSx(size) : this.fetch(size);
                this.set(this.reg, size, this.imul(a, b, size));
                return;
            }
            case 0x80: case 0x81: case 0x83: {
                const sz = op === 0x80 ? 1 : size;
                this.modrm(op === 0x81 ? immSize : 1);
                const alu = this.reg & 7;
                const a = this.readRM(sz);
                const b = op === 0x83 ? this.fetchSx(sz) : this.fetch(sz);
                const r = this.alu(alu, a, b, sz);
                if (alu !== 7) this.writeRM(sz, r);
                return;
            }
            case 0x84: case 0x85: {
                const sz = op === 0x84 ? 1 : size;
                this.modrm();
                this.alu(4, this.readRM(sz), this.get(this.reg, sz), sz);
                return;
            }
            case 0x86: case 0x87: {
                const sz = op === 0x86 ? 1 : size;
                this.modrm();
                const a = this.readRM(sz);
                this.writeRM(sz, this.get(this.reg, sz));
                this.set(this.reg, sz, a);
                return;
            }
            case 0x88: this.modrm(); this.writeRM(1, this.get(this.reg, 1)); return;
            case 0x89: this.modrm(); this.writeRM(size, this.get(this.reg, size)); return;
            case 0x8a: this.modrm(); this.set(this.reg, 1, this.readRM(1)); return;
            case 0x8b: this.modrm(); this.set(this.reg, size, this.readRM(size)); return;
            case 0x8d: {
                this.modrm();
                if (this.ea < 0) throw new Fault('SIGILL', 'illegal', this.start, 'lea con un registro');
                const v = this.exact();
                this.set(this.reg, size, size === 8 ? v : Number(v & 0xffffffffn));
                return;
            }
            case 0x8f: {
                // pop [rsp + x]: la dirección se calcula con RSP ya movido, como la CPU
                const before = this.q[RSP];
                const v = this.pop(wide);
                this.modrm();
                try {
                    this.writeRM(wide, v);
                } catch (e) {
                    this.q[RSP] = before;
                    throw e;
                }
                return;
            }
            case 0x98: // cbw / cwde / cdqe
                if (size === 8) this.q[RAX] = u64(BigInt(signed(this.lo[0], 4)));
                else if (size === 4) this.set(RAX, 4, signed(this.lo[0] & 0xffff, 2) >>> 0);
                else this.set(RAX, 2, signed(this.lo[0] & 0xff, 1) & 0xffff);
                return;
            case 0x99: { // cwd / cdq / cqo
                if (size === 8) this.q[RDX] = this.q[RAX] >= S64 ? M64 : 0n;
                else this.set(RDX, size, size === 4 ? (this.lo[0] & 0x80000000 ? 0xffffffff : 0) : this.lo[0] & 0x8000 ? 0xffff : 0);
                return;
            }
            case 0x9c: this.push(wide === 8 ? BigInt(this.eflags) : this.eflags & 0xffff, wide); return;
            case 0x9d: this.eflags = Number(this.pop(wide)); return;
            case 0x9e: { const r = this.rex; this.rex = 0; this.eflags = (this.eflags & 0xffffff00) | (this.get(4, 1) & 0xd5) | 2; this.rex = r; return; }
            case 0x9f: this.rex = 0; this.set(4, 1, this.eflags & 0xff); return;
            case 0xa0: case 0xa1: case 0xa2: case 0xa3: {
                const sz = op & 1 ? size : 1;
                const n = this.addr32 ? 4 : 8;
                const at = Number(this.mem.read(this.eip, n, PERM.X));
                this.eip += n;
                if (op < 0xa2) this.set(RAX, sz, this.mem.read(at, sz));
                else this.mem.write(at, sz, this.get(RAX, sz));
                return;
            }
            case 0xa4: this.string('movs', 1); return;
            case 0xa5: this.string('movs', size); return;
            case 0xa6: this.string('cmps', 1); return;
            case 0xa7: this.string('cmps', size); return;
            case 0xa8: this.alu(4, this.get(RAX, 1), this.fetch8(), 1); return;
            case 0xa9: this.alu(4, this.get(RAX, size), this.fetch(size), size); return;
            case 0xaa: this.string('stos', 1); return;
            case 0xab: this.string('stos', size); return;
            case 0xac: this.string('lods', 1); return;
            case 0xad: this.string('lods', size); return;
            case 0xae: this.string('scas', 1); return;
            case 0xaf: this.string('scas', size); return;
            case 0xc0: case 0xc1: case 0xd0: case 0xd1: case 0xd2: case 0xd3: {
                const sz = op & 1 ? size : 1;
                this.modrm(op <= 0xc1 ? 1 : 0);
                const a = this.readRM(sz);
                const count = op <= 0xc1 ? this.fetch8() : op <= 0xd1 ? 1 : this.lo[2 * RCX] & 0xff;
                this.writeRM(sz, this.shift(this.reg & 7, a, count, sz));
                return;
            }
            case 0xc2: { const n = this.fetch(2); this.jump(this.pop()); this.q[RSP] += BigInt(n); return; }
            case 0xc3: this.jump(this.pop()); return;
            case 0xc6: this.modrm(1); this.writeRM(1, this.fetch8()); return;
            case 0xc7: this.modrm(immSize); this.writeRM(size, this.fetch(size)); return;
            case 0xc8: {
                const bytes = this.fetch(2);
                const level = this.fetch8() & 31;
                this.push(this.q[RBP]);
                const frame = this.q[RSP];
                for (let i = 1; i < level; i++) {
                    this.q[RBP] -= 8n;
                    this.push(this.mem.read(Number(this.q[RBP]), 8));
                }
                if (level > 0) this.push(frame);
                this.q[RBP] = frame;
                this.q[RSP] -= BigInt(bytes);
                return;
            }
            case 0xc9: this.q[RSP] = this.q[RBP]; this.q[RBP] = this.pop(); return;
            case 0xc4: case 0xc5: return this.vex(op === 0xc4);
            case 0xd8: case 0xd9: case 0xda: case 0xdb: case 0xdc: case 0xdd: case 0xde: case 0xdf: return this.x87(op);
            case 0x9b: return; // fwait
            case 0xcc: throw new Fault('SIGTRAP', 'trap', this.start);
            case 0xcd: this.system.interrupt(this, this.fetch8()); return;
            case 0xd7: this.set(RAX, 1, this.mem.read(Number(u64(this.q[RBX] + BigInt(this.lo[0] & 0xff))), 1)); return;
            case 0xe0: case 0xe1: case 0xe2: case 0xe3: {
                const d = this.fetchS8();
                const sz = this.addr32 ? 4 : 8;
                if (op !== 0xe3) this.set(RCX, sz, sz === 8 ? u64(this.q[RCX] - 1n) : (this.lo[2] - 1) >>> 0);
                const zero = sz === 8 ? this.q[RCX] === 0n : this.lo[2] === 0;
                let go = op === 0xe3 ? zero : !zero;
                if (op === 0xe0) go = go && !this.zf;
                if (op === 0xe1) go = go && this.zf;
                if (go) this.eip += d;
                return;
            }
            case 0xe8: { const d = signed(this.fetch(4), 4); this.push(BigInt(this.eip)); this.eip += d; return; }
            case 0xe9: { const d = signed(this.fetch(4), 4); this.eip += d; return; }
            case 0xeb: { const d = this.fetchS8(); this.eip += d; return; }
            case 0xf5: this.cf ^= 1; return;
            case 0xf6: case 0xf7: return this.group3(op === 0xf6 ? 1 : size);
            case 0xf8: this.cf = 0; return;
            case 0xf9: this.cf = 1; return;
            case 0xfc: this.df = 0; return;
            case 0xfd: this.df = 1; return;
            case 0xfe:
                this.modrm();
                if ((this.reg & 7) > 1) break;
                this.writeRM(1, this.inc(this.readRM(1), 1, (this.reg & 7) === 1));
                return;
            case 0xff: return this.group5(size);
            case 0x6c: case 0x6d: case 0x6e: case 0x6f: case 0xf4: case 0xfa: case 0xfb: case 0xe4: case 0xe5: case 0xe6: case 0xe7: case 0xec: case 0xed: case 0xee: case 0xef:
                throw new Fault('SIGSEGV', 'privileged', this.start);
            case 0x60: case 0x61: throw new Fault('SIGILL', 'illegal', this.start, 'pushad y popad no existen en 64 bits');
        }
        throw new Fault('SIGILL', 'illegal', this.start);
    }

    group3(size) {
        // test lleva inmediato: hay que saberlo antes, por las direcciones relativas a RIP
        const kind = (this.mem.read8(this.eip, PERM.X) >> 3) & 7;
        this.modrm(kind < 2 ? (size === 8 ? 4 : size) : 0);
        const a = this.readRM(size);
        switch (kind) {
            case 0: case 1: this.alu(4, a, this.fetch(size), size); return;
            case 2: this.writeRM(size, size === 8 ? a ^ M64 : (~a & (size === 4 ? 0xffffffff : size === 2 ? 0xffff : 0xff)) >>> 0); return;
            case 3: this.writeRM(size, this.alu(5, size === 8 ? 0n : 0, a, size)); return;
            case 4: this.mul(a, size, false); return;
            case 5: this.mul(a, size, true); return;
            case 6: this.div(a, size, false); return;
            case 7: this.div(a, size, true); return;
        }
    }

    group5(size) {
        this.modrm();
        switch (this.reg & 7) {
            case 0: this.writeRM(size, this.inc(this.readRM(size), size, false)); return;
            case 1: this.writeRM(size, this.inc(this.readRM(size), size, true)); return;
            case 2: { const t = this.readRM(8); this.push(BigInt(this.eip)); this.jump(t); return; }
            case 4: this.jump(this.readRM(8)); return;
            case 6: { const w = size === 2 ? 2 : 8; this.push(this.readRM(w), w); return; }
        }
        throw new Fault('SIGILL', 'illegal', this.start);
    }

    twoByte(size) {
        const op = this.fetch8();
        if (op === 0x38 || op === 0x3a) {
            if (this.simd(op === 0x38 ? 2 : 3, this.fetch8())) return;
            throw new Fault('SIGILL', 'illegal', this.start, 'una orden SSE que el tablero todavía no tiene');
        }
        // Las SSE están en los códigos 10h a 17h, 28h a 2Fh, 50h a 7Fh, C2h, C6h y D0h a FFh (simd.js)
        if ((op < 0x30 ? op >= 0x10 && op !== 0x1e && op !== 0x1f : (op >= 0x50 && op < 0x80) || op === 0xc6 || op >= 0xd0) && this.simd(1, op)) return;
        if (op >= 0x80 && op <= 0x8f) {
            const d = signed(this.fetch(4), 4);
            if (this.cond(op & 0xf)) this.eip += d;
            return;
        }
        if (op >= 0x90 && op <= 0x9f) { this.modrm(); this.writeRM(1, this.cond(op & 0xf) ? 1 : 0); return; }
        if (op >= 0x40 && op <= 0x4f) {
            this.modrm();
            const v = this.readRM(size);
            // Con 32 bits, la mitad de arriba se limpia aunque la condición no se cumpla (como la CPU).
            this.set(this.reg, size, this.cond(op & 0xf) ? v : this.get(this.reg, size));
            return;
        }
        if (op >= 0xc8 && op <= 0xcf) {
            const n = (op & 7) | (this.rex & 1 ? 8 : 0);
            let v = this.q[n];
            const bytes = size === 8 ? 8 : 4;
            let r = 0n;
            for (let i = 0; i < bytes; i++) {
                r = (r << 8n) | (v & 0xffn);
                v >>= 8n;
            }
            this.q[n] = r;
            return;
        }
        switch (op) {
            case 0x05: this.system.syscall(this); return;
            case 0x01:
                if (this.fetch8() !== 0xd0) break;
                this.set(RAX, 4, 7); this.set(RDX, 4, 0); return; // xgetbv: el sistema guarda los XMM y los YMM
            case 0xae: this.fetch8(); return; // lfence, mfence, sfence
            case 0x0b: throw new Fault('SIGILL', 'illegal', this.start, 'ud2');
            case 0x1e: case 0x1f: this.modrm(); return; // endbr64 y nop largo
            case 0x31: this.set(RAX, 4, this.ticks >>> 0); this.set(RDX, 4, Math.floor(this.ticks / TWO32) >>> 0); return;
            case 0xa2: this.cpuid(); return;
            case 0xa3: case 0xab: case 0xb3: case 0xbb:
                this.modrm();
                return this.bitOp([0xa3, 0xab, 0xb3, 0xbb].indexOf(op), this.get(this.reg, size), size, true);
            case 0xba:
                this.modrm(1);
                if ((this.reg & 7) < 4) break;
                return this.bitOp((this.reg & 7) - 4, this.fetch8(), size, false);
            case 0xa4: case 0xa5: case 0xac: case 0xad: {
                this.modrm(op & 1 ? 0 : 1);
                const count = (op & 1 ? this.lo[2 * RCX] & 0xff : this.fetch8()) & (size === 8 ? 63 : 31);
                if (count === 0) return;
                const B = BigInt(BITS[size]);
                const a = BigInt(this.readRM(size));
                const b = BigInt(this.get(this.reg, size));
                const c = BigInt(count);
                let r;
                if (op <= 0xa5) {
                    r = BigInt.asUintN(BITS[size], (((a << B) | b) << c) >> B);
                    this.cf = Number((a >> (B - c)) & 1n);
                } else {
                    r = BigInt.asUintN(BITS[size], ((b << B) | a) >> c);
                    this.cf = Number((a >> (c - 1n)) & 1n);
                }
                this.of = Number(((r ^ a) >> (B - 1n)) & 1n);
                const v = size === 8 ? r : Number(r);
                this.szp(v, size);
                this.writeRM(size, v);
                return;
            }
            case 0xaf: this.modrm(); this.set(this.reg, size, this.imul(this.get(this.reg, size), this.readRM(size), size)); return;
            case 0xb0: case 0xb1: {
                const sz = op === 0xb0 ? 1 : size;
                this.modrm();
                const dest = this.readRM(sz);
                this.alu(7, this.get(RAX, sz), dest, sz);
                if (this.zf) this.writeRM(sz, this.get(this.reg, sz));
                else this.set(RAX, sz, dest);
                return;
            }
            case 0xb6: case 0xb7: {
                this.modrm();
                const v = this.readRM(op === 0xb6 ? 1 : 2);
                this.set(this.reg, size, size === 8 ? BigInt(v) : v);
                return;
            }
            case 0xbe: case 0xbf: {
                this.modrm();
                const from = op === 0xbe ? 1 : 2;
                const v = signed(this.readRM(from), from);
                this.set(this.reg, size, size === 8 ? u64(BigInt(v)) : size === 4 ? v >>> 0 : v & 0xffff);
                return;
            }
            case 0xb8: { // popcnt: cuántos bits están en 1
                if (this.rep !== 0xf3) break;
                this.modrm();
                let v = BigInt(this.readRM(size));
                let n = 0;
                for (; v; v >>= 1n) n += Number(v & 1n);
                this.set(this.reg, size, size === 8 ? BigInt(n) : n);
                this.zf = n ? 0 : 1;
                this.cf = this.of = this.sf = this.pf = this.af = 0;
                return;
            }
            case 0xbc: case 0xbd: {
                this.modrm();
                const v = BigInt(this.readRM(size));
                if (v === 0n) { this.zf = 1; return; }
                this.zf = 0;
                const bits = v.toString(2);
                const i = op === 0xbc ? bits.length - 1 - bits.lastIndexOf('1') : bits.length - 1;
                this.set(this.reg, size, size === 8 ? BigInt(i) : i);
                return;
            }
            case 0xc0: case 0xc1: {
                const sz = op === 0xc0 ? 1 : size;
                this.modrm();
                const a = this.readRM(sz);
                const r = this.alu(0, a, this.get(this.reg, sz), sz);
                this.set(this.reg, sz, a);
                this.writeRM(sz, r);
                return;
            }
        }
        throw new Fault('SIGILL', 'illegal', this.start, op >= 0x10 && op <= 0xfe ? 'una orden SSE que el tablero todavía no tiene' : '');
    }

    bitOp(kind, bit, size, fromReg) {
        let at = this.ea;
        let b = BigInt(bit);
        const bits = BigInt(BITS[size]);
        let v;
        if (at >= 0 && fromReg) {
            // Con un registro, el número de bit puede salirse del dato: se mueve la dirección.
            b = BigInt.asIntN(BITS[size], b);
            at += Number(b >> 3n);
            b &= 7n;
            size = 1;
        } else b &= bits - 1n;
        v = BigInt(at < 0 ? this.get(this.rm, size) : this.mem.read(at, size));
        const mask = 1n << b;
        this.cf = v & mask ? 1 : 0;
        if (kind === 0) return;
        const r = kind === 1 ? v | mask : kind === 2 ? v & ~mask : v ^ mask;
        const out = size === 8 ? r : Number(r);
        if (at < 0) this.set(this.rm, size, out);
        else this.mem.write(at, size, out);
    }

    /** La CPU se presenta (D139, fase 7): una Supernova con todo hasta AVX2; no tiene FMA ni AVX-512. */
    cpuid() {
        const text = (s) => [...s].reduce((v, ch, i) => v + ch.charCodeAt(0) * 2 ** (8 * i), 0);
        const put = (a, b, c, d) => [[RAX, a], [RBX, b], [RCX, c], [RDX, d]].forEach(([n, v]) => this.set(n, 4, v >>> 0));
        const bits = (...list) => list.reduce((v, b) => v + 2 ** b, 0);
        const leaf = this.lo[0];
        const sub = this.lo[2 * RCX];
        if (leaf === 0) put(7, text('Cons'), text('cion'), text('tela'));
        else if (leaf === 1) put(0x000806ec, 0x00080800, bits(0, 9, 19, 20, 23, 27, 28), bits(0, 4, 8, 15, 19, 23, 24, 25, 26)); // SSE3, SSSE3, SSE4.1, SSE4.2, POPCNT, OSXSAVE, AVX | …, SSE, SSE2
        else if (leaf === 7 && sub === 0) put(0, bits(5), 0, 0); // AVX2
        else if (leaf === 0x80000000) put(0x80000004, 0, 0, 0);
        else if (leaf === 0x80000001) put(0, 0, 0, bits(11, 20, 29)); // el bit 29: modo largo
        else if (leaf >= 0x80000002 && leaf <= 0x80000004) {
            const name = 'Supernova de la Constelacion, 16 nanobots'.padEnd(48, '\0').slice(16 * (leaf - 0x80000002));
            put(text(name.slice(0, 4)), text(name.slice(4, 8)), text(name.slice(8, 12)), text(name.slice(12, 16)));
        } else put(0, 0, 0, 0);
    }
}
