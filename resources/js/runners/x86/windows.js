// El Windows de mentira de la Constelación (D139, fase 3): carga un .exe de 32 o de 64 bits como el cargador de Windows
// (las secciones en páginas con sus permisos, la cabecera en la base de la imagen, la tabla de importaciones
// llena con las direcciones de KERNEL32.DLL y USER32.DLL) y atiende las funciones que el curso usa: la consola,
// los archivos (en una carpeta de mentira, en memoria) y MessageBox. Cada llamada queda en la bitácora.
//
// Las funciones de las DLL viven en páginas sin permiso de ejecutar: cuando el programa salta ahí (call [WriteFile]),
// la CPU falla al leer la orden y el sistema atiende el pedido (stdcall: saca los argumentos de la pila, deja el
// resultado en EAX y vuelve). Así no se agrega nada a cada orden. En 64 bits (fase 5), la convención Microsoft x64
// como en la PC: los datos en RCX, RDX, R8, R9 y la pila; la función usa los 32 bytes de «sombra» del que la llama,
// rompe los registros volátiles y, si la pila no está alineada a 16, se cae.

import { Memory, Memory64, Fault, PAGE, PERM } from './memory.js';
import { Cpu } from './cpu.js';
import { Cpu64 } from './cpu64.js';
import { Folder } from './linux.js';
import { API } from './windows-api.js';

const STACK_TOP = { 32: 0x001a0000, 64: 0x00150000 }; // como en Windows: la pila del hilo principal, abajo de todo
const STACK_PAGES = 256;
const HEAP_BASE = 0x10000000;
const DLLS = {
    32: { 'kernel32.dll': 0x76000000, 'user32.dll': 0x77000000 },
    64: { 'kernel32.dll': 0x7ffd58a00000, 'user32.dll': 0x7ffd59c00000 }, // en 64 bits, las DLL viven lejísimos
};
const RETURN_OFFSET = 0xff0; // a dónde vuelve «ret» desde la entrada: termina el proceso con EAX
export const HANDLES = { 3: 'teclado', 7: 'pantalla', 11: 'errores' };
const INVALID = 0xffffffff;
// Los errores de GetLastError, con su nombre (winerror.h).
export const WIN_ERRORS = {
    0: 'ERROR_SUCCESS', 2: 'ERROR_FILE_NOT_FOUND', 3: 'ERROR_PATH_NOT_FOUND', 5: 'ERROR_ACCESS_DENIED', 6: 'ERROR_INVALID_HANDLE',
    8: 'ERROR_NOT_ENOUGH_MEMORY', 38: 'ERROR_HANDLE_EOF', 80: 'ERROR_FILE_EXISTS', 87: 'ERROR_INVALID_PARAMETER', 183: 'ERROR_ALREADY_EXISTS',
    998: 'ERROR_NOACCESS',
};
// Cómo termina Windows un programa que falla (el código de salida es la excepción).
export const NTSTATUS = {
    read: 0xc0000005, write: 0xc0000005, 'write-ro': 0xc0000005, exec: 0xc0000005, 'exec-nx': 0xc0000005, interrupt: 0xc0000005,
    divide: 0xc0000094, overflow: 0xc0000095, illegal: 0xc000001d, privileged: 0xc0000096, trap: 0x80000003, api: 0xc0000139, misaligned: 0xc0000005, syscall: 0xc000001c,
};

class Exit {
    constructor(code) {
        this.code = code;
    }
}

class Block {
    constructor(kind) {
        this.kind = kind;
    }
}

/** Lee la cabecera de un .exe (PE de 32 o PE32+ de 64 bits); { error, detail } si Windows no lo acepta. */
export function parsePe(bytes) {
    const fail = (detail) => ({ error: 'format', detail });
    if (bytes.length < 0x40 || bytes[0] !== 0x4d || bytes[1] !== 0x5a) return fail('no empieza con «MZ»');
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const h = dv.getUint32(0x3c, true);
    if (h + 0x18 > bytes.length || dv.getUint32(h, true) !== 0x4550) return fail('no tiene la firma «PE»');
    const machine = dv.getUint16(h + 4, true);
    const nsec = dv.getUint16(h + 6, true);
    const optSize = dv.getUint16(h + 20, true);
    const o = h + 24;
    const magic = dv.getUint16(o, true);
    const long = magic === 0x20b && machine === 0x8664;
    if (!long && (magic !== 0x10b || machine !== 0x14c)) return fail('no es para x86');
    const pe = {
        bits: long ? 64 : 32,
        entry: dv.getUint32(o + 16, true),
        base: long ? Number(dv.getBigUint64(o + 24, true)) : dv.getUint32(o + 28, true),
        sizeOfImage: dv.getUint32(o + 56, true),
        sizeOfHeaders: dv.getUint32(o + 60, true),
        subsystem: dv.getUint16(o + 68, true),
        stackReserve: dv.getUint32(o + 72, true),
        dirs: [],
        sections: [],
    };
    const dirs = o + (long ? 112 : 96);
    const ndirs = dv.getUint32(dirs - 4, true);
    for (let k = 0; k < Math.min(ndirs, 16); k++) pe.dirs.push({ rva: dv.getUint32(dirs + 8 * k, true), size: dv.getUint32(dirs + 4 + 8 * k, true) });
    for (let k = 0; k < nsec; k++) {
        const t = o + optSize + 40 * k;
        if (t + 40 > bytes.length) return fail('la tabla de secciones se sale del archivo');
        let name = '';
        for (let i = 0; i < 8 && bytes[t + i]; i++) name += String.fromCharCode(bytes[t + i]);
        pe.sections.push({
            name,
            vsize: dv.getUint32(t + 8, true),
            rva: dv.getUint32(t + 12, true),
            raw: dv.getUint32(t + 16, true),
            ptr: dv.getUint32(t + 20, true),
            chars: dv.getUint32(t + 36, true),
        });
    }
    return pe;
}

/** El Enter de la consola de Windows: cada 10 suelto pasa a ser 13, 10. */
function crlf(bytes) {
    const out = [];
    for (const b of bytes) {
        if (b === 10 && out[out.length - 1] !== 13) out.push(13);
        out.push(b);
    }
    return Uint8Array.from(out);
}

export class WindowsProcess {
    /**
     * @param {Uint8Array} image  el .exe
     * @param {{ stdin?: string|Uint8Array, eof?: boolean, folder?: Folder, name?: string, now?: number, terminal?: boolean, args?: string[] }} opts
     *   terminal: la salida es la consola (en el tablero). Si no, va a un archivo, como en las pruebas (sin colores,
     *   y ReadFile da los bytes tal cual vienen).
     */
    constructor(image, opts = {}) {
        const pe = parsePe(image);
        if (pe.error) throw Object.assign(new Error('exec-format'), { detail: pe.detail });
        this.bits = pe.bits;
        this.mem = this.bits === 64 ? new Memory64() : new Memory();
        this.cpu = this.bits === 64 ? new Cpu64(this.mem, this) : new Cpu(this.mem, this);
        this.folder = opts.folder ?? new Folder({}, '/C/Users/Nova');
        this.output = [];
        this.chunks = [];
        this.log = [];
        this.stdin = typeof opts.stdin === 'string' ? new TextEncoder().encode(opts.stdin) : (opts.stdin ?? new Uint8Array());
        this.inPos = 0;
        this.eof = opts.eof ?? true;
        this.now = opts.now ?? null;
        this.boot = (opts.now ?? Date.now()) - 3_600_000;
        this.terminal = opts.terminal ?? false;
        // El teclado (el tablero y las micro-misiones): ReadFile entrega de a un renglón y el Enter llega como 13, 10.
        this.keyboard = opts.keyboard ?? this.terminal;
        if (this.keyboard) this.stdin = crlf(this.stdin);
        this.name = opts.name ?? 'main.exe';
        this.args = opts.args ?? [];
        this.handles = new Map([[3, { std: 0 }], [7, { std: 1 }], [11, { std: 2 }]]);
        this.nextHandle = 0x40;
        this.lastError = 0;
        this.exitCode = null;
        this.fault = null;
        this.dialog = null; // MessageBox esperando que toquen un botón
        this.dialogs = []; // las que ya se mostraron (para el tablero)
        this.answer = undefined;
        this.heapTop = HEAP_BASE;
        this.thunks = new Map(); // dirección → { dll, name }
        this.os = 'windows';
        this.load(image, pe);
    }

    load(image, pe) {
        this.pe = pe;
        const base = pe.base;
        // La cabecera queda a la vista, en la base (solo lectura): el ejemplo 14 la lee.
        this.mem.map(base, Math.max(pe.sizeOfHeaders, PAGE), PERM.R);
        this.mem.load(base, image.subarray(0, Math.min(pe.sizeOfHeaders, image.length)));
        for (const s of pe.sections) {
            const size = Math.max(s.vsize, s.raw);
            if (!size) continue;
            const perm = (s.chars & 0x40000000 ? PERM.R : 0) | (s.chars & 0x80000000 ? PERM.W : 0) | (s.chars & 0x20000000 ? PERM.X | PERM.R : 0);
            this.mem.map(base + s.rva, Math.ceil(size / PAGE) * PAGE, perm || PERM.R);
            if (s.raw) {
                const data = image.subarray(s.ptr, Math.min(image.length, s.ptr + Math.min(s.raw, Math.ceil(s.vsize / PAGE) * PAGE || s.raw)));
                this.loadForced(base + s.rva, data);
            }
        }
        // Las DLL: una página por cada una, sin permiso de ejecutar.
        const dlls = DLLS[this.bits];
        const returnThunk = dlls['kernel32.dll'] + RETURN_OFFSET;
        for (const at of Object.values(dlls)) this.mem.map(at, 0x10000, PERM.R);
        this.thunks.set(returnThunk, { dll: 'kernel32.dll', name: 'BaseThreadInitThunk' });
        this.resolveImports(image);
        // La pila: arriba, la vuelta a KERNEL32 (si la entrada termina con ret, el proceso sale con EAX).
        const top = STACK_TOP[this.bits];
        this.mem.map(top - STACK_PAGES * PAGE, STACK_PAGES * PAGE, PERM.R | PERM.W);
        if (this.bits === 64) {
            // La entrada llega como a cualquier función: RSP termina en 8 (la vuelta ocupa 8 de los 16).
            const sp = top - 0xa8;
            this.mem.write(sp, 8, BigInt(returnThunk));
            this.cpu.q[4] = BigInt(sp);
        } else {
            const sp = top - 0x7c;
            this.mem.write(sp, 4, returnThunk);
            this.cpu.r[4] = sp >>> 0;
        }
        this.cpu.eip = base + pe.entry;
        this.cpu.eflags = 0x202;
        this.imageEnd = base + pe.sizeOfImage;
    }

    /** Carga bytes aunque la página sea de solo lectura (lo hace el cargador, no el programa). */
    loadForced(addr, bytes) {
        this.mem.load(addr, bytes);
    }

    resolveImports(image) {
        const dir = this.pe.dirs[1];
        if (!dir || !dir.rva) return;
        const base = this.pe.base;
        const rd = (addr) => this.mem.read(addr, 4);
        const w = this.bits / 8;
        const HIGH = 1n << BigInt(this.bits - 1); // importar por número (ordinal)
        const dlls = DLLS[this.bits];
        const known = Object.fromEntries(Object.entries(API).map(([dll, l]) => [`${dll}.dll`, new Set(l.imports.map((p) => (Array.isArray(p) ? p[1] : p)))]));
        const counters = {};
        for (let d = base + dir.rva; ; d += 20) {
            const lookup = rd(d);
            const nameRva = rd(d + 12);
            const iat = rd(d + 16);
            if (!lookup && !nameRva && !iat) break;
            const dll = this.mem.cstring(base + nameRva).toLowerCase();
            if (!(dll in dlls)) throw Object.assign(new Error('dll-missing'), { detail: dll.toUpperCase() });
            for (let k = 0; ; k++) {
                const entry = BigInt(this.mem.read(base + (lookup || iat) + w * k, w));
                if (!entry) break;
                const name = entry & HIGH ? `#${entry & 0xffffn}` : this.mem.cstring(base + Number(entry) + 2);
                if (!known[dll]?.has(name)) throw Object.assign(new Error('entry-missing'), { detail: `${name} (${dll.toUpperCase()})` });
                counters[dll] = (counters[dll] ?? 0) + 1;
                const at = dlls[dll] + 0x100 + 16 * counters[dll];
                this.thunks.set(at, { dll, name });
                this.mem.load(base + iat + w * k, Array.from({ length: w }, (_, i) => Math.floor(at / 2 ** (8 * i)) % 256));
            }
        }
    }

    // ── Ejecutar ─────────────────────────────────────────────────────────────────────────────────────────

    /** @returns {'running'|'exit'|'fault'|'input'|'dialog'} */
    run(limit = 100_000) {
        if (this.exitCode !== null) return this.fault ? 'fault' : 'exit';
        const cpu = this.cpu;
        cpu.tickLimit = cpu.ticks + limit;
        for (;;) {
            try {
                if (this.snapAt === undefined) while (cpu.ticks < cpu.tickLimit) cpu.step();
                else {
                    while (cpu.ticks < cpu.tickLimit) {
                        if (cpu.eip === this.snapAt && !this.snapshot) this.snapshot = cpu.saved();
                        cpu.step();
                    }
                }
                return 'running';
            } catch (e) {
                if (e instanceof Fault && e.kind === 'exec-nx' && this.thunks.has(e.addr)) {
                    try {
                        this.callApi(this.thunks.get(e.addr));
                    } catch (inner) {
                        if (inner instanceof Exit) {
                            this.exitCode = inner.code >>> 0;
                            return 'exit';
                        }
                        if (inner instanceof Block) {
                            cpu.eip = e.addr;
                            cpu.ticks--;
                            return inner.kind;
                        }
                        if (inner instanceof Fault) return this.crash(inner);
                        throw inner;
                    }
                    if (cpu.ticks >= cpu.tickLimit) return 'running';
                    continue;
                }
                if (e instanceof Fault) return this.crash(e);
                throw e;
            }
        }
    }

    crash(fault) {
        this.fault = fault;
        fault.os = 'windows';
        fault.bits = this.bits;
        this.exitCode = NTSTATUS[fault.kind] ?? 0xc0000005;
        return 'fault';
    }

    step() {
        return this.run(1);
    }

    feed(text) {
        let add = typeof text === 'string' ? new TextEncoder().encode(text) : text;
        // En la consola, Enter llega como 13, 10 (como el ReadFile de Windows).
        if (this.keyboard) add = crlf(add);
        const rest = this.stdin.subarray(this.inPos);
        const all = new Uint8Array(rest.length + add.length);
        all.set(rest);
        all.set(add, rest.length);
        this.stdin = all;
        this.inPos = 0;
    }

    /** El botón que tocaron en la MessageBox que está esperando (IDOK = 1, IDCANCEL = 2, IDYES = 6, IDNO = 7…). */
    press(id) {
        this.answer = id;
    }

    get text() {
        return new TextDecoder().decode(new Uint8Array(this.output));
    }

    interrupt(cpu, n) {
        // En Windows no se le habla al sistema con int 0x80: el programa se corta con una violación de acceso.
        throw new Fault('SIGSEGV', 'interrupt', cpu.start, `int ${hexByte(n)}`);
    }

    syscall(cpu) {
        throw new Fault('SIGILL', 'syscall', cpu.start, 'syscall');
    }

    // ── Las llamadas a las DLL ───────────────────────────────────────────────────────────────────────────

    callApi({ dll, name }) {
        if (this.bits === 64) return this.callApi64({ dll, name });
        const cpu = this.cpu;
        const sp = cpu.r[4];
        const ret = this.mem.read(sp, 4);
        const arg = (k) => this.mem.read(sp + 4 + 4 * k, 4);
        const fn = FUNCTIONS[name];
        if (!fn) {
            this.note(name, ['…'], 'no está en el Windows de mentira');
            throw new Fault('SIGILL', 'api', cpu.start, `${name} (${dll.toUpperCase()})`);
        }
        const args = Array.from({ length: fn.n }, (_, k) => arg(k));
        const result = fn.f.call(this, args, arg);
        cpu.r[0] = (result ?? 0) >>> 0;
        cpu.eip = ret >>> 0;
        cpu.r[4] = (sp + 4 + (fn.cdecl ? 0 : 4 * fn.n)) >>> 0;
    }

    /** La convención Microsoft x64, con lo que pasa de verdad adentro de la función. */
    callApi64({ dll, name }) {
        const cpu = this.cpu;
        const q = cpu.q;
        const fn = FUNCTIONS[name];
        if (!fn) {
            this.note(name, ['…'], 'no está en el Windows de mentira');
            throw new Fault('SIGILL', 'api', cpu.start, `${name} (${dll.toUpperCase()})`);
        }
        const sp = Number(q[4]);
        // El call dejó la vuelta en la pila: al entrar, RSP tiene que terminar en 8.
        if (sp % 16 !== 8 && !fn.leaf) throw new Fault('SIGSEGV', 'misaligned', sp, name);
        const ret = this.mem.read(sp, 8);
        const raw = (k) => (k < 4 ? q[[1, 2, 8, 9][k]] : this.mem.read(sp + 8 + 8 * k, 8));
        // Los DWORD y los BOOL miran solo la mitad de abajo del registro; -1 es INVALID_HANDLE_VALUE.
        const arg = (k) => {
            const v = raw(k);
            const kind = fn.s?.[k] ?? 'p';
            if (kind === 'd') return Number(v & 0xffffffffn);
            return kind === 'h' && v === 0xffffffffffffffffn ? INVALID : Number(v);
        };
        const args = Array.from({ length: fn.n }, (_, k) => arg(k));
        const result = fn.f.call(this, args, arg) ?? 0;
        // La sombra es de la función: guarda ahí lo que quiere (acá, los registros que tiene que devolver).
        if (!fn.leaf) [q[3], q[6], q[7], q[1]].forEach((v, k) => this.mem.write(sp + 8 + 8 * k, 8, v));
        // Y los volátiles vuelven con cualquier cosa.
        if (!fn.leaf) [[1, 0x7ffd5a3d0f84n], [2, 0n], [8, 0x14fe08n], [9, 0x7ffd58a1c3d0n], [10, 0n], [11, 0x246n]].forEach(([n, v]) => (q[n] = v));
        if (fn.r === 'p') q[0] = BigInt(result);
        else if (fn.r === 'h') q[0] = result === INVALID ? 0xffffffffffffffffn : BigInt(result);
        else cpu.set(0, 4, result >>> 0);
        cpu.eip = Number(ret);
        q[4] = BigInt(sp + 8);
    }

    note(name, args, ret) {
        if (this.log.length < 5000) this.log.push({ name, args, ret, at: this.cpu.start, os: 'windows' });
        return ret;
    }

    /** Un resultado BOOL con su error: FALSE deja el número para GetLastError. */
    fail(name, args, error, value = 0) {
        this.lastError = error;
        this.note(name, args, `${value === INVALID ? 'INVALID_HANDLE_VALUE' : value} (${WIN_ERRORS[error] ?? `error ${error}`})`);
        return value;
    }

    str(ptr) {
        if (!ptr) return 'NULL';
        try {
            return JSON.stringify(this.mem.cstring(ptr, 256));
        } catch {
            return hexs(ptr);
        }
    }

    handleName(h) {
        return HANDLES[h] ? `${h} (${HANDLES[h]})` : String(h | 0);
    }

    writeOut(std, data) {
        for (const b of data) this.output.push(b);
        this.chunks.push([std, data]);
    }

    readStdin(count) {
        const left = this.stdin.length - this.inPos;
        if (this.keyboard) {
            // La consola de Windows entrega de a un renglón entero (con su 13, 10), cuando se toca Enter.
            const pending = this.stdin.subarray(this.inPos);
            const nl = pending.indexOf(10);
            if (nl < 0 && !this.eof) throw new Block('input');
            const take = Math.min(count, nl < 0 ? left : nl + 1);
            const data = this.stdin.subarray(this.inPos, this.inPos + take);
            this.inPos += take;
            return data;
        }
        if (left === 0 && !this.eof && count > 0) throw new Block('input');
        const data = this.stdin.subarray(this.inPos, this.inPos + Math.min(left, count));
        this.inPos += data.length;
        return data;
    }

    alloc(size) {
        const at = this.heapTop;
        const need = Math.max(16, Math.ceil(size / 16) * 16);
        const mappedEnd = Math.ceil(this.heapTop / PAGE) * PAGE;
        if (at + need > mappedEnd) this.mem.map(mappedEnd, Math.ceil((at + need - mappedEnd) / PAGE) * PAGE, PERM.R | PERM.W);
        this.heapTop += need;
        return at;
    }

    file(h) {
        const f = this.handles.get(h);
        return f && f.file ? f : null;
    }
}

function hexs(v) {
    return '0x' + (v < 0 ? v >>> 0 : v).toString(16).toUpperCase();
}

function hexByte(n) {
    return '0x' + n.toString(16);
}

function quote(bytes) {
    const max = 32;
    let s = '';
    for (const b of bytes.subarray(0, max)) {
        if (b === 10) s += '\\n';
        else if (b === 13) s += '\\r';
        else if (b === 9) s += '\\t';
        else if (b === 34) s += '\\"';
        else if (b < 32 || b > 126) s += '\\x' + b.toString(16).padStart(2, '0');
        else s += String.fromCharCode(b);
    }
    return `"${s}"${bytes.length > max ? '...' : ''}`;
}

const ANSI = [30, 34, 32, 36, 31, 35, 33, 37]; // atributo de la consola (azul 1, verde 2, rojo 4) → color ANSI

// Las funciones: n = cantidad de argumentos (stdcall: Windows los saca de la pila), cdecl = los saca el programa.
// Para 64 bits, s: de qué es cada argumento (p: 8 bytes, h: una manija, d: un DWORD de 4) y r: la respuesta (igual);
// leaf: las cortitas, que no usan la pila (a esas no les importa la alineación).
const FUNCTIONS = {
    // ── KERNEL32: la consola ──
    GetStdHandle: { n: 1, s: 'd', r: 'h', f([which]) {
        const h = { [-10]: 3, [-11]: 7, [-12]: 11 }[which | 0];
        const label = { [-10]: 'STD_INPUT_HANDLE', [-11]: 'STD_OUTPUT_HANDLE', [-12]: 'STD_ERROR_HANDLE' }[which | 0] ?? String(which | 0);
        if (!h) return this.fail('GetStdHandle', [label], 6, INVALID);
        return this.note('GetStdHandle', [label], h) && h;
    } },
    WriteFile: { n: 5, s: 'hpdpp', f([h, buf, count, pDone]) {
        const args = (data) => [this.handleName(h), data ? quote(data) : hexs(buf), count, pDone ? hexs(pDone) : 'NULL', 'NULL'];
        const f = this.handles.get(h);
        if (!f) return this.fail('WriteFile', args(null), 6);
        let data;
        try {
            data = this.mem.bytes(buf, count);
        } catch {
            return this.fail('WriteFile', args(null), 998);
        }
        if (f.std === 1 || f.std === 2) this.writeOut(f.std, data);
        else if (f.std === 0) return this.fail('WriteFile', args(data), 6);
        else {
            if (!f.write) return this.fail('WriteFile', args(data), 5);
            const old = this.folder.get(f.path) ?? new Uint8Array();
            const next = new Uint8Array(Math.max(old.length, f.pos + data.length));
            next.set(old);
            next.set(data, f.pos);
            this.folder.put(f.path, next);
            f.pos += data.length;
        }
        if (pDone) this.mem.write(pDone, 4, data.length);
        this.note('WriteFile', args(data), 'TRUE');
        return 1;
    } },
    WriteConsoleA: { n: 5, s: 'hpdpp', f(a) {
        if (!this.handles.get(a[0]) || this.handles.get(a[0]).file) return this.fail('WriteConsoleA', [this.handleName(a[0]), hexs(a[1]), a[2]], 6);
        return FUNCTIONS.WriteFile.f.call(this, a);
    } },
    ReadFile: { n: 5, s: 'hpdpp', f([h, buf, count, pDone]) {
        const args = (data) => [this.handleName(h), data ? quote(data) : hexs(buf), count, pDone ? hexs(pDone) : 'NULL', 'NULL'];
        const f = this.handles.get(h);
        if (!f) return this.fail('ReadFile', args(null), 6);
        let data;
        if (f.std === 0) data = this.readStdin(count);
        else if (f.file) {
            if (!f.read) return this.fail('ReadFile', args(null), 5);
            const bytes = this.folder.get(f.path) ?? new Uint8Array();
            data = bytes.subarray(f.pos, f.pos + count);
            f.pos += data.length;
        } else return this.fail('ReadFile', args(null), 6);
        try {
            for (let i = 0; i < data.length; i++) this.mem.write8(this.bits === 64 ? buf + i : (buf + i) >>> 0, data[i]);
            if (pDone) this.mem.write(pDone, 4, data.length);
        } catch {
            return this.fail('ReadFile', args(null), 998);
        }
        this.note('ReadFile', args(data), 'TRUE');
        return 1;
    } },
    ReadConsoleA: { n: 5, s: 'hpdpp', f(a) {
        return FUNCTIONS.ReadFile.f.call(this, a);
    } },
    GetConsoleMode: { n: 2, s: 'hp', f([h, pMode]) {
        const f = this.handles.get(h);
        // Solo si es la consola de verdad: con la salida a un archivo (las pruebas), falla.
        if (!f || f.file || !this.terminal) return this.fail('GetConsoleMode', [this.handleName(h), hexs(pMode)], 6);
        this.mem.write(pMode, 4, f.std === 0 ? 0x1f7 : 3);
        this.note('GetConsoleMode', [this.handleName(h), hexs(pMode)], 'TRUE');
        return 1;
    } },
    SetConsoleMode: { n: 2, s: 'hd', f([h, mode]) {
        if (!this.terminal || !this.handles.get(h) || this.handles.get(h).file) return this.fail('SetConsoleMode', [this.handleName(h), hexs(mode)], 6);
        this.note('SetConsoleMode', [this.handleName(h), hexs(mode)], 'TRUE');
        return 1;
    } },
    SetConsoleTextAttribute: { n: 2, s: 'hd', f([h, attr]) {
        const f = this.handles.get(h);
        if (!f || f.file || !this.terminal) return this.fail('SetConsoleTextAttribute', [this.handleName(h), hexs(attr)], 6);
        const fg = attr & 15;
        const code = fg === 7 ? '\x1b[0m' : `\x1b[${(fg & 8 ? 60 : 0) + ANSI[fg & 7]}m`;
        this.writeOut(1, new TextEncoder().encode(code)); // solo en la consola del tablero
        this.note('SetConsoleTextAttribute', [this.handleName(h), hexs(attr)], 'TRUE');
        return 1;
    } },
    SetConsoleTitleA: { n: 1, f([p]) {
        this.title = this.mem.cstring(p, 256);
        return this.note('SetConsoleTitleA', [this.str(p)], 'TRUE') && 1;
    } },
    FlushConsoleInputBuffer: { n: 1, s: 'h', f([h]) {
        return this.note('FlushConsoleInputBuffer', [this.handleName(h)], 'TRUE') && 1;
    } },
    // ── KERNEL32: el proceso ──
    ExitProcess: { n: 1, s: 'd', f([code]) {
        this.note('ExitProcess', [code | 0], '(no vuelve)');
        throw new Exit(code);
    } },
    ExitThread: { n: 1, s: 'd', f([code]) {
        this.note('ExitThread', [code | 0], '(no vuelve)');
        throw new Exit(code);
    } },
    BaseThreadInitThunk: { n: 0, leaf: true, f() {
        // El programa terminó la entrada con ret: Windows lo cierra con lo que quedó en EAX.
        const code = this.cpu.get(0, 4);
        this.note('(ret desde la entrada)', [], `ExitThread(${code | 0})`);
        throw new Exit(code);
    } },
    GetLastError: { n: 0, leaf: true, f() {
        return this.note('GetLastError', [], `${this.lastError} (${WIN_ERRORS[this.lastError] ?? 'error'})`) && this.lastError;
    } },
    SetLastError: { n: 1, s: 'd', leaf: true, f([e]) {
        this.lastError = e;
        this.note('SetLastError', [e], '');
        return 0;
    } },
    GetTickCount: { n: 0, leaf: true, f() {
        const t = Math.floor((this.now ?? Date.now()) - this.boot + this.cpu.ticks / 100_000) >>> 0;
        return this.note('GetTickCount', [], t) && t;
    } },
    Sleep: { n: 1, s: 'd', f([ms]) {
        this.note('Sleep', [ms], '');
        return 0;
    } },
    Beep: { n: 2, s: 'dd', f([freq, ms]) {
        return this.note('Beep', [freq, ms], 'TRUE') && 1;
    } },
    GetModuleHandleA: { n: 1, s: 'p', r: 'p', f([p]) {
        const h = p ? 0 : this.pe.base;
        return this.note('GetModuleHandleA', [this.str(p)], hexs(h)) && h;
    } },
    GetCommandLineA: { n: 0, r: 'p', leaf: true, f() {
        if (!this.cmdline) {
            const text = new TextEncoder().encode([this.name, ...this.args].join(' ') + '\0');
            this.cmdline = this.alloc(text.length);
            this.mem.load(this.cmdline, text);
        }
        return this.note('GetCommandLineA', [], hexs(this.cmdline)) && this.cmdline;
    } },
    GetLocalTime: { n: 1, f([p]) {
        const d = new Date(this.now ?? Date.now());
        const vals = [d.getFullYear(), d.getMonth() + 1, d.getDay(), d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds(), d.getMilliseconds()];
        vals.forEach((v, k) => this.mem.write(p + 2 * k, 2, v));
        this.note('GetLocalTime', [hexs(p)], '');
        return 0;
    } },
    // ── KERNEL32: la memoria ──
    GetProcessHeap: { n: 0, r: 'p', leaf: true, f() {
        return this.note('GetProcessHeap', [], hexs(HEAP_BASE)) && HEAP_BASE;
    } },
    HeapAlloc: { n: 3, s: 'hdp', r: 'p', f([heap, flags, size]) {
        const at = this.alloc(size);
        return this.note('HeapAlloc', [hexs(heap), hexs(flags), size], hexs(at)) && at;
    } },
    HeapFree: { n: 3, s: 'hdp', f([heap, flags, p]) {
        return this.note('HeapFree', [hexs(heap), hexs(flags), hexs(p)], 'TRUE') && 1;
    } },
    VirtualAlloc: { n: 4, s: 'ppdd', r: 'p', f([addr, size, type, prot]) {
        const at = this.alloc(Math.ceil(size / PAGE) * PAGE + PAGE);
        const aligned = Math.ceil(at / PAGE) * PAGE;
        return this.note('VirtualAlloc', [hexs(addr), size, hexs(type), hexs(prot)], hexs(aligned)) && aligned;
    } },
    VirtualFree: { n: 3, s: 'ppd', f([p, size, type]) {
        return this.note('VirtualFree', [hexs(p), size, hexs(type)], 'TRUE') && 1;
    } },
    // ── KERNEL32: los archivos (en la carpeta de mentira) ──
    CreateFileA: { n: 7, s: 'pddpddh', r: 'h', f([pName, access, share, sec, disp]) {
        let path;
        try {
            path = this.mem.cstring(pName, 260);
        } catch {
            return this.fail('CreateFileA', [hexs(pName)], 998, INVALID);
        }
        const DISP = ['', 'CREATE_NEW', 'CREATE_ALWAYS', 'OPEN_EXISTING', 'OPEN_ALWAYS', 'TRUNCATE_EXISTING'];
        const acc = [access & 0x80000000 ? 'GENERIC_READ' : '', access & 0x40000000 ? 'GENERIC_WRITE' : ''].filter(Boolean).join('|') || hexs(access);
        const args = [JSON.stringify(path), acc, share, sec ? hexs(sec) : 'NULL', DISP[disp] ?? disp, '…'];
        const exists = this.folder.get(path) !== null;
        if ((disp === 3 || disp === 5) && !exists) return this.fail('CreateFileA', args, 2, INVALID);
        if (disp === 1 && exists) return this.fail('CreateFileA', args, 80, INVALID);
        if (!(disp >= 1 && disp <= 5)) return this.fail('CreateFileA', args, 87, INVALID);
        if (!exists || disp === 2 || disp === 5) this.folder.put(path, new Uint8Array());
        const h = this.nextHandle;
        this.nextHandle += 4;
        this.handles.set(h, { file: true, path, pos: 0, read: !!(access & 0x80000000), write: !!(access & 0x40000000) });
        this.lastError = exists && (disp === 2 || disp === 4) ? 183 : 0;
        this.note('CreateFileA', args, hexs(h));
        return h;
    } },
    CloseHandle: { n: 1, s: 'h', f([h]) {
        if (!this.handles.has(h)) return this.fail('CloseHandle', [hexs(h)], 6);
        if (this.handles.get(h).file) this.handles.delete(h);
        this.note('CloseHandle', [this.handleName(h)], 'TRUE');
        return 1;
    } },
    SetFilePointer: { n: 4, s: 'hdpd', f([h, dist, pHigh, method]) {
        const f = this.file(h);
        if (!f) return this.fail('SetFilePointer', [hexs(h), dist | 0, 'NULL', method], 6, INVALID);
        const size = (this.folder.get(f.path) ?? new Uint8Array()).length;
        const from = method === 0 ? 0 : method === 1 ? f.pos : size;
        const pos = from + (dist | 0);
        if (pos < 0) return this.fail('SetFilePointer', [hexs(h), dist | 0, 'NULL', method], 131, INVALID);
        f.pos = pos;
        return this.note('SetFilePointer', [hexs(h), dist | 0, pHigh ? hexs(pHigh) : 'NULL', ['FILE_BEGIN', 'FILE_CURRENT', 'FILE_END'][method] ?? method], pos) && pos;
    } },
    GetFileSize: { n: 2, s: 'hp', f([h, pHigh]) {
        const f = this.file(h);
        if (!f) return this.fail('GetFileSize', [hexs(h)], 6, INVALID);
        const size = (this.folder.get(f.path) ?? new Uint8Array()).length;
        if (pHigh) this.mem.write(pHigh, 4, 0);
        return this.note('GetFileSize', [hexs(h), pHigh ? hexs(pHigh) : 'NULL'], size) && size;
    } },
    DeleteFileA: { n: 1, f([p]) {
        const path = this.mem.cstring(p, 260);
        if (this.folder.get(path) === null) return this.fail('DeleteFileA', [JSON.stringify(path)], 2);
        this.folder.files.delete(this.folder.norm(path));
        return this.note('DeleteFileA', [JSON.stringify(path)], 'TRUE') && 1;
    } },
    // ── KERNEL32: textos ──
    lstrlenA: { n: 1, f([p]) {
        const n = p ? this.mem.cstring(p, 1 << 20).length : 0;
        return this.note('lstrlenA', [this.str(p)], n) && n;
    } },
    lstrcpyA: { n: 2, s: 'pp', r: 'p', f([dst, src]) {
        const s = new TextEncoder().encode(this.mem.cstring(src, 1 << 20) + '\0');
        for (let i = 0; i < s.length; i++) this.mem.write8(dst + i, s[i]);
        return this.note('lstrcpyA', [hexs(dst), this.str(src)], hexs(dst)) && dst;
    } },
    lstrcatA: { n: 2, s: 'pp', r: 'p', f([dst, src]) {
        const start = dst + this.mem.cstring(dst, 1 << 20).length;
        const s = new TextEncoder().encode(this.mem.cstring(src, 1 << 20) + '\0');
        for (let i = 0; i < s.length; i++) this.mem.write8(start + i, s[i]);
        return this.note('lstrcatA', [hexs(dst), this.str(src)], hexs(dst)) && dst;
    } },
    lstrcmpA: { n: 2, f([a, b]) {
        const x = this.mem.cstring(a, 1 << 20);
        const y = this.mem.cstring(b, 1 << 20);
        const r = x < y ? -1 : x > y ? 1 : 0;
        this.note('lstrcmpA', [this.str(a), this.str(b)], r);
        return r;
    } },
    // ── USER32 ──
    MessageBoxA: { n: 4, s: 'pppd', f([hwnd, pText, pTitle, type]) {
        const text = pText ? this.mem.cstring(pText, 4096) : '';
        const title = pTitle ? this.mem.cstring(pTitle, 256) : 'Error';
        const buttons = MB_BUTTONS[type & 15] ?? MB_BUTTONS[0];
        const args = [hwnd ? hexs(hwnd) : 'NULL', JSON.stringify(text), JSON.stringify(title), mbType(type)];
        let id = this.answer;
        if (id === undefined) {
            if (this.terminal) {
                // Se muestra la ventana y el programa espera hasta que toquen un botón.
                this.dialog = { title, text, type, buttons, icon: MB_ICON[(type >> 4) & 7] ?? null };
                throw new Block('dialog');
            }
            id = buttons[0].id; // en las pruebas: el primer botón, como si tocaran Enter
        }
        this.answer = undefined;
        this.dialogs.push({ title, text, type, answer: id });
        this.dialog = null;
        this.note('MessageBoxA', args, `${id} (${ID_NAMES[id] ?? id})`);
        return id;
    } },
    MessageBeep: { n: 1, s: 'd', f([t]) {
        return this.note('MessageBeep', [hexs(t)], 'TRUE') && 1;
    } },
    wsprintfA: { n: 2, cdecl: true, f([dst, fmt], arg) {
        const out = sprintf(this, this.mem.cstring(fmt, 1024), (k) => arg(2 + k));
        const bytes = new TextEncoder().encode(out.slice(0, 1023) + '\0');
        for (let i = 0; i < bytes.length; i++) this.mem.write8(dst + i, bytes[i]);
        this.note('wsprintfA', [hexs(dst), this.str(fmt), '…'], bytes.length - 1);
        return bytes.length - 1;
    } },
};
FUNCTIONS.lstrlen = FUNCTIONS.lstrlenA;

const MB_BUTTONS = {
    0: [{ id: 1, label: 'Aceptar' }],
    1: [{ id: 1, label: 'Aceptar' }, { id: 2, label: 'Cancelar' }],
    2: [{ id: 3, label: 'Anular' }, { id: 4, label: 'Reintentar' }, { id: 5, label: 'Omitir' }],
    3: [{ id: 6, label: 'Sí' }, { id: 7, label: 'No' }, { id: 2, label: 'Cancelar' }],
    4: [{ id: 6, label: 'Sí' }, { id: 7, label: 'No' }],
    5: [{ id: 4, label: 'Reintentar' }, { id: 2, label: 'Cancelar' }],
};
const MB_ICON = { 1: 'error', 2: 'question', 3: 'warning', 4: 'information' };
const ID_NAMES = { 1: 'IDOK', 2: 'IDCANCEL', 3: 'IDABORT', 4: 'IDRETRY', 5: 'IDIGNORE', 6: 'IDYES', 7: 'IDNO' };

function mbType(t) {
    const b = ['MB_OK', 'MB_OKCANCEL', 'MB_ABORTRETRYIGNORE', 'MB_YESNOCANCEL', 'MB_YESNO', 'MB_RETRYCANCEL'][t & 15] ?? hexs(t & 15);
    const i = { 1: 'MB_ICONERROR', 2: 'MB_ICONQUESTION', 3: 'MB_ICONWARNING', 4: 'MB_ICONINFORMATION' }[(t >> 4) & 7];
    return i ? `${b} + ${i}` : b;
}

/** El formato de wsprintf: %d %i %u %x %X %c %s %%, con ancho, ceros y «-». */
function sprintf(proc, fmt, next) {
    let k = 0;
    return fmt.replace(/%(-?)(0?)(\d*)(l?)([diuxXcs%])/g, (m, left, zero, width, l, conv) => {
        if (conv === '%') return '%';
        const v = next(k++);
        let s;
        if (conv === 'd' || conv === 'i') s = String(v | 0);
        else if (conv === 'u') s = String(v >>> 0);
        else if (conv === 'x') s = (v >>> 0).toString(16);
        else if (conv === 'X') s = (v >>> 0).toString(16).toUpperCase();
        else if (conv === 'c') s = String.fromCharCode(v & 0xff);
        else s = v ? proc.mem.cstring(v, 1024) : '(null)';
        const w = Number(width || 0);
        if (s.length < w) s = left ? s.padEnd(w) : zero && conv !== 's' ? (s.startsWith('-') ? '-' + s.slice(1).padStart(w - 1, '0') : s.padStart(w, '0')) : s.padStart(w);
        return s;
    });
}
