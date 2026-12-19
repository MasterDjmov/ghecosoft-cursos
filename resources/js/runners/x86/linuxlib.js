// Las funciones de la libc que son de Linux y no de C (D139, fase 6): el arranque, las bibliotecas mientras el programa
// corre (dlopen, dlsym) y las que envuelven una llamada al sistema.

import { Exit } from './calls.js';
import { PERM } from './memory.js';
import { C, ERRNO } from './libc.js';
import { openLibrary } from './dynamic.js';
import { exec, finishProcess, fork, newPipe, reap, waitStatus, wait } from './processes.js';
import { pollX } from './xlib.js';

const hex = (v) => `0x${v.toString(16)}`;

/** Una función que es una llamada al sistema: si el sistema devuelve un error, queda en errno y la función da -1. */
const wrap = (s, r, f) => ({ s, r, f(args) {
    const v = f.call(this, ...args);
    if (v >= 0) return v;
    this.c.setErrno(-v);
    return -1;
} });

/** Cuando main vuelve: exit con lo que devolvió. */
const afterMain = (proc, code) => C.exit.f.call(proc, [Number(BigInt.asIntN(32, code))]);

/** execv y execvp: los argumentos son una tabla de textos que termina en 0. */
const execWith = (name) => ({ s: 'pp', r: 'i', f([pPath, pArgv]) {
    const path = this.mem.cstring(pPath);
    const argv = [];
    for (let k = 0; pArgv && argv.length < 256; k++) {
        const p = Number(this.mem.read(pArgv + 8 * k, 8));
        if (!p) break;
        argv.push(this.mem.cstring(p));
    }
    const shown = [JSON.stringify(path), `{ ${[...argv.map((a) => JSON.stringify(a)), 'NULL'].join(', ')} }`];
    const image = this.folder.get(path);
    const error = !image ? 2 : image[0] !== 0x7f || image[1] !== 0x45 ? 8 : 0;
    if (error) {
        this.c.setErrno(error);
        return this.note(name, shown, -1);
    }
    this.note(name, shown, null);
    return exec(this, image, argv.length ? argv : [path]);
} });

/** Dormir: los hijos aprovechan para correr; con ventanas, pasa el reloj del escritorio. */
function rest(proc, ms) {
    if (proc.x11) return proc.x11.desktop.pause(ms);
    proc.slept = (proc.slept ?? 0) + ms;
    return undefined;
}

export const LINUX = {
    __libc_start_main: { s: 'pip', r: 'i', * f([main, argc, argv]) {
        // Lo que gcc pone antes de main: la llama y termina con lo que devolvió.
        afterMain(this, yield { call: main, args: [argc, argv, argv + 8 * (argc + 1)] });
    } },
    fork: { s: '', r: 'i', f() {
        const sp = Number(this.cpu.q[4]);
        const frame = { fn: LINUX.fork, name: 'fork', sp, ret: Number(this.mem.read(sp, 8)), count: 0 };
        const child = fork(this, frame, (proc) => ({ next: (code) => afterMain(proc, code) }));
        if (!child) { this.c.setErrno(11); return this.note('fork', [], -1); }
        return this.note('fork', [], child.pid);
    } },
    execv: execWith('execv'),
    execvp: execWith('execvp'),
    // waitpid(pid, &estado, opciones): -1, cualquier hijo; WNOHANG (1), sin esperar
    waitpid: { s: 'ipi', r: 'i', f([pid, pStatus, options]) {
        const child = reap(this, pid);
        if (child === null) { this.c.setErrno(10); return this.note('waitpid', [pid, pStatus ? hex(pStatus) : 'NULL', options], -1); }
        if (child === 0) {
            if (options & 1) return this.note('waitpid', [pid, pStatus ? hex(pStatus) : 'NULL', 'WNOHANG'], 0);
            wait(this, { kind: 'child', pid });
        }
        if (pStatus) this.mem.write(pStatus, 4, waitStatus(child));
        return this.note('waitpid', [pid, pStatus ? `[${hex(waitStatus(child))}]` : 'NULL', options], child.pid);
    } },
    kill: { s: 'ii', r: 'i', f([pid, sig]) {
        const target = pid === this.pid ? this : (this.family?.members ?? []).find((m) => m.pid === pid && m.exitCode === null);
        if (!target) { this.c.setErrno(3); return this.note('kill', [pid, sig], -1); }
        this.note('kill', [pid, sig], 0);
        if (sig === 0 || [17, 18, 23, 28].includes(sig)) return 0;
        finishProcess(target, 128 + sig, sig);
        if (target === this) throw new Exit(128 + sig);
        return 0;
    } },
    pipe: { s: 'p', r: 'i', f([p]) {
        const pair = newPipe();
        const fds = pair.map((end) => { let fd = 3; while (this.fds.has(fd)) fd++; this.fds.set(fd, end); return fd; });
        fds.forEach((fd, k) => this.mem.write(p + 4 * k, 4, fd));
        return this.note('pipe', [`[${fds.join(', ')}]`], 0);
    } },
    dup2: wrap('ii', 'i', function (from, to) {
        if (!this.fds.has(from)) return this.note('dup2', [from, to], -9);
        this.fds.set(to, this.fds.get(from));
        return this.note('dup2', [from, to], to);
    }),
    dup: wrap('i', 'i', function (from) {
        if (!this.fds.has(from)) return this.note('dup', [from], -9);
        let fd = 0;
        while (this.fds.has(fd)) fd++;
        this.fds.set(fd, this.fds.get(from));
        return this.note('dup', [from], fd);
    }),
    fdopen: { s: 'ip', r: 'p', f([fd, pMode]) {
        const mode = this.mem.cstring(pMode);
        if (!this.fds.has(fd)) { this.c.setErrno(9); return this.note('fdopen', [fd, JSON.stringify(mode)], 0); }
        const ptr = this.c.addFile(this.alloc(0x30), { id: fd, read: /[r+]/.test(mode), write: /[wa+]/.test(mode), mode: 'full' });
        return this.note('fdopen', [fd, JSON.stringify(mode)], ptr);
    } },
    fileno: { s: 'p', r: 'i', f([p]) { return this.note('fileno', [hex(p)], this.c.file(p)?.id ?? -1); } },
    getppid: { s: '', r: 'i', leaf: true, f() { return this.note('getppid', [], this.ppid ?? 1000); } },
    // poll(struct pollfd[], cuántos, milisegundos): { int fd; short events; short revents; }
    poll: { s: 'ppi', r: 'i', f([p, n, ms]) {
        const list = Array.from({ length: n }, (_, k) => ({ at: p + 8 * k, f: this.fds.get(this.mem.read(p + 8 * k, 4) | 0) }));
        let ready = 0;
        for (const { at, f } of list) {
            const yes = f?.x11 ? pollX(this, ms) : f ? 1 : 0;
            this.mem.write(at + 6, 2, yes ? 1 : 0);
            ready += yes;
        }
        return this.note('poll', [n, ms], ready);
    } },
    _dl_runtime_resolve: null,
    dlopen: { s: 'pi', r: 'p', * f([p, flags]) {
        const name = p ? this.mem.cstring(p) : null;
        const args = [p ? JSON.stringify(name) : 'NULL', flags & 2 ? 'RTLD_NOW' : flags & 1 ? 'RTLD_LAZY' : flags];
        if (!p) return this.note('dlopen', args, this.loader.modules[0].handle);
        try {
            const m = yield* openLibrary(this, name);
            this.note('dlopen', args, hex(m.handle));
            return m.handle;
        } catch (e) {
            if (!e.detail) throw e;
            this.loader.error = e.detail;
            return this.note('dlopen', args, 0);
        }
    } },
    dlsym: { s: 'lp', r: 'p', f([handle, p]) {
        const name = this.mem.cstring(p);
        const L = this.loader;
        const label = handle === -1n ? 'RTLD_NEXT' : handle === 0n ? 'RTLD_DEFAULT' : hex(handle);
        let scope = L.global;
        let who = L.modules[0];
        if (handle === -1n) {
            // «La que sigue»: en las bibliotecas que vienen después de la que llama.
            who = L.at(Number(this.mem.read(Number(this.cpu.q[4]), 8)));
            scope = L.global.slice(L.global.indexOf(who) + 1);
        } else if (handle !== 0n) {
            who = L.byHandle(Number(handle));
            if (!who) { L.error = 'invalid handle'; return this.note('dlsym', [label, JSON.stringify(name)], 0); }
            scope = who === L.modules[0] ? L.global : [who, ...(who.deps ?? [])];
        }
        const found = L.lookup(name, scope);
        if (!found) L.error = `${who.path}: undefined symbol: ${name}`;
        this.note('dlsym', [label, JSON.stringify(name)], found ? `${hex(found.at)} (${found.module.name})` : 0);
        return found?.at ?? 0;
    } },
    // dladdr(dir, &info): ¿a qué biblioteca pertenece esa dirección? Llena Dl_info { dli_fname, dli_fbase, dli_sname, dli_saddr }.
    dladdr: { s: 'pp', r: 'i', f([addr, info]) {
        const m = this.loader.at(addr);
        if (!m) return this.note('dladdr', [hex(addr), hex(info)], 0);
        this.mem.write(info, 8, BigInt(this.c.text(m.path))); // dli_fname: la ruta de la biblioteca
        this.mem.write(info + 8, 8, BigInt(m.base)); // dli_fbase: dónde está cargada
        this.mem.write(info + 16, 8, 0n); // dli_sname: el nombre del símbolo más cercano (no lo usa el curso)
        this.mem.write(info + 24, 8, 0n); // dli_saddr
        return this.note('dladdr', [hex(addr), hex(info)], `${m.name}`) && 1;
    } },
    // mprotect(pagina, bytes, prot): cambia los permisos de una zona de memoria (páginas enteras).
    mprotect: { s: 'pui', r: 'i', f([addr, len, prot]) {
        const perm = (prot & 1 ? PERM.R : 0) | (prot & 2 ? PERM.W : 0) | (prot & 4 ? PERM.X : 0);
        this.mem.protect(addr, len, perm);
        const names = [prot & 1 ? 'READ' : '', prot & 2 ? 'WRITE' : '', prot & 4 ? 'EXEC' : ''].filter(Boolean).map((p) => `PROT_${p}`).join('|') || 'PROT_NONE';
        return this.note('mprotect', [hex(addr), len, names], 0);
    } },
    dlclose: { s: 'p', r: 'i', f([h]) { return this.note('dlclose', [hex(h)], 0); } },
    dlerror: { s: '', r: 'p', f() {
        const e = this.loader.error;
        this.loader.error = null;
        this.note('dlerror', [], e ? JSON.stringify(e) : 'NULL');
        return e ? this.c.text(e) : 0;
    } },
    open: wrap('pi', 'i', function (p, flags) { return this.sysOpen(p, flags); }),
    close: wrap('i', 'i', function (fd) { return this.sysClose(fd); }),
    read: wrap('ipp', 'p', function (fd, buf, n) { return this.sysRead(fd, buf, n); }),
    write: wrap('ipp', 'p', function (fd, buf, n) { return this.sysWrite(fd, buf, n); }),
    lseek: wrap('ili', 'l', function (fd, at, whence) { return this.sysSeek(fd, Number(at), whence); }),
    isatty: { s: 'i', r: 'i', f([fd]) { return this.note('isatty', [fd], this.terminal && this.fds.get(fd)?.std !== undefined ? 1 : 0); } },
    getpid: { s: '', r: 'i', leaf: true, f() { return this.note('getpid', [], this.pid); } },
    _exit: { s: 'i', f([code]) { this.note('_exit', [code], null); throw new Exit(code); } },
    __errno_location: { s: '', r: 'p', leaf: true, f() { return this.c.errnoAt; } },
    strerror: { s: 'i', r: 'p', f([n]) { return this.c.text(ERRNO[n] ?? `Unknown error ${n}`); } },
    sleep: { s: 'u', r: 'i', f([n]) { rest(this, 1000 * n); return this.note('sleep', [n], 0); } },
    usleep: { s: 'u', r: 'i', f([n]) { rest(this, n / 1000); return this.note('usleep', [n], 0); } },
};
delete LINUX._dl_runtime_resolve;
