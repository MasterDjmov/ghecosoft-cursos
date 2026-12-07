# RAMA R06 · La Torre del Vidriero: los proyectos de Vex

```meta
tipo: tronco
posicion: 6
```

## R06-N01 · Las Runas Gemelas (1): el motor sin pantalla

```meta
tipo: tema
padre: R05-N09
precio: 10
criatura: ogre
temas: react.arquitectura
usa: react.estado, poo.genericos, func.orden-superior
```

### Crónica

La Torre del Vidriero es la más alta de Prismalia: una aguja de vidrio negro que sube entre las nubes de neón. Vex sube por la escalera de caracol, con Vatio adelante y Zus zumbando atrás, hasta que la escalera termina en una **puerta de piedra**, la única piedra de toda la ciudad.

En la puerta hay doce runas talladas, boca abajo, como cartas. Jexa baja un tentáculo y toca una: se da vuelta, brilla un instante (ᚠ) y se vuelve a esconder. —El Vidriero cerraba su taller con un **juego de memoria** —dice—. Cada runa tiene su gemela. Si das vuelta dos iguales, quedan a la vista. Cuando estén todas, la puerta se abre.

Zus se acerca a la puerta, preocupado. —Pero adentro de la puerta no hay ninguna pieza de React. ¡Ni una! ¿Cómo sabe qué runas son gemelas?

—Porque las **reglas** no necesitan pantalla —dice Gheco, pegado a la piedra—. Primero se escribe el **motor**. Después, la pantalla solo lo muestra.

### Objetivos

- **Separar el motor de la pantalla**: tipos y funciones puras, sin una línea de React, que la pantalla solo usa.
- Crear las cartas con `flatMap` (cada runa, dos veces).
- **Mezclar** bien (Fisher-Yates), con el **azar como parámetro** para poder probarlo.
- Escribir funciones que **no tocan** lo que reciben: devuelven una copia.
- Voltear una carta y comprobar un par, como funciones puras.
- Usar el motor desde una pieza con `useState`.

### Antes de empezar

- R03-N05 (Pensar en React) y R03-N06 (`useReducer`, que en el próximo nodo vuelve).
- Las funciones puras se explican en la Feria (JavaScript), R04, y los genéricos (`<T>`) en el Mirador (TypeScript), R03. Acá se usan para armar el corazón de un juego.

### Explicación

#### El motor, sin React
Un proyecto grande se ordena en **capas**. Abajo de todo, el **motor**: los tipos y las reglas del juego, como funciones puras. Arriba, la **pantalla**: las piezas de React que muestran el motor y le pasan lo que hace la gente.

```ts
type Runa = { clave: string; cara: string; nombre: string };

type Carta = {
  id: number;
  clave: string;      // las gemelas comparten la clave
  cara: string;       // lo que se dibuja: 'ᚠ'
  nombre: string;     // lo que lee el lector de pantalla: 'Fehu, la riqueza'
  estado: 'oculta' | 'visible' | 'encontrada';
};
```

¿Por qué separar? Porque un motor puro se **prueba** sin dibujar nada (le das cartas, mirás lo que devuelve) y se **reusa**: el mismo motor sirve para otra pantalla, para tríos en vez de pares, o para otro juego.

#### Crear las cartas: `flatMap`
Cada runa va **dos** veces. `flatMap` es como `map`, pero cada elemento puede devolver **varios** (un arreglo), y los junta todos en uno:

```ts
function crearCartas(runas: readonly Runa[]): Carta[] {
  return runas.flatMap((runa, i): Carta[] => [
    { id: i * 2 + 1, ...runa, estado: 'oculta' },
    { id: i * 2 + 2, ...runa, estado: 'oculta' },
  ]);
}
```

#### Mezclar bien, con el azar como parámetro
```ts
type Azar = () => number;   // un número entre 0 y 1, como Math.random

function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];                          // no toca la original
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));          // uno al azar entre 0 e i
    [copia[i], copia[j]] = [copia[j], copia[i]];     // intercambio
  }
  return copia;
}
```
- Es el **algoritmo de Fisher-Yates**: recorre de atrás para adelante e intercambia cada lugar con uno al azar de los anteriores. Todas las mezclas salen con la misma probabilidad.
- El atajo `lista.sort(() => Math.random() - 0.5)` **no** mezcla parejo, y además **cambia** la lista original.
- `azar` es un **parámetro**: el juego le pasa `Math.random`; una prueba le pasa una función fija (`() => 0.999` deja todo en su lugar) y sabe exactamente qué tiene que salir.
- `readonly T[]` le dice a TypeScript que `mezclar` **no** puede cambiar la lista que recibe.

#### Voltear y comprobar: devolver una copia
```ts
function voltear(cartas: readonly Carta[], id: number): Carta[] {
  return cartas.map((c) => (c.id === id && c.estado === 'oculta' ? { ...c, estado: 'visible' } : c));
}

function comprobar(cartas: readonly Carta[]): Carta[] {
  const visibles = cartas.filter((c) => c.estado === 'visible');
  if (visibles.length < 2) return [...cartas];
  const [a, b] = visibles;
  if (a.clave !== b.clave) return [...cartas];      // un fallo: quedan a la vista
  return cartas.map((c) => (c.estado === 'visible' ? { ...c, estado: 'encontrada' } : c));
}
```
Como en el estado de React (R02), nunca se cambia una carta: se arma una **nueva**. Así la pantalla puede guardar el resultado con `setCartas` y React ve el cambio.

### Código de ejemplo

```tsx
import { useState } from 'react';

type Runa = { clave: string; cara: string; nombre: string };
type Carta = Runa & { id: number; estado: 'oculta' | 'visible' | 'encontrada' };
type Azar = () => number;

const RUNAS: Runa[] = [
  { clave: 'fehu', cara: 'ᚠ', nombre: 'Fehu, la riqueza' },
  { clave: 'uruz', cara: 'ᚢ', nombre: 'Uruz, la fuerza' },
  { clave: 'ansuz', cara: 'ᚨ', nombre: 'Ansuz, la voz' },
];

function crearCartas(runas: readonly Runa[]): Carta[] {
  return runas.flatMap((runa, i): Carta[] => [
    { id: i * 2 + 1, ...runa, estado: 'oculta' },
    { id: i * 2 + 2, ...runa, estado: 'oculta' },
  ]);
}

function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function voltear(cartas: readonly Carta[], id: number): Carta[] {
  return cartas.map((c) => (c.id === id && c.estado === 'oculta' ? { ...c, estado: 'visible' } : c));
}

function comprobar(cartas: readonly Carta[]): Carta[] {
  const visibles = cartas.filter((c) => c.estado === 'visible');
  if (visibles.length < 2) return [...cartas];
  const [a, b] = visibles;
  if (a.clave !== b.clave) return [...cartas];
  return cartas.map((c) => (c.estado === 'visible' ? { ...c, estado: 'encontrada' } : c));
}

export default function Puerta() {
  const [cartas, setCartas] = useState(() => mezclar(crearCartas(RUNAS), Math.random));

  return (
    <div className="muro">
      {cartas.map((c) => (
        <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
          onClick={() => setCartas((actual) => comprobar(voltear(actual, c.id)))}>
          {c.estado === 'oculta' ? '?' : c.cara}
        </button>
      ))}
    </div>
  );
}
```

Tocá **Ejecutar** y jugá. Todavía falta mucho: un fallo queda a la vista para siempre (se arregla con el reloj, en el nodo 3).

### ¿Para qué sirve?

Separar el motor de la pantalla es la forma de armar cualquier app que crece: un juego, un carrito de compras, un sistema de turnos. Las reglas quedan en un solo lugar, se prueban solas, y la pantalla se puede cambiar (o pasar a React Native, en el Muelle) sin tocarlas.

### Errores habituales

**Ogro: cambiar lo que se recibe.** Una función que mezcla o voltea **sobre** la lista que le pasaron cambia la del que la llamó, y React no ve el cambio. Copiá primero (`[...lista]`, `{ ...carta }`).

**`sort(() => Math.random() - 0.5)`.** No mezcla parejo y cambia la original. Fisher-Yates.

**`Math.random` adentro del motor.** No se puede probar: cada vez sale distinto. El azar entra como parámetro.

**Comparar por `id`.** Las gemelas tienen distinto `id`; lo que comparten es la `clave`.

### Referencias

- [Mezcla de Fisher-Yates](https://es.wikipedia.org/wiki/Algoritmo_de_Fisher-Yates) (Wikipedia, en castellano).
- [Array.prototype.flatMap](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Global_Objects/Array/flatMap) (MDN, en castellano).
- [Mantener los componentes puros](https://es.react.dev/learn/keeping-components-pure) (en castellano).

### Micro-misión R06-N01-P1 · Cada runa, dos veces

```meta
lugar: La puerta de piedra de la Torre
personajes: Vex, Gheco, Jexa
carta: flatMap | lista.flatMap((x): T[] => [a, b]) · cada elemento devuelve varios y se juntan en uno
recompensa: xp 10, oro 10
```

#### Escena
La puerta tiene tres runas distintas, pero el juego necesita **dos** de cada una. Jexa le pide a Vex que arme las cartas.

#### Gheco sugiere
`flatMap` es como `map`, pero cada runa puede devolver **varias** cartas, y se juntan todas en una sola lista:

```ts
return runas.flatMap((runa, i): Carta[] => [
  { id: i * 2 + 1, ...runa, estado: 'oculta' },
  { id: i * 2 + 2, ...runa, estado: 'oculta' },
]);
```

El `: Carta[]` del medio le dice a TypeScript qué devuelve cada vuelta.

#### Desafío
Escribí `crearCartas`.

#### Pasos
1. En `crearCartas`, cambiá `return [];` por el `return runas.flatMap(…)` de arriba.
2. Tocá **Ejecutar**. Tienen que aparecer `6` cartas, de a pares.

#### Estado
```
li #
li
```

#### Código inicial
```tsx
type Runa = { clave: string; cara: string; nombre: string };
type Carta = Runa & { id: number; estado: 'oculta' | 'visible' | 'encontrada' };

const RUNAS: Runa[] = [
  { clave: 'fehu', cara: 'ᚠ', nombre: 'Fehu, la riqueza' },
  { clave: 'uruz', cara: 'ᚢ', nombre: 'Uruz, la fuerza' },
  { clave: 'ansuz', cara: 'ᚨ', nombre: 'Ansuz, la voz' },
];

function crearCartas(runas: readonly Runa[]): Carta[] {
  return [];
}

export default function Puerta() {
  const cartas = crearCartas(RUNAS);
  return (
    <ul>
      {cartas.map((c) => <li key={c.id}>{c.id} {c.cara} {c.estado}</li>)}
    </ul>
  );
}
```

#### Salida esperada
```
── Estado ──
li #: 6
li: 1 ᚠ oculta
li: 2 ᚠ oculta
li: 3 ᚢ oculta
li: 4 ᚢ oculta
li: 5 ᚨ oculta
li: 6 ᚨ oculta
```

#### Solución
```tsx
type Runa = { clave: string; cara: string; nombre: string };
type Carta = Runa & { id: number; estado: 'oculta' | 'visible' | 'encontrada' };

const RUNAS: Runa[] = [
  { clave: 'fehu', cara: 'ᚠ', nombre: 'Fehu, la riqueza' },
  { clave: 'uruz', cara: 'ᚢ', nombre: 'Uruz, la fuerza' },
  { clave: 'ansuz', cara: 'ᚨ', nombre: 'Ansuz, la voz' },
];

function crearCartas(runas: readonly Runa[]): Carta[] {
  return runas.flatMap((runa, i): Carta[] => [
    { id: i * 2 + 1, ...runa, estado: 'oculta' },
    { id: i * 2 + 2, ...runa, estado: 'oculta' },
  ]);
}

export default function Puerta() {
  const cartas = crearCartas(RUNAS);
  return (
    <ul>
      {cartas.map((c) => <li key={c.id}>{c.id} {c.cara} {c.estado}</li>)}
    </ul>
  );
}
```

#### Al superarla
En la puerta de piedra aparecen seis runas talladas, en fila, de a pares. Jexa asiente: —Cada una con su gemela. Ahora hay que esconderlas.

#### Imagen
- Una puerta de piedra en lo alto de una torre de vidrio negro, con seis runas talladas en fila (ᚠ ᚠ ᚢ ᚢ ᚨ ᚨ) que brillan cian.
- Jexa (medusa gigante de luz violeta con borde cian) con un tentáculo sobre la puerta.
- Vex (androide de vitral con todas las líneas de neón del traje encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian), Vatio, Zus y Gheco en la escalera de caracol.

### Micro-misión R06-N01-P2 · El azar en la mano

```meta
lugar: La puerta de piedra de la Torre
personajes: Vex, Gheco, Zus
carta: El azar como parámetro | mezclar(lista, azar) · el juego pasa Math.random · una prueba pasa una función fija y sabe qué sale
recompensa: xp 10, oro 10
```

#### Escena
Zus quiere **anotar** cómo queda la puerta después de mezclar, para revisar que las reglas anden. Pero cada vez que mezcla, sale distinto: `mezclar` usa `Math.random` adentro.

#### Gheco sugiere
El azar entra como **parámetro**. El juego le pasa `Math.random`; Zus le pasa una función fija y sabe qué tiene que salir:

```ts
type Azar = () => number;

function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  …
  const j = Math.floor(azar() * (i + 1));
```

#### Desafío
Hacé que `mezclar` reciba el azar.

#### Pasos
1. Tocá **Ejecutar**: el código no compila, porque `Puerta` ya le pasa el azar a `mezclar` y `mezclar` no lo recibe.
2. Agregale a `mezclar` el parámetro `azar: Azar`.
3. Cambiá `Math.random()` por `azar()`.
4. Tocá **Ejecutar**. Con el azar fijo de Zus, el orden tiene que ser siempre el mismo.

#### Estado
```
p
```

#### Código inicial
```tsx
type Azar = () => number;

function mezclar<T>(lista: readonly T[]): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

const azarDeZus: Azar = () => 0;

export default function Puerta() {
  const ids = mezclar([1, 2, 3, 4, 5, 6], azarDeZus);
  return <p>{ids.join(' ')}</p>;
}
```

#### Salida esperada
```
── Estado ──
p: 2 3 4 5 6 1
```

#### Solución
```tsx
type Azar = () => number;

function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

const azarDeZus: Azar = () => 0;

export default function Puerta() {
  const ids = mezclar([1, 2, 3, 4, 5, 6], azarDeZus);
  return <p>{ids.join(' ')}</p>;
}
```

#### Al superarla
Zus mezcla una vez, y otra, y otra: siempre *2 3 4 5 6 1*. Anota en su libreta, feliz: —¡Ahora sí! Un azar que se deja revisar.

#### Imagen
- Seis runas de luz flotando delante de la puerta de piedra, ordenadas siempre igual.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) anota en una libreta de luz, contento.
- Vex (androide de vitral con todas las líneas de neón encendidas, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N01-P3 · La lista que cambió sola

```meta
lugar: La puerta de piedra de la Torre
personajes: Vex, Gheco, Zus
criatura: ogre
carta: No tocar lo que se recibe | const copia = [...lista] · readonly T[] · el que llama sigue teniendo su lista
recompensa: xp 15, monedas 3
```

#### Escena
Zus guardó el orden **original** de las runas para compararlo después. Mezcla… y su lista original también quedó mezclada. —¡Me la cambiaron! —zumba—. ¡Yo no la toqué!

#### Gheco sugiere
Esta versión de `mezclar` intercambia **sobre** la lista que recibe. Copiala primero, y marcá la entrada como `readonly` para que TypeScript no te deje cambiarla:

```ts
function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];
  // … el resto, sobre `copia`
  return copia;
}
```

#### Desafío
Hacé que `mezclar` no toque la lista original.

#### Pasos
1. Tocá **Ejecutar**: el original salió mezclado.
2. Cambiá `lista: T[]` por `lista: readonly T[]`. Mirá el error de TypeScript: no deja intercambiar sobre `lista`.
3. Agregá `const copia = [...lista];` al principio, y cambiá `lista` por `copia` en el intercambio y en el `return`.
4. Tocá **Ejecutar**. El original tiene que seguir en orden.

#### Estado
```
.original
.mezcla
```

#### Código inicial
```tsx
type Azar = () => number;

function mezclar<T>(lista: T[], azar: Azar): T[] {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
}

const original = [1, 2, 3, 4, 5, 6];
const mezcla = mezclar(original, () => 0);

export default function Puerta() {
  return (
    <main>
      <p className="original">Original: {original.join(' ')}</p>
      <p className="mezcla">Mezcla: {mezcla.join(' ')}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.original: Original: 1 2 3 4 5 6
.mezcla: Mezcla: 2 3 4 5 6 1
```

#### Solución
```tsx
type Azar = () => number;

function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

const original = [1, 2, 3, 4, 5, 6];
const mezcla = mezclar(original, () => 0);

export default function Puerta() {
  return (
    <main>
      <p className="original">Original: {original.join(' ')}</p>
      <p className="mezcla">Mezcla: {mezcla.join(' ')}</p>
    </main>
  );
}
```

#### Al superarla
La lista de Zus queda en su orden, y la mezcla, en la suya. Zus las mira una al lado de la otra y se calma: —Cada uno con lo suyo. Así me gusta.

#### Imagen
- Dos filas de runas de luz: una ordenada (la de Zus) y otra mezclada; un ogro de estática se resbala entre las dos.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) abraza su libreta.
- Vex (androide de vitral con todas las líneas de neón encendidas, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N01-P4 · Dar vuelta una runa

```meta
lugar: La puerta de piedra de la Torre
personajes: Vex, Gheco, Jexa
carta: voltear | cartas.map((c) => c.id === id && c.estado === 'oculta' ? { ...c, estado: 'visible' } : c) · solo se da vuelta una oculta
recompensa: xp 15, monedas 3
```

#### Escena
Jexa le explica la regla más simple: tocar una runa la da vuelta. Pero solo si está **oculta**: una runa ya encontrada no se vuelve a tocar. La función `voltear` de Vex da vuelta cualquiera, hasta las encontradas.

#### Gheco sugiere
Agregale la condición: solo se da vuelta si estaba oculta.

```ts
c.id === id && c.estado === 'oculta' ? { ...c, estado: 'visible' } : c
```

#### Desafío
Hacé que `voltear` no toque las runas encontradas.

#### Pasos
1. Tocá **Ejecutar**: la carta 3, que estaba encontrada, quedó visible.
2. En `voltear`, agregá `&& c.estado === 'oculta'` a la condición.
3. Tocá **Ejecutar**.

#### Estado
```
li
```

#### Código inicial
```tsx
type Carta = { id: number; clave: string; estado: 'oculta' | 'visible' | 'encontrada' };

function voltear(cartas: readonly Carta[], id: number): Carta[] {
  return cartas.map((c) => (c.id === id ? { ...c, estado: 'visible' } : c));
}

const inicio: Carta[] = [
  { id: 1, clave: 'fehu', estado: 'oculta' },
  { id: 2, clave: 'fehu', estado: 'oculta' },
  { id: 3, clave: 'uruz', estado: 'encontrada' },
  { id: 4, clave: 'uruz', estado: 'encontrada' },
];

export default function Puerta() {
  const cartas = voltear(voltear(inicio, 1), 3);
  return <ul>{cartas.map((c) => <li key={c.id}>{c.id} {c.estado}</li>)}</ul>;
}
```

#### Salida esperada
```
── Estado ──
li: 1 visible
li: 2 oculta
li: 3 encontrada
li: 4 encontrada
```

#### Solución
```tsx
type Carta = { id: number; clave: string; estado: 'oculta' | 'visible' | 'encontrada' };

function voltear(cartas: readonly Carta[], id: number): Carta[] {
  return cartas.map((c) => (c.id === id && c.estado === 'oculta' ? { ...c, estado: 'visible' } : c));
}

const inicio: Carta[] = [
  { id: 1, clave: 'fehu', estado: 'oculta' },
  { id: 2, clave: 'fehu', estado: 'oculta' },
  { id: 3, clave: 'uruz', estado: 'encontrada' },
  { id: 4, clave: 'uruz', estado: 'encontrada' },
];

export default function Puerta() {
  const cartas = voltear(voltear(inicio, 1), 3);
  return <ul>{cartas.map((c) => <li key={c.id}>{c.id} {c.estado}</li>)}</ul>;
}
```

#### Al superarla
Vex toca la runa 1 y se da vuelta, brillando. Toca la 3, que ya estaba encontrada, y la runa ni se mueve. —Las que ya están, ya están —dice Jexa.

#### Imagen
- La puerta de piedra con una runa dada vuelta (brillando ᚠ) y dos runas encontradas, quietas y doradas.
- Jexa (medusa gigante de luz violeta con borde cian) observa.
- Vex (androide de vitral con todas las líneas de neón encendidas, chaqueta obsidiana con ribetes cian) con un dedo en la runa; Gheco.

### Micro-misión R06-N01-P5 · Las gemelas se reconocen

```meta
lugar: La puerta de piedra de la Torre
personajes: Vex, Gheco, Zus
carta: comprobar | dos visibles con la misma clave → encontradas · si no, un fallo: quedan a la vista · se compara la clave, no el id
recompensa: xp 15, monedas 4
```

#### Escena
Vex da vuelta las dos runas ᚠ… y no pasa nada: siguen visibles, como si no fueran gemelas. Zus revisa la función `comprobar` y encuentra el problema: compara los **números** de las cartas.

#### Gheco sugiere
Las gemelas tienen **distinto** `id` (1 y 2): lo que comparten es la **clave**.

```ts
if (a.clave !== b.clave) return [...cartas];
```

#### Desafío
Arreglá `comprobar`.

#### Pasos
1. Tocá **Ejecutar**: el par de ᚠ no quedó encontrado.
2. En `comprobar`, cambiá `a.id !== b.id` por `a.clave !== b.clave`.
3. Tocá **Ejecutar**. El par tiene que quedar encontrado, y el fallo, a la vista.

#### Estado
```
.par
.fallo
```

#### Código inicial
```tsx
type Carta = { id: number; clave: string; estado: 'oculta' | 'visible' | 'encontrada' };

function comprobar(cartas: readonly Carta[]): Carta[] {
  const visibles = cartas.filter((c) => c.estado === 'visible');
  if (visibles.length < 2) return [...cartas];
  const [a, b] = visibles;
  if (a.id !== b.id) return [...cartas];
  return cartas.map((c) => (c.estado === 'visible' ? { ...c, estado: 'encontrada' } : c));
}

const par: Carta[] = [
  { id: 1, clave: 'fehu', estado: 'visible' },
  { id: 2, clave: 'fehu', estado: 'visible' },
];

const fallo: Carta[] = [
  { id: 1, clave: 'fehu', estado: 'visible' },
  { id: 3, clave: 'uruz', estado: 'visible' },
];

const estados = (cartas: Carta[]) => cartas.map((c) => c.estado).join(', ');

export default function Puerta() {
  return (
    <main>
      <p className="par">Par: {estados(comprobar(par))}</p>
      <p className="fallo">Fallo: {estados(comprobar(fallo))}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.par: Par: encontrada, encontrada
.fallo: Fallo: visible, visible
```

#### Solución
```tsx
type Carta = { id: number; clave: string; estado: 'oculta' | 'visible' | 'encontrada' };

function comprobar(cartas: readonly Carta[]): Carta[] {
  const visibles = cartas.filter((c) => c.estado === 'visible');
  if (visibles.length < 2) return [...cartas];
  const [a, b] = visibles;
  if (a.clave !== b.clave) return [...cartas];
  return cartas.map((c) => (c.estado === 'visible' ? { ...c, estado: 'encontrada' } : c));
}

const par: Carta[] = [
  { id: 1, clave: 'fehu', estado: 'visible' },
  { id: 2, clave: 'fehu', estado: 'visible' },
];

const fallo: Carta[] = [
  { id: 1, clave: 'fehu', estado: 'visible' },
  { id: 3, clave: 'uruz', estado: 'visible' },
];

const estados = (cartas: Carta[]) => cartas.map((c) => c.estado).join(', ');

export default function Puerta() {
  return (
    <main>
      <p className="par">Par: {estados(comprobar(par))}</p>
      <p className="fallo">Fallo: {estados(comprobar(fallo))}</p>
    </main>
  );
}
```

#### Al superarla
Las dos ᚠ se reconocen y se quedan brillando, doradas. La ᚠ y la ᚢ, que no son gemelas, siguen a la vista, esperando que alguien las esconda. —Eso va a hacer el reloj —dice Gheco—. Pero eso es para más adelante.

#### Imagen
- Dos runas ᚠ doradas, unidas por un hilo de luz; al lado, una ᚠ y una ᚢ que no se tocan.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) anota *clave, no número*.
- Vex (androide de vitral con todas las líneas de neón encendidas, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N01-P6 · La puerta que se deja jugar

```meta
lugar: La puerta de piedra de la Torre
personajes: Vex, Gheco, Jexa, Zus, Vatio
carta: Motor y pantalla | useState(() => mezclar(crearCartas(RUNAS), azar)) · onClick: setCartas((c) => comprobar(voltear(c, id)))
recompensa: xp 20, oro 15
```

#### Escena
El motor está listo. Falta lo último: que la puerta **se deje jugar**. Cada runa, un botón; tocarla, voltear y comprobar.

#### Gheco sugiere
La pantalla solo usa el motor:
- el estado empieza con las cartas creadas y mezcladas (con una **función**, para que se mezclen **una** vez):
  ```tsx
  const [cartas, setCartas] = useState(() => mezclar(crearCartas(RUNAS), azar));
  ```
- al tocar una carta: `setCartas((actual) => comprobar(voltear(actual, c.id)))`.

Para poder revisarlo, la puerta usa el azar fijo `() => 0.999`, que deja las cartas en orden.

#### Desafío
Conectá la puerta con el motor.

#### Pasos
1. Importá `useState` y cambiá `const cartas = crearCartas(RUNAS);` por el `useState` de arriba.
2. En el botón, agregá el `onClick` que voltea y comprueba.
3. Tocá **Ejecutar**. Se tocan las cartas 1 y 2 (un par) y después la 3 y la 5 (un fallo).

#### Eventos
```
click button "Carta 1"
click button "Carta 2"
click button "Carta 3"
click button "Carta 5"
```

#### Estado
```
.encontrada #
.visible #
.oculta #
```

#### Código inicial
```tsx
type Runa = { clave: string; cara: string; nombre: string };
type Carta = Runa & { id: number; estado: 'oculta' | 'visible' | 'encontrada' };
type Azar = () => number;

const RUNAS: Runa[] = [
  { clave: 'fehu', cara: 'ᚠ', nombre: 'Fehu, la riqueza' },
  { clave: 'uruz', cara: 'ᚢ', nombre: 'Uruz, la fuerza' },
  { clave: 'ansuz', cara: 'ᚨ', nombre: 'Ansuz, la voz' },
];

function crearCartas(runas: readonly Runa[]): Carta[] {
  return runas.flatMap((runa, i): Carta[] => [
    { id: i * 2 + 1, ...runa, estado: 'oculta' },
    { id: i * 2 + 2, ...runa, estado: 'oculta' },
  ]);
}

function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function voltear(cartas: readonly Carta[], id: number): Carta[] {
  return cartas.map((c) => (c.id === id && c.estado === 'oculta' ? { ...c, estado: 'visible' } : c));
}

function comprobar(cartas: readonly Carta[]): Carta[] {
  const visibles = cartas.filter((c) => c.estado === 'visible');
  if (visibles.length < 2) return [...cartas];
  const [a, b] = visibles;
  if (a.clave !== b.clave) return [...cartas];
  return cartas.map((c) => (c.estado === 'visible' ? { ...c, estado: 'encontrada' } : c));
}

const azar: Azar = () => 0.999;

export default function Puerta() {
  const cartas = crearCartas(RUNAS);

  return (
    <div className="muro">
      {cartas.map((c) => (
        <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}>
          {c.estado === 'oculta' ? '?' : c.cara}
        </button>
      ))}
    </div>
  );
}
```

#### Salida esperada
```
── Estado ──
.encontrada #: 2
.visible #: 2
.oculta #: 2
```

#### Solución
```tsx
import { useState } from 'react';

type Runa = { clave: string; cara: string; nombre: string };
type Carta = Runa & { id: number; estado: 'oculta' | 'visible' | 'encontrada' };
type Azar = () => number;

const RUNAS: Runa[] = [
  { clave: 'fehu', cara: 'ᚠ', nombre: 'Fehu, la riqueza' },
  { clave: 'uruz', cara: 'ᚢ', nombre: 'Uruz, la fuerza' },
  { clave: 'ansuz', cara: 'ᚨ', nombre: 'Ansuz, la voz' },
];

function crearCartas(runas: readonly Runa[]): Carta[] {
  return runas.flatMap((runa, i): Carta[] => [
    { id: i * 2 + 1, ...runa, estado: 'oculta' },
    { id: i * 2 + 2, ...runa, estado: 'oculta' },
  ]);
}

function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function voltear(cartas: readonly Carta[], id: number): Carta[] {
  return cartas.map((c) => (c.id === id && c.estado === 'oculta' ? { ...c, estado: 'visible' } : c));
}

function comprobar(cartas: readonly Carta[]): Carta[] {
  const visibles = cartas.filter((c) => c.estado === 'visible');
  if (visibles.length < 2) return [...cartas];
  const [a, b] = visibles;
  if (a.clave !== b.clave) return [...cartas];
  return cartas.map((c) => (c.estado === 'visible' ? { ...c, estado: 'encontrada' } : c));
}

const azar: Azar = () => 0.999;

export default function Puerta() {
  const [cartas, setCartas] = useState(() => mezclar(crearCartas(RUNAS), azar));

  return (
    <div className="muro">
      {cartas.map((c) => (
        <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
          onClick={() => setCartas((actual) => comprobar(voltear(actual, c.id)))}>
          {c.estado === 'oculta' ? '?' : c.cara}
        </button>
      ))}
    </div>
  );
}
```

#### Al superarla
La puerta se deja jugar: dos ᚠ quedan doradas, y una ᚢ y una ᚨ se quedan mirando, a la vista, sin saber qué hacer. Vatio les gruñe, impaciente. —Todavía no hay reloj que las esconda —dice Jexa—, ni reglas para cuando alguien toca una tercera. El motor de verdad necesita **todas** las reglas en un solo lugar.

#### Imagen
- La puerta de piedra con seis runas: dos ᚠ doradas, una ᚢ y una ᚨ dadas vuelta, y dos ocultas.
- Vatio (lince de cristal con vetas celestes) les gruñe a las runas; Zus anota.
- Vex (androide de vitral con todas las líneas de neón encendidas, chaqueta obsidiana con ribetes cian), Jexa (medusa gigante de luz violeta) y Gheco.
