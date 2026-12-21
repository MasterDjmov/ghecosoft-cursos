// La biblioteca de C de la Constelación (D139, fase 6): printf, scanf, los textos, los archivos, la memoria y qsort, para
// la libc.so.6 del Linux de mentira y el MSVCRT.DLL del Windows. Se comporta como la de verdad también en lo que
// sorprende: printf junta el texto en un búfer, y si el programa se va con syscall, lo que quedó ahí se pierde.

import { Exit } from './calls.js';

const enc = new TextEncoder();
const latin = (bytes) => { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return s; };
const toBytes = (s) => Uint8Array.from(s, (c) => c.charCodeAt(0));

export const ERRNO = {
    1: 'Operation not permitted', 2: 'No such file or directory', 3: 'No such process', 9: 'Bad file descriptor', 10: 'No child processes', 12: 'Cannot allocate memory',
    13: 'Permission denied', 14: 'Bad address', 17: 'File exists', 21: 'Is a directory', 22: 'Invalid argument', 25: 'Inappropriate ioctl for device', 29: 'Illegal seek', 32: 'Broken pipe', 38: 'Function not implemented',
};

/** Lo que la biblioteca de C guarda por su cuenta: los FILE con sus búferes, la memoria de malloc, errno, rand… */
export class CRuntime {
    /** @param {object} proc  el proceso; @param {{ data: number }} at  dónde están los datos de la biblioteca */
    constructor(proc, at) {
        this.proc = proc;
        this.data = at.data;
        this.files = new Map();
        this.blocks = new Map(); // dirección → tamaño
        this.seed = null;
        this.token = 0;
        [0, 1, 2].forEach((k) => this.addFile(this.data + 0x100 + 0x30 * k, { id: proc.stdioId(k), read: k === 0, write: k > 0, mode: k === 2 ? 'none' : k === 1 ? proc.stdoutMode() : 'full' }));
        [this.stdin, this.stdout, this.stderr] = [...this.files.keys()];
        this.errnoAt = this.data;
    }

    /** __iob_func (MSVCRT): la tabla de FILE; el 0 es la entrada, el 1 la salida y el 2 los errores (48 bytes cada uno). */
    iob() {
        return this.stdin;
    }

    addFile(ptr, f) {
        this.files.set(ptr, { ptr, out: [], in: [], at: 0, eof: false, error: false, ...f });
        return ptr;
    }

    file(ptr) {
        return this.files.get(ptr) ?? null;
    }

    put(f, bytes) {
        if (!f || !f.write) return false;
        for (const b of bytes) {
            f.out.push(b);
            if (b === 10 && f.mode === 'line') this.flush(f);
        }
        if (f.mode === 'none' || f.out.length >= 4096) this.flush(f);
        return true;
    }

    flush(f) {
        if (!f.out.length) return;
        const data = Uint8Array.from(f.out);
        f.out = [];
        this.proc.ioWrite(f.id, data);
    }

    flushAll() {
        for (const f of this.files.values()) this.flush(f);
    }

    /** La letra que sigue, sin sacarla; -1 al final. Si el teclado todavía no dio nada, el programa espera (Block). */
    peek(f) {
        if (f.at < f.in.length) return f.in[f.at];
        if (f.eof) return -1;
        const out = this.files.get(this.stdout);
        if (f.ptr === this.stdin && out?.mode !== 'full') this.flush(out); // como en una terminal: primero se ve la pregunta
        const data = this.proc.ioRead(f.id, 4096);
        if (!data || !data.length) { f.eof = true; return -1; }
        f.in = f.in.slice(f.mark ?? f.at).concat([...data]);
        f.at -= f.mark ?? f.at;
        if (f.mark !== undefined) f.mark = 0;
        return f.in[f.at];
    }

    next(f) {
        const b = this.peek(f);
        if (b >= 0) f.at++;
        return b;
    }

    /** Lee algo del archivo; si en el medio hay que esperar al teclado, queda como si no se hubiera leído nada. */
    attempt(f, read) {
        f.mark = f.at;
        try {
            return read();
        } catch (e) {
            f.at = f.mark;
            throw e;
        } finally {
            f.mark = undefined;
        }
    }

    setErrno(n) {
        this.proc.mem.write(this.errnoAt, 4, n);
    }

    get errno() {
        return this.proc.mem.read(this.errnoAt, 4);
    }

    malloc(size) {
        const at = this.proc.alloc(Math.max(size, 1));
        this.blocks.set(at, size);
        return at;
    }

    text(s) {
        const b = enc.encode(s + '\0');
        const at = this.proc.alloc(b.length);
        this.proc.mem.load(at, b);
        return at;
    }

    /** rand(): la de cada biblioteca, con la misma semilla da los mismos números que en la compu. */
    rand() {
        if (this.proc.os === 'windows') {
            this.seed = (Math.imul(this.seed ?? 1, 214013) + 2531011) | 0;
            return (this.seed >> 16) & 0x7fff;
        }
        if (!this.table) this.srand(1);
        const t = this.table;
        const v = (t[t.length - 3] + t[t.length - 31]) | 0;
        t.push(v);
        t.shift();
        return v >>> 1;
    }

    srand(seed) {
        this.seed = seed;
        let r = seed | 0 || 1;
        const t = [r];
        for (let i = 1; i < 31; i++) {
            r = Number((16807n * BigInt(r)) % 2147483647n);
            if (r < 0) r += 2147483647;
            t.push(r);
        }
        for (let i = 31; i < 34; i++) t.push(t[i - 31]);
        for (let i = 34; i < 344; i++) t.push((t[i - 31] + t[i - 3]) | 0);
        this.table = t.slice(-31);
    }
}

const raw = (proc, ptr, max = 1 << 20) => {
    const out = [];
    for (let i = 0; i < max; i++) {
        const b = proc.mem.read8(ptr + i);
        if (!b) break;
        out.push(b);
    }
    return out;
};
const store = (proc, ptr, bytes, zero = true) => {
    bytes.forEach((b, i) => proc.mem.write8(ptr + i, b));
    if (zero) proc.mem.write8(ptr + bytes.length, 0);
};
const str = (proc, ptr) => proc.cstr(ptr);

// ── printf ───────────────────────────────────────────────────────────────────────────────────────────────

/** El texto que arma printf, en bytes. next(tipo) da el dato que sigue. */
export function format(proc, fmt, next) {
    const f = latin(raw(proc, fmt));
    const windows = proc.os === 'windows';
    let out = '';
    const re = /%([-+ 0#]*)(\*|\d+)?(?:\.(\*|\d*))?(hh|h|ll|l|I64|z|j|t|L)?([diouxXcspeEfFgGaAn%])|[^%]+|%/g;
    for (const m of f.matchAll(re)) {
        if (!m[5]) { out += m[0]; continue; }
        let [, flags, width, prec, len, conv] = m;
        if (conv === '%') { out += '%'; continue; }
        let w = width === '*' ? next('i') : Number(width ?? 0);
        if (w < 0) { flags += '-'; w = -w; }
        const p = prec === undefined ? null : prec === '*' ? next('i') : Number(prec || 0);
        const wide = len === 'll' || len === 'I64' || len === 'j' || len === 'z' || len === 't' || (len === 'l' && !windows);
        let s;
        let sign = '';
        let number = true;
        if (conv === 'd' || conv === 'i') {
            let v = wide ? next('l') : BigInt(next('i'));
            if (len === 'h') v = BigInt.asIntN(16, v);
            if (len === 'hh') v = BigInt.asIntN(8, v);
            s = (v < 0n ? -v : v).toString();
            sign = v < 0n ? '-' : flags.includes('+') ? '+' : flags.includes(' ') ? ' ' : '';
            if (p === 0 && v === 0n) s = '';
        } else if ('ouxX'.includes(conv)) {
            let v = wide ? BigInt.asUintN(64, next('l')) : BigInt(next('u'));
            if (len === 'h') v = BigInt.asUintN(16, v);
            if (len === 'hh') v = BigInt.asUintN(8, v);
            s = v.toString(conv === 'o' ? 8 : conv === 'u' ? 10 : 16);
            if (conv === 'X') s = s.toUpperCase();
            if (flags.includes('#') && v) sign = conv === 'x' ? '0x' : conv === 'X' ? '0X' : conv === 'o' ? '0' : '';
        } else if (conv === 'p') {
            const v = BigInt.asUintN(64, next('l'));
            number = false;
            s = windows ? v.toString(16).toUpperCase().padStart(proc.bits / 4, '0') : v ? `0x${v.toString(16)}` : '(nil)';
        } else if (conv === 'c') {
            s = String.fromCharCode(next('i') & 0xff);
            number = false;
        } else if (conv === 's') {
            const at = next('p');
            s = at ? latin(raw(proc, at, p ?? undefined)) : p !== null && p < 6 && !windows ? '' : '(null)';
            number = false;
        } else if (conv === 'n') continue;
        else {
            const bits = next('f'); // los 8 bytes del double
            const v = realOf(bits);
            const low = conv.toLowerCase();
            sign = bits >> 63n && !(windows && Number.isNaN(v)) ? '-' : flags.includes('+') ? '+' : flags.includes(' ') ? ' ' : '';
            s = Number.isFinite(v) ? realText(Math.abs(v), low, p ?? 6, flags.includes('#'), windows) : windows ? (Number.isNaN(v) ? '1.#IND' : '1.#INF').padEnd(3 + (p ?? 6), '0').slice(0, Math.max(6, 2 + (p ?? 6))) : Number.isNaN(v) ? 'nan' : 'inf';
            if (!Number.isFinite(v)) flags = flags.replace('0', '');
            if (conv !== low) s = s.toUpperCase();
        }
        if (number && p !== null && !'eEfFgGaA'.includes(conv)) s = s.padStart(p, '0');
        if (flags.includes('-')) s = (sign + s).padEnd(w);
        else if (flags.includes('0') && number && (p === null || 'eEfFgG'.includes(conv))) s = sign + s.padStart(w - sign.length, '0');
        else s = (sign + s).padStart(w);
        out += s;
    }
    return toBytes(out);
}

// ── scanf ────────────────────────────────────────────────────────────────────────────────────────────────

const isSpace = (c) => c === 32 || (c >= 9 && c <= 13);

function scan(proc, fmt, src, next) {
    const f = latin(raw(proc, fmt));
    let done = 0;
    let any = false;
    const skip = () => { while (isSpace(src.peek())) src.next(); };
    const re = /%(\*)?(\d+)?(hh|h|ll|l|I64|z)?(\[\^?\]?[^\]]*\]|[diuxXcsn%fgeE])|\s+|[^%\s]/g;
    for (const m of f.matchAll(re)) {
        if (!m[4]) {
            if (/^\s/.test(m[0])) { skip(); continue; }
            if (src.peek() !== m[0].charCodeAt(0)) return any || src.peek() >= 0 || done ? done : -1;
            src.next();
            continue;
        }
        const [, star, width, len, conv] = m;
        if (conv !== 'c' && conv[0] !== '[' && conv !== 'n') skip();
        if (conv === 'n') { proc.mem.write(next('p'), 4, src.count); continue; }
        if (src.peek() < 0) return done || any ? done : -1;
        any = true;
        const max = Number(width ?? (conv === 'c' ? 1 : Infinity));
        const got = [];
        if (conv === 'c') while (got.length < max && src.peek() >= 0) got.push(src.next());
        else if (conv === 's') while (got.length < max && src.peek() >= 0 && !isSpace(src.peek())) got.push(src.next());
        else if (conv[0] === '[') {
            const not = conv[1] === '^';
            const set = new Set();
            const body = conv.slice(not ? 2 : 1, -1);
            for (let k = 0; k < body.length; k++) {
                if (body[k + 1] === '-' && k + 2 < body.length) { for (let c = body.charCodeAt(k); c <= body.charCodeAt(k + 2); c++) set.add(c); k += 2; } else set.add(body.charCodeAt(k));
            }
            while (got.length < max && src.peek() >= 0 && set.has(src.peek()) !== not) got.push(src.next());
            if (!got.length) return done;
        } else if ('fgeE'.includes(conv)) {
            // un número con coma: %f guarda un float; %lf, un double
            while (got.length < max && src.peek() >= 0 && /^[-+]?(\d*\.?\d*)?(\d[eE][-+]?\d*)?$/.test(latin([...got, src.peek()]))) got.push(src.next());
            if (!/\d/.test(latin(got))) return done;
            if (star) continue;
            const v = new DataView(new ArrayBuffer(8));
            const at = next('p');
            if (len === 'l') { v.setFloat64(0, Number(latin(got))); proc.mem.write(at, 8, v.getBigUint64(0)); } else { v.setFloat32(0, Number(latin(got))); proc.mem.write(at, 4, v.getUint32(0)); }
            done++;
            continue;
        } else {
            if ((src.peek() === 43 || src.peek() === 45) && got.length < max) got.push(src.next());
            const hex = conv === 'x' || conv === 'X';
            const ok = (c) => (c >= 48 && c <= 57) || (hex && ((c >= 65 && c <= 70) || (c >= 97 && c <= 102)));
            while (got.length < max && ok(src.peek())) got.push(src.next());
            const text = latin(got);
            if (!/[0-9a-f]/i.test(text)) return done;
            if (star) continue;
            let v = BigInt((hex ? '0x' : '') + text.replace(/^[-+]/, ''));
            if (text[0] === '-') v = -v;
            const size = len === 'hh' ? 1 : len === 'h' ? 2 : len === 'll' || len === 'I64' || len === 'z' || (len === 'l' && proc.os !== 'windows') ? 8 : 4;
            const at = next('p');
            if (size === 8) proc.mem.write(at, 8, BigInt.asUintN(64, v));
            else proc.mem.write(at, size, Number(BigInt.asUintN(8 * size, v)));
            done++;
            continue;
        }
        if (star) continue;
        store(proc, next('p'), got, conv !== 'c');
        done++;
    }
    return done;
}

const fileSource = (c, f) => ({ count: 0, peek: () => c.peek(f), next() { this.count++; return c.next(f); } });
const textSource = (bytes) => ({ count: 0, peek() { return this.count < bytes.length ? bytes[this.count] : -1; }, next() { return bytes[this.count++]; } });

/** strtol: la base, el signo y hasta dónde llegó. */
function parseLong(proc, ptr, base) {
    const b = raw(proc, ptr, 200);
    let k = 0;
    while (isSpace(b[k])) k++;
    let neg = false;
    if (b[k] === 43 || b[k] === 45) neg = b[k++] === 45;
    const hexa = b[k] === 48 && (b[k + 1] | 32) === 120;
    if ((base === 0 || base === 16) && hexa) { base = 16; k += 2; } else if (base === 0) base = b[k] === 48 ? 8 : 10;
    const from = k;
    let v = 0n;
    for (; k < b.length; k++) {
        const c = b[k];
        const d = c >= 48 && c <= 57 ? c - 48 : (c | 32) >= 97 && (c | 32) <= 122 ? (c | 32) - 87 : 99;
        if (d >= base) break;
        v = v * BigInt(base) + BigInt(d);
    }
    return { value: neg ? -v : v, end: k === from ? ptr : ptr + k };
}
const clamp = (v, bits) => { const top = (1n << BigInt(bits - 1)) - 1n; return v > top ? top : v < -top - 1n ? -top - 1n : v; };
const compare = (a, b, n = Infinity) => {
    for (let i = 0; i < Math.min(Math.max(a.length, b.length) + 1, n); i++) {
        const d = (a[i] ?? 0) - (b[i] ?? 0);
        if (d) return d;
        if (!a[i]) break;
    }
    return 0;
};
const lower = (c) => (c >= 65 && c <= 90 ? c + 32 : c);
const upper = (c) => (c >= 97 && c <= 122 ? c - 32 : c);
const charTest = (test) => ({ s: 'i', r: 'i', leaf: true, f([c]) { return test(c) ? 1 : 0; } });
const MODES = { r: { read: true }, w: { write: true, create: true, trunc: true }, a: { write: true, create: true, append: true }, 'r+': { read: true, write: true }, 'w+': { read: true, write: true, create: true, trunc: true }, 'a+': { read: true, write: true, create: true, append: true } };

const realOf = (bits) => { const v = new DataView(new ArrayBuffer(8)); v.setBigUint64(0, bits); return v.getFloat64(0); };

/** Las cifras exactas de un double: `digits` detrás de la coma, redondeando al par (Linux) o hacia arriba (MSVCRT). */
function fixed(v, digits, up) {
    if (v === 0) return `0${digits ? `.${'0'.repeat(digits)}` : ''}`;
    const view = new DataView(new ArrayBuffer(8));
    view.setFloat64(0, v);
    const bits = view.getBigUint64(0);
    const e = Number((bits >> 52n) & 0x7ffn);
    let num = (bits & 0xfffffffffffffn) | (e ? 1n << 52n : 0n);
    const shift = (e || 1) - 1075;
    let den = 1n;
    if (shift > 0) num <<= BigInt(shift); else den <<= BigInt(-shift);
    num *= 10n ** BigInt(Math.max(digits, 0));
    if (digits < 0) den *= 10n ** BigInt(-digits);
    let q = num / den;
    const rest = (num % den) * 2n;
    if (rest > den || (rest === den && (up || q % 2n === 1n))) q++;
    const t = q.toString().padStart(Math.max(digits, 0) + 1, '0');
    return digits > 0 ? `${t.slice(0, -digits)}.${t.slice(-digits)}` : t;
}

/** Un número positivo como lo escriben %f, %e y %g. */
function realText(v, conv, p, alt, windows) {
    if (conv === 'f') return fixed(v, p, windows) + (alt && !p ? '.' : '');
    const power = (digits) => { // la mantisa con `digits` cifras después de la coma y su potencia de 10
        if (v === 0) return [`0${digits ? `.${'0'.repeat(digits)}` : ''}`, 0];
        let e = Math.floor(Math.log10(v));
        let t = fixed(v, digits - e, windows).replace('.', '').replace(/^0+/, '');
        if (t.length > digits + 1) { e++; t = fixed(v, digits - e, windows).replace('.', '').replace(/^0+/, ''); } else if (t.length < digits + 1) { e--; t = fixed(v, digits - e, windows).replace('.', '').replace(/^0+/, ''); }
        return [digits ? `${t[0]}.${t.slice(1, digits + 1)}` : t[0], e];
    };
    const tail = (e) => `e${e < 0 ? '-' : '+'}${String(Math.abs(e)).padStart(windows ? 3 : 2, '0')}`;
    if (conv === 'e') { const [t, e] = power(p); return t + tail(e); }
    const digits = Math.max(p, 1);
    const [t, e] = power(digits - 1);
    const s = e < -4 || e >= digits ? [t, tail(e)] : [fixed(v, digits - 1 - e, windows), ''];
    return (alt || !s[0].includes('.') ? s[0] : s[0].replace(/\.?0+$/, '')) + s[1];
}

/**
 * Los datos de una función con «...» (printf, scanf), uno por uno. Los números con coma viajan aparte: en Linux, en
 * XMM0 a XMM7, si AL dice que hay (con AL en 0 printf ni los mira); en Windows, en el registro entero de su posición.
 */
function varargs(proc, skip, arg) {
    const { cpu } = proc;
    let k = skip;
    if (proc.bits !== 64) return (kind) => { if (kind !== 'f') return arg(k++, kind); const low = arg(k++, 'r'); return low | (arg(k++, 'r') << 32n); };
    if (proc.os === 'windows') return (kind) => (kind === 'f' ? arg(k++, 'r') : arg(k++, kind));
    const many = Number(cpu.q[0] & 0xffn);
    let reals = 0;
    let stack = 6;
    return (kind) => {
        if (kind !== 'f') return k < 6 ? arg(k++, kind) : arg(stack++, kind);
        if (reals < 8) return many ? cpu.x.q[4 * reals++] : (reals++, 0n);
        return arg(stack++, 'r');
    };
}

const printTo = (name, skip, pick) => ({ s: 'ppp'.slice(0, skip), r: 'i', f(args, arg) {
    let k = skip;
    const next = varargs(this, skip, arg);
    const out = format(this, args[args.length - 1], (kind) => { k++; return next(kind); });
    pick.call(this, args, out);
    this.note(name, [...args.slice(0, -1).map(hex), str(this, args[args.length - 1]), ...(k > skip ? ['…'] : [])], out.length);
    return out.length;
} });
const hex = (v) => `0x${v.toString(16)}`;

/** Las funciones: s, de qué es cada dato (i: int, u: unsigned, p: dirección o tamaño, l: 64 bits); r, la respuesta. */
export const C = {
    printf: printTo('printf', 1, function (_, out) { this.c.put(this.c.file(this.c.stdout), out); }),
    fprintf: printTo('fprintf', 2, function ([f], out) { this.c.put(this.c.file(f), out); }),
    sprintf: printTo('sprintf', 2, function ([dst], out) { store(this, dst, out); }),
    snprintf: { s: 'ppp', r: 'i', f([dst, size, fmt], arg) {
        const out = format(this, fmt, varargs(this, 3, arg));
        if (size) store(this, dst, out.slice(0, size - 1));
        return this.note('snprintf', [hex(dst), size, str(this, fmt), '…'], out.length);
    } },
    puts: { s: 'p', r: 'i', f([p]) {
        this.c.put(this.c.file(this.c.stdout), [...raw(this, p), 10]);
        this.note('puts', [str(this, p)], 1);
        return raw(this, p).length + 1;
    } },
    putchar: { s: 'i', r: 'i', f([c]) {
        this.c.put(this.c.file(this.c.stdout), [c & 0xff]);
        return this.note('putchar', [JSON.stringify(String.fromCharCode(c & 0xff))], c & 0xff);
    } },
    fputc: { s: 'ip', r: 'i', f([c, f]) { return this.c.put(this.c.file(f), [c & 0xff]) ? c & 0xff : -1; } },
    fputs: { s: 'pp', r: 'i', f([p, f]) {
        const ok = this.c.put(this.c.file(f), raw(this, p));
        return this.note('fputs', [str(this, p), hex(f)], ok ? 1 : -1);
    } },
    scanf: { s: 'p', r: 'i', f([fmt], arg) {
        const f = this.c.file(this.c.stdin);
        let k = 1;
        const n = this.c.attempt(f, () => scan(this, fmt, fileSource(this.c, f), (kind) => arg(k++, kind)));
        return this.note('scanf', [str(this, fmt), '…'], n);
    } },
    sscanf: { s: 'pp', r: 'i', f([text, fmt], arg) {
        let k = 2;
        return this.note('sscanf', [str(this, text), str(this, fmt), '…'], scan(this, fmt, textSource(raw(this, text)), (kind) => arg(k++, kind)));
    } },
    fscanf: { s: 'pp', r: 'i', f([f, fmt], arg) {
        let k = 2;
        return this.note('fscanf', [hex(f), str(this, fmt), '…'], scan(this, fmt, fileSource(this.c, this.c.file(f)), (kind) => arg(k++, kind)));
    } },
    getchar: { s: '', r: 'i', f() { return this.note('getchar', [], this.c.next(this.c.file(this.c.stdin))); } },
    fgetc: { s: 'p', r: 'i', f([f]) { return this.c.next(this.c.file(f)); } },
    fgets: { s: 'pip', r: 'p', f([dst, size, ptr]) {
        const f = this.c.file(ptr);
        if (!f || !f.read) return this.note('fgets', [hex(dst), size, hex(ptr)], 0);
        const got = this.c.attempt(f, () => {
            const out = [];
            while (out.length < size - 1) {
                const b = this.c.next(f);
                if (b < 0) break;
                out.push(b);
                if (b === 10) break;
            }
            return out;
        });
        if (!got.length) return this.note('fgets', [hex(dst), size, hex(ptr)], 0);
        store(this, dst, got);
        this.note('fgets', [str(this, dst), size, hex(ptr)], hex(dst));
        return dst;
    } },
    fopen: { s: 'pp', r: 'p', f([path, mode]) {
        const name = this.mem.cstring(path, 4096);
        const how = latin(raw(this, mode, 8));
        const m = MODES[how.replace(/[bt]/g, '')];
        const text = /t|^[^b]*$/.test(how) && this.os === 'windows';
        const id = m ? this.ioOpen(name, m) : -22;
        if (id < 0) {
            this.c.setErrno(-id);
            this.note('fopen', [JSON.stringify(name), JSON.stringify(how)], 'NULL');
            return 0;
        }
        const at = this.c.addFile(this.c.malloc(0x1d8), { id, read: !!m.read, write: !!m.write, mode: 'full', text });
        this.note('fopen', [JSON.stringify(name), JSON.stringify(how)], hex(at));
        return at;
    } },
    fclose: { s: 'p', r: 'i', f([ptr]) {
        const f = this.c.file(ptr);
        if (!f) return -1;
        this.c.flush(f);
        this.ioClose(f.id);
        this.c.files.delete(ptr);
        return this.note('fclose', [hex(ptr)], 0);
    } },
    fflush: { s: 'p', r: 'i', f([ptr]) {
        if (!ptr) this.c.flushAll();
        else if (this.c.file(ptr)) this.c.flush(this.c.file(ptr));
        return this.note('fflush', [ptr ? hex(ptr) : 'NULL'], 0);
    } },
    feof: { s: 'p', r: 'i', leaf: true, f([p]) { const f = this.c.file(p); return f && f.eof && f.at >= f.in.length ? 1 : 0; } },
    fread: { s: 'pppp', r: 'p', f([dst, size, n, ptr]) {
        const f = this.c.file(ptr);
        const got = this.c.attempt(f, () => { const out = []; while (out.length < size * n) { const b = this.c.next(f); if (b < 0) break; out.push(b); } return out; });
        store(this, dst, got, false);
        return this.note('fread', [hex(dst), size, n, hex(ptr)], size ? Math.floor(got.length / size) : 0);
    } },
    fwrite: { s: 'pppp', r: 'p', f([src, size, n, ptr]) {
        const ok = this.c.put(this.c.file(ptr), this.mem.bytes(src, size * n));
        return this.note('fwrite', [hex(src), size, n, hex(ptr)], ok ? n : 0);
    } },
    remove: { s: 'p', r: 'i', f([p]) {
        const name = this.mem.cstring(p, 4096);
        const ok = this.folder.get(name) !== null && this.folder.files.delete(this.folder.norm(name));
        if (!ok) this.c.setErrno(2);
        return this.note('remove', [JSON.stringify(name)], ok ? 0 : -1);
    } },
    rename: { s: 'pp', r: 'i', f([a, b]) {
        const [from, to] = [a, b].map((p) => this.mem.cstring(p, 4096));
        const data = this.folder.get(from);
        if (data === null) { this.c.setErrno(2); return this.note('rename', [JSON.stringify(from), JSON.stringify(to)], -1); }
        this.folder.put(to, data);
        this.folder.files.delete(this.folder.norm(from));
        return this.note('rename', [JSON.stringify(from), JSON.stringify(to)], 0);
    } },
    perror: { s: 'p', r: 'i', f([p]) {
        this.c.put(this.c.file(this.c.stderr), enc.encode(`${p ? this.mem.cstring(p) + ': ' : ''}${ERRNO[this.c.errno] ?? 'Success'}\n`));
        return 0;
    } },
    exit: { s: 'i', f([code]) {
        this.note('exit', [code], null);
        this.c.flushAll();
        throw new Exit(code);
    } },
    abort: { s: '', f() {
        this.note('abort', [], null);
        throw new Exit(this.os === 'windows' ? 3 : 134);
    } },
    malloc: { s: 'p', r: 'p', f([n]) { const at = this.c.malloc(n); this.note('malloc', [n], hex(at)); return at; } },
    calloc: { s: 'pp', r: 'p', f([n, size]) { const at = this.c.malloc(n * size); this.mem.load(at, new Uint8Array(n * size)); this.note('calloc', [n, size], hex(at)); return at; } },
    realloc: { s: 'pp', r: 'p', f([p, size]) {
        const at = this.c.malloc(size);
        if (p) this.mem.load(at, this.mem.bytes(p, Math.min(size, this.c.blocks.get(p) ?? 0)));
        this.c.blocks.delete(p);
        this.note('realloc', [hex(p), size], hex(at));
        return at;
    } },
    free: { s: 'p', f([p]) {
        this.note('free', [p ? hex(p) : 'NULL'], '');
        if (!p || this.c.blocks.delete(p)) return 0;
        this.c.put(this.c.file(this.c.stderr), enc.encode('free(): invalid pointer\n'));
        throw new Exit(this.os === 'windows' ? 3 : 134);
    } },
    // ── los textos ──
    strlen: { s: 'p', r: 'p', leaf: true, f([p]) { const n = raw(this, p).length; return this.note('strlen', [str(this, p)], n); } },
    strnlen: { s: 'pp', r: 'p', leaf: true, f([p, n]) { return raw(this, p, n).length; } },
    strcpy: { s: 'pp', r: 'p', leaf: true, f([d, s]) { this.note('strcpy', [hex(d), str(this, s)], hex(d)); store(this, d, raw(this, s)); return d; } },
    strncpy: { s: 'ppp', r: 'p', leaf: true, f([d, s, n]) { const b = raw(this, s, n); store(this, d, [...b, ...new Array(n - b.length).fill(0)], false); return d; } },
    strcat: { s: 'pp', r: 'p', leaf: true, f([d, s]) { store(this, d + raw(this, d).length, raw(this, s)); this.note('strcat', [hex(d), str(this, s)], hex(d)); return d; } },
    strncat: { s: 'ppp', r: 'p', leaf: true, f([d, s, n]) { store(this, d + raw(this, d).length, raw(this, s, n)); return d; } },
    strcmp: { s: 'pp', r: 'i', leaf: true, f([a, b]) { const r = Math.sign(compare(raw(this, a), raw(this, b))); return this.note('strcmp', [str(this, a), str(this, b)], r); } },
    strncmp: { s: 'ppp', r: 'i', leaf: true, f([a, b, n]) { const r = Math.sign(compare(raw(this, a, n), raw(this, b, n), n)); return this.note('strncmp', [str(this, a), str(this, b), n], r); } },
    strcasecmp: { s: 'pp', r: 'i', leaf: true, f([a, b]) { return Math.sign(compare(raw(this, a).map(lower), raw(this, b).map(lower))); } },
    strchr: { s: 'pi', r: 'p', leaf: true, f([p, c]) { const b = [...raw(this, p), 0]; const k = b.indexOf(c & 0xff); this.note('strchr', [str(this, p), JSON.stringify(String.fromCharCode(c & 0xff))], k < 0 ? 0 : hex(p + k)); return k < 0 ? 0 : p + k; } },
    strrchr: { s: 'pi', r: 'p', leaf: true, f([p, c]) { const b = [...raw(this, p), 0]; const k = b.lastIndexOf(c & 0xff); this.note('strrchr', [str(this, p), JSON.stringify(String.fromCharCode(c & 0xff))], k < 0 ? 0 : hex(p + k)); return k < 0 ? 0 : p + k; } },
    strstr: { s: 'pp', r: 'p', leaf: true, f([p, what]) { const k = latin(raw(this, p)).indexOf(latin(raw(this, what))); this.note('strstr', [str(this, p), str(this, what)], k < 0 ? 0 : hex(p + k)); return k < 0 ? 0 : p + k; } },
    strcspn: { s: 'pp', r: 'p', leaf: true, f([p, set]) { const b = raw(this, p); const s = new Set(raw(this, set)); const k = b.findIndex((c) => s.has(c)); return this.note('strcspn', [str(this, p), str(this, set)], k < 0 ? b.length : k); } },
    strspn: { s: 'pp', r: 'p', leaf: true, f([p, set]) { const b = raw(this, p); const s = new Set(raw(this, set)); const k = b.findIndex((c) => !s.has(c)); return k < 0 ? b.length : k; } },
    strtok: { s: 'pp', r: 'p', leaf: true, f([p, set]) {
        let at = p || this.c.token;
        const s = new Set(raw(this, set));
        if (!at) return 0;
        while (s.has(this.mem.read8(at))) at++;
        if (!this.mem.read8(at)) { this.c.token = 0; return 0; }
        let end = at;
        while (this.mem.read8(end) && !s.has(this.mem.read8(end))) end++;
        this.c.token = this.mem.read8(end) ? end + 1 : 0;
        if (this.c.token) this.mem.write8(end, 0);
        return at;
    } },
    strdup: { s: 'p', r: 'p', f([p]) { const b = raw(this, p); const at = this.c.malloc(b.length + 1); store(this, at, b); this.note('strdup', [str(this, p)], hex(at)); return at; } },
    memcpy: { s: 'ppp', r: 'p', leaf: true, f([d, s, n]) { store(this, d, [...this.mem.bytes(s, n)], false); this.note('memcpy', [hex(d), hex(s), n], hex(d)); return d; } },
    memset: { s: 'pip', r: 'p', leaf: true, f([d, c, n]) { for (let k = 0; k < n; k++) this.mem.write8(d + k, c); this.note('memset', [hex(d), c & 0xff, n], hex(d)); return d; } },
    memcmp: { s: 'ppp', r: 'i', leaf: true, f([a, b, n]) { const x = this.mem.bytes(a, n); const y = this.mem.bytes(b, n); const k = x.findIndex((v, j) => v !== y[j]); return k < 0 ? 0 : Math.sign(x[k] - y[k]); } },
    memmem: { s: 'pppp', r: 'p', leaf: true, f([p, n, what, m]) { const k = latin(this.mem.bytes(p, n)).indexOf(latin(this.mem.bytes(what, m))); return k < 0 ? 0 : p + k; } },
    atoi: { s: 'p', r: 'i', leaf: true, f([p]) { return this.note('atoi', [str(this, p)], Number(BigInt.asIntN(32, clamp(parseLong(this, p, 10).value, 64)))); } },
    atoll: { s: 'p', r: 'l', leaf: true, f([p]) { return clamp(parseLong(this, p, 10).value, 64); } },
    strtoll: { s: 'ppi', r: 'l', leaf: true, f([p, end, base]) { const r = parseLong(this, p, base); if (end) this.mem.write(end, this.bits / 8, this.bits === 64 ? BigInt(r.end) : r.end); return clamp(r.value, 64); } },
    toupper: { s: 'i', r: 'i', leaf: true, f([c]) { return this.note('toupper', [c], upper(c)); } },
    tolower: { s: 'i', r: 'i', leaf: true, f([c]) { return this.note('tolower', [c], lower(c)); } },
    isdigit: charTest((c) => c >= 48 && c <= 57),
    isupper: charTest((c) => c >= 65 && c <= 90),
    islower: charTest((c) => c >= 97 && c <= 122),
    isalpha: charTest((c) => (c | 32) >= 97 && (c | 32) <= 122),
    isalnum: charTest((c) => (c >= 48 && c <= 57) || ((c | 32) >= 97 && (c | 32) <= 122)),
    isspace: charTest(isSpace),
    abs: { s: 'i', r: 'i', leaf: true, f([v]) { return Math.abs(v); } },
    labs: { s: 'l', r: 'l', leaf: true, f([v]) { return v < 0n ? -v : v; } },
    // ── el resto ──
    qsort: { s: 'pppp', r: 'i', * f([base, n, size, fn]) {
        this.note('qsort', [hex(base), n, size, hex(fn)], '');
        const at = (k) => base + size * k;
        for (let i = 1; i < n; i++) {
            for (let j = i; j > 0; j--) {
                const r = Number(BigInt.asIntN(32, yield { call: fn, args: [at(j - 1), at(j)] }));
                if (r <= 0) break;
                const a = this.mem.bytes(at(j - 1), size);
                const b = this.mem.bytes(at(j), size);
                store(this, at(j - 1), [...b], false);
                store(this, at(j), [...a], false);
            }
        }
        return 0;
    } },
    bsearch: { s: 'ppppp', r: 'p', * f([key, base, n, size, fn]) {
        let low = 0;
        let high = n;
        while (low < high) {
            const mid = (low + high) >> 1;
            const r = Number(BigInt.asIntN(32, yield { call: fn, args: [key, base + size * mid] }));
            if (r === 0) { this.note('bsearch', [hex(key), hex(base), n, size, hex(fn)], hex(base + size * mid)); return base + size * mid; }
            if (r < 0) high = mid; else low = mid + 1;
        }
        this.note('bsearch', [hex(key), hex(base), n, size, hex(fn)], 0);
        return 0;
    } },
    rand: { s: '', r: 'i', f() { return this.note('rand', [], this.c.rand()); } },
    srand: { s: 'u', f([v]) { if (this.os === 'windows') this.c.seed = v; else this.c.srand(v); this.note('srand', [v], ''); return 0; } },
    time: { s: 'p', r: 'l', f([p]) { const t = Math.floor((this.now ?? Date.now()) / 1000); if (p) this.mem.write(p, 8, BigInt(t)); return this.note('time', [p ? hex(p) : 'NULL'], t); } },
    clock: { s: '', r: 'l', f() { return this.note('clock', [], Math.floor(this.cpu.ticks / (this.os === 'windows' ? 100_000 : 100))); } },
    getenv: { s: 'p', r: 'p', f([p]) { const v = this.env?.[this.mem.cstring(p)]; this.note('getenv', [str(this, p)], v ?? 'NULL'); return v === undefined ? 0 : this.c.text(v); } },
    system: { s: 'p', r: 'i', f([p]) {
        // En la compu ejecutaría el comando: acá no hay ninguno.
        if (p) { this.c.flushAll(); this.c.put(this.c.file(this.c.stderr), enc.encode(`sh: 1: ${this.mem.cstring(p).split(/\s/)[0]}: not found\n`)); }
        return this.note('system', [p ? str(this, p) : 'NULL'], p ? 127 << 8 : 0);
    } },
};
C.memmove = C.memcpy;
// strtol: long es de 64 bits en Linux y de 32 en Windows.
const strtol = (signed) => ({ s: 'ppi', r: 'l', leaf: true, f([p, end, base]) {
    const r = parseLong(this, p, base);
    if (end) this.mem.write(end, this.bits / 8, this.bits === 64 ? BigInt(r.end) : r.end);
    const bits = this.os === 'windows' ? 32 : 64;
    const v = signed ? clamp(r.value, bits) : BigInt.asUintN(bits, r.value);
    this.note(signed ? 'strtol' : 'strtoul', [str(this, p), end ? hex(end) : 'NULL', base], v);
    return v;
} });
C.strtol = strtol(true);
C.strtoul = strtol(false);
C.atol = { s: 'p', r: 'l', leaf: true, f([p]) { return clamp(parseLong(this, p, 10).value, this.os === 'windows' ? 32 : 64); } };
