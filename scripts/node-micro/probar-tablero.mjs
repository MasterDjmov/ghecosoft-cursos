// Prueba en Chrome de La Central (D142), sin ventana y contra la plataforma local:
//   php artisan serve --port=8123   (con los assets compilados y node scripts/build-node-toolchain.mjs)
//   node scripts/node-micro/probar-tablero.mjs [carpeta-para-capturas]
// Entra como admin, enciende cada ejemplo, manda sus pedidos, mira la base, suma un archivo, rompe el código, lo apaga y
// lo guarda. Al final, en el ancho de un celular.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import WebSocket from 'ws';

const BASE = process.env.BASE ?? 'http://127.0.0.1:8123';
const shots = process.argv[2];
if (shots) fs.mkdirSync(shots, { recursive: true });
const work = fs.mkdtempSync(path.join(process.env.TMPDIR ?? '/tmp', 'central-'));
const chrome = spawn(process.env.CHROME ?? '/usr/bin/google-chrome', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${path.join(work, 'perfil')}`, '--no-first-run', '--window-size=1400,1100', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsUrl = await new Promise((resolve, reject) => {
    chrome.stderr.on('data', (d) => { const m = String(d).match(/ws:\/\/[^\s]+/); if (m) resolve(m[0]); });
    setTimeout(() => reject(new Error('Chrome no arrancó')), 15000);
});
const browser = new WebSocket(wsUrl);
await new Promise((r) => browser.on('open', r));
let id = 0;
const pending = new Map();
const errors = [];
browser.on('message', (m) => {
    const d = JSON.parse(m);
    if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); }
    if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text);
});
const send = (method, params = {}, sessionId) => new Promise((r) => { const i = ++id; pending.set(i, r); browser.send(JSON.stringify({ id: i, method, params, sessionId })); });
const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' });
const { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
const page = (method, params) => send(method, params, sessionId);
await page('Page.enable');
await page('Runtime.enable');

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
const shot = async (name) => {
    if (!shots) return;
    const { result } = await page('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(shots, `${name}.png`), Buffer.from(result.data, 'base64'));
};
let bad = 0;
const check = (name, got, want) => {
    const ok = want instanceof RegExp ? want.test(String(got)) : got === want;
    if (!ok) bad++;
    console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : `: dio ${JSON.stringify(got)}, se esperaba ${want instanceof RegExp ? want : JSON.stringify(want)}`}`);
};

const BOARD = '[...document.querySelectorAll("[data-test=node-board]")].find((b) => b.offsetParent)';
const inBoard = (test) => `(${BOARD}).querySelector('[data-test="${test}"]')`;
const text = (test) => js(`${inBoard(test)}.innerText`);
const open = async (key) => { await js(`document.querySelector('[data-test=node-example-${key}]').click()`); await until(`document.querySelector('[data-test=node-section-${key}]').offsetParent && (${BOARD}).querySelector('.cm-editor')`); await sleep(200); };
const status = (want) => until(`${want}.test(${inBoard('node-status')}.innerText)`, 30000);
const answers = () => js(`[...(${BOARD}).querySelectorAll('[data-test=node-answer]')].map((a) => a.innerText)`);
/** Toca el pedido número n de la lista y devuelve lo que contestó. */
const request = async (n) => {
    await js(`(${BOARD}).querySelectorAll('[data-test=node-request]')[${n}].click()`);
    await until(`Alpine.$data(${BOARD}).sending === false && Alpine.$data(${BOARD}).running === false`, 30000);
    await sleep(150);
    return (await answers())[0];
};
/** Cambia el texto del archivo abierto. */
const edit = (from, to) => js(`(() => { const d = Alpine.$data(${BOARD}); const c = (${BOARD}).querySelectorAll('.cm-content')[d.fileTab]; const v = c.cmTile?.view ?? c.cmView?.view; const t = v.state.doc.toString(); const at = t.indexOf(${JSON.stringify(from)}); v.dispatch({ changes: { from: at, to: at + ${from.length}, insert: ${JSON.stringify(to)} } }); })()`);

try {
    await go('/login');
    await until('document.querySelector("input[type=password]")');
    await js(`(() => { const set = (s, v) => { const f = document.querySelector(s); f.value = v; f.dispatchEvent(new Event('input', { bubbles: true })); }; set('input[name=username], input[type=text], input[name=email]', 'admin'); set('input[type=password]', 'admin123'); document.querySelector('form button[type=submit]').click(); })()`);
    await until('!location.pathname.includes("login")');
    await go('/herramientas/la-central');
    await js('Object.keys(localStorage).filter((k) => k.includes("node-")).forEach((k) => localStorage.removeItem(k))');
    await go('/herramientas/la-central');

    await open('servidor');
    check('un pedido enciende el servidor solo', await request(1), /200 OK[\s\S]*Hola, Kira/);
    check('el estado dice el puerto', await text('node-status'), 'Escuchando en el puerto 3000');
    check('una ruta que no existe', await request(2), /404 Not Found[\s\S]*Cannot GET \/nada/);
    await shot('1-servidor');

    await open('memoria');
    await request(2);
    check('recuerda lo que se creó', await request(0), /Queso/);
    check('la consola en vivo', await text('node-output'), /POST \/productos[\s\S]*GET \/productos/);
    check('sin nombre, 400', await request(3), /400 Bad Request/);

    await open('base');
    check('la base', await request(0), /"categoria": "Lácteos"/);
    check('la clave foránea', await request(3), /400 Bad Request[\s\S]*No existe esa categoría/);
    await js(`${inBoard('node-tab-base')}.click()`);
    await sleep(200);
    check('las tablas', await text('node-base'), /productos · 3 filas[\s\S]*Yogur/);
    check('las consultas, con el error', await text('node-base'), /INSERT INTO productos[\s\S]*foreign key constraint fails/);
    await shot('2-base');

    await open('login');
    check('entrar', await request(0), /200 OK[\s\S]*token/);
    check('sin pase, 401', await request(1), /401 Unauthorized/);
    check('con pase', await request(2), /"userId": 2/);
    check('sin permiso, 403', await request(3), /403 Forbidden/);
    await shot('3-login');

    await open('pruebas');
    await js(`${inBoard('node-start')}.click()`);
    await status('/^Terminó/');
    check('node:test', await text('node-output'), /✔ GET \/cuenta\/6\/por\/7 devuelve 42[\s\S]*ℹ pass 2/);

    await open('servidor');
    await edit('res.send(', 'res.sen(');
    check('sin guardar no cambia: el de antes sigue encendido', await request(0), /200 OK/);
    await js(`${inBoard('node-start')}.click()`);
    await status('/^Escuchando/');
    check('un error en una ruta', await request(0), /500 Internal Server Error[\s\S]*res\.sen is not a function/);
    await edit('const app = express();', 'const app = ;');
    await js(`${inBoard('node-start')}.click()`);
    await status('/^Error/');
    check('un error de escritura, con su línea', await text('node-output'), /Error de escritura en la línea 3/);
    await shot('4-error');

    await go('/herramientas/la-central');
    await open('servidor');
    check('lo escrito queda en el navegador', await js(`Alpine.$data(${BOARD}).code.includes('const app = ;')`), true);
    await js('window.confirm = () => true');
    await js(`Alpine.$data(${BOARD}).restore()`);
    await js(`${inBoard('node-add')}.click()`);
    await js(`(() => { const i = ${inBoard('node-new-name')}; i.value = 'rutas/hola.js'; i.dispatchEvent(new Event('input', { bubbles: true })); i.form.requestSubmit(); })()`);
    await sleep(300);
    check('suma un archivo', await js(`Alpine.$data(${BOARD}).files.join()`), 'index.js,pedidos.http,rutas/hola.js');

    await js(`${inBoard('practice-save')}.click()`);
    await until('location.search.includes("practica=")');
    await until(`(${BOARD})?.querySelectorAll('.cm-editor').length === 3`);
    check('guardado, con sus tres archivos', await js(`Alpine.$data(${BOARD}).files.join()`), 'index.js,pedidos.http,rutas/hola.js');
    check('y se enciende', await request(1), /Hola, Kira/);
    await js(`Alpine.$data(${BOARD}).stop()`);
    check('apagado', await text('node-status'), 'Apagado');

    await page('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await go('/herramientas/la-central');
    check('en el celular no se desborda', await js('document.documentElement.scrollWidth <= innerWidth'), true);
    await shot('5-celular');
    check('sin errores en la página', errors.join('\n'), '');
} catch (error) {
    bad++;
    console.log(`✗ ${error.message}\n${errors.join('\n')}`);
    await shot('falla');
} finally {
    browser.close();
    chrome.kill();
}
console.log(bad ? `${bad} con problemas` : 'Todo OK');
process.exit(bad ? 1 : 0);
