// El alcance de cada curso en PDF (D136), en Chrome sin ventana y contra la plataforma local:
//   APP_URL=http://127.0.0.1:8123 php artisan serve --port=8123   (con los assets compilados)
//   node scripts/alcance/pdf.mjs carpeta/ [slug …]
// Entra como admin, abre Admin → Cursos → Alcance de cada curso y lo guarda como carpeta/<slug>.pdf (A4, con fondos).
// Sin slugs, todos los cursos (los de inglés no tienen alcance). Lo mismo que tocar «Guardar como PDF» en el navegador.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import WebSocket from 'ws';

const BASE = process.env.BASE ?? 'http://127.0.0.1:8123';
const OUT = process.argv[2];
const SLUGS = process.argv.slice(3);
if (!OUT) { console.error('Uso: node scripts/alcance/pdf.mjs carpeta/ [slug …]'); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });
const profile = fs.mkdtempSync(path.join(process.env.TMPDIR ?? '/tmp', 'alcance-'));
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


const login = async (user, pass) => {
    await go('/login');
    await js(`(() => { const set = (s, v) => { const f = document.querySelector(s); f.value = v; f.dispatchEvent(new Event('input', { bubbles: true })); }; set('input[name=username], input[type=text], input[name=email]', '${user}'); set('input[type=password]', '${pass}'); document.querySelector('form button[type=submit]').click(); })()`);
    await until('!location.pathname.includes("login")');
};

await login(process.env.ADMIN_USER ?? 'admin', process.env.ADMIN_PASS ?? 'admin123');
await go('/admin/cursos');
const courses = await js(`[...document.querySelectorAll('a[href*="/alcance"]')].map((a) => a.getAttribute('href'))`);
let done = 0;
for (const href of courses) {
    const slug = href.split('/').at(-2);
    if (SLUGS.length && !SLUGS.includes(slug)) continue;
    await go(new URL(href, BASE).pathname);
    const title = await js('document.title');
    await until(`[...document.images].every((i) => i.complete)`, 60000);
    await sleep(300);
    const { result } = await page('Page.printToPDF', { printBackground: true, preferCSSPageSize: true, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0 });
    const file = path.join(OUT, `${slug}.pdf`);
    fs.writeFileSync(file, Buffer.from(result.data, 'base64'));
    console.log(`✓ ${title} → ${file}`);
    done++;
}
if (errors.length) console.log('Errores de la página:', errors);
browser.close();
chrome.kill();
process.exit(done ? 0 : 1);
