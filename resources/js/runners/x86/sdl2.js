// El SDL2 de mentira (D139, fase 7): la biblioteca de los juegos, la misma en Linux (-lSDL2) y en Windows (SDL2.DLL). La
// ventana, el renderer con su hoja escondida (nada se ve hasta SDL_RenderPresent), la cola de eventos y el teclado.
// Los mensajes de SDL_GetError y los lugares de cada dato en SDL_Event son los de SDL 2.30.
//
// El reloj: en una comprobación, mostrar un cuadro cuesta 0,6 ms y mirar la cola, casi nada; con SDL_Delay(16) salen unos
// 60 cuadros por segundo, como en la compu. En el tablero, va con el reloj de la PC.

import { Block } from './calls.js';
import { Desktop } from './desktop.js';
import { Surface } from './surface.js';

const hexs = (v) => `0x${v.toString(16)}`;
const SHOW_COST = 0.6;
const POLL_COST = 0.005;
const FRAME = 1000 / 60;

export const SDL = { QUIT: 0x100, WINDOWEVENT: 0x200, KEYDOWN: 0x300, KEYUP: 0x301, TEXTINPUT: 0x303, MOUSEMOTION: 0x400, MOUSEDOWN: 0x401, MOUSEUP: 0x402 };
const EVENT_NAME = { 0x100: 'SDL_QUIT', 0x200: 'SDL_WINDOWEVENT', 0x300: 'SDL_KEYDOWN', 0x301: 'SDL_KEYUP', 0x303: 'SDL_TEXTINPUT', 0x400: 'SDL_MOUSEMOTION', 0x401: 'SDL_MOUSEBUTTONDOWN', 0x402: 'SDL_MOUSEBUTTONUP' };

// La tecla física (scancode, su lugar en el teclado) de cada tecla de Windows (vk), que es como las anota el escritorio.
const SCAN = { 13: 40, 27: 41, 8: 42, 9: 43, 32: 44, 112: 58, 113: 59, 114: 60, 115: 61, 116: 62, 36: 74, 46: 76, 35: 77, 39: 79, 37: 80, 40: 81, 38: 82 };
const PUNCT = { '-': 45, '=': 46, '[': 47, ']': 48, ';': 51, "'": 52, ',': 54, '.': 55, '/': 56 };
const scanOfChar = (ch) => {
    const c = ch.toLowerCase();
    if (c >= 'a' && c <= 'z') return c.charCodeAt(0) - 97 + 4;
    if (c >= '1' && c <= '9') return c.charCodeAt(0) - 49 + 30;
    return { 0: 39, ' ': 44, ...PUNCT }[c] ?? 0;
};
/** El código de la tecla (sym): la letra, o el scancode con el bit 30 prendido si no da ninguna. */
const symOf = (scan) => {
    if (scan >= 4 && scan <= 29) return scan + 93;
    if (scan >= 30 && scan <= 38) return scan + 19;
    return { 39: 48, 40: 13, 41: 27, 42: 8, 43: 9, 44: 32, 76: 127, ...Object.fromEntries(Object.entries(PUNCT).map(([c, s]) => [s, c.charCodeAt(0)])) }[scan] ?? scan + 0x40000000;
};

class Sdl2 {
    constructor(proc) {
        this.proc = proc;
        this.desktop = new Desktop(proc, this);
        this.keys = proc.alloc(512); // el arreglo de SDL_GetKeyboardState: siempre el mismo
        this.held = new Set();
        this.queue = [];
        this.raw = []; // lo que hizo la persona y SDL todavía no miró: recién lo ve al vaciar la cola
        this.renderers = new Map();
        this.windows = new Map();
        this.serial = 0;
        this.error = 0;
        this.message = '';
        this.mouse = { x: 0, y: 0, buttons: 0 };
        this.frames = 0;
        this.pumped = 0;
        this.start = 0;
    }

    /** Un error: el mensaje queda para SDL_GetError. */
    fail(name, args, message, ret = -1) {
        this.message = message;
        this.proc.note(name, args, `${ret} (${message})`);
        return ret;
    }

    push(type, fields, win = this.current()) {
        const b = new Uint8Array(56);
        const dv = new DataView(b.buffer);
        dv.setUint32(0, type, true);
        dv.setUint32(4, this.ticks(), true);
        dv.setUint32(8, type === SDL.QUIT ? 0 : win?.number ?? 0, true);
        for (const [at, [size, v]] of Object.entries(fields)) {
            if (size === 1) dv.setUint8(Number(at), v);
            else dv.setInt32(Number(at), v, true);
        }
        this.queue.push(b);
    }

    current() {
        return this.desktop.order.at(-1);
    }

    ticks() {
        return Math.max(0, Math.floor(this.desktop.clock - this.start));
    }

    /** En una comprobación, el tiempo pasa con lo que se hace. */
    spend(ms) {
        if (!this.desktop.paced) this.desktop.clock += ms;
    }

    act(e) {
        this.raw.push(e);
    }

    key(scan, down, repeat = 0) {
        if (!scan) return;
        if (down) this.held.add(scan);
        else if (!this.held.delete(scan)) return;
        this.proc.mem.write(this.keys + scan, 1, down ? 1 : 0);
        this.push(down ? SDL.KEYDOWN : SDL.KEYUP, { 12: [1, down ? 1 : 0], 13: [1, repeat], 16: [4, scan], 20: [4, symOf(scan) | 0] });
    }

    handle(e) {
        const win = (e.window && this.windows.get(e.window)) || this.current();
        if (!win) return;
        const typed = (ch) => { const code = ch.charCodeAt(0); if (code >= 32 && code < 127) this.push(SDL.TEXTINPUT, { 12: [1, code] }, win); };
        switch (e.type) {
            case 'close':
                this.push(SDL.WINDOWEVENT, { 12: [1, 14] }, win);
                if (this.desktop.order.length === 1) this.push(SDL.QUIT, {});
                return;
            case 'key': case 'char': {
                const scan = e.type === 'char' ? scanOfChar(e.ch) : SCAN[e.vk] ?? scanOfChar(String.fromCharCode(e.vk));
                this.key(scan, true, this.held.has(scan) ? 1 : 0);
                const ch = e.type === 'char' ? e.ch : e.vk === 32 || (e.vk >= 48 && e.vk <= 90) ? String.fromCharCode(e.vk).toLowerCase() : null;
                if (ch) typed(ch);
                if (!e.hold) this.key(scan, false);
                return;
            }
            case 'up': {
                if (e.vk === undefined && e.ch === undefined) return [...this.held].forEach((s) => this.key(s, false)); // la ventana perdió el foco
                return this.key(e.ch !== undefined ? scanOfChar(e.ch) : SCAN[e.vk] ?? scanOfChar(String.fromCharCode(e.vk)), false);
            }
            case 'size':
                if (!(win.flags & 0x20)) return; // sin SDL_WINDOW_RESIZABLE no se puede agrandar
                win.surface.resize(e.width, e.height, 0);
                win.renderer?.back.resize(e.width, e.height, 0);
                this.push(SDL.WINDOWEVENT, { 12: [1, 5], 16: [4, e.width], 20: [4, e.height] }, win);
                return;
            case 'move': {
                const { x, y } = this.mouse;
                if (x === e.x && y === e.y) return;
                Object.assign(this.mouse, { x: e.x, y: e.y });
                return this.push(SDL.MOUSEMOTION, { 16: [4, this.mouse.buttons], 20: [4, e.x], 24: [4, e.y], 28: [4, e.x - x], 32: [4, e.y - y] }, win);
            }
            case 'click': {
                if (e.x === undefined) return; // acá no hay controles con texto
                this.handle({ type: 'move', x: e.x, y: e.y, window: win.id });
                const button = { 16: [1, e.right ? 3 : 1], 18: [1, 1], 20: [4, e.x], 24: [4, e.y] };
                this.push(SDL.MOUSEDOWN, { ...button, 17: [1, 1] }, win);
                return this.push(SDL.MOUSEUP, { ...button, 17: [1, 0] }, win);
            }
        }
    }

    /** SDL mira qué hizo la persona. Recién acá cambia el teclado. */
    pump() {
        this.pumped = this.desktop.clock;
        this.desktop.play();
        this.desktop.tire();
        for (const e of this.raw.splice(0)) this.handle(e);
    }

    /** ¿Hace mucho que no se mira la cola? En una comprobación, ahí queda: la ventana «no responde». */
    watch() {
        if (this.desktop.paced || !this.desktop.visible().length) return;
        if (this.desktop.clock - this.pumped > 20_000) { this.deaf = true; throw new Block('window'); }
    }

    destroyWindow(win) {
        if (win.renderer) this.renderers.delete(win.renderer.id);
        this.windows.delete(win.id);
        this.desktop.remove(win);
    }
}

const sdlOf = (proc) => (proc.sdl ??= new Sdl2(proc));
// En 32 bits, SDL2.dll usa cdecl: los datos los saca el que llama.
const fn = (s, r, f) => ({ s, r, cdecl: true, f(args) { return f.call(this, sdlOf(this), args); } });
const onWindow = (name, s, bad, f) => fn(`p${s}`, bad === 0 ? 'p' : 'i', function (sdl, [w, ...rest]) {
    const win = sdl.windows.get(w);
    if (!win) return sdl.fail(name, [hexs(w)], w ? 'Invalid window' : "Parameter 'window' is invalid", bad);
    return f.call(this, sdl, win, rest);
});
const onRenderer = (name, s, f) => fn(`p${s}`, 'i', function (sdl, [r, ...rest]) {
    const ren = sdl.renderers.get(r);
    if (!ren) return sdl.fail(name, [hexs(r), '…'], "Parameter 'renderer' is invalid");
    return f.call(this, sdl, ren, rest) ?? 0;
});
const readRect = (proc, p) => [0, 4, 8, 12].map((d) => proc.mem.read(p + d, 4) | 0);
const cstr = (proc, p) => (p ? proc.mem.cstring(p) : '');

export const SDL2 = {
    SDL_SetMainReady: fn('', 'i', function (sdl) { sdl.ready = true; this.note('SDL_SetMainReady', [], ''); return 0; }),
    SDL_Init: fn('u', 'i', function (sdl, [flags]) {
        if (this.os === 'windows' && !sdl.ready) return sdl.fail('SDL_Init', [hexs(flags)], "Application didn't initialize properly, did you include SDL_main.h in the file containing your main() function?");
        if (!sdl.on) sdl.start = sdl.desktop.clock;
        sdl.on = true;
        return this.note('SDL_Init', [flags === 0x20 ? 'SDL_INIT_VIDEO' : hexs(flags)], 0);
    }),
    SDL_Quit: fn('', 'i', function (sdl) {
        for (const w of [...sdl.windows.values()]) sdl.destroyWindow(w);
        sdl.queue = [];
        sdl.on = false;
        this.note('SDL_Quit', [], '');
        return 0;
    }),
    SDL_GetError: fn('', 'p', function (sdl) {
        if (!sdl.error) sdl.error = this.alloc(1024);
        this.mem.load(sdl.error, [...new TextEncoder().encode(sdl.message), 0]);
        this.note('SDL_GetError', [], JSON.stringify(sdl.message));
        return sdl.error;
    }),
    SDL_ClearError: fn('', 'i', (sdl) => { sdl.message = ''; return 0; }),
    SDL_CreateWindow: fn('piiiiu', 'p', function (sdl, [title, x, y, w, h, flags]) {
        if (this.os === 'windows' && !sdl.ready) return sdl.fail('SDL_CreateWindow', ['…'], "Application didn't initialize properly, did you include SDL_main.h in the file containing your main() function?", 0);
        sdl.on = true; // SDL_CreateWindow arranca el video solo, si nadie lo arrancó
        const place = (v, full, size) => ((v & 0xffff0000) === 0x2fff0000 || (v & 0xffff0000) === 0x1fff0000 ? (full - size) >> 1 : v);
        const [ww, hh] = [Math.max(1, w), Math.max(1, h)]; // con 0 o menos, SDL la hace de 1 punto
        if (ww > 16384 || hh > 16384) return sdl.fail('SDL_CreateWindow', [JSON.stringify(cstr(this, title)), x, y, w, h], 'Window is too large.', 0);
        const win = { id: this.alloc(64), number: ++sdl.serial, title: cstr(this, title), flags, x: place(x, 1920, ww), y: place(y, 1080, hh), visible: !(flags & 8), surface: new Surface(ww, hh, 0) };
        sdl.windows.set(win.id, win);
        sdl.desktop.add(win);
        if (win.visible) for (const e of [1, 12, 3]) sdl.push(SDL.WINDOWEVENT, { 12: [1, e] }, win); // se mostró, tiene el foco, hay que dibujarla
        this.note('SDL_CreateWindow', [JSON.stringify(win.title), x === 0x2fff0000 ? 'CENTRADA' : x, y === 0x2fff0000 ? 'CENTRADA' : y, w, h, hexs(flags)], hexs(win.id));
        return win.id;
    }),
    SDL_DestroyWindow: onWindow('SDL_DestroyWindow', '', -1, function (sdl, win) { sdl.destroyWindow(win); this.note('SDL_DestroyWindow', [hexs(win.id)], ''); return 0; }),
    SDL_ShowWindow: onWindow('SDL_ShowWindow', '', -1, (sdl, win) => { win.visible = true; return 0; }),
    SDL_HideWindow: onWindow('SDL_HideWindow', '', -1, (sdl, win) => { win.visible = false; return 0; }),
    SDL_SetWindowTitle: onWindow('SDL_SetWindowTitle', 'p', -1, function (sdl, win, [p]) { win.title = cstr(this, p); this.note('SDL_SetWindowTitle', [hexs(win.id), JSON.stringify(win.title)], ''); return 0; }),
    SDL_GetWindowTitle: onWindow('SDL_GetWindowTitle', '', 0, function (sdl, win) {
        const bytes = [...new TextEncoder().encode(win.title), 0];
        const at = this.alloc(bytes.length);
        this.mem.load(at, bytes);
        this.note('SDL_GetWindowTitle', [hexs(win.id)], JSON.stringify(win.title));
        return at;
    }),
    SDL_GetWindowSize: onWindow('SDL_GetWindowSize', 'pp', -1, function (sdl, win, [w, h]) {
        if (w) this.mem.write(w, 4, win.surface.width);
        if (h) this.mem.write(h, 4, win.surface.height);
        this.note('SDL_GetWindowSize', [hexs(win.id)], `${win.surface.width} x ${win.surface.height}`);
        return 0;
    }),
    SDL_CreateRenderer: onWindow('SDL_CreateRenderer', 'iu', 0, function (sdl, win, [index, flags]) {
        const shown = [hexs(win.id), index, hexs(flags)];
        if (win.renderer) return sdl.fail('SDL_CreateRenderer', shown, 'Renderer already associated with window', 0);
        const ren = { id: this.alloc(64), win, back: new Surface(win.surface.width, win.surface.height, 0), color: 0, sync: !!(flags & 4) };
        win.renderer = ren;
        sdl.renderers.set(ren.id, ren);
        this.note('SDL_CreateRenderer', shown, hexs(ren.id));
        return ren.id;
    }),
    SDL_DestroyRenderer: onRenderer('SDL_DestroyRenderer', '', function (sdl, ren) { sdl.renderers.delete(ren.id); ren.win.renderer = null; this.note('SDL_DestroyRenderer', [hexs(ren.id)], ''); }),
    SDL_SetRenderDrawColor: onRenderer('SDL_SetRenderDrawColor', 'uuuu', function (sdl, ren, rgba) {
        const [r, g, b, a] = rgba.map((v) => v & 255); // cada color es un byte: lo de arriba no cuenta
        ren.color = (r << 16) | (g << 8) | b;
        return this.note('SDL_SetRenderDrawColor', [hexs(ren.id), r, g, b, a], 0);
    }),
    SDL_RenderClear: onRenderer('SDL_RenderClear', '', function (sdl, ren) {
        ren.back.fill(0, 0, ren.back.width, ren.back.height, ren.color);
        return this.note('SDL_RenderClear', [hexs(ren.id)], 0);
    }),
    SDL_RenderFillRect: onRenderer('SDL_RenderFillRect', 'p', function (sdl, ren, [p]) {
        const r = p ? readRect(this, p) : [0, 0, ren.back.width, ren.back.height];
        ren.back.fill(...r, ren.color);
        return this.note('SDL_RenderFillRect', [hexs(ren.id), p ? `{${r.join(', ')}}` : 'NULL'], 0);
    }),
    SDL_RenderDrawRect: onRenderer('SDL_RenderDrawRect', 'p', function (sdl, ren, [p]) {
        const r = p ? readRect(this, p) : [0, 0, ren.back.width, ren.back.height];
        if (r[2] > 0 && r[3] > 0) ren.back.frame(...r, ren.color);
        return this.note('SDL_RenderDrawRect', [hexs(ren.id), p ? `{${r.join(', ')}}` : 'NULL'], 0);
    }),
    SDL_RenderDrawLine: onRenderer('SDL_RenderDrawLine', 'iiii', function (sdl, ren, [x0, y0, x1, y1]) {
        ren.back.line(x0, y0, x1, y1, ren.color);
        return this.note('SDL_RenderDrawLine', [hexs(ren.id), x0, y0, x1, y1], 0);
    }),
    SDL_RenderDrawPoint: onRenderer('SDL_RenderDrawPoint', 'ii', function (sdl, ren, [x, y]) {
        ren.back.dot(x, y, ren.color);
        return this.note('SDL_RenderDrawPoint', [hexs(ren.id), x, y], 0);
    }),
    SDL_RenderPresent: onRenderer('SDL_RenderPresent', '', function (sdl, ren) {
        const { surface } = ren.win;
        if (ren.sync) {
            // Con VSYNC espera a que la pantalla empiece otro cuadro.
            const d = sdl.desktop;
            ren.next ??= d.clock + FRAME;
            d.pause(Math.max(0, ren.next - d.clock));
            ren.next = Math.max(d.clock, ren.next + FRAME);
        } else sdl.spend(SHOW_COST);
        surface.px.set(ren.back.px);
        surface.version++;
        sdl.frames++;
        sdl.watch();
        this.note('SDL_RenderPresent', [hexs(ren.id)], `cuadro ${sdl.frames}`);
    }),
    SDL_PollEvent: fn('p', 'i', function (sdl, [p]) {
        if (!sdl.queue.length) sdl.pump();
        const e = sdl.queue[0];
        if (!e) { sdl.spend(POLL_COST); return this.note('SDL_PollEvent', [hexs(p)], '0 (la cola está vacía)') && 0; }
        if (!p) return 1;
        this.mem.load(p, sdl.queue.shift());
        const type = e[0] | (e[1] << 8);
        return this.note('SDL_PollEvent', [hexs(p)], `1 (${EVENT_NAME[type] ?? hexs(type)})`) && 1;
    }),
    SDL_WaitEvent: fn('p', 'i', function (sdl, [p]) {
        for (;;) {
            sdl.pump();
            if (sdl.queue.length) break;
            sdl.desktop.sleep(null);
        }
        if (p) this.mem.load(p, sdl.queue.shift());
        return this.note('SDL_WaitEvent', [hexs(p)], 1);
    }),
    SDL_PumpEvents: fn('', 'i', (sdl) => { sdl.pump(); sdl.spend(POLL_COST); return 0; }),
    SDL_GetKeyboardState: fn('p', 'p', function (sdl, [count]) {
        if (count) this.mem.write(count, 4, 512);
        this.note('SDL_GetKeyboardState', [count ? hexs(count) : 'NULL'], `${hexs(sdl.keys)}${sdl.held.size ? ` (apretadas: ${[...sdl.held].join(', ')})` : ''}`);
        return sdl.keys;
    }),
    SDL_GetMouseState: fn('pp', 'u', function (sdl, [x, y]) {
        if (x) this.mem.write(x, 4, sdl.mouse.x >>> 0);
        if (y) this.mem.write(y, 4, sdl.mouse.y >>> 0);
        return this.note('SDL_GetMouseState', [hexs(x), hexs(y)], sdl.mouse.buttons);
    }),
    SDL_Delay: fn('u', 'i', function (sdl, [ms]) {
        sdl.desktop.pause(ms);
        sdl.watch();
        this.note('SDL_Delay', [ms], '');
        return 0;
    }),
    SDL_GetTicks: fn('', 'u', function (sdl) { sdl.spend(POLL_COST); return this.note('SDL_GetTicks', [], sdl.ticks()); }),
    SDL_GetTicks64: fn('', 'p', function (sdl) { sdl.spend(POLL_COST); return this.note('SDL_GetTicks64', [], sdl.ticks()); }),
    SDL_HasIntersection: fn('pp', 'i', function (sdl, [a, b]) {
        if (!a || !b) return sdl.fail('SDL_HasIntersection', [hexs(a), hexs(b)], `Parameter '${a ? 'B' : 'A'}' is invalid`, 0);
        const [p, q] = [readRect(this, a), readRect(this, b)];
        const cross = (k) => Math.max(p[k], q[k]) < Math.min(p[k] + p[k + 2], q[k] + q[k + 2]);
        const yes = p[2] > 0 && p[3] > 0 && q[2] > 0 && q[3] > 0 && cross(0) && cross(1) ? 1 : 0;
        this.note('SDL_HasIntersection', [`{${p.join(', ')}}`, `{${q.join(', ')}}`], yes);
        return yes;
    }),
};
