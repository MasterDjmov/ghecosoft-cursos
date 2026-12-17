// Prueba en Chrome de las micro-misiones de un nodo del curso de Node (D142), sin ventana y contra la plataforma local, con el
// curso importado (php artisan app:import-course cursos/node --apply) y los assets compilados:
//   php artisan serve --port=8123
//   NODE_URL=/cursos/node/nodos/1 node scripts/node-micro/probar-nodo.mjs R00-N01 [carpeta-para-capturas]
// Con la dirección y el código de un nodo que el admin todavía no terminó: corre el ejemplo en solapas y después, en cada
// micro-misión, ejecuta el código inicial (no tiene que superarse), mira los archivos y los pedidos, escribe la solución del
// .md y la supera.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import WebSocket from 'ws';

const BASE = process.env.BASE ?? 'http://127.0.0.1:8123';
const CODE = process.argv[2];
const shots = process.argv[3];
if (shots) fs.mkdirSync(shots, { recursive: true });
const work = fs.mkdtempSync(path.join(process.env.TMPDIR ?? '/tmp', 'node-nodo-'));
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

const url = process.env.NODE_URL;
if (! url || ! /^[RS]\d+-N\d+$/.test(CODE ?? '')) throw new Error('Uso: NODE_URL=/cursos/node/nodos/… node scripts/node-micro/probar-nodo.mjs R00-N01 [carpeta]');
const course = fs.readdirSync('cursos/node').filter((f) => f.endsWith('.md')).map((f) => fs.readFileSync(`cursos/node/${f}`, 'utf8')).join('\n');
const part = (code, title) => course.split(new RegExp(`^### Micro-misión ${code} .*$`, 'm'))[1].split(`#### ${title}\n`)[1]?.match(/```[a-z]*\n([\s\S]*?)\n```/)?.[1];
// El editor de la micro-misión que toca (el componente codeRunner que tiene la ayuda abajo).
const RUNNER = '[...document.querySelectorAll("[data-test=js-board]")].map((b) => b.closest("[x-data^=codeRunner]")).find((r) => r.querySelector("[data-test=step-help]"))';
const data = (expression) => js(`(() => { const d = Alpine.$data(${RUNNER}); return ${expression}; })()`);
const run = async () => {
    await js(`(() => { const d = Alpine.$data(${RUNNER}); d.run(); })()`);
    await until(`(() => { const d = Alpine.$data(${RUNNER}); return ! d.running && d.output !== null; })()`, 60000);
    await sleep(200);
};

try {
    await go('/login');
    await until('document.querySelector("input[type=password]")');
    await js(`(() => { const set = (s, v) => { const f = document.querySelector(s); f.value = v; f.dispatchEvent(new Event('input', { bubbles: true })); }; set('input[name=username], input[type=text], input[name=email]', 'admin'); set('input[type=password]', 'admin123'); document.querySelector('form button[type=submit]').click(); })()`);
    await until('!location.pathname.includes("login")');
    await go(url);
    await until('window.Alpine && document.querySelector("[data-test=js-board]")');
    await js('document.querySelector("[data-test=theory] > button")?.click()');
    const EXAMPLE = 'document.querySelector("[data-test=theory] [data-test=js-board]")?.closest("[x-data^=codeRunner]")';
    if (await js(`!!${EXAMPLE}`)) {
        await until(`Alpine.$data(${EXAMPLE}).editor`);
        await js(`(() => { Alpine.$data(${EXAMPLE}).run(); })()`);
        await until(`(() => { const d = Alpine.$data(${EXAMPLE}); return ! d.running && d.output !== null; })()`, 60000);
        check('el ejemplo corre entero, con sus pedidos', await js(`Alpine.$data(${EXAMPLE}).matches`), true);
        await js(`${EXAMPLE}.scrollIntoView({ block: 'center' })`);
        await shot(`${CODE}-ejemplo`);
    }
    const total = [...course.matchAll(new RegExp(`^### Micro-misión ${CODE}-P\\d+ `, 'gm'))].length;
    for (let n = await js('document.querySelectorAll("[data-test=step-done]").length') + 1; n <= total; n++) {
        const code = `${CODE}-P${n}`;
        // El editor de esta misión, y no el de la anterior: todavía no se ejecutó nada en él.
        await until(`(${RUNNER}) && Alpine.$data(${RUNNER}).editor && Alpine.$data(${RUNNER}).output === null && !Alpine.$data(${RUNNER}).running`, 60000);
        await sleep(400);
        await js(`(${RUNNER}).scrollIntoView({ block: 'start' })`);
        await run();
        check(`${code}: con el código inicial no se supera`, await data('d.matches !== true'), true);
        check(`${code}: se ven sus archivos y pedidos`, await js(`(${RUNNER}).querySelectorAll('[data-test=js-file]').length`), await data('Object.keys(d.jsFiles).length'));
        await shot(`${code}-inicial`);
        await js(`Alpine.$data(${RUNNER}).editor.setDoc(${JSON.stringify(part(code, 'Solución'))})`);
        await run();
        check(`${code}: con la solución da la salida`, await data('d.matches'), true);
        await until('[...document.querySelectorAll("[data-test=step-success]")].some((e) => e.offsetParent)');
        await shot(`${code}-superada`);
        await js('[...document.querySelectorAll("[data-test=step-next]")].find((b) => b.offsetParent).click()');
        await sleep(1800);
    }
    await page('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await sleep(500);
    check('en el celular no se sale de ancho', await js('document.documentElement.scrollWidth <= innerWidth + 1'), true);
    check('sin errores en la página', errors.join('\n'), '');
} catch (e) {
    bad++;
    console.log('✗ ' + (e.stack ?? e) + '\n' + errors.join('\n'));
    await shot('error');
} finally {
    browser.close();
    chrome.kill();
    process.exit(bad ? 1 : 0);
}
