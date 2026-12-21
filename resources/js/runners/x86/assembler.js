// El ensamblador de la Constelación (D139): la parte de fasm (fasm 1.73 y fasm2) que usa el curso, con el
// mismo resultado byte a byte. Varias pasadas hasta que las etiquetas no cambian (como fasm), macros de fasm2
// (macro / end macro, local), if / else, repeat, while, equ, y las macros de proc32.inc armadas por dentro
// (proc, locals, uses, stdcall, ccall) y de win32a.inc (library, import, api y las constantes de Windows). Arma el
// ejecutable: ELF o PE (como format/pe.inc de fasm2), de 32 o de 64 bits, o binario. En 64 bits, por dentro van
// también proc64.inc (fastcall, invoke, frame, proc), win64a.inc y prolijo.inc del curso (las tres secciones de
// siempre y la de recursos).

import { AsmError, Lin, REGS, SIZES, evaluate, evaluateCondition, splitArgs, stripComment, tokenize, parseNumber, stringValue } from './expr.js';
import { encode, isInstruction, parseOperand, le } from './encoder.js';
import { encode64 } from './encoder64.js';
import { floatBytes } from './simd.js';
import { EQUATES, EQUATES64, STRUCTS, STRUCTS64, API } from './windows-api.js';

export { AsmError };

const MAX_PASSES = 24;
const DATA = { db: 1, dw: 2, du: 2, dd: 4, dp: 6, df: 6, dq: 8, dt: 10 };
const RESERVE = { rb: 1, rw: 2, rd: 4, rp: 6, rf: 6, rq: 8, rt: 10 };
const ELF_BASE = 0x08048000n;
const ELF64_BASE = 0x400000n;
const PE_BASE = 0x400000n;
// Lo que el alumno incluye y ya viene armado por dentro (null: no hace falta nada más).
const BUILTIN_INCLUDES = {
    'macro/proc32.inc': null,
    'macro/import32.inc': null,
    'macro/proc64.inc': null,
    'macro/import64.inc': null,
    'win32a.inc': '__builtin win32a',
    'win64a.inc': '__builtin win64a',
    'api/kernel32.inc': '__builtin api kernel32',
    'api/user32.inc': '__builtin api user32',
};
// El talón de DOS que fasm2 pone adelante de todo .exe («This program cannot be run in DOS mode.»).
const DOS_STUB = [
    0x4d, 0x5a, 0x80, 0x00, 0x01, 0x00, 0x00, 0x00, 0x04, 0x00, 0x10, 0x00, 0xff, 0xff, 0x00, 0x00,
    0x40, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x40, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x80, 0x00, 0x00, 0x00,
    0x0e, 0x1f, 0xba, 0x0e, 0x00, 0xb4, 0x09, 0xcd, 0x21, 0xb8, 0x01, 0x4c, 0xcd, 0x21,
    ...new TextEncoder().encode('This program cannot be run in DOS mode.\r\n$'),
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
];
// Las secciones que junta prolijo.inc (los «area» virtuales del material).
const PRO_AREAS = { '.text': 'PRO_TEXTO', '.grim': 'PRO_TEXTO', '.idata': 'PRO_IMPORT', '.edata': 'PRO_EXPORT', '.reloc': null };
const SCN = { readable: 0x40000000, writeable: 0x80000000, writable: 0x80000000, executable: 0x20000000, discardable: 0x02000000, shareable: 0x10000000, code: 0x20, data: 0x40, udata: 0x80 };
const alignUp = (v, a) => Math.ceil(v / a) * a;
// Las direcciones que todavía no se saben (D139, fase 6): en un objeto, dónde va a quedar cada sección o cada nombre de
// afuera (extrn) lo decide el enlazador; en una DLL, dónde la cargue Windows. Mientras se ensambla, cada una lleva esta
// marca arriba (ningún número de un programa la tiene) y, en un objeto, el número de su sección en los bits 32 a 47.
const TAG = 0x7ab0n << 48n;
const EXTERN = 0x8000;
const PLT = 0x4000; // PLT.nombre y GOT.nombre: la función de afuera, por el trampolín o por su casillero
const GOT = 0x2000;
const externOf = (space) => space & ~(PLT | GOT);
const isTagged = (v) => v >> 48n === 0x7ab0n;
const spaceOf = (v) => Number((v >> 32n) & 0xffffn);
const offsetOf = (v) => BigInt.asIntN(32, v);
const untag = (v) => (isTagged(v) ? v - TAG : v);
const PLACE = [0x5a3c96e1n, 0x4b7d82c3n, 0x3c6ea5d7n, 0x2d5fb4e9n]; // lo que va en el hueco hasta encontrar dónde quedó (uno por dato: AVX lleva hasta cuatro)
const PLACE64 = 0x5a3c96e14b7d82c3n;

/** Un renglón del programa con su origen (para los errores y para marcar la línea en el tablero). */
class Line {
    constructor(text, file, line, from = null) {
        this.text = text;
        this.file = file;
        this.line = line;
        this.from = from; // el renglón que invocó la macro (el del archivo del alumno)
    }

    get origin() {
        let l = this;
        while (l.from) l = l.from;
        return l;
    }
}

/**
 * Ensambla un programa.
 * @param {string} source
 * @param {{ name?: string, files?: (path: string) => string|null }} opts
 */
export function assemble(source, opts = {}) {
    const asm = new Assembler(opts);
    return asm.run(source);
}

class Assembler {
    constructor({ name = 'main.asm', files = () => null, stamp } = {}) {
        this.name = name;
        // La fecha del .exe (TimeDateStamp): la hora de ahora, como fasm, o la que se pida (para comparar con fasm2).
        this.stamp = stamp ?? Math.floor(Date.now() / 1000);
        this.files = files;
        this.prev = new Map(); // los símbolos de la pasada anterior
        this.prevUsed = new Set();
        this.longSites = new Set();
        this.uniq = 0;
    }

    run(source) {
        const lines = this.read(source, this.name, null);
        let result;
        for (let pass = 1; pass <= MAX_PASSES; pass++) {
            this.pass = pass;
            const phnum = this.prevPhnum ?? 1;
            const pro = JSON.stringify(Object.values(this.prevPro ?? {}).map(String));
            // Cambió dónde empiezan las secciones: las etiquetas de la pasada anterior no están a la misma distancia,
            // y con eso no se decide si un salto corto alcanza.
            this.shifted = pass > 1 && (phnum !== this.phnumUsed || pro !== this.proUsed);
            this.phnumUsed = phnum;
            this.proUsed = pro;
            result = this.onePass(lines);
            const count = this.format === 'pe' ? this.pe.table.length : this.segments.length;
            const stable = pass > 1 && !this.changed && !this.shifted && count === this.phnumUsed;
            this.prev = this.sym;
            this.prevUsed = this.used;
            this.prevAnon = this.anon;
            this.prevPhnum = count;
            if (this.format === 'pe' && !!this.hasFixups !== !!this.prevHasFixups) {
                this.prevHasFixups = !!this.hasFixups;
                continue;
            }
            if (stable) break;
            if (pass === MAX_PASSES) throw this.fail(new AsmError('passes', 'code cannot be generated.'), lines[lines.length - 1]);
        }
        // Lo que quedó sin definir en la última pasada es un error de verdad.
        if (this.firstUndefined) throw this.firstUndefined;
        return result;
    }

    // ── Leer los archivos (con include) ──────────────────────────────────────────────────────────────────

    read(text, file, from, depth = 0) {
        if (depth > 16) throw this.fail(new AsmError('include', 'too many nested includes.'), from);
        const out = [];
        const raw = text.replace(/\r/g, '').split('\n');
        for (let i = 0; i < raw.length; i++) {
            let t = stripComment(raw[i]);
            let n = i;
            // un \ al final sigue en el renglón de abajo
            while (/\\\s*$/.test(t) && n + 1 < raw.length) {
                t = t.replace(/\\\s*$/, ' ') + stripComment(raw[++n]);
            }
            const line = new Line(t, file, i + 1);
            const m = /^\s*include\s+(['"])(.*)\1\s*$/i.exec(t);
            if (m) {
                const path = this.resolve(file, m[2]);
                const key = m[2].replace(/\\/g, '/').toLowerCase();
                if (/(^|\/)prolijo\.inc$/.test(key)) {
                    out.push(new Line('__builtin prolijo', file, i + 1));
                    i = n;
                    continue;
                }
                if (key in BUILTIN_INCLUDES) {
                    if (BUILTIN_INCLUDES[key]) out.push(new Line(BUILTIN_INCLUDES[key], file, i + 1));
                    i = n;
                    continue;
                }
                const content = this.files(path) ?? this.files(m[2]);
                if (content === null || content === undefined) {
                    throw this.fail(new AsmError('include', `source file '${m[2]}' not found.`, { file: m[2] }), line);
                }
                out.push(...this.read(content, path, line, depth + 1));
            } else out.push(line);
            i = n;
        }
        return out;
    }

    resolve(from, rel) {
        rel = rel.replace(/\\/g, '/');
        if (rel.startsWith('/')) return rel;
        const dir = from.includes('/') ? from.slice(0, from.lastIndexOf('/') + 1) : '';
        const parts = [];
        for (const p of (dir + rel).split('/')) {
            if (p === '.' || p === '') continue;
            if (p === '..' && parts.length && parts[parts.length - 1] !== '..') parts.pop();
            else parts.push(p);
        }
        return (dir.startsWith('/') ? '/' : '') + parts.join('/');
    }

    fail(e, line) {
        if (!(e instanceof AsmError)) {
            const x = new AsmError('internal', String(e.message ?? e));
            x.stack = e.stack;
            e = x;
        }
        if (!e.loc && line) {
            const o = line.origin;
            e.loc = { file: o.file, line: o.line, text: o.text.trim(), inner: line !== o ? { file: line.file, line: line.line, text: line.text.trim() } : null };
        }
        return e;
    }

    // ── Una pasada ───────────────────────────────────────────────────────────────────────────────────────

    onePass(lines) {
        this.sym = new Map();
        this.used = new Set();
        this.anon = [];
        this.equs = new Map();
        this.macros = new Map();
        this.changed = false;
        this.unknownUsed = false;
        this.firstUndefined = null;
        this.site = 0;
        this.uniq = 0;
        this.scope = '';
        this.format = null;
        this.bits = 32;
        this.entry = null;
        this.segments = [];
        this.lineMap = [];
        this.proc = null;
        this.win32 = false;
        this.equates = EQUATES;
        this.pe = null;
        this.pro = null;
        this.virtuals = [];
        this.frame = null;
        this.frames = [];
        this.structs = new Map(); // las estructuras del programa (struct … ends)
        this.layouts = new Map();
        this.structOpen = null;
        this.globals = []; // public y extrn, en el orden del archivo
        this.prevFixups = this.fixups ?? [];
        this.fixups = [];
        this.orgs = []; // cada «org» de un binario: su dirección y dónde empieza en el archivo
        this.bare = false; // ¿pidió un binario? (sin eso, es que se olvidó el format)
        this.newFormat('binary');
        this.exec(lines);
        const last = lines[lines.length - 1];
        if (this.proc) throw this.fail(new AsmError('missing-end', 'missing end directive.'), last);
        if (this.pro) this.pro.dll ? this.closeProDll(last) : this.closePro(last);
        if (this.fixups.length !== this.prevFixups.length || this.fixups.some((f, k) => f.rva !== this.prevFixups[k].rva)) this.changed = true;
        return this.output();
    }

    newFormat(kind, opts = {}) {
        this.format = kind;
        this.segments = [];
        if (kind === 'elf') {
            this.bits = opts.bits ?? 32;
            this.abi = opts.abi ?? 0;
            const phnum = this.phnumUsed ?? 1;
            const header = this.bits === 64 ? 64 + 56 * phnum : 52 + 32 * phnum;
            this.seg = { flags: 7, fileOff: 0, vaddr: this.bits === 64 ? ELF64_BASE : ELF_BASE, bytes: [], init: header, reserved: false, headerSize: header };
            this.seg.bytes.length = header;
            this.seg.bytes.fill(0);
            this.segments.push(this.seg);
            this.seg.empty = true;
        } else if (kind === 'pe') {
            // Como format/pe.inc: talón de DOS, cabecera PE, tabla de secciones (con la cantidad de la pasada
            // anterior) y la primera sección (.flat, si nadie pide otra) en la página que sigue.
            this.bits = opts.bits ?? 32;
            if (opts.dll) opts = { ...opts, base: opts.base + TAG };
            const nsec = Math.max(1, this.phnumUsed ?? 1);
            const headersEnd = 0x80 + 24 + (this.bits === 64 ? 0xf0 : 0xe0) + 40 * nsec;
            const sizeOfHeaders = alignUp(headersEnd, 0x200);
            const firstRva = alignUp(headersEnd, 0x1000);
            this.pe = {
                ...opts, nsec, sizeOfHeaders, firstRva, table: [], defined: false, dirs: Array.from({ length: 16 }, () => ({ rva: 0, size: 0 })),
                open: [], codeSize: 0, codeBase: 0, dataSize: 0, dataBase: 0, bssSize: 0, fileOffset: sizeOfHeaders,
            };
            this.seg = { name: '.flat', chars: 0xe0000000, flags: 7, fileOff: sizeOfHeaders, vaddr: opts.base + BigInt(firstRva), bytes: [], init: 0 };
            this.segments.push(this.seg);
        } else if (kind === 'object') {
            this.bits = 64;
            this.object = opts.object;
            this.seg = this.objectSection('.flat', opts.object === 'coff' ? 0xe0000060 : 7, 1, opts.object === 'coff' ? 4 : 8);
            this.seg.implicit = true;
            this.segments.push(this.seg);
        } else {
            this.bits = 16;
            this.seg = { flags: 7, fileOff: 0, vaddr: 0n, bytes: [], init: 0 };
            this.segments.push(this.seg);
        }
    }

    objectSection(name, flags, space, align) {
        return { name, flags, space, align, fileOff: 0, vaddr: TAG + (BigInt(space) << 32n), bytes: [], init: 0, relocs: [], order: this.globals.length };
    }

    get here() {
        return this.seg.vaddr + BigInt(this.seg.bytes.length);
    }

    // ── Símbolos ─────────────────────────────────────────────────────────────────────────────────────────

    fullName(name) {
        if (name.startsWith('..')) return name.slice(1);
        if (name.startsWith('.')) return this.scope + name;
        return name;
    }

    define(name, value, { size = 0, label = true, line, redefinable = false, real = false } = {}) {
        const full = this.fullName(name);
        if (!/^[A-Za-z_.?@$][\w.?@$#!]*$/.test(full) || REGS[full.toLowerCase()]) {
            throw new AsmError('invalid-name', `invalid name.`, { symbol: name });
        }
        const old = this.sym.get(full);
        if (old && !(redefinable && old.redefinable)) {
            throw new AsmError('redefined', `definition of '${name}' in conflict with already defined symbol.`, { symbol: name });
        }
        const v = value instanceof Lin ? value : Lin.of(value);
        const entry = { v, size, real, label, redefinable, line, count: (old?.count ?? 0) + 1 };
        this.sym.set(full, entry);
        if (label && !name.startsWith('.') && !name.includes('?')) this.scope = full;
        const prev = this.prev.get(full);
        if (entry.count === 1 && (!prev || prev.v.k !== v.k || prev.count !== 1)) this.changed = true;
        return full;
    }

    lookup(name) {
        // @b / @f / @r: las etiquetas anónimas @@
        const low = name.toLowerCase();
        if (low === '@b' || low === '@r') {
            if (!this.anon.length) throw new AsmError('undefined', `symbol '${name}' is undefined or out of scope.`, { symbol: name });
            return Lin.of(this.anon[this.anon.length - 1]);
        }
        if (low === '@f') {
            const v = this.prevAnon?.[this.anon.length];
            if (v === undefined) { this.unknownUsed = true; const l = Lin.of(this.here); l.unknown = true; return l; }
            return Lin.of(v);
        }
        const candidates = [];
        if (this.proc?.own.has(name)) candidates.push(this.proc.name + '.' + name);
        candidates.push(this.fullName(name));
        for (const full of candidates) {
            const cur = this.sym.get(full);
            if (cur) {
                this.used.add(full);
                return this.withSize(cur);
            }
        }
        for (const full of candidates) {
            const prev = this.prev.get(full);
            if (prev && prev.count === 1) {
                this.used.add(full);
                return this.withSize(prev);
            }
        }
        // struct: sizeof.RECT, sizeof.RECT.left y RECT.top (a cuánto está el campo del comienzo)
        const field = this.structValue(name);
        if (field !== null) return Lin.of(BigInt(field));
        // Las constantes de win32a.inc (STD_OUTPUT_HANDLE, MB_OK…)
        if (this.win32 && Object.hasOwn(this.equates, name)) return Lin.of(BigInt(this.equates[name]));
        // Todavía no existe: puede estar más abajo. Se sigue con un valor de prueba y se avisa al final.
        this.unknownUsed = true;
        this.lineUnknown = true;
        if (!this.firstUndefined) this.firstUndefined = this.fail(new AsmError('undefined', `symbol '${name}' is undefined or out of scope.`, { symbol: name }), this.curLine);
        this.used.add(this.fullName(name));
        const l = Lin.of(this.here);
        l.unknown = true;
        return l;
    }

    // ── struct (macro/struct.inc) ────────────────────────────────────────────────────────────────────────

    structOf(name) {
        const own = this.structs.get(name);
        if (own) return own;
        const all = this.equates === EQUATES64 ? STRUCTS64 : STRUCTS;
        return this.win32 && Object.hasOwn(all, name) ? all[name] : null;
    }

    /** Los campos de una estructura: nombre, dónde empieza, cuánto mide y con qué se llena. */
    structLayout(name) {
        const known = this.layouts.get(name);
        if (known) return known;
        const out = { fields: [], size: 0 };
        for (const text of this.structOf(name)) {
            const m = /^(?:([A-Za-z_]\w*)\s+)?(\S+)(?:\s+(.*))?$/.exec(/^(d[bwdqpu]|r[bwdqp])\b/i.test(text.trim()) ? text.trim().replace(/^/, ' ').trimStart() : text.trim());
            let [, field, type, value] = m;
            if (field && /^(d[bwdqpu]|r[bwdqp])$/i.test(field)) [field, type, value] = [null, field, `${type} ${value ?? ''}`.trim()];
            const low = type.toLowerCase();
            let size;
            let unit;
            if (low in RESERVE) { unit = RESERVE[low]; size = unit * Number(this.num(value).k); value = '?'; }
            else if (low in DATA) {
                unit = DATA[low];
                const dup = /^(.*?)\bdup\b/i.exec(value ?? '');
                const t = tokenize(value ?? '?');
                size = dup ? unit * Number(this.num(dup[1]).k) : t.length === 1 && t[0].t === 'str' ? t[0].v.length : unit * splitArgs(value ?? '?').length;
            } else if (this.structOf(type)) size = unit = this.structLayout(type).size;
            else throw new AsmError('illegal', 'illegal instruction.', { word: type });
            out.fields.push({ field, type, low, value, unit, size, at: out.size });
            out.size += size;
        }
        this.layouts.set(name, out);
        return out;
    }

    structValue(name) {
        const m = /^(sizeof\.)?([A-Za-z_]\w*)(?:\.(.+))?$/.exec(name);
        if (!m || (!m[1] && !m[3]) || !this.structOf(m[2])) return null;
        let layout = this.structLayout(m[2]);
        if (!m[3]) return layout.size;
        let at = 0;
        let found = null;
        for (const part of m[3].split('.')) {
            found = layout?.fields.find((f) => f.field === part);
            if (!found) return null;
            at += found.at;
            layout = this.structOf(found.type) ? this.structLayout(found.type) : null;
        }
        return m[1] ? found.size : at;
    }

    /** nombre ESTRUCTURA valor, valor, … (o campo:valor): deja el lugar, lo llena y nombra cada campo. */
    structInstance(name, type, args, line) {
        const { fields, size } = this.structLayout(type);
        const start = this.here;
        if (name) this.define(name, start, { size, line });
        const full = name ? this.fullName(name) : '';
        const scope = this.scope;
        const values = args.trim() ? splitArgs(args) : [];
        const named = fields.filter((f) => f.field);
        const given = new Map();
        values.forEach((v, k) => {
            const m = /^\s*([A-Za-z_]\w*)\s*:\s*(.*)$/.exec(v);
            const f = m && named.find((x) => x.field === m[1]) ? m[1] : named[k]?.field;
            if (!f) throw new AsmError('struct-args', 'excess arguments.', { word: type });
            given.set(f, (f === m?.[1] ? m[2] : v).trim().replace(/^<([\s\S]*)>$/, '$1'));
        });
        for (const f of fields) {
            const before = this.seg.bytes.length;
            const value = (f.field && given.get(f.field)) || null;
            if (name && f.field) {
                if (!this.structOf(f.type)) this.define(`${full}.${f.field}`, this.here, { size: f.unit, line });
                this.scope = scope;
            }
            if (this.structOf(f.type)) this.structInstance(name && f.field ? `${full}.${f.field}` : null, f.type, value ?? f.value ?? '', line);
            else if (!value && (!f.value || /^\?$|dup\s*\(\s*\?\s*\)$/i.test(f.value))) this.reserve(f.size);
            else this.data(f.unit, value ?? f.value, f.low === 'du', line);
            const used = this.seg.bytes.length - before;
            if (used > f.size) throw new AsmError('struct-long', `value too long to fit in ${f.field}.`, { word: f.field });
            if (used < f.size) this.reserve(f.size - used);
        }
        this.scope = scope;
    }

    withSize(entry) {
        const l = new Lin(entry.v.k, { ...entry.v.regs });
        l.sized = entry.size;
        l.unknown = entry.v.unknown;
        l.real = entry.v.real;
        return l;
    }

    ev(toks, opts = {}) {
        return evaluate(toks, (n) => this.lookup(n), { here: this.here, base: this.seg.org ?? this.seg.vaddr, regs: opts.regs });
    }

    num(text) {
        const v = this.ev(tokenize(text));
        if (!v.isConst) throw new AsmError('invalid-arg', 'invalid argument.');
        return v;
    }

    // ── Emitir bytes ─────────────────────────────────────────────────────────────────────────────────────

    emit(bytes, line) {
        if (this.seg.empty) this.seg.empty = false;
        if (line && bytes.length) {
            const o = line.origin;
            this.lineMap.push({ addr: this.here, size: bytes.length, file: o.file, line: o.line, text: line.text.trim(), inner: line !== o ? line.line : null, innerFile: line !== o ? line.file : null });
        }
        for (const b of bytes) this.seg.bytes.push(b);
        this.seg.init = this.seg.bytes.length;
    }

    // align de fasm2: «rb» hasta el próximo múltiplo (ceros en el archivo si después viene algo).
    alignTo(a) {
        const pad = Number((BigInt(a) - (this.here % BigInt(a))) % BigInt(a));
        this.reserve(pad);
    }

    reserve(count, fill = 0) {
        if (count < 0) throw new AsmError('value', 'value out of range.');
        if (count > 64 * 1024 * 1024) throw new AsmError('memory', 'out of memory.');
        for (let i = 0; i < count; i++) this.seg.bytes.push(fill);
    }

    // ── Ejecutar renglones ───────────────────────────────────────────────────────────────────────────────

    substitute(text) {
        // RVA x (format/pe.inc): la dirección relativa a la base de la imagen
        if (this.format === 'pe' && /\brva\b/i.test(text)) text = replaceIdents(text, (id) => (id.toLowerCase() === 'rva' ? `-${this.pe.base} +` : undefined));
        if (!this.equs.size) return text;
        return replaceIdents(text, (id) => this.equs.get(id));
    }

    exec(lines) {
        const ifs = []; // { active, done, parentActive }
        let i = 0;
        while (i < lines.length) {
            const line = lines[i];
            this.curLine = line;
            const raw = line.text.trim();
            if (!raw) { i++; continue; }
            const kw = firstWords(raw);
            try {
                // if / else / end if (también cuando se saltea)
                if (kw[0] === 'if') {
                    const active = !ifs.length || ifs[ifs.length - 1].active;
                    const cond = active ? this.cond(raw.slice(raw.search(/if/i) + 2)) : false;
                    ifs.push({ active: active && cond, done: cond, parentActive: active });
                    i++;
                    continue;
                }
                if (kw[0] === 'else') {
                    const top = ifs[ifs.length - 1];
                    if (!top) throw new AsmError('syntax', 'unexpected instruction.');
                    if (kw[1] === 'if') {
                        const c = top.parentActive && !top.done ? this.cond(raw.replace(/^\s*else\s+if/i, '')) : false;
                        top.active = c;
                        top.done = top.done || c;
                    } else {
                        top.active = top.parentActive && !top.done;
                        top.done = true;
                    }
                    i++;
                    continue;
                }
                if (kw[0] === 'end' && kw[1] === 'if') {
                    if (!ifs.length) throw new AsmError('syntax', 'unexpected instruction.');
                    ifs.pop();
                    i++;
                    continue;
                }
                if (ifs.length && !ifs[ifs.length - 1].active) {
                    // Saltear bloques enteros (una macro adentro de un if falso no se define).
                    const block = blockKind(kw);
                    if (block) i = this.skipBlock(lines, i, block);
                    else i++;
                    continue;
                }
                const block = blockKind(kw);
                if (block) {
                    const end = this.findEnd(lines, i, block);
                    this.block(block, raw, lines.slice(i + 1, end), line);
                    i = end + 1;
                    continue;
                }
                this.statement(this.substitute(line.text), line);
            } catch (e) {
                throw this.fail(e, line);
            }
            i++;
        }
        if (ifs.length) throw this.fail(new AsmError('missing-end', 'missing end directive.'), lines[lines.length - 1]);
    }

    cond(text) {
        const toks = tokenize(this.substitute(text));
        return evaluateCondition(toks, (n) => this.lookup(n), { here: this.here, base: this.seg.vaddr }, {
            defined: (n) => this.sym.has(this.fullName(n)) || this.prev.has(this.fullName(n)) || (this.win32 && Object.hasOwn(this.equates, n)) || (this.pro && n in this.pro.areas),
            used: (n) => this.pass === 1 || this.prevUsed.has(this.fullName(n)) || this.used.has(this.fullName(n)),
        });
    }

    findEnd(lines, i, kind) {
        let depth = 0;
        for (let j = i; j < lines.length; j++) {
            const kw = firstWords(lines[j].text.trim());
            if (blockKind(kw) === kind) depth++;
            else if (isEnd(kw, kind)) {
                depth--;
                if (depth === 0) return j;
            }
        }
        throw this.fail(new AsmError('missing-end', 'missing end directive.'), lines[i]);
    }

    skipBlock(lines, i, kind) {
        return this.findEnd(lines, i, kind) + 1;
    }

    block(kind, raw, body, line) {
        if (kind === 'macro') {
            const m = /^\s*macro\s+([^\s]+)\s*(.*)$/i.exec(raw);
            if (!m) throw new AsmError('syntax', 'invalid macro definition.');
            const name = m[1].replace(/[?!:]+$/, '');
            const params = m[2].trim() ? splitArgs(m[2]).map(parseParam) : [];
            this.macros.set(m[1].endsWith('?') ? name.toLowerCase() : name, { name, params, body, ci: m[1].endsWith('?') });
            return;
        }
        if (kind === 'repeat') {
            const args = splitArgs(raw.replace(/^\s*repeat\s+/i, ''));
            const count = Number(this.num(args[0]).k);
            const vars = args.slice(1).map((a) => {
                const [n, start] = a.split(':').map((s) => s.trim());
                return { n, start: start !== undefined ? Number(this.num(start).k) : 1 };
            });
            if (count > 100000) throw new AsmError('value', 'value out of range.');
            for (let k = 0; k < count; k++) {
                const map = new Map([['%', String(k + 1)], ...vars.map((v) => [v.n, String(v.start + k)])]);
                this.exec(body.map((l) => new Line(replaceIdents(l.text, (id) => map.get(id), true), l.file, l.line, l.from ?? line)));
            }
            return;
        }
        if (kind === 'while') {
            const text = raw.replace(/^\s*while\s+/i, '');
            let k = 0;
            while (this.cond(text)) {
                if (++k > 100000) throw new AsmError('value', 'too many repetitions.');
                const map = new Map([['%', String(k)]]);
                this.exec(body.map((l) => new Line(replaceIdents(l.text, (id) => map.get(id), true), l.file, l.line, l.from ?? line)));
            }
            return;
        }
        if (kind === 'iterate' || kind === 'irp') {
            const args = splitArgs(raw.replace(/^\s*(iterate|irp)\s+/i, ''));
            const v = args[0];
            const items = args.slice(1);
            items.forEach((item, k) => {
                const map = new Map([[v, item], ['%', String(k + 1)], ['%%', String(items.length)]]);
                this.exec(body.map((l) => new Line(replaceIdents(l.text, (id) => map.get(id), true), l.file, l.line, l.from ?? line)));
            });
            return;
        }
        if (kind === 'proc') return this.procBlock(raw, body, line);
        if (kind === 'locals') return; // ya se leyeron al abrir el proc
    }

    // ── Una orden o directiva ────────────────────────────────────────────────────────────────────────────

    statement(text, line) {
        let toks = tokenize(text);
        if (!toks.length) return;
        if (this.structOpen) {
            const { name, fields } = this.structOpen;
            if (!/^\s*ends\s*$/i.test(text)) { fields.push(text.trim().replace(/\s+/g, ' ')); return; }
            this.structs.set(name, fields);
            this.structOpen = null;
            return;
        }

        // etiqueta:  (y lo que siga en el mismo renglón)
        if (toks.length >= 2 && toks[0].t === 'id' && toks[1].t === 'op' && toks[1].v === ':' && !(toks[2]?.t === 'op' && toks[2].v === '=') && !(toks[0].v.toLowerCase() in SIZES)) {
            const name = toks[0].v;
            if (name === '@@') this.anon.push(this.here);
            else this.define(name, this.here, { line });
            const rest = text.slice(text.indexOf(':') + 1);
            if (rest.trim()) this.statement(rest, line);
            return;
        }

        const word = toks[0].t === 'id' ? toks[0].v : '';
        const low = word.toLowerCase();
        const rest = () => text.slice(text.toLowerCase().indexOf(low) + low.length).trim();

        // Macros del alumno (pueden llamarse igual que una orden)
        const macro = this.macros.get(word) ?? (this.macros.get(low)?.ci ? this.macros.get(low) : null);
        if (word && macro) return this.callMacro(macro, rest(), line);

        // nombre = valor / nombre equ texto / nombre db … / nombre rb …
        if (toks.length >= 2 && toks[0].t === 'id' && !isInstruction(word) && !isDirective(low)) {
            const second = toks[1];
            const sl = second.t === 'id' ? second.v.toLowerCase() : second.t === 'op' ? second.v : '';
            const colonEq = sl === ':' && toks[2]?.t === 'op' && toks[2].v === '=';
            if (sl === '=' || colonEq) {
                const exprText = colonEq ? text.slice(text.indexOf('=', text.indexOf(':')) + 1) : text.slice(text.indexOf(second.v) + second.v.length);
                const v = this.ev(tokenize(exprText), { regs: true });
                this.define(word, v, { label: false, redefinable: !colonEq, line });
                return;
            }
            if (sl === 'equ' || sl === 'reequ') {
                this.equs.set(word, text.slice(text.toLowerCase().indexOf('equ') + 3).trim());
                return;
            }
            if (sl in DATA || sl in RESERVE) {
                const real = /(^|[\s,(-])\d+\.\d/.test(text.replace(/'[^']*'|"[^"]*"/g, '')); // dd 9.8: el tablero lo muestra con coma
                this.define(word, this.here, { size: DATA[sl] ?? RESERVE[sl], real, line });
                return this.statement(text.slice(text.indexOf(second.raw, text.indexOf(word) + word.length)), line);
            }
            if (this.structOf(second.v)) return this.structInstance(word, second.v, text.slice(text.indexOf(second.v, text.indexOf(word) + word.length) + second.v.length), line);
            if (sl === 'label') {
                // nombre label dword (no es la sintaxis de fasm, pero por si acaso)
            }
        }

        // define nombre texto
        if (low === 'define') {
            const m = /^\s*define\s+(\S+)\s+(.*)$/i.exec(text);
            if (m) this.equs.set(m[1], m[2].trim());
            return;
        }
        if (low === 'restore' || low === 'purge') return;

        if (low === 'format') return this.formatDirective(rest());
        if (low === 'entry') {
            this.entry = this.num(rest());
            return;
        }
        if (low === 'struct' && this.win32) { this.structOpen = { name: rest().trim(), fields: [] }; return; }
        if (word && this.structOf(word)) return this.structInstance(null, word, rest(), line);
        if (low === 'public' || low === 'extrn') return this.globalDirective(low, rest(), line);
        if (this.win32 && low === 'export') return this.exportBuiltin(splitArgs(rest()).map((a) => a.trim()), line);
        if (low === 'segment') return this.segmentDirective(rest(), line);
        if (low === 'section') return this.sectionDirective(rest(), line);
        if (low === '__builtin') return this.builtinInclude(rest(), line);
        if (this.win32 && low === 'library') return this.libraryBuiltin(rest(), line);
        if (this.win32 && low === 'import') {
            const args = splitArgs(rest());
            const pairs = [];
            for (let k = 1; k < args.length; k += 2) pairs.push([args[k].trim(), (args[k + 1] ?? '').trim()]);
            return this.importBuiltin(args[0].trim(), pairs, line);
        }
        if (this.win32 && low === 'api') return this.apiBuiltin(splitArgs(rest()).map((a) => a.trim()), line);
        if (low === 'virtual') return this.openVirtual(rest());
        if (low === 'end' && /^virtual$/i.test(rest())) {
            if (!this.virtuals.length) throw new AsmError('syntax', 'unexpected instruction.');
            this.seg = this.virtuals.pop();
            return;
        }
        if (low === 'use32') { this.bits = 32; return; }
        if (low === 'use16') { this.bits = 16; this.bare = true; return; }
        if (low === 'use64') { this.bits = 64; return; }
        if (low === 'org') {
            const v = this.num(rest());
            this.seg.vaddr = v.k - BigInt(this.seg.bytes.length);
            this.seg.org = v.k; // de acá en más, $$ es esta dirección
            this.orgs.push({ addr: v.k, at: this.seg.bytes.length });
            return;
        }
        if (low === 'label') {
            const m = /^\s*label\s+(\S+)(?:\s*:\s*(\S+)|\s+(\S+))?(?:\s+at\s+(.*))?$/i.exec(text);
            if (!m) throw new AsmError('syntax', 'invalid argument.');
            const sz = (m[2] ?? m[3] ?? '').toLowerCase();
            const at = m[4] ? this.ev(tokenize(m[4]), { regs: true }) : this.here;
            this.define(m[1], at, { size: SIZES[sz] ?? (parseNumber(sz) !== null ? Number(parseNumber(sz)) : 0), line });
            return;
        }
        if (low === 'align') {
            const a = Number(this.num(rest()).k);
            if (a <= 0 || (a & (a - 1))) throw new AsmError('value', 'value out of range.');
            this.alignTo(a);
            return;
        }
        if (low === 'display') {
            this.displayed = (this.displayed ?? '') + splitArgs(rest()).map((a) => {
                const t = tokenize(a);
                return t.length === 1 && t[0].t === 'str' ? t[0].v : String.fromCharCode(Number(this.num(a).k));
            }).join('');
            return;
        }
        if (low === 'err') throw new AsmError('err', rest().replace(/^['"]|['"]$/g, '') || 'error.');
        if (low === 'assert') {
            if (!this.cond(rest())) throw new AsmError('assert', 'assertion failed.');
            return;
        }
        if (low === 'local') throw new AsmError('syntax', 'unexpected instruction.');

        if (low in DATA) return this.data(DATA[low], rest(), low === 'du', line);
        if (low in RESERVE) {
            const count = Number(this.num(rest()).k);
            this.reserve(count * RESERVE[low]);
            return;
        }
        if (low === 'times') return this.times(rest(), line);
        if (low === 'file') throw new AsmError('illegal', 'illegal instruction.', { why: 'file' });

        if (this.bits === 64) {
            // proc64: fastcall, invoke y frame
            if (low === 'fastcall') return this.fastcall(splitArgs(rest()), false, line);
            if (low === 'invoke' || low === 'cinvoke') return this.fastcall(splitArgs(rest()), true, line);
            if (low === 'stdcall' || low === 'ccall') throw new AsmError('only32', 'illegal instruction.', { word: low });
            if (low === 'frame') return this.openFrame(line);
            if (low === 'endf' || (low === 'end' && /^frame$/i.test(rest()))) return this.closeFrame(line);
        }
        // proc32: lo de adentro del proc
        if (low === 'stdcall' || low === 'ccall' || low === 'invoke' || low === 'cinvoke') return this.callMacroBuiltin(low, rest(), line);
        if (this.proc && (low === 'ret' || low === 'retn') && low === 'ret' && !rest()) return this.epilogue(line);
        if (low === 'endp') throw new AsmError('syntax', 'unexpected instruction.');
        if (low === 'locals' || low === 'endl') return;

        if (!word) throw new AsmError('syntax', 'illegal instruction.');
        if (!isInstruction(low)) throw new AsmError('illegal', 'illegal instruction.', { word });
        return this.instruction(low, rest(), line);
    }

    /** times 510-($-$$) db 0: la cuenta termina donde empieza una orden (dos nombres seguidos, sin operador en el medio). */
    times(text, line) {
        const toks = tokenize(text);
        const OPERATORS = new Set(['shl', 'shr', 'mod', 'and', 'or', 'xor', 'not', 'bsf', 'bsr', 'bappend']);
        let depth = 0;
        let at = 0;
        for (let k = 0; k < toks.length; k++) {
            const { t, v, raw } = toks[k];
            at = text.indexOf(raw, at);
            const before = toks[k - 1];
            const ended = before && (before.t !== 'op' ? !(before.t === 'id' && OPERATORS.has(before.v.toLowerCase())) : before.v === ')');
            if (!depth && ended && ((t === 'id' && !OPERATORS.has(v.toLowerCase())) || (t === 'op' && v === ':'))) {
                const n = this.num(text.slice(0, at));
                if (n.k < 0n && !n.unknown) throw new AsmError('times', 'value out of range.', { over: Number(-n.k) });
                const count = Number(n.k < 0n ? 0n : n.k);
                if (count > 64 * 1024 * 1024) throw new AsmError('memory', 'out of memory.');
                const what = text.slice(at + (v === ':' ? 1 : 0));
                for (let c = 1; c <= count; c++) this.statement(replaceIdents(what, (id) => (id === '%' ? String(c) : undefined), true), line);
                return;
            }
            if (t === 'op' && v === '(') depth++;
            if (t === 'op' && v === ')') depth--;
            at += raw.length;
        }
        throw new AsmError('syntax', 'missing instruction.');
    }

    instruction(m, args, line) {
        // prefijos en el mismo renglón: rep movsb, lock xadd…
        const PREF = { rep: 0xf3, repe: 0xf3, repz: 0xf3, repne: 0xf2, repnz: 0xf2, lock: 0xf0 };
        if (m in PREF) {
            const toks = tokenize(args);
            if (!toks.length || toks[0].t !== 'id') return this.emit([PREF[m]], line);
            const inner = toks[0].v.toLowerCase();
            const innerArgs = args.slice(args.toLowerCase().indexOf(inner) + inner.length).trim();
            const save = this.seg.bytes.length;
            this.emit([PREF[m]], line);
            try {
                return this.instruction(inner, innerArgs, line);
            } catch (e) {
                this.seg.bytes.length = save;
                throw e;
            }
        }
        if (this.bits === 16 && !this.bare) throw new AsmError('illegal', 'illegal instruction.', { why: 'use16' });
        let parts = args ? splitArgs(args) : [];
        // push/pop/inc/dec con varios operandos separados por espacios (fasm): push eax ebx
        if ((m === 'push' || m === 'pop') && parts.length === 1 && /^\s*[a-z][a-z0-9]{1,3}(\s+[a-z][a-z0-9]{1,3})+\s*$/i.test(parts[0]) && parts[0].trim().split(/\s+/).every((r) => REGS[r.toLowerCase()])) {
            for (const r of parts[0].trim().split(/\s+/)) this.instruction(m, r, line);
            return;
        }
        this.lineUnknown = false;
        const site = this.site++;
        let bytes;
        try {
            const ops = parts.map((p) => parseOperand(p, (toks, o) => this.ev(toks, o), this.bits));
            // mov eax, 9.8: los bytes del número con coma, del tamaño del destino
            for (const o of ops) if (o.kind === 'imm' && (o.real ?? null) !== null) o.v = BigInt(`0x${floatBytes(o.real, o.size || ops[0].r?.size || ops[0].size || 0).reverse().map((b) => b.toString(16).padStart(2, '0')).join('')}`);
            const encoder = this.bits !== 64 ? encode : isTagged(this.here) || this.pe?.dll ? (a, b, c) => this.encodeTagged(a, b, c) : encode64;
            bytes = encoder(m, ops, {
                addr: this.here,
                bits: this.bits,
                site,
                shifted: this.shifted && !(this.pro && this.pass > 2),
                // La segunda pasada de fasm2 ve las etiquetas de más abajo «lejos»: en la primera, el código de
                // prolijo.inc empezaba en 0, y el de una DLL todavía no era reubicable. Esos saltos van largos.
                far: this.pass === 2 && (this.pe?.dll ? !!this.prevHasFixups : !!this.pro),
                isLong: (s) => this.pass > 12 && this.longSites.has(s),
                setLong: (s) => { if (this.longSites.has(s)) return; this.longSites.add(s); this.changed = true; },
            });
        } catch (e) {
            // Como fasm: si la orden usa un nombre que todavía no tiene valor (está más abajo), el error puede
            // desaparecer en la pasada siguiente. Se reserva un lugar y se vuelve a probar.
            if (!this.lineUnknown || !(e instanceof AsmError)) throw e;
            bytes = [0x90];
        }
        this.emit(bytes, line);
    }

    /** Una orden con direcciones que no se saben todavía: se arma con un hueco y se anota qué va ahí. */
    encodeTagged(m, ops, ctx) {
        const object = this.format === 'object';
        const branch = /^(call|j|loop)/.test(m);
        const fixes = [];
        const list = ops.map((op, k) => {
            const value = op.kind === 'imm' ? op.v : op.kind === 'mem' ? op.disp : null;
            if (value === null || !isTagged(value)) return op;
            const away = object && spaceOf(value) !== this.seg.space;
            if (branch && op.kind === 'imm') {
                if (!away) return op;
                fixes.push({ place: PLACE[k], size: 4, pc: true, value });
                return { ...op, v: ctx.addr + (m === 'call' || m === 'jmp' ? 5n : 6n) + PLACE[k], jump: 'near', unknown: false };
            }
            if (op.kind === 'mem' && op.base === null && op.index === null && !op.abs) {
                if (!away) return op;
                fixes.push({ place: PLACE[k], size: 4, pc: true, value });
                return { ...op, disp: PLACE[k], ripLiteral: true, unknown: false };
            }
            if (op.kind === 'mem') {
                fixes.push({ place: PLACE[k], size: 4, pc: false, value });
                return { ...op, disp: PLACE[k], unknown: false };
            }
            const whole = m === 'mov' && ops[0].kind === 'reg' && ops[0].r.size === 8;
            fixes.push({ place: whole ? PLACE64 : PLACE[k], size: whole ? 8 : 4, pc: false, value });
            return { ...op, v: whole ? PLACE64 : PLACE[k], unknown: false };
        });
        const bytes = [...encode64(m, list, ctx)];
        for (const f of fixes) {
            const mark = le(f.place, f.size);
            const at = bytes.findIndex((_, i) => mark.every((b, j) => bytes[i + j] === b));
            const tail = BigInt(bytes.length - at - 4); // lo que viene después del hueco: la distancia se cuenta desde el final
            const value = f.pc ? f.value - tail : f.value;
            this.relocate(at, f.size, f.pc, value);
            const now = !object ? untag(value) : this.object === 'coff' ? offsetOf(value) : 0n;
            bytes.splice(at, f.size, ...le(now, f.size));
        }
        return bytes;
    }

    /** Anota una dirección para corregir después: la completa el enlazador (objeto) o el cargador (DLL). */
    relocate(at, size, pc, value) {
        const pos = this.seg.bytes.length + at;
        if (this.format === 'object') {
            if (this.segments.includes(this.seg)) this.seg.relocs.push({ at: pos, size, pc, space: spaceOf(value + 0x80000000n), addend: offsetOf(value) });
        } else if (this.pe && this.segments.includes(this.seg)) this.fixups.push({ rva: Number(this.here - this.pe.base) + at, type: size === 8 ? 10 : 3 });
    }

    /** public nombre [as 'texto'] / extrn nombre[:tamaño] / extrn 'texto' as nombre */
    globalDirective(kind, args, line) {
        if (this.format !== 'object') throw new AsmError('illegal', 'illegal instruction.', { word: kind, why: 'not-object' });
        if (kind === 'public') {
            for (const one of splitArgs(args)) {
                const m = /^(.*?)\s+as\s+(['"])(.*)\2$/i.exec(one);
                const v = this.ev(tokenize(m ? m[1] : one));
                this.globals.push({ kind, name: m ? m[3] : one.trim(), value: v.k, size: v.sized ?? 0 });
            }
            return;
        }
        for (const one of splitArgs(args)) {
            const m = /^(?:(['"])(.*)\1\s+as\s+)?([^\s:]+)(?:\s*:\s*(\S+))?$/i.exec(one.trim());
            if (!m) throw new AsmError('invalid-arg', 'invalid argument.');
            const size = m[4] ? (SIZES[m[4].toLowerCase()] ?? Number(this.num(m[4]).k)) : 0;
            const space = EXTERN + this.globals.filter((g) => g.kind === 'extrn').length;
            const scope = this.scope;
            this.define(m[3], TAG + (BigInt(space) << 32n), { size, line });
            // PLT.nombre: la llamada pasa por el trampolín de la biblioteca (R_X86_64_PLT32)
            if (this.object === 'elf') {
                this.define(`PLT.${m[3]}`, TAG + (BigInt(space | PLT) << 32n), { line });
                this.define(`GOT.${m[3]}`, TAG + (BigInt(space | GOT) << 32n), { line });
            }
            this.scope = this.scope === scope ? scope : m[3];
            this.globals.push({ kind, name: m[2] ?? m[3], size, space });
        }
    }

    /** export 'NOVA.DLL', etiqueta, 'nombre', … (macro/export.inc): la tabla de exportaciones de una DLL. */
    exportBuiltin(args, line) {
        const text = (a) => {
            const t = tokenize(a);
            if (t.length !== 1 || t[0].t !== 'str') throw new AsmError('invalid-arg', 'invalid argument.');
            return t[0].v;
        };
        if (!this.pe || args.length < 3 || args.length % 2 === 0) throw new AsmError('invalid-arg', 'invalid argument.');
        const n = (args.length - 1) / 2;
        const pairs = Array.from({ length: n }, (_, k) => ({ label: args[1 + 2 * k], name: text(args[2 + 2 * k]), k }));
        const here = Number(this.here - this.pe.base);
        const enc = new TextEncoder();
        const addresses = here + 40;
        const names = addresses + 4 * n;
        const ordinals = names + 4 * n;
        let at = ordinals + 2 * n + enc.encode(text(args[0])).length + 1;
        for (const p of pairs) {
            p.at = at;
            at += enc.encode(p.name).length + 1;
        }
        this.data(4, `0, 0, 0, ${ordinals + 2 * n}, 1, ${n}, ${n}, ${addresses}, ${names}, ${ordinals}`, false, line);
        for (const p of pairs) this.data(4, `${p.label} - ${this.pe.base}`, false, line);
        const sorted = [...pairs].sort((a, b) => (a.name < b.name ? -1 : 1)); // por orden alfabético, para buscar por mitades
        for (const p of sorted) this.data(4, String(p.at), false, line);
        for (const p of sorted) this.data(2, String(p.k), false, line);
        this.data(1, `${args[0]}, 0`, false, line);
        for (const p of pairs) this.data(1, `'${p.name}', 0`, false, line);
    }

    /** Los datos de «section '.reloc' fixups»: bloques de una página con lo que hay que corregir. */
    fixupsTable(line) {
        const list = this.prevFixups;
        if (!list.length) return this.data(4, '0, 8', false, line);
        for (let k = 0; k < list.length;) {
            const page = list[k].rva & ~0xfff;
            const items = [];
            while (k < list.length && (list[k].rva & ~0xfff) === page) items.push((list[k].rva & 0xfff) | (list[k++].type << 12));
            if (items.length % 2) items.push(0);
            this.data(4, `${page}, ${8 + 2 * items.length}`, false, line);
            this.data(2, items.join(', '), false, line);
        }
    }

    data(unit, args, wide, line) {
        for (const item of splitArgs(args)) {
            if (item === '') throw new AsmError('syntax', 'invalid argument.');
            const toks = tokenize(item);
            const dupAt = toks.findIndex((t) => t.t === 'id' && t.v.toLowerCase() === 'dup');
            if (dupAt >= 0) {
                const count = Number(this.ev(toks.slice(0, dupAt)).k);
                let what = item.slice(item.toLowerCase().indexOf('dup') + 3).trim();
                if (what.startsWith('(') && what.endsWith(')')) what = what.slice(1, -1);
                if (count < 0) throw new AsmError('value', 'value out of range.');
                for (let k = 0; k < count; k++) this.data(unit, what, wide, line);
                continue;
            }
            if (toks.length === 1 && toks[0].t !== 'str' && toks[0].v === '?') {
                this.reserve(unit);
                continue;
            }
            if (toks.length === 1 && toks[0].t === 'str' && (unit === 1 || wide)) {
                const bytes = new TextEncoder().encode(toks[0].v);
                if (wide) {
                    for (const ch of toks[0].v) this.emit(le(BigInt(ch.codePointAt(0)), 2), line);
                } else this.emit([...bytes], line);
                continue;
            }
            if (toks.length === 1 && toks[0].t === 'str' && toks[0].v.length > unit) {
                // dd 'abcdefgh': fasm lo parte y rellena
                const bytes = [...new TextEncoder().encode(toks[0].v)];
                while (bytes.length % unit) bytes.push(0);
                this.emit(bytes, line);
                continue;
            }
            const v = this.ev(toks);
            if (v.real !== null) { // dd 9.8 (D139, fase 7)
                this.emit(floatBytes(v.real, unit), line);
                continue;
            }
            if (!v.isConst) throw new AsmError('invalid-arg', 'invalid argument.');
            const bits = BigInt(unit * 8);
            if (isTagged(v.k) && (unit === 8 || unit === 4)) {
                this.relocate(0, unit, false, v.k);
                this.emit(le(this.object === 'elf' ? 0n : this.format === 'object' ? offsetOf(v.k) : untag(v.k), unit), line);
                continue;
            }
            if (!v.unknown && (v.k < -(1n << (bits - 1n)) || v.k >= 1n << bits)) throw new AsmError('value', 'value out of range.');
            this.emit(le(v.k, unit), line);
        }
    }

    // ── format, segment ──────────────────────────────────────────────────────────────────────────────────

    formatDirective(args) {
        const words = args.split(/\s+/).map((w) => w.toLowerCase());
        if (words[0] === 'elf' && words[1] === 'executable') {
            const abi = words[2] !== undefined ? Number(parseNumber(words[2]) ?? 0n) : 0;
            this.newFormat('elf', { abi });
            return;
        }
        if (words[0] === 'binary') {
            this.newFormat('binary');
            this.bare = true;
            return;
        }
        if (words[0] === 'elf64' && words[1] === 'executable') {
            this.newFormat('elf', { abi: words[2] !== undefined ? Number(parseNumber(words[2]) ?? 0n) : 0, bits: 64 });
            return;
        }
        if (words[0] === 'elf64' && words.length === 1) return this.newFormat('object', { object: 'elf' });
        if (words[0] === 'ms64' && words[1] === 'coff') return this.newFormat('object', { object: 'coff' });
        if (words[0] === 'pe64') return this.newFormat('pe', this.peSettings(words.slice(1), 64));
        if (words[0] === 'pe') return this.newFormat('pe', this.peSettings(words.slice(1)));
        if (words[0] === 'ms' || words[0] === 'coff' || words[0] === 'mz') throw new AsmError('format', 'format not supported yet.', { why: 'object' });
        if (words[0] === 'elf') throw new AsmError('format', 'format not supported yet.', { why: 'object' });
        throw new AsmError('format', 'invalid argument.');
    }

    // format PE [GUI|console] [4.0] [NX] [large] [at base]: como format.inc de fasm2
    peSettings(words, bits = 32) {
        const set = bits === 64
            ? { bits, base: PE_BASE, subsystem: 3, major: 5, minor: 0, chars: 0x0002 | 0x0020 | 0x0004 | 0x0008, dllChars: 0 }
            : { bits, base: PE_BASE, subsystem: 3, major: 3, minor: 10, chars: 0x0002 | 0x0100 | 0x0004 | 0x0008, dllChars: 0 };
        for (let k = 0; k < words.length; k++) {
            const w = words[k];
            if (w === 'gui') set.subsystem = 2;
            else if (w === 'console') set.subsystem = 3;
            else if (w === 'efi' && bits === 64) { set.subsystem = 10; set.efi = true; } // una aplicación UEFI (fase 8)
            else if (w === 'nx') set.dllChars |= 0x100;
            else if (w === 'large') set.chars |= 0x20;
            else if (w === 'dll') { set.chars |= 0x2000; set.dll = true; }
            else if (w === 'at' && words[k + 1]) set.base = this.num(words[++k]).k;
            else if (/^\d+\.\d+$/.test(w)) [set.major, set.minor] = w.split('.').map(Number);
            else throw new AsmError('format', 'invalid argument.');
        }
        if (set.dll && bits !== 64) throw new AsmError('format', 'format not supported yet.', { why: 'dll32' });
        if (!this.prevHasFixups) set.chars |= 0x0001; // sin reubicaciones (IMAGE_FILE_RELOCS_STRIPPED)
        else set.dllChars |= 0x40; // con reubicaciones, Windows la puede cargar en cualquier lado (DYNAMIC_BASE)
        return set;
    }

    // section '.text' code readable executable (format/pe.inc)
    sectionDirective(args, line = this.curLine) {
        if (this.format === 'object') return this.objectSectionDirective(args);
        if (this.format !== 'pe') throw new AsmError('illegal', 'illegal instruction.');
        const toks = tokenize(args);
        if (!toks.length || toks[0].t !== 'str') throw new AsmError('invalid-arg', 'invalid argument.');
        if (this.pro && !this.pro.closing && !this.pro.dll) {
            // prolijo.inc: cada section va a parar a uno de los tres grupos
            const area = toks[0].v in PRO_AREAS ? PRO_AREAS[toks[0].v] : 'PRO_DATOS';
            if (area === 'PRO_EXPORT') this.pro.areas[area] ??= { name: area, flags: 4, fileOff: 0, vaddr: this.prevPro?.[area] ?? 0n, bytes: [], init: 0 };
            this.seg = area ? this.pro.areas[area] : { name: '', flags: 0, fileOff: 0, vaddr: 0n, bytes: [], init: 0 };
            return;
        }
        const next = this.closeSection();
        this.pe.defined = true;
        const seg = { name: toks[0].v, chars: 0, flags: 0, fileOff: this.pe.fileOffset, vaddr: next, bytes: [], init: 0 };
        for (const t of toks.slice(1)) {
            const w = t.t === 'id' ? t.v.toLowerCase() : '';
            if (w in SCN) seg.chars |= SCN[w];
            else if (w === 'import' || w === 'export' || w === 'fixups' || (w === 'resource' && this.pro?.closing)) {
                const d = { export: 0, import: 1, resource: 2, fixups: 5 }[w];
                if (this.pe.dirs[d].rva) throw new AsmError('pe', 'data already defined.');
                this.pe.dirs[d].rva = Number(next - this.pe.base);
                this.pe.open.push(d);
            } else throw new AsmError('pe', `unknown attribute "${t.v ?? t.raw}".`, { why: w === 'resource' ? 'pe-later' : null });
        }
        seg.flags = (seg.chars & 0x40000000 ? 4 : 0) | (seg.chars & 0x80000000 ? 2 : 0) | (seg.chars & 0x20000000 ? 1 : 0);
        this.seg = seg;
        this.segments.push(seg);
        if (this.pe.dirs[5].rva && this.pe.open.includes(5)) {
            this.hasFixups = true;
            // Con `if $ = $$` / `dd 0, 8` el material agrega el relleno a mano: fasm ya dejó el suyo.
            this.fixupsTable(line);
        }
    }

    /** section '.text' executable (ELF64) o section '.text' code readable executable (COFF) */
    objectSectionDirective(args) {
        const toks = tokenize(args);
        if (!toks.length || toks[0].t !== 'str') throw new AsmError('invalid-arg', 'invalid argument.');
        const coff = this.object === 'coff';
        let flags = coff ? 0 : 2;
        let align = coff ? 4 : 8;
        for (let k = 1; k < toks.length; k++) {
            const w = toks[k].t === 'id' ? toks[k].v.toLowerCase() : '';
            if (w === 'align') align = Number(this.ev(toks.slice(++k, k + 1)).k);
            else if (!coff && w === 'writeable') flags |= 1;
            else if (!coff && w === 'executable') flags |= 4;
            else if (coff && w in SCN && w !== 'udata') flags |= SCN[w];
            else throw new AsmError('pe', `unknown attribute "${toks[k].v ?? toks[k].raw}".`, { why: 'object-attr', word: w });
        }
        if (coff) flags |= (Math.log2(align) + 1) << 20;
        this.seg = this.objectSection(toks[0].v, flags, this.segments.length + 1, align);
        this.segments.push(this.seg);
    }

    /** Cierra la sección abierta (el «section» sin nombre de format/pe.inc) y devuelve dónde empieza la siguiente. */
    closeSection() {
        const pe = this.pe;
        const s = this.seg;
        for (const d of pe.open) pe.dirs[d].size = Number(this.here - pe.base) - pe.dirs[d].rva;
        pe.open = [];
        s.vsize = s.bytes.length;
        s.raw = alignUp(s.init, 0x200);
        if (s.vsize > 0 && s.raw === 0) s.chars |= 0x80;
        const rva = Number(s.vaddr - pe.base);
        if (s.chars & 0x20 && s.raw > 0) {
            if (!pe.codeSize) pe.codeBase = rva;
            pe.codeSize += s.raw;
        }
        if (s.chars & 0x40 && s.raw > 0) {
            if (!pe.dataSize) pe.dataBase = rva;
            pe.dataSize += s.raw;
        }
        if (s.chars & 0x80) pe.bssSize += s.vsize;
        if (pe.defined || s.vsize > 0) pe.table.push(s);
        pe.fileOffset = s.fileOff + s.raw;
        return (this.here + 0xfffn) & ~0xfffn;
    }

    // ── win32a.inc armado por dentro ─────────────────────────────────────────────────────────────────────

    builtinInclude(what, line) {
        const [kind, dll] = what.split(/\s+/);
        if (kind === 'win32a' || kind === 'win64a') {
            this.win32 = true;
            this.equates = kind === 'win64a' ? EQUATES64 : EQUATES;
            return;
        }
        if (kind === 'prolijo') {
            if (this.format !== 'pe') throw new AsmError('illegal', 'illegal instruction.');
            this.openPro();
            return;
        }
        if (kind === 'api') {
            if (!this.win32) throw new AsmError('illegal', 'illegal instruction.', { word: 'import' });
            const list = API[dll];
            this.importBuiltin(dll, list.imports.map((p) => (Array.isArray(p) ? [p[0], `'${p[1]}'`] : [p, `'${p}'`])), line);
            this.apiBuiltin(list.api, line);
        }
    }

    isUsed(name) {
        const full = this.fullName(name);
        return this.pass === 1 || this.prevUsed.has(full) || this.used.has(full);
    }

    symValue(name) {
        const e = this.sym.get(name) ?? this.prev.get(name);
        return e ? e.v.k : null;
    }

    // library kernel32, 'KERNEL32.DLL', user32, 'USER32.DLL' (macro/import32.inc)
    libraryBuiltin(argText, line) {
        const args = splitArgs(argText).map((a) => a.trim());
        if (!args.length || args.length % 2) throw new AsmError('invalid-arg', 'invalid argument.');
        const base = this.pe ? this.pe.base : 0n;
        const pairs = [];
        for (let k = 0; k < args.length; k += 2) pairs.push([args[k], args[k + 1]]);
        this.define('PE.Imports', this.here, { line });
        const redundant = (n) => (this.symValue(`${n}.redundant`) ?? 0n) !== 0n;
        for (const [n] of pairs) {
            if (!redundant(n)) this.data(4, `${n}.lookup-${base}, 0, 0, ${n}.str-${base}, ${n}.address-${base}`, false, line);
            this.define(`${n}.referred`, 1n, { label: false, redefinable: true, line });
        }
        this.data(4, '0, 0, 0, 0, 0', false, line);
        for (const [n, str] of pairs) {
            if (redundant(n)) continue;
            this.define(`${n}.str`, this.here, { size: 1, line });
            this.data(1, `${str}, 0`, false, line);
            this.alignTo(2);
        }
    }

    // import kernel32, WriteFile, 'WriteFile', … : solo las funciones que el programa usa
    importBuiltin(name, pairs, line) {
        const base = this.pe ? this.pe.base : 0n;
        const w = this.pe?.bits === 64 ? 8 : 4;
        this.alignTo(w);
        if (this.symValue(`${name}.referred`) === null) return;
        const used = pairs.filter(([label]) => this.isUsed(label));
        const isStr = (s) => /^['"]/.test(s);
        const value = (label, str) => (isStr(str) ? `${name}.${label}-${base}` : `${w === 8 ? '8000000000000000h' : '80000000h'}+${str}`);
        this.define(`${name}.lookup`, this.here, { line });
        for (const [label, str] of used) this.data(w, value(label, str), false, line);
        const redundant = used.length === 0;
        this.define(`${name}.redundant`, redundant ? 1n : 0n, { label: false, redefinable: true, line });
        if (!redundant) this.data(w, '0', false, line);
        this.define(`${name}.address`, this.here, { line });
        for (const [label, str] of used) {
            this.define(label, this.here, { size: w, line });
            this.data(w, value(label, str), false, line);
        }
        if (!redundant) this.data(w, '0', false, line);
        for (const [label, str] of used) {
            if (!isStr(str)) continue;
            this.define(`${name}.${label}`, this.here, { size: 2, line });
            this.data(2, '0', false, line);
            this.data(1, `${str}, 0`, false, line);
            this.alignTo(2);
        }
    }

    // api MessageBox, … : MessageBox es la versión «A» (MessageBoxA)
    apiBuiltin(names, line) {
        for (const n of names) {
            if (!this.isUsed(n)) continue;
            this.define(n, this.lookup(`${n}A`), { size: this.pe?.bits === 64 ? 8 : 4, line });
        }
    }

    // ── virtual: lo de adentro no se escribe (o va a un grupo de prolijo.inc) ──────────────────────────────

    openVirtual(args) {
        const word = args.trim();
        const area = this.pro?.areas[word];
        let seg = area;
        if (!seg) {
            const at = /^at\s+(.*)$/i.exec(word);
            if (word && !at) throw new AsmError('invalid-arg', 'invalid argument.');
            seg = { name: '', flags: 0, fileOff: 0, vaddr: at ? this.num(at[1]).k : this.here, bytes: [], init: 0 };
        }
        this.virtuals.push(this.seg);
        this.seg = seg;
    }

    // ── prolijo.inc armado por dentro: .text, .data, .idata y .rsrc ──────────────────────────────────────

    openPro() {
        if (this.pe.dll) {
            // En una DLL, prolijo.inc deja las secciones como están y solo agrega la de recursos.
            this.pro = { dll: true, closing: false };
            return;
        }
        const base = (n) => this.prevPro?.[n] ?? 0n;
        const area = (name, flags) => ({ name, flags, fileOff: 0, vaddr: base(name), bytes: [], init: 0 });
        this.pro = { closing: false, areas: { PRO_TEXTO: area('PRO_TEXTO', 5), PRO_DATOS: area('PRO_DATOS', 6), PRO_IMPORT: area('PRO_IMPORT', 4) } };
        this.pro.first = this.seg;
        this.seg = { name: '', flags: 0, fileOff: 0, vaddr: 0n, bytes: [], init: 0 };
    }

    closeProDll(line) {
        this.pro.closing = true;
        this.sectionDirective("'.rsrc' resource data readable");
        this.emit(proResources(Number(this.here - this.pe.base), this.stamp), line);
    }

    closePro(line) {
        const { areas, first } = this.pro;
        this.pro.closing = true;
        this.seg = first;
        const used = {};
        for (const [name, decl] of [['PRO_TEXTO', "'.text' code readable executable"], ['PRO_DATOS', "'.data' data readable writeable"], ['PRO_IMPORT', "'.idata' import data readable"], ...(areas.PRO_EXPORT ? [['PRO_EXPORT', "'.edata' export data readable"]] : [])]) {
            const a = areas[name];
            if (name !== 'PRO_TEXTO' && !a.bytes.length) {
                used[name] = this.here;
                continue;
            }
            this.sectionDirective(decl);
            used[name] = this.here;
            this.seg.bytes = a.bytes;
            this.seg.init = a.bytes.length;
        }
        for (const [name, a] of Object.entries(areas)) if (a.vaddr !== used[name]) this.changed = true;
        this.prevPro = used;
        this.sectionDirective("'.rsrc' resource data readable");
        this.emit(proResources(Number(this.here - this.pe.base), this.stamp), line);
    }

    segmentDirective(args) {
        if (this.format !== 'elf') throw new AsmError('illegal', 'illegal instruction.');
        const words = args.toLowerCase().split(/\s+/).filter(Boolean);
        let flags = 0;
        for (const w of words) {
            if (w === 'readable') flags |= 4;
            else if (w === 'writeable' || w === 'writable') flags |= 2;
            else if (w === 'executable') flags |= 1;
            else throw new AsmError('invalid-arg', 'invalid argument.');
        }
        if (this.seg.empty && this.segments.length === 1) {
            this.seg.flags = flags;
            return;
        }
        const prev = this.seg;
        const fileOff = prev.fileOff + prev.init;
        const vend = prev.vaddr + BigInt(prev.bytes.length);
        const vaddr = ((vend + 0xfffn) & ~0xfffn) + BigInt(fileOff & 0xfff);
        this.seg = { flags, fileOff, vaddr, bytes: [], init: 0 };
        this.segments.push(this.seg);
    }

    // ── El resultado ─────────────────────────────────────────────────────────────────────────────────────

    output() {
        if (this.format === 'pe') return this.outputPe();
        if (this.format === 'object') return this.object === 'coff' ? this.outputCoff() : this.outputObject();
        if (this.format === 'binary') {
            const seg = this.segments[0];
            const image = new Uint8Array(seg.bytes.slice(0, seg.init));
            // Una cabecera ELF cosida a mano (R01-N15) es un programa de Linux, no un disco.
            if (image[0] === 0x7f && String.fromCharCode(...image.slice(1, 4)) === 'ELF') return { format: 'binary', image, lineMap: this.lineMap, symbols: this.symbolList(), display: this.displayed ?? '' };
            const orgs = this.orgs.length ? this.orgs : [{ addr: 0n, at: 0 }];
            const parts = orgs.map((o, k) => ({ addr: Number(o.addr), at: k ? o.at : 0, size: (orgs[k + 1]?.at ?? image.length) - (k ? o.at : 0) }));
            return { format: 'binary', bits: 16, image, org: parts[0].addr, parts, lineMap: this.lineMap, symbols: this.symbolList(), segments: parts.map((q, k) => ({ name: parts.length > 1 ? `etapa ${k + 1}` : null, vaddr: q.addr, size: q.size, flags: 7 })), display: this.displayed ?? '' };
        }
        if (this.bits === 64) return this.outputElf64();
        // ELF de 32 bits
        const segs = this.segments;
        const total = segs[segs.length - 1].fileOff + segs[segs.length - 1].init;
        const out = new Uint8Array(Math.max(total, 52 + 32 * segs.length));
        for (const s of segs) out.set(s.bytes.slice(0, s.init).map((b, k) => (s === segs[0] && k < s.headerSize ? 0 : b)), s.fileOff);
        const dv = new DataView(out.buffer);
        out.set([0x7f, 0x45, 0x4c, 0x46, 1, 1, 1, this.abi], 0);
        dv.setUint16(16, 2, true);
        dv.setUint16(18, 3, true);
        dv.setUint32(20, 1, true);
        dv.setUint32(24, Number(this.entry ? this.entry.k : segs[0].vaddr + BigInt(segs[0].headerSize)), true);
        dv.setUint32(28, 52, true);
        dv.setUint16(40, 52, true);
        dv.setUint16(42, 32, true);
        dv.setUint16(44, segs.length, true);
        dv.setUint16(46, 40, true);
        segs.forEach((s, k) => {
            const o = 52 + 32 * k;
            dv.setUint32(o, 1, true);
            dv.setUint32(o + 4, s.fileOff, true);
            dv.setUint32(o + 8, Number(s.vaddr), true);
            dv.setUint32(o + 12, Number(s.vaddr), true);
            dv.setUint32(o + 16, s.init, true);
            dv.setUint32(o + 20, s.bytes.length, true);
            dv.setUint32(o + 24, s.flags, true);
            dv.setUint32(o + 28, 0x1000, true);
        });
        return {
            format: 'elf32',
            image: out,
            entry: this.entry ? Number(this.entry.k) : null,
            lineMap: this.lineMap,
            symbols: this.symbolList(),
            segments: segs.map((s) => ({ vaddr: Number(s.vaddr), size: s.bytes.length, flags: s.flags })),
            display: this.displayed ?? '',
        };
    }

    /** Lo que el enlazador (linker.js) y el tablero necesitan de un objeto, además de sus bytes. */
    objectInfo(format, image) {
        const place = (v) => ({ section: spaceOf(v), offset: Number(offsetOf(v)) });
        return {
            format,
            image,
            spaces: this.segments.filter((s) => !s.implicit || s.bytes.length).map((s) => s.space),
            lineMap: this.lineMap.map(({ addr, ...l }) => ({ ...l, ...place(addr) })),
            symbols: this.symbolList().filter((s) => isTagged(s.value) && spaceOf(s.value) < EXTERN).map(({ value, addr, ...s }) => ({ ...s, ...place(value) })),
            display: this.displayed ?? '',
        };
    }

    /** Un objeto ELF64 (.o), como format/elf64.inc de fasm2. */
    outputObject() {
        const enc = new TextEncoder();
        const sections = this.segments.filter((s) => !s.implicit || s.bytes.length);
        const strings = [...enc.encode('\0.symtab\0.strtab\0')];
        const addString = (t) => { const at = strings.length; strings.push(...enc.encode(t), 0); return at; };
        const out = new Array(64).fill(0);
        const headers = [new Array(10).fill(0)];
        const symbols = [[0, 0, 0, 0, 0]]; // nombre, info, sección, valor, tamaño
        const relocs = [];
        const relocHeaders = [];
        for (const s of sections) {
            s.index = headers.length;
            s.symbol = symbols.length;
            const empty = s.init === 0;
            const bytes = empty ? [] : s.bytes;
            const name = s.relocs.length ? addString(`.rela${s.name}`) + 5 : addString(s.name);
            headers.push([name, empty ? 8 : 1, s.flags, 0, out.length, s.bytes.length, 0, 0, s.align, 0]);
            symbols.push([name, 3, s.index, 0, 0]);
            for (const b of bytes) out.push(b);
            if (s.relocs.length) {
                const h = [name - 5, 4, 0, 0, relocs.length * 24, s.relocs.length * 24, 0, s.index, 8, 24];
                headers.push(h);
                relocHeaders.push(h);
                relocs.push(...s.relocs);
            }
        }
        const first = symbols.length;
        const externs = new Map();
        for (const g of this.globals) {
            if (g.kind === 'extrn') externs.set(g.space, symbols.length);
            const at = addString(g.name);
            if (g.kind === 'extrn') symbols.push([at, 0x10, 0, 0, g.size]);
            else {
                const s = isTagged(g.value) ? this.segments.find((x) => x.space === spaceOf(g.value)) : null;
                symbols.push([at, g.size ? 0x11 : 0x12, s ? s.index ?? 0 : 0xfff1, s ? offsetOf(g.value) : g.value, g.size]);
            }
        }
        const pad = () => { while (out.length % 8) out.push(0); };
        const put = (v, n) => out.push(...le(BigInt(v), n));
        pad();
        const relocAt = out.length;
        for (const h of relocHeaders) { h[4] += relocAt; h[6] = headers.length; }
        for (const r of relocs) {
            const sym = r.space >= EXTERN ? externs.get(externOf(r.space)) : this.segments.find((x) => x.space === r.space)?.symbol ?? 0;
            put(r.at, 8);
            put((BigInt(sym) << 32n) | (r.pc ? (r.space < EXTERN ? 2n : r.space & PLT ? 4n : r.space & GOT ? 9n : 2n) : r.size === 8 ? 1n : 11n), 8);
            put(r.pc ? r.addend - 4n : r.addend, 8);
        }
        headers.push([1, 2, 0, 0, out.length, symbols.length * 24, headers.length + 1, first, 8, 24]);
        for (const [name, info, shndx, value, size] of symbols) {
            put(name, 4);
            out.push(info, 0);
            put(shndx, 2);
            put(value, 8);
            put(size, 8);
        }
        headers.push([9, 3, 0, 0, out.length, strings.length, 0, 0, 1, 0]);
        for (const b of strings) out.push(b);
        pad();
        const table = out.length;
        for (const h of headers) [4, 4, 8, 8, 8, 8, 4, 4, 8, 8].forEach((n, k) => put(h[k], n));
        const image = Uint8Array.from(out);
        const dv = new DataView(image.buffer);
        image.set([0x7f, 0x45, 0x4c, 0x46, 2, 1, 1, 0], 0);
        dv.setUint16(16, 1, true);
        dv.setUint16(18, 62, true);
        dv.setUint32(20, 1, true);
        dv.setUint32(40, table, true);
        dv.setUint16(52, 64, true);
        dv.setUint16(58, 64, true);
        dv.setUint16(60, headers.length, true);
        dv.setUint16(62, headers.length - 1, true);
        return this.objectInfo('elf64-obj', image);
    }

    /** Un objeto COFF de 64 bits (.obj), como format/coffms.inc de fasm2. */
    outputCoff() {
        const enc = new TextEncoder();
        const sections = this.segments.filter((s) => !s.implicit || s.bytes.length);
        const strings = [0, 0, 0, 0];
        const symbols = [];
        const name8 = (t) => [...enc.encode(t), 0, 0, 0, 0, 0, 0, 0, 0].slice(0, 8);
        const symbolName = (t) => {
            const b = enc.encode(t);
            if (b.length <= 8) return name8(t);
            const at = strings.length;
            strings.push(...b, 0);
            return [0, 0, 0, 0, ...le(BigInt(at), 4)];
        };
        const externs = new Map();
        // Los símbolos van en el orden del archivo: cada sección, cuando empieza; cada public o extrn, donde está.
        const todo = [...sections];
        const openSections = (k) => {
            while (todo.length && todo[0].order <= k) {
                const s = todo.shift();
                s.index = sections.indexOf(s) + 1;
                s.symbol = symbols.length;
                symbols.push({ name: name8(s.name), value: 0n, section: s.index, cls: 3 });
            }
        };
        sections.forEach((s, k) => (s.index = k + 1));
        this.globals.forEach((g, k) => {
            openSections(k);
            if (g.kind === 'extrn') {
                externs.set(g.space, symbols.length);
                symbols.push({ name: symbolName(g.name), value: 0n, section: 0, cls: 2 });
            } else {
                const s = isTagged(g.value) ? this.segments.find((x) => x.space === spaceOf(g.value)) : null;
                symbols.push({ name: symbolName(g.name), value: s ? offsetOf(g.value) : g.value, section: s ? s.index ?? 0 : 0xffff, cls: 2 });
            }
        });
        openSections(Infinity);
        const out = new Array(20 + 40 * sections.length).fill(0);
        const put = (v, n) => out.push(...le(BigInt(v), n));
        const relocs = [];
        const table = [];
        for (const s of sections) {
            const empty = s.init === 0;
            table.push({ s, at: empty ? 0 : out.length, first: relocs.length, flags: (s.flags | (empty ? 0x80 : 0)) >>> 0 });
            if (!empty) for (const b of s.bytes) out.push(b);
            relocs.push(...s.relocs);
        }
        const relocAt = out.length;
        for (const r of relocs) {
            put(r.at, 4);
            put(r.space >= EXTERN ? externs.get(externOf(r.space)) : this.segments.find((x) => x.space === r.space)?.symbol ?? 0, 4);
            put(r.pc ? 4 : r.size === 8 ? 1 : 2, 2);
        }
        const symbolAt = out.length;
        for (const y of symbols) {
            out.push(...y.name);
            put(y.value, 4);
            put(y.section, 2);
            put(0, 2);
            out.push(y.cls, 0);
        }
        strings.splice(0, 4, ...le(BigInt(strings.length), 4));
        for (const b of strings) out.push(b);
        const image = Uint8Array.from(out);
        const dv = new DataView(image.buffer);
        dv.setUint16(0, 0x8664, true);
        dv.setUint16(2, sections.length, true);
        dv.setUint32(4, this.stamp >>> 0, true);
        dv.setUint32(8, symbolAt, true);
        dv.setUint32(12, symbols.length, true);
        dv.setUint16(18, 0x184, true);
        table.forEach(({ s, at, first, flags }, k) => {
            const o = 20 + 40 * k;
            image.set(name8(s.name), o);
            dv.setUint32(o + 16, s.bytes.length, true);
            dv.setUint32(o + 20, at, true);
            if (s.relocs.length) dv.setUint32(o + 24, relocAt + 10 * first, true);
            dv.setUint16(o + 32, s.relocs.length, true);
            dv.setUint32(o + 36, flags, true);
        });
        return this.objectInfo('coff64-obj', image);
    }

    outputElf64() {
        const segs = this.segments;
        const last = segs[segs.length - 1];
        const out = new Uint8Array(Math.max(last.fileOff + last.init, 64 + 56 * segs.length));
        for (const s of segs) out.set(s.bytes.slice(0, s.init).map((b, k) => (s === segs[0] && k < s.headerSize ? 0 : b)), s.fileOff);
        const dv = new DataView(out.buffer);
        out.set([0x7f, 0x45, 0x4c, 0x46, 2, 1, 1, this.abi], 0);
        dv.setUint16(16, 2, true);
        dv.setUint16(18, 62, true);
        dv.setUint32(20, 1, true);
        dv.setBigUint64(24, this.entry ? this.entry.k : segs[0].vaddr + BigInt(segs[0].headerSize), true);
        dv.setBigUint64(32, 64n, true);
        dv.setUint16(52, 64, true);
        dv.setUint16(54, 56, true);
        dv.setUint16(56, segs.length, true);
        dv.setUint16(58, 64, true);
        segs.forEach((s, k) => {
            const o = 64 + 56 * k;
            dv.setUint32(o, 1, true);
            dv.setUint32(o + 4, s.flags, true);
            dv.setBigUint64(o + 8, BigInt(s.fileOff), true);
            dv.setBigUint64(o + 16, s.vaddr, true);
            dv.setBigUint64(o + 24, s.vaddr, true);
            dv.setBigUint64(o + 32, BigInt(s.init), true);
            dv.setBigUint64(o + 40, BigInt(s.bytes.length), true);
            dv.setBigUint64(o + 48, 0x1000n, true);
        });
        return {
            format: 'elf64',
            image: out,
            entry: this.entry ? Number(this.entry.k) : null,
            lineMap: this.lineMap,
            symbols: this.symbolList(),
            segments: segs.map((s) => ({ vaddr: Number(s.vaddr), size: s.bytes.length, flags: s.flags })),
            display: this.displayed ?? '',
        };
    }

    outputPe() {
        const pe = this.pe;
        const long = pe.bits === 64;
        const end = this.closeSection();
        const table = pe.table;
        const last = table[table.length - 1];
        const total = last ? last.fileOff + last.raw : pe.sizeOfHeaders;
        const tableAt = long ? 0x188 : 0x178;
        const tableEnd = tableAt + 40 * Math.max(table.length, pe.nsec);
        const out = new Uint8Array(Math.max(total, tableEnd));
        const dv = new DataView(out.buffer);
        out.set(DOS_STUB, 0);
        out.set([0x50, 0x45, 0, 0], 0x80);
        dv.setUint16(0x84, long ? 0x8664 : 0x14c, true);
        dv.setUint16(0x86, table.length, true);
        dv.setUint32(0x88, this.stamp >>> 0, true);
        dv.setUint16(0x94, long ? 0xf0 : 0xe0, true);
        dv.setUint16(0x96, pe.chars, true);
        const o = 0x98;
        dv.setUint16(o, long ? 0x20b : 0x10b, true);
        out[o + 2] = 2;
        dv.setUint32(o + 4, pe.codeSize, true);
        dv.setUint32(o + 8, pe.dataSize, true);
        dv.setUint32(o + 12, pe.bssSize, true);
        const entry = this.entry ? Number(this.entry.k - pe.base) : pe.firstRva;
        dv.setUint32(o + 16, entry >>> 0, true);
        dv.setUint32(o + 20, pe.codeBase, true);
        const base = untag(pe.base);
        if (long) dv.setBigUint64(o + 24, base, true);
        else {
            dv.setUint32(o + 24, pe.dataBase, true);
            dv.setUint32(o + 28, Number(pe.base), true);
        }
        dv.setUint32(o + 32, 0x1000, true);
        dv.setUint32(o + 36, 0x200, true);
        dv.setUint16(o + 40, 1, true);
        dv.setUint16(o + 48, pe.major, true);
        dv.setUint16(o + 50, pe.minor, true);
        dv.setUint32(o + 56, Number(end - pe.base), true);
        dv.setUint32(o + 60, pe.sizeOfHeaders, true);
        dv.setUint16(o + 68, pe.subsystem, true);
        dv.setUint16(o + 70, pe.dllChars, true);
        const w = long ? 8 : 4; // las reservas de la pila y del montón ocupan el doble en 64 bits
        dv.setUint32(o + 72, 0x1000, true);
        dv.setUint32(o + 72 + w, 0x1000, true);
        dv.setUint32(o + 72 + 2 * w, 0x10000, true);
        const dirs = o + 72 + 4 * w + 8;
        dv.setUint32(dirs - 4, 16, true);
        pe.dirs.forEach((d, k) => {
            dv.setUint32(dirs + 8 * k, d.rva, true);
            dv.setUint32(dirs + 4 + 8 * k, d.size, true);
        });
        table.forEach((s, k) => {
            const t = tableAt + 40 * k;
            out.set(new TextEncoder().encode(s.name).slice(0, 8), t);
            dv.setUint32(t + 8, s.vsize, true);
            dv.setUint32(t + 12, Number(s.vaddr - pe.base), true);
            dv.setUint32(t + 16, s.raw, true);
            dv.setUint32(t + 20, s.raw ? s.fileOff : s.fileOff, true);
            dv.setUint32(t + 36, s.chars >>> 0, true);
        });
        for (const s of table) out.set(s.bytes.slice(0, s.init), s.fileOff);
        // La suma de control de format/pe.inc: palabras de 16 bits con el acarreo vuelto a sumar, más el largo.
        let sum = 0;
        for (let k = 0; k + 1 < total; k += 2) {
            sum += out[k] | (out[k + 1] << 8);
            if (sum > 0xffff) sum = (sum & 0xffff) + (sum >>> 16);
        }
        if (total & 1) {
            sum += out[total - 1];
            if (sum > 0xffff) sum = (sum & 0xffff) + (sum >>> 16);
        }
        dv.setUint32(o + 64, (sum + total) >>> 0, true);
        return {
            format: long ? 'pe64' : 'pe32',
            image: out.slice(0, Math.max(total, 0)),
            entry: Number(base) + entry,
            imageBase: Number(base),
            dll: !!pe.dll,
            subsystem: pe.subsystem,
            lineMap: pe.dll ? this.lineMap.map((l) => ({ ...l, addr: untag(l.addr) })) : this.lineMap,
            symbols: this.symbolList(),
            segments: table.map((s) => ({ vaddr: Number(untag(s.vaddr)), size: s.vsize, flags: s.flags, name: s.name })),
            display: this.displayed ?? '',
        };
    }

    symbolList() {
        const list = [];
        for (const [name, s] of this.sym) {
            if (!s.label || name.includes('?') || !s.v.isConst) continue;
            list.push({ name, addr: Number(untag(s.v.k)), value: s.v.k, size: s.size, real: s.real, file: s.line?.origin.file });
        }
        return list;
    }

    // ── Macros ───────────────────────────────────────────────────────────────────────────────────────────

    callMacro(macro, argText, line) {
        if ((this.macroDepth = (this.macroDepth ?? 0) + 1) > 64) throw new AsmError('recursion', 'too many nested macros.');
        try {
            const args = argText ? splitArgs(argText) : [];
            const map = new Map();
            macro.params.forEach((p, k) => {
                let v;
                if (p.greedy) v = args.slice(k).join(', ');
                else v = args[k] ?? '';
                if (v === '' && p.def !== undefined) v = p.def;
                if (v === '' && p.required) throw new AsmError('invalid-arg', 'invalid argument.');
                map.set(p.name, v.replace(/^<(.*)>$/s, '$1'));
            });
            if (args.length > macro.params.length && !macro.params.some((p) => p.greedy)) {
                throw new AsmError('syntax', 'extra characters on line.');
            }
            // local: nombres propios de esta vuelta
            const body = [];
            const id = ++this.uniq;
            for (const l of macro.body) {
                const m = /^\s*local\s+(.*)$/i.exec(l.text);
                if (m) {
                    for (const n of splitArgs(m[1])) map.set(n.trim(), `${n.trim()}?${id}`);
                    continue;
                }
                body.push(l);
            }
            this.exec(body.map((l) => new Line(replaceIdents(l.text, (x) => map.get(x)), l.file, l.line, line)));
        } finally {
            this.macroDepth--;
        }
    }

    // ── proc32.inc armado por dentro ────────────────────────────────────────────────────────────────────

    procBlock(raw, body, line) {
        const text = this.substitute(raw).replace(/^\s*proc\s+/i, '');
        const m = /^([^\s,]+)\s*(.*)$/.exec(text);
        if (!m) throw new AsmError('syntax', 'missing name');
        const name = m[1];
        let restText = m[2];
        let type = 'stdcall';
        const t = /^(c|stdcall|pascal)\b\s*(.*)$/i.exec(restText);
        if (t && !/^\s*[,:]/.test(t[2])) {
            type = t[1].toLowerCase();
            restText = t[2];
        }
        let regs = [];
        const u = /^uses\s+([^,]*)(,(.*))?$/i.exec(restText);
        if (u) {
            regs = u[1].trim().split(/\s+/).filter(Boolean);
            restText = u[3] ?? '';
        }
        const params = restText.trim() ? splitArgs(restText).filter(Boolean) : [];
        const full = this.fullName(name);
        // if used name: una rutina que nadie llama no se arma (como el proc de fasm)
        const used = this.pass === 1 || this.prevUsed.has(full) || this.used.has(full);
        if (!used) return;

        if (this.bits === 64) return this.procBody64({ name, full, type, regs, params, body }, line);
        // Las variables locales se leen antes para saber cuánto lugar hacen falta.
        const locals = [];
        let inLocals = false;
        let localBytes = 0;
        for (const l of body) {
            const kw = firstWords(l.text.trim());
            if (kw[0] === 'locals') { inLocals = true; continue; }
            if (kw[0] === 'endl') { inLocals = false; continue; }
            if (kw[0] === 'local') {
                for (const a of splitArgs(l.text.trim().slice(5))) {
                    const mm = /^([^:\[\s]+)(?:\[(.+)\])?(?::\s*(\w+))?$/.exec(a.trim());
                    if (!mm) throw this.fail(new AsmError('syntax', 'invalid argument.'), l);
                    const unit = mm[3] ? (SIZES[mm[3].toLowerCase()] ?? 4) : 4;
                    const count = mm[2] ? Number(this.num(mm[2]).k) : 1;
                    locals.push({ name: mm[1], offset: localBytes, size: unit });
                    localBytes += unit * count;
                }
                continue;
            }
            if (inLocals) {
                const tk = tokenize(l.text);
                if (!tk.length) continue;
                const d = tk[1]?.v?.toLowerCase();
                const unit = DATA[d] ?? RESERVE[d];
                if (!unit) throw this.fail(new AsmError('syntax', 'invalid argument.'), l);
                const argsText = l.text.slice(l.text.toLowerCase().indexOf(d) + d.length).trim();
                let bytes;
                if (d in RESERVE) bytes = unit * Number(this.num(argsText).k);
                else bytes = splitArgs(argsText).length * unit;
                const init = d in DATA && argsText !== '?' ? argsText : null;
                locals.push({ name: tk[0].v, offset: localBytes, size: unit, init });
                localBytes += bytes;
            }
        }
        const loc = (localBytes + 3) & ~3;
        const parmBytes = params.length * 4;

        this.define(name, this.here, { line });
        const savedScope = this.scope;
        this.scope = full;
        this.proc = { name: full, type, regs, parmBytes, localBytes, loc, own: new Set([...params.map((p) => p.split(':')[0].trim()), ...locals.map((l) => l.name)]) };
        params.forEach((p, k) => {
            const [pn, pt] = p.split(':').map((s) => s.trim());
            const idx = type === 'pascal' ? params.length - 1 - k : k;
            this.define(`${full}.${pn}`, new Lin(BigInt(8 + idx * 4), { ebp: 1n }), { size: pt ? (SIZES[pt.toLowerCase()] ?? 4) : 4, label: false, line });
        });
        for (const l of locals) this.define(`${full}.${l.name}`, new Lin(BigInt(-loc + l.offset), { ebp: 1n }), { size: l.size, label: false, line });

        // el prólogo
        if (parmBytes || localBytes) {
            this.instruction('push', 'ebp', line);
            this.instruction('mov', 'ebp, esp', line);
            if (localBytes) this.instruction('sub', `esp, ${loc}`, line);
        }
        for (const r of regs) this.instruction('push', r, line);
        for (const l of locals) {
            if (l.init) this.instruction('mov', `${['', 'byte', 'word', '', 'dword'][l.size] ?? 'dword'} [ebp${-loc + l.offset < 0 ? '-' : '+'}${Math.abs(-loc + l.offset)}], ${l.init}`, line);
        }
        try {
            this.exec(body.filter((l) => !/^\s*local\s/i.test(l.text)).filter((() => {
                let inL = false;
                return (l) => {
                    const kw = firstWords(l.text.trim());
                    if (kw[0] === 'locals') { inL = true; return false; }
                    if (kw[0] === 'endl') { inL = false; return false; }
                    return !inL;
                };
            })()));
        } finally {
            this.proc = null;
            this.scope = savedScope === full ? full : full;
        }
    }

    // ── proc64.inc armado por dentro ────────────────────────────────────────────────────────────────────

    procBody64({ name, full, type, regs, params, body }, line) {
        // Las variables locales: cuánto ocupan y con qué empiezan (los bytes se arman en un área aparte).
        const area = { name: '', flags: 0, fileOff: 0, vaddr: 0n, bytes: [], init: 0 };
        const locals = [];
        const inits = []; // { from, to }: los tramos que tienen un valor
        const rest = [];
        let inLocals = false;
        const saved = this.seg;
        for (const l of body) {
            const kw = firstWords(l.text.trim());
            if (kw[0] === 'locals') { inLocals = true; continue; }
            if (kw[0] === 'endl') { inLocals = false; continue; }
            if (kw[0] === 'local') {
                for (const a of splitArgs(l.text.trim().slice(5))) {
                    const mm = /^([^:\[\s]+)(?:\[(.+)\])?(?::\s*(\w+))?$/.exec(a.trim());
                    if (!mm) throw this.fail(new AsmError('syntax', 'invalid argument.'), l);
                    const unit = mm[3] ? (SIZES[mm[3].toLowerCase()] ?? 8) : 8;
                    locals.push({ name: mm[1], offset: area.bytes.length, size: unit });
                    for (let k = unit * (mm[2] ? Number(this.num(mm[2]).k) : 1); k > 0; k--) area.bytes.push(0);
                }
                continue;
            }
            if (!inLocals) { rest.push(l); continue; }
            const text = this.substitute(l.text);
            const tk = tokenize(text);
            if (!tk.length) continue;
            const named = tk[1] && (tk[1].v?.toLowerCase?.() in DATA || tk[1].v?.toLowerCase?.() in RESERVE);
            const d = (named ? tk[1] : tk[0]).v.toLowerCase();
            const unit = DATA[d] ?? RESERVE[d];
            if (!unit) throw this.fail(new AsmError('syntax', 'invalid argument.'), l);
            const at = area.bytes.length;
            if (named) locals.push({ name: tk[0].v, offset: at, size: unit });
            const value = text.slice(text.toLowerCase().indexOf(d, named ? text.indexOf(tk[0].v) + tk[0].v.length : 0) + d.length).trim();
            this.seg = area;
            try {
                if (d in RESERVE) this.reserve(Number(this.num(value).k) * unit);
                else {
                    area.init = at;
                    this.data(unit, value, d === 'du', null);
                    if (area.init > at) {
                        const prev = inits[inits.length - 1];
                        if (prev && prev.to === at) prev.to = area.init;
                        else inits.push({ from: at, to: area.init });
                    }
                }
            } catch (e) {
                throw this.fail(e, l);
            } finally {
                this.seg = saved;
            }
        }
        const loc = (area.bytes.length + 15) & ~15;
        this.define(name, this.here, { line });
        this.scope = full;
        this.proc = { name: full, type, regs, bits: 64, own: new Set([...params.map((p) => p.split(':')[0].trim()), ...locals.map((l) => l.name)]) };
        let at = 16;
        for (const p of params) {
            const [pn, pt] = p.split(':').map((x) => x.trim());
            const size = pt ? (SIZES[pt.toLowerCase()] ?? 8) : 8;
            this.define(`${full}.${pn}`, new Lin(BigInt(at), { rbp: 1n }), { size, label: false, line });
            at += size;
        }
        for (const l of locals) this.define(`${full}.${l.name}`, new Lin(BigInt(l.offset - loc), { rbp: 1n }), { size: l.size, label: false, line });
        const fill = regs.length % 2 ? 8 : 0;
        this.instruction('push', 'rbp', line);
        this.instruction('mov', 'rbp, rsp', line);
        if (loc + fill) this.instruction('sub', `rsp, ${loc + fill}`, line);
        for (const r of regs) this.instruction('push', r, line);
        const place = (offset) => `[rbp-${loc - offset}]`;
        for (const x of inits) {
            for (let k = x.from; k < x.to;) {
                let size = x.to - k < 2 ? 1 : x.to - k < 4 ? 2 : x.to - k < 8 ? 4 : 8;
                const load = (n) => area.bytes.slice(k, k + n).reduceRight((v, b) => (v << 8n) | BigInt(b), 0n);
                if (size === 8 && load(8) >= 0x80000000n && load(8) < (1n << 64n) - 0x80000000n) size = 4;
                this.instruction('mov', `${{ 1: 'byte', 2: 'word', 4: 'dword', 8: 'qword' }[size]} ${place(k)}, ${load(size)}`, line);
                k += size;
            }
        }
        try {
            this.exec(rest);
        } finally {
            this.proc = null;
        }
    }

    /** frame: un solo sub rsp para todas las llamadas de adentro (hasta endf). */
    openFrame(line) {
        const name = `frame?${++this.uniq}`;
        this.frames = [...(this.frames ?? []), { name, before: this.frame }];
        this.frame = 0;
        this.instruction('sub', `rsp, ${name}`, line);
    }

    closeFrame(line) {
        const f = this.frames?.pop();
        if (!f) throw new AsmError('syntax', 'unexpected instruction.');
        this.define(f.name, BigInt(this.frame), { label: false, line });
        this.instruction('add', `rsp, ${f.name}`, line);
        this.frame = f.before;
    }

    /** fastcall función, dato, dato…: RCX, RDX, R8, R9 y la pila, con la sombra de 32 bytes. */
    fastcall(args, indirect, line) {
        const target = args[0];
        if (!target) throw new AsmError('invalid-arg', 'invalid argument.');
        const list = args.slice(1).map((a) => a.trim().replace(/^<([\s\S]*)>$/, '$1').trim()); // <…>: un dato con comas adentro
        const used = Math.max(32, list.length * 8);
        const size = used + (used & 8);
        const alone = this.frame === null;
        if (alone) this.instruction('sub', `rsp, ${size}`, line);
        // Las llamadas anidadas van primero, y su respuesta queda guardada en su lugar.
        const nested = (a) => /^(invoke|fastcall)\s/i.exec(a)?.[1].toLowerCase();
        let called = 0;
        list.forEach((a, k) => {
            const kind = nested(a);
            if (!kind) return;
            if (called) this.instruction('mov', `[rsp+${8 * (called - 1)}], rax`, line);
            this.openFrame(line);
            this.fastcall(splitArgs(a.slice(kind.length + 1)), kind === 'invoke', line);
            this.closeFrame(line);
            called = k + 1;
        });
        const REG = [['rcx', 'rdx', 'r8', 'r9'], ['ecx', 'edx', 'r8d', 'r9d'], ['cx', 'dx', 'r8w', 'r9w'], ['cl', 'dl', 'r8b', 'r9b']];
        const regFor = (k, s) => REG[{ 8: 0, 0: 0, 4: 1, 2: 2, 1: 3 }[s]]?.[k];
        list.forEach((arg, k) => {
            let a = arg;
            const at = 8 * k;
            let address = false;
            if (nested(a)) {
                if (called !== k + 1) {
                    if (k < 4) this.instruction('mov', `${REG[0][k]}, [rsp+${at}]`, line);
                    return; // los de la pila ya están en su lugar
                }
                a = 'rax';
            } else if (/^addr\s/i.test(a)) {
                a = a.slice(5).trim();
                address = true;
            } else {
                const toks = tokenize(a);
                if (splitArgs(a).length > 1 || (toks.length === 1 && toks[0].t === 'str')) {
                    // un texto: se guarda en medio del código, saltándolo
                    const id = ++this.uniq;
                    this.instruction('jmp', `continue?${id}`, line);
                    this.define(`data?${id}`, this.here, { label: false, line });
                    this.data(1, `${a}, 0`, false, line);
                    this.define(`continue?${id}`, this.here, { label: false, line });
                    a = `data?${id}`;
                    address = k < 4; // en la pila, fasm pone la dirección como un número
                }
            }
            if (address) {
                if (k < 4) this.instruction('lea', `${REG[0][k]}, [${a}]`, line);
                else {
                    this.instruction('lea', `rax, [${a}]`, line);
                    this.instruction('mov', `[rsp+${at}], rax`, line);
                }
                return;
            }
            if (/^float\s/i.test(a)) throw new AsmError('illegal', 'illegal instruction.', { why: 'simd' });
            this.curLine = line;
            const op = parseOperand(a, (toks, o) => this.ev(toks, o), 64);
            const s = op.kind === 'reg' ? op.r.size : op.size;
            const reg = regFor(k, s);
            if (k < 4) {
                if (!reg) throw new AsmError('invalid-arg', 'invalid argument.');
                if (op.kind !== 'reg' || op.r.name !== reg) this.instruction('mov', `${reg}, ${a}`, line);
            } else if (op.kind === 'reg') this.instruction('mov', `[rsp+${at}], ${a}`, line);
            else if (op.kind === 'mem') {
                const acc = { 8: 'rax', 0: 'rax', 4: 'eax', 2: 'ax', 1: 'al' }[s];
                if (!acc) throw new AsmError('invalid-arg', 'invalid argument.');
                this.instruction('mov', `${acc}, ${a}`, line);
                this.instruction('mov', `[rsp+${at}], ${acc}`, line);
            } else if (s === 8 || !s) {
                const big = !op.unknown && (op.v >= 0x80000000n || op.v < -0x80000000n);
                if (big) {
                    this.instruction('mov', `rax, ${a}`, line);
                    this.instruction('mov', `[rsp+${at}], rax`, line);
                } else this.instruction('mov', `qword [rsp+${at}], ${s ? a.replace(/^\s*qword\s+/i, '') : a}`, line);
            } else this.instruction('mov', `[rsp+${at}], ${a}`, line);
        });
        this.instruction('call', indirect ? `[${target}]` : target, line);
        if (alone) this.instruction('add', `rsp, ${size}`, line);
        else if (size > this.frame) this.frame = size;
    }

    epilogue(line) {
        const p = this.proc;
        if (p.bits === 64) {
            for (const r of [...p.regs].reverse()) this.instruction('pop', r, line);
            this.instruction('leave', '', line);
            this.instruction('retn', '', line);
            return;
        }
        for (const r of [...p.regs].reverse()) this.instruction('pop', r, line);
        if (p.parmBytes || p.localBytes) this.instruction('leave', '', line);
        if (p.type === 'c' || !p.parmBytes) this.instruction('retn', '', line);
        else this.instruction('retn', String(p.parmBytes), line);
    }

    callMacroBuiltin(kind, argText, line) {
        const args = splitArgs(argText);
        const target = args[0];
        if (!target) throw new AsmError('invalid-arg', 'invalid argument.');
        const list = args.slice(1);
        let count = 0;
        for (const arg of [...list].reverse()) {
            const a = arg.trim();
            const toks = tokenize(a);
            const lowFirst = toks[0]?.t === 'id' ? toks[0].v.toLowerCase() : '';
            if (lowFirst === 'addr') {
                const v = a.slice(4).trim();
                const val = this.ev(tokenize(v), { regs: true });
                if (val.isConst) this.instruction('push', `dword ${v}`, line);
                else {
                    this.instruction('lea', `edx, [${v}]`, line);
                    this.instruction('push', 'edx', line);
                }
            } else if (['invoke', 'cinvoke', 'stdcall', 'ccall'].includes(lowFirst)) {
                this.callMacroBuiltin(lowFirst, a.slice(lowFirst.length).trim(), line);
                this.instruction('push', 'eax', line);
            } else if (toks.length === 1 && toks[0].t === 'str' || toks.some((x) => x.t === 'str') && splitArgs(a).length > 1) {
                // un texto: call por encima del texto, que queda en la pila como dirección
                const cont = `continue?${++this.uniq}`;
                this.instruction('call', cont, line);
                this.data(1, `${a}, 0`, false, line);
                this.define(cont, this.here, { line });
            } else if (lowFirst in SIZES && toks[1]?.v === '[') {
                const sz = SIZES[lowFirst];
                if (sz === 4) this.instruction('push', a, line);
                else {
                    this.instruction('mov', `${sz === 1 ? 'al' : sz === 2 ? 'ax' : 'eax'}, ${a}`, line);
                    this.instruction('push', 'eax', line);
                }
            } else if (toks[0]?.v === '[') {
                this.instruction('push', `dword ${a}`, line);
            } else if (toks.length === 1 && toks[0].t === 'id' && REGS[toks[0].v.toLowerCase()]) {
                this.instruction('push', a, line);
            } else {
                this.instruction('push', `dword ${a}`, line);
            }
            count++;
        }
        if (kind === 'invoke' || kind === 'cinvoke') this.instruction('call', `[${target}]`, line);
        else this.instruction('call', target, line);
        if ((kind === 'ccall' || kind === 'cinvoke') && count) this.instruction('add', `esp, ${count * 4}`, line);
    }
}

/** La sección de recursos de prolijo.inc: la información de versión y el manifest (macro/resource.inc). */
function proResources(rva, stamp) {
    const out = [];
    const dd = (...v) => v.forEach((x) => out.push(...le(BigInt(x), 4)));
    const dw = (...v) => v.forEach((x) => out.push(...le(BigInt(x), 2)));
    const du = (...v) => v.forEach((x) => (typeof x === 'number' ? dw(x) : [...x].forEach((c) => dw(c.codePointAt(0)))));
    const align = () => { while (out.length % 4) out.push(0); };
    const patch = (at, v, n) => le(BigInt(v), n).forEach((b, k) => (out[at + k] = b));
    const HIGH = 0x80000000;
    dd(0, stamp, 0, 2 * 65536, 16, HIGH + 32, 24, HIGH + 80); // la raíz: versiones (16) y manifests (24)
    dd(0, stamp, 0, 65536, 1, HIGH + 56, 0, stamp, 0, 65536, 0, 128);
    dd(0, stamp, 0, 65536, 1, HIGH + 104, 0, stamp, 0, 65536, 0);
    const manifestAt = out.length;
    dd(0);
    // versioninfo
    dd(rva + 144, 0, 0, 0);
    const data = out.length;
    dw(0, 52, 0);
    du('VS_VERSION_INFO', 0, 0);
    dd(0xfeef04bd, 0x00010000, 0x10000, 0, 0x10000, 0, 0, 0, 4, 1, 0, 0, 0);
    const sfi = out.length;
    dd(0);
    du(1, 'StringFileInfo', 0);
    const str = out.length;
    dd(0);
    du(1, '040904E4', 0);
    for (const [name, value] of [
        ['FileDescription', 'Ejemplo del curso de ensamblador (FullCursos)'], ['CompanyName', 'FullCursos'], ['ProductName', 'La Constelacion de Silicio'],
        ['LegalCopyright', 'Material de clase'], ['FileVersion', '1.0'], ['ProductVersion', '1.0'],
    ]) {
        align();
        const at = out.length;
        dw(0, value.length + 1);
        du(1, name, 0);
        align();
        du(value, 0);
        patch(at, out.length - at, 2);
    }
    align();
    patch(str, out.length - str, 4);
    patch(sfi, out.length - sfi, 4);
    const vfi = out.length;
    dd(0);
    du(1, 'VarFileInfo', 0, 0);
    const v = out.length;
    dw(0, 4);
    du(0, 'Translation', 0, 0);
    dw(0, 0);
    patch(v, out.length - v, 2);
    patch(vfi, out.length - vfi, 4);
    patch(data, out.length - data, 2);
    patch(132, out.length - data, 4);
    // el manifest: el programa no pide permisos de administrador
    patch(manifestAt, out.length, 4);
    const text = [
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
        '<assembly xmlns="urn:schemas-microsoft-com:asm.v1" manifestVersion="1.0">',
        '<assemblyIdentity version="1.0.0.0" name="FullCursos.Ejemplo" type="win32"/>',
        '<trustInfo xmlns="urn:schemas-microsoft-com:asm.v3"><security><requestedPrivileges>',
        '<requestedExecutionLevel level="asInvoker" uiAccess="false"/>',
        '</requestedPrivileges></security></trustInfo>',
        '</assembly>',
    ].map((l) => `${l}\r\n`).join('');
    dd(rva + out.length + 16, text.length, 0, 0);
    out.push(...new TextEncoder().encode(text));
    align();
    return out;
}

// ── Ayudas ───────────────────────────────────────────────────────────────────────────────────────────────

function parseParam(p) {
    let name = p.trim();
    const out = { name, required: false, greedy: false, def: undefined };
    if (name.endsWith('&')) { out.greedy = true; name = name.slice(0, -1); }
    if (name.endsWith('*')) { out.required = true; name = name.slice(0, -1); }
    const c = name.indexOf(':');
    if (c >= 0) {
        out.def = name.slice(c + 1).trim();
        name = name.slice(0, c);
    }
    out.name = name.trim();
    return out;
}

function firstWords(text) {
    const m = /^([A-Za-z_.?@$][\w.?@$#!]*)(?:\s*:\s*(?=\S))?\s*([A-Za-z_.?@$][\w.?@$#!]*)?/.exec(text);
    if (!m) return [];
    return [m[1].toLowerCase(), (m[2] ?? '').toLowerCase()];
}

function blockKind(kw) {
    if (['macro', 'repeat', 'while', 'iterate', 'irp', 'proc', 'locals'].includes(kw[0])) return kw[0] === 'irp' ? 'iterate' : kw[0];
    return null;
}

function isEnd(kw, kind) {
    if (kind === 'proc') return kw[0] === 'endp';
    if (kind === 'locals') return kw[0] === 'endl';
    return kw[0] === 'end' && (kw[1] === kind || (kind === 'iterate' && kw[1] === 'irp'));
}

const DIRECTIVES = new Set(['public', 'extrn', 'export', 'format', 'entry', 'segment', 'section', 'include', 'use16', 'use32', 'use64', 'org', 'label', 'align', 'display', 'err',
    'assert', 'define', 'restore', 'purge', 'file', 'local', 'stdcall', 'ccall', 'invoke', 'cinvoke', 'endp', 'locals', 'endl', 'times', 'virtual', 'fastcall', 'frame', 'endf',
    ...Object.keys(DATA), ...Object.keys(RESERVE)]);

function isDirective(w) {
    return DIRECTIVES.has(w);
}

/** Reemplaza identificadores enteros (fuera de comillas) según `fn`. Con `pct`, también % y %%. */
export function replaceIdents(text, fn, pct = false) {
    let out = '';
    let i = 0;
    while (i < text.length) {
        const c = text[i];
        if (c === "'" || c === '"') {
            const j = text.indexOf(c, i + 1);
            const end = j < 0 ? text.length : j + 1;
            out += text.slice(i, end);
            i = end;
            continue;
        }
        if (pct && c === '%') {
            const w = text[i + 1] === '%' ? '%%' : '%';
            const r = fn(w);
            out += r ?? w;
            i += w.length;
            continue;
        }
        if (/[A-Za-z_.?@$]/.test(c) && !(i > 0 && /[0-9]/.test(text[i - 1]) && /[0-9A-Za-z]/.test(out[out.length - 1] ?? ''))) {
            let j = i + 1;
            while (j < text.length && /[\w.?@$#!]/.test(text[j])) j++;
            const w = text.slice(i, j);
            const r = fn(w);
            out += r ?? w;
            i = j;
            continue;
        }
        if (/[0-9]/.test(c)) {
            let j = i + 1;
            while (j < text.length && /[0-9A-Za-z_]/.test(text[j])) j++;
            out += text.slice(i, j);
            i = j;
            continue;
        }
        out += c;
        i++;
    }
    return out;
}

export { stringValue };
