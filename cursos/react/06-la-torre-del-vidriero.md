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

El `: Carta[]` del medio le dice a TypeScript qué devuelve cada vuelta. En el archivo también aparece `readonly` («solo lectura»): una lista `readonly` no se puede cambiar, solo leer.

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
El azar entra como **parámetro**. El juego le pasa `Math.random` (da un número al azar entre 0 y 1); Zus le pasa una función fija y sabe qué tiene que salir:

```ts
type Azar = () => number;

function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  …
  const j = Math.floor(azar() * (i + 1));
```
- `Math.floor` redondea **para abajo**: `Math.floor(2.9)` da `2`.
- `mezclar<T>` es una función **genérica**: `T` quiere decir «cualquier tipo, pero el mismo en todos lados». Si le pasás cartas, devuelve cartas.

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

## R06-N02 · Las Runas Gemelas (2): todas las reglas en un reducer

```meta
tipo: tema
padre: R06-N01
precio: 10
criatura: goblin
temas: react.reducer
usa: react.arquitectura, react.estado
```

### Crónica

La puerta se deja jugar, pero hace trampa: si Vex toca una tercera runa mientras dos no coinciden, la puerta la da vuelta igual; si gana, nadie se entera; y nadie lleva la cuenta de los movimientos. Zus da vueltas alrededor de la puerta, mareado. —¡Las reglas están desparramadas! Una en un botón, otra en una función, otra en ningún lado.

Jexa enrolla un tentáculo y lo apoya sobre la piedra. —En la Central del tranvía aprendiste a poner **todas** las reglas en un solo lugar —le recuerda a Vex—. Un reducer. Acá es lo mismo, pero para un juego entero.

### Objetivos

- Guardar **todo** el juego en un solo objeto: las cartas, las elegidas, los movimientos, el tiempo y la **fase**.
- Escribir las acciones como una **unión discriminada** (`{ tipo: 'voltear'; id }`, `{ tipo: 'ocultar' }`…).
- Poner **todas** las reglas en el reducer, en orden, devolviendo **el mismo** objeto cuando no hay nada que hacer.
- Crear el estado inicial **una sola vez** con el tercer argumento de `useReducer`.
- **Derivar** lo que se muestra (el aviso, los pares) en vez de guardarlo.

### Antes de empezar

- R03-N06 (`useReducer`: acciones y un reducer puro) y R06-N01 (el motor).
- En estas micro-misiones el motor del nodo anterior está en otro archivo, `runas.ts`, y se importa: `import { RUNAS, crearCartas, mezclar, marcar } from './runas'`. Con solo dos runas, para que el juego sea corto.

### Explicación

#### El juego, en un solo objeto
```ts
type Fase = 'esperando' | 'jugando' | 'ganado';

type Juego = {
  cartas: Carta[];
  elegidas: number[];      // las cartas dadas vuelta en este turno (sus id)
  movimientos: number;     // un movimiento = un par dado vuelta
  segundos: number;
  fase: Fase;
};
```

#### Las acciones: una unión discriminada
```ts
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' }                  // después de un fallo
  | { tipo: 'tic' }                      // pasó un segundo
  | { tipo: 'reiniciar'; cartas: Carta[] };
```
Cada acción tiene un `tipo` distinto. En el `switch`, TypeScript sabe qué tiene cada una: en `case 'voltear'`, `accion.id` existe; en `case 'tic'`, no. Y si el botón despacha una acción que no está en la unión, no compila.

#### Las reglas de `voltear`, en orden
1. Si ya se ganó, o si hay **dos** a la vista esperando ocultarse → nada (`return j`).
2. Si la carta no está oculta → nada.
3. Se da vuelta. Si es la primera del par, sigue la partida.
4. Par completo: suma un movimiento. ¿Misma clave? → `encontrada`. Si no, quedan a la vista hasta `ocultar`.
5. Si ya no quedan ocultas → `fase: 'ganado'`.

Devolver **el mismo** `j` cuando no hay nada que hacer le dice a React que no cambió nada: ni siquiera vuelve a dibujar.

#### El estado inicial, una sola vez
```tsx
const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(RUNAS), azar)));
```
Con el **tercer** argumento (una función), React crea el juego **una vez**. Si escribieras `useReducer(reducer, nuevoJuego(mezclar(…)))`, el mazo se mezclaría en **cada** dibujo (y se tiraría), igual que con `useState(() => …)`.

#### Derivar, no guardar
El aviso («1 de 2 pares», «¡La puerta se abre!») **no** va en el juego: se calcula de él en cada dibujo. Guardarlo aparte sería abrirle la puerta a que se contradigan (como el Gemelo de Espejo).

### Código de ejemplo

```tsx
import { useReducer } from 'react';

type Runa = { clave: string; cara: string; nombre: string };
type EstadoCarta = 'oculta' | 'visible' | 'encontrada';
type Carta = Runa & { id: number; estado: EstadoCarta };
type Azar = () => number;

const RUNAS: Runa[] = [
  { clave: 'fehu', cara: 'ᚠ', nombre: 'Fehu, la riqueza' },
  { clave: 'uruz', cara: 'ᚢ', nombre: 'Uruz, la fuerza' },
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

function marcar(cartas: readonly Carta[], ids: readonly number[], estado: EstadoCarta): Carta[] {
  return cartas.map((c) => (ids.includes(c.id) ? { ...c, estado } : c));
}

type Fase = 'esperando' | 'jugando' | 'ganado';
type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' }
  | { tipo: 'tic' }
  | { tipo: 'reiniciar'; cartas: Carta[] };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      if (j.fase === 'ganado') return j;
      if (j.elegidas.length >= 2) return j;
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      const encontradas = marcar(cartas, elegidas, 'encontrada');
      const gano = encontradas.every((c) => c.estado === 'encontrada');
      return { ...j, cartas: encontradas, elegidas: [], movimientos, fase: gano ? 'ganado' : 'jugando' };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
    case 'tic':
      return j.fase === 'jugando' ? { ...j, segundos: j.segundos + 1 } : j;
    case 'reiniciar':
      return nuevoJuego(accion.cartas);
  }
}

const azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(RUNAS), azar)));

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
            onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
      <button onClick={() => despachar({ tipo: 'ocultar' })}>Ocultar</button>
      <button onClick={() => despachar({ tipo: 'tic' })}>Tic</button>
      <button onClick={() => despachar({ tipo: 'reiniciar', cartas: mezclar(crearCartas(RUNAS), azar) })}>Reiniciar</button>
      <p className="fase">Fase: {juego.fase}</p>
      <p className="movimientos">Movimientos: {juego.movimientos}</p>
      <p className="segundos">Segundos: {juego.segundos}</p>
    </main>
  );
}
```

El ejemplo trae el motor adentro, para poder ejecutarlo solo; en las micro-misiones está aparte, en `runas.ts`. Los botones *Ocultar* y *Tic* son de prueba: en el próximo nodo los reemplazan dos relojes.

### ¿Para qué sirve?

Cualquier cosa con muchas reglas que dependen unas de otras (un juego, un carrito con descuentos, un formulario de varios pasos) se ordena así: un objeto con todo el estado, una lista cerrada de acciones y una función que decide. Se lee de arriba abajo, se prueba sin pantalla y no se le escapa ninguna regla.

### Errores habituales

**La tercera carta.** Sin la regla 1, se puede tocar otra runa mientras dos no coinciden.

**Goblin: una acción que no está en la unión.** `despachar({ tipo: 'ocultar' })` no compila si `'ocultar'` no está en `Accion`.

**Cambiar `j` en vez de devolver uno nuevo.** `j.movimientos++` no lo ve React. Siempre `{ ...j, … }`.

**El mazo que se mezcla en cada dibujo.** El estado inicial va con la función del tercer argumento.

**Guardar el aviso.** Se calcula del juego.

### Referencias

- [Extraer la lógica de estado en un reducer](https://es.react.dev/learn/extracting-state-logic-into-a-reducer) (en castellano).
- [useReducer: evitar recrear el estado inicial](https://es.react.dev/reference/react/useReducer#avoiding-recreating-the-initial-state) (en castellano).

### Micro-misión R06-N02-P1 · La primera regla

```meta
lugar: La puerta de piedra de la Torre
personajes: Vex, Gheco, Jexa
carta: El juego en un objeto | useReducer(reducer, undefined, () => nuevoJuego(…)) · el estado inicial, una vez · case 'voltear': devolver uno nuevo
recompensa: xp 10, oro 10
```

#### Escena
Jexa le muestra a Vex el esqueleto del juego: el tipo `Juego`, la acción `voltear` y un reducer que todavía no hace nada. Tocar una runa no la da vuelta.

#### Gheco sugiere
En `case 'voltear'`: buscá la carta, y si no está oculta, devolvé `j`. Si está, devolvé un juego **nuevo** con la carta visible, su `id` en `elegidas` y la fase en `'jugando'`:

```ts
const carta = j.cartas.find((c) => c.id === accion.id);
if (!carta || carta.estado !== 'oculta') return j;
const elegidas = [...j.elegidas, carta.id];
const cartas = marcar(j.cartas, [carta.id], 'visible');
return { ...j, cartas, elegidas, fase: 'jugando' };
```

#### Desafío
Escribí el caso `voltear`.

#### Pasos
1. En `case 'voltear'`, cambiá `return j;` por las líneas de arriba.
2. Tocá **Ejecutar**. Al tocar la carta 1, tiene que quedar visible y la fase en `jugando`.

#### Archivos
runas.ts
```tsx
export type Runa = { clave: string; cara: string; nombre: string };
export type EstadoCarta = 'oculta' | 'visible' | 'encontrada';
export type Carta = Runa & { id: number; estado: EstadoCarta };
export type Azar = () => number;

export const RUNAS: Runa[] = [
  { clave: 'fehu', cara: 'ᚠ', nombre: 'Fehu, la riqueza' },
  { clave: 'uruz', cara: 'ᚢ', nombre: 'Uruz, la fuerza' },
];

export function crearCartas(runas: readonly Runa[]): Carta[] {
  return runas.flatMap((runa, i): Carta[] => [
    { id: i * 2 + 1, ...runa, estado: 'oculta' },
    { id: i * 2 + 2, ...runa, estado: 'oculta' },
  ]);
}

export function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function marcar(cartas: readonly Carta[], ids: readonly number[], estado: EstadoCarta): Carta[] {
  return cartas.map((c) => (ids.includes(c.id) ? { ...c, estado } : c));
}
```

#### Eventos
```
click button "Carta 1"
```

#### Estado
```
.fase
.visible #
```

#### Código inicial
```tsx
import { useReducer } from 'react';
import { RUNAS, crearCartas, mezclar, marcar, type Carta } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion = { tipo: 'voltear'; id: number };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      // Dar vuelta la carta accion.id
      return j;
    }
  }
}

const azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(RUNAS), azar)));

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
            onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
      <p className="fase">Fase: {juego.fase}</p>
      <p className="movimientos">Movimientos: {juego.movimientos}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.fase: Fase: jugando
.visible #: 1
```

#### Solución
```tsx
import { useReducer } from 'react';
import { RUNAS, crearCartas, mezclar, marcar, type Carta } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion = { tipo: 'voltear'; id: number };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      return { ...j, cartas, elegidas, fase: 'jugando' };
    }
  }
}

const azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(RUNAS), azar)));

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
            onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
      <p className="fase">Fase: {juego.fase}</p>
      <p className="movimientos">Movimientos: {juego.movimientos}</p>
    </main>
  );
}
```

#### Al superarla
La runa 1 se da vuelta y brilla: ᚠ. La puerta murmura algo, como si despertara. —Primera regla —dice Jexa.

#### Imagen
- La puerta de piedra con una sola runa dada vuelta (ᚠ) que brilla cian.
- Jexa (medusa gigante de luz violeta con borde cian) con un tentáculo cerca.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N02-P2 · El par completo

```meta
lugar: La puerta de piedra de la Torre
personajes: Vex, Gheco, Zus
carta: El par | dos elegidas: suma un movimiento · misma clave → encontradas y elegidas vacías · si no, quedan a la vista
recompensa: xp 10, oro 10
```

#### Escena
Vex da vuelta las dos ᚠ… y quedan visibles para siempre. Nadie las marca como encontradas, y Zus no puede anotar el movimiento.

#### Gheco sugiere
Después de dar vuelta la carta, si todavía es la primera del par, la partida sigue. Si es la segunda, suma un movimiento y compara:

```ts
if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

const movimientos = j.movimientos + 1;
const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
return { ...j, cartas: marcar(cartas, elegidas, 'encontrada'), elegidas: [], movimientos };
```

#### Desafío
Completá `voltear` con el par.

#### Pasos
1. Cambiá el último `return` de `voltear` por las líneas de arriba.
2. Tocá **Ejecutar**. Las cartas 1 y 2 tienen que quedar encontradas, con `1` movimiento.

#### Archivos
runas.ts
```tsx
export type Runa = { clave: string; cara: string; nombre: string };
export type EstadoCarta = 'oculta' | 'visible' | 'encontrada';
export type Carta = Runa & { id: number; estado: EstadoCarta };
export type Azar = () => number;

export const RUNAS: Runa[] = [
  { clave: 'fehu', cara: 'ᚠ', nombre: 'Fehu, la riqueza' },
  { clave: 'uruz', cara: 'ᚢ', nombre: 'Uruz, la fuerza' },
];

export function crearCartas(runas: readonly Runa[]): Carta[] {
  return runas.flatMap((runa, i): Carta[] => [
    { id: i * 2 + 1, ...runa, estado: 'oculta' },
    { id: i * 2 + 2, ...runa, estado: 'oculta' },
  ]);
}

export function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function marcar(cartas: readonly Carta[], ids: readonly number[], estado: EstadoCarta): Carta[] {
  return cartas.map((c) => (ids.includes(c.id) ? { ...c, estado } : c));
}
```

#### Eventos
```
click button "Carta 1"
click button "Carta 2"
```

#### Estado
```
.encontrada #
.movimientos
```

#### Código inicial
```tsx
import { useReducer } from 'react';
import { RUNAS, crearCartas, mezclar, marcar, type Carta } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion = { tipo: 'voltear'; id: number };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      return { ...j, cartas, elegidas, fase: 'jugando' };
    }
  }
}

const azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(RUNAS), azar)));

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
            onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
      <p className="fase">Fase: {juego.fase}</p>
      <p className="movimientos">Movimientos: {juego.movimientos}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.encontrada #: 2
.movimientos: Movimientos: 1
```

#### Solución
```tsx
import { useReducer } from 'react';
import { RUNAS, crearCartas, mezclar, marcar, type Carta } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion = { tipo: 'voltear'; id: number };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      return { ...j, cartas: marcar(cartas, elegidas, 'encontrada'), elegidas: [], movimientos };
    }
  }
}

const azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(RUNAS), azar)));

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
            onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
      <p className="fase">Fase: {juego.fase}</p>
      <p className="movimientos">Movimientos: {juego.movimientos}</p>
    </main>
  );
}
```

#### Al superarla
Las dos ᚠ se quedan doradas. Zus anota, prolijo: *1 movimiento*.

#### Imagen
- Dos runas ᚠ doradas en la puerta de piedra.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) anota *1 movimiento*.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N02-P3 · Esconder el fallo

```meta
lugar: La puerta de piedra de la Torre
personajes: Vex, Gheco, Zus
criatura: goblin
carta: Una acción nueva | se suma a la unión: | { tipo: 'ocultar' } · su case en el reducer · si no está en la unión, no compila
recompensa: xp 15, monedas 3
```

#### Escena
Vex da vuelta una ᚠ y una ᚢ: no son gemelas, y se quedan a la vista. Zus ya puso un botón *Ocultar*, pero el código no compila: un goblin dice que esa acción no existe.

#### Gheco sugiere
La acción `ocultar` tiene que estar en la **unión** `Accion`, y tener su `case`:

```ts
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' };
```

```ts
case 'ocultar':
  if (j.elegidas.length < 2) return j;
  return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
```

#### Desafío
Sumá la acción `ocultar`.

#### Pasos
1. Tocá **Ejecutar**: lee el error del goblin.
2. Cambiá el `type Accion` por la unión con `ocultar`.
3. En el `switch`, después del `case 'voltear'`, agregá el `case 'ocultar'`.
4. Tocá **Ejecutar**. Después del fallo y de *Ocultar*, las cuatro tienen que estar ocultas.

#### Archivos
runas.ts
```tsx
export type Runa = { clave: string; cara: string; nombre: string };
export type EstadoCarta = 'oculta' | 'visible' | 'encontrada';
export type Carta = Runa & { id: number; estado: EstadoCarta };
export type Azar = () => number;

export const RUNAS: Runa[] = [
  { clave: 'fehu', cara: 'ᚠ', nombre: 'Fehu, la riqueza' },
  { clave: 'uruz', cara: 'ᚢ', nombre: 'Uruz, la fuerza' },
];

export function crearCartas(runas: readonly Runa[]): Carta[] {
  return runas.flatMap((runa, i): Carta[] => [
    { id: i * 2 + 1, ...runa, estado: 'oculta' },
    { id: i * 2 + 2, ...runa, estado: 'oculta' },
  ]);
}

export function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function marcar(cartas: readonly Carta[], ids: readonly number[], estado: EstadoCarta): Carta[] {
  return cartas.map((c) => (ids.includes(c.id) ? { ...c, estado } : c));
}
```

#### Eventos
```
click button "Carta 1"
click button "Carta 3"
click button "Ocultar"
```

#### Estado
```
.oculta #
.movimientos
```

#### Código inicial
```tsx
import { useReducer } from 'react';
import { RUNAS, crearCartas, mezclar, marcar, type Carta } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion = { tipo: 'voltear'; id: number };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      return { ...j, cartas: marcar(cartas, elegidas, 'encontrada'), elegidas: [], movimientos };
    }
  }
}

const azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(RUNAS), azar)));

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
            onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
      <button onClick={() => despachar({ tipo: 'ocultar' })}>Ocultar</button>
      <p className="fase">Fase: {juego.fase}</p>
      <p className="movimientos">Movimientos: {juego.movimientos}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.oculta #: 4
.movimientos: Movimientos: 1
```

#### Solución
```tsx
import { useReducer } from 'react';
import { RUNAS, crearCartas, mezclar, marcar, type Carta } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      return { ...j, cartas: marcar(cartas, elegidas, 'encontrada'), elegidas: [], movimientos };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
  }
}

const azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(RUNAS), azar)));

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
            onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
      <button onClick={() => despachar({ tipo: 'ocultar' })}>Ocultar</button>
      <p className="fase">Fase: {juego.fase}</p>
      <p className="movimientos">Movimientos: {juego.movimientos}</p>
    </main>
  );
}
```

#### Al superarla
Las dos runas del fallo se dan vuelta solas, boca abajo otra vez. El goblin, sin acción que reclamar, se va. —Todavía con un botón —dice Zus—, pero ya es una regla.

#### Imagen
- Una ᚠ y una ᚢ dándose vuelta, boca abajo, en la puerta de piedra.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) con la hélice apretando un botón de luz *Ocultar*; un goblin de estática se va.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N02-P4 · La tercera runa

```meta
lugar: La puerta de piedra de la Torre
personajes: Vex, Gheco, Jexa
criatura: goblin
carta: La regla 1 | if (j.elegidas.length >= 2) return j · con un fallo a la vista, no se toca otra · devolver el mismo j: React no dibuja
recompensa: xp 15, monedas 3
```

#### Escena
Vex da vuelta una ᚠ y una ᚢ (un fallo) y, antes de ocultarlas, toca una tercera. La puerta la da vuelta igual: tres runas a la vista. Es la trampa más vieja de los juegos de memoria.

#### Gheco sugiere
La regla 1 va **primera**: si ya hay dos elegidas (un fallo a la vista), `voltear` no hace nada.

```ts
case 'voltear': {
  if (j.elegidas.length >= 2) return j;
  …
```

#### Desafío
Agregá la regla de la tercera runa.

#### Pasos
1. Tocá **Ejecutar**: quedan tres cartas visibles.
2. En `case 'voltear'`, como primera línea, escribí `if (j.elegidas.length >= 2) return j;`.
3. Tocá **Ejecutar**. Tienen que quedar solo las dos del fallo.

#### Archivos
runas.ts
```tsx
export type Runa = { clave: string; cara: string; nombre: string };
export type EstadoCarta = 'oculta' | 'visible' | 'encontrada';
export type Carta = Runa & { id: number; estado: EstadoCarta };
export type Azar = () => number;

export const RUNAS: Runa[] = [
  { clave: 'fehu', cara: 'ᚠ', nombre: 'Fehu, la riqueza' },
  { clave: 'uruz', cara: 'ᚢ', nombre: 'Uruz, la fuerza' },
];

export function crearCartas(runas: readonly Runa[]): Carta[] {
  return runas.flatMap((runa, i): Carta[] => [
    { id: i * 2 + 1, ...runa, estado: 'oculta' },
    { id: i * 2 + 2, ...runa, estado: 'oculta' },
  ]);
}

export function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function marcar(cartas: readonly Carta[], ids: readonly number[], estado: EstadoCarta): Carta[] {
  return cartas.map((c) => (ids.includes(c.id) ? { ...c, estado } : c));
}
```

#### Eventos
```
click button "Carta 1"
click button "Carta 3"
click button "Carta 2"
```

#### Estado
```
.visible #
```

#### Código inicial
```tsx
import { useReducer } from 'react';
import { RUNAS, crearCartas, mezclar, marcar, type Carta } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      return { ...j, cartas: marcar(cartas, elegidas, 'encontrada'), elegidas: [], movimientos };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
  }
}

const azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(RUNAS), azar)));

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
            onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
      <button onClick={() => despachar({ tipo: 'ocultar' })}>Ocultar</button>
      <p className="fase">Fase: {juego.fase}</p>
      <p className="movimientos">Movimientos: {juego.movimientos}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.visible #: 2
```

#### Solución
```tsx
import { useReducer } from 'react';
import { RUNAS, crearCartas, mezclar, marcar, type Carta } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      if (j.elegidas.length >= 2) return j;
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      return { ...j, cartas: marcar(cartas, elegidas, 'encontrada'), elegidas: [], movimientos };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
  }
}

const azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(RUNAS), azar)));

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
            onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
      <button onClick={() => despachar({ tipo: 'ocultar' })}>Ocultar</button>
      <p className="fase">Fase: {juego.fase}</p>
      <p className="movimientos">Movimientos: {juego.movimientos}</p>
    </main>
  );
}
```

#### Al superarla
La tercera runa no se mueve: la puerta espera a que el fallo se esconda. —Una regla en el lugar justo —dice Jexa— vale más que mil botones.

#### Imagen
- La puerta de piedra con dos runas a la vista (ᚠ y ᚢ) y una tercera que no se mueve aunque la tocan.
- Jexa (medusa gigante de luz violeta con borde cian) asiente.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) con el dedo sobre la tercera runa; Gheco.

### Micro-misión R06-N02-P5 · La puerta se abre

```meta
lugar: La puerta de piedra de la Torre
personajes: Vex, Gheco, Zus, Vatio
carta: Ganar y derivar | si ya no quedan ocultas → fase 'ganado' · el aviso se calcula del juego, no se guarda
recompensa: xp 15, monedas 4
```

#### Escena
Vex encuentra los dos pares… y la puerta no se abre: nadie dijo que ganar es una fase. El aviso de abajo, que se calcula del juego, sigue diciendo *2 de 2 pares*.

#### Gheco sugiere
Cuando se encuentra un par, fijate si ya están **todas** encontradas, y pasá a `'ganado'`. Y una vez ganado, `voltear` no hace nada:

```ts
if (j.fase === 'ganado') return j;
…
const encontradas = marcar(cartas, elegidas, 'encontrada');
const gano = encontradas.every((c) => c.estado === 'encontrada');
return { ...j, cartas: encontradas, elegidas: [], movimientos, fase: gano ? 'ganado' : 'jugando' };
```

`every` («todos») da `true` si **todos** los elementos cumplen la condición. El aviso no se toca: ya se calcula de `juego.fase`.

#### Desafío
Hacé que la puerta sepa cuándo se gana.

#### Pasos
1. En `case 'voltear'`, como primera línea, escribí `if (j.fase === 'ganado') return j;`.
2. Cambiá el último `return` (el de las encontradas) por las tres líneas de arriba.
3. Tocá **Ejecutar**. Con los dos pares, la fase tiene que ser `ganado` y el aviso, el de la puerta abierta.

#### Archivos
runas.ts
```tsx
export type Runa = { clave: string; cara: string; nombre: string };
export type EstadoCarta = 'oculta' | 'visible' | 'encontrada';
export type Carta = Runa & { id: number; estado: EstadoCarta };
export type Azar = () => number;

export const RUNAS: Runa[] = [
  { clave: 'fehu', cara: 'ᚠ', nombre: 'Fehu, la riqueza' },
  { clave: 'uruz', cara: 'ᚢ', nombre: 'Uruz, la fuerza' },
];

export function crearCartas(runas: readonly Runa[]): Carta[] {
  return runas.flatMap((runa, i): Carta[] => [
    { id: i * 2 + 1, ...runa, estado: 'oculta' },
    { id: i * 2 + 2, ...runa, estado: 'oculta' },
  ]);
}

export function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function marcar(cartas: readonly Carta[], ids: readonly number[], estado: EstadoCarta): Carta[] {
  return cartas.map((c) => (ids.includes(c.id) ? { ...c, estado } : c));
}
```

#### Eventos
```
click button "Carta 1"
click button "Carta 2"
click button "Carta 3"
click button "Carta 4"
```

#### Estado
```
.fase
.aviso
```

#### Código inicial
```tsx
import { useReducer } from 'react';
import { RUNAS, crearCartas, mezclar, marcar, type Carta } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      if (j.elegidas.length >= 2) return j;
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      return { ...j, cartas: marcar(cartas, elegidas, 'encontrada'), elegidas: [], movimientos };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
  }
}

const azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(RUNAS), azar)));

  const pares = juego.cartas.filter((c) => c.estado === 'encontrada').length / 2;
  const aviso = juego.fase === 'ganado' ? `¡La puerta se abre! ${juego.movimientos} movimientos` : `${pares} de 2 pares`;

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
            onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
      <button onClick={() => despachar({ tipo: 'ocultar' })}>Ocultar</button>
      <p className="fase">Fase: {juego.fase}</p>
      <p className="movimientos">Movimientos: {juego.movimientos}</p>
      <p className="aviso">{aviso}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.fase: Fase: ganado
.aviso: ¡La puerta se abre! 2 movimientos
```

#### Solución
```tsx
import { useReducer } from 'react';
import { RUNAS, crearCartas, mezclar, marcar, type Carta } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      if (j.fase === 'ganado') return j;
      if (j.elegidas.length >= 2) return j;
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      const encontradas = marcar(cartas, elegidas, 'encontrada');
      const gano = encontradas.every((c) => c.estado === 'encontrada');
      return { ...j, cartas: encontradas, elegidas: [], movimientos, fase: gano ? 'ganado' : 'jugando' };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
  }
}

const azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(RUNAS), azar)));

  const pares = juego.cartas.filter((c) => c.estado === 'encontrada').length / 2;
  const aviso = juego.fase === 'ganado' ? `¡La puerta se abre! ${juego.movimientos} movimientos` : `${pares} de 2 pares`;

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
            onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
      <button onClick={() => despachar({ tipo: 'ocultar' })}>Ocultar</button>
      <p className="fase">Fase: {juego.fase}</p>
      <p className="movimientos">Movimientos: {juego.movimientos}</p>
      <p className="aviso">{aviso}</p>
    </main>
  );
}
```

#### Al superarla
Las cuatro runas brillan doradas a la vez, y la piedra **cruje**. Una línea de luz recorre la puerta de arriba abajo. Vatio se para en dos patas, expectante. Pero la puerta solo se entreabre: falta algo.

#### Imagen
- La puerta de piedra con las cuatro runas doradas y una línea de luz que la recorre; apenas entreabierta.
- Vatio (lince de cristal con vetas celestes) en dos patas, expectante; Zus festeja.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N02-P6 · El tiempo y el reinicio

```meta
lugar: La puerta de piedra de la Torre
personajes: Vex, Gheco, Jexa, Zus
carta: Las acciones de la unión | { tipo: 'tic' } cuenta solo jugando · { tipo: 'reiniciar'; cartas } arma un juego nuevo · cada una, su case
recompensa: xp 20, oro 15
```

#### Escena
La puerta pide dos cosas más antes de abrirse del todo: llevar el **tiempo** (solo mientras se juega) y poder **empezar de nuevo**. Zus ya puso los botones *Tic* y *Reiniciar*, pero las acciones no existen.

#### Gheco sugiere
Sumá las dos a la unión, con su `case`:

```ts
| { tipo: 'tic' }
| { tipo: 'reiniciar'; cartas: Carta[] };
```

```ts
case 'tic':
  return j.fase === 'jugando' ? { ...j, segundos: j.segundos + 1 } : j;
case 'reiniciar':
  return nuevoJuego(accion.cartas);
```

`reiniciar` trae las cartas nuevas **adentro** de la acción: el reducer no mezcla (mezclar usa el azar, y el reducer tiene que ser puro).

#### Desafío
Sumá `tic` y `reiniciar`.

#### Pasos
1. Agregá `tic` y `reiniciar` a `type Accion`.
2. En el `switch`, después de `ocultar`, agregá los dos `case`.
3. Tocá **Ejecutar**. Se juega, pasan dos segundos, se reinicia, pasa un tic **sin jugar** (no cuenta), se toca la carta 3 y pasa otro tic.

#### Archivos
runas.ts
```tsx
export type Runa = { clave: string; cara: string; nombre: string };
export type EstadoCarta = 'oculta' | 'visible' | 'encontrada';
export type Carta = Runa & { id: number; estado: EstadoCarta };
export type Azar = () => number;

export const RUNAS: Runa[] = [
  { clave: 'fehu', cara: 'ᚠ', nombre: 'Fehu, la riqueza' },
  { clave: 'uruz', cara: 'ᚢ', nombre: 'Uruz, la fuerza' },
];

export function crearCartas(runas: readonly Runa[]): Carta[] {
  return runas.flatMap((runa, i): Carta[] => [
    { id: i * 2 + 1, ...runa, estado: 'oculta' },
    { id: i * 2 + 2, ...runa, estado: 'oculta' },
  ]);
}

export function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function marcar(cartas: readonly Carta[], ids: readonly number[], estado: EstadoCarta): Carta[] {
  return cartas.map((c) => (ids.includes(c.id) ? { ...c, estado } : c));
}
```

#### Eventos
```
click button "Carta 1"
click button "Tic"
click button "Tic"
click button "Reiniciar"
click button "Tic"
click button "Carta 3"
click button "Tic"
```

#### Estado
```
.segundos
.fase
.visible #
```

#### Código inicial
```tsx
import { useReducer } from 'react';
import { RUNAS, crearCartas, mezclar, marcar, type Carta } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      if (j.fase === 'ganado') return j;
      if (j.elegidas.length >= 2) return j;
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      const encontradas = marcar(cartas, elegidas, 'encontrada');
      const gano = encontradas.every((c) => c.estado === 'encontrada');
      return { ...j, cartas: encontradas, elegidas: [], movimientos, fase: gano ? 'ganado' : 'jugando' };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
  }
}

const azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(RUNAS), azar)));

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
            onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
      <button onClick={() => despachar({ tipo: 'ocultar' })}>Ocultar</button>
      <button onClick={() => despachar({ tipo: 'tic' })}>Tic</button>
      <button onClick={() => despachar({ tipo: 'reiniciar', cartas: mezclar(crearCartas(RUNAS), azar) })}>Reiniciar</button>
      <p className="fase">Fase: {juego.fase}</p>
      <p className="movimientos">Movimientos: {juego.movimientos}</p>
      <p className="segundos">Segundos: {juego.segundos}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.segundos: Segundos: 1
.fase: Fase: jugando
.visible #: 1
```

#### Solución
```tsx
import { useReducer } from 'react';
import { RUNAS, crearCartas, mezclar, marcar, type Carta } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' }
  | { tipo: 'tic' }
  | { tipo: 'reiniciar'; cartas: Carta[] };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      if (j.fase === 'ganado') return j;
      if (j.elegidas.length >= 2) return j;
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      const encontradas = marcar(cartas, elegidas, 'encontrada');
      const gano = encontradas.every((c) => c.estado === 'encontrada');
      return { ...j, cartas: encontradas, elegidas: [], movimientos, fase: gano ? 'ganado' : 'jugando' };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
    case 'tic':
      return j.fase === 'jugando' ? { ...j, segundos: j.segundos + 1 } : j;
    case 'reiniciar':
      return nuevoJuego(accion.cartas);
  }
}

const azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(RUNAS), azar)));

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
            onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
      <button onClick={() => despachar({ tipo: 'ocultar' })}>Ocultar</button>
      <button onClick={() => despachar({ tipo: 'tic' })}>Tic</button>
      <button onClick={() => despachar({ tipo: 'reiniciar', cartas: mezclar(crearCartas(RUNAS), azar) })}>Reiniciar</button>
      <p className="fase">Fase: {juego.fase}</p>
      <p className="movimientos">Movimientos: {juego.movimientos}</p>
      <p className="segundos">Segundos: {juego.segundos}</p>
    </main>
  );
}
```

#### Al superarla
El reloj de la puerta cuenta solo cuando se juega, y *Reiniciar* deja todo como nuevo. Jexa mira la puerta, satisfecha. —Todas las reglas, en un solo lugar. Ahora solo falta que el tiempo y los fallos se manejen **solos**, sin que Zus apriete botones.

Zus, que lleva un rato apretando *Tic* cada segundo, suspira de alivio.

#### Imagen
- Un reloj de luz arriba de la puerta de piedra, marcando *1*; un botón de *Reiniciar*.
- Zus (dron redondo de vidrio y latón, un ojo ámbar), cansado de apretar *Tic*, suspira.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian), Jexa (medusa gigante de luz violeta con borde cian) y Gheco.

## R06-N03 · Las Runas Gemelas (3): los dos relojes de `useJuego`

```meta
tipo: tema
padre: R06-N02
precio: 10
criatura: troll
temas: react.hooks-propios
usa: react.efectos, react.reducer
```

### Crónica

Zus no da más: lleva un buen rato apretando *Tic* cada segundo y *Ocultar* después de cada fallo. —¡Yo cuido el Núcleo, no soy un reloj! —protesta, con la hélice temblando.

Ohm sube rodando la escalera de caracol, con su escoba de luz, y se para frente a la puerta. —Los carteles de las Avenidas tenían relojes que se prendían y se apagaban solos —le recuerda a Vex—. Esta puerta necesita **dos**: uno que cuente el tiempo mientras se juega, y otro que esconda las runas de un fallo, un ratito después. Y los dos se tienen que **apagar** cuando no hacen falta.

### Objetivos

- Prender un **cronómetro** (`setInterval`) solo mientras se juega, y apagarlo en la limpieza.
- Esconder un fallo con un **temporizador** (`setTimeout`), y limpiarlo.
- Que los efectos dependan de un **booleano** (`corriendo`, `fallo`), no del juego entero.
- Juntar el reducer y los dos relojes en un **gancho propio**, `useJuego`.
- Reconocer al **troll** del estado inicial que se arma en cada dibujo.

### Antes de empezar

- R03-N02 (temporizadores y limpieza), R03-N04 (ganchos propios) y R06-N02 (el reducer de la puerta).
- En la caja, el tiempo es de mentira: `esperar 1000` hace pasar un segundo al instante, y «Temporizadores» dice cuántos quedaron andando.

### Explicación

#### El cronómetro: solo mientras se juega
```tsx
const corriendo = juego.fase === 'jugando';

useEffect(() => {
  if (!corriendo) return;
  const id = setInterval(() => despachar({ tipo: 'tic' }), 1000);
  return () => clearInterval(id);
}, [corriendo]);
```
- Arranca con la primera carta (la fase pasa a `jugando`) y se apaga al ganar: la limpieza corre cuando `corriendo` cambia.
- La dependencia es el **booleano** `corriendo`, no `juego`. Si dependiera de `juego`, el intervalo se apagaría y se volvería a crear **en cada tic**.
- `despachar` es siempre la misma función: no hace falta ponerla en la lista.

#### El fallo se esconde solo
```tsx
const fallo = juego.elegidas.length === 2;

useEffect(() => {
  if (!fallo) return;
  const id = setTimeout(() => despachar({ tipo: 'ocultar' }), DEMORA_FALLO);
  return () => clearTimeout(id);
}, [fallo]);
```

#### Todo junto en `useJuego`
```tsx
function useJuego(azar: Azar) {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(RUNAS), azar)));
  // … los dos relojes
  return [juego, despachar] as const;
}
```
La pantalla queda en una línea: `const [juego, despachar] = useJuego(azar);`. Y otra pieza (una puerta de práctica, un tablero de otro tamaño) puede usar el mismo gancho con su propio juego. `as const` hace que TypeScript sepa que es un par fijo (`[Juego, despachar]`) y no una lista de cualquier cosa.

### Código de ejemplo

```tsx
import { useEffect, useReducer } from 'react';

type Runa = { clave: string; cara: string; nombre: string };
type EstadoCarta = 'oculta' | 'visible' | 'encontrada';
type Carta = Runa & { id: number; estado: EstadoCarta };
type Azar = () => number;

const RUNAS: Runa[] = [
  { clave: 'fehu', cara: 'ᚠ', nombre: 'Fehu, la riqueza' },
  { clave: 'uruz', cara: 'ᚢ', nombre: 'Uruz, la fuerza' },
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

function marcar(cartas: readonly Carta[], ids: readonly number[], estado: EstadoCarta): Carta[] {
  return cartas.map((c) => (ids.includes(c.id) ? { ...c, estado } : c));
}

type Fase = 'esperando' | 'jugando' | 'ganado';
type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' }
  | { tipo: 'tic' }
  | { tipo: 'reiniciar'; cartas: Carta[] };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      if (j.fase === 'ganado') return j;
      if (j.elegidas.length >= 2) return j;
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      const encontradas = marcar(cartas, elegidas, 'encontrada');
      const gano = encontradas.every((c) => c.estado === 'encontrada');
      return { ...j, cartas: encontradas, elegidas: [], movimientos, fase: gano ? 'ganado' : 'jugando' };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
    case 'tic':
      return j.fase === 'jugando' ? { ...j, segundos: j.segundos + 1 } : j;
    case 'reiniciar':
      return nuevoJuego(accion.cartas);
  }
}

const DEMORA_FALLO = 900;

const azar: Azar = () => 0.999;

function useJuego(azar: Azar) {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(RUNAS), azar)));

  const corriendo = juego.fase === 'jugando';
  useEffect(() => {
    if (!corriendo) return;
    const id = setInterval(() => despachar({ tipo: 'tic' }), 1000);
    return () => clearInterval(id);
  }, [corriendo]);

  const fallo = juego.elegidas.length === 2;
  useEffect(() => {
    if (!fallo) return;
    const id = setTimeout(() => despachar({ tipo: 'ocultar' }), DEMORA_FALLO);
    return () => clearTimeout(id);
  }, [fallo]);

  return [juego, despachar] as const;
}

export default function Puerta() {
  const [juego, despachar] = useJuego(azar);
  const pares = juego.cartas.filter((c) => c.estado === 'encontrada').length / 2;
  const aviso = juego.fase === 'ganado'
    ? `¡La puerta se abre! ${juego.movimientos} movimientos en ${juego.segundos} segundos`
    : `${pares} de 2 pares`;

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
            onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
      <p className="segundos">Segundos: {juego.segundos}</p>
      <p className="aviso" role="status">{aviso}</p>
    </main>
  );
}
```

Tocá **Ejecutar** y jugá: el tiempo corre solo, los fallos se esconden solos y, al ganar, el cronómetro se apaga.

### ¿Para qué sirve?

Casi todo juego (y muchas apps: una cuenta regresiva, un carrusel de fotos, un aviso que se cierra solo) tiene relojes. Prenderlos solo cuando hacen falta y apagarlos siempre evita las pantallas que se aceleran, las cuentas que siguen después de terminar y los temporizadores que quedan andando para siempre.

### Errores habituales

**Troll: un reloj sin limpieza.** Sigue andando después de ganar (o de cerrar la pantalla). Siempre `return () => clearInterval(id)`.

**Depender del juego entero.** `[juego]` apaga y vuelve a prender el intervalo en cada tic. Dependé de un booleano.

**Troll: el mazo que se arma en cada dibujo.** `useReducer(reducer, nuevoJuego(mazoNuevo()))` llama a `mazoNuevo()` en **cada** dibujo, y lo tira. Con la función del tercer argumento, una vez.

**El gancho que devuelve un arreglo sin `as const`.** TypeScript cree que cada lugar puede ser el juego **o** `despachar`.

### Referencias

- [Sincronizar con efectos: temporizadores](https://es.react.dev/learn/synchronizing-with-effects#subscribing-to-events) (en castellano).
- [Reusar lógica con ganchos propios](https://es.react.dev/learn/reusing-logic-with-custom-hooks) (en castellano).

### Micro-misión R06-N03-P1 · El reloj de la puerta

```meta
lugar: La puerta de piedra de la Torre
personajes: Vex, Gheco, Ohm, Zus
carta: El cronómetro | const corriendo = juego.fase === 'jugando' · useEffect con setInterval y clearInterval · [corriendo]
recompensa: xp 10, oro 10
```

#### Escena
Ohm le pide a Zus que suelte el botón *Tic*. Ahora el tiempo lo tiene que contar la puerta sola, pero solo mientras alguien juega.

#### Gheco sugiere
Un efecto que, si se está jugando, prende un intervalo que despacha `tic` cada segundo, y lo apaga en la limpieza:

```tsx
const corriendo = juego.fase === 'jugando';
useEffect(() => {
  if (!corriendo) return;
  const id = setInterval(() => despachar({ tipo: 'tic' }), 1000);
  return () => clearInterval(id);
}, [corriendo]);
```

#### Desafío
Prendé el cronómetro.

#### Pasos
1. Donde dice `// El cronómetro`, escribí el efecto de arriba.
2. Tocá **Ejecutar**. Se toca una carta y pasan 3 segundos: tiene que marcar `3`.

#### Archivos
runas.ts
```tsx
export type Runa = { clave: string; cara: string; nombre: string };
export type EstadoCarta = 'oculta' | 'visible' | 'encontrada';
export type Carta = Runa & { id: number; estado: EstadoCarta };
export type Azar = () => number;

export const RUNAS: Runa[] = [
  { clave: 'fehu', cara: 'ᚠ', nombre: 'Fehu, la riqueza' },
  { clave: 'uruz', cara: 'ᚢ', nombre: 'Uruz, la fuerza' },
];

export function crearCartas(runas: readonly Runa[]): Carta[] {
  return runas.flatMap((runa, i): Carta[] => [
    { id: i * 2 + 1, ...runa, estado: 'oculta' },
    { id: i * 2 + 2, ...runa, estado: 'oculta' },
  ]);
}

export function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function marcar(cartas: readonly Carta[], ids: readonly number[], estado: EstadoCarta): Carta[] {
  return cartas.map((c) => (ids.includes(c.id) ? { ...c, estado } : c));
}
```

#### Eventos
```
click button "Carta 1"
esperar 3000
```

#### Estado
```
.segundos
```

#### Código inicial
```tsx
import { useEffect, useReducer } from 'react';
import { RUNAS, crearCartas, mezclar, marcar, type Carta, type Azar } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' }
  | { tipo: 'tic' }
  | { tipo: 'reiniciar'; cartas: Carta[] };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      if (j.fase === 'ganado') return j;
      if (j.elegidas.length >= 2) return j;
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      const encontradas = marcar(cartas, elegidas, 'encontrada');
      const gano = encontradas.every((c) => c.estado === 'encontrada');
      return { ...j, cartas: encontradas, elegidas: [], movimientos, fase: gano ? 'ganado' : 'jugando' };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
    case 'tic':
      return j.fase === 'jugando' ? { ...j, segundos: j.segundos + 1 } : j;
    case 'reiniciar':
      return nuevoJuego(accion.cartas);
  }
}

const DEMORA_FALLO = 900;

const azar: Azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(RUNAS), azar)));

  // El cronómetro

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
            onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
      <p className="segundos">Segundos: {juego.segundos}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.segundos: Segundos: 3
```

#### Solución
```tsx
import { useEffect, useReducer } from 'react';
import { RUNAS, crearCartas, mezclar, marcar, type Carta, type Azar } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' }
  | { tipo: 'tic' }
  | { tipo: 'reiniciar'; cartas: Carta[] };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      if (j.fase === 'ganado') return j;
      if (j.elegidas.length >= 2) return j;
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      const encontradas = marcar(cartas, elegidas, 'encontrada');
      const gano = encontradas.every((c) => c.estado === 'encontrada');
      return { ...j, cartas: encontradas, elegidas: [], movimientos, fase: gano ? 'ganado' : 'jugando' };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
    case 'tic':
      return j.fase === 'jugando' ? { ...j, segundos: j.segundos + 1 } : j;
    case 'reiniciar':
      return nuevoJuego(accion.cartas);
  }
}

const DEMORA_FALLO = 900;

const azar: Azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(RUNAS), azar)));

  const corriendo = juego.fase === 'jugando';
  useEffect(() => {
    if (!corriendo) return;
    const id = setInterval(() => despachar({ tipo: 'tic' }), 1000);
    return () => clearInterval(id);
  }, [corriendo]);

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
            onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
      <p className="segundos">Segundos: {juego.segundos}</p>
    </main>
  );
}
```

#### Al superarla
Arriba de la puerta, un reloj de luz empieza a contar solo apenas Vex toca la primera runa. Zus suelta el botón y se deja caer, feliz, sobre la cabeza de Vatio.

#### Imagen
- Un reloj de luz sobre la puerta de piedra marcando *3*.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) descansando sobre la cabeza de Vatio (lince de cristal con vetas celestes).
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian), Ohm (robot bajito de latón, un ojo ámbar, escoba de luz) y Gheco.

### Micro-misión R06-N03-P2 · El reloj que no se apaga

```meta
lugar: La puerta de piedra de la Torre
personajes: Vex, Gheco, Ohm
criatura: troll
carta: Siempre la limpieza | sin return () => clearInterval(id), el reloj queda andando después de ganar · Temporizadores: 0
recompensa: xp 10, oro 10
```

#### Escena
Vex gana la partida… y el reloj de la puerta sigue zumbando. No cuenta (la fase ya es `ganado`), pero sigue prendido, gastando luz. En el tablero, *Temporizadores* dice que quedó uno andando.

#### Gheco sugiere
Al ganar, `corriendo` pasa a `false` y el efecto se vuelve a correr… pero el intervalo viejo nadie lo apaga. La limpieza:

```tsx
return () => clearInterval(id);
```

#### Desafío
Apagá el reloj al ganar.

#### Pasos
1. Tocá **Ejecutar**: queda `1` temporizador andando.
2. En el efecto del cronómetro, después del `setInterval`, agregá `return () => clearInterval(id);`.
3. Tocá **Ejecutar**. Tienen que quedar `0`.

#### Archivos
runas.ts
```tsx
export type Runa = { clave: string; cara: string; nombre: string };
export type EstadoCarta = 'oculta' | 'visible' | 'encontrada';
export type Carta = Runa & { id: number; estado: EstadoCarta };
export type Azar = () => number;

export const RUNAS: Runa[] = [
  { clave: 'fehu', cara: 'ᚠ', nombre: 'Fehu, la riqueza' },
  { clave: 'uruz', cara: 'ᚢ', nombre: 'Uruz, la fuerza' },
];

export function crearCartas(runas: readonly Runa[]): Carta[] {
  return runas.flatMap((runa, i): Carta[] => [
    { id: i * 2 + 1, ...runa, estado: 'oculta' },
    { id: i * 2 + 2, ...runa, estado: 'oculta' },
  ]);
}

export function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function marcar(cartas: readonly Carta[], ids: readonly number[], estado: EstadoCarta): Carta[] {
  return cartas.map((c) => (ids.includes(c.id) ? { ...c, estado } : c));
}
```

#### Eventos
```
click button "Carta 1"
click button "Carta 2"
esperar 2000
click button "Carta 3"
click button "Carta 4"
esperar 2000
```

#### Estado
```
.fase
.segundos
temporizadores
```

#### Código inicial
```tsx
import { useEffect, useReducer } from 'react';
import { RUNAS, crearCartas, mezclar, marcar, type Carta, type Azar } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' }
  | { tipo: 'tic' }
  | { tipo: 'reiniciar'; cartas: Carta[] };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      if (j.fase === 'ganado') return j;
      if (j.elegidas.length >= 2) return j;
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      const encontradas = marcar(cartas, elegidas, 'encontrada');
      const gano = encontradas.every((c) => c.estado === 'encontrada');
      return { ...j, cartas: encontradas, elegidas: [], movimientos, fase: gano ? 'ganado' : 'jugando' };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
    case 'tic':
      return j.fase === 'jugando' ? { ...j, segundos: j.segundos + 1 } : j;
    case 'reiniciar':
      return nuevoJuego(accion.cartas);
  }
}

const DEMORA_FALLO = 900;

const azar: Azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(RUNAS), azar)));

  const corriendo = juego.fase === 'jugando';
  useEffect(() => {
    if (!corriendo) return;
    const id = setInterval(() => despachar({ tipo: 'tic' }), 1000);
  }, [corriendo]);

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
            onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
      <p className="segundos">Segundos: {juego.segundos}</p>
      <p className="fase">Fase: {juego.fase}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.fase: Fase: ganado
.segundos: Segundos: 2
temporizadores: 0
```

#### Solución
```tsx
import { useEffect, useReducer } from 'react';
import { RUNAS, crearCartas, mezclar, marcar, type Carta, type Azar } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' }
  | { tipo: 'tic' }
  | { tipo: 'reiniciar'; cartas: Carta[] };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      if (j.fase === 'ganado') return j;
      if (j.elegidas.length >= 2) return j;
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      const encontradas = marcar(cartas, elegidas, 'encontrada');
      const gano = encontradas.every((c) => c.estado === 'encontrada');
      return { ...j, cartas: encontradas, elegidas: [], movimientos, fase: gano ? 'ganado' : 'jugando' };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
    case 'tic':
      return j.fase === 'jugando' ? { ...j, segundos: j.segundos + 1 } : j;
    case 'reiniciar':
      return nuevoJuego(accion.cartas);
  }
}

const DEMORA_FALLO = 900;

const azar: Azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(RUNAS), azar)));

  const corriendo = juego.fase === 'jugando';
  useEffect(() => {
    if (!corriendo) return;
    const id = setInterval(() => despachar({ tipo: 'tic' }), 1000);
    return () => clearInterval(id);
  }, [corriendo]);

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
            onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
      <p className="segundos">Segundos: {juego.segundos}</p>
      <p className="fase">Fase: {juego.fase}</p>
    </main>
  );
}
```

#### Al superarla
Esta vez, apenas la puerta se abre, el reloj se calla. Ohm barre una chispa del piso. —Lo que se prende, se apaga. Siempre.

#### Imagen
- La puerta de piedra con las runas doradas y el reloj de luz apagándose.
- Ohm (robot bajito de latón, un ojo ámbar, escoba de luz) barre; un troll de estática se queda sin pila.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N03-P3 · El fallo se esconde solo

```meta
lugar: La puerta de piedra de la Torre
personajes: Vex, Gheco, Zus
carta: El segundo reloj | const fallo = juego.elegidas.length === 2 · setTimeout(() => despachar({ tipo: 'ocultar' }), DEMORA_FALLO) · clearTimeout
recompensa: xp 15, monedas 3
```

#### Escena
Falta el segundo reloj: el que esconde las runas de un fallo, un ratito después, para que se alcancen a ver. Zus ya no quiere apretar *Ocultar* nunca más.

#### Gheco sugiere
Otro efecto, con `setTimeout`, que depende de si hay un fallo a la vista:

```tsx
const fallo = juego.elegidas.length === 2;
useEffect(() => {
  if (!fallo) return;
  const id = setTimeout(() => despachar({ tipo: 'ocultar' }), DEMORA_FALLO);
  return () => clearTimeout(id);
}, [fallo]);
```

#### Desafío
Escondé los fallos solos.

#### Pasos
1. Donde dice `// El fallo se esconde solo`, escribí el efecto de arriba.
2. Tocá **Ejecutar**. Después de un fallo y de un segundo, las cuatro tienen que estar ocultas.

#### Archivos
runas.ts
```tsx
export type Runa = { clave: string; cara: string; nombre: string };
export type EstadoCarta = 'oculta' | 'visible' | 'encontrada';
export type Carta = Runa & { id: number; estado: EstadoCarta };
export type Azar = () => number;

export const RUNAS: Runa[] = [
  { clave: 'fehu', cara: 'ᚠ', nombre: 'Fehu, la riqueza' },
  { clave: 'uruz', cara: 'ᚢ', nombre: 'Uruz, la fuerza' },
];

export function crearCartas(runas: readonly Runa[]): Carta[] {
  return runas.flatMap((runa, i): Carta[] => [
    { id: i * 2 + 1, ...runa, estado: 'oculta' },
    { id: i * 2 + 2, ...runa, estado: 'oculta' },
  ]);
}

export function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function marcar(cartas: readonly Carta[], ids: readonly number[], estado: EstadoCarta): Carta[] {
  return cartas.map((c) => (ids.includes(c.id) ? { ...c, estado } : c));
}
```

#### Eventos
```
click button "Carta 1"
click button "Carta 3"
esperar 1000
```

#### Estado
```
.oculta #
.segundos
```

#### Código inicial
```tsx
import { useEffect, useReducer } from 'react';
import { RUNAS, crearCartas, mezclar, marcar, type Carta, type Azar } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' }
  | { tipo: 'tic' }
  | { tipo: 'reiniciar'; cartas: Carta[] };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      if (j.fase === 'ganado') return j;
      if (j.elegidas.length >= 2) return j;
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      const encontradas = marcar(cartas, elegidas, 'encontrada');
      const gano = encontradas.every((c) => c.estado === 'encontrada');
      return { ...j, cartas: encontradas, elegidas: [], movimientos, fase: gano ? 'ganado' : 'jugando' };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
    case 'tic':
      return j.fase === 'jugando' ? { ...j, segundos: j.segundos + 1 } : j;
    case 'reiniciar':
      return nuevoJuego(accion.cartas);
  }
}

const DEMORA_FALLO = 900;

const azar: Azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(RUNAS), azar)));

  const corriendo = juego.fase === 'jugando';
  useEffect(() => {
    if (!corriendo) return;
    const id = setInterval(() => despachar({ tipo: 'tic' }), 1000);
    return () => clearInterval(id);
  }, [corriendo]);

  // El fallo se esconde solo

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
            onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
      <p className="segundos">Segundos: {juego.segundos}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.oculta #: 4
.segundos: Segundos: 1
```

#### Solución
```tsx
import { useEffect, useReducer } from 'react';
import { RUNAS, crearCartas, mezclar, marcar, type Carta, type Azar } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' }
  | { tipo: 'tic' }
  | { tipo: 'reiniciar'; cartas: Carta[] };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      if (j.fase === 'ganado') return j;
      if (j.elegidas.length >= 2) return j;
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      const encontradas = marcar(cartas, elegidas, 'encontrada');
      const gano = encontradas.every((c) => c.estado === 'encontrada');
      return { ...j, cartas: encontradas, elegidas: [], movimientos, fase: gano ? 'ganado' : 'jugando' };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
    case 'tic':
      return j.fase === 'jugando' ? { ...j, segundos: j.segundos + 1 } : j;
    case 'reiniciar':
      return nuevoJuego(accion.cartas);
  }
}

const DEMORA_FALLO = 900;

const azar: Azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(RUNAS), azar)));

  const corriendo = juego.fase === 'jugando';
  useEffect(() => {
    if (!corriendo) return;
    const id = setInterval(() => despachar({ tipo: 'tic' }), 1000);
    return () => clearInterval(id);
  }, [corriendo]);

  const fallo = juego.elegidas.length === 2;
  useEffect(() => {
    if (!fallo) return;
    const id = setTimeout(() => despachar({ tipo: 'ocultar' }), DEMORA_FALLO);
    return () => clearTimeout(id);
  }, [fallo]);

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
            onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
      <p className="segundos">Segundos: {juego.segundos}</p>
    </main>
  );
}
```

#### Al superarla
La ᚠ y la ᚢ se quedan a la vista un instante, y se dan vuelta solas. Zus se pone a hacer piruetas en el aire. —¡Libre! ¡Libre!

#### Imagen
- Dos runas dándose vuelta solas en la puerta de piedra, con un relojito de arena de luz al lado.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) haciendo piruetas.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N03-P4 · La puerta de práctica

```meta
lugar: La puerta de piedra de la Torre
personajes: Vex, Gheco, Ohm
carta: useJuego | function useJuego(azar) { useReducer(…) + los dos relojes; return [juego, despachar] as const; } · cada pieza que lo usa, su propio juego
recompensa: xp 15, monedas 3
```

#### Escena
Ohm quiere una **puerta de práctica** al lado de la de verdad, para que los visitantes aprendan. Ya la escribió (`Practica`), usando un gancho `useJuego`… que no existe: todo el juego está metido adentro de `Puerta`.

#### Gheco sugiere
Sacá el reducer y los dos relojes de `Puerta` a un gancho propio, que devuelva el par:

```tsx
function useJuego(azar: Azar) {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(RUNAS), azar)));
  // … los dos efectos
  return [juego, despachar] as const;
}
```

Y en `Puerta`: `const [juego, despachar] = useJuego(azar);`.

#### Desafío
Escribí `useJuego` y usalo en `Puerta`.

#### Pasos
1. Tocá **Ejecutar**: `useJuego` no existe.
2. Antes de `Puerta`, escribí `function useJuego(azar: Azar) { … }` y mové adentro el `useReducer` y los dos relojes de `Puerta`.
3. Al final del gancho, `return [juego, despachar] as const;`.
4. En `Puerta`, dejá solo `const [juego, despachar] = useJuego(azar);` antes del `return`.
5. Tocá **Ejecutar**. Las dos puertas tienen que andar, cada una con su juego.

#### Archivos
runas.ts
```tsx
export type Runa = { clave: string; cara: string; nombre: string };
export type EstadoCarta = 'oculta' | 'visible' | 'encontrada';
export type Carta = Runa & { id: number; estado: EstadoCarta };
export type Azar = () => number;

export const RUNAS: Runa[] = [
  { clave: 'fehu', cara: 'ᚠ', nombre: 'Fehu, la riqueza' },
  { clave: 'uruz', cara: 'ᚢ', nombre: 'Uruz, la fuerza' },
];

export function crearCartas(runas: readonly Runa[]): Carta[] {
  return runas.flatMap((runa, i): Carta[] => [
    { id: i * 2 + 1, ...runa, estado: 'oculta' },
    { id: i * 2 + 2, ...runa, estado: 'oculta' },
  ]);
}

export function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function marcar(cartas: readonly Carta[], ids: readonly number[], estado: EstadoCarta): Carta[] {
  return cartas.map((c) => (ids.includes(c.id) ? { ...c, estado } : c));
}
```

#### Eventos
```
click button "Carta 1"
click button "Carta 3"
esperar 1000
```

#### Estado
```
.oculta #
.practica
```

#### Código inicial
```tsx
import { useEffect, useReducer } from 'react';
import { RUNAS, crearCartas, mezclar, marcar, type Carta, type Azar } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' }
  | { tipo: 'tic' }
  | { tipo: 'reiniciar'; cartas: Carta[] };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      if (j.fase === 'ganado') return j;
      if (j.elegidas.length >= 2) return j;
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      const encontradas = marcar(cartas, elegidas, 'encontrada');
      const gano = encontradas.every((c) => c.estado === 'encontrada');
      return { ...j, cartas: encontradas, elegidas: [], movimientos, fase: gano ? 'ganado' : 'jugando' };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
    case 'tic':
      return j.fase === 'jugando' ? { ...j, segundos: j.segundos + 1 } : j;
    case 'reiniciar':
      return nuevoJuego(accion.cartas);
  }
}

const DEMORA_FALLO = 900;

const azar: Azar = () => 0.999;

function Puerta() {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(RUNAS), azar)));

  const corriendo = juego.fase === 'jugando';
  useEffect(() => {
    if (!corriendo) return;
    const id = setInterval(() => despachar({ tipo: 'tic' }), 1000);
    return () => clearInterval(id);
  }, [corriendo]);

  const fallo = juego.elegidas.length === 2;
  useEffect(() => {
    if (!fallo) return;
    const id = setTimeout(() => despachar({ tipo: 'ocultar' }), DEMORA_FALLO);
    return () => clearTimeout(id);
  }, [fallo]);

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
            onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
      <p className="segundos">Segundos: {juego.segundos}</p>
    </main>
  );
}

function Practica() {
  const [juego] = useJuego(() => 0);
  return <p className="practica">Práctica: {juego.cartas.length} cartas, {juego.fase}</p>;
}

export default function Torre() {
  return (
    <>
      <Puerta />
      <Practica />
    </>
  );
}
```

#### Salida esperada
```
── Estado ──
.oculta #: 4
.practica: Práctica: 4 cartas, esperando
```

#### Solución
```tsx
import { useEffect, useReducer } from 'react';
import { RUNAS, crearCartas, mezclar, marcar, type Carta, type Azar } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' }
  | { tipo: 'tic' }
  | { tipo: 'reiniciar'; cartas: Carta[] };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      if (j.fase === 'ganado') return j;
      if (j.elegidas.length >= 2) return j;
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      const encontradas = marcar(cartas, elegidas, 'encontrada');
      const gano = encontradas.every((c) => c.estado === 'encontrada');
      return { ...j, cartas: encontradas, elegidas: [], movimientos, fase: gano ? 'ganado' : 'jugando' };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
    case 'tic':
      return j.fase === 'jugando' ? { ...j, segundos: j.segundos + 1 } : j;
    case 'reiniciar':
      return nuevoJuego(accion.cartas);
  }
}

const DEMORA_FALLO = 900;

const azar: Azar = () => 0.999;

function useJuego(azar: Azar) {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(RUNAS), azar)));

  const corriendo = juego.fase === 'jugando';
  useEffect(() => {
    if (!corriendo) return;
    const id = setInterval(() => despachar({ tipo: 'tic' }), 1000);
    return () => clearInterval(id);
  }, [corriendo]);

  const fallo = juego.elegidas.length === 2;
  useEffect(() => {
    if (!fallo) return;
    const id = setTimeout(() => despachar({ tipo: 'ocultar' }), DEMORA_FALLO);
    return () => clearTimeout(id);
  }, [fallo]);

  return [juego, despachar] as const;
}

function Puerta() {
  const [juego, despachar] = useJuego(azar);

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
            onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
      <p className="segundos">Segundos: {juego.segundos}</p>
    </main>
  );
}

function Practica() {
  const [juego] = useJuego(() => 0);
  return <p className="practica">Práctica: {juego.cartas.length} cartas, {juego.fase}</p>;
}

export default function Torre() {
  return (
    <>
      <Puerta />
      <Practica />
    </>
  );
}
```

#### Al superarla
Al lado de la puerta de piedra aparece una puerta chiquita, de práctica. Cuando Vex juega en la grande, la chiquita ni se entera: cada una tiene su propio juego. —Un gancho, dos puertas —dice Ohm.

#### Imagen
- La puerta de piedra grande y, al lado, una puerta chiquita de práctica con sus runas boca abajo.
- Ohm (robot bajito de latón, un ojo ámbar, escoba de luz) señala la chiquita.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N03-P5 · El mazo que se mezcla sin parar

```meta
lugar: La puerta de piedra de la Torre
personajes: Vex, Gheco, Zus
criatura: troll
carta: El estado inicial, una vez | useReducer(reducer, nuevoJuego(mazoNuevo())) arma el mazo en cada dibujo · useReducer(reducer, undefined, () => nuevoJuego(mazoNuevo()))
recompensa: xp 15, monedas 4
```

#### Escena
Zus anota cada vez que alguien mezcla las runas. Y anota, y anota: cada segundo, una mezcla nueva que nadie usa. —¿Quién está mezclando? —pregunta.

#### Gheco sugiere
`useReducer(reducer, nuevoJuego(mazoNuevo()))` llama a `mazoNuevo()` en **cada** dibujo (React usa el valor solo la primera vez y tira los demás). Con la **función** del tercer argumento, React la llama **una** vez:

```tsx
useReducer(reducer, undefined, () => nuevoJuego(mazoNuevo()));
```

(En el código, `mezclas++` suma uno: es lo mismo que `mezclas = mezclas + 1`.)

#### Desafío
Hacé que el mazo se mezcle una sola vez.

#### Pasos
1. Tocá **Ejecutar**: en la salida hay una mezcla por cada dibujo.
2. Cambiá el `useReducer` por el de arriba.
3. Tocá **Ejecutar**. Tiene que haber **una** sola mezcla.

#### Archivos
runas.ts
```tsx
export type Runa = { clave: string; cara: string; nombre: string };
export type EstadoCarta = 'oculta' | 'visible' | 'encontrada';
export type Carta = Runa & { id: number; estado: EstadoCarta };
export type Azar = () => number;

export const RUNAS: Runa[] = [
  { clave: 'fehu', cara: 'ᚠ', nombre: 'Fehu, la riqueza' },
  { clave: 'uruz', cara: 'ᚢ', nombre: 'Uruz, la fuerza' },
];

export function crearCartas(runas: readonly Runa[]): Carta[] {
  return runas.flatMap((runa, i): Carta[] => [
    { id: i * 2 + 1, ...runa, estado: 'oculta' },
    { id: i * 2 + 2, ...runa, estado: 'oculta' },
  ]);
}

export function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function marcar(cartas: readonly Carta[], ids: readonly number[], estado: EstadoCarta): Carta[] {
  return cartas.map((c) => (ids.includes(c.id) ? { ...c, estado } : c));
}
```

#### Eventos
```
click button "Carta 1"
esperar 2000
```

#### Estado
```
.segundos
```

#### Código inicial
```tsx
import { useEffect, useReducer } from 'react';
import { RUNAS, crearCartas, mezclar, marcar, type Carta, type Azar } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' }
  | { tipo: 'tic' }
  | { tipo: 'reiniciar'; cartas: Carta[] };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      if (j.fase === 'ganado') return j;
      if (j.elegidas.length >= 2) return j;
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      const encontradas = marcar(cartas, elegidas, 'encontrada');
      const gano = encontradas.every((c) => c.estado === 'encontrada');
      return { ...j, cartas: encontradas, elegidas: [], movimientos, fase: gano ? 'ganado' : 'jugando' };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
    case 'tic':
      return j.fase === 'jugando' ? { ...j, segundos: j.segundos + 1 } : j;
    case 'reiniciar':
      return nuevoJuego(accion.cartas);
  }
}

const DEMORA_FALLO = 900;

let mezclas = 0;
const azar: Azar = () => 0.999;
function mazoNuevo() {
  mezclas++;
  console.log('Mezcla número', mezclas);
  return mezclar(crearCartas(RUNAS), azar);
}

export default function Puerta() {
  const [juego, despachar] = useReducer(reducer, nuevoJuego(mazoNuevo()));

  const corriendo = juego.fase === 'jugando';
  useEffect(() => {
    if (!corriendo) return;
    const id = setInterval(() => despachar({ tipo: 'tic' }), 1000);
    return () => clearInterval(id);
  }, [corriendo]);

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
            onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
      <p className="segundos">Segundos: {juego.segundos}</p>
    </main>
  );
}
```

#### Salida esperada
```
Mezcla número 1
── Estado ──
.segundos: Segundos: 2
```

#### Solución
```tsx
import { useEffect, useReducer } from 'react';
import { RUNAS, crearCartas, mezclar, marcar, type Carta, type Azar } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' }
  | { tipo: 'tic' }
  | { tipo: 'reiniciar'; cartas: Carta[] };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      if (j.fase === 'ganado') return j;
      if (j.elegidas.length >= 2) return j;
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      const encontradas = marcar(cartas, elegidas, 'encontrada');
      const gano = encontradas.every((c) => c.estado === 'encontrada');
      return { ...j, cartas: encontradas, elegidas: [], movimientos, fase: gano ? 'ganado' : 'jugando' };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
    case 'tic':
      return j.fase === 'jugando' ? { ...j, segundos: j.segundos + 1 } : j;
    case 'reiniciar':
      return nuevoJuego(accion.cartas);
  }
}

const DEMORA_FALLO = 900;

let mezclas = 0;
const azar: Azar = () => 0.999;
function mazoNuevo() {
  mezclas++;
  console.log('Mezcla número', mezclas);
  return mezclar(crearCartas(RUNAS), azar);
}

export default function Puerta() {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mazoNuevo()));

  const corriendo = juego.fase === 'jugando';
  useEffect(() => {
    if (!corriendo) return;
    const id = setInterval(() => despachar({ tipo: 'tic' }), 1000);
    return () => clearInterval(id);
  }, [corriendo]);

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
            onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
      <p className="segundos">Segundos: {juego.segundos}</p>
    </main>
  );
}
```

#### Al superarla
Zus anota una sola mezcla, y la libreta deja de echar humo. Un troll de estática que se divertía revolviendo runas se aburre y se va.

#### Imagen
- Una libreta de luz con una sola línea anotada; un troll de estática yéndose con las manos en los bolsillos.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) aliviado.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N03-P6 · La puerta que juega sola

```meta
lugar: La puerta de piedra de la Torre
personajes: Vex, Gheco, Ohm, Zus, Jexa
carta: useJuego entero | el reducer con el estado inicial una vez · el cronómetro con [corriendo] · el fallo con [fallo] · las dos limpiezas · as const
recompensa: xp 20, oro 15
```

#### Escena
La puerta está lista para el gancho completo. La pantalla ya lo usa y ya muestra el aviso; falta escribir `useJuego` entero.

#### Gheco sugiere
Juntá todo lo del nodo adentro de `useJuego`:
- el `useReducer` con el estado inicial en una función;
- el cronómetro, con `[corriendo]` y su limpieza;
- el fallo, con `[fallo]` y su limpieza;
- `return [juego, despachar] as const;`.

#### Desafío
Escribí `useJuego` entero.

#### Pasos
1. Escribí el cuerpo de `useJuego` con las cuatro partes.
2. Tocá **Ejecutar**. Se juega una partida con un fallo: la puerta se tiene que abrir en `3` movimientos y `2` segundos, sin relojes andando.

#### Archivos
runas.ts
```tsx
export type Runa = { clave: string; cara: string; nombre: string };
export type EstadoCarta = 'oculta' | 'visible' | 'encontrada';
export type Carta = Runa & { id: number; estado: EstadoCarta };
export type Azar = () => number;

export const RUNAS: Runa[] = [
  { clave: 'fehu', cara: 'ᚠ', nombre: 'Fehu, la riqueza' },
  { clave: 'uruz', cara: 'ᚢ', nombre: 'Uruz, la fuerza' },
];

export function crearCartas(runas: readonly Runa[]): Carta[] {
  return runas.flatMap((runa, i): Carta[] => [
    { id: i * 2 + 1, ...runa, estado: 'oculta' },
    { id: i * 2 + 2, ...runa, estado: 'oculta' },
  ]);
}

export function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function marcar(cartas: readonly Carta[], ids: readonly number[], estado: EstadoCarta): Carta[] {
  return cartas.map((c) => (ids.includes(c.id) ? { ...c, estado } : c));
}
```

#### Eventos
```
click button "Carta 1"
click button "Carta 3"
esperar 2000
click button "Carta 1"
click button "Carta 2"
click button "Carta 3"
click button "Carta 4"
esperar 2000
```

#### Estado
```
.aviso
temporizadores
```

#### Código inicial
```tsx
import { useEffect, useReducer } from 'react';
import { RUNAS, crearCartas, mezclar, marcar, type Carta, type Azar } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' }
  | { tipo: 'tic' }
  | { tipo: 'reiniciar'; cartas: Carta[] };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      if (j.fase === 'ganado') return j;
      if (j.elegidas.length >= 2) return j;
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      const encontradas = marcar(cartas, elegidas, 'encontrada');
      const gano = encontradas.every((c) => c.estado === 'encontrada');
      return { ...j, cartas: encontradas, elegidas: [], movimientos, fase: gano ? 'ganado' : 'jugando' };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
    case 'tic':
      return j.fase === 'jugando' ? { ...j, segundos: j.segundos + 1 } : j;
    case 'reiniciar':
      return nuevoJuego(accion.cartas);
  }
}

const DEMORA_FALLO = 900;

const azar: Azar = () => 0.999;

function useJuego(azar: Azar) {
  // El reducer, el cronómetro y el fallo que se esconde
}

export default function Puerta() {
  const [juego, despachar] = useJuego(azar);
  const pares = juego.cartas.filter((c) => c.estado === 'encontrada').length / 2;
  const aviso = juego.fase === 'ganado'
    ? `¡La puerta se abre! ${juego.movimientos} movimientos en ${juego.segundos} segundos`
    : `${pares} de 2 pares`;

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
            onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
      <p className="segundos">Segundos: {juego.segundos}</p>
      <p className="aviso" role="status">{aviso}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.aviso: ¡La puerta se abre! 3 movimientos en 2 segundos
temporizadores: 0
```

#### Solución
```tsx
import { useEffect, useReducer } from 'react';
import { RUNAS, crearCartas, mezclar, marcar, type Carta, type Azar } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' }
  | { tipo: 'tic' }
  | { tipo: 'reiniciar'; cartas: Carta[] };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      if (j.fase === 'ganado') return j;
      if (j.elegidas.length >= 2) return j;
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      const encontradas = marcar(cartas, elegidas, 'encontrada');
      const gano = encontradas.every((c) => c.estado === 'encontrada');
      return { ...j, cartas: encontradas, elegidas: [], movimientos, fase: gano ? 'ganado' : 'jugando' };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
    case 'tic':
      return j.fase === 'jugando' ? { ...j, segundos: j.segundos + 1 } : j;
    case 'reiniciar':
      return nuevoJuego(accion.cartas);
  }
}

const DEMORA_FALLO = 900;

const azar: Azar = () => 0.999;

function useJuego(azar: Azar) {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(RUNAS), azar)));

  const corriendo = juego.fase === 'jugando';
  useEffect(() => {
    if (!corriendo) return;
    const id = setInterval(() => despachar({ tipo: 'tic' }), 1000);
    return () => clearInterval(id);
  }, [corriendo]);

  const fallo = juego.elegidas.length === 2;
  useEffect(() => {
    if (!fallo) return;
    const id = setTimeout(() => despachar({ tipo: 'ocultar' }), DEMORA_FALLO);
    return () => clearTimeout(id);
  }, [fallo]);

  return [juego, despachar] as const;
}

export default function Puerta() {
  const [juego, despachar] = useJuego(azar);
  const pares = juego.cartas.filter((c) => c.estado === 'encontrada').length / 2;
  const aviso = juego.fase === 'ganado'
    ? `¡La puerta se abre! ${juego.movimientos} movimientos en ${juego.segundos} segundos`
    : `${pares} de 2 pares`;

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} aria-label={`Carta ${c.id}`}
            onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
      <p className="segundos">Segundos: {juego.segundos}</p>
      <p className="aviso" role="status">{aviso}</p>
    </main>
  );
}
```

#### Al superarla
El fallo se esconde solo, el reloj cuenta solo y, cuando la última runa se pone dorada, el reloj se apaga solo. La puerta de piedra **se abre** de par en par, con un ruido de siglos.

Adentro, en penumbra, hay un taller enorme: mesas llenas de vidrios, herramientas colgadas y, al fondo, una **biblioteca** que sube hasta el techo. —El taller del Vidriero —susurra Jexa—. Nadie entró desde que se fue.

#### Imagen
- La puerta de piedra abierta de par en par; adentro, en penumbra, un taller enorme con mesas de vidrios, herramientas y una biblioteca hasta el techo.
- Jexa (medusa gigante de luz violeta con borde cian) asomando un tentáculo; Ohm, Zus y Vatio miran desde la puerta.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) da el primer paso adentro; Gheco en su hombro.

## R06-N04 · Las Runas Gemelas (4): una puerta para todos

```meta
tipo: tema
padre: R06-N03
precio: 10
criatura: ogre
temas: react.arquitectura
usa: react.accesibilidad, react.store, react.estilos, react.listas
```

### Crónica

La puerta del taller quedó abierta, pero Jexa no deja pasar a nadie todavía. —El Vidriero quería que esta puerta fuera un **juego para la ciudad** —dice—. Que la jueguen los chicos del Arcade, que la juegue Amancio con su lector, que haya un nivel fácil y uno difícil, y que quede anotado el mejor récord. Antes de entrar, terminala.

Amancio, que subió con su perro de cristal, pasa la mano por la piedra. —Por ahora, para mí, son doce botones que dicen *signo de pregunta*.

### Objetivos

- Darle a cada carta un **nombre accesible** que diga lo que se ve, y esconder la runa del lector (`aria-hidden`).
- **Derivar** el aviso del juego («1 de 3 pares», «No coinciden») y que se lea (`role="status"`).
- Guardar el **récord** con `persist` de Zustand, en un efecto que depende de `gano`.
- Cambiar de **nivel** con `key`: una partida nueva, limpia.
- Animar con **CSS** según la clase, respetando a quien pidió *reducir movimiento*.

### Antes de empezar

- R05-N06 (accesibilidad), R04-N05 (`persist`) y R03-N08 (la `key` estable).
- En estas micro-misiones, el motor está en `runas.ts` y el juego (el reducer y `useJuego`) en `juego.ts`: el archivo principal es **solo la pantalla**. Ahora hay tres runas: la difícil tiene seis cartas.

### Explicación

#### Una carta que se deja leer
```tsx
const nombre = (c: Carta) =>
  c.estado === 'oculta' ? `Carta ${c.id}, boca abajo` : `Carta ${c.id}, ${c.nombre}, ${c.estado}`;

<button aria-label={nombre(c)} …>
  <span aria-hidden="true">{c.estado === 'oculta' ? '?' : c.cara}</span>
</button>
```
El lector dice «Carta 3, Uruz, la fuerza, visible» en vez de «ᚢ» (que no le dice nada a nadie). La runa dibujada lleva `aria-hidden`.

#### El aviso, derivado
```tsx
const pares = juego.cartas.filter((c) => c.estado === 'encontrada').length / 2;
const aviso = juego.fase === 'ganado' ? '¡La puerta se abre!…'
  : juego.elegidas.length === 2 ? 'No coinciden: se dan vuelta'
  : `${pares} de ${total} pares`;

<p role="status">{aviso}</p>
```

#### El récord, con `persist`
```tsx
const gano = juego.fase === 'ganado';
useEffect(() => {
  if (gano) anotar(juego.movimientos);
}, [gano, anotar, juego.movimientos]);
```
Guardar el récord es **sincronizar con algo de afuera** (el almacenamiento) en un momento justo: al ganar. Por eso es un efecto. El almacén con `persist` (R04-N05) lo deja en `localStorage`.

#### Cambiar de nivel con `key`
```tsx
<Partida key={nivel} runas={runas} />
```
`useJuego` arma el mazo **una sola vez** (el tercer argumento de `useReducer`). Si cambia el nivel y la `Partida` sigue siendo la misma, sigue con el mazo viejo. Con `key={nivel}`, al cambiar de nivel React tira la partida vieja y arma una **nueva**, con su reducer y sus relojes limpios (R03-N08).

#### Animar con CSS, según la clase
React solo cambia la **clase** (`carta oculta`, `carta encontrada`); el navegador anima:

```css
.carta.encontrada { animation: brillo 0.6s; }
@keyframes brillo { from { filter: brightness(2); } to { filter: brightness(1); } }

@media (prefers-reduced-motion: reduce) {
  .carta.encontrada { animation: none; }
}
```
`prefers-reduced-motion` es lo que eligió en su sistema quien se marea con las animaciones: hay que respetarlo.

### Código de ejemplo

Es la solución de la última micro-misión: la puerta entera, con `runas.ts`, `juego.ts` y `runas.css`. Abrila desde ahí y jugala en el nivel difícil.

### ¿Para qué sirve?

Así se termina un proyecto: la misma lógica, pero pensada para **todas** las personas que lo van a usar, con lo que recuerda entre visitas y con niveles que arrancan de cero. Es lo que separa un ejercicio de algo que se puede publicar.

### Errores habituales

**Ogro: el nivel que no cambia.** Sin `key`, la partida vieja sigue con su mazo.

**El nombre que no dice nada.** Un botón con «ᚢ» o «?» no le sirve al lector: `aria-label` con lo que se ve.

**Guardar el récord mientras se dibuja.** Escribir en el almacenamiento va en un efecto, no en el cuerpo de la pieza.

**Animaciones para todos.** Sin `prefers-reduced-motion`, quien pidió menos movimiento las sufre igual.

### Referencias

- [Restablecer el estado con una key](https://es.react.dev/learn/preserving-and-resetting-state#option-2-resetting-state-with-a-key) (en castellano).
- [prefers-reduced-motion](https://developer.mozilla.org/es/docs/Web/CSS/@media/prefers-reduced-motion) (MDN, en castellano).

### Micro-misión R06-N04-P1 · Doce signos de pregunta

```meta
lugar: La puerta del taller del Vidriero
personajes: Vex, Gheco, Amancio
carta: El nombre de la carta | aria-label={`Carta ${c.id}, boca abajo`} o con su nombre y estado · la runa con aria-hidden
recompensa: xp 10, oro 10
```

#### Escena
Amancio recorre la puerta con su lector y escucha: *«botón, signo de pregunta»*, doce veces. Da vuelta una y escucha: *«botón, ᚠ»*.

#### Gheco sugiere
Cada carta necesita un nombre que diga lo que se ve, y la runa dibujada se esconde del lector con `aria-hidden="true"` («escondido»):

```tsx
const nombre = (c: Carta) =>
  c.estado === 'oculta' ? `Carta ${c.id}, boca abajo` : `Carta ${c.id}, ${c.nombre}, ${c.estado}`;

<button … aria-label={nombre(c)}>
  <span aria-hidden="true">{c.estado === 'oculta' ? '?' : c.cara}</span>
</button>
```

#### Desafío
Dale nombre a cada carta.

#### Pasos
1. Antes del `return`, escribí la función `nombre`.
2. En el botón, agregá `aria-label={nombre(c)}`.
3. Envolvé lo de adentro del botón en `<span aria-hidden="true">…</span>`.
4. Tocá **Ejecutar**. Se da vuelta la primera carta.

#### Archivos
runas.ts
```tsx
export type Runa = { clave: string; cara: string; nombre: string };
export type EstadoCarta = 'oculta' | 'visible' | 'encontrada';
export type Carta = Runa & { id: number; estado: EstadoCarta };
export type Azar = () => number;

export const RUNAS: Runa[] = [
  { clave: 'fehu', cara: 'ᚠ', nombre: 'Fehu, la riqueza' },
  { clave: 'uruz', cara: 'ᚢ', nombre: 'Uruz, la fuerza' },
  { clave: 'ansuz', cara: 'ᚨ', nombre: 'Ansuz, la voz' },
];

export function crearCartas(runas: readonly Runa[]): Carta[] {
  return runas.flatMap((runa, i): Carta[] => [
    { id: i * 2 + 1, ...runa, estado: 'oculta' },
    { id: i * 2 + 2, ...runa, estado: 'oculta' },
  ]);
}

export function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function marcar(cartas: readonly Carta[], ids: readonly number[], estado: EstadoCarta): Carta[] {
  return cartas.map((c) => (ids.includes(c.id) ? { ...c, estado } : c));
}
```
juego.ts
```tsx
import { useEffect, useReducer } from 'react';
import { crearCartas, mezclar, marcar, type Carta, type Azar, type Runa } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
export type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' }
  | { tipo: 'tic' }
  | { tipo: 'reiniciar'; cartas: Carta[] };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      if (j.fase === 'ganado') return j;
      if (j.elegidas.length >= 2) return j;
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      const encontradas = marcar(cartas, elegidas, 'encontrada');
      const gano = encontradas.every((c) => c.estado === 'encontrada');
      return { ...j, cartas: encontradas, elegidas: [], movimientos, fase: gano ? 'ganado' : 'jugando' };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
    case 'tic':
      return j.fase === 'jugando' ? { ...j, segundos: j.segundos + 1 } : j;
    case 'reiniciar':
      return nuevoJuego(accion.cartas);
  }
}

const DEMORA_FALLO = 900;

export function useJuego(runas: readonly Runa[], azar: Azar) {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(runas), azar)));

  const corriendo = juego.fase === 'jugando';
  useEffect(() => {
    if (!corriendo) return;
    const id = setInterval(() => despachar({ tipo: 'tic' }), 1000);
    return () => clearInterval(id);
  }, [corriendo]);

  const fallo = juego.elegidas.length === 2;
  useEffect(() => {
    if (!fallo) return;
    const id = setTimeout(() => despachar({ tipo: 'ocultar' }), DEMORA_FALLO);
    return () => clearTimeout(id);
  }, [fallo]);

  return [juego, despachar] as const;
}
```

#### Eventos
```
click .muro button:nth-child(1)
```

#### Estado
```
button @aria-label
```

#### Código inicial
```tsx
import { RUNAS, type Azar, type Carta } from './runas';
import { useJuego } from './juego';

const azar: Azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useJuego(RUNAS.slice(0, 2), azar);

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
        <button key={c.id} className={c.estado}
          onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
          {c.estado === 'oculta' ? '?' : c.cara}
        </button>
        ))}
      </div>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
button @aria-label: Carta 1, Fehu, la riqueza, visible
button @aria-label: Carta 2, boca abajo
button @aria-label: Carta 3, boca abajo
button @aria-label: Carta 4, boca abajo
```

#### Solución
```tsx
import { RUNAS, type Azar, type Carta } from './runas';
import { useJuego } from './juego';

const azar: Azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useJuego(RUNAS.slice(0, 2), azar);
  const nombre = (c: Carta) => (c.estado === 'oculta' ? `Carta ${c.id}, boca abajo` : `Carta ${c.id}, ${c.nombre}, ${c.estado}`);

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
        <button key={c.id} className={c.estado} aria-label={nombre(c)}
          onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
          <span aria-hidden="true">{c.estado === 'oculta' ? '?' : c.cara}</span>
        </button>
        ))}
      </div>
    </main>
  );
}
```

#### Al superarla
El lector de Amancio dice: *«Carta 1, Fehu, la riqueza, visible»*. Amancio sonríe: —Fehu. La riqueza. Ahora sí sé qué tengo en la mano.

#### Imagen
- La puerta del taller con las runas; sobre una, un globo de luz con su nombre: *Fehu, la riqueza*.
- Amancio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) con la mano en la piedra; su perro guía de cristal.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N04-P2 · El aviso de la puerta

```meta
lugar: La puerta del taller del Vidriero
personajes: Vex, Gheco, Amancio
carta: El aviso derivado | se calcula del juego en cada dibujo · ganado, un fallo a la vista o cuántos pares · role="status"
recompensa: xp 10, oro 10
```

#### Escena
La puerta tiene un aviso para contar cómo va el juego, pero está siempre vacío. Amancio no sabe si encontró un par o si falló.

#### Gheco sugiere
El aviso **no** se guarda: se calcula del juego en cada dibujo.

```tsx
const pares = juego.cartas.filter((c) => c.estado === 'encontrada').length / 2;
const total = juego.cartas.length / 2;
const aviso = juego.fase === 'ganado'
  ? `¡La puerta se abre! ${juego.movimientos} movimientos`
  : juego.elegidas.length === 2 ? 'No coinciden: se dan vuelta' : `${pares} de ${total} pares`;
```

#### Desafío
Calculá el aviso.

#### Pasos
1. Cambiá `const aviso = '';` por las líneas de arriba.
2. Tocá **Ejecutar**. Se encuentra un par y después se falla.

#### Archivos
runas.ts
```tsx
export type Runa = { clave: string; cara: string; nombre: string };
export type EstadoCarta = 'oculta' | 'visible' | 'encontrada';
export type Carta = Runa & { id: number; estado: EstadoCarta };
export type Azar = () => number;

export const RUNAS: Runa[] = [
  { clave: 'fehu', cara: 'ᚠ', nombre: 'Fehu, la riqueza' },
  { clave: 'uruz', cara: 'ᚢ', nombre: 'Uruz, la fuerza' },
  { clave: 'ansuz', cara: 'ᚨ', nombre: 'Ansuz, la voz' },
];

export function crearCartas(runas: readonly Runa[]): Carta[] {
  return runas.flatMap((runa, i): Carta[] => [
    { id: i * 2 + 1, ...runa, estado: 'oculta' },
    { id: i * 2 + 2, ...runa, estado: 'oculta' },
  ]);
}

export function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function marcar(cartas: readonly Carta[], ids: readonly number[], estado: EstadoCarta): Carta[] {
  return cartas.map((c) => (ids.includes(c.id) ? { ...c, estado } : c));
}
```
juego.ts
```tsx
import { useEffect, useReducer } from 'react';
import { crearCartas, mezclar, marcar, type Carta, type Azar, type Runa } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
export type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' }
  | { tipo: 'tic' }
  | { tipo: 'reiniciar'; cartas: Carta[] };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      if (j.fase === 'ganado') return j;
      if (j.elegidas.length >= 2) return j;
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      const encontradas = marcar(cartas, elegidas, 'encontrada');
      const gano = encontradas.every((c) => c.estado === 'encontrada');
      return { ...j, cartas: encontradas, elegidas: [], movimientos, fase: gano ? 'ganado' : 'jugando' };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
    case 'tic':
      return j.fase === 'jugando' ? { ...j, segundos: j.segundos + 1 } : j;
    case 'reiniciar':
      return nuevoJuego(accion.cartas);
  }
}

const DEMORA_FALLO = 900;

export function useJuego(runas: readonly Runa[], azar: Azar) {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(runas), azar)));

  const corriendo = juego.fase === 'jugando';
  useEffect(() => {
    if (!corriendo) return;
    const id = setInterval(() => despachar({ tipo: 'tic' }), 1000);
    return () => clearInterval(id);
  }, [corriendo]);

  const fallo = juego.elegidas.length === 2;
  useEffect(() => {
    if (!fallo) return;
    const id = setTimeout(() => despachar({ tipo: 'ocultar' }), DEMORA_FALLO);
    return () => clearTimeout(id);
  }, [fallo]);

  return [juego, despachar] as const;
}
```

#### Eventos
```
click .muro button:nth-child(1)
click .muro button:nth-child(2)
click .muro button:nth-child(3)
click .muro button:nth-child(5)
```

#### Estado
```
.aviso
.aviso @role
```

#### Código inicial
```tsx
import { RUNAS, type Azar, type Carta } from './runas';
import { useJuego } from './juego';

const azar: Azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useJuego(RUNAS, azar);
  const nombre = (c: Carta) => (c.estado === 'oculta' ? `Carta ${c.id}, boca abajo` : `Carta ${c.id}, ${c.nombre}, ${c.estado}`);
  const aviso = '';

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
        <button key={c.id} className={c.estado} aria-label={nombre(c)}
          onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
          <span aria-hidden="true">{c.estado === 'oculta' ? '?' : c.cara}</span>
        </button>
        ))}
      </div>
      <p className="aviso" role="status">{aviso}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.aviso: No coinciden: se dan vuelta
.aviso @role: status
```

#### Solución
```tsx
import { RUNAS, type Azar, type Carta } from './runas';
import { useJuego } from './juego';

const azar: Azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useJuego(RUNAS, azar);
  const nombre = (c: Carta) => (c.estado === 'oculta' ? `Carta ${c.id}, boca abajo` : `Carta ${c.id}, ${c.nombre}, ${c.estado}`);
  const pares = juego.cartas.filter((c) => c.estado === 'encontrada').length / 2;
  const total = juego.cartas.length / 2;
  const aviso = juego.fase === 'ganado'
    ? `¡La puerta se abre! ${juego.movimientos} movimientos`
    : juego.elegidas.length === 2 ? 'No coinciden: se dan vuelta' : `${pares} de ${total} pares`;

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
        <button key={c.id} className={c.estado} aria-label={nombre(c)}
          onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
          <span aria-hidden="true">{c.estado === 'oculta' ? '?' : c.cara}</span>
        </button>
        ))}
      </div>
      <p className="aviso" role="status">{aviso}</p>
    </main>
  );
}
```

#### Al superarla
El aviso cuenta el juego en voz alta: *«1 de 3 pares»*, y después: *«No coinciden: se dan vuelta»*. Amancio se ríe: —¡Fallé! Pero por lo menos me enteré.

#### Imagen
- La puerta del taller con un aviso de luz: *No coinciden: se dan vuelta*; ondas de sonido que salen del aviso.
- Amancio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) riéndose.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N04-P3 · El récord de la puerta

```meta
lugar: La puerta del taller del Vidriero
personajes: Vex, Gheco, Zus, Lía, Tomi, Bru
carta: El récord | persist guarda en localStorage · useEffect(() => { if (gano) anotar(juego.movimientos); }, [gano, …]) · al ganar, una vez
recompensa: xp 15, monedas 3
```

#### Escena
Los chicos del Arcade subieron a jugar: Lía tiene el récord, **5** movimientos, guardado en la puerta. Vex gana en 2… y el récord sigue diciendo 5.

#### Gheco sugiere
Guardar el récord es sincronizar con lo de afuera, **al ganar**: un efecto que depende de `gano`.

```tsx
useEffect(() => {
  if (gano) anotar(juego.movimientos);
}, [gano, anotar, juego.movimientos]);
```

`anotar` (en el almacén) solo lo cambia si es mejor.

#### Desafío
Anotá el récord al ganar.

#### Pasos
1. Agregá `useEffect` al `import` de `'react'`.
2. Donde dice `// Anotá el récord al ganar`, escribí el efecto.
3. Tocá **Ejecutar**. El récord tiene que pasar de 5 a 2, también en lo guardado.

#### Archivos
runas.ts
```tsx
export type Runa = { clave: string; cara: string; nombre: string };
export type EstadoCarta = 'oculta' | 'visible' | 'encontrada';
export type Carta = Runa & { id: number; estado: EstadoCarta };
export type Azar = () => number;

export const RUNAS: Runa[] = [
  { clave: 'fehu', cara: 'ᚠ', nombre: 'Fehu, la riqueza' },
  { clave: 'uruz', cara: 'ᚢ', nombre: 'Uruz, la fuerza' },
  { clave: 'ansuz', cara: 'ᚨ', nombre: 'Ansuz, la voz' },
];

export function crearCartas(runas: readonly Runa[]): Carta[] {
  return runas.flatMap((runa, i): Carta[] => [
    { id: i * 2 + 1, ...runa, estado: 'oculta' },
    { id: i * 2 + 2, ...runa, estado: 'oculta' },
  ]);
}

export function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function marcar(cartas: readonly Carta[], ids: readonly number[], estado: EstadoCarta): Carta[] {
  return cartas.map((c) => (ids.includes(c.id) ? { ...c, estado } : c));
}
```
juego.ts
```tsx
import { useEffect, useReducer } from 'react';
import { crearCartas, mezclar, marcar, type Carta, type Azar, type Runa } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
export type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' }
  | { tipo: 'tic' }
  | { tipo: 'reiniciar'; cartas: Carta[] };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      if (j.fase === 'ganado') return j;
      if (j.elegidas.length >= 2) return j;
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      const encontradas = marcar(cartas, elegidas, 'encontrada');
      const gano = encontradas.every((c) => c.estado === 'encontrada');
      return { ...j, cartas: encontradas, elegidas: [], movimientos, fase: gano ? 'ganado' : 'jugando' };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
    case 'tic':
      return j.fase === 'jugando' ? { ...j, segundos: j.segundos + 1 } : j;
    case 'reiniciar':
      return nuevoJuego(accion.cartas);
  }
}

const DEMORA_FALLO = 900;

export function useJuego(runas: readonly Runa[], azar: Azar) {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(runas), azar)));

  const corriendo = juego.fase === 'jugando';
  useEffect(() => {
    if (!corriendo) return;
    const id = setInterval(() => despachar({ tipo: 'tic' }), 1000);
    return () => clearInterval(id);
  }, [corriendo]);

  const fallo = juego.elegidas.length === 2;
  useEffect(() => {
    if (!fallo) return;
    const id = setTimeout(() => despachar({ tipo: 'ocultar' }), DEMORA_FALLO);
    return () => clearTimeout(id);
  }, [fallo]);

  return [juego, despachar] as const;
}
```

#### Almacenamiento
```
local runas-record = {"state":{"mejor":5},"version":0}
```

#### Eventos
```
click .muro button:nth-child(1)
click .muro button:nth-child(2)
click .muro button:nth-child(3)
click .muro button:nth-child(4)
```

#### Estado
```
.record
local runas-record
```

#### Código inicial
```tsx
import { useEffect } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { RUNAS, type Azar, type Carta } from './runas';
import { useJuego } from './juego';

type Marca = { mejor: number | null; anotar: (movimientos: number) => void };

const useRecord = create<Marca>()(
  persist(
    (set, get) => ({
      mejor: null,
      anotar: (movimientos) => {
        const mejor = get().mejor;
        if (mejor === null || movimientos < mejor) set({ mejor: movimientos });
      },
    }),
    { name: 'runas-record' },
  ),
);

const azar: Azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useJuego(RUNAS.slice(0, 2), azar);
  const nombre = (c: Carta) => (c.estado === 'oculta' ? `Carta ${c.id}, boca abajo` : `Carta ${c.id}, ${c.nombre}, ${c.estado}`);
  const mejor = useRecord((s) => s.mejor);
  const anotar = useRecord((s) => s.anotar);
  const gano = juego.fase === 'ganado';

  // Anotá el récord al ganar

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
        <button key={c.id} className={c.estado} aria-label={nombre(c)}
          onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
          <span aria-hidden="true">{c.estado === 'oculta' ? '?' : c.cara}</span>
        </button>
        ))}
      </div>
      <p className="record">Récord: {mejor ?? '—'} movimientos</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.record: Récord: 2 movimientos
local runas-record: {"state":{"mejor":2},"version":0}
```

#### Solución
```tsx
import { useEffect } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { RUNAS, type Azar, type Carta } from './runas';
import { useJuego } from './juego';

type Marca = { mejor: number | null; anotar: (movimientos: number) => void };

const useRecord = create<Marca>()(
  persist(
    (set, get) => ({
      mejor: null,
      anotar: (movimientos) => {
        const mejor = get().mejor;
        if (mejor === null || movimientos < mejor) set({ mejor: movimientos });
      },
    }),
    { name: 'runas-record' },
  ),
);

const azar: Azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useJuego(RUNAS.slice(0, 2), azar);
  const nombre = (c: Carta) => (c.estado === 'oculta' ? `Carta ${c.id}, boca abajo` : `Carta ${c.id}, ${c.nombre}, ${c.estado}`);
  const mejor = useRecord((s) => s.mejor);
  const anotar = useRecord((s) => s.anotar);
  const gano = juego.fase === 'ganado';

  useEffect(() => {
    if (gano) anotar(juego.movimientos);
  }, [gano, anotar, juego.movimientos]);

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
        <button key={c.id} className={c.estado} aria-label={nombre(c)}
          onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
          <span aria-hidden="true">{c.estado === 'oculta' ? '?' : c.cara}</span>
        </button>
        ))}
      </div>
      <p className="record">Récord: {mejor ?? '—'} movimientos</p>
    </main>
  );
}
```

#### Al superarla
En la piedra, el récord cambia: *2 movimientos*. Lía abre la boca, indignada; Tomi aplaude; Bru ya está pidiendo jugar. Zus anota el récord en su libreta, por las dudas. —¡No, no, no! —se corrige enseguida—. Ya está guardado. Una sola verdad.

#### Imagen
- La puerta del taller con un cartel de récord: *2 movimientos*.
- Lía (12, campera cerrada violeta y trenza) indignada, Tomi (11, buzo celeste con capucha y auriculares) aplaude, Bru (8, campera amarilla) levanta la mano; Zus tachando su libreta.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N04-P4 · El nivel difícil

```meta
lugar: La puerta del taller del Vidriero
personajes: Vex, Gheco, Lía, Tomi
criatura: ogre
carta: Reiniciar con key | <Partida key={nivel} … /> · al cambiar la key, React arma una partida nueva con su estado limpio
recompensa: xp 15, monedas 3
```

#### Escena
Tomi elige el nivel **difícil**… y la puerta sigue con cuatro cartas. La partida vieja no se enteró del cambio: su mazo se armó una sola vez.

#### Gheco sugiere
`useJuego` arma el mazo **una vez**. Para empezar una partida nueva al cambiar de nivel, dale a `Partida` una `key` que cambie con el nivel:

```tsx
<Partida key={nivel} runas={runas} />
```

#### Desafío
Hacé que el nivel difícil arme una partida nueva.

#### Pasos
1. Tocá **Ejecutar**: después de *Difícil* siguen 4 cartas.
2. Agregale `key={nivel}` a `<Partida … />`.
3. Tocá **Ejecutar**. Tienen que ser `6`.

#### Archivos
runas.ts
```tsx
export type Runa = { clave: string; cara: string; nombre: string };
export type EstadoCarta = 'oculta' | 'visible' | 'encontrada';
export type Carta = Runa & { id: number; estado: EstadoCarta };
export type Azar = () => number;

export const RUNAS: Runa[] = [
  { clave: 'fehu', cara: 'ᚠ', nombre: 'Fehu, la riqueza' },
  { clave: 'uruz', cara: 'ᚢ', nombre: 'Uruz, la fuerza' },
  { clave: 'ansuz', cara: 'ᚨ', nombre: 'Ansuz, la voz' },
];

export function crearCartas(runas: readonly Runa[]): Carta[] {
  return runas.flatMap((runa, i): Carta[] => [
    { id: i * 2 + 1, ...runa, estado: 'oculta' },
    { id: i * 2 + 2, ...runa, estado: 'oculta' },
  ]);
}

export function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function marcar(cartas: readonly Carta[], ids: readonly number[], estado: EstadoCarta): Carta[] {
  return cartas.map((c) => (ids.includes(c.id) ? { ...c, estado } : c));
}
```
juego.ts
```tsx
import { useEffect, useReducer } from 'react';
import { crearCartas, mezclar, marcar, type Carta, type Azar, type Runa } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
export type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' }
  | { tipo: 'tic' }
  | { tipo: 'reiniciar'; cartas: Carta[] };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      if (j.fase === 'ganado') return j;
      if (j.elegidas.length >= 2) return j;
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      const encontradas = marcar(cartas, elegidas, 'encontrada');
      const gano = encontradas.every((c) => c.estado === 'encontrada');
      return { ...j, cartas: encontradas, elegidas: [], movimientos, fase: gano ? 'ganado' : 'jugando' };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
    case 'tic':
      return j.fase === 'jugando' ? { ...j, segundos: j.segundos + 1 } : j;
    case 'reiniciar':
      return nuevoJuego(accion.cartas);
  }
}

const DEMORA_FALLO = 900;

export function useJuego(runas: readonly Runa[], azar: Azar) {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(runas), azar)));

  const corriendo = juego.fase === 'jugando';
  useEffect(() => {
    if (!corriendo) return;
    const id = setInterval(() => despachar({ tipo: 'tic' }), 1000);
    return () => clearInterval(id);
  }, [corriendo]);

  const fallo = juego.elegidas.length === 2;
  useEffect(() => {
    if (!fallo) return;
    const id = setTimeout(() => despachar({ tipo: 'ocultar' }), DEMORA_FALLO);
    return () => clearTimeout(id);
  }, [fallo]);

  return [juego, despachar] as const;
}
```

#### Eventos
```
click button "Difícil"
```

#### Estado
```
.cuantas
```

#### Código inicial
```tsx
import { useState } from 'react';
import { RUNAS, type Azar, type Runa } from './runas';
import { useJuego } from './juego';

const azar: Azar = () => 0.999;

function Partida({ runas }: { runas: readonly Runa[] }) {
  const [juego, despachar] = useJuego(runas, azar);
  return (
    <section>
      <p className="cuantas">{juego.cartas.length} cartas</p>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
    </section>
  );
}

type Nivel = 'facil' | 'dificil';

export default function Puerta() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const runas = nivel === 'facil' ? RUNAS.slice(0, 2) : RUNAS;
  return (
    <main>
      <button onClick={() => setNivel('facil')}>Fácil</button>
      <button onClick={() => setNivel('dificil')}>Difícil</button>
      <Partida runas={runas} />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.cuantas: 6 cartas
```

#### Solución
```tsx
import { useState } from 'react';
import { RUNAS, type Azar, type Runa } from './runas';
import { useJuego } from './juego';

const azar: Azar = () => 0.999;

function Partida({ runas }: { runas: readonly Runa[] }) {
  const [juego, despachar] = useJuego(runas, azar);
  return (
    <section>
      <p className="cuantas">{juego.cartas.length} cartas</p>
      <div className="muro">
        {juego.cartas.map((c) => (
          <button key={c.id} className={c.estado} onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
            {c.estado === 'oculta' ? '?' : c.cara}
          </button>
        ))}
      </div>
    </section>
  );
}

type Nivel = 'facil' | 'dificil';

export default function Puerta() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const runas = nivel === 'facil' ? RUNAS.slice(0, 2) : RUNAS;
  return (
    <main>
      <button onClick={() => setNivel('facil')}>Fácil</button>
      <button onClick={() => setNivel('dificil')}>Difícil</button>
      <Partida key={nivel} runas={runas} />
    </main>
  );
}
```

#### Al superarla
Tomi toca *Difícil* y la puerta se reacomoda: seis runas boca abajo, una partida nueva. Un ogro de estática que estaba sentado sobre el mazo viejo se cae de cola.

#### Imagen
- La puerta del taller reacomodándose con seis runas; un ogro de estática cayéndose de cola.
- Tomi (11, buzo celeste con capucha y auriculares) con el dedo en *Difícil*; Lía mira.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N04-P5 · El brillo de las gemelas

```meta
lugar: La puerta del taller del Vidriero
personajes: Vex, Gheco, Tesela
carta: Animar con CSS | React cambia la clase (carta encontrada) · el navegador anima · prefers-reduced-motion: reduce, sin animación
recompensa: xp 15, monedas 4
```

#### Escena
Tesela, la Vitralista, sube a ver la puerta. Escribió un CSS para que las gemelas **brillen** al encontrarse, pero no brillan: el CSS busca `.carta.encontrada` y los botones solo tienen `encontrada`.

#### Gheco sugiere
El CSS anima según la **clase**. Cada botón tiene que llevar `carta` y su estado:

```tsx
className={`carta ${c.estado}`}
```

El CSS ya respeta `prefers-reduced-motion`.

#### Desafío
Hacé que brillen las gemelas.

#### Pasos
1. En el botón, cambiá `className={c.estado}` por ``className={`carta ${c.estado}`}``.
2. Tocá **Ejecutar**. Al encontrar un par, su animación tiene que ser `brillo`.

#### Archivos
runas.ts
```tsx
export type Runa = { clave: string; cara: string; nombre: string };
export type EstadoCarta = 'oculta' | 'visible' | 'encontrada';
export type Carta = Runa & { id: number; estado: EstadoCarta };
export type Azar = () => number;

export const RUNAS: Runa[] = [
  { clave: 'fehu', cara: 'ᚠ', nombre: 'Fehu, la riqueza' },
  { clave: 'uruz', cara: 'ᚢ', nombre: 'Uruz, la fuerza' },
  { clave: 'ansuz', cara: 'ᚨ', nombre: 'Ansuz, la voz' },
];

export function crearCartas(runas: readonly Runa[]): Carta[] {
  return runas.flatMap((runa, i): Carta[] => [
    { id: i * 2 + 1, ...runa, estado: 'oculta' },
    { id: i * 2 + 2, ...runa, estado: 'oculta' },
  ]);
}

export function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function marcar(cartas: readonly Carta[], ids: readonly number[], estado: EstadoCarta): Carta[] {
  return cartas.map((c) => (ids.includes(c.id) ? { ...c, estado } : c));
}
```
juego.ts
```tsx
import { useEffect, useReducer } from 'react';
import { crearCartas, mezclar, marcar, type Carta, type Azar, type Runa } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
export type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' }
  | { tipo: 'tic' }
  | { tipo: 'reiniciar'; cartas: Carta[] };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      if (j.fase === 'ganado') return j;
      if (j.elegidas.length >= 2) return j;
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      const encontradas = marcar(cartas, elegidas, 'encontrada');
      const gano = encontradas.every((c) => c.estado === 'encontrada');
      return { ...j, cartas: encontradas, elegidas: [], movimientos, fase: gano ? 'ganado' : 'jugando' };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
    case 'tic':
      return j.fase === 'jugando' ? { ...j, segundos: j.segundos + 1 } : j;
    case 'reiniciar':
      return nuevoJuego(accion.cartas);
  }
}

const DEMORA_FALLO = 900;

export function useJuego(runas: readonly Runa[], azar: Azar) {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(runas), azar)));

  const corriendo = juego.fase === 'jugando';
  useEffect(() => {
    if (!corriendo) return;
    const id = setInterval(() => despachar({ tipo: 'tic' }), 1000);
    return () => clearInterval(id);
  }, [corriendo]);

  const fallo = juego.elegidas.length === 2;
  useEffect(() => {
    if (!fallo) return;
    const id = setTimeout(() => despachar({ tipo: 'ocultar' }), DEMORA_FALLO);
    return () => clearTimeout(id);
  }, [fallo]);

  return [juego, despachar] as const;
}
```
runas.css
```css
.carta { transition: transform 0.4s; }
.carta.encontrada { animation: brillo 0.6s; }
@keyframes brillo { from { filter: brightness(2); } to { filter: brightness(1); } }
@media (prefers-reduced-motion: reduce) {
  .carta { transition: none; }
  .carta.encontrada { animation: none; }
}
```

#### Eventos
```
click .muro button:nth-child(1)
click .muro button:nth-child(2)
```

#### Estado
```
estilo .encontrada { animation-name }
```

#### Código inicial
```tsx
import { RUNAS, type Azar, type Carta } from './runas';
import { useJuego } from './juego';
import './runas.css';

const azar: Azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useJuego(RUNAS.slice(0, 2), azar);
  const nombre = (c: Carta) => (c.estado === 'oculta' ? `Carta ${c.id}, boca abajo` : `Carta ${c.id}, ${c.nombre}, ${c.estado}`);

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
        <button key={c.id} className={c.estado} aria-label={nombre(c)}
          onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
          <span aria-hidden="true">{c.estado === 'oculta' ? '?' : c.cara}</span>
        </button>
        ))}
      </div>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
estilo .encontrada { animation-name }: brillo
```

#### Solución
```tsx
import { RUNAS, type Azar, type Carta } from './runas';
import { useJuego } from './juego';
import './runas.css';

const azar: Azar = () => 0.999;

export default function Puerta() {
  const [juego, despachar] = useJuego(RUNAS.slice(0, 2), azar);
  const nombre = (c: Carta) => (c.estado === 'oculta' ? `Carta ${c.id}, boca abajo` : `Carta ${c.id}, ${c.nombre}, ${c.estado}`);

  return (
    <main>
      <div className="muro">
        {juego.cartas.map((c) => (
        <button key={c.id} className={`carta ${c.estado}`} aria-label={nombre(c)}
          onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
          <span aria-hidden="true">{c.estado === 'oculta' ? '?' : c.cara}</span>
        </button>
        ))}
      </div>
    </main>
  );
}
```

#### Al superarla
Las dos ᚠ se encuentran y brillan con un destello, como un vitral al sol. Tesela asiente: —Eso es vidrio de verdad. Yo aprendí con el Vidriero, ¿sabías?

#### Imagen
- Dos runas ᚠ con un destello de luz, como un vitral al sol.
- Tesela (mujer joven, pelo corto tornasolado, monóculo de cristal, sobretodo largo negro con líneas de luz) asiente con orgullo.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N04-P6 · La puerta terminada

```meta
lugar: La puerta del taller del Vidriero
personajes: Vex, Gheco, Jexa, Amancio, Lía, Tomi, Bru
carta: Las Runas Gemelas | el motor (runas.ts) · el juego (juego.ts) · la pantalla: nombres, aviso, récord, key y CSS
recompensa: xp 20, oro 15
```

#### Escena
Última vuelta antes de entrar al taller. Jexa revisa la puerta y encuentra tres cosas sin terminar: las cartas no tienen nombre, el récord no se anota y el nivel no cambia la partida.

#### Gheco sugiere
Las tres, de a una:
1. la función `nombre` y `aria-label={nombre(c)}` en el botón;
2. el efecto que anota el récord al ganar (y `useEffect` en el `import`);
3. `key={nivel}` en `<Partida … />`.

#### Desafío
Terminá la puerta.

#### Pasos
1. Escribí `nombre` (con `Carta` en el `import` de `./runas`) y ponela en el `aria-label`.
2. Escribí el efecto del récord.
3. Agregá la `key`.
4. Tocá **Ejecutar**. Se elige *Difícil* y se encuentran los tres pares.

#### Archivos
runas.ts
```tsx
export type Runa = { clave: string; cara: string; nombre: string };
export type EstadoCarta = 'oculta' | 'visible' | 'encontrada';
export type Carta = Runa & { id: number; estado: EstadoCarta };
export type Azar = () => number;

export const RUNAS: Runa[] = [
  { clave: 'fehu', cara: 'ᚠ', nombre: 'Fehu, la riqueza' },
  { clave: 'uruz', cara: 'ᚢ', nombre: 'Uruz, la fuerza' },
  { clave: 'ansuz', cara: 'ᚨ', nombre: 'Ansuz, la voz' },
];

export function crearCartas(runas: readonly Runa[]): Carta[] {
  return runas.flatMap((runa, i): Carta[] => [
    { id: i * 2 + 1, ...runa, estado: 'oculta' },
    { id: i * 2 + 2, ...runa, estado: 'oculta' },
  ]);
}

export function mezclar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function marcar(cartas: readonly Carta[], ids: readonly number[], estado: EstadoCarta): Carta[] {
  return cartas.map((c) => (ids.includes(c.id) ? { ...c, estado } : c));
}
```
juego.ts
```tsx
import { useEffect, useReducer } from 'react';
import { crearCartas, mezclar, marcar, type Carta, type Azar, type Runa } from './runas';

type Fase = 'esperando' | 'jugando' | 'ganado';
export type Juego = { cartas: Carta[]; elegidas: number[]; movimientos: number; segundos: number; fase: Fase };
type Accion =
  | { tipo: 'voltear'; id: number }
  | { tipo: 'ocultar' }
  | { tipo: 'tic' }
  | { tipo: 'reiniciar'; cartas: Carta[] };

function nuevoJuego(cartas: Carta[]): Juego {
  return { cartas, elegidas: [], movimientos: 0, segundos: 0, fase: 'esperando' };
}

function reducer(j: Juego, accion: Accion): Juego {
  switch (accion.tipo) {
    case 'voltear': {
      if (j.fase === 'ganado') return j;
      if (j.elegidas.length >= 2) return j;
      const carta = j.cartas.find((c) => c.id === accion.id);
      if (!carta || carta.estado !== 'oculta') return j;
      const elegidas = [...j.elegidas, carta.id];
      const cartas = marcar(j.cartas, [carta.id], 'visible');
      if (elegidas.length < 2) return { ...j, cartas, elegidas, fase: 'jugando' };

      const movimientos = j.movimientos + 1;
      const [a, b] = cartas.filter((c) => elegidas.includes(c.id));
      if (a.clave !== b.clave) return { ...j, cartas, elegidas, movimientos };
      const encontradas = marcar(cartas, elegidas, 'encontrada');
      const gano = encontradas.every((c) => c.estado === 'encontrada');
      return { ...j, cartas: encontradas, elegidas: [], movimientos, fase: gano ? 'ganado' : 'jugando' };
    }
    case 'ocultar':
      if (j.elegidas.length < 2) return j;
      return { ...j, cartas: marcar(j.cartas, j.elegidas, 'oculta'), elegidas: [] };
    case 'tic':
      return j.fase === 'jugando' ? { ...j, segundos: j.segundos + 1 } : j;
    case 'reiniciar':
      return nuevoJuego(accion.cartas);
  }
}

const DEMORA_FALLO = 900;

export function useJuego(runas: readonly Runa[], azar: Azar) {
  const [juego, despachar] = useReducer(reducer, undefined, () => nuevoJuego(mezclar(crearCartas(runas), azar)));

  const corriendo = juego.fase === 'jugando';
  useEffect(() => {
    if (!corriendo) return;
    const id = setInterval(() => despachar({ tipo: 'tic' }), 1000);
    return () => clearInterval(id);
  }, [corriendo]);

  const fallo = juego.elegidas.length === 2;
  useEffect(() => {
    if (!fallo) return;
    const id = setTimeout(() => despachar({ tipo: 'ocultar' }), DEMORA_FALLO);
    return () => clearTimeout(id);
  }, [fallo]);

  return [juego, despachar] as const;
}
```
runas.css
```css
.carta { transition: transform 0.4s; }
.carta.encontrada { animation: brillo 0.6s; }
@keyframes brillo { from { filter: brightness(2); } to { filter: brightness(1); } }
@media (prefers-reduced-motion: reduce) {
  .carta { transition: none; }
  .carta.encontrada { animation: none; }
}
```

#### Eventos
```
click button "Difícil"
click .muro button:nth-child(1)
click .muro button:nth-child(2)
click .muro button:nth-child(3)
click .muro button:nth-child(4)
click .muro button:nth-child(5)
click .muro button:nth-child(6)
```

#### Estado
```
.aviso
.record
.muro button @aria-label
```

#### Código inicial
```tsx
import { useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { RUNAS, type Azar, type Runa } from './runas';
import { useJuego } from './juego';
import './runas.css';

type Marca = { mejor: number | null; anotar: (movimientos: number) => void };

const useRecord = create<Marca>()(
  persist(
    (set, get) => ({
      mejor: null,
      anotar: (movimientos) => {
        const mejor = get().mejor;
        if (mejor === null || movimientos < mejor) set({ mejor: movimientos });
      },
    }),
    { name: 'runas-record' },
  ),
);

const azar: Azar = () => 0.999;

function Partida({ runas }: { runas: readonly Runa[] }) {
  const [juego, despachar] = useJuego(runas, azar);
  const mejor = useRecord((s) => s.mejor);
  const anotar = useRecord((s) => s.anotar);
  const gano = juego.fase === 'ganado';
  const pares = juego.cartas.filter((c) => c.estado === 'encontrada').length / 2;
  const total = juego.cartas.length / 2;
  const aviso = juego.fase === 'ganado'
    ? `¡La puerta se abre! ${juego.movimientos} movimientos`
    : juego.elegidas.length === 2 ? 'No coinciden: se dan vuelta' : `${pares} de ${total} pares`;

  return (
    <section>
      <div className="muro">
        {juego.cartas.map((c) => (
        <button key={c.id} className={`carta ${c.estado}`}
          onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
          <span aria-hidden="true">{c.estado === 'oculta' ? '?' : c.cara}</span>
        </button>
        ))}
      </div>
      <p className="aviso" role="status">{aviso}</p>
      <p className="record">Récord: {mejor ?? '—'} movimientos</p>
    </section>
  );
}

type Nivel = 'facil' | 'dificil';

export default function Puerta() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const runas = nivel === 'facil' ? RUNAS.slice(0, 2) : RUNAS;
  return (
    <main>
      <button onClick={() => setNivel('facil')}>Fácil</button>
      <button onClick={() => setNivel('dificil')}>Difícil</button>
      <Partida runas={runas} />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.aviso: ¡La puerta se abre! 3 movimientos
.record: Récord: 3 movimientos
.muro button @aria-label: Carta 1, Fehu, la riqueza, encontrada
.muro button @aria-label: Carta 2, Fehu, la riqueza, encontrada
.muro button @aria-label: Carta 3, Uruz, la fuerza, encontrada
.muro button @aria-label: Carta 4, Uruz, la fuerza, encontrada
.muro button @aria-label: Carta 5, Ansuz, la voz, encontrada
.muro button @aria-label: Carta 6, Ansuz, la voz, encontrada
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { RUNAS, type Azar, type Carta, type Runa } from './runas';
import { useJuego } from './juego';
import './runas.css';

type Marca = { mejor: number | null; anotar: (movimientos: number) => void };

const useRecord = create<Marca>()(
  persist(
    (set, get) => ({
      mejor: null,
      anotar: (movimientos) => {
        const mejor = get().mejor;
        if (mejor === null || movimientos < mejor) set({ mejor: movimientos });
      },
    }),
    { name: 'runas-record' },
  ),
);

const azar: Azar = () => 0.999;

function Partida({ runas }: { runas: readonly Runa[] }) {
  const [juego, despachar] = useJuego(runas, azar);
  const nombre = (c: Carta) => (c.estado === 'oculta' ? `Carta ${c.id}, boca abajo` : `Carta ${c.id}, ${c.nombre}, ${c.estado}`);
  const mejor = useRecord((s) => s.mejor);
  const anotar = useRecord((s) => s.anotar);
  const gano = juego.fase === 'ganado';
  useEffect(() => {
    if (gano) anotar(juego.movimientos);
  }, [gano, anotar, juego.movimientos]);
  const pares = juego.cartas.filter((c) => c.estado === 'encontrada').length / 2;
  const total = juego.cartas.length / 2;
  const aviso = juego.fase === 'ganado'
    ? `¡La puerta se abre! ${juego.movimientos} movimientos`
    : juego.elegidas.length === 2 ? 'No coinciden: se dan vuelta' : `${pares} de ${total} pares`;

  return (
    <section>
      <div className="muro">
        {juego.cartas.map((c) => (
        <button key={c.id} className={`carta ${c.estado}`} aria-label={nombre(c)}
          onClick={() => despachar({ tipo: 'voltear', id: c.id })}>
          <span aria-hidden="true">{c.estado === 'oculta' ? '?' : c.cara}</span>
        </button>
        ))}
      </div>
      <p className="aviso" role="status">{aviso}</p>
      <p className="record">Récord: {mejor ?? '—'} movimientos</p>
    </section>
  );
}

type Nivel = 'facil' | 'dificil';

export default function Puerta() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const runas = nivel === 'facil' ? RUNAS.slice(0, 2) : RUNAS;
  return (
    <main>
      <button onClick={() => setNivel('facil')}>Fácil</button>
      <button onClick={() => setNivel('dificil')}>Difícil</button>
      <Partida key={nivel} runas={runas} />
    </main>
  );
}
```

#### Al superarla
La puerta de las Runas Gemelas queda terminada: Amancio la juega con su lector, Bru la juega en fácil, Lía recupera su récord en difícil. Jexa deja pasar a todos.

Adentro del taller del Vidriero, sobre la mesa principal, Vex encuentra un **plano** de vidrio: es ella. Su cuerpo entero, dibujado con líneas finas, y en el pecho, donde ella tiene el hueco, una pieza dibujada con mucho cuidado y una sola palabra: *Biblioteca*.

#### Imagen
- El taller del Vidriero por dentro: mesas de vidrios y herramientas; sobre la mesa principal, un plano de vidrio con el dibujo de Vex y una pieza en el pecho marcada *Biblioteca*.
- Amancio con su perro, Lía, Tomi y Bru jugando en la puerta del fondo; Jexa (medusa gigante de luz violeta) asoma por una ventana.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) mira el plano con la mano en el pecho; Gheco.

## R06-N05 · La Biblioteca del Gremio (1): el modelo

```meta
tipo: tema
padre: R06-N04
precio: 10
criatura: ogre
temas: react.arquitectura
usa: react.estado, react.formularios, func.orden-superior
```

### Crónica

Al fondo del taller, detrás de una cortina de vidrio, está la **Biblioteca del Gremio**: estantes que suben hasta el techo, escaleras con ruedas y un mostrador cubierto de fichas de papel, desordenadas, con manchas de café. Sobre el mostrador, un cartel: *Préstamos: 14 días*.

El plano decía *Biblioteca*, así que Vex busca entre los estantes. Hay un lugar vacío, con una etiqueta: **Planos de piezas**. El libro no está. Alguien se lo llevó.

—¿Quién? —pregunta Vex.

Ohm revuelve las fichas, desesperado. —Acá nadie sabe quién tiene qué. Flux se llevó un libro hace semanas, Lía otro, y las fichas dicen cosas distintas. Esta biblioteca necesita lo mismo que la puerta: un **motor** con las reglas claras, escritas una sola vez. Pero no de un juego: de una app de **gestión**.

### Objetivos

- Escribir el **modelo** de una app de gestión: tipos y **reglas del negocio** como funciones puras.
- Guardar las fechas como texto `AAAA-MM-DD`, compararlas como texto y hacer cuentas de días.
- Pasar **hoy** como parámetro, nunca un `new Date()` escondido.
- **Derivar** lo que se puede calcular (los disponibles, el atraso) en vez de guardarlo.
- Escribir una regla que devuelve el **motivo** en palabras, listo para mostrar.

### Antes de empezar

- R06-N01 (el motor sin pantalla). Es la misma idea, para otra clase de app: libros, socios y préstamos.
- `Date` y `toISOString` se explican en la Feria (JavaScript). Acá solo se usan para sumar días.

### Explicación

#### Los tipos
```ts
type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
type Socio = { id: string; nombre: string };
type Prestamo = {
  id: string;
  libroId: string;          // se guarda el id, no el libro entero
  socioId: string;
  desde: string;            // '2026-12-07'
  vence: string;
  devuelto: string | null;  // null: el socio todavía lo tiene
};
```
Un préstamo guarda los **id** del libro y del socio. Si guardara una copia del libro, al cambiarle el título habría dos versiones distintas.

#### Fechas como texto
- `'2026-12-01' < '2026-12-07'` da `true`: con el formato `AAAA-MM-DD`, comparar textos es comparar fechas.
- Viajan en JSON tal cual y no tienen líos de horas ni de zonas horarias.
- Para sumar días, se pasa a número de días (en UTC) y se vuelve:

```ts
const MS_POR_DIA = 24 * 60 * 60 * 1000;
const aDia = (fecha: string) => Date.parse(`${fecha}T00:00:00Z`) / MS_POR_DIA;

function sumarDias(fecha: string, dias: number): string {
  return new Date((aDia(fecha) + dias) * MS_POR_DIA).toISOString().slice(0, 10);
}
```

#### Hoy, como parámetro
```ts
const estaVencido = (p: Prestamo, hoy: string) => p.devuelto === null && p.vence < hoy;
```
Si adentro estuviera `new Date()`, el resultado cambiaría según el día en que se mire. Con `hoy` como parámetro, la regla se puede revisar con cualquier fecha (igual que el azar en las Runas).

#### Derivar, no guardar
Cuántos ejemplares quedan **se calcula** de los préstamos:

```ts
function disponibles(libro: Libro, prestamos: readonly Prestamo[]): number {
  return libro.ejemplares - prestamos.filter((p) => p.libroId === libro.id && p.devuelto === null).length;
}
```
Un contador guardado aparte, tarde o temprano, no coincide con los préstamos.

#### La regla que explica
```ts
function motivoParaNoPrestar(libro, socio, prestamos, hoy): string | null
```
Devuelve `null` si se puede prestar, o el **motivo** en palabras («Flux tiene un préstamo vencido…»). La misma regla la usan la pantalla (para avisar) y, más adelante, el servidor (para decidir).

### Código de ejemplo

```tsx
import { useState } from 'react';

type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
type Socio = { id: string; nombre: string };
type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

const HOY = '2026-12-07';

const LIBROS: Libro[] = [
  { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
  { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
  { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
];

const SOCIOS: Socio[] = [
  { id: 's1', nombre: 'Ohm' },
  { id: 's2', nombre: 'Flux' },
  { id: 's3', nombre: 'Lía' },
];

const PRESTAMOS: Prestamo[] = [
  { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
  { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  { id: 'p3', libroId: 'l1', socioId: 's1', desde: '2026-10-01', vence: '2026-10-15', devuelto: '2026-10-10' },
];

const DIAS_DE_PRESTAMO = 14;

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const aDia = (fecha: string) => Date.parse(`${fecha}T00:00:00Z`) / MS_POR_DIA;

function sumarDias(fecha: string, dias: number): string {
  return new Date((aDia(fecha) + dias) * MS_POR_DIA).toISOString().slice(0, 10);
}

const diasEntre = (desde: string, hasta: string) => Math.round(aDia(hasta) - aDia(desde));

const formatearFecha = (fecha: string) => fecha.split('-').reverse().join('/');

const estaActivo = (p: Prestamo) => p.devuelto === null;
const estaVencido = (p: Prestamo, hoy: string) => estaActivo(p) && p.vence < hoy;
const diasDeAtraso = (p: Prestamo, hoy: string) => (estaVencido(p, hoy) ? diasEntre(p.vence, hoy) : 0);

function disponibles(libro: Libro, prestamos: readonly Prestamo[]): number {
  return libro.ejemplares - prestamos.filter((p) => p.libroId === libro.id && estaActivo(p)).length;
}

const MAXIMO_POR_SOCIO = 3;

function motivoParaNoPrestar(libro: Libro, socio: Socio, prestamos: readonly Prestamo[], hoy: string): string | null {
  const delSocio = prestamos.filter((p) => p.socioId === socio.id && estaActivo(p));
  if (delSocio.some((p) => p.libroId === libro.id)) return `${socio.nombre} ya tiene «${libro.titulo}»`;
  if (delSocio.some((p) => estaVencido(p, hoy))) return `${socio.nombre} tiene un préstamo vencido: primero tiene que devolverlo`;
  if (delSocio.length >= MAXIMO_POR_SOCIO) return `${socio.nombre} ya tiene ${MAXIMO_POR_SOCIO} libros prestados`;
  if (disponibles(libro, prestamos) <= 0) return `No quedan ejemplares de «${libro.titulo}»`;
  return null;
}

export default function Mostrador() {
  const [socioId, setSocioId] = useState('s1');
  const [libroId, setLibroId] = useState('l1');
  const [resultado, setResultado] = useState('');

  const vencidos = PRESTAMOS.filter((p) => estaVencido(p, HOY));

  const libro = (id: string) => LIBROS.find((l) => l.id === id)!;
  const socio = (id: string) => SOCIOS.find((s) => s.id === id)!;

  function revisar() {
    const motivo = motivoParaNoPrestar(libro(libroId), socio(socioId), PRESTAMOS, HOY);
    setResultado(motivo ?? `Se puede prestar: vence el ${formatearFecha(sumarDias(HOY, DIAS_DE_PRESTAMO))}`);
  }

  return (
    <main>
      <h2>Vencidos</h2>
      <ul>
        {vencidos.map((p) => (
          <li key={p.id}>{socio(p.socioId).nombre}: «{libro(p.libroId).titulo}», {diasDeAtraso(p, HOY)} días de atraso</li>
        ))}
      </ul>
      <select id="socio" value={socioId} onChange={(e) => setSocioId(e.target.value)}>
        {SOCIOS.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
      </select>
      <select id="libro" value={libroId} onChange={(e) => setLibroId(e.target.value)}>
        {LIBROS.map((l) => <option key={l.id} value={l.id}>{l.titulo}</option>)}
      </select>
      <button onClick={revisar}>Revisar</button>
      <p className="resultado" role="status">{resultado}</p>
    </main>
  );
}
```

### ¿Para qué sirve?

Así empieza toda app de gestión (una biblioteca, un turnero, un sistema de stock): con un modelo claro y reglas que se escriben **una** vez. Después la pantalla y el servidor solo las usan, y cuando una regla cambia, cambia en un solo lugar.

### Errores habituales

**Ogro: el contador guardado.** `prestados: 0` en el libro, y nadie lo actualizó: lo que se deriva se calcula.

**`new Date()` escondido en una regla.** El resultado depende del día. `hoy` entra como parámetro.

**Sumar días al número del día.** `'2026-12-25'` más 14 no es `'2026-12-39'`: pasá por días en UTC.

**Fechas en formato `DD/MM/AAAA` para guardar.** No se pueden comparar como texto. Ese formato es solo para **mostrar**.

### Referencias

- [Date.prototype.toISOString](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Global_Objects/Date/toISOString) (MDN, en castellano).
- [Elegir la estructura del estado: evitar lo redundante](https://es.react.dev/learn/choosing-the-state-structure#avoid-redundant-state) (en castellano).

### Micro-misión R06-N05-P1 · ¿Quién está atrasado?

```meta
lugar: La Biblioteca del Gremio
personajes: Vex, Gheco, Ohm
carta: Fechas como texto | '2026-12-01' < '2026-12-07' · vencido: todavía lo tiene y vence < hoy · hoy, como parámetro
recompensa: xp 10, oro 10
```

#### Escena
Ohm le muestra a Vex las tres fichas de préstamos que sobrevivieron al café. Quiere saber cuáles están **vencidas**, pero la regla de la biblioteca dice que ninguna.

#### Gheco sugiere
Un préstamo está vencido si el socio todavía lo tiene y la fecha de vencimiento ya pasó. Las fechas `AAAA-MM-DD` se comparan como texto:

```ts
const estaVencido = (p: Prestamo, hoy: string) => estaActivo(p) && p.vence < hoy;
```

#### Desafío
Escribí la regla del vencido.

#### Pasos
1. Cambiá `const estaVencido = (p: Prestamo, hoy: string) => false;` por la de arriba.
2. Tocá **Ejecutar**.

#### Estado
```
li
```

#### Código inicial
```tsx
type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
type Socio = { id: string; nombre: string };
type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

const HOY = '2026-12-07';

const LIBROS: Libro[] = [
  { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
  { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
  { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
];

const SOCIOS: Socio[] = [
  { id: 's1', nombre: 'Ohm' },
  { id: 's2', nombre: 'Flux' },
  { id: 's3', nombre: 'Lía' },
];

const PRESTAMOS: Prestamo[] = [
  { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
  { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  { id: 'p3', libroId: 'l1', socioId: 's1', desde: '2026-10-01', vence: '2026-10-15', devuelto: '2026-10-10' },
];

const estaActivo = (p: Prestamo) => p.devuelto === null;
const estaVencido = (p: Prestamo, hoy: string) => false;

function estado(p: Prestamo): string {
  if (!estaActivo(p)) return 'devuelto';
  return estaVencido(p, HOY) ? 'vencido' : 'al día';
}

export default function Mostrador() {
  return <ul>{PRESTAMOS.map((p) => <li key={p.id}>{p.id}: {estado(p)}</li>)}</ul>;
}
```

#### Salida esperada
```
── Estado ──
li: p1: vencido
li: p2: al día
li: p3: devuelto
```

#### Solución
```tsx
type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
type Socio = { id: string; nombre: string };
type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

const HOY = '2026-12-07';

const LIBROS: Libro[] = [
  { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
  { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
  { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
];

const SOCIOS: Socio[] = [
  { id: 's1', nombre: 'Ohm' },
  { id: 's2', nombre: 'Flux' },
  { id: 's3', nombre: 'Lía' },
];

const PRESTAMOS: Prestamo[] = [
  { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
  { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  { id: 'p3', libroId: 'l1', socioId: 's1', desde: '2026-10-01', vence: '2026-10-15', devuelto: '2026-10-10' },
];

const estaActivo = (p: Prestamo) => p.devuelto === null;
const estaVencido = (p: Prestamo, hoy: string) => estaActivo(p) && p.vence < hoy;

function estado(p: Prestamo): string {
  if (!estaActivo(p)) return 'devuelto';
  return estaVencido(p, HOY) ? 'vencido' : 'al día';
}

export default function Mostrador() {
  return <ul>{PRESTAMOS.map((p) => <li key={p.id}>{p.id}: {estado(p)}</li>)}</ul>;
}
```

#### Al superarla
La ficha de Flux se pone roja: *vencido*. La de Lía, verde. La de Ohm, gris: ya lo devolvió. —Flux… —suspira Ohm—. Siempre Flux.

#### Imagen
- El mostrador de la Biblioteca del Gremio con tres fichas de luz: una roja, una verde y una gris; estantes altísimos detrás.
- Ohm (robot bajito de latón, un ojo ámbar, escoba de luz) suspira.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N05-P2 · El 39 de diciembre

```meta
lugar: La Biblioteca del Gremio
personajes: Vex, Gheco, Ohm
carta: Sumar días | pasar la fecha a días en UTC, sumar y volver · new Date(ms).toISOString().slice(0, 10)
recompensa: xp 10, oro 10
```

#### Escena
Ohm calcula los vencimientos sumando 14 al número del día. Para un préstamo del 25 de diciembre, la ficha dice que vence el **39 de diciembre**.

#### Gheco sugiere
Pasá la fecha a número de días, sumá, y volvé a texto:

```ts
function sumarDias(fecha: string, dias: number): string {
  return new Date((aDia(fecha) + dias) * MS_POR_DIA).toISOString().slice(0, 10);
}
```

- `new Date(ms)` crea una fecha a partir de los milisegundos que pasaron desde 1970, y `Date.parse(texto)` hace lo contrario. Se usa **UTC** (la hora universal, sin husos horarios) para que un día dure siempre lo mismo.
- `aDia` ya está escrita; `toISOString()` da `'2027-01-08T00:00:00.000Z'` y `slice(0, 10)` se queda con los primeros 10 caracteres: la fecha.
- `fecha.split('-')` **parte** el texto en pedazos donde hay un guion: `'2027-01-08'` da `['2027', '01', '08']`.

#### Desafío
Arreglá `sumarDias`.

#### Pasos
1. Tocá **Ejecutar**: aparece `2026-12-39`.
2. Cambiá el cuerpo de `sumarDias` por el `return` de arriba.
3. Tocá **Ejecutar**.

#### Estado
```
.vence
```

#### Código inicial
```tsx
const HOY = '2026-12-07';

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const aDia = (fecha: string) => Date.parse(`${fecha}T00:00:00Z`) / MS_POR_DIA;

function sumarDias(fecha: string, dias: number): string {
  const [anio, mes, dia] = fecha.split('-');
  return `${anio}-${mes}-${Number(dia) + dias}`;
}

export default function Mostrador() {
  return (
    <ul>
      <li className="vence">{sumarDias(HOY, 14)}</li>
      <li className="vence">{sumarDias('2026-12-25', 14)}</li>
    </ul>
  );
}
```

#### Salida esperada
```
── Estado ──
.vence: 2026-12-21
.vence: 2027-01-08
```

#### Solución
```tsx
const HOY = '2026-12-07';

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const aDia = (fecha: string) => Date.parse(`${fecha}T00:00:00Z`) / MS_POR_DIA;

function sumarDias(fecha: string, dias: number): string {
  return new Date((aDia(fecha) + dias) * MS_POR_DIA).toISOString().slice(0, 10);
}

export default function Mostrador() {
  return (
    <ul>
      <li className="vence">{sumarDias(HOY, 14)}</li>
      <li className="vence">{sumarDias('2026-12-25', 14)}</li>
    </ul>
  );
}
```

#### Al superarla
El 39 de diciembre desaparece: el préstamo del 25 vence el 8 de enero, del año que viene. Ohm se rasca la cabeza de latón: —Nunca me había dado cuenta de que diciembre se terminaba.

#### Imagen
- Una ficha de luz donde *39/12* se tacha y aparece *08/01/2027*; un calendario de vidrio que pasa de año.
- Ohm (robot bajito de latón, un ojo ámbar) se rasca la cabeza.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N05-P3 · Los días de atraso

```meta
lugar: La Biblioteca del Gremio
personajes: Vex, Gheco, Flux
carta: El atraso | diasEntre(p.vence, hoy) solo si está vencido · si no, 0
recompensa: xp 15, monedas 3
```

#### Escena
Flux entra a la biblioteca con el libro bajo el brazo. —¿Cuántos días de atraso tengo? —pregunta. El cartel dice que Flux tiene 6… pero que Lía tiene **menos 11** y Ohm **53**.

#### Gheco sugiere
El atraso solo existe si el préstamo está vencido. Si no, es cero:

```ts
const diasDeAtraso = (p: Prestamo, hoy: string) => (estaVencido(p, hoy) ? diasEntre(p.vence, hoy) : 0);
```

#### Desafío
Arreglá `diasDeAtraso`.

#### Pasos
1. Tocá **Ejecutar**: aparecen `-11` y `53`.
2. Cambiá `diasDeAtraso` por la de arriba.
3. Tocá **Ejecutar**.

#### Estado
```
li
```

#### Código inicial
```tsx
type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
type Socio = { id: string; nombre: string };
type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

const HOY = '2026-12-07';

const LIBROS: Libro[] = [
  { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
  { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
  { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
];

const SOCIOS: Socio[] = [
  { id: 's1', nombre: 'Ohm' },
  { id: 's2', nombre: 'Flux' },
  { id: 's3', nombre: 'Lía' },
];

const PRESTAMOS: Prestamo[] = [
  { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
  { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  { id: 'p3', libroId: 'l1', socioId: 's1', desde: '2026-10-01', vence: '2026-10-15', devuelto: '2026-10-10' },
];

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const aDia = (fecha: string) => Date.parse(`${fecha}T00:00:00Z`) / MS_POR_DIA;

function sumarDias(fecha: string, dias: number): string {
  return new Date((aDia(fecha) + dias) * MS_POR_DIA).toISOString().slice(0, 10);
}

const diasEntre = (desde: string, hasta: string) => Math.round(aDia(hasta) - aDia(desde));

const estaActivo = (p: Prestamo) => p.devuelto === null;
const estaVencido = (p: Prestamo, hoy: string) => estaActivo(p) && p.vence < hoy;
const diasDeAtraso = (p: Prestamo, hoy: string) => diasEntre(p.vence, hoy);

const nombre = (id: string) => SOCIOS.find((s) => s.id === id)?.nombre ?? '?';

export default function Mostrador() {
  return <ul>{PRESTAMOS.map((p) => <li key={p.id}>{nombre(p.socioId)}: {diasDeAtraso(p, HOY)}</li>)}</ul>;
}
```

#### Salida esperada
```
── Estado ──
li: Flux: 6
li: Lía: 0
li: Ohm: 0
```

#### Solución
```tsx
type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
type Socio = { id: string; nombre: string };
type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

const HOY = '2026-12-07';

const LIBROS: Libro[] = [
  { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
  { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
  { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
];

const SOCIOS: Socio[] = [
  { id: 's1', nombre: 'Ohm' },
  { id: 's2', nombre: 'Flux' },
  { id: 's3', nombre: 'Lía' },
];

const PRESTAMOS: Prestamo[] = [
  { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
  { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  { id: 'p3', libroId: 'l1', socioId: 's1', desde: '2026-10-01', vence: '2026-10-15', devuelto: '2026-10-10' },
];

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const aDia = (fecha: string) => Date.parse(`${fecha}T00:00:00Z`) / MS_POR_DIA;

function sumarDias(fecha: string, dias: number): string {
  return new Date((aDia(fecha) + dias) * MS_POR_DIA).toISOString().slice(0, 10);
}

const diasEntre = (desde: string, hasta: string) => Math.round(aDia(hasta) - aDia(desde));

const estaActivo = (p: Prestamo) => p.devuelto === null;
const estaVencido = (p: Prestamo, hoy: string) => estaActivo(p) && p.vence < hoy;
const diasDeAtraso = (p: Prestamo, hoy: string) => (estaVencido(p, hoy) ? diasEntre(p.vence, hoy) : 0);

const nombre = (id: string) => SOCIOS.find((s) => s.id === id)?.nombre ?? '?';

export default function Mostrador() {
  return <ul>{PRESTAMOS.map((p) => <li key={p.id}>{nombre(p.socioId)}: {diasDeAtraso(p, HOY)}</li>)}</ul>;
}
```

#### Al superarla
El cartel se corrige: Flux, 6 días; Lía y Ohm, nada. Flux deja *Los hilos de Jexa* en el mostrador, avergonzado. —Seis días. Perdón. Estaba arreglando un cartel… o siete.

#### Imagen
- Flux (muchacho flaco de unos 20 años, mono de trabajo oscuro y cerrado con ribetes de neón naranja, visor levantado) deja un libro en el mostrador, avergonzado.
- Un cartel de luz: *Flux: 6*.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N05-P4 · El contador que mentía

```meta
lugar: La Biblioteca del Gremio
personajes: Vex, Gheco, Ohm, Zus
criatura: ogre
carta: Derivar los disponibles | ejemplares menos los préstamos activos de ese libro · un contador guardado aparte se desactualiza
recompensa: xp 15, monedas 3
```

#### Escena
Cada libro tiene anotado cuántos ejemplares están **prestados**. Pero nadie actualizó ese número: dice que *Los hilos de Jexa* tiene uno disponible, y Flux todavía lo tiene. Zus se pone nervioso: —¡Dos verdades! ¡Otra vez dos verdades!

#### Gheco sugiere
Los disponibles **se calculan** de los préstamos activos:

```ts
return libro.ejemplares - prestamos.filter((p) => p.libroId === libro.id && estaActivo(p)).length;
```

El campo `prestados` sobra: después de arreglarlo, podés borrarlo del tipo y de los datos.

#### Desafío
Calculá los disponibles.

#### Pasos
1. Tocá **Ejecutar**: dice `2` en *Cartas de neón* y `1` en *Los hilos de Jexa*.
2. Cambiá el `return` de `disponibles` por el de arriba.
3. Tocá **Ejecutar**.

#### Estado
```
li
```

#### Código inicial
```tsx
type Libro = { id: string; titulo: string; autor: string; ejemplares: number; prestados: number };
type Socio = { id: string; nombre: string };
type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

const HOY = '2026-12-07';

const LIBROS: Libro[] = [
  { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1, prestados: 0 },
  { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2, prestados: 0 },
  { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1, prestados: 0 },
];

const SOCIOS: Socio[] = [
  { id: 's1', nombre: 'Ohm' },
  { id: 's2', nombre: 'Flux' },
  { id: 's3', nombre: 'Lía' },
];

const PRESTAMOS: Prestamo[] = [
  { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
  { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  { id: 'p3', libroId: 'l1', socioId: 's1', desde: '2026-10-01', vence: '2026-10-15', devuelto: '2026-10-10' },
];

const estaActivo = (p: Prestamo) => p.devuelto === null;

function disponibles(libro: Libro, prestamos: readonly Prestamo[]): number {
  return libro.ejemplares - libro.prestados;
}

export default function Mostrador() {
  return <ul>{LIBROS.map((l) => <li key={l.id}>{l.titulo}: {disponibles(l, PRESTAMOS)}</li>)}</ul>;
}
```

#### Salida esperada
```
── Estado ──
li: Manual del Vidriero: 1
li: Cartas de neón: 1
li: Los hilos de Jexa: 0
```

#### Solución
```tsx
type Libro = { id: string; titulo: string; autor: string; ejemplares: number; prestados: number };
type Socio = { id: string; nombre: string };
type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

const HOY = '2026-12-07';

const LIBROS: Libro[] = [
  { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1, prestados: 0 },
  { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2, prestados: 0 },
  { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1, prestados: 0 },
];

const SOCIOS: Socio[] = [
  { id: 's1', nombre: 'Ohm' },
  { id: 's2', nombre: 'Flux' },
  { id: 's3', nombre: 'Lía' },
];

const PRESTAMOS: Prestamo[] = [
  { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
  { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  { id: 'p3', libroId: 'l1', socioId: 's1', desde: '2026-10-01', vence: '2026-10-15', devuelto: '2026-10-10' },
];

const estaActivo = (p: Prestamo) => p.devuelto === null;

function disponibles(libro: Libro, prestamos: readonly Prestamo[]): number {
  return libro.ejemplares - prestamos.filter((p) => p.libroId === libro.id && estaActivo(p)).length;
}

export default function Mostrador() {
  return <ul>{LIBROS.map((l) => <li key={l.id}>{l.titulo}: {disponibles(l, PRESTAMOS)}</li>)}</ul>;
}
```

#### Al superarla
Los números se corrigen solos: *Los hilos de Jexa*, cero; *Cartas de neón*, uno (Lía tiene el otro). Zus anota: *se calcula, no se guarda*, y lo subraya dos veces.

#### Imagen
- Un estante con etiquetas de luz que cambian de número; un ogro de estática con un contador viejo en la mano.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) subraya en su libreta.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian), Ohm y Gheco.

### Micro-misión R06-N05-P5 · La regla del vencido

```meta
lugar: La Biblioteca del Gremio
personajes: Vex, Gheco, Flux, Ohm
carta: El motivo | motivoParaNoPrestar devuelve null o el motivo en palabras · quien tiene un vencido no se lleva otro
recompensa: xp 15, monedas 4
```

#### Escena
Flux, que todavía no devolvió el suyo (en las fichas), ya quiere llevarse *Cartas de neón*. La regla de la biblioteca lo deja: le falta una regla.

#### Gheco sugiere
Quien tiene un préstamo vencido no se lleva otro. Va después de «ya lo tiene»:

```ts
if (delSocio.some((p) => estaVencido(p, hoy))) return `${socio.nombre} tiene un préstamo vencido: primero tiene que devolverlo`;
```
`some` («alguno») da `true` si **al menos uno** cumple la condición.

#### Desafío
Agregá la regla del vencido.

#### Pasos
1. Tocá **Ejecutar**: a Flux le dice que se puede prestar.
2. En `motivoParaNoPrestar`, después de la regla de «ya tiene», agregá la línea de arriba.
3. Tocá **Ejecutar**.

#### Estado
```
li
```

#### Código inicial
```tsx
type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
type Socio = { id: string; nombre: string };
type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

const HOY = '2026-12-07';

const LIBROS: Libro[] = [
  { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
  { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
  { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
];

const SOCIOS: Socio[] = [
  { id: 's1', nombre: 'Ohm' },
  { id: 's2', nombre: 'Flux' },
  { id: 's3', nombre: 'Lía' },
];

const PRESTAMOS: Prestamo[] = [
  { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
  { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  { id: 'p3', libroId: 'l1', socioId: 's1', desde: '2026-10-01', vence: '2026-10-15', devuelto: '2026-10-10' },
];

const estaActivo = (p: Prestamo) => p.devuelto === null;
const estaVencido = (p: Prestamo, hoy: string) => estaActivo(p) && p.vence < hoy;

function disponibles(libro: Libro, prestamos: readonly Prestamo[]): number {
  return libro.ejemplares - prestamos.filter((p) => p.libroId === libro.id && estaActivo(p)).length;
}

const MAXIMO_POR_SOCIO = 3;

function motivoParaNoPrestar(libro: Libro, socio: Socio, prestamos: readonly Prestamo[], hoy: string): string | null {
  const delSocio = prestamos.filter((p) => p.socioId === socio.id && estaActivo(p));
  if (delSocio.some((p) => p.libroId === libro.id)) return `${socio.nombre} ya tiene «${libro.titulo}»`;
  if (delSocio.length >= MAXIMO_POR_SOCIO) return `${socio.nombre} ya tiene ${MAXIMO_POR_SOCIO} libros prestados`;
  if (disponibles(libro, prestamos) <= 0) return `No quedan ejemplares de «${libro.titulo}»`;
  return null;
}

const libro = (id: string) => LIBROS.find((l) => l.id === id)!;
const socio = (id: string) => SOCIOS.find((s) => s.id === id)!;

function revisar(libroId: string, socioId: string) {
  return motivoParaNoPrestar(libro(libroId), socio(socioId), PRESTAMOS, HOY) ?? 'Se puede prestar';
}

export default function Mostrador() {
  return (
    <ul>
      <li>{revisar('l2', 's2')}</li>
      <li>{revisar('l3', 's1')}</li>
      <li>{revisar('l1', 's1')}</li>
    </ul>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Flux tiene un préstamo vencido: primero tiene que devolverlo
li: No quedan ejemplares de «Los hilos de Jexa»
li: Se puede prestar
```

#### Solución
```tsx
type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
type Socio = { id: string; nombre: string };
type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

const HOY = '2026-12-07';

const LIBROS: Libro[] = [
  { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
  { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
  { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
];

const SOCIOS: Socio[] = [
  { id: 's1', nombre: 'Ohm' },
  { id: 's2', nombre: 'Flux' },
  { id: 's3', nombre: 'Lía' },
];

const PRESTAMOS: Prestamo[] = [
  { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
  { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  { id: 'p3', libroId: 'l1', socioId: 's1', desde: '2026-10-01', vence: '2026-10-15', devuelto: '2026-10-10' },
];

const estaActivo = (p: Prestamo) => p.devuelto === null;
const estaVencido = (p: Prestamo, hoy: string) => estaActivo(p) && p.vence < hoy;

function disponibles(libro: Libro, prestamos: readonly Prestamo[]): number {
  return libro.ejemplares - prestamos.filter((p) => p.libroId === libro.id && estaActivo(p)).length;
}

const MAXIMO_POR_SOCIO = 3;

function motivoParaNoPrestar(libro: Libro, socio: Socio, prestamos: readonly Prestamo[], hoy: string): string | null {
  const delSocio = prestamos.filter((p) => p.socioId === socio.id && estaActivo(p));
  if (delSocio.some((p) => p.libroId === libro.id)) return `${socio.nombre} ya tiene «${libro.titulo}»`;
  if (delSocio.some((p) => estaVencido(p, hoy))) return `${socio.nombre} tiene un préstamo vencido: primero tiene que devolverlo`;
  if (delSocio.length >= MAXIMO_POR_SOCIO) return `${socio.nombre} ya tiene ${MAXIMO_POR_SOCIO} libros prestados`;
  if (disponibles(libro, prestamos) <= 0) return `No quedan ejemplares de «${libro.titulo}»`;
  return null;
}

const libro = (id: string) => LIBROS.find((l) => l.id === id)!;
const socio = (id: string) => SOCIOS.find((s) => s.id === id)!;

function revisar(libroId: string, socioId: string) {
  return motivoParaNoPrestar(libro(libroId), socio(socioId), PRESTAMOS, HOY) ?? 'Se puede prestar';
}

export default function Mostrador() {
  return (
    <ul>
      <li>{revisar('l2', 's2')}</li>
      <li>{revisar('l3', 's1')}</li>
      <li>{revisar('l1', 's1')}</li>
    </ul>
  );
}
```

#### Al superarla
El mostrador le contesta a Flux, sin enojarse: *primero tiene que devolverlo*. Flux suspira y saca el libro de la mochila. —Está bien, está bien. Las reglas son las reglas.

#### Imagen
- El mostrador con un aviso amable para Flux; Flux (mono de trabajo oscuro con ribetes naranjas, visor levantado) sacando un libro de la mochila.
- Ohm (robot bajito de latón, un ojo ámbar) con los brazos cruzados.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N05-P6 · El mostrador

```meta
lugar: La Biblioteca del Gremio
personajes: Vex, Gheco, Ohm, Lía
carta: El modelo en la pantalla | la pantalla solo usa las reglas: vencidos, atraso, el motivo o la fecha de vencimiento
recompensa: xp 20, oro 15
```

#### Escena
Ohm quiere un mostrador nuevo: arriba, los vencidos con su atraso; abajo, elegir un socio y un libro y que diga si se puede prestar, o por qué no.

#### Gheco sugiere
La pantalla **solo usa** el **modelo** (las reglas y los datos de la biblioteca, sin nada de pantalla, R06-N05):
- `const vencidos = PRESTAMOS.filter((p) => estaVencido(p, HOY));`
- en `revisar`, el motivo; si es `null`, la fecha de vencimiento formateada:

```ts
const motivo = motivoParaNoPrestar(libro(libroId), socio(socioId), PRESTAMOS, HOY);
setResultado(motivo ?? `Se puede prestar: vence el ${formatearFecha(sumarDias(HOY, DIAS_DE_PRESTAMO))}`);
```

`formatearFecha` usa `reverse()`, que **da vuelta** la lista: `['2027', '01', '08']` pasa a `['08', '01', '2027']`.

#### Desafío
Conectá el mostrador con el modelo.

#### Pasos
1. Cambiá `const vencidos: Prestamo[] = [];` por el filtro de arriba.
2. Mové `libro` y `socio` antes de `revisar`, y escribí `revisar` con las dos líneas de arriba.
3. Tocá **Ejecutar**. Se elige a Ohm y *Cartas de neón*.

#### Eventos
```
elegir #socio s1
elegir #libro l2
click button "Revisar"
```

#### Estado
```
li
.resultado
```

#### Código inicial
```tsx
import { useState } from 'react';

type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
type Socio = { id: string; nombre: string };
type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

const HOY = '2026-12-07';

const LIBROS: Libro[] = [
  { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
  { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
  { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
];

const SOCIOS: Socio[] = [
  { id: 's1', nombre: 'Ohm' },
  { id: 's2', nombre: 'Flux' },
  { id: 's3', nombre: 'Lía' },
];

const PRESTAMOS: Prestamo[] = [
  { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
  { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  { id: 'p3', libroId: 'l1', socioId: 's1', desde: '2026-10-01', vence: '2026-10-15', devuelto: '2026-10-10' },
];

const DIAS_DE_PRESTAMO = 14;

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const aDia = (fecha: string) => Date.parse(`${fecha}T00:00:00Z`) / MS_POR_DIA;

function sumarDias(fecha: string, dias: number): string {
  return new Date((aDia(fecha) + dias) * MS_POR_DIA).toISOString().slice(0, 10);
}

const diasEntre = (desde: string, hasta: string) => Math.round(aDia(hasta) - aDia(desde));

const formatearFecha = (fecha: string) => fecha.split('-').reverse().join('/');

const estaActivo = (p: Prestamo) => p.devuelto === null;
const estaVencido = (p: Prestamo, hoy: string) => estaActivo(p) && p.vence < hoy;
const diasDeAtraso = (p: Prestamo, hoy: string) => (estaVencido(p, hoy) ? diasEntre(p.vence, hoy) : 0);

function disponibles(libro: Libro, prestamos: readonly Prestamo[]): number {
  return libro.ejemplares - prestamos.filter((p) => p.libroId === libro.id && estaActivo(p)).length;
}

const MAXIMO_POR_SOCIO = 3;

function motivoParaNoPrestar(libro: Libro, socio: Socio, prestamos: readonly Prestamo[], hoy: string): string | null {
  const delSocio = prestamos.filter((p) => p.socioId === socio.id && estaActivo(p));
  if (delSocio.some((p) => p.libroId === libro.id)) return `${socio.nombre} ya tiene «${libro.titulo}»`;
  if (delSocio.some((p) => estaVencido(p, hoy))) return `${socio.nombre} tiene un préstamo vencido: primero tiene que devolverlo`;
  if (delSocio.length >= MAXIMO_POR_SOCIO) return `${socio.nombre} ya tiene ${MAXIMO_POR_SOCIO} libros prestados`;
  if (disponibles(libro, prestamos) <= 0) return `No quedan ejemplares de «${libro.titulo}»`;
  return null;
}

export default function Mostrador() {
  const [socioId, setSocioId] = useState('s1');
  const [libroId, setLibroId] = useState('l1');
  const [resultado, setResultado] = useState('');

  const vencidos: Prestamo[] = [];

  function revisar() {
    // El motivo, o «Se puede prestar: vence el …»
  }

  const libro = (id: string) => LIBROS.find((l) => l.id === id)!;
  const socio = (id: string) => SOCIOS.find((s) => s.id === id)!;

  return (
    <main>
      <h2>Vencidos</h2>
      <ul>
        {vencidos.map((p) => (
          <li key={p.id}>{socio(p.socioId).nombre}: «{libro(p.libroId).titulo}», {diasDeAtraso(p, HOY)} días de atraso</li>
        ))}
      </ul>
      <select id="socio" value={socioId} onChange={(e) => setSocioId(e.target.value)}>
        {SOCIOS.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
      </select>
      <select id="libro" value={libroId} onChange={(e) => setLibroId(e.target.value)}>
        {LIBROS.map((l) => <option key={l.id} value={l.id}>{l.titulo}</option>)}
      </select>
      <button onClick={revisar}>Revisar</button>
      <p className="resultado" role="status">{resultado}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Flux: «Los hilos de Jexa», 6 días de atraso
.resultado: Se puede prestar: vence el 21/12/2026
```

#### Solución
```tsx
import { useState } from 'react';

type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
type Socio = { id: string; nombre: string };
type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

const HOY = '2026-12-07';

const LIBROS: Libro[] = [
  { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
  { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
  { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
];

const SOCIOS: Socio[] = [
  { id: 's1', nombre: 'Ohm' },
  { id: 's2', nombre: 'Flux' },
  { id: 's3', nombre: 'Lía' },
];

const PRESTAMOS: Prestamo[] = [
  { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
  { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  { id: 'p3', libroId: 'l1', socioId: 's1', desde: '2026-10-01', vence: '2026-10-15', devuelto: '2026-10-10' },
];

const DIAS_DE_PRESTAMO = 14;

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const aDia = (fecha: string) => Date.parse(`${fecha}T00:00:00Z`) / MS_POR_DIA;

function sumarDias(fecha: string, dias: number): string {
  return new Date((aDia(fecha) + dias) * MS_POR_DIA).toISOString().slice(0, 10);
}

const diasEntre = (desde: string, hasta: string) => Math.round(aDia(hasta) - aDia(desde));

const formatearFecha = (fecha: string) => fecha.split('-').reverse().join('/');

const estaActivo = (p: Prestamo) => p.devuelto === null;
const estaVencido = (p: Prestamo, hoy: string) => estaActivo(p) && p.vence < hoy;
const diasDeAtraso = (p: Prestamo, hoy: string) => (estaVencido(p, hoy) ? diasEntre(p.vence, hoy) : 0);

function disponibles(libro: Libro, prestamos: readonly Prestamo[]): number {
  return libro.ejemplares - prestamos.filter((p) => p.libroId === libro.id && estaActivo(p)).length;
}

const MAXIMO_POR_SOCIO = 3;

function motivoParaNoPrestar(libro: Libro, socio: Socio, prestamos: readonly Prestamo[], hoy: string): string | null {
  const delSocio = prestamos.filter((p) => p.socioId === socio.id && estaActivo(p));
  if (delSocio.some((p) => p.libroId === libro.id)) return `${socio.nombre} ya tiene «${libro.titulo}»`;
  if (delSocio.some((p) => estaVencido(p, hoy))) return `${socio.nombre} tiene un préstamo vencido: primero tiene que devolverlo`;
  if (delSocio.length >= MAXIMO_POR_SOCIO) return `${socio.nombre} ya tiene ${MAXIMO_POR_SOCIO} libros prestados`;
  if (disponibles(libro, prestamos) <= 0) return `No quedan ejemplares de «${libro.titulo}»`;
  return null;
}

export default function Mostrador() {
  const [socioId, setSocioId] = useState('s1');
  const [libroId, setLibroId] = useState('l1');
  const [resultado, setResultado] = useState('');

  const vencidos = PRESTAMOS.filter((p) => estaVencido(p, HOY));

  const libro = (id: string) => LIBROS.find((l) => l.id === id)!;
  const socio = (id: string) => SOCIOS.find((s) => s.id === id)!;

  function revisar() {
    const motivo = motivoParaNoPrestar(libro(libroId), socio(socioId), PRESTAMOS, HOY);
    setResultado(motivo ?? `Se puede prestar: vence el ${formatearFecha(sumarDias(HOY, DIAS_DE_PRESTAMO))}`);
  }

  return (
    <main>
      <h2>Vencidos</h2>
      <ul>
        {vencidos.map((p) => (
          <li key={p.id}>{socio(p.socioId).nombre}: «{libro(p.libroId).titulo}», {diasDeAtraso(p, HOY)} días de atraso</li>
        ))}
      </ul>
      <select id="socio" value={socioId} onChange={(e) => setSocioId(e.target.value)}>
        {SOCIOS.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
      </select>
      <select id="libro" value={libroId} onChange={(e) => setLibroId(e.target.value)}>
        {LIBROS.map((l) => <option key={l.id} value={l.id}>{l.titulo}</option>)}
      </select>
      <button onClick={revisar}>Revisar</button>
      <p className="resultado" role="status">{resultado}</p>
    </main>
  );
}
```

#### Al superarla
El mostrador nuevo brilla en la biblioteca: Flux arriba, en rojo; abajo, Ohm puede llevarse *Cartas de neón* hasta el 21. Lía, que pasaba, se asoma: —¿Y *Planos de piezas*? Ese no está en ninguna ficha.

Ohm se queda quieto. —Ese libro lo prestó el Vidriero en persona —dice despacio—. Y el Vidriero nunca anotaba nada en papel. Lo anotaba en la **red** del Gremio.

#### Imagen
- El mostrador nuevo de la Biblioteca: arriba un vencido en rojo, abajo dos selectores y un aviso verde.
- Lía (12, campera cerrada violeta y trenza) señalando el hueco del estante de *Planos de piezas*; Ohm quieto.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

## R06-N06 · La Biblioteca del Gremio (2): la API como contrato

```meta
tipo: tema
padre: R06-N05
precio: 10
criatura: goblin
temas: react.datos, react.context, react.hooks-propios
usa: react.arquitectura, poo.interfaces, poo.herencia
```

### Crónica

—El Vidriero anotaba todo en la **red** del Gremio —repite Ohm—. Un servidor, allá abajo, en el Puerto. Pero la red está caída desde que él se fue.

Jexa baja un tentáculo hasta el mostrador. —Entonces armen la biblioteca **como si la red ya estuviera**. Que la pantalla le pida los libros a alguien que cumple un **contrato**: hoy, una biblioteca de mentira, en la memoria del mostrador; el día que vuelva la red, la de verdad. Y que la pantalla **no se entere** del cambio.

### Objetivos

- Escribir la API como un **contrato** (`interface Api`): qué se le puede pedir y qué devuelve.
- Cumplirlo con una **API simulada** en memoria: que tarde, que devuelva **copias** y que falle con un **código HTTP**.
- Repartir la API con **contexto** (`ContextoApi` y `useApi`).
- Escribir un gancho `useConsulta` con los tres estados (cargando, error, listo) y una **clave** que decide cuándo volver a pedir.
- Mostrar cualquier consulta con una pieza `Mostrar`.

### Antes de empezar

- R05-N01 (pedir datos), R03-N07 (contexto) y R06-N05 (el modelo, que ahora está en `modelo.ts`).
- Las interfaces y las clases que heredan se explican en el Mirador (TypeScript), R02.

### Explicación

#### Tres capas
```
la pantalla (las piezas)   ← solo conoce el contrato: useApi()
api.ts                     ← el contrato (interface Api) y una versión simulada
modelo.ts                  ← tipos y reglas: sin React y sin red
```
Cada capa conoce **solo la de abajo**.

#### El contrato
```ts
interface Api {
  listarLibros(): Promise<Libro[]>;
  obtenerLibro(id: string): Promise<Libro>;
}
```
Todo devuelve **promesas**: así, la versión de mentira y la de verdad (con `fetch`) se usan igual.

#### La API simulada
```ts
function crearApiSimulada(datos: Datos, demora = 300): Api {
  const db = structuredClone(datos);
  const responder = <T,>(valor: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(valor)), demora));
  const fallar = (mensaje: string, estado: number) =>
    new Promise<never>((_, rechazar) => setTimeout(() => rechazar(new ErrorApi(mensaje, estado)), demora));
  return {
    listarLibros: () => responder(db.libros),
    obtenerLibro: (id) => { … },
  };
}
```
- **Tarda** (`demora`), como la red: así la pantalla aprende a esperar.
- Devuelve una **copia** (`structuredClone`): lo que llega por la red nunca es «la base». Si una pieza cambia lo que recibió, la base no se entera.
- **Falla** con un `ErrorApi` que lleva el **código HTTP**: 404 (no existe), 409 (choca con una regla), 400 (datos malos).
- En un `.tsx`, una flecha genérica se escribe `<T,>` (con la coma), para que no se confunda con una etiqueta.

```ts
class ErrorApi extends Error {
  estado: number;
  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}
```

#### La API, por contexto
```tsx
const ContextoApi = createContext<Api | null>(null);

function useApi(): Api {
  const api = useContext(ContextoApi);
  if (!api) throw new Error('useApi tiene que estar adentro de <ContextoApi value={api}>');
  return api;
}

<ContextoApi value={api}>…la app…</ContextoApi>
```
Cambiar de API (de mentira a de verdad) es cambiar **una línea**: la de `value`.

#### `useConsulta`: cargando, error y listo
```tsx
type Consulta<T> =
  | { estado: 'cargando' }
  | { estado: 'error'; mensaje: string }
  | { estado: 'listo'; datos: T };

const consulta = useConsulta(`libro:${id}`, (api) => api.obtenerLibro(id));
```
- La **clave** decide cuándo volver a pedir: cambia el `id`, cambia la clave, nuevo pedido.
- Adentro, la bandera `vigente` (R05-N01) descarta las respuestas viejas.
- La unión de tres estados hace imposible mostrar los datos mientras se carga: en `estado: 'listo'`, TypeScript sabe que hay `datos`.

#### `Mostrar`: lo de siempre, una vez
```tsx
function Mostrar<T>({ consulta, children }: { consulta: Consulta<T>; children: (datos: T) => ReactNode }) {
  if (consulta.estado === 'cargando') return <p>Cargando…</p>;
  if (consulta.estado === 'error') return <p className="error" role="alert">{consulta.mensaje}</p>;
  return children(consulta.datos);
}

<Mostrar consulta={consulta}>{(libro) => <h2>{libro.titulo}</h2>}</Mostrar>
```
`children` acá es una **función**: `Mostrar` la llama con los datos cuando están listos.

### Código de ejemplo

```tsx
import { useEffect, useState } from 'react';
type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
type Socio = { id: string; nombre: string };
type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

interface Api {
  listarLibros(): Promise<Libro[]>;
  obtenerLibro(id: string): Promise<Libro>;
}

class ErrorApi extends Error {
  estado: number;
  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

type Datos = { libros: Libro[]; socios: Socio[]; prestamos: Prestamo[] };

const DATOS: Datos = {
  libros: [
    { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
    { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
    { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
  ],
  socios: [
    { id: 's1', nombre: 'Ohm' },
    { id: 's2', nombre: 'Flux' },
    { id: 's3', nombre: 'Lía' },
  ],
  prestamos: [
    { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
    { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  ],
};

function crearApiSimulada(datos: Datos, demora = 300): Api {
  const db = structuredClone(datos);
  const responder = <T,>(valor: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(valor)), demora));
  const fallar = (mensaje: string, estado: number) =>
    new Promise<never>((_, rechazar) => setTimeout(() => rechazar(new ErrorApi(mensaje, estado)), demora));

  return {
    listarLibros: () => responder(db.libros),
    obtenerLibro: (id) => {
      const libro = db.libros.find((l) => l.id === id);
      return libro ? responder(libro) : fallar(`No existe el libro «${id}»`, 404);
    },
  };
}

const api = crearApiSimulada(DATOS);

export default function Biblioteca() {
  const [titulo, setTitulo] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    api.obtenerLibro('l1').then((libro) => setTitulo(libro.titulo));
    api.obtenerLibro('l9').then(
      (libro) => setTitulo(libro.titulo),
      (e: unknown) => setError(e instanceof ErrorApi ? `${e.message} (${e.estado})` : 'Algo falló'),
    );
  }, []);
  return (
    <main>
      <p className="titulo">{titulo}</p>
      <p className="error">{error}</p>
    </main>
  );
}
```

### ¿Para qué sirve?

Así se arman las apps que hablan con un servidor: la pantalla depende de un contrato, no de cómo se cumple. Mientras el servidor no existe (o en las pruebas), se usa una versión simulada; el día que está, se cambia una línea. Y `useConsulta` y `Mostrar` hacen que cada pantalla nueva no repita el «cargando» y el error.

### Errores habituales

**Goblin: la API que no cumple el contrato.** Si falta un método de `Api`, TypeScript lo dice: *falta la propiedad `listarLibros`*.

**Devolver la base misma.** Sin `structuredClone`, una pieza que cambia lo que recibió cambia la base.

**El «no existe» que no falla.** `find` devuelve `undefined`, y con un `!` se lo esconde: devolvé un 404.

**`useApi` afuera del proveedor.** Tira el error a propósito: así no pasa desapercibido.

**`<T>(valor: T) => …` en un `.tsx`.** Escribí `<T,>`.

### Referencias

- [Pasar datos en profundidad con contexto](https://es.react.dev/learn/passing-data-deeply-with-context) (en castellano).
- [structuredClone](https://developer.mozilla.org/es/docs/Web/API/Window/structuredClone) (MDN, en castellano).
- [Códigos de estado HTTP](https://developer.mozilla.org/es/docs/Web/HTTP/Status) (MDN, en castellano).

### Micro-misión R06-N06-P1 · El contrato

```meta
lugar: La Biblioteca del Gremio
personajes: Vex, Gheco, Jexa
criatura: goblin
carta: interface Api | el contrato: qué se le puede pedir · la API simulada lo cumple · si le falta un método, no compila
recompensa: xp 10, oro 10
```

#### Escena
Jexa escribió el contrato de la biblioteca en la pared de vidrio: `listarLibros` y `obtenerLibro`. La biblioteca de mentira de Vex no compila: un goblin dice que no cumple el contrato.

#### Gheco sugiere
Una **API** es la lista de pedidos que se le pueden hacer a un servicio: acá, a la biblioteca (`listarLibros`, `prestar`…). `interface Api` es el **contrato**: como un `type`, describe qué tiene que tener, y si al objeto le falta algo, no compila.

En el archivo hay otras cosas nuevas, ya escritas:
- `structuredClone(datos)` hace una copia completa, para que nadie toque los datos originales;
- `class ErrorApi extends Error` crea un error propio que también lleva el código: `constructor` arma cada error nuevo y `super(mensaje)` le pasa el mensaje a `Error`;
- `Promise<never>` es una promesa que nunca trae un valor: siempre falla (`never` es «nunca»).

A la API simulada le falta `listarLibros`. Responde con los libros de la base, con la demora y la copia de `responder`:

```ts
listarLibros: () => responder(db.libros),
```

#### Desafío
Cumplí el contrato.

#### Pasos
1. Tocá **Ejecutar**: lee el error del goblin.
2. En el objeto que devuelve `crearApiSimulada`, agregá `listarLibros: () => responder(db.libros),`.
3. Tocá **Ejecutar**.

#### Archivos
modelo.ts
```tsx
export type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
export type Socio = { id: string; nombre: string };
export type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

export const DIAS_DE_PRESTAMO = 14;

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const aDia = (fecha: string) => Date.parse(`${fecha}T00:00:00Z`) / MS_POR_DIA;

export function sumarDias(fecha: string, dias: number): string {
  return new Date((aDia(fecha) + dias) * MS_POR_DIA).toISOString().slice(0, 10);
}

export const diasEntre = (desde: string, hasta: string) => Math.round(aDia(hasta) - aDia(desde));

export const formatearFecha = (fecha: string) => fecha.split('-').reverse().join('/');

export const estaActivo = (p: Prestamo) => p.devuelto === null;
export const estaVencido = (p: Prestamo, hoy: string) => estaActivo(p) && p.vence < hoy;
export const diasDeAtraso = (p: Prestamo, hoy: string) => (estaVencido(p, hoy) ? diasEntre(p.vence, hoy) : 0);

export function disponibles(libro: Libro, prestamos: readonly Prestamo[]): number {
  return libro.ejemplares - prestamos.filter((p) => p.libroId === libro.id && estaActivo(p)).length;
}

export const MAXIMO_POR_SOCIO = 3;

export function motivoParaNoPrestar(libro: Libro, socio: Socio, prestamos: readonly Prestamo[], hoy: string): string | null {
  const delSocio = prestamos.filter((p) => p.socioId === socio.id && estaActivo(p));
  if (delSocio.some((p) => p.libroId === libro.id)) return `${socio.nombre} ya tiene «${libro.titulo}»`;
  if (delSocio.some((p) => estaVencido(p, hoy))) return `${socio.nombre} tiene un préstamo vencido: primero tiene que devolverlo`;
  if (delSocio.length >= MAXIMO_POR_SOCIO) return `${socio.nombre} ya tiene ${MAXIMO_POR_SOCIO} libros prestados`;
  if (disponibles(libro, prestamos) <= 0) return `No quedan ejemplares de «${libro.titulo}»`;
  return null;
}
```

#### Estado
```
li
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import type { Libro, Socio, Prestamo } from './modelo';

interface Api {
  listarLibros(): Promise<Libro[]>;
  obtenerLibro(id: string): Promise<Libro>;
}

class ErrorApi extends Error {
  estado: number;
  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

type Datos = { libros: Libro[]; socios: Socio[]; prestamos: Prestamo[] };

const DATOS: Datos = {
  libros: [
    { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
    { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
    { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
  ],
  socios: [
    { id: 's1', nombre: 'Ohm' },
    { id: 's2', nombre: 'Flux' },
    { id: 's3', nombre: 'Lía' },
  ],
  prestamos: [
    { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
    { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  ],
};

function crearApiSimulada(datos: Datos, demora = 300): Api {
  const db = structuredClone(datos);
  const responder = <T,>(valor: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(valor)), demora));
  const fallar = (mensaje: string, estado: number) =>
    new Promise<never>((_, rechazar) => setTimeout(() => rechazar(new ErrorApi(mensaje, estado)), demora));

  return {
    obtenerLibro: (id) => {
      const libro = db.libros.find((l) => l.id === id);
      return libro ? responder(libro) : fallar(`No existe el libro «${id}»`, 404);
    },
  };
}

const api = crearApiSimulada(DATOS);

export default function Biblioteca() {
  const [libros, setLibros] = useState<Libro[]>([]);
  useEffect(() => {
    api.listarLibros().then(setLibros);
  }, []);
  return <ul>{libros.map((l) => <li key={l.id}>{l.titulo}</li>)}</ul>;
}
```

#### Salida esperada
```
── Estado ──
li: Manual del Vidriero
li: Cartas de neón
li: Los hilos de Jexa
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import type { Libro, Socio, Prestamo } from './modelo';

interface Api {
  listarLibros(): Promise<Libro[]>;
  obtenerLibro(id: string): Promise<Libro>;
}

class ErrorApi extends Error {
  estado: number;
  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

type Datos = { libros: Libro[]; socios: Socio[]; prestamos: Prestamo[] };

const DATOS: Datos = {
  libros: [
    { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
    { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
    { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
  ],
  socios: [
    { id: 's1', nombre: 'Ohm' },
    { id: 's2', nombre: 'Flux' },
    { id: 's3', nombre: 'Lía' },
  ],
  prestamos: [
    { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
    { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  ],
};

function crearApiSimulada(datos: Datos, demora = 300): Api {
  const db = structuredClone(datos);
  const responder = <T,>(valor: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(valor)), demora));
  const fallar = (mensaje: string, estado: number) =>
    new Promise<never>((_, rechazar) => setTimeout(() => rechazar(new ErrorApi(mensaje, estado)), demora));

  return {
    listarLibros: () => responder(db.libros),
    obtenerLibro: (id) => {
      const libro = db.libros.find((l) => l.id === id);
      return libro ? responder(libro) : fallar(`No existe el libro «${id}»`, 404);
    },
  };
}

const api = crearApiSimulada(DATOS);

export default function Biblioteca() {
  const [libros, setLibros] = useState<Libro[]>([]);
  useEffect(() => {
    api.listarLibros().then(setLibros);
  }, []);
  return <ul>{libros.map((l) => <li key={l.id}>{l.titulo}</li>)}</ul>;
}
```

#### Al superarla
La lista de libros aparece en el mostrador, después de una pequeña espera, como si viniera de lejos. —Como si la red estuviera —dice Jexa.

#### Imagen
- Un contrato de luz escrito en una pared de vidrio (*listarLibros, obtenerLibro*); abajo, una lista de tres libros.
- Jexa (medusa gigante de luz violeta con borde cian) con un tentáculo en la pared; un goblin de estática que se va.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N06-P2 · El libro que no existe

```meta
lugar: La Biblioteca del Gremio
personajes: Vex, Gheco, Ohm
carta: ErrorApi | fallar(mensaje, 404) · el error lleva su código HTTP · 404 no existe, 409 choca con una regla, 400 datos malos
recompensa: xp 10, oro 10
```

#### Escena
Ohm pide el libro `l9`, que no existe. La biblioteca de mentira le contesta… nada: un libro vacío, sin error, y el mostrador se queda mudo.

#### Gheco sugiere
Si no está, **fallá** con un 404, como haría un servidor de verdad. (En la pantalla, el error llega como `unknown`, «desconocido»: no se sabe qué es hasta revisarlo con `instanceof`.)

```ts
obtenerLibro: (id) => {
  const libro = db.libros.find((l) => l.id === id);
  return libro ? responder(libro) : fallar(`No existe el libro «${id}»`, 404);
},
```

#### Desafío
Hacé que `obtenerLibro` falle con un 404.

#### Pasos
1. Cambiá `obtenerLibro` por el de arriba.
2. Tocá **Ejecutar**. El `l1` tiene que llegar y el `l9`, fallar con su código.

#### Archivos
modelo.ts
```tsx
export type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
export type Socio = { id: string; nombre: string };
export type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

export const DIAS_DE_PRESTAMO = 14;

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const aDia = (fecha: string) => Date.parse(`${fecha}T00:00:00Z`) / MS_POR_DIA;

export function sumarDias(fecha: string, dias: number): string {
  return new Date((aDia(fecha) + dias) * MS_POR_DIA).toISOString().slice(0, 10);
}

export const diasEntre = (desde: string, hasta: string) => Math.round(aDia(hasta) - aDia(desde));

export const formatearFecha = (fecha: string) => fecha.split('-').reverse().join('/');

export const estaActivo = (p: Prestamo) => p.devuelto === null;
export const estaVencido = (p: Prestamo, hoy: string) => estaActivo(p) && p.vence < hoy;
export const diasDeAtraso = (p: Prestamo, hoy: string) => (estaVencido(p, hoy) ? diasEntre(p.vence, hoy) : 0);

export function disponibles(libro: Libro, prestamos: readonly Prestamo[]): number {
  return libro.ejemplares - prestamos.filter((p) => p.libroId === libro.id && estaActivo(p)).length;
}

export const MAXIMO_POR_SOCIO = 3;

export function motivoParaNoPrestar(libro: Libro, socio: Socio, prestamos: readonly Prestamo[], hoy: string): string | null {
  const delSocio = prestamos.filter((p) => p.socioId === socio.id && estaActivo(p));
  if (delSocio.some((p) => p.libroId === libro.id)) return `${socio.nombre} ya tiene «${libro.titulo}»`;
  if (delSocio.some((p) => estaVencido(p, hoy))) return `${socio.nombre} tiene un préstamo vencido: primero tiene que devolverlo`;
  if (delSocio.length >= MAXIMO_POR_SOCIO) return `${socio.nombre} ya tiene ${MAXIMO_POR_SOCIO} libros prestados`;
  if (disponibles(libro, prestamos) <= 0) return `No quedan ejemplares de «${libro.titulo}»`;
  return null;
}
```

#### Estado
```
.titulo
.error
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import type { Libro, Socio, Prestamo } from './modelo';

interface Api {
  listarLibros(): Promise<Libro[]>;
  obtenerLibro(id: string): Promise<Libro>;
}

class ErrorApi extends Error {
  estado: number;
  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

type Datos = { libros: Libro[]; socios: Socio[]; prestamos: Prestamo[] };

const DATOS: Datos = {
  libros: [
    { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
    { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
    { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
  ],
  socios: [
    { id: 's1', nombre: 'Ohm' },
    { id: 's2', nombre: 'Flux' },
    { id: 's3', nombre: 'Lía' },
  ],
  prestamos: [
    { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
    { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  ],
};

function crearApiSimulada(datos: Datos, demora = 300): Api {
  const db = structuredClone(datos);
  const responder = <T,>(valor: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(valor)), demora));
  const fallar = (mensaje: string, estado: number) =>
    new Promise<never>((_, rechazar) => setTimeout(() => rechazar(new ErrorApi(mensaje, estado)), demora));

  return {
    listarLibros: () => responder(db.libros),
    obtenerLibro: (id) => responder(db.libros.find((l) => l.id === id)!),
  };
}

const api = crearApiSimulada(DATOS);

export default function Biblioteca() {
  const [titulo, setTitulo] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    api.obtenerLibro('l1').then((libro) => setTitulo(libro.titulo));
    api.obtenerLibro('l9').then(
      (libro) => setTitulo(libro.titulo),
      (e: unknown) => setError(e instanceof ErrorApi ? `${e.message} (${e.estado})` : 'Algo falló'),
    );
  }, []);
  return (
    <main>
      <p className="titulo">{titulo}</p>
      <p className="error">{error}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.titulo: Manual del Vidriero
.error: No existe el libro «l9» (404)
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import type { Libro, Socio, Prestamo } from './modelo';

interface Api {
  listarLibros(): Promise<Libro[]>;
  obtenerLibro(id: string): Promise<Libro>;
}

class ErrorApi extends Error {
  estado: number;
  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

type Datos = { libros: Libro[]; socios: Socio[]; prestamos: Prestamo[] };

const DATOS: Datos = {
  libros: [
    { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
    { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
    { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
  ],
  socios: [
    { id: 's1', nombre: 'Ohm' },
    { id: 's2', nombre: 'Flux' },
    { id: 's3', nombre: 'Lía' },
  ],
  prestamos: [
    { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
    { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  ],
};

function crearApiSimulada(datos: Datos, demora = 300): Api {
  const db = structuredClone(datos);
  const responder = <T,>(valor: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(valor)), demora));
  const fallar = (mensaje: string, estado: number) =>
    new Promise<never>((_, rechazar) => setTimeout(() => rechazar(new ErrorApi(mensaje, estado)), demora));

  return {
    listarLibros: () => responder(db.libros),
    obtenerLibro: (id) => {
      const libro = db.libros.find((l) => l.id === id);
      return libro ? responder(libro) : fallar(`No existe el libro «${id}»`, 404);
    },
  };
}

const api = crearApiSimulada(DATOS);

export default function Biblioteca() {
  const [titulo, setTitulo] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    api.obtenerLibro('l1').then((libro) => setTitulo(libro.titulo));
    api.obtenerLibro('l9').then(
      (libro) => setTitulo(libro.titulo),
      (e: unknown) => setError(e instanceof ErrorApi ? `${e.message} (${e.estado})` : 'Algo falló'),
    );
  }, []);
  return (
    <main>
      <p className="titulo">{titulo}</p>
      <p className="error">{error}</p>
    </main>
  );
}
```

#### Al superarla
El mostrador contesta claro: *No existe el libro «l9» (404)*. Ohm asiente: —Mejor un «no existe» que un silencio.

#### Imagen
- El mostrador de la Biblioteca con un aviso: *404, no existe*; un estante vacío detrás.
- Ohm (robot bajito de latón, un ojo ámbar) asiente.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N06-P3 · La base que se cambió sola

```meta
lugar: La Biblioteca del Gremio
personajes: Vex, Gheco, Zus
criatura: ogre
carta: Responder una copia | structuredClone(valor) · lo que llega por la red nunca es la base · una pieza descuidada no la puede romper
recompensa: xp 15, monedas 3
```

#### Escena
Una pieza descuidada del mostrador recibe la lista y le pasa el primer título a mayúsculas. La segunda vez que alguien pide la lista… el título sigue en mayúsculas: la pieza cambió **la base**.

#### Gheco sugiere
`responder` devuelve el objeto de la base **mismo**. Que devuelva una **copia**, como la red:

```ts
const responder = <T,>(valor: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(valor)), demora));
```

#### Desafío
Hacé que la API devuelva copias.

#### Pasos
1. Tocá **Ejecutar**: la segunda lista llega en mayúsculas.
2. En `responder`, cambiá `r(valor)` por `r(structuredClone(valor))`.
3. Tocá **Ejecutar**.

#### Archivos
modelo.ts
```tsx
export type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
export type Socio = { id: string; nombre: string };
export type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

export const DIAS_DE_PRESTAMO = 14;

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const aDia = (fecha: string) => Date.parse(`${fecha}T00:00:00Z`) / MS_POR_DIA;

export function sumarDias(fecha: string, dias: number): string {
  return new Date((aDia(fecha) + dias) * MS_POR_DIA).toISOString().slice(0, 10);
}

export const diasEntre = (desde: string, hasta: string) => Math.round(aDia(hasta) - aDia(desde));

export const formatearFecha = (fecha: string) => fecha.split('-').reverse().join('/');

export const estaActivo = (p: Prestamo) => p.devuelto === null;
export const estaVencido = (p: Prestamo, hoy: string) => estaActivo(p) && p.vence < hoy;
export const diasDeAtraso = (p: Prestamo, hoy: string) => (estaVencido(p, hoy) ? diasEntre(p.vence, hoy) : 0);

export function disponibles(libro: Libro, prestamos: readonly Prestamo[]): number {
  return libro.ejemplares - prestamos.filter((p) => p.libroId === libro.id && estaActivo(p)).length;
}

export const MAXIMO_POR_SOCIO = 3;

export function motivoParaNoPrestar(libro: Libro, socio: Socio, prestamos: readonly Prestamo[], hoy: string): string | null {
  const delSocio = prestamos.filter((p) => p.socioId === socio.id && estaActivo(p));
  if (delSocio.some((p) => p.libroId === libro.id)) return `${socio.nombre} ya tiene «${libro.titulo}»`;
  if (delSocio.some((p) => estaVencido(p, hoy))) return `${socio.nombre} tiene un préstamo vencido: primero tiene que devolverlo`;
  if (delSocio.length >= MAXIMO_POR_SOCIO) return `${socio.nombre} ya tiene ${MAXIMO_POR_SOCIO} libros prestados`;
  if (disponibles(libro, prestamos) <= 0) return `No quedan ejemplares de «${libro.titulo}»`;
  return null;
}
```

#### Estado
```
.titulo
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import type { Libro, Socio, Prestamo } from './modelo';

interface Api {
  listarLibros(): Promise<Libro[]>;
  obtenerLibro(id: string): Promise<Libro>;
}

class ErrorApi extends Error {
  estado: number;
  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

type Datos = { libros: Libro[]; socios: Socio[]; prestamos: Prestamo[] };

const DATOS: Datos = {
  libros: [
    { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
    { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
    { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
  ],
  socios: [
    { id: 's1', nombre: 'Ohm' },
    { id: 's2', nombre: 'Flux' },
    { id: 's3', nombre: 'Lía' },
  ],
  prestamos: [
    { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
    { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  ],
};

function crearApiSimulada(datos: Datos, demora = 300): Api {
  const db = structuredClone(datos);
  const responder = <T,>(valor: T) => new Promise<T>((r) => setTimeout(() => r(valor), demora));
  const fallar = (mensaje: string, estado: number) =>
    new Promise<never>((_, rechazar) => setTimeout(() => rechazar(new ErrorApi(mensaje, estado)), demora));

  return {
    listarLibros: () => responder(db.libros),
    obtenerLibro: (id) => {
      const libro = db.libros.find((l) => l.id === id);
      return libro ? responder(libro) : fallar(`No existe el libro «${id}»`, 404);
    },
  };
}

const api = crearApiSimulada(DATOS);

export default function Biblioteca() {
  const [titulo, setTitulo] = useState('');
  useEffect(() => {
    async function pedir() {
      const primera = await api.listarLibros();
      primera[0].titulo = primera[0].titulo.toUpperCase();   // una pieza descuidada
      const segunda = await api.listarLibros();
      setTitulo(segunda[0].titulo);
    }
    pedir();
  }, []);
  return <p className="titulo">{titulo}</p>;
}
```

#### Salida esperada
```
── Estado ──
.titulo: Manual del Vidriero
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import type { Libro, Socio, Prestamo } from './modelo';

interface Api {
  listarLibros(): Promise<Libro[]>;
  obtenerLibro(id: string): Promise<Libro>;
}

class ErrorApi extends Error {
  estado: number;
  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

type Datos = { libros: Libro[]; socios: Socio[]; prestamos: Prestamo[] };

const DATOS: Datos = {
  libros: [
    { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
    { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
    { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
  ],
  socios: [
    { id: 's1', nombre: 'Ohm' },
    { id: 's2', nombre: 'Flux' },
    { id: 's3', nombre: 'Lía' },
  ],
  prestamos: [
    { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
    { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  ],
};

function crearApiSimulada(datos: Datos, demora = 300): Api {
  const db = structuredClone(datos);
  const responder = <T,>(valor: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(valor)), demora));
  const fallar = (mensaje: string, estado: number) =>
    new Promise<never>((_, rechazar) => setTimeout(() => rechazar(new ErrorApi(mensaje, estado)), demora));

  return {
    listarLibros: () => responder(db.libros),
    obtenerLibro: (id) => {
      const libro = db.libros.find((l) => l.id === id);
      return libro ? responder(libro) : fallar(`No existe el libro «${id}»`, 404);
    },
  };
}

const api = crearApiSimulada(DATOS);

export default function Biblioteca() {
  const [titulo, setTitulo] = useState('');
  useEffect(() => {
    async function pedir() {
      const primera = await api.listarLibros();
      primera[0].titulo = primera[0].titulo.toUpperCase();   // una pieza descuidada
      const segunda = await api.listarLibros();
      setTitulo(segunda[0].titulo);
    }
    pedir();
  }, []);
  return <p className="titulo">{titulo}</p>;
}
```

#### Al superarla
La pieza descuidada puede gritar todo lo que quiera en su copia: la base queda tranquila. Zus anota: *la base no se presta, se copia*.

#### Imagen
- Dos copias de un libro de luz: una con el título en mayúsculas, garabateada, y la original intacta en el estante.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) anota; un ogro de estática con un marcador en la mano.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N06-P4 · El hilo de la biblioteca

```meta
lugar: La Biblioteca del Gremio
personajes: Vex, Gheco, Jexa
carta: La API por contexto | <ContextoApi value={api}> arriba de todo · useApi() en cualquier pieza · cambiar de API es cambiar una línea
recompensa: xp 15, monedas 3
```

#### Escena
La lista ya pide los libros con `useApi()`, pero la biblioteca no le pasa ninguna API: el mostrador tira un error que dice que falta el proveedor.

#### Gheco sugiere
Envolvé la app con el proveedor, y la API en `value`:

```tsx
<ContextoApi value={api}>
  <Lista />
</ContextoApi>
```

#### Desafío
Repartí la API con el contexto.

#### Pasos
1. Tocá **Ejecutar**: lee el error de `useApi`.
2. En `Biblioteca`, envolvé `<Lista />` con `<ContextoApi value={api}>`.
3. Tocá **Ejecutar**.

#### Archivos
modelo.ts
```tsx
export type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
export type Socio = { id: string; nombre: string };
export type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

export const DIAS_DE_PRESTAMO = 14;

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const aDia = (fecha: string) => Date.parse(`${fecha}T00:00:00Z`) / MS_POR_DIA;

export function sumarDias(fecha: string, dias: number): string {
  return new Date((aDia(fecha) + dias) * MS_POR_DIA).toISOString().slice(0, 10);
}

export const diasEntre = (desde: string, hasta: string) => Math.round(aDia(hasta) - aDia(desde));

export const formatearFecha = (fecha: string) => fecha.split('-').reverse().join('/');

export const estaActivo = (p: Prestamo) => p.devuelto === null;
export const estaVencido = (p: Prestamo, hoy: string) => estaActivo(p) && p.vence < hoy;
export const diasDeAtraso = (p: Prestamo, hoy: string) => (estaVencido(p, hoy) ? diasEntre(p.vence, hoy) : 0);

export function disponibles(libro: Libro, prestamos: readonly Prestamo[]): number {
  return libro.ejemplares - prestamos.filter((p) => p.libroId === libro.id && estaActivo(p)).length;
}

export const MAXIMO_POR_SOCIO = 3;

export function motivoParaNoPrestar(libro: Libro, socio: Socio, prestamos: readonly Prestamo[], hoy: string): string | null {
  const delSocio = prestamos.filter((p) => p.socioId === socio.id && estaActivo(p));
  if (delSocio.some((p) => p.libroId === libro.id)) return `${socio.nombre} ya tiene «${libro.titulo}»`;
  if (delSocio.some((p) => estaVencido(p, hoy))) return `${socio.nombre} tiene un préstamo vencido: primero tiene que devolverlo`;
  if (delSocio.length >= MAXIMO_POR_SOCIO) return `${socio.nombre} ya tiene ${MAXIMO_POR_SOCIO} libros prestados`;
  if (disponibles(libro, prestamos) <= 0) return `No quedan ejemplares de «${libro.titulo}»`;
  return null;
}
```
api.ts
```tsx
import type { Libro, Socio, Prestamo } from './modelo';

export interface Api {
  listarLibros(): Promise<Libro[]>;
  obtenerLibro(id: string): Promise<Libro>;
}

export class ErrorApi extends Error {
  estado: number;
  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

export type Datos = { libros: Libro[]; socios: Socio[]; prestamos: Prestamo[] };

export const DATOS: Datos = {
  libros: [
    { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
    { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
    { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
  ],
  socios: [
    { id: 's1', nombre: 'Ohm' },
    { id: 's2', nombre: 'Flux' },
    { id: 's3', nombre: 'Lía' },
  ],
  prestamos: [
    { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
    { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  ],
};

export function crearApiSimulada(datos: Datos, demora = 300): Api {
  const db = structuredClone(datos);
  const responder = <T,>(valor: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(valor)), demora));
  const fallar = (mensaje: string, estado: number) =>
    new Promise<never>((_, rechazar) => setTimeout(() => rechazar(new ErrorApi(mensaje, estado)), demora));

  return {
    listarLibros: () => responder(db.libros),
    obtenerLibro: (id) => {
      const libro = db.libros.find((l) => l.id === id);
      return libro ? responder(libro) : fallar(`No existe el libro «${id}»`, 404);
    },
  };
}
```

#### Estado
```
li #
```

#### Código inicial
```tsx
import { createContext, useContext, useEffect, useState } from 'react';
import type { Libro } from './modelo';
import { crearApiSimulada, DATOS, type Api } from './api';

const ContextoApi = createContext<Api | null>(null);

function useApi(): Api {
  const api = useContext(ContextoApi);
  if (!api) throw new Error('useApi tiene que estar adentro de <ContextoApi value={api}>');
  return api;
}

function Lista() {
  const api = useApi();
  const [libros, setLibros] = useState<Libro[]>([]);
  useEffect(() => {
    api.listarLibros().then(setLibros);
  }, [api]);
  return <ul>{libros.map((l) => <li key={l.id}>{l.titulo}</li>)}</ul>;
}

const api = crearApiSimulada(DATOS);

export default function Biblioteca() {
  return (
    <Lista />
  );
}
```

#### Salida esperada
```
── Estado ──
li #: 3
```

#### Solución
```tsx
import { createContext, useContext, useEffect, useState } from 'react';
import type { Libro } from './modelo';
import { crearApiSimulada, DATOS, type Api } from './api';

const ContextoApi = createContext<Api | null>(null);

function useApi(): Api {
  const api = useContext(ContextoApi);
  if (!api) throw new Error('useApi tiene que estar adentro de <ContextoApi value={api}>');
  return api;
}

function Lista() {
  const api = useApi();
  const [libros, setLibros] = useState<Libro[]>([]);
  useEffect(() => {
    api.listarLibros().then(setLibros);
  }, [api]);
  return <ul>{libros.map((l) => <li key={l.id}>{l.titulo}</li>)}</ul>;
}

const api = crearApiSimulada(DATOS);

export default function Biblioteca() {
  return (
    <ContextoApi value={api}>
      <Lista />
    </ContextoApi>
  );
}
```

#### Al superarla
Jexa tiende un hilo de luz desde el techo hasta el mostrador: por ahí baja la API, y cualquier pieza de la biblioteca la puede tomar. —La luz baja —dice—, y los pedidos suben.

#### Imagen
- Un hilo de luz violeta bajando desde el techo de la biblioteca hasta el mostrador, donde se ramifica hacia varios carteles.
- Jexa (medusa gigante de luz violeta con borde cian) sosteniendo el hilo.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N06-P5 · Una consulta para todo

```meta
lugar: La Biblioteca del Gremio
personajes: Vex, Gheco, Ohm
carta: useConsulta | cargando, error o listo · la clave decide cuándo volver a pedir · vigente descarta lo viejo
recompensa: xp 15, monedas 4
```

#### Escena
Cada pieza del mostrador repite lo mismo: pedir, cargando, error, listo. Ohm ya escribió dos piezas que usan `useConsulta`… pero `useConsulta` todavía dice siempre *cargando*.

#### Gheco sugiere
El gancho guarda la consulta en un estado y pide en un efecto que depende de la **clave**:

```tsx
const api = useApi();
const [consulta, setConsulta] = useState<Consulta<T>>({ estado: 'cargando' });

useEffect(() => {
  let vigente = true;
  setConsulta({ estado: 'cargando' });
  pedir(api).then(
    (datos) => { if (vigente) setConsulta({ estado: 'listo', datos }); },
    (e: unknown) => { if (vigente) setConsulta({ estado: 'error', mensaje: e instanceof Error ? e.message : 'Algo falló' }); },
  );
  return () => { vigente = false; };
}, [clave, api]);

return consulta;
```

`pedir` no va en la lista: se crea en cada dibujo, y la que decide es la **clave**.

#### Desafío
Escribí `useConsulta`.

#### Pasos
1. Cambiá el cuerpo de `useConsulta` por el de arriba.
2. Tocá **Ejecutar**. La lista tiene que mostrar los `3` libros y la ficha del `l9`, su error.

#### Archivos
modelo.ts
```tsx
export type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
export type Socio = { id: string; nombre: string };
export type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

export const DIAS_DE_PRESTAMO = 14;

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const aDia = (fecha: string) => Date.parse(`${fecha}T00:00:00Z`) / MS_POR_DIA;

export function sumarDias(fecha: string, dias: number): string {
  return new Date((aDia(fecha) + dias) * MS_POR_DIA).toISOString().slice(0, 10);
}

export const diasEntre = (desde: string, hasta: string) => Math.round(aDia(hasta) - aDia(desde));

export const formatearFecha = (fecha: string) => fecha.split('-').reverse().join('/');

export const estaActivo = (p: Prestamo) => p.devuelto === null;
export const estaVencido = (p: Prestamo, hoy: string) => estaActivo(p) && p.vence < hoy;
export const diasDeAtraso = (p: Prestamo, hoy: string) => (estaVencido(p, hoy) ? diasEntre(p.vence, hoy) : 0);

export function disponibles(libro: Libro, prestamos: readonly Prestamo[]): number {
  return libro.ejemplares - prestamos.filter((p) => p.libroId === libro.id && estaActivo(p)).length;
}

export const MAXIMO_POR_SOCIO = 3;

export function motivoParaNoPrestar(libro: Libro, socio: Socio, prestamos: readonly Prestamo[], hoy: string): string | null {
  const delSocio = prestamos.filter((p) => p.socioId === socio.id && estaActivo(p));
  if (delSocio.some((p) => p.libroId === libro.id)) return `${socio.nombre} ya tiene «${libro.titulo}»`;
  if (delSocio.some((p) => estaVencido(p, hoy))) return `${socio.nombre} tiene un préstamo vencido: primero tiene que devolverlo`;
  if (delSocio.length >= MAXIMO_POR_SOCIO) return `${socio.nombre} ya tiene ${MAXIMO_POR_SOCIO} libros prestados`;
  if (disponibles(libro, prestamos) <= 0) return `No quedan ejemplares de «${libro.titulo}»`;
  return null;
}
```
api.ts
```tsx
import type { Libro, Socio, Prestamo } from './modelo';

export interface Api {
  listarLibros(): Promise<Libro[]>;
  obtenerLibro(id: string): Promise<Libro>;
}

export class ErrorApi extends Error {
  estado: number;
  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

export type Datos = { libros: Libro[]; socios: Socio[]; prestamos: Prestamo[] };

export const DATOS: Datos = {
  libros: [
    { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
    { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
    { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
  ],
  socios: [
    { id: 's1', nombre: 'Ohm' },
    { id: 's2', nombre: 'Flux' },
    { id: 's3', nombre: 'Lía' },
  ],
  prestamos: [
    { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
    { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  ],
};

export function crearApiSimulada(datos: Datos, demora = 300): Api {
  const db = structuredClone(datos);
  const responder = <T,>(valor: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(valor)), demora));
  const fallar = (mensaje: string, estado: number) =>
    new Promise<never>((_, rechazar) => setTimeout(() => rechazar(new ErrorApi(mensaje, estado)), demora));

  return {
    listarLibros: () => responder(db.libros),
    obtenerLibro: (id) => {
      const libro = db.libros.find((l) => l.id === id);
      return libro ? responder(libro) : fallar(`No existe el libro «${id}»`, 404);
    },
  };
}
```

#### Estado
```
li #
.error
```

#### Código inicial
```tsx
import { createContext, useContext, useEffect, useState } from 'react';
import { crearApiSimulada, DATOS, type Api } from './api';

const ContextoApi = createContext<Api | null>(null);

function useApi(): Api {
  const api = useContext(ContextoApi);
  if (!api) throw new Error('useApi tiene que estar adentro de <ContextoApi value={api}>');
  return api;
}

type Consulta<T> =
  | { estado: 'cargando' }
  | { estado: 'error'; mensaje: string }
  | { estado: 'listo'; datos: T };

function useConsulta<T>(clave: string, pedir: (api: Api) => Promise<T>): Consulta<T> {
  return { estado: 'cargando' };
}

function Lista() {
  const consulta = useConsulta('libros', (api) => api.listarLibros());
  if (consulta.estado === 'cargando') return <p>Cargando…</p>;
  if (consulta.estado === 'error') return <p className="error">{consulta.mensaje}</p>;
  return <ul>{consulta.datos.map((l) => <li key={l.id}>{l.titulo}</li>)}</ul>;
}

function Ficha({ id }: { id: string }) {
  const consulta = useConsulta(`libro:${id}`, (api) => api.obtenerLibro(id));
  if (consulta.estado === 'cargando') return <p>Cargando…</p>;
  if (consulta.estado === 'error') return <p className="error">{consulta.mensaje}</p>;
  return <h2>{consulta.datos.titulo}</h2>;
}

const api = crearApiSimulada(DATOS);

export default function Biblioteca() {
  return (
    <ContextoApi value={api}>
      <Lista />
      <Ficha id="l9" />
    </ContextoApi>
  );
}
```

#### Salida esperada
```
── Estado ──
li #: 3
.error: No existe el libro «l9»
```

#### Solución
```tsx
import { createContext, useContext, useEffect, useState } from 'react';
import { crearApiSimulada, DATOS, type Api } from './api';

const ContextoApi = createContext<Api | null>(null);

function useApi(): Api {
  const api = useContext(ContextoApi);
  if (!api) throw new Error('useApi tiene que estar adentro de <ContextoApi value={api}>');
  return api;
}

type Consulta<T> =
  | { estado: 'cargando' }
  | { estado: 'error'; mensaje: string }
  | { estado: 'listo'; datos: T };

function useConsulta<T>(clave: string, pedir: (api: Api) => Promise<T>): Consulta<T> {
  const api = useApi();
  const [consulta, setConsulta] = useState<Consulta<T>>({ estado: 'cargando' });

  useEffect(() => {
    let vigente = true;
    setConsulta({ estado: 'cargando' });
    pedir(api).then(
      (datos) => { if (vigente) setConsulta({ estado: 'listo', datos }); },
      (e: unknown) => { if (vigente) setConsulta({ estado: 'error', mensaje: e instanceof Error ? e.message : 'Algo falló' }); },
    );
    return () => { vigente = false; };
  }, [clave, api]);   // la clave decide cuándo volver a pedir

  return consulta;
}

function Lista() {
  const consulta = useConsulta('libros', (api) => api.listarLibros());
  if (consulta.estado === 'cargando') return <p>Cargando…</p>;
  if (consulta.estado === 'error') return <p className="error">{consulta.mensaje}</p>;
  return <ul>{consulta.datos.map((l) => <li key={l.id}>{l.titulo}</li>)}</ul>;
}

function Ficha({ id }: { id: string }) {
  const consulta = useConsulta(`libro:${id}`, (api) => api.obtenerLibro(id));
  if (consulta.estado === 'cargando') return <p>Cargando…</p>;
  if (consulta.estado === 'error') return <p className="error">{consulta.mensaje}</p>;
  return <h2>{consulta.datos.titulo}</h2>;
}

const api = crearApiSimulada(DATOS);

export default function Biblioteca() {
  return (
    <ContextoApi value={api}>
      <Lista />
      <Ficha id="l9" />
    </ContextoApi>
  );
}
```

#### Al superarla
Las dos piezas del mostrador se encienden con una sola forma de pedir: la lista muestra los libros y la ficha, su error. Ohm se frota las manos de latón: —Ahora, cada pantalla nueva me va a llevar la mitad.

#### Imagen
- Dos carteles del mostrador alimentados por el mismo hilo de luz: uno con una lista, otro con un aviso de error.
- Ohm (robot bajito de latón, un ojo ámbar) frotándose las manos.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N06-P6 · La ficha de cada libro

```meta
lugar: La Biblioteca del Gremio
personajes: Vex, Gheco, Ohm, Jexa
carta: Mostrar | cargando, el error con role="alert" o children(datos) · children puede ser una función · una ficha por ruta
recompensa: xp 20, oro 15
```

#### Escena
Ohm quiere una ficha por libro, en su dirección (`/libros/l2`). La ficha ya usa `useConsulta` y una pieza `Mostrar`… que todavía no muestra nada.

#### Gheco sugiere
`Mostrar` resuelve los tres estados, y en el listo llama a `children` (que es una función) con los datos:

```tsx
if (consulta.estado === 'cargando') return <p>Cargando…</p>;
if (consulta.estado === 'error') return <p className="error" role="alert">{consulta.mensaje}</p>;
return children(consulta.datos);
```

#### Desafío
Escribí `Mostrar`.

#### Pasos
1. Cambiá el cuerpo de `Mostrar` por las tres líneas de arriba.
2. Tocá **Ejecutar**. Arranca en `/libros/l2` y después se va a `/libros/l9`.

#### Archivos
modelo.ts
```tsx
export type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
export type Socio = { id: string; nombre: string };
export type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

export const DIAS_DE_PRESTAMO = 14;

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const aDia = (fecha: string) => Date.parse(`${fecha}T00:00:00Z`) / MS_POR_DIA;

export function sumarDias(fecha: string, dias: number): string {
  return new Date((aDia(fecha) + dias) * MS_POR_DIA).toISOString().slice(0, 10);
}

export const diasEntre = (desde: string, hasta: string) => Math.round(aDia(hasta) - aDia(desde));

export const formatearFecha = (fecha: string) => fecha.split('-').reverse().join('/');

export const estaActivo = (p: Prestamo) => p.devuelto === null;
export const estaVencido = (p: Prestamo, hoy: string) => estaActivo(p) && p.vence < hoy;
export const diasDeAtraso = (p: Prestamo, hoy: string) => (estaVencido(p, hoy) ? diasEntre(p.vence, hoy) : 0);

export function disponibles(libro: Libro, prestamos: readonly Prestamo[]): number {
  return libro.ejemplares - prestamos.filter((p) => p.libroId === libro.id && estaActivo(p)).length;
}

export const MAXIMO_POR_SOCIO = 3;

export function motivoParaNoPrestar(libro: Libro, socio: Socio, prestamos: readonly Prestamo[], hoy: string): string | null {
  const delSocio = prestamos.filter((p) => p.socioId === socio.id && estaActivo(p));
  if (delSocio.some((p) => p.libroId === libro.id)) return `${socio.nombre} ya tiene «${libro.titulo}»`;
  if (delSocio.some((p) => estaVencido(p, hoy))) return `${socio.nombre} tiene un préstamo vencido: primero tiene que devolverlo`;
  if (delSocio.length >= MAXIMO_POR_SOCIO) return `${socio.nombre} ya tiene ${MAXIMO_POR_SOCIO} libros prestados`;
  if (disponibles(libro, prestamos) <= 0) return `No quedan ejemplares de «${libro.titulo}»`;
  return null;
}
```
api.ts
```tsx
import type { Libro, Socio, Prestamo } from './modelo';

export interface Api {
  listarLibros(): Promise<Libro[]>;
  obtenerLibro(id: string): Promise<Libro>;
}

export class ErrorApi extends Error {
  estado: number;
  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

export type Datos = { libros: Libro[]; socios: Socio[]; prestamos: Prestamo[] };

export const DATOS: Datos = {
  libros: [
    { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
    { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
    { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
  ],
  socios: [
    { id: 's1', nombre: 'Ohm' },
    { id: 's2', nombre: 'Flux' },
    { id: 's3', nombre: 'Lía' },
  ],
  prestamos: [
    { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
    { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  ],
};

export function crearApiSimulada(datos: Datos, demora = 300): Api {
  const db = structuredClone(datos);
  const responder = <T,>(valor: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(valor)), demora));
  const fallar = (mensaje: string, estado: number) =>
    new Promise<never>((_, rechazar) => setTimeout(() => rechazar(new ErrorApi(mensaje, estado)), demora));

  return {
    listarLibros: () => responder(db.libros),
    obtenerLibro: (id) => {
      const libro = db.libros.find((l) => l.id === id);
      return libro ? responder(libro) : fallar(`No existe el libro «${id}»`, 404);
    },
  };
}
```
datos.tsx
```tsx
import { createContext, useContext, useEffect, useState } from 'react';
import type { Api } from './api';

export const ContextoApi = createContext<Api | null>(null);

export function useApi(): Api {
  const api = useContext(ContextoApi);
  if (!api) throw new Error('useApi tiene que estar adentro de <ContextoApi value={api}>');
  return api;
}

export type Consulta<T> =
  | { estado: 'cargando' }
  | { estado: 'error'; mensaje: string }
  | { estado: 'listo'; datos: T };

export function useConsulta<T>(clave: string, pedir: (api: Api) => Promise<T>): Consulta<T> {
  const api = useApi();
  const [consulta, setConsulta] = useState<Consulta<T>>({ estado: 'cargando' });

  useEffect(() => {
    let vigente = true;
    setConsulta({ estado: 'cargando' });
    pedir(api).then(
      (datos) => { if (vigente) setConsulta({ estado: 'listo', datos }); },
      (e: unknown) => { if (vigente) setConsulta({ estado: 'error', mensaje: e instanceof Error ? e.message : 'Algo falló' }); },
    );
    return () => { vigente = false; };
  }, [clave, api]);   // la clave decide cuándo volver a pedir

  return consulta;
}
```

#### Ruta
```
/libros/l2
```

#### Eventos
```
esperar 500
ir /libros/l9
esperar 500
```

#### Estado
```
.error
.error @role
ruta
```

#### Código inicial
```tsx
import type { ReactNode } from 'react';
import { BrowserRouter, Routes, Route, useParams } from 'react-router';
import { crearApiSimulada, DATOS } from './api';
import { ContextoApi, useConsulta, type Consulta } from './datos';

function Mostrar<T>({ consulta, children }: { consulta: Consulta<T>; children: (datos: T) => ReactNode }) {
  // «Cargando…», el error (con role="alert") o children(datos)
  return null;
}

function Ficha() {
  const { id = '' } = useParams();
  const consulta = useConsulta(`libro:${id}`, (api) => api.obtenerLibro(id));
  return <Mostrar consulta={consulta}>{(libro) => <h2>{libro.titulo}</h2>}</Mostrar>;
}

const api = crearApiSimulada(DATOS);

export default function Biblioteca() {
  return (
    <ContextoApi value={api}>
      <BrowserRouter>
        <Routes>
          <Route path="/libros/:id" element={<Ficha />} />
        </Routes>
      </BrowserRouter>
    </ContextoApi>
  );
}
```

#### Salida esperada
```
── Estado ──
.error: No existe el libro «l9»
.error @role: alert
ruta: /libros/l9
```

#### Solución
```tsx
import type { ReactNode } from 'react';
import { BrowserRouter, Routes, Route, useParams } from 'react-router';
import { crearApiSimulada, DATOS } from './api';
import { ContextoApi, useConsulta, type Consulta } from './datos';

function Mostrar<T>({ consulta, children }: { consulta: Consulta<T>; children: (datos: T) => ReactNode }) {
  if (consulta.estado === 'cargando') return <p>Cargando…</p>;
  if (consulta.estado === 'error') return <p className="error" role="alert">{consulta.mensaje}</p>;
  return children(consulta.datos);
}

function Ficha() {
  const { id = '' } = useParams();
  const consulta = useConsulta(`libro:${id}`, (api) => api.obtenerLibro(id));
  return <Mostrar consulta={consulta}>{(libro) => <h2>{libro.titulo}</h2>}</Mostrar>;
}

const api = crearApiSimulada(DATOS);

export default function Biblioteca() {
  return (
    <ContextoApi value={api}>
      <BrowserRouter>
        <Routes>
          <Route path="/libros/:id" element={<Ficha />} />
        </Routes>
      </BrowserRouter>
    </ContextoApi>
  );
}
```

#### Al superarla
Cada libro tiene su ficha, en su dirección: *Cartas de neón* en `/libros/l2`, y en `/libros/l9`, un aviso claro. Jexa mira el mostrador terminado: la pantalla no sabe si la biblioteca es de mentira o de verdad. —Así tiene que ser —dice—. Ahora, terminemos el mostrador: buscar, prestar y devolver.

#### Imagen
- Una ficha de libro de luz flotando sobre el mostrador, con la dirección `/libros/l2` arriba; al lado, otra con un aviso de error.
- Ohm (robot bajito de latón, un ojo ámbar) y Jexa (medusa gigante de luz violeta) miran.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

## R06-N07 · La Biblioteca del Gremio (3): buscar y prestar

```meta
tipo: tema
padre: R06-N06
precio: 10
criatura: goblin
temas: react.formularios, react.accesibilidad
usa: react.router, react.acciones, react.refs, react.hooks-propios, web.http
```

### Crónica

La Biblioteca ya muestra sus libros. Ahora llegan los socios: Lía quiere buscar, Flux quiere llevarse uno (aunque debe otro) y Amancio, que no ve, quiere usar el mostrador como cualquiera.

—Un mostrador de verdad —dice Ohm— busca, presta y dice que no cuando hay que decir que no. Y se lo dice a **todos**.

### Objetivos

- Guardar la búsqueda en la **dirección** (`/libros?q=neon`) y filtrar sin importar mayúsculas ni tildes.
- Que la API **vuelva a revisar** las reglas y conteste **409** si algo choca.
- Prestar con un formulario de React 19 (`useActionState`) que muestra el error de la API sin caerse.
- Un campo **accesible**: `aria-invalid`, `aria-describedby` y el **foco** al problema.
- Que la ficha se **actualice** sola después de prestar.

### Antes de empezar

- R05-N03 (`useSearchParams`), R05-N04 (acciones y `useActionState`), R05-N06 (accesibilidad) y R06-N06 (la API y `useConsulta`).
- Los códigos HTTP (404, 409, 400) se ven en el Puerto de PHP, en las APIs REST; acá alcanza con saber qué quiere decir cada uno.

### Explicación

#### La API ahora presta y devuelve
```ts
interface Api {
  listarLibros(): Promise<Libro[]>;
  obtenerLibro(id: string): Promise<Libro>;
  listarSocios(): Promise<Socio[]>;
  listarPrestamos(): Promise<Prestamo[]>;
  prestar(libroId: string, socioId: string): Promise<Prestamo>;
  devolver(prestamoId: string): Promise<Prestamo>;
}
```
`prestar` crea el préstamo (desde hoy, vence en 14 días) y lo devuelve; `devolver` le pone la fecha de devolución.

#### La búsqueda, en la dirección
```tsx
const [params, setParams] = useSearchParams();
const q = params.get('q') ?? '';
setParams({ q: 'neon' });   // la dirección pasa a ser /libros?q=neon
```
Si la búsqueda está en la dirección, se puede **guardar**, **compartir** y volver con **Atrás**. Para que «neon» encuentre «neón», se comparan los dos textos sin tildes ni mayúsculas:
```ts
const normalizar = (t: string) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
```
`normalize('NFD')` separa la letra de su tilde (`ó` → `o` + `´`), y el `replace` borra las tildes.

#### Las reglas se revisan dos veces
- En la **pantalla**, lo fácil y rápido: que haya un socio elegido. Así se avisa sin esperar.
- En la **API**, todo, otra vez: la pantalla puede tener datos viejos, o alguien puede saltearla. Si algo choca, la API contesta **409** con el motivo:
```ts
const motivo = motivoParaNoPrestar(libro, socio, db.prestamos, hoy);
if (motivo) return fallar(motivo, 409);
```
| Código | Quiere decir | En la Biblioteca |
|---|---|---|
| 404 | no existe | el libro `l9` |
| 409 | choca con una regla | Flux debe un libro |
| 400 | los datos están mal | falta el socio |

#### El formulario: la acción devuelve lo que se muestra
```tsx
type Resultado = { error: string } | { ok: string } | null;

const [resultado, prestar, enviando] = useActionState(async (_antes: Resultado, form: FormData): Promise<Resultado> => {
  const socioId = String(form.get('socio') ?? '');
  if (!socioId) return { error: 'Elegí un socio' };
  try {
    const prestamo = await api.prestar(libroId, socioId);
    return { ok: `Prestado hasta el ${formatearFecha(prestamo.vence)}` };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Algo falló' };
  }
}, null);
```
Sin el `try`/`catch`, el error de la API sale de la acción y **tira abajo la pantalla** (o la ataja el límite de error más cercano, R05-N05).

#### Un campo que se entiende
```tsx
<label htmlFor="socio">Socio</label>
<select id="socio" name="socio" ref={socioRef}
  aria-invalid={error ? true : undefined}
  aria-describedby={error ? 'error-socio' : undefined}>
  …
</select>
{error && <p id="error-socio" role="alert">{error}</p>}
```
- `htmlFor` une la etiqueta con el campo (R05-N06).
- `aria-invalid` avisa que **tiene un problema**; `aria-describedby` dice **dónde está la explicación**.
- `role="alert"` hace que el lector lea el aviso apenas aparece.
- Y el **foco**: cuando llega un error, se lo lleva al campo, para que quien usa el teclado o un lector llegue directo:
```tsx
useEffect(() => {
  if (error) socioRef.current?.focus();
}, [resultado]);
```

#### Que la ficha se entere
`useConsulta` pide de nuevo cuando cambia la clave. Con un número que sube en cada préstamo:
```tsx
const [version, setVersion] = useState(0);
const consulta = useConsulta(`libro:${id}:${version}`, (a) => Promise.all([a.obtenerLibro(id), a.listarPrestamos()]));
<Prestar libroId={id} alPrestar={() => setVersion((v) => v + 1)} />
```
`Promise.all` pide las dos cosas a la vez y espera las dos.

### Código de ejemplo

```tsx
import { useActionState, useEffect, useRef } from 'react';

// Una API de mentira, en una sola pieza (en la Biblioteca está en api.ts)
class ErrorApi extends Error {
  estado: number;
  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.estado = estado;
  }
}

const vencidos = new Set(['Flux']);   // quién tiene un préstamo vencido

function prestar(socio: string): Promise<string> {
  return new Promise((ok, falla) =>
    setTimeout(() => {
      if (vencidos.has(socio)) falla(new ErrorApi(`${socio} tiene un préstamo vencido`, 409));
      else ok('21/12/2026');
    }, 300),
  );
}

type Resultado = { error: string } | { ok: string } | null;

export default function Prestamo() {
  const campo = useRef<HTMLSelectElement>(null);

  const [resultado, enviar, enviando] = useActionState(async (_antes: Resultado, form: FormData): Promise<Resultado> => {
    const socio = String(form.get('socio') ?? '');
    if (!socio) return { error: 'Elegí un socio' };            // 1. se revisa acá…
    try {
      const vence = await prestar(socio);                       // 2. …y también en la API
      return { ok: `Prestado hasta el ${vence}` };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Algo falló' };
    }
  }, null);

  const error = resultado && 'error' in resultado ? resultado.error : null;

  useEffect(() => {
    if (error) campo.current?.focus();                          // 3. el foco, al campo con el problema
  }, [resultado]);

  return (
    <form action={enviar}>
      <label htmlFor="socio">Socio</label>
      <select id="socio" name="socio" ref={campo}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? 'error-socio' : undefined}>
        <option value="">Elegí…</option>
        <option>Ohm</option>
        <option>Flux</option>
      </select>
      {error && <p id="error-socio" role="alert">{error}</p>}
      {resultado && 'ok' in resultado && <p role="status">{resultado.ok}</p>}
      <button disabled={enviando}>{enviando ? 'Prestando…' : 'Prestar'}</button>
    </form>
  );
}
```

### ¿Para qué sirve?

Así son los formularios de las apps reales: la pantalla avisa rápido, el servidor tiene la última palabra, el error llega claro y nadie queda afuera. Una búsqueda en la dirección se puede compartir como un enlace, y una pantalla que pide de nuevo después de cambiar algo nunca muestra datos viejos.

### Errores habituales

**Goblin: buscar con `includes` a secas.** «neon» no encuentra «neón», ni «cartas» a «Cartas»: normalizá los dos lados.

**Revisar solo en la pantalla.** La API tiene que revisar también: es la que guarda.

**La acción sin `try`/`catch`.** Un «no» de la API tira abajo la pantalla.

**`aria-describedby` con un `id` que no existe.** El lector no encuentra la explicación: el `id` del aviso y el del atributo tienen que ser iguales.

**El foco que se va solo.** Un `focus()` en cada dibujo (sin efecto) le roba el foco a quien escribe: va en un efecto, cuando cambia el resultado.

**Cambiar algo y no volver a pedir.** La ficha queda vieja: cambiá la clave.

### Referencias

- [useSearchParams](https://reactrouter.com/api/hooks/useSearchParams) (React Router, en inglés).
- [useActionState](https://es.react.dev/reference/react/useActionState) (en castellano).
- [aria-invalid](https://developer.mozilla.org/es/docs/Web/Accessibility/ARIA/Attributes/aria-invalid) (MDN).
- [409 Conflict](https://developer.mozilla.org/es/docs/Web/HTTP/Status/409) (MDN, en castellano).

### Micro-misión R06-N07-P1 · Buscar con la dirección

```meta
lugar: La Biblioteca del Gremio
personajes: Vex, Gheco, Lía
criatura: goblin
carta: La búsqueda en la dirección | /libros?q=neon · params.get('q') la lee, setParams la cambia · se puede guardar y compartir
recompensa: xp 10, oro 10
```

#### Escena
Lía busca «neon» en el mostrador. La dirección cambia a `/libros?q=neon`… pero la lista sigue mostrando los tres libros.

#### Gheco sugiere
La búsqueda ya se guarda en la **dirección**: el formulario llama a `setParams({ q: texto })` y la dirección queda `/libros?q=neon`. Falta **leerla**, con `params.get('q')` (si no hay, da `null`; por eso el `?? ''`):

```tsx
const q = params.get('q') ?? '';
```

Y filtrar los libros que la tienen en el título. `normalizar` (ya escrita) saca las mayúsculas y las tildes, para que «neon» encuentre «neón»: usa `toLowerCase` (pasar a minúsculas), y `normalize` y `replace` (reemplazar) para sacar las tildes.

```tsx
consulta.datos.filter((l) => normalizar(l.titulo).includes(normalizar(q)))
```

#### Desafío
Hacé que la lista muestre solo los libros que coinciden con la búsqueda.

#### Pasos
1. Cambiá `const q = '';` por `params.get('q') ?? ''`.
2. Cambiá `encontrados` por el `filter` de arriba.
3. Tocá **Ejecutar**: se escribe «neon» y se busca.

#### Archivos
modelo.ts
```tsx
export type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
export type Socio = { id: string; nombre: string };
export type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

export const DIAS_DE_PRESTAMO = 14;

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const aDia = (fecha: string) => Date.parse(`${fecha}T00:00:00Z`) / MS_POR_DIA;

export function sumarDias(fecha: string, dias: number): string {
  return new Date((aDia(fecha) + dias) * MS_POR_DIA).toISOString().slice(0, 10);
}

export const diasEntre = (desde: string, hasta: string) => Math.round(aDia(hasta) - aDia(desde));

export const formatearFecha = (fecha: string) => fecha.split('-').reverse().join('/');

export const estaActivo = (p: Prestamo) => p.devuelto === null;
export const estaVencido = (p: Prestamo, hoy: string) => estaActivo(p) && p.vence < hoy;
export const diasDeAtraso = (p: Prestamo, hoy: string) => (estaVencido(p, hoy) ? diasEntre(p.vence, hoy) : 0);

export function disponibles(libro: Libro, prestamos: readonly Prestamo[]): number {
  return libro.ejemplares - prestamos.filter((p) => p.libroId === libro.id && estaActivo(p)).length;
}

export const MAXIMO_POR_SOCIO = 3;

export function motivoParaNoPrestar(libro: Libro, socio: Socio, prestamos: readonly Prestamo[], hoy: string): string | null {
  const delSocio = prestamos.filter((p) => p.socioId === socio.id && estaActivo(p));
  if (delSocio.some((p) => p.libroId === libro.id)) return `${socio.nombre} ya tiene «${libro.titulo}»`;
  if (delSocio.some((p) => estaVencido(p, hoy))) return `${socio.nombre} tiene un préstamo vencido: primero tiene que devolverlo`;
  if (delSocio.length >= MAXIMO_POR_SOCIO) return `${socio.nombre} ya tiene ${MAXIMO_POR_SOCIO} libros prestados`;
  if (disponibles(libro, prestamos) <= 0) return `No quedan ejemplares de «${libro.titulo}»`;
  return null;
}
```
api.ts
```tsx
import { DIAS_DE_PRESTAMO, estaActivo, motivoParaNoPrestar, sumarDias, type Libro, type Socio, type Prestamo } from './modelo';

export interface Api {
  listarLibros(): Promise<Libro[]>;
  obtenerLibro(id: string): Promise<Libro>;
  listarSocios(): Promise<Socio[]>;
  listarPrestamos(): Promise<Prestamo[]>;
  prestar(libroId: string, socioId: string): Promise<Prestamo>;
  devolver(prestamoId: string): Promise<Prestamo>;
}

export class ErrorApi extends Error {
  estado: number;
  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

export type Datos = { libros: Libro[]; socios: Socio[]; prestamos: Prestamo[] };

export const HOY = '2026-12-07';

export const DATOS: Datos = {
  libros: [
    { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
    { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
    { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
  ],
  socios: [
    { id: 's1', nombre: 'Ohm' },
    { id: 's2', nombre: 'Flux' },
    { id: 's3', nombre: 'Lía' },
  ],
  prestamos: [
    { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
    { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  ],
};

export function crearApiSimulada(datos: Datos, hoy = HOY, demora = 300): Api {
  const db = structuredClone(datos);
  const responder = <T,>(valor: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(valor)), demora));
  const fallar = (mensaje: string, estado: number) =>
    new Promise<never>((_, rechazar) => setTimeout(() => rechazar(new ErrorApi(mensaje, estado)), demora));

  return {
    listarLibros: () => responder(db.libros),
    obtenerLibro: (id) => {
      const libro = db.libros.find((l) => l.id === id);
      return libro ? responder(libro) : fallar(`No existe el libro «${id}»`, 404);
    },
    listarSocios: () => responder(db.socios),
    listarPrestamos: () => responder(db.prestamos),
    prestar: (libroId, socioId) => {
      const libro = db.libros.find((l) => l.id === libroId);
      const socio = db.socios.find((s) => s.id === socioId);
      if (!libro || !socio) return fallar('Falta el libro o el socio', 404);
      const motivo = motivoParaNoPrestar(libro, socio, db.prestamos, hoy);
      if (motivo) return fallar(motivo, 409);
      const prestamo: Prestamo = {
        id: `p${db.prestamos.length + 1}`, libroId, socioId,
        desde: hoy, vence: sumarDias(hoy, DIAS_DE_PRESTAMO), devuelto: null,
      };
      db.prestamos.push(prestamo);
      return responder(prestamo);
    },
    devolver: (prestamoId) => {
      const prestamo = db.prestamos.find((p) => p.id === prestamoId);
      if (!prestamo) return fallar(`No existe el préstamo «${prestamoId}»`, 404);
      if (!estaActivo(prestamo)) return fallar('Ese préstamo ya se devolvió', 409);
      prestamo.devuelto = hoy;
      return responder(prestamo);
    },
  };
}
```
datos.tsx
```tsx
import { createContext, useContext, useEffect, useState } from 'react';
import type { Api } from './api';

export const ContextoApi = createContext<Api | null>(null);

export function useApi(): Api {
  const api = useContext(ContextoApi);
  if (!api) throw new Error('useApi tiene que estar adentro de <ContextoApi value={api}>');
  return api;
}

export type Consulta<T> =
  | { estado: 'cargando' }
  | { estado: 'error'; mensaje: string }
  | { estado: 'listo'; datos: T };

export function useConsulta<T>(clave: string, pedir: (api: Api) => Promise<T>): Consulta<T> {
  const api = useApi();
  const [consulta, setConsulta] = useState<Consulta<T>>({ estado: 'cargando' });

  useEffect(() => {
    let vigente = true;
    setConsulta({ estado: 'cargando' });
    pedir(api).then(
      (datos) => { if (vigente) setConsulta({ estado: 'listo', datos }); },
      (e: unknown) => { if (vigente) setConsulta({ estado: 'error', mensaje: e instanceof Error ? e.message : 'Algo falló' }); },
    );
    return () => { vigente = false; };
  }, [clave, api]);   // la clave decide cuándo volver a pedir

  return consulta;
}
```

#### Ruta
```
/libros
```

#### Eventos
```
esperar 500
escribir #q neon
enviar form
```

#### Estado
```
li
ruta
```

#### Código inicial
```tsx
import type { FormEvent } from 'react';
import { BrowserRouter, Routes, Route, useSearchParams } from 'react-router';
import { crearApiSimulada, DATOS } from './api';
import { ContextoApi, useConsulta } from './datos';

// «Cartas de neón» → «cartas de neon»: sin mayúsculas ni tildes
const normalizar = (texto: string) => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

function Libros() {
  const [params, setParams] = useSearchParams();
  const consulta = useConsulta('libros', (api) => api.listarLibros());
  const q = '';   // acá: leé la «q» de la dirección

  function buscar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const texto = String(new FormData(e.currentTarget).get('q') ?? '').trim();
    setParams(texto ? { q: texto } : {});
  }

  if (consulta.estado !== 'listo') return <p>Cargando…</p>;
  const encontrados = consulta.datos;   // acá: quedate con los que tienen la «q» en el título

  return (
    <>
      <form role="search" onSubmit={buscar}>
        <label htmlFor="q">Buscar</label>
        <input id="q" name="q" defaultValue={q} />
        <button>Buscar</button>
      </form>
      <ul>
        {encontrados.map((l) => <li key={l.id}>{l.titulo}</li>)}
      </ul>
    </>
  );
}

const api = crearApiSimulada(DATOS);

export default function Biblioteca() {
  return (
    <ContextoApi value={api}>
      <BrowserRouter>
        <Routes>
          <Route path="/libros" element={<Libros />} />
        </Routes>
      </BrowserRouter>
    </ContextoApi>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Cartas de neón
ruta: /libros?q=neon
```

#### Solución
```tsx
import type { FormEvent } from 'react';
import { BrowserRouter, Routes, Route, useSearchParams } from 'react-router';
import { crearApiSimulada, DATOS } from './api';
import { ContextoApi, useConsulta } from './datos';

// «Cartas de neón» → «cartas de neon»: sin mayúsculas ni tildes
const normalizar = (texto: string) => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

function Libros() {
  const [params, setParams] = useSearchParams();
  const consulta = useConsulta('libros', (api) => api.listarLibros());
  const q = params.get('q') ?? '';

  function buscar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const texto = String(new FormData(e.currentTarget).get('q') ?? '').trim();
    setParams(texto ? { q: texto } : {});
  }

  if (consulta.estado !== 'listo') return <p>Cargando…</p>;
  const encontrados = consulta.datos.filter((l) => normalizar(l.titulo).includes(normalizar(q)));

  return (
    <>
      <form role="search" onSubmit={buscar}>
        <label htmlFor="q">Buscar</label>
        <input id="q" name="q" defaultValue={q} />
        <button>Buscar</button>
      </form>
      <ul>
        {encontrados.map((l) => <li key={l.id}>{l.titulo}</li>)}
      </ul>
    </>
  );
}

const api = crearApiSimulada(DATOS);

export default function Biblioteca() {
  return (
    <ContextoApi value={api}>
      <BrowserRouter>
        <Routes>
          <Route path="/libros" element={<Libros />} />
        </Routes>
      </BrowserRouter>
    </ContextoApi>
  );
}
```

#### Al superarla
La lista se queda con *Cartas de neón*. Lía copia la dirección en su brazalete: —Así se la paso a Flux, y él ve lo mismo que yo.

#### Imagen
- El mostrador de la Biblioteca con un buscador de luz que dice *neon* y un solo libro encendido; arriba, la dirección `/libros?q=neon`.
- Lía (chica de 12, pelo castaño atado, campera de calle cerrada, zapatillas con luces) con el brazalete en alto; un goblin de estática que se va.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N07-P2 · El préstamo que choca

```meta
lugar: La Biblioteca del Gremio
personajes: Vex, Gheco, Flux, Ohm
criatura: ogre
carta: 409, choca con una regla | la API revisa las reglas otra vez · motivoParaNoPrestar · lo que pide la pantalla no se cree a ciegas
recompensa: xp 10, oro 10
```

#### Escena
Flux se lleva el *Manual del Vidriero*, aunque tiene *Los hilos de Jexa* vencido desde hace seis días. La biblioteca de mentira le prestó sin preguntar.

#### Gheco sugiere
La pantalla puede equivocarse (o alguien puede saltearla): la API **vuelve a revisar** las reglas antes de guardar. Usá la regla del modelo, `motivoParaNoPrestar`, que da un texto si no se puede o `null` si se puede:

```ts
const motivo = motivoParaNoPrestar(libro, socio, db.prestamos, hoy);
if (motivo) return fallar(motivo, 409);
```

**409** es el código HTTP de «choca con una regla» (en inglés, *conflict*).

#### Desafío
Hacé que la API no preste si hay un motivo, con un 409.

#### Pasos
1. Tocá **Ejecutar**: Flux se lleva el libro.
2. Donde dice `// acá`, agregá las dos líneas de arriba.
3. Tocá **Ejecutar**: Flux recibe un 409 y Ohm, su libro.

#### Archivos
modelo.ts
```tsx
export type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
export type Socio = { id: string; nombre: string };
export type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

export const DIAS_DE_PRESTAMO = 14;

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const aDia = (fecha: string) => Date.parse(`${fecha}T00:00:00Z`) / MS_POR_DIA;

export function sumarDias(fecha: string, dias: number): string {
  return new Date((aDia(fecha) + dias) * MS_POR_DIA).toISOString().slice(0, 10);
}

export const diasEntre = (desde: string, hasta: string) => Math.round(aDia(hasta) - aDia(desde));

export const formatearFecha = (fecha: string) => fecha.split('-').reverse().join('/');

export const estaActivo = (p: Prestamo) => p.devuelto === null;
export const estaVencido = (p: Prestamo, hoy: string) => estaActivo(p) && p.vence < hoy;
export const diasDeAtraso = (p: Prestamo, hoy: string) => (estaVencido(p, hoy) ? diasEntre(p.vence, hoy) : 0);

export function disponibles(libro: Libro, prestamos: readonly Prestamo[]): number {
  return libro.ejemplares - prestamos.filter((p) => p.libroId === libro.id && estaActivo(p)).length;
}

export const MAXIMO_POR_SOCIO = 3;

export function motivoParaNoPrestar(libro: Libro, socio: Socio, prestamos: readonly Prestamo[], hoy: string): string | null {
  const delSocio = prestamos.filter((p) => p.socioId === socio.id && estaActivo(p));
  if (delSocio.some((p) => p.libroId === libro.id)) return `${socio.nombre} ya tiene «${libro.titulo}»`;
  if (delSocio.some((p) => estaVencido(p, hoy))) return `${socio.nombre} tiene un préstamo vencido: primero tiene que devolverlo`;
  if (delSocio.length >= MAXIMO_POR_SOCIO) return `${socio.nombre} ya tiene ${MAXIMO_POR_SOCIO} libros prestados`;
  if (disponibles(libro, prestamos) <= 0) return `No quedan ejemplares de «${libro.titulo}»`;
  return null;
}
```

#### Estado
```
.flux
.ohm
```

#### Código inicial
```tsx
import { Suspense, use } from 'react';
import { DIAS_DE_PRESTAMO, formatearFecha, motivoParaNoPrestar, sumarDias, type Libro, type Socio, type Prestamo } from './modelo';

class ErrorApi extends Error {
  estado: number;
  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

type Datos = { libros: Libro[]; socios: Socio[]; prestamos: Prestamo[] };

const DATOS: Datos = {
  libros: [
    { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
    { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
  ],
  socios: [{ id: 's1', nombre: 'Ohm' }, { id: 's2', nombre: 'Flux' }],
  prestamos: [
    { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
  ],
};

function crearApiSimulada(datos: Datos, hoy: string, demora = 300) {
  const db = structuredClone(datos);
  const responder = <T,>(valor: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(valor)), demora));
  const fallar = (mensaje: string, estado: number) =>
    new Promise<never>((_, rechazar) => setTimeout(() => rechazar(new ErrorApi(mensaje, estado)), demora));

  return {
    prestar(libroId: string, socioId: string): Promise<Prestamo> {
      const libro = db.libros.find((l) => l.id === libroId);
      const socio = db.socios.find((s) => s.id === socioId);
      if (!libro || !socio) return fallar('Falta el libro o el socio', 404);
      // acá: si motivoParaNoPrestar da un motivo, fallá con un 409

      const prestamo: Prestamo = {
        id: `p${db.prestamos.length + 1}`, libroId, socioId,
        desde: hoy, vence: sumarDias(hoy, DIAS_DE_PRESTAMO), devuelto: null,
      };
      db.prestamos.push(prestamo);
      return responder(prestamo);
    },
  };
}

// La prueba: Flux tiene un préstamo vencido; Ohm, ninguno
const api = crearApiSimulada(DATOS, '2026-12-07');
const intentar = (pedido: Promise<Prestamo>) =>
  pedido.then(
    (p) => `Prestado hasta el ${formatearFecha(p.vence)}`,
    (e: unknown) => (e instanceof ErrorApi ? `${e.message} (${e.estado})` : 'Algo falló'),
  );
const resultados = Promise.all([intentar(api.prestar('l1', 's2')), intentar(api.prestar('l2', 's1'))]);

function Resultados() {
  const [flux, ohm] = use(resultados);
  return (
    <ul>
      <li className="flux">{flux}</li>
      <li className="ohm">{ohm}</li>
    </ul>
  );
}

export default function Prueba() {
  return (
    <Suspense fallback={<p>Prestando…</p>}>
      <Resultados />
    </Suspense>
  );
}
```

#### Salida esperada
```
── Estado ──
.flux: Flux tiene un préstamo vencido: primero tiene que devolverlo (409)
.ohm: Prestado hasta el 21/12/2026
```

#### Solución
```tsx
import { Suspense, use } from 'react';
import { DIAS_DE_PRESTAMO, formatearFecha, motivoParaNoPrestar, sumarDias, type Libro, type Socio, type Prestamo } from './modelo';

class ErrorApi extends Error {
  estado: number;
  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

type Datos = { libros: Libro[]; socios: Socio[]; prestamos: Prestamo[] };

const DATOS: Datos = {
  libros: [
    { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
    { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
  ],
  socios: [{ id: 's1', nombre: 'Ohm' }, { id: 's2', nombre: 'Flux' }],
  prestamos: [
    { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
  ],
};

function crearApiSimulada(datos: Datos, hoy: string, demora = 300) {
  const db = structuredClone(datos);
  const responder = <T,>(valor: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(valor)), demora));
  const fallar = (mensaje: string, estado: number) =>
    new Promise<never>((_, rechazar) => setTimeout(() => rechazar(new ErrorApi(mensaje, estado)), demora));

  return {
    prestar(libroId: string, socioId: string): Promise<Prestamo> {
      const libro = db.libros.find((l) => l.id === libroId);
      const socio = db.socios.find((s) => s.id === socioId);
      if (!libro || !socio) return fallar('Falta el libro o el socio', 404);
      const motivo = motivoParaNoPrestar(libro, socio, db.prestamos, hoy);
      if (motivo) return fallar(motivo, 409);

      const prestamo: Prestamo = {
        id: `p${db.prestamos.length + 1}`, libroId, socioId,
        desde: hoy, vence: sumarDias(hoy, DIAS_DE_PRESTAMO), devuelto: null,
      };
      db.prestamos.push(prestamo);
      return responder(prestamo);
    },
  };
}

// La prueba: Flux tiene un préstamo vencido; Ohm, ninguno
const api = crearApiSimulada(DATOS, '2026-12-07');
const intentar = (pedido: Promise<Prestamo>) =>
  pedido.then(
    (p) => `Prestado hasta el ${formatearFecha(p.vence)}`,
    (e: unknown) => (e instanceof ErrorApi ? `${e.message} (${e.estado})` : 'Algo falló'),
  );
const resultados = Promise.all([intentar(api.prestar('l1', 's2')), intentar(api.prestar('l2', 's1'))]);

function Resultados() {
  const [flux, ohm] = use(resultados);
  return (
    <ul>
      <li className="flux">{flux}</li>
      <li className="ohm">{ohm}</li>
    </ul>
  );
}

export default function Prueba() {
  return (
    <Suspense fallback={<p>Prestando…</p>}>
      <Resultados />
    </Suspense>
  );
}
```

#### Al superarla
El mostrador le contesta a Flux con su motivo. Flux protesta, pero devuelve *Los hilos de Jexa*. Ohm se lleva *Cartas de neón* hasta el 21 de diciembre.

#### Imagen
- El mostrador de la Biblioteca con un sello rojo *409* sobre una ficha de préstamo.
- Flux (muchacho flaco, mono oscuro con ribetes de neón naranja, guantes) con los brazos cruzados; Ohm (robot bajito de latón, un ojo ámbar) con un libro bajo el brazo; un ogro de estática con un sello.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N07-P3 · Prestar desde el formulario

```meta
lugar: La Biblioteca del Gremio
personajes: Vex, Gheco, Flux
carta: El error, de vuelta al formulario | try { await api.prestar(…) } catch (e) { return { error } } · la acción devuelve lo que se muestra
recompensa: xp 15, monedas 3
```

#### Escena
La ficha de *Cartas de neón* tiene su formulario para prestar. Flux lo prueba… y la pantalla entera se cae: la API dijo que no, y nadie atajó el error.

#### Gheco sugiere
Con `useActionState` (R05-N04), lo que **devuelve** la acción es lo que se muestra. Si `api.prestar` falla, `await` tira el error, y si nadie lo ataja, se cae la pantalla. Atajalo con `try`/`catch` y **devolvé** el error como un resultado más. (En la pieza, `'error' in resultado` pregunta si el objeto tiene la propiedad `error`; `HTMLSelectElement` es el tipo de un `<select>`, y `<article>` es una etiqueta para un bloque que se entiende solo, como una ficha.)

```tsx
try {
  const prestamo = await api.prestar(libroId, socioId);
  alPrestar();
  return { ok: `Prestado hasta el ${formatearFecha(prestamo.vence)}` };
} catch (e) {
  return { error: e instanceof Error ? e.message : 'Algo falló' };
}
```

#### Desafío
Hacé que el error de la API se muestre en el formulario.

#### Pasos
1. Tocá **Ejecutar**: Flux pide prestado y la pantalla se cae.
2. Envolvé las tres líneas de la acción con el `try`/`catch` de arriba.
3. Tocá **Ejecutar**.

#### Archivos
modelo.ts
```tsx
export type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
export type Socio = { id: string; nombre: string };
export type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

export const DIAS_DE_PRESTAMO = 14;

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const aDia = (fecha: string) => Date.parse(`${fecha}T00:00:00Z`) / MS_POR_DIA;

export function sumarDias(fecha: string, dias: number): string {
  return new Date((aDia(fecha) + dias) * MS_POR_DIA).toISOString().slice(0, 10);
}

export const diasEntre = (desde: string, hasta: string) => Math.round(aDia(hasta) - aDia(desde));

export const formatearFecha = (fecha: string) => fecha.split('-').reverse().join('/');

export const estaActivo = (p: Prestamo) => p.devuelto === null;
export const estaVencido = (p: Prestamo, hoy: string) => estaActivo(p) && p.vence < hoy;
export const diasDeAtraso = (p: Prestamo, hoy: string) => (estaVencido(p, hoy) ? diasEntre(p.vence, hoy) : 0);

export function disponibles(libro: Libro, prestamos: readonly Prestamo[]): number {
  return libro.ejemplares - prestamos.filter((p) => p.libroId === libro.id && estaActivo(p)).length;
}

export const MAXIMO_POR_SOCIO = 3;

export function motivoParaNoPrestar(libro: Libro, socio: Socio, prestamos: readonly Prestamo[], hoy: string): string | null {
  const delSocio = prestamos.filter((p) => p.socioId === socio.id && estaActivo(p));
  if (delSocio.some((p) => p.libroId === libro.id)) return `${socio.nombre} ya tiene «${libro.titulo}»`;
  if (delSocio.some((p) => estaVencido(p, hoy))) return `${socio.nombre} tiene un préstamo vencido: primero tiene que devolverlo`;
  if (delSocio.length >= MAXIMO_POR_SOCIO) return `${socio.nombre} ya tiene ${MAXIMO_POR_SOCIO} libros prestados`;
  if (disponibles(libro, prestamos) <= 0) return `No quedan ejemplares de «${libro.titulo}»`;
  return null;
}
```
api.ts
```tsx
import { DIAS_DE_PRESTAMO, estaActivo, motivoParaNoPrestar, sumarDias, type Libro, type Socio, type Prestamo } from './modelo';

export interface Api {
  listarLibros(): Promise<Libro[]>;
  obtenerLibro(id: string): Promise<Libro>;
  listarSocios(): Promise<Socio[]>;
  listarPrestamos(): Promise<Prestamo[]>;
  prestar(libroId: string, socioId: string): Promise<Prestamo>;
  devolver(prestamoId: string): Promise<Prestamo>;
}

export class ErrorApi extends Error {
  estado: number;
  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

export type Datos = { libros: Libro[]; socios: Socio[]; prestamos: Prestamo[] };

export const HOY = '2026-12-07';

export const DATOS: Datos = {
  libros: [
    { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
    { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
    { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
  ],
  socios: [
    { id: 's1', nombre: 'Ohm' },
    { id: 's2', nombre: 'Flux' },
    { id: 's3', nombre: 'Lía' },
  ],
  prestamos: [
    { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
    { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  ],
};

export function crearApiSimulada(datos: Datos, hoy = HOY, demora = 300): Api {
  const db = structuredClone(datos);
  const responder = <T,>(valor: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(valor)), demora));
  const fallar = (mensaje: string, estado: number) =>
    new Promise<never>((_, rechazar) => setTimeout(() => rechazar(new ErrorApi(mensaje, estado)), demora));

  return {
    listarLibros: () => responder(db.libros),
    obtenerLibro: (id) => {
      const libro = db.libros.find((l) => l.id === id);
      return libro ? responder(libro) : fallar(`No existe el libro «${id}»`, 404);
    },
    listarSocios: () => responder(db.socios),
    listarPrestamos: () => responder(db.prestamos),
    prestar: (libroId, socioId) => {
      const libro = db.libros.find((l) => l.id === libroId);
      const socio = db.socios.find((s) => s.id === socioId);
      if (!libro || !socio) return fallar('Falta el libro o el socio', 404);
      const motivo = motivoParaNoPrestar(libro, socio, db.prestamos, hoy);
      if (motivo) return fallar(motivo, 409);
      const prestamo: Prestamo = {
        id: `p${db.prestamos.length + 1}`, libroId, socioId,
        desde: hoy, vence: sumarDias(hoy, DIAS_DE_PRESTAMO), devuelto: null,
      };
      db.prestamos.push(prestamo);
      return responder(prestamo);
    },
    devolver: (prestamoId) => {
      const prestamo = db.prestamos.find((p) => p.id === prestamoId);
      if (!prestamo) return fallar(`No existe el préstamo «${prestamoId}»`, 404);
      if (!estaActivo(prestamo)) return fallar('Ese préstamo ya se devolvió', 409);
      prestamo.devuelto = hoy;
      return responder(prestamo);
    },
  };
}
```
datos.tsx
```tsx
import { createContext, useContext, useEffect, useState } from 'react';
import type { Api } from './api';

export const ContextoApi = createContext<Api | null>(null);

export function useApi(): Api {
  const api = useContext(ContextoApi);
  if (!api) throw new Error('useApi tiene que estar adentro de <ContextoApi value={api}>');
  return api;
}

export type Consulta<T> =
  | { estado: 'cargando' }
  | { estado: 'error'; mensaje: string }
  | { estado: 'listo'; datos: T };

export function useConsulta<T>(clave: string, pedir: (api: Api) => Promise<T>): Consulta<T> {
  const api = useApi();
  const [consulta, setConsulta] = useState<Consulta<T>>({ estado: 'cargando' });

  useEffect(() => {
    let vigente = true;
    setConsulta({ estado: 'cargando' });
    pedir(api).then(
      (datos) => { if (vigente) setConsulta({ estado: 'listo', datos }); },
      (e: unknown) => { if (vigente) setConsulta({ estado: 'error', mensaje: e instanceof Error ? e.message : 'Algo falló' }); },
    );
    return () => { vigente = false; };
  }, [clave, api]);   // la clave decide cuándo volver a pedir

  return consulta;
}
```

#### Ruta
```
/libros/l2
```

#### Eventos
```
esperar 500
elegir #socio s2
enviar form
esperar 500
```

#### Estado
```
.error
.error @role
```

#### Código inicial
```tsx
import { useActionState, useRef, useEffect, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, useParams } from 'react-router';
import { crearApiSimulada, DATOS } from './api';
import { ContextoApi, useApi, useConsulta, type Consulta } from './datos';
import { disponibles, formatearFecha } from './modelo';

function Mostrar<T>({ consulta, children }: { consulta: Consulta<T>; children: (datos: T) => ReactNode }) {
  if (consulta.estado === 'cargando') return <p>Cargando…</p>;
  if (consulta.estado === 'error') return <p className="error" role="alert">{consulta.mensaje}</p>;
  return children(consulta.datos);
}

type Resultado = { error: string } | { ok: string } | null;

function Prestar({ libroId, alPrestar }: { libroId: string; alPrestar: () => void }) {
  const api = useApi();
  const socios = useConsulta('socios', (a) => a.listarSocios());
  const socioRef = useRef<HTMLSelectElement>(null);

  const [resultado, prestar, enviando] = useActionState(async (_antes: Resultado, form: FormData): Promise<Resultado> => {
    const socioId = String(form.get('socio') ?? '');
    if (!socioId) return { error: 'Elegí un socio' };
    const prestamo = await api.prestar(libroId, socioId);   // acá: si falla, devolvé { error: … }
    alPrestar();
    return { ok: `Prestado hasta el ${formatearFecha(prestamo.vence)}` };
  }, null);

  const error = resultado && 'error' in resultado ? resultado.error : null;


  return (
    <form action={prestar}>
      <label htmlFor="socio">Socio</label>
      <Mostrar consulta={socios}>
        {(lista) => (
          <select id="socio" name="socio" ref={socioRef}>
            <option value="">Elegí…</option>
            {lista.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
          </select>
        )}
      </Mostrar>
      {error && <p id="error-socio" className="error" role="alert">{error}</p>}
      {resultado && 'ok' in resultado && <p className="ok" role="status">{resultado.ok}</p>}
      <button disabled={enviando}>{enviando ? 'Prestando…' : 'Prestar'}</button>
    </form>
  );
}

function Ficha() {
  const { id = '' } = useParams();
  const consulta = useConsulta(`libro:${id}`, (a) => Promise.all([a.obtenerLibro(id), a.listarPrestamos()]));

  return (
    <article>
      <Mostrar consulta={consulta}>
        {([libro, prestamos]) => (
          <>
            <h2>{libro.titulo}</h2>
            <p className="disponibles">Disponibles: {disponibles(libro, prestamos)}</p>
          </>
        )}
      </Mostrar>
      <Prestar libroId={id} alPrestar={() => {}} />
    </article>
  );
}

const api = crearApiSimulada(DATOS);

export default function Biblioteca() {
  return (
    <ContextoApi value={api}>
      <BrowserRouter>
        <Routes>
          <Route path="/libros/:id" element={<Ficha />} />
        </Routes>
      </BrowserRouter>
    </ContextoApi>
  );
}
```

#### Salida esperada
```
── Estado ──
.error: Flux tiene un préstamo vencido: primero tiene que devolverlo
.error @role: alert
```

#### Solución
```tsx
import { useActionState, useRef, useEffect, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, useParams } from 'react-router';
import { crearApiSimulada, DATOS } from './api';
import { ContextoApi, useApi, useConsulta, type Consulta } from './datos';
import { disponibles, formatearFecha } from './modelo';

function Mostrar<T>({ consulta, children }: { consulta: Consulta<T>; children: (datos: T) => ReactNode }) {
  if (consulta.estado === 'cargando') return <p>Cargando…</p>;
  if (consulta.estado === 'error') return <p className="error" role="alert">{consulta.mensaje}</p>;
  return children(consulta.datos);
}

type Resultado = { error: string } | { ok: string } | null;

function Prestar({ libroId, alPrestar }: { libroId: string; alPrestar: () => void }) {
  const api = useApi();
  const socios = useConsulta('socios', (a) => a.listarSocios());
  const socioRef = useRef<HTMLSelectElement>(null);

  const [resultado, prestar, enviando] = useActionState(async (_antes: Resultado, form: FormData): Promise<Resultado> => {
    const socioId = String(form.get('socio') ?? '');
    if (!socioId) return { error: 'Elegí un socio' };
    try {
      const prestamo = await api.prestar(libroId, socioId);
      alPrestar();
      return { ok: `Prestado hasta el ${formatearFecha(prestamo.vence)}` };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Algo falló' };
    }
  }, null);

  const error = resultado && 'error' in resultado ? resultado.error : null;


  return (
    <form action={prestar}>
      <label htmlFor="socio">Socio</label>
      <Mostrar consulta={socios}>
        {(lista) => (
          <select id="socio" name="socio" ref={socioRef}>
            <option value="">Elegí…</option>
            {lista.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
          </select>
        )}
      </Mostrar>
      {error && <p id="error-socio" className="error" role="alert">{error}</p>}
      {resultado && 'ok' in resultado && <p className="ok" role="status">{resultado.ok}</p>}
      <button disabled={enviando}>{enviando ? 'Prestando…' : 'Prestar'}</button>
    </form>
  );
}

function Ficha() {
  const { id = '' } = useParams();
  const consulta = useConsulta(`libro:${id}`, (a) => Promise.all([a.obtenerLibro(id), a.listarPrestamos()]));

  return (
    <article>
      <Mostrar consulta={consulta}>
        {([libro, prestamos]) => (
          <>
            <h2>{libro.titulo}</h2>
            <p className="disponibles">Disponibles: {disponibles(libro, prestamos)}</p>
          </>
        )}
      </Mostrar>
      <Prestar libroId={id} alPrestar={() => {}} />
    </article>
  );
}

const api = crearApiSimulada(DATOS);

export default function Biblioteca() {
  return (
    <ContextoApi value={api}>
      <BrowserRouter>
        <Routes>
          <Route path="/libros/:id" element={<Ficha />} />
        </Routes>
      </BrowserRouter>
    </ContextoApi>
  );
}
```

#### Al superarla
El formulario le muestra el motivo a Flux, y la ficha sigue en pie. —Un «no» con motivo —dice Ohm— es mejor que una pared que se cae.

#### Imagen
- Un formulario de luz sobre la ficha de *Cartas de neón*, con un aviso rojo debajo del campo.
- Flux (muchacho flaco, mono oscuro con ribetes de neón naranja, guantes) leyendo el aviso.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N07-P4 · Un campo que se entiende

```meta
lugar: La Biblioteca del Gremio
personajes: Vex, Gheco, Amancio
carta: Campo accesible | aria-invalid: este campo tiene un problema · aria-describedby: el problema está en este texto · el lector los lee juntos
recompensa: xp 15, monedas 3
```

#### Escena
Amancio, que no ve, usa la biblioteca con su lector de pantalla y su perro guía de cristal. Envía el formulario sin elegir socio: el aviso aparece, pero el lector, cuando él vuelve al campo, solo dice *Socio*. No sabe que hay un problema ni cuál.

#### Gheco sugiere
Dos atributos unen el campo con su error (R05-N06):

- `aria-invalid={true}` dice que el campo **tiene un problema**.
- `aria-describedby="error-socio"` dice **dónde está la explicación**: el elemento con ese `id`.

Así, al llegar al campo, el lector dice: *Socio, no válido, Elegí un socio*. Solo van cuando hay error; con `undefined`, React no pone el atributo:

```tsx
aria-invalid={error ? true : undefined}
aria-describedby={error ? 'error-socio' : undefined}
```

#### Desafío
Uní el campo con su error.

#### Pasos
1. En el `<select id="socio" …>`, agregá los dos atributos de arriba.
2. Tocá **Ejecutar**: se envía sin socio.

#### Archivos
modelo.ts
```tsx
export type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
export type Socio = { id: string; nombre: string };
export type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

export const DIAS_DE_PRESTAMO = 14;

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const aDia = (fecha: string) => Date.parse(`${fecha}T00:00:00Z`) / MS_POR_DIA;

export function sumarDias(fecha: string, dias: number): string {
  return new Date((aDia(fecha) + dias) * MS_POR_DIA).toISOString().slice(0, 10);
}

export const diasEntre = (desde: string, hasta: string) => Math.round(aDia(hasta) - aDia(desde));

export const formatearFecha = (fecha: string) => fecha.split('-').reverse().join('/');

export const estaActivo = (p: Prestamo) => p.devuelto === null;
export const estaVencido = (p: Prestamo, hoy: string) => estaActivo(p) && p.vence < hoy;
export const diasDeAtraso = (p: Prestamo, hoy: string) => (estaVencido(p, hoy) ? diasEntre(p.vence, hoy) : 0);

export function disponibles(libro: Libro, prestamos: readonly Prestamo[]): number {
  return libro.ejemplares - prestamos.filter((p) => p.libroId === libro.id && estaActivo(p)).length;
}

export const MAXIMO_POR_SOCIO = 3;

export function motivoParaNoPrestar(libro: Libro, socio: Socio, prestamos: readonly Prestamo[], hoy: string): string | null {
  const delSocio = prestamos.filter((p) => p.socioId === socio.id && estaActivo(p));
  if (delSocio.some((p) => p.libroId === libro.id)) return `${socio.nombre} ya tiene «${libro.titulo}»`;
  if (delSocio.some((p) => estaVencido(p, hoy))) return `${socio.nombre} tiene un préstamo vencido: primero tiene que devolverlo`;
  if (delSocio.length >= MAXIMO_POR_SOCIO) return `${socio.nombre} ya tiene ${MAXIMO_POR_SOCIO} libros prestados`;
  if (disponibles(libro, prestamos) <= 0) return `No quedan ejemplares de «${libro.titulo}»`;
  return null;
}
```
api.ts
```tsx
import { DIAS_DE_PRESTAMO, estaActivo, motivoParaNoPrestar, sumarDias, type Libro, type Socio, type Prestamo } from './modelo';

export interface Api {
  listarLibros(): Promise<Libro[]>;
  obtenerLibro(id: string): Promise<Libro>;
  listarSocios(): Promise<Socio[]>;
  listarPrestamos(): Promise<Prestamo[]>;
  prestar(libroId: string, socioId: string): Promise<Prestamo>;
  devolver(prestamoId: string): Promise<Prestamo>;
}

export class ErrorApi extends Error {
  estado: number;
  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

export type Datos = { libros: Libro[]; socios: Socio[]; prestamos: Prestamo[] };

export const HOY = '2026-12-07';

export const DATOS: Datos = {
  libros: [
    { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
    { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
    { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
  ],
  socios: [
    { id: 's1', nombre: 'Ohm' },
    { id: 's2', nombre: 'Flux' },
    { id: 's3', nombre: 'Lía' },
  ],
  prestamos: [
    { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
    { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  ],
};

export function crearApiSimulada(datos: Datos, hoy = HOY, demora = 300): Api {
  const db = structuredClone(datos);
  const responder = <T,>(valor: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(valor)), demora));
  const fallar = (mensaje: string, estado: number) =>
    new Promise<never>((_, rechazar) => setTimeout(() => rechazar(new ErrorApi(mensaje, estado)), demora));

  return {
    listarLibros: () => responder(db.libros),
    obtenerLibro: (id) => {
      const libro = db.libros.find((l) => l.id === id);
      return libro ? responder(libro) : fallar(`No existe el libro «${id}»`, 404);
    },
    listarSocios: () => responder(db.socios),
    listarPrestamos: () => responder(db.prestamos),
    prestar: (libroId, socioId) => {
      const libro = db.libros.find((l) => l.id === libroId);
      const socio = db.socios.find((s) => s.id === socioId);
      if (!libro || !socio) return fallar('Falta el libro o el socio', 404);
      const motivo = motivoParaNoPrestar(libro, socio, db.prestamos, hoy);
      if (motivo) return fallar(motivo, 409);
      const prestamo: Prestamo = {
        id: `p${db.prestamos.length + 1}`, libroId, socioId,
        desde: hoy, vence: sumarDias(hoy, DIAS_DE_PRESTAMO), devuelto: null,
      };
      db.prestamos.push(prestamo);
      return responder(prestamo);
    },
    devolver: (prestamoId) => {
      const prestamo = db.prestamos.find((p) => p.id === prestamoId);
      if (!prestamo) return fallar(`No existe el préstamo «${prestamoId}»`, 404);
      if (!estaActivo(prestamo)) return fallar('Ese préstamo ya se devolvió', 409);
      prestamo.devuelto = hoy;
      return responder(prestamo);
    },
  };
}
```
datos.tsx
```tsx
import { createContext, useContext, useEffect, useState } from 'react';
import type { Api } from './api';

export const ContextoApi = createContext<Api | null>(null);

export function useApi(): Api {
  const api = useContext(ContextoApi);
  if (!api) throw new Error('useApi tiene que estar adentro de <ContextoApi value={api}>');
  return api;
}

export type Consulta<T> =
  | { estado: 'cargando' }
  | { estado: 'error'; mensaje: string }
  | { estado: 'listo'; datos: T };

export function useConsulta<T>(clave: string, pedir: (api: Api) => Promise<T>): Consulta<T> {
  const api = useApi();
  const [consulta, setConsulta] = useState<Consulta<T>>({ estado: 'cargando' });

  useEffect(() => {
    let vigente = true;
    setConsulta({ estado: 'cargando' });
    pedir(api).then(
      (datos) => { if (vigente) setConsulta({ estado: 'listo', datos }); },
      (e: unknown) => { if (vigente) setConsulta({ estado: 'error', mensaje: e instanceof Error ? e.message : 'Algo falló' }); },
    );
    return () => { vigente = false; };
  }, [clave, api]);   // la clave decide cuándo volver a pedir

  return consulta;
}
```

#### Ruta
```
/libros/l2
```

#### Eventos
```
esperar 500
enviar form
esperar 100
```

#### Estado
```
#socio @aria-invalid
#socio @aria-describedby
#error-socio
```

#### Código inicial
```tsx
import { useActionState, useRef, useEffect, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, useParams } from 'react-router';
import { crearApiSimulada, DATOS } from './api';
import { ContextoApi, useApi, useConsulta, type Consulta } from './datos';
import { disponibles, formatearFecha } from './modelo';

function Mostrar<T>({ consulta, children }: { consulta: Consulta<T>; children: (datos: T) => ReactNode }) {
  if (consulta.estado === 'cargando') return <p>Cargando…</p>;
  if (consulta.estado === 'error') return <p className="error" role="alert">{consulta.mensaje}</p>;
  return children(consulta.datos);
}

type Resultado = { error: string } | { ok: string } | null;

function Prestar({ libroId, alPrestar }: { libroId: string; alPrestar: () => void }) {
  const api = useApi();
  const socios = useConsulta('socios', (a) => a.listarSocios());
  const socioRef = useRef<HTMLSelectElement>(null);

  const [resultado, prestar, enviando] = useActionState(async (_antes: Resultado, form: FormData): Promise<Resultado> => {
    const socioId = String(form.get('socio') ?? '');
    if (!socioId) return { error: 'Elegí un socio' };
    try {
      const prestamo = await api.prestar(libroId, socioId);
      alPrestar();
      return { ok: `Prestado hasta el ${formatearFecha(prestamo.vence)}` };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Algo falló' };
    }
  }, null);

  const error = resultado && 'error' in resultado ? resultado.error : null;


  return (
    <form action={prestar}>
      <label htmlFor="socio">Socio</label>
      <Mostrar consulta={socios}>
        {(lista) => (
          <select id="socio" name="socio" ref={socioRef}>
            <option value="">Elegí…</option>
            {lista.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
          </select>
        )}
      </Mostrar>
      {error && <p id="error-socio" className="error" role="alert">{error}</p>}
      {resultado && 'ok' in resultado && <p className="ok" role="status">{resultado.ok}</p>}
      <button disabled={enviando}>{enviando ? 'Prestando…' : 'Prestar'}</button>
    </form>
  );
}

function Ficha() {
  const { id = '' } = useParams();
  const consulta = useConsulta(`libro:${id}`, (a) => Promise.all([a.obtenerLibro(id), a.listarPrestamos()]));

  return (
    <article>
      <Mostrar consulta={consulta}>
        {([libro, prestamos]) => (
          <>
            <h2>{libro.titulo}</h2>
            <p className="disponibles">Disponibles: {disponibles(libro, prestamos)}</p>
          </>
        )}
      </Mostrar>
      <Prestar libroId={id} alPrestar={() => {}} />
    </article>
  );
}

const api = crearApiSimulada(DATOS);

export default function Biblioteca() {
  return (
    <ContextoApi value={api}>
      <BrowserRouter>
        <Routes>
          <Route path="/libros/:id" element={<Ficha />} />
        </Routes>
      </BrowserRouter>
    </ContextoApi>
  );
}
```

#### Salida esperada
```
── Estado ──
#socio @aria-invalid: true
#socio @aria-describedby: error-socio
#error-socio: Elegí un socio
```

#### Solución
```tsx
import { useActionState, useRef, useEffect, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, useParams } from 'react-router';
import { crearApiSimulada, DATOS } from './api';
import { ContextoApi, useApi, useConsulta, type Consulta } from './datos';
import { disponibles, formatearFecha } from './modelo';

function Mostrar<T>({ consulta, children }: { consulta: Consulta<T>; children: (datos: T) => ReactNode }) {
  if (consulta.estado === 'cargando') return <p>Cargando…</p>;
  if (consulta.estado === 'error') return <p className="error" role="alert">{consulta.mensaje}</p>;
  return children(consulta.datos);
}

type Resultado = { error: string } | { ok: string } | null;

function Prestar({ libroId, alPrestar }: { libroId: string; alPrestar: () => void }) {
  const api = useApi();
  const socios = useConsulta('socios', (a) => a.listarSocios());
  const socioRef = useRef<HTMLSelectElement>(null);

  const [resultado, prestar, enviando] = useActionState(async (_antes: Resultado, form: FormData): Promise<Resultado> => {
    const socioId = String(form.get('socio') ?? '');
    if (!socioId) return { error: 'Elegí un socio' };
    try {
      const prestamo = await api.prestar(libroId, socioId);
      alPrestar();
      return { ok: `Prestado hasta el ${formatearFecha(prestamo.vence)}` };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Algo falló' };
    }
  }, null);

  const error = resultado && 'error' in resultado ? resultado.error : null;


  return (
    <form action={prestar}>
      <label htmlFor="socio">Socio</label>
      <Mostrar consulta={socios}>
        {(lista) => (
          <select id="socio" name="socio" ref={socioRef}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'error-socio' : undefined}>
            <option value="">Elegí…</option>
            {lista.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
          </select>
        )}
      </Mostrar>
      {error && <p id="error-socio" className="error" role="alert">{error}</p>}
      {resultado && 'ok' in resultado && <p className="ok" role="status">{resultado.ok}</p>}
      <button disabled={enviando}>{enviando ? 'Prestando…' : 'Prestar'}</button>
    </form>
  );
}

function Ficha() {
  const { id = '' } = useParams();
  const consulta = useConsulta(`libro:${id}`, (a) => Promise.all([a.obtenerLibro(id), a.listarPrestamos()]));

  return (
    <article>
      <Mostrar consulta={consulta}>
        {([libro, prestamos]) => (
          <>
            <h2>{libro.titulo}</h2>
            <p className="disponibles">Disponibles: {disponibles(libro, prestamos)}</p>
          </>
        )}
      </Mostrar>
      <Prestar libroId={id} alPrestar={() => {}} />
    </article>
  );
}

const api = crearApiSimulada(DATOS);

export default function Biblioteca() {
  return (
    <ContextoApi value={api}>
      <BrowserRouter>
        <Routes>
          <Route path="/libros/:id" element={<Ficha />} />
        </Routes>
      </BrowserRouter>
    </ContextoApi>
  );
}
```

#### Al superarla
Amancio vuelve al campo y el lector le dice todo junto: *Socio, no válido, Elegí un socio*. Sonríe. —Ahora sí me habla el mostrador.

#### Imagen
- Amancio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) con la mano en el mostrador; a su lado, su perro guía de cristal con un arnés de luz.
- Un campo de formulario de luz con un hilo que lo une a su aviso.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N07-P5 · El foco, al problema

```meta
lugar: La Biblioteca del Gremio
personajes: Vex, Gheco, Amancio
carta: Mover el foco | useEffect cuando cambia el resultado · ref.current?.focus() · quien usa el teclado o un lector llega directo al problema
recompensa: xp 15, monedas 4
```

#### Escena
El aviso ya se entiende, pero Amancio tiene que buscar el campo que falló: después de enviar, su lector se queda en el botón.

#### Gheco sugiere
Cuando llega un error, **llevá el foco** al campo con el problema. El campo ya tiene su referencia (`socioRef`, R04). Un efecto que corre cada vez que cambia el `resultado`:

```tsx
useEffect(() => {
  if (error) socioRef.current?.focus();
}, [resultado]);
```

`?.` (R01) no hace nada si la referencia todavía está vacía.

#### Desafío
Mové el foco al campo cuando hay un error.

#### Pasos
1. Donde dice `// acá`, agregá el efecto de arriba.
2. Tocá **Ejecutar**: se envía sin socio.

#### Archivos
modelo.ts
```tsx
export type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
export type Socio = { id: string; nombre: string };
export type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

export const DIAS_DE_PRESTAMO = 14;

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const aDia = (fecha: string) => Date.parse(`${fecha}T00:00:00Z`) / MS_POR_DIA;

export function sumarDias(fecha: string, dias: number): string {
  return new Date((aDia(fecha) + dias) * MS_POR_DIA).toISOString().slice(0, 10);
}

export const diasEntre = (desde: string, hasta: string) => Math.round(aDia(hasta) - aDia(desde));

export const formatearFecha = (fecha: string) => fecha.split('-').reverse().join('/');

export const estaActivo = (p: Prestamo) => p.devuelto === null;
export const estaVencido = (p: Prestamo, hoy: string) => estaActivo(p) && p.vence < hoy;
export const diasDeAtraso = (p: Prestamo, hoy: string) => (estaVencido(p, hoy) ? diasEntre(p.vence, hoy) : 0);

export function disponibles(libro: Libro, prestamos: readonly Prestamo[]): number {
  return libro.ejemplares - prestamos.filter((p) => p.libroId === libro.id && estaActivo(p)).length;
}

export const MAXIMO_POR_SOCIO = 3;

export function motivoParaNoPrestar(libro: Libro, socio: Socio, prestamos: readonly Prestamo[], hoy: string): string | null {
  const delSocio = prestamos.filter((p) => p.socioId === socio.id && estaActivo(p));
  if (delSocio.some((p) => p.libroId === libro.id)) return `${socio.nombre} ya tiene «${libro.titulo}»`;
  if (delSocio.some((p) => estaVencido(p, hoy))) return `${socio.nombre} tiene un préstamo vencido: primero tiene que devolverlo`;
  if (delSocio.length >= MAXIMO_POR_SOCIO) return `${socio.nombre} ya tiene ${MAXIMO_POR_SOCIO} libros prestados`;
  if (disponibles(libro, prestamos) <= 0) return `No quedan ejemplares de «${libro.titulo}»`;
  return null;
}
```
api.ts
```tsx
import { DIAS_DE_PRESTAMO, estaActivo, motivoParaNoPrestar, sumarDias, type Libro, type Socio, type Prestamo } from './modelo';

export interface Api {
  listarLibros(): Promise<Libro[]>;
  obtenerLibro(id: string): Promise<Libro>;
  listarSocios(): Promise<Socio[]>;
  listarPrestamos(): Promise<Prestamo[]>;
  prestar(libroId: string, socioId: string): Promise<Prestamo>;
  devolver(prestamoId: string): Promise<Prestamo>;
}

export class ErrorApi extends Error {
  estado: number;
  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

export type Datos = { libros: Libro[]; socios: Socio[]; prestamos: Prestamo[] };

export const HOY = '2026-12-07';

export const DATOS: Datos = {
  libros: [
    { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
    { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
    { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
  ],
  socios: [
    { id: 's1', nombre: 'Ohm' },
    { id: 's2', nombre: 'Flux' },
    { id: 's3', nombre: 'Lía' },
  ],
  prestamos: [
    { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
    { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  ],
};

export function crearApiSimulada(datos: Datos, hoy = HOY, demora = 300): Api {
  const db = structuredClone(datos);
  const responder = <T,>(valor: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(valor)), demora));
  const fallar = (mensaje: string, estado: number) =>
    new Promise<never>((_, rechazar) => setTimeout(() => rechazar(new ErrorApi(mensaje, estado)), demora));

  return {
    listarLibros: () => responder(db.libros),
    obtenerLibro: (id) => {
      const libro = db.libros.find((l) => l.id === id);
      return libro ? responder(libro) : fallar(`No existe el libro «${id}»`, 404);
    },
    listarSocios: () => responder(db.socios),
    listarPrestamos: () => responder(db.prestamos),
    prestar: (libroId, socioId) => {
      const libro = db.libros.find((l) => l.id === libroId);
      const socio = db.socios.find((s) => s.id === socioId);
      if (!libro || !socio) return fallar('Falta el libro o el socio', 404);
      const motivo = motivoParaNoPrestar(libro, socio, db.prestamos, hoy);
      if (motivo) return fallar(motivo, 409);
      const prestamo: Prestamo = {
        id: `p${db.prestamos.length + 1}`, libroId, socioId,
        desde: hoy, vence: sumarDias(hoy, DIAS_DE_PRESTAMO), devuelto: null,
      };
      db.prestamos.push(prestamo);
      return responder(prestamo);
    },
    devolver: (prestamoId) => {
      const prestamo = db.prestamos.find((p) => p.id === prestamoId);
      if (!prestamo) return fallar(`No existe el préstamo «${prestamoId}»`, 404);
      if (!estaActivo(prestamo)) return fallar('Ese préstamo ya se devolvió', 409);
      prestamo.devuelto = hoy;
      return responder(prestamo);
    },
  };
}
```
datos.tsx
```tsx
import { createContext, useContext, useEffect, useState } from 'react';
import type { Api } from './api';

export const ContextoApi = createContext<Api | null>(null);

export function useApi(): Api {
  const api = useContext(ContextoApi);
  if (!api) throw new Error('useApi tiene que estar adentro de <ContextoApi value={api}>');
  return api;
}

export type Consulta<T> =
  | { estado: 'cargando' }
  | { estado: 'error'; mensaje: string }
  | { estado: 'listo'; datos: T };

export function useConsulta<T>(clave: string, pedir: (api: Api) => Promise<T>): Consulta<T> {
  const api = useApi();
  const [consulta, setConsulta] = useState<Consulta<T>>({ estado: 'cargando' });

  useEffect(() => {
    let vigente = true;
    setConsulta({ estado: 'cargando' });
    pedir(api).then(
      (datos) => { if (vigente) setConsulta({ estado: 'listo', datos }); },
      (e: unknown) => { if (vigente) setConsulta({ estado: 'error', mensaje: e instanceof Error ? e.message : 'Algo falló' }); },
    );
    return () => { vigente = false; };
  }, [clave, api]);   // la clave decide cuándo volver a pedir

  return consulta;
}
```

#### Ruta
```
/libros/l2
```

#### Eventos
```
esperar 500
enviar form
esperar 100
```

#### Estado
```
foco
```

#### Código inicial
```tsx
import { useActionState, useRef, useEffect, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, useParams } from 'react-router';
import { crearApiSimulada, DATOS } from './api';
import { ContextoApi, useApi, useConsulta, type Consulta } from './datos';
import { disponibles, formatearFecha } from './modelo';

function Mostrar<T>({ consulta, children }: { consulta: Consulta<T>; children: (datos: T) => ReactNode }) {
  if (consulta.estado === 'cargando') return <p>Cargando…</p>;
  if (consulta.estado === 'error') return <p className="error" role="alert">{consulta.mensaje}</p>;
  return children(consulta.datos);
}

type Resultado = { error: string } | { ok: string } | null;

function Prestar({ libroId, alPrestar }: { libroId: string; alPrestar: () => void }) {
  const api = useApi();
  const socios = useConsulta('socios', (a) => a.listarSocios());
  const socioRef = useRef<HTMLSelectElement>(null);

  const [resultado, prestar, enviando] = useActionState(async (_antes: Resultado, form: FormData): Promise<Resultado> => {
    const socioId = String(form.get('socio') ?? '');
    if (!socioId) return { error: 'Elegí un socio' };
    try {
      const prestamo = await api.prestar(libroId, socioId);
      alPrestar();
      return { ok: `Prestado hasta el ${formatearFecha(prestamo.vence)}` };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Algo falló' };
    }
  }, null);

  const error = resultado && 'error' in resultado ? resultado.error : null;

  // acá: cuando llega un error, llevá el foco al campo

  return (
    <form action={prestar}>
      <label htmlFor="socio">Socio</label>
      <Mostrar consulta={socios}>
        {(lista) => (
          <select id="socio" name="socio" ref={socioRef}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'error-socio' : undefined}>
            <option value="">Elegí…</option>
            {lista.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
          </select>
        )}
      </Mostrar>
      {error && <p id="error-socio" className="error" role="alert">{error}</p>}
      {resultado && 'ok' in resultado && <p className="ok" role="status">{resultado.ok}</p>}
      <button disabled={enviando}>{enviando ? 'Prestando…' : 'Prestar'}</button>
    </form>
  );
}

function Ficha() {
  const { id = '' } = useParams();
  const consulta = useConsulta(`libro:${id}`, (a) => Promise.all([a.obtenerLibro(id), a.listarPrestamos()]));

  return (
    <article>
      <Mostrar consulta={consulta}>
        {([libro, prestamos]) => (
          <>
            <h2>{libro.titulo}</h2>
            <p className="disponibles">Disponibles: {disponibles(libro, prestamos)}</p>
          </>
        )}
      </Mostrar>
      <Prestar libroId={id} alPrestar={() => {}} />
    </article>
  );
}

const api = crearApiSimulada(DATOS);

export default function Biblioteca() {
  return (
    <ContextoApi value={api}>
      <BrowserRouter>
        <Routes>
          <Route path="/libros/:id" element={<Ficha />} />
        </Routes>
      </BrowserRouter>
    </ContextoApi>
  );
}
```

#### Salida esperada
```
── Estado ──
foco: select#socio
```

#### Solución
```tsx
import { useActionState, useRef, useEffect, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, useParams } from 'react-router';
import { crearApiSimulada, DATOS } from './api';
import { ContextoApi, useApi, useConsulta, type Consulta } from './datos';
import { disponibles, formatearFecha } from './modelo';

function Mostrar<T>({ consulta, children }: { consulta: Consulta<T>; children: (datos: T) => ReactNode }) {
  if (consulta.estado === 'cargando') return <p>Cargando…</p>;
  if (consulta.estado === 'error') return <p className="error" role="alert">{consulta.mensaje}</p>;
  return children(consulta.datos);
}

type Resultado = { error: string } | { ok: string } | null;

function Prestar({ libroId, alPrestar }: { libroId: string; alPrestar: () => void }) {
  const api = useApi();
  const socios = useConsulta('socios', (a) => a.listarSocios());
  const socioRef = useRef<HTMLSelectElement>(null);

  const [resultado, prestar, enviando] = useActionState(async (_antes: Resultado, form: FormData): Promise<Resultado> => {
    const socioId = String(form.get('socio') ?? '');
    if (!socioId) return { error: 'Elegí un socio' };
    try {
      const prestamo = await api.prestar(libroId, socioId);
      alPrestar();
      return { ok: `Prestado hasta el ${formatearFecha(prestamo.vence)}` };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Algo falló' };
    }
  }, null);

  const error = resultado && 'error' in resultado ? resultado.error : null;

  useEffect(() => {
    if (error) socioRef.current?.focus();
  }, [resultado]);

  return (
    <form action={prestar}>
      <label htmlFor="socio">Socio</label>
      <Mostrar consulta={socios}>
        {(lista) => (
          <select id="socio" name="socio" ref={socioRef}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'error-socio' : undefined}>
            <option value="">Elegí…</option>
            {lista.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
          </select>
        )}
      </Mostrar>
      {error && <p id="error-socio" className="error" role="alert">{error}</p>}
      {resultado && 'ok' in resultado && <p className="ok" role="status">{resultado.ok}</p>}
      <button disabled={enviando}>{enviando ? 'Prestando…' : 'Prestar'}</button>
    </form>
  );
}

function Ficha() {
  const { id = '' } = useParams();
  const consulta = useConsulta(`libro:${id}`, (a) => Promise.all([a.obtenerLibro(id), a.listarPrestamos()]));

  return (
    <article>
      <Mostrar consulta={consulta}>
        {([libro, prestamos]) => (
          <>
            <h2>{libro.titulo}</h2>
            <p className="disponibles">Disponibles: {disponibles(libro, prestamos)}</p>
          </>
        )}
      </Mostrar>
      <Prestar libroId={id} alPrestar={() => {}} />
    </article>
  );
}

const api = crearApiSimulada(DATOS);

export default function Biblioteca() {
  return (
    <ContextoApi value={api}>
      <BrowserRouter>
        <Routes>
          <Route path="/libros/:id" element={<Ficha />} />
        </Routes>
      </BrowserRouter>
    </ContextoApi>
  );
}
```

#### Al superarla
Amancio envía y su lector salta al campo: *Socio, no válido, Elegí un socio*. Elige a Ohm sin buscar nada. El perro de cristal mueve la cola.

#### Imagen
- Amancio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) elige en el formulario; el campo brilla con un aro de foco cian.
- Su perro guía de cristal mueve la cola.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N07-P6 · Que la ficha se entere

```meta
lugar: La Biblioteca del Gremio
personajes: Vex, Gheco, Ohm, Jexa
carta: Volver a pedir | una versión en la clave · alPrestar suma uno · la clave cambia y useConsulta pide otra vez
recompensa: xp 20, oro 15
```

#### Escena
Ohm se lleva *Cartas de neón*. El formulario dice *Prestado*… pero la ficha sigue diciendo *Disponibles: 1*. Nadie le avisó que tenía que volver a pedir.

#### Gheco sugiere
`useConsulta` vuelve a pedir cuando **cambia la clave** (R06-N06). La ficha ya tiene un número, `version`, que sube cuando se presta (`alPrestar`). Sumalo a la clave:

```tsx
useConsulta(`libro:${id}:${version}`, …)
```

Cada préstamo cambia la clave, y la ficha pide el libro y los préstamos de nuevo.

#### Desafío
Hacé que la ficha se actualice después de prestar.

#### Pasos
1. En la clave de `useConsulta`, sumá `:${version}`.
2. Tocá **Ejecutar**: Ohm se lleva el libro.

#### Archivos
modelo.ts
```tsx
export type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
export type Socio = { id: string; nombre: string };
export type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

export const DIAS_DE_PRESTAMO = 14;

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const aDia = (fecha: string) => Date.parse(`${fecha}T00:00:00Z`) / MS_POR_DIA;

export function sumarDias(fecha: string, dias: number): string {
  return new Date((aDia(fecha) + dias) * MS_POR_DIA).toISOString().slice(0, 10);
}

export const diasEntre = (desde: string, hasta: string) => Math.round(aDia(hasta) - aDia(desde));

export const formatearFecha = (fecha: string) => fecha.split('-').reverse().join('/');

export const estaActivo = (p: Prestamo) => p.devuelto === null;
export const estaVencido = (p: Prestamo, hoy: string) => estaActivo(p) && p.vence < hoy;
export const diasDeAtraso = (p: Prestamo, hoy: string) => (estaVencido(p, hoy) ? diasEntre(p.vence, hoy) : 0);

export function disponibles(libro: Libro, prestamos: readonly Prestamo[]): number {
  return libro.ejemplares - prestamos.filter((p) => p.libroId === libro.id && estaActivo(p)).length;
}

export const MAXIMO_POR_SOCIO = 3;

export function motivoParaNoPrestar(libro: Libro, socio: Socio, prestamos: readonly Prestamo[], hoy: string): string | null {
  const delSocio = prestamos.filter((p) => p.socioId === socio.id && estaActivo(p));
  if (delSocio.some((p) => p.libroId === libro.id)) return `${socio.nombre} ya tiene «${libro.titulo}»`;
  if (delSocio.some((p) => estaVencido(p, hoy))) return `${socio.nombre} tiene un préstamo vencido: primero tiene que devolverlo`;
  if (delSocio.length >= MAXIMO_POR_SOCIO) return `${socio.nombre} ya tiene ${MAXIMO_POR_SOCIO} libros prestados`;
  if (disponibles(libro, prestamos) <= 0) return `No quedan ejemplares de «${libro.titulo}»`;
  return null;
}
```
api.ts
```tsx
import { DIAS_DE_PRESTAMO, estaActivo, motivoParaNoPrestar, sumarDias, type Libro, type Socio, type Prestamo } from './modelo';

export interface Api {
  listarLibros(): Promise<Libro[]>;
  obtenerLibro(id: string): Promise<Libro>;
  listarSocios(): Promise<Socio[]>;
  listarPrestamos(): Promise<Prestamo[]>;
  prestar(libroId: string, socioId: string): Promise<Prestamo>;
  devolver(prestamoId: string): Promise<Prestamo>;
}

export class ErrorApi extends Error {
  estado: number;
  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

export type Datos = { libros: Libro[]; socios: Socio[]; prestamos: Prestamo[] };

export const HOY = '2026-12-07';

export const DATOS: Datos = {
  libros: [
    { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
    { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
    { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
  ],
  socios: [
    { id: 's1', nombre: 'Ohm' },
    { id: 's2', nombre: 'Flux' },
    { id: 's3', nombre: 'Lía' },
  ],
  prestamos: [
    { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
    { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  ],
};

export function crearApiSimulada(datos: Datos, hoy = HOY, demora = 300): Api {
  const db = structuredClone(datos);
  const responder = <T,>(valor: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(valor)), demora));
  const fallar = (mensaje: string, estado: number) =>
    new Promise<never>((_, rechazar) => setTimeout(() => rechazar(new ErrorApi(mensaje, estado)), demora));

  return {
    listarLibros: () => responder(db.libros),
    obtenerLibro: (id) => {
      const libro = db.libros.find((l) => l.id === id);
      return libro ? responder(libro) : fallar(`No existe el libro «${id}»`, 404);
    },
    listarSocios: () => responder(db.socios),
    listarPrestamos: () => responder(db.prestamos),
    prestar: (libroId, socioId) => {
      const libro = db.libros.find((l) => l.id === libroId);
      const socio = db.socios.find((s) => s.id === socioId);
      if (!libro || !socio) return fallar('Falta el libro o el socio', 404);
      const motivo = motivoParaNoPrestar(libro, socio, db.prestamos, hoy);
      if (motivo) return fallar(motivo, 409);
      const prestamo: Prestamo = {
        id: `p${db.prestamos.length + 1}`, libroId, socioId,
        desde: hoy, vence: sumarDias(hoy, DIAS_DE_PRESTAMO), devuelto: null,
      };
      db.prestamos.push(prestamo);
      return responder(prestamo);
    },
    devolver: (prestamoId) => {
      const prestamo = db.prestamos.find((p) => p.id === prestamoId);
      if (!prestamo) return fallar(`No existe el préstamo «${prestamoId}»`, 404);
      if (!estaActivo(prestamo)) return fallar('Ese préstamo ya se devolvió', 409);
      prestamo.devuelto = hoy;
      return responder(prestamo);
    },
  };
}
```
datos.tsx
```tsx
import { createContext, useContext, useEffect, useState } from 'react';
import type { Api } from './api';

export const ContextoApi = createContext<Api | null>(null);

export function useApi(): Api {
  const api = useContext(ContextoApi);
  if (!api) throw new Error('useApi tiene que estar adentro de <ContextoApi value={api}>');
  return api;
}

export type Consulta<T> =
  | { estado: 'cargando' }
  | { estado: 'error'; mensaje: string }
  | { estado: 'listo'; datos: T };

export function useConsulta<T>(clave: string, pedir: (api: Api) => Promise<T>): Consulta<T> {
  const api = useApi();
  const [consulta, setConsulta] = useState<Consulta<T>>({ estado: 'cargando' });

  useEffect(() => {
    let vigente = true;
    setConsulta({ estado: 'cargando' });
    pedir(api).then(
      (datos) => { if (vigente) setConsulta({ estado: 'listo', datos }); },
      (e: unknown) => { if (vigente) setConsulta({ estado: 'error', mensaje: e instanceof Error ? e.message : 'Algo falló' }); },
    );
    return () => { vigente = false; };
  }, [clave, api]);   // la clave decide cuándo volver a pedir

  return consulta;
}
```

#### Ruta
```
/libros/l2
```

#### Eventos
```
esperar 500
elegir #socio s1
enviar form
esperar 1000
```

#### Estado
```
.ok
.disponibles
```

#### Código inicial
```tsx
import { useActionState, useRef, useEffect, useState, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, useParams } from 'react-router';
import { crearApiSimulada, DATOS } from './api';
import { ContextoApi, useApi, useConsulta, type Consulta } from './datos';
import { disponibles, formatearFecha } from './modelo';

function Mostrar<T>({ consulta, children }: { consulta: Consulta<T>; children: (datos: T) => ReactNode }) {
  if (consulta.estado === 'cargando') return <p>Cargando…</p>;
  if (consulta.estado === 'error') return <p className="error" role="alert">{consulta.mensaje}</p>;
  return children(consulta.datos);
}

type Resultado = { error: string } | { ok: string } | null;

function Prestar({ libroId, alPrestar }: { libroId: string; alPrestar: () => void }) {
  const api = useApi();
  const socios = useConsulta('socios', (a) => a.listarSocios());
  const socioRef = useRef<HTMLSelectElement>(null);

  const [resultado, prestar, enviando] = useActionState(async (_antes: Resultado, form: FormData): Promise<Resultado> => {
    const socioId = String(form.get('socio') ?? '');
    if (!socioId) return { error: 'Elegí un socio' };
    try {
      const prestamo = await api.prestar(libroId, socioId);
      alPrestar();
      return { ok: `Prestado hasta el ${formatearFecha(prestamo.vence)}` };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Algo falló' };
    }
  }, null);

  const error = resultado && 'error' in resultado ? resultado.error : null;

  useEffect(() => {
    if (error) socioRef.current?.focus();
  }, [resultado]);

  return (
    <form action={prestar}>
      <label htmlFor="socio">Socio</label>
      <Mostrar consulta={socios}>
        {(lista) => (
          <select id="socio" name="socio" ref={socioRef}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'error-socio' : undefined}>
            <option value="">Elegí…</option>
            {lista.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
          </select>
        )}
      </Mostrar>
      {error && <p id="error-socio" className="error" role="alert">{error}</p>}
      {resultado && 'ok' in resultado && <p className="ok" role="status">{resultado.ok}</p>}
      <button disabled={enviando}>{enviando ? 'Prestando…' : 'Prestar'}</button>
    </form>
  );
}

function Ficha() {
  const { id = '' } = useParams();
  const [version, setVersion] = useState(0);
  const consulta = useConsulta(`libro:${id}`, (a) => Promise.all([a.obtenerLibro(id), a.listarPrestamos()]));   // acá: sumá la versión a la clave

  return (
    <article>
      <Mostrar consulta={consulta}>
        {([libro, prestamos]) => (
          <>
            <h2>{libro.titulo}</h2>
            <p className="disponibles">Disponibles: {disponibles(libro, prestamos)}</p>
          </>
        )}
      </Mostrar>
      <Prestar libroId={id} alPrestar={() => setVersion((v) => v + 1)} />
    </article>
  );
}

const api = crearApiSimulada(DATOS);

export default function Biblioteca() {
  return (
    <ContextoApi value={api}>
      <BrowserRouter>
        <Routes>
          <Route path="/libros/:id" element={<Ficha />} />
        </Routes>
      </BrowserRouter>
    </ContextoApi>
  );
}
```

#### Salida esperada
```
── Estado ──
.ok: Prestado hasta el 21/12/2026
.disponibles: Disponibles: 0
```

#### Solución
```tsx
import { useActionState, useRef, useEffect, useState, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, useParams } from 'react-router';
import { crearApiSimulada, DATOS } from './api';
import { ContextoApi, useApi, useConsulta, type Consulta } from './datos';
import { disponibles, formatearFecha } from './modelo';

function Mostrar<T>({ consulta, children }: { consulta: Consulta<T>; children: (datos: T) => ReactNode }) {
  if (consulta.estado === 'cargando') return <p>Cargando…</p>;
  if (consulta.estado === 'error') return <p className="error" role="alert">{consulta.mensaje}</p>;
  return children(consulta.datos);
}

type Resultado = { error: string } | { ok: string } | null;

function Prestar({ libroId, alPrestar }: { libroId: string; alPrestar: () => void }) {
  const api = useApi();
  const socios = useConsulta('socios', (a) => a.listarSocios());
  const socioRef = useRef<HTMLSelectElement>(null);

  const [resultado, prestar, enviando] = useActionState(async (_antes: Resultado, form: FormData): Promise<Resultado> => {
    const socioId = String(form.get('socio') ?? '');
    if (!socioId) return { error: 'Elegí un socio' };
    try {
      const prestamo = await api.prestar(libroId, socioId);
      alPrestar();
      return { ok: `Prestado hasta el ${formatearFecha(prestamo.vence)}` };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Algo falló' };
    }
  }, null);

  const error = resultado && 'error' in resultado ? resultado.error : null;

  useEffect(() => {
    if (error) socioRef.current?.focus();
  }, [resultado]);

  return (
    <form action={prestar}>
      <label htmlFor="socio">Socio</label>
      <Mostrar consulta={socios}>
        {(lista) => (
          <select id="socio" name="socio" ref={socioRef}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'error-socio' : undefined}>
            <option value="">Elegí…</option>
            {lista.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
          </select>
        )}
      </Mostrar>
      {error && <p id="error-socio" className="error" role="alert">{error}</p>}
      {resultado && 'ok' in resultado && <p className="ok" role="status">{resultado.ok}</p>}
      <button disabled={enviando}>{enviando ? 'Prestando…' : 'Prestar'}</button>
    </form>
  );
}

function Ficha() {
  const { id = '' } = useParams();
  const [version, setVersion] = useState(0);
  const consulta = useConsulta(`libro:${id}:${version}`, (a) => Promise.all([a.obtenerLibro(id), a.listarPrestamos()]));

  return (
    <article>
      <Mostrar consulta={consulta}>
        {([libro, prestamos]) => (
          <>
            <h2>{libro.titulo}</h2>
            <p className="disponibles">Disponibles: {disponibles(libro, prestamos)}</p>
          </>
        )}
      </Mostrar>
      <Prestar libroId={id} alPrestar={() => setVersion((v) => v + 1)} />
    </article>
  );
}

const api = crearApiSimulada(DATOS);

export default function Biblioteca() {
  return (
    <ContextoApi value={api}>
      <BrowserRouter>
        <Routes>
          <Route path="/libros/:id" element={<Ficha />} />
        </Routes>
      </BrowserRouter>
    </ContextoApi>
  );
}
```

#### Al superarla
La ficha baja a *Disponibles: 0* sola. Jexa enrolla el tentáculo, satisfecha. —El mostrador está listo para la red —dice—. Mañana la conectamos al Puerto, y vemos qué dice de esos *Planos de piezas*.

#### Imagen
- La ficha de *Cartas de neón* con un contador que baja de 1 a 0; un libro de luz que se va volando hacia Ohm.
- Ohm (robot bajito de latón, un ojo ámbar) con el libro; Jexa (medusa gigante de luz violeta con borde cian) mira por la ventana hacia el Puerto.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

## R06-N08 · El Dragón de Neón

```meta
tipo: jefe
padre: R06-N07
precio: 10
criatura: dragon
insignia: Escama de Neón
insignia_descripcion: Venciste al Dragón de Neón: tu biblioteca habla con la red de verdad, revisa cada respuesta y la pantalla no se entera de dónde vienen los datos.
usa: react.datos, react.context, react.hooks-propios, react.router, web.http
```

### Crónica

En la cima de la Torre del Vidriero está la antena de la **red** del Gremio. Y enroscado en la antena, un **dragón**: el **Dragón de Neón**, armado con todos los carteles rotos de la ciudad. Letras sueltas, tubos que chisporrotean, flechas que no señalan nada.

—Por eso la red no anda desde que se fue el Vidriero —dice Ohm, escondido detrás de Vex—. El Dragón se come las respuestas y las devuelve cambiadas.

Jexa sube por la escalera de la torre como una ola de luz. —El mostrador está listo —dice—. Conéctenlo a la red, y que el Dragón no los engañe.

### Objetivos

- Escribir la **misma API** (el contrato `Api`) contra la red, con `fetch`.
- Revisar cada respuesta (`res.ok`), usar el método correcto y cambiar de API sin tocar la pantalla.
- Juntar libro, préstamos y socios para contar quién tiene cada libro.

### Antes de empezar

- La Biblioteca del Gremio (R06-N05 a R06-N07) y pedir datos (R05-N01).

### Explicación

#### Cómo encarar un jefe
1. **Leé la consigna entera** y mirá qué tiene que mostrar la pantalla al final.
2. **Ejecutá el código como está**, y mirá los pedidos del tablero.
3. **Buscá el truco del Dragón** (la tabla de abajo).
4. **Arreglalo**, y ejecutá.

#### La red del Gremio
| Pedido | Hace | Si algo falla |
|---|---|---|
| `GET /puerto/biblioteca/libros` | los libros | — |
| `GET /puerto/biblioteca/libros/l2` | un libro | 404 si no existe |
| `GET /puerto/biblioteca/socios` | los socios | — |
| `GET /puerto/biblioteca/prestamos` | los préstamos | — |
| `POST /puerto/biblioteca/prestamos` con `{ libroId, socioId }` | presta | 400 si falta algo, 404 si no existe, 409 si choca con una regla |
| `POST /puerto/biblioteca/prestamos/p1/devolver` | devuelve | 404, o 409 si ya se devolvió |

Los errores llegan como `{ "error": "…" }`, con el mismo texto que las reglas del modelo.

#### La API de la red
```ts
const BASE = '/puerto/biblioteca';

// La misma API, contra la red del Gremio
function crearApiHttp(base = BASE): Api {
  async function pedir<T>(ruta: string, init?: RequestInit): Promise<T> {
    const res = await fetch(base + ruta, init);
    const datos = await res.json();
    if (!res.ok) throw new ErrorApi(datos.error, res.status);
    return datos as T;
  }
  const enviar = <T,>(ruta: string, cuerpo: unknown = {}) =>
    pedir<T>(ruta, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });

  return {
    listarLibros: () => pedir<Libro[]>('/libros'),
    obtenerLibro: (id) => pedir<Libro>(`/libros/${encodeURIComponent(id)}`),
    listarSocios: () => pedir<Socio[]>('/socios'),
    listarPrestamos: () => pedir<Prestamo[]>('/prestamos'),
    prestar: (libroId, socioId) => enviar<Prestamo>('/prestamos', { libroId, socioId }),
    devolver: (prestamoId) => enviar<Prestamo>(`/prestamos/${encodeURIComponent(prestamoId)}/devolver`),
  };
}
```
- `pedir` hace el `fetch`, lee el JSON y, si la red contestó un error, **tira un `ErrorApi`**: el mismo que la simulada.
- `enviar` manda un cuerpo en JSON, con su método y el encabezado `Content-Type`.
- `encodeURIComponent` protege la dirección si un `id` trae caracteres raros.
- Cumple el **mismo contrato**: la pantalla no se entera de cuál usa.

#### Los trucos del Dragón
| El Dragón… | La defensa |
|---|---|
| devuelve el error como si fuera un libro | `if (!res.ok) throw new ErrorApi(datos.error, res.status)` |
| cambia el método del pedido | leer el error (405) y usar `POST` para crear |
| deja la pantalla con la biblioteca de mentira | cambiar el `value` del proveedor |
| tapa quién tiene cada libro | juntar libro, préstamos y socios, con las reglas del modelo |

### Micro-misión R06-N08-P1 · El libro que no existe, en la red

```meta
lugar: La cima de la Torre del Vidriero
personajes: Vex, Gheco, Ohm, el Dragón de Neón
criatura: orc
carta: Truco 1 | la red contesta 404 con { error } · sin res.ok, el error se toma como un libro · ErrorApi con el código de la red
recompensa: xp 15, monedas 3
```

#### Escena
El primer truco del Dragón: Ohm pide el libro `l9`. La red contesta que no existe… y la ficha muestra *undefined, de undefined*, como si el error fuera un libro.

#### Gheco sugiere
`fetch` no falla cuando la red contesta un error (R05-N01): la respuesta llega igual, con `res.ok` en `false` y el código en `res.status`. Revisalo en `pedir`, y tirá el mismo error que la API simulada:

```ts
if (!res.ok) throw new ErrorApi(datos.error, res.status);
```

Así, para la pantalla, la red y la simulada fallan igual.

En `pedir` hay dos palabras nuevas: `RequestInit` es el tipo de las opciones de `fetch` (`method`, `headers`, `body`), y `encodeURIComponent(id)` prepara un texto para que viaje en una dirección (cambia los espacios y las tildes por códigos).

#### Desafío
Hacé que `pedir` tire un `ErrorApi` cuando la red contesta un error.

#### Pasos
1. Tocá **Ejecutar**: la ficha dice *undefined*. Mirá los pedidos: `→ 404`.
2. En `pedir`, donde dice `// acá`, agregá la línea de arriba.
3. Tocá **Ejecutar**.

#### Archivos
modelo.ts
```tsx
export type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
export type Socio = { id: string; nombre: string };
export type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

export const DIAS_DE_PRESTAMO = 14;

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const aDia = (fecha: string) => Date.parse(`${fecha}T00:00:00Z`) / MS_POR_DIA;

export function sumarDias(fecha: string, dias: number): string {
  return new Date((aDia(fecha) + dias) * MS_POR_DIA).toISOString().slice(0, 10);
}

export const diasEntre = (desde: string, hasta: string) => Math.round(aDia(hasta) - aDia(desde));

export const formatearFecha = (fecha: string) => fecha.split('-').reverse().join('/');

export const estaActivo = (p: Prestamo) => p.devuelto === null;
export const estaVencido = (p: Prestamo, hoy: string) => estaActivo(p) && p.vence < hoy;
export const diasDeAtraso = (p: Prestamo, hoy: string) => (estaVencido(p, hoy) ? diasEntre(p.vence, hoy) : 0);

export function disponibles(libro: Libro, prestamos: readonly Prestamo[]): number {
  return libro.ejemplares - prestamos.filter((p) => p.libroId === libro.id && estaActivo(p)).length;
}

export const MAXIMO_POR_SOCIO = 3;

export function motivoParaNoPrestar(libro: Libro, socio: Socio, prestamos: readonly Prestamo[], hoy: string): string | null {
  const delSocio = prestamos.filter((p) => p.socioId === socio.id && estaActivo(p));
  if (delSocio.some((p) => p.libroId === libro.id)) return `${socio.nombre} ya tiene «${libro.titulo}»`;
  if (delSocio.some((p) => estaVencido(p, hoy))) return `${socio.nombre} tiene un préstamo vencido: primero tiene que devolverlo`;
  if (delSocio.length >= MAXIMO_POR_SOCIO) return `${socio.nombre} ya tiene ${MAXIMO_POR_SOCIO} libros prestados`;
  if (disponibles(libro, prestamos) <= 0) return `No quedan ejemplares de «${libro.titulo}»`;
  return null;
}
```
api.ts
```tsx
import { DIAS_DE_PRESTAMO, estaActivo, motivoParaNoPrestar, sumarDias, type Libro, type Socio, type Prestamo } from './modelo';

export interface Api {
  listarLibros(): Promise<Libro[]>;
  obtenerLibro(id: string): Promise<Libro>;
  listarSocios(): Promise<Socio[]>;
  listarPrestamos(): Promise<Prestamo[]>;
  prestar(libroId: string, socioId: string): Promise<Prestamo>;
  devolver(prestamoId: string): Promise<Prestamo>;
}

export class ErrorApi extends Error {
  estado: number;
  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

export type Datos = { libros: Libro[]; socios: Socio[]; prestamos: Prestamo[] };

export const HOY = '2026-12-07';

export const DATOS: Datos = {
  libros: [
    { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
    { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
    { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
  ],
  socios: [
    { id: 's1', nombre: 'Ohm' },
    { id: 's2', nombre: 'Flux' },
    { id: 's3', nombre: 'Lía' },
  ],
  prestamos: [
    { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
    { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  ],
};

export function crearApiSimulada(datos: Datos, hoy = HOY, demora = 300): Api {
  const db = structuredClone(datos);
  const responder = <T,>(valor: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(valor)), demora));
  const fallar = (mensaje: string, estado: number) =>
    new Promise<never>((_, rechazar) => setTimeout(() => rechazar(new ErrorApi(mensaje, estado)), demora));

  return {
    listarLibros: () => responder(db.libros),
    obtenerLibro: (id) => {
      const libro = db.libros.find((l) => l.id === id);
      return libro ? responder(libro) : fallar(`No existe el libro «${id}»`, 404);
    },
    listarSocios: () => responder(db.socios),
    listarPrestamos: () => responder(db.prestamos),
    prestar: (libroId, socioId) => {
      const libro = db.libros.find((l) => l.id === libroId);
      const socio = db.socios.find((s) => s.id === socioId);
      if (!libro || !socio) return fallar('Falta el libro o el socio', 404);
      const motivo = motivoParaNoPrestar(libro, socio, db.prestamos, hoy);
      if (motivo) return fallar(motivo, 409);
      const prestamo: Prestamo = {
        id: `p${db.prestamos.length + 1}`, libroId, socioId,
        desde: hoy, vence: sumarDias(hoy, DIAS_DE_PRESTAMO), devuelto: null,
      };
      db.prestamos.push(prestamo);
      return responder(prestamo);
    },
    devolver: (prestamoId) => {
      const prestamo = db.prestamos.find((p) => p.id === prestamoId);
      if (!prestamo) return fallar(`No existe el préstamo «${prestamoId}»`, 404);
      if (!estaActivo(prestamo)) return fallar('Ese préstamo ya se devolvió', 409);
      prestamo.devuelto = hoy;
      return responder(prestamo);
    },
  };
}
```
datos.tsx
```tsx
import { createContext, useContext, useEffect, useState } from 'react';
import type { Api } from './api';

export const ContextoApi = createContext<Api | null>(null);

export function useApi(): Api {
  const api = useContext(ContextoApi);
  if (!api) throw new Error('useApi tiene que estar adentro de <ContextoApi value={api}>');
  return api;
}

export type Consulta<T> =
  | { estado: 'cargando' }
  | { estado: 'error'; mensaje: string }
  | { estado: 'listo'; datos: T };

export function useConsulta<T>(clave: string, pedir: (api: Api) => Promise<T>): Consulta<T> {
  const api = useApi();
  const [consulta, setConsulta] = useState<Consulta<T>>({ estado: 'cargando' });

  useEffect(() => {
    let vigente = true;
    setConsulta({ estado: 'cargando' });
    pedir(api).then(
      (datos) => { if (vigente) setConsulta({ estado: 'listo', datos }); },
      (e: unknown) => { if (vigente) setConsulta({ estado: 'error', mensaje: e instanceof Error ? e.message : 'Algo falló' }); },
    );
    return () => { vigente = false; };
  }, [clave, api]);   // la clave decide cuándo volver a pedir

  return consulta;
}
```

#### Ruta
```
/libros/l9
```

#### Estado
```
.error
pedidos
```

#### Código inicial
```tsx
import type { ReactNode } from 'react';
import { BrowserRouter, Routes, Route, useParams } from 'react-router';
import { ErrorApi, type Api } from './api';
import { ContextoApi, useConsulta, type Consulta } from './datos';
import type { Libro, Socio, Prestamo } from './modelo';

const BASE = '/puerto/biblioteca';

// La misma API, contra la red del Gremio
function crearApiHttp(base = BASE): Api {
  async function pedir<T>(ruta: string, init?: RequestInit): Promise<T> {
    const res = await fetch(base + ruta, init);
    const datos = await res.json();
    // acá: si la red contestó con un error, tiralo
    return datos as T;
  }
  const enviar = <T,>(ruta: string, cuerpo: unknown = {}) =>
    pedir<T>(ruta, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });

  return {
    listarLibros: () => pedir<Libro[]>('/libros'),
    obtenerLibro: (id) => pedir<Libro>(`/libros/${encodeURIComponent(id)}`),
    listarSocios: () => pedir<Socio[]>('/socios'),
    listarPrestamos: () => pedir<Prestamo[]>('/prestamos'),
    prestar: (libroId, socioId) => enviar<Prestamo>('/prestamos', { libroId, socioId }),
    devolver: (prestamoId) => enviar<Prestamo>(`/prestamos/${encodeURIComponent(prestamoId)}/devolver`),
  };
}

function Mostrar<T>({ consulta, children }: { consulta: Consulta<T>; children: (datos: T) => ReactNode }) {
  if (consulta.estado === 'cargando') return <p>Cargando…</p>;
  if (consulta.estado === 'error') return <p className="error" role="alert">{consulta.mensaje}</p>;
  return children(consulta.datos);
}

function Ficha() {
  const { id = '' } = useParams();
  const consulta = useConsulta(`libro:${id}`, (api) => api.obtenerLibro(id));
  return (
    <Mostrar consulta={consulta}>
      {(libro) => <h2 className="titulo">{libro.titulo}, de {libro.autor}</h2>}
    </Mostrar>
  );
}

const api = crearApiHttp();

export default function Biblioteca() {
  return (
    <ContextoApi value={api}>
      <BrowserRouter>
        <Routes>
          <Route path="/libros/:id" element={<Ficha />} />
        </Routes>
      </BrowserRouter>
    </ContextoApi>
  );
}
```

#### Salida esperada
```
── Estado ──
.error: No existe el libro «l9»
pedidos: GET /puerto/biblioteca/libros/l9 → 404
```

#### Solución
```tsx
import type { ReactNode } from 'react';
import { BrowserRouter, Routes, Route, useParams } from 'react-router';
import { ErrorApi, type Api } from './api';
import { ContextoApi, useConsulta, type Consulta } from './datos';
import type { Libro, Socio, Prestamo } from './modelo';

const BASE = '/puerto/biblioteca';

// La misma API, contra la red del Gremio
function crearApiHttp(base = BASE): Api {
  async function pedir<T>(ruta: string, init?: RequestInit): Promise<T> {
    const res = await fetch(base + ruta, init);
    const datos = await res.json();
    if (!res.ok) throw new ErrorApi(datos.error, res.status);
    return datos as T;
  }
  const enviar = <T,>(ruta: string, cuerpo: unknown = {}) =>
    pedir<T>(ruta, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });

  return {
    listarLibros: () => pedir<Libro[]>('/libros'),
    obtenerLibro: (id) => pedir<Libro>(`/libros/${encodeURIComponent(id)}`),
    listarSocios: () => pedir<Socio[]>('/socios'),
    listarPrestamos: () => pedir<Prestamo[]>('/prestamos'),
    prestar: (libroId, socioId) => enviar<Prestamo>('/prestamos', { libroId, socioId }),
    devolver: (prestamoId) => enviar<Prestamo>(`/prestamos/${encodeURIComponent(prestamoId)}/devolver`),
  };
}

function Mostrar<T>({ consulta, children }: { consulta: Consulta<T>; children: (datos: T) => ReactNode }) {
  if (consulta.estado === 'cargando') return <p>Cargando…</p>;
  if (consulta.estado === 'error') return <p className="error" role="alert">{consulta.mensaje}</p>;
  return children(consulta.datos);
}

function Ficha() {
  const { id = '' } = useParams();
  const consulta = useConsulta(`libro:${id}`, (api) => api.obtenerLibro(id));
  return (
    <Mostrar consulta={consulta}>
      {(libro) => <h2 className="titulo">{libro.titulo}, de {libro.autor}</h2>}
    </Mostrar>
  );
}

const api = crearApiHttp();

export default function Biblioteca() {
  return (
    <ContextoApi value={api}>
      <BrowserRouter>
        <Routes>
          <Route path="/libros/:id" element={<Ficha />} />
        </Routes>
      </BrowserRouter>
    </ContextoApi>
  );
}
```

#### Al superarla
La ficha dice claro que el libro no existe. Un cartel roto se le cae al Dragón de la cola y se apaga en el piso.

#### Imagen
- La cima de la Torre del Vidriero de noche, con la antena de la red; enroscado en ella, el Dragón de Neón (un dragón enorme armado con carteles de neón rotos de toda la ciudad, letras sueltas y tubos que chisporrotean).
- Una ficha de luz con un aviso de *404*; un cartel roto que cae de la cola del Dragón; un orco de estática.
- Ohm (robot bajito de latón, un ojo ámbar), Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N08-P2 · El préstamo que no sale

```meta
lugar: La cima de la Torre del Vidriero
personajes: Vex, Gheco, Ohm, Flux, el Dragón de Neón
carta: Truco 2 | el Dragón cambió el método: PUT en vez de POST · la red contesta 405 · leé el error: dice qué método atiende
recompensa: xp 15, monedas 3
```

#### Escena
El segundo truco: Ohm intenta llevarse *Cartas de neón* y la red contesta un error raro. Flux, que debe un libro, recibe el mismo error en vez de su motivo.

#### Gheco sugiere
Ahora que `pedir` muestra los errores de la red, **leelos**: dicen qué pasó. Cada pedido tiene un **método**: `GET` para leer, `POST` para crear algo nuevo (como un préstamo), `PUT` y `PATCH` para cambiar algo que ya existe y `DELETE` para borrar (los ves en el Puerto de PHP, con las APIs REST). Si se usa uno que la dirección no atiende, la red contesta **405**.

En `enviar`, poné el método que corresponde para crear un préstamo.

#### Desafío
Hacé que `enviar` use el método correcto.

#### Pasos
1. Tocá **Ejecutar** y leé el error de los dos.
2. En `enviar`, cambiá el método.
3. Tocá **Ejecutar**: Ohm se lleva el libro y Flux recibe su motivo (409).

#### Archivos
modelo.ts
```tsx
export type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
export type Socio = { id: string; nombre: string };
export type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

export const DIAS_DE_PRESTAMO = 14;

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const aDia = (fecha: string) => Date.parse(`${fecha}T00:00:00Z`) / MS_POR_DIA;

export function sumarDias(fecha: string, dias: number): string {
  return new Date((aDia(fecha) + dias) * MS_POR_DIA).toISOString().slice(0, 10);
}

export const diasEntre = (desde: string, hasta: string) => Math.round(aDia(hasta) - aDia(desde));

export const formatearFecha = (fecha: string) => fecha.split('-').reverse().join('/');

export const estaActivo = (p: Prestamo) => p.devuelto === null;
export const estaVencido = (p: Prestamo, hoy: string) => estaActivo(p) && p.vence < hoy;
export const diasDeAtraso = (p: Prestamo, hoy: string) => (estaVencido(p, hoy) ? diasEntre(p.vence, hoy) : 0);

export function disponibles(libro: Libro, prestamos: readonly Prestamo[]): number {
  return libro.ejemplares - prestamos.filter((p) => p.libroId === libro.id && estaActivo(p)).length;
}

export const MAXIMO_POR_SOCIO = 3;

export function motivoParaNoPrestar(libro: Libro, socio: Socio, prestamos: readonly Prestamo[], hoy: string): string | null {
  const delSocio = prestamos.filter((p) => p.socioId === socio.id && estaActivo(p));
  if (delSocio.some((p) => p.libroId === libro.id)) return `${socio.nombre} ya tiene «${libro.titulo}»`;
  if (delSocio.some((p) => estaVencido(p, hoy))) return `${socio.nombre} tiene un préstamo vencido: primero tiene que devolverlo`;
  if (delSocio.length >= MAXIMO_POR_SOCIO) return `${socio.nombre} ya tiene ${MAXIMO_POR_SOCIO} libros prestados`;
  if (disponibles(libro, prestamos) <= 0) return `No quedan ejemplares de «${libro.titulo}»`;
  return null;
}
```
api.ts
```tsx
import { DIAS_DE_PRESTAMO, estaActivo, motivoParaNoPrestar, sumarDias, type Libro, type Socio, type Prestamo } from './modelo';

export interface Api {
  listarLibros(): Promise<Libro[]>;
  obtenerLibro(id: string): Promise<Libro>;
  listarSocios(): Promise<Socio[]>;
  listarPrestamos(): Promise<Prestamo[]>;
  prestar(libroId: string, socioId: string): Promise<Prestamo>;
  devolver(prestamoId: string): Promise<Prestamo>;
}

export class ErrorApi extends Error {
  estado: number;
  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

export type Datos = { libros: Libro[]; socios: Socio[]; prestamos: Prestamo[] };

export const HOY = '2026-12-07';

export const DATOS: Datos = {
  libros: [
    { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
    { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
    { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
  ],
  socios: [
    { id: 's1', nombre: 'Ohm' },
    { id: 's2', nombre: 'Flux' },
    { id: 's3', nombre: 'Lía' },
  ],
  prestamos: [
    { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
    { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  ],
};

export function crearApiSimulada(datos: Datos, hoy = HOY, demora = 300): Api {
  const db = structuredClone(datos);
  const responder = <T,>(valor: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(valor)), demora));
  const fallar = (mensaje: string, estado: number) =>
    new Promise<never>((_, rechazar) => setTimeout(() => rechazar(new ErrorApi(mensaje, estado)), demora));

  return {
    listarLibros: () => responder(db.libros),
    obtenerLibro: (id) => {
      const libro = db.libros.find((l) => l.id === id);
      return libro ? responder(libro) : fallar(`No existe el libro «${id}»`, 404);
    },
    listarSocios: () => responder(db.socios),
    listarPrestamos: () => responder(db.prestamos),
    prestar: (libroId, socioId) => {
      const libro = db.libros.find((l) => l.id === libroId);
      const socio = db.socios.find((s) => s.id === socioId);
      if (!libro || !socio) return fallar('Falta el libro o el socio', 404);
      const motivo = motivoParaNoPrestar(libro, socio, db.prestamos, hoy);
      if (motivo) return fallar(motivo, 409);
      const prestamo: Prestamo = {
        id: `p${db.prestamos.length + 1}`, libroId, socioId,
        desde: hoy, vence: sumarDias(hoy, DIAS_DE_PRESTAMO), devuelto: null,
      };
      db.prestamos.push(prestamo);
      return responder(prestamo);
    },
    devolver: (prestamoId) => {
      const prestamo = db.prestamos.find((p) => p.id === prestamoId);
      if (!prestamo) return fallar(`No existe el préstamo «${prestamoId}»`, 404);
      if (!estaActivo(prestamo)) return fallar('Ese préstamo ya se devolvió', 409);
      prestamo.devuelto = hoy;
      return responder(prestamo);
    },
  };
}
```
datos.tsx
```tsx
import { createContext, useContext, useEffect, useState } from 'react';
import type { Api } from './api';

export const ContextoApi = createContext<Api | null>(null);

export function useApi(): Api {
  const api = useContext(ContextoApi);
  if (!api) throw new Error('useApi tiene que estar adentro de <ContextoApi value={api}>');
  return api;
}

export type Consulta<T> =
  | { estado: 'cargando' }
  | { estado: 'error'; mensaje: string }
  | { estado: 'listo'; datos: T };

export function useConsulta<T>(clave: string, pedir: (api: Api) => Promise<T>): Consulta<T> {
  const api = useApi();
  const [consulta, setConsulta] = useState<Consulta<T>>({ estado: 'cargando' });

  useEffect(() => {
    let vigente = true;
    setConsulta({ estado: 'cargando' });
    pedir(api).then(
      (datos) => { if (vigente) setConsulta({ estado: 'listo', datos }); },
      (e: unknown) => { if (vigente) setConsulta({ estado: 'error', mensaje: e instanceof Error ? e.message : 'Algo falló' }); },
    );
    return () => { vigente = false; };
  }, [clave, api]);   // la clave decide cuándo volver a pedir

  return consulta;
}
```

#### Estado
```
.ohm
.flux
pedidos
```

#### Código inicial
```tsx
import { Suspense, use } from 'react';
import { ErrorApi, type Api } from './api';
import { formatearFecha, type Libro, type Socio, type Prestamo } from './modelo';

const BASE = '/puerto/biblioteca';

// La misma API, contra la red del Gremio
function crearApiHttp(base = BASE): Api {
  async function pedir<T>(ruta: string, init?: RequestInit): Promise<T> {
    const res = await fetch(base + ruta, init);
    const datos = await res.json();
    if (!res.ok) throw new ErrorApi(datos.error, res.status);
    return datos as T;
  }
  const enviar = <T,>(ruta: string, cuerpo: unknown = {}) =>
    pedir<T>(ruta, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });

  return {
    listarLibros: () => pedir<Libro[]>('/libros'),
    obtenerLibro: (id) => pedir<Libro>(`/libros/${encodeURIComponent(id)}`),
    listarSocios: () => pedir<Socio[]>('/socios'),
    listarPrestamos: () => pedir<Prestamo[]>('/prestamos'),
    prestar: (libroId, socioId) => enviar<Prestamo>('/prestamos', { libroId, socioId }),
    devolver: (prestamoId) => enviar<Prestamo>(`/prestamos/${encodeURIComponent(prestamoId)}/devolver`),
  };
}

// La prueba, contra la red: Ohm pide «Cartas de neón»; Flux, que debe un libro, el «Manual del Vidriero»
const api = crearApiHttp();
const intentar = (pedido: Promise<Prestamo>) =>
  pedido.then(
    (p) => `Prestado hasta el ${formatearFecha(p.vence)}`,
    (e: unknown) => (e instanceof ErrorApi ? `${e.message} (${e.estado})` : 'Algo falló'),
  );
const resultados = Promise.all([intentar(api.prestar('l2', 's1')), intentar(api.prestar('l1', 's2'))]);

function Resultados() {
  const [ohm, flux] = use(resultados);
  return (
    <ul>
      <li className="ohm">{ohm}</li>
      <li className="flux">{flux}</li>
    </ul>
  );
}

export default function Prueba() {
  return (
    <Suspense fallback={<p>Prestando…</p>}>
      <Resultados />
    </Suspense>
  );
}
```

#### Salida esperada
```
── Estado ──
.ohm: Prestado hasta el 21/12/2026
.flux: Flux tiene un préstamo vencido: primero tiene que devolverlo (409)
pedidos: POST /puerto/biblioteca/prestamos → 201
pedidos: POST /puerto/biblioteca/prestamos → 409
```

#### Solución
```tsx
import { Suspense, use } from 'react';
import { ErrorApi, type Api } from './api';
import { formatearFecha, type Libro, type Socio, type Prestamo } from './modelo';

const BASE = '/puerto/biblioteca';

// La misma API, contra la red del Gremio
function crearApiHttp(base = BASE): Api {
  async function pedir<T>(ruta: string, init?: RequestInit): Promise<T> {
    const res = await fetch(base + ruta, init);
    const datos = await res.json();
    if (!res.ok) throw new ErrorApi(datos.error, res.status);
    return datos as T;
  }
  const enviar = <T,>(ruta: string, cuerpo: unknown = {}) =>
    pedir<T>(ruta, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });

  return {
    listarLibros: () => pedir<Libro[]>('/libros'),
    obtenerLibro: (id) => pedir<Libro>(`/libros/${encodeURIComponent(id)}`),
    listarSocios: () => pedir<Socio[]>('/socios'),
    listarPrestamos: () => pedir<Prestamo[]>('/prestamos'),
    prestar: (libroId, socioId) => enviar<Prestamo>('/prestamos', { libroId, socioId }),
    devolver: (prestamoId) => enviar<Prestamo>(`/prestamos/${encodeURIComponent(prestamoId)}/devolver`),
  };
}

// La prueba, contra la red: Ohm pide «Cartas de neón»; Flux, que debe un libro, el «Manual del Vidriero»
const api = crearApiHttp();
const intentar = (pedido: Promise<Prestamo>) =>
  pedido.then(
    (p) => `Prestado hasta el ${formatearFecha(p.vence)}`,
    (e: unknown) => (e instanceof ErrorApi ? `${e.message} (${e.estado})` : 'Algo falló'),
  );
const resultados = Promise.all([intentar(api.prestar('l2', 's1')), intentar(api.prestar('l1', 's2'))]);

function Resultados() {
  const [ohm, flux] = use(resultados);
  return (
    <ul>
      <li className="ohm">{ohm}</li>
      <li className="flux">{flux}</li>
    </ul>
  );
}

export default function Prueba() {
  return (
    <Suspense fallback={<p>Prestando…</p>}>
      <Resultados />
    </Suspense>
  );
}
```

#### Al superarla
La red presta a Ohm y le dice que no a Flux, con su motivo: la misma regla del modelo, ahora del otro lado. Otro cartel se apaga en el lomo del Dragón.

#### Imagen
- el Dragón de Neón (un dragón enorme armado con carteles de neón rotos de toda la ciudad, letras sueltas y tubos que chisporrotean), con una letra *PUT* tachada en el lomo que se apaga.
- Ohm (robot bajito de latón, un ojo ámbar) con un libro; Flux (muchacho flaco, mono oscuro con ribetes de neón naranja, guantes) leyendo un aviso *409*.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N08-P3 · Una sola línea

```meta
lugar: La cima de la Torre del Vidriero
personajes: Vex, Gheco, Jexa, el Dragón de Neón
carta: Truco 3 | la pantalla sigue con la biblioteca de mentira · cambiar de API es cambiar el value del proveedor · nada más se entera
recompensa: xp 15, monedas 4
```

#### Escena
El tercer truco: el Dragón dejó el mostrador conectado a la biblioteca **de mentira**. En la red hay un cuarto libro, y el mostrador no lo ve.

#### Gheco sugiere
La API de la red ya está en `apiHttp.ts` y cumple el mismo contrato (`Api`). Como la pantalla solo conoce el contrato (con `useApi`), cambiar de API es cambiar **una línea**: la que crea `api`, que va en el `value` del proveedor:

```tsx
const api = crearApiHttp();
```

Ni `Libros`, ni `Ficha`, ni `useConsulta` cambian.

#### Desafío
Conectá el mostrador a la red.

#### Pasos
1. Tocá **Ejecutar**: tres libros.
2. Cambiá `crearApiSimulada(DATOS)` por `crearApiHttp()`.
3. Tocá **Ejecutar**: cuatro libros, pedidos a la red.

#### Archivos
modelo.ts
```tsx
export type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
export type Socio = { id: string; nombre: string };
export type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

export const DIAS_DE_PRESTAMO = 14;

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const aDia = (fecha: string) => Date.parse(`${fecha}T00:00:00Z`) / MS_POR_DIA;

export function sumarDias(fecha: string, dias: number): string {
  return new Date((aDia(fecha) + dias) * MS_POR_DIA).toISOString().slice(0, 10);
}

export const diasEntre = (desde: string, hasta: string) => Math.round(aDia(hasta) - aDia(desde));

export const formatearFecha = (fecha: string) => fecha.split('-').reverse().join('/');

export const estaActivo = (p: Prestamo) => p.devuelto === null;
export const estaVencido = (p: Prestamo, hoy: string) => estaActivo(p) && p.vence < hoy;
export const diasDeAtraso = (p: Prestamo, hoy: string) => (estaVencido(p, hoy) ? diasEntre(p.vence, hoy) : 0);

export function disponibles(libro: Libro, prestamos: readonly Prestamo[]): number {
  return libro.ejemplares - prestamos.filter((p) => p.libroId === libro.id && estaActivo(p)).length;
}

export const MAXIMO_POR_SOCIO = 3;

export function motivoParaNoPrestar(libro: Libro, socio: Socio, prestamos: readonly Prestamo[], hoy: string): string | null {
  const delSocio = prestamos.filter((p) => p.socioId === socio.id && estaActivo(p));
  if (delSocio.some((p) => p.libroId === libro.id)) return `${socio.nombre} ya tiene «${libro.titulo}»`;
  if (delSocio.some((p) => estaVencido(p, hoy))) return `${socio.nombre} tiene un préstamo vencido: primero tiene que devolverlo`;
  if (delSocio.length >= MAXIMO_POR_SOCIO) return `${socio.nombre} ya tiene ${MAXIMO_POR_SOCIO} libros prestados`;
  if (disponibles(libro, prestamos) <= 0) return `No quedan ejemplares de «${libro.titulo}»`;
  return null;
}
```
api.ts
```tsx
import { DIAS_DE_PRESTAMO, estaActivo, motivoParaNoPrestar, sumarDias, type Libro, type Socio, type Prestamo } from './modelo';

export interface Api {
  listarLibros(): Promise<Libro[]>;
  obtenerLibro(id: string): Promise<Libro>;
  listarSocios(): Promise<Socio[]>;
  listarPrestamos(): Promise<Prestamo[]>;
  prestar(libroId: string, socioId: string): Promise<Prestamo>;
  devolver(prestamoId: string): Promise<Prestamo>;
}

export class ErrorApi extends Error {
  estado: number;
  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

export type Datos = { libros: Libro[]; socios: Socio[]; prestamos: Prestamo[] };

export const HOY = '2026-12-07';

export const DATOS: Datos = {
  libros: [
    { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
    { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
    { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
  ],
  socios: [
    { id: 's1', nombre: 'Ohm' },
    { id: 's2', nombre: 'Flux' },
    { id: 's3', nombre: 'Lía' },
  ],
  prestamos: [
    { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
    { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  ],
};

export function crearApiSimulada(datos: Datos, hoy = HOY, demora = 300): Api {
  const db = structuredClone(datos);
  const responder = <T,>(valor: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(valor)), demora));
  const fallar = (mensaje: string, estado: number) =>
    new Promise<never>((_, rechazar) => setTimeout(() => rechazar(new ErrorApi(mensaje, estado)), demora));

  return {
    listarLibros: () => responder(db.libros),
    obtenerLibro: (id) => {
      const libro = db.libros.find((l) => l.id === id);
      return libro ? responder(libro) : fallar(`No existe el libro «${id}»`, 404);
    },
    listarSocios: () => responder(db.socios),
    listarPrestamos: () => responder(db.prestamos),
    prestar: (libroId, socioId) => {
      const libro = db.libros.find((l) => l.id === libroId);
      const socio = db.socios.find((s) => s.id === socioId);
      if (!libro || !socio) return fallar('Falta el libro o el socio', 404);
      const motivo = motivoParaNoPrestar(libro, socio, db.prestamos, hoy);
      if (motivo) return fallar(motivo, 409);
      const prestamo: Prestamo = {
        id: `p${db.prestamos.length + 1}`, libroId, socioId,
        desde: hoy, vence: sumarDias(hoy, DIAS_DE_PRESTAMO), devuelto: null,
      };
      db.prestamos.push(prestamo);
      return responder(prestamo);
    },
    devolver: (prestamoId) => {
      const prestamo = db.prestamos.find((p) => p.id === prestamoId);
      if (!prestamo) return fallar(`No existe el préstamo «${prestamoId}»`, 404);
      if (!estaActivo(prestamo)) return fallar('Ese préstamo ya se devolvió', 409);
      prestamo.devuelto = hoy;
      return responder(prestamo);
    },
  };
}
```
datos.tsx
```tsx
import { createContext, useContext, useEffect, useState } from 'react';
import type { Api } from './api';

export const ContextoApi = createContext<Api | null>(null);

export function useApi(): Api {
  const api = useContext(ContextoApi);
  if (!api) throw new Error('useApi tiene que estar adentro de <ContextoApi value={api}>');
  return api;
}

export type Consulta<T> =
  | { estado: 'cargando' }
  | { estado: 'error'; mensaje: string }
  | { estado: 'listo'; datos: T };

export function useConsulta<T>(clave: string, pedir: (api: Api) => Promise<T>): Consulta<T> {
  const api = useApi();
  const [consulta, setConsulta] = useState<Consulta<T>>({ estado: 'cargando' });

  useEffect(() => {
    let vigente = true;
    setConsulta({ estado: 'cargando' });
    pedir(api).then(
      (datos) => { if (vigente) setConsulta({ estado: 'listo', datos }); },
      (e: unknown) => { if (vigente) setConsulta({ estado: 'error', mensaje: e instanceof Error ? e.message : 'Algo falló' }); },
    );
    return () => { vigente = false; };
  }, [clave, api]);   // la clave decide cuándo volver a pedir

  return consulta;
}
```
apiHttp.ts
```tsx
import { ErrorApi, type Api } from './api';
import type { Libro, Socio, Prestamo } from './modelo';

const BASE = '/puerto/biblioteca';

// La misma API, contra la red del Gremio
export function crearApiHttp(base = BASE): Api {
  async function pedir<T>(ruta: string, init?: RequestInit): Promise<T> {
    const res = await fetch(base + ruta, init);
    const datos = await res.json();
    if (!res.ok) throw new ErrorApi(datos.error, res.status);
    return datos as T;
  }
  const enviar = <T,>(ruta: string, cuerpo: unknown = {}) =>
    pedir<T>(ruta, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });

  return {
    listarLibros: () => pedir<Libro[]>('/libros'),
    obtenerLibro: (id) => pedir<Libro>(`/libros/${encodeURIComponent(id)}`),
    listarSocios: () => pedir<Socio[]>('/socios'),
    listarPrestamos: () => pedir<Prestamo[]>('/prestamos'),
    prestar: (libroId, socioId) => enviar<Prestamo>('/prestamos', { libroId, socioId }),
    devolver: (prestamoId) => enviar<Prestamo>(`/prestamos/${encodeURIComponent(prestamoId)}/devolver`),
  };
}
```

#### Ruta
```
/libros
```

#### Estado
```
li #
pedidos
```

#### Código inicial
```tsx
import type { FormEvent, ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Link, useParams, useSearchParams } from 'react-router';
import { crearApiSimulada, DATOS } from './api';
import { crearApiHttp } from './apiHttp';
import { ContextoApi, useConsulta, type Consulta } from './datos';

function Mostrar<T>({ consulta, children }: { consulta: Consulta<T>; children: (datos: T) => ReactNode }) {
  if (consulta.estado === 'cargando') return <p>Cargando…</p>;
  if (consulta.estado === 'error') return <p className="error" role="alert">{consulta.mensaje}</p>;
  return children(consulta.datos);
}

const normalizar = (texto: string) => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

function Libros() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const consulta = useConsulta('libros', (api) => api.listarLibros());

  function buscar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const texto = String(new FormData(e.currentTarget).get('q') ?? '').trim();
    setParams(texto ? { q: texto } : {});
  }

  return (
    <>
      <form role="search" onSubmit={buscar}>
        <label htmlFor="q">Buscar</label>
        <input id="q" name="q" defaultValue={q} />
        <button>Buscar</button>
      </form>
      <Mostrar consulta={consulta}>
        {(libros) => (
          <ul>
            {libros
              .filter((l) => normalizar(l.titulo).includes(normalizar(q)))
              .map((l) => <li key={l.id}><Link to={`/libros/${l.id}`}>{l.titulo}</Link></li>)}
          </ul>
        )}
      </Mostrar>
    </>
  );
}

function Ficha() {
  const { id = '' } = useParams();
  const consulta = useConsulta(`libro:${id}`, (api) => api.obtenerLibro(id));
  return <Mostrar consulta={consulta}>{(libro) => <h2 className="titulo">{libro.titulo}, de {libro.autor}</h2>}</Mostrar>;
}

const api = crearApiSimulada(DATOS);   // acá: la de la red

export default function Biblioteca() {
  return (
    <ContextoApi value={api}>
      <BrowserRouter>
        <Routes>
          <Route path="/libros" element={<Libros />} />
          <Route path="/libros/:id" element={<Ficha />} />
        </Routes>
      </BrowserRouter>
    </ContextoApi>
  );
}
```

#### Salida esperada
```
── Estado ──
li #: 4
pedidos: GET /puerto/biblioteca/libros → 200
```

#### Solución
```tsx
import type { FormEvent, ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Link, useParams, useSearchParams } from 'react-router';
import { crearApiSimulada, DATOS } from './api';
import { crearApiHttp } from './apiHttp';
import { ContextoApi, useConsulta, type Consulta } from './datos';

function Mostrar<T>({ consulta, children }: { consulta: Consulta<T>; children: (datos: T) => ReactNode }) {
  if (consulta.estado === 'cargando') return <p>Cargando…</p>;
  if (consulta.estado === 'error') return <p className="error" role="alert">{consulta.mensaje}</p>;
  return children(consulta.datos);
}

const normalizar = (texto: string) => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

function Libros() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const consulta = useConsulta('libros', (api) => api.listarLibros());

  function buscar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const texto = String(new FormData(e.currentTarget).get('q') ?? '').trim();
    setParams(texto ? { q: texto } : {});
  }

  return (
    <>
      <form role="search" onSubmit={buscar}>
        <label htmlFor="q">Buscar</label>
        <input id="q" name="q" defaultValue={q} />
        <button>Buscar</button>
      </form>
      <Mostrar consulta={consulta}>
        {(libros) => (
          <ul>
            {libros
              .filter((l) => normalizar(l.titulo).includes(normalizar(q)))
              .map((l) => <li key={l.id}><Link to={`/libros/${l.id}`}>{l.titulo}</Link></li>)}
          </ul>
        )}
      </Mostrar>
    </>
  );
}

function Ficha() {
  const { id = '' } = useParams();
  const consulta = useConsulta(`libro:${id}`, (api) => api.obtenerLibro(id));
  return <Mostrar consulta={consulta}>{(libro) => <h2 className="titulo">{libro.titulo}, de {libro.autor}</h2>}</Mostrar>;
}

const api = crearApiHttp();

export default function Biblioteca() {
  return (
    <ContextoApi value={api}>
      <BrowserRouter>
        <Routes>
          <Route path="/libros" element={<Libros />} />
          <Route path="/libros/:id" element={<Ficha />} />
        </Routes>
      </BrowserRouter>
    </ContextoApi>
  );
}
```

#### Al superarla
Aparece un cuarto libro: *Planos de piezas*, del Vidriero. Jexa baja un tentáculo. —Ese es —dice—. Nadie de la ciudad lo vio nunca.

#### Imagen
- El mostrador conectado por un cable de luz a la antena de la torre; en la lista, un cuarto libro brilla más que los otros.
- Jexa (medusa gigante de luz violeta con borde cian) señala el libro; el Dragón de Neón (un dragón enorme armado con carteles de neón rotos de toda la ciudad, letras sueltas y tubos que chisporrotean) ruge.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R06-N08-P4 · Quién tiene los Planos

```meta
lugar: La cima de la Torre del Vidriero
personajes: Vex, Gheco, Jexa, Ohm, el Dragón de Neón
criatura: dragon
carta: El Dragón de Neón | libro, préstamos y socios a la vez · el préstamo activo y su socio · el atraso, con el hoy como parámetro
recompensa: xp 30, oro 20
item: Escama de Neón
```

#### Escena
El último truco: la ficha de *Planos de piezas* dice *Disponibles: 0*, pero no dice **quién** lo tiene. El Dragón se enrosca alrededor de la antena y tapa ese dato con todos sus carteles.

#### Gheco sugiere
La ficha ya pide las tres cosas a la vez con `Promise.all`: el libro, los préstamos y los socios. Buscá el préstamo **activo** de este libro (`find` da el primero que cumple, o `undefined`) y su socio:

```tsx
const activo = prestamos.find((p) => p.libroId === libro.id && estaActivo(p));
const socio = socios.find((s) => s.id === activo?.socioId);
```

Y mostralo solo si hay uno (`activo && …`), con las reglas del modelo: `formatearFecha`, `estaVencido` y `diasDeAtraso`, con el `HOY` como parámetro (R06-N05):

```tsx
{activo && (
  <p className="prestado">
    Lo tiene {socio?.nombre ?? 'alguien'} desde el {formatearFecha(activo.desde)}
    {estaVencido(activo, HOY) && `: venció hace ${diasDeAtraso(activo, HOY)} días`}
  </p>
)}
```

#### Desafío
Mostrá en la ficha quién tiene el libro.

#### Pasos
1. Donde dice `// acá`, agregá las dos líneas que buscan el préstamo y el socio.
2. Debajo de `Disponibles`, agregá el párrafo `prestado`.
3. Tocá **Ejecutar**.

#### Archivos
modelo.ts
```tsx
export type Libro = { id: string; titulo: string; autor: string; ejemplares: number };
export type Socio = { id: string; nombre: string };
export type Prestamo = { id: string; libroId: string; socioId: string; desde: string; vence: string; devuelto: string | null };

export const DIAS_DE_PRESTAMO = 14;

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const aDia = (fecha: string) => Date.parse(`${fecha}T00:00:00Z`) / MS_POR_DIA;

export function sumarDias(fecha: string, dias: number): string {
  return new Date((aDia(fecha) + dias) * MS_POR_DIA).toISOString().slice(0, 10);
}

export const diasEntre = (desde: string, hasta: string) => Math.round(aDia(hasta) - aDia(desde));

export const formatearFecha = (fecha: string) => fecha.split('-').reverse().join('/');

export const estaActivo = (p: Prestamo) => p.devuelto === null;
export const estaVencido = (p: Prestamo, hoy: string) => estaActivo(p) && p.vence < hoy;
export const diasDeAtraso = (p: Prestamo, hoy: string) => (estaVencido(p, hoy) ? diasEntre(p.vence, hoy) : 0);

export function disponibles(libro: Libro, prestamos: readonly Prestamo[]): number {
  return libro.ejemplares - prestamos.filter((p) => p.libroId === libro.id && estaActivo(p)).length;
}

export const MAXIMO_POR_SOCIO = 3;

export function motivoParaNoPrestar(libro: Libro, socio: Socio, prestamos: readonly Prestamo[], hoy: string): string | null {
  const delSocio = prestamos.filter((p) => p.socioId === socio.id && estaActivo(p));
  if (delSocio.some((p) => p.libroId === libro.id)) return `${socio.nombre} ya tiene «${libro.titulo}»`;
  if (delSocio.some((p) => estaVencido(p, hoy))) return `${socio.nombre} tiene un préstamo vencido: primero tiene que devolverlo`;
  if (delSocio.length >= MAXIMO_POR_SOCIO) return `${socio.nombre} ya tiene ${MAXIMO_POR_SOCIO} libros prestados`;
  if (disponibles(libro, prestamos) <= 0) return `No quedan ejemplares de «${libro.titulo}»`;
  return null;
}
```
api.ts
```tsx
import { DIAS_DE_PRESTAMO, estaActivo, motivoParaNoPrestar, sumarDias, type Libro, type Socio, type Prestamo } from './modelo';

export interface Api {
  listarLibros(): Promise<Libro[]>;
  obtenerLibro(id: string): Promise<Libro>;
  listarSocios(): Promise<Socio[]>;
  listarPrestamos(): Promise<Prestamo[]>;
  prestar(libroId: string, socioId: string): Promise<Prestamo>;
  devolver(prestamoId: string): Promise<Prestamo>;
}

export class ErrorApi extends Error {
  estado: number;
  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

export type Datos = { libros: Libro[]; socios: Socio[]; prestamos: Prestamo[] };

export const HOY = '2026-12-07';

export const DATOS: Datos = {
  libros: [
    { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
    { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
    { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
  ],
  socios: [
    { id: 's1', nombre: 'Ohm' },
    { id: 's2', nombre: 'Flux' },
    { id: 's3', nombre: 'Lía' },
  ],
  prestamos: [
    { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
    { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
  ],
};

export function crearApiSimulada(datos: Datos, hoy = HOY, demora = 300): Api {
  const db = structuredClone(datos);
  const responder = <T,>(valor: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(valor)), demora));
  const fallar = (mensaje: string, estado: number) =>
    new Promise<never>((_, rechazar) => setTimeout(() => rechazar(new ErrorApi(mensaje, estado)), demora));

  return {
    listarLibros: () => responder(db.libros),
    obtenerLibro: (id) => {
      const libro = db.libros.find((l) => l.id === id);
      return libro ? responder(libro) : fallar(`No existe el libro «${id}»`, 404);
    },
    listarSocios: () => responder(db.socios),
    listarPrestamos: () => responder(db.prestamos),
    prestar: (libroId, socioId) => {
      const libro = db.libros.find((l) => l.id === libroId);
      const socio = db.socios.find((s) => s.id === socioId);
      if (!libro || !socio) return fallar('Falta el libro o el socio', 404);
      const motivo = motivoParaNoPrestar(libro, socio, db.prestamos, hoy);
      if (motivo) return fallar(motivo, 409);
      const prestamo: Prestamo = {
        id: `p${db.prestamos.length + 1}`, libroId, socioId,
        desde: hoy, vence: sumarDias(hoy, DIAS_DE_PRESTAMO), devuelto: null,
      };
      db.prestamos.push(prestamo);
      return responder(prestamo);
    },
    devolver: (prestamoId) => {
      const prestamo = db.prestamos.find((p) => p.id === prestamoId);
      if (!prestamo) return fallar(`No existe el préstamo «${prestamoId}»`, 404);
      if (!estaActivo(prestamo)) return fallar('Ese préstamo ya se devolvió', 409);
      prestamo.devuelto = hoy;
      return responder(prestamo);
    },
  };
}
```
datos.tsx
```tsx
import { createContext, useContext, useEffect, useState } from 'react';
import type { Api } from './api';

export const ContextoApi = createContext<Api | null>(null);

export function useApi(): Api {
  const api = useContext(ContextoApi);
  if (!api) throw new Error('useApi tiene que estar adentro de <ContextoApi value={api}>');
  return api;
}

export type Consulta<T> =
  | { estado: 'cargando' }
  | { estado: 'error'; mensaje: string }
  | { estado: 'listo'; datos: T };

export function useConsulta<T>(clave: string, pedir: (api: Api) => Promise<T>): Consulta<T> {
  const api = useApi();
  const [consulta, setConsulta] = useState<Consulta<T>>({ estado: 'cargando' });

  useEffect(() => {
    let vigente = true;
    setConsulta({ estado: 'cargando' });
    pedir(api).then(
      (datos) => { if (vigente) setConsulta({ estado: 'listo', datos }); },
      (e: unknown) => { if (vigente) setConsulta({ estado: 'error', mensaje: e instanceof Error ? e.message : 'Algo falló' }); },
    );
    return () => { vigente = false; };
  }, [clave, api]);   // la clave decide cuándo volver a pedir

  return consulta;
}
```
apiHttp.ts
```tsx
import { ErrorApi, type Api } from './api';
import type { Libro, Socio, Prestamo } from './modelo';

const BASE = '/puerto/biblioteca';

// La misma API, contra la red del Gremio
export function crearApiHttp(base = BASE): Api {
  async function pedir<T>(ruta: string, init?: RequestInit): Promise<T> {
    const res = await fetch(base + ruta, init);
    const datos = await res.json();
    if (!res.ok) throw new ErrorApi(datos.error, res.status);
    return datos as T;
  }
  const enviar = <T,>(ruta: string, cuerpo: unknown = {}) =>
    pedir<T>(ruta, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });

  return {
    listarLibros: () => pedir<Libro[]>('/libros'),
    obtenerLibro: (id) => pedir<Libro>(`/libros/${encodeURIComponent(id)}`),
    listarSocios: () => pedir<Socio[]>('/socios'),
    listarPrestamos: () => pedir<Prestamo[]>('/prestamos'),
    prestar: (libroId, socioId) => enviar<Prestamo>('/prestamos', { libroId, socioId }),
    devolver: (prestamoId) => enviar<Prestamo>(`/prestamos/${encodeURIComponent(prestamoId)}/devolver`),
  };
}
```

#### Ruta
```
/libros/l4
```

#### Estado
```
.titulo
.disponibles
.prestado
```

#### Código inicial
```tsx
import type { ReactNode } from 'react';
import { BrowserRouter, Routes, Route, useParams } from 'react-router';
import { HOY } from './api';
import { crearApiHttp } from './apiHttp';
import { ContextoApi, useConsulta, type Consulta } from './datos';
import { diasDeAtraso, disponibles, estaActivo, estaVencido, formatearFecha } from './modelo';

function Mostrar<T>({ consulta, children }: { consulta: Consulta<T>; children: (datos: T) => ReactNode }) {
  if (consulta.estado === 'cargando') return <p>Cargando…</p>;
  if (consulta.estado === 'error') return <p className="error" role="alert">{consulta.mensaje}</p>;
  return children(consulta.datos);
}

function Ficha() {
  const { id = '' } = useParams();
  const consulta = useConsulta(`ficha:${id}`, (api) =>
    Promise.all([api.obtenerLibro(id), api.listarPrestamos(), api.listarSocios()]),
  );

  return (
    <Mostrar consulta={consulta}>
      {([libro, prestamos, socios]) => {
        // acá: buscá el préstamo activo de este libro y a su socio
        return (
          <article>
            <h2 className="titulo">{libro.titulo}</h2>
            <p className="disponibles">Disponibles: {disponibles(libro, prestamos)}</p>
          </article>
        );
      }}
    </Mostrar>
  );
}

const api = crearApiHttp();

export default function Biblioteca() {
  return (
    <ContextoApi value={api}>
      <BrowserRouter>
        <Routes>
          <Route path="/libros/:id" element={<Ficha />} />
        </Routes>
      </BrowserRouter>
    </ContextoApi>
  );
}
```

#### Salida esperada
```
── Estado ──
.titulo: Planos de piezas
.disponibles: Disponibles: 0
.prestado: Lo tiene Reacta, del Archipiélago desde el 01/06/2026: venció hace 175 días
```

#### Solución
```tsx
import type { ReactNode } from 'react';
import { BrowserRouter, Routes, Route, useParams } from 'react-router';
import { HOY } from './api';
import { crearApiHttp } from './apiHttp';
import { ContextoApi, useConsulta, type Consulta } from './datos';
import { diasDeAtraso, disponibles, estaActivo, estaVencido, formatearFecha } from './modelo';

function Mostrar<T>({ consulta, children }: { consulta: Consulta<T>; children: (datos: T) => ReactNode }) {
  if (consulta.estado === 'cargando') return <p>Cargando…</p>;
  if (consulta.estado === 'error') return <p className="error" role="alert">{consulta.mensaje}</p>;
  return children(consulta.datos);
}

function Ficha() {
  const { id = '' } = useParams();
  const consulta = useConsulta(`ficha:${id}`, (api) =>
    Promise.all([api.obtenerLibro(id), api.listarPrestamos(), api.listarSocios()]),
  );

  return (
    <Mostrar consulta={consulta}>
      {([libro, prestamos, socios]) => {
        const activo = prestamos.find((p) => p.libroId === libro.id && estaActivo(p));
        const socio = socios.find((s) => s.id === activo?.socioId);
        return (
          <article>
            <h2 className="titulo">{libro.titulo}</h2>
            <p className="disponibles">Disponibles: {disponibles(libro, prestamos)}</p>
            {activo && (
              <p className="prestado">
                Lo tiene {socio?.nombre ?? 'alguien'} desde el {formatearFecha(activo.desde)}
                {estaVencido(activo, HOY) && `: venció hace ${diasDeAtraso(activo, HOY)} días`}
              </p>
            )}
          </article>
        );
      }}
    </Mostrar>
  );
}

const api = crearApiHttp();

export default function Biblioteca() {
  return (
    <ContextoApi value={api}>
      <BrowserRouter>
        <Routes>
          <Route path="/libros/:id" element={<Ficha />} />
        </Routes>
      </BrowserRouter>
    </ContextoApi>
  );
}
```

#### Al superarla
Los carteles del Dragón se apagan de a uno, hasta que no queda más que un montón de vidrio quieto alrededor de la antena. En la ficha, el dato que tapaba: *Lo tiene Reacta, del Archipiélago, desde el 1 de junio*.

Jexa se queda en silencio un rato largo. Después teje, con un tentáculo, una **capa larga de neón** y se la pone a Vex sobre los hombros. —Ahora estás completa —le dice—, salvo eso. —Y le toca el hueco del pecho—. Lo que va ahí no se fabrica en Prismalia. Está en esos planos, y los planos están en las islas.

Abajo, en el Muelle de los Espejos, los espejos del agua se encienden solos.

#### Imagen
- La cima de la Torre del Vidriero al amanecer: el Dragón de Neón desarmado en un montón de carteles apagados alrededor de la antena.
- Jexa (medusa gigante de luz violeta con borde cian) le pone a Vex una capa larga de neón tejida con sus hilos; Vex mira el mar, donde se ven islas a lo lejos.
- Ohm (robot bajito de latón, un ojo ámbar) sostiene la ficha de *Planos de piezas*.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian y una capa larga de neón) y Gheco.
