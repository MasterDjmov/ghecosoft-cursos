// La PC de mentira (D139, fase 8): la compu recién encendida, sin Linux ni Windows. Carga el primer sector del disco en
// 7C00h y le da el control. Tiene la BIOS (int 10h, 13h, 15h, 16h, 1Ah), un disquete en memoria, la pantalla de texto en
// B8000h, el teclado, el reloj (PIT), el controlador de interrupciones (PIC) y la línea A20. La CPU, en ring0.js.
//
// El reloj: en una comprobación, cada mil órdenes son un milisegundo y, cuando la CPU duerme (hlt), se adelanta hasta lo
// próximo que tiene que pasar. En el tablero va con el de la PC.

import { Fault } from './memory.js';
import { Block, Exit } from './calls.js';
import { Desktop } from './desktop.js';
import { Surface } from './surface.js';
import { BootCpu, LongCpu, Paged, Ram, RomEntry, Trap, gp, ES, CS, SS, SEG_NAMES, PE, PG, PAE, LME, LMA } from './ring0.js';
import { CP437, PALETTE, glyph } from './cp437.js';

const EAX = 0, ECX = 1, EDX = 2, EBX = 3, ESP = 4, EBP = 5, EDI = 7;
const VIDEO = 0xb8000;
const ROM = 0xf0000;
const STUBS = 0xe000; // los servicios de la BIOS: F000:E000 + el número de la interrupción
const PIT_HZ = 1193182;
const ORDERS_PER_MS = 1000;
const QUIET = 6_000; // en una comprobación: cuánto se espera a un programa que no termina solo
const hexh = (v, n = 1) => `${v.toString(16).toUpperCase().padStart(n, '0')}h`;
/** Lo que pone la BIOS en la tabla de interrupciones: segmento F000 y el lugar de su servicio. */
const romVector = (n) => ((0xf000 << 16) | (STUBS + n)) >>> 0;
const bcd = (n) => ((Math.floor(n / 10) % 10) << 4) | n % 10;

// El teclado de los Estados Unidos, el que entiende la BIOS: por código de tecla, sola y con Shift.
const LAYOUT = { 2: '1!', 3: '2@', 4: '3#', 5: '4$', 6: '5%', 7: '6^', 8: '7&', 9: '8*', 10: '9(', 11: '0)', 12: '-_', 13: '=+', 26: '[{', 27: ']}', 39: ';:', 40: '\'"', 41: '`~', 43: '\\|', 51: ',<', 52: '.>', 53: '/?', 57: '  ', 1: '\x1b\x1b', 14: '\b\b', 15: '\t\0', 28: '\r\r' };
[['qwertyuiop', 16], ['asdfghjkl', 30], ['zxcvbnm', 44]].forEach(([row, at]) => [...row].forEach((c, k) => { LAYOUT[at + k] = c + c.toUpperCase(); }));
// Las que no dan una letra: su número de Windows (como las anota el escritorio) → su código de tecla.
const EXTENDED = { 37: 75, 38: 72, 39: 77, 40: 80, 36: 71, 35: 79, 46: 83 };
const PLAIN = { 13: 28, 27: 1, 8: 14, 9: 15, 32: 57, 112: 59, 113: 60, 114: 61, 115: 62, 116: 63 };

const IRQ_NAME = { 0: 'el reloj (IRQ 0)', 1: 'el teclado (IRQ 1)' };
const CAUSE = { divide: 'dividiste por cero', overflow: 'el cociente de una división no entra en el registro', trap: 'hay un punto de parada (int3)' };
const VECTOR = { divide: 0, overflow: 0, trap: 3, 'simd-align': 13 };

export class BarePC {
    /** @param {{ image: Uint8Array }} program  lo que se graba en el disco, desde el primer sector */
    constructor(program, opts = {}) {
        this.os = 'pc';
        this.disk = program.image.slice();
        this.stdin = typeof opts.stdin === 'string' ? new TextEncoder().encode(opts.stdin) : new Uint8Array();
        this.inPos = 0;
        this.paced = opts.paced ?? false;
        this.eof = true;
        this.log = [];
        this.output = []; // lo que salió por el puerto de depuración (E9h) y por la BIOS
        this.debug = []; // solo lo del puerto E9h (o el puerto serie)
        this.exitCode = null;
        this.fault = null;
        this.ram = new Ram();
        this.paged = new Paged(this.ram, this);
        this.boot32 = new BootCpu(this.ram, this);
        this.long64 = new LongCpu(this.paged, this);
        this.desktop = new Desktop(this, this);
        this.now = opts.now ?? Date.now();
        this.reboots = 0;
        this.surface = new Surface(640, 400, 0);
        const pc = this;
        this.screen = { id: 1, text: 'La PC de Nova', visible: true, parent: null, get surface() { return pc.paint(); } };
        this.desktop.add(this.screen);
        this.restart();
    }

    /** Se prende (o se reinicia): la BIOS prepara lo suyo y carga el primer sector. */
    restart() {
        if (this.disk.length < 512 || this.disk[510] !== 0x55 || this.disk[511] !== 0xaa) {
            throw Object.assign(new Error('no-boot'), { detail: this.disk.length < 512 ? `el tuyo mide ${this.disk.length} bytes` : `en el tuyo hay ${hexh(this.disk[510], 2)} y ${hexh(this.disk[511], 2)}` });
        }
        this.cr0 = 0x10; this.cr2 = 0; this.cr3 = 0; this.cr4 = 0; this.efer = 0;
        this.gdtr = { base: 0, limit: 0 };
        this.idtr = { base: 0, limit: 0x3ff };
        this.tr = 0;
        this.idt = false; // todavía nadie hizo lidt
        this.ram.a20 = false;
        const real = (sel) => ({ sel, base: sel * 16, limit: 0xffff, big: false, long: false, writable: true });
        // DS y ES quedan apuntando a los datos de la BIOS (40h): en cada PC es distinto, y por eso el arranque los pone.
        this.seg = [real(0x40), real(0), real(0), real(0x40), real(0), real(0)];
        const ticks = this.cpu?.ticks ?? 0;
        const cpu = (this.cpu = this.boot32);
        cpu.ticks = ticks;
        cpu.stiAt = -1;
        cpu.mem = this.ram;
        cpu.r.fill(0);
        cpu.set(EAX, 2, 0xaa55);
        cpu.set(ESP, 2, 0x6f00);
        cpu.eflags = 0x202;
        cpu.eip = 0x7c00;
        for (let n = 0; n < 256; n++) this.ram.write(n * 4, 4, romVector(n));
        this.ram.write(0x413, 2, 639);
        this.ram.write(0x46c, 4, 0);
        this.halted = false;
        this.lastHalt = -10;
        this.lastPoll = cpu.ticks;
        this.pic = { base: [8, 0x70], mask: [0, 0], irr: 0, isr: 0, init: [0, 0], read: 0 };
        this.pit = { latch: 65536, low: null, next: this.desktop.clock + 1000 / 18.2065, held: null, due: 0 };
        this.kbd = { codes: [], out: null, last: 0, shift: false, ext: false, chars: [], command: 0 };
        this.irq = false;
        this.cursor = { x: 0, y: 0, shape: 0x0607 };
        this.crt = 0;
        this.cmos = 0;
        this.clear(0x07);
        this.ram.load(0x7c00, this.disk.subarray(0, 512));
    }

    get mem() {
        return this.cpu.mem;
    }

    get long() {
        return this.cpu === this.long64;
    }

    /** 16, 32 o 64: el ancho del código que está corriendo. */
    get bits() {
        return this.long ? 64 : this.seg[CS].big ? 32 : 16;
    }

    get mode() {
        if (this.long) return 'largo';
        if (this.efer & LMA) return 'largo, en 32 bits todavía';
        return this.cr0 & PE ? (this.seg[CS].big ? 'protegido' : 'protegido, en 16 bits todavía') : 'real';
    }

    /** Los registros de control y los segmentos, por su nombre (para el estado esperado). */
    control(name) {
        const k = SEG_NAMES.indexOf(name.toUpperCase());
        if (k >= 0) return this.seg[k].sel;
        return name === 'modo' ? this.bits : name === 'a20' ? +this.ram.a20 : this[name] >>> 0;
    }

    // ── Correr ───────────────────────────────────────────────────────────────────────────────────────────

    run(limit = 100_000) {
        if (this.exitCode !== null) return this.fault ? 'fault' : 'exit';
        const end = this.cpu.ticks + limit;
        for (;;) {
            try {
                for (;;) {
                    if (this.halted) this.sleep();
                    const cpu = this.cpu;
                    if (cpu.ticks >= end) return 'running';
                    if (cpu.ticks - this.lastPoll >= 200) this.poll();
                    if (this.irq && cpu.ie && cpu.ticks > cpu.stiAt && this.serve()) continue;
                    if (cpu.eip === this.snapAt && !this.snapshot) this.snapshot = { ...cpu.saved(), cpu, control: Object.fromEntries(['cr0', 'cr2', 'cr3', 'cr4', 'efer', 'modo', 'a20', 'cs', 'ds', 'es', 'ss', 'fs', 'gs'].map((k) => [k, this.control(k)])) };
                    cpu.step();
                    if (cpu.eip === cpu.start && !cpu.rep && cpu === this.cpu) this.spin(); // jmp $
                }
            } catch (e) {
                const status = this.caught(e);
                if (status) return status;
            }
        }
    }

    /** Lo que frenó a la CPU: un servicio de la BIOS, una excepción, una espera o el final. */
    caught(e) {
        const cpu = this.cpu;
        try {
            if (e instanceof Restarted) return null;
            if (e instanceof RomEntry) {
                this.rom(e.at);
                return null;
            }
            if (e instanceof Fault && e.kind !== 'pc') {
                this.exception(e instanceof Trap ? e : new Trap(VECTOR[e.kind] ?? 6, VECTOR[e.kind] === 13 ? 0 : null, CAUSE[e.kind] ?? (e.detail || 'la CPU no entiende esos bytes como una orden')));
                return null;
            }
        } catch (inner) {
            e = inner;
        }
        if (e instanceof Restarted) return null;
        if (e instanceof Exit) {
            this.exitCode = e.code & 0xff;
            return 'exit';
        }
        if (e instanceof Block) {
            if (!this.halted) { cpu.eip = cpu.start; cpu.ticks--; }
            return e.kind === 'again' ? null : e.kind;
        }
        if (e instanceof Fault) {
            this.fault = e;
            e.addr ??= cpu.start;
            e.os = 'pc';
            this.exitCode = 1;
            return 'fault';
        }
        throw e;
    }

    /** ¿El programa puso manejadores suyos para el reloj o el teclado? */
    ownHandlers() {
        if (this.cr0 & PE) return !!this.cpu.ie;
        const own = (n) => !this.fromBios(n);
        return own(this.pic.base[0]) || own(this.pic.base[0] + 1) || own(0x1c);
    }

    halt() {
        const { cpu } = this;
        // Un «hlt / jmp» sin nada más: la máquina terminó y se quedó quieta.
        const still = cpu.ticks - this.lastHalt <= 2;
        this.lastHalt = cpu.ticks;
        if (!cpu.ie || (still && !this.ownHandlers())) this.finish();
        this.halted = true;
    }

    spin() {
        if (!this.cpu.ie || !this.ownHandlers()) this.finish();
        this.halted = true;
        this.lastHalt = this.cpu.ticks;
    }

    /** El programa llegó a su final: la PC queda prendida, con la pantalla como estaba. */
    finish(code = 0) {
        throw new Exit(code);
    }

    /** La CPU duerme hasta la próxima interrupción. */
    sleep() {
        for (;;) {
            this.poll();
            if (this.irq) { this.halted = false; return; }
            const due = this.desktop.due();
            const tick = (this.pic.mask[0] & 1) === 0 ? this.pit.next : null;
            const next = due === null ? tick : tick === null ? due : Math.min(due, tick);
            if (next === null && !this.paced) this.finish(); // nadie la va a despertar
            if (this.paced) {
                this.desktop.until = next;
                throw new Block('window');
            }
            this.desktop.clock = Math.max(this.desktop.clock, next);
        }
    }

    /** Pasa el tiempo: el reloj, las teclas y quién pide una interrupción. */
    poll() {
        const { desktop, cpu, pit } = this;
        if (!this.paced) desktop.clock += Math.max(0, cpu.ticks - this.lastPoll) / ORDERS_PER_MS;
        this.lastPoll = cpu.ticks;
        desktop.play();
        if (this.off) this.finish();
        if (!this.paced && desktop.due() === null && desktop.clock - desktop.quiet > QUIET) this.finish(); // la persona apaga la PC
        if (desktop.clock >= pit.next) {
            const period = (pit.latch * 1000) / PIT_HZ;
            const count = Math.floor((desktop.clock - pit.next) / period) + 1;
            pit.next += period * count;
            pit.due += count; // si pasaron varios latidos juntos, la BIOS los cuenta a todos
            this.raise(0);
        }
        this.nextKey();
    }

    // ── Interrupciones ───────────────────────────────────────────────────────────────────────────────────

    raise(n) {
        this.pic.irr |= 1 << n;
        this.refresh();
    }

    /** ¿Hay alguna pidiendo que se la atienda? Una en curso (sin su «fin de interrupción») frena a las demás. */
    refresh() {
        const { irr, isr, mask } = this.pic;
        const ready = irr & ~mask[0] & 0xff;
        const first = ready & -ready;
        this.irq = !!ready && (!isr || first < (isr & -isr));
    }

    serve() {
        const { pic } = this;
        const ready = pic.irr & ~pic.mask[0] & 0xff;
        const bit = ready & -ready;
        const n = 31 - Math.clz32(bit);
        pic.irr &= ~bit;
        pic.isr |= bit;
        this.refresh();
        this.cpu.start = this.cpu.eip;
        const vector = pic.base[0] + n;
        if (this.fromBios(vector)) return this.service(vector, true) === 'hooked'; // la BIOS lo atiende sin que se note
        this.deliver(vector, { irq: n });
        this.arrived = IRQ_NAME[n] ?? `la IRQ ${n}`;
        this.cpu.ticks++; // en el paso a paso, la llegada es un paso
        return true;
    }

    /** ¿Esa interrupción la sigue atendiendo la BIOS? (Solo en modo real: después, la BIOS ya no sirve.) */
    fromBios(n) {
        return !(this.cr0 & PE) && this.ram.read(this.idtr.base + n * 4, 4) === romVector(n);
    }

    /** int n, puesto por el programa. */
    interrupt(cpu, n) {
        if (this.fromBios(n)) return this.service(n);
        this.deliver(n, { soft: true });
    }

    /** Lleva la CPU al manejador: guarda por dónde iba y salta a donde dice la tabla. */
    deliver(n, { code = null, soft = false, irq = null } = {}) {
        const { cpu } = this;
        const who = irq !== null ? `llegó ${IRQ_NAME[irq] ?? `la IRQ ${irq}`}, que es la interrupción ${hexh(n)},` : soft ? `el programa pidió int ${hexh(n)}` : `la excepción ${n}`;
        if (!(this.cr0 & PE)) {
            const to = this.ram.read(this.idtr.base + n * 4, 4);
            const ip = cpu.ip;
            const cs = this.seg[CS].sel;
            cpu.push(cpu.eflags & 0xffff, 2);
            cpu.push(cs, 2);
            cpu.push(ip, 2);
            cpu.ie = 0;
            this.enterCode(this.codeSegment(to >>> 16), to & 0xffff);
            return;
        }
        if (!this.idt) throw gp(`${who} y todavía no hay una IDT que diga quién la atiende (falta el lidt)${soft && [0x10, 0x13, 0x16].includes(n) ? ': la BIOS solo sirve en modo real' : ''}`, n * 8 + 2);
        const long = !!(this.efer & LMA);
        const size = long ? 16 : 8;
        const where = this.idtr.base + n * size;
        if (n * size + size - 1 > this.idtr.limit) throw gp(`${who} y la IDT mide ${this.idtr.limit + 1} bytes: no llega hasta la fila ${n} (cada una ocupa ${size})`, n * 8 + 2);
        const lo = this.mem.read(where, 4);
        const hi = this.mem.read(where + 4, 4);
        const type = (hi >>> 8) & 0x1f;
        if (type !== 0xe && type !== 0xf) throw gp(`${who} y la fila ${n} de la IDT no es una puerta: su byte de tipo vale ${hexh((hi >>> 8) & 0xff, 2)}, y va 8Eh`, n * 8 + 2);
        if (!(hi & 0x8000)) throw new Trap(11, n * 8 + 2, `${who} y la fila ${n} de la IDT no está presente (bit 7 del tipo en 0)`);
        const to = (lo & 0xffff) | (hi & 0xffff0000);
        const target = this.codeSegment(lo >>> 16);
        const flags = cpu.eflags;
        if (long) {
            if (!target.long) throw gp(`la fila ${n} de la IDT apunta al segmento ${hexh(target.sel)}, que no es de 64 bits`);
            if (!this.long) throw gp(`${who} en medio del salto a 64 bits: antes va cli`);
            const sp = cpu.q[4];
            cpu.q[4] = sp & ~15n;
            for (const v of [this.seg[SS].sel, sp, flags, this.seg[CS].sel, cpu.eip, ...(code === null ? [] : [code])]) cpu.push(BigInt(v));
        } else {
            cpu.push(flags, 4);
            cpu.push(this.seg[CS].sel, 4);
            cpu.push(cpu.ip, 4);
            if (code !== null) cpu.push(code, 4);
        }
        if (type === 0xe) cpu.ie = 0;
        this.enterCode(target, long ? to + this.mem.read(where + 8, 4) * 2 ** 32 : to >>> 0);
    }

    /** Una excepción: la atiende el programa, si puso quién; si no, la PC se reinicia sola (acá, frena y explica). */
    exception(e) {
        const { cpu } = this;
        const at = cpu.start;
        if (!(this.cr0 & PE)) {
            const n = e.vector;
            if (this.fromBios(n)) throw Object.assign(new Fault('pc', 'pc', at, e.detail), { why: 'real', vector: n });
        }
        cpu.eip = n64(at, this.long);
        try {
            this.deliver(e.vector, { code: this.cr0 & PE ? e.code : null });
        } catch (second) {
            if (!(second instanceof Trap)) throw second;
            try {
                this.deliver(8, { code: 0 });
            } catch (third) {
                if (!(third instanceof Trap)) throw third;
                throw Object.assign(new Fault('pc', 'pc', at, e.detail), { why: 'triple', vector: e.vector });
            }
        }
        this.note(`excepción ${e.vector}`, e.detail);
    }

    // ── Segmentos y modos ────────────────────────────────────────────────────────────────────────────────

    descriptor(sel) {
        const row = sel >> 3;
        if (sel & 4) throw gp(`el selector ${hexh(sel)} tiene prendido el bit 2 (habla de la LDT): las filas de la GDT van de 8 en 8`, sel);
        if (row * 8 + 7 > this.gdtr.limit) throw gp(`el selector ${hexh(sel)} pide la fila ${row} de la GDT, y ${this.gdtr.base ? `la que cargaste con lgdt mide ${this.gdtr.limit + 1} bytes (${Math.floor((this.gdtr.limit + 1) / 8)} filas)` : 'todavía no cargaste ninguna (falta el lgdt)'}`, sel & ~3);
        const at = this.gdtr.base + row * 8;
        const lo = this.mem.read(at, 4);
        const hi = this.mem.read(at + 4, 4);
        const access = (hi >>> 8) & 0xff;
        if (!(access & 0x80)) throw new Trap(11, sel & ~3, `la fila ${row} de la GDT (selector ${hexh(sel)}) no está presente: su byte de acceso vale ${hexh(access, 2)}`);
        if (!(access & 0x10)) throw gp(`la fila ${row} de la GDT (selector ${hexh(sel)}) no es de código ni de datos: su byte de acceso vale ${hexh(access, 2)}`, sel & ~3);
        let limit = (lo & 0xffff) | (hi & 0xf0000);
        if (hi & 0x800000) limit = limit * 4096 + 4095;
        return { sel, base: ((lo >>> 16) | ((hi & 0xff) << 16) | (hi & 0xff000000)) >>> 0, limit, big: !!(hi & 0x400000), long: !!(hi & 0x200000), code: !!(access & 8), writable: !(access & 8) && !!(access & 2) };
    }

    loadSeg(n, sel) {
        if (!(this.cr0 & PE)) {
            this.seg[n] = { ...this.seg[n], sel, base: sel * 16, writable: true, empty: false };
            return;
        }
        if (sel < 4) {
            if (n === SS && !this.long) throw gp('SS no puede quedar en 0: sin segmento de pila no hay dónde guardar nada');
            this.seg[n] = { sel, base: 0, limit: 0xffffffff, empty: true };
            return;
        }
        const s = this.descriptor(sel);
        if (n === SS && !s.writable) throw gp(`SS = ${hexh(sel)} no es un segmento de datos donde se pueda escribir: la pila lo necesita`, sel);
        this.seg[n] = s;
    }

    codeSegment(sel) {
        if (!(this.cr0 & PE)) return { ...this.seg[CS], sel, base: sel * 16, big: false, long: false };
        if (sel < 4) throw gp('se quiso saltar con el selector 0, la fila nula de la GDT');
        const s = this.descriptor(sel);
        if (!s.code) throw gp(`se quiso saltar con el selector ${hexh(sel)}, que es un segmento de datos y no de código`, sel & ~3);
        return s;
    }

    /** Salta a segmento:dirección; si el segmento es de otro ancho, cambia la CPU. */
    enterCode(s, off) {
        const before = this.bits;
        if (this.efer & LMA && s.long) this.use(this.long64);
        else {
            if (this.long) this.use(this.boot32);
            if (off > s.limit) throw gp(`se quiso saltar a ${hexh(off)}, más allá del límite del segmento de código (${hexh(s.limit)})`);
        }
        this.seg[CS] = s;
        this.cpu.eip = this.long ? off : (s.base + off) >>> 0;
        if (this.bits !== before) this.note('salto lejano', `la CPU pasa a ejecutar en ${this.bits} bits`);
    }

    /** La otra CPU sigue por donde iba esta: los mismos registros, vistos del otro ancho. */
    use(next) {
        const old = this.cpu;
        if (old === next) return;
        for (let n = 0; n < 8; n++) {
            if (next === this.long64) next.q[n] = BigInt(old.r[n]);
            else next.r[n] = old.lo[2 * n];
        }
        next.eflags = old.eflags;
        for (const k of ['ticks', 'start', 'stiAt', 'rep', 'eip']) next[k] = old[k];
        next.mem = this.cr0 & PG ? this.paged : this.ram;
        this.cpu = next;
    }

    writeControl(cr, v) {
        this.note(`mov cr${cr}`, `${hexh(this[`cr${cr}`], 8)} → ${hexh(v, 8)}`);
        if (cr === 0) {
            v |= 0x10;
            if (v & PG && !(v & PE)) throw gp('CR0.PG (páginas) no se puede prender sin CR0.PE (modo protegido)');
            if (v & PG && !(this.cr0 & PG)) {
                if (!(this.efer & LME)) throw Object.assign(new Fault('pc', 'pc', this.cpu.start), { why: 'paging32' });
                if (!(this.cr4 & PAE)) throw gp('se prendió CR0.PG con el modo largo pedido y CR4.PAE (el bit 5) apagado');
                this.efer |= LMA;
            } else if (!(v & PG) && this.cr0 & PG) {
                if (this.long) throw gp('en 64 bits las páginas no se pueden apagar');
                this.efer &= ~LMA;
            }
            this.cr0 = v >>> 0;
            this.cpu.mem = v & PG ? this.paged : this.ram;
        } else {
            if (cr === 4 && this.efer & LMA && !(v & PAE)) throw gp('CR4.PAE no se puede apagar en modo largo');
            this[`cr${cr}`] = v;
        }
        this.paged.cache.clear();
    }

    writeEfer(v) {
        if ((v ^ this.efer) & LME && this.cr0 & PG) throw gp('EFER.LME no se puede cambiar con las páginas prendidas: va antes que CR0.PG');
        this.note('wrmsr EFER', `${hexh(this.efer, 8)} → ${hexh((v & 0x901) | (this.efer & LMA), 8)}`);
        this.efer = (v & 0x901) | (this.efer & LMA);
    }

    loadTable(name, limit, base) {
        this[name] = { base, limit };
        if (name === 'idtr') this.idt = true;
        this.note(name === 'gdtr' ? 'lgdt' : 'lidt', `${name === 'gdtr' ? 'GDT' : 'IDT'} en ${hexh(base)}, ${limit + 1} bytes`);
    }

    syscall() {
        throw new Trap(6, null, 'syscall llama a un sistema operativo, y acá no hay ninguno: no hay quien atienda');
    }

    // ── Los puertos ──────────────────────────────────────────────────────────────────────────────────────

    in(port, size) {
        if (size > 1) return size === 2 ? this.in(port, 1) | (this.in(port + 1, 1) << 8) : 0xffffffff;
        const { pic, kbd, pit } = this;
        switch (port) {
            case 0x20: return pic.read ? pic.isr : pic.irr;
            case 0x21: return pic.mask[0];
            case 0xa1: return pic.mask[1];
            case 0x40: {
                const count = pit.held ?? Math.floor(((pit.next - this.clock()) * PIT_HZ) / 1000) & 0xffff;
                pit.held = pit.held === null || pit.second ? null : count;
                const v = pit.second ? count >> 8 : count & 0xff;
                pit.second = !pit.second;
                if (pit.second) pit.held = count;
                return v;
            }
            case 0x60: {
                const v = kbd.out ?? kbd.last;
                kbd.last = v;
                kbd.out = null;
                this.nextKey();
                return v;
            }
            case 0x61: return Math.floor(this.clock() * 66) & 1 ? 0x10 : 0;
            case 0x64: return (kbd.out === null ? 0 : 1) | 0x1c;
            case 0x71: return this.readCmos(this.cmos);
            case 0x92: return this.ram.a20 ? 2 : 0;
            case 0xe9: return 0xe9;
            case 0x3d5: { const at = this.cursor.y * 80 + this.cursor.x; return this.crt === 0xe ? at >> 8 : this.crt === 0xf ? at & 0xff : 0; }
            case 0x3da: return Math.floor(this.clock() / 8) % 2 ? 8 : 0;
            case 0x3fd: return 0x60;
        }
        return 0xff; // nadie contesta en ese puerto
    }

    out(port, v, size) {
        if (size > 1 && ![0x604, 0xb004].includes(port)) {
            for (let k = 0; k < size; k++) this.out(port + k, (v >>> (8 * k)) & 0xff, 1);
            return;
        }
        const { pic, pit, kbd } = this;
        switch (port) {
            case 0xe9: case 0x3f8: this.debug.push(v); this.output.push(v); return;
            case 0x501: this.note('out 501h', 'la PC se apaga'); this.finish(((v << 1) | 1) & 0xff); return;
            case 0x604: case 0xb004: if (v & 0x2000) { this.note(`out ${hexh(port)}`, 'la PC se apaga'); this.finish(); } return;
            case 0x20: case 0xa0: {
                const k = port === 0x20 ? 0 : 1;
                if (v & 0x10) pic.init[k] = 1; // ICW1: empieza la configuración; siguen tres bytes por el otro puerto
                else if (v & 0x08) pic.read = v & 1;
                else if (v & 0x20 && !k) { pic.isr &= pic.isr - 1; this.refresh(); } // EOI: la que está en curso terminó
                return;
            }
            case 0x21: case 0xa1: {
                const k = port === 0x21 ? 0 : 1;
                if (pic.init[k]) {
                    if (pic.init[k] === 1) { pic.base[k] = v & 0xf8; if (!k) this.note('PIC', `las IRQ 0 a 7 pasan a ser las interrupciones ${hexh(v & 0xf8)} a ${hexh((v & 0xf8) + 7)}`); }
                    pic.init[k] = pic.init[k] === 3 ? 0 : pic.init[k] + 1;
                } else pic.mask[k] = v;
                this.refresh();
                return;
            }
            case 0x43: pit.low = null; if (!(v & 0x30)) pit.held = null; pit.second = false; return;
            case 0x40:
                if (pit.low === null) { pit.low = v; return; }
                pit.latch = ((v << 8) | pit.low) || 65536;
                pit.low = null;
                pit.next = this.clock() + (pit.latch * 1000) / PIT_HZ;
                this.note('PIT', `el reloj late ${Math.round(PIT_HZ / pit.latch)} veces por segundo`);
                return;
            case 0x64:
                if (v === 0xfe) return this.reboot();
                kbd.command = v;
                return;
            case 0x60: if (kbd.command === 0xd1) this.setA20(!!(v & 2)); kbd.command = 0; return;
            case 0x70: this.cmos = v & 0x7f; return;
            case 0x92: if (v & 1) return this.reboot(); this.setA20(!!(v & 2)); return;
            case 0x3d4: this.crt = v; return;
            case 0x3d5: {
                let at = this.cursor.y * 80 + this.cursor.x;
                if (this.crt === 0xe) at = (at & 0xff) | (v << 8);
                else if (this.crt === 0xf) at = (at & 0xff00) | v;
                else return;
                Object.assign(this.cursor, { x: at % 80, y: Math.floor(at / 80) });
                this.ram.dirty = true;
            }
        }
    }

    clock() {
        return this.paced ? this.desktop.clock : this.desktop.clock + (this.cpu.ticks - this.lastPoll) / ORDERS_PER_MS;
    }

    setA20(on) {
        if (on !== this.ram.a20) this.note('A20', on ? 'la línea 20, destrabada: se ve toda la memoria' : 'la línea 20, trabada');
        this.ram.a20 = on;
    }

    readCmos(k) {
        const d = new Date(this.now + this.clock());
        return { 0: bcd(d.getSeconds()), 2: bcd(d.getMinutes()), 4: bcd(d.getHours()), 6: d.getDay() + 1, 7: bcd(d.getDate()), 8: bcd(d.getMonth() + 1), 9: bcd(d.getFullYear() % 100), 0xb: 2, 0x32: bcd(Math.floor(d.getFullYear() / 100)) }[k] ?? 0;
    }

    reboot() {
        this.note('reinicio', 'la PC vuelve a empezar');
        if (++this.reboots > 20) throw Object.assign(new Fault('pc', 'pc', this.cpu.start), { why: 'reboot' });
        this.restart();
        throw new Restarted();
    }

    // ── El teclado ───────────────────────────────────────────────────────────────────────────────────────

    /** Lo que hace la persona: los códigos que manda el teclado al apretar y al soltar. */
    act(e) {
        if (e.type === 'close') { this.off = true; return; }
        const { codes } = this.kbd;
        if (e.type === 'up' && e.vk === undefined && e.ch === undefined) return;
        const ch = e.ch ?? (e.vk >= 48 && e.vk <= 90 ? String.fromCharCode(e.vk).toLowerCase() : null);
        if (EXTENDED[e.vk]) {
            const c = EXTENDED[e.vk];
            if (e.type !== 'up') codes.push(0xe0, c);
            if (e.type === 'up' || !e.hold) codes.push(0xe0, c | 0x80);
            return;
        }
        const found = PLAIN[e.vk] ? [PLAIN[e.vk], ''] : ch ? Object.entries(LAYOUT).find(([, pair]) => pair.includes(ch)) : null;
        if (!found || !['key', 'char', 'up'].includes(e.type)) return;
        const code = Number(found[0]);
        const shift = ch && found[1][0] !== ch;
        if (e.type !== 'up') codes.push(...(shift ? [0x2a] : []), code);
        if (e.type === 'up' || !e.hold) codes.push(code | 0x80, ...(shift ? [0xaa] : []));
    }

    nextKey() {
        const { kbd } = this;
        if (kbd.out !== null || !kbd.codes.length) return;
        kbd.out = kbd.codes.shift();
        this.raise(1);
    }

    /** El manejador de la BIOS (int 9): del código de la tecla a la letra, que queda esperando en su cola. */
    biosKey() {
        const { kbd } = this;
        const code = this.in(0x60, 1);
        if (code === 0xe0) { kbd.ext = true; return; }
        const ext = kbd.ext;
        kbd.ext = false;
        if (code === 0x2a || code === 0x36) { kbd.shift = true; return; }
        if (code === 0xaa || code === 0xb6) { kbd.shift = false; return; }
        if (code & 0x80 || kbd.chars.length >= 15) return;
        kbd.chars.push({ scan: code, ascii: ext ? 0 : (LAYOUT[code]?.charCodeAt(kbd.shift ? 1 : 0) ?? 0), ext });
    }

    /** int 16h mira la cola: antes, la BIOS atiende lo que el teclado tenga pendiente (salvo que el programa se haya quedado con int 9). */
    keys() {
        this.poll();
        const own = !this.fromBios(9);
        for (let n = 0; !own && this.kbd.out !== null && !this.kbd.chars.length && n < 64; n++) { this.biosKey(); this.pic.irr &= ~2; this.refresh(); }
        return this.kbd.chars;
    }

    // ── La BIOS ──────────────────────────────────────────────────────────────────────────────────────────

    /** La CPU llegó a la memoria de la BIOS: por una interrupción encadenada, o por un salto. */
    rom(at) {
        const { cpu } = this;
        cpu.start = cpu.eip;
        if (at === 0xffff0) return this.reboot();
        const n = at - ROM - STUBS;
        if (this.cr0 & PE || n < 0 || n > 255) throw Object.assign(new Fault('pc', 'pc', at), { why: this.cr0 & PE ? 'no-bios' : 'lost' });
        const saved = { sp: cpu.r[ESP], seg: this.seg[CS], ticks: cpu.ticks, eip: cpu.eip };
        const ip = cpu.pop(2);
        const cs = cpu.pop(2);
        const flags = cpu.pop(2);
        this.seg[CS] = this.codeSegment(cs);
        cpu.eip = this.seg[CS].base + ip;
        cpu.eflags = (cpu.eflags & 0xffff0000) | flags;
        cpu.ticks++;
        try {
            this.service(n, true);
        } catch (e) {
            if (e instanceof Block) {
                cpu.r[ESP] = saved.sp;
                this.seg[CS] = saved.seg;
                cpu.eip = cpu.start = saved.eip;
            }
            throw e;
        }
    }

    service(n, chained = false) {
        const { cpu } = this;
        if (chained && n === this.pic.base[0]) return this.biosTick();
        if (chained && n === 9) {
            this.biosKey();
            this.out(0x20, 0x20, 1);
            return undefined;
        }
        const ah = cpu.get(4, 1);
        switch (n) {
            case 0x10: return this.video(ah);
            case 0x11: cpu.set(EAX, 2, 0x4021); return this.note('int 11h', 'qué hay conectado');
            case 0x12: cpu.set(EAX, 2, 639); return this.note('int 12h', 'AX = 639 KB de memoria baja');
            case 0x13: return this.diskService(ah);
            case 0x15: return this.system(ah);
            case 0x16: return this.keyboard(ah);
            case 0x19: return this.reboot();
            case 0x1a: return this.time(ah);
            case 0x1c: return undefined;
        }
        if (chained && n >= this.pic.base[0] && n < this.pic.base[0] + 8) { this.out(0x20, 0x20, 1); return undefined; }
        throw Object.assign(new Fault('pc', 'pc', cpu.start), { why: n === 0x21 || n === 0x20 ? 'dos' : n === 0x80 ? 'linux' : 'no-service', vector: n });
    }

    /** El latido de la BIOS: suma uno en 0040:006C y le avisa a int 1Ch, que es el lugar para enganchar algo propio. */
    biosTick() {
        this.ram.write(0x46c, 4, (this.ram.read(0x46c, 4) + Math.max(1, this.pit.due)) >>> 0);
        this.pit.due = 0;
        this.out(0x20, 0x20, 1);
        if (this.fromBios(0x1c)) return undefined;
        this.deliver(0x1c, { soft: true });
        this.arrived = 'el latido del reloj, que la BIOS pasa a int 1Ch,';
        this.cpu.ticks++;
        return 'hooked';
    }

    unsupported(what) {
        throw Object.assign(new Fault('pc', 'pc', this.cpu.start, what), { why: 'bios' });
    }

    // La pantalla ----------------------------------------------------------------------------------------------

    clear(attr) {
        for (let k = 0; k < 2000; k++) this.ram.write(VIDEO + 2 * k, 2, (attr << 8) | 32);
        Object.assign(this.cursor, { x: 0, y: 0 });
    }

    scroll(lines, attr, top = 0, left = 0, bottom = 24, right = 79) {
        const { ram } = this;
        const height = bottom - top + 1;
        const n = lines === 0 ? 0 : Math.max(-height, Math.min(height, lines));
        const rows = Array.from({ length: height }, (_, k) => (n >= 0 ? top + k : bottom - k));
        for (const y of rows) {
            const from = y + n;
            for (let x = left; x <= right; x++) {
                const inside = n !== 0 && from >= top && from <= bottom;
                ram.write(VIDEO + (y * 80 + x) * 2, 2, inside ? ram.read(VIDEO + (from * 80 + x) * 2, 2) : (attr << 8) | 32);
            }
        }
    }

    /** Escribe una letra como una terminal: baja de renglón, y la pantalla sube cuando se llena. */
    teletype(ch, attr = null) {
        const c = this.cursor;
        this.output.push(ch);
        if (ch === 7) return;
        if (ch === 8) { if (c.x) c.x--; }
        else if (ch === 13) c.x = 0;
        else if (ch === 10) c.y++;
        else {
            const at = VIDEO + (c.y * 80 + c.x) * 2;
            this.ram.write(at, 1, ch);
            if (attr !== null) this.ram.write(at + 1, 1, attr);
            if (++c.x === 80) { c.x = 0; c.y++; }
        }
        if (c.y > 24) { c.y = 24; this.scroll(1, 7); }
        this.ram.dirty = true;
    }

    video(ah) {
        const { cpu, ram, cursor } = this;
        const al = cpu.get(EAX, 1);
        const cell = () => VIDEO + (cursor.y * 80 + cursor.x) * 2;
        switch (ah) {
            case 0x00:
                if (![2, 3].includes(al & 0x7f)) this.unsupported(`el modo de video ${hexh(al)}: el tablero tiene el 3, texto de 80×25 en 16 colores`);
                this.clear(7);
                cursor.shape = 0x0607;
                return this.note('int 10h', 'AH = 00h: pantalla de texto de 80×25, limpia');
            case 0x01: cursor.shape = cpu.get(ECX, 2); ram.dirty = true; return this.note('int 10h', `AH = 01h: el cursor${cursor.shape & 0x2000 ? ', escondido' : ' cambia de forma'}`);
            case 0x02:
                Object.assign(cursor, { x: Math.min(79, cpu.get(EDX, 1)), y: Math.min(24, cpu.get(6, 1)) });
                ram.dirty = true;
                return this.note('int 10h', `AH = 02h: el cursor va a la fila ${cursor.y}, columna ${cursor.x}`);
            case 0x03:
                cpu.set(ECX, 2, cursor.shape);
                cpu.set(EDX, 2, (cursor.y << 8) | cursor.x);
                return this.note('int 10h', `AH = 03h: el cursor está en la fila ${cursor.y}, columna ${cursor.x}`);
            case 0x05: return this.note('int 10h', 'AH = 05h: página de pantalla');
            case 0x06: case 0x07: {
                const [cx, dx] = [cpu.get(ECX, 2), cpu.get(EDX, 2)];
                this.scroll(ah === 6 ? al : -al, cpu.get(7, 1), cx >> 8, cx & 0xff, Math.min(24, dx >> 8), Math.min(79, dx & 0xff));
                return this.note('int 10h', `AH = 0${ah}h: ${al ? `corre ${al} renglones` : 'limpia'} de (${cx >> 8}, ${cx & 0xff}) a (${dx >> 8}, ${dx & 0xff})`);
            }
            case 0x08: cpu.set(EAX, 2, ram.read(cell(), 2)); return this.note('int 10h', 'AH = 08h: lee la letra y el color bajo el cursor');
            case 0x09: case 0x0a: {
                const count = Math.min(cpu.get(ECX, 2), 2000 - (cursor.y * 80 + cursor.x));
                for (let k = 0; k < count; k++) {
                    ram.write(cell() + 2 * k, 1, al);
                    if (ah === 9) ram.write(cell() + 2 * k + 1, 1, cpu.get(EBX, 1));
                }
                return this.note('int 10h', `AH = ${hexh(ah, 2)}: ${count} × «${CP437[al]}»${ah === 9 ? ` con el color ${hexh(cpu.get(EBX, 1), 2)}` : ''}`);
            }
            case 0x0e: this.teletype(al); return this.note('int 10h', 'AH = 0Eh', al);
            case 0x0f: cpu.set(EAX, 2, 0x5003); cpu.set(7, 1, 0); return this.note('int 10h', 'AH = 0Fh: modo 3, 80 columnas');
            case 0x10: return this.note('int 10h', 'AH = 10h: colores');
            case 0x13: {
                const count = cpu.get(ECX, 2);
                const old = { ...cursor };
                Object.assign(cursor, { x: cpu.get(EDX, 1), y: cpu.get(6, 1) });
                const at = this.seg[ES].base + cpu.get(EBP, 2);
                const step = al & 2 ? 2 : 1;
                for (let k = 0; k < count; k++) this.teletype(ram.read(at + k * step, 1), step === 2 ? ram.read(at + k * 2 + 1, 1) : cpu.get(EBX, 1));
                if (!(al & 1)) Object.assign(cursor, old);
                return this.note('int 10h', `AH = 13h: un texto de ${count} letras`);
            }
        }
        return this.unsupported(`la función ${hexh(ah, 2)} de int 10h`);
    }

    // El disco -------------------------------------------------------------------------------------------------

    /** Un disquete de 1,44 MB: 80 cilindros, 2 cabezas, 18 sectores por pista. */
    diskService(ah) {
        const { cpu } = this;
        const drive = cpu.get(EDX, 1);
        const done = (status, text) => {
            cpu.set(4, 1, status);
            cpu.cf = status ? 1 : 0;
            this.note('int 13h', `AH = ${hexh(ah, 2)}: ${text}`);
        };
        if (drive !== 0) return done(1, `no hay un disco ${hexh(drive, 2)} (arrancaste del 0, el que dijo la BIOS en DL)`);
        switch (ah) {
            case 0x00: return done(0, 'reinicia la unidad');
            case 0x02: case 0x03: case 0x04: {
                const count = cpu.get(EAX, 1);
                const cx = cpu.get(ECX, 2);
                const [cyl, sector, head] = [(cx >> 8) | ((cx & 0xc0) << 2), cx & 63, cpu.get(6, 1)];
                const where = `${count} sector${count === 1 ? '' : 'es'} desde cilindro ${cyl}, cabeza ${head}, sector ${sector}`;
                if (!sector) return done(1, `${where}: los sectores se cuentan desde 1`);
                if (!count || sector > 18 || head > 1 || cyl > 79) return done(1, `${where}: ese lugar no existe`);
                const first = ((cyl * 2 + head) * 18 + sector - 1) * 512;
                const at = this.seg[ES].base + cpu.get(EBX, 2);
                if (Math.floor(at / 65536) !== Math.floor((at + count * 512 - 1) / 65536)) return done(9, `${where}: el destino cruza una frontera de 64 KB, y el disquete no puede`);
                if (first + count * 512 > Math.ceil(this.disk.length / 512) * 512) {
                    cpu.set(EAX, 1, 0);
                    return done(4, `${where}: no se encontró, el disco se termina antes (tiene ${Math.ceil(this.disk.length / 512)} sectores)`);
                }
                if (ah === 2) {
                    const data = new Uint8Array(count * 512);
                    data.set(this.disk.subarray(first, first + data.length));
                    this.ram.load(at, data);
                } else if (ah === 3) {
                    if (first + count * 512 > this.disk.length) { const d = new Uint8Array(first + count * 512); d.set(this.disk); this.disk = d; }
                    this.disk.set(this.ram.bytes(at, count * 512), first);
                }
                return done(0, `${ah === 2 ? 'lee' : ah === 3 ? 'graba' : 'verifica'} ${where} ${ah === 2 ? '→' : '←'} ${hexh(at)}`);
            }
            case 0x08:
                cpu.set(ECX, 2, (79 << 8) | 18);
                cpu.set(EDX, 2, (1 << 8) | 1);
                cpu.set(EBX, 1, 4);
                return done(0, 'cómo es el disquete: 80 cilindros, 2 cabezas, 18 sectores');
        }
        return done(1, 'esa función no es para un disquete');
    }

    // Lo demás -------------------------------------------------------------------------------------------------

    keyboard(ah) {
        const { cpu } = this;
        const chars = this.keys();
        const wide = ah >= 0x10;
        const value = (k) => (k.scan << 8) | (k.ext && wide ? 0xe0 : k.ascii);
        switch (ah & 0xef) {
            case 0x00: {
                if (!chars.length) {
                    const due = this.desktop.due();
                    const tick = this.ownHandlers() ? this.pit.next : Infinity; // mientras espera, el reloj del programa sigue
                    if (this.paced) {
                        this.desktop.until = Math.min(due ?? Infinity, tick);
                        if (this.desktop.until === Infinity) this.desktop.until = null;
                        throw new Block('window');
                    }
                    if (due === null) this.finish(); // la persona ya no va a tocar nada más
                    this.desktop.clock = Math.max(this.desktop.clock, Math.min(due, tick));
                    throw new Block('again');
                }
                const k = chars.shift();
                cpu.set(EAX, 2, value(k));
                return this.note('int 16h', `AH = ${hexh(ah, 2)}: una tecla, AX = ${hexh(value(k), 4)}`);
            }
            case 0x01:
                cpu.zf = chars.length ? 0 : 1;
                if (chars.length) cpu.set(EAX, 2, value(chars[0]));
                return undefined; // se pregunta mil veces por segundo: no va a la bitácora
            case 0x02: cpu.set(EAX, 1, this.kbd.shift ? 2 : 0); return undefined;
        }
        return this.unsupported(`la función ${hexh(ah, 2)} de int 16h`);
    }

    system(ah) {
        const { cpu } = this;
        const ax = cpu.get(EAX, 2);
        if (ah === 0x86) {
            const ms = ((cpu.get(ECX, 2) << 16 >>> 0) + cpu.get(EDX, 2)) / 1000;
            this.poll();
            this.desktop.pause(ms);
            cpu.cf = 0;
            this.lastPoll = cpu.ticks;
            return this.note('int 15h', `AH = 86h: espera ${ms} ms`);
        }
        if (ax === 0x2400 || ax === 0x2401) { this.setA20(ax === 0x2401); cpu.set(4, 1, 0); cpu.cf = 0; return this.note('int 15h', `AX = ${hexh(ax)}: A20`); }
        if (ax === 0x2402) { cpu.set(EAX, 2, +this.ram.a20); cpu.cf = 0; return undefined; }
        if (ah === 0x88) { cpu.set(EAX, 2, 63 * 1024); cpu.cf = 0; return this.note('int 15h', 'AH = 88h: 63 MB arriba del primero'); }
        if (ax === 0xe820) {
            const MAP = [[0, 0x9fc00, 1], [0x9fc00, 0x400, 2], [0xf0000, 0x10000, 2], [0x100000, 0x3f00000, 1]];
            const k = cpu.get(EBX, 4);
            if (cpu.get(EDX, 4) !== 0x534d4150 || !MAP[k]) { cpu.cf = 1; cpu.set(4, 1, 0x86); return undefined; }
            const at = this.seg[ES].base + cpu.get(EDI, 2);
            [MAP[k][0], 0, MAP[k][1], 0, MAP[k][2]].forEach((v, i) => this.ram.write(at + 4 * i, 4, v));
            cpu.set(EAX, 4, 0x534d4150);
            cpu.set(ECX, 4, 20);
            cpu.set(EBX, 4, k + 1 < MAP.length ? k + 1 : 0);
            cpu.cf = 0;
            return this.note('int 15h', `AX = E820h: zona ${k} de la memoria`);
        }
        cpu.cf = 1;
        cpu.set(4, 1, 0x86);
        return this.note('int 15h', `AH = ${hexh(ah, 2)}: esta BIOS no la tiene (CF = 1)`);
    }

    time(ah) {
        const { cpu } = this;
        const d = new Date(this.now + this.clock());
        cpu.cf = 0;
        switch (ah) {
            case 0x00: {
                this.poll();
                const t = this.ram.read(0x46c, 4);
                cpu.set(ECX, 2, t >>> 16);
                cpu.set(EDX, 2, t & 0xffff);
                cpu.set(EAX, 1, 0);
                return this.note('int 1Ah', `AH = 00h: ${t} latidos del reloj`);
            }
            case 0x02: cpu.set(ECX, 2, (bcd(d.getHours()) << 8) | bcd(d.getMinutes())); cpu.set(EDX, 2, bcd(d.getSeconds()) << 8); return this.note('int 1Ah', 'AH = 02h: la hora');
            case 0x04: cpu.set(ECX, 2, (bcd(Math.floor(d.getFullYear() / 100)) << 8) | bcd(d.getFullYear() % 100)); cpu.set(EDX, 2, (bcd(d.getMonth() + 1) << 8) | bcd(d.getDate())); return this.note('int 1Ah', 'AH = 04h: la fecha');
        }
        return this.unsupported(`la función ${hexh(ah, 2)} de int 1Ah`);
    }

    // ── Lo que se ve ─────────────────────────────────────────────────────────────────────────────────────

    /** Un renglón de la bitácora. Las letras sueltas de AH = 0Eh se juntan en un texto. */
    note(name, text, ch = null) {
        const last = this.log.at(-1);
        if (ch !== null) {
            const shown = ch === 13 ? '⏎' : ch === 10 ? '' : CP437[ch];
            if (last?.typed !== undefined && last.typed.length < 60 && last.typed.at(-1) !== '⏎') { last.typed += shown; last.text = `int 10h · AH = 0Eh: escribe «${last.typed}»`; return; }
            this.log.push({ typed: shown, text: `int 10h · AH = 0Eh: escribe «${shown}»` });
        } else this.log.push({ text: `${name} · ${text}` });
        if (this.log.length > 2000) this.log.splice(0, 1000);
    }

    /** La pantalla, letra por letra. */
    screenText() {
        const page = this.ram.pages.get(0xb8);
        const rows = Array.from({ length: 25 }, (_, y) => Array.from({ length: 80 }, (__, x) => CP437[page[(y * 80 + x) * 2]]).join('').trimEnd());
        while (rows.length && !rows.at(-1)) rows.pop();
        return rows.length ? `${rows.join('\n')}\n` : '';
    }

    get text() {
        return this.debug.length ? this.debug.map((b) => (b === 13 || b === 10 || b === 9 ? String.fromCharCode(b) : CP437[b])).join('').replace(/\r/g, '') : this.screenText();
    }

    /** Dibuja la pantalla de texto (solo si cambió). */
    paint() {
        const { surface, ram, cursor } = this;
        if (!ram.dirty) return surface;
        ram.dirty = false;
        const page = ram.pages.get(0xb8);
        for (let k = 0; k < 2000; k++) {
            const rows = glyph(page[2 * k]);
            const attr = page[2 * k + 1];
            const [ink, paper] = [PALETTE[attr & 15], PALETTE[(attr >> 4) & 7]];
            const x0 = (k % 80) * 8;
            let at = Math.floor(k / 80) * 16 * 640 + x0;
            for (let y = 0; y < 16; y++, at += 640) for (let x = 0; x < 8; x++) surface.px[at + x] = rows[y] & (0x80 >> x) ? ink : paper;
        }
        if (!(cursor.shape & 0x2000) && this.exitCode === null) surface.fill(cursor.x * 8, cursor.y * 16 + 13, 8, 2, PALETTE[7]);
        surface.version++;
        return surface;
    }
}

const n64 = (v, long) => (long ? v : v >>> 0);

/** Se reinició: la CPU ya está otra vez en 7C00h. */
class Restarted {}
