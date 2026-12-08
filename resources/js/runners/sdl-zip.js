// «Bajar para la compu» (D126, fase 6): un .zip con el juego, SDL3 y sus bibliotecas (el kit de
// scripts/build-sdl3-kit.sh, en /toolchains/sdl3-kit/) y un lanzador que lo compila y lo abre.
// Se arma acá, en el navegador: el código del alumno no pasa por el servidor. El kit se copia tal cual (sus archivos
// ya vienen comprimidos) y se le suman el juego, los archivos de la plataforma que usa y los lanzadores.
import jugarSh from '../../sdl3-kit/jugar.sh?raw';
import jugarBat from '../../sdl3-kit/Jugar.bat?raw';
import leeme from '../../sdl3-kit/LEEME.txt?raw';
import { loadAssets } from './sdl.js';
import { crlf, newEntry, readZip, saveBlob, writeZip } from './zip.js';

const CREDITS = {
    'DejaVuSans.ttf': 'La letra DejaVu Sans es de dejavu-fonts.github.io (licencia libre de Bitstream Vera y DejaVu).',
};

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
    saveBlob(blob, fileName);
    return fileName;
}
