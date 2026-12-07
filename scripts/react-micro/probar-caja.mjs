// Prueba de aceptación de React en la caja (D132), en Chrome sin ventana: el compilador con JSX y los tipos de React,
// el componente montado solo, el estado y los eventos, los campos, cuántas veces se dibuja cada componente, varios
// archivos, CSS y CSS Modules, efectos con el reloj de la caja, Zustand (con persist), React Router, fetch al Puerto,
// y los errores y avisos de React en criollo. Correrla después de tocar react.js, js-caja.js o js-sandbox/world.js:
//   node scripts/build-react-toolchain.mjs   (una vez)
//   node scripts/react-micro/probar-caja.mjs [--only=texto]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import WebSocket from 'ws';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const only = (process.argv.find((a) => a.startsWith('--only=')) ?? '').slice(7);

const CASES = [
    ['el componente se monta solo', `export default function App() {\n  return <h1>Hola, Vex</h1>;\n}`, { checks: 'h1' }, { output: '── Estado ──\nh1: Hola, Vex' }],
    ['estado y click: el contador y cuántas veces se dibujó', `import { useState } from 'react';\nexport default function Contador() {\n  const [n, setN] = useState(0);\n  return <div><p id="n">{n}</p><button onClick={() => setN(n + 1)}>Sumar</button></div>;\n}`,
        { events: 'click button\nclick button\nclick button', checks: '#n\ndibujos Contador' }, { output: '── Estado ──\n#n: 3\ndibujos Contador: 4' }],
    ['un campo controlado recibe lo que se escribe', `import { useState } from 'react';\nexport default function App() {\n  const [nombre, setNombre] = useState('');\n  return <>\n    <input id="nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} />\n    <p id="saludo">Hola, {nombre || 'nadie'}</p>\n  </>;\n}`,
        { events: 'escribir #nombre Vex', checks: '#saludo\n#nombre @value' }, { output: '── Estado ──\n#saludo: Hola, Vex\n#nombre @value: Vex' }],
    ['console.log de un componente va a la salida', `export default function App() {\n  console.log('dibujando');\n  return <p>listo</p>;\n}`, {}, { output: 'dibujando' }],
    ['un error de tipos no dibuja nada y dice la línea', `type Props = { vida: number };\nfunction Barra({ vida }: Props) {\n  return <p>{vida}</p>;\n}\nexport default function App() {\n  return <Barra vida="mucha" />;\n}`, {},
        { errorIncludes: 'Línea 6', errorIncludes2: 'Prismalia no encendió', syntax: true, line: 6 }],
    ['JSX con dos etiquetas de afuera (slime)', `export default function App() {\n  return <h1>Uno</h1><p>Dos</p>;\n}`, {}, { errorIncludes: 'Línea 2', syntax: true }],
    ['sin export default avisa', `function App() {\n  return <p>hola</p>;\n}`, {}, { errorIncludes: 'export default', syntax: true }],
    ['una lista sin key avisa (orco)', `const gemas = ['roja', 'azul'];\nexport default function App() {\n  return <ul>{gemas.map((g) => <li>{g}</li>)}</ul>;\n}`, { checks: 'li #' }, { output: '── Estado ──\nli #: 2', noteIncludes: 'key' }],
    ['un objeto entero en la pantalla (goblin)', `const vex = { nombre: 'Vex' };\nexport default function App() {\n  return <p>{vex as any}</p>;\n}`, {}, { errorIncludes: 'objeto entero' }],
    ['setState mientras se dibuja (troll)', `import { useState } from 'react';\nexport default function App() {\n  const [n, setN] = useState(0);\n  setN(n + 1);\n  return <p>{n}</p>;\n}`, {}, { errorIncludes: 'sin fin' }],
    ['un error al ejecutar dice la línea del .tsx', `export default function App() {\n  const datos: any = undefined;\n\n  return <p>{datos.nombre}</p>;\n}`, {}, { errorIncludes: 'línea 4', line: 4 }],
    ['varios archivos: con y sin extensión, datos y CSS', `import Pieza from './Pieza';\nimport { Brazo } from './Pieza.tsx';\nimport { PIEZAS } from './datos';\nimport './estilos.css';\nexport default function App() {\n  return <main>{PIEZAS.map((p) => <Pieza key={p} nombre={p} />)}<Brazo /></main>;\n}`,
        { files: { 'Pieza.tsx': `export default function Pieza({ nombre }: { nombre: string }) {\n  return <p className="pieza">{nombre}</p>;\n}\nexport function Brazo() {\n  return <p className="pieza">brazo</p>;\n}`, 'datos.ts': `export const PIEZAS: string[] = ['cabeza', 'torso'];`, 'estilos.css': `.pieza { color: rgb(0, 200, 255); }` }, checks: '.pieza\nestilo .pieza { color }' },
        { output: '── Estado ──\n.pieza: cabeza\n.pieza: torso\n.pieza: brazo\nestilo .pieza { color }: rgb(0, 200, 255)' }],
    ['CSS Modules: las clases cambian de nombre', `import estilos from './App.module.css';\nexport default function App() {\n  return <button className={estilos.boton}>Encender</button>;\n}`,
        { files: { 'App.module.css': `.boton { background: rgb(1, 2, 3); }\n@media (min-width: 600px) { .boton { padding: 4px; } }` }, checks: 'button @class\nestilo button { background-color }' },
        { output: '── Estado ──\nbutton @class: boton__App\nestilo button { background-color }: rgb(1, 2, 3)' }],
    ['useEffect con setInterval y su limpieza, con el reloj de la caja', `import { useEffect, useState } from 'react';\nexport default function Reloj() {\n  const [s, setS] = useState(0);\n  useEffect(() => {\n    const id = setInterval(() => setS((x) => x + 1), 1000);\n    return () => clearInterval(id);\n  }, []);\n  return <p id="s">{s}</p>;\n}`,
        { events: 'esperar 3000', checks: '#s' }, { output: '── Estado ──\n#s: 3' }],
    ['Zustand: el Núcleo compartido entre dos componentes', `import { create } from 'zustand';\ntype Nucleo = { energia: number; cargar: () => void };\nconst useNucleo = create<Nucleo>()((set) => ({ energia: 0, cargar: () => set((s) => ({ energia: s.energia + 10 })) }));\nfunction Boton() {\n  const cargar = useNucleo((s) => s.cargar);\n  return <button onClick={cargar}>Cargar</button>;\n}\nfunction Medidor() {\n  const energia = useNucleo((s) => s.energia);\n  return <p id="energia">{energia}</p>;\n}\nexport default function App() {\n  return <><Medidor /><Boton /></>;\n}`,
        { events: 'click button\nclick button', checks: '#energia\ndibujos Boton\ndibujos Medidor' }, { output: '── Estado ──\n#energia: 20\ndibujos Boton: 1\ndibujos Medidor: 3' }],
    ['Zustand con persist guarda en localStorage', `import { create } from 'zustand';\nimport { persist } from 'zustand/middleware';\nconst useRecord = create<{ record: number; subir: () => void }>()(persist((set) => ({ record: 0, subir: () => set((s) => ({ record: s.record + 1 })) }), { name: 'record' }));\nexport default function App() {\n  const { record, subir } = useRecord();\n  return <button onClick={subir}>{record}</button>;\n}`,
        { events: 'click button', checks: 'button\nlocal record' }, { output: '── Estado ──\nbutton: 1\nlocal record: {"state":{"record":1},"version":0}' }],
    ['React Router: enlaces y parámetros', `import { MemoryRouter, Routes, Route, Link, useParams } from 'react-router';\nfunction Barrio() {\n  const { nombre } = useParams();\n  return <h2>Barrio {nombre}</h2>;\n}\nexport default function App() {\n  return <MemoryRouter>\n    <Link to="/barrio/talleres">Ir</Link>\n    <Routes>\n      <Route path="/" element={<h2>Inicio</h2>} />\n      <Route path="/barrio/:nombre" element={<Barrio />} />\n    </Routes>\n  </MemoryRouter>;\n}`,
        { events: 'click a', checks: 'h2' }, { output: '── Estado ──\nh2: Barrio talleres' }],
    ['BrowserRouter: rutas, «atrás», «ir» y la ruta en el Estado', `import { BrowserRouter, Routes, Route, NavLink } from 'react-router';\nexport default function App() {\n  return <BrowserRouter>\n    <nav><NavLink to="/">Inicio</NavLink> <NavLink to="/tienda">Tienda</NavLink></nav>\n    <Routes>\n      <Route path="/" element={<h2>Inicio</h2>} />\n      <Route path="/tienda" element={<h2>Tienda de Lumen</h2>} />\n      <Route path="*" element={<h2>No existe</h2>} />\n    </Routes>\n  </BrowserRouter>;\n}`,
        { events: 'click nav a:nth-child(2)\nir /nada\natrás', checks: 'h2\nruta\n.active' }, { output: '── Estado ──\nh2: Tienda de Lumen\nruta: /tienda\n.active: Tienda' }],
    ['createBrowserRouter empieza en la ruta de la consigna', `import { createBrowserRouter, RouterProvider } from 'react-router';\nconst router = createBrowserRouter([\n  { path: '/', element: <h2>Inicio</h2> },\n  { path: '/libros/:id', element: <h2>Un libro</h2> },\n]);\nexport default function App() {\n  return <RouterProvider router={router} />;\n}`,
        { route: '/libros/3', checks: 'h2\nruta' }, { output: '── Estado ──\nh2: Un libro\nruta: /libros/3' }],
    ['fetch al Puerto en un efecto: cargando y después los datos', `import { useEffect, useState } from 'react';\nexport default function App() {\n  const [puestos, setPuestos] = useState<{ nombre: string }[] | null>(null);\n  useEffect(() => {\n    fetch('/puerto/puestos').then((r) => r.json()).then(setPuestos);\n  }, []);\n  if (!puestos) return <p>Cargando…</p>;\n  return <ul>{puestos.map((p) => <li key={p.nombre}>{p.nombre}</li>)}</ul>;\n}`,
        { events: 'esperar 2000', checks: 'li #\np #' }, { outputIncludes: 'li #: ', outputExcludes: 'li #: 0' }],
    ['el árbol de componentes con props y estado', `import { useState } from 'react';\nfunction Pieza({ nombre }: { nombre: string }) {\n  const [on, setOn] = useState(true);\n  return <p onClick={() => setOn(!on)}>{nombre}</p>;\n}\nexport default function Vex() {\n  return <div><Pieza nombre="cabeza" /><Pieza nombre="brazo" /></div>;\n}`,
        { checks: 'componentes' }, { output: "── Estado ──\ncomponentes: Vex\ncomponentes:   Pieza (nombre='cabeza') estado: true\ncomponentes:   Pieza (nombre='brazo') estado: true" }],
    ['su propio createRoot (como el main.tsx de Vite)', `import { createRoot } from 'react-dom/client';\nfunction App() {\n  return <h1>Encendida</h1>;\n}\ncreateRoot(document.getElementById('root')!).render(<App />);`, { checks: 'h1' }, { output: '── Estado ──\nh1: Encendida' }],
    ['en JavaScript (.jsx), sin tipos', `import { useState } from 'react';\nexport default function App() {\n  const [n, setN] = useState('a');\n  return <button onClick={() => setN(n + 'a')}>{n}</button>;\n}`, { jsx: true, events: 'click button', checks: 'button' }, { output: '── Estado ──\nbutton: aa' }],
    ['micro-misión de tipo Compilador: una prop que falta', `function Barra({ vida }: { vida: number }) {\n  return <p>{vida}</p>;\n}\nexport default function App() {\n  return <Barra />;\n}`, { compiler: true }, { output: 'TS2741 en la línea 5' }],
    ['la caja sigue sin ver afuera', `export default function App() {\n  let msg = 'no';\n  try { msg = String(window.parent.document.title); } catch (e) { msg = 'bloqueado'; }\n  return <p>{msg}</p>;\n}`, { checks: 'p' }, { output: '── Estado ──\np: bloqueado' }],
    ['en vivo: la app queda para tocarla', `import { useState } from 'react';\nexport default function App() {\n  const [n, setN] = useState(0);\n  return <button onClick={() => { setN(n + 1); console.log('toque', n + 1); }}>{n}</button>;\n}`, { live: true }, { output: '', liveClick: 'button', liveIncludes: 'toque 1' }],
];

// Vite sirve los ejecutores (con los workers y ?raw) y public/toolchains.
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

let passed = 0;
let failed = 0;
for (const [name, code, options, expect] of CASES) {
    if (only && !name.includes(only)) continue;
    const t0 = Date.now();
    let result;
    try {
        result = await evaluate(`window.correr(${JSON.stringify(code)}, ${JSON.stringify(options)})`);
        if (expect.liveClick) {
            // En vivo el alumno toca de verdad: un click con el mouse de Chrome sobre el botón de la caja.
            const box = await evaluate(`(() => { const r = document.querySelector('#vivo').getBoundingClientRect(); return { x: r.left + 20, y: r.top + 12 }; })()`);
            await page('Input.dispatchMouseEvent', { type: 'mousePressed', x: box.x, y: box.y, button: 'left', clickCount: 1 });
            await page('Input.dispatchMouseEvent', { type: 'mouseReleased', x: box.x, y: box.y, button: 'left', clickCount: 1 });
            await new Promise((d) => setTimeout(d, 800));
            result.live = await evaluate('window.ultimoVivo ?? ""');
        }
    } catch (e) {
        result = { crash: e.message };
    }
    const elapsed = Date.now() - t0;
    const problems = [];
    const error = String(result.error ?? '');
    if (result.crash) problems.push(`se rompió: ${result.crash}`);
    if ('output' in expect && result.output !== expect.output) problems.push(`salida:\n${JSON.stringify(result.output)}\nesperada:\n${JSON.stringify(expect.output)}`);
    if (expect.outputIncludes && !String(result.output).includes(expect.outputIncludes)) problems.push(`salida: ${JSON.stringify(result.output)}`);
    if (expect.outputExcludes && String(result.output).includes(expect.outputExcludes)) problems.push(`salida: ${JSON.stringify(result.output)}`);
    for (const key of ['errorIncludes', 'errorIncludes2']) if (expect[key] && !error.includes(expect[key])) problems.push(`error: ${JSON.stringify(result.error)} (tenía que decir «${expect[key]}»)`);
    if (!expect.errorIncludes && result.error) problems.push(`no tenía que fallar: ${result.error}`);
    if (expect.syntax && !result.syntax) problems.push('tenía que frenar antes de ejecutar');
    if (expect.line && result.line !== expect.line) problems.push(`línea marcada: ${result.line} (se esperaba ${expect.line})`);
    if (expect.noteIncludes && !(result.notes ?? []).some((n) => n.includes(expect.noteIncludes))) problems.push(`notas: ${JSON.stringify(result.notes)}`);
    if (expect.liveIncludes && !String(result.live ?? '').includes(expect.liveIncludes)) problems.push(`en vivo: ${JSON.stringify(result.live)}`);
    if (problems.length) {
        failed++;
        console.log(`✗ ${name}\n    ${problems.join('\n    ')}`);
    } else {
        passed++;
        console.log(`✓ ${name} (${elapsed} ms)`);
    }
}
if (pageErrors.length) {
    failed++;
    console.log(`✗ errores en la página de afuera: ${pageErrors.join(' | ')}`);
}
browser.close();
chrome.kill();
await server.close();
console.log(`\n${passed} bien, ${failed} mal.`);
process.exit(failed ? 1 : 0);
