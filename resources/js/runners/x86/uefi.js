// El firmware de mentira (D139, fase 8, bloque 2): una PC moderna recién encendida. No hay BIOS ni sector de arranque: el
// firmware UEFI carga un archivo (EFI\BOOT\BOOTX64.EFI, un PE64 con «format PE64 efi») y llama a su entrada, ya en 64 bits,
// con RCX = la manija de la imagen y RDX = la tabla del sistema. Desde esa tabla se llega a todo: el texto (ConOut), el
// teclado (ConIn), los servicios de arranque (BootServices), los que quedan siempre (RuntimeServices) y la pantalla (GOP).
//
// Las tablas están en la memoria con los offsets de la especificación, y los valores de fábrica son los de OVMF, el
// firmware de QEMU: 1280 × 800, texto de 100 × 31. Las funciones viven en páginas que no se pueden ejecutar, como las de
// Windows (calls.js): cuando el programa salta a una, se atiende acá. scripts/asm3264/probar-uefi.mjs lo compara con QEMU.

import { Memory64, Fault, PAGE, PERM } from './memory.js';
import { LongCpu } from './ring0.js';
import { Block, Exit, Native } from './calls.js';
import { Desktop } from './desktop.js';
import { Surface } from './surface.js';
import { CP437, glyph } from './cp437.js';
import { FONT_HEIGHT, FONT_WIDTH, GLYPHS } from './font.js';
import { parsePe } from './windows.js';

const ERR = 1n << 63n;
/** Los códigos de respuesta: 0 anduvo; con el bit más alto prendido, un error. */
export const EFI = {
    SUCCESS: 0n, WARN_UNKNOWN_GLYPH: 1n, LOAD_ERROR: ERR | 1n, INVALID_PARAMETER: ERR | 2n, UNSUPPORTED: ERR | 3n, BUFFER_TOO_SMALL: ERR | 5n, NOT_READY: ERR | 6n,
    OUT_OF_RESOURCES: ERR | 9n, NOT_FOUND: ERR | 14n,
};
const nameOf = (v) => Object.keys(EFI).find((k) => EFI[k] === v) ?? `${BigInt.asUintN(64, BigInt(v)).toString(16).toUpperCase()}h`;

const WIDTH = 1280;
const HEIGHT = 800;
const FRAME = 0x80000000; // donde QEMU deja la memoria de la pantalla
const FRAME_BYTES = WIDTH * HEIGHT * 4;
const TABLES = 0x75ec000; // las tablas
const CODE = 0x7100000; // las funciones del firmware
const STACK_TOP = 0x7e97000;
const STACK_BYTES = 128 * 1024; // lo que promete la especificación
const POOL = 0x6000000;
const HANDLE = 0x6809218n;
const RETURN = CODE + 0xff00; // a dónde vuelve el ret de la entrada
const QUIET = 6_000; // en una comprobación: cuánto se espera a un programa que ya no recibe nada
const ORDERS_PER_MS = 1000;

const ROW = 19; // las letras del firmware miden 8 × 19
const COL = 8;
const MODES = [[80, 25], null, [100, 31]]; // el modo 1 (80 × 50) no entra en esta pantalla
const COLORS = [0x000000, 0x000098, 0x009800, 0x009898, 0x980000, 0x980098, 0x989800, 0x989898, 0x303030, 0x0000ff, 0x00ff00, 0x00ffff, 0xff0000, 0xff00ff, 0xffff00, 0xffffff];

const GUIDS = { gop: 'dea94290dc23384a96fb7aded080516a' };
// ScanCode de las teclas especiales: otra tabla más, distinta de la de la BIOS y de la de SDL.
const SCAN = { 38: 1, 40: 2, 39: 3, 37: 4, 36: 5, 35: 6, 45: 7, 46: 8, 33: 9, 34: 10, 112: 11, 113: 12, 114: 13, 115: 14, 116: 15, 27: 0x17 };
const SCAN_NAMES = { 1: 'flecha arriba', 2: 'flecha abajo', 3: 'flecha derecha', 4: 'flecha izquierda', 0x17: 'Esc' };
const CHARS = { 13: 13, 8: 8, 9: 9, 32: 32 };

/** Las funciones de cada tabla, en su orden: la primera está en `at` y van de a 8 bytes. */
const LISTS = {
    ConOut: { at: 0, names: ['Reset', 'OutputString', 'TestString', 'QueryMode', 'SetMode', 'SetAttribute', 'ClearScreen', 'SetCursorPosition', 'EnableCursor'] },
    ConIn: { at: 0, names: ['Reset', 'ReadKeyStroke'] },
    BootServices: { at: 24, names: ['RaiseTPL', 'RestoreTPL', 'AllocatePages', 'FreePages', 'GetMemoryMap', 'AllocatePool', 'FreePool', 'CreateEvent', 'SetTimer', 'WaitForEvent', 'SignalEvent', 'CloseEvent', 'CheckEvent',
        'InstallProtocolInterface', 'ReinstallProtocolInterface', 'UninstallProtocolInterface', 'HandleProtocol', null, 'RegisterProtocolNotify', 'LocateHandle', 'LocateDevicePath', 'InstallConfigurationTable', 'LoadImage', 'StartImage',
        'Exit', 'UnloadImage', 'ExitBootServices', 'GetNextMonotonicCount', 'Stall', 'SetWatchdogTimer', 'ConnectController', 'DisconnectController', 'OpenProtocol', 'CloseProtocol', 'OpenProtocolInformation', 'ProtocolsPerHandle',
        'LocateHandleBuffer', 'LocateProtocol', 'InstallMultipleProtocolInterfaces', 'UninstallMultipleProtocolInterfaces', 'CalculateCrc32', 'CopyMem', 'SetMem', 'CreateEventEx'] },
    RuntimeServices: { at: 24, names: ['GetTime', 'SetTime', 'GetWakeupTime', 'SetWakeupTime', 'SetVirtualAddressMap', 'ConvertPointer', 'GetVariable', 'GetNextVariableName', 'SetVariable', 'GetNextHighMonotonicCount', 'ResetSystem'] },
    GOP: { at: 0, names: ['QueryMode', 'SetMode', 'Blt'] },
};
// Dónde está cada tabla, desde TABLES. La del sistema, en …018h, como en OVMF.
const PLACE = { SystemTable: 0x18, ConIn: 0x100, ConOut: 0x140, TextMode: 0x1a0, GOP: 0x200, GopMode: 0x240, GopInfo: 0x280, vendor: 0x300, RuntimeServices: 0x400, BootServices: 0x800 };
const at = (name) => TABLES + PLACE[name];

/** La memoria de la PC: sabe cuándo se pintó en la pantalla. */
class ScreenMemory extends Memory64 {
    page(addr, need) {
        if (need === PERM.W && addr >= FRAME && addr < FRAME + FRAME_BYTES) this.dirty = true;
        return super.page(addr, need);
    }
}

export class UefiPC extends Native(class {}) {
    /** @param {Uint8Array} image  el BOOTX64.EFI */
    constructor(image, opts = {}) {
        super();
        const pe = parsePe(image);
        if (pe.error || pe.bits !== 64 || pe.subsystem !== 10) throw Object.assign(new Error('exec-format'), { detail: pe.detail ?? 'no es una aplicación UEFI' });
        this.os = 'uefi';
        this.bits = 64;
        this.image = image;
        this.pe = pe;
        this.name = 'BOOTX64.EFI';
        this.base = 0;
        this.stdin = typeof opts.stdin === 'string' ? new TextEncoder().encode(opts.stdin) : (opts.stdin ?? new Uint8Array());
        this.inPos = 0;
        this.eof = true;
        this.paced = opts.paced ?? false;
        this.log = [];
        this.output = []; // cuántas letras salieron (para el tablero)
        this.serial = []; // lo que se mandó por el puerto serie COM1
        this.exitCode = null;
        this.fault = null;
        this.now = opts.now ?? Date.now();
        this.nvram = new Map(); // las variables del firmware: quedan aunque se reinicie
        this.reboots = 0;
        this.desktop = new Desktop(this, this);
        this.surface = new Surface(WIDTH, HEIGHT, 0);
        const pc = this;
        this.screen = { id: 1, text: 'La PC de Nova', visible: true, parent: null, get surface() { return pc.paint(); } };
        this.desktop.add(this.screen);
        this.restart();
    }

    // ── Prender ──────────────────────────────────────────────────────────────────────────────────────────

    restart() {
        const mem = (this.mem = new ScreenMemory());
        const ticks = this.cpu?.ticks ?? 0;
        // El firmware ya hizo lo que Nova aprendió a hacer a mano: páginas, modo largo, segmentos.
        this.cr0 = 0x80010033; this.cr2 = 0; this.cr3 = 0x7801000; this.cr4 = 0x668; this.efer = 0xd00;
        this.gdtr = { base: 0x75d6000, limit: 0x47 };
        this.idtr = { base: 0x7117018, limit: 0xfff };
        this.tr = 0;
        this.seg = [0x30, 0x38, 0x30, 0x30, 0x30, 0x30].map((sel) => ({ sel, base: 0, limit: 0xffffffff, big: true, long: sel === 0x38, writable: true }));
        this.cpu = new LongCpu(mem, this);
        this.cpu.ticks = ticks;
        this.initCalls();
        this.frame = new Uint8Array(FRAME_BYTES);
        for (let k = 0; k < FRAME_BYTES / PAGE; k++) {
            mem.pages.set(FRAME / PAGE + k, this.frame.subarray(k * PAGE, (k + 1) * PAGE));
            mem.perms.set(FRAME / PAGE + k, PERM.R | PERM.W);
        }
        mem.dirty = true;
        this.console = { mode: 2, cols: 100, rows: 31, x: 0, y: 0, attr: 7, cursor: true, cells: [] };
        this.clearText();
        this.keys = [];
        this.shift = false;
        this.events = new Map();
        this.nextEvent = 0x5f00018;
        this.pool = POOL;
        this.blocks = new Map();
        this.lastHalt = -10;
        this.lastPoll = ticks;
        this.snapshot = null;
        this.tables();
        this.loadImage();
    }

    tables() {
        const { mem } = this;
        mem.map(TABLES, 4 * PAGE, PERM.R | PERM.W); // en una PC, las tablas se pueden pisar; es cosa de cada uno
        mem.map(CODE, 16 * PAGE, PERM.R);
        const q = (a, v) => mem.write(a, 8, BigInt(v));
        const d = (a, v) => mem.write(a, 4, v);
        let code = CODE;
        for (const [table, { at: from, names }] of Object.entries(LISTS)) {
            names.forEach((name, k) => {
                if (!name) return;
                const full = `${table}->${name}`;
                this.thunks.set(code, { dll: 'el firmware', name: full, fn: SERVICES[table]?.[name] });
                q(at(table) + from + 8 * k, code);
                code += 0x40;
            });
        }
        this.thunks.set(RETURN, { dll: 'el firmware', name: '(vuelta al firmware)', fn: { leaf: true, r: 'p', f() { this.finish_(this.cpu.q[0]); } } });
        const st = at('SystemTable');
        for (const [a, sign] of [[st, 0x5453595320494249n], [at('BootServices'), 0x56524553544f4f42n], [at('RuntimeServices'), 0x56524553544e5552n]]) { q(a, sign); d(a + 8, 0x20046); d(a + 12, 0x78); }
        q(st + 24, at('vendor')); d(st + 32, 0x10000);
        q(st + 40, HANDLE + 0x40n); q(st + 48, at('ConIn')); q(st + 56, HANDLE + 0x80n); q(st + 64, at('ConOut')); q(st + 72, HANDLE + 0x80n); q(st + 80, at('ConOut'));
        q(st + 88, at('RuntimeServices')); q(st + 96, at('BootServices'));
        [...'Firmware de la Constelación'].forEach((ch, k) => mem.write(at('vendor') + 2 * k, 2, ch.charCodeAt(0)));
        q(at('ConOut') + 72, at('TextMode'));
        this.keyEvent = 0x5f00000;
        q(at('ConIn') + 16, this.keyEvent);
        const mode = at('GopMode');
        q(at('GOP') + 24, mode);
        d(mode, 1); d(mode + 4, 0); q(mode + 8, at('GopInfo')); q(mode + 16, 36); q(mode + 24, FRAME); q(mode + 32, FRAME_BYTES);
        [0, WIDTH, HEIGHT, 1, 0, 0, 0, 0, WIDTH].forEach((v, k) => d(at('GopInfo') + 4 * k, v)); // formato 1: azul, verde, rojo, reservado
        this.textMode();
    }

    /** ConOut->Mode: lo que cualquiera puede leer de la pantalla de texto. */
    textMode() {
        const c = this.console;
        [3, c.mode, c.attr, c.x, c.y, c.cursor ? 1 : 0].forEach((v, k) => this.mem.write(at('TextMode') + 4 * k, 4, v));
    }

    loadImage() {
        const { mem, pe, image } = this;
        // Las secciones, con sus permisos: en la PC suele estar todo abierto, pero acá un renglón pisado se nota.
        mem.map(pe.base, Math.max(pe.sizeOfHeaders, PAGE), PERM.R);
        mem.load(pe.base, image.subarray(0, Math.min(pe.sizeOfHeaders, image.length)));
        for (const s of pe.sections) {
            const size = Math.max(s.vsize, s.raw);
            if (!size) continue;
            const perm = (s.chars & 0x40000000 ? PERM.R : 0) | (s.chars & 0x80000000 ? PERM.W : 0) | (s.chars & 0x20000000 ? PERM.X | PERM.R : 0);
            mem.map(pe.base + s.rva, Math.ceil(size / PAGE) * PAGE, perm || PERM.R);
            if (s.raw) mem.load(pe.base + s.rva, image.subarray(s.ptr, Math.min(image.length, s.ptr + s.raw)));
        }
        mem.map(STACK_TOP - STACK_BYTES, STACK_BYTES, PERM.R | PERM.W);
        const sp = STACK_TOP - 0x7e8; // termina en 8: la vuelta ya está apilada
        mem.write(sp, 8, BigInt(RETURN));
        const { cpu } = this;
        cpu.q.fill(0n);
        cpu.q[4] = BigInt(sp);
        cpu.q[1] = HANDLE;
        cpu.q[2] = BigInt(at('SystemTable'));
        cpu.eip = pe.base + pe.entry;
        cpu.eflags = 0x202;
    }

    get mode() {
        return 'largo';
    }

    control(name) {
        const k = ['es', 'cs', 'ss', 'ds', 'fs', 'gs'].indexOf(name);
        if (k >= 0) return this.seg[k].sel;
        return name === 'modo' ? 64 : name === 'a20' ? 1 : this[name] >>> 0;
    }

    // ── Correr ───────────────────────────────────────────────────────────────────────────────────────────

    runSelf(limit = 100_000) {
        if (this.exitCode !== null) return this.fault ? 'fault' : 'exit';
        const end = this.cpu.ticks + limit;
        for (;;) {
            const cpu = this.cpu;
            try {
                while (cpu.ticks < end) {
                    if (cpu.eip === this.snapAt && !this.snapshot) this.snapshot = cpu.saved();
                    cpu.step();
                    if (cpu.eip === cpu.start && !cpu.rep) this.end(); // jmp $: la PC queda así, con su pantalla
                }
                return 'running';
            } catch (e) {
                const thunk = e instanceof Fault && e.kind === 'exec-nx' ? this.thunks.get(e.addr) : null;
                const status = thunk ? this.served(thunk, e.addr) : this.stop(e, cpu.start);
                if (status) return status;
                if (this.cpu.ticks >= end) return 'running';
            }
        }
    }

    served(thunk, addr) {
        try {
            this.poll();
            this.callNative(thunk);
            return null;
        } catch (e) {
            return this.stop(e, addr);
        }
    }

    stop(e, back) {
        if (e instanceof Restarted) return null;
        if (e instanceof Exit) {
            this.exitCode = Number(BigInt.asUintN(32, BigInt(e.code)));
            return 'exit';
        }
        if (e instanceof Block) {
            this.cpu.eip = back;
            this.cpu.ticks--;
            return e.kind;
        }
        if (e instanceof Fault) {
            this.fault = e;
            e.os = 'uefi';
            e.bits = 64;
            e.addr ??= this.cpu.start;
            this.exitCode = 1;
            return 'fault';
        }
        throw e;
    }

    /** Terminó: el programa le devolvió el control al firmware, o la PC se quedó quieta. */
    end(code = 0) {
        throw new Exit(code);
    }

    finish_(status) {
        const v = BigInt.asUintN(64, status);
        this.note('(vuelta al firmware)', [`RAX = ${v < 10n ? v : nameOf(v)}`], 'sigue con lo próximo de su lista de arranque');
        this.end(v & 0xffffffffn);
    }

    /** Pasa el tiempo y la persona hace lo suyo. */
    poll() {
        const { desktop, cpu } = this;
        if (!this.paced) desktop.clock += Math.max(0, cpu.ticks - this.lastPoll) / ORDERS_PER_MS;
        this.lastPoll = cpu.ticks;
        desktop.play();
        if (this.off) this.end();
    }

    /** El programa pregunta por una tecla y no hay: en una comprobación, si la persona ya no hace nada, al rato apaga la PC. */
    bored() {
        const { desktop } = this;
        if (!this.paced && desktop.due() === null && desktop.clock - desktop.quiet > QUIET) this.end();
    }

    halt() {
        const { cpu } = this;
        const still = cpu.ticks - this.lastHalt <= 2;
        this.lastHalt = cpu.ticks;
        if (!cpu.ie || still) this.end();
        if (!this.paced) this.desktop.clock += 10; // el reloj del firmware la despierta cada 10 ms
    }

    in(port) {
        return port === 0x3fd ? 0x60 : 0xff; // el puerto serie, siempre listo para la próxima letra
    }

    out(port, v) {
        if (port === 0x3f8 || port === 0xe9) {
            this.serial.push(v & 0xff);
            this.output.push(v & 0xff);
            if (this.serial.length === 1) this.note('COM1', ['puerto 3F8h'], 'el programa manda letras por el puerto serie');
        } else if (port === 0x501) { // la salida de QEMU (isa-debug-exit): en una PC no hay nada ahí
            this.note('puerto 501h', [], 'QEMU se cierra; en una PC de verdad, no pasa nada');
            this.end();
        }
    }

    // ── La persona ───────────────────────────────────────────────────────────────────────────────────────

    act(e) {
        if (e.type === 'close') { this.off = true; return; }
        if (!['key', 'char'].includes(e.type) || this.keys.length >= 32) return;
        if (SCAN[e.vk]) this.keys.push({ scan: SCAN[e.vk], ch: 0 });
        else if (CHARS[e.vk]) this.keys.push({ scan: 0, ch: CHARS[e.vk] });
        else if (e.ch) this.keys.push({ scan: 0, ch: e.ch.charCodeAt(0) });
        else if (e.vk >= 48 && e.vk <= 90) this.keys.push({ scan: 0, ch: String.fromCharCode(e.vk).toLowerCase().charCodeAt(0) });
    }

    // ── La pantalla de texto ─────────────────────────────────────────────────────────────────────────────

    clearText() {
        const c = this.console;
        c.cells = Array.from({ length: c.rows }, () => new Array(c.cols).fill(' '));
        c.x = c.y = 0;
        this.fill(0, 0, WIDTH, HEIGHT, COLORS[(c.attr >> 4) & 7]);
    }

    /** Pinta un rectángulo directo en la memoria de la pantalla. */
    fill(x, y, w, h, color) {
        const px = new Uint32Array(this.frame.buffer);
        for (let r = Math.max(0, y); r < Math.min(HEIGHT, y + h); r++) px.fill(color, r * WIDTH + Math.max(0, x), r * WIDTH + Math.min(WIDTH, x + w));
        this.mem.dirty = true;
    }

    /** El texto va centrado en la pantalla: la esquina de su primera letra. */
    get origin() {
        return [(WIDTH - this.console.cols * COL) >> 1, (HEIGHT - this.console.rows * ROW) >> 1];
    }

    drawCell(x, y, ch) {
        const px = new Uint32Array(this.frame.buffer);
        const { attr } = this.console;
        const [ink, paper] = [COLORS[attr & 15], COLORS[(attr >> 4) & 7]];
        const [ox, oy] = this.origin;
        const rows = shape(ch);
        for (let r = 0; r < ROW; r++) {
            const start = (oy + y * ROW + r) * WIDTH + ox + x * COL;
            for (let c = 0; c < COL; c++) px[start + c] = rows[r] & (0x80 >> c) ? ink : paper;
        }
        this.mem.dirty = true;
    }

    newLine() {
        const c = this.console;
        if (c.y < c.rows - 1) { c.y++; return; }
        // El último renglón: todo sube uno.
        const [ox, oy] = this.origin;
        const px = new Uint32Array(this.frame.buffer);
        for (let r = oy; r < oy + (c.rows - 1) * ROW; r++) px.copyWithin(r * WIDTH + ox, (r + ROW) * WIDTH + ox, (r + ROW) * WIDTH + ox + c.cols * COL);
        this.fill(ox, oy + (c.rows - 1) * ROW, c.cols * COL, ROW, COLORS[(c.attr >> 4) & 7]);
        c.cells.shift();
        c.cells.push(new Array(c.cols).fill(' '));
    }

    /** ConOut->OutputString: letra por letra, con 13 (al principio), 10 (abajo) y 8 (una para atrás). */
    type(text) {
        const c = this.console;
        let status = EFI.SUCCESS;
        for (const ch of text) {
            const code = ch.charCodeAt(0);
            if (code === 13) c.x = 0;
            else if (code === 10) this.newLine();
            else if (code === 8) { if (c.x) c.x--; }
            else if (code >= 32) {
                if (!known(ch)) { status = EFI.WARN_UNKNOWN_GLYPH; continue; }
                c.cells[c.y][c.x] = ch;
                this.drawCell(c.x, c.y, ch);
                this.output.push(code & 0xff);
                if (++c.x === c.cols) { c.x = 0; this.newLine(); }
            }
        }
        this.textMode();
        return status;
    }

    screenText() {
        const rows = this.console.cells.map((r) => r.join('').trimEnd());
        while (rows.length && !rows.at(-1)) rows.pop();
        return rows.length ? `${rows.join('\n')}\n` : '';
    }

    /** Lo que mandó por el puerto serie, si mandó algo; si no, lo que se lee en la pantalla. */
    get text() {
        return this.serial.length ? this.serial.map((b) => (b === 13 || b === 10 || b === 9 ? String.fromCharCode(b) : CP437[b])).join('').replace(/\r/g, '') : this.screenText();
    }

    /** De la memoria de la pantalla (azul, verde, rojo, reservado) a la hoja que muestra el tablero, si cambió. */
    paint() {
        const { surface, mem, console: c } = this;
        if (!mem.dirty) return surface;
        mem.dirty = false;
        const px = new Uint32Array(this.frame.buffer);
        for (let k = 0; k < px.length; k++) surface.px[k] = px[k] & 0xffffff;
        if (c.cursor && this.exitCode === null) {
            const [ox, oy] = this.origin;
            surface.fill(ox + c.x * COL, oy + c.y * ROW + ROW - 3, COL, 2, COLORS[c.attr & 15]);
        }
        surface.version++;
        return surface;
    }

    // ── Los servicios ────────────────────────────────────────────────────────────────────────────────────

    note(name, args, ret) {
        if (this.log.length > 4000) this.log.splice(0, 2000);
        this.log.push({ name, args, ret: typeof ret === 'bigint' ? (ret < 10n && ret ? `aviso ${ret}` : nameOf(ret)) : ret });
        return ret;
    }

    /** Un texto UTF-16 terminado en 0. */
    wide(p, max = 4096) {
        let s = '';
        for (let k = 0; k < max; k++) {
            const code = this.mem.read(p + 2 * k, 2);
            if (!code) return s;
            s += String.fromCharCode(code);
        }
        return s;
    }

    guid(p) {
        return [...this.mem.bytes(p, 16)].map((b) => b.toString(16).padStart(2, '0')).join('');
    }

    /** Memoria nueva, alineada; se devuelve con su manija para poder soltarla. */
    alloc(bytes, unit) {
        const size = Math.max(1, Math.ceil(bytes / PAGE)) * PAGE;
        if (this.pool + size > TABLES) return 0;
        const p = this.pool;
        this.mem.map(p, size, PERM.R | PERM.W | PERM.X);
        this.pool += size;
        const spot = unit === 'pool' ? p + 0x18 : p; // AllocatePool deja su cabecera adelante
        this.blocks.set(spot, size);
        return spot;
    }

    /** ¿Ya pasó lo que espera este evento? */
    signaled(id) {
        if (id === this.keyEvent) return this.keys.length > 0;
        const ev = this.events.get(id);
        if (!ev) return null;
        if (ev.due !== null && this.desktop.clock >= ev.due) {
            ev.on = true;
            ev.due = ev.period ? ev.due + ev.period * (Math.floor((this.desktop.clock - ev.due) / ev.period) + 1) : null;
        }
        return ev.on;
    }
}

const hexh = (v) => `${v.toString(16).toUpperCase()}h`;
const quoteWide = (s) => `«${s.replace(/\r\n/g, '⏎').replace(/[\r\n]/g, '⏎')}»`;

/** Los argumentos llegan como en Windows: RCX, RDX, R8, R9 y la pila; el primero es la propia tabla (This), salvo en los servicios. */
const SERVICES = {
    ConOut: {
        Reset: { s: 'pd', r: 'p', f() { this.console.attr = 7; this.clearText(); this.textMode(); return this.note('ConOut->Reset', [], EFI.SUCCESS); } },
        OutputString: { s: 'pp', r: 'p', f([self, p]) {
            if (!own(this, self, 'ConOut')) return EFI.INVALID_PARAMETER;
            const text = this.wide(p);
            return this.note('ConOut->OutputString', [quoteWide(text.length > 70 ? `${text.slice(0, 70)}…` : text)], this.type(text));
        } },
        TestString: { s: 'pp', r: 'p', f([, p]) { return this.note('ConOut->TestString', [quoteWide(this.wide(p))], [...this.wide(p)].every((c) => c < ' ' || known(c)) ? EFI.SUCCESS : EFI.UNSUPPORTED); } },
        QueryMode: { s: 'pppp', r: 'p', f([, n, cols, rows]) {
            const m = MODES[n];
            if (!m) return this.note('ConOut->QueryMode', [n], EFI.UNSUPPORTED);
            this.mem.write(cols, 8, BigInt(m[0]));
            this.mem.write(rows, 8, BigInt(m[1]));
            return this.note('ConOut->QueryMode', [n, `${m[0]} columnas`, `${m[1]} renglones`], EFI.SUCCESS);
        } },
        SetMode: { s: 'pp', r: 'p', f([, n]) {
            const m = MODES[n];
            if (!m) return this.note('ConOut->SetMode', [n], EFI.UNSUPPORTED);
            Object.assign(this.console, { mode: n, cols: m[0], rows: m[1] });
            this.clearText();
            this.textMode();
            return this.note('ConOut->SetMode', [n], EFI.SUCCESS);
        } },
        SetAttribute: { s: 'pp', r: 'p', f([, a]) {
            if (a > 0x7f) return this.note('ConOut->SetAttribute', [hexh(a)], EFI.UNSUPPORTED);
            this.console.attr = a;
            this.textMode();
            return this.note('ConOut->SetAttribute', [hexh(a)], EFI.SUCCESS);
        } },
        ClearScreen: { s: 'p', r: 'p', f([self]) {
            if (!own(this, self, 'ConOut')) return EFI.INVALID_PARAMETER;
            this.clearText();
            this.textMode();
            return this.note('ConOut->ClearScreen', [], EFI.SUCCESS);
        } },
        SetCursorPosition: { s: 'ppp', r: 'p', f([, x, y]) {
            const c = this.console;
            if (x >= c.cols || y >= c.rows) return this.note('ConOut->SetCursorPosition', [`columna ${x}`, `renglón ${y}`], EFI.UNSUPPORTED);
            Object.assign(c, { x, y });
            this.textMode();
            this.mem.dirty = true;
            return this.note('ConOut->SetCursorPosition', [`columna ${x}`, `renglón ${y}`], EFI.SUCCESS);
        } },
        EnableCursor: { s: 'pd', r: 'p', f([, on]) { this.console.cursor = !!(on & 255); this.textMode(); this.mem.dirty = true; return this.note('ConOut->EnableCursor', [on & 255], EFI.SUCCESS); } },
    },
    ConIn: {
        Reset: { s: 'pd', r: 'p', f() { this.keys = []; return this.note('ConIn->Reset', [], EFI.SUCCESS); } },
        ReadKeyStroke: { s: 'pp', r: 'p', f([self, p]) {
            if (!own(this, self, 'ConIn')) return EFI.INVALID_PARAMETER;
            const key = this.keys.shift();
            if (!key) {
                this.mem.write(p, 4, 0);
                if (this.lastNote !== 'none' || this.log.at(-1)?.name !== 'ConIn->ReadKeyStroke') this.note('ConIn->ReadKeyStroke', ['ninguna tecla'], EFI.NOT_READY);
                this.lastNote = 'none'; // un juego pregunta todo el tiempo: se anota una sola vez
                if (!this.paced) this.desktop.clock += 0.05;
                this.bored();
                return EFI.NOT_READY;
            }
            this.lastNote = 'key';
            this.mem.write(p, 2, key.scan);
            this.mem.write(p + 2, 2, key.ch);
            const what = key.scan ? `${SCAN_NAMES[key.scan] ?? 'tecla especial'}: ScanCode ${key.scan}, UnicodeChar 0` : `${key.ch === 13 ? 'Enter' : `«${String.fromCharCode(key.ch)}»`}: ScanCode 0, UnicodeChar ${key.ch}`;
            return this.note('ConIn->ReadKeyStroke', [what], EFI.SUCCESS);
        } },
    },
    BootServices: {
        RaiseTPL: { s: 'p', r: 'p', f([n]) { const old = this.tpl ?? 4; this.tpl = n; return this.note('BootServices->RaiseTPL', [n], String(old)) && old; } },
        RestoreTPL: { s: 'p', r: 'p', f([n]) { this.tpl = n; this.note('BootServices->RestoreTPL', [n], ''); return 0; } },
        AllocatePages: { s: 'ddpp', r: 'p', f([kind, , pages, out]) {
            const p = this.alloc(pages * PAGE, 'pages');
            if (kind > 2 || !pages) return this.note('BootServices->AllocatePages', [pages], EFI.INVALID_PARAMETER);
            if (!p) return this.note('BootServices->AllocatePages', [`${pages} páginas`], EFI.OUT_OF_RESOURCES);
            this.mem.write(out, 8, BigInt(p));
            return this.note('BootServices->AllocatePages', [`${pages} página${pages === 1 ? '' : 's'}`, `en ${hexh(p)}`], EFI.SUCCESS);
        } },
        FreePages: { s: 'pp', r: 'p', f([p, n]) { return this.note('BootServices->FreePages', [hexh(p), n], this.blocks.delete(p) ? EFI.SUCCESS : EFI.NOT_FOUND); } },
        AllocatePool: { s: 'dpp', r: 'p', f([, size, out]) {
            const p = this.alloc(size, 'pool');
            if (!p) return this.note('BootServices->AllocatePool', [size], EFI.OUT_OF_RESOURCES);
            this.mem.write(out, 8, BigInt(p));
            return this.note('BootServices->AllocatePool', [`${size} bytes`, `en ${hexh(p)}`], EFI.SUCCESS);
        } },
        FreePool: { s: 'p', r: 'p', f([p]) { return this.note('BootServices->FreePool', [hexh(p)], this.blocks.delete(p) ? EFI.SUCCESS : EFI.INVALID_PARAMETER); } },
        CreateEvent: { s: 'dpppp', r: 'p', f([kind, , fn, , out]) {
            if (fn && kind & 0x300) throw new Fault('SIGILL', 'api', this.cpu.start, 'BootServices->CreateEvent con una función que avisa (el cuarto dato en 0 y WaitForEvent sí están)');
            const id = this.nextEvent;
            this.nextEvent += 0x80;
            this.events.set(id, { timer: !!(kind & 0x80000000), on: false, due: null, period: 0 });
            this.mem.write(out, 8, BigInt(id));
            return this.note('BootServices->CreateEvent', [kind & 0x80000000 ? 'de reloj' : hexh(kind)], EFI.SUCCESS);
        } },
        SetTimer: { s: 'pdl', r: 'p', f([id, kind, time]) {
            const ev = this.events.get(id);
            if (!ev?.timer || kind > 2) return this.note('BootServices->SetTimer', [hexh(id)], EFI.INVALID_PARAMETER);
            const ms = Number(time) / 10_000; // el firmware cuenta de a 100 nanosegundos
            Object.assign(ev, { due: kind ? this.desktop.clock + ms : null, period: kind === 1 ? Math.max(ms, 1) : 0 });
            return this.note('BootServices->SetTimer', [['cancelar', `cada ${ms} ms`, `una vez, en ${ms} ms`][kind]], EFI.SUCCESS);
        } },
        WaitForEvent: { s: 'ppp', r: 'p', f([count, list, out]) {
            const ids = Array.from({ length: count }, (_, k) => Number(this.mem.read(list + 8 * k, 8)));
            const { desktop } = this;
            for (;;) {
                desktop.play();
                if (this.off) this.end();
                const states = ids.map((id) => this.signaled(id));
                if (!count || states.includes(null)) return this.note('BootServices->WaitForEvent', [`${count} eventos`], EFI.INVALID_PARAMETER);
                const k = states.indexOf(true);
                if (k >= 0) {
                    const ev = this.events.get(ids[k]);
                    if (ev) ev.on = false;
                    this.mem.write(out, 8, BigInt(k));
                    return this.note('BootServices->WaitForEvent', [`${count} evento${count === 1 ? '' : 's'}`, `pasó el ${k}${ids[k] === this.keyEvent ? ' (una tecla)' : ''}`], EFI.SUCCESS);
                }
                const dues = [desktop.due(), ...ids.map((id) => this.events.get(id)?.due ?? null)].filter((t) => t !== null);
                const next = dues.length ? Math.min(...dues) : null;
                if (this.paced) { desktop.until = next; throw new Block('window'); }
                if (next === null) this.end(); // nadie va a tocar nada más: la persona apaga la PC
                if (desktop.due() === null && desktop.clock - desktop.quiet > QUIET) this.end();
                desktop.clock = Math.max(desktop.clock, next);
            }
        } },
        SignalEvent: { s: 'p', r: 'p', f([id]) { const ev = this.events.get(id); if (ev) ev.on = true; return this.note('BootServices->SignalEvent', [hexh(id)], ev ? EFI.SUCCESS : EFI.INVALID_PARAMETER); } },
        CloseEvent: { s: 'p', r: 'p', f([id]) { return this.note('BootServices->CloseEvent', [hexh(id)], this.events.delete(id) ? EFI.SUCCESS : EFI.INVALID_PARAMETER); } },
        CheckEvent: { s: 'p', r: 'p', f([id]) {
            const on = this.signaled(id);
            if (on === null) return this.note('BootServices->CheckEvent', [hexh(id)], EFI.INVALID_PARAMETER);
            const ev = this.events.get(id);
            if (on && ev) ev.on = false;
            if (!on) { if (!this.paced) this.desktop.clock += 0.05; this.bored(); }
            return on ? this.note('BootServices->CheckEvent', [hexh(id)], EFI.SUCCESS) : EFI.NOT_READY;
        } },
        Exit: { s: 'pr', r: 'p', f([, status]) { this.note('BootServices->Exit', [], ''); this.finish_(status); } },
        Stall: { s: 'p', r: 'p', f([us]) {
            const { desktop } = this;
            if (!this.paced) { // en una comprobación el reloj salta, y la persona sigue tocando teclas mientras tanto
                const end = desktop.clock + us / 1000;
                for (let t; (t = desktop.due()) !== null && t <= end;) { desktop.clock = Math.max(desktop.clock, t); desktop.play(); }
                desktop.clock = end;
            } else desktop.pause(us / 1000);
            desktop.play();
            if (this.off) this.end();
            return this.note('BootServices->Stall', [`${us} µs`], EFI.SUCCESS);
        } },
        SetWatchdogTimer: { s: 'pppp', r: 'p', f([s]) { return this.note('BootServices->SetWatchdogTimer', [s ? `${s} segundos` : 'apagado'], EFI.SUCCESS); } },
        LocateProtocol: { s: 'ppp', r: 'p', f([p, , out]) {
            const found = this.guid(p) === GUIDS.gop;
            this.mem.write(out, 8, found ? BigInt(at('GOP')) : 0n);
            return this.note('BootServices->LocateProtocol', [found ? 'GOP: la pantalla' : 'un GUID que nadie ofrece'], found ? EFI.SUCCESS : EFI.NOT_FOUND);
        } },
        CopyMem: { s: 'ppp', r: 'p', f([to, from, n]) { this.mem.bytes(from, n).forEach((b, k) => this.mem.write8(to + k, b)); this.note('BootServices->CopyMem', [`${n} bytes`], ''); return 0; } },
        SetMem: { s: 'ppd', r: 'p', f([to, n, v]) { for (let k = 0; k < n; k++) this.mem.write8(to + k, v); this.note('BootServices->SetMem', [`${n} bytes`], ''); return 0; } },
    },
    RuntimeServices: {
        GetTime: { s: 'pp', r: 'p', f([p]) {
            const d = new Date(this.now + this.desktop.clock);
            this.mem.write(p, 2, d.getFullYear());
            [d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds(), 0].forEach((v, k) => this.mem.write8(p + 2 + k, v));
            this.mem.write(p + 8, 4, 0);
            this.mem.write(p + 12, 2, 2047); // sin huso horario
            this.mem.write(p + 14, 2, 0);
            return this.note('RuntimeServices->GetTime', [d.toLocaleString('es-AR')], EFI.SUCCESS);
        } },
        GetVariable: { s: 'ppppp', r: 'p', f([name, guid, attr, size, data]) {
            const key = this.wide(name);
            const v = this.nvram.get(`${this.guid(guid)}/${key}`);
            if (!v) return this.note('RuntimeServices->GetVariable', [quoteWide(key)], EFI.NOT_FOUND);
            const room = Number(this.mem.read(size, 8));
            this.mem.write(size, 8, BigInt(v.data.length));
            if (room < v.data.length) return this.note('RuntimeServices->GetVariable', [quoteWide(key), `hacen falta ${v.data.length} bytes`], EFI.BUFFER_TOO_SMALL);
            v.data.forEach((b, k) => this.mem.write8(data + k, b));
            if (attr) this.mem.write(attr, 4, v.attr);
            return this.note('RuntimeServices->GetVariable', [quoteWide(key), `${v.data.length} bytes`], EFI.SUCCESS);
        } },
        SetVariable: { s: 'ppdpp', r: 'p', f([name, guid, attr, size, data]) {
            const key = this.wide(name);
            if (!key) return this.note('RuntimeServices->SetVariable', ['sin nombre'], EFI.INVALID_PARAMETER);
            const full = `${this.guid(guid)}/${key}`;
            if (!size || !attr) return this.note('RuntimeServices->SetVariable', [quoteWide(key), 'borrar'], this.nvram.delete(full) ? EFI.SUCCESS : EFI.NOT_FOUND);
            this.nvram.set(full, { attr, data: this.mem.bytes(data, size) });
            return this.note('RuntimeServices->SetVariable', [quoteWide(key), `${size} bytes`, attr & 1 ? 'queda guardada' : 'hasta que se apague'], EFI.SUCCESS);
        } },
        ResetSystem: { s: 'dppp', r: 'p', f([kind]) {
            this.note('RuntimeServices->ResetSystem', [['reinicio en frío', 'reinicio en caliente', 'apagar'][kind] ?? kind], '');
            if (kind === 2) this.end();
            if (++this.reboots > 20) throw Object.assign(new Fault('uefi', 'reboot', this.cpu.start), {});
            for (const [k, v] of [...this.nvram]) if (!(v.attr & 1)) this.nvram.delete(k);
            this.restart();
            throw new Restarted();
        } },
    },
    GOP: {
        QueryMode: { s: 'pdpp', r: 'p', f([, n, size, info]) {
            if (n) return this.note('GOP->QueryMode', [n], EFI.INVALID_PARAMETER);
            this.mem.write(size, 8, 36n);
            this.mem.write(info, 8, BigInt(at('GopInfo')));
            return this.note('GOP->QueryMode', [n, `${WIDTH} × ${HEIGHT}`], EFI.SUCCESS);
        } },
        SetMode: { s: 'pd', r: 'p', f([, n]) {
            if (n) return this.note('GOP->SetMode', [n], EFI.UNSUPPORTED);
            this.fill(0, 0, WIDTH, HEIGHT, 0);
            return this.note('GOP->SetMode', [n], EFI.SUCCESS);
        } },
        // El firmware pinta por uno: 0 un color, 1 de la pantalla a la memoria, 2 de la memoria a la pantalla, 3 de un lugar a otro.
        Blt: { s: 'ppdpppppp', n: 10, r: 'p', f([, buf, op, sx, sy, dx, dy, w, h], arg) {
            const delta = arg(9, 'p') || w * 4;
            const px = new Uint32Array(this.frame.buffer);
            const inside = (x, y) => x + w <= WIDTH && y + h <= HEIGHT;
            const bad = op > 3 || !w || !h || (op === 1 || op === 3 ? !inside(sx, sy) : false) || (op !== 1 && !inside(dx, dy));
            const what = ['pintar', 'copiar de la pantalla', 'dibujar', 'mover'][op] ?? op;
            if (bad) return this.note('GOP->Blt', [what, `${w} × ${h}`], EFI.INVALID_PARAMETER);
            if (op === 0) this.fill(dx, dy, w, h, this.mem.read(buf, 4));
            else if (op === 3) {
                const rows = Array.from({ length: h }, (_, r) => px.slice((sy + r) * WIDTH + sx, (sy + r) * WIDTH + sx + w));
                rows.forEach((row, r) => px.set(row, (dy + r) * WIDTH + dx));
            } else for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
                if (op === 2) px[(dy + r) * WIDTH + dx + c] = this.mem.read(buf + (sy + r) * delta + 4 * (sx + c), 4);
                else this.mem.write(buf + (dy + r) * delta + 4 * (dx + c), 4, px[(sy + r) * WIDTH + sx + c]);
            }
            this.mem.dirty = true;
            return this.note('GOP->Blt', [what, `en ${dx}, ${dy}`, `${w} × ${h}`], EFI.SUCCESS);
        } },
    },
};

/** El primer dato de ConOut y de ConIn es la propia tabla: sin él, el firmware no sabe con cuál hablar. */
function own(pc, self, table) {
    if (self === at(table)) return true;
    throw new Fault('uefi', 'self', pc.cpu.start, table);
}

/** Se reinició: el firmware ya volvió a cargar el programa. */
class Restarted {}

// Las letras: las de la BIOS del tablero (8 × 16), en un casillero de 8 × 19.
const LATIN = /^[ -~\u00a0-\u00ff]$/;
const known = (ch) => LATIN.test(ch) || CP437.indexOf(ch) > 0;
const shapes = new Map();
function shape(ch) {
    let rows = shapes.get(ch);
    if (rows) return rows;
    rows = new Uint8Array(ROW);
    const code = ch.charCodeAt(0);
    if (LATIN.test(ch)) {
        for (let r = 0; r < FONT_HEIGHT; r++) rows[r + 2] = parseInt(GLYPHS.substr((code - 32) * FONT_HEIGHT * 2 + 2 * r, 2), 16) << (8 - FONT_WIDTH);
    } else {
        const small = glyph(CP437.indexOf(ch));
        for (let r = 0; r < ROW; r++) rows[r] = small[Math.min(15, Math.floor((r * 16) / ROW))]; // los marcos y los bloques llegan de punta a punta
    }
    shapes.set(ch, rows);
    return rows;
}
