// La CPU del anillo 0 (D139, fase 8): la misma que corre los programas, más lo que un programa común no puede tocar. Arranca
// en modo real (16 bits, segmento × 16), pasa a modo protegido con una GDT y a modo largo con las tablas de páginas. Son
// dos clases: BootCpu (16 y 32 bits, sobre cpu.js) y LongCpu (64, sobre cpu64.js); pc.js pasa los registros de una a otra.

import { Fault, Memory64, PAGE, PERM } from './memory.js';
import { Cpu, signed } from './cpu.js';
import { Cpu64 } from './cpu64.js';

export const ES = 0, CS = 1, SS = 2, DS = 3;
export const SEG_NAMES = ['ES', 'CS', 'SS', 'DS', 'FS', 'GS'];
const EAX = 0, ECX = 1, EDX = 2, EBX = 3, ESP = 4, EBP = 5, ESI = 6, EDI = 7;
export const PE = 1, PG = 0x80000000, PAE = 0x20, LME = 0x100, LMA = 0x400;
const hexh = (v, n = 1) => `${v.toString(16).toUpperCase().padStart(n, '0')}h`;

/** Una excepción de la CPU: su número en la IDT, el código de error y por qué pasó, en criollo. */
export class Trap extends Fault {
    constructor(vector, code, why, addr = null) {
        super(`#${vector}`, 'cpu', addr, why);
        this.vector = vector;
        this.code = code;
    }
}
export const gp = (why, code = 0) => new Trap(13, code, why);

/** La CPU quiso ejecutar en la memoria de la BIOS: ahí no hay código, lo hace pc.js. */
export class RomEntry {
    constructor(at) {
        this.at = at;
    }
}

// ── La memoria ───────────────────────────────────────────────────────────────────────────────────────────

const RAM_PAGES = (64 * 1024 * 1024) / PAGE;

/** La memoria física de la PC: 64 MB en cero, la de video en B8000h y la BIOS arriba del primer mega. */
export class Ram extends Memory64 {
    constructor() {
        super();
        this.a20 = false; // la línea 20, trabada: la memoria «da la vuelta» en 1 MB
        this.dirty = true; // ¿cambió la pantalla?
        this.nothing = new Uint8Array(PAGE).fill(0xff);
    }

    page(addr, need) {
        let n = Math.floor(addr / PAGE);
        if (!this.a20 && Math.floor(n / 256) % 2) n -= 256;
        if (need === PERM.X && n >= 0xf0 && n < 0x100) throw new RomEntry(n * PAGE + (addr % PAGE));
        if (need === PERM.W) {
            if (n === 0xb8) this.dirty = true;
            if (n >= 0xf0 && n < 0x100) return new Uint8Array(PAGE); // la BIOS está en un chip: escribir ahí no hace nada
        }
        let p = this.pages.get(n);
        if (!p) {
            if (n >= RAM_PAGES) return need === PERM.W ? new Uint8Array(PAGE) : this.nothing;
            this.pages.set(n, (p = new Uint8Array(PAGE)));
        }
        return p;
    }

    peek(addr) {
        return this.page(addr, PERM.R)[addr % PAGE];
    }

    /** Lo que trae el disco va derecho a la memoria. */
    load(addr, bytes) {
        for (let i = 0; i < bytes.length; i++) this.page(addr + i, PERM.W)[(addr + i) % PAGE] = bytes[i];
    }

    permAt() {
        return 7;
    }
}

const LEVELS = ['PML4', 'PDPT', 'PD', 'PT'];

/** La memoria con las páginas encendidas: cada dirección pasa por PML4 → PDPT → PD → PT (o corta antes, en una página grande). */
export class Paged extends Memory64 {
    constructor(ram, pc) {
        super();
        this.ram = ram;
        this.pc = pc;
        this.cache = new Map(); // la TLB: se vacía al escribir CR3
    }

    walk(addr) {
        const v = BigInt(addr);
        const top = v >> 47n;
        if (top !== 0n && top !== 0x1ffffn) return { fault: `la dirección ${hexh(v)} no es de 48 bits: la CPU no la puede traducir`, wild: true };
        let table = (this.pc.cr3 & 0xfffff000) >>> 0;
        const path = [];
        for (let level = 0; level < 4; level++) {
            const index = Number((v >> BigInt(39 - 9 * level)) & 511n);
            const at = table + index * 8;
            const e = this.ram.read(at, 8);
            path.push({ name: LEVELS[level], index, at, entry: e });
            if (!(e & 1n)) return { fault: `${LEVELS[level]}[${index}], en ${hexh(at)}, vale ${hexh(e)} y no tiene prendido el bit 0 (presente)`, path };
            if (level > 0 && level < 3 && e & 0x80n) { // página grande: 1 GB en la PDPT, 2 MB en la PD
                const bits = BigInt(39 - 9 * level);
                const base = (e & 0xffffffffff000n) >> bits << bits;
                return { phys: Number(base + (v & ((1n << bits) - 1n))), write: path.every((p) => p.entry & 2n), path };
            }
            table = Number(e & 0xffffffffff000n);
        }
        return { phys: table + Number(v & 0xfffn), write: path.every((p) => p.entry & 2n), path };
    }

    page(addr, need) {
        const n = Math.floor(addr / PAGE);
        let hit = this.cache.get(n);
        if (!hit) {
            hit = this.walk(addr);
            if (hit.fault) {
                this.pc.cr2 = addr;
                throw new Trap(hit.wild ? 13 : 14, need === PERM.W ? 2 : 0, `la CPU quiso ${need === PERM.X ? 'leer la próxima orden' : need === PERM.W ? 'escribir' : 'leer'} en ${hexh(BigInt(addr))} y esa dirección no está en el mapa: ${hit.fault}`, addr);
            }
            this.cache.set(n, hit);
        }
        if (need === PERM.W && !hit.write && this.pc.cr0 & 0x10000) throw new Trap(14, 3, `se quiso escribir en ${hexh(addr)}, y su página es de solo lectura (bit 1 en 0)`, addr);
        return this.ram.page(hit.phys - (hit.phys % PAGE), need);
    }

    peek(addr) {
        const hit = this.walk(addr);
        return hit.fault ? null : this.ram.peek(hit.phys);
    }

    permAt() {
        return 7;
    }
}

// ── Lo que las dos comparten ─────────────────────────────────────────────────────────────────────────────

/** Las órdenes del sistema. `this.pc` tiene lo que es de la PC: CR0 a CR4, EFER, las tablas y los segmentos. */
const Ring0 = (Base) => class extends Base {
    constructor(mem, pc) {
        super(mem, pc);
        this.pc = pc;
        this.ie = 1; // la bandera IF: ¿atiende interrupciones?
        this.stiAt = -1;
    }

    get if() {
        return this.ie;
    }

    get eflags() {
        return ((super.eflags & ~0x200) | (this.ie << 9)) >>> 0;
    }

    set eflags(v) {
        super.eflags = v;
        this.ie = (v >> 9) & 1;
    }

    privileged(op, size) {
        switch (op) {
            case 0xf4: this.pc.halt(); return;
            case 0xfa: this.ie = 0; return;
            case 0xfb: if (!this.ie) this.stiAt = this.ticks; this.ie = 1; return; // recién vale después de la orden que sigue
            case 0xe4: this.set(EAX, 1, this.pc.in(this.fetch8(), 1)); return;
            case 0xe5: this.set(EAX, size, this.pc.in(this.fetch8(), size)); return;
            case 0xe6: this.pc.out(this.fetch8(), this.get(EAX, 1), 1); return;
            case 0xe7: this.pc.out(this.fetch8(), this.get(EAX, size), size); return;
            case 0xec: this.set(EAX, 1, this.pc.in(this.get(EDX, 2), 1)); return;
            case 0xed: this.set(EAX, size, this.pc.in(this.get(EDX, 2), size)); return;
            case 0xee: this.pc.out(this.get(EDX, 2), this.get(EAX, 1), 1); return;
            case 0xef: this.pc.out(this.get(EDX, 2), this.get(EAX, size), size); return;
        }
        throw new Trap(6, null, 'esa orden de puertos no está en el tablero');
    }

    /** mov con un registro de segmento. */
    moveSeg(op, size) {
        this.modrm();
        const n = this.reg & 7;
        if (n > 5) throw new Trap(6, null, 'ese registro de segmento no existe');
        if (op === 0x8c) {
            const v = this.pc.seg[n].sel;
            if (this.ea < 0) this.set(this.rm, size, size === 8 ? BigInt(v) : v);
            else this.mem.write(this.ea, 2, v);
            return;
        }
        if (n === CS) throw new Trap(6, null, 'CS no se cambia con mov: se cambia con un salto lejano');
        this.pc.loadSeg(n, Number(this.ea < 0 ? this.get(this.rm, 2) : this.mem.read(this.ea, 2)));
    }

    twoByte(size) {
        const op = this.mem.read8(this.eip, PERM.X);
        const pc = this.pc;
        const wide = this.bits === 64;
        switch (op) {
            case 0x00: { // sldt, str, lldt, ltr
                this.fetch8();
                this.modrm();
                if ((this.reg & 7) === 1) { this.writeRM(2, pc.tr ?? 0); return; }
                if ((this.reg & 7) === 3) { pc.tr = Number(this.readRM(2)); return; }
                throw new Trap(6, null, 'esa orden de la LDT no está en el tablero');
            }
            case 0x01: {
                if (wide && this.mem.read8(this.eip + 1, PERM.X) === 0xd0) break; // xgetbv
                this.fetch8();
                this.modrm();
                const k = this.reg & 7;
                if (this.ea < 0) throw new Trap(6, null, 'esa orden no está en el tablero');
                if (k === 7) { pc.paged.cache.clear(); return; } // invlpg
                if (k > 3) throw new Trap(6, null, 'esa orden no está en el tablero');
                const name = k & 1 ? 'idtr' : 'gdtr';
                if (k < 2) {
                    this.mem.write(this.ea, 2, pc[name].limit);
                    this.mem.write(this.ea + 2, wide ? 8 : 4, wide ? BigInt(pc[name].base) : pc[name].base);
                    return;
                }
                const base = this.mem.read(this.ea + 2, wide ? 8 : 4);
                // Con datos de 16 bits (sin el prefijo 66h), la CPU toma solo 24 bits de la dirección.
                pc.loadTable(name, this.mem.read(this.ea, 2), wide ? Number(base) : size === 2 ? base & 0xffffff : base);
                return;
            }
            case 0x06: case 0x08: case 0x09: this.fetch8(); return; // clts, invd, wbinvd
            case 0x20: case 0x22: {
                this.fetch8();
                const b = this.fetch8();
                const cr = (b >> 3) & 7;
                const n = (b & 7) | (wide && this.rex & 1 ? 8 : 0);
                const sz = wide ? 8 : 4;
                if (![0, 2, 3, 4].includes(cr)) throw new Trap(6, null, `CR${cr} no existe`);
                if (op === 0x20) this.set(n, sz, wide ? BigInt(pc[`cr${cr}`]) : pc[`cr${cr}`] >>> 0);
                else pc.writeControl(cr, Number(this.get(n, sz)));
                return;
            }
            case 0x30: case 0x32: { // wrmsr, rdmsr
                this.fetch8();
                const msr = this.get(ECX, 4);
                if (msr !== 0xc0000080) throw gp(`ECX vale ${hexh(msr)}, y ese MSR no está en el tablero: el de EFER es C0000080h`);
                if (op === 0x32) { this.set(EAX, 4, pc.efer); this.set(EDX, 4, 0); return; }
                pc.writeEfer(this.get(EAX, 4));
                return;
            }
        }
        return super.twoByte(size);
    }
};

// ── 16 y 32 bits ─────────────────────────────────────────────────────────────────────────────────────────

const BASE16 = [[EBX, ESI], [EBX, EDI], [EBP, ESI], [EBP, EDI], [ESI], [EDI], [EBP], [EBX]];

export class BootCpu extends Ring0(Cpu) {
    /** ¿El segmento de código es de 32 bits? (lo dice su fila de la GDT; en modo real, nunca). */
    get code32() {
        return this.pc.seg[CS].big;
    }

    /** Dónde está la punta de la pila en la memoria (el tablero la mira así). */
    get sp() {
        return this.pc.seg[SS].base + this.offsetOf(ESP);
    }

    offsetOf(n) {
        return this.pc.seg[SS].big ? this.r[n] : this.r[n] & 0xffff;
    }

    setStack(n, v) {
        if (this.pc.seg[SS].big) this.r[n] = v;
        else this.set(n, 2, v & 0xffff);
    }

    /** segmento:dirección → la dirección de verdad, si el segmento la deja. */
    linear(n, off, write = false) {
        const s = this.pc.seg[n];
        if (this.pc.cr0 & PE) {
            if (s.empty) throw gp(`${SEG_NAMES[n]} vale ${hexh(s.sel)}, que es la fila nula de la GDT: con ese selector no se puede leer ni escribir nada`);
            if (write && !s.writable) throw gp(`se quiso escribir con ${SEG_NAMES[n]} = ${hexh(s.sel)}, que no es un segmento de datos donde se pueda escribir`);
        }
        if (off > s.limit) {
            throw gp(this.pc.cr0 & PE ? `la dirección ${hexh(off)} se pasa del límite del segmento ${SEG_NAMES[n]} (${hexh(s.limit)})`
                : `la dirección ${hexh(off)} no entra en un segmento de modo real, que llega a FFFFh: para la pantalla se usa el segmento B800h`);
        }
        return (s.base + off) >>> 0;
    }

    modrm() {
        const b = this.fetch8();
        const mod = b >> 6;
        this.reg = (b >> 3) & 7;
        this.rm = b & 7;
        if (mod === 3) { this.ea = -1; return; }
        let off = 0;
        let seg = DS;
        if (this.adr === 2) {
            if (mod === 0 && this.rm === 6) off = this.fetch(2);
            else {
                for (const n of BASE16[this.rm]) off += this.r[n] & 0xffff;
                if (BASE16[this.rm][0] === EBP) seg = SS;
                if (mod === 1) off += this.fetchS8();
                else if (mod === 2) off += this.fetch(2);
            }
            off &= 0xffff;
        } else {
            if (this.rm === 4) {
                const sib = this.fetch8();
                const index = (sib >> 3) & 7;
                const base = sib & 7;
                if (base === 5 && mod === 0) off = this.fetch(4);
                else {
                    off = this.r[base];
                    if (base === ESP || base === EBP) seg = SS;
                }
                if (index !== 4) off += this.r[index] * (1 << (sib >> 6));
            } else if (this.rm === 5 && mod === 0) off = this.fetch(4);
            else {
                off = this.r[this.rm];
                if (this.rm === EBP) seg = SS;
            }
            if (mod === 1) off += this.fetchS8();
            else if (mod === 2) off += signed(this.fetch(4), 4);
            off >>>= 0;
        }
        this.off = off;
        this.at = this.over ?? seg;
        this.ea = this.lea ? 0 : this.linear(this.at, off);
    }

    writeRM(size, v) {
        if (this.ea >= 0) this.linear(this.at, this.off, true);
        super.writeRM(size, v);
    }

    push(v, size = this.size) {
        const off = this.pc.seg[SS].big ? (this.r[ESP] - size) >>> 0 : (this.r[ESP] - size) & 0xffff;
        this.mem.write(this.linear(SS, off, true), size, size === 2 ? v & 0xffff : v >>> 0);
        this.setStack(ESP, off);
    }

    pop(size = this.size) {
        const off = this.offsetOf(ESP);
        const v = this.mem.read(this.linear(SS, off), size);
        this.setStack(ESP, off + size);
        return v;
    }

    /** IP: la dirección adentro del segmento (this.eip es la de verdad). */
    get ip() {
        return this.eip - this.pc.seg[CS].base;
    }

    near(off) {
        this.eip = (this.pc.seg[CS].base + (this.size === 2 ? off & 0xffff : off >>> 0)) >>> 0;
    }

    string(op, size) {
        const step = this.df ? -size : size;
        const src = this.over ?? DS;
        const reg = (n) => (this.adr === 2 ? this.r[n] & 0xffff : this.r[n]);
        const move = (n, by) => (this.adr === 2 ? this.set(n, 2, (this.r[n] + by) & 0xffff) : (this.r[n] = this.r[n] + by));
        const rep = this.rep;
        for (;;) {
            if (rep && reg(ECX) === 0) return;
            const from = () => this.mem.read(this.linear(src, reg(ESI)), size);
            const to = (w) => this.linear(ES, reg(EDI), w);
            switch (op) {
                case 'movs': this.mem.write(to(true), size, from()); break;
                case 'stos': this.mem.write(to(true), size, this.get(EAX, size)); break;
                case 'lods': this.set(EAX, size, from()); break;
                case 'scas': this.alu(7, this.get(EAX, size), this.mem.read(to(), size), size); break;
                case 'cmps': this.alu(7, from(), this.mem.read(to(), size), size); break;
            }
            if (op === 'movs' || op === 'lods' || op === 'cmps') move(ESI, step);
            if (op !== 'lods') move(EDI, step);
            if (!rep) return;
            move(ECX, -1);
            this.ticks++;
            if (op === 'scas' || op === 'cmps') {
                if (rep === 0xf3 && !this.zf) return;
                if (rep === 0xf2 && this.zf) return;
            }
        }
    }

    step() {
        this.start = this.eip;
        this.ticks++;
        this.rep = 0;
        this.over = null;
        this.lea = false;
        const wide = this.code32;
        let data = wide;
        let addr = wide;
        let op;
        for (let k = 0; ; k++) {
            op = this.fetch8();
            if (op === 0x66) data = !wide;
            else if (op === 0x67) addr = !wide;
            else if (op === 0xf2 || op === 0xf3) this.rep = op;
            else if (op === 0x26 || op === 0x2e || op === 0x36 || op === 0x3e) this.over = (op >> 3) & 3;
            else if (op === 0x64 || op === 0x65) this.over = op - 0x60;
            else if (op !== 0xf0) break;
            if (k > 14) throw gp('una orden no puede medir más de 15 bytes');
        }
        const size = (this.size = data ? 4 : 2);
        this.adr = addr ? 4 : 2;

        switch (op) {
            case 0x06: case 0x0e: case 0x16: case 0x1e: this.push(this.pc.seg[op >> 3].sel); return;
            case 0x07: case 0x17: case 0x1f: this.pc.loadSeg(op >> 3, this.pop() & 0xffff); return;
            case 0x8c: case 0x8e: this.moveSeg(op, size); return;
            case 0x8d:
                this.lea = true;
                this.modrm();
                if (this.ea < 0) throw new Trap(6, null, 'lea con un registro');
                this.set(this.reg, size, size === 2 ? this.off & 0xffff : this.off);
                return;
            case 0x9a: case 0xea: {
                const off = this.fetch(size);
                const sel = this.fetch(2);
                this.far(sel, off, op === 0x9a);
                return;
            }
            case 0xa0: case 0xa1: case 0xa2: case 0xa3: {
                const sz = op & 1 ? size : 1;
                const at = this.linear(this.over ?? DS, this.fetch(this.adr), op >= 0xa2);
                if (op < 0xa2) this.set(EAX, sz, this.mem.read(at, sz));
                else this.mem.write(at, sz, this.get(EAX, sz));
                return;
            }
            case 0xc2: case 0xc3: {
                const extra = op === 0xc2 ? this.fetch(2) : 0;
                this.near(this.pop());
                if (extra) this.setStack(ESP, this.offsetOf(ESP) + extra);
                return;
            }
            case 0xc8: {
                const bytes = this.fetch(2);
                if (this.fetch8() & 31) throw new Trap(6, null, 'enter con niveles no está en el tablero');
                this.push(this.get(EBP, size));
                this.setStack(EBP, this.offsetOf(ESP));
                this.setStack(ESP, this.offsetOf(ESP) - bytes);
                return;
            }
            case 0xc9: this.setStack(ESP, this.offsetOf(EBP)); this.set(EBP, size, this.pop()); return;
            case 0xca: case 0xcb: {
                const extra = op === 0xca ? this.fetch(2) : 0;
                const off = this.pop();
                const sel = this.pop() & 0xffff;
                if (extra) this.setStack(ESP, this.offsetOf(ESP) + extra);
                this.far(sel, off, false);
                return;
            }
            case 0xcc: this.pc.interrupt(this, 3); return;
            case 0xcf: this.iret(); return;
            case 0xd7: this.set(EAX, 1, this.mem.read(this.linear(this.over ?? DS, this.adr === 2 ? (this.r[EBX] + this.get(EAX, 1)) & 0xffff : (this.r[EBX] + this.get(EAX, 1)) >>> 0), 1)); return;
            case 0xe0: case 0xe1: case 0xe2: case 0xe3: {
                const d = this.fetchS8();
                if (op !== 0xe3) this.set(ECX, this.adr, this.adr === 2 ? (this.r[ECX] - 1) & 0xffff : (this.r[ECX] - 1) >>> 0);
                const zero = this.get(ECX, this.adr) === 0;
                if (op === 0xe3 ? zero : !zero && (op === 0xe2 || (op === 0xe1) === !!this.zf)) this.near(this.ip + d);
                return;
            }
            case 0xe8: { const d = this.rel(size); this.push(this.ip); this.near(this.ip + d); return; }
            case 0xe9: { const d = this.rel(size); this.near(this.ip + d); return; }
            case 0xff: { // los que saltan; inc, dec y push, en cpu.js
                const kind = (this.mem.read8(this.eip, PERM.X) >> 3) & 7;
                if (kind < 2 || kind > 5) break;
                this.modrm();
                if (kind === 2) { const t = this.readRM(size); this.push(this.ip); this.near(t); return; }
                if (kind === 4) { this.near(this.readRM(size)); return; }
                if (this.ea < 0) break;
                this.far(this.mem.read(this.ea + size, 2), this.mem.read(this.ea, size), kind === 3);
                return;
            }
            case 0x0f: {
                const next = this.mem.read8(this.eip, PERM.X);
                if (next >= 0x80 && next <= 0x8f) {
                    this.fetch8();
                    const d = this.rel(size);
                    if (this.cond(next & 0xf)) this.near(this.ip + d);
                    return;
                }
                if (next === 0xa0 || next === 0xa8) { this.fetch8(); this.push(this.pc.seg[next === 0xa0 ? 4 : 5].sel); return; }
                if (next === 0xa1 || next === 0xa9) { this.fetch8(); this.pc.loadSeg(next === 0xa1 ? 4 : 5, this.pop() & 0xffff); return; }
                break;
            }
        }
        return this.exec(op, size);
    }

    rel(size) {
        return signed(this.fetch(size), size);
    }

    /** Un salto (o un call) lejano: cambia CS, y con CS puede cambiar el modo de la CPU. */
    far(sel, off, call) {
        const back = { sel: this.pc.seg[CS].sel, ip: this.ip, size: this.size };
        const s = this.pc.codeSegment(sel);
        if (call) {
            this.push(back.sel, back.size);
            this.push(back.ip, back.size);
        }
        this.pc.enterCode(s, off);
    }

    iret() {
        const size = this.size;
        const off = this.pop(size);
        const sel = this.pop(size) & 0xffff;
        const flags = this.pop(size);
        const s = this.pc.codeSegment(sel);
        this.eflags = size === 2 ? (this.eflags & 0xffff0000) | flags : flags;
        this.pc.enterCode(s, off);
    }

    saved() {
        return { ...super.saved(), eip: this.eip };
    }
}

// ── 64 bits ──────────────────────────────────────────────────────────────────────────────────────────────

export class LongCpu extends Ring0(Cpu64) {
    unknown(op, size) {
        const wide = this.rex & 8 ? 8 : 4;
        switch (op) {
            case 0x8c: case 0x8e: return this.moveSeg(op, size);
            case 0xca: case 0xcb: {
                const off = this.pop(wide);
                this.pc.enterCode(this.pc.codeSegment(Number(this.pop(wide)) & 0xffff), Number(off));
                return;
            }
            case 0xcf: { // iretq saca cinco cosas: RIP, CS, RFLAGS, RSP y SS
                const [off, sel, flags, sp, ss] = [0, 0, 0, 0, 0].map(() => this.pop(wide));
                const s = this.pc.codeSegment(Number(sel) & 0xffff);
                this.eflags = Number(flags);
                this.q[4] = BigInt(sp);
                this.pc.seg[SS] = { ...this.pc.seg[SS], sel: Number(ss) & 0xffff };
                this.pc.enterCode(s, Number(off));
                return;
            }
            case 0xff: // jmp y call lejanos: el modrm ya se leyó
                if (this.ea < 0 || ![3, 5].includes(this.reg & 7)) break;
                {
                    const off = this.mem.read(this.ea, wide);
                    const s = this.pc.codeSegment(this.mem.read(this.ea + wide, 2));
                    if ((this.reg & 7) === 3) { this.push(BigInt(this.pc.seg[CS].sel)); this.push(BigInt(this.eip)); }
                    this.pc.enterCode(s, Number(off));
                }
                return;
        }
        throw new Trap(6, null, 'la CPU no entiende esos bytes como una orden');
    }
}
