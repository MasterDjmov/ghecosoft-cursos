// El enlazador de la Constelación (D139, fase 6): hace lo que en la PC hacen «gcc -no-pie main.o -o main»,
// «gcc -shared nova.o -o libnova.so» y mingw. Junta objetos (los de nuestro fasm, o los de gcc con el código en C ya
// compilado), les da su dirección, completa los huecos (las reubicaciones) y escribe un ELF o un .exe de verdad:
// con su PLT, su GOT y su sección dinámica. scripts/asm3264/probar-enlazador.mjs los corre en el Linux real y en Wine.

const PAGE = 0x1000;
const up = (v, a) => Math.ceil(v / a) * a;
const enc = new TextEncoder();

export class LinkError extends Error {
    constructor(code, message, info = {}) {
        super(message);
        this.name = 'LinkError';
        this.code = code;
        this.info = info;
    }
}

const cstr = (b, at) => {
    let s = '';
    for (let i = at; i < b.length && b[i]; i++) s += String.fromCharCode(b[i]);
    return s;
};

// ── Leer los objetos ─────────────────────────────────────────────────────────────────────────────────────

/** Un objeto, ELF64 o COFF, en una forma común. */
export function parseObject(bytes) {
    if (bytes[0] === 0x7f && bytes[1] === 0x45) return parseElfObject(bytes);
    if (bytes[0] === 0x64 && bytes[1] === 0x86) return parseCoffObject(bytes);
    throw new LinkError('object-format', 'file format not recognized');
}

function parseElfObject(b) {
    const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    const n64 = (o) => Number(dv.getBigUint64(o, true));
    const shoff = n64(40);
    const heads = Array.from({ length: dv.getUint16(60, true) }, (_, k) => {
        const o = shoff + 64 * k;
        return { name: dv.getUint32(o, true), type: dv.getUint32(o + 4, true), flags: n64(o + 8), at: n64(o + 24), size: n64(o + 32), link: dv.getUint32(o + 40, true), info: dv.getUint32(o + 44, true), align: n64(o + 48) || 1 };
    });
    const names = heads[dv.getUint16(62, true)].at;
    const sections = heads.map((h) => {
        if (!(h.flags & 2) || (h.type !== 1 && h.type !== 8)) return null; // solo lo que va a la memoria
        return { name: cstr(b, names + h.name), size: h.size, align: h.align, bytes: h.type === 8 ? null : b.slice(h.at, h.at + h.size), w: !!(h.flags & 1), x: !!(h.flags & 4), relocs: [] };
    });
    const symtab = heads.find((h) => h.type === 2);
    const strings = heads[symtab.link].at;
    const symbols = Array.from({ length: symtab.size / 24 }, (_, k) => {
        const o = symtab.at + 24 * k;
        const shndx = dv.getUint16(o + 6, true);
        return { name: cstr(b, strings + dv.getUint32(o, true)), global: b[o + 4] >> 4 !== 0, section: shndx === 0 ? null : shndx === 0xfff1 ? 'abs' : shndx, value: dv.getBigUint64(o + 8, true), type: b[o + 4] & 15 };
    });
    const KIND = { 1: 'abs64', 2: 'pc32', 4: 'plt32', 9: 'got', 10: 'abs32', 11: 'abs32s', 41: 'got', 42: 'got' };
    for (const h of heads) {
        if (h.type !== 4 || !sections[h.info]) continue;
        for (let k = 0; k < h.size / 24; k++) {
            const o = h.at + 24 * k;
            const type = dv.getUint32(o + 8, true);
            if (!KIND[type]) throw new LinkError('reloc', `unsupported relocation ${type}`);
            sections[h.info].relocs.push({ at: n64(o), kind: KIND[type], sym: dv.getUint32(o + 12, true), add: dv.getBigInt64(o + 16, true) });
        }
    }
    return { kind: 'elf', sections, symbols };
}

function parseCoffObject(b) {
    const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    const count = dv.getUint16(2, true);
    const symAt = dv.getUint32(8, true);
    const symCount = dv.getUint32(12, true);
    const strings = symAt + 18 * symCount;
    const name = (o) => (dv.getUint32(o, true) === 0 ? cstr(b, strings + dv.getUint32(o + 4, true)) : cstr(b.subarray(o, o + 8), 0));
    const sections = [null];
    const KIND = { 1: 'abs64', 2: 'abs32', 3: 'rva', 4: 'pc32', 5: 'pc32', 6: 'pc32', 7: 'pc32', 8: 'pc32', 9: 'pc32' };
    for (let k = 0; k < count; k++) {
        const o = 20 + dv.getUint16(16, true) + 40 * k;
        const chars = dv.getUint32(o + 36, true);
        let nm = name(o);
        if (nm.startsWith('/')) nm = cstr(b, strings + Number(nm.slice(1)));
        const size = dv.getUint32(o + 16, true);
        const at = dv.getUint32(o + 20, true);
        const relocAt = dv.getUint32(o + 24, true);
        const keep = !(chars & 0x0800) && !/^\.(xdata|pdata|drectve|debug|rdata\$zzz)/.test(nm); // lo de manejar excepciones no hace falta
        const s = { name: nm, size, align: 1 << Math.max(0, ((chars >> 20) & 15) - 1), bytes: chars & 0x80 || !at ? null : b.slice(at, at + size), w: !!(chars & 0x80000000), x: !!(chars & 0x20000000), relocs: [] };
        if (!s.bytes) s.size = size;
        for (let r = 0; r < dv.getUint16(o + 32, true); r++) {
            const p = relocAt + 10 * r;
            const type = dv.getUint16(p + 8, true);
            const pos = dv.getUint32(p, true);
            if (!keep) continue;
            if (!KIND[type]) throw new LinkError('reloc', `unsupported relocation ${type}`);
            // El sumando está escrito en el hueco; en los relativos, la distancia se cuenta desde el final de la orden.
            const wide = type === 1;
            const inside = wide ? new DataView(s.bytes.buffer, s.bytes.byteOffset).getBigInt64(pos, true) : BigInt(new DataView(s.bytes.buffer, s.bytes.byteOffset).getInt32(pos, true));
            s.relocs.push({ at: pos, kind: KIND[type], sym: dv.getUint32(p + 4, true), add: KIND[type] === 'pc32' ? inside - BigInt(type) : inside });
        }
        sections.push(keep ? s : null);
    }
    const symbols = [];
    for (let k = 0; k < symCount; k++) {
        const o = symAt + 18 * k;
        const sec = dv.getInt16(o + 12, true);
        const cls = b[o + 16];
        const value = BigInt(dv.getUint32(o + 8, true));
        const s = { name: name(o), global: cls === 2, section: sec === 0 ? null : sec < 0 ? 'abs' : sec, value, type: 0 };
        symbols.push(s);
        if (cls === 2 && sec === 0 && value > 0n) s.common = Number(value);
        for (let a = 0; a < b[o + 17]; a++, k++) symbols.push({ name: '', global: false, section: null, value: 0n });
    }
    return { kind: 'coff', sections, symbols };
}

// ── Lo común: qué nombres hay, quién los ofrece y dónde queda cada sección ────────────────────────────────

/** @param {{ name: string, image: Uint8Array, source?: string, info?: object }[]} files */
function readAll(files, kind) {
    return files.map((f) => {
        const o = parseObject(f.image);
        if (o.kind !== kind) throw new LinkError('object-kind', 'file format not recognized', { file: f.name, kind: o.kind });
        return { ...f, ...o };
    });
}

function collect(objects) {
    const defs = new Map();
    for (const o of objects) {
        for (const s of o.symbols) {
            if (!s.global || s.section === null || !s.name) continue;
            const old = defs.get(s.name);
            if (old) throw new LinkError('multiple', `multiple definition of \`${s.name}'`, { symbol: s.name, file: o.name, other: old.object.name });
            defs.set(s.name, { object: o, symbol: s });
        }
    }
    return defs;
}

/** Los nombres que alguien usa y ningún objeto ofrece, con el lugar del primer uso. */
function missing(objects, defs) {
    const out = new Map();
    for (const o of objects) {
        for (const [k, sec] of o.sections.entries()) {
            for (const r of sec?.relocs ?? []) {
                const s = o.symbols[r.sym];
                if (s.section !== null || defs.has(s.name)) continue;
                const uses = out.get(s.name) ?? [];
                uses.push({ object: o, section: sec, index: k, reloc: r });
                out.set(s.name, uses);
            }
        }
    }
    return out;
}

/** El renglón del .asm donde está un hueco (para decir dónde está el error). */
export function lineOf(object, sectionIndex, at) {
    const info = object.info;
    if (!info) return null;
    const space = object.sectionSpace?.[sectionIndex];
    const l = info.lineMap.find((x) => x.section === space && at >= x.offset && at < x.offset + x.size);
    return l ? { file: l.file, line: l.line, text: l.text } : null;
}

/** Empareja cada sección de nuestro objeto con su número de mientras se ensamblaba. */
function mapSpaces(objects) {
    for (const o of objects) {
        if (!o.info?.spaces) continue;
        o.sectionSpace = {};
        let n = 0;
        o.sections.forEach((s, k) => { if (s) o.sectionSpace[k] = o.info.spaces[n++]; });
    }
}

const inFile = (o) => o.source ?? o.name;

function undefinedError(name, uses) {
    const u = uses[0];
    const loc = lineOf(u.object, u.index, u.reloc.at);
    return new LinkError('undefined', `undefined reference to \`${name}'`, { symbol: name, file: inFile(u.object), loc, at: `${u.section.name}+0x${u.reloc.at.toString(16)}` });
}

function place(objects, pick, start) {
    let at = start;
    const list = [];
    for (const o of objects) {
        for (const s of o.sections) {
            if (!s || !s.size || !pick(s)) continue;
            at = up(at, s.align);
            s.addr = at;
            at += s.size;
            list.push(s);
        }
    }
    return { end: at, list };
}

function patch(view, at, kind, value, base) {
    if (kind === 'abs64') view.setBigUint64(at, BigInt.asUintN(64, value), true);
    else if (kind === 'rva') view.setUint32(at, Number(BigInt.asUintN(32, value - base)), true);
    else {
        if (kind === 'abs32' ? value < 0n || value >= 1n << 32n : value < -(1n << 31n) || value >= 1n << 31n) throw new LinkError('truncated', 'relocation truncated to fit');
        view.setUint32(at, Number(BigInt.asUintN(32, value)), true);
    }
}

/** Lo que el tablero necesita: qué renglón es cada dirección, los nombres y las partes. */
function boardInfo(objects) {
    const lineMap = [];
    const symbols = [];
    for (const o of objects) {
        if (!o.info) continue;
        const addr = {};
        o.sections.forEach((s, k) => { if (s?.addr !== undefined) addr[o.sectionSpace[k]] = s.addr; });
        for (const { section, offset, ...l } of o.info.lineMap) if (section in addr) lineMap.push({ ...l, addr: addr[section] + offset });
        for (const { section, offset, ...s } of o.info.symbols) if (section in addr) symbols.push({ ...s, addr: addr[section] + offset });
    }
    return { lineMap: lineMap.sort((a, b) => a.addr - b.addr), symbols };
}

// ── ELF: gcc ─────────────────────────────────────────────────────────────────────────────────────────────

// Los nombres que son datos de la libc y no funciones: el enlazador les hace un lugar en el programa (COPY).
export const LIBC_DATA = { stdin: 8, stdout: 8, stderr: 8, environ: 8 };
// Lo que gcc pone antes de main (crt1.o): le pasa main a __libc_start_main, que la llama y después hace exit.
const START = [0x31, 0xed, 0x49, 0x89, 0xd1, 0x5e, 0x48, 0x89, 0xe2, 0x48, 0x83, 0xe4, 0xf0, 0x50, 0x54, 0x45, 0x31, 0xc0, 0x31, 0xc9, 0x48, 0x8d, 0x3d, 0, 0, 0, 0, 0xff, 0x15, 0, 0, 0, 0, 0xf4];
const INTERP = '/lib64/ld-linux-x86-64.so.2';

function sysvHash(name) {
    let h = 0;
    for (const c of enc.encode(name)) {
        h = ((h << 4) + c) >>> 0;
        const g = h & 0xf0000000;
        if (g) h ^= g >>> 24;
        h = (h & ~g) >>> 0;
    }
    return h;
}

/**
 * @param {object} opts
 *   items: en el orden del comando, { object } o { lib: { name, soname, has(nombre) → bool } }; la libc va siempre al final.
 *   mode: 'exec' (-no-pie), 'pie' o 'shared'; rpath, init (-Wl,-init,nombre).
 */
export function linkElf({ items, libc, mode = 'exec', rpath = null, init = null }) {
    const objects = readAll(items.filter((i) => i.object).map((i) => i.object), 'elf');
    mapSpaces(objects);
    // Como ld: se recorre en orden, y de una biblioteca solo queda lo que ya hacía falta cuando le tocó el turno.
    const seen = [];
    const from = new Map(); // nombre → biblioteca
    const needed = [];
    let n = 0;
    const lost = []; // bibliotecas que no le servían a nadie todavía
    const usable = (lib) => {
        const defs = collect(seen);
        let used = false;
        for (const name of missing(seen, defs).keys()) {
            if (from.has(name) || !lib.has(name)) continue;
            from.set(name, lib);
            used = true;
        }
        if (used) needed.push(lib.soname);
        return used;
    };
    for (const i of items) {
        if (i.object) seen.push(objects[n++]);
        else if (!usable(i.lib)) lost.push(i.lib);
    }
    usable(libc);
    if (!needed.includes(libc.soname)) needed.push(libc.soname);
    const defs = collect(objects);
    const undef = missing(objects, defs);
    const own = new Set(['_DYNAMIC', '_GLOBAL_OFFSET_TABLE_', '_end', '_edata', '__bss_start', 'etext', '_etext']);
    const shared = mode === 'shared';
    for (const [name, uses] of undef) {
        if (own.has(name) || from.has(name) || shared) continue;
        const e = undefinedError(name, uses);
        e.info.lost = lost.find((l) => l.has(name))?.name; // la biblioteca estaba, pero antes que el objeto
        throw e;
    }
    const exec = mode !== 'shared';
    if (exec && !defs.has('main')) throw new LinkError('no-main', "undefined reference to `main'", { file: inFile(objects[0]) });

    // Qué necesita cada nombre de afuera: un trampolín (PLT), un casillero (GOT) o una copia del dato.
    const plt = [];
    const got = [];
    const copies = [];
    const dynRel = []; // en una biblioteca: direcciones enteras que corrige el cargador
    const isDyn = (name) => undef.has(name) && !own.has(name);
    for (const o of objects) {
        for (const [k, sec] of o.sections.entries()) {
            for (const r of sec?.relocs ?? []) {
                const s = o.symbols[r.sym];
                const dyn = s.section === null && isDyn(s.name);
                const bad = (type) => new LinkError('not-pic', `relocation ${type} against \`${s.name || sec.name}' can not be used when making a ${shared ? 'shared object' : 'PIE object'}; recompile with ${shared ? '-fPIC' : '-fPIE'}`, { symbol: s.name, file: inFile(o), loc: lineOf(o, k, r.at), shared, kind: r.kind, dyn });
                if (mode !== 'exec') {
                    if (r.kind === 'abs32s' || r.kind === 'abs32') throw bad(r.kind === 'abs32' ? 'R_X86_64_32' : 'R_X86_64_32S');
                    if (r.kind === 'pc32' && dyn && !(s.name in LIBC_DATA && !shared)) throw bad('R_X86_64_PC32');
                    if (shared && r.kind === 'pc32' && s.section === null && defs.has(s.name)) throw bad('R_X86_64_PC32');
                    if (r.kind === 'abs64') dynRel.push({ sec, r, o, s });
                }
                if (r.kind === 'got' && !got.includes(s.name)) got.push(s.name);
                if (!dyn || r.kind === 'got') continue;
                if (s.name in LIBC_DATA && from.get(s.name) === libc) { if (!copies.includes(s.name)) copies.push(s.name); } else if (!(r.kind === 'abs64' && mode !== 'exec') && !plt.includes(s.name)) plt.push(s.name);
            }
        }
    }
    if (exec && !got.includes('__libc_start_main')) got.push('__libc_start_main');

    // Las tablas dinámicas.
    const imports = [...new Set([...got.filter((x) => !defs.has(x)), ...plt, ...copies, ...dynRel.filter((d) => d.s.section === null && !defs.has(d.s.name)).map((d) => d.s.name)])];
    const exports = shared ? [...defs.keys()] : [];
    const names = [null, ...imports, ...exports];
    const strings = [0];
    const str = (t) => { const at = strings.length; strings.push(...enc.encode(t), 0); return at; };
    const symName = names.map((x) => (x ? str(x) : 0));
    const neededAt = needed.map(str);
    const rpathAt = rpath ? str(rpath) : 0;
    const base = mode === 'exec' ? 0x400000 : 0;
    const phnum = exec ? 8 : 6;
    let at = 64 + 56 * phnum;
    const part = (size, align = 8) => { at = up(at, align); const r = base + at; at += size; return { addr: r, size }; };
    const interp = exec ? part(INTERP.length + 1, 1) : null;
    const hash = part(4 * (2 + 1 + names.length));
    const dynsym = part(24 * names.length);
    const dynstr = part(strings.length, 1);
    const localRel = mode === 'exec' ? [] : got.filter((x) => defs.has(x));
    const gotImports = got.filter((x) => !defs.has(x));
    const relaDyn = part(24 * (gotImports.length + localRel.length + copies.length + dynRel.length));
    const relaPlt = part(24 * plt.length);
    const roEnd = base + at;

    let code = up(roEnd, PAGE);
    const pltAt = code;
    if (plt.length) code += 16 * (plt.length + 1);
    const startAt = code;
    if (exec) code += START.length;
    const text = place(objects, (s) => s.x, code);
    const textEnd = Math.max(text.end, code);
    const ro = place(objects, (s) => !s.x && !s.w, up(textEnd, PAGE));
    const hasRo = ro.list.length > 0;
    const rwStart = up(hasRo ? ro.end : textEnd, PAGE);
    const dynCount = needed.length + (rpath ? 1 : 0) + (init ? 1 : 0) + 5 + (exec ? 1 : 0) + (plt.length ? 4 : 0) + (relaDyn.size ? 3 : 0) + 1;
    const dynamic = rwStart;
    const gotAt = dynamic + 16 * dynCount;
    const gotPlt = gotAt + 8 * got.length;
    const data = place(objects, (s) => !s.x && s.w && s.bytes, up(gotPlt + 8 * (plt.length ? 3 + plt.length : 0), 16));
    const fileEnd = data.end;
    let bssAt = up(fileEnd, 8);
    const copyAt = new Map();
    for (const c of copies) { copyAt.set(c, bssAt); bssAt += LIBC_DATA[c]; }
    const bss = place(objects, (s) => !s.x && s.w && !s.bytes, bssAt);

    // Escribir.
    const out = new Uint8Array(fileEnd - base);
    const dv = new DataView(out.buffer);
    const off = (addr) => addr - base;
    const w64 = (addr, v) => dv.setBigUint64(off(addr), BigInt.asUintN(64, BigInt(v)), true);
    for (const l of [text, ro, data]) for (const s of l.list) if (s.bytes) out.set(s.bytes, off(s.addr));
    if (interp) out.set(enc.encode(INTERP), off(interp.addr));
    out.set(strings, off(dynstr.addr));
    const symAddr = (name) => {
        const d = defs.get(name);
        if (d) return d.symbol.section === 'abs' ? d.symbol.value : BigInt(d.object.sections[d.symbol.section].addr) + d.symbol.value;
        if (copyAt.has(name)) return BigInt(copyAt.get(name));
        if (name === '_DYNAMIC') return BigInt(dynamic);
        if (name === '_GLOBAL_OFFSET_TABLE_') return BigInt(gotPlt);
        if (name === '_end') return BigInt(bss.end);
        if (name === '_edata' || name === '__bss_start') return BigInt(fileEnd);
        if (name === 'etext' || name === '_etext') return BigInt(textEnd);
        const p = plt.indexOf(name);
        return p >= 0 ? BigInt(pltAt + 16 * (p + 1)) : 0n;
    };
    names.forEach((name, k) => {
        if (!name) return;
        const o = off(dynsym.addr) + 24 * k;
        const d = defs.get(name);
        dv.setUint32(o, symName[k], true);
        out[o + 4] = copyAt.has(name) ? 0x11 : d ? 0x10 | (d.symbol.type === 1 ? 1 : 2) : name in LIBC_DATA ? 0x11 : 0x12;
        const at2 = d || copyAt.has(name) ? symAddr(name) : 0n;
        dv.setUint16(o + 6, at2 ? 1 : 0, true); // cualquier sección menos 0: el cargador solo mira si está definido
        dv.setBigUint64(o + 8, at2, true);
        dv.setBigUint64(o + 16, BigInt(copyAt.has(name) ? LIBC_DATA[name] : 0), true);
    });
    // La tabla de búsqueda por nombre: una sola cadena.
    const h = off(hash.addr);
    dv.setUint32(h, 1, true);
    dv.setUint32(h + 4, names.length, true);
    const defined = names.map((x, k) => (x && (defs.has(x) || copyAt.has(x)) ? k : 0)).filter(Boolean);
    dv.setUint32(h + 8, defined[0] ?? 0, true);
    defined.forEach((k, j) => dv.setUint32(h + 12 + 4 * k, defined[j + 1] ?? 0, true));

    const index = (name) => names.indexOf(name);
    let rel = off(relaDyn.addr);
    const rela = (where, type, sym, add) => {
        dv.setBigUint64(rel, BigInt(where), true);
        dv.setBigUint64(rel + 8, (BigInt(sym) << 32n) | BigInt(type), true);
        dv.setBigInt64(rel + 16, BigInt(add), true);
        rel += 24;
    };
    got.forEach((name, k) => {
        if (!defs.has(name)) return rela(gotAt + 8 * k, 6, index(name), 0);
        w64(gotAt + 8 * k, symAddr(name));
        if (mode !== 'exec') rela(gotAt + 8 * k, 8, 0, symAddr(name));
    });
    for (const c of copies) rela(copyAt.get(c), 5, index(c), 0);
    for (const d of dynRel) {
        const where = d.sec.addr + d.r.at;
        if (d.s.section === null && !defs.has(d.s.name)) rela(where, 1, index(d.s.name), d.r.add);
        else rela(where, 8, 0, (d.s.section === null ? symAddr(d.s.name) : BigInt(d.o.sections[d.s.section].addr) + d.s.value) + d.r.add);
    }
    rel = off(relaPlt.addr);
    plt.forEach((name, k) => rela(gotPlt + 8 * (3 + k), 7, index(name), 0));

    const rel32 = (addr, target) => dv.setInt32(off(addr), target - (addr + 4), true);
    if (plt.length) {
        w64(gotPlt, dynamic);
        out.set([0xff, 0x35, 0, 0, 0, 0, 0xff, 0x25, 0, 0, 0, 0, 0x0f, 0x1f, 0x40, 0x00], off(pltAt));
        rel32(pltAt + 2, gotPlt + 8);
        rel32(pltAt + 8, gotPlt + 16);
        plt.forEach((name, k) => {
            const p = pltAt + 16 * (k + 1);
            out.set([0xff, 0x25, 0, 0, 0, 0, 0x68, 0, 0, 0, 0, 0xe9, 0, 0, 0, 0], off(p));
            rel32(p + 2, gotPlt + 8 * (3 + k));
            dv.setUint32(off(p) + 7, k, true);
            rel32(p + 12, pltAt);
            w64(gotPlt + 8 * (3 + k), p + 6); // la primera vez vuelve al trampolín, que llama al cargador
        });
    }
    if (exec) {
        out.set(START, off(startAt));
        rel32(startAt + 23, Number(symAddr('main')));
        rel32(startAt + 29, gotAt + 8 * got.indexOf('__libc_start_main'));
    }
    let d = off(dynamic);
    const dyn = (tag, v) => { dv.setBigUint64(d, BigInt(tag), true); dv.setBigUint64(d + 8, BigInt(v), true); d += 16; };
    neededAt.forEach((x) => dyn(1, x));
    if (rpath) dyn(29, rpathAt);
    if (init) {
        if (!defs.has(init)) throw new LinkError('undefined', `undefined reference to \`${init}'`, { symbol: init, file: inFile(objects[0]) });
        dyn(12, symAddr(init));
    }
    dyn(4, hash.addr);
    dyn(5, dynstr.addr);
    dyn(6, dynsym.addr);
    dyn(10, strings.length);
    dyn(11, 24);
    if (exec) dyn(21, 0);
    if (plt.length) { dyn(3, gotPlt); dyn(2, relaPlt.size); dyn(20, 7); dyn(23, relaPlt.addr); }
    if (relaDyn.size) { dyn(7, relaDyn.addr); dyn(8, relaDyn.size); dyn(9, 24); }
    dyn(0, 0);

    // Los huecos de cada sección.
    for (const o of objects) {
        for (const [k, sec] of o.sections.entries()) {
            for (const r of sec?.relocs ?? []) {
                const s = o.symbols[r.sym];
                let target = r.kind === 'got' ? BigInt(gotAt + 8 * got.indexOf(s.name)) : s.section === null ? symAddr(s.name) : s.section === 'abs' ? s.value : BigInt(o.sections[s.section].addr) + s.value;
                const where = sec.addr + r.at;
                target += r.add;
                try {
                    patch(dv, off(where), r.kind, r.kind === 'abs64' || r.kind === 'abs32' || r.kind === 'abs32s' ? target : target - BigInt(where), 0n);
                } catch (e) {
                    e.info = { symbol: s.name, file: inFile(o), loc: lineOf(o, k, r.at) };
                    throw e;
                }
            }
        }
    }

    // La cabecera y los segmentos.
    out.set([0x7f, 0x45, 0x4c, 0x46, 2, 1, 1, 0]);
    dv.setUint16(16, mode === 'exec' ? 2 : 3, true);
    dv.setUint16(18, 62, true);
    dv.setUint32(20, 1, true);
    dv.setBigUint64(24, BigInt(exec ? startAt : 0), true);
    dv.setBigUint64(32, 64n, true);
    dv.setUint16(52, 64, true);
    dv.setUint16(54, 56, true);
    dv.setUint16(56, phnum, true);
    dv.setUint16(58, 64, true);
    let ph = 64;
    const phdr = (type, flags, from2, size, mem = size, align = PAGE) => {
        dv.setUint32(ph, type, true);
        dv.setUint32(ph + 4, flags, true);
        [type === 0x6474e551 ? 0 : off(from2), from2, from2, size, mem, align].forEach((v, k) => dv.setBigUint64(ph + 8 + 8 * k, BigInt(v), true));
        ph += 56;
    };
    if (exec) { phdr(6, 4, base + 64, 56 * phnum, undefined, 8); phdr(3, 4, interp.addr, INTERP.length + 1, undefined, 1); }
    phdr(1, 4, base, roEnd - base);
    phdr(1, 5, pltAt, Math.max(textEnd - pltAt, 1));
    if (hasRo) phdr(1, 4, up(textEnd, PAGE), ro.end - up(textEnd, PAGE)); else phdr(0, 0, 0, 0, 0, 8);
    phdr(1, 6, rwStart, fileEnd - rwStart, Math.max(bss.end, bssAt) - rwStart);
    phdr(2, 6, dynamic, 16 * dynCount, undefined, 8);
    phdr(0x6474e551, 6, 0, 0, 0, 16);

    const info = boardInfo(objects);
    plt.forEach((name, k) => info.symbols.push({ name: `${name}@plt`, addr: pltAt + 16 * (k + 1), size: 0, label: true, plt: true }));
    if (exec) info.symbols.push({ name: '_start', addr: startAt, size: 0, label: true });
    return {
        format: 'elf64',
        shared,
        image: out,
        entry: exec ? startAt : null,
        main: exec ? Number(symAddr('main')) : null,
        ...info,
        segments: [{ vaddr: pltAt, size: textEnd - pltAt, flags: 5 }, ...(hasRo ? [{ vaddr: ro.list[0].addr, size: ro.end - ro.list[0].addr, flags: 4 }] : []), { vaddr: rwStart, size: Math.max(bss.end, bssAt) - rwStart, flags: 6 }],
        got: plt.map((name, k) => ({ name, addr: gotPlt + 8 * (3 + k) })),
        needed,
        exports,
    };
}

// ── PE: mingw ────────────────────────────────────────────────────────────────────────────────────────────

const PE_BASE64 = 0x140000000;

/** @param {{ objects: object[], dlls: { name: string, has(nombre): boolean }[] }} opts  las DLL, en el orden en que se buscan */
export function linkPe({ objects: files, dlls }) {
    const objects = readAll(files, 'coff');
    mapSpaces(objects);
    const defs = collect(objects);
    const undef = missing(objects, defs);
    if (!defs.has('main')) throw new LinkError('no-main', "undefined reference to `WinMain'", { file: inFile(objects[0]), windows: true });
    const imports = []; // { name, dll }
    const importOf = (name) => {
        const old = imports.findIndex((i) => i.name === name);
        if (old >= 0) return old;
        const dll = dlls.find((d) => d.has(name));
        return dll ? imports.push({ name, dll: dll.name }) - 1 : -1;
    };
    const jumps = [];
    for (const [name, uses] of undef) {
        if (name === '__main') continue;
        const plain = name.startsWith('__imp_') ? name.slice(6) : name;
        if (importOf(plain) < 0) throw undefinedError(name, uses);
        if (plain === name) jumps.push(name);
    }
    importOf('exit');
    imports.sort((a, b) => (a.dll < b.dll ? -1 : a.dll > b.dll ? 1 : 0));

    const base = PE_BASE64;
    const textAt = base + PAGE;
    // Lo que mingw pone antes de main: alinear, llamarla y salir con lo que devolvió.
    const stub = [0x48, 0x83, 0xec, 0x28, 0xe8, 0, 0, 0, 0, 0x89, 0xc1, 0xff, 0x15, 0, 0, 0, 0, 0xc3];
    const jumpAt = textAt + stub.length;
    const text = place(objects, (s) => s.x, jumpAt + 6 * jumps.length);
    const ro = place(objects, (s) => !s.x && !s.w, up(text.end, PAGE));
    const dataStart = up(ro.list.length ? ro.end : text.end, PAGE);
    const data = place(objects, (s) => !s.x && s.w && s.bytes, dataStart);
    const bss = place(objects, (s) => !s.x && s.w && !s.bytes, data.end);
    const idataAt = up(Math.max(bss.end, dataStart + 1), PAGE);
    // La tabla de importaciones: descriptores, nombres (lookup), casilleros (IAT) y los textos.
    const groups = [...new Set(imports.map((i) => i.dll))].map((dll) => ({ dll, list: imports.filter((i) => i.dll === dll) }));
    let p = idataAt + 20 * (groups.length + 1);
    p = up(p, 8);
    for (const g of groups) { g.lookup = p; p += 8 * (g.list.length + 1); }
    for (const g of groups) { g.iat = p; p += 8 * (g.list.length + 1); }
    for (const g of groups) {
        for (const i of g.list) { p = up(p, 2); i.hint = p; p += 2 + i.name.length + 1; }
        g.nameAt = p;
        p += g.dll.length + 1;
    }
    const idataEnd = p;
    const slot = (name) => { for (const g of groups) { const k = g.list.findIndex((i) => i.name === name); if (k >= 0) return g.iat + 8 * k; } return 0; };

    const mem = new Uint8Array(up(idataEnd, PAGE) - base);
    const dv = new DataView(mem.buffer);
    const off = (a) => a - base;
    for (const l of [text, ro, data]) for (const s of l.list) if (s.bytes) mem.set(s.bytes, off(s.addr));
    const symAddr = (name) => {
        const d = defs.get(name);
        if (d) return d.symbol.section === 'abs' ? d.symbol.value : BigInt(d.object.sections[d.symbol.section].addr) + d.symbol.value;
        if (name === '__main') return BigInt(textAt + stub.length - 1); // la de mingw no hace nada acá: un ret
        if (name.startsWith('__imp_')) return BigInt(slot(name.slice(6)));
        return BigInt(jumpAt + 6 * jumps.indexOf(name));
    };
    mem.set(stub, off(textAt));
    const rel32 = (addr, target) => dv.setInt32(off(addr), target - (addr + 4), true);
    rel32(textAt + 5, Number(symAddr('main')));
    rel32(textAt + 13, slot('exit'));
    jumps.forEach((name, k) => {
        mem.set([0xff, 0x25], off(jumpAt + 6 * k));
        rel32(jumpAt + 6 * k + 2, slot(name));
    });
    groups.forEach((g, k) => {
        const o = off(idataAt) + 20 * k;
        dv.setUint32(o, off(g.lookup), true);
        dv.setUint32(o + 12, off(g.nameAt), true);
        dv.setUint32(o + 16, off(g.iat), true);
        mem.set(enc.encode(g.dll), off(g.nameAt));
        g.list.forEach((i, j) => {
            dv.setBigUint64(off(g.lookup) + 8 * j, BigInt(off(i.hint)), true);
            dv.setBigUint64(off(g.iat) + 8 * j, BigInt(off(i.hint)), true);
            mem.set(enc.encode(i.name), off(i.hint) + 2);
        });
    });
    for (const o of objects) {
        for (const [k, sec] of o.sections.entries()) {
            for (const r of sec?.relocs ?? []) {
                const s = o.symbols[r.sym];
                const where = sec.addr + r.at;
                const target = (s.section === null ? symAddr(s.name) : s.section === 'abs' ? s.value : BigInt(o.sections[s.section].addr) + s.value) + r.add;
                try {
                    patch(dv, off(where), r.kind, r.kind === 'pc32' ? target - BigInt(where) : target, BigInt(base));
                } catch (e) {
                    e.info = { symbol: s.name, file: inFile(o), loc: lineOf(o, k, r.at) };
                    throw e;
                }
            }
        }
    }
    const parts = [
        { name: '.text', at: textAt, size: text.end - textAt, chars: 0x60000020 },
        ...(ro.list.length ? [{ name: '.rdata', at: up(text.end, PAGE), size: ro.end - up(text.end, PAGE), chars: 0x40000040 }] : []),
        ...(bss.end > dataStart ? [{ name: '.data', at: dataStart, size: bss.end - dataStart, init: data.end - dataStart, chars: 0xc0000040 }] : []),
        { name: '.idata', at: idataAt, size: idataEnd - idataAt, chars: 0xc0000040 },
    ];
    let ptr = 0x400;
    for (const s of parts) { s.raw = up(s.init ?? s.size, 0x200); s.ptr = s.raw ? ptr : 0; ptr += s.raw; }
    const out = new Uint8Array(ptr);
    const v = new DataView(out.buffer);
    out.set([0x4d, 0x5a]);
    v.setUint32(0x3c, 0x80, true);
    out.set([0x50, 0x45, 0, 0, 0x64, 0x86], 0x80);
    v.setUint16(0x86, parts.length, true);
    v.setUint16(0x94, 240, true);
    v.setUint16(0x96, 0x23, true);
    const o = 0x98;
    v.setUint16(o, 0x20b, true);
    v.setUint32(o + 4, parts[0].raw, true);
    v.setUint32(o + 16, off(textAt), true);
    v.setUint32(o + 20, off(textAt), true);
    v.setBigUint64(o + 24, BigInt(base), true);
    v.setUint32(o + 32, PAGE, true);
    v.setUint32(o + 36, 0x200, true);
    v.setUint16(o + 40, 5, true);
    v.setUint16(o + 48, 5, true);
    v.setUint16(o + 50, 2, true);
    v.setUint32(o + 56, mem.length, true);
    v.setUint32(o + 60, 0x400, true);
    v.setUint16(o + 68, 3, true);
    v.setBigUint64(o + 72, 0x200000n, true);
    v.setBigUint64(o + 80, 0x1000n, true);
    v.setBigUint64(o + 88, 0x100000n, true);
    v.setBigUint64(o + 96, 0x1000n, true);
    v.setUint32(o + 108, 16, true);
    v.setUint32(o + 120, off(idataAt), true);
    v.setUint32(o + 124, 20 * (groups.length + 1), true);
    parts.forEach((s, k) => {
        const h = o + 240 + 40 * k;
        out.set(enc.encode(s.name), h);
        v.setUint32(h + 8, s.size, true);
        v.setUint32(h + 12, off(s.at), true);
        v.setUint32(h + 16, s.raw, true);
        v.setUint32(h + 20, s.ptr, true);
        v.setUint32(h + 36, s.chars >>> 0, true);
        if (s.raw) out.set(mem.subarray(off(s.at), off(s.at) + Math.min(s.raw, mem.length - off(s.at))), s.ptr);
    });
    return {
        format: 'pe64',
        gui: false,
        image: out,
        entry: textAt,
        main: Number(symAddr('main')),
        ...boardInfo(objects),
        segments: parts.map((s) => ({ vaddr: s.at, size: s.size, flags: s.chars & 0x20000000 ? 5 : s.chars & 0x80000000 ? 6 : 4 })),
        needed: groups.map((g) => g.dll),
        exports: [],
    };
}
