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
import {
    PHONE_PAGE, REACT_BASE, REACT_NATIVE_WEB_VERSION, REACT_TESTS_VERSION, REACT_VERSION, TAILWIND_IMPORT, USES_NATIVE, USES_TESTS,
} from './react-config.js';
import { explainTypeErrors, summarizeTypeErrors } from './ts-errors.js';
// Los módulos de React Native y de Expo que ve el alumno en la caja (D133): react-native-web con lo de Android encima,
// la zona segura, la barra de arriba, AsyncStorage, la voz, vibrar, el portapapeles, la señal, la ubicación, la cámara y los
// avisos, y Expo Router (las pantallas de app/). Van a la caja como texto, solo si el código usa React Native.
import NATIVE_RN from './js-sandbox/nativo/react-native.js?raw';
import NATIVE_SAFE_AREA from './js-sandbox/nativo/safe-area.js?raw';
import NATIVE_STATUS_BAR from './js-sandbox/nativo/expo-status-bar.js?raw';
import NATIVE_STORAGE from './js-sandbox/nativo/async-storage.js?raw';
import NATIVE_SPEECH from './js-sandbox/nativo/expo-speech.js?raw';
import NATIVE_HAPTICS from './js-sandbox/nativo/expo-haptics.js?raw';
import NATIVE_CLIPBOARD from './js-sandbox/nativo/expo-clipboard.js?raw';
import NATIVE_NETINFO from './js-sandbox/nativo/netinfo.js?raw';
import NATIVE_LOCATION from './js-sandbox/nativo/expo-location.js?raw';
import NATIVE_PICKER from './js-sandbox/nativo/expo-image-picker.js?raw';
import NATIVE_NOTIFICATIONS from './js-sandbox/nativo/expo-notifications.js?raw';
import NATIVE_ROUTER from './js-sandbox/nativo/expo-router.js?raw';
import NATIVE_SENSORS from './js-sandbox/nativo/expo-sensors.js?raw';
import NATIVE_NAVIGATION from './js-sandbox/nativo/react-navigation.js?raw';
import NATIVE_NAVIGATION_STACK from './js-sandbox/nativo/react-navigation-stack.js?raw';
import NATIVE_TESTING from './js-sandbox/nativo/testing-library.js?raw';
import NATIVE_JEST from './js-sandbox/nativo/jest-globals.js?raw';

export const NATIVE_MODULES = {
    'react-native': NATIVE_RN,
    'react-native-safe-area-context': NATIVE_SAFE_AREA,
    'expo-status-bar': NATIVE_STATUS_BAR,
    '@react-native-async-storage/async-storage': NATIVE_STORAGE,
    'expo-speech': NATIVE_SPEECH,
    'expo-haptics': NATIVE_HAPTICS,
    'expo-clipboard': NATIVE_CLIPBOARD,
    '@react-native-community/netinfo': NATIVE_NETINFO,
    'expo-location': NATIVE_LOCATION,
    'expo-image-picker': NATIVE_PICKER,
    'expo-notifications': NATIVE_NOTIFICATIONS,
    'expo-router': NATIVE_ROUTER,
    'expo-sensors': NATIVE_SENSORS,
    '@react-navigation/native': NATIVE_NAVIGATION,
    '@react-navigation/native-stack': NATIVE_NAVIGATION_STACK,
    '@testing-library/react-native': NATIVE_TESTING,
    '@jest/globals': NATIVE_JEST,
};

const ROOT_PAGE = '<div id="root"></div>';
const CSS_TYPES = `declare module '*.module.css' { const classes: { readonly [name: string]: string }; export default classes; }
declare module '*.css';
interface ImportMetaEnv { readonly MODE: string; readonly DEV: boolean; readonly PROD: boolean; readonly BASE_URL: string; readonly [key: string]: any }
interface ImportMeta { readonly env: ImportMetaEnv }
`;

/**
 * Las variables de entorno (R05-N08), como las da Vite al publicar (npm run build): las de .env y, encima, las de
 * .env.production; solo las que empiezan con VITE_ (las otras no llegan al navegador). En la caja, Ejecutar es como
 * la versión publicada.
 */
export function viteEnv(files) {
    const env = { MODE: 'production', DEV: false, PROD: true, BASE_URL: '/' };
    for (const name of ['.env', '.env.production']) {
        for (const line of String(files[name] ?? '').split('\n')) {
            const m = line.match(/^\s*([A-Za-z_][\w]*)\s*=\s*(.*?)\s*$/);
            if (!m || !m[1].startsWith('VITE_')) continue;
            env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
        }
    }
    return env;
}

let library = null;
let nativeLibrary = null;
let testsLibrary = null;

// Lo que el código usa se reconoce con USES_TESTS, USES_NATIVE y TAILWIND_IMPORT (react-config.js):
// - pruebas (R05-N07): si importa vitest o Testing Library, la caja recibe además ese paquete. Un archivo de pruebas
//   (App.test.tsx) no se monta: se ejecuta, y las pruebas escriben ✓ o ✗ en la salida;
// - React Native (R07 y el curso de React Native, D133): si importa 'react-native', la caja recibe además
//   react-native-web y dibuja la app adentro de un celular de mentira;
// - Tailwind 4, como en un proyecto de Vite: el .css que dice @import "tailwindcss" se compila acá afuera (lo mismo
//   que el curso de HTML, runners/tailwind.js) con las clases que aparecen en el código, y a la caja llega solo el CSS.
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

/** react-native-web (unos 90 KB comprimido), una sola vez por página y solo si se usa. */
function loadNative() {
    nativeLibrary ??= download(`${REACT_BASE}/react-native-${REACT_NATIVE_WEB_VERSION}.js.gz`).catch((error) => {
        nativeLibrary = null;
        throw error;
    });

    return nativeLibrary;
}

/** Testing Library y el vitest de la caja (unos 60 KB comprimido), una sola vez por página y solo si se usan. */
function loadTests() {
    testsLibrary ??= Promise.all([
        download(`${REACT_BASE}/pruebas-${REACT_TESTS_VERSION}.js.gz`),
        download(`${REACT_BASE}/pruebas-${REACT_TESTS_VERSION}.json.gz`),
    ]).then(([bundle, exports]) => ({ bundle, exports: JSON.parse(exports) }), (error) => {
        testsLibrary = null;
        throw error;
    });

    return testsLibrary;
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
    const testing = /\bfrom\s+['"](?:vitest|@jest\/globals)['"]/.test(code);
    const ext = options.jsx ? 'jsx' : 'tsx';
    // Expo Router (D133): las pantallas son los archivos de app/. El código del editor es una de ellas (`mainFile`, o
    // app/index.tsx si no está entre los otros archivos, o app/_layout.tsx) y la caja arma la entrada con todas.
    const others = Object.keys(options.files ?? {});
    const router = !testing && (others.some((name) => name.startsWith('app/')) || /\bfrom\s+['"]expo-router['"]/.test(code));
    const own = testing || (!router && /\bcreateRoot\s*\(/.test(code));
    const main = options.mainFile
        ?? (testing ? `App.test.${ext}` : router ? [`app/index.${ext}`, `app/_layout.${ext}`].find((name) => !others.includes(name)) ?? `App.${ext}` : own ? `main.${ext}` : `App.${ext}`);
    const mainJs = toJs(main);
    const sources = { [main]: code, 'caja-css.d.ts': CSS_TYPES };
    const raw = {};
    const css = {};
    const envFiles = {};
    for (const [name, text] of Object.entries(options.files ?? {})) {
        if (name.endsWith('.css')) css[name] = text;
        else if (name.startsWith('.env')) envFiles[name] = text;
        else sources[name] = text;
    }
    const env = `(${JSON.stringify(viteEnv(envFiles))})`;
    const withEnv = (js) => String(js ?? '').replace(/\bimport\.meta\.env\b/g, env);
    for (const [name, text] of Object.entries(css)) {
        raw[name] = cssModule(name, TAILWIND_IMPORT.test(text) ? await tailwind(text, sources) : text);
    }

    options.onStatus?.('Preparando React…');
    const native = Object.entries(sources).some(([name, text]) => isCode(name) && USES_NATIVE.test(String(text)));
    let lib;
    try {
        lib = await loadLibrary();
        if (native) lib = { ...lib, native: await loadNative(), nativeModules: NATIVE_MODULES };
        if (Object.entries(sources).some(([name, text]) => isCode(name) && USES_TESTS.test(String(text)))) lib = { ...lib, tests: await loadTests() };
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
        files[toJs(name)] = withEnv(compiled.js[toJs(name)]);
        origin[toJs(name)] = name;
    }
    if (!own && !/\bexport\s+default\b|\bas\s+default\b/.test(compiled.js[mainJs] ?? '')) {
        return { ...empty, output: '', error: `✗ No hay nada para dibujar: el componente tiene que exportarse con export default.\n  Por ejemplo: export default function App() { return <h1>Hola</h1>; }`, line: null, syntax: true };
    }
    // Sin createRoot propio, la caja monta el componente como lo haría el main.tsx de Vite; con Expo Router, monta las
    // pantallas de app/ (como expo-router/entry).
    const screens = Object.keys(sources).filter((name) => router && isCode(name) && name.startsWith('app/'));
    const entry = own
        ? withEnv(compiled.js[mainJs])
        : router
            ? `${screens.map((name, i) => `import * as p${i} from './${toJs(name)}';\n`).join('')}import { createElement } from 'react';\nimport { createRoot } from 'react-dom/client';\nimport { ExpoRoot } from 'expo-router';\ncreateRoot(document.getElementById('root')).render(createElement(ExpoRoot, { routes: [${screens.map((name, i) => `{ file: ${JSON.stringify(name)}, module: p${i} }`).join(', ')}] }));\n`
            : `import App from './${mainJs}';\nimport { createElement } from 'react';\nimport { createRoot } from 'react-dom/client';\ncreateRoot(document.getElementById('root')).render(createElement(App));\n`;

    options.onStatus?.('Ejecutando…');
    const result = await runJavaScript(entry, { ...options, files, page: options.page ?? (native ? PHONE_PAGE : ROOT_PAGE), react: lib });
    const mapped = (text) => remap(text, compiled.maps, origin, mainJs);
    let line = null;
    if (own && result.line) line = compiled.maps[mainJs]?.[result.line] ?? result.line;
    if (!own && result.errorFile === mainJs && result.errorLine) line = compiled.maps[mainJs]?.[result.errorLine] ?? null;

    return { ...result, error: mapped(result.error), line, ms: result.ms + ms };
}

export { stopCaja } from './javascript.js';
