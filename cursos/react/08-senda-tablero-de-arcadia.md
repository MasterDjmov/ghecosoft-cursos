# RAMA S01 · Senda del Tablero de Arcadia: un juego por turnos

```meta
tipo: senda
posicion: 8
```

## S01-N01 · El tablero de los carteles

```meta
tipo: tema
padre: R03-N05
precio: 3
moneda: curso
criatura: goblin
usa: react.estado, react.eventos, react.listas, react.props
```

### Crónica

Una tarde, al Arcade de Luz llega una visita de abajo: **Arcadia**, la maquinista de Ciudad Arcadia, la ciudad de los videojuegos. Trae una caja de carteles viejos bajo el brazo y el cubo de colores brillando en la mano.

—En mi ciudad los juegos se arman con fierros y chips —dice—. Ustedes los arman con **piezas** que se encienden solas. Quiero un **tres en línea** hecho así, para la entrada de Arcadia. Con una condición: que se pueda **volver atrás**, jugada por jugada. Allá abajo todos quieren saber dónde se equivocaron.

Tomi y Bru ya están peleando por quién juega primero.

### Objetivos

- Armar un tablero de nueve casillas con `map`.
- Guardar las casillas en un estado y cambiarlas **con una copia**.
- Alternar los turnos y no pisar una casilla ocupada.
- Que cada casilla diga su número y su ficha.

### Antes de empezar

- R02 (piezas, props, `useState`, eventos, listas con `key`) y R03 hasta «Pensar en React» (R03-N05): esta Senda practica todo eso con un juego.
- Si hiciste el curso de Videojuegos, ya conocés a Arcadia. Si no, no importa: acá se explica todo.

### Explicación

#### Las reglas del tres en línea
Dos jugadores, **X** y **O**, ponen su ficha por turnos en un tablero de tres por tres. Gana el primero que junta **tres en línea**: en una fila, en una columna o en diagonal. Si se llena el tablero sin línea, es **empate**.

#### El tablero es un arreglo
```
 1 | 2 | 3          casillas[0] casillas[1] casillas[2]
---+---+---
 4 | 5 | 6    →     casillas[3] casillas[4] casillas[5]
---+---+---
 7 | 8 | 9          casillas[6] casillas[7] casillas[8]
```
```tsx
type Ficha = 'X' | 'O' | null;   // null: vacía
const [casillas, setCasillas] = useState<Ficha[]>(Array(9).fill(null));
```
`Array(9).fill(null)` arma un arreglo de nueve lugares, todos en `null`.

#### Tocar una casilla
```tsx
function tocar(i: number) {
  if (casillas[i]) return;               // ocupada: no se pisa
  const nuevas = casillas.slice();       // una copia
  nuevas[i] = turnoDeX ? 'X' : 'O';
  setCasillas(nuevas);
  setTurnoDeX(!turnoDeX);
}
```
- Se cambia una **copia**: si se cambia el arreglo mismo, React no se entera (R02-N05).
- La pieza `Casilla` no sabe jugar: recibe su `valor` y avisa con `alTocar` (los avisos suben, R02-N06). Las reglas viven en el tablero.

### Código de ejemplo

```tsx
import { useState } from 'react';
type Ficha = 'X' | 'O' | null;

function Casilla({ numero, valor, alTocar }: { numero: number; valor: Ficha; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

export default function Tablero() {
  const [casillas, setCasillas] = useState<Ficha[]>(Array(9).fill(null));
  const [turnoDeX, setTurnoDeX] = useState(true);

  function tocar(i: number) {
    if (casillas[i]) return;   // ya tiene ficha
    const nuevas = casillas.slice();   // una copia
    nuevas[i] = turnoDeX ? 'X' : 'O';
    setCasillas(nuevas);
    setTurnoDeX(!turnoDeX);
  }

  return (
    <>
      <p className="turno" role="status">Turno de {turnoDeX ? 'X' : 'O'}</p>
      <div className="tablero">
        {casillas.map((valor, i) => <Casilla key={i} numero={i + 1} valor={valor} alTocar={() => tocar(i)} />)}
      </div>
    </>
  );
}
```

### ¿Para qué sirve?

Casi todos los juegos de mesa son así: un tablero (un arreglo), de quién es el turno y una regla que se revisa en cada jugada. Lo mismo sirve para un buscaminas, un cuatro en línea o un juego de cartas.

### Errores habituales

**Goblin: una sola casilla.** Sin `map`, hay que escribir nueve piezas a mano.

**Cambiar el arreglo mismo.** `casillas[i] = 'X'` no redibuja: copiá con `slice()`.

**Pisar una casilla.** Revisá si está ocupada antes de marcar.

**Un `<div>` con `onClick`.** No se llega con el teclado: las casillas son `<button>`.

### Referencias

- [Tutorial: Tres en línea](https://es.react.dev/learn/tutorial-tic-tac-toe) (en castellano): el tutorial oficial de React arma este mismo juego.

### Micro-misión S01-N01-P1 · Nueve carteles

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Arcadia, Tomi
criatura: goblin
carta: Un cartel por casilla | casillas.map((valor, i) => <Casilla key={i} … />) · nueve lugares, nueve piezas · la key es el lugar
recompensa: xp 10, oro 10
```

#### Escena
Arcadia, la maquinista de Ciudad Arcadia, sube a Prismalia con una caja de carteles bajo el brazo. —Quiero un **tres en línea** para mi ciudad —dice—, hecho con piezas, como las de ustedes. Tomi ya armó la pieza `Casilla`, pero el tablero muestra un solo cartel.

#### Gheco sugiere
El tablero tiene **nueve** lugares, guardados en el arreglo `casillas` (`'X'`, `'O'` o `null`, que es «vacía»). Con `map` (R02-N08) se arma una `Casilla` por cada lugar. Como las casillas nunca cambian de lugar, la `key` puede ser su posición, `i`:

```tsx
{casillas.map((valor, i) => <Casilla key={i} valor={valor} alTocar={() => {}} />)}
```

#### Desafío
Mostrá las nueve casillas.

#### Pasos
1. Borrá la `Casilla` suelta y el comentario.
2. Escribí el `map` de arriba adentro del `div`.
3. Tocá **Ejecutar**.

#### Archivos
tablero.css
```css
.tablero { display: grid; grid-template-columns: repeat(3, 64px); gap: 6px; }
.casilla { width: 64px; height: 64px; font: bold 32px system-ui; background: #0b0f1a; color: #22d3ee; border: 2px solid #334155; border-radius: 8px; }
.casilla.o { color: #f472b6; }
.casilla.ganadora { border-color: #facc15; box-shadow: 0 0 12px #facc15; }
.turno { font: 600 18px system-ui; }
.jugadas button[aria-current] { font-weight: bold; }
```

#### Estado
```
button #
.tablero button:nth-child(3)
```

#### Código inicial
```tsx
import './tablero.css';

type Ficha = 'X' | 'O' | null;

function Casilla({ valor, alTocar }: { valor: Ficha; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

export default function Tablero() {
  const casillas: Ficha[] = ['X', null, 'O', null, 'X', null, null, null, null];

  return (
    <>
      <div className="tablero">
        <Casilla valor={casillas[0]} alTocar={() => {}} />
        {/* acá: una Casilla por cada lugar de casillas */}
      </div>
    </>
  );
}
```

#### Salida esperada
```
── Estado ──
button #: 9
.tablero button:nth-child(3): O
```

#### Solución
```tsx
import './tablero.css';

type Ficha = 'X' | 'O' | null;

function Casilla({ valor, alTocar }: { valor: Ficha; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

export default function Tablero() {
  const casillas: Ficha[] = ['X', null, 'O', null, 'X', null, null, null, null];

  return (
    <>
      <div className="tablero">
        {casillas.map((valor, i) => <Casilla key={i} valor={valor} alTocar={() => {}} />)}
      </div>
    </>
  );
}
```

#### Al superarla
Nueve carteles se encienden en tres filas. Tomi aplaude: —¡Ya parece un tablero!

#### Imagen
- Un tablero de tres por tres hecho con carteles de neón en el Arcade de Luz, con algunas X cian y O magenta.
- Arcadia (mujer de unos 35, pelo rojizo en rodete, auriculares gamer al cuello, mono mostaza cerrado con chaleco negro de bolsillos llenos de fichas, un cubo de colores que brilla) con una caja de carteles; Tomi (chico de 11, buzo celeste con capucha y auriculares) aplaude; un goblin de estática que se va.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S01-N01-P2 · Tocar y marcar

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Tomi
carta: Copiar antes de cambiar | const nuevas = casillas.slice() · se cambia la copia · setCasillas(nuevas) redibuja
recompensa: xp 10, oro 10
```

#### Escena
Ahora el tablero guarda las casillas en un estado. Tomi toca la casilla del medio… y no pasa nada.

#### Gheco sugiere
`tocar` cambia el arreglo **mismo** y se lo vuelve a dar a `setCasillas`. React compara: es el mismo arreglo, así que no redibuja (R02-N05). Hacé una **copia** con `slice()` (sin nada adentro de los paréntesis, copia todo), cambiá la copia y guardá la copia:

```tsx
const nuevas = casillas.slice();
nuevas[i] = 'X';
setCasillas(nuevas);
```
`nuevas[i]` es el lugar `i` de la lista (desde 0). Y arriba, `Array(9).fill(null)` arma una lista de 9 lugares, todos con `null` (vacíos).

#### Desafío
Hacé que tocar una casilla la marque.

#### Pasos
1. Tocá **Ejecutar**: la casilla 5 queda vacía.
2. Cambiá las dos líneas de `tocar` por las tres de arriba.
3. Tocá **Ejecutar**.

#### Archivos
tablero.css
```css
.tablero { display: grid; grid-template-columns: repeat(3, 64px); gap: 6px; }
.casilla { width: 64px; height: 64px; font: bold 32px system-ui; background: #0b0f1a; color: #22d3ee; border: 2px solid #334155; border-radius: 8px; }
.casilla.o { color: #f472b6; }
.casilla.ganadora { border-color: #facc15; box-shadow: 0 0 12px #facc15; }
.turno { font: 600 18px system-ui; }
.jugadas button[aria-current] { font-weight: bold; }
```

#### Eventos
```
click .tablero button:nth-child(5)
```

#### Estado
```
.tablero button:nth-child(5)
```

#### Código inicial
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

function Casilla({ valor, alTocar }: { valor: Ficha; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

export default function Tablero() {
  const [casillas, setCasillas] = useState<Ficha[]>(Array(9).fill(null));

  function tocar(i: number) {
    casillas[i] = 'X';
    setCasillas(casillas);
  }

  return (
    <>
      <div className="tablero">
        {casillas.map((valor, i) => <Casilla key={i} valor={valor} alTocar={() => tocar(i)} />)}
      </div>
    </>
  );
}
```

#### Salida esperada
```
── Estado ──
.tablero button:nth-child(5): X
```

#### Solución
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

function Casilla({ valor, alTocar }: { valor: Ficha; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

export default function Tablero() {
  const [casillas, setCasillas] = useState<Ficha[]>(Array(9).fill(null));

  function tocar(i: number) {
    const nuevas = casillas.slice();   // una copia
    nuevas[i] = 'X';
    setCasillas(nuevas);
  }

  return (
    <>
      <div className="tablero">
        {casillas.map((valor, i) => <Casilla key={i} valor={valor} alTocar={() => tocar(i)} />)}
      </div>
    </>
  );
}
```

#### Al superarla
La casilla del medio se enciende con una X cian. —¡Ahora sí responde! —dice Tomi.

#### Imagen
- El dedo de Tomi tocando el cartel del medio, que se enciende con una X cian.
- Tomi (chico de 11, buzo celeste con capucha y auriculares).
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S01-N01-P3 · Un turno para cada uno

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Tomi, Bru
carta: El turno | const [turnoDeX, setTurnoDeX] = useState(true) · la ficha sale del turno · después de jugar, cambia
recompensa: xp 10, oro 10
```

#### Escena
Bru quiere jugar contra Tomi. Pero todas las casillas salen con X: Bru nunca puede poner su O.

#### Gheco sugiere
Hace falta saber **de quién es el turno**. Un estado nuevo, `turnoDeX` (`true`: juega X; `false`: juega O):

```tsx
const [turnoDeX, setTurnoDeX] = useState(true);
```

La ficha sale del turno, con el ternario (R02-N07): `nuevas[i] = turnoDeX ? 'X' : 'O';`. Después de jugar, el turno cambia: `setTurnoDeX(!turnoDeX)` (`!` da vuelta un booleano). Y mostralo arriba del tablero:

```tsx
<p className="turno">Turno de {turnoDeX ? 'X' : 'O'}</p>
```

#### Desafío
Hacé que las fichas se alternen y que se vea de quién es el turno.

#### Pasos
1. Agregá el estado `turnoDeX`.
2. En `tocar`, usá el ternario para la ficha y, donde dice `// acá`, cambiá el turno.
3. Agregá el párrafo del turno arriba del `div`.
4. Tocá **Ejecutar**: se tocan las casillas 1, 5 y 9.

#### Archivos
tablero.css
```css
.tablero { display: grid; grid-template-columns: repeat(3, 64px); gap: 6px; }
.casilla { width: 64px; height: 64px; font: bold 32px system-ui; background: #0b0f1a; color: #22d3ee; border: 2px solid #334155; border-radius: 8px; }
.casilla.o { color: #f472b6; }
.casilla.ganadora { border-color: #facc15; box-shadow: 0 0 12px #facc15; }
.turno { font: 600 18px system-ui; }
.jugadas button[aria-current] { font-weight: bold; }
```

#### Eventos
```
click .tablero button:nth-child(1)
click .tablero button:nth-child(5)
click .tablero button:nth-child(9)
```

#### Estado
```
.tablero button:nth-child(1)
.tablero button:nth-child(5)
.tablero button:nth-child(9)
.turno
```

#### Código inicial
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

function Casilla({ valor, alTocar }: { valor: Ficha; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

export default function Tablero() {
  const [casillas, setCasillas] = useState<Ficha[]>(Array(9).fill(null));

  function tocar(i: number) {
    const nuevas = casillas.slice();   // una copia
    nuevas[i] = 'X';
    setCasillas(nuevas);
    // acá: que cambie el turno
  }

  return (
    <>
      <div className="tablero">
        {casillas.map((valor, i) => <Casilla key={i} valor={valor} alTocar={() => tocar(i)} />)}
      </div>
    </>
  );
}
```

#### Salida esperada
```
── Estado ──
.tablero button:nth-child(1): X
.tablero button:nth-child(5): O
.tablero button:nth-child(9): X
.turno: Turno de O
```

#### Solución
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

function Casilla({ valor, alTocar }: { valor: Ficha; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

export default function Tablero() {
  const [casillas, setCasillas] = useState<Ficha[]>(Array(9).fill(null));
  const [turnoDeX, setTurnoDeX] = useState(true);

  function tocar(i: number) {
    const nuevas = casillas.slice();   // una copia
    nuevas[i] = turnoDeX ? 'X' : 'O';
    setCasillas(nuevas);
    setTurnoDeX(!turnoDeX);
  }

  return (
    <>
      <p className="turno">Turno de {turnoDeX ? 'X' : 'O'}</p>
      <div className="tablero">
        {casillas.map((valor, i) => <Casilla key={i} valor={valor} alTocar={() => tocar(i)} />)}
      </div>
    </>
  );
}
```

#### Al superarla
X, O, X: Bru por fin pone su O, en el medio. —¡Esa es mía! —grita, y apunta la linterna de juguete al cartel.

#### Imagen
- El tablero de carteles con una X, una O y otra X en diagonal; arriba, un cartel que dice *Turno de O*.
- Bru (chico de 8, campera amarilla y una linterna de juguete) apunta su linterna; Tomi (chico de 11, buzo celeste con capucha y auriculares) piensa su jugada.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S01-N01-P4 · La casilla ocupada

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Tomi, Bru
criatura: ogre
carta: Una regla en el evento | if (casillas[i]) return; · una casilla ocupada no se pisa · el turno no cambia
recompensa: xp 15, monedas 5
```

#### Escena
Bru descubre una trampa: toca la casilla de Tomi y su O **pisa** la X. Tomi protesta.

#### Gheco sugiere
Antes de marcar, revisá si la casilla ya tiene ficha. `casillas[i]` es `'X'`, `'O'` o `null`; en un `if`, `null` cuenta como falso. Si tiene ficha, `return` corta la función ahí, sin marcar y sin cambiar el turno:

```tsx
if (casillas[i]) return;
```

#### Desafío
Hacé que una casilla ocupada no se pueda pisar.

#### Pasos
1. Tocá **Ejecutar**: se toca dos veces la casilla 5.
2. Agregá el `if` al principio de `tocar`.
3. Tocá **Ejecutar**.

#### Archivos
tablero.css
```css
.tablero { display: grid; grid-template-columns: repeat(3, 64px); gap: 6px; }
.casilla { width: 64px; height: 64px; font: bold 32px system-ui; background: #0b0f1a; color: #22d3ee; border: 2px solid #334155; border-radius: 8px; }
.casilla.o { color: #f472b6; }
.casilla.ganadora { border-color: #facc15; box-shadow: 0 0 12px #facc15; }
.turno { font: 600 18px system-ui; }
.jugadas button[aria-current] { font-weight: bold; }
```

#### Eventos
```
click .tablero button:nth-child(5)
click .tablero button:nth-child(5)
```

#### Estado
```
.tablero button:nth-child(5)
.turno
```

#### Código inicial
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

function Casilla({ valor, alTocar }: { valor: Ficha; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

export default function Tablero() {
  const [casillas, setCasillas] = useState<Ficha[]>(Array(9).fill(null));
  const [turnoDeX, setTurnoDeX] = useState(true);

  function tocar(i: number) {
    const nuevas = casillas.slice();   // una copia
    nuevas[i] = turnoDeX ? 'X' : 'O';
    setCasillas(nuevas);
    setTurnoDeX(!turnoDeX);
  }

  return (
    <>
      <p className="turno">Turno de {turnoDeX ? 'X' : 'O'}</p>
      <div className="tablero">
        {casillas.map((valor, i) => <Casilla key={i} valor={valor} alTocar={() => tocar(i)} />)}
      </div>
    </>
  );
}
```

#### Salida esperada
```
── Estado ──
.tablero button:nth-child(5): X
.turno: Turno de O
```

#### Solución
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

function Casilla({ valor, alTocar }: { valor: Ficha; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

export default function Tablero() {
  const [casillas, setCasillas] = useState<Ficha[]>(Array(9).fill(null));
  const [turnoDeX, setTurnoDeX] = useState(true);

  function tocar(i: number) {
    if (casillas[i]) return;   // ya tiene ficha
    const nuevas = casillas.slice();   // una copia
    nuevas[i] = turnoDeX ? 'X' : 'O';
    setCasillas(nuevas);
    setTurnoDeX(!turnoDeX);
  }

  return (
    <>
      <p className="turno">Turno de {turnoDeX ? 'X' : 'O'}</p>
      <div className="tablero">
        {casillas.map((valor, i) => <Casilla key={i} valor={valor} alTocar={() => tocar(i)} />)}
      </div>
    </>
  );
}
```

#### Al superarla
La O de Bru rebota en el cartel de Tomi. Bru se ríe: —Bueno, había que probar.

#### Imagen
- Una O magenta que rebota contra un cartel con X cian; un ogro de estática que se queda con las manos vacías.
- Bru (chico de 8, campera amarilla y una linterna de juguete) se ríe; Tomi (chico de 11, buzo celeste con capucha y auriculares) con los brazos cruzados.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S01-N01-P5 · Un tablero que se escucha

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Amancio, Bru
carta: Casillas que se nombran | aria-label con el número y la ficha · role="status" lee el turno · los botones ya se usan con el teclado
recompensa: xp 15, monedas 5
```

#### Escena
Amancio pasa por el Arcade y quiere jugar. Su lector de pantalla recorre el tablero y dice: *botón, botón, X, botón…* No sabe qué casilla es cuál.

#### Gheco sugiere
Las casillas ya son `<button>` (R05-N06): se llega con Tab y se tocan con Enter. Falta que **digan qué son**. `aria-label` le da a cada una un nombre completo; el número entra por una prop nueva, `numero`:

```tsx
aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`}
```

`??` da `'vacía'` cuando `valor` es `null`. Y `role="status"` en el párrafo del turno hace que el lector lo lea cuando cambia.

#### Desafío
Hacé que cada casilla diga su número y su ficha, y que el turno se lea.

#### Pasos
1. Agregá la prop `numero` a `Casilla` y pasala en el `map` (`numero={i + 1}`).
2. Agregá el `aria-label` al botón.
3. Agregá `role="status"` al párrafo del turno.
4. Tocá **Ejecutar**: se toca la casilla 5.

#### Archivos
tablero.css
```css
.tablero { display: grid; grid-template-columns: repeat(3, 64px); gap: 6px; }
.casilla { width: 64px; height: 64px; font: bold 32px system-ui; background: #0b0f1a; color: #22d3ee; border: 2px solid #334155; border-radius: 8px; }
.casilla.o { color: #f472b6; }
.casilla.ganadora { border-color: #facc15; box-shadow: 0 0 12px #facc15; }
.turno { font: 600 18px system-ui; }
.jugadas button[aria-current] { font-weight: bold; }
```

#### Eventos
```
click .tablero button:nth-child(5)
```

#### Estado
```
.tablero button:nth-child(5) @aria-label
.tablero button:nth-child(1) @aria-label
.turno @role
```

#### Código inicial
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

function Casilla({ valor, alTocar }: { valor: Ficha; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

export default function Tablero() {
  const [casillas, setCasillas] = useState<Ficha[]>(Array(9).fill(null));
  const [turnoDeX, setTurnoDeX] = useState(true);

  function tocar(i: number) {
    if (casillas[i]) return;   // ya tiene ficha
    const nuevas = casillas.slice();   // una copia
    nuevas[i] = turnoDeX ? 'X' : 'O';
    setCasillas(nuevas);
    setTurnoDeX(!turnoDeX);
  }

  return (
    <>
      <p className="turno">Turno de {turnoDeX ? 'X' : 'O'}</p>
      <div className="tablero">
        {casillas.map((valor, i) => <Casilla key={i} valor={valor} alTocar={() => tocar(i)} />)}
      </div>
    </>
  );
}
```

#### Salida esperada
```
── Estado ──
.tablero button:nth-child(5) @aria-label: Casilla 5: X
.tablero button:nth-child(1) @aria-label: Casilla 1: vacía
.turno @role: status
```

#### Solución
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

function Casilla({ numero, valor, alTocar }: { numero: number; valor: Ficha; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

export default function Tablero() {
  const [casillas, setCasillas] = useState<Ficha[]>(Array(9).fill(null));
  const [turnoDeX, setTurnoDeX] = useState(true);

  function tocar(i: number) {
    if (casillas[i]) return;   // ya tiene ficha
    const nuevas = casillas.slice();   // una copia
    nuevas[i] = turnoDeX ? 'X' : 'O';
    setCasillas(nuevas);
    setTurnoDeX(!turnoDeX);
  }

  return (
    <>
      <p className="turno" role="status">Turno de {turnoDeX ? 'X' : 'O'}</p>
      <div className="tablero">
        {casillas.map((valor, i) => <Casilla key={i} numero={i + 1} valor={valor} alTocar={() => tocar(i)} />)}
      </div>
    </>
  );
}
```

#### Al superarla
Ahora el lector dice *Casilla 5: X*, y Amancio juega su O en la esquina, sin mirar. Bru no lo puede creer: —¡Te gané a vos y no ves!
—Todavía no ganaste —dice Amancio—. ¿Quién dice quién gana?

#### Imagen
- Bru (chico de 8, campera amarilla y una linterna de juguete) y Amancio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) juegan en el tablero de carteles; su perro guía de cristal mira.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

## S01-N02 · Quién gana

```meta
tipo: tema
padre: S01-N01
precio: 10
moneda: curso
criatura: goblin
usa: react.estado, react.arquitectura, react.listas
```

### Crónica

El tablero ya se juega, pero no sabe cuándo termina. Bru sigue poniendo fichas después de perder, Tomi y Bru llenan el tablero y el cartel les pide otra jugada. Arcadia se cruza de brazos: —Un juego que no sabe quién ganó no es un juego. Es un cuaderno.

### Objetivos

- Calcular quién gana con las ocho líneas, sin guardarlo en un estado.
- Cortar el juego al ganar y avisar el empate.
- Calcular el turno con las casillas: una sola fuente de verdad.
- Hacer brillar la línea ganadora.

### Antes de empezar

- S01-N01 (el tablero) y «Pensar en React» (R03-N05): lo que se puede calcular, no se guarda.

### Explicación

#### Lo que se guarda y lo que se calcula
| Se guarda (estado) | Se calcula (en cada dibujo) |
|---|---|
| `casillas` | quién ganó, si está lleno, de quién es el turno, el texto de arriba |

Todo lo de la derecha sale de `casillas`. Si se guardara en otro estado, habría que acordarse de cambiarlo cada vez, y alguna vez se olvida.

#### Las ocho líneas
```tsx
const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],   // filas
  [0, 3, 6], [1, 4, 7], [2, 5, 8],   // columnas
  [0, 4, 8], [2, 4, 6],              // diagonales
];

function calcularGanador(casillas: Ficha[]) {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    const ficha = casillas[a];
    if (ficha && ficha === casillas[b] && ficha === casillas[c]) return { ficha, linea };
  }
  return null;
}
```
Es una función **pura**, afuera de la pieza: recibe las casillas y devuelve el resultado, sin tocar nada.

#### El texto de arriba
```tsx
const lleno = casillas.every((c) => c !== null);
const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;
const estado = ganador ? `Ganó ${ganador}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;
```

### Código de ejemplo

```tsx
import { useState } from 'react';
type Ficha = 'X' | 'O' | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],   // filas
  [0, 3, 6], [1, 4, 7], [2, 5, 8],   // columnas
  [0, 4, 8], [2, 4, 6],              // diagonales
];

type Linea = { ficha: 'X' | 'O'; linea: number[] };

function calcularGanador(casillas: Ficha[]): Linea | null {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    const ficha = casillas[a];
    if (ficha && ficha === casillas[b] && ficha === casillas[c]) return { ficha, linea };
  }
  return null;
}

function Casilla({ numero, valor, ganadora, alTocar }: { numero: number; valor: Ficha; ganadora: boolean; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''} ${ganadora ? 'ganadora' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

export default function Tablero() {
  const [casillas, setCasillas] = useState<Ficha[]>(Array(9).fill(null));
  const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;   // sale de las casillas
  const resultado = calcularGanador(casillas);
  const ganador = resultado?.ficha ?? null;
  const lleno = casillas.every((c) => c !== null);
  const estado = ganador ? `Ganó ${ganador}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || ganador) return;   // ocupada, o ya hay ganador
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    setCasillas(nuevas);
  }

  function reiniciar() {
    setCasillas(Array(9).fill(null));
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} ganadora={resultado?.linea.includes(i) ?? false} alTocar={() => tocar(i)} />
        ))}
      </div>
      <button className="reiniciar" onClick={reiniciar}>Reiniciar</button>
    </>
  );
}
```

### ¿Para qué sirve?

Separar lo que se guarda de lo que se calcula es la idea más útil de React: menos estados, menos cosas que se desincronizan. En cualquier juego, quién ganó, los puntos o las vidas que quedan casi siempre se pueden calcular.

### Errores habituales

**Goblin: faltan líneas.** Sin las diagonales, una diagonal no gana.

**Guardar al ganador en un estado.** Hay que acordarse de cambiarlo (y de volver a `null` al reiniciar): calculalo.

**Seguir jugando después de ganar.** Cortá en `tocar`.

**Dos estados que tienen que andar juntos.** Si uno se puede calcular con el otro, calculalo.

### Referencias

- [Elegir la estructura del estado](https://es.react.dev/learn/choosing-the-state-structure) (en castellano): «evitá el estado redundante».

### Micro-misión S01-N02-P1 · Las ocho líneas

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Amancio, Bru
criatura: goblin
carta: Quién gana | ocho líneas: 3 filas, 3 columnas, 2 diagonales · tres iguales y no vacías · se calcula, no se guarda
recompensa: xp 10, oro 10
```

#### Escena
Amancio junta tres X en diagonal: la 1, la 5 y la 9. El tablero sigue diciendo *Turno de O*, como si nada.

#### Gheco sugiere
Quién gana **no se guarda**: se **calcula** con las casillas, en cada dibujo (derivar, R03-N05). `calcularGanador` recorre las líneas ganadoras; cada una son tres posiciones del arreglo. Con `const [a, b, c] = …` se sacan las tres (desestructurar, R01). Si las tres tienen la misma ficha (y no están vacías), ganó esa ficha. `for (const [a, b, c] of LINEAS) { … }` es un **bucle**: repite lo de las llaves una vez por cada línea de `LINEAS` (*of* es «de»).

A `LINEAS` le faltan las dos **diagonales**: de la esquina de arriba a la izquierda a la de abajo a la derecha (`0, 4, 8`) y la otra.

#### Desafío
Completá las líneas ganadoras.

#### Pasos
1. Tocá **Ejecutar**: la X completa la diagonal y nadie gana.
2. Donde dice `// acá`, agregá las dos diagonales.
3. Tocá **Ejecutar**.

#### Archivos
tablero.css
```css
.tablero { display: grid; grid-template-columns: repeat(3, 64px); gap: 6px; }
.casilla { width: 64px; height: 64px; font: bold 32px system-ui; background: #0b0f1a; color: #22d3ee; border: 2px solid #334155; border-radius: 8px; }
.casilla.o { color: #f472b6; }
.casilla.ganadora { border-color: #facc15; box-shadow: 0 0 12px #facc15; }
.turno { font: 600 18px system-ui; }
.jugadas button[aria-current] { font-weight: bold; }
```

#### Eventos
```
click .tablero button:nth-child(1)
click .tablero button:nth-child(2)
click .tablero button:nth-child(5)
click .tablero button:nth-child(3)
click .tablero button:nth-child(9)
```

#### Estado
```
.turno
```

#### Código inicial
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],   // filas
  [0, 3, 6], [1, 4, 7], [2, 5, 8],   // columnas
  // acá: las dos diagonales
];

function calcularGanador(casillas: Ficha[]): Ficha {
  for (const [a, b, c] of LINEAS) {
    if (casillas[a] && casillas[a] === casillas[b] && casillas[a] === casillas[c]) return casillas[a];
  }
  return null;
}

function Casilla({ numero, valor, alTocar }: { numero: number; valor: Ficha; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

export default function Tablero() {
  const [casillas, setCasillas] = useState<Ficha[]>(Array(9).fill(null));
  const [turnoDeX, setTurnoDeX] = useState(true);
  const ganador = calcularGanador(casillas);
  const estado = ganador ? `Ganó ${ganador}` : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i]) return;
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    setCasillas(nuevas);
    setTurnoDeX(!turnoDeX);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}
```

#### Salida esperada
```
── Estado ──
.turno: Ganó X
```

#### Solución
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],   // filas
  [0, 3, 6], [1, 4, 7], [2, 5, 8],   // columnas
  [0, 4, 8], [2, 4, 6],              // diagonales
];

function calcularGanador(casillas: Ficha[]): Ficha {
  for (const [a, b, c] of LINEAS) {
    if (casillas[a] && casillas[a] === casillas[b] && casillas[a] === casillas[c]) return casillas[a];
  }
  return null;
}

function Casilla({ numero, valor, alTocar }: { numero: number; valor: Ficha; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

export default function Tablero() {
  const [casillas, setCasillas] = useState<Ficha[]>(Array(9).fill(null));
  const [turnoDeX, setTurnoDeX] = useState(true);
  const ganador = calcularGanador(casillas);
  const estado = ganador ? `Ganó ${ganador}` : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i]) return;
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    setCasillas(nuevas);
    setTurnoDeX(!turnoDeX);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}
```

#### Al superarla
*Ganó X*. Amancio levanta el bastón como un trofeo. Bru se agarra la cabeza.

#### Imagen
- Tres X cian en diagonal sobre el tablero de carteles; arriba, el cartel *Ganó X*.
- Amancio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) levanta el bastón; Bru (chico de 8, campera amarilla y una linterna de juguete) se agarra la cabeza; un goblin de estática que se va.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S01-N02-P2 · Se terminó

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Bru
carta: Partida terminada | if (casillas[i] || ganador) return; · con ganador no se juega más
recompensa: xp 10, oro 10
```

#### Escena
Bru no se rinde: después de que gana X, sigue poniendo O en las casillas vacías.

#### Gheco sugiere
La regla para cortar ya está en `tocar`: `if (casillas[i]) return;`. Sumale **o** (`||`) que ya haya ganador. `ganador` se calcula arriba, en el mismo dibujo, así que `tocar` lo puede usar:

```tsx
if (casillas[i] || ganador) return;
```

#### Desafío
Hacé que no se pueda jugar después de que alguien gana.

#### Pasos
1. Tocá **Ejecutar**: después de ganar X, se toca la casilla 4.
2. Sumale `|| ganador` al `if` de `tocar`.
3. Tocá **Ejecutar**.

#### Archivos
tablero.css
```css
.tablero { display: grid; grid-template-columns: repeat(3, 64px); gap: 6px; }
.casilla { width: 64px; height: 64px; font: bold 32px system-ui; background: #0b0f1a; color: #22d3ee; border: 2px solid #334155; border-radius: 8px; }
.casilla.o { color: #f472b6; }
.casilla.ganadora { border-color: #facc15; box-shadow: 0 0 12px #facc15; }
.turno { font: 600 18px system-ui; }
.jugadas button[aria-current] { font-weight: bold; }
```

#### Eventos
```
click .tablero button:nth-child(1)
click .tablero button:nth-child(2)
click .tablero button:nth-child(5)
click .tablero button:nth-child(3)
click .tablero button:nth-child(9)
click .tablero button:nth-child(4)
```

#### Estado
```
.tablero button:nth-child(4)
.turno
```

#### Código inicial
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],   // filas
  [0, 3, 6], [1, 4, 7], [2, 5, 8],   // columnas
  [0, 4, 8], [2, 4, 6],              // diagonales
];

function calcularGanador(casillas: Ficha[]): Ficha {
  for (const [a, b, c] of LINEAS) {
    if (casillas[a] && casillas[a] === casillas[b] && casillas[a] === casillas[c]) return casillas[a];
  }
  return null;
}

function Casilla({ numero, valor, alTocar }: { numero: number; valor: Ficha; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

export default function Tablero() {
  const [casillas, setCasillas] = useState<Ficha[]>(Array(9).fill(null));
  const [turnoDeX, setTurnoDeX] = useState(true);
  const ganador = calcularGanador(casillas);
  const estado = ganador ? `Ganó ${ganador}` : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i]) return;
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    setCasillas(nuevas);
    setTurnoDeX(!turnoDeX);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}
```

#### Salida esperada
```
── Estado ──
.tablero button:nth-child(4): (vacío)
.turno: Ganó X
```

#### Solución
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],   // filas
  [0, 3, 6], [1, 4, 7], [2, 5, 8],   // columnas
  [0, 4, 8], [2, 4, 6],              // diagonales
];

function calcularGanador(casillas: Ficha[]): Ficha {
  for (const [a, b, c] of LINEAS) {
    if (casillas[a] && casillas[a] === casillas[b] && casillas[a] === casillas[c]) return casillas[a];
  }
  return null;
}

function Casilla({ numero, valor, alTocar }: { numero: number; valor: Ficha; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

export default function Tablero() {
  const [casillas, setCasillas] = useState<Ficha[]>(Array(9).fill(null));
  const [turnoDeX, setTurnoDeX] = useState(true);
  const ganador = calcularGanador(casillas);
  const estado = ganador ? `Ganó ${ganador}` : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || ganador) return;   // ocupada, o ya hay ganador
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    setCasillas(nuevas);
    setTurnoDeX(!turnoDeX);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}
```

#### Al superarla
La O de Bru ya no entra. —Bueno —dice—. Revancha.

#### Imagen
- El tablero de carteles con la diagonal de X encendida y el resto apagado, como dormido.
- Bru (chico de 8, campera amarilla y una linterna de juguete) con la O en la mano, sin poder ponerla.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S01-N02-P3 · Nadie gana

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Tomi, Bru
carta: Empate | casillas.every((c) => c !== null) · lleno y sin ganador · un ternario dentro de otro
recompensa: xp 10, oro 10
```

#### Escena
Tomi y Bru llenan el tablero sin que nadie haga tres en línea. El cartel dice *Turno de O*… pero no queda ninguna casilla.

#### Gheco sugiere
`every` (R01) da `true` si **todos** los elementos cumplen: `casillas.every((c) => c !== null)` dice si el tablero está lleno. Si está lleno y no hay ganador, es empate. Con un ternario adentro de otro:

```tsx
const lleno = casillas.every((c) => c !== null);
const estado = ganador ? `Ganó ${ganador}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;
```

Se lee de izquierda a derecha: si hay ganador…; si no, si está lleno…; si no, el turno.

#### Desafío
Mostrá *Empate* cuando el tablero se llena sin ganador.

#### Pasos
1. Agregá `lleno`.
2. Cambiá `estado` por el de arriba.
3. Tocá **Ejecutar**: se juega una partida entera.

#### Archivos
tablero.css
```css
.tablero { display: grid; grid-template-columns: repeat(3, 64px); gap: 6px; }
.casilla { width: 64px; height: 64px; font: bold 32px system-ui; background: #0b0f1a; color: #22d3ee; border: 2px solid #334155; border-radius: 8px; }
.casilla.o { color: #f472b6; }
.casilla.ganadora { border-color: #facc15; box-shadow: 0 0 12px #facc15; }
.turno { font: 600 18px system-ui; }
.jugadas button[aria-current] { font-weight: bold; }
```

#### Eventos
```
click .tablero button:nth-child(1)
click .tablero button:nth-child(2)
click .tablero button:nth-child(3)
click .tablero button:nth-child(5)
click .tablero button:nth-child(4)
click .tablero button:nth-child(6)
click .tablero button:nth-child(8)
click .tablero button:nth-child(7)
click .tablero button:nth-child(9)
```

#### Estado
```
.turno
```

#### Código inicial
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],   // filas
  [0, 3, 6], [1, 4, 7], [2, 5, 8],   // columnas
  [0, 4, 8], [2, 4, 6],              // diagonales
];

function calcularGanador(casillas: Ficha[]): Ficha {
  for (const [a, b, c] of LINEAS) {
    if (casillas[a] && casillas[a] === casillas[b] && casillas[a] === casillas[c]) return casillas[a];
  }
  return null;
}

function Casilla({ numero, valor, alTocar }: { numero: number; valor: Ficha; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

export default function Tablero() {
  const [casillas, setCasillas] = useState<Ficha[]>(Array(9).fill(null));
  const [turnoDeX, setTurnoDeX] = useState(true);
  const ganador = calcularGanador(casillas);
  const estado = ganador ? `Ganó ${ganador}` : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || ganador) return;   // ocupada, o ya hay ganador
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    setCasillas(nuevas);
    setTurnoDeX(!turnoDeX);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}
```

#### Salida esperada
```
── Estado ──
.turno: Empate
```

#### Solución
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],   // filas
  [0, 3, 6], [1, 4, 7], [2, 5, 8],   // columnas
  [0, 4, 8], [2, 4, 6],              // diagonales
];

function calcularGanador(casillas: Ficha[]): Ficha {
  for (const [a, b, c] of LINEAS) {
    if (casillas[a] && casillas[a] === casillas[b] && casillas[a] === casillas[c]) return casillas[a];
  }
  return null;
}

function Casilla({ numero, valor, alTocar }: { numero: number; valor: Ficha; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

export default function Tablero() {
  const [casillas, setCasillas] = useState<Ficha[]>(Array(9).fill(null));
  const [turnoDeX, setTurnoDeX] = useState(true);
  const ganador = calcularGanador(casillas);
  const lleno = casillas.every((c) => c !== null);
  const estado = ganador ? `Ganó ${ganador}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || ganador) return;   // ocupada, o ya hay ganador
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    setCasillas(nuevas);
    setTurnoDeX(!turnoDeX);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}
```

#### Al superarla
*Empate*. Tomi y Bru se miran y se dan la mano. Arcadia se ríe: —En Arcadia, eso se llama un **gato**.

#### Imagen
- El tablero de carteles lleno de X y O, sin ninguna línea; arriba, el cartel *Empate*.
- Tomi (chico de 11, buzo celeste con capucha y auriculares) y Bru (chico de 8, campera amarilla y una linterna de juguete) se dan la mano; Arcadia (mujer de unos 35, pelo rojizo en rodete, auriculares gamer al cuello, mono mostaza cerrado con chaleco negro de bolsillos llenos de fichas, un cubo de colores que brilla) se ríe.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S01-N02-P4 · El turno sale del tablero

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Tomi, Arcadia
criatura: ogre
carta: Una sola fuente de verdad | el turno sale de contar las fichas · par: juega X · un estado menos, un error menos
recompensa: xp 15, monedas 5
```

#### Escena
Arcadia agrega un botón **Reiniciar**. Tomi juega, reinicia… y la partida nueva arranca con O. El turno quedó del juego anterior.

#### Gheco sugiere
`reiniciar` vacía las casillas, pero se olvida del turno: hay **dos estados** que tienen que andar juntos. Mejor uno solo. El turno se puede **calcular** con las casillas: si hay una cantidad **par** de fichas (0, 2, 4…), juega X. `%` da el resto de dividir; `n % 2 === 0` dice si `n` es par:

```tsx
const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;
```

Y ya no hace falta `setTurnoDeX`.

#### Desafío
Calculá el turno con las casillas.

#### Pasos
1. Tocá **Ejecutar**: X juega, se reinicia, y la casilla 5 sale con O.
2. Cambiá el estado `turnoDeX` por la línea de arriba.
3. Borrá `setTurnoDeX(!turnoDeX);` de `tocar`.
4. Tocá **Ejecutar**.

#### Archivos
tablero.css
```css
.tablero { display: grid; grid-template-columns: repeat(3, 64px); gap: 6px; }
.casilla { width: 64px; height: 64px; font: bold 32px system-ui; background: #0b0f1a; color: #22d3ee; border: 2px solid #334155; border-radius: 8px; }
.casilla.o { color: #f472b6; }
.casilla.ganadora { border-color: #facc15; box-shadow: 0 0 12px #facc15; }
.turno { font: 600 18px system-ui; }
.jugadas button[aria-current] { font-weight: bold; }
```

#### Eventos
```
click .tablero button:nth-child(1)
click button "Reiniciar"
click .tablero button:nth-child(5)
```

#### Estado
```
.tablero button:nth-child(1)
.tablero button:nth-child(5)
.turno
```

#### Código inicial
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],   // filas
  [0, 3, 6], [1, 4, 7], [2, 5, 8],   // columnas
  [0, 4, 8], [2, 4, 6],              // diagonales
];

function calcularGanador(casillas: Ficha[]): Ficha {
  for (const [a, b, c] of LINEAS) {
    if (casillas[a] && casillas[a] === casillas[b] && casillas[a] === casillas[c]) return casillas[a];
  }
  return null;
}

function Casilla({ numero, valor, alTocar }: { numero: number; valor: Ficha; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

export default function Tablero() {
  const [casillas, setCasillas] = useState<Ficha[]>(Array(9).fill(null));
  const [turnoDeX, setTurnoDeX] = useState(true);
  const ganador = calcularGanador(casillas);
  const lleno = casillas.every((c) => c !== null);
  const estado = ganador ? `Ganó ${ganador}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || ganador) return;   // ocupada, o ya hay ganador
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    setCasillas(nuevas);
    setTurnoDeX(!turnoDeX);
  }

  function reiniciar() {
    setCasillas(Array(9).fill(null));
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} alTocar={() => tocar(i)} />
        ))}
      </div>
      <button className="reiniciar" onClick={reiniciar}>Reiniciar</button>
    </>
  );
}
```

#### Salida esperada
```
── Estado ──
.tablero button:nth-child(1): (vacío)
.tablero button:nth-child(5): X
.turno: Turno de O
```

#### Solución
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],   // filas
  [0, 3, 6], [1, 4, 7], [2, 5, 8],   // columnas
  [0, 4, 8], [2, 4, 6],              // diagonales
];

function calcularGanador(casillas: Ficha[]): Ficha {
  for (const [a, b, c] of LINEAS) {
    if (casillas[a] && casillas[a] === casillas[b] && casillas[a] === casillas[c]) return casillas[a];
  }
  return null;
}

function Casilla({ numero, valor, alTocar }: { numero: number; valor: Ficha; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

export default function Tablero() {
  const [casillas, setCasillas] = useState<Ficha[]>(Array(9).fill(null));
  const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;   // sale de las casillas
  const ganador = calcularGanador(casillas);
  const lleno = casillas.every((c) => c !== null);
  const estado = ganador ? `Ganó ${ganador}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || ganador) return;   // ocupada, o ya hay ganador
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    setCasillas(nuevas);
  }

  function reiniciar() {
    setCasillas(Array(9).fill(null));
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} alTocar={() => tocar(i)} />
        ))}
      </div>
      <button className="reiniciar" onClick={reiniciar}>Reiniciar</button>
    </>
  );
}
```

#### Al superarla
La partida nueva arranca con X, como tiene que ser. Arcadia asiente: —Lo que se puede contar, no se anota dos veces.

#### Imagen
- Arcadia (mujer de unos 35, pelo rojizo en rodete, auriculares gamer al cuello, mono mostaza cerrado con chaleco negro de bolsillos llenos de fichas, un cubo de colores que brilla) con el dedo en un botón *Reiniciar*; el tablero vacío salvo una X en el medio.
- Tomi (chico de 11, buzo celeste con capucha y auriculares); un ogro de estática con dos relojes que no coinciden.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S01-N02-P5 · La línea que brilla

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Arcadia, Lía
carta: La línea ganadora | calcularGanador devuelve la ficha y la línea · linea.includes(i) · la clase ganadora la hace brillar
recompensa: xp 15, monedas 5
```

#### Escena
Arcadia quiere que, al ganar, **la línea brille**: en Arcadia, el que pasa por la puerta tiene que ver cómo se ganó.

#### Gheco sugiere
`calcularGanador` ya devuelve la ficha **y** la línea: `{ ficha, linea }` (o `null`). Arriba ya está `resultado`. Pasale a cada casilla si es parte de la línea, con `includes` (da `true` si el arreglo tiene ese valor):

```tsx
ganadora={resultado?.linea.includes(i) ?? false}
```

`?.` corta si `resultado` es `null`, y `?? false` da `false` en ese caso. `Casilla` ya suma la clase `ganadora`, que en `tablero.css` brilla amarilla.

#### Desafío
Hacé brillar la línea ganadora.

#### Pasos
1. En el `map`, pasale a cada `Casilla` la prop `ganadora` de arriba.
2. Tocá **Ejecutar**: X gana con la columna del medio.

#### Archivos
tablero.css
```css
.tablero { display: grid; grid-template-columns: repeat(3, 64px); gap: 6px; }
.casilla { width: 64px; height: 64px; font: bold 32px system-ui; background: #0b0f1a; color: #22d3ee; border: 2px solid #334155; border-radius: 8px; }
.casilla.o { color: #f472b6; }
.casilla.ganadora { border-color: #facc15; box-shadow: 0 0 12px #facc15; }
.turno { font: 600 18px system-ui; }
.jugadas button[aria-current] { font-weight: bold; }
```

#### Eventos
```
click .tablero button:nth-child(2)
click .tablero button:nth-child(1)
click .tablero button:nth-child(5)
click .tablero button:nth-child(3)
click .tablero button:nth-child(8)
```

#### Estado
```
.ganadora #
.turno
```

#### Código inicial
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],   // filas
  [0, 3, 6], [1, 4, 7], [2, 5, 8],   // columnas
  [0, 4, 8], [2, 4, 6],              // diagonales
];

function calcularGanador(casillas: Ficha[]): Ficha {
  for (const [a, b, c] of LINEAS) {
    if (casillas[a] && casillas[a] === casillas[b] && casillas[a] === casillas[c]) return casillas[a];
  }
  return null;
}

function Casilla({ numero, valor, alTocar }: { numero: number; valor: Ficha; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

export default function Tablero() {
  const [casillas, setCasillas] = useState<Ficha[]>(Array(9).fill(null));
  const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;   // sale de las casillas
  const ganador = calcularGanador(casillas);
  const lleno = casillas.every((c) => c !== null);
  const estado = ganador ? `Ganó ${ganador}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || ganador) return;   // ocupada, o ya hay ganador
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    setCasillas(nuevas);
  }

  function reiniciar() {
    setCasillas(Array(9).fill(null));
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} alTocar={() => tocar(i)} />
        ))}
      </div>
      <button className="reiniciar" onClick={reiniciar}>Reiniciar</button>
    </>
  );
}
```

#### Salida esperada
```
── Estado ──
.ganadora #: 3
.turno: Ganó X
```

#### Solución
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],   // filas
  [0, 3, 6], [1, 4, 7], [2, 5, 8],   // columnas
  [0, 4, 8], [2, 4, 6],              // diagonales
];

type Linea = { ficha: 'X' | 'O'; linea: number[] };

function calcularGanador(casillas: Ficha[]): Linea | null {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    const ficha = casillas[a];
    if (ficha && ficha === casillas[b] && ficha === casillas[c]) return { ficha, linea };
  }
  return null;
}

function Casilla({ numero, valor, ganadora, alTocar }: { numero: number; valor: Ficha; ganadora: boolean; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''} ${ganadora ? 'ganadora' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

export default function Tablero() {
  const [casillas, setCasillas] = useState<Ficha[]>(Array(9).fill(null));
  const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;   // sale de las casillas
  const resultado = calcularGanador(casillas);
  const ganador = resultado?.ficha ?? null;
  const lleno = casillas.every((c) => c !== null);
  const estado = ganador ? `Ganó ${ganador}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || ganador) return;   // ocupada, o ya hay ganador
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    setCasillas(nuevas);
  }

  function reiniciar() {
    setCasillas(Array(9).fill(null));
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} ganadora={resultado?.linea.includes(i) ?? false} alTocar={() => tocar(i)} />
        ))}
      </div>
      <button className="reiniciar" onClick={reiniciar}>Reiniciar</button>
    </>
  );
}
```

#### Al superarla
La columna del medio se enciende amarilla. Lía saca una foto con el brazalete. —Esto va derecho al Arcade —dice. Arcadia sonríe, pero mira el tablero con el ceño fruncido: —Falta lo más importante. Volver atrás.

#### Imagen
- Tres carteles en columna que brillan amarillos en el tablero de neón.
- Lía (chica de 12, pelo castaño atado, campera de calle cerrada, zapatillas con luces) saca una foto con el brazalete; Arcadia (mujer de unos 35, pelo rojizo en rodete, auriculares gamer al cuello, mono mostaza cerrado con chaleco negro de bolsillos llenos de fichas, un cubo de colores que brilla) con el ceño fruncido.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

## S01-N03 · El historial y volver atrás

```meta
tipo: tema
padre: S01-N02
precio: 10
moneda: curso
criatura: goblin
usa: react.estado, react.arquitectura, react.props, react.accesibilidad
```

### Crónica

—En Arcadia —dice la maquinista—, cuando alguien pierde, lo primero que pregunta es *¿dónde me equivoqué?* Quiero que se pueda volver a cualquier jugada, mirarla y, si querés, jugar otra cosa desde ahí.

Arcadia ya hizo la primera parte: **subió el estado**. Ahora el `Tablero` no guarda nada; el `Juego`, de arriba, guarda todas las jugadas.

### Objetivos

- Guardar la partida entera: un **historial** de tableros y el **paso** que se ve.
- Volver a cualquier jugada y jugar desde ahí, descartando lo que venía después.
- Contar qué pasó en cada jugada y marcar dónde estás.

### Antes de empezar

- S01-N02 y «Pensar en React» (R03-N05): levantar el estado a la pieza que lo necesita.

### Explicación

#### Subir el estado
```
Juego                 guarda historial y paso
 ├─ Tablero           recibe casillas, avisa alJugar(nuevas)
 │   └─ Casilla ×9
 └─ la lista de jugadas
```
La lista y el tablero necesitan las mismas jugadas, así que se guardan en la pieza de **arriba** de las dos: `Juego`.

#### El historial
```tsx
const [historial, setHistorial] = useState<Ficha[][]>([Array(9).fill(null)]);
const [paso, setPaso] = useState(0);
const casillas = historial[paso];
```
- `Ficha[][]` es un arreglo **de arreglos**: cada elemento es un tablero entero.
- Cada jugada **suma** un tablero nuevo (una copia): los anteriores no se tocan nunca. Por eso se puede volver.

#### Jugar desde el pasado
```tsx
function jugar(nuevas: Ficha[]) {
  const nuevo = [...historial.slice(0, paso + 1), nuevas];
  setHistorial(nuevo);
  setPaso(nuevo.length - 1);
}
```

#### Lo que viaja solo
El turno, quién ganó y la línea que brilla salen de `casillas` (S01-N02): al volver a una jugada, **se calculan otra vez** y quedan bien sin hacer nada. Esa es la ventaja de no guardarlos.

### Código de ejemplo

```tsx
import { useState } from 'react';
type Ficha = 'X' | 'O' | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function calcularGanador(casillas: Ficha[]) {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    const ficha = casillas[a];
    if (ficha && ficha === casillas[b] && ficha === casillas[c]) return { ficha, linea };
  }
  return null;
}

function Casilla({ numero, valor, ganadora, alTocar }: { numero: number; valor: Ficha; ganadora: boolean; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''} ${ganadora ? 'ganadora' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

// El tablero ya no guarda nada: recibe las casillas y avisa la jugada
function Tablero({ casillas, alJugar }: { casillas: Ficha[]; alJugar: (nuevas: Ficha[]) => void }) {
  const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;
  const resultado = calcularGanador(casillas);
  const lleno = casillas.every((c) => c !== null);
  const estado = resultado ? `Ganó ${resultado.ficha}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || resultado) return;
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    alJugar(nuevas);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} ganadora={resultado?.linea.includes(i) ?? false} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}

export default function Juego() {
  const [historial, setHistorial] = useState<Ficha[][]>([Array(9).fill(null)]);
  const [paso, setPaso] = useState(0);
  const casillas = historial[paso];   // lo que se ve es la jugada «paso»

  function jugar(nuevas: Ficha[]) {
    const nuevo = [...historial.slice(0, paso + 1), nuevas];   // lo que venía después de paso, se descarta
    setHistorial(nuevo);
    setPaso(nuevo.length - 1);
  }

  function irA(n: number) {
    setPaso(n);
  }

  // Qué cambió entre una jugada y la anterior
  function descripcion(n: number) {
    if (n === 0) return 'el inicio';
    const i = historial[n].findIndex((c, j) => c !== historial[n - 1][j]);
    return `la jugada ${n} (${historial[n][i]} en la casilla ${i + 1})`;
  }

  return (
    <div className="juego">
      <Tablero casillas={casillas} alJugar={jugar} />
      <ol className="jugadas">
        {historial.map((_, n) => (
          <li key={n}>
            {n === paso
              ? <button aria-current="step" disabled>Estás en {descripcion(n)}</button>
              : <button onClick={() => irA(n)}>Ver {descripcion(n)}</button>}
          </li>
        ))}
      </ol>
    </div>
  );
}
```

### ¿Para qué sirve?

El «deshacer» de un editor, el historial de un navegador y las repeticiones de un juego funcionan así: nunca se cambia lo anterior, se agrega una copia nueva. Por eso se insiste tanto en copiar en vez de modificar.

### Errores habituales

**Goblin: la jugada que no se guarda.** El tablero ya no tiene estado: si `jugar` no hace nada, no cambia nada.

**Cambiar `historial` en vez de copiarlo.** Si se modifica un tablero viejo, volver atrás muestra el nuevo.

**Jugar desde el pasado sin cortar.** La lista mezcla dos futuros: `slice(0, paso + 1)`.

**Guardar el turno en un estado.** Al volver atrás, queda el de la última jugada.

### Referencias

- [Tutorial: Tres en línea, «Viajar en el tiempo»](https://es.react.dev/learn/tutorial-tic-tac-toe#adding-time-travel) (en castellano).

### Micro-misión S01-N03-P1 · Guardar cada jugada

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Arcadia
criatura: goblin
carta: El historial | un arreglo de tableros · [...historial, nuevas] suma uno al final · paso dice cuál se ve
recompensa: xp 10, oro 10
```

#### Escena
Arcadia ya subió el estado: ahora el `Juego` guarda **todas** las jugadas y el `Tablero` solo muestra y avisa. Pero `jugar` está vacía: el tablero no cambia al tocarlo.

#### Gheco sugiere
`historial` es un arreglo de tableros: el primero, vacío; después, uno por jugada. `paso` dice cuál se ve. Para sumar una jugada, armá un arreglo **nuevo** con los de antes y el nuevo al final (el `...` los copia, R01-N03), y pasá a ese:

```tsx
const nuevo = [...historial, nuevas];
setHistorial(nuevo);
setPaso(nuevo.length - 1);
```

`nuevo.length - 1` es la posición del último.

#### Desafío
Hacé que cada jugada se guarde en el historial.

#### Pasos
1. Donde dice `// acá` en `jugar`, escribí las tres líneas de arriba.
2. Tocá **Ejecutar**: se juegan tres fichas.

#### Archivos
tablero.css
```css
.tablero { display: grid; grid-template-columns: repeat(3, 64px); gap: 6px; }
.casilla { width: 64px; height: 64px; font: bold 32px system-ui; background: #0b0f1a; color: #22d3ee; border: 2px solid #334155; border-radius: 8px; }
.casilla.o { color: #f472b6; }
.casilla.ganadora { border-color: #facc15; box-shadow: 0 0 12px #facc15; }
.turno { font: 600 18px system-ui; }
.jugadas button[aria-current] { font-weight: bold; }
```

#### Eventos
```
click .tablero button:nth-child(1)
click .tablero button:nth-child(5)
click .tablero button:nth-child(9)
```

#### Estado
```
.tablero button:nth-child(9)
.jugadas li #
```

#### Código inicial
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function calcularGanador(casillas: Ficha[]) {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    const ficha = casillas[a];
    if (ficha && ficha === casillas[b] && ficha === casillas[c]) return { ficha, linea };
  }
  return null;
}

function Casilla({ numero, valor, ganadora, alTocar }: { numero: number; valor: Ficha; ganadora: boolean; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''} ${ganadora ? 'ganadora' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

// El tablero ya no guarda nada: recibe las casillas y avisa la jugada
function Tablero({ casillas, alJugar }: { casillas: Ficha[]; alJugar: (nuevas: Ficha[]) => void }) {
  const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;
  const resultado = calcularGanador(casillas);
  const lleno = casillas.every((c) => c !== null);
  const estado = resultado ? `Ganó ${resultado.ficha}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || resultado) return;
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    alJugar(nuevas);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} ganadora={resultado?.linea.includes(i) ?? false} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}

export default function Juego() {
  const [historial, setHistorial] = useState<Ficha[][]>([Array(9).fill(null)]);
  const [paso, setPaso] = useState(0);
  const casillas = historial[paso];   // lo que se ve es la jugada «paso»

  function jugar(nuevas: Ficha[]) {
    // acá: sumá la jugada al historial y pasá a ella
  }

  function irA(n: number) {
    // acá: pasá a la jugada n
  }

  return (
    <div className="juego">
      <Tablero casillas={casillas} alJugar={jugar} />
      <ol className="jugadas">
        {historial.map((_, n) => (
          <li key={n}>
            <button onClick={() => irA(n)}>Ver {n === 0 ? 'el inicio' : `la jugada ${n}`}</button>
          </li>
        ))}
      </ol>
    </div>
  );
}
```

#### Salida esperada
```
── Estado ──
.tablero button:nth-child(9): X
.jugadas li #: 4
```

#### Solución
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function calcularGanador(casillas: Ficha[]) {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    const ficha = casillas[a];
    if (ficha && ficha === casillas[b] && ficha === casillas[c]) return { ficha, linea };
  }
  return null;
}

function Casilla({ numero, valor, ganadora, alTocar }: { numero: number; valor: Ficha; ganadora: boolean; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''} ${ganadora ? 'ganadora' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

// El tablero ya no guarda nada: recibe las casillas y avisa la jugada
function Tablero({ casillas, alJugar }: { casillas: Ficha[]; alJugar: (nuevas: Ficha[]) => void }) {
  const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;
  const resultado = calcularGanador(casillas);
  const lleno = casillas.every((c) => c !== null);
  const estado = resultado ? `Ganó ${resultado.ficha}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || resultado) return;
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    alJugar(nuevas);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} ganadora={resultado?.linea.includes(i) ?? false} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}

export default function Juego() {
  const [historial, setHistorial] = useState<Ficha[][]>([Array(9).fill(null)]);
  const [paso, setPaso] = useState(0);
  const casillas = historial[paso];   // lo que se ve es la jugada «paso»

  function jugar(nuevas: Ficha[]) {
    const nuevo = [...historial, nuevas];
    setHistorial(nuevo);
    setPaso(nuevo.length - 1);
  }

  function irA(n: number) {
    // acá: pasá a la jugada n
  }

  return (
    <div className="juego">
      <Tablero casillas={casillas} alJugar={jugar} />
      <ol className="jugadas">
        {historial.map((_, n) => (
          <li key={n}>
            <button onClick={() => irA(n)}>Ver {n === 0 ? 'el inicio' : `la jugada ${n}`}</button>
          </li>
        ))}
      </ol>
    </div>
  );
}
```

#### Al superarla
Al lado del tablero aparece una lista: *el inicio* y tres jugadas. Arcadia la recorre con el dedo. —Esto es lo que quería: la partida entera, guardada.

#### Imagen
- El tablero de carteles con una lista de jugadas al costado, como una cinta de luz.
- Arcadia (mujer de unos 35, pelo rojizo en rodete, auriculares gamer al cuello, mono mostaza cerrado con chaleco negro de bolsillos llenos de fichas, un cubo de colores que brilla) recorre la lista con el dedo; un goblin de estática que se va.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S01-N03-P2 · Volver atrás

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Tomi
carta: Viajar en la partida | setPaso(n) · el tablero muestra historial[paso] · nada se borra
recompensa: xp 10, oro 10
```

#### Escena
Tomi perdió y quiere ver dónde se equivocó. Toca *Ver la jugada 1*… y el tablero no se mueve.

#### Gheco sugiere
Lo que se ve es `historial[paso]`. Para ir a una jugada, alcanza con cambiar `paso`: el historial no se toca, y el tablero se redibuja con el de esa jugada:

```tsx
function irA(n: number) {
  setPaso(n);
}
```

#### Desafío
Hacé que los botones de la lista lleven a su jugada.

#### Pasos
1. En `irA`, donde dice `// acá`, escribí `setPaso(n);`.
2. Tocá **Ejecutar**: se juegan tres fichas y se vuelve a la jugada 1.

#### Archivos
tablero.css
```css
.tablero { display: grid; grid-template-columns: repeat(3, 64px); gap: 6px; }
.casilla { width: 64px; height: 64px; font: bold 32px system-ui; background: #0b0f1a; color: #22d3ee; border: 2px solid #334155; border-radius: 8px; }
.casilla.o { color: #f472b6; }
.casilla.ganadora { border-color: #facc15; box-shadow: 0 0 12px #facc15; }
.turno { font: 600 18px system-ui; }
.jugadas button[aria-current] { font-weight: bold; }
```

#### Eventos
```
click .tablero button:nth-child(1)
click .tablero button:nth-child(5)
click .tablero button:nth-child(9)
click button "Ver la jugada 1"
```

#### Estado
```
.tablero button:nth-child(1)
.tablero button:nth-child(5)
.turno
```

#### Código inicial
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function calcularGanador(casillas: Ficha[]) {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    const ficha = casillas[a];
    if (ficha && ficha === casillas[b] && ficha === casillas[c]) return { ficha, linea };
  }
  return null;
}

function Casilla({ numero, valor, ganadora, alTocar }: { numero: number; valor: Ficha; ganadora: boolean; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''} ${ganadora ? 'ganadora' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

// El tablero ya no guarda nada: recibe las casillas y avisa la jugada
function Tablero({ casillas, alJugar }: { casillas: Ficha[]; alJugar: (nuevas: Ficha[]) => void }) {
  const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;
  const resultado = calcularGanador(casillas);
  const lleno = casillas.every((c) => c !== null);
  const estado = resultado ? `Ganó ${resultado.ficha}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || resultado) return;
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    alJugar(nuevas);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} ganadora={resultado?.linea.includes(i) ?? false} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}

export default function Juego() {
  const [historial, setHistorial] = useState<Ficha[][]>([Array(9).fill(null)]);
  const [paso, setPaso] = useState(0);
  const casillas = historial[paso];   // lo que se ve es la jugada «paso»

  function jugar(nuevas: Ficha[]) {
    const nuevo = [...historial, nuevas];
    setHistorial(nuevo);
    setPaso(nuevo.length - 1);
  }

  function irA(n: number) {
    // acá: pasá a la jugada n
  }

  return (
    <div className="juego">
      <Tablero casillas={casillas} alJugar={jugar} />
      <ol className="jugadas">
        {historial.map((_, n) => (
          <li key={n}>
            <button onClick={() => irA(n)}>Ver {n === 0 ? 'el inicio' : `la jugada ${n}`}</button>
          </li>
        ))}
      </ol>
    </div>
  );
}
```

#### Salida esperada
```
── Estado ──
.tablero button:nth-child(1): X
.tablero button:nth-child(5): (vacío)
.turno: Turno de O
```

#### Solución
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function calcularGanador(casillas: Ficha[]) {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    const ficha = casillas[a];
    if (ficha && ficha === casillas[b] && ficha === casillas[c]) return { ficha, linea };
  }
  return null;
}

function Casilla({ numero, valor, ganadora, alTocar }: { numero: number; valor: Ficha; ganadora: boolean; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''} ${ganadora ? 'ganadora' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

// El tablero ya no guarda nada: recibe las casillas y avisa la jugada
function Tablero({ casillas, alJugar }: { casillas: Ficha[]; alJugar: (nuevas: Ficha[]) => void }) {
  const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;
  const resultado = calcularGanador(casillas);
  const lleno = casillas.every((c) => c !== null);
  const estado = resultado ? `Ganó ${resultado.ficha}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || resultado) return;
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    alJugar(nuevas);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} ganadora={resultado?.linea.includes(i) ?? false} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}

export default function Juego() {
  const [historial, setHistorial] = useState<Ficha[][]>([Array(9).fill(null)]);
  const [paso, setPaso] = useState(0);
  const casillas = historial[paso];   // lo que se ve es la jugada «paso»

  function jugar(nuevas: Ficha[]) {
    const nuevo = [...historial, nuevas];
    setHistorial(nuevo);
    setPaso(nuevo.length - 1);
  }

  function irA(n: number) {
    setPaso(n);
  }

  return (
    <div className="juego">
      <Tablero casillas={casillas} alJugar={jugar} />
      <ol className="jugadas">
        {historial.map((_, n) => (
          <li key={n}>
            <button onClick={() => irA(n)}>Ver {n === 0 ? 'el inicio' : `la jugada ${n}`}</button>
          </li>
        ))}
      </ol>
    </div>
  );
}
```

#### Al superarla
El tablero vuelve a la primera jugada: solo la X de la esquina. Y el cartel dice *Turno de O*: el turno sale de las casillas, así que viaja solo. Tomi se rasca la cabeza: —Ahí. Ahí tendría que haber jugado en el medio.

#### Imagen
- El tablero de carteles casi vacío, con una sola X; la lista de jugadas con la primera encendida.
- Tomi (chico de 11, buzo celeste con capucha y auriculares) se rasca la cabeza.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S01-N03-P3 · Jugar desde el pasado

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Tomi, Bru
criatura: ogre
carta: Otro futuro | historial.slice(0, paso + 1) · lo que venía después se descarta · y la jugada nueva va al final
recompensa: xp 10, oro 10
```

#### Escena
Tomi vuelve a la jugada 1 y juega otra cosa. La lista queda rarísima: siguen las jugadas viejas, y la nueva aparece al final, después de ellas.

#### Gheco sugiere
Si se juega desde una jugada del pasado, lo que venía **después** ya no vale: es otro futuro. `slice(0, paso + 1)` da los tableros desde el inicio **hasta** `paso` (el segundo número no se incluye, por eso el `+ 1`):

```tsx
const nuevo = [...historial.slice(0, paso + 1), nuevas];
```

#### Desafío
Hacé que jugar desde el pasado descarte lo que venía después.

#### Pasos
1. En `jugar`, cambiá `[...historial, nuevas]` por la línea de arriba.
2. Tocá **Ejecutar**: se juegan tres fichas, se vuelve a la 1 y se juega la casilla 9.

#### Archivos
tablero.css
```css
.tablero { display: grid; grid-template-columns: repeat(3, 64px); gap: 6px; }
.casilla { width: 64px; height: 64px; font: bold 32px system-ui; background: #0b0f1a; color: #22d3ee; border: 2px solid #334155; border-radius: 8px; }
.casilla.o { color: #f472b6; }
.casilla.ganadora { border-color: #facc15; box-shadow: 0 0 12px #facc15; }
.turno { font: 600 18px system-ui; }
.jugadas button[aria-current] { font-weight: bold; }
```

#### Eventos
```
click .tablero button:nth-child(1)
click .tablero button:nth-child(5)
click .tablero button:nth-child(9)
click button "Ver la jugada 1"
click .tablero button:nth-child(9)
```

#### Estado
```
.tablero button:nth-child(9)
.jugadas li #
```

#### Código inicial
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function calcularGanador(casillas: Ficha[]) {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    const ficha = casillas[a];
    if (ficha && ficha === casillas[b] && ficha === casillas[c]) return { ficha, linea };
  }
  return null;
}

function Casilla({ numero, valor, ganadora, alTocar }: { numero: number; valor: Ficha; ganadora: boolean; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''} ${ganadora ? 'ganadora' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

// El tablero ya no guarda nada: recibe las casillas y avisa la jugada
function Tablero({ casillas, alJugar }: { casillas: Ficha[]; alJugar: (nuevas: Ficha[]) => void }) {
  const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;
  const resultado = calcularGanador(casillas);
  const lleno = casillas.every((c) => c !== null);
  const estado = resultado ? `Ganó ${resultado.ficha}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || resultado) return;
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    alJugar(nuevas);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} ganadora={resultado?.linea.includes(i) ?? false} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}

export default function Juego() {
  const [historial, setHistorial] = useState<Ficha[][]>([Array(9).fill(null)]);
  const [paso, setPaso] = useState(0);
  const casillas = historial[paso];   // lo que se ve es la jugada «paso»

  function jugar(nuevas: Ficha[]) {
    const nuevo = [...historial, nuevas];
    setHistorial(nuevo);
    setPaso(nuevo.length - 1);
  }

  function irA(n: number) {
    setPaso(n);
  }

  return (
    <div className="juego">
      <Tablero casillas={casillas} alJugar={jugar} />
      <ol className="jugadas">
        {historial.map((_, n) => (
          <li key={n}>
            <button onClick={() => irA(n)}>Ver {n === 0 ? 'el inicio' : `la jugada ${n}`}</button>
          </li>
        ))}
      </ol>
    </div>
  );
}
```

#### Salida esperada
```
── Estado ──
.tablero button:nth-child(9): O
.jugadas li #: 3
```

#### Solución
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function calcularGanador(casillas: Ficha[]) {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    const ficha = casillas[a];
    if (ficha && ficha === casillas[b] && ficha === casillas[c]) return { ficha, linea };
  }
  return null;
}

function Casilla({ numero, valor, ganadora, alTocar }: { numero: number; valor: Ficha; ganadora: boolean; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''} ${ganadora ? 'ganadora' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

// El tablero ya no guarda nada: recibe las casillas y avisa la jugada
function Tablero({ casillas, alJugar }: { casillas: Ficha[]; alJugar: (nuevas: Ficha[]) => void }) {
  const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;
  const resultado = calcularGanador(casillas);
  const lleno = casillas.every((c) => c !== null);
  const estado = resultado ? `Ganó ${resultado.ficha}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || resultado) return;
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    alJugar(nuevas);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} ganadora={resultado?.linea.includes(i) ?? false} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}

export default function Juego() {
  const [historial, setHistorial] = useState<Ficha[][]>([Array(9).fill(null)]);
  const [paso, setPaso] = useState(0);
  const casillas = historial[paso];   // lo que se ve es la jugada «paso»

  function jugar(nuevas: Ficha[]) {
    const nuevo = [...historial.slice(0, paso + 1), nuevas];   // lo que venía después de paso, se descarta
    setHistorial(nuevo);
    setPaso(nuevo.length - 1);
  }

  function irA(n: number) {
    setPaso(n);
  }

  return (
    <div className="juego">
      <Tablero casillas={casillas} alJugar={jugar} />
      <ol className="jugadas">
        {historial.map((_, n) => (
          <li key={n}>
            <button onClick={() => irA(n)}>Ver {n === 0 ? 'el inicio' : `la jugada ${n}`}</button>
          </li>
        ))}
      </ol>
    </div>
  );
}
```

#### Al superarla
La lista queda limpia: el inicio, la X de Tomi y la O nueva de Bru. —Otro futuro —dice Bru, solemne.

#### Imagen
- La lista de jugadas de luz con las tres últimas apagándose y cayendo como hojas.
- Tomi (chico de 11, buzo celeste con capucha y auriculares) y Bru (chico de 8, campera amarilla y una linterna de juguete); un ogro de estática que junta las jugadas viejas.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S01-N03-P4 · Quién jugó dónde

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Amancio
carta: Lo que cambió | findIndex con el tablero anterior · la ficha y la casilla · se calcula, no se guarda
recompensa: xp 15, monedas 5
```

#### Escena
Amancio recorre la lista con el lector: *Ver la jugada 1, Ver la jugada 2…* No sabe qué pasó en cada una.

#### Gheco sugiere
Cada jugada cambia **una** casilla. Comparando el tablero `n` con el anterior, se encuentra cuál: `findIndex` (R01) da la posición del primero que cumple; acá, el que es distinto del anterior en la misma posición `j`:

```tsx
function descripcion(n: number) {
  if (n === 0) return 'el inicio';
  const i = historial[n].findIndex((c, j) => c !== historial[n - 1][j]);
  return `la jugada ${n} (${historial[n][i]} en la casilla ${i + 1})`;
}
```

Y en el botón: `Ver {descripcion(n)}`.

#### Desafío
Hacé que cada jugada diga qué ficha se puso y dónde.

#### Pasos
1. Agregá `descripcion` adentro de `Juego`.
2. En el botón, cambiá lo que está entre llaves por `descripcion(n)`.
3. Tocá **Ejecutar**: se juegan dos fichas y se vuelve al inicio.

#### Archivos
tablero.css
```css
.tablero { display: grid; grid-template-columns: repeat(3, 64px); gap: 6px; }
.casilla { width: 64px; height: 64px; font: bold 32px system-ui; background: #0b0f1a; color: #22d3ee; border: 2px solid #334155; border-radius: 8px; }
.casilla.o { color: #f472b6; }
.casilla.ganadora { border-color: #facc15; box-shadow: 0 0 12px #facc15; }
.turno { font: 600 18px system-ui; }
.jugadas button[aria-current] { font-weight: bold; }
```

#### Eventos
```
click .tablero button:nth-child(1)
click .tablero button:nth-child(5)
click button "Ver el inicio"
```

#### Estado
```
.jugadas li:nth-child(2)
.jugadas li:nth-child(3)
```

#### Código inicial
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function calcularGanador(casillas: Ficha[]) {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    const ficha = casillas[a];
    if (ficha && ficha === casillas[b] && ficha === casillas[c]) return { ficha, linea };
  }
  return null;
}

function Casilla({ numero, valor, ganadora, alTocar }: { numero: number; valor: Ficha; ganadora: boolean; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''} ${ganadora ? 'ganadora' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

// El tablero ya no guarda nada: recibe las casillas y avisa la jugada
function Tablero({ casillas, alJugar }: { casillas: Ficha[]; alJugar: (nuevas: Ficha[]) => void }) {
  const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;
  const resultado = calcularGanador(casillas);
  const lleno = casillas.every((c) => c !== null);
  const estado = resultado ? `Ganó ${resultado.ficha}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || resultado) return;
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    alJugar(nuevas);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} ganadora={resultado?.linea.includes(i) ?? false} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}

export default function Juego() {
  const [historial, setHistorial] = useState<Ficha[][]>([Array(9).fill(null)]);
  const [paso, setPaso] = useState(0);
  const casillas = historial[paso];   // lo que se ve es la jugada «paso»

  function jugar(nuevas: Ficha[]) {
    const nuevo = [...historial.slice(0, paso + 1), nuevas];   // lo que venía después de paso, se descarta
    setHistorial(nuevo);
    setPaso(nuevo.length - 1);
  }

  function irA(n: number) {
    setPaso(n);
  }

  return (
    <div className="juego">
      <Tablero casillas={casillas} alJugar={jugar} />
      <ol className="jugadas">
        {historial.map((_, n) => (
          <li key={n}>
            <button onClick={() => irA(n)}>Ver {n === 0 ? 'el inicio' : `la jugada ${n}`}</button>
          </li>
        ))}
      </ol>
    </div>
  );
}
```

#### Salida esperada
```
── Estado ──
.jugadas li:nth-child(2): Ver la jugada 1 (X en la casilla 1)
.jugadas li:nth-child(3): Ver la jugada 2 (O en la casilla 5)
```

#### Solución
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function calcularGanador(casillas: Ficha[]) {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    const ficha = casillas[a];
    if (ficha && ficha === casillas[b] && ficha === casillas[c]) return { ficha, linea };
  }
  return null;
}

function Casilla({ numero, valor, ganadora, alTocar }: { numero: number; valor: Ficha; ganadora: boolean; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''} ${ganadora ? 'ganadora' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

// El tablero ya no guarda nada: recibe las casillas y avisa la jugada
function Tablero({ casillas, alJugar }: { casillas: Ficha[]; alJugar: (nuevas: Ficha[]) => void }) {
  const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;
  const resultado = calcularGanador(casillas);
  const lleno = casillas.every((c) => c !== null);
  const estado = resultado ? `Ganó ${resultado.ficha}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || resultado) return;
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    alJugar(nuevas);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} ganadora={resultado?.linea.includes(i) ?? false} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}

export default function Juego() {
  const [historial, setHistorial] = useState<Ficha[][]>([Array(9).fill(null)]);
  const [paso, setPaso] = useState(0);
  const casillas = historial[paso];   // lo que se ve es la jugada «paso»

  function jugar(nuevas: Ficha[]) {
    const nuevo = [...historial.slice(0, paso + 1), nuevas];   // lo que venía después de paso, se descarta
    setHistorial(nuevo);
    setPaso(nuevo.length - 1);
  }

  function irA(n: number) {
    setPaso(n);
  }

  // Qué cambió entre una jugada y la anterior
  function descripcion(n: number) {
    if (n === 0) return 'el inicio';
    const i = historial[n].findIndex((c, j) => c !== historial[n - 1][j]);
    return `la jugada ${n} (${historial[n][i]} en la casilla ${i + 1})`;
  }

  return (
    <div className="juego">
      <Tablero casillas={casillas} alJugar={jugar} />
      <ol className="jugadas">
        {historial.map((_, n) => (
          <li key={n}>
            <button onClick={() => irA(n)}>Ver {descripcion(n)}</button>
          </li>
        ))}
      </ol>
    </div>
  );
}
```

#### Al superarla
Ahora el lector le cuenta la partida entera: *X en la casilla 1, O en la casilla 5*. Amancio asiente: —Una partida es un cuento. Hay que poder contarla.

#### Imagen
- Amancio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) escucha con la cabeza inclinada; la lista de jugadas con letras de luz.
- Su perro guía de cristal.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S01-N03-P5 · Dónde estoy

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Arcadia, Lía
carta: La jugada actual | aria-current="step" · disabled: no se va a donde ya se está · el texto cambia: Estás en…
recompensa: xp 15, monedas 5
```

#### Escena
Lía viaja por la partida y se pierde: en la lista no se ve en qué jugada está.

#### Gheco sugiere
La jugada en la que estás (`n === paso`) se muestra distinta: un botón **deshabilitado** (`disabled`: no se puede tocar) que dice *Estás en…*, con `aria-current="step"`, que le dice al lector «este es el paso actual» (y en `tablero.css` va en negrita):

```tsx
{n === paso
  ? <button aria-current="step" disabled>Estás en {descripcion(n)}</button>
  : <button onClick={() => irA(n)}>Ver {descripcion(n)}</button>}
```

#### Desafío
Marcá en la lista la jugada en la que estás.

#### Pasos
1. En el `li`, cambiá el botón por el ternario de arriba.
2. Tocá **Ejecutar**: se juegan dos fichas.

#### Archivos
tablero.css
```css
.tablero { display: grid; grid-template-columns: repeat(3, 64px); gap: 6px; }
.casilla { width: 64px; height: 64px; font: bold 32px system-ui; background: #0b0f1a; color: #22d3ee; border: 2px solid #334155; border-radius: 8px; }
.casilla.o { color: #f472b6; }
.casilla.ganadora { border-color: #facc15; box-shadow: 0 0 12px #facc15; }
.turno { font: 600 18px system-ui; }
.jugadas button[aria-current] { font-weight: bold; }
```

#### Eventos
```
click .tablero button:nth-child(1)
click .tablero button:nth-child(5)
```

#### Estado
```
.jugadas [aria-current]
.jugadas button[disabled] #
```

#### Código inicial
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function calcularGanador(casillas: Ficha[]) {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    const ficha = casillas[a];
    if (ficha && ficha === casillas[b] && ficha === casillas[c]) return { ficha, linea };
  }
  return null;
}

function Casilla({ numero, valor, ganadora, alTocar }: { numero: number; valor: Ficha; ganadora: boolean; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''} ${ganadora ? 'ganadora' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

// El tablero ya no guarda nada: recibe las casillas y avisa la jugada
function Tablero({ casillas, alJugar }: { casillas: Ficha[]; alJugar: (nuevas: Ficha[]) => void }) {
  const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;
  const resultado = calcularGanador(casillas);
  const lleno = casillas.every((c) => c !== null);
  const estado = resultado ? `Ganó ${resultado.ficha}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || resultado) return;
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    alJugar(nuevas);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} ganadora={resultado?.linea.includes(i) ?? false} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}

export default function Juego() {
  const [historial, setHistorial] = useState<Ficha[][]>([Array(9).fill(null)]);
  const [paso, setPaso] = useState(0);
  const casillas = historial[paso];   // lo que se ve es la jugada «paso»

  function jugar(nuevas: Ficha[]) {
    const nuevo = [...historial.slice(0, paso + 1), nuevas];   // lo que venía después de paso, se descarta
    setHistorial(nuevo);
    setPaso(nuevo.length - 1);
  }

  function irA(n: number) {
    setPaso(n);
  }

  // Qué cambió entre una jugada y la anterior
  function descripcion(n: number) {
    if (n === 0) return 'el inicio';
    const i = historial[n].findIndex((c, j) => c !== historial[n - 1][j]);
    return `la jugada ${n} (${historial[n][i]} en la casilla ${i + 1})`;
  }

  return (
    <div className="juego">
      <Tablero casillas={casillas} alJugar={jugar} />
      <ol className="jugadas">
        {historial.map((_, n) => (
          <li key={n}>
            <button onClick={() => irA(n)}>Ver {descripcion(n)}</button>
          </li>
        ))}
      </ol>
    </div>
  );
}
```

#### Salida esperada
```
── Estado ──
.jugadas [aria-current]: Estás en la jugada 2 (O en la casilla 5)
.jugadas button[disabled] #: 1
```

#### Solución
```tsx
import { useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function calcularGanador(casillas: Ficha[]) {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    const ficha = casillas[a];
    if (ficha && ficha === casillas[b] && ficha === casillas[c]) return { ficha, linea };
  }
  return null;
}

function Casilla({ numero, valor, ganadora, alTocar }: { numero: number; valor: Ficha; ganadora: boolean; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''} ${ganadora ? 'ganadora' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

// El tablero ya no guarda nada: recibe las casillas y avisa la jugada
function Tablero({ casillas, alJugar }: { casillas: Ficha[]; alJugar: (nuevas: Ficha[]) => void }) {
  const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;
  const resultado = calcularGanador(casillas);
  const lleno = casillas.every((c) => c !== null);
  const estado = resultado ? `Ganó ${resultado.ficha}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || resultado) return;
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    alJugar(nuevas);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} ganadora={resultado?.linea.includes(i) ?? false} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}

export default function Juego() {
  const [historial, setHistorial] = useState<Ficha[][]>([Array(9).fill(null)]);
  const [paso, setPaso] = useState(0);
  const casillas = historial[paso];   // lo que se ve es la jugada «paso»

  function jugar(nuevas: Ficha[]) {
    const nuevo = [...historial.slice(0, paso + 1), nuevas];   // lo que venía después de paso, se descarta
    setHistorial(nuevo);
    setPaso(nuevo.length - 1);
  }

  function irA(n: number) {
    setPaso(n);
  }

  // Qué cambió entre una jugada y la anterior
  function descripcion(n: number) {
    if (n === 0) return 'el inicio';
    const i = historial[n].findIndex((c, j) => c !== historial[n - 1][j]);
    return `la jugada ${n} (${historial[n][i]} en la casilla ${i + 1})`;
  }

  return (
    <div className="juego">
      <Tablero casillas={casillas} alJugar={jugar} />
      <ol className="jugadas">
        {historial.map((_, n) => (
          <li key={n}>
            {n === paso
              ? <button aria-current="step" disabled>Estás en {descripcion(n)}</button>
              : <button onClick={() => irA(n)}>Ver {descripcion(n)}</button>}
          </li>
        ))}
      </ol>
    </div>
  );
}
```

#### Al superarla
La lista marca *Estás en la jugada 2*. Arcadia cierra la caja de carteles, conforme. —Ahora sí lo llevo a Arcadia —dice. Pero en ese momento el tablero **parpadea**: una X aparece corrida, en una casilla que nadie tocó.

#### Imagen
- El tablero de carteles con una X que aparece corrida y parpadea, como una falla; la lista de jugadas con una marcada.
- Arcadia (mujer de unos 35, pelo rojizo en rodete, auriculares gamer al cuello, mono mostaza cerrado con chaleco negro de bolsillos llenos de fichas, un cubo de colores que brilla) se da vuelta, alarmada; Lía (chica de 12, pelo castaño atado, campera de calle cerrada, zapatillas con luces) señala el tablero.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

## S01-N04 · Jefe: el Glitch

```meta
tipo: jefe
padre: S01-N03
precio: 10
criatura: dragon
insignia: Campeona del Tablero
insignia_descripcion: Armaste el tres en línea de Arcadia: copias, lo que se calcula, el historial, la partida guardada y un marcador que no se engaña.
usa: react.estado, react.efectos, react.arquitectura, react.accesibilidad
```

### Crónica

La X corrida no es un error de Tomi. Es un **Glitch**, una criatura de Ciudad Arcadia: un montón de píxeles corridos que parpadea y se mete en las máquinas para que fallen de a poco. Se coló en la caja de carteles de Arcadia.

—Lo conozco —dice la maquinista, con el cubo de colores apretado en la mano—. No rompe nada de golpe. Cambia una línea por acá, otra por allá, y espera que nadie se dé cuenta.

### Objetivos

- Integrar todo lo de la Senda: copias, lo que se calcula, el historial, guardar la partida y la accesibilidad.
- Encontrar y arreglar cada **truco** del Glitch.

### Antes de empezar

- Los nodos de la Senda (S01-N01 a S01-N03) y los efectos (R03-N01 y R03-N02).

### Explicación

#### Cómo encarar un jefe
1. **Leé la consigna entera** y mirá qué tiene que mostrar la pantalla al final.
2. **Ejecutá el código como está** y buscá qué cambió el Glitch.
3. **Arreglá** ese truco (la tabla de abajo), y ejecutá.

#### El juego completo
Al tablero se le suman dos cosas:
- **La partida guardada:** un efecto guarda el historial en `localStorage` cada vez que cambia; al empezar, se lee con `useState(cargar)`.
- **El marcador:** cuántas partidas ganó cada uno, que sigue en la **revancha**.

#### Los trucos del Glitch
| El Glitch… | La defensa |
|---|---|
| saca la copia | `casillas.slice()` |
| guarda al ganador en un estado | calcularlo con las casillas |
| lee lo guardado en un efecto, después de pisarlo | `useState(cargar)`: se lee al crear el estado |
| cambia los botones por `<div>` | `<button>` |
| cuenta las victorias en un efecto | contarlas en el evento, al jugar |

### Código de ejemplo

```tsx
import { useEffect, useState } from 'react';
type Ficha = 'X' | 'O' | null;
type Resultado = { ficha: 'X' | 'O'; linea: number[] } | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function calcularGanador(casillas: Ficha[]): Resultado {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    const ficha = casillas[a];
    if (ficha && ficha === casillas[b] && ficha === casillas[c]) return { ficha, linea };
  }
  return null;
}

function Casilla({ numero, valor, ganadora, alTocar }: { numero: number; valor: Ficha; ganadora: boolean; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''} ${ganadora ? 'ganadora' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

function Tablero({ casillas, alJugar }: { casillas: Ficha[]; alJugar: (nuevas: Ficha[]) => void }) {
  const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;
  const resultado = calcularGanador(casillas);
  const lleno = casillas.every((c) => c !== null);
  const estado = resultado ? `Ganó ${resultado.ficha}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || resultado) return;
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    alJugar(nuevas);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} ganadora={resultado?.linea.includes(i) ?? false} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}

function cargar(): Ficha[][] {
  const guardado = localStorage.getItem('partida');
  return guardado ? JSON.parse(guardado) : [Array(9).fill(null)];
}

export default function Juego() {
  const [historial, setHistorial] = useState<Ficha[][]>(cargar);   // lee lo guardado una sola vez, al empezar
  const [paso, setPaso] = useState(() => historial.length - 1);
  const [marcador, setMarcador] = useState({ X: 0, O: 0 });
  const casillas = historial[paso];

  useEffect(() => {
    localStorage.setItem('partida', JSON.stringify(historial));
  }, [historial]);

  function jugar(nuevas: Ficha[]) {
    const nuevo = [...historial.slice(0, paso + 1), nuevas];
    setHistorial(nuevo);
    setPaso(nuevo.length - 1);
    const r = calcularGanador(nuevas);
    if (r) setMarcador((m) => ({ ...m, [r.ficha]: m[r.ficha] + 1 }));   // se cuenta al ganar, en el evento
  }

  function revancha() {
    setHistorial([Array(9).fill(null)]);
    setPaso(0);
  }

  function descripcion(n: number) {
    if (n === 0) return 'el inicio';
    const i = historial[n].findIndex((c, j) => c !== historial[n - 1][j]);
    return `la jugada ${n} (${historial[n][i]} en la casilla ${i + 1})`;
  }

  return (
    <div className="juego">
      <p className="marcador">X {marcador.X} · O {marcador.O}</p>
      <Tablero casillas={casillas} alJugar={jugar} />
      <button onClick={revancha}>Revancha</button>
      <ol className="jugadas">
        {historial.map((_, n) => (
          <li key={n}>
            {n === paso
              ? <button aria-current="step" disabled>Estás en {descripcion(n)}</button>
              : <button onClick={() => setPaso(n)}>Ver {descripcion(n)}</button>}
          </li>
        ))}
      </ol>
    </div>
  );
}
```

### ¿Para qué sirve?

Así se arma un juego chico de punta a punta: el tablero, las reglas, el historial, guardar y los puntos. Los trucos del Glitch son los errores más comunes de React, y aparecen en cualquier app.

### Errores habituales

**Orco: la copia que no es copia.** `const nuevas = casillas` no copia: le da otro nombre.

**Contar en un efecto lo que pasa en un evento.** El efecto corre cuando se dibuja, no cuando alguien juega.

**Leer en un efecto lo que se necesita para el primer dibujo.** El primer dibujo sale vacío, y lo que guarda puede pisarlo.

### Referencias

- [Quizás no necesites un efecto](https://es.react.dev/learn/you-might-not-need-an-effect) (en castellano).

### Micro-misión S01-N04-P1 · La partida que se reescribe

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Arcadia, el Glitch
criatura: orc
carta: Truco 1 | el Glitch saca la copia · todas las jugadas son el mismo tablero · volver atrás muestra el presente
recompensa: xp 10, oro 10
```

#### Escena
El primer truco del Glitch: Arcadia juega tres fichas y vuelve a la jugada 1… y el tablero muestra las tres. Todas las jugadas del historial son **el mismo** tablero.

#### Gheco sugiere
Sin la copia, `nuevas` no es un arreglo nuevo: es **otro nombre** para `casillas`, el tablero del historial. Cambiar `nuevas` cambia ese tablero, y el historial termina guardando el mismo arreglo una y otra vez. Copiá, como en S01-N01:

```tsx
const nuevas = casillas.slice();
```

#### Desafío
Devolvé la copia a `tocar`.

#### Pasos
1. Tocá **Ejecutar**: se juegan tres fichas y se vuelve a la jugada 1.
2. En `tocar`, cambiá `const nuevas = casillas;` por la línea de arriba.
3. Tocá **Ejecutar**.

#### Archivos
tablero.css
```css
.tablero { display: grid; grid-template-columns: repeat(3, 64px); gap: 6px; }
.casilla { width: 64px; height: 64px; font: bold 32px system-ui; background: #0b0f1a; color: #22d3ee; border: 2px solid #334155; border-radius: 8px; }
.casilla.o { color: #f472b6; }
.casilla.ganadora { border-color: #facc15; box-shadow: 0 0 12px #facc15; }
.turno { font: 600 18px system-ui; }
.jugadas button[aria-current] { font-weight: bold; }
```

#### Eventos
```
click .tablero .casilla:nth-child(1)
click .tablero .casilla:nth-child(5)
click .tablero .casilla:nth-child(9)
click .jugadas li:nth-child(2) button
```

#### Estado
```
.tablero .casilla:nth-child(1)
.tablero .casilla:nth-child(5)
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;
type Resultado = { ficha: 'X' | 'O'; linea: number[] } | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function calcularGanador(casillas: Ficha[]): Resultado {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    const ficha = casillas[a];
    if (ficha && ficha === casillas[b] && ficha === casillas[c]) return { ficha, linea };
  }
  return null;
}

function Casilla({ numero, valor, ganadora, alTocar }: { numero: number; valor: Ficha; ganadora: boolean; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''} ${ganadora ? 'ganadora' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

function Tablero({ casillas, alJugar }: { casillas: Ficha[]; alJugar: (nuevas: Ficha[]) => void }) {
  const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;
  const resultado = calcularGanador(casillas);
  const lleno = casillas.every((c) => c !== null);
  const estado = resultado ? `Ganó ${resultado.ficha}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || resultado) return;
    const nuevas = casillas;   // el Glitch sacó la copia
    nuevas[i] = turnoDeX ? 'X' : 'O';
    alJugar(nuevas);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} ganadora={resultado?.linea.includes(i) ?? false} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}

function cargar(): Ficha[][] {
  const guardado = localStorage.getItem('partida');
  return guardado ? JSON.parse(guardado) : [Array(9).fill(null)];
}

export default function Juego() {
  const [historial, setHistorial] = useState<Ficha[][]>(cargar);   // lee lo guardado una sola vez, al empezar
  const [paso, setPaso] = useState(() => historial.length - 1);
  const [marcador, setMarcador] = useState({ X: 0, O: 0 });
  const casillas = historial[paso];

  useEffect(() => {
    localStorage.setItem('partida', JSON.stringify(historial));
  }, [historial]);

  function jugar(nuevas: Ficha[]) {
    const nuevo = [...historial.slice(0, paso + 1), nuevas];
    setHistorial(nuevo);
    setPaso(nuevo.length - 1);
    const r = calcularGanador(nuevas);
    if (r) setMarcador((m) => ({ ...m, [r.ficha]: m[r.ficha] + 1 }));   // se cuenta al ganar, en el evento
  }

  function revancha() {
    setHistorial([Array(9).fill(null)]);
    setPaso(0);
  }

  function descripcion(n: number) {
    if (n === 0) return 'el inicio';
    const i = historial[n].findIndex((c, j) => c !== historial[n - 1][j]);
    return `la jugada ${n} (${historial[n][i]} en la casilla ${i + 1})`;
  }

  return (
    <div className="juego">
      <p className="marcador">X {marcador.X} · O {marcador.O}</p>
      <Tablero casillas={casillas} alJugar={jugar} />
      <button onClick={revancha}>Revancha</button>
      <ol className="jugadas">
        {historial.map((_, n) => (
          <li key={n}>
            {n === paso
              ? <button aria-current="step" disabled>Estás en {descripcion(n)}</button>
              : <button onClick={() => setPaso(n)}>Ver {descripcion(n)}</button>}
          </li>
        ))}
      </ol>
    </div>
  );
}
```

#### Salida esperada
```
── Estado ──
.tablero .casilla:nth-child(1): X
.tablero .casilla:nth-child(5): (vacío)
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;
type Resultado = { ficha: 'X' | 'O'; linea: number[] } | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function calcularGanador(casillas: Ficha[]): Resultado {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    const ficha = casillas[a];
    if (ficha && ficha === casillas[b] && ficha === casillas[c]) return { ficha, linea };
  }
  return null;
}

function Casilla({ numero, valor, ganadora, alTocar }: { numero: number; valor: Ficha; ganadora: boolean; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''} ${ganadora ? 'ganadora' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

function Tablero({ casillas, alJugar }: { casillas: Ficha[]; alJugar: (nuevas: Ficha[]) => void }) {
  const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;
  const resultado = calcularGanador(casillas);
  const lleno = casillas.every((c) => c !== null);
  const estado = resultado ? `Ganó ${resultado.ficha}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || resultado) return;
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    alJugar(nuevas);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} ganadora={resultado?.linea.includes(i) ?? false} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}

function cargar(): Ficha[][] {
  const guardado = localStorage.getItem('partida');
  return guardado ? JSON.parse(guardado) : [Array(9).fill(null)];
}

export default function Juego() {
  const [historial, setHistorial] = useState<Ficha[][]>(cargar);   // lee lo guardado una sola vez, al empezar
  const [paso, setPaso] = useState(() => historial.length - 1);
  const [marcador, setMarcador] = useState({ X: 0, O: 0 });
  const casillas = historial[paso];

  useEffect(() => {
    localStorage.setItem('partida', JSON.stringify(historial));
  }, [historial]);

  function jugar(nuevas: Ficha[]) {
    const nuevo = [...historial.slice(0, paso + 1), nuevas];
    setHistorial(nuevo);
    setPaso(nuevo.length - 1);
    const r = calcularGanador(nuevas);
    if (r) setMarcador((m) => ({ ...m, [r.ficha]: m[r.ficha] + 1 }));   // se cuenta al ganar, en el evento
  }

  function revancha() {
    setHistorial([Array(9).fill(null)]);
    setPaso(0);
  }

  function descripcion(n: number) {
    if (n === 0) return 'el inicio';
    const i = historial[n].findIndex((c, j) => c !== historial[n - 1][j]);
    return `la jugada ${n} (${historial[n][i]} en la casilla ${i + 1})`;
  }

  return (
    <div className="juego">
      <p className="marcador">X {marcador.X} · O {marcador.O}</p>
      <Tablero casillas={casillas} alJugar={jugar} />
      <button onClick={revancha}>Revancha</button>
      <ol className="jugadas">
        {historial.map((_, n) => (
          <li key={n}>
            {n === paso
              ? <button aria-current="step" disabled>Estás en {descripcion(n)}</button>
              : <button onClick={() => setPaso(n)}>Ver {descripcion(n)}</button>}
          </li>
        ))}
      </ol>
    </div>
  );
}
```

#### Al superarla
La jugada 1 vuelve a ser la jugada 1: una sola X. El Glitch parpadea, furioso, y pierde un píxel.

#### Imagen
- El tablero de carteles con tres jugadas encimadas, como fotos que se pisan; en la esquina, el Glitch (una criatura de píxeles corridos que parpadea, con el contorno duplicado como una imagen mal impresa).
- Arcadia (mujer de unos 35, pelo rojizo en rodete, auriculares gamer al cuello, mono mostaza cerrado con chaleco negro de bolsillos llenos de fichas, un cubo de colores que brilla) con la mano en el cubo de colores; un orco de estática.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S01-N04-P2 · El ganador que no se va

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Tomi, el Glitch
carta: Truco 2 | el Glitch guardó al ganador en un estado · al volver atrás, sigue diciendo Ganó X · calculalo
recompensa: xp 10, oro 10
```

#### Escena
El segundo truco: X gana, y Tomi vuelve a la jugada 2 para ver qué pasó. El cartel sigue diciendo *Ganó X*, y no deja jugar.

#### Gheco sugiere
El Glitch guardó el resultado en un **estado** de `Tablero`: se cambia al ganar y nunca más. Pero el tablero que se ve cambió. Calculalo con las casillas, como en S01-N02:

```tsx
const resultado = calcularGanador(casillas);
```

Y borrá las dos líneas de `tocar` que lo guardaban.

#### Desafío
Calculá el resultado en vez de guardarlo.

#### Pasos
1. Tocá **Ejecutar**: X gana y se vuelve a la jugada 2.
2. Cambiá el estado `resultado` por la línea de arriba.
3. Borrá `const r = …` y `if (r) setResultado(r);` de `tocar`.
4. Tocá **Ejecutar**.

#### Archivos
tablero.css
```css
.tablero { display: grid; grid-template-columns: repeat(3, 64px); gap: 6px; }
.casilla { width: 64px; height: 64px; font: bold 32px system-ui; background: #0b0f1a; color: #22d3ee; border: 2px solid #334155; border-radius: 8px; }
.casilla.o { color: #f472b6; }
.casilla.ganadora { border-color: #facc15; box-shadow: 0 0 12px #facc15; }
.turno { font: 600 18px system-ui; }
.jugadas button[aria-current] { font-weight: bold; }
```

#### Eventos
```
click .tablero .casilla:nth-child(1)
click .tablero .casilla:nth-child(2)
click .tablero .casilla:nth-child(5)
click .tablero .casilla:nth-child(3)
click .tablero .casilla:nth-child(9)
click .jugadas li:nth-child(3) button
```

#### Estado
```
.turno
.ganadora #
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;
type Resultado = { ficha: 'X' | 'O'; linea: number[] } | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function calcularGanador(casillas: Ficha[]): Resultado {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    const ficha = casillas[a];
    if (ficha && ficha === casillas[b] && ficha === casillas[c]) return { ficha, linea };
  }
  return null;
}

function Casilla({ numero, valor, ganadora, alTocar }: { numero: number; valor: Ficha; ganadora: boolean; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''} ${ganadora ? 'ganadora' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

function Tablero({ casillas, alJugar }: { casillas: Ficha[]; alJugar: (nuevas: Ficha[]) => void }) {
  const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;
  const [resultado, setResultado] = useState<Resultado>(null);   // el Glitch lo guardó aparte
  const lleno = casillas.every((c) => c !== null);
  const estado = resultado ? `Ganó ${resultado.ficha}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || resultado) return;
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    alJugar(nuevas);
    const r = calcularGanador(nuevas);
    if (r) setResultado(r);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} ganadora={resultado?.linea.includes(i) ?? false} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}

function cargar(): Ficha[][] {
  const guardado = localStorage.getItem('partida');
  return guardado ? JSON.parse(guardado) : [Array(9).fill(null)];
}

export default function Juego() {
  const [historial, setHistorial] = useState<Ficha[][]>(cargar);   // lee lo guardado una sola vez, al empezar
  const [paso, setPaso] = useState(() => historial.length - 1);
  const [marcador, setMarcador] = useState({ X: 0, O: 0 });
  const casillas = historial[paso];

  useEffect(() => {
    localStorage.setItem('partida', JSON.stringify(historial));
  }, [historial]);

  function jugar(nuevas: Ficha[]) {
    const nuevo = [...historial.slice(0, paso + 1), nuevas];
    setHistorial(nuevo);
    setPaso(nuevo.length - 1);
    const r = calcularGanador(nuevas);
    if (r) setMarcador((m) => ({ ...m, [r.ficha]: m[r.ficha] + 1 }));   // se cuenta al ganar, en el evento
  }

  function revancha() {
    setHistorial([Array(9).fill(null)]);
    setPaso(0);
  }

  function descripcion(n: number) {
    if (n === 0) return 'el inicio';
    const i = historial[n].findIndex((c, j) => c !== historial[n - 1][j]);
    return `la jugada ${n} (${historial[n][i]} en la casilla ${i + 1})`;
  }

  return (
    <div className="juego">
      <p className="marcador">X {marcador.X} · O {marcador.O}</p>
      <Tablero casillas={casillas} alJugar={jugar} />
      <button onClick={revancha}>Revancha</button>
      <ol className="jugadas">
        {historial.map((_, n) => (
          <li key={n}>
            {n === paso
              ? <button aria-current="step" disabled>Estás en {descripcion(n)}</button>
              : <button onClick={() => setPaso(n)}>Ver {descripcion(n)}</button>}
          </li>
        ))}
      </ol>
    </div>
  );
}
```

#### Salida esperada
```
── Estado ──
.turno: Turno de X
.ganadora #: 0
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;
type Resultado = { ficha: 'X' | 'O'; linea: number[] } | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function calcularGanador(casillas: Ficha[]): Resultado {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    const ficha = casillas[a];
    if (ficha && ficha === casillas[b] && ficha === casillas[c]) return { ficha, linea };
  }
  return null;
}

function Casilla({ numero, valor, ganadora, alTocar }: { numero: number; valor: Ficha; ganadora: boolean; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''} ${ganadora ? 'ganadora' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

function Tablero({ casillas, alJugar }: { casillas: Ficha[]; alJugar: (nuevas: Ficha[]) => void }) {
  const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;
  const resultado = calcularGanador(casillas);
  const lleno = casillas.every((c) => c !== null);
  const estado = resultado ? `Ganó ${resultado.ficha}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || resultado) return;
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    alJugar(nuevas);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} ganadora={resultado?.linea.includes(i) ?? false} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}

function cargar(): Ficha[][] {
  const guardado = localStorage.getItem('partida');
  return guardado ? JSON.parse(guardado) : [Array(9).fill(null)];
}

export default function Juego() {
  const [historial, setHistorial] = useState<Ficha[][]>(cargar);   // lee lo guardado una sola vez, al empezar
  const [paso, setPaso] = useState(() => historial.length - 1);
  const [marcador, setMarcador] = useState({ X: 0, O: 0 });
  const casillas = historial[paso];

  useEffect(() => {
    localStorage.setItem('partida', JSON.stringify(historial));
  }, [historial]);

  function jugar(nuevas: Ficha[]) {
    const nuevo = [...historial.slice(0, paso + 1), nuevas];
    setHistorial(nuevo);
    setPaso(nuevo.length - 1);
    const r = calcularGanador(nuevas);
    if (r) setMarcador((m) => ({ ...m, [r.ficha]: m[r.ficha] + 1 }));   // se cuenta al ganar, en el evento
  }

  function revancha() {
    setHistorial([Array(9).fill(null)]);
    setPaso(0);
  }

  function descripcion(n: number) {
    if (n === 0) return 'el inicio';
    const i = historial[n].findIndex((c, j) => c !== historial[n - 1][j]);
    return `la jugada ${n} (${historial[n][i]} en la casilla ${i + 1})`;
  }

  return (
    <div className="juego">
      <p className="marcador">X {marcador.X} · O {marcador.O}</p>
      <Tablero casillas={casillas} alJugar={jugar} />
      <button onClick={revancha}>Revancha</button>
      <ol className="jugadas">
        {historial.map((_, n) => (
          <li key={n}>
            {n === paso
              ? <button aria-current="step" disabled>Estás en {descripcion(n)}</button>
              : <button onClick={() => setPaso(n)}>Ver {descripcion(n)}</button>}
          </li>
        ))}
      </ol>
    </div>
  );
}
```

#### Al superarla
En la jugada 2, el cartel dice *Turno de X*, y la línea ya no brilla. El Glitch se parte en dos y se vuelve a juntar, más chico.

#### Imagen
- el Glitch (una criatura de píxeles corridos que parpadea, con el contorno duplicado como una imagen mal impresa), partiéndose en dos; el cartel de arriba cambia de *Ganó X* a *Turno de X*.
- Tomi (chico de 11, buzo celeste con capucha y auriculares) mira la lista de jugadas.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S01-N04-P3 · La partida que se borra

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Bru, el Glitch
criatura: ogre
carta: Truco 3 | el efecto que guarda corre antes que el que lee · lo guardado se pisa · useState(cargar) lo lee una vez, al empezar
recompensa: xp 10, oro 10
```

#### Escena
El tercer truco: Bru dejó una partida a medias, guardada en el navegador. La abre otra vez… y el tablero arranca vacío. La partida guardada se borró.

#### Gheco sugiere
Los efectos corren **en orden**, después del primer dibujo. El que guarda va primero: guarda el tablero vacío **encima** de la partida, y el que lee encuentra… el vacío. En vez de leer en un efecto, leé al **crear** el estado: si a `useState` le das una **función** (sin llamarla, sin paréntesis), React la usa una sola vez, al empezar (R03-N01):

```tsx
const [historial, setHistorial] = useState<Ficha[][]>(cargar);
const [paso, setPaso] = useState(() => historial.length - 1);
```

Y borrá el efecto que lee.

#### Desafío
Hacé que la partida guardada se cargue al empezar.

#### Pasos
1. Tocá **Ejecutar**: el tablero arranca vacío.
2. Cambiá los dos `useState` del historial y del paso por los de arriba.
3. Borrá el `useEffect` que llama a `cargar()`.
4. Tocá **Ejecutar**.

#### Archivos
tablero.css
```css
.tablero { display: grid; grid-template-columns: repeat(3, 64px); gap: 6px; }
.casilla { width: 64px; height: 64px; font: bold 32px system-ui; background: #0b0f1a; color: #22d3ee; border: 2px solid #334155; border-radius: 8px; }
.casilla.o { color: #f472b6; }
.casilla.ganadora { border-color: #facc15; box-shadow: 0 0 12px #facc15; }
.turno { font: 600 18px system-ui; }
.jugadas button[aria-current] { font-weight: bold; }
```

#### Almacenamiento
```
local partida = [[null,null,null,null,null,null,null,null,null],["X",null,null,null,null,null,null,null,null],["X",null,null,null,"O",null,null,null,null]]
```

#### Estado
```
.tablero .casilla:nth-child(1)
.tablero .casilla:nth-child(5)
.jugadas li #
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;
type Resultado = { ficha: 'X' | 'O'; linea: number[] } | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function calcularGanador(casillas: Ficha[]): Resultado {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    const ficha = casillas[a];
    if (ficha && ficha === casillas[b] && ficha === casillas[c]) return { ficha, linea };
  }
  return null;
}

function Casilla({ numero, valor, ganadora, alTocar }: { numero: number; valor: Ficha; ganadora: boolean; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''} ${ganadora ? 'ganadora' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

function Tablero({ casillas, alJugar }: { casillas: Ficha[]; alJugar: (nuevas: Ficha[]) => void }) {
  const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;
  const resultado = calcularGanador(casillas);
  const lleno = casillas.every((c) => c !== null);
  const estado = resultado ? `Ganó ${resultado.ficha}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || resultado) return;
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    alJugar(nuevas);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} ganadora={resultado?.linea.includes(i) ?? false} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}

function cargar(): Ficha[][] {
  const guardado = localStorage.getItem('partida');
  return guardado ? JSON.parse(guardado) : [Array(9).fill(null)];
}

export default function Juego() {
  const [historial, setHistorial] = useState<Ficha[][]>([Array(9).fill(null)]);
  const [paso, setPaso] = useState(0);
  const [marcador, setMarcador] = useState({ X: 0, O: 0 });
  const casillas = historial[paso];

  useEffect(() => {
    localStorage.setItem('partida', JSON.stringify(historial));
  }, [historial]);

  useEffect(() => {
    const guardado = cargar();
    setHistorial(guardado);
    setPaso(guardado.length - 1);
  }, []);

  function jugar(nuevas: Ficha[]) {
    const nuevo = [...historial.slice(0, paso + 1), nuevas];
    setHistorial(nuevo);
    setPaso(nuevo.length - 1);
    const r = calcularGanador(nuevas);
    if (r) setMarcador((m) => ({ ...m, [r.ficha]: m[r.ficha] + 1 }));   // se cuenta al ganar, en el evento
  }

  function revancha() {
    setHistorial([Array(9).fill(null)]);
    setPaso(0);
  }

  function descripcion(n: number) {
    if (n === 0) return 'el inicio';
    const i = historial[n].findIndex((c, j) => c !== historial[n - 1][j]);
    return `la jugada ${n} (${historial[n][i]} en la casilla ${i + 1})`;
  }

  return (
    <div className="juego">
      <p className="marcador">X {marcador.X} · O {marcador.O}</p>
      <Tablero casillas={casillas} alJugar={jugar} />
      <button onClick={revancha}>Revancha</button>
      <ol className="jugadas">
        {historial.map((_, n) => (
          <li key={n}>
            {n === paso
              ? <button aria-current="step" disabled>Estás en {descripcion(n)}</button>
              : <button onClick={() => setPaso(n)}>Ver {descripcion(n)}</button>}
          </li>
        ))}
      </ol>
    </div>
  );
}
```

#### Salida esperada
```
── Estado ──
.tablero .casilla:nth-child(1): X
.tablero .casilla:nth-child(5): O
.jugadas li #: 3
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;
type Resultado = { ficha: 'X' | 'O'; linea: number[] } | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function calcularGanador(casillas: Ficha[]): Resultado {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    const ficha = casillas[a];
    if (ficha && ficha === casillas[b] && ficha === casillas[c]) return { ficha, linea };
  }
  return null;
}

function Casilla({ numero, valor, ganadora, alTocar }: { numero: number; valor: Ficha; ganadora: boolean; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''} ${ganadora ? 'ganadora' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

function Tablero({ casillas, alJugar }: { casillas: Ficha[]; alJugar: (nuevas: Ficha[]) => void }) {
  const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;
  const resultado = calcularGanador(casillas);
  const lleno = casillas.every((c) => c !== null);
  const estado = resultado ? `Ganó ${resultado.ficha}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || resultado) return;
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    alJugar(nuevas);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} ganadora={resultado?.linea.includes(i) ?? false} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}

function cargar(): Ficha[][] {
  const guardado = localStorage.getItem('partida');
  return guardado ? JSON.parse(guardado) : [Array(9).fill(null)];
}

export default function Juego() {
  const [historial, setHistorial] = useState<Ficha[][]>(cargar);   // lee lo guardado una sola vez, al empezar
  const [paso, setPaso] = useState(() => historial.length - 1);
  const [marcador, setMarcador] = useState({ X: 0, O: 0 });
  const casillas = historial[paso];

  useEffect(() => {
    localStorage.setItem('partida', JSON.stringify(historial));
  }, [historial]);

  function jugar(nuevas: Ficha[]) {
    const nuevo = [...historial.slice(0, paso + 1), nuevas];
    setHistorial(nuevo);
    setPaso(nuevo.length - 1);
    const r = calcularGanador(nuevas);
    if (r) setMarcador((m) => ({ ...m, [r.ficha]: m[r.ficha] + 1 }));   // se cuenta al ganar, en el evento
  }

  function revancha() {
    setHistorial([Array(9).fill(null)]);
    setPaso(0);
  }

  function descripcion(n: number) {
    if (n === 0) return 'el inicio';
    const i = historial[n].findIndex((c, j) => c !== historial[n - 1][j]);
    return `la jugada ${n} (${historial[n][i]} en la casilla ${i + 1})`;
  }

  return (
    <div className="juego">
      <p className="marcador">X {marcador.X} · O {marcador.O}</p>
      <Tablero casillas={casillas} alJugar={jugar} />
      <button onClick={revancha}>Revancha</button>
      <ol className="jugadas">
        {historial.map((_, n) => (
          <li key={n}>
            {n === paso
              ? <button aria-current="step" disabled>Estás en {descripcion(n)}</button>
              : <button onClick={() => setPaso(n)}>Ver {descripcion(n)}</button>}
          </li>
        ))}
      </ol>
    </div>
  );
}
```

#### Al superarla
La partida de Bru aparece donde la dejó: una X en la esquina, una O en el medio. —¡Mi O! —grita—. ¡Sigue ahí!

#### Imagen
- Bru (chico de 8, campera amarilla y una linterna de juguete) abraza el tablero de carteles, donde vuelven a encenderse una X y una O.
- el Glitch (una criatura de píxeles corridos que parpadea, con el contorno duplicado como una imagen mal impresa) se encoge; un ogro de estática con una goma de borrar.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S01-N04-P4 · Las casillas mudas

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Amancio, el Glitch
carta: Truco 4 | el Glitch cambió los botones por div · con el teclado no se llega · un botón de verdad
recompensa: xp 15, monedas 5
```

#### Escena
El cuarto truco: Amancio quiere jugar con el teclado, como siempre. Aprieta Tab… y el foco salta el tablero entero.

#### Gheco sugiere
El Glitch cambió las casillas por `<div>`. Se pueden tocar con el mouse, pero un `<div>` **no** recibe el foco ni responde a Enter (R05-N06). Volvé a un `<button>`, que lo hace solo:

```tsx
<button className={…} aria-label={…} onClick={alTocar}>
  {valor}
</button>
```

#### Desafío
Devolvé las casillas a botones.

#### Pasos
1. En `Casilla`, cambiá `<div` por `<button` y `</div>` por `</button>`.
2. Tocá **Ejecutar**.

#### Archivos
tablero.css
```css
.tablero { display: grid; grid-template-columns: repeat(3, 64px); gap: 6px; }
.casilla { width: 64px; height: 64px; font: bold 32px system-ui; background: #0b0f1a; color: #22d3ee; border: 2px solid #334155; border-radius: 8px; }
.casilla.o { color: #f472b6; }
.casilla.ganadora { border-color: #facc15; box-shadow: 0 0 12px #facc15; }
.turno { font: 600 18px system-ui; }
.jugadas button[aria-current] { font-weight: bold; }
```

#### Eventos
```
click .tablero .casilla:nth-child(5)
```

#### Estado
```
.tablero button #
.tablero .casilla:nth-child(5)
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;
type Resultado = { ficha: 'X' | 'O'; linea: number[] } | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function calcularGanador(casillas: Ficha[]): Resultado {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    const ficha = casillas[a];
    if (ficha && ficha === casillas[b] && ficha === casillas[c]) return { ficha, linea };
  }
  return null;
}

function Casilla({ numero, valor, ganadora, alTocar }: { numero: number; valor: Ficha; ganadora: boolean; alTocar: () => void }) {
  return (
    <div className={`casilla ${valor === 'O' ? 'o' : ''} ${ganadora ? 'ganadora' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </div>
  );
}

function Tablero({ casillas, alJugar }: { casillas: Ficha[]; alJugar: (nuevas: Ficha[]) => void }) {
  const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;
  const resultado = calcularGanador(casillas);
  const lleno = casillas.every((c) => c !== null);
  const estado = resultado ? `Ganó ${resultado.ficha}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || resultado) return;
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    alJugar(nuevas);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} ganadora={resultado?.linea.includes(i) ?? false} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}

function cargar(): Ficha[][] {
  const guardado = localStorage.getItem('partida');
  return guardado ? JSON.parse(guardado) : [Array(9).fill(null)];
}

export default function Juego() {
  const [historial, setHistorial] = useState<Ficha[][]>(cargar);   // lee lo guardado una sola vez, al empezar
  const [paso, setPaso] = useState(() => historial.length - 1);
  const [marcador, setMarcador] = useState({ X: 0, O: 0 });
  const casillas = historial[paso];

  useEffect(() => {
    localStorage.setItem('partida', JSON.stringify(historial));
  }, [historial]);

  function jugar(nuevas: Ficha[]) {
    const nuevo = [...historial.slice(0, paso + 1), nuevas];
    setHistorial(nuevo);
    setPaso(nuevo.length - 1);
    const r = calcularGanador(nuevas);
    if (r) setMarcador((m) => ({ ...m, [r.ficha]: m[r.ficha] + 1 }));   // se cuenta al ganar, en el evento
  }

  function revancha() {
    setHistorial([Array(9).fill(null)]);
    setPaso(0);
  }

  function descripcion(n: number) {
    if (n === 0) return 'el inicio';
    const i = historial[n].findIndex((c, j) => c !== historial[n - 1][j]);
    return `la jugada ${n} (${historial[n][i]} en la casilla ${i + 1})`;
  }

  return (
    <div className="juego">
      <p className="marcador">X {marcador.X} · O {marcador.O}</p>
      <Tablero casillas={casillas} alJugar={jugar} />
      <button onClick={revancha}>Revancha</button>
      <ol className="jugadas">
        {historial.map((_, n) => (
          <li key={n}>
            {n === paso
              ? <button aria-current="step" disabled>Estás en {descripcion(n)}</button>
              : <button onClick={() => setPaso(n)}>Ver {descripcion(n)}</button>}
          </li>
        ))}
      </ol>
    </div>
  );
}
```

#### Salida esperada
```
── Estado ──
.tablero button #: 9
.tablero .casilla:nth-child(5): X
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;
type Resultado = { ficha: 'X' | 'O'; linea: number[] } | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function calcularGanador(casillas: Ficha[]): Resultado {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    const ficha = casillas[a];
    if (ficha && ficha === casillas[b] && ficha === casillas[c]) return { ficha, linea };
  }
  return null;
}

function Casilla({ numero, valor, ganadora, alTocar }: { numero: number; valor: Ficha; ganadora: boolean; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''} ${ganadora ? 'ganadora' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

function Tablero({ casillas, alJugar }: { casillas: Ficha[]; alJugar: (nuevas: Ficha[]) => void }) {
  const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;
  const resultado = calcularGanador(casillas);
  const lleno = casillas.every((c) => c !== null);
  const estado = resultado ? `Ganó ${resultado.ficha}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || resultado) return;
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    alJugar(nuevas);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} ganadora={resultado?.linea.includes(i) ?? false} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}

function cargar(): Ficha[][] {
  const guardado = localStorage.getItem('partida');
  return guardado ? JSON.parse(guardado) : [Array(9).fill(null)];
}

export default function Juego() {
  const [historial, setHistorial] = useState<Ficha[][]>(cargar);   // lee lo guardado una sola vez, al empezar
  const [paso, setPaso] = useState(() => historial.length - 1);
  const [marcador, setMarcador] = useState({ X: 0, O: 0 });
  const casillas = historial[paso];

  useEffect(() => {
    localStorage.setItem('partida', JSON.stringify(historial));
  }, [historial]);

  function jugar(nuevas: Ficha[]) {
    const nuevo = [...historial.slice(0, paso + 1), nuevas];
    setHistorial(nuevo);
    setPaso(nuevo.length - 1);
    const r = calcularGanador(nuevas);
    if (r) setMarcador((m) => ({ ...m, [r.ficha]: m[r.ficha] + 1 }));   // se cuenta al ganar, en el evento
  }

  function revancha() {
    setHistorial([Array(9).fill(null)]);
    setPaso(0);
  }

  function descripcion(n: number) {
    if (n === 0) return 'el inicio';
    const i = historial[n].findIndex((c, j) => c !== historial[n - 1][j]);
    return `la jugada ${n} (${historial[n][i]} en la casilla ${i + 1})`;
  }

  return (
    <div className="juego">
      <p className="marcador">X {marcador.X} · O {marcador.O}</p>
      <Tablero casillas={casillas} alJugar={jugar} />
      <button onClick={revancha}>Revancha</button>
      <ol className="jugadas">
        {historial.map((_, n) => (
          <li key={n}>
            {n === paso
              ? <button aria-current="step" disabled>Estás en {descripcion(n)}</button>
              : <button onClick={() => setPaso(n)}>Ver {descripcion(n)}</button>}
          </li>
        ))}
      </ol>
    </div>
  );
}
```

#### Al superarla
Amancio recorre el tablero con Tab: *Casilla 1: vacía, Casilla 2: vacía…* y juega. Al Glitch se le apaga medio cuerpo.

#### Imagen
- Amancio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) con la mano en un teclado de luz; un aro de foco cian recorre las casillas.
- el Glitch (una criatura de píxeles corridos que parpadea, con el contorno duplicado como una imagen mal impresa), a medio apagar.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S01-N04-P5 · El marcador que cuenta de más

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Arcadia, Tomi, Bru, Lía, el Glitch
criatura: dragon
carta: El Glitch | contar en un efecto cuenta cada vez que se vuelve a ver · se cuenta en el evento, al ganar · si se puede, sin efecto
recompensa: xp 50, oro 50, monedas 1
item: Píxel del Glitch
```

#### Escena
El último truco, el más grande: el marcador. Tomi gana una vez, vuelve a mirar la partida… y el marcador le suma **otra** victoria. Cada vez que alguien mira la jugada ganadora, cuenta de nuevo.

#### Gheco sugiere
El Glitch cuenta en un **efecto** que corre cada vez que cambia `paso`: volver a ver la jugada ganadora es «ganar» otra vez. Una victoria pasa **una** vez, cuando alguien juega: contala en `jugar`, que es el **evento** (R03-N01: si algo pasa por una acción, va en el evento, no en un efecto):

```tsx
const r = calcularGanador(nuevas);
if (r) setMarcador((m) => ({ ...m, [r.ficha]: m[r.ficha] + 1 }));
```

`[r.ficha]:` usa el valor de `r.ficha` (`'X'` u `'O'`) como nombre de la propiedad. Y borrá el efecto y `ganador`.

#### Desafío
Contá las victorias en el evento.

#### Pasos
1. Tocá **Ejecutar**: X gana, se mira la jugada 2, se vuelve a la 5 y se juega la revancha.
2. Agregá las dos líneas de arriba al final de `jugar`.
3. Borrá el `useEffect` del marcador y la línea de `ganador`.
4. Tocá **Ejecutar**.

#### Archivos
tablero.css
```css
.tablero { display: grid; grid-template-columns: repeat(3, 64px); gap: 6px; }
.casilla { width: 64px; height: 64px; font: bold 32px system-ui; background: #0b0f1a; color: #22d3ee; border: 2px solid #334155; border-radius: 8px; }
.casilla.o { color: #f472b6; }
.casilla.ganadora { border-color: #facc15; box-shadow: 0 0 12px #facc15; }
.turno { font: 600 18px system-ui; }
.jugadas button[aria-current] { font-weight: bold; }
```

#### Eventos
```
click .tablero .casilla:nth-child(1)
click .tablero .casilla:nth-child(2)
click .tablero .casilla:nth-child(5)
click .tablero .casilla:nth-child(3)
click .tablero .casilla:nth-child(9)
click .jugadas li:nth-child(3) button
click .jugadas li:nth-child(6) button
click button "Revancha"
```

#### Estado
```
.marcador
.jugadas li #
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;
type Resultado = { ficha: 'X' | 'O'; linea: number[] } | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function calcularGanador(casillas: Ficha[]): Resultado {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    const ficha = casillas[a];
    if (ficha && ficha === casillas[b] && ficha === casillas[c]) return { ficha, linea };
  }
  return null;
}

function Casilla({ numero, valor, ganadora, alTocar }: { numero: number; valor: Ficha; ganadora: boolean; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''} ${ganadora ? 'ganadora' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

function Tablero({ casillas, alJugar }: { casillas: Ficha[]; alJugar: (nuevas: Ficha[]) => void }) {
  const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;
  const resultado = calcularGanador(casillas);
  const lleno = casillas.every((c) => c !== null);
  const estado = resultado ? `Ganó ${resultado.ficha}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || resultado) return;
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    alJugar(nuevas);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} ganadora={resultado?.linea.includes(i) ?? false} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}

function cargar(): Ficha[][] {
  const guardado = localStorage.getItem('partida');
  return guardado ? JSON.parse(guardado) : [Array(9).fill(null)];
}

export default function Juego() {
  const [historial, setHistorial] = useState<Ficha[][]>(cargar);   // lee lo guardado una sola vez, al empezar
  const [paso, setPaso] = useState(() => historial.length - 1);
  const [marcador, setMarcador] = useState({ X: 0, O: 0 });
  const casillas = historial[paso];
  const ganador = calcularGanador(casillas)?.ficha;

  useEffect(() => {
    localStorage.setItem('partida', JSON.stringify(historial));
  }, [historial]);

  useEffect(() => {
    if (ganador) setMarcador((m) => ({ ...m, [ganador]: m[ganador] + 1 }));
  }, [paso]);

  function jugar(nuevas: Ficha[]) {
    const nuevo = [...historial.slice(0, paso + 1), nuevas];
    setHistorial(nuevo);
    setPaso(nuevo.length - 1);
  }

  function revancha() {
    setHistorial([Array(9).fill(null)]);
    setPaso(0);
  }

  function descripcion(n: number) {
    if (n === 0) return 'el inicio';
    const i = historial[n].findIndex((c, j) => c !== historial[n - 1][j]);
    return `la jugada ${n} (${historial[n][i]} en la casilla ${i + 1})`;
  }

  return (
    <div className="juego">
      <p className="marcador">X {marcador.X} · O {marcador.O}</p>
      <Tablero casillas={casillas} alJugar={jugar} />
      <button onClick={revancha}>Revancha</button>
      <ol className="jugadas">
        {historial.map((_, n) => (
          <li key={n}>
            {n === paso
              ? <button aria-current="step" disabled>Estás en {descripcion(n)}</button>
              : <button onClick={() => setPaso(n)}>Ver {descripcion(n)}</button>}
          </li>
        ))}
      </ol>
    </div>
  );
}
```

#### Salida esperada
```
── Estado ──
.marcador: X 1 · O 0
.jugadas li #: 1
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import './tablero.css';

type Ficha = 'X' | 'O' | null;
type Resultado = { ficha: 'X' | 'O'; linea: number[] } | null;

const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function calcularGanador(casillas: Ficha[]): Resultado {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    const ficha = casillas[a];
    if (ficha && ficha === casillas[b] && ficha === casillas[c]) return { ficha, linea };
  }
  return null;
}

function Casilla({ numero, valor, ganadora, alTocar }: { numero: number; valor: Ficha; ganadora: boolean; alTocar: () => void }) {
  return (
    <button className={`casilla ${valor === 'O' ? 'o' : ''} ${ganadora ? 'ganadora' : ''}`} aria-label={`Casilla ${numero}: ${valor ?? 'vacía'}`} onClick={alTocar}>
      {valor}
    </button>
  );
}

function Tablero({ casillas, alJugar }: { casillas: Ficha[]; alJugar: (nuevas: Ficha[]) => void }) {
  const turnoDeX = casillas.filter((c) => c !== null).length % 2 === 0;
  const resultado = calcularGanador(casillas);
  const lleno = casillas.every((c) => c !== null);
  const estado = resultado ? `Ganó ${resultado.ficha}` : lleno ? 'Empate' : `Turno de ${turnoDeX ? 'X' : 'O'}`;

  function tocar(i: number) {
    if (casillas[i] || resultado) return;
    const nuevas = casillas.slice();
    nuevas[i] = turnoDeX ? 'X' : 'O';
    alJugar(nuevas);
  }

  return (
    <>
      <p className="turno" role="status">{estado}</p>
      <div className="tablero">
        {casillas.map((valor, i) => (
          <Casilla key={i} numero={i + 1} valor={valor} ganadora={resultado?.linea.includes(i) ?? false} alTocar={() => tocar(i)} />
        ))}
      </div>
    </>
  );
}

function cargar(): Ficha[][] {
  const guardado = localStorage.getItem('partida');
  return guardado ? JSON.parse(guardado) : [Array(9).fill(null)];
}

export default function Juego() {
  const [historial, setHistorial] = useState<Ficha[][]>(cargar);   // lee lo guardado una sola vez, al empezar
  const [paso, setPaso] = useState(() => historial.length - 1);
  const [marcador, setMarcador] = useState({ X: 0, O: 0 });
  const casillas = historial[paso];

  useEffect(() => {
    localStorage.setItem('partida', JSON.stringify(historial));
  }, [historial]);

  function jugar(nuevas: Ficha[]) {
    const nuevo = [...historial.slice(0, paso + 1), nuevas];
    setHistorial(nuevo);
    setPaso(nuevo.length - 1);
    const r = calcularGanador(nuevas);
    if (r) setMarcador((m) => ({ ...m, [r.ficha]: m[r.ficha] + 1 }));   // se cuenta al ganar, en el evento
  }

  function revancha() {
    setHistorial([Array(9).fill(null)]);
    setPaso(0);
  }

  function descripcion(n: number) {
    if (n === 0) return 'el inicio';
    const i = historial[n].findIndex((c, j) => c !== historial[n - 1][j]);
    return `la jugada ${n} (${historial[n][i]} en la casilla ${i + 1})`;
  }

  return (
    <div className="juego">
      <p className="marcador">X {marcador.X} · O {marcador.O}</p>
      <Tablero casillas={casillas} alJugar={jugar} />
      <button onClick={revancha}>Revancha</button>
      <ol className="jugadas">
        {historial.map((_, n) => (
          <li key={n}>
            {n === paso
              ? <button aria-current="step" disabled>Estás en {descripcion(n)}</button>
              : <button onClick={() => setPaso(n)}>Ver {descripcion(n)}</button>}
          </li>
        ))}
      </ol>
    </div>
  );
}
```

#### Al superarla
El marcador dice *X 1 · O 0*, y por más que Tomi mire la partida mil veces, no cambia. El Glitch da un último parpadeo y se deshace en píxeles que caen como lluvia de colores.

Arcadia levanta el tablero y lo mira contra la luz. —Para la entrada de Arcadia —dice—. Que cualquiera pueda volver atrás y ver dónde se equivocó.

Antes de irse, le da a Vex una ficha de su chaleco. —Si algún día bajás, esta abre cualquier máquina de la ciudad.

#### Imagen
- el Glitch (una criatura de píxeles corridos que parpadea, con el contorno duplicado como una imagen mal impresa) deshaciéndose en una lluvia de píxeles de colores sobre el Arcade de Luz.
- Arcadia (mujer de unos 35, pelo rojizo en rodete, auriculares gamer al cuello, mono mostaza cerrado con chaleco negro de bolsillos llenos de fichas, un cubo de colores que brilla) levanta el tablero de carteles; le da a Vex una ficha dorada.
- Tomi (chico de 11, buzo celeste con capucha y auriculares), Bru (chico de 8, campera amarilla y una linterna de juguete) y Lía (chica de 12, pelo castaño atado, campera de calle cerrada, zapatillas con luces) festejan; un cartel con *X 1 · O 0*.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.
