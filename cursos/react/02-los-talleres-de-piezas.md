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
La **clase** de una etiqueta es el nombre que usa el CSS (el lenguaje de los estilos) para darle color, tamaño o forma. En JSX se escribe **`className`**, porque `class` ya es una palabra de JavaScript (sirve para otra cosa):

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

`<img>` es una imagen (`src` dice qué archivo y `alt`, el texto que la describe para quien no la ve); `<br>` es un salto de línea, e `<input>`, un campo para escribir. Si falta la barra, el compilador sigue buscando el **cierre** (`</img>`) y no lo encuentra.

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
`<label>` es el texto que nombra a un campo, y `id` es un nombre único que se le pone a una etiqueta para encontrarla. En HTML, `<label for="pedido">` une la etiqueta con el campo que tiene `id="pedido"`. En JSX, `for` tampoco se puede usar (es la palabra de los bucles, las vueltas que repiten código), y se escribe **`htmlFor`**:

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
- `<!-- … -->` → `{/* … */}`. Es un **comentario**: una nota para quien lee el código, que no se muestra.

En el aviso hay dos etiquetas nuevas: `<div>` es una caja que agrupa, sin significado propio, y `<h2>` es un título más chico que `<h1>`.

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

Cada vez que lo escribís, React llama a la función `Ojo` y pone lo que devuelve en ese lugar (acá, un `<span>`: un pedacito de texto adentro de una línea). Después de ejecutar, mirá el **árbol de piezas** en el tablero: ahí aparece cada pieza que se dibujó.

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

`JSX.IntrinsicElements` es la lista de etiquetas de HTML que JSX conoce: el mensaje dice que `ojo` no está ahí. Hay que cambiar la mayúscula en los **dos** lugares: donde se crea la función y donde se usa.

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

- Se lee «**importá** (traé) `Antena` **desde** (`from`) el archivo `./Antena`».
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
Una pieza se escribe **una vez** y se usa **todas las veces** que haga falta (acá, adentro de una `<section>`: una sección de la página). Si mañana cambiás el panel, cambian los tres.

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

Mirá el árbol del tablero: `App`, y adentro las tres. (`<footer>` es el pie de la página.)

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
Una **prop** (de *property*, «propiedad») es un dato que una pieza recibe de afuera. Se pasa como un **atributo** de la etiqueta, igual que `className` o `src`:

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
Lo que va entre `<Marco>` y `</Marco>` le llega a la pieza en la prop **`children`** («hijos»). La pieza lo tiene que **poner** en algún lado de su `return`:

```tsx
function Caja({ children }: CajaProps) {
  return <div className="caja">{children}</div>;
}
```

Su tipo es `ReactNode` («algo que React sabe mostrar»). Se trae con `import type { ReactNode } from 'react'`: `import type` trae solo un tipo, para el compilador.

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
- `tipo` es opcional (`tipo?: 'info' | 'peligro'`) y vale `'info'` si no se pasa: es su **valor por defecto**, y se escribe al recibirla, `{ tipo = 'info', children }`;
- el `tipo` va como clase (`className={tipo}`), para que cada uno tenga su color;
- adentro, `children`: puede ser un párrafo o una lista entera. Una lista con viñetas es un `<ul>`, y cada renglón, un `<li>`.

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
`useState` («usar estado») le da **memoria** a una pieza: el **estado** son los datos que cambian mientras la página está abierta. Las funciones de React que empiezan con `use` se llaman **hooks** (ganchos), y se traen de React con `import { useState } from 'react'`.

```tsx
const [puntos, setPuntos] = useState(0);
```

- `puntos` es el valor (empieza en `0`);
- `setPuntos(…)` lo cambia, y React **vuelve a dibujar** la pieza con el valor nuevo;
- los corchetes de `const [puntos, setPuntos]` le ponen nombre a las dos cosas que devuelve `useState`, en ese orden.

`<button>` es un botón, y `onClick` («al hacer clic») dice qué pasa cuando lo tocan: `onClick={() => setPuntos(puntos + 1)}` es una función flecha que suma uno.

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

La **prueba** (lo que hace la micro-misión para comprobar tu código) toca dos veces el **primer** botón Cargar: solo Vatio tiene que cargarse.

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

En el código, `useState<Ficha>(…)` le dice el tipo del estado: lo que va entre `< >` es el tipo que guarda.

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

`e` es el **evento**: el aviso de lo que pasó (una tecla, un clic), con sus datos. `e.target` («el objetivo») es el campo; `e.target.value` («el valor»), lo que tiene escrito. Así el campo y el estado siempre dicen lo mismo.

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
La pieza **madre** es la que usa a otra adentro de su `return`; la que está adentro es la **hija**. Si el estado está en la madre, la hija no lo puede cambiar. La madre le pasa una **función** por props, y la hija la llama:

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

## R02-N07 · Mostrar según lo que pasa

```meta
tipo: tema
padre: R02-N06
precio: 10
criatura: orc
temas: react.listas
usa: react.estado, react.eventos
```

### Crónica

Lía, Tomi y Bru llevan a Vex y a Vatio al **Arcade de Luz**: un galpón enorme lleno de máquinas que zumban, pantallas de neón y música de juegos. Ninguna máquina muestra siempre lo mismo. Cuando tenés vidas, dice *Jugando*; cuando las perdés todas, *Fin del juego*; cuando rompés un récord, aparece una estrella.

—Una pantalla así no se dibuja de una sola forma —explica Lía, con aires de experta—. Depende de lo que pasa.

Entre las máquinas se mueve un **orco** de vidrio verde, que aparece justo cuando una pantalla no tiene nada para mostrar. Y le encanta un número: el **cero**.

### Objetivos

- Elegir entre dos cosas con el **ternario**: `cond ? a : b`.
- Mostrar algo **solo si** se cumple una condición: `cond && <p>…</p>`.
- Esquivar la trampa del `0` con `&&`.
- Cortar antes con un `if` y un `return` temprano.
- Elegir la clase de una etiqueta según el estado.

### Antes de empezar

- R02-N06: eventos.
- `if`, el ternario y `&&` son de JavaScript: están en la Feria, R01-N03 (*Decisiones*). Acá se ve cómo se usan **adentro del JSX**.

### Explicación

#### Adentro del JSX no va un `if`
Entre llaves solo van **expresiones** (algo que da un valor). Un `if` no da un valor, así que no va adentro del JSX. Hay tres formas de decidir.

#### El ternario: esto o aquello
```tsx
<p>{vidas > 0 ? 'Jugando' : 'Fin del juego'}</p>
```
Se lee: «¿vidas mayor que 0? Si es así, *Jugando*; si no, *Fin del juego*». Sirve también para elegir etiquetas enteras: `{gano ? <Estrella /> : <Intento />}`.

#### `&&`: solo si
```tsx
{puntos > 100 && <p>¡Récord!</p>}
```
Si la condición es `true`, se dibuja lo de la derecha. Si es `false`, no se dibuja nada (`false` no se muestra, R02-N01).

**La trampa del orco:** `{fichas.length && <p>…</p>}`. Si la lista está vacía, `fichas.length` es `0`, y el `0` **sí** se muestra. Aparece un `0` suelto en la pantalla. Siempre con una comparación: `{fichas.length > 0 && …}`.

#### El `return` temprano
Antes del `return` de siempre, un `if` puede cortar y devolver otra cosa:
```tsx
if (!encendida) {
  return <p>Máquina apagada</p>;
}
return <Juego />;
```
Es lo más claro cuando una condición cambia **toda** la pieza.

#### La clase según el estado
```tsx
<button className={activo ? 'boton activo' : 'boton'}>Jugar</button>
```
La clase es un texto, así que se puede calcular como cualquier otro.

### Código de ejemplo

```tsx
import { useState } from 'react';

export default function Maquina() {
  const [vidas, setVidas] = useState(3);
  const [puntos, setPuntos] = useState(0);

  if (vidas === 0) {
    return <p>Fin del juego: {puntos} puntos</p>;
  }

  return (
    <main>
      <p>{vidas === 1 ? '¡Última vida!' : `Vidas: ${vidas}`}</p>
      <p>Puntos: {puntos}</p>
      {puntos >= 100 && <p className="record">★ ¡Récord!</p>}
      <button onClick={() => setPuntos(puntos + 50)}>Atrapar</button>
      <button onClick={() => setVidas(vidas - 1)}>Chocar</button>
    </main>
  );
}
```

Tocá **Ejecutar** y jugá: con 100 puntos aparece la estrella; con la última vida cambia el cartel; sin vidas, la pieza entera cambia por el *Fin del juego*.

### ¿Para qué sirve?

Las pantallas cambian todo el tiempo según lo que pasa: un mensaje de error, un botón que aparece cuando hay algo para guardar, una pantalla de «cargando». Con estas tres formas se decide qué se dibuja.

### Errores habituales

**Slime: un `if` adentro del JSX.** `{if (x) …}` no compila. Usá el ternario, `&&`, o un `if` antes del `return`.

**Orco: el `0` suelto.** `{lista.length && …}` muestra `0` cuando la lista está vacía. Escribí `{lista.length > 0 && …}`.

**Ogro: un ternario sin la segunda parte.** `{cond ? <p>Sí</p>}` no compila: el ternario siempre lleva `:`. Si no hay nada que mostrar, usá `&&` (o `: null`).

### Referencias

- [Renderizado condicional](https://es.react.dev/learn/conditional-rendering) (en castellano).

### Micro-misión R02-N07-P1 · Fin del juego

```meta
lugar: El Arcade de Luz
personajes: Vex, Gheco, Lía
carta: Ternario | cond ? 'esto' : 'aquello' · adentro del JSX, entre llaves · elige entre dos
recompensa: xp 10, oro 10
```

#### Escena
La primera máquina del Arcade es la favorita de Lía. Pero la pantalla siempre dice *Jugando*, aunque te quedes sin vidas.

#### Gheco sugiere
El **ternario** elige entre dos cosas:

```tsx
{lleno ? 'Lleno' : 'Hay lugar'}
```

Se lee: «si `lleno`, *Lleno*; si no, *Hay lugar*». Va entre llaves, adentro del JSX.

#### Desafío
Hacé que el cartel diga `Jugando` si quedan vidas, y `Fin del juego` si no.

#### Pasos
1. Buscá el `___` adentro del `<p>`.
2. Cambialo por `{vidas > 0 ? 'Jugando' : 'Fin del juego'}`.
3. Tocá **Ejecutar**. La prueba choca tres veces: tiene que decir `Fin del juego`.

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
  const [vidas, setVidas] = useState(3);
  return (
    <main>
      <p>___</p>
      <button onClick={() => setVidas(vidas - 1)}>Chocar</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Fin del juego
```

#### Solución
```tsx
import { useState } from 'react';

export default function App() {
  const [vidas, setVidas] = useState(3);
  return (
    <main>
      <p>{vidas > 0 ? 'Jugando' : 'Fin del juego'}</p>
      <button onClick={() => setVidas(vidas - 1)}>Chocar</button>
    </main>
  );
}
```

#### Al superarla
La máquina muestra *Fin del juego* con una musiquita triste. Lía pone otra ficha, sin dudarlo.

#### Imagen
- Una máquina de arcade de neón con la pantalla oscureciéndose (sin letras legibles), en un galpón lleno de máquinas y luces.
- Lía (chica de 12, pelo castaño atado, campera de calle cerrada, zapatillas con luces) pone una ficha.
- La cabeza de Vex (androide de vitral celeste y violeta, líneas de neón cian, ojos cian) sobre su base, en el lomo de Vatio (lince de cristal con vetas celestes); Gheco sobre la máquina.

### Micro-misión R02-N07-P2 · La estrella del récord

```meta
lugar: El Arcade de Luz
personajes: Vex, Gheco, Tomi
carta: && | {cond && <p>…</p>} · si es true, se dibuja · si es false, nada
recompensa: xp 10, oro 10
```

#### Escena
Tomi quiere que su máquina muestre una estrella cuando pasa los 100 puntos. Pero la estrella está siempre, aunque tenga cero.

#### Gheco sugiere
`&&` dibuja algo **solo si** la condición es verdadera:

```tsx
{lleno && <p>Lleno</p>}
```

Si `lleno` es `false`, no se dibuja nada. Para comparar: `>=` es «mayor o igual que» y `<`, «menor que».

#### Desafío
Hacé que la estrella aparezca solo con 100 puntos o más.

#### Pasos
1. Buscá `<p className="record">★ ¡Récord!</p>`.
2. Envolvelo así: `{puntos >= 100 && <p className="record">★ ¡Récord!</p>}`.
3. Tocá **Ejecutar**. La prueba atrapa una sola vez (50 puntos): la estrella **no** tiene que aparecer. Después probá vos: con dos toques, aparece.

#### Eventos
```
click button
```

#### Estado
```
.record #
p
```

#### Código inicial
```tsx
import { useState } from 'react';

export default function App() {
  const [puntos, setPuntos] = useState(0);
  return (
    <main>
      <p>Puntos: {puntos}</p>
      <p className="record">★ ¡Récord!</p>
      <button onClick={() => setPuntos(puntos + 50)}>Atrapar</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.record #: 0
p: Puntos: 50
```

#### Solución
```tsx
import { useState } from 'react';

export default function App() {
  const [puntos, setPuntos] = useState(0);
  return (
    <main>
      <p>Puntos: {puntos}</p>
      {puntos >= 100 && <p className="record">★ ¡Récord!</p>}
      <button onClick={() => setPuntos(puntos + 50)}>Atrapar</button>
    </main>
  );
}
```

#### Al superarla
Al llegar a 100, la estrella aparece con un destello. Tomi la señala a todos los que pasan.

#### Imagen
- La pantalla de una máquina de arcade con una estrella de neón dorada apareciendo con un destello.
- Tomi (chico de 11, flequillo, buzo cerrado con capucha, zapatillas con luces) señala la estrella, orgulloso.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base, en el lomo de Vatio; Gheco aplaude.

### Micro-misión R02-N07-P3 · El orco del cero

```meta
lugar: El depósito del Arcade
personajes: Vex, Gheco
criatura: orc
carta: La trampa del 0 | {lista.length && …} muestra 0 si está vacía · el 0 sí se dibuja · {lista.length > 0 && …}
recompensa: xp 15, monedas 3
```

#### Escena
En el depósito, una pantalla muestra las fichas que quedan. Cuando no hay ninguna, en vez de no mostrar nada, aparece un **0** suelto, gigante, y un **orco** verde se ríe al lado.

#### Gheco sugiere
`false`, `null` y `undefined` no se dibujan, pero el número **`0` sí**. Por eso:

```tsx
{fichas.length && <p>Hay fichas</p>}   // con la lista vacía, muestra 0
```

Siempre con una comparación, que da `true` o `false`:

```tsx
{fichas.length > 0 && <p>Hay fichas</p>}
```

#### Desafío
Arreglá la condición para que, sin fichas, no se muestre el `0`.

#### Pasos
1. Tocá **Ejecutar** y mirá el tablero: hay un `0` suelto.
2. Cambiá `fichas.length &&` por `fichas.length > 0 &&`.
3. Tocá **Ejecutar**. En el depósito solo tiene que quedar el título.

#### Estado
```
section
```

#### Código inicial
```tsx
export default function App() {
  const fichas: string[] = [];
  return (
    <section>
      <h2>Depósito</h2>
      {fichas.length && <p>Hay {fichas.length} fichas</p>}
    </section>
  );
}
```

#### Salida esperada
```
── Estado ──
section: Depósito
```

#### Solución
```tsx
export default function App() {
  const fichas: string[] = [];
  return (
    <section>
      <h2>Depósito</h2>
      {fichas.length > 0 && <p>Hay {fichas.length} fichas</p>}
    </section>
  );
}
```

#### Al superarla
El 0 gigante se apaga, y el orco, sin su número favorito, se va a buscar otra pantalla.

#### Imagen
- Una pantalla de depósito de un arcade con un cero gigante de neón que se apaga; estantes vacíos de fichas.
- Un orco de vidrio verde se va enojado.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base, en el lomo de Vatio; Gheco sopla el cero.

### Micro-misión R02-N07-P4 · La máquina apagada

```meta
lugar: El Arcade de Luz
personajes: Vex, Gheco, Bru
carta: return temprano | if (!encendida) return <p>Apagada</p>; · corta antes del return de siempre · cambia toda la pieza
recompensa: xp 15, monedas 3
```

#### Escena
Bru encontró una máquina en un rincón que muestra el juego aunque esté desenchufada. —¡Está rota!

#### Gheco sugiere
`if` («si») ejecuta lo que está entre sus llaves **solo si** la condición de los paréntesis se cumple. Si una condición cambia **toda** la pieza, lo más claro es cortar antes, con un `if` y un `return`:

```tsx
if (!abierto) {
  return <p>Cerrado</p>;
}
return <Tienda />;
```

`!encendida` se lee «no encendida».

#### Desafío
Agregá el `if` que corta si la máquina no está encendida.

#### Pasos
1. Buscá el comentario `// si no está encendida, cortá acá`.
2. Cambialo por `if (!encendida) return <p>Máquina apagada</p>;`.
3. Tocá **Ejecutar**. La prueba la apaga: tiene que decir `Máquina apagada`.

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
  const [encendida, setEncendida] = useState(true);

  // si no está encendida, cortá acá

  return (
    <main>
      <p>Bailá al ritmo de la luz</p>
      <button onClick={() => setEncendida(false)}>Desenchufar</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Máquina apagada
```

#### Solución
```tsx
import { useState } from 'react';

export default function App() {
  const [encendida, setEncendida] = useState(true);

  if (!encendida) return <p>Máquina apagada</p>;

  return (
    <main>
      <p>Bailá al ritmo de la luz</p>
      <button onClick={() => setEncendida(false)}>Desenchufar</button>
    </main>
  );
}
```

#### Al superarla
La pantalla se apaga como corresponde. Bru la enchufa de nuevo y la máquina vuelve a la vida, con música.

#### Imagen
- Una máquina de baile de arcade en un rincón, con la pantalla apagada y el cable desenchufado.
- Bru (nene de 8, rulos, campera amarilla cerrada, zapatillas con luces) sostiene el enchufe.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base, en el lomo de Vatio; Gheco sobre la máquina.

### Micro-misión R02-N07-P5 · El botón que brilla

```meta
lugar: El Arcade de Luz
personajes: Vex, Gheco, Lía
carta: La clase según el estado | className={activo ? 'boton activo' : 'boton'} · la clase es un texto · se calcula como cualquier otro
recompensa: xp 15, monedas 4
```

#### Escena
Lía quiere que el botón de su máquina brille cuando está activo. El estilo ya existe, con la clase `activo`; falta ponérsela según el estado.

#### Gheco sugiere
`className` es un texto, y entre llaves se puede **calcular**:

```tsx
<div className={abierto ? 'menu abierto' : 'menu'}>
```

Así la etiqueta tiene la clase `abierto` solo cuando corresponde.

#### Desafío
Hacé que el botón tenga la clase `boton activo` cuando está activo, y `boton` cuando no.

#### Pasos
1. Buscá `className="boton"`.
2. Cambialo por `className={activo ? 'boton activo' : 'boton'}`.
3. Tocá **Ejecutar**. La prueba lo activa: tiene que tener las clases `boton activo`.

#### Eventos
```
click button
```

#### Estado
```
button @class
```

#### Código inicial
```tsx
import { useState } from 'react';

export default function App() {
  const [activo, setActivo] = useState(false);
  return (
    <button className="boton" onClick={() => setActivo(!activo)}>
      Jugar
    </button>
  );
}
```

#### Salida esperada
```
── Estado ──
button @class: boton activo
```

#### Solución
```tsx
import { useState } from 'react';

export default function App() {
  const [activo, setActivo] = useState(false);
  return (
    <button className={activo ? 'boton activo' : 'boton'} onClick={() => setActivo(!activo)}>
      Jugar
    </button>
  );
}
```

#### Al superarla
El botón se enciende con un borde de neón cian que late. Lía le pasa a Vex un **prisma** que ganó en una máquina. —Te debía uno.

#### Imagen
- Un botón grande de arcade con un borde de neón cian que late, en el tablero de una máquina.
- Lía (chica de 12, pelo castaño atado, campera cerrada) aprieta el botón.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base, con un prisma chiquito; Vatio y Gheco al lado.

### Micro-misión R02-N07-P6 · Las tres pantallas

```meta
lugar: El Arcade de Luz
personajes: Vex, Gheco, Lía, Tomi, Bru
carta: Todo junto | if con return temprano · ternario · && · una unión para el estado del juego
recompensa: xp 20, oro 15
```

#### Escena
Los tres chicos arman su propia máquina para el Arcade, con tres pantallas: la de espera, la del juego y la del final. Le piden a Vex que la termine.

#### Gheco sugiere
Juntá las tres formas:
- un `if` con `return` para la pantalla de **espera** (toda la pieza cambia);
- un ternario para el mensaje de **vidas**;
- `&&` para la estrella del **récord**.

El estado del juego es una unión: `'espera' | 'jugando'`.

Un texto entre comillas invertidas (`` ` ``) puede llevar valores adentro con `${ }`: `` `Vidas: ${vidas}` `` da `Vidas: 3`.

#### Desafío
Completá las tres condiciones.

#### Pasos
1. Cambiá el comentario `// pantalla de espera` por `if (fase === 'espera') return <button onClick={() => setFase('jugando')}>Empezar</button>;`.
2. En el primer `<p>`, cambiá el `___` por `{vidas > 0 ? `Vidas: ${vidas}` : 'Fin del juego'}`.
3. Cambiá el otro `___` por `{puntos >= 100 && <p className="record">★</p>}`.
4. Tocá **Ejecutar**. La prueba empieza, atrapa dos veces y choca tres.

#### Eventos
```
click button "Empezar"
click button "Atrapar"
click button "Atrapar"
click button "Chocar"
click button "Chocar"
click button "Chocar"
```

#### Estado
```
p
.record #
```

#### Código inicial
```tsx
import { useState } from 'react';

type Fase = 'espera' | 'jugando';

export default function App() {
  const [fase, setFase] = useState<Fase>('espera');
  const [vidas, setVidas] = useState(3);
  const [puntos, setPuntos] = useState(0);

  // pantalla de espera

  return (
    <main>
      <p>___</p>
      <p>Puntos: {puntos}</p>
      ___
      <button onClick={() => setPuntos(puntos + 50)}>Atrapar</button>
      <button onClick={() => setVidas(vidas - 1)}>Chocar</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Fin del juego
p: Puntos: 100
p: ★
.record #: 1
```

#### Solución
```tsx
import { useState } from 'react';

type Fase = 'espera' | 'jugando';

export default function App() {
  const [fase, setFase] = useState<Fase>('espera');
  const [vidas, setVidas] = useState(3);
  const [puntos, setPuntos] = useState(0);

  if (fase === 'espera') return <button onClick={() => setFase('jugando')}>Empezar</button>;

  return (
    <main>
      <p>{vidas > 0 ? `Vidas: ${vidas}` : 'Fin del juego'}</p>
      <p>Puntos: {puntos}</p>
      {puntos >= 100 && <p className="record">★</p>}
      <button onClick={() => setPuntos(puntos + 50)}>Atrapar</button>
      <button onClick={() => setVidas(vidas - 1)}>Chocar</button>
    </main>
  );
}
```

#### Al superarla
La máquina de los chicos se enciende en el centro del Arcade, con sus tres pantallas. Se arma una fila para jugar. Bru le pone un nombre: *La Máquina de Vex*. Vex no sabe qué decir; se le encienden las mejillas de vidrio.

#### Imagen
- Una máquina de arcade nueva en el centro del galpón, con luces de neón y una fila de chicos esperando para jugar.
- Lía, Tomi y Bru (los chicos del Arcade, ropa de calle cerrada y zapatillas con luces) festejan al lado.
- La cabeza de Vex (vitral celeste y violeta, mejillas brillando, ojos cian) sobre su base, en el lomo de Vatio; Gheco arriba de la máquina.

## R02-N08 · Listas con key

```meta
tipo: tema
padre: R02-N07
precio: 10
criatura: orc
temas: react.listas, func.orden-superior
usa: react.estado, react.eventos
```

### Crónica

En la pared del fondo del Arcade está la **tabla de récords**: una columna de nombres y puntos que llega hasta el techo. Cada vez que alguien rompe un récord, las filas se reordenan solas.

Esta noche, la tabla está loca. Los nombres quedan con los puntos de otro, las estrellas saltan de fila en fila. Detrás de la tabla, un **orco** de vidrio verde mezcla los vidrios. —Ninguna fila tiene nombre propio —gruñe Gheco—. Así cualquiera las mezcla.

### Objetivos

- Dibujar una lista con `map`, una etiqueta por elemento.
- Darle a cada elemento una **`key`** única y estable.
- Saber por qué la `key` no puede ser la posición cuando la lista cambia.
- Filtrar, quitar y ordenar **sin modificar** la lista del estado.

### Antes de empezar

- R02-N07: mostrar según lo que pasa.
- R01-N03: `map`, `filter` y spread.

### Explicación

#### Una lista en la pantalla
`map` transforma cada elemento en una **etiqueta**, y React dibuja la lista de etiquetas:
```tsx
const nombres = ['Lía', 'Tomi', 'Bru'];

<ul>
  {nombres.map((n) => <li key={n}>{n}</li>)}
</ul>
```

#### La `key`: el nombre propio de cada fila
Cada elemento de una lista lleva una **`key`**: algo que lo identifica **siempre**, aunque la lista se reordene o se borre un elemento. Con la `key`, React sabe cuál es cuál y no los mezcla.
- Lo mejor es un **`id`** del dato: `key={jugador.id}`.
- La `key` va en la etiqueta **de afuera** del `map`.
- Si falta, React lo avisa en las notas del tablero: *Each child in a list should have a unique "key" prop*.

#### La posición no sirve de `key`
`map` también da la **posición** (`(j, i) => …`). Parece cómodo usarla de `key`, pero si se borra o se mueve una fila, las posiciones cambian, y React le da a una fila lo que era de otra: el estado de una pieza termina en la fila de al lado. La posición sirve para **mostrar** un puesto (`i + 1`), no para identificar.

#### Cambiar listas del estado: siempre con copias
| Para… | Se hace | Nunca |
|---|---|---|
| agregar | `setLista([...lista, nuevo])` | `lista.push(nuevo)` |
| quitar | `setLista(lista.filter((x) => x.id !== id))` | `lista.splice(…)` |
| cambiar uno | `setLista(lista.map((x) => x.id === id ? { ...x, puntos: 10 } : x))` | `lista[0].puntos = 10` |
| ordenar | `lista.toSorted((a, b) => b.puntos - a.puntos)` | `lista.sort(…)` |

`toSorted` devuelve una lista **nueva** ordenada; `sort` desordena la del estado. La función de orden devuelve un número: negativo si `a` va antes, positivo si va después.

### Código de ejemplo

```tsx
import { useState } from 'react';

type Jugador = { id: number; nombre: string; puntos: number };

const INICIO: Jugador[] = [
  { id: 1, nombre: 'Lía', puntos: 120 },
  { id: 2, nombre: 'Tomi', puntos: 95 },
  { id: 3, nombre: 'Bru', puntos: 210 },
];

export default function Records() {
  const [jugadores, setJugadores] = useState(INICIO);
  const ordenados = jugadores.toSorted((a, b) => b.puntos - a.puntos);

  function quitar(id: number) {
    setJugadores(jugadores.filter((j) => j.id !== id));
  }

  return (
    <ol>
      {ordenados.map((j, i) => (
        <li key={j.id}>
          {i + 1}. {j.nombre}: {j.puntos}{' '}
          <button onClick={() => quitar(j.id)}>✖</button>
        </li>
      ))}
    </ol>
  );
}
```

Tocá **Ejecutar**: la tabla sale ordenada por puntos, el puesto sale de la posición (`i + 1`) y la `key` es el `id`. Probá quitar una fila.

### ¿Para qué sirve?

Casi toda pantalla tiene una lista: mensajes, productos, tareas, resultados de una búsqueda. Con `map` y una buena `key`, React la dibuja y la actualiza sin mezclar nada.

### Errores habituales

**Orco: la lista sin `key`.** React lo avisa en las notas. Poné `key={x.id}` en la etiqueta de afuera del `map`.

**Orco: la posición como `key`.** Funciona hasta que se borra o se reordena algo; ahí el estado de las filas se cruza. Usá un `id`.

**Ogro: `push` o `sort` sobre el estado.** Cambian la lista vieja y React no se entera (o se entera mal). Usá `[...lista, x]` y `toSorted`.

**Ogro: el `map` con llaves y sin `return`.** `(j) => { <li>…</li> }` no devuelve nada. Con paréntesis: `(j) => ( <li>…</li> )`.

### Referencias

- [Renderizado de listas](https://es.react.dev/learn/rendering-lists) (en castellano), con la explicación de la `key`.
- [Actualizar arrays en el estado](https://es.react.dev/learn/updating-arrays-in-state) (en castellano).

### Micro-misión R02-N08-P1 · La primera lista

```meta
lugar: La tabla de récords
personajes: Vex, Gheco
carta: map en el JSX | {lista.map((x) => <li key={x}>{x}</li>)} · una etiqueta por elemento · la key va en la de afuera
recompensa: xp 10, oro 10
```

#### Escena
La tabla de récords está en blanco. Los nombres están guardados en una lista, pero nadie los dibujó.

#### Gheco sugiere
`map` convierte cada elemento en una **etiqueta**, y React dibuja todas:

```tsx
<ul>
  {colores.map((c) => <li key={c}>{c}</li>)}
</ul>
```

Cada `<li>` lleva una **`key`** («llave»): algo que lo identifica, para que React sepa cuál es cuál cuando la lista cambia. Acá, como los nombres no se repiten, el mismo nombre sirve.

#### Desafío
Dibujá un `<li>` por cada nombre, con su `key`.

#### Pasos
1. Buscá el `___` adentro del `<ul>`.
2. Cambialo por `{nombres.map((n) => <li key={n}>{n}</li>)}`.
3. Tocá **Ejecutar**. Tienen que verse tres filas.

#### Estado
```
li
```

#### Código inicial
```tsx
export default function App() {
  const nombres = ['Lía', 'Tomi', 'Bru'];
  return <ul>___</ul>;
}
```

#### Salida esperada
```
── Estado ──
li: Lía
li: Tomi
li: Bru
```

#### Solución
```tsx
export default function App() {
  const nombres = ['Lía', 'Tomi', 'Bru'];
  return <ul>{nombres.map((n) => <li key={n}>{n}</li>)}</ul>;
}
```

#### Al superarla
Los tres nombres se encienden en la tabla, uno debajo del otro.

#### Imagen
- Una tabla de récords de neón altísima en la pared del fondo de un arcade, con tres filas encendidas (sin letras legibles).
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base, en el lomo de Vatio (lince de cristal con vetas celestes), mirando hacia arriba.
- Gheco trepado a la tabla.

### Micro-misión R02-N08-P2 · Las filas sin nombre

```meta
lugar: La tabla de récords
personajes: Vex, Gheco
criatura: orc
carta: key | sin key, React avisa en las notas · key={x.id} en la etiqueta de afuera · un id que no cambia
recompensa: xp 10, oro 10
```

#### Escena
Las filas de la tabla tienen jugadores con su `id`, pero el **orco** las dibujó sin `key`. Las notas del tablero se llenan de avisos.

#### Gheco sugiere
Si una lista no tiene `key`, la página se ve igual, pero React avisa en las **notas** del tablero:

```
Each child in a list should have a unique "key" prop.
```

Cuando los datos tienen un `id`, esa es la mejor `key`:

```tsx
{jugadores.map((j) => <li key={j.id}>{j.nombre}</li>)}
```

Esta micro-misión mira también los **avisos** de React: tiene que quedar sin ninguno.

#### Desafío
Agregale la `key` a cada fila, con el `id` del jugador.

#### Pasos
1. Tocá **Ejecutar** y mirá las notas del tablero.
2. En el `<li>`, agregá `key={j.id}`.
3. Tocá **Ejecutar**: el aviso de las notas desaparece.

#### Estado
```
li
avisos
```

#### Código inicial
```tsx
type Jugador = { id: number; nombre: string; puntos: number };

const jugadores: Jugador[] = [
  { id: 1, nombre: 'Lía', puntos: 120 },
  { id: 2, nombre: 'Tomi', puntos: 95 },
];

export default function App() {
  return (
    <ul>
      {jugadores.map((j) => <li>{j.nombre}: {j.puntos}</li>)}
    </ul>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Lía: 120
li: Tomi: 95
avisos: (ninguno)
```

#### Solución
```tsx
type Jugador = { id: number; nombre: string; puntos: number };

const jugadores: Jugador[] = [
  { id: 1, nombre: 'Lía', puntos: 120 },
  { id: 2, nombre: 'Tomi', puntos: 95 },
];

export default function App() {
  return (
    <ul>
      {jugadores.map((j) => <li key={j.id}>{j.nombre}: {j.puntos}</li>)}
    </ul>
  );
}
```

#### Al superarla
Cada fila recibe su nombre propio, grabado en el vidrio. El orco las empuja, pero ya no se mezclan.

#### Imagen
- Filas de una tabla de récords de neón, cada una con una placa grabada a un costado (sin letras legibles); un orco de vidrio verde las empuja sin éxito.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base, en el lomo de Vatio.
- Gheco graba una placa con la cola.

### Micro-misión R02-N08-P3 · Solo los del récord

```meta
lugar: La tabla de récords
personajes: Vex, Gheco, Tomi
carta: filter y map | lista.filter(…).map(…) · primero se eligen, después se dibujan · la lista original no cambia
recompensa: xp 15, monedas 3
```

#### Escena
Tomi quiere una tabla chica, aparte, solo con los que pasaron los 100 puntos.

#### Gheco sugiere
`filter` y `map` se encadenan: primero se **eligen** los elementos y después se **dibujan**.

```tsx
{productos.filter((p) => p.stock > 0).map((p) => <li key={p.id}>{p.nombre}</li>)}
```

#### Desafío
Dibujá solo los jugadores con más de 100 puntos.

#### Pasos
1. Buscá `{jugadores.map(`.
2. Cambialo por `{jugadores.filter((j) => j.puntos > 100).map(`.
3. Tocá **Ejecutar**. Tienen que quedar Lía y Bru.

#### Estado
```
li
```

#### Código inicial
```tsx
type Jugador = { id: number; nombre: string; puntos: number };

const jugadores: Jugador[] = [
  { id: 1, nombre: 'Lía', puntos: 120 },
  { id: 2, nombre: 'Tomi', puntos: 95 },
  { id: 3, nombre: 'Bru', puntos: 210 },
];

export default function App() {
  return (
    <ul>
      {jugadores.map((j) => <li key={j.id}>{j.nombre}</li>)}
    </ul>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Lía
li: Bru
```

#### Solución
```tsx
type Jugador = { id: number; nombre: string; puntos: number };

const jugadores: Jugador[] = [
  { id: 1, nombre: 'Lía', puntos: 120 },
  { id: 2, nombre: 'Tomi', puntos: 95 },
  { id: 3, nombre: 'Bru', puntos: 210 },
];

export default function App() {
  return (
    <ul>
      {jugadores.filter((j) => j.puntos > 100).map((j) => <li key={j.id}>{j.nombre}</li>)}
    </ul>
  );
}
```

#### Al superarla
La tabla chica muestra a Lía y a Bru. Tomi resopla. —Mañana estoy ahí.

#### Imagen
- Una tabla de récords chica de neón dorado al lado de la grande, con dos filas encendidas (sin letras legibles).
- Tomi (chico de 11, flequillo, buzo cerrado con capucha) resopla, con los brazos cruzados.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base, en el lomo de Vatio; Gheco sobre la tabla chica.

### Micro-misión R02-N08-P4 · Quitar una fila

```meta
lugar: La tabla de récords
personajes: Vex, Gheco
carta: Quitar del estado | setLista(lista.filter((x) => x.id !== id)) · una lista nueva sin ese · nunca splice
recompensa: xp 15, monedas 3
```

#### Escena
Un jugador hizo trampa y hay que sacarlo de la tabla. Cada fila tiene una cruz, pero la cruz todavía no hace nada.

#### Gheco sugiere
Para **quitar** un elemento de una lista del estado, se arma una lista **nueva** sin ese elemento, con `filter`:

```tsx
setTareas(tareas.filter((t) => t.id !== id));
```

`!==` es «distinto de»: se quedan todos menos el del `id` que se quiere quitar.

#### Desafío
Completá la función `quitar`.

#### Pasos
1. Buscá el `___` adentro de `quitar`.
2. Cambialo por `setJugadores(jugadores.filter((j) => j.id !== id));`.
3. Tocá **Ejecutar**. La prueba quita a Tomi: tienen que quedar Lía y Bru.

#### Eventos
```
click li:nth-child(2) button
```

#### Estado
```
li #
li
```

#### Código inicial
```tsx
import { useState } from 'react';

type Jugador = { id: number; nombre: string };

export default function App() {
  const [jugadores, setJugadores] = useState<Jugador[]>([
    { id: 1, nombre: 'Lía' },
    { id: 2, nombre: 'Tomi' },
    { id: 3, nombre: 'Bru' },
  ]);

  function quitar(id: number) {
    ___
  }

  return (
    <ul>
      {jugadores.map((j) => (
        <li key={j.id}>
          {j.nombre} <button onClick={() => quitar(j.id)}>✖</button>
        </li>
      ))}
    </ul>
  );
}
```

#### Salida esperada
```
── Estado ──
li #: 2
li: Lía ✖
li: Bru ✖
```

#### Solución
```tsx
import { useState } from 'react';

type Jugador = { id: number; nombre: string };

export default function App() {
  const [jugadores, setJugadores] = useState<Jugador[]>([
    { id: 1, nombre: 'Lía' },
    { id: 2, nombre: 'Tomi' },
    { id: 3, nombre: 'Bru' },
  ]);

  function quitar(id: number) {
    setJugadores(jugadores.filter((j) => j.id !== id));
  }

  return (
    <ul>
      {jugadores.map((j) => (
        <li key={j.id}>
          {j.nombre} <button onClick={() => quitar(j.id)}>✖</button>
        </li>
      ))}
    </ul>
  );
}
```

#### Al superarla
La fila del tramposo se apaga y las otras suben un lugar. (Era Tomi, con una ficha trucha. Promete no hacerlo más.)

#### Imagen
- Una fila de la tabla de récords de neón apagándose, y las de abajo subiendo un lugar.
- Tomi (chico de 11, flequillo, buzo cerrado con capucha) avergonzado, con una ficha falsa en la mano.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base, en el lomo de Vatio; Gheco aprieta la cruz.

### Micro-misión R02-N08-P5 · El orco de las posiciones

```meta
lugar: Las máquinas del Arcade
personajes: Vex, Gheco
criatura: orc
carta: La posición no es una key | key={i} cruza el estado al borrar · key={x.id} lo deja en su fila · la posición solo para mostrar
recompensa: xp 15, monedas 4
```

#### Escena
Cada máquina tiene un contador de partidas, guardado en su propio estado. Al sacar la primera máquina, el contador de la segunda aparece con las partidas de la que se fue. El **orco** usó la posición como `key`.

#### Gheco sugiere
Con `key={i}` (la posición), React identifica cada fila por **su lugar**. Si se borra la primera, la que era segunda pasa a ser la primera, y React le da el **estado** de la que se fue.

Con `key={m.id}`, cada fila se identifica por **su dato**, y su estado se queda con ella.

#### Desafío
Cambiá la `key` de la posición al `id`.

#### Pasos
1. Tocá **Ejecutar**. La prueba juega dos partidas en la primera máquina y la saca: la que queda arriba muestra `2`, que no es suyo.
2. Cambiá `key={i}` por `key={m.id}` (y `(m, i)` por `(m)`).
3. Tocá **Ejecutar**. Las dos que quedan tienen que tener `0` partidas.

#### Eventos
```
click button "Jugar"
click button "Jugar"
click button "Sacar"
```

#### Estado
```
li
```

#### Código inicial
```tsx
import { useState } from 'react';

type Maquina = { id: number; nombre: string };

function Fila({ nombre, onSacar }: { nombre: string; onSacar: () => void }) {
  const [partidas, setPartidas] = useState(0);
  return (
    <li>
      {nombre}: {partidas}{' '}
      <button onClick={() => setPartidas(partidas + 1)}>Jugar</button>
      <button onClick={onSacar}>Sacar</button>
    </li>
  );
}

export default function App() {
  const [maquinas, setMaquinas] = useState<Maquina[]>([
    { id: 1, nombre: 'Baile' },
    { id: 2, nombre: 'Naves' },
    { id: 3, nombre: 'Laberinto' },
  ]);
  return (
    <ul>
      {maquinas.map((m, i) => (
        <Fila key={i} nombre={m.nombre} onSacar={() => setMaquinas(maquinas.filter((x) => x.id !== m.id))} />
      ))}
    </ul>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Naves: 0 JugarSacar
li: Laberinto: 0 JugarSacar
```

#### Solución
```tsx
import { useState } from 'react';

type Maquina = { id: number; nombre: string };

function Fila({ nombre, onSacar }: { nombre: string; onSacar: () => void }) {
  const [partidas, setPartidas] = useState(0);
  return (
    <li>
      {nombre}: {partidas}{' '}
      <button onClick={() => setPartidas(partidas + 1)}>Jugar</button>
      <button onClick={onSacar}>Sacar</button>
    </li>
  );
}

export default function App() {
  const [maquinas, setMaquinas] = useState<Maquina[]>([
    { id: 1, nombre: 'Baile' },
    { id: 2, nombre: 'Naves' },
    { id: 3, nombre: 'Laberinto' },
  ]);
  return (
    <ul>
      {maquinas.map((m) => (
        <Fila key={m.id} nombre={m.nombre} onSacar={() => setMaquinas(maquinas.filter((x) => x.id !== m.id))} />
      ))}
    </ul>
  );
}
```

#### Al superarla
Cada máquina se queda con sus partidas. El orco, confundido, se choca con la máquina de naves y se va. Gheco encuentra un **prisma** debajo de la máquina que sacaron.

#### Imagen
- Una fila de máquinas de arcade de neón; una se retira por una puerta y las otras conservan sus contadores (sin legibles).
- Un orco de vidrio verde choca contra una máquina y se tambalea.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base, en el lomo de Vatio; Gheco con un prisma chiquito.

### Micro-misión R02-N08-P6 · La tabla ordenada

```meta
lugar: La tabla de récords
personajes: Vex, Gheco, Lía, Tomi, Bru
carta: Ordenar sin tocar | lista.toSorted((a, b) => b.puntos - a.puntos) · una lista nueva · el puesto es i + 1, la key es el id
recompensa: xp 20, oro 15
```

#### Escena
La tabla de récords tiene que quedar ordenada de mayor a menor, con el puesto adelante. Y esta vez sin que el orco mezcle nada.

#### Gheco sugiere
`toSorted` devuelve una lista **nueva** ordenada, sin tocar la original (`sort` cambiaría la del estado):

```tsx
const ordenados = lista.toSorted((a, b) => b.puntos - a.puntos);
```

La función compara dos elementos: `b.puntos - a.puntos` deja primero al de más puntos.

El **puesto** sale de la posición: `map` le pasa a la función un segundo dato, `i`, que es la posición **desde 0**, así que el puesto es `i + 1`. La **`key`** sigue siendo el `id`. `<ol>` es una lista **numerada**, como `<ul>` pero con números.

#### Desafío
Ordená los jugadores y mostrá su puesto.

#### Pasos
1. Cambiá `const ordenados = ___;` por `const ordenados = jugadores.toSorted((a, b) => b.puntos - a.puntos);`.
2. En el `<li>`, cambiá el `___` por `{i + 1}.`.
3. Tocá **Ejecutar**. Tiene que quedar Bru primero, Lía segunda y Tomi tercero.

#### Estado
```
li
```

#### Código inicial
```tsx
type Jugador = { id: number; nombre: string; puntos: number };

const jugadores: Jugador[] = [
  { id: 1, nombre: 'Lía', puntos: 120 },
  { id: 2, nombre: 'Tomi', puntos: 95 },
  { id: 3, nombre: 'Bru', puntos: 210 },
];

export default function App() {
  const ordenados = ___;
  return (
    <ol>
      {ordenados.map((j, i) => (
        <li key={j.id}>___ {j.nombre}: {j.puntos}</li>
      ))}
    </ol>
  );
}
```

#### Salida esperada
```
── Estado ──
li: 1. Bru: 210
li: 2. Lía: 120
li: 3. Tomi: 95
```

#### Solución
```tsx
type Jugador = { id: number; nombre: string; puntos: number };

const jugadores: Jugador[] = [
  { id: 1, nombre: 'Lía', puntos: 120 },
  { id: 2, nombre: 'Tomi', puntos: 95 },
  { id: 3, nombre: 'Bru', puntos: 210 },
];

export default function App() {
  const ordenados = jugadores.toSorted((a, b) => b.puntos - a.puntos);
  return (
    <ol>
      {ordenados.map((j, i) => (
        <li key={j.id}>{i + 1}. {j.nombre}: {j.puntos}</li>
      ))}
    </ol>
  );
}
```

#### Al superarla
La tabla se ordena sola, con Bru arriba de todo. Bru grita tan fuerte que la música del Arcade se corta un segundo. Los tres chicos levantan a Vatio (y a Vex, de paso) en andas.

#### Imagen
- La tabla de récords de neón ordenada, con la primera fila dorada y brillante (sin letras legibles).
- Bru (nene de 8, rulos, campera amarilla cerrada) grita de alegría; Lía y Tomi levantan a Vatio, que lleva en el lomo la base con la cabeza de Vex.
- Gheco salta de fila en fila.

## R02-N09 · Formularios

```meta
tipo: tema
padre: R02-N08
precio: 10
criatura: goblin
temas: react.formularios
usa: react.estado, react.eventos, react.listas
```

### Crónica

La señora Lumen no da abasto con los pedidos de prismas. La gente le grita desde la pasarela: tres chicos, uno grande, ¡con moño!, para mañana. Ella anota en papelitos que se le vuelan.

—Necesito un **formulario** —le dice a Vex—. Un cartel donde cada uno escriba su pedido, y que no me deje pasar los pedidos mal hechos. La última vez alguien pidió *menos dos* prismas. Fue un **goblin**, seguro.

### Objetivos

- Enviar un formulario con `onSubmit` y `preventDefault`.
- Manejar campos de texto, número, listas desplegables (`select`) y casillas (`checkbox`) **controlados**.
- Guardar todo el formulario en **un objeto** del estado, con una sola función para cambiarlo.
- **Validar** antes de aceptar y mostrar los errores.
- Calcular cosas a partir del formulario **sin** guardarlas en el estado.

### Antes de empezar

- R02-N06: `onChange` y `e.target.value`.
- Los formularios de HTML (`<form>`, `<select>`, `<input type="checkbox">`) están en los Talleres, R03. En la Feria, R02-N04 (*Teclado y formularios*), se ve el envío con JavaScript.

### Explicación

#### Enviar: `onSubmit` y `preventDefault`
```tsx
function enviar(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  setEnviado(true);
}

<form onSubmit={enviar}>
  …
  <button>Pedir</button>
</form>
```
- `onSubmit` se dispara al tocar el botón **o** al apretar Enter en un campo.
- El navegador, al enviar, **recarga la página**. `e.preventDefault()` lo evita: de lo que pasa se encarga React.
- `FormEvent` se importa con `import type { FormEvent } from 'react'`.

#### Campos controlados
Cada campo muestra lo que dice el estado y avisa cuando cambia:
| Campo | Muestra | Lee |
|---|---|---|
| texto, número | `value={x}` | `e.target.value` (siempre un **texto**) |
| `<select>` | `value={x}` | `e.target.value` |
| casilla | `checked={x}` | `e.target.checked` (un booleano) |

Un `<input type="number">` también devuelve un texto: `'3'`. Para hacer cuentas, `Number(e.target.value)`.

#### Todo el formulario en un objeto
Con muchos campos, conviene **un** estado con todo, y **una** función que cambie la parte que corresponde:
```tsx
const [pedido, setPedido] = useState({ nombre: '', cantidad: 1 });

function cambiar(campo: keyof typeof pedido, valor: string | number) {
  setPedido({ ...pedido, [campo]: valor });
}
```
`[campo]` entre corchetes usa **el valor** de `campo` como nombre de la propiedad: si `campo` es `'nombre'`, es como escribir `nombre: valor`. `keyof typeof pedido` es el tipo «uno de los nombres de las propiedades de `pedido`».

#### Validar
Una función aparte revisa el formulario y devuelve los errores. Los errores **no se guardan** en el estado: se **calculan** en cada dibujo, a partir del formulario. Se muestran recién después del primer intento de enviar, para no retar a nadie antes de tiempo.

### Código de ejemplo

```tsx
import { useState } from 'react';
import type { FormEvent } from 'react';

type Pedido = { nombre: string; cantidad: number; tamano: string; moño: boolean };

function errores(p: Pedido): string[] {
  const lista: string[] = [];
  if (p.nombre.trim() === '') lista.push('Falta el nombre.');
  if (p.cantidad < 1) lista.push('La cantidad tiene que ser 1 o más.');
  return lista;
}

export default function Pedidos() {
  const [pedido, setPedido] = useState<Pedido>({ nombre: '', cantidad: 1, tamano: 'chico', moño: false });
  const [intento, setIntento] = useState(false);
  const [listo, setListo] = useState(false);
  const problemas = errores(pedido);

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIntento(true);
    if (problemas.length === 0) setListo(true);
  }

  if (listo) return <p>¡Pedido de {pedido.nombre} anotado!</p>;

  return (
    <form onSubmit={enviar}>
      <input value={pedido.nombre} onChange={(e) => setPedido({ ...pedido, nombre: e.target.value })} />
      <input type="number" value={pedido.cantidad} onChange={(e) => setPedido({ ...pedido, cantidad: Number(e.target.value) })} />
      <select value={pedido.tamano} onChange={(e) => setPedido({ ...pedido, tamano: e.target.value })}>
        <option value="chico">Chico</option>
        <option value="grande">Grande</option>
      </select>
      <label>
        <input type="checkbox" checked={pedido.moño} onChange={(e) => setPedido({ ...pedido, moño: e.target.checked })} />
        Con moño
      </label>
      {intento && problemas.map((p) => <p key={p}>{p}</p>)}
      <button>Pedir</button>
    </form>
  );
}
```

Tocá **Ejecutar** y probá enviar vacío: aparecen los errores. Completalo y enviá de nuevo.

### ¿Para qué sirve?

Registrarse, comprar, buscar, comentar: casi todo lo que se carga en una app pasa por un formulario. Controlado por React, sabés en todo momento qué tiene cada campo, y podés validar, calcular y mostrar errores mientras se escribe.

### Errores habituales

**Ogro: la página se recarga al enviar.** Faltó `e.preventDefault()`. (En la caja no se recarga nada, pero en tu compu sí, y se pierde todo.)

**Goblin: el número que es un texto.** `e.target.value` siempre es un texto. `'2' + 1` da `'21'`. Pasalo con `Number(…)`.

**Ogro: el campo que no deja escribir.** `value={x}` sin `onChange`: React lo deja fijo. Lo avisa en las notas.

**Ogro: la casilla con `value`.** Una casilla se controla con `checked` y se lee con `e.target.checked`, no con `value`.

### Referencias

- [Componentes de formulario: `<input>`](https://es.react.dev/reference/react-dom/components/input) (en castellano), con los campos controlados.

### Micro-misión R02-N09-P1 · El primer pedido

```meta
lugar: El puesto de la señora Lumen
personajes: Vex, Gheco, la señora Lumen
carta: onSubmit | <form onSubmit={enviar}> · e.preventDefault() evita que se recargue · el botón o Enter envían
recompensa: xp 10, oro 10
```

#### Escena
La señora Lumen tiene un cartel con un campo y un botón **Pedir**. Pero cuando alguien pide, no pasa nada.

#### Gheco sugiere
Un formulario se envía con **`onSubmit`**, en la etiqueta `<form>`:

```tsx
function enviar(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  // …
}

<form onSubmit={enviar}>
```

`e.preventDefault()` («evitar lo de siempre») evita que el navegador recargue la página. El botón de adentro del formulario lo envía, y también Enter en el campo.

`FormEvent<HTMLFormElement>` es el tipo del evento: un envío de un `<form>`. `FormEvent` se trae con `import type { FormEvent } from 'react'`.

#### Desafío
Conectá la función `enviar` al formulario.

#### Pasos
1. Buscá `<form onSubmit={___}>`.
2. Cambiá el `___` por `enviar`.
3. Tocá **Ejecutar**. La prueba escribe `prisma grande` y envía: tiene que decir `Pedido: prisma grande`.

#### Eventos
```
escribir #producto prisma grande
enviar form
```

#### Estado
```
p
```

#### Código inicial
```tsx
import { useState } from 'react';
import type { FormEvent } from 'react';

export default function App() {
  const [producto, setProducto] = useState('');
  const [pedido, setPedido] = useState('');

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPedido(producto);
  }

  return (
    <form onSubmit={___}>
      <input id="producto" value={producto} onChange={(e) => setProducto(e.target.value)} />
      <button>Pedir</button>
      <p>Pedido: {pedido}</p>
    </form>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Pedido: prisma grande
```

#### Solución
```tsx
import { useState } from 'react';
import type { FormEvent } from 'react';

export default function App() {
  const [producto, setProducto] = useState('');
  const [pedido, setPedido] = useState('');

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPedido(producto);
  }

  return (
    <form onSubmit={enviar}>
      <input id="producto" value={producto} onChange={(e) => setProducto(e.target.value)} />
      <button>Pedir</button>
      <p>Pedido: {pedido}</p>
    </form>
  );
}
```

#### Al superarla
El primer pedido aparece en el cartel, ordenado. La señora Lumen tira a la basura un montón de papelitos. —Qué alivio.

#### Imagen
- El puesto de vidrio de la señora Lumen en una pasarela de luz, con un cartel-formulario encendido (sin letras legibles) y papelitos volando hacia un tacho.
- La señora Lumen (mujer mayor, pelo blanco recogido, anteojos de prisma, chal violeta cerrado, delantal con prismas) suspira aliviada.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base, en el lomo de Vatio; Gheco sobre el cartel.

### Micro-misión R02-N09-P2 · El tamaño del prisma

```meta
lugar: El puesto de la señora Lumen
personajes: Vex, Gheco
carta: select controlado | <select value={x} onChange={(e) => setX(e.target.value)}> · cada <option> con su value · igual que un campo de texto
recompensa: xp 10, oro 10
```

#### Escena
Los prismas vienen en tres tamaños. La señora Lumen quiere una lista desplegable, para que nadie invente tamaños que no existen.

#### Gheco sugiere
Un `<select>` es una lista desplegable, y cada `<option>`, una opción. Se **controla** igual que un campo de texto (lo que muestra sale del estado): `value` desde el estado y `onChange` para guardar:

```tsx
<select value={sabor} onChange={(e) => setSabor(e.target.value)}>
  <option value="menta">Menta</option>
  <option value="frutilla">Frutilla</option>
</select>
```

`e.target.value` es el `value` de la opción elegida.

#### Desafío
Completá el `onChange` del `<select>`.

#### Pasos
1. Buscá `onChange={___}` en el `<select>`.
2. Cambiá el `___` por `(e) => setTamano(e.target.value)`.
3. Tocá **Ejecutar**. La prueba elige `grande`: tiene que decir `Tamaño: grande`.

#### Eventos
```
elegir #tamano grande
```

#### Estado
```
p
#tamano @value
```

#### Código inicial
```tsx
import { useState } from 'react';

export default function App() {
  const [tamano, setTamano] = useState('chico');
  return (
    <main>
      <select id="tamano" value={tamano} onChange={___}>
        <option value="chico">Chico</option>
        <option value="mediano">Mediano</option>
        <option value="grande">Grande</option>
      </select>
      <p>Tamaño: {tamano}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Tamaño: grande
#tamano @value: grande
```

#### Solución
```tsx
import { useState } from 'react';

export default function App() {
  const [tamano, setTamano] = useState('chico');
  return (
    <main>
      <select id="tamano" value={tamano} onChange={(e) => setTamano(e.target.value)}>
        <option value="chico">Chico</option>
        <option value="mediano">Mediano</option>
        <option value="grande">Grande</option>
      </select>
      <p>Tamaño: {tamano}</p>
    </main>
  );
}
```

#### Al superarla
La lista despliega los tres tamaños, cada uno con un prisma dibujado al lado. Nadie más va a pedir uno *gigantesco*.

#### Imagen
- Una lista desplegable de luz con tres opciones, cada una con un prisma de distinto tamaño dibujado (sin letras legibles).
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base, en el lomo de Vatio, eligiendo.
- Gheco sentado en el prisma más grande.

### Micro-misión R02-N09-P3 · Con moño

```meta
lugar: El puesto de la señora Lumen
personajes: Vex, Gheco, la señora Lumen
carta: Casilla | checked={x} · onChange={(e) => setX(e.target.checked)} · checked es un booleano, no value
recompensa: xp 15, monedas 3
```

#### Escena
—¡Con moño! —grita alguien desde la pasarela. La señora Lumen quiere una casilla para marcar los pedidos de regalo.

#### Gheco sugiere
Una casilla (`type="checkbox"`) no se controla con `value`, sino con **`checked`**, y se lee con **`e.target.checked`** (que es `true` o `false`):

```tsx
<input type="checkbox" checked={acepto} onChange={(e) => setAcepto(e.target.checked)} />
```

#### Desafío
Completá la casilla del moño.

#### Pasos
1. Cambiá `checked={___}` por `checked={mono}`.
2. Cambiá `onChange={___}` por `onChange={(e) => setMono(e.target.checked)}`.
3. Tocá **Ejecutar**. La prueba la marca: tiene que decir `Para regalo: sí`.

#### Eventos
```
marcar #mono
```

#### Estado
```
p
#mono @checked
```

#### Código inicial
```tsx
import { useState } from 'react';

export default function App() {
  const [mono, setMono] = useState(false);
  return (
    <main>
      <label>
        <input id="mono" type="checkbox" checked={___} onChange={___} />
        Con moño
      </label>
      <p>Para regalo: {mono ? 'sí' : 'no'}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Para regalo: sí
#mono @checked: sí
```

#### Solución
```tsx
import { useState } from 'react';

export default function App() {
  const [mono, setMono] = useState(false);
  return (
    <main>
      <label>
        <input id="mono" type="checkbox" checked={mono} onChange={(e) => setMono(e.target.checked)} />
        Con moño
      </label>
      <p>Para regalo: {mono ? 'sí' : 'no'}</p>
    </main>
  );
}
```

#### Al superarla
La casilla se marca con un moñito de luz. La señora Lumen envuelve un prisma con una cinta violeta, por las dudas.

#### Imagen
- Una casilla de luz marcada con un moñito, en el cartel del puesto; un prisma envuelto con una cinta violeta sobre el mostrador.
- La señora Lumen (mujer mayor, pelo blanco recogido, anteojos de prisma, chal violeta cerrado) ata la cinta.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base, en el lomo de Vatio; Gheco con la cinta.

### Micro-misión R02-N09-P4 · Todo en una ficha

```meta
lugar: El puesto de la señora Lumen
personajes: Vex, Gheco
carta: Un objeto para el formulario | useState({ nombre: '', cantidad: 1 }) · setPedido({ ...pedido, nombre: … }) · un campo, una parte
recompensa: xp 15, monedas 3
```

#### Escena
Con tantos campos, Vex tiene un estado por cada uno, y se marea. Gheco le propone juntar todo en **una sola** ficha.

#### Gheco sugiere
Con varios campos, conviene un **objeto** en el estado, y cambiar solo la parte que corresponde, con una copia:

```tsx
const [form, setForm] = useState({ nombre: '', edad: 0 });

onChange={(e) => setForm({ ...form, nombre: e.target.value })}
```

Un `<input type="number">` también devuelve un texto: para guardarlo como número, `Number(e.target.value)` lo convierte (`Number('3')` da `3`).

#### Desafío
Completá los dos `onChange`: el del nombre y el de la cantidad.

#### Pasos
1. En el campo del nombre, cambiá el `___` por `(e) => setPedido({ ...pedido, nombre: e.target.value })`.
2. En el de la cantidad, cambiá el `___` por `(e) => setPedido({ ...pedido, cantidad: Number(e.target.value) })`.
3. Tocá **Ejecutar**. La prueba escribe `Ohm` y `4`: tiene que decir `Ohm pide 4`.

#### Eventos
```
escribir #nombre Ohm
escribir #cantidad 4
```

#### Estado
```
p
```

#### Código inicial
```tsx
import { useState } from 'react';

type Pedido = { nombre: string; cantidad: number };

export default function App() {
  const [pedido, setPedido] = useState<Pedido>({ nombre: '', cantidad: 1 });
  return (
    <main>
      <input id="nombre" value={pedido.nombre} onChange={___} />
      <input id="cantidad" type="number" value={pedido.cantidad} onChange={___} />
      <p>{pedido.nombre} pide {pedido.cantidad}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Ohm pide 4
```

#### Solución
```tsx
import { useState } from 'react';

type Pedido = { nombre: string; cantidad: number };

export default function App() {
  const [pedido, setPedido] = useState<Pedido>({ nombre: '', cantidad: 1 });
  return (
    <main>
      <input id="nombre" value={pedido.nombre} onChange={(e) => setPedido({ ...pedido, nombre: e.target.value })} />
      <input id="cantidad" type="number" value={pedido.cantidad} onChange={(e) => setPedido({ ...pedido, cantidad: Number(e.target.value) })} />
      <p>{pedido.nombre} pide {pedido.cantidad}</p>
    </main>
  );
}
```

#### Al superarla
El pedido de Ohm aparece entero en la ficha: cuatro prismas, para iluminar la Aduana de noche. —Ese viejo —se ríe la señora Lumen—. Siempre pide de a cuatro.

#### Imagen
- Una ficha de pedido de luz con dos campos completos (sin letras legibles), sobre el mostrador del puesto.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base, en el lomo de Vatio.
- Al fondo, en la pasarela, Ohm (robot viejo y bajito de latón gastado, un ojo ámbar, ruedas, escoba de luz) saluda con la escoba; Gheco sobre la ficha.

### Micro-misión R02-N09-P5 · El goblin de los menos dos

```meta
lugar: El puesto de la señora Lumen
personajes: Vex, Gheco, la señora Lumen
criatura: goblin
carta: Validar | una función devuelve los errores · se calculan, no se guardan · se muestran después del primer intento
recompensa: xp 15, monedas 4
```

#### Escena
Un **goblin** se acerca al puesto y pide *menos dos* prismas, sin nombre. El formulario lo acepta. La señora Lumen frunce el ceño por arriba de sus anteojos.

#### Gheco sugiere
Antes de aceptar, el formulario se **valida**: una función revisa el pedido y devuelve la lista de problemas.

```tsx
function errores(p: Pedido): string[] {
  const lista: string[] = [];
  if (p.nombre.trim() === '') lista.push('Falta el nombre.');
  return lista;
}
```

- `trim()` le saca los espacios del principio y del final a un texto: `'  '.trim()` da `''`, un texto vacío.
- `push(…)` agrega un elemento al final de una lista.

Los errores **no se guardan** en el estado: se **calculan** en cada dibujo. Al enviar, si la lista está vacía, se acepta.

#### Desafío
Agregá la regla de la cantidad: si es menor que 1, el error `La cantidad tiene que ser 1 o más.`.

#### Pasos
1. Buscá el comentario `// la regla de la cantidad`.
2. Cambialo por `if (p.cantidad < 1) lista.push('La cantidad tiene que ser 1 o más.');`.
3. Tocá **Ejecutar**. La prueba pide `-2` sin nombre: tienen que salir los dos errores, y el pedido no se acepta.

#### Eventos
```
escribir #cantidad -2
enviar form
```

#### Estado
```
.error
.aceptado #
```

#### Código inicial
```tsx
import { useState } from 'react';
import type { FormEvent } from 'react';

type Pedido = { nombre: string; cantidad: number };

function errores(p: Pedido): string[] {
  const lista: string[] = [];
  if (p.nombre.trim() === '') lista.push('Falta el nombre.');
  // la regla de la cantidad
  return lista;
}

export default function App() {
  const [pedido, setPedido] = useState<Pedido>({ nombre: '', cantidad: 1 });
  const [intento, setIntento] = useState(false);
  const [aceptado, setAceptado] = useState(false);
  const problemas = errores(pedido);

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIntento(true);
    if (problemas.length === 0) setAceptado(true);
  }

  return (
    <form onSubmit={enviar}>
      <input id="nombre" value={pedido.nombre} onChange={(e) => setPedido({ ...pedido, nombre: e.target.value })} />
      <input id="cantidad" type="number" value={pedido.cantidad} onChange={(e) => setPedido({ ...pedido, cantidad: Number(e.target.value) })} />
      {intento && problemas.map((p) => <p key={p} className="error">{p}</p>)}
      {aceptado && <p className="aceptado">¡Pedido aceptado!</p>}
      <button>Pedir</button>
    </form>
  );
}
```

#### Salida esperada
```
── Estado ──
.error: Falta el nombre.
.error: La cantidad tiene que ser 1 o más.
.aceptado #: 0
```

#### Solución
```tsx
import { useState } from 'react';
import type { FormEvent } from 'react';

type Pedido = { nombre: string; cantidad: number };

function errores(p: Pedido): string[] {
  const lista: string[] = [];
  if (p.nombre.trim() === '') lista.push('Falta el nombre.');
  if (p.cantidad < 1) lista.push('La cantidad tiene que ser 1 o más.');
  return lista;
}

export default function App() {
  const [pedido, setPedido] = useState<Pedido>({ nombre: '', cantidad: 1 });
  const [intento, setIntento] = useState(false);
  const [aceptado, setAceptado] = useState(false);
  const problemas = errores(pedido);

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIntento(true);
    if (problemas.length === 0) setAceptado(true);
  }

  return (
    <form onSubmit={enviar}>
      <input id="nombre" value={pedido.nombre} onChange={(e) => setPedido({ ...pedido, nombre: e.target.value })} />
      <input id="cantidad" type="number" value={pedido.cantidad} onChange={(e) => setPedido({ ...pedido, cantidad: Number(e.target.value) })} />
      {intento && problemas.map((p) => <p key={p} className="error">{p}</p>)}
      {aceptado && <p className="aceptado">¡Pedido aceptado!</p>}
      <button>Pedir</button>
    </form>
  );
}
```

#### Al superarla
El formulario rechaza el pedido del goblin con dos carteles rojos. El goblin se rasca la cabeza y se va. La señora Lumen le da a Vex un **prisma** del estante de arriba, el de los buenos.

#### Imagen
- El cartel-formulario del puesto con dos avisos rojos encendidos (sin letras legibles); un goblin de dedos de vidrio se rasca la cabeza.
- La señora Lumen (mujer mayor, pelo blanco recogido, anteojos de prisma, chal violeta cerrado) le da un prisma brillante a Vex.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base, en el lomo de Vatio; Gheco señala los avisos.

### Micro-misión R02-N09-P6 · La cuenta en vivo

```meta
lugar: El puesto de la señora Lumen
personajes: Vex, Gheco, la señora Lumen
carta: Calcular, no guardar | const total = precio * cantidad · se calcula en cada dibujo · si sale de otros datos, no es estado
recompensa: xp 20, oro 15
```

#### Escena
—¿Y cuánto le cobro? —pregunta la señora Lumen. Quiere que el formulario muestre el total **mientras** la gente elige, sin tocar ningún botón.

#### Gheco sugiere
El total sale del tamaño y de la cantidad: **no es estado**. Se **calcula** en cada dibujo, con una constante:

```tsx
const total = PRECIOS[tamano] * cantidad;
```

Cada vez que cambia el tamaño o la cantidad, React vuelve a dibujar y el total se recalcula solo. Si lo guardaras en otro estado, tendrías que acordarte de actualizarlo cada vez (y alguna te olvidarías).

`PRECIOS` es un objeto con el precio de cada tamaño: `PRECIOS['grande']` es `5`. Su tipo, `Record<Tamano, number>`, quiere decir «un número para cada `Tamano`».

En el `onChange` aparece `as Tamano`: el `<select>` da un texto cualquiera, y `as` le asegura al compilador que es uno de los tamaños (las opciones del `<select>` son solo esas).

#### Desafío
Calculá el total.

#### Pasos
1. Buscá `const total = ___;`.
2. Cambiá el `___` por `PRECIOS[tamano] * cantidad`.
3. Tocá **Ejecutar**. La prueba elige `grande` y `3`: tiene que decir `Total: 15 monedas`.

#### Eventos
```
elegir #tamano grande
escribir #cantidad 3
```

#### Estado
```
p
```

#### Código inicial
```tsx
import { useState } from 'react';

type Tamano = 'chico' | 'grande';

const PRECIOS: Record<Tamano, number> = { chico: 2, grande: 5 };

export default function App() {
  const [tamano, setTamano] = useState<Tamano>('chico');
  const [cantidad, setCantidad] = useState(1);
  const total = ___;

  return (
    <main>
      <select id="tamano" value={tamano} onChange={(e) => setTamano(e.target.value as Tamano)}>
        <option value="chico">Chico</option>
        <option value="grande">Grande</option>
      </select>
      <input id="cantidad" type="number" value={cantidad} onChange={(e) => setCantidad(Number(e.target.value))} />
      <p>Total: {total} monedas</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Total: 15 monedas
```

#### Solución
```tsx
import { useState } from 'react';

type Tamano = 'chico' | 'grande';

const PRECIOS: Record<Tamano, number> = { chico: 2, grande: 5 };

export default function App() {
  const [tamano, setTamano] = useState<Tamano>('chico');
  const [cantidad, setCantidad] = useState(1);
  const total = PRECIOS[tamano] * cantidad;

  return (
    <main>
      <select id="tamano" value={tamano} onChange={(e) => setTamano(e.target.value as Tamano)}>
        <option value="chico">Chico</option>
        <option value="grande">Grande</option>
      </select>
      <input id="cantidad" type="number" value={cantidad} onChange={(e) => setCantidad(Number(e.target.value))} />
      <p>Total: {total} monedas</p>
    </main>
  );
}
```

#### Al superarla
El total cambia solo mientras Vex prueba tamaños y cantidades. La señora Lumen aplaude, despacito. —Querida, cuando tengas manos, te contrato.

> `Record<Tamano, number>` es un tipo de TypeScript: un objeto con una propiedad por cada opción de `Tamano`, todas `number`. Y `e.target.value as Tamano` le dice al compilador «confiá: es una de las opciones» (las opciones del `select` son justo esas). Los dos están en el Mirador, R03-N04 y R01-N03.

#### Imagen
- El cartel-formulario del puesto con un número grande que cambia (sin legibles), y prismas de dos tamaños en el mostrador.
- La señora Lumen (mujer mayor, pelo blanco recogido, anteojos de prisma, chal violeta cerrado) aplaude despacito.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base, en el lomo de Vatio; Gheco hace la cuenta con las patas.

## R02-N10 · Estilos: CSS, CSS Modules y Tailwind

```meta
tipo: tema
padre: R02-N09
precio: 10
criatura: ogre
temas: react.estilos
usa: react.componentes, react.estado, css.selectores
```

### Crónica

Flux vuelve corriendo al taller, con la cara roja. —¡Desastre! Hice un botón naranja para el Arcade y ahora **todos** los botones de la ciudad son naranjas. Hasta el de la señora Lumen.

Detrás de él, desde la puerta, alguien se ríe bajito. Es una mujer con un delantal manchado de pintura de vitral y las manos llenas de anillos de colores: **Tesela**, la Vitralista de los Talleres de abajo. —Subí a ver qué hacían con mis vidrios —dice—. Y veo que tienen el mismo problema que tenía yo: los estilos se **pisan**.

### Objetivos

- Darle estilo a una pieza con un `.css` y `className`.
- Saber por qué un `.css` importado es **para toda la página**, y cuándo choca.
- Usar **CSS Modules** para que cada pieza tenga sus propias clases.
- Elegir clases según el estado.
- Usar estilos **en línea** (`style={{ … }}`) para lo que se calcula.
- Usar **Tailwind** en una pieza de React.

### Antes de empezar

- R02-N07: la clase según el estado.
- CSS (selectores, colores, `opacity`, `transition`) y **Tailwind** están en los Talleres (el curso de HTML y CSS). Acá se ve cómo se conectan con React.

### Explicación

#### Un `.css` para la pieza
```tsx
import './Boton.css';

export default function Boton() {
  return <button className="boton">Jugar</button>;
}
```
`import './Boton.css'` agrega esos estilos a la página. **Ojo:** a **toda** la página. Si otra pieza también tiene una clase `boton`, las dos reglas se pisan: la última que se cargó gana. Es lo que le pasó a Flux.

#### CSS Modules: clases propias
Si el archivo se llama `Boton.module.css`, sus clases son **solo de esa pieza**:
```tsx
import estilos from './Boton.module.css';

<button className={estilos.boton}>Jugar</button>
```
- `estilos` es un objeto con las clases del archivo.
- `estilos.boton` es un nombre **nuevo** que inventa la herramienta (en Vite, algo como `_boton_x7f2a`; acá, en la caja, `boton__Boton`). Así no choca con ningún otro `boton`.

#### Clases según el estado
```tsx
<p className={encendido ? estilos.on : estilos.off}>…</p>
```
Para sumar varias: `` className={`${estilos.boton} ${activo ? estilos.activo : ''}`} ``.

#### Estilos en línea: para lo que se calcula
```tsx
<div style={{ opacity: energia / 100 }} />
```
`style` recibe un **objeto** (las llaves dobles: las de «va código» y las del objeto). Las propiedades van en *camelCase*: `backgroundColor`, no `background-color`. Úsalo para valores que salen de una cuenta; lo demás, mejor en el `.css`.

#### Tailwind
Con Tailwind, las clases ya traen el estilo: `text-cyan-400` (texto cian), `font-bold` (negrita), `p-4` (relleno). En un proyecto de Vite se instala con `npm install tailwindcss @tailwindcss/vite`, se suma el plugin en `vite.config.ts` y se importa en el `.css` principal:
```css
@import "tailwindcss";
```
En la caja de Prismalia funciona igual: si un `.css` dice `@import "tailwindcss";`, se generan las clases que usa tu código. Las clases se eligen con el estado igual que cualquier otra.

### Código de ejemplo

`Boton.module.css`
```css
.boton { background: #1a1030; color: #e0d4ff; border: 2px solid #7c3aed; padding: 6px 14px; border-radius: 8px; }
.encendido { border-color: #22d3ee; color: #22d3ee; }
```

`App.tsx`
```tsx
import { useState } from 'react';
import estilos from './Boton.module.css';

export default function App() {
  const [encendido, setEncendido] = useState(false);
  const [energia, setEnergia] = useState(20);
  return (
    <main>
      <button
        className={`${estilos.boton} ${encendido ? estilos.encendido : ''}`}
        onClick={() => setEncendido(!encendido)}
      >
        {encendido ? 'Encendido' : 'Apagado'}
      </button>
      <div style={{ width: 120, height: 12, background: '#22d3ee', opacity: energia / 100 }} />
      <button onClick={() => setEnergia(Math.min(100, energia + 20))}>Cargar</button>
    </main>
  );
}
```

Tocá **Ejecutar**, encendé el botón y cargá la barra: el borde cambia de clase y la barra se vuelve más opaca.

### ¿Para qué sirve?

Una app de verdad tiene cientos de piezas, y cada una con sus estilos. Si todos los estilos fueran de toda la página, cada cambio rompería algo en otra parte. CSS Modules y Tailwind son las dos formas más usadas de que cada pieza tenga lo suyo.

### Errores habituales

**Ogro: los estilos que se pisan.** Dos `.css` con la misma clase: gana el último. Usá CSS Modules, o nombres de clase más específicos.

**Goblin: `class` o el nombre de la clase como texto.** Con CSS Modules, `className="boton"` no encuentra nada (la clase se llama distinto). Usá `className={estilos.boton}`.

**Goblin: `style` con un texto.** `style="color: red"` no compila: `style` recibe un objeto, `style={{ color: 'red' }}`.

**Ogro: la propiedad con guion.** `style={{ background-color: … }}` no compila. En *camelCase*: `backgroundColor`.

### Referencias

- [Añadir estilos](https://es.react.dev/learn#adding-styles) (en castellano), en el inicio rápido de React.
- [CSS Modules en Vite](https://vite.dev/guide/features#css-modules) y [Tailwind con Vite](https://tailwindcss.com/docs/installation/using-vite) (en inglés).

### Micro-misión R02-N10-P1 · El cartel con estilo

```meta
lugar: Los Talleres de Piezas
personajes: Vex, Gheco, Flux
carta: Un .css para la pieza | import './Cartel.css' · className="titulo" · el estilo es para toda la página
recompensa: xp 10, oro 10
```

#### Escena
Flux tiene el estilo de un cartel en su archivo, `Cartel.css`, pero el cartel sale gris. Nadie lo importó.

#### Gheco sugiere
Un `.css` se suma a la página con un `import`, sin nombre:

```tsx
import './Cartel.css';
```

Después, las etiquetas usan sus clases con `className`. El archivo está en el tablero, en **Archivos**.

#### Desafío
Importá el `.css` del cartel.

#### Pasos
1. En la primera línea, cambiá el comentario por `import './Cartel.css';`.
2. Tocá **Ejecutar**. El título tiene que ser cian: `rgb(34, 211, 238)`.

#### Archivos
Cartel.css
```css
.titulo { color: rgb(34, 211, 238); font-weight: bold; }
```

#### Estado
```
estilo h1 { color }
```

#### Código inicial
```tsx
// falta el estilo

export default function App() {
  return <h1 className="titulo">Taller de Flux</h1>;
}
```

#### Salida esperada
```
── Estado ──
estilo h1 { color }: rgb(34, 211, 238)
```

#### Solución
```tsx
import './Cartel.css';

export default function App() {
  return <h1 className="titulo">Taller de Flux</h1>;
}
```

#### Al superarla
El título del cartel se enciende cian. Flux respira: por lo menos ese salió bien.

#### Imagen
- Un cartel con el título encendido en neón cian sobre la mesa del taller (sin letras legibles).
- Flux (muchacho flaco, mono oscuro con ribetes de neón naranja, visor en la frente) respira aliviado.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base, en el lomo de Vatio; Gheco sobre el cartel.

### Micro-misión R02-N10-P2 · Los botones naranjas

```meta
lugar: Los Talleres de Piezas
personajes: Vex, Gheco, Flux, Tesela
criatura: ogre
carta: CSS Modules | Boton.module.css · import estilos from './Boton.module.css' · className={estilos.boton}: la clase es solo de esa pieza
recompensa: xp 10, oro 10
```

#### Escena
El botón naranja de Flux usa la clase `boton`, la misma que todos los botones de la ciudad. Un **ogro** de estilos se ríe: todos quedaron naranjas. Tesela le muestra a Vex cómo lo resolvieron en los Talleres de abajo.

#### Gheco sugiere
Si el archivo de estilos se llama **`.module.css`**, es un **módulo** de CSS: sus clases son **solo** de la pieza que lo importa:

```tsx
import estilos from './Boton.module.css';

<button className={estilos.boton}>Jugar</button>
```

`estilos.boton` es un nombre nuevo que no choca con ningún otro `boton`. En la caja se ve como `boton__Boton` (la clase, dos guiones bajos y el nombre del archivo).

#### Desafío
Pasá el botón del Arcade a CSS Modules.

#### Pasos
1. Cambiá `import './Boton.module.css';` por `import estilos from './Boton.module.css';`.
2. Cambiá `className="boton"` por `className={estilos.boton}`.
3. Tocá **Ejecutar**. La clase del botón tiene que ser `boton__Boton`.

#### Archivos
Boton.module.css
```css
.boton { background: rgb(249, 115, 22); color: white; }
```

#### Estado
```
button @class
estilo button { background-color }
```

#### Código inicial
```tsx
import './Boton.module.css';

export default function App() {
  return <button className="boton">Jugar</button>;
}
```

#### Salida esperada
```
── Estado ──
button @class: boton__Boton
estilo button { background-color }: rgb(249, 115, 22)
```

#### Solución
```tsx
import estilos from './Boton.module.css';

export default function App() {
  return <button className={estilos.boton}>Jugar</button>;
}
```

#### Al superarla
Solo el botón del Arcade queda naranja; los de la ciudad vuelven a sus colores, uno por uno. El ogro se queda sin nada que pisar.

#### Imagen
- Una pasarela de Prismalia donde los botones de los carteles vuelven a sus colores (cian, violeta, dorado) y solo uno sigue naranja.
- Tesela (mujer joven, pelo corto tornasolado, monóculo de cristal, sobretodo largo negro con líneas de luz) señala el botón naranja.
- Flux (muchacho flaco, mono oscuro con ribetes de neón naranja) se agarra la cabeza; la cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base, en el lomo de Vatio; Gheco.

### Micro-misión R02-N10-P3 · Encendido y apagado

```meta
lugar: El taller de Tesela
personajes: Vex, Gheco, Tesela
carta: Clases con CSS Modules | className={on ? estilos.on : estilos.off} · cada estado, su clase · las dos del mismo módulo
recompensa: xp 15, monedas 3
```

#### Escena
Tesela trajo un vitral chiquito que cambia de color: apagado es violeta y encendido, cian. Las dos clases ya están en su `.module.css`.

#### Gheco sugiere
Con CSS Modules, la clase según el estado se elige igual que antes, pero con las del objeto `estilos`:

```tsx
className={abierto ? estilos.abierto : estilos.cerrado}
```

#### Desafío
Elegí la clase del vitral según el estado.

#### Pasos
1. Buscá `className={___}` en el `<div>`.
2. Cambiá el `___` por `encendido ? estilos.on : estilos.off`.
3. Tocá **Ejecutar**. La prueba lo enciende: tiene que tener la clase `on__Vitral`.

#### Archivos
Vitral.module.css
```css
.on { background: rgb(34, 211, 238); }
.off { background: rgb(124, 58, 237); }
```

#### Eventos
```
click button
```

#### Estado
```
main div @class
```

#### Código inicial
```tsx
import { useState } from 'react';
import estilos from './Vitral.module.css';

export default function App() {
  const [encendido, setEncendido] = useState(false);
  return (
    <main>
      <div className={___}>Vitral</div>
      <button onClick={() => setEncendido(!encendido)}>Encender</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
main div @class: on__Vitral
```

#### Solución
```tsx
import { useState } from 'react';
import estilos from './Vitral.module.css';

export default function App() {
  const [encendido, setEncendido] = useState(false);
  return (
    <main>
      <div className={encendido ? estilos.on : estilos.off}>Vitral</div>
      <button onClick={() => setEncendido(!encendido)}>Encender</button>
    </main>
  );
}
```

#### Al superarla
El vitral pasa de violeta a cian, y la luz cruza el taller. Tesela sonríe. —Mis vidrios, con su energía. Así los soñaba el Vidriero.

#### Imagen
- Un vitral chiquito que pasa de violeta a cian, con la luz atravesando el taller.
- Tesela (mujer joven, pelo corto tornasolado, monóculo de cristal, sobretodo largo negro con líneas de luz) sonríe.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base, en el lomo de Vatio; Gheco se baña en la luz.

### Micro-misión R02-N10-P4 · La barra de energía

```meta
lugar: El taller de Tesela
personajes: Vex, Gheco
carta: Estilo en línea | style={{ opacity: energia / 100 }} · un objeto, en camelCase · para lo que se calcula
recompensa: xp 15, monedas 3
```

#### Escena
Vex quiere una barra que muestre la energía de Vatio: cuanto más carga, más brilla. El brillo sale de una cuenta, y eso no se puede escribir de antemano en un `.css`.

#### Gheco sugiere
`style` («estilo») recibe un **objeto**, con las propiedades de CSS en *camelCase*: las palabras pegadas y cada una con mayúscula, `backgroundColor` en vez de `background-color`. `opacity` es la opacidad: `1` se ve entero y `0`, nada.

```tsx
<div style={{ opacity: 0.5, backgroundColor: 'cyan' }} />
```

Las llaves dobles no son raras: las de afuera dicen «va código» y las de adentro son el objeto. Es lo ideal para valores **calculados**.

#### Desafío
Hacé que la opacidad de la barra sea la energía dividida por 100.

#### Pasos
1. Buscá `style={___}`.
2. Cambiá el `___` por `{ opacity: energia / 100 }`.
3. Tocá **Ejecutar**. La prueba carga dos veces (60): la opacidad tiene que ser `0.6`.

#### Eventos
```
click button
click button
```

#### Estado
```
estilo .barra { opacity }
```

#### Código inicial
```tsx
import { useState } from 'react';

export default function App() {
  const [energia, setEnergia] = useState(20);
  return (
    <main>
      <div className="barra" style={___}>Vatio</div>
      <button onClick={() => setEnergia(energia + 20)}>Cargar</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
estilo .barra { opacity }: 0.6
```

#### Solución
```tsx
import { useState } from 'react';

export default function App() {
  const [energia, setEnergia] = useState(20);
  return (
    <main>
      <div className="barra" style={{ opacity: energia / 100 }}>Vatio</div>
      <button onClick={() => setEnergia(energia + 20)}>Cargar</button>
    </main>
  );
}
```

#### Al superarla
La barra brilla más con cada carga, y Vatio, como si la viera, brilla con ella.

#### Imagen
- Una barra de luz cian que se vuelve cada vez más intensa, en la pared del taller de vitral.
- Vatio (lince de cristal con vetas de neón celeste) brilla al mismo ritmo, con la base de Vex en el lomo.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) mira la barra; Gheco aprieta el botón.

### Micro-misión R02-N10-P5 · Las clases de Tesela

```meta
lugar: El taller de Tesela
personajes: Vex, Gheco, Tesela
carta: Tailwind | @import "tailwindcss" en el .css · las clases ya traen el estilo: text-cyan-400, font-bold · se eligen con el estado igual que las otras
recompensa: xp 15, monedas 4
```

#### Escena
Tesela saca su cuaderno de los Talleres: en vez de escribir un `.css` por pieza, ella usa **Tailwind**, clases que ya traen su estilo. —En mis Talleres lo usamos para todo. A ver si en Prismalia también anda.

#### Gheco sugiere
**Tailwind** es una colección de clases ya hechas: cada clase es un estilo. `font-bold` es negrita; `text-cyan-400`, texto cian; `text-violet-400`, violeta. Para que funcione, un `.css` tiene que decir `@import "tailwindcss";` y estar importado. Acá ya está: es `index.css`.

Las clases de Tailwind se eligen con el estado igual que cualquier otra:

```tsx
className={activo ? 'text-cyan-400' : 'text-gray-500'}
```

(Las clases de Tailwind se enseñan en los Talleres, el curso de HTML y CSS.)

#### Desafío
Hacé que el nombre esté en negrita siempre, cian si está encendido y violeta si no.

#### Pasos
1. Buscá `className={___}` en el `<p>`.
2. Cambiá el `___` por `encendido ? 'font-bold text-cyan-400' : 'font-bold text-violet-400'`.
3. Tocá **Ejecutar**. La prueba lo enciende: tiene que quedar en negrita (`700`) y con la clase `text-cyan-400`.

#### Archivos
index.css
```css
@import "tailwindcss";
```

#### Eventos
```
click button
```

#### Estado
```
p @class
estilo p { font-weight }
```

#### Código inicial
```tsx
import { useState } from 'react';
import './index.css';

export default function App() {
  const [encendido, setEncendido] = useState(false);
  return (
    <main>
      <p className={___}>Vex</p>
      <button onClick={() => setEncendido(!encendido)}>Encender</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p @class: font-bold text-cyan-400
estilo p { font-weight }: 700
```

#### Solución
```tsx
import { useState } from 'react';
import './index.css';

export default function App() {
  const [encendido, setEncendido] = useState(false);
  return (
    <main>
      <p className={encendido ? 'font-bold text-cyan-400' : 'font-bold text-violet-400'}>Vex</p>
      <button onClick={() => setEncendido(!encendido)}>Encender</button>
    </main>
  );
}
```

#### Al superarla
El nombre de Vex se enciende cian y en negrita, con el estilo de los Talleres de abajo. Tesela cierra su cuaderno, contenta, y le da a Vex un **prisma** tallado por ella. —Para que te acuerdes de dónde salió tu vidrio.

#### Imagen
- Un cuaderno de vitralista abierto con dibujos de clases y colores, al lado de un cartel donde un nombre se enciende cian (sin letras legibles).
- Tesela (mujer joven, pelo corto tornasolado, monóculo de cristal, sobretodo largo negro con líneas de luz) le da un prisma tallado a Vex.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base, en el lomo de Vatio; Gheco sobre el cuaderno.

### Micro-misión R02-N10-P6 · El botón del Arcade, bien hecho

```meta
lugar: El Arcade de Luz
personajes: Vex, Gheco, Flux, Tesela
carta: Todo junto | CSS Modules con dos clases · una fija y una según el estado · un estilo en línea calculado
recompensa: xp 20, oro 15
```

#### Escena
Flux quiere rehacer el botón del Arcade, esta vez bien: con su propio módulo, que brille cuando está activo y que muestre cuántas veces lo tocaron con el brillo.

#### Gheco sugiere
Para sumar **dos** clases (una fija y otra según el estado), se arma un texto con las dos:

```tsx
className={`${estilos.boton} ${activo ? estilos.activo : ''}`}
```

Las comillas invertidas (`` ` ``) arman el texto con lo que está entre `${ }`. Y el estilo en línea, como en la barra.

#### Desafío
Completá la clase y el estilo del botón.

#### Pasos
1. Cambiá `className={___}` por ``className={`${estilos.boton} ${activo ? estilos.activo : ''}`}``.
2. Cambiá `style={___}` por `style={{ opacity: 0.4 + toques * 0.2 }}`.
3. Tocá **Ejecutar**. La prueba lo toca dos veces: clases `boton__Boton activo__Boton` y opacidad `0.8`.

#### Archivos
Boton.module.css
```css
.boton { background: rgb(26, 16, 48); color: rgb(224, 212, 255); }
.activo { border: 2px solid rgb(34, 211, 238); }
```

#### Eventos
```
click button
click button
```

#### Estado
```
button @class
estilo button { opacity }
```

#### Código inicial
```tsx
import { useState } from 'react';
import estilos from './Boton.module.css';

export default function App() {
  const [toques, setToques] = useState(0);
  const activo = toques > 0;
  return (
    <button className={___} style={___} onClick={() => setToques(toques + 1)}>
      Jugar
    </button>
  );
}
```

#### Salida esperada
```
── Estado ──
button @class: boton__Boton activo__Boton
estilo button { opacity }: 0.8
```

#### Solución
```tsx
import { useState } from 'react';
import estilos from './Boton.module.css';

export default function App() {
  const [toques, setToques] = useState(0);
  const activo = toques > 0;
  return (
    <button className={`${estilos.boton} ${activo ? estilos.activo : ''}`} style={{ opacity: 0.4 + toques * 0.2 }} onClick={() => setToques(toques + 1)}>
      Jugar
    </button>
  );
}
```

#### Al superarla
El botón nuevo se enciende en el Arcade, con su borde cian y un brillo que crece. Ningún otro botón de la ciudad cambia de color. Flux y Tesela chocan las manos, y Flux se lastima con los anillos de ella.

—Bueno, Vex —dice Flux, frotándose la mano—. Ya sabés todo lo que sé yo. Pero esta noche pasó algo raro: alguien entró al taller y **cambió vidrios** de los carteles. Y los carteles no se dieron cuenta.

#### Imagen
- El botón nuevo de una máquina del Arcade con un borde de neón cian que brilla cada vez más, y el resto de los botones de la ciudad con sus colores.
- Flux (muchacho flaco, mono oscuro con ribetes de neón naranja) se frota la mano después de chocarla con Tesela (mujer joven, pelo corto tornasolado, monóculo de cristal, sobretodo largo negro con líneas de luz).
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base, en el lomo de Vatio; Gheco sobre la máquina.

## R02-N11 · Jefe: el Ladrón de Vidrios

```meta
tipo: jefe
padre: R02-N10
precio: 10
criatura: dragon
insignia: Guante del Ladrón
insignia_descripcion: Venciste al Ladrón de Vidrios: el estado se copia, nunca se cambia a escondidas.
usa: react.componentes, react.props, react.estado, react.eventos, react.listas, react.formularios, react.estilos
```

### Crónica

Esa noche, Vex y Vatio se quedan de guardia en el taller. A medianoche, una **sombra con guantes de neón** se mete por una ventana. Va de cartel en cartel y **cambia los vidrios** sin hacer ruido: saca uno, mete otro, y sigue. Los carteles no se enteran. Siguen mostrando lo de antes, aunque por dentro ya no son los mismos.

Es el **Ladrón de Vidrios**. Su truco es el del ogro, pero a lo grande: cambia las cosas **por dentro**, sin hacer una copia, y nadie avisa a nadie.

—El tablero de tareas del taller es su próximo blanco —dice Flux, que llegó en pijama—. Ahí anotamos todo lo que hay que fabricar. Si se lo roba, no sabemos ni qué hacer mañana.

—Entonces lo armamos de nuevo —dice Vex—. Bien. Con copias.

### Objetivos

- Integrar todo lo de los Talleres: piezas, props, `children`, estado, eventos, condiciones, listas, formularios y estilos.
- Encontrar y arreglar cada cambio a escondidas del estado.

### Antes de empezar

- Todos los nodos de los Talleres de Piezas (R02-N01 a R02-N10).

### Explicación

#### Cómo encarar un jefe
1. **Leé la consigna entera** y mirá qué tiene que mostrar la pantalla al final.
2. **Ejecutá el código como está** y fijate qué no anda.
3. **Buscá los trucos del Ladrón:** cada `push`, `sort`, `splice` o asignación sobre el estado (`tarea.hecha = …`) es un vidrio cambiado a escondidas.
4. **Cambialos por copias**, de a uno, y ejecutá después de cada cambio.

#### Los trucos del Ladrón (y la verdad)
| El Ladrón hace… | La verdad |
|---|---|
| `tareas.push(nueva); setTareas(tareas)` | `setTareas([...tareas, nueva])` |
| `tarea.hecha = true; setTareas(tareas)` | `setTareas(tareas.map((t) => t.id === id ? { ...t, hecha: true } : t))` |
| `tareas.sort(…)` para mostrar ordenado | `tareas.toSorted(…)`: una lista nueva, el estado no se toca |
| guardar «cuántas faltan» en otro estado | se **calcula**: `tareas.filter((t) => !t.hecha).length` |

### Micro-misión R02-N11-P1 · La tarea que no aparece

```meta
lugar: El taller, de noche
personajes: Vex, Gheco, Flux, el Ladrón de Vidrios
criatura: ogre
carta: Truco 1 | push cambia la lista vieja · React ve la misma lista y no dibuja · setLista([...lista, nueva])
recompensa: xp 15, monedas 3
```

#### Escena
Flux anota una tarea nueva en el tablero: *cien carteles para el Arcade*. No aparece. El Ladrón, desde una viga, se ríe: metió el vidrio por dentro.

#### Gheco sugiere
`tareas.push(nueva)` cambia la lista **vieja**, y `setTareas(tareas)` le pasa **la misma** lista a React. React compara, ve que es la misma y no vuelve a dibujar.

Para agregar, una lista **nueva** con todo lo de antes y la nueva al final:

```tsx
setTareas([...tareas, nueva]);
```

#### Desafío
Arreglá `agregar` para que haga una lista nueva.

#### Pasos
1. Tocá **Ejecutar**: la tarea nueva no aparece.
2. Cambiá las dos líneas `tareas.push(nueva);` y `setTareas(tareas);` por `setTareas([...tareas, nueva]);`.
3. Tocá **Ejecutar**. Tienen que verse las dos tareas.

#### Eventos
```
click button "Agregar"
```

#### Estado
```
li
```

#### Código inicial
```tsx
import { useState } from 'react';

type Tarea = { id: number; texto: string; hecha: boolean };

export default function App() {
  const [tareas, setTareas] = useState<Tarea[]>([{ id: 1, texto: 'Pulir vidrios', hecha: false }]);

  function agregar() {
    const nueva = { id: 2, texto: 'Cien carteles para el Arcade', hecha: false };
    tareas.push(nueva);
    setTareas(tareas);
  }

  return (
    <main>
      <ul>
        {tareas.map((t) => <li key={t.id}>{t.texto}</li>)}
      </ul>
      <button onClick={agregar}>Agregar</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Pulir vidrios
li: Cien carteles para el Arcade
```

#### Solución
```tsx
import { useState } from 'react';

type Tarea = { id: number; texto: string; hecha: boolean };

export default function App() {
  const [tareas, setTareas] = useState<Tarea[]>([{ id: 1, texto: 'Pulir vidrios', hecha: false }]);

  function agregar() {
    const nueva = { id: 2, texto: 'Cien carteles para el Arcade', hecha: false };
    setTareas([...tareas, nueva]);
  }

  return (
    <main>
      <ul>
        {tareas.map((t) => <li key={t.id}>{t.texto}</li>)}
      </ul>
      <button onClick={agregar}>Agregar</button>
    </main>
  );
}
```

#### Al superarla
La tarea nueva aparece en el tablero, con una luz propia. El Ladrón deja de reírse.

#### Imagen
- Un tablero de tareas de vidrio en la pared del taller, de noche, con una fila nueva encendiéndose (sin letras legibles).
- El Ladrón de Vidrios (una sombra delgada sin cara, con guantes de neón violeta y una capucha de humo) en una viga, molesto.
- La cabeza de Vex (androide de vitral celeste y violeta, ojos cian) sobre su base, en el lomo de Vatio (lince de cristal); Flux en pijama (pijama cerrado gris con ribetes naranjas); Gheco.

### Micro-misión R02-N11-P2 · La tarea hecha que no se tacha

```meta
lugar: El taller, de noche
personajes: Vex, Gheco, el Ladrón de Vidrios
criatura: ogre
carta: Truco 2 | t.hecha = true cambia por dentro · map con una copia del que cambia · t.id === id ? { ...t, hecha: !t.hecha } : t
recompensa: xp 15, monedas 3
```

#### Escena
Vex marca *Pulir vidrios* como hecha, pero la tarea no se tacha. El Ladrón cambió el vidrio por dentro: la tarea dice *hecha*, pero la pantalla no se enteró.

#### Gheco sugiere
Para cambiar **un** elemento de una lista del estado, se arma una lista nueva con `map`: el que cambia se reemplaza por una **copia** con el cambio, y los demás quedan como estaban:

```tsx
setTareas(tareas.map((t) => (t.id === id ? { ...t, hecha: !t.hecha } : t)));
```

En el código, `<s>` dibuja el texto **tachado**, y `tareas.find((t) => t.id === id)` **busca** el primer elemento que cumple la condición (si no hay ninguno, da `undefined`).

#### Desafío
Arreglá `alternar` para que haga una lista nueva con la copia.

#### Pasos
1. Tocá **Ejecutar**: la casilla se marca, pero la tarea no se tacha.
2. Cambiá todo lo de adentro de `alternar` por `setTareas(tareas.map((t) => (t.id === id ? { ...t, hecha: !t.hecha } : t)));`.
3. Tocá **Ejecutar**. La tarea tiene que quedar tachada (adentro de un `<s>`).

#### Eventos
```
marcar li input
```

#### Estado
```
li s #
li input @checked
```

#### Código inicial
```tsx
import { useState } from 'react';

type Tarea = { id: number; texto: string; hecha: boolean };

export default function App() {
  const [tareas, setTareas] = useState<Tarea[]>([
    { id: 1, texto: 'Pulir vidrios', hecha: false },
    { id: 2, texto: 'Encender hornos', hecha: false },
  ]);

  function alternar(id: number) {
    const tarea = tareas.find((t) => t.id === id);
    if (tarea) tarea.hecha = !tarea.hecha;
    setTareas(tareas);
  }

  return (
    <ul>
      {tareas.map((t) => (
        <li key={t.id}>
          <input type="checkbox" checked={t.hecha} onChange={() => alternar(t.id)} />
          {t.hecha ? <s>{t.texto}</s> : t.texto}
        </li>
      ))}
    </ul>
  );
}
```

#### Salida esperada
```
── Estado ──
li s #: 1
li input @checked: sí
li input @checked: no
```

#### Solución
```tsx
import { useState } from 'react';

type Tarea = { id: number; texto: string; hecha: boolean };

export default function App() {
  const [tareas, setTareas] = useState<Tarea[]>([
    { id: 1, texto: 'Pulir vidrios', hecha: false },
    { id: 2, texto: 'Encender hornos', hecha: false },
  ]);

  function alternar(id: number) {
    setTareas(tareas.map((t) => (t.id === id ? { ...t, hecha: !t.hecha } : t)));
  }

  return (
    <ul>
      {tareas.map((t) => (
        <li key={t.id}>
          <input type="checkbox" checked={t.hecha} onChange={() => alternar(t.id)} />
          {t.hecha ? <s>{t.texto}</s> : t.texto}
        </li>
      ))}
    </ul>
  );
}
```

#### Al superarla
*Pulir vidrios* se tacha con una raya de luz. El Ladrón pierde uno de sus guantes de neón al saltar de la viga.

#### Imagen
- Una fila del tablero de tareas tachada con una raya de luz; un guante de neón violeta cae al piso.
- El Ladrón de Vidrios (sombra delgada sin cara, con un solo guante de neón violeta y capucha de humo) salta de una viga a otra.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base, en el lomo de Vatio; Gheco atrapa el guante.

### Micro-misión R02-N11-P3 · El orden robado

```meta
lugar: El taller, de noche
personajes: Vex, Gheco, Flux, el Ladrón de Vidrios
criatura: ogre
carta: Truco 3 | sort desordena la lista del estado · toSorted da una nueva · para mostrar ordenado, no se toca el estado
recompensa: xp 15, monedas 4
```

#### Escena
Flux quiere ver las tareas ordenadas por prioridad, pero cada vez que el tablero se dibuja, el orden de las tareas **guardadas** cambia. El Ladrón usó `sort`, que desordena la lista del estado.

#### Gheco sugiere
`sort` («ordenar») ordena **la lista misma** (la del estado, a escondidas). `toSorted` devuelve una lista **nueva** ordenada, y el estado queda igual. Para **mostrar** ordenado, se calcula una lista nueva en cada dibujo (abajo, `tareas[0]` es el **primer** elemento de la lista: las posiciones se cuentan desde 0):

```tsx
const ordenadas = tareas.toSorted((a, b) => a.prioridad - b.prioridad);
```

#### Desafío
Cambiá `sort` por `toSorted`.

#### Pasos
1. Buscá `tareas.sort(`.
2. Cambialo por `tareas.toSorted(`.
3. Tocá **Ejecutar**. La lista se ve ordenada por prioridad, y el contador de abajo (que mira la primera tarea guardada) sigue diciendo `Primera guardada: Pulir vidrios`.

#### Estado
```
li
p
```

#### Código inicial
```tsx
import { useState } from 'react';

type Tarea = { id: number; texto: string; prioridad: number };

export default function App() {
  const [tareas] = useState<Tarea[]>([
    { id: 1, texto: 'Pulir vidrios', prioridad: 3 },
    { id: 2, texto: 'Cien carteles', prioridad: 1 },
    { id: 3, texto: 'Encender hornos', prioridad: 2 },
  ]);
  const ordenadas = tareas.sort((a, b) => a.prioridad - b.prioridad);

  return (
    <main>
      <ol>
        {ordenadas.map((t) => <li key={t.id}>{t.texto}</li>)}
      </ol>
      <p>Primera guardada: {tareas[0].texto}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Cien carteles
li: Encender hornos
li: Pulir vidrios
p: Primera guardada: Pulir vidrios
```

#### Solución
```tsx
import { useState } from 'react';

type Tarea = { id: number; texto: string; prioridad: number };

export default function App() {
  const [tareas] = useState<Tarea[]>([
    { id: 1, texto: 'Pulir vidrios', prioridad: 3 },
    { id: 2, texto: 'Cien carteles', prioridad: 1 },
    { id: 3, texto: 'Encender hornos', prioridad: 2 },
  ]);
  const ordenadas = tareas.toSorted((a, b) => a.prioridad - b.prioridad);

  return (
    <main>
      <ol>
        {ordenadas.map((t) => <li key={t.id}>{t.texto}</li>)}
      </ol>
      <p>Primera guardada: {tareas[0].texto}</p>
    </main>
  );
}
```

#### Al superarla
El tablero se ordena para mostrar, y la lista guardada queda intacta. El Ladrón, sin vidrios para cambiar, se acerca al último: el formulario de las tareas nuevas.

#### Imagen
- El tablero de tareas ordenado, con la lista guardada intacta en un cajón de vidrio aparte.
- El Ladrón de Vidrios (sombra delgada sin cara, un guante de neón violeta, capucha de humo) se escurre hacia un formulario en la pared.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) sobre su base, en el lomo de Vatio; Flux en pijama; Gheco.

### Micro-misión R02-N11-P4 · El tablero del taller

```meta
lugar: El taller, al amanecer
personajes: Vex, Gheco, Flux, Jexa, el Ladrón de Vidrios
criatura: dragon
carta: Todo junto | el formulario avisa con onAgregar · cada fila con key · lo que falta se calcula · siempre copias
recompensa: xp 30, oro 20
item: Guante del Ladrón
```

#### Escena
El Ladrón se mete en la última pieza: el formulario para anotar tareas. Si lo vencen ahí, el tablero queda armado y el Ladrón no tiene más vidrios para cambiar. —Juntá todo lo que aprendiste en los Talleres —dice {mentor}, que bajó un tentáculo hasta la ventana.

#### Gheco sugiere
Hay tres cosas para completar:
- **`NuevaTarea`** es un formulario: al enviar, avisa a la madre con `onAgregar(texto)`, y vacía el campo. Solo avisa si el texto tiene 3 letras o más.
- **`App`** guarda la lista: agrega con una copia (`[...tareas, …]`).
- **Lo que falta** (cuántas quedan sin hacer) **se calcula**: no es otro estado.

Revisá también que cada fila tenga su `key`.

#### Desafío
Completá las tres partes del tablero.

#### Pasos
1. En `enviar`, cambiá el comentario `// avisar a la madre` por `onAgregar(texto); setTexto('');` (adentro del `if`, ya escrito).
2. En `agregar`, cambiá el `___` por `setTareas([...tareas, { id: tareas.length + 1, texto: t, hecha: false }]);`.
3. Cambiá `const faltan = ___;` por `const faltan = tareas.filter((t) => !t.hecha).length;`.
4. Tocá **Ejecutar**. La prueba intenta agregar `ab` (corto: no se agrega) y después `Cien carteles`.

#### Eventos
```
escribir #texto ab
enviar form
escribir #texto Cien carteles
enviar form
```

#### Estado
```
li
#texto @value
p
```

#### Código inicial
```tsx
import { useState } from 'react';
import type { FormEvent } from 'react';

type Tarea = { id: number; texto: string; hecha: boolean };

function NuevaTarea({ onAgregar }: { onAgregar: (texto: string) => void }) {
  const [texto, setTexto] = useState('');

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (texto.trim().length >= 3) {
      // avisar a la madre
    }
  }

  return (
    <form onSubmit={enviar}>
      <input id="texto" value={texto} onChange={(e) => setTexto(e.target.value)} />
      <button>Anotar</button>
    </form>
  );
}

export default function App() {
  const [tareas, setTareas] = useState<Tarea[]>([{ id: 1, texto: 'Pulir vidrios', hecha: true }]);

  function agregar(t: string) {
    ___
  }

  const faltan = ___;

  return (
    <main>
      <NuevaTarea onAgregar={agregar} />
      <ul>
        {tareas.map((t) => <li key={t.id}>{t.hecha ? <s>{t.texto}</s> : t.texto}</li>)}
      </ul>
      <p>{faltan > 0 ? `Faltan ${faltan}` : '¡Todo hecho!'}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Pulir vidrios
li: Cien carteles
#texto @value: (vacío)
p: Faltan 1
```

#### Solución
```tsx
import { useState } from 'react';
import type { FormEvent } from 'react';

type Tarea = { id: number; texto: string; hecha: boolean };

function NuevaTarea({ onAgregar }: { onAgregar: (texto: string) => void }) {
  const [texto, setTexto] = useState('');

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (texto.trim().length >= 3) {
      onAgregar(texto);
      setTexto('');
    }
  }

  return (
    <form onSubmit={enviar}>
      <input id="texto" value={texto} onChange={(e) => setTexto(e.target.value)} />
      <button>Anotar</button>
    </form>
  );
}

export default function App() {
  const [tareas, setTareas] = useState<Tarea[]>([{ id: 1, texto: 'Pulir vidrios', hecha: true }]);

  function agregar(t: string) {
    setTareas([...tareas, { id: tareas.length + 1, texto: t, hecha: false }]);
  }

  const faltan = tareas.filter((t) => !t.hecha).length;

  return (
    <main>
      <NuevaTarea onAgregar={agregar} />
      <ul>
        {tareas.map((t) => <li key={t.id}>{t.hecha ? <s>{t.texto}</s> : t.texto}</li>)}
      </ul>
      <p>{faltan > 0 ? `Faltan ${faltan}` : '¡Todo hecho!'}</p>
    </main>
  );
}
```

#### Al superarla
La tarea se anota, el campo se vacía y el tablero dice *Faltan 1*. El Ladrón de Vidrios intenta cambiar un último vidrio, pero cada pieza ya hace sus copias, y no encuentra ninguno que cambiar a escondidas. Se deshace en humo, y lo único que queda de él es su otro guante.

Amanece sobre los Talleres. Flux, todavía en pijama, trae el marco del torso, con los paneles, y dos brazos de vidrio que fabricó durante la noche. —Te los ganaste.

{mentor} baja todos sus tentáculos sobre el taller. Hilos de luz se conectan a la cabeza de Vex, al torso, a los brazos. Las piezas se encastran solas, una en otra, como en un cartel. Las líneas de neón se encienden de la cabeza hasta las manos.

Vex levanta una mano. La mira. Mueve los dedos, uno por uno. —Eso no lo tenía.

En el centro del pecho, el hueco rectangular sigue vacío. Nadie dice nada. Vatio le lame la mano nueva.

#### Imagen
- El taller de Flux al amanecer, con luz dorada entrando por los vidrios; tentáculos de neón violeta de Jexa bajan y conectan piezas.
- Vex con cabeza, torso y brazos (androide de vitral celeste y violeta unidos por líneas de neón cian encendidas, pelo corto de fibras de luz violeta, ojos cian; chaqueta técnica corta, cerrada y opaca, de cuello alto, color obsidiana con ribetes cian; la chaqueta, cerrada, tiene un recorte rectangular en el pecho que deja ver el hueco vacío de esquinas redondeadas; todavía sin piernas, apoyada sobre la base flotante) mira su mano nueva.
- Vatio (lince de cristal con vetas celestes) le lame la mano; Flux en pijama sonríe; Gheco sostiene un guante de neón violeta, lo único que quedó del Ladrón.
