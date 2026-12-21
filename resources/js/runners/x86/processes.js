// Los procesos de mentira (D139, fase 6): un programa que lanza a otro. La familia comparte la consola y la carpeta, y
// corre por turnos: cuando uno se queda esperando (a un hijo, o a que llegue algo por una tubería), les toca a los demás.
// Si todos esperan, nadie lo va a despertar: es el abrazo mortal de verdad ('deadlock').

import { Block } from './calls.js';

const TURN = 200_000; // órdenes de cada turno

export class Family {
    constructor(first) {
        this.members = [first];
        this.nextPid = first.pid + 1;
    }

    add(proc, parent) {
        proc.family = this;
        proc.pid = this.nextPid++;
        proc.ppid = parent.pid;
        proc.kids = new Map();
        (parent.kids ??= new Map()).set(proc.pid, proc);
        this.members.push(proc);
        return proc;
    }

    /** El primero ya corrió su turno: si espera (o terminó), les toca a los demás. */
    turn(first, status) {
        if (status !== 'wait' && status !== 'exit') return status;
        let idle = true;
        for (const m of this.members) {
            if (m === first || m.exitCode !== null || m.stopped) continue; // congelado por ptrace: no corre solo
            const { cpu } = m;
            const ticks = cpu.ticks;
            const s = m.runSelf(TURN);
            if (s === 'input' || s === 'window' || s === 'dialog') return s;
            if (m.cpu !== cpu || cpu.ticks !== ticks || m.exitCode !== null) idle = false;
        }
        if (!idle) return 'running';
        return status === 'wait' ? 'deadlock' : status;
    }
}

const familyOf = (proc) => (proc.family ??= new Family(proc));

/** La consola es una sola: lo que escribe un hijo sale en la misma pantalla y lee del mismo teclado. */
function shareConsole(child, parent) {
    for (const k of ['output', 'chunks', 'log', 'folder', 'env']) child[k] = parent[k];
    for (const k of ['stdin', 'inPos', 'eof']) {
        Object.defineProperty(child, k, { configurable: true, enumerable: true, get: () => parent[k], set: (v) => { parent[k] = v; } });
    }
    for (const k of ['now', 'terminal', 'lines', 'keyboard', 'paced']) child[k] = parent[k];
    delete child.snapAt;
    delete child.snapshot;
    return child;
}

/** Espera: el que llama se duerme y, cuando le vuelve a tocar, prueba otra vez. */
export function wait(proc, why) {
    proc.waitingFor = why;
    familyOf(proc);
    throw new Block('wait');
}

/** Qué está esperando el programa trabado, para explicarlo. */
export const deadlockReason = (proc) => proc.waitingFor ?? null;

// ── Las tuberías ─────────────────────────────────────────────────────────────────────────────────────────

/** Las puntas abiertas de un proceso: los descriptores de Linux o las manijas de Windows. */
const ends = (proc) => [...(proc.fds ?? proc.handles).values()];
const open = (proc, pipe, side) => (proc.family?.members ?? [proc]).some((m) => m.exitCode === null && ends(m).some((f) => f.pipe === pipe && f[side]));

export const newPipe = () => {
    const pipe = { bytes: [] };
    return [{ pipe, read: true }, { pipe, write: true }];
};

/** Lee de una tubería: los bytes que haya; vacío si del otro lado ya no hay nadie; si puede llegar más, espera. */
export function readPipe(proc, f, count) {
    const { bytes } = f.pipe;
    if (!bytes.length && count > 0 && open(proc, f.pipe, 'write')) wait(proc, { kind: 'pipe', own: ends(proc).some((e) => e.pipe === f.pipe && e.write) });
    return Uint8Array.from(bytes.splice(0, count));
}

/** Escribe; false si ya nadie puede leer. */
export function writePipe(proc, f, data) {
    if (!open(proc, f.pipe, 'read')) return false;
    for (const b of data) f.pipe.bytes.push(b);
    return true;
}

// ── fork: una copia entera ───────────────────────────────────────────────────────────────────────────────

function copyMemory(mem) {
    const m = Object.assign(Object.create(Object.getPrototypeOf(mem)), mem);
    m.pages = new Map([...mem.pages].map(([n, p]) => [n, p.slice()]));
    m.perms = new Map(mem.perms);
    m.lastN = -1;
    m.lastP = null;
    m.watch = null;
    return m;
}

/** fork(): otro proceso igual a este, parado en el mismo lugar. Al hijo, fork le devuelve 0. */
export function fork(proc, frame, mainFrame) {
    const family = familyOf(proc);
    if (family.members.length >= 64) return null; // como el límite de procesos de una cuenta (una bomba de forks)
    const child = Object.assign(Object.create(Object.getPrototypeOf(proc)), proc);
    shareConsole(child, proc);
    child.mem = copyMemory(proc.mem);
    const cpu = (child.cpu = Object.assign(Object.create(Object.getPrototypeOf(proc.cpu)), proc.cpu, { mem: child.mem, system: child }));
    if (proc.cpu.q) {
        cpu.q = proc.cpu.q.slice();
        cpu.lo = new Uint32Array(cpu.q.buffer);
        cpu.initSimd(proc.cpu);
    } else cpu.r = proc.cpu.r.slice();
    child.fds = new Map(proc.fds);
    if (proc.c) {
        const c = (child.c = Object.assign(Object.create(Object.getPrototypeOf(proc.c)), proc.c, { proc: child }));
        c.files = new Map([...proc.c.files].map(([k, f]) => [k, { ...f, in: [...f.in], out: [...f.out] }])); // con lo que printf tenía guardado
        c.blocks = new Map(proc.c.blocks);
        if (c.table) c.table = [...c.table];
    }
    if (proc.loader) child.loader = Object.assign(Object.create(Object.getPrototypeOf(proc.loader)), proc.loader, { proc: child, modules: [...proc.loader.modules] });
    // Lo que esperaba que volviera main (el arranque de la libc) vale para los dos.
    child.callbacks = proc.callbacks.map((c) => (c.frame.name === '__libc_start_main' ? { gen: mainFrame(child), frame: c.frame } : c));
    family.add(child, proc);
    child.finish(frame, 0);
    return child;
}

/** El deslizamiento ASLR de un proceso lanzado: distinto del root (0) y acotado para no pisar otras bibliotecas. */
const execSlide = (pid) => 0x40000 * (((pid - 1234) % 6) + 1);

/** execv(): el mismo proceso (su número, sus descriptores) pasa a correr otro programa. */
export function exec(proc, image, argv) {
    const keep = { fds: proc.fds, pid: proc.pid, ppid: proc.ppid, kids: proc.kids, family: proc.family, log: proc.log };
    const next = new proc.constructor(image, { name: argv[0] ?? '', args: argv.slice(1), folder: proc.folder, env: proc.env, lines: proc.lines, terminal: proc.terminal, keyboard: proc.keyboard, now: proc.now, fds: proc.fds, aslr: execSlide(proc.pid) });
    for (const k of ['mem', 'cpu', 'c', 'loader', 'elf', 'base', 'brk', 'brkStart', 'heap', 'stackLow', 'thunks', 'callbacks', 'callbackReturn', 'name', 'bits', 'x11', 'sdl']) proc[k] = next[k];
    proc.cpu.system = proc;
    if (proc.loader) proc.loader.proc = proc;
    if (proc.c) proc.c.proc = proc;
    Object.assign(proc, keep);
    throw new Block('running'); // sigue en la primera orden del programa nuevo
}

/** waitpid(): el hijo que terminó (y se lo da por enterado), 0 si ninguno todavía, null si no tiene ese hijo. */
export function reap(proc, pid) {
    const kids = [...(proc.kids ?? new Map()).values()].filter((k) => pid <= 0 || k.pid === pid);
    if (!kids.length) return null;
    const done = kids.find((k) => k.exitCode !== null);
    if (!done) return 0;
    proc.kids.delete(done.pid);
    return done;
}

/** El estado que deja waitpid: la señal en los 7 bits de abajo, o el código de salida en el segundo byte. */
export const waitStatus = (child) => (child.signal ? child.signal : (child.exitCode & 0xff) << 8);

// ── CreateProcessA ───────────────────────────────────────────────────────────────────────────────────────

/** Corta una línea de comandos en palabras, como la biblioteca de C (las comillas juntan). */
export function splitCommand(text) {
    return [...text.matchAll(/(?:[^\s"]+|"[^"]*"?)+/g)].map((m) => m[0].replace(/"/g, ''));
}

export function spawn(proc, image, { name, command, handles }) {
    const family = familyOf(proc);
    if (family.members.length >= 64) return null;
    const child = new proc.constructor(image, { name, args: splitCommand(command).slice(1), folder: proc.folder, env: proc.env, lines: proc.lines, terminal: proc.terminal, keyboard: proc.keyboard, now: proc.now, handles, log: proc.log });
    shareConsole(child, proc);
    child.command = command;
    child.nextHandle = Math.max(proc.nextHandle, ...[...handles.keys()].map((h) => h + 4));
    return family.add(child, proc);
}

/** TerminateProcess o una señal: termina sin que el programa se entere. */
export function finishProcess(proc, code, signal = null) {
    proc.exitCode = code;
    proc.signal = signal;
}


