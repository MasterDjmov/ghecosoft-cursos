// Prueba de «Bajar para la compu» (D126, fase 6), en Chrome sin ventana y contra la plataforma local:
//   php artisan serve --port=8123   (con los assets compilados y scripts/build-sdl3-kit.sh corrido)
//   node scripts/videojuegos/probar-zip.mjs [juego.c …]
// Entra como admin a Herramientas → Juegos con SDL3 y baja el .zip de Linux y el de Windows con los botones (el Pong del
// editor y, si se pasan, otros juegos). Después, en esta compu: descomprime, revisa lo que trae, corre jugar.sh (compila
// con el SDL3 del .zip y abre el juego unos segundos, sin pantalla) y, para Windows, compila con mingw igual que
// Jugar.bat y lo abre con wine (si están x86_64-w64-mingw32-gcc y wine).
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import WebSocket from 'ws';

const BASE = process.env.BASE ?? 'http://127.0.0.1:8123';
const extra = process.argv.slice(2);
const work = fs.mkdtempSync(path.join(process.env.TMPDIR ?? '/tmp', 'arcadia-zip-'));
const downloads = path.join(work, 'bajados');
fs.mkdirSync(downloads);
const chrome = spawn(process.env.CHROME ?? '/usr/bin/google-chrome', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${path.join(work, 'perfil')}`, '--no-first-run', '--window-size=1400,1100', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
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
await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloads });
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
const waitFile = async (name, ms = 30000) => {
    const file = path.join(downloads, name);
    const end = Date.now() + ms;
    while (Date.now() < end) {
        if (fs.existsSync(file) && !fs.existsSync(`${file}.crdownload`)) return file;
        await sleep(200);
    }
    throw new Error(`No se bajó ${name}`);
};

let fails = 0;
const check = (name, got, want = true) => {
    const ok = JSON.stringify(got) === JSON.stringify(want);
    if (!ok) fails++;
    console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : `: dio ${JSON.stringify(got)}, se esperaba ${JSON.stringify(want)}`}`);
};
const sh = (command, args, options = {}) => spawnSync(command, args, { encoding: 'utf8', ...options });
const has = (command) => sh('sh', ['-c', `command -v ${command}`]).status === 0;
const games = [];

try {
    await go('/login');
    await until('document.querySelector("input[type=password]")');
    await js(`(() => { const set = (s, v) => { const f = document.querySelector(s); f.value = v; f.dispatchEvent(new Event('input', { bubbles: true })); }; set('input[name=username], input[type=text], input[name=email]', 'admin'); set('input[type=password]', 'admin123'); document.querySelector('form button[type=submit]').click(); })()`);
    await until('!location.pathname.includes("login")');
    await go('/herramientas/arcadia');
    await until('window.Alpine && document.querySelector("[data-test=game-zip]")');
    const runner = 'Alpine.$data(document.querySelector("[data-test=game-tool]"))';

    // Los botones: el menú y las dos opciones (el Pong que trae el editor).
    await js('document.querySelector("[data-test=game-zip]").click()');
    await until('document.querySelector("[data-test=game-zip-linux]").offsetParent !== null');
    check('el menú ofrece Windows y Linux', await js('!!document.querySelector("[data-test=game-zip-windows]").offsetParent'));
    await js('document.querySelector("[data-test=game-zip-linux]").click()');
    games.push({ name: 'pong', zips: { linux: await waitFile('pong-linux.zip') } });
    await until(`!${runner}.gameZipping`);
    await js('document.querySelector("[data-test=game-zip]").click()');
    await sleep(200);
    await js('document.querySelector("[data-test=game-zip-windows]").click()');
    games[0].zips.windows = await waitFile('pong-windows.zip');
    await until(`!${runner}.gameZipping`);
    check('el aviso dice qué abrir', /Jugar\.bat/.test(await js(`${runner}.status`)));

    // Otros juegos: el código en el editor y los dos .zip.
    for (const file of extra) {
        const name = path.basename(file, '.c');
        await js(`(() => { const r = ${runner}; r.code = ${JSON.stringify(fs.readFileSync(file, 'utf8'))}; })()`);
        const zips = {};
        for (const os of ['linux', 'windows']) {
            await js(`${runner}.gameDownload(${JSON.stringify(os)}, ${JSON.stringify(`${name}.c`)})`);
            zips[os] = await waitFile(`${name}-${os}.zip`);
        }
        games.push({ name, zips, code: fs.readFileSync(file, 'utf8') });
    }
} finally {
    browser.close();
    chrome.kill();
}

const mingw = has('x86_64-w64-mingw32-gcc');
const wine = has('wine');
for (const game of games) {
    for (const [os, zip] of Object.entries(game.zips)) {
        const dir = path.join(work, os, game.name);
        fs.mkdirSync(dir, { recursive: true });
        const unzip = sh('unzip', ['-q', zip, '-d', dir]);
        check(`${game.name} (${os}): el .zip se descomprime sin errores`, unzip.status, 0);
        const root = path.join(dir, game.name);
        const listing = sh('find', ['.', '-type', 'f'], { cwd: root }).stdout;
        check(`${game.name} (${os}): trae ${game.name}.c, LEEME.txt y sdl3/`, [`./${game.name}.c`, './LEEME.txt', './sdl3/include/SDL3/SDL.h'].every((f) => listing.includes(f)));
        for (const asset of new Set((game.code ?? '').match(/assets\/[\w/]+\.\w+/g) ?? [])) {
            check(`${game.name} (${os}): trae ${asset}`, fs.existsSync(path.join(root, asset)));
        }
        if (os === 'linux') {
            check(`${game.name}: jugar.sh se puede ejecutar`, (fs.statSync(path.join(root, 'jugar.sh')).mode & 0o111) !== 0);
            // Sin pantalla: SDL dibuja en memoria; el juego queda abierto hasta que lo corta el timeout (código 124).
            const run = sh('timeout', ['6', './jugar.sh'], { cwd: root, env: { ...process.env, ARCADIA_EN_TERMINAL: '1', SDL_VIDEO_DRIVER: 'offscreen', SDL_AUDIO_DRIVER: 'dummy' }, input: '' });
            const warnings = (run.stdout + run.stderr).match(/warning:/g)?.length ?? 0;
            check(`${game.name}: jugar.sh compila sin avisos y el juego queda abierto`, [run.status, warnings], [124, 0]);
            if (run.status !== 124) console.log(run.stdout + run.stderr);
        } else {
            const bat = fs.readFileSync(path.join(root, 'Jugar.bat'), 'utf8');
            check(`${game.name}: Jugar.bat tiene fin de línea de Windows`, bat.includes('\r\n') && !/[^\r]\n/.test(bat));
            if (!mingw) { console.log('  (sin x86_64-w64-mingw32-gcc: no se compila para Windows)'); continue; }
            const sources = fs.readdirSync(root).filter((f) => f.endsWith('.c'));
            // Lo mismo que hace Jugar.bat.
            const build = sh('x86_64-w64-mingw32-gcc', ['-std=c11', '-Wall', '-Wextra', ...sources, '-o', 'juego.exe', '-Isdl3/include', '-Lsdl3/lib', '-lSDL3_image', '-lSDL3_ttf', '-lSDL3_mixer', '-lSDL3_net', '-lSDL3'], { cwd: root });
            check(`${game.name}: compila para Windows sin avisos`, [build.status, (build.stderr.match(/warning:/g) ?? []).length], [0, 0]);
            if (build.status !== 0) { console.log(build.stderr); continue; }
            if (!wine) continue;
            for (const dll of fs.readdirSync(path.join(root, 'sdl3/bin'))) fs.copyFileSync(path.join(root, 'sdl3/bin', dll), path.join(root, dll));
            const run = sh('timeout', ['12', 'wine', 'juego.exe'], { cwd: root, env: { ...process.env, WINEDEBUG: '-all', SDL_VIDEO_DRIVER: 'offscreen', SDL_AUDIO_DRIVER: 'dummy' } });
            check(`${game.name}: juego.exe abre en Windows (wine) y queda abierto`, run.status, 124);
            if (run.status !== 124) console.log(run.stdout + run.stderr);
        }
    }
}
sh('pkill', ['-f', 'juego.exe']);
fs.rmSync(work, { recursive: true, force: true });
console.log(fails ? `\n${fails} con problemas` : '\nTodo bien');
process.exit(fails ? 1 : 0);
