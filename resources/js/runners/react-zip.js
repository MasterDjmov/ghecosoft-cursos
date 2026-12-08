// «Llevalo a tu compu» (D132, fase 4): un .zip con la app de React del alumno armada como un proyecto de Vite de verdad
// (package.json, index.html, vite.config.ts, src/ con sus archivos) y los lanzadores Abrir.bat y abrir.sh, que la primera
// vez corren `npm install` y después abren Vite. Se arma acá, en el navegador: el código no pasa por el servidor.
// Trae lo mismo que usa la caja: el Puerto de Elefa (js-sandbox/puerto.js) como servidor de `npm run dev`, las rutas
// propias de la micro-misión, los .env, Tailwind, las pruebas con vitest de verdad y React Native con react-native-web.
import abrirBat from '../../react-zip/Abrir.bat?raw';
import abrirSh from '../../react-zip/abrir.sh?raw';
import gitignore from '../../react-zip/gitignore.txt?raw';
import leeme from '../../react-zip/LEEME.txt?raw';
import vitePuerto from '../../react-zip/vite-puerto.js?raw';
import nativeTypes from '../../react-caja/react-native.d.ts?raw';
import packageJson from '../../../package.json';
import PUERTO from './js-sandbox/puerto.js?raw';
import { PHONE_PAGE, TAILWIND_IMPORT, USES_NATIVE, USES_TESTS } from './react-config.js';
import { crlf, newEntry, saveBlob, writeZip } from './zip.js';

// Las bibliotecas, en la misma versión que la caja (package.json de la plataforma); las herramientas de un proyecto de
// Vite que la plataforma no usa, fijas acá (probadas con scripts/react-micro/probar-zip.mjs).
const platform = { ...packageJson.dependencies, ...packageJson.devDependencies };
const exact = (name) => String(platform[name]).replace(/^[\^~]/, '');
const TOOLS = {
    vite: '^8.4.1',
    '@vitejs/plugin-react': '^6.3.1',
    vitest: '^5.1.2',
    jsdom: '^31.0.1',
    '@testing-library/jest-dom': '^8.0.0',
};

const isCode = (name) => /\.(tsx?|jsx?|mjs)$/.test(name);

/** El nombre de la carpeta: sin tildes, espacios ni símbolos (anda igual en Windows y en Linux). */
export function folderName(name) {
    const clean = String(name ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\.(tsx?|jsx?)$/i, '')
        .replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase();
    return `prismalia-${clean && clean !== 'app' ? clean : 'mi-app'}`;
}

/**
 * Los archivos del proyecto de Vite: { 'package.json': texto, 'src/App.tsx': texto, … } (sin la carpeta de arriba).
 * `code`: lo que hay en el editor (App.tsx, su main.tsx con createRoot o App.test.tsx, como en la caja); `files`: los
 * otros archivos de la consigna; `route`: dónde empieza la app; `port`: las rutas propias del Puerto de la micro-misión.
 */
export function reactProject({ code, files = {}, title, route = null, jsx = false, tsconfig = null, port = null }) {
    const testing = /\bfrom\s+['"]vitest['"]/.test(code);
    const own = testing || /\bcreateRoot\s*\(/.test(code);
    const ext = jsx ? 'jsx' : 'tsx';
    const main = testing ? `App.test.${ext}` : own ? `main.${ext}` : `App.${ext}`;

    const src = { [main]: code };
    const root = {};
    for (const [name, text] of Object.entries(files ?? {})) {
        if (name.startsWith('.env')) root[name] = text;
        else src[name] = text;
    }
    const sources = Object.entries(src).filter(([name]) => isCode(name)).map(([, text]) => String(text));
    const native = sources.some((text) => USES_NATIVE.test(text));
    const tests = sources.some((text) => USES_TESTS.test(text));
    const tailwind = Object.entries(src).some(([name, text]) => name.endsWith('.css') && TAILWIND_IMPORT.test(text));
    // Una app que vive en una carpeta (R05-N08: <BrowserRouter basename="/borde">): Vite busca sus archivos ahí (base) y
    // se abre ahí, como la caja, que la arranca en su carpeta.
    const folderBase = sources.map((text) => text.match(/\bbasename\s*[=:]\s*\{?\s*["'`](\/[^"'`]*)["'`]/)?.[1]).find(Boolean) ?? null;

    // Sin createRoot propio, el main.tsx de siempre (el que la caja arma sola). Sin StrictMode, igual que la caja: así
    // los efectos corren una vez y la terminal muestra los mismos pedidos que el Tablero.
    let entry = own && !testing ? main : `main.${ext}`;
    const app = Object.keys(src).find((name) => /^App\.(tsx|jsx)$/.test(name));
    if (!own) {
        src[entry] = mountApp(jsx);
    } else if (testing) {
        // Un proyecto de pruebas: la página muestra la app si hay App.tsx; si no, cómo correr las pruebas.
        src[entry] = app ? mountApp(jsx) : `import { createRoot } from 'react-dom/client';

createRoot(document.getElementById('root')${jsx ? '' : '!'}).render(
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: 24 }}>
        <h1>Banco de Ensayos</h1>
        <p>Este proyecto es de pruebas: están en <code>src/${main}</code>.</p>
        <p>Para correrlas, en una terminal: <code>npm test</code></p>
    </main>,
);
`;
    }
    // react-native-web no trae tipos: van los mismos de la caja, con los nombres y las props de React Native.
    if (native && !jsx) src['react-native.d.ts'] = nativeTypes;
    if (tests) {
        src[`pruebas-setup.${jsx ? 'js' : 'ts'}`] = `// Los comparadores de Testing Library (toBeInTheDocument, toHaveTextContent, toBeDisabled…), que la caja ya trae.
import '@testing-library/jest-dom/vitest';
`;
    }

    const dependencies = { react: exact('react'), 'react-dom': exact('react-dom'), 'react-router': exact('react-router'), zustand: exact('zustand') };
    if (native) dependencies['react-native-web'] = exact('react-native-web');
    const devDependencies = { '@vitejs/plugin-react': TOOLS['@vitejs/plugin-react'], vite: TOOLS.vite };
    if (!jsx) Object.assign(devDependencies, { typescript: exact('typescript'), '@types/react': exact('@types/react'), '@types/react-dom': exact('@types/react-dom') });
    if (tailwind) Object.assign(devDependencies, { tailwindcss: platform.tailwindcss, '@tailwindcss/vite': platform['@tailwindcss/vite'] });
    if (tests) {
        Object.assign(devDependencies, {
            vitest: TOOLS.vitest, jsdom: TOOLS.jsdom, '@testing-library/react': exact('@testing-library/react'),
            '@testing-library/user-event': exact('@testing-library/user-event'), '@testing-library/dom': exact('@testing-library/dom'),
            '@testing-library/jest-dom': TOOLS['@testing-library/jest-dom'],
        });
    }
    const scripts = { dev: 'vite', build: 'vite build', preview: 'vite preview' };
    if (!jsx) scripts.revisar = 'tsc --noEmit';
    if (tests) scripts.test = 'vitest';
    scripts.abrir = testing ? 'vitest' : 'vite';

    const project = {
        'package.json': JSON.stringify({
            name: folderName(title), private: true, version: '1.0.0', type: 'module',
            scripts, dependencies: sorted(dependencies), devDependencies: sorted(devDependencies),
        }, null, 2) + '\n',
        'index.html': indexHtml({ title: title || 'Mi app de Prismalia', entry, native }),
        'vite.config.ts': viteConfig({ route, base: folderBase, native, tailwind, tests, setup: tests ? `./src/pruebas-setup.${jsx ? 'js' : 'ts'}` : null }),
        'puerto/vite-puerto.js': vitePuerto,
        'puerto/rutas.js': `${PUERTO.trimEnd()}\n\nexport { crearPuerto };\n`,
        'puerto/rutas-de-la-mision.js': `// Las direcciones propias de la micro-misión (además de las del Puerto de siempre).\nexport default ${JSON.stringify(port ?? [], null, 4)};\n`,
        '.gitignore': gitignore,
        ...root,
    };
    if (!jsx) project['tsconfig.json'] = tsconfigJson(tsconfig, tests);
    for (const [name, text] of Object.entries(src)) project[`src/${name}`] = text;

    const extras = [
        '- puerto/: el Puerto de Elefa, el mismo de la página, que contesta los fetch(\'/puerto/…\') mientras\n  corre la app (anota cada pedido en la terminal).\n',
        !jsx ? '- tsconfig.json: las opciones de TypeScript (las mismas de la página: estrictas).\n' : '',
        Object.keys(root).length ? `- ${Object.keys(root).join(' y ')}: las variables de entorno (VITE_…).\n` : '',
    ].join('');
    const comandos = [
        !jsx ? '- npm run revisar   revisa los tipos de todo el proyecto (TypeScript), sin abrir nada\n' : '',
        tests ? '- npm test          corre las pruebas (y las vuelve a correr cada vez que guardás)\n' : '',
    ].join('');
    const diferencias = [
        Object.keys(root).length ? '- Las variables de entorno: en la página valen las de publicar (.env y, encima, .env.production).\n  Acá, con npm run dev, valen .env y .env.development; las de .env.production, con npm run build.\n' : '',
        native ? '- React Native: acá también se ve con react-native-web, en el navegador, dentro del celular de\n  mentira. En un celular de verdad se abre con Expo (el curso de React Native).\n' : '',
        tailwind ? '- Tailwind: lo compila Vite con @tailwindcss/vite, con las clases que usa tu código.\n' : '',
        '- El Puerto empieza de nuevo cada vez que abrís la app: lo que agregaste o borraste vuelve a estar como al principio.\n',
    ].join('');
    const abrir = testing
        ? 'Se corren las pruebas en la terminal (✓ o ✗, como en la página) y se vuelven a correr cada\n   vez que guardás. Para ver la página: npm run dev.'
        : `Se abre el navegador con tu app${route && route !== '/' ? ` (en ${route})` : ''}: http://localhost:5173`;
    project['LEEME.txt'] = fill(leeme, {
        titulo: title || 'Mi app de Prismalia',
        archivos: Object.keys(src).sort().join(', '),
        main: entry,
        sobre_main: own && !testing ? 'tu main, con su createRoot: arranca la app.' : 'arranca la app: la dibuja en el <div id="root"> (lo que la página hacía sola).',
        extras, comandos, diferencias, abrir,
    });
    return project;
}

function mountApp(jsx) {
    return `// Arranca la app: dibuja tu componente App en el <div id="root"> de index.html (lo que la página hacía sola).
import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')${jsx ? '' : '!'}).render(<App />);
`;
}

function indexHtml({ title, entry, native }) {
    const body = native ? PHONE_PAGE.trim() : '<div id="root"></div>';
    return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body>
    ${body.replace(/\n/g, '\n    ')}
    <script type="module" src="/src/${entry}"></script>
  </body>
</html>
`;
}

function viteConfig({ route, base, native, tailwind, tests, setup }) {
    const folder = base ? `${base.replace(/\/+$/, '')}/` : null;
    const start = `${folder ? folder.slice(0, -1) : ''}${route && route !== '/' ? route : ''}` || null;
    const lines = [
        tests ? `import { defineConfig } from 'vitest/config';` : `import { defineConfig } from 'vite';`,
        `import react from '@vitejs/plugin-react';`,
        tailwind ? `import tailwindcss from '@tailwindcss/vite';` : null,
        `import puerto from './puerto/vite-puerto.js';`,
        '',
        '// https://vite.dev/config/',
        'export default defineConfig({',
        `    plugins: [react(), ${tailwind ? 'tailwindcss(), ' : ''}puerto()],`,
        folder ? `    // La app vive en la carpeta ${folder} (el basename de React Router): ahí se buscan sus archivos.\n    base: '${folder}',` : null,
        native ? `    // React Native en el navegador: lo que se importa de 'react-native' lo dibuja react-native-web.\n    resolve: { alias: { 'react-native': 'react-native-web' } },` : null,
        `    // Al abrir, el navegador va a ${start ?? 'la página principal'}.`,
        `    server: { open: ${start ? `'${start}'` : 'true'} },`,
        tests ? `    // Las pruebas (npm test): en un navegador de mentira (jsdom), con describe, it y expect sin importarlos.\n    test: { environment: 'jsdom', globals: true, setupFiles: ['${setup}'] },` : null,
        '});',
        '',
    ];
    return lines.filter((line) => line !== null).join('\n');
}

function tsconfigJson(extra, tests) {
    const compilerOptions = {
        target: 'ES2022',
        lib: ['ES2022', 'DOM', 'DOM.Iterable'],
        module: 'ESNext',
        moduleResolution: 'bundler',
        jsx: 'react-jsx',
        strict: true,
        noEmit: true,
        skipLibCheck: true,
        isolatedModules: true,
        allowImportingTsExtensions: true,
        types: ['vite/client', ...(tests ? ['vitest/globals'] : [])],
        ...(extra ?? {}),
    };
    return JSON.stringify({ compilerOptions, include: ['src'] }, null, 2) + '\n';
}

const sorted = (object) => Object.fromEntries(Object.entries(object).sort(([a], [b]) => a.localeCompare(b)));
const escapeHtml = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (all, key) => (key in values ? values[key] : all));

/** Arma el .zip: { blob, fileName }. */
export async function buildReactZip(options) {
    const folder = folderName(options.title);
    const project = reactProject(options);
    const entries = await Promise.all([
        ...Object.entries(project).map(([name, text]) => newEntry(`${folder}/${name}`, name === 'LEEME.txt' ? crlf(text) : text)),
        newEntry(`${folder}/Abrir.bat`, crlf(abrirBat)),
        newEntry(`${folder}/abrir.sh`, abrirSh, { executable: true }),
    ]);
    return { blob: writeZip(entries), fileName: `${folder}.zip` };
}

/** Arma el .zip y lo baja. */
export async function downloadReactZip(options) {
    const { blob, fileName } = await buildReactZip(options);
    saveBlob(blob, fileName);
    return fileName;
}
