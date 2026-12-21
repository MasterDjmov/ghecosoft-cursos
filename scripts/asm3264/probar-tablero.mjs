// Prueba en Chrome del tablero de Nova y de La Forja (D139, fase 2), sin ventana y contra la plataforma local:
//   php artisan serve --port=8123   (con los assets compilados)
//   node scripts/asm3264/probar-tablero.mjs [carpeta-para-capturas] [--pc]
// Entra como admin a Herramientas → La Forja, ejecuta los ejemplos, va paso a paso, salta la rutina, mira la memoria,
// la pila y la bitácora del sistema, le da entrada por teclado y provoca un error de ensamblado y un segfault. En
// Windows (fase 3): la consola con ReadFile, la bitácora de KERNEL32 y la MessageBox que espera el botón.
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
    await js(`(${BOARD})?.querySelector("[data-test=x86-tab-registers]")?.scrollIntoView({ block: 'start' })`).catch(() => {});
    await sleep(200);
    const { result } = await page('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    fs.writeFileSync(path.join(shots, `${name}.png`), Buffer.from(result.data, 'base64'));
};

const onlyPc = process.argv.includes('--pc'); // solo la PC sin sistema (rápido)
let fails = 0;
const check = (name, got, want = true) => {
    const ok = want instanceof RegExp ? want.test(String(got)) : JSON.stringify(got) === JSON.stringify(want);
    if (!ok) fails++;
    console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : `: dio ${JSON.stringify(got)}, se esperaba ${want instanceof RegExp ? want : JSON.stringify(want)}`}`);
};

// El tablero visible (el del ejemplo abierto) y sus datos de Alpine.
const BOARD = '[...document.querySelectorAll("[data-test=x86-board]")].find((b) => b.offsetParent)';
const data = (expr) => js(`(() => { const d = Alpine.$data(${BOARD}); return ${expr}; })()`);
const click = (test) => js(`(${BOARD}).querySelector("[data-test=${test}]").click()`);
const idle = async () => { await sleep(200); await until(`!Alpine.$data(${BOARD}).running && ["done", "idle", "waiting", "stepping"].includes(Alpine.$data(${BOARD}).asmMode) && (Alpine.$data(${BOARD}).asm || Alpine.$data(${BOARD}).asmError)`, 30000); };
const setCode = (code) => js(`(() => { const d = Alpine.$data(${BOARD}); d.editor.setDoc(${JSON.stringify(code)}); })()`);

const WINDOW = `(${BOARD}).querySelector('[data-test=x86-window] canvas')`;

try {
    await go('/login');
    await until('document.querySelector("input[type=password]")');
    await js(`(() => { const set = (s, v) => { const f = document.querySelector(s); f.value = v; f.dispatchEvent(new Event('input', { bubbles: true })); }; set('input[name=username], input[type=text], input[name=email]', 'admin'); set('input[type=password]', 'admin123'); document.querySelector('form button[type=submit]').click(); })()`);
    await until('!location.pathname.includes("login")');

    await go('/herramientas/la-forja');
    await until(`window.Alpine && ${BOARD}`);
    check('La Forja muestra los ejemplos', await js('document.querySelectorAll("[data-test^=x86-example-]").length'), 13);

    if (!onlyPc) {
    // 1. Hola: ejecutar de un tirón.
    await click('x86-run');
    await idle();
    check('Hola: sale el saludo en la consola', await data('d.asm?.consoleHtml ?? ""'), /Nova/);
    check('Hola: sin error', await data('d.asmError'), null);
    check('Hola: la bitácora anota write y exit', await data('(d.asm?.log ?? []).map((l) => l.text).join(" | ")'), /write[\s\S]*exit/);
    await shot('1-hola');

    // 2. Grimorio: paso a paso y «Saltar la rutina».
    await js('document.querySelector("[data-test=x86-example-grimorio]").click()');
    await sleep(400);
    await click('x86-step');
    await until(`Alpine.$data(${BOARD}).asmMode === "stepping"`);
    await click('x86-step');
    await sleep(100);
    check('paso a paso: explica la orden', await data('!!d.asm?.explain'), true);
    let saltos = 0;
    for (let i = 0; i < 40 && !(await data('d.asm?.canStepOver')); i++) { await click('x86-step'); await sleep(60); }
    if (await data('d.asm?.canStepOver')) {
        const antes = await data('d.asm.line');
        await click('x86-step-over');
        await idle();
        saltos = 1;
        check('«Saltar la rutina» sigue en la línea de abajo', await data('d.asm.line') > antes, true);
    }
    check('el grimorio tiene un call para saltar', saltos, 1);
    await shot('2-grimorio-paso');

    // 3. Registros: la memoria muestra las variables.
    await js('document.querySelector("[data-test=x86-example-registros]").click()');
    await sleep(400);
    await click('x86-run');
    await idle();
    check('Registros: la memoria tiene variables', await data('(d.asm?.memory ?? []).flatMap((s) => s.vars ?? []).length > 0'), true);
    await click('x86-tab-memory');
    await shot('3-registros-memoria');

    // 4. Pila.
    await js('document.querySelector("[data-test=x86-example-pila]").click()');
    await sleep(400);
    await click('x86-step');
    for (let i = 0; i < 6; i++) { await click('x86-step'); await sleep(60); }
    check('Pila: la pila tiene filas', await data('(d.asm?.stack ?? []).length > 0'), true);
    await click('x86-tab-stack');
    await shot('4-pila');

    // 5. Entrada por teclado: read bloquea y espera.
    await setCode(`format ELF executable 3
entry inicio
segment readable executable
inicio:
    mov eax, 3
    mov ebx, 0
    mov ecx, buf
    mov edx, 16
    int 0x80
    mov edx, eax
    mov eax, 4
    mov ebx, 1
    mov ecx, buf
    int 0x80
    mov eax, 1
    xor ebx, ebx
    int 0x80
segment readable writeable
buf rb 16
`);
    await sleep(300);
    await click('x86-run');
    await until(`Alpine.$data(${BOARD}).asmMode === "waiting"`, 15000).catch(async (e) => { console.log(await data('JSON.stringify({ mode: d.asmMode, status: d.status, err: d.asmError, out: d.output, code: d.code.slice(0, 60), log: d.asm?.log })')); throw e; });
    check('read espera la entrada', await data('d.asmMode'), 'waiting');
    check('la bitácora no anota el read hasta que vuelve', await data('(d.asm?.log ?? []).length'), 0);
    await js(`(() => { const f = (${BOARD}).querySelector("[data-test=x86-input] input"); f.value = "geco"; f.dispatchEvent(new Event("input", { bubbles: true })); (${BOARD}).querySelector("[data-test=x86-input]").requestSubmit(); })()`);
    await idle();
    await sleep(300);
    check('el programa devuelve lo que se escribió', await data('d.output'), 'geco\n');

    // 6. Errores: de ensamblado (una criatura con la línea) y en ejecución (segfault).
    await setCode('format ELF executable 3\nentry inicio\nsegment readable executable\ninicio:\n    mov eax, nada\n');
    await sleep(300);
    await click('x86-run');
    await idle();
    check('error de ensamblado: lo muestra', await data('JSON.stringify(d.asmError)'), /nada/);
    check('error de ensamblado: con su línea', await data('d.asmError?.line'), 5);
    await shot('6-error');
    await setCode('format ELF executable 3\nentry inicio\nsegment readable executable\ninicio:\n    mov eax, [0]\n');
    await sleep(300);
    await click('x86-run');
    await idle();
    console.log('  ' + await data('d.asmEnd'));
    check('segfault: lo explica', await data('d.asmEnd'), /segment|memoria/i);
    await shot('7-segfault');

    // 7. Windows: la consola (ReadFile espera un renglón; Enter llega como 13, 10) y la bitácora con KERNEL32.
    await js('document.querySelector("[data-test=x86-example-windows]").click()');
    await sleep(400);
    await click('x86-run');
    await until(`Alpine.$data(${BOARD}).asmMode === "waiting"`, 15000);
    check('Windows: ReadFile espera el renglón', await data('d.asmWaiting'), 'line');
    await js(`(() => { const f = (${BOARD}).querySelector("[data-test=x86-input] input"); f.value = "Kira"; f.dispatchEvent(new Event("input", { bubbles: true })); (${BOARD}).querySelector("[data-test=x86-input]").requestSubmit(); })()`);
    await idle();
    await sleep(300);
    check('Windows: saluda con el nombre entero', await data('d.output'), 'Como te llamas? Bienvenida a la Constelacion, Kira.\n');
    check('Windows: la bitácora anota las llamadas a KERNEL32', await data('(d.asm?.log ?? []).map((l) => l.text).join(" | ")'), /GetStdHandle\(STD_OUTPUT_HANDLE\) = 7[\s\S]*ReadFile\(3 \(teclado\), "Kira\\r\\n"[\s\S]*ExitProcess\(0\)/);
    await click('x86-tab-system');
    await shot('8-windows-sistema');

    // 8. Windows: MessageBox muestra la ventana y espera el botón; «No» sigue por la otra rama.
    await js('document.querySelector("[data-test=x86-example-ventana]").click()');
    await sleep(400);
    await click('x86-run');
    await until(`Alpine.$data(${BOARD}).asmWaiting === "dialog"`, 15000);
    await sleep(200);
    check('la MessageBox se ve', await js(`(${BOARD}).querySelector("[data-test=x86-dialog]").offsetParent !== null`), true);
    check('con su texto', await js(`(${BOARD}).querySelector("[data-test=x86-dialog]").textContent`), /Encendemos el guantelete\?/);
    await shot('9-messagebox');
    await js(`(${BOARD}).querySelector("[data-test=x86-dialog-7]").click()`);
    await until(`Alpine.$data(${BOARD}).asmWaiting === "dialog"`, 15000);
    await sleep(200);
    check('«No» lleva a la otra ventana', await js(`(${BOARD}).querySelector("[data-test=x86-dialog]").textContent`), /sigue dormido/);
    await js(`(${BOARD}).querySelector("[data-test=x86-dialog-1]").click()`);
    await idle();
    await sleep(300);
    check('termina con el botón como código (IDOK = 1)', await data('d.asm?.exitCode'), 1);
    check('la bitácora anota las dos MessageBox', await data('(d.asm?.log ?? []).filter((l) => l.text.startsWith("MessageBoxA")).length'), 2);

    // 9. Paso a paso en Windows: el call a KERNEL32 se hace en un solo paso, con su explicación.
    await js('document.querySelector("[data-test=x86-example-windows]").click()');
    await sleep(400);
    await click('x86-step');
    await until(`Alpine.$data(${BOARD}).asmMode === "stepping"`);
    for (let i = 0; i < 2; i++) { await click('x86-step'); await sleep(80); } // push STD_OUTPUT_HANDLE y el call
    check('el paso explica el pedido a Windows', await data('d.asm?.explain?.flow?.text ?? ""'), /le pidió a Windows GetStdHandle/);

    // 10. 64 bits: las dieciséis luces, syscall que pisa RCX y R11, y Windows con la pila alineada y sin alinear.
    await js('document.querySelector("[data-test=x86-example-hola64]").click()');
    await sleep(400);
    await click('x86-step');
    await until(`Alpine.$data(${BOARD}).asmMode === "stepping"`);
    check('64 bits: 16 registros y RIP, de 16 cifras', await data('[d.asm.registers.length, d.asm.registers[0].name, d.asm.registers[16].name, d.asm.registers[8].value.length]'), [17, 'RAX', 'RIP', 16]);
    for (let i = 0; i < 10 && (await data('d.asm?.explain?.text ?? ""')).trim().startsWith('syscall') === false; i++) { await click('x86-step'); await sleep(80); }
    check('64 bits: syscall avisa que se perdieron RCX y R11', await data('d.asm?.explain?.flow?.text ?? ""'), /RCX[\s\S]*R11/);
    await shot('10-supernova-registros');
    await click('x86-tab-stack');
    check('64 bits: la pila dice si está alineada', await js(`(${BOARD}).querySelector("[data-test=x86-aligned]").textContent`), /múltiplo de 16/);
    await shot('10-supernova-pila');
    await click('x86-run');
    await idle();
    check('64 bits: la salida', await data('d.output'), 'Supernova: mi primer programa de 64 bits\n');
    await js('document.querySelector("[data-test=x86-example-windows64]").click()');
    await sleep(400);
    await click('x86-run');
    await idle();
    check('Windows 64: la salida', await data('d.output'), 'Supernova: hola, Windows de 64 bits\n');
    await setCode((await data('d.code')).replace('sub     rsp, 40', 'sub     rsp, 32'));
    await sleep(300);
    await click('x86-run');
    await idle();
    check('Windows 64: la pila corrida trae al Ogro', await data('d.asmEnd'), /Pila Desalineada/);

    // 11. El Visor y el Oráculo del curso (R01-N16 y N17) en los dos sistemas: las muestras, el azar y los colores.
    const course = fs.readFileSync(new URL('../../cursos/ensamblador-32-64/01-anillos.md', import.meta.url), 'utf8');
    const example = (node) => course.split(`## ${node} ·`)[1].split('### Código de ejemplo')[1].split('```asm\n')[1].split('\n```')[0];
    const typeLine = async (text) => {
        await until(`Alpine.$data(${BOARD}).asmMode === "waiting"`, 15000);
        await js(`(() => { const f = (${BOARD}).querySelector("[data-test=x86-input] input"); f.value = ${JSON.stringify(text)}; f.dispatchEvent(new Event("input", { bubbles: true })); (${BOARD}).querySelector("[data-test=x86-input]").requestSubmit(); })()`);
        await sleep(400);
    };
    for (const os of ['linux32', 'windows32']) {
        const on = (code) => code.replace("include 'plataforma/linux32.inc'", `include 'plataforma/${os}.inc'`);
        await setCode(on(example('R01-N16')));
        await sleep(300);
        await click('x86-run');
        await typeLine('muestras/hola64.exe');
        await idle();
        check(`Visor (${os}): revisa una muestra`, await data('d.output'), /Formato: PE[\s\S]*Secciones: 3[\s\S]*idata/);
        await setCode(on(example('R01-N17')));
        await sleep(300);
        await click('x86-run');
        for (const line of ['2026', '50', '95', '89', 'n']) await typeLine(line);
        await idle();
        check(`Oráculo (${os}): la semilla 2026 piensa el 89`, await data('d.output'), /Adivinaste en 3 intentos!/);
        check(`Oráculo (${os}): con colores`, await data('(d.asm.consoleHtml.match(/color:/g) ?? []).length >= 4'), true);
        await click('x86-tab-screen');
        await shot(`9-oraculo-${os}`);
    }

    // 12. «Se terminó la entrada» (Ctrl+D / Ctrl+Z): la solución de R02-N08-P5 lee hasta que no hay más.
    const supernova = fs.readFileSync(new URL('../../cursos/ensamblador-32-64/02-supernova.md', import.meta.url), 'utf8');
    const p5 = supernova.split('### Micro-misión R02-N08-P5')[1];
    await setCode(p5.split('#### Solución')[1].split('```asm\n')[1].split('\n```')[0]);
    await sleep(300);
    await click('x86-run');
    for (const line of (p5.split('#### Entrada\n')[1]?.split('```')[1] ?? '').trim().split('\n')) await typeLine(line);
    await until(`Alpine.$data(${BOARD}).asmMode === "waiting"`, 15000);
    await click('x86-eof');
    await idle();
    const last = p5.split('#### Salida esperada')[1].split('```')[1].trim().split('\n').at(-1);
    check('«Se terminó la entrada» termina el programa', (await data('d.output')).trim().endsWith(last), true);

    // 13. Las bibliotecas (fase 6): printf de la libc, la pestaña Bibliotecas, y una micro-misión de dos archivos (R03-N05-P1).
    check('sin bibliotecas no está la pestaña', await js(`(${BOARD}).querySelector("[data-test=x86-tab-libraries]").offsetParent !== null`), false);
    await js('document.querySelector("[data-test=x86-example-printf]").click()');
    await sleep(400);
    await click('x86-run');
    await idle();
    check('printf de la libc', await data('d.output'), 'Constelacion tiene 12 letras\n');
    await click('x86-tab-libraries');
    await sleep(200);
    check('la pestaña Bibliotecas muestra la libc y printf', await js(`(${BOARD}).querySelector("[data-test=x86-libraries]").innerText`), /00400000[\s\S]*libc\.so\.6[\s\S]*printf/);
    await shot('13-bibliotecas');

    // 13b. Los registros anchos y el x87 (fase 7): aparecen cuando se usan, con sus casilleros, y se explican de a una orden.
    check('sin XMM no hay registros anchos', await js(`(${BOARD}).querySelector("[data-test=x86-vectors]").offsetParent !== null`), false);
    await setCode(`format ELF64 executable 3
entry inicio
segment readable writeable
foto    db 16 dup 230
luz     db 32 dup 40
altura  dd 9.8
raiz    dq 2.0
segment readable executable
inicio:
        movdqu  xmm0, dqword [foto]
        paddusb xmm0, dqword [luz + 8]
        movss   xmm1, [altura]
        vmovdqu ymm2, yword [luz]
        fld     qword [raiz]
        fsqrt
        xor     edi, edi
        mov     eax, 60
        syscall
`);
    await sleep(300);
    await click('x86-tab-registers');
    for (let i = 0; i < 3; i++) { await click('x86-step'); await sleep(250); }
    check('paddusb no alineado: avisa que hace falta un múltiplo de 16', await data('d.asmEnd'), /múltiplo de 16/);
    await setCode((await data('d.code')).replace('paddusb xmm0, dqword [luz + 8]', 'movdqu  xmm3, dqword [luz]\n        paddusb xmm0, xmm3'));
    await sleep(300);
    for (let i = 0; i < 8; i++) { await click('x86-step'); await sleep(200); }
    const anchos = await js(`(${BOARD}).querySelector("[data-test=x86-vectors]").innerText.replace(/\\s+/g, ' ')`);
    check('el tablero muestra los XMM y el YMM', anchos, /XMM0 16 bytes (255 ){16}XMM1 un float .*9\.8 YMM2 32 bytes (40 ){32}XMM3/);
    check('y la pila del x87', await js(`(${BOARD}).querySelector("[data-test=x86-x87]").innerText.replace(/\\s+/g, ' ')`), /ST0 1\.4142135623730951/);
    await shot('13b-registros-anchos');

    // 14. Las ventanas (fase 6): un botón y el fondo de una ventana de Windows, la ✕, y los puntos que dibuja Xlib.
    const touch = (x, y) => js(`(() => { const c = ${WINDOW}; const b = c.getBoundingClientRect(); const at = { bubbles: true, clientX: b.left + (${x} + 0.5) * b.width / c.width, clientY: b.top + (${y} + 0.5) * b.height / c.height, button: 0 }; c.dispatchEvent(new PointerEvent('pointerup', at)); })()`);
    const consoleSays = (text) => until(`Alpine.$data(${BOARD}).asm.consoleHtml.includes(${JSON.stringify(text)})`, 5000);
    await js('document.querySelector("[data-test=x86-example-mensajes]").click()');
    await sleep(400);
    await click('x86-run');
    await until(`!!${WINDOW}`);
    await sleep(300);
    check('la ventana tiene su título', await js(`(${BOARD}).querySelector('[data-test=x86-window]').textContent`), /Supernova/);
    check('el botón está dibujado', await js(`[...${WINDOW}.getContext('2d').getImageData(105, 66, 1, 1).data]`), [225, 225, 225, 255]);
    await js('scrollTo(0, 0)'); // con la ventana fuera de la vista, tomar el foco no tiene que correr el clic
    await touch(150, 75);
    await consoleSays('Encendido: 1');
    await touch(20, 20);
    await consoleSays('Clic en (20, 20)');
    check('el clic en el botón y en el fondo llegan a WndProc', await data('d.running'), true);
    await shot('14-ventana-windows');
    await click('x86-window-close');
    await idle();
    check('con la ✕ termina', await data('d.output'), 'Encendido: 1\nClic en (20, 20)\nLa ventana se cerro.\n');
    check('y la ventana desaparece', await js(`!!${WINDOW}`), false);

    await click('x86-step');
    await until(`Alpine.$data(${BOARD}).asmMode === "stepping"`);
    for (let i = 0; i < 400 && !(await data('d.status')).includes('duerme'); i++) await click((await data('d.asm?.canStepOver')) ? 'x86-step-over' : 'x86-step').then(() => sleep(15));
    check('paso a paso: GetMessageA duerme y lo dice', await data('d.status'), /duerme hasta que llegue un mensaje/);
    await touch(20, 20);
    await click('x86-step');
    await sleep(200);
    check('y sigue con el clic', await data('(d.asm?.log ?? []).map((l) => l.text).join(" | ")'), /WM_LBUTTONDOWN/);
    await click('x86-stop');

    await js('document.querySelector("[data-test=x86-example-estrellas]").click()');
    await sleep(400);
    await click('x86-run');
    await until(`!!${WINDOW}`);
    await sleep(300);
    await touch(50, 40);
    await touch(200, 100);
    await sleep(400);
    check('Xlib dibuja donde fue el clic', await js(`[...${WINDOW}.getContext('2d').getImageData(202, 102, 1, 1).data]`), [103, 232, 249, 255]);
    await shot('14-ventana-linux');
    await click('x86-window-close');
    await idle();
    check('Xlib: la ✕ avisa y el programa termina solo', await data('d.output'), 'Estrellas: 2\n');

    // 14b. Un juego con SDL2 (fase 7): la ventana toma el teclado, la flecha se mantiene y se suelta, y la persona de la
    // Entrada lo juega entero en tiempo de verdad.
    await js('document.querySelector("[data-test=x86-example-juego]").click()');
    await sleep(400);
    await click('x86-run');
    await until(`!!${WINDOW}`);
    await sleep(300);
    check('la ventana del juego toma el teclado', await js(`document.activeElement === ${WINDOW}`));
    const pressed = (type, key) => js(`${WINDOW}.dispatchEvent(new KeyboardEvent('${type}', { key: '${key}', bubbles: true, cancelable: true }))`);
    const novaX = () => js(`(() => { const c = ${WINDOW}; const px = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let x = 0; x < c.width; x++) for (let y = 0; y < c.height; y += 8) { const k = 4 * (y * c.width + x); if (px[k] === 240 && px[k + 1] === 220 && px[k + 2] === 40) return x; } return -1; })()`);
    let x0 = await novaX();
    for (let i = 0; i < 30 && x0 < 0; i++, x0 = await novaX()) await sleep(100); // el primer cuadro
    await pressed('keydown', 'ArrowRight');
    await sleep(400);
    await pressed('keyup', 'ArrowRight');
    await sleep(200);
    const x1 = await novaX();
    await sleep(300);
    check(`con la flecha apretada, Nova corre (de ${x0} a ${x1})`, x0 === 20 && x1 > x0 + 30);
    check('y al soltarla, se queda quieta', await novaX(), x1);
    await shot('14b-juego');
    await click('x86-window-close');
    await idle();
    check('SDL2: la ✕ manda SDL_QUIT', await data('d.output'), 'Fin del juego: 0 gemas\n');
    await js(`Alpine.$data(${BOARD}).stdin = 'mantener derecha 1700\nmantener abajo 1100\nmantener izquierda 1700'.replaceAll('\\n', String.fromCharCode(10))`.replace(/\n/g, '\\n'));
    await click('x86-run');
    await idle();
    check('la persona de la Entrada gana el juego', await data('d.output'), /Van 3\nLas juntaste todas!\nFin del juego: 3 gemas/);
    await js(`Alpine.$data(${BOARD}).stdin = ''`);
    await click('x86-step');
    await until(`Alpine.$data(${BOARD}).asmMode === "stepping"`);
    for (let i = 0; i < 400 && !(await data('d.status')).includes('duerme'); i++) await click((await data('d.asm?.canStepOver')) ? 'x86-step-over' : 'x86-step').then(() => sleep(15));
    check('paso a paso: llega a SDL_Delay', await data('d.status'), /duerme/);
    await click('x86-stop');

    }
    // 14c. Una PC sin sistema (fase 8): arranca del disco, toma el teclado y muestra el anillo 0.
    await js('document.querySelector("[data-test=x86-example-arranque]").click()');
    await sleep(400);
    await click('x86-run');
    await until(`!!${WINDOW}`);
    await sleep(500);
    check('la PC sin sistema muestra su pantalla y espera', await data('d.asmMode !== "idle"'), true);
    await click('x86-tab-machine');
    check('la solapa Anillo 0 dice el modo', await js(`(${BOARD}).querySelector("[data-test=x86-machine]").textContent`), /real/i);
    await shot('14c-sin-sistema');
    await click('x86-window-close');
    await idle();
    const despertar = fs.readFileSync(new URL('../../cursos/ensamblador-32-64/05-el-despertar.md', import.meta.url), 'utf8');
    const largo = despertar.split('### Micro-misión ').find((s) => s.startsWith('R05-N05-P6'));
    const cut = (title) => largo.split(`#### ${title}\n`)[1];
    // La Forja no tiene archivos aparte: el include va adentro del programa.
    const block = (title) => cut(title).split('```asm\n')[1].split('\n```')[0];
    await setCode(block('Solución').replace("include 'despertar.inc'", () => block('Archivos')));
    await sleep(300);
    await click('x86-run');
    await sleep(1500);
    check('sin error', await data('d.asmError ? d.asmError.message : null'), null);
    check('llega a los 64 bits', await js(`(${BOARD}).querySelector("[data-test=x86-machine]").textContent`), /largo/i);
    await shot('14d-64-bits');
    await click('x86-window-close');
    await idle();

    if (process.env.NODE_URL) { // el nodo R03-N05 (/cursos/ensamblador-32-64/nodos/N)
        await go(process.env.NODE_URL);
        await until(`window.Alpine && ${BOARD}`);
        check('la micro-misión muestra el otro archivo del proyecto', await js(`(${BOARD}).querySelector("[data-test=x86-file]").textContent`), /\w+\.asm[\s\S]*format/);
        // La que esté pendiente (las ya resueltas se pliegan): se la reconoce por su código inicial.
        const reinos = fs.readFileSync(new URL('../../cursos/ensamblador-32-64/03-red-de-los-reinos.md', import.meta.url), 'utf8');
        const block = (step, title) => step.split(`#### ${title}\n`)[1].split(/```\w*\n/)[1].split('\n```')[0];
        const now = (await data('d.code')).trim();
        const step = reinos.split('### Micro-misión ').slice(1).find((s) => block(s, 'Código inicial').trim() === now);
        check('la micro-misión abierta está en el .md', !!step, true);
        await setCode(block(step, 'Solución'));
        await sleep(300);
        await click('x86-run');
        await idle();
        check(`${step.slice(0, 10)}: el programa carga su biblioteca`, (await data('d.output')).trim(), block(step, 'Salida esperada').trim());
        await click('x86-tab-libraries');
        await js(`(${BOARD}).scrollIntoView({ block: 'start' })`);
        await shot('15-nodo-proyecto');
    }
    if (process.env.WINDOW_URL) { // un nodo con ventanas (R03-N10): la micro-misión se ve, se cierra y se comprueba
        await go(process.env.WINDOW_URL);
        await until(`window.Alpine && ${BOARD}`);
        const reinos = fs.readFileSync(new URL('../../cursos/ensamblador-32-64/03-red-de-los-reinos.md', import.meta.url), 'utf8');
        const block = (step, title) => step.split(`#### ${title}\n`)[1].split(/```\w*\n/)[1].split('\n```')[0];
        const now = (await data('d.code')).trim();
        const step = reinos.split('### Micro-misión ').slice(1).find((s) => block(s, 'Código inicial').trim() === now);
        check('la micro-misión con ventana está en el .md', !!step, true);
        await setCode(block(step, 'Solución'));
        await sleep(300);
        await click('x86-run');
        await sleep(1500);
        await js(`(${BOARD}).scrollIntoView({ block: 'start' })`);
        await shot('16-nodo-ventana');
        await js(`(${BOARD}).querySelector("[data-test=x86-window-close]")?.click()`);
        await idle();
        await sleep(1500);
        console.log(`  ${step.slice(0, 10)}: ${JSON.stringify(await data('d.output'))} · ${await data('d.status')}`);
        await shot('17-nodo-ventana-cerrada');
    }
} catch (error) {
    fails++;
    console.log(`✗ ${error.message}`);
}
for (const e of errors) { fails++; console.log(`✗ error en la página: ${e}`); }
browser.close();
chrome.kill();
await sleep(500);
try {
    fs.rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
} catch {
    // Chrome todavía estaba cerrando su perfil: queda en la carpeta temporal.
}
console.log(fails ? `\n${fails} con problemas` : '\nTodo bien');
process.exit(fails ? 1 : 0);
