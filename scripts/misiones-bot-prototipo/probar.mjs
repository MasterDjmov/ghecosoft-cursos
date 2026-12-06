// Prueba del prototipo de escenarios (D131), en Chrome sin ventana, abriendo index.html como archivo:
//   node scripts/misiones-bot-prototipo/probar.mjs [carpeta-para-capturas]
// Libre: 200 semillas que se resuelvan con puentes cruzados al río; girar, deshacer y recorrerlo con las flechas.
// Con código: cada micro-misión genera 40 niveles y su solución los resuelve todos; correrla animada; tapar el camino avisa.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import WebSocket from 'ws';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const URL_PAGINA = 'file://' + path.join(AQUI, 'index.html');
const SHOTS = process.argv[2] ?? null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const profile = fs.mkdtempSync(path.join(process.env.TMPDIR ?? '/tmp', 'misiones-bot-'));
const chrome = spawn(process.env.CHROME ?? '/usr/bin/google-chrome', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--window-size=1500,950', '--allow-file-access-from-files', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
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
const shot = async (name) => {
    if (!SHOTS) return;
    await sleep(200);
    const { result } = await page('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOTS, `${name}.png`), Buffer.from(result.data, 'base64'));
};
let fails = 0;
const check = (name, got, want = true) => {
    const ok = JSON.stringify(got) === JSON.stringify(want);
    if (!ok) fails++;
    console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : `: dio ${JSON.stringify(got)}, se esperaba ${JSON.stringify(want)}`}`);
};

await page('Page.navigate', { url: URL_PAGINA });
await sleep(1500);
await js('localStorage.clear()');
await page('Page.reload');
await sleep(1500);
check('carga sin errores', errors, []);
check('arranca con un nivel libre', await js('!!nivel && !nivel.codigo && nivel.n'), 7);
await shot('01-libre');

// ── Libre: 200 semillas en varios tamaños se pueden resolver, con puente
const lote = await js(`(() => {
  const malas = [];
  for (const n of [6, 7, 9, 11]) for (let s = 1; s <= 50; s++) {
    const L = generarLibre(s, n);
    if (!L) { malas.push(n + '/' + s + ': no salió'); continue; }
    const p = revisarNivel(L);
    if (p.length) malas.push(n + '/' + s + ': ' + p.map(x => x.texto).join(' | '));
    if (!Object.values(L.objetos).some(o => o.tipo === 'puente')) malas.push(n + '/' + s + ': sin puente');
  }
  return malas;
})()`);
check('libre: 200 niveles se pueden resolver', lote, []);
check('libre: hay niveles con alturas', await js(`[1,2,3,4,5,6,7,8].some(s => generarLibre(s, 8).altura.flat().some(a => a > 0))`), true);

// girar el puente lo deja mal y la revisión lo dice; deshacer lo arregla; sin puente no se llega
const puente = await js(`Object.entries(nivel.objetos).find(([, o]) => o.tipo === 'puente')[0]`);
const [bx, by] = puente.split(',').map(Number);
await js(`girar(${bx}, ${by})`);
check('girar el puente: la revisión avisa', await js('revisarNivel(nivel).some(p => p.texto.includes("no cruza"))'), true);
await js(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true }))`);
check('Ctrl Z lo vuelve a dejar bien', await js('revisarNivel(nivel).length'), 0);
await js(`herramienta = 'borrar'; aplicar(${bx}, ${by}); herramienta = 'mover'`);
check('sin el puente no se llega a la meta', await js('revisarNivel(nivel).some(p => p.texto.includes("no llega"))'), true);
await js(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true }))`);

// con las flechas: juntar todo y llegar a la meta (recorrido por BFS de cosa en cosa)
const camino = await js(`(() => {
  const ir = (desde, objetivo) => {
    const previo = new Map([[clave(...desde), null]]), cola = [desde];
    while (cola.length) {
      const [x, y] = cola.shift();
      if (x === objetivo[0] && y === objetivo[1]) break;
      DIRS.forEach(([dx, dy], d) => { const k = clave(x + dx, y + dy); if (!previo.has(k) && paso(nivel, x, y, x + dx, y + dy).ok) { previo.set(k, [clave(x, y), d]); cola.push([x + dx, y + dy]); } });
    }
    const pasos = []; let k = clave(...objetivo);
    while (previo.get(k)) { const [antes, d] = previo.get(k); pasos.unshift(d); k = antes; }
    return pasos;
  };
  let aqui = [nivel.inicio.x, nivel.inicio.y], todos = [];
  for (const [k, o] of Object.entries(nivel.objetos)) if (OBJETOS[o.tipo].junta) { const c = desclave(k); todos = todos.concat(ir(aqui, c)); aqui = c; }
  return todos.concat(ir(aqui, [nivel.meta.x, nivel.meta.y]));
})()`);
await js('empezarPrueba()');
const nombres = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'];
for (const [i, d] of camino.entries()) {
    await js(`window.dispatchEvent(new KeyboardEvent('keydown', { key: '${nombres[d]}' }))`);
    if (i === Math.floor(camino.length / 2)) await shot('02-probando');
}
check('con las flechas junta todo y llega a la meta', await js('prueba.fin'), true);
await js('empezarPrueba()');
await js(`document.getElementById('lado').value = 9; nuevo(3)`);
await shot('03-libre-9');

// ── Desde el código de cada micro-misión: 40 semillas, todas resueltas por su solución
const misiones = await js(`MISIONES.map(m => m.id)`);
for (const id of misiones) {
    const r = await js(`(() => {
      const m = MISIONES.find(x => x.id === '${id}');
      const malas = [], recorridos = new Set();
      for (let s = 1; s <= 40; s++) {
        let L;
        try { L = generarDesdeCodigo(m, s); } catch (e) { malas.push(s + ': ' + e.message); continue; }
        const r = probarCodigo(L, m.codigo);
        if (!r.ok) malas.push(s + ': ' + r.error);
        if (revisarNivel(L).length) malas.push(s + ': ' + revisarNivel(L)[0].texto);
        const t0 = r.estado.traza[0];
        recorridos.add(r.estado.traza.map(t => (t.x - t0.x) + ',' + (t.y - t0.y) + ',' + alturaDe(L, t.x, t.y)).join(' '));
      }
      return { malas, distintos: recorridos.size };
    })()`);
    check(`${id}: 40 niveles generados, la solución los resuelve`, r.malas, []);
    console.log(`  ${id}: ${r.distintos} recorrido(s) distinto(s)`);
}
check('el while da recorridos de distinto largo', await js(`(() => { const m = MISIONES.find(x => x.id === 'R01-N06-P2'); return new Set([1,2,3,4,5,6,7,8].map(s => probarCodigo(generarDesdeCodigo(m, s), m.codigo).estado.traza.length)).size > 1; })()`), true);
check('el if sale por las dos ramas (rodea la lava o sigue derecho)', await js(`(() => { const m = MISIONES.find(x => x.id === 'R01-N05-P1'); return new Set([1,2,3,4,5,6,7,8,9,10].map(s => probarCodigo(generarDesdeCodigo(m, s), m.codigo).estado.traza.some(t => t.accion === 'girar'))).size === 2; })()`), true);
check('el de los escalones sube', await js(`(() => { const m = MISIONES.find(x => x.id === 'R01-N06-P4'); const L = generarDesdeCodigo(m, 1); return Math.max(...L.altura.flat()) >= 2; })()`), true);

// en la página: elegir la misión de los escalones, generar, correr la solución animada
await js(`document.getElementById('mision').value = 'R01-N06-P4'; document.getElementById('mision').onchange()`);
check('con misión: el nivel lleva su código', await js('nivel.mision'), 'R01-N06-P4');
check('con misión: la revisión dice que la solución lo resuelve', await js(`document.getElementById('problemas').textContent.includes('resuelve')`), true);
await shot('04-mision-escalones');
await js(`document.getElementById('correr').click()`);
await sleep(320 * 12);
await shot('05-corriendo');
await sleep(2500);
check('correr la solución termina bien', await js(`document.getElementById('salida').textContent`), '✓ Resolvió el nivel.');

// si el administrador tapa el camino, la revisión avisa que la solución ya no anda
const tapar = await js(`(() => { const r = probarCodigo(nivel, nivel.codigo); const t = r.estado.traza.find(t => t.accion === 'saltar'); return [t.x, t.y]; })()`);
await js(`herramienta = 'barril'; aplicar(${tapar[0]}, ${tapar[1]}); herramienta = 'mover'`);
check('tapar el camino: la revisión avisa que la solución ya no resuelve', await js(`revisarNivel(nivel).some(p => p.texto.includes('ya no resuelve'))`), true);
await shot('06-tapado');
await js(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true }))`);

for (const id of ['R01-N05-P1', 'R01-N06-P2', 'R01-N06-P1']) {
    await js(`document.getElementById('mision').value = '${id}'; document.getElementById('mision').onchange()`);
    await shot(`07-${id}`);
}
await js(`document.getElementById('variantes').click()`);
check('probar 20 variantes', await js(`document.getElementById('salida').textContent.startsWith('20 de 20')`), true);
check('sin errores al final', errors, []);
console.log(fails ? `\n${fails} con problemas` : '\nTodo bien');
browser.close();
chrome.kill();
process.exit(fails ? 1 : 0);
