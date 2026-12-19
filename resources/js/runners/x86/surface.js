// La hoja de una ventana de mentira (D139, fase 6): los puntos, en memoria, y las figuras que dibujan GDI y Xlib. Todo se
// hace acá, sin el <canvas>: así se puede comprobar el color de un punto también fuera del navegador.

import { FONT_ASCENT, FONT_HEIGHT, FONT_WIDTH, GLYPHS } from './font.js';

/** Los colores, como se escriben: 0xRRGGBB. */
export class Surface {
    constructor(width, height, color = 0xffffff) {
        this.width = Math.max(1, Math.min(4096, width));
        this.height = Math.max(1, Math.min(4096, height));
        this.px = new Uint32Array(this.width * this.height).fill(color);
        this.version = 0;
    }

    resize(width, height, color) {
        const next = new Surface(width, height, color);
        for (let y = 0; y < Math.min(this.height, next.height); y++) {
            next.px.set(this.px.subarray(y * this.width, y * this.width + Math.min(this.width, next.width)), y * next.width);
        }
        Object.assign(this, { width: next.width, height: next.height, px: next.px, version: this.version + 1 });
    }

    get(x, y) {
        return x >= 0 && y >= 0 && x < this.width && y < this.height ? this.px[y * this.width + x] : null;
    }

    dot(x, y, color) {
        if (x >= 0 && y >= 0 && x < this.width && y < this.height) this.px[y * this.width + x] = color;
    }

    /** El rectángulo de (x, y), de w por h puntos. */
    fill(x, y, w, h, color) {
        this.version++;
        const x0 = Math.max(0, x);
        const x1 = Math.min(this.width, x + w);
        if (x1 <= x0) return;
        for (let r = Math.max(0, y); r < Math.min(this.height, y + h); r++) this.px.fill(color, r * this.width + x0, r * this.width + x1);
    }

    frame(x, y, w, h, color, thick = 1) {
        this.fill(x, y, w, thick, color);
        this.fill(x, y + h - thick, w, thick, color);
        this.fill(x, y, thick, h, color);
        this.fill(x + w - thick, y, thick, h, color);
    }

    /** Una línea recta, con los dos extremos (Bresenham). */
    line(x0, y0, x1, y1, color, thick = 1) {
        this.version++;
        const dx = Math.abs(x1 - x0);
        const dy = -Math.abs(y1 - y0);
        const sx = x0 < x1 ? 1 : -1;
        const sy = y0 < y1 ? 1 : -1;
        let err = dx + dy;
        const half = Math.floor(thick / 2);
        for (let n = 0; n < 20_000; n++) {
            if (thick === 1) this.dot(x0, y0, color);
            else for (let a = 0; a < thick; a++) for (let b = 0; b < thick; b++) this.dot(x0 - half + a, y0 - half + b, color);
            if (x0 === x1 && y0 === y1) break;
            const e2 = 2 * err;
            if (e2 >= dy) { err += dy; x0 += sx; }
            if (e2 <= dx) { err += dx; y0 += sy; }
        }
    }

    /**
     * Una elipse adentro de un rectángulo. `fill` y `border`: su color, o null si no lleva.
     * `from` y `sweep`, en grados (0 = la hora 3, en contra del reloj): un arco (Xlib).
     */
    ellipse(x, y, w, h, { fill = null, border = null, thick = 1, from = 0, sweep = 360 } = {}) {
        this.version++;
        const cx = x + w / 2;
        const cy = y + h / 2;
        const inside = (px, py, cut) => {
            const a = (px + 0.5 - cx) / (w / 2 - cut);
            const b = (py + 0.5 - cy) / (h / 2 - cut);
            return w / 2 > cut && h / 2 > cut && a * a + b * b <= 1;
        };
        const whole = Math.abs(sweep) >= 360;
        const start = sweep < 0 ? from + sweep : from;
        const inArc = (px, py) => {
            if (whole) return true;
            let angle = (Math.atan2(-(py + 0.5 - cy) / h, (px + 0.5 - cx) / w) * 180) / Math.PI - start;
            angle = ((angle % 360) + 360) % 360;
            return angle <= Math.abs(sweep);
        };
        for (let py = Math.max(0, y); py < Math.min(this.height, y + h); py++) {
            for (let px = Math.max(0, x); px < Math.min(this.width, x + w); px++) {
                if (!inside(px, py, 0) || !inArc(px, py)) continue;
                const edge = border !== null && !inside(px, py, thick);
                if (edge) this.dot(px, py, border);
                else if (fill !== null) this.dot(px, py, fill);
            }
        }
    }

    polygon(points, { fill = null, border = null } = {}) {
        this.version++;
        if (fill !== null && points.length > 2) {
            const ys = points.map((p) => p[1]);
            for (let y = Math.max(0, Math.min(...ys)); y <= Math.min(this.height - 1, Math.max(...ys)); y++) {
                const cuts = [];
                points.forEach(([x0, y0], k) => {
                    const [x1, y1] = points[(k + 1) % points.length];
                    if (y0 <= y !== y1 <= y) cuts.push(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0));
                });
                cuts.sort((a, b) => a - b);
                for (let k = 0; k + 1 < cuts.length; k += 2) this.fill(Math.round(cuts[k]), y, Math.round(cuts[k + 1]) - Math.round(cuts[k]), 1, fill);
            }
        }
        if (border !== null) points.forEach(([x0, y0], k) => { const [x1, y1] = points[(k + 1) % points.length]; this.line(x0, y0, x1, y1, border); });
    }

    /** Un texto (bytes Latin-1), con su esquina de arriba a la izquierda en (x, y). */
    text(x, y, bytes, color, background = null) {
        this.version++;
        if (background !== null) this.fill(x, y, bytes.length * FONT_WIDTH, FONT_HEIGHT, background);
        for (const b of bytes) {
            const at = (b - 32) * FONT_HEIGHT * 2;
            if (at >= 0) {
                for (let r = 0; r < FONT_HEIGHT; r++) {
                    const row = parseInt(GLYPHS.substr(at + 2 * r, 2), 16);
                    for (let c = 0; row && c < FONT_WIDTH; c++) if (row & (1 << (FONT_WIDTH - 1 - c))) this.dot(x + c, y + r, color);
                }
            }
            x += FONT_WIDTH;
        }
    }

    /** Copia otra hoja encima (un control sobre su ventana). */
    blit(other, x, y) {
        this.version++;
        for (let r = 0; r < other.height; r++) for (let c = 0; c < other.width; c++) this.dot(x + c, y + r, other.px[r * other.width + c]);
    }
}

export const textWidth = (n) => n * FONT_WIDTH;
export { FONT_ASCENT, FONT_HEIGHT, FONT_WIDTH };
