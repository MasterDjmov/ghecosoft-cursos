// Prueba de «Para la compu» del curso de Ensamblador 32/64 (D139, fase 9), en Chrome sin ventana y contra la plataforma local:
//   php artisan serve --port=8123   (con los assets compilados y scripts/build-x86-kit.sh corrido)
//   node scripts/asm3264/probar-zip.mjs
// Entra como admin a Herramientas → La Forja, prueba los botones «Para la compu» (Windows y Linux) y baja el .zip de varias
// micro-misiones del curso (poniéndole el código y los archivos al tablero). Después, en esta compu: descomprime, revisa lo
// que trae, corre el lanzador tal cual (armar.sh en Linux y, para Windows, Armar.bat con wine) y compara
// la salida con la esperada del curso. Necesita wine para las de Windows (y gcc, que suele estar, para las que enlazan).
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import WebSocket from 'ws';

const BASE = process.env.BASE ?? 'http://127.0.0.1:8123';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const COURSE = path.join(ROOT, 'cursos/ensamblador-32-64');

// Las micro-misiones a probar: consola, salida determinista, sin entrada. os = el sistema del programa.
// Quedan afuera las que muestran bytes del binario armado (R03-N15): cambian con el gcc y con la fecha del .exe.
const MISSIONS = [
    { id: 'R01-N09-P2', os: 'linux' }, // 32 bits, con el grimorio
    { id: 'R01-N16-P1', os: 'linux' }, // 32 bits, con la capa de plataforma
    { id: 'R00-N01-P5', os: 'windows' }, // 32 bits, PE con win32a.inc
    { id: 'R01-N15-P8', os: 'windows' }, // 32 bits, PE con el grimorio
    { id: 'R01-N16-P4', os: 'windows' }, // 32 bits, PE con la capa de plataforma
    { id: 'R02-N01-P1', os: 'linux' }, // ELF64 standalone
    { id: 'R03-N01-P1', os: 'linux' }, // ELF64 objeto + «; enlazar: gcc»
    { id: 'R03-N03-P1', os: 'linux' }, // con un main.c
    { id: 'R03-N05-P1', os: 'linux' }, // una biblioteca propia (.so) y su programa
    { id: 'R03-N11-P2', os: 'linux' }, // un programa auxiliar que se lanza desde el principal
    { id: 'R03-N14-P2', os: 'linux' }, // biblioteca, auxiliar y principal, los tres
    { id: 'R02-N02-P1', os: 'windows' }, // PE64 consola (wine)
    { id: 'R03-N05-P6', os: 'windows' }, // una DLL propia y su programa
    { id: 'R03-N11-P5', os: 'windows' }, // un programa auxiliar
    { id: 'R04-N07-P3', os: 'linux' }, // con SDL2 (-lSDL2)
    { id: 'R04-N07-P8', os: 'windows' }, // con SDL2.dll, que viene en el .zip
    { id: 'R05-N05-P6', os: 'linux', disk: true }, // sin sistema: el disco .img y QEMU (acá, uno de mentira que anota cómo lo llaman)
    { id: 'R05-N01-P2', os: 'windows', disk: true },
    { id: 'R05-N07-P4', os: 'linux', boot: 'efi' }, // UEFI: el pendrive en una carpeta y QEMU con OVMF
    { id: 'R05-N11-P8', os: 'windows', boot: 'efi' }, // con efi.inc, pantalla.inc y pintar.inc
    { id: 'R05-N10-P7', os: 'linux', boot: 'init' }, // /init: el initramfs que arma fasm2 y QEMU con un kernel
    { id: 'R05-N10-P2', os: 'windows', boot: 'init' },
];

// --- Sacar de los .md la Solución, los archivos, el principal y la salida esperada de cada micro-misión. ---
const clean = (s) => (s ?? '').replace(/\r/g, '').split('\n').map((l) => l.replace(/\s+$/, '')).join('\n').replace(/^\n+|\n+$/g, '');
const block = (t) => { const m = /```[\w+-]*\n([\s\S]*?)\n```/.exec(t ?? ''); return m ? m[1] : ''; };
const filesOf = (t) => Object.fromEntries([...(t ?? '').matchAll(/^`?([\w.-]+\.(?:asm|inc|c|h|txt))`?\s*\n```\w*\n([\s\S]*?)\n```/gm)].map((m) => [m[1], m[2]]));
function loadMission(want) {
    for (const f of fs.readdirSync(COURSE).filter((n) => n.endsWith('.md'))) {
        const text = fs.readFileSync(path.join(COURSE, f), 'utf8');
        for (const node of text.split(/\n(?=## )/)) {
            for (const s of node.split(/\n(?=### )/).filter((x) => x.startsWith('### Micro-misión'))) {
                if (/### Micro-misión (\S+)/.exec(s)[1] !== want) continue;
                const parts = Object.fromEntries(s.split(/\n(?=#### )/).slice(1).map((p) => [p.split('\n')[0].slice(5).trim(), p.split('\n').slice(1).join('\n')]));
                return { main: parts.Archivo?.trim() || 'main.asm', code: block(parts['Solución']), files: filesOf(parts.Archivos), expected: clean(block(parts['Salida esperada'])) };
            }
        }
    }
    throw new Error(`No encontré ${want}`);
}

// --- Chrome ---
const work = fs.mkdtempSync(path.join(process.env.TMPDIR ?? '/tmp', 'nova-zip-'));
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
    while (Date.now() < end) { if (await js(expression).catch(() => false)) return; await sleep(150); }
    throw new Error(`No se cumplió: ${expression}`);
};
const go = async (url) => { await page('Page.navigate', { url: BASE + url }); await sleep(300); await until('document.readyState === "complete"'); await sleep(500); };
const waitFile = async (name, ms = 30000) => {
    const file = path.join(downloads, name);
    const end = Date.now() + ms;
    while (Date.now() < end) { if (fs.existsSync(file) && !fs.existsSync(`${file}.crdownload`)) return file; await sleep(200); }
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
const bajados = [];

try {
    await go('/login');
    await until('document.querySelector("input[type=password]")');
    await js(`(() => { const set = (s, v) => { const f = document.querySelector(s); f.value = v; f.dispatchEvent(new Event('input', { bubbles: true })); }; set('input[name=username], input[type=text], input[name=email]', 'admin'); set('input[type=password]', 'admin123'); document.querySelector('form button[type=submit]').click(); })()`);
    await until('!location.pathname.includes("login")');
    await go('/herramientas/la-forja');
    await until('window.Alpine && document.querySelector("[data-test=x86-zip]")');
    const runner = 'Alpine.$data(document.querySelector("[data-test=x86-board]"))';

    // Los botones: el menú y las dos opciones (el programa que trae el editor de La Forja).
    await js('document.querySelector("[data-test=x86-zip]").click()');
    await until('document.querySelector("[data-test=x86-zip-linux]").offsetParent !== null');
    check('el menú ofrece Windows y Linux', await js('!!document.querySelector("[data-test=x86-zip-windows]").offsetParent'));
    await js('document.querySelector("[data-test=x86-zip-linux]").click()');
    bajados.push({ name: 'forja-default', os: 'linux', zip: await waitFile('main-linux.zip'), smoke: true });
    await until(`!${runner}.asmZipping`);
    check('el aviso dice qué abrir', /armar\.sh/.test(await js(`${runner}.status`)));

    // Cada micro-misión: le ponemos el código y los archivos al tablero y bajamos el .zip del sistema que le toca. El
    // principal lleva el nombre de la misión para que cada .zip tenga nombre propio (el include no depende de ese nombre).
    for (const m of MISSIONS) {
        const data = loadMission(m.id);
        const main = `${m.id.toLowerCase()}.asm`;
        await js(`(() => { const r = ${runner}; r.code = ${JSON.stringify(data.code)}; r.asmFiles = ${JSON.stringify(data.files)}; })()`);
        await js(`${runner}.asmDownload(${JSON.stringify(m.os)}, ${JSON.stringify(main)})`);
        bajados.push({ name: m.id, os: m.os, zip: await waitFile(`${m.id.toLowerCase()}-${m.os}.zip`), main, expected: data.expected, disk: m.disk, boot: m.boot, data });
        await until(`!${runner}.asmZipping`);
    }
} finally {
    browser.close();
    chrome.kill();
}

// --- Armar y correr cada .zip en esta compu, todos a la vez. ---
const run = (command, args, options = {}) => new Promise((resolve) => {
    const child = spawn(command, args, { stdio: ['pipe', 'pipe', 'pipe'], ...options });
    const chunks = [];
    let stderr = '';
    child.stdout.on('data', (d) => chunks.push(d));
    child.stderr.on('data', (d) => { stderr += d; });
    child.stdin.on('error', () => {});
    child.stdin.end('\r\n\r\n'); // el Enter de «pause» y de «Apretá Enter»
    child.on('close', (status) => resolve({ status, stdout: Buffer.concat(chunks).toString('utf8'), stderr }));
});
const wine = has('wine');

async function build(b) {
    const dir = path.join(work, b.os, b.name);
    fs.mkdirSync(dir, { recursive: true });
    check(`${b.name} (${b.os}): se descomprime`, sh('unzip', ['-q', b.zip, '-d', dir]).status, 0);
    const root = path.join(dir, fs.readdirSync(dir)[0]);
    const windows = b.os === 'windows';
    check(`${b.name} (${b.os}): trae fasm2/, grimorio/, el lanzador y el LEEME`,
        ['fasm2/fasmg' + (windows ? '.exe' : ''), 'fasm2/include/fasm2.inc', 'grimorio/linux64.inc', windows ? 'Armar.bat' : 'armar.sh', 'LEEME.txt'].every((f) => fs.existsSync(path.join(root, f))));
    if (b.smoke) return check(`${b.name}: armar.sh se puede ejecutar`, (fs.statSync(path.join(root, 'armar.sh')).mode & 0o111) !== 0);

    if (b.disk) {
        const img = path.join(root, `${b.name.toLowerCase()}.img`);
        const { build: assemble } = await import('../../resources/js/runners/x86/index.js');
        const want = Buffer.from(assemble(b.data.code, { files: b.data.files, main: b.main }).image);
        const bin = path.join(dir, 'bin');
        fs.mkdirSync(bin);
        fs.writeFileSync(path.join(bin, 'qemu-system-x86_64'), '#!/bin/sh\necho "QEMU $*"\n', { mode: 0o755 });
        const run1 = windows
            ? (wine ? await run('timeout', ['40', 'wine', 'cmd', '/c', 'Armar.bat'], { cwd: root, env: { ...process.env, WINEDEBUG: '-all' } }) : null)
            : await run('timeout', ['30', './armar.sh'], { cwd: root, env: { ...process.env, NOVA_EN_TERMINAL: '1', PATH: `${bin}:${process.env.PATH}` } });
        if (!run1) return console.log('  (sin wine: no se arma para Windows)');
        check(`${b.name} (${b.os}): el disco sale igual que en el tablero`, fs.existsSync(img) && Buffer.compare(fs.readFileSync(img), want) === 0);
        check(`${b.name} (${b.os}): ${windows ? 'sin QEMU, dice de dónde bajarlo' : 'abre QEMU con el disco'}`, (windows ? /falta QEMU[\s\S]*qemu\.weilnetz\.de/ : /QEMU -drive file=\S+\.img,format=raw,if=floppy/).test(run1.stdout));
        return;
    }

    if (b.boot) { // UEFI o /init (fase 8, bloque 2): con un QEMU de mentira que anota cómo lo llaman
        const { build: assemble } = await import('../../resources/js/runners/x86/index.js');
        const want = Buffer.from(assemble(b.data.code, { files: b.data.files, main: b.main }).image);
        const bin = path.join(dir, 'bin');
        fs.mkdirSync(bin);
        fs.writeFileSync(path.join(bin, 'qemu-system-x86_64'), '#!/bin/sh\necho "QEMU $*"\n', { mode: 0o755 });
        if (b.boot === 'init' && !windows) fs.writeFileSync(path.join(root, 'vmlinuz'), 'un kernel de mentira');
        const run1 = windows
            ? (wine ? await run('timeout', ['40', 'wine', 'cmd', '/c', 'Armar.bat'], { cwd: root, env: { ...process.env, WINEDEBUG: '-all' } }) : null)
            : await run('timeout', ['30', './armar.sh'], { cwd: root, env: { ...process.env, NOVA_EN_TERMINAL: '1', PATH: `${bin}:${process.env.PATH}`, OVMF: '/usr/share/ovmf/OVMF.fd' } });
        if (!run1) return console.log('  (sin wine: no se arma para Windows)');
        const made = path.join(root, b.boot === 'efi' ? 'BOOTX64.EFI' : 'init');
        // Un .efi lleva la hora en que se armó y una suma de control que depende de ella (cabecera PE + 8 y + 58h).
        const same = (a, c) => {
            if (a.length !== c.length) return false;
            const h = c[0] === 0x4d ? c.readUInt32LE(0x3c) : -1;
            const skip = (k) => h > 0 && ((k >= h + 8 && k < h + 12) || (k >= h + 0x58 && k < h + 0x5c));
            for (let k = 0; k < a.length; k++) if (a[k] !== c[k] && !skip(k)) return false;
            return true;
        };
        check(`${b.name} (${b.os}): el programa sale igual que en el tablero`, fs.existsSync(made) && same(fs.readFileSync(made), want));
        if (b.boot === 'efi') {
            check(`${b.name} (${b.os}): queda en pendrive/EFI/BOOT/BOOTX64.EFI`, fs.existsSync(path.join(root, 'pendrive/EFI/BOOT/BOOTX64.EFI')));
            check(`${b.name} (${b.os}): ${windows ? 'sin QEMU, dice de dónde bajarlo' : 'abre QEMU con el firmware y el pendrive'}`, (windows ? /falta QEMU[\s\S]*qemu\.weilnetz\.de/i : /QEMU -drive if=pflash,format=raw,readonly=on,file=\S*OVMF\S* -drive file=fat:rw:pendrive/).test(run1.stdout));
        } else {
            check(`${b.name} (${b.os}): arma el initramfs`, fs.existsSync(path.join(root, 'initramfs.img')) && fs.readFileSync(path.join(root, 'initramfs.img')).subarray(0, 6).toString() === '070701');
            check(`${b.name} (${b.os}): ${windows ? 'sin kernel, dice de dónde bajarlo' : 'abre QEMU con el kernel y el initramfs'}`, (windows ? /tinycorelinux\.net|falta QEMU/i : /QEMU -kernel vmlinuz -initrd initramfs\.img/).test(run1.stdout));
        }
        if (!run1.stdout.includes('QEMU') && !windows) console.log('  salió:', run1.stdout, run1.stderr);
        return;
    }

    // El lanzador tal cual, como lo abriría el alumno.
    let result;
    if (windows) {
        const bat = fs.readFileSync(path.join(root, 'Armar.bat'), 'utf8');
        check(`${b.name}: Armar.bat tiene fin de línea de Windows`, bat.includes('\r\n') && !/[^\r]\n/.test(bat));
        if (!wine) return console.log('  (sin wine: no se arma ni corre para Windows)');
        result = await run('timeout', ['40', 'wine', 'cmd', '/c', 'Armar.bat'], { cwd: root, env: { ...process.env, WINEDEBUG: '-all', SDL_VIDEODRIVER: 'dummy' } });
    } else {
        result = await run('timeout', ['30', './armar.sh'], { cwd: root, env: { ...process.env, NOVA_EN_TERMINAL: '1', SDL_VIDEODRIVER: 'dummy' } });
    }
    const out = clean(result.stdout.replace(/\r/g, '').replace(/^[\s\S]*?Ejecutando [^\n]*\n/, '')
        .replace(/\n*(El programa terminó con|Apretá Enter para|Press any key|Presione una tecla|Pulse cualquier tecla|Press Enter)[\s\S]*$/, ''));
    check(`${b.name}: ${windows ? 'Armar.bat' : 'armar.sh'} arma y la salida coincide`, out, b.expected);
    if (out !== b.expected) console.log('  salió:', result.stdout, result.stderr);
}
await Promise.all(bajados.map(build));
fs.rmSync(work, { recursive: true, force: true });
console.log(fails ? `\n${fails} con problemas` : '\nTodo bien');
process.exit(fails ? 1 : 0);
