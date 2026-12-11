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
Cambiar el nombre de la pestaña es hablar con **lo de afuera** de React: va en un **efecto**. Un efecto (`useEffect`, «usar efecto») es código que React corre **después** de dibujar la pieza. `document.title` es el nombre que muestra la pestaña del navegador.

```tsx
useEffect(() => {
  document.title = `Visitas: ${visitas}`;
}, [visitas]);
```

React dibuja primero y **después** corre el efecto. La lista del final, `[visitas]`, son sus **dependencias**: lo vuelve a correr cada vez que cambia `visitas`.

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

En la lista va **todo lo que el efecto usa** de la pieza. `console.log(…)` escribe un mensaje en la **consola**, el panel de avisos del tablero: no se ve en la página.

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
`localStorage` es un cajoncito del navegador que guarda textos **aunque se cierre la página**. `setItem('clave', valor)` guarda un valor con un nombre, la **clave**. Guardar ahí es hablar con lo de afuera, así que va en un efecto. Con `[destino]`, se guarda cada vez que cambia:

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

`getItem('clave')` lee lo guardado con esa clave, y devuelve `null` («nada») si no hay nada guardado, y `?? 'Talleres'` dice: si es `null`, usá `'Talleres'`. (El `??` está en la Feria, R01.)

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
usa: react.estado, js.fetch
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

- `setSegundos((s) => s + 1)`: en vez de un valor, le pasás una **función** que recibe el valor de antes (`s`) y devuelve el nuevo. Así siempre suma sobre el último.
- `setInterval` devuelve un número que identifica al reloj (`id`). La última línea del efecto, `return () => clearInterval(id)`, lo apaga cuando la pieza se va. Ya está escrita: vos completá el reloj.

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

`clearTimeout(id)` **cancela** una espera de `setTimeout` que todavía no se cumplió.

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
`useRef(0)` («usar referencia») es un **bolsillo**: guarda un valor entre dibujos, pero cambiarlo **no** redibuja. El valor está en `.current` («el actual»). A ese bolsillo se le dice **referencia**.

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

Antes de dibujarse, `campo.current` es `null`: por eso el `?.` y el `if`. `campo.current?.value` lee `value` **solo si** `campo.current` no es `null`; si lo es, da `undefined` (no definido) en vez de un error. `HTMLInputElement` es el tipo de un `<input>`.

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
`campo.current?.focus()` le da el **foco** al campo: pone el cursor ahí, como si lo hubieras tocado. Desde ahí, el teclado le llega a ese campo:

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
Escuchar el teclado es hablar con lo de afuera: un efecto que suma un **oyente** a la ventana, y su limpieza, que lo saca. Un oyente es una función que el navegador llama cada vez que pasa algo:
- `window` es la ventana del navegador;
- `addEventListener('keydown', f)` («sumar oyente») llama a `f` cada vez que se aprieta una tecla, y `removeEventListener` lo saca;
- `KeyboardEvent` es el tipo del evento de una tecla, y `e.key` dice cuál fue.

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

## R03-N05 · Pensar en React: la tienda de Lumen

```meta
tipo: tema
padre: R03-N04
precio: 10
criatura: ogre
temas: react.arquitectura
usa: react.componentes, react.props, react.estado, react.listas, react.formularios
```

### Crónica

Al final de la pasarela de las Avenidas está el puesto de **la señora Lumen**: una señora mayor con anteojos de prisma y un chal violeta, que vende prismas de todos los colores. Su cartel es un desastre: una sola pieza gigante que hace todo, con números que no coinciden y un buscador que no busca nada.

—Lo armó un sobrino —suspira Lumen—. Muy voluntarioso. ¿Me lo arreglás, querida? Te convido un té de luz.

Vex lo mira con cuidado antes de tocar nada. Jexa le dijo una vez cómo se piensa una pantalla en Prismalia: **primero se dibujan las piezas, después se decide qué se recuerda y dónde**.

### Objetivos

- Pensar una pantalla en **cinco pasos**: piezas, versión quieta, estado mínimo, dónde vive el estado y flujo de abajo hacia arriba.
- Partir una pieza grande en piezas chicas.
- Guardar el **estado mínimo**: lo que se puede calcular, se calcula (el **ogro** del estado duplicado).
- **Levantar el estado** a la pieza madre cuando dos hermanas lo necesitan.
- Mandar funciones hacia abajo para que las hijas avisen hacia arriba («la luz baja; los avisos suben»).

### Antes de empezar

- R02 entero: piezas, props, estado, eventos, listas y formularios controlados.
- R03-N01: lo que se calcula no va en un efecto.
- `filter` y `toSorted` (una copia ordenada) están en la Feria (JavaScript), R03.

### Explicación

#### Los cinco pasos
1. **Dibujá las piezas.** Mirá la pantalla y encerrá cada parte en una caja: el buscador, la lista, cada fila, el carrito. Cada caja es una pieza. Una pieza hace **una** cosa.
2. **Armá una versión quieta.** Primero que se vea, con datos fijos y props, sin estado.
3. **Encontrá el estado mínimo.** ¿Qué cambia con el tiempo y **no** se puede calcular? Eso es estado. Lo demás se calcula.
4. **Decidí dónde vive.** Buscá **todas** las piezas que lo usan y ponelo en la madre común más cercana.
5. **Avisá hacia arriba.** Las hijas reciben funciones por props (`onCambiar`) y las llaman cuando pasa algo.

#### ¿Es estado o se calcula?
| Dato | ¿Estado? |
|---|---|
| la lista de prismas (viene fija) | no: es un dato fijo, o una prop |
| lo que escribiste en el buscador | **sí**: cambia y no se calcula |
| si «solo con stock» está marcado | **sí** |
| los prismas que se muestran | no: se **calcula** filtrando la lista |
| cuántos hay en el carrito | no: es `carrito.length` |
| el total a pagar | no: se suma con el carrito |

#### El ogro del estado duplicado
```tsx
const [carrito, setCarrito] = useState<Prisma[]>([]);
const [cuantos, setCuantos] = useState(0);   // ✗ se puede calcular
```
Dos estados que dicen lo mismo terminan diciendo cosas distintas: alguien actualiza uno y se olvida del otro. `const cuantos = carrito.length;` nunca se equivoca.

#### Levantar el estado
```tsx
function Buscador({ texto, onCambiar }: { texto: string; onCambiar: (t: string) => void }) {
  return <input value={texto} onChange={(e) => onCambiar(e.target.value)} />;
}

export default function Tienda() {
  const [texto, setTexto] = useState('');                       // vive en la madre
  const visibles = prismas.filter((p) => p.nombre.includes(texto));
  return (
    <>
      <Buscador texto={texto} onCambiar={setTexto} />           {/* la luz baja… */}
      <Lista prismas={visibles} />
    </>
  );
}
```
El `Buscador` y la `Lista` son **hermanas**: ninguna ve el estado de la otra. Por eso `texto` sube a la madre, que se lo da a las dos. El buscador **avisa** con `onCambiar`: la luz baja y los avisos suben.

### Código de ejemplo

```tsx
import { useState } from 'react';

type Prisma = { id: number; nombre: string; precio: number; stock: number };

const prismas: Prisma[] = [
  { id: 1, nombre: 'Prisma cian', precio: 3, stock: 5 },
  { id: 2, nombre: 'Prisma violeta', precio: 4, stock: 0 },
  { id: 3, nombre: 'Prisma dorado', precio: 9, stock: 2 },
];

function Fila({ prisma }: { prisma: Prisma }) {
  return <li>{prisma.nombre}: {prisma.precio} prismas{prisma.stock === 0 && ' (agotado)'}</li>;
}

export default function Tienda() {
  const [texto, setTexto] = useState('');
  const visibles = prismas.filter((p) => p.nombre.toLowerCase().includes(texto.toLowerCase()));

  return (
    <main>
      <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar" />
      <ul>{visibles.map((p) => <Fila key={p.id} prisma={p} />)}</ul>
      <p>Mostrando {visibles.length} de {prismas.length}</p>
    </main>
  );
}
```

### ¿Para qué sirve?

Así se piensa cualquier pantalla, de una tienda a un juego: cuando sabés qué es estado, qué se calcula y dónde vive cada cosa, el código se escribe casi solo, y los errores raros («este número no coincide con aquel») desaparecen.

### Errores habituales

**Ogro: el estado duplicado.** Dos estados que dicen lo mismo, o un estado que se puede calcular. Calculalo.

**El estado en la hija equivocada.** Si la hermana lo necesita, no lo ve. Subilo a la madre común.

**Copiar una prop en un estado.** `const [lista, setLista] = useState(props.prismas)` se queda con la primera versión y no se entera si la madre la cambia. Usá la prop directamente.

### Referencias

- [Pensar en React](https://es.react.dev/learn/thinking-in-react) (en castellano).
- [Compartir el estado entre componentes](https://es.react.dev/learn/sharing-state-between-components) (en castellano).
- [Elegir la estructura del estado](https://es.react.dev/learn/choosing-the-state-structure) (en castellano).

### Micro-misión R03-N05-P1 · La fila de cada prisma

```meta
lugar: El puesto de la señora Lumen
personajes: Vex, Gheco, la señora Lumen
carta: Dibujar las piezas | cada parte de la pantalla, una pieza · una pieza hace una cosa · <Fila prisma={p} /> en el map
recompensa: xp 10, oro 10
```

#### Escena
Lo primero que hace Vex es **dibujar cajas** sobre el cartel de Lumen: la lista, y adentro, cada fila. —Cada fila es igual a las otras —dice—. Es una pieza.

#### Gheco sugiere
Si el `map` arma algo con varias partes, conviene que cada elemento sea **una pieza**:

```tsx
function Fila({ prisma }: { prisma: Prisma }) {
  return <li>{prisma.nombre}: {prisma.precio} prismas</li>;
}

{prismas.map((p) => <Fila key={p.id} prisma={p} />)}
```

La `key` va en la pieza que devuelve el `map` (en `<Fila>`), no adentro de ella.

#### Desafío
Usá la pieza `Fila` en el `map`.

#### Pasos
1. Mirá la pieza `Fila`: ya está escrita.
2. En el `map`, cambiá `<li key={p.id}>{p.nombre}: {p.precio} prismas</li>` por `<Fila key={p.id} prisma={p} />`.
3. Tocá **Ejecutar**. En las piezas tienen que aparecer las tres `Fila`.

#### Estado
```
componentes
```

#### Código inicial
```tsx
type Prisma = { id: number; nombre: string; precio: number };

const prismas: Prisma[] = [
  { id: 1, nombre: 'Cian', precio: 3 },
  { id: 2, nombre: 'Violeta', precio: 4 },
  { id: 3, nombre: 'Dorado', precio: 9 },
];

function Fila({ prisma }: { prisma: Prisma }) {
  return <li>{prisma.nombre}: {prisma.precio} prismas</li>;
}

export default function Tienda() {
  return (
    <ul>
      {prismas.map((p) => <li key={p.id}>{p.nombre}: {p.precio} prismas</li>)}
    </ul>
  );
}
```

#### Salida esperada
```
── Estado ──
componentes: Tienda
componentes:   Fila (prisma={ id: 1, nombre: 'Cian', precio: 3 })
componentes:   Fila (prisma={ id: 2, nombre: 'Violeta', precio: 4 })
componentes:   Fila (prisma={ id: 3, nombre: 'Dorado', precio: 9 })
```

#### Solución
```tsx
type Prisma = { id: number; nombre: string; precio: number };

const prismas: Prisma[] = [
  { id: 1, nombre: 'Cian', precio: 3 },
  { id: 2, nombre: 'Violeta', precio: 4 },
  { id: 3, nombre: 'Dorado', precio: 9 },
];

function Fila({ prisma }: { prisma: Prisma }) {
  return <li>{prisma.nombre}: {prisma.precio} prismas</li>;
}

export default function Tienda() {
  return (
    <ul>
      {prismas.map((p) => <Fila key={p.id} prisma={p} />)}
    </ul>
  );
}
```

#### Al superarla
Las tres filas se encienden, cada una en su cajita. Lumen se acomoda los anteojos de prisma. —Ah, mirá vos. Ahora cada una es una cosa.

#### Imagen
- Un puesto de pasarela lleno de prismas de colores, con un cartel de tres filas recuadradas en cajitas de luz.
- La señora Lumen (señora mayor, anteojos de prisma, chal violeta, delantal lleno de prismas) se acomoda los anteojos.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) dibuja cajas en el aire con el dedo; Gheco sobre el mostrador.

### Micro-misión R03-N05-P2 · El ogro de los dos números

```meta
lugar: El puesto de la señora Lumen
personajes: Vex, Gheco, la señora Lumen
criatura: ogre
carta: Estado mínimo | lo que se calcula no es estado · const cuantos = carrito.length · dos estados que dicen lo mismo terminan peleados
recompensa: xp 10, oro 10
```

#### Escena
El carrito del puesto tiene dos números: la lista de lo que llevás y **cuántos** llevás. Un **ogro** se encargó de que nunca coincidan: al sacar un prisma, la lista se achica pero el número no.

#### Gheco sugiere
`cuantos` se puede **calcular**: es `carrito.length`. Guardarlo en otro estado es buscarse problemas, porque hay que acordarse de actualizar los dos.

```tsx
const [cuantos, setCuantos] = useState(0);   // ✗
const cuantos = carrito.length;               // ✓ nunca se equivoca
```

En el código, `carrito.slice(0, -1)` da una lista nueva **sin el último**: `slice` corta un pedazo, y `-1` cuenta desde el final.

#### Desafío
Sacá el estado `cuantos` y calculalo.

#### Pasos
1. Tocá **Ejecutar**: después de agregar dos y sacar uno, dice `2` pero hay `1`.
2. Cambiá `const [cuantos, setCuantos] = useState(0);` por `const cuantos = carrito.length;`.
3. En `agregar`, borrá `setCuantos(cuantos + 1);`.
4. Tocá **Ejecutar**. Tiene que decir `Llevás 1`.

#### Eventos
```
click button "Agregar cian"
click button "Agregar violeta"
click button "Sacar el último"
```

#### Estado
```
li #
.cuantos
```

#### Código inicial
```tsx
import { useState } from 'react';

export default function Carrito() {
  const [carrito, setCarrito] = useState<string[]>([]);
  const [cuantos, setCuantos] = useState(0);

  function agregar(prisma: string) {
    setCarrito([...carrito, prisma]);
    setCuantos(cuantos + 1);
  }

  return (
    <main>
      <button onClick={() => agregar('cian')}>Agregar cian</button>
      <button onClick={() => agregar('violeta')}>Agregar violeta</button>
      <button onClick={() => setCarrito(carrito.slice(0, -1))}>Sacar el último</button>
      <ul>{carrito.map((p, i) => <li key={i}>{p}</li>)}</ul>
      <p className="cuantos">Llevás {cuantos}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
li #: 1
.cuantos: Llevás 1
```

#### Solución
```tsx
import { useState } from 'react';

export default function Carrito() {
  const [carrito, setCarrito] = useState<string[]>([]);
  const cuantos = carrito.length;

  function agregar(prisma: string) {
    setCarrito([...carrito, prisma]);
  }

  return (
    <main>
      <button onClick={() => agregar('cian')}>Agregar cian</button>
      <button onClick={() => agregar('violeta')}>Agregar violeta</button>
      <button onClick={() => setCarrito(carrito.slice(0, -1))}>Sacar el último</button>
      <ul>{carrito.map((p, i) => <li key={i}>{p}</li>)}</ul>
      <p className="cuantos">Llevás {cuantos}</p>
    </main>
  );
}
```

#### Al superarla
El número y la lista, por fin, dicen lo mismo. El ogro intenta despegarlos, pero no hay nada que despegar: el número **sale** de la lista. —Un número menos para cuidar —dice Lumen—. Como debe ser.

#### Imagen
- Un carrito de vidrio con un solo prisma cian adentro y un cartelito con el número *1*; un ogro de vidrio rajado tironea del cartelito sin poder sacarlo.
- La señora Lumen (anteojos de prisma, chal violeta) asiente.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) y Gheco miran el carrito.

### Micro-misión R03-N05-P3 · El buscador que nadie escuchaba

```meta
lugar: El puesto de la señora Lumen
personajes: Vex, Gheco, la señora Lumen, Jexa
carta: Levantar el estado | dos hermanas usan un dato → vive en la madre · la madre lo baja por props · la hija avisa con onCambiar
recompensa: xp 15, monedas 3
```

#### Escena
El buscador del puesto tiene su propio estado, encerrado adentro. Escribís *dor* y no pasa nada: la lista, que es su **hermana**, no se entera. Jexa baja un tentáculo. —La luz baja; los avisos suben. Lo que comparten dos hermanas lo guarda su madre.

#### Gheco sugiere
Cuando dos piezas **hermanas** (hijas de la misma madre) necesitan el mismo dato, el estado **sube** a la madre común:

```tsx
export default function Tienda() {
  const [texto, setTexto] = useState('');
  const visibles = prismas.filter((p) => p.nombre.includes(texto));
  return (
    <>
      <Buscador texto={texto} onCambiar={setTexto} />
      <Lista prismas={visibles} />
    </>
  );
}
```

`p.nombre.includes(texto)` dice si el nombre **contiene** ese texto (`true` o `false`). `Buscador` ya no tiene estado: recibe `texto` para mostrar y `onCambiar` para **avisar** lo que se escribió.

#### Desafío
Subí el estado del buscador a `Tienda`.

#### Pasos
1. En `Buscador`, borrá la línea del `useState`. Cambiá su firma por `function Buscador({ texto, onCambiar }: { texto: string; onCambiar: (t: string) => void })`.
2. En el `<input>` del buscador: `value={texto}` y `onChange={(e) => onCambiar(e.target.value)}`.
3. En `Tienda`, arriba: `const [texto, setTexto] = useState('');`.
4. Cambiá `const visibles = prismas;` por `const visibles = prismas.filter((p) => p.nombre.includes(texto));`.
5. Cambiá `<Buscador />` por `<Buscador texto={texto} onCambiar={setTexto} />`.
6. Tocá **Ejecutar**. Al escribir *Dor*, tiene que quedar solo el dorado.

#### Eventos
```
escribir #buscar Dor
```

#### Estado
```
li
```

#### Código inicial
```tsx
import { useState } from 'react';

type Prisma = { id: number; nombre: string };

const prismas: Prisma[] = [
  { id: 1, nombre: 'Cian' },
  { id: 2, nombre: 'Violeta' },
  { id: 3, nombre: 'Dorado' },
];

function Buscador() {
  const [texto, setTexto] = useState('');
  return <input id="buscar" value={texto} onChange={(e) => setTexto(e.target.value)} />;
}

function Lista({ prismas }: { prismas: Prisma[] }) {
  return <ul>{prismas.map((p) => <li key={p.id}>{p.nombre}</li>)}</ul>;
}

export default function Tienda() {
  const visibles = prismas;
  return (
    <main>
      <Buscador />
      <Lista prismas={visibles} />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Dorado
```

#### Solución
```tsx
import { useState } from 'react';

type Prisma = { id: number; nombre: string };

const prismas: Prisma[] = [
  { id: 1, nombre: 'Cian' },
  { id: 2, nombre: 'Violeta' },
  { id: 3, nombre: 'Dorado' },
];

function Buscador({ texto, onCambiar }: { texto: string; onCambiar: (t: string) => void }) {
  return <input id="buscar" value={texto} onChange={(e) => onCambiar(e.target.value)} />;
}

function Lista({ prismas }: { prismas: Prisma[] }) {
  return <ul>{prismas.map((p) => <li key={p.id}>{p.nombre}</li>)}</ul>;
}

export default function Tienda() {
  const [texto, setTexto] = useState('');
  const visibles = prismas.filter((p) => p.nombre.includes(texto));
  return (
    <main>
      <Buscador texto={texto} onCambiar={setTexto} />
      <Lista prismas={visibles} />
    </main>
  );
}
```

#### Al superarla
Escribís *Dor* y los otros prismas se apagan, suavemente. Solo queda el dorado, brillando. Lumen aplaude con las manos llenas de anillos. —¡Ahora busca!

#### Imagen
- El cartel del puesto con un buscador que dice *Dor* y un solo prisma dorado encendido; los demás apagados.
- Un tentáculo de neón violeta de Jexa baja desde arriba, uniendo el buscador y la lista con un hilo de luz.
- La señora Lumen (anteojos de prisma, chal violeta) aplaude; Vex (androide de vitral con torso y brazos) y Gheco miran.

### Micro-misión R03-N05-P4 · Solo los que hay

```meta
lugar: El puesto de la señora Lumen
personajes: Vex, Gheco, la señora Lumen
carta: Dos filtros | cada estado que cambia, en la madre · se combinan al calcular · checked y onChange con e.target.checked
recompensa: xp 15, monedas 3
```

#### Escena
Lumen quiere una cajita para marcar **«Solo con stock»**: que se escondan los prismas agotados. Y que funcione junto con el buscador.

#### Gheco sugiere
`soloStock` es otro estado (cambia y no se calcula), y lo usan la casilla y la lista: también vive en la madre. Los dos filtros se **combinan** al calcular:

```tsx
const visibles = prismas
  .filter((p) => p.nombre.includes(texto))
  .filter((p) => !soloStock || p.stock > 0);
```

`||` se lee «o»: `!soloStock || p.stock > 0` deja pasar todo si **no** está marcado «solo stock», o los que tienen stock. Una casilla controlada usa `checked` y `e.target.checked` (R02-N09).

#### Desafío
Agregale a la tienda el filtro de stock.

#### Pasos
1. En `Tienda`, agregá `const [soloStock, setSoloStock] = useState(false);`.
2. Pasale a `Filtros` las props `soloStock={soloStock}` y `onSoloStock={setSoloStock}`.
3. En `visibles`, agregá `.filter((p) => !soloStock || p.stock > 0)` después del primer `filter`.
4. Tocá **Ejecutar**. Marcando la casilla y buscando *o*, tienen que quedar *Dorado* y *Rosa*.

#### Eventos
```
marcar #stock
escribir #buscar o
```

#### Estado
```
li
```

#### Código inicial
```tsx
import { useState } from 'react';

type Prisma = { id: number; nombre: string; stock: number };

const prismas: Prisma[] = [
  { id: 1, nombre: 'Cian', stock: 5 },
  { id: 2, nombre: 'Violeta', stock: 0 },
  { id: 3, nombre: 'Dorado', stock: 2 },
  { id: 4, nombre: 'Rosa', stock: 1 },
];

type FiltrosProps = {
  texto: string;
  onTexto: (t: string) => void;
  soloStock: boolean;
  onSoloStock: (v: boolean) => void;
};

function Filtros({ texto, onTexto, soloStock, onSoloStock }: FiltrosProps) {
  return (
    <div>
      <input id="buscar" value={texto} onChange={(e) => onTexto(e.target.value)} />
      <label>
        <input id="stock" type="checkbox" checked={soloStock} onChange={(e) => onSoloStock(e.target.checked)} />
        Solo con stock
      </label>
    </div>
  );
}

export default function Tienda() {
  const [texto, setTexto] = useState('');
  const visibles = prismas.filter((p) => p.nombre.includes(texto));

  return (
    <main>
      <Filtros texto={texto} onTexto={setTexto} />
      <ul>{visibles.map((p) => <li key={p.id}>{p.nombre}</li>)}</ul>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Dorado
li: Rosa
```

#### Solución
```tsx
import { useState } from 'react';

type Prisma = { id: number; nombre: string; stock: number };

const prismas: Prisma[] = [
  { id: 1, nombre: 'Cian', stock: 5 },
  { id: 2, nombre: 'Violeta', stock: 0 },
  { id: 3, nombre: 'Dorado', stock: 2 },
  { id: 4, nombre: 'Rosa', stock: 1 },
];

type FiltrosProps = {
  texto: string;
  onTexto: (t: string) => void;
  soloStock: boolean;
  onSoloStock: (v: boolean) => void;
};

function Filtros({ texto, onTexto, soloStock, onSoloStock }: FiltrosProps) {
  return (
    <div>
      <input id="buscar" value={texto} onChange={(e) => onTexto(e.target.value)} />
      <label>
        <input id="stock" type="checkbox" checked={soloStock} onChange={(e) => onSoloStock(e.target.checked)} />
        Solo con stock
      </label>
    </div>
  );
}

export default function Tienda() {
  const [texto, setTexto] = useState('');
  const [soloStock, setSoloStock] = useState(false);
  const visibles = prismas
    .filter((p) => p.nombre.includes(texto))
    .filter((p) => !soloStock || p.stock > 0);

  return (
    <main>
      <Filtros texto={texto} onTexto={setTexto} soloStock={soloStock} onSoloStock={setSoloStock} />
      <ul>{visibles.map((p) => <li key={p.id}>{p.nombre}</li>)}</ul>
    </main>
  );
}
```

#### Al superarla
El violeta, agotado, se esconde; el cian, que no tiene *o*, también. Quedan el dorado y el rosa, uno al lado del otro. —El rosa me queda uno solo —dice Lumen—. Lo guardo para vos.

#### Imagen
- El cartel del puesto con una casilla marcada *Solo con stock* y dos prismas encendidos: uno dorado y uno rosa.
- La señora Lumen (anteojos de prisma, chal violeta, delantal con prismas) separa el prisma rosa.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) marca la casilla; Gheco sobre el cartel.

### Micro-misión R03-N05-P5 · Del más barato al más caro

```meta
lugar: El puesto de la señora Lumen
personajes: Vex, Gheco, la señora Lumen, Lía
carta: Ordenar sin tocar | lista.toSorted((a, b) => a.precio - b.precio) · una copia ordenada · el orden elegido es estado, la lista ordenada se calcula
recompensa: xp 15, monedas 4
```

#### Escena
Lía llega con tres prismas de ahorro y quiere ver primero los **más baratos**. Lumen agrega un selector: *Como vienen* o *Por precio*. Los prismas vienen de un archivo, `datos.ts`.

#### Gheco sugiere
El **orden elegido** es estado (cambia y no se calcula). La **lista ordenada** se calcula, sin tocar la original:

```tsx
const ordenados = orden === 'precio'
  ? visibles.toSorted((a, b) => a.precio - b.precio)
  : visibles;
```

`toSorted` devuelve una **copia** ordenada (`sort` cambiaría la lista original: el truco del Ladrón de Vidrios). Restar los precios ordena de menor a mayor. (Está en la Feria, R03.)

#### Desafío
Agregale a la tienda el orden por precio.

#### Pasos
1. En `Tienda`, agregá `const [orden, setOrden] = useState('como-vienen');`.
2. En el `<select>`, poné `value={orden}` y `onChange={(e) => setOrden(e.target.value)}`.
3. Debajo de `visibles`, calculá `ordenados` como arriba.
4. En el `map`, cambiá `visibles` por `ordenados`.
5. Tocá **Ejecutar**. Por precio: *Cian*, *Violeta*, *Rosa*, *Dorado*.

#### Archivos
datos.ts
```typescript
export type Prisma = { id: number; nombre: string; precio: number };

export const prismas: Prisma[] = [
  { id: 1, nombre: 'Dorado', precio: 9 },
  { id: 2, nombre: 'Cian', precio: 3 },
  { id: 3, nombre: 'Rosa', precio: 5 },
  { id: 4, nombre: 'Violeta', precio: 4 },
];
```

#### Eventos
```
elegir #orden precio
```

#### Estado
```
li
```

#### Código inicial
```tsx
import { useState } from 'react';
import { prismas } from './datos';

export default function Tienda() {
  const visibles = prismas;

  return (
    <main>
      <select id="orden">
        <option value="como-vienen">Como vienen</option>
        <option value="precio">Por precio</option>
      </select>
      <ul>{visibles.map((p) => <li key={p.id}>{p.nombre}: {p.precio}</li>)}</ul>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Cian: 3
li: Violeta: 4
li: Rosa: 5
li: Dorado: 9
```

#### Solución
```tsx
import { useState } from 'react';
import { prismas } from './datos';

export default function Tienda() {
  const [orden, setOrden] = useState('como-vienen');
  const visibles = prismas;
  const ordenados = orden === 'precio'
    ? visibles.toSorted((a, b) => a.precio - b.precio)
    : visibles;

  return (
    <main>
      <select id="orden" value={orden} onChange={(e) => setOrden(e.target.value)}>
        <option value="como-vienen">Como vienen</option>
        <option value="precio">Por precio</option>
      </select>
      <ul>{ordenados.map((p) => <li key={p.id}>{p.nombre}: {p.precio}</li>)}</ul>
    </main>
  );
}
```

#### Al superarla
Los prismas se acomodan solos, del más barato al más caro. Lía cuenta sus monedas: le alcanza para el cian. Y la lista original, en `datos.ts`, sigue en su orden, intacta.

#### Imagen
- El cartel del puesto con cuatro prismas ordenados de menor a mayor precio, como una escalera de luz.
- Lía (12 años, campera cerrada violeta, trenza) cuenta tres monedas en la mano.
- La señora Lumen (anteojos de prisma, chal violeta) le muestra el prisma cian; Vex (androide de vitral con torso y brazos) y Gheco al lado.

### Micro-misión R03-N05-P6 · La tienda entera

```meta
lugar: El puesto de la señora Lumen
personajes: Vex, Gheco, la señora Lumen, Vatio
carta: Pensar en React | piezas · estado mínimo (texto, carrito) · vive en la madre · lo demás se calcula (visibles, total) · las hijas avisan
recompensa: xp 20, oro 15
```

#### Escena
Lo último: el **carrito**. Cada fila tiene un botón **Llevar**, y abajo tiene que verse el **total**. Vex junta todo lo que aprendió: piezas chicas, estado mínimo en la madre, y lo demás calculado.

#### Gheco sugiere
Pensalo en pasos:
- **Estado mínimo:** `texto` (lo que se busca) y `carrito` (los prismas elegidos). Nada más.
- **Se calcula:** `visibles` (con el filtro) y `total` (sumando los precios del carrito).
- **Avisos:** `Fila` recibe `onLlevar` y lo llama con su prisma.

Para sumar, `reduce` (en la Feria, R03):
```tsx
const total = carrito.reduce((suma, p) => suma + p.precio, 0);
```

#### Desafío
Agregale el carrito a la tienda.

#### Pasos
1. En `Fila`, agregá la prop `onLlevar: (p: Prisma) => void` al tipo y a la desestructuración, y un botón: `<button onClick={() => onLlevar(prisma)}>Llevar</button>`.
2. En `Tienda`, agregá `const [carrito, setCarrito] = useState<Prisma[]>([]);`.
3. Calculá `const total = carrito.reduce((suma, p) => suma + p.precio, 0);`.
4. En el `map`, pasale a cada `Fila` la prop `onLlevar={(p) => setCarrito([...carrito, p])}`.
5. En el `<p className="total">`, mostrá `Total: {total} prismas`.
6. Tocá **Ejecutar**. Llevando el cian y el dorado: `Total: 12 prismas`.

#### Eventos
```
click li:nth-child(1) button
escribir #buscar Dor
click li:nth-child(1) button
```

#### Estado
```
.total
```

#### Código inicial
```tsx
import { useState } from 'react';

type Prisma = { id: number; nombre: string; precio: number };

const prismas: Prisma[] = [
  { id: 1, nombre: 'Cian', precio: 3 },
  { id: 2, nombre: 'Violeta', precio: 4 },
  { id: 3, nombre: 'Dorado', precio: 9 },
];

function Fila({ prisma }: { prisma: Prisma }) {
  return <li>{prisma.nombre}: {prisma.precio} </li>;
}

export default function Tienda() {
  const [texto, setTexto] = useState('');
  const visibles = prismas.filter((p) => p.nombre.includes(texto));

  return (
    <main>
      <input id="buscar" value={texto} onChange={(e) => setTexto(e.target.value)} />
      <ul>{visibles.map((p) => <Fila key={p.id} prisma={p} />)}</ul>
      <p className="total"></p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.total: Total: 12 prismas
```

#### Solución
```tsx
import { useState } from 'react';

type Prisma = { id: number; nombre: string; precio: number };

const prismas: Prisma[] = [
  { id: 1, nombre: 'Cian', precio: 3 },
  { id: 2, nombre: 'Violeta', precio: 4 },
  { id: 3, nombre: 'Dorado', precio: 9 },
];

function Fila({ prisma, onLlevar }: { prisma: Prisma; onLlevar: (p: Prisma) => void }) {
  return <li>{prisma.nombre}: {prisma.precio} <button onClick={() => onLlevar(prisma)}>Llevar</button></li>;
}

export default function Tienda() {
  const [texto, setTexto] = useState('');
  const [carrito, setCarrito] = useState<Prisma[]>([]);
  const visibles = prismas.filter((p) => p.nombre.includes(texto));
  const total = carrito.reduce((suma, p) => suma + p.precio, 0);

  return (
    <main>
      <input id="buscar" value={texto} onChange={(e) => setTexto(e.target.value)} />
      <ul>{visibles.map((p) => <Fila key={p.id} prisma={p} onLlevar={(p) => setCarrito([...carrito, p])} />)}</ul>
      <p className="total">Total: {total} prismas</p>
    </main>
  );
}
```

#### Al superarla
El cartel de Lumen funciona entero: buscás, llevás, y el total se suma solo. Lumen le sirve a Vex un té de luz en una taza de vidrio, aunque Vex no sabe muy bien si puede tomarlo. Vatio, por las dudas, lo lame.

#### Imagen
- El puesto de Lumen con el cartel nuevo funcionando: buscador, filas con botones *Llevar* y un total de *12* brillando abajo.
- La señora Lumen (anteojos de prisma, chal violeta, delantal lleno de prismas) sirve un té de luz en una taza de vidrio.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) sostiene la taza, dudando; Vatio (lince de cristal cachorro) la lame; Gheco se ríe.

## R03-N06 · useReducer: la Central del tranvía

```meta
tipo: tema
padre: R03-N05
precio: 10
criatura: ogre
temas: react.reducer
usa: react.estado, react.eventos, cal.tipos
```

### Crónica

El tranvía de luz tiene una **Central**: una sala redonda llena de palancas donde trabaja una sola persona, Flux, que esta semana reemplaza al operador. Cada palanca cambia algo: sube pasajeros, los baja, agrega una parada, cierra las puertas. El problema es que cada palanca está conectada a su manera, con cables que se cruzan, y Flux ya no sabe qué cambia qué.

Ohm lo mira con paciencia. —En la Central vieja había un **libro de órdenes**. Las palancas no tocaban nada: solo **pedían** una orden por escrito. Y un solo encargado, el **reductor**, leía cada orden y decidía cómo quedaba el tranvía.

### Objetivos

- Juntar todos los cambios de un estado en **una función**: el **reductor** (*reducer*).
- Pedir cambios con **acciones** (`dispatch({ tipo: 'subir' })`) en vez de llamar a muchos `set…`.
- Tipar las acciones con una **unión** de objetos, para que TypeScript avise si una orden está mal escrita.
- Reconocer al **ogro** del reductor que cambia el estado en vez de devolver uno nuevo.

### Antes de empezar

- R03-N05: el estado mínimo.
- R01-N02: las uniones de textos (`'subir' | 'bajar'`). Las uniones de objetos y `switch` están en el Mirador (TypeScript), R02, y en la Feria (JavaScript), R01.

### Explicación

#### Muchos `set…` desparramados
```tsx
const [pasajeros, setPasajeros] = useState(0);
const [puertas, setPuertas] = useState('abiertas');
// cada botón cambia una cosa a su manera, y las reglas («no subir con las puertas cerradas») quedan repartidas
```

#### Un reductor: todas las reglas en un lugar
```tsx
type Estado = { pasajeros: number; puertas: 'abiertas' | 'cerradas' };

type Accion =
  | { tipo: 'subir'; cantidad: number }
  | { tipo: 'bajar' }
  | { tipo: 'cerrar' };

function reductor(estado: Estado, accion: Accion): Estado {
  switch (accion.tipo) {
    case 'subir':
      if (estado.puertas === 'cerradas') return estado;      // la regla, en un solo lugar
      return { ...estado, pasajeros: estado.pasajeros + accion.cantidad };
    case 'bajar':
      return { ...estado, pasajeros: Math.max(0, estado.pasajeros - 1) };
    case 'cerrar':
      return { ...estado, puertas: 'cerradas' };
  }
}
```
- El reductor recibe el **estado actual** y una **acción**, y **devuelve el estado nuevo**.
- No cambia nada: devuelve una **copia** (`{ ...estado, … }`), como siempre con el estado.
- Es una función **pura**: con lo mismo, devuelve siempre lo mismo. No llama a `fetch`, no prende relojes.

#### Usarlo en la pieza
```tsx
const [estado, dispatch] = useReducer(reductor, { pasajeros: 0, puertas: 'abiertas' });

<button onClick={() => dispatch({ tipo: 'subir', cantidad: 2 })}>Suben dos</button>
<p>{estado.pasajeros} pasajeros</p>
```
- `useReducer(reductor, inicial)` devuelve el estado y `dispatch`, que **despacha** una acción.
- React llama al reductor con la acción, guarda lo que devuelve y vuelve a dibujar.

#### Las acciones con tipos
Con `type Accion = | { tipo: 'subir'; cantidad: number } | …`, TypeScript sabe que `'subir'` lleva `cantidad` y `'bajar'` no. Si escribís `dispatch({ tipo: 'sbir' })`, avisa antes de ejecutar.

#### ¿`useState` o `useReducer`?
| | `useState` | `useReducer` |
|---|---|---|
| Para… | un dato simple, pocos cambios | varios datos que cambian juntos, muchas reglas |
| Las reglas están… | en cada evento | en el reductor, todas juntas |
| Se prueba… | con la pieza | el reductor solo, como una función común |

### Código de ejemplo

```tsx
import { useReducer } from 'react';

type Estado = { pasajeros: number; puertas: 'abiertas' | 'cerradas' };
type Accion = { tipo: 'subir'; cantidad: number } | { tipo: 'bajar' } | { tipo: 'cerrar' } | { tipo: 'abrir' };

function reductor(estado: Estado, accion: Accion): Estado {
  switch (accion.tipo) {
    case 'subir':
      if (estado.puertas === 'cerradas') return estado;
      return { ...estado, pasajeros: estado.pasajeros + accion.cantidad };
    case 'bajar':
      return { ...estado, pasajeros: Math.max(0, estado.pasajeros - 1) };
    case 'cerrar':
      return { ...estado, puertas: 'cerradas' };
    case 'abrir':
      return { ...estado, puertas: 'abiertas' };
  }
}

export default function Central() {
  const [estado, dispatch] = useReducer(reductor, { pasajeros: 0, puertas: 'abiertas' });
  return (
    <main>
      <p>{estado.pasajeros} pasajeros, puertas {estado.puertas}</p>
      <button onClick={() => dispatch({ tipo: 'subir', cantidad: 2 })}>Suben dos</button>
      <button onClick={() => dispatch({ tipo: 'bajar' })}>Baja uno</button>
      <button onClick={() => dispatch({ tipo: estado.puertas === 'abiertas' ? 'cerrar' : 'abrir' })}>Puertas</button>
    </main>
  );
}
```

Probá cerrar las puertas y subir pasajeros: no sube nadie, porque la regla está en el reductor.

### ¿Para qué sirve?

Carritos, formularios de varios pasos, juegos (el estado del tablero y cada jugada), editores con «deshacer». Cuando un estado tiene muchas reglas, juntarlas en un reductor hace que se lean en un solo lugar y se prueben sin pantalla. Es la misma idea que vas a ver en el Núcleo (Zustand) y la que usa Redux.

### Errores habituales

**Ogro: cambiar el estado adentro del reductor.** `estado.pasajeros++; return estado;` devuelve **el mismo** objeto: React no ve el cambio. Devolvé una copia.

**Olvidar el `return`.** Un `case` sin `return` devuelve `undefined`, y el estado se pierde. Con el tipo de retorno (`: Estado`), TypeScript lo avisa.

**Hacer cosas en el reductor.** Un `fetch` o un `setTimeout` adentro del reductor no va: el reductor solo calcula. Lo de afuera, en eventos o efectos.

### Referencias

- [Extraer la lógica de estado en un reductor](https://es.react.dev/learn/extracting-state-logic-into-a-reducer) (en castellano).
- [useReducer](https://es.react.dev/reference/react/useReducer) (en castellano).

### Micro-misión R03-N06-P1 · El libro de órdenes

```meta
lugar: La Central del tranvía
personajes: Vex, Gheco, Flux, Ohm
carta: Reductor | function reductor(estado, accion) { switch (accion.tipo) … } · devuelve el estado nuevo · nunca lo cambia
recompensa: xp 10, oro 10
```

#### Escena
Ohm encuentra el viejo **libro de órdenes** en un cajón de la Central. Tiene escrita la orden **bajar**, pero la página de **subir** está en blanco.

#### Gheco sugiere
Con `useReducer` («usar reductor»), los cambios del estado se escriben todos en una función, el **reductor**. Las piezas no cambian el estado: mandan una **acción** (un objeto que dice qué pasó, como `{ tipo: 'subir' }`) con `dispatch` («despachar»).

- `switch (accion.tipo)` mira el tipo de la acción, y cada `case` («caso») es lo que se hace para uno.
- El reductor lee la acción y **devuelve** el estado nuevo. Para `'subir'`, una copia con un pasajero más:

```tsx
case 'subir':
  return { ...estado, pasajeros: estado.pasajeros + 1 };
```

`{ ...estado, … }` copia todo y cambia solo lo que decís.

#### Desafío
Escribí el `case 'subir'` del reductor.

#### Pasos
1. Buscá `// falta subir` en el reductor.
2. Cambialo por el `case 'subir':` y su `return`, como arriba.
3. Tocá **Ejecutar**. Suben tres y baja uno: tienen que quedar `2`.

#### Eventos
```
click button "Sube uno"
click button "Sube uno"
click button "Sube uno"
click button "Baja uno"
```

#### Estado
```
p
```

#### Código inicial
```tsx
import { useReducer } from 'react';

type Estado = { pasajeros: number };
type Accion = { tipo: 'subir' } | { tipo: 'bajar' };

function reductor(estado: Estado, accion: Accion): Estado {
  switch (accion.tipo) {
    // falta subir
    case 'bajar':
      return { ...estado, pasajeros: estado.pasajeros - 1 };
  }
  return estado;
}

export default function Central() {
  const [estado, dispatch] = useReducer(reductor, { pasajeros: 0 });
  return (
    <main>
      <p>{estado.pasajeros} pasajeros</p>
      <button onClick={() => dispatch({ tipo: 'subir' })}>Sube uno</button>
      <button onClick={() => dispatch({ tipo: 'bajar' })}>Baja uno</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: 2 pasajeros
```

#### Solución
```tsx
import { useReducer } from 'react';

type Estado = { pasajeros: number };
type Accion = { tipo: 'subir' } | { tipo: 'bajar' };

function reductor(estado: Estado, accion: Accion): Estado {
  switch (accion.tipo) {
    case 'subir':
      return { ...estado, pasajeros: estado.pasajeros + 1 };
    case 'bajar':
      return { ...estado, pasajeros: estado.pasajeros - 1 };
  }
  return estado;
}

export default function Central() {
  const [estado, dispatch] = useReducer(reductor, { pasajeros: 0 });
  return (
    <main>
      <p>{estado.pasajeros} pasajeros</p>
      <button onClick={() => dispatch({ tipo: 'subir' })}>Sube uno</button>
      <button onClick={() => dispatch({ tipo: 'bajar' })}>Baja uno</button>
    </main>
  );
}
```

#### Al superarla
La página en blanco del libro se llena de letras de luz: *subir*. La palanca de subir, que estaba floja, hace *clic* y queda firme. Flux respira aliviado.

#### Imagen
- Una sala redonda llena de palancas de luz, con un libro abierto sobre un atril cuyas páginas brillan.
- Flux (muchacho flaco, mono oscuro cerrado con ribetes de neón naranja, visor en la frente) con la mano en una palanca.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) lee el libro; Ohm (robot de latón, un ojo ámbar) y Gheco al lado.

### Micro-misión R03-N06-P2 · Las palancas piden

```meta
lugar: La Central del tranvía
personajes: Vex, Gheco, Flux
carta: dispatch | const [estado, dispatch] = useReducer(reductor, inicial) · onClick={() => dispatch({ tipo: 'cerrar' })} · la palanca pide, el reductor decide
recompensa: xp 10, oro 10
```

#### Escena
El reductor ya sabe abrir y cerrar las puertas, pero las palancas no están conectadas: no **piden** nada.

#### Gheco sugiere
Con `useReducer`, los botones no cambian el estado: **despachan** una acción. El reductor decide qué pasa.

```tsx
const [estado, dispatch] = useReducer(reductor, { puertas: 'abiertas' });

<button onClick={() => dispatch({ tipo: 'cerrar' })}>Cerrar</button>
```

#### Desafío
Conectá las dos palancas con `dispatch`.

#### Pasos
1. En el botón **Cerrar**, cambiá el `___` por `() => dispatch({ tipo: 'cerrar' })`.
2. En el botón **Abrir**, por `() => dispatch({ tipo: 'abrir' })`.
3. Tocá **Ejecutar**. Abre, cierra, abre y cierra: tienen que quedar `cerradas`.

#### Eventos
```
click button "Abrir"
click button "Cerrar"
click button "Abrir"
click button "Cerrar"
```

#### Estado
```
p
```

#### Código inicial
```tsx
import { useReducer } from 'react';

type Estado = { puertas: 'abiertas' | 'cerradas' };
type Accion = { tipo: 'abrir' } | { tipo: 'cerrar' };

function reductor(estado: Estado, accion: Accion): Estado {
  switch (accion.tipo) {
    case 'abrir':
      return { ...estado, puertas: 'abiertas' };
    case 'cerrar':
      return { ...estado, puertas: 'cerradas' };
  }
}

export default function Central() {
  const [estado, dispatch] = useReducer(reductor, { puertas: 'abiertas' });
  return (
    <main>
      <p>Puertas {estado.puertas}</p>
      <button onClick={___}>Abrir</button>
      <button onClick={___}>Cerrar</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Puertas cerradas
```

#### Solución
```tsx
import { useReducer } from 'react';

type Estado = { puertas: 'abiertas' | 'cerradas' };
type Accion = { tipo: 'abrir' } | { tipo: 'cerrar' };

function reductor(estado: Estado, accion: Accion): Estado {
  switch (accion.tipo) {
    case 'abrir':
      return { ...estado, puertas: 'abiertas' };
    case 'cerrar':
      return { ...estado, puertas: 'cerradas' };
  }
}

export default function Central() {
  const [estado, dispatch] = useReducer(reductor, { puertas: 'abiertas' });
  return (
    <main>
      <p>Puertas {estado.puertas}</p>
      <button onClick={() => dispatch({ tipo: 'abrir' })}>Abrir</button>
      <button onClick={() => dispatch({ tipo: 'cerrar' })}>Cerrar</button>
    </main>
  );
}
```

#### Al superarla
Las puertas del tranvía se abren y se cierran con un siseo de luz, obedientes. Flux mueve las palancas una y otra vez. —¡Ahora piden por favor!

#### Imagen
- Por una ventana de la Central se ve el tranvía de luz con las puertas cerrándose; en la sala, dos palancas brillan conectadas a un libro.
- Flux (muchacho flaco, mono oscuro cerrado con ribetes de neón naranja) mueve las palancas, contento.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) y Gheco miran por la ventana.

### Micro-misión R03-N06-P3 · Suben de a muchos

```meta
lugar: La parada de la Plaza
personajes: Vex, Gheco, Flux, Lía, Tomi, Bru
carta: Acción con datos | { tipo: 'subir'; cantidad: number } · dispatch({ tipo: 'subir', cantidad: 3 }) · el reductor usa accion.cantidad
recompensa: xp 15, monedas 3
```

#### Escena
En la parada de la Plaza esperan Lía, Tomi y Bru, y atrás, un grupo de la escuela. No van a subir de a uno: la palanca tiene que decir **cuántos** suben.

#### Gheco sugiere
Una acción puede llevar **datos**. Se agregan al tipo:

```tsx
type Accion = { tipo: 'subir'; cantidad: number } | { tipo: 'bajar' };
```

Y el reductor los usa: `estado.pasajeros + accion.cantidad`. Al despachar: `dispatch({ tipo: 'subir', cantidad: 3 })`.

#### Desafío
Hacé que `'subir'` lleve una `cantidad`.

#### Pasos
1. En `type Accion`, cambiá `{ tipo: 'subir' }` por `{ tipo: 'subir'; cantidad: number }`.
2. En el reductor, cambiá `estado.pasajeros + 1` por `estado.pasajeros + accion.cantidad`.
3. En el botón **Suben 3**, despachá `{ tipo: 'subir', cantidad: 3 }`, y en **Suben 10**, `{ tipo: 'subir', cantidad: 10 }`.
4. Tocá **Ejecutar**. Tienen que quedar `13` pasajeros.

#### Eventos
```
click button "Suben 3"
click button "Suben 10"
```

#### Estado
```
p
```

#### Código inicial
```tsx
import { useReducer } from 'react';

type Estado = { pasajeros: number };
type Accion = { tipo: 'subir' } | { tipo: 'bajar' };

function reductor(estado: Estado, accion: Accion): Estado {
  switch (accion.tipo) {
    case 'subir':
      return { ...estado, pasajeros: estado.pasajeros + 1 };
    case 'bajar':
      return { ...estado, pasajeros: estado.pasajeros - 1 };
  }
}

export default function Central() {
  const [estado, dispatch] = useReducer(reductor, { pasajeros: 0 });
  return (
    <main>
      <p>{estado.pasajeros} pasajeros</p>
      <button onClick={() => dispatch({ tipo: 'subir' })}>Suben 3</button>
      <button onClick={() => dispatch({ tipo: 'subir' })}>Suben 10</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: 13 pasajeros
```

#### Solución
```tsx
import { useReducer } from 'react';

type Estado = { pasajeros: number };
type Accion = { tipo: 'subir'; cantidad: number } | { tipo: 'bajar' };

function reductor(estado: Estado, accion: Accion): Estado {
  switch (accion.tipo) {
    case 'subir':
      return { ...estado, pasajeros: estado.pasajeros + accion.cantidad };
    case 'bajar':
      return { ...estado, pasajeros: estado.pasajeros - 1 };
  }
}

export default function Central() {
  const [estado, dispatch] = useReducer(reductor, { pasajeros: 0 });
  return (
    <main>
      <p>{estado.pasajeros} pasajeros</p>
      <button onClick={() => dispatch({ tipo: 'subir', cantidad: 3 })}>Suben 3</button>
      <button onClick={() => dispatch({ tipo: 'subir', cantidad: 10 })}>Suben 10</button>
    </main>
  );
}
```

#### Al superarla
Suben los tres chicos y después la escuela entera, con la maestra contando cabezas. El tablero de la Central marca *13*. Bru se pega a la ventanilla.

#### Imagen
- Un tranvía de luz lleno de chicos con uniforme cerrado; en la ventanilla, Bru (8 años, campera amarilla) con la nariz pegada al vidrio.
- Lía (campera violeta, trenza) y Tomi (buzo celeste con capucha) saludan desde la puerta.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) en la Central, con la palanca *10*; Flux y Gheco al lado.

### Micro-misión R03-N06-P4 · El ogro del libro tachado

```meta
lugar: La Central del tranvía
personajes: Vex, Gheco, Ohm
criatura: ogre
carta: El reductor no cambia nada | estado.x++ y return estado = el mismo objeto · React no ve el cambio · return { ...estado, x: estado.x + 1 }
recompensa: xp 15, monedas 3
```

#### Escena
Un **ogro** se metió en la Central y tachó una orden del libro: en vez de escribir una página nueva, **borronea la vieja**. La palanca de agregar paradas se mueve, pero el cartel de paradas no cambia.

#### Gheco sugiere
El reductor **devuelve un estado nuevo**; nunca cambia el que recibe. Si cambia el viejo y lo devuelve, React ve **el mismo** objeto y no vuelve a dibujar:

```tsx
estado.paradas.push(accion.nombre);   // ✗ el mismo arreglo, borroneado
return estado;

return { ...estado, paradas: [...estado.paradas, accion.nombre] };   // ✓ todo nuevo
```

Un **arreglo** es otra forma de decir lista. `[...estado.paradas, accion.nombre]` copia la lista y agrega uno al final.

#### Desafío
Hacé que el `case 'agregar'` devuelva un estado nuevo.

#### Pasos
1. Tocá **Ejecutar**: la parada nueva no aparece.
2. Borrá las dos líneas `estado.paradas.push(accion.nombre);` y `return estado;` del `case 'agregar'`.
3. En su lugar: `return { ...estado, paradas: [...estado.paradas, accion.nombre] };`.
4. Tocá **Ejecutar**. Tienen que verse *Talleres* y *Aduana*.

#### Eventos
```
click button
```

#### Estado
```
li
```

#### Código inicial
```tsx
import { useReducer } from 'react';

type Estado = { paradas: string[] };
type Accion = { tipo: 'agregar'; nombre: string };

function reductor(estado: Estado, accion: Accion): Estado {
  switch (accion.tipo) {
    case 'agregar':
      estado.paradas.push(accion.nombre);
      return estado;
  }
}

export default function Central() {
  const [estado, dispatch] = useReducer(reductor, { paradas: ['Talleres'] });
  return (
    <main>
      <button onClick={() => dispatch({ tipo: 'agregar', nombre: 'Aduana' })}>Agregar Aduana</button>
      <ul>{estado.paradas.map((p) => <li key={p}>{p}</li>)}</ul>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Talleres
li: Aduana
```

#### Solución
```tsx
import { useReducer } from 'react';

type Estado = { paradas: string[] };
type Accion = { tipo: 'agregar'; nombre: string };

function reductor(estado: Estado, accion: Accion): Estado {
  switch (accion.tipo) {
    case 'agregar':
      return { ...estado, paradas: [...estado.paradas, accion.nombre] };
  }
}

export default function Central() {
  const [estado, dispatch] = useReducer(reductor, { paradas: ['Talleres'] });
  return (
    <main>
      <button onClick={() => dispatch({ tipo: 'agregar', nombre: 'Aduana' })}>Agregar Aduana</button>
      <ul>{estado.paradas.map((p) => <li key={p}>{p}</li>)}</ul>
    </main>
  );
}
```

#### Al superarla
El libro estrena una página limpia, y en el cartel aparece *Aduana* debajo de *Talleres*. El ogro mira su página borroneada, que ya no sirve para nada, y se la lleva hecha un bollo.

#### Imagen
- Un libro de órdenes con una página nueva y limpia que brilla, y un ogro de vidrio rajado que se va con una hoja hecha un bollo.
- En la pared, un cartel de paradas con *Talleres* y *Aduana* en neón.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) escribe con un lápiz de luz; Ohm y Gheco miran.

### Micro-misión R03-N06-P5 · La orden mal escrita

```meta
lugar: La Central del tranvía
personajes: Vex, Gheco, Flux
criatura: goblin
carta: Acciones con tipos | type Accion = { tipo: 'subir'; … } | … · dispatch({ tipo: 'sbir' }) no compila · TypeScript revisa cada orden
recompensa: xp 15, monedas 4
```

#### Escena
Flux, apurado como siempre, escribió dos órdenes con errores: una con una letra de menos y otra sin la cantidad. Un **goblin** se las va a hacer pasar como buenas… salvo que TypeScript las lea primero.

#### Gheco sugiere
Como `Accion` es una unión de objetos con su `tipo`, TypeScript revisa cada `dispatch`:
- `{ tipo: 'sbir' }`: `'sbir'` no es ninguno de los tipos.
- `{ tipo: 'subir' }`: a `'subir'` le falta `cantidad`.

Esta micro-misión **no ejecuta**: solo revisa los tipos. Tiene que quedar `Compila sin errores`.

#### Desafío
Arreglá las dos órdenes de Flux.

#### Pasos
1. Tocá **Ejecutar**: salen dos errores, con su línea.
2. En el primer botón, cambiá `'sbir'` por `'subir'`.
3. En el segundo, agregale `cantidad: 5` a la acción.
4. Tocá **Ejecutar**. Tiene que decir `Compila sin errores`.

#### Compilador
```
sí
```

#### Código inicial
```tsx
import { useReducer } from 'react';

type Estado = { pasajeros: number };
type Accion = { tipo: 'subir'; cantidad: number } | { tipo: 'bajar' };

function reductor(estado: Estado, accion: Accion): Estado {
  switch (accion.tipo) {
    case 'subir':
      return { pasajeros: estado.pasajeros + accion.cantidad };
    case 'bajar':
      return { pasajeros: estado.pasajeros - 1 };
  }
}

export default function Central() {
  const [estado, dispatch] = useReducer(reductor, { pasajeros: 0 });
  return (
    <main>
      <p>{estado.pasajeros}</p>
      <button onClick={() => dispatch({ tipo: 'sbir', cantidad: 2 })}>Suben 2</button>
      <button onClick={() => dispatch({ tipo: 'subir' })}>Suben 5</button>
    </main>
  );
}
```

#### Salida esperada
```
Compila sin errores
```

#### Solución
```tsx
import { useReducer } from 'react';

type Estado = { pasajeros: number };
type Accion = { tipo: 'subir'; cantidad: number } | { tipo: 'bajar' };

function reductor(estado: Estado, accion: Accion): Estado {
  switch (accion.tipo) {
    case 'subir':
      return { pasajeros: estado.pasajeros + accion.cantidad };
    case 'bajar':
      return { pasajeros: estado.pasajeros - 1 };
  }
}

export default function Central() {
  const [estado, dispatch] = useReducer(reductor, { pasajeros: 0 });
  return (
    <main>
      <p>{estado.pasajeros}</p>
      <button onClick={() => dispatch({ tipo: 'subir', cantidad: 2 })}>Suben 2</button>
      <button onClick={() => dispatch({ tipo: 'subir', cantidad: 5 })}>Suben 5</button>
    </main>
  );
}
```

#### Al superarla
Las dos órdenes, corregidas, entran al libro sin un solo error. El goblin, que tenía preparado un sello falso, lo guarda en el bolsillo y se va silbando bajito.

#### Imagen
- Dos tarjetas de órdenes sobre el libro: una con una letra agregada en luz y otra con un número *5* recién escrito.
- Un goblin de vidrio esconde un sello falso y se va silbando.
- Flux (muchacho flaco, mono oscuro cerrado con ribetes de neón naranja) avergonzado; Vex (androide de vitral con torso y brazos) y Gheco corrigen.

### Micro-misión R03-N06-P6 · La Central completa

```meta
lugar: La Central del tranvía
personajes: Vex, Gheco, Flux, Ohm
carta: Reglas en el reductor | if (estado.puertas === 'cerradas') return estado · cada regla en un case · la pieza solo despacha
recompensa: xp 20, oro 15
```

#### Escena
Para dejar la Central lista, Ohm pide una última **regla**: con las puertas cerradas, **no sube nadie**. Antes, esa regla estaba repartida en tres palancas distintas; ahora va en un solo lugar.

#### Gheco sugiere
Una regla del reductor: si la acción no se puede hacer, se devuelve **el mismo** estado (no cambia nada):

```tsx
case 'subir':
  if (estado.puertas === 'cerradas') return estado;
  return { ...estado, pasajeros: estado.pasajeros + accion.cantidad };
```

Y las acciones `'abrir'` y `'cerrar'` cambian `puertas`.

#### Desafío
Completá el reductor: `abrir`, `cerrar` y la regla de `subir`.

#### Pasos
1. En el `case 'subir'`, agregá primero la línea del `if`.
2. Agregá `case 'cerrar':` que devuelve `{ ...estado, puertas: 'cerradas' }`.
3. Agregá `case 'abrir':` que devuelve `{ ...estado, puertas: 'abiertas' }`.
4. Tocá **Ejecutar**. Suben 2, se cierran las puertas, intentan subir 2 más (no pueden), se abren y suben 2: tienen que quedar `4`.

#### Eventos
```
click button "Suben 2"
click button "Cerrar"
click button "Suben 2"
click button "Abrir"
click button "Suben 2"
```

#### Estado
```
p
```

#### Código inicial
```tsx
import { useReducer } from 'react';

type Estado = { pasajeros: number; puertas: 'abiertas' | 'cerradas' };
type Accion = { tipo: 'subir'; cantidad: number } | { tipo: 'abrir' } | { tipo: 'cerrar' };

function reductor(estado: Estado, accion: Accion): Estado {
  switch (accion.tipo) {
    case 'subir':
      return { ...estado, pasajeros: estado.pasajeros + accion.cantidad };
  }
  return estado;
}

export default function Central() {
  const [estado, dispatch] = useReducer(reductor, { pasajeros: 0, puertas: 'abiertas' });
  return (
    <main>
      <p>{estado.pasajeros} pasajeros, puertas {estado.puertas}</p>
      <button onClick={() => dispatch({ tipo: 'subir', cantidad: 2 })}>Suben 2</button>
      <button onClick={() => dispatch({ tipo: 'cerrar' })}>Cerrar</button>
      <button onClick={() => dispatch({ tipo: 'abrir' })}>Abrir</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: 4 pasajeros, puertas abiertas
```

#### Solución
```tsx
import { useReducer } from 'react';

type Estado = { pasajeros: number; puertas: 'abiertas' | 'cerradas' };
type Accion = { tipo: 'subir'; cantidad: number } | { tipo: 'abrir' } | { tipo: 'cerrar' };

function reductor(estado: Estado, accion: Accion): Estado {
  switch (accion.tipo) {
    case 'subir':
      if (estado.puertas === 'cerradas') return estado;
      return { ...estado, pasajeros: estado.pasajeros + accion.cantidad };
    case 'cerrar':
      return { ...estado, puertas: 'cerradas' };
    case 'abrir':
      return { ...estado, puertas: 'abiertas' };
  }
  return estado;
}

export default function Central() {
  const [estado, dispatch] = useReducer(reductor, { pasajeros: 0, puertas: 'abiertas' });
  return (
    <main>
      <p>{estado.pasajeros} pasajeros, puertas {estado.puertas}</p>
      <button onClick={() => dispatch({ tipo: 'subir', cantidad: 2 })}>Suben 2</button>
      <button onClick={() => dispatch({ tipo: 'cerrar' })}>Cerrar</button>
      <button onClick={() => dispatch({ tipo: 'abrir' })}>Abrir</button>
    </main>
  );
}
```

#### Al superarla
Con las puertas cerradas, el tranvía no deja subir a nadie, por más que tiren de la palanca. Al abrir, sube el que faltaba. Ohm le entrega a Flux el libro de órdenes, ya completo. —Ahora es tuyo. Cuidalo.

#### Imagen
- La Central del tranvía ordenada: palancas alineadas, cables prolijos y un libro de órdenes completo que brilla.
- Ohm (robot de latón, un ojo ámbar, ruedas) le entrega el libro a Flux (muchacho flaco, mono oscuro cerrado con ribetes de neón naranja), que lo recibe con las dos manos.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) sonríe desde su base flotante; Gheco sobre una palanca.

## R03-N07 · Context: los hilos de Jexa

```meta
tipo: tema
padre: R03-N06
precio: 10
criatura: orc
temas: react.context
usa: react.props, react.estado, react.hooks-propios, cal.tipos
```

### Crónica

Cae la noche sobre las Avenidas y los carteles tienen que pasar a **modo noche**: luz más suave, para no encandilar. El problema es que el interruptor está en la Central, y para llegar a cada cartel, la orden tiene que pasar de mano en mano: de la Central a la torre, de la torre a la avenida, de la avenida a la cuadra, de la cuadra al cartel. Cada uno la recibe solo para pasarla al siguiente.

—Así no —dice Jexa, y su voz retumba suave sobre la ciudad—. Para eso están mis **hilos**. Yo dejo la luz arriba, y el cartel que la necesita la **toma directo**, sin que nadie se la pase.

### Objetivos

- Reconocer el problema de pasar una prop por muchas capas que no la usan (*prop drilling*).
- Crear un **contexto** con `createContext`, **proveer** un valor y **leerlo** con `useContext` desde cualquier pieza de adentro.
- Poner un estado en el contexto para que todas las piezas se actualicen al cambiarlo.
- Pasar un objeto con un valor y una función, con su tipo, y un gancho propio (`useTema`) que avisa si falta el proveedor.

### Antes de empezar

- R03-N04: ganchos propios.
- R03-N05: levantar el estado.

### Explicación

#### El problema: la prop que pasa de mano en mano
```tsx
<Ciudad tema={tema} />                     // Ciudad no lo usa: lo pasa
  <Avenida tema={tema} />                  // Avenida tampoco: lo pasa
    <Cartel tema={tema} />                 // recién Cartel lo usa
```
Con dos capas está bien. Con diez, cada pieza del medio carga con una prop que no le importa.

#### Crear, proveer y leer
```tsx
import { createContext, useContext } from 'react';

const TemaContext = createContext<'dia' | 'noche'>('dia');   // 1. crear (con un valor por defecto)

export default function App() {
  return (
    <TemaContext value="noche">                             {/* 2. proveer */}
      <Ciudad />
    </TemaContext>
  );
}

function Cartel() {
  const tema = useContext(TemaContext);                     // 3. leer, desde cualquier profundidad
  return <p className={tema}>Prismalia</p>;
}
```
- `createContext(porDefecto)` crea el contexto. El valor por defecto se usa si no hay ningún proveedor arriba.
- `<TemaContext value={…}>` **provee** el valor a todo lo que está adentro, a cualquier profundidad. (En versiones viejas de React se escribía `<TemaContext.Provider value={…}>`; vas a verlo en muchos ejemplos, y anda igual.)
- `useContext(TemaContext)` **lee** el valor del proveedor más cercano hacia arriba.

#### Un contexto con estado
Si el valor del proveedor sale de un `useState`, al cambiarlo **todas** las piezas que leen el contexto se vuelven a dibujar.

#### Un objeto con su función, y un gancho que cuida
```tsx
type Tema = { tema: 'dia' | 'noche'; cambiar: () => void };
const TemaContext = createContext<Tema | null>(null);

function useTema() {
  const valor = useContext(TemaContext);
  if (valor === null) throw new Error('useTema va adentro de <ProveedorTema>');
  return valor;
}
```
Con `null` por defecto y el gancho `useTema`, si alguien usa el contexto **afuera** del proveedor, el error dice exactamente qué pasó (el **orco** del contexto vacío), en vez de fallar más adelante sin explicación.

#### ¿Cuándo usar un contexto?
Para datos que necesitan **muchas** piezas en **muchos** niveles: el tema (día o noche), el idioma, el usuario que inició sesión. Para dos o tres capas, las props alcanzan y se leen mejor. Y si el dato cambia muy seguido y lo usan muchas piezas, en el Núcleo (R04) vas a ver una herramienta mejor: Zustand.

### Código de ejemplo

```tsx
import { createContext, useContext, useState, type ReactNode } from 'react';

type Tema = { tema: 'dia' | 'noche'; cambiar: () => void };
const TemaContext = createContext<Tema | null>(null);

function ProveedorTema({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<'dia' | 'noche'>('dia');
  const cambiar = () => setTema((t) => (t === 'dia' ? 'noche' : 'dia'));
  return <TemaContext value={{ tema, cambiar }}>{children}</TemaContext>;
}

function useTema() {
  const valor = useContext(TemaContext);
  if (valor === null) throw new Error('useTema va adentro de <ProveedorTema>');
  return valor;
}

function Cartel() {
  const { tema } = useTema();
  return <p className={tema}>Cartel en modo {tema}</p>;
}

function Interruptor() {
  const { cambiar } = useTema();
  return <button onClick={cambiar}>Cambiar</button>;
}

export default function App() {
  return (
    <ProveedorTema>
      <Cartel />
      <Interruptor />
    </ProveedorTema>
  );
}
```

`type ReactNode` es el tipo de `children` (R02-N04). El `type` adelante dice que solo se importa un tipo.

### ¿Para qué sirve?

El modo oscuro de una app, el idioma, el usuario que inició sesión, el carrito que se ve en el encabezado y en la página de pagar. Todo lo que es «de toda la app» y lo leen piezas lejanas entre sí.

### Errores habituales

**Orco: leer el contexto afuera del proveedor.** Se usa el valor por defecto (o `null`) y algo falla más adelante. Un gancho como `useTema` lo avisa claro.

**Esqueleto: crear el contexto adentro de una pieza.** `createContext` va **afuera**, arriba del archivo: si no, cada dibujo crea un contexto nuevo.

**Usarlo para todo.** Un contexto para un dato que usan dos piezas vecinas complica más de lo que ayuda: ahí van props.

### Referencias

- [Pasar datos en profundidad con contexto](https://es.react.dev/learn/passing-data-deeply-with-context) (en castellano).
- [useContext](https://es.react.dev/reference/react/useContext) (en castellano).

### Micro-misión R03-N07-P1 · El cartel toma la luz

```meta
lugar: Una cuadra de las Avenidas
personajes: Vex, Gheco, Jexa
carta: useContext | const tema = useContext(TemaContext) · lee el valor de arriba · sin pasarlo de mano en mano
recompensa: xp 10, oro 10
```

#### Escena
El cartel de la esquina está tres capas adentro: la ciudad, la avenida, la cuadra. Jexa ya dejó la luz arriba (el proveedor), pero el cartel no sabe **tomarla**.

#### Gheco sugiere
Un **contexto** es un valor que se comparte con todas las piezas de adentro, sin pasarlo por props de mano en mano. Se crea con `createContext`, y el **proveedor** (`<TemaContext value={…}>`, ya escrito en `App`) lo ofrece desde arriba. `useContext(TemaContext)` lee el valor del proveedor que está más arriba, sin importar cuántas capas haya en el medio:

```tsx
const tema = useContext(TemaContext);
```

Mirá que `Ciudad` y `Avenida` no reciben ni pasan ninguna prop.

#### Desafío
Hacé que el cartel lea el tema del contexto.

#### Pasos
1. En `Cartel`, cambiá el `___` por `useContext(TemaContext)`.
2. Tocá **Ejecutar**. El cartel tiene que estar en modo `noche`.

#### Estado
```
p
p @class
```

#### Código inicial
```tsx
import { createContext, useContext } from 'react';

const TemaContext = createContext<'dia' | 'noche'>('dia');

function Cartel() {
  const tema = ___;
  return <p className={tema}>Modo {tema}</p>;
}

function Avenida() {
  return <section><Cartel /></section>;
}

function Ciudad() {
  return <div><Avenida /></div>;
}

export default function App() {
  return (
    <TemaContext value="noche">
      <Ciudad />
    </TemaContext>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Modo noche
p @class: noche
```

#### Solución
```tsx
import { createContext, useContext } from 'react';

const TemaContext = createContext<'dia' | 'noche'>('dia');

function Cartel() {
  const tema = useContext(TemaContext);
  return <p className={tema}>Modo {tema}</p>;
}

function Avenida() {
  return <section><Cartel /></section>;
}

function Ciudad() {
  return <div><Avenida /></div>;
}

export default function App() {
  return (
    <TemaContext value="noche">
      <Ciudad />
    </TemaContext>
  );
}
```

#### Al superarla
Un hilo de neón baja desde lo alto, atraviesa la avenida y la cuadra sin tocarlas, y llega al cartel, que se enciende con luz suave de noche.

#### Imagen
- Un hilo de neón violeta que baja desde el cielo nocturno hasta un cartel de esquina, que se enciende con luz suave.
- Un tentáculo de Jexa (medusa gigante de luz violeta con borde cian) asoma arriba, entre las nubes.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) sigue el hilo con la mirada; Gheco pegado al cartel.

### Micro-misión R03-N07-P2 · Jexa deja la luz

```meta
lugar: Sobre las Avenidas
personajes: Vex, Gheco, Jexa
carta: El proveedor | <TemaContext value="noche"> … </TemaContext> · todo lo de adentro lo puede leer · sin proveedor, el valor por defecto
recompensa: xp 10, oro 10
```

#### Escena
Esta vez los carteles **saben** tomar la luz, pero arriba no hay nadie que la deje: usan el valor por defecto, `dia`, aunque ya es de noche.

#### Gheco sugiere
El **proveedor** envuelve a las piezas y les da el valor:

```tsx
<TemaContext value="noche">
  <Ciudad />
</TemaContext>
```

Sin proveedor, `useContext` devuelve el valor por defecto de `createContext('dia')`.

#### Desafío
Envolvé la ciudad con el proveedor, con el valor `noche`.

#### Pasos
1. En `App`, cambiá `return <Ciudad />;` por el proveedor con `value="noche"` y `<Ciudad />` adentro.
2. Tocá **Ejecutar**. Los dos carteles tienen que estar de `noche`.

#### Estado
```
p
```

#### Código inicial
```tsx
import { createContext, useContext } from 'react';

const TemaContext = createContext<'dia' | 'noche'>('dia');

function Cartel({ texto }: { texto: string }) {
  const tema = useContext(TemaContext);
  return <p>{texto}: {tema}</p>;
}

function Ciudad() {
  return (
    <main>
      <Cartel texto="Torre" />
      <Cartel texto="Puente" />
    </main>
  );
}

export default function App() {
  return <Ciudad />;
}
```

#### Salida esperada
```
── Estado ──
p: Torre: noche
p: Puente: noche
```

#### Solución
```tsx
import { createContext, useContext } from 'react';

const TemaContext = createContext<'dia' | 'noche'>('dia');

function Cartel({ texto }: { texto: string }) {
  const tema = useContext(TemaContext);
  return <p>{texto}: {tema}</p>;
}

function Ciudad() {
  return (
    <main>
      <Cartel texto="Torre" />
      <Cartel texto="Puente" />
    </main>
  );
}

export default function App() {
  return (
    <TemaContext value="noche">
      <Ciudad />
    </TemaContext>
  );
}
```

#### Al superarla
Jexa extiende sus tentáculos sobre la ciudad entera, como un paraguas de luz. Debajo, la torre y el puente pasan juntos a modo noche.

#### Imagen
- Jexa (medusa gigante de cristal violeta con borde cian y un núcleo que late) extendida sobre la ciudad como un paraguas, con hilos de neón que bajan a una torre y a un puente.
- Los carteles de la torre y el puente brillando con luz suave de noche.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) mira hacia arriba desde su base flotante; Gheco en su hombro.

### Micro-misión R03-N07-P3 · El interruptor de la Central

```meta
lugar: La Central del tranvía
personajes: Vex, Gheco, Flux, Jexa
carta: Contexto con estado | value={tema} sale de un useState · al cambiar, todas las piezas que lo leen se redibujan
recompensa: xp 15, monedas 3
```

#### Escena
Flux quiere que el interruptor de la Central **cambie** el modo de todos los carteles a la vez. El proveedor está, pero su valor es fijo: siempre `dia`.

#### Gheco sugiere
Si el valor del proveedor sale de un **estado**, al cambiarlo, todas las piezas que leen el contexto se vuelven a dibujar:

```tsx
const [tema, setTema] = useState<'dia' | 'noche'>('dia');

<TemaContext value={tema}>
```

#### Desafío
Poné el tema en un estado y cambialo con el botón.

#### Pasos
1. En `App`, agregá `const [tema, setTema] = useState<'dia' | 'noche'>('dia');`.
2. En el proveedor, cambiá `value="dia"` por `value={tema}`.
3. En el botón, cambiá el `___` por `() => setTema('noche')`.
4. Tocá **Ejecutar**. Después del click, los dos carteles tienen que estar de `noche`.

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
import { createContext, useContext, useState } from 'react';

const TemaContext = createContext<'dia' | 'noche'>('dia');

function Cartel({ texto }: { texto: string }) {
  const tema = useContext(TemaContext);
  return <p>{texto}: {tema}</p>;
}

export default function App() {
  return (
    <TemaContext value="dia">
      <Cartel texto="Torre" />
      <Cartel texto="Puente" />
      <button onClick={___}>Modo noche</button>
    </TemaContext>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Torre: noche
p: Puente: noche
```

#### Solución
```tsx
import { createContext, useContext, useState } from 'react';

const TemaContext = createContext<'dia' | 'noche'>('dia');

function Cartel({ texto }: { texto: string }) {
  const tema = useContext(TemaContext);
  return <p>{texto}: {tema}</p>;
}

export default function App() {
  const [tema, setTema] = useState<'dia' | 'noche'>('dia');
  return (
    <TemaContext value={tema}>
      <Cartel texto="Torre" />
      <Cartel texto="Puente" />
      <button onClick={() => setTema('noche')}>Modo noche</button>
    </TemaContext>
  );
}
```

#### Al superarla
Flux baja la palanca y una ola de luz suave recorre las Avenidas: todos los carteles pasan a modo noche a la vez. Desde arriba, Jexa ilumina más bajito.

#### Imagen
- Una ola de luz suave recorriendo una avenida de noche, apagando el brillo fuerte de los carteles uno tras otro.
- Flux (muchacho flaco, mono oscuro cerrado con ribetes de neón naranja) baja una palanca grande en la Central.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) mira por la ventana; Gheco con antiparras de sol.

### Micro-misión R03-N07-P4 · El interruptor en cualquier lado

```meta
lugar: La Central del tranvía
personajes: Vex, Gheco, Flux
carta: Valor y función | value={{ tema, cambiar }} · createContext<Tema | null>(null) · useTema() lo lee y avisa si falta
recompensa: xp 15, monedas 3
```

#### Escena
Flux quiere poner un interruptor también en la torre, en la parada y en su taller: muchas piezas lejanas que tienen que **cambiar** el tema, no solo leerlo.

#### Gheco sugiere
El contexto puede llevar un **objeto** con el valor **y** la función que lo cambia:

```tsx
type Tema = { tema: 'dia' | 'noche'; cambiar: () => void };
const TemaContext = createContext<Tema | null>(null);

<TemaContext value={{ tema, cambiar }}>
```

Las dos llaves de `value={{ … }}`: las de afuera son de JSX; las de adentro, del objeto.

El gancho `useTema` ya está escrito: lee el contexto y, si es `null`, avisa con `throw new Error('…')`, que corta todo con un **error** y su mensaje.

#### Desafío
Proveé el objeto con `tema` y `cambiar`, y usá `useTema` en el interruptor.

#### Pasos
1. En `ProveedorTema`, cambiá `value={___}` por `value={{ tema, cambiar }}`.
2. En `Interruptor`, cambiá el `___` por `useTema()`.
3. Tocá **Ejecutar**. Dos clicks: el cartel tiene que volver a `dia`.

#### Eventos
```
click button
click button
```

#### Estado
```
p
dibujos Cartel
```

#### Código inicial
```tsx
import { createContext, useContext, useState, type ReactNode } from 'react';

type Tema = { tema: 'dia' | 'noche'; cambiar: () => void };
const TemaContext = createContext<Tema | null>(null);

function ProveedorTema({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<'dia' | 'noche'>('dia');
  const cambiar = () => setTema((t) => (t === 'dia' ? 'noche' : 'dia'));
  return <TemaContext value={___}>{children}</TemaContext>;
}

function useTema() {
  const valor = useContext(TemaContext);
  if (valor === null) throw new Error('useTema va adentro de <ProveedorTema>');
  return valor;
}

function Cartel() {
  const { tema } = useTema();
  return <p>Modo {tema}</p>;
}

function Interruptor() {
  const { cambiar } = ___;
  return <button onClick={cambiar}>Cambiar</button>;
}

export default function App() {
  return (
    <ProveedorTema>
      <Cartel />
      <Interruptor />
    </ProveedorTema>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Modo dia
dibujos Cartel: 3
```

#### Solución
```tsx
import { createContext, useContext, useState, type ReactNode } from 'react';

type Tema = { tema: 'dia' | 'noche'; cambiar: () => void };
const TemaContext = createContext<Tema | null>(null);

function ProveedorTema({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<'dia' | 'noche'>('dia');
  const cambiar = () => setTema((t) => (t === 'dia' ? 'noche' : 'dia'));
  return <TemaContext value={{ tema, cambiar }}>{children}</TemaContext>;
}

function useTema() {
  const valor = useContext(TemaContext);
  if (valor === null) throw new Error('useTema va adentro de <ProveedorTema>');
  return valor;
}

function Cartel() {
  const { tema } = useTema();
  return <p>Modo {tema}</p>;
}

function Interruptor() {
  const { cambiar } = useTema();
  return <button onClick={cambiar}>Cambiar</button>;
}

export default function App() {
  return (
    <ProveedorTema>
      <Cartel />
      <Interruptor />
    </ProveedorTema>
  );
}
```

#### Al superarla
Noche, día. El cartel cambia dos veces, y el interruptor podría estar en cualquier rincón de la ciudad. Flux ya está pensando dónde poner los otros diez.

#### Imagen
- Varios interruptores de luz repartidos por la ciudad (en una torre, una parada, un taller), todos unidos por hilos de neón a un mismo punto en el cielo.
- Flux (muchacho flaco, mono oscuro cerrado con ribetes de neón naranja) con un interruptor en cada mano.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) en su base flotante; Gheco sobre un hilo.

### Micro-misión R03-N07-P5 · El orco fuera del paraguas

```meta
lugar: Las afueras de las Avenidas
personajes: Vex, Gheco, Ohm
criatura: orc
carta: Afuera del proveedor | useTema() sin proveedor arriba → null · el gancho lo avisa con un error claro · la pieza va adentro
recompensa: xp 15, monedas 4
```

#### Escena
Un **orco** se llevó un cartel **afuera** del paraguas de Jexa, a las afueras de la ciudad. Ahí no llega ningún hilo: el cartel busca la luz y no encuentra nada.

#### Gheco sugiere
`useTema` lee el contexto; si no hay ningún proveedor **arriba**, el valor es `null`, y el gancho lanza el error que escribimos: `useTema va adentro de <ProveedorTema>`.

La pieza tiene que estar **adentro** del proveedor:

```tsx
<ProveedorTema>
  <Cartel />        {/* ✓ adentro */}
</ProveedorTema>
<Cartel />          {/* ✗ afuera */}
```

#### Desafío
Mové el cartel de las afueras adentro del proveedor.

#### Pasos
1. Tocá **Ejecutar**: sale el error de `useTema`.
2. En `App`, mové `<Cartel lugar="Afueras" />` adentro del `<ProveedorTema>`, debajo del otro cartel.
3. Tocá **Ejecutar**. Los dos carteles tienen que estar de `noche`.

#### Estado
```
p
```

#### Código inicial
```tsx
import { createContext, useContext, type ReactNode } from 'react';

type Tema = { tema: 'dia' | 'noche' };
const TemaContext = createContext<Tema | null>(null);

function ProveedorTema({ children }: { children: ReactNode }) {
  return <TemaContext value={{ tema: 'noche' }}>{children}</TemaContext>;
}

function useTema() {
  const valor = useContext(TemaContext);
  if (valor === null) throw new Error('useTema va adentro de <ProveedorTema>');
  return valor;
}

function Cartel({ lugar }: { lugar: string }) {
  const { tema } = useTema();
  return <p>{lugar}: {tema}</p>;
}

export default function App() {
  return (
    <main>
      <ProveedorTema>
        <Cartel lugar="Centro" />
      </ProveedorTema>
      <Cartel lugar="Afueras" />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Centro: noche
p: Afueras: noche
```

#### Solución
```tsx
import { createContext, useContext, type ReactNode } from 'react';

type Tema = { tema: 'dia' | 'noche' };
const TemaContext = createContext<Tema | null>(null);

function ProveedorTema({ children }: { children: ReactNode }) {
  return <TemaContext value={{ tema: 'noche' }}>{children}</TemaContext>;
}

function useTema() {
  const valor = useContext(TemaContext);
  if (valor === null) throw new Error('useTema va adentro de <ProveedorTema>');
  return valor;
}

function Cartel({ lugar }: { lugar: string }) {
  const { tema } = useTema();
  return <p>{lugar}: {tema}</p>;
}

export default function App() {
  return (
    <main>
      <ProveedorTema>
        <Cartel lugar="Centro" />
        <Cartel lugar="Afueras" />
      </ProveedorTema>
    </main>
  );
}
```

#### Al superarla
Vex trae el cartel de vuelta bajo el paraguas de Jexa, y un hilo de neón lo encuentra enseguida. El orco se queda en las afueras, a oscuras, con las manos vacías.

#### Imagen
- El borde de la ciudad: de un lado, luz de neón suave bajo los tentáculos de Jexa; del otro, oscuridad, con un orco de vidrio rajado con las manos vacías.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) carga un cartel de vuelta hacia la luz.
- Ohm (robot de latón, un ojo ámbar) ilumina el camino con su escoba; Gheco sobre el cartel.

### Micro-misión R03-N07-P6 · Los carteles bilingües

```meta
lugar: La entrada de las Avenidas
personajes: Vex, Gheco, Jexa, Tesela
carta: Idioma en un contexto | createContext<Idioma | null>(null) · useIdioma() · textos[idioma] · lo leen piezas lejanas
recompensa: xp 20, oro 15
```

#### Escena
Llegan visitantes de lejos, del Imperio de las Clases, y no entienden los carteles. Tesela, que subió desde sus Talleres a visitar a Vex, propone lo que hacen en los vitrales: cada cartel en **dos idiomas**, y un selector que los cambia todos.

#### Gheco sugiere
El idioma es un dato de **toda la ciudad**: un contexto. Los textos, en un objeto por idioma:

```tsx
const textos = {
  es: { bienvenida: 'Bienvenidos a Prismalia' },
  en: { bienvenida: 'Welcome to Prismalia' },
};

const { idioma } = useIdioma();
<h1>{textos[idioma].bienvenida}</h1>
```

Armalo como el tema: un proveedor con un estado, el objeto `{ idioma, cambiar }` y el gancho que lo lee.

#### Desafío
Completá el proveedor y el gancho del idioma.

#### Pasos
1. En `ProveedorIdioma`, creá el estado: `const [idioma, setIdioma] = useState<'es' | 'en'>('es');`.
2. Devolvé `<IdiomaContext value={{ idioma, cambiar: setIdioma }}>{children}</IdiomaContext>`.
3. En `useIdioma`, leé el contexto con `useContext(IdiomaContext)`, y si es `null`, lanzá `throw new Error('useIdioma va adentro de <ProveedorIdioma>');`. Si no, devolvelo.
4. Tocá **Ejecutar**. Al elegir *English*, los carteles tienen que pasar a inglés.

#### Eventos
```
elegir #idioma en
```

#### Estado
```
h1
p
```

#### Código inicial
```tsx
import { createContext, useContext, useState, type ReactNode } from 'react';

type Idioma = { idioma: 'es' | 'en'; cambiar: (i: 'es' | 'en') => void };
const IdiomaContext = createContext<Idioma | null>(null);

const textos = {
  es: { bienvenida: 'Bienvenidos a Prismalia', tranvia: 'El tranvía sale cada 2 minutos' },
  en: { bienvenida: 'Welcome to Prismalia', tranvia: 'The tram leaves every 2 minutes' },
};

function ProveedorIdioma({ children }: { children: ReactNode }) {
  // tu proveedor
}

function useIdioma() {
  // tu gancho
}

function Selector() {
  const { idioma, cambiar } = useIdioma();
  return (
    <select id="idioma" value={idioma} onChange={(e) => cambiar(e.target.value as 'es' | 'en')}>
      <option value="es">Español</option>
      <option value="en">English</option>
    </select>
  );
}

function Carteles() {
  const { idioma } = useIdioma();
  return (
    <section>
      <h1>{textos[idioma].bienvenida}</h1>
      <p>{textos[idioma].tranvia}</p>
    </section>
  );
}

export default function App() {
  return (
    <ProveedorIdioma>
      <Selector />
      <Carteles />
    </ProveedorIdioma>
  );
}
```

#### Salida esperada
```
── Estado ──
h1: Welcome to Prismalia
p: The tram leaves every 2 minutes
```

#### Solución
```tsx
import { createContext, useContext, useState, type ReactNode } from 'react';

type Idioma = { idioma: 'es' | 'en'; cambiar: (i: 'es' | 'en') => void };
const IdiomaContext = createContext<Idioma | null>(null);

const textos = {
  es: { bienvenida: 'Bienvenidos a Prismalia', tranvia: 'El tranvía sale cada 2 minutos' },
  en: { bienvenida: 'Welcome to Prismalia', tranvia: 'The tram leaves every 2 minutes' },
};

function ProveedorIdioma({ children }: { children: ReactNode }) {
  const [idioma, setIdioma] = useState<'es' | 'en'>('es');
  return <IdiomaContext value={{ idioma, cambiar: setIdioma }}>{children}</IdiomaContext>;
}

function useIdioma() {
  const valor = useContext(IdiomaContext);
  if (valor === null) throw new Error('useIdioma va adentro de <ProveedorIdioma>');
  return valor;
}

function Selector() {
  const { idioma, cambiar } = useIdioma();
  return (
    <select id="idioma" value={idioma} onChange={(e) => cambiar(e.target.value as 'es' | 'en')}>
      <option value="es">Español</option>
      <option value="en">English</option>
    </select>
  );
}

function Carteles() {
  const { idioma } = useIdioma();
  return (
    <section>
      <h1>{textos[idioma].bienvenida}</h1>
      <p>{textos[idioma].tranvia}</p>
    </section>
  );
}

export default function App() {
  return (
    <ProveedorIdioma>
      <Selector />
      <Carteles />
    </ProveedorIdioma>
  );
}
```

#### Al superarla
Un solo cambio en el selector y todos los carteles de la entrada hablan inglés. Los visitantes del Imperio sonríen. Tesela le guiña un ojo a Vex. —En los Talleres tardamos un mes en hacer esto a mano.

#### Imagen
- La entrada de las Avenidas con carteles que dicen *Welcome to Prismalia*; un grupo de visitantes con capas cerradas del Imperio los lee.
- Tesela (mujer joven, pelo corto tornasolado, monóculo de cristal, sobretodo largo negro con líneas de luz) guiña un ojo.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) con un selector de idioma en la mano; Gheco con una banderita.

## R03-N08 · Rendimiento: carteles que no se cansan

```meta
tipo: tema
padre: R03-N07
precio: 10
criatura: troll
temas: react.rendimiento
usa: react.componentes, react.props, react.estado, react.listas, react.context
```

### Crónica

En las últimas cuadras de las Avenidas, los carteles están **cansados**. Se encienden y se apagan cuando no hace falta: alguien toca un botón en la esquina y se redibujan cien carteles que no tienen nada que ver. La luz se gasta, los vidrios se calientan, y de noche se escucha un zumbido que pone nerviosos a todos.

Ohm baja la voz. —Dicen que esto lo empezó una **bestia**. Un cartel vivo que titila sin parar y contagia a los demás. Antes de enfrentarla, tenés que aprender a cuidar la luz.

### Objetivos

- Entender **cuándo** se vuelve a dibujar una pieza: cuando cambia su estado, cuando se redibuja su madre, o cuando cambia un contexto que lee.
- Medir con el tablero (los **dibujos**) antes de optimizar.
- Evitar dibujos de más con `memo`, `useCallback` y `useMemo`, y saber cuándo **no** hacen falta.
- **Bajar el estado** a la pieza que lo usa, para que no se redibuje todo.
- Usar una `key` estable (no la posición) para que cada fila conserve lo suyo.

### Antes de empezar

- R03-N05 (pensar en React) y R03-N07 (Context).
- R02-N08: listas con `key`.

### Explicación

#### Cuándo se redibuja una pieza
1. Cuando cambia **su** estado.
2. Cuando se redibuja **su madre**: React vuelve a llamar a **todas** las hijas, aunque sus props sean iguales.
3. Cuando cambia un **contexto** que lee.

La regla 2 es la que cansa a los carteles. Casi siempre no importa (React es rápido), pero con piezas pesadas o listas largas se nota.

**Primero se mide, después se arregla:** el tablero cuenta los dibujos de cada pieza.

#### `memo`: no redibujar si las props son iguales
```tsx
import { memo } from 'react';

const Cartel = memo(function Cartel({ texto }: { texto: string }) {
  return <p>{texto}</p>;
});
```
Una pieza envuelta en `memo` se **saltea** cuando su madre se redibuja, **si sus props son iguales** que antes.

#### `useCallback`: la misma función entre dibujos
```tsx
const avisar = () => console.log('hola');              // una función NUEVA en cada dibujo
const avisar = useCallback(() => console.log('hola'), []);  // la MISMA
```
Para `memo`, una función nueva es una prop distinta, así que `<Boton onClick={avisar} />` se redibuja igual. `useCallback(función, dependencias)` devuelve **la misma** función mientras las dependencias no cambien. Lo mismo pasa con objetos y listas escritos adentro de la pieza (`estilo={{ color: 'red' }}`): son nuevos en cada dibujo.

#### `useMemo`: no recalcular
```tsx
const visibles = useMemo(
  () => prismas.filter((p) => p.nombre.includes(texto)),
  [texto],
);
```
Guarda el **resultado** de un cálculo y solo lo repite cuando cambian las dependencias. Sirve para cálculos pesados (filtrar miles de cosas), no para sumar dos números.

#### Bajar el estado
Si un estado lo usa **una sola** pieza, que viva **en ella**. Si vive en la madre, cada cambio redibuja a la madre y a todas sus hijas. Es lo contrario de «levantar el estado»: se sube solo hasta donde hace falta.

#### La `key` estable
Con `key={i}` (la posición), si borrás la primera fila, la segunda pasa a tener la `key` `0`, y React cree que es la misma pieza de antes: le deja **lo que tenía la primera** (lo escrito en un campo, su estado). Con `key={p.id}`, cada fila conserva lo suyo.

#### ¿Y el React Compiler?
Las versiones nuevas de React traen un **compilador** que agrega `memo`, `useCallback` y `useMemo` solo, donde hacen falta. Igual conviene entenderlos: vas a encontrarlos en casi todo el código que leas, y te ayudan a saber **por qué** se redibuja algo.

### Código de ejemplo

```tsx
import { memo, useCallback, useState } from 'react';

const Boton = memo(function Boton({ onClick, texto }: { onClick: () => void; texto: string }) {
  return <button onClick={onClick}>{texto}</button>;
});

export default function App() {
  const [n, setN] = useState(0);
  const reiniciar = useCallback(() => setN(0), []);
  return (
    <main>
      <p>{n}</p>
      <button onClick={() => setN(n + 1)}>Sumar</button>
      <Boton onClick={reiniciar} texto="Reiniciar" />
    </main>
  );
}
```

Tocá **Sumar** varias veces y mirá los dibujos: `App` se redibuja cada vez; `Boton`, una sola.

### ¿Para qué sirve?

En apps chicas, casi nunca hace falta. En apps grandes (una tabla de mil filas, un mapa, un editor, un juego), la diferencia entre redibujar todo y redibujar lo justo es la diferencia entre una app que vuela y una que se traba. Y entender **por qué** se redibuja algo ayuda a encontrar errores raros.

### Errores habituales

**Troll: optimizar sin medir.** `memo` y `useCallback` en todos lados hacen el código más difícil de leer y a veces más lento. Mirá los dibujos primero.

**`memo` con una prop nueva en cada dibujo.** Una función, un objeto o una lista escritos adentro de la madre rompen el `memo`. Usá `useCallback` o `useMemo`, o sacalos afuera de la pieza.

**Orco: `key={i}` en una lista que cambia.** Las filas se mezclan lo que guardaban. Usá un `id`.

**Olvidar una dependencia en `useCallback` o `useMemo`.** Se queda con el valor viejo (el ogro del valor atrapado).

### Referencias

- [memo](https://es.react.dev/reference/react/memo) (en castellano).
- [useCallback](https://es.react.dev/reference/react/useCallback) y [useMemo](https://es.react.dev/reference/react/useMemo) (en castellano).
- [Preservar y reiniciar el estado](https://es.react.dev/learn/preserving-and-resetting-state) (en castellano).

### Micro-misión R03-N08-P1 · El cartel que no hace falta encender

```meta
lugar: Las últimas cuadras de las Avenidas
personajes: Vex, Gheco, Ohm
carta: memo | const Pieza = memo(function Pieza(props) { … }) · si las props son iguales, se saltea · mirá los dibujos antes y después
recompensa: xp 10, oro 10
```

#### Escena
En una cuadra hay un contador de pasos y, al lado, un cartel enorme que dice siempre lo mismo: *Prismalia*. Cada vez que alguien pasa, el contador sube… y el cartel enorme **también se redibuja**, gastando luz.

#### Gheco sugiere
Cuando `App` se redibuja, React vuelve a llamar a **todas** sus hijas. `Letrero` recibe siempre el mismo texto, pero igual se redibuja.

Con `memo` (de «memorizar»), se **saltea** si sus props son iguales que antes:

```tsx
const Letrero = memo(function Letrero({ texto }: { texto: string }) {
  return <h1>{texto}</h1>;
});
```

#### Desafío
Envolvé `Letrero` con `memo`.

#### Pasos
1. Tocá **Ejecutar** y mirá los dibujos: `Letrero` se dibujó 4 veces.
2. Cambiá `function Letrero(…) { … }` por `const Letrero = memo(function Letrero(…) { … });` (fijate el `);` del final).
3. Agregá `memo` al `import`.
4. Tocá **Ejecutar**. `Letrero` se tiene que dibujar `1` vez.

#### Eventos
```
click button
click button
click button
```

#### Estado
```
dibujos App
dibujos Letrero
```

#### Código inicial
```tsx
import { useState } from 'react';

function Letrero({ texto }: { texto: string }) {
  return <h1>{texto}</h1>;
}

export default function App() {
  const [pasos, setPasos] = useState(0);
  return (
    <main>
      <Letrero texto="Prismalia" />
      <button onClick={() => setPasos(pasos + 1)}>Pasos: {pasos}</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
dibujos App: 4
dibujos Letrero: 1
```

#### Solución
```tsx
import { memo, useState } from 'react';

const Letrero = memo(function Letrero({ texto }: { texto: string }) {
  return <h1>{texto}</h1>;
});

export default function App() {
  const [pasos, setPasos] = useState(0);
  return (
    <main>
      <Letrero texto="Prismalia" />
      <button onClick={() => setPasos(pasos + 1)}>Pasos: {pasos}</button>
    </main>
  );
}
```

#### Al superarla
El contador sube, sube, sube; el letrero gigante se queda quieto, encendido una sola vez. El zumbido de la cuadra baja un poco.

#### Imagen
- Una cuadra de noche con un letrero gigante de neón que dice *PRISMALIA*, quieto, y al lado un contador de pasos chiquito que sube.
- Ohm (robot de latón, un ojo ámbar) mide la temperatura del letrero con un termómetro de luz: ya no está caliente.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) sobre su base flotante; Gheco sobre el contador.

### Micro-misión R03-N08-P2 · La función siempre nueva

```meta
lugar: Las últimas cuadras de las Avenidas
personajes: Vex, Gheco, Ohm
criatura: troll
carta: useCallback | una función escrita en la pieza es nueva en cada dibujo · rompe el memo · useCallback(f, []) da la misma
recompensa: xp 10, oro 10
```

#### Escena
El botón de **Apagar todo** ya tiene `memo`, pero igual se redibuja cada vez. Un **troll** le cambia la función por una nueva en cada dibujo, y `memo` piensa que la prop cambió.

#### Gheco sugiere
Cada vez que `App` se dibuja, `const apagar = () => …` crea una función **nueva**. Para `memo`, es una prop distinta.

`useCallback` devuelve **la misma** función entre dibujos, mientras no cambien las dependencias. *Callback* es una función que se le pasa a otro para que la llame (acá, al botón):

```tsx
const apagar = useCallback(() => setPasos(0), []);
```

`setPasos` nunca cambia, así que la lista puede ser `[]`.

#### Desafío
Envolvé la función `apagar` con `useCallback`.

#### Pasos
1. Tocá **Ejecutar**: `BotonApagar` se dibujó 3 veces, aunque tiene `memo`.
2. Cambiá `const apagar = () => setPasos(0);` por `const apagar = useCallback(() => setPasos(0), []);`.
3. Agregá `useCallback` al `import`.
4. Tocá **Ejecutar**. `BotonApagar` se tiene que dibujar `1` vez.

#### Eventos
```
click button "Sumar"
click button "Sumar"
```

#### Estado
```
dibujos BotonApagar
```

#### Código inicial
```tsx
import { memo, useState } from 'react';

const BotonApagar = memo(function BotonApagar({ onApagar }: { onApagar: () => void }) {
  return <button onClick={onApagar}>Apagar todo</button>;
});

export default function App() {
  const [pasos, setPasos] = useState(0);
  const apagar = () => setPasos(0);
  return (
    <main>
      <p>{pasos}</p>
      <button onClick={() => setPasos(pasos + 1)}>Sumar</button>
      <BotonApagar onApagar={apagar} />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
dibujos BotonApagar: 1
```

#### Solución
```tsx
import { memo, useCallback, useState } from 'react';

const BotonApagar = memo(function BotonApagar({ onApagar }: { onApagar: () => void }) {
  return <button onClick={onApagar}>Apagar todo</button>;
});

export default function App() {
  const [pasos, setPasos] = useState(0);
  const apagar = useCallback(() => setPasos(0), []);
  return (
    <main>
      <p>{pasos}</p>
      <button onClick={() => setPasos(pasos + 1)}>Sumar</button>
      <BotonApagar onApagar={apagar} />
    </main>
  );
}
```

#### Al superarla
El botón de **Apagar todo** se queda quieto, con la misma función de siempre. El troll intenta cambiársela otra vez, pero `useCallback` se la devuelve igualita.

#### Imagen
- Un botón grande de *Apagar todo* quieto y encendido; un troll de estática con una función de luz en la mano, desconcertado.
- Ohm (robot de latón, un ojo ámbar) cruza los brazos, satisfecho.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) con la mano sobre el botón; Gheco.

### Micro-misión R03-N08-P3 · El cálculo que se repetía

```meta
lugar: El archivo de carteles
personajes: Vex, Gheco, Ohm, Flux
carta: useMemo | useMemo(() => calcular(), [dato]) · guarda el resultado · lo repite solo si cambia el dato
recompensa: xp 15, monedas 3
```

#### Escena
Flux tiene un archivo con todos los carteles de la ciudad y un buscador. Cada vez que toca el botón de **modo noche** (que no tiene nada que ver con la búsqueda), el archivo **vuelve a buscar** entre todos los carteles. En la consola se ve: *buscando…*, *buscando…*, *buscando…*

#### Gheco sugiere
Todo lo que está en el cuerpo de la pieza se repite en cada dibujo, también el `filter`. `useMemo` guarda el **resultado** y solo lo repite si cambian las dependencias:

```tsx
const visibles = useMemo(() => {
  console.log('buscando…');
  return carteles.filter((c) => c.includes(texto));
}, [texto]);
```

Si cambia `noche` pero no `texto`, usa el resultado guardado.

#### Desafío
Guardá la búsqueda con `useMemo`.

#### Pasos
1. Tocá **Ejecutar**: *buscando…* sale 3 veces.
2. Cambiá `const visibles = buscar(texto);` por `const visibles = useMemo(() => buscar(texto), [texto]);`.
3. Agregá `useMemo` al `import`.
4. Tocá **Ejecutar**. *buscando…* tiene que salir una sola vez.

#### Eventos
```
click button
click button
```

#### Estado
```
li #
```

#### Código inicial
```tsx
import { useState } from 'react';

const carteles = ['Torre Norte', 'Torre Sur', 'Puente', 'Plaza', 'Tranvía'];

function buscar(texto: string) {
  console.log('buscando…');
  return carteles.filter((c) => c.includes(texto));
}

export default function Archivo() {
  const [texto, setTexto] = useState('Torre');
  const [noche, setNoche] = useState(false);
  const visibles = buscar(texto);

  return (
    <main className={noche ? 'noche' : 'dia'}>
      <input value={texto} onChange={(e) => setTexto(e.target.value)} />
      <button onClick={() => setNoche(!noche)}>Modo noche</button>
      <ul>{visibles.map((c) => <li key={c}>{c}</li>)}</ul>
    </main>
  );
}
```

#### Salida esperada
```
buscando…
── Estado ──
li #: 2
```

#### Solución
```tsx
import { useMemo, useState } from 'react';

const carteles = ['Torre Norte', 'Torre Sur', 'Puente', 'Plaza', 'Tranvía'];

function buscar(texto: string) {
  console.log('buscando…');
  return carteles.filter((c) => c.includes(texto));
}

export default function Archivo() {
  const [texto, setTexto] = useState('Torre');
  const [noche, setNoche] = useState(false);
  const visibles = useMemo(() => buscar(texto), [texto]);

  return (
    <main className={noche ? 'noche' : 'dia'}>
      <input value={texto} onChange={(e) => setTexto(e.target.value)} />
      <button onClick={() => setNoche(!noche)}>Modo noche</button>
      <ul>{visibles.map((c) => <li key={c}>{c}</li>)}</ul>
    </main>
  );
}
```

#### Al superarla
El archivo busca una vez y guarda el resultado en un cajón. Flux cambia de día a noche diez veces: el cajón ni se abre. —Esto con diez mil carteles se va a notar —dice Ohm.

#### Imagen
- Un archivo de vitral lleno de cajones; uno solo está abierto y brilla con dos torres dibujadas.
- Flux (muchacho flaco, mono oscuro cerrado con ribetes de neón naranja) cambia un interruptor de día a noche.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) cierra el cajón; Ohm y Gheco miran.

### Micro-misión R03-N08-P4 · El estado en su lugar

```meta
lugar: La cuadra de los comentarios
personajes: Vex, Gheco, Ohm
carta: Bajar el estado | lo que usa una sola pieza vive en ella · si vive en la madre, cada cambio redibuja a todas las hijas
recompensa: xp 15, monedas 3
```

#### Escena
En la cuadra hay un libro de visitas: un campo para dejar un comentario, y al lado, un **mapa gigante** de la ciudad. Cada letra que alguien escribe en el comentario **redibuja el mapa**, que no tiene nada que ver.

#### Gheco sugiere
El texto del comentario vive en `App`, así que cada cambio redibuja `App` y **todas** sus hijas, el mapa incluido. Pero el texto solo lo usa el comentario: que viva **ahí**.

```tsx
function Comentario() {
  const [texto, setTexto] = useState('');
  return <input value={texto} onChange={(e) => setTexto(e.target.value)} />;
}
```

Es lo contrario de levantar el estado: se sube solo hasta donde hace falta.

#### Desafío
Bajá el estado del texto a una pieza `Comentario`.

#### Pasos
1. Tocá **Ejecutar**: el mapa se dibujó 3 veces.
2. Creá la pieza `Comentario` de arriba, con el `useState` y el `<input id="comentario" …>`.
3. En `App`, borrá el `useState` del texto y cambiá el `<input>` por `<Comentario />`.
4. Tocá **Ejecutar**. `Mapa` se tiene que dibujar `1` vez.

#### Eventos
```
escribir #comentario Hola
escribir #comentario Hola Prismalia
```

#### Estado
```
#comentario @value
dibujos Mapa
```

#### Código inicial
```tsx
import { useState } from 'react';

function Mapa() {
  return <section>Mapa de Prismalia: 120 torres, 40 avenidas</section>;
}

export default function App() {
  const [texto, setTexto] = useState('');
  return (
    <main>
      <input id="comentario" value={texto} onChange={(e) => setTexto(e.target.value)} />
      <Mapa />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
#comentario @value: Hola Prismalia
dibujos Mapa: 1
```

#### Solución
```tsx
import { useState } from 'react';

function Mapa() {
  return <section>Mapa de Prismalia: 120 torres, 40 avenidas</section>;
}

function Comentario() {
  const [texto, setTexto] = useState('');
  return <input id="comentario" value={texto} onChange={(e) => setTexto(e.target.value)} />;
}

export default function App() {
  return (
    <main>
      <Comentario />
      <Mapa />
    </main>
  );
}
```

#### Al superarla
Las letras aparecen en el libro de visitas y el mapa gigante ni se entera. Sin `memo`, sin nada raro: solo el estado en su lugar.

#### Imagen
- Un libro de visitas de vidrio con un comentario a medio escribir; al lado, un mapa gigante de la ciudad, quieto.
- Ohm (robot de latón, un ojo ámbar) escribe con su dedo de metal.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) asiente; Gheco sobre el mapa.

### Micro-misión R03-N08-P5 · El orco de los números de fila

```meta
lugar: La fila del tranvía
personajes: Vex, Gheco, Lía, Tomi
criatura: orc
carta: La key estable | key={i} = la posición · al borrar una fila, la siguiente hereda lo de la borrada · key={p.id}
recompensa: xp 15, monedas 4
```

#### Escena
En la fila del tranvía, cada pasajero tiene un cartelito con su nombre y un campo para escribir su destino. Lía escribe *Plaza* en el suyo. Tomi, que estaba primero, se va de la fila… y de golpe, en el campo de Lía dice *Talleres*, lo que había escrito Tomi.

#### Gheco sugiere
Un **orco** puso `key={i}`: la posición. Al borrar el primero, Lía pasa a la posición `0`, y React cree que es **la misma fila** que antes: le deja el campo de Tomi.

(En el código, `defaultValue` pone el texto inicial del campo sin atarlo a un estado, y `{' '}` es un espacio en blanco.)

Con una `key` que es **de cada uno** (su `id`), React sabe quién es quién:

```tsx
{fila.map((p) => <li key={p.id}>…</li>)}
```

#### Desafío
Cambiá la `key` por el `id` de cada pasajero.

#### Pasos
1. Tocá **Ejecutar**: después de que se va Tomi, el campo de Lía dice *Talleres*.
2. En el `map`, cambiá `(p, i) =>` por `(p) =>` y `key={i}` por `key={p.id}`.
3. Tocá **Ejecutar**. El campo de Lía tiene que decir `Plaza`.

#### Eventos
```
click li:first-child button
```

#### Estado
```
li
input @value
```

#### Código inicial
```tsx
import { useState } from 'react';

type Pasajero = { id: number; nombre: string; destino: string };

export default function Fila() {
  const [fila, setFila] = useState<Pasajero[]>([
    { id: 1, nombre: 'Tomi', destino: 'Talleres' },
    { id: 2, nombre: 'Lía', destino: 'Plaza' },
  ]);

  return (
    <ul>
      {fila.map((p, i) => (
        <li key={i}>
          {p.nombre} <input defaultValue={p.destino} />{' '}
          <button onClick={() => setFila(fila.filter((x) => x.id !== p.id))}>Se va</button>
        </li>
      ))}
    </ul>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Lía Se va
input @value: Plaza
```

#### Solución
```tsx
import { useState } from 'react';

type Pasajero = { id: number; nombre: string; destino: string };

export default function Fila() {
  const [fila, setFila] = useState<Pasajero[]>([
    { id: 1, nombre: 'Tomi', destino: 'Talleres' },
    { id: 2, nombre: 'Lía', destino: 'Plaza' },
  ]);

  return (
    <ul>
      {fila.map((p) => (
        <li key={p.id}>
          {p.nombre} <input defaultValue={p.destino} />{' '}
          <button onClick={() => setFila(fila.filter((x) => x.id !== p.id))}>Se va</button>
        </li>
      ))}
    </ul>
  );
}
```

#### Al superarla
Tomi se va de la fila, saludando, y el campo de Lía sigue diciendo *Plaza*, como tiene que ser. El orco busca otra fila para desordenar, pero ahora cada uno tiene su nombre bien puesto.

#### Imagen
- Una fila de tranvía con cartelitos de nombres; Tomi (11 años, buzo celeste con capucha, auriculares) se va saludando.
- Lía (12 años, campera cerrada violeta, trenza) con su cartelito que dice *Plaza*.
- Un orco de vidrio rajado con números de posición en las manos, sin saber dónde ponerlos; Vex (androide de vitral con torso y brazos) y Gheco.

### Micro-misión R03-N08-P6 · La cuadra descansada

```meta
lugar: Las últimas cuadras de las Avenidas
personajes: Vex, Gheco, Ohm, Jexa
carta: Medir y arreglar | mirá los dibujos · memo en la pieza que no cambia · useCallback en la función que le pasás · useMemo en el cálculo
recompensa: xp 20, oro 15
```

#### Escena
Para preparar la pelea con la Bestia, Ohm le pide a Vex que deje **descansada** una cuadra entera: una lista de faroles con un botón para apagarlos, y un reloj que avanza cada segundo. Cada tic del reloj redibuja todos los faroles.

#### Gheco sugiere
Medí primero: cada segundo, `App` se redibuja (el reloj) y con ella la `ListaFaroles`. Para que la lista no se redibuje:
1. `memo` en `ListaFaroles`.
2. Sus props tienen que ser **las mismas**: `faroles` ya es un estado (no cambia con el reloj), pero `apagar` es una función nueva en cada dibujo: `useCallback`.

```tsx
const apagar = useCallback((id: number) => {
  setFaroles((fs) => fs.filter((f) => f.id !== id));
}, []);
```

Con la forma `setFaroles((fs) => …)`, la función no necesita `faroles` y la lista de dependencias queda vacía.

#### Desafío
Hacé que la lista de faroles no se redibuje con el reloj.

#### Pasos
1. Tocá **Ejecutar**: `ListaFaroles` se dibujó 5 veces.
2. Envolvé `ListaFaroles` con `memo`.
3. Cambiá `apagar` por la versión con `useCallback` de arriba.
4. Agregá `memo` y `useCallback` al `import`.
5. Tocá **Ejecutar**. En 3 segundos, con un farol apagado, `ListaFaroles` se tiene que dibujar `2` veces.

#### Eventos
```
esperar 3000
click li:first-child button
```

#### Estado
```
li #
dibujos ListaFaroles
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

type Farol = { id: number; calle: string };

function ListaFaroles({ faroles, onApagar }: { faroles: Farol[]; onApagar: (id: number) => void }) {
  return (
    <ul>
      {faroles.map((f) => (
        <li key={f.id}>{f.calle} <button onClick={() => onApagar(f.id)}>Apagar</button></li>
      ))}
    </ul>
  );
}

export default function App() {
  const [segundos, setSegundos] = useState(0);
  const [faroles, setFaroles] = useState<Farol[]>([
    { id: 1, calle: 'Norte' },
    { id: 2, calle: 'Sur' },
    { id: 3, calle: 'Este' },
  ]);

  useEffect(() => {
    const id = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const apagar = (id: number) => setFaroles(faroles.filter((f) => f.id !== id));

  return (
    <main>
      <p>{segundos} s</p>
      <ListaFaroles faroles={faroles} onApagar={apagar} />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
li #: 2
dibujos ListaFaroles: 2
```

#### Solución
```tsx
import { memo, useCallback, useEffect, useState } from 'react';

type Farol = { id: number; calle: string };

const ListaFaroles = memo(function ListaFaroles({ faroles, onApagar }: { faroles: Farol[]; onApagar: (id: number) => void }) {
  return (
    <ul>
      {faroles.map((f) => (
        <li key={f.id}>{f.calle} <button onClick={() => onApagar(f.id)}>Apagar</button></li>
      ))}
    </ul>
  );
});

export default function App() {
  const [segundos, setSegundos] = useState(0);
  const [faroles, setFaroles] = useState<Farol[]>([
    { id: 1, calle: 'Norte' },
    { id: 2, calle: 'Sur' },
    { id: 3, calle: 'Este' },
  ]);

  useEffect(() => {
    const id = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const apagar = useCallback((id: number) => {
    setFaroles((fs) => fs.filter((f) => f.id !== id));
  }, []);

  return (
    <main>
      <p>{segundos} s</p>
      <ListaFaroles faroles={faroles} onApagar={apagar} />
    </main>
  );
}
```

#### Al superarla
El reloj sigue dando sus segundos, pero los faroles ya no se sobresaltan con cada tic. Solo se redibujan cuando de verdad cambia algo: cuando uno se apaga. Por primera vez en semanas, la cuadra está en silencio.

Entonces, a lo lejos, al final de la avenida, un cartel empieza a **titilar**. Rápido. Cada vez más rápido.

#### Imagen
- Una cuadra tranquila de noche con faroles quietos y un reloj chiquito; al fondo de la avenida, un cartel enorme que titila con luz enferma.
- Jexa (medusa gigante de luz violeta) asoma entre las nubes, preocupada.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) y Ohm (robot de latón, un ojo ámbar) miran hacia el fondo; Gheco se esconde detrás de Vex.

## R03-N09 · Jefe: la Bestia del Parpadeo

```meta
tipo: jefe
padre: R03-N08
precio: 10
criatura: dragon
insignia: Ojo de la Bestia
insignia_descripcion: Venciste a la Bestia del Parpadeo: cada efecto se limpia y cada cartel se enciende solo cuando hace falta.
usa: react.efectos, react.refs, react.hooks-propios, react.reducer, react.context, react.rendimiento
```

### Crónica

Al final de la avenida más larga de Prismalia, un cartel enorme **titila sin parar**. No es un cartel común: tiene ojos de estática y una boca de vidrio rajado, y cada vez que parpadea, los carteles de alrededor se contagian y empiezan a parpadear también. Es la **Bestia del Parpadeo**.

Ohm se queda atrás, con la escoba temblando. Vatio gruñe bajito. Jexa, desde arriba, extiende sus tentáculos para que el contagio no llegue al resto de la ciudad, pero no puede sostenerlo mucho tiempo.

—Sus trucos son los que viste en las Avenidas —dice Jexa—. Efectos que no paran, relojes que nadie apaga, piezas que se encienden sin motivo. Desarmalos uno por uno.

### Objetivos

- Integrar todo lo de las Avenidas: efectos y sus dependencias, temporizadores con limpieza, referencias, reductores, contexto y rendimiento.
- Encontrar y arreglar cada truco de la Bestia.

### Antes de empezar

- Todos los nodos de las Avenidas de Carteles (R03-N01 a R03-N08).

### Explicación

#### Cómo encarar un jefe
1. **Leé la consigna entera** y mirá qué tiene que mostrar la pantalla al final.
2. **Ejecutá el código como está** y mirá el tablero: los dibujos, los temporizadores, los avisos.
3. **Buscá los trucos de la Bestia** (la tabla de abajo).
4. **Arreglalos de a uno**, y ejecutá después de cada cambio.

#### Los trucos de la Bestia (y la verdad)
| La Bestia hace… | La verdad |
|---|---|
| un efecto que depende de un objeto o una función nuevos en cada dibujo | depender de datos simples (`[brillo]`), o crear el objeto afuera de la pieza o con `useMemo` |
| un reloj en un efecto sin `return` | `return () => clearInterval(id)` |
| un contexto con `value={{ … }}` nuevo en cada dibujo | `useMemo(() => ({ … }), [datos])` |
| `key={i}` en una lista que cambia | `key={x.id}` |
| un estado que se puede calcular | calcularlo |

### Micro-misión R03-N09-P1 · El parpadeo sin fin

```meta
lugar: El final de la avenida
personajes: Vex, Gheco, Jexa, la Bestia del Parpadeo
criatura: troll
carta: Truco 1 | un objeto escrito en la pieza es nuevo en cada dibujo · si está en las dependencias, el efecto corre siempre · dependé de [brillo]
recompensa: xp 15, monedas 3
```

#### Escena
La Bestia muestra su primer truco: un cartel que cuenta sus **lecturas** de brillo. Lo lee una vez… y otra… y otra, sin parar, hasta que React lo apaga de un golpe.

#### Gheco sugiere
`const ajuste = { brillo: 5 }` crea un objeto **nuevo en cada dibujo**. El efecto depende de `[ajuste]`, y para React un objeto nuevo es un cambio: el efecto corre, cambia el estado, se redibuja, crea otro objeto, el efecto corre…

El efecto en realidad usa `ajuste.brillo`, que es un número: dependé de **eso**.

```tsx
const brillo = 5;
useEffect(() => { … }, [brillo]);   // ✓ un número igual no es un cambio
```

#### Desafío
Hacé que el efecto dependa del número `brillo`.

#### Pasos
1. Tocá **Ejecutar**: React corta por actualizar sin fin.
2. Cambiá `const ajuste = { brillo: 5 };` por `const brillo = 5;`.
3. En el efecto, cambiá `ajuste.brillo` por `brillo`, y la lista `[ajuste]` por `[brillo]`.
4. Tocá **Ejecutar**. Tiene que decir `1 lectura, brillo 5`.

#### Estado
```
p
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

export default function Cartel() {
  const [lecturas, setLecturas] = useState(0);
  const [nivel, setNivel] = useState(0);
  const ajuste = { brillo: 5 };

  useEffect(() => {
    setNivel(ajuste.brillo);
    setLecturas((l) => l + 1);
  }, [ajuste]);

  return <p>{lecturas} lectura, brillo {nivel}</p>;
}
```

#### Salida esperada
```
── Estado ──
p: 1 lectura, brillo 5
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

export default function Cartel() {
  const [lecturas, setLecturas] = useState(0);
  const [nivel, setNivel] = useState(0);
  const brillo = 5;

  useEffect(() => {
    setNivel(brillo);
    setLecturas((l) => l + 1);
  }, [brillo]);

  return <p>{lecturas} lectura, brillo {nivel}</p>;
}
```

#### Al superarla
El cartel lee su brillo una vez y se queda tranquilo. La Bestia parpadea, sorprendida: uno de sus ojos de estática se apaga.

#### Imagen
- Un cartel monstruoso de neón con ojos de estática y boca de vidrio rajado al final de una avenida; uno de sus ojos se apaga.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) de pie sobre su base flotante, firme.
- Jexa (medusa gigante de luz violeta con borde cian) extiende los tentáculos sobre la avenida; Gheco agarrado del hombro de Vex.

### Micro-misión R03-N09-P2 · Los relojes que se apilan

```meta
lugar: El final de la avenida
personajes: Vex, Gheco, Ohm, la Bestia del Parpadeo
criatura: troll
carta: Truco 2 | un efecto con [modo] corre en cada cambio de modo · sin limpieza, cada vez queda un reloj más · return () => clearInterval(id)
recompensa: xp 15, monedas 3
```

#### Escena
Segundo truco: un cartel con dos modos, **lento** y **normal**, que cuenta destellos. Cada vez que alguien cambia de modo, cuenta **más rápido**: los relojes viejos siguen andando debajo de los nuevos, apilados.

#### Gheco sugiere
El efecto depende de `[modo]`: corre otra vez en cada cambio. Sin limpieza, el reloj viejo **no se apaga**, y se suma al nuevo. El tablero cuenta los **temporizadores** que quedaron andando.

```tsx
useEffect(() => {
  const id = setInterval(…, modo === 'lento' ? 2000 : 1000);
  return () => clearInterval(id);   // ✓ apaga el viejo antes de prender el nuevo
}, [modo]);
```

#### Desafío
Agregale la limpieza al efecto.

#### Pasos
1. Tocá **Ejecutar**: quedan 3 temporizadores andando.
2. Guardá el número del reloj: `const id = setInterval(…);`.
3. Agregá `return () => clearInterval(id);` al final del efecto.
4. Tocá **Ejecutar**. Tiene que quedar `1` temporizador y `3` destellos.

#### Eventos
```
click button "Lento"
click button "Normal"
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

export default function Cartel() {
  const [modo, setModo] = useState<'lento' | 'normal'>('normal');
  const [destellos, setDestellos] = useState(0);

  useEffect(() => {
    setInterval(() => setDestellos((d) => d + 1), modo === 'lento' ? 2000 : 1000);
  }, [modo]);

  return (
    <main>
      <p>{destellos} destellos</p>
      <button onClick={() => setModo('lento')}>Lento</button>
      <button onClick={() => setModo('normal')}>Normal</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: 3 destellos
temporizadores: 1
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

export default function Cartel() {
  const [modo, setModo] = useState<'lento' | 'normal'>('normal');
  const [destellos, setDestellos] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setDestellos((d) => d + 1), modo === 'lento' ? 2000 : 1000);
    return () => clearInterval(id);
  }, [modo]);

  return (
    <main>
      <p>{destellos} destellos</p>
      <button onClick={() => setModo('lento')}>Lento</button>
      <button onClick={() => setModo('normal')}>Normal</button>
    </main>
  );
}
```

#### Al superarla
Los relojes apilados se detienen de a uno, como fichas de dominó, hasta que queda uno solo, el de la marcha correcta. La Bestia se tambalea y se le apaga el otro ojo.

#### Imagen
- Una pila de relojes de neón deteniéndose uno tras otro como fichas de dominó, frente al cartel monstruoso.
- Ohm (robot de latón, un ojo ámbar) junta coraje y barre los relojes apagados.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) con la mano extendida; la Bestia del Parpadeo con los dos ojos apagados; Gheco.

### Micro-misión R03-N09-P3 · El contagio por los hilos

```meta
lugar: Bajo los tentáculos de Jexa
personajes: Vex, Gheco, Jexa, la Bestia del Parpadeo
criatura: troll
carta: Truco 3 | value={{ … }} es un objeto nuevo en cada dibujo · todo lo que lee el contexto se redibuja · useMemo(() => ({ … }), [datos])
recompensa: xp 15, monedas 4
```

#### Escena
Tercer truco: la Bestia se cuelga de los **hilos de Jexa**. Cada vez que su reloj da un tic, el proveedor del tema se redibuja… y **todos** los carteles que leen el tema se encienden otra vez, aunque el tema no cambió.

#### Gheco sugiere
`value={{ tema, cambiar }}` crea un **objeto nuevo** en cada dibujo del proveedor. Para React, el contexto cambió, y redibuja a todas las piezas que lo leen.

Con `useMemo`, el objeto es **el mismo** mientras no cambie el tema:

```tsx
const valor = useMemo(() => ({ tema, cambiar }), [tema, cambiar]);
<TemaContext value={valor}>
```

`cambiar` ya tiene `useCallback`, así que también es siempre la misma.

#### Desafío
Guardá el valor del contexto con `useMemo`.

#### Pasos
1. Tocá **Ejecutar**: `Cartel` se dibujó 4 veces en 3 segundos.
2. En `App`, antes del `return`, agregá `const valor = useMemo(() => ({ tema, cambiar }), [tema, cambiar]);`.
3. En el proveedor, cambiá `value={{ tema, cambiar }}` por `value={valor}`.
4. Agregá `useMemo` al `import`.
5. Tocá **Ejecutar**. `Cartel` se tiene que dibujar `1` vez.

#### Eventos
```
esperar 3000
```

#### Estado
```
.reloj
dibujos Cartel
```

#### Código inicial
```tsx
import { createContext, memo, useCallback, useContext, useEffect, useState } from 'react';

type Tema = { tema: 'dia' | 'noche'; cambiar: () => void };
const TemaContext = createContext<Tema | null>(null);

const Cartel = memo(function Cartel() {
  const valor = useContext(TemaContext);
  return <p>Modo {valor?.tema}</p>;
});

export default function App() {
  const [tema, setTema] = useState<'dia' | 'noche'>('noche');
  const [segundos, setSegundos] = useState(0);
  const cambiar = useCallback(() => setTema((t) => (t === 'dia' ? 'noche' : 'dia')), []);

  useEffect(() => {
    const id = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <TemaContext value={{ tema, cambiar }}>
      <p className="reloj">{segundos} s</p>
      <Cartel />
    </TemaContext>
  );
}
```

#### Salida esperada
```
── Estado ──
.reloj: 3 s
dibujos Cartel: 1
```

#### Solución
```tsx
import { createContext, memo, useCallback, useContext, useEffect, useMemo, useState } from 'react';

type Tema = { tema: 'dia' | 'noche'; cambiar: () => void };
const TemaContext = createContext<Tema | null>(null);

const Cartel = memo(function Cartel() {
  const valor = useContext(TemaContext);
  return <p>Modo {valor?.tema}</p>;
});

export default function App() {
  const [tema, setTema] = useState<'dia' | 'noche'>('noche');
  const [segundos, setSegundos] = useState(0);
  const cambiar = useCallback(() => setTema((t) => (t === 'dia' ? 'noche' : 'dia')), []);

  useEffect(() => {
    const id = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const valor = useMemo(() => ({ tema, cambiar }), [tema, cambiar]);

  return (
    <TemaContext value={valor}>
      <p className="reloj">{segundos} s</p>
      <Cartel />
    </TemaContext>
  );
}
```

#### Al superarla
Los hilos de Jexa dejan de temblar con cada tic. El contagio se corta: los carteles de alrededor, uno por uno, dejan de parpadear. La Bestia, que se había agrandado con cada contagio, se encoge.

#### Imagen
- Los hilos de neón de Jexa, tensos y quietos, sobre una avenida donde los carteles dejan de parpadear uno tras otro.
- La Bestia del Parpadeo encogiéndose, con los ojos apagados y la boca de vidrio rajada.
- Vex (androide de vitral con torso y brazos, chaqueta obsidiana con ribetes cian) con un hilo de luz entre las manos; Gheco sobre el hilo.

### Micro-misión R03-N09-P4 · La avenida en calma

```meta
lugar: El final de la avenida
personajes: Vex, Gheco, Ohm, Jexa, Vatio, la Bestia del Parpadeo
carta: La Bestia, vencida | dependencias con datos simples · relojes con limpieza · key estable · lo que se calcula no es estado
recompensa: xp 30, oro 20
item: Ojo de la Bestia
```

#### Escena
Queda el último cartel de la Bestia, su corazón: el **panel de la avenida**. Tiene una lista de carteles para apagar, un contador de encendidos y un reloj. Y en él, la Bestia escondió **tres** de sus trucos a la vez.

#### Gheco sugiere
Buscá los tres trucos:
1. **El reloj** no tiene limpieza (`return () => clearInterval(id)`): al ocultarlo, sigue andando.
2. **La lista** usa `key={i}`: al apagar un cartel, las notas se mezclan. Usá `key={c.id}`.
3. **`encendidos`** está en un estado que se actualiza con un efecto: es un dato que se **calcula** (`carteles.length`), y con el efecto el panel se dibuja de más.

Arreglalos de a uno y ejecutá después de cada cambio. (El `placeholder` de los campos es el texto gris de ejemplo que se ve mientras están vacíos.)

#### Desafío
Desarmá los tres trucos del panel.

#### Pasos
1. En el efecto de `Reloj`: `const id = setInterval(…)` y `return () => clearInterval(id);`.
2. En el `map` de `Panel`: `(c) =>` y `key={c.id}`.
3. Borrá el estado `encendidos` y su efecto, y escribí `const encendidos = carteles.length;`.
4. Tocá **Ejecutar**. La prueba escribe una nota en el cartel de la Torre, apaga el Puente y oculta el reloj: la nota de la Torre tiene que seguir siendo suya, quedar `2` encendidos, `0` temporizadores, y el panel dibujado solo `3` veces.

#### Eventos
```
escribir #nota-2 revisar
click li:first-child button
esperar 2000
click button "Ocultar el reloj"
esperar 2000
```

#### Estado
```
li
input @value
.encendidos
temporizadores
dibujos Panel
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';

type Cartel = { id: number; nombre: string };

function Reloj() {
  const [segundos, setSegundos] = useState(0);

  useEffect(() => {
    setInterval(() => setSegundos((s) => s + 1), 1000);
  }, []);

  return <p>{segundos} s</p>;
}

export default function Panel() {
  const [carteles, setCarteles] = useState<Cartel[]>([
    { id: 1, nombre: 'Puente' },
    { id: 2, nombre: 'Torre' },
    { id: 3, nombre: 'Plaza' },
  ]);
  const [encendidos, setEncendidos] = useState(0);
  const [conReloj, setConReloj] = useState(true);

  useEffect(() => {
    setEncendidos(carteles.length);
  }, [carteles]);

  return (
    <main>
      {conReloj && <Reloj />}
      <button onClick={() => setConReloj(false)}>Ocultar el reloj</button>
      <ul>
        {carteles.map((c, i) => (
          <li key={i}>
            {c.nombre} <input id={`nota-${c.id}`} placeholder="nota" />{' '}
            <button onClick={() => setCarteles(carteles.filter((x) => x.id !== c.id))}>Apagar</button>
          </li>
        ))}
      </ul>
      <p className="encendidos">Encendidos: {encendidos}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Torre Apagar
li: Plaza Apagar
input @value: revisar
input @value: (vacío)
.encendidos: Encendidos: 2
temporizadores: 0
dibujos Panel: 3
```

#### Solución
```tsx
import { useEffect, useState } from 'react';

type Cartel = { id: number; nombre: string };

function Reloj() {
  const [segundos, setSegundos] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return <p>{segundos} s</p>;
}

export default function Panel() {
  const [carteles, setCarteles] = useState<Cartel[]>([
    { id: 1, nombre: 'Puente' },
    { id: 2, nombre: 'Torre' },
    { id: 3, nombre: 'Plaza' },
  ]);
  const [conReloj, setConReloj] = useState(true);
  const encendidos = carteles.length;

  return (
    <main>
      {conReloj && <Reloj />}
      <button onClick={() => setConReloj(false)}>Ocultar el reloj</button>
      <ul>
        {carteles.map((c) => (
          <li key={c.id}>
            {c.nombre} <input id={`nota-${c.id}`} placeholder="nota" />{' '}
            <button onClick={() => setCarteles(carteles.filter((x) => x.id !== c.id))}>Apagar</button>
          </li>
        ))}
      </ul>
      <p className="encendidos">Encendidos: {encendidos}</p>
    </main>
  );
}
```

#### Al superarla
El reloj se apaga en paz, sin quedar andando en la oscuridad, y cada nota sigue en su cartel. La Bestia del Parpadeo da un último destello, débil, y se queda **quieta**: ya no es un monstruo, es un cartel viejo y cansado, que por fin puede descansar. Ohm se acerca y le pasa la escoba de luz por encima, con cuidado, como quien tapa a alguien que duerme.

Jexa baja despacio sobre la avenida y recoge sus tentáculos. —Lo que corre sin parar, se limpia. Lo que no cambia, no se enciende. Ya lo sabés.

Del fondo del cartel dormido cae algo envuelto en un paño: **dos piernas de vitral**, con las líneas de neón listas para encenderse. Ohm las limpia y se las alcanza. —Las tenía guardadas el Vidriero. Me dijo que eran para la que supiera **cuándo quedarse quieta**.

Vex se baja de la base flotante y, por primera vez, **camina**.

#### Imagen
- Una avenida de noche en calma, con un cartel viejo y quieto al fondo; Vex (androide de vitral celeste y violeta, ahora con torso, brazos y **piernas** de vitral con líneas de neón, chaqueta técnica corta obsidiana con ribetes cian, pelo de fibras de luz violeta, ojos cian) da su primer paso, con la base flotante vacía al lado.
- Ohm (robot bajito de latón, un ojo ámbar, ruedas) con el paño en la mano; Vatio (lince de cristal cachorro) salta alrededor de Vex.
- Jexa (medusa gigante de luz violeta con borde cian) baja sobre la avenida; Gheco aplaude sobre la base flotante vacía.
