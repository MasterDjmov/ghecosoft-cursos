// Prueba del botón «Flotante» del tablero del Gólem (D110): saca el tablero a la ventana flotante aunque los botones se vean,
// y la cruz la cierra. En Chrome sin ventana, contra la plataforma local:
//   php artisan serve --port=8123   (con los assets compilados)
//   node scripts/asm8086/probar-flotante.mjs [carpeta-para-capturas]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import WebSocket from 'ws';

const BASE = process.env.BASE ?? 'http://127.0.0.1:8123';
const SHOTS = process.argv[2];
const profile = fs.mkdtempSync(path.join(process.env.TMPDIR ?? '/tmp', 'mispracticas-'));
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
try {
    await go('/login');
    await js(`(() => { const set = (s, v) => { const f = document.querySelector(s); f.value = v; f.dispatchEvent(new Event('input', { bubbles: true })); }; set('input[name=username], input[type=text], input[name=email]', 'admin'); set('input[type=password]', 'admin123'); document.querySelector('form button[type=submit]').click(); })()`);
    await until('!location.pathname.includes("login")');
    await go('/herramientas/golem-8086');
    await until('!!document.querySelector("[data-test=asm-dock-pin]")');
    const dockShown = () => js('getComputedStyle(document.querySelector("[data-test=asm-dock]")).display !== "none"');
    check('sin tocar nada, no flota', await dockShown(), false);
    await js('document.querySelector("[data-test=asm-dock-pin]").click()');
    await sleep(600);
    check('con «Flotante», flota', await dockShown(), true);
    check('y viene compacta, como en las micro-misiones', await js('getComputedStyle(document.querySelector("[data-test=asm-dock-panels]")).display !== "none"'), false);
    await js('document.querySelector("[data-test=asm-step]").click()');
    await sleep(800);
    await shot('flotante');
    await js('document.querySelector("[data-test=asm-dock-unpin]").click()');
    await sleep(600);
    check('la cruz la cierra', await dockShown(), false);

    // En la teoría completa de un nodo (adentro de un .panel con backdrop-blur y de un x-collapse) la ventana flotante
    // tiene que verse en la pantalla, no quedar pegada al fondo de la teoría.
    const nodo = process.env.NODE_URL ?? '/cursos/ensamblador/nodos/1358';
    await go(nodo);
    await until('!!document.querySelector("[data-test=theory] button")');
    await js('document.querySelector("[data-test=theory] button").click()');
    await sleep(800);
    const pin = '[data-test=theory] [data-test=asm-dock-pin]';
    await until(`!!document.querySelector("${pin}")`);
    await js(`document.querySelector("${pin}").scrollIntoView({ block: 'center' })`);
    await sleep(400);
    await js(`document.querySelector('[data-test=theory] [data-test=asm-step]').click()`);
    await sleep(500);
    await js(`document.querySelector("${pin}").click()`);
    await sleep(700);
    const enPantalla = () => js(`(() => {
        const d = [...document.querySelectorAll('[data-test=asm-dock]')].find((e) => getComputedStyle(e).display !== 'none');
        if (!d) return 'no se muestra';
        const r = d.getBoundingClientRect();
        return r.top >= 0 && r.bottom <= innerHeight + 1 && r.height > 20 ? true : 'fuera: ' + Math.round(r.top) + '..' + Math.round(r.bottom) + ' de ' + innerHeight;
    })()`);
    check('teoría: con «Flotante», se ve en la pantalla', await enPantalla(), true);
    // y bajando hasta que los botones queden abajo, aparece sola (paso a paso de una en una sin bajar)
    await js(`document.querySelector("[data-test=asm-dock-unpin]")?.click()`);
    await sleep(400);
    await js(`(() => { const b = document.querySelector("${pin}").parentElement.getBoundingClientRect(); scrollBy(0, b.top - innerHeight - 120); })()`);
    await sleep(800);
    check('teoría: con los botones abajo, aparece sola en la pantalla', await enPantalla(), true);
    await shot('flotante-teoria');
    check('sin errores de JavaScript', errors, []);
} finally { chrome.kill(); }
process.exit(fails ? 1 : 0);
