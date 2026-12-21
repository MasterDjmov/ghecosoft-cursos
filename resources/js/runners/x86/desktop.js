// El escritorio de mentira (D139, fase 6): las ventanas, el reloj y lo que hace la persona (clics, teclas, cerrar). Lo
// comparten el Windows (user32.js), el servidor X del Linux (xlib.js) y SDL2 (sdl2.js).
//
// El reloj es propio: en una comprobación, cuando el programa se queda esperando, se adelanta hasta lo próximo que tiene
// que pasar (un temporizador, el clic que sigue) sin esperar de verdad. En el tablero (`paced`) va con el reloj de la PC:
// el programa queda en espera ('window') y la sesión lo despierta (session.js).
//
// Lo que hace la persona puede venir escrito en la Entrada, un renglón por cosa:
//   clic 120 64 · clic Saludar (el control o la ventana con ese texto) · clic derecho 120 64 · escribir Nova · tecla Enter
//   mantener derecha 500 (apretada 500 ms; dos a la vez: «mantener derecha+abajo 500») · esperar 500 · tamaño 640 300 · cerrar

import { Block } from './calls.js';

const GAP = 100; // entre una cosa y la que sigue (ms del reloj de mentira)

export const KEYS = {
    enter: 13, escape: 27, esc: 27, espacio: 32, tab: 9, borrar: 8, suprimir: 46, izquierda: 37, arriba: 38, derecha: 39, abajo: 40,
    inicio: 36, fin: 35, f1: 112, f2: 113, f3: 114, f4: 115, f5: 116,
};

const vkOf = (name) => { const k = name.toLowerCase(); return KEYS[k] ?? (/^[a-z0-9]$/.test(k) ? k.toUpperCase().charCodeAt(0) : null); };

/** Una tecla mantenida: se aprieta, a los 500 ms empieza a repetirse sola (como en la compu, cada 33) y al final se suelta. */
function holding({ vks, ms }) {
    const out = vks.map((vk, k) => ({ type: 'key', vk, hold: true, after: k ? 0 : GAP }));
    let t = 0;
    for (let at = 500; at < ms; at += 33) { out.push({ type: 'key', vk: vks.at(-1), hold: true, after: at - t }); t = at; }
    return [...out, ...vks.map((vk, k) => ({ type: 'up', vk, after: k ? 0 : ms - t }))];
}

/** «clic 120 64» → { type: 'click', x, y }. null si no se entiende. */
export function parseEvent(line) {
    const t = line.trim();
    let m;
    if ((m = /^(?:clic|click)( derecho)?\s+(-?\d+)[\s,]+(-?\d+)$/i.exec(t))) return { type: 'click', right: !!m[1], x: Number(m[2]), y: Number(m[3]) };
    if ((m = /^(?:clic|click)(?:\s+en)?\s+(.+)$/i.exec(t))) return { type: 'click', text: m[1] };
    if ((m = /^escribir\s(.+)$/i.exec(t))) return { type: 'type', text: m[1] };
    if ((m = /^tecla\s+(.+)$/i.exec(t))) {
        const vk = vkOf(m[1]);
        return vk === null ? null : { type: 'key', vk };
    }
    if ((m = /^mantener\s+(\S+)\s+(\d+)$/i.exec(t))) {
        const vks = m[1].split('+').map(vkOf);
        return vks.includes(null) ? null : { type: 'hold', vks, ms: Number(m[2]) };
    }
    if ((m = /^esperar\s+(\d+)$/i.exec(t))) return { type: 'wait', ms: Number(m[1]) };
    if ((m = /^tama[ñn]o\s+(\d+)[\s,x]+(\d+)$/i.exec(t))) return { type: 'size', width: Number(m[1]), height: Number(m[2]) };
    if (/^cerrar$/i.test(t)) return { type: 'close' };
    return null;
}

/** El escritorio de un programa con ventanas (o null): el de SDL2, el de Windows o el del servidor X. */
export const desktopOf = (proc) => (proc.os === 'pc' || proc.os === 'uefi' ? proc.desktop : null) ?? proc.sdl?.desktop ?? proc.ui?.desktop ?? proc.x11?.desktop ?? null;

export class Desktop {
    /** @param proc  el proceso; @param handler  quien convierte lo que hace la persona en mensajes o eventos: act(event) */
    constructor(proc, handler) {
        this.proc = proc;
        this.handler = handler;
        this.clock = 0;
        this.windows = new Map();
        this.order = []; // de abajo hacia arriba
        this.script = null;
        this.next = null; // cuándo toca lo que sigue del guion
        this.paced = proc.paced ?? false;
        this.deadline = null;
        this.quiet = 0; // desde cuándo la persona no hace nada más
        this.closings = 0;
        this.until = null; // hasta cuándo duerme (para la sesión del tablero)
    }

    /** El guion: los renglones de la Entrada. */
    readScript() {
        const text = new TextDecoder().decode(this.proc.stdin.subarray(this.proc.inPos));
        this.script = text.split(/\r?\n/).filter((l) => l.trim()).map(parseEvent).filter(Boolean);
        // «escribir Nova» son varias teclas.
        this.script = this.script.flatMap((e) => (e.type === 'type' ? [...e.text].map((ch) => ({ type: 'char', ch })) : e.type === 'hold' ? holding(e) : [e]));
        if (this.script.length) this.proc.inPos = this.proc.stdin.length;
        this.next = this.script.length ? this.clock + this.delay(this.script[0]) : null;
    }

    delay(e) {
        if (e.after !== undefined) return e.after;
        return e.type === 'wait' ? e.ms : e.type === 'char' ? 30 : GAP;
    }

    /** Cuándo hace algo la persona (null: nada más). */
    due() {
        if (this.script === null) this.readScript();
        return this.next;
    }

    /** Si ya es la hora, la persona hace lo suyo. */
    play() {
        while (this.due() !== null && this.next <= this.clock) {
            const e = this.script.shift();
            this.next = this.script.length ? this.clock + this.delay(this.script[0]) : null;
            this.quiet = this.clock;
            if (e.type !== 'wait') this.handler.act(e);
        }
    }

    /**
     * No hay nada en la cola: el programa espera hasta `limit` (ms del reloj; null = hasta que pase algo).
     * @returns {boolean} false si se cumplió el plazo
     */
    sleep(limit = null) {
        const due = this.due();
        const until = due === null ? limit : limit === null ? due : Math.min(due, limit);
        // En una comprobación, cuando ya no queda nada por pasar (o pasaron seis segundos), la persona cierra la ventana.
        if (!this.paced && due === null && this.visible().length && (until === null || this.clock - this.quiet > 6_000)) {
            this.quiet = this.clock;
            if (++this.closings > 3) throw new Block('window'); // pidió cerrarla tres veces y sigue ahí
            this.handler.act({ type: 'close' });
            return true;
        }
        if (until !== null && until <= this.clock) return due !== null && due <= this.clock;
        if (this.paced || until === null) {
            this.until = until;
            throw new Block('window');
        }
        this.clock = until;
        return due !== null && due <= this.clock;
    }

    /** Un juego no se duerme esperando un mensaje: si la persona ya no hace nada, a los seis segundos cierra la ventana. */
    tire() {
        if (this.paced || this.due() !== null || !this.visible().length || this.clock - this.quiet <= 6_000) return;
        this.quiet = this.clock;
        if (++this.closings > 3) throw new Block('window');
        this.handler.act({ type: 'close' });
    }

    /** Dormir un rato fijo (Sleep): en una comprobación, el reloj salta; en el tablero, pasa de verdad. */
    pause(ms) {
        this.deadline ??= this.clock + ms;
        if (this.clock < this.deadline && this.paced) {
            this.until = this.deadline;
            throw new Block('window');
        }
        this.clock = Math.max(this.clock, this.deadline);
        this.deadline = null;
    }

    /** El tablero: pasó el tiempo de verdad. */
    advance(ms) {
        this.clock += ms;
    }

    /** La persona, desde el tablero (o la prueba). */
    act(event) {
        if (this.script === null) this.readScript();
        this.handler.act(event);
    }

    add(win) {
        this.windows.set(win.id, win);
        if (!win.parent) this.order.push(win);
    }

    remove(win) {
        if (!win.parent && win.surface && win.visible) this.last = win; // cómo quedó lo último que se vio (para comprobar un punto)
        this.windows.delete(win.id);
        this.order = this.order.filter((w) => w !== win);
    }

    raise(win) {
        if (this.order.at(-1) === win || !this.order.includes(win)) return;
        this.order = [...this.order.filter((w) => w !== win), win];
    }

    /** Las ventanas que se ven, para el tablero: cada una con sus puntos. */
    visible() {
        return this.order.filter((w) => w.visible);
    }
}
