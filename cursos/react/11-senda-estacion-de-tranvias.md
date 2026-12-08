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
moneda: comodin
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
moneda: comodin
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
personajes: Vex, Gheco, Carmela, Lucio
carta: Un botón por página | Array.from({ length: paginas }) · aria-current="page" en la actual · adentro de un <nav> con nombre
recompensa: xp 15, monedas 5
```

#### Escena
Lucio quiere ir directo a las salidas de las 10. Con solo *Anterior* y *Siguiente*, tiene que pasar página por página, y su lector no le dice en cuál está.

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
El lector de Lucio dice: *«3, botón, página actual»*. Lucio sonríe: —Ahora sé dónde estoy parado. En la Estación, eso es todo.

#### Imagen
- El tablero de la Estación de los Tranvías de Luz (un andén largo de vidrio con techo de arcos, tranvías de luz de colores —rojo, azul, verde y violeta— y un tablero enorme de salidas colgado del techo) con botones numerados de luz; el 3 encendido.
- Lucio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) con su perro guía de cristal.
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
