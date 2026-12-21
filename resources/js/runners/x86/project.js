// Un proyecto de ensamblador (D139, fase 6): uno o varios .asm (y a veces un .c) que se arman con los comandos que cada
// archivo trae escritos arriba, los mismos que se tipean en la compu:
//
//   ; enlazar: gcc -no-pie               el objeto lo termina gcc (o x86_64-w64-mingw32-gcc)
//   ; biblioteca: libnova.so             este archivo es una biblioteca: queda en la carpeta con ese nombre
//   ; programa: aprendiz                 un programa auxiliar, que otro abre
//   ; usa: aprendiz                      (para leerlo: qué necesita al lado)

import { assemble, AsmError } from './assembler.js';
import { LinkError, linkElf, linkPe } from './linker.js';
import { GDI32, MSVCRT, SDL2_NAMES, SYSTEM_LIBS } from './libs.js';
import { API } from './windows-api.js';

const apiNames = (dll) => new Set(API[dll].imports.map((p) => (Array.isArray(p) ? p[1] : p)));
const KERNEL32 = apiNames('kernel32');
const USER32 = apiNames('user32');
// Las DLL que mingw mira solo, sin que se las nombren.
const MINGW_DLLS = [['msvcrt.dll', MSVCRT], ['KERNEL32.dll', KERNEL32], ['USER32.dll', USER32]];

/** Lo que el archivo dice de sí mismo, en los comentarios de arriba. */
export function directives(text) {
    const get = (name) => new RegExp(`^;\\s*${name}:[ \\t]*(.+?)\\s*$`, 'm').exec(text)?.[1] ?? null;
    const library = get('biblioteca');
    return { link: get('enlazar'), output: library ?? get('programa'), library: !!library, uses: get('usa') };
}

/** Separa un comando como la terminal: por espacios, respetando las comillas. */
function shellWords(text) {
    return [...text.matchAll(/(?:'[^']*'|"[^"]*"|\\.|[^\s'"\\])+/g)].map((m) => m[0].replace(/'([^']*)'|"([^"]*)"/g, (_, a, b) => a ?? b));
}

/** Las funciones que ofrece una biblioteca armada acá (para enlazar contra ella). */
function exportsOf(built) {
    return new Set(built.exports ?? []);
}

/**
 * El comando de enlace: «gcc -no-pie %o -L. -lnova -Wl,-rpath,'$ORIGIN' -o %e». Sin %o, el objeto va al final.
 * @param {string} command
 * @param {object} own  { name, image, info }: el objeto del archivo
 * @param {(name: string) => object|null} cObject  el .c ya compilado, en objeto ELF o COFF
 * @param {Map<string, object>} built  lo que ya se armó: nombre → resultado
 */
export function link(command, own, { cObject, built, name }) {
    const words = shellWords(command);
    const tool = words.shift();
    const windows = /mingw/.test(tool);
    if (!/(^|[/-])(gcc|cc|g\+\+|clang)$/.test(tool)) throw new LinkError('tool', `${tool}: command not found`, { tool });
    const items = [];
    let placed = false;
    let mode = windows ? 'exec' : 'pie';
    let rpath = null;
    let init = null;
    const addFile = (f) => {
        if (/\.c$/.test(f)) {
            const c = cObject(f, windows);
            if (!c) throw new LinkError('no-file', `${f}: No such file or directory`, { file: f });
            items.push({ object: { name: f.replace(/\.c$/, '.o'), source: f, image: c.image ?? c } });
            return;
        }
        const lib = built.get(f.replace(/^\.\//, ''));
        if (lib?.library) { items.push({ lib: { name: f, soname: f.split('/').pop(), has: (n) => exportsOf(lib).has(n) } }); return; }
        if (f === own.name || f === `${name.replace(/\.asm$/, '')}.o` || f === `${name.replace(/\.asm$/, '')}.obj`) { placed = true; items.push({ object: own }); return; }
        throw new LinkError('no-file', `cannot find ${f}: No such file or directory`, { file: f });
    };
    for (let k = 0; k < words.length; k++) {
        const w = words[k];
        if (w === '%o') { placed = true; items.push({ object: own }); } else if (w === '-o') k++;
        else if (w === '-no-pie') mode = 'exec';
        else if (w === '-pie') mode = 'pie';
        else if (w === '-shared') mode = 'shared';
        else if (w === '-L' || w === '-x') k++;
        else if (w.startsWith('-l')) {
            const id = w.slice(2) || words[++k];
            const mine = built.get(`lib${id}.so`);
            if (mine) items.push({ lib: { name: `-l${id}`, soname: `lib${id}.so`, has: (n) => exportsOf(mine).has(n) } });
            else if (Object.hasOwn(SYSTEM_LIBS, id)) { if (id !== 'c') items.push({ lib: { ...SYSTEM_LIBS[id], name: `-l${id}` } }); } else if (!windows) throw new LinkError('no-lib', `cannot find -l${id}: No such file or directory`, { lib: id });
        } else if (w.startsWith('-Wl,')) {
            const parts = w.slice(4).split(',');
            for (let j = 0; j < parts.length; j++) {
                if (parts[j] === '-rpath') rpath = parts[++j];
                else if (parts[j] === '-init') init = parts[++j];
            }
        } else if (!w.startsWith('-')) addFile(w);
    }
    if (!placed) items.push({ object: own });
    if (windows) {
        const own2 = [...built].filter(([n, b]) => b.library && /\.dll$/i.test(n)).map(([n, b]) => [n, exportsOf(b)]);
        const dlls = [...own2, ...MINGW_DLLS, ...(/-lgdi32/.test(command) ? [['GDI32.dll', GDI32]] : []), ...(/-lSDL2/.test(command) ? [['SDL2.dll', SDL2_NAMES]] : [])].map(([n, set]) => ({ name: n, has: (x) => set.has(x) }));
        return linkPe({ objects: items.filter((i) => i.object).map((i) => i.object), dlls });
    }
    return linkElf({ items, libc: SYSTEM_LIBS.c, mode, rpath, init });
}

/** Los nombres que exporta una DLL armada por nuestro fasm (los leemos de su tabla, como el cargador). */
export function dllExports(image) {
    const dv = new DataView(image.buffer, image.byteOffset, image.byteLength);
    const h = dv.getUint32(0x3c, true);
    const o = h + 24;
    const long = dv.getUint16(o, true) === 0x20b;
    const dir = dv.getUint32(o + (long ? 112 : 96), true);
    if (!dir) return [];
    const count = dv.getUint16(h + 6, true);
    const secs = o + dv.getUint16(h + 20, true);
    const at = (rva) => {
        for (let k = 0; k < count; k++) {
            const va = dv.getUint32(secs + 40 * k + 12, true);
            const raw = dv.getUint32(secs + 40 * k + 16, true);
            if (rva >= va && rva < va + raw) return rva - va + dv.getUint32(secs + 40 * k + 20, true);
        }
        return 0;
    };
    const t = at(dir);
    const names = at(dv.getUint32(t + 32, true));
    return Array.from({ length: dv.getUint32(t + 24, true) }, (_, k) => {
        let p = at(dv.getUint32(names + 4 * k, true));
        let s = '';
        while (image[p]) s += String.fromCharCode(image[p++]);
        return s;
    });
}

/**
 * Arma el proyecto entero.
 * @param {string} code  el archivo del editor
 * @param {{ name?: string, files?: Record<string,string>, include?: (ruta: string) => string|null, cObject?: Function, stamp?: number }} opts
 * @returns el programa a ejecutar, con `built` (lo demás que quedó en la carpeta: nombre → resultado)
 */
export function buildProject(code, { name = 'main.asm', files = {}, include = () => null, cObject = () => null, stamp } = {}) {
    const asm = [[name, code], ...Object.entries(files).filter(([f]) => /\.asm$/i.test(f) && f !== name)].map(([f, text]) => ({ name: f, text, ...directives(text) }));
    const built = new Map();
    const make = (a) => {
        let program;
        try {
            program = assemble(a.text, { name: a.name, files: include, stamp });
            if (a.link) {
                const object = /-obj$/.test(program.format);
                if (!object) throw new LinkError('not-object', 'not an object', { file: a.name });
                const own = { name: a.name.replace(/\.asm$/, '.o'), source: a.name, image: program.image, info: program };
                const object2 = program.image;
                program = { ...link(a.link, own, { cObject, built, name: a.name }), display: program.display, object: object2 };
            } else if (/-obj$/.test(program.format)) throw new LinkError('only-object', 'object without linking', { file: a.name, coff: program.format !== 'elf64-obj' });
        } catch (e) {
            if (e instanceof AsmError || e instanceof LinkError) e.project = a.name;
            throw e;
        }
        program.file = a.name;
        program.library = a.library;
        if (program.dll || (a.library && /^pe/.test(program.format))) program.exports = dllExports(program.image);
        return program;
    };
    // Primero las bibliotecas y los programas auxiliares (los otros los necesitan al lado), como verificar.sh.
    for (const a of asm.filter((x) => x.output).sort((x, y) => y.library - x.library)) built.set(a.output, make(a));
    const main = asm.find((a) => !a.output);
    if (!main) throw new LinkError('only-library', 'nothing to run', { file: name });
    const program = make(main);
    program.built = built;
    return program;
}
