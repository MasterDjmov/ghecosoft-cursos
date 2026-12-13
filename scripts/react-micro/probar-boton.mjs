// Prueba del botón «Para la compu» de React (D132, fase 4) y de «Al celular» de React Native (D133, fase 4), en Chrome
// sin ventana y contra la plataforma local:
//   php artisan serve --port=8123   (con los assets compilados)
//   [NODE_URL=/cursos/react/nodos/3135] [RN_URL=/cursos/react-native/nodos/3214] node scripts/react-micro/probar-boton.mjs
// Entra como admin al Taller de Vex y a un nodo con micro-misiones, toca «Para la compu» y revisa qué trae el .zip
// que se bajó. Que el proyecto ande (npm install, tsc, build, el Puerto) lo prueba probar-zip.mjs.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import WebSocket from 'ws';

const BASE = process.env.BASE ?? 'http://127.0.0.1:8123';
const extra = process.argv.slice(2);
const work = fs.mkdtempSync(path.join(process.env.TMPDIR ?? '/tmp', 'prismalia-zip-'));
const downloads = path.join(work, 'bajados');
fs.mkdirSync(downloads);
const chrome = spawn(process.env.CHROME ?? '/usr/bin/google-chrome', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${path.join(work, 'perfil')}`, '--no-first-run', '--window-size=1400,1100', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsUrl = await new Promise((resolve, reject) => {
    chrome.stderr.on('data', (d) => { const m = String(d).match(/ws:\/\/[^\s]+/); if (m) resolve(m[0]); });
    setTimeout(() => reject(new Error('Chrome no arrancó')), 15000);
});
const browser = new WebSocket(wsUrl);
await new Promise((r) => browser.on('open', r));
let id = 0;
const pending = new Map();
browser.on('message', (m) => { const d = JSON.parse(m); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } });
const send = (method, params = {}, sessionId) => new Promise((r) => { const i = ++id; pending.set(i, r); browser.send(JSON.stringify({ id: i, method, params, sessionId })); });
await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloads });
const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' });
const { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
const page = (method, params) => send(method, params, sessionId);
await page('Page.enable');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const js = async (expression) => {
    const answer = await page('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (answer.result?.exceptionDetails) throw new Error(`${expression}\n${answer.result.exceptionDetails.exception?.description}`);
    return answer.result.result?.value;
};
const until = async (expression, ms = 20000) => {
    const end = Date.now() + ms;
    while (Date.now() < end) {
        if (await js(expression).catch(() => false)) return;
        await sleep(150);
    }
    throw new Error(`No se cumplió: ${expression}`);
};
const go = async (url) => {
    await page('Page.navigate', { url: BASE + url });
    await sleep(300);
    await until('document.readyState === "complete"');
    await sleep(500);
};
const waitFile = async (name, ms = 30000) => {
    const file = path.join(downloads, name);
    const end = Date.now() + ms;
    while (Date.now() < end) {
        if (fs.existsSync(file) && !fs.existsSync(`${file}.crdownload`)) return file;
        await sleep(200);
    }
    throw new Error(`No se bajó ${name}`);
};

let fails = 0;
const check = (name, got, want = true) => {
    const ok = JSON.stringify(got) === JSON.stringify(want);
    if (!ok) fails++;
    console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : `: dio ${JSON.stringify(got)}, se esperaba ${JSON.stringify(want)}`}`);
};

// El .zip que se bajó: qué trae (sin descomprimirlo).
const listing = (file) => spawnSync('unzip', ['-Z1', file], { encoding: 'utf8' }).stdout.split('\n').filter(Boolean);
const NODE_URL = process.env.NODE_URL ?? '/cursos/react/nodos/3135';
const RN_URL = process.env.RN_URL ?? '/cursos/react-native/nodos/3214';

try {
    await go('/login');
    await until('document.querySelector("input[type=password]")');
    await js(`(() => { const set = (s, v) => { const f = document.querySelector(s); f.value = v; f.dispatchEvent(new Event('input', { bubbles: true })); }; set('input[name=username], input[type=text], input[name=email]', 'admin'); set('input[type=password]', 'admin123'); document.querySelector('form button[type=submit]').click(); })()`);
    await until('!location.pathname.includes("login")');

    // 1. El Taller de Vex (Herramientas): el ejemplo del editor.
    await go('/herramientas/taller-de-vex');
    await until('window.Alpine && document.querySelector("[data-test=react-zip]")?.offsetParent');
    check('el Taller de Vex tiene «Para la compu»', await js('document.querySelector("[data-test=react-zip]").textContent.trim()'), 'Para la compu');
    await js('document.querySelector("[data-test=react-zip]").click()');
    const taller = await waitFile('prismalia-mi-app.zip');
    const files = listing(taller);
    for (const f of ['package.json', 'index.html', 'vite.config.ts', 'tsconfig.json', 'src/App.tsx', 'src/main.tsx', 'puerto/rutas.js', 'puerto/vite-puerto.js', 'Abrir.bat', 'abrir.sh', 'LEEME.txt']) {
        check(`el .zip del Taller trae ${f}`, files.includes(`prismalia-mi-app/${f}`));
    }
    check('avisa cómo seguir', await js('document.querySelector("[data-test=react-tool]")?.closest("[x-data]") ? Alpine.$data(document.querySelector("[data-test=react-zip]")).status : ""').then((s) => /Abrir\.bat/.test(s)), true);

    // 2. Una micro-misión con archivos de la consigna (S03-N01: la puerta del Invernadero).
    await go(NODE_URL);
    await until('window.Alpine && document.querySelectorAll("[data-test=react-zip]").length > 0');
    const count = await js('document.querySelectorAll("[data-test=react-zip]").length');
    check('cada micro-misión de React tiene «Para la compu»', count > 0, true);
    const name = await js(`(() => { const b = [...document.querySelectorAll("[data-test=react-zip]")].find((x) => /p3/.test(x.getAttribute("x-on:click"))) ?? document.querySelectorAll("[data-test=react-zip]")[0]; b.click(); return b.getAttribute("x-on:click").match(/['"]([^'"]+)['"]/)[1]; })()`);
    const mision = await waitFile(`prismalia-${name}.zip`);
    const misionFiles = listing(mision);
    check(`el .zip de ${name} trae src/App.tsx`, misionFiles.includes(`prismalia-${name}/src/App.tsx`));
    console.log(`  ${name}: ${misionFiles.filter((f) => f.includes('/src/')).map((f) => f.split('/src/')[1]).join(', ')}`);

    // 3. React Native (R03-N06, el jefe de los Puentes): «Al celular» baja el proyecto de Expo, con el Puerto adentro.
    await go(RN_URL);
    await until('window.Alpine && document.querySelectorAll("[data-test=expo-zip]").length > 0');
    const visibles = await js('[...document.querySelectorAll("[data-test=expo-zip]")].filter((b) => getComputedStyle(b).display !== "none").length');
    check('las micro-misiones de React Native tienen «Al celular»', visibles > 0, true);
    const rn = await js(`(() => { const b = [...document.querySelectorAll("[data-test=expo-zip]")].at(-1); b.click(); return b.getAttribute("x-on:click").match(/['"]([^'"]+)['"]/)[1]; })()`);
    const carpeta = `archipielago-${rn.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase()}`;
    const celular = await waitFile(`${carpeta}.zip`);
    const celularFiles = listing(celular);
    for (const f of ['package.json', 'app.json', 'index.ts', 'App.tsx', 'tsconfig.json', 'Abrir.bat', 'abrir.sh', 'LEEME.txt']) {
        check(`el .zip de ${rn} trae ${f}`, celularFiles.includes(`${carpeta}/${f}`));
    }
    check(`el .zip de ${rn} trae el Puerto`, celularFiles.includes(`${carpeta}/puerto/conectar.js`));
} catch (error) {
    fails++;
    console.log(`✗ ${error.message}`);
} finally {
    chrome.kill();
    await sleep(500);
    fs.rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
console.log(fails ? `\n${fails} mal.` : '\nTodo bien.');
process.exit(fails ? 1 : 0);
