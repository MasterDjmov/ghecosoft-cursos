// Las ventanas del Windows de mentira (D139, fase 6): USER32.DLL (clases, ventanas, la cola de mensajes, los controles) y
// GDI32.DLL (dibujar). Las reglas son las de verdad, también las que sorprenden: si la WndProc no le pasa a DefWindowProcA
// lo que no atiende, la ventana no se crea o la X no hace nada; si nadie llama a PostQuitMessage, el bucle espera para
// siempre; si WM_PAINT no pasa por BeginPaint, Windows lo manda una y otra vez; y hay lugar para 10.000 objetos de GDI.

import { Desktop } from './desktop.js';
import { FONT_HEIGHT, Surface, textWidth } from './surface.js';

const hexs = (v) => `0x${v.toString(16).toUpperCase()}`;
const lo = (v) => Number(v & 0xffffn);
const signed16 = (v) => ((Number(v) & 0xffff) << 16) >> 16;
const pack = (x, y) => BigInt((((y & 0xffff) << 16) | (x & 0xffff)) >>> 0);
const bytesOf = (s) => Uint8Array.from(s, (c) => c.charCodeAt(0) & 255);

export const WM = {
    CREATE: 1, DESTROY: 2, MOVE: 3, SIZE: 5, ACTIVATE: 6, SETFOCUS: 7, KILLFOCUS: 8, ENABLE: 10, SETTEXT: 12, GETTEXT: 13, GETTEXTLENGTH: 14, PAINT: 15,
    CLOSE: 16, QUIT: 18, ERASEBKGND: 20, SHOWWINDOW: 24, GETMINMAXINFO: 36, SETFONT: 48, NCCREATE: 129, NCDESTROY: 130, NCCALCSIZE: 131,
    KEYDOWN: 256, KEYUP: 257, CHAR: 258, COMMAND: 273, SYSCOMMAND: 274, TIMER: 275, MOUSEMOVE: 512, LBUTTONDOWN: 513, LBUTTONUP: 514, RBUTTONDOWN: 516, RBUTTONUP: 517, USER: 1024,
    BM_GETCHECK: 240, BM_SETCHECK: 241, BM_CLICK: 245, EM_SETSEL: 177, EM_LIMITTEXT: 197,
};
const WM_NAME = Object.fromEntries(Object.entries(WM).map(([n, v]) => [v, /^[BE]M_/.test(n) ? n : `WM_${n}`]));
export const messageName = (m) => WM_NAME[m] ?? (m > 1024 && m < 0x8000 ? `WM_USER + ${m - 1024}` : String(m));

const STYLE = { VISIBLE: 0x10000000, CHILD: 0x40000000, DISABLED: 0x08000000, CAPTION: 0xc00000, THICKFRAME: 0x40000, TABSTOP: 0x10000, SYSMENU: 0x80000, MAXIMIZE: 0x10000, MINIMIZE: 0x20000 };
const DEFAULT_POS = 0x80000000;
const GDI_LIMIT = 10_000;
// Los colores del sistema (COLOR_…): los que más se usan.
const SYS_COLOR = { 0: 0xc8c8c8, 1: 0x000000, 2: 0x99b4d1, 5: 0xffffff, 6: 0x646464, 7: 0x000000, 8: 0x000000, 9: 0x000000, 13: 0x0078d7, 14: 0xffffff, 15: 0xf0f0f0, 16: 0xa0a0a0, 17: 0x6d6d6d, 18: 0x000000, 20: 0xffffff };
const STOCK = {
    0: { kind: 'brush', color: 0xffffff }, 1: { kind: 'brush', color: 0xc0c0c0 }, 2: { kind: 'brush', color: 0x808080 }, 3: { kind: 'brush', color: 0x404040 }, 4: { kind: 'brush', color: 0 }, 5: { kind: 'brush', color: null },
    6: { kind: 'pen', color: 0xffffff, width: 1 }, 7: { kind: 'pen', color: 0, width: 1 }, 8: { kind: 'pen', color: null, width: 0 },
    ...Object.fromEntries([10, 11, 12, 13, 14, 16, 17].map((k) => [k, { kind: 'font' }])),
};
/** COLORREF es 0x00BBGGRR: al revés que los colores de siempre. */
const fromRef = (c) => ((c & 255) << 16) | (c & 0xff00) | ((c >>> 16) & 255);
const toRef = fromRef;

/** El marco de una ventana (borde y título) según su estilo: cuánto suma de cada lado. */
function frameOf(style) {
    if (style & STYLE.CHILD || !(style & STYLE.CAPTION)) return style & STYLE.THICKFRAME ? [8, 8, 8, 8] : [0, 0, 0, 0];
    return style & STYLE.THICKFRAME ? [8, 31, 8, 8] : [3, 26, 3, 3];
}

/** Lo que USER32 sabe de este proceso. */
export class WinUi {
    constructor(proc) {
        this.proc = proc;
        this.desktop = new Desktop(proc, this);
        this.classes = new Map();
        this.queue = [];
        this.quit = null;
        this.timers = [];
        this.focus = null;
        this.nextId = 0x50a2c;
        this.objects = new Map(); // los objetos de GDI
        this.nextObject = 0x1100501;
        this.dcs = new Map();
        for (const [k, o] of Object.entries(STOCK)) this.objects.set(0x1900010 + Number(k), { ...o, stock: true });
    }

    get windows() {
        return this.desktop.windows;
    }

    win(h) {
        return this.windows.get(Number(h)) ?? null;
    }

    top(win) {
        while (win.parent) win = win.parent;
        return win;
    }

    /** Dónde cae la esquina de la ventana en la hoja de la ventana grande. */
    origin(win) {
        let [x, y] = [0, 0];
        for (; win.parent; win = win.parent) { x += win.x; y += win.y; }
        return { x, y, surface: win.surface };
    }

    active() {
        return this.desktop.order.filter((w) => w.visible).at(-1) ?? null;
    }

    post(win, msg, w = 0n, l = 0n, extra = {}) {
        if (this.queue.length >= 10_000) return false; // como Windows: la cola tiene un tope
        this.queue.push({ hwnd: typeof win === 'number' ? win : (win?.id ?? 0), msg, w: BigInt(w), l: BigInt(l), ...extra });
        return true;
    }

    invalidate(win, erase = true) {
        win.invalid = true;
        win.erase ||= erase;
    }

    // ── Lo que hace la persona ───────────────────────────────────────────────────────────────────────────

    childAt(win, x, y) {
        for (const c of [...win.children].reverse()) {
            if (c.visible && x >= c.x && y >= c.y && x < c.x + c.w && y < c.y + c.h) return this.childAt(c, x - c.x, y - c.y);
        }
        return { win, x, y };
    }

    act(e) {
        if (e.type === 'up') return; // la tecla ya se soltó: acá apretar y soltar van juntos
        let root = e.window ? this.win(e.window) : this.active();
        if (!root) return;
        if (e.type === 'close') return void this.post(root, WM.SYSCOMMAND, 0xf060n);
        if (e.type === 'size') {
            root.w = e.width;
            root.h = e.height;
            root.surface.resize(root.w, root.h, root.background ?? 0xffffff);
            this.post(root, WM.SIZE, 0n, pack(root.w, root.h));
            return this.invalidate(root);
        }
        if (e.type === 'key' || e.type === 'char') {
            const target = this.focus && this.windows.has(this.focus.id) ? this.focus : root;
            const vk = e.type === 'key' ? e.vk : vkOf(e.ch);
            const ch = e.type === 'char' ? e.ch : { 13: '\r', 27: '\x1b', 8: '\b', 9: '\t', 32: ' ' }[vk] ?? (vk >= 48 && vk <= 90 ? String.fromCharCode(vk).toLowerCase() : null);
            this.post(target, WM.KEYDOWN, BigInt(vk), 1n, { ch });
            this.post(target, WM.KEYUP, BigInt(vk), 0xc0000001n);
            return;
        }
        let at;
        if (e.text !== undefined) {
            const want = e.text.toLowerCase();
            const found = [...this.windows.values()].find((w) => w.visible && w.text.replace('&', '').toLowerCase() === want);
            if (!found) return;
            root = this.top(found);
            at = { win: found, x: found.w >> 1, y: found.h >> 1 };
        } else at = this.childAt(root, e.x, e.y);
        this.desktop.raise(root);
        // Un control apagado no recibe nada: el clic le llega a su madre.
        while (at.win.disabled && at.win.parent) at = { win: at.win.parent, x: at.x + at.win.x, y: at.y + at.win.y };
        this.mouse = { x: at.x, y: at.y };
        const l = pack(at.x, at.y);
        if (e.type === 'move') {
            this.queue = this.queue.filter((m) => m.msg !== WM.MOUSEMOVE);
            return void this.post(at.win, WM.MOUSEMOVE, e.buttons ? 1n : 0n, l);
        }
        this.post(at.win, e.right ? WM.RBUTTONDOWN : WM.LBUTTONDOWN, e.right ? 2n : 1n, l);
        this.post(at.win, e.right ? WM.RBUTTONUP : WM.LBUTTONUP, 0n, l);
    }

    // ── La cola ──────────────────────────────────────────────────────────────────────────────────────────

    /** El próximo mensaje, o null si no hay ninguno todavía. Primero lo de la cola; WM_PAINT y WM_TIMER, al final. */
    pull(remove = true) {
        this.desktop.play();
        while (this.queue.length && this.queue[0].hwnd && !this.windows.has(this.queue[0].hwnd)) this.queue.shift();
        if (this.queue.length) return remove ? this.queue.shift() : this.queue[0];
        if (this.quit !== null) {
            const code = this.quit;
            if (remove) this.quit = null;
            return { hwnd: 0, msg: WM.QUIT, w: BigInt(code), l: 0n };
        }
        for (const w of this.windows.values()) if (w.invalid && w.proc && this.shown(w)) return { hwnd: w.id, msg: WM.PAINT, w: 0n, l: 0n };
        const t = this.timers.filter((x) => x.due <= this.desktop.clock).sort((a, b) => a.due - b.due)[0];
        if (!t) return null;
        if (remove) t.due = this.desktop.clock + t.ms;
        return { hwnd: t.hwnd, msg: WM.TIMER, w: BigInt(t.id), l: BigInt(t.proc) };
    }

    shown(win) {
        for (; win; win = win.parent) if (!win.visible) return false;
        return true;
    }

    nextTimer() {
        return this.timers.length ? Math.min(...this.timers.map((t) => t.due)) : null;
    }

    // ── Mandar un mensaje (adentro de una función de Windows: yield* ui.send(…)) ─────────────────────────

    * send(win, msg, w = 0n, l = 0n) {
        w = BigInt(w);
        l = BigInt(l);
        if (win.proc) return yield { call: win.proc, args: [win.id, msg, w, l] };
        return yield* this.control(win, msg, w, l);
    }

    // ── Los controles que trae Windows: BUTTON, EDIT y STATIC ────────────────────────────────────────────

    * notify(win, code) {
        if (win.parent) yield* this.send(win.parent, WM.COMMAND, BigInt(((code << 16) | (win.ctl & 0xffff)) >>> 0), win.id);
    }

    * setText(win, text) {
        win.text = text;
        this.drawControl(win);
        if (win.kind === 'EDIT') {
            yield* this.notify(win, 0x400);
            yield* this.notify(win, 0x300);
        }
    }

    * click(win) {
        const type = win.style & 15;
        if (type === 3) win.check = win.check ? 0 : 1;
        if (type === 9) {
            for (const c of win.parent?.children ?? []) if (c.kind === 'BUTTON' && (c.style & 15) === 9 && c.check) { c.check = 0; this.drawControl(c); }
            win.check = 1;
        }
        this.drawControl(win);
        yield* this.notify(win, 0);
    }

    * control(win, msg, w, l) {
        const mem = this.proc.mem;
        switch (msg) {
            case WM.SETTEXT: yield* this.setText(win, l ? latin(mem, Number(l)) : ''); return 1n;
            case WM.GETTEXT: return BigInt(this.copyText(win, Number(l), Number(w)));
            case WM.GETTEXTLENGTH: return BigInt(win.text.length);
            case WM.BM_GETCHECK: return BigInt(win.check ?? 0);
            case WM.BM_SETCHECK: win.check = Number(w); this.drawControl(win); return 0n;
            case WM.EM_LIMITTEXT: win.limit = Number(w) || 0x7fffffff; return 0n;
            // LISTBOX: una lista de textos (win.items). Los mensajes que usa el Panel de Nova.
            case 0x180: (win.items ??= []).push(l ? latin(mem, Number(l)) : ''); this.drawControl(win); return BigInt(win.items.length - 1); // LB_ADDSTRING
            case 0x182: { const it = win.items ??= []; const i = Number(w); if (i >= 0 && i < it.length) it.splice(i, 1); this.drawControl(win); return BigInt(it.length); } // LB_DELETESTRING
            case 0x184: win.items = []; this.drawControl(win); return 0n; // LB_RESETCONTENT
            case 0x189: { const s = (win.items ??= [])[Number(w)] ?? ''; const b = bytesOf(s); [...b, 0].forEach((v, k) => mem.write8(Number(l) + k, v)); return BigInt(b.length); } // LB_GETTEXT
            case 0x18b: return BigInt((win.items ??= []).length); // LB_GETCOUNT
            case WM.LBUTTONDOWN: if (win.kind !== 'STATIC') yield* this.setFocus(win); return 0n;
            case WM.BM_CLICK: if (win.kind === 'BUTTON') { yield* this.setFocus(win); yield* this.click(win); } return 0n;
            case WM.LBUTTONUP: if (win.kind === 'BUTTON') yield* this.click(win); return 0n;
            case WM.KEYUP: if (win.kind === 'BUTTON' && Number(w) === 32) yield* this.click(win); return 0n;
            case WM.CHAR: {
                if (win.kind !== 'EDIT' || win.style & 0x800) return 0n;
                const c = Number(w) & 255;
                if (c === 8 && win.text) yield* this.setText(win, win.text.slice(0, -1));
                else if (c >= 32 && win.text.length < (win.limit ?? 30000) && (!(win.style & 0x2000) || (c >= 48 && c <= 57))) yield* this.setText(win, win.text + String.fromCharCode(c));
            }
        }
        return 0n;
    }

    * setFocus(win) {
        const old = this.focus;
        if (old === win) return old;
        this.focus = win;
        if (old && this.windows.has(old.id)) {
            if (old.proc) yield* this.send(old, WM.KILLFOCUS, win?.id ?? 0);
            else { this.drawControl(old); if (old.kind === 'EDIT') yield* this.notify(old, 0x200); }
        }
        if (win) {
            if (win.proc) yield* this.send(win, WM.SETFOCUS, old?.id ?? 0);
            else { this.drawControl(win); if (win.kind === 'EDIT') yield* this.notify(win, 0x100); }
        }
        return old;
    }

    copyText(win, to, max) {
        if (max <= 0) return 0;
        const b = bytesOf(win.text).slice(0, max - 1);
        [...b, 0].forEach((v, k) => this.proc.mem.write8(to + k, v));
        return b.length;
    }

    drawControl(win) {
        if (win.proc || !win.visible || !win.parent) return;
        const { x, y, surface: s } = this.origin(win);
        if (!s) return;
        const { w, h } = win;
        const ink = win.disabled ? 0x8d8d8d : 0;
        const mid = y + Math.floor((h - FONT_HEIGHT) / 2);
        const text = bytesOf(win.text.replace('&', ''));
        const fit = (bytes, room) => bytes.slice(0, Math.max(0, Math.floor(room / textWidth(1))));
        if (win.kind === 'EDIT') {
            s.fill(x, y, w, h, win.style & 0x800 || win.disabled ? 0xf0f0f0 : 0xffffff);
            s.frame(x, y, w, h, this.focus === win ? 0x0078d7 : 0x7a7a7a);
            const shown = win.style & 0x20 ? text.map(() => 42) : text;
            const room = Math.floor((w - 10) / textWidth(1));
            const part = shown.slice(Math.max(0, shown.length - room));
            s.text(x + 4, mid, part, ink);
            if (this.focus === win) s.fill(x + 4 + textWidth(part.length), mid + 1, 1, FONT_HEIGHT - 2, 0);
        } else if (win.kind === 'BUTTON') {
            const type = win.style & 15;
            if (type === 2 || type === 3 || type === 4 || type === 9) {
                s.fill(x, y, w, h, this.faceOf(win));
                const top = y + Math.floor((h - 13) / 2);
                if (type === 9 || type === 4) {
                    s.ellipse(x, top, 13, 13, { fill: 0xffffff, border: 0x333333 });
                    if (win.check) s.ellipse(x + 3, top + 3, 7, 7, { fill: 0x0078d7 });
                } else {
                    s.fill(x, top, 13, 13, win.check ? 0x0078d7 : 0xffffff);
                    s.frame(x, top, 13, 13, 0x333333);
                    if (win.check) { s.line(x + 3, top + 6, x + 5, top + 9, 0xffffff); s.line(x + 5, top + 9, x + 10, top + 3, 0xffffff); }
                }
                s.text(x + 18, mid, fit(text, w - 18), ink);
            } else if (type === 7) {
                s.frame(x, y + 6, w, h - 6, 0xdcdcdc);
                s.text(x + 8, y, fit(text, w - 16), ink, this.faceOf(win));
            } else {
                s.fill(x, y, w, h, win.disabled ? 0xcccccc : 0xe1e1e1);
                s.frame(x, y, w, h, this.focus === win || type === 1 ? 0x0078d7 : 0xadadad, this.focus === win && type === 1 ? 2 : 1);
                const t = fit(text, w - 4);
                s.text(x + Math.floor((w - textWidth(t.length)) / 2), mid, t, ink);
            }
        } else if (win.kind === 'LISTBOX') {
            s.fill(x, y, w, h, win.disabled ? 0xf0f0f0 : 0xffffff);
            s.frame(x, y, w, h, 0x7a7a7a);
            (win.items ?? []).forEach((line, k) => {
                const top = y + 2 + k * FONT_HEIGHT;
                if (top + FONT_HEIGHT <= y + h) s.text(x + 4, top, fit(bytesOf(line), w - 8), ink);
            });
        } else {
            s.fill(x, y, w, h, this.faceOf(win));
            const align = win.style & 3;
            win.text.split(/\r?\n/).forEach((line, k) => {
                const t = fit(bytesOf(line), w);
                s.text(x + (align === 1 ? Math.floor((w - textWidth(t.length)) / 2) : align === 2 ? w - textWidth(t.length) : 0), y + k * FONT_HEIGHT, t, ink);
            });
        }
    }

    faceOf() {
        return SYS_COLOR[15];
    }

    drawChildren(win) {
        for (const c of win.children) {
            if (!c.visible) continue;
            if (c.proc) this.invalidate(c);
            else this.drawControl(c);
        }
    }

    // ── Crear y destruir ─────────────────────────────────────────────────────────────────────────────────

    * destroy(win) {
        if (!this.windows.has(win.id) || win.dying) return;
        win.dying = true;
        if (win.proc) yield* this.send(win, WM.DESTROY);
        for (const c of [...win.children]) yield* this.destroy(c);
        if (win.proc) yield* this.send(win, WM.NCDESTROY);
        this.timers = this.timers.filter((t) => t.hwnd !== win.id);
        this.desktop.remove(win);
        if (win.parent) win.parent.children = win.parent.children.filter((c) => c !== win);
        if (this.focus === win) this.focus = null;
    }

    /** Memoria para las estructuras que Windows le muestra a la WndProc (CREATESTRUCT, RECT…). */
    scratch(size) {
        this.scratchAt ??= this.proc.alloc(512);
        for (let k = 0; k < size; k++) this.proc.mem.write8(this.scratchAt + k, 0);
        return this.scratchAt;
    }

    rect(at, values) {
        values.forEach((v, k) => this.proc.mem.write(at + 4 * k, 4, v >>> 0));
    }

    readRect(at) {
        return [0, 4, 8, 12].map((k) => this.proc.mem.read(at + k, 4) | 0);
    }

    // ── GDI ──────────────────────────────────────────────────────────────────────────────────────────────

    createObject(o) {
        if (this.objects.size >= GDI_LIMIT) return 0;
        const id = this.nextObject;
        this.nextObject += 4;
        this.objects.set(id, o);
        return id;
    }

    dc(win, extra = {}) {
        const id = this.nextObject;
        this.nextObject += 4;
        const { x, y, surface } = this.origin(win);
        this.dcs.set(id, { win, ox: x, oy: y, surface, brush: 0x1900010, pen: 0x1900017, font: 0x190001d, color: 0, back: 0xffffff, mode: 2, x: 0, y: 0, ...extra });
        return id;
    }

    /** Un pincel: un objeto, o COLOR_… + 1 (los del sistema). */
    brushColor(h) {
        if (h > 0 && h <= 31) return SYS_COLOR[h - 1] ?? 0xf0f0f0;
        return this.objects.get(h)?.color ?? null;
    }

    * erase(win, hdc) {
        win.erase = false;
        if (win.proc) return yield* this.send(win, WM.ERASEBKGND, hdc);
    }

    eraseWith(win, dc) {
        if (win.backBrush) dc.surface.fill(dc.ox, dc.oy, win.w, win.h, this.brushColor(win.backBrush) ?? 0xffffff);
    }
}

const latin = (mem, p, max = 4096) => { let s = ''; for (let k = 0; k < max; k++) { const b = mem.read8(p + k); if (!b) break; s += String.fromCharCode(b); } return s; };

function vkOf(ch) {
    const c = ch.toUpperCase().charCodeAt(0);
    return (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || c === 32 ? c : 0xbe;
}

const BUILTIN = new Set(['BUTTON', 'EDIT', 'STATIC', 'LISTBOX']);

// ── Las funciones ────────────────────────────────────────────────────────────────────────────────────────
// En 64 bits, s: p (dirección o tamaño), h (manija), l (64 bits), d/i (32 bits). `ui` se crea con la primera que hace falta.

const UI = (f) => (Object.getPrototypeOf(f).constructor.name === 'GeneratorFunction'
    ? function* (args, arg) { return yield* f.call(this, (this.ui ??= new WinUi(this)), args, arg); }
    : function (args, arg) { return f.call(this, (this.ui ??= new WinUi(this)), args, arg); });
const fn = (s, r, f, extra = {}) => ({ s, r, f: UI(f), ...extra });
/** Una función que recibe una ventana: si la manija no es de ninguna, falla con el error 1400. */
const onWindow = (name, s, r, f) => fn(s, r, Object.getPrototypeOf(f).constructor.name === 'GeneratorFunction'
    ? function* (ui, args) { const win = ui.win(args[0]); return win ? yield* f.call(this, ui, win, args) : this.fail(name, args.map(String), 1400); }
    : function (ui, args) { const win = ui.win(args[0]); return win ? f.call(this, ui, win, args) : this.fail(name, args.map(String), 1400); });
const onDc = (name, s, r, f) => fn(s, r, function (ui, args) { const dc = ui.dcs.get(args[0]); return dc ? f.call(this, ui, dc, args) : this.fail(name, args.map(String), 6); });

function writeMsg(proc, at, m) {
    const w = proc.bits / 8;
    const put = (k, v) => proc.mem.write(at + k * w, w, w === 8 ? BigInt.asUintN(64, v) : Number(BigInt.asUintN(32, v)));
    put(0, BigInt(m.hwnd));
    put(1, BigInt(m.msg));
    put(2, m.w);
    put(3, m.l);
    const t = at + 4 * w;
    proc.mem.write(t, 4, Math.floor(proc.ui.desktop.clock) >>> 0);
    proc.mem.write(t + 4, 4, (proc.ui.mouse?.x ?? 0) >>> 0);
    proc.mem.write(t + 8, 4, (proc.ui.mouse?.y ?? 0) >>> 0);
}

function readMsg(proc, at) {
    const w = proc.bits / 8;
    const get = (k) => BigInt(proc.mem.read(at + k * w, w));
    return { hwnd: Number(get(0)), msg: proc.mem.read(at + w, 4), w: get(2), l: get(3) };
}

export const USER32 = {
    RegisterClassExA: fn('p', 'd', function (ui, [p]) {
        const w = this.bits / 8;
        const rd = (at) => Number(this.mem.read(p + at, w));
        const at = w === 8 ? { proc: 8, brush: 48, name: 64 } : { proc: 8, brush: 32, name: 40 };
        if (this.mem.read(p, 4) !== (w === 8 ? 80 : 48)) return this.fail('RegisterClassExA', [hexs(p)], 87);
        const name = latin(this.mem, rd(at.name));
        if (ui.classes.has(name.toUpperCase())) return this.fail('RegisterClassExA', [`"${name}"`], 1410);
        const atom = 0xc100 + ui.classes.size;
        ui.classes.set(name.toUpperCase(), { name, proc: rd(at.proc), brush: rd(at.brush), atom });
        return this.note('RegisterClassExA', [`"${name}"`], hexs(atom)) && atom;
    }),
    UnregisterClassA: fn('pp', 'd', function (ui, [p]) { return ui.classes.delete(latin(this.mem, p).toUpperCase()) ? 1 : 0; }),
    CreateWindowExA: fn('dppdiiiihhhp', 'h', function* (ui, [ex, pClass, pText, style, x, y, w, h, hParent, menu, inst, param]) {
        const cls = pClass < 0x10000 ? [...ui.classes.values()].find((c) => c.atom === pClass)?.name ?? '' : latin(this.mem, pClass);
        const text = pText ? latin(this.mem, pText) : '';
        const kind = cls.toUpperCase();
        const args = [`"${cls}"`, `"${text}"`, hexs(style), w | 0, h | 0];
        const klass = ui.classes.get(kind);
        if (!klass && !BUILTIN.has(kind)) return this.fail('CreateWindowExA', args, 1407);
        const parent = style & STYLE.CHILD ? ui.win(hParent) : null;
        if (style & STYLE.CHILD && !parent) return this.fail('CreateWindowExA', args, 1400);
        const frame = frameOf(style);
        if (!parent) {
            if (x >>> 0 === DEFAULT_POS) { x = 100 + 26 * (ui.desktop.order.length % 8); y = x; }
            if (w >>> 0 === DEFAULT_POS) { w = 640; h = 400; }
            w -= frame[0] + frame[2];
            h -= frame[1] + frame[3];
        }
        const id = ui.nextId;
        ui.nextId += 0x20002;
        const win = { id, kind: klass ? 'user' : kind, proc: klass?.proc ?? 0, text, style, ex, x: x | 0, y: y | 0, w: Math.max(0, w), h: Math.max(0, h), parent, ctl: menu, children: [], visible: false, disabled: !!(style & STYLE.DISABLED), backBrush: klass?.brush ?? 0, data: new Map(), frame, check: 0 };
        win.background = win.backBrush ? ui.brushColor(win.backBrush) ?? 0xffffff : 0xffffff;
        if (!parent) win.surface = new Surface(win.w, win.h, win.background);
        ui.desktop.add(win);
        if (parent) parent.children.push(win);
        this.note('CreateWindowExA', args, hexs(id));
        if (win.proc) {
            const drop = (why) => {
                ui.desktop.remove(win);
                if (parent) parent.children.pop();
                this.note('(CreateWindowExA)', [`"${cls}"`], why);
                this.lastError = 0;
                return 0;
            };
            const at = ui.scratch(160);
            yield* ui.send(win, WM.GETMINMAXINFO, 0n, at);
            // CREATESTRUCT: lo que se pidió al crearla (lpCreateParams, el primero, es el último dato de CreateWindowExA)
            const size = this.bits / 8;
            const put = (o, v, n) => this.mem.write(at + o, n, n === 8 ? BigInt(v) : v >>> 0);
            ui.scratch(160);
            const tail = 4 * size;
            [param, inst, menu, hParent].forEach((v, k) => put(k * size, v, size));
            [h, w, y, x, style].forEach((v, k) => put(tail + 4 * k, v | 0, 4));
            const names = size === 8 ? tail + 24 : tail + 20;
            put(names, pText, size);
            put(names + size, pClass, size);
            put(names + 2 * size, ex, 4);
            if (!(yield* ui.send(win, WM.NCCREATE, 0n, at)) && (ui.refused = true)) return drop('la WndProc contestó 0 a WM_NCCREATE: la ventana no se crea (¿falta pasarle a DefWindowProcA lo que no atiende?)');
            yield* ui.send(win, WM.NCCALCSIZE, 0n, at);
            if (BigInt.asIntN(32, yield* ui.send(win, WM.CREATE, 0n, at)) === -1n) return drop('la WndProc contestó -1 a WM_CREATE: la ventana no se crea');
            if (!ui.windows.has(id)) return 0;
        }
        if (style & STYLE.VISIBLE) yield* show(ui, win, true);
        return id;
    }),
    ShowWindow: onWindow('ShowWindow', 'hi', 'd', function* (ui, win, [h, cmd]) {
        const was = win.visible;
        this.note('ShowWindow', [hexs(h), cmd], was ? 'TRUE' : 'FALSE');
        yield* show(ui, win, cmd !== 0);
        return was ? 1 : 0;
    }),
    UpdateWindow: onWindow('UpdateWindow', 'h', 'd', function* (ui, win) {
        if (win.invalid && win.proc) yield* ui.send(win, WM.PAINT);
        return 1;
    }),
    DestroyWindow: onWindow('DestroyWindow', 'h', 'd', function* (ui, win, [h]) {
        this.note('DestroyWindow', [hexs(h)], 1);
        yield* ui.destroy(win);
        return 1;
    }),
    DefWindowProcA: fn('hdll', 'l', function* (ui, [h, msg, w, l]) {
        const win = ui.win(h);
        if (!win) return 0n;
        switch (msg) {
            case WM.NCCREATE: return 1n;
            case WM.SYSCOMMAND: if (Number(w) === 0xf060) yield* ui.send(win, WM.CLOSE); return 0n;
            case WM.CLOSE: this.note('DefWindowProcA', [hexs(h), 'WM_CLOSE'], 'destruye la ventana'); yield* ui.destroy(win); return 0n;
            case WM.PAINT: {
                const dc = ui.dc(win);
                if (win.erase) yield* ui.erase(win, dc);
                win.invalid = false;
                ui.dcs.delete(dc);
                ui.drawChildren(win);
                return 0n;
            }
            case WM.ERASEBKGND: {
                const dc = ui.dcs.get(Number(w));
                if (dc) ui.eraseWith(win, dc);
                return win.backBrush ? 1n : 0n;
            }
            case WM.SETTEXT: win.text = l ? latin(this.mem, Number(l)) : ''; return 1n;
            case WM.GETTEXT: return BigInt(ui.copyText(win, Number(l), Number(w)));
            case WM.GETTEXTLENGTH: return BigInt(win.text.length);
        }
        return 0n;
    }),
    GetMessageA: fn('phdd', 'i', function (ui, [at, only]) {
        // Pedir solo los de una ventana que ya no está: -1, para siempre (el bucle que solo mira el 0 no termina más).
        if (only && !ui.desktop.windows.has(Number(only))) {
            ui.lost = true;
            this.lastError = 1400;
            this.note('GetMessageA', [hexs(at), hexs(only)], '-1 (esa ventana ya no existe)');
            return -1;
        }
        let m;
        while (!(m = ui.pull())) ui.desktop.sleep(ui.nextTimer());
        ui.last = m;
        writeMsg(this, at, m);
        this.note('GetMessageA', [hexs(at)], m.msg === WM.QUIT ? '0 (WM_QUIT)' : `1 (${messageName(m.msg)})`);
        return m.msg === WM.QUIT ? 0 : 1;
    }),
    PeekMessageA: fn('phddd', 'd', function (ui, [at, , , , flags]) {
        const m = ui.pull(!!(flags & 1));
        if (!m) {
            ui.desktop.pause(1); // sin mensajes: el reloj avanza igual (los bucles de los juegos)
            return 0;
        }
        ui.desktop.deadline = null;
        ui.last = m;
        writeMsg(this, at, m);
        return 1;
    }),
    TranslateMessage: fn('p', 'd', function (ui, [at]) {
        const m = readMsg(this, at);
        if (m.msg !== WM.KEYDOWN) return 0;
        const ch = ui.last?.msg === WM.KEYDOWN ? ui.last.ch : null;
        if (ch) ui.queue.unshift({ hwnd: m.hwnd, msg: WM.CHAR, w: BigInt(ch.charCodeAt(0)), l: m.l });
        return 1;
    }),
    DispatchMessageA: fn('p', 'l', function* (ui, [at]) {
        const m = readMsg(this, at);
        // Un temporizador con función propia (el 4.º dato de SetTimer) no pasa por la WndProc.
        if (m.msg === WM.TIMER && m.l) return yield { call: Number(m.l), args: [m.hwnd, m.msg, m.w, Math.floor(ui.desktop.clock)] };
        const win = ui.win(m.hwnd);
        return win ? yield* ui.send(win, m.msg, m.w, m.l) : 0n;
    }),
    IsDialogMessageA: fn('hp', 'd', function* (ui, [h, at]) {
        const root = ui.win(h);
        const m = readMsg(this, at);
        const from = ui.win(m.hwnd);
        if (!root || !from || ui.top(from) !== root) return 0;
        if (m.msg === WM.KEYDOWN && Number(m.w) === 9) {
            const stops = root.children.filter((c) => c.visible && !c.disabled && c.style & STYLE.TABSTOP);
            if (stops.length) yield* ui.setFocus(stops[(stops.indexOf(ui.focus) + 1) % stops.length]);
            return 1;
        }
        if (m.msg === WM.KEYDOWN && Number(m.w) === 13) {
            const b = ui.focus?.kind === 'BUTTON' ? ui.focus : root.children.find((c) => c.kind === 'BUTTON' && (c.style & 15) === 1 && !c.disabled);
            if (b) yield* ui.click(b);
            else yield* ui.send(root, WM.COMMAND, 1n); // IDOK
            return 1;
        }
        if (m.msg === WM.KEYDOWN && Number(m.w) === 27) { yield* ui.send(root, WM.COMMAND, 2n); return 1; } // IDCANCEL
        // Lo demás también lo manda él (IsDialogMessage traduce y entrega).
        if (m.hwnd !== root.id) {
            const ch = m.msg === WM.KEYDOWN && ui.last?.msg === WM.KEYDOWN ? ui.last.ch : null;
            if (ch) ui.queue.unshift({ hwnd: m.hwnd, msg: WM.CHAR, w: BigInt(ch.charCodeAt(0)), l: m.l });
            yield* ui.send(from, m.msg, m.w, m.l);
            return 1;
        }
        return 0;
    }),
    PostQuitMessage: fn('i', 'd', function (ui, [code]) { ui.quit = code; this.note('PostQuitMessage', [code], ''); return 0; }),
    PostMessageA: fn('hdll', 'd', function (ui, [h, msg, w, l]) {
        if (h && !ui.win(h)) return this.fail('PostMessageA', [String(h), messageName(msg)], 1400);
        this.note('PostMessageA', [hexs(h), messageName(msg), String(w), String(l)], 1);
        return ui.post(h, msg, w, l) ? 1 : 0;
    }),
    SendMessageA: fn('hdll', 'l', function* (ui, [h, msg, w, l]) {
        const win = ui.win(h);
        if (!win) return BigInt(this.fail('SendMessageA', [String(h), messageName(msg)], 1400));
        this.note('SendMessageA', [hexs(h), messageName(msg), String(w), String(l)], '');
        return yield* ui.send(win, msg, w, l);
    }),
    CallWindowProcA: fn('phdll', 'l', function* (ui, [proc, h, msg, w, l]) {
        const win = ui.win(h);
        if (proc === CONTROL_PROC && win) return yield* ui.control(win, msg, w, l);
        return yield { call: proc, args: [h, msg, w, l] };
    }),
    GetWindowLongPtrA: onWindow('GetWindowLongPtrA', 'hi', 'l', (ui, win, [, k]) => longOf(win, k)),
    SetWindowLongPtrA: onWindow('SetWindowLongPtrA', 'hil', 'l', function (ui, win, [h, k, v]) {
        const old = longOf(win, k);
        if (k === -4) win.proc = Number(v) === CONTROL_PROC ? 0 : Number(v);
        else if (k === -16) win.style = Number(v & 0xffffffffn);
        else win.data.set(k, v);
        this.note('SetWindowLongPtrA', [hexs(h), { [-4]: 'GWLP_WNDPROC', [-16]: 'GWL_STYLE', [-21]: 'GWLP_USERDATA' }[k] ?? k, hexs(v)], hexs(old));
        return old;
    }),
    SetTimer: fn('hpdp', 'p', function (ui, [h, id, ms, proc]) {
        ms = Math.max(10, ms); // USER_TIMER_MINIMUM
        if (!h) id = 0x7000 + ui.timers.length;
        ui.timers = ui.timers.filter((t) => !(t.hwnd === h && t.id === id));
        ui.timers.push({ hwnd: h, id, ms, proc, due: ui.desktop.clock + ms });
        return this.note('SetTimer', [hexs(h), id, ms, proc ? hexs(proc) : 'NULL'], id) && (id || 1);
    }),
    KillTimer: fn('hp', 'd', function (ui, [h, id]) {
        const before = ui.timers.length;
        ui.timers = ui.timers.filter((t) => !(t.hwnd === h && t.id === id));
        ui.queue = ui.queue.filter((m) => !(m.msg === WM.TIMER && m.hwnd === h && Number(m.w) === id));
        return this.note('KillTimer', [hexs(h), id], ui.timers.length < before ? 1 : 0);
    }),
    SetWindowTextA: onWindow('SetWindowTextA', 'hp', 'd', function* (ui, win, [h, p]) {
        this.note('SetWindowTextA', [hexs(h), this.str(p)], 1);
        // Como la de verdad: le manda WM_SETTEXT a la ventana.
        yield* ui.send(win, WM.SETTEXT, 0n, p);
        return 1;
    }),
    GetWindowTextA: onWindow('GetWindowTextA', 'hpi', 'i', function* (ui, win, [h, p, max]) {
        const n = Number(yield* ui.send(win, WM.GETTEXT, max, p));
        this.note('GetWindowTextA', [hexs(h), this.str(p), max], n);
        return n;
    }),
    GetWindowTextLengthA: onWindow('GetWindowTextLengthA', 'h', 'i', (ui, win) => win.text.length),
    GetDlgItem: onWindow('GetDlgItem', 'hi', 'h', (ui, win, [, id]) => win.children.find((c) => (c.ctl | 0) === id)?.id ?? 0),
    GetDlgCtrlID: onWindow('GetDlgCtrlID', 'h', 'i', (ui, win) => win.ctl),
    // EnumChildWindows(padre, callback, dato): llama a callback(hijo, dato) por cada ventana hija
    // (y las hijas de ellas). Si la callback devuelve 0 (FALSE), para. Devuelve TRUE.
    EnumChildWindows: fn('hpp', 'd', function* (ui, [hParent, cb, lParam]) {
        const parent = ui.win(hParent);
        if (!parent) return this.fail('EnumChildWindows', [hexs(hParent), hexs(cb)], 1400);
        const all = [];
        (function collect(w) { for (const c of w.children) { all.push(c); collect(c); } })(parent);
        this.note('EnumChildWindows', [hexs(hParent), hexs(cb), String(lParam)], all.length);
        for (const c of all) {
            if (!ui.windows.has(c.id)) continue; // por si una callback cerró alguno
            const r = yield { call: Number(cb), args: [c.id, lParam] };
            if (BigInt.asUintN(64, BigInt(r ?? 0)) === 0n) break; // FALSE: cortar
        }
        return 1;
    }),
    GetParent: onWindow('GetParent', 'h', 'h', (ui, win) => win.parent?.id ?? 0),
    IsWindow: fn('h', 'd', (ui, [h]) => (ui.win(h) ? 1 : 0)),
    IsWindowVisible: fn('h', 'd', (ui, [h]) => (ui.win(h) && ui.shown(ui.win(h)) ? 1 : 0)),
    FindWindowA: fn('pp', 'h', function (ui, [c, t]) {
        const cls = c ? latin(this.mem, c).toUpperCase() : null;
        const text = t ? latin(this.mem, t) : null;
        const found = ui.desktop.order.find((w) => (text === null || w.text === text) && (cls === null || [...ui.classes.entries()].some(([n, k]) => n === cls && k.proc === w.proc)));
        return this.note('FindWindowA', [this.str(c), this.str(t)], found ? hexs(found.id) : 0) ? found.id : 0;
    }),
    EnableWindow: onWindow('EnableWindow', 'hd', 'd', (ui, win, [, on]) => { const was = win.disabled; win.disabled = !on; ui.drawControl(win); return was ? 1 : 0; }),
    SetFocus: fn('h', 'h', function* (ui, [h]) {
        this.note('SetFocus', [hexs(h)], '');
        return (yield* ui.setFocus(ui.win(h)))?.id ?? 0;
    }),
    GetFocus: fn('', 'h', (ui) => ui.focus?.id ?? 0),
    SetCapture: fn('h', 'h', () => 0),
    ReleaseCapture: fn('', 'd', () => 1),
    SetForegroundWindow: onWindow('SetForegroundWindow', 'h', 'd', (ui, win) => { ui.desktop.raise(win); return 1; }),
    MoveWindow: onWindow('MoveWindow', 'hiiiid', 'd', function* (ui, win, [, x, y, w, h]) {
        Object.assign(win, { x, y, w: Math.max(0, w - win.frame[0] - win.frame[2]), h: Math.max(0, h - win.frame[1] - win.frame[3]) });
        win.surface?.resize(win.w, win.h, win.background);
        if (win.proc) yield* ui.send(win, WM.SIZE, 0n, pack(win.w, win.h));
        ui.invalidate(win.parent ?? win);
        return 1;
    }),
    GetClientRect: onWindow('GetClientRect', 'hp', 'd', function (ui, win, [h, p]) {
        ui.rect(p, [0, 0, win.w, win.h]);
        return this.note('GetClientRect', [hexs(h), hexs(p)], `1 (${win.w} x ${win.h})`) && 1;
    }),
    GetWindowRect: onWindow('GetWindowRect', 'hp', 'd', (ui, win, [, p]) => {
        const f = win.frame;
        ui.rect(p, [win.x, win.y, win.x + win.w + f[0] + f[2], win.y + win.h + f[1] + f[3]]);
        return 1;
    }),
    AdjustWindowRect: fn('pdd', 'd', function (ui, [p, style]) {
        const r = ui.readRect(p);
        const f = frameOf(style);
        ui.rect(p, [r[0] - f[0], r[1] - f[1], r[2] + f[2], r[3] + f[3]]);
        return this.note('AdjustWindowRect', [hexs(p), hexs(style)], 1);
    }),
    GetSystemMetrics: fn('i', 'i', (ui, [k]) => ({ 0: 1920, 1: 1080, 4: 23 }[k] ?? 0)),
    GetSysColor: fn('i', 'd', (ui, [k]) => toRef(SYS_COLOR[k] ?? 0)),
    GetSysColorBrush: fn('i', 'p', (ui, [k]) => k + 1),
    LoadCursorA: fn('pp', 'p', function (ui, [, name]) { return this.note('LoadCursorA', ['NULL', { 32512: 'IDC_ARROW', 32649: 'IDC_HAND', 32514: 'IDC_WAIT' }[name] ?? name], '0x10003') && 0x10003; }),
    LoadIconA: fn('pp', 'p', function (ui, [, name]) { return this.note('LoadIconA', ['NULL', name === 32512 ? 'IDI_APPLICATION' : name], '0x10027') && 0x10027; }),
    SetCursor: fn('p', 'p', () => 0x10003),
    MessageBeep: fn('d', 'd', function (ui, [t]) { return this.note('MessageBeep', [t], 1); }),
    InvalidateRect: onWindow('InvalidateRect', 'hpd', 'd', function (ui, win, [h, p, erase]) {
        ui.invalidate(win, !!erase);
        return this.note('InvalidateRect', [hexs(h), p ? hexs(p) : 'NULL', erase ? 'TRUE' : 'FALSE'], 1);
    }),
    ValidateRect: onWindow('ValidateRect', 'hp', 'd', (ui, win) => { win.invalid = false; win.erase = false; return 1; }),
    BeginPaint: onWindow('BeginPaint', 'hp', 'p', function* (ui, win, [h, p]) {
        const dc = ui.dc(win, { paint: true });
        const erase = win.erase;
        win.invalid = false;
        let left = false;
        if (erase) left = !(yield* ui.erase(win, dc));
        const w = this.bits / 8;
        this.mem.write(p, w, w === 8 ? BigInt(dc) : dc);
        this.mem.write(p + w, 4, left ? 1 : 0);
        ui.rect(p + w + 4, [0, 0, win.w, win.h]);
        this.note('BeginPaint', [hexs(h), hexs(p)], hexs(dc));
        return dc;
    }),
    EndPaint: onWindow('EndPaint', 'hp', 'd', function (ui, win, [h, p]) {
        ui.dcs.delete(Number(this.mem.read(p, this.bits / 8)));
        ui.drawChildren(win);
        return this.note('EndPaint', [hexs(h), hexs(p)], 1);
    }),
    GetDC: onWindow('GetDC', 'h', 'p', function (ui, win, [h]) { const dc = ui.dc(win); this.note('GetDC', [hexs(h)], hexs(dc)); return dc; }),
    ReleaseDC: fn('hp', 'i', function (ui, [h, dc]) { return this.note('ReleaseDC', [hexs(h), hexs(dc)], ui.dcs.delete(dc) ? 1 : 0); }),
    FillRect: onDc('FillRect', 'ppp', 'i', function (ui, dc, [h, p, brush]) {
        const r = ui.readRect(p);
        const color = ui.brushColor(brush);
        if (color !== null) dc.surface.fill(dc.ox + r[0], dc.oy + r[1], r[2] - r[0], r[3] - r[1], color);
        return this.note('FillRect', [hexs(h), `(${r.join(', ')})`, hexs(brush)], 1);
    }),
    FrameRect: onDc('FrameRect', 'ppp', 'i', (ui, dc, [, p, brush]) => {
        const r = ui.readRect(p);
        dc.surface.frame(dc.ox + r[0], dc.oy + r[1], r[2] - r[0], r[3] - r[1], ui.brushColor(brush) ?? 0);
        return 1;
    }),
    DrawTextA: onDc('DrawTextA', 'ppipd', 'i', function (ui, dc, [, p, n, pRect, f]) {
        const text = n < 0 ? latin(this.mem, p) : String.fromCharCode(...this.mem.bytes(p, n));
        const r = ui.readRect(pRect);
        const lines = f & 0x20 ? [text] : text.split(/\r?\n/);
        const high = lines.length * FONT_HEIGHT;
        if (f & 0x400) { ui.rect(pRect, [r[0], r[1], r[0] + Math.max(...lines.map((l) => textWidth(l.length))), r[1] + high]); return high; }
        let y = f & 4 && f & 0x20 ? r[1] + Math.floor((r[3] - r[1] - high) / 2) : f & 8 && f & 0x20 ? r[3] - high : r[1];
        for (const l of lines) {
            const free = r[2] - r[0] - textWidth(l.length);
            dc.surface.text(dc.ox + r[0] + (f & 1 ? Math.floor(free / 2) : f & 2 ? free : 0), dc.oy + y, bytesOf(l), dc.color, dc.mode === 2 ? dc.back : null);
            y += FONT_HEIGHT;
        }
        this.note('DrawTextA', [`"${text}"`], high);
        return high;
    }),
    GetKeyState: fn('i', 'i', () => 0),
    GetAsyncKeyState: fn('i', 'i', (ui, [vk]) => (ui.held?.has(vk) ? 0x8000 : 0)),
};

const CONTROL_PROC = 0x7ffd5b230000 - 0x1000; // «la WndProc de los controles», para quien les pone una propia

const longOf = (win, k) => (k === -4 ? BigInt(win.proc || CONTROL_PROC) : k === -16 ? BigInt(win.style) : k === -12 ? BigInt(win.ctl) : win.data.get(k) ?? 0n);

function* show(ui, win, on) {
    if (win.visible === on) return;
    win.visible = on;
    if (win.proc) yield* ui.send(win, WM.SHOWWINDOW, on ? 1n : 0n);
    if (!on) return void (win.parent && ui.invalidate(win.parent));
    if (win.proc && !win.sized) {
        win.sized = true;
        if (!win.parent) {
            yield* ui.send(win, WM.ACTIVATE, 1n);
            if (!ui.focus) yield* ui.setFocus(win);
        }
        yield* ui.send(win, WM.SIZE, 0n, pack(win.w, win.h));
        yield* ui.send(win, WM.MOVE, 0n, pack(win.x + win.frame[0], win.y + win.frame[1]));
    }
    if (win.proc) ui.invalidate(win);
    else ui.drawControl(win);
}

const pen = (ui, dc) => ui.objects.get(dc.pen) ?? { color: 0, width: 1 };

export const GDI32 = {
    GetStockObject: fn('i', 'p', function (ui, [k]) { return this.note('GetStockObject', [k], k in STOCK ? hexs(0x1900010 + k) : 0) ? 0x1900010 + k : 0; }),
    CreateSolidBrush: fn('d', 'p', function (ui, [c]) {
        const h = ui.createObject({ kind: 'brush', color: fromRef(c) });
        return h ? this.note('CreateSolidBrush', [hexs(c)], hexs(h)) && h : this.note('CreateSolidBrush', [hexs(c)], '0 (ya hay 10.000 objetos de GDI: falta DeleteObject)') && 0;
    }),
    CreatePen: fn('iid', 'p', function (ui, [style, width, c]) {
        const h = ui.createObject({ kind: 'pen', color: style === 5 ? null : fromRef(c), width: Math.max(1, width) });
        this.note('CreatePen', [style, width, hexs(c)], hexs(h));
        return h;
    }),
    SelectObject: onDc('SelectObject', 'pp', 'p', function (ui, dc, [hdc, h]) {
        const o = ui.objects.get(h);
        if (!o) return this.fail('SelectObject', [hexs(hdc), hexs(h)], 6);
        const old = dc[o.kind];
        dc[o.kind] = h;
        this.note('SelectObject', [hexs(hdc), `${hexs(h)} (${{ brush: 'pincel', pen: 'lápiz', font: 'letra' }[o.kind]})`], hexs(old));
        return old;
    }),
    DeleteObject: fn('p', 'd', function (ui, [h]) {
        const o = ui.objects.get(h);
        // El que está elegido en una hoja no se puede borrar: queda ocupando lugar.
        const busy = [...ui.dcs.values()].some((d) => d.brush === h || d.pen === h || d.font === h);
        if (o && !o.stock && !busy) ui.objects.delete(h);
        return this.note('DeleteObject', [hexs(h)], o && !busy ? 1 : busy ? '0 (está elegido en una hoja)' : 0) && o && !busy ? 1 : 0;
    }),
    SetBkMode: onDc('SetBkMode', 'pi', 'i', (ui, dc, [, m]) => { const old = dc.mode; dc.mode = m; return old; }),
    SetBkColor: onDc('SetBkColor', 'pd', 'd', (ui, dc, [, c]) => { const old = toRef(dc.back); dc.back = fromRef(c); return old; }),
    SetTextColor: onDc('SetTextColor', 'pd', 'd', (ui, dc, [, c]) => { const old = toRef(dc.color); dc.color = fromRef(c); return old; }),
    TextOutA: onDc('TextOutA', 'piipi', 'd', function (ui, dc, [h, x, y, p, n]) {
        const b = this.mem.bytes(p, Math.max(0, n));
        dc.surface.text(dc.ox + x, dc.oy + y, b, dc.color, dc.mode === 2 ? dc.back : null);
        return this.note('TextOutA', [hexs(h), x, y, `"${String.fromCharCode(...b)}"`, n], 1);
    }),
    MoveToEx: onDc('MoveToEx', 'piip', 'd', function (ui, dc, [, x, y, old]) {
        if (old) { this.mem.write(old, 4, dc.x >>> 0); this.mem.write(old + 4, 4, dc.y >>> 0); }
        Object.assign(dc, { x, y });
        return 1;
    }),
    LineTo: onDc('LineTo', 'pii', 'd', function (ui, dc, [h, x, y]) {
        const p = pen(ui, dc);
        if (p.color !== null) dc.surface.line(dc.ox + dc.x, dc.oy + dc.y, dc.ox + x, dc.oy + y, p.color, p.width);
        this.note('LineTo', [hexs(h), x, y], 1);
        Object.assign(dc, { x, y });
        return 1;
    }),
    Rectangle: onDc('Rectangle', 'piiii', 'd', function (ui, dc, [h, l, t, r, b]) {
        const p = pen(ui, dc);
        const fill = ui.brushColor(dc.brush);
        if (fill !== null) dc.surface.fill(dc.ox + l, dc.oy + t, r - l, b - t, fill);
        if (p.color !== null) dc.surface.frame(dc.ox + l, dc.oy + t, r - l, b - t, p.color, p.width);
        return this.note('Rectangle', [hexs(h), l, t, r, b], 1);
    }),
    Ellipse: onDc('Ellipse', 'piiii', 'd', function (ui, dc, [h, l, t, r, b]) {
        const p = pen(ui, dc);
        dc.surface.ellipse(dc.ox + l, dc.oy + t, r - l, b - t, { fill: ui.brushColor(dc.brush), border: p.color, thick: p.width });
        return this.note('Ellipse', [hexs(h), l, t, r, b], 1);
    }),
    Polygon: onDc('Polygon', 'ppi', 'd', function (ui, dc, [h, at, n]) {
        const points = Array.from({ length: Math.max(0, n) }, (_, k) => [dc.ox + (this.mem.read(at + 8 * k, 4) | 0), dc.oy + (this.mem.read(at + 8 * k + 4, 4) | 0)]);
        dc.surface.polygon(points, { fill: ui.brushColor(dc.brush), border: pen(ui, dc).color });
        return this.note('Polygon', [hexs(h), hexs(at), n], 1);
    }),
    SetPixel: onDc('SetPixel', 'piid', 'd', (ui, dc, [, x, y, c]) => { dc.surface.version++; dc.surface.dot(dc.ox + x, dc.oy + y, fromRef(c)); return c; }),
    GetPixel: onDc('GetPixel', 'pii', 'd', (ui, dc, [, x, y]) => { const c = dc.surface.get(dc.ox + x, dc.oy + y); return c === null ? 0xffffffff : toRef(c); }),
};
