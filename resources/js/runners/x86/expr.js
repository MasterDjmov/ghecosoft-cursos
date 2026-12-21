// Las expresiones de fasm (D139): números en todas sus formas, etiquetas, $, operadores con la prioridad de
// fasm y registros adentro de los corchetes ([ebx + esi*4 + tabla]). El resultado es una forma lineal:
// una constante (BigInt) más registros con su multiplicador.

export class AsmError extends Error {
    /**
     * @param {string} code  la clave del error (illegal, undefined, sizes…), para elegir la criatura y el texto
     * @param {string} message  el mensaje de fasm, en inglés, como lo muestra fasm2
     */
    constructor(code, message, detail = {}) {
        super(message);
        this.code = code;
        this.detail = detail;
        this.loc = null; // { file, line, text }: lo completa el ensamblador
    }
}

export const REGS = {};
['eax', 'ecx', 'edx', 'ebx', 'esp', 'ebp', 'esi', 'edi'].forEach((r, n) => (REGS[r] = { name: r, n, size: 4, cls: 'gpr' }));
['ax', 'cx', 'dx', 'bx', 'sp', 'bp', 'si', 'di'].forEach((r, n) => (REGS[r] = { name: r, n, size: 2, cls: 'gpr' }));
['al', 'cl', 'dl', 'bl', 'ah', 'ch', 'dh', 'bh'].forEach((r, n) => (REGS[r] = { name: r, n, size: 1, cls: 'gpr' }));
// Los del modo largo (64 bits): RAX… y los ocho nuevos, R8 a R15, con sus partes (R8D, R8W, R8B, SIL…).
export const REG64 = ['rax', 'rcx', 'rdx', 'rbx', 'rsp', 'rbp', 'rsi', 'rdi', 'r8', 'r9', 'r10', 'r11', 'r12', 'r13', 'r14', 'r15'];
REG64.forEach((r, n) => (REGS[r] = { name: r, n, size: 8, cls: 'gpr' }));
for (let n = 8; n < 16; n++) {
    REGS[`r${n}d`] = { name: `r${n}d`, n, size: 4, cls: 'gpr' };
    REGS[`r${n}w`] = { name: `r${n}w`, n, size: 2, cls: 'gpr' };
    REGS[`r${n}b`] = { name: `r${n}b`, n, size: 1, cls: 'gpr', rex: true };
}
['spl', 'bpl', 'sil', 'dil'].forEach((r, n) => (REGS[r] = { name: r, n: n + 4, size: 1, cls: 'gpr', rex: true }));
// Los anchos (D139, fase 7): los XMM de SSE, los YMM de AVX y la pila del x87.
for (let n = 0; n < 16; n++) {
    REGS[`xmm${n}`] = { name: `xmm${n}`, n, size: 16, cls: 'xmm' };
    REGS[`ymm${n}`] = { name: `ymm${n}`, n, size: 32, cls: 'ymm' };
    if (n < 8) REGS[`st${n}`] = { name: `st${n}`, n, size: 10, cls: 'st' };
}
REGS.rip = { name: 'rip', n: 16, size: 8, cls: 'ip' };
for (const r of ['ah', 'ch', 'dh', 'bh']) REGS[r].high = true;
['es', 'cs', 'ss', 'ds', 'fs', 'gs'].forEach((r, n) => (REGS[r] = { name: r, n, size: 2, cls: 'sreg' }));

for (const n of [0, 2, 3, 4]) REGS[`cr${n}`] = { name: `cr${n}`, n, size: 0, cls: 'creg' }; // los de control (D139, fase 8)

export const SIZES = { byte: 1, word: 2, dword: 4, fword: 6, pword: 6, qword: 8, tword: 10, tbyte: 10, dqword: 16, xword: 16, yword: 32 };

// ── Tokens ───────────────────────────────────────────────────────────────────────────────────────────────

const ID_START = /[A-Za-z_.?@$]/;
const ID_PART = /[A-Za-z0-9_.?@$#!]/;

/** Parte un renglón (sin el comentario) en tokens: {t:'id'|'num'|'str'|'op', v, raw}. */
export function tokenize(text) {
    const out = [];
    let i = 0;
    while (i < text.length) {
        const c = text[i];
        if (c === ' ' || c === '\t' || c === '\r') { i++; continue; }
        if (c === "'" || c === '"') {
            let s = '';
            let j = i + 1;
            for (;;) {
                if (j >= text.length) throw new AsmError('syntax', 'missing end quote.');
                if (text[j] === c) {
                    if (text[j + 1] === c) { s += c; j += 2; continue; }
                    break;
                }
                s += text[j++];
            }
            out.push({ t: 'str', v: s, raw: text.slice(i, j + 1) });
            i = j + 1;
            continue;
        }
        if (/[0-9]/.test(c)) {
            // Un número con coma: 9.8, 1e5, 2f
            const real = /^(\d+\.\d+(e[+-]?\d+)?f?|\d+e[+-]?\d+f?|\d+f)(?![\w.])/i.exec(text.slice(i));
            if (real) {
                out.push({ t: 'num', v: real[0], raw: real[0], real: Number(real[0].replace(/f$/i, '')) });
                i += real[0].length;
                continue;
            }
            let j = i;
            while (j < text.length && /[0-9A-Za-z_]/.test(text[j])) j++;
            out.push({ t: 'num', v: text.slice(i, j), raw: text.slice(i, j) });
            i = j;
            continue;
        }
        if (ID_START.test(c)) {
            let j = i + 1;
            while (j < text.length && ID_PART.test(text[j])) j++;
            const w = text.slice(i, j);
            // $1F: número hexadecimal (y $ solo, la dirección actual)
            if (/^\$[0-9A-Fa-f]+$/.test(w)) {
                out.push({ t: 'num', v: '0x' + w.slice(1), raw: w });
            } else out.push({ t: 'id', v: w, raw: w });
            i = j;
            continue;
        }
        const two = text.slice(i, i + 2);
        if (two === '<=' || two === '>=' || two === '<>') {
            out.push({ t: 'op', v: two, raw: two });
            i += 2;
            continue;
        }
        out.push({ t: 'op', v: c, raw: c });
        i++;
    }
    return out;
}

/** Saca el comentario (; fuera de comillas). */
export function stripComment(line) {
    let q = null;
    for (let i = 0; i < line.length; i++) {
        const c = line[i];
        if (q) {
            if (c === q) q = null;
        } else if (c === "'" || c === '"') q = c;
        else if (c === ';') return line.slice(0, i);
    }
    return line;
}

/** Parte por comas de primer nivel (fuera de comillas, corchetes, paréntesis y <>). */
export function splitArgs(text) {
    const out = [];
    let depth = 0;
    let q = null;
    let cur = '';
    for (const c of text) {
        if (q) {
            cur += c;
            if (c === q) q = null;
            continue;
        }
        if (c === "'" || c === '"') { q = c; cur += c; continue; }
        if (c === '[' || c === '(' || c === '<') depth++;
        if (c === ']' || c === ')' || c === '>') depth--;
        if (c === ',' && depth === 0) {
            out.push(cur.trim());
            cur = '';
            continue;
        }
        cur += c;
    }
    if (cur.trim() !== '' || out.length) out.push(cur.trim());
    return out;
}

export function parseNumber(s) {
    const low = s.toLowerCase();
    let m;
    if ((m = /^0x([0-9a-f]+)$/.exec(low))) return BigInt('0x' + m[1]);
    if ((m = /^([0-9][0-9a-f]*)h$/.exec(low))) return BigInt('0x' + m[1]);
    if ((m = /^([01]+)b$/.exec(low))) return BigInt('0b' + m[1]);
    if ((m = /^([0-7]+)[oq]$/.exec(low))) return BigInt('0o' + m[1]);
    if ((m = /^([0-9]+)d?$/.exec(low))) return BigInt(m[1]);
    return null;
}

/** Un texto entre comillas como número (little endian: 'AB' = 4241h). */
export function stringValue(s) {
    let v = 0n;
    const bytes = new TextEncoder().encode(s);
    for (let i = bytes.length - 1; i >= 0; i--) v = (v << 8n) | BigInt(bytes[i]);
    return v;
}

// ── El valor de una expresión ────────────────────────────────────────────────────────────────────────────

/** Forma lineal: k + Σ regs[r]·r. `sized` = tamaño de la etiqueta (si la expresión es una etiqueta con tamaño). */
export class Lin {
    constructor(k = 0n, regs = {}) {
        this.k = k;
        this.regs = regs;
        this.real = null; // si es un número con coma (dd 9.8), su valor
        this.unknown = false; // alguna etiqueta todavía sin valor (se resuelve en otra pasada)
        this.sized = 0;
        this.label = null; // el nombre, si es una etiqueta sola
    }

    static of(k) {
        return new Lin(BigInt(k));
    }

    get isConst() {
        return Object.keys(this.regs).length === 0;
    }

    add(o, sign = 1n) {
        const r = new Lin(this.k + sign * o.k, { ...this.regs });
        for (const [name, c] of Object.entries(o.regs)) {
            r.regs[name] = (r.regs[name] ?? 0n) + sign * c;
            if (r.regs[name] === 0n) delete r.regs[name];
        }
        r.unknown = this.unknown || o.unknown;
        // El tamaño de la etiqueta pasa a la suma ([tabla + ebx]: dword si tabla es dd).
        r.sized = this.sized || o.sized;
        return r;
    }
}

const PRIORITY = { '+': 0, '-': 0, '*': 1, '/': 1, mod: 2, and: 3, or: 3, xor: 3, shl: 4, shr: 4 };

/**
 * Evalúa tokens como expresión de fasm.
 * @param {object[]} toks
 * @param {(name: string) => Lin|null} lookup  el valor de un nombre (null si no existe)
 * @param {{ here?: bigint, base?: bigint, regs?: boolean }} ctx
 */
export function evaluate(toks, lookup, ctx = {}) {
    let pos = 0;
    const peek = () => toks[pos];
    const isOp = (v) => {
        const t = toks[pos];
        return t && ((t.t === 'op' && t.v === v) || (t.t === 'id' && t.v.toLowerCase() === v));
    };

    function primary() {
        const t = toks[pos++];
        if (!t) throw new AsmError('expr', 'invalid expression.');
        if (t.t === 'op' && t.v === '(') {
            const v = binary(0);
            if (!isOp(')')) throw new AsmError('expr', 'invalid expression.');
            pos++;
            return v;
        }
        if (t.t === 'op' && (t.v === '-' || t.v === '+')) {
            const v = binary(5);
            if (v.real !== null) return real(t.v === '-' ? -v.real : v.real);
            return t.v === '-' ? Lin.of(0).add(v, -1n) : v;
        }
        if (t.t === 'id' && t.v.toLowerCase() === 'not') {
            const v = binary(5);
            if (!v.isConst) throw new AsmError('invalid-arg', 'invalid argument.');
            const r = Lin.of(~v.k);
            r.unknown = v.unknown;
            return r;
        }
        if (t.t === 'num') {
            if (t.real !== undefined) return real(t.real);
            const v = parseNumber(t.v);
            if (v === null) throw new AsmError('expr', 'invalid number.', { token: t.v });
            return Lin.of(v);
        }
        if (t.t === 'str') return Lin.of(stringValue(t.v));
        if (t.t === 'id') {
            const low = t.v.toLowerCase();
            if (t.v === '$') return Lin.of(ctx.here ?? 0n);
            if (t.v === '$$') return Lin.of(ctx.base ?? 0n);
            if (REGS[low] && (REGS[low].cls === 'gpr' || REGS[low].cls === 'ip')) {
                if (!ctx.regs) throw new AsmError('invalid-arg', 'invalid argument.', { register: low });
                return new Lin(0n, { [low]: 1n });
            }
            const v = lookup(t.v);
            if (!v) throw new AsmError('undefined', `symbol '${t.v}' is undefined or out of scope.`, { symbol: t.v });
            return v;
        }
        throw new AsmError('expr', 'invalid expression.');
    }

    function binary(min) {
        let left = primary();
        for (;;) {
            const t = peek();
            if (!t) break;
            const op = t.t === 'op' ? t.v : t.t === 'id' ? t.v.toLowerCase() : null;
            const p = PRIORITY[op];
            if (p === undefined || p < min) break;
            pos++;
            const right = binary(p + 1);
            left = apply(op, left, right);
        }
        return left;
    }

    function apply(op, a, b) {
        if (a.real !== null || b.real !== null) {
            const [x, y] = [a, b].map((v) => { if (v.real === null && !v.isConst) throw new AsmError('invalid-arg', 'invalid argument.'); return v.real ?? Number(v.k); });
            const r = { '+': x + y, '-': x - y, '*': x * y, '/': x / y }[op];
            if (r === undefined) throw new AsmError('expr', 'invalid expression.');
            return real(r);
        }
        if (op === '+') return a.add(b);
        if (op === '-') return a.add(b, -1n);
        if (op === '*') {
            if (a.isConst) return scale(b, a.k, a.unknown);
            if (b.isConst) return scale(a, b.k, b.unknown);
            throw new AsmError('invalid-arg', 'invalid argument.');
        }
        if (!a.isConst || !b.isConst) throw new AsmError('invalid-arg', 'invalid argument.');
        let k;
        switch (op) {
            case '/': if (b.k === 0n) { if (a.unknown || b.unknown) { k = 0n; break; } throw new AsmError('value', 'division by zero.'); } k = a.k / b.k; break;
            case 'mod': if (b.k === 0n) { if (a.unknown || b.unknown) { k = 0n; break; } throw new AsmError('value', 'division by zero.'); } k = a.k % b.k; break;
            case 'and': k = a.k & b.k; break;
            case 'or': k = a.k | b.k; break;
            case 'xor': k = a.k ^ b.k; break;
            case 'shl': k = b.k > 1024n ? 0n : a.k << b.k; break;
            case 'shr': k = b.k > 1024n ? 0n : a.k >> b.k; break;
        }
        const r = Lin.of(k);
        r.unknown = a.unknown || b.unknown;
        return r;
    }

    function real(v) {
        const r = Lin.of(0);
        r.real = v;
        return r;
    }

    function scale(v, c, unknown) {
        const r = new Lin(v.k * c, {});
        for (const [n, x] of Object.entries(v.regs)) r.regs[n] = x * c;
        r.unknown = v.unknown || unknown;
        return r;
    }

    const v = binary(0);
    if (pos < toks.length) throw new AsmError('expr', 'invalid expression.', { extra: toks[pos].raw });
    if (toks.length === 1 && toks[0].t === 'id') v.label = toks[0].v;
    return v;
}

/** Una condición de `if` / `while`: | & ~ y las comparaciones (= < > <= >= <>), y `defined` / `used`. */
export function evaluateCondition(toks, lookup, ctx, probes) {
    let pos = 0;
    const isOp = (v) => toks[pos] && toks[pos].t === 'op' && toks[pos].v === v;

    function or() {
        let v = and();
        while (isOp('|')) { pos++; const r = and(); v = v || r; }
        return v;
    }
    function and() {
        let v = not();
        while (isOp('&')) { pos++; const r = not(); v = v && r; }
        return v;
    }
    function not() {
        if (isOp('~')) { pos++; return !not(); }
        const t = toks[pos];
        if (t && t.t === 'id' && (t.v.toLowerCase() === 'defined' || t.v.toLowerCase() === 'used')) {
            pos++;
            const name = toks[pos++];
            return t.v.toLowerCase() === 'defined' ? probes.defined(name.v) : probes.used(name.v);
        }
        if (isOp('(')) {
            // ¿paréntesis lógicos o aritméticos? Se prueba lógico si adentro hay una comparación.
            let depth = 0;
            let j = pos;
            let logical = false;
            for (; j < toks.length; j++) {
                const x = toks[j];
                if (x.t === 'op' && x.v === '(') depth++;
                else if (x.t === 'op' && x.v === ')') { depth--; if (depth === 0) break; }
                else if (x.t === 'op' && ['=', '<', '>', '<=', '>=', '<>', '|', '&', '~'].includes(x.v)) logical = true;
            }
            if (logical && j === toks.length - 1 || logical && toks[j + 1]?.t === 'op' && ['|', '&', ')'].includes(toks[j + 1].v)) {
                pos++;
                const v = or();
                pos++; // )
                return v;
            }
        }
        return relation();
    }
    function arith() {
        const start = pos;
        let depth = 0;
        while (pos < toks.length) {
            const t = toks[pos];
            if (t.t === 'op') {
                if (t.v === '(') depth++;
                else if (t.v === ')') { if (depth === 0) break; depth--; }
                else if (depth === 0 && ['=', '<', '>', '<=', '>=', '<>', '|', '&'].includes(t.v)) break;
            }
            pos++;
        }
        try {
            return evaluate(toks.slice(start, pos), lookup, ctx);
        } catch (e) {
            // `if eax = 0`: fasm no sabe cuánto va a valer un registro cuando el programa corra.
            if (e instanceof AsmError && e.detail?.register) throw new AsmError('not-comparable', 'values not comparable.', e.detail);
            throw e;
        }
    }
    function relation() {
        const a = arith();
        const t = toks[pos];
        if (t && t.t === 'op' && ['=', '<', '>', '<=', '>=', '<>'].includes(t.v)) {
            pos++;
            const b = arith();
            const d = a.add(b, -1n);
            if (!d.isConst) return t.v === '<>';
            switch (t.v) {
                case '=': return d.k === 0n;
                case '<': return d.k < 0n;
                case '>': return d.k > 0n;
                case '<=': return d.k <= 0n;
                case '>=': return d.k >= 0n;
                case '<>': return d.k !== 0n;
            }
        }
        return a.k !== 0n;
    }
    const v = or();
    if (pos < toks.length) throw new AsmError('expr', 'invalid expression.');
    return v;
}
