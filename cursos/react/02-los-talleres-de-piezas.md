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
