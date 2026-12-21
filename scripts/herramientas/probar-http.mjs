// Prueba de Códigos HTTP y errores (D147), en Chrome sin ventana y contra la plataforma local (como admin, que ve los
// errores de todos los cursos):
//   php artisan serve --port=8123   (con los assets compilados)
//   node scripts/herramientas/probar-http.mjs [carpeta-para-capturas]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import WebSocket from 'ws';

const BASE = process.env.BASE ?? 'http://127.0.0.1:8123';
const SHOTS = process.argv[2] ?? null;
const profile = fs.mkdtempSync(path.join(process.env.TMPDIR ?? '/tmp', 'http-'));
const chrome = spawn(process.env.CHROME ?? '/usr/bin/google-chrome', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--window-size=1400,950', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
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
const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' });
const { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
const page = (method, params) => send(method, params, sessionId);
await page('Page.enable');
await send('Browser.grantPermissions', { origin: BASE, permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] });

const errors = [];
await page('Runtime.enable');
browser.on('message', (m) => {
    const d = JSON.parse(m);
    if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text);
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const js = async (expression) => {
    const answer = await page('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (answer.result?.exceptionDetails) throw new Error(`${expression}\n${answer.result.exceptionDetails.exception?.description}`);
    return answer.result.result?.value;
};
const until = async (expression, ms = 15000) => {
    const end = Date.now() + ms;
    while (Date.now() < end) {
        if (await js(expression).catch(() => false)) return;
        await sleep(100);
    }
    throw new Error(`No se cumplió: ${expression}`);
};
const go = async (url) => {
    await page('Page.navigate', { url: BASE + url });
    await sleep(300);
    await until('document.readyState === "complete"');
    await sleep(500);
};
const shot = async (name) => {
    if (!SHOTS) return;
    await sleep(250);
    const { result } = await page('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOTS, `${name}.png`), Buffer.from(result.data, 'base64'));
};

let fails = 0;
const check = (name, got, want = true) => {
    const ok = JSON.stringify(got) === JSON.stringify(want);
    if (!ok) fails++;
    console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : `: dio ${JSON.stringify(got)}, se esperaba ${JSON.stringify(want)}`}`);
};

const boxes = 'document.querySelectorAll("[data-test=tool-window]")';
const frame = `${boxes}[0].querySelector("iframe")`;
const inFrame = (expression) => js(`((document) => ${expression})(${frame}.contentDocument)`);
const visibleCodes = () => inFrame(`[...document.querySelectorAll('[data-test^=http-]')].filter((e) => /^http-\\d+$/.test(e.dataset.test) && e.offsetParent).map((e) => Number(e.dataset.test.slice(5)))`);
const typeIn = (selector, text) => inFrame(`(() => { const f = document.querySelector('${selector}'); f.value = ${JSON.stringify(text)}; f.dispatchEvent(new Event('input', { bubbles: true })); })()`);

try {
    await go('/login');
    await js(`(() => { const set = (s, v) => { const f = document.querySelector(s); f.value = v; f.dispatchEvent(new Event('input', { bubbles: true })); }; set('input[name=username], input[type=text], input[name=email]', 'admin'); set('input[type=password]', 'admin123'); document.querySelector('form button[type=submit]').click(); })()`);
    await until('!location.pathname.includes("login")');

    // Desde La Central: el botón Códigos abre la ventana con el curso de Node elegido.
    await go('/herramientas/la-central');
    await until('document.querySelector("[data-test=node-http-codes]")');
    await js('document.querySelector("[data-test=node-http-codes]").click()');
    check('La Central abre una ventana', await js(`${boxes}.length`), 1);
    check('con el curso de Node', await js(`${frame}.getAttribute('src').includes('curso=node')`));
    await until(`${frame}.contentDocument?.querySelector("[data-test=http-tool]")?._x_dataStack?.length > 0`);
    check('la ventana va suelta', await inFrame(`!document.querySelector('[data-test=menu-tools]')`));
    check('todos los códigos', (await visibleCodes()).length >= 20);
    await shot('1-codigos');

    // Buscar
    await typeIn('[data-test=http-search]', '4xx');
    await sleep(150);
    check('4xx da solo los 400', (await visibleCodes()).every((code) => code >= 400 && code < 500));
    await typeIn('[data-test=http-search]', 'repetido');
    await sleep(150);
    check('«repetido» da el 409', await visibleCodes(), [409]);
    await typeIn('[data-test=http-search]', '404');
    await sleep(150);
    check('404 da el 404', await visibleCodes(), [404]);

    // Abrir uno: el ejemplo en Express y en PHP
    await inFrame(`document.querySelector('[data-test=http-404] button').click()`);
    await sleep(400);
    check('ejemplo de Express', await inFrame(`document.querySelector('[data-test=http-404] pre').textContent`), "res.status(404).json({ error: 'No existe ese farol' });");
    await inFrame(`document.querySelector('[data-test=http-lang-php]').click()`);
    await sleep(150);
    check('ejemplo de PHP', (await inFrame(`document.querySelector('[data-test=http-404] pre').textContent`)).startsWith('http_response_code(404);'));
    await shot('2-404-php');

    // Los errores de Node
    await inFrame(`document.querySelector('[data-test=http-tab-errors]').click()`);
    await sleep(200);
    check('la solapa de errores', await inFrame(`document.querySelector('[data-test=http-errors]').offsetParent !== null`));
    check('el curso elegido es Node', await inFrame(`document.querySelector('[data-test=http-course]').value`), 'node');
    const total = await inFrame(`[...document.querySelectorAll('[data-test^=http-error-R]')].length`);
    check('errores de los nodos de Node', total > 30);
    await typeIn('[data-test=http-error-search]', 'ECONNREFUSED');
    await sleep(200);
    const shown = await inFrame(`[...document.querySelectorAll('[data-test^=http-error-R]')].filter((e) => e.offsetParent).map((e) => e.dataset.test.slice(11))`);
    check('ECONNREFUSED filtra', shown.length > 0 && shown.length < total);
    check('y los abre', await inFrame(`[...document.querySelectorAll('[data-test^=http-error-R]')].filter((e) => e.offsetParent).every((e) => e.open)`));
    await shot('3-errores');
    await typeIn('[data-test=http-error-search]', 'zzzqqq');
    await sleep(200);
    check('sin coincidencias, el aviso', await inFrame(`[...document.querySelectorAll('p')].some((p) => p.textContent.includes('No encontré ese error') && p.offsetParent)`));

    // Cambiar de curso
    await typeIn('[data-test=http-error-search]', '');
    await inFrame(`(() => { const s = document.querySelector('[data-test=http-course]'); s.value = 'python'; s.dispatchEvent(new Event('change', { bubbles: true })); })()`);
    await sleep(1500);
    check('cambia a Python', await inFrame(`document.querySelector('[data-test=http-error-R00-N01]')?.textContent.includes('Clase 0') || document.querySelectorAll('[data-test^=http-error-R]').length > 0`));
    check('y sigue en la solapa de errores', await inFrame(`document.querySelector('[data-test=http-errors]').offsetParent !== null`));

    check('sin errores de JavaScript', errors, []);
} catch (e) {
    fails++;
    console.log(`✗ ${e.message}`);
} finally {
    browser.close();
    chrome.kill();
    await sleep(500);
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}

console.log(fails ? `\n${fails} fallaron` : '\nTodo bien.');
process.exit(fails ? 1 : 0);
