// Prueba en Chrome de la terminal de Git y de La Encuadernadora (D143), sin ventana y contra la plataforma local:
//   php artisan serve --port=8123   (con los assets compilados)
//   node scripts/git-micro/probar-tablero.mjs [carpeta-para-capturas]
// Entra como admin y escribe comandos: guarda un commit con el editor, mira los tres lugares, recarga y sigue todo ahí,
// resuelve un conflicto, y sube y trae con Ada. Al final, en el ancho de un celular.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import WebSocket from 'ws';

const BASE = process.env.BASE ?? 'http://127.0.0.1:8123';
const shots = process.argv[2];
if (shots) fs.mkdirSync(shots, { recursive: true });
const work = fs.mkdtempSync(path.join(process.env.TMPDIR ?? '/tmp', 'forja-'));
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

try {
    await go('/login');
    await until('document.querySelector("input[type=password]")');
    await js(`(() => { const set = (s, v) => { const f = document.querySelector(s); f.value = v; f.dispatchEvent(new Event('input', { bubbles: true })); }; set('input[name=username], input[type=text], input[name=email]', 'admin'); set('input[type=password]', 'admin123'); document.querySelector('form button[type=submit]').click(); })()`);
    await until('!location.pathname.includes("login")');
    await go('/herramientas/encuadernadora');
    await until(`window.Alpine && (${BOARD})?.dataset.ready === 'true'`);
    check('está en el menú de Herramientas', await js('!!document.querySelector("[data-test=menu-git-tool]")'), true);

    await type('git status');
    check('sin git init, avisa como Git', await text('git-screen'), /fatal: not a git repository/);
    await type('git init');
    await type('nano cuento.txt');
    await write('Había una vez');
    check('la carpeta muestra el archivo nuevo', await text('git-folder'), /cuento\.txt — Git no lo sigue/);
    await type('git add cuento.txt');
    check('la mesa, lo preparado', await text('git-table'), /cuento\.txt — nuevo/);
    await shot('1-tres-lugares');
    await type('git commit');
    await write('Empiezo el cuento');
    check('el commit, con su editor', await text('git-screen'), /\[main \(root-commit\) [0-9a-f]{7}\] Empiezo el cuento/);
    const before = await text('git-places');
    await go('/herramientas/encuadernadora');
    await until(`window.Alpine && (${BOARD})?.dataset.ready === 'true'`);
    check('al volver, está todo igual (hasta los hashes)', await text('git-places'), before);

    await open('ramas');
    await type('git merge final-feliz');
    check('el merge choca', await text('git-screen'), /CONFLICT \(content\)/);
    check('la carpeta avisa el conflicto', await text('git-places'), /medio de un merge[\s\S]*en conflicto/);
    await type('nano cuento.txt');
    check('el editor trae las marcas', await js(`${inBoard('git-editor')}.querySelector('textarea').value`), /<<<<<<< HEAD/);
    await shot('2-conflicto');
    await write('Había una vez un tejón.\nY el viento le devolvió las hojas.');
    await type('git add cuento.txt');
    await type('git commit -m "Junto los dos finales"');
    await click('git-tab-tree');
    check('el árbol tiene los 4 commits', await js(`${inBoard('git-tree')}.querySelectorAll('[data-test=git-commit]').length`), 4);
    await shot('3-arbol');

    await open('ada');
    await type('echo "mío" > mio.txt');
    await type('git add .');
    await type('git commit -m "Lo mío"');
    await click('git-act');
    await type('git push');
    check('Ada subió antes: el push se rechaza', await text('git-screen'), /! \[rejected\]/);
    await type('git pull --no-rebase');
    await type('git push');
    await click('git-tab-hub');
    check('GitHub tiene lo de los dos', await text('git-hub'), /Agrego una hoja[\s\S]*Lo mío|Lo mío[\s\S]*Agrego una hoja/);
    await shot('4-github');
    await click('git-sit-ada');
    await type('git pull');
    check('en la compu de Ada, lo trae', await text('git-screen'), /Fast-forward/);
    await click('git-tab-tree');

    await page('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await sleep(400);
    check('en el celular no se desborda', await js('document.documentElement.scrollWidth <= 391'), true);
    await js(`(${BOARD}).scrollIntoView()`);
    await shot('5-celular');
    check('sin errores en la consola', errors.join('\n'), '');
} catch (e) {
    bad++;
    console.error(e);
} finally {
    chrome.kill();
}
console.log(bad ? `\n${bad} mal` : '\nTodo bien');
process.exit(bad ? 1 : 0);
