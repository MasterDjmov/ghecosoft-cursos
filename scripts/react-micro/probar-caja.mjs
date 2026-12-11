// Prueba de aceptación de React en la caja (D132), en Chrome sin ventana: el compilador con JSX y los tipos de React,
// el componente montado solo, el estado y los eventos, los campos, cuántas veces se dibuja cada componente, varios
// archivos, CSS y CSS Modules, efectos con el reloj de la caja, Zustand (con persist), React Router, fetch al Puerto,
// y los errores y avisos de React en criollo. Correrla después de tocar react.js, js-caja.js o js-sandbox/world.js:
//   node scripts/build-react-toolchain.mjs   (una vez)
//   node scripts/react-micro/probar-caja.mjs [--only=texto]
import { openBench } from './banco.mjs';

const only = (process.argv.find((a) => a.startsWith('--only=')) ?? '').slice(7);

const CASES = [
    ['React.lazy: el módulo se baja al abrirlo y la pieza aparece después del «Cargando…»', `import { lazy, Suspense, useState } from 'react';\nconst Mapa = lazy(() => import('./Mapa'));\nconsole.log('Arranca el Borde');\nexport default function App() {\n  const [ver, setVer] = useState(false);\n  return <div><button onClick={() => setVer(true)}>Ver mapa</button>{ver && <Suspense fallback={<p>Cargando el mapa…</p>}><Mapa /></Suspense>}</div>;\n}`,
        { files: { 'Mapa.tsx': `console.log('Se bajó el mapa');\nexport default function Mapa() { return <p id="mapa">El mapa del Borde</p>; }` }, events: 'click button', checks: '#mapa' },
        { output: 'Arranca el Borde\nSe bajó el mapa\n── Estado ──\n#mapa: El mapa del Borde' }],
    ['BrowserRouter con basename: la app publicada en una carpeta', `import { BrowserRouter, Routes, Route, Link } from 'react-router';\nexport default function App() {\n  return <BrowserRouter basename="/borde"><Link to="/antenas">Antenas</Link><Routes><Route path="/" element={<h2>Inicio</h2>} /><Route path="/antenas" element={<h2>Antenas</h2>} /></Routes></BrowserRouter>;\n}`,
        { events: 'click a', checks: 'h2\nruta\na @href' }, { output: '── Estado ──\nh2: Antenas\nruta: /borde/antenas\na @href: /borde/antenas' }],
    ['import.meta.env: las VITE_ de .env y .env.production, y las otras no llegan', `import { useEffect, useState } from 'react';\nconst PUERTO: string = import.meta.env.VITE_PUERTO;\nexport default function App() {\n  const [n, setN] = useState(0);\n  useEffect(() => { fetch(PUERTO + '/puestos').then((r) => r.json()).then((d) => setN(d.length)); }, []);\n  return <div><p id="modo">{import.meta.env.MODE} {String(import.meta.env.PROD)} {String(import.meta.env.CLAVE)}</p><p id="n">{n}</p></div>;\n}`,
        { files: { '.env': 'VITE_PUERTO=/nada\nCLAVE=secreta', '.env.production': 'VITE_PUERTO="/puerto"' }, checks: '#modo\n#n\npedidos' },
        { output: '── Estado ──\n#modo: production true undefined\n#n: 4\npedidos: GET /puerto/puestos → 200' }],
    ['pruebas: Testing Library, user-event y el vitest de la caja (una bien y una mal)', `import { describe, it, expect, vi } from 'vitest';\nimport { render, screen } from '@testing-library/react';\nimport userEvent from '@testing-library/user-event';\nimport Contador from './Contador';\ndescribe('Contador', () => {\n  it('suma al tocar', async () => {\n    const avisar = vi.fn();\n    render(<Contador avisar={avisar} />);\n    await userEvent.click(screen.getByRole('button', { name: 'Sumar' }));\n    expect(screen.getByText('Cuenta: 1')).toBeInTheDocument();\n    expect(avisar).toHaveBeenCalledWith(1);\n  });\n  it('arranca en 5', () => {\n    render(<Contador avisar={() => {}} />);\n    expect(screen.getByRole('heading')).toHaveTextContent('Cuenta: 5');\n  });\n});`,
        { files: { 'Contador.tsx': `import { useState } from 'react';\nexport default function Contador({ avisar }: { avisar: (n: number) => void }) {\n  const [n, setN] = useState(0);\n  return <div><h2>Cuenta: {n}</h2><button onClick={() => { setN(n + 1); avisar(n + 1); }}>Sumar</button></div>;\n}` } },
        { output: '✓ Contador › suma al tocar\n✗ Contador › arranca en 5\n    expect(…).toHaveTextContent: el texto es "Cuenta: 0" y se esperaba "Cuenta: 5"\n\n2 pruebas: 1 bien, 1 mal' }],
    ['React Native (react-native-web): Pressable, TextInput, estilos y FlatList en el celular de mentira', `import { useState } from 'react';\nimport { View, Text, Pressable, TextInput, StyleSheet, FlatList } from 'react-native';\nexport default function App() {\n  const [n, setN] = useState(0);\n  const [nombre, setNombre] = useState('');\n  return (\n    <View style={e.pantalla}>\n      <Text nativeID="cuenta" style={e.cuenta}>Cuenta: {n}</Text>\n      <Pressable testID="sumar" accessibilityRole="button" onPress={() => setN(n + 1)}><Text>Sumar</Text></Pressable>\n      <TextInput testID="nombre" value={nombre} onChangeText={setNombre} />\n      <Text nativeID="hola">Hola, {nombre}</Text>\n      <FlatList data={['a', 'b']} keyExtractor={(x) => x} renderItem={({ item }) => <Text>{item}</Text>} />\n    </View>\n  );\n}\nconst e = StyleSheet.create({ pantalla: { flex: 1, padding: 16 }, cuenta: { fontSize: 24, color: '#0ea5e9' } });`,
        { events: 'click [data-testid=sumar]\nclick [data-testid=sumar]\nescribir [data-testid=nombre] Vex', checks: '#cuenta\n#hola\nestilo #cuenta { color }\n[data-testid=sumar] @role\n.celular #' },
        { output: '── Estado ──\n#cuenta: Cuenta: 2\n#hola: Hola, Vex\nestilo #cuenta { color }: rgb(14, 165, 233)\n[data-testid=sumar] @role: button\n.celular #: 1' }],
    ['React Native: Platform dice android, la pantalla mide 360 × 740 y gira', `import { View, Text, Platform, useWindowDimensions } from 'react-native';\nexport default function App() {\n  const { width, height } = useWindowDimensions();\n  return (\n    <View style={{ flex: 1 }}>\n      <Text testID="so">{Platform.OS} {Platform.select({ android: 'verde', default: 'gris' })}</Text>\n      <Text testID="medida">{width} × {height}</Text>\n    </View>\n  );\n}`,
        { events: 'girar', checks: '#so\n#medida\norientación\npantalla' },
        { output: '── Estado ──\n#so: android verde\n#medida: 740 × 360\norientación: horizontal\npantalla: android verde\npantalla: 740 × 360' }],
    ['React Native: un texto suelto en un View rompe la app (goblin) y sale la pantalla roja', `import { View } from 'react-native';\nexport default function App() {\n  return <View>Hola, islas</View>;\n}`,
        { checks: '.celular-error #' }, { errorIncludes: 'quedó suelto en un <View>', outputIncludes: '.celular-error #: 1' }],
    ['React Native: la zona segura, la barra de arriba y el SafeAreaView de Android que no hace nada', `import { View, Text, SafeAreaView as SinNada } from 'react-native';\nimport { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';\nimport { StatusBar } from 'expo-status-bar';\nfunction Bordes() {\n  const b = useSafeAreaInsets();\n  return <Text testID="bordes">{b.top} {b.bottom} {b.left}</Text>;\n}\nexport default function App() {\n  return (\n    <SafeAreaProvider>\n      <StatusBar style="light" backgroundColor="#0f172a" />\n      <SafeAreaView testID="cuidada"><Bordes /></SafeAreaView>\n      <SinNada testID="sinnada"><Text>x</Text></SinNada>\n    </SafeAreaProvider>\n  );\n}`,
        { events: 'girar', checks: '#bordes\nestilo #cuidada { padding-left }\nestilo #sinnada { padding-top }\nbarra' },
        { output: '── Estado ──\n#bordes: 24 12 32\nestilo #cuidada { padding-left }: 32px\nestilo #sinnada { padding-top }: 0px\nbarra: texto claro, fondo #0f172a' }],
    ['React Native: «atrás» lo atiende BackHandler; sin él, la app se cerraría; tocar por testID y por texto', `import { useEffect, useState } from 'react';\nimport { View, Text, Pressable, BackHandler } from 'react-native';\nexport default function App() {\n  const [abierto, setAbierto] = useState(false);\n  const [n, setN] = useState(0);\n  useEffect(() => {\n    const sub = BackHandler.addEventListener('hardwareBackPress', () => {\n      if (!abierto) return false;\n      setAbierto(false);\n      return true;\n    });\n    return () => sub.remove();\n  }, [abierto]);\n  return (\n    <View>\n      <Pressable testID="abrir" onPress={() => setAbierto(true)}><Text>Abrir</Text></Pressable>\n      <Pressable onPress={() => setN(n + 1)}><Text>Sumar</Text></Pressable>\n      <Text testID="estado">{abierto ? 'abierto' : 'cerrado'} {n}</Text>\n    </View>\n  );\n}`,
        { events: 'tocar #abrir\ntocar "Sumar"\natrás\natrás', checks: '#estado' },
        { output: '── Estado ──\n#estado: cerrado 1', noticeIncludes: 'la app se cerraría' }],
    ['React Native: el toque largo', `import { useState } from 'react';\nimport { Text, Pressable } from 'react-native';\nexport default function App() {\n  const [que, setQue] = useState('nada');\n  return <Pressable testID="gema" onPress={() => setQue('corto')} onLongPress={() => setQue('largo')}><Text testID="que">{que}</Text></Pressable>;\n}`,
        { events: 'tocar-largo #gema', checks: '#que' }, { output: '── Estado ──\n#que: largo' }],
    ['el componente se monta solo', `export default function App() {\n  return <h1>Hola, Vex</h1>;\n}`, { checks: 'h1' }, { output: '── Estado ──\nh1: Hola, Vex' }],
    ['estado y click: el contador y cuántas veces se dibujó', `import { useState } from 'react';\nexport default function Contador() {\n  const [n, setN] = useState(0);\n  return <div><p id="n">{n}</p><button onClick={() => setN(n + 1)}>Sumar</button></div>;\n}`,
        { events: 'click button\nclick button\nclick button', checks: '#n\ndibujos Contador' }, { output: '── Estado ──\n#n: 3\ndibujos Contador: 4' }],
    ['click por el texto del botón', `import { useState } from 'react';\nexport default function App() {\n  const [vida, setVida] = useState(50);\n  return <div><p>{vida}</p><button onClick={() => setVida(vida - 30)}>Golpe</button><button onClick={() => setVida(vida + 20)}>Curar</button></div>;\n}`,
        { events: 'click button "Curar"\nclick button "Curar"\nclick "Golpe"', checks: 'p' }, { output: '── Estado ──\np: 60' }],
    ['un campo controlado recibe lo que se escribe', `import { useState } from 'react';\nexport default function App() {\n  const [nombre, setNombre] = useState('');\n  return <>\n    <input id="nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} />\n    <p id="saludo">Hola, {nombre || 'nadie'}</p>\n  </>;\n}`,
        { events: 'escribir #nombre Vex', checks: '#saludo\n#nombre @value' }, { output: '── Estado ──\n#saludo: Hola, Vex\n#nombre @value: Vex' }],
    ['console.log de un componente va a la salida', `export default function App() {\n  console.log('dibujando');\n  return <p>listo</p>;\n}`, {}, { output: 'dibujando' }],
    ['un error de tipos no dibuja nada y dice la línea', `type Props = { vida: number };\nfunction Barra({ vida }: Props) {\n  return <p>{vida}</p>;\n}\nexport default function App() {\n  return <Barra vida="mucha" />;\n}`, {},
        { errorIncludes: 'Línea 6', errorIncludes2: 'Prismalia no encendió', syntax: true, line: 6 }],
    ['JSX con dos etiquetas de afuera (slime)', `export default function App() {\n  return <h1>Uno</h1><p>Dos</p>;\n}`, {}, { errorIncludes: 'Línea 2', syntax: true }],
    ['sin export default avisa', `function App() {\n  return <p>hola</p>;\n}`, {}, { errorIncludes: 'export default', syntax: true }],
    ['una lista sin key avisa (orco)', `const gemas = ['roja', 'azul'];\nexport default function App() {\n  return <ul>{gemas.map((g) => <li>{g}</li>)}</ul>;\n}`, { checks: 'li #\navisos' }, { outputIncludes: 'avisos: Each child in a list should have a unique', noteIncludes: 'key' }],
    ['un objeto entero en la pantalla (goblin)', `const vex = { nombre: 'Vex' };\nexport default function App() {\n  return <p>{vex as any}</p>;\n}`, {}, { errorIncludes: 'objeto entero' }],
    ['setState mientras se dibuja (troll)', `import { useState } from 'react';\nexport default function App() {\n  const [n, setN] = useState(0);\n  setN(n + 1);\n  return <p>{n}</p>;\n}`, {}, { errorIncludes: 'sin fin' }],
    ['un error al ejecutar dice la línea del .tsx', `export default function App() {\n  const datos: any = undefined;\n\n  return <p>{datos.nombre}</p>;\n}`, {}, { errorIncludes: 'línea 4', line: 4 }],
    ['varios archivos: con y sin extensión, datos y CSS', `import Pieza from './Pieza';\nimport { Brazo } from './Pieza.tsx';\nimport { PIEZAS } from './datos';\nimport './estilos.css';\nexport default function App() {\n  return <main>{PIEZAS.map((p) => <Pieza key={p} nombre={p} />)}<Brazo /></main>;\n}`,
        { files: { 'Pieza.tsx': `export default function Pieza({ nombre }: { nombre: string }) {\n  return <p className="pieza">{nombre}</p>;\n}\nexport function Brazo() {\n  return <p className="pieza">brazo</p>;\n}`, 'datos.ts': `export const PIEZAS: string[] = ['cabeza', 'torso'];`, 'estilos.css': `.pieza { color: rgb(0, 200, 255); }` }, checks: '.pieza\nestilo .pieza { color }' },
        { output: '── Estado ──\n.pieza: cabeza\n.pieza: torso\n.pieza: brazo\nestilo .pieza { color }: rgb(0, 200, 255)' }],
    ['CSS Modules: las clases cambian de nombre', `import estilos from './App.module.css';\nexport default function App() {\n  return <button className={estilos.boton}>Encender</button>;\n}`,
        { files: { 'App.module.css': `.boton { background: rgb(1, 2, 3); }\n@media (min-width: 600px) { .boton { padding: 4px; } }` }, checks: 'button @class\nestilo button { background-color }' },
        { output: '── Estado ──\nbutton @class: boton__App\nestilo button { background-color }: rgb(1, 2, 3)' }],
    ['Tailwind: el .css con @import "tailwindcss" da las utilidades que usa el código', `import './index.css';\nexport default function App() {\n  const activo = true;\n  return <p className={activo ? 'text-cyan-400 font-bold' : 'text-gray-500'}>Neón</p>;\n}`,
        { files: { 'index.css': '@import "tailwindcss";' }, checks: 'estilo p { font-weight }\np @class' }, { output: '── Estado ──\nestilo p { font-weight }: 700\np @class: text-cyan-400 font-bold' }],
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

const bench = await openBench();
const { evaluate, page, pageErrors } = bench;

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
    if (expect.noticeIncludes && !(result.board?.notices ?? []).some((n) => n.text.includes(expect.noticeIncludes))) problems.push(`avisos del tablero: ${JSON.stringify(result.board?.notices)}`);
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
await bench.close();
console.log(`\n${passed} bien, ${failed} mal.`);
process.exit(failed ? 1 : 0);
