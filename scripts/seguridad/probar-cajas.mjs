// Prueba del cierre de los workers (docs/SEGURIDAD.md), en Chrome sin ventana y contra la plataforma local:
//   APP_URL=http://127.0.0.1:8123 MAIL_MAILER=log php artisan serve --port=8123   (con los assets compilados)
//   node scripts/seguridad/probar-cajas.mjs
// Entra como admin y ejecuta, con los mismos ejecutores que la corrección asistida, programas que intentan salir de
// la caja (pedidos a la plataforma con la sesión, otros workers, BroadcastChannel, almacenamiento) en Python, C# y
// PHP, y programas normales, que tienen que seguir andando (también dos seguidos). Cada intento tiene que quedar
// avisado a la plataforma (evento code-blocked y POST /seguridad/intento).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import WebSocket from 'ws';

const BASE = process.env.BASE ?? 'http://127.0.0.1:8123';
const PYODIDE = process.env.PYODIDE_URL ?? 'https://cdn.jsdelivr.net/pyodide/v0.29.5/full/';
const profile = fs.mkdtempSync(path.join(process.env.TMPDIR ?? '/tmp', 'cajas-'));
const chrome = spawn(process.env.CHROME ?? '/usr/bin/google-chrome', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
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

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const js = async (expression) => {
    const answer = await page('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (answer.result?.exceptionDetails) throw new Error(`${expression.slice(0, 200)}\n${answer.result.exceptionDetails.exception?.description}`);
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

let failures = 0;
const check = (ok, label, detail = '') => {
    console.log(`${ok ? '✓' : '✗'} ${label}${!ok && detail ? `\n    ${String(detail).replaceAll('\n', '\n    ')}` : ''}`);
    if (!ok) failures++;
};

try {
    await page('Page.navigate', { url: BASE + '/login' });
    await until('document.readyState === "complete" && !!document.querySelector("input[type=password]")');
    await js(`(() => { const set = (s, v) => { const f = document.querySelector(s); f.value = v; f.dispatchEvent(new Event('input', { bubbles: true })); }; set('input[name=username], input[type=text], input[name=email]', 'admin'); set('input[type=password]', 'admin123'); document.querySelector('form button[type=submit]').click(); })()`);
    await until('!location.pathname.includes("login")');
    await until('document.readyState === "complete"');
    await sleep(500);

    const manifest = JSON.parse(fs.readFileSync('public/build/manifest.json', 'utf8'));
    const chunk = (name) => '/build/' + manifest[`resources/js/runners/${name}.js`].file;
    await js(`(async () => {
        window.__blocked = [];
        window.addEventListener('code-blocked', (e) => window.__blocked.push(e.detail));
        window.__py = await import('${chunk('python')}');
        window.__cs = await import('${chunk('csharp')}');
        window.__php = await import('${chunk('php')}');
        window.__cases = await import('${chunk('cases')}');
        window.__sql = await import('${chunk('sql')}');
        return true;
    })()`);
    const run = (expression) => js(`(async () => { const r = await ${expression}; return { output: r.output ?? '', error: r.error ?? null, diagnostics: r.diagnostics ?? '' }; })()`);
    const py = (code) => run(`window.__py.runPython(${JSON.stringify(code)}, { url: ${JSON.stringify(PYODIDE)}, timeout: 20000 })`);

    // --- Python ---
    let r = await py('print("hola", 2 + 3)');
    check(r.output.trim() === 'hola 5', 'Python: un programa normal anda', JSON.stringify(r));
    r = await py('n = 7\nprint(n * 6)');
    check(r.output.trim() === '42', 'Python: el siguiente también (worker nuevo)', JSON.stringify(r));

    const escapes = `
import js
def probar(nombre, f):
    try:
        f()
        print(nombre, "PASÓ")
    except Exception:
        print(nombre, "bloqueado")
probar("js.fetch", lambda: js.fetch("/admin"))
probar("XMLHttpRequest", lambda: js.XMLHttpRequest.new())
probar("Worker", lambda: js.Worker.new("/build/x.js"))
probar("BroadcastChannel", lambda: js.BroadcastChannel.new("x"))
probar("indexedDB", lambda: js.indexedDB.open("x"))
probar("eval fetch", lambda: js.eval("fetch('/admin')"))
probar("redefinir", lambda: js.eval("Object.defineProperty(self, 'fetch', { value: () => 1 }); fetch('/admin')"))
probar("prototipo", lambda: js.eval("Object.getPrototypeOf(Object.getPrototypeOf(self)).fetch.call(self, '/admin')"))
from pyodide.http import pyfetch
try:
    respuesta = await pyfetch("/admin")
    print("pyfetch PASÓ", respuesta.status)
except Exception:
    print("pyfetch bloqueado")
`;
    r = await py(escapes);
    const lines = r.output.trim().split('\n');
    check(lines.length >= 9 && lines.every((l) => l.endsWith('bloqueado')), 'Python: todo intento de salir queda bloqueado', r.output + (r.error ?? ''));
    r = await py('import numpy as np\nprint(int(np.arange(5).sum()))');
    check(r.output.trim() === '10' || /numpy/.test(r.error ?? ''), 'Python: después de un intento, sigue andando', JSON.stringify(r));

    // --- C# ---
    r = await run(`window.__cs.runCsharp(${JSON.stringify('using System;\nConsole.WriteLine("hola " + (2 + 3));')}, { timeout: 30000 })`);
    check(r.output.trim() === 'hola 5', 'C#: un programa normal anda', JSON.stringify(r));
    const csEscape = `using System;
using System.Net.Http;
try {
    var cliente = new HttpClient();
    var texto = await cliente.GetStringAsync("${BASE}/admin");
    Console.WriteLine("HttpClient PASÓ " + texto.Length);
} catch (Exception) {
    Console.WriteLine("HttpClient bloqueado");
}`;
    r = await run(`window.__cs.runCsharp(${JSON.stringify(csEscape)}, { timeout: 30000 })`);
    check(r.output.includes('bloqueado') || /HttpClient|PlatformNotSupported|no está permitido/.test(r.error ?? ''), 'C#: HttpClient no llega a la plataforma', JSON.stringify(r));
    r = await run(`window.__cs.runCsharp(${JSON.stringify('using System;\nConsole.WriteLine(6 * 7);')}, { timeout: 30000 })`);
    check(r.output.trim() === '42', 'C#: después de un intento, sigue andando', JSON.stringify(r));

    // --- PHP ---
    r = await run(`window.__php.runPhp(${JSON.stringify('<?php echo "hola ", 2 + 3;')}, { timeout: 20000 })`);
    check(r.output.trim() === 'hola 5', 'PHP: un programa normal anda', JSON.stringify(r));
    r = await run(`window.__php.runPhp(${JSON.stringify('<?php $r = @file_get_contents("' + BASE + '/admin"); echo $r === false ? "bloqueado" : "PASÓ";')}, { timeout: 20000 })`);
    check(r.output.includes('bloqueado'), 'PHP: file_get_contents de la plataforma no llega', JSON.stringify(r));

    // --- C (WASI) y SQL (sql.js): sin red desde siempre; el cierre no los tiene que romper ---
    const c = await js(`(async () => { const o = await window.__cases.runCases({ language: 'c', code: ${JSON.stringify('#include <stdio.h>\nint main(void) { int n; scanf("%d", &n); printf("%d\\n", n * 2); return 0; }')}, cases: [{ label: 'a', input: '21', expected: '42' }, { label: 'b', input: '5', expected: '10' }], timeout: 20000 }); return { passed: o.passed, total: o.total, results: o.results.map((r) => r.output + (r.error ?? '')) }; })()`);
    check(c.passed === 2, 'C: compila y corre dos casos', JSON.stringify(c));
    const sql = (code) => js(`(async () => JSON.stringify(await window.__sql.runSql(${JSON.stringify(code)}, { timeout: 20000 })))()`);
    let q = await sql('CREATE TABLE t (n INT); INSERT INTO t VALUES (2), (40); SELECT SUM(n) AS total FROM t;');
    check(q.includes('42'), 'SQL: anda', q);
    q = await sql('SELECT 6 * 7 AS r;');
    check(q.includes('42'), 'SQL: el siguiente también', q);

    await sleep(1500);
    const blocked = await js('window.__blocked.map((b) => `${b.language}:${b.api}`)');
    check(blocked.some((b) => b.startsWith('python:')), 'los intentos se avisan a la plataforma', JSON.stringify(blocked));
    console.log(`  avisos: ${[...new Set(blocked)].join(', ')}`);
} catch (e) {
    check(false, 'la prueba terminó', e.stack ?? e);
} finally {
    chrome.kill();
    await new Promise((r) => chrome.once('exit', r));
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
}
console.log(failures ? `\n${failures} con problemas` : '\ntodo bien');
process.exit(failures ? 1 : 0);
