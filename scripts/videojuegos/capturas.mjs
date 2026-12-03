// Las capturas de cómo se ve cada juego terminado (D126, Clase 0): corre la «Solución» de una micro-misión con el robot
// de Arcadia (el mismo de probar-curso.mjs, con su reloj de mentira: sale siempre igual) y guarda el lienzo al final.
// Chrome sin ventana, contra la plataforma local (php artisan serve --port=8123, con los assets compilados):
//   node scripts/videojuegos/capturas.mjs cursos/videojuegos carpeta-de-salida R03-N07-P4@300 R05-N06-P4 …
// «@300» corta los «Eventos» a los primeros 300 cuadros (para sacar la foto en medio de la partida); «R04-N05-P4=archivo»
// juega con los eventos de ese archivo en vez de los de la prueba. Guarda <código>.png en la carpeta de salida (después
// se pasa a WebP).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import WebSocket from 'ws';

const [folderArg, outArg, ...specs] = process.argv.slice(2);
if (!folderArg || !outArg || !specs.length) {
    console.error('Uso: node scripts/videojuegos/capturas.mjs cursos/videojuegos salida/ R03-N07-P4[@cuadros] …');
    process.exit(1);
}
const folder = path.resolve(folderArg);
const out = path.resolve(outArg);
fs.mkdirSync(out, { recursive: true });
const BASE = process.env.BASE ?? 'http://127.0.0.1:8123';
const WIDTH = Number(process.env.ANCHO ?? 960);

const FIELD = { 'solución': 'solution', eventos: 'events', estado: 'state' };
const block = (text) => {
    const fenced = text.match(/^\s*(`{3,}|~{3,})[\w+-]*[ \t]*\n([\s\S]*?)\n[ \t]*\1\s*$/);
    return fenced ? fenced[2] : text.trim();
};
const lines = (t) => String(t ?? '').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('//'));

/** Los campos de la micro-misión con ese código, buscándola en los .md de la carpeta. */
function mission(code) {
    for (const file of fs.readdirSync(folder).filter((f) => f.endsWith('.md')).sort()) {
        const text = fs.readFileSync(path.join(folder, file), 'utf8');
        const start = text.indexOf(`### Micro-misión ${code} ·`);
        if (start === -1) continue;
        const lineEnd = text.indexOf('\n', start);
        const next = text.slice(lineEnd).search(/^#{2,3} /m);
        const body = text.slice(start, next === -1 ? text.length : lineEnd + next);
        const fields = {};
        for (const part of body.split(/^#### /m).slice(1)) {
            const newline = part.indexOf('\n');
            const title = part.slice(0, newline).trim().toLowerCase();
            if (FIELD[title]) fields[FIELD[title]] = block(part.slice(newline + 1).replace(/\n+$/, ''));
        }
        return fields;
    }
    return null;
}

/** Los eventos hasta el cuadro «limit» (recorta el último «cuadros N» si se pasa). */
function cut(events, limit) {
    if (!limit) return events ?? '';
    const kept = [];
    let frames = 0;
    for (const line of String(events ?? '').split('\n')) {
        const m = line.trim().match(/^cuadros\s+(\d+)$/);
        if (m) {
            const n = Math.min(Number(m[1]), limit - frames);
            if (n > 0) kept.push(`cuadros ${n}`);
            frames += n;
            if (frames >= limit) break;
        } else {
            kept.push(line);
        }
    }
    if (frames < limit) kept.push(`cuadros ${limit - frames}`);
    return kept.join('\n');
}

// ---------- Chrome
const profile = fs.mkdtempSync(path.join(process.env.TMPDIR ?? '/tmp', 'arcadia-capturas-'));
const chrome = spawn(process.env.CHROME ?? '/usr/bin/google-chrome', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--window-size=1400,1100', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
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
        await sleep(150);
    }
    throw new Error(`No se cumplió: ${expression}`);
};
const runner = 'Alpine.$data(document.querySelector("[data-test=game-tool]"))';

let bad = 0;
try {
    await page('Page.navigate', { url: `${BASE}/login` });
    await until('document.querySelector("input[type=password]")');
    await js(`(() => { const set = (s, v) => { const f = document.querySelector(s); f.value = v; f.dispatchEvent(new Event('input', { bubbles: true })); }; set('input[name=username], input[type=text], input[name=email]', 'admin'); set('input[type=password]', 'admin123'); document.querySelector('form button[type=submit]').click(); })()`);
    await until('!location.pathname.includes("login")');
    await page('Page.navigate', { url: `${BASE}/herramientas/arcadia` });
    await until(`${runner}?.editor`, 20000);
    // Al terminar la prueba la página corta el worker y el lienzo queda vacío: acá el corte espera a la foto.
    await js(`(() => { const original = Worker.prototype.terminate; window.lateWorkers = []; Worker.prototype.terminate = function () { window.lateWorkers.push(() => original.call(this)); }; })()`);

    for (const spec of specs) {
        const [first, eventsFile] = spec.split('=');
        const [code, limit] = first.split('@');
        const f = mission(code);
        if (f && eventsFile) f.events = fs.readFileSync(eventsFile, 'utf8');
        if (!f?.solution) {
            console.log(`  ✗ ${code}: no está o no tiene «Solución»`);
            bad++;
            continue;
        }
        const test = { events: cut(f.events, Number(limit) || 0), checks: lines(f.state) };
        await js(`(() => { const r = ${runner}; r.gameStop(); r.editor.setDoc(${JSON.stringify(f.solution)}); r.gameTest = ${JSON.stringify(test)}; })()`);
        await js(`(() => { window.robotError = null; ${runner}.gameCheck().catch((e) => { window.robotError = String(e?.stack ?? e); ${runner}.running = false; }); })()`);
        await sleep(100);
        await until(`! ${runner}.running`, 120000);
        const result = await js(`({ error: ${runner}.error, output: ${runner}.output, fail: window.robotError })`);
        if (result.fail || result.error) {
            console.log(`  ✗ ${spec}: ${(result.fail ?? result.output ?? '').slice(0, 400)}`);
            bad++;
            continue;
        }
        await sleep(300);
        const rect = await js(`(() => { const c = document.querySelector('[data-test=game-canvas]'); c.scrollIntoView({ block: 'center' }); const r = c.getBoundingClientRect(); return { x: r.x + scrollX + c.clientLeft, y: r.y + scrollY + c.clientTop, width: c.clientWidth, height: c.clientHeight }; })()`);
        await sleep(200);
        const shot = await page('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...rect, scale: WIDTH / rect.width } });
        const file = path.join(out, `${code}${limit ? `@${limit}` : ''}${eventsFile ? `=${path.basename(eventsFile, '.txt')}` : ''}.png`);
        fs.writeFileSync(file, Buffer.from(shot.result.data, 'base64'));
        await js('(() => { window.lateWorkers.splice(0).forEach((stop) => stop()); })()');
        console.log(`  ✓ ${spec} → ${file}`);
    }
} finally {
    browser.close();
    chrome.kill();
}
process.exit(bad ? 1 : 0);
