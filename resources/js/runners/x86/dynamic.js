// El cargador dinámico del Linux de mentira (D139, fase 6): lo que hace ld-linux-x86-64.so.2 antes de que arranque el
// programa. Busca las bibliotecas que pide (NEEDED), las pone en la memoria, completa los casilleros de la GOT y, la
// primera vez que se llama a una función por la PLT, busca su nombre y anota la dirección. También dlopen y dlsym.

import { PAGE, PERM } from './memory.js';
import { parseElf, hexs } from './linux.js';
import { C } from './libc.js';
import { LINUX } from './linuxlib.js';
import { XLIB } from './xlib.js';
import { SDL2 } from './sdl2.js';
import { LIBC, SDL2_NAMES, X11 } from './libs.js';
import { LIBC_DATA } from './linker.js';

const LD = 0x7ffff7fc3000; // ld-linux: acá están el «buscar» de la PLT y la vuelta de las funciones del programa
const MAPS = LD + 0x3a000; // sus datos: una ficha por biblioteca (lo que devuelve dlopen)
const SYSTEM = {
    'libc.so.6': { base: 0x7ffff7c00000, names: [...LIBC].sort(), path: '/lib/x86_64-linux-gnu/libc.so.6' },
    'libX11.so.6': { base: 0x7ffff7a00000, names: [...X11].sort(), path: '/lib/x86_64-linux-gnu/libX11.so.6' },
    'libSDL2-2.0.so.0': { base: 0x7ffff7400000, names: [...SDL2_NAMES].sort(), path: '/lib/x86_64-linux-gnu/libSDL2-2.0.so.0' },
    'libdl.so.2': { base: 0x7ffff79f0000, names: [], path: '/lib/x86_64-linux-gnu/libdl.so.2' },
    'libm.so.6': { base: 0x7ffff7800000, names: [], path: '/lib/x86_64-linux-gnu/libm.so.6' },
};
const CODE = 0x28000; // dónde empiezan las funciones en cada biblioteca del sistema
const DATA = 0x203000; // y sus datos

const loadError = (detail, info = {}) => Object.assign(new Error('lib-missing'), { detail, ...info });

export class Loader {
    constructor(proc) {
        this.proc = proc;
        this.modules = [];
        this.next = 0x7ffff7fb9000;
        this.error = null; // lo que va a decir dlerror
        proc.mem.map(LD, 0x2000, PERM.R);
        proc.mem.map(MAPS, 0x2000, PERM.R | PERM.W);
        proc.thunks.set(LD + 0x1000, { dll: 'ld-linux-x86-64.so.2', name: '(callback)' });
        proc.thunks.set(LD + 0x1010, { dll: 'ld-linux-x86-64.so.2', name: '_dl_runtime_resolve' });
        proc.callbackReturn = LD + 0x1000;
    }

    addModule(m) {
        m.handle = MAPS + 0x40 * this.modules.length;
        // La ficha (struct link_map): dónde está, cómo se llama y su tabla dinámica.
        [m.base, 0, m.dynamic ?? 0].forEach((v, k) => this.proc.mem.write(m.handle + 8 * k, 8, BigInt(v)));
        this.modules.push(m);
        return m;
    }

    byHandle(h) {
        return this.modules.find((m) => m.handle === h) ?? null;
    }

    at(addr) {
        return this.modules.find((m) => addr >= m.base && addr < m.end) ?? null;
    }

    /** Las tablas de un ELF que ya está en la memoria. */
    describe(name, elf, base, path) {
        const mem = this.proc.mem;
        const rd = (a) => Number(mem.read(a, 8));
        const dyn = elf.segments.find((s) => s.type === 2);
        const m = { name, path, base, elf, end: base + Math.max(...elf.segments.filter((s) => s.type === 1).map((s) => s.vaddr + s.memsz)), dynamic: base + dyn.vaddr, needed: [], tags: {} };
        const raw = [];
        for (let p = base + dyn.vaddr; ; p += 16) {
            const tag = rd(p);
            if (!tag) break;
            const v = rd(p + 8);
            if (tag === 1) raw.push(v);
            else m.tags[tag] = v;
        }
        const strings = base + (m.tags[5] ?? 0);
        m.needed = raw.map((v) => mem.cstring(strings + v));
        m.runpath = m.tags[29] ?? m.tags[15];
        if (m.runpath !== undefined) m.runpath = mem.cstring(strings + m.runpath);
        m.symbol = (i) => {
            const p = base + m.tags[6] + 24 * i;
            return { name: mem.cstring(strings + mem.read(p, 4)), defined: mem.read(p + 6, 2) !== 0, value: base + rd(p + 8), size: rd(p + 16) };
        };
        m.exports = new Map();
        const count = m.tags[4] ? mem.read(base + m.tags[4] + 4, 4) : 0;
        for (let i = 1; i < count; i++) {
            const s = m.symbol(i);
            if (s.defined) m.exports.set(s.name, s.value);
        }
        m.find = (n) => m.exports.get(n) ?? 0;
        return m;
    }

    system(name) {
        const lib = SYSTEM[name];
        const proc = this.proc;
        const names = lib.names;
        const base = lib.base + (proc.libcSlide ?? 0); // ASLR: cada proceso la carga en otro lugar (el root, en 0)
        const size = Math.ceil((64 * names.length + 1) / PAGE) * PAGE;
        proc.mem.map(base, PAGE, PERM.R);
        proc.mem.map(base + CODE, size, PERM.R);
        const m = this.addModule({ name, path: lib.path, base, end: base + 0x212000, system: true, exports: new Map() });
        names.forEach((n, k) => {
            if (n in LIBC_DATA) return;
            const at = base + CODE + 64 * k;
            m.exports.set(n, at);
            proc.thunks.set(at, { dll: name, name: n, fn: name === 'libX11.so.6' ? XLIB[n] : name === 'libSDL2-2.0.so.0' ? SDL2[n] : (LINUX[n] ?? C[n]) });
        });
        m.find = (n) => m.exports.get(n) ?? 0;
        if (name === 'libc.so.6') {
            const data = base + DATA;
            proc.mem.map(data, 2 * PAGE, PERM.R | PERM.W);
            proc.startC(data);
            Object.keys(LIBC_DATA).forEach((n, k) => {
                m.exports.set(n, data + 0x800 + 8 * k);
                proc.mem.write(data + 0x800 + 8 * k, 8, BigInt({ stdin: proc.c.stdin, stdout: proc.c.stdout, stderr: proc.c.stderr }[n] ?? 0));
            });
        }
        return m;
    }

    /** ¿Dónde está? Con una barra, esa ruta; si no, en el rpath, en LD_LIBRARY_PATH y entre las del sistema. */
    locate(name, from) {
        const { folder, env } = this.proc;
        if (name.includes('/')) return folder.get(name) ? folder.norm(name) : null;
        const dirs = [from?.runpath, this.modules[0]?.runpath, env.LD_LIBRARY_PATH].filter(Boolean).flatMap((d) => d.split(':'));
        for (const d of dirs) {
            const path = folder.norm(`${d.replace(/\$ORIGIN|\$\{ORIGIN\}/g, folder.cwd)}/${name}`);
            if (folder.get(path)) return path;
        }
        return null;
    }

    /** Carga una biblioteca y las que ella necesita. */
    open(name, from = null) {
        const short = name.split('/').pop();
        const known = this.modules.find((m) => m.name === name || m.path === name || (m.name === short && !name.includes('/')));
        if (known) return known;
        const path = this.locate(name, from);
        if (!path) {
            if (Object.hasOwn(SYSTEM, name)) return this.system(name);
            throw loadError(`${name}: cannot open shared object file: No such file or directory`, { lib: name });
        }
        const image = this.proc.folder.get(path);
        const elf = parseElf(image);
        if (elf.error) throw loadError(`${name}: invalid ELF header`, { lib: name });
        if (elf.type !== 3) throw loadError(`${name}: cannot dynamically load executable`, { lib: name });
        const size = Math.max(...elf.segments.filter((s) => s.type === 1).map((s) => s.vaddr + s.memsz));
        const base = this.next - Math.ceil(size / PAGE) * PAGE;
        this.next = base - 0x1000;
        this.proc.mapElf(image, elf, base);
        const m = this.addModule(this.describe(short, elf, base, path));
        m.image = image;
        m.deps = m.needed.map((n) => this.open(n, m));
        this.relocate(m);
        return m;
    }

    /** Busca un nombre: en el programa, después en las bibliotecas, en el orden en que se cargaron. */
    lookup(name, scope = this.global) {
        for (const m of scope) {
            const at = m.find(name);
            if (at) return { module: m, at };
        }
        return null;
    }

    scopeOf(m) {
        return this.global.includes(m) ? this.global : [...this.global, m, ...(m.deps ?? [])];
    }

    relocate(m) {
        const { mem } = this.proc;
        const rd = (a) => Number(mem.read(a, 8));
        const set = (at, v) => mem.load(at, Array.from({ length: 8 }, (_, k) => Number((BigInt(v) >> BigInt(8 * k)) & 0xffn)));
        const now = m.tags[24] !== undefined || this.proc.env.LD_BIND_NOW;
        const each = (table, size, f) => { for (let p = m.base + table; p < m.base + table + size; p += 24) f(m.base + rd(p), mem.read(p + 8, 4), mem.read(p + 12, 4), Number(BigInt.asIntN(64, mem.read(p + 16, 8)))); };
        const need = (i) => {
            const s = m.symbol(i);
            const found = this.lookup(s.name, this.scopeOf(m));
            if (!found) throw Object.assign(new Error('symbol-lookup'), { detail: `symbol lookup error: ${m.path}: undefined symbol: ${s.name}`, symbol: s.name });
            return found.at;
        };
        if (m.tags[7]) {
            each(m.tags[7], m.tags[8], (at, type, sym, add) => {
                if (type === 8) set(at, m.base + add);
                else if (type === 6 || type === 1) set(at, need(sym) + (type === 1 ? add : 0));
                else if (type === 5) {
                    const s = m.symbol(sym);
                    const found = this.lookup(s.name, this.global.filter((x) => x !== m));
                    mem.load(at, mem.bytes(found.at, s.size));
                    found.module.exports.set(s.name, at); // desde ahora, el dato es el del programa
                }
            });
        }
        if (m.tags[23]) {
            const got = m.base + m.tags[3];
            set(got + 8, m.handle);
            set(got + 16, LD + 0x1010);
            each(m.tags[23], m.tags[2], (at, _, sym) => set(at, now ? need(sym) : m.base + rd(at)));
        }
    }

    /** La primera llamada por la PLT: busca el nombre, lo anota en la GOT y salta a la función. */
    resolve() {
        const { cpu, mem } = this.proc;
        const sp = Number(cpu.q[4]);
        const m = this.byHandle(Number(mem.read(sp, 8)));
        const entry = m.base + m.tags[23] + 24 * Number(mem.read(sp + 8, 8));
        const s = m.symbol(mem.read(entry + 12, 4));
        const found = this.lookup(s.name, this.scopeOf(m));
        if (!found) throw Object.assign(new Error('symbol-lookup'), { detail: `symbol lookup error: ${m.path}: undefined symbol: ${s.name}`, symbol: s.name });
        const slot = m.base + Number(mem.read(entry, 8));
        mem.write(slot, 8, BigInt(found.at));
        this.proc.note('(ld-linux busca)', [s.name], `${hexs(found.at)} en ${found.module.name}, anotado en ${hexs(slot)}`);
        cpu.q[4] = BigInt(sp + 16);
        cpu.eip = found.at;
    }
}

/** El programa pide bibliotecas: se cargan todas antes de la primera orden. */
export function loadDynamic(proc, image, elf) {
    const loader = new Loader(proc);
    proc.loader = loader;
    const main = loader.addModule(loader.describe(proc.name, elf, proc.base, proc.name));
    loader.global = loader.modules;
    const preload = (proc.env.LD_PRELOAD ?? '').split(/[ :]+/).filter(Boolean);
    // Primero el programa, después LD_PRELOAD y después lo que pide cada uno. Las direcciones se completan al final.
    const pending = [];
    const relocate = loader.relocate;
    loader.relocate = (m) => pending.push(m);
    for (const p of preload) {
        try {
            loader.open(p, main);
        } catch {
            proc.writeFd(2, new TextEncoder().encode(`ERROR: ld.so: object '${p}' from LD_PRELOAD cannot be preloaded (cannot open shared object file): ignored.\n`));
        }
    }
    main.deps = main.needed.map((n) => loader.open(n, main));
    delete loader.relocate;
    loader.global = [...loader.modules];
    for (const m of pending) relocate.call(loader, m);
    loader.relocate(main);
    // Las funciones de arranque de las bibliotecas (DT_INIT), antes que el programa.
    const inits = [...loader.modules].reverse().filter((m) => m !== main && m.tags?.[12]).map((m) => m.base + m.tags[12]);
    if (inits.length) {
        const sp = Number(proc.cpu.q[4]);
        proc.advance((function* () { for (const call of inits) yield { call, args: [0, 0, 0] }; return 0; })(), { fn: { leaf: true, r: 'p' }, sp: sp - 8, ret: proc.cpu.eip, count: 0 });
    }
}

/** dlopen: también después, con el programa andando. */
export function* openLibrary(proc, name) {
    const loader = proc.loader;
    const before = loader.modules.length;
    const m = loader.open(name, loader.at(Number(proc.mem.read(Number(proc.cpu.q[4]), 8))));
    for (const x of loader.modules.slice(before).reverse()) if (x.tags?.[12]) yield { call: x.base + x.tags[12], args: [0, 0, 0] };
    return m;
}
