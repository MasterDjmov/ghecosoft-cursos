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
const { REACT_VERSION: version, REACT_MODULES: modules, REACT_NATIVE_WEB_VERSION: nativeVersion } = await import(pathToFileURL(path.join(ROOT, 'resources/js/runners/react-config.js')));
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
for (const pkg of ['@types/react', '@types/react-dom', 'csstype', 'zustand', 'react-router']) {
    addDir(path.join(ROOT, 'node_modules', pkg), `node_modules/${pkg}`);
}
// react-native-web no trae tipos: van los de la plataforma, con lo que se usa en los cursos (resources/react-caja).
types['node_modules/@types/react-native/index.d.ts'] = fs.readFileSync(path.join(ROOT, 'resources/react-caja/react-native.d.ts'), 'utf8');
types['node_modules/@types/react-native/package.json'] = JSON.stringify({ name: '@types/react-native', version: nativeVersion, types: 'index.d.ts' });

const gzip = (text) => zlib.gzipSync(Buffer.from(text), { level: 9 });
fs.mkdirSync(OUT, { recursive: true });
for (const old of fs.readdirSync(OUT)) fs.rmSync(path.join(OUT, old));
fs.writeFileSync(path.join(OUT, `react-${version}.js.gz`), gzip(bundle));
fs.writeFileSync(path.join(OUT, `modulos-${version}.json.gz`), gzip(JSON.stringify(exportsOf)));
fs.writeFileSync(path.join(OUT, `tipos-${version}.json.gz`), gzip(JSON.stringify(types)));
fs.writeFileSync(path.join(OUT, `react-native-${nativeVersion}.js.gz`), gzip(nativeBundle));
fs.writeFileSync(path.join(OUT, `react-native-${nativeVersion}.json.gz`), gzip(JSON.stringify(nativeExports)));
for (const file of fs.readdirSync(OUT)) {
    console.log(`${file}  ${(fs.statSync(path.join(OUT, file)).size / 1024).toFixed(0)} KB`);
}
console.log(`${modules.length} módulos, ${Object.keys(types).length} archivos de tipos`);
