// Prueba del visor de escenas de las tarjetas de la landing (al pararse encima pasa las escenas, tocarla la agranda,
// las flechas y Esc andan) y del temario plegado. Sin sesión, con la plataforma local en el puerto 8123:
//   node scripts/landing/probar.mjs carpeta-para-capturas
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import WebSocket from 'ws';

const BASE = process.env.BASE ?? 'http://127.0.0.1:8123';
const SHOTS = process.argv[2] ?? null;
const profile = fs.mkdtempSync(path.join(process.env.TMPDIR ?? '/tmp', 'landing-'));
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
browser.on('message', (m) => { const d = JSON.parse(m); if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.text + ' ' + (d.params.exceptionDetails.exception?.description ?? '')); if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(JSON.stringify(d.params.args.map(a => a.value ?? a.description))); });
const ev = async (e) => (await page('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result.result.value;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = async (n) => { const { result } = await page('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); fs.writeFileSync(`${SHOTS}/${n}.jpg`, Buffer.from(result.data, 'base64')); };
await page('Page.navigate', { url: BASE + '/' }); await wait(3000);
const sel = await ev(`(() => { const v = [...document.querySelectorAll('[data-test^=scenes-]')].find(e => e.getBoundingClientRect().width > 0 && !e.closest('article').className.includes('brightness')); document.documentElement.style.scrollBehavior = 'auto'; v.scrollIntoView({block: 'center', behavior: 'instant'}); const r = v.getBoundingClientRect(); return {slug: v.dataset.test, x: r.x + r.width/2, y: r.y + r.height/2}; })()`);
console.log('visor', sel.slug); await wait(600); await shot('1-inicio');
await page('Input.dispatchMouseEvent', { type: 'mouseMoved', x: sel.x, y: sel.y }); await wait(1500);
await shot('2-hover');
await wait(3000); await shot('3-hover2');
await page('Input.dispatchMouseEvent', { type: 'mousePressed', x: sel.x, y: sel.y, button: 'left', clickCount: 1 });
await page('Input.dispatchMouseEvent', { type: 'mouseReleased', x: sel.x, y: sel.y, button: 'left', clickCount: 1 }); await wait(1200);
await shot('4-grande');
await page('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 }); await wait(800);
await shot('5-siguiente');
await page('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await wait(800);
const fold = await ev(`(() => { const b = [...document.querySelectorAll('[data-test^=fold-]')].find(e => !e.closest('article').className.includes('brightness')); b.click(); return b.dataset.test })()`);
await wait(1000); await shot('6-temario');
console.log('temario', fold, 'errores', errors);
chrome.kill(); process.exit(0);
