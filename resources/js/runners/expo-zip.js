// «Llevala a tu celular» (D133, fase 4): un .zip con la app de React Native del alumno armada como un proyecto de
// Expo de verdad (package.json, app.json, index.ts, sus archivos y app/ si usa Expo Router) para abrirla en un celular
// con Expo Go. Se arma acá, en el navegador: el código no pasa por el servidor. Las versiones son las del SDK de Expo
// que corre Expo Go (las de `bundledNativeModules.json` de ese SDK), probadas con scripts/react-micro/probar-expo-zip.mjs.
// El Puerto de Elefa (js-sandbox/puerto.js) va adentro de la app: lo que se pide a '/puerto/…' lo contesta el celular.
import abrirBat from '../../expo-zip/Abrir.bat?raw';
import abrirSh from '../../expo-zip/abrir.sh?raw';
import conectar from '../../expo-zip/conectar.js?raw';
import gitignore from '../../expo-zip/gitignore.txt?raw';
import leeme from '../../expo-zip/LEEME.txt?raw';
import packageJson from '../../../package.json';
import PUERTO from './js-sandbox/puerto.js?raw';
import { crlf, newEntry, saveBlob, writeZip } from './zip.js';

export const EXPO_SDK = '58';

// Las bibliotecas que puede importar una app del curso, en la versión del SDK (lo que instalaría `npx expo install`).
const EXPO_PACKAGES = {
    expo: '~58.1.3',
    react: '19.3.0',
    'react-native': '0.88.2',
    'expo-status-bar': '~58.0.6',
    'expo-speech': '~58.0.4',
    'expo-haptics': '~58.0.8',
    'expo-location': '~58.0.24',
    'expo-image-picker': '~58.0.10',
    'expo-notifications': '~58.1.11',
    'expo-sensors': '~58.0.5',
    'expo-clipboard': '~58.0.4',
    'expo-linking': '~58.0.17',
    'expo-constants': '~58.0.16',
    '@react-native-async-storage/async-storage': '2.2.0',
    '@react-native-community/netinfo': '12.0.1',
    'react-native-safe-area-context': '~5.11.1',
    'react-native-screens': '~4.31.0',
    '@react-navigation/native': '^7.5.3',
    '@react-navigation/native-stack': '^7.21.2',
};
// Expo Router: lo mismo que trae el proyecto de ejemplo de Expo (create-expo-app) para ese SDK.
const ROUTER_PACKAGES = {
    'expo-router': '~58.1.0',
    '@expo/ui': '~58.1.2',
    'expo-constants': '~58.0.16',
    'expo-linking': '~58.0.17',
    'expo-symbols': '~58.0.5',
    'expo-system-ui': '~58.0.7',
    'react-dom': '19.3.0',
    'react-native-gesture-handler': '~3.3.0',
    'react-native-reanimated': '4.7.1',
    'react-native-worklets': '0.13.0',
    'react-native-safe-area-context': '~5.11.1',
    'react-native-screens': '~4.31.0',
    'react-native-web': '~0.21.4',
};
const DEV_PACKAGES = { '@types/react': '~19.3.0', typescript: '~6.0.3' };
// Las pruebas: Jest con el preset de Expo. La Testing Library de React Native 13 (la 14 cambió `render` a async).
const TEST_PACKAGES = {
    jest: '^30.0.0',
    'jest-expo': '~58.0.16',
    // El preset de Jest de React Native, que jest-expo usa (desde React Native 0.88 viene aparte).
    '@react-native/jest-preset': '^0.88.1',
    '@jest/globals': '^30.0.0',
    '@testing-library/react-native': '13.3.3',
    'react-test-renderer': '19.3.0',
};
const platform = { ...packageJson.dependencies, ...packageJson.devDependencies };
// Lo que no es de Expo (Zustand), en la misma versión que la caja.
const OTHER_PACKAGES = { zustand: String(platform.zustand ?? '^5.0.0') };

const isCode = (name) => /\.(tsx?|jsx?|mjs)$/.test(name);
const IMPORT = /\bfrom\s+['"]([^'"./][^'"]*)['"]|\bimport\s*\(?\s*['"]([^'"./][^'"]*)['"]/g;

/** El nombre del paquete de un import ('expo-router' de 'expo-router/entry', '@a/b' de '@a/b/c'). */
function packageOf(spec) {
    const parts = spec.split('/');
    return spec.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
}

/** El nombre de la carpeta: sin tildes, espacios ni símbolos (anda igual en Windows y en Linux). */
export function folderName(name) {
    const clean = String(name ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\.(tsx?|jsx?)$/i, '')
        .replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase();
    return `archipielago-${clean && clean !== 'app' && clean !== 'index' ? clean : 'mi-app'}`;
}

/**
 * Los archivos del proyecto de Expo: { 'package.json': texto, 'App.tsx': texto, … } (sin la carpeta de arriba).
 * `code`: lo que hay en el editor; `files`: los otros archivos de la consigna (con `app/…` si usa Expo Router);
 * `mainFile`: qué archivo es el del editor (`#### Pantalla`); `port`: las rutas propias del Puerto de la micro-misión.
 */
export function expoProject({ code, files = {}, title, mainFile = null, port = null }) {
    const testing = /\bfrom\s+['"](?:vitest|@jest\/globals)['"]/.test(code);
    const others = Object.keys(files ?? {});
    const router = !testing && (others.some((name) => name.startsWith('app/')) || /\bfrom\s+['"]expo-router['"]/.test(code));
    const main = mainFile
        ?? (testing ? 'App.test.tsx' : router ? ['app/index.tsx', 'app/_layout.tsx'].find((name) => !others.includes(name)) ?? 'App.tsx' : 'App.tsx');

    const src = { [main]: code };
    for (const [name, text] of Object.entries(files ?? {})) {
        if (name.startsWith('.env') || name.endsWith('.css')) continue;
        src[name] = text;
    }
    const sources = Object.entries(src).filter(([name]) => isCode(name)).map(([, text]) => String(text));
    const used = new Set();
    for (const text of sources) for (const m of text.matchAll(IMPORT)) used.add(packageOf(m[1] ?? m[2]));

    const dependencies = { expo: EXPO_PACKAGES.expo, react: EXPO_PACKAGES.react, 'react-native': EXPO_PACKAGES['react-native'], 'expo-status-bar': EXPO_PACKAGES['expo-status-bar'] };
    if (router) Object.assign(dependencies, ROUTER_PACKAGES);
    for (const name of used) {
        if (EXPO_PACKAGES[name]) dependencies[name] = EXPO_PACKAGES[name];
        else if (OTHER_PACKAGES[name]) dependencies[name] = OTHER_PACKAGES[name];
    }
    // React Navigation necesita sus dos compañeras nativas.
    if (dependencies['@react-navigation/native']) {
        dependencies['react-native-screens'] = EXPO_PACKAGES['react-native-screens'];
        dependencies['react-native-safe-area-context'] = EXPO_PACKAGES['react-native-safe-area-context'];
    }
    const devDependencies = { ...DEV_PACKAGES };
    const tests = testing || used.has('@testing-library/react-native');
    if (tests) Object.assign(devDependencies, TEST_PACKAGES);

    const usesPort = sources.some((text) => /['"`]\/puerto\b/.test(text));
    const notifications = used.has('expo-notifications');
    const app = Object.keys(src).find((name) => name === 'App.tsx');

    // index.ts: primero lo que la página hacía sola (el Puerto, mostrar los avisos con la app abierta), después la app.
    const setup = [
        usesPort ? `// El Puerto de Elefa adentro del celular: contesta los fetch('/puerto/…') (puerto/conectar.js).\nimport './puerto/conectar';\n` : '',
        notifications ? `// Que los avisos se vean también con la app abierta (en la página se veían siempre).\nimport * as Notifications from 'expo-notifications';\n\nNotifications.setNotificationHandler({\n    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),\n});\n` : '',
    ].filter(Boolean).join('\n');
    let index;
    if (router) {
        index = `${setup}${setup ? '\n' : ''}// Expo Router: las pantallas son los archivos de app/.\nimport 'expo-router/entry';\n`;
    } else if (testing && !app) {
        index = `${setup}${setup ? '\n' : ''}import { registerRootComponent } from 'expo';
import { Text, View } from 'react-native';

// Este proyecto es de pruebas: la app muestra cómo correrlas.
function Pruebas() {
    return (
        <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 12 }}>
            <Text style={{ fontSize: 20 }}>Banco de pruebas</Text>
            <Text>Las pruebas están en ${main}.</Text>
            <Text>Para correrlas, en una terminal: npm test</Text>
        </View>
    );
}

registerRootComponent(Pruebas);
`;
    } else {
        index = `${setup}${setup ? '\n' : ''}import { registerRootComponent } from 'expo';

import App from './App';

// Dibuja tu componente App en el celular (lo que la página hacía sola), igual en Expo Go que en una app publicada.
registerRootComponent(App);
`;
    }
    const entry = testing && !app ? 'index.tsx' : 'index.ts';

    const scripts = { start: 'expo start', android: 'expo start --android', ios: 'expo start --ios', revisar: 'tsc --noEmit' };
    if (tests) scripts.test = 'jest';
    scripts.abrir = testing ? 'jest --watchAll' : 'expo start';

    const slug = folderName(title);
    const pkg = {
        name: slug, private: true, version: '1.0.0', main: entry,
        scripts, dependencies: sorted(dependencies), devDependencies: sorted(devDependencies),
    };
    // En las pruebas no corre index.ts: el Puerto se conecta antes de cada archivo de pruebas.
    if (tests) pkg.jest = { preset: 'jest-expo', ...(usesPort ? { setupFiles: ['./puerto/conectar.js'] } : {}) };
    const expo = { name: title || 'Mi app del Archipiélago', slug, version: '1.0.0', orientation: 'default', userInterfaceStyle: 'light' };
    if (router) Object.assign(expo, { scheme: slug, plugins: ['expo-router'] });

    const project = {
        'package.json': JSON.stringify(pkg, null, 2) + '\n',
        'app.json': JSON.stringify({ expo }, null, 2) + '\n',
        'tsconfig.json': JSON.stringify({ extends: 'expo/tsconfig.base', compilerOptions: { strict: true } }, null, 2) + '\n',
        [entry]: index,
        '.gitignore': gitignore,
    };
    if (usesPort) {
        project['puerto/rutas.js'] = `${PUERTO.trimEnd()}\n\nexport { crearPuerto };\n`;
        project['puerto/rutas-de-la-mision.js'] = `// Las direcciones propias de la micro-misión (además de las del Puerto de siempre).\nexport default ${JSON.stringify(port ?? [], null, 4)};\n`;
        // Si la app sabe de la señal (NetInfo), el Puerto tampoco contesta sin señal, como en la página.
        project['puerto/conectar.js'] = used.has('@react-native-community/netinfo')
            ? conectar
                .replace('/* @señal */', `import NetInfo from '@react-native-community/netinfo';`)
                .replace('/* @sin-señal */', `// Sin señal (modo avión), el Puerto no contesta: como en la página.\n    const señal = await NetInfo.fetch();\n    if (!señal.isConnected) throw new TypeError('Network request failed');`)
            : conectar.replace('/* @señal */\n', '').replace('    /* @sin-señal */\n', '');
    }
    for (const [name, text] of Object.entries(src)) project[name] = text;

    const code_files = Object.keys(src).sort();
    const extras = [
        router ? '- app/: las pantallas de Expo Router (cada archivo es una pantalla, como en la página).\n' : '',
        usesPort ? '- puerto/: el Puerto de Elefa, el mismo de la página, adentro de la app: contesta los\n  fetch(\'/puerto/…\') en el celular, sin servidor (anota cada pedido en la terminal).\n' : '',
    ].join('');
    const comandos = tests ? '- npm test          corre las pruebas con Jest (las de la página, con @jest/globals)\n' : '';
    const diferencias = [
        usesPort ? '- El Puerto empieza de nuevo cada vez que se abre la app: lo que agregaste o borraste vuelve a estar\n  como al principio.\n' : '',
        used.has('@react-native-community/netinfo') ? '- Sin señal: poné el celular en modo avión (en la página era el botón 📶).\n' : '',
        used.has('expo-sensors') ? '- El acelerómetro es el del celular: inclinalo o sacudilo de verdad.\n' : '',
        sources.some((text) => /data:image\/svg/.test(text)) ? '- Las imágenes hechas con data:image/svg… no se ven en un celular (React Native no dibuja SVG así):\n  cambialas por un .png o un .jpg.\n' : '',
        notifications ? '- Los avisos: en Expo Go andan los avisos locales (los que programa la app), como en la página.\n' : '',
    ].join('');
    const abrir = testing
        ? 'Se corren las pruebas en la terminal (✓ o ✗) y se vuelven a correr cada vez que guardás.\n   Para ver la app en el celular: npm start.'
        : 'Aparece un código QR en la terminal. Abrí Expo Go en el celular y escanealo (en iPhone, con la\n   cámara): la app se abre en tu celular. La compu tiene que quedar abierta mientras la usás.';
    project['LEEME.txt'] = fill(leeme, {
        titulo: title || 'Mi app del Archipiélago',
        archivos: code_files.join(', '),
        sobre_index: router ? 'carga las pantallas de app/' : testing && !app ? 'muestra cómo correr las pruebas' : 'dibuja tu App',
        extras, comandos, diferencias, abrir, sdk: EXPO_SDK,
    });
    return project;
}

const sorted = (object) => Object.fromEntries(Object.entries(object).sort(([a], [b]) => a.localeCompare(b)));
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (all, key) => (key in values ? values[key] : all));

/** Arma el .zip: { blob, fileName }. */
export async function buildExpoZip(options) {
    const folder = folderName(options.title);
    const project = expoProject(options);
    const entries = await Promise.all([
        ...Object.entries(project).map(([name, text]) => newEntry(`${folder}/${name}`, name === 'LEEME.txt' ? crlf(text) : text)),
        newEntry(`${folder}/Abrir.bat`, crlf(abrirBat)),
        newEntry(`${folder}/abrir.sh`, abrirSh, { executable: true }),
    ]);
    return { blob: writeZip(entries), fileName: `${folder}.zip` };
}

/** Arma el .zip y lo baja. */
export async function downloadExpoZip(options) {
    const { blob, fileName } = await buildExpoZip(options);
    saveBlob(blob, fileName);
    return fileName;
}
