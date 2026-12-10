// Capturas del árbol de cada curso (como admin), para revisar que ramas, nombres y nodos no se pisen:
//   php artisan serve --port=8123   (con los assets compilados)
//   node scripts/arbol/capturas.mjs carpeta/ [python c ensamblador …]
// Por cada curso deja dos capturas: el árbol entero y acercado al medio (con la rueda del mouse).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import WebSocket from 'ws';

const BASE = process.env.BASE ?? 'http://127.0.0.1:8123';
const [SHOTS, ...wanted] = process.argv.slice(2);
if (!SHOTS) {
    console.error('Uso: node scripts/arbol/capturas.mjs carpeta/ [curso …]');
    process.exit(1);
}
fs.mkdirSync(SHOTS, { recursive: true });
const courses = wanted.length ? wanted : ['python', 'c', 'cpp', 'java', 'php', 'html', 'ensamblador', 'javascript', 'typescript', 'csharp', 'videojuegos', 'react'];

const profile = fs.mkdtempSync(path.join(process.env.TMPDIR ?? '/tmp', 'arbol-'));
const chrome = spawn(process.env.CHROME ?? '/usr/bin/google-chrome', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--window-size=1600,1000', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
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
await page('Runtime.enable');
await page('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1000, deviceScaleFactor: 1, mobile: false });

const errors = [];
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
    const { result } = await page('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOTS, `${name}.png`), Buffer.from(result.data, 'base64'));
};

try {
    await go('/login');
    await js(`(() => { const set = (s, v) => { const f = document.querySelector(s); f.value = v; f.dispatchEvent(new Event('input', { bubbles: true })); }; set('input[name=username], input[type=text], input[name=email]', 'admin'); set('input[type=password]', 'admin123'); document.querySelector('form button[type=submit]').click(); })()`);
    await until('!location.pathname.includes("login")');

    for (const course of courses) {
        await go(`/admin/cursos/${course}/arbol?vista=tree`);
        await until('document.querySelector("canvas")').catch(async (e) => { await shot(`${course}-error`); console.log(errors); throw e; });
        await js('document.querySelector("canvas").scrollIntoView({ block: "start" })');
        await sleep(1500); // zoomToFit tarda 500 ms
        await shot(`${course}-entero`);

        // Acercar al medio del lienzo con la rueda.
        const box = await js('(() => { const r = document.querySelector("canvas").getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()');
        for (let i = 0; i < 2; i++) {
            await page('Input.dispatchMouseEvent', { type: 'mouseWheel', x: box.x, y: box.y, deltaX: 0, deltaY: -300 });
            await sleep(150);
        }
        await sleep(800);
        await shot(`${course}-cerca`);
        console.log(`✓ ${course}`);
    }
    if (errors.length) console.log('Errores de JavaScript:', errors);
} finally {
    browser.close();
    chrome.kill();
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
}
process.exit(errors.length ? 1 : 0);
