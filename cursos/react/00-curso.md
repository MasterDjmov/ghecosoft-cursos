# CURSO

```meta
slug: react
titulo: React: Prismalia, la Ciudad de Neón
lenguaje: react
nivel: intermedio
descripcion_corta: React con TypeScript: pantallas que se arman con piezas y se vuelven a encender solas. De la primera pieza a una app entera, con Zustand y el salto a React Native.
precio_raiz: 10
dias_abono: 30
destacado: no
proximamente: no
publicado: no
micromisiones_completan: si
```

### Descripción

Aprendé **React**, la forma más usada hoy de armar pantallas: páginas web, paneles y, con React Native, aplicaciones de celular. En React no se pinta la pantalla a mano. Se escriben **piezas** (los **componentes**) que dicen **cómo tiene que verse** cada parte, y cuando los datos cambian, React vuelve a dibujar **solo lo que cambió**.

Conviene saber **JavaScript** antes, por ejemplo con el curso de la Feria de las Luces, y ayuda haber hecho el de **TypeScript**, el Mirador. Ninguno de los dos es obligatorio: lo que hace falta de cada uno se explica acá antes de usarlo.

Muy arriba de los Talleres de Tesela, más alto que las nubes, flota **Prismalia, la Ciudad de Neón**. Sus carteles no se pintan: se arman con piezas de vidrio que se encastran unas en otras, y cuando cambia la energía que las alimenta, el cartel **se vuelve a encender solo**. Esa es la lengua de Prismalia: **React**.

Cada tema es un **nodo** del árbol. En cada uno leés la explicación, probás el ejemplo y resolvés las **micro-misiones**, que se comprueban solas. React corre acá mismo, en tu navegador:
- primero, el **compilador** de TypeScript revisa tu código y te explica cada error en castellano;
- si todo encaja, tu pieza se dibuja en la **caja**, sin internet, y el tablero te muestra la página, las piezas y cuántas veces se dibujó cada una.

Las micro-misiones más difíciles te dan **prismas** para abrir el siguiente nodo. Cada rama termina con un **jefe**, que junta todo lo que aprendiste.

> Qué hace falta: nada para empezar. Para tus propios proyectos, **Node.js** y **Vite**, en Windows y en Linux. Se explica en la Clase 0.

### Temario

- Qué es React, el primer componente, JSX y las expresiones entre llaves
- El TypeScript que hace falta: tipos, la forma de un objeto, uniones y funciones
- Componentes y props tipadas, `children`, estado con `useState` y eventos
- Condiciones, listas con `key`, formularios controlados y estilos (CSS, CSS Modules y Tailwind)
- Efectos, referencias, hooks propios, `useReducer`, Context y rendimiento
- Zustand: un solo lugar para el estado de toda la app
- Pedir datos, rutas con React Router, formularios de React 19, accesibilidad y pruebas
- Dos proyectos: un juego de memoria y una app de gestión
- Hacia React Native: el mismo React, en el celular

# DICCIONARIO

| clave | singular | plural | género | descripción | historia | ámbito |
|---|---|---|---|---|---|---|
| coin.course | prisma | prismas | m | La moneda de Prismalia: un prisma de vidrio chiquito que guarda un rayo de neón adentro. Se gana superando las micro-misiones que vienen de una misión y abre los nodos del curso. | | curso |
| mentor.name | Jexa | | f | La Medusa de Neón, guardiana de Prismalia: sus tentáculos de luz llegan a cada cartel de la ciudad. | Jexa es una medusa del tamaño de una casa, de cristal violeta con el borde cian, que flota sobre las torres. Adentro le late un núcleo de luz. Cientos de tentáculos de neón bajan de ella hasta cada cartel: la energía baja por esos hilos y los avisos suben por los mismos. Habla despacio y con eco, y repite siempre lo mismo: **la luz baja; los avisos suben**. | curso |
| world.region | Prismalia, la Ciudad de Neón | | f | La región del mundo cuya lengua arcana es React. | | curso |
| story.course_intro | Bienvenida a Prismalia | | f | | En lo más alto de una torre apagada de {mundo}, en el taller del Vidriero, una cabeza de vidrio descansa sobre la mesa de trabajo. No tiene cuerpo: solo una cabeza de vitral celeste y violeta, con el pelo de fibras de luz. Un cartel del taller se enciende solo y dice una palabra. Los ojos de la cabeza se encienden con él: es **Vex**, la androide que el Vidriero dejó sin terminar antes de desaparecer.<br><br>Un tentáculo de neón baja por la ventana y se detiene frente a ella. —Soy {mentor}, la guardiana de esta ciudad. Acá nada se pinta a mano: todo se arma con **piezas**, y cuando la energía cambia, cada pieza se vuelve a encender sola. Esa lengua se llama **React**. Vos también estás hecha de piezas, Vex. Cada tema que domines te va a encender una parte más; las micro-misiones más difíciles te dan prismas para abrir el siguiente. | curso |
| story.branch_completed | ¡El barrio se enciende! | | m | | Los carteles del barrio se prenden uno detrás del otro, como una ola de luz, y {mentor} baja un tentáculo para mirar más de cerca. Vex siente un cosquilleo: una parte nueva de su cuerpo se enciende. —Eso no lo tenía —dice, y lo mueve para probarlo. | curso |
| story.course_completed | ¡Dominaste la lengua de Prismalia! | | f | | Vex sube a lo más alto de la Torre del Vidriero, completa, con la capa de neón que le tejió {mentor}. Abajo, todos los carteles de Prismalia están encendidos. Solo le queda una cosa apagada: **el hueco del pecho**. {mentor} la mira largo rato. —Eso no se fabrica acá. Eso se hace en las islas, donde cada uno lleva un espejo en el bolsillo. | curso |
| story.portal_piece | El plano en la espalda | | m | La pieza del misterio del portal que se lee al terminar este curso (Mis Crónicas). | En lo alto de la Torre del Vidriero, Vex se mira en un vidrio y lo ve: **grabado en su propia espalda**, por dentro del vitral, está el plano del portal. Es el mismo que Rigel encontró en el Atlas, con una figura que falta. Y la figura que falta tiene la forma exacta del **hueco de su pecho**: un rectángulo con las esquinas redondeadas. | curso |
| beast.slime | slime | slimes | m | Nace de la escritura del JSX: una etiqueta sin cerrar, dos etiquetas sueltas en el `return`. | Los slimes de Prismalia son de estática: una gota de luz que chisporrotea y se mete entre las piezas cuando una etiqueta queda sin cerrar. El compilador los ve antes que nadie y avisa con la línea. Son débiles, pero hasta que no los limpiás, el cartel no enciende. | curso |
| beast.goblin | goblin | goblins | m | Nace de los tipos que no encajan: una prop de otro tipo, un objeto entero en la pantalla. | Los goblins de Prismalia tienen dedos de vidrio y quieren meter la pieza que no va en el hueco que no corresponde: un texto donde va un número, un objeto entero donde va un texto. TypeScript los frena antes de que el cartel se encienda. | curso |
| beast.skeleton | esqueleto | esqueletos | m | Nace de lo que no existe: un nombre mal escrito, un componente que no se exportó. | Los esqueletos de Prismalia son de alambre de neón apagado: piezas que alguien nombra pero que nunca se fabricaron. El compilador los descubre con el nombre exacto de lo que no encontró. | curso |
| beast.orc | orco | orcos | m | Nace de las listas: una lista sin `key`, leer adentro de algo que no está. | Los orcos de Prismalia atacan en fila: cuando las piezas de una lista no tienen nombre propio, React no sabe cuál es cuál y el orco las mezcla. | curso |
| beast.ogre | ogro | ogros | m | Nace del estado mal tratado: modificarlo en vez de copiarlo, y la pantalla no cambia. | El ogro de Prismalia cambia los vidrios a escondidas. La pieza cambió, pero nadie avisó, y el cartel sigue mostrando lo de antes. | curso |
| beast.troll | troll | trolls | m | Nace de los dibujos sin fin: `Too many re-renders`, efectos que no se limpian. | El troll de Prismalia es un cartel vivo que titila sin parar: se enciende, se apaga y se vuelve a encender, y contagia a los que tiene cerca. | curso |
| beast.dragon | dragón | dragones | m | Guardián de los jefes: un cartel enorme hecho de muchas piezas rotas. | Un dragón de Prismalia está armado con todos los carteles rotos de un barrio. No se vence de un golpe: se arregla pieza por pieza, y cuando la última se enciende, el dragón se apaga. | curso |

## R00-N01 · Clase 0 · Hola, React

```meta
tipo: raiz
criatura: slime
temas: react.componentes, js.frameworks
```

### Crónica

En lo más alto de una torre apagada, el taller del Vidriero está lleno de polvo de vidrio. Sobre la mesa de trabajo descansa una **cabeza de vitral**, celeste y violeta, con el pelo de fibras de luz. No tiene cuerpo. Tiene los ojos cerrados.

De golpe, un cartel colgado en la pared hace *clic* y se enciende. Los ojos de la cabeza se abren al mismo tiempo, color cian. —¿Encendido? —dice, y se sorprende de su propia voz.

Por la ventana entra un tentáculo de luz violeta, con una lucecita en la punta. Del otro lado del vidrio, flotando sobre la ciudad, hay una **medusa gigante de neón**. —Hola, Vex —dice, con una voz que hace eco—. Soy {mentor}. Te armó el Vidriero, pieza por pieza, y te dejó sin terminar. En esta ciudad nadie pinta los carteles: se escriben **piezas** que dicen cómo tiene que verse cada uno, y la ciudad los enciende sola. Esa lengua se llama **React**. Si la aprendés, vas a poder encender el resto de tu cuerpo.

Sobre el hombro… bueno, sobre la mesa, al lado de la cabeza, se enciende un gecko de luz con antiparras: **Gheco**. —Arranquemos por una palabra —dice—. Una sola.

### Objetivos

- Saber qué es React: escribís **cómo tiene que verse** la pantalla y React la dibuja.
- Escribir el primer **componente**: una función que devuelve **JSX**.
- Mostrar una variable o una cuenta con **llaves** `{ }`.
- Saber las dos reglas del principio: el nombre del componente va con **mayúscula** y se exporta con **`export default`**.
- Saber cómo se arma un proyecto de React en tu compu, en Windows y en Linux.

### Antes de empezar

- Conviene saber lo básico de **JavaScript**: variables con `const`, textos entre comillas y funciones. Si no lo sabés, la Clase 0 y R01 del curso de JavaScript (la Feria de las Luces) lo explican.
- Conviene conocer las etiquetas básicas de **HTML**: `<h1>` (un título), `<p>` (un párrafo), `<main>` (el contenido principal). Están en la Clase 0 del curso de HTML y CSS (los Talleres). Para esta clase alcanza con esas tres.

### Explicación

#### Requisitos: qué instalar en tu compu
Para hacer el curso **no hace falta instalar nada**: todo corre en el navegador. Esto es **para practicar en tu compu** y armar tus propios proyectos.

**1. Un editor:** [VS Code](https://code.visualstudio.com), en Windows y en Linux (en Windows, al instalar, marcá *Agregar a PATH* y *Abrir con Code*).

**2. Node.js** (versión 22 o más nueva). Es el programa que corre JavaScript fuera del navegador; trae **npm** y **npx**, los comandos que bajan e instalan herramientas.
- **Windows:** entrá a [nodejs.org](https://nodejs.org), bajá la versión **LTS** (el instalador `.msi`) e instalala dejando todo lo que viene marcado.
- **Linux:** en [nodejs.org/es/download](https://nodejs.org/es/download) elegí Linux y **nvm**, y copiá en la terminal los comandos que aparecen. (Ojo: `sudo apt install nodejs` en Ubuntu instala una versión vieja que no alcanza.)
- **Para comprobar que quedó:** abrí **PowerShell** (Windows) o la **terminal** (Linux) y escribí `node -v`. Tiene que aparecer `v22.…` o un número más alto.

**Tu primer proyecto en la compu**, con **Vite** (la herramienta que traduce el `.tsx` y muestra la página), en PowerShell o en la terminal:

```bash
npm create vite@latest mi-ciudad -- --template react-ts
cd mi-ciudad
npm install
npm run dev
```

- `npm create vite@latest mi-ciudad -- --template react-ts` arma la carpeta `mi-ciudad` con un proyecto de React y TypeScript.
- `cd mi-ciudad` entra; `npm install` baja React y lo demás (la primera vez tarda y necesita internet).
- `npm run dev` arranca la página y muestra una dirección (`http://localhost:5173/`): abrila en el navegador. Tu componente está en `src/App.tsx`; al guardar, la página se actualiza sola. Para cortar, `Ctrl+C`.

#### Qué es React
Una página web es un **árbol de etiquetas**: títulos, párrafos, botones. El navegador lo dibuja. Sin React, para cambiar algo hay que buscar la etiqueta y cambiarla a mano, una por una (es lo que se hace en la Feria con `document.querySelector`). Con muchos cambios, siempre se olvida alguna.

**React da vuelta la idea.** Vos escribís funciones que dicen **cómo tiene que verse** cada parte de la página, y React se encarga de dibujarla. Cuando los datos cambian (lo vas a ver en R02), React vuelve a llamar a tus funciones y cambia en la página **solo lo que cambió**.

#### El primer componente
```tsx
export default function App() {
  return <h1>Encendido</h1>;
}
```
- Un **componente** es una **función** que devuelve lo que se ve. En Prismalia, una **pieza**.
- Lo que devuelve está escrito en **JSX**: parece HTML, pero está adentro del código. Por eso el archivo se llama `App.tsx` (TypeScript con JSX).
- Su nombre empieza con **mayúscula** (`App`, no `app`). Así React sabe que es un componente tuyo y no una etiqueta de HTML.
- **`export default`** lo deja disponible para afuera. Acá, en la plataforma, la caja busca ese componente y lo dibuja en la página.

#### Las llaves: un poco de código adentro del JSX
Entre **llaves `{ }`** va cualquier cuenta o variable. Se calcula y se muestra el resultado:

```tsx
export default function App() {
  const nombre = 'Vex';
  const piezas = 6;
  return <p>Hola, {nombre}. Te faltan {piezas - 1} piezas.</p>;
}
```
Se ve: *Hola, Vex. Te faltan 5 piezas.*

- Lo que va **antes** del `return` es código común: variables, cuentas.
- Adentro del JSX, solo entre llaves, van **expresiones**: algo que da un valor (`nombre`, `piezas - 1`). Un `if` no va entre llaves: va antes del `return`.

#### Un solo elemento de afuera
Un componente devuelve **una sola** etiqueta de afuera. Si querés un título y un párrafo, los envolvés en otra:

```tsx
return (
  <main>
    <h1>Encendido</h1>
    <p>Hola, Vex.</p>
  </main>
);
```
Los **paréntesis** después del `return` permiten escribir el JSX en varias líneas.

#### Dónde corre
- **Acá, en la plataforma:** cada editor tiene el botón **Ejecutar**. La primera vez baja React y el compilador (unos segundos); después es instantáneo. Si hay un error, no se dibuja nada y te lo explica con su línea. Si no hay, tu componente se dibuja en el **tablero**, que también muestra el árbol de piezas.
- **En tu compu:** ver **Requisitos**, al principio de esta explicación.

> En tu compu hay dos archivos más: `index.html` (la página, con un `<div id="root">` vacío) y `src/main.tsx` (le dice a React **dónde** dibujar y **qué** dibujar, con `createRoot`). Acá la caja hace eso por vos: solo escribís el componente.

### Código de ejemplo

```tsx
export default function App() {
  // Antes del return: código común.
  const nombre = 'Vex';
  const piezas = 6;
  const encendidas = 1;

  // El return: lo que se ve, en JSX.
  return (
    <main>
      <h1>Encendido</h1>
      <p>Hola, {nombre}.</p>
      <p>Piezas encendidas: {encendidas} de {piezas}.</p>
      <p>Esta pieza la armó React.</p>
    </main>
  );
}
```

Tocá **Ejecutar**: en el tablero se ve el título *Encendido* y los tres párrafos, con las llaves ya calculadas (*Piezas encendidas: 1 de 6.*).

### ¿Para qué sirve?

Casi todas las aplicaciones web grandes que usás todos los días (redes sociales, tiendas, paneles) tienen sus pantallas armadas con piezas, y muchas usan React. Con **React Native**, el mismo React arma aplicaciones de celular. Lo que aprendés en Prismalia sirve para los dos.

### Errores habituales

**Slime: dos etiquetas sueltas en el `return`.**
```
Línea 3: Las expresiones JSX deben tener un elemento primario. (TS2657)
```
Envolvelas en otra etiqueta, por ejemplo `<main>`.

**Esqueleto: no hay nada para dibujar.** Si te olvidás del `export default`, la caja no encuentra tu componente:
```
✗ No hay nada para dibujar: el componente tiene que exportarse con export default.
```

**Goblin: un objeto entero en la pantalla.** `<p>{vex}</p>`, con `vex = { nombre: 'Vex' }`, no compila: la pantalla no sabe cómo mostrar un objeto entero. Mostrá una sola parte: `{vex.nombre}`.

**Ogro: la etiqueta sin cerrar.** En JSX toda etiqueta se cierra: `<p>Hola</p>`, y las que no tienen nada adentro, con barra: `<br />`, `<img … />`.

### Referencias

- [Inicio rápido de React](https://es.react.dev/learn) (en castellano): la guía oficial, con ejemplos que se pueden tocar. Esta clase es su primera parte, «Crear y anidar componentes» y «Escribir marcado con JSX».
- [Empezar un proyecto con Vite](https://vite.dev/guide/) (en inglés): cómo crear el proyecto en tu compu, con la plantilla `react-ts`.

### Micro-misión R00-N01-P1 · La primera palabra

```meta
lugar: El taller del Vidriero
personajes: Vex, Gheco, Jexa
carta: Un componente | function App() { return <h1>Hola</h1>; } · es una función que devuelve lo que se ve · lo de adentro del return es JSX
recompensa: xp 10, oro 10
```

#### Escena
El cartel del taller está encendido, pero en blanco. Vex lo mira desde la mesa, sin poder moverse. Gheco le señala la pieza que lo controla: una función con un hueco en el medio.

#### Gheco sugiere
Un **componente** (una pieza de la pantalla) es una **función** que devuelve lo que se ve. Una función es un bloque de código con nombre que hace algo y entrega un resultado:

```tsx
export default function App() {
  return <h1>Hola</h1>;
}
```

- `function App()` crea la función y le pone de nombre `App`.
- `return` («devolver») es lo que la función entrega: acá, lo que se ve.
- `<h1>Hola</h1>` está escrito en **JSX**: etiquetas como las de HTML, pero escritas adentro del código. JSX viene de *JavaScript XML*. `<h1>` es un título grande, y su texto va entre `<h1>` y `</h1>`.
- `export default` deja la pieza disponible para que la plataforma la encuentre. Lo vas a ver en la micro-misión 5.

Cuando tocás **Ejecutar**, la **caja** (el lugar donde corre tu código, adentro de la plataforma y sin internet) dibuja el componente en el **tablero**, el panel que muestra la página.

#### Desafío
Hacé que el cartel diga `Encendido`.

#### Pasos
1. Buscá el `___` entre `<h1>` y `</h1>`.
2. Cambialo por `Encendido`.
3. Tocá **Ejecutar**. En el tablero, el título tiene que decir `Encendido`.

#### Estado
```
h1
```

#### Código inicial
```tsx
export default function App() {
  return <h1>___</h1>;
}
```

#### Salida esperada
```
── Estado ──
h1: Encendido
```

#### Solución
```tsx
export default function App() {
  return <h1>Encendido</h1>;
}
```

#### Al superarla
El cartel se ilumina con la palabra, y los ojos de Vex brillan más fuerte. —Encendido —repite. Es lo primero que dice en su vida, y lo dice igual que el cartel.

#### Imagen
- El taller de un vidriero en lo alto de una torre de vidrio, de noche, con polvo de vidrio en el aire, herramientas finas y un cartel de neón en la pared recién encendido (sin letras legibles).
- Sobre la mesa de trabajo, solo la cabeza de Vex: una cabeza de androide de vitral en paneles celestes y violetas unidos por líneas de neón cian, pelo corto de fibras de luz violeta, ojos cian brillantes; sin cuerpo.
- Gheco (gecko de luz cian, flaco, con antiparras) parado en la mesa al lado de la cabeza; por la ventana entra la punta de un tentáculo de neón violeta.

### Micro-misión R00-N01-P2 · Mi nombre entre llaves

```meta
lugar: El taller del Vidriero
personajes: Vex, Gheco
carta: Las llaves | {nombre} adentro del JSX · se calcula y se muestra el valor · antes del return, código común
recompensa: xp 10, oro 10
```

#### Escena
Vex quiere que el cartel diga su nombre, pero no quiere escribirlo a mano cada vez. —Si mañana me llamo distinto, ¿hay que cambiar todos los carteles?

#### Gheco sugiere
Adentro del JSX, las **llaves `{ }`** muestran el valor de una variable:

```tsx
const ciudad = 'Prismalia';
return <h1>Bienvenida a {ciudad}</h1>;   // Bienvenida a Prismalia
```

- `const` crea una **variable**: un nombre que guarda un valor. `const ciudad = 'Prismalia'` guarda el texto `Prismalia` con el nombre `ciudad`.
- Los textos van **entre comillas**: `'Prismalia'`.
- La variable se crea **antes** del `return`, con código común. Adentro del JSX (las etiquetas que devuelve el `return`), entre llaves, se usa.

#### Desafío
Completá el título para que muestre el valor de la variable `nombre`.

#### Pasos
1. Buscá el `___` adentro del `<h1>`.
2. Cambialo por `{nombre}`, con las llaves.
3. Tocá **Ejecutar**. El título tiene que decir `Hola, Vex`.

#### Estado
```
h1
```

#### Código inicial
```tsx
export default function App() {
  const nombre = 'Vex';
  return <h1>Hola, ___</h1>;
}
```

#### Salida esperada
```
── Estado ──
h1: Hola, Vex
```

#### Solución
```tsx
export default function App() {
  const nombre = 'Vex';
  return <h1>Hola, {nombre}</h1>;
}
```

#### Al superarla
El cartel dice *Hola, Vex*. Vex se ríe por primera vez: un sonido de campanitas de vidrio. —Ese nombre me gusta.

#### Imagen
- Un cartel de neón en la pared del taller del vidriero, encendido con un texto corto (sin letras legibles), reflejado en los vidrios de la mesa.
- La cabeza de Vex (androide de vitral celeste y violeta con líneas de neón cian, pelo corto de fibras de luz violeta, ojos cian) sobre la mesa, sonriendo.
- Gheco (gecko de luz cian con antiparras) señala el cartel con la cola.

### Micro-misión R00-N01-P3 · Las piezas que faltan

```meta
lugar: El taller del Vidriero
personajes: Vex, Gheco
carta: Cuentas entre llaves | {total - encendidas} · las llaves también calculan · se muestra el resultado
recompensa: xp 10, oro 10
```

#### Escena
En un estante del taller hay seis moldes de vidrio vacíos, con la forma de las partes de un cuerpo. Solo uno, el de la cabeza, está lleno. —¿Cuántas me faltan? —pregunta Vex.

#### Gheco sugiere
Entre llaves no solo van variables: va **cualquier cuenta**, y se muestra el resultado:

```tsx
const total = 10;
const usadas = 3;
return <p>Quedan {total - usadas}</p>;   // Quedan 7
```

#### Desafío
Completá el párrafo para que calcule cuántas piezas le faltan a Vex: el total menos las encendidas.

#### Pasos
1. Buscá el `___` adentro del `<p>`.
2. Cambialo por la cuenta entre llaves: `{total - encendidas}`.
3. Tocá **Ejecutar**. El párrafo tiene que decir `Faltan 5 piezas`.

#### Estado
```
p
```

#### Código inicial
```tsx
export default function App() {
  const total = 6;
  const encendidas = 1;
  return <p>Faltan ___ piezas</p>;
}
```

#### Salida esperada
```
── Estado ──
p: Faltan 5 piezas
```

#### Solución
```tsx
export default function App() {
  const total = 6;
  const encendidas = 1;
  return <p>Faltan {total - encendidas} piezas</p>;
}
```

#### Al superarla
Cinco moldes vacíos titilan en el estante, como si la estuvieran esperando. —Cinco —dice Vex—. Entonces, cinco veces más.

#### Imagen
- Un estante de vidrio en el taller con seis moldes con forma de partes de un cuerpo de androide (cabeza, torso, brazos, piernas, un núcleo, un traje); solo el de la cabeza brilla, los otros cinco titilan apagados.
- La cabeza de Vex (vitral celeste y violeta, líneas de neón cian, pelo de fibras de luz violeta) mira el estante desde la mesa.
- Gheco cuenta con las patitas.

### Micro-misión R00-N01-P4 · El slime de las dos etiquetas

```meta
lugar: El cartel del taller
personajes: Vex, Gheco
criatura: slime
carta: Un solo elemento de afuera | TS2657 · dos etiquetas sueltas no compilan · envolvelas en <main>
recompensa: xp 15, monedas 3
```

#### Escena
Vex quiere que el cartel tenga un título y debajo un párrafo. Pero apenas lo arma, una gota de estática salta del cartel y chisporrotea: un **slime**. El cartel se queda apagado.

#### Gheco sugiere
Un componente devuelve **una sola** etiqueta de afuera. Dos etiquetas sueltas, una al lado de la otra, no **compilan**: el **compilador**, el programa que revisa tu código antes de dibujarlo, no lo deja pasar y te muestra un error. En el mensaje, el «elemento primario» es esa etiqueta de afuera, y `TS2657` es el número del error, que sirve para buscarlo:

```
Las expresiones JSX deben tener un elemento primario. (TS2657)
```

La solución es **envolverlas** en otra, por ejemplo `<main>` (en HTML, el contenido principal de la página):

```tsx
return (
  <main>
    <h1>Uno</h1>
    <p>Dos</p>
  </main>
);
```

Los paréntesis del `return` dejan escribir el JSX en varias líneas.

#### Desafío
Tocá **Ejecutar**, leé el error y envolvé las dos etiquetas en un `<main>`.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. Antes del `<h1>`, escribí `<main>`.
3. Después del `</p>`, escribí `</main>`.
4. Tocá **Ejecutar**. Tienen que verse el título `Encendido` y el párrafo `Soy Vex`.

#### Estado
```
main h1
main p
```

#### Código inicial
```tsx
export default function App() {
  return (
    <h1>Encendido</h1>
    <p>Soy Vex</p>
  );
}
```

#### Salida esperada
```
── Estado ──
main h1: Encendido
main p: Soy Vex
```

#### Solución
```tsx
export default function App() {
  return (
    <main>
      <h1>Encendido</h1>
      <p>Soy Vex</p>
    </main>
  );
}
```

#### Al superarla
El slime se desarma en una lluvia de chispitas y el cartel enciende las dos líneas juntas. Gheco se sacude la estática de las antiparras. —Una pieza, una sola caja de afuera.

#### Imagen
- Un cartel de neón con dos líneas de luz (sin letras legibles), encendiéndose, mientras una gota de estática celeste se deshace en chispas.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) mira el cartel desde la mesa con cara de alivio.
- Gheco (gecko de luz cian con antiparras) se sacude chispas de las antiparras.

### Micro-misión R00-N01-P5 · La pieza que nadie encontraba

```meta
lugar: El taller del Vidriero
personajes: Vex, Gheco
criatura: skeleton
carta: export default | sin export default no hay nada para dibujar · la caja busca la pieza exportada · export default function App()
recompensa: xp 15, monedas 3
```

#### Escena
Entre los papeles del Vidriero, Vex encuentra una pieza ya escrita: un cartel que dice su número de serie. Pero la ejecuta y no aparece nada. Detrás del cartel, un **esqueleto** de alambre de neón apagado se ríe: nadie sabe dónde está la pieza.

#### Gheco sugiere
La caja dibuja el componente que el archivo **exporta** con `export default`. **Exportar** es dejarlo disponible para afuera del archivo, y `default` («por defecto») marca que es el principal. Si falta, la caja no tiene nada que dibujar:

```
✗ No hay nada para dibujar: el componente tiene que exportarse con export default.
```

Se arregla escribiendo `export default` delante de `function`:

```tsx
export default function App() { … }
```

En tu compu pasa lo mismo: `main.tsx` **importa** (trae para usarlo) el componente que `App.tsx` exporta por defecto.

#### Desafío
Agregá lo que falta para que la caja encuentre la pieza y la dibuje.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. Al principio de la primera línea, antes de `function`, escribí `export default `.
3. Tocá **Ejecutar**. El párrafo tiene que decir `Serie VX-01`.

#### Estado
```
p
```

#### Código inicial
```tsx
function App() {
  const serie = 'VX-01';
  return <p>Serie {serie}</p>;
}
```

#### Salida esperada
```
── Estado ──
p: Serie VX-01
```

#### Solución
```tsx
export default function App() {
  const serie = 'VX-01';
  return <p>Serie {serie}</p>;
}
```

#### Al superarla
El cartel se enciende con el número de serie y el esqueleto se apaga del todo, como un tubo de neón quemado. —VX-01 —lee Vex—. Así me llamaba él.

#### Imagen
- Una mesa de trabajo con papeles y planos de vidrio del Vidriero, desordenados, y un cartel chico de neón que se enciende.
- La cabeza de Vex (vitral celeste y violeta, pelo de fibras de luz violeta, ojos cian) lee el cartel.
- Un esqueleto de alambre de neón apagado se desarma detrás del cartel; Gheco lo señala.

### Micro-misión R00-N01-P6 · El goblin del objeto entero

```meta
lugar: El taller del Vidriero
personajes: Vex, Gheco
criatura: goblin
carta: Un objeto no se muestra entero | {vex} da TS2322 · se muestra una parte: {vex.nombre} · el punto elige la parte
recompensa: xp 15, monedas 4
```

#### Escena
El Vidriero dejó la ficha de Vex guardada en un **objeto**: su nombre y cuántas piezas tiene encendidas. Un **goblin** con dedos de vidrio la metió entera en el cartel, y el cartel no sabe qué hacer con ella.

#### Gheco sugiere
Un **objeto** junta varios datos con su nombre, entre llaves:

```tsx
const ficha = { nombre: 'Vex', piezas: 1 };
```

La pantalla **no sabe mostrar un objeto entero**. El compilador frena:

```
El tipo '{ nombre: string; piezas: number; }' no se puede asignar al tipo 'ReactNode'. (TS2322)
```

El **tipo** es la clase de dato: `string` quiere decir texto y `number`, número. `ReactNode` es «algo que React sabe mostrar», como un texto o un número. El mensaje dice que un objeto no es nada de eso.

Se muestra **una parte**, con un punto: `{ficha.nombre}` da `Vex` y `{ficha.piezas}` da `1`.

#### Desafío
Arreglá el párrafo para que muestre el nombre y las piezas de la ficha, por separado.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. En el párrafo, cambiá `{ficha}` por `{ficha.nombre}: {ficha.piezas} pieza`.
3. Tocá **Ejecutar**. El párrafo tiene que decir `Vex: 1 pieza`.

#### Estado
```
p
```

#### Código inicial
```tsx
export default function App() {
  const ficha = { nombre: 'Vex', piezas: 1 };
  return <p>{ficha}</p>;
}
```

#### Salida esperada
```
── Estado ──
p: Vex: 1 pieza
```

#### Solución
```tsx
export default function App() {
  const ficha = { nombre: 'Vex', piezas: 1 };
  return <p>{ficha.nombre}: {ficha.piezas} pieza</p>;
}
```

#### Al superarla
El goblin sale corriendo con los dedos chamuscados. El cartel muestra la ficha bien ordenada, y {mentor} baja un tentáculo para leerla. —Así se lee una ficha: de a una parte por vez. —En la punta del tentáculo brilla un prisma chiquito, con un rayo de neón adentro. Es el primero de Vex.

#### Imagen
- Un cartel de neón con una ficha ordenada en dos partes (sin letras legibles) en el taller del vidriero.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) mira un prisma chiquito de vidrio con un rayo de neón adentro, que le acerca la punta de un tentáculo violeta.
- Un goblin chiquito de dedos de vidrio escapa con los dedos humeando; Gheco lo mira irse.

### Micro-misión R00-N01-P7 · El primer cartel de Vex

```meta
lugar: El taller del Vidriero
personajes: Vex, Gheco, Jexa
carta: Todo junto | export default function · un solo elemento de afuera · {variables} y {cuentas} adentro
recompensa: xp 20, oro 15
```

#### Escena
—Ahora, tu propio cartel —dice {mentor}—. Uno que diga quién sos y cuánto te falta. Todos en la ciudad lo van a ver.

#### Gheco sugiere
Juntá todo lo de la clase:
- `export default function App()`;
- las variables, **antes** del `return`;
- **un solo** elemento de afuera (`<main>`), con el título y el párrafo adentro;
- las llaves para mostrar variables y cuentas;
- `Math.round` **redondea** un número: `Math.round(16.6)` da `17`. En las cuentas, `*` es multiplicar y `/`, dividir.

#### Desafío
Completá el cartel: el título dice el nombre y el párrafo, el porcentaje de piezas encendidas (las encendidas por 100, divididas por el total, redondeado con `Math.round`).

#### Pasos
1. En el `<h1>`, cambiá el `___` por `{nombre}`.
2. En el `<p>`, cambiá el `___` por `{Math.round(encendidas * 100 / total)}`.
3. Tocá **Ejecutar**. Tienen que verse `Vex` y `Encendida al 17%`.

#### Estado
```
h1
p
```

#### Código inicial
```tsx
export default function App() {
  const nombre = 'Vex';
  const total = 6;
  const encendidas = 1;
  return (
    <main>
      <h1>___</h1>
      <p>Encendida al ___%</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
h1: Vex
p: Encendida al 17%
```

#### Solución
```tsx
export default function App() {
  const nombre = 'Vex';
  const total = 6;
  const encendidas = 1;
  return (
    <main>
      <h1>{nombre}</h1>
      <p>Encendida al {Math.round(encendidas * 100 / total)}%</p>
    </main>
  );
}
```

#### Al superarla
El cartel del taller se enciende, y después otro en la torre de enfrente, y otro más: toda la cuadra repite el cartel de Vex. —Bienvenida a Prismalia —dice {mentor}—. Tu cabeza ya está encendida. Ahora vamos por la voz de los contratos, en la Aduana.

#### Imagen
- Vista desde la ventana del taller: una ciudad de torres de vidrio de vitral atravesadas por tubos de neón celeste y violeta, flotando sobre las nubes, de noche; varios carteles holográficos se encienden en cadena (sin letras legibles).
- En primer plano, la cabeza de Vex (vitral celeste y violeta, líneas de neón cian, pelo corto de fibras de luz violeta, ojos cian) sobre la mesa, mirando la ciudad.
- Jexa (medusa gigante de cristal violeta con borde cian y un núcleo de luz, con tentáculos de neón) flota sobre la ciudad; Gheco en la mesa.
