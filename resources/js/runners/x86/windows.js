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
import { Block, Exit, Native } from './calls.js';
import { C, CRuntime, format } from './libc.js';
import { GDI32, MSVCRT, SDL2_NAMES } from './libs.js';
import { finishProcess, newPipe, readPipe, spawn, splitCommand, wait, writePipe } from './processes.js';
import { GDI32 as UI_GDI32, USER32 } from './user32.js';
import { SDL2 } from './sdl2.js';
import { desktopOf } from './desktop.js';

const STACK_TOP = { 32: 0x001a0000, 64: 0x00150000 }; // como en Windows: la pila del hilo principal, abajo de todo
const STACK_PAGES = 256;
const HEAP_BASE = 0x10000000;
const DLLS = {
    32: { 'kernel32.dll': 0x76000000, 'user32.dll': 0x77000000, 'msvcrt.dll': 0x75000000, 'gdi32.dll': 0x75800000, 'sdl2.dll': 0x6c740000 },
    64: { 'kernel32.dll': 0x7ffd58a00000, 'user32.dll': 0x7ffd59c00000, 'msvcrt.dll': 0x7ffd59700000, 'gdi32.dll': 0x7ffd58e00000, 'sdl2.dll': 0x7ffd3c000000 }, // en 64 bits, las DLL viven lejísimos
};
const RETURN_OFFSET = 0xff0; // a dónde vuelve «ret» desde la entrada: termina el proceso con EAX
const CALLBACK_OFFSET = 0xfe0; // y a dónde vuelve una función del programa que llamó Windows (un WndProc, un DllMain)
const CODE_OFFSET = 0x1000; // dónde empiezan las funciones: cada una, siempre en el mismo lugar de su DLL
// Funciones de KERNEL32 y USER32 que no están en las listas de fasm, pero existen.
const EXTRA = {
    'kernel32.dll': ['GetTickCount64', 'VirtualAllocEx', 'VirtualFreeEx', 'VirtualProtectEx', 'VirtualQueryEx', 'CreateRemoteThread', 'CreateToolhelp32Snapshot', 'Module32First', 'Module32Next', 'Process32First', 'Process32Next', 'GetModuleHandleExA', 'GetCurrentProcessId', 'GetCurrentThreadId', 'IsWow64Process', 'SetDllDirectoryA', 'GetConsoleWindow', 'lstrcmpiA', 'lstrcpynA'],
    'user32.dll': [],
};
const DLL_NAMES = { 'msvcrt.dll': MSVCRT, 'gdi32.dll': GDI32, 'sdl2.dll': SDL2_NAMES };
for (const dll of ['kernel32', 'user32']) DLL_NAMES[`${dll}.dll`] = new Set([...API[dll].imports.map((p) => (Array.isArray(p) ? p[1] : p)), ...EXTRA[`${dll}.dll`]]);
// En el orden de la tabla de exportaciones (alfabético): el lugar de cada función.
const DLL_ORDER = Object.fromEntries(Object.entries(DLL_NAMES).map(([dll, set]) => [dll, new Map([...set].sort().map((n, k) => [n, k]))]));
export const HANDLES = { 3: 'teclado', 7: 'pantalla', 11: 'errores' };
const INVALID = 0xffffffff;
// Los errores de GetLastError, con su nombre (winerror.h).
export const WIN_ERRORS = {
    0: 'ERROR_SUCCESS', 126: 'ERROR_MOD_NOT_FOUND', 127: 'ERROR_PROC_NOT_FOUND', 1114: 'ERROR_DLL_INIT_FAILED', 193: 'ERROR_BAD_EXE_FORMAT', 2: 'ERROR_FILE_NOT_FOUND', 3: 'ERROR_PATH_NOT_FOUND', 5: 'ERROR_ACCESS_DENIED', 6: 'ERROR_INVALID_HANDLE',
    8: 'ERROR_NOT_ENOUGH_MEMORY', 38: 'ERROR_HANDLE_EOF', 80: 'ERROR_FILE_EXISTS', 87: 'ERROR_INVALID_PARAMETER', 183: 'ERROR_ALREADY_EXISTS',
    109: 'ERROR_BROKEN_PIPE', 232: 'ERROR_NO_DATA', 998: 'ERROR_NOACCESS', 1400: 'ERROR_INVALID_WINDOW_HANDLE', 1407: 'ERROR_CANNOT_FIND_WND_CLASS', 1410: 'ERROR_CLASS_ALREADY_EXISTS',
};
// Cómo termina Windows un programa que falla (el código de salida es la excepción).
export const NTSTATUS = {
    'simd-align': 0xc0000005, read: 0xc0000005, write: 0xc0000005, 'write-ro': 0xc0000005, exec: 0xc0000005, 'exec-nx': 0xc0000005, interrupt: 0xc0000005,
    divide: 0xc0000094, overflow: 0xc0000095, illegal: 0xc000001d, privileged: 0xc0000096, trap: 0x80000003, api: 0xc0000139, misaligned: 0xc0000005, syscall: 0xc000001c,
};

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
        dll: !!(dv.getUint16(h + 22, true) & 0x2000),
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

export class WindowsProcess extends Native(class {}) {
    /**
     * @param {Uint8Array} image  el .exe
     * @param {{ stdin?: string|Uint8Array, eof?: boolean, folder?: Folder, name?: string, now?: number, terminal?: boolean, args?: string[] }} opts
     *   terminal: la salida es la consola (en el tablero). Si no, va a un archivo, como en las pruebas (sin colores,
     *   y ReadFile da los bytes tal cual vienen).
     */
    constructor(image, opts = {}) {
        super();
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
        this.handles = opts.handles ?? new Map([[3, { std: 0 }], [7, { std: 1 }], [11, { std: 2 }]]);
        this.pid = 4242;
        this.paced = opts.paced ?? false; // el tablero: los relojes van con el de la PC
        this.nextHandle = 0x40;
        this.lastError = 0;
        this.exitCode = null;
        this.fault = null;
        this.dialog = null; // MessageBox esperando que toquen un botón
        this.dialogs = []; // las que ya se mostraron (para el tablero)
        this.answer = undefined;
        this.heapTop = HEAP_BASE;
        this.os = 'windows';
        this.initCalls();
        this.modules = []; // el .exe y las DLL propias que cargó
        this.systemDlls = new Map(); // las de Windows, cuando alguien las pide
        this.env = opts.env ?? {};
        this.lines = opts.lines ?? false;
        this.load(image, pe);
    }

    load(image, pe) {
        this.pe = pe;
        const base = pe.base;
        const dlls = DLLS[this.bits];
        const returnThunk = dlls['kernel32.dll'] + RETURN_OFFSET;
        this.callbackReturn = dlls['kernel32.dll'] + CALLBACK_OFFSET;
        this.thunks.set(this.callbackReturn, { dll: 'kernel32.dll', name: '(callback)' });
        this.thunks.set(returnThunk, { dll: 'kernel32.dll', name: 'BaseThreadInitThunk', fn: FUNCTIONS.BaseThreadInitThunk });
        this.systemDll('kernel32.dll');
        this.systemDll('user32.dll');
        const main = this.mapImage(this.name, image, pe, base);
        this.imageEnd = base + pe.sizeOfImage;
        this.resolveImports(main);
        // La pila: arriba, la vuelta a KERNEL32 (si la entrada termina con ret, el proceso sale con EAX).
        const top = STACK_TOP[this.bits];
        this.mem.map(top - STACK_PAGES * PAGE, STACK_PAGES * PAGE, PERM.R | PERM.W);
        const entry = base + pe.entry;
        let sp;
        if (this.bits === 64) {
            // La entrada llega como a cualquier función: RSP termina en 8 (la vuelta ocupa 8 de los 16).
            sp = top - 0xa8;
            this.mem.write(sp, 8, BigInt(returnThunk));
            this.cpu.q[4] = BigInt(sp);
        } else {
            sp = top - 0x7c;
            this.mem.write(sp, 4, returnThunk);
            this.cpu.r[4] = sp >>> 0;
        }
        this.cpu.eip = entry;
        this.cpu.eflags = 0x202;
        // Antes del programa, el DllMain de cada DLL propia. Si alguno devuelve 0, el programa no arranca.
        const mine = this.modules.filter((m) => m !== main).reverse();
        if (mine.some((m) => m.pe.entry)) {
            const self = this;
            this.advance((function* () {
                for (const m of mine) {
                    if (yield* self.attach(m)) continue;
                    self.note('(carga cancelada)', [m.name], 'DllMain devolvió 0');
                    throw new Fault('SIGSEGV', 'dll-init', m.base, m.name);
                }
                return 0;
            })(), { fn: { leaf: true, r: 'p', cdecl: true }, sp: sp - this.bits / 8, ret: entry, count: 0 });
        }
    }

    /** Un .exe o una DLL en la memoria: la cabecera y las secciones, con sus permisos. */
    mapImage(name, image, pe, base) {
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
        const m = { name, pe, base, end: base + pe.sizeOfImage, image, exports: new Map(), ordinals: [] };
        this.modules.push(m);
        return m;
    }

    /** Carga bytes aunque la página sea de solo lectura (lo hace el cargador, no el programa). */
    loadForced(addr, bytes) {
        this.mem.load(addr, bytes);
    }

    poke(addr, value) {
        const w = this.bits / 8;
        this.mem.load(addr, Array.from({ length: w }, (_, i) => Math.floor(value / 2 ** (8 * i)) % 256));
    }

    /** Una DLL de Windows: una dirección por función, en páginas que no se pueden ejecutar. */
    systemDll(dll) {
        const known = this.systemDlls.get(dll);
        if (known) return known;
        const base = DLLS[this.bits][dll];
        if (!base) return null;
        this.mem.map(base, 0x10000, PERM.R);
        const m = { name: dll.toUpperCase(), dll, base, end: base + 0x10000, system: true, path: `C:\\Windows\\System32\\${dll.toUpperCase()}` };
        this.systemDlls.set(dll, m);
        if (dll === 'msvcrt.dll') {
            this.mem.map(base + 0x10000, 2 * PAGE, PERM.R | PERM.W);
            this.c = new CRuntime(this, { data: base + 0x10000 });
        }
        return m;
    }

    /** La dirección de una función de una DLL (por nombre), o 0. */
    procAddress(m, name) {
        if (!m.system) return m.exports.get(name) ?? 0;
        const k = DLL_ORDER[m.dll].get(name);
        if (k === undefined) return 0;
        const at = m.base + CODE_OFFSET + 16 * k;
        if (!this.thunks.has(at)) this.thunks.set(at, { dll: m.dll, name, fn: m.dll === 'msvcrt.dll' ? MS_C[name] : FUNCTIONS[name] });
        return at;
    }

    moduleByHandle(h) {
        return [...this.modules, ...this.systemDlls.values()].find((m) => m.base === h) ?? null;
    }

    /** ¿A qué módulo (el programa o una DLL) pertenece una dirección? Para GetModuleHandleExA(FROM_ADDRESS). */
    moduleAt(addr) {
        return [...this.modules, ...this.systemDlls.values()].find((m) => addr >= m.base && addr < m.end) ?? null;
    }

    moduleByName(name) {
        const short = name.replace(/\\/g, '/').split('/').pop().toLowerCase();
        const full = /\.[^.]*$/.test(short) ? short : `${short}.dll`;
        return this.systemDlls.get(full) ?? this.modules.find((m) => m.name.replace(/\\/g, '/').split('/').pop().toLowerCase() === full) ?? null;
    }

    /** Busca y carga una DLL: las de Windows, o una propia en la carpeta del programa. null si no está. */
    loadLibrary(name) {
        const known = this.moduleByName(name);
        if (known) return known;
        const short = name.replace(/\\/g, '/').split('/').pop().toLowerCase();
        const full = /\.[^.]*$/.test(short) ? short : `${short}.dll`;
        let path = /[\\/]/.test(name) ? name : [...this.folder.files.keys()].find((f) => f.split('/').pop().toLowerCase() === full) ?? full;
        // Con una ruta completa que la carpeta de mentira no tiene tal cual, se busca por el nombre del archivo.
        if (this.folder.get(path) === null) path = [...this.folder.files.keys()].find((f) => f.split('/').pop().toLowerCase() === full) ?? path;
        const image = this.folder.get(path);
        if (!image) return full in DLLS[this.bits] ? this.systemDll(full) : null;
        const pe = parsePe(image);
        if (pe.error || pe.bits !== this.bits) throw Object.assign(new Error('dll-format'), { detail: name });
        // Su lugar preferido, si está libre; si no, otro, y se corrigen las direcciones anotadas en .reloc.
        let base = pe.base;
        const taken = (b) => this.modules.some((m) => b < m.end && b + pe.sizeOfImage > m.base);
        while (taken(base)) base = base === pe.base ? (this.bits === 64 ? 0x7ffd30000000 : 0x6a000000) : base + 0x100000;
        const m = this.mapImage(path.split('/').pop(), image, pe, base);
        m.path = path;
        if (base !== pe.base) this.rebase(m, base - pe.base);
        this.readExports(m);
        this.resolveImports(m);
        return m;
    }

    rebase(m, delta) {
        const dir = m.pe.dirs[5];
        if (!dir?.rva) throw Object.assign(new Error('dll-fixed'), { detail: m.name });
        for (let p = m.base + dir.rva; p < m.base + dir.rva + dir.size;) {
            const page = this.mem.read(p, 4);
            const size = this.mem.read(p + 4, 4);
            if (!size) break;
            for (let q = p + 8; q < p + size; q += 2) {
                const e = this.mem.read(q, 2);
                const at = m.base + page + (e & 0xfff);
                if (e >> 12 === 10) this.poke(at, Number(this.mem.read(at, 8)) + delta);
                else if (e >> 12 === 3) this.mem.load(at, [0, 8, 16, 24].map((s) => ((this.mem.read(at, 4) + delta) >>> s) & 255));
            }
            p += size;
        }
    }

    readExports(m) {
        const dir = m.pe.dirs[0];
        if (!dir?.rva) return;
        const t = m.base + dir.rva;
        const rd = (a) => this.mem.read(a, 4);
        const [functions, names, ordinals] = [28, 32, 36].map((o) => m.base + rd(t + o));
        m.ordinalBase = rd(t + 16);
        m.ordinals = Array.from({ length: rd(t + 20) }, (_, k) => m.base + rd(functions + 4 * k));
        for (let k = 0; k < rd(t + 24); k++) m.exports.set(this.mem.cstring(m.base + rd(names + 4 * k)), m.ordinals[this.mem.read(ordinals + 2 * k, 2)]);
    }

    /** DllMain(dll, DLL_PROCESS_ATTACH, 0): si devuelve 0, la DLL no se pudo preparar. */
    * attach(m) {
        if (!m.pe.entry) return true;
        this.note('(DllMain)', [m.name, 'DLL_PROCESS_ATTACH'], '');
        const r = yield { call: m.base + m.pe.entry, args: [m.base, 1, 0] };
        return Number(r & 0xffffffffn) !== 0;
    }

    resolveImports(m) {
        const { pe, base } = m;
        const imports = (m.imports = []); // para el tablero: cada casillero de la IAT
        const dir = pe.dirs[1];
        if (!dir || !dir.rva) return;
        const rd = (addr) => this.mem.read(addr, 4);
        const w = this.bits / 8;
        const HIGH = 1n << BigInt(this.bits - 1); // importar por número (ordinal)
        for (let d = base + dir.rva; ; d += 20) {
            const lookup = rd(d);
            const nameRva = rd(d + 12);
            const iat = rd(d + 16);
            if (!lookup && !nameRva && !iat) break;
            const name = this.mem.cstring(base + nameRva);
            const dll = this.loadLibrary(name);
            if (!dll) throw Object.assign(new Error('dll-missing'), { detail: name.toUpperCase() });
            for (let k = 0; ; k++) {
                const entry = BigInt(this.mem.read(base + (lookup || iat) + w * k, w));
                if (!entry) break;
                const fn = entry & HIGH ? `#${entry & 0xffffn}` : this.mem.cstring(base + Number(entry) + 2);
                const at = entry & HIGH && !dll.system ? dll.ordinals[Number(entry & 0xffffn) - dll.ordinalBase] : this.procAddress(dll, fn);
                if (!at) throw Object.assign(new Error('entry-missing'), { detail: `${fn} (${name.toUpperCase()})` });
                this.poke(base + iat + w * k, at);
                imports.push({ name: fn, dll: name, addr: base + iat + w * k });
            }
        }
    }

    // ── Lo que usa la biblioteca de C (libc.js) ──────────────────────────────────────────────────────────

    stdioId(k) {
        return [3, 7, 11][k];
    }

    stdoutMode() {
        if (this.handles.get(7)?.std === undefined) return 'full'; // a una tubería: junta todo
        return this.terminal || this.lines ? 'none' : 'full'; // en la consola de Windows, printf muestra enseguida
    }

    cstr(ptr) {
        return this.str(ptr);
    }

    ioOpen(path, m) {
        const exists = this.folder.get(path) !== null;
        if (!exists && !m.create) return -2;
        if (!exists || m.trunc) this.folder.put(path, new Uint8Array());
        const h = this.nextHandle;
        this.nextHandle += 4;
        this.handles.set(h, { file: true, path, pos: 0, read: !!m.read, write: !!m.write, append: !!m.append });
        return h;
    }

    /** La biblioteca de C lee en modo texto: el 13, 10 de Windows le llega al programa como un solo 10. */
    ioRead(h, count) {
        const f = this.handles.get(h);
        if (!f) return null;
        if (f.std === 0) return this.readStdin(count).filter((b) => b !== 13);
        if (f.pipe) return f.read ? readPipe(this, f, count).filter((b) => b !== 13) : null;
        if (!f.file || !f.read) return null;
        const data = (this.folder.get(f.path) ?? new Uint8Array()).subarray(f.pos, f.pos + count);
        f.pos += data.length;
        return data;
    }

    ioWrite(h, data) {
        this.writeHandle(h, this.handles.get(h)?.pipe ? crlf(data) : data); // en modo texto, el fin de línea son dos bytes
    }

    ioClose(h) {
        this.handles.delete(h);
    }

    writeHandle(h, data) {
        const f = this.handles.get(h);
        if (f.std === 1 || f.std === 2) return this.writeOut(f.std, data);
        if (f.pipe) return writePipe(this, f, data);
        if (f.lost) return true;
        const old = this.folder.get(f.path) ?? new Uint8Array();
        const pos = f.append ? old.length : f.pos;
        const next = new Uint8Array(Math.max(old.length, pos + data.length));
        next.set(old);
        next.set(data, pos);
        this.folder.put(f.path, next);
        f.pos = pos + data.length;
    }

    // ── Ejecutar ─────────────────────────────────────────────────────────────────────────────────────────

    /** @returns {'running'|'exit'|'fault'|'input'|'dialog'} */
    runSelf(limit = 100_000) {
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
                        this.callNative(this.thunks.get(e.addr));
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

    // ── Las llamadas a las DLL (cómo se leen los datos y se vuelve: calls.js) ────────────────────────────

    note(name, args, ret) {
        if (this.log.length < 5000) this.log.push({ name, args, ret, at: this.cpu.start, os: 'windows', ...(this.ppid ? { pid: this.pid } : {}) });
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

    /** Lo que se puede esperar con WaitForSingleObject: un proceso, su hilo principal o un hilo propio. */
    waitable(h) {
        const f = this.handles.get(h);
        return f?.process ?? f?.thread ?? null;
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

// Las constantes PAGE_* de VirtualProtect ↔ los permisos de la memoria (R/W/X).
const PAGE_PERM = { 1: 0, 2: PERM.R, 4: PERM.R | PERM.W, 8: PERM.R | PERM.W, 0x10: PERM.X, 0x20: PERM.R | PERM.X, 0x40: PERM.R | PERM.W | PERM.X, 0x80: PERM.R | PERM.W | PERM.X };
const PAGE_NAMES = { 1: 'PAGE_NOACCESS', 2: 'PAGE_READONLY', 4: 'PAGE_READWRITE', 8: 'PAGE_WRITECOPY', 0x10: 'PAGE_EXECUTE', 0x20: 'PAGE_EXECUTE_READ', 0x40: 'PAGE_EXECUTE_READWRITE', 0x80: 'PAGE_EXECUTE_WRITECOPY' };
function pageName(prot) {
    return PAGE_NAMES[prot] ?? hexs(prot);
}
function permToPage(perm) {
    if (perm & PERM.X) return perm & PERM.W ? 0x40 : perm & PERM.R ? 0x20 : 0x10;
    return perm & PERM.W ? 4 : perm & PERM.R ? 2 : 1;
}

function hexByte(n) {
    return '0x' + n.toString(16);
}

/** Module32First / Module32Next: escribe el nombre del módulo actual de la foto en MODULEENTRY32 (+48). */
function moduleEntry(proc, label, h, pEntry, first) {
    const f = proc.handles.get(h);
    if (!f?.snapshot) return proc.fail(label, [proc.handleName(h), hexs(pEntry)], 6);
    if (first) f.pos = 0;
    if (f.pos >= f.snapshot.length) return proc.note(label, [proc.handleName(h), hexs(pEntry)], 'FALSE') && 0;
    const name = f.snapshot[f.pos++];
    const bytes = new TextEncoder().encode(name).subarray(0, 255);
    for (let i = 0; i < bytes.length; i++) proc.mem.write8(pEntry + 48 + i, bytes[i]); // szModule
    proc.mem.write8(pEntry + 48 + bytes.length, 0);
    return proc.note(label, [proc.handleName(h), JSON.stringify(name)], 'TRUE') && 1;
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
            if (!f.write && !f.lost) return this.fail('WriteFile', args(data), 5);
            if (this.writeHandle(h, data) === false) return this.fail('WriteFile', args(data), 232);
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
        else if (f.pipe && f.read) {
            data = readPipe(this, f, count);
            if (!data.length && count) return this.fail('ReadFile', args(null), 109); // del otro lado ya no hay nadie
        } else if (f.file) {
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
        this.c?.flushAll(); // al cerrarse, MSVCRT.DLL muestra lo que printf tenía guardado
        throw new Exit(code);
    } },
    // CreateProcessA(programa, línea, 0, 0, heredar, opciones, entorno, carpeta, &STARTUPINFO, &PROCESS_INFORMATION)
    CreateProcessA: { n: 10, s: 'ppppddpppp', r: 'i', f([pApp, pLine, , , inherit, , , , pStart, pInfo]) {
        const w = this.bits / 8;
        const line = pLine ? this.mem.cstring(pLine) : this.mem.cstring(pApp);
        const args = [this.str(pApp), JSON.stringify(line), 'NULL', 'NULL', inherit ? 'TRUE' : 'FALSE', '…'];
        const wanted = pApp ? this.mem.cstring(pApp) : (splitCommand(line)[0] ?? '');
        const short = /\.[^\\/.]*$/.test(wanted) || pApp ? wanted : `${wanted}.exe`;
        const path = this.folder.get(short) ? short : [...this.folder.files.keys()].find((f) => f.split('/').pop().toLowerCase() === short.replace(/\\/g, '/').split('/').pop().toLowerCase());
        const image = path && this.folder.get(path);
        if (!image) return this.fail('CreateProcessA', args, 2);
        const pe = parsePe(image);
        if (pe.error || pe.dll || pe.bits !== this.bits) return this.fail('CreateProcessA', args, 193);
        // Las manijas: las tres de la consola (o las que diga STARTUPINFO) y, si hereda, las que se dejan heredar.
        const own = this.handles;
        const handles = new Map([[3, own.get(3)], [7, own.get(7)], [11, own.get(11)]]);
        if (inherit) for (const [h, f] of own) if (f.inherit) handles.set(h, f);
        if (this.mem.read(pStart + (w === 8 ? 60 : 44), 4) & 0x100) {
            [3, 7, 11].forEach((h, k) => {
                const f = own.get(Number(this.mem.read(pStart + (w === 8 ? 80 : 56) + w * k, w)));
                // Si no es heredable, el hijo recibe un número que no le sirve: su salida se pierde.
                handles.set(h, f && (f.std !== undefined || (inherit && f.inherit)) ? f : { lost: true });
            });
        }
        const child = spawn(this, image, { name: wanted, command: line, handles });
        if (!child) return this.fail('CreateProcessA', args, 8);
        const add = (f) => { const h = this.nextHandle; this.nextHandle += 4; own.set(h, f); return h; };
        this.poke(pInfo, add({ process: child }));
        this.poke(pInfo + w, add({ thread: child }));
        this.mem.write(pInfo + 2 * w, 4, child.pid);
        this.mem.write(pInfo + 2 * w + 4, 4, child.pid + 4);
        return this.note('CreateProcessA', args, 'TRUE') && 1;
    } },
    CreateRemoteThread: { n: 7, s: 'hppppdp', r: 'p', f([h, , , start, param, , pTid]) {
        const p = this.handles.get(h)?.process;
        if (!p) return this.fail('CreateRemoteThread', [this.handleName(h), hexs(start), hexs(param)], 6);
        // KERNEL32 vive en la misma dirección en los dos procesos: la aldea tiene que reconocer el mismo casillero.
        if (!p.thunks.has(start) && this.thunks.has(start)) p.thunks.set(start, this.thunks.get(start));
        const code = p.runRemoteCall(start, param); // el hilo nuevo corre start(param) en la aldea (LoadLibraryA(ruta))
        const th = this.nextHandle;
        this.nextHandle += 4;
        this.handles.set(th, { remoteThread: true, exitCode: Number(code & 0xffffffffn), process: p });
        if (pTid) this.mem.write(pTid, 4, p.pid + 8);
        return this.note('CreateRemoteThread', [`${hexs(h)} (${p.name})`, hexs(start), hexs(param)], hexs(th)) && th;
    } },
    GetExitCodeThread: { n: 2, s: 'hp', f([h, pCode]) {
        const f = this.handles.get(h);
        if (!f || !(f.remoteThread || f.thread)) return this.fail('GetExitCodeThread', [this.handleName(h), hexs(pCode)], 6);
        const code = f.remoteThread ? f.exitCode : f.thread.exitCode ?? 259;
        this.mem.write(pCode, 4, code >>> 0);
        return this.note('GetExitCodeThread', [this.handleName(h), `[${code}]`], 'TRUE') && 1;
    } },
    WaitForSingleObject: { n: 2, s: 'hd', f([h, ms]) {
        const shown = [this.handleName(h), ms === INVALID ? 'INFINITE' : ms];
        if (this.handles.get(h)?.remoteThread) return this.note('WaitForSingleObject', shown, '0 (WAIT_OBJECT_0)') && 0; // el hilo remoto ya corrió entero
        const target = this.waitable(h);
        if (!target) return this.fail('WaitForSingleObject', shown, 6, INVALID);
        if (target.exitCode === null) {
            const start = (this.waitStart ??= target.cpu.ticks);
            if (ms !== 0 && (ms === INVALID || target.cpu.ticks - start < ms * 100_000)) wait(this, { kind: 'child', pid: target.pid });
            this.waitStart = undefined;
            return this.note('WaitForSingleObject', shown, '258 (WAIT_TIMEOUT)') && 258;
        }
        this.waitStart = undefined;
        this.note('WaitForSingleObject', shown, '0 (WAIT_OBJECT_0)');
        return 0;
    } },
    GetExitCodeProcess: { n: 2, s: 'hp', f([h, p]) {
        const f = this.handles.get(h);
        if (!f?.process) return this.fail('GetExitCodeProcess', [this.handleName(h), hexs(p)], 6);
        const code = f.process.exitCode ?? 259; // STILL_ACTIVE
        this.mem.write(p, 4, code);
        return this.note('GetExitCodeProcess', [this.handleName(h), `[${code}]`], 'TRUE') && 1;
    } },
    TerminateProcess: { n: 2, s: 'hd', f([h, code]) {
        const f = h === INVALID ? { process: this } : this.handles.get(h);
        if (!f?.process) return this.fail('TerminateProcess', [this.handleName(h), code], 6);
        this.note('TerminateProcess', [this.handleName(h), code], 'TRUE');
        if (f.process === this) throw new Exit(code);
        if (f.process.exitCode === null) finishProcess(f.process, code);
        return 1;
    } },
    // CreatePipe(&lectura, &escritura, &SECURITY_ATTRIBUTES, tamaño)
    CreatePipe: { n: 4, s: 'pppd', f([pRead, pWrite, pSec]) {
        const inherit = pSec ? this.mem.read(pSec + 2 * (this.bits / 8), 4) !== 0 : false;
        const out = newPipe().map((end) => { const h = this.nextHandle; this.nextHandle += 4; this.handles.set(h, { ...end, inherit }); return h; });
        this.poke(pRead, out[0]);
        this.poke(pWrite, out[1]);
        return this.note('CreatePipe', [`[${out[0]}]`, `[${out[1]}]`, pSec ? (inherit ? '{ heredable }' : '{ no heredable }') : 'NULL', 0], 'TRUE') && 1;
    } },
    SetHandleInformation: { n: 3, s: 'hdd', f([h, mask, flags]) {
        const f = this.handles.get(h);
        if (!f) return this.fail('SetHandleInformation', [this.handleName(h), mask, flags], 6);
        if (mask & 1) f.inherit = !!(flags & 1);
        return this.note('SetHandleInformation', [this.handleName(h), mask, flags], 'TRUE') && 1;
    } },
    ExitThread: { n: 1, s: 'd', f([code]) {
        this.note('ExitThread', [code | 0], '(no vuelve)');
        throw new Exit(code);
    } },
    BaseThreadInitThunk: { n: 0, leaf: true, f() {
        // El programa terminó la entrada con ret: Windows lo cierra con lo que quedó en EAX.
        const code = this.cpu.get(0, 4);
        this.note('(ret desde la entrada)', [], `ExitThread(${code | 0})`);
        this.c?.flushAll();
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
        const t = Math.floor((this.now ?? Date.now()) - this.boot + this.cpu.ticks / 100_000 + (!this.paced ? desktopOf(this)?.clock ?? 0 : 0)) >>> 0;
        return this.note('GetTickCount', [], t) && t;
    } },
    Sleep: { n: 1, s: 'd', f([ms]) {
        desktopOf(this)?.pause(ms);
        this.note('Sleep', [ms], '');
        return 0;
    } },
    Beep: { n: 2, s: 'dd', f([freq, ms]) {
        return this.note('Beep', [freq, ms], 'TRUE') && 1;
    } },
    GetModuleHandleA: { n: 1, s: 'p', r: 'p', f([p]) {
        const m = p ? this.moduleByName(this.mem.cstring(p)) : this.modules[0];
        if (!m) return this.fail('GetModuleHandleA', [this.str(p)], 126);
        return this.note('GetModuleHandleA', [this.str(p)], hexs(m.base)) && m.base;
    } },
    // GetModuleHandleExA(flags, dir-o-nombre, &modulo): con FROM_ADDRESS (4), ¿en qué módulo vive esa dirección?
    GetModuleHandleExA: { n: 3, s: 'dpp', f([flags, p, pOut]) {
        const m = flags & 4 ? this.moduleAt(p) : p ? this.moduleByName(this.mem.cstring(p)) : this.modules[0];
        const arg = flags & 4 ? hexs(p) : this.str(p);
        if (!m) { if (pOut) this.poke(pOut, 0); return this.fail('GetModuleHandleExA', [hexs(flags), arg, hexs(pOut)], 126); }
        if (pOut) this.poke(pOut, m.base);
        return this.note('GetModuleHandleExA', [hexs(flags), arg, hexs(pOut)], `TRUE (${m.name})`) && 1;
    } },
    // GetModuleFileNameA(modulo, buffer, tamaño): la ruta del .exe (modulo 0) o de una DLL.
    GetModuleFileNameA: { n: 3, s: 'hpd', f([h, buf, size]) {
        const m = h ? this.moduleByHandle(h) : this.modules[0];
        if (!m) return this.fail('GetModuleFileNameA', [hexs(h), hexs(buf), size], 126);
        const path = m.path ?? m.name;
        const bytes = new TextEncoder().encode(path);
        const n = Math.max(0, Math.min(bytes.length, size - 1));
        for (let i = 0; i < n; i++) this.mem.write8(buf + i, bytes[i]);
        if (size > 0) this.mem.write8(buf + n, 0);
        return this.note('GetModuleFileNameA', [h ? `${hexs(h)} (${m.name})` : 'NULL', JSON.stringify(path), size], n) && n;
    } },
    // GetFullPathNameA(nombre, tamaño, buffer, &parte): la ruta completa (la aldea busca la DLL desde su carpeta).
    GetFullPathNameA: { n: 4, s: 'pdpp', f([pName, len, buf, pPart]) {
        const name = this.mem.cstring(pName, 260);
        const base = name.replace(/\\/g, '/').split('/').pop();
        const full = `C:\\Users\\Nova\\${base}`;
        const bytes = new TextEncoder().encode(full);
        const n = Math.max(0, Math.min(bytes.length, len - 1));
        for (let i = 0; i < n; i++) this.mem.write8(buf + i, bytes[i]);
        if (len > 0) this.mem.write8(buf + n, 0);
        if (pPart) this.poke(pPart, buf + (full.length - base.length));
        return this.note('GetFullPathNameA', [JSON.stringify(name), len, hexs(buf), pPart ? hexs(pPart) : 'NULL'], n) && n;
    } },
    // ── KERNEL32: las bibliotecas mientras el programa corre ──
    LoadLibraryA: { n: 1, s: 'p', r: 'p', * f([p]) {
        const name = this.mem.cstring(p);
        const before = this.modules.length;
        let m;
        try {
            m = this.loadLibrary(name);
        } catch (e) {
            if (!e.detail) throw e;
            return this.fail('LoadLibraryA', [JSON.stringify(name)], e.message === 'dll-missing' ? 126 : e.message === 'entry-missing' ? 127 : 193);
        }
        if (!m) return this.fail('LoadLibraryA', [JSON.stringify(name)], 126);
        for (const x of this.modules.slice(before).reverse()) {
            if (yield* this.attach(x)) continue;
            this.modules.splice(before);
            return this.fail('LoadLibraryA', [JSON.stringify(name)], 1114);
        }
        m.uses = (m.uses ?? 0) + 1;
        this.note('LoadLibraryA', [JSON.stringify(name)], hexs(m.base));
        return m.base;
    } },
    FreeLibrary: { n: 1, s: 'p', f([h]) {
        const m = this.moduleByHandle(h);
        if (!m) return this.fail('FreeLibrary', [hexs(h)], 126);
        return this.note('FreeLibrary', [`${hexs(h)} (${m.name})`], 'TRUE') && 1;
    } },
    GetProcAddress: { n: 2, s: 'pp', r: 'p', f([h, p]) {
        const m = this.moduleByHandle(h);
        const name = p < 0x10000 ? `#${p}` : this.mem.cstring(p);
        const args = [m ? `${hexs(h)} (${m.name})` : hexs(h), JSON.stringify(name)];
        if (!m) return this.fail('GetProcAddress', args, 126);
        const at = p < 0x10000 && !m.system ? m.ordinals[p - m.ordinalBase] : this.procAddress(m, name);
        if (!at) return this.fail('GetProcAddress', args, 127);
        this.note('GetProcAddress', args, hexs(at));
        return at;
    } },
    FormatMessageA: { n: 7, s: 'dpddpdp', f([flags, , code, , buf, size]) {
        const text = { 0: 'La operación se completó correctamente.', 2: 'El sistema no puede encontrar el archivo especificado.', 5: 'Acceso denegado.', 6: 'Controlador no válido.', 87: 'El parámetro no es correcto.', 126: 'No se puede encontrar el módulo especificado.', 127: 'No se encontró el proceso especificado.', 193: 'No es una aplicación Win32 válida.', 1114: 'Error en una rutina de inicialización de biblioteca de vínculos dinámicos (DLL).' }[code];
        if (!text) return this.fail('FormatMessageA', [hexs(flags), code], 317);
        const bytes = new TextEncoder().encode(text + '\r\n\0');
        if (flags & 0x100) { // FORMAT_MESSAGE_ALLOCATE_BUFFER: la memoria la pide Windows y deja la dirección
            const at = this.alloc(bytes.length);
            this.mem.load(at, bytes);
            this.poke(buf, at);
        } else bytes.slice(0, size).forEach((b, k) => this.mem.write8(buf + k, b));
        return this.note('FormatMessageA', [hexs(flags), code, hexs(buf), size], bytes.length - 1);
    } },
    LocalFree: { n: 1, s: 'p', r: 'p', f([p]) { this.note('LocalFree', [hexs(p)], 0); return 0; } },
    GetCommandLineA: { n: 0, r: 'p', leaf: true, f() {
        if (!this.cmdline) {
            const text = new TextEncoder().encode((this.command ?? [this.name, ...this.args].join(' ')) + '\0');
            this.cmdline = this.alloc(text.length);
            this.mem.load(this.cmdline, text);
        }
        return this.note('GetCommandLineA', [], hexs(this.cmdline)) && this.cmdline;
    } },
    GetTickCount64: { n: 0, r: 'p', leaf: true, f() { return FUNCTIONS.GetTickCount.f.call(this); } },
    GetCurrentProcessId: { n: 0, leaf: true, f() { return this.note('GetCurrentProcessId', [], this.pid); } },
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
    // ── KERNEL32: la memoria de OTRO proceso (la inyección) ──
    VirtualAllocEx: { n: 5, s: 'hpddd', r: 'p', f([h, addr, size, type, prot]) {
        const p = this.handles.get(h)?.process;
        if (!p) return this.fail('VirtualAllocEx', [this.handleName(h), hexs(addr), size], 6);
        const at = p.alloc(Math.ceil(size / PAGE) * PAGE + PAGE);
        const aligned = Math.ceil(at / PAGE) * PAGE;
        p.mem.map(aligned, Math.max(size, PAGE), PERM.R | PERM.W);
        return this.note('VirtualAllocEx', [`${hexs(h)} (${p.name})`, hexs(addr), size, hexs(type), pageName(prot)], hexs(aligned)) && aligned;
    } },
    VirtualFreeEx: { n: 4, s: 'hpdd', f([h, addr]) {
        const p = this.handles.get(h)?.process;
        if (!p) return this.fail('VirtualFreeEx', [this.handleName(h), hexs(addr)], 6);
        return this.note('VirtualFreeEx', [`${hexs(h)} (${p.name})`, hexs(addr)], 'TRUE') && 1;
    } },
    WriteProcessMemory: { n: 5, s: 'hppdp', f([h, dst, src, size, pWritten]) {
        const p = this.handles.get(h)?.process;
        if (!p) return this.fail('WriteProcessMemory', [this.handleName(h), hexs(dst), hexs(src), size], 6);
        p.mem.load(dst, this.mem.bytes(src, size)); // lee de Nova y escribe en la aldea (el cargador ignora permisos)
        if (pWritten) this.mem.write(pWritten, this.bits / 8, size);
        return this.note('WriteProcessMemory', [`${hexs(h)} (${p.name})`, hexs(dst), hexs(src), size], 'TRUE') && 1;
    } },
    ReadProcessMemory: { n: 5, s: 'hppdp', f([h, src, dst, size, pRead]) {
        const p = this.handles.get(h)?.process;
        if (!p) return this.fail('ReadProcessMemory', [this.handleName(h), hexs(src), hexs(dst), size], 6);
        this.mem.load(dst, p.mem.bytes(src, size)); // lee de la aldea y escribe en Nova
        if (pRead) this.mem.write(pRead, this.bits / 8, size);
        return this.note('ReadProcessMemory', [`${hexs(h)} (${p.name})`, hexs(src), hexs(dst), size], 'TRUE') && 1;
    } },
    // VirtualQueryEx: recorrer las zonas de memoria de otro proceso (MEMORY_BASIC_INFORMATION, 48 bytes en 64 bits).
    VirtualQueryEx: { n: 4, s: 'hppd', f([h, addr, pInfo]) {
        const p = this.handles.get(h)?.process;
        if (!p) return this.fail('VirtualQueryEx', [this.handleName(h), hexs(addr)], 6);
        const r = p.mem.regionAt(addr);
        if (!r) return this.note('VirtualQueryEx', [`${hexs(h)} (${p.name})`, hexs(addr), hexs(pInfo), 48], 0) && 0; // el fin de la memoria: el recorrido corta
        const prot = r.mapped ? permToPage(r.perm) : 1; // PAGE_NOACCESS para un hueco libre
        this.mem.write(pInfo + 0, 8, BigInt(r.base)); // BaseAddress
        this.mem.write(pInfo + 8, 8, BigInt(r.base)); // AllocationBase
        this.mem.write(pInfo + 16, 4, prot); // AllocationProtect
        this.mem.write(pInfo + 24, 8, BigInt(r.size)); // RegionSize
        this.mem.write(pInfo + 32, 4, r.mapped ? 0x1000 : 0x10000); // State: MEM_COMMIT / MEM_FREE
        this.mem.write(pInfo + 36, 4, prot); // Protect
        this.mem.write(pInfo + 40, 4, r.mapped ? 0x1000000 : 0); // Type: MEM_IMAGE
        return this.note('VirtualQueryEx', [`${hexs(h)} (${p.name})`, hexs(addr), hexs(pInfo), 48], 48) && 48;
    } },
    // VirtualProtect(dir, bytes, prot, &viejo): cambia los permisos de una zona y anota los que tenía.
    VirtualProtect: { n: 4, s: 'ppdp', f([addr, size, prot, pOld]) {
        const before = this.mem.protect(addr, size, PAGE_PERM[prot] ?? PERM.R);
        if (pOld) this.mem.write(pOld, 4, permToPage(before)); // el permiso anterior es un DWORD (4 bytes)
        return this.note('VirtualProtect', [hexs(addr), size, pageName(prot), pOld ? hexs(pOld) : 'NULL'], 'TRUE') && 1;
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
        if (this.handles.get(h).std === undefined) this.handles.delete(h);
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
    lstrcpynA: { n: 3, s: 'ppi', r: 'p', f([dst, src, max]) {
        const s = new TextEncoder().encode(this.mem.cstring(src, 1 << 20)).subarray(0, Math.max(0, max - 1));
        for (let i = 0; i < s.length; i++) this.mem.write8(dst + i, s[i]);
        if (max > 0) this.mem.write8(dst + s.length, 0);
        return this.note('lstrcpynA', [hexs(dst), this.str(src), max], hexs(dst)) && dst;
    } },
    // ── KERNEL32: la foto de los módulos (el guardián del Gremio) ──
    // CreateToolhelp32Snapshot(flags, pid): una «foto» de los módulos cargados (pid 0 = este proceso).
    CreateToolhelp32Snapshot: { n: 2, s: 'dd', r: 'h', f([flags, pid]) {
        const names = this.modules.map((m) => m.name.replace(/\\/g, '/').split('/').pop()); // el .exe y las DLL propias, en orden de carga
        const h = this.nextHandle;
        this.nextHandle += 4;
        this.handles.set(h, { snapshot: names, pos: 0 });
        return this.note('CreateToolhelp32Snapshot', [hexs(flags), pid], hexs(h)) && h;
    } },
    Module32First: { n: 2, s: 'hp', f([h, pEntry]) { return moduleEntry(this, 'Module32First', h, pEntry, true); } },
    Module32Next: { n: 2, s: 'hp', f([h, pEntry]) { return moduleEntry(this, 'Module32Next', h, pEntry, false); } },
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
    lstrcmpiA: { n: 2, f([a, b]) {
        const x = this.mem.cstring(a, 1 << 20).toLowerCase();
        const y = this.mem.cstring(b, 1 << 20).toLowerCase();
        const r = x < y ? -1 : x > y ? 1 : 0;
        this.note('lstrcmpiA', [this.str(a), this.str(b)], r);
        return r;
    } },
    // ── USER32 (las ventanas, en user32.js) ──
    ...USER32,
    ...UI_GDI32,
    // ── SDL2 (sdl2.js) ──
    ...SDL2,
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
        let k = 2;
        const bytes = [...format(this, fmt, (kind) => arg(k++, kind)).slice(0, 1023), 0];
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

// ── MSVCRT.DLL: la biblioteca de C, con sus nombres propios ─────────────────────────────────────────────

const cdecl = (fn) => ({ ...fn, n: fn.n ?? (fn.s ?? '').length, cdecl: true });
const letters = (name, change) => cdecl({ s: 'p', r: 'p', leaf: true, f([p]) {
    for (let k = 0; this.mem.read8(p + k); k++) this.mem.write8(p + k, change(this.mem.read8(p + k)));
    this.note(name, [hexs(p)], this.str(p));
    return p;
} });
const MS_C = Object.fromEntries(Object.entries(C).filter(([n]) => MSVCRT.has(n)).map(([n, fn]) => [n, cdecl(fn)]));
Object.assign(MS_C, {
    _snprintf: cdecl(C.snprintf),
    _strdup: cdecl(C.strdup),
    _stricmp: cdecl(C.strcasecmp),
    _atoi64: cdecl(C.atoll),
    _strtoi64: cdecl(C.strtoll),
    _strlwr: letters('_strlwr', (c) => (c >= 65 && c <= 90 ? c + 32 : c)),
    _strupr: letters('_strupr', (c) => (c >= 97 && c <= 122 ? c - 32 : c)),
    _exit: cdecl({ s: 'i', f([code]) { this.note('_exit', [code], '(no vuelve)'); throw new Exit(code); } }),
    _errno: cdecl({ s: '', r: 'p', leaf: true, f() { return this.c.errnoAt; } }),
    _getpid: cdecl({ s: '', r: 'i', leaf: true, f() { return this.pid; } }),
    _isatty: cdecl({ s: 'i', r: 'i', f() { return this.terminal ? 1 : 0; } }),
    __iob_func: cdecl({ s: '', r: 'p', leaf: true, f() { return this.note('__iob_func', [], hexs(this.c.iob())) && this.c.iob(); } }),
    // __getmainargs(&argc, &argv, &envp, 0, &info): los argumentos, ya separados
    __getmainargs: cdecl({ s: 'pppip', r: 'i', f([pArgc, pArgv, pEnv]) {
        const list = [this.name, ...this.args];
        const w = this.bits / 8;
        const table = this.alloc(w * (list.length + 1));
        list.forEach((a, k) => this.poke(table + w * k, this.c.text(a)));
        this.poke(table + w * list.length, 0);
        const env = this.alloc(w);
        this.poke(env, 0);
        this.mem.write(pArgc, 4, list.length);
        this.poke(pArgv, table);
        this.poke(pEnv, env);
        return this.note('__getmainargs', [hexs(pArgc), hexs(pArgv), hexs(pEnv)], 0);
    } }),
});
