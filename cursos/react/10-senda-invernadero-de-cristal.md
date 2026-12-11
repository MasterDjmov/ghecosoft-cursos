# RAMA S03 · Senda del Invernadero de Cristal: una app de gestión con sesión

```meta
tipo: senda
posicion: 10
```

## S03-N01 · La puerta del Invernadero

```meta
tipo: tema
padre: R05-N04
precio: 3
moneda: curso
criatura: slime
usa: react.acciones, react.datos, react.store, react.router
```

### Crónica

En la terraza más alta de Prismalia hay un domo de vidrio: el **Invernadero de Cristal**. Adentro crecen plantas de vidrio que brillan cuando reciben luz: helechos de prisma, rosas de vitral, una orquídea de neón. Las cuida **Brizna**, una jardinera de guantes de vidrio y una ramita en el pelo.

—Anoto todo en tarjetas —le cuenta a Vex, mostrando una pila de papeles—: cuánta luz tiene cada una, cuál regué, cuál planté. Y el viento del domo me las vuela. Necesito una app. Pero con **puerta**: las plantas de vidrio son frágiles, y no quiero que cualquiera las riegue.

### Objetivos

- **Entrar** con usuario y clave: un `POST` en JSON y la cookie de sesión que deja el Puerto.
- Mostrar el **401** cuando la clave está mal.
- Guardar quién entró en un **Núcleo de sesión** (Zustand), para todas las piezas.
- **Proteger** una ruta: sin sesión, a la puerta.
- **Salir** de verdad: en la app y en el Puerto.

### Antes de empezar

- R05-N01 (pedir datos y `res.ok`), R05-N02 (rutas) y R05-N04 (acciones con `useActionState`), y el Núcleo de Zustand (R04).
- Las cookies y las sesiones del lado del servidor se explican en el curso de PHP (el Puerto de Elefa); acá se ve el lado de la app.

### Explicación

#### Cómo funciona una sesión
1. La app manda usuario y clave (`POST /puerto/invernadero/entrar`).
2. Si están bien, el Puerto contesta con los datos de quien entró y deja una **cookie de sesión** (`invernadero=…`).
3. Desde ahí, el navegador **manda la cookie sola** en cada pedido al Puerto, y el Puerto sabe quién es.
4. Al salir, el Puerto borra la cookie (`POST /puerto/invernadero/salir`).

La cookie es `HttpOnly`: el JavaScript de la página no la puede leer. Por eso la app guarda **aparte** quién entró, en su propio estado.

#### La sesión en un Núcleo
```tsx
// sesion.ts
export const useSesion = create<Sesion>()((set) => ({
  nombre: null,
  entrar: (nombre) => set({ nombre }),
  salir: () => set({ nombre: null }),
}));
```

#### Una ruta protegida
```tsx
function Protegida({ children }: { children: React.ReactNode }) {
  const nombre = useSesion((s) => s.nombre);
  if (!nombre) return <Navigate to="/entrar" replace />;
  return children;
}

<Route path="/plantas" element={<Protegida><Plantas /></Protegida>} />
```

#### Los códigos del Invernadero
| Código | Cuándo |
|---|---|
| 200 / 201 | salió bien (201: se creó algo) |
| 401 | sin sesión, la sesión venció o la clave está mal |
| 404 | no existe esa planta |
| 409 | no se puede ahora (choca con algo) |
| 422 | lo que mandaste no sirve (con `campo`: cuál) |

En la caja, el usuario es **brizna** y la clave, **semilla**.

### Código de ejemplo

```tsx
import { useActionState } from 'react';

async function entrar(_antes: string, datos: FormData): Promise<string> {
  const res = await fetch('/puerto/invernadero/entrar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usuario: datos.get('usuario'), clave: datos.get('clave') }),
  });
  const respuesta = await res.json();
  if (!res.ok) return respuesta.error;
  return `Hola, ${respuesta.nombre}`;
}

export default function Puerta() {
  const [aviso, accion, enviando] = useActionState(entrar, '');

  return (
    <form action={accion}>
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button disabled={enviando}>Entrar</button>
      <p role="status">{aviso}</p>
    </form>
  );
}
```

### ¿Para qué sirve?

Casi toda app de gestión empieza por una puerta: el sistema de una escuela, el de un negocio, el panel de un club. La forma es siempre esta: entrar, que el servidor recuerde quién sos, que la app lo sepa, proteger lo de adentro y salir.

### Errores habituales

- **Mandar la clave por `GET`** (en la dirección): queda en el historial. Usuario y clave van en el cuerpo de un `POST`.
- **No revisar `res.ok`**: el 401 se toma como datos.
- **Creer que la ruta protegida cuida los datos**: cuida la pantalla. Los datos los cuida el servidor.
- **Salir solo en la app**: la cookie sigue viva en el navegador.
- **Guardar la clave** en el estado o en `localStorage`: nunca hace falta; el servidor recuerda la sesión.

### Referencias

- [MDN: cookies HTTP](https://developer.mozilla.org/es/docs/Web/HTTP/Guides/Cookies) (en castellano).
- [React Router: Navigate](https://reactrouter.com/api/components/Navigate)
- [MDN: códigos de estado HTTP](https://developer.mozilla.org/es/docs/Web/HTTP/Reference/Status) (en castellano).

### Micro-misión S03-N01-P1 · La llave de Brizna

```meta
lugar: El Invernadero de Cristal, la puerta
personajes: Vex, Gheco, Brizna
criatura: slime
carta: Entrar | POST con usuario y clave en JSON · el Puerto contesta con el nombre y deja una cookie de sesión
recompensa: xp 10, oro 10
```

#### Escena
En la terraza más alta de Prismalia está el **Invernadero de Cristal**, donde Brizna cultiva plantas de vidrio que brillan con la luz. Anota todo en tarjetas de papel, y el viento se las vuela. Quiere una app, con una puerta: solo entra quien sabe la clave.

#### Gheco sugiere
La puerta ya tiene el formulario con `useActionState` (R05-N04). Falta que la acción **mande** el usuario y la clave. El Puerto los espera por `POST`, en JSON:

```tsx
const res = await fetch('/puerto/invernadero/entrar', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ usuario: datos.get('usuario'), clave: datos.get('clave') }),
});
```

Si está bien, contesta `{ usuario, nombre }` y deja una **cookie de sesión** (`invernadero`). Una cookie es un dato chiquito que el servidor le deja guardado al navegador, y la **sesión** es el tiempo en que estás adentro: de ahí en más, el navegador manda la cookie sola en cada pedido, y así el Puerto sabe quién sos.

#### Desafío
Hacé que la puerta mande usuario y clave.

#### Pasos
1. Tocá **Ejecutar**: el pedido sale con `GET` y el Puerto no lo conoce (404).
2. Completá el `fetch` con `method`, `headers` y `body`, como en la sugerencia.
3. Tocá **Ejecutar**: se entra con *brizna* y *semilla*.

#### Eventos
```
escribir #usuario brizna
escribir #clave semilla
click button "Entrar"
```

#### Estado
```
h2
pedidos
cookie invernadero
```

#### Código inicial
```tsx
import { useActionState } from 'react';

type Resultado = { nombre?: string; error?: string };

async function entrar(_antes: Resultado, datos: FormData): Promise<Resultado> {
  // acá: mandá usuario y clave por POST, en JSON
  const res = await fetch('/puerto/invernadero/entrar');
  const respuesta = await res.json();
  return { nombre: respuesta.nombre };
}

export default function Puerta() {
  const [resultado, accion, enviando] = useActionState(entrar, {});

  if (resultado.nombre) return <h2>Hola, {resultado.nombre}</h2>;

  return (
    <form action={accion}>
      <h2>La puerta del Invernadero</h2>
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
    </form>
  );
}
```

#### Salida esperada
```
── Estado ──
h2: Hola, Brizna
pedidos: POST /puerto/invernadero/entrar → 200
cookie invernadero: brizna-3c9e
```

#### Solución
```tsx
import { useActionState } from 'react';

type Resultado = { nombre?: string; error?: string };

async function entrar(_antes: Resultado, datos: FormData): Promise<Resultado> {
  const res = await fetch('/puerto/invernadero/entrar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usuario: datos.get('usuario'), clave: datos.get('clave') }),
  });
  const respuesta = await res.json();
  return { nombre: respuesta.nombre };
}

export default function Puerta() {
  const [resultado, accion, enviando] = useActionState(entrar, {});

  if (resultado.nombre) return <h2>Hola, {resultado.nombre}</h2>;

  return (
    <form action={accion}>
      <h2>La puerta del Invernadero</h2>
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
    </form>
  );
}
```

#### Al superarla
*Hola, Brizna*. La jardinera se saca un guante de vidrio y toca la pantalla, como si no lo creyera. —Una puerta que me conoce —dice.

#### Imagen
- La puerta de el Invernadero de Cristal (un domo de vidrio en la terraza más alta de Prismalia, con plantas de vidrio que brillan cuando reciben luz, mesas de macetas y regaderas que echan luz líquida), con un cartel de luz que dice *Hola, Brizna*.
- Brizna (jardinera de unos 40 años, pelo canoso corto con una ramita de vidrio, delantal de trabajo cerrado verde oscuro, guantes de vidrio) con una tarjeta de papel en la mano, que el viento se lleva.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco; un slime de estática que se escurre por la rendija.

### Micro-misión S03-N01-P2 · La clave equivocada

```meta
lugar: El Invernadero de Cristal, la puerta
personajes: Vex, Gheco, Brizna, Zus
criatura: goblin
carta: 401 | el Puerto contesta 401 y { error } · sin res.ok, el error se toma como datos · role="alert" lo dice en voz alta
recompensa: xp 10, oro 10
```

#### Escena
Zus, curioso, prueba con la clave *flor*. La puerta no lo deja entrar… pero tampoco dice nada: el formulario se queda quieto, como si no hubiera pasado nada.

#### Gheco sugiere
Con una clave equivocada, el Puerto contesta **401** (*no autorizado*) y `{ error: '…' }`. La acción no lo revisa: busca `respuesta.nombre`, que no existe, y la puerta queda igual. Revisá `res.ok` (R05-N01) y devolvé el error:

```tsx
if (!res.ok) return { error: respuesta.error };
```

El formulario ya lo muestra con `role="alert"` (un aviso urgente, R05-N06).

#### Desafío
Mostrá el error del Puerto cuando la clave está mal.

#### Pasos
1. Tocá **Ejecutar**: con la clave *flor* no pasa nada.
2. Después de `const respuesta = await res.json();`, agregá `if (!res.ok) return { error: respuesta.error };`.
3. Tocá **Ejecutar**: aparece el aviso.

#### Eventos
```
escribir #usuario brizna
escribir #clave flor
click button "Entrar"
```

#### Estado
```
[role=alert]
h2
```

#### Código inicial
```tsx
import { useActionState } from 'react';

type Resultado = { nombre?: string; error?: string };

async function entrar(_antes: Resultado, datos: FormData): Promise<Resultado> {
  const res = await fetch('/puerto/invernadero/entrar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usuario: datos.get('usuario'), clave: datos.get('clave') }),
  });
  const respuesta = await res.json();
  return { nombre: respuesta.nombre };
}

export default function Puerta() {
  const [resultado, accion, enviando] = useActionState(entrar, {});

  if (resultado.nombre) return <h2>Hola, {resultado.nombre}</h2>;

  return (
    <form action={accion}>
      <h2>La puerta del Invernadero</h2>
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
      {resultado.error && <p role="alert">{resultado.error}</p>}
    </form>
  );
}
```

#### Salida esperada
```
── Estado ──
[role=alert]: Usuario o clave incorrectos.
h2: La puerta del Invernadero
```

#### Solución
```tsx
import { useActionState } from 'react';

type Resultado = { nombre?: string; error?: string };

async function entrar(_antes: Resultado, datos: FormData): Promise<Resultado> {
  const res = await fetch('/puerto/invernadero/entrar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usuario: datos.get('usuario'), clave: datos.get('clave') }),
  });
  const respuesta = await res.json();
  if (!res.ok) return { error: respuesta.error };
  return { nombre: respuesta.nombre };
}

export default function Puerta() {
  const [resultado, accion, enviando] = useActionState(entrar, {});

  if (resultado.nombre) return <h2>Hola, {resultado.nombre}</h2>;

  return (
    <form action={accion}>
      <h2>La puerta del Invernadero</h2>
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
      {resultado.error && <p role="alert">{resultado.error}</p>}
    </form>
  );
}
```

#### Al superarla
*Usuario o clave incorrectos*. Zus baja las antenitas, avergonzado. Brizna se ríe: —Por lo menos ahora sabés que te equivocaste.

#### Imagen
- La puerta de el Invernadero de Cristal (un domo de vidrio en la terraza más alta de Prismalia, con plantas de vidrio que brillan cuando reciben luz, mesas de macetas y regaderas que echan luz líquida) con un aviso rojo de luz.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) con una flor de vidrio en el brazo, avergonzado.
- Brizna (jardinera de unos 40 años, pelo canoso corto con una ramita de vidrio, delantal de trabajo cerrado verde oscuro, guantes de vidrio), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco; un goblin de estática que tapa los avisos.

### Micro-misión S03-N01-P3 · Quién está adentro

```meta
lugar: El Invernadero de Cristal
personajes: Vex, Gheco, Brizna
carta: La sesión en un Núcleo | quién entró lo necesitan muchas piezas · un store de Zustand (R04) · entrar(nombre) y salir()
recompensa: xp 10, oro 10
```

#### Escena
Brizna entra, y la puerta la saluda. Pero el cartel de arriba del Invernadero sigue diciendo *Nadie adentro*: el saludo se lo guardó la puerta para ella sola.

#### Gheco sugiere
Quién entró lo necesitan **muchas** piezas: el encabezado, el menú, las páginas protegidas. Va en un **Núcleo** (un store de Zustand, R04), en `sesion.ts`:

```tsx
const entrarSesion = useSesion((s) => s.entrar);   // adentro de Puerta
…
entrarSesion(respuesta.nombre);                     // en la acción, si salió bien
```

Para usar `entrarSesion`, la acción va **adentro** de la pieza (como cualquier función que usa algo de la pieza).

#### Desafío
Guardá el nombre en la sesión al entrar.

#### Pasos
1. Tocá **Ejecutar**: la puerta saluda, pero el encabezado dice *Nadie adentro*.
2. Al principio de `Puerta`, agregá `const entrarSesion = useSesion((s) => s.entrar);`.
3. En lugar del comentario, `entrarSesion(respuesta.nombre);`.
4. Tocá **Ejecutar**.

#### Archivos
sesion.ts
```ts
import { create } from 'zustand';

// La sesión del Invernadero: quién está adentro (null si nadie)
type Sesion = {
  nombre: string | null;
  entrar: (nombre: string) => void;
  salir: () => void;
};

export const useSesion = create<Sesion>()((set) => ({
  nombre: null,
  entrar: (nombre) => set({ nombre }),
  salir: () => set({ nombre: null }),
}));
```

#### Eventos
```
escribir #usuario brizna
escribir #clave semilla
click button "Entrar"
```

#### Estado
```
header
h2
```

#### Código inicial
```tsx
import { useActionState } from 'react';
import { useSesion } from './sesion';

type Resultado = { nombre?: string; error?: string };

function Encabezado() {
  const nombre = useSesion((s) => s.nombre);
  return <header>{nombre ? `Adentro: ${nombre}` : 'Nadie adentro'}</header>;
}

function Puerta() {
  async function entrar(_antes: Resultado, datos: FormData): Promise<Resultado> {
    const res = await fetch('/puerto/invernadero/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario: datos.get('usuario'), clave: datos.get('clave') }),
    });
    const respuesta = await res.json();
    if (!res.ok) return { error: respuesta.error };
    // acá: guardá el nombre en la sesión
    return { nombre: respuesta.nombre };
  }

  const [resultado, accion, enviando] = useActionState(entrar, {});

  if (resultado.nombre) return <h2>Hola, {resultado.nombre}</h2>;

  return (
    <form action={accion}>
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
      {resultado.error && <p role="alert">{resultado.error}</p>}
    </form>
  );
}

export default function App() {
  return (
    <>
      <Encabezado />
      <Puerta />
    </>
  );
}
```

#### Salida esperada
```
── Estado ──
header: Adentro: Brizna
h2: Hola, Brizna
```

#### Solución
```tsx
import { useActionState } from 'react';
import { useSesion } from './sesion';

type Resultado = { nombre?: string; error?: string };

function Encabezado() {
  const nombre = useSesion((s) => s.nombre);
  return <header>{nombre ? `Adentro: ${nombre}` : 'Nadie adentro'}</header>;
}

function Puerta() {
  const entrarSesion = useSesion((s) => s.entrar);

  async function entrar(_antes: Resultado, datos: FormData): Promise<Resultado> {
    const res = await fetch('/puerto/invernadero/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario: datos.get('usuario'), clave: datos.get('clave') }),
    });
    const respuesta = await res.json();
    if (!res.ok) return { error: respuesta.error };
    entrarSesion(respuesta.nombre);
    return { nombre: respuesta.nombre };
  }

  const [resultado, accion, enviando] = useActionState(entrar, {});

  if (resultado.nombre) return <h2>Hola, {resultado.nombre}</h2>;

  return (
    <form action={accion}>
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
      {resultado.error && <p role="alert">{resultado.error}</p>}
    </form>
  );
}

export default function App() {
  return (
    <>
      <Encabezado />
      <Puerta />
    </>
  );
}
```

#### Al superarla
El cartel de arriba se enciende: *Adentro: Brizna*. Las plantas del domo brillan un poquito más, como si la saludaran.

#### Imagen
- el Invernadero de Cristal (un domo de vidrio en la terraza más alta de Prismalia, con plantas de vidrio que brillan cuando reciben luz, mesas de macetas y regaderas que echan luz líquida); sobre la entrada, un cartel de luz que pasa de *Nadie adentro* a *Adentro: Brizna*.
- Brizna (jardinera de unos 40 años, pelo canoso corto con una ramita de vidrio, delantal de trabajo cerrado verde oscuro, guantes de vidrio) saluda a las plantas.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco; un Núcleo chiquito de luz flota cerca del cartel.

### Micro-misión S03-N01-P4 · La puerta cerrada

```meta
lugar: El Invernadero de Cristal, la puerta
personajes: Vex, Gheco, Brizna
criatura: orc
carta: Una ruta protegida | <Protegida> mira la sesión · sin nadie adentro, <Navigate to="/entrar" replace /> · si no, muestra lo de adentro
recompensa: xp 15, monedas 5
```

#### Escena
Un orco de estática escribe la dirección `/plantas` a mano… y entra derecho a las plantas, sin pasar por la puerta.

#### Gheco sugiere
Una **ruta protegida** es una pieza que envuelve a la página y, antes de mostrarla, mira la sesión. Si no entró nadie, **redirige** a la puerta con `<Navigate>` (de React Router):

```tsx
function Protegida({ children }: { children: React.ReactNode }) {
  const nombre = useSesion((s) => s.nombre);
  if (!nombre) return <Navigate to="/entrar" replace />;
  return children;
}
```

`replace` reemplaza la dirección en lugar de sumarla: así, «atrás» no vuelve a la página prohibida.

Ojo: esto cuida la **pantalla**. Lo que de verdad cuida las plantas es el **Puerto**, que sin la cookie contesta 401 (lo vas a ver en el nodo que sigue).

#### Desafío
Hacé que `/plantas` mande a la puerta si nadie entró.

#### Pasos
1. Tocá **Ejecutar**: la app arranca en `/plantas` y se ve la página, sin haber entrado.
2. En `Protegida`, en lugar del comentario, leé el `nombre` de la sesión y, si no hay, devolvé `<Navigate to="/entrar" replace />`.
3. Tocá **Ejecutar**: la app tiene que terminar en `/entrar`.

#### Archivos
sesion.ts
```ts
import { create } from 'zustand';

// La sesión del Invernadero: quién está adentro (null si nadie)
type Sesion = {
  nombre: string | null;
  entrar: (nombre: string) => void;
  salir: () => void;
};

export const useSesion = create<Sesion>()((set) => ({
  nombre: null,
  entrar: (nombre) => set({ nombre }),
  salir: () => set({ nombre: null }),
}));
```

#### Ruta
```
/plantas
```

#### Estado
```
ruta
h2
```

#### Código inicial
```tsx
import { useActionState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router';
import { useSesion } from './sesion';

function Protegida({ children }: { children: React.ReactNode }) {
  // acá: si nadie entró, a la puerta
  return children;
}

function Puerta() {
  const entrarSesion = useSesion((s) => s.entrar);
  const navegar = useNavigate();

  async function entrar(_antes: string, datos: FormData): Promise<string> {
    const res = await fetch('/puerto/invernadero/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario: datos.get('usuario'), clave: datos.get('clave') }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    entrarSesion(respuesta.nombre);
    navegar('/plantas');
    return '';
  }

  const [error, accion, enviando] = useActionState(entrar, '');

  return (
    <form action={accion}>
      <h2>La puerta del Invernadero</h2>
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

function Plantas() {
  const nombre = useSesion((s) => s.nombre);
  const salir = useSesion((s) => s.salir);
  const navegar = useNavigate();

  async function irse() {
    salir();
    navegar('/entrar');
  }

  return (
    <section>
      <h2>Las plantas de {nombre}</h2>
      <button onClick={irse}>Salir</button>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/entrar" element={<Puerta />} />
        <Route path="/plantas" element={<Protegida><Plantas /></Protegida>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
ruta: /entrar
h2: La puerta del Invernadero
```

#### Solución
```tsx
import { useActionState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router';
import { useSesion } from './sesion';

function Protegida({ children }: { children: React.ReactNode }) {
  const nombre = useSesion((s) => s.nombre);
  if (!nombre) return <Navigate to="/entrar" replace />;
  return children;
}

function Puerta() {
  const entrarSesion = useSesion((s) => s.entrar);
  const navegar = useNavigate();

  async function entrar(_antes: string, datos: FormData): Promise<string> {
    const res = await fetch('/puerto/invernadero/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario: datos.get('usuario'), clave: datos.get('clave') }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    entrarSesion(respuesta.nombre);
    navegar('/plantas');
    return '';
  }

  const [error, accion, enviando] = useActionState(entrar, '');

  return (
    <form action={accion}>
      <h2>La puerta del Invernadero</h2>
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

function Plantas() {
  const nombre = useSesion((s) => s.nombre);
  const salir = useSesion((s) => s.salir);
  const navegar = useNavigate();

  async function irse() {
    salir();
    navegar('/entrar');
  }

  return (
    <section>
      <h2>Las plantas de {nombre}</h2>
      <button onClick={irse}>Salir</button>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/entrar" element={<Puerta />} />
        <Route path="/plantas" element={<Protegida><Plantas /></Protegida>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
El orco escribe `/plantas`, y la app lo manda de vuelta a la puerta. Lo intenta tres veces. Se aburre y se va.

#### Imagen
- La puerta de el Invernadero de Cristal (un domo de vidrio en la terraza más alta de Prismalia, con plantas de vidrio que brillan cuando reciben luz, mesas de macetas y regaderas que echan luz líquida); un orco de estática empuja una puerta de vidrio que no se abre, y una flecha de luz lo devuelve a la entrada.
- Brizna (jardinera de unos 40 años, pelo canoso corto con una ramita de vidrio, delantal de trabajo cerrado verde oscuro, guantes de vidrio) con los brazos cruzados.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S03-N01-P5 · Salir de verdad

```meta
lugar: El Invernadero de Cristal
personajes: Vex, Gheco, Brizna, Zus
carta: Salir | avisarle al Puerto (POST /salir), que borra la cookie · después, la sesión de la app · y a la puerta
recompensa: xp 15, monedas 5
```

#### Escena
Brizna toca *Salir* y la app vuelve a la puerta. Pero Zus revisa las cookies con su ojo ámbar: la de la sesión **sigue ahí**. Cualquiera que use esa compu después podría pedirle las plantas al Puerto.

#### Gheco sugiere
Salir tiene dos partes: la **app** se olvida de quién entró (`salir()` de la sesión) y el **Puerto** cierra la sesión y borra la cookie. Para eso hay que avisarle:

```tsx
async function irse() {
  await fetch('/puerto/invernadero/salir', { method: 'POST' });
  salir();
  navegar('/entrar');
}
```

La cookie de sesión es `HttpOnly`: el JavaScript de la página **no la puede leer ni borrar** (así, un código ajeno tampoco puede robarla). Solo el Puerto la borra.

#### Desafío
Hacé que *Salir* cierre la sesión en el Puerto.

#### Pasos
1. Tocá **Ejecutar**: después de salir, la cookie `invernadero` sigue.
2. En `irse`, antes de `salir()`, agregá `await fetch('/puerto/invernadero/salir', { method: 'POST' });`.
3. Tocá **Ejecutar**: la cookie ya no tiene que estar.

#### Archivos
sesion.ts
```ts
import { create } from 'zustand';

// La sesión del Invernadero: quién está adentro (null si nadie)
type Sesion = {
  nombre: string | null;
  entrar: (nombre: string) => void;
  salir: () => void;
};

export const useSesion = create<Sesion>()((set) => ({
  nombre: null,
  entrar: (nombre) => set({ nombre }),
  salir: () => set({ nombre: null }),
}));
```

#### Ruta
```
/entrar
```

#### Eventos
```
escribir #usuario brizna
escribir #clave semilla
click button "Entrar"
esperar 500
click button "Salir"
```

#### Estado
```
ruta
cookie invernadero
pedidos
```

#### Código inicial
```tsx
import { useActionState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router';
import { useSesion } from './sesion';

function Protegida({ children }: { children: React.ReactNode }) {
  const nombre = useSesion((s) => s.nombre);
  if (!nombre) return <Navigate to="/entrar" replace />;
  return children;
}

function Puerta() {
  const entrarSesion = useSesion((s) => s.entrar);
  const navegar = useNavigate();

  async function entrar(_antes: string, datos: FormData): Promise<string> {
    const res = await fetch('/puerto/invernadero/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario: datos.get('usuario'), clave: datos.get('clave') }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    entrarSesion(respuesta.nombre);
    navegar('/plantas');
    return '';
  }

  const [error, accion, enviando] = useActionState(entrar, '');

  return (
    <form action={accion}>
      <h2>La puerta del Invernadero</h2>
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

function Plantas() {
  const nombre = useSesion((s) => s.nombre);
  const salir = useSesion((s) => s.salir);
  const navegar = useNavigate();

  async function irse() {
    salir();
    navegar('/entrar');
  }

  return (
    <section>
      <h2>Las plantas de {nombre}</h2>
      <button onClick={irse}>Salir</button>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/entrar" element={<Puerta />} />
        <Route path="/plantas" element={<Protegida><Plantas /></Protegida>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
ruta: /entrar
cookie invernadero: (no hay)
pedidos: POST /puerto/invernadero/entrar → 200
pedidos: POST /puerto/invernadero/salir → 200
```

#### Solución
```tsx
import { useActionState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router';
import { useSesion } from './sesion';

function Protegida({ children }: { children: React.ReactNode }) {
  const nombre = useSesion((s) => s.nombre);
  if (!nombre) return <Navigate to="/entrar" replace />;
  return children;
}

function Puerta() {
  const entrarSesion = useSesion((s) => s.entrar);
  const navegar = useNavigate();

  async function entrar(_antes: string, datos: FormData): Promise<string> {
    const res = await fetch('/puerto/invernadero/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario: datos.get('usuario'), clave: datos.get('clave') }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    entrarSesion(respuesta.nombre);
    navegar('/plantas');
    return '';
  }

  const [error, accion, enviando] = useActionState(entrar, '');

  return (
    <form action={accion}>
      <h2>La puerta del Invernadero</h2>
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

function Plantas() {
  const nombre = useSesion((s) => s.nombre);
  const salir = useSesion((s) => s.salir);
  const navegar = useNavigate();

  async function irse() {
    await fetch('/puerto/invernadero/salir', { method: 'POST' });
    salir();
    navegar('/entrar');
  }

  return (
    <section>
      <h2>Las plantas de {nombre}</h2>
      <button onClick={irse}>Salir</button>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/entrar" element={<Puerta />} />
        <Route path="/plantas" element={<Protegida><Plantas /></Protegida>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
La cookie desaparece. Zus da una vuelta satisfecho. Brizna cuelga los guantes en la puerta: —Así me gusta: cuando me voy, me fui.

#### Imagen
- el Invernadero de Cristal (un domo de vidrio en la terraza más alta de Prismalia, con plantas de vidrio que brillan cuando reciben luz, mesas de macetas y regaderas que echan luz líquida) de noche; la puerta se cierra con un candado de luz.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) con su ojo ámbar encendido revisa una galletita de luz (la cookie) que se deshace.
- Brizna (jardinera de unos 40 años, pelo canoso corto con una ramita de vidrio, delantal de trabajo cerrado verde oscuro, guantes de vidrio), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.
## S03-N02 · Las plantas

```meta
tipo: tema
padre: S03-N01
precio: 10
moneda: curso
criatura: goblin
usa: react.datos, react.acciones, react.formularios, react.accesibilidad, react.store
```

### Crónica

Brizna entra al Invernadero con su app nueva. —Ahora quiero **ver** mis plantas —dice—: cuánta luz tiene cada una. Y plantar desde acá, sin tarjetas.

Mientras habla, una rosa de vitral se apaga un poquito. Brizna la mira, preocupada. —Las plantas de vidrio no avisan cuando les falta luz. Se apagan, y ya.

### Objetivos

- Mostrar una medida con `<meter>`.
- Darse cuenta de que la sesión **venció** (401) y volver a la puerta con un aviso.
- **Crear** algo en el Puerto (201) y sumarlo a la lista.
- Mostrar el error de un campo (422) al lado del campo, con `aria-invalid` y `aria-describedby`.
- Que un formulario **no se mande dos veces**.

### Antes de empezar

- S03-N01. Desde este nodo, la sesión se guarda con `persist` (R04-N05): al volver, la app recuerda quién entró.

### Explicación

#### La app y el Puerto, de acuerdo
La app guarda **quién entró** (en `localStorage`, con `persist`); el Puerto guarda **la sesión de verdad** (la cookie). Si la cookie vence, la app no se entera hasta el próximo pedido, que vuelve con **401**. Ahí la app se pone de acuerdo:

```tsx
if (res.status === 401) {
  salir(respuesta.error);   // la app se olvida de quién entró, y guarda el porqué
  return;                   // la puerta cerrada manda sola a /entrar
}
```

#### Crear: 201 y la respuesta
```tsx
const res = await fetch('/puerto/invernadero/plantas', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nombre, especie }) });
const respuesta = await res.json();
if (!res.ok) return { error: respuesta.error, campo: respuesta.campo };
setPlantas((ps) => [...(ps ?? []), respuesta]);   // la planta nueva, con su id
```

#### El error en su campo
```tsx
<input id="nombre" name="nombre" aria-invalid={envio.campo === 'nombre'} aria-describedby={envio.campo === 'nombre' ? 'error-nombre' : undefined} />
{envio.campo === 'nombre' && <p id="error-nombre">{envio.error}</p>}
```

#### Una sola vez
```tsx
const [envio, accion, plantando] = useActionState(plantar, {});
<button disabled={plantando}>{plantando ? 'Plantando…' : 'Plantar'}</button>
```

### Código de ejemplo

```tsx
import { useEffect, useState } from 'react';

type Planta = { id: number; nombre: string; luz: number };

export default function Plantas() {
  const [plantas, setPlantas] = useState<Planta[] | null>(null);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    fetch('/puerto/invernadero/plantas').then(async (res) => {
      const respuesta = await res.json();
      if (res.status === 401) setAviso(respuesta.error);   // en la caja, sin cookie: 401
      else setPlantas(respuesta);
    });
  }, []);

  if (aviso) return <p role="status">{aviso}</p>;
  if (!plantas) return <p>Cargando…</p>;
  return (
    <ul>
      {plantas.map((p) => (
        <li key={p.id}>{p.nombre} <meter min={0} max={100} value={p.luz} /></li>
      ))}
    </ul>
  );
}
```

### ¿Para qué sirve?

Es el corazón de cualquier app de gestión: ver, crear y equivocarse bien. Que la sesión venza sin romper nada, que cada error caiga al lado de lo que hay que arreglar y que un apuro no cree dos veces lo mismo es lo que separa una app que da confianza de una que da miedo usar.

### Errores habituales

- **Tratar el 401 como un error más**: la app queda «adentro» con una pantalla de error. Con 401, a la puerta.
- **Volver a pedir toda la lista** después de crear: anda, pero es otro viaje; la respuesta ya trae lo creado.
- **El error lejos del campo**, sin `aria-invalid`: quien usa lector no sabe qué arreglar.
- **El botón prendido mientras se envía**: dos toques, dos pedidos.

### Referencias

- [MDN: el elemento meter](https://developer.mozilla.org/es/docs/Web/HTML/Reference/Elements/meter) (en castellano).
- [MDN: aria-invalid](https://developer.mozilla.org/es/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-invalid)
- [React: useActionState](https://es.react.dev/reference/react/useActionState) (en castellano).

### Micro-misión S03-N02-P1 · Cuánta luz tiene cada una

```meta
lugar: El Invernadero de Cristal, las mesas
personajes: Vex, Gheco, Brizna
criatura: slime
carta: <meter> | una medida dentro de un rango · <meter min={0} max={100} value={luz} /> · el lector dice «60 %»
recompensa: xp 10, oro 10
```

#### Escena
Brizna ya entró (la app la recuerda, y la cookie sigue viva). La lista de plantas llega del Puerto, pero solo con los nombres: no se sabe cuál necesita luz.

#### Gheco sugiere
Para **una medida dentro de un rango** (la luz de 0 a 100, la batería, el espacio en disco), HTML tiene `<meter>`: se dibuja como una barrita y el lector la lee como un porcentaje.

```tsx
<meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
```

El `aria-label` le da nombre, porque hay una barrita por planta. (Para el avance de algo que **termina**, como una descarga, va `<progress>`.)

#### Desafío
Mostrá la luz de cada planta con un `<meter>`.

#### Pasos
1. Tocá **Ejecutar**: se ven los nombres, sin la luz.
2. En el `<li>`, en lugar del comentario, poné el `<meter>` de la sugerencia.
3. Tocá **Ejecutar**: cuatro plantas, cuatro barritas.

#### Archivos
sesion.ts
```ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// La sesión del Invernadero, guardada en localStorage (así, al volver, la app recuerda quién entró).
// salir() puede llevar un aviso: por qué hubo que salir (lo muestra la puerta).
type Sesion = {
  nombre: string | null;
  aviso: string | null;
  entrar: (nombre: string) => void;
  salir: (aviso?: string) => void;
};

export const useSesion = create<Sesion>()(
  persist(
    (set) => ({
      nombre: null,
      aviso: null,
      entrar: (nombre) => set({ nombre, aviso: null }),
      salir: (aviso) => set({ nombre: null, aviso: aviso ?? null }),
    }),
    { name: 'sesion', partialize: (s) => ({ nombre: s.nombre }) },   // el aviso no se guarda
  ),
);
```

Puerta.tsx
```tsx
import { useSesion } from './sesion';

// La puerta (la del nodo anterior, acá achicada): muestra el aviso de por qué hubo que salir, si hay
export default function Puerta() {
  const aviso = useSesion((s) => s.aviso);

  return (
    <section>
      <h2>La puerta del Invernadero</h2>
      {aviso && <p role="status">{aviso}</p>}
    </section>
  );
}
```

#### Almacenamiento
```
local sesion = {"state":{"nombre":"Brizna"},"version":0}
cookie invernadero = brizna-3c9e
```

#### Ruta
```
/plantas
```

#### Estado
```
li #
meter #
li:first-child meter @value
li:last-child meter @aria-label
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { useSesion } from './sesion';
import Puerta from './Puerta';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };

function Protegida({ children }: { children: React.ReactNode }) {
  const nombre = useSesion((s) => s.nombre);
  if (!nombre) return <Navigate to="/entrar" replace />;
  return children;
}

function Plantas() {
  const [plantas, setPlantas] = useState<Planta[] | null>(null);
  const [error, setError] = useState('');
  const salir = useSesion((s) => s.salir);

  useEffect(() => {
    fetch('/puerto/invernadero/plantas')
      .then(async (res) => {
        const respuesta = await res.json();
        if (res.status === 401) {
          salir(respuesta.error);
          return;
        }
        if (!res.ok) throw new Error(respuesta.error);
        setPlantas(respuesta);
      })
      .catch((e: Error) => setError(e.message));
  }, [salir]);

  if (error) return <p role="alert">{error}</p>;
  if (!plantas) return <p>Cargando las plantas…</p>;

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <ul>
        {plantas.map((p) => (
          <li key={p.id}>
            {p.nombre} {/* acá: la luz, con un <meter> */}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/entrar" element={<Puerta />} />
        <Route path="/plantas" element={<Protegida><Plantas /></Protegida>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
li #: 4
meter #: 4
li:first-child meter @value: 60
li:last-child meter @aria-label: Luz de Cactus de cuarzo
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { useSesion } from './sesion';
import Puerta from './Puerta';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };

function Protegida({ children }: { children: React.ReactNode }) {
  const nombre = useSesion((s) => s.nombre);
  if (!nombre) return <Navigate to="/entrar" replace />;
  return children;
}

function Plantas() {
  const [plantas, setPlantas] = useState<Planta[] | null>(null);
  const [error, setError] = useState('');
  const salir = useSesion((s) => s.salir);

  useEffect(() => {
    fetch('/puerto/invernadero/plantas')
      .then(async (res) => {
        const respuesta = await res.json();
        if (res.status === 401) {
          salir(respuesta.error);
          return;
        }
        if (!res.ok) throw new Error(respuesta.error);
        setPlantas(respuesta);
      })
      .catch((e: Error) => setError(e.message));
  }, [salir]);

  if (error) return <p role="alert">{error}</p>;
  if (!plantas) return <p>Cargando las plantas…</p>;

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <ul>
        {plantas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/entrar" element={<Puerta />} />
        <Route path="/plantas" element={<Protegida><Plantas /></Protegida>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
Cuatro barritas de luz. El cactus de cuarzo apenas tiene un poquito. —Pobrecito —dice Brizna—. Ése es el primero que riego.

#### Imagen
- Las mesas de el Invernadero de Cristal (un domo de vidrio en la terraza más alta de Prismalia, con plantas de vidrio que brillan cuando reciben luz, mesas de macetas y regaderas que echan luz líquida); sobre cada maceta, una barrita de luz: el helecho por la mitad, la orquídea casi llena, el cactus casi vacío.
- Brizna (jardinera de unos 40 años, pelo canoso corto con una ramita de vidrio, delantal de trabajo cerrado verde oscuro, guantes de vidrio) se agacha frente al cactus.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S03-N02-P2 · La sesión vencida

```meta
lugar: El Invernadero de Cristal, la puerta
personajes: Vex, Gheco, Brizna
criatura: goblin
carta: 401 a mitad de camino | la cookie venció pero la app cree que hay alguien · con 401: salir(aviso) · la puerta cerrada hace el resto
recompensa: xp 10, oro 10
```

#### Escena
Brizna vuelve del almuerzo. La app la recuerda (está en `localStorage`), pero la cookie del Puerto **venció**. La pantalla de plantas muestra un error suelto, y Brizna no sabe qué hacer.

#### Gheco sugiere
La app y el Puerto pueden **no estar de acuerdo**: la app guarda el nombre en `localStorage`, pero la sesión de verdad es la cookie, y vence. Cuando el Puerto contesta **401**, la app tiene que ponerse de acuerdo: salir de la sesión, con el porqué:

```tsx
if (res.status === 401) {
  salir(respuesta.error);
  return;
}
```

No hace falta navegar: sin nadie adentro, la puerta cerrada (`Protegida`, del nodo anterior) manda sola a `/entrar`, y la puerta muestra el aviso que quedó en la sesión.

#### Desafío
Con un 401, mandá a la puerta con el aviso.

#### Pasos
1. Tocá **Ejecutar**: aparece el error en la página de plantas.
2. En lugar del comentario, agregá el `if (res.status === 401) { … }` de la sugerencia.
3. Tocá **Ejecutar**: la app termina en la puerta, con el aviso.

#### Archivos
sesion.ts
```ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// La sesión del Invernadero, guardada en localStorage (así, al volver, la app recuerda quién entró).
// salir() puede llevar un aviso: por qué hubo que salir (lo muestra la puerta).
type Sesion = {
  nombre: string | null;
  aviso: string | null;
  entrar: (nombre: string) => void;
  salir: (aviso?: string) => void;
};

export const useSesion = create<Sesion>()(
  persist(
    (set) => ({
      nombre: null,
      aviso: null,
      entrar: (nombre) => set({ nombre, aviso: null }),
      salir: (aviso) => set({ nombre: null, aviso: aviso ?? null }),
    }),
    { name: 'sesion', partialize: (s) => ({ nombre: s.nombre }) },   // el aviso no se guarda
  ),
);
```

Puerta.tsx
```tsx
import { useSesion } from './sesion';

// La puerta (la del nodo anterior, acá achicada): muestra el aviso de por qué hubo que salir, si hay
export default function Puerta() {
  const aviso = useSesion((s) => s.aviso);

  return (
    <section>
      <h2>La puerta del Invernadero</h2>
      {aviso && <p role="status">{aviso}</p>}
    </section>
  );
}
```

#### Almacenamiento
```
local sesion = {"state":{"nombre":"Brizna"},"version":0}
cookie invernadero = brizna-0000
```

#### Ruta
```
/plantas
```

#### Estado
```
ruta
[role=status]
local sesion
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { useSesion } from './sesion';
import Puerta from './Puerta';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };

function Protegida({ children }: { children: React.ReactNode }) {
  const nombre = useSesion((s) => s.nombre);
  if (!nombre) return <Navigate to="/entrar" replace />;
  return children;
}

function Plantas() {
  const [plantas, setPlantas] = useState<Planta[] | null>(null);
  const [error, setError] = useState('');
  const salir = useSesion((s) => s.salir);

  useEffect(() => {
    fetch('/puerto/invernadero/plantas')
      .then(async (res) => {
        const respuesta = await res.json();
        // acá: si es 401, la sesión venció
        if (!res.ok) throw new Error(respuesta.error);
        setPlantas(respuesta);
      })
      .catch((e: Error) => setError(e.message));
  }, [salir]);

  if (error) return <p role="alert">{error}</p>;
  if (!plantas) return <p>Cargando las plantas…</p>;

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <ul>
        {plantas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/entrar" element={<Puerta />} />
        <Route path="/plantas" element={<Protegida><Plantas /></Protegida>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
ruta: /entrar
[role=status]: La sesión venció: volvé a entrar.
local sesion: {"state":{"nombre":null},"version":0}
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { useSesion } from './sesion';
import Puerta from './Puerta';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };

function Protegida({ children }: { children: React.ReactNode }) {
  const nombre = useSesion((s) => s.nombre);
  if (!nombre) return <Navigate to="/entrar" replace />;
  return children;
}

function Plantas() {
  const [plantas, setPlantas] = useState<Planta[] | null>(null);
  const [error, setError] = useState('');
  const salir = useSesion((s) => s.salir);

  useEffect(() => {
    fetch('/puerto/invernadero/plantas')
      .then(async (res) => {
        const respuesta = await res.json();
        if (res.status === 401) {
          salir(respuesta.error);
          return;
        }
        if (!res.ok) throw new Error(respuesta.error);
        setPlantas(respuesta);
      })
      .catch((e: Error) => setError(e.message));
  }, [salir]);

  if (error) return <p role="alert">{error}</p>;
  if (!plantas) return <p>Cargando las plantas…</p>;

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <ul>
        {plantas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/entrar" element={<Puerta />} />
        <Route path="/plantas" element={<Protegida><Plantas /></Protegida>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
La app lleva a Brizna a la puerta y le dice por qué: *La sesión venció: volvé a entrar*. Brizna escribe su clave, sin enojarse. —Así sí. Antes parecía que se había roto todo.

#### Imagen
- La puerta de el Invernadero de Cristal (un domo de vidrio en la terraza más alta de Prismalia, con plantas de vidrio que brillan cuando reciben luz, mesas de macetas y regaderas que echan luz líquida); un reloj de arena de vidrio vacío al lado de la cerradura.
- Brizna (jardinera de unos 40 años, pelo canoso corto con una ramita de vidrio, delantal de trabajo cerrado verde oscuro, guantes de vidrio) vuelve con una taza en la mano.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco; un goblin de estática que pegaba carteles de error por todos lados se queda sin pegamento.

### Micro-misión S03-N02-P3 · Una planta nueva

```meta
lugar: El Invernadero de Cristal, el semillero
personajes: Vex, Gheco, Brizna, Zus
carta: 201 Creado | el Puerto devuelve la planta nueva, con su id · sumarla a la lista con una copia · sin volver a pedir todo
recompensa: xp 10, oro 10
```

#### Escena
Brizna planta un musgo nuevo. El Puerto contesta que sí (201)… pero la lista sigue con cuatro plantas: el musgo no aparece hasta recargar.

#### Gheco sugiere
Cuando el Puerto **crea** algo, contesta **201** y devuelve lo que creó, **con su `id`**. No hace falta pedir la lista de nuevo: se suma la respuesta a la que ya hay, con una copia (R02):

```tsx
setPlantas((ps) => [...(ps ?? []), respuesta]);
```

Con una función, porque la acción termina después, y así se usa la lista de ese momento.

#### Desafío
Sumá la planta nueva a la lista.

#### Pasos
1. Tocá **Ejecutar**: se planta *Musgo lunar*, pero no aparece.
2. En lugar del comentario, `setPlantas((ps) => [...(ps ?? []), respuesta]);`.
3. Tocá **Ejecutar**: cinco plantas.

#### Archivos
sesion.ts
```ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// La sesión del Invernadero, guardada en localStorage (así, al volver, la app recuerda quién entró).
// salir() puede llevar un aviso: por qué hubo que salir (lo muestra la puerta).
type Sesion = {
  nombre: string | null;
  aviso: string | null;
  entrar: (nombre: string) => void;
  salir: (aviso?: string) => void;
};

export const useSesion = create<Sesion>()(
  persist(
    (set) => ({
      nombre: null,
      aviso: null,
      entrar: (nombre) => set({ nombre, aviso: null }),
      salir: (aviso) => set({ nombre: null, aviso: aviso ?? null }),
    }),
    { name: 'sesion', partialize: (s) => ({ nombre: s.nombre }) },   // el aviso no se guarda
  ),
);
```

Puerta.tsx
```tsx
import { useSesion } from './sesion';

// La puerta (la del nodo anterior, acá achicada): muestra el aviso de por qué hubo que salir, si hay
export default function Puerta() {
  const aviso = useSesion((s) => s.aviso);

  return (
    <section>
      <h2>La puerta del Invernadero</h2>
      {aviso && <p role="status">{aviso}</p>}
    </section>
  );
}
```

#### Almacenamiento
```
local sesion = {"state":{"nombre":"Brizna"},"version":0}
cookie invernadero = brizna-3c9e
```

#### Ruta
```
/plantas
```

#### Eventos
```
esperar 500
escribir #nombre Musgo lunar
click button "Plantar"
esperar 500
```

#### Estado
```
li #
li:last-child
pedidos
```

#### Código inicial
```tsx
import { useActionState, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { useSesion } from './sesion';
import Puerta from './Puerta';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };
type Envio = { error?: string; campo?: string };

function Protegida({ children }: { children: React.ReactNode }) {
  const nombre = useSesion((s) => s.nombre);
  if (!nombre) return <Navigate to="/entrar" replace />;
  return children;
}

function Plantas() {
  const [plantas, setPlantas] = useState<Planta[] | null>(null);
  const [error, setError] = useState('');
  const salir = useSesion((s) => s.salir);

  useEffect(() => {
    fetch('/puerto/invernadero/plantas')
      .then(async (res) => {
        const respuesta = await res.json();
        if (res.status === 401) {
          salir(respuesta.error);
          return;
        }
        if (!res.ok) throw new Error(respuesta.error);
        setPlantas(respuesta);
      })
      .catch((e: Error) => setError(e.message));
  }, [salir]);

  async function plantar(_antes: Envio, datos: FormData): Promise<Envio> {
    const res = await fetch('/puerto/invernadero/plantas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: datos.get('nombre'), especie: datos.get('especie') }),
    });
    const respuesta = await res.json();
    if (!res.ok) return { error: respuesta.error, campo: respuesta.campo };
      // acá: sumá la planta nueva a la lista
    return {};
  }

  const [envio, accion, plantando] = useActionState(plantar, {});

  if (error) return <p role="alert">{error}</p>;
  if (!plantas) return <p>Cargando las plantas…</p>;

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <ul>
        {plantas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
          </li>
        ))}
      </ul>
      <form action={accion}>
        <label htmlFor="nombre">Nombre</label>
        <input id="nombre" name="nombre" />
        <label htmlFor="especie">Especie</label>
        <select id="especie" name="especie">
          <option value="musgo">musgo</option>
          <option value="rosa">rosa</option>
          <option value="helecho">helecho</option>
        </select>
        <button>Plantar</button>
        {envio.error && <p role="alert">{envio.error}</p>}
      </form>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/entrar" element={<Puerta />} />
        <Route path="/plantas" element={<Protegida><Plantas /></Protegida>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
li #: 5
li:last-child: Musgo lunar
pedidos: GET /puerto/invernadero/plantas → 200
pedidos: POST /puerto/invernadero/plantas → 201
```

#### Solución
```tsx
import { useActionState, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { useSesion } from './sesion';
import Puerta from './Puerta';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };
type Envio = { error?: string; campo?: string };

function Protegida({ children }: { children: React.ReactNode }) {
  const nombre = useSesion((s) => s.nombre);
  if (!nombre) return <Navigate to="/entrar" replace />;
  return children;
}

function Plantas() {
  const [plantas, setPlantas] = useState<Planta[] | null>(null);
  const [error, setError] = useState('');
  const salir = useSesion((s) => s.salir);

  useEffect(() => {
    fetch('/puerto/invernadero/plantas')
      .then(async (res) => {
        const respuesta = await res.json();
        if (res.status === 401) {
          salir(respuesta.error);
          return;
        }
        if (!res.ok) throw new Error(respuesta.error);
        setPlantas(respuesta);
      })
      .catch((e: Error) => setError(e.message));
  }, [salir]);

  async function plantar(_antes: Envio, datos: FormData): Promise<Envio> {
    const res = await fetch('/puerto/invernadero/plantas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: datos.get('nombre'), especie: datos.get('especie') }),
    });
    const respuesta = await res.json();
    if (!res.ok) return { error: respuesta.error, campo: respuesta.campo };
      setPlantas((ps) => [...(ps ?? []), respuesta]);
    return {};
  }

  const [envio, accion, plantando] = useActionState(plantar, {});

  if (error) return <p role="alert">{error}</p>;
  if (!plantas) return <p>Cargando las plantas…</p>;

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <ul>
        {plantas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
          </li>
        ))}
      </ul>
      <form action={accion}>
        <label htmlFor="nombre">Nombre</label>
        <input id="nombre" name="nombre" />
        <label htmlFor="especie">Especie</label>
        <select id="especie" name="especie">
          <option value="musgo">musgo</option>
          <option value="rosa">rosa</option>
          <option value="helecho">helecho</option>
        </select>
        <button>Plantar</button>
        {envio.error && <p role="alert">{envio.error}</p>}
      </form>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/entrar" element={<Puerta />} />
        <Route path="/plantas" element={<Protegida><Plantas /></Protegida>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
*Musgo lunar* aparece al final de la lista, con su barrita casi vacía. Zus le echa un poquito de luz con la regadera, por las dudas.

#### Imagen
- El semillero de el Invernadero de Cristal (un domo de vidrio en la terraza más alta de Prismalia, con plantas de vidrio que brillan cuando reciben luz, mesas de macetas y regaderas que echan luz líquida); una maceta nueva con un musgo de vidrio chiquito que recién asoma.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) con una regadera de luz.
- Brizna (jardinera de unos 40 años, pelo canoso corto con una ramita de vidrio, delantal de trabajo cerrado verde oscuro, guantes de vidrio), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S03-N02-P4 · El nombre que no sirve

```meta
lugar: El Invernadero de Cristal, el semillero
personajes: Vex, Gheco, Brizna
criatura: orc
carta: 422 con campo | el Puerto dice qué campo está mal · aria-invalid en ese campo · el error al lado, unido con aria-describedby
recompensa: xp 15, monedas 5
```

#### Escena
Brizna escribe *Ro* (iba a poner *Rosa nueva*, y se le escapó el Enter). El Puerto contesta que no: el error aparece arriba de todo, lejos del campo, y su lector… ¿de qué campo habla?

#### Gheco sugiere
Con **422**, el Puerto dice qué está mal **y en qué campo** (`{ error, campo }`). El error va **al lado de ese campo**, y el campo se marca:

```tsx
<input
  id="nombre" name="nombre"
  aria-invalid={envio.campo === 'nombre'}
  aria-describedby={envio.campo === 'nombre' ? 'error-nombre' : undefined}
/>
{envio.campo === 'nombre' && <p id="error-nombre">{envio.error}</p>}
```

`aria-invalid` dice que el campo tiene un error, y `aria-describedby` lo une con el texto que lo explica: al llegar al campo, el lector lee los dos (R06-N07).

#### Desafío
Mostrá el error del nombre al lado del campo.

#### Pasos
1. Tocá **Ejecutar**: el error sale abajo, suelto.
2. Al `<input id="nombre">`, sumale `aria-invalid` y `aria-describedby`, y debajo el `<p id="error-nombre">`, como en la sugerencia.
3. Al aviso general, sumale la condición `envio.campo !== 'nombre'` (así no sale dos veces).
4. Tocá **Ejecutar**.

#### Archivos
sesion.ts
```ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// La sesión del Invernadero, guardada en localStorage (así, al volver, la app recuerda quién entró).
// salir() puede llevar un aviso: por qué hubo que salir (lo muestra la puerta).
type Sesion = {
  nombre: string | null;
  aviso: string | null;
  entrar: (nombre: string) => void;
  salir: (aviso?: string) => void;
};

export const useSesion = create<Sesion>()(
  persist(
    (set) => ({
      nombre: null,
      aviso: null,
      entrar: (nombre) => set({ nombre, aviso: null }),
      salir: (aviso) => set({ nombre: null, aviso: aviso ?? null }),
    }),
    { name: 'sesion', partialize: (s) => ({ nombre: s.nombre }) },   // el aviso no se guarda
  ),
);
```

Puerta.tsx
```tsx
import { useSesion } from './sesion';

// La puerta (la del nodo anterior, acá achicada): muestra el aviso de por qué hubo que salir, si hay
export default function Puerta() {
  const aviso = useSesion((s) => s.aviso);

  return (
    <section>
      <h2>La puerta del Invernadero</h2>
      {aviso && <p role="status">{aviso}</p>}
    </section>
  );
}
```

#### Almacenamiento
```
local sesion = {"state":{"nombre":"Brizna"},"version":0}
cookie invernadero = brizna-3c9e
```

#### Ruta
```
/plantas
```

#### Eventos
```
esperar 500
escribir #nombre Ro
click button "Plantar"
esperar 500
```

#### Estado
```
#nombre @aria-invalid
#nombre @aria-describedby
#error-nombre
[role=alert]
```

#### Código inicial
```tsx
import { useActionState, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { useSesion } from './sesion';
import Puerta from './Puerta';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };
type Envio = { error?: string; campo?: string };

function Protegida({ children }: { children: React.ReactNode }) {
  const nombre = useSesion((s) => s.nombre);
  if (!nombre) return <Navigate to="/entrar" replace />;
  return children;
}

function Plantas() {
  const [plantas, setPlantas] = useState<Planta[] | null>(null);
  const [error, setError] = useState('');
  const salir = useSesion((s) => s.salir);

  useEffect(() => {
    fetch('/puerto/invernadero/plantas')
      .then(async (res) => {
        const respuesta = await res.json();
        if (res.status === 401) {
          salir(respuesta.error);
          return;
        }
        if (!res.ok) throw new Error(respuesta.error);
        setPlantas(respuesta);
      })
      .catch((e: Error) => setError(e.message));
  }, [salir]);

  async function plantar(_antes: Envio, datos: FormData): Promise<Envio> {
    const res = await fetch('/puerto/invernadero/plantas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: datos.get('nombre'), especie: datos.get('especie') }),
    });
    const respuesta = await res.json();
    if (!res.ok) return { error: respuesta.error, campo: respuesta.campo };
      setPlantas((ps) => [...(ps ?? []), respuesta]);
    return {};
  }

  const [envio, accion, plantando] = useActionState(plantar, {});

  if (error) return <p role="alert">{error}</p>;
  if (!plantas) return <p>Cargando las plantas…</p>;

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <ul>
        {plantas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
          </li>
        ))}
      </ul>
      <form action={accion}>
        <label htmlFor="nombre">Nombre</label>
        <input id="nombre" name="nombre" />
        <label htmlFor="especie">Especie</label>
        <select id="especie" name="especie">
          <option value="musgo">musgo</option>
          <option value="rosa">rosa</option>
          <option value="helecho">helecho</option>
        </select>
        <button>Plantar</button>
        {envio.error && <p role="alert">{envio.error}</p>}
      </form>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/entrar" element={<Puerta />} />
        <Route path="/plantas" element={<Protegida><Plantas /></Protegida>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
#nombre @aria-invalid: true
#nombre @aria-describedby: error-nombre
#error-nombre: El nombre tiene que tener 3 letras o más.
[role=alert]: (no hay)
```

#### Solución
```tsx
import { useActionState, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { useSesion } from './sesion';
import Puerta from './Puerta';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };
type Envio = { error?: string; campo?: string };

function Protegida({ children }: { children: React.ReactNode }) {
  const nombre = useSesion((s) => s.nombre);
  if (!nombre) return <Navigate to="/entrar" replace />;
  return children;
}

function Plantas() {
  const [plantas, setPlantas] = useState<Planta[] | null>(null);
  const [error, setError] = useState('');
  const salir = useSesion((s) => s.salir);

  useEffect(() => {
    fetch('/puerto/invernadero/plantas')
      .then(async (res) => {
        const respuesta = await res.json();
        if (res.status === 401) {
          salir(respuesta.error);
          return;
        }
        if (!res.ok) throw new Error(respuesta.error);
        setPlantas(respuesta);
      })
      .catch((e: Error) => setError(e.message));
  }, [salir]);

  async function plantar(_antes: Envio, datos: FormData): Promise<Envio> {
    const res = await fetch('/puerto/invernadero/plantas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: datos.get('nombre'), especie: datos.get('especie') }),
    });
    const respuesta = await res.json();
    if (!res.ok) return { error: respuesta.error, campo: respuesta.campo };
      setPlantas((ps) => [...(ps ?? []), respuesta]);
    return {};
  }

  const [envio, accion, plantando] = useActionState(plantar, {});

  if (error) return <p role="alert">{error}</p>;
  if (!plantas) return <p>Cargando las plantas…</p>;

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <ul>
        {plantas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
          </li>
        ))}
      </ul>
      <form action={accion}>
        <label htmlFor="nombre">Nombre</label>
        <input id="nombre" name="nombre" aria-invalid={envio.campo === 'nombre'} aria-describedby={envio.campo === 'nombre' ? 'error-nombre' : undefined} />
        {envio.campo === 'nombre' && <p id="error-nombre">{envio.error}</p>}
        <label htmlFor="especie">Especie</label>
        <select id="especie" name="especie">
          <option value="musgo">musgo</option>
          <option value="rosa">rosa</option>
          <option value="helecho">helecho</option>
        </select>
        <button>Plantar</button>
        {envio.error && envio.campo !== 'nombre' && <p role="alert">{envio.error}</p>}
      </form>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/entrar" element={<Puerta />} />
        <Route path="/plantas" element={<Protegida><Plantas /></Protegida>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
El campo se pone rojo, y el lector de Brizna (lo usa cuando se le cansan los ojos) dice: *Nombre, inválido, el nombre tiene que tener 3 letras o más*. Ella escribe *Rosa nueva*. Esta vez, sin Enter.

#### Imagen
- El semillero de el Invernadero de Cristal (un domo de vidrio en la terraza más alta de Prismalia, con plantas de vidrio que brillan cuando reciben luz, mesas de macetas y regaderas que echan luz líquida); un cartel de luz con *Ro* tachado, y una etiqueta roja colgada justo de ese cartel.
- Un orco de estática que tiraba los errores lejos se queda con las manos vacías.
- Brizna (jardinera de unos 40 años, pelo canoso corto con una ramita de vidrio, delantal de trabajo cerrado verde oscuro, guantes de vidrio), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S03-N02-P5 · Plantar una sola vez

```meta
lugar: El Invernadero de Cristal, el semillero
personajes: Vex, Gheco, Brizna, Zus
carta: Mientras se envía | el tercer valor de useActionState dice si está en curso · el botón se apaga · un solo pedido
recompensa: xp 15, monedas 5
```

#### Escena
Zus, apurado, toca *Plantar* dos veces. Salen **dos** pedidos: el primero planta el *Musgo lunar*, y el segundo choca (409, ya existe) y muestra un error, aunque la planta está.

#### Gheco sugiere
`useActionState` devuelve un **tercer** valor: `true` mientras la acción está en curso. Con él, el botón se apaga y dice qué está pasando (R05-N04):

```tsx
const [envio, accion, plantando] = useActionState(plantar, {});
…
<button disabled={plantando}>{plantando ? 'Plantando…' : 'Plantar'}</button>
```

Un botón apagado no se puede tocar: el segundo toque no manda nada.

#### Desafío
Apagá el botón mientras se planta.

#### Pasos
1. Tocá **Ejecutar**: dos pedidos, y un error.
2. Al botón, sumale `disabled={plantando}` y el texto *Plantando…* mientras tanto.
3. Tocá **Ejecutar**: un solo pedido, sin error.

#### Archivos
sesion.ts
```ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// La sesión del Invernadero, guardada en localStorage (así, al volver, la app recuerda quién entró).
// salir() puede llevar un aviso: por qué hubo que salir (lo muestra la puerta).
type Sesion = {
  nombre: string | null;
  aviso: string | null;
  entrar: (nombre: string) => void;
  salir: (aviso?: string) => void;
};

export const useSesion = create<Sesion>()(
  persist(
    (set) => ({
      nombre: null,
      aviso: null,
      entrar: (nombre) => set({ nombre, aviso: null }),
      salir: (aviso) => set({ nombre: null, aviso: aviso ?? null }),
    }),
    { name: 'sesion', partialize: (s) => ({ nombre: s.nombre }) },   // el aviso no se guarda
  ),
);
```

Puerta.tsx
```tsx
import { useSesion } from './sesion';

// La puerta (la del nodo anterior, acá achicada): muestra el aviso de por qué hubo que salir, si hay
export default function Puerta() {
  const aviso = useSesion((s) => s.aviso);

  return (
    <section>
      <h2>La puerta del Invernadero</h2>
      {aviso && <p role="status">{aviso}</p>}
    </section>
  );
}
```

#### Almacenamiento
```
local sesion = {"state":{"nombre":"Brizna"},"version":0}
cookie invernadero = brizna-3c9e
```

#### Ruta
```
/plantas
```

#### Eventos
```
esperar 500
escribir #nombre Musgo lunar
click form button
click form button
esperar 1000
```

#### Estado
```
pedidos
li #
[role=alert]
```

#### Código inicial
```tsx
import { useActionState, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { useSesion } from './sesion';
import Puerta from './Puerta';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };
type Envio = { error?: string; campo?: string };

function Protegida({ children }: { children: React.ReactNode }) {
  const nombre = useSesion((s) => s.nombre);
  if (!nombre) return <Navigate to="/entrar" replace />;
  return children;
}

function Plantas() {
  const [plantas, setPlantas] = useState<Planta[] | null>(null);
  const [error, setError] = useState('');
  const salir = useSesion((s) => s.salir);

  useEffect(() => {
    fetch('/puerto/invernadero/plantas')
      .then(async (res) => {
        const respuesta = await res.json();
        if (res.status === 401) {
          salir(respuesta.error);
          return;
        }
        if (!res.ok) throw new Error(respuesta.error);
        setPlantas(respuesta);
      })
      .catch((e: Error) => setError(e.message));
  }, [salir]);

  async function plantar(_antes: Envio, datos: FormData): Promise<Envio> {
    const res = await fetch('/puerto/invernadero/plantas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: datos.get('nombre'), especie: datos.get('especie') }),
    });
    const respuesta = await res.json();
    if (!res.ok) return { error: respuesta.error, campo: respuesta.campo };
      setPlantas((ps) => [...(ps ?? []), respuesta]);
    return {};
  }

  const [envio, accion, plantando] = useActionState(plantar, {});

  if (error) return <p role="alert">{error}</p>;
  if (!plantas) return <p>Cargando las plantas…</p>;

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <ul>
        {plantas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
          </li>
        ))}
      </ul>
      <form action={accion}>
        <label htmlFor="nombre">Nombre</label>
        <input id="nombre" name="nombre" aria-invalid={envio.campo === 'nombre'} aria-describedby={envio.campo === 'nombre' ? 'error-nombre' : undefined} />
        {envio.campo === 'nombre' && <p id="error-nombre">{envio.error}</p>}
        <label htmlFor="especie">Especie</label>
        <select id="especie" name="especie">
          <option value="musgo">musgo</option>
          <option value="rosa">rosa</option>
          <option value="helecho">helecho</option>
        </select>
        <button>Plantar</button>
        {envio.error && envio.campo !== 'nombre' && <p role="alert">{envio.error}</p>}
      </form>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/entrar" element={<Puerta />} />
        <Route path="/plantas" element={<Protegida><Plantas /></Protegida>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
pedidos: GET /puerto/invernadero/plantas → 200
pedidos: POST /puerto/invernadero/plantas → 201
li #: 5
[role=alert]: (no hay)
```

#### Solución
```tsx
import { useActionState, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { useSesion } from './sesion';
import Puerta from './Puerta';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };
type Envio = { error?: string; campo?: string };

function Protegida({ children }: { children: React.ReactNode }) {
  const nombre = useSesion((s) => s.nombre);
  if (!nombre) return <Navigate to="/entrar" replace />;
  return children;
}

function Plantas() {
  const [plantas, setPlantas] = useState<Planta[] | null>(null);
  const [error, setError] = useState('');
  const salir = useSesion((s) => s.salir);

  useEffect(() => {
    fetch('/puerto/invernadero/plantas')
      .then(async (res) => {
        const respuesta = await res.json();
        if (res.status === 401) {
          salir(respuesta.error);
          return;
        }
        if (!res.ok) throw new Error(respuesta.error);
        setPlantas(respuesta);
      })
      .catch((e: Error) => setError(e.message));
  }, [salir]);

  async function plantar(_antes: Envio, datos: FormData): Promise<Envio> {
    const res = await fetch('/puerto/invernadero/plantas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: datos.get('nombre'), especie: datos.get('especie') }),
    });
    const respuesta = await res.json();
    if (!res.ok) return { error: respuesta.error, campo: respuesta.campo };
      setPlantas((ps) => [...(ps ?? []), respuesta]);
    return {};
  }

  const [envio, accion, plantando] = useActionState(plantar, {});

  if (error) return <p role="alert">{error}</p>;
  if (!plantas) return <p>Cargando las plantas…</p>;

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <ul>
        {plantas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
          </li>
        ))}
      </ul>
      <form action={accion}>
        <label htmlFor="nombre">Nombre</label>
        <input id="nombre" name="nombre" aria-invalid={envio.campo === 'nombre'} aria-describedby={envio.campo === 'nombre' ? 'error-nombre' : undefined} />
        {envio.campo === 'nombre' && <p id="error-nombre">{envio.error}</p>}
        <label htmlFor="especie">Especie</label>
        <select id="especie" name="especie">
          <option value="musgo">musgo</option>
          <option value="rosa">rosa</option>
          <option value="helecho">helecho</option>
        </select>
        <button disabled={plantando}>{plantando ? 'Plantando…' : 'Plantar'}</button>
        {envio.error && envio.campo !== 'nombre' && <p role="alert">{envio.error}</p>}
      </form>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/entrar" element={<Puerta />} />
        <Route path="/plantas" element={<Protegida><Plantas /></Protegida>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
Zus toca dos veces, y la segunda el botón ni se mueve: dice *Plantando…*. Un solo musgo, ningún error. Brizna lo palmea: —Tranquilo, que las plantas no se van a ningún lado.

#### Imagen
- El semillero de el Invernadero de Cristal (un domo de vidrio en la terraza más alta de Prismalia, con plantas de vidrio que brillan cuando reciben luz, mesas de macetas y regaderas que echan luz líquida); un botón de luz apagado que dice *Plantando…*.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) con dos brazos de latón estirados hacia el botón.
- Brizna (jardinera de unos 40 años, pelo canoso corto con una ramita de vidrio, delantal de trabajo cerrado verde oscuro, guantes de vidrio), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.
## S03-N03 · Regar y sacar

```meta
tipo: tema
padre: S03-N02
precio: 10
moneda: curso
criatura: goblin
usa: react.datos, react.estado, react.acciones
```

### Crónica

Con la app, Brizna ya ve cuánta luz tiene cada planta. —Ahora quiero **cuidarlas** desde acá —dice—: regar la que lo necesita, y sacar las que se van. Lía me pidió el cactus de regalo.

Zus se ofrece de ayudante y agarra una regadera de luz con cada brazo. Brizna lo mira de reojo: —Despacio, que el vidrio se quiebra.

### Objetivos

- **Cambiar** una planta de la lista por la que devuelve el Puerto (`map`).
- Mostrar el **409** sin romper la lista.
- **Sacar** con `DELETE` y `filter`.
- Que se vea **al toque** con `useOptimistic`, y que vuelva sola si el Puerto dice que no.
- **Actualizar con función** cuando las respuestas llegan después.

### Antes de empezar

- S03-N02. Para mirar solo la lista, en este nodo la app arranca adentro (con la cookie), sin la puerta.
- R02-N05 (actualizar con función) y R02-N08 (`map` y `filter` sobre listas).

### Explicación

#### Cambiar, sacar
```tsx
// regar: el Puerto devuelve la planta como quedó
setPlantas((ps) => ps.map((p) => (p.id === respuesta.id ? respuesta : p)));

// sacar: DELETE, y la lista sin esa
setPlantas((ps) => ps.filter((p) => p.id !== planta.id));
```

#### Optimista: `useOptimistic`
Esperar al Puerto es lo seguro, pero se nota la demora. Lo **optimista** es mostrar el cambio **al toque**, como si ya hubiera salido bien. El riesgo: que salga mal. `useOptimistic` da una vista que cambia al toque y vuelve sola a lo de verdad cuando termina la acción:

```tsx
const [vistas, quitarDeLaVista] = useOptimistic(plantas, (actuales: Planta[], id: number) => actuales.filter((p) => p.id !== id));

function sacar(planta: Planta) {
  startTransition(async () => {
    quitarDeLaVista(planta.id);                                       // al toque
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}`, { method: 'DELETE' });
    if (res.ok) setPlantas((ps) => ps.filter((p) => p.id !== planta.id)); // lo de verdad, si salió bien
  });
}
```
La pantalla dibuja `vistas`, no `plantas`.

#### Respuestas que llegan después
Una función que espera (`await`) sigue usando los valores **del momento en que empezó**. Si otra respuesta cambió la lista en el medio, se la pisa. Por eso, al guardar lo que llega después, **siempre con función**: `setPlantas((ps) => …)`.

### Código de ejemplo

```tsx
import { startTransition, useOptimistic, useState } from 'react';

type Planta = { id: number; nombre: string };

export default function Lista() {
  const [plantas, setPlantas] = useState<Planta[]>([{ id: 1, nombre: 'Helecho de prisma' }, { id: 3, nombre: 'Orquídea de neón' }]);
  const [aviso, setAviso] = useState('');
  const [vistas, quitar] = useOptimistic(plantas, (actuales: Planta[], id: number) => actuales.filter((p) => p.id !== id));

  function sacar(planta: Planta) {
    startTransition(async () => {
      quitar(planta.id);
      const res = await fetch(`/puerto/invernadero/plantas/${planta.id}`, { method: 'DELETE' });
      const respuesta = await res.json();
      if (!res.ok) return setAviso(respuesta.error);
      setPlantas((ps) => ps.filter((p) => p.id !== planta.id));
    });
  }

  return (
    <>
      <p role="status">{aviso}</p>
      <ul>
        {vistas.map((p) => (
          <li key={p.id}>
            {p.nombre} <button onClick={() => sacar(p)}>Sacar</button>
          </li>
        ))}
      </ul>
    </>
  );
}
```

(En la caja, sin la cookie, el Puerto contesta 401 al sacar: la planta vuelve sola y aparece el aviso.)

### ¿Para qué sirve?

Las apps que se sienten rápidas casi siempre son optimistas: el «me gusta» que se pinta al toque, el mensaje que aparece antes de llegar. Hacerlo bien es que, si algo falla, todo vuelva a su lugar sin mentir.

### Errores habituales

- **Optimista a mano** (sacar de la lista antes de preguntar): si falla, la lista queda mal.
- **Dibujar `plantas` en lugar de `vistas`** con `useOptimistic`: no se ve nada al toque.
- **`setPlantas(plantas.map(…))` con respuestas que llegan después**: una pisa a la otra.
- **Meter el `{ error }` en la lista**: con 409 o 404 no llega una planta.

### Referencias

- [React: useOptimistic](https://es.react.dev/reference/react/useOptimistic) (en castellano).
- [React: startTransition](https://es.react.dev/reference/react/startTransition) (en castellano).
- [MDN: el método DELETE](https://developer.mozilla.org/es/docs/Web/HTTP/Reference/Methods/DELETE)

### Micro-misión S03-N03-P1 · Luz para el cactus

```meta
lugar: El Invernadero de Cristal, las mesas
personajes: Vex, Gheco, Brizna
criatura: slime
carta: Cambiar uno de la lista | el Puerto devuelve la planta regada · map: la que tiene ese id, por la nueva; las demás, igual
recompensa: xp 10, oro 10
```

#### Escena
Brizna toca la gota del cactus de cuarzo. El Puerto lo riega (la luz sube de 15 a 40)… pero la barrita de la app no se mueve.

#### Gheco sugiere
El Puerto devuelve la planta **como quedó**. En la lista, hay que cambiar **esa** planta por la nueva y dejar las demás como están: un `map` que compara el `id` (R02-N08):

```tsx
setPlantas(plantas.map((p) => (p.id === respuesta.id ? respuesta : p)));
```

Es una lista **nueva**, con la planta nueva adentro: React ve el cambio y redibuja.

#### Desafío
Cambiá la planta regada en la lista.

#### Pasos
1. Tocá **Ejecutar**: el cactus se riega en el Puerto, pero la barrita sigue en 15.
2. En lugar del comentario, escribí el `setPlantas(plantas.map(…))` de la sugerencia.
3. Tocá **Ejecutar**.

#### Almacenamiento
```
cookie invernadero = brizna-3c9e
```

#### Eventos
```
esperar 500
click [aria-label="Regar Cactus de cuarzo"]
esperar 500
```

#### Estado
```
li:last-child meter @value
[role=status]
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };

// La página de plantas (la puerta y la sesión siguen andando; acá, para mirar solo esto, Brizna ya entró)
export default function Invernadero() {
  const [plantas, setPlantas] = useState<Planta[]>([]);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    fetch('/puerto/invernadero/plantas').then((res) => res.json()).then(setPlantas);
  }, []);

  async function regar(planta: Planta) {
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}/regar`, { method: 'POST' });
    const respuesta = await res.json();
    // acá: cambiá la planta regada por la que devolvió el Puerto
    setAviso(`Regaste «${planta.nombre}»`);
  }

  async function sacar(planta: Planta) {
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}`, { method: 'DELETE' });
    const respuesta = await res.json();
    if (!res.ok) {
      setAviso(respuesta.error);
      return;
    }
    // acá: sacala de la lista
    setAviso(`Sacaste «${planta.nombre}»`);
  }

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <p role="status">{aviso}</p>
      <ul>
        {plantas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
            <button aria-label={`Regar ${p.nombre}`} onClick={() => regar(p)}>💧</button>
            <button aria-label={`Sacar ${p.nombre}`} onClick={() => sacar(p)}>✕</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

#### Salida esperada
```
── Estado ──
li:last-child meter @value: 40
[role=status]: Regaste «Cactus de cuarzo»
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };

// La página de plantas (la puerta y la sesión siguen andando; acá, para mirar solo esto, Brizna ya entró)
export default function Invernadero() {
  const [plantas, setPlantas] = useState<Planta[]>([]);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    fetch('/puerto/invernadero/plantas').then((res) => res.json()).then(setPlantas);
  }, []);

  async function regar(planta: Planta) {
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}/regar`, { method: 'POST' });
    const respuesta = await res.json();
    setPlantas(plantas.map((p) => (p.id === respuesta.id ? respuesta : p)));
    setAviso(`Regaste «${planta.nombre}»`);
  }

  async function sacar(planta: Planta) {
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}`, { method: 'DELETE' });
    const respuesta = await res.json();
    if (!res.ok) {
      setAviso(respuesta.error);
      return;
    }
    // acá: sacala de la lista
    setAviso(`Sacaste «${planta.nombre}»`);
  }

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <p role="status">{aviso}</p>
      <ul>
        {plantas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
            <button aria-label={`Regar ${p.nombre}`} onClick={() => regar(p)}>💧</button>
            <button aria-label={`Sacar ${p.nombre}`} onClick={() => sacar(p)}>✕</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

#### Al superarla
La barrita del cactus sube hasta 40. El cactus de cuarzo brilla, tímido, por primera vez en días.

#### Imagen
- Las mesas de el Invernadero de Cristal (un domo de vidrio en la terraza más alta de Prismalia, con plantas de vidrio que brillan cuando reciben luz, mesas de macetas y regaderas que echan luz líquida); una regadera de luz sobre el cactus de cuarzo, que empieza a brillar.
- Brizna (jardinera de unos 40 años, pelo canoso corto con una ramita de vidrio, delantal de trabajo cerrado verde oscuro, guantes de vidrio) sonríe.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco; un slime de estática se seca.

### Micro-misión S03-N03-P2 · Demasiada luz

```meta
lugar: El Invernadero de Cristal, la orquídea
personajes: Vex, Gheco, Brizna, Zus
criatura: goblin
carta: 409 | el Puerto no deja regar una planta que ya tiene toda la luz · sin res.ok, el error reemplaza a la planta en la lista
recompensa: xp 10, oro 10
```

#### Escena
Zus riega la orquídea de neón: llega a 100. Y la riega **otra vez**. El Puerto dice que no (si la riega más, se quiebra), pero la app pone el error **en lugar de la orquídea**: el renglón queda sin nombre y sin luz.

#### Gheco sugiere
Con **409**, el Puerto contesta `{ error }`, no una planta. Si la acción no lo revisa, ese objeto entra en la lista como si fuera la orquídea. Revisá `res.ok` y mostrá el aviso:

```tsx
if (!res.ok) {
  setAviso(respuesta.error);
  return;
}
```

#### Desafío
Mostrá el aviso cuando el Puerto no deja regar.

#### Pasos
1. Tocá **Ejecutar**: la orquídea se queda sin nombre.
2. Después de `const respuesta = await res.json();`, agregá el `if (!res.ok) { … }` de la sugerencia.
3. Tocá **Ejecutar**: la orquídea queda en 100 y aparece el aviso.

#### Almacenamiento
```
cookie invernadero = brizna-3c9e
```

#### Eventos
```
esperar 500
click [aria-label="Regar Orquídea de neón"]
esperar 500
click [aria-label="Regar Orquídea de neón"]
esperar 500
```

#### Estado
```
li:nth-child(3) meter @aria-label
li:nth-child(3) meter @value
[role=status]
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };

// La página de plantas (la puerta y la sesión siguen andando; acá, para mirar solo esto, Brizna ya entró)
export default function Invernadero() {
  const [plantas, setPlantas] = useState<Planta[]>([]);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    fetch('/puerto/invernadero/plantas').then((res) => res.json()).then(setPlantas);
  }, []);

  async function regar(planta: Planta) {
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}/regar`, { method: 'POST' });
    const respuesta = await res.json();
    setPlantas(plantas.map((p) => (p.id === respuesta.id ? respuesta : p)));
    setAviso(`Regaste «${planta.nombre}»`);
  }

  async function sacar(planta: Planta) {
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}`, { method: 'DELETE' });
    const respuesta = await res.json();
    if (!res.ok) {
      setAviso(respuesta.error);
      return;
    }
    // acá: sacala de la lista
    setAviso(`Sacaste «${planta.nombre}»`);
  }

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <p role="status">{aviso}</p>
      <ul>
        {plantas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
            <button aria-label={`Regar ${p.nombre}`} onClick={() => regar(p)}>💧</button>
            <button aria-label={`Sacar ${p.nombre}`} onClick={() => sacar(p)}>✕</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

#### Salida esperada
```
── Estado ──
li:nth-child(3) meter @aria-label: Luz de Orquídea de neón
li:nth-child(3) meter @value: 100
[role=status]: «Orquídea de neón» ya tiene toda la luz: si la regás, se quiebra.
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };

// La página de plantas (la puerta y la sesión siguen andando; acá, para mirar solo esto, Brizna ya entró)
export default function Invernadero() {
  const [plantas, setPlantas] = useState<Planta[]>([]);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    fetch('/puerto/invernadero/plantas').then((res) => res.json()).then(setPlantas);
  }, []);

  async function regar(planta: Planta) {
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}/regar`, { method: 'POST' });
    const respuesta = await res.json();
    if (!res.ok) {
      setAviso(respuesta.error);
      return;
    }
    setPlantas(plantas.map((p) => (p.id === respuesta.id ? respuesta : p)));
    setAviso(`Regaste «${planta.nombre}»`);
  }

  async function sacar(planta: Planta) {
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}`, { method: 'DELETE' });
    const respuesta = await res.json();
    if (!res.ok) {
      setAviso(respuesta.error);
      return;
    }
    // acá: sacala de la lista
    setAviso(`Sacaste «${planta.nombre}»`);
  }

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <p role="status">{aviso}</p>
      <ul>
        {plantas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
            <button aria-label={`Regar ${p.nombre}`} onClick={() => regar(p)}>💧</button>
            <button aria-label={`Sacar ${p.nombre}`} onClick={() => sacar(p)}>✕</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

#### Al superarla
*Si la regás, se quiebra*. Zus esconde la regadera detrás de la espalda. La orquídea brilla entera, sana.

#### Imagen
- La orquídea de neón de el Invernadero de Cristal (un domo de vidrio en la terraza más alta de Prismalia, con plantas de vidrio que brillan cuando reciben luz, mesas de macetas y regaderas que echan luz líquida), brillando al máximo; un aviso de luz amarillo flota al lado.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) esconde una regadera detrás.
- Brizna (jardinera de unos 40 años, pelo canoso corto con una ramita de vidrio, delantal de trabajo cerrado verde oscuro, guantes de vidrio), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco; un goblin de estática que cambiaba las etiquetas de las macetas.

### Micro-misión S03-N03-P3 · Una maceta menos

```meta
lugar: El Invernadero de Cristal, las mesas
personajes: Vex, Gheco, Brizna
carta: DELETE | el Puerto saca la planta · en la lista, filter: todas menos esa · con una función, la lista de ese momento
recompensa: xp 10, oro 10
```

#### Escena
El cactus de cuarzo se va a la casa de Lía, que lo pidió de regalo. Brizna lo saca del Invernadero, y el Puerto lo borra… pero en la app sigue estando.

#### Gheco sugiere
Para sacar, el pedido es **`DELETE`** a la dirección de la planta. Si salió bien, en la lista quedan **todas menos esa**: un `filter` (R02-N08), con una función:

```tsx
setPlantas((ps) => ps.filter((p) => p.id !== planta.id));
```

#### Desafío
Sacá la planta de la lista.

#### Pasos
1. Tocá **Ejecutar**: el Puerto la saca, pero en la app quedan cuatro.
2. En lugar del comentario, escribí el `setPlantas(…)` de la sugerencia.
3. Tocá **Ejecutar**.

#### Almacenamiento
```
cookie invernadero = brizna-3c9e
```

#### Eventos
```
esperar 500
click [aria-label="Sacar Cactus de cuarzo"]
esperar 500
```

#### Estado
```
li #
[role=status]
pedidos
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };

// La página de plantas (la puerta y la sesión siguen andando; acá, para mirar solo esto, Brizna ya entró)
export default function Invernadero() {
  const [plantas, setPlantas] = useState<Planta[]>([]);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    fetch('/puerto/invernadero/plantas').then((res) => res.json()).then(setPlantas);
  }, []);

  async function regar(planta: Planta) {
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}/regar`, { method: 'POST' });
    const respuesta = await res.json();
    if (!res.ok) {
      setAviso(respuesta.error);
      return;
    }
    setPlantas(plantas.map((p) => (p.id === respuesta.id ? respuesta : p)));
    setAviso(`Regaste «${planta.nombre}»`);
  }

  async function sacar(planta: Planta) {
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}`, { method: 'DELETE' });
    const respuesta = await res.json();
    if (!res.ok) {
      setAviso(respuesta.error);
      return;
    }
    // acá: sacala de la lista
    setAviso(`Sacaste «${planta.nombre}»`);
  }

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <p role="status">{aviso}</p>
      <ul>
        {plantas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
            <button aria-label={`Regar ${p.nombre}`} onClick={() => regar(p)}>💧</button>
            <button aria-label={`Sacar ${p.nombre}`} onClick={() => sacar(p)}>✕</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

#### Salida esperada
```
── Estado ──
li #: 3
[role=status]: Sacaste «Cactus de cuarzo»
pedidos: GET /puerto/invernadero/plantas → 200
pedidos: DELETE /puerto/invernadero/plantas/4 → 200
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };

// La página de plantas (la puerta y la sesión siguen andando; acá, para mirar solo esto, Brizna ya entró)
export default function Invernadero() {
  const [plantas, setPlantas] = useState<Planta[]>([]);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    fetch('/puerto/invernadero/plantas').then((res) => res.json()).then(setPlantas);
  }, []);

  async function regar(planta: Planta) {
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}/regar`, { method: 'POST' });
    const respuesta = await res.json();
    if (!res.ok) {
      setAviso(respuesta.error);
      return;
    }
    setPlantas(plantas.map((p) => (p.id === respuesta.id ? respuesta : p)));
    setAviso(`Regaste «${planta.nombre}»`);
  }

  async function sacar(planta: Planta) {
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}`, { method: 'DELETE' });
    const respuesta = await res.json();
    if (!res.ok) {
      setAviso(respuesta.error);
      return;
    }
    setPlantas((ps) => ps.filter((p) => p.id !== planta.id));
    setAviso(`Sacaste «${planta.nombre}»`);
  }

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <p role="status">{aviso}</p>
      <ul>
        {plantas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
            <button aria-label={`Regar ${p.nombre}`} onClick={() => regar(p)}>💧</button>
            <button aria-label={`Sacar ${p.nombre}`} onClick={() => sacar(p)}>✕</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

#### Al superarla
Tres macetas. Brizna envuelve el cactus en papel de seda de luz, para el viaje. —Que lo cuide bien —dice.

#### Imagen
- el Invernadero de Cristal (un domo de vidrio en la terraza más alta de Prismalia, con plantas de vidrio que brillan cuando reciben luz, mesas de macetas y regaderas que echan luz líquida); un hueco vacío en la mesa; Brizna (jardinera de unos 40 años, pelo canoso corto con una ramita de vidrio, delantal de trabajo cerrado verde oscuro, guantes de vidrio) envuelve un cactus de cuarzo en papel de seda brillante.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S03-N03-P4 · La que no se deja

```meta
lugar: El Invernadero de Cristal, la orquídea
personajes: Vex, Gheco, Brizna
criatura: orc
carta: useOptimistic | se ve al toque, como si ya hubiera salido bien · si falla, vuelve sola · la lista de verdad cambia solo si el Puerto dice que sí
recompensa: xp 15, monedas 5
```

#### Escena
Alguien hizo que las plantas se saquen **al toque**, antes de que el Puerto conteste: se ve rápido. Pero un orco de estática toca la ✕ de la **orquídea**, que está floreciendo. El Puerto dice que no… y la orquídea desaparece igual de la app.

#### Gheco sugiere
Sacarla de la lista **antes** de preguntar es *optimista*: si el Puerto dice que no, la lista quedó mal. React 19 trae `useOptimistic`: una **vista** de la lista que cambia al toque y, cuando termina la acción, **vuelve** a la lista de verdad:

```tsx
const [vistas, quitarDeLaVista] = useOptimistic(
  plantas,
  (actuales: Planta[], id: number) => actuales.filter((p) => p.id !== id),
);

function sacar(planta: Planta) {
  startTransition(async () => {
    quitarDeLaVista(planta.id);   // al toque
    const res = await fetch(…, { method: 'DELETE' });
    …
    setPlantas((ps) => ps.filter(…));   // solo si salió bien
  });
}
```

(`DELETE` es el método para **borrar**, como `POST` para mandar.) La pantalla dibuja `vistas`. Si el Puerto dice que no, `plantas` no cambió, y la orquídea **vuelve sola**. (`startTransition` marca la acción: `useOptimistic` dura lo que dura ella.)

#### Desafío
Sacá las plantas con `useOptimistic`.

#### Pasos
1. Tocá **Ejecutar**: la orquídea desaparece aunque el Puerto dijo que no.
2. Importá `startTransition` y `useOptimistic` de `'react'`, y declará `vistas` y `quitarDeLaVista` como en la sugerencia.
3. Cambiá `sacar`: adentro de `startTransition(async () => { … })`, primero `quitarDeLaVista(planta.id)`, y el `setPlantas` del filtro **solo** si salió bien (después del `if`).
4. En el `return`, cambiá `plantas.map` por `vistas.map`.
5. Tocá **Ejecutar**: la orquídea sigue.

#### Almacenamiento
```
cookie invernadero = brizna-3c9e
```

#### Eventos
```
esperar 500
click [aria-label="Sacar Orquídea de neón"]
esperar 500
```

#### Estado
```
li #
[role=status]
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };

// La página de plantas (la puerta y la sesión siguen andando; acá, para mirar solo esto, Brizna ya entró)
export default function Invernadero() {
  const [plantas, setPlantas] = useState<Planta[]>([]);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    fetch('/puerto/invernadero/plantas').then((res) => res.json()).then(setPlantas);
  }, []);

  async function regar(planta: Planta) {
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}/regar`, { method: 'POST' });
    const respuesta = await res.json();
    if (!res.ok) {
      setAviso(respuesta.error);
      return;
    }
    setPlantas(plantas.map((p) => (p.id === respuesta.id ? respuesta : p)));
    setAviso(`Regaste «${planta.nombre}»`);
  }

  async function sacar(planta: Planta) {
    // Para que se vea al toque: se saca de la lista antes de preguntarle al Puerto
    setPlantas((ps) => ps.filter((p) => p.id !== planta.id));
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}`, { method: 'DELETE' });
    const respuesta = await res.json();
    if (!res.ok) {
      setAviso(respuesta.error);
      return;
    }
    setAviso(`Sacaste «${planta.nombre}»`);
  }

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <p role="status">{aviso}</p>
      <ul>
        {plantas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
            <button aria-label={`Regar ${p.nombre}`} onClick={() => regar(p)}>💧</button>
            <button aria-label={`Sacar ${p.nombre}`} onClick={() => sacar(p)}>✕</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

#### Salida esperada
```
── Estado ──
li #: 4
[role=status]: «Orquídea de neón» está floreciendo: no se puede sacar ahora.
```

#### Solución
```tsx
import { startTransition, useEffect, useOptimistic, useState } from 'react';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };

// La página de plantas (la puerta y la sesión siguen andando; acá, para mirar solo esto, Brizna ya entró)
export default function Invernadero() {
  const [plantas, setPlantas] = useState<Planta[]>([]);
  const [aviso, setAviso] = useState('');
  const [vistas, quitarDeLaVista] = useOptimistic(plantas, (actuales: Planta[], id: number) => actuales.filter((p) => p.id !== id));

  useEffect(() => {
    fetch('/puerto/invernadero/plantas').then((res) => res.json()).then(setPlantas);
  }, []);

  async function regar(planta: Planta) {
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}/regar`, { method: 'POST' });
    const respuesta = await res.json();
    if (!res.ok) {
      setAviso(respuesta.error);
      return;
    }
    setPlantas(plantas.map((p) => (p.id === respuesta.id ? respuesta : p)));
    setAviso(`Regaste «${planta.nombre}»`);
  }

  function sacar(planta: Planta) {
    startTransition(async () => {
      quitarDeLaVista(planta.id);   // se ve al toque; si algo falla, vuelve sola
      const res = await fetch(`/puerto/invernadero/plantas/${planta.id}`, { method: 'DELETE' });
      const respuesta = await res.json();
      if (!res.ok) {
        setAviso(respuesta.error);
        return;
      }
      setPlantas((ps) => ps.filter((p) => p.id !== planta.id));
      setAviso(`Sacaste «${planta.nombre}»`);
    });
  }

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <p role="status">{aviso}</p>
      <ul>
        {vistas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
            <button aria-label={`Regar ${p.nombre}`} onClick={() => regar(p)}>💧</button>
            <button aria-label={`Sacar ${p.nombre}`} onClick={() => sacar(p)}>✕</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

#### Al superarla
La orquídea se apaga un instante… y vuelve, florecida. —Ni se te ocurra —le dice Brizna al orco, que se va refunfuñando.

#### Imagen
- La orquídea de neón de el Invernadero de Cristal (un domo de vidrio en la terraza más alta de Prismalia, con plantas de vidrio que brillan cuando reciben luz, mesas de macetas y regaderas que echan luz líquida), florecida, con un borde de luz que la protege; un orco de estática con una tijera de vidrio rota.
- Brizna (jardinera de unos 40 años, pelo canoso corto con una ramita de vidrio, delantal de trabajo cerrado verde oscuro, guantes de vidrio) con los brazos en jarra.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S03-N03-P5 · Dos regaderas a la vez

```meta
lugar: El Invernadero de Cristal, las mesas
personajes: Vex, Gheco, Brizna, Zus
carta: Actualizar con función | dos respuestas que llegan después · con plantas.map, cada una parte de la lista vieja y pisa a la otra · con (ps) => ps.map, cada una parte de la última
recompensa: xp 15, monedas 5
```

#### Escena
Brizna riega el cactus y Zus, al mismo tiempo, el helecho. Las dos respuestas llegan bien… pero en la app, el cactus vuelve a 15, como si nadie lo hubiera regado.

#### Gheco sugiere
`regar` usa `plantas`: la lista **del momento del toque**. Los dos toques pasaron antes de que llegara la primera respuesta, así que los dos usan **la misma lista vieja**. Llega la del cactus y pone el cactus en 40; llega la del helecho, parte de la lista vieja (con el cactus en 15) y **pisa** todo.

Con una **función**, React le pasa a cada una la lista **más nueva** (R02-N05):

```tsx
setPlantas((ps) => ps.map((p) => (p.id === respuesta.id ? respuesta : p)));
```

Siempre que una respuesta llega **después** (un pedido, un temporizador), actualizá con función.

#### Desafío
Hacé que las dos regadas queden.

#### Pasos
1. Tocá **Ejecutar**: el helecho sube, pero el cactus vuelve a 15.
2. Cambiá `setPlantas(plantas.map(…))` por `setPlantas((ps) => ps.map(…))`.
3. Tocá **Ejecutar**: las dos regadas quedan.

#### Almacenamiento
```
cookie invernadero = brizna-3c9e
```

#### Eventos
```
esperar 500
click [aria-label="Regar Cactus de cuarzo"]
click [aria-label="Regar Helecho de prisma"]
esperar 1000
```

#### Estado
```
li:first-child meter @value
li:last-child meter @value
```

#### Código inicial
```tsx
import { startTransition, useEffect, useOptimistic, useState } from 'react';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };

// La página de plantas (la puerta y la sesión siguen andando; acá, para mirar solo esto, Brizna ya entró)
export default function Invernadero() {
  const [plantas, setPlantas] = useState<Planta[]>([]);
  const [aviso, setAviso] = useState('');
  const [vistas, quitarDeLaVista] = useOptimistic(plantas, (actuales: Planta[], id: number) => actuales.filter((p) => p.id !== id));

  useEffect(() => {
    fetch('/puerto/invernadero/plantas').then((res) => res.json()).then(setPlantas);
  }, []);

  async function regar(planta: Planta) {
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}/regar`, { method: 'POST' });
    const respuesta = await res.json();
    if (!res.ok) {
      setAviso(respuesta.error);
      return;
    }
    setPlantas(plantas.map((p) => (p.id === respuesta.id ? respuesta : p)));
    setAviso(`Regaste «${planta.nombre}»`);
  }

  function sacar(planta: Planta) {
    startTransition(async () => {
      quitarDeLaVista(planta.id);   // se ve al toque; si algo falla, vuelve sola
      const res = await fetch(`/puerto/invernadero/plantas/${planta.id}`, { method: 'DELETE' });
      const respuesta = await res.json();
      if (!res.ok) {
        setAviso(respuesta.error);
        return;
      }
      setPlantas((ps) => ps.filter((p) => p.id !== planta.id));
      setAviso(`Sacaste «${planta.nombre}»`);
    });
  }

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <p role="status">{aviso}</p>
      <ul>
        {vistas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
            <button aria-label={`Regar ${p.nombre}`} onClick={() => regar(p)}>💧</button>
            <button aria-label={`Sacar ${p.nombre}`} onClick={() => sacar(p)}>✕</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

#### Salida esperada
```
── Estado ──
li:first-child meter @value: 85
li:last-child meter @value: 40
```

#### Solución
```tsx
import { startTransition, useEffect, useOptimistic, useState } from 'react';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };

// La página de plantas (la puerta y la sesión siguen andando; acá, para mirar solo esto, Brizna ya entró)
export default function Invernadero() {
  const [plantas, setPlantas] = useState<Planta[]>([]);
  const [aviso, setAviso] = useState('');
  const [vistas, quitarDeLaVista] = useOptimistic(plantas, (actuales: Planta[], id: number) => actuales.filter((p) => p.id !== id));

  useEffect(() => {
    fetch('/puerto/invernadero/plantas').then((res) => res.json()).then(setPlantas);
  }, []);

  async function regar(planta: Planta) {
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}/regar`, { method: 'POST' });
    const respuesta = await res.json();
    if (!res.ok) {
      setAviso(respuesta.error);
      return;
    }
    setPlantas((ps) => ps.map((p) => (p.id === respuesta.id ? respuesta : p)));
    setAviso(`Regaste «${planta.nombre}»`);
  }

  function sacar(planta: Planta) {
    startTransition(async () => {
      quitarDeLaVista(planta.id);   // se ve al toque; si algo falla, vuelve sola
      const res = await fetch(`/puerto/invernadero/plantas/${planta.id}`, { method: 'DELETE' });
      const respuesta = await res.json();
      if (!res.ok) {
        setAviso(respuesta.error);
        return;
      }
      setPlantas((ps) => ps.filter((p) => p.id !== planta.id));
      setAviso(`Sacaste «${planta.nombre}»`);
    });
  }

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <p role="status">{aviso}</p>
      <ul>
        {vistas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
            <button aria-label={`Regar ${p.nombre}`} onClick={() => regar(p)}>💧</button>
            <button aria-label={`Sacar ${p.nombre}`} onClick={() => sacar(p)}>✕</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

#### Al superarla
El cactus en 40, el helecho en 85. Zus y Brizna chocan las regaderas. —Entre dos se riega más rápido —dice ella—, si nadie le pisa el trabajo al otro.

#### Imagen
- el Invernadero de Cristal (un domo de vidrio en la terraza más alta de Prismalia, con plantas de vidrio que brillan cuando reciben luz, mesas de macetas y regaderas que echan luz líquida); Brizna (jardinera de unos 40 años, pelo canoso corto con una ramita de vidrio, delantal de trabajo cerrado verde oscuro, guantes de vidrio) y Zus (dron redondo de vidrio y latón, un ojo ámbar) riegan dos macetas al mismo tiempo, con dos chorros de luz que no se cruzan.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.
## S03-N04 · Jefe: la Escarcha

```meta
tipo: jefe
padre: S03-N03
precio: 10
criatura: dragon
insignia: Jardinera de Cristal
insignia_descripcion: Derretiste a la Escarcha: tu app de gestión tiene puerta, se da cuenta cuando vence la sesión, no siembra dos veces, no pisa lo que llega y no pierde lo que el servidor no dejó sacar.
usa: react.acciones, react.datos, react.store, react.router, react.estado
```

### Crónica

Una mañana, el domo del Invernadero amanece blanco. Las plantas de vidrio tiritan, con flores de hielo pegadas a las hojas. Entre las mesas camina una figura alta, hecha de cristales blancos, con un manto que congela todo lo que roza: **la Escarcha**.

—Viene todos los inviernos —dice Brizna, abrigada hasta la nariz—. Pero este año no congeló las plantas. Congeló **la app**: cambió cositas, una por una. Si la dejamos, el Invernadero entero se rompe.

### Objetivos

- Integrar todo lo de la Senda: la sesión, la puerta cerrada, plantar, regar y sacar.
- Encontrar y arreglar cada **truco** de la Escarcha.

### Antes de empezar

- Los nodos de la Senda (S03-N01 a S03-N03).

### Explicación

#### Cómo encarar un jefe
1. **Leé la consigna entera** y mirá qué tiene que quedar al final (la ruta, los pedidos, la lista).
2. **Ejecutá el código como está** y buscá qué cambió la Escarcha.
3. **Arreglá** ese truco (la tabla de abajo), y ejecutá.

#### Los trucos de la Escarcha
| La Escarcha… | La defensa |
|---|---|
| deja la puerta entornada | `if (!nombre) return <Navigate to="/entrar" replace />` |
| congela la sesión: el 401 queda adentro | `if (res.status === 401) return salir(respuesta.error)` |
| le saca el apagado al botón | `disabled={plantando}` |
| cambia la función por la lista del momento | `setPlantas((ps) => …)` |
| saca de la lista de verdad antes de preguntar | `quitarDeLaVista(id)`, y `setPlantas` solo si salió bien |

En todas las micro-misiones, la app es **la misma**: el Invernadero entero, con un solo truco cada vez.

### Código de ejemplo

```tsx
import { useEffect, useState } from 'react';

// Revisar la sesión al abrir la app: ¿la cookie sigue viva?
export default function Estado() {
  const [quien, setQuien] = useState('Mirando…');

  useEffect(() => {
    fetch('/puerto/invernadero/yo').then(async (res) => {
      const respuesta = await res.json();
      setQuien(res.ok ? `Adentro: ${respuesta.nombre}` : respuesta.error);
    });
  }, []);

  return <p role="status">{quien}</p>;
}
```

### ¿Para qué sirve?

Para comprobar que la app entera aguanta: que cada pieza que aprendiste sigue en su lugar cuando todas andan juntas.

### Errores habituales

- **Arreglar un truco y romper otro**: tocá solo lo que hace falta, y ejecutá después de cada cambio.
- **Buscar el truco en `sesion.ts` o en `Puerta.tsx`**: esos están bien; la Escarcha solo tocó la app.

### Referencias

- Las de los nodos S03-N01 a S03-N03.

### Micro-misión S03-N04-P1 · La puerta entornada

```meta
lugar: El Invernadero de Cristal, la puerta
personajes: Vex, Gheco, Brizna, la Escarcha
criatura: orc
carta: Truco 1 | la Escarcha dejó la puerta entornada: Protegida muestra todo, haya alguien o no
recompensa: xp 10, oro 10
```

#### Escena
La Escarcha sopla sobre la puerta del Invernadero y la deja **entornada**: sin haber entrado nadie, la dirección `/plantas` muestra la página (vacía, esperando a un Puerto que contesta 401).

#### Gheco sugiere
La puerta cerrada perdió su condición: `Protegida` devuelve `children` siempre. Sin nadie en la sesión, tiene que mandar a la puerta (S03-N01):

```tsx
const nombre = useSesion((s) => s.nombre);
if (!nombre) return <Navigate to="/entrar" replace />;
```

#### Desafío
Cerrá la puerta.

#### Pasos
1. Tocá **Ejecutar**: la app se queda en `/plantas`.
2. Devolvele a `Protegida` las dos líneas de la sugerencia, antes del `return children;`.
3. Tocá **Ejecutar**: la app termina en la puerta.

#### Archivos
sesion.ts
```ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// La sesión del Invernadero, guardada en localStorage (así, al volver, la app recuerda quién entró).
// salir() puede llevar un aviso: por qué hubo que salir (lo muestra la puerta).
type Sesion = {
  nombre: string | null;
  aviso: string | null;
  entrar: (nombre: string) => void;
  salir: (aviso?: string) => void;
};

export const useSesion = create<Sesion>()(
  persist(
    (set) => ({
      nombre: null,
      aviso: null,
      entrar: (nombre) => set({ nombre, aviso: null }),
      salir: (aviso) => set({ nombre: null, aviso: aviso ?? null }),
    }),
    { name: 'sesion', partialize: (s) => ({ nombre: s.nombre }) },   // el aviso no se guarda
  ),
);
```

Puerta.tsx
```tsx
import { useSesion } from './sesion';

// La puerta (la del nodo anterior, acá achicada): muestra el aviso de por qué hubo que salir, si hay
export default function Puerta() {
  const aviso = useSesion((s) => s.aviso);

  return (
    <section>
      <h2>La puerta del Invernadero</h2>
      {aviso && <p role="status">{aviso}</p>}
    </section>
  );
}
```

#### Ruta
```
/plantas
```

#### Estado
```
ruta
h2
pedidos
```

#### Código inicial
```tsx
import { startTransition, useActionState, useEffect, useOptimistic, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { useSesion } from './sesion';
import Puerta from './Puerta';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };
type Envio = { error?: string; campo?: string };

function Protegida({ children }: { children: React.ReactNode }) {
  return children;
}

function Plantas() {
  const salir = useSesion((s) => s.salir);
  const [plantas, setPlantas] = useState<Planta[] | null>(null);
  const [aviso, setAviso] = useState('');
  const [vistas, quitarDeLaVista] = useOptimistic(plantas ?? [], (actuales: Planta[], id: number) => actuales.filter((p) => p.id !== id));

  useEffect(() => {
    fetch('/puerto/invernadero/plantas').then(async (res) => {
      const respuesta = await res.json();
      if (res.status === 401) return salir(respuesta.error);
      if (!res.ok) return setAviso(respuesta.error);
      setPlantas(respuesta);
    });
  }, [salir]);

  async function plantar(_antes: Envio, datos: FormData): Promise<Envio> {
    const res = await fetch('/puerto/invernadero/plantas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: datos.get('nombre'), especie: datos.get('especie') }),
    });
    const respuesta = await res.json();
    if (!res.ok) return { error: respuesta.error, campo: respuesta.campo };
    setPlantas((ps) => [...(ps ?? []), respuesta]);
    return {};
  }
  const [envio, accion, plantando] = useActionState(plantar, {});

  async function regar(planta: Planta) {
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}/regar`, { method: 'POST' });
    const respuesta = await res.json();
    if (!res.ok) return setAviso(respuesta.error);
    setPlantas((ps) => (ps ?? []).map((p) => (p.id === respuesta.id ? respuesta : p)));
    setAviso(`Regaste «${planta.nombre}»`);
  }

  function sacar(planta: Planta) {
    startTransition(async () => {
      quitarDeLaVista(planta.id);
      const res = await fetch(`/puerto/invernadero/plantas/${planta.id}`, { method: 'DELETE' });
      const respuesta = await res.json();
      if (!res.ok) return setAviso(respuesta.error);
      setPlantas((ps) => (ps ?? []).filter((p) => p.id !== planta.id));
      setAviso(`Sacaste «${planta.nombre}»`);
    });
  }

  if (!plantas) return <p role="status">{aviso || 'Cargando las plantas…'}</p>;

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <p role="status">{aviso}</p>
      <ul>
        {vistas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
            <button aria-label={`Regar ${p.nombre}`} onClick={() => regar(p)}>💧</button>
            <button aria-label={`Sacar ${p.nombre}`} onClick={() => sacar(p)}>✕</button>
          </li>
        ))}
      </ul>
      <form action={accion}>
        <label htmlFor="nombre">Nombre</label>
        <input id="nombre" name="nombre" aria-invalid={envio.campo === 'nombre'} aria-describedby={envio.campo === 'nombre' ? 'error-nombre' : undefined} />
        {envio.campo === 'nombre' && <p id="error-nombre">{envio.error}</p>}
        <label htmlFor="especie">Especie</label>
        <select id="especie" name="especie">
          <option value="musgo">musgo</option>
          <option value="rosa">rosa</option>
          <option value="helecho">helecho</option>
        </select>
        <button disabled={plantando}>{plantando ? 'Plantando…' : 'Plantar'}</button>
        {envio.error && envio.campo !== 'nombre' && <p role="alert">{envio.error}</p>}
      </form>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/entrar" element={<Puerta />} />
        <Route path="/plantas" element={<Protegida><Plantas /></Protegida>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
ruta: /entrar
h2: La puerta del Invernadero
pedidos: (ninguno)
```

#### Solución
```tsx
import { startTransition, useActionState, useEffect, useOptimistic, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { useSesion } from './sesion';
import Puerta from './Puerta';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };
type Envio = { error?: string; campo?: string };

function Protegida({ children }: { children: React.ReactNode }) {
  const nombre = useSesion((s) => s.nombre);
  if (!nombre) return <Navigate to="/entrar" replace />;
  return children;
}

function Plantas() {
  const salir = useSesion((s) => s.salir);
  const [plantas, setPlantas] = useState<Planta[] | null>(null);
  const [aviso, setAviso] = useState('');
  const [vistas, quitarDeLaVista] = useOptimistic(plantas ?? [], (actuales: Planta[], id: number) => actuales.filter((p) => p.id !== id));

  useEffect(() => {
    fetch('/puerto/invernadero/plantas').then(async (res) => {
      const respuesta = await res.json();
      if (res.status === 401) return salir(respuesta.error);
      if (!res.ok) return setAviso(respuesta.error);
      setPlantas(respuesta);
    });
  }, [salir]);

  async function plantar(_antes: Envio, datos: FormData): Promise<Envio> {
    const res = await fetch('/puerto/invernadero/plantas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: datos.get('nombre'), especie: datos.get('especie') }),
    });
    const respuesta = await res.json();
    if (!res.ok) return { error: respuesta.error, campo: respuesta.campo };
    setPlantas((ps) => [...(ps ?? []), respuesta]);
    return {};
  }
  const [envio, accion, plantando] = useActionState(plantar, {});

  async function regar(planta: Planta) {
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}/regar`, { method: 'POST' });
    const respuesta = await res.json();
    if (!res.ok) return setAviso(respuesta.error);
    setPlantas((ps) => (ps ?? []).map((p) => (p.id === respuesta.id ? respuesta : p)));
    setAviso(`Regaste «${planta.nombre}»`);
  }

  function sacar(planta: Planta) {
    startTransition(async () => {
      quitarDeLaVista(planta.id);
      const res = await fetch(`/puerto/invernadero/plantas/${planta.id}`, { method: 'DELETE' });
      const respuesta = await res.json();
      if (!res.ok) return setAviso(respuesta.error);
      setPlantas((ps) => (ps ?? []).filter((p) => p.id !== planta.id));
      setAviso(`Sacaste «${planta.nombre}»`);
    });
  }

  if (!plantas) return <p role="status">{aviso || 'Cargando las plantas…'}</p>;

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <p role="status">{aviso}</p>
      <ul>
        {vistas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
            <button aria-label={`Regar ${p.nombre}`} onClick={() => regar(p)}>💧</button>
            <button aria-label={`Sacar ${p.nombre}`} onClick={() => sacar(p)}>✕</button>
          </li>
        ))}
      </ul>
      <form action={accion}>
        <label htmlFor="nombre">Nombre</label>
        <input id="nombre" name="nombre" aria-invalid={envio.campo === 'nombre'} aria-describedby={envio.campo === 'nombre' ? 'error-nombre' : undefined} />
        {envio.campo === 'nombre' && <p id="error-nombre">{envio.error}</p>}
        <label htmlFor="especie">Especie</label>
        <select id="especie" name="especie">
          <option value="musgo">musgo</option>
          <option value="rosa">rosa</option>
          <option value="helecho">helecho</option>
        </select>
        <button disabled={plantando}>{plantando ? 'Plantando…' : 'Plantar'}</button>
        {envio.error && envio.campo !== 'nombre' && <p role="alert">{envio.error}</p>}
      </form>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/entrar" element={<Puerta />} />
        <Route path="/plantas" element={<Protegida><Plantas /></Protegida>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
La puerta se cierra con un clic de cristal, y la escarcha del picaporte se derrite. Ni un pedido salió al Puerto: sin nadie adentro, la página ni se dibuja.

#### Imagen
- La puerta de el Invernadero de Cristal (un domo de vidrio en la terraza más alta de Prismalia, con plantas de vidrio que brillan cuando reciben luz, mesas de macetas y regaderas que echan luz líquida), cerrándose; flores de hielo derritiéndose en el vidrio.
- la Escarcha (un espíritu de hielo con forma de mujer alta hecha de cristales blancos, con un manto de escarcha que cubre todo lo que toca y deja flores de hielo en los vidrios), enojada, con la mano todavía estirada.
- Brizna (jardinera de unos 40 años, pelo canoso corto con una ramita de vidrio, delantal de trabajo cerrado verde oscuro, guantes de vidrio), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S03-N04-P2 · La sesión congelada

```meta
lugar: El Invernadero de Cristal
personajes: Vex, Gheco, Brizna, la Escarcha
criatura: goblin
carta: Truco 2 | la sesión venció y la app no se entera: el 401 queda como un aviso más, adentro
recompensa: xp 10, oro 10
```

#### Escena
La Escarcha congela el reloj de la sesión: la cookie vence. La app muestra *La sesión venció* en la página de plantas… y ahí se queda, adentro, sin dejar hacer nada.

#### Gheco sugiere
Con **401**, la app tiene que salir (con el aviso), y la puerta cerrada hace el resto (S03-N02):

```tsx
if (res.status === 401) return salir(respuesta.error);
```

Va **antes** del `if (!res.ok)`, que es para los demás errores.

#### Desafío
Hacé que, con la sesión vencida, la app vuelva a la puerta.

#### Pasos
1. Tocá **Ejecutar**: el aviso sale en `/plantas`.
2. En el efecto, antes de `if (!res.ok)`, agregá la línea de la sugerencia.
3. Tocá **Ejecutar**: la app termina en la puerta, con el aviso.

#### Archivos
sesion.ts
```ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// La sesión del Invernadero, guardada en localStorage (así, al volver, la app recuerda quién entró).
// salir() puede llevar un aviso: por qué hubo que salir (lo muestra la puerta).
type Sesion = {
  nombre: string | null;
  aviso: string | null;
  entrar: (nombre: string) => void;
  salir: (aviso?: string) => void;
};

export const useSesion = create<Sesion>()(
  persist(
    (set) => ({
      nombre: null,
      aviso: null,
      entrar: (nombre) => set({ nombre, aviso: null }),
      salir: (aviso) => set({ nombre: null, aviso: aviso ?? null }),
    }),
    { name: 'sesion', partialize: (s) => ({ nombre: s.nombre }) },   // el aviso no se guarda
  ),
);
```

Puerta.tsx
```tsx
import { useSesion } from './sesion';

// La puerta (la del nodo anterior, acá achicada): muestra el aviso de por qué hubo que salir, si hay
export default function Puerta() {
  const aviso = useSesion((s) => s.aviso);

  return (
    <section>
      <h2>La puerta del Invernadero</h2>
      {aviso && <p role="status">{aviso}</p>}
    </section>
  );
}
```

#### Almacenamiento
```
local sesion = {"state":{"nombre":"Brizna"},"version":0}
cookie invernadero = brizna-0000
```

#### Ruta
```
/plantas
```

#### Estado
```
ruta
[role=status]
```

#### Código inicial
```tsx
import { startTransition, useActionState, useEffect, useOptimistic, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { useSesion } from './sesion';
import Puerta from './Puerta';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };
type Envio = { error?: string; campo?: string };

function Protegida({ children }: { children: React.ReactNode }) {
  const nombre = useSesion((s) => s.nombre);
  if (!nombre) return <Navigate to="/entrar" replace />;
  return children;
}

function Plantas() {
  const salir = useSesion((s) => s.salir);
  const [plantas, setPlantas] = useState<Planta[] | null>(null);
  const [aviso, setAviso] = useState('');
  const [vistas, quitarDeLaVista] = useOptimistic(plantas ?? [], (actuales: Planta[], id: number) => actuales.filter((p) => p.id !== id));

  useEffect(() => {
    fetch('/puerto/invernadero/plantas').then(async (res) => {
      const respuesta = await res.json();
      if (!res.ok) return setAviso(respuesta.error);
      setPlantas(respuesta);
    });
  }, [salir]);

  async function plantar(_antes: Envio, datos: FormData): Promise<Envio> {
    const res = await fetch('/puerto/invernadero/plantas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: datos.get('nombre'), especie: datos.get('especie') }),
    });
    const respuesta = await res.json();
    if (!res.ok) return { error: respuesta.error, campo: respuesta.campo };
    setPlantas((ps) => [...(ps ?? []), respuesta]);
    return {};
  }
  const [envio, accion, plantando] = useActionState(plantar, {});

  async function regar(planta: Planta) {
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}/regar`, { method: 'POST' });
    const respuesta = await res.json();
    if (!res.ok) return setAviso(respuesta.error);
    setPlantas((ps) => (ps ?? []).map((p) => (p.id === respuesta.id ? respuesta : p)));
    setAviso(`Regaste «${planta.nombre}»`);
  }

  function sacar(planta: Planta) {
    startTransition(async () => {
      quitarDeLaVista(planta.id);
      const res = await fetch(`/puerto/invernadero/plantas/${planta.id}`, { method: 'DELETE' });
      const respuesta = await res.json();
      if (!res.ok) return setAviso(respuesta.error);
      setPlantas((ps) => (ps ?? []).filter((p) => p.id !== planta.id));
      setAviso(`Sacaste «${planta.nombre}»`);
    });
  }

  if (!plantas) return <p role="status">{aviso || 'Cargando las plantas…'}</p>;

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <p role="status">{aviso}</p>
      <ul>
        {vistas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
            <button aria-label={`Regar ${p.nombre}`} onClick={() => regar(p)}>💧</button>
            <button aria-label={`Sacar ${p.nombre}`} onClick={() => sacar(p)}>✕</button>
          </li>
        ))}
      </ul>
      <form action={accion}>
        <label htmlFor="nombre">Nombre</label>
        <input id="nombre" name="nombre" aria-invalid={envio.campo === 'nombre'} aria-describedby={envio.campo === 'nombre' ? 'error-nombre' : undefined} />
        {envio.campo === 'nombre' && <p id="error-nombre">{envio.error}</p>}
        <label htmlFor="especie">Especie</label>
        <select id="especie" name="especie">
          <option value="musgo">musgo</option>
          <option value="rosa">rosa</option>
          <option value="helecho">helecho</option>
        </select>
        <button disabled={plantando}>{plantando ? 'Plantando…' : 'Plantar'}</button>
        {envio.error && envio.campo !== 'nombre' && <p role="alert">{envio.error}</p>}
      </form>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/entrar" element={<Puerta />} />
        <Route path="/plantas" element={<Protegida><Plantas /></Protegida>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
ruta: /entrar
[role=status]: La sesión venció: volvé a entrar.
```

#### Solución
```tsx
import { startTransition, useActionState, useEffect, useOptimistic, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { useSesion } from './sesion';
import Puerta from './Puerta';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };
type Envio = { error?: string; campo?: string };

function Protegida({ children }: { children: React.ReactNode }) {
  const nombre = useSesion((s) => s.nombre);
  if (!nombre) return <Navigate to="/entrar" replace />;
  return children;
}

function Plantas() {
  const salir = useSesion((s) => s.salir);
  const [plantas, setPlantas] = useState<Planta[] | null>(null);
  const [aviso, setAviso] = useState('');
  const [vistas, quitarDeLaVista] = useOptimistic(plantas ?? [], (actuales: Planta[], id: number) => actuales.filter((p) => p.id !== id));

  useEffect(() => {
    fetch('/puerto/invernadero/plantas').then(async (res) => {
      const respuesta = await res.json();
      if (res.status === 401) return salir(respuesta.error);
      if (!res.ok) return setAviso(respuesta.error);
      setPlantas(respuesta);
    });
  }, [salir]);

  async function plantar(_antes: Envio, datos: FormData): Promise<Envio> {
    const res = await fetch('/puerto/invernadero/plantas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: datos.get('nombre'), especie: datos.get('especie') }),
    });
    const respuesta = await res.json();
    if (!res.ok) return { error: respuesta.error, campo: respuesta.campo };
    setPlantas((ps) => [...(ps ?? []), respuesta]);
    return {};
  }
  const [envio, accion, plantando] = useActionState(plantar, {});

  async function regar(planta: Planta) {
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}/regar`, { method: 'POST' });
    const respuesta = await res.json();
    if (!res.ok) return setAviso(respuesta.error);
    setPlantas((ps) => (ps ?? []).map((p) => (p.id === respuesta.id ? respuesta : p)));
    setAviso(`Regaste «${planta.nombre}»`);
  }

  function sacar(planta: Planta) {
    startTransition(async () => {
      quitarDeLaVista(planta.id);
      const res = await fetch(`/puerto/invernadero/plantas/${planta.id}`, { method: 'DELETE' });
      const respuesta = await res.json();
      if (!res.ok) return setAviso(respuesta.error);
      setPlantas((ps) => (ps ?? []).filter((p) => p.id !== planta.id));
      setAviso(`Sacaste «${planta.nombre}»`);
    });
  }

  if (!plantas) return <p role="status">{aviso || 'Cargando las plantas…'}</p>;

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <p role="status">{aviso}</p>
      <ul>
        {vistas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
            <button aria-label={`Regar ${p.nombre}`} onClick={() => regar(p)}>💧</button>
            <button aria-label={`Sacar ${p.nombre}`} onClick={() => sacar(p)}>✕</button>
          </li>
        ))}
      </ul>
      <form action={accion}>
        <label htmlFor="nombre">Nombre</label>
        <input id="nombre" name="nombre" aria-invalid={envio.campo === 'nombre'} aria-describedby={envio.campo === 'nombre' ? 'error-nombre' : undefined} />
        {envio.campo === 'nombre' && <p id="error-nombre">{envio.error}</p>}
        <label htmlFor="especie">Especie</label>
        <select id="especie" name="especie">
          <option value="musgo">musgo</option>
          <option value="rosa">rosa</option>
          <option value="helecho">helecho</option>
        </select>
        <button disabled={plantando}>{plantando ? 'Plantando…' : 'Plantar'}</button>
        {envio.error && envio.campo !== 'nombre' && <p role="alert">{envio.error}</p>}
      </form>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/entrar" element={<Puerta />} />
        <Route path="/plantas" element={<Protegida><Plantas /></Protegida>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
El reloj de la sesión se descongela, y la app lleva a Brizna a la puerta, con el porqué. —Vencida, pero bien avisada —dice ella, y escribe su clave.

#### Imagen
- Un reloj de arena de cristal cubierto de escarcha, que se descongela, en el Invernadero de Cristal (un domo de vidrio en la terraza más alta de Prismalia, con plantas de vidrio que brillan cuando reciben luz, mesas de macetas y regaderas que echan luz líquida).
- la Escarcha (un espíritu de hielo con forma de mujer alta hecha de cristales blancos, con un manto de escarcha que cubre todo lo que toca y deja flores de hielo en los vidrios) sopla un aliento blanco.
- Brizna (jardinera de unos 40 años, pelo canoso corto con una ramita de vidrio, delantal de trabajo cerrado verde oscuro, guantes de vidrio), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S03-N04-P3 · La siembra doble

```meta
lugar: El Invernadero de Cristal, el semillero
personajes: Vex, Gheco, Brizna, Zus, la Escarcha
carta: Truco 3 | la Escarcha le congeló el apagado al botón: dos toques, dos pedidos, y un 409
recompensa: xp 10, oro 10
```

#### Escena
La Escarcha le congela el botón *Plantar*: ya no se apaga. Zus toca dos veces, y salen dos pedidos: el segundo choca con el primero (409, *ya hay una planta que se llama así*).

#### Gheco sugiere
El tercer valor de `useActionState` (`plantando`) está, pero el botón no lo usa (S03-N02):

```tsx
<button disabled={plantando}>{plantando ? 'Plantando…' : 'Plantar'}</button>
```

#### Desafío
Apagá el botón mientras se planta.

#### Pasos
1. Tocá **Ejecutar**: dos `POST` y un error.
2. Cambiá el botón por el de la sugerencia.
3. Tocá **Ejecutar**: un solo `POST`.

#### Archivos
sesion.ts
```ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// La sesión del Invernadero, guardada en localStorage (así, al volver, la app recuerda quién entró).
// salir() puede llevar un aviso: por qué hubo que salir (lo muestra la puerta).
type Sesion = {
  nombre: string | null;
  aviso: string | null;
  entrar: (nombre: string) => void;
  salir: (aviso?: string) => void;
};

export const useSesion = create<Sesion>()(
  persist(
    (set) => ({
      nombre: null,
      aviso: null,
      entrar: (nombre) => set({ nombre, aviso: null }),
      salir: (aviso) => set({ nombre: null, aviso: aviso ?? null }),
    }),
    { name: 'sesion', partialize: (s) => ({ nombre: s.nombre }) },   // el aviso no se guarda
  ),
);
```

Puerta.tsx
```tsx
import { useSesion } from './sesion';

// La puerta (la del nodo anterior, acá achicada): muestra el aviso de por qué hubo que salir, si hay
export default function Puerta() {
  const aviso = useSesion((s) => s.aviso);

  return (
    <section>
      <h2>La puerta del Invernadero</h2>
      {aviso && <p role="status">{aviso}</p>}
    </section>
  );
}
```

#### Almacenamiento
```
local sesion = {"state":{"nombre":"Brizna"},"version":0}
cookie invernadero = brizna-3c9e
```

#### Ruta
```
/plantas
```

#### Eventos
```
esperar 500
escribir #nombre Musgo lunar
click form button
click form button
esperar 1000
```

#### Estado
```
pedidos
li #
#error-nombre
```

#### Código inicial
```tsx
import { startTransition, useActionState, useEffect, useOptimistic, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { useSesion } from './sesion';
import Puerta from './Puerta';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };
type Envio = { error?: string; campo?: string };

function Protegida({ children }: { children: React.ReactNode }) {
  const nombre = useSesion((s) => s.nombre);
  if (!nombre) return <Navigate to="/entrar" replace />;
  return children;
}

function Plantas() {
  const salir = useSesion((s) => s.salir);
  const [plantas, setPlantas] = useState<Planta[] | null>(null);
  const [aviso, setAviso] = useState('');
  const [vistas, quitarDeLaVista] = useOptimistic(plantas ?? [], (actuales: Planta[], id: number) => actuales.filter((p) => p.id !== id));

  useEffect(() => {
    fetch('/puerto/invernadero/plantas').then(async (res) => {
      const respuesta = await res.json();
      if (res.status === 401) return salir(respuesta.error);
      if (!res.ok) return setAviso(respuesta.error);
      setPlantas(respuesta);
    });
  }, [salir]);

  async function plantar(_antes: Envio, datos: FormData): Promise<Envio> {
    const res = await fetch('/puerto/invernadero/plantas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: datos.get('nombre'), especie: datos.get('especie') }),
    });
    const respuesta = await res.json();
    if (!res.ok) return { error: respuesta.error, campo: respuesta.campo };
    setPlantas((ps) => [...(ps ?? []), respuesta]);
    return {};
  }
  const [envio, accion, plantando] = useActionState(plantar, {});

  async function regar(planta: Planta) {
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}/regar`, { method: 'POST' });
    const respuesta = await res.json();
    if (!res.ok) return setAviso(respuesta.error);
    setPlantas((ps) => (ps ?? []).map((p) => (p.id === respuesta.id ? respuesta : p)));
    setAviso(`Regaste «${planta.nombre}»`);
  }

  function sacar(planta: Planta) {
    startTransition(async () => {
      quitarDeLaVista(planta.id);
      const res = await fetch(`/puerto/invernadero/plantas/${planta.id}`, { method: 'DELETE' });
      const respuesta = await res.json();
      if (!res.ok) return setAviso(respuesta.error);
      setPlantas((ps) => (ps ?? []).filter((p) => p.id !== planta.id));
      setAviso(`Sacaste «${planta.nombre}»`);
    });
  }

  if (!plantas) return <p role="status">{aviso || 'Cargando las plantas…'}</p>;

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <p role="status">{aviso}</p>
      <ul>
        {vistas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
            <button aria-label={`Regar ${p.nombre}`} onClick={() => regar(p)}>💧</button>
            <button aria-label={`Sacar ${p.nombre}`} onClick={() => sacar(p)}>✕</button>
          </li>
        ))}
      </ul>
      <form action={accion}>
        <label htmlFor="nombre">Nombre</label>
        <input id="nombre" name="nombre" aria-invalid={envio.campo === 'nombre'} aria-describedby={envio.campo === 'nombre' ? 'error-nombre' : undefined} />
        {envio.campo === 'nombre' && <p id="error-nombre">{envio.error}</p>}
        <label htmlFor="especie">Especie</label>
        <select id="especie" name="especie">
          <option value="musgo">musgo</option>
          <option value="rosa">rosa</option>
          <option value="helecho">helecho</option>
        </select>
        <button>Plantar</button>
        {envio.error && envio.campo !== 'nombre' && <p role="alert">{envio.error}</p>}
      </form>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/entrar" element={<Puerta />} />
        <Route path="/plantas" element={<Protegida><Plantas /></Protegida>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
pedidos: GET /puerto/invernadero/plantas → 200
pedidos: POST /puerto/invernadero/plantas → 201
li #: 5
#error-nombre: (no hay)
```

#### Solución
```tsx
import { startTransition, useActionState, useEffect, useOptimistic, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { useSesion } from './sesion';
import Puerta from './Puerta';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };
type Envio = { error?: string; campo?: string };

function Protegida({ children }: { children: React.ReactNode }) {
  const nombre = useSesion((s) => s.nombre);
  if (!nombre) return <Navigate to="/entrar" replace />;
  return children;
}

function Plantas() {
  const salir = useSesion((s) => s.salir);
  const [plantas, setPlantas] = useState<Planta[] | null>(null);
  const [aviso, setAviso] = useState('');
  const [vistas, quitarDeLaVista] = useOptimistic(plantas ?? [], (actuales: Planta[], id: number) => actuales.filter((p) => p.id !== id));

  useEffect(() => {
    fetch('/puerto/invernadero/plantas').then(async (res) => {
      const respuesta = await res.json();
      if (res.status === 401) return salir(respuesta.error);
      if (!res.ok) return setAviso(respuesta.error);
      setPlantas(respuesta);
    });
  }, [salir]);

  async function plantar(_antes: Envio, datos: FormData): Promise<Envio> {
    const res = await fetch('/puerto/invernadero/plantas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: datos.get('nombre'), especie: datos.get('especie') }),
    });
    const respuesta = await res.json();
    if (!res.ok) return { error: respuesta.error, campo: respuesta.campo };
    setPlantas((ps) => [...(ps ?? []), respuesta]);
    return {};
  }
  const [envio, accion, plantando] = useActionState(plantar, {});

  async function regar(planta: Planta) {
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}/regar`, { method: 'POST' });
    const respuesta = await res.json();
    if (!res.ok) return setAviso(respuesta.error);
    setPlantas((ps) => (ps ?? []).map((p) => (p.id === respuesta.id ? respuesta : p)));
    setAviso(`Regaste «${planta.nombre}»`);
  }

  function sacar(planta: Planta) {
    startTransition(async () => {
      quitarDeLaVista(planta.id);
      const res = await fetch(`/puerto/invernadero/plantas/${planta.id}`, { method: 'DELETE' });
      const respuesta = await res.json();
      if (!res.ok) return setAviso(respuesta.error);
      setPlantas((ps) => (ps ?? []).filter((p) => p.id !== planta.id));
      setAviso(`Sacaste «${planta.nombre}»`);
    });
  }

  if (!plantas) return <p role="status">{aviso || 'Cargando las plantas…'}</p>;

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <p role="status">{aviso}</p>
      <ul>
        {vistas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
            <button aria-label={`Regar ${p.nombre}`} onClick={() => regar(p)}>💧</button>
            <button aria-label={`Sacar ${p.nombre}`} onClick={() => sacar(p)}>✕</button>
          </li>
        ))}
      </ul>
      <form action={accion}>
        <label htmlFor="nombre">Nombre</label>
        <input id="nombre" name="nombre" aria-invalid={envio.campo === 'nombre'} aria-describedby={envio.campo === 'nombre' ? 'error-nombre' : undefined} />
        {envio.campo === 'nombre' && <p id="error-nombre">{envio.error}</p>}
        <label htmlFor="especie">Especie</label>
        <select id="especie" name="especie">
          <option value="musgo">musgo</option>
          <option value="rosa">rosa</option>
          <option value="helecho">helecho</option>
        </select>
        <button disabled={plantando}>{plantando ? 'Plantando…' : 'Plantar'}</button>
        {envio.error && envio.campo !== 'nombre' && <p role="alert">{envio.error}</p>}
      </form>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/entrar" element={<Puerta />} />
        <Route path="/plantas" element={<Protegida><Plantas /></Protegida>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
Zus toca dos veces; la segunda, el botón dice *Plantando…* y no se mueve. Un solo *Musgo lunar*. El hielo del botón se quiebra en pedacitos.

#### Imagen
- El semillero de el Invernadero de Cristal (un domo de vidrio en la terraza más alta de Prismalia, con plantas de vidrio que brillan cuando reciben luz, mesas de macetas y regaderas que echan luz líquida); un botón de luz con una capa de hielo que se quiebra.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) con dos brazos de latón sobre el botón.
- la Escarcha (un espíritu de hielo con forma de mujer alta hecha de cristales blancos, con un manto de escarcha que cubre todo lo que toca y deja flores de hielo en los vidrios) retrocede.
- Brizna (jardinera de unos 40 años, pelo canoso corto con una ramita de vidrio, delantal de trabajo cerrado verde oscuro, guantes de vidrio), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S03-N04-P4 · La regada pisada

```meta
lugar: El Invernadero de Cristal, las mesas
personajes: Vex, Gheco, Brizna, Zus, la Escarcha
criatura: ogre
carta: Truco 4 | la Escarcha cambió la función por la lista del momento: dos regadas seguidas, y una pisa a la otra
recompensa: xp 15, monedas 5
```

#### Escena
Brizna riega el cactus y Zus el helecho, a la vez. La Escarcha pasa entre los dos… y el cactus vuelve a 15.

#### Gheco sugiere
Las dos respuestas llegan **después**; con `plantas`, cada una parte de la lista vieja y pisa a la otra. Con una función, cada una parte de la última (S03-N03):

```tsx
setPlantas((ps) => (ps ?? []).map((p) => (p.id === respuesta.id ? respuesta : p)));
```

#### Desafío
Hacé que las dos regadas queden.

#### Pasos
1. Tocá **Ejecutar**: el cactus queda en 15.
2. En `regar`, cambiá `setPlantas((plantas ?? []).map(…))` por la versión con función.
3. Tocá **Ejecutar**.

#### Archivos
sesion.ts
```ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// La sesión del Invernadero, guardada en localStorage (así, al volver, la app recuerda quién entró).
// salir() puede llevar un aviso: por qué hubo que salir (lo muestra la puerta).
type Sesion = {
  nombre: string | null;
  aviso: string | null;
  entrar: (nombre: string) => void;
  salir: (aviso?: string) => void;
};

export const useSesion = create<Sesion>()(
  persist(
    (set) => ({
      nombre: null,
      aviso: null,
      entrar: (nombre) => set({ nombre, aviso: null }),
      salir: (aviso) => set({ nombre: null, aviso: aviso ?? null }),
    }),
    { name: 'sesion', partialize: (s) => ({ nombre: s.nombre }) },   // el aviso no se guarda
  ),
);
```

Puerta.tsx
```tsx
import { useSesion } from './sesion';

// La puerta (la del nodo anterior, acá achicada): muestra el aviso de por qué hubo que salir, si hay
export default function Puerta() {
  const aviso = useSesion((s) => s.aviso);

  return (
    <section>
      <h2>La puerta del Invernadero</h2>
      {aviso && <p role="status">{aviso}</p>}
    </section>
  );
}
```

#### Almacenamiento
```
local sesion = {"state":{"nombre":"Brizna"},"version":0}
cookie invernadero = brizna-3c9e
```

#### Ruta
```
/plantas
```

#### Eventos
```
esperar 500
click [aria-label="Regar Cactus de cuarzo"]
click [aria-label="Regar Helecho de prisma"]
esperar 1000
```

#### Estado
```
li:first-child meter @value
li:last-child meter @value
```

#### Código inicial
```tsx
import { startTransition, useActionState, useEffect, useOptimistic, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { useSesion } from './sesion';
import Puerta from './Puerta';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };
type Envio = { error?: string; campo?: string };

function Protegida({ children }: { children: React.ReactNode }) {
  const nombre = useSesion((s) => s.nombre);
  if (!nombre) return <Navigate to="/entrar" replace />;
  return children;
}

function Plantas() {
  const salir = useSesion((s) => s.salir);
  const [plantas, setPlantas] = useState<Planta[] | null>(null);
  const [aviso, setAviso] = useState('');
  const [vistas, quitarDeLaVista] = useOptimistic(plantas ?? [], (actuales: Planta[], id: number) => actuales.filter((p) => p.id !== id));

  useEffect(() => {
    fetch('/puerto/invernadero/plantas').then(async (res) => {
      const respuesta = await res.json();
      if (res.status === 401) return salir(respuesta.error);
      if (!res.ok) return setAviso(respuesta.error);
      setPlantas(respuesta);
    });
  }, [salir]);

  async function plantar(_antes: Envio, datos: FormData): Promise<Envio> {
    const res = await fetch('/puerto/invernadero/plantas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: datos.get('nombre'), especie: datos.get('especie') }),
    });
    const respuesta = await res.json();
    if (!res.ok) return { error: respuesta.error, campo: respuesta.campo };
    setPlantas((ps) => [...(ps ?? []), respuesta]);
    return {};
  }
  const [envio, accion, plantando] = useActionState(plantar, {});

  async function regar(planta: Planta) {
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}/regar`, { method: 'POST' });
    const respuesta = await res.json();
    if (!res.ok) return setAviso(respuesta.error);
    setPlantas((plantas ?? []).map((p) => (p.id === respuesta.id ? respuesta : p)));
    setAviso(`Regaste «${planta.nombre}»`);
  }

  function sacar(planta: Planta) {
    startTransition(async () => {
      quitarDeLaVista(planta.id);
      const res = await fetch(`/puerto/invernadero/plantas/${planta.id}`, { method: 'DELETE' });
      const respuesta = await res.json();
      if (!res.ok) return setAviso(respuesta.error);
      setPlantas((ps) => (ps ?? []).filter((p) => p.id !== planta.id));
      setAviso(`Sacaste «${planta.nombre}»`);
    });
  }

  if (!plantas) return <p role="status">{aviso || 'Cargando las plantas…'}</p>;

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <p role="status">{aviso}</p>
      <ul>
        {vistas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
            <button aria-label={`Regar ${p.nombre}`} onClick={() => regar(p)}>💧</button>
            <button aria-label={`Sacar ${p.nombre}`} onClick={() => sacar(p)}>✕</button>
          </li>
        ))}
      </ul>
      <form action={accion}>
        <label htmlFor="nombre">Nombre</label>
        <input id="nombre" name="nombre" aria-invalid={envio.campo === 'nombre'} aria-describedby={envio.campo === 'nombre' ? 'error-nombre' : undefined} />
        {envio.campo === 'nombre' && <p id="error-nombre">{envio.error}</p>}
        <label htmlFor="especie">Especie</label>
        <select id="especie" name="especie">
          <option value="musgo">musgo</option>
          <option value="rosa">rosa</option>
          <option value="helecho">helecho</option>
        </select>
        <button disabled={plantando}>{plantando ? 'Plantando…' : 'Plantar'}</button>
        {envio.error && envio.campo !== 'nombre' && <p role="alert">{envio.error}</p>}
      </form>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/entrar" element={<Puerta />} />
        <Route path="/plantas" element={<Protegida><Plantas /></Protegida>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
li:first-child meter @value: 85
li:last-child meter @value: 40
```

#### Solución
```tsx
import { startTransition, useActionState, useEffect, useOptimistic, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { useSesion } from './sesion';
import Puerta from './Puerta';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };
type Envio = { error?: string; campo?: string };

function Protegida({ children }: { children: React.ReactNode }) {
  const nombre = useSesion((s) => s.nombre);
  if (!nombre) return <Navigate to="/entrar" replace />;
  return children;
}

function Plantas() {
  const salir = useSesion((s) => s.salir);
  const [plantas, setPlantas] = useState<Planta[] | null>(null);
  const [aviso, setAviso] = useState('');
  const [vistas, quitarDeLaVista] = useOptimistic(plantas ?? [], (actuales: Planta[], id: number) => actuales.filter((p) => p.id !== id));

  useEffect(() => {
    fetch('/puerto/invernadero/plantas').then(async (res) => {
      const respuesta = await res.json();
      if (res.status === 401) return salir(respuesta.error);
      if (!res.ok) return setAviso(respuesta.error);
      setPlantas(respuesta);
    });
  }, [salir]);

  async function plantar(_antes: Envio, datos: FormData): Promise<Envio> {
    const res = await fetch('/puerto/invernadero/plantas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: datos.get('nombre'), especie: datos.get('especie') }),
    });
    const respuesta = await res.json();
    if (!res.ok) return { error: respuesta.error, campo: respuesta.campo };
    setPlantas((ps) => [...(ps ?? []), respuesta]);
    return {};
  }
  const [envio, accion, plantando] = useActionState(plantar, {});

  async function regar(planta: Planta) {
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}/regar`, { method: 'POST' });
    const respuesta = await res.json();
    if (!res.ok) return setAviso(respuesta.error);
    setPlantas((ps) => (ps ?? []).map((p) => (p.id === respuesta.id ? respuesta : p)));
    setAviso(`Regaste «${planta.nombre}»`);
  }

  function sacar(planta: Planta) {
    startTransition(async () => {
      quitarDeLaVista(planta.id);
      const res = await fetch(`/puerto/invernadero/plantas/${planta.id}`, { method: 'DELETE' });
      const respuesta = await res.json();
      if (!res.ok) return setAviso(respuesta.error);
      setPlantas((ps) => (ps ?? []).filter((p) => p.id !== planta.id));
      setAviso(`Sacaste «${planta.nombre}»`);
    });
  }

  if (!plantas) return <p role="status">{aviso || 'Cargando las plantas…'}</p>;

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <p role="status">{aviso}</p>
      <ul>
        {vistas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
            <button aria-label={`Regar ${p.nombre}`} onClick={() => regar(p)}>💧</button>
            <button aria-label={`Sacar ${p.nombre}`} onClick={() => sacar(p)}>✕</button>
          </li>
        ))}
      </ul>
      <form action={accion}>
        <label htmlFor="nombre">Nombre</label>
        <input id="nombre" name="nombre" aria-invalid={envio.campo === 'nombre'} aria-describedby={envio.campo === 'nombre' ? 'error-nombre' : undefined} />
        {envio.campo === 'nombre' && <p id="error-nombre">{envio.error}</p>}
        <label htmlFor="especie">Especie</label>
        <select id="especie" name="especie">
          <option value="musgo">musgo</option>
          <option value="rosa">rosa</option>
          <option value="helecho">helecho</option>
        </select>
        <button disabled={plantando}>{plantando ? 'Plantando…' : 'Plantar'}</button>
        {envio.error && envio.campo !== 'nombre' && <p role="alert">{envio.error}</p>}
      </form>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/entrar" element={<Puerta />} />
        <Route path="/plantas" element={<Protegida><Plantas /></Protegida>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
Los dos chorros de luz llegan, y ninguno borra al otro. La Escarcha, que se alimenta del trabajo perdido, se encoge un poco.

#### Imagen
- el Invernadero de Cristal (un domo de vidrio en la terraza más alta de Prismalia, con plantas de vidrio que brillan cuando reciben luz, mesas de macetas y regaderas que echan luz líquida); dos chorros de luz que se cruzan sin chocar; entre ellos, un ogro de hielo que se derrite.
- la Escarcha (un espíritu de hielo con forma de mujer alta hecha de cristales blancos, con un manto de escarcha que cubre todo lo que toca y deja flores de hielo en los vidrios), más chica.
- Brizna (jardinera de unos 40 años, pelo canoso corto con una ramita de vidrio, delantal de trabajo cerrado verde oscuro, guantes de vidrio), Zus (dron redondo de vidrio y latón, un ojo ámbar), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S03-N04-P5 · La orquídea que se esfuma

```meta
lugar: El Invernadero de Cristal, la orquídea
personajes: Vex, Gheco, Brizna, la Escarcha
criatura: dragon
carta: Truco 5 | la Escarcha sacó la planta de la lista de verdad antes de preguntar · si el Puerto dice que no, la orquídea se pierde · quitarDeLaVista
recompensa: xp 50, oro 50, monedas 1
item: Agua de Escarcha
```

#### Escena
El último truco: la Escarcha va por la **orquídea de neón**, que está floreciendo. Toca su ✕: el Puerto dice que no se puede… pero la orquídea **desaparece** de la app. La Escarcha se ríe, con un sonido de vidrio que se raja.

#### Gheco sugiere
`sacar` saca la planta de la lista **de verdad** (`setPlantas`) antes de preguntar. La vista optimista está declarada (`vistas` y `quitarDeLaVista`), pero no se usa para sacar (S03-N03):

```tsx
quitarDeLaVista(planta.id);   // en lugar del setPlantas del principio
…
if (!res.ok) return setAviso(respuesta.error);
setPlantas((ps) => (ps ?? []).filter((p) => p.id !== planta.id));   // solo si salió bien
```

#### Desafío
Hacé que la orquídea vuelva si el Puerto dice que no.

#### Pasos
1. Tocá **Ejecutar**: quedan tres plantas.
2. En `sacar`, cambiá el primer `setPlantas(…)` por `quitarDeLaVista(planta.id);`.
3. Después del `if (!res.ok)`, agregá el `setPlantas` con el filtro.
4. Tocá **Ejecutar**: la orquídea sigue, con el aviso.

#### Archivos
sesion.ts
```ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// La sesión del Invernadero, guardada en localStorage (así, al volver, la app recuerda quién entró).
// salir() puede llevar un aviso: por qué hubo que salir (lo muestra la puerta).
type Sesion = {
  nombre: string | null;
  aviso: string | null;
  entrar: (nombre: string) => void;
  salir: (aviso?: string) => void;
};

export const useSesion = create<Sesion>()(
  persist(
    (set) => ({
      nombre: null,
      aviso: null,
      entrar: (nombre) => set({ nombre, aviso: null }),
      salir: (aviso) => set({ nombre: null, aviso: aviso ?? null }),
    }),
    { name: 'sesion', partialize: (s) => ({ nombre: s.nombre }) },   // el aviso no se guarda
  ),
);
```

Puerta.tsx
```tsx
import { useSesion } from './sesion';

// La puerta (la del nodo anterior, acá achicada): muestra el aviso de por qué hubo que salir, si hay
export default function Puerta() {
  const aviso = useSesion((s) => s.aviso);

  return (
    <section>
      <h2>La puerta del Invernadero</h2>
      {aviso && <p role="status">{aviso}</p>}
    </section>
  );
}
```

#### Almacenamiento
```
local sesion = {"state":{"nombre":"Brizna"},"version":0}
cookie invernadero = brizna-3c9e
```

#### Ruta
```
/plantas
```

#### Eventos
```
esperar 500
click [aria-label="Sacar Orquídea de neón"]
esperar 500
```

#### Estado
```
li #
[role=status]
```

#### Código inicial
```tsx
import { startTransition, useActionState, useEffect, useOptimistic, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { useSesion } from './sesion';
import Puerta from './Puerta';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };
type Envio = { error?: string; campo?: string };

function Protegida({ children }: { children: React.ReactNode }) {
  const nombre = useSesion((s) => s.nombre);
  if (!nombre) return <Navigate to="/entrar" replace />;
  return children;
}

function Plantas() {
  const salir = useSesion((s) => s.salir);
  const [plantas, setPlantas] = useState<Planta[] | null>(null);
  const [aviso, setAviso] = useState('');
  const [vistas, quitarDeLaVista] = useOptimistic(plantas ?? [], (actuales: Planta[], id: number) => actuales.filter((p) => p.id !== id));

  useEffect(() => {
    fetch('/puerto/invernadero/plantas').then(async (res) => {
      const respuesta = await res.json();
      if (res.status === 401) return salir(respuesta.error);
      if (!res.ok) return setAviso(respuesta.error);
      setPlantas(respuesta);
    });
  }, [salir]);

  async function plantar(_antes: Envio, datos: FormData): Promise<Envio> {
    const res = await fetch('/puerto/invernadero/plantas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: datos.get('nombre'), especie: datos.get('especie') }),
    });
    const respuesta = await res.json();
    if (!res.ok) return { error: respuesta.error, campo: respuesta.campo };
    setPlantas((ps) => [...(ps ?? []), respuesta]);
    return {};
  }
  const [envio, accion, plantando] = useActionState(plantar, {});

  async function regar(planta: Planta) {
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}/regar`, { method: 'POST' });
    const respuesta = await res.json();
    if (!res.ok) return setAviso(respuesta.error);
    setPlantas((ps) => (ps ?? []).map((p) => (p.id === respuesta.id ? respuesta : p)));
    setAviso(`Regaste «${planta.nombre}»`);
  }

  function sacar(planta: Planta) {
    startTransition(async () => {
      setPlantas((ps) => (ps ?? []).filter((p) => p.id !== planta.id));
      const res = await fetch(`/puerto/invernadero/plantas/${planta.id}`, { method: 'DELETE' });
      const respuesta = await res.json();
      if (!res.ok) return setAviso(respuesta.error);
      setAviso(`Sacaste «${planta.nombre}»`);
    });
  }

  if (!plantas) return <p role="status">{aviso || 'Cargando las plantas…'}</p>;

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <p role="status">{aviso}</p>
      <ul>
        {vistas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
            <button aria-label={`Regar ${p.nombre}`} onClick={() => regar(p)}>💧</button>
            <button aria-label={`Sacar ${p.nombre}`} onClick={() => sacar(p)}>✕</button>
          </li>
        ))}
      </ul>
      <form action={accion}>
        <label htmlFor="nombre">Nombre</label>
        <input id="nombre" name="nombre" aria-invalid={envio.campo === 'nombre'} aria-describedby={envio.campo === 'nombre' ? 'error-nombre' : undefined} />
        {envio.campo === 'nombre' && <p id="error-nombre">{envio.error}</p>}
        <label htmlFor="especie">Especie</label>
        <select id="especie" name="especie">
          <option value="musgo">musgo</option>
          <option value="rosa">rosa</option>
          <option value="helecho">helecho</option>
        </select>
        <button disabled={plantando}>{plantando ? 'Plantando…' : 'Plantar'}</button>
        {envio.error && envio.campo !== 'nombre' && <p role="alert">{envio.error}</p>}
      </form>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/entrar" element={<Puerta />} />
        <Route path="/plantas" element={<Protegida><Plantas /></Protegida>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
li #: 4
[role=status]: «Orquídea de neón» está floreciendo: no se puede sacar ahora.
```

#### Solución
```tsx
import { startTransition, useActionState, useEffect, useOptimistic, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { useSesion } from './sesion';
import Puerta from './Puerta';

type Planta = { id: number; nombre: string; especie: string; luz: number; floreciendo: boolean };
type Envio = { error?: string; campo?: string };

function Protegida({ children }: { children: React.ReactNode }) {
  const nombre = useSesion((s) => s.nombre);
  if (!nombre) return <Navigate to="/entrar" replace />;
  return children;
}

function Plantas() {
  const salir = useSesion((s) => s.salir);
  const [plantas, setPlantas] = useState<Planta[] | null>(null);
  const [aviso, setAviso] = useState('');
  const [vistas, quitarDeLaVista] = useOptimistic(plantas ?? [], (actuales: Planta[], id: number) => actuales.filter((p) => p.id !== id));

  useEffect(() => {
    fetch('/puerto/invernadero/plantas').then(async (res) => {
      const respuesta = await res.json();
      if (res.status === 401) return salir(respuesta.error);
      if (!res.ok) return setAviso(respuesta.error);
      setPlantas(respuesta);
    });
  }, [salir]);

  async function plantar(_antes: Envio, datos: FormData): Promise<Envio> {
    const res = await fetch('/puerto/invernadero/plantas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: datos.get('nombre'), especie: datos.get('especie') }),
    });
    const respuesta = await res.json();
    if (!res.ok) return { error: respuesta.error, campo: respuesta.campo };
    setPlantas((ps) => [...(ps ?? []), respuesta]);
    return {};
  }
  const [envio, accion, plantando] = useActionState(plantar, {});

  async function regar(planta: Planta) {
    const res = await fetch(`/puerto/invernadero/plantas/${planta.id}/regar`, { method: 'POST' });
    const respuesta = await res.json();
    if (!res.ok) return setAviso(respuesta.error);
    setPlantas((ps) => (ps ?? []).map((p) => (p.id === respuesta.id ? respuesta : p)));
    setAviso(`Regaste «${planta.nombre}»`);
  }

  function sacar(planta: Planta) {
    startTransition(async () => {
      quitarDeLaVista(planta.id);
      const res = await fetch(`/puerto/invernadero/plantas/${planta.id}`, { method: 'DELETE' });
      const respuesta = await res.json();
      if (!res.ok) return setAviso(respuesta.error);
      setPlantas((ps) => (ps ?? []).filter((p) => p.id !== planta.id));
      setAviso(`Sacaste «${planta.nombre}»`);
    });
  }

  if (!plantas) return <p role="status">{aviso || 'Cargando las plantas…'}</p>;

  return (
    <section>
      <h2>Las plantas de Brizna</h2>
      <p role="status">{aviso}</p>
      <ul>
        {vistas.map((p) => (
          <li key={p.id}>
            {p.nombre} <meter min={0} max={100} value={p.luz} aria-label={`Luz de ${p.nombre}`} />
            <button aria-label={`Regar ${p.nombre}`} onClick={() => regar(p)}>💧</button>
            <button aria-label={`Sacar ${p.nombre}`} onClick={() => sacar(p)}>✕</button>
          </li>
        ))}
      </ul>
      <form action={accion}>
        <label htmlFor="nombre">Nombre</label>
        <input id="nombre" name="nombre" aria-invalid={envio.campo === 'nombre'} aria-describedby={envio.campo === 'nombre' ? 'error-nombre' : undefined} />
        {envio.campo === 'nombre' && <p id="error-nombre">{envio.error}</p>}
        <label htmlFor="especie">Especie</label>
        <select id="especie" name="especie">
          <option value="musgo">musgo</option>
          <option value="rosa">rosa</option>
          <option value="helecho">helecho</option>
        </select>
        <button disabled={plantando}>{plantando ? 'Plantando…' : 'Plantar'}</button>
        {envio.error && envio.campo !== 'nombre' && <p role="alert">{envio.error}</p>}
      </form>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/entrar" element={<Puerta />} />
        <Route path="/plantas" element={<Protegida><Plantas /></Protegida>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
La orquídea se apaga un instante y **vuelve**, más brillante que nunca. La luz de sus pétalos llena el domo, y la Escarcha, que no soporta el calor de una flor abierta, se derrite en un charco que Brizna junta con la regadera. —Agua de escarcha —dice—: la mejor para los helechos.

Brizna se saca un guante de vidrio y se lo da a Vex. —Para que vuelvas cuando quieras. La puerta te conoce.

#### Imagen
- el Invernadero de Cristal (un domo de vidrio en la terraza más alta de Prismalia, con plantas de vidrio que brillan cuando reciben luz, mesas de macetas y regaderas que echan luz líquida) lleno de luz: la orquídea de neón florecida en el centro; en el piso, un charco de escarcha derretida.
- Brizna (jardinera de unos 40 años, pelo canoso corto con una ramita de vidrio, delantal de trabajo cerrado verde oscuro, guantes de vidrio) junta el agua con una regadera y le da un guante de vidrio a Vex.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian), Gheco y Zus.
