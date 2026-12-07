# RAMA R03 · Las Avenidas de Carteles: efectos, referencias, ganchos propios y contexto

```meta
tipo: tronco
posicion: 3
```

## R03-N01 · useEffect: hablar con el afuera

```meta
tipo: tema
padre: R02-N11
precio: 10
criatura: troll
temas: react.efectos
usa: react.estado, react.eventos, js.dom
```

### Crónica

Con el torso y los brazos nuevos, Vex se siente otra. Pero todavía no tiene piernas, así que baja de los Talleres sobre su base flotante, con Vatio trotando al lado. Abajo empiezan las **Avenidas de Carteles**: calles anchísimas donde cada torre tiene un cartel gigante que habla con la ciudad. Uno marca la hora, otro cuenta los visitantes, otro le avisa al tranvía de luz cuándo pasar.

En la esquina la espera **Ohm**, el robot viejo de mantenimiento, con su escoba de luz. —Las piezas que armaste en los Talleres son buenas —dice, y su ojo ámbar parpadea—. Pero viven encerradas en su cartel. Acá un cartel tiene que **hablar con lo de afuera**: el nombre de la pestaña, el reloj de la ciudad, lo que quedó guardado. Para eso, las piezas tienen **efectos**.

### Objetivos

- Entender qué es un **efecto**: algo que la pieza hace **después** de dibujarse, para hablar con lo de afuera de React.
- Usar `useEffect` con su lista de **dependencias**: `[]` (una vez), `[dato]` (cuando cambia ese dato) o sin lista (después de cada dibujo).
- Reconocer al **troll** del efecto que cambia el estado sin lista y se repite sin fin.
- Guardar y leer de `localStorage` desde una pieza.
- Saber cuándo **no** hace falta un efecto: lo que se calcula con lo que ya hay.

### Antes de empezar

- R02-N05 (`useState`) y R02-N06 (eventos).
- `document.title` y `localStorage` se explican en la Feria (JavaScript): R02 (la página) y R05 (guardar datos). Acá alcanza con saber que `document.title` es el nombre de la pestaña y que `localStorage.setItem('clave', 'valor')` guarda un texto que sigue ahí la próxima vez.

### Explicación

#### Dibujar no es lo mismo que hacer
Una pieza de React es una función que **devuelve lo que hay que dibujar**. React la llama muchas veces (al principio y en cada cambio de estado), así que adentro del cuerpo no conviene **hacer** cosas con el afuera: cambiar el título de la pestaña, prender un reloj, guardar algo. Eso va en un **efecto**.

```tsx
import { useEffect, useState } from 'react';

export default function App() {
  const [visitas, setVisitas] = useState(0);

  useEffect(() => {
    document.title = `Visitas: ${visitas}`;   // hablar con el afuera
  }, [visitas]);

  return <button onClick={() => setVisitas(visitas + 1)}>Entrar</button>;
}
```

- `useEffect(función, dependencias)`: React **dibuja primero** y **después** corre la función.
- El segundo dato, la **lista de dependencias**, dice cuándo volver a correrla.

#### La lista de dependencias
| Escribís | El efecto corre… |
|---|---|
| `useEffect(f, [])` | **una sola vez**, después del primer dibujo |
| `useEffect(f, [visitas])` | después del primero y cada vez que **cambia** `visitas` |
| `useEffect(f)` (sin lista) | después de **cada** dibujo |

Regla práctica: en la lista va **todo lo que el efecto usa** de la pieza (estados y props). Si usa `visitas`, va `[visitas]`.

#### El troll del efecto sin fin
```tsx
useEffect(() => {
  setVistas(vistas + 1);   // cambia el estado…
});                         // …sin lista: corre después de cada dibujo
```
Cambiar el estado vuelve a dibujar; dibujar corre el efecto; el efecto cambia el estado… React corta con `Maximum update depth exceeded`. Con `[]`, corre una vez y listo.

#### Guardar y leer de `localStorage`
```tsx
const [barrio, setBarrio] = useState(() => localStorage.getItem('barrio') ?? 'Talleres');

useEffect(() => {
  localStorage.setItem('barrio', barrio);
}, [barrio]);
```
- Para **leer** al empezar, alcanza con el valor inicial de `useState`. Si le pasás una **función** (`() => …`), React la llama **una sola vez**, al principio, y no en cada dibujo.
- Para **guardar** cada vez que cambia, un efecto con `[barrio]`.

#### Cuándo no hace falta un efecto
Si un dato **se calcula** con otros que ya tenés, calculalo mientras dibujás:

```tsx
const total = precio * cantidad;   // ✓ sin estado y sin efecto
```
Guardarlo en otro estado y actualizarlo con un efecto hace que la pieza se dibuje **dos veces** por cada cambio, y por un instante muestra el número viejo.

### Código de ejemplo

```tsx
import { useEffect, useState } from 'react';

export default function App() {
  const [barrio, setBarrio] = useState(() => localStorage.getItem('barrio') ?? 'Talleres');

  useEffect(() => {
    document.title = `Prismalia: ${barrio}`;
    localStorage.setItem('barrio', barrio);
  }, [barrio]);

  return (
    <main>
      <p>Estás en: {barrio}</p>
      <button onClick={() => setBarrio('Avenidas')}>Ir a las Avenidas</button>
      <button onClick={() => setBarrio('Aduana')}>Ir a la Aduana</button>
    </main>
  );
}
```

Tocá **Ejecutar** y los botones: mirá el título de la pestaña y lo guardado en el tablero. Si volvés a ejecutar, arranca en el último barrio.

### ¿Para qué sirve?

Las apps de verdad hablan todo el tiempo con lo de afuera: piden datos a un servidor, prenden relojes, guardan preferencias, escuchan el teclado o el tamaño de la ventana. Todo eso va en efectos. Y saber cuándo **no** usar uno evita la mitad de los errores de React.

### Errores habituales

**Troll: cambiar el estado en un efecto sin lista.** Se repite sin fin. Poné la lista de dependencias.

**Ogro: olvidarse una dependencia.** El efecto usa `barrio` pero la lista es `[]`: corre una vez y nunca se entera de los cambios. En la lista va todo lo que usa.

**Esqueleto: `useEffect` sin importar.** Falta `import { useEffect } from 'react';`.

**Un efecto para calcular.** Lo que se calcula con lo que ya hay no necesita estado ni efecto.

### Referencias

- [Sincronizar con efectos](https://es.react.dev/learn/synchronizing-with-effects) (en castellano).
- [Quizás no necesites un efecto](https://es.react.dev/learn/you-might-not-need-an-effect) (en castellano).

### Micro-misión R03-N01-P1 · El cartel de la pestaña

```meta
lugar: La esquina de las Avenidas
personajes: Vex, Gheco, Ohm
carta: useEffect | useEffect(() => { … }, [dato]) · corre después de dibujar · document.title = … es el nombre de la pestaña
recompensa: xp 10, oro 10
```

#### Escena
Ohm le muestra a Vex un cartel de esquina que cuenta cuánta gente entra a la avenida. El número de adentro anda, pero el **nombre de la pestaña** (el cartel chiquito de arriba de todo) quedó congelado.

#### Gheco sugiere
Cambiar el nombre de la pestaña es hablar con **lo de afuera** de React: va en un efecto.

```tsx
useEffect(() => {
  document.title = `Visitas: ${visitas}`;
}, [visitas]);
```

React dibuja primero y **después** corre el efecto. Con `[visitas]`, lo vuelve a correr cada vez que cambia `visitas`.

#### Desafío
Escribí el efecto que pone en la pestaña `Visitas: ` y el número.

#### Pasos
1. Buscá el `___` que está debajo del `useState`.
2. Cambialo por:
   ```tsx
   useEffect(() => {
     document.title = `Visitas: ${visitas}`;
   }, [visitas]);
   ```
3. Tocá **Ejecutar**. La prueba toca **Entrar** dos veces: la pestaña tiene que decir `Visitas: 2`.

#### Eventos
```
click button
click button
```

#### Estado
```
título
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

export default function App() {
  const [visitas, setVisitas] = useState(0);

  ___

  return (
    <main>
      <p>Entraron {visitas}</p>
      <button onClick={() => setVisitas(visitas + 1)}>Entrar</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
título: Visitas: 2
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

export default function App() {
  const [visitas, setVisitas] = useState(0);

  useEffect(() => {
    document.title = `Visitas: ${visitas}`;
  }, [visitas]);

  return (
    <main>
      <p>Entraron {visitas}</p>
      <button onClick={() => setVisitas(visitas + 1)}>Entrar</button>
    </main>
  );
}
```

#### Al superarla
El cartelito de arriba de todo se despierta y empieza a contar junto con el grande. Ohm aplaude con un ruido de latas.

#### Imagen
- Una esquina de avenida con un cartel gigante de neón que cuenta visitantes y, arriba de todo, un cartelito chico que se enciende al mismo tiempo.
- Vex (androide de vitral celeste y violeta, con torso y brazos, chaqueta técnica corta obsidiana con ribetes cian, pelo corto de fibras de luz violeta, ojos cian) sobre su base flotante, mirando hacia arriba.
- Ohm (robot bajito de latón gastado, un ojo ámbar, ruedas, escoba de luz) aplaude; Gheco (gecko de luz cian con antiparras) pegado al cartel.

### Micro-misión R03-N01-P2 · El troll del cartel que no para

```meta
lugar: La esquina de las Avenidas
personajes: Vex, Gheco, Ohm
criatura: troll
carta: Efecto sin fin | un efecto sin lista corre después de cada dibujo · si cambia el estado, vuelve a dibujar · [] = una sola vez
recompensa: xp 10, oro 10
```

#### Escena
Un **troll** de estática se colgó de un cartel y le cambió el efecto. Ahora el cartel suma una visita, se vuelve a encender, suma otra, se vuelve a encender… hasta que React lo apaga de golpe.

#### Gheco sugiere
Sin lista de dependencias, el efecto corre **después de cada dibujo**. Y si el efecto cambia el estado, provoca otro dibujo: un círculo sin fin.

```tsx
useEffect(() => {
  setVistas(vistas + 1);
});        // ✗ sin lista: sin fin

useEffect(() => {
  setVistas(vistas + 1);
}, []);    // ✓ una sola vez, al principio
```

#### Desafío
Hacé que el efecto corra una sola vez.

#### Pasos
1. Tocá **Ejecutar**: React se queja de que el cartel se actualizó demasiadas veces.
2. En el `useEffect`, después de la llave que cierra la función, agregá `, []`: tiene que quedar `}, []);`.
3. Tocá **Ejecutar**. Tiene que decir `Este cartel se encendió 1 vez`.

#### Estado
```
p
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

export default function App() {
  const [vistas, setVistas] = useState(0);

  useEffect(() => {
    setVistas(vistas + 1);
  });

  return <p>Este cartel se encendió {vistas} vez</p>;
}
```

#### Salida esperada
```
── Estado ──
p: Este cartel se encendió 1 vez
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

export default function App() {
  const [vistas, setVistas] = useState(0);

  useEffect(() => {
    setVistas(vistas + 1);
  }, []);

  return <p>Este cartel se encendió {vistas} vez</p>;
}
```

#### Al superarla
El cartel se enciende una vez y se queda quieto. El troll, sin nada que hacer girar, se suelta y cae rebotando por la avenida.

#### Imagen
- Un cartel de neón que titilaba enloquecido ahora encendido y quieto; un troll de estática gris cae rebotando por la avenida.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian, ojos cian) sobre su base flotante, con la mano todavía en el cartel.
- Ohm (robot de latón, un ojo ámbar, ruedas) barre las chispas con su escoba de luz; Gheco aplaude.

### Micro-misión R03-N01-P3 · El cartel que avisa al tranvía

```meta
lugar: La parada del tranvía de luz
personajes: Vex, Gheco, Ohm, Vatio
carta: Dependencias | [dato] = corre otra vez cuando cambia · [] = una sola vez · en la lista va todo lo que el efecto usa
recompensa: xp 15, monedas 3
```

#### Escena
El cartel de la parada tiene que avisarle al tranvía de luz cada vez que cambia el destino. Pero solo avisó una vez, al principio, y el tranvía sigue yendo a los Talleres aunque todos piden la Aduana.

#### Gheco sugiere
`[]` quiere decir **una sola vez**. Si el efecto usa `destino`, tiene que estar en la lista para volver a correr cuando cambia:

```tsx
useEffect(() => {
  console.log('Tranvía: vamos a', destino);
}, [destino]);
```

En la lista va **todo lo que el efecto usa** de la pieza.

#### Desafío
Hacé que el aviso salga cada vez que cambia el destino.

#### Pasos
1. Tocá **Ejecutar**: el aviso sale una vez sola.
2. Cambiá el `[]` del efecto por `[destino]`.
3. Tocá **Ejecutar**. Tienen que salir tres avisos: Talleres, Aduana y Avenidas.

#### Eventos
```
click button "Aduana"
click button "Avenidas"
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

export default function App() {
  const [destino, setDestino] = useState('Talleres');

  useEffect(() => {
    console.log('Tranvía: vamos a', destino);
  }, []);

  return (
    <main>
      <p>Próximo destino: {destino}</p>
      <button onClick={() => setDestino('Aduana')}>Aduana</button>
      <button onClick={() => setDestino('Avenidas')}>Avenidas</button>
    </main>
  );
}
```

#### Salida esperada
```
Tranvía: vamos a Talleres
Tranvía: vamos a Aduana
Tranvía: vamos a Avenidas
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

export default function App() {
  const [destino, setDestino] = useState('Talleres');

  useEffect(() => {
    console.log('Tranvía: vamos a', destino);
  }, [destino]);

  return (
    <main>
      <p>Próximo destino: {destino}</p>
      <button onClick={() => setDestino('Aduana')}>Aduana</button>
      <button onClick={() => setDestino('Avenidas')}>Avenidas</button>
    </main>
  );
}
```

#### Al superarla
El tranvía de luz frena, gira y toma la avenida de la Aduana. Vatio corre al lado, encantado, hasta que el tranvía lo deja atrás.

#### Imagen
- Una parada con un cartel de neón que muestra el destino y un tranvía de luz celeste doblando por una avenida de torres de vitral.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) sobre su base flotante, tocando el cartel.
- Vatio (lince de cristal cachorro con vetas celestes) corre al lado del tranvía; Gheco sobre el cartel; Ohm saluda con la escoba.

### Micro-misión R03-N01-P4 · Lo que el cartel recuerda

```meta
lugar: La parada del tranvía de luz
personajes: Vex, Gheco, Ohm
carta: Guardar con un efecto | useEffect(() => { localStorage.setItem('clave', valor); }, [valor]) · se guarda en cada cambio
recompensa: xp 15, monedas 3
```

#### Escena
Cada vez que se corta la luz de la ciudad, el cartel de la parada se olvida del último destino. Ohm propone que lo **guarde** cada vez que cambia.

#### Gheco sugiere
Guardar en `localStorage` es hablar con lo de afuera, así que va en un efecto. Con `[destino]`, se guarda cada vez que cambia:

```tsx
useEffect(() => {
  localStorage.setItem('destino', destino);
}, [destino]);
```

En el tablero, **Lo guardado** muestra lo que hay en `localStorage`.

#### Desafío
Guardá el destino cada vez que cambia, con la clave `destino`.

#### Pasos
1. Buscá el `___` debajo del `useState`.
2. Cambialo por el efecto que guarda `destino` con la clave `'destino'` y la lista `[destino]`.
3. Tocá **Ejecutar**. Después de tocar **Aduana**, lo guardado tiene que decir `Aduana`.

#### Eventos
```
click button "Aduana"
```

#### Estado
```
local destino
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

export default function App() {
  const [destino, setDestino] = useState('Talleres');

  ___

  return (
    <main>
      <p>Próximo destino: {destino}</p>
      <button onClick={() => setDestino('Aduana')}>Aduana</button>
      <button onClick={() => setDestino('Avenidas')}>Avenidas</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
local destino: Aduana
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

export default function App() {
  const [destino, setDestino] = useState('Talleres');

  useEffect(() => {
    localStorage.setItem('destino', destino);
  }, [destino]);

  return (
    <main>
      <p>Próximo destino: {destino}</p>
      <button onClick={() => setDestino('Aduana')}>Aduana</button>
      <button onClick={() => setDestino('Avenidas')}>Avenidas</button>
    </main>
  );
}
```

#### Al superarla
Ohm corta la luz a propósito, cuenta hasta tres y la vuelve a dar. Dentro del cartel, en una cajita de memoria, sigue escrito *Aduana*.

#### Imagen
- Un cartel de parada abierto por detrás, con una cajita de cristal adentro donde brilla la palabra *Aduana*.
- Ohm (robot de latón, un ojo ámbar, ruedas) con la mano en una palanca de luz.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) mira la cajita; Gheco adentro del cartel.

### Micro-misión R03-N01-P5 · Empezar donde quedó

```meta
lugar: La parada del tranvía de luz
personajes: Vex, Gheco, Ohm
carta: Leer al empezar | useState(() => localStorage.getItem('clave') ?? 'si no hay') · la función corre una sola vez · ?? da el valor si no hay nada
recompensa: xp 15, monedas 4
```

#### Escena
El cartel ya guarda el destino, pero al volver la luz arranca siempre en *Talleres*. Lo que está guardado no lo lee nadie.

#### Gheco sugiere
Para **empezar** con lo guardado, alcanza con el valor inicial de `useState`. Si le pasás una **función**, React la llama una sola vez, al principio:

```tsx
const [destino, setDestino] = useState(() => localStorage.getItem('destino') ?? 'Talleres');
```

`getItem` devuelve `null` si no hay nada guardado, y `?? 'Talleres'` dice: si es `null`, usá `'Talleres'`. (El `??` está en la Feria, R01.)

Esta prueba arranca con `Avenidas` ya guardado.

#### Desafío
Hacé que el cartel empiece con el destino guardado.

#### Pasos
1. Tocá **Ejecutar**: dice `Talleres` aunque lo guardado es `Avenidas`.
2. Cambiá `useState('Talleres')` por `useState(() => localStorage.getItem('destino') ?? 'Talleres')`.
3. Tocá **Ejecutar**. Tiene que decir `Próximo destino: Avenidas`.

#### Almacenamiento
```
local destino = Avenidas
```

#### Estado
```
p
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

export default function App() {
  const [destino, setDestino] = useState('Talleres');

  useEffect(() => {
    localStorage.setItem('destino', destino);
  }, [destino]);

  return (
    <main>
      <p>Próximo destino: {destino}</p>
      <button onClick={() => setDestino('Aduana')}>Aduana</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Próximo destino: Avenidas
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

export default function App() {
  const [destino, setDestino] = useState(() => localStorage.getItem('destino') ?? 'Talleres');

  useEffect(() => {
    localStorage.setItem('destino', destino);
  }, [destino]);

  return (
    <main>
      <p>Próximo destino: {destino}</p>
      <button onClick={() => setDestino('Aduana')}>Aduana</button>
    </main>
  );
}
```

#### Al superarla
La luz vuelve y el cartel se enciende directo en *Avenidas*, como si nunca se hubiera apagado. —Así me gusta —dice Ohm—. Un cartel con memoria.

#### Imagen
- El cartel de la parada encendiéndose de golpe con la palabra *Avenidas*, con la cajita de memoria brillando por detrás.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) sonríe sobre su base flotante.
- Ohm (robot de latón, un ojo ámbar) levanta el pulgar de metal; Gheco sobre la cajita.

### Micro-misión R03-N01-P6 · El cartel que se dibujaba dos veces

```meta
lugar: La calculadora de la avenida
personajes: Vex, Gheco, Ohm, Flux
carta: Sin efecto | lo que se calcula con lo que hay no va en un estado · const total = precio * cantidad · un dibujo por cambio, no dos
recompensa: xp 20, oro 15
```

#### Escena
Flux armó un cartel que calcula cuántos prismas cuesta un viaje en tranvía. Anda, pero titila: por un instante muestra el total viejo y después el nuevo. Ohm mira el tablero: la pieza se dibuja **el doble** de lo necesario.

#### Gheco sugiere
`total` se puede **calcular** con `boletos`: no necesita su propio estado, y menos un efecto que lo actualice.

```tsx
const [total, setTotal] = useState(0);
useEffect(() => { setTotal(boletos * 3); }, [boletos]);   // ✗ dos dibujos por cambio

const total = boletos * 3;                                  // ✓ uno solo
```

Con el efecto, cada click dibuja con el total viejo, corre el efecto, cambia `total` y dibuja otra vez.

#### Desafío
Sacá el estado `total` y su efecto, y calculalo mientras se dibuja.

#### Pasos
1. Tocá **Ejecutar**: después de tres clicks, la pieza se dibujó 8 veces.
2. Borrá la línea `const [total, setTotal] = useState(0);` y las tres del `useEffect`.
3. Escribí en su lugar `const total = boletos * 3;`.
4. Sacá `useEffect` del `import` (ya no se usa).
5. Tocá **Ejecutar**. Tienen que ser `9` prismas y solo `4` dibujos.

#### Eventos
```
click button
click button
click button
```

#### Estado
```
p
dibujos App
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

export default function App() {
  const [boletos, setBoletos] = useState(0);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    setTotal(boletos * 3);
  }, [boletos]);

  return (
    <main>
      <p>{boletos} boletos: {total} prismas</p>
      <button onClick={() => setBoletos(boletos + 1)}>Un boleto más</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: 3 boletos: 9 prismas
dibujos App: 4
```

#### Solución
```tsx
import { useState } from 'react';

export default function App() {
  const [boletos, setBoletos] = useState(0);
  const total = boletos * 3;

  return (
    <main>
      <p>{boletos} boletos: {total} prismas</p>
      <button onClick={() => setBoletos(boletos + 1)}>Un boleto más</button>
    </main>
  );
}
```

#### Al superarla
El cartel deja de titilar: cada click, un solo encendido, con el número justo. Flux se rasca la cabeza. —¿Y para qué puse el efecto? —Para nada —dice Ohm, con cariño—. A mí también me pasó.

#### Imagen
- Un cartel de precios de tranvía con el número *9* encendido y quieto, y un contador chiquito que marca *4*.
- Flux (muchacho flaco, mono oscuro cerrado con ribetes de neón naranja, visor en la frente) se rasca la cabeza.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) y Ohm (robot de latón, un ojo ámbar) se miran; Gheco sobre el cartel.

## R03-N02 · El reloj: temporizadores y limpieza

```meta
tipo: tema
padre: R03-N01
precio: 10
criatura: troll
temas: react.efectos
usa: react.estado, js.async
```

### Crónica

En el centro de las Avenidas está el **Reloj de la Ciudad**, una torre con un cartel enorme que cuenta los segundos. Hace días que anda mal: a veces se queda clavado, a veces corre el doble de rápido. Ohm sospecha que alguien dejó **relojes viejos andando** por dentro, uno arriba del otro.

—Un efecto que prende algo —dice Ohm— tiene que saber **apagarlo**. Si no, cada vez que la pieza se va, el reloj queda andando solo, en la oscuridad.

### Objetivos

- Prender un reloj (`setInterval`) o una espera (`setTimeout`) en un efecto.
- **Limpiar**: devolver una función que lo apaga cuando la pieza se va o el efecto vuelve a correr.
- Cambiar el estado con una **función** (`setS((s) => s + 1)`) para no quedarse con el valor viejo (el **ogro** del valor atrapado).
- Reiniciar un reloj cuando cambia un dato de la lista de dependencias.

### Antes de empezar

- R03-N01: `useEffect` y sus dependencias.
- `setInterval`, `clearInterval`, `setTimeout` y `clearTimeout` se explican en la Feria (JavaScript), R04. En la caja corren con un **reloj de mentira**: la prueba dice `esperar 3000` y pasan 3 segundos al instante.

### Explicación

#### Un reloj en un efecto, con su limpieza
```tsx
useEffect(() => {
  const id = setInterval(() => {
    setSegundos((s) => s + 1);
  }, 1000);
  return () => clearInterval(id);    // la limpieza
}, []);
```
- El efecto **prende** el reloj y guarda su número (`id`).
- La función que **devuelve** el efecto es la **limpieza**: React la llama cuando la pieza **se va** de la pantalla, y también **antes** de volver a correr el efecto (si cambió una dependencia).
- Sin limpieza, el reloj sigue andando aunque la pieza ya no esté: el troll de los relojes fantasma. El tablero muestra cuántos **temporizadores** quedaron andando.

#### El ogro del valor atrapado
```tsx
useEffect(() => {
  const id = setInterval(() => setSegundos(segundos + 1), 1000);   // ✗
  return () => clearInterval(id);
}, []);
```
El efecto corrió **una vez**, cuando `segundos` valía `0`. La función del reloj quedó con ese `0` **atrapado**: cada segundo hace `setSegundos(0 + 1)`, y el cartel se queda en `1`.

La salida: pasarle a `set…` una **función** que recibe el valor **actual**:
```tsx
setSegundos((s) => s + 1);   // ✓ s es siempre el último valor
```
Usá esta forma siempre que el valor nuevo dependa del anterior y no estés seguro de tener el último.

#### Esperar una vez: `setTimeout`
```tsx
useEffect(() => {
  if (!aviso) return;
  const id = setTimeout(() => setAviso(''), 2000);
  return () => clearTimeout(id);
}, [aviso]);
```
Un aviso que se borra solo a los 2 segundos. Si aparece otro aviso antes, la limpieza cancela la espera vieja y empieza una nueva.

#### Reiniciar cuando cambia un dato
Si el reloj usa `velocidad`, va en la lista: `[velocidad]`. Cuando cambia, React **limpia** el reloj viejo y prende uno nuevo con la velocidad nueva.

### Código de ejemplo

```tsx
import { useEffect, useState } from 'react';

function Reloj() {
  const [segundos, setSegundos] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return <p>Pasaron {segundos} s</p>;
}

export default function App() {
  const [visible, setVisible] = useState(true);
  return (
    <main>
      {visible && <Reloj />}
      <button onClick={() => setVisible(!visible)}>{visible ? 'Ocultar' : 'Mostrar'}</button>
    </main>
  );
}
```

Tocá **Ejecutar**: el reloj cuenta. Si lo ocultás, la limpieza lo apaga; si lo volvés a mostrar, arranca de cero (es una pieza nueva).

### ¿Para qué sirve?

Relojes, cuentas regresivas, avisos que se borran solos, juegos que avanzan cada cuadro, pedidos que se repiten cada tanto. Y la limpieza es la diferencia entre una app que anda bien un rato y una que se pone lenta y rara después de usarla diez minutos.

### Errores habituales

**Troll: un reloj sin limpieza.** Queda andando cuando la pieza se va, y si la pieza vuelve, hay dos. Devolvé `() => clearInterval(id)`.

**Ogro: el valor atrapado.** `setS(s + 1)` adentro de un reloj con `[]` se queda con el `s` del principio. Usá `setS((s) => s + 1)`.

**Llamar a la función en vez de pasarla.** `setInterval(tic(), 1000)` llama a `tic` una vez y le pasa lo que devuelve. Va `setInterval(tic, 1000)` o `setInterval(() => tic(), 1000)`.

### Referencias

- [Sincronizar con efectos: cómo limpiar](https://es.react.dev/learn/synchronizing-with-effects#how-to-handle-the-effect-firing-twice-in-development) (en castellano).
- [Encolar una serie de actualizaciones del estado](https://es.react.dev/learn/queueing-a-series-of-state-updates) (en castellano).

### Micro-misión R03-N02-P1 · El segundero de la torre

```meta
lugar: La torre del Reloj de la Ciudad
personajes: Vex, Gheco, Ohm
carta: setInterval en un efecto | const id = setInterval(() => …, 1000) · return () => clearInterval(id) · [] = prenderlo una vez
recompensa: xp 10, oro 10
```

#### Escena
Ohm abre la puerta de la torre. Adentro, el mecanismo del segundero está desarmado: falta la pieza que lo hace avanzar cada segundo.

#### Gheco sugiere
`setInterval(función, 1000)` llama a la función **cada 1000 milisegundos** (un segundo). Se prende en un efecto con `[]`, para que se prenda una sola vez:

```tsx
useEffect(() => {
  const id = setInterval(() => setSegundos((s) => s + 1), 1000);
  return () => clearInterval(id);
}, []);
```

La última línea del efecto, `return () => clearInterval(id)`, lo apaga cuando la pieza se va. Ya está escrita: vos completá el reloj.

#### Desafío
Completá el `setInterval` para que sume un segundo cada 1000 milisegundos.

#### Pasos
1. Buscá `const id = ___;`.
2. Cambiá el `___` por `setInterval(() => setSegundos((s) => s + 1), 1000)`.
3. Tocá **Ejecutar**. La prueba espera 3 segundos: tiene que decir `3`.

#### Eventos
```
esperar 3000
```

#### Estado
```
p
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

export default function App() {
  const [segundos, setSegundos] = useState(0);

  useEffect(() => {
    const id = ___;
    return () => clearInterval(id);
  }, []);

  return <p>Segundos: {segundos}</p>;
}
```

#### Salida esperada
```
── Estado ──
p: Segundos: 3
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

export default function App() {
  const [segundos, setSegundos] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return <p>Segundos: {segundos}</p>;
}
```

#### Al superarla
El segundero da un salto, otro, otro. Desde la calle, la gente levanta la vista: el Reloj de la Ciudad vuelve a andar.

#### Imagen
- El interior de una torre de reloj de vitral, con engranajes de luz y un segundero de neón avanzando.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) acomoda una pieza con las dos manos.
- Ohm (robot de latón, un ojo ámbar, ruedas) sostiene una linterna; Gheco sobre un engranaje.

### Micro-misión R03-N02-P2 · El ogro del segundo atrapado

```meta
lugar: La torre del Reloj de la Ciudad
personajes: Vex, Gheco, Ohm
criatura: ogre
carta: El valor atrapado | con [] el reloj ve el valor del principio · setS(s + 1) se queda en 1 · setS((s) => s + 1) usa el último
recompensa: xp 10, oro 10
```

#### Escena
Un **ogro** cambió una línea del segundero. Ahora el reloj marca `1`… y se queda ahí para siempre, aunque el mecanismo sigue girando.

#### Gheco sugiere
El efecto corrió **una vez**, cuando `segundos` valía `0`. La función del reloj quedó con ese `0` atrapado, y cada segundo hace `setSegundos(0 + 1)`.

```tsx
setSegundos(segundos + 1);       // ✗ siempre 0 + 1
setSegundos((s) => s + 1);       // ✓ s es el último valor
```

Si a `set…` le pasás una **función**, React le da el valor **actual**.

#### Desafío
Cambiá la actualización por la forma con función.

#### Pasos
1. Tocá **Ejecutar**: después de 3 segundos dice `1`.
2. Cambiá `setSegundos(segundos + 1)` por `setSegundos((s) => s + 1)`.
3. Tocá **Ejecutar**. Tiene que decir `3`.

#### Eventos
```
esperar 3000
```

#### Estado
```
p
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

export default function App() {
  const [segundos, setSegundos] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setSegundos(segundos + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return <p>Segundos: {segundos}</p>;
}
```

#### Salida esperada
```
── Estado ──
p: Segundos: 3
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

export default function App() {
  const [segundos, setSegundos] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return <p>Segundos: {segundos}</p>;
}
```

#### Al superarla
El `1` se suelta y el segundero vuelve a correr. El ogro, que esperaba ver la torre clavada para siempre, se va masticando bronca.

#### Imagen
- Un cartel de reloj con el número *1* congelado que empieza a cambiar a *2*; un ogro de vidrio rajado se va de la torre.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) señala el número.
- Ohm (robot de latón, un ojo ámbar) asiente; Gheco con una lupa sobre la línea de código.

### Micro-misión R03-N02-P3 · Los relojes fantasma

```meta
lugar: El sótano de la torre
personajes: Vex, Gheco, Ohm
criatura: troll
carta: La limpieza | return () => clearInterval(id) · React la llama cuando la pieza se va · sin ella, el reloj sigue andando solo
recompensa: xp 15, monedas 3
```

#### Escena
En el sótano de la torre, Ohm encuentra lo que buscaba: **relojes fantasma**. Pequeños mecanismos que siguen haciendo *tic* aunque nadie los mire, porque el cartel que los prendió ya no está. Un **troll** se divierte prendiendo más.

#### Gheco sugiere
Cuando una pieza **se va** de la pantalla (acá, al tocar **Ocultar**), React llama a la **limpieza** de sus efectos: la función que devuelve el efecto. Si no hay limpieza, el reloj sigue andando.

```tsx
useEffect(() => {
  const id = setInterval(tic, 1000);
  return () => clearInterval(id);   // ✓ apaga el reloj cuando la pieza se va
}, []);
```

El tablero dice cuántos **temporizadores** quedaron andando al final. Tiene que ser `0`.

#### Desafío
Guardá el número del reloj en `id` y agregale la limpieza al efecto de `Reloj`.

#### Pasos
1. Tocá **Ejecutar**: después de ocultar el reloj, sigue diciendo *tic* y queda 1 temporizador andando.
2. Cambiá `setInterval(…)` por `const id = setInterval(…)`.
3. Debajo, antes de la llave que cierra el efecto, agregá `return () => clearInterval(id);`.
4. Tocá **Ejecutar**. Tiene que haber un solo *tic* y `0` temporizadores.

#### Eventos
```
esperar 1000
click button
esperar 3000
```

#### Estado
```
temporizadores
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

function Reloj() {
  useEffect(() => {
    setInterval(() => console.log('tic'), 1000);
  }, []);

  return <p>Reloj encendido</p>;
}

export default function App() {
  const [visible, setVisible] = useState(true);
  return (
    <main>
      {visible && <Reloj />}
      <button onClick={() => setVisible(false)}>Ocultar</button>
    </main>
  );
}
```

#### Salida esperada
```
tic
── Estado ──
temporizadores: 0
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

function Reloj() {
  useEffect(() => {
    const id = setInterval(() => console.log('tic'), 1000);
    return () => clearInterval(id);
  }, []);

  return <p>Reloj encendido</p>;
}

export default function App() {
  const [visible, setVisible] = useState(true);
  return (
    <main>
      {visible && <Reloj />}
      <button onClick={() => setVisible(false)}>Ocultar</button>
    </main>
  );
}
```

#### Al superarla
El último reloj fantasma se detiene con un *tac* final. El sótano queda en silencio por primera vez en días. El troll, aburrido, se va a buscar otra torre.

#### Imagen
- Un sótano oscuro lleno de pequeños relojes de neón apagándose uno por uno, con un último *tac* en el aire.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) sobre su base flotante, con una linterna de luz cian.
- Ohm (robot de latón, un ojo ámbar) barre los relojes apagados; un troll de estática se escapa por una ventanita; Gheco sobre un reloj quieto.

### Micro-misión R03-N02-P4 · El aviso que se borra solo

```meta
lugar: La puerta de la torre
personajes: Vex, Gheco, Ohm, Flux
carta: setTimeout en un efecto | const id = setTimeout(() => …, 2000) · return () => clearTimeout(id) · [aviso] = cada aviso nuevo
recompensa: xp 15, monedas 3
```

#### Escena
Flux puso en la puerta de la torre un cartelito que dice *¡Reloj en hora!* cada vez que alguien lo ajusta. El problema: el aviso **no se borra nunca**, y ya tapa medio cartel.

#### Gheco sugiere
`setTimeout(función, 2000)` llama a la función **una sola vez**, a los 2 segundos. Para que el aviso se borre solo:

```tsx
useEffect(() => {
  if (aviso === '') return;                       // si no hay aviso, nada
  const id = setTimeout(() => setAviso(''), 2000);
  return () => clearTimeout(id);
}, [aviso]);
```

Con `[aviso]`, corre cada vez que cambia el aviso. La limpieza cancela la espera si llega un aviso nuevo antes.

#### Desafío
Completá el efecto para que el aviso se borre a los 2 segundos.

#### Pasos
1. Buscá `const id = ___;`.
2. Cambiá el `___` por `setTimeout(() => setAviso(''), 2000)`.
3. Abajo, cambiá el `[]` del efecto por `[aviso]`.
4. Tocá **Ejecutar**. La prueba ajusta el reloj y espera 3 segundos: el aviso ya no tiene que estar.

#### Eventos
```
click button
esperar 3000
```

#### Estado
```
.aviso #
temporizadores
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

export default function App() {
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    if (aviso === '') return;
    const id = ___;
    return () => clearTimeout(id);
  }, []);

  return (
    <main>
      <button onClick={() => setAviso('¡Reloj en hora!')}>Ajustar</button>
      {aviso && <p className="aviso">{aviso}</p>}
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.aviso #: 0
temporizadores: 0
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

export default function App() {
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    if (aviso === '') return;
    const id = setTimeout(() => setAviso(''), 2000);
    return () => clearTimeout(id);
  }, [aviso]);

  return (
    <main>
      <button onClick={() => setAviso('¡Reloj en hora!')}>Ajustar</button>
      {aviso && <p className="aviso">{aviso}</p>}
    </main>
  );
}
```

#### Al superarla
El cartelito se enciende, dice *¡Reloj en hora!* y, a los dos segundos, se apaga con un suspiro de luz. Flux lo ajusta diez veces seguidas, solo para verlo.

#### Imagen
- La puerta de la torre con un cartelito de neón que se desvanece en chispas.
- Flux (muchacho flaco, mono oscuro cerrado con ribetes de neón naranja, visor en la frente) aprieta el botón otra vez, divertido.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) y Ohm miran; Gheco atrapa una chispa.

### Micro-misión R03-N02-P5 · Más rápido, más lento

```meta
lugar: El tranvía de luz
personajes: Vex, Gheco, Ohm, Vatio
carta: Reiniciar el reloj | el efecto usa velocidad → [velocidad] · al cambiar, React limpia el reloj viejo y prende uno nuevo
recompensa: xp 15, monedas 4
```

#### Escena
El tranvía de luz tiene un cartel que cuenta las paradas que pasan. Tiene dos marchas: **lenta** (una parada cada 2 segundos) y **rápida** (una por segundo). Pero al cambiar de marcha, el contador sigue al mismo ritmo.

#### Gheco sugiere
El reloj usa `velocidad`, pero el efecto tiene `[]`: se prendió una vez, con la velocidad del principio, y nunca se enteró del cambio.

Con `[velocidad]`, cuando la velocidad cambia, React **limpia** el reloj viejo (por eso es importante el `return`) y corre el efecto otra vez, con un reloj nuevo.

#### Desafío
Hacé que el reloj se reinicie cuando cambia la velocidad.

#### Pasos
1. Tocá **Ejecutar**: después de pasar a rápida, el tranvía sigue lento.
2. Cambiá el `[]` del efecto por `[velocidad]`.
3. Tocá **Ejecutar**. En 4 segundos lentos pasa 2 paradas, y en 3 rápidos, 3 más: tienen que ser `5`.

#### Eventos
```
esperar 4000
click button "Rápida"
esperar 3000
```

#### Estado
```
p
temporizadores
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

export default function App() {
  const [paradas, setParadas] = useState(0);
  const [velocidad, setVelocidad] = useState(2000);

  useEffect(() => {
    const id = setInterval(() => setParadas((p) => p + 1), velocidad);
    return () => clearInterval(id);
  }, []);

  return (
    <main>
      <p>Paradas: {paradas}</p>
      <button onClick={() => setVelocidad(2000)}>Lenta</button>
      <button onClick={() => setVelocidad(1000)}>Rápida</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Paradas: 5
temporizadores: 1
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

export default function App() {
  const [paradas, setParadas] = useState(0);
  const [velocidad, setVelocidad] = useState(2000);

  useEffect(() => {
    const id = setInterval(() => setParadas((p) => p + 1), velocidad);
    return () => clearInterval(id);
  }, [velocidad]);

  return (
    <main>
      <p>Paradas: {paradas}</p>
      <button onClick={() => setVelocidad(2000)}>Lenta</button>
      <button onClick={() => setVelocidad(1000)}>Rápida</button>
    </main>
  );
}
```

#### Al superarla
El tranvía acelera de golpe y las torres pasan como rayas de luz. Queda **un** solo reloj andando: el de la marcha nueva. Vatio corre al lado y, por primera vez, no lo alcanza.

#### Imagen
- Un tranvía de luz celeste acelerando por una avenida, con las torres de vitral convertidas en rayas de colores.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) adentro, con la mano en la palanca de marcha.
- Vatio (lince de cristal cachorro con vetas celestes) corre al lado, con la lengua afuera; Gheco pegado a la ventanilla; Ohm saluda desde la parada.

### Micro-misión R03-N02-P6 · El semáforo del Arcade

```meta
lugar: La entrada del Arcade de Luz
personajes: Vex, Gheco, Lía, Tomi
carta: Semáforo | un reloj que avanza por una lista · setI((i) => (i + 1) % luces.length) · se pausa sacando el reloj
recompensa: xp 20, oro 15
```

#### Escena
En la entrada del **Arcade de Luz**, Lía y Tomi armaron un semáforo para la carrera de tranvías de juguete: rojo, amarillo, verde, y otra vez. Quieren que cambie **cada segundo** y que tenga un botón **Pausa**.

#### Gheco sugiere
Un reloj que avanza por una lista: `i` dice qué luz está prendida, y `% luces.length` vuelve a `0` al pasar la última.

```tsx
setI((i) => (i + 1) % luces.length);
```

Para pausar: si está en pausa, el efecto **no prende** el reloj. Como el efecto usa `pausa`, va en la lista, y al cambiar, la limpieza apaga el reloj viejo.

```tsx
useEffect(() => {
  if (pausa) return;
  const id = setInterval(…, 1000);
  return () => clearInterval(id);
}, [pausa]);
```

#### Desafío
Completá el efecto del semáforo: que avance cada segundo, que no avance en pausa y que se limpie.

#### Pasos
1. Adentro del `useEffect`, primero: `if (pausa) return;`.
2. Después, `const id = setInterval(() => setI((i) => (i + 1) % luces.length), 1000);`.
3. Después, `return () => clearInterval(id);`.
4. La lista de dependencias: `[pausa]`.
5. Tocá **Ejecutar**. La prueba espera 4 segundos (rojo → amarillo → verde → rojo → amarillo), pausa y espera 5 más: tiene que quedar en `amarillo`.

#### Eventos
```
esperar 4000
click button
esperar 5000
```

#### Estado
```
.luz
button
temporizadores
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

const luces = ['rojo', 'amarillo', 'verde'];

export default function App() {
  const [i, setI] = useState(0);
  const [pausa, setPausa] = useState(false);

  useEffect(() => {
    // tu efecto
  }, []);

  return (
    <main>
      <p className="luz">{luces[i]}</p>
      <button onClick={() => setPausa(!pausa)}>{pausa ? 'Seguir' : 'Pausa'}</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.luz: amarillo
button: Seguir
temporizadores: 0
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

const luces = ['rojo', 'amarillo', 'verde'];

export default function App() {
  const [i, setI] = useState(0);
  const [pausa, setPausa] = useState(false);

  useEffect(() => {
    if (pausa) return;
    const id = setInterval(() => setI((i) => (i + 1) % luces.length), 1000);
    return () => clearInterval(id);
  }, [pausa]);

  return (
    <main>
      <p className="luz">{luces[i]}</p>
      <button onClick={() => setPausa(!pausa)}>{pausa ? 'Seguir' : 'Pausa'}</button>
    </main>
  );
}
```

#### Al superarla
El semáforo cambia, cambia, cambia… y al tocar **Pausa**, se queda en amarillo, quieto. Tomi lo prueba con los tranvías de juguete. —¡Ahora sí es una carrera de verdad! —grita Lía.

#### Imagen
- La entrada del Arcade de Luz, con pantallas de juegos de colores, y un semáforo de neón en amarillo frente a una pista de tranvías de juguete.
- Lía (12 años, campera cerrada violeta, trenza) con el dedo en el botón de pausa; Tomi (11, buzo celeste con capucha, auriculares) acomoda los tranvías.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) mira sonriendo desde su base flotante; Gheco sobre el semáforo.

## R03-N03 · useRef: lo que se guarda sin redibujar

```meta
tipo: tema
padre: R03-N02
precio: 10
criatura: orc
temas: react.refs
usa: react.estado, react.efectos, react.eventos
```

### Crónica

Ohm lleva a Vex a la **Galería de los Espejos**, un pasaje techado de las Avenidas donde los carteles no se ven desde la calle: son los carteles de servicio, los que llevan la cuenta de las cosas por dentro. —No todo lo que una pieza recuerda tiene que mostrarse —dice Ohm—. A veces solo hay que **anotarlo** en un bolsillo, sin encender nada. Y a veces hay que **tocar** una pieza de vidrio de verdad: ponerle el foco, medirla, vaciarla.

Para las dos cosas, Prismalia tiene un mismo truco: la **referencia**.

### Objetivos

- Guardar un dato que la pieza recuerda **sin volver a dibujarse**: `useRef`.
- Diferenciar `useRef` (bolsillo, no redibuja) de `useState` (memoria que redibuja).
- Guardar el número de un reloj en una referencia para poder apagarlo desde un botón.
- Tocar un elemento de la página con `ref={…}`: ponerle el foco, leer y vaciar un campo.
- Reconocer al **orco** de la referencia vacía (`null`) leída mientras se dibuja.

### Antes de empezar

- R03-N02: temporizadores y limpieza.
- `focus()`, `value` y los elementos de la página están en la Feria (JavaScript), R02.

### Explicación

#### Un bolsillo: `useRef`
```tsx
const clicks = useRef(0);

clicks.current = clicks.current + 1;   // se guarda, pero no redibuja
```
- `useRef(0)` crea un objeto `{ current: 0 }` que la pieza **conserva** entre dibujos.
- Cambiar `.current` **no** vuelve a dibujar: React no se entera.

| | `useState` | `useRef` |
|---|---|---|
| Se conserva entre dibujos | sí | sí |
| Cambiarlo redibuja | sí | **no** |
| Se cambia con | `setX(nuevo)` | `ref.current = nuevo` |
| Para… | lo que se **muestra** | lo que se **anota** (números de relojes, contadores internos, elementos) |

Si un dato se muestra en la pantalla, es estado. Si solo se usa por dentro, puede ser una referencia.

#### El número de un reloj
Para apagar un reloj desde un botón, hay que guardar su número en algún lado que dure entre dibujos:
```tsx
const reloj = useRef<number | null>(null);

function iniciar() {
  reloj.current = setInterval(() => setMs((m) => m + 100), 100);
}
function parar() {
  if (reloj.current !== null) clearInterval(reloj.current);
  reloj.current = null;
}
```

#### Tocar un elemento de la página
```tsx
const campo = useRef<HTMLInputElement>(null);

<input ref={campo} />
<button onClick={() => campo.current?.focus()}>Escribir</button>
```
- `ref={campo}` le dice a React: «cuando dibujes este `<input>`, dejá el elemento de verdad en `campo.current`».
- Antes del primer dibujo, `campo.current` es `null`. Por eso el tipo es `HTMLInputElement` y empieza en `null`, y se usa con `?.`.

#### El orco de la referencia vacía
```tsx
const largo = campo.current!.value.length;   // ✗ mientras se dibuja, todavía es null
```
Mientras la pieza se dibuja **por primera vez**, el elemento todavía no existe. Las referencias a elementos se leen en **eventos** o **efectos**, que corren después de dibujar.

### Código de ejemplo

```tsx
import { useRef, useState } from 'react';

export default function App() {
  const campo = useRef<HTMLInputElement>(null);
  const [nombres, setNombres] = useState<string[]>([]);

  function anotar() {
    const nombre = campo.current?.value ?? '';
    if (nombre === '') return;
    setNombres([...nombres, nombre]);
    if (campo.current) campo.current.value = '';
    campo.current?.focus();
  }

  return (
    <main>
      <input ref={campo} placeholder="Nombre" />
      <button onClick={anotar}>Anotar</button>
      <ul>{nombres.map((n) => <li key={n}>{n}</li>)}</ul>
    </main>
  );
}
```

Este campo **no** es controlado (no tiene `value` ni `onChange`): la pieza lee lo escrito recién cuando tocan **Anotar**, a través de la referencia.

### ¿Para qué sirve?

Poner el foco en un campo al abrir un formulario, hacer scroll hasta un mensaje nuevo, medir el tamaño de algo, guardar el número de un reloj, contar algo por dentro sin redibujar, conectar bibliotecas que trabajan con elementos de la página (mapas, gráficos, editores).

### Errores habituales

**Orco: leer la referencia mientras se dibuja.** El elemento todavía no existe (`null`). Leela en un evento o un efecto, y con `?.`.

**Ogro: mostrar una referencia.** `<p>{clicks.current}</p>` no se actualiza, porque cambiar `.current` no redibuja. Lo que se muestra va en estado.

**Olvidar `.current`.** `campo.focus()` no existe: la referencia es la cajita; el elemento está en `campo.current`.

### Referencias

- [Referenciar valores con refs](https://es.react.dev/learn/referencing-values-with-refs) (en castellano).
- [Manipular el DOM con refs](https://es.react.dev/learn/manipulating-the-dom-with-refs) (en castellano).

### Micro-misión R03-N03-P1 · El contador escondido

```meta
lugar: La Galería de los Espejos
personajes: Vex, Gheco, Ohm
carta: useRef | const r = useRef(0) · r.current = r.current + 1 · se conserva pero no redibuja
recompensa: xp 10, oro 10
```

#### Escena
En la galería hay un torniquete que cuenta cuánta gente pasa. Ohm quiere que lo **anote** por dentro, sin encender el cartel cada vez (gasta mucha luz), y que muestre el total solo cuando alguien toca **Ver**.

#### Gheco sugiere
`useRef(0)` es un **bolsillo**: guarda un valor entre dibujos, pero cambiarlo **no** redibuja.

```tsx
const pasaron = useRef(0);
pasaron.current = pasaron.current + 1;   // anotado, sin encender nada
```

El total se muestra con un estado, que sí redibuja, recién cuando tocan **Ver**.

#### Desafío
Hacé que el torniquete anote en la referencia `pasaron`.

#### Pasos
1. Buscá el `onClick` del botón **Pasar**.
2. Cambiá el `___` por `() => { pasaron.current = pasaron.current + 1; }`.
3. Tocá **Ejecutar**. Pasan tres personas y después tocan **Ver**: tiene que decir `3`, y la pieza tiene que haberse dibujado solo `2` veces.

#### Eventos
```
click button "Pasar"
click button "Pasar"
click button "Pasar"
click button "Ver"
```

#### Estado
```
p
dibujos App
```

#### Código inicial
```tsx
import { useRef, useState } from 'react';

export default function App() {
  const pasaron = useRef(0);
  const [total, setTotal] = useState(0);

  return (
    <main>
      <button onClick={___}>Pasar</button>
      <button onClick={() => setTotal(pasaron.current)}>Ver</button>
      <p>Pasaron: {total}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Pasaron: 3
dibujos App: 2
```

#### Solución
```tsx
import { useRef, useState } from 'react';

export default function App() {
  const pasaron = useRef(0);
  const [total, setTotal] = useState(0);

  return (
    <main>
      <button onClick={() => { pasaron.current = pasaron.current + 1; }}>Pasar</button>
      <button onClick={() => setTotal(pasaron.current)}>Ver</button>
      <p>Pasaron: {total}</p>
    </main>
  );
}
```

#### Al superarla
El torniquete gira tres veces en silencio. Cuando Ohm toca **Ver**, el cartel se enciende una sola vez, con el número justo. —Ahorramos luz —dice, satisfecho.

#### Imagen
- Un pasaje techado lleno de espejos de vitral, con un torniquete de latón y un cartel apagado que de golpe muestra *3*.
- Ohm (robot de latón, un ojo ámbar, ruedas) con la mano en el botón **Ver**.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) sobre su base flotante, reflejada en los espejos; Gheco sobre el torniquete.

### Micro-misión R03-N03-P2 · El ogro del bolsillo en la pantalla

```meta
lugar: La Galería de los Espejos
personajes: Vex, Gheco, Ohm
criatura: ogre
carta: Lo que se muestra es estado | <p>{ref.current}</p> no se actualiza · cambiar .current no redibuja · si se ve, useState
recompensa: xp 10, oro 10
```

#### Escena
Un **ogro** pegó el bolsillo directo en el cartel: `{clicks.current}`. Los chicos tocan el botón una y otra vez, y el cartel sigue diciendo `0`.

#### Gheco sugiere
Cambiar `.current` **no redibuja**: la cuenta sube por dentro, pero la pantalla nunca se entera. Lo que se **muestra** tiene que ser **estado**:

```tsx
const [clicks, setClicks] = useState(0);
<button onClick={() => setClicks(clicks + 1)}>
```

#### Desafío
Cambiá la referencia por un estado.

#### Pasos
1. Tocá **Ejecutar**: después de dos clicks, sigue en `0`.
2. Cambiá `const clicks = useRef(0);` por `const [clicks, setClicks] = useState(0);`.
3. En el `onClick`, poné `() => setClicks(clicks + 1)`.
4. En el `<p>`, cambiá `clicks.current` por `clicks`.
5. Sacá `useRef` del `import`.
6. Tocá **Ejecutar**. Tiene que decir `2`.

#### Eventos
```
click button
click button
```

#### Estado
```
p
```

#### Código inicial
```tsx
import { useRef, useState } from 'react';

export default function App() {
  const clicks = useRef(0);

  return (
    <main>
      <button onClick={() => { clicks.current = clicks.current + 1; }}>Tocar</button>
      <p>Tocaron {clicks.current} veces</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Tocaron 2 veces
```

#### Solución
```tsx
import { useState } from 'react';

export default function App() {
  const [clicks, setClicks] = useState(0);

  return (
    <main>
      <button onClick={() => setClicks(clicks + 1)}>Tocar</button>
      <p>Tocaron {clicks} veces</p>
    </main>
  );
}
```

#### Al superarla
El cartel salta de `0` a `2`. El ogro, que había escondido la cuenta en el bolsillo, se queda con el bolsillo vacío y se va refunfuñando.

#### Imagen
- Un cartel de neón que salta de *0* a *2*; un ogro de vidrio rajado se va con un bolsillo vacío dado vuelta.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) toca el botón.
- Ohm (robot de latón, un ojo ámbar) y Gheco miran el cartel.

### Micro-misión R03-N03-P3 · El cronómetro con freno

```meta
lugar: La pista del Arcade de Luz
personajes: Vex, Gheco, Tomi, Bru
carta: El número del reloj | const reloj = useRef<number | null>(null) · reloj.current = setInterval(…) · clearInterval(reloj.current)
recompensa: xp 15, monedas 3
```

#### Escena
Tomi y Bru quieren un cronómetro para la carrera de tranvías de juguete, con dos botones: **Largar** y **Parar**. El problema: para parar el reloj hace falta su **número**, y el número se pierde entre dibujo y dibujo.

#### Gheco sugiere
El número del reloj no se muestra: se **anota**. Una referencia lo conserva entre dibujos:

```tsx
const reloj = useRef<number | null>(null);

function largar() {
  reloj.current = setInterval(() => setDecimas((d) => d + 1), 100);
}

function parar() {
  if (reloj.current !== null) clearInterval(reloj.current);
  reloj.current = null;
}
```

Empieza en `null` (todavía no hay reloj), por eso el tipo es `number | null`.

#### Desafío
Completá `largar` y `parar` con la referencia `reloj`.

#### Pasos
1. En `largar`, cambiá el `___` por `reloj.current = setInterval(() => setDecimas((d) => d + 1), 100);`.
2. En `parar`, cambiá el `___` por `if (reloj.current !== null) clearInterval(reloj.current);` y, abajo, `reloj.current = null;`.
3. Tocá **Ejecutar**. La prueba larga, espera 2,5 segundos, para y espera 2 más: tienen que quedar `25` décimas y ningún reloj andando.

#### Eventos
```
click button "Largar"
esperar 2500
click button "Parar"
esperar 2000
```

#### Estado
```
p
temporizadores
```

#### Código inicial
```tsx
import { useRef, useState } from 'react';

export default function App() {
  const [decimas, setDecimas] = useState(0);
  const reloj = useRef<number | null>(null);

  function largar() {
    ___
  }

  function parar() {
    ___
  }

  return (
    <main>
      <p>{decimas} décimas</p>
      <button onClick={largar}>Largar</button>
      <button onClick={parar}>Parar</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: 25 décimas
temporizadores: 0
```

#### Solución
```tsx
import { useRef, useState } from 'react';

export default function App() {
  const [decimas, setDecimas] = useState(0);
  const reloj = useRef<number | null>(null);

  function largar() {
    reloj.current = setInterval(() => setDecimas((d) => d + 1), 100);
  }

  function parar() {
    if (reloj.current !== null) clearInterval(reloj.current);
    reloj.current = null;
  }

  return (
    <main>
      <p>{decimas} décimas</p>
      <button onClick={largar}>Largar</button>
      <button onClick={parar}>Parar</button>
    </main>
  );
}
```

#### Al superarla
El tranvía de juguete cruza la meta y Bru aprieta **Parar** con las dos manos. El cronómetro se clava en *25*. —¡Dos segundos y medio! —grita Tomi—. ¡Récord!

#### Imagen
- Una pista de juguete con un tranvía de luz cruzando la meta y un cronómetro de neón detenido en *25*.
- Bru (8 años, campera amarilla cerrada, linterna de juguete colgada) aprieta el botón con las dos manos; Tomi (11, buzo celeste con capucha, auriculares) festeja.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) sonríe; Gheco sobre el cronómetro.

### Micro-misión R03-N03-P4 · El campo que se vacía solo

```meta
lugar: La boletería de la Galería
personajes: Vex, Gheco, Ohm
carta: ref a un elemento | const campo = useRef<HTMLInputElement>(null) · <input ref={campo} /> · campo.current?.value
recompensa: xp 15, monedas 3
```

#### Escena
En la boletería de la Galería, Ohm anota los nombres de los que entran. El campo no es controlado: no tiene estado. Ohm quiere leer lo escrito **al tocar Anotar**, y después vaciar el campo.

#### Gheco sugiere
Con `ref={campo}` en el `<input>`, React deja el elemento de verdad en `campo.current`. Desde un evento se puede leer y cambiar:

```tsx
const campo = useRef<HTMLInputElement>(null);

const nombre = campo.current?.value ?? '';   // leer
if (campo.current) campo.current.value = '';  // vaciar

<input ref={campo} />
```

Antes de dibujarse, `campo.current` es `null`: por eso el `?.` y el `if`.

#### Desafío
Conectá el campo con la referencia y vacialo después de anotar.

#### Pasos
1. En el `<input>`, agregá `ref={campo}`.
2. En `anotar`, después del `setNombres`, agregá `if (campo.current) campo.current.value = '';`.
3. Tocá **Ejecutar**. Se anota *Vatio* y el campo tiene que quedar vacío.

#### Eventos
```
escribir #nombre Vatio
click button
```

#### Estado
```
li
#nombre @value
```

#### Código inicial
```tsx
import { useRef, useState } from 'react';

export default function App() {
  const campo = useRef<HTMLInputElement>(null);
  const [nombres, setNombres] = useState<string[]>([]);

  function anotar() {
    const nombre = campo.current?.value ?? '';
    if (nombre === '') return;
    setNombres([...nombres, nombre]);
  }

  return (
    <main>
      <input id="nombre" />
      <button onClick={anotar}>Anotar</button>
      <ul>{nombres.map((n) => <li key={n}>{n}</li>)}</ul>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Vatio
#nombre @value: (vacío)
```

#### Solución
```tsx
import { useRef, useState } from 'react';

export default function App() {
  const campo = useRef<HTMLInputElement>(null);
  const [nombres, setNombres] = useState<string[]>([]);

  function anotar() {
    const nombre = campo.current?.value ?? '';
    if (nombre === '') return;
    setNombres([...nombres, nombre]);
    if (campo.current) campo.current.value = '';
  }

  return (
    <main>
      <input id="nombre" ref={campo} />
      <button onClick={anotar}>Anotar</button>
      <ul>{nombres.map((n) => <li key={n}>{n}</li>)}</ul>
    </main>
  );
}
```

#### Al superarla
*Vatio* queda anotado en la lista de la boletería, y el campo, limpito, espera al próximo. Vatio, al ver su nombre, mueve la cola.

#### Imagen
- Una boletería de vitral con una lista de nombres en neón y un campo de escritura vacío.
- Ohm (robot de latón, un ojo ámbar, ruedas) detrás del mostrador con un sello de luz.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) y Vatio (lince de cristal cachorro con vetas celestes), que mueve la cola; Gheco sobre el mostrador.

### Micro-misión R03-N03-P5 · El orco de la caja vacía

```meta
lugar: La Galería de los Espejos
personajes: Vex, Gheco, Ohm
criatura: orc
carta: La ref vacía | mientras se dibuja la primera vez, ref.current es null · leela en un evento o en un efecto · con ?.
recompensa: xp 15, monedas 4
```

#### Escena
Un **orco** quiso medir un cartel **mientras se dibujaba**: abrió la caja de la referencia antes de que el cartel existiera. La caja estaba vacía (`null`), y todo se vino abajo.

#### Gheco sugiere
La primera vez que la pieza se dibuja, el elemento **todavía no existe**: `cartel.current` es `null`. Las referencias a elementos se leen **después** de dibujar: en un evento o en un efecto.

```tsx
const letras = cartel.current!.textContent!.length;   // ✗ mientras se dibuja: null

useEffect(() => {
  setLetras(cartel.current?.textContent?.length ?? 0); // ✓ después de dibujar
}, []);
```

#### Desafío
Medí el cartel en un efecto, después de dibujarlo.

#### Pasos
1. Tocá **Ejecutar**: el orco rompe todo (leer de `null`).
2. Borrá la línea `const letras = cartel.current!.textContent!.length;`.
3. En su lugar, creá un estado: `const [letras, setLetras] = useState(0);`.
4. Debajo, el efecto: `useEffect(() => { setLetras(cartel.current?.textContent?.length ?? 0); }, []);`.
5. Tocá **Ejecutar**. *PRISMALIA* tiene `9` letras.

#### Estado
```
.medida
```

#### Código inicial
```tsx
import { useEffect, useRef, useState } from 'react';

export default function App() {
  const cartel = useRef<HTMLHeadingElement>(null);
  const letras = cartel.current!.textContent!.length;

  return (
    <main>
      <h1 ref={cartel}>PRISMALIA</h1>
      <p className="medida">Letras: {letras}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.medida: Letras: 9
```

#### Solución
```tsx
import { useEffect, useRef, useState } from 'react';

export default function App() {
  const cartel = useRef<HTMLHeadingElement>(null);
  const [letras, setLetras] = useState(0);

  useEffect(() => {
    setLetras(cartel.current?.textContent?.length ?? 0);
  }, []);

  return (
    <main>
      <h1 ref={cartel}>PRISMALIA</h1>
      <p className="medida">Letras: {letras}</p>
    </main>
  );
}
```

#### Al superarla
El cartel se enciende primero; recién después, la cinta de medir de Ohm lo recorre letra por letra: nueve. El orco se queda mirando la caja, que ahora sí tiene algo adentro, y se va confundido.

#### Imagen
- Un gran cartel de neón que dice *PRISMALIA* con una cinta de medir de luz recorriéndolo; abajo, un cartelito con el número *9*.
- Un orco de vidrio rajado con una caja vacía en las manos, confundido.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) y Ohm (robot de latón, un ojo ámbar) con la cinta; Gheco sobre la *A*.

### Micro-misión R03-N03-P6 · El buscador de la Galería

```meta
lugar: La Galería de los Espejos
personajes: Vex, Gheco, Ohm, Lía
carta: Foco desde un botón | campo.current?.focus() · el teclado le llega a ese campo · onKeyDown con e.key === 'Enter'
recompensa: xp 20, oro 15
```

#### Escena
Lía quiere buscar su cartel favorito en la Galería. Hay un botón con una lupa: al tocarlo, el cursor tiene que **saltar al campo**, para escribir enseguida, y al apretar **Enter** se busca.

#### Gheco sugiere
`campo.current?.focus()` pone el cursor en el campo, como si lo hubieras tocado. Desde ahí, el teclado le llega a ese campo:

```tsx
<input ref={campo} onKeyDown={(e) => { if (e.key === 'Enter') buscar(); }} />
<button onClick={() => campo.current?.focus()}>Buscar</button>
```

`onKeyDown` se dispara al apretar una tecla; `e.key` dice cuál.

#### Desafío
Hacé que el botón ponga el foco en el campo y que **Enter** busque.

#### Pasos
1. En el `<input>`, agregá `ref={campo}`.
2. Agregale también `onKeyDown={(e) => { if (e.key === 'Enter') buscar(); }}`.
3. En el `onClick` del botón, cambiá el `___` por `() => campo.current?.focus()`.
4. Tocá **Ejecutar**. La prueba toca el botón, escribe *Neón* y aprieta **Enter**: tiene que buscar *Neón*.

#### Eventos
```
click button
escribir #busqueda Neón
tecla Enter
```

#### Estado
```
.resultado
```

#### Código inicial
```tsx
import { useRef, useState } from 'react';

export default function App() {
  const campo = useRef<HTMLInputElement>(null);
  const [buscado, setBuscado] = useState('');

  function buscar() {
    setBuscado(campo.current?.value ?? '');
  }

  return (
    <main>
      <input id="busqueda" />
      <button onClick={___}>Buscar</button>
      <p className="resultado">{buscado ? `Buscando: ${buscado}` : 'Tocá la lupa'}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.resultado: Buscando: Neón
```

#### Solución
```tsx
import { useRef, useState } from 'react';

export default function App() {
  const campo = useRef<HTMLInputElement>(null);
  const [buscado, setBuscado] = useState('');

  function buscar() {
    setBuscado(campo.current?.value ?? '');
  }

  return (
    <main>
      <input id="busqueda" ref={campo} onKeyDown={(e) => { if (e.key === 'Enter') buscar(); }} />
      <button onClick={() => campo.current?.focus()}>Buscar</button>
      <p className="resultado">{buscado ? `Buscando: ${buscado}` : 'Tocá la lupa'}</p>
    </main>
  );
}
```

#### Al superarla
El cursor salta al campo, Lía escribe *Neón*, aprieta Enter y todos los espejos de la Galería giran a la vez hasta mostrar los carteles con esa palabra. —¡Este! —señala Lía—. El de la medusa.

#### Imagen
- La Galería de los Espejos con todos los espejos girando y mostrando carteles con la palabra *Neón*; en uno se ve una medusa de luz.
- Lía (12 años, campera cerrada violeta, trenza) señala emocionada.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) con una lupa de luz; Ohm (robot de latón) y Gheco detrás.

## R03-N04 · Ganchos propios: recetas que se reusan

```meta
tipo: tema
padre: R03-N03
precio: 10
criatura: troll
temas: react.hooks-propios
usa: react.estado, react.efectos, react.refs
```

### Crónica

En el taller de Ohm, debajo de la torre del Reloj, hay una pared llena de **recetas**: tarjetitas de vidrio con instrucciones para armar cosas que se repiten en toda la ciudad. «Contador de visitas», «Interruptor de farol», «Memoria de cartel». —Cada vez que una pieza necesita algo de esto —explica Ohm—, no lo inventamos de nuevo: copiamos la **receta**. Cada pieza arma **la suya**, con su propia memoria, pero todas siguen las mismas instrucciones.

En React, esas recetas son los **ganchos propios** (los *hooks* que escribís vos).

### Objetivos

- Escribir un **gancho propio**: una función que empieza con `use` y usa otros ganchos adentro.
- Saber que un gancho reparte **la receta**, no la memoria: cada pieza que lo usa tiene su propio estado.
- Respetar las **reglas de los ganchos**: siempre arriba de todo, nunca adentro de un `if`, un `for` o después de un `return`.
- Guardar en `localStorage` con un gancho (`useLocalStorage`).
- Importar un gancho de otro archivo y escribir uno que escucha el teclado (con su limpieza).

### Antes de empezar

- R03-N01 a R03-N03: efectos, temporizadores y referencias.
- R02-N02: varias piezas y archivos (`import` y `export`).

### Explicación

#### Una función que empieza con `use`
```tsx
function useContador(inicial: number) {
  const [valor, setValor] = useState(inicial);
  const sumar = () => setValor((v) => v + 1);
  return { valor, sumar };
}

function Torniquete() {
  const { valor, sumar } = useContador(0);
  return <button onClick={sumar}>{valor}</button>;
}
```
- Un **gancho propio** es una función común que **usa otros ganchos** (`useState`, `useEffect`, `useRef`…).
- Su nombre **tiene que** empezar con `use`: así React (y quien lee) sabe que adentro hay ganchos y que valen las reglas.
- Devuelve lo que la pieza necesita: un valor, un objeto `{ valor, sumar }` o una lista `[valor, setValor]`.

#### La receta, no la memoria
Si dos piezas usan `useContador`, cada una tiene **su propio** `valor`. El gancho comparte **cómo** se hace, no **el dato**. (Para compartir un dato entre piezas, en R03-N07 vas a ver el contexto, y en el Núcleo, Zustand.)

#### Las reglas de los ganchos
1. Solo se llaman **arriba de todo** en una pieza o en otro gancho.
2. **Nunca** adentro de un `if`, un `for`, una función común ni después de un `return`.

React reconoce cada gancho **por el orden** en que se llama. Si en un dibujo se llama un `useState` y en el siguiente dos, React mezcla los datos y corta con un error.

```tsx
if (abierto) {
  const [x, setX] = useState(0);   // ✗ a veces sí, a veces no
}

const [x, setX] = useState(0);     // ✓ siempre, arriba
if (abierto) { … }
```

#### Un gancho con efecto y limpieza
```tsx
function useTecla(tecla: string, accion: () => void) {
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      if (e.key === tecla) accion();
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  }, [tecla, accion]);
}
```
La pieza que lo usa no sabe nada de `addEventListener`: solo dice `useTecla('ArrowRight', avanzar)`.

### Código de ejemplo

```tsx
import { useEffect, useState } from 'react';

function useLocalStorage(clave: string, inicial: string) {
  const [valor, setValor] = useState(() => localStorage.getItem(clave) ?? inicial);
  useEffect(() => {
    localStorage.setItem(clave, valor);
  }, [clave, valor]);
  return [valor, setValor] as const;
}

export default function App() {
  const [color, setColor] = useLocalStorage('color', 'cian');
  return (
    <main>
      <p>Tu farol es {color}</p>
      <button onClick={() => setColor('violeta')}>Violeta</button>
      <button onClick={() => setColor('cian')}>Cian</button>
    </main>
  );
}
```

`as const` hace que TypeScript sepa que la lista tiene exactamente dos cosas: primero un texto y después la función. Sin él, cada lugar podría ser cualquiera de las dos.

### ¿Para qué sirve?

En una app grande, la misma lógica aparece en veinte piezas: pedir datos, recordar algo, escuchar el teclado, saber si la ventana es angosta, contar el tiempo. Con un gancho propio, se escribe una vez, se prueba una vez y se arregla en un solo lugar. Las bibliotecas de React (como Zustand, que vas a ver en el Núcleo) son, en el fondo, ganchos.

### Errores habituales

**Troll: un gancho adentro de un `if`.** React cuenta los ganchos por orden: si cambia el orden, corta. Los ganchos van arriba, siempre.

**Llamarlo sin `use`.** `contador()` en vez de `useContador()`: funciona, pero nadie (ni las herramientas) se da cuenta de que adentro hay ganchos, y las reglas se rompen sin aviso.

**Esperar que comparta el dato.** Dos piezas con el mismo gancho tienen cada una su memoria.

### Referencias

- [Reutilizar lógica con hooks personalizados](https://es.react.dev/learn/reusing-logic-with-custom-hooks) (en castellano).
- [Reglas de los hooks](https://es.react.dev/reference/rules/rules-of-hooks) (en castellano).

### Micro-misión R03-N04-P1 · La receta del contador

```meta
lugar: El taller de Ohm
personajes: Vex, Gheco, Ohm
carta: Gancho propio | function useAlgo() { useState… return … } · empieza con use · la pieza lo llama arriba de todo
recompensa: xp 10, oro 10
```

#### Escena
En la pared de recetas falta una tarjeta: la del **contador**. Ohm ya escribió el principio, pero se le terminó la tinta de luz antes de anotar qué devuelve.

#### Gheco sugiere
Un gancho propio es una función que empieza con `use` y usa otros ganchos adentro. Al final **devuelve** lo que la pieza necesita:

```tsx
function useContador(inicial: number) {
  const [valor, setValor] = useState(inicial);
  const sumar = () => setValor((v) => v + 1);
  return { valor, sumar };
}
```

La pieza lo usa así: `const { valor, sumar } = useContador(0);`.

#### Desafío
Completá el `return` de `useContador`.

#### Pasos
1. Buscá `return ___;` adentro de `useContador`.
2. Cambialo por `return { valor, sumar };`.
3. Tocá **Ejecutar**. Después de dos clicks, tiene que decir `2`.

#### Eventos
```
click button
click button
```

#### Estado
```
button
```

#### Código inicial
```tsx
import { useState } from 'react';

function useContador(inicial: number) {
  const [valor, setValor] = useState(inicial);
  const sumar = () => setValor((v) => v + 1);
  return ___;
}

export default function App() {
  const { valor, sumar } = useContador(0);
  return <button onClick={sumar}>Visitas: {valor}</button>;
}
```

#### Salida esperada
```
── Estado ──
button: Visitas: 2
```

#### Solución
```tsx
import { useState } from 'react';

function useContador(inicial: number) {
  const [valor, setValor] = useState(inicial);
  const sumar = () => setValor((v) => v + 1);
  return { valor, sumar };
}

export default function App() {
  const { valor, sumar } = useContador(0);
  return <button onClick={sumar}>Visitas: {valor}</button>;
}
```

#### Al superarla
La tarjeta del contador se enciende en la pared, al lado de las otras. Ohm la toca con la punta de la escoba, como quien acomoda un cuadro.

#### Imagen
- Una pared de taller cubierta de tarjetas de vidrio luminosas con recetas; una nueva se enciende.
- Ohm (robot de latón, un ojo ámbar, ruedas) acomoda la tarjeta con la punta de su escoba de luz.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) lee las recetas; Gheco pegado a la pared.

### Micro-misión R03-N04-P2 · El troll del gancho escondido

```meta
lugar: El taller de Ohm
personajes: Vex, Gheco, Ohm
criatura: troll
carta: Reglas de los ganchos | siempre arriba de todo · nunca adentro de un if, un for ni después de un return · React los cuenta por orden
recompensa: xp 10, oro 10
```

#### Escena
Un **troll** escondió un `useState` adentro de un `if`. Mientras el farol está apagado, todo anda. Pero apenas alguien lo enciende, el taller entero tiembla.

#### Gheco sugiere
React reconoce cada gancho **por el orden** en que se llama. Con el farol apagado, se llama un `useState`; encendido, dos. React se confunde y corta.

Los ganchos van **siempre arriba**, todos, en el mismo orden. Lo que depende del `if` es **lo que se muestra**, no el gancho:

```tsx
const [brillo, setBrillo] = useState(50);   // ✓ siempre
…
{encendido && <p>Brillo: {brillo}</p>}
```

#### Desafío
Sacá el `useState` del `if` y ponelo arriba, con el otro.

#### Pasos
1. Tocá **Ejecutar**: al encender, React corta.
2. Mové la línea `const [brillo, setBrillo] = useState(50);` arriba, debajo del otro `useState`.
3. Borrá el `if` que quedó vacío.
4. Tocá **Ejecutar**. Tiene que decir `Brillo: 50`.

#### Eventos
```
click button
```

#### Estado
```
p
```

#### Código inicial
```tsx
import { useState } from 'react';

export default function App() {
  const [encendido, setEncendido] = useState(false);

  if (encendido) {
    const [brillo, setBrillo] = useState(50);
  }

  return (
    <main>
      <button onClick={() => setEncendido(true)}>Encender</button>
      {encendido && <p>Brillo: 50</p>}
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Brillo: 50
```

#### Solución
```tsx
import { useState } from 'react';

export default function App() {
  const [encendido, setEncendido] = useState(false);
  const [brillo, setBrillo] = useState(50);

  return (
    <main>
      <button onClick={() => setEncendido(true)}>Encender</button>
      {encendido && <p>Brillo: {brillo}</p>}
    </main>
  );
}
```

#### Al superarla
El farol se enciende al cincuenta por ciento, tranquilo. El troll, que esperaba otro temblor, se queda colgado del techo sin nada que sacudir.

#### Imagen
- Un farol de neón encendido a media luz en un taller ordenado; un troll de estática colgado del techo, desilusionado.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) con la mano en el interruptor.
- Ohm (robot de latón, un ojo ámbar) junta piezas que se cayeron; Gheco señala el farol.

### Micro-misión R03-N04-P3 · Cada farol, su receta

```meta
lugar: La calle de los faroles
personajes: Vex, Gheco, Ohm, Vatio
carta: La receta, no la memoria | dos piezas con el mismo gancho · cada una tiene su propio estado · [on, cambiar] = useInterruptor()
recompensa: xp 15, monedas 3
```

#### Escena
La calle de los faroles tiene dos faroles con el mismo interruptor: uno en cada esquina. Ohm escribe una receta, `useInterruptor`, y quiere saber si al usarla en los dos faroles, **prender uno prende el otro**.

#### Gheco sugiere
Un gancho devuelve lo que la pieza necesita. Este devuelve una **lista** de dos cosas, como `useState`:

```tsx
function useInterruptor(inicial: boolean) {
  const [on, setOn] = useState(inicial);
  const cambiar = () => setOn((o) => !o);
  return [on, cambiar] as const;
}
```

`as const` le dice a TypeScript que la lista tiene exactamente esas dos cosas, en ese orden. La pieza la desestructura: `const [on, cambiar] = useInterruptor(false);`.

Cada `<Farol />` que usa el gancho tiene **su propio** `on`.

#### Desafío
Escribí `useInterruptor` y usalo en `Farol`.

#### Pasos
1. Completá `useInterruptor` con las tres líneas de arriba (el `useState`, `cambiar` y el `return`).
2. En `Farol`, cambiá el `___` por `useInterruptor(false)`.
3. Tocá **Ejecutar**. La prueba toca solo el primer farol: tiene que quedar uno prendido y otro apagado.

#### Eventos
```
click li:first-child button
```

#### Estado
```
li
```

#### Código inicial
```tsx
import { useState } from 'react';

function useInterruptor(inicial: boolean) {
  // tu receta
}

function Farol({ esquina }: { esquina: string }) {
  const [on, cambiar] = ___;
  return (
    <li>
      {esquina}: {on ? 'prendido' : 'apagado'} <button onClick={cambiar}>Cambiar</button>
    </li>
  );
}

export default function App() {
  return (
    <ul>
      <Farol esquina="Norte" />
      <Farol esquina="Sur" />
    </ul>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Norte: prendido Cambiar
li: Sur: apagado Cambiar
```

#### Solución
```tsx
import { useState } from 'react';

function useInterruptor(inicial: boolean) {
  const [on, setOn] = useState(inicial);
  const cambiar = () => setOn((o) => !o);
  return [on, cambiar] as const;
}

function Farol({ esquina }: { esquina: string }) {
  const [on, cambiar] = useInterruptor(false);
  return (
    <li>
      {esquina}: {on ? 'prendido' : 'apagado'} <button onClick={cambiar}>Cambiar</button>
    </li>
  );
}

export default function App() {
  return (
    <ul>
      <Farol esquina="Norte" />
      <Farol esquina="Sur" />
    </ul>
  );
}
```

#### Al superarla
El farol del norte se enciende; el del sur sigue a oscuras, tranquilo. Misma receta, dos memorias. Vatio se acuesta debajo del farol prendido, que da calorcito.

#### Imagen
- Una calle de noche con dos faroles de vitral iguales: el de la izquierda encendido en cian, el de la derecha apagado.
- Vatio (lince de cristal cachorro con vetas celestes) acostado debajo del farol encendido.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) con la mano en el interruptor; Ohm y Gheco miran el otro farol.

### Micro-misión R03-N04-P4 · La receta de la memoria

```meta
lugar: El taller de Ohm
personajes: Vex, Gheco, Ohm
carta: useLocalStorage | useState(() => localStorage.getItem(clave) ?? inicial) · useEffect que guarda · return [valor, setValor] as const
recompensa: xp 15, monedas 3
```

#### Escena
La receta más pedida de la pared es la **memoria de cartel**: un estado que se guarda solo en `localStorage` y que, al volver, arranca donde quedó. Ohm la tiene a medias: lee, pero no guarda.

#### Gheco sugiere
Es lo mismo que en R03-N01, pero adentro de un gancho, para usarlo en cualquier pieza:

```tsx
function useLocalStorage(clave: string, inicial: string) {
  const [valor, setValor] = useState(() => localStorage.getItem(clave) ?? inicial);
  useEffect(() => {
    localStorage.setItem(clave, valor);
  }, [clave, valor]);
  return [valor, setValor] as const;
}
```

El efecto usa `clave` y `valor`: los dos van en la lista.

#### Desafío
Agregale a `useLocalStorage` el efecto que guarda.

#### Pasos
1. Buscá `// falta guardar` adentro del gancho.
2. Cambialo por el `useEffect` que guarda `valor` con la `clave`, con la lista `[clave, valor]`.
3. Tocá **Ejecutar**. Después de elegir **Violeta**, lo guardado con la clave `farol` tiene que decir `violeta`.

#### Eventos
```
click button "Violeta"
```

#### Estado
```
p
local farol
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

function useLocalStorage(clave: string, inicial: string) {
  const [valor, setValor] = useState(() => localStorage.getItem(clave) ?? inicial);
  // falta guardar
  return [valor, setValor] as const;
}

export default function App() {
  const [color, setColor] = useLocalStorage('farol', 'cian');
  return (
    <main>
      <p>Tu farol es {color}</p>
      <button onClick={() => setColor('violeta')}>Violeta</button>
      <button onClick={() => setColor('cian')}>Cian</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Tu farol es violeta
local farol: violeta
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

function useLocalStorage(clave: string, inicial: string) {
  const [valor, setValor] = useState(() => localStorage.getItem(clave) ?? inicial);
  useEffect(() => {
    localStorage.setItem(clave, valor);
  }, [clave, valor]);
  return [valor, setValor] as const;
}

export default function App() {
  const [color, setColor] = useLocalStorage('farol', 'cian');
  return (
    <main>
      <p>Tu farol es {color}</p>
      <button onClick={() => setColor('violeta')}>Violeta</button>
      <button onClick={() => setColor('cian')}>Cian</button>
    </main>
  );
}
```

#### Al superarla
La tarjeta de la memoria de cartel brilla completa. Desde esa noche, todos los faroles de la calle recuerdan su color aunque se corte la luz.

#### Imagen
- La pared de recetas con una tarjeta violeta encendida; por la ventana, una calle de faroles violetas.
- Ohm (robot de latón, un ojo ámbar) escribe con un lápiz de luz.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) sostiene la tarjeta; Gheco sobre la ventana.

### Micro-misión R03-N04-P5 · La receta de otro taller

```meta
lugar: La calle de los faroles
personajes: Vex, Gheco, Ohm, Flux
carta: Importar un gancho | import { useLocalStorage } from './useLocalStorage' · el gancho vive en su archivo · la pieza solo lo usa
recompensa: xp 15, monedas 4
```

#### Escena
Flux quiere usar la memoria de cartel en su propio taller, pero no quiere copiar la receta a mano. Ohm le presta la tarjeta: es un **archivo** aparte, `useLocalStorage.ts`.

#### Gheco sugiere
Un gancho se puede escribir en su propio archivo, con `export`, y usar desde cualquier pieza:

```tsx
import { useLocalStorage } from './useLocalStorage';
```

Mirá el archivo `useLocalStorage.ts` en el tablero: es la receta del paso anterior. Esta prueba arranca con `Avenidas` ya guardado en la clave `cartel`.

#### Desafío
Importá el gancho y usalo para que el cartel de Flux recuerde su texto.

#### Pasos
1. Arriba, agregá `import { useLocalStorage } from './useLocalStorage';`.
2. Cambiá `useState('Talleres')` por `useLocalStorage('cartel', 'Talleres')`.
3. Sacá el `import { useState } from 'react';`, que ya no se usa.
4. Tocá **Ejecutar**. El cartel tiene que arrancar en `Avenidas`, y después de tocar **Aduana**, guardarlo.

#### Archivos
useLocalStorage.ts
```typescript
import { useEffect, useState } from 'react';

export function useLocalStorage(clave: string, inicial: string) {
  const [valor, setValor] = useState(() => localStorage.getItem(clave) ?? inicial);
  useEffect(() => {
    localStorage.setItem(clave, valor);
  }, [clave, valor]);
  return [valor, setValor] as const;
}
```

#### Almacenamiento
```
local cartel = Avenidas
```

#### Eventos
```
click button "Aduana"
```

#### Estado
```
.antes
local cartel
```

#### Código inicial
```tsx
import { useState } from 'react';

export default function App() {
  const [cartel, setCartel] = useState('Talleres');
  const [antes] = useState(cartel);

  return (
    <main>
      <p className="antes">Arrancó en: {antes}</p>
      <p>Ahora: {cartel}</p>
      <button onClick={() => setCartel('Aduana')}>Aduana</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.antes: Arrancó en: Avenidas
local cartel: Aduana
```

#### Solución
```tsx
import { useState } from 'react';
import { useLocalStorage } from './useLocalStorage';

export default function App() {
  const [cartel, setCartel] = useLocalStorage('cartel', 'Talleres');
  const [antes] = useState(cartel);

  return (
    <main>
      <p className="antes">Arrancó en: {antes}</p>
      <p>Ahora: {cartel}</p>
      <button onClick={() => setCartel('Aduana')}>Aduana</button>
    </main>
  );
}
```

#### Al superarla
El cartel de Flux se enciende diciendo *Avenidas*, donde había quedado ayer. Flux lo cambia a *Aduana* y se va tranquilo: mañana va a seguir ahí.

#### Imagen
- Una tarjeta de receta de vidrio pasando de la mano de Ohm a la de Flux, con un cable de luz que la une a un cartel.
- Flux (muchacho flaco, mono oscuro cerrado con ribetes de neón naranja, visor en la frente) recibe la tarjeta.
- Ohm (robot de latón, un ojo ámbar, ruedas) se la entrega; Vex (androide de vitral con torso y brazos) y Gheco miran.

### Micro-misión R03-N04-P6 · Vatio sigue las flechas

```meta
lugar: La plaza de las Avenidas
personajes: Vex, Gheco, Vatio, Bru
carta: useTecla | useEffect con addEventListener('keydown', f) · return () => removeEventListener · la pieza dice useTecla('ArrowRight', avanzar)
recompensa: xp 20, oro 15
```

#### Escena
Bru quiere jugar con Vatio en la plaza: con las flechas del teclado, el lince tiene que avanzar o retroceder por las baldosas de luz. Vex decide escribir la receta **del teclado**, para usarla en cualquier juego.

#### Gheco sugiere
Escuchar el teclado es hablar con lo de afuera: un efecto que suma un oyente a la ventana, y su limpieza, que lo saca.

```tsx
function useTecla(tecla: string, accion: () => void) {
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      if (e.key === tecla) accion();
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  }, [tecla, accion]);
}
```

Las flechas se llaman `ArrowRight` y `ArrowLeft`. Para avanzar, usá la forma con función: `setX((x) => x + 1)`.

#### Desafío
Escribí `useTecla` y usalo dos veces: la flecha derecha avanza y la izquierda retrocede.

#### Pasos
1. Completá `useTecla` con el efecto de arriba.
2. En `App`, debajo del `useState`, agregá `useTecla('ArrowRight', () => setX((x) => x + 1));`.
3. Y `useTecla('ArrowLeft', () => setX((x) => x - 1));`.
4. Tocá **Ejecutar**. Tres a la derecha y una a la izquierda: Vatio tiene que quedar en la baldosa `2`.

#### Eventos
```
tecla ArrowRight
tecla ArrowRight
tecla ArrowRight
tecla ArrowLeft
```

#### Estado
```
p
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

function useTecla(tecla: string, accion: () => void) {
  // tu receta
}

export default function App() {
  const [x, setX] = useState(0);

  return <p>Vatio está en la baldosa {x}</p>;
}
```

#### Salida esperada
```
── Estado ──
p: Vatio está en la baldosa 2
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

function useTecla(tecla: string, accion: () => void) {
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      if (e.key === tecla) accion();
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  }, [tecla, accion]);
}

export default function App() {
  const [x, setX] = useState(0);
  useTecla('ArrowRight', () => setX((x) => x + 1));
  useTecla('ArrowLeft', () => setX((x) => x - 1));

  return <p>Vatio está en la baldosa {x}</p>;
}
```

#### Al superarla
Bru aprieta las flechas y Vatio salta de baldosa en baldosa, que se encienden a su paso. Tres adelante, una atrás. Bru se ríe tanto que se le cae la linterna.

#### Imagen
- Una plaza con baldosas de luz numeradas; Vatio (lince de cristal cachorro con vetas celestes) saltando sobre la baldosa *2*, que se enciende.
- Bru (8 años, campera amarilla cerrada) riéndose, con una linterna de juguete cayéndose de la mano.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) en su base flotante, con una tarjeta de receta que dice *useTecla*; Gheco sobre una baldosa.
