// El Linux de mentira de la Constelación (D139): carga un ELF como lo hace el kernel (segmentos en páginas,
// la pila con argc/argv, el brk) y atiende las llamadas al sistema de verdad, con sus números: int 0x80 en
// 32 bits y syscall en 64 (D139, fase 5). Cada llamada queda en la bitácora, como la muestra strace. Nada sale del navegador: los archivos
// viven en una carpeta de mentira, en memoria.

import { Memory, Memory64, Fault, PAGE, PERM } from './memory.js';
import { Cpu } from './cpu.js';
import { Cpu64 } from './cpu64.js';
import { Block, Exit, Native } from './calls.js';
import { CRuntime } from './libc.js';
import { readPipe, writePipe } from './processes.js';
import { loadDynamic } from './dynamic.js';

const STACK_TOP = { 32: 0xc0000000, 64: 0x7ffe00000000 };
const STACK_PAGES = 256; // 1 MB: más abajo es la falla de segmento por desbordar la pila
const KERNEL = '6.12.0-nova';
const E = { EPERM: 1, EBUSY: 16, ENODEV: 19, ENOENT: 2, EBADF: 9, EFAULT: 14, EEXIST: 17, EISDIR: 21, EINVAL: 22, ENOTTY: 25, ENOSYS: 38, ESPIPE: 29 };

export const SIGNAL_NUMBER = { SIGILL: 4, SIGTRAP: 5, SIGABRT: 6, SIGFPE: 8, SIGSEGV: 11, SIGPIPE: 13 };

/** Lee la cabecera de un ELF; null si no es un ELF que el kernel acepte (con el motivo). */
export function parseElf(bytes) {
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (bytes.length < 52 || bytes[0] !== 0x7f || bytes[1] !== 0x45 || bytes[2] !== 0x4c || bytes[3] !== 0x46) {
        return { error: 'format', detail: 'no empieza con 7F "ELF"' };
    }
    const bits = bytes[4] === 2 ? 64 : bytes[4] === 1 ? 32 : 0;
    if (!bits || bytes[5] !== 1) return { error: 'format', detail: 'clase o endianness desconocida' };
    const type = dv.getUint16(16, true);
    const machine = dv.getUint16(18, true);
    if (type !== 2 && type !== 3) return { error: 'format', detail: 'no es un ejecutable' };
    if ((bits === 32 && machine !== 3) || (bits === 64 && machine !== 62)) return { error: 'format', detail: 'no es para x86' };
    const u = (o, n) => (n === 8 ? Number(dv.getBigUint64(o, true)) : n === 4 ? dv.getUint32(o, true) : dv.getUint16(o, true));
    const w = bits === 64 ? 8 : 4;
    const entry = u(24, w);
    const phoff = u(bits === 64 ? 32 : 28, w);
    const phentsize = u(bits === 64 ? 54 : 42, 2);
    const phnum = u(bits === 64 ? 56 : 44, 2);
    const segments = [];
    for (let i = 0; i < phnum; i++) {
        const o = phoff + i * phentsize;
        if (o + (bits === 64 ? 56 : 32) > bytes.length) return { error: 'format', detail: 'la tabla de segmentos se sale del archivo' };
        const s = bits === 64
            ? { type: u(o, 4), flags: u(o + 4, 4), offset: u(o + 8, 8), vaddr: u(o + 16, 8), filesz: u(o + 32, 8), memsz: u(o + 40, 8) }
            : { type: u(o, 4), offset: u(o + 4, 4), vaddr: u(o + 8, 4), filesz: u(o + 16, 4), memsz: u(o + 20, 4), flags: u(o + 24, 4) };
        segments.push(s);
    }
    if (!segments.some((s) => s.type === 1)) return { error: 'format', detail: 'no tiene segmentos para cargar' };
    return { bits, type, entry, segments, phoff, phnum };
}

/** La carpeta de mentira: rutas → bytes. */
export class Folder {
    constructor(files = {}, cwd = '/home/nova') {
        this.cwd = cwd;
        this.files = new Map();
        for (const [name, data] of Object.entries(files)) this.put(name, data);
        this.loader = null; // (ruta) → Uint8Array | null: para las pruebas, archivos que se piden al leer
    }

    /** La ruta completa: las relativas parten de la carpeta actual. */
    norm(path) {
        path = path.replace(/\\/g, '/');
        if (!path.startsWith('/')) path = this.cwd + '/' + path;
        const parts = [];
        for (const p of path.split('/')) {
            if (p === '' || p === '.') continue;
            if (p === '..') parts.pop();
            else parts.push(p);
        }
        return '/' + parts.join('/');
    }

    put(name, data) {
        this.files.set(this.norm(name), typeof data === 'string' ? new TextEncoder().encode(data) : data);
    }

    get(name) {
        const key = this.norm(name);
        if (!this.files.has(key) && this.loader) {
            const data = this.loader(key);
            if (data) this.files.set(key, data);
        }
        return this.files.get(key) ?? null;
    }
}

export class LinuxProcess extends Native(class {}) {
    /**
     * @param {Uint8Array} image  el ejecutable ELF
     * @param {{ args?: string[], stdin?: string|Uint8Array, eof?: boolean, folder?: Folder, name?: string, now?: number, terminal?: boolean, keyboard?: boolean }} opts
     *   lines: printf muestra cada renglón cuando lo termina, como en la terminal (si no, junta todo, como con «> archivo»).
     *   keyboard: la entrada es un teclado (el tablero y las micro-misiones): read entrega de a un renglón, como una terminal.
     */
    constructor(image, opts = {}) {
        super();
        this.os = 'linux';
        this.bits = image[4] === 2 ? 64 : 32;
        this.initCalls();
        this.lines = opts.lines ?? false;
        this.env = opts.env ?? {};
        this.mem = this.bits === 64 ? new Memory64() : new Memory();
        this.cpu = this.bits === 64 ? new Cpu64(this.mem, this) : new Cpu(this.mem, this);
        this.folder = opts.folder ?? new Folder();
        this.output = []; // bytes de la salida (1 y 2 juntas, en orden: como 2>&1)
        this.chunks = []; // [fd, texto] para el tablero
        this.log = []; // la bitácora del sistema
        this.stdin = typeof opts.stdin === 'string' ? new TextEncoder().encode(opts.stdin) : (opts.stdin ?? new Uint8Array());
        this.inPos = 0;
        this.eof = opts.eof ?? true;
        this.now = opts.now ?? null;
        this.terminal = opts.terminal ?? false;
        this.keyboard = opts.keyboard ?? false;
        this.fds = opts.fds ?? new Map([[0, { std: 0 }], [1, { std: 1 }], [2, { std: 2 }]]);
        this.pid = 1234;
        this.paced = opts.paced ?? false; // el tablero: los relojes van con el de la PC
        this.exitCode = null;
        this.fault = null;
        this.dumpable = 1; // prctl(PR_SET_DUMPABLE, 0) lo pone en 0: nadie puede hacerle ptrace
        this.init = opts.init ?? false; // /init (fase 8): el primer proceso de un Linux recién arrancado, sin nada alrededor
        if (this.init) { this.pid = 1; this.mounts = new Map(); this.dirs = new Set(['/', '/dev', '/root']); }
        this.libcSlide = opts.aslr ?? 0; // ASLR: cada proceso carga la libc en otro lugar (el root, en 0)
        this.name = opts.name ?? 'programa';
        this.load(image, [opts.name ?? './programa', ...(opts.args ?? [])]);
    }

    load(image, argv) {
        const elf = parseElf(image);
        if (elf.error) throw Object.assign(new Error('exec-format'), { detail: elf.detail });
        this.elf = elf;
        const dynamic = elf.bits === 64 && elf.segments.some((s) => s.type === 2);
        if (this.init && dynamic) throw new Error('init-dynamic'); // pide ld-linux y la libc, que en el initramfs no están
        this.base = dynamic && elf.type === 3 ? 0x555555554000 : 0; // PIE: en la compu cambia cada vez (ASLR); acá, siempre acá
        const end = this.mapElf(image, elf, this.base);
        this.brkStart = this.brk = Math.ceil(end / PAGE) * PAGE;
        this.setupStack(argv, elf);
        if (dynamic) loadDynamic(this, image, elf);
    }

    /** Los segmentos de un ELF (el programa o una biblioteca) en sus páginas; devuelve dónde termina. */
    mapElf(image, elf, base) {
        let end = 0;
        for (const s of elf.segments) {
            if (s.type !== 1 || !s.memsz) continue;
            const vaddr = s.vaddr + base;
            const perm = (s.flags & 4 ? PERM.R : 0) | (s.flags & 2 ? PERM.W : 0) | (s.flags & 1 ? PERM.X : 0);
            const pageStart = vaddr - (vaddr % PAGE);
            const fileStart = s.offset - (vaddr - pageStart);
            if (fileStart < 0) throw Object.assign(new Error('exec-format'), { detail: 'segmento desalineado' });
            const memEnd = vaddr + s.memsz;
            this.mem.map(pageStart, memEnd - pageStart, perm);
            // Como el kernel: la página entera viene del archivo, salvo lo que es .bss (memsz > filesz).
            const fileEnd = s.memsz > s.filesz ? s.offset + s.filesz : Math.min(image.length, s.offset + s.filesz + ((PAGE - ((vaddr + s.filesz) % PAGE)) % PAGE));
            this.mem.load(pageStart, image.subarray(fileStart, Math.min(fileEnd, image.length)));
            end = Math.max(end, memEnd);
        }
        return end;
    }

    setupStack(argv, elf) {
        // La pila: los textos arriba, después auxv, envp, argv y argc (lo que el programa ve en [esp]).
        const top = STACK_TOP[this.bits];
        this.stackLow = top - STACK_PAGES * PAGE;
        this.mem.map(this.stackLow, STACK_PAGES * PAGE, PERM.R | PERM.W);
        let sp = top - 16;
        const enc = new TextEncoder();
        const pushTexts = (list) => {
            const ptrs = [];
            for (const a of [...list].reverse()) {
                const b = enc.encode(a + '\0');
                sp -= b.length;
                this.mem.load(sp, b);
                ptrs.unshift(sp);
            }
            return ptrs;
        };
        const envp = pushTexts(Object.entries(this.env).map(([k, v]) => `${k}=${v}`));
        const ptrs = pushTexts(argv);
        sp -= sp % 16;
        const words = [argv.length, ...ptrs, 0, ...envp, 0, 6, PAGE, 9, elf.entry + this.base, 0, 0];
        const w = this.bits / 8;
        sp -= words.length * w;
        sp -= sp % 16;
        words.forEach((v, i) => this.mem.write(sp + i * w, w, w === 8 ? BigInt(v) : v));
        if (w === 8) this.cpu.q[4] = BigInt(sp);
        else this.cpu.r[4] = sp >>> 0;
        this.cpu.eip = elf.entry + this.base;
        this.cpu.eflags = 0x202;
    }

    // ── Ejecutar ─────────────────────────────────────────────────────────────────────────────────────────

    /**
     * Ejecuta hasta `limit` órdenes.
     * @returns {'running'|'exit'|'fault'|'input'}
     */
    runSelf(limit = 100_000) {
        if (this.exitCode !== null) return this.fault ? 'fault' : 'exit';
        const cpu = this.cpu;
        cpu.tickLimit = cpu.ticks + limit;
        for (;;) {
            try {
                if (this.snapAt === undefined) while (cpu.ticks < cpu.tickLimit) cpu.step();
                else {
                    while (cpu.ticks < cpu.tickLimit) {
                        // D139: como en el Gólem, al llegar a «fin:» se guarda cómo quedaron registros y banderas.
                        if (cpu.eip === this.snapAt && !this.snapshot) this.snapshot = cpu.saved();
                        cpu.step();
                    }
                }
                return 'running';
            } catch (e) {
                const thunk = e instanceof Fault && e.kind === 'exec-nx' ? this.thunks.get(e.addr) : null;
                if (!thunk) return this.stop(e);
                try {
                    this.callNative(thunk);
                } catch (inner) {
                    if (inner instanceof Block) {
                        cpu.eip = e.addr;
                        cpu.ticks--;
                        return inner.kind;
                    }
                    return this.stop(inner);
                }
                if (cpu.ticks >= cpu.tickLimit) return 'running';
            }
        }
    }

    stop(e) {
        const cpu = this.cpu;
        if (this.init && (e instanceof Exit || e instanceof Fault)) return this.panic(e);
        if (e instanceof Exit) {
            this.exitCode = e.code & 0xff;
            return 'exit';
        }
        if (e instanceof Block) {
            cpu.eip = cpu.start;
            cpu.ticks--;
            return e.kind;
        }
        if (e.message === 'symbol-lookup') {
            this.writeFd(2, new TextEncoder().encode(`${this.name}: ${e.detail}\n`));
            this.exitCode = 127;
            return 'exit';
        }
        if (e instanceof Fault) {
            this.fault = e;
            e.bits = this.bits;
            this.signal = SIGNAL_NUMBER[e.signal];
            this.exitCode = 128 + this.signal;
            return 'fault';
        }
        throw e;
    }

    /** /init terminó: si apagó la máquina, bien; si se murió, el kernel no puede seguir. */
    panic(e) {
        if (e.off) {
            this.exitCode = 0;
            return 'exit';
        }
        const died = e instanceof Fault;
        const code = died ? SIGNAL_NUMBER[e.signal] ?? 11 : (e.code & 0xff) << 8;
        this.fault = Object.assign(new Fault('SIGKILL', 'panic', this.cpu.start, `0x${code.toString(16).padStart(8, '0')}`), { bits: this.bits, code: e.code, cause: died ? Object.assign(e, { bits: this.bits }) : null });
        this.exitCode = died ? 128 + code : e.code & 0xff;
        return 'fault';
    }

    // ── Lo que usa la biblioteca de C (libc.js) ──────────────────────────────────────────────────────────

    /** Enciende la biblioteca de C, con sus datos en esa página. */
    startC(data) {
        this.c = new CRuntime(this, { data });
    }

    stdioId(k) {
        return k;
    }

    stdoutMode() {
        if (this.fds.get(1)?.std === undefined) return 'full'; // a una tubería o a un archivo: junta todo
        return this.terminal || this.lines ? 'line' : 'full';
    }

    cstr(ptr) {
        if (!ptr) return 'NULL';
        try {
            return quote(this.mem.bytes(ptr, Math.max(0, this.mem.cstringLength(ptr, 200))));
        } catch {
            return hexs(ptr);
        }
    }

    /** Memoria nueva (malloc): se le pide al sistema con brk, como hace la de verdad. */
    alloc(size) {
        this.heap ??= this.brk;
        const at = Math.ceil(this.heap / 16) * 16;
        const end = at + size;
        if (end > this.brk) {
            const top = this.brk + Math.max(0x21000, Math.ceil((end - this.brk) / PAGE) * PAGE);
            this.mem.map(this.brk, top - this.brk, PERM.R | PERM.W);
            this.brk = top;
        }
        this.heap = end;
        return at;
    }

    ioOpen(path, m) {
        return this.openPath(path, (m.read && m.write ? 2 : m.write ? 1 : 0) | (m.create ? 0x40 : 0) | (m.trunc ? 0x200 : 0) | (m.append ? 0x400 : 0));
    }

    ioRead(fd, count) {
        const data = this.readFd(fd, count);
        return typeof data === 'number' ? null : data;
    }

    ioWrite(fd, data) {
        this.writeFd(fd, data);
    }

    ioClose(fd) {
        this.closeFd(fd);
    }

    /** Una orden (para el paso a paso). */
    step() {
        return this.run(1);
    }

    feed(text) {
        const add = typeof text === 'string' ? new TextEncoder().encode(text) : text;
        const rest = this.stdin.subarray(this.inPos);
        const all = new Uint8Array(rest.length + add.length);
        all.set(rest);
        all.set(add, rest.length);
        this.stdin = all;
        this.inPos = 0;
    }

    get text() {
        return new TextDecoder().decode(new Uint8Array(this.output));
    }

    // ── El sistema ───────────────────────────────────────────────────────────────────────────────────────

    interrupt(cpu, n) {
        if (n !== 0x80) throw new Fault('SIGSEGV', 'interrupt', cpu.start, `int ${n}`);
        // En 64 bits la puerta vieja sigue abierta, pero mira solo las mitades de abajo de los registros.
        const get = (n) => cpu.get(n, 4);
        const ret = this.call32(get(0), [get(3), get(1), get(2), get(6), get(7), get(5)]);
        if (this.bits === 64) cpu.q[0] = BigInt.asUintN(64, BigInt(ret));
        else cpu.r[0] = ret >>> 0;
    }

    /** syscall (64 bits): el número en RAX; los datos en RDI, RSI, RDX, R10, R8 y R9. La CPU pisa RCX y R11. */
    syscall(cpu) {
        const q = cpu.q;
        const nr = cpu.get(0, 4);
        const a = [7, 6, 2, 10, 8, 9].map((n) => ({ d: cpu.get(n, 4), p: Number(q[n]) }));
        q[1] = BigInt(cpu.eip);
        q[11] = BigInt(cpu.eflags);
        q[0] = BigInt.asUintN(64, BigInt(this.call64(nr, a)));
    }

    call64(nr, a) {
        const s = (v) => v | 0;
        const long = (v) => (v > 2 ** 63 ? v - 2 ** 64 : v);
        switch (nr) {
            case 0: return this.sysRead(a[0].d, a[1].p, a[2].p);
            case 1: return this.sysWrite(a[0].d, a[1].p, a[2].p);
            case 2: return this.sysOpen(a[0].p, a[1].d);
            case 3: return this.sysClose(a[0].d);
            case 8: return this.sysSeek(a[0].d, long(a[1].p), a[2].d);
            case 12: return this.sysBrk(a[0].p);
            case 16: return this.sysIoctl(a[0].d, a[1].d, a[2].p);
            case 35: return this.note('nanosleep', [hexs(a[0].p), a[1].p ? hexs(a[1].p) : 'NULL'], 0);
            case 39: return this.note('getpid', [], this.pid);
            case 34: this.note('pause', [], null); throw Object.assign(new Exit(0), { off: true }); // se queda así: vivo y quieto
            case 63: return this.sysUname(a[0].p);
            case 83: return this.sysMkdir(a[0].p, a[1].d);
            case 102: case 104: return this.note(nr === 102 ? 'getuid' : 'getgid', [], this.init ? 0 : 1000);
            case 110: return this.note('getppid', [], this.init ? 0 : 1000);
            case 165: return this.sysMount(a[0].p, a[1].p, a[2].p);
            case 169: return this.sysReboot(a[0].d, a[1].d, a[2].d);
            case 60: case 231: this.note(nr === 60 ? 'exit' : 'exit_group', [s(a[0].d)], null); throw new Exit(a[0].d);
            case 85: return this.sysOpen(a[0].p, 0x241);
            case 201: {
                const t = this.time();
                if (a[0].p) {
                    try { this.mem.write(a[0].p, 8, BigInt(t)); } catch { return this.note('time', [hexs(a[0].p)], -E.EFAULT); }
                }
                return this.note('time', [a[0].p ? hexs(a[0].p) : 'NULL'], t);
            }
        }
        return this.note(`syscall_${nr}`, a.slice(0, 3).map((x) => x.p), -E.ENOSYS);
    }

    // ── Lo que hace /init (fase 8): carpetas, montar /proc y apagar ──

    pathOf(p) {
        try { return this.folder.norm(this.mem.cstring(p)); } catch { return null; }
    }

    sysMkdir(p, mode) {
        const path = this.pathOf(p);
        if (path === null) return this.note('mkdir', [hexs(p)], -E.EFAULT);
        const dirs = (this.dirs ??= new Set(['/', this.folder.cwd]));
        const parent = path.slice(0, path.lastIndexOf('/')) || '/';
        const ret = dirs.has(path) ? -E.EEXIST : !dirs.has(parent) ? -E.ENOENT : 0;
        if (!ret) dirs.add(path);
        return this.note('mkdir', [JSON.stringify(path), `0${mode.toString(8)}`], ret);
    }

    sysMount(source, target, type) {
        const [path, kind] = [this.pathOf(target), type ? this.mem.cstring(type) : ''];
        const ret = !this.init ? -E.EPERM : path === null ? -E.EFAULT : !this.dirs.has(path) ? -E.ENOENT : !['proc', 'sysfs', 'devtmpfs', 'tmpfs'].includes(kind) ? -E.ENODEV : this.mounts.get(path) === kind && kind !== 'tmpfs' ? -E.EBUSY : 0;
        if (!ret) this.mounts.set(path, kind);
        return this.note('mount', [source ? JSON.stringify(this.mem.cstring(source)) : 'NULL', JSON.stringify(path), JSON.stringify(kind)], ret);
    }

    sysReboot(magic1, magic2, cmd) {
        const args = [hexs(magic1), hexs(magic2), hexs(cmd)];
        if (!this.init) return this.note('reboot', args, -E.EPERM); // un proceso común no puede
        const what = { 0x4321fedc: 'POWER_OFF', 0x01234567: 'RESTART', 0xcdef0123: 'HALT' }[cmd];
        if (magic1 !== 0xfee1dead || ![0x28121969, 0x05121996, 0x16041998, 0x20112000].includes(magic2) || !what) return this.note('reboot', args, -E.EINVAL);
        this.note('reboot', [args[0], args[1], what], null);
        throw Object.assign(new Exit(0), { off: true });
    }

    sysUname(p) {
        const fields = ['Linux', this.init ? '(none)' : 'constelacion', KERNEL, '#1 SMP', 'x86_64', '(none)'];
        try {
            fields.forEach((t, k) => { for (let i = 0; i < 65; i++) this.mem.write8(p + 65 * k + i, i < t.length ? t.charCodeAt(i) : 0); });
        } catch {
            return this.note('uname', [hexs(p)], -E.EFAULT);
        }
        return this.note('uname', [`{sysname="Linux", release="${KERNEL}", …}`], 0);
    }

    /** Los archivos que inventa el kernel en /proc, si está montado; null si ese camino no es de ahí. */
    procText(path) {
        const root = [...(this.mounts ?? [])].find(([p, kind]) => kind === 'proc' && path.startsWith(`${p}/`))?.[0];
        if (!root) return null;
        const seconds = 1.23;
        return {
            version: `Linux version ${KERNEL} (nova@constelacion) (gcc 13.3.0) #1 SMP\n`,
            meminfo: 'MemTotal:         110592 kB\nMemFree:           98304 kB\nMemAvailable:      96256 kB\nBuffers:               0 kB\nCached:             1024 kB\n',
            uptime: `${seconds} ${seconds}\n`,
            cmdline: 'console=ttyS0 quiet\n',
            cpuinfo: 'processor\t: 0\nvendor_id\t: GenuineIntel\nmodel name\t: CPU de Nova\n',
            filesystems: 'nodev\tproc\nnodev\tsysfs\nnodev\ttmpfs\n',
        }[path.slice(root.length + 1)] ?? null;
    }

    note(name, args, ret) {
        if (this.log.length < 5000) this.log.push({ name, args, ret, at: this.cpu.start, ...(this.ppid ? { pid: this.pid } : {}) });
        return ret;
    }

    call32(nr, a) {
        const s = (v) => (v | 0); // con signo
        switch (nr) {
            case 1: case 252: this.note(nr === 1 ? 'exit' : 'exit_group', [s(a[0])], null); throw new Exit(a[0]);
            case 3: return this.sysRead(a[0], a[1], a[2]);
            case 4: return this.sysWrite(a[0], a[1], a[2]);
            case 5: return this.sysOpen(a[0], a[1]);
            case 6: return this.sysClose(a[0]);
            case 8: return this.sysOpen(a[0], 0x241);
            case 13: {
                const t = this.time();
                if (a[0]) {
                    try { this.mem.write(a[0], 4, t); } catch { return this.note('time', [a[0]], -E.EFAULT); }
                }
                return this.note('time', [a[0] ? hexs(a[0]) : 'NULL'], t);
            }
            case 19: return this.sysSeek(a[0], s(a[1]), a[2]);
            case 20: return this.note('getpid', [], this.pid);
            case 45: return this.sysBrk(a[0]);
            case 54: return this.sysIoctl(a[0], a[1], a[2]);
            case 162: return this.note('nanosleep', [hexs(a[0]), a[1] ? hexs(a[1]) : 'NULL'], 0);
        }
        return this.note(`syscall_${nr}`, a.slice(0, 3), -E.ENOSYS);
    }

    time() {
        return Math.floor((this.now ?? Date.now()) / 1000);
    }

    /** Lee de un descriptor: los bytes, o el error en negativo. */
    readFd(fd, count) {
        const f = this.fds.get(fd);
        if (!f) return -E.EBADF;
        if (f.proc) { // /proc/PID/maps: un bufer de solo lectura ya armado
            const data = f.data.subarray(f.pos, f.pos + count);
            f.pos += data.length;
            return data;
        }
        if (f.std === 0) {
            const left = this.stdin.length - this.inPos;
            if (left === 0 && !this.eof && count > 0) { this.blockedInRead = true; throw new Block(); }
            // Un teclado entrega de a un renglón (hasta el Enter incluido), como una terminal de verdad.
            const nl = this.keyboard ? this.stdin.subarray(this.inPos).indexOf(10) : -1;
            if (this.keyboard && nl < 0 && !this.eof && count > 0) { this.blockedInRead = true; throw new Block(); }
            const data = this.stdin.subarray(this.inPos, this.inPos + Math.min(nl < 0 ? left : nl + 1, count));
            this.inPos += data.length;
            this.blockedInRead = false;
            return data;
        }
        if (f.pipe && f.read) {
            this.blockedInRead = true; // si readPipe se bloquea (lanza Block), queda marcado como «adentro de read»
            const data = readPipe(this, f, count);
            this.blockedInRead = false;
            return data;
        }
        if (!f.file || !f.read) return -E.EBADF;
        const bytes = this.folder.get(f.path) ?? new Uint8Array();
        const data = bytes.subarray(f.pos, f.pos + count);
        f.pos += data.length;
        return data;
    }

    sysRead(fd, buf, count) {
        const data = this.readFd(fd, count);
        if (typeof data === 'number') return this.note('read', [fd, hexs(buf), count], data);
        try {
            for (let i = 0; i < data.length; i++) this.mem.write8(this.bits === 64 ? buf + i : (buf + i) >>> 0, data[i]);
        } catch {
            return this.note('read', [fd, hexs(buf), count], -E.EFAULT);
        }
        return this.note('read', [fd, quote(data), count], data.length);
    }

    /** Escribe en un descriptor: cuántos bytes, o el error en negativo. */
    writeFd(fd, data) {
        const f = this.fds.get(fd);
        if (!f) return -E.EBADF;
        // En una terminal, el 0 también es la pantalla (es el mismo aparato, abierto para leer y escribir).
        if (f.std === 1 || f.std === 2 || (f.std === 0 && this.terminal)) {
            for (const b of data) this.output.push(b);
            this.chunks.push([f.std, data]);
            return data.length;
        }
        if (f.pipe && f.write) {
            if (writePipe(this, f, data)) return data.length;
            throw new Fault('SIGPIPE', 'pipe'); // nadie lee: Linux termina el programa
        }
        if (!f.file || !f.write) return -E.EBADF;
        const old = this.folder.get(f.path) ?? new Uint8Array();
        const pos = f.append ? old.length : f.pos;
        const next = new Uint8Array(Math.max(old.length, pos + data.length));
        next.set(old);
        next.set(data, pos);
        this.folder.put(f.path, next);
        f.pos = pos + data.length;
        return data.length;
    }

    sysWrite(fd, buf, count) {
        if (!this.fds.has(fd)) return this.note('write', [fd, hexs(buf), count], -E.EBADF);
        let data;
        try {
            data = this.mem.bytes(buf, count);
        } catch {
            return this.note('write', [fd, hexs(buf), count], -E.EFAULT);
        }
        return this.note('write', [fd, quote(data), count], this.writeFd(fd, data));
    }

    /** El proceso de la familia con ese número (o este mismo, con 'self'). */
    procByPid(id) {
        if (id === 'self' || Number(id) === this.pid) return this;
        return (this.family?.members ?? [this]).find((m) => m.pid === Number(id)) ?? null;
    }

    /** /proc/PID/maps o /proc/PID/mem: el mapa de memoria de un proceso, o su memoria como un archivo. */
    procFile(path, flags) {
        const m = /^\/proc\/(self|\d+)\/(maps|mem)$/.exec(path);
        if (!m) return null;
        const target = this.procByPid(m[1]);
        if (!target) return -E.ENOENT;
        let fd = 3;
        while (this.fds.has(fd)) fd++;
        if (m[2] === 'maps') this.fds.set(fd, { proc: true, data: new TextEncoder().encode(procMaps(target)), pos: 0, read: true, path });
        else this.fds.set(fd, { procmem: true, target, read: true, write: (flags & 3) !== 0, path }); // la memoria del otro
        return fd;
    }

    openPath(path, flags) {
        const text = this.procText(this.folder.norm(path));
        if (text !== null) {
            let fd = 3;
            while (this.fds.has(fd)) fd++;
            this.fds.set(fd, { proc: true, data: new TextEncoder().encode(text), pos: 0, read: true, path });
            return fd;
        }
        const proc = this.procFile(path, flags);
        if (proc !== null) return proc;
        const acc = flags & 3;
        const exists = this.folder.get(path) !== null;
        if (!exists && !(flags & 0x40)) return -E.ENOENT;
        if (exists && flags & 0x40 && flags & 0x80) return -E.EEXIST;
        if (!exists || flags & 0x200) this.folder.put(path, new Uint8Array());
        let fd = 3;
        while (this.fds.has(fd)) fd++;
        this.fds.set(fd, { file: true, path, pos: 0, read: acc !== 1, write: acc !== 0, append: !!(flags & 0x400) });
        return fd;
    }

    sysOpen(pathPtr, flags) {
        let path;
        try {
            path = this.mem.cstring(pathPtr);
        } catch {
            return this.note('open', [hexs(pathPtr), flags], -E.EFAULT);
        }
        return this.note('open', [JSON.stringify(path), openFlags(flags)], this.openPath(path, flags));
    }

    closeFd(fd) {
        if (!this.fds.has(fd)) return -E.EBADF;
        this.fds.delete(fd);
        return 0;
    }

    sysClose(fd) {
        return this.note('close', [fd], this.closeFd(fd));
    }

    sysSeek(fd, offset, whence) {
        const f = this.fds.get(fd);
        if (!f) return this.note('lseek', [fd, offset, whence], -E.EBADF);
        if (!f.file) return this.note('lseek', [fd, offset, whence], -E.ESPIPE);
        const size = (this.folder.get(f.path) ?? new Uint8Array()).length;
        const base = whence === 0 ? 0 : whence === 1 ? f.pos : whence === 2 ? size : null;
        if (base === null || base + offset < 0) return this.note('lseek', [fd, offset, whence], -E.EINVAL);
        f.pos = base + offset;
        return this.note('lseek', [fd, offset, ['SEEK_SET', 'SEEK_CUR', 'SEEK_END'][whence]], f.pos);
    }

    sysBrk(addr) {
        if (addr > this.brk && addr < Math.min(this.stackLow - 0x100000, this.brkStart + 0x10000000)) {
            this.mem.map(this.brk, addr - this.brk, PERM.R | PERM.W);
            this.brk = addr;
        } else if (addr >= this.brkStart && addr <= this.brk) {
            this.brk = addr;
        }
        return this.note('brk', [addr ? hexs(addr) : 'NULL'], this.brk);
    }

    sysIoctl(fd, req, arg) {
        const f = this.fds.get(fd);
        if (!f) return this.note('ioctl', [fd, hexs(req), hexs(arg)], -E.EBADF);
        // TCGETS: «¿es una terminal?». En las pruebas la salida va a un archivo, como en verificar.sh.
        if (req === 0x5401 && f.std !== undefined && this.terminal) return this.note('ioctl', [fd, 'TCGETS', hexs(arg)], 0);
        return this.note('ioctl', [fd, req === 0x5401 ? 'TCGETS' : hexs(req), hexs(arg)], -E.ENOTTY);
    }
}

/** El mapa de memoria de un proceso, como lo arma el núcleo en /proc/PID/maps: un renglón por zona
 *  («comienzo-final permisos offset dispositivo inodo  ruta»), con las direcciones en hexadecimal. */
function procMaps(proc) {
    const mem = proc.mem;
    const modules = proc.loader?.modules ?? [];
    const pathOf = (m) => (m === modules[0] && !m.path.startsWith('/') ? proc.folder.norm(m.path) : m.path);
    const label = (addr) => {
        for (const m of modules) if (addr >= m.base && addr < m.end) return pathOf(m);
        if (proc.brkStart !== undefined && addr >= proc.brkStart && addr < proc.brk) return '[heap]';
        if (addr >= proc.stackLow && addr < STACK_TOP[proc.bits]) return '[stack]';
        return '';
    };
    const pages = [...mem.pages.keys()].sort((a, b) => a - b);
    const lines = [];
    for (let i = 0; i < pages.length; ) {
        const start = pages[i];
        const perm = mem.perms.get(start) ?? 0;
        const name = label(start * PAGE);
        let j = i;
        while (j < pages.length && pages[j] === start + (j - i) && (mem.perms.get(pages[j]) ?? 0) === perm && label(pages[j] * PAGE) === name) j++;
        const p = (perm & PERM.R ? 'r' : '-') + (perm & PERM.W ? 'w' : '-') + (perm & PERM.X ? 'x' : '-') + 'p';
        let line = `${(start * PAGE).toString(16)}-${(pages[j - 1] + 1) * PAGE === 0 ? '0' : ((pages[j - 1] + 1) * PAGE).toString(16)} ${p} 00000000 08:02 ${name.startsWith('/') ? 1234 : 0}`;
        if (name) line += `  ${name}`;
        lines.push(line);
        i = j;
    }
    return lines.join('\n') + '\n';
}

export function hexs(v) {
    return '0x' + (v < 0 ? v >>> 0 : v).toString(16);
}

export function quote(bytes) {
    const max = 32;
    let s = '';
    for (const b of bytes.subarray(0, max)) {
        if (b === 10) s += '\\n';
        else if (b === 9) s += '\\t';
        else if (b === 34) s += '\\"';
        else if (b < 32 || b > 126) s += '\\x' + b.toString(16).padStart(2, '0');
        else s += String.fromCharCode(b);
    }
    return `"${s}"${bytes.length > max ? '...' : ''}`;
}

function openFlags(f) {
    const out = [['O_RDONLY', 'O_WRONLY', 'O_RDWR'][f & 3] ?? 'O_RDONLY'];
    if (f & 0x40) out.push('O_CREAT');
    if (f & 0x80) out.push('O_EXCL');
    if (f & 0x200) out.push('O_TRUNC');
    if (f & 0x400) out.push('O_APPEND');
    return out.join('|');
}
