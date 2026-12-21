// La CPU x86 de la Constelación (D139): ejecuta los bytes de máquina de verdad (los que arma fasm o nuestro
// ensamblador), en modo usuario de 32 bits. La de 64 bits (cpu64.js) parte de esta. Las banderas se calculan en cada orden, como en el tablero del Gólem.

import { Fault, PERM } from './memory.js';

export const REG32 = ['eax', 'ecx', 'edx', 'ebx', 'esp', 'ebp', 'esi', 'edi'];
export const REG16 = ['ax', 'cx', 'dx', 'bx', 'sp', 'bp', 'si', 'di'];
export const REG8 = ['al', 'cl', 'dl', 'bl', 'ah', 'ch', 'dh', 'bh'];
export const FLAG_BITS = { cf: 0, pf: 2, af: 4, zf: 6, sf: 7, tf: 8, if: 9, df: 10, of: 11 };

const MASK = { 1: 0xff, 2: 0xffff, 4: 0xffffffff };
const SIGN = { 1: 0x80, 2: 0x8000, 4: 0x80000000 };
const BITS = { 1: 8, 2: 16, 4: 32 };

const PARITY = new Uint8Array(256);
for (let i = 0; i < 256; i++) {
    let b = i;
    let n = 0;
    while (b) {
        n += b & 1;
        b >>= 1;
    }
    PARITY[i] = n % 2 === 0 ? 1 : 0;
}

/** Con signo: el valor sin signo de `size` bytes pasado a negativo si corresponde. */
export function signed(v, size) {
    return v & SIGN[size] ? v - MASK[size] - 1 : v;
}

const EAX = 0, ECX = 1, EDX = 2, EBX = 3, ESP = 4, EBP = 5, ESI = 6, EDI = 7;

export class Cpu {
    /**
     * @param {import('./memory.js').Memory} mem
     * @param {{ interrupt(cpu, n): void, syscall?(cpu): void }} system
     */
    constructor(mem, system) {
        this.mem = mem;
        this.system = system;
        this.r = new Uint32Array(16);
        this.bits = 32;
        this.eip = 0;
        this.cf = 0; this.pf = 0; this.af = 0; this.zf = 0; this.sf = 0; this.of = 0; this.df = 0; this.tf = 0;
        this.ticks = 0; // órdenes ejecutadas (el reloj de rdtsc)
        this.start = 0; // dirección de la orden que se está ejecutando
    }

    // ── Registros ────────────────────────────────────────────────────────────────────────────────────────

    get(n, size) {
        if (size === 4) return this.r[n];
        if (size === 2) return this.r[n] & 0xffff;
        return n < 4 ? this.r[n] & 0xff : (this.r[n - 4] >>> 8) & 0xff;
    }

    set(n, size, v) {
        if (size === 4) this.r[n] = v;
        else if (size === 2) this.r[n] = (this.r[n] & 0xffff0000) | (v & 0xffff);
        else if (n < 4) this.r[n] = (this.r[n] & 0xffffff00) | (v & 0xff);
        else this.r[n - 4] = (this.r[n - 4] & 0xffff00ff) | ((v & 0xff) << 8);
    }

    /** Dónde está la punta de la pila (un número de JavaScript, en los dos tamaños). */
    get sp() {
        return this.r[4];
    }

    /** Los registros y las banderas de este momento. */
    saved() {
        return { r: Uint32Array.from(this.r), eflags: this.eflags, eip: this.eip };
    }

    get eflags() {
        return (this.cf | 2 | (this.pf << 2) | (this.af << 4) | (this.zf << 6) | (this.sf << 7) | (this.tf << 8)
            | (1 << 9) | (this.df << 10) | (this.of << 11)) >>> 0;
    }

    set eflags(v) {
        this.cf = v & 1; this.pf = (v >> 2) & 1; this.af = (v >> 4) & 1; this.zf = (v >> 6) & 1;
        this.sf = (v >> 7) & 1; this.df = (v >> 10) & 1; this.of = (v >> 11) & 1;
    }

    // ── Lectura de la orden ──────────────────────────────────────────────────────────────────────────────

    fetch8() {
        const b = this.mem.read8(this.eip, PERM.X);
        this.eip = (this.eip + 1) >>> 0;
        return b;
    }

    fetch(size) {
        const v = this.mem.read(this.eip, size, PERM.X);
        this.eip = (this.eip + size) >>> 0;
        return v;
    }

    fetchS8() {
        return signed(this.fetch8(), 1);
    }

    /** Un inmediato de 8 bits extendido con signo al tamaño de la operación (sin signo, como los registros). */
    fetchSx(size) {
        return (this.fetchS8() & MASK[size]) >>> 0;
    }

    /** Lee el byte ModR/M (y el SIB y el desplazamiento): deja this.reg, this.rm y this.ea (-1 = registro). */
    modrm() {
        const b = this.fetch8();
        const mod = b >> 6;
        this.reg = (b >> 3) & 7;
        this.rm = b & 7;
        if (mod === 3) {
            this.ea = -1;
            return;
        }
        if (this.addr16) throw new Fault('SIGILL', 'illegal', this.start, 'direcciones de 16 bits (prefijo 67h)');
        let addr = 0;
        if (this.rm === 4) {
            const sib = this.fetch8();
            const scale = sib >> 6;
            const index = (sib >> 3) & 7;
            const base = sib & 7;
            if (base === 5 && mod === 0) addr = this.fetch(4);
            else addr = this.r[base];
            if (index !== 4) addr += this.r[index] * (1 << scale);
        } else if (this.rm === 5 && mod === 0) {
            addr = this.fetch(4);
        } else {
            addr = this.r[this.rm];
        }
        if (mod === 1) addr += this.fetchS8();
        else if (mod === 2) addr += signed(this.fetch(4), 4);
        this.ea = addr >>> 0;
    }

    readRM(size) {
        return this.ea < 0 ? this.get(this.rm, size) : this.mem.read(this.ea, size);
    }

    writeRM(size, v) {
        if (this.ea < 0) this.set(this.rm, size, v);
        else this.mem.write(this.ea, size, v);
    }

    // ── La pila ──────────────────────────────────────────────────────────────────────────────────────────

    push(v, size = 4) {
        const sp = (this.r[ESP] - size) >>> 0;
        this.mem.write(sp, size, v);
        this.r[ESP] = sp;
    }

    pop(size = 4) {
        const v = this.mem.read(this.r[ESP], size);
        this.r[ESP] = (this.r[ESP] + size) >>> 0;
        return v;
    }

    // ── Banderas ─────────────────────────────────────────────────────────────────────────────────────────

    szp(r, size) {
        this.zf = r === 0 ? 1 : 0;
        this.sf = r & SIGN[size] ? 1 : 0;
        this.pf = PARITY[r & 0xff];
    }

    /** Las ocho operaciones de la ALU (el orden del código de máquina: add or adc sbb and sub xor cmp). */
    alu(op, a, b, size) {
        const m = MASK[size];
        const s = SIGN[size];
        let r;
        switch (op) {
            case 0: case 2: { // add, adc
                const c = op === 2 ? this.cf : 0;
                const full = a + b + c;
                r = full % (m + 1);
                this.cf = full > m ? 1 : 0;
                this.of = ((a ^ r) & (b ^ r) & s) ? 1 : 0;
                this.af = ((a ^ b ^ r) & 0x10) ? 1 : 0;
                break;
            }
            case 3: case 5: case 7: { // sbb, sub, cmp
                const c = op === 3 ? this.cf : 0;
                const full = a - b - c;
                r = full < 0 ? full + m + 1 : full;
                this.cf = full < 0 ? 1 : 0;
                this.of = ((a ^ b) & (a ^ r) & s) ? 1 : 0;
                this.af = ((a ^ b ^ r) & 0x10) ? 1 : 0;
                break;
            }
            case 1: r = (a | b) >>> 0; this.cf = 0; this.of = 0; this.af = 0; break;
            case 4: r = (a & b) >>> 0; this.cf = 0; this.of = 0; this.af = 0; break;
            case 6: r = (a ^ b) >>> 0; this.cf = 0; this.of = 0; this.af = 0; break;
        }
        r = size === 4 ? r >>> 0 : r & m;
        this.szp(r, size);
        return r;
    }

    inc(a, size, dec) {
        const m = MASK[size];
        const r = dec ? (a === 0 ? m : a - 1) : (a === m ? 0 : a + 1);
        this.of = dec ? (a === SIGN[size] ? 1 : 0) : (r === SIGN[size] ? 1 : 0);
        this.af = ((a ^ 1 ^ r) & 0x10) ? 1 : 0;
        this.szp(r, size);
        return r;
    }

    /** rol ror rcl rcr shl shr sal sar, con la cantidad ya enmascarada a 5 bits. */
    shift(op, a, count, size) {
        count &= 0x1f;
        if (count === 0) return a;
        const bits = BITS[size];
        const m = MASK[size];
        const s = SIGN[size];
        let r = a;
        switch (op) {
            case 0: // rol
                for (let i = 0; i < count; i++) r = ((r * 2) & m) | (r & s ? 1 : 0);
                r >>>= 0;
                this.cf = r & 1;
                this.of = ((r & s) ? 1 : 0) ^ this.cf;
                return r;
            case 1: // ror
                for (let i = 0; i < count; i++) r = ((r >>> 1) | ((r & 1) ? s : 0)) >>> 0;
                this.cf = r & s ? 1 : 0;
                this.of = this.cf ^ ((r & (s >>> 1)) ? 1 : 0);
                return r;
            case 2: { // rcl
                const n = count % (bits + 1);
                for (let i = 0; i < n; i++) {
                    const out = r & s ? 1 : 0;
                    r = (((r * 2) & m) | this.cf) >>> 0;
                    this.cf = out;
                }
                this.of = ((r & s) ? 1 : 0) ^ this.cf;
                return r;
            }
            case 3: { // rcr
                const n = count % (bits + 1);
                this.of = ((r & s) ? 1 : 0) ^ this.cf;
                for (let i = 0; i < n; i++) {
                    const out = r & 1;
                    r = ((r >>> 1) | (this.cf ? s : 0)) >>> 0;
                    this.cf = out;
                }
                return r;
            }
            case 4: case 6: // shl / sal
                for (let i = 0; i < count; i++) {
                    this.cf = r & s ? 1 : 0;
                    r = (r * 2) & m;
                }
                r >>>= 0;
                this.of = ((r & s) ? 1 : 0) ^ this.cf;
                break;
            case 5: // shr
                for (let i = 0; i < count; i++) {
                    this.cf = r & 1;
                    r >>>= 1;
                }
                this.of = a & s ? 1 : 0;
                break;
            case 7: { // sar
                const neg = a & s;
                for (let i = 0; i < count; i++) {
                    this.cf = r & 1;
                    r = ((r >>> 1) | neg) >>> 0;
                }
                this.of = 0;
                break;
            }
        }
        this.af = 0;
        this.szp(r, size);
        return r;
    }

    cond(c) {
        switch (c) {
            case 0x0: return this.of;
            case 0x1: return !this.of;
            case 0x2: return this.cf;
            case 0x3: return !this.cf;
            case 0x4: return this.zf;
            case 0x5: return !this.zf;
            case 0x6: return this.cf || this.zf;
            case 0x7: return !this.cf && !this.zf;
            case 0x8: return this.sf;
            case 0x9: return !this.sf;
            case 0xa: return this.pf;
            case 0xb: return !this.pf;
            case 0xc: return this.sf !== this.of;
            case 0xd: return this.sf === this.of;
            case 0xe: return this.zf || this.sf !== this.of;
            case 0xf: return !this.zf && this.sf === this.of;
        }
        return false;
    }

    jump(target) {
        this.eip = target >>> 0;
    }

    // ── Multiplicar y dividir (con BigInt: el resultado ocupa el doble) ─────────────────────────────────

    mul(src, size, isSigned) {
        const bits = BigInt(BITS[size]);
        const a = this.get(EAX, size);
        const p = isSigned ? BigInt(signed(a, size)) * BigInt(signed(src, size)) : BigInt(a) * BigInt(src);
        const lo = Number(BigInt.asUintN(BITS[size], p));
        const hi = Number(BigInt.asUintN(BITS[size], p >> bits));
        if (size === 1) this.set(EAX, 2, (hi << 8) | lo);
        else {
            this.set(EAX, size, lo);
            this.set(EDX, size, hi);
        }
        const fits = isSigned ? BigInt.asIntN(BITS[size], p) === p : hi === 0;
        this.cf = this.of = fits ? 0 : 1;
        this.szp(lo, size);
    }

    imul(a, b, size) {
        const p = BigInt(signed(a, size)) * BigInt(signed(b, size));
        const r = Number(BigInt.asUintN(BITS[size], p));
        this.cf = this.of = BigInt.asIntN(BITS[size], p) === p ? 0 : 1;
        this.szp(r, size);
        return r;
    }

    div(src, size, isSigned) {
        const bits = BITS[size];
        let n;
        if (size === 1) n = BigInt(this.get(EAX, 2));
        else n = (BigInt(this.get(EDX, size)) << BigInt(bits)) | BigInt(this.get(EAX, size));
        let d = BigInt(src);
        if (isSigned) {
            n = BigInt.asIntN(bits * 2, n);
            d = BigInt.asIntN(bits, d);
        }
        if (d === 0n) throw new Fault('SIGFPE', 'divide', this.start);
        const q = n / d;
        const rem = n % d;
        const ok = isSigned ? BigInt.asIntN(bits, q) === q : q <= BigInt(MASK[size]);
        if (!ok) throw new Fault('SIGFPE', 'overflow', this.start);
        const qv = Number(BigInt.asUintN(bits, q));
        const rv = Number(BigInt.asUintN(bits, rem));
        if (size === 1) this.set(EAX, 2, (rv << 8) | qv);
        else {
            this.set(EAX, size, qv);
            this.set(EDX, size, rv);
        }
    }

    // ── Cadenas ──────────────────────────────────────────────────────────────────────────────────────────

    string(op, size) {
        const step = this.df ? -size : size;
        const rep = this.rep;
        const count = () => this.r[ECX];
        // Con rep, una vuelta por paso del tablero no hace falta: se ejecutan todas (con tope en el reloj).
        for (;;) {
            if (rep && count() === 0) return;
            switch (op) {
                case 'movs': this.mem.write(this.r[EDI], size, this.mem.read(this.r[ESI], size)); break;
                case 'stos': this.mem.write(this.r[EDI], size, this.get(EAX, size)); break;
                case 'lods': this.set(EAX, size, this.mem.read(this.r[ESI], size)); break;
                case 'scas': this.alu(7, this.get(EAX, size), this.mem.read(this.r[EDI], size), size); break;
                case 'cmps': this.alu(7, this.mem.read(this.r[ESI], size), this.mem.read(this.r[EDI], size), size); break;
            }
            if (op === 'movs' || op === 'lods' || op === 'cmps') this.r[ESI] = (this.r[ESI] + step) >>> 0;
            if (op !== 'lods') this.r[EDI] = (this.r[EDI] + step) >>> 0;
            if (!rep) return;
            this.r[ECX] = (this.r[ECX] - 1) >>> 0;
            this.ticks++;
            if (op === 'scas' || op === 'cmps') {
                if (rep === 0xf3 && !this.zf) return; // repe: corta al primer distinto
                if (rep === 0xf2 && this.zf) return; // repne: corta al primer igual
            }
            if (this.ticks > this.tickLimit) {
                // Se sigue en el próximo paso: la orden se repite desde donde quedó.
                this.eip = this.start;
                return;
            }
        }
    }

    // ── Ejecutar una orden ───────────────────────────────────────────────────────────────────────────────

    step() {
        this.start = this.eip;
        this.ticks++;
        let size = 4;
        this.rep = 0;
        this.addr16 = false;
        let op;
        for (;;) {
            op = this.fetch8();
            if (op === 0x66) size = 2;
            else if (op === 0x67) this.addr16 = true;
            else if (op === 0xf2 || op === 0xf3) this.rep = op;
            else if (op === 0xf0 || op === 0x2e || op === 0x36 || op === 0x3e || op === 0x26 || op === 0x64 || op === 0x65) continue;
            else break;
        }
        return this.exec(op, size);
    }

    /** La orden, ya leídos los prefijos (la PC sin sistema, ring0.js, los lee a su manera). */
    exec(op, size) {
        // 00–3F: las ocho operaciones de la ALU en sus seis formas
        if (op < 0x40 && (op & 7) < 6) {
            const alu = op >> 3;
            const form = op & 7;
            if (form === 4 || form === 5) {
                const sz = form === 4 ? 1 : size;
                const r = this.alu(alu, this.get(EAX, sz), this.fetch(sz), sz);
                if (alu !== 7) this.set(EAX, sz, r);
                return;
            }
            const sz = form & 1 ? size : 1;
            this.modrm();
            if (form < 2) { // r/m, reg
                const r = this.alu(alu, this.readRM(sz), this.get(this.reg, sz), sz);
                if (alu !== 7) this.writeRM(sz, r);
            } else { // reg, r/m
                const r = this.alu(alu, this.get(this.reg, sz), this.readRM(sz), sz);
                if (alu !== 7) this.set(this.reg, sz, r);
            }
            return;
        }

        if (op >= 0x40 && op <= 0x4f) { // inc / dec reg
            const n = op & 7;
            this.set(n, size, this.inc(this.get(n, size), size, op >= 0x48));
            return;
        }
        if (op >= 0x50 && op <= 0x57) { this.push(this.get(op & 7, size), size); return; }
        if (op >= 0x58 && op <= 0x5f) { const v = this.pop(size); this.set(op & 7, size, v); return; }
        if (op >= 0x70 && op <= 0x7f) {
            const d = this.fetchS8();
            if (this.cond(op & 0xf)) this.jump(this.eip + d);
            return;
        }
        if (op >= 0x91 && op <= 0x97) {
            const n = op & 7;
            const t = this.get(EAX, size);
            this.set(EAX, size, this.get(n, size));
            this.set(n, size, t);
            return;
        }
        if (op >= 0xb0 && op <= 0xb7) { this.set(op & 7, 1, this.fetch8()); return; }
        if (op >= 0xb8 && op <= 0xbf) { this.set(op & 7, size, this.fetch(size)); return; }

        switch (op) {
            case 0x0f: return this.twoByte(size);
            case 0x60: { // pushad
                const sp = this.r[ESP];
                for (let n = 0; n < 8; n++) this.push(n === ESP ? sp : this.get(n, size), size);
                return;
            }
            case 0x61: // popad
                for (let n = 7; n >= 0; n--) {
                    const v = this.pop(size);
                    if (n !== ESP) this.set(n, size, v);
                }
                return;
            case 0x68: this.push(this.fetch(size), size); return;
            case 0x6a: this.push(this.fetchSx(size), size); return;
            case 0x69: case 0x6b: {
                this.modrm();
                const a = this.readRM(size);
                const b = op === 0x6b ? this.fetchSx(size) : this.fetch(size);
                this.set(this.reg, size, this.imul(a, b, size));
                return;
            }
            case 0x80: case 0x81: case 0x83: {
                const sz = op === 0x80 ? 1 : size;
                this.modrm();
                const alu = this.reg;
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
            case 0x8d:
                this.modrm();
                if (this.ea < 0) throw new Fault('SIGILL', 'illegal', this.start, 'lea con un registro');
                this.set(this.reg, size, this.ea);
                return;
            case 0x8f: { this.modrm(); const v = this.pop(size); this.writeRM(size, v); return; }
            case 0x90: return;
            case 0x98: // cwde / cbw
                if (size === 4) this.r[EAX] = signed(this.r[EAX] & 0xffff, 2) >>> 0;
                else this.set(EAX, 2, signed(this.r[EAX] & 0xff, 1) & 0xffff);
                return;
            case 0x99: // cdq / cwd
                this.set(EDX, size, this.get(EAX, size) & SIGN[size] ? MASK[size] : 0);
                return;
            case 0x9c: this.push(this.eflags & MASK[size], size); return;
            case 0x9d: { const f = this.pop(size); this.eflags = size === 2 ? (this.eflags & 0xffff0000) | f : f; return; }
            case 0x9e: this.eflags = (this.eflags & 0xffffff00) | (this.get(4, 1) & 0xd5) | 2; return; // sahf
            case 0x9f: this.set(4, 1, this.eflags & 0xff); return; // lahf
            case 0xa0: this.set(EAX, 1, this.mem.read(this.fetch(4), 1)); return;
            case 0xa1: this.set(EAX, size, this.mem.read(this.fetch(4), size)); return;
            case 0xa2: this.mem.write(this.fetch(4), 1, this.get(EAX, 1)); return;
            case 0xa3: this.mem.write(this.fetch(4), size, this.get(EAX, size)); return;
            case 0xa4: this.string('movs', 1); return;
            case 0xa5: this.string('movs', size); return;
            case 0xa6: this.string('cmps', 1); return;
            case 0xa7: this.string('cmps', size); return;
            case 0xa8: this.alu(4, this.get(EAX, 1), this.fetch8(), 1); return;
            case 0xa9: this.alu(4, this.get(EAX, size), this.fetch(size), size); return;
            case 0xaa: this.string('stos', 1); return;
            case 0xab: this.string('stos', size); return;
            case 0xac: this.string('lods', 1); return;
            case 0xad: this.string('lods', size); return;
            case 0xae: this.string('scas', 1); return;
            case 0xaf: this.string('scas', size); return;
            case 0xc0: case 0xc1: case 0xd0: case 0xd1: case 0xd2: case 0xd3: {
                const sz = op & 1 ? size : 1;
                this.modrm();
                const a = this.readRM(sz);
                const count = op <= 0xc1 ? this.fetch8() : op <= 0xd1 ? 1 : this.get(ECX, 1);
                this.writeRM(sz, this.shift(this.reg, a, count, sz));
                return;
            }
            case 0xc2: { const n = this.fetch(2); this.jump(this.pop()); this.r[ESP] = (this.r[ESP] + n) >>> 0; return; }
            case 0xc3: this.jump(this.pop()); return;
            case 0xc6: this.modrm(); this.writeRM(1, this.fetch8()); return;
            case 0xc7: this.modrm(); this.writeRM(size, this.fetch(size)); return;
            case 0xc8: { // enter
                const bytes = this.fetch(2);
                const level = this.fetch8() & 31;
                this.push(this.r[EBP]);
                const frame = this.r[ESP];
                for (let i = 1; i < level; i++) {
                    this.r[EBP] = (this.r[EBP] - 4) >>> 0;
                    this.push(this.mem.read(this.r[EBP], 4));
                }
                if (level > 0) this.push(frame);
                this.r[EBP] = frame;
                this.r[ESP] = (this.r[ESP] - bytes) >>> 0;
                return;
            }
            case 0xc9: this.r[ESP] = this.r[EBP]; this.r[EBP] = this.pop(); return; // leave
            case 0xcc: throw new Fault('SIGTRAP', 'trap', this.start);
            case 0xcd: this.system.interrupt(this, this.fetch8()); return;
            case 0xd7: this.set(EAX, 1, this.mem.read((this.r[EBX] + this.get(EAX, 1)) >>> 0, 1)); return; // xlat
            case 0xe0: case 0xe1: case 0xe2: { // loopne, loope, loop
                const d = this.fetchS8();
                this.r[ECX] = (this.r[ECX] - 1) >>> 0;
                let go = this.r[ECX] !== 0;
                if (op === 0xe0) go = go && !this.zf;
                if (op === 0xe1) go = go && this.zf;
                if (go) this.jump(this.eip + d);
                return;
            }
            case 0xe3: { const d = this.fetchS8(); if (this.r[ECX] === 0) this.jump(this.eip + d); return; }
            case 0xe8: { const d = signed(this.fetch(4), 4); this.push(this.eip); this.jump(this.eip + d); return; }
            case 0xe9: { const d = signed(this.fetch(4), 4); this.jump(this.eip + d); return; }
            case 0xeb: { const d = this.fetchS8(); this.jump(this.eip + d); return; }
            case 0xf5: this.cf ^= 1; return;
            case 0xf6: case 0xf7: return this.group3(op === 0xf6 ? 1 : size);
            case 0xf8: this.cf = 0; return;
            case 0xf9: this.cf = 1; return;
            case 0xfc: this.df = 0; return;
            case 0xfd: this.df = 1; return;
            case 0xfe: {
                this.modrm();
                if (this.reg > 1) break;
                this.writeRM(1, this.inc(this.readRM(1), 1, this.reg === 1));
                return;
            }
            case 0xff: return this.group5(size);
            case 0x6c: case 0x6d: case 0x6e: case 0x6f: case 0xf4: case 0xfa: case 0xfb: case 0xe4: case 0xe5: case 0xe6: case 0xe7: case 0xec: case 0xed: case 0xee: case 0xef:
                return this.privileged(op, size);
        }
        return this.unknown(op, size);
    }

    /** Las del anillo 0: en un programa común, el sistema lo corta. */
    privileged() {
        throw new Fault('SIGSEGV', 'privileged', this.start);
    }

    unknown() {
        throw new Fault('SIGILL', 'illegal', this.start);
    }

    group3(size) {
        this.modrm();
        const a = this.readRM(size);
        switch (this.reg) {
            case 0: case 1: this.alu(4, a, this.fetch(size), size); return; // test
            case 2: this.writeRM(size, ((~a) & MASK[size]) >>> 0); return; // not
            case 3: { // neg
                const r = this.alu(5, 0, a, size);
                this.cf = a === 0 ? 0 : 1;
                this.writeRM(size, r);
                return;
            }
            case 4: this.mul(a, size, false); return;
            case 5: this.mul(a, size, true); return;
            case 6: this.div(a, size, false); return;
            case 7: this.div(a, size, true); return;
        }
    }

    group5(size) {
        this.modrm();
        switch (this.reg) {
            case 0: this.writeRM(size, this.inc(this.readRM(size), size, false)); return;
            case 1: this.writeRM(size, this.inc(this.readRM(size), size, true)); return;
            case 2: { const t = this.readRM(4); this.push(this.eip); this.jump(t); return; }
            case 4: this.jump(this.readRM(4)); return;
            case 6: this.push(this.readRM(size), size); return;
        }
        throw new Fault('SIGILL', 'illegal', this.start);
    }

    twoByte(size) {
        const op = this.fetch8();
        if (op >= 0x80 && op <= 0x8f) {
            const d = signed(this.fetch(4), 4);
            if (this.cond(op & 0xf)) this.jump(this.eip + d);
            return;
        }
        if (op >= 0x90 && op <= 0x9f) { this.modrm(); this.writeRM(1, this.cond(op & 0xf) ? 1 : 0); return; }
        if (op >= 0x40 && op <= 0x4f) {
            this.modrm();
            const v = this.readRM(size); // se lee siempre (y falla si la dirección es mala), como la CPU
            if (this.cond(op & 0xf)) this.set(this.reg, size, v);
            return;
        }
        if (op >= 0xc8 && op <= 0xcf) {
            const n = op & 7;
            const v = this.r[n];
            this.r[n] = (((v & 0xff) << 24) | ((v & 0xff00) << 8) | ((v >>> 8) & 0xff00) | (v >>> 24)) >>> 0;
            return;
        }
        switch (op) {
            case 0x05: if (this.system.syscall) { this.system.syscall(this); return; } break;
            case 0x0b: throw new Fault('SIGILL', 'illegal', this.start, 'ud2');
            case 0x1f: this.modrm(); return; // nop largo
            case 0x31: { // rdtsc: el reloj virtual
                this.r[EAX] = this.ticks >>> 0;
                this.r[EDX] = Math.floor(this.ticks / 2 ** 32) >>> 0;
                return;
            }
            case 0xa2: this.system.cpuid ? this.system.cpuid(this) : this.cpuid(); return;
            case 0xa3: case 0xab: case 0xb3: case 0xbb: { // bt, bts, btr, btc con registro
                this.modrm();
                const bit = this.get(this.reg, size);
                return this.bitOp([0xa3, 0xab, 0xb3, 0xbb].indexOf(op), bit, size, true);
            }
            case 0xba: { // bt/bts/btr/btc con inmediato
                this.modrm();
                if (this.reg < 4) break;
                return this.bitOp(this.reg - 4, this.fetch8(), size, false);
            }
            case 0xa4: case 0xa5: case 0xac: case 0xad: { // shld / shrd
                this.modrm();
                const count = (op & 1 ? this.get(ECX, 1) : this.fetch8()) & 31;
                if (count === 0) return;
                const bits = BITS[size];
                const a = BigInt(this.readRM(size));
                const b = BigInt(this.get(this.reg, size));
                const B = BigInt(bits);
                const c = BigInt(count);
                let r;
                if (op <= 0xa5) {
                    const both = (a << B) | b;
                    r = BigInt.asUintN(bits, (both << c) >> B);
                    this.cf = Number((a >> (B - c)) & 1n);
                } else {
                    const both = (b << B) | a;
                    r = BigInt.asUintN(bits, both >> c);
                    this.cf = Number((a >> (c - 1n)) & 1n);
                }
                const rv = Number(r);
                this.of = ((rv ^ Number(a)) & SIGN[size]) ? 1 : 0;
                this.szp(rv, size);
                this.writeRM(size, rv);
                return;
            }
            case 0xaf: this.modrm(); this.set(this.reg, size, this.imul(this.get(this.reg, size), this.readRM(size), size)); return;
            case 0xb0: case 0xb1: { // cmpxchg
                const sz = op === 0xb0 ? 1 : size;
                this.modrm();
                const dest = this.readRM(sz);
                this.alu(7, this.get(EAX, sz), dest, sz);
                if (this.zf) this.writeRM(sz, this.get(this.reg, sz));
                else this.set(EAX, sz, dest);
                return;
            }
            case 0xb6: case 0xb7: { this.modrm(); this.set(this.reg, size, this.readRM(op === 0xb6 ? 1 : 2)); return; }
            case 0xbe: case 0xbf: {
                this.modrm();
                const from = op === 0xbe ? 1 : 2;
                this.set(this.reg, size, (signed(this.readRM(from), from) & MASK[size]) >>> 0);
                return;
            }
            case 0xbc: case 0xbd: { // bsf / bsr
                this.modrm();
                const v = this.readRM(size);
                if (v === 0) { this.zf = 1; return; }
                this.zf = 0;
                let i;
                if (op === 0xbc) for (i = 0; !((v >>> i) & 1); i++);
                else for (i = BITS[size] - 1; !((v >>> i) & 1); i--);
                this.set(this.reg, size, i);
                return;
            }
            case 0xc0: case 0xc1: { // xadd
                const sz = op === 0xc0 ? 1 : size;
                this.modrm();
                const a = this.readRM(sz);
                const b = this.get(this.reg, sz);
                const r = this.alu(0, a, b, sz);
                this.set(this.reg, sz, a);
                this.writeRM(sz, r);
                return;
            }
        }
        throw new Fault('SIGILL', 'illegal', this.start);
    }

    bitOp(kind, bit, size, fromReg) {
        let addr = this.ea;
        let v;
        if (addr < 0) {
            bit &= BITS[size] - 1;
            v = this.get(this.rm, size);
        } else {
            // Con un registro, el número de bit puede salirse del dato: se mueve la dirección.
            if (fromReg) {
                const sb = signed(bit, size);
                addr = (addr + Math.floor(sb / 8)) >>> 0;
                bit = ((sb % 8) + 8) % 8;
                size = 1;
            } else bit &= BITS[size] - 1;
            v = this.mem.read(addr, size);
        }
        const mask = 2 ** bit;
        this.cf = Math.floor(v / mask) % 2;
        if (kind === 0) return;
        let r = v;
        if (kind === 1) r = this.cf ? v : v + mask;
        if (kind === 2) r = this.cf ? v - mask : v;
        if (kind === 3) r = this.cf ? v - mask : v + mask;
        if (addr < 0) this.set(this.rm, size, r);
        else this.mem.write(addr, size, r);
    }

    cpuid() {
        const leaf = this.r[EAX];
        const text = (s) => [...s].reduce((v, ch, i) => v + ch.charCodeAt(0) * 2 ** (8 * i), 0);
        if (leaf === 0) {
            this.r[EAX] = 1;
            this.r[EBX] = text('Nova'); this.r[EDX] = text('Cons'); this.r[ECX] = text('tel.');
        } else if (leaf === 1) {
            this.r[EAX] = 0x000306a9;
            this.r[EBX] = 0;
            this.r[ECX] = 0;
            this.r[EDX] = (1 << 0) | (1 << 4) | (1 << 15) | (1 << 23); // fpu, tsc, cmov, mmx
        } else {
            this.r[EAX] = this.r[EBX] = this.r[ECX] = this.r[EDX] = 0;
        }
    }
}
