# RAMA R02 · Los Talleres de Piezas: componentes, props y estado

```meta
tipo: tronco
posicion: 2
```

## R02-N01 · JSX: las reglas

```meta
tipo: tema
padre: R01-N04
precio: 10
criatura: slime
temas: react.componentes, html.texto
usa: cal.tipos
```

### Crónica

Los **Talleres de Piezas** ocupan un barrio entero de Prismalia: galpones de vidrio con hornos de neón, mesas llenas de moldes y artesanos que encastran vidrios de colores. Acá se fabrican las piezas de todos los carteles de la ciudad.

Vex llega sobre una base flotante que le prestó la Aduana. La recibe **Flux**, un cartelero joven, flaco y siempre apurado, con un mono de trabajo oscuro con ribetes de neón naranja y el visor levantado en la frente. —¿Vos sos la del Vidriero? Bienvenida. Acá tengo una pila de carteles rotos que vinieron de abajo, de los Talleres de Tesela. Están escritos en **HTML**, y en Prismalia se escriben en **JSX**. Parecen iguales, pero no son iguales. —Le da un golpecito a un cartel, y el cartel chisporrotea.

### Objetivos

- Conocer las diferencias entre JSX y HTML: `className`, `htmlFor`, todas las etiquetas cerradas.
- Devolver varias etiquetas sin envolverlas en otra: el **fragmento** `<>…</>`.
- Escribir comentarios en JSX: `{/* … */}`.
- Saber qué valores no se muestran: `true`, `false`, `null` y `undefined`.

### Antes de empezar

- La Clase 0 y la Aduana (R01).
- Las etiquetas básicas de HTML (`<p>`, `<h1>`, `<img>`, `<label>`, `<input>`, `<br>`). **Están explicadas en los Talleres** (el curso de HTML y CSS): Clase 0 y R01. Acá solo se ve qué cambia al escribirlas en JSX.

### Explicación

#### JSX no es HTML
JSX se parece a HTML, pero está adentro de TypeScript. Por eso cambian algunas cosas:

| En HTML | En JSX | Por qué |
|---|---|---|
| `class="neon"` | `className="neon"` | `class` es una palabra de JavaScript |
| `<label for="nombre">` | `<label htmlFor="nombre">` | `for` también |
| `<br>`, `<img …>`, `<input …>` | `<br />`, `<img … />`, `<input … />` | en JSX **toda** etiqueta se cierra |
| `tabindex`, `onclick` | `tabIndex`, `onClick` | los atributos van en *camelCase* |
| `<!-- comentario -->` | `{/* comentario */}` | un comentario es código entre llaves |

Si escribís `class`, el compilador te avisa y hasta te sugiere `className`.

#### El fragmento: varias etiquetas sin caja de afuera
Un componente devuelve **un solo** elemento de afuera. Si no querés sumar un `<main>` o un `<div>` que no hace falta, usá un **fragmento**: `<>` y `</>`. Agrupa sin dibujar nada:

```tsx
return (
  <>
    <h1>Cartel</h1>
    <p>Dos líneas, sin caja de más.</p>
  </>
);
```

#### Lo que no se muestra
Entre llaves, `true`, `false`, `null` y `undefined` **no dibujan nada**. Es útil para mostrar algo solo a veces (lo vas a usar en R02-N07). Ojo: el número `0` **sí** se muestra.

### Código de ejemplo

```tsx
export default function App() {
  const horas = 8;
  return (
    <>
      {/* El cartel de la entrada del taller */}
      <h1 className="titulo">Taller de Flux</h1>
      <p>
        Abre a las {horas}<br />
        Cierra cuando se apaga el último horno
      </p>
      <img src="/img/universo/prisma.png" alt="Un prisma" />
      <label htmlFor="pedido">Tu pedido:</label>
      <input id="pedido" placeholder="un cartel" />
      <p>{null}{false}Lo de la izquierda no se ve.</p>
    </>
  );
}
```

Tocá **Ejecutar** y mirá el tablero: no hay ninguna caja que envuelva todo, porque el fragmento no dibuja nada. (La imagen puede no aparecer; el `alt` dice qué es.)

### ¿Para qué sirve?

Casi todo lo que se ve en una app de React es JSX. Si sabés traducir HTML a JSX, podés aprovechar cualquier página o maqueta que ya exista. Y en los Talleres de Tesela hay mucho HTML esperando.

### Errores habituales

**Goblin: `class` en vez de `className`.** El compilador lo marca y sugiere el nombre correcto.

**Slime: una etiqueta sin cerrar.** `<br>` o `<img …>` sin la barra: el compilador dice que falta la etiqueta de cierre.

**Slime: dos etiquetas de afuera.** Envolvelas en un fragmento `<>…</>`.

**Slime: un comentario de HTML.** `<!-- … -->` no existe en JSX. Usá `{/* … */}`.

### Referencias

- [Escribir marcado con JSX](https://es.react.dev/learn/writing-markup-with-jsx) (en castellano): las reglas de JSX y cómo pasar HTML a JSX.

### Micro-misión R02-N01-P1 · El cartel de class

```meta
lugar: Los Talleres de Piezas
personajes: Vex, Gheco, Flux
criatura: goblin
carta: className | en JSX no es class sino className · class es una palabra de JavaScript · el compilador lo sugiere
recompensa: xp 10, oro 10
```

#### Escena
El primer cartel de la pila de Flux tiene escrito `class`, como en los Talleres de Tesela. En Prismalia no enciende.

#### Gheco sugiere
En JSX, la clase de una etiqueta se escribe **`className`**, porque `class` ya es una palabra de JavaScript:

```tsx
<p className="aviso">Cuidado</p>
```

Si escribís `class`, el compilador te marca la línea y te sugiere `className`.

#### Desafío
Cambiá `class` por `className` para que el cartel encienda.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. En el `<p>`, cambiá `class=` por `className=`.
3. Tocá **Ejecutar**. El párrafo tiene que tener la clase `neon`.

#### Estado
```
p
p @class
```

#### Código inicial
```tsx
export default function App() {
  return <p class="neon">Taller de Flux</p>;
}
```

#### Salida esperada
```
── Estado ──
p: Taller de Flux
p @class: neon
```

#### Solución
```tsx
export default function App() {
  return <p className="neon">Taller de Flux</p>;
}
```

#### Al superarla
El cartel enciende con su borde de neón. Flux lo cuelga en la pared sin mirarlo y agarra el siguiente. —¡Uno menos!

#### Imagen
- Un galpón de vidrio con hornos de neón y mesas con moldes de vidrio de colores; una pila de carteles rotos en un rincón.
- La cabeza de Vex (androide de vitral celeste y violeta, líneas de neón cian, pelo corto de fibras de luz violeta, ojos cian), sobre una base flotante de vidrio, mira un cartel que se enciende.
- Flux (muchacho flaco de unos 20 años, mono de trabajo oscuro cerrado con ribetes de neón naranja, guantes gruesos, visor levantado en la frente) cuelga el cartel; Gheco (gecko de luz cian, flaco, con antiparras) sobre la base de Vex.

### Micro-misión R02-N01-P2 · La imagen sin cerrar

```meta
lugar: Los Talleres de Piezas
personajes: Vex, Gheco
criatura: slime
carta: Todo se cierra | <img … /> con la barra · lo mismo <br /> e <input /> · sin barra, el compilador busca el cierre
recompensa: xp 10, oro 10
```

#### Escena
Un cartel tiene la imagen de un prisma, pero quedó abierta: un **slime** de estática se metió por el hueco y el cartel no compila.

#### Gheco sugiere
En HTML, `<img>`, `<br>` e `<input>` no se cierran. En JSX, **todas** las etiquetas se cierran. Las que no tienen nada adentro, con una barra al final:

```tsx
<img src="prisma.png" alt="Un prisma" />
<br />
<input />
```

Si falta la barra, el compilador sigue buscando el `</img>` y no lo encuentra.

#### Desafío
Cerrá la etiqueta `<img>` con la barra.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. Al final de la etiqueta `<img …>`, antes del `>`, agregá ` /`: queda `alt="Un prisma" />`.
3. Tocá **Ejecutar**. La imagen tiene que tener el `alt` `Un prisma`.

#### Estado
```
img @alt
```

#### Código inicial
```tsx
export default function App() {
  return (
    <main>
      <img src="/img/universo/prisma.png" alt="Un prisma">
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
img @alt: Un prisma
```

#### Solución
```tsx
export default function App() {
  return (
    <main>
      <img src="/img/universo/prisma.png" alt="Un prisma" />
    </main>
  );
}
```

#### Al superarla
La barra cierra la etiqueta como una tapa, y el slime queda afuera, chisporroteando de bronca.

#### Imagen
- Un cartel de vidrio con la imagen de un prisma de colores, cerrándose con una tapa de luz; una gota de estática celeste queda afuera.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base flotante, sonriendo.
- Gheco empuja el slime con la cola.

### Micro-misión R02-N01-P3 · Sin caja de más

```meta
lugar: El taller de los fragmentos
personajes: Vex, Gheco, Flux
criatura: slime
carta: Fragmento | <> … </> agrupa sin dibujar nada · un solo elemento de afuera, sin caja extra · el tablero no muestra ninguna caja
recompensa: xp 15, monedas 3
```

#### Escena
Flux quiere un cartel con un título y un párrafo, pero sin marco: el marco tapa la vista de la ciudad. —Si le pongo un `<main>`, me queda la caja. Y si no se la pongo, explota.

#### Gheco sugiere
Para devolver varias etiquetas **sin** envolverlas en otra que se dibuje, se usa un **fragmento**: `<>` para abrir y `</>` para cerrar.

```tsx
return (
  <>
    <h1>Uno</h1>
    <p>Dos</p>
  </>
);
```

El fragmento agrupa, pero **no dibuja nada**: el título y el párrafo quedan sueltos en la página. El tablero lo comprueba: pide que estén **directamente** adentro de `#root`, la caja donde se dibuja todo.

#### Desafío
Envolvé las dos etiquetas en un fragmento.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. Antes del `<h1>`, escribí `<>`.
3. Después del `</p>`, escribí `</>`.
4. Tocá **Ejecutar**.

#### Estado
```
#root > h1
#root > p
```

#### Código inicial
```tsx
export default function App() {
  return (
    <h1>Vista a la ciudad</h1>
    <p>Sin marco</p>
  );
}
```

#### Salida esperada
```
── Estado ──
#root > h1: Vista a la ciudad
#root > p: Sin marco
```

#### Solución
```tsx
export default function App() {
  return (
    <>
      <h1>Vista a la ciudad</h1>
      <p>Sin marco</p>
    </>
  );
}
```

#### Al superarla
El cartel enciende flotando en el aire, sin marco, y detrás se ve Prismalia entera. Flux silba. —Eso no lo sabía ni yo.

#### Imagen
- Un cartel holográfico sin marco flotando frente a una ventana enorme, con la ciudad de torres de vitral y neón detrás.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base flotante, mirando la vista.
- Flux (muchacho flaco, mono oscuro con ribetes de neón naranja, visor en la frente) silba con las manos en la cintura; Gheco en la base.

### Micro-misión R02-N01-P4 · La etiqueta del campo

```meta
lugar: El mostrador de pedidos
personajes: Vex, Gheco, Flux
criatura: goblin
carta: htmlFor | <label htmlFor="id"> · for es una palabra de JavaScript · une la etiqueta con su campo
recompensa: xp 15, monedas 3
```

#### Escena
En el mostrador de pedidos hay un cartel con un campo para escribir. Tocar la etiqueta tendría que llevarte al campo, pero el cartel vino de los Talleres de Tesela con `for`, y no compila.

#### Gheco sugiere
En HTML, `<label for="pedido">` une la etiqueta con el campo que tiene `id="pedido"`. En JSX, `for` tampoco se puede usar (es la palabra de los bucles), y se escribe **`htmlFor`**:

```tsx
<label htmlFor="correo">Correo</label>
<input id="correo" />
```

#### Desafío
Cambiá `for` por `htmlFor`.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. En el `<label>`, cambiá `for=` por `htmlFor=`.
3. Tocá **Ejecutar**. La etiqueta tiene que apuntar a `pedido`.

#### Estado
```
label
label @for
```

#### Código inicial
```tsx
export default function App() {
  return (
    <>
      <label for="pedido">Tu pedido:</label>
      <input id="pedido" />
    </>
  );
}
```

#### Salida esperada
```
── Estado ──
label: Tu pedido:
label @for: pedido
```

#### Solución
```tsx
export default function App() {
  return (
    <>
      <label htmlFor="pedido">Tu pedido:</label>
      <input id="pedido" />
    </>
  );
}
```

#### Al superarla
Vex toca la etiqueta con la mirada y el cursor salta al campo. —Ahí está —dice Flux, y escribe su pedido: *cien carteles para ayer*.

#### Imagen
- Un mostrador de vidrio con un cartel de luz que tiene una etiqueta y un campo para escribir (sin letras legibles), unidos por un hilito de neón.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base flotante, apoyada en el mostrador.
- Flux (muchacho flaco, mono oscuro con ribetes de neón naranja, guantes) escribe apurado; Gheco sobre el mostrador.

### Micro-misión R02-N01-P5 · El comentario de los Talleres

```meta
lugar: Los Talleres de Piezas
personajes: Vex, Gheco
criatura: slime
carta: Comentarios | en JSX: {/* … */} · <!-- … --> no existe · el comentario no se dibuja
recompensa: xp 15, monedas 4
```

#### Escena
Un cartel trae una nota escrita como comentario de HTML, `<!-- … -->`. En Prismalia esa nota aparece como un **slime**.

#### Gheco sugiere
En JSX, un comentario es **código** entre llaves:

```tsx
{/* esto es un comentario: no se dibuja */}
```

El comentario de HTML (`<!-- … -->`) no existe en JSX: el compilador no lo entiende.

#### Desafío
Cambiá el comentario de HTML por uno de JSX.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. Cambiá `<!-- se cierra a las 20 -->` por `{/* se cierra a las 20 */}`.
3. Tocá **Ejecutar**. El párrafo tiene que decir `Horario: 8 a 20`.

#### Estado
```
p
```

#### Código inicial
```tsx
export default function App() {
  return (
    <main>
      <!-- se cierra a las 20 -->
      <p>Horario: 8 a 20</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Horario: 8 a 20
```

#### Solución
```tsx
export default function App() {
  return (
    <main>
      {/* se cierra a las 20 */}
      <p>Horario: 8 a 20</p>
    </main>
  );
}
```

#### Al superarla
La nota se vuelve invisible, como tiene que ser, y el slime se evapora. Flux deja un **prisma** en la base de Vex. —Por los cinco que me arreglaste.

#### Imagen
- Un cartel de vidrio en una mesa de los Talleres, con una nota de luz que se vuelve invisible; una gota de estática se evapora.
- La cabeza de Vex (vitral celeste y violeta, pelo de fibras de luz violeta, ojos cian) sobre su base flotante, con un prisma chiquito al lado.
- Gheco sopla el vapor del slime.

### Micro-misión R02-N01-P6 · El aviso de Tesela

```meta
lugar: El mostrador de pedidos
personajes: Vex, Gheco, Flux
carta: HTML a JSX | className y htmlFor · toda etiqueta cerrada · comentarios con {/* */}
recompensa: xp 20, oro 15
```

#### Escena
El último cartel de la pila es el más grande: un aviso entero que mandaron los Talleres de Tesela, escrito en HTML. —Si lo encendés, te ganaste el puesto —dice Flux.

#### Gheco sugiere
Revisá el cartel línea por línea:
- `class` → `className`;
- `for` → `htmlFor`;
- `<br>` → `<br />` e `<input …>` → `<input … />`;
- `<!-- … -->` → `{/* … */}`.

Ejecutá después de cada cambio: el compilador te va diciendo lo que falta.

#### Desafío
Traducí el aviso a JSX.

#### Pasos
1. Cambiá `class="aviso"` por `className="aviso"`.
2. Cambiá `for="correo"` por `htmlFor="correo"`.
3. Cerrá el `<input …>` con ` />` y el `<br>` con `<br />`.
4. Cambiá el comentario por `{/* se cierra a las 20 */}`.
5. Tocá **Ejecutar**.

#### Estado
```
#root > div @class
h2
label @for
p
```

#### Código inicial
```tsx
export default function App() {
  return (
    <div class="aviso">
      <h2>Aviso de los Talleres</h2>
      <label for="correo">Correo:</label>
      <input id="correo" type="email">
      <!-- se cierra a las 20 -->
      <p>Horario: 8 a 20<br>Lunes a sábado</p>
    </div>
  );
}
```

#### Salida esperada
```
── Estado ──
#root > div @class: aviso
h2: Aviso de los Talleres
label @for: correo
p: Horario: 8 a 20Lunes a sábado
```

#### Solución
```tsx
export default function App() {
  return (
    <div className="aviso">
      <h2>Aviso de los Talleres</h2>
      <label htmlFor="correo">Correo:</label>
      <input id="correo" type="email" />
      {/* se cierra a las 20 */}
      <p>Horario: 8 a 20<br />Lunes a sábado</p>
    </div>
  );
}
```

#### Al superarla
El aviso de Tesela enciende en la pared más grande del taller, con los colores de su vitral. Flux aplaude con los guantes puestos, haciendo mucho ruido. —¡Contratada! Bueno, no te puedo pagar. Pero te muestro cómo se arma una pieza de verdad.

#### Imagen
- Un aviso grande de vitral de colores encendido en la pared de un galpón de vidrio (sin letras legibles), con un campo de luz para escribir.
- La cabeza de Vex (vitral celeste y violeta, líneas de neón cian, ojos cian) sobre su base flotante, orgullosa.
- Flux (muchacho flaco, mono oscuro con ribetes de neón naranja, guantes gruesos, visor en la frente) aplaude; Gheco en la base.

## R02-N02 · Varias piezas y archivos

```meta
tipo: tema
padre: R02-N01
precio: 10
criatura: skeleton
temas: react.componentes, js.modulos
usa: cal.tipos
```

### Crónica

Flux lleva a Vex a la mesa grande del taller, donde se arman los carteles de verdad. —Un cartel grande no se hace de una sola pieza —dice—. Se hace con piezas chicas: un ojo, una antena, un panel. Cada una se arma una vez, y se usa todas las veces que haga falta.

En la mesa hay cajones con nombres: *Ojo*, *Antena*, *Panel*. Cada cajón es un **archivo** con una pieza adentro.

### Objetivos

- Usar un componente adentro de otro: `<Ojo />`.
- Reutilizar la misma pieza varias veces.
- Poner cada pieza en su archivo (`Ojo.tsx`) y traerla con `import`.
- Diferenciar `export default` (una por archivo) de `export` con nombre (varias).
- Leer el árbol de piezas en el tablero.

### Antes de empezar

- R02-N01: las reglas de JSX.
- `import` y `export` son de JavaScript: están en la Feria, R03-N06 (*Módulos: import y export*), y con tipos en el Mirador, R03-N07 (*Módulos tipados*).

### Explicación

#### Una pieza adentro de otra
Un componente se usa como si fuera una etiqueta, con su nombre en mayúscula:

```tsx
function Ojo() {
  return <span className="ojo">◉</span>;
}

export default function App() {
  return (
    <p>
      <Ojo /> <Ojo />
    </p>
  );
}
```

`<Ojo />` llama a la función `Ojo` y pone lo que devuelve en ese lugar. Se puede usar **todas las veces** que quieras. El **tablero** muestra el árbol de piezas: `App` y, adentro, los dos `Ojo`.

El nombre **tiene** que empezar con mayúscula: `<ojo />` es, para React, una etiqueta de HTML que no existe.

#### Una pieza por archivo
En una app de verdad, cada pieza va en su archivo:

```
Antena.tsx
App.tsx
```

`Antena.tsx` la exporta:
```tsx
export default function Antena() {
  return <p>Antena encendida</p>;
}
```

Y `App.tsx` la importa con `import`, sin la extensión:
```tsx
import Antena from './Antena';
```

`./` quiere decir «en esta misma carpeta». En las micro-misiones, los otros archivos aparecen en el tablero, en **Archivos**.

#### `export default` o `export` con nombre
- **`export default`**: lo principal del archivo, **uno solo**. Se importa con el nombre que quieras: `import Antena from './Antena'`.
- **`export` con nombre**: un archivo puede tener **varios**. Se importan **entre llaves**, con su nombre exacto: `import { Brazo, Mano } from './Piezas'`.

### Código de ejemplo

`Piezas.tsx`
```tsx
export function Ojo() {
  return <span className="ojo">◉</span>;
}

export function Antena() {
  return <p>Antena encendida</p>;
}
```

`App.tsx`
```tsx
import { Ojo, Antena } from './Piezas';

function Cara() {
  return (
    <p>
      <Ojo /> <Ojo />
    </p>
  );
}

export default function App() {
  return (
    <main>
      <Antena />
      <Cara />
    </main>
  );
}
```

El ejemplo tiene dos archivos: mirá las solapas. Tocá **Ejecutar** en `App.tsx` y abrí el árbol de piezas del tablero: `App` tiene adentro una `Antena` y una `Cara`, y la `Cara` tiene dos `Ojo`.

### ¿Para qué sirve?

Una app de verdad tiene cientos de piezas. Si cada una está en su archivo y hace una sola cosa, es fácil encontrar dónde está un error y usar la misma pieza en muchos lugares: un botón, una tarjeta, un menú.

### Errores habituales

**Esqueleto: el componente con minúscula.** `<ojo />`: React lo toma por una etiqueta de HTML que no existe (`TS2339`). Escribí la función y la etiqueta con mayúscula.

**Esqueleto: no se encuentra el módulo (TS2307).** El nombre del archivo en el `import` está mal escrito, o le falta el `./`.

**Esqueleto: importar por defecto lo que se exportó con nombre (TS2613).** Si el archivo dice `export function Brazo`, se importa con llaves: `import { Brazo } from './Piezas'`.

### Referencias

- [Tu primer componente](https://es.react.dev/learn/your-first-component) e [Importar y exportar componentes](https://es.react.dev/learn/importing-and-exporting-components) (en castellano).

### Micro-misión R02-N02-P1 · Dos ojos

```meta
lugar: La mesa grande del taller
personajes: Vex, Gheco, Flux
carta: Usar una pieza | <Ojo /> llama a la función Ojo · se puede usar muchas veces · el tablero muestra el árbol
recompensa: xp 10, oro 10
```

#### Escena
Flux arma la cara de un cartel nuevo. La pieza del ojo ya está hecha; falta ponerla dos veces.

#### Gheco sugiere
Un componente se usa como una etiqueta, con su nombre en mayúscula y cerrado con barra:

```tsx
<Ojo />
```

Cada vez que lo escribís, React llama a la función `Ojo` y pone lo que devuelve en ese lugar. Después de ejecutar, mirá el **árbol de piezas** en el tablero: ahí aparece cada pieza que se dibujó.

#### Desafío
Poné dos `<Ojo />` adentro del párrafo de la cara.

#### Pasos
1. Buscá el `___` adentro del `<p>`.
2. Cambialo por `<Ojo /> <Ojo />`.
3. Tocá **Ejecutar** y mirá el árbol de piezas: tiene que haber dos `Ojo` adentro de `App`.

#### Estado
```
componentes
```

#### Código inicial
```tsx
function Ojo() {
  return <span className="ojo">◉</span>;
}

export default function App() {
  return <p>___</p>;
}
```

#### Salida esperada
```
── Estado ──
componentes: App
componentes:   Ojo
componentes:   Ojo
```

#### Solución
```tsx
function Ojo() {
  return <span className="ojo">◉</span>;
}

export default function App() {
  return <p><Ojo /> <Ojo /></p>;
}
```

#### Al superarla
El cartel abre los dos ojos al mismo tiempo. Vex, sin querer, parpadea con él.

#### Imagen
- Un cartel de vidrio con forma de cara simple que abre dos ojos de neón (sin letras), sobre la mesa grande del taller.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base flotante, parpadeando.
- Flux (muchacho flaco, mono oscuro con ribetes de neón naranja, visor en la frente) encastra la segunda pieza; Gheco al lado.

### Micro-misión R02-N02-P2 · El ojo en minúscula

```meta
lugar: La mesa grande del taller
personajes: Vex, Gheco
criatura: skeleton
carta: Mayúscula | <ojo /> es una etiqueta de HTML que no existe · <Ojo /> es tu pieza · TS2339 con JSX.IntrinsicElements
recompensa: xp 10, oro 10
```

#### Escena
Un **esqueleto** de alambre apagado escribió la pieza del ojo con minúscula. El cartel busca una etiqueta `<ojo>` en el HTML, no la encuentra y no enciende.

#### Gheco sugiere
React mira la **primera letra**: con minúscula, es una etiqueta de HTML (`<p>`, `<div>`); con mayúscula, es un componente tuyo. `<ojo />` no existe en HTML:

```
La propiedad 'ojo' no existe en el tipo 'JSX.IntrinsicElements'. (TS2339)
```

Hay que cambiar la mayúscula en los **dos** lugares: donde se crea la función y donde se usa.

#### Desafío
Renombrá la pieza `ojo` a `Ojo`.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. Cambiá `function ojo()` por `function Ojo()`.
3. Cambiá `<ojo />` por `<Ojo />`.
4. Tocá **Ejecutar**: en el árbol de piezas tiene que aparecer `Ojo`.

#### Estado
```
componentes
```

#### Código inicial
```tsx
function ojo() {
  return <span className="ojo">◉</span>;
}

export default function App() {
  return <p><ojo /></p>;
}
```

#### Salida esperada
```
── Estado ──
componentes: App
componentes:   Ojo
```

#### Solución
```tsx
function Ojo() {
  return <span className="ojo">◉</span>;
}

export default function App() {
  return <p><Ojo /></p>;
}
```

#### Al superarla
El ojo se enciende y el esqueleto, sin nada que confundir, se desarma.

#### Imagen
- Un ojo de neón encendiéndose en un cartel de vidrio; un esqueleto de alambre de neón apagado se desarma al lado.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base flotante.
- Gheco con una letra mayúscula de luz entre las patas.

### Micro-misión R02-N02-P3 · El cajón de la antena

```meta
lugar: Los cajones del taller
personajes: Vex, Gheco, Flux
criatura: skeleton
carta: import | import Antena from './Antena' · ./ es esta carpeta · sin la extensión
recompensa: xp 15, monedas 3
```

#### Escena
La antena está en su propio cajón, el archivo `Antena.tsx`. Flux la quiere en el cartel, pero el cartel no sabe dónde buscarla.

#### Gheco sugiere
Una pieza que está en **otro archivo** se trae con `import`:

```tsx
import Antena from './Antena';
```

- `'./Antena'` es el archivo `Antena.tsx` de esta misma carpeta (`./`). La extensión no hace falta.
- Como `Antena.tsx` la exporta con `export default`, se importa sin llaves.

El otro archivo está en el tablero, en **Archivos**: miralo.

#### Desafío
Agregá el `import` de la antena en la primera línea.

#### Pasos
1. Tocá **Ejecutar** y leé el error: no encuentra `Antena`.
2. En la primera línea, cambiá el comentario por `import Antena from './Antena';`.
3. Tocá **Ejecutar**: en el árbol tiene que aparecer `Antena`.

#### Archivos
Antena.tsx
```tsx
export default function Antena() {
  return <p>Antena encendida</p>;
}
```

#### Estado
```
p
componentes
```

#### Código inicial
```tsx
// falta traer la antena

export default function App() {
  return (
    <main>
      <Antena />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Antena encendida
componentes: App
componentes:   Antena
```

#### Solución
```tsx
import Antena from './Antena';

export default function App() {
  return (
    <main>
      <Antena />
    </main>
  );
}
```

#### Al superarla
La antena sale del cajón y se encastra en el cartel. Una lucecita roja empieza a titilar en la punta.

#### Imagen
- Una cajonera de vidrio con cajones iluminados (sin letras legibles); uno abierto, del que sale una antena de neón hacia un cartel.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base flotante, mirando la antena.
- Flux (muchacho flaco, mono oscuro con ribetes de neón naranja) sostiene el cartel; Gheco en el cajón.

### Micro-misión R02-N02-P4 · Las piezas con nombre

```meta
lugar: Los cajones del taller
personajes: Vex, Gheco
criatura: skeleton
carta: export con nombre | un archivo puede exportar varias · se importan entre llaves · import { Brazo } from './Piezas'
recompensa: xp 15, monedas 3
```

#### Escena
En el cajón `Piezas.tsx` hay dos piezas: un **brazo** y una **mano**. El cartel intenta traer el brazo sin llaves, y un **esqueleto** se ríe: ese cajón no tiene una pieza principal.

#### Gheco sugiere
Un archivo puede exportar **varias** cosas con su nombre:

```tsx
export function Brazo() { … }
export function Mano() { … }
```

Esas se importan **entre llaves**, con el nombre exacto:

```tsx
import { Brazo, Mano } from './Piezas';
```

Sin llaves, se importa la pieza **por defecto** (la de `export default`). Si no hay, el compilador avisa.

#### Desafío
Importá las dos piezas con su nombre, entre llaves.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. Cambiá `import Brazo from './Piezas';` por `import { Brazo, Mano } from './Piezas';`.
3. Tocá **Ejecutar**: en el árbol tienen que aparecer `Brazo` y `Mano`.

#### Archivos
Piezas.tsx
```tsx
export function Brazo() {
  return <p>Brazo encendido</p>;
}

export function Mano() {
  return <p>Mano encendida</p>;
}
```

#### Estado
```
componentes
```

#### Código inicial
```tsx
import Brazo from './Piezas';

export default function App() {
  return (
    <main>
      <Brazo />
      <Mano />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
componentes: App
componentes:   Brazo
componentes:   Mano
```

#### Solución
```tsx
import { Brazo, Mano } from './Piezas';

export default function App() {
  return (
    <main>
      <Brazo />
      <Mano />
    </main>
  );
}
```

#### Al superarla
El brazo y la mano se encastran en el cartel. Vex los mira con una envidia rara: algún día va a tener los suyos.

#### Imagen
- Un brazo y una mano de vidrio con líneas de neón encastrándose en un cartel sobre la mesa del taller.
- La cabeza de Vex (vitral celeste y violeta, pelo de fibras de luz violeta, ojos cian) sobre su base flotante, mirándolos con ganas.
- Gheco sostiene un par de llaves de luz `{ }`.

### Micro-misión R02-N02-P5 · Tres paneles iguales

```meta
lugar: La mesa grande del taller
personajes: Vex, Gheco, Flux
carta: Reutilizar | una pieza, muchas veces · <Panel /> <Panel /> <Panel /> · se arma una vez
recompensa: xp 15, monedas 4
```

#### Escena
Para el torso de un cartel grande, Flux necesita tres paneles iguales. —No pienso escribir tres veces lo mismo.

#### Gheco sugiere
Una pieza se escribe **una vez** y se usa **todas las veces** que haga falta. Si mañana cambiás el panel, cambian los tres.

```tsx
<Panel />
<Panel />
<Panel />
```

#### Desafío
Poné tres `<Panel />` adentro de la `<section>`.

#### Pasos
1. Buscá el `___` adentro de la `<section>`.
2. Cambialo por tres `<Panel />`, uno debajo del otro.
3. Tocá **Ejecutar**: tiene que haber 3 paneles.

#### Estado
```
.panel #
```

#### Código inicial
```tsx
function Panel() {
  return <div className="panel">▮</div>;
}

export default function App() {
  return (
    <section>
      ___
    </section>
  );
}
```

#### Salida esperada
```
── Estado ──
.panel #: 3
```

#### Solución
```tsx
function Panel() {
  return <div className="panel">▮</div>;
}

export default function App() {
  return (
    <section>
      <Panel />
      <Panel />
      <Panel />
    </section>
  );
}
```

#### Al superarla
Los tres paneles encienden en fila, iguales. Flux le deja un **prisma** en la base. —Así se trabaja en los Talleres: una vez, bien hecha.

#### Imagen
- Tres paneles de vidrio violeta iguales encendiéndose en fila sobre la mesa grande del taller.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base flotante, con un prisma chiquito al lado.
- Flux (muchacho flaco, mono oscuro con ribetes de neón naranja, guantes) se cruza de brazos, satisfecho; Gheco salta de panel en panel.

### Micro-misión R02-N02-P6 · El cartel de tres partes

```meta
lugar: La mesa grande del taller
personajes: Vex, Gheco, Flux
carta: Armar la pantalla | piezas chicas que hacen una sola cosa · App las junta · el árbol muestra quién está adentro de quién
recompensa: xp 20, oro 15
```

#### Escena
Flux le encarga a Vex su primer cartel completo: una cabecera, un cuerpo y un pie. Las tres piezas ya están hechas; falta juntarlas.

#### Gheco sugiere
La pieza principal (`App`) casi no tiene nada propio: **junta** a las demás, en orden. Así se lee como un índice:

```tsx
<main>
  <Cabecera />
  <Cuerpo />
  <Pie />
</main>
```

Mirá el árbol del tablero: `App`, y adentro las tres.

#### Desafío
Juntá las tres piezas adentro del `<main>`, en ese orden.

#### Pasos
1. Buscá el `___` adentro del `<main>`.
2. Cambialo por `<Cabecera />`, `<Cuerpo />` y `<Pie />`, uno debajo del otro.
3. Tocá **Ejecutar**.

#### Estado
```
h1
p
footer
componentes
```

#### Código inicial
```tsx
function Cabecera() {
  return <h1>Los Talleres de Piezas</h1>;
}

function Cuerpo() {
  return <p>Carteles a medida</p>;
}

function Pie() {
  return <footer>Pedidos a Flux</footer>;
}

export default function App() {
  return (
    <main>
      ___
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
h1: Los Talleres de Piezas
p: Carteles a medida
footer: Pedidos a Flux
componentes: App
componentes:   Cabecera
componentes:   Cuerpo
componentes:   Pie
```

#### Solución
```tsx
function Cabecera() {
  return <h1>Los Talleres de Piezas</h1>;
}

function Cuerpo() {
  return <p>Carteles a medida</p>;
}

function Pie() {
  return <footer>Pedidos a Flux</footer>;
}

export default function App() {
  return (
    <main>
      <Cabecera />
      <Cuerpo />
      <Pie />
    </main>
  );
}
```

#### Al superarla
El cartel completo se enciende en la puerta del taller. Pasan dos chicos del Arcade de Luz, lo leen y entran a preguntar precios. Flux se agarra la cabeza. —¡Clientes! Vex, vas a tener que aprender a hacer piezas que **cambien** según lo que les pidan.

#### Imagen
- La puerta de un galpón de vidrio con un cartel de neón de tres partes encendido (sin letras legibles); dos chicos con ropa de calle cerrada y luces en las zapatillas entran a preguntar.
- La cabeza de Vex (vitral celeste y violeta, líneas de neón cian, ojos cian) sobre su base flotante, junto a la puerta.
- Flux (muchacho flaco, mono oscuro con ribetes de neón naranja, visor en la frente) se agarra la cabeza; Gheco sobre el cartel.

## R02-N03 · Props: la energía que baja

```meta
tipo: tema
padre: R02-N02
precio: 10
criatura: goblin
temas: react.props
usa: react.componentes, cal.tipos
```

### Crónica

Los chicos del Arcade de Luz quieren carteles con sus nombres. Flux tiene una sola pieza de cartel, pero cada uno tiene que decir algo distinto. —¿Hago una pieza por chico?

{mentor} baja un tentáculo hasta la mesa. Por adentro del tentáculo corre una luz. —No. La pieza es la misma; lo que cambia es la **energía** que le llega. Yo no pinto los carteles de la ciudad: les **mando** lo que tienen que mostrar, por mis hilos. La luz baja; los avisos suben. En React, eso que baja se llama **props**.

### Objetivos

- Pasarle datos a una pieza con **props**: `<Cartel texto="Hola" />`.
- Recibir las props desestructuradas y tiparlas con un `type`.
- Pasar textos con comillas y todo lo demás (números, booleanos, objetos) con llaves.
- Darles un **valor por defecto** a las props opcionales.
- Saber que una pieza **no cambia** sus props: las recibe y las muestra.

### Antes de empezar

- R02-N02: piezas y archivos.
- R01-N02 y R01-N03: `type`, opcionales y desestructurar. Las props son exactamente eso.

### Explicación

#### Pasar props
Las props se escriben como los atributos de una etiqueta:

```tsx
<Cartel texto="Bienvenida" brillo={3} />
```

- Un **texto** va entre comillas: `texto="Bienvenida"`.
- **Todo lo demás** va entre llaves: un número (`brillo={3}`), un booleano (`encendido={true}`), una variable (`nombre={vex}`), un objeto, una lista.

#### Recibir props
La pieza las recibe en **un objeto**, que casi siempre se **desestructura** en la misma línea, y se tipa con un `type`:

```tsx
type CartelProps = {
  texto: string;
  brillo: number;
};

function Cartel({ texto, brillo }: CartelProps) {
  return <p>{texto} (brillo {brillo})</p>;
}
```

El `type` es el **contrato** de la pieza: dice qué hay que pasarle. Si falta algo o va de otro tipo, el compilador lo marca **donde se usa la pieza**.

#### Opcionales y valores por defecto
```tsx
type CartelProps = { texto: string; color?: string };

function Cartel({ texto, color = 'cian' }: CartelProps) { … }
```
`color?` puede no pasarse. `color = 'cian'` dice qué vale si no se pasó.

#### Las props no se tocan
Una pieza **lee** sus props; no las cambia. Si algo tiene que cambiar, eso es **estado**, y viene en R02-N05. La energía baja de la pieza de arriba a la de abajo, nunca al revés.

### Código de ejemplo

```tsx
type CartelProps = {
  nombre: string;
  puntos: number;
  color?: string;
};

function Cartel({ nombre, puntos, color = 'cian' }: CartelProps) {
  return (
    <p className={color}>
      {nombre}: {puntos} puntos
    </p>
  );
}

export default function App() {
  return (
    <main>
      <Cartel nombre="Lía" puntos={120} />
      <Cartel nombre="Tomi" puntos={95} color="violeta" />
      <Cartel nombre="Bru" puntos={210} color="dorado" />
    </main>
  );
}
```

Tocá **Ejecutar**: la misma pieza `Cartel` se dibuja tres veces, cada una con lo suyo. En el árbol del tablero se ven las props de cada una.

### ¿Para qué sirve?

Con props, **una** pieza sirve para **muchos** casos: el mismo botón con distinto texto, la misma tarjeta con distinto producto. Y con el `type`, el compilador revisa cada uso: no te podés olvidar de pasarle algo.

### Errores habituales

**Goblin: un número entre comillas.** `puntos="120"` es un texto. Con llaves: `puntos={120}`.

**Esqueleto: falta una prop (TS2741).** El `type` dice que es obligatoria. Pasala, o hacela opcional con `?`.

**Ogro: las props sin tipo (TS7031).** `function Cartel({ texto })` sin `: CartelProps`: el compilador no sabe qué es `texto`.

**Esqueleto: una prop que no existe (TS2322).** `<Cartel txt="Hola" />`, cuando el `type` dice `texto`. El mensaje dice que `txt` no existe en el tipo de las props.

### Referencias

- [Pasar props a un componente](https://es.react.dev/learn/passing-props-to-a-component) (en castellano).

### Micro-misión R02-N03-P1 · El nombre que baja

```meta
lugar: El mostrador de pedidos
personajes: Vex, Gheco, Flux
carta: Pasar una prop | <Cartel texto="Hola" /> · se escribe como un atributo · la pieza la recibe y la muestra
recompensa: xp 10, oro 10
```

#### Escena
Lía, una de las chicas del Arcade de Luz, quiere un cartel con su nombre. La pieza `Cartel` ya sabe mostrar un nombre: solo hay que mandárselo.

#### Gheco sugiere
Una **prop** se pasa como un atributo de la etiqueta:

```tsx
<Saludo nombre="Ohm" />
```

La pieza `Saludo` recibe `nombre` y lo muestra. Mirá cómo la recibe `Cartel` en el código: `{ nombre }`, desestructurada.

#### Desafío
Pasale al cartel el nombre `Lía`.

#### Pasos
1. Buscá `<Cartel nombre="___" />`.
2. Cambiá el `___` por `Lía`.
3. Tocá **Ejecutar**. El cartel tiene que decir `Bienvenida, Lía`.

#### Estado
```
p
```

#### Código inicial
```tsx
type CartelProps = { nombre: string };

function Cartel({ nombre }: CartelProps) {
  return <p>Bienvenida, {nombre}</p>;
}

export default function App() {
  return <Cartel nombre="___" />;
}
```

#### Salida esperada
```
── Estado ──
p: Bienvenida, Lía
```

#### Solución
```tsx
type CartelProps = { nombre: string };

function Cartel({ nombre }: CartelProps) {
  return <p>Bienvenida, {nombre}</p>;
}

export default function App() {
  return <Cartel nombre="Lía" />;
}
```

#### Al superarla
Un hilo de luz baja del tentáculo de {mentor} hasta el cartel, y el nombre de Lía se enciende. Lía da un saltito.

#### Imagen
- Un hilo de neón violeta baja desde arriba hasta un cartel de vidrio, que se enciende con un nombre (sin letras legibles).
- Lía (chica de 12 años, pelo castaño atado, campera de calle cerrada, zapatillas con luces) salta contenta frente al cartel.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base flotante; Gheco sobre el mostrador.

### Micro-misión R02-N03-P2 · Los puntos entre llaves

```meta
lugar: El mostrador de pedidos
personajes: Vex, Gheco
criatura: goblin
carta: Comillas o llaves | texto: "Hola" · todo lo demás: {120} · "120" es un texto y da TS2322
recompensa: xp 10, oro 10
```

#### Escena
Tomi quiere que su cartel muestre sus puntos del Arcade. Un **goblin** le pasó los puntos entre comillas, y la pieza, que espera un número, no lo acepta.

#### Gheco sugiere
En una prop, **solo los textos** van entre comillas. Un número, un booleano o una variable van **entre llaves**:

```tsx
<Barra nivel={3} encendida={true} />
```

`puntos="95"` es un texto: el compilador frena, porque el `type` dice `number`.

#### Desafío
Pasá los puntos como número.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. Cambiá `puntos="95"` por `puntos={95}`.
3. Tocá **Ejecutar**. Tiene que salir `Tomi: 95 puntos`.

#### Estado
```
p
```

#### Código inicial
```tsx
type CartelProps = { nombre: string; puntos: number };

function Cartel({ nombre, puntos }: CartelProps) {
  return <p>{nombre}: {puntos} puntos</p>;
}

export default function App() {
  return <Cartel nombre="Tomi" puntos="95" />;
}
```

#### Salida esperada
```
── Estado ──
p: Tomi: 95 puntos
```

#### Solución
```tsx
type CartelProps = { nombre: string; puntos: number };

function Cartel({ nombre, puntos }: CartelProps) {
  return <p>{nombre}: {puntos} puntos</p>;
}

export default function App() {
  return <Cartel nombre="Tomi" puntos={95} />;
}
```

#### Al superarla
El cartel de Tomi enciende con sus 95 puntos. El goblin se va con las comillas en la mano.

#### Imagen
- Un cartel de neón con un número grande encendido (sin legible) en el mostrador de los Talleres.
- Tomi (chico de 11 años, flequillo, buzo cerrado con capucha, zapatillas con luces) mira su cartel con los brazos en alto.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base flotante; un goblin de dedos de vidrio escapa con dos comillas de luz.

### Micro-misión R02-N03-P3 · El contrato de la pieza

```meta
lugar: Los Talleres de Piezas
personajes: Vex, Gheco, Flux
criatura: ogre
carta: Tipar las props | type XProps = { … } · function X({ a, b }: XProps) · sin tipo da TS7031
recompensa: xp 15, monedas 3
```

#### Escena
Flux armó una pieza nueva a las apuradas y no le puso contrato. Un **ogro** se le subió a la mesa: nadie sabe qué recibe la pieza.

#### Gheco sugiere
Las props se reciben en un objeto desestructurado, y ese objeto lleva su **tipo**:

```tsx
type BotonProps = { texto: string };

function Boton({ texto }: BotonProps) { … }
```

Sin el tipo, el compilador no sabe qué es cada prop:

```
El elemento de enlace 'nombre' tiene un tipo 'any' implícito. (TS7031)
```

#### Desafío
Escribí el `type` de las props de `Ficha` y usalo.

#### Pasos
1. Tocá **Ejecutar** y leé los errores.
2. Cambiá el `___` del `type` por `{ nombre: string; nivel: number }`.
3. En `function Ficha({ nombre, nivel })`, agregá `: FichaProps` antes del `)`.
4. Tocá **Ejecutar**. Tiene que salir `torso, nivel 2`.

#### Estado
```
p
```

#### Código inicial
```tsx
type FichaProps = ___;

function Ficha({ nombre, nivel }) {
  return <p>{nombre}, nivel {nivel}</p>;
}

export default function App() {
  return <Ficha nombre="torso" nivel={2} />;
}
```

#### Salida esperada
```
── Estado ──
p: torso, nivel 2
```

#### Solución
```tsx
type FichaProps = { nombre: string; nivel: number };

function Ficha({ nombre, nivel }: FichaProps) {
  return <p>{nombre}, nivel {nivel}</p>;
}

export default function App() {
  return <Ficha nombre="torso" nivel={2} />;
}
```

#### Al superarla
La pieza recibe su contrato y el ogro se baja de la mesa, aburrido. —Como en la Aduana —dice Vex.

#### Imagen
- Una pieza de vidrio con una etiqueta de contrato luminosa pegada (sin letras legibles) sobre la mesa del taller; un ogro de vidrio rajado se baja de la mesa.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base flotante.
- Flux (muchacho flaco, mono oscuro con ribetes de neón naranja) se rasca la cabeza; Gheco pega la etiqueta.

### Micro-misión R02-N03-P4 · El color de siempre

```meta
lugar: El taller de los colores
personajes: Vex, Gheco
carta: Valor por defecto | color?: string en el type · { color = 'cian' } al recibir · si no se pasa, vale cian
recompensa: xp 15, monedas 3
```

#### Escena
Casi todos los carteles de Prismalia son cian. Flux está harto de escribir `color="cian"` en cada uno. —¿Y si lo sabe solo?

#### Gheco sugiere
Una prop que puede no pasarse es **opcional** (`?` en el `type`). Al recibirla, se le da un **valor por defecto** con `=`:

```tsx
type BotonProps = { texto: string; tamano?: string };

function Boton({ texto, tamano = 'chico' }: BotonProps) { … }
```

Si no se pasa `tamano`, vale `'chico'`.

#### Desafío
Hacé que `color` sea opcional y que valga `'cian'` si no se pasa.

#### Pasos
1. En el `type`, cambiá `color: string;` por `color?: string;`.
2. En `{ texto, color }`, cambiá `color` por `color = 'cian'`.
3. Tocá **Ejecutar**. Tienen que verse `Hola (cian)` y `Chau (violeta)`.

#### Estado
```
p
```

#### Código inicial
```tsx
type CartelProps = {
  texto: string;
  color: string;
};

function Cartel({ texto, color }: CartelProps) {
  return <p>{texto} ({color})</p>;
}

export default function App() {
  return (
    <main>
      <Cartel texto="Hola" />
      <Cartel texto="Chau" color="violeta" />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Hola (cian)
p: Chau (violeta)
```

#### Solución
```tsx
type CartelProps = {
  texto: string;
  color?: string;
};

function Cartel({ texto, color = 'cian' }: CartelProps) {
  return <p>{texto} ({color})</p>;
}

export default function App() {
  return (
    <main>
      <Cartel texto="Hola" />
      <Cartel texto="Chau" color="violeta" />
    </main>
  );
}
```

#### Al superarla
El primer cartel se enciende cian sin que nadie se lo diga; el segundo, violeta. Flux deja de escribir `cian` para siempre.

#### Imagen
- Dos carteles de neón lado a lado, uno cian y uno violeta (sin letras legibles), en un taller con frascos de luz de colores.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base flotante, entre los dos.
- Gheco con un pincel de luz cian.

### Micro-misión R02-N03-P5 · Un cartel por chico

```meta
lugar: La puerta del Arcade de Luz
personajes: Vex, Gheco, Lía, Tomi
carta: La misma pieza, distintas props | <Cartel nombre="Lía" /> <Cartel nombre="Tomi" /> · el árbol muestra las props de cada una · una pieza, muchos casos
recompensa: xp 15, monedas 4
```

#### Escena
En la puerta del Arcade de Luz hay tres huecos para carteles: Lía, Tomi y Bru. La misma pieza, tres veces, cada una con lo suyo.

#### Gheco sugiere
Se usa la **misma** pieza, con **distintas** props:

```tsx
<Cartel nombre="Lía" puntos={120} />
<Cartel nombre="Tomi" puntos={95} />
```

Después de ejecutar, abrí el **árbol de piezas** del tablero: cada `Cartel` aparece con sus props.

#### Desafío
Agregá los carteles de Tomi (95 puntos) y de Bru (210 puntos) debajo del de Lía.

#### Pasos
1. Buscá el `___` debajo del cartel de Lía.
2. Cambialo por `<Cartel nombre="Tomi" puntos={95} />` y, debajo, `<Cartel nombre="Bru" puntos={210} />`.
3. Tocá **Ejecutar** y mirá el árbol.

#### Estado
```
componentes
```

#### Código inicial
```tsx
type CartelProps = { nombre: string; puntos: number };

function Cartel({ nombre, puntos }: CartelProps) {
  return <p>{nombre}: {puntos}</p>;
}

export default function App() {
  return (
    <main>
      <Cartel nombre="Lía" puntos={120} />
      ___
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
componentes: App
componentes:   Cartel (nombre='Lía', puntos=120)
componentes:   Cartel (nombre='Tomi', puntos=95)
componentes:   Cartel (nombre='Bru', puntos=210)
```

#### Solución
```tsx
type CartelProps = { nombre: string; puntos: number };

function Cartel({ nombre, puntos }: CartelProps) {
  return <p>{nombre}: {puntos}</p>;
}

export default function App() {
  return (
    <main>
      <Cartel nombre="Lía" puntos={120} />
      <Cartel nombre="Tomi" puntos={95} />
      <Cartel nombre="Bru" puntos={210} />
    </main>
  );
}
```

#### Al superarla
Los tres carteles se encienden sobre la puerta del Arcade. Bru, que es el más chico, se queda mirando el suyo con la boca abierta. Lía le da a Vex un **prisma** que ganó en una máquina. —Te lo regalo. Yo tengo un montón.

#### Imagen
- La puerta de un arcade de luces de neón con tres carteles encendidos arriba (sin letras legibles).
- Lía (chica de 12, pelo castaño atado, campera cerrada), Tomi (chico de 11, flequillo, buzo con capucha) y Bru (nene de 8, rulos, campera amarilla cerrada) miran sus carteles.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base flotante recibe un prisma de Lía; Gheco en el marco de la puerta.

### Micro-misión R02-N03-P6 · La prop que faltaba

```meta
lugar: La puerta del Arcade de Luz
personajes: Vex, Gheco, Bru
criatura: skeleton
carta: El contrato se revisa donde se usa | falta una prop obligatoria: TS2741 · el error marca la línea del <Cartel … /> · pasala o hacela opcional
recompensa: xp 20, oro 15
```

#### Escena
Bru quiere un cartel nuevo con su récord en la máquina de baile. Lo armó él solo, pero se olvidó de pasarle algo, y un **esqueleto** de alambre se cuelga del cartel apagado.

#### Gheco sugiere
El `type` de las props es un contrato, y el compilador lo revisa **donde se usa** la pieza. Si falta una prop obligatoria:

```
La propiedad "juego" falta en el tipo "{ nombre: string; record: number; }", pero es obligatoria en el tipo "RecordProps". (TS2741)
```

El mensaje dice **cuál** falta. Mirá el `type` para saber de qué tipo es.

#### Desafío
Pasale al cartel la prop que falta: el juego es `baile`.

#### Pasos
1. Tocá **Ejecutar** y leé el error: dice qué prop falta.
2. En `<Record … />`, agregá `juego="baile"`.
3. Tocá **Ejecutar**. Tiene que salir `Bru: 340 en baile`.

#### Estado
```
p
```

#### Código inicial
```tsx
type RecordProps = {
  nombre: string;
  juego: string;
  record: number;
};

function Record({ nombre, juego, record }: RecordProps) {
  return <p>{nombre}: {record} en {juego}</p>;
}

export default function App() {
  return <Record nombre="Bru" record={340} />;
}
```

#### Salida esperada
```
── Estado ──
p: Bru: 340 en baile
```

#### Solución
```tsx
type RecordProps = {
  nombre: string;
  juego: string;
  record: number;
};

function Record({ nombre, juego, record }: RecordProps) {
  return <p>{nombre}: {record} en {juego}</p>;
}

export default function App() {
  return <Record nombre="Bru" juego="baile" record={340} />;
}
```

#### Al superarla
El récord de Bru enciende en la máquina de baile y el esqueleto se cae, sin nada de donde colgarse. Bru baila de la alegría. Vex lo mira, y por primera vez se da cuenta de que ella **no puede** bailar: no tiene piernas. Ni brazos. Ni torso.

#### Imagen
- Una máquina de baile de un arcade de neón con un cartel encendido arriba (sin letras legibles); un esqueleto de alambre de neón apagado cae al piso.
- Bru (nene de 8, rulos, campera amarilla cerrada, zapatillas con luces) baila sobre la máquina.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base flotante, mirándolo con un poco de tristeza; Gheco al lado.

## R02-N04 · children: piezas que envuelven

```meta
tipo: tema
padre: R02-N03
precio: 10
criatura: goblin
temas: react.props
usa: react.componentes, cal.tipos
```

### Crónica

Después de ver bailar a Bru, Vex no puede pensar en otra cosa. —Flux, ¿se puede fabricar un torso?

Flux deja de correr por primera vez en el día. Va hasta el fondo del taller y vuelve con un **marco** de vidrio vacío, con la forma de un pecho. —Un torso es un marco —dice—. No sabe qué va a llevar adentro: eso lo decide quien lo usa. Puede llevar un núcleo, paneles, cables… Por eso es la pieza más útil que hay.

Vex mira el marco. En el centro tiene un hueco rectangular, con las esquinas redondeadas, que no se parece a nada de lo que hay en el taller.

### Objetivos

- Recibir lo que va **adentro** de una pieza con la prop especial `children`.
- Tipar `children` con `ReactNode`.
- Combinar `children` con otras props (un título, un tipo).
- Pasar un **objeto** entero como prop.

### Antes de empezar

- R02-N03: props y su `type`.

### Explicación

#### `children`: lo que va adentro
Hasta ahora las piezas se cerraban solas: `<Cartel />`. Pero una pieza también puede **abrirse y cerrarse**, como una etiqueta de HTML, y llevar cosas adentro:

```tsx
<Marco>
  <p>Lo de adentro</p>
</Marco>
```

Lo que va entre `<Marco>` y `</Marco>` le llega a la pieza en una prop especial, **`children`**:

```tsx
import type { ReactNode } from 'react';

type MarcoProps = { children: ReactNode };

function Marco({ children }: MarcoProps) {
  return <div className="marco">{children}</div>;
}
```

- `ReactNode` es el tipo de **cualquier cosa que se puede dibujar**: un texto, un número, una etiqueta, otra pieza, una lista de piezas.
- `import type` trae solo el **tipo** desde React (no código).
- La pieza decide **dónde** van los `children`: acá, adentro del `div`.

#### Con otras props
`children` es una prop más. Se combina con las otras:

```tsx
type AlertaProps = { titulo: string; children: ReactNode };

function Alerta({ titulo, children }: AlertaProps) {
  return (
    <section className="alerta">
      <h2>{titulo}</h2>
      {children}
    </section>
  );
}
```

#### Un objeto como prop
Una prop puede ser un **objeto** entero, con su `type`:

```tsx
type Ficha = { nombre: string; nivel: number };

function Tarjeta({ pieza }: { pieza: Ficha }) {
  return <p>{pieza.nombre}: {pieza.nivel}</p>;
}

<Tarjeta pieza={{ nombre: 'torso', nivel: 0 }} />
```

Las **llaves dobles** no son nada raro: las de afuera son las de «va código»; las de adentro, las del objeto.

### Código de ejemplo

```tsx
import type { ReactNode } from 'react';

type MarcoProps = { titulo: string; children: ReactNode };

function Marco({ titulo, children }: MarcoProps) {
  return (
    <section className="marco">
      <h2>{titulo}</h2>
      {children}
    </section>
  );
}

export default function App() {
  return (
    <main>
      <Marco titulo="Torso">
        <p>Núcleo: apagado</p>
        <p>Paneles: 3</p>
      </Marco>
      <Marco titulo="Aviso">
        <p>Taller cerrado por inventario.</p>
      </Marco>
    </main>
  );
}
```

El mismo `Marco` envuelve dos cosas distintas. Tocá **Ejecutar** y mirá el árbol: adentro de cada `Marco`, lo suyo.

### ¿Para qué sirve?

Las piezas que envuelven están en todos lados: una tarjeta con un borde, una ventana con su título y su cruz, una página con su menú. Se escriben una vez, y lo de adentro cambia cada vez que se usan.

### Errores habituales

**Goblin: `children` no está en el tipo.** Si el `type` de las props no dice `children`, y le pasás algo adentro, el compilador avisa que `children` no existe en ese tipo. Agregá `children: ReactNode`.

**Ogro: la pieza no pone sus `children`.** Si recibís `children` pero no lo ponés en el `return`, lo de adentro no aparece, y no hay ningún error. Revisá que esté `{children}`.

**Esqueleto: `ReactNode` sin importar (TS2304).** Agregá `import type { ReactNode } from 'react';`.

### Referencias

- [Pasar JSX como children](https://es.react.dev/learn/passing-props-to-a-component#passing-jsx-as-children) (en castellano).

### Micro-misión R02-N04-P1 · El marco vacío

```meta
lugar: El fondo del taller
personajes: Vex, Gheco, Flux
carta: children | <Marco>…</Marco> · lo de adentro llega en children · la pieza decide dónde ponerlo
recompensa: xp 10, oro 10
```

#### Escena
Flux pone el marco del torso sobre la mesa y mete un papel adentro: *Núcleo*. Pero el marco no lo muestra: está vacío.

#### Gheco sugiere
Lo que va entre `<Marco>` y `</Marco>` le llega a la pieza en la prop **`children`**. La pieza lo tiene que **poner** en algún lado de su `return`:

```tsx
function Caja({ children }: CajaProps) {
  return <div className="caja">{children}</div>;
}
```

#### Desafío
Poné los `children` adentro del `div` del marco.

#### Pasos
1. Buscá el `___` adentro del `<div className="marco">`.
2. Cambialo por `{children}`.
3. Tocá **Ejecutar**. Adentro del marco tiene que aparecer `Núcleo`.

#### Estado
```
.marco
```

#### Código inicial
```tsx
import type { ReactNode } from 'react';

type MarcoProps = { children: ReactNode };

function Marco({ children }: MarcoProps) {
  return <div className="marco">___</div>;
}

export default function App() {
  return (
    <Marco>
      <p>Núcleo</p>
    </Marco>
  );
}
```

#### Salida esperada
```
── Estado ──
.marco: Núcleo
```

#### Solución
```tsx
import type { ReactNode } from 'react';

type MarcoProps = { children: ReactNode };

function Marco({ children }: MarcoProps) {
  return <div className="marco">{children}</div>;
}

export default function App() {
  return (
    <Marco>
      <p>Núcleo</p>
    </Marco>
  );
}
```

#### Al superarla
El papel aparece adentro del marco, iluminado. —El marco no sabía qué iba a llevar —dice Flux—, y ahora lo lleva.

#### Imagen
- Un marco de vidrio con forma de pecho de androide sobre la mesa del taller, con un hueco rectangular de esquinas redondeadas en el centro; adentro se ilumina una tira de luz.
- La cabeza de Vex (androide de vitral celeste y violeta, líneas de neón cian, pelo corto de fibras de luz violeta, ojos cian) sobre su base flotante, mirando el marco.
- Flux (muchacho flaco, mono oscuro con ribetes de neón naranja, visor en la frente) sostiene el marco; Gheco (gecko de luz cian con antiparras) adentro del marco.

### Micro-misión R02-N04-P2 · El tipo de lo de adentro

```meta
lugar: El fondo del taller
personajes: Vex, Gheco
criatura: goblin
carta: ReactNode | children: ReactNode en el type · cualquier cosa que se puede dibujar · import type { ReactNode } from 'react'
recompensa: xp 10, oro 10
```

#### Escena
Un **goblin** armó un marco para su puesto, pero en el contrato no puso que el marco lleva algo adentro. El compilador no lo deja pasar.

#### Gheco sugiere
Si la pieza recibe algo adentro, su `type` tiene que decir `children`. El tipo de `children` es **`ReactNode`**: cualquier cosa que se puede dibujar.

```tsx
import type { ReactNode } from 'react';

type CajaProps = { children: ReactNode };
```

Sin eso, el compilador avisa dos veces: en la pieza (*La propiedad 'children' no existe en el tipo…*) y donde se usa.

#### Desafío
Agregá `children` al tipo de las props del puesto.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. En el `type PuestoProps`, después de `dueno: string;`, agregá `children: ReactNode;`.
3. Tocá **Ejecutar**. Tienen que verse `Puesto de Lumen` y `Prismas a 2 monedas`.

#### Estado
```
h2
p
```

#### Código inicial
```tsx
import type { ReactNode } from 'react';

type PuestoProps = {
  dueno: string;
};

function Puesto({ dueno, children }: PuestoProps) {
  return (
    <section>
      <h2>Puesto de {dueno}</h2>
      {children}
    </section>
  );
}

export default function App() {
  return (
    <Puesto dueno="Lumen">
      <p>Prismas a 2 monedas</p>
    </Puesto>
  );
}
```

#### Salida esperada
```
── Estado ──
h2: Puesto de Lumen
p: Prismas a 2 monedas
```

#### Solución
```tsx
import type { ReactNode } from 'react';

type PuestoProps = {
  dueno: string;
  children: ReactNode;
};

function Puesto({ dueno, children }: PuestoProps) {
  return (
    <section>
      <h2>Puesto de {dueno}</h2>
      {children}
    </section>
  );
}

export default function App() {
  return (
    <Puesto dueno="Lumen">
      <p>Prismas a 2 monedas</p>
    </Puesto>
  );
}
```

#### Al superarla
El puesto se enciende en la pasarela. Detrás del mostrador aparece una señora mayor con anteojos de prisma: **la señora Lumen**, que vende prismas. —Gracias, querida. Ese goblin me tenía loca.

#### Imagen
- Un puesto de vidrio en una pasarela de luz de Prismalia, con prismas de colores en exhibición y un cartel encendido arriba (sin letras legibles).
- La señora Lumen (mujer mayor, pelo blanco recogido, anteojos de prisma, chal violeta cerrado, delantal con bolsillos llenos de prismas) detrás del mostrador.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base flotante; un goblin de dedos de vidrio escapa; Gheco en el mostrador.

### Micro-misión R02-N04-P3 · La alerta con título

```meta
lugar: Los Talleres de Piezas
personajes: Vex, Gheco, Flux
carta: children con otras props | type { titulo: string; children: ReactNode } · el título en el h2, lo de adentro debajo · una pieza, muchos avisos
recompensa: xp 15, monedas 3
```

#### Escena
Flux necesita carteles de aviso para el taller: todos con el mismo borde y un título, pero cada uno con un texto distinto adentro.

#### Gheco sugiere
`children` se combina con las otras props:

```tsx
type AvisoProps = { titulo: string; children: ReactNode };

function Aviso({ titulo, children }: AvisoProps) {
  return (
    <section>
      <h2>{titulo}</h2>
      {children}
    </section>
  );
}
```

#### Desafío
Completá la pieza `Alerta`: el título va en el `h2` y los `children`, debajo.

#### Pasos
1. En el `<h2>`, cambiá el `___` por `{titulo}`.
2. Debajo del `</h2>`, cambiá el otro `___` por `{children}`.
3. Tocá **Ejecutar**. Tienen que verse los dos avisos, cada uno con su título y su texto.

#### Estado
```
h2
p
```

#### Código inicial
```tsx
import type { ReactNode } from 'react';

type AlertaProps = { titulo: string; children: ReactNode };

function Alerta({ titulo, children }: AlertaProps) {
  return (
    <section className="alerta">
      <h2>___</h2>
      ___
    </section>
  );
}

export default function App() {
  return (
    <main>
      <Alerta titulo="Horno caliente">
        <p>No tocar sin guantes.</p>
      </Alerta>
      <Alerta titulo="Se busca">
        <p>Aprendiz con ganas de encastrar.</p>
      </Alerta>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
h2: Horno caliente
h2: Se busca
p: No tocar sin guantes.
p: Aprendiz con ganas de encastrar.
```

#### Solución
```tsx
import type { ReactNode } from 'react';

type AlertaProps = { titulo: string; children: ReactNode };

function Alerta({ titulo, children }: AlertaProps) {
  return (
    <section className="alerta">
      <h2>{titulo}</h2>
      {children}
    </section>
  );
}

export default function App() {
  return (
    <main>
      <Alerta titulo="Horno caliente">
        <p>No tocar sin guantes.</p>
      </Alerta>
      <Alerta titulo="Se busca">
        <p>Aprendiz con ganas de encastrar.</p>
      </Alerta>
    </main>
  );
}
```

#### Al superarla
Los dos avisos se encienden en la pared del taller. Flux mira el segundo y después mira a Vex. —Ese lo escribí por vos.

#### Imagen
- Dos carteles de aviso con el mismo borde de neón naranja en la pared de un galpón de vidrio, cada uno con un título y un texto distintos (sin letras legibles).
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base flotante, mirando los avisos.
- Flux (muchacho flaco, mono oscuro con ribetes de neón naranja, guantes) señala el segundo aviso; Gheco arriba de un cartel.

### Micro-misión R02-N04-P4 · La ficha entera

```meta
lugar: El fondo del taller
personajes: Vex, Gheco
carta: Un objeto como prop | pieza={torso} · type { pieza: Ficha } · adentro, pieza.nombre
recompensa: xp 15, monedas 3
```

#### Escena
Flux guarda la ficha del torso de Vex en un objeto, con su nombre y su nivel. La pieza `Tarjeta` muestra fichas: hay que pasársela entera.

#### Gheco sugiere
Una prop puede ser un **objeto** entero. Se pasa entre llaves, como cualquier valor que no es texto:

```tsx
<Tarjeta pieza={torso} />
```

Y en el `type` de las props se dice qué forma tiene: `{ pieza: Ficha }`. Adentro, se lee con el punto: `pieza.nombre`.

#### Desafío
Pasale la ficha `torso` a la tarjeta.

#### Pasos
1. Buscá `<Tarjeta pieza=___ />`.
2. Cambiá el `___` por `{torso}`.
3. Tocá **Ejecutar**. Tiene que salir `torso: nivel 0`.

#### Estado
```
p
```

#### Código inicial
```tsx
type Ficha = { nombre: string; nivel: number };

function Tarjeta({ pieza }: { pieza: Ficha }) {
  return <p>{pieza.nombre}: nivel {pieza.nivel}</p>;
}

export default function App() {
  const torso: Ficha = { nombre: 'torso', nivel: 0 };
  return <Tarjeta pieza=___ />;
}
```

#### Salida esperada
```
── Estado ──
p: torso: nivel 0
```

#### Solución
```tsx
type Ficha = { nombre: string; nivel: number };

function Tarjeta({ pieza }: { pieza: Ficha }) {
  return <p>{pieza.nombre}: nivel {pieza.nivel}</p>;
}

export default function App() {
  const torso: Ficha = { nombre: 'torso', nivel: 0 };
  return <Tarjeta pieza={torso} />;
}
```

#### Al superarla
La tarjeta muestra la ficha del torso. Nivel cero, todavía. Gheco le da una palmadita al marco. —Ya va a subir.

#### Imagen
- Una tarjeta de luz con una ficha encendida (sin letras legibles), apoyada contra el marco de vidrio del torso de un androide.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base flotante.
- Gheco le da una palmadita al marco.

### Micro-misión R02-N04-P5 · Un marco adentro de otro

```meta
lugar: La mesa grande del taller
personajes: Vex, Gheco, Flux
carta: Marcos anidados | <Torso><Panel>…</Panel></Torso> · cada uno pone sus children · el árbol muestra quién está adentro de quién
recompensa: xp 15, monedas 4
```

#### Escena
El torso lleva paneles, y cada panel lleva algo adentro: uno, el núcleo; otro, los cables. Flux arma la estructura y se la pasa a Vex para que la termine.

#### Gheco sugiere
Una pieza que envuelve puede ir adentro de otra que también envuelve. Cada una pone sus `children` donde corresponde:

```tsx
<Torso>
  <Panel>
    <p>Núcleo</p>
  </Panel>
</Torso>
```

Mirá el árbol del tablero: `Torso` adentro de `App`, y los `Panel` adentro de `Torso`.

#### Desafío
Poné los dos paneles adentro del torso: uno con `<p>Núcleo</p>` y otro con `<p>Cables</p>`.

#### Pasos
1. Buscá el `___` adentro de `<Torso>`.
2. Cambialo por `<Panel><p>Núcleo</p></Panel>` y, debajo, `<Panel><p>Cables</p></Panel>`.
3. Tocá **Ejecutar** y mirá el árbol.

#### Estado
```
.panel #
componentes
```

#### Código inicial
```tsx
import type { ReactNode } from 'react';

type ConHijos = { children: ReactNode };

function Torso({ children }: ConHijos) {
  return <section className="torso">{children}</section>;
}

function Panel({ children }: ConHijos) {
  return <div className="panel">{children}</div>;
}

export default function App() {
  return (
    <Torso>
      ___
    </Torso>
  );
}
```

#### Salida esperada
```
── Estado ──
.panel #: 2
componentes: App
componentes:   Torso
componentes:     Panel
componentes:     Panel
```

#### Solución
```tsx
import type { ReactNode } from 'react';

type ConHijos = { children: ReactNode };

function Torso({ children }: ConHijos) {
  return <section className="torso">{children}</section>;
}

function Panel({ children }: ConHijos) {
  return <div className="panel">{children}</div>;
}

export default function App() {
  return (
    <Torso>
      <Panel><p>Núcleo</p></Panel>
      <Panel><p>Cables</p></Panel>
    </Torso>
  );
}
```

#### Al superarla
Los paneles se encastran en el marco y el torso queda armado, aunque apagado. Flux le deja un **prisma** encima. —Falta lo más difícil: que **reaccione**.

#### Imagen
- El marco de vidrio del torso de un androide con dos paneles encastrados adentro, todavía apagados, sobre la mesa grande del taller; el hueco rectangular del centro sigue vacío.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base flotante, al lado del torso, con un prisma chiquito.
- Flux (muchacho flaco, mono oscuro con ribetes de neón naranja, visor en la frente) se seca la frente; Gheco sobre un panel.

### Micro-misión R02-N04-P6 · Los avisos de la señora Lumen

```meta
lugar: El puesto de la señora Lumen
personajes: Vex, Gheco, la señora Lumen
carta: Todo junto | prop opcional con valor por defecto · children con varias etiquetas · la misma pieza, distintos avisos
recompensa: xp 20, oro 15
```

#### Escena
La señora Lumen quiere dos carteles para su puesto: uno de información, con los precios, y otro de peligro, porque los prismas rotos cortan. —Del mismo estilo, querida, pero que se note cuál es cuál.

#### Gheco sugiere
Juntá todo:
- `tipo` es opcional (`tipo?: 'info' | 'peligro'`) y vale `'info'` si no se pasa;
- el `tipo` va como clase (`className={tipo}`), para que cada uno tenga su color;
- adentro, `children`: puede ser un párrafo o una lista entera.

#### Desafío
Completá la pieza `Aviso`: el valor por defecto del tipo y la clase.

#### Pasos
1. En `{ tipo, children }`, cambiá `tipo` por `tipo = 'info'`.
2. En el `<section>`, cambiá `className=___` por `className={tipo}`.
3. Tocá **Ejecutar**. El primer aviso tiene que tener la clase `info`, y el segundo, `peligro`.

#### Estado
```
section @class
li #
```

#### Código inicial
```tsx
import type { ReactNode } from 'react';

type AvisoProps = {
  tipo?: 'info' | 'peligro';
  children: ReactNode;
};

function Aviso({ tipo, children }: AvisoProps) {
  return <section className=___>{children}</section>;
}

export default function App() {
  return (
    <main>
      <Aviso>
        <ul>
          <li>Prisma chico: 2 monedas</li>
          <li>Prisma grande: 5 monedas</li>
        </ul>
      </Aviso>
      <Aviso tipo="peligro">
        <p>Los prismas rotos cortan.</p>
      </Aviso>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
section @class: info
section @class: peligro
li #: 2
```

#### Solución
```tsx
import type { ReactNode } from 'react';

type AvisoProps = {
  tipo?: 'info' | 'peligro';
  children: ReactNode;
};

function Aviso({ tipo = 'info', children }: AvisoProps) {
  return <section className={tipo}>{children}</section>;
}

export default function App() {
  return (
    <main>
      <Aviso>
        <ul>
          <li>Prisma chico: 2 monedas</li>
          <li>Prisma grande: 5 monedas</li>
        </ul>
      </Aviso>
      <Aviso tipo="peligro">
        <p>Los prismas rotos cortan.</p>
      </Aviso>
    </main>
  );
}
```

#### Al superarla
Los dos carteles se encienden sobre el puesto: uno celeste, tranquilo, y otro naranja, que titila. La señora Lumen le guiña un ojo por detrás de sus anteojos de prisma. —Cuando tengas brazos, vení a ayudarme. Te pago en prismas.

#### Imagen
- El puesto de vidrio de la señora Lumen en una pasarela de luz, con dos carteles encendidos arriba: uno celeste y uno naranja que titila (sin letras legibles).
- La señora Lumen (mujer mayor, pelo blanco recogido, anteojos de prisma, chal violeta cerrado, delantal con prismas) guiña un ojo.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base flotante; Gheco sobre los prismas.

## R02-N05 · useState: la memoria de la pieza

```meta
tipo: tema
padre: R02-N04
precio: 10
criatura: ogre
temas: react.estado
usa: react.componentes, react.props, cal.tipos
```

### Crónica

En una vitrina polvorienta del taller hay un **lince de cristal**, del tamaño de un gato grande, con vetas celestes que no brillan. —Lo hizo el Vidriero, como a vos —dice Flux—. Nunca se encendió. Dicen que necesita **energía propia**: algo que guarde y que se acuerde.

Vex lo mira largo rato. Por primera vez entiende qué le falta a todo lo que armaron hasta ahora: los carteles muestran lo que les mandan, pero no **recuerdan** nada. Si alguien toca un botón, al ratito se olvidan.

{mentor} baja un tentáculo. —Eso que una pieza guarda y recuerda se llama **estado**. Cuando el estado cambia, la pieza se vuelve a encender sola. Probá con él.

### Objetivos

- Darle memoria a una pieza con `useState`.
- Entender qué pasa cuando cambia el estado: React **vuelve a dibujar** la pieza.
- Ver en el tablero cuántas veces se dibujó cada pieza.
- Saber por qué una variable común no sirve (el **ogro**).
- Guardar números, booleanos y objetos, y cambiar un objeto con una **copia**.

### Antes de empezar

- R02-N03: props.
- R01-N03: el spread (`{ ...ficha, nivel: 2 }`), para el estado con objetos.
- Vas a usar `onClick` para tocar un botón: se explica en cada micro-misión, y a fondo en el próximo nodo.

### Explicación

#### Por qué una variable común no alcanza
```tsx
export default function App() {
  let energia = 0;
  return <button onClick={() => { energia = energia + 1; }}>{energia}</button>;
}
```
Tocás el botón y **no pasa nada**. La variable cambia, pero React no se entera, así que no vuelve a dibujar. Y si dibujara, `let energia = 0` la volvería a poner en cero: cada vez que React llama a la función, todo lo de adentro arranca de nuevo.

#### `useState`: memoria que React vigila
```tsx
import { useState } from 'react';

export default function App() {
  const [energia, setEnergia] = useState(0);
  return <button onClick={() => setEnergia(energia + 1)}>{energia}</button>;
}
```
- `useState(0)` crea un **estado** que empieza en `0`.
- Devuelve **dos cosas**, que se desestructuran: el **valor** (`energia`) y la **función para cambiarlo** (`setEnergia`). Por costumbre, la función se llama `set` + el nombre.
- Cuando llamás a `setEnergia(…)`, React **guarda** el valor nuevo y **vuelve a dibujar** la pieza. En el nuevo dibujo, `energia` ya tiene el valor nuevo.
- `onClick={() => …}` dice qué hacer cuando tocan el botón.

El tablero cuenta **cuántas veces se dibujó** cada pieza: una al principio y una más por cada cambio.

#### El tipo del estado
TypeScript deduce el tipo del valor inicial: `useState(0)` es un `number`, `useState(false)` un `boolean`. Si el valor inicial no alcanza para saberlo, se dice entre `< >`:

```tsx
const [color, setColor] = useState<'cian' | 'violeta'>('cian');
```

#### Cada pieza, su propia memoria
Si usás `<Lince />` dos veces, cada uno tiene **su propio** estado. Tocar uno no cambia el otro.

#### Objetos en el estado: siempre una copia
```tsx
const [vatio, setVatio] = useState({ nombre: 'Vatio', energia: 0 });

setVatio({ ...vatio, energia: vatio.energia + 10 });   // ✓ una copia nueva
```
**Nunca** se cambia el estado directamente (`vatio.energia = 10`): React compara el objeto viejo con el nuevo, y si es **el mismo**, no se entera de que cambió. Es lo que vio Vex en la Aduana: una ficha nueva hace que la pieza se vuelva a encender.

### Código de ejemplo

```tsx
import { useState } from 'react';

function Lince({ nombre }: { nombre: string }) {
  const [energia, setEnergia] = useState(0);
  return (
    <p>
      {nombre}: {energia}{' '}
      <button onClick={() => setEnergia(energia + 10)}>Cargar</button>
    </p>
  );
}

export default function App() {
  return (
    <main>
      <Lince nombre="Vatio" />
      <Lince nombre="Chispa" />
    </main>
  );
}
```

Tocá **Ejecutar** y después tocá los botones en la página: cada lince carga su propia energía. En el tablero, mirá cuántas veces se dibujó cada uno. (`{' '}` es un espacio: en JSX, los espacios entre líneas se borran.)

### ¿Para qué sirve?

Todo lo que cambia en una pantalla es estado: lo que escribís en un campo, si un menú está abierto, cuántos productos hay en el carrito, en qué página estás. Con `useState`, vos cambiás el dato y React se encarga del resto.

### Errores habituales

**Ogro: cambiar una variable común.** `let x = 0; x = x + 1;` no vuelve a dibujar. Usá `useState`.

**Ogro: cambiar el estado directamente.** `vatio.energia = 10` o `lista.push(x)`: React no se entera. Hacé una copia con `...` y pasala a `set…`.

**Troll: llamar a `set…` mientras se dibuja.** `setEnergia(1)` suelto en el cuerpo de la pieza hace que se dibuje, cambie, se vuelva a dibujar, cambie… React corta con `Too many re-renders`. El `set…` va adentro de un `onClick` (o de un efecto, en R03).

**Esqueleto: `useState` sin importar.** Falta `import { useState } from 'react';`.

### Referencias

- [El estado: la memoria de un componente](https://es.react.dev/learn/state-a-components-memory) (en castellano).
- [Actualizar objetos en el estado](https://es.react.dev/learn/updating-objects-in-state) (en castellano).

### Micro-misión R02-N05-P1 · La primera carga

```meta
lugar: La vitrina del taller
personajes: Vex, Gheco, Vatio
carta: useState | const [valor, setValor] = useState(0) · setValor(nuevo) cambia y vuelve a dibujar · import { useState } from 'react'
recompensa: xp 10, oro 10
```

#### Escena
Vex abre la vitrina. El lince de cristal está frío. Al lado, un botón de vidrio dice *Cargar*. Flux le explica: cada vez que se toca, el lince tendría que **guardar** un poco de energía.

#### Gheco sugiere
`useState` le da **memoria** a una pieza:

```tsx
const [puntos, setPuntos] = useState(0);
```

- `puntos` es el valor (empieza en `0`);
- `setPuntos(…)` lo cambia, y React **vuelve a dibujar** la pieza con el valor nuevo.

En el botón, `onClick={() => setPuntos(puntos + 1)}` dice: cuando lo toquen, sumá uno.

#### Desafío
Creá el estado `energia`, que empiece en `0`.

#### Pasos
1. Buscá `const [energia, setEnergia] = ___;`.
2. Cambiá el `___` por `useState(0)`.
3. Tocá **Ejecutar**. La prueba toca **Cargar** tres veces: tiene que quedar en `30`.

#### Eventos
```
click button
click button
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
  const [energia, setEnergia] = ___;
  return (
    <main>
      <p>Vatio: {energia}</p>
      <button onClick={() => setEnergia(energia + 10)}>Cargar</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Vatio: 30
```

#### Solución
```tsx
import { useState } from 'react';

export default function App() {
  const [energia, setEnergia] = useState(0);
  return (
    <main>
      <p>Vatio: {energia}</p>
      <button onClick={() => setEnergia(energia + 10)}>Cargar</button>
    </main>
  );
}
```

#### Al superarla
Con cada carga, una veta del lince se enciende. A la tercera, mueve una oreja. Vex contiene la respiración (bueno, lo que sería contener la respiración para una cabeza de vidrio).

#### Imagen
- Una vitrina de vidrio abierta con un lince de cristal del tamaño de un gato grande, con vetas de neón celeste que empiezan a encenderse y mechones de luz en las orejas; un botón de vidrio al lado.
- La cabeza de Vex (vitral celeste y violeta, líneas de neón cian, ojos cian) sobre su base flotante, muy cerca de la vitrina.
- Gheco (gecko de luz cian con antiparras) apretando el botón con las dos patas.

### Micro-misión R02-N05-P2 · El ogro de la variable

```meta
lugar: La vitrina del taller
personajes: Vex, Gheco
criatura: ogre
carta: Una variable no alcanza | let x = 0; x = x + 1 no vuelve a dibujar · React no se entera · usá useState
recompensa: xp 10, oro 10
```

#### Escena
Un **ogro** de vidrio rajado cambió el botón de carga por uno viejo, hecho con una variable común. Vex lo toca una y otra vez: el número no se mueve.

#### Gheco sugiere
Una variable común **no le avisa** a React. Cambia, pero React no vuelve a dibujar, y en la pantalla sigue el número viejo:

```tsx
let energia = 0;
onClick={() => { energia = energia + 10; }}   // ✗ no pasa nada
```

Con `useState`, el `set…` guarda el valor nuevo **y** vuelve a dibujar:

```tsx
const [energia, setEnergia] = useState(0);
onClick={() => setEnergia(energia + 10)}      // ✓
```

#### Desafío
Cambiá la variable común por un estado.

#### Pasos
1. Tocá **Ejecutar**: después de los tres clicks sigue en `0`.
2. Cambiá `let energia = 0;` por `const [energia, setEnergia] = useState(0);`.
3. En el `onClick`, cambiá `{ energia = energia + 10; }` por `setEnergia(energia + 10)`.
4. Tocá **Ejecutar**. Tiene que quedar en `30`.

#### Eventos
```
click button
click button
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
  let energia = 0;
  return (
    <main>
      <p>Vatio: {energia}</p>
      <button onClick={() => { energia = energia + 10; }}>Cargar</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Vatio: 30
```

#### Solución
```tsx
import { useState } from 'react';

export default function App() {
  const [energia, setEnergia] = useState(0);
  return (
    <main>
      <p>Vatio: {energia}</p>
      <button onClick={() => setEnergia(energia + 10)}>Cargar</button>
    </main>
  );
}
```

#### Al superarla
El número sube de nuevo, y el ogro, enojado, se va pisando fuerte. Las vetas del lince vuelven a brillar.

#### Imagen
- Un botón viejo y rajado tirado en el piso y uno nuevo de vidrio brillante en su lugar, al lado de la vitrina del lince.
- Un ogro de vidrio rajado se va pisando fuerte; el lince de cristal con algunas vetas celestes encendidas.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base flotante; Gheco señala el botón nuevo.

### Micro-misión R02-N05-P3 · Cuántas veces se encendió

```meta
lugar: La vitrina del taller
personajes: Vex, Gheco, Flux
carta: Volver a dibujar | cada set… vuelve a llamar a la pieza · el tablero cuenta los dibujos · 1 al principio + 1 por cambio
recompensa: xp 15, monedas 3
```

#### Escena
—¿Y cómo sé que de verdad se vuelve a encender? —pregunta Vex. Flux le señala el tablero: debajo de cada pieza hay un contador de **dibujos**.

#### Gheco sugiere
Cada vez que llamás a `set…`, React **vuelve a llamar** a la función de la pieza y la dibuja de nuevo. El tablero lo cuenta: 1 dibujo al principio, y 1 más por cada cambio.

Esta micro-misión mira dos cosas: el número de la página y **cuántas veces se dibujó** la pieza `Vatio`.

#### Desafío
Completá el `onClick` del botón para que cada toque sume `10` de energía.

#### Pasos
1. Buscá el `___` en el `onClick`.
2. Cambialo por `() => setEnergia(energia + 10)`.
3. Tocá **Ejecutar**. Después de cuatro clicks: `40` de energía y `5` dibujos.

#### Eventos
```
click button
click button
click button
click button
```

#### Estado
```
p
dibujos Vatio
```

#### Código inicial
```tsx
import { useState } from 'react';

function Vatio() {
  const [energia, setEnergia] = useState(0);
  return (
    <section>
      <p>Energía: {energia}</p>
      <button onClick={___}>Cargar</button>
    </section>
  );
}

export default function App() {
  return <Vatio />;
}
```

#### Salida esperada
```
── Estado ──
p: Energía: 40
dibujos Vatio: 5
```

#### Solución
```tsx
import { useState } from 'react';

function Vatio() {
  const [energia, setEnergia] = useState(0);
  return (
    <section>
      <p>Energía: {energia}</p>
      <button onClick={() => setEnergia(energia + 10)}>Cargar</button>
    </section>
  );
}

export default function App() {
  return <Vatio />;
}
```

#### Al superarla
Cinco veces se encendió el lince: una al despertar y cuatro con cada carga. Flux anota el número en su visor. —Ninguna de más. Así me gusta.

#### Imagen
- El lince de cristal con más vetas celestes encendidas, y sobre la vitrina un contador de luz con cinco marcas.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base flotante, contando.
- Flux (muchacho flaco, mono oscuro con ribetes de neón naranja, visor bajado) anota en el visor; Gheco sobre la vitrina.

### Micro-misión R02-N05-P4 · Encendido o apagado

```meta
lugar: La vitrina del taller
personajes: Vex, Gheco, Vatio
carta: Estado booleano | useState(false) · setX(!x) da vuelta el valor · cond ? 'sí' : 'no' elige qué mostrar
recompensa: xp 15, monedas 3
```

#### Escena
El lince ya tiene energía, pero sigue con los ojos cerrados. Hay un interruptor en su collar: prender o apagar.

#### Gheco sugiere
El estado también puede ser un **booleano**: `useState(false)`. Para darlo vuelta, se usa `!` («no»):

```tsx
setPrendido(!prendido);   // si era false, pasa a true; si era true, a false
```

Para **mostrar** algo distinto según el valor, el **ternario**: `prendido ? 'Despierto' : 'Dormido'` (si es `true`, lo primero; si no, lo segundo). Lo vas a ver a fondo en R02-N07.

#### Desafío
Completá el `onClick` para que el interruptor dé vuelta el estado.

#### Pasos
1. Buscá el `___` en el `onClick`.
2. Cambialo por `() => setDespierto(!despierto)`.
3. Tocá **Ejecutar**. La prueba toca el interruptor una vez: tiene que decir `Vatio está despierto`.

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
  const [despierto, setDespierto] = useState(false);
  return (
    <main>
      <p>Vatio está {despierto ? 'despierto' : 'dormido'}</p>
      <button onClick={___}>Interruptor</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Vatio está despierto
```

#### Solución
```tsx
import { useState } from 'react';

export default function App() {
  const [despierto, setDespierto] = useState(false);
  return (
    <main>
      <p>Vatio está {despierto ? 'despierto' : 'dormido'}</p>
      <button onClick={() => setDespierto(!despierto)}>Interruptor</button>
    </main>
  );
}
```

#### Al superarla
El lince abre los ojos, celestes como los de Vex. Se estira, salta de la vitrina, olfatea la base flotante y se sienta al lado. Vex le pone nombre sin pensarlo: **Vatio**.

#### Imagen
- Un lince de cristal con vetas de neón celeste encendidas y ojos celestes abiertos, estirándose al salir de una vitrina de vidrio.
- La cabeza de Vex (vitral celeste y violeta, líneas de neón cian, pelo de fibras de luz violeta, ojos cian) sobre su base flotante, sonriendo.
- Gheco se esconde detrás de la base, un poco asustado del lince.

### Micro-misión R02-N05-P5 · Cada lince, su energía

```meta
lugar: El taller de Flux
personajes: Vex, Gheco, Vatio, Flux
carta: Estado propio | cada copia de una pieza tiene su propio estado · tocar una no cambia la otra · <Lince /> <Lince />
recompensa: xp 15, monedas 4
```

#### Escena
Flux encuentra en otra vitrina un segundo lince, más chico: **Chispa**. —¿Si cargo a uno, se carga el otro?

#### Gheco sugiere
Cada vez que usás una pieza, React le da **su propio** estado. Dos `<Lince />` son dos memorias distintas:

```tsx
<Lince nombre="Vatio" />
<Lince nombre="Chispa" />
```

La prueba toca dos veces el **primer** botón Cargar: solo Vatio tiene que cargarse.

#### Desafío
Usá la pieza `Lince` dos veces: una con `nombre="Vatio"` y otra con `nombre="Chispa"`.

#### Pasos
1. Buscá el `___` adentro del `<main>`.
2. Cambialo por `<Lince nombre="Vatio" />` y, debajo, `<Lince nombre="Chispa" />`.
3. Tocá **Ejecutar**. Vatio tiene que quedar en `20` y Chispa en `0`.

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
import { useState } from 'react';

function Lince({ nombre }: { nombre: string }) {
  const [energia, setEnergia] = useState(0);
  return (
    <p>
      {nombre}: {energia}{' '}
      <button onClick={() => setEnergia(energia + 10)}>Cargar</button>
    </p>
  );
}

export default function App() {
  return (
    <main>
      ___
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Vatio: 20 Cargar
p: Chispa: 0 Cargar
```

#### Solución
```tsx
import { useState } from 'react';

function Lince({ nombre }: { nombre: string }) {
  const [energia, setEnergia] = useState(0);
  return (
    <p>
      {nombre}: {energia}{' '}
      <button onClick={() => setEnergia(energia + 10)}>Cargar</button>
    </p>
  );
}

export default function App() {
  return (
    <main>
      <Lince nombre="Vatio" />
      <Lince nombre="Chispa" />
    </main>
  );
}
```

#### Al superarla
Vatio brilla entero; Chispa sigue dormida en su vitrina. —Cada uno con lo suyo —dice Flux, y se lleva a Chispa para cargarla él. Le deja a Vex un **prisma** de propina.

#### Imagen
- Dos linces de cristal: uno grande, encendido entero con vetas celestes (Vatio), y uno más chico, apagado en una vitrina (Chispa).
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base flotante, con un prisma chiquito.
- Flux (muchacho flaco, mono oscuro con ribetes de neón naranja) abre la vitrina de Chispa; Gheco sobre la cabeza de Vatio.

### Micro-misión R02-N05-P6 · La ficha de Vatio

```meta
lugar: El taller de Flux
personajes: Vex, Gheco, Vatio
criatura: ogre
carta: Objeto en el estado | setX({ ...x, campo: nuevo }) · nunca x.campo = nuevo · una copia nueva hace que se vuelva a dibujar
recompensa: xp 20, oro 15
```

#### Escena
Vex le arma a Vatio una ficha con su nombre y su energía, guardada en **un solo estado**. Pero un **ogro** le cambió el botón: ahora modifica la ficha vieja directamente, y la pantalla no se entera.

#### Gheco sugiere
Si el estado es un **objeto**, no se cambia por dentro. Se arma una **copia** con el cambio y se la pasa a `set…`:

```tsx
setFicha({ ...ficha, energia: ficha.energia + 10 });
```

Si cambiás el objeto viejo (`ficha.energia = …`) y le pasás **el mismo** objeto a `set…`, React compara, ve que es el mismo y no vuelve a dibujar.

#### Desafío
Cambiá el `onClick` para que haga una copia con la energía nueva.

#### Pasos
1. Tocá **Ejecutar**: después de tres clicks sigue en `0`.
2. Cambiá todo lo de adentro del `onClick` por `() => setVatio({ ...vatio, energia: vatio.energia + 10 })`.
3. Tocá **Ejecutar**. Tiene que quedar `Vatio: 30`.

#### Eventos
```
click button
click button
click button
```

#### Estado
```
p
```

#### Código inicial
```tsx
import { useState } from 'react';

type Ficha = { nombre: string; energia: number };

export default function App() {
  const [vatio, setVatio] = useState<Ficha>({ nombre: 'Vatio', energia: 0 });
  return (
    <main>
      <p>{vatio.nombre}: {vatio.energia}</p>
      <button onClick={() => { vatio.energia = vatio.energia + 10; setVatio(vatio); }}>Cargar</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Vatio: 30
```

#### Solución
```tsx
import { useState } from 'react';

type Ficha = { nombre: string; energia: number };

export default function App() {
  const [vatio, setVatio] = useState<Ficha>({ nombre: 'Vatio', energia: 0 });
  return (
    <main>
      <p>{vatio.nombre}: {vatio.energia}</p>
      <button onClick={() => setVatio({ ...vatio, energia: vatio.energia + 10 })}>Cargar</button>
    </main>
  );
}
```

#### Al superarla
La ficha de Vatio se enciende con su energía al día. El ogro gruñe: alguien acaba de entender su truco. Vatio ronronea con un zumbido eléctrico y se acomoda debajo de la base de Vex, como si la quisiera llevar.

#### Imagen
- El lince de cristal Vatio, encendido, acomodándose debajo de una base flotante de vidrio como para cargarla; una ficha de luz encendida al lado (sin letras legibles).
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre la base, mirando a Vatio con cariño.
- Un ogro de vidrio rajado gruñe al fondo; Gheco sobre la ficha.

## R02-N06 · Eventos: los avisos suben

```meta
tipo: tema
padre: R02-N05
precio: 10
criatura: troll
temas: react.eventos, react.estado
usa: react.componentes, react.props, cal.tipos
```

### Crónica

Con Vatio debajo de la base, Vex por fin se puede mover por el barrio. Sube a lomo del lince por las pasarelas, y en cada esquina hay carteles con botones, palancas y campos para escribir. Algunos responden; otros se vuelven locos y titilan sin parar.

—Los que titilan tienen un **troll** adentro —dice Gheco—. Alguien les dijo que hagan algo **ya**, en vez de esperar a que los toquen.

{mentor} los mira desde arriba. —La luz baja por mis hilos, pero los avisos **suben**. Cuando alguien toca una pieza, la pieza avisa. Y si el cambio es de otra pieza más arriba, le avisa a ella.

### Objetivos

- Responder a un click con `onClick` y una función.
- Diferenciar **pasar** una función (`onClick={cargar}`) de **llamarla** (`onClick={cargar()}`, el troll).
- Leer lo que se escribe en un campo con `onChange` y `e.target.value`.
- Pasarle datos a la función: `onClick={() => elegir('cian')}`.
- Cambiar el estado **a partir del anterior** con una función: `setN((n) => n + 1)`.
- Hacer que una pieza hija le **avise** a la madre, con una función en las props.

### Antes de empezar

- R02-N05: `useState`.
- Los eventos del navegador (click, input, teclado) están en la Feria, R02-N03 (*Eventos*) y R02-N04 (*Teclado y formularios*). En React no se usa `addEventListener`: se escribe `onClick`, `onChange`… en la etiqueta.

### Explicación

#### `onClick` con una función
```tsx
function cargar() {
  setEnergia(energia + 10);
}

<button onClick={cargar}>Cargar</button>
```
A `onClick` se le **pasa la función**, sin paréntesis. React la llama cuando tocan el botón. Por costumbre, las funciones que responden a eventos se llaman `manejar…` o con el verbo de lo que hacen.

**El troll:** `onClick={cargar()}`, **con** paréntesis, llama a `cargar` **mientras se dibuja**. `cargar` cambia el estado, eso vuelve a dibujar, que vuelve a llamar a `cargar`… Sin fin. TypeScript lo frena antes: `cargar()` no devuelve nada (`void`), y `onClick` espera una función. En JavaScript sin tipos, el troll llega a la pantalla y React corta con `Too many re-renders`.

#### Pasar datos
Si la función necesita un dato, se envuelve en una flecha:
```tsx
<button onClick={() => elegir('violeta')}>Violeta</button>
```
La flecha **no** se ejecuta al dibujar: se ejecuta al tocar, y recién ahí llama a `elegir('violeta')`.

#### `onChange`: lo que se escribe
```tsx
const [nombre, setNombre] = useState('');

<input value={nombre} onChange={(e) => setNombre(e.target.value)} />
```
Cada vez que se escribe una letra, React llama a `onChange` con el **evento** `e`. `e.target` es el campo y `e.target.value`, lo que tiene escrito. TypeScript sabe el tipo de `e` solo, porque la flecha está escrita en el `onChange`. Si la función va aparte, el evento se tipa: `(e: ChangeEvent<HTMLInputElement>)`.

#### Cambiar a partir del anterior
```tsx
setN(n + 1);
setN(n + 1);   // ✗ las dos usan el mismo n: suma 1, no 2
```
Mientras se ejecuta una función, `n` es el valor **de este dibujo**: no cambia hasta el próximo. Si un cambio depende del anterior, pasale a `set…` una **función**, que recibe el valor más nuevo:
```tsx
setN((anterior) => anterior + 1);
setN((anterior) => anterior + 1);   // ✓ suma 2
```

#### Los avisos suben
Si el estado está en la pieza madre, la hija no lo puede cambiar: las props no se tocan. Lo que hace la madre es **pasarle una función** por props, y la hija la llama:
```tsx
function Boton({ onCargar }: { onCargar: () => void }) {
  return <button onClick={onCargar}>Cargar</button>;
}

// en la madre:
<Boton onCargar={() => setEnergia(energia + 10)} />
```
`() => void` es el tipo de una función que no recibe nada y no devuelve nada. Las props de este tipo se nombran, por costumbre, `on…`.

### Código de ejemplo

```tsx
import { useState } from 'react';

type Color = 'cian' | 'violeta' | 'dorado';

function Paleta({ onElegir }: { onElegir: (c: Color) => void }) {
  return (
    <p>
      <button onClick={() => onElegir('cian')}>Cian</button>
      <button onClick={() => onElegir('violeta')}>Violeta</button>
      <button onClick={() => onElegir('dorado')}>Dorado</button>
    </p>
  );
}

export default function App() {
  const [color, setColor] = useState<Color>('cian');
  const [cambios, setCambios] = useState(0);

  function elegir(c: Color) {
    setColor(c);
    setCambios((n) => n + 1);
  }

  return (
    <main>
      <h1>Vatio brilla en {color}</h1>
      <p>Cambió {cambios} veces</p>
      <Paleta onElegir={elegir} />
    </main>
  );
}
```

La `Paleta` no sabe nada del color: solo **avisa** qué tocaron. Quien guarda el estado es `App`. Tocá **Ejecutar** y probá los botones.

### ¿Para qué sirve?

Toda app reacciona a lo que hace la persona: tocar, escribir, elegir. Y casi siempre el dato está en una pieza y el botón en otra: la madre guarda y las hijas avisan. Es la forma en que se arman todas las pantallas de React.

### Errores habituales

**Troll: llamar a la función en vez de pasarla.** `onClick={cargar()}`: TypeScript avisa que `void` no es una función (en JavaScript sería `Too many re-renders`). Sin paréntesis (`onClick={cargar}`) o con flecha (`onClick={() => cargar()}`).

**Ogro: varios `set…` seguidos con el valor viejo.** Si un cambio depende del anterior, usá la forma con función: `setN((n) => n + 1)`.

**Ogro: el campo que no deja escribir.** Un `<input value={nombre} />` sin `onChange` queda fijo: React siempre pone `nombre`, que nunca cambia. Agregá el `onChange` (y React te avisa en las notas).

**Goblin: el tipo del evento.** Si la función del `onChange` va aparte, su parámetro necesita tipo: `(e: ChangeEvent<HTMLInputElement>)`, con `import type { ChangeEvent } from 'react'`.

### Referencias

- [Responder a eventos](https://es.react.dev/learn/responding-to-events) (en castellano).
- [Encolar una serie de actualizaciones del estado](https://es.react.dev/learn/queueing-a-series-of-state-updates) (en castellano): por qué `setN(n + 1)` dos veces suma uno.

### Micro-misión R02-N06-P1 · La palanca de la pasarela

```meta
lugar: Las pasarelas de los Talleres
personajes: Vex, Gheco, Vatio
carta: onClick con una función | function cargar() { … } · onClick={cargar}, sin paréntesis · React la llama al tocar
recompensa: xp 10, oro 10
```

#### Escena
En la primera esquina, una palanca enciende los faroles de la pasarela. La función que los enciende ya está escrita; falta conectarla al botón.

#### Gheco sugiere
A `onClick` se le **pasa** la función, por su nombre, **sin paréntesis**:

```tsx
function saludar() { … }

<button onClick={saludar}>Hola</button>
```

React la guarda y la llama cuando tocan el botón.

#### Desafío
Conectá la función `encender` al botón.

#### Pasos
1. Buscá `onClick={___}`.
2. Cambiá el `___` por `encender`, sin paréntesis.
3. Tocá **Ejecutar**. La prueba toca dos veces: tienen que quedar `2` faroles.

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
import { useState } from 'react';

export default function App() {
  const [faroles, setFaroles] = useState(0);

  function encender() {
    setFaroles(faroles + 1);
  }

  return (
    <main>
      <p>Faroles encendidos: {faroles}</p>
      <button onClick={___}>Palanca</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Faroles encendidos: 2
```

#### Solución
```tsx
import { useState } from 'react';

export default function App() {
  const [faroles, setFaroles] = useState(0);

  function encender() {
    setFaroles(faroles + 1);
  }

  return (
    <main>
      <p>Faroles encendidos: {faroles}</p>
      <button onClick={encender}>Palanca</button>
    </main>
  );
}
```

#### Al superarla
Dos faroles se encienden en la pasarela. Vatio corre hasta el tercero, por las dudas, y lo mira con desconfianza.

#### Imagen
- Una pasarela de luz entre torres de vitral, de noche, con faroles de neón; dos encendidos y el resto apagados; una palanca de vidrio en la esquina.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base flotante, que lleva Vatio (lince de cristal con vetas de neón celeste) sobre el lomo.
- Gheco colgado de la palanca.

### Micro-misión R02-N06-P2 · El troll del cartel loco

```meta
lugar: Las pasarelas de los Talleres
personajes: Vex, Gheco
criatura: troll
carta: Pasar, no llamar | onClick={encender()} llama mientras se dibuja · TypeScript lo frena: 'void' no es una función · onClick={encender}
recompensa: xp 10, oro 10
```

#### Escena
En la esquina siguiente, un cartel titila sin parar: se prende, se apaga, se prende. Adentro hay un **troll** que se ríe. Alguien escribió la palanca con paréntesis.

#### Gheco sugiere
`onClick={encender()}`, **con paréntesis**, no pasa la función: la **llama**, en el momento en que se dibuja. `encender` cambia el estado, eso vuelve a dibujar, que la vuelve a llamar… sin fin.

TypeScript lo ve antes de que pase. `encender()` no devuelve nada (`void`), y `onClick` espera una **función**:

```
El tipo 'void' no se puede asignar al tipo 'MouseEventHandler<HTMLButtonElement> | undefined'. (TS2322)
```

(En JavaScript sin tipos, el troll llega a la pantalla y React corta con `Too many re-renders`.) Sin paréntesis, `onClick={encender}`, se **pasa** la función y React la llama recién al tocar.

#### Desafío
Sacale los paréntesis a `encender` en el `onClick`.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. Cambiá `onClick={encender()}` por `onClick={encender}`.
3. Tocá **Ejecutar**. Después de un click, tiene que decir `Encendido 1 vez`.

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
  const [veces, setVeces] = useState(0);

  function encender() {
    setVeces(veces + 1);
  }

  return (
    <main>
      <p>Encendido {veces} vez</p>
      <button onClick={encender()}>Palanca</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Encendido 1 vez
```

#### Solución
```tsx
import { useState } from 'react';

export default function App() {
  const [veces, setVeces] = useState(0);

  function encender() {
    setVeces(veces + 1);
  }

  return (
    <main>
      <p>Encendido {veces} vez</p>
      <button onClick={encender}>Palanca</button>
    </main>
  );
}
```

#### Al superarla
El cartel deja de titilar y el troll, sin nada que agitar, se queda dormido en un rincón.

#### Imagen
- Un cartel de neón que deja de titilar en una esquina de la pasarela; un troll de vidrio con luces que fallan se queda dormido en un rincón.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base, en el lomo de Vatio (lince de cristal con vetas celestes).
- Gheco se tapa los ojos del brillo.

### Micro-misión R02-N06-P3 · El nombre del lince

```meta
lugar: El registro de monturas
personajes: Vex, Gheco, Vatio
carta: onChange | value={x} y onChange={(e) => setX(e.target.value)} · e.target.value es lo escrito · el campo y el estado van juntos
recompensa: xp 15, monedas 3
```

#### Escena
En Prismalia, las monturas se registran con su nombre en un cartel con un campo. Vex quiere escribir el de Vatio, pero el campo no le hace caso.

#### Gheco sugiere
Para leer lo que se escribe, el campo lleva dos cosas:
- `value={nombre}`: lo que muestra sale del estado;
- `onChange={(e) => setNombre(e.target.value)}`: cada letra nueva guarda el texto en el estado.

`e` es el **evento**; `e.target`, el campo; `e.target.value`, lo que tiene escrito. Así el campo y el estado siempre dicen lo mismo.

#### Desafío
Completá el `onChange` del campo.

#### Pasos
1. Buscá `onChange={___}`.
2. Cambiá el `___` por `(e) => setNombre(e.target.value)`.
3. Tocá **Ejecutar**. La prueba escribe `Vatio`: el cartel tiene que decir `Montura: Vatio`.

#### Eventos
```
escribir #nombre Vatio
```

#### Estado
```
p
#nombre @value
```

#### Código inicial
```tsx
import { useState } from 'react';

export default function App() {
  const [nombre, setNombre] = useState('');
  return (
    <main>
      <input id="nombre" value={nombre} onChange={___} />
      <p>Montura: {nombre}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Montura: Vatio
#nombre @value: Vatio
```

#### Solución
```tsx
import { useState } from 'react';

export default function App() {
  const [nombre, setNombre] = useState('');
  return (
    <main>
      <input id="nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} />
      <p>Montura: {nombre}</p>
    </main>
  );
}
```

#### Al superarla
El nombre aparece letra por letra en el cartel del registro. Vatio mueve la cola, que hace un ruidito de campanas de vidrio.

#### Imagen
- Un cartel de registro de vidrio con un campo de luz donde aparecen letras (sin legibles), en una oficina chiquita de las pasarelas.
- Vatio (lince de cristal con vetas de neón celeste y mechones de luz en las orejas) mueve la cola, con la base de Vex en el lomo.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) mira el cartel; Gheco sobre el campo.

### Micro-misión R02-N06-P4 · La paleta de colores

```meta
lugar: El taller de los colores
personajes: Vex, Gheco, Vatio
carta: Pasar datos | onClick={() => elegir('violeta')} · la flecha se ejecuta al tocar · elegir recibe el dato
recompensa: xp 15, monedas 3
```

#### Escena
Vatio puede brillar en los tres colores de Prismalia. En el taller de los colores hay tres botones, pero los tres llaman a la misma función, que necesita saber **cuál** tocaron.

#### Gheco sugiere
Si la función necesita un dato, se envuelve en una **flecha**:

```tsx
<button onClick={() => elegir('violeta')}>Violeta</button>
```

La flecha no se ejecuta al dibujar: se ejecuta al tocar, y ahí llama a `elegir` con su dato. (Sin flecha, `onClick={elegir('violeta')}`, sería el troll de antes.)

#### Desafío
Completá el botón del violeta y el del dorado, como está el del cian.

#### Pasos
1. En el botón **Violeta**, cambiá el `___` por `() => elegir('violeta')`.
2. En el botón **Dorado**, cambiá el `___` por `() => elegir('dorado')`.
3. Tocá **Ejecutar**. La prueba toca **Dorado**: tiene que decir `Vatio brilla en dorado`.

#### Eventos
```
click button "Dorado"
```

#### Estado
```
p
```

#### Código inicial
```tsx
import { useState } from 'react';

type Color = 'cian' | 'violeta' | 'dorado';

export default function App() {
  const [color, setColor] = useState<Color>('cian');

  function elegir(c: Color) {
    setColor(c);
  }

  return (
    <main>
      <p>Vatio brilla en {color}</p>
      <button onClick={() => elegir('cian')}>Cian</button>
      <button onClick={___}>Violeta</button>
      <button onClick={___}>Dorado</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Vatio brilla en dorado
```

#### Solución
```tsx
import { useState } from 'react';

type Color = 'cian' | 'violeta' | 'dorado';

export default function App() {
  const [color, setColor] = useState<Color>('cian');

  function elegir(c: Color) {
    setColor(c);
  }

  return (
    <main>
      <p>Vatio brilla en {color}</p>
      <button onClick={() => elegir('cian')}>Cian</button>
      <button onClick={() => elegir('violeta')}>Violeta</button>
      <button onClick={() => elegir('dorado')}>Dorado</button>
    </main>
  );
}
```

#### Al superarla
Vatio se pone dorado, después vuelve al celeste, y mira a Vex como diciendo «el mío es mejor». Vex está de acuerdo.

#### Imagen
- Un taller con tres botones de vidrio de colores (cian, violeta, dorado) en la pared; Vatio (lince de cristal) brilla dorado.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base, en el lomo del lince, riéndose.
- Gheco aprieta el botón dorado.

### Micro-misión R02-N06-P5 · El triple salto

```meta
lugar: Las cornisas de las torres
personajes: Vex, Gheco, Vatio
criatura: ogre
carta: Cambiar a partir del anterior | setN(n + 1) dos veces suma 1 · setN((n) => n + 1) recibe el más nuevo · varios cambios seguidos
recompensa: xp 15, monedas 4
```

#### Escena
Vatio sabe saltar de cornisa en cornisa. Vex arma un botón de **triple salto**: tres saltos de un toque. Pero un **ogro** se ríe: el contador suma de a uno.

#### Gheco sugiere
Mientras corre la función, `saltos` es el valor **de este dibujo**: no cambia hasta el próximo. Tres `setSaltos(saltos + 1)` seguidos hacen la misma cuenta tres veces (`0 + 1`).

Si el cambio depende del anterior, se le pasa a `set…` una **función**. React se la da con el valor más nuevo:

```tsx
setSaltos((s) => s + 1);
```

#### Desafío
Cambiá los tres `setSaltos(saltos + 1)` por la forma con función.

#### Pasos
1. Tocá **Ejecutar**: con un toque, da `1`.
2. Cambiá cada `setSaltos(saltos + 1);` por `setSaltos((s) => s + 1);`.
3. Tocá **Ejecutar**. Con un toque, tiene que dar `Saltos: 3`.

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
  const [saltos, setSaltos] = useState(0);

  function tripleSalto() {
    setSaltos(saltos + 1);
    setSaltos(saltos + 1);
    setSaltos(saltos + 1);
  }

  return (
    <main>
      <p>Saltos: {saltos}</p>
      <button onClick={tripleSalto}>Triple salto</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Saltos: 3
```

#### Solución
```tsx
import { useState } from 'react';

export default function App() {
  const [saltos, setSaltos] = useState(0);

  function tripleSalto() {
    setSaltos((s) => s + 1);
    setSaltos((s) => s + 1);
    setSaltos((s) => s + 1);
  }

  return (
    <main>
      <p>Saltos: {saltos}</p>
      <button onClick={tripleSalto}>Triple salto</button>
    </main>
  );
}
```

#### Al superarla
Vatio salta tres cornisas de una vez, con Vex en el lomo, y aterriza en la terraza más alta del barrio. Vex grita de alegría, y el eco rebota en las torres. Gheco, mareado, encuentra un **prisma** en la terraza.

#### Imagen
- Un lince de cristal con vetas celestes saltando entre tres cornisas de torres de vitral y neón, de noche, dejando una estela de luz.
- La cabeza de Vex (vitral celeste y violeta, pelo de fibras de luz violeta, ojos cian) sobre su base en el lomo de Vatio, gritando de alegría.
- Gheco agarrado de la base, mareado; un prisma chiquito brilla en la terraza.

### Micro-misión R02-N06-P6 · El botón le avisa a la madre

```meta
lugar: La terraza más alta
personajes: Vex, Gheco, Vatio, Jexa
carta: Los avisos suben | la madre guarda el estado · le pasa una función a la hija: onCargar · la hija la llama al tocar
recompensa: xp 20, oro 15
```

#### Escena
En la terraza, {mentor} baja un tentáculo hasta ellos. —Te voy a mostrar cómo funciona mi ciudad. La energía la guardo yo, arriba. Los carteles de abajo no la pueden tocar: solo me **avisan** cuando alguien los toca. Y yo decido.

#### Gheco sugiere
Si el estado está en la pieza **madre**, la hija no lo puede cambiar. La madre le pasa una **función** por props, y la hija la llama:

```tsx
function Boton({ onCargar }: { onCargar: () => void }) {
  return <button onClick={onCargar}>Cargar</button>;
}
```

`() => void` es el tipo de una función que no recibe nada y no devuelve nada. En la madre:

```tsx
<Boton onCargar={() => setEnergia(energia + 10)} />
```

#### Desafío
Hacé que la madre le pase la función de cargar al botón.

#### Pasos
1. Buscá `<Boton onCargar={___} />`.
2. Cambiá el `___` por `() => setEnergia(energia + 10)`.
3. Tocá **Ejecutar**. Después de dos toques, la energía de la ciudad tiene que ser `20`.

#### Eventos
```
click button
click button
```

#### Estado
```
p
componentes
```

#### Código inicial
```tsx
import { useState } from 'react';

function Boton({ onCargar }: { onCargar: () => void }) {
  return <button onClick={onCargar}>Cargar</button>;
}

export default function Ciudad() {
  const [energia, setEnergia] = useState(0);
  return (
    <main>
      <p>Energía de la ciudad: {energia}</p>
      <Boton onCargar={___} />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Energía de la ciudad: 20
componentes: Ciudad estado: 20
componentes:   Boton
```

#### Solución
```tsx
import { useState } from 'react';

function Boton({ onCargar }: { onCargar: () => void }) {
  return <button onClick={onCargar}>Cargar</button>;
}

export default function Ciudad() {
  const [energia, setEnergia] = useState(0);
  return (
    <main>
      <p>Energía de la ciudad: {energia}</p>
      <Boton onCargar={() => setEnergia(energia + 10)} />
    </main>
  );
}
```

#### Al superarla
Vex toca el botón y siente cómo el aviso **sube** por el hilo hasta {mentor}, y cómo la energía **baja** de vuelta, más fuerte. Todo el barrio brilla un poco más. —La luz baja; los avisos suben —repite Vex. Ahora lo entiende.

#### Imagen
- La terraza más alta de los Talleres, de noche, con un botón de vidrio conectado por un hilo de neón hacia arriba; un pulso de luz sube por el hilo y otro baja.
- Jexa (medusa gigante de cristal violeta con borde cian y un núcleo de luz, con tentáculos de neón) flota sobre la terraza.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base, en el lomo de Vatio (lince de cristal con vetas celestes); Gheco mira hacia arriba.
