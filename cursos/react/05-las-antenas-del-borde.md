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
El enrutador elige **una** pantalla según la ruta:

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
`Link` cambia la ruta **sin recargar** la página (un `<a href>` común recargaría todo):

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
`useNavigate` devuelve una función para ir a otra ruta desde el código:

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
