// Abre Chrome sin ventana con React en la caja (D132) cargado, servido por un Vite propio (vite.config.mjs, sin el
// plugin de Laravel): lo usan las pruebas de la caja (probar-caja.mjs) y las del curso (js-micro/probar.mjs con un
// curso `lenguaje: react`). Hace falta el paquete armado: node scripts/build-react-toolchain.mjs
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import WebSocket from 'ws';

const HERE = path.dirname(fileURLToPath(import.meta.url));

export async function openBench() {
    const server = await createServer({ configFile: path.join(HERE, 'vite.config.mjs'), server: { port: 17890 + Math.floor(Math.random() * 100) } });
    await server.listen();
    const base = server.resolvedUrls.local[0].replace(/\/$/, '');

    const profile = fs.mkdtempSync(path.join(process.env.TMPDIR ?? '/tmp', 'caja-react-'));
    const chrome = spawn(process.env.CHROME ?? '/usr/bin/google-chrome', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
    const wsUrl = await new Promise((resolve, reject) => {
        chrome.stderr.on('data', (d) => { const m = String(d).match(/ws:\/\/[^\s]+/); if (m) resolve(m[0]); });
        setTimeout(() => reject(new Error('Chrome no arrancó')), 15000);
    });
    const browser = new WebSocket(wsUrl);
    await new Promise((r) => browser.on('open', r));
    let id = 0;
    const pending = new Map();
    const pageErrors = [];
    browser.on('message', (m) => {
        const d = JSON.parse(m);
        if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); }
        if (d.method === 'Runtime.exceptionThrown') pageErrors.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text);
    });
    const send = (method, params = {}, sessionId) => new Promise((r) => { const i = ++id; pending.set(i, r); browser.send(JSON.stringify({ id: i, method, params, sessionId })); });
    const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' });
    const { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
    const page = (method, params) => send(method, params, sessionId);
    const evaluate = async (expression) => {
        const answer = await page('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
        if (answer.result?.exceptionDetails) throw new Error(answer.result.exceptionDetails.exception?.description ?? 'error en Chrome');
        return answer.result.result?.value;
    };
    await page('Page.enable');
    await page('Runtime.enable');
    await page('Page.navigate', { url: `${base}/scripts/react-micro/banco.html` });
    for (let i = 0; i < 200 && !(await evaluate('window.listo === true').catch(() => false)); i++) await new Promise((r) => setTimeout(r, 100));

    return {
        /** Corre el código con runReact (react.js), como el botón Ejecutar. */
        run: (code, options = {}) => evaluate(`window.correr(${JSON.stringify(code)}, ${JSON.stringify(options)})`),
        evaluate,
        page,
        pageErrors,
        async close() {
            browser.close();
            chrome.kill();
            await new Promise((r) => (chrome.exitCode !== null ? r() : chrome.once('exit', r)));
            await server.close();
            try {
                fs.rmSync(profile, { recursive: true, force: true });
            } catch {
                // Chrome a veces termina de escribir su perfil después de cerrarse.
            }
        },
    };
}
