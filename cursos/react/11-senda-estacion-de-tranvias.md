# RAMA S04 · Senda de la Estación de los Tranvías de Luz: una tabla de gestión

```meta
tipo: senda
posicion: 11
```

## S04-N01 · El tablero de salidas

```meta
tipo: tema
padre: R05-N03
precio: 3
moneda: curso
criatura: slime
usa: react.listas, react.estado, react.arquitectura, react.accesibilidad
```

### Crónica

Al pie de las Avenidas de Carteles está la **Estación de los Tranvías de Luz**: un andén largo de vidrio, con tranvías rojos, azules, verdes y violetas que salen hacia todos los barrios de Prismalia. Arriba cuelga un tablero enorme con las salidas de la mañana.

—Dieciocho salidas, cuatro líneas, cuatro andenes —suspira **Carmela**, la jefa de la Estación, con su silbato de luz—, y los pasajeros no encuentran nada. Ni los que ven, ni los que escuchan el tablero con el lector. Vex, ¿me lo ordenás?

### Objetivos

- Armar una **tabla de verdad**: `caption`, `thead`, `th` con `scope`, `tbody`.
- **Filtrar** por línea y **buscar** por destino, calculando lo que se ve.
- Buscar **sin tildes ni mayúsculas**.
- **Ordenar** sobre una copia, con `localeCompare` y `aria-sort`.

### Antes de empezar

- R02-N08 (listas con `key`), R03-N05 (pensar en React: lo que se calcula no se guarda).
- Las tablas de HTML (`table`, `th`, `caption`) se ven en los Talleres (HTML y CSS); acá se arman con React.

### Explicación

#### Lo que se guarda y lo que se calcula
Se **guarda** solo lo que elige el pasajero: la línea, lo que busca, la columna para ordenar. Todo lo demás se **calcula** al dibujar:

```tsx
const [linea, setLinea] = useState('todas');
const [q, setQ] = useState('');
const [orden, setOrden] = useState<'hora' | 'destino'>('hora');

const visibles = SALIDAS.filter(
  (s) => (linea === 'todas' || s.linea === linea) && comparable(s.destino).includes(comparable(q)),
);
const ordenadas = [...visibles].sort((a, b) => a[orden].localeCompare(b[orden], 'es'));
```

#### La tabla
```tsx
<table>
  <caption>Salidas de la mañana</caption>
  <thead>
    <tr>
      <th scope="col" aria-sort={orden === 'hora' ? 'ascending' : 'none'}>
        <button onClick={() => setOrden('hora')}>Hora</button>
      </th>
      …
    </tr>
  </thead>
  <tbody>
    {ordenadas.map((s) => <tr key={s.id}>…</tr>)}
  </tbody>
</table>
```
El título que ordena lleva un **botón** adentro (se toca con el teclado), y `aria-sort` dice qué columna manda.

#### Sobre una copia
`sort` **cambia** el arreglo que ordena. Ordenar `SALIDAS` mismo desordena la lista para todos los que la usan. Siempre: `[...lista].sort(…)` (o `lista.toSorted(…)`).

### Código de ejemplo

```tsx
import { useState } from 'react';

const SALIDAS = [
  { id: 1, linea: 'Azul', destino: 'Arcade de Luz', hora: '08:05' },
  { id: 2, linea: 'Roja', destino: 'Aduana', hora: '08:10' },
  { id: 3, linea: 'Verde', destino: 'Invernadero de Cristal', hora: '08:20' },
];

export default function Tablero() {
  const [orden, setOrden] = useState<'hora' | 'destino'>('hora');
  const ordenadas = [...SALIDAS].sort((a, b) => a[orden].localeCompare(b[orden], 'es'));

  return (
    <table>
      <caption>Salidas</caption>
      <thead>
        <tr>
          <th scope="col" aria-sort={orden === 'hora' ? 'ascending' : 'none'}>
            <button onClick={() => setOrden('hora')}>Hora</button>
          </th>
          <th scope="col" aria-sort={orden === 'destino' ? 'ascending' : 'none'}>
            <button onClick={() => setOrden('destino')}>Destino</button>
          </th>
        </tr>
      </thead>
      <tbody>
        {ordenadas.map((s) => (
          <tr key={s.id}>
            <td>{s.hora}</td>
            <td>{s.destino}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

### ¿Para qué sirve?

Casi toda app de gestión tiene una tabla: los alumnos de un curso, los productos de un negocio, los turnos de un consultorio. Filtrar, buscar y ordenar bien —calculando, sin duplicar— es lo que más se usa.

### Errores habituales

- **Guardar la lista filtrada** en un estado: queda vieja cuando cambia la línea o la búsqueda.
- **`sort` sin copia**: desordena el original.
- **Buscar con `includes` a secas**: *nucleo* no encuentra *Núcleo*.
- **Títulos con `<td>`** o un `<div>` con `onClick` para ordenar: el lector y el teclado no los entienden.

### Referencias

- [MDN: tablas en HTML](https://developer.mozilla.org/es/docs/Learn_web_development/Core/Structuring_content/HTML_table_basics) (en castellano).
- [MDN: localeCompare](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Global_Objects/String/localeCompare)
- [MDN: aria-sort](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-sort) (en inglés).

### Micro-misión S04-N01-P1 · Una tabla de verdad

```meta
lugar: La Estación de los Tranvías de Luz, el tablero
personajes: Vex, Gheco, Carmela
criatura: slime
carta: Tablas | <caption> dice de qué es · <thead> con <th scope="col"> · <tbody> con las filas · el lector dice «Destino: Aduana»
recompensa: xp 10, oro 10
```

#### Escena
En la Estación de los Tranvías de Luz, el tablero de salidas es un amontonamiento de casillas: los títulos son una fila más, y el lector de pantalla de los pasajeros lee *«Hora, Línea, Destino, Andén, 08:05, Azul…»* sin saber qué es cada cosa. Carmela, la jefa de la Estación, quiere un tablero que se entienda.

#### Gheco sugiere
Los datos en filas y columnas van en una **tabla de verdad**:

```tsx
<table>
  <caption>Salidas de la mañana</caption>
  <thead>
    <tr>
      <th scope="col">Hora</th>
      …
    </tr>
  </thead>
  <tbody>
    {SALIDAS.map((s) => <tr key={s.id}>…</tr>)}
  </tbody>
</table>
```

- `<table>` es la tabla; cada `<tr>` es una fila, y cada `<td>`, un dato.
- `<caption>` es el título de la tabla.
- `<th scope="col">` es el título **de una columna**: el lector lo dice antes de cada dato.
- `<thead>` y `<tbody>` separan los títulos de los datos. (React además avisa si una `<tr>` va suelta adentro de `<table>`.)

Las tablas se ven en los Talleres (HTML y CSS); acá, armadas con `map`.

#### Desafío
Armá el tablero como una tabla de verdad.

#### Pasos
1. Tocá **Ejecutar** y mirá el aviso de React.
2. Agregá `<caption>Salidas de la mañana</caption>`.
3. Pasá la primera fila a un `<thead>`, con `<th scope="col">` en lugar de `<td>`.
4. Envolvé las filas del `map` en un `<tbody>`.
5. Tocá **Ejecutar**.

#### Archivos
horarios.ts
```ts
// Las salidas de la mañana (las mismas que tiene el Puerto en /puerto/tranvias)
export type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };

export const SALIDAS: Salida[] = [
  { id: 1, linea: 'Azul', destino: 'Arcade de Luz', hora: '08:05', anden: 1 },
  { id: 2, linea: 'Roja', destino: 'Aduana', hora: '08:10', anden: 2 },
  { id: 3, linea: 'Verde', destino: 'Invernadero de Cristal', hora: '08:20', anden: 3 },
  { id: 4, linea: 'Azul', destino: 'Talleres de Piezas', hora: '08:25', anden: 1 },
  { id: 5, linea: 'Roja', destino: 'Borde', hora: '08:40', anden: 2 },
  { id: 6, linea: 'Violeta', destino: 'Muelle de los Espejos', hora: '08:45', anden: 4 },
  { id: 7, linea: 'Azul', destino: 'Núcleo Prisma', hora: '09:00', anden: 1 },
  { id: 8, linea: 'Roja', destino: 'Gran Antena', hora: '09:15', anden: 2 },
  { id: 9, linea: 'Violeta', destino: 'Torre del Vidriero', hora: '09:20', anden: 4 },
  { id: 10, linea: 'Azul', destino: 'Avenidas de Carteles', hora: '09:30', anden: 1 },
  { id: 11, linea: 'Roja', destino: 'Borde', hora: '09:45', anden: 2 },
  { id: 12, linea: 'Verde', destino: 'Invernadero de Cristal', hora: '10:00', anden: 3 },
  { id: 13, linea: 'Azul', destino: 'Arcade de Luz', hora: '10:05', anden: 1 },
  { id: 14, linea: 'Violeta', destino: 'Muelle de los Espejos', hora: '10:30', anden: 4 },
  { id: 15, linea: 'Roja', destino: 'Aduana', hora: '10:40', anden: 2 },
  { id: 16, linea: 'Azul', destino: 'Talleres de Piezas', hora: '11:00', anden: 1 },
  { id: 17, linea: 'Roja', destino: 'Gran Antena', hora: '11:20', anden: 2 },
  { id: 18, linea: 'Violeta', destino: 'Torre del Vidriero', hora: '11:45', anden: 4 },
];

// Para buscar sin que importen las tildes ni las mayúsculas: «Núcleo» → «nucleo»
export const comparable = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
```

#### Estado
```
caption
thead th #
th:first-child @scope
tbody tr #
```

#### Código inicial
```tsx
import { SALIDAS } from './horarios';

export default function Tablero() {
  const visibles = SALIDAS;

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <table>
        <tr>
          <td>Hora</td>
          <td>Línea</td>
          <td>Destino</td>
          <td>Andén</td>
        </tr>
        {visibles.map((s) => (
          <tr key={s.id}>
            <td>{s.hora}</td>
            <td>{s.linea}</td>
            <td>{s.destino}</td>
            <td>{s.anden}</td>
          </tr>
        ))}
      </table>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
caption: Salidas de la mañana
thead th #: 4
th:first-child @scope: col
tbody tr #: 18
```

#### Solución
```tsx
import { SALIDAS } from './horarios';

export default function Tablero() {
  const visibles = SALIDAS;

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col">Hora</th>
            <th scope="col">Línea</th>
            <th scope="col">Destino</th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {visibles.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
```

#### Al superarla
El lector de un pasajero dice: *«Hora: 08:05. Línea: Azul. Destino: Arcade de Luz»*. Carmela toca el silbato de luz, contenta. —¡Eso es un tablero!

#### Imagen
- El tablero de salidas de la Estación de los Tranvías de Luz (un andén largo de vidrio con techo de arcos, tranvías de luz de colores —rojo, azul, verde y violeta— y un tablero enorme de salidas colgado del techo), ordenado en columnas de luz.
- Carmela (jefa de la Estación, unos 60 años, gorra de jefa con una franja de luz, chaleco cerrado azul noche, un silbato de luz colgado del cuello) con el silbato en la boca.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco; un slime de estática se escurre entre las casillas.

### Micro-misión S04-N01-P2 · Solo la línea violeta

```meta
lugar: La Estación de los Tranvías de Luz, el andén 4
personajes: Vex, Gheco, Carmela, Lía
carta: Filtrar es calcular | la línea elegida es estado · las salidas que se ven se calculan al dibujar · no se guarda una lista filtrada
recompensa: xp 10, oro 10
```

#### Escena
Lía quiere ir al Muelle de los Espejos, en la línea violeta. Elige *Violeta* en el tablero… y siguen apareciendo las 18 salidas.

#### Gheco sugiere
Lo único que se **guarda** es la línea elegida (`linea`). Las salidas que se ven se **calculan** al dibujar (R03, una sola fuente de verdad):

```tsx
const visibles = linea === 'todas' ? SALIDAS : SALIDAS.filter((s) => s.linea === linea);
```

No hace falta un `useState` con la lista filtrada: si se guardara, habría que acordarse de cambiarla cada vez que cambia la línea (y alguna vez alguien se olvida).

#### Desafío
Mostrá solo las salidas de la línea elegida.

#### Pasos
1. Tocá **Ejecutar**: con *Violeta* se ven las 18.
2. Cambiá `const visibles = SALIDAS;` por el cálculo de la sugerencia.
3. Tocá **Ejecutar**: cuatro salidas violetas.

#### Archivos
horarios.ts
```ts
// Las salidas de la mañana (las mismas que tiene el Puerto en /puerto/tranvias)
export type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };

export const SALIDAS: Salida[] = [
  { id: 1, linea: 'Azul', destino: 'Arcade de Luz', hora: '08:05', anden: 1 },
  { id: 2, linea: 'Roja', destino: 'Aduana', hora: '08:10', anden: 2 },
  { id: 3, linea: 'Verde', destino: 'Invernadero de Cristal', hora: '08:20', anden: 3 },
  { id: 4, linea: 'Azul', destino: 'Talleres de Piezas', hora: '08:25', anden: 1 },
  { id: 5, linea: 'Roja', destino: 'Borde', hora: '08:40', anden: 2 },
  { id: 6, linea: 'Violeta', destino: 'Muelle de los Espejos', hora: '08:45', anden: 4 },
  { id: 7, linea: 'Azul', destino: 'Núcleo Prisma', hora: '09:00', anden: 1 },
  { id: 8, linea: 'Roja', destino: 'Gran Antena', hora: '09:15', anden: 2 },
  { id: 9, linea: 'Violeta', destino: 'Torre del Vidriero', hora: '09:20', anden: 4 },
  { id: 10, linea: 'Azul', destino: 'Avenidas de Carteles', hora: '09:30', anden: 1 },
  { id: 11, linea: 'Roja', destino: 'Borde', hora: '09:45', anden: 2 },
  { id: 12, linea: 'Verde', destino: 'Invernadero de Cristal', hora: '10:00', anden: 3 },
  { id: 13, linea: 'Azul', destino: 'Arcade de Luz', hora: '10:05', anden: 1 },
  { id: 14, linea: 'Violeta', destino: 'Muelle de los Espejos', hora: '10:30', anden: 4 },
  { id: 15, linea: 'Roja', destino: 'Aduana', hora: '10:40', anden: 2 },
  { id: 16, linea: 'Azul', destino: 'Talleres de Piezas', hora: '11:00', anden: 1 },
  { id: 17, linea: 'Roja', destino: 'Gran Antena', hora: '11:20', anden: 2 },
  { id: 18, linea: 'Violeta', destino: 'Torre del Vidriero', hora: '11:45', anden: 4 },
];

// Para buscar sin que importen las tildes ni las mayúsculas: «Núcleo» → «nucleo»
export const comparable = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
```

#### Eventos
```
elegir #linea Violeta
```

#### Estado
```
tbody tr #
tbody tr:first-child td:nth-child(3)
```

#### Código inicial
```tsx
import { useState } from 'react';
import { SALIDAS } from './horarios';

export default function Tablero() {
  const [linea, setLinea] = useState('todas');
  const visibles = SALIDAS;   // acá: solo las de la línea elegida

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => setLinea(e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col">Hora</th>
            <th scope="col">Línea</th>
            <th scope="col">Destino</th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {visibles.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
tbody tr #: 4
tbody tr:first-child td:nth-child(3): Muelle de los Espejos
```

#### Solución
```tsx
import { useState } from 'react';
import { SALIDAS } from './horarios';

export default function Tablero() {
  const [linea, setLinea] = useState('todas');
  const visibles = SALIDAS.filter((s) => (linea === 'todas' || s.linea === linea));

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => setLinea(e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col">Hora</th>
            <th scope="col">Línea</th>
            <th scope="col">Destino</th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {visibles.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
```

#### Al superarla
Cuatro salidas violetas. La primera, a las 08:45, al Muelle. Lía corre al andén 4 con su boleto.

#### Imagen
- El andén 4 de la Estación de los Tranvías de Luz (un andén largo de vidrio con techo de arcos, tranvías de luz de colores —rojo, azul, verde y violeta— y un tablero enorme de salidas colgado del techo); un tranvía violeta de luz llegando.
- Lía (chica de 12, pelo castaño atado, campera de calle cerrada violeta, zapatillas con luces) corre con un boleto.
- Carmela (jefa de la Estación, unos 60 años, gorra de jefa con una franja de luz, chaleco cerrado azul noche, un silbato de luz colgado del cuello), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S04-N01-P3 · Núcleo, sin tilde

```meta
lugar: La Estación de los Tranvías de Luz, el tablero
personajes: Vex, Gheco, Carmela, Bru
criatura: goblin
carta: Buscar | las dos condiciones juntas (&&) · sin tildes ni mayúsculas · un aviso si no hay nada
recompensa: xp 10, oro 10
```

#### Escena
Bru busca *nucleo* (sin tilde, en minúscula, como escribe él). El tablero dice que no sale ningún tranvía para el Núcleo, aunque sale uno a las 9.

#### Gheco sugiere
`includes` distingue **mayúsculas y tildes**: `'Núcleo Prisma'.includes('nucleo')` da `false`. `horarios.ts` trae `comparable`, que saca las tildes y pasa todo a minúsculas (como en la Biblioteca, R06-N07). Se comparan las dos cosas **pasadas por `comparable`**:

```tsx
const visibles = SALIDAS.filter(
  (s) => (linea === 'todas' || s.linea === linea) && comparable(s.destino).includes(comparable(q)),
);
```

Con `&&`, una salida se ve si cumple **las dos**: la línea y la búsqueda.

#### Desafío
Hacé que la búsqueda no distinga tildes ni mayúsculas.

#### Pasos
1. Tocá **Ejecutar**: *nucleo* no encuentra nada.
2. En el filtro, cambiá `s.destino.includes(q)` por `comparable(s.destino).includes(comparable(q))`.
3. Tocá **Ejecutar**.

#### Archivos
horarios.ts
```ts
// Las salidas de la mañana (las mismas que tiene el Puerto en /puerto/tranvias)
export type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };

export const SALIDAS: Salida[] = [
  { id: 1, linea: 'Azul', destino: 'Arcade de Luz', hora: '08:05', anden: 1 },
  { id: 2, linea: 'Roja', destino: 'Aduana', hora: '08:10', anden: 2 },
  { id: 3, linea: 'Verde', destino: 'Invernadero de Cristal', hora: '08:20', anden: 3 },
  { id: 4, linea: 'Azul', destino: 'Talleres de Piezas', hora: '08:25', anden: 1 },
  { id: 5, linea: 'Roja', destino: 'Borde', hora: '08:40', anden: 2 },
  { id: 6, linea: 'Violeta', destino: 'Muelle de los Espejos', hora: '08:45', anden: 4 },
  { id: 7, linea: 'Azul', destino: 'Núcleo Prisma', hora: '09:00', anden: 1 },
  { id: 8, linea: 'Roja', destino: 'Gran Antena', hora: '09:15', anden: 2 },
  { id: 9, linea: 'Violeta', destino: 'Torre del Vidriero', hora: '09:20', anden: 4 },
  { id: 10, linea: 'Azul', destino: 'Avenidas de Carteles', hora: '09:30', anden: 1 },
  { id: 11, linea: 'Roja', destino: 'Borde', hora: '09:45', anden: 2 },
  { id: 12, linea: 'Verde', destino: 'Invernadero de Cristal', hora: '10:00', anden: 3 },
  { id: 13, linea: 'Azul', destino: 'Arcade de Luz', hora: '10:05', anden: 1 },
  { id: 14, linea: 'Violeta', destino: 'Muelle de los Espejos', hora: '10:30', anden: 4 },
  { id: 15, linea: 'Roja', destino: 'Aduana', hora: '10:40', anden: 2 },
  { id: 16, linea: 'Azul', destino: 'Talleres de Piezas', hora: '11:00', anden: 1 },
  { id: 17, linea: 'Roja', destino: 'Gran Antena', hora: '11:20', anden: 2 },
  { id: 18, linea: 'Violeta', destino: 'Torre del Vidriero', hora: '11:45', anden: 4 },
];

// Para buscar sin que importen las tildes ni las mayúsculas: «Núcleo» → «nucleo»
export const comparable = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
```

#### Eventos
```
escribir #buscar nucleo
```

#### Estado
```
tbody tr #
tbody td:nth-child(3)
[role=status]
```

#### Código inicial
```tsx
import { useState } from 'react';
import { SALIDAS, comparable } from './horarios';

export default function Tablero() {
  const [linea, setLinea] = useState('todas');
  const [q, setQ] = useState('');
  const visibles = SALIDAS.filter((s) => (linea === 'todas' || s.linea === linea) && s.destino.includes(q));

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => setLinea(e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => setQ(e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col">Hora</th>
            <th scope="col">Línea</th>
            <th scope="col">Destino</th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {visibles.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {visibles.length === 0 && <p role="status">No sale ningún tranvía para «{q}».</p>}
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
tbody tr #: 1
tbody td:nth-child(3): Núcleo Prisma
[role=status]: (no hay)
```

#### Solución
```tsx
import { useState } from 'react';
import { SALIDAS, comparable } from './horarios';

export default function Tablero() {
  const [linea, setLinea] = useState('todas');
  const [q, setQ] = useState('');
  const visibles = SALIDAS.filter((s) => (linea === 'todas' || s.linea === linea) && comparable(s.destino).includes(comparable(q)));

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => setLinea(e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => setQ(e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col">Hora</th>
            <th scope="col">Línea</th>
            <th scope="col">Destino</th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {visibles.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {visibles.length === 0 && <p role="status">No sale ningún tranvía para «{q}».</p>}
    </main>
  );
}
```

#### Al superarla
*09:00, línea Azul, al Núcleo Prisma*. Bru sale corriendo con su linterna de juguete. —¡Voy a ver a Zus!

#### Imagen
- El tablero de la Estación de los Tranvías de Luz (un andén largo de vidrio con techo de arcos, tranvías de luz de colores —rojo, azul, verde y violeta— y un tablero enorme de salidas colgado del techo), con una sola fila iluminada: *Núcleo Prisma*.
- Bru (chico de 8, campera amarilla y una linterna de juguete) señala el tablero.
- Carmela (jefa de la Estación, unos 60 años, gorra de jefa con una franja de luz, chaleco cerrado azul noche, un silbato de luz colgado del cuello), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco; un goblin de estática que ponía tildes de más.

### Micro-misión S04-N01-P4 · Por destino

```meta
lugar: La Estación de los Tranvías de Luz, el tablero
personajes: Vex, Gheco, Carmela
carta: Ordenar | una copia ordenada: [...visibles].sort(…) · localeCompare compara textos en castellano · aria-sort dice qué columna manda
recompensa: xp 15, monedas 5
```

#### Escena
Carmela quiere que los pasajeros puedan ordenar el tablero **por destino**, para encontrar el suyo más rápido. Los botones de los títulos ya cambian `orden`… pero la tabla no se mueve.

#### Gheco sugiere
Para ordenar, una **copia** ordenada (`sort` cambia el arreglo **original**: sobre la copia, el original queda igual, R02):

```tsx
const ordenadas = [...visibles].sort((a, b) => a[orden].localeCompare(b[orden], 'es'));
```

`localeCompare` compara dos textos como un diccionario en castellano (sabe dónde va la Ñ y que la Á es una A); las horas (`'08:05'`) se ordenan bien igual, porque tienen siempre cinco caracteres.

Y para el lector: `aria-sort="ascending"` en el `<th>` de la columna que manda, `"none"` en las otras.

#### Desafío
Ordená la tabla por la columna elegida.

#### Pasos
1. Tocá **Ejecutar**: después de tocar *Destino*, la primera sigue siendo *Arcade de Luz*.
2. Cambiá `const ordenadas = visibles;` por la copia ordenada de la sugerencia.
3. En los dos `<th>` con botón, agregá `aria-sort={orden === 'destino' ? 'ascending' : 'none'}` (con `'hora'` en el de la hora).
4. Tocá **Ejecutar**.

#### Archivos
horarios.ts
```ts
// Las salidas de la mañana (las mismas que tiene el Puerto en /puerto/tranvias)
export type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };

export const SALIDAS: Salida[] = [
  { id: 1, linea: 'Azul', destino: 'Arcade de Luz', hora: '08:05', anden: 1 },
  { id: 2, linea: 'Roja', destino: 'Aduana', hora: '08:10', anden: 2 },
  { id: 3, linea: 'Verde', destino: 'Invernadero de Cristal', hora: '08:20', anden: 3 },
  { id: 4, linea: 'Azul', destino: 'Talleres de Piezas', hora: '08:25', anden: 1 },
  { id: 5, linea: 'Roja', destino: 'Borde', hora: '08:40', anden: 2 },
  { id: 6, linea: 'Violeta', destino: 'Muelle de los Espejos', hora: '08:45', anden: 4 },
  { id: 7, linea: 'Azul', destino: 'Núcleo Prisma', hora: '09:00', anden: 1 },
  { id: 8, linea: 'Roja', destino: 'Gran Antena', hora: '09:15', anden: 2 },
  { id: 9, linea: 'Violeta', destino: 'Torre del Vidriero', hora: '09:20', anden: 4 },
  { id: 10, linea: 'Azul', destino: 'Avenidas de Carteles', hora: '09:30', anden: 1 },
  { id: 11, linea: 'Roja', destino: 'Borde', hora: '09:45', anden: 2 },
  { id: 12, linea: 'Verde', destino: 'Invernadero de Cristal', hora: '10:00', anden: 3 },
  { id: 13, linea: 'Azul', destino: 'Arcade de Luz', hora: '10:05', anden: 1 },
  { id: 14, linea: 'Violeta', destino: 'Muelle de los Espejos', hora: '10:30', anden: 4 },
  { id: 15, linea: 'Roja', destino: 'Aduana', hora: '10:40', anden: 2 },
  { id: 16, linea: 'Azul', destino: 'Talleres de Piezas', hora: '11:00', anden: 1 },
  { id: 17, linea: 'Roja', destino: 'Gran Antena', hora: '11:20', anden: 2 },
  { id: 18, linea: 'Violeta', destino: 'Torre del Vidriero', hora: '11:45', anden: 4 },
];

// Para buscar sin que importen las tildes ni las mayúsculas: «Núcleo» → «nucleo»
export const comparable = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
```

#### Eventos
```
click button "Destino"
```

#### Estado
```
tbody tr:first-child td:nth-child(3)
thead th:nth-child(3) @aria-sort
thead th:first-child @aria-sort
```

#### Código inicial
```tsx
import { useState } from 'react';
import { SALIDAS, comparable } from './horarios';

export default function Tablero() {
  const [linea, setLinea] = useState('todas');
  const [q, setQ] = useState('');
  const [orden, setOrden] = useState<'hora' | 'destino'>('hora');
  const visibles = SALIDAS.filter((s) => (linea === 'todas' || s.linea === linea) && comparable(s.destino).includes(comparable(q)));
  const ordenadas = visibles;   // acá: una copia ordenada por `orden`

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => setLinea(e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => setQ(e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col">
              <button onClick={() => setOrden('hora')}>Hora</button>
            </th>
            <th scope="col">Línea</th>
            <th scope="col">
              <button onClick={() => setOrden('destino')}>Destino</button>
            </th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {ordenadas.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {visibles.length === 0 && <p role="status">No sale ningún tranvía para «{q}».</p>}
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
tbody tr:first-child td:nth-child(3): Aduana
thead th:nth-child(3) @aria-sort: ascending
thead th:first-child @aria-sort: none
```

#### Solución
```tsx
import { useState } from 'react';
import { SALIDAS, comparable } from './horarios';

export default function Tablero() {
  const [linea, setLinea] = useState('todas');
  const [q, setQ] = useState('');
  const [orden, setOrden] = useState<'hora' | 'destino'>('hora');
  const visibles = SALIDAS.filter((s) => (linea === 'todas' || s.linea === linea) && comparable(s.destino).includes(comparable(q)));
  const ordenadas = [...visibles].sort((a, b) => a[orden].localeCompare(b[orden], 'es'));

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => setLinea(e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => setQ(e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col" aria-sort={orden === 'hora' ? 'ascending' : 'none'}>
              <button onClick={() => setOrden('hora')}>Hora</button>
            </th>
            <th scope="col">Línea</th>
            <th scope="col" aria-sort={orden === 'destino' ? 'ascending' : 'none'}>
              <button onClick={() => setOrden('destino')}>Destino</button>
            </th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {ordenadas.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {visibles.length === 0 && <p role="status">No sale ningún tranvía para «{q}».</p>}
    </main>
  );
}
```

#### Al superarla
El tablero se reacomoda en orden alfabético: Aduana, Aduana, Arcade de Luz… Los pasajeros encuentran su destino de un vistazo.

#### Imagen
- El tablero de la Estación de los Tranvías de Luz (un andén largo de vidrio con techo de arcos, tranvías de luz de colores —rojo, azul, verde y violeta— y un tablero enorme de salidas colgado del techo), con las filas de luz reacomodándose como fichas.
- Carmela (jefa de la Estación, unos 60 años, gorra de jefa con una franja de luz, chaleco cerrado azul noche, un silbato de luz colgado del cuello) toca el botón *Destino*.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S04-N01-P5 · El cartel que se desordena

```meta
lugar: La Estación de los Tranvías de Luz, el cartel de arriba
personajes: Vex, Gheco, Carmela, Zus
criatura: ogre
carta: sort cambia el original | sin copia, ordenar el tablero desordena SALIDAS · y el cartel que lee SALIDAS[0] miente
recompensa: xp 15, monedas 5
```

#### Escena
Alguien «ahorró memoria»: sin filtros, `visibles` es la lista entera, `SALIDAS` misma, y se ordena sin copiar. Ahora, cuando un pasajero ordena por destino, el cartel de **próxima salida** de arriba dice *08:10, a la Aduana*, aunque el primero sale a las 08:05.

#### Gheco sugiere
`sort` **cambia el arreglo que ordena**. Sin la copia, `visibles.sort(…)` (que con *Todas* es `SALIDAS` mismo) desordena la lista **de todos**: el cartel de `Proxima`, que lee `SALIDAS[0]`, ahora lee otra cosa. Con la copia, el original no se toca:

```tsx
const ordenadas = [...visibles].sort(…);
```

(JavaScript nuevo trae `toSorted`, que devuelve una copia ordenada: `visibles.toSorted(…)`. Hace lo mismo.)

#### Desafío
Ordená sin desordenar la lista original.

#### Pasos
1. Tocá **Ejecutar**: después de ordenar por destino, el cartel de arriba dice *Aduana*.
2. Cambiá `visibles.sort(…)` por `[...visibles].sort(…)`.
3. Tocá **Ejecutar**: el cartel sigue en la de las 08:05.

#### Archivos
horarios.ts
```ts
// Las salidas de la mañana (las mismas que tiene el Puerto en /puerto/tranvias)
export type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };

export const SALIDAS: Salida[] = [
  { id: 1, linea: 'Azul', destino: 'Arcade de Luz', hora: '08:05', anden: 1 },
  { id: 2, linea: 'Roja', destino: 'Aduana', hora: '08:10', anden: 2 },
  { id: 3, linea: 'Verde', destino: 'Invernadero de Cristal', hora: '08:20', anden: 3 },
  { id: 4, linea: 'Azul', destino: 'Talleres de Piezas', hora: '08:25', anden: 1 },
  { id: 5, linea: 'Roja', destino: 'Borde', hora: '08:40', anden: 2 },
  { id: 6, linea: 'Violeta', destino: 'Muelle de los Espejos', hora: '08:45', anden: 4 },
  { id: 7, linea: 'Azul', destino: 'Núcleo Prisma', hora: '09:00', anden: 1 },
  { id: 8, linea: 'Roja', destino: 'Gran Antena', hora: '09:15', anden: 2 },
  { id: 9, linea: 'Violeta', destino: 'Torre del Vidriero', hora: '09:20', anden: 4 },
  { id: 10, linea: 'Azul', destino: 'Avenidas de Carteles', hora: '09:30', anden: 1 },
  { id: 11, linea: 'Roja', destino: 'Borde', hora: '09:45', anden: 2 },
  { id: 12, linea: 'Verde', destino: 'Invernadero de Cristal', hora: '10:00', anden: 3 },
  { id: 13, linea: 'Azul', destino: 'Arcade de Luz', hora: '10:05', anden: 1 },
  { id: 14, linea: 'Violeta', destino: 'Muelle de los Espejos', hora: '10:30', anden: 4 },
  { id: 15, linea: 'Roja', destino: 'Aduana', hora: '10:40', anden: 2 },
  { id: 16, linea: 'Azul', destino: 'Talleres de Piezas', hora: '11:00', anden: 1 },
  { id: 17, linea: 'Roja', destino: 'Gran Antena', hora: '11:20', anden: 2 },
  { id: 18, linea: 'Violeta', destino: 'Torre del Vidriero', hora: '11:45', anden: 4 },
];

// Para buscar sin que importen las tildes ni las mayúsculas: «Núcleo» → «nucleo»
export const comparable = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
```

#### Eventos
```
click button "Destino"
```

#### Estado
```
#proxima
tbody tr:first-child td:nth-child(3)
```

#### Código inicial
```tsx
import { useState } from 'react';
import { SALIDAS, comparable } from './horarios';

// El cartel de arriba: la primera salida de la mañana
function Proxima() {
  const s = SALIDAS[0];
  return <p id="proxima">Próxima salida: {s.hora}, línea {s.linea}, a {s.destino}</p>;
}

export default function Tablero() {
  const [linea, setLinea] = useState('todas');
  const [q, setQ] = useState('');
  const [orden, setOrden] = useState<'hora' | 'destino'>('hora');
  // Sin filtros, la lista entera (sin filtrar de más)
  const visibles = linea === 'todas' && q === '' ? SALIDAS : SALIDAS.filter((s) => (linea === 'todas' || s.linea === linea) && comparable(s.destino).includes(comparable(q)));
  const ordenadas = visibles.sort((a, b) => a[orden].localeCompare(b[orden], 'es'));   // «sin copiar, ahorra memoria»

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <Proxima />
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => setLinea(e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => setQ(e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col" aria-sort={orden === 'hora' ? 'ascending' : 'none'}>
              <button onClick={() => setOrden('hora')}>Hora</button>
            </th>
            <th scope="col">Línea</th>
            <th scope="col" aria-sort={orden === 'destino' ? 'ascending' : 'none'}>
              <button onClick={() => setOrden('destino')}>Destino</button>
            </th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {ordenadas.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {visibles.length === 0 && <p role="status">No sale ningún tranvía para «{q}».</p>}
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
#proxima: Próxima salida: 08:05, línea Azul, a Arcade de Luz
tbody tr:first-child td:nth-child(3): Aduana
```

#### Solución
```tsx
import { useState } from 'react';
import { SALIDAS, comparable } from './horarios';

// El cartel de arriba: la primera salida de la mañana
function Proxima() {
  const s = SALIDAS[0];
  return <p id="proxima">Próxima salida: {s.hora}, línea {s.linea}, a {s.destino}</p>;
}

export default function Tablero() {
  const [linea, setLinea] = useState('todas');
  const [q, setQ] = useState('');
  const [orden, setOrden] = useState<'hora' | 'destino'>('hora');
  // Sin filtros, la lista entera (sin filtrar de más)
  const visibles = linea === 'todas' && q === '' ? SALIDAS : SALIDAS.filter((s) => (linea === 'todas' || s.linea === linea) && comparable(s.destino).includes(comparable(q)));
  const ordenadas = [...visibles].sort((a, b) => a[orden].localeCompare(b[orden], 'es'));

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <Proxima />
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => setLinea(e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => setQ(e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col" aria-sort={orden === 'hora' ? 'ascending' : 'none'}>
              <button onClick={() => setOrden('hora')}>Hora</button>
            </th>
            <th scope="col">Línea</th>
            <th scope="col" aria-sort={orden === 'destino' ? 'ascending' : 'none'}>
              <button onClick={() => setOrden('destino')}>Destino</button>
            </th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {ordenadas.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {visibles.length === 0 && <p role="status">No sale ningún tranvía para «{q}».</p>}
    </main>
  );
}
```

#### Al superarla
El tablero se ordena por destino, y el cartel de arriba sigue diciendo la verdad: *08:05, al Arcade de Luz*. Zus anota en su libreta: *ordenar, siempre sobre una copia*.

#### Imagen
- El cartel de próxima salida de la Estación de los Tranvías de Luz (un andén largo de vidrio con techo de arcos, tranvías de luz de colores —rojo, azul, verde y violeta— y un tablero enorme de salidas colgado del techo), encima del tablero; un ogro de estática intenta darlo vuelta.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) anota en una libretita de luz.
- Carmela (jefa de la Estación, unos 60 años, gorra de jefa con una franja de luz, chaleco cerrado azul noche, un silbato de luz colgado del cuello), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.
## S04-N02 · Las páginas

```meta
tipo: tema
padre: S04-N01
precio: 10
moneda: curso
criatura: goblin
usa: react.listas, react.estado, react.eventos, react.accesibilidad
```

### Crónica

El tablero ya se entiende, pero es **largo**. —El de verdad, el que cuelga del techo, tiene lugar para cinco salidas —explica Carmela—, y cada tanto pasa de página, con un ruidito de fichas. Los pasajeros están acostumbrados.

Zus, que vino a tomarse el tranvía al Núcleo, se queda a ayudar: contar es lo suyo.

### Objetivos

- Mostrar la lista **de a páginas**, con `slice` y `Math.ceil`.
- Apagar *Anterior* y *Siguiente* en los bordes.
- Volver a la página 1 al cambiar el filtro, **en el evento**.
- Un botón por página, con `aria-current`.
- Contar bien la última página.

### Antes de empezar

- S04-N01.

### Explicación

#### Qué se guarda
Solo el **número de página**. Todo lo demás se calcula:

```tsx
const POR_PAGINA = 5;
const [pagina, setPagina] = useState(1);

const paginas = Math.max(1, Math.ceil(ordenadas.length / POR_PAGINA));   // cuántas hay
const enPagina = ordenadas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
const desde = (pagina - 1) * POR_PAGINA + 1;
const hasta = Math.min(pagina * POR_PAGINA, ordenadas.length);
```

#### Los botones
```tsx
<nav aria-label="Páginas">
  <button disabled={pagina === 1} onClick={() => setPagina(pagina - 1)}>Anterior</button>
  {Array.from({ length: paginas }, (_, i) => i + 1).map((n) => (
    <button key={n} aria-current={n === pagina ? 'page' : undefined} onClick={() => setPagina(n)}>{n}</button>
  ))}
  <button disabled={pagina === paginas} onClick={() => setPagina(pagina + 1)}>Siguiente</button>
</nav>
```

#### Cuando cambia el filtro
La página tiene sentido **para una lista**: si la lista cambia (otra línea, otra búsqueda), se vuelve a la 1. En el mismo evento:

```tsx
function elegirLinea(nueva: string) {
  setLinea(nueva);
  setPagina(1);
}
```

### Código de ejemplo

```tsx
import { useState } from 'react';

const NUMEROS = Array.from({ length: 12 }, (_, i) => `Salida ${i + 1}`);
const POR_PAGINA = 5;

export default function Paginas() {
  const [pagina, setPagina] = useState(1);
  const paginas = Math.ceil(NUMEROS.length / POR_PAGINA);
  const enPagina = NUMEROS.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);

  return (
    <>
      <ul>
        {enPagina.map((n) => <li key={n}>{n}</li>)}
      </ul>
      <button disabled={pagina === 1} onClick={() => setPagina(pagina - 1)}>Anterior</button>
      <span> {pagina} de {paginas} </span>
      <button disabled={pagina === paginas} onClick={() => setPagina(pagina + 1)}>Siguiente</button>
    </>
  );
}
```

### ¿Para qué sirve?

Toda lista larga se pagina: los resultados de un buscador, los pedidos de un negocio, las fichas de una escuela. Y casi todos los errores de las páginas están en los bordes: la primera, la última y la que deja de existir cuando se filtra.

### Errores habituales

- **`slice(pagina * 5, …)`** sin el `- 1`: la página 1 arranca en la fila 6.
- **No volver a la 1** al filtrar: *Página 4 de 1*, vacía.
- **Volver a la 1 con un efecto** que mira el filtro: anda, pero dibuja una vez de más y es más difícil de seguir.
- **El «hasta» de la última página** sin `Math.min`.

### Referencias

- [MDN: Array.prototype.slice](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Global_Objects/Array/slice) (en castellano).
- [MDN: aria-current](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current) (en inglés).
- [React: quizás no necesitás un efecto](https://es.react.dev/learn/you-might-not-need-an-effect) (en castellano).

### Micro-misión S04-N02-P1 · De a cinco

```meta
lugar: La Estación de los Tranvías de Luz, el tablero
personajes: Vex, Gheco, Carmela
criatura: slime
carta: Páginas | se guarda el número de página · las filas de esa página se calculan con slice · Math.ceil da cuántas páginas hay
recompensa: xp 10, oro 10
```

#### Escena
El tablero de la Estación es enorme: 18 filas de golpe, y en el celular hay que bajar y bajar. Carmela quiere mostrarlas **de a cinco**, como el tablero de verdad, que pasa de página cada tanto.

#### Gheco sugiere
Se **guarda** el número de página; las filas que se ven se **calculan** con `slice`, que corta un pedazo de la lista (desde, hasta sin incluirlo):

```tsx
const POR_PAGINA = 5;
const paginas = Math.max(1, Math.ceil(ordenadas.length / POR_PAGINA));
const enPagina = ordenadas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
```

En la página 1, `slice(0, 5)`; en la 2, `slice(5, 10)`. `Math.ceil` redondea para arriba: 18 / 5 = 3,6 → **4** páginas. Con `Math.max(1, …)`, aunque no haya nada, hay una página.

#### Desafío
Mostrá solo las filas de la página.

#### Pasos
1. Tocá **Ejecutar**: se ven las 18.
2. Cambiá `const enPagina = ordenadas;` por el `slice` de la sugerencia.
3. Tocá **Ejecutar**: cinco filas, página 1 de 4.

#### Archivos
horarios.ts
```ts
// Las salidas de la mañana (las mismas que tiene el Puerto en /puerto/tranvias)
export type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };

export const SALIDAS: Salida[] = [
  { id: 1, linea: 'Azul', destino: 'Arcade de Luz', hora: '08:05', anden: 1 },
  { id: 2, linea: 'Roja', destino: 'Aduana', hora: '08:10', anden: 2 },
  { id: 3, linea: 'Verde', destino: 'Invernadero de Cristal', hora: '08:20', anden: 3 },
  { id: 4, linea: 'Azul', destino: 'Talleres de Piezas', hora: '08:25', anden: 1 },
  { id: 5, linea: 'Roja', destino: 'Borde', hora: '08:40', anden: 2 },
  { id: 6, linea: 'Violeta', destino: 'Muelle de los Espejos', hora: '08:45', anden: 4 },
  { id: 7, linea: 'Azul', destino: 'Núcleo Prisma', hora: '09:00', anden: 1 },
  { id: 8, linea: 'Roja', destino: 'Gran Antena', hora: '09:15', anden: 2 },
  { id: 9, linea: 'Violeta', destino: 'Torre del Vidriero', hora: '09:20', anden: 4 },
  { id: 10, linea: 'Azul', destino: 'Avenidas de Carteles', hora: '09:30', anden: 1 },
  { id: 11, linea: 'Roja', destino: 'Borde', hora: '09:45', anden: 2 },
  { id: 12, linea: 'Verde', destino: 'Invernadero de Cristal', hora: '10:00', anden: 3 },
  { id: 13, linea: 'Azul', destino: 'Arcade de Luz', hora: '10:05', anden: 1 },
  { id: 14, linea: 'Violeta', destino: 'Muelle de los Espejos', hora: '10:30', anden: 4 },
  { id: 15, linea: 'Roja', destino: 'Aduana', hora: '10:40', anden: 2 },
  { id: 16, linea: 'Azul', destino: 'Talleres de Piezas', hora: '11:00', anden: 1 },
  { id: 17, linea: 'Roja', destino: 'Gran Antena', hora: '11:20', anden: 2 },
  { id: 18, linea: 'Violeta', destino: 'Torre del Vidriero', hora: '11:45', anden: 4 },
];

// Para buscar sin que importen las tildes ni las mayúsculas: «Núcleo» → «nucleo»
export const comparable = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
```

#### Estado
```
tbody tr #
#paginas
tbody tr:last-child td:first-child
```

#### Código inicial
```tsx
import { useState } from 'react';
import { SALIDAS, comparable } from './horarios';

const POR_PAGINA = 5;

export default function Tablero() {
  const [linea, setLinea] = useState('todas');
  const [q, setQ] = useState('');
  const [orden, setOrden] = useState<'hora' | 'destino'>('hora');
  const [pagina, setPagina] = useState(1);

  const visibles = SALIDAS.filter(
    (s) => (linea === 'todas' || s.linea === linea) && comparable(s.destino).includes(comparable(q)),
  );
  const ordenadas = [...visibles].sort((a, b) => a[orden].localeCompare(b[orden], 'es'));
  const paginas = Math.max(1, Math.ceil(ordenadas.length / POR_PAGINA));
  const enPagina = ordenadas   // acá: solo las de esta página;
  const desde = (pagina - 1) * POR_PAGINA + 1;
  const hasta = Math.min(pagina * POR_PAGINA, ordenadas.length);

  function elegirLinea(nueva: string) {
    setLinea(nueva);
    setPagina(1);
  }

  function buscar(texto: string) {
    setQ(texto);
    setPagina(1);
  }

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => elegirLinea(e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => buscar(e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col" aria-sort={orden === 'hora' ? 'ascending' : 'none'}>
              <button onClick={() => setOrden('hora')}>Hora</button>
            </th>
            <th scope="col">Línea</th>
            <th scope="col" aria-sort={orden === 'destino' ? 'ascending' : 'none'}>
              <button onClick={() => setOrden('destino')}>Destino</button>
            </th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {enPagina.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p id="mostrando">Mostrando {desde}–{hasta} de {ordenadas.length}</p>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => setPagina(pagina - 1)}>Anterior</button>
        {Array.from({ length: paginas }, (_, i) => i + 1).map((n) => (
          <button key={n} aria-current={n === pagina ? 'page' : undefined} onClick={() => setPagina(n)}>
            {n}
          </button>
        ))}
        <button disabled={pagina === paginas} onClick={() => setPagina(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {paginas}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
tbody tr #: 5
#paginas: Página 1 de 4
tbody tr:last-child td:first-child: 08:40
```

#### Solución
```tsx
import { useState } from 'react';
import { SALIDAS, comparable } from './horarios';

const POR_PAGINA = 5;

export default function Tablero() {
  const [linea, setLinea] = useState('todas');
  const [q, setQ] = useState('');
  const [orden, setOrden] = useState<'hora' | 'destino'>('hora');
  const [pagina, setPagina] = useState(1);

  const visibles = SALIDAS.filter(
    (s) => (linea === 'todas' || s.linea === linea) && comparable(s.destino).includes(comparable(q)),
  );
  const ordenadas = [...visibles].sort((a, b) => a[orden].localeCompare(b[orden], 'es'));
  const paginas = Math.max(1, Math.ceil(ordenadas.length / POR_PAGINA));
  const enPagina = ordenadas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const desde = (pagina - 1) * POR_PAGINA + 1;
  const hasta = Math.min(pagina * POR_PAGINA, ordenadas.length);

  function elegirLinea(nueva: string) {
    setLinea(nueva);
    setPagina(1);
  }

  function buscar(texto: string) {
    setQ(texto);
    setPagina(1);
  }

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => elegirLinea(e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => buscar(e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col" aria-sort={orden === 'hora' ? 'ascending' : 'none'}>
              <button onClick={() => setOrden('hora')}>Hora</button>
            </th>
            <th scope="col">Línea</th>
            <th scope="col" aria-sort={orden === 'destino' ? 'ascending' : 'none'}>
              <button onClick={() => setOrden('destino')}>Destino</button>
            </th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {enPagina.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p id="mostrando">Mostrando {desde}–{hasta} de {ordenadas.length}</p>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => setPagina(pagina - 1)}>Anterior</button>
        {Array.from({ length: paginas }, (_, i) => i + 1).map((n) => (
          <button key={n} aria-current={n === pagina ? 'page' : undefined} onClick={() => setPagina(n)}>
            {n}
          </button>
        ))}
        <button disabled={pagina === paginas} onClick={() => setPagina(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {paginas}</p>
    </main>
  );
}
```

#### Al superarla
Cinco filas de luz, y abajo, *Página 1 de 4*. Carmela respira: —Así se lee de un vistazo.

#### Imagen
- El tablero de la Estación de los Tranvías de Luz (un andén largo de vidrio con techo de arcos, tranvías de luz de colores —rojo, azul, verde y violeta— y un tablero enorme de salidas colgado del techo), con cinco filas y un indicador de páginas.
- Carmela (jefa de la Estación, unos 60 años, gorra de jefa con una franja de luz, chaleco cerrado azul noche, un silbato de luz colgado del cuello) con un dedo en el mentón.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco; un slime de estática se resbala de la fila seis.

### Micro-misión S04-N02-P2 · La página cinco de cuatro

```meta
lugar: La Estación de los Tranvías de Luz, el tablero
personajes: Vex, Gheco, Carmela, Bru
criatura: goblin
carta: Los bordes | Anterior se apaga en la primera · Siguiente, en la última · disabled={pagina === paginas}
recompensa: xp 10, oro 10
```

#### Escena
Bru toca *Siguiente* una y otra vez, por diversión: página 2, 3, 4… y **5 de 4**, con la tabla vacía.

#### Gheco sugiere
Los botones tienen que **apagarse en los bordes**: *Anterior* en la primera página y *Siguiente* en la última.

```tsx
<button disabled={pagina === 1} …>Anterior</button>
<button disabled={pagina === paginas} …>Siguiente</button>
```

Un botón apagado no se puede tocar, y el lector dice que está deshabilitado.

#### Desafío
Apagá los botones en los bordes.

#### Pasos
1. Tocá **Ejecutar**: con cuatro toques, *Página 5 de 4*.
2. Agregá `disabled` a los dos botones, como en la sugerencia.
3. Tocá **Ejecutar**: se queda en la 4, con *Siguiente* apagado.

#### Archivos
horarios.ts
```ts
// Las salidas de la mañana (las mismas que tiene el Puerto en /puerto/tranvias)
export type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };

export const SALIDAS: Salida[] = [
  { id: 1, linea: 'Azul', destino: 'Arcade de Luz', hora: '08:05', anden: 1 },
  { id: 2, linea: 'Roja', destino: 'Aduana', hora: '08:10', anden: 2 },
  { id: 3, linea: 'Verde', destino: 'Invernadero de Cristal', hora: '08:20', anden: 3 },
  { id: 4, linea: 'Azul', destino: 'Talleres de Piezas', hora: '08:25', anden: 1 },
  { id: 5, linea: 'Roja', destino: 'Borde', hora: '08:40', anden: 2 },
  { id: 6, linea: 'Violeta', destino: 'Muelle de los Espejos', hora: '08:45', anden: 4 },
  { id: 7, linea: 'Azul', destino: 'Núcleo Prisma', hora: '09:00', anden: 1 },
  { id: 8, linea: 'Roja', destino: 'Gran Antena', hora: '09:15', anden: 2 },
  { id: 9, linea: 'Violeta', destino: 'Torre del Vidriero', hora: '09:20', anden: 4 },
  { id: 10, linea: 'Azul', destino: 'Avenidas de Carteles', hora: '09:30', anden: 1 },
  { id: 11, linea: 'Roja', destino: 'Borde', hora: '09:45', anden: 2 },
  { id: 12, linea: 'Verde', destino: 'Invernadero de Cristal', hora: '10:00', anden: 3 },
  { id: 13, linea: 'Azul', destino: 'Arcade de Luz', hora: '10:05', anden: 1 },
  { id: 14, linea: 'Violeta', destino: 'Muelle de los Espejos', hora: '10:30', anden: 4 },
  { id: 15, linea: 'Roja', destino: 'Aduana', hora: '10:40', anden: 2 },
  { id: 16, linea: 'Azul', destino: 'Talleres de Piezas', hora: '11:00', anden: 1 },
  { id: 17, linea: 'Roja', destino: 'Gran Antena', hora: '11:20', anden: 2 },
  { id: 18, linea: 'Violeta', destino: 'Torre del Vidriero', hora: '11:45', anden: 4 },
];

// Para buscar sin que importen las tildes ni las mayúsculas: «Núcleo» → «nucleo»
export const comparable = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
```

#### Eventos
```
click button "Siguiente"
click button "Siguiente"
click button "Siguiente"
click button "Siguiente"
```

#### Estado
```
#paginas
tbody tr #
nav button:last-child @disabled
```

#### Código inicial
```tsx
import { useState } from 'react';
import { SALIDAS, comparable } from './horarios';

const POR_PAGINA = 5;

export default function Tablero() {
  const [linea, setLinea] = useState('todas');
  const [q, setQ] = useState('');
  const [orden, setOrden] = useState<'hora' | 'destino'>('hora');
  const [pagina, setPagina] = useState(1);

  const visibles = SALIDAS.filter(
    (s) => (linea === 'todas' || s.linea === linea) && comparable(s.destino).includes(comparable(q)),
  );
  const ordenadas = [...visibles].sort((a, b) => a[orden].localeCompare(b[orden], 'es'));
  const paginas = Math.max(1, Math.ceil(ordenadas.length / POR_PAGINA));
  const enPagina = ordenadas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const desde = (pagina - 1) * POR_PAGINA + 1;
  const hasta = Math.min(pagina * POR_PAGINA, ordenadas.length);

  function elegirLinea(nueva: string) {
    setLinea(nueva);
    setPagina(1);
  }

  function buscar(texto: string) {
    setQ(texto);
    setPagina(1);
  }

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => elegirLinea(e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => buscar(e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col" aria-sort={orden === 'hora' ? 'ascending' : 'none'}>
              <button onClick={() => setOrden('hora')}>Hora</button>
            </th>
            <th scope="col">Línea</th>
            <th scope="col" aria-sort={orden === 'destino' ? 'ascending' : 'none'}>
              <button onClick={() => setOrden('destino')}>Destino</button>
            </th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {enPagina.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p id="mostrando">Mostrando {desde}–{hasta} de {ordenadas.length}</p>
      <nav aria-label="Páginas">
        <button onClick={() => setPagina(pagina - 1)}>Anterior</button>
        {Array.from({ length: paginas }, (_, i) => i + 1).map((n) => (
          <button key={n} aria-current={n === pagina ? 'page' : undefined} onClick={() => setPagina(n)}>
            {n}
          </button>
        ))}
        <button onClick={() => setPagina(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {paginas}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
#paginas: Página 4 de 4
tbody tr #: 3
nav button:last-child @disabled: sí
```

#### Solución
```tsx
import { useState } from 'react';
import { SALIDAS, comparable } from './horarios';

const POR_PAGINA = 5;

export default function Tablero() {
  const [linea, setLinea] = useState('todas');
  const [q, setQ] = useState('');
  const [orden, setOrden] = useState<'hora' | 'destino'>('hora');
  const [pagina, setPagina] = useState(1);

  const visibles = SALIDAS.filter(
    (s) => (linea === 'todas' || s.linea === linea) && comparable(s.destino).includes(comparable(q)),
  );
  const ordenadas = [...visibles].sort((a, b) => a[orden].localeCompare(b[orden], 'es'));
  const paginas = Math.max(1, Math.ceil(ordenadas.length / POR_PAGINA));
  const enPagina = ordenadas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const desde = (pagina - 1) * POR_PAGINA + 1;
  const hasta = Math.min(pagina * POR_PAGINA, ordenadas.length);

  function elegirLinea(nueva: string) {
    setLinea(nueva);
    setPagina(1);
  }

  function buscar(texto: string) {
    setQ(texto);
    setPagina(1);
  }

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => elegirLinea(e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => buscar(e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col" aria-sort={orden === 'hora' ? 'ascending' : 'none'}>
              <button onClick={() => setOrden('hora')}>Hora</button>
            </th>
            <th scope="col">Línea</th>
            <th scope="col" aria-sort={orden === 'destino' ? 'ascending' : 'none'}>
              <button onClick={() => setOrden('destino')}>Destino</button>
            </th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {enPagina.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p id="mostrando">Mostrando {desde}–{hasta} de {ordenadas.length}</p>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => setPagina(pagina - 1)}>Anterior</button>
        {Array.from({ length: paginas }, (_, i) => i + 1).map((n) => (
          <button key={n} aria-current={n === pagina ? 'page' : undefined} onClick={() => setPagina(n)}>
            {n}
          </button>
        ))}
        <button disabled={pagina === paginas} onClick={() => setPagina(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {paginas}</p>
    </main>
  );
}
```

#### Al superarla
Bru toca *Siguiente* en la página 4… y no pasa nada. Lo intenta de nuevo, por las dudas. Nada. Se va a jugar con el silbato de Carmela.

#### Imagen
- El tablero de la Estación de los Tranvías de Luz (un andén largo de vidrio con techo de arcos, tranvías de luz de colores —rojo, azul, verde y violeta— y un tablero enorme de salidas colgado del techo) en la última página; el botón *Siguiente* apagado.
- Bru (chico de 8, campera amarilla y una linterna de juguete) aprieta el botón apagado.
- Carmela (jefa de la Estación, unos 60 años, gorra de jefa con una franja de luz, chaleco cerrado azul noche, un silbato de luz colgado del cuello), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco; un goblin de estática que agregaba páginas vacías.

### Micro-misión S04-N02-P3 · La página que no existe

```meta
lugar: La Estación de los Tranvías de Luz, el andén 3
personajes: Vex, Gheco, Carmela, Brizna
carta: Volver a la 1 | al cambiar el filtro o la búsqueda, la página vuelve a 1 · en el mismo evento, no en un efecto
recompensa: xp 10, oro 10
```

#### Escena
Brizna, que va al Invernadero, está en la página 4 del tablero y elige la línea *Verde*. El tablero queda **vacío**: *Página 4 de 1*.

#### Gheco sugiere
La línea verde tiene una sola página, pero `pagina` quedó en 4. Cada vez que cambia **lo que se muestra** (la línea o la búsqueda), la página tiene que volver a 1. Se hace **en el mismo evento** que cambia el filtro:

```tsx
function elegirLinea(nueva: string) {
  setLinea(nueva);
  setPagina(1);
}
```

No hace falta un efecto: cuando sabés **qué evento** cambió algo, el cambio va ahí (R03, «quizás no necesitás un efecto»).

#### Desafío
Volvé a la página 1 al filtrar o al buscar.

#### Pasos
1. Tocá **Ejecutar**: con *Verde*, la tabla queda vacía.
2. En `elegirLinea` y en `buscar`, agregá `setPagina(1);`.
3. Tocá **Ejecutar**.

#### Archivos
horarios.ts
```ts
// Las salidas de la mañana (las mismas que tiene el Puerto en /puerto/tranvias)
export type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };

export const SALIDAS: Salida[] = [
  { id: 1, linea: 'Azul', destino: 'Arcade de Luz', hora: '08:05', anden: 1 },
  { id: 2, linea: 'Roja', destino: 'Aduana', hora: '08:10', anden: 2 },
  { id: 3, linea: 'Verde', destino: 'Invernadero de Cristal', hora: '08:20', anden: 3 },
  { id: 4, linea: 'Azul', destino: 'Talleres de Piezas', hora: '08:25', anden: 1 },
  { id: 5, linea: 'Roja', destino: 'Borde', hora: '08:40', anden: 2 },
  { id: 6, linea: 'Violeta', destino: 'Muelle de los Espejos', hora: '08:45', anden: 4 },
  { id: 7, linea: 'Azul', destino: 'Núcleo Prisma', hora: '09:00', anden: 1 },
  { id: 8, linea: 'Roja', destino: 'Gran Antena', hora: '09:15', anden: 2 },
  { id: 9, linea: 'Violeta', destino: 'Torre del Vidriero', hora: '09:20', anden: 4 },
  { id: 10, linea: 'Azul', destino: 'Avenidas de Carteles', hora: '09:30', anden: 1 },
  { id: 11, linea: 'Roja', destino: 'Borde', hora: '09:45', anden: 2 },
  { id: 12, linea: 'Verde', destino: 'Invernadero de Cristal', hora: '10:00', anden: 3 },
  { id: 13, linea: 'Azul', destino: 'Arcade de Luz', hora: '10:05', anden: 1 },
  { id: 14, linea: 'Violeta', destino: 'Muelle de los Espejos', hora: '10:30', anden: 4 },
  { id: 15, linea: 'Roja', destino: 'Aduana', hora: '10:40', anden: 2 },
  { id: 16, linea: 'Azul', destino: 'Talleres de Piezas', hora: '11:00', anden: 1 },
  { id: 17, linea: 'Roja', destino: 'Gran Antena', hora: '11:20', anden: 2 },
  { id: 18, linea: 'Violeta', destino: 'Torre del Vidriero', hora: '11:45', anden: 4 },
];

// Para buscar sin que importen las tildes ni las mayúsculas: «Núcleo» → «nucleo»
export const comparable = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
```

#### Eventos
```
click button "Siguiente"
click button "Siguiente"
click button "Siguiente"
elegir #linea Verde
```

#### Estado
```
#paginas
tbody tr #
```

#### Código inicial
```tsx
import { useState } from 'react';
import { SALIDAS, comparable } from './horarios';

const POR_PAGINA = 5;

export default function Tablero() {
  const [linea, setLinea] = useState('todas');
  const [q, setQ] = useState('');
  const [orden, setOrden] = useState<'hora' | 'destino'>('hora');
  const [pagina, setPagina] = useState(1);

  const visibles = SALIDAS.filter(
    (s) => (linea === 'todas' || s.linea === linea) && comparable(s.destino).includes(comparable(q)),
  );
  const ordenadas = [...visibles].sort((a, b) => a[orden].localeCompare(b[orden], 'es'));
  const paginas = Math.max(1, Math.ceil(ordenadas.length / POR_PAGINA));
  const enPagina = ordenadas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const desde = (pagina - 1) * POR_PAGINA + 1;
  const hasta = Math.min(pagina * POR_PAGINA, ordenadas.length);

  function elegirLinea(nueva: string) {
    setLinea(nueva);
  }

  function buscar(texto: string) {
    setQ(texto);
  }

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => elegirLinea(e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => buscar(e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col" aria-sort={orden === 'hora' ? 'ascending' : 'none'}>
              <button onClick={() => setOrden('hora')}>Hora</button>
            </th>
            <th scope="col">Línea</th>
            <th scope="col" aria-sort={orden === 'destino' ? 'ascending' : 'none'}>
              <button onClick={() => setOrden('destino')}>Destino</button>
            </th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {enPagina.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p id="mostrando">Mostrando {desde}–{hasta} de {ordenadas.length}</p>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => setPagina(pagina - 1)}>Anterior</button>
        {Array.from({ length: paginas }, (_, i) => i + 1).map((n) => (
          <button key={n} aria-current={n === pagina ? 'page' : undefined} onClick={() => setPagina(n)}>
            {n}
          </button>
        ))}
        <button disabled={pagina === paginas} onClick={() => setPagina(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {paginas}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
#paginas: Página 1 de 1
tbody tr #: 2
```

#### Solución
```tsx
import { useState } from 'react';
import { SALIDAS, comparable } from './horarios';

const POR_PAGINA = 5;

export default function Tablero() {
  const [linea, setLinea] = useState('todas');
  const [q, setQ] = useState('');
  const [orden, setOrden] = useState<'hora' | 'destino'>('hora');
  const [pagina, setPagina] = useState(1);

  const visibles = SALIDAS.filter(
    (s) => (linea === 'todas' || s.linea === linea) && comparable(s.destino).includes(comparable(q)),
  );
  const ordenadas = [...visibles].sort((a, b) => a[orden].localeCompare(b[orden], 'es'));
  const paginas = Math.max(1, Math.ceil(ordenadas.length / POR_PAGINA));
  const enPagina = ordenadas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const desde = (pagina - 1) * POR_PAGINA + 1;
  const hasta = Math.min(pagina * POR_PAGINA, ordenadas.length);

  function elegirLinea(nueva: string) {
    setLinea(nueva);
    setPagina(1);
  }

  function buscar(texto: string) {
    setQ(texto);
    setPagina(1);
  }

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => elegirLinea(e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => buscar(e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col" aria-sort={orden === 'hora' ? 'ascending' : 'none'}>
              <button onClick={() => setOrden('hora')}>Hora</button>
            </th>
            <th scope="col">Línea</th>
            <th scope="col" aria-sort={orden === 'destino' ? 'ascending' : 'none'}>
              <button onClick={() => setOrden('destino')}>Destino</button>
            </th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {enPagina.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p id="mostrando">Mostrando {desde}–{hasta} de {ordenadas.length}</p>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => setPagina(pagina - 1)}>Anterior</button>
        {Array.from({ length: paginas }, (_, i) => i + 1).map((n) => (
          <button key={n} aria-current={n === pagina ? 'page' : undefined} onClick={() => setPagina(n)}>
            {n}
          </button>
        ))}
        <button disabled={pagina === paginas} onClick={() => setPagina(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {paginas}</p>
    </main>
  );
}
```

#### Al superarla
Dos salidas verdes al Invernadero, a las 08:20 y a las 10:00. Brizna se acomoda la ramita de vidrio en el pelo y sube al tranvía de las 10.

#### Imagen
- El andén 3 de la Estación de los Tranvías de Luz (un andén largo de vidrio con techo de arcos, tranvías de luz de colores —rojo, azul, verde y violeta— y un tablero enorme de salidas colgado del techo); un tranvía verde con macetas de vidrio en las ventanas.
- Brizna (jardinera de unos 40 años, pelo canoso corto con una ramita de vidrio, delantal cerrado verde oscuro) sube con una maceta en brazos.
- Carmela (jefa de la Estación, unos 60 años, gorra de jefa con una franja de luz, chaleco cerrado azul noche, un silbato de luz colgado del cuello), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S04-N02-P4 · Saltar a la tres

```meta
lugar: La Estación de los Tranvías de Luz, el tablero
personajes: Vex, Gheco, Carmela, Amancio
carta: Un botón por página | Array.from({ length: paginas }) · aria-current="page" en la actual · adentro de un <nav> con nombre
recompensa: xp 15, monedas 5
```

#### Escena
Amancio quiere ir directo a las salidas de las 10. Con solo *Anterior* y *Siguiente*, tiene que pasar página por página, y su lector no le dice en cuál está.

#### Gheco sugiere
Un botón **por página**. Para hacer una lista de números del 1 a `paginas`:

```tsx
Array.from({ length: paginas }, (_, i) => i + 1)   // [1, 2, 3, 4]
```

Y en el botón de la página actual, `aria-current="page"`: el lector dice *«página actual»*.

```tsx
{Array.from({ length: paginas }, (_, i) => i + 1).map((n) => (
  <button key={n} aria-current={n === pagina ? 'page' : undefined} onClick={() => setPagina(n)}>
    {n}
  </button>
))}
```

Todo va adentro de `<nav aria-label="Páginas">` (que ya está).

#### Desafío
Poné un botón por página.

#### Pasos
1. Tocá **Ejecutar**: no hay botones con número.
2. En lugar del comentario del `<nav>`, escribí el `map` de la sugerencia.
3. Tocá **Ejecutar**: se toca el **3**.

#### Archivos
horarios.ts
```ts
// Las salidas de la mañana (las mismas que tiene el Puerto en /puerto/tranvias)
export type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };

export const SALIDAS: Salida[] = [
  { id: 1, linea: 'Azul', destino: 'Arcade de Luz', hora: '08:05', anden: 1 },
  { id: 2, linea: 'Roja', destino: 'Aduana', hora: '08:10', anden: 2 },
  { id: 3, linea: 'Verde', destino: 'Invernadero de Cristal', hora: '08:20', anden: 3 },
  { id: 4, linea: 'Azul', destino: 'Talleres de Piezas', hora: '08:25', anden: 1 },
  { id: 5, linea: 'Roja', destino: 'Borde', hora: '08:40', anden: 2 },
  { id: 6, linea: 'Violeta', destino: 'Muelle de los Espejos', hora: '08:45', anden: 4 },
  { id: 7, linea: 'Azul', destino: 'Núcleo Prisma', hora: '09:00', anden: 1 },
  { id: 8, linea: 'Roja', destino: 'Gran Antena', hora: '09:15', anden: 2 },
  { id: 9, linea: 'Violeta', destino: 'Torre del Vidriero', hora: '09:20', anden: 4 },
  { id: 10, linea: 'Azul', destino: 'Avenidas de Carteles', hora: '09:30', anden: 1 },
  { id: 11, linea: 'Roja', destino: 'Borde', hora: '09:45', anden: 2 },
  { id: 12, linea: 'Verde', destino: 'Invernadero de Cristal', hora: '10:00', anden: 3 },
  { id: 13, linea: 'Azul', destino: 'Arcade de Luz', hora: '10:05', anden: 1 },
  { id: 14, linea: 'Violeta', destino: 'Muelle de los Espejos', hora: '10:30', anden: 4 },
  { id: 15, linea: 'Roja', destino: 'Aduana', hora: '10:40', anden: 2 },
  { id: 16, linea: 'Azul', destino: 'Talleres de Piezas', hora: '11:00', anden: 1 },
  { id: 17, linea: 'Roja', destino: 'Gran Antena', hora: '11:20', anden: 2 },
  { id: 18, linea: 'Violeta', destino: 'Torre del Vidriero', hora: '11:45', anden: 4 },
];

// Para buscar sin que importen las tildes ni las mayúsculas: «Núcleo» → «nucleo»
export const comparable = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
```

#### Eventos
```
click nav button:nth-child(4)
```

#### Estado
```
nav button #
[aria-current=page]
#paginas
```

#### Código inicial
```tsx
import { useState } from 'react';
import { SALIDAS, comparable } from './horarios';

const POR_PAGINA = 5;

export default function Tablero() {
  const [linea, setLinea] = useState('todas');
  const [q, setQ] = useState('');
  const [orden, setOrden] = useState<'hora' | 'destino'>('hora');
  const [pagina, setPagina] = useState(1);

  const visibles = SALIDAS.filter(
    (s) => (linea === 'todas' || s.linea === linea) && comparable(s.destino).includes(comparable(q)),
  );
  const ordenadas = [...visibles].sort((a, b) => a[orden].localeCompare(b[orden], 'es'));
  const paginas = Math.max(1, Math.ceil(ordenadas.length / POR_PAGINA));
  const enPagina = ordenadas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const desde = (pagina - 1) * POR_PAGINA + 1;
  const hasta = Math.min(pagina * POR_PAGINA, ordenadas.length);

  function elegirLinea(nueva: string) {
    setLinea(nueva);
    setPagina(1);
  }

  function buscar(texto: string) {
    setQ(texto);
    setPagina(1);
  }

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => elegirLinea(e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => buscar(e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col" aria-sort={orden === 'hora' ? 'ascending' : 'none'}>
              <button onClick={() => setOrden('hora')}>Hora</button>
            </th>
            <th scope="col">Línea</th>
            <th scope="col" aria-sort={orden === 'destino' ? 'ascending' : 'none'}>
              <button onClick={() => setOrden('destino')}>Destino</button>
            </th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {enPagina.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p id="mostrando">Mostrando {desde}–{hasta} de {ordenadas.length}</p>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => setPagina(pagina - 1)}>Anterior</button>
        {/* acá: un botón por página */}
        <button disabled={pagina === paginas} onClick={() => setPagina(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {paginas}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
nav button #: 6
[aria-current=page]: 3
#paginas: Página 3 de 4
```

#### Solución
```tsx
import { useState } from 'react';
import { SALIDAS, comparable } from './horarios';

const POR_PAGINA = 5;

export default function Tablero() {
  const [linea, setLinea] = useState('todas');
  const [q, setQ] = useState('');
  const [orden, setOrden] = useState<'hora' | 'destino'>('hora');
  const [pagina, setPagina] = useState(1);

  const visibles = SALIDAS.filter(
    (s) => (linea === 'todas' || s.linea === linea) && comparable(s.destino).includes(comparable(q)),
  );
  const ordenadas = [...visibles].sort((a, b) => a[orden].localeCompare(b[orden], 'es'));
  const paginas = Math.max(1, Math.ceil(ordenadas.length / POR_PAGINA));
  const enPagina = ordenadas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const desde = (pagina - 1) * POR_PAGINA + 1;
  const hasta = Math.min(pagina * POR_PAGINA, ordenadas.length);

  function elegirLinea(nueva: string) {
    setLinea(nueva);
    setPagina(1);
  }

  function buscar(texto: string) {
    setQ(texto);
    setPagina(1);
  }

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => elegirLinea(e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => buscar(e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col" aria-sort={orden === 'hora' ? 'ascending' : 'none'}>
              <button onClick={() => setOrden('hora')}>Hora</button>
            </th>
            <th scope="col">Línea</th>
            <th scope="col" aria-sort={orden === 'destino' ? 'ascending' : 'none'}>
              <button onClick={() => setOrden('destino')}>Destino</button>
            </th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {enPagina.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p id="mostrando">Mostrando {desde}–{hasta} de {ordenadas.length}</p>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => setPagina(pagina - 1)}>Anterior</button>
        {Array.from({ length: paginas }, (_, i) => i + 1).map((n) => (
          <button key={n} aria-current={n === pagina ? 'page' : undefined} onClick={() => setPagina(n)}>
            {n}
          </button>
        ))}
        <button disabled={pagina === paginas} onClick={() => setPagina(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {paginas}</p>
    </main>
  );
}
```

#### Al superarla
El lector de Amancio dice: *«3, botón, página actual»*. Amancio sonríe: —Ahora sé dónde estoy parado. En la Estación, eso es todo.

#### Imagen
- El tablero de la Estación de los Tranvías de Luz (un andén largo de vidrio con techo de arcos, tranvías de luz de colores —rojo, azul, verde y violeta— y un tablero enorme de salidas colgado del techo) con botones numerados de luz; el 3 encendido.
- Amancio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) con su perro guía de cristal.
- Carmela (jefa de la Estación, unos 60 años, gorra de jefa con una franja de luz, chaleco cerrado azul noche, un silbato de luz colgado del cuello), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S04-N02-P5 · Mostrando 16 a 18

```meta
lugar: La Estación de los Tranvías de Luz, el tablero
personajes: Vex, Gheco, Carmela, Zus
criatura: orc
carta: Cuentas de borde | la última página puede tener menos · Math.min(pagina * 5, total) · revisar siempre la última
recompensa: xp 15, monedas 5
```

#### Escena
Zus revisa el tablero con su ojo ámbar. En la última página dice *Mostrando 16–20 de 18*. —¿Veinte de dieciocho? —se ofende Zus, que es muy ordenado.

#### Gheco sugiere
En la última página, `pagina * POR_PAGINA` se pasa del total: la última página puede tener **menos** filas. El «hasta» es el **menor** entre los dos:

```tsx
const hasta = Math.min(pagina * POR_PAGINA, ordenadas.length);
```

Con las páginas, **revisá siempre la primera y la última**: ahí se esconden los errores de cuentas.

#### Desafío
Corregí el «hasta» de la última página.

#### Pasos
1. Tocá **Ejecutar**: en la página 4 dice *16–20*.
2. Cambiá `const hasta = pagina * POR_PAGINA;` por el `Math.min` de la sugerencia.
3. Tocá **Ejecutar**.

#### Archivos
horarios.ts
```ts
// Las salidas de la mañana (las mismas que tiene el Puerto en /puerto/tranvias)
export type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };

export const SALIDAS: Salida[] = [
  { id: 1, linea: 'Azul', destino: 'Arcade de Luz', hora: '08:05', anden: 1 },
  { id: 2, linea: 'Roja', destino: 'Aduana', hora: '08:10', anden: 2 },
  { id: 3, linea: 'Verde', destino: 'Invernadero de Cristal', hora: '08:20', anden: 3 },
  { id: 4, linea: 'Azul', destino: 'Talleres de Piezas', hora: '08:25', anden: 1 },
  { id: 5, linea: 'Roja', destino: 'Borde', hora: '08:40', anden: 2 },
  { id: 6, linea: 'Violeta', destino: 'Muelle de los Espejos', hora: '08:45', anden: 4 },
  { id: 7, linea: 'Azul', destino: 'Núcleo Prisma', hora: '09:00', anden: 1 },
  { id: 8, linea: 'Roja', destino: 'Gran Antena', hora: '09:15', anden: 2 },
  { id: 9, linea: 'Violeta', destino: 'Torre del Vidriero', hora: '09:20', anden: 4 },
  { id: 10, linea: 'Azul', destino: 'Avenidas de Carteles', hora: '09:30', anden: 1 },
  { id: 11, linea: 'Roja', destino: 'Borde', hora: '09:45', anden: 2 },
  { id: 12, linea: 'Verde', destino: 'Invernadero de Cristal', hora: '10:00', anden: 3 },
  { id: 13, linea: 'Azul', destino: 'Arcade de Luz', hora: '10:05', anden: 1 },
  { id: 14, linea: 'Violeta', destino: 'Muelle de los Espejos', hora: '10:30', anden: 4 },
  { id: 15, linea: 'Roja', destino: 'Aduana', hora: '10:40', anden: 2 },
  { id: 16, linea: 'Azul', destino: 'Talleres de Piezas', hora: '11:00', anden: 1 },
  { id: 17, linea: 'Roja', destino: 'Gran Antena', hora: '11:20', anden: 2 },
  { id: 18, linea: 'Violeta', destino: 'Torre del Vidriero', hora: '11:45', anden: 4 },
];

// Para buscar sin que importen las tildes ni las mayúsculas: «Núcleo» → «nucleo»
export const comparable = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
```

#### Eventos
```
click button "Siguiente"
click button "Siguiente"
click button "Siguiente"
```

#### Estado
```
#mostrando
#paginas
```

#### Código inicial
```tsx
import { useState } from 'react';
import { SALIDAS, comparable } from './horarios';

const POR_PAGINA = 5;

export default function Tablero() {
  const [linea, setLinea] = useState('todas');
  const [q, setQ] = useState('');
  const [orden, setOrden] = useState<'hora' | 'destino'>('hora');
  const [pagina, setPagina] = useState(1);

  const visibles = SALIDAS.filter(
    (s) => (linea === 'todas' || s.linea === linea) && comparable(s.destino).includes(comparable(q)),
  );
  const ordenadas = [...visibles].sort((a, b) => a[orden].localeCompare(b[orden], 'es'));
  const paginas = Math.max(1, Math.ceil(ordenadas.length / POR_PAGINA));
  const enPagina = ordenadas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const desde = (pagina - 1) * POR_PAGINA + 1;
  const hasta = pagina * POR_PAGINA;

  function elegirLinea(nueva: string) {
    setLinea(nueva);
    setPagina(1);
  }

  function buscar(texto: string) {
    setQ(texto);
    setPagina(1);
  }

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => elegirLinea(e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => buscar(e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col" aria-sort={orden === 'hora' ? 'ascending' : 'none'}>
              <button onClick={() => setOrden('hora')}>Hora</button>
            </th>
            <th scope="col">Línea</th>
            <th scope="col" aria-sort={orden === 'destino' ? 'ascending' : 'none'}>
              <button onClick={() => setOrden('destino')}>Destino</button>
            </th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {enPagina.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p id="mostrando">Mostrando {desde}–{hasta} de {ordenadas.length}</p>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => setPagina(pagina - 1)}>Anterior</button>
        {Array.from({ length: paginas }, (_, i) => i + 1).map((n) => (
          <button key={n} aria-current={n === pagina ? 'page' : undefined} onClick={() => setPagina(n)}>
            {n}
          </button>
        ))}
        <button disabled={pagina === paginas} onClick={() => setPagina(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {paginas}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
#mostrando: Mostrando 16–18 de 18
#paginas: Página 4 de 4
```

#### Solución
```tsx
import { useState } from 'react';
import { SALIDAS, comparable } from './horarios';

const POR_PAGINA = 5;

export default function Tablero() {
  const [linea, setLinea] = useState('todas');
  const [q, setQ] = useState('');
  const [orden, setOrden] = useState<'hora' | 'destino'>('hora');
  const [pagina, setPagina] = useState(1);

  const visibles = SALIDAS.filter(
    (s) => (linea === 'todas' || s.linea === linea) && comparable(s.destino).includes(comparable(q)),
  );
  const ordenadas = [...visibles].sort((a, b) => a[orden].localeCompare(b[orden], 'es'));
  const paginas = Math.max(1, Math.ceil(ordenadas.length / POR_PAGINA));
  const enPagina = ordenadas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const desde = (pagina - 1) * POR_PAGINA + 1;
  const hasta = Math.min(pagina * POR_PAGINA, ordenadas.length);

  function elegirLinea(nueva: string) {
    setLinea(nueva);
    setPagina(1);
  }

  function buscar(texto: string) {
    setQ(texto);
    setPagina(1);
  }

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => elegirLinea(e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => buscar(e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col" aria-sort={orden === 'hora' ? 'ascending' : 'none'}>
              <button onClick={() => setOrden('hora')}>Hora</button>
            </th>
            <th scope="col">Línea</th>
            <th scope="col" aria-sort={orden === 'destino' ? 'ascending' : 'none'}>
              <button onClick={() => setOrden('destino')}>Destino</button>
            </th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {enPagina.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p id="mostrando">Mostrando {desde}–{hasta} de {ordenadas.length}</p>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => setPagina(pagina - 1)}>Anterior</button>
        {Array.from({ length: paginas }, (_, i) => i + 1).map((n) => (
          <button key={n} aria-current={n === pagina ? 'page' : undefined} onClick={() => setPagina(n)}>
            {n}
          </button>
        ))}
        <button disabled={pagina === paginas} onClick={() => setPagina(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {paginas}</p>
    </main>
  );
}
```

#### Al superarla
*Mostrando 16–18 de 18*. Zus asiente, satisfecho, y le pega una estrellita de luz al tablero.

#### Imagen
- El tablero de la Estación de los Tranvías de Luz (un andén largo de vidrio con techo de arcos, tranvías de luz de colores —rojo, azul, verde y violeta— y un tablero enorme de salidas colgado del techo), en la última página, con tres filas.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) pega una estrellita de luz en una esquina.
- Carmela (jefa de la Estación, unos 60 años, gorra de jefa con una franja de luz, chaleco cerrado azul noche, un silbato de luz colgado del cuello), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco; un orco de estática que contaba de más.
## S04-N03 · La dirección manda

```meta
tipo: tema
padre: S04-N02
precio: 10
moneda: curso
criatura: goblin
usa: react.router, react.datos, react.efectos
```

### Crónica

—El tablero anda —dice Carmela—, pero cada pasajero lo ve a su manera, y no lo puede **compartir**. Lía quiere mandarle a su hermano el tablero de la línea violeta, y no hay forma.

Y hay otra cosa: el tablero de verdad no lo arma la Estación. Lo arma el **Puerto**, que sabe qué tranvía salió, cuál viene atrasado y cuál cambió de andén. Onda, la antenista del Borde, viene a conectarlos.

### Objetivos

- Guardar los filtros y la página **en la dirección**, con `useSearchParams`.
- Cambiar una clave de la dirección **sin borrar las otras**.
- Pedirle al Puerto la página filtrada, y volver a pedir cuando cambia la consulta.
- **Cancelar** los pedidos viejos con `AbortController`.
- Mostrar lo que dice el servidor, no lo que dice la dirección.

### Antes de empezar

- S04-N02, R05-N03 (`useSearchParams`) y R05-N01 (la carrera y `AbortController`).

### Explicación

#### El estado que se comparte: en la dirección
Lo que el usuario elige y **puede querer compartir** (el filtro, la búsqueda, la página) va en la dirección: `/salidas?linea=Azul&pagina=2`. Sobrevive a recargar, se manda por mensaje y anda con «atrás».

```tsx
const [params, setParams] = useSearchParams();
const linea = params.get('linea') ?? 'todas';
const pagina = Number(params.get('pagina') ?? '1');

setParams({ linea: 'Azul' });                              // reemplaza toda la dirección
setParams((p) => { p.set('pagina', '2'); return p; });      // cambia una clave y deja las otras
```

#### El servidor hace el trabajo
Con muchas filas (miles de salidas, de alumnos, de productos), no se bajan todas: el **servidor** filtra, ordena y pagina, y manda solo la página pedida:

```
GET /puerto/tranvias?linea=Azul&pagina=2
→ { "pagina": 2, "paginas": 2, "total": 6, "datos": [ … ] }
```
La app manda la consulta (`params.toString()`) y dibuja lo que vuelve.

#### Un pedido por consulta, y el viejo se cancela
```tsx
const consulta = params.toString();

useEffect(() => {
  const control = new AbortController();
  fetch(`/puerto/tranvias?${consulta}`, { signal: control.signal })
    .then((res) => res.json())
    .then(setResultado)
    .catch(() => {});
  return () => control.abort();
}, [consulta]);
```

En la caja, el Puerto tarda más cuando la búsqueda es más corta (trae más resultados): así se ve la carrera.

### Código de ejemplo

```tsx
import { useEffect, useState } from 'react';

type Pagina = { pagina: number; paginas: number; total: number; datos: { id: number; destino: string; hora: string }[] };

export default function Consulta() {
  const [resultado, setResultado] = useState<Pagina | null>(null);

  useEffect(() => {
    const control = new AbortController();
    fetch('/puerto/tranvias?linea=Roja&pagina=2', { signal: control.signal })
      .then((res) => res.json())
      .then(setResultado)
      .catch(() => {});
    return () => control.abort();
  }, []);

  if (!resultado) return <p>Cargando…</p>;
  return (
    <>
      <p>Página {resultado.pagina} de {resultado.paginas} ({resultado.total} salidas)</p>
      <ul>
        {resultado.datos.map((s) => <li key={s.id}>{s.hora}, a {s.destino}</li>)}
      </ul>
    </>
  );
}
```

### ¿Para qué sirve?

Así andan los listados de las apps grandes: el buscador de una tienda, la lista de alumnos de una escuela. La dirección dice qué se está mirando, el servidor manda solo eso, y la app nunca muestra una respuesta vieja.

### Errores habituales

- **El filtro en `useState`** cuando se quiere compartir: el enlace no lo lleva.
- **`setParams({ … })`** para cambiar una sola clave: borra las demás.
- **El efecto con `[]`**: pide una sola vez.
- **Sin `AbortController`**: el pedido viejo, si llega último, pisa al nuevo.
- **Confiar en la dirección**: `?pagina=9` puede no existir.

### Referencias

- [React Router: useSearchParams](https://reactrouter.com/api/hooks/useSearchParams)
- [MDN: URLSearchParams](https://developer.mozilla.org/es/docs/Web/API/URLSearchParams) (en castellano).
- [MDN: AbortController](https://developer.mozilla.org/es/docs/Web/API/AbortController) (en castellano).

### Micro-misión S04-N03-P1 · Un enlace al tablero violeta

```meta
lugar: La Estación de los Tranvías de Luz, la boletería
personajes: Vex, Gheco, Carmela, Lía
criatura: slime
carta: useSearchParams | el filtro vive en la dirección (?linea=Violeta) · params.get('linea') lo lee · setParams({ linea }) lo cambia · se puede compartir
recompensa: xp 10, oro 10
```

#### Escena
Lía le manda a Tomi el enlace del tablero, para que vea los tranvías violetas al Muelle. Pero Tomi lo abre y ve **todas** las salidas: el filtro no viaja en el enlace.

#### Gheco sugiere
El filtro está en un `useState`: vive en la pantalla de Lía y se pierde al compartir. Si vive en la **dirección** (`/salidas?linea=Violeta`), viaja con el enlace, sobrevive a recargar y anda con «atrás» (R05-N03):

```tsx
const [params, setParams] = useSearchParams();
const linea = params.get('linea') ?? 'todas';

function elegirLinea(nueva: string) {
  setParams({ linea: nueva });
  setPagina(1);
}
```

#### Desafío
Hacé que la línea viva en la dirección.

#### Pasos
1. Tocá **Ejecutar**: la app arranca en `/salidas?linea=Violeta`, pero no filtra, y al elegir *Verde* la dirección no cambia.
2. Cambiá el `useState` de `linea` por `params.get('linea') ?? 'todas'`.
3. En `elegirLinea`, cambiá `setLinea(nueva)` por `setParams({ linea: nueva })`.
4. Tocá **Ejecutar**.

#### Archivos
horarios.ts
```ts
// Las salidas de la mañana (las mismas que tiene el Puerto en /puerto/tranvias)
export type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };

export const SALIDAS: Salida[] = [
  { id: 1, linea: 'Azul', destino: 'Arcade de Luz', hora: '08:05', anden: 1 },
  { id: 2, linea: 'Roja', destino: 'Aduana', hora: '08:10', anden: 2 },
  { id: 3, linea: 'Verde', destino: 'Invernadero de Cristal', hora: '08:20', anden: 3 },
  { id: 4, linea: 'Azul', destino: 'Talleres de Piezas', hora: '08:25', anden: 1 },
  { id: 5, linea: 'Roja', destino: 'Borde', hora: '08:40', anden: 2 },
  { id: 6, linea: 'Violeta', destino: 'Muelle de los Espejos', hora: '08:45', anden: 4 },
  { id: 7, linea: 'Azul', destino: 'Núcleo Prisma', hora: '09:00', anden: 1 },
  { id: 8, linea: 'Roja', destino: 'Gran Antena', hora: '09:15', anden: 2 },
  { id: 9, linea: 'Violeta', destino: 'Torre del Vidriero', hora: '09:20', anden: 4 },
  { id: 10, linea: 'Azul', destino: 'Avenidas de Carteles', hora: '09:30', anden: 1 },
  { id: 11, linea: 'Roja', destino: 'Borde', hora: '09:45', anden: 2 },
  { id: 12, linea: 'Verde', destino: 'Invernadero de Cristal', hora: '10:00', anden: 3 },
  { id: 13, linea: 'Azul', destino: 'Arcade de Luz', hora: '10:05', anden: 1 },
  { id: 14, linea: 'Violeta', destino: 'Muelle de los Espejos', hora: '10:30', anden: 4 },
  { id: 15, linea: 'Roja', destino: 'Aduana', hora: '10:40', anden: 2 },
  { id: 16, linea: 'Azul', destino: 'Talleres de Piezas', hora: '11:00', anden: 1 },
  { id: 17, linea: 'Roja', destino: 'Gran Antena', hora: '11:20', anden: 2 },
  { id: 18, linea: 'Violeta', destino: 'Torre del Vidriero', hora: '11:45', anden: 4 },
];

// Para buscar sin que importen las tildes ni las mayúsculas: «Núcleo» → «nucleo»
export const comparable = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
```

#### Ruta
```
/salidas?linea=Violeta
```

#### Eventos
```
elegir #linea Verde
```

#### Estado
```
ruta
tbody tr #
tbody tr:first-child td:nth-child(3)
```

#### Código inicial
```tsx
import { useState } from 'react';
import { BrowserRouter, Routes, Route, useSearchParams } from 'react-router';
import { SALIDAS } from './horarios';

const POR_PAGINA = 5;

function Tablero() {
  const [params, setParams] = useSearchParams();   // la dirección: ?linea=Violeta
  const [linea, setLinea] = useState('todas');   // acá: de la dirección
  const [pagina, setPagina] = useState(1);

  const visibles = linea === 'todas' ? SALIDAS : SALIDAS.filter((s) => s.linea === linea);
  const paginas = Math.max(1, Math.ceil(visibles.length / POR_PAGINA));
  const enPagina = visibles.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);

  function elegirLinea(nueva: string) {
    setLinea(nueva);   // acá: a la dirección
    setPagina(1);
  }

  function irA(n: number) {
    setPagina(n);
  }

  return (
    <main>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => elegirLinea(e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col">Hora</th>
            <th scope="col">Línea</th>
            <th scope="col">Destino</th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {enPagina.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => irA(pagina - 1)}>Anterior</button>
        <button disabled={pagina === paginas} onClick={() => irA(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {paginas}</p>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/salidas" element={<Tablero />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
ruta: /salidas?linea=Verde
tbody tr #: 2
tbody tr:first-child td:nth-child(3): Invernadero de Cristal
```

#### Solución
```tsx
import { useState } from 'react';
import { BrowserRouter, Routes, Route, useSearchParams } from 'react-router';
import { SALIDAS } from './horarios';

const POR_PAGINA = 5;

function Tablero() {
  const [params, setParams] = useSearchParams();
  const linea = params.get('linea') ?? 'todas';
  const [pagina, setPagina] = useState(1);

  const visibles = linea === 'todas' ? SALIDAS : SALIDAS.filter((s) => s.linea === linea);
  const paginas = Math.max(1, Math.ceil(visibles.length / POR_PAGINA));
  const enPagina = visibles.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);

  function elegirLinea(nueva: string) {
    setParams({ linea: nueva });
    setPagina(1);
  }

  function irA(n: number) {
    setPagina(n);
  }

  return (
    <main>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => elegirLinea(e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col">Hora</th>
            <th scope="col">Línea</th>
            <th scope="col">Destino</th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {enPagina.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => irA(pagina - 1)}>Anterior</button>
        <button disabled={pagina === paginas} onClick={() => irA(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {paginas}</p>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/salidas" element={<Tablero />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
Al elegir una línea, la dirección cambia: `/salidas?linea=Verde`. Lía le manda el enlace violeta a Tomi, y esta vez él ve las cuatro salidas al Muelle.

#### Imagen
- La boletería de la Estación de los Tranvías de Luz (un andén largo de vidrio con techo de arcos, tranvías de luz de colores —rojo, azul, verde y violeta— y un tablero enorme de salidas colgado del techo); un enlace de luz viaja de un celular a otro.
- Lía (chica de 12, campera cerrada violeta) y Tomi (chico de 11, gorra al revés, buzo cerrado azul) con sus celulares.
- Carmela (jefa de la Estación, unos 60 años, gorra de jefa con una franja de luz, chaleco cerrado azul noche, un silbato de luz colgado del cuello), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S04-N03-P2 · La página que borra la línea

```meta
lugar: La Estación de los Tranvías de Luz, el tablero
personajes: Vex, Gheco, Carmela
criatura: goblin
carta: setParams con función | setParams({ pagina }) reemplaza toda la dirección · con (p) => { p.set(…); return p; }, se cambia una y quedan las otras
recompensa: xp 10, oro 10
```

#### Escena
Ahora la página también va en la dirección. Pero en la línea *Azul*, al tocar *Siguiente*, la dirección queda `/salidas?pagina=2`: la línea **se borró**, y el tablero muestra todas.

#### Gheco sugiere
`setParams({ pagina: '2' })` **reemplaza** la dirección entera por esa. Para cambiar **una** clave y dejar las otras, con una función (como `setState`): React Router le pasa los parámetros de ahora, se cambia lo que hace falta y se devuelven:

```tsx
function irA(n: number) {
  setParams((p) => {
    p.set('pagina', String(n));
    return p;
  });
}
```

#### Desafío
Hacé que cambiar de página no borre la línea.

#### Pasos
1. Tocá **Ejecutar**: después de *Siguiente*, la dirección pierde `linea=Azul`.
2. Cambiá `irA` por la versión con función de la sugerencia.
3. Tocá **Ejecutar**.

#### Archivos
horarios.ts
```ts
// Las salidas de la mañana (las mismas que tiene el Puerto en /puerto/tranvias)
export type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };

export const SALIDAS: Salida[] = [
  { id: 1, linea: 'Azul', destino: 'Arcade de Luz', hora: '08:05', anden: 1 },
  { id: 2, linea: 'Roja', destino: 'Aduana', hora: '08:10', anden: 2 },
  { id: 3, linea: 'Verde', destino: 'Invernadero de Cristal', hora: '08:20', anden: 3 },
  { id: 4, linea: 'Azul', destino: 'Talleres de Piezas', hora: '08:25', anden: 1 },
  { id: 5, linea: 'Roja', destino: 'Borde', hora: '08:40', anden: 2 },
  { id: 6, linea: 'Violeta', destino: 'Muelle de los Espejos', hora: '08:45', anden: 4 },
  { id: 7, linea: 'Azul', destino: 'Núcleo Prisma', hora: '09:00', anden: 1 },
  { id: 8, linea: 'Roja', destino: 'Gran Antena', hora: '09:15', anden: 2 },
  { id: 9, linea: 'Violeta', destino: 'Torre del Vidriero', hora: '09:20', anden: 4 },
  { id: 10, linea: 'Azul', destino: 'Avenidas de Carteles', hora: '09:30', anden: 1 },
  { id: 11, linea: 'Roja', destino: 'Borde', hora: '09:45', anden: 2 },
  { id: 12, linea: 'Verde', destino: 'Invernadero de Cristal', hora: '10:00', anden: 3 },
  { id: 13, linea: 'Azul', destino: 'Arcade de Luz', hora: '10:05', anden: 1 },
  { id: 14, linea: 'Violeta', destino: 'Muelle de los Espejos', hora: '10:30', anden: 4 },
  { id: 15, linea: 'Roja', destino: 'Aduana', hora: '10:40', anden: 2 },
  { id: 16, linea: 'Azul', destino: 'Talleres de Piezas', hora: '11:00', anden: 1 },
  { id: 17, linea: 'Roja', destino: 'Gran Antena', hora: '11:20', anden: 2 },
  { id: 18, linea: 'Violeta', destino: 'Torre del Vidriero', hora: '11:45', anden: 4 },
];

// Para buscar sin que importen las tildes ni las mayúsculas: «Núcleo» → «nucleo»
export const comparable = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
```

#### Ruta
```
/salidas?linea=Azul
```

#### Eventos
```
click button "Siguiente"
```

#### Estado
```
ruta
tbody tr #
#paginas
```

#### Código inicial
```tsx
import { BrowserRouter, Routes, Route, useSearchParams } from 'react-router';
import { SALIDAS } from './horarios';

const POR_PAGINA = 5;

function Tablero() {
  const [params, setParams] = useSearchParams();
  const linea = params.get('linea') ?? 'todas';
  const pagina = Number(params.get('pagina') ?? '1');

  const visibles = linea === 'todas' ? SALIDAS : SALIDAS.filter((s) => s.linea === linea);
  const paginas = Math.max(1, Math.ceil(visibles.length / POR_PAGINA));
  const enPagina = visibles.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);

  function elegirLinea(nueva: string) {
    setParams({ linea: nueva });   // sin «pagina»: vuelve a la 1
  }

  function irA(n: number) {
    setParams({ pagina: String(n) });
  }

  return (
    <main>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => elegirLinea(e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col">Hora</th>
            <th scope="col">Línea</th>
            <th scope="col">Destino</th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {enPagina.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => irA(pagina - 1)}>Anterior</button>
        <button disabled={pagina === paginas} onClick={() => irA(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {paginas}</p>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/salidas" element={<Tablero />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
ruta: /salidas?linea=Azul&pagina=2
tbody tr #: 1
#paginas: Página 2 de 2
```

#### Solución
```tsx
import { BrowserRouter, Routes, Route, useSearchParams } from 'react-router';
import { SALIDAS } from './horarios';

const POR_PAGINA = 5;

function Tablero() {
  const [params, setParams] = useSearchParams();
  const linea = params.get('linea') ?? 'todas';
  const pagina = Number(params.get('pagina') ?? '1');

  const visibles = linea === 'todas' ? SALIDAS : SALIDAS.filter((s) => s.linea === linea);
  const paginas = Math.max(1, Math.ceil(visibles.length / POR_PAGINA));
  const enPagina = visibles.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);

  function elegirLinea(nueva: string) {
    setParams({ linea: nueva });   // sin «pagina»: vuelve a la 1
  }

  function irA(n: number) {
    setParams((p) => {
      p.set('pagina', String(n));
      return p;
    });
  }

  return (
    <main>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => elegirLinea(e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col">Hora</th>
            <th scope="col">Línea</th>
            <th scope="col">Destino</th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {enPagina.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => irA(pagina - 1)}>Anterior</button>
        <button disabled={pagina === paginas} onClick={() => irA(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {paginas}</p>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/salidas" element={<Tablero />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
`/salidas?linea=Azul&pagina=2`: la línea se queda, y la página también. Carmela imprime el enlace en un cartel para el andén 1.

#### Imagen
- El tablero de la Estación de los Tranvías de Luz (un andén largo de vidrio con techo de arcos, tranvías de luz de colores —rojo, azul, verde y violeta— y un tablero enorme de salidas colgado del techo); una dirección de luz con dos piezas encastradas (*linea=Azul* y *pagina=2*).
- Carmela (jefa de la Estación, unos 60 años, gorra de jefa con una franja de luz, chaleco cerrado azul noche, un silbato de luz colgado del cuello) cuelga un cartel en el andén 1.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco; un goblin de estática que arrancaba piezas de la dirección.

### Micro-misión S04-N03-P3 · El tablero del Puerto

```meta
lugar: La Estación de los Tranvías de Luz, la cabina de Carmela
personajes: Vex, Gheco, Carmela, Onda
carta: La consulta al Puerto | el Puerto filtra, ordena y pagina · la dirección es la consulta · el efecto depende de ella
recompensa: xp 10, oro 10
```

#### Escena
Onda, la antenista, conectó la Estación con el Puerto: ahora las salidas llegan de allá, ya filtradas y de a cinco. Pero al elegir *Verde*, la tabla no cambia: el tablero pidió los datos **una sola vez**.

#### Gheco sugiere
Ahora el **Puerto** filtra, ordena y pagina: la app le manda los mismos parámetros de la dirección (`/puerto/tranvias?linea=Verde`) y recibe `{ pagina, paginas, total, datos }`.

El efecto tiene `[]`: corre una vez. Tiene que volver a correr cada vez que cambia la consulta, así que la consulta va en sus dependencias (R03-N02):

```tsx
const consulta = params.toString();   // «linea=Verde»

useEffect(() => {
  fetch(`/puerto/tranvias?${consulta}`)…
}, [consulta]);
```

(`params.toString()` convierte los parámetros en un texto: dos textos iguales son iguales para React, y el efecto no corre de más. En el código, `p.delete(clave)` saca un parámetro de la dirección.)

#### Desafío
Hacé que el tablero vuelva a pedir cuando cambia la consulta.

#### Pasos
1. Tocá **Ejecutar**: con *Verde* sale un solo pedido.
2. En las dependencias del efecto, cambiá `[]` por `[consulta]`.
3. Tocá **Ejecutar**: dos pedidos, y dos salidas verdes.

#### Ruta
```
/salidas
```

#### Eventos
```
esperar 500
elegir #linea Verde
esperar 500
```

#### Estado
```
pedidos
tbody tr #
ruta
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useSearchParams } from 'react-router';

type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };
type Pagina = { pagina: number; paginas: number; total: number; datos: Salida[] };

function Tablero() {
  const [params, setParams] = useSearchParams();
  const [resultado, setResultado] = useState<Pagina | null>(null);
  const consulta = params.toString();   // «linea=Azul&pagina=2»

  useEffect(() => {
    fetch(`/puerto/tranvias?${consulta}`)
      .then((res) => res.json())
      .then(setResultado);
  }, []);

  const linea = params.get('linea') ?? 'todas';
  const q = params.get('q') ?? '';

  // Cambiar un filtro: se guarda en la dirección y la página vuelve a la 1
  function cambiar(clave: string, valor: string) {
    setParams((p) => {
      if (valor && valor !== 'todas') p.set(clave, valor);
      else p.delete(clave);
      p.delete('pagina');
      return p;
    });
  }

  function irA(n: number) {
    setParams((p) => {
      p.set('pagina', String(n));
      return p;
    });
  }

  if (!resultado) return <p>Cargando el tablero…</p>;
  const pagina = resultado.pagina;   // la que dice el Puerto

  return (
    <main>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => cambiar('linea', e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => cambiar('q', e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col">Hora</th>
            <th scope="col">Línea</th>
            <th scope="col">Destino</th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {resultado.datos.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => irA(pagina - 1)}>Anterior</button>
        <button disabled={pagina === resultado.paginas} onClick={() => irA(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {resultado.paginas}</p>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/salidas" element={<Tablero />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
pedidos: GET /puerto/tranvias → 200
pedidos: GET /puerto/tranvias?linea=Verde → 200
tbody tr #: 2
ruta: /salidas?linea=Verde
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useSearchParams } from 'react-router';

type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };
type Pagina = { pagina: number; paginas: number; total: number; datos: Salida[] };

function Tablero() {
  const [params, setParams] = useSearchParams();
  const [resultado, setResultado] = useState<Pagina | null>(null);
  const consulta = params.toString();   // «linea=Azul&pagina=2»

  useEffect(() => {
    fetch(`/puerto/tranvias?${consulta}`)
      .then((res) => res.json())
      .then(setResultado);
  }, [consulta]);

  const linea = params.get('linea') ?? 'todas';
  const q = params.get('q') ?? '';

  // Cambiar un filtro: se guarda en la dirección y la página vuelve a la 1
  function cambiar(clave: string, valor: string) {
    setParams((p) => {
      if (valor && valor !== 'todas') p.set(clave, valor);
      else p.delete(clave);
      p.delete('pagina');
      return p;
    });
  }

  function irA(n: number) {
    setParams((p) => {
      p.set('pagina', String(n));
      return p;
    });
  }

  if (!resultado) return <p>Cargando el tablero…</p>;
  const pagina = resultado.pagina;   // la que dice el Puerto

  return (
    <main>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => cambiar('linea', e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => cambiar('q', e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col">Hora</th>
            <th scope="col">Línea</th>
            <th scope="col">Destino</th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {resultado.datos.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => irA(pagina - 1)}>Anterior</button>
        <button disabled={pagina === resultado.paginas} onClick={() => irA(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {resultado.paginas}</p>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/salidas" element={<Tablero />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
Cada vez que alguien elige una línea, el tablero le pregunta al Puerto. Onda asiente, con un auricular puesto: —Así, el tablero dice lo que el Puerto sabe.

#### Imagen
- La cabina de la Estación de los Tranvías de Luz (un andén largo de vidrio con techo de arcos, tranvías de luz de colores —rojo, azul, verde y violeta— y un tablero enorme de salidas colgado del techo), con un cable de luz que sale hacia el Puerto.
- Onda (chica de unos 16 años, auriculares enormes, campera técnica cerrada gris) conecta el cable.
- Carmela (jefa de la Estación, unos 60 años, gorra de jefa con una franja de luz, chaleco cerrado azul noche, un silbato de luz colgado del cuello), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S04-N03-P4 · Escribir rápido

```meta
lugar: La Estación de los Tranvías de Luz, el tablero
personajes: Vex, Gheco, Carmela, Bru
criatura: orc
carta: Cancelar lo viejo | cada letra es un pedido · el viejo puede llegar último y pisar al nuevo · AbortController en la limpieza
recompensa: xp 15, monedas 5
```

#### Escena
Bru escribe *Tor* rapidísimo, para ir a la Torre del Vidriero. Salen tres pedidos (*T*, *To*, *Tor*). El de *T* es el más lento (trae más resultados) y llega **último**: el tablero muestra lo de *T*, aunque dice *Tor* en el campo.

#### Gheco sugiere
Es **la carrera** de R05-N01: varios pedidos en vuelo, y el último en llegar no es el último que se pidió. La defensa: **cancelar** el viejo cuando cambia la consulta, con un `AbortController` en la limpieza del efecto:

```tsx
useEffect(() => {
  const control = new AbortController();
  fetch(`/puerto/tranvias?${consulta}`, { signal: control.signal })
    .then((res) => res.json())
    .then(setResultado)
    .catch(() => {});   // el cancelado termina con un error: se ignora
  return () => control.abort();
}, [consulta]);
```

Cuando cambia la consulta, React limpia el efecto anterior: el pedido viejo se corta y su respuesta nunca llega a `setResultado`.

#### Desafío
Cancelá los pedidos viejos.

#### Pasos
1. Tocá **Ejecutar**: en el campo dice *Tor*, pero la tabla tiene cinco destinos con *t*.
2. Agregá el `AbortController`, el `signal`, el `.catch` y la limpieza, como en la sugerencia.
3. Tocá **Ejecutar**: dos salidas a la Torre.

#### Ruta
```
/salidas
```

#### Eventos
```
esperar 500
escribir #buscar T
escribir #buscar To
escribir #buscar Tor
esperar 1500
```

#### Estado
```
tbody tr #
tbody tr:first-child td:nth-child(3)
#buscar @value
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useSearchParams } from 'react-router';

type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };
type Pagina = { pagina: number; paginas: number; total: number; datos: Salida[] };

function Tablero() {
  const [params, setParams] = useSearchParams();
  const [resultado, setResultado] = useState<Pagina | null>(null);
  const consulta = params.toString();   // «linea=Azul&pagina=2»

  useEffect(() => {
    fetch(`/puerto/tranvias?${consulta}`)
      .then((res) => res.json())
      .then(setResultado);
  }, [consulta]);

  const linea = params.get('linea') ?? 'todas';
  const q = params.get('q') ?? '';

  // Cambiar un filtro: se guarda en la dirección y la página vuelve a la 1
  function cambiar(clave: string, valor: string) {
    setParams((p) => {
      if (valor && valor !== 'todas') p.set(clave, valor);
      else p.delete(clave);
      p.delete('pagina');
      return p;
    });
  }

  function irA(n: number) {
    setParams((p) => {
      p.set('pagina', String(n));
      return p;
    });
  }

  if (!resultado) return <p>Cargando el tablero…</p>;
  const pagina = resultado.pagina;   // la que dice el Puerto

  return (
    <main>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => cambiar('linea', e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => cambiar('q', e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col">Hora</th>
            <th scope="col">Línea</th>
            <th scope="col">Destino</th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {resultado.datos.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => irA(pagina - 1)}>Anterior</button>
        <button disabled={pagina === resultado.paginas} onClick={() => irA(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {resultado.paginas}</p>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/salidas" element={<Tablero />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
tbody tr #: 2
tbody tr:first-child td:nth-child(3): Torre del Vidriero
#buscar @value: Tor
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useSearchParams } from 'react-router';

type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };
type Pagina = { pagina: number; paginas: number; total: number; datos: Salida[] };

function Tablero() {
  const [params, setParams] = useSearchParams();
  const [resultado, setResultado] = useState<Pagina | null>(null);
  const consulta = params.toString();   // «linea=Azul&pagina=2»

  useEffect(() => {
    const control = new AbortController();
    fetch(`/puerto/tranvias?${consulta}`, { signal: control.signal })
      .then((res) => res.json())
      .then(setResultado)
      .catch(() => {});   // un pedido cancelado termina con un error: no es un problema
    return () => control.abort();
  }, [consulta]);

  const linea = params.get('linea') ?? 'todas';
  const q = params.get('q') ?? '';

  // Cambiar un filtro: se guarda en la dirección y la página vuelve a la 1
  function cambiar(clave: string, valor: string) {
    setParams((p) => {
      if (valor && valor !== 'todas') p.set(clave, valor);
      else p.delete(clave);
      p.delete('pagina');
      return p;
    });
  }

  function irA(n: number) {
    setParams((p) => {
      p.set('pagina', String(n));
      return p;
    });
  }

  if (!resultado) return <p>Cargando el tablero…</p>;
  const pagina = resultado.pagina;   // la que dice el Puerto

  return (
    <main>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => cambiar('linea', e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => cambiar('q', e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col">Hora</th>
            <th scope="col">Línea</th>
            <th scope="col">Destino</th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {resultado.datos.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => irA(pagina - 1)}>Anterior</button>
        <button disabled={pagina === resultado.paginas} onClick={() => irA(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {resultado.paginas}</p>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/salidas" element={<Tablero />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
El tablero muestra solo la Torre del Vidriero, 09:20 y 11:45. Los pedidos viejos se cortaron en el camino. Bru sube al tranvía violeta, todavía escribiendo en el aire con el dedo.

#### Imagen
- El tablero de la Estación de los Tranvías de Luz (un andén largo de vidrio con techo de arcos, tranvías de luz de colores —rojo, azul, verde y violeta— y un tablero enorme de salidas colgado del techo); tres mensajeros de luz corren por un cable, y dos se desvanecen en el camino.
- Bru (chico de 8, campera amarilla) escribe en un teclado de luz.
- Carmela (jefa de la Estación, unos 60 años, gorra de jefa con una franja de luz, chaleco cerrado azul noche, un silbato de luz colgado del cuello), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco; un orco de estática que soltaba mensajeros viejos.

### Micro-misión S04-N03-P5 · La página nueve

```meta
lugar: La Estación de los Tranvías de Luz, el tablero
personajes: Vex, Gheco, Carmela, Zus
carta: Lo que dice el servidor | la dirección puede traer cualquier cosa (?pagina=9) · el Puerto la corrige · la app muestra la del Puerto
recompensa: xp 15, monedas 5
```

#### Escena
Zus escribe a mano `/salidas?pagina=9`. El Puerto, que es sensato, le devuelve la **última** página (la 4). Pero el tablero dice *Página 9 de 4*, y *Siguiente* sigue prendido.

#### Gheco sugiere
La dirección la puede escribir **cualquiera**, con cualquier cosa. El Puerto la corrige (`pagina` nunca pasa de `paginas`) y dice en la respuesta qué página mandó de verdad. La app tiene que mostrar **esa**:

```tsx
const pagina = resultado.pagina;   // la que dice el Puerto
```

Regla general: lo que viene de afuera (la dirección, un formulario) se **revisa**; y si el servidor ya lo revisó, se usa lo que él contesta.

#### Desafío
Mostrá la página que dice el Puerto.

#### Pasos
1. Tocá **Ejecutar**: *Página 9 de 4*.
2. Cambiá `const pagina = Number(params.get('pagina') ?? '1');` por `const pagina = resultado.pagina;`.
3. Tocá **Ejecutar**: *Página 4 de 4*, con *Siguiente* apagado.

#### Ruta
```
/salidas?pagina=9
```

#### Eventos
```
esperar 500
```

#### Estado
```
#paginas
nav button:last-child @disabled
tbody tr #
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useSearchParams } from 'react-router';

type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };
type Pagina = { pagina: number; paginas: number; total: number; datos: Salida[] };

function Tablero() {
  const [params, setParams] = useSearchParams();
  const [resultado, setResultado] = useState<Pagina | null>(null);
  const consulta = params.toString();   // «linea=Azul&pagina=2»

  useEffect(() => {
    const control = new AbortController();
    fetch(`/puerto/tranvias?${consulta}`, { signal: control.signal })
      .then((res) => res.json())
      .then(setResultado)
      .catch(() => {});   // un pedido cancelado termina con un error: no es un problema
    return () => control.abort();
  }, [consulta]);

  const linea = params.get('linea') ?? 'todas';
  const q = params.get('q') ?? '';

  // Cambiar un filtro: se guarda en la dirección y la página vuelve a la 1
  function cambiar(clave: string, valor: string) {
    setParams((p) => {
      if (valor && valor !== 'todas') p.set(clave, valor);
      else p.delete(clave);
      p.delete('pagina');
      return p;
    });
  }

  function irA(n: number) {
    setParams((p) => {
      p.set('pagina', String(n));
      return p;
    });
  }

  if (!resultado) return <p>Cargando el tablero…</p>;
  const pagina = Number(params.get('pagina') ?? '1');

  return (
    <main>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => cambiar('linea', e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => cambiar('q', e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col">Hora</th>
            <th scope="col">Línea</th>
            <th scope="col">Destino</th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {resultado.datos.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => irA(pagina - 1)}>Anterior</button>
        <button disabled={pagina === resultado.paginas} onClick={() => irA(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {resultado.paginas}</p>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/salidas" element={<Tablero />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
#paginas: Página 4 de 4
nav button:last-child @disabled: sí
tbody tr #: 3
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useSearchParams } from 'react-router';

type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };
type Pagina = { pagina: number; paginas: number; total: number; datos: Salida[] };

function Tablero() {
  const [params, setParams] = useSearchParams();
  const [resultado, setResultado] = useState<Pagina | null>(null);
  const consulta = params.toString();   // «linea=Azul&pagina=2»

  useEffect(() => {
    const control = new AbortController();
    fetch(`/puerto/tranvias?${consulta}`, { signal: control.signal })
      .then((res) => res.json())
      .then(setResultado)
      .catch(() => {});   // un pedido cancelado termina con un error: no es un problema
    return () => control.abort();
  }, [consulta]);

  const linea = params.get('linea') ?? 'todas';
  const q = params.get('q') ?? '';

  // Cambiar un filtro: se guarda en la dirección y la página vuelve a la 1
  function cambiar(clave: string, valor: string) {
    setParams((p) => {
      if (valor && valor !== 'todas') p.set(clave, valor);
      else p.delete(clave);
      p.delete('pagina');
      return p;
    });
  }

  function irA(n: number) {
    setParams((p) => {
      p.set('pagina', String(n));
      return p;
    });
  }

  if (!resultado) return <p>Cargando el tablero…</p>;
  const pagina = resultado.pagina;   // la que dice el Puerto

  return (
    <main>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => cambiar('linea', e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => cambiar('q', e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col">Hora</th>
            <th scope="col">Línea</th>
            <th scope="col">Destino</th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {resultado.datos.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => irA(pagina - 1)}>Anterior</button>
        <button disabled={pagina === resultado.paginas} onClick={() => irA(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {resultado.paginas}</p>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/salidas" element={<Tablero />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
*Página 4 de 4*. Zus prueba con `?pagina=-3`, por las dudas: *Página 1 de 4*. Anota en su libreta: *lo de afuera, se revisa*.

#### Imagen
- El tablero de la Estación de los Tranvías de Luz (un andén largo de vidrio con techo de arcos, tranvías de luz de colores —rojo, azul, verde y violeta— y un tablero enorme de salidas colgado del techo); un 9 de luz que se encoge hasta ser un 4.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) con su libretita.
- Carmela (jefa de la Estación, unos 60 años, gorra de jefa con una franja de luz, chaleco cerrado azul noche, un silbato de luz colgado del cuello), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.
## S04-N04 · Jefe: el Tranvía Fantasma

```meta
tipo: jefe
padre: S04-N03
precio: 10
criatura: dragon
insignia: Boleto de Luz
insignia_descripcion: Frenaste al Tranvía Fantasma: tu tablero se despierta con cada consulta, no borra la dirección, le cree al servidor, dice dónde estás y nunca muestra una respuesta vieja.
usa: react.router, react.datos, react.efectos, react.accesibilidad, react.listas
```

### Crónica

Una mañana, entre la salida de las 08:40 y la de las 08:45, llega un tranvía que **no está en el tablero**. Es de niebla plateada, con ventanas que titilan y un farol que parpadea. Pasa entre los andenes sin hacer ruido, y por donde pasa, el tablero se revuelve.

—Es el **Tranvía Fantasma** —murmura Carmela, sujetando la gorra—. Aparece cuando un tablero miente. Y hoy el nuestro miente en cinco cosas.

### Objetivos

- Integrar todo lo de la Senda: la tabla, las páginas, la dirección y el Puerto.
- Encontrar y arreglar cada **truco** del Tranvía Fantasma.

### Antes de empezar

- Los nodos de la Senda (S04-N01 a S04-N03).

### Explicación

#### Cómo encarar un jefe
1. **Leé la consigna entera** y mirá qué tiene que quedar al final (la ruta, los pedidos, la tabla).
2. **Ejecutá el código como está** y buscá qué cambió el Tranvía Fantasma.
3. **Arreglá** ese truco (la tabla de abajo), y ejecutá.

#### Los trucos del Tranvía Fantasma
| El Tranvía Fantasma… | La defensa |
|---|---|
| duerme al efecto (`[]`) | `[consulta]` en las dependencias |
| cambia el paso de página por `setParams({ pagina })` | `setParams((p) => { p.set(…); return p; })` |
| escribe `?pagina=9` | `const pagina = resultado.pagina` |
| le borra la voz a la página actual | `aria-current="page"` |
| suelta los pedidos viejos | `AbortController` en la limpieza |

En todas las micro-misiones, la app es **la misma**: el tablero entero, con un solo truco cada vez. El tablero ahora también ordena por destino en el Puerto (`?orden=destino`).

### Código de ejemplo

```tsx
import { useEffect, useState } from 'react';

// Un cartel con el total de salidas de cada línea, pidiéndole al Puerto las cuatro a la vez
const LINEAS = ['Azul', 'Roja', 'Verde', 'Violeta'];

export default function Totales() {
  const [totales, setTotales] = useState<number[] | null>(null);

  useEffect(() => {
    const control = new AbortController();
    Promise.all(
      LINEAS.map((l) => fetch(`/puerto/tranvias?linea=${l}`, { signal: control.signal }).then((r) => r.json())),
    )
      .then((respuestas) => setTotales(respuestas.map((r) => r.total)))
      .catch(() => {});
    return () => control.abort();
  }, []);

  if (!totales) return <p>Contando…</p>;
  return (
    <ul>
      {LINEAS.map((l, i) => <li key={l}>{l}: {totales[i]} salidas</li>)}
    </ul>
  );
}
```

### ¿Para qué sirve?

Para comprobar que el tablero entero aguanta: que cada pieza que aprendiste sigue en su lugar cuando todas andan juntas.

### Errores habituales

- **Arreglar un truco y romper otro**: tocá solo lo que hace falta, y ejecutá después de cada cambio.
- **Buscar el truco en el Puerto**: el Puerto está bien; el Tranvía Fantasma solo tocó la app.

### Referencias

- Las de los nodos S04-N01 a S04-N03.

### Micro-misión S04-N04-P1 · El tablero dormido

```meta
lugar: La Estación de los Tranvías de Luz, el tablero
personajes: Vex, Gheco, Carmela, el Tranvía Fantasma
criatura: orc
carta: Truco 1 | el Tranvía Fantasma durmió al efecto: pide una vez y nunca más
recompensa: xp 10, oro 10
```

#### Escena
El Tranvía Fantasma pasa entre los andenes, y el tablero se **duerme**: un pasajero elige *Roja* y la tabla no cambia. Sale un solo pedido al Puerto.

#### Gheco sugiere
El efecto perdió su dependencia: con `[]` corre una vez. Tiene que volver a correr cuando cambia la consulta (S04-N03):

```tsx
}, [consulta]);
```

#### Desafío
Despertá el tablero.

#### Pasos
1. Tocá **Ejecutar**: con *Roja*, un solo pedido.
2. Poné `consulta` en las dependencias del efecto.
3. Tocá **Ejecutar**.

#### Ruta
```
/salidas
```

#### Eventos
```
esperar 500
elegir #linea Roja
esperar 500
```

#### Estado
```
pedidos
#paginas
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useSearchParams } from 'react-router';

type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };
type Pagina = { pagina: number; paginas: number; total: number; datos: Salida[] };

function Tablero() {
  const [params, setParams] = useSearchParams();
  const [resultado, setResultado] = useState<Pagina | null>(null);
  const consulta = params.toString();

  useEffect(() => {
    const control = new AbortController();
    fetch(`/puerto/tranvias?${consulta}`, { signal: control.signal })
      .then((res) => res.json())
      .then(setResultado)
      .catch(() => {});
    return () => control.abort();
  }, []);

  const linea = params.get('linea') ?? 'todas';
  const q = params.get('q') ?? '';
  const orden = params.get('orden') ?? 'hora';

  function cambiar(clave: string, valor: string) {
    setParams((p) => {
      if (valor && valor !== 'todas') p.set(clave, valor);
      else p.delete(clave);
      p.delete('pagina');
      return p;
    });
  }

  function irA(n: number) {
    setParams((p) => {
      p.set('pagina', String(n));
      return p;
    });
  }

  if (!resultado) return <p>Cargando el tablero…</p>;
  const pagina = resultado.pagina;

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => cambiar('linea', e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => cambiar('q', e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col" aria-sort={orden === 'hora' ? 'ascending' : 'none'}>
              <button onClick={() => cambiar('orden', 'hora')}>Hora</button>
            </th>
            <th scope="col">Línea</th>
            <th scope="col" aria-sort={orden === 'destino' ? 'ascending' : 'none'}>
              <button onClick={() => cambiar('orden', 'destino')}>Destino</button>
            </th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {resultado.datos.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => irA(pagina - 1)}>Anterior</button>
        {Array.from({ length: resultado.paginas }, (_, i) => i + 1).map((n) => (
          <button key={n} aria-current={n === pagina ? 'page' : undefined} onClick={() => irA(n)}>
            {n}
          </button>
        ))}
        <button disabled={pagina === resultado.paginas} onClick={() => irA(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {resultado.paginas} ({resultado.total} salidas)</p>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/salidas" element={<Tablero />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
pedidos: GET /puerto/tranvias → 200
pedidos: GET /puerto/tranvias?linea=Roja → 200
#paginas: Página 1 de 2 (6 salidas)
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useSearchParams } from 'react-router';

type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };
type Pagina = { pagina: number; paginas: number; total: number; datos: Salida[] };

function Tablero() {
  const [params, setParams] = useSearchParams();
  const [resultado, setResultado] = useState<Pagina | null>(null);
  const consulta = params.toString();

  useEffect(() => {
    const control = new AbortController();
    fetch(`/puerto/tranvias?${consulta}`, { signal: control.signal })
      .then((res) => res.json())
      .then(setResultado)
      .catch(() => {});
    return () => control.abort();
  }, [consulta]);

  const linea = params.get('linea') ?? 'todas';
  const q = params.get('q') ?? '';
  const orden = params.get('orden') ?? 'hora';

  function cambiar(clave: string, valor: string) {
    setParams((p) => {
      if (valor && valor !== 'todas') p.set(clave, valor);
      else p.delete(clave);
      p.delete('pagina');
      return p;
    });
  }

  function irA(n: number) {
    setParams((p) => {
      p.set('pagina', String(n));
      return p;
    });
  }

  if (!resultado) return <p>Cargando el tablero…</p>;
  const pagina = resultado.pagina;

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => cambiar('linea', e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => cambiar('q', e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col" aria-sort={orden === 'hora' ? 'ascending' : 'none'}>
              <button onClick={() => cambiar('orden', 'hora')}>Hora</button>
            </th>
            <th scope="col">Línea</th>
            <th scope="col" aria-sort={orden === 'destino' ? 'ascending' : 'none'}>
              <button onClick={() => cambiar('orden', 'destino')}>Destino</button>
            </th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {resultado.datos.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => irA(pagina - 1)}>Anterior</button>
        {Array.from({ length: resultado.paginas }, (_, i) => i + 1).map((n) => (
          <button key={n} aria-current={n === pagina ? 'page' : undefined} onClick={() => irA(n)}>
            {n}
          </button>
        ))}
        <button disabled={pagina === resultado.paginas} onClick={() => irA(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {resultado.paginas} ({resultado.total} salidas)</p>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/salidas" element={<Tablero />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
El tablero parpadea y despierta: seis salidas rojas. El Tranvía Fantasma frena en seco, sorprendido.

#### Imagen
- El tablero de la Estación de los Tranvías de Luz (un andén largo de vidrio con techo de arcos, tranvías de luz de colores —rojo, azul, verde y violeta— y un tablero enorme de salidas colgado del techo), que se despierta con un parpadeo de luz.
- el Tranvía Fantasma (un tranvía hecho de niebla plateada, con ventanas que titilan y un farol frontal que parpadea, que pasa entre los andenes sin hacer ruido y deja el tablero revuelto), frenando.
- Carmela (jefa de la Estación, unos 60 años, gorra de jefa con una franja de luz, chaleco cerrado azul noche, un silbato de luz colgado del cuello), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S04-N04-P2 · La dirección que se borra

```meta
lugar: La Estación de los Tranvías de Luz, el tablero
personajes: Vex, Gheco, Carmela, el Tranvía Fantasma
criatura: goblin
carta: Truco 2 | el Tranvía Fantasma cambió el paso de página: setParams({ pagina }) borra la línea
recompensa: xp 10, oro 10
```

#### Escena
Un pasajero en la línea *Azul* toca *Siguiente*, y el Tranvía Fantasma se lleva la línea: la dirección queda `/salidas?pagina=2`, con todas las salidas mezcladas.

#### Gheco sugiere
`setParams({ … })` reemplaza la dirección entera. Para cambiar solo la página, con una función (S04-N03):

```tsx
setParams((p) => {
  p.set('pagina', String(n));
  return p;
});
```

#### Desafío
Que pasar de página no borre la línea.

#### Pasos
1. Tocá **Ejecutar**: después de *Siguiente*, la línea desaparece de la dirección.
2. Cambiá `irA` por la versión con función.
3. Tocá **Ejecutar**.

#### Ruta
```
/salidas?linea=Azul
```

#### Eventos
```
esperar 500
click button "Siguiente"
esperar 500
```

#### Estado
```
ruta
#paginas
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useSearchParams } from 'react-router';

type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };
type Pagina = { pagina: number; paginas: number; total: number; datos: Salida[] };

function Tablero() {
  const [params, setParams] = useSearchParams();
  const [resultado, setResultado] = useState<Pagina | null>(null);
  const consulta = params.toString();

  useEffect(() => {
    const control = new AbortController();
    fetch(`/puerto/tranvias?${consulta}`, { signal: control.signal })
      .then((res) => res.json())
      .then(setResultado)
      .catch(() => {});
    return () => control.abort();
  }, [consulta]);

  const linea = params.get('linea') ?? 'todas';
  const q = params.get('q') ?? '';
  const orden = params.get('orden') ?? 'hora';

  function cambiar(clave: string, valor: string) {
    setParams((p) => {
      if (valor && valor !== 'todas') p.set(clave, valor);
      else p.delete(clave);
      p.delete('pagina');
      return p;
    });
  }

  function irA(n: number) {
    setParams({ pagina: String(n) });
  }

  if (!resultado) return <p>Cargando el tablero…</p>;
  const pagina = resultado.pagina;

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => cambiar('linea', e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => cambiar('q', e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col" aria-sort={orden === 'hora' ? 'ascending' : 'none'}>
              <button onClick={() => cambiar('orden', 'hora')}>Hora</button>
            </th>
            <th scope="col">Línea</th>
            <th scope="col" aria-sort={orden === 'destino' ? 'ascending' : 'none'}>
              <button onClick={() => cambiar('orden', 'destino')}>Destino</button>
            </th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {resultado.datos.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => irA(pagina - 1)}>Anterior</button>
        {Array.from({ length: resultado.paginas }, (_, i) => i + 1).map((n) => (
          <button key={n} aria-current={n === pagina ? 'page' : undefined} onClick={() => irA(n)}>
            {n}
          </button>
        ))}
        <button disabled={pagina === resultado.paginas} onClick={() => irA(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {resultado.paginas} ({resultado.total} salidas)</p>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/salidas" element={<Tablero />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
ruta: /salidas?linea=Azul&pagina=2
#paginas: Página 2 de 2 (6 salidas)
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useSearchParams } from 'react-router';

type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };
type Pagina = { pagina: number; paginas: number; total: number; datos: Salida[] };

function Tablero() {
  const [params, setParams] = useSearchParams();
  const [resultado, setResultado] = useState<Pagina | null>(null);
  const consulta = params.toString();

  useEffect(() => {
    const control = new AbortController();
    fetch(`/puerto/tranvias?${consulta}`, { signal: control.signal })
      .then((res) => res.json())
      .then(setResultado)
      .catch(() => {});
    return () => control.abort();
  }, [consulta]);

  const linea = params.get('linea') ?? 'todas';
  const q = params.get('q') ?? '';
  const orden = params.get('orden') ?? 'hora';

  function cambiar(clave: string, valor: string) {
    setParams((p) => {
      if (valor && valor !== 'todas') p.set(clave, valor);
      else p.delete(clave);
      p.delete('pagina');
      return p;
    });
  }

  function irA(n: number) {
    setParams((p) => {
      p.set('pagina', String(n));
      return p;
    });
  }

  if (!resultado) return <p>Cargando el tablero…</p>;
  const pagina = resultado.pagina;

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => cambiar('linea', e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => cambiar('q', e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col" aria-sort={orden === 'hora' ? 'ascending' : 'none'}>
              <button onClick={() => cambiar('orden', 'hora')}>Hora</button>
            </th>
            <th scope="col">Línea</th>
            <th scope="col" aria-sort={orden === 'destino' ? 'ascending' : 'none'}>
              <button onClick={() => cambiar('orden', 'destino')}>Destino</button>
            </th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {resultado.datos.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => irA(pagina - 1)}>Anterior</button>
        {Array.from({ length: resultado.paginas }, (_, i) => i + 1).map((n) => (
          <button key={n} aria-current={n === pagina ? 'page' : undefined} onClick={() => irA(n)}>
            {n}
          </button>
        ))}
        <button disabled={pagina === resultado.paginas} onClick={() => irA(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {resultado.paginas} ({resultado.total} salidas)</p>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/salidas" element={<Tablero />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
La línea se queda en la dirección. El Tranvía Fantasma pierde un vagón de niebla.

#### Imagen
- la Estación de los Tranvías de Luz (un andén largo de vidrio con techo de arcos, tranvías de luz de colores —rojo, azul, verde y violeta— y un tablero enorme de salidas colgado del techo); una dirección de luz que se arma pieza por pieza.
- el Tranvía Fantasma (un tranvía hecho de niebla plateada, con ventanas que titilan y un farol frontal que parpadea, que pasa entre los andenes sin hacer ruido y deja el tablero revuelto), con un vagón menos.
- Carmela (jefa de la Estación, unos 60 años, gorra de jefa con una franja de luz, chaleco cerrado azul noche, un silbato de luz colgado del cuello), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S04-N04-P3 · La página fantasma

```meta
lugar: La Estación de los Tranvías de Luz, el tablero
personajes: Vex, Gheco, Carmela, el Tranvía Fantasma
carta: Truco 3 | el Tranvía Fantasma escribe ?pagina=9 y la app le cree a la dirección
recompensa: xp 10, oro 10
```

#### Escena
El Tranvía Fantasma deja en la dirección una página que no existe, `?pagina=9`. El Puerto manda la última, pero el tablero dice *Página 9 de 4*.

#### Gheco sugiere
La página que vale es la que **contesta el Puerto** (S04-N03):

```tsx
const pagina = resultado.pagina;
```

#### Desafío
Mostrá la página del Puerto.

#### Pasos
1. Tocá **Ejecutar**: *Página 9 de 4*.
2. Cambiá la línea de `pagina` por la de la sugerencia.
3. Tocá **Ejecutar**.

#### Ruta
```
/salidas?pagina=9
```

#### Eventos
```
esperar 500
```

#### Estado
```
#paginas
nav button:last-child @disabled
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useSearchParams } from 'react-router';

type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };
type Pagina = { pagina: number; paginas: number; total: number; datos: Salida[] };

function Tablero() {
  const [params, setParams] = useSearchParams();
  const [resultado, setResultado] = useState<Pagina | null>(null);
  const consulta = params.toString();

  useEffect(() => {
    const control = new AbortController();
    fetch(`/puerto/tranvias?${consulta}`, { signal: control.signal })
      .then((res) => res.json())
      .then(setResultado)
      .catch(() => {});
    return () => control.abort();
  }, [consulta]);

  const linea = params.get('linea') ?? 'todas';
  const q = params.get('q') ?? '';
  const orden = params.get('orden') ?? 'hora';

  function cambiar(clave: string, valor: string) {
    setParams((p) => {
      if (valor && valor !== 'todas') p.set(clave, valor);
      else p.delete(clave);
      p.delete('pagina');
      return p;
    });
  }

  function irA(n: number) {
    setParams((p) => {
      p.set('pagina', String(n));
      return p;
    });
  }

  if (!resultado) return <p>Cargando el tablero…</p>;
  const pagina = Number(params.get('pagina') ?? '1');

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => cambiar('linea', e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => cambiar('q', e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col" aria-sort={orden === 'hora' ? 'ascending' : 'none'}>
              <button onClick={() => cambiar('orden', 'hora')}>Hora</button>
            </th>
            <th scope="col">Línea</th>
            <th scope="col" aria-sort={orden === 'destino' ? 'ascending' : 'none'}>
              <button onClick={() => cambiar('orden', 'destino')}>Destino</button>
            </th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {resultado.datos.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => irA(pagina - 1)}>Anterior</button>
        {Array.from({ length: resultado.paginas }, (_, i) => i + 1).map((n) => (
          <button key={n} aria-current={n === pagina ? 'page' : undefined} onClick={() => irA(n)}>
            {n}
          </button>
        ))}
        <button disabled={pagina === resultado.paginas} onClick={() => irA(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {resultado.paginas} ({resultado.total} salidas)</p>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/salidas" element={<Tablero />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
#paginas: Página 4 de 4 (18 salidas)
nav button:last-child @disabled: sí
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useSearchParams } from 'react-router';

type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };
type Pagina = { pagina: number; paginas: number; total: number; datos: Salida[] };

function Tablero() {
  const [params, setParams] = useSearchParams();
  const [resultado, setResultado] = useState<Pagina | null>(null);
  const consulta = params.toString();

  useEffect(() => {
    const control = new AbortController();
    fetch(`/puerto/tranvias?${consulta}`, { signal: control.signal })
      .then((res) => res.json())
      .then(setResultado)
      .catch(() => {});
    return () => control.abort();
  }, [consulta]);

  const linea = params.get('linea') ?? 'todas';
  const q = params.get('q') ?? '';
  const orden = params.get('orden') ?? 'hora';

  function cambiar(clave: string, valor: string) {
    setParams((p) => {
      if (valor && valor !== 'todas') p.set(clave, valor);
      else p.delete(clave);
      p.delete('pagina');
      return p;
    });
  }

  function irA(n: number) {
    setParams((p) => {
      p.set('pagina', String(n));
      return p;
    });
  }

  if (!resultado) return <p>Cargando el tablero…</p>;
  const pagina = resultado.pagina;

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => cambiar('linea', e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => cambiar('q', e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col" aria-sort={orden === 'hora' ? 'ascending' : 'none'}>
              <button onClick={() => cambiar('orden', 'hora')}>Hora</button>
            </th>
            <th scope="col">Línea</th>
            <th scope="col" aria-sort={orden === 'destino' ? 'ascending' : 'none'}>
              <button onClick={() => cambiar('orden', 'destino')}>Destino</button>
            </th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {resultado.datos.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => irA(pagina - 1)}>Anterior</button>
        {Array.from({ length: resultado.paginas }, (_, i) => i + 1).map((n) => (
          <button key={n} aria-current={n === pagina ? 'page' : undefined} onClick={() => irA(n)}>
            {n}
          </button>
        ))}
        <button disabled={pagina === resultado.paginas} onClick={() => irA(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {resultado.paginas} ({resultado.total} salidas)</p>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/salidas" element={<Tablero />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
*Página 4 de 4*. El 9 de niebla se deshace. El Tranvía Fantasma se pone pálido (más pálido).

#### Imagen
- El tablero de la Estación de los Tranvías de Luz (un andén largo de vidrio con techo de arcos, tranvías de luz de colores —rojo, azul, verde y violeta— y un tablero enorme de salidas colgado del techo); un 9 de niebla que se deshace en el aire.
- el Tranvía Fantasma (un tranvía hecho de niebla plateada, con ventanas que titilan y un farol frontal que parpadea, que pasa entre los andenes sin hacer ruido y deja el tablero revuelto), más transparente.
- Carmela (jefa de la Estación, unos 60 años, gorra de jefa con una franja de luz, chaleco cerrado azul noche, un silbato de luz colgado del cuello), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S04-N04-P4 · Los números mudos

```meta
lugar: La Estación de los Tranvías de Luz, el tablero
personajes: Vex, Gheco, Carmela, Amancio, el Tranvía Fantasma
criatura: ogre
carta: Truco 4 | el Tranvía Fantasma le borró la voz a la página actual: falta aria-current
recompensa: xp 15, monedas 5
```

#### Escena
Amancio pasa a la página 3, y su lector no le dice dónde está: el Tranvía Fantasma le borró la voz a los botones de las páginas.

#### Gheco sugiere
El botón de la página actual lleva `aria-current="page"` (S04-N02):

```tsx
<button key={n} aria-current={n === pagina ? 'page' : undefined} onClick={() => irA(n)}>
```

#### Desafío
Devolvele la voz a la página actual.

#### Pasos
1. Tocá **Ejecutar**: ningún botón tiene `aria-current`.
2. Agregalo a los botones con número.
3. Tocá **Ejecutar**.

#### Ruta
```
/salidas
```

#### Eventos
```
esperar 500
click nav button:nth-child(4)
esperar 500
```

#### Estado
```
[aria-current=page]
ruta
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useSearchParams } from 'react-router';

type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };
type Pagina = { pagina: number; paginas: number; total: number; datos: Salida[] };

function Tablero() {
  const [params, setParams] = useSearchParams();
  const [resultado, setResultado] = useState<Pagina | null>(null);
  const consulta = params.toString();

  useEffect(() => {
    const control = new AbortController();
    fetch(`/puerto/tranvias?${consulta}`, { signal: control.signal })
      .then((res) => res.json())
      .then(setResultado)
      .catch(() => {});
    return () => control.abort();
  }, [consulta]);

  const linea = params.get('linea') ?? 'todas';
  const q = params.get('q') ?? '';
  const orden = params.get('orden') ?? 'hora';

  function cambiar(clave: string, valor: string) {
    setParams((p) => {
      if (valor && valor !== 'todas') p.set(clave, valor);
      else p.delete(clave);
      p.delete('pagina');
      return p;
    });
  }

  function irA(n: number) {
    setParams((p) => {
      p.set('pagina', String(n));
      return p;
    });
  }

  if (!resultado) return <p>Cargando el tablero…</p>;
  const pagina = resultado.pagina;

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => cambiar('linea', e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => cambiar('q', e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col" aria-sort={orden === 'hora' ? 'ascending' : 'none'}>
              <button onClick={() => cambiar('orden', 'hora')}>Hora</button>
            </th>
            <th scope="col">Línea</th>
            <th scope="col" aria-sort={orden === 'destino' ? 'ascending' : 'none'}>
              <button onClick={() => cambiar('orden', 'destino')}>Destino</button>
            </th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {resultado.datos.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => irA(pagina - 1)}>Anterior</button>
        {Array.from({ length: resultado.paginas }, (_, i) => i + 1).map((n) => (
          <button key={n} onClick={() => irA(n)}>
            {n}
          </button>
        ))}
        <button disabled={pagina === resultado.paginas} onClick={() => irA(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {resultado.paginas} ({resultado.total} salidas)</p>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/salidas" element={<Tablero />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
[aria-current=page]: 3
ruta: /salidas?pagina=3
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useSearchParams } from 'react-router';

type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };
type Pagina = { pagina: number; paginas: number; total: number; datos: Salida[] };

function Tablero() {
  const [params, setParams] = useSearchParams();
  const [resultado, setResultado] = useState<Pagina | null>(null);
  const consulta = params.toString();

  useEffect(() => {
    const control = new AbortController();
    fetch(`/puerto/tranvias?${consulta}`, { signal: control.signal })
      .then((res) => res.json())
      .then(setResultado)
      .catch(() => {});
    return () => control.abort();
  }, [consulta]);

  const linea = params.get('linea') ?? 'todas';
  const q = params.get('q') ?? '';
  const orden = params.get('orden') ?? 'hora';

  function cambiar(clave: string, valor: string) {
    setParams((p) => {
      if (valor && valor !== 'todas') p.set(clave, valor);
      else p.delete(clave);
      p.delete('pagina');
      return p;
    });
  }

  function irA(n: number) {
    setParams((p) => {
      p.set('pagina', String(n));
      return p;
    });
  }

  if (!resultado) return <p>Cargando el tablero…</p>;
  const pagina = resultado.pagina;

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => cambiar('linea', e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => cambiar('q', e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col" aria-sort={orden === 'hora' ? 'ascending' : 'none'}>
              <button onClick={() => cambiar('orden', 'hora')}>Hora</button>
            </th>
            <th scope="col">Línea</th>
            <th scope="col" aria-sort={orden === 'destino' ? 'ascending' : 'none'}>
              <button onClick={() => cambiar('orden', 'destino')}>Destino</button>
            </th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {resultado.datos.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => irA(pagina - 1)}>Anterior</button>
        {Array.from({ length: resultado.paginas }, (_, i) => i + 1).map((n) => (
          <button key={n} aria-current={n === pagina ? 'page' : undefined} onClick={() => irA(n)}>
            {n}
          </button>
        ))}
        <button disabled={pagina === resultado.paginas} onClick={() => irA(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {resultado.paginas} ({resultado.total} salidas)</p>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/salidas" element={<Tablero />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
El lector de Amancio dice: *«3, botón, página actual»*. —Ahí está —dice Amancio—. Ese fantasma no me va a dejar perdido.

#### Imagen
- El tablero de la Estación de los Tranvías de Luz (un andén largo de vidrio con techo de arcos, tranvías de luz de colores —rojo, azul, verde y violeta— y un tablero enorme de salidas colgado del techo), con el botón 3 encendido y una onda de sonido que sale de él.
- Amancio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) con su perro guía de cristal.
- el Tranvía Fantasma (un tranvía hecho de niebla plateada, con ventanas que titilan y un farol frontal que parpadea, que pasa entre los andenes sin hacer ruido y deja el tablero revuelto), casi invisible; un ogro de niebla que se deshace.
- Carmela (jefa de la Estación, unos 60 años, gorra de jefa con una franja de luz, chaleco cerrado azul noche, un silbato de luz colgado del cuello), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S04-N04-P5 · La carrera de las letras

```meta
lugar: La Estación de los Tranvías de Luz, el andén 4
personajes: Vex, Gheco, Carmela, Bru, el Tranvía Fantasma
criatura: dragon
carta: Truco 5 | el Tranvía Fantasma suelta los pedidos viejos: el más lento llega último y pisa al nuevo · AbortController
recompensa: xp 50, oro 50, monedas 1
item: Boleto de Luz
```

#### Escena
El último truco: el Tranvía Fantasma corre junto a cada pedido y **suelta** los viejos. Bru escribe *Tor*, y el pedido de *T* (el más lento) llega último: el tablero muestra cualquier cosa.

#### Gheco sugiere
Cada consulta nueva cancela la anterior, con un `AbortController` en la limpieza del efecto (S04-N03):

```tsx
const control = new AbortController();
fetch(`/puerto/tranvias?${consulta}`, { signal: control.signal })
  …
  .catch(() => {});
return () => control.abort();
```

#### Desafío
Cancelá los pedidos viejos.

#### Pasos
1. Tocá **Ejecutar**: con *Tor*, el tablero muestra los destinos de *T*.
2. Agregá el `AbortController`, el `signal`, el `.catch` y la limpieza.
3. Tocá **Ejecutar**: las dos salidas a la Torre.

#### Ruta
```
/salidas
```

#### Eventos
```
esperar 500
escribir #buscar T
escribir #buscar To
escribir #buscar Tor
esperar 1500
```

#### Estado
```
tbody tr #
tbody tr:first-child td:nth-child(3)
#paginas
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useSearchParams } from 'react-router';

type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };
type Pagina = { pagina: number; paginas: number; total: number; datos: Salida[] };

function Tablero() {
  const [params, setParams] = useSearchParams();
  const [resultado, setResultado] = useState<Pagina | null>(null);
  const consulta = params.toString();

  useEffect(() => {
    fetch(`/puerto/tranvias?${consulta}`)
      .then((res) => res.json())
      .then(setResultado);
  }, [consulta]);

  const linea = params.get('linea') ?? 'todas';
  const q = params.get('q') ?? '';
  const orden = params.get('orden') ?? 'hora';

  function cambiar(clave: string, valor: string) {
    setParams((p) => {
      if (valor && valor !== 'todas') p.set(clave, valor);
      else p.delete(clave);
      p.delete('pagina');
      return p;
    });
  }

  function irA(n: number) {
    setParams((p) => {
      p.set('pagina', String(n));
      return p;
    });
  }

  if (!resultado) return <p>Cargando el tablero…</p>;
  const pagina = resultado.pagina;

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => cambiar('linea', e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => cambiar('q', e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col" aria-sort={orden === 'hora' ? 'ascending' : 'none'}>
              <button onClick={() => cambiar('orden', 'hora')}>Hora</button>
            </th>
            <th scope="col">Línea</th>
            <th scope="col" aria-sort={orden === 'destino' ? 'ascending' : 'none'}>
              <button onClick={() => cambiar('orden', 'destino')}>Destino</button>
            </th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {resultado.datos.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => irA(pagina - 1)}>Anterior</button>
        {Array.from({ length: resultado.paginas }, (_, i) => i + 1).map((n) => (
          <button key={n} aria-current={n === pagina ? 'page' : undefined} onClick={() => irA(n)}>
            {n}
          </button>
        ))}
        <button disabled={pagina === resultado.paginas} onClick={() => irA(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {resultado.paginas} ({resultado.total} salidas)</p>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/salidas" element={<Tablero />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Salida esperada
```
── Estado ──
tbody tr #: 2
tbody tr:first-child td:nth-child(3): Torre del Vidriero
#paginas: Página 1 de 1 (2 salidas)
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useSearchParams } from 'react-router';

type Salida = { id: number; linea: string; destino: string; hora: string; anden: number };
type Pagina = { pagina: number; paginas: number; total: number; datos: Salida[] };

function Tablero() {
  const [params, setParams] = useSearchParams();
  const [resultado, setResultado] = useState<Pagina | null>(null);
  const consulta = params.toString();

  useEffect(() => {
    const control = new AbortController();
    fetch(`/puerto/tranvias?${consulta}`, { signal: control.signal })
      .then((res) => res.json())
      .then(setResultado)
      .catch(() => {});
    return () => control.abort();
  }, [consulta]);

  const linea = params.get('linea') ?? 'todas';
  const q = params.get('q') ?? '';
  const orden = params.get('orden') ?? 'hora';

  function cambiar(clave: string, valor: string) {
    setParams((p) => {
      if (valor && valor !== 'todas') p.set(clave, valor);
      else p.delete(clave);
      p.delete('pagina');
      return p;
    });
  }

  function irA(n: number) {
    setParams((p) => {
      p.set('pagina', String(n));
      return p;
    });
  }

  if (!resultado) return <p>Cargando el tablero…</p>;
  const pagina = resultado.pagina;

  return (
    <main>
      <h1>Estación de los Tranvías de Luz</h1>
      <label htmlFor="linea">Línea</label>
      <select id="linea" value={linea} onChange={(e) => cambiar('linea', e.target.value)}>
        <option value="todas">Todas</option>
        <option value="Azul">Azul</option>
        <option value="Roja">Roja</option>
        <option value="Verde">Verde</option>
        <option value="Violeta">Violeta</option>
      </select>
      <label htmlFor="buscar">Destino</label>
      <input id="buscar" type="search" value={q} onChange={(e) => cambiar('q', e.target.value)} />
      <table>
        <caption>Salidas de la mañana</caption>
        <thead>
          <tr>
            <th scope="col" aria-sort={orden === 'hora' ? 'ascending' : 'none'}>
              <button onClick={() => cambiar('orden', 'hora')}>Hora</button>
            </th>
            <th scope="col">Línea</th>
            <th scope="col" aria-sort={orden === 'destino' ? 'ascending' : 'none'}>
              <button onClick={() => cambiar('orden', 'destino')}>Destino</button>
            </th>
            <th scope="col">Andén</th>
          </tr>
        </thead>
        <tbody>
          {resultado.datos.map((s) => (
            <tr key={s.id}>
              <td>{s.hora}</td>
              <td>{s.linea}</td>
              <td>{s.destino}</td>
              <td>{s.anden}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <nav aria-label="Páginas">
        <button disabled={pagina === 1} onClick={() => irA(pagina - 1)}>Anterior</button>
        {Array.from({ length: resultado.paginas }, (_, i) => i + 1).map((n) => (
          <button key={n} aria-current={n === pagina ? 'page' : undefined} onClick={() => irA(n)}>
            {n}
          </button>
        ))}
        <button disabled={pagina === resultado.paginas} onClick={() => irA(pagina + 1)}>Siguiente</button>
      </nav>
      <p id="paginas">Página {pagina} de {resultado.paginas} ({resultado.total} salidas)</p>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/salidas" element={<Tablero />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### Al superarla
Los pedidos viejos se cortan en el aire, y el tablero dice la verdad: *Torre del Vidriero, 09:20 y 11:45*. El Tranvía Fantasma frena en el andén 4, y la niebla se le va: es un tranvía **plateado**, de verdad, que se había perdido sin horario.

Carmela le hace un lugar en el tablero: *línea Plateada, salida nocturna*. Y a Vex le da un boleto de luz que no se gasta. —Para que vuelvas cuando quieras —dice, y toca el silbato.

#### Imagen
- El andén 4 de la Estación de los Tranvías de Luz (un andén largo de vidrio con techo de arcos, tranvías de luz de colores —rojo, azul, verde y violeta— y un tablero enorme de salidas colgado del techo); un tranvía plateado de verdad, recién salido de la niebla, con las luces encendidas.
- Carmela (jefa de la Estación, unos 60 años, gorra de jefa con una franja de luz, chaleco cerrado azul noche, un silbato de luz colgado del cuello) le da a Vex un boleto de luz.
- Bru (chico de 8, campera amarilla) saluda desde la ventana del tranvía violeta.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian), Gheco y Zus.
