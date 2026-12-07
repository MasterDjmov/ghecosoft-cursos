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
El «cargando» empieza en `true`, pero nadie lo apaga. Va en `finally`, que corre siempre, salga bien o mal:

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
Un `AbortController` corta el pedido. Reemplaza a la bandera: en vez de `vigente`, el `control`.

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
