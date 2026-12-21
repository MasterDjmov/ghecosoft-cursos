// Las 256 letras de la pantalla de la PC (CP437, la página de códigos de la placa de video de IBM), en 640×400: 80×25
// casilleros de 8×16. Las letras comunes salen de font.js; los marcos, los bloques y las figuritas se dibujan acá.

import { FONT_HEIGHT, FONT_WIDTH, GLYPHS } from './font.js';

export const CP437 = ' ☺☻♥♦♣♠•◘○◙♂♀♪♫☼►◄↕‼¶§▬↨↑↓→←∟↔▲▼'
    + Array.from({ length: 95 }, (_, k) => String.fromCharCode(32 + k)).join('') + '⌂'
    + 'ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜ¢£¥₧ƒáíóúñÑªº¿⌐¬½¼¡«»░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙·√ⁿ²■ ';

/** Los dieciséis colores del modo texto. */
export const PALETTE = [0x000000, 0x0000aa, 0x00aa00, 0x00aaaa, 0xaa0000, 0xaa00aa, 0xaa5500, 0xaaaaaa, 0x555555, 0x5555ff, 0x55ff55, 0x55ffff, 0xff5555, 0xff55ff, 0xffff55, 0xffffff];

// Las figuritas de abajo del 32, a mano: ocho renglones de ocho puntos, que se dibujan al doble de alto.
const SMALL = {
    '☺': '7e81a581bd99817e', '☻': '7effdbffc3e7ff7e', '♥': '6cfefefe7c381000', '♦': '10387cfe7c381000', '♣': '387c38fefed61038', '♠': '10387cfefe7c1038', '•': '0000183c3c180000',
    '○': '003c664242663c00', '♪': '0f0f090808687870', '☼': '995a3ce7e73c5a99', '►': '80e0f8fef8e08000', '◄': '020e3efe3e0e0200', '▬': '0000000000fefe00', '↑': '183c7e1818181800', '↓': '181818187e3c1800',
    '→': '00180cfe0c180000', '←': '003060fe60300000', '▲': '00183c7effff0000', '▼': '00ffff7e3c180000', '■': '00003c3c3c3c0000', '√': '0f0c0c0cec6c3c1c', '↕': '183c7e18187e3c18', '↔': '002466ff66240000',
};

// Los marcos: qué línea sale del centro hacia arriba, abajo, izquierda y derecha (1 simple, 2 doble).
const FRAMES = {
    '│': '1100', '┤': '1110', '╡': '1120', '╢': '2210', '╖': '0210', '╕': '0120', '╣': '2220', '║': '2200', '╗': '0220', '╝': '2020', '╜': '2010', '╛': '1020', '┐': '0110', '└': '1001', '┴': '1011', '┬': '0111',
    '├': '1101', '─': '0011', '┼': '1111', '╞': '1102', '╟': '2201', '╚': '2002', '╔': '0202', '╩': '2022', '╦': '0222', '╠': '2202', '═': '0022', '╬': '2222', '╧': '1022', '╨': '2011', '╤': '0122', '╥': '0211',
    '╙': '2001', '╘': '1002', '╒': '0102', '╓': '0201', '╫': '2211', '╪': '1122', '┘': '1010', '┌': '0101',
};
const BLOCKS = { '█': [0, 0, 8, 16], '▄': [0, 8, 8, 8], '▌': [0, 0, 4, 16], '▐': [4, 0, 4, 16], '▀': [0, 0, 8, 8] };
const SHADES = { '░': (x, y) => (x + 2 * y) % 4 === 0, '▒': (x, y) => (x + y) % 2 === 0, '▓': (x, y) => (x + 2 * y) % 4 !== 0 };

const cache = new Map();

/** Los dieciséis renglones de una letra: en cada byte, el bit 7 es el punto de la izquierda. */
export function glyph(code) {
    let rows = cache.get(code);
    if (rows) return rows;
    rows = new Uint8Array(16);
    const ch = CP437[code];
    const dot = (x, y) => { rows[y] |= 0x80 >> x; };
    const box = (x, y, w, h) => { for (let r = y; r < y + h; r++) for (let c = x; c < x + w; c++) dot(c, r); };
    if (SMALL[ch]) for (let y = 0; y < 16; y++) rows[y] = parseInt(SMALL[ch].substr((y >> 1) * 2, 2), 16);
    else if (BLOCKS[ch]) box(...BLOCKS[ch]);
    else if (SHADES[ch]) { for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) if (SHADES[ch](x, y)) dot(x, y); }
    else if (FRAMES[ch]) {
        const [up, down, left, right] = [...FRAMES[ch]].map(Number);
        const cols = (n) => (n === 2 ? [2, 5] : [3, 4]);
        const lines = (n) => (n === 2 ? [6, 9] : [7, 8]);
        for (const x of cols(up)) if (up) box(x, 0, 1, 9);
        for (const x of cols(down)) if (down) box(x, 7, 1, 9);
        for (const y of lines(left)) if (left) box(0, y, 5, 1);
        for (const y of lines(right)) if (right) box(3, y, 5, 1);
    } else {
        const latin = ch.charCodeAt(0);
        const at = (latin - 32) * FONT_HEIGHT * 2;
        if (latin >= 32 && latin < 256) for (let r = 0; r < FONT_HEIGHT; r++) rows[r + 1] = parseInt(GLYPHS.substr(at + 2 * r, 2), 16) << (8 - FONT_WIDTH);
    }
    cache.set(code, rows);
    return rows;
}
