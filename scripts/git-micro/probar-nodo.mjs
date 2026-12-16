// Prueba en Chrome de las micro-misiones del curso de Git (D143, fase 1), sin ventana y contra la plataforma local, con el
// curso importado (php artisan app:import-course cursos/git/ --apply):
//   php artisan serve --port=8123   (con los assets compilados)
//   NODE_URL=/cursos/git/nodos/1 node scripts/git-micro/probar-nodo.mjs R00-N01 [carpeta-para-capturas]
// Con la dirección y el código de un nodo que el admin todavía no terminó: toma la micro-misión que toca, y su solución, del
// .md. Como admin: el ejemplo en vivo, la lista que se tilda sola, Comprobar antes de tiempo, que al
// recargar siga todo, superarla y el ancho de un celular.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import WebSocket from 'ws';

const BASE = process.env.BASE ?? 'http://127.0.0.1:8123';
const CODE = process.argv[2];
const shots = process.argv[3];
if (shots) fs.mkdirSync(shots, { recursive: true });
const work = fs.mkdtempSync(path.join(process.env.TMPDIR ?? '/tmp', 'git-nodo-'));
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

const BOARD = '[...document.querySelectorAll("[data-test=git-board]")].find((b) => b.offsetParent)';
const inBoard = (test) => `(${BOARD}).querySelector('[data-test="${test}"]')`;
const text = (test) => js(`${inBoard(test)}.innerText`);
const click = async (test) => { await js(`${inBoard(test)}.click()`); await sleep(120); };
const type = async (line) => {
    await js(`(() => { const i = ${inBoard('git-line')}; i.value = ${JSON.stringify(line)}; i.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    await click('git-send');
};
const write = async (content) => {
    await until(inBoard('git-editor'));
    await js(`${inBoard('git-editor')}.querySelector('textarea').value = ${JSON.stringify(content)}`);
    await click('git-editor-save');
};
const open = async (key) => { await js(`document.querySelector('[data-test=git-example-${key}]').click()`); await until(`(${BOARD})?.dataset.ready === 'true' && document.querySelector('[data-test=git-section-${key}]').offsetParent`); await sleep(200); };

const url = process.env.NODE_URL;
if (! url || ! /^R\d+-N\d+$/.test(CODE ?? '')) throw new Error('Uso: NODE_URL=/cursos/git/nodos/… node scripts/git-micro/probar-nodo.mjs R00-N01 [carpeta]');
const course = fs.readdirSync('cursos/git').filter((f) => f.endsWith('.md')).map((f) => fs.readFileSync(`cursos/git/${f}`, 'utf8')).join('\n');
/** Los comandos de la solución de una micro-misión, del .md. */
const solution = (code) => course.split(new RegExp(`^### .*${code}\\b.*$`, 'm'))[1].split('#### Solución')[1].match(/```[a-z]*\n([\s\S]*?)\n```/)[1].split('\n');
// El tablero de la micro-misión a la vista (el del ejemplo no tiene objetivos).
const HOST = '[...document.querySelectorAll("[data-test=git-goals]")].find((g) => g.offsetParent)?.parentElement';
const here = (test) => `(${HOST}).querySelector('[data-test="${test}"]')`;
/** Los botones de GitHub y los de otra persona se tocan, como el alumno. */
const press = async (line) => {
    const [, what, rest] = line.match(/^(github|botón): (.*)$/);
    const button = what === 'botón' ? 'git-press' : rest.startsWith('fork') ? 'git-fork' : rest.startsWith('pull request') ? 'git-propose' : 'git-merge-pull';
    if (what === 'github') await js(`${here('git-tab-hub')}.click()`);
    await sleep(250);
    const visible = `[...(${HOST}).querySelectorAll('[data-test="${button}"]')].find((b) => b.offsetParent && ! b.disabled)`;
    check(`se ve el botón de «${line}»`, await js(`!!${visible}`), true);
    await shot(`boton-${button}`);
    await js(`${visible}.click()`);
    await sleep(300);
};
const run = async (line) => {
    if (/^(github|botón):/.test(line)) return press(line);
    await js(`(() => { const i = ${here('git-line')}; i.value = ${JSON.stringify(line)}; i.dispatchEvent(new Event('input', { bubbles: true })); ${here('git-send')}.click(); })()`);
    await sleep(250);
};
const goals = () => js(`${here('git-goals')}.innerText`);

try {
    await go('/login');
    await until('document.querySelector("input[type=password]")');
    await js(`(() => { const set = (s, v) => { const f = document.querySelector(s); f.value = v; f.dispatchEvent(new Event('input', { bubbles: true })); }; set('input[name=username], input[type=text], input[name=email]', 'admin'); set('input[type=password]', 'admin123'); document.querySelector('form button[type=submit]').click(); })()`);
    await until('!location.pathname.includes("login")');
    await go(url);
    await until('window.Alpine && document.querySelector("[data-test=git-board]")');
    // La teoría arranca cerrada: el ejemplo está adentro.
    await js('document.querySelector("[data-test=theory] > button").click()');
    const EXAMPLE = 'document.querySelector("[data-test=theory] [data-test=git-board]")';
    await until(`${EXAMPLE}?.offsetParent && ${EXAMPLE}.dataset.ready === "true"`);
    await sleep(800);
    await js(`${EXAMPLE}.scrollIntoView({ block: "center" })`);
    check('el ejemplo se corre solo y a la vista', await js(`${EXAMPLE}.querySelector("[data-test=git-screen]").innerText`), /git init[\s\S]*git commit/);
    await shot('1-ejemplo');

    await js(`(${HOST}).scrollIntoView({ block: 'center' })`);
    await until(`${here('git-board')}.dataset.ready === 'true'`);
    check('muestra los objetivos, sin cumplir', await goals(), /○/);
    await js(`${here('git-check')}.click()`);
    await sleep(800);
    check('Comprobar antes de tiempo dice qué falta', await js(`(${HOST}).querySelector('[data-test=step-mismatch]')?.offsetParent !== null`), true);
    await shot('2-falta');
    await run('git status');
    check('la terminal contesta como Git', await js(`${here('git-screen')}.innerText`), /git status\n+\S/);
    await go(url);
    await js(`(${HOST}).scrollIntoView({ block: 'center' })`);
    await until(`${here('git-board')}.dataset.ready === 'true'`);
    check('al recargar, sigue lo escrito', await js(`${here('git-screen')}.innerText`), /git status/);
    await page('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await sleep(500);
    check('en el celular no se sale de ancho', await js('document.documentElement.scrollWidth <= innerWidth + 1'), true);
    await js(`(${HOST}).scrollIntoView({ block: 'start' })`);
    await shot('3-celular');
    await page('Emulation.clearDeviceMetricsOverride');
    const step = `${CODE}-P${await js('document.querySelectorAll("[data-test=step-done]").length') + 1}`;
    for (const line of solution(step)) await run(line.replace(/ +$/, ''));
    await until('[...document.querySelectorAll("[data-test=step-success]")].some((e) => e.offsetParent)');
    check(`${step}: al cumplirse, se supera sola`, await goals(), /^(?![\s\S]*○)[\s\S]*✔/);
    await sleep(400);
    await shot('4-superada');
    check('sin errores de JavaScript', errors.join('\n'), '');
} catch (e) {
    console.error(e);
    await shot('error');
    bad++;
} finally {
    browser.close();
    chrome.kill();
    process.exit(bad ? 1 : 0);
}
