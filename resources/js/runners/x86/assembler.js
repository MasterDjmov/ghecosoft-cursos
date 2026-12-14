// El ensamblador de la Constelación (D139): la parte de fasm (fasm 1.73 y fasm2) que usa el curso, con el
// mismo resultado byte a byte. Varias pasadas hasta que las etiquetas no cambian (como fasm), macros de fasm2
// (macro / end macro, local), if / else, repeat, while, equ, y las macros de proc32.inc armadas por dentro
// (proc, locals, uses, stdcall, ccall). Arma el ejecutable: ELF de 32 bits o binario.

import { AsmError, Lin, REGS, SIZES, evaluate, evaluateCondition, splitArgs, stripComment, tokenize, parseNumber, stringValue } from './expr.js';
import { encode, isInstruction, parseOperand, le } from './encoder.js';

export { AsmError };

const MAX_PASSES = 24;
const DATA = { db: 1, dw: 2, du: 2, dd: 4, dp: 6, df: 6, dq: 8, dt: 10 };
const RESERVE = { rb: 1, rw: 2, rd: 4, rp: 6, rf: 6, rq: 8, rt: 10 };
const ELF_BASE = 0x08048000n;
// Lo que el alumno incluye y ya viene armado por dentro.
const BUILTIN_INCLUDES = new Set(['macro/proc32.inc']);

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
    constructor({ name = 'main.asm', files = () => null } = {}) {
        this.name = name;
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
            this.phnumUsed = this.prevPhnum ?? 1;
            result = this.onePass(lines);
            const stable = pass > 1 && !this.changed && this.segments.length === this.phnumUsed;
            this.prev = this.sym;
            this.prevUsed = this.used;
            this.prevAnon = this.anon;
            this.prevPhnum = this.segments.length;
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
                if (BUILTIN_INCLUDES.has(m[2].replace(/\\/g, '/').toLowerCase())) { i = n; continue; }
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
        this.newFormat('binary');
        this.exec(lines);
        if (this.proc) throw this.fail(new AsmError('missing-end', 'missing end directive.'), lines[lines.length - 1]);
        return this.output();
    }

    newFormat(kind, opts = {}) {
        this.format = kind;
        this.segments = [];
        if (kind === 'elf') {
            this.bits = 32;
            this.abi = opts.abi ?? 0;
            const phnum = this.phnumUsed ?? 1;
            const header = 52 + 32 * phnum;
            this.seg = { flags: 7, fileOff: 0, vaddr: ELF_BASE, bytes: [], init: header, reserved: false, headerSize: header };
            this.seg.bytes.length = header;
            this.seg.bytes.fill(0);
            this.segments.push(this.seg);
            this.seg.empty = true;
        } else {
            this.bits = 16;
            this.seg = { flags: 7, fileOff: 0, vaddr: 0n, bytes: [], init: 0 };
            this.segments.push(this.seg);
        }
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

    define(name, value, { size = 0, label = true, line, redefinable = false } = {}) {
        const full = this.fullName(name);
        if (!/^[A-Za-z_.?@$][\w.?@$#!]*$/.test(full) || REGS[full.toLowerCase()]) {
            throw new AsmError('invalid-name', `invalid name.`, { symbol: name });
        }
        const old = this.sym.get(full);
        if (old && !(redefinable && old.redefinable)) {
            throw new AsmError('redefined', `definition of '${name}' in conflict with already defined symbol.`, { symbol: name });
        }
        const v = value instanceof Lin ? value : Lin.of(value);
        const entry = { v, size, label, redefinable, line, count: (old?.count ?? 0) + 1 };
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
        if (this.proc && !name.startsWith('.')) candidates.push(this.proc.name + '.' + name);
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
        // Todavía no existe: puede estar más abajo. Se sigue con un valor de prueba y se avisa al final.
        this.unknownUsed = true;
        this.lineUnknown = true;
        if (!this.firstUndefined) this.firstUndefined = this.fail(new AsmError('undefined', `symbol '${name}' is undefined or out of scope.`, { symbol: name }), this.curLine);
        this.used.add(this.fullName(name));
        const l = Lin.of(this.here);
        l.unknown = true;
        return l;
    }

    withSize(entry) {
        const l = new Lin(entry.v.k, { ...entry.v.regs });
        l.sized = entry.size;
        l.unknown = entry.v.unknown;
        return l;
    }

    ev(toks, opts = {}) {
        return evaluate(toks, (n) => this.lookup(n), { here: this.here, base: this.seg.vaddr, regs: opts.regs });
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

    reserve(count, fill = 0) {
        if (count < 0) throw new AsmError('value', 'value out of range.');
        if (count > 64 * 1024 * 1024) throw new AsmError('memory', 'out of memory.');
        for (let i = 0; i < count; i++) this.seg.bytes.push(fill);
    }

    // ── Ejecutar renglones ───────────────────────────────────────────────────────────────────────────────

    substitute(text) {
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
            defined: (n) => this.sym.has(this.fullName(n)) || this.prev.has(this.fullName(n)),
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
                this.define(word, this.here, { size: DATA[sl] ?? RESERVE[sl], line });
                return this.statement(text.slice(text.indexOf(second.raw, text.indexOf(word) + word.length)), line);
            }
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
        if (low === 'segment') return this.segmentDirective(rest(), line);
        if (low === 'use32') { this.bits = 32; return; }
        if (low === 'use16') { this.bits = 16; return; }
        if (low === 'use64') throw new AsmError('illegal', 'illegal instruction.', { why: '64' });
        if (low === 'org') {
            const v = this.num(rest());
            this.seg.vaddr = v.k - BigInt(this.seg.bytes.length);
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
            const pad = Number((BigInt(a) - (this.here % BigInt(a))) % BigInt(a));
            this.reserve(pad, 0x90);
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
        if (low === 'file') throw new AsmError('illegal', 'illegal instruction.', { why: 'file' });

        // proc32: lo de adentro del proc
        if (low === 'stdcall' || low === 'ccall' || low === 'invoke' || low === 'cinvoke') return this.callMacroBuiltin(low, rest(), line);
        if (this.proc && (low === 'ret' || low === 'retn') && low === 'ret' && !rest()) return this.epilogue(line);
        if (low === 'endp') throw new AsmError('syntax', 'unexpected instruction.');
        if (low === 'locals' || low === 'endl') return;

        if (!word) throw new AsmError('syntax', 'illegal instruction.');
        if (!isInstruction(low)) throw new AsmError('illegal', 'illegal instruction.', { word });
        return this.instruction(low, rest(), line);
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
        if (this.bits !== 32) throw new AsmError('illegal', 'illegal instruction.', { why: 'use16' });
        let parts = args ? splitArgs(args) : [];
        // push/pop/inc/dec con varios operandos separados por espacios (fasm): push eax ebx
        if ((m === 'push' || m === 'pop') && parts.length === 1 && /^\s*[a-z]{2,3}(\s+[a-z]{2,3})+\s*$/i.test(parts[0]) && parts[0].trim().split(/\s+/).every((r) => REGS[r.toLowerCase()])) {
            for (const r of parts[0].trim().split(/\s+/)) this.instruction(m, r, line);
            return;
        }
        this.lineUnknown = false;
        const site = this.site++;
        let bytes;
        try {
            const ops = parts.map((p) => parseOperand(p, (toks, o) => this.ev(toks, o)));
            bytes = encode(m, ops, {
                addr: this.here,
                site,
                isLong: (s) => this.longSites.has(s),
                setLong: (s) => { this.longSites.add(s); this.changed = true; },
            });
        } catch (e) {
            // Como fasm: si la orden usa un nombre que todavía no tiene valor (está más abajo), el error puede
            // desaparecer en la pasada siguiente. Se reserva un lugar y se vuelve a probar.
            if (!this.lineUnknown || !(e instanceof AsmError)) throw e;
            bytes = [0x90];
        }
        this.emit(bytes, line);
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
            if (toks.length === 1 && toks[0].t === 'op' && toks[0].v === '?') {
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
            if (!v.isConst) throw new AsmError('invalid-arg', 'invalid argument.');
            const bits = BigInt(unit * 8);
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
            return;
        }
        if (words[0] === 'elf64' || words[0] === 'pe64') throw new AsmError('format', 'format not supported yet.', { why: '64' });
        if (words[0] === 'pe' || words[0] === 'ms' || words[0] === 'coff' || words[0] === 'mz') throw new AsmError('format', 'format not supported yet.', { why: 'windows' });
        if (words[0] === 'elf') throw new AsmError('format', 'format not supported yet.', { why: 'object' });
        throw new AsmError('format', 'invalid argument.');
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
        if (this.format === 'binary') {
            const seg = this.segments[0];
            const image = new Uint8Array(seg.bytes.slice(0, seg.init));
            return { format: 'binary', image, lineMap: this.lineMap, symbols: this.symbolList(), display: this.displayed ?? '' };
        }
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

    symbolList() {
        const list = [];
        for (const [name, s] of this.sym) {
            if (!s.label || name.includes('?') || !s.v.isConst) continue;
            list.push({ name, addr: Number(s.v.k), size: s.size, file: s.line?.origin.file });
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
        this.proc = { name: full, type, regs, parmBytes, localBytes, loc };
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

    epilogue(line) {
        const p = this.proc;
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

const DIRECTIVES = new Set(['format', 'entry', 'segment', 'section', 'include', 'use16', 'use32', 'use64', 'org', 'label', 'align', 'display', 'err',
    'assert', 'define', 'restore', 'purge', 'file', 'local', 'stdcall', 'ccall', 'invoke', 'cinvoke', 'endp', 'locals', 'endl', 'times', 'virtual',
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
