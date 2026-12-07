// React en el navegador de quien ejecuta (D132). Nada corre en el servidor y la caja no cambia:
// 1. el compilador de TypeScript del navegador (el del Mirador, D115) revisa los tipos y pasa el JSX a JavaScript; con
//    errores de tipos no se dibuja nada (`.jsx` sin tipos, solo la escritura);
// 2. el JavaScript corre en la caja de la Feria (js-caja.js: sin mismo origen, sin red, con el mundo virtual), con React,
//    react-dom, Zustand y React Router del paquete armado (public/toolchains/react, lo baja esta página y se lo pasa
//    como texto: la caja no sale a buscar nada).
// El alumno escribe su componente (App.tsx, con `export default`) y la caja lo monta en <div id="root">; si escribe su
// propio createRoot, se respeta. Los .css se cargan como estilos y los .module.css dan sus clases, como en Vite.
import { runJavaScript } from './javascript.js';
import { compileInWorker, remap } from './typescript.js';
import { REACT_BASE, REACT_VERSION } from './react-config.js';
import { explainTypeErrors, summarizeTypeErrors } from './ts-errors.js';

const ROOT_PAGE = '<div id="root"></div>';
const CSS_TYPES = `declare module '*.module.css' { const classes: { readonly [name: string]: string }; export default classes; }
declare module '*.css';
`;

let library = null;

// Tailwind 4, como en un proyecto de Vite: el .css que dice @import "tailwindcss" se compila acá afuera (lo mismo que
// el curso de HTML, runners/tailwind.js) con las clases que aparecen en el código, y a la caja llega solo el CSS.
const TAILWIND_IMPORT = /@import\s+["']tailwindcss["']/;

async function tailwind(text, sources) {
    const words = new Set();
    for (const [name, code] of Object.entries(sources)) {
        if (!isCode(name)) continue;
        for (const literal of String(code).matchAll(/(["'`])((?:(?!\1)[^\\]|\\.)*)\1/g)) {
            for (const word of literal[2].split(/\s+/)) if (word) words.add(word);
        }
    }
    try {
        const { compileTailwind } = await import('./tailwind.js');
        return await compileTailwind(text, [...words]);
    } catch (error) {
        return `/* Tailwind: ${String(error?.message ?? error).replace(/\*\//g, '')} */`;
    }
}

async function download(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`No se pudo bajar ${url} (${response.status}).`);
    let bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes[0] === 0x1f && bytes[1] === 0x8b) {
        bytes = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    }

    return new TextDecoder().decode(bytes);
}

/** El paquete de React (unos 215 KB comprimido), una sola vez por página. */
function loadLibrary() {
    library ??= Promise.all([
        download(`${REACT_BASE}/react-${REACT_VERSION}.js.gz`),
        download(`${REACT_BASE}/modulos-${REACT_VERSION}.json.gz`),
    ]).then(([bundle, exports]) => ({ bundle, exports: JSON.parse(exports) }), (error) => {
        library = null;
        throw error;
    });

    return library;
}

const isCode = (name) => /\.(tsx?|jsx?)$/.test(name) && !name.endsWith('.d.ts');
const toJs = (name) => name.replace(/\.(tsx?|jsx?)$/, '.js');

/** Un .css pasa a ser un módulo que lo agrega a la página; un .module.css, además, devuelve sus clases con otro nombre. */
export function cssModule(name, css) {
    const stem = name.replace(/\.module\.css$|\.css$/, '').replace(/[^\w-]/g, '-');
    const classes = {};
    let text = String(css ?? '');
    if (name.endsWith('.module.css')) {
        // Solo en los selectores (lo que va antes de cada «{»), no en los valores ni en las reglas @.
        text = text.replace(/([^{}]*)\{/g, (all, selector) => {
            if (selector.trim().startsWith('@')) return all;
            return selector.replace(/\.(-?[_a-zA-Z][\w-]*)/g, (match, cls) => {
                classes[cls] = `${cls}__${stem}`;
                return `.${classes[cls]}`;
            }) + '{';
        });
    }

    return `const estilo = document.createElement('style');\nestilo.dataset.archivo = ${JSON.stringify(name)};\nestilo.textContent = ${JSON.stringify(text)};\ndocument.head.append(estilo);\nexport default ${JSON.stringify(classes)};\n`;
}

/**
 * @param {string} code el componente del alumno (App.tsx), o su main.tsx con createRoot
 * @param {object} options los de runJavaScript (js-caja.js), más `compiler` (micro-misión de tipo Compilador),
 *   `tsconfig`, `jsx` (true: el alumno escribe JavaScript, .jsx, sin tipos) y `onStatus`. Los `files` son los otros
 *   archivos (Pieza.tsx, datos.ts, estilos.css, App.module.css…).
 */
export async function runReact(code, options = {}) {
    const started = performance.now();
    const own = /\bcreateRoot\s*\(/.test(code);
    const ext = options.jsx ? 'jsx' : 'tsx';
    const main = own ? `main.${ext}` : `App.${ext}`;
    const mainJs = toJs(main);
    const sources = { [main]: code, 'caja-css.d.ts': CSS_TYPES };
    const raw = {};
    const css = {};
    for (const [name, text] of Object.entries(options.files ?? {})) {
        if (name.endsWith('.css')) css[name] = text;
        else sources[name] = text;
    }
    for (const [name, text] of Object.entries(css)) {
        raw[name] = cssModule(name, TAILWIND_IMPORT.test(text) ? await tailwind(text, sources) : text);
    }

    options.onStatus?.('Preparando React…');
    let lib;
    try {
        lib = await loadLibrary();
    } catch (error) {
        return { output: '', error: `✗ No se pudo cargar React: ${error.message}\n  Revisá la conexión y probá de nuevo.`, stderr: '', ms: 0, state: null, board: null, notes: [], line: null };
    }
    const compiled = await compileInWorker(sources, options.tsconfig, options.onStatus, { base: REACT_BASE, version: REACT_VERSION, main });
    const ms = Math.round(performance.now() - started);
    const empty = { stderr: '', ms, state: null, board: null, notes: [] };
    if (compiled.type === 'failed') {
        return { ...empty, output: '', error: `✗ No se pudo cargar el compilador: ${compiled.message}\n  Revisá la conexión y probá de nuevo.`, line: null };
    }
    const errors = compiled.diagnostics;
    const firstLine = errors.find((d) => d.file === main)?.line ?? null;
    if (options.compiler) {
        return { ...empty, output: summarizeTypeErrors(errors, main), error: null, line: firstLine, typeErrors: errors };
    }
    if (errors.length) {
        return { ...empty, output: '', error: explainTypeErrors(errors, { main, place: 'Prismalia no encendió', nothing: 'no se dibujó nada' }), line: firstLine, typeErrors: errors, syntax: true };
    }

    // Los archivos que van a la caja: el JavaScript de cada uno (y de qué archivo salió, para las líneas de los errores).
    const files = { ...raw };
    const origin = {};
    for (const name of Object.keys(sources)) {
        if (!isCode(name) || (own && name === main)) continue;
        files[toJs(name)] = compiled.js[toJs(name)] ?? '';
        origin[toJs(name)] = name;
    }
    if (!own && !/\bexport\s+default\b|\bas\s+default\b/.test(compiled.js[mainJs] ?? '')) {
        return { ...empty, output: '', error: `✗ No hay nada para dibujar: el componente tiene que exportarse con export default.\n  Por ejemplo: export default function App() { return <h1>Hola</h1>; }`, line: null, syntax: true };
    }
    // Sin createRoot propio, la caja monta el componente como lo haría el main.tsx de Vite.
    const entry = own
        ? compiled.js[mainJs]
        : `import App from './${mainJs}';\nimport { createElement } from 'react';\nimport { createRoot } from 'react-dom/client';\ncreateRoot(document.getElementById('root')).render(createElement(App));\n`;

    options.onStatus?.('Ejecutando…');
    const result = await runJavaScript(entry, { ...options, files, page: options.page ?? ROOT_PAGE, react: lib });
    const mapped = (text) => remap(text, compiled.maps, origin, own ? 'main.js' : mainJs);
    let line = null;
    if (own && result.line) line = compiled.maps['main.js']?.[result.line] ?? result.line;
    if (!own && result.errorFile === mainJs && result.errorLine) line = compiled.maps[mainJs]?.[result.errorLine] ?? null;

    return { ...result, error: mapped(result.error), line, ms: result.ms + ms };
}

export { stopCaja } from './javascript.js';
