# RAMA R05 · Las Antenas del Borde: Prismalia habla con el mundo

```meta
tipo: tronco
posicion: 5
```

## R05-N01 · Pedir datos desde una pieza

```meta
tipo: tema
padre: R04-N08
precio: 10
criatura: orc
temas: react.datos
usa: react.efectos, react.estado, js.fetch
```

### Crónica

Con el Núcleo latiendo en el pecho, Vex sube por primera vez hasta el **Borde** de Prismalia: el anillo más alto de la ciudad, donde las torres se acaban y empieza el cielo. Ahí arriba hay un bosque de **antenas** de neón, que se inclinan solas buscando señal.

Entre las antenas trabaja **Onda**, la antenista: una chica de unos dieciséis años, con auriculares enormes y una campera técnica cerrada, que gira perillas sin parar. —¿Sos la androide del Vidriero? —pregunta, sin sacarse un auricular—. Acá le hablamos al **resto del mundo**. Por esta antena llegan los mensajes del **Puerto de Elefa**, allá abajo, junto al mar. Pero las respuestas tardan, a veces no llegan, y a veces llegan **tarde y desordenadas**. Un cartel que le pide algo al Puerto tiene que estar listo para todo eso.

### Objetivos

- Pedir datos al Puerto **desde una pieza**, con un efecto.
- Mostrar los tres momentos de un pedido: **cargando**, **error** y **listo**.
- Saber que `fetch` **no** falla con un error del servidor (500, 404): hay que mirar `res.ok`.
- Entender la **carrera** de pedidos (una respuesta vieja que llega tarde y pisa a la nueva) y evitarla en la limpieza del efecto.
- Cortar un pedido que ya no hace falta con `AbortController`.

### Antes de empezar

- R03-N01 y R03-N02 (efectos y su limpieza).
- R04-N04: pedir datos desde una **acción del Núcleo**. Acá se ve la otra forma: cuando el dato lo usa **una sola pieza**, el pedido puede vivir en ella.
- `fetch`, `res.ok`, `res.json()`, `async`/`await` y `try`/`catch` se explican en la Feria (JavaScript), R04-N02 a R04-N04, y con tipos en el Mirador (TypeScript), R04-N03. Acá solo se ve dónde va cada cosa con React. En la caja, `fetch('/puerto/…')` le habla al **Puerto de Elefa** simulado, con sus demoras.

### Explicación

#### El pedido va en un efecto
Pedir datos es hablar con **lo de afuera**: va en un efecto. Como `useEffect` no acepta una función `async`, adentro se arma una y se la llama:

```tsx
type Heroe = { nombre: string; region: string; nivel: number };

const [heroes, setHeroes] = useState<Heroe[]>([]);

useEffect(() => {
  async function pedir() {
    const res = await fetch('/puerto/heroes');
    const datos: Heroe[] = await res.json();
    setHeroes(datos);
  }
  pedir();
}, []);
```

- Con `[]`, pide **una vez**, al aparecer la pieza.
- Primero se dibuja la lista **vacía**; cuando llega la respuesta, `setHeroes` la vuelve a dibujar con los datos.

#### Los tres momentos: cargando, error y listo
Un pedido tarda. Mientras tanto, la pieza tiene que decir algo:

```tsx
const [cargando, setCargando] = useState(true);
const [error, setError] = useState('');

useEffect(() => {
  async function pedir() {
    try {
      const res = await fetch('/puerto/heroes');
      const datos = await res.json();
      if (!res.ok) throw new Error(datos.error);
      setHeroes(datos);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Algo falló.');
    } finally {
      setCargando(false);
    }
  }
  pedir();
}, []);

if (cargando) return <p>Cargando…</p>;
if (error) return <p className="error">{error}</p>;
return <ul>{heroes.map((h) => <li key={h.nombre}>{h.nombre}</li>)}</ul>;
```

- `finally` corre **siempre**, haya salido bien o mal: ahí se apaga el «cargando».
- **`fetch` no falla con un 500 ni con un 404.** Llega una respuesta con `res.ok` en `false` y el error adentro. Si no lo mirás, tratás el mensaje de error como si fueran los datos.

#### La carrera: la respuesta vieja que llega tarde
Si el pedido depende de un dato (`[torre]`) y el dato cambia antes de que llegue la respuesta, hay **dos pedidos en el aire**. Si el primero tarda más, llega **último** y pisa al bueno.

La solución está en la **limpieza** del efecto, que React corre antes de volver a correrlo:

```tsx
useEffect(() => {
  let vigente = true;
  async function pedir() {
    const res = await fetch(`/puerto/${torre}`);
    const datos = await res.json();
    if (vigente) setMensaje(datos.mensaje);   // solo si sigue siendo el pedido de ahora
  }
  pedir();
  return () => { vigente = false; };          // el pedido viejo deja de valer
}, [torre]);
```

#### Cortar el pedido: `AbortController`
La bandera ignora la respuesta vieja, pero el pedido sigue viajando. Un `AbortController` lo **corta**:

```tsx
useEffect(() => {
  const control = new AbortController();
  async function pedir() {
    try {
      const res = await fetch(`/puerto/${torre}`, { signal: control.signal });
      const datos = await res.json();
      setMensaje(datos.mensaje);
    } catch (e) {
      if (control.signal.aborted) return;     // lo cortamos nosotros: no es un error
      setError(e instanceof Error ? e.message : 'Algo falló.');
    }
  }
  pedir();
  return () => control.abort();
}, [torre]);
```

Cuando se corta, `fetch` falla con un `AbortError`: no es un error de verdad, así que se ignora.

#### ¿En la pieza o en el Núcleo?
| El dato… | Va… |
|---|---|
| lo usa una sola pieza (el detalle de un puesto) | en la pieza, con un efecto |
| lo usan muchas piezas lejanas (los héroes de toda la ciudad) | en una acción del Núcleo (R04-N04) |

En apps grandes se usan bibliotecas que hacen todo esto solas (TanStack Query, por ejemplo), pero por dentro hacen lo mismo que vas a escribir acá.

### Código de ejemplo

```tsx
import { useEffect, useState } from 'react';

type Puesto = { id: number; nombre: string; precio: number };

export default function App() {
  const [id, setId] = useState(1);
  const [puesto, setPuesto] = useState<Puesto | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const control = new AbortController();
    async function pedir() {
      setCargando(true);
      setError('');
      try {
        const res = await fetch(`/puerto/puestos/${id}`, { signal: control.signal });
        const datos = await res.json();
        if (!res.ok) throw new Error(datos.error);
        setPuesto(datos);
      } catch (e) {
        if (control.signal.aborted) return;
        setError(e instanceof Error ? e.message : 'Algo falló.');
      } finally {
        if (!control.signal.aborted) setCargando(false);
      }
    }
    pedir();
    return () => control.abort();
  }, [id]);

  return (
    <main>
      {[1, 2, 3, 9].map((n) => <button key={n} onClick={() => setId(n)}>Puesto {n}</button>)}
      {cargando && <p>Cargando…</p>}
      {error && <p className="error">{error}</p>}
      {!cargando && !error && puesto && <p>{puesto.nombre}: {puesto.precio} fichas</p>}
    </main>
  );
}
```

Tocá **Ejecutar** y los botones: el 9 no existe y el Puerto contesta con un 404. En el tablero, «Pedidos» muestra cada pedido y los que se cortaron.

### ¿Para qué sirve?

Casi todas las pantallas de una app real esperan algo de un servidor: un perfil, una lista de productos, el detalle de un pedido. Mostrar el «cargando» y el error, y no dejar que una respuesta vieja pise a la nueva, es la diferencia entre una app que se siente sólida y una que muestra datos equivocados sin que nadie se dé cuenta.

### Errores habituales

**Orco: tratar el error como si fueran los datos.** Sin mirar `res.ok`, el `{ error: '…' }` del Puerto termina en `setHeroes`, y `heroes.map` revienta (`heroes.map is not a function`).

**El «Cargando…» eterno.** Se apaga solo cuando sale bien: si falla, queda prendido. Va en `finally`.

**`useEffect(async () => …)`.** El efecto no puede ser `async` (tiene que devolver la limpieza, no una promesa): se arma la función adentro y se la llama.

**La respuesta vieja que pisa a la nueva.** Si el pedido depende de un dato, la limpieza tiene que invalidarlo o cortarlo.

**Mostrar el `AbortError`.** Cortar un pedido no es un error: se ignora.

### Referencias

- [Buscar datos con efectos](https://es.react.dev/learn/synchronizing-with-effects#fetching-data) (en castellano).
- [Quizás no necesites un efecto: buscar datos](https://es.react.dev/learn/you-might-not-need-an-effect#fetching-data) (en castellano).
- [AbortController](https://developer.mozilla.org/es/docs/Web/API/AbortController) (MDN, en castellano).

### Micro-misión R05-N01-P1 · La primera señal

```meta
lugar: El bosque de antenas del Borde
personajes: Vex, Gheco, Onda
carta: Pedir en un efecto | useEffect(() => { async function pedir() { … } pedir(); }, []) · primero se dibuja vacío; la respuesta lo vuelve a dibujar
recompensa: xp 10, oro 10
```

#### Escena
Onda le pasa a Vex un cartel de antena: tiene que mostrar los **héroes** que el Puerto conoce. La lista está, pero vacía: nadie le pidió nada al Puerto.

#### Gheco sugiere
El pedido va en un efecto. Como el efecto no puede ser `async`, armá la función adentro y llamala:

```tsx
useEffect(() => {
  async function pedir() {
    const res = await fetch('/puerto/heroes');
    const datos: Heroe[] = await res.json();
    setHeroes(datos);
  }
  pedir();
}, []);
```

#### Desafío
Pedile los héroes al Puerto cuando aparece el cartel.

#### Pasos
1. Agregá `useEffect` al `import` de `react`.
2. Antes del `return`, escribí el efecto de arriba, con `[]`.
3. Tocá **Ejecutar**. La lista tiene que mostrar los `4` héroes.

#### Estado
```
li #
li
```

#### Código inicial
```tsx
import { useState } from 'react';

type Heroe = { nombre: string; region: string; nivel: number };

export default function Antena() {
  const [heroes, setHeroes] = useState<Heroe[]>([]);

  return (
    <ul>
      {heroes.map((h) => <li key={h.nombre}>{h.nombre}</li>)}
    </ul>
  );
}
```

#### Salida esperada
```
── Estado ──
li #: 4
li: Mia
li: Kira
li: Nilo
li: Nima
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

type Heroe = { nombre: string; region: string; nivel: number };

export default function Antena() {
  const [heroes, setHeroes] = useState<Heroe[]>([]);

  useEffect(() => {
    async function pedir() {
      const res = await fetch('/puerto/heroes');
      const datos: Heroe[] = await res.json();
      setHeroes(datos);
    }
    pedir();
  }, []);

  return (
    <ul>
      {heroes.map((h) => <li key={h.nombre}>{h.nombre}</li>)}
    </ul>
  );
}
```

#### Al superarla
La antena se inclina sola hacia el mar, zumba, y en el cartel aparecen cuatro nombres: Mia, Kira, Nilo, Nima. —Héroes de otros reinos —dice Onda—. El Puerto los conoce a todos.

#### Imagen
- Un cartel de antena en el Borde de Prismalia con cuatro nombres de luz; detrás, el cielo y un bosque de antenas de neón inclinadas hacia el mar.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes) gira una perilla.
- Vex (androide de vitral con una luz propia en el centro del cuerpo, chaqueta obsidiana con ribetes cian) mira el cartel; Gheco pegado a la antena.

### Micro-misión R05-N01-P2 · El «cargando» que no se apaga

```meta
lugar: El bosque de antenas del Borde
personajes: Vex, Gheco, Onda
criatura: ogre
carta: finally | try { … } finally { setCargando(false); } · finally corre siempre, salga bien o mal
recompensa: xp 10, oro 10
```

#### Escena
Onda le pidió al cartel que diga «Cargando…» mientras espera al Puerto. Lo dice… y no deja de decirlo nunca, aunque los héroes ya llegaron.

#### Gheco sugiere
El «cargando» empieza en `true`, pero nadie lo apaga. Va en `finally` («al final»), que corre siempre después del `try`, salga bien o mal:

```tsx
try {
  …
} finally {
  setCargando(false);
}
```

#### Desafío
Apagá el «cargando» cuando termina el pedido.

#### Pasos
1. Tocá **Ejecutar**: el cartel sigue en `Cargando…`.
2. Dentro de `pedir`, envolvé las tres líneas en `try { … }`.
3. Después, agregá `finally { setCargando(false); }`.
4. Tocá **Ejecutar**. El cartel tiene que decir `4 héroes en el Puerto`.

#### Estado
```
.estado
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

type Heroe = { nombre: string; region: string; nivel: number };

export default function Antena() {
  const [heroes, setHeroes] = useState<Heroe[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    async function pedir() {
      const res = await fetch('/puerto/heroes');
      const datos: Heroe[] = await res.json();
      setHeroes(datos);
    }
    pedir();
  }, []);

  if (cargando) return <p className="estado">Cargando…</p>;
  return <p className="estado">{heroes.length} héroes en el Puerto</p>;
}
```

#### Salida esperada
```
── Estado ──
.estado: 4 héroes en el Puerto
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

type Heroe = { nombre: string; region: string; nivel: number };

export default function Antena() {
  const [heroes, setHeroes] = useState<Heroe[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    async function pedir() {
      try {
        const res = await fetch('/puerto/heroes');
        const datos: Heroe[] = await res.json();
        setHeroes(datos);
      } finally {
        setCargando(false);
      }
    }
    pedir();
  }, []);

  if (cargando) return <p className="estado">Cargando…</p>;
  return <p className="estado">{heroes.length} héroes en el Puerto</p>;
}
```

#### Al superarla
El «Cargando…» se apaga apenas llegan los datos, y aparece la cuenta. Onda asiente: —Un cartel que avisa que espera, y que avisa cuando terminó. Así la gente no se queda mirando una antena muda.

#### Imagen
- Un cartel de antena que pasa de *Cargando…* a *4 héroes en el Puerto*.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes) con el pulgar arriba.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian) y Gheco; las antenas de neón detrás.

### Micro-misión R05-N01-P3 · La grúa caída

```meta
lugar: El bosque de antenas del Borde
personajes: Vex, Gheco, Onda
criatura: orc
carta: res.ok | fetch no falla con un 500 · if (!res.ok) throw new Error(datos.error) · el catch lo muestra
recompensa: xp 15, monedas 3
```

#### Escena
Una antena apunta a otra torre del Puerto, y esa torre contesta con un **error**: se cayó una grúa en el muelle. Pero el cartel no lo sabe: toma el mensaje de error como si fuera la lista de héroes… y se rompe.

#### Gheco sugiere
`fetch` **no** falla con un error del servidor: llega una respuesta con `res.ok` en `false` y el error adentro. Hay que mirarlo y **lanzar** el error, para que lo atrape el `catch`:

```tsx
const datos = await res.json();
if (!res.ok) throw new Error(datos.error);
setHeroes(datos);
```

En el `catch`, `e instanceof Error` pregunta si `e` es un error de verdad («es un `Error`»): si lo es, se muestra su `message`.

#### Desafío
Hacé que el cartel muestre el error del Puerto en vez de romperse.

#### Pasos
1. Tocá **Ejecutar**: aparece el orco `heroes.map is not a function`.
2. Entre `const datos = …` y `setHeroes(datos);`, agregá `if (!res.ok) throw new Error(datos.error);`.
3. Tocá **Ejecutar**. El cartel tiene que mostrar el error del Puerto.

#### Estado
```
.error
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

type Heroe = { nombre: string; region: string; nivel: number };

export default function Antena() {
  const [heroes, setHeroes] = useState<Heroe[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    async function pedir() {
      try {
        const res = await fetch('/puerto/error');
        const datos = await res.json();
        setHeroes(datos);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Algo falló.');
      }
    }
    pedir();
  }, []);

  if (error) return <p className="error">{error}</p>;
  return <ul>{heroes.map((h) => <li key={h.nombre}>{h.nombre}</li>)}</ul>;
}
```

#### Salida esperada
```
── Estado ──
.error: Se cayó una grúa en el muelle. Probá más tarde.
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

type Heroe = { nombre: string; region: string; nivel: number };

export default function Antena() {
  const [heroes, setHeroes] = useState<Heroe[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    async function pedir() {
      try {
        const res = await fetch('/puerto/error');
        const datos = await res.json();
        if (!res.ok) throw new Error(datos.error);
        setHeroes(datos);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Algo falló.');
      }
    }
    pedir();
  }, []);

  if (error) return <p className="error">{error}</p>;
  return <ul>{heroes.map((h) => <li key={h.nombre}>{h.nombre}</li>)}</ul>;
}
```

#### Al superarla
El cartel ya no se rompe: dice, con letras rojas y tranquilas, que se cayó una grúa en el muelle. —Mejor un aviso claro que un cartel roto —dice Onda—. Y mañana, cuando levanten la grúa, la misma antena va a traer los héroes.

#### Imagen
- Un cartel de antena con un aviso rojo prolijo; a lo lejos, en el mar, una grúa caída en un muelle.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes) señala el aviso.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian) y Gheco; un orco de estática se deshace.

### Micro-misión R05-N01-P4 · La respuesta que llegó tarde

```meta
lugar: El bosque de antenas del Borde
personajes: Vex, Gheco, Onda
criatura: ogre
carta: La carrera | dos pedidos en el aire: el viejo puede llegar último y pisar · let vigente = true; … return () => { vigente = false; }
recompensa: xp 15, monedas 3
```

#### Escena
La antena arranca sintonizada con la **torre lenta** del Puerto. Vex la cambia enseguida a la **torre cercana**, que contesta rápido. Pero la torre lenta contesta **después**… y su mensaje pisa al bueno.

#### Gheco sugiere
Al cambiar `torre`, React corre la **limpieza** del efecto anterior. Ahí marcás que ese pedido **ya no vale**:

```tsx
useEffect(() => {
  let vigente = true;
  async function pedir() {
    …
    if (vigente) setMensaje(datos.mensaje);
  }
  pedir();
  return () => { vigente = false; };
}, [torre]);
```

#### Desafío
Hacé que la respuesta de la torre lenta no pise a la de la torre cercana.

#### Pasos
1. Tocá **Ejecutar**: el mensaje es el de la torre lenta, aunque la antena apunta a la cercana.
2. En la primera línea del efecto, escribí `let vigente = true;`.
3. Cambiá `setMensaje(datos.mensaje);` por `if (vigente) setMensaje(datos.mensaje);`.
4. Después de `pedir();`, escribí `return () => { vigente = false; };`.
5. Tocá **Ejecutar**. Tiene que quedar el mensaje de la torre cercana.

#### Eventos
```
click button "Torre cercana"
```

#### Estado
```
.torre
.mensaje
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

export default function Antena() {
  const [torre, setTorre] = useState('lento');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    async function pedir() {
      const res = await fetch(`/puerto/${torre}`);
      const datos = await res.json();
      setMensaje(datos.mensaje);
    }
    pedir();
  }, [torre]);

  return (
    <main>
      <button onClick={() => setTorre('hola')}>Torre cercana</button>
      <p className="torre">Apunta a: {torre}</p>
      <p className="mensaje">{mensaje}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.torre: Apunta a: hola
.mensaje: ¡Hola, Nima! Te escribe Elefa desde el Puerto.
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

export default function Antena() {
  const [torre, setTorre] = useState('lento');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    let vigente = true;
    async function pedir() {
      const res = await fetch(`/puerto/${torre}`);
      const datos = await res.json();
      if (vigente) setMensaje(datos.mensaje);
    }
    pedir();
    return () => { vigente = false; };
  }, [torre]);

  return (
    <main>
      <button onClick={() => setTorre('hola')}>Torre cercana</button>
      <p className="torre">Apunta a: {torre}</p>
      <p className="mensaje">{mensaje}</p>
    </main>
  );
}
```

#### Al superarla
Esta vez, cuando la torre lenta por fin contesta, el cartel ni se mueve: ese pedido ya no vale. Queda el saludo de Elefa, el de la torre cercana. —Las respuestas viejas son como cartas que llegan después de que te mudaste —dice Onda—. Hay que saber tirarlas sin abrirlas.

#### Imagen
- Dos rayos de señal llegando a una antena: uno rápido y brillante que entra, y otro lento y apagado que rebota contra la antena.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes) sonríe.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian) gira la antena; Gheco.

### Micro-misión R05-N01-P5 · Cortar la señal

```meta
lugar: El bosque de antenas del Borde
personajes: Vex, Gheco, Onda
carta: AbortController | const control = new AbortController() · fetch(url, { signal: control.signal }) · return () => control.abort()
recompensa: xp 15, monedas 4
```

#### Escena
La bandera funciona, pero la torre lenta sigue mandando su respuesta por la antena, gastando energía para nada. Onda le muestra a Vex una perilla nueva: la que **corta** la señal.

#### Gheco sugiere
Un `AbortController` («control para cortar») corta el pedido. Reemplaza a la bandera: en vez de `vigente`, el `control`.
- `new AbortController()` crea uno nuevo (`new` crea un objeto de ese tipo);
- su `signal` («señal») se le pasa a `fetch`, para que escuche el corte;
- `control.abort()` corta, y `control.signal.aborted` dice si ya se cortó.

```tsx
const control = new AbortController();
const res = await fetch(url, { signal: control.signal });
// en el catch:
if (control.signal.aborted) return;   // lo cortamos nosotros: no es un error
// la limpieza:
return () => control.abort();
```

#### Desafío
Cambiá la bandera por un `AbortController`, para que el pedido viejo se corte.

#### Pasos
1. Cambiá `let vigente = true;` por `const control = new AbortController();`.
2. En el `fetch`, agregá `{ signal: control.signal }` después de la dirección.
3. En el `catch`, cambiá `if (!vigente) return;` por `if (control.signal.aborted) return;`.
4. Cambiá la limpieza por `return () => control.abort();`.
5. Tocá **Ejecutar**. En los pedidos, el de la torre lenta tiene que decir `cancelado`.

#### Eventos
```
click button "Torre cercana"
```

#### Estado
```
.mensaje
.error
pedidos
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

export default function Antena() {
  const [torre, setTorre] = useState('lento');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let vigente = true;
    async function pedir() {
      try {
        const res = await fetch(`/puerto/${torre}`);
        const datos = await res.json();
        if (!vigente) return;
        setMensaje(datos.mensaje);
      } catch (e) {
        if (!vigente) return;
        setError(e instanceof Error ? e.message : 'Algo falló.');
      }
    }
    pedir();
    return () => { vigente = false; };
  }, [torre]);

  return (
    <main>
      <button onClick={() => setTorre('hola')}>Torre cercana</button>
      <p className="mensaje">{mensaje}</p>
      <p className="error">{error}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.mensaje: ¡Hola, Nima! Te escribe Elefa desde el Puerto.
.error: (vacío)
pedidos: GET /puerto/lento → cancelado
pedidos: GET /puerto/hola → 200
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

export default function Antena() {
  const [torre, setTorre] = useState('lento');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const control = new AbortController();
    async function pedir() {
      try {
        const res = await fetch(`/puerto/${torre}`, { signal: control.signal });
        const datos = await res.json();
        setMensaje(datos.mensaje);
      } catch (e) {
        if (control.signal.aborted) return;
        setError(e instanceof Error ? e.message : 'Algo falló.');
      }
    }
    pedir();
    return () => control.abort();
  }, [torre]);

  return (
    <main>
      <button onClick={() => setTorre('hola')}>Torre cercana</button>
      <p className="mensaje">{mensaje}</p>
      <p className="error">{error}</p>
    </main>
  );
}
```

#### Al superarla
Esta vez, cuando la antena gira hacia la torre cercana, la señal de la torre lenta **se corta** en el aire, con un chasquido. En la lista de pedidos queda anotado: *cancelado*. —Menos ruido en la antena —dice Onda, y se acomoda los auriculares.

#### Imagen
- Una antena de neón con un rayo de señal cortado en el aire, con chispas en el corte; otro rayo, entero, llega desde el mar.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes) baja una perilla.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R05-N01-P6 · El cartel de los puestos

```meta
lugar: El bosque de antenas del Borde
personajes: Vex, Gheco, Onda
carta: Un pedido completo | cargando, error y listo · res.ok · AbortController en la limpieza · [id] en la lista
recompensa: xp 20, oro 15
```

#### Escena
Onda le pide a Vex un cartel para los visitantes: eligen un número de **puesto** del Puerto y el cartel muestra su nombre. Pero la gente toca rápido, y a veces toca un puesto que **no existe**.

#### Gheco sugiere
Juntá todo lo del nodo en el efecto:
- `setCargando(true)` y `setError('')` al empezar cada pedido;
- `if (!res.ok) throw new Error(datos.error);`;
- el `AbortController`, con `if (control.signal.aborted) return;` en el `catch`;
- `setCargando(false)` en el `finally`, solo si no se cortó;
- `[id]` en la lista de dependencias.

En la pieza aparece `else if`: `else` («si no») va después de un `if`, y `else if` prueba otra condición si la primera no se cumplió.

#### Desafío
Escribí el efecto que pide el puesto elegido.

#### Pasos
1. Adentro del efecto, creá el `control` y la función `pedir`.
2. En `pedir`: `setCargando(true)`, `setError('')` y el `try` con el `fetch` a `` `/puerto/puestos/${id}` `` (con la `signal`), `res.ok` y `setPuesto(datos)`.
3. El `catch` con el `control.signal.aborted`, y el `finally` con `if (!control.signal.aborted) setCargando(false);`.
4. Llamá a `pedir()`, devolvé `() => control.abort()` y poné `[id]` en la lista.
5. Tocá **Ejecutar**. Primero llega el puesto 1; al tocar el 2 y enseguida el 9, tiene que mostrar el error del 9, y el pedido del 2, cortado.

#### Eventos
```
esperar 500
click button "Puesto 2"
click button "Puesto 9"
```

#### Estado
```
.estado
pedidos
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

type Puesto = { id: number; nombre: string; precio: number };

export default function Puestos() {
  const [id, setId] = useState(1);
  const [puesto, setPuesto] = useState<Puesto | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // Pedí el puesto `id` al Puerto
  }, []);

  let estado = '';
  if (cargando) estado = 'Cargando…';
  else if (error) estado = error;
  else if (puesto) estado = `${puesto.nombre}: ${puesto.precio} fichas`;

  return (
    <main>
      {[1, 2, 3, 9].map((n) => <button key={n} onClick={() => setId(n)}>Puesto {n}</button>)}
      <p className="estado">{estado}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.estado: No hay ningún puesto con el número 9.
pedidos: GET /puerto/puestos/1 → 200
pedidos: GET /puerto/puestos/2 → cancelado
pedidos: GET /puerto/puestos/9 → 404
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

type Puesto = { id: number; nombre: string; precio: number };

export default function Puestos() {
  const [id, setId] = useState(1);
  const [puesto, setPuesto] = useState<Puesto | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const control = new AbortController();
    async function pedir() {
      setCargando(true);
      setError('');
      try {
        const res = await fetch(`/puerto/puestos/${id}`, { signal: control.signal });
        const datos = await res.json();
        if (!res.ok) throw new Error(datos.error);
        setPuesto(datos);
      } catch (e) {
        if (control.signal.aborted) return;
        setError(e instanceof Error ? e.message : 'Algo falló.');
      } finally {
        if (!control.signal.aborted) setCargando(false);
      }
    }
    pedir();
    return () => control.abort();
  }, [id]);

  let estado = '';
  if (cargando) estado = 'Cargando…';
  else if (error) estado = error;
  else if (puesto) estado = `${puesto.nombre}: ${puesto.precio} fichas`;

  return (
    <main>
      {[1, 2, 3, 9].map((n) => <button key={n} onClick={() => setId(n)}>Puesto {n}</button>)}
      <p className="estado">{estado}</p>
    </main>
  );
}
```

#### Al superarla
El cartel de los puestos aguanta todo: la gente toca rápido, el pedido viejo se corta, y el puesto que no existe muestra un aviso claro. Onda se saca los auriculares por primera vez. —Esa antena ya la puedo dejar sola —dice—. Vení, que arriba hay algo más difícil: los **caminos** de la ciudad.

#### Imagen
- Un cartel de antena con botones *Puesto 1, 2, 3, 9* y un aviso prolijo; detrás, el Puerto de Elefa a lo lejos, junto al mar.
- Onda (chica de unos 16 años, campera técnica cerrada gris con ribetes verdes) con los auriculares en el cuello, conforme.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian), Vatio (lince de cristal con vetas celestes) y Gheco.

## R05-N02 · Los caminos de la ciudad: rutas

```meta
tipo: tema
padre: R05-N01
precio: 10
criatura: skeleton
temas: react.router
usa: react.componentes, react.eventos
```

### Crónica

Onda lleva a Vex hasta la **Torre de los Caminos**, la antena más alta del Borde. Desde arriba se ve toda Prismalia, y sobre cada calle flota un cartel con una dirección: `/tienda`, `/arcade`, `/nucleo`.

—Cuando alguien llega a Prismalia de afuera —explica Onda—, no entra por una sola puerta. Escribe una dirección y quiere ir **derecho** a ese lugar. Y si se equivoca, hay que decirle que ese camino no existe, en vez de dejarlo perdido en el medio de la nada. Esta torre decide qué se muestra según el camino: es el **enrutador**.

### Objetivos

- Entender qué es una **ruta**: la parte de la dirección (`/tienda`) que dice qué pantalla mostrar.
- Armar las rutas con **React Router**: `BrowserRouter`, `Routes` y `Route`.
- Moverse con `Link` (sin recargar la página) y marcar el lugar actual con `NavLink`.
- Mostrar una página para los caminos que **no existen** (`path="*"`).
- Ir a otra ruta desde el código, con `useNavigate`.

### Antes de empezar

- R02-N02 (varias piezas) y R02-N06 (eventos).
- Qué es una dirección web (`https://prismalia.com/tienda`) y el enlace `<a href>` de HTML se explican en los Talleres (HTML y CSS), R01. Acá alcanza con saber que la parte de después del dominio (`/tienda`) es la **ruta**.

### Explicación

#### Una sola página, muchas pantallas
Una app de React es **una sola página**: el navegador la carga una vez, y React cambia lo que se ve. Pero la gente quiere **direcciones**: poder guardar `/tienda`, compartirla, y usar el botón de *atrás*. Un **enrutador** mira la ruta y decide qué pieza mostrar.

En la caja, React Router se importa de `'react-router'`:

```tsx
import { BrowserRouter, Routes, Route } from 'react-router';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/tienda" element={<Tienda />} />
      </Routes>
    </BrowserRouter>
  );
}
```

- `BrowserRouter` envuelve **toda** la app (una vez).
- `Routes` elige **una** de sus `Route`: la que coincide con la ruta.
- Cada `Route` dice: en este `path`, mostrá este `element`.

#### `Link`, no `<a href>`
```tsx
import { Link } from 'react-router';

<Link to="/tienda">Ir a la tienda</Link>
```
Un `<a href>` común le pide al navegador **otra página**: se recarga todo y se pierde el estado. `Link` cambia la ruta **sin recargar**: React solo cambia la pantalla.

#### `NavLink`: dónde estoy
```tsx
<NavLink to="/tienda">Tienda</NavLink>
```
Es un `Link` que, cuando su ruta es la actual, lleva la clase `active`. Con CSS, el menú marca dónde estás.

#### El camino que no existe
```tsx
<Route path="*" element={<NoExiste />} />
```
El `*` coincide con **cualquier** ruta. Como `Routes` elige la más específica, solo se usa cuando ninguna otra coincide.

#### Ir desde el código: `useNavigate`
A veces no se navega con un enlace, sino **después** de algo: comprar, guardar, iniciar sesión.

```tsx
const navegar = useNavigate();

function comprar() {
  // … guardar la compra
  navegar('/gracias');
}
```

`useNavigate` funciona dentro de una pieza que está **adentro** del `BrowserRouter`.

#### En la caja
- `#### Ruta` dice en qué ruta arranca la app (si no dice nada, en `/`).
- En el tablero, «Ruta» muestra dónde estás; los eventos `ir /tienda` y `atrás` hacen lo mismo que escribir la dirección y tocar *atrás*.

### Código de ejemplo

```tsx
import { BrowserRouter, Routes, Route, NavLink, useNavigate } from 'react-router';

function Inicio() {
  return <h2>Bienvenida a Prismalia</h2>;
}

function Tienda() {
  const navegar = useNavigate();
  return (
    <section>
      <h2>La tienda de Lumen</h2>
      <button onClick={() => navegar('/gracias')}>Comprar un prisma</button>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <nav>
        <NavLink to="/">Inicio</NavLink> · <NavLink to="/tienda">Tienda</NavLink>
      </nav>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/tienda" element={<Tienda />} />
        <Route path="/gracias" element={<h2>¡Gracias por tu compra!</h2>} />
        <Route path="*" element={<h2>Ese camino no existe</h2>} />
      </Routes>
    </BrowserRouter>
  );
}
```

Tocá **Ejecutar**, andá a la tienda y comprá: mirá cómo cambia la ruta en el tablero.

### ¿Para qué sirve?

Toda app con más de una pantalla tiene rutas: una tienda (`/productos/12`), un correo (`/bandeja`), un juego (`/partida`, `/records`). Con rutas, cada pantalla tiene su dirección: se puede guardar, compartir y volver con *atrás*.

### Errores habituales

**Esqueleto: `useNavigate() may be used only in the context of a <Router>`.** La pieza que lo usa quedó afuera del `BrowserRouter`.

**Un `<a href>` en vez de `Link`.** Funciona, pero recarga toda la página y se pierde el estado.

**Dos `BrowserRouter`.** Va **uno**, envolviendo toda la app.

**Olvidarse de `Routes`.** Las `Route` sueltas no andan: tienen que estar adentro de `Routes`.

### Referencias

- [React Router: el tutorial de inicio](https://reactrouter.com/start/declarative/installation) (en inglés).
- [Rutas](https://reactrouter.com/start/declarative/routing) y [Navegar](https://reactrouter.com/start/declarative/navigating) (en inglés).

### Micro-misión R05-N02-P1 · La torre decide

```meta
lugar: La Torre de los Caminos
personajes: Vex, Gheco, Onda
carta: Rutas | <BrowserRouter><Routes><Route path="/tienda" element={<Tienda />} /></Routes></BrowserRouter> · se muestra la que coincide
recompensa: xp 10, oro 10
```

#### Escena
Un visitante llega a Prismalia por la dirección `/tienda`, pero el cartel de la torre le muestra **todas** las pantallas, una arriba de otra.

#### Gheco sugiere
**React Router** es la biblioteca de las **rutas**: la ruta es la parte de la dirección que va después del sitio (`/tienda`). El enrutador elige **una** pantalla según la ruta:
- `BrowserRouter` lee la dirección del navegador;
- `Routes` agrupa las rutas;
- cada `Route` une un `path` («camino») con el `element`, la pieza que se muestra.

```tsx
<BrowserRouter>
  <Routes>
    <Route path="/" element={<Inicio />} />
    <Route path="/tienda" element={<Tienda />} />
  </Routes>
</BrowserRouter>
```

#### Desafío
Hacé que la app muestre solo la pantalla de la ruta.

#### Pasos
1. Importá `BrowserRouter`, `Routes` y `Route` de `'react-router'`.
2. En `App`, cambiá el `<main>` con las dos piezas por el `BrowserRouter` de arriba.
3. Tocá **Ejecutar**. La app arranca en `/tienda`: tiene que verse solo la tienda.

#### Ruta
```
/tienda
```

#### Estado
```
h2 #
h2
```

#### Código inicial
```tsx
function Inicio() {
  return <h2>Bienvenida a Prismalia</h2>;
}

function Tienda() {
  return <h2>La tienda de Lumen</h2>;
}

export default function App() {
  return (
    <main>
      <Inicio />
      <Tienda />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
h2 #: 1
h2: La tienda de Lumen
```

#### Solución
```tsx
import { BrowserRouter, Routes, Route } from 'react-router';

function Inicio() {
  return <h2>Bienvenida a Prismalia</h2>;
}

function Tienda() {
  return <h2>La tienda de Lumen</h2>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/tienda" element={<Tienda />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
El visitante escribe `/tienda` y la torre le muestra **solo** la tienda de Lumen. —Cada camino, su lugar —dice Onda.

#### Imagen
- La Torre de los Caminos: una antena altísima con carteles de direcciones flotando sobre las calles (`/`, `/tienda`); uno brilla.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes) señala la calle iluminada.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian) y Gheco en la plataforma de la torre.

### Micro-misión R05-N02-P2 · Un camino sin recargar

```meta
lugar: La Torre de los Caminos
personajes: Vex, Gheco, Onda
criatura: skeleton
carta: Link | <Link to="/tienda">Tienda</Link> · cambia la ruta sin recargar la página
recompensa: xp 10, oro 10
```

#### Escena
En el menú de la torre falta el camino a la tienda: la gente tiene que escribir la dirección a mano.

#### Gheco sugiere
`Link` («enlace») cambia la ruta **sin recargar** la página (un `<a href>` común, el enlace de HTML, recargaría todo). `to` («a») es el camino adonde lleva:

```tsx
import { Link } from 'react-router';

<Link to="/tienda">Tienda</Link>
```

#### Desafío
Agregá al menú el enlace a la tienda.

#### Pasos
1. Agregá `Link` al `import` de `'react-router'`.
2. En el `<nav>`, al lado del enlace de inicio, escribí `<Link to="/tienda">Tienda</Link>`.
3. Tocá **Ejecutar**. Al tocar el enlace, tiene que verse la tienda en `/tienda`.

#### Eventos
```
click a "Tienda"
```

#### Estado
```
h2
ruta
```

#### Código inicial
```tsx
import { BrowserRouter, Routes, Route } from 'react-router';

function Inicio() {
  return <h2>Bienvenida a Prismalia</h2>;
}

function Tienda() {
  return <h2>La tienda de Lumen</h2>;
}

export default function App() {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Inicio</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/tienda" element={<Tienda />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
h2: La tienda de Lumen
ruta: /tienda
```

#### Solución
```tsx
import { BrowserRouter, Routes, Route, Link } from 'react-router';

function Inicio() {
  return <h2>Bienvenida a Prismalia</h2>;
}

function Tienda() {
  return <h2>La tienda de Lumen</h2>;
}

export default function App() {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Inicio</Link> <Link to="/tienda">Tienda</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/tienda" element={<Tienda />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
Un visitante toca *Tienda* y la pantalla cambia al instante, sin parpadear. La dirección de arriba dice `/tienda`. —Ni se dio cuenta de que viajó —se ríe Onda.

#### Imagen
- Un menú de luz con dos enlaces (*Inicio*, *Tienda*); un visitante de Prismalia toca *Tienda* y una calle se ilumina hacia la tienda de Lumen.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes) mira.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian) y Gheco; un esqueleto de estática se desarma.

### Micro-misión R05-N02-P3 · Dónde estoy

```meta
lugar: La Torre de los Caminos
personajes: Vex, Gheco, Onda
carta: NavLink | <NavLink to="/tienda">Tienda</NavLink> · lleva la clase active cuando es la ruta actual
recompensa: xp 15, monedas 3
```

#### Escena
Los visitantes se pierden: el menú no dice **dónde están**. Onda quiere que el camino actual se ilumine.

#### Gheco sugiere
`NavLink` es un `Link` que lleva la clase `active` cuando su ruta es la actual. El CSS ya está listo para pintarla:

```tsx
<NavLink to="/tienda">Tienda</NavLink>
```

#### Desafío
Cambiá los `Link` del menú por `NavLink`.

#### Pasos
1. En el `import`, cambiá `Link` por `NavLink`.
2. Cambiá los dos `<Link …>…</Link>` del menú por `<NavLink …>…</NavLink>`.
3. Tocá **Ejecutar**. Después de ir al arcade, el enlace iluminado (`.active`) tiene que ser `Arcade`.

#### Archivos
menu.css
```css
.active { color: cyan; font-weight: bold; }
```

#### Eventos
```
click a "Arcade"
```

#### Estado
```
.active
```

#### Código inicial
```tsx
import { BrowserRouter, Routes, Route, Link } from 'react-router';
import './menu.css';

export default function App() {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Inicio</Link> <Link to="/arcade">Arcade</Link>
      </nav>
      <Routes>
        <Route path="/" element={<h2>Bienvenida a Prismalia</h2>} />
        <Route path="/arcade" element={<h2>El Arcade de Luz</h2>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
.active: Arcade
```

#### Solución
```tsx
import { BrowserRouter, Routes, Route, NavLink } from 'react-router';
import './menu.css';

export default function App() {
  return (
    <BrowserRouter>
      <nav>
        <NavLink to="/">Inicio</NavLink> <NavLink to="/arcade">Arcade</NavLink>
      </nav>
      <Routes>
        <Route path="/" element={<h2>Bienvenida a Prismalia</h2>} />
        <Route path="/arcade" element={<h2>El Arcade de Luz</h2>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
El enlace del Arcade se enciende en cian apenas llegás. Lía, Tomi y Bru, que andaban por ahí, lo saludan desde la puerta del Arcade: —¡Por acá!

#### Imagen
- Un menú de luz con *Inicio* apagado y *Arcade* encendido en cian; al fondo, la entrada del Arcade de Luz.
- Lía (12, campera cerrada violeta y trenza), Tomi (11, buzo celeste con capucha y auriculares) y Bru (8, campera amarilla y linterna de juguete) saludan desde la puerta.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian), Onda y Gheco.

### Micro-misión R05-N02-P4 · El camino que no existe

```meta
lugar: La Torre de los Caminos
personajes: Vex, Gheco, Onda
criatura: skeleton
carta: La ruta * | <Route path="*" element={<NoExiste />} /> · coincide con cualquier camino que no tenga otra ruta
recompensa: xp 15, monedas 3
```

#### Escena
Un visitante escribe mal la dirección: `/tiendaa`. La pantalla queda **en blanco**, sin un solo cartel. El visitante se queda parado en el medio de la nada.

#### Gheco sugiere
Una ruta con `path="*"` coincide con **cualquier** camino que no tenga otra:

```tsx
<Route path="*" element={<NoExiste />} />
```

#### Desafío
Mostrá la pieza `NoExiste` en los caminos que no existen.

#### Pasos
1. Tocá **Ejecutar**: con `/tiendaa` no se ve ningún título.
2. Al final de `Routes`, agregá `<Route path="*" element={<NoExiste />} />`.
3. Tocá **Ejecutar**. Tiene que aparecer el aviso.

#### Ruta
```
/tiendaa
```

#### Estado
```
h2
```

#### Código inicial
```tsx
import { BrowserRouter, Routes, Route, Link } from 'react-router';

function NoExiste() {
  return (
    <section>
      <h2>Ese camino no existe</h2>
      <Link to="/">Volver al inicio</Link>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<h2>Bienvenida a Prismalia</h2>} />
        <Route path="/tienda" element={<h2>La tienda de Lumen</h2>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
h2: Ese camino no existe
```

#### Solución
```tsx
import { BrowserRouter, Routes, Route, Link } from 'react-router';

function NoExiste() {
  return (
    <section>
      <h2>Ese camino no existe</h2>
      <Link to="/">Volver al inicio</Link>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<h2>Bienvenida a Prismalia</h2>} />
        <Route path="/tienda" element={<h2>La tienda de Lumen</h2>} />
        <Route path="*" element={<NoExiste />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
El visitante perdido ve un cartel amable: *Ese camino no existe*, y abajo, un camino para volver. —Nadie se pierde en mi torre —dice Onda, satisfecha.

#### Imagen
- Una calle cortada en el borde de la ciudad con un cartel amable: *Ese camino no existe*, y una flecha de luz que vuelve al centro.
- Un visitante de Prismalia (con ropa cerrada) sigue la flecha.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian), Onda y Gheco.

### Micro-misión R05-N02-P5 · Después de comprar

```meta
lugar: La tienda de Lumen
personajes: Vex, Gheco, la señora Lumen
carta: useNavigate | const navegar = useNavigate() · navegar('/gracias') después de hacer algo · adentro del BrowserRouter
recompensa: xp 15, monedas 4
```

#### Escena
La señora Lumen quiere que, después de comprar un prisma, el visitante vaya a la pantalla de **gracias**. No es un enlace: pasa **después** de comprar.

#### Gheco sugiere
`useNavigate` («usar navegar») devuelve una función para ir a otra ruta desde el código:

```tsx
const navegar = useNavigate();

function comprar() {
  setComprados(comprados + 1);
  navegar('/gracias');
}
```

#### Desafío
Hacé que el botón de comprar lleve a `/gracias`.

#### Pasos
1. Agregá `useNavigate` al `import` de `'react-router'`.
2. Adentro de `Tienda`, escribí `const navegar = useNavigate();`.
3. En `comprar`, después de `alert(…)`, agregá `navegar('/gracias');`.
4. Tocá **Ejecutar**. Después de comprar, tiene que verse la pantalla de gracias.

#### Ruta
```
/tienda
```

#### Eventos
```
click button "Comprar un prisma"
```

#### Estado
```
h2
ruta
```

#### Código inicial
```tsx
import { BrowserRouter, Routes, Route } from 'react-router';

function Tienda() {
  function comprar() {
    alert('Compraste un prisma');
  }
  return (
    <section>
      <h2>La tienda de Lumen</h2>
      <button onClick={comprar}>Comprar un prisma</button>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/tienda" element={<Tienda />} />
        <Route path="/gracias" element={<h2>¡Gracias por tu compra!</h2>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
[alerta] Compraste un prisma
── Estado ──
h2: ¡Gracias por tu compra!
ruta: /gracias
```

#### Solución
```tsx
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router';

function Tienda() {
  const navegar = useNavigate();
  function comprar() {
    alert('Compraste un prisma');
    navegar('/gracias');
  }
  return (
    <section>
      <h2>La tienda de Lumen</h2>
      <button onClick={comprar}>Comprar un prisma</button>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/tienda" element={<Tienda />} />
        <Route path="/gracias" element={<h2>¡Gracias por tu compra!</h2>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
Vex compra un prisma, y la pantalla la lleva sola a las gracias. La señora Lumen le guiña un ojo detrás de sus anteojos de prisma: —Así da gusto vender.

#### Imagen
- El puesto de la señora Lumen en la pasarela, con un cartel *¡Gracias por tu compra!*.
- La señora Lumen (mayor, anteojos de prisma, chal violeta, delantal lleno de prismas) le da un prisma a Vex.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R05-N02-P6 · El mapa del Borde

```meta
lugar: La Torre de los Caminos
personajes: Vex, Gheco, Onda, Vatio
carta: El enrutador entero | BrowserRouter · Routes y Route · NavLink · path="*" · useNavigate
recompensa: xp 20, oro 15
```

#### Escena
Onda le confía a Vex el mapa entero del Borde: inicio, antenas y un mirador. Con un menú que diga dónde estás, un camino para los perdidos y un botón en el mirador que te lleve de vuelta a las antenas.

#### Gheco sugiere
Juntá todo lo del nodo:
- el `BrowserRouter` con `Routes` y una `Route` para `/`, `/antenas` y `/mirador`;
- el menú con `NavLink`;
- `path="*"` con `NoExiste`;
- en `Mirador`, un botón que llama a `navegar('/antenas')`.

#### Desafío
Armá el enrutador del Borde.

#### Pasos
1. Importá lo que hace falta de `'react-router'`.
2. En `App`, armá el `BrowserRouter` con el menú (`NavLink` a `/`, `/antenas` y `/mirador`) y las cuatro rutas.
3. En `Mirador`, usá `useNavigate` para que el botón lleve a `/antenas`.
4. Tocá **Ejecutar**. El recorrido termina en las antenas, con su enlace iluminado.

#### Eventos
```
click a "Mirador"
click button "Volver a las antenas"
```

#### Estado
```
h2
.active
ruta
```

#### Código inicial
```tsx
function Inicio() {
  return <h2>El Borde de Prismalia</h2>;
}

function Antenas() {
  return <h2>El bosque de antenas</h2>;
}

function Mirador() {
  return (
    <section>
      <h2>El mirador</h2>
      <button>Volver a las antenas</button>
    </section>
  );
}

function NoExiste() {
  return <h2>Ese camino no existe</h2>;
}

export default function App() {
  return <Inicio />;
}
```

#### Salida esperada
```
── Estado ──
h2: El bosque de antenas
.active: Antenas
ruta: /antenas
```

#### Solución
```tsx
import { BrowserRouter, Routes, Route, NavLink, useNavigate } from 'react-router';

function Inicio() {
  return <h2>El Borde de Prismalia</h2>;
}

function Antenas() {
  return <h2>El bosque de antenas</h2>;
}

function Mirador() {
  const navegar = useNavigate();
  return (
    <section>
      <h2>El mirador</h2>
      <button onClick={() => navegar('/antenas')}>Volver a las antenas</button>
    </section>
  );
}

function NoExiste() {
  return <h2>Ese camino no existe</h2>;
}

export default function App() {
  return (
    <BrowserRouter>
      <nav>
        <NavLink to="/">Inicio</NavLink> <NavLink to="/antenas">Antenas</NavLink> <NavLink to="/mirador">Mirador</NavLink>
      </nav>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/antenas" element={<Antenas />} />
        <Route path="/mirador" element={<Mirador />} />
        <Route path="*" element={<NoExiste />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
Vex recorre el Borde entero sin perderse: el menú se ilumina en cada lugar, y desde el mirador un botón la devuelve a las antenas. Vatio corre adelante, como si ya conociera el camino. —Ahora sí —dice Onda—. Pero hay caminos que **cambian**: `/puesto/1`, `/puesto/2`… Uno para cada puesto. Eso es lo que sigue.

#### Imagen
- Vista desde la Torre de los Caminos: el Borde con tres calles iluminadas (inicio, antenas, mirador) y un menú de luz flotando.
- Vatio (lince de cristal con vetas celestes) corre por una cornisa; Onda (chica de unos 16 años, auriculares, campera técnica cerrada gris con ribetes verdes) señala.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian) y Gheco.

## R05-N03 · Caminos que cambian: parámetros y rutas anidadas

```meta
tipo: tema
padre: R05-N02
precio: 10
criatura: ogre
temas: react.router
usa: react.datos, react.listas, react.efectos
```

### Crónica

Desde la Torre de los Caminos, Onda le muestra a Vex la **Pasarela de los Puestos**: una calle larga, colgada entre dos torres, con un puesto del Puerto en cada farol. —No puedo hacer un camino a mano para cada puesto —dice—. Hoy son cuatro; mañana, cuarenta. Necesito **un solo camino que cambie**: `/puesto/1`, `/puesto/2`… y que el cartel sepa cuál le pidieron.

Y señala el marco de luz que rodea toda la pasarela: —Además, el marco con el menú tiene que quedarse **siempre**. Lo que cambia es lo de adentro.

### Objetivos

- Escribir rutas con **parámetros** (`/puesto/:id`) y leerlos con `useParams`.
- Armar los enlaces desde una lista (`` to={`/puesto/${p.id}`} ``).
- Pedir el detalle al Puerto según el parámetro, sin que quede **viejo** al cambiar de camino.
- **Anidar** rutas: un marco que se queda y un `Outlet` donde va lo que cambia.
- Leer y cambiar la parte de **búsqueda** (`?region=Valle`) con `useSearchParams`.

### Antes de empezar

- R05-N01 (pedir datos desde una pieza) y R05-N02 (rutas).
- R02-N09 (listas con `map` y `key`).

### Explicación

#### Un camino con parámetro
```tsx
<Route path="/puesto/:id" element={<Puesto />} />
```
Los dos puntos (`:id`) dicen: acá va **cualquier cosa**, y se llama `id`. La pieza lo lee con `useParams`:

```tsx
import { useParams } from 'react-router';

function Puesto() {
  const { id } = useParams();     // en /puesto/3, id es '3' (siempre un texto)
  return <h2>Puesto {id}</h2>;
}
```

#### Los enlaces, desde una lista
```tsx
{puestos.map((p) => (
  <Link key={p.id} to={`/puesto/${p.id}`}>{p.nombre}</Link>
))}
```

#### El detalle que queda viejo
Si el detalle se pide al Puerto, el efecto tiene que **depender del parámetro**:

```tsx
const { id } = useParams();
useEffect(() => {
  // … pedir `/puerto/puestos/${id}`
}, [id]);                          // ✓ al cambiar de puesto, se vuelve a pedir
```

Al ir de `/puesto/1` a `/puesto/4`, React **no** crea otra pieza: usa la misma y le cambia el `id`. Con `[]`, el efecto no se entera y el cartel sigue mostrando el puesto 1.

#### Rutas anidadas y `Outlet`
Un **marco** (el menú, el título) que se queda en todas las pantallas, y adentro lo que cambia:

```tsx
<Route path="/" element={<Marco />}>
  <Route index element={<Inicio />} />           {/* en "/" */}
  <Route path="tienda" element={<Tienda />} />   {/* en "/tienda" */}
</Route>
```

```tsx
import { Outlet } from 'react-router';

function Marco() {
  return (
    <div>
      <h1>Prismalia</h1>
      <nav>…</nav>
      <Outlet />          {/* acá va la ruta hija */}
    </div>
  );
}
```

- Las rutas hijas van **adentro** de la del marco, sin la `/` del principio.
- `index` es la hija que se muestra en el camino del marco, sin nada más.
- Sin `<Outlet />`, las hijas no tienen dónde dibujarse.

#### La búsqueda: `?region=Valle`
Lo que va después del `?` sirve para filtros y páginas: se puede guardar y compartir.

```tsx
const [busqueda, setBusqueda] = useSearchParams();
const region = busqueda.get('region') ?? 'todas';   // null si no está

setBusqueda({ region: 'Forjas' });                   // la ruta pasa a ?region=Forjas
```

#### Mandar a otro lado: `Navigate`
```tsx
if (!sesion) return <Navigate to="/entrar" replace />;
```
Dibujar `<Navigate>` lleva a otra ruta. Con `replace`, no queda en el historial (el *atrás* no vuelve acá). Lo vas a usar en las Sendas, para las pantallas que piden iniciar sesión.

### Código de ejemplo

```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link, Outlet, useParams } from 'react-router';

type Puesto = { id: number; nombre: string; precio: number; abierto: boolean };

function Marco() {
  return (
    <div>
      <h1>La Pasarela de los Puestos</h1>
      <Outlet />
    </div>
  );
}

function Lista() {
  const [puestos, setPuestos] = useState<Puesto[]>([]);
  useEffect(() => {
    fetch('/puerto/puestos').then((res) => res.json()).then(setPuestos);
  }, []);
  return (
    <ul>
      {puestos.map((p) => (
        <li key={p.id}><Link to={`/puesto/${p.id}`}>{p.nombre}</Link></li>
      ))}
    </ul>
  );
}

function Detalle() {
  const { id } = useParams();
  const [puesto, setPuesto] = useState<Puesto | null>(null);
  useEffect(() => {
    const control = new AbortController();
    fetch(`/puerto/puestos/${id}`, { signal: control.signal })
      .then((res) => res.json())
      .then(setPuesto)
      .catch(() => {});
    return () => control.abort();
  }, [id]);
  if (!puesto) return <p>Cargando…</p>;
  return (
    <section>
      <h2>{puesto.nombre}</h2>
      <p>{puesto.precio} fichas · {puesto.abierto ? 'abierto' : 'cerrado'}</p>
      <Link to="/">Volver</Link>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Marco />}>
          <Route index element={<Lista />} />
          <Route path="puesto/:id" element={<Detalle />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
```

### ¿Para qué sirve?

Así son las direcciones de casi todas las apps: `/productos/12`, `/usuarios/ana/fotos`, `/buscar?q=lince`. Con parámetros, un solo camino sirve para miles de cosas; con rutas anidadas, el menú y el marco se escriben una vez; con la búsqueda, un filtro se puede compartir con un enlace.

### Errores habituales

**Ogro: el detalle que queda viejo.** El efecto que pide según el parámetro tiene `[]`: al cambiar de camino, sigue mostrando lo anterior. Va `[id]`.

**El parámetro es un texto.** En `/puesto/3`, `id` es `'3'`, no `3`. Para compararlo con un número: `Number(id)`.

**Las hijas no aparecen.** Falta el `<Outlet />` en el marco.

**`path="/tienda"` adentro del marco.** Las rutas hijas van sin la `/` del principio: `path="tienda"`.

### Referencias

- [Rutas anidadas, índices y parámetros](https://reactrouter.com/start/declarative/routing) (en inglés).
- [useSearchParams](https://reactrouter.com/api/hooks/useSearchParams) (en inglés).

### Micro-misión R05-N03-P1 · El camino del puesto

```meta
lugar: La Pasarela de los Puestos
personajes: Vex, Gheco, Onda
carta: useParams | <Route path="/puesto/:id" …> · const { id } = useParams() · id es un texto
recompensa: xp 10, oro 10
```

#### Escena
El camino `/puesto/:id` ya existe, pero el cartel dice siempre lo mismo: *Un puesto*. No sabe **cuál** le pidieron.

#### Gheco sugiere
Lo que en el `path` va con dos puntos (`/puesto/:id`) es un **parámetro** del camino: en `/puesto/4`, `id` vale `'4'`. `useParams` los devuelve:

```tsx
const { id } = useParams();
return <h2>Puesto {id}</h2>;
```

#### Desafío
Hacé que el cartel diga el número del puesto.

#### Pasos
1. Agregá `useParams` al `import` de `'react-router'`.
2. En `Puesto`, escribí `const { id } = useParams();`.
3. Cambiá `Un puesto` por `Puesto {id}`.
4. Tocá **Ejecutar**. En `/puesto/3`, tiene que decir `Puesto 3`.

#### Ruta
```
/puesto/3
```

#### Estado
```
h2
```

#### Código inicial
```tsx
import { BrowserRouter, Routes, Route } from 'react-router';

function Puesto() {
  return <h2>Un puesto</h2>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/puesto/:id" element={<Puesto />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
h2: Puesto 3
```

#### Solución
```tsx
import { BrowserRouter, Routes, Route, useParams } from 'react-router';

function Puesto() {
  const { id } = useParams();
  return <h2>Puesto {id}</h2>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/puesto/:id" element={<Puesto />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
El cartel del farol tres se enciende: *Puesto 3*. Onda cambia el número en la dirección, y el cartel cambia con ella. —Un camino, todos los puestos.

#### Imagen
- La Pasarela de los Puestos, colgada entre dos torres, con faroles numerados; el farol 3 encendido.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes) apoyada en la baranda.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R05-N03-P2 · Un enlace por farol

```meta
lugar: La Pasarela de los Puestos
personajes: Vex, Gheco, Onda
carta: Enlaces desde una lista | puestos.map((p) => <Link key={p.id} to={`/puesto/${p.id}`}>…</Link>)
recompensa: xp 10, oro 10
```

#### Escena
La lista de puestos muestra los nombres, pero no se puede tocar ninguno: son solo letras.

#### Gheco sugiere
El enlace de cada puesto se arma con su `id`, con comillas invertidas:

```tsx
<Link to={`/puesto/${p.id}`}>{p.nombre}</Link>
```

#### Desafío
Convertí cada nombre en un enlace a su puesto.

#### Pasos
1. Agregá `Link` al `import` de `'react-router'`.
2. Adentro del `<li>`, cambiá `{p.nombre}` por `` <Link to={`/puesto/${p.id}`}>{p.nombre}</Link> ``.
3. Tocá **Ejecutar**. Al tocar *Pan con miel*, tiene que ir a `/puesto/2`.

#### Eventos
```
click a "Pan con miel"
```

#### Estado
```
h2
ruta
```

#### Código inicial
```tsx
import { BrowserRouter, Routes, Route, useParams } from 'react-router';

const PUESTOS = [
  { id: 1, nombre: 'Tiro al blanco' },
  { id: 2, nombre: 'Pan con miel' },
  { id: 3, nombre: 'La calesita' },
];

function Lista() {
  return (
    <ul>
      {PUESTOS.map((p) => (
        <li key={p.id}>{p.nombre}</li>
      ))}
    </ul>
  );
}

function Puesto() {
  const { id } = useParams();
  return <h2>Puesto {id}</h2>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Lista />} />
        <Route path="/puesto/:id" element={<Puesto />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
h2: Puesto 2
ruta: /puesto/2
```

#### Solución
```tsx
import { BrowserRouter, Routes, Route, Link, useParams } from 'react-router';

const PUESTOS = [
  { id: 1, nombre: 'Tiro al blanco' },
  { id: 2, nombre: 'Pan con miel' },
  { id: 3, nombre: 'La calesita' },
];

function Lista() {
  return (
    <ul>
      {PUESTOS.map((p) => (
        <li key={p.id}><Link to={`/puesto/${p.id}`}>{p.nombre}</Link></li>
      ))}
    </ul>
  );
}

function Puesto() {
  const { id } = useParams();
  return <h2>Puesto {id}</h2>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Lista />} />
        <Route path="/puesto/:id" element={<Puesto />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
Cada nombre de la lista se vuelve un camino de luz hacia su farol. Vex toca *Pan con miel* y llega al farol dos. Huele a miel de verdad, aunque sea un cartel.

#### Imagen
- Una lista de luz con tres nombres subrayados; de cada uno sale un hilo hacia un farol de la pasarela.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian) sigue el hilo de *Pan con miel*.
- Onda (chica de unos 16 años, auriculares, campera técnica cerrada gris con ribetes verdes) y Gheco.

### Micro-misión R05-N03-P3 · El farol que no cambia

```meta
lugar: La Pasarela de los Puestos
personajes: Vex, Gheco, Onda
criatura: ogre
carta: Pedir según el parámetro | useEffect(…, [id]) · al cambiar de camino, React usa la misma pieza con otro id
recompensa: xp 15, monedas 3
```

#### Escena
El cartel del detalle le pide al Puerto el puesto del camino. Anda… la primera vez. Vex va del puesto 1 al 4, y el cartel **sigue diciendo** *Tiro al blanco*.

#### Gheco sugiere
Al cambiar de `/puesto/1` a `/puesto/4`, React usa **la misma pieza** con otro `id`. Si el efecto tiene `[]`, no se entera. Tiene que depender del parámetro:

```tsx
useEffect(() => { … }, [id]);
```

En el pedido aparece `.then(…)`: es otra forma de esperar una promesa. Cuando la respuesta llega, llama a la función de adentro.

#### Desafío
Hacé que el detalle se vuelva a pedir al cambiar de puesto.

#### Pasos
1. Tocá **Ejecutar**: en `/puesto/4` sigue diciendo *Tiro al blanco*.
2. Cambiá la lista del efecto, `[]`, por `[id]`.
3. Tocá **Ejecutar**. Tiene que decir `Títeres de luz`.

#### Ruta
```
/puesto/1
```

#### Eventos
```
esperar 500
ir /puesto/4
```

#### Estado
```
h2
ruta
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useParams } from 'react-router';

type Puesto = { id: number; nombre: string; precio: number };

function Detalle() {
  const { id } = useParams();
  const [puesto, setPuesto] = useState<Puesto | null>(null);

  useEffect(() => {
    const control = new AbortController();
    fetch(`/puerto/puestos/${id}`, { signal: control.signal })
      .then((res) => res.json())
      .then(setPuesto)
      .catch(() => {});
    return () => control.abort();
  }, []);

  return <h2>{puesto ? puesto.nombre : 'Cargando…'}</h2>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/puesto/:id" element={<Detalle />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
h2: Títeres de luz
ruta: /puesto/4
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useParams } from 'react-router';

type Puesto = { id: number; nombre: string; precio: number };

function Detalle() {
  const { id } = useParams();
  const [puesto, setPuesto] = useState<Puesto | null>(null);

  useEffect(() => {
    const control = new AbortController();
    fetch(`/puerto/puestos/${id}`, { signal: control.signal })
      .then((res) => res.json())
      .then(setPuesto)
      .catch(() => {});
    return () => control.abort();
  }, [id]);

  return <h2>{puesto ? puesto.nombre : 'Cargando…'}</h2>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/puesto/:id" element={<Detalle />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
Vex camina por la pasarela y el cartel la acompaña: farol uno, *Tiro al blanco*; farol cuatro, *Títeres de luz*. Un ogro de estática, que se había sentado arriba del cartel para que no cambiara, se cae por la baranda.

#### Imagen
- Un cartel de la pasarela que cambia de *Tiro al blanco* a *Títeres de luz*; un ogro de estática cayendo por la baranda.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian) camina hacia el farol 4; Gheco en su hombro.
- Onda (chica de unos 16 años, auriculares, campera técnica cerrada gris con ribetes verdes) se ríe.

### Micro-misión R05-N03-P4 · El marco que se queda

```meta
lugar: La Pasarela de los Puestos
personajes: Vex, Gheco, Onda
carta: Rutas anidadas | <Route path="/" element={<Marco />}><Route index … /><Route path="tienda" … /></Route> · <Outlet /> en el marco
recompensa: xp 15, monedas 3
```

#### Escena
Onda armó el marco de la pasarela, con el título y el menú, y metió adentro las rutas de cada lugar. Pero en la tienda solo se ve el marco: lo de adentro no aparece.

#### Gheco sugiere
Las rutas hijas se dibujan donde el marco pone `<Outlet />` («salida»). Si no está, no tienen dónde ir. (La hija con `index` es la que se muestra en el camino del marco, sin nada más.)

```tsx
import { Outlet } from 'react-router';

function Marco() {
  return (
    <div>
      <h1>…</h1>
      <Outlet />
    </div>
  );
}
```

#### Desafío
Hacé lugar en el marco para las rutas hijas.

#### Pasos
1. Tocá **Ejecutar**: en `/tienda` está el título, pero no la tienda.
2. Agregá `Outlet` al `import` de `'react-router'`.
3. En `Marco`, después del `<nav>`, escribí `<Outlet />`.
4. Tocá **Ejecutar**. Tienen que verse el título del marco y la tienda.

#### Ruta
```
/tienda
```

#### Estado
```
h1
h2
```

#### Código inicial
```tsx
import { BrowserRouter, Routes, Route, NavLink } from 'react-router';

function Marco() {
  return (
    <div>
      <h1>La Pasarela de los Puestos</h1>
      <nav>
        <NavLink to="/">Inicio</NavLink> <NavLink to="/tienda">Tienda</NavLink>
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Marco />}>
          <Route index element={<h2>Bienvenida a la pasarela</h2>} />
          <Route path="tienda" element={<h2>La tienda de Lumen</h2>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
h1: La Pasarela de los Puestos
h2: La tienda de Lumen
```

#### Solución
```tsx
import { BrowserRouter, Routes, Route, NavLink, Outlet } from 'react-router';

function Marco() {
  return (
    <div>
      <h1>La Pasarela de los Puestos</h1>
      <nav>
        <NavLink to="/">Inicio</NavLink> <NavLink to="/tienda">Tienda</NavLink>
      </nav>
      <Outlet />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Marco />}>
          <Route index element={<h2>Bienvenida a la pasarela</h2>} />
          <Route path="tienda" element={<h2>La tienda de Lumen</h2>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
El marco de luz de la pasarela se queda quieto, y adentro aparece la tienda de Lumen. Cuando Vex vuelve al inicio, el marco ni se mueve: solo cambia lo de adentro. —Como una ventana —dice Onda—. El marco es siempre el mismo; el paisaje cambia.

#### Imagen
- Un marco de luz con el título *La Pasarela de los Puestos* y un menú; adentro, como en una ventana, la tienda de Lumen.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian) mira por la ventana del marco.
- Onda (chica de unos 16 años, auriculares, campera técnica cerrada gris con ribetes verdes) y Gheco.

### Micro-misión R05-N03-P5 · El filtro que se comparte

```meta
lugar: La Torre de los Caminos
personajes: Vex, Gheco, Onda
carta: useSearchParams | const [busqueda, setBusqueda] = useSearchParams() · busqueda.get('region') · setBusqueda({ region: 'Forjas' })
recompensa: xp 15, monedas 4
```

#### Escena
Onda quiere mandarle a un amigo del Puerto un enlace a la lista de héroes, pero **ya filtrada** por región. El filtro vive en un estado: cuando abre el enlace, ve todos.

#### Gheco sugiere
Lo que va después del `?` en la dirección (`/heroes?region=Forjas`) son los **parámetros de búsqueda**, y se leen y se cambian con `useSearchParams`. Así el filtro queda **en el enlace**:

```tsx
const [busqueda, setBusqueda] = useSearchParams();
const region = busqueda.get('region') ?? 'todas';

<button onClick={() => setBusqueda({ region: 'Forjas' })}>Forjas</button>
```

#### Desafío
Guardá el filtro de región en la dirección en vez de en un estado.

#### Pasos
1. Cambiá `useState` por `useSearchParams` (en el `import`, de `'react-router'`).
2. Cambiá la línea del `useState` por las dos de arriba (`busqueda` y `region`).
3. En los botones, cambiá `setRegion('Valle')` por `setBusqueda({ region: 'Valle' })`, y lo mismo con `Forjas`.
4. Tocá **Ejecutar**. Arranca en `?region=Valle` y después se toca *Forjas*.

#### Ruta
```
/heroes?region=Valle
```

#### Eventos
```
click button "Forjas"
```

#### Estado
```
li
ruta
```

#### Código inicial
```tsx
import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router';

const HEROES = [
  { nombre: 'Mia', region: 'Valle' },
  { nombre: 'Kira', region: 'Forjas' },
  { nombre: 'Nova', region: 'Forjas' },
  { nombre: 'Nima', region: 'Feria' },
];

function Heroes() {
  const [region, setRegion] = useState('todas');
  const lista = region === 'todas' ? HEROES : HEROES.filter((h) => h.region === region);
  return (
    <section>
      <button onClick={() => setRegion('Valle')}>Valle</button>
      <button onClick={() => setRegion('Forjas')}>Forjas</button>
      <ul>{lista.map((h) => <li key={h.nombre}>{h.nombre}</li>)}</ul>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/heroes" element={<Heroes />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Kira
li: Nova
ruta: /heroes?region=Forjas
```

#### Solución
```tsx
import { BrowserRouter, Routes, Route, useSearchParams } from 'react-router';

const HEROES = [
  { nombre: 'Mia', region: 'Valle' },
  { nombre: 'Kira', region: 'Forjas' },
  { nombre: 'Nova', region: 'Forjas' },
  { nombre: 'Nima', region: 'Feria' },
];

function Heroes() {
  const [busqueda, setBusqueda] = useSearchParams();
  const region = busqueda.get('region') ?? 'todas';
  const lista = region === 'todas' ? HEROES : HEROES.filter((h) => h.region === region);
  return (
    <section>
      <button onClick={() => setBusqueda({ region: 'Valle' })}>Valle</button>
      <button onClick={() => setBusqueda({ region: 'Forjas' })}>Forjas</button>
      <ul>{lista.map((h) => <li key={h.nombre}>{h.nombre}</li>)}</ul>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/heroes" element={<Heroes />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
La dirección cambia sola a `?region=Forjas`, y la lista muestra a Kira y a Nova. Onda copia el enlace y se lo manda al Puerto por la antena. Del otro lado, alguien lo abre y ve **exactamente** lo mismo.

#### Imagen
- Una dirección de luz flotando, `/heroes?region=Forjas`, viajando por una antena hacia el mar.
- Abajo, un cartel con dos nombres: *Kira* y *Nova*, con un brillo de forja.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian), Onda (auriculares, campera técnica cerrada gris con ribetes verdes) y Gheco.

### Micro-misión R05-N03-P6 · La pasarela entera

```meta
lugar: La Pasarela de los Puestos
personajes: Vex, Gheco, Onda, la señora Lumen
carta: Caminos que cambian | marco con <Outlet /> · index · puesto/:id con useParams · el pedido con [id]
recompensa: xp 20, oro 15
```

#### Escena
La señora Lumen quiere la pasarela completa para los visitantes: el marco con el título, la lista de puestos (con enlaces) en el inicio, y el detalle de cada puesto, pedido al Puerto, en su camino.

#### Gheco sugiere
Juntá todo lo del nodo:
- en `App`, la ruta del marco con dos hijas: `index` (la `Lista`) y `puesto/:id` (el `Detalle`);
- en `Marco`, el `<Outlet />`;
- en `Lista`, un `Link` por puesto;
- en `Detalle`, el `id` con `useParams` y el pedido con `[id]`.

#### Desafío
Armá la pasarela entera.

#### Pasos
1. Completá el `import` de `'react-router'`.
2. En `App`, armá el `BrowserRouter` con la ruta del marco y sus dos hijas.
3. En `Marco`, poné el `<Outlet />` después del título.
4. En `Lista`, cambiá `{p.nombre}` por el `Link` a su puesto.
5. En `Detalle`, leé el `id` y poné `[id]` en el efecto.
6. Tocá **Ejecutar**. Al tocar *La calesita*, tiene que mostrar su detalle.

#### Eventos
```
esperar 500
click a "La calesita"
```

#### Estado
```
h1
h2
.detalle
ruta
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

type Puesto = { id: number; nombre: string; precio: number; abierto: boolean };

function Marco() {
  return (
    <div>
      <h1>La Pasarela de los Puestos</h1>
    </div>
  );
}

function Lista() {
  const [puestos, setPuestos] = useState<Puesto[]>([]);
  useEffect(() => {
    fetch('/puerto/puestos').then((res) => res.json()).then(setPuestos);
  }, []);
  return <ul>{puestos.map((p) => <li key={p.id}>{p.nombre}</li>)}</ul>;
}

function Detalle() {
  const id = '1';
  const [puesto, setPuesto] = useState<Puesto | null>(null);
  useEffect(() => {
    const control = new AbortController();
    fetch(`/puerto/puestos/${id}`, { signal: control.signal })
      .then((res) => res.json())
      .then(setPuesto)
      .catch(() => {});
    return () => control.abort();
  }, []);
  if (!puesto) return <p>Cargando…</p>;
  return (
    <section>
      <h2>{puesto.nombre}</h2>
      <p className="detalle">{puesto.precio} fichas · {puesto.abierto ? 'abierto' : 'cerrado'}</p>
    </section>
  );
}

export default function App() {
  return <Marco />;
}
```

#### Salida esperada
```
── Estado ──
h1: La Pasarela de los Puestos
h2: La calesita
.detalle: 3 fichas · cerrado
ruta: /puesto/3
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link, Outlet, useParams } from 'react-router';

type Puesto = { id: number; nombre: string; precio: number; abierto: boolean };

function Marco() {
  return (
    <div>
      <h1>La Pasarela de los Puestos</h1>
      <Outlet />
    </div>
  );
}

function Lista() {
  const [puestos, setPuestos] = useState<Puesto[]>([]);
  useEffect(() => {
    fetch('/puerto/puestos').then((res) => res.json()).then(setPuestos);
  }, []);
  return (
    <ul>
      {puestos.map((p) => <li key={p.id}><Link to={`/puesto/${p.id}`}>{p.nombre}</Link></li>)}
    </ul>
  );
}

function Detalle() {
  const { id } = useParams();
  const [puesto, setPuesto] = useState<Puesto | null>(null);
  useEffect(() => {
    const control = new AbortController();
    fetch(`/puerto/puestos/${id}`, { signal: control.signal })
      .then((res) => res.json())
      .then(setPuesto)
      .catch(() => {});
    return () => control.abort();
  }, [id]);
  if (!puesto) return <p>Cargando…</p>;
  return (
    <section>
      <h2>{puesto.nombre}</h2>
      <p className="detalle">{puesto.precio} fichas · {puesto.abierto ? 'abierto' : 'cerrado'}</p>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Marco />}>
          <Route index element={<Lista />} />
          <Route path="puesto/:id" element={<Detalle />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
Los visitantes entran a la pasarela, eligen un farol y el cartel les cuenta todo: *La calesita, 3 fichas, cerrado*. La señora Lumen aplaude con las dos manos llenas de prismas. —¡Ahora sí que vienen a comprar!

Onda mira el cielo, preocupada. Por el horizonte, como una nube de mosquitos de luz, se acerca algo que zumba. —Drones —dice—. Y no traen buenas noticias.

#### Imagen
- La Pasarela de los Puestos con su marco de luz, la lista de faroles y el cartel de *La calesita* (cerrada) encendido.
- La señora Lumen (mayor, anteojos de prisma, chal violeta, delantal lleno de prismas) aplaude; Onda mira el horizonte.
- A lo lejos, una nube de drones chiquitos de luz que titilan. Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian) y Gheco.

## R05-N04 · Formularios que viajan: las acciones de React 19

```meta
tipo: tema
padre: R05-N03
precio: 10
criatura: goblin
temas: react.acciones
usa: react.formularios, react.datos
```

### Crónica

En el medio del Borde hay una cabina de vidrio con un cartel: **Correo al Puerto**. Adentro, una pila de formularios a medio llenar y una antena chiquita que apunta al mar. Onda se sienta en la cabina como quien vuelve a su casa.

—Cuando la gente de Prismalia quiere mandarle algo al Puerto, llena un formulario —dice—. Antes, cada formulario era un lío: un estado por campo, frenar el envío, avisar que se está mandando, mostrar el error… React 19 trajo **acciones**: el formulario sabe solo que está viajando, y vos solo decís **qué hacer con lo que viaja**.

### Objetivos

- Usar `<form action={funcion}>`: la función recibe los datos del formulario (`FormData`), sin `preventDefault` y sin un estado por campo.
- Guardar lo que devuelve la acción (un aviso, un error) con `useActionState`.
- Validar **antes** de pedir, y devolver el error.
- Mostrar que el formulario está **viajando**: `pendiente`, y `useFormStatus` en un botón aparte.

### Antes de empezar

- R02-N10 (formularios controlados) y R05-N01 (pedir datos).
- Enviar con `POST` y `JSON.stringify` se ve en la Feria (JavaScript), R04-N05. `FormData` (los datos de un formulario, por el `name` de cada campo) se explica acá.

### Explicación

#### Del `onSubmit` a la `action`
En R02 hiciste formularios **controlados**: un estado por campo y `onSubmit` con `preventDefault`. Sigue sirviendo cuando hay que reaccionar a cada tecla. Pero si solo te importa lo que se manda **al final**, React 19 lo simplifica:

```tsx
function guardar(datos: FormData) {
  const nombre = String(datos.get('nombre'));   // el campo con name="nombre"
  setSaludo(`Hola, ${nombre}`);
}

<form action={guardar}>
  <input name="nombre" />
  <button>Guardar</button>
</form>
```

- La función de `action` recibe un **`FormData`**: los valores de los campos, por su `name`.
- No hace falta `preventDefault`: React no deja que la página se recargue.
- Cuando termina, React **vacía el formulario** solo.
- `datos.get('nombre')` puede ser `null` si el campo no existe: por eso `String(…)`.

#### `useActionState`: lo que devuelve la acción
Una acción suele terminar en un aviso: *enviado*, *falta el texto*, *se cayó el Puerto*. `useActionState` lo guarda:

```tsx
type Estado = { aviso: string; error: string };

async function enviar(previo: Estado, datos: FormData): Promise<Estado> {
  const texto = String(datos.get('texto') ?? '');
  if (!texto) return { aviso: '', error: 'Escribí algo antes de enviar.' };
  const res = await fetch('/puerto/mensajes', { method: 'POST', … });
  const mensaje = await res.json();
  return { aviso: `Enviado: mensaje ${mensaje.id}`, error: '' };
}

const [estado, accion, pendiente] = useActionState(enviar, { aviso: '', error: '' });

<form action={accion}>…</form>
```

- La función recibe **dos** cosas: el estado anterior y los datos del formulario.
- Lo que **devuelve** pasa a ser el nuevo `estado`.
- `pendiente` es `true` mientras la acción está viajando.
- En el `form` va `accion` (la que devuelve `useActionState`), no `enviar`.

#### Validar antes de pedir
Si falta algo, se devuelve el error **sin** pedirle nada al Puerto: más rápido y sin gastar la antena.

#### `useFormStatus`: el botón que sabe
Si el botón es una pieza aparte, no tiene `pendiente`. Pero puede preguntarle al formulario que lo contiene:

```tsx
import { useFormStatus } from 'react-dom';

function Boton() {
  const { pending } = useFormStatus();
  return <button disabled={pending}>{pending ? 'Enviando…' : 'Enviar'}</button>;
}
```

`useFormStatus` se importa de `'react-dom'` y funciona en una pieza **adentro** de un `<form>`.

#### Para saber más: `useOptimistic`
Mostrar el resultado **antes** de que conteste el servidor (el mensaje aparece al instante, con un «enviando…» al lado) se hace con `useOptimistic`. Está en las referencias.

### Código de ejemplo

```tsx
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';

type Estado = { aviso: string; error: string };

async function enviar(previo: Estado, datos: FormData): Promise<Estado> {
  const texto = String(datos.get('texto') ?? '').trim();
  if (!texto) return { aviso: '', error: 'Escribí algo antes de enviar.' };
  const res = await fetch('/puerto/mensajes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ de: 'Vex', texto }),
  });
  const respuesta = await res.json();
  if (!res.ok) return { aviso: '', error: respuesta.error };
  return { aviso: `Enviado: mensaje ${respuesta.id}`, error: '' };
}

function Boton() {
  const { pending } = useFormStatus();
  return <button disabled={pending}>{pending ? 'Enviando…' : 'Enviar al Puerto'}</button>;
}

export default function Correo() {
  const [estado, accion] = useActionState(enviar, { aviso: '', error: '' });
  return (
    <form action={accion}>
      <label>Mensaje <input name="texto" /></label>
      <Boton />
      {estado.error && <p className="error">{estado.error}</p>}
      {estado.aviso && <p className="aviso">{estado.aviso}</p>}
    </form>
  );
}
```

### ¿Para qué sirve?

Casi todo lo que la gente hace en una app termina en un formulario que viaja: comentar, comprar, iniciar sesión, mandar un mensaje. Con las acciones, el «enviando…», el error y el aviso final quedan escritos en pocas líneas y siempre de la misma forma.

### Errores habituales

**Goblin: la acción con un solo dato.** Con `useActionState`, la función recibe **dos**: `(previo, datos)`. Si escribís `(datos)`, `datos` es el estado anterior y `datos.get` no existe.

**Un campo sin `name`.** `FormData` junta los campos **por su `name`**; sin él, `datos.get('texto')` da `null`.

**`action={enviar}` en vez de `action={accion}`.** Al formulario va lo que devuelve `useActionState`.

**`useFormStatus` en la misma pieza que el `<form>`.** Solo sabe del formulario que la **contiene**: va en una pieza de adentro (el botón).

### Referencias

- [`<form>` y sus acciones](https://es.react.dev/reference/react-dom/components/form) (en castellano).
- [useActionState](https://es.react.dev/reference/react/useActionState), [useFormStatus](https://es.react.dev/reference/react-dom/hooks/useFormStatus) y [useOptimistic](https://es.react.dev/reference/react/useOptimistic) (en castellano).

### Micro-misión R05-N04-P1 · El formulario que sabe viajar

```meta
lugar: La cabina del Correo al Puerto
personajes: Vex, Gheco, Onda
carta: form action | <form action={guardar}> · guardar(datos: FormData) · datos.get('nombre') por el name del campo
recompensa: xp 10, oro 10
```

#### Escena
Onda le muestra a Vex el formulario más simple de la cabina: anotar quién pasa por el Correo. Pero el formulario no hace nada al tocar *Anotar*.

#### Gheco sugiere
Con `action` («acción»), la función recibe los datos del formulario, por el `name` («nombre») de cada campo. `FormData` es el paquete con lo escrito en cada campo; `datos.get('nombre')` lee el del campo con `name="nombre"`, y `String(…)` lo convierte en texto:

```tsx
function anotar(datos: FormData) {
  setVisita(`Pasó ${String(datos.get('nombre'))}`);
}

<form action={anotar}>
```

#### Desafío
Hacé que el formulario anote quién pasó.

#### Pasos
1. En `anotar`, escribí ``setVisita(`Pasó ${String(datos.get('nombre'))}`);``.
2. En el `<form>`, agregá `action={anotar}`.
3. Tocá **Ejecutar**. Tiene que anotar a `Onda`, y el campo quedar vacío.

#### Eventos
```
escribir #nombre Onda
click button "Anotar"
```

#### Estado
```
.visita
#nombre
```

#### Código inicial
```tsx
import { useState } from 'react';

export default function Registro() {
  const [visita, setVisita] = useState('Nadie todavía');

  function anotar(datos: FormData) {
    // Anotá el nombre
  }

  return (
    <form>
      <input id="nombre" name="nombre" />
      <button>Anotar</button>
      <p className="visita">{visita}</p>
    </form>
  );
}
```

#### Salida esperada
```
── Estado ──
.visita: Pasó Onda
#nombre: (vacío)
```

#### Solución
```tsx
import { useState } from 'react';

export default function Registro() {
  const [visita, setVisita] = useState('Nadie todavía');

  function anotar(datos: FormData) {
    setVisita(`Pasó ${String(datos.get('nombre'))}`);
  }

  return (
    <form action={anotar}>
      <input id="nombre" name="nombre" />
      <button>Anotar</button>
      <p className="visita">{visita}</p>
    </form>
  );
}
```

#### Al superarla
El formulario anota *Pasó Onda*, y el campo queda limpio solo, listo para el siguiente. —Ni un estado por campo —dice Onda, impresionada—. El formulario se acuerda solo.

#### Imagen
- La cabina de vidrio del Correo al Puerto, con una antena chiquita y un cartel *Pasó Onda*.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes) sentada en la cabina.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R05-N04-P2 · La respuesta del Puerto

```meta
lugar: La cabina del Correo al Puerto
personajes: Vex, Gheco, Onda
carta: useActionState | const [estado, accion] = useActionState(enviar, inicial) · enviar(previo, datos) devuelve el nuevo estado · <form action={accion}>
recompensa: xp 10, oro 10
```

#### Escena
La acción `enviar` ya le manda el mensaje al Puerto y **devuelve** un aviso. Pero el aviso no aparece en ningún lado: nadie lo guarda.

#### Gheco sugiere
`useActionState` guarda lo que devuelve la acción:

```tsx
const [estado, accion] = useActionState(enviar, { aviso: '' });

<form action={accion}>
```

La acción recibe **dos** cosas: el estado anterior y los datos.

#### Desafío
Conectá la acción con `useActionState`.

#### Pasos
1. Importá `useActionState` de `'react'`.
2. En `Correo`, escribí `const [estado, accion] = useActionState(enviar, { aviso: '' });`.
3. En el `<form>`, agregá `action={accion}`.
4. Cambiá el texto del `<p>` por `{estado.aviso}`.
5. Tocá **Ejecutar**. Tiene que decir `Enviado: mensaje 3`.

#### Eventos
```
escribir #texto Hola, Elefa
click button "Enviar"
```

#### Estado
```
.aviso
pedidos
```

#### Código inicial
```tsx
type Estado = { aviso: string };

async function enviar(previo: Estado, datos: FormData): Promise<Estado> {
  const texto = String(datos.get('texto') ?? '');
  const res = await fetch('/puerto/mensajes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ de: 'Vex', texto }),
  });
  const mensaje = await res.json();
  return { aviso: `Enviado: mensaje ${mensaje.id}` };
}

export default function Correo() {
  return (
    <form>
      <input id="texto" name="texto" />
      <button>Enviar</button>
      <p className="aviso">Sin enviar</p>
    </form>
  );
}
```

#### Salida esperada
```
── Estado ──
.aviso: Enviado: mensaje 3
pedidos: POST /puerto/mensajes → 201
```

#### Solución
```tsx
import { useActionState } from 'react';

type Estado = { aviso: string };

async function enviar(previo: Estado, datos: FormData): Promise<Estado> {
  const texto = String(datos.get('texto') ?? '');
  const res = await fetch('/puerto/mensajes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ de: 'Vex', texto }),
  });
  const mensaje = await res.json();
  return { aviso: `Enviado: mensaje ${mensaje.id}` };
}

export default function Correo() {
  const [estado, accion] = useActionState(enviar, { aviso: '' });
  return (
    <form action={accion}>
      <input id="texto" name="texto" />
      <button>Enviar</button>
      <p className="aviso">{estado.aviso}</p>
    </form>
  );
}
```

#### Al superarla
La antena chiquita de la cabina zumba, y el cartel dice *Enviado: mensaje 3*. Del otro lado del mar, en el Puerto, Elefa recibe su primer mensaje de Prismalia.

#### Imagen
- La antena de la cabina lanzando un mensaje de luz hacia el mar; a lo lejos, el Puerto de Elefa con sus grúas.
- Un cartel en la cabina: *Enviado: mensaje 3*.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian), Onda (auriculares, campera técnica cerrada gris con ribetes verdes) y Gheco.

### Micro-misión R05-N04-P3 · El mensaje vacío

```meta
lugar: La cabina del Correo al Puerto
personajes: Vex, Gheco, Onda
criatura: goblin
carta: Validar antes de pedir | if (!texto) return { aviso: '', error: '…' } · sin pedirle nada al Puerto
recompensa: xp 15, monedas 3
```

#### Escena
Alguien tocó *Enviar* sin escribir nada. La antena gastó un viaje entero hasta el Puerto… para que el Puerto contestara que falta el texto.

#### Gheco sugiere
Revisá **antes** de pedir. Si falta el texto, devolvé el error sin tocar la antena:

```tsx
if (!texto) return { aviso: '', error: 'Escribí algo antes de enviar.' };
```

#### Desafío
Validá el texto antes de mandarlo.

#### Pasos
1. Tocá **Ejecutar**: hay un pedido al Puerto que vuelve con `422`.
2. En `enviar`, después de leer `texto`, escribí la línea de arriba.
3. Tocá **Ejecutar**. Tiene que aparecer el error y **ningún** pedido al Puerto.

#### Eventos
```
click button "Enviar"
```

#### Estado
```
.error
pedidos
```

#### Código inicial
```tsx
import { useActionState } from 'react';

type Estado = { aviso: string; error: string };

async function enviar(previo: Estado, datos: FormData): Promise<Estado> {
  const texto = String(datos.get('texto') ?? '').trim();
  const res = await fetch('/puerto/mensajes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ de: 'Vex', texto }),
  });
  const respuesta = await res.json();
  if (!res.ok) return { aviso: '', error: 'El Puerto rechazó el mensaje.' };
  return { aviso: `Enviado: mensaje ${respuesta.id}`, error: '' };
}

export default function Correo() {
  const [estado, accion] = useActionState(enviar, { aviso: '', error: '' });
  return (
    <form action={accion}>
      <input id="texto" name="texto" />
      <button>Enviar</button>
      <p className="error">{estado.error}</p>
      <p className="aviso">{estado.aviso}</p>
    </form>
  );
}
```

#### Salida esperada
```
── Estado ──
.error: Escribí algo antes de enviar.
pedidos: (ninguno)
```

#### Solución
```tsx
import { useActionState } from 'react';

type Estado = { aviso: string; error: string };

async function enviar(previo: Estado, datos: FormData): Promise<Estado> {
  const texto = String(datos.get('texto') ?? '').trim();
  if (!texto) return { aviso: '', error: 'Escribí algo antes de enviar.' };
  const res = await fetch('/puerto/mensajes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ de: 'Vex', texto }),
  });
  const respuesta = await res.json();
  if (!res.ok) return { aviso: '', error: 'El Puerto rechazó el mensaje.' };
  return { aviso: `Enviado: mensaje ${respuesta.id}`, error: '' };
}

export default function Correo() {
  const [estado, accion] = useActionState(enviar, { aviso: '', error: '' });
  return (
    <form action={accion}>
      <input id="texto" name="texto" />
      <button>Enviar</button>
      <p className="error">{estado.error}</p>
      <p className="aviso">{estado.aviso}</p>
    </form>
  );
}
```

#### Al superarla
Esta vez, el mensaje vacío ni sale de la cabina: el cartel avisa al instante que falta escribir algo. La antena se queda quieta, ahorrando energía. Un goblin de estática que esperaba el viaje se va, aburrido.

#### Imagen
- La cabina del Correo con un aviso amable: *Escribí algo antes de enviar*; la antena quieta.
- Un goblin de estática bostezando, yéndose.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian), Onda y Gheco.

### Micro-misión R05-N04-P4 · El botón que avisa

```meta
lugar: La cabina del Correo al Puerto
personajes: Vex, Gheco, Onda
carta: pendiente | const [estado, accion, pendiente] = useActionState(…) · true mientras la acción viaja · disabled={pendiente}
recompensa: xp 15, monedas 3
```

#### Escena
El Puerto tarda en contestar, y la gente, impaciente, toca *Enviar* tres veces: llegan tres mensajes iguales. El botón tiene que avisar que está **enviando**, y no dejar tocarlo mientras tanto.

#### Gheco sugiere
`useActionState` da un tercer valor: `pendiente`, que es `true` mientras la acción viaja.

```tsx
const [estado, accion, pendiente] = useActionState(enviar, …);
const etiqueta = pendiente ? 'Enviando…' : 'Enviar';

<button disabled={pendiente}>{etiqueta}</button>
```
`disabled` («desactivado») apaga el botón: mientras es `true`, no se puede tocar.

El `console.log` de la pieza muestra la etiqueta en cada dibujo.

#### Desafío
Hacé que el botón diga `Enviando…` y se apague mientras viaja el mensaje.

#### Pasos
1. Agregá `pendiente` como tercer valor del `useActionState`.
2. Cambiá `const etiqueta = 'Enviar';` por `const etiqueta = pendiente ? 'Enviando…' : 'Enviar';`.
3. En el botón, agregá `disabled={pendiente}`.
4. Tocá **Ejecutar**. En la salida, el botón tiene que pasar por `Enviando…` y volver a `Enviar`.

#### Eventos
```
escribir #texto Llego tarde
click button
```

#### Estado
```
.aviso
```

#### Código inicial
```tsx
import { useActionState } from 'react';

type Estado = { aviso: string };

async function enviar(previo: Estado, datos: FormData): Promise<Estado> {
  const texto = String(datos.get('texto') ?? '');
  const res = await fetch('/puerto/mensajes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ de: 'Vex', texto }),
  });
  const mensaje = await res.json();
  return { aviso: `Enviado: mensaje ${mensaje.id}` };
}

export default function Correo() {
  const [estado, accion] = useActionState(enviar, { aviso: '' });
  const etiqueta = 'Enviar';
  console.log('Botón:', etiqueta);
  return (
    <form action={accion}>
      <input id="texto" name="texto" />
      <button>{etiqueta}</button>
      <p className="aviso">{estado.aviso}</p>
    </form>
  );
}
```

#### Salida esperada
```
Botón: Enviar
Botón: Enviando…
Botón: Enviar
── Estado ──
.aviso: Enviado: mensaje 3
```

#### Solución
```tsx
import { useActionState } from 'react';

type Estado = { aviso: string };

async function enviar(previo: Estado, datos: FormData): Promise<Estado> {
  const texto = String(datos.get('texto') ?? '');
  const res = await fetch('/puerto/mensajes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ de: 'Vex', texto }),
  });
  const mensaje = await res.json();
  return { aviso: `Enviado: mensaje ${mensaje.id}` };
}

export default function Correo() {
  const [estado, accion, pendiente] = useActionState(enviar, { aviso: '' });
  const etiqueta = pendiente ? 'Enviando…' : 'Enviar';
  console.log('Botón:', etiqueta);
  return (
    <form action={accion}>
      <input id="texto" name="texto" />
      <button disabled={pendiente}>{etiqueta}</button>
      <p className="aviso">{estado.aviso}</p>
    </form>
  );
}
```

#### Al superarla
Ahora, apenas se toca, el botón se apaga y dice *Enviando…*; cuando el Puerto contesta, vuelve a encenderse. Nadie manda tres veces lo mismo. —La paciencia también se diseña —dice Onda.

#### Imagen
- Un botón de luz apagado con la palabra *Enviando…*, y un mensaje viajando por la antena.
- Un visitante de Prismalia (ropa cerrada) espera con la mano quieta.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian), Onda y Gheco.

### Micro-misión R05-N04-P5 · El botón de repuesto

```meta
lugar: La cabina del Correo al Puerto
personajes: Vex, Gheco, Onda
carta: useFormStatus | import { useFormStatus } from 'react-dom' · const { pending } = useFormStatus() · en una pieza adentro del <form>
recompensa: xp 15, monedas 4
```

#### Escena
Onda quiere usar el mismo botón en todos los formularios de la cabina. Lo sacó a una pieza aparte, `Boton`… pero ahí no hay ningún `pendiente`.

#### Gheco sugiere
Una pieza **adentro** de un `<form>` le puede preguntar al formulario si está viajando. `useFormStatus` viene de `react-dom`, la parte de React que dibuja en la página web, y `pending` («pendiente») es `true` mientras viaja:

```tsx
import { useFormStatus } from 'react-dom';

function Boton() {
  const { pending } = useFormStatus();
  …
}
```

#### Desafío
Hacé que `Boton` sepa cuándo el formulario está viajando.

#### Pasos
1. Importá `useFormStatus` de `'react-dom'`.
2. En `Boton`, escribí `const { pending } = useFormStatus();`.
3. Cambiá `const etiqueta = 'Enviar';` por `const etiqueta = pending ? 'Enviando…' : 'Enviar';`, y agregá `disabled={pending}` al botón.
4. Tocá **Ejecutar**. En la salida, el botón tiene que pasar por `Enviando…`.

#### Eventos
```
escribir #texto Botón nuevo
click button
```

#### Estado
```
.aviso
```

#### Código inicial
```tsx
import { useActionState } from 'react';

type Estado = { aviso: string };

async function enviar(previo: Estado, datos: FormData): Promise<Estado> {
  const texto = String(datos.get('texto') ?? '');
  const res = await fetch('/puerto/mensajes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ de: 'Vex', texto }),
  });
  const mensaje = await res.json();
  return { aviso: `Enviado: mensaje ${mensaje.id}` };
}

function Boton() {
  const etiqueta = 'Enviar';
  console.log('Botón:', etiqueta);
  return <button>{etiqueta}</button>;
}

export default function Correo() {
  const [estado, accion] = useActionState(enviar, { aviso: '' });
  return (
    <form action={accion}>
      <input id="texto" name="texto" />
      <Boton />
      <p className="aviso">{estado.aviso}</p>
    </form>
  );
}
```

#### Salida esperada
```
Botón: Enviar
Botón: Enviando…
Botón: Enviar
── Estado ──
.aviso: Enviado: mensaje 3
```

#### Solución
```tsx
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';

type Estado = { aviso: string };

async function enviar(previo: Estado, datos: FormData): Promise<Estado> {
  const texto = String(datos.get('texto') ?? '');
  const res = await fetch('/puerto/mensajes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ de: 'Vex', texto }),
  });
  const mensaje = await res.json();
  return { aviso: `Enviado: mensaje ${mensaje.id}` };
}

function Boton() {
  const { pending } = useFormStatus();
  const etiqueta = pending ? 'Enviando…' : 'Enviar';
  console.log('Botón:', etiqueta);
  return <button disabled={pending}>{etiqueta}</button>;
}

export default function Correo() {
  const [estado, accion] = useActionState(enviar, { aviso: '' });
  return (
    <form action={accion}>
      <input id="texto" name="texto" />
      <Boton />
      <p className="aviso">{estado.aviso}</p>
    </form>
  );
}
```

#### Al superarla
El botón de repuesto sabe solo cuándo su formulario viaja, sin que nadie le pase nada. Onda lo copia en todos los formularios de la cabina. —Una pieza, todos los correos.

#### Imagen
- Varios formularios de luz en la cabina, cada uno con el mismo botón; uno dice *Enviando…*.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes) pega botones en los formularios.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R05-N04-P6 · El tablón del Correo

```meta
lugar: La cabina del Correo al Puerto
personajes: Vex, Gheco, Onda
carta: El Correo entero | la lista se pide al Puerto · la acción valida, envía y devuelve el aviso · el botón con useFormStatus
recompensa: xp 20, oro 15
```

#### Escena
Onda quiere un **tablón** en la cabina: los mensajes del Puerto arriba, y abajo el formulario para contestar. Cuando sale un mensaje, tiene que sumarse al tablón.

#### Gheco sugiere
Juntá todo:
- la lista se pide al Puerto al aparecer (`/puerto/mensajes`), como en R05-N01;
- la acción (adentro de la pieza, para poder usar `setMensajes`) valida, envía, suma el mensaje a la lista y devuelve el aviso;
- `useActionState` con la acción, y `Boton` con `useFormStatus`.

#### Desafío
Completá la acción `enviar` y conectala al formulario.

#### Pasos
1. En `enviar`: leé `texto`, y si está vacío devolvé `{ aviso: '', error: 'Escribí algo antes de enviar.' }`.
2. Mandalo con `POST` a `/puerto/mensajes` (`de: 'Vex'`), leé la respuesta y, si no es `ok`, devolvé su `error`.
3. Si salió bien, sumalo con `setMensajes((lista) => [...lista, respuesta])` y devolvé `` { aviso: `Enviado: mensaje ${respuesta.id}`, error: '' } ``.
4. Conectá `useActionState(enviar, { aviso: '', error: '' })` al `<form>`.
5. Tocá **Ejecutar**. Primero se envía vacío (error) y después un mensaje (que se suma al tablón).

#### Eventos
```
esperar 500
click button
escribir #texto ¡Hola, Puerto!
click button
```

#### Estado
```
li
.aviso
pedidos
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';

type Mensaje = { id: number; de: string; texto: string };
type Estado = { aviso: string; error: string };

function Boton() {
  const { pending } = useFormStatus();
  return <button disabled={pending}>{pending ? 'Enviando…' : 'Enviar'}</button>;
}

export default function Tablon() {
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);

  useEffect(() => {
    fetch('/puerto/mensajes').then((res) => res.json()).then(setMensajes);
  }, []);

  async function enviar(previo: Estado, datos: FormData): Promise<Estado> {
    // Validá, enviá y sumá el mensaje
    return previo;
  }

  const estado = { aviso: '', error: '' };

  return (
    <main>
      <ul>{mensajes.map((m) => <li key={m.id}>{m.de}: {m.texto}</li>)}</ul>
      <form>
        <input id="texto" name="texto" />
        <Boton />
      </form>
      {estado.error && <p className="error">{estado.error}</p>}
      {estado.aviso && <p className="aviso">{estado.aviso}</p>}
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Sila: ¿Dónde estás, Nima? Tu ficha sigue en el Archivo.
li: Tizón: Vi pasar las luces por las Forjas. Iban al norte.
li: Vex: ¡Hola, Puerto!
.aviso: Enviado: mensaje 3
pedidos: GET /puerto/mensajes → 200
pedidos: POST /puerto/mensajes → 201
```

#### Solución
```tsx
import { useActionState, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';

type Mensaje = { id: number; de: string; texto: string };
type Estado = { aviso: string; error: string };

function Boton() {
  const { pending } = useFormStatus();
  return <button disabled={pending}>{pending ? 'Enviando…' : 'Enviar'}</button>;
}

export default function Tablon() {
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);

  useEffect(() => {
    fetch('/puerto/mensajes').then((res) => res.json()).then(setMensajes);
  }, []);

  async function enviar(previo: Estado, datos: FormData): Promise<Estado> {
    const texto = String(datos.get('texto') ?? '').trim();
    if (!texto) return { aviso: '', error: 'Escribí algo antes de enviar.' };
    const res = await fetch('/puerto/mensajes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ de: 'Vex', texto }),
    });
    const respuesta = await res.json();
    if (!res.ok) return { aviso: '', error: respuesta.error };
    setMensajes((lista) => [...lista, respuesta]);
    return { aviso: `Enviado: mensaje ${respuesta.id}`, error: '' };
  }

  const [estado, accion] = useActionState(enviar, { aviso: '', error: '' });

  return (
    <main>
      <ul>{mensajes.map((m) => <li key={m.id}>{m.de}: {m.texto}</li>)}</ul>
      <form action={accion}>
        <input id="texto" name="texto" />
        <Boton />
      </form>
      {estado.error && <p className="error">{estado.error}</p>}
      {estado.aviso && <p className="aviso">{estado.aviso}</p>}
    </main>
  );
}
```

#### Al superarla
El tablón de la cabina se llena: los mensajes de Sila y de Tizón, que llegaron del Puerto, y abajo, el de Vex. Onda lo lee en voz alta, con una sonrisa: —*¡Hola, Puerto!* Es la primera vez que Prismalia le habla al mundo.

Pero en el horizonte, la nube de drones ya está encima del Borde. Las antenas empiezan a chisporrotear.

#### Imagen
- El tablón de la cabina con tres mensajes de luz (Sila, Tizón, Vex) y un aviso *Enviado: mensaje 3*.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes) lee en voz alta; Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian) sonríe.
- Por la ventana, una nube de drones chiquitos de luz que chisporrotean sobre las antenas. Gheco mira hacia arriba.

## R05-N05 · Cuando algo se cae: límites de error y Suspense

```meta
tipo: tema
padre: R05-N04
precio: 10
criatura: troll
temas: react.acciones
usa: react.datos, react.componentes, poo.herencia
```

### Crónica

Los drones llegan al Borde como una lluvia de luciérnagas rotas. Son chiquitos, de vidrio, con una antenita cada uno, y cada uno trae un cartel colgado. Algunos funcionan. Otros se apagan en el aire… y cuando uno se apaga, **todos los carteles del Borde** se apagan con él.

—¡Así no! —grita Onda, mientras las pantallas de la cabina se ponen negras—. Si se cae un dron, se cae todo Prismalia. Necesitamos **escudos**: que lo que se rompe se rompa solo, y el resto siga andando.

Ohm, el viejo robot de mantenimiento, sube rodando hasta el Borde con su escoba de luz. —Y paciencia —agrega—. Hay drones que no están rotos: solo **tardan**. A esos hay que esperarlos sin que la ciudad se congele.

### Objetivos

- Entender qué pasa cuando una pieza **falla al dibujarse**: sin protección, se cae **toda** la app.
- Usar un **límite de error** (*error boundary*) para que lo roto se rompa solo y el resto siga.
- Elegir **dónde** poner cada límite.
- Esperar datos con `use(promesa)` y `<Suspense fallback>`.
- Reconocer al **troll** de la promesa creada al dibujar, que pide sin fin.
- Juntar los dos: Suspense para lo que tarda, el límite para lo que falla.

### Antes de empezar

- R05-N01 (pedir datos desde una pieza).
- Las **clases** de TypeScript se explican en el Mirador (TypeScript), R02-N01 y R02-N03: `class`, `extends` y `override`. Acá se usa una sola, ya escrita: el límite de error. Es lo único de React que todavía se escribe con una clase.

### Explicación

#### Una pieza que falla se lleva todo
Si una pieza lanza un error mientras se dibuja, React **desmonta toda la app**: la pantalla queda en blanco. Es a propósito: es mejor no mostrar nada que mostrar datos equivocados. Pero casi siempre preferís que se caiga **solo** lo roto.

#### El límite de error
Un **límite de error** es una pieza que envuelve a otras y, si alguna de adentro falla, muestra otra cosa en su lugar:

```tsx
import { Component, type ReactNode } from 'react';

type Props = { children: ReactNode };
type Estado = { error: Error | null };

class Escudo extends Component<Props, Estado> {
  override state: Estado = { error: null };

  static getDerivedStateFromError(error: Error): Estado {
    return { error };                       // falló algo de adentro: guardalo
  }

  override render() {
    if (this.state.error) return <p className="caido">Se cayó: {this.state.error.message}</p>;
    return this.props.children;             // todo bien: mostrá lo de adentro
  }
}
```

```tsx
<Escudo>
  <Dron />            {/* si falla, se ve el aviso del escudo; lo de afuera sigue */}
</Escudo>
<Mapa />
```

- Es la única pieza que se sigue escribiendo como **clase**: React no tiene un gancho para esto. Se escribe **una** vez y se reusa (o se usa la biblioteca `react-error-boundary`).
- `override` dice que ese método reemplaza al de `Component` (lo pide el TypeScript de la caja).
- Atrapa errores **al dibujar**. Los de un `onClick` o de un `fetch` en un efecto, no: esos se atrapan con `try`/`catch`, como en R05-N01.

#### ¿Dónde va cada escudo?
Un escudo alrededor de **todo** salva a la app de la pantalla en blanco, pero si falla una cosa, desaparece todo lo de adentro. Un escudo por **sección** (un panel, un dron) deja que el resto siga. Lo normal: uno grande afuera de todo y uno por cada parte que puede fallar sola.

#### `use` y `Suspense`: esperar sin congelar
React 19 trae `use`: le das una **promesa** y la pieza **espera** hasta que se cumpla. Mientras tanto, el `Suspense` más cercano muestra su `fallback`:

```tsx
import { Suspense, use } from 'react';

const promesaHeroes = fetch('/puerto/heroes').then((res) => res.json());   // afuera de la pieza

function Lista() {
  const heroes: Heroe[] = use(promesaHeroes);
  return <ul>{heroes.map((h) => <li key={h.nombre}>{h.nombre}</li>)}</ul>;
}

<Suspense fallback={<p>Esperando la señal…</p>}>
  <Lista />
</Suspense>
```

- Sin estado, sin efecto y sin «cargando» a mano: el `Suspense` se encarga.
- Si la promesa **falla**, el error sube hasta el **límite de error** más cercano.

#### El troll de la promesa nueva
```tsx
function Lista() {
  const heroes = use(fetch('/puerto/heroes').then((r) => r.json()));   // ✗
```
Cada vez que React dibuja `Lista`, se crea **otra** promesa: React espera, vuelve a dibujar, crea otra, espera… y la antena pide **sin fin**. La promesa tiene que crearse **una vez**, afuera de la pieza (o venir de una biblioteca que la guarde, como las que usan React Router o TanStack Query).

#### Para saber más: `lazy`
`Suspense` también espera **código**: con `lazy(() => import('./Mapa.tsx'))`, una pieza grande se baja recién cuando se usa, y mientras tanto se ve el `fallback`. Sirve para que la app arranque más rápido.

### Código de ejemplo

```tsx
import { Component, Suspense, use, type ReactNode } from 'react';

type Heroe = { nombre: string };

class Escudo extends Component<{ children: ReactNode }, { error: Error | null }> {
  override state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  override render() {
    if (this.state.error) return <p className="caido">Dron caído: {this.state.error.message}</p>;
    return this.props.children;
  }
}

async function pedir(ruta: string) {
  const res = await fetch(ruta);
  const datos = await res.json();
  if (!res.ok) throw new Error(datos.error);
  return datos;
}

const heroes = pedir('/puerto/heroes');
const roto = pedir('/puerto/error');

function Heroes() {
  const lista: Heroe[] = use(heroes);
  return <ul>{lista.map((h) => <li key={h.nombre}>{h.nombre}</li>)}</ul>;
}

function Grua() {
  const datos: { mensaje: string } = use(roto);
  return <p>{datos.mensaje}</p>;
}

export default function Borde() {
  return (
    <main>
      <Escudo>
        <Suspense fallback={<p>Esperando a los héroes…</p>}>
          <Heroes />
        </Suspense>
      </Escudo>
      <Escudo>
        <Suspense fallback={<p>Esperando a la grúa…</p>}>
          <Grua />
        </Suspense>
      </Escudo>
    </main>
  );
}
```

Tocá **Ejecutar**: el panel de los héroes anda, y el de la grúa muestra su aviso sin llevarse nada.

### ¿Para qué sirve?

En una app grande siempre hay algo que falla: un servicio caído, un dato raro que nadie esperaba. Con límites de error, la falla queda encerrada en su panel y el resto sigue andando. Con `Suspense`, cada parte espera lo suyo y la pantalla nunca se congela entera.

### Errores habituales

**Toda la pantalla en blanco.** Una pieza falló al dibujarse y no había ningún límite de error arriba.

**Troll: la promesa creada al dibujar.** `use(fetch(…))` adentro de la pieza pide sin fin. La promesa se crea una vez, afuera.

**El escudo que no atrapa.** Un error en un `onClick` o en un efecto no lo atrapa el límite: va con `try`/`catch`.

**Ogro: falta `override`.** En la clase del escudo, `state` y `render` reemplazan a los de `Component`: el TypeScript de la caja pide `override` adelante.

**Un `Suspense` sin `fallback`.** Mientras espera, no se ve nada.

### Referencias

- [Capturar errores con un límite de error](https://es.react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary) (en castellano).
- [`<Suspense>`](https://es.react.dev/reference/react/Suspense), [`use`](https://es.react.dev/reference/react/use) y [`lazy`](https://es.react.dev/reference/react/lazy) (en castellano).

### Micro-misión R05-N05-P1 · El primer escudo

```meta
lugar: El Borde, bajo la lluvia de drones
personajes: Vex, Gheco, Onda
criatura: troll
carta: Límite de error | <Escudo><Dron /></Escudo> · si lo de adentro falla al dibujarse, se ve el aviso · lo de afuera sigue
recompensa: xp 10, oro 10
```

#### Escena
Un dron sin señal se apaga en el aire, y con él se apaga **todo** el Borde: el mapa, los carteles, todo. Onda ya armó un escudo (la clase `Escudo`), pero nadie lo puso alrededor del dron.

#### Gheco sugiere
Un límite de error envuelve a lo que puede fallar:

```tsx
<Escudo>
  <Dron />
</Escudo>
```

Si `Dron` falla, se ve el aviso del escudo, y `Mapa`, que está afuera, sigue.

Un **límite de error** (en inglés, *error boundary*) es una pieza que atrapa los errores de las de adentro. `Escudo` ya está escrito y es la única pieza que todavía se escribe como **clase** (`class Escudo extends Component`), la forma vieja de React. No hace falta entenderla entera: `getDerivedStateFromError` anota que hubo un error, y `render` («dibujar») muestra el aviso o los `children`.

#### Desafío
Poné el escudo alrededor del dron.

#### Pasos
1. Tocá **Ejecutar**: no se ve nada, ni siquiera el mapa.
2. En `Borde`, envolvé `<Dron />` con `<Escudo>` y `</Escudo>`.
3. Tocá **Ejecutar**. Tienen que verse el aviso del escudo y el mapa.

#### Estado
```
.caido
.mapa
```

#### Código inicial
```tsx
import { Component, type ReactNode } from 'react';

type Props = { children: ReactNode };
type Estado = { error: Error | null };

class Escudo extends Component<Props, Estado> {
  override state: Estado = { error: null };

  static getDerivedStateFromError(error: Error): Estado {
    return { error };
  }

  override render() {
    if (this.state.error) return <p className="caido">Dron caído: {this.state.error.message}</p>;
    return this.props.children;
  }
}

function Dron(): ReactNode {
  throw new Error('sin señal');
}

function Mapa() {
  return <p className="mapa">El mapa del Borde</p>;
}

export default function Borde() {
  return (
    <main>
      <Dron />
      <Mapa />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.caido: Dron caído: sin señal
.mapa: El mapa del Borde
```

#### Solución
```tsx
import { Component, type ReactNode } from 'react';

type Props = { children: ReactNode };
type Estado = { error: Error | null };

class Escudo extends Component<Props, Estado> {
  override state: Estado = { error: null };

  static getDerivedStateFromError(error: Error): Estado {
    return { error };
  }

  override render() {
    if (this.state.error) return <p className="caido">Dron caído: {this.state.error.message}</p>;
    return this.props.children;
  }
}

function Dron(): ReactNode {
  throw new Error('sin señal');
}

function Mapa() {
  return <p className="mapa">El mapa del Borde</p>;
}

export default function Borde() {
  return (
    <main>
      <Escudo>
        <Dron />
      </Escudo>
      <Mapa />
    </main>
  );
}
```

#### Al superarla
Un escudo de vidrio se cierra alrededor del dron caído: adentro, un cartelito dice *Dron caído: sin señal*. Afuera, el mapa del Borde se vuelve a encender. —Eso —dice Onda, con un suspiro—. Que se caiga solo.

#### Imagen
- Un dron chiquito de vidrio apagado, encerrado en una burbuja-escudo de luz con un cartelito *Dron caído*; alrededor, los carteles del Borde encendidos.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes) suspira aliviada.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian) con la mano extendida hacia la burbuja; Gheco.

### Micro-misión R05-N05-P2 · Un escudo por dron

```meta
lugar: El Borde, bajo la lluvia de drones
personajes: Vex, Gheco, Onda
carta: Dónde va cada escudo | un escudo para todo: si falla uno, desaparecen todos · un escudo por parte: los demás siguen
recompensa: xp 10, oro 10
```

#### Escena
Llegan tres drones con carteles. Onda puso **un** escudo alrededor de los tres. Cuando uno se apaga, el escudo tapa a los tres, aunque dos andaban bien.

#### Gheco sugiere
Un escudo tapa **todo** lo que tiene adentro. Para que cada dron se caiga solo, cada uno necesita **su** escudo:

```tsx
<Escudo><Dron nombre="Norte" /></Escudo>
<Escudo><Dron nombre="Sur" /></Escudo>
```

#### Desafío
Dale un escudo a cada dron.

#### Pasos
1. Tocá **Ejecutar**: se ve un solo aviso y ningún dron.
2. Sacá el `<Escudo>` que envuelve a los tres.
3. Envolvé **cada** `<Dron … />` con su propio `<Escudo>`.
4. Tocá **Ejecutar**. Tienen que verse dos drones y un aviso.

#### Estado
```
.dron
.caido
```

#### Código inicial
```tsx
import { Component, type ReactNode } from 'react';

type Props = { children: ReactNode };
type Estado = { error: Error | null };

class Escudo extends Component<Props, Estado> {
  override state: Estado = { error: null };

  static getDerivedStateFromError(error: Error): Estado {
    return { error };
  }

  override render() {
    if (this.state.error) return <p className="caido">Dron caído: {this.state.error.message}</p>;
    return this.props.children;
  }
}

function Dron({ nombre }: { nombre: string }) {
  if (nombre === 'Este') throw new Error(`el dron ${nombre} perdió la señal`);
  return <p className="dron">Dron {nombre}: transmitiendo</p>;
}

export default function Borde() {
  return (
    <main>
      <Escudo>
        <Dron nombre="Norte" />
        <Dron nombre="Este" />
        <Dron nombre="Sur" />
      </Escudo>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.dron: Dron Norte: transmitiendo
.dron: Dron Sur: transmitiendo
.caido: Dron caído: el dron Este perdió la señal
```

#### Solución
```tsx
import { Component, type ReactNode } from 'react';

type Props = { children: ReactNode };
type Estado = { error: Error | null };

class Escudo extends Component<Props, Estado> {
  override state: Estado = { error: null };

  static getDerivedStateFromError(error: Error): Estado {
    return { error };
  }

  override render() {
    if (this.state.error) return <p className="caido">Dron caído: {this.state.error.message}</p>;
    return this.props.children;
  }
}

function Dron({ nombre }: { nombre: string }) {
  if (nombre === 'Este') throw new Error(`el dron ${nombre} perdió la señal`);
  return <p className="dron">Dron {nombre}: transmitiendo</p>;
}

export default function Borde() {
  return (
    <main>
      <Escudo><Dron nombre="Norte" /></Escudo>
      <Escudo><Dron nombre="Este" /></Escudo>
      <Escudo><Dron nombre="Sur" /></Escudo>
    </main>
  );
}
```

#### Al superarla
Tres burbujas, tres drones. El del Este se apaga dentro de la suya; el del Norte y el del Sur siguen transmitiendo como si nada. Onda cuenta con los dedos: —Dos de tres. Mucho mejor que cero de tres.

#### Imagen
- Tres drones de vidrio, cada uno en su burbuja-escudo: dos brillan transmitiendo, uno está apagado con un cartelito.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes) cuenta con los dedos.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R05-N05-P3 · Esperar la señal

```meta
lugar: El Borde, bajo la lluvia de drones
personajes: Vex, Gheco, Ohm
carta: use y Suspense | const heroes = use(promesa) · espera a que se cumpla · <Suspense fallback={…}> muestra algo mientras tanto
recompensa: xp 15, monedas 3
```

#### Escena
Ohm trae un dron que **no** está roto: solo tarda. Trae la lista de héroes del Puerto. La promesa ya está pedida y el `Suspense` ya está puesto, pero la pieza no la usa.

#### Gheco sugiere
`use` («usar») espera a que la promesa se cumpla y devuelve lo que trae. Mientras tanto, el `Suspense` («suspenso») muestra su `fallback` («plan B»), por ejemplo un *Cargando…*:

```tsx
const heroes: Heroe[] = use(promesaHeroes);
```

#### Desafío
Usá la promesa en la lista.

#### Pasos
1. Agregá `use` al `import` de `'react'`.
2. En `Lista`, cambiá `const heroes: Heroe[] = [];` por `const heroes: Heroe[] = use(promesaHeroes);`.
3. Tocá **Ejecutar**. Primero tiene que esperar (sale en la salida) y después mostrar los `4` héroes.

#### Estado
```
li #
```

#### Código inicial
```tsx
import { Suspense } from 'react';

type Heroe = { nombre: string; region: string; nivel: number };

const promesaHeroes: Promise<Heroe[]> = fetch('/puerto/heroes').then((res) => res.json());

function Espera() {
  console.log('Esperando la señal…');
  return <p>Esperando la señal…</p>;
}

function Lista() {
  const heroes: Heroe[] = [];
  return <ul>{heroes.map((h) => <li key={h.nombre}>{h.nombre}</li>)}</ul>;
}

export default function Antena() {
  return (
    <Suspense fallback={<Espera />}>
      <Lista />
    </Suspense>
  );
}
```

#### Salida esperada
```
Esperando la señal…
── Estado ──
li #: 4
```

#### Solución
```tsx
import { Suspense, use } from 'react';

type Heroe = { nombre: string; region: string; nivel: number };

const promesaHeroes: Promise<Heroe[]> = fetch('/puerto/heroes').then((res) => res.json());

function Espera() {
  console.log('Esperando la señal…');
  return <p>Esperando la señal…</p>;
}

function Lista() {
  const heroes: Heroe[] = use(promesaHeroes);
  return <ul>{heroes.map((h) => <li key={h.nombre}>{h.nombre}</li>)}</ul>;
}

export default function Antena() {
  return (
    <Suspense fallback={<Espera />}>
      <Lista />
    </Suspense>
  );
}
```

#### Al superarla
El dron de Ohm zumba un rato con un cartelito de *Esperando la señal…*, y cuando la señal llega, se despliega la lista de héroes. Ni un estado, ni un efecto. —A los que tardan, se los espera —dice Ohm, y barre una chispa del suelo.

#### Imagen
- Un dron de vidrio con un cartelito *Esperando la señal…* que se transforma en una lista de cuatro nombres.
- Ohm (robot bajito de latón gastado, un ojo ámbar, ruedas, escoba de luz) mira con paciencia.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R05-N05-P4 · El dron que pregunta sin parar

```meta
lugar: El Borde, bajo la lluvia de drones
personajes: Vex, Gheco, Ohm
criatura: troll
carta: La promesa, una vez | use(fetch(…)) adentro de la pieza crea otra promesa en cada dibujo · pide sin fin · la promesa va afuera
recompensa: xp 15, monedas 3
```

#### Escena
Un dron le pregunta al Puerto por los héroes. Y otra vez. Y otra. Y otra. La antena se recalienta: el dron pregunta **sin parar**.

#### Gheco sugiere
Cada vez que React dibuja `Lista`, `pedir()` crea **otra** promesa; React espera, vuelve a dibujar, crea otra… La promesa se crea **una vez**, afuera de la pieza:

```tsx
const promesaHeroes = pedir();          // afuera: una sola vez

function Lista() {
  const heroes = use(promesaHeroes);
```

#### Desafío
Hacé que el dron pregunte una sola vez.

#### Pasos
1. Tocá **Ejecutar**: en los pedidos, `/puerto/heroes` se repite una y otra vez.
2. Antes de `function Lista`, escribí `const promesaHeroes = pedir();`.
3. En `Lista`, cambiá `use(pedir())` por `use(promesaHeroes)`.
4. Tocá **Ejecutar**. Tiene que haber **un** pedido y `4` héroes.

#### Estado
```
li #
pedidos
```

#### Código inicial
```tsx
import { Suspense, use } from 'react';

type Heroe = { nombre: string; region: string; nivel: number };

function pedir(): Promise<Heroe[]> {
  return fetch('/puerto/heroes').then((res) => res.json());
}

function Lista() {
  const heroes = use(pedir());
  return <ul>{heroes.map((h) => <li key={h.nombre}>{h.nombre}</li>)}</ul>;
}

export default function Antena() {
  return (
    <Suspense fallback={<p>Esperando la señal…</p>}>
      <Lista />
    </Suspense>
  );
}
```

#### Salida esperada
```
── Estado ──
li #: 4
pedidos: GET /puerto/heroes → 200
```

#### Solución
```tsx
import { Suspense, use } from 'react';

type Heroe = { nombre: string; region: string; nivel: number };

function pedir(): Promise<Heroe[]> {
  return fetch('/puerto/heroes').then((res) => res.json());
}

const promesaHeroes = pedir();

function Lista() {
  const heroes = use(promesaHeroes);
  return <ul>{heroes.map((h) => <li key={h.nombre}>{h.nombre}</li>)}</ul>;
}

export default function Antena() {
  return (
    <Suspense fallback={<p>Esperando la señal…</p>}>
      <Lista />
    </Suspense>
  );
}
```

#### Al superarla
El dron pregunta una vez, recibe la respuesta y se calla. La antena deja de echar humo. Un troll de estática, que se alimentaba de las preguntas repetidas, se queda sin comida y se desinfla.

#### Imagen
- Una antena humeante que se enfría; un dron tranquilo con una lista de cuatro nombres.
- Un troll de estática desinflándose como un globo.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian), Ohm (robot bajito de latón, un ojo ámbar, escoba de luz) y Gheco.

### Micro-misión R05-N05-P5 · La promesa rota

```meta
lugar: El Borde, bajo la lluvia de drones
personajes: Vex, Gheco, Onda
carta: Suspense y escudo juntos | si la promesa falla, el error sube al límite de error más cercano · <Escudo><Suspense>…</Suspense></Escudo>
recompensa: xp 15, monedas 4
```

#### Escena
Un dron trae una promesa de la torre de la grúa… y la promesa **falla**. Como no hay escudo, el error se lleva todo el Borde.

#### Gheco sugiere
Si la promesa de `use` falla, el error sube como cualquier error al dibujar: hasta el **límite de error** más cercano. Envolvé el `Suspense` con el escudo:

```tsx
<Escudo>
  <Suspense fallback={…}>
    <Grua />
  </Suspense>
</Escudo>
```

#### Desafío
Protegé el panel de la grúa con un escudo.

#### Pasos
1. Tocá **Ejecutar**: se cae todo, también el mapa.
2. En `Borde`, envolvé el `<Suspense>…</Suspense>` con `<Escudo>` y `</Escudo>`.
3. Tocá **Ejecutar**. Tienen que verse el aviso de la grúa y el mapa.

#### Estado
```
.caido
.mapa
```

#### Código inicial
```tsx
import { Component, Suspense, use, type ReactNode } from 'react';

type Props = { children: ReactNode };
type Estado = { error: Error | null };

class Escudo extends Component<Props, Estado> {
  override state: Estado = { error: null };

  static getDerivedStateFromError(error: Error): Estado {
    return { error };
  }

  override render() {
    if (this.state.error) return <p className="caido">Dron caído: {this.state.error.message}</p>;
    return this.props.children;
  }
}

async function pedir(ruta: string) {
  const res = await fetch(ruta);
  const datos = await res.json();
  if (!res.ok) throw new Error(datos.error);
  return datos;
}

const promesaGrua: Promise<{ mensaje: string }> = pedir('/puerto/error');

function Grua() {
  const datos = use(promesaGrua);
  return <p>{datos.mensaje}</p>;
}

export default function Borde() {
  return (
    <main>
      <Suspense fallback={<p>Esperando a la grúa…</p>}>
        <Grua />
      </Suspense>
      <p className="mapa">El mapa del Borde</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.caido: Dron caído: Se cayó una grúa en el muelle. Probá más tarde.
.mapa: El mapa del Borde
```

#### Solución
```tsx
import { Component, Suspense, use, type ReactNode } from 'react';

type Props = { children: ReactNode };
type Estado = { error: Error | null };

class Escudo extends Component<Props, Estado> {
  override state: Estado = { error: null };

  static getDerivedStateFromError(error: Error): Estado {
    return { error };
  }

  override render() {
    if (this.state.error) return <p className="caido">Dron caído: {this.state.error.message}</p>;
    return this.props.children;
  }
}

async function pedir(ruta: string) {
  const res = await fetch(ruta);
  const datos = await res.json();
  if (!res.ok) throw new Error(datos.error);
  return datos;
}

const promesaGrua: Promise<{ mensaje: string }> = pedir('/puerto/error');

function Grua() {
  const datos = use(promesaGrua);
  return <p>{datos.mensaje}</p>;
}

export default function Borde() {
  return (
    <main>
      <Escudo>
        <Suspense fallback={<p>Esperando a la grúa…</p>}>
          <Grua />
        </Suspense>
      </Escudo>
      <p className="mapa">El mapa del Borde</p>
    </main>
  );
}
```

#### Al superarla
La promesa de la grúa se rompe, pero esta vez se rompe adentro de su burbuja: el cartelito dice que se cayó una grúa en el muelle, y el mapa del Borde sigue encendido. —Suspense para lo que tarda, escudo para lo que falla —repite Onda, como quien aprende una canción.

#### Imagen
- Una burbuja-escudo con un dron apagado y un cartelito sobre la grúa caída; al lado, el mapa del Borde encendido.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes) tararea.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R05-N05-P6 · El tablero de los drones

```meta
lugar: La cabina del Correo al Puerto
personajes: Vex, Gheco, Onda, Ohm
carta: Lo que tarda y lo que falla | un Escudo y un Suspense por panel · use con la promesa afuera · lo que anda, anda
recompensa: xp 20, oro 15
```

#### Escena
Onda arma un tablero en la cabina con **dos paneles**: los héroes del Puerto y el estado de la grúa. Uno anda y el otro no, pero hoy no se sabe cuál. El tablero tiene que aguantar cualquiera de los dos.

#### Gheco sugiere
Cada panel con **su** escudo y **su** Suspense:

```tsx
<Escudo>
  <Suspense fallback={<p>Esperando a los héroes…</p>}>
    <Heroes />
  </Suspense>
</Escudo>
```

Las promesas, afuera de las piezas. Y en cada panel, `use`.

#### Desafío
Armá los dos paneles del tablero.

#### Pasos
1. Afuera de las piezas, creá `promesaHeroes` con `pedir('/puerto/heroes')` y `promesaGrua` con `pedir('/puerto/error')`.
2. En `Heroes` y en `Grua`, usá `use` con su promesa.
3. En `Tablero`, poné cada panel en su `Escudo` y su `Suspense`.
4. Tocá **Ejecutar**. Tienen que verse los `4` héroes y el aviso de la grúa.

#### Estado
```
li #
.caido
```

#### Código inicial
```tsx
import { Component, Suspense, use, type ReactNode } from 'react';

type Props = { children: ReactNode };
type Estado = { error: Error | null };

class Escudo extends Component<Props, Estado> {
  override state: Estado = { error: null };

  static getDerivedStateFromError(error: Error): Estado {
    return { error };
  }

  override render() {
    if (this.state.error) return <p className="caido">Panel caído: {this.state.error.message}</p>;
    return this.props.children;
  }
}

type Heroe = { nombre: string; region: string; nivel: number };

async function pedir(ruta: string) {
  const res = await fetch(ruta);
  const datos = await res.json();
  if (!res.ok) throw new Error(datos.error);
  return datos;
}

function Heroes() {
  const heroes: Heroe[] = [];
  return <ul>{heroes.map((h) => <li key={h.nombre}>{h.nombre}</li>)}</ul>;
}

function Grua() {
  const datos = { mensaje: '' };
  return <p>{datos.mensaje}</p>;
}

export default function Tablero() {
  return (
    <main>
      <Heroes />
      <Grua />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
li #: 4
.caido: Panel caído: Se cayó una grúa en el muelle. Probá más tarde.
```

#### Solución
```tsx
import { Component, Suspense, use, type ReactNode } from 'react';

type Props = { children: ReactNode };
type Estado = { error: Error | null };

class Escudo extends Component<Props, Estado> {
  override state: Estado = { error: null };

  static getDerivedStateFromError(error: Error): Estado {
    return { error };
  }

  override render() {
    if (this.state.error) return <p className="caido">Panel caído: {this.state.error.message}</p>;
    return this.props.children;
  }
}

type Heroe = { nombre: string; region: string; nivel: number };

async function pedir(ruta: string) {
  const res = await fetch(ruta);
  const datos = await res.json();
  if (!res.ok) throw new Error(datos.error);
  return datos;
}

const promesaHeroes: Promise<Heroe[]> = pedir('/puerto/heroes');
const promesaGrua: Promise<{ mensaje: string }> = pedir('/puerto/error');

function Heroes() {
  const heroes = use(promesaHeroes);
  return <ul>{heroes.map((h) => <li key={h.nombre}>{h.nombre}</li>)}</ul>;
}

function Grua() {
  const datos = use(promesaGrua);
  return <p>{datos.mensaje}</p>;
}

export default function Tablero() {
  return (
    <main>
      <Escudo>
        <Suspense fallback={<p>Esperando a los héroes…</p>}>
          <Heroes />
        </Suspense>
      </Escudo>
      <Escudo>
        <Suspense fallback={<p>Esperando a la grúa…</p>}>
          <Grua />
        </Suspense>
      </Escudo>
    </main>
  );
}
```

#### Al superarla
El tablero de la cabina aguanta: el panel de los héroes muestra a los cuatro, y el de la grúa muestra su aviso, cada uno en su burbuja. Ohm asiente, despacio. —Así se construye para el mundo de afuera: esperando que algo falle.

Afuera, la nube de drones se junta en el cielo, cada vez más apretada, hasta formar una sola figura enorme que zumba sobre el Borde.

#### Imagen
- El tablero de la cabina con dos paneles en burbujas: uno con cuatro nombres, otro con un aviso de grúa caída.
- Por la ventana, la nube de drones juntándose en una figura enorme y zumbante sobre las antenas.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian), Onda, Ohm (robot bajito de latón, un ojo ámbar) y Gheco.

## R05-N06 · Una ciudad para todos: accesibilidad

```meta
tipo: tema
padre: R05-N05
precio: 10
criatura: goblin
temas: react.accesibilidad
usa: html.semantica, react.refs, react.formularios
```

### Crónica

Mientras los drones se juntan en el cielo, a la cabina del Correo llega **Amancio**, un señor mayor con bastón blanco y anteojos oscuros. Viene del Puerto, y con él, un perro guía de cristal que olfatea los carteles.

—Me dijeron que Prismalia tiene los carteles más lindos del mundo —dice Amancio, sonriendo—. Yo no los veo. Los **escucho**: mi lector de pantalla me lee lo que dicen. Pero acá… —toca el teclado de la cabina— …acá hay botones que no son botones, fotos sin nombre y avisos que cambian sin decir nada. Para mí, la mitad de la ciudad está apagada.

Vex lo mira en silencio. Después mira sus propias manos de vitral, que hace poco estaban apagadas. —Entonces hay que encenderla para todos —dice.

### Objetivos

- Entender qué es la **accesibilidad**: que la app sirva también para quien usa lector de pantalla, solo teclado, o ve poco.
- Usar los elementos **de verdad**: `<button>` para lo que se toca, no un `<div>` con `onClick`.
- Darle nombre a lo que no tiene texto: `alt` en las imágenes, `aria-label` en los botones con ícono.
- Unir cada etiqueta con su campo con `htmlFor`.
- Hacer que un aviso que cambia **se lea**: `role="status"`.
- **Mover el foco** a donde hace falta con `useRef`.

### Antes de empezar

- R03-N03 (`useRef`).
- El HTML semántico y los textos alternativos se explican en los Talleres (HTML y CSS), R01 y R05: `header`, `nav`, `main`, `alt`, las etiquetas de los formularios. Acá se ve lo que cambia con React y lo que aparece cuando la pantalla cambia sin recargar.

### Explicación

#### Quién usa tu app
- Quien **no ve** usa un **lector de pantalla**: lee en voz alta cada elemento, su **rol** (botón, enlace, campo) y su **nombre**.
- Quien no puede usar el mouse anda con el **teclado**: `Tab` para pasar de un elemento al siguiente, `Enter` o `Espacio` para tocar.
- Quien ve poco agranda la letra y necesita buen contraste.

El HTML bien usado resuelve casi todo eso **solo**. Lo que React suma es una trampa: como se puede poner `onClick` en cualquier cosa, es fácil hacer «botones» que no son botones.

#### Un botón es un `<button>`
```tsx
<div onClick={encender}>Encender</div>      // ✗ no se llega con Tab, no anda con Enter, el lector no dice «botón»
<button onClick={encender}>Encender</button> // ✓ todo eso, gratis
```

#### Darle nombre a lo que no tiene texto
```tsx
<img src="/mapa.png" alt="Mapa del Borde con las antenas" />   // una imagen que informa
<img src="/brillo.png" alt="" />                                // una decorativa: alt vacío, el lector la saltea
<button aria-label="Cerrar">✕</button>                          // un botón con ícono
```

#### Etiquetas: `htmlFor`
En JSX, `for` se escribe **`htmlFor`** (`for` es una palabra de JavaScript):

```tsx
<label htmlFor="nombre">Nombre</label>
<input id="nombre" />
```
Al tocar la etiqueta se enfoca el campo, y el lector dice «Nombre, campo de texto». (También se puede poner el `<input>` **adentro** del `<label>`.)

#### Los avisos que cambian
En una app de React, la pantalla cambia **sin recargar**: un «Enviado», un error. Quien ve lo nota; el lector de pantalla, no. Un aviso con `role="status"` se lee solo cuando cambia:

```tsx
<p role="status">{aviso}</p>
```
(Para errores urgentes, `role="alert"`.)

#### Mover el foco
Cuando se abre algo nuevo (un panel, un formulario), quien usa el teclado quedó en el botón de abrir. Llevá el foco al lugar nuevo:

```tsx
const campo = useRef<HTMLInputElement>(null);

useEffect(() => {
  if (abierto) campo.current?.focus();
}, [abierto]);

{abierto && <input ref={campo} id="mensaje" />}
```

#### En la caja
`#### Estado` puede pedir atributos (`img @alt`, `label @for`, `button @aria-label`, `.aviso @role`) y `foco`, que dice dónde quedó el foco (`input#mensaje`). Las herramientas de verdad para revisar accesibilidad (Lighthouse, axe) están en las referencias.

### Código de ejemplo

```tsx
import { useEffect, useRef, useState } from 'react';

export default function Cabina() {
  const [abierto, setAbierto] = useState(false);
  const [aviso, setAviso] = useState('');
  const campo = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (abierto) campo.current?.focus();
  }, [abierto]);

  return (
    <main>
      <img src="/img/cabina.png" alt="La cabina del Correo al Puerto" />
      <button onClick={() => setAbierto(true)}>Escribir al Puerto</button>
      {abierto && (
        <form action={() => { setAviso('Mensaje enviado'); setAbierto(false); }}>
          <label htmlFor="mensaje">Mensaje</label>
          <input id="mensaje" name="mensaje" ref={campo} />
          <button>Enviar</button>
          <button type="button" aria-label="Cerrar" onClick={() => setAbierto(false)}>✕</button>
        </form>
      )}
      <p role="status">{aviso}</p>
    </main>
  );
}
```

### ¿Para qué sirve?

Mucha gente usa la computadora o el celular con un lector de pantalla, solo con el teclado o con la letra muy grande. Una app accesible la puede usar todo el mundo. Además, lo accesible suele ser **más fácil de probar**: las pruebas del próximo nodo buscan los elementos igual que un lector de pantalla, por su rol y su nombre.

### Errores habituales

**Goblin: `for` en un `<label>`.** En JSX es `htmlFor`. TypeScript te lo dice: *¿Quería decir "htmlFor"?*

**El `<div>` con `onClick`.** No se llega con `Tab`, no anda con `Enter` y el lector no dice que es un botón. Usá `<button>`.

**Una imagen sin `alt`.** El lector lee el nombre del archivo. Si la imagen es solo decoración, `alt=""`.

**Un botón con solo un ícono.** `✕` no dice nada: `aria-label="Cerrar"`.

**El aviso mudo.** Si cambia sin recargar, el lector no se entera: `role="status"`.

### Referencias

- [Accesibilidad en React](https://legacy.reactjs.org/docs/accessibility.html) (en inglés).
- [Accesibilidad en MDN](https://developer.mozilla.org/es/docs/Learn_web_development/Core/Accessibility) (en castellano).
- [axe DevTools](https://www.deque.com/axe/devtools/) y [Lighthouse](https://developer.chrome.com/docs/lighthouse/overview?hl=es) para revisar una página (en inglés y en castellano).

### Micro-misión R05-N06-P1 · El botón que no era botón

```meta
lugar: La cabina del Correo al Puerto
personajes: Vex, Gheco, Amancio
criatura: goblin
carta: Un botón es un <button> | <button onClick={…}> se alcanza con Tab, anda con Enter y el lector dice «botón» · un <div> no
recompensa: xp 10, oro 10
```

#### Escena
Amancio busca con el teclado el botón para encender la luz de la cabina. Aprieta `Tab`, `Tab`, `Tab`… y nunca llega: el «botón» es un `<div>` con `onClick`.

#### Gheco sugiere
Lo que se toca es un `<button>`. Con el `<div>`, el teclado no llega y el **lector de pantalla** (el programa que le lee la página en voz alta a quien no ve) no sabe que se puede tocar:

```tsx
<button onClick={encender}>Encender la luz</button>
```

#### Desafío
Cambiá el `<div>` por un `<button>`.

#### Pasos
1. Cambiá `<div className="boton" onClick={encender}>` por `<button onClick={encender}>`.
2. Cambiá el `</div>` de cierre por `</button>`.
3. Tocá **Ejecutar**. El botón tiene que encender la luz.

#### Eventos
```
click button "Encender la luz"
```

#### Estado
```
button #
.luz
```

#### Código inicial
```tsx
import { useState } from 'react';

export default function Cabina() {
  const [luz, setLuz] = useState(false);

  function encender() {
    setLuz(true);
  }

  return (
    <main>
      <div className="boton" onClick={encender}>Encender la luz</div>
      <p className="luz">{luz ? 'Luz encendida' : 'Luz apagada'}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
button #: 1
.luz: Luz encendida
```

#### Solución
```tsx
import { useState } from 'react';

export default function Cabina() {
  const [luz, setLuz] = useState(false);

  function encender() {
    setLuz(true);
  }

  return (
    <main>
      <button onClick={encender}>Encender la luz</button>
      <p className="luz">{luz ? 'Luz encendida' : 'Luz apagada'}</p>
    </main>
  );
}
```

#### Al superarla
Amancio aprieta `Tab` y su lector dice: *«Encender la luz, botón»*. Aprieta `Enter`, y la luz de la cabina se enciende. —Ahora sí —dice, y le rasca la cabeza al perro de cristal.

#### Imagen
- La cabina del Correo con la luz encendida; un botón de luz bien visible.
- Amancio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) con la mano en el teclado; a su lado, un perro guía de cristal con arnés.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R05-N06-P2 · Las fotos sin nombre

```meta
lugar: La cabina del Correo al Puerto
personajes: Vex, Gheco, Amancio
carta: alt | alt="…" dice qué muestra una imagen que informa · alt="" para la que es solo decoración: el lector la saltea
recompensa: xp 10, oro 10
```

#### Escena
El lector de Amancio llega a la primera imagen de la cabina y dice: *«mapa-borde-v2-final.png»*. Después, a la segunda: *«brillo.png»*.

#### Gheco sugiere
Una imagen que **informa** dice qué muestra en su `alt`. Una que es solo **decoración** lleva `alt=""`, y el lector la saltea:

```tsx
<img src="/img/mapa-borde.png" alt="Mapa del Borde con las antenas" />
<img src="/img/brillo.png" alt="" />
```

#### Desafío
Dale su `alt` a cada imagen.

#### Pasos
1. Al mapa, agregale `alt="Mapa del Borde con las antenas"`.
2. Al brillo, que es solo decoración, agregale `alt=""`.
3. Tocá **Ejecutar**.

#### Estado
```
img @alt
```

#### Código inicial
```tsx
export default function Cabina() {
  return (
    <main>
      <img src="/img/mapa-borde.png" />
      <img src="/img/brillo.png" />
      <p>Bienvenidos al Borde de Prismalia</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
img @alt: Mapa del Borde con las antenas
img @alt: (vacío)
```

#### Solución
```tsx
export default function Cabina() {
  return (
    <main>
      <img src="/img/mapa-borde.png" alt="Mapa del Borde con las antenas" />
      <img src="/img/brillo.png" alt="" />
      <p>Bienvenidos al Borde de Prismalia</p>
    </main>
  );
}
```

#### Al superarla
El lector de Amancio dice: *«Imagen: mapa del Borde con las antenas»*, y saltea el brillo. Amancio sonríe: —Ahora sé dónde estoy parado.

#### Imagen
- Un mapa de luz del Borde con sus antenas, y un brillo decorativo al costado.
- Amancio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) escucha con atención; el perro guía de cristal mira el mapa.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R05-N06-P3 · La etiqueta suelta

```meta
lugar: La cabina del Correo al Puerto
personajes: Vex, Gheco, Amancio
criatura: goblin
carta: htmlFor | <label htmlFor="nombre"> une la etiqueta con el campo de id="nombre" · en JSX no es for
recompensa: xp 15, monedas 3
```

#### Escena
Onda escribió un formulario para firmar el libro de visitas de la cabina… y no enciende: un goblin se metió en la etiqueta.

#### Gheco sugiere
En JSX, el `for` de las etiquetas se escribe **`htmlFor`** (`for` es una palabra de JavaScript). TypeScript hasta te lo sugiere: *¿Quería decir "htmlFor"?*

```tsx
<label htmlFor="firma">Tu nombre</label>
<input id="firma" />
```

#### Desafío
Arreglá la etiqueta.

#### Pasos
1. Tocá **Ejecutar**: lee el error del goblin.
2. Cambiá `for="firma"` por `htmlFor="firma"`.
3. Tocá **Ejecutar**.

#### Estado
```
label @for
```

#### Código inicial
```tsx
export default function Libro() {
  return (
    <form>
      <label for="firma">Tu nombre</label>
      <input id="firma" name="firma" />
      <button>Firmar</button>
    </form>
  );
}
```

#### Salida esperada
```
── Estado ──
label @for: firma
```

#### Solución
```tsx
export default function Libro() {
  return (
    <form>
      <label htmlFor="firma">Tu nombre</label>
      <input id="firma" name="firma" />
      <button>Firmar</button>
    </form>
  );
}
```

#### Al superarla
Amancio llega al campo y su lector dice: *«Tu nombre, campo de texto»*. Firma el libro de visitas con letra grande y torcida, y se ríe: —La primera firma de un ciego en Prismalia. Que no sea la última.

#### Imagen
- Un libro de visitas de luz en la cabina, con una firma grande y torcida.
- Amancio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) con una lapicera de luz; el perro guía de cristal sentado.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian), Gheco y un goblin de estática que se escapa.

### Micro-misión R05-N06-P4 · El botón de la cruz

```meta
lugar: La cabina del Correo al Puerto
personajes: Vex, Gheco, Amancio
carta: aria-label | <button aria-label="Cerrar">✕</button> · el nombre de un botón que solo tiene un ícono
recompensa: xp 15, monedas 3
```

#### Escena
El panel de avisos de la cabina tiene un botón para cerrarlo: una cruz, `✕`. El lector de Amancio dice: *«botón, multiplicación»*.

#### Gheco sugiere
Un botón con solo un ícono necesita un **nombre** para el lector: `aria-label`. Los atributos `aria-…` son los que le explican la página al lector de pantalla.

```tsx
<button aria-label="Cerrar">✕</button>
```

#### Desafío
Dale nombre al botón de la cruz.

#### Pasos
1. Al botón `✕`, agregale `aria-label="Cerrar el aviso"`.
2. Tocá **Ejecutar**. La prueba toca el botón **por su nombre**: si lo encuentra, cierra el aviso.

#### Eventos
```
click button "Cerrar el aviso"
```

#### Estado
```
p
```

#### Código inicial
```tsx
import { useState } from 'react';

export default function Avisos() {
  const [visible, setVisible] = useState(true);

  if (!visible) return <p>Sin avisos</p>;

  return (
    <section>
      <p className="aviso">Los drones llegan al Borde</p>
      <button onClick={() => setVisible(false)}>✕</button>
    </section>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Sin avisos
```

#### Solución
```tsx
import { useState } from 'react';

export default function Avisos() {
  const [visible, setVisible] = useState(true);

  if (!visible) return <p>Sin avisos</p>;

  return (
    <section>
      <p className="aviso">Los drones llegan al Borde</p>
      <button aria-label="Cerrar el aviso" onClick={() => setVisible(false)}>✕</button>
    </section>
  );
}
```

#### Al superarla
El lector de Amancio dice: *«Cerrar el aviso, botón»*. Lo aprieta, y el aviso se cierra. —Una cruz es una cruz —dice—, pero un nombre es un nombre.

#### Imagen
- Un panel de aviso con una cruz de luz que se cierra; una etiqueta flotante, *Cerrar el aviso*, junto a la cruz.
- Amancio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) con el dedo en la tecla; el perro guía de cristal.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R05-N06-P5 · El aviso mudo

```meta
lugar: La cabina del Correo al Puerto
personajes: Vex, Gheco, Amancio
carta: role="status" | <p role="status">{aviso}</p> · el lector lo lee solo cuando cambia, sin mover el foco
recompensa: xp 15, monedas 4
```

#### Escena
Amancio manda un mensaje al Puerto y espera. Y espera. El cartel de la cabina ya dice *Enviado*, pero su lector no dijo nada: el aviso cambió en silencio.

#### Gheco sugiere
Un aviso que cambia sin recargar no lo lee nadie, salvo que tenga `role="status"`. `role` («rol») le dice al lector qué es cada cosa, y `status` es «aviso de estado»: entonces el lector lo dice solo cuando cambia.

```tsx
<p className="aviso" role="status">{aviso}</p>
```

#### Desafío
Hacé que el aviso se lea al cambiar.

#### Pasos
1. Al `<p className="aviso">`, agregale `role="status"`.
2. Tocá **Ejecutar**.

#### Eventos
```
click button "Enviar"
```

#### Estado
```
.aviso
.aviso @role
```

#### Código inicial
```tsx
import { useState } from 'react';

export default function Correo() {
  const [aviso, setAviso] = useState('');

  return (
    <main>
      <button onClick={() => setAviso('Mensaje enviado al Puerto')}>Enviar</button>
      <p className="aviso">{aviso}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.aviso: Mensaje enviado al Puerto
.aviso @role: status
```

#### Solución
```tsx
import { useState } from 'react';

export default function Correo() {
  const [aviso, setAviso] = useState('');

  return (
    <main>
      <button onClick={() => setAviso('Mensaje enviado al Puerto')}>Enviar</button>
      <p className="aviso" role="status">{aviso}</p>
    </main>
  );
}
```

#### Al superarla
Esta vez, apenas cambia el cartel, el lector de Amancio dice: *«Mensaje enviado al Puerto»*. Amancio levanta el pulgar. —Ahora la ciudad me habla.

#### Imagen
- El cartel de la cabina con *Mensaje enviado al Puerto*, y ondas de sonido de luz que salen de él.
- Amancio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) levanta el pulgar; el perro guía de cristal mueve la cola.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R05-N06-P6 · La cabina para todos

```meta
lugar: La cabina del Correo al Puerto
personajes: Vex, Gheco, Amancio, Onda
carta: Una cabina accesible | <button> de verdad · htmlFor · aria-label en el ícono · role="status" · el foco al campo nuevo con useRef
recompensa: xp 20, oro 15
```

#### Escena
Onda y Vex rearman la cabina entera para Amancio: un botón para escribir, que abre el formulario y **lleva el foco** al campo; la etiqueta unida al campo; la cruz con nombre; y el aviso que se lee.

#### Gheco sugiere
Que sea **accesible** quiere decir que la pueda usar todo el mundo: con teclado, con lector de pantalla, sin ver bien. Juntá todo:
- `const campo = useRef<HTMLInputElement>(null);` y un efecto que, si `abierto`, haga `campo.current?.focus()`;
- `ref={campo}` en el `<input>`;
- `htmlFor` en la etiqueta, `aria-label` en la cruz y `role="status"` en el aviso.

#### Desafío
Hacé accesible la cabina.

#### Pasos
1. Importá `useEffect` y `useRef`, creá `campo` y el efecto que mueve el foco.
2. Poné `ref={campo}` en el `<input>`.
3. Cambiá `for` por `htmlFor`, agregale `aria-label="Cerrar"` a la cruz y `role="status"` al aviso.
4. Tocá **Ejecutar**. Al abrir, el foco tiene que quedar en el campo.

#### Eventos
```
click button "Escribir al Puerto"
```

#### Estado
```
foco
label @for
button[type=button] @aria-label
.aviso @role
```

#### Código inicial
```tsx
import { useState } from 'react';

export default function Cabina() {
  const [abierto, setAbierto] = useState(false);
  const [aviso, setAviso] = useState('');

  function enviar(datos: FormData) {
    setAviso(`Enviado: ${String(datos.get('mensaje'))}`);
    setAbierto(false);
  }

  return (
    <main>
      <button onClick={() => setAbierto(true)}>Escribir al Puerto</button>
      {abierto && (
        <form action={enviar}>
          <label for="mensaje">Mensaje</label>
          <input id="mensaje" name="mensaje" />
          <button>Enviar</button>
          <button type="button" onClick={() => setAbierto(false)}>✕</button>
        </form>
      )}
      <p className="aviso">{aviso}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
foco: input#mensaje
label @for: mensaje
button[type=button] @aria-label: Cerrar
.aviso @role: status
```

#### Solución
```tsx
import { useEffect, useRef, useState } from 'react';

export default function Cabina() {
  const [abierto, setAbierto] = useState(false);
  const [aviso, setAviso] = useState('');
  const campo = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (abierto) campo.current?.focus();
  }, [abierto]);

  function enviar(datos: FormData) {
    setAviso(`Enviado: ${String(datos.get('mensaje'))}`);
    setAbierto(false);
  }

  return (
    <main>
      <button onClick={() => setAbierto(true)}>Escribir al Puerto</button>
      {abierto && (
        <form action={enviar}>
          <label htmlFor="mensaje">Mensaje</label>
          <input id="mensaje" name="mensaje" ref={campo} />
          <button>Enviar</button>
          <button type="button" aria-label="Cerrar" onClick={() => setAbierto(false)}>✕</button>
        </form>
      )}
      <p className="aviso" role="status">{aviso}</p>
    </main>
  );
}
```

#### Al superarla
Amancio aprieta `Enter` sobre *Escribir al Puerto*, y su lector dice enseguida: *«Mensaje, campo de texto»*: el foco lo llevó solo. Escribe, envía, y el aviso se lee en voz alta. Amancio se queda un rato callado. —Hace años que no mandaba un mensaje solo —dice al fin—. Gracias, Vex.

Vex siente algo raro en el pecho: el Núcleo late más fuerte. Y en sus brazos, las líneas de neón del traje se encienden una por una, hasta los hombros.

#### Imagen
- La cabina del Correo, accesible: un formulario abierto con el campo enfocado (un borde de luz), una cruz con su nombre y un aviso que suena.
- Amancio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) emocionado; el perro guía de cristal apoyado en su pierna.
- Vex (androide de vitral con una luz en el centro del cuerpo, chaqueta obsidiana con ribetes cian) con las líneas de neón de los brazos encendiéndose hasta los hombros; Onda y Gheco.

## R05-N07 · Probar antes de subir: pruebas de componentes

```meta
tipo: tema
padre: R05-N06
precio: 10
criatura: slime
temas: react.pruebas
usa: cal.pruebas, react.accesibilidad, react.eventos, react.formularios
```

### Crónica

Después de la cabina, Onda los lleva al **Banco de Ensayos**: un galpón de vidrio al pie de las antenas, lleno de mesas con antenas chicas sujetas con pinzas. Sobre cada mesa hay una luz apagada.

—Acá pruebo cada arreglo antes de subirlo —explica Onda, cansada—. Toco, miro, anoto. Cuarenta antenas. Y cada vez que arreglo una cosa, se me rompe otra que ya había probado… y no me entero hasta que se cae allá arriba.

Vex mira las luces apagadas. —¿Y si las antenas se probaran **solas**? Cada vez que alguien toca algo, todas las pruebas de nuevo, en un segundo.

Zus da una vuelta en el aire, entusiasmado. Amancio, desde la puerta, golpea el piso con el bastón: —Y que prueben como yo: por lo que cada cosa **es** y lo que **dice**.

### Objetivos

- Entender qué es una **prueba automática**: código que revisa otro código, y se corre cada vez que algo cambia.
- Escribir pruebas con `describe`, `it` y `expect`, y leer lo que dicen cuando fallan.
- Dibujar una pieza con `render` y buscar adentro con `screen`, **por rol**, por etiqueta y por texto.
- Tocar y escribir como una persona con `userEvent`, esperando con `await`.
- Usar **espías** (`vi.fn`) para saber si una pieza avisó, y con qué.

### Antes de empezar

- R05-N06 (accesibilidad: roles, `htmlFor`, `aria-label`, `role="status"`): las pruebas buscan igual que un lector de pantalla.
- `async` y `await`, del curso de JavaScript (R04-N03).
- Si hiciste Python, ya viste pruebas automáticas en R03-N04 (*Anotaciones de tipos y pruebas*): la idea es la misma.

### Explicación

#### Qué es una prueba
Probar a mano es tocar la app y mirar si anda. Funciona… hasta que la app crece: cada arreglo puede romper algo que ya estaba bien, y nadie vuelve a probar todo cada vez.

Una **prueba automática** es una función que hace eso por vos: prepara algo, lo usa y **revisa** que el resultado sea el esperado. Se escriben una vez y se corren siempre, en un segundo.

#### `describe`, `it` y `expect`
```tsx
import { describe, it, expect } from 'vitest';

describe('barras', () => {                 // un grupo de pruebas
  it('una señal fuerte da 4 barras', () => {  // una prueba: qué tiene que pasar
    expect(barras(-40)).toBe(4);            // lo que da, y lo que tiene que dar
  });
});
```
Al correrlas, cada una sale con **✓** (bien) o **✗** (mal). La que falla dice qué se esperaba y qué llegó:

```
✗ barras › justo en -70 da 3 barras
    expect(…).toBe: se esperaba 3 y llegó 2
```

Las comparaciones más usadas:

| | Revisa que… |
|---|---|
| `toBe(3)` | sea exactamente ese valor (números, textos, `true`) |
| `toEqual({ a: 1 })` | un objeto o una lista tenga lo mismo adentro |
| `toContain('x')` | una lista o un texto lo tenga |
| `toBeNull()` | sea `null` |
| `.not.toBe(…)` | lo contrario de cualquiera |

#### Dibujar y buscar: Testing Library
Para probar una **pieza**, se la dibuja en una página de prueba con `render`, y se busca adentro con `screen`, **como lo haría una persona**:

```tsx
import { render, screen } from '@testing-library/react';

render(<Antena nombre="Norte" barras={3} />);
screen.getByRole('heading', { name: 'Antena Norte' });   // por rol y nombre (lo mejor)
screen.getByLabelText('Mensaje');                         // un campo, por su etiqueta
screen.getByText('3 de 4 barras');                        // un texto entero
```

Buscar **por rol** es buscar como el lector de Amancio: si la prueba encuentra el botón, el lector también. Por eso es la primera opción. Los roles más comunes: `button`, `heading` (los títulos), `textbox` (un campo), `link`, `checkbox`, `status`.

- `getBy…` encuentra **uno** y, si no está (o hay varios), la prueba falla.
- `queryBy…` devuelve `null` si no está: sirve para revisar que algo **no** aparezca.
- `getAllBy…` devuelve una lista.

Y para revisar lo que se encontró:

| | Revisa que… |
|---|---|
| `toBeInTheDocument()` | esté en la página |
| `toHaveTextContent('…')` | tenga ese texto |
| `toBeDisabled()` / `toBeEnabled()` | esté apagado o no |
| `toHaveValue('…')` | un campo tenga ese valor |
| `toHaveFocus()` | tenga el foco |

#### Tocar y escribir: `userEvent`
```tsx
import userEvent from '@testing-library/user-event';

it('al tocar, se enciende', async () => {
  render(<Interruptor />);
  await userEvent.click(screen.getByRole('button', { name: 'Encender antena' }));
  await userEvent.type(screen.getByLabelText('Mensaje'), 'Hola');
});
```
`userEvent` toca como una persona, y eso lleva un ratito: cada uno va con **`await`**, y la prueba es `async`.

#### Espías: `vi.fn()`
Cuando una pieza **avisa** (una prop como `onEnviar`), se le pasa una función espía que anota cada llamada:

```tsx
const onEnviar = vi.fn();
render(<Mensaje onEnviar={onEnviar} />);
// … escribir y enviar …
expect(onEnviar).toHaveBeenCalledWith('Hola, Puerto');
expect(onEnviar).toHaveBeenCalledTimes(1);
```

#### En un proyecto de verdad
Con un proyecto de Vite (la Clase 0), en la terminal (igual en Linux y en Windows):

```
npm install -D vitest jsdom @testing-library/react @testing-library/dom @testing-library/user-event @testing-library/jest-dom
```
En `vite.config.ts` se agrega `test: { environment: 'jsdom' }`, las pruebas van en archivos que terminan en `.test.tsx` (por ejemplo, `Antena.test.tsx`, al lado de `Antena.tsx`), y se corren con:

```
npx vitest
```
Se quedan mirando: cada vez que guardás un archivo, vuelven a correr. (Los `toBeInTheDocument` y compañía vienen de `@testing-library/jest-dom`, que se activa con una línea en un archivo de preparación; está en las referencias.)

#### En la caja
Si el código importa de `'vitest'`, la caja **no dibuja** una app: corre las pruebas y escribe cada ✓ o ✗ en la salida, con el resumen al final. Las piezas que se prueban vienen en las otras solapas.

### Código de ejemplo

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// La pieza (en un proyecto, estaría en Antena.tsx)
function Antena({ nombre, barras, onEnviar }: { nombre: string; barras: number; onEnviar: () => void }) {
  return (
    <article>
      <h2>Antena {nombre}</h2>
      <p>{barras === 0 ? 'Sin señal' : `${barras} de 4 barras`}</p>
      <button disabled={barras === 0} onClick={onEnviar}>Enviar</button>
    </article>
  );
}

describe('Antena', () => {
  it('muestra su nombre', () => {
    render(<Antena nombre="Norte" barras={3} onEnviar={() => {}} />);
    expect(screen.getByRole('heading', { name: 'Antena Norte' })).toBeInTheDocument();
  });

  it('avisa al enviar', async () => {
    const onEnviar = vi.fn();
    render(<Antena nombre="Norte" barras={3} onEnviar={onEnviar} />);
    await userEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(onEnviar).toHaveBeenCalledTimes(1);
  });

  it('sin señal no deja enviar', () => {
    render(<Antena nombre="Sur" barras={0} onEnviar={() => {}} />);
    expect(screen.getByRole('button', { name: 'Enviar' })).toBeDisabled();
    expect(screen.queryByText('3 de 4 barras')).toBeNull();
  });
});
```

### Salida esperada

```
✓ Antena › muestra su nombre
✓ Antena › avisa al enviar
✓ Antena › sin señal no deja enviar

3 pruebas: 3 bien
```

### ¿Para qué sirve?

Para cambiar una app **sin miedo**. Con pruebas, cada arreglo se revisa contra todo lo que ya andaba, en un segundo; sin pruebas, se entera el usuario. En los equipos de trabajo, casi nunca se sube un cambio que no pase las pruebas.

### Errores habituales

- **Olvidar el `await`** de `userEvent`: la prueba mira antes de que termine el clic, y falla aunque la pieza ande.
- **`getByText` con una parte del texto**: busca el texto entero (`'Norte'` no encuentra *Antena Norte*). Mejor, buscá por rol.
- **`getBy…` para algo que no tiene que estar**: falla antes de llegar al `expect`. Usá `queryBy…` y `toBeNull()`.
- **Probar cómo está hecha la pieza** (sus variables, su estado) en lugar de **lo que se ve y se toca**: la prueba se rompe cada vez que la reescribís, aunque ande igual.
- **Una prueba que nunca falla**: si la escribiste y salió ✓ a la primera, rompé la pieza a propósito y mirá que falle.

### Referencias

- [Testing Library: qué consulta usar](https://testing-library.com/docs/queries/about#priority) — por qué el rol va primero.
- [Testing Library para React](https://testing-library.com/docs/react-testing-library/intro/)
- [user-event](https://testing-library.com/docs/user-event/intro)
- [Vitest: primeros pasos](https://vitest.dev/guide/)
- [jest-dom: las comparaciones de la página](https://github.com/testing-library/jest-dom)

### Micro-misión R05-N07-P1 · La antena que mide mal

```meta
lugar: El Banco de Ensayos del Borde
personajes: Vex, Gheco, Onda
criatura: slime
carta: describe, it, expect | it('qué tiene que pasar', () => { … }) · expect(lo que da).toBe(lo que tiene que dar) · ✓ bien, ✗ mal
recompensa: xp 10, oro 10
```

#### Escena
En la primera mesa del Banco hay una antena que marca **2 barras** cuando tendría que marcar **3**. Onda ya escribió tres pruebas para la función que cuenta las barras. Una sale en rojo.

#### Gheco sugiere
Una prueba es código que **revisa otro código**:

```tsx
it('justo en -70 da 3 barras', () => {
  expect(barras(-70)).toBe(3);
});
```

`it` le pone un nombre a lo que tiene que pasar; `expect(lo que da).toBe(lo que tiene que dar)` lo revisa (*expect* es «esperar» y *to be*, «ser»). `describe` («describir») agrupa varias pruebas con un título. Al ejecutar, cada prueba sale con ✓ o con ✗, y la que falla dice **qué esperaba y qué llegó**. La prueba está bien: lo que está mal es la función.

#### Desafío
Leé la prueba que falla y arreglá la función `barras`.

#### Pasos
1. Tocá **Ejecutar** y leé el mensaje de la prueba con ✗: qué se esperaba y qué llegó.
2. Mirá la línea de `barras` que decide las 3 barras: con `-70` exacto, ¿entra?
3. Cambiá `>` por `>=` en esa línea.
4. Tocá **Ejecutar**: las tres pruebas tienen que salir con ✓.

#### Código inicial
```tsx
import { describe, it, expect } from 'vitest';

// Cuántas barras de señal tiene una antena, según su potencia (en dBm: cuanto más cerca de 0, más fuerte).
function barras(potencia: number): number {
  if (potencia >= -50) return 4;
  if (potencia > -70) return 3;
  if (potencia >= -85) return 2;
  if (potencia >= -100) return 1;
  return 0;
}

describe('barras', () => {
  it('una señal fuerte da 4 barras', () => {
    expect(barras(-40)).toBe(4);
  });

  it('justo en -70 da 3 barras', () => {
    expect(barras(-70)).toBe(3);
  });

  it('sin señal da 0 barras', () => {
    expect(barras(-120)).toBe(0);
  });
});
```

#### Salida esperada
```
✓ barras › una señal fuerte da 4 barras
✓ barras › justo en -70 da 3 barras
✓ barras › sin señal da 0 barras

3 pruebas: 3 bien
```

#### Solución
```tsx
import { describe, it, expect } from 'vitest';

// Cuántas barras de señal tiene una antena, según su potencia (en dBm: cuanto más cerca de 0, más fuerte).
function barras(potencia: number): number {
  if (potencia >= -50) return 4;
  if (potencia >= -70) return 3;
  if (potencia >= -85) return 2;
  if (potencia >= -100) return 1;
  return 0;
}

describe('barras', () => {
  it('una señal fuerte da 4 barras', () => {
    expect(barras(-40)).toBe(4);
  });

  it('justo en -70 da 3 barras', () => {
    expect(barras(-70)).toBe(3);
  });

  it('sin señal da 0 barras', () => {
    expect(barras(-120)).toBe(0);
  });
});
```

#### Al superarla
Las tres luces de la mesa se ponen verdes. La antena marca 3 barras. —Un signo —dice Onda—. Un signo, y tres días buscándolo a mano.

#### Imagen
- el Banco de Ensayos del Borde (un galpón de vidrio al pie de las antenas, con mesas de prueba, luces verdes y rojas sobre cada mesa y antenas chicas sujetas con pinzas); una mesa con una antena chica y tres luces: dos verdes y una que pasa de roja a verde.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes) con una tablilla de luz.
- Vex (androide de vitral con una luz en el centro del cuerpo y las líneas de neón de los brazos encendidas hasta los hombros, chaqueta obsidiana con ribetes cian) y Gheco; un slime de estática se derrite debajo de la mesa.

### Micro-misión R05-N07-P2 · La prueba que faltaba

```meta
lugar: El Banco de Ensayos del Borde
personajes: Vex, Gheco, Onda
carta: Probar los bordes | una prueba por caso · sobre todo los del medio y los de los costados: 0, 1, el último
recompensa: xp 10, oro 10
```

#### Escena
La función `aviso` decide qué cartel muestra cada antena. Tiene tres casos, pero Onda solo escribió dos pruebas. —El caso que nadie prueba —dice— es el que se rompe.

#### Gheco sugiere
Una prueba por **caso**. `aviso` tiene tres caminos (0 barras, 1 barra, más), y el de 1 barra no tiene prueba. Se escribe igual que las otras, adentro del `describe`:

```tsx
it('con 1 barra avisa que es débil', () => {
  expect(aviso(1)).toBe('Señal débil');
});
```

El nombre del `it` dice **qué tiene que pasar**, en palabras: cuando una prueba falle, el nombre es lo primero que vas a leer.

#### Desafío
Escribí la prueba del caso de 1 barra.

#### Pasos
1. Debajo de las dos pruebas, en lugar del comentario, escribí un `it` con el nombre `'con 1 barra avisa que es débil'`.
2. Adentro, `expect(aviso(1)).toBe('Señal débil');`.
3. Tocá **Ejecutar**: tienen que salir tres pruebas con ✓.

#### Código inicial
```tsx
import { describe, it, expect } from 'vitest';

function aviso(barras: number): string {
  if (barras === 0) return 'Sin señal';
  if (barras === 1) return 'Señal débil';
  return 'Señal buena';
}

describe('aviso', () => {
  it('sin barras avisa que no hay señal', () => {
    expect(aviso(0)).toBe('Sin señal');
  });

  it('con 3 barras avisa que es buena', () => {
    expect(aviso(3)).toBe('Señal buena');
  });

  // acá: la prueba de 1 barra
});
```

#### Salida esperada
```
✓ aviso › sin barras avisa que no hay señal
✓ aviso › con 3 barras avisa que es buena
✓ aviso › con 1 barra avisa que es débil

3 pruebas: 3 bien
```

#### Solución
```tsx
import { describe, it, expect } from 'vitest';

function aviso(barras: number): string {
  if (barras === 0) return 'Sin señal';
  if (barras === 1) return 'Señal débil';
  return 'Señal buena';
}

describe('aviso', () => {
  it('sin barras avisa que no hay señal', () => {
    expect(aviso(0)).toBe('Sin señal');
  });

  it('con 3 barras avisa que es buena', () => {
    expect(aviso(3)).toBe('Señal buena');
  });

  it('con 1 barra avisa que es débil', () => {
    expect(aviso(1)).toBe('Señal débil');
  });
});
```

#### Al superarla
Tres luces verdes. —Ahora, si alguien toca `aviso` y rompe el caso débil, el Banco lo grita antes de que suba a la antena —dice Onda.

#### Imagen
- el Banco de Ensayos del Borde (un galpón de vidrio al pie de las antenas, con mesas de prueba, luces verdes y rojas sobre cada mesa y antenas chicas sujetas con pinzas); un cartel de antena con tres estados (*Sin señal*, *Señal débil*, *Señal buena*) y una luz nueva que se prende.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes) anota en la tablilla.
- Vex (androide de vitral con una luz en el centro del cuerpo y las líneas de neón de los brazos encendidas hasta los hombros, chaqueta obsidiana con ribetes cian) escribe en un espejo de prueba; Gheco señala el caso del medio.

### Micro-misión R05-N07-P3 · Buscar como Amancio

```meta
lugar: El Banco de Ensayos del Borde
personajes: Vex, Gheco, Onda, Amancio
criatura: goblin
carta: render y screen | render(<Antena …/>) la dibuja · screen.getByRole('button', { name: 'Enviar' }) la busca como un lector de pantalla
recompensa: xp 15, monedas 3
```

#### Escena
Ahora hay que probar una **pieza** entera: la tarjeta de cada antena. Onda escribió dos pruebas, y las dos fallan… aunque la tarjeta anda bien. Amancio se acerca a escuchar: —¿Qué buscan?

#### Gheco sugiere
`render(<Antena … />)` dibuja la pieza en una página de prueba, y `screen` la recorre para **buscar** cosas, como lo haría una persona:

```tsx
screen.getByRole('heading', { name: 'Antena Norte' })   // el título, por su rol y su nombre
screen.getByRole('button', { name: 'Enviar' })          // el botón
screen.getByText('Sin señal')                           // un texto entero
```

Buscar por **rol** es buscar como el lector de Amancio (R05-N06): un `<h2>` es un `heading`, un `<button>` es un `button`. `getByText` necesita el texto **entero**: `'Norte'` no encuentra *Antena Norte*.

Y una prueba también puede estar **mal escrita**: si dice lo contrario de lo que tiene que pasar, falla aunque la pieza ande.

Las revisiones nuevas se leen en inglés: `toBeInTheDocument()` es «está en la página», `toBeDisabled()`, «está desactivado», y `toBeEnabled()`, «está activo».

#### Desafío
Arreglá las dos pruebas (la pieza está bien: no la toques).

#### Pasos
1. Tocá **Ejecutar** y leé los dos ✗.
2. En la primera, buscá el título por su rol: `screen.getByRole('heading', { name: 'Antena Norte' })`.
3. En la segunda, sin señal el botón tiene que estar **apagado**: cambiá `toBeEnabled` por `toBeDisabled`.
4. Tocá **Ejecutar**: las dos con ✓.

#### Archivos
Antena.tsx
```tsx
export default function Antena({ nombre, barras }: { nombre: string; barras: number }) {
  return (
    <article>
      <h2>Antena {nombre}</h2>
      <p>{barras === 0 ? 'Sin señal' : `${barras} de 4 barras`}</p>
      <button disabled={barras === 0}>Enviar</button>
    </article>
  );
}
```

#### Código inicial
```tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Antena from './Antena';

describe('Antena', () => {
  it('muestra su nombre como título', () => {
    render(<Antena nombre="Norte" barras={3} />);
    expect(screen.getByText('Norte')).toBeInTheDocument();
  });

  it('sin señal no deja enviar', () => {
    render(<Antena nombre="Sur" barras={0} />);
    expect(screen.getByRole('button', { name: 'Enviar' })).toBeEnabled();
  });
});
```

#### Salida esperada
```
✓ Antena › muestra su nombre como título
✓ Antena › sin señal no deja enviar

2 pruebas: 2 bien
```

#### Solución
```tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Antena from './Antena';

describe('Antena', () => {
  it('muestra su nombre como título', () => {
    render(<Antena nombre="Norte" barras={3} />);
    expect(screen.getByRole('heading', { name: 'Antena Norte' })).toBeInTheDocument();
  });

  it('sin señal no deja enviar', () => {
    render(<Antena nombre="Sur" barras={0} />);
    expect(screen.getByRole('button', { name: 'Enviar' })).toBeDisabled();
  });
});
```

#### Al superarla
Dos luces verdes. Amancio sonríe: —Buscan como yo: por lo que **es** y por lo que **dice**. Si mi lector la encuentra, la prueba también.

#### Imagen
- el Banco de Ensayos del Borde (un galpón de vidrio al pie de las antenas, con mesas de prueba, luces verdes y rojas sobre cada mesa y antenas chicas sujetas con pinzas); una tarjeta de antena (*Antena Norte*, 3 barras) bajo una lupa de luz que la recorre.
- Amancio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) con su perro guía de cristal escucha con la cabeza inclinada.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes), Vex (androide de vitral con una luz en el centro del cuerpo y las líneas de neón de los brazos encendidas hasta los hombros, chaqueta obsidiana con ribetes cian) y Gheco; un goblin de estática esconde un cartel que dice *Norte* a secas.

### Micro-misión R05-N07-P4 · El clic que no esperó

```meta
lugar: El Banco de Ensayos del Borde
personajes: Vex, Gheco, Onda, Zus
carta: userEvent | await userEvent.click(botón) · toca como una persona · sin await, la prueba mira antes de que termine
recompensa: xp 15, monedas 3
```

#### Escena
Zus prueba el interruptor de una antena: toca **Encender antena**… y la prueba dice que sigue apagada. Pero cuando Vex la toca con la mano, se enciende.

#### Gheco sugiere
`userEvent` toca y escribe **como una persona**: mueve el puntero, aprieta, suelta. Eso lleva un ratito, así que `userEvent.click` devuelve una **promesa** (`async` y `await`, R04-N03 de JavaScript). Si no se la espera, el `expect` mira la página **antes** de que el clic termine:

```tsx
it('al tocar, se enciende', async () => {
  render(<Interruptor />);
  await userEvent.click(screen.getByRole('button', { name: 'Encender antena' }));
  expect(screen.getByRole('status')).toHaveTextContent('Antena encendida');
});
```

Por eso la prueba es `async`, y cada `userEvent` va con `await`. `toHaveTextContent('…')` revisa que el elemento **tenga** ese texto.

#### Desafío
Hacé que la prueba espere el clic.

#### Pasos
1. Tocá **Ejecutar** y leé el ✗: la antena sigue apagada.
2. Poné `await` antes de `userEvent.click(…)`.
3. Tocá **Ejecutar**: las dos con ✓.

#### Archivos
Interruptor.tsx
```tsx
import { useState } from 'react';

export default function Interruptor() {
  const [encendida, setEncendida] = useState(false);

  return (
    <div>
      <button onClick={() => setEncendida(!encendida)}>
        {encendida ? 'Apagar antena' : 'Encender antena'}
      </button>
      <p role="status">{encendida ? 'Antena encendida' : 'Antena apagada'}</p>
    </div>
  );
}
```

#### Código inicial
```tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Interruptor from './Interruptor';

describe('Interruptor', () => {
  it('arranca apagada', () => {
    render(<Interruptor />);
    expect(screen.getByRole('status')).toHaveTextContent('Antena apagada');
  });

  it('al tocar, se enciende', async () => {
    render(<Interruptor />);
    userEvent.click(screen.getByRole('button', { name: 'Encender antena' }));
    expect(screen.getByRole('status')).toHaveTextContent('Antena encendida');
  });
});
```

#### Salida esperada
```
✓ Interruptor › arranca apagada
✓ Interruptor › al tocar, se enciende

2 pruebas: 2 bien
```

#### Solución
```tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Interruptor from './Interruptor';

describe('Interruptor', () => {
  it('arranca apagada', () => {
    render(<Interruptor />);
    expect(screen.getByRole('status')).toHaveTextContent('Antena apagada');
  });

  it('al tocar, se enciende', async () => {
    render(<Interruptor />);
    await userEvent.click(screen.getByRole('button', { name: 'Encender antena' }));
    expect(screen.getByRole('status')).toHaveTextContent('Antena encendida');
  });
});
```

#### Al superarla
Zus toca el botón, **espera**, y recién después mira: *Antena encendida*. Hace un giro de alegría y casi tira la mesa.

#### Imagen
- el Banco de Ensayos del Borde (un galpón de vidrio al pie de las antenas, con mesas de prueba, luces verdes y rojas sobre cada mesa y antenas chicas sujetas con pinzas); Zus (dron redondo de vidrio y latón, un ojo ámbar) con un brazo de latón apretando un botón de luz, y un reloj de arena chiquito al lado.
- Una antena chica que se enciende.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes), Vex (androide de vitral con una luz en el centro del cuerpo y las líneas de neón de los brazos encendidas hasta los hombros, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R05-N07-P5 · El mensaje que no viajó

```meta
lugar: El Banco de Ensayos del Borde
personajes: Vex, Gheco, Onda
criatura: orc
carta: vi.fn | una función espía · anota con qué la llamaron · expect(espía).toHaveBeenCalledWith('Hola, Puerto')
recompensa: xp 15, monedas 4
```

#### Escena
La pieza `Mensaje` manda lo que se escribe al Puerto, por medio de `onEnviar`. Para probarla sin mandar nada de verdad, Onda le pasa una **espía**. Pero la prueba no escribió nada antes de enviar.

#### Gheco sugiere
Una **espía** (`vi.fn()`) es una función de mentira que **anota** cada vez que la llaman, y con qué. Se le pasa a la pieza en lugar del `onEnviar` de verdad:

```tsx
const onEnviar = vi.fn();
render(<Mensaje onEnviar={onEnviar} />);
…
expect(onEnviar).toHaveBeenCalledWith('Hola, Puerto');
```

Para escribir en un campo, `await userEvent.type(campo, 'texto')`, y el campo se busca por su **etiqueta** con `screen.getByLabelText('Mensaje')` (gracias al `htmlFor`, R05-N06).

#### Desafío
Escribí *Hola, Puerto* en el campo antes de enviar.

#### Pasos
1. Tocá **Ejecutar** y leé el ✗: nadie llamó a la espía.
2. En lugar del comentario, escribí `await userEvent.type(screen.getByLabelText('Mensaje'), 'Hola, Puerto');`.
3. Tocá **Ejecutar**: las dos con ✓.

#### Archivos
Mensaje.tsx
```tsx
import { useState } from 'react';

export default function Mensaje({ onEnviar }: { onEnviar: (texto: string) => void }) {
  const [texto, setTexto] = useState('');

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!texto.trim()) return;
    onEnviar(texto);
    setTexto('');
  }

  return (
    <form onSubmit={enviar}>
      <label htmlFor="mensaje">Mensaje</label>
      <input id="mensaje" value={texto} onChange={(e) => setTexto(e.target.value)} />
      <button>Enviar</button>
    </form>
  );
}
```

#### Código inicial
```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Mensaje from './Mensaje';

describe('Mensaje', () => {
  it('envía lo que se escribió', async () => {
    const onEnviar = vi.fn();
    render(<Mensaje onEnviar={onEnviar} />);
    // acá: escribí «Hola, Puerto» en el campo
    await userEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(onEnviar).toHaveBeenCalledWith('Hola, Puerto');
  });

  it('vacío no envía nada', async () => {
    const onEnviar = vi.fn();
    render(<Mensaje onEnviar={onEnviar} />);
    await userEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(onEnviar).not.toHaveBeenCalled();
  });
});
```

#### Salida esperada
```
✓ Mensaje › envía lo que se escribió
✓ Mensaje › vacío no envía nada

2 pruebas: 2 bien
```

#### Solución
```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Mensaje from './Mensaje';

describe('Mensaje', () => {
  it('envía lo que se escribió', async () => {
    const onEnviar = vi.fn();
    render(<Mensaje onEnviar={onEnviar} />);
    await userEvent.type(screen.getByLabelText('Mensaje'), 'Hola, Puerto');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(onEnviar).toHaveBeenCalledWith('Hola, Puerto');
  });

  it('vacío no envía nada', async () => {
    const onEnviar = vi.fn();
    render(<Mensaje onEnviar={onEnviar} />);
    await userEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(onEnviar).not.toHaveBeenCalled();
  });
});
```

#### Al superarla
La espía anota: *llamada con «Hola, Puerto»*. Y no salió nada de verdad hacia el Puerto: el mensaje se quedó en el Banco. —Probar sin molestar a nadie —dice Onda—. Me encanta.

#### Imagen
- el Banco de Ensayos del Borde (un galpón de vidrio al pie de las antenas, con mesas de prueba, luces verdes y rojas sobre cada mesa y antenas chicas sujetas con pinzas); un formulario de luz con *Hola, Puerto* escrito, y un dron espía chiquito con una libreta que anota.
- Un orco de estática que intenta mandar mensajes vacíos y rebota.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes), Vex (androide de vitral con una luz en el centro del cuerpo y las líneas de neón de los brazos encendidas hasta los hombros, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R05-N07-P6 · El banco entero

```meta
lugar: El Banco de Ensayos del Borde
personajes: Vex, Gheco, Onda, Amancio
carta: Las pruebas cuidan a todos | probar por rol y por etiqueta · si la prueba no encuentra algo, el lector de pantalla tampoco · queryBy… para lo que no tiene que estar
recompensa: xp 20, oro 15
```

#### Escena
Alguien tocó la cabina del Correo y se perdieron dos arreglos de Amancio. Nadie lo notó… salvo las pruebas, que Onda escribió para que no vuelva a pasar. Dos salen en rojo.

#### Gheco sugiere
Las pruebas buscan **por rol y por etiqueta**, igual que el lector de Amancio. Por eso, cuando un arreglo de accesibilidad se pierde, una prueba falla: si la prueba no encuentra el `status` o el botón *Cerrar*, el lector tampoco.

Y para revisar que algo **no** esté, se usa `queryBy…`: devuelve `null` en lugar de fallar.

```tsx
expect(screen.queryByLabelText('Mensaje')).toBeNull();
```

`toHaveFocus()` revisa que el elemento **tenga el foco**. Esta vez las pruebas están bien: lo que hay que arreglar es la **cabina**. (En la cabina, `React.FormEvent` es el mismo `FormEvent` de R02, escrito con `React.` adelante, y `e.currentTarget` es el formulario que se envió.)

#### Desafío
Arreglá la cabina hasta que las tres pruebas salgan con ✓.

#### Pasos
1. Tocá **Ejecutar** y leé los dos ✗: qué rol o qué nombre no encuentran.
2. En la cabina, poné `role="status"` en el `<p>` del aviso.
3. Poné `aria-label="Cerrar"` en el botón de la cruz.
4. Tocá **Ejecutar**: las tres con ✓.

#### Código inicial
```tsx
import { useEffect, useRef, useState } from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// La cabina del Correo (R05-N06), con dos descuidos
function Cabina() {
  const [abierto, setAbierto] = useState(false);
  const [aviso, setAviso] = useState('');
  const campo = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (abierto) campo.current?.focus();
  }, [abierto]);

  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    setAviso(`Enviado: ${String(datos.get('mensaje'))}`);
    setAbierto(false);
  }

  return (
    <main>
      <button onClick={() => setAbierto(true)}>Escribir al Puerto</button>
      {abierto && (
        <form onSubmit={enviar}>
          <label htmlFor="mensaje">Mensaje</label>
          <input id="mensaje" name="mensaje" ref={campo} />
          <button>Enviar</button>
          <button type="button" onClick={() => setAbierto(false)}>✕</button>
        </form>
      )}
      <p>{aviso}</p>
    </main>
  );
}

describe('Cabina', () => {
  it('al abrir, el foco va al campo', async () => {
    render(<Cabina />);
    await userEvent.click(screen.getByRole('button', { name: 'Escribir al Puerto' }));
    expect(screen.getByLabelText('Mensaje')).toHaveFocus();
  });

  it('el aviso de enviado se lee', async () => {
    render(<Cabina />);
    await userEvent.click(screen.getByRole('button', { name: 'Escribir al Puerto' }));
    await userEvent.type(screen.getByLabelText('Mensaje'), 'Hola');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(screen.getByRole('status')).toHaveTextContent('Enviado: Hola');
  });

  it('la cruz cierra el formulario', async () => {
    render(<Cabina />);
    await userEvent.click(screen.getByRole('button', { name: 'Escribir al Puerto' }));
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(screen.queryByLabelText('Mensaje')).toBeNull();
  });
});
```

#### Salida esperada
```
✓ Cabina › al abrir, el foco va al campo
✓ Cabina › el aviso de enviado se lee
✓ Cabina › la cruz cierra el formulario

3 pruebas: 3 bien
```

#### Solución
```tsx
import { useEffect, useRef, useState } from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// La cabina del Correo (R05-N06), con dos descuidos
function Cabina() {
  const [abierto, setAbierto] = useState(false);
  const [aviso, setAviso] = useState('');
  const campo = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (abierto) campo.current?.focus();
  }, [abierto]);

  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    setAviso(`Enviado: ${String(datos.get('mensaje'))}`);
    setAbierto(false);
  }

  return (
    <main>
      <button onClick={() => setAbierto(true)}>Escribir al Puerto</button>
      {abierto && (
        <form onSubmit={enviar}>
          <label htmlFor="mensaje">Mensaje</label>
          <input id="mensaje" name="mensaje" ref={campo} />
          <button>Enviar</button>
          <button type="button" aria-label="Cerrar" onClick={() => setAbierto(false)}>✕</button>
        </form>
      )}
      <p role="status">{aviso}</p>
    </main>
  );
}

describe('Cabina', () => {
  it('al abrir, el foco va al campo', async () => {
    render(<Cabina />);
    await userEvent.click(screen.getByRole('button', { name: 'Escribir al Puerto' }));
    expect(screen.getByLabelText('Mensaje')).toHaveFocus();
  });

  it('el aviso de enviado se lee', async () => {
    render(<Cabina />);
    await userEvent.click(screen.getByRole('button', { name: 'Escribir al Puerto' }));
    await userEvent.type(screen.getByLabelText('Mensaje'), 'Hola');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(screen.getByRole('status')).toHaveTextContent('Enviado: Hola');
  });

  it('la cruz cierra el formulario', async () => {
    render(<Cabina />);
    await userEvent.click(screen.getByRole('button', { name: 'Escribir al Puerto' }));
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(screen.queryByLabelText('Mensaje')).toBeNull();
  });
});
```

#### Al superarla
Todo el Banco se pone verde. Amancio pasa la mano por la mesa, como si pudiera sentir las luces. —Ahora, si alguien vuelve a apagar mi cabina —dice—, el Banco se va a quejar antes que yo.

Onda se pone los auriculares: arriba, el enjambre de drones zumba más fuerte. —Probamos todo acá abajo —dice—. Ahora hay que **subirlo**.

#### Imagen
- el Banco de Ensayos del Borde (un galpón de vidrio al pie de las antenas, con mesas de prueba, luces verdes y rojas sobre cada mesa y antenas chicas sujetas con pinzas) entero con todas las luces verdes; la cabina del Correo sobre la mesa principal.
- Amancio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) con su perro guía de cristal con la mano sobre la mesa.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes) mira hacia arriba; en el cielo, el enjambre de drones de vidrio.
- Vex (androide de vitral con una luz en el centro del cuerpo y las líneas de neón de los brazos encendidas hasta los hombros, chaqueta obsidiana con ribetes cian) y Gheco.

## R05-N08 · Encender el Borde: publicar la app

```meta
tipo: tema
padre: R05-N07
precio: 10
criatura: ogre
temas: react.publicar
usa: web.despliegue, react.router, react.acciones
```

### Crónica

Con el Banco de Ensayos en verde, Onda los lleva a la **Gran Antena del Borde**: una torre de vidrio altísima, con platos de luz que apuntan a las cuarenta antenas del horizonte. Arriba, en la sala de emisión, hay una consola enorme con un solo botón grande.

—Hasta ahora, la app vivía en mi galpón —dice Onda—. Andaba en mi compu, con mi Puerto de prueba, con mi panelcito para ver qué pasaba. Pero allá afuera —señala el horizonte— no hay galpón. Hay antenas lejanas con poca señal, una carpeta prestada en la Gran Antena y el Puerto de verdad.

Vex mira la consola. —Entonces no alcanza con que ande —dice—. Tiene que estar **lista para viajar**.

### Objetivos

- Entender la diferencia entre la app **en desarrollo** (`npm run dev`) y la **publicada** (`npm run build`), y qué hay en la carpeta `dist`.
- Hacer que las piezas grandes y las páginas se bajen **cuando se usan**, con `lazy` y `Suspense`.
- Publicar en una **carpeta** con `basename` (y `base` en Vite).
- Usar **variables de entorno** (`.env`, `VITE_…`) para lo que cambia de un lugar a otro, y `import.meta.env.DEV` para lo que es solo para probar.
- Saber qué hace falta en el **hosting** para que las rutas anden al recargar.

### Antes de empezar

- R05-N02 y R05-N03 (rutas) y R05-N05 (`Suspense`).
- La Clase 0 (crear el proyecto con Vite).
- Subir archivos a un hosting (dominio, carpetas, HTTPS) se explica en el curso de PHP, R05-N06 (*Subir a un hosting*); acá se ve lo que cambia con una app de React.

### Explicación

#### En desarrollo y publicada
Mientras programás, `npm run dev` levanta un **servidor de Vite**: recarga al guardar, muestra los errores con detalle y sirve cada archivo por separado. Es cómodo, pero **solo anda en tu compu**.

Para publicar, en la terminal (igual en Linux y en Windows):

```
npm run build
```
Vite revisa los tipos, junta todos los archivos, los **achica** y deja el resultado en la carpeta **`dist`**:

```
dist/
  index.html
  assets/
    index-4f9a2c1b.js     ← tu app, achicada
    index-8d21e0aa.css
    Mapa-1b7c93d2.js      ← una pieza con lazy, aparte
```
Los números raros cambian con cada versión: así el navegador nunca usa una copia vieja. Para ver la versión publicada en tu compu antes de subirla: `npm run preview`.

Lo que se sube al hosting es **el contenido de `dist`**, nada más: ni `src`, ni `node_modules`.

#### Que viaje solo lo que se usa: `lazy`
```tsx
import { lazy, Suspense } from 'react';

const Mapa = lazy(() => import('./Mapa'));   // se baja la primera vez que se dibuja

<Suspense fallback={<p>Cargando…</p>}>
  <Mapa />
</Suspense>
```
Al publicar, cada `lazy` queda en un archivo aparte. Lo mejor es usarlo con las **páginas** de las rutas (un `Suspense` alrededor de `<Routes>`) y con las piezas grandes que casi nadie abre.

#### En una carpeta: `base` y `basename`
Si la app no vive en la raíz del sitio sino en una carpeta (`https://antena.prismalia/borde/`), hay que decírselo a los dos:

```ts
// vite.config.ts: dónde buscar los archivos de dist
export default defineConfig({
  plugins: [react()],
  base: '/borde/',
});
```
```tsx
// React Router: los caminos empiezan en la carpeta
<BrowserRouter basename="/borde">
```

#### Variables de entorno
Lo que cambia de un lugar a otro (la dirección del Puerto, por ejemplo) no se escribe en el código: va en archivos **`.env`**, al lado de `package.json`:

```
# .env: para todos los modos
VITE_PUERTO=http://localhost:8000

# .env.production: solo al publicar (pisa a la de .env)
VITE_PUERTO=/puerto
```
```tsx
const PUERTO = import.meta.env.VITE_PUERTO;
```
- Solo llegan al navegador las que empiezan con **`VITE_`**.
- Vite también da `import.meta.env.DEV` (en `npm run dev`), `PROD` (al publicar) y `MODE`.
- **Nunca pongas una clave secreta** en una variable `VITE_`: todo lo que viaja al navegador, cualquiera lo puede leer. Las claves van en el servidor (en el curso de PHP, en su `.env`).

#### El hosting y las rutas
Con `BrowserRouter`, la dirección `/borde/antenas` **no es un archivo**: la arma React. Si alguien recarga en esa página, el hosting busca un archivo `antenas` y contesta *404*. Hay que decirle que, si no encuentra el archivo, mande el `index.html`.

En un hosting con Apache (cPanel), con un archivo **`.htaccess`** en la carpeta de la app (podés dejarlo en `public/`, y Vite lo copia a `dist`):

```
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /borde/
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /borde/index.html [L]
</IfModule>
```
En Netlify, un archivo `public/_redirects` con `/* /index.html 200`. En GitHub Pages, que no permite eso, se usa `HashRouter` (las direcciones quedan como `/#/antenas`).

#### En la caja
- **Ejecutar es como la versión publicada**: lee `.env` y, encima, `.env.production`; `DEV` es `false`.
- Con `basename`, la app arranca en su carpeta.
- Lo que baja un `lazy` aparece en la salida con su `console.log`, en el momento en que se baja.

### Código de ejemplo

```tsx
import { BrowserRouter, Routes, Route, Link } from 'react-router';

// Lo que cambia de un lugar a otro, del .env (sin un .env, llega undefined)
const PUERTO = import.meta.env.VITE_PUERTO ?? '(sin configurar)';

function Antenas() {
  return <h2>Las cuarenta antenas</h2>;
}

export default function App() {
  return (
    <BrowserRouter basename="/borde">
      <nav>
        <Link to="/">Inicio</Link> <Link to="/antenas">Antenas</Link>
      </nav>
      <p>Puerto: {PUERTO}</p>
      {import.meta.env.DEV && <p>Estás en tu compu</p>}
      <Routes>
        <Route path="/" element={<h2>Bienvenida al Borde</h2>} />
        <Route path="/antenas" element={<Antenas />} />
      </Routes>
    </BrowserRouter>
  );
}
```

### ¿Para qué sirve?

Para que lo que hiciste lo pueda usar **cualquiera**, desde cualquier lado: liviano en los celulares con poca señal, en la carpeta que te tocó, hablando con el servidor correcto y sin mostrar lo que era solo para vos.

### Errores habituales

- **Subir la carpeta del proyecto** en lugar del contenido de `dist`.
- **Olvidar `base`** en una carpeta: la página queda en blanco, porque busca los archivos en la raíz.
- **Rutas que dan 404 al recargar**: falta el `.htaccess` (o el `_redirects`).
- **Una variable sin `VITE_`**: llega `undefined`, sin ningún error.
- **Una clave secreta en `VITE_…`**: queda a la vista de todos, en el JavaScript publicado.
- **Cambiar el `.env` y no volver a publicar**: las variables se escriben en el JavaScript al hacer el `build`.

### Referencias

- [Vite: publicar un sitio estático](https://vite.dev/guide/static-deploy) — Netlify, GitHub Pages, Vercel y más.
- [Vite: variables de entorno y modos](https://vite.dev/guide/env-and-mode)
- [React: lazy](https://es.react.dev/reference/react/lazy) (en castellano).
- [React Router: basename](https://reactrouter.com/api/declarative-routers/BrowserRouter)

### Micro-misión R05-N08-P1 · La pieza que pesa

```meta
lugar: La Gran Antena del Borde
personajes: Vex, Gheco, Onda
criatura: ogre
carta: lazy y Suspense | const Mapa = lazy(() => import('./Mapa')) · se baja recién cuando se usa · <Suspense fallback={…}> muestra algo mientras
recompensa: xp 10, oro 10
```

#### Escena
Las antenas del horizonte tienen poca señal, y la app tarda en llegarles: trae el **mapa** entero (pesadísimo) aunque casi nadie lo abre. Onda quiere que el mapa viaje **solo cuando alguien lo pide**.

#### Gheco sugiere
Con un `import` arriba, la pieza viaja **con la app**, aunque nadie la use. Con `lazy`, viaja recién cuando se dibuja por primera vez (en R05-N05 lo viste de pasada):

```tsx
import { lazy, Suspense } from 'react';

const Mapa = lazy(() => import('./Mapa'));

<Suspense fallback={<p>Cargando el mapa…</p>}>
  <Mapa />
</Suspense>
```

`lazy` quiere decir «perezoso». `import('./Mapa')` (con paréntesis) **pide** el archivo en ese momento. Al publicar, Vite (la herramienta que arma la app en tu compu, Clase 0) lo separa en un archivo aparte. Mientras llega, `Suspense` muestra el `fallback`.

Mirá la salida: el `console.log` de `Mapa.tsx` dice **cuándo** se bajó.

#### Desafío
Hacé que el mapa se baje recién al tocar *Ver mapa*.

#### Pasos
1. Tocá **Ejecutar**: el mapa se baja **antes** de que arranque la app.
2. Borrá `import Mapa from './Mapa';` y escribí `const Mapa = lazy(() => import('./Mapa'));` (debajo de los `import`).
3. Importá `lazy` y `Suspense` de `'react'`.
4. Envolvé `<Mapa />` en `<Suspense fallback={<p>Cargando el mapa…</p>}>`.
5. Tocá **Ejecutar**: primero arranca la app, y el mapa llega después del clic.

#### Archivos
Mapa.tsx
```tsx
console.log('Se bajó el mapa (pesa mucho)');

export default function Mapa() {
  return <p id="mapa">El mapa del Borde, con sus cuarenta antenas</p>;
}
```

#### Eventos
```
click button "Ver mapa"
```

#### Estado
```
#mapa
```

#### Código inicial
```tsx
import { useState } from 'react';
import Mapa from './Mapa';

console.log('Arranca la app del Borde');

export default function App() {
  const [verMapa, setVerMapa] = useState(false);

  return (
    <main>
      <h1>Antenas del Borde</h1>
      <button onClick={() => setVerMapa(true)}>Ver mapa</button>
      {verMapa && <Mapa />}
    </main>
  );
}
```

#### Salida esperada
```
Arranca la app del Borde
Se bajó el mapa (pesa mucho)
── Estado ──
#mapa: El mapa del Borde, con sus cuarenta antenas
```

#### Solución
```tsx
import { lazy, Suspense, useState } from 'react';

const Mapa = lazy(() => import('./Mapa'));

console.log('Arranca la app del Borde');

export default function App() {
  const [verMapa, setVerMapa] = useState(false);

  return (
    <main>
      <h1>Antenas del Borde</h1>
      <button onClick={() => setVerMapa(true)}>Ver mapa</button>
      {verMapa && (
        <Suspense fallback={<p>Cargando el mapa…</p>}>
          <Mapa />
        </Suspense>
      )}
    </main>
  );
}
```

#### Al superarla
La app llega a las antenas lejanas en un suspiro. Quien toca *Ver mapa* ve *Cargando el mapa…* un instante, y después el mapa. —Cada cosa viaja cuando hace falta —dice Onda—. Como los paquetes del Correo.

#### Imagen
- La sala de emisión de la Gran Antena del Borde (una torre de vidrio altísima al borde de la nube, con platos de luz que apuntan a las antenas chicas del horizonte; arriba, una sala de emisión con una consola grande); un rayo de luz delgado sale hacia el horizonte y, aparte, una caja pesada (el mapa) espera en un estante.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes) en la consola.
- Vex (androide de vitral con una luz en el centro del cuerpo y las líneas de neón de los brazos encendidas hasta los hombros, chaqueta obsidiana con ribetes cian) y Gheco; un ogro de estática que carga todo junto se cae de espaldas.

### Micro-misión R05-N08-P2 · Un camino, un paquete

```meta
lugar: La Gran Antena del Borde
personajes: Vex, Gheco, Onda, Zus
carta: lazy por ruta | cada página, su propio paquete · un <Suspense> alrededor de <Routes> · se baja la página que se visita
recompensa: xp 10, oro 10
```

#### Escena
La app del Borde tiene tres caminos (R05-N02): *Inicio*, *Antenas* y *Mapa*. Hoy, quien entra se baja **las tres páginas**, aunque visite una sola. Zus propone repartirlas: un paquete por camino.

#### Gheco sugiere
Las **páginas** de las rutas son las mejores candidatas para `lazy`: cada una se baja cuando alguien va a ese camino. Un solo `Suspense` alrededor de `<Routes>` alcanza para todas:

```tsx
const Antenas = lazy(() => import('./Antenas'));
const Mapa = lazy(() => import('./Mapa'));

<Suspense fallback={<p>Cargando…</p>}>
  <Routes>
    …
    <Route path="/antenas" element={<Antenas />} />
  </Routes>
</Suspense>
```

#### Desafío
Hacé que cada página se baje recién cuando se visita.

#### Pasos
1. Tocá **Ejecutar**: se bajan las dos páginas, aunque solo se visita *Antenas*.
2. Cambiá los dos `import` de las páginas por `lazy(() => import('./…'))`, e importá `lazy` y `Suspense` de `'react'`.
3. Envolvé `<Routes>` en `<Suspense fallback={<p>Cargando…</p>}>`.
4. Tocá **Ejecutar**: solo se baja la página de antenas.

#### Archivos
Antenas.tsx
```tsx
console.log('Se bajó la página de antenas');

export default function Antenas() {
  return <h2>Las cuarenta antenas</h2>;
}
```

Mapa.tsx
```tsx
console.log('Se bajó la página del mapa');

export default function Mapa() {
  return <h2>El mapa del Borde</h2>;
}
```

#### Eventos
```
click a "Antenas"
```

#### Estado
```
h2
ruta
```

#### Código inicial
```tsx
import { BrowserRouter, Routes, Route, Link } from 'react-router';
import Antenas from './Antenas';
import Mapa from './Mapa';

export default function App() {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Inicio</Link> <Link to="/antenas">Antenas</Link> <Link to="/mapa">Mapa</Link>
      </nav>
      <Routes>
        <Route path="/" element={<h2>Bienvenida al Borde</h2>} />
        <Route path="/antenas" element={<Antenas />} />
        <Route path="/mapa" element={<Mapa />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
Se bajó la página de antenas
── Estado ──
h2: Las cuarenta antenas
ruta: /antenas
```

#### Solución
```tsx
import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router';

const Antenas = lazy(() => import('./Antenas'));
const Mapa = lazy(() => import('./Mapa'));

export default function App() {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Inicio</Link> <Link to="/antenas">Antenas</Link> <Link to="/mapa">Mapa</Link>
      </nav>
      <Suspense fallback={<p>Cargando…</p>}>
        <Routes>
          <Route path="/" element={<h2>Bienvenida al Borde</h2>} />
          <Route path="/antenas" element={<Antenas />} />
          <Route path="/mapa" element={<Mapa />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
```

#### Al superarla
Quien va a *Antenas* se baja solo *Antenas*. Zus hace la cuenta con su ojo ámbar: un tercio del peso. —Y el mapa, solo para quien lo quiere —dice, orgulloso.

#### Imagen
- la Gran Antena del Borde (una torre de vidrio altísima al borde de la nube, con platos de luz que apuntan a las antenas chicas del horizonte; arriba, una sala de emisión con una consola grande); tres caminos de luz salen de la consola y solo uno se enciende, con un paquete chico viajando.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) reparte paquetes con sus brazos de latón.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes), Vex (androide de vitral con una luz en el centro del cuerpo y las líneas de neón de los brazos encendidas hasta los hombros, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R05-N08-P3 · La carpeta del Borde

```meta
lugar: La Gran Antena del Borde
personajes: Vex, Gheco, Onda
criatura: goblin
carta: basename | la app vive en una carpeta (/borde/) · <BrowserRouter basename="/borde"> · los enlaces llevan la carpeta adelante
recompensa: xp 15, monedas 3
```

#### Escena
La Gran Antena no le da a la app todo el sitio: le da una **carpeta**, `/borde/`. Pero los enlaces del menú llevan a `/antenas`, fuera de la carpeta, y allá no hay nada.

#### Gheco sugiere
Cuando la app vive en una carpeta, React Router tiene que saberlo, con `basename`:

```tsx
<BrowserRouter basename="/borde">
```

Con eso, `<Link to="/antenas">` lleva a `/borde/antenas`, y las rutas se siguen escribiendo **sin** la carpeta (`path="/antenas"`). (En `vite.config.ts` va lo mismo, `base: '/borde/'`, para que los archivos de la app se busquen ahí: está en la explicación.)

En la caja, la app publicada arranca en su carpeta.

#### Desafío
Decile a React Router que la app vive en `/borde`.

#### Pasos
1. Tocá **Ejecutar**: el enlace lleva a `/antenas`.
2. Agregale `basename="/borde"` a `<BrowserRouter>`.
3. Tocá **Ejecutar**: el enlace y la ruta tienen que ser `/borde/antenas`.

#### Eventos
```
click a "Antenas"
```

#### Estado
```
nav a:last-child @href
ruta
h2
```

#### Código inicial
```tsx
import { BrowserRouter, Routes, Route, Link } from 'react-router';

// La app se publica en una carpeta de la Gran Antena: https://antena.prismalia/borde/
export default function App() {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Inicio</Link> <Link to="/antenas">Antenas</Link>
      </nav>
      <Routes>
        <Route path="/" element={<h2>Bienvenida al Borde</h2>} />
        <Route path="/antenas" element={<h2>Las cuarenta antenas</h2>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
nav a:last-child @href: /borde/antenas
ruta: /borde/antenas
h2: Las cuarenta antenas
```

#### Solución
```tsx
import { BrowserRouter, Routes, Route, Link } from 'react-router';

// La app se publica en una carpeta de la Gran Antena: https://antena.prismalia/borde/
export default function App() {
  return (
    <BrowserRouter basename="/borde">
      <nav>
        <Link to="/">Inicio</Link> <Link to="/antenas">Antenas</Link>
      </nav>
      <Routes>
        <Route path="/" element={<h2>Bienvenida al Borde</h2>} />
        <Route path="/antenas" element={<h2>Las cuarenta antenas</h2>} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
El enlace dice `/borde/antenas`, y la página aparece en su carpeta. —Cada uno en su casa —dice Onda—. La Gran Antena tiene lugar para muchas apps.

#### Imagen
- la Gran Antena del Borde (una torre de vidrio altísima al borde de la nube, con platos de luz que apuntan a las antenas chicas del horizonte; arriba, una sala de emisión con una consola grande); la consola muestra carpetas de luz y una que dice */borde/*; un camino de luz entra en ella.
- Un goblin de estática que cambia los carteles de lugar.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes), Vex (androide de vitral con una luz en el centro del cuerpo y las líneas de neón de los brazos encendidas hasta los hombros, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R05-N08-P4 · Funciona en mi compu

```meta
lugar: La Gran Antena del Borde
personajes: Vex, Gheco, Onda
criatura: orc
carta: Variables de entorno | .env y .env.production · import.meta.env.VITE_PUERTO · cada lugar, su dirección, sin tocar el código
recompensa: xp 15, monedas 3
```

#### Escena
En el galpón de Onda, la app pide los puestos a `http://localhost:8000`, su compu. Publicada en la Gran Antena, esa dirección no existe: el Puerto está en `/puerto`. —¿Y tengo que cambiar el código cada vez que publico? —pregunta Onda.

#### Gheco sugiere
No: lo que cambia de un lugar a otro va en **variables de entorno**, en archivos `.env` al lado del proyecto. Vite las pone en `import.meta.env`, pero **solo** las que empiezan con `VITE_`:

```
# .env (en tu compu)
VITE_PUERTO=http://localhost:8000

# .env.production (al publicar, pisa a la de arriba)
VITE_PUERTO=/puerto
```

```tsx
const PUERTO = import.meta.env.VITE_PUERTO;
```

`localhost` es tu propia compu. `npm run dev` (el comando que abre la app en tu compu mientras la hacés) usa `.env`; `npm run build` usa `.env` y, encima, `.env.production`. En la caja, **Ejecutar es como la versión publicada**. Los dos archivos están en las solapas.

#### Desafío
Usá la variable `VITE_PUERTO` en lugar de la dirección escrita a mano.

#### Pasos
1. Tocá **Ejecutar**: el pedido a `localhost` no llega (*sin red*).
2. Cambiá `'http://localhost:8000'` por `import.meta.env.VITE_PUERTO`.
3. Tocá **Ejecutar**: el pedido va a `/puerto/puestos` y aparecen los cuatro puestos.

#### Archivos
.env
```env
VITE_PUERTO=http://localhost:8000
```

.env.production
```production
VITE_PUERTO=/puerto
```

#### Estado
```
pedidos
li #
.error
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

const PUERTO = 'http://localhost:8000';

type Puesto = { id: number; nombre: string };

export default function Puestos() {
  const [puestos, setPuestos] = useState<Puesto[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${PUERTO}/puestos`)
      .then((res) => res.json())
      .then(setPuestos)
      .catch(() => setError('No hay conexión con el Puerto'));
  }, []);

  return (
    <main>
      <h2>Puestos conectados</h2>
      {error && <p className="error">{error}</p>}
      <ul>
        {puestos.map((p) => <li key={p.id}>{p.nombre}</li>)}
      </ul>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
pedidos: GET /puerto/puestos → 200
li #: 4
.error: (no hay)
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

const PUERTO = import.meta.env.VITE_PUERTO;

type Puesto = { id: number; nombre: string };

export default function Puestos() {
  const [puestos, setPuestos] = useState<Puesto[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${PUERTO}/puestos`)
      .then((res) => res.json())
      .then(setPuestos)
      .catch(() => setError('No hay conexión con el Puerto'));
  }, []);

  return (
    <main>
      <h2>Puestos conectados</h2>
      {error && <p className="error">{error}</p>}
      <ul>
        {puestos.map((p) => <li key={p.id}>{p.nombre}</li>)}
      </ul>
    </main>
  );
}
```

#### Al superarla
Los cuatro puestos aparecen en la app publicada, y en la compu de Onda siguen andando contra su `localhost`. El mismo código, en los dos lugares. —Ahora sí —dice Onda—: el código no sabe dónde vive, y no le importa.

#### Imagen
- la Gran Antena del Borde (una torre de vidrio altísima al borde de la nube, con platos de luz que apuntan a las antenas chicas del horizonte; arriba, una sala de emisión con una consola grande); en la consola, dos tarjetas de luz: *.env* (con una casita) y *.env.production* (con la antena).
- Un orco de estática que grita direcciones viejas.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes), Vex (androide de vitral con una luz en el centro del cuerpo y las líneas de neón de los brazos encendidas hasta los hombros, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R05-N08-P5 · El panel que se coló

```meta
lugar: La Gran Antena del Borde
personajes: Vex, Gheco, Onda, Amancio
carta: DEV y PROD | import.meta.env.DEV es true en tu compu (npm run dev) · al publicar, false · lo de probar, solo mientras probás
recompensa: xp 15, monedas 4
```

#### Escena
Amancio abre la app publicada, y su lector le lee un renglón rarísimo: *«señal igual tres, modo igual production»*. Es el panel de pruebas de Onda… que se publicó junto con la app.

#### Gheco sugiere
Vite también da `import.meta.env.DEV` (verdadero en tu compu, con `npm run dev`), `import.meta.env.PROD` (verdadero en la versión publicada) y `import.meta.env.MODE` (`'development'` o `'production'`). Lo que solo sirve para probar se muestra solo en desarrollo:

```tsx
{import.meta.env.DEV && <PanelDePruebas señal={señal} />}
```

(El panel usa `<pre>`, una etiqueta que muestra el texto tal cual, con letra de máquina.) Al publicar, Vite sabe que `DEV` es `false` y **ni siquiera manda** el código del panel. (En el botón, `Math.min(4, señal + 1)` da el menor de los dos: la señal no pasa de 4.)

#### Desafío
Mostrá el panel de pruebas solo en desarrollo.

#### Pasos
1. Tocá **Ejecutar**: en la versión publicada se ve el panel.
2. Antes de `<PanelDePruebas …/>`, agregá `import.meta.env.DEV &&`.
3. Tocá **Ejecutar**: el panel no tiene que estar.

#### Eventos
```
click button "Apuntar mejor"
```

#### Estado
```
#barras
#panel
```

#### Código inicial
```tsx
import { useState } from 'react';

// Un panel para Onda: muestra el estado por dentro mientras prueba en su compu
function PanelDePruebas({ señal }: { señal: number }) {
  return <pre id="panel">señal = {señal} · modo = {import.meta.env.MODE}</pre>;
}

export default function App() {
  const [señal, setSeñal] = useState(3);

  return (
    <main>
      <h1>Antena Norte</h1>
      <p id="barras">{señal} de 4 barras</p>
      <button onClick={() => setSeñal(Math.min(4, señal + 1))}>Apuntar mejor</button>
      {<PanelDePruebas señal={señal} />}
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
#barras: 4 de 4 barras
#panel: (no hay)
```

#### Solución
```tsx
import { useState } from 'react';

// Un panel para Onda: muestra el estado por dentro mientras prueba en su compu
function PanelDePruebas({ señal }: { señal: number }) {
  return <pre id="panel">señal = {señal} · modo = {import.meta.env.MODE}</pre>;
}

export default function App() {
  const [señal, setSeñal] = useState(3);

  return (
    <main>
      <h1>Antena Norte</h1>
      <p id="barras">{señal} de 4 barras</p>
      <button onClick={() => setSeñal(Math.min(4, señal + 1))}>Apuntar mejor</button>
      {import.meta.env.DEV && <PanelDePruebas señal={señal} />}
    </main>
  );
}
```

#### Al superarla
El renglón raro desaparece de la app publicada, y en la compu de Onda el panel sigue ahí, para cuando lo necesite. Amancio asiente: —Ahora la antena me dice lo que me importa.

#### Imagen
- la Gran Antena del Borde (una torre de vidrio altísima al borde de la nube, con platos de luz que apuntan a las antenas chicas del horizonte; arriba, una sala de emisión con una consola grande); un panel de pruebas desordenado (números y flechas) que se apaga y queda solo en una pantalla chica de la consola de Onda.
- Amancio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) con su perro guía de cristal escucha su lector, tranquilo.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes), Vex (androide de vitral con una luz en el centro del cuerpo y las líneas de neón de los brazos encendidas hasta los hombros, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R05-N08-P6 · El Borde, encendido

```meta
lugar: La Gran Antena del Borde
personajes: Vex, Gheco, Onda, Zus, Amancio
carta: Lista para publicar | lazy por página · basename de la carpeta · VITE_ para lo que cambia · DEV para lo de probar
recompensa: xp 20, oro 15
```

#### Escena
Es la hora: la app del Borde entera sube a la Gran Antena. Onda repasa la lista de lo que aprendieron, y la app tiene **todos** los descuidos juntos.

#### Gheco sugiere
Repasá los cuatro:
- la página de antenas, con `lazy` y un `Suspense` alrededor de `<Routes>`;
- `basename="/borde"`, porque la app vive en esa carpeta;
- la dirección del Puerto, con `import.meta.env.VITE_PUERTO`;
- el panel, solo con `import.meta.env.DEV`.

#### Desafío
Dejá la app lista para publicar.

#### Pasos
1. Tocá **Ejecutar** y mirá la salida, la ruta, los pedidos y el panel.
2. Pasá `Antenas` a `lazy` y envolvé `<Routes>` en `<Suspense fallback={<p>Cargando…</p>}>`.
3. Agregale `basename="/borde"` al `<BrowserRouter>`.
4. Usá `import.meta.env.VITE_PUERTO` para `PUERTO`.
5. Mostrá el `<pre id="panel">` solo con `import.meta.env.DEV &&`.
6. Tocá **Ejecutar**.

#### Archivos
Antenas.tsx
```tsx
console.log('Se bajó la página de antenas');

export default function Antenas({ puestos }: { puestos: string[] }) {
  return (
    <section>
      <h2>Antenas conectadas a {puestos.length} puestos</h2>
      <ul>
        {puestos.map((p) => <li key={p}>{p}</li>)}
      </ul>
    </section>
  );
}
```

.env
```env
VITE_PUERTO=http://localhost:8000
```

.env.production
```production
VITE_PUERTO=/puerto
```

#### Eventos
```
click a "Antenas"
```

#### Estado
```
ruta
pedidos
h2
#panel
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router';
import Antenas from './Antenas';

const PUERTO = 'http://localhost:8000';

export default function App() {
  const [puestos, setPuestos] = useState<string[]>([]);

  useEffect(() => {
    fetch(`${PUERTO}/puestos`)
      .then((res) => res.json())
      .then((datos: { nombre: string }[]) => setPuestos(datos.map((p) => p.nombre)))
      .catch(() => setPuestos([]));
  }, []);

  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Inicio</Link> <Link to="/antenas">Antenas</Link>
      </nav>
      <Routes>
        <Route path="/" element={<h2>Bienvenida al Borde</h2>} />
        <Route path="/antenas" element={<Antenas puestos={puestos} />} />
      </Routes>
      <pre id="panel">{puestos.length} puestos · {PUERTO}</pre>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
Se bajó la página de antenas
── Estado ──
ruta: /borde/antenas
pedidos: GET /puerto/puestos → 200
h2: Antenas conectadas a 4 puestos
#panel: (no hay)
```

#### Solución
```tsx
import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router';

const Antenas = lazy(() => import('./Antenas'));
const PUERTO = import.meta.env.VITE_PUERTO;

export default function App() {
  const [puestos, setPuestos] = useState<string[]>([]);

  useEffect(() => {
    fetch(`${PUERTO}/puestos`)
      .then((res) => res.json())
      .then((datos: { nombre: string }[]) => setPuestos(datos.map((p) => p.nombre)))
      .catch(() => setPuestos([]));
  }, []);

  return (
    <BrowserRouter basename="/borde">
      <nav>
        <Link to="/">Inicio</Link> <Link to="/antenas">Antenas</Link>
      </nav>
      <Suspense fallback={<p>Cargando…</p>}>
        <Routes>
          <Route path="/" element={<h2>Bienvenida al Borde</h2>} />
          <Route path="/antenas" element={<Antenas puestos={puestos} />} />
        </Routes>
      </Suspense>
      {import.meta.env.DEV && <pre id="panel">{puestos.length} puestos · {PUERTO}</pre>}
    </BrowserRouter>
  );
}
```

#### Al superarla
Onda aprieta el botón grande de la consola. La Gran Antena zumba, y cuarenta rayos de luz salen hacia el horizonte: en cada antena chica se enciende la app del Borde, liviana, en su carpeta, hablando con el Puerto. Amancio escucha su lector leer los cuatro puestos, uno por uno.

Arriba, el enjambre de drones se detiene en el aire. Por primera vez, no zumba: **escucha**. Y después se lanza hacia la Gran Antena.

#### Imagen
- la Gran Antena del Borde (una torre de vidrio altísima al borde de la nube, con platos de luz que apuntan a las antenas chicas del horizonte; arriba, una sala de emisión con una consola grande) encendida: cuarenta rayos de luz hacia las antenas del horizonte.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes) con la mano en el botón grande; Zus (dron redondo de vidrio y latón, un ojo ámbar) y Amancio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) con su perro guía de cristal a su lado.
- Vex (androide de vitral con una luz en el centro del cuerpo y las líneas de neón de los brazos encendidas hasta los hombros, chaqueta obsidiana con ribetes cian) y Gheco miran hacia arriba: el enjambre de drones de vidrio con forma de pájaro se lanza hacia la torre.

## R05-N09 · Jefe: los Drones Sin Señal

```meta
tipo: jefe
padre: R05-N08
precio: 10
criatura: dragon
insignia: Antena del Enjambre
insignia_descripcion: Venciste a los Drones Sin Señal: tus pantallas esperan, avisan, se cuidan de lo que falla y no dejan que lo viejo pise a lo nuevo.
usa: react.datos, react.router, react.acciones, react.accesibilidad
```

### Crónica

La nube de drones termina de juntarse sobre el Borde y forma una figura enorme: un **enjambre** con forma de pájaro, hecho de cientos de drones de vidrio que zumban y titilan. Cada vez que bate las alas, una antena se cae, una pantalla se cuelga o un mensaje llega tarde y pisa a otro.

—Son los **Drones Sin Señal** —dice Onda, con los auriculares en el cuello—. Se alimentan de las pantallas que no saben esperar. Las que se cuelgan en *Cargando…*, las que se caen enteras por un error, las que muestran lo viejo encima de lo nuevo.

Amancio, desde la cabina, levanta el bastón hacia el ruido. —Y las que no avisan —agrega—. Esas les encantan.

### Objetivos

- Integrar todo lo de las Antenas: pedidos con cargando, error y cancelación; rutas con parámetros; límites de error; avisos que se leen.
- Encontrar y arreglar cada **truco** de los drones.

### Antes de empezar

- Los nodos de las Antenas del Borde (R05-N01 a R05-N08).

### Explicación

#### Cómo encarar un jefe
1. **Leé la consigna entera** y mirá qué tiene que mostrar la pantalla al final.
2. **Ejecutá el código como está**, y mirá los pedidos del tablero: cuáles salen, cuáles vuelven y cómo.
3. **Buscá los trucos de los drones** (la tabla de abajo).
4. **Arreglalos de a uno**, y ejecutá después de cada cambio.

#### Los trucos de los drones
| Los drones… | La defensa |
|---|---|
| contestan con un error (404, 500) y la pantalla lo toma como datos | `if (!res.ok) throw new Error(datos.error)` |
| dejan la pantalla colgada en *Cargando…* cuando algo falla | `setCargando(false)` en el `finally` |
| contestan tarde y lo viejo pisa a lo nuevo | `AbortController` en la limpieza, y `[id]` en la lista |
| rompen una pieza y se llevan toda la app | un **límite de error** alrededor de lo que puede fallar |
| cambian el aviso en silencio | `role="status"` |

### Micro-misión R05-N09-P1 · El dron fantasma

```meta
lugar: El Borde, bajo el enjambre
personajes: Vex, Gheco, Onda, los Drones Sin Señal
criatura: orc
carta: Truco 1 | el dron 9 no existe: el Puerto contesta 404 · sin res.ok, el error se toma como datos y la pieza revienta
recompensa: xp 15, monedas 3
```

#### Escena
El primer truco: un dron del enjambre se hace pasar por el **dron 9** de la red. La pantalla le pide sus datos al Puerto, que contesta que no existe… y la pantalla, que no lo revisa, intenta leer el nombre de un dron que no hay. Revienta.

#### Gheco sugiere
El Puerto contesta con un 404 («no existe») y `{ error: '…' }`. Sin mirar `res.ok`, ese objeto termina en `setPuesto`, y `puesto.nombre.toUpperCase()` (pasar a mayúsculas) revienta. Lanzá el error y mostralo:

```tsx
if (!res.ok) throw new Error(datos.error);
```

#### Desafío
Hacé que la pantalla muestre el error del dron 9 en vez de reventar.

#### Pasos
1. Tocá **Ejecutar**: aparece el orco (`Cannot read properties of undefined`).
2. En `pedir`, después de `const datos = await res.json();`, agregá `if (!res.ok) throw new Error(datos.error);`.
3. Tocá **Ejecutar**. Tiene que verse el aviso del Puerto.

#### Ruta
```
/dron/9
```

#### Estado
```
.estado
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useParams } from 'react-router';

type Puesto = { id: number; nombre: string; precio: number };

function Dron() {
  const { id } = useParams();
  const [puesto, setPuesto] = useState<Puesto | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const control = new AbortController();
    async function pedir() {
      try {
        const res = await fetch(`/puerto/puestos/${id}`, { signal: control.signal });
        const datos = await res.json();
        setPuesto(datos);
      } catch (e) {
        if (control.signal.aborted) return;
        setError(e instanceof Error ? e.message : 'Algo falló.');
      }
    }
    pedir();
    return () => control.abort();
  }, [id]);

  if (error) return <p className="estado">{error}</p>;
  if (!puesto) return <p className="estado">Cargando…</p>;
  return <p className="estado">Dron {id}: {puesto.nombre.toUpperCase()}</p>;
}

export default function Red() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/dron/:id" element={<Dron />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
.estado: No hay ningún puesto con el número 9.
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useParams } from 'react-router';

type Puesto = { id: number; nombre: string; precio: number };

function Dron() {
  const { id } = useParams();
  const [puesto, setPuesto] = useState<Puesto | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const control = new AbortController();
    async function pedir() {
      try {
        const res = await fetch(`/puerto/puestos/${id}`, { signal: control.signal });
        const datos = await res.json();
        if (!res.ok) throw new Error(datos.error);
        setPuesto(datos);
      } catch (e) {
        if (control.signal.aborted) return;
        setError(e instanceof Error ? e.message : 'Algo falló.');
      }
    }
    pedir();
    return () => control.abort();
  }, [id]);

  if (error) return <p className="estado">{error}</p>;
  if (!puesto) return <p className="estado">Cargando…</p>;
  return <p className="estado">Dron {id}: {puesto.nombre.toUpperCase()}</p>;
}

export default function Red() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/dron/:id" element={<Dron />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
La pantalla no revienta: dice, tranquila, que no hay ningún dron con ese número. El dron fantasma, descubierto, se apaga y cae del enjambre como una piedrita de vidrio. El pájaro de drones pierde una pluma.

#### Imagen
- Un enjambre enorme de drones de vidrio con forma de pájaro sobre el Borde; un dron se apaga y cae como una piedrita.
- Una pantalla de la red con un aviso tranquilo: *No hay ningún dron con ese número*.
- Vex (androide de vitral con una luz en el centro del cuerpo y líneas de neón en los brazos, chaqueta obsidiana con ribetes cian), Onda (auriculares, campera técnica cerrada gris con ribetes verdes) y Gheco.

### Micro-misión R05-N09-P2 · La pantalla colgada

```meta
lugar: El Borde, bajo el enjambre
personajes: Vex, Gheco, Onda, los Drones Sin Señal
criatura: ogre
carta: Truco 2 | si el pedido falla, el «cargando» se queda prendido · setCargando(false) en el finally
recompensa: xp 15, monedas 3
```

#### Escena
Segundo truco: los drones tiran la torre de la grúa. La pantalla del estado del muelle muestra el error… **y** sigue diciendo *Cargando…* al lado, como si todavía esperara.

#### Gheco sugiere
`setCargando(false)` está solo en el camino bueno. Si algo falla, nadie lo apaga. Va en el `finally`, que corre siempre:

```tsx
} finally {
  if (!control.signal.aborted) setCargando(false);
}
```

#### Desafío
Apagá el «cargando» también cuando el pedido falla.

#### Pasos
1. Tocá **Ejecutar**: se ven el error y el *Cargando…*.
2. Sacá `setCargando(false);` de adentro del `try`.
3. Después del `catch`, agregá el `finally` de arriba.
4. Tocá **Ejecutar**. Tiene que quedar solo el error.

#### Estado
```
.cargando #
.error
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

export default function Muelle() {
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const control = new AbortController();
    async function pedir() {
      try {
        const res = await fetch('/puerto/error', { signal: control.signal });
        const datos = await res.json();
        if (!res.ok) throw new Error(datos.error);
        setMensaje(datos.mensaje);
        setCargando(false);
      } catch (e) {
        if (control.signal.aborted) return;
        setError(e instanceof Error ? e.message : 'Algo falló.');
      }
    }
    pedir();
    return () => control.abort();
  }, []);

  return (
    <main>
      {cargando && <p className="cargando">Cargando…</p>}
      {error && <p className="error">{error}</p>}
      {mensaje && <p>{mensaje}</p>}
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.cargando #: 0
.error: Se cayó una grúa en el muelle. Probá más tarde.
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

export default function Muelle() {
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const control = new AbortController();
    async function pedir() {
      try {
        const res = await fetch('/puerto/error', { signal: control.signal });
        const datos = await res.json();
        if (!res.ok) throw new Error(datos.error);
        setMensaje(datos.mensaje);
      } catch (e) {
        if (control.signal.aborted) return;
        setError(e instanceof Error ? e.message : 'Algo falló.');
      } finally {
        if (!control.signal.aborted) setCargando(false);
      }
    }
    pedir();
    return () => control.abort();
  }, []);

  return (
    <main>
      {cargando && <p className="cargando">Cargando…</p>}
      {error && <p className="error">{error}</p>}
      {mensaje && <p>{mensaje}</p>}
    </main>
  );
}
```

#### Al superarla
El *Cargando…* se apaga, y queda solo el aviso de la grúa: claro, quieto, honesto. Los drones que zumbaban alrededor de la pantalla colgada se quedan sin nada que comer y se desprenden del enjambre. El pájaro pierde un ala de luz.

#### Imagen
- El enjambre-pájaro de drones perdiendo un ala, que se deshace en drones sueltos y apagados.
- Una pantalla con un solo aviso, sin el *Cargando…*.
- Vex (androide de vitral con una luz en el centro del cuerpo y líneas de neón en los brazos, chaqueta obsidiana con ribetes cian), Onda y Gheco.

### Micro-misión R05-N09-P3 · El eco del dron lento

```meta
lugar: El Borde, bajo el enjambre
personajes: Vex, Gheco, Onda, los Drones Sin Señal
criatura: troll
carta: Truco 3 | se cambia de camino y la respuesta vieja llega tarde y pisa · AbortController en la limpieza y [id] en la lista
recompensa: xp 15, monedas 4
```

#### Escena
Tercer truco: Vex abre el canal del **dron lento** y enseguida cambia al del **dron cercano**. Pero el lento contesta tarde, y su mensaje aparece en la pantalla del cercano. El enjambre se ríe con un zumbido.

#### Gheco sugiere
Hay **dos** trucos juntos:
- el efecto tiene `[]`: al cambiar de camino, no vuelve a pedir;
- no hay limpieza: la respuesta vieja pisa a la nueva.

```tsx
useEffect(() => {
  const control = new AbortController();
  … fetch(…, { signal: control.signal }) …
  return () => control.abort();
}, [canal]);
```

#### Desafío
Hacé que la pantalla muestre siempre el canal del camino.

#### Pasos
1. Tocá **Ejecutar**: en `/canal/hola` se ve el mensaje del lento.
2. Creá el `control` al principio del efecto y pasale `{ signal: control.signal }` al `fetch`.
3. En el `catch`, agregá `if (control.signal.aborted) return;` al principio.
4. Devolvé `() => control.abort()` y cambiá `[]` por `[canal]`.
5. Tocá **Ejecutar**. Tiene que verse el saludo de Elefa, y el pedido lento, cortado.

#### Ruta
```
/canal/lento
```

#### Eventos
```
ir /canal/hola
```

#### Estado
```
.mensaje
pedidos
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useParams } from 'react-router';

function Canal() {
  const { canal } = useParams();
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    async function pedir() {
      try {
        const res = await fetch(`/puerto/${canal}`);
        const datos = await res.json();
        setMensaje(datos.mensaje);
      } catch (e) {
        setMensaje(e instanceof Error ? e.message : 'Algo falló.');
      }
    }
    pedir();
  }, []);

  return <p className="mensaje">{mensaje}</p>;
}

export default function Red() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/canal/:canal" element={<Canal />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
.mensaje: ¡Hola, Nima! Te escribe Elefa desde el Puerto.
pedidos: GET /puerto/lento → cancelado
pedidos: GET /puerto/hola → 200
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useParams } from 'react-router';

function Canal() {
  const { canal } = useParams();
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    const control = new AbortController();
    async function pedir() {
      try {
        const res = await fetch(`/puerto/${canal}`, { signal: control.signal });
        const datos = await res.json();
        setMensaje(datos.mensaje);
      } catch (e) {
        if (control.signal.aborted) return;
        setMensaje(e instanceof Error ? e.message : 'Algo falló.');
      }
    }
    pedir();
    return () => control.abort();
  }, [canal]);

  return <p className="mensaje">{mensaje}</p>;
}

export default function Red() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/canal/:canal" element={<Canal />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
Vex cambia de canal y la señal del dron lento se **corta** en el aire. La pantalla muestra el saludo de Elefa, limpio. El enjambre deja de reírse: sin ecos que confundan, pierde su otra ala, y lo que queda es un cuerpo de drones que zumba bajito, desesperado.

#### Imagen
- El enjambre de drones sin alas, un cuerpo apretado que zumba bajito; una señal cortada en el aire con chispas.
- Una pantalla con el saludo de Elefa, desde el Puerto.
- Vex (androide de vitral con una luz en el centro del cuerpo y líneas de neón en los brazos, chaqueta obsidiana con ribetes cian), Onda y Gheco.

### Micro-misión R05-N09-P4 · La red que aguanta

```meta
lugar: El Borde, bajo el enjambre
personajes: Vex, Gheco, Onda, Amancio, Ohm, los Drones Sin Señal
carta: Los Drones, vencidos | marco con NavLink y Outlet · el pedido por parámetro con res.ok, AbortController y finally · un límite de error · role="status"
recompensa: xp 30, oro 20
item: Antena del Enjambre
```

#### Escena
Lo que queda del enjambre se tira entero contra la **red de drones** del Borde: la pantalla donde la gente elige un dron y ve su puesto. Tiene que aguantar todo junto: drones que no existen, gente que toca rápido, piezas que se rompen y avisos que nadie escucha.

#### Gheco sugiere
La red ya tiene el marco, las rutas y el escudo. Buscá lo que falta:
1. En `Detalle`: `res.ok`, el `AbortController` (con la `signal`, el `if` en el `catch` y la limpieza), el `finally` con `setCargando(false)` y `[id]`.
2. En `Marco`: el `<Outlet />` adentro del `<Escudo>`.
3. En `Detalle`: `role="status"` en el estado.

#### Desafío
Desarmá el último ataque del enjambre.

#### Pasos
1. Completá el efecto de `Detalle` con todo lo del punto 1.
2. En `Marco`, poné `<Outlet />` adentro del `<Escudo>`.
3. Agregale `role="status"` al `<p className="estado">`.
4. Tocá **Ejecutar**. Se toca el dron 2 y enseguida el 9: tiene que quedar el aviso del 9, el dron 9 iluminado en el menú y el pedido del 2, cortado.

#### Eventos
```
click a "Dron 2"
click a "Dron 9"
```

#### Estado
```
.estado
.estado @role
.active
pedidos
```

#### Código inicial
```tsx
import { Component, useEffect, useState, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Outlet, useParams } from 'react-router';

class Escudo extends Component<{ children: ReactNode }, { error: Error | null }> {
  override state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  override render() {
    if (this.state.error) return <p className="caido">Dron caído: {this.state.error.message}</p>;
    return this.props.children;
  }
}

type Puesto = { id: number; nombre: string; precio: number };

function Marco() {
  return (
    <main>
      <h1>La red de drones</h1>
      <nav>
        {[1, 2, 9].map((n) => <NavLink key={n} to={`/dron/${n}`}>Dron {n}</NavLink>)}
      </nav>
      <Escudo>
        <p>Elegí un dron</p>
      </Escudo>
    </main>
  );
}

function Detalle() {
  const { id } = useParams();
  const [puesto, setPuesto] = useState<Puesto | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function pedir() {
      setCargando(true);
      setError('');
      try {
        const res = await fetch(`/puerto/puestos/${id}`);
        const datos = await res.json();
        setPuesto(datos);
        setCargando(false);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Algo falló.');
      }
    }
    pedir();
  }, []);

  let estado = '';
  if (cargando) estado = 'Cargando…';
  else if (error) estado = error;
  else if (puesto) estado = `Dron ${id}: ${puesto.nombre.toUpperCase()}`;

  return <p className="estado">{estado}</p>;
}

export default function Red() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Marco />}>
          <Route path="dron/:id" element={<Detalle />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
.estado: No hay ningún puesto con el número 9.
.estado @role: status
.active: Dron 9
pedidos: GET /puerto/puestos/2 → cancelado
pedidos: GET /puerto/puestos/9 → 404
```

#### Solución
```tsx
import { Component, useEffect, useState, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Outlet, useParams } from 'react-router';

class Escudo extends Component<{ children: ReactNode }, { error: Error | null }> {
  override state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  override render() {
    if (this.state.error) return <p className="caido">Dron caído: {this.state.error.message}</p>;
    return this.props.children;
  }
}

type Puesto = { id: number; nombre: string; precio: number };

function Marco() {
  return (
    <main>
      <h1>La red de drones</h1>
      <nav>
        {[1, 2, 9].map((n) => <NavLink key={n} to={`/dron/${n}`}>Dron {n}</NavLink>)}
      </nav>
      <Escudo>
        <Outlet />
      </Escudo>
    </main>
  );
}

function Detalle() {
  const { id } = useParams();
  const [puesto, setPuesto] = useState<Puesto | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const control = new AbortController();
    async function pedir() {
      setCargando(true);
      setError('');
      try {
        const res = await fetch(`/puerto/puestos/${id}`, { signal: control.signal });
        const datos = await res.json();
        if (!res.ok) throw new Error(datos.error);
        setPuesto(datos);
      } catch (e) {
        if (control.signal.aborted) return;
        setError(e instanceof Error ? e.message : 'Algo falló.');
      } finally {
        if (!control.signal.aborted) setCargando(false);
      }
    }
    pedir();
    return () => control.abort();
  }, [id]);

  let estado = '';
  if (cargando) estado = 'Cargando…';
  else if (error) estado = error;
  else if (puesto) estado = `Dron ${id}: ${puesto.nombre.toUpperCase()}`;

  return <p className="estado" role="status">{estado}</p>;
}

export default function Red() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Marco />}>
          <Route path="dron/:id" element={<Detalle />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
El enjambre se tira contra la red con todo lo que le queda… y la red aguanta. El dron que no existe muestra su aviso; el pedido viejo se corta en el aire; el lector de Amancio dice el estado en voz alta. Sin nada de qué alimentarse, los Drones Sin Señal se **desarman**: cientos de drones de vidrio se apagan y caen sobre el Borde como una lluvia mansa de cristales.

Onda junta uno del suelo, lo limpia con la manga y le gira la antenita. El dron se enciende, con una luz tímida y verde. —No eran malos —dice—. Solo estaban perdidos, sin nadie que los esperara bien.

Entonces Jexa baja desde el cielo. Sus tentáculos recorren el cuerpo de Vex, uno por uno, y van encendiendo **todas** las líneas de neón del traje: las de las piernas, las de la espalda, las del cuello. Vex brilla entera, de pies a cabeza. Solo queda un lugar oscuro: el **hueco del pecho**, justo abajo del Núcleo.

—El traje está completo —dice Jexa, con su voz de eco—. Lo que falta no se enciende con luz de Prismalia. Para eso tendrás que subir a la torre del que te hizo.

Todos miran hacia arriba. En lo más alto de la ciudad, entre nubes de neón, la **Torre del Vidriero** tiene una ventana encendida.

#### Imagen
- El Borde de Prismalia bajo una lluvia mansa de drones de vidrio apagados que caen como cristales; uno, en la mano de Onda, se enciende verde.
- Vex (androide de vitral celeste y violeta, con **todas** las líneas de neón del traje encendidas de pies a cabeza, chaqueta obsidiana con ribetes cian; un hueco oscuro en el pecho, abajo de la luz del Núcleo) mira hacia arriba; Jexa (medusa gigante de luz violeta con borde cian) con los tentáculos alrededor de ella.
- Onda (auriculares, campera técnica cerrada gris con ribetes verdes), Amancio (anteojos oscuros, bastón blanco, saco cerrado gris) con su perro guía de cristal, Ohm (robot bajito de latón, un ojo ámbar) y Gheco; al fondo, en lo más alto, la Torre del Vidriero con una ventana encendida.
