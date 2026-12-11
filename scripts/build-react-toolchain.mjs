#!/usr/bin/env node
// Arma el paquete de React para la caja de JavaScript (D132), en public/toolchains/react/:
//   react-<versión>.js.gz        React, react-dom, Zustand y React Router en un solo módulo (en modo desarrollo, para
//                                que avise lo que avisa en la compu del alumno: las listas sin key, por ejemplo)
//   modulos-<versión>.json.gz    para cada nombre que se puede importar ('react', 'zustand'…), sus exportaciones
//   tipos-<versión>.json.gz      los .d.ts de esos paquetes, para el compilador de TypeScript del navegador
//   react-native-<versión>.js.gz react-native-web (se importa como 'react-native'), aparte, con sus exportaciones en el .json.gz
// La página los baja la primera vez y se los pasa a la caja como texto (la caja no sale a buscar nada).
// Uso: node scripts/build-react-toolchain.mjs   (después de npm install; lo corre solo deploy.sh)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public/toolchains/react');
const require = createRequire(path.join(ROOT, 'package.json'));
const { REACT_VERSION: version, REACT_MODULES: modules, REACT_NATIVE_WEB_VERSION: nativeVersion, REACT_TESTS_VERSION: testsVersion, REACT_TEST_MODULES: testModules } = await import(pathToFileURL(path.join(ROOT, 'resources/js/runners/react-config.js')));
const installed = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules/react/package.json'), 'utf8')).version;
if (version !== installed) {
    console.error(`react-config.js pide la ${version} y node_modules tiene la ${installed}: que coincidan (npm install).`);
    process.exit(1);
}
const nativeInstalled = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules/react-native-web/package.json'), 'utf8')).version;
if (nativeVersion !== nativeInstalled) {
    console.error(`react-config.js pide react-native-web ${nativeVersion} y node_modules tiene la ${nativeInstalled}: que coincidan (npm install).`);
    process.exit(1);
}

// 1. Las exportaciones de cada módulo (para armar, adentro de la caja, un módulo chiquito por nombre).
process.env.NODE_ENV = 'development';
const exportsOf = {};
for (const name of modules) {
    let module;
    try {
        module = require(name);
    } catch {
        module = await import(name);
    }
    exportsOf[name] = Object.keys(module).filter((key) => key !== 'default' && key !== '__esModule' && /^[A-Za-z_$][\w$]*$/.test(key)).sort();
}

// 2. El paquete: un solo módulo que exporta cada uno como m0, m1…
const entry = path.join(ROOT, 'resources/react-caja/entrada.js');
fs.writeFileSync(entry, '// Lo genera scripts/build-react-toolchain.mjs: no editar.\n' + modules.map((name, i) => `export * as m${i} from '${name}';`).join('\n') + '\n');
const result = await build({
    configFile: false,
    logLevel: 'warn',
    root: ROOT,
    define: { 'process.env.NODE_ENV': '"development"' },
    build: {
        write: false,
        minify: true,
        lib: { entry, formats: ['es'], fileName: 'react' },
        rollupOptions: { output: { codeSplitting: false }, onwarn: (w, warn) => (w.code === 'MODULE_LEVEL_DIRECTIVE' ? null : warn(w)) },
    },
});
const bundle = (Array.isArray(result) ? result[0] : result).output.find((o) => o.type === 'chunk').code;

// 2 bis. React Native (react-native-web, que se importa como 'react-native'): un paquete aparte, que se baja solo si el
// código lo importa. Deja afuera React y react-dom: en la caja los toma del paquete principal (por el importmap), así
// hay un solo React.
const nativeExports = Object.keys(require('react-native-web')).filter((key) => key !== 'default' && key !== '__esModule' && /^[A-Za-z_$][\w$]*$/.test(key)).sort();
const nativeEntry = path.join(ROOT, 'resources/react-caja/nativo.js');
fs.writeFileSync(nativeEntry, "// Lo genera scripts/build-react-toolchain.mjs: no editar.\nexport * from 'react-native-web';\n");
const nativeResult = await build({
    configFile: false,
    logLevel: 'warn',
    root: ROOT,
    define: { 'process.env.NODE_ENV': '"development"' },
    build: {
        write: false,
        minify: true,
        lib: { entry: nativeEntry, formats: ['es'], fileName: 'react-native' },
        rollupOptions: {
            external: (id) => id === 'react' || id.startsWith('react/') || id === 'react-dom' || id.startsWith('react-dom/'),
            output: { codeSplitting: false },
            onwarn: (w, warn) => (w.code === 'MODULE_LEVEL_DIRECTIVE' ? null : warn(w)),
        },
    },
});
const nativeBundle = (Array.isArray(nativeResult) ? nativeResult[0] : nativeResult).output.find((o) => o.type === 'chunk').code;

// 2 ter. Las pruebas (R05-N07): Testing Library (la versión «pure», que no limpia sola: limpia el vitest de la caja
// después de cada prueba) y el vitest propio, en otro paquete aparte. También usan el React del paquete principal.
const testsEntry = path.join(ROOT, 'resources/react-caja/pruebas.js');
// La versión ESM (la CommonJS pide require('react'), que en la caja no existe).
const testSources = { '@testing-library/react': '@testing-library/react/dist/@testing-library/react.pure.esm.js', '@testing-library/user-event': '@testing-library/user-event', vitest: './vitest.js', '@testing-library/dom': '@testing-library/dom' };
fs.writeFileSync(testsEntry, '// Lo genera scripts/build-react-toolchain.mjs: no editar.\n' + testModules.map((name, i) => `export * as m${i} from '${testSources[name]}';`).join('\n') + '\n');
const testExports = {};
for (const name of testModules) {
    const module = name === 'vitest' ? await import(pathToFileURL(path.join(ROOT, 'resources/react-caja/vitest.js')).href).catch(() => null) : require(name === '@testing-library/react' ? '@testing-library/react/pure' : testSources[name]);
    const keys = module ? Object.keys(module) : ['describe', 'it', 'test', 'beforeEach', 'afterEach', 'expect', 'vi'];
    testExports[name] = keys.filter((key) => key !== 'default' && key !== '__esModule' && /^[A-Za-z_$][\w$]*$/.test(key)).sort();
}
const testsResult = await build({
    configFile: false,
    logLevel: 'warn',
    root: ROOT,
    define: { 'process.env.NODE_ENV': '"development"' },
    // react-dom/test-utils no está en el paquete principal y es CommonJS: Testing Library solo usa su act, que en
    // React 19 ya viene en React (y lo toma de ahí).
    resolve: { alias: { 'react-dom/test-utils': path.join(ROOT, 'resources/react-caja/test-utils.js') } },
    build: {
        write: false,
        minify: true,
        lib: { entry: testsEntry, formats: ['es'], fileName: 'pruebas' },
        rollupOptions: {
            external: (id) => ['react', 'react/jsx-runtime', 'react-dom', 'react-dom/client'].includes(id),
            output: { codeSplitting: false },
            onwarn: (w, warn) => (w.code === 'MODULE_LEVEL_DIRECTIVE' ? null : warn(w)),
        },
    },
});
const testsBundle = (Array.isArray(testsResult) ? testsResult[0] : testsResult).output.find((o) => o.type === 'chunk').code;

// 3. Los tipos: los .d.ts de @types/react, @types/react-dom, zustand y react-router (y lo que importan, como csstype).
const types = {};
const addDir = (dir, prefix) => {
    if (!fs.existsSync(dir)) return;
    for (const entryName of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entryName.name);
        const key = `${prefix}/${entryName.name}`;
        if (entryName.isDirectory()) addDir(full, key);
        else if (/\.d\.(m|c)?ts$/.test(entryName.name) || entryName.name === 'package.json') types[key] = fs.readFileSync(full, 'utf8');
    }
};
for (const pkg of ['@types/react', '@types/react-dom', 'csstype', 'zustand', 'react-router', '@testing-library/react', '@testing-library/dom', '@testing-library/user-event', 'pretty-format', '@types/aria-query']) {
    addDir(path.join(ROOT, 'node_modules', pkg), `node_modules/${pkg}`);
}
// react-native-web no trae tipos: van los de la plataforma, con lo que se usa en los cursos (resources/react-caja).
types['node_modules/@types/react-native/index.d.ts'] = fs.readFileSync(path.join(ROOT, 'resources/react-caja/react-native.d.ts'), 'utf8');
types['node_modules/@types/vitest/index.d.ts'] = fs.readFileSync(path.join(ROOT, 'resources/react-caja/vitest.d.ts'), 'utf8');
types['node_modules/@types/vitest/package.json'] = JSON.stringify({ name: '@types/vitest', version: testsVersion, types: 'index.d.ts' });
types['node_modules/@types/react-native/package.json'] = JSON.stringify({ name: '@types/react-native', version: nativeVersion, types: 'index.d.ts' });
// Los módulos de Expo que simula la caja (D133: la zona segura, la barra de arriba…), con sus tipos propios. El compilador
// busca cada módulo en su @types (como hace con react-native): cada «declare module» de expo.d.ts va a su paquete.
const expoTypes = fs.readFileSync(path.join(ROOT, 'resources/react-caja/expo.d.ts'), 'utf8');
for (const block of expoTypes.matchAll(/^declare module '([^']+)' \{\n[\s\S]*?^\}\n/gm)) {
    const pkg = block[1].startsWith('@') ? block[1].slice(1).replace('/', '__') : block[1];
    types[`node_modules/@types/${pkg}/index.d.ts`] = block[0];
    types[`node_modules/@types/${pkg}/package.json`] = JSON.stringify({ name: `@types/${pkg}`, version: nativeVersion, types: 'index.d.ts' });
}

const gzip = (text) => zlib.gzipSync(Buffer.from(text), { level: 9 });
fs.mkdirSync(OUT, { recursive: true });
for (const old of fs.readdirSync(OUT)) fs.rmSync(path.join(OUT, old));
fs.writeFileSync(path.join(OUT, `react-${version}.js.gz`), gzip(bundle));
fs.writeFileSync(path.join(OUT, `modulos-${version}.json.gz`), gzip(JSON.stringify(exportsOf)));
fs.writeFileSync(path.join(OUT, `tipos-${version}.json.gz`), gzip(JSON.stringify(types)));
fs.writeFileSync(path.join(OUT, `react-native-${nativeVersion}.js.gz`), gzip(nativeBundle));
fs.writeFileSync(path.join(OUT, `react-native-${nativeVersion}.json.gz`), gzip(JSON.stringify(nativeExports)));
fs.writeFileSync(path.join(OUT, `pruebas-${testsVersion}.js.gz`), gzip(testsBundle));
fs.writeFileSync(path.join(OUT, `pruebas-${testsVersion}.json.gz`), gzip(JSON.stringify(testExports)));
for (const file of fs.readdirSync(OUT)) {
    console.log(`${file}  ${(fs.statSync(path.join(OUT, file)).size / 1024).toFixed(0)} KB`);
}
console.log(`${modules.length} módulos, ${Object.keys(types).length} archivos de tipos`);
