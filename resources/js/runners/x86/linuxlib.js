// Las funciones de la libc que son de Linux y no de C (D139, fase 6): el arranque, las bibliotecas mientras el programa
// corre (dlopen, dlsym) y las que envuelven una llamada al sistema.

import { Exit } from './calls.js';
import { C, ERRNO } from './libc.js';
import { openLibrary } from './dynamic.js';

const hex = (v) => `0x${v.toString(16)}`;

/** Una función que es una llamada al sistema: si el sistema devuelve un error, queda en errno y la función da -1. */
const wrap = (s, r, f) => ({ s, r, f(args) {
    const v = f.call(this, ...args);
    if (v >= 0) return v;
    this.c.setErrno(-v);
    return -1;
} });

export const LINUX = {
    __libc_start_main: { s: 'pip', r: 'i', * f([main, argc, argv]) {
        // Lo que gcc pone antes de main: la llama y termina con lo que devolvió.
        const code = yield { call: main, args: [argc, argv, argv + 8 * (argc + 1)] };
        C.exit.f.call(this, [Number(BigInt.asIntN(32, code))]);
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
    getpid: { s: '', r: 'i', leaf: true, f() { return this.note('getpid', [], this.pid ?? 1234); } },
    _exit: { s: 'i', f([code]) { this.note('_exit', [code], null); throw new Exit(code); } },
    __errno_location: { s: '', r: 'p', leaf: true, f() { return this.c.errnoAt; } },
    strerror: { s: 'i', r: 'p', f([n]) { return this.c.text(ERRNO[n] ?? `Unknown error ${n}`); } },
    sleep: { s: 'u', r: 'i', f([n]) { return this.note('sleep', [n], 0); } },
    usleep: { s: 'u', r: 'i', f([n]) { return this.note('usleep', [n], 0); } },
};
delete LINUX._dl_runtime_resolve;
