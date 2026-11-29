// «Bajar para la compu» (D126, fase 6): un .zip con el juego, SDL3 y sus bibliotecas (el kit de
// scripts/build-sdl3-kit.sh, en /toolchains/sdl3-kit/) y un lanzador que lo compila y lo abre.
// Se arma acá, en el navegador: el código del alumno no pasa por el servidor. El kit se copia tal cual (sus archivos
// ya vienen comprimidos) y se le suman el juego, los archivos de la plataforma que usa y los lanzadores.
import jugarSh from '../../sdl3-kit/jugar.sh?raw';
import jugarBat from '../../sdl3-kit/Jugar.bat?raw';
import leeme from '../../sdl3-kit/LEEME.txt?raw';
import { loadAssets } from './sdl.js';

const CREDITS = {
    'DejaVuSans.ttf': 'La letra DejaVu Sans es de dejavu-fonts.github.io (licencia libre de Bitstream Vera y DejaVu).',
};

const CRC_TABLE = new Uint32Array(256).map((_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c;
});

function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
}

async function deflate(bytes) {
    if (typeof CompressionStream === 'undefined') return null;
    const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** Lee las entradas de un .zip (sin descomprimirlas): nombre, datos comprimidos y lo de su registro central. */
export function readZip(buffer) {
    const view = new DataView(buffer);
    let end = buffer.byteLength - 22;
    while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
    if (end < 0) throw new Error('El kit de SDL3 no es un .zip.');
    const count = view.getUint16(end + 10, true);
    let p = view.getUint32(end + 16, true);
    const decoder = new TextDecoder();
    const entries = [];
    for (let i = 0; i < count; i++) {
        const nameLength = view.getUint16(p + 28, true);
        const extraLength = view.getUint16(p + 30, true);
        const commentLength = view.getUint16(p + 32, true);
        const offset = view.getUint32(p + 42, true);
        const size = view.getUint32(p + 20, true);
        const dataStart = offset + 30 + view.getUint16(offset + 26, true) + view.getUint16(offset + 28, true);
        entries.push({
            name: decoder.decode(new Uint8Array(buffer, p + 46, nameLength)),
            madeBy: view.getUint16(p + 4, true), method: view.getUint16(p + 10, true),
            time: view.getUint16(p + 12, true), date: view.getUint16(p + 14, true),
            crc: view.getUint32(p + 16, true), size, rawSize: view.getUint32(p + 24, true),
            attributes: view.getUint32(p + 38, true), data: new Uint8Array(buffer, dataStart, size),
        });
        p += 46 + nameLength + extraLength + commentLength;
    }
    return entries;
}

/** Arma un .zip a partir de entradas ya comprimidas (las del kit y las nuevas). */
export function writeZip(entries) {
    const encoder = new TextEncoder();
    const parts = [];
    const central = [];
    let offset = 0;
    for (const entry of entries) {
        const name = encoder.encode(entry.name);
        const local = new DataView(new ArrayBuffer(30));
        local.setUint32(0, 0x04034b50, true);
        local.setUint16(4, 20, true);
        local.setUint16(6, 0x0800, true); // nombres en UTF-8 (las tildes de los archivos)
        local.setUint16(8, entry.method, true);
        local.setUint16(10, entry.time, true);
        local.setUint16(12, entry.date, true);
        local.setUint32(14, entry.crc, true);
        local.setUint32(18, entry.size, true);
        local.setUint32(22, entry.rawSize, true);
        local.setUint16(26, name.length, true);
        parts.push(local.buffer, name, entry.data);

        const record = new DataView(new ArrayBuffer(46));
        record.setUint32(0, 0x02014b50, true);
        record.setUint16(4, entry.madeBy, true);
        record.setUint16(6, 20, true);
        record.setUint16(8, 0x0800, true);
        record.setUint16(10, entry.method, true);
        record.setUint16(12, entry.time, true);
        record.setUint16(14, entry.date, true);
        record.setUint32(16, entry.crc, true);
        record.setUint32(20, entry.size, true);
        record.setUint32(24, entry.rawSize, true);
        record.setUint16(28, name.length, true);
        record.setUint32(38, entry.attributes, true);
        record.setUint32(42, offset, true);
        central.push(record.buffer, name);
        offset += 30 + name.length + entry.size;
    }
    const centralSize = central.reduce((sum, part) => sum + part.byteLength, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, entries.length, true);
    end.setUint16(10, entries.length, true);
    end.setUint32(12, centralSize, true);
    end.setUint32(16, offset, true);
    return new Blob([...parts, ...central, end.buffer], { type: 'application/zip' });
}

async function newEntry(name, content, { executable = false } = {}) {
    const raw = typeof content === 'string' ? new TextEncoder().encode(content) : content;
    const packed = raw.length > 64 ? await deflate(raw) : null;
    const now = new Date();
    return {
        name, madeBy: (3 << 8) | 20, // «hecho en Unix»: así se respeta el permiso de ejecutar de jugar.sh
        method: packed ? 8 : 0, data: packed ?? raw, size: (packed ?? raw).length, rawSize: raw.length, crc: crc32(raw),
        time: (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1),
        date: ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate(),
        attributes: ((executable ? 0o100755 : 0o100644) << 16) >>> 0,
    };
}

const crlf = (text) => text.replace(/\r?\n/g, '\r\n');

/** El nombre de la carpeta y del .c: sin tildes, espacios ni símbolos (anda igual en Windows y en Linux). */
export function safeName(name) {
    const clean = String(name ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\.c$/i, '')
        .replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase();
    return clean || 'juego';
}

/**
 * Arma el .zip del juego para `os` ('windows' | 'linux'). `files`: { 'pong.c': código, … } (los .c del juego).
 * Devuelve { blob, fileName }.
 */
export async function buildGameZip({ files, title, os, kitUrl = '/toolchains/sdl3-kit' }) {
    const response = await fetch(`${kitUrl}/${os}.zip`);
    if (!response.ok) throw new Error('No se pudo bajar el kit de SDL3. Probá de nuevo en un rato.');
    const kit = readZip(await response.arrayBuffer());

    const names = Object.keys(files);
    const folder = safeName(names.length === 1 ? names[0] : title);
    const code = Object.values(files).join('\n');
    const assets = await loadAssets(code);
    const windows = os === 'windows';
    const text = (value) => (windows ? crlf(value) : value);

    const assetList = Object.keys(assets).map((path) => `  ${path}\n`).join('');
    const credits = Object.keys(assets).map((path) => CREDITS[path.split('/').pop()]).filter(Boolean);
    const readme = leeme
        .replace('{titulo}', title || folder)
        .replace('{archivo}', names.join(', '))
        .replace('{assets}', assetList ? `- assets/: las imágenes, sonidos y letras que usa el juego:\n${assetList}` : '')
        .replace('{creditos}', [...new Set(credits)].join('\n'));

    const added = await Promise.all([
        ...Object.entries(files).map(([name, source]) => newEntry(`${folder}/${name}`, text(source))),
        ...Object.entries(assets).map(([path, bytes]) => newEntry(`${folder}/${path}`, bytes)),
        newEntry(`${folder}/LEEME.txt`, text(readme)),
        windows ? newEntry(`${folder}/Jugar.bat`, crlf(jugarBat)) : newEntry(`${folder}/jugar.sh`, jugarSh, { executable: true }),
    ]);
    const kitEntries = kit.map((entry) => ({ ...entry, name: `${folder}/${entry.name}` }));
    return { blob: writeZip([...added, ...kitEntries]), fileName: `${folder}-${os}.zip` };
}

/** Arma el .zip y lo baja. */
export async function downloadGameZip(options) {
    const { blob, fileName } = await buildGameZip(options);
    const url = URL.createObjectURL(blob);
    const link = Object.assign(document.createElement('a'), { href: url, download: fileName });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return fileName;
}
