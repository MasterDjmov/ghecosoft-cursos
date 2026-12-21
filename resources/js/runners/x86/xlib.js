// El servidor X de mentira (D139, fase 6): las ventanas del Linux, con Xlib (libX11.so.6). El programa se «conecta», pide
// una ventana, dice qué eventos quiere (X no manda nada que no se pida) y los saca de a uno con XNextEvent.

import { Exit } from './calls.js';
import { Desktop } from './desktop.js';
import { FONT_ASCENT, Surface } from './surface.js';

const hexs = (v) => `0x${v.toString(16)}`;
export const X = { KeyPress: 2, KeyRelease: 3, ButtonPress: 4, ButtonRelease: 5, MotionNotify: 6, Expose: 12, DestroyNotify: 17, UnmapNotify: 18, MapNotify: 19, ConfigureNotify: 22, ClientMessage: 33 };
const X_NAME = Object.fromEntries(Object.entries(X).map(([n, v]) => [v, n]));
/** Qué máscara de XSelectInput pide cada evento (0: llega siempre). */
const MASK = { 2: 1, 3: 2, 4: 4, 5: 8, 6: 0x40, 12: 0x8000, 17: 0x20000, 18: 0x20000, 19: 0x20000, 22: 0x20000, 33: 0 };

// Las teclas físicas de un teclado común (keycode) y la letra que dan, sola y con Shift.
const ROWS = [[10, '1234567890-=', '!@#$%^&*()_+'], [24, 'qwertyuiop[]', 'QWERTYUIOP{}'], [38, "asdfghjkl;'", 'ASDFGHJKL:"'], [52, 'zxcvbnm,./', 'ZXCVBNM<>?'], [65, ' ', ' ']];
const SPECIAL = { 9: 0xff1b, 22: 0xff08, 23: 0xff09, 36: 0xff0d, 110: 0xff50, 111: 0xff52, 113: 0xff51, 114: 0xff53, 115: 0xff57, 116: 0xff54, 119: 0xffff };
const FROM_VK = { 27: 9, 8: 22, 9: 23, 13: 36, 36: 110, 38: 111, 37: 113, 39: 114, 35: 115, 40: 116, 46: 119, 32: 65 };
const PLAIN = { 0xff08: 8, 0xff09: 9, 0xff0d: 13, 0xff1b: 27, 0xffff: 127 };

function keyOf(ch) {
    for (const [first, low, up] of ROWS) {
        if (low.includes(ch)) return { code: first + low.indexOf(ch), shift: false };
        if (up.includes(ch)) return { code: first + up.indexOf(ch), shift: true };
    }
    return null;
}

function keysym(code, shift) {
    if (SPECIAL[code]) return SPECIAL[code];
    for (const [first, low, up] of ROWS) if (code >= first && code < first + low.length) return (shift ? up : low).charCodeAt(code - first);
    return 0;
}

class XServer {
    constructor(proc) {
        this.proc = proc;
        this.desktop = new Desktop(proc, this);
        this.queue = [];
        this.atoms = new Map([['WM_PROTOCOLS', 0x12d]]);
        this.gcs = new Map();
        this.nextId = 0x3c00001;
        this.display = proc.alloc(512);
        proc.mem.write(this.display + 16, 4, 3); // su socket: el descriptor 3
        this.fd = 3;
        while (proc.fds.has(this.fd)) this.fd++;
        proc.fds.set(this.fd, { x11: true });
        this.serial = 1;
    }

    win(id) {
        return this.desktop.windows.get(id) ?? null;
    }

    // ── Los eventos: 192 bytes, con el tipo adelante y los demás datos según cuál sea ────────────────────

    event(type, win, fields = {}) {
        const b = new Uint8Array(192);
        const dv = new DataView(b.buffer);
        dv.setInt32(0, type, true);
        dv.setBigUint64(8, BigInt(this.serial++), true);
        dv.setBigUint64(24, BigInt(this.display), true);
        dv.setBigUint64(32, BigInt(win.id), true);
        for (const [at, v] of Object.entries(fields)) {
            if (typeof v === 'bigint') dv.setBigUint64(Number(at), v, true);
            else dv.setInt32(Number(at), v, true);
        }
        return b;
    }

    push(type, win, fields, always = false) {
        if (!always && MASK[type] && !(win.mask & MASK[type])) return;
        this.queue.push(this.event(type, win, fields));
    }

    pointer(type, win, x, y, extra) {
        this.push(type, win, { 40: 0x50en, 56: BigInt(Math.floor(this.desktop.clock)), 64: x, 68: y, 72: win.x + x, 76: win.y + y, 88: 1, ...extra });
    }

    act(e) {
        if (e.type === 'up') return; // la tecla ya se soltó: acá apretar y soltar van juntos
        const win = e.window ? this.win(e.window) : this.desktop.order.filter((w) => w.visible).at(-1);
        if (!win) return;
        if (e.type === 'close') {
            const del = this.atoms.get('WM_DELETE_WINDOW');
            if (del && win.protocols?.includes(del)) return void this.push(X.ClientMessage, win, { 40: 0x12dn, 48: 32, 56: BigInt(del), 64: BigInt(Math.floor(this.desktop.clock)) }, true);
            this.killed = true; // sin WM_DELETE_WINDOW, X corta la conexión
            return;
        }
        if (e.type === 'size') {
            win.surface.resize(e.width, e.height, win.background);
            Object.assign(win, { w: e.width, h: e.height });
            this.configure(win);
            return this.expose(win);
        }
        if (e.type === 'key' || e.type === 'char') {
            const key = e.type === 'char' ? keyOf(e.ch) : FROM_VK[e.vk] ? { code: FROM_VK[e.vk], shift: false } : keyOf(String.fromCharCode(e.vk).toLowerCase());
            if (!key) return;
            this.pointer(X.KeyPress, win, 0, 0, { 80: key.shift ? 1 : 0, 84: key.code });
            return this.pointer(X.KeyRelease, win, 0, 0, { 80: key.shift ? 1 : 0, 84: key.code });
        }
        if (e.text !== undefined) return; // acá no hay controles: se toca por coordenadas
        if (e.type === 'move') {
            this.queue = this.queue.filter((b) => b[0] !== X.MotionNotify);
            return this.pointer(X.MotionNotify, win, e.x, e.y, { 80: e.buttons ? 0x100 : 0, 84: 0 });
        }
        this.pointer(X.ButtonPress, win, e.x, e.y, { 84: e.right ? 3 : 1 });
        this.pointer(X.ButtonRelease, win, e.x, e.y, { 84: e.right ? 3 : 1, 80: 0x100 });
    }

    expose(win) {
        this.push(X.Expose, win, { 40: 0, 44: 0, 48: win.w, 52: win.h, 56: 0 });
    }

    configure(win) {
        this.push(X.ConfigureNotify, win, { 40: BigInt(win.id), 48: win.x, 52: win.y, 56: win.w, 60: win.h });
    }

    /** ¿X cortó la conexión? El programa termina ahí, con el mensaje de Xlib. */
    alive() {
        if (!this.killed) return;
        this.proc.c?.flushAll();
        this.proc.writeFd(2, new TextEncoder().encode('X connection to :0.0 broken (explicit kill or server shutdown).\n'));
        throw new Exit(1);
    }

    pump() {
        this.desktop.play();
        this.alive();
        return this.queue.length;
    }
}

/** poll sobre la conexión con X: ¿hay eventos? Si no, duerme hasta que llegue uno o se cumpla el plazo. */
export function pollX(proc, ms) {
    const x = proc.x11;
    const d = x.desktop;
    if (proc.pollEnd === undefined) proc.pollEnd = ms < 0 ? null : d.clock + ms;
    while (!x.pump()) {
        if (proc.pollEnd !== null && d.clock >= proc.pollEnd) { proc.pollEnd = undefined; return 0; }
        d.sleep(proc.pollEnd);
    }
    proc.pollEnd = undefined;
    return 1;
}

const serverOf = (proc) => proc.x11;
const fn = (s, r, f) => ({ s, r, f(args) { const x = serverOf(this); return f.call(this, x, args); } });
/** Las que dibujan: (display, ventana, gc, …). */
const draw = (name, s, f) => fn(`pll${s}`, 'i', function (x, [, w, g, ...rest]) {
    const win = x.win(Number(w));
    const gc = x.gcs.get(Number(g));
    if (!win) return badWindow(this, name, w);
    if (!gc) return 0;
    f.call(this, win.surface, gc, rest, x);
    const shown = rest.filter((v) => typeof v === 'number').slice(0, 4);
    this.note(name, shown, 1);
    return 1;
});

/** Un número de ventana que no existe: el servidor contesta un error y Xlib termina el programa. */
function badWindow(proc, name, id) {
    proc.c?.flushAll();
    proc.writeFd(2, new TextEncoder().encode(`X Error of failed request:  BadWindow (invalid Window parameter)\n  (${name}, ventana ${hexs(id)})\n`));
    throw new Exit(1);
}
const onWindow = (name, s, f) => fn(`pl${s}`, 'i', function (x, [, w, ...rest]) {
    const win = x.win(Number(w));
    if (!win) return badWindow(this, name, w);
    return f.call(this, x, win, rest);
});

export const XLIB = {
    XOpenDisplay: { s: 'p', r: 'p', f([name]) {
        const where = name ? this.mem.cstring(name) : this.env.DISPLAY ?? ':0';
        if (!/^(localhost)?:\d/.test(where)) return this.note('XOpenDisplay', [JSON.stringify(where)], 0);
        this.x11 ??= new XServer(this);
        this.x11.killed = false;
        return this.note('XOpenDisplay', [name ? JSON.stringify(where) : 'NULL'], hexs(this.x11.display)) && this.x11.display;
    } },
    XCloseDisplay: fn('p', 'i', function (x) {
        for (const w of [...x.desktop.windows.values()]) x.desktop.remove(w);
        x.queue = [];
        return this.note('XCloseDisplay', [], 0);
    }),
    XDefaultScreen: fn('p', 'i', () => 0),
    XRootWindow: fn('pi', 'p', () => 0x50e),
    XDefaultRootWindow: fn('p', 'p', () => 0x50e),
    XBlackPixel: fn('pi', 'p', () => 0),
    XWhitePixel: fn('pi', 'p', () => 0xffffff),
    XConnectionNumber: fn('p', 'i', (x) => x.fd),
    XCreateSimpleWindow: fn('pliiuuull', 'p', function (x, [, parent, px, py, w, h, border, borderColor, back]) {
        const id = x.nextId;
        x.nextId += 1;
        const background = Number(back & 0xffffffn);
        const win = { id, title: '', x: px || 100, y: py || 100, w, h, background, visible: false, mask: 0, children: [], surface: new Surface(w, h, background) };
        x.desktop.add(win);
        return this.note('XCreateSimpleWindow', [hexs(parent), px, py, w, h], hexs(id)) && id;
    }),
    XDestroyWindow: onWindow('XDestroyWindow', '', function (x, win) { x.desktop.remove(win); x.push(X.DestroyNotify, win, { 40: BigInt(win.id) }); return this.note('XDestroyWindow', [hexs(win.id)], 1); }),
    XMapWindow: onWindow('XMapWindow', '', function (x, win) {
        this.note('XMapWindow', [hexs(win.id)], 1);
        if (win.visible) return 1;
        win.visible = true;
        win.surface.fill(0, 0, win.w, win.h, win.background);
        x.configure(win);
        x.push(X.MapNotify, win, { 40: BigInt(win.id) });
        x.expose(win);
        return 1;
    }),
    XUnmapWindow: onWindow('XUnmapWindow', '', (x, win) => { win.visible = false; x.push(X.UnmapNotify, win, { 40: BigInt(win.id) }); return 1; }),
    XStoreName: onWindow('XStoreName', 'p', function (x, win, [p]) { win.title = this.mem.cstring(p); return this.note('XStoreName', [JSON.stringify(win.title)], 1); }),
    XSelectInput: onWindow('XSelectInput', 'l', function (x, win, [mask]) {
        win.mask = Number(mask);
        const names = Object.entries({ KeyPressMask: 1, KeyReleaseMask: 2, ButtonPressMask: 4, ButtonReleaseMask: 8, PointerMotionMask: 0x40, ExposureMask: 0x8000, StructureNotifyMask: 0x20000 }).filter(([, m]) => win.mask & m).map(([n]) => n);
        return this.note('XSelectInput', [names.join(' | ') || 0], 1);
    }),
    XInternAtom: fn('ppi', 'p', function (x, [, p, only]) {
        const name = this.mem.cstring(p);
        if (!x.atoms.has(name)) {
            if (only) return 0;
            x.atoms.set(name, 0x150 + x.atoms.size);
        }
        return this.note('XInternAtom', [JSON.stringify(name)], x.atoms.get(name));
    }),
    XSetWMProtocols: onWindow('XSetWMProtocols', 'pi', function (x, win, [p, n]) {
        win.protocols = Array.from({ length: n }, (_, k) => Number(this.mem.read(p + 8 * k, 8)));
        return this.note('XSetWMProtocols', win.protocols.map((a) => [...x.atoms].find(([, v]) => v === a)?.[0] ?? a), 1);
    }),
    XPending: fn('p', 'i', function (x) { return this.note('XPending', [], x.pump()); }),
    XNextEvent: fn('pp', 'i', function (x, [, p]) {
        while (!x.pump()) x.desktop.sleep();
        const b = x.queue.shift();
        b.forEach((v, k) => this.mem.write8(p + k, v));
        return this.note('XNextEvent', [], X_NAME[b[0]] ?? b[0]) && 0;
    }),
    XSendEvent: fn('plilp', 'i', function (x, [, w, , , p]) {
        const win = x.win(Number(w));
        if (!win) return badWindow(this, 'XSendEvent', w);
        const b = this.mem.bytes(p, 192);
        new DataView(b.buffer).setInt32(16, 1, true); // send_event: lo mandó un programa
        x.queue.push(b);
        return this.note('XSendEvent', [X_NAME[b[0]] ?? b[0]], 1);
    }),
    // XLookupString(evento, texto, cuántas, &keysym, estado)
    XLookupString: { s: 'ppipp', r: 'i', f([e, out, n, pSym]) {
        const sym = keysym(this.mem.read(e + 84, 4), this.mem.read(e + 80, 4) & 1);
        if (pSym) this.mem.write(pSym, 8, BigInt(sym));
        const ch = sym < 0x100 ? sym : PLAIN[sym];
        if (ch && n > 0) this.mem.write8(out, ch);
        return this.note('XLookupString', [], ch && n > 0 ? 1 : 0);
    } },
    XCreateGC: fn('pllp', 'p', function (x) {
        const id = this.alloc(128);
        x.gcs.set(id, { color: 0, back: 0xffffff, width: 1 });
        return this.note('XCreateGC', [], hexs(id)) && id;
    }),
    XFreeGC: fn('pl', 'i', (x, [, g]) => { x.gcs.delete(Number(g)); return 1; }),
    XSetForeground: fn('pll', 'i', function (x, [, g, c]) { const gc = x.gcs.get(Number(g)); if (gc) gc.color = Number(c & 0xffffffn); return this.note('XSetForeground', [hexs(c)], 1); }),
    XSetBackground: fn('pll', 'i', (x, [, g, c]) => { const gc = x.gcs.get(Number(g)); if (gc) gc.back = Number(c & 0xffffffn); return 1; }),
    XSetLineAttributes: fn('pluiii', 'i', (x, [, g, w]) => { const gc = x.gcs.get(Number(g)); if (gc) gc.width = Math.max(1, w); return 1; }),
    XClearWindow: onWindow('XClearWindow', '', function (x, win) { win.surface.fill(0, 0, win.w, win.h, win.background); return this.note('XClearWindow', [], 1); }),
    XClearArea: onWindow('XClearArea', 'iiuui', (x, win, [ax, ay, w, h, expose]) => { win.surface.fill(ax, ay, w || win.w - ax, h || win.h - ay, win.background); if (expose) x.expose(win); return 1; }),
    XFlush: fn('p', 'i', () => 1),
    XSync: fn('pi', 'i', () => 1),
    XMoveWindow: onWindow('XMoveWindow', 'ii', (x, win, [px, py]) => { Object.assign(win, { x: px, y: py }); x.configure(win); return 1; }),
    XResizeWindow: onWindow('XResizeWindow', 'uu', (x, win, [w, h]) => { Object.assign(win, { w, h }); win.surface.resize(w, h, win.background); x.configure(win); x.expose(win); return 1; }),
    XDrawString: draw('XDrawString', 'iipi', function (s, gc, [x, y, p, n]) { s.text(x, y - FONT_ASCENT, this.mem.bytes(p, Math.max(0, n)), gc.color); }),
    XDrawLine: draw('XDrawLine', 'iiii', (s, gc, [x0, y0, x1, y1]) => s.line(x0, y0, x1, y1, gc.color, gc.width)),
    XDrawPoint: draw('XDrawPoint', 'ii', (s, gc, [x, y]) => { s.version++; s.dot(x, y, gc.color); }),
    // El rectángulo de Xlib mide un punto más que el pedido (el borde va de x a x + ancho, los dos incluidos).
    XDrawRectangle: draw('XDrawRectangle', 'iiuu', (s, gc, [x, y, w, h]) => s.frame(x, y, w + 1, h + 1, gc.color, gc.width)),
    XFillRectangle: draw('XFillRectangle', 'iiuu', (s, gc, [x, y, w, h]) => s.fill(x, y, w, h, gc.color)),
    // Los ángulos van en 64 avos de grado.
    XDrawArc: draw('XDrawArc', 'iiuuii', (s, gc, [x, y, w, h, a, b]) => s.ellipse(x, y, w + 1, h + 1, { border: gc.color, thick: gc.width, from: a / 64, sweep: b / 64 })),
    XFillArc: draw('XFillArc', 'iiuuii', (s, gc, [x, y, w, h, a, b]) => s.ellipse(x, y, w, h, { fill: gc.color, from: a / 64, sweep: b / 64 })),
};
