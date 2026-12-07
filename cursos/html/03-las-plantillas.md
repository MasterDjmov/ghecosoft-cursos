# RAMA R03 · Las Plantillas del Gremio: Tailwind

```meta
tipo: tronco
posicion: 3
```

## R03-N01 · Hola, Tailwind

```meta
tipo: tema
padre: R02-N06
precio: 10
criatura: skeleton
temas: css.frameworks
usa: css.caja, css.flexbox
```

### Crónica

Iris tarda una tarde entera en cortar los vidrios de una sola tarjeta. Entonces {mentor} abre un cofre con cientos de **plantillas** ya cortadas, cada una para una sola cosa: esta da el borde redondeado, esta el color cian, esta el relleno.

—Son las plantillas del Gremio. Con ellas armás lo mismo en minutos. Pero te las doy recién ahora, **porque ya sabés cortar a mano**: si una plantilla falla, vas a saber por qué.

Teo ya tiene las dos manos adentro del cofre.

### Objetivos

Instalar y usar **Tailwind CSS v4**: entender la idea de **clases utilitarias**, compilar el CSS con el CLI (también en modo "vigilar") y rehacer la tarjeta del 07 sin escribir CSS.

### Antes de empezar

- Todo lo de los Vidrios: el modelo de caja, Flexbox, Grid y el diseño adaptable. Tailwind **no reemplaza** saber CSS: cada clase es una propiedad de CSS.

### Explicación

#### La idea
En vez de inventar una clase (`.tarjeta`) y escribir su CSS, se combinan **clases chicas que hacen una sola cosa**:
```html
<article class="max-w-sm rounded-xl border border-slate-800 bg-slate-900 p-5">
```
| Clase | CSS que genera |
|---|---|
| `p-5` | `padding: 1.25rem` (la escala es de a 0.25 rem: `p-1` = 0.25 rem, `p-4` = 1 rem) |
| `rounded-xl` | `border-radius: 0.75rem` |
| `bg-slate-900` | `background-color` gris azulado oscuro |
| `text-cyan-400` | `color` cian (los números van de 50, muy claro, a 950, muy oscuro) |
| `max-w-sm` | `max-width: 24rem` |
| `w-3/4` | `width: 75%` |

Ventajas: no hay que inventar nombres, no hay CSS que crece sin control, cada cosa se cambia en el mismo HTML. Desventaja: el HTML queda largo (en 17 vemos cómo organizarlo).

#### El ciclo de trabajo

**En la plataforma** no hay que instalar nada. Escribís el CSS de Tailwind dentro de un bloque especial en el `head`, y la vista previa lo compila sola cada vez que cambiás algo:
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
```
Tailwind **revisa las clases que usaste** en la página y genera el CSS **solo de esas**.

**En tu compu**, para un proyecto de verdad, se usa el CLI con **Node.js** (20 o más nuevo):

| | Windows | Linux |
|---|---|---|
| **Instalar Node.js** | En [nodejs.org](https://nodejs.org), el instalador **LTS** para Windows (`.msi`); dejá marcado *Add to PATH* | La versión de `apt` suele ser vieja: instalalo con **nvm**: `curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh \| bash`, cerrá y abrí la terminal, y `nvm install --lts` |
| **La terminal** | En VS Code: *Terminal → Nueva terminal* (PowerShell), ya parada en la carpeta del proyecto | En VS Code: *Terminal → Nueva terminal*, o la terminal del sistema con `cd ~/vitrales` |
| **Comprobar** | `node -v` tiene que decir `v20` o más | igual |

En Windows, si PowerShell dice que **la ejecución de scripts está deshabilitada** al usar `npx`, escribí una vez `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` y confirmá con `S`, o abrí una terminal de tipo *Command Prompt* (la flechita al lado del `+` de la terminal).

El CSS de entrada va en un archivo aparte, `entrada.css`, y el CLI genera `salida.css`, que es el que se enlaza en el HTML:
```
entrada.css  ──(el CLI de Tailwind lee los .html)──▶  salida.css  ◀── <link> del HTML
```
```bash
npm install tailwindcss @tailwindcss/cli                    # una vez, en el proyecto
npx @tailwindcss/cli -i entrada.css -o salida.css            # compilar una vez
npx @tailwindcss/cli -i entrada.css -o salida.css --watch    # vigilar: recompila al guardar
```
Lo que escribas en el bloque de la plataforma es exactamente lo que va en `entrada.css`.

#### Recomendado: la extensión de VS Code
*Tailwind CSS IntelliSense* autocompleta las clases y muestra el CSS de cada una al pasar el mouse.

#### Cómo se ve el ejemplo

Tocá *Celular* y *Compu* en la vista previa: la misma tarjeta de el nodo «El modelo de caja», igual en cada detalle. Si la página se ve **sin estilos** (letra con serifa, fondo blanco), falta el bloque de Tailwind.

### Código de ejemplo

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Hola, Tailwind</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body class="bg-slate-950 text-slate-200 p-5">
    <main class="space-y-8">
      <h1 class="text-3xl font-bold">Hola, Tailwind</h1>

      <!-- La MISMA tarjeta de la practica 07, sin escribir CSS: solo clases -->
      <article class="max-w-sm rounded-xl border border-slate-800 bg-slate-900 p-5 shadow-lg">
        <p class="font-mono text-xs text-slate-400">
          MOD-04
          <span class="ml-2 rounded bg-green-400/15 px-2 py-0.5 text-green-400">Activo</span>
        </p>
        <h2 class="mt-3 text-lg font-semibold">C++ Moderno &amp; Videojuegos</h2>
        <p class="mt-2 text-sm text-slate-400">Gestión de memoria, RAII, punteros inteligentes y C++20.</p>
        <p class="mt-3 text-xs text-slate-400">Progreso de nodos: 18 / 24</p>
        <div class="mt-2 h-2 overflow-hidden rounded-full bg-slate-800" role="progressbar" aria-label="Progreso del curso" aria-valuenow="75" aria-valuemin="0" aria-valuemax="100">
          <div class="h-full w-3/4 bg-cyan-400"></div>
        </div>
        <p class="mt-4 font-mono font-bold text-cyan-400">+350 XP</p>
      </article>

      <p class="text-sm text-slate-400">
        Cada clase hace <strong class="text-slate-200">una sola cosa</strong>:
        <code class="font-mono text-cyan-400">p-5</code> = padding,
        <code class="font-mono text-cyan-400">rounded-xl</code> = bordes redondeados,
        <code class="font-mono text-cyan-400">text-cyan-400</code> = color de letra.
      </p>
    </main>
  </body>
</html>
```

### Así se ve

celular: capturas/R03-N01-ejemplo-celular.webp
compu: capturas/R03-N01-ejemplo-compu.webp

### ¿Para qué sirve?

Tailwind es uno de los frameworks de CSS más usados del mundo: lo vas a encontrar en startups, en plantillas de Laravel y en muchísimos proyectos de React. Esta misma plataforma está hecha con Tailwind. Saber leer sus clases te permite meterte en cualquiera de esos proyectos desde el primer día.

### Errores habituales

**Esqueleto: la página sin estilos.** En la plataforma: falta el bloque `<style type="text/tailwindcss">` o, adentro, `@import "tailwindcss";`. En tu compu: no se compiló, o el `<link>` apunta a `entrada.css` en vez de `salida.css`.

**Esqueleto: una clase que "no existe"** (`text-cyan-450`, `padding-4`): no da error, simplemente no genera nada. IntelliSense la marca.

**Ogro: agregué una clase y no cambia nada.** En la plataforma se recompila sola; en tu compu, sin `--watch`, hay que volver a compilar.

**Esqueleto: clases armadas por partes** (`"text-" + color + "-400"` desde JavaScript): el CLI busca clases **completas** en el texto de los archivos; si nunca aparecen escritas enteras, no las genera.

### Micro-misión R03-N01-P5 · La tarjeta violeta

```meta
lugar: El cofre del Gremio
personajes: Iris, Gheco, Tesela
recompensa: xp 15, monedas 6
antes: R03-N01-M1
```

#### Escena
En el cofre del Gremio hay una caja de clases ya hechas: Tailwind. Tesela quiere rehacer la tarjeta de SDL3 sin escribir ni una regla de CSS.
—Borde violeta, acento violeta y la barra de progreso a la mitad, casi.

#### Gheco sugiere
Cada clase de Tailwind es una regla: `border-violet-900`, `bg-violet-400`. Para un valor que no está en la escala, corchetes: `w-[45%]`.

`@import` trae otra hoja de estilos (acá, Tailwind). Y `role="progressbar"` con `aria-valuenow` le cuenta a los lectores de pantalla que es una barra de progreso y cuánto marca.

#### Desafío
La tarjeta violeta, hecha solo con clases de Tailwind. Escribí todo **adentro del `<body>`** (el bloque de Tailwind ya está en el `head`).

1. Un `<article class="border border-violet-900">` con el contenido de la tarjeta adentro (título y texto, los que quieras).
2. Adentro del `article`, la barra de progreso: `<div class="w-[45%] bg-violet-400">` y su `</div>`. Para que se vea, sumale alto: por ejemplo `h-2`.
3. También adentro, el texto de los XP con la clase `text-violet-400`: `<p class="text-violet-400">+420 XP</p>`.

`w-[45%]` va con corchetes porque 45 % no está en la escala de Tailwind.

**Se comprueba:** un `article` con `border` y `border-violet-900`, un `div` con `w-[45%]` y `bg-violet-400`, y algo con `text-violet-400`.

#### Pasos
1. En el `body`: `<article class="border border-violet-900">` con un título y un texto adentro.
2. Adentro del `article`, la barra: `<div class="h-2 w-[45%] bg-violet-400"></div>`.
3. También adentro: `<p class="text-violet-400">+420 XP</p>`.
4. Cerrá con `</article>`.
5. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>La tarjeta violeta</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body>

  </body>
</html>
```

#### Inspector
```
article[class~="border"][class~="border-violet-900"] #
div[class~="w-[45%]"][class~="bg-violet-400"] #
[class~="text-violet-400"] #
```

#### Salida esperada
```
article[class~="border"][class~="border-violet-900"] #: 1
div[class~="w-[45%]"][class~="bg-violet-400"] #: 1
[class~="text-violet-400"] #: 1
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Tarjeta SDL3 con Tailwind</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body class="bg-slate-950 p-5 text-slate-200">
    <article class="max-w-sm rounded-xl border border-violet-900 bg-slate-900 p-5">
      <p class="font-mono text-xs text-slate-400">MOD-06</p>
      <h1 class="mt-3 text-lg font-semibold">SDL3 &amp; Game Loops</h1>
      <p class="mt-2 text-sm text-slate-400">Renderizado acelerado y eventos en tiempo real.</p>
      <div class="mt-4 h-2 overflow-hidden rounded-full bg-slate-800" role="progressbar" aria-label="Progreso del curso" aria-valuenow="45" aria-valuemin="0" aria-valuemax="100">
        <div class="h-full w-[45%] bg-violet-400"></div>
      </div>
      <p class="mt-4 font-mono font-bold text-violet-400">+420 XP</p>
    </article>
  </body>
</html>
```

#### Al superarla
La tarjeta violeta sale del cofre sin una sola regla escrita a mano. Tesela cierra el cofre con una sonrisa de costado.

#### Imagen
- Un cofre de madera abierto con cajoncitos llenos de piezas de vidrio de colores ordenadas por tono.
- Tesela saca un vidrio violeta; Iris arma una tarjeta con piezas; Gheco se mete en un cajoncito.

### Micro-misión R03-N01-P6 · Los botones

```meta
lugar: El cofre del Gremio
personajes: Iris, Gheco, Teo
recompensa: xp 15, monedas 6
antes: R03-N01-M2
```

#### Escena
Teo quiere los dos botones de la plataforma: uno lleno para seguir la campaña y otro de borde para ir a los nodos.
—Del mismo alto y con las mismas esquinas —dice—. Que se vean de la misma familia.

#### Gheco sugiere
`bg-cyan-400` pinta el fondo y `text-slate-950` el texto. Un botón de borde lleva `border` sin fondo. Para que sean de la misma familia, los dos con el mismo `px-5 py-3` y `rounded-lg`.

#### Desafío
Dos botones de la misma familia: uno relleno y otro solo con borde. Escribí todo **adentro del `<body>`**.

1. El primero: `<a href="#" class="inline-block rounded-lg px-5 py-3 bg-cyan-400 text-slate-950">Continuar campaña</a>`
2. El segundo, igual pero con borde y sin fondo: `<a href="#" class="inline-block rounded-lg px-5 py-3 border">Nodos</a>`

Los dos comparten `inline-block`, `rounded-lg`, `px-5` y `py-3`. El segundo **no** lleva ninguna clase `bg-...`.

**Se comprueba:** dos enlaces; uno con `bg-cyan-400` y `text-slate-950`, otro con `border`, y los dos con `inline-block`, `rounded-lg`, `px-5` y `py-3`.

#### Pasos
1. En el `body`: `<a href="#" class="inline-block rounded-lg px-5 py-3 bg-cyan-400 text-slate-950">Continuar campaña</a>`.
2. Al lado: `<a href="#" class="inline-block rounded-lg px-5 py-3 border">Nodos</a>`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Los botones</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body>

  </body>
</html>
```

#### Inspector
```
a #
a[class~="bg-cyan-400"][class~="text-slate-950"] #
a[class~="border"] #
a[class~="inline-block"][class~="rounded-lg"][class~="px-5"][class~="py-3"] #
```

#### Salida esperada
```
a #: 2
a[class~="bg-cyan-400"][class~="text-slate-950"] #: 1
a[class~="border"] #: 1
a[class~="inline-block"][class~="rounded-lg"][class~="px-5"][class~="py-3"] #: 2
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Botones con Tailwind</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body class="bg-slate-950 p-5">
    <a href="#" class="inline-block rounded-lg bg-cyan-400 px-5 py-3 font-semibold text-slate-950">▷ Continuar campaña</a>
    <a href="#" class="ml-2 inline-block rounded-lg border border-slate-700 px-5 py-3 font-semibold text-cyan-400">Nodos</a>
  </body>
</html>
```

#### Al superarla
Los dos botones quedan de la misma familia. Teo aprieta «Continuar campaña» y no pasa nada, porque es de mentira. Lo aprieta igual otras cinco veces.

#### Imagen
- Dos botones de vidrio sobre la tapa del cofre: uno cian lleno y otro con solo el borde.
- Teo aprieta el botón cian con el dedo; Iris se ríe; Gheco aprieta el otro con la cola.

### Prueba del sello

#### ¿Qué es una clase utilitaria?

Una clase chica que hace **una sola cosa**: `p-5` pone un relleno, `rounded-xl` redondea, `text-cyan-400` pinta el texto. En lugar de inventar una clase (`.tarjeta`) y escribir su CSS, se combinan varias de estas en el HTML.

#### ¿Por qué el CSS que genera Tailwind pesa tan poco aunque tenga miles de clases?

Porque Tailwind **revisa las clases que usaste** en tus archivos y genera el CSS **solo de esas**. Si usaste 40 clases, el CSS tiene 40 reglas, no miles.

#### ¿Qué pasa si escribís una clase que no existe?

Nada: no da error, simplemente no genera ningún estilo (un esqueleto). Por eso conviene la extensión *Tailwind CSS IntelliSense*, que las autocompleta y avisa.

### Micro-misión R03-N01-P1 · Abrir el cofre

```meta
lugar: El cofre del Gremio
personajes: Iris, Tesela
carta: Tailwind en la plataforma | <style type="text/tailwindcss"> @import "tailwindcss"; </style> · genera el CSS de las clases que usaste
recompensa: xp 10, oro 10
```

#### Escena
Iris tardó una tarde entera en cortar los vidrios de una sola tarjeta. Entonces {mentor} abre un cofre con cientos de **plantillas** ya cortadas.
—Te las doy recién ahora, **porque ya sabés cortar a mano**: si una plantilla falla, vas a saber por qué.

#### Gheco sugiere
En la plataforma, Tailwind se activa con un bloque `<style type="text/tailwindcss">` que adentro tiene `@import "tailwindcss";`. Con Tailwind, el **Inspector** mira las clases de cada elemento (en el orden en que las escribiste). La vista previa compila Tailwind sola.

#### Desafío
Para usar las clases de Tailwind, la página necesita cargarlo. Eso se hace con un bloque `style` especial, arriba de todo.

1. En la primera línea, antes del `h1`, escribí estas tres líneas:
   ```html
   <style type="text/tailwindcss">
     @import "tailwindcss";
   </style>
   ```

Fijate que el `type` sea `text/tailwindcss` y que `@import "tailwindcss";` lleve comillas y punto y coma. En la vista previa, el título se pone cian.

**Se comprueba:** que haya un `style` de tipo `text/tailwindcss` con `@import "tailwindcss";` adentro.

#### Pasos
1. En la primera línea, antes del `h1`, escribí `<style type="text/tailwindcss">`.
2. Debajo, `@import "tailwindcss";`.
3. Debajo, `</style>`.
4. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<h1 class="text-cyan-400">El cofre del Gremio</h1>
```

#### Inspector
```
style[type="text/tailwindcss"]
```

#### Salida esperada
```
style[type="text/tailwindcss"]: @import "tailwindcss";
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<h1 class="text-cyan-400">El cofre del Gremio</h1>
```

#### Al superarla
El título se pone cian sin escribir una sola regla. Teo ya tiene las dos manos adentro del cofre.

#### Imagen
- Un cofre enorme abierto, lleno de plantillas de vidrio cortadas, en una plaza.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) levanta la tapa.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) mira asombrada.
- Teo (15, flaco, pelo negro enrulado con purpurina, pecas, delantal manchado de todos los colores, cinturón con frascos de vidrio molido) mete las manos adentro.

### Micro-misión R03-N01-P2 · Una plantilla, una cosa

```meta
lugar: El cofre del Gremio
personajes: Iris, Gheco
carta: Utilidades | cada clase hace una sola cosa · text-cyan-400 el color · font-bold la letra gruesa
recompensa: xp 10, oro 10
```

#### Escena
Cada plantilla del cofre sirve para **una sola cosa**: esta da el color cian, esta la letra gruesa.

#### Gheco sugiere
**Tailwind** es otra forma de dar estilo: en vez de escribir reglas CSS aparte, se ponen **clases chiquitas** en el `class` de cada elemento, y cada una hace una sola cosa:

```html
<h1 class="text-cyan-400 font-bold">Hola</h1>
```

`text-cyan-400` es el color del texto (cian, en el tono 400) y `font-bold`, la letra gruesa.

Con Tailwind, el **Inspector** mira las clases de cada elemento (en el orden en que las escribiste).

#### Desafío
En Tailwind no se escribe CSS: cada **clase** ya es una regla. Las clases van todas juntas en `class="..."`, separadas por un espacio.

1. Agregale al `h1` el atributo `class` con dos clases: `<h1 class="text-cyan-400 font-bold">`.

`text-cyan-400` lo pinta de cian y `font-bold` lo pone en negrita. Escribilas en ese orden, con un solo espacio en el medio.

**Se comprueba:** que el `class` del `h1` sea exactamente `text-cyan-400 font-bold`.

#### Pasos
1. Buscá `<h1>`.
2. Cambialo por `<h1 class="text-cyan-400 font-bold">`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<h1>Plantillas del Gremio</h1>
```

#### Inspector
```
h1 @class
```

#### Salida esperada
```
h1 @class: text-cyan-400 font-bold
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<h1 class="text-cyan-400 font-bold">Plantillas del Gremio</h1>
```

#### Al superarla
Dos plantillas, dos cosas. Gheco se pone una de color en la cola, para probar.

#### Imagen
- Dos plantillas de vidrio apoyadas sobre un título, una cian y una gruesa.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) las acomoda.
- Gheco (gecko de luz con antiparras) con la cola teñida de cian.

### Micro-misión R03-N01-P3 · La tarjeta en minutos

```meta
lugar: El cofre del Gremio
personajes: Iris, Tesela
carta: Fondo y relleno | bg-slate-900 el fondo · p-4 el relleno (4 = 1rem)
recompensa: xp 10, oro 10
```

#### Escena
—La tarjeta que te llevó una tarde —dice {mentor}—. Hacela de nuevo.

#### Gheco sugiere
`bg-slate-900` pinta el fondo y `p-4` le da relleno (`4` son `1rem`). El color del texto, `text-slate-100`.

#### Desafío
Tres clases para que el `div` parezca una tarjeta: fondo oscuro, relleno y letra clara.

1. Agregale al `div` el atributo `class` con: `bg-slate-900 p-4 text-slate-100`

Así queda la apertura: `<div class="bg-slate-900 p-4 text-slate-100">`. Las tres van en ese orden, separadas por un espacio.

**Se comprueba:** que el `class` del `div` sea exactamente `bg-slate-900 p-4 text-slate-100`.

#### Pasos
1. Buscá `<div>`.
2. Cambialo por `<div class="bg-slate-900 p-4 text-slate-100">`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<div>Encargo: ventana para el Valle</div>
```

#### Inspector
```
div @class
```

#### Salida esperada
```
div @class: bg-slate-900 p-4 text-slate-100
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<div class="bg-slate-900 p-4 text-slate-100">Encargo: ventana para el Valle</div>
```

#### Al superarla
Iris la arma en un minuto. Se queda mirando el reloj de arena, ofendida con su propia tarde.

#### Imagen
- Una tarjeta de vidrio azul oscuro recién armada sobre una mesa, junto a un reloj de arena.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) mira el reloj de arena.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) sonríe.

### Micro-misión R03-N01-P4 · Esquinas del cofre

```meta
lugar: El cofre del Gremio
personajes: Iris, Teo
carta: rounded | rounded-lg, rounded-xl, rounded-full · lo mismo que border-radius, con nombre
recompensa: xp 10, oro 10
```

#### Escena
Teo encuentra el cajón de las esquinas. —¿Y esta plantilla para qué es? —Para no cortarte —le contesta Iris.

#### Gheco sugiere
`rounded-xl` redondea las esquinas, como `border-radius`. Se suma a las clases que ya tiene.

#### Desafío
Queremos las esquinas redondeadas, **sin borrar** las clases que ya tiene.

1. Adentro de las comillas del `class`, después de `text-slate-100`, dejá un espacio y escribí `rounded-xl`.

Queda: `class="bg-slate-900 p-4 text-slate-100 rounded-xl"`.

**Se comprueba:** que el `class` del `div` sea exactamente `bg-slate-900 p-4 text-slate-100 rounded-xl`.

#### Pasos
1. En el `class` del `div`, después de `text-slate-100`, dejá un espacio y escribí `rounded-xl`.
2. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<div class="bg-slate-900 p-4 text-slate-100">Encargo: ventana para el Valle</div>
```

#### Inspector
```
div @class
```

#### Salida esperada
```
div @class: bg-slate-900 p-4 text-slate-100 rounded-xl
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<div class="bg-slate-900 p-4 text-slate-100 rounded-xl">Encargo: ventana para el Valle</div>
```

#### Al superarla
La tarjeta queda con esquinas suaves. Teo prueba `rounded-full` en todo y le sale una página de píldoras.

#### Imagen
- Una tarjeta oscura con las esquinas redondeadas.
- Teo (15, flaco, pelo negro enrulado con purpurina, pecas, delantal manchado de todos los colores, cinturón con frascos de vidrio molido) rodeado de vidrios redondos como píldoras.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) se ríe.

### Encargo R03-N01-E1 · Los avisos del sistema

```meta
obligatoria: no
entrega: codigo
entorno: navegador
monedas: 3
xp: 10
```

#### Consigna

Un sistema de turnos necesita tres avisos: **éxito** (verde), **advertencia** (ámbar) y **error** (rojo), cada uno con un borde izquierdo grueso de su color.

#### Criterio de aprobación

- Tres avisos con su color y un borde izquierdo grueso (`border-l-4`).
- El texto se lee bien sobre el fondo de cada uno.

#### Cómo debe quedar

celular: capturas/R03-N01-E1-celular.webp
compu: capturas/R03-N01-E1-compu.webp

#### Código inicial

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Los avisos del sistema</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body>

  </body>
</html>
```

#### Solución de referencia

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Avisos de un sistema</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body class="space-y-3 bg-white p-5">
    <p class="rounded-md border-l-4 border-green-500 bg-green-50 p-4 text-green-800">✔ Pago acreditado.</p>
    <p class="rounded-md border-l-4 border-amber-500 bg-amber-50 p-4 text-amber-800">⚠ Tu suscripción vence en 3 días.</p>
    <p class="rounded-md border-l-4 border-red-500 bg-red-50 p-4 text-red-800">✘ No se pudo enviar el formulario.</p>
  </body>
</html>
```

## R03-N02 · Las utilidades

```meta
tipo: tema
padre: R03-N01
precio: 10
criatura: goblin
temas: css.frameworks, css.caja
usa: css.frameworks
```

### Crónica

El cofre de plantillas tiene cajones: uno para los espacios, otro para las letras, otro para los colores y los brillos. Teo quiere usarlas todas a la vez y arma una tarjeta que parece un árbol de Navidad. Le pone una estrella arriba.

—Conocé los **cajones** y su **escala** —lo frena {mentor}—. Las plantillas sueltas no sirven si no sabés dónde buscarlas.

Iris, en cambio, ordena las plantillas por color antes de usar ninguna. {mentor} la deja: ya va a aprender a no perder la tarde en eso.

### Objetivos

Conocer las familias de utilidades más usadas (espaciado, tamaños, tipografía, color con transparencia, bordes, anillos, sombras, degradés), su escala y los valores a medida con corchetes.

### Antes de empezar

- Hola, Tailwind («Hola, Tailwind»). Las propiedades de CSS de 06–07.

### Explicación

#### Espacios y tamaños (escala de a 0.25 rem)
| Clase | CSS |
|---|---|
| `p-4`, `px-3`, `py-1.5`, `pt-2` | padding (todos, horizontal, vertical, arriba) |
| `m-4`, `mt-3`, `mx-auto`, `-mt-2` | margin (con `-` adelante: negativo) |
| `w-64`, `w-full`, `w-1/2`, `max-w-sm`, `min-h-screen` | anchos y altos |
| `size-10` | ancho **y** alto a la vez |
| `space-y-4` | espacio vertical entre los hijos |

`4` = 1 rem (16 px). `1` = 0.25 rem. `0.5` y `1.5` también existen.

#### Tipografía
`text-xs` … `text-6xl` (tamaño), `font-bold`/`font-extrabold`, `font-mono`, `uppercase`, `tracking-widest` (separación entre letras), `leading-tight` / `leading-relaxed` (interlineado), `line-through`, `antialiased` (letra más fina en fondos oscuros).

#### Colores
- Paleta: `slate`, `cyan`, `sky`, `amber`, `emerald`, `violet`… con tonos `50` a `950`.
- Se usan con un prefijo: `text-`, `bg-`, `border-`, `ring-`, `shadow-`, `from-`/`to-`.
- **Transparencia** con `/`: `bg-cyan-400/10` = cian al 10 %. Es el truco de todo el diseño "neón": fondos casi transparentes con borde y texto del mismo color.

#### Bordes, anillos y sombras
| Clase | Efecto |
|---|---|
| `border`, `border-2`, `border-l-4` + `border-cyan-400/40` | borde |
| `rounded`, `rounded-xl`, `rounded-full` | esquinas |
| `ring-2 ring-amber-400 ring-offset-4 ring-offset-slate-950` | anillo por fuera, con separación |
| `shadow-lg shadow-cyan-500/20` | sombra **con color**: el brillo de las tarjetas |

#### Degradés
`bg-linear-to-r from-cyan-300 to-sky-500` (de izquierda a derecha; `via-` agrega un color en el medio). Para un **texto** con degradé: `bg-clip-text text-transparent`.

#### Valores a medida
Si la escala no tiene lo que buscás: corchetes. `bg-[#1b1530]`, `text-[15px]`, `w-[45%]`, `grid-cols-[1fr_1.2fr_1fr]` (los espacios se escriben `_`). Usalos poco: si un valor se repite, va al **tema** («Tema propio»).

#### Posición (repaso de 10)
`relative` en el padre, `absolute -bottom-2 left-1/2 -translate-x-1/2` en el hijo: pegado abajo y centrado (`-translate-x-1/2` lo corre la mitad de su propio ancho hacia la izquierda). Se usa en la misión 1.

#### El ejemplo

Cinco muestras: título con degradé, espaciado, píldora "SYSTEM ONLINE", tarjeta con brillo, anillo dorado, valores a medida y la pastilla de estadísticas de la cabecera.

#### Cómo se ve el ejemplo

Tocá *Celular* y *Compu* en la vista previa: "árbol de habilidades" en degradé cian → azul, las cajas de margen/padding, la píldora con el punto verde, la tarjeta con brillo cian, la de anillo dorado separado, la caja violeta y `⚡ 1.450 • 🔥 12`.

### Código de ejemplo

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Utilidades de Tailwind</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body class="bg-slate-950 p-5 text-slate-200 antialiased">
    <main class="space-y-10">

      <!-- Tipografia + degrade en el texto -->
      <section aria-labelledby="t1">
        <p id="t1" class="font-mono text-xs tracking-widest text-cyan-400 uppercase">1 · Tipografía</p>
        <h1 class="mt-2 text-3xl leading-tight font-extrabold">
          Aprendé avanzando por tu
          <span class="bg-linear-to-r from-cyan-300 to-sky-500 bg-clip-text text-transparent">árbol de habilidades</span>.
        </h1>
        <p class="mt-2 text-sm leading-relaxed text-slate-400">Texto chico, con más interlineado y color apagado.</p>
      </section>

      <!-- Espaciado y tamanos -->
      <section aria-labelledby="t2">
        <p id="t2" class="font-mono text-xs tracking-widest text-cyan-400 uppercase">2 · Espaciado</p>
        <div class="mt-3 inline-block bg-cyan-400/20">
          <div class="m-4 bg-cyan-400/40 p-4 font-mono text-sm">m-4 + p-4</div>
        </div>
        <div class="mt-3 flex gap-2">
          <span class="size-8 rounded bg-slate-700"></span>
          <span class="size-10 rounded bg-slate-600"></span>
          <span class="size-12 rounded bg-slate-500"></span>
        </div>
      </section>

      <!-- Colores con transparencia, bordes y anillos -->
      <section aria-labelledby="t3">
        <p id="t3" class="font-mono text-xs tracking-widest text-cyan-400 uppercase">3 · Color, bordes y sombras</p>
        <p class="mt-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/10 px-3 py-1 font-mono text-xs text-cyan-300">
          <span class="size-2 rounded-full bg-emerald-400"></span> SYSTEM ONLINE
        </p>
        <div class="mt-4 rounded-xl border border-cyan-400/60 bg-slate-900 p-4 shadow-lg shadow-cyan-500/20">Borde de color + sombra con color (brillo neón)</div>
        <div class="mt-4 rounded-xl bg-slate-900 p-4 ring-2 ring-amber-400 ring-offset-4 ring-offset-slate-950">Anillo dorado con separación (ring + ring-offset)</div>
      </section>

      <!-- Valores a medida -->
      <section aria-labelledby="t4">
        <p id="t4" class="font-mono text-xs tracking-widest text-cyan-400 uppercase">4 · Valores a medida</p>
        <p class="mt-3 rounded-lg bg-[#1b1530] p-4 text-[15px] text-[#c4b5fd]">Color y tamaño exactos con corchetes: <code>bg-[#1b1530]</code>, <code>text-[15px]</code></p>
      </section>

      <!-- Todo junto: la pastilla de estadisticas de la cabecera -->
      <section aria-labelledby="t5">
        <p id="t5" class="font-mono text-xs tracking-widest text-cyan-400 uppercase">5 · Todo junto</p>
        <p class="mt-3 inline-flex gap-3 rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-1.5 font-mono text-sm">
          <span class="text-cyan-300">⚡ 1.450</span>
          <span class="text-slate-600" aria-hidden="true">•</span>
          <span class="text-orange-400">🔥 12</span>
        </p>
      </section>
    </main>
  </body>
</html>
```

### Así se ve

celular: capturas/R03-N02-ejemplo-celular.webp
compu: capturas/R03-N02-ejemplo-compu.webp

### ¿Para qué sirve?

Las escalas de espacios y colores son lo que hace que un diseño se vea "prolijo": todo está a 4, 8, 16 o 24 px, nunca a 13. Los equipos de diseño trabajan con esas mismas escalas, así que lo que aprendés acá es el idioma con el que vas a hablar con cualquier diseñador.

### Errores habituales

**Goblin: dos clases de la misma familia** (`p-2 p-6`): no gana la última del atributo, gana la que Tailwind generó **más abajo** en el CSS. No mezcles: dejá una.

**Esqueleto: el degradé del texto no se ve**: falta `bg-clip-text` o `text-transparent`.

**Goblin: corchetes con espacios** (`grid-cols-[1fr 2fr]`): se corta la clase. Usá `_`.

### Micro-misión R03-N02-P5 · La insignia de nivel

```meta
lugar: Los cajones del cofre
personajes: Iris, Gheco, Nora
recompensa: xp 15, monedas 6
antes: R03-N02-M1
```

#### Escena
Nora quiere su avatar como el de la cabecera de la plataforma: redondo, con un anillo cian y el nivel pegado abajo.
—Que la etiqueta quede encima de la imagen, al centro.

#### Gheco sugiere
`ring-2 ring-cyan-400` dibuja un anillo alrededor. Para superponer, el contenedor es `relative` y la etiqueta `absolute`, con `left-1/2 -translate-x-1/2` para centrarla.

#### Desafío
Un avatar con un anillo y una etiqueta de nivel encima. Escribí todo **adentro del `<body>`**.

1. Un contenedor: `<div class="relative">` y su `</div>`. Lo que sigue va adentro.
2. La imagen, con `alt` y el anillo: `<img src="/img/cursos/html/heroe-avatar.webp" alt="Avatar del héroe" class="ring-2 ring-cyan-400">`.
3. La etiqueta, encima y centrada: `<span class="absolute left-1/2 -translate-x-1/2">LV.14</span>`.

`relative` en el contenedor y `absolute` en la etiqueta hacen que la etiqueta se ubique sobre la imagen. Fijate el guion de adelante en `-translate-x-1/2`.

**Se comprueba:** la imagen con `ring-2` y `ring-cyan-400` directamente adentro del `relative`, con `alt`, y el `span` *LV.14* con `absolute`, `left-1/2` y `-translate-x-1/2`.

#### Pasos
1. En el `body`: `<div class="relative">`.
2. Adentro: `<img src="/img/cursos/html/heroe-avatar.webp" alt="Avatar del héroe" class="ring-2 ring-cyan-400">`.
3. Debajo: `<span class="absolute left-1/2 -translate-x-1/2">LV.14</span>`.
4. Cerrá con `</div>`.
5. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>La insignia de nivel</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body>

  </body>
</html>
```

#### Inspector
```
[class~="relative"] > img[class~="ring-2"][class~="ring-cyan-400"] #
img:not([alt]) #
[class~="relative"] > span[class~="absolute"][class~="left-1/2"][class~="-translate-x-1/2"]
```

#### Salida esperada
```
[class~="relative"] > img[class~="ring-2"][class~="ring-cyan-400"] #: 1
img:not([alt]) #: 0
[class~="relative"] > span[class~="absolute"][class~="left-1/2"][class~="-translate-x-1/2"]: LV.14
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Insignia de nivel</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body class="bg-slate-950 p-5">
    <div class="relative inline-block">
      <img src="/img/cursos/html/gheco-logo.webp" alt="Avatar" width="64" height="64" class="rounded-xl bg-slate-900 p-2 ring-2 ring-cyan-400">
      <span class="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded bg-violet-600 px-1.5 font-mono text-[10px] font-bold text-white">LV.14</span>
    </div>
  </body>
</html>
```

#### Al superarla
Nora pone su avatar en su ficha. El nivel le queda chiquito abajo, como a los jugadores de verdad.

#### Imagen
- Un medallón redondo con un anillo de luz cian y una plaquita violeta lisa abajo, sobre un cajón del cofre.
- Nora se mira en el medallón; Iris le acomoda la plaquita; Gheco se refleja en el anillo.

### Micro-misión R03-N02-P6 · Títulos con degradé

```meta
lugar: Los cajones del cofre
personajes: Iris, Gheco, Tesela
recompensa: xp 15, monedas 6
antes: R03-N02-M2
```

#### Escena
Tesela quiere los títulos del salón de la fama en degradé, como los vidrios de la ventana grande cuando les da el sol.
—En el texto, no en el fondo. Y el de la liga, con tres colores.

#### Gheco sugiere
`bg-linear-to-r from-… to-…` pinta un degradé de fondo; `bg-clip-text text-transparent` lo recorta con la forma del texto. Con `via-…` se suma un color del medio.

#### Desafío
Dos títulos con el texto pintado en degradé. Escribí todo **adentro del `<body>`**.

1. El `h1`: `<h1 class="bg-linear-to-r from-amber-300 to-orange-500 bg-clip-text text-transparent">Hall of Fame</h1>`
2. El `h2`, con un color más en el medio (`via-`): `<h2 class="bg-linear-to-r from-fuchsia-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">Liga Obsidiana</h2>`

`bg-linear-to-r` hace el degradé de izquierda a derecha; `from-` es el color del principio y `to-`, el del final. `bg-clip-text text-transparent` recorta el degradé con la forma de las letras.

**Se comprueba:** que el `h1` diga *Hall of Fame* y el `h2` *Liga Obsidiana*, cada uno con todas sus clases.

#### Pasos
1. En el `body`: `<h1 class="bg-linear-to-r from-amber-300 to-orange-500 bg-clip-text text-transparent">Hall of Fame</h1>`.
2. Debajo: `<h2 class="bg-linear-to-r from-fuchsia-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">Liga Obsidiana</h2>`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Títulos con degradé</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body>

  </body>
</html>
```

#### Inspector
```
h1
h1[class~="bg-linear-to-r"][class~="from-amber-300"][class~="to-orange-500"][class~="bg-clip-text"][class~="text-transparent"] #
h2
h2[class~="from-fuchsia-400"][class~="via-violet-400"][class~="to-cyan-400"][class~="bg-clip-text"][class~="text-transparent"] #
```

#### Salida esperada
```
h1: Hall of Fame
h1[class~="bg-linear-to-r"][class~="from-amber-300"][class~="to-orange-500"][class~="bg-clip-text"][class~="text-transparent"] #: 1
h2: Liga Obsidiana
h2[class~="from-fuchsia-400"][class~="via-violet-400"][class~="to-cyan-400"][class~="bg-clip-text"][class~="text-transparent"] #: 1
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Títulos con degradé</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body class="space-y-4 bg-slate-950 p-5">
    <h1 class="bg-linear-to-r from-amber-300 to-orange-500 bg-clip-text text-4xl font-black text-transparent">Hall of Fame</h1>
    <h2 class="bg-linear-to-r from-fuchsia-400 via-violet-400 to-cyan-400 bg-clip-text text-2xl font-bold text-transparent">Liga Obsidiana</h2>
  </body>
</html>
```

#### Al superarla
Los dos títulos brillan como vidrio al sol. Tesela los cuelga en la entrada del salón de la fama.

#### Imagen
- Dos placas de vidrio en la pared, una que pasa del dorado al naranja y otra del fucsia al violeta y al cian.
- Tesela cuelga una placa; Iris sostiene la otra; Gheco brilla de colores al pasar delante.

### Prueba del sello

#### ¿Cuánto mide `p-4`? ¿Y `mt-0.5`?

La escala va de a 0,25 rem: `p-4` es 1 rem (16 px) de relleno en los cuatro lados y `mt-0.5` es 0,125 rem (2 px) de margen arriba.

#### ¿Qué significa `bg-cyan-400/10`?

Fondo del color cian 400 con **10 % de opacidad**: el número después de la barra es la transparencia.

#### ¿Cuándo conviene un valor con corchetes y cuándo no?

Los corchetes (`w-[45%]`, `bg-[#0e1626]`) sirven para un valor **puntual** que no está en la escala. Si el mismo valor se repite en muchos lugares, conviene agregarlo al tema (lo vas a ver en «Tema propio»).

### Micro-misión R03-N02-P1 · La escala de los espacios

```meta
lugar: Los cajones del cofre
personajes: Iris, Tesela
carta: La escala | p-1 = 0.25rem · p-4 = 1rem · mb-6 = 1.5rem · se cuenta de a 0.25rem
recompensa: xp 10, oro 10
```

#### Escena
El cofre tiene cajones: uno para los espacios, otro para las letras, otro para los colores. —Conocé los **cajones** y su **escala** —dice {mentor}.

#### Gheco sugiere
Los espacios van de a `0.25rem`: `mb-6` es un margen de abajo de `1.5rem`. Los nombres: `m` margen, `p` relleno; `t`, `b`, `x`, `y`… el lado.

#### Desafío
El título y el párrafo están muy pegados. Le damos un margen abajo al título.

1. En el `class` del `h2`, después de `font-bold`, dejá un espacio y escribí `mb-6`.

`mb` es *margin-bottom* (margen de abajo) y `6` es `1.5rem`. Queda: `class="text-xl font-bold mb-6"`.

**Se comprueba:** que el `class` del `h2` sea exactamente `text-xl font-bold mb-6`.

#### Pasos
1. En el `class` del `h2`, después de `font-bold`, dejá un espacio y escribí `mb-6`.
2. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<h2 class="text-xl font-bold">Los cajones</h2>
<p>Espacios, letras y colores.</p>
```

#### Inspector
```
h2 @class
```

#### Salida esperada
```
h2 @class: text-xl font-bold mb-6
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<h2 class="text-xl font-bold mb-6">Los cajones</h2>
<p>Espacios, letras y colores.</p>
```

#### Al superarla
El título se aleja del párrafo exactamente un cajón y medio. {mentor} cierra el cajón de los espacios.

#### Imagen
- Un cofre con cajones etiquetados: espacios, letras, colores.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) abre un cajón.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) mira la escala grabada en la madera.

### Micro-misión R03-N02-P2 · El cajón de las letras

```meta
lugar: Los cajones del cofre
personajes: Iris, Nora
carta: Tipografía | text-2xl el tamaño · font-semibold el grosor · tracking-wide el espacio entre letras
recompensa: xp 10, oro 10
```

#### Escena
Nora pide que el título del encargo se lea de lejos: más grande y un poco más abierto.

#### Gheco sugiere
`text-2xl` agranda la letra, `font-semibold` la engrosa y `tracking-wide` separa un poco las letras.

#### Desafío
Tres clases para la letra del título: más grande, más gruesa y con las letras un poco separadas.

1. Agregale al `h2` el atributo: `class="text-2xl font-semibold tracking-wide"`

En ese orden y separadas por un espacio.

**Se comprueba:** que el `class` del `h2` sea exactamente `text-2xl font-semibold tracking-wide`.

#### Pasos
1. Buscá `<h2>`.
2. Cambialo por `<h2 class="text-2xl font-semibold tracking-wide">`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<h2>Encargo de Nora</h2>
```

#### Inspector
```
h2 @class
```

#### Salida esperada
```
h2 @class: text-2xl font-semibold tracking-wide
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<h2 class="text-2xl font-semibold tracking-wide">Encargo de Nora</h2>
```

#### Al superarla
Nora pide que se lo lean. —Encargo de Nora —lee Teo, de lejos, sin entrecerrar los ojos.

#### Imagen
- Un título de vitral grande y abierto, legible de lejos.
- Nora (30, ciega, alta, piel oscura, trenzas finas con un broche de vidrio, túnica gris perla, guantes sin dedos, bastón de vidrio) escucha.
- Teo (15, flaco, pelo negro enrulado con purpurina, pecas, delantal manchado de todos los colores, cinturón con frascos de vidrio molido) lee desde el fondo del taller.

### Micro-misión R03-N02-P3 · Un vidrio apenas teñido

```meta
lugar: Los cajones del cofre
personajes: Iris, Gheco
carta: Opacidad | bg-cyan-400/20 = el cian al 20 % · el número después de la barra es la opacidad
recompensa: xp 10, oro 10
```

#### Escena
Iris quiere un vidrio cian, pero apenas: que se vea lo de atrás.

#### Gheco sugiere
Después de un color, `/20` le baja la opacidad al 20 %: `bg-cyan-400/20`.

#### Desafío
El fondo cian es muy fuerte. Lo queremos casi transparente.

1. En el `class` del `div`, cambiá `bg-cyan-400` por `bg-cyan-400/20`.

El `/20` va pegado, sin espacios: quiere decir «al 20 %». La clase `p-4` queda igual.

**Se comprueba:** que el `class` del `div` sea exactamente `bg-cyan-400/20 p-4`.

#### Pasos
1. En el `class` del `div`, cambiá `bg-cyan-400` por `bg-cyan-400/20`.
2. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<div class="bg-cyan-400 p-4">Vidrio teñido</div>
```

#### Inspector
```
div @class
```

#### Salida esperada
```
div @class: bg-cyan-400/20 p-4
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<div class="bg-cyan-400/20 p-4">Vidrio teñido</div>
```

#### Al superarla
El vidrio se vuelve casi transparente. Gheco se pone atrás y se lo ve, cian clarito.

#### Imagen
- Un vidrio cian muy claro, casi transparente; detrás se ve un gecko de luz.
- Gheco (gecko de luz con antiparras) detrás del vidrio.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) lo sostiene.

### Micro-misión R03-N02-P4 · El árbol de Navidad de Teo

```meta
lugar: Los cajones del cofre
personajes: Iris, Teo, Tesela
carta: Menos es más | cada clase tiene que tener una razón · si dos dicen lo mismo, gana una sola
recompensa: xp 10, oro 10
```

#### Escena
Teo quiere usar todas las plantillas a la vez y arma una tarjeta que parece un árbol de Navidad. Le pone una estrella arriba.
—Las plantillas sueltas no sirven si no sabés para qué —lo frena {mentor}.

#### Gheco sugiere
Si hay tres colores de fondo, gana uno y los otros sobran. Dejá solo lo que hace falta.

#### Desafío
La tarjeta de Teo tiene clases que se contradicen: tres fondos, dos rellenos, dos colores de letra y una animación que molesta. Hay que dejar solo las necesarias.

1. Dejá la clase `tarjeta` (es el nombre de la tarjeta).
2. Borrá `bg-red-500`, `bg-green-500`, `p-8`, `text-yellow-300` y `animate-bounce`.
3. Tiene que quedar: `class="tarjeta rounded-lg bg-slate-800 p-4 text-slate-100"`.

**Se comprueba:** que el `class` sea exactamente `tarjeta rounded-lg bg-slate-800 p-4 text-slate-100`.

#### Pasos
1. En el `class`, borrá `bg-red-500`, `bg-green-500`, `p-8`, `text-yellow-300` y `animate-bounce`.
2. Tiene que quedar `class="tarjeta rounded-lg bg-slate-800 p-4 text-slate-100"`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<div class="tarjeta rounded-lg bg-red-500 bg-green-500 bg-slate-800 p-4 p-8 text-yellow-300 text-slate-100 animate-bounce">Encargo de Teo</div>
```

#### Inspector
```
.tarjeta @class
```

#### Salida esperada
```
.tarjeta @class: tarjeta rounded-lg bg-slate-800 p-4 text-slate-100
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<div class="tarjeta rounded-lg bg-slate-800 p-4 text-slate-100">Encargo de Teo</div>
```

#### Al superarla
La tarjeta deja de saltar. Teo la mira un rato largo. —Es… linda —admite. Y le saca la estrella.

#### Imagen
- Una tarjeta sobria y oscura al lado de una tarjeta de mil colores que salta.
- Teo (15, flaco, pelo negro enrulado con purpurina, pecas, delantal manchado de todos los colores, cinturón con frascos de vidrio molido) le saca una estrella de la punta.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) sonríe.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) de brazos cruzados.

### Encargo R03-N02-E1 · La etiqueta de oferta

```meta
obligatoria: no
entrega: codigo
entorno: navegador
monedas: 3
xp: 10
```

#### Consigna

Una tienda quiere la tarjeta de un producto en oferta: una etiqueta **"-20 %"**, el precio viejo tachado y el precio nuevo, grande.

#### Criterio de aprobación

- La etiqueta "-20 %" se destaca.
- El precio viejo está tachado (`line-through`) y el nuevo es más grande.

#### Cómo debe quedar

celular: capturas/R03-N02-E1-celular.webp
compu: capturas/R03-N02-E1-compu.webp

#### Código inicial

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>La etiqueta de oferta</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body>

  </body>
</html>
```

#### Solución de referencia

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Producto en oferta</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body class="bg-stone-100 p-5">
    <article class="max-w-xs rounded-2xl bg-white p-5 shadow-md">
      <p class="inline-block rounded-full bg-red-600 px-3 py-0.5 text-xs font-bold tracking-wide text-white uppercase">-20 %</p>
      <h1 class="mt-3 text-xl font-semibold text-stone-800">Zapatillas Trail</h1>
      <p class="mt-1 text-sm text-stone-400 line-through">$80000</p>
      <p class="text-3xl font-extrabold text-stone-900">$64000</p>
    </article>
  </body>
</html>
```

## R03-N03 · Flex y Grid con Tailwind

```meta
tipo: tema
padre: R03-N02
precio: 10
criatura: orc
temas: css.frameworks, css.flexbox, css.grid
usa: css.flexbox, css.grid
```

### Crónica

Con las plantillas en la mano, {mentor} le pide a Iris algo que parece imposible: rearmar la pantalla de la cabaña —la versión celular de la plataforma— **sin escribir una sola regla de CSS**.

—Todo lo que aprendiste de la regla flexible y de la malla está en el cofre. Solo le cambiaron el nombre.

### Objetivos

Usar Flexbox y Grid con clases de Tailwind y rearmar la versión **celular** de la plataforma: cabecera, tarjetas de rutas, podio y filas del ranking.

### Antes de empezar

- Flexbox («Flexbox») y Grid («Grid») en CSS. Utilidades («Las utilidades»).

### Explicación

#### Equivalencias
| CSS (de «Flexbox» a «Grid») | Tailwind |
|---|---|
| `display: flex` | `flex` |
| `flex-direction: column` | `flex-col` |
| `justify-content: space-between` | `justify-between` |
| `align-items: center` | `items-center` |
| `gap: 0.75rem` | `gap-3` |
| `flex: 1` | `flex-1` |
| `flex-shrink: 0` | `shrink-0` |
| `min-width: 0` | `min-w-0` |
| `flex-wrap: wrap` | `flex-wrap` |
| `align-self: flex-end` | `self-end` |
| `overflow: hidden; text-overflow: ellipsis; white-space: nowrap` | `truncate` |
| `display: grid` | `grid` |
| `grid-template-columns: repeat(2, 1fr)` | `grid-cols-2` |
| columnas a medida | `grid-cols-[1fr_1.2fr_1fr]` |
| `grid-column: span 2` | `col-span-2` |
| `place-items: center` | `place-items-center` |
| `justify-items: center` | `justify-items-center` |

#### Recetas que se repiten
- **Ícono cuadrado centrado**: `grid size-12 shrink-0 place-items-center`.
- **Texto que crece y se corta**: `min-w-0 flex-1` en el contenedor y `truncate` en el texto.
- **Puntos alineados a la derecha en dos líneas**: `text-right` + un `span` con `block`.
- **Fila resaltada** (el usuario actual): mismo molde, con `border-cyan-400/60 bg-cyan-400/5`.

#### El ejemplo

La pantalla del celular de esta plataforma, recortada.

#### Cómo se ve el ejemplo

Tocá *Celular* y *Compu* en la vista previa: cabecera con el gecko y las estadísticas, el título con la píldora "23 módulos", dos tarjetas con su ícono cuadrado y XP en dorado (los títulos largos terminan en `…`), dos tarjetas chicas lado a lado, el podio 2-1-3 y dos filas del ranking (la de @GhecoDev resaltada en cian). En escritorio se ve todo estirado: todavía no hay responsive (eso es la 14).

### Código de ejemplo

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Flex y Grid con Tailwind</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body class="bg-slate-950 text-slate-200 antialiased">
    <!-- Cabecera: flex + justify-between -->
    <header class="flex items-center justify-between border-b border-slate-800 px-4 py-3">
      <a href="#" class="flex items-center gap-2 font-extrabold">
        <img src="/img/cursos/html/gheco-logo.webp" alt="" width="36" height="36" class="rounded-lg ring-1 ring-cyan-400/40">
        <span>GhecoSoft <span class="text-cyan-400">-Code</span></span>
      </a>
      <p class="flex gap-3 rounded-lg border border-slate-800 px-3 py-1 font-mono text-sm">
        <span>⚡ 1.450</span><span>🔥 12</span>
      </p>
    </header>

    <main class="space-y-8 p-4">
      <!-- Lista de tarjetas: flex en columna con gap -->
      <section aria-labelledby="rutas" class="flex flex-col gap-3">
        <div class="flex items-center justify-between">
          <h2 id="rutas" class="text-lg font-bold">Rutas de Entrenamiento</h2>
          <span class="rounded-full border border-emerald-400/40 px-2 py-0.5 font-mono text-xs text-emerald-400">23 módulos</span>
        </div>
        <article class="flex items-center gap-3 rounded-xl border border-cyan-400/60 bg-slate-900 p-4">
          <span class="grid size-12 shrink-0 place-items-center rounded-lg border border-cyan-400 font-mono font-bold text-cyan-400">C++</span>
          <div class="min-w-0 flex-1">
            <p class="font-mono text-xs text-slate-400">04 · CORE</p>
            <h3 class="truncate font-semibold">C++ Moderno &amp; Videojuegos</h3>
          </div>
          <span class="font-mono text-sm font-bold text-amber-400">+350 XP</span>
        </article>
        <article class="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900 p-4">
          <span class="grid size-12 shrink-0 place-items-center rounded-lg border border-violet-400 font-mono font-bold text-violet-300">SDL</span>
          <div class="min-w-0 flex-1">
            <p class="font-mono text-xs text-slate-400">06 · GRAPHICS</p>
            <h3 class="truncate font-semibold">Motores Gráficos con SDL3</h3>
          </div>
          <span class="font-mono text-sm font-bold text-amber-400">+420 XP</span>
        </article>
        <!-- Dos tarjetas chicas lado a lado: grid de 2 columnas -->
        <div class="grid grid-cols-2 gap-3">
          <article class="rounded-xl border border-slate-800 bg-slate-900 p-3">
            <p class="font-mono text-xs text-sky-400">TS · 23</p>
            <h3 class="mt-1 text-sm font-semibold">TypeScript Pro</h3>
          </article>
          <article class="rounded-xl border border-slate-800 bg-slate-900 p-3">
            <p class="font-mono text-xs text-red-400">JV · 20</p>
            <h3 class="mt-1 text-sm font-semibold">Spring Boot Cloud</h3>
          </article>
        </div>
      </section>

      <!-- Podio: grid de 3 columnas a medida, apoyadas abajo -->
      <section aria-labelledby="fama">
        <h2 id="fama" class="mb-4 text-lg font-bold">Hall of Fame</h2>
        <ol class="grid grid-cols-[1fr_1.2fr_1fr] items-end gap-2">
          <li class="grid justify-items-center gap-1 rounded-xl border-2 border-slate-300 bg-slate-900 px-1 py-4 text-xs">
            <span class="grid size-8 place-items-center rounded-full bg-slate-700 font-bold">2</span>
            @DevValkyrie<strong class="font-mono text-cyan-300">13.2k</strong>
          </li>
          <li class="grid justify-items-center gap-1 rounded-xl border-2 border-amber-400 bg-slate-900 px-1 py-7 text-xs shadow-lg shadow-amber-400/30">
            <span class="grid size-8 place-items-center rounded-full bg-amber-400 font-bold text-slate-950">1</span>
            @NeoCoder_X<strong class="font-mono text-amber-400">14.850</strong>
          </li>
          <li class="grid justify-items-center gap-1 rounded-xl border-2 border-orange-500 bg-slate-900 px-1 py-4 text-xs">
            <span class="grid size-8 place-items-center rounded-full bg-slate-700 font-bold">3</span>
            @GlitchHunter<strong class="font-mono text-cyan-300">12.4k</strong>
          </li>
        </ol>
      </section>

      <!-- Filas del ranking -->
      <ol class="space-y-2" start="4">
        <li class="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3">
          <span class="w-5 font-mono text-slate-400">4</span>
          <span class="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-800">⚡</span>
          <span class="min-w-0 flex-1">
            <span class="block truncate font-semibold">@ZeroByte_Arg</span>
            <span class="block text-xs text-slate-400">C++ · <span class="text-emerald-400">▲ +1</span></span>
          </span>
          <span class="text-right font-mono">10.900<span class="block text-xs text-slate-400">XP</span></span>
        </li>
        <li class="flex items-center gap-3 rounded-xl border border-cyan-400/60 bg-cyan-400/5 px-4 py-3">
          <span class="w-5 font-mono text-cyan-400">10</span>
          <span class="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-800">🦎</span>
          <span class="min-w-0 flex-1">
            <span class="block truncate font-semibold text-cyan-300">@GhecoDev</span>
            <span class="block text-xs text-slate-400">TypeScript · <span class="text-emerald-400">▲ +4</span></span>
          </span>
          <span class="text-right font-mono text-cyan-300">6.400<span class="block text-xs text-slate-400">XP</span></span>
        </li>
      </ol>
    </main>
  </body>
</html>
```

### Así se ve

celular: capturas/R03-N03-ejemplo-celular.webp
compu: capturas/R03-N03-ejemplo-compu.webp

### ¿Para qué sirve?

Las apps de chat, los tableros de estadísticas, las barras de navegación de los celulares y las grillas de productos se arman con flex y grid. Con Tailwind lo hacés directo en el HTML, que es como se trabaja hoy en la mayoría de los proyectos con React, Vue o Laravel.

### Errores habituales

**Ogro: `truncate` no corta.** El contenedor que crece necesita `min-w-0`.

**Ogro: `items-center` en el hijo.** Las clases de alineación van en el
**contenedor**; en el hijo se usa `self-*`.

**Ogro: `space-y-*` dentro de un `flex` en fila**: `space-y` separa en vertical; en filas va `gap-*` (que funciona en las dos direcciones).

### Micro-misión R03-N03-P5 · La barra inferior

```meta
lugar: La cabaña y el castillo
personajes: Iris, Gheco, Teo
recompensa: xp 15, monedas 6
antes: R03-N03-M1
```

#### Escena
En la cabaña, la barra de secciones de abajo flota en el medio cuando hay poco contenido.
—Que quede siempre abajo —dice Teo—, pero sin pegarla con clavos. Que la empuje el contenido.

#### Gheco sugiere
`min-h-screen flex flex-col` en el `body` hace una columna del alto de la pantalla. `flex-1` en el `main` lo estira y empuja la barra al fondo. Cada sección con `flex-1` mide lo mismo.

`aria-current="page"` marca el enlace de la página donde estás, y `aria-hidden="true"` esconde un adorno a los lectores de pantalla.

#### Desafío
Una barra de navegación pegada abajo, como en las apps del celular. Escribí todo **adentro del `<body>`**, y agregale clases al propio `<body>`.

1. Al `<body>` ponele `class="min-h-screen flex flex-col"` (una columna del alto de la pantalla).
2. Adentro, un `<main class="flex-1">` con algún texto: el `flex-1` lo estira y empuja la barra hasta abajo.
3. Debajo del `main`, un `<nav class="flex">` con **cuatro** enlaces, cada uno con `flex-1`: `<a href="#" class="flex-1">Inicio</a>`.

**Se comprueba:** el `body` con `min-h-screen`, `flex` y `flex-col`; el `main` con `flex-1`; y el `nav` con `flex` y cuatro enlaces con `flex-1`.

#### Pasos
1. Cambiá `<body>` por `<body class="min-h-screen flex flex-col">`.
2. Adentro: `<main class="flex-1">Contenido</main>`.
3. Debajo: `<nav class="flex">` con cuatro `<a href="#" class="flex-1">Inicio</a>` (cada uno con su texto) y `</nav>`.
4. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>La barra inferior</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body>

  </body>
</html>
```

#### Inspector
```
body[class~="min-h-screen"][class~="flex"][class~="flex-col"] #
main[class~="flex-1"] #
nav[class~="flex"] #
nav > a[class~="flex-1"] #
```

#### Salida esperada
```
body[class~="min-h-screen"][class~="flex"][class~="flex-col"] #: 1
main[class~="flex-1"] #: 1
nav[class~="flex"] #: 1
nav > a[class~="flex-1"] #: 4
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Barra inferior con Tailwind</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body class="flex min-h-screen flex-col bg-slate-950 text-slate-200">
    <main class="flex-1 p-4">Contenido</main>
    <nav aria-label="Secciones" class="flex border-t border-slate-800 bg-slate-900 text-xs">
      <a href="#" class="flex flex-1 flex-col items-center py-2 text-slate-400"><span aria-hidden="true">🗺</span>Campañas</a>
      <a href="#" class="flex flex-1 flex-col items-center py-2 text-slate-400"><span aria-hidden="true">📖</span>Lecciones</a>
      <a href="#" aria-current="page" class="flex flex-1 flex-col items-center py-2 text-cyan-400"><span aria-hidden="true">⚔</span>Arena</a>
      <a href="#" class="flex flex-1 flex-col items-center py-2 text-slate-400"><span aria-hidden="true">🌳</span>Árbol</a>
    </nav>
  </body>
</html>
```

#### Al superarla
La barra baja al fondo y ahí se queda, haya poco o mucho contenido. Teo prueba con una sola palabra en la página: la barra, abajo.

#### Imagen
- La ventana de la cabaña con una cinta de cuatro vitrales iguales pegada al borde de abajo.
- Teo empuja la cinta hacia abajo con las dos manos; Iris mide los vitrales; Gheco duerme sobre la cinta.

### Micro-misión R03-N03-P6 · El tablero

```meta
lugar: La cabaña y el castillo
personajes: Iris, Gheco, Teo
recompensa: xp 15, monedas 6
antes: R03-N03-M2
```

#### Escena
Teo quiere un tablero con sus estadísticas: la experiencia arriba, grande, y la racha y los nodos abajo, una al lado de la otra.
—Dos columnas, y la primera que ocupe las dos.

#### Gheco sugiere
`grid grid-cols-2` arma dos columnas. `col-span-2` hace que un elemento ocupe las dos.

#### Desafío
Un tablero de dos columnas donde la primera estadística ocupa todo el ancho. Escribí todo **adentro del `<body>`**.

1. Un contenedor: `<div class="grid grid-cols-2">` y su `</div>`.
2. Adentro, **tres** `div`, todos con la clase `rounded-xl` (con el dato que quieras).
3. Al **primero** sumale `col-span-2`: `<div class="rounded-xl col-span-2">`.

**Se comprueba:** un contenedor con `grid` y `grid-cols-2`, tres `div` adentro con `rounded-xl` y uno de ellos con `col-span-2`.

#### Pasos
1. En el `body`: `<div class="grid grid-cols-2">`.
2. Adentro, tres `<div class="rounded-xl">` con un dato cada uno.
3. Al primero sumale `col-span-2`: `<div class="rounded-xl col-span-2">`.
4. Cerrá con `</div>`.
5. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>El tablero</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body>

  </body>
</html>
```

#### Inspector
```
[class~="grid"][class~="grid-cols-2"] #
[class~="grid-cols-2"] > div[class~="rounded-xl"] #
[class~="grid-cols-2"] > div[class~="col-span-2"] #
```

#### Salida esperada
```
[class~="grid"][class~="grid-cols-2"] #: 1
[class~="grid-cols-2"] > div[class~="rounded-xl"] #: 3
[class~="grid-cols-2"] > div[class~="col-span-2"] #: 1
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Tablero de estadísticas</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body class="bg-slate-950 p-4 text-slate-200">
    <div class="grid grid-cols-2 gap-3">
      <div class="col-span-2 rounded-xl bg-slate-900 p-4">XP total<p class="font-mono text-3xl text-cyan-300">14.850</p></div>
      <div class="rounded-xl bg-slate-900 p-4">Racha<p class="font-mono text-2xl text-orange-400">45 días</p></div>
      <div class="rounded-xl bg-slate-900 p-4">Nodos<p class="font-mono text-2xl text-emerald-400">82</p></div>
    </div>
  </body>
</html>
```

#### Al superarla
El tablero de Teo queda colgado en la cabaña. La racha dice cuarenta y cinco días; Teo jura que es verdad.

#### Imagen
- Un tablero de vidrio con tres paneles: uno ancho arriba y dos chicos abajo, con lucecitas de colores.
- Teo señala el panel ancho; Iris cuenta lucecitas; Gheco enciende una.

### Prueba del sello

#### ¿Qué tres clases necesita una fila con un texto largo que se corta?

`flex-1` y `min-w-0` en el contenedor que crece (para que pueda achicarse) y `truncate` en el texto (que corta con `…`).

#### ¿Qué diferencia hay entre `space-y-2` y `gap-2`?

`space-y-2` pone un margen arriba de cada hijo menos el primero: funciona en cualquier contenedor, pero solo en vertical. `gap-2` es el espacio **entre** los hijos de un contenedor `flex` o `grid`, en las dos direcciones, y no se rompe si un hijo está oculto o la fila pasa a otra línea.

#### ¿Cómo hacés tres columnas donde la del medio es un 20 % más ancha?

Con columnas a medida: `grid grid-cols-[1fr_1.2fr_1fr]` (los guiones bajos son los espacios).

### Micro-misión R03-N03-P1 · La cornisa, con plantillas

```meta
lugar: La cabaña y el castillo
personajes: Iris, Tesela
carta: flex con clases | flex = display: flex · justify-between = space-between · items-center = align-items: center
recompensa: xp 10, oro 10
```

#### Escena
{mentor} le pide algo que parece imposible: rearmar la cornisa **sin escribir una sola regla de CSS**. —Todo lo de la regla flexible está en el cofre. Solo le cambiaron el nombre.

#### Gheco sugiere
`flex` es `display: flex`, `justify-between` es `justify-content: space-between` e `items-center`, `align-items: center`.

#### Desafío
Las clases de Tailwind también hacen Flexbox. Ponemos el escudo en una punta y los trofeos en la otra.

1. Agregale al `header` el atributo: `class="flex justify-between items-center"`

`flex` los pone en fila, `justify-between` los manda a las puntas e `items-center` los centra a lo alto. En ese orden.

**Se comprueba:** que el `class` del `header` sea exactamente `flex justify-between items-center`.

#### Pasos
1. Buscá `<header>`.
2. Cambialo por `<header class="flex justify-between items-center">`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<header>
  <span>Escudo</span>
  <span>Trofeos</span>
</header>
```

#### Inspector
```
header @class
```

#### Salida esperada
```
header @class: flex justify-between items-center
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<header class="flex justify-between items-center">
  <span>Escudo</span>
  <span>Trofeos</span>
</header>
```

#### Al superarla
El escudo y los trofeos se van a sus puntas. Iris no abrió el `style` ni una vez.

#### Imagen
- Una cornisa de vitral con un escudo a la izquierda y trofeos a la derecha.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) con plantillas en la mano.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) mira.

### Micro-misión R03-N03-P2 · Los botones con su espacio

```meta
lugar: La cabaña y el castillo
personajes: Iris, Teo
carta: gap | gap-4 = 1rem entre los hijos · sirve en flex y en grid
recompensa: xp 10, oro 10
```

#### Escena
Los cuatro botones están pegados. Teo les pone márgenes a mano, de a uno.

#### Gheco sugiere
`gap-4` deja `1rem` entre todos los hijos, sin tocarlos.

#### Desafío
Los enlaces están pegados. Les dejamos espacio entre ellos.

1. En el `class` del `nav`, después de `flex`, dejá un espacio y escribí `gap-4`.

Queda: `class="flex gap-4"`.

**Se comprueba:** que el `class` del `nav` sea exactamente `flex gap-4`.

#### Pasos
1. En el `class` del `nav`, después de `flex`, dejá un espacio y escribí `gap-4`.
2. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<nav class="flex">
  <a href="#">Taller</a>
  <a href="#">Encargos</a>
  <a href="#">Liga</a>
</nav>
```

#### Inspector
```
nav @class
```

#### Salida esperada
```
nav @class: flex gap-4
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<nav class="flex gap-4">
  <a href="#">Taller</a>
  <a href="#">Encargos</a>
  <a href="#">Liga</a>
</nav>
```

#### Al superarla
Los botones se separan parejo. Teo guarda sus márgenes en el bolsillo, por si algún día sirven.

#### Imagen
- Tres botones de vidrio separados por espacios iguales.
- Teo (15, flaco, pelo negro enrulado con purpurina, pecas, delantal manchado de todos los colores, cinturón con frascos de vidrio molido) guarda unas reglitas en el bolsillo.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) al lado.

### Micro-misión R03-N03-P3 · La malla de dos

```meta
lugar: La cabaña y el castillo
personajes: Iris, Gheco
carta: grid con clases | grid grid-cols-2 = dos columnas iguales · gap-4 el espacio
recompensa: xp 10, oro 10
```

#### Escena
Las tarjetas de la cabaña van de a dos, en malla.

#### Gheco sugiere
`grid grid-cols-2` arma una malla de dos columnas iguales; `gap-4`, el espacio.

#### Desafío
Los cuatro lugares están uno debajo del otro. Los ordenamos en dos columnas.

1. Agregale al `div` **de afuera** (el que envuelve a los otros cuatro) el atributo: `class="grid grid-cols-2 gap-4"`

Los cuatro `div` de adentro no se tocan.

**Se comprueba:** que el `class` del `div` de afuera sea exactamente `grid grid-cols-2 gap-4`.

#### Pasos
1. Buscá el primer `<div>` (el de afuera, sin clases).
2. Cambialo por `<div class="grid grid-cols-2 gap-4">`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<div>
  <div class="bg-cyan-400/20 p-4">Valle</div>
  <div class="bg-cyan-400/20 p-4">Puerto</div>
  <div class="bg-cyan-400/20 p-4">Forjas</div>
  <div class="bg-cyan-400/20 p-4">Imperio</div>
</div>
```

#### Inspector
```
body > div @class
```

#### Salida esperada
```
body > div @class: grid grid-cols-2 gap-4
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<div class="grid grid-cols-2 gap-4">
  <div class="bg-cyan-400/20 p-4">Valle</div>
  <div class="bg-cyan-400/20 p-4">Puerto</div>
  <div class="bg-cyan-400/20 p-4">Forjas</div>
  <div class="bg-cyan-400/20 p-4">Imperio</div>
</div>
```

#### Al superarla
Las cuatro tarjetas se ordenan de a dos. Gheco salta de una a otra, en diagonal.

#### Imagen
- Cuatro vidrios cian en una malla de dos por dos.
- Gheco (gecko de luz con antiparras) salta entre ellos.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) mira.

### Micro-misión R03-N03-P4 · Una columna en la cabaña

```meta
lugar: La cabaña y el castillo
personajes: Iris, Tesela
carta: flex-col | flex flex-col = uno debajo del otro · gap-2 el espacio
recompensa: xp 10, oro 10
```

#### Escena
En la ventanita de la cabaña, el formulario de acceso va en una sola columna: un campo debajo del otro.

#### Gheco sugiere
`flex flex-col` pone los hijos **uno debajo del otro**; `gap-2` los separa un poco.

#### Desafío
El formulario está todo en una línea. Queremos cada cosa debajo de la otra, con un poco de espacio.

1. Agregale al `form` el atributo: `class="flex flex-col gap-2"`

`flex-col` quiere decir «en columna». Las clases del `input` y del `button` no se tocan.

**Se comprueba:** que el `class` del `form` sea exactamente `flex flex-col gap-2`.

#### Pasos
1. Buscá `<form>`.
2. Cambialo por `<form class="flex flex-col gap-2">`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<form>
  <label for="usuario">Usuario</label>
  <input id="usuario" class="border p-2">
  <button type="submit" class="bg-cyan-400 p-2">Entrar</button>
</form>
```

#### Inspector
```
form @class
```

#### Salida esperada
```
form @class: flex flex-col gap-2
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<form class="flex flex-col gap-2">
  <label for="usuario">Usuario</label>
  <input id="usuario" class="border p-2">
  <button type="submit" class="bg-cyan-400 p-2">Entrar</button>
</form>
```

#### Al superarla
El formulario cae en una columna prolija. {mentor} lo prueba en el espejito antes que en el castillo.

#### Imagen
- Un formulario de vidrio en una sola columna, en una ventanita de cabaña.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) lo mira en un espejito.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) al lado.

### Encargo R03-N03-E1 · El chat de soporte

```meta
obligatoria: no
entrega: codigo
entorno: navegador
monedas: 3
xp: 10
```

#### Consigna

Una tienda quiere un chat de soporte: los mensajes del cliente a la izquierda y los propios a la derecha (`self-start` / `self-end`), con un ancho máximo del 80 %.

#### Criterio de aprobación

- Los mensajes se alinean a cada lado con `self-start` y `self-end`.
- Ninguno ocupa más del 80 % (`max-w-[80%]`).

#### Cómo debe quedar

celular: capturas/R03-N03-E1-celular.webp
compu: capturas/R03-N03-E1-compu.webp

#### Código inicial

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>El chat de soporte</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body>

  </body>
</html>
```

#### Solución de referencia

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Chat de soporte</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body class="bg-gray-100 p-4">
    <ol class="mx-auto flex max-w-md flex-col gap-2">
      <li class="max-w-[80%] self-start rounded-2xl rounded-bl-none bg-white px-4 py-2 shadow">Hola, ¿en qué te ayudo?</li>
      <li class="max-w-[80%] self-end rounded-2xl rounded-br-none bg-green-600 px-4 py-2 text-white">No me llegó el pedido 1234.</li>
      <li class="max-w-[80%] self-start rounded-2xl rounded-bl-none bg-white px-4 py-2 shadow">Lo reviso y te aviso en 5 minutos.</li>
    </ol>
  </body>
</html>
```

## R03-N04 · Responsive con Tailwind

```meta
tipo: tema
padre: R03-N03
precio: 10
criatura: orc
temas: css.frameworks, css.responsive
usa: css.responsive
```

### Crónica

Desde el Valle de la Serpiente llega un encargo de **Ofidia**: quiere una ventana para mostrar sus pergaminos de datos, y la quiere ver bien en el espejo de bolsillo de cada aldeano y también en el gran salón.

Esta vez Iris saca el espejito antes de que {mentor} se lo alcance. {mentor} sonríe apenas y le muestra el truco más usado del cofre: un **prefijo** delante de cualquier plantilla. —`md:` significa «desde la ventana mediana en adelante». Lo que va sin prefijo es la cabaña. Lo demás, se agrega.

### Objetivos

Hacer layouts responsive con los prefijos `sm:`, `md:`, `lg:`, `xl:` y rehacer el nodo «Responsive: celular primero» (barra inferior en el celular, menú arriba en la computadora, grilla de 1→2→4 y hero de 1→2 columnas) solo con clases.

### Antes de empezar

- Mobile first con media queries («Responsive: celular primero»). Flex y Grid con Tailwind («Flex y Grid con Tailwind»).

### Explicación

#### Los prefijos
| Prefijo | Desde | Equivale a |
|---|---|---|
| (ninguno) | 0: **celular** | estilos base |
| `sm:` | 40rem (640 px) | `@media (min-width: 40rem)` |
| `md:` | 48rem (768 px) | |
| `lg:` | 64rem (1024 px) | |
| `xl:` | 80rem (1280 px) | |
| `2xl:` | 96rem (1536 px) | |

**`md:flex` NO significa "en tablets"**: significa "desde 48rem en adelante". Por eso se escribe primero lo del celular y después lo que cambia:
```html
<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">   <!-- 1 → 2 → 4 -->
<nav class="hidden md:flex">                                   <!-- oculto → visible -->
<nav class="fixed bottom-0 md:hidden">                         <!-- visible → oculto -->
<h1 class="text-3xl sm:text-4xl lg:text-5xl">                  <!-- crece -->
<div class="flex flex-col sm:flex-row">                        <!-- apilado → en fila -->
```
Para un rango cerrado existe `max-*`: `md:max-lg:hidden` = oculto solo entre md y lg.

#### El contenedor
`mx-auto max-w-7xl px-4`: centrado, como mucho 80 rem, con margen a los costados en el celular. Se repite en la cabecera y en el `main` para que todo quede alineado.

#### Lo de siempre, con clases
`sticky top-0 z-10` (cabecera pegada), `fixed inset-x-0 bottom-0` (barra inferior), `pb-16 md:pb-0` (lugar para la barra solo cuando existe), `backdrop-blur` (desenfoca lo que pasa por detrás de la cabecera semitransparente).

#### El ejemplo

La misma página de el nodo «Responsive: celular primero». Abajo, un indicador muestra qué prefijo está activo.

#### Cómo se ve el ejemplo

Igual que el nodo «Responsive: celular primero»: celular con botones apilados, una columna y barra fija abajo; computadora con menú en la cabecera, hero en dos columnas, botones en fila y 4 cursos por fila.

### Código de ejemplo

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Responsive con Tailwind</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <!-- pb-16 en el celular (lugar para la barra fija); md:pb-0 desde 48rem -->
  <body class="bg-slate-950 pb-16 text-slate-200 antialiased md:pb-0">
    <header class="sticky top-0 z-10 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
      <div class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <a href="#" class="flex items-center gap-2 font-extrabold">
          <img src="/img/cursos/html/gheco-logo.webp" alt="" width="36" height="36" class="rounded-lg ring-1 ring-cyan-400/40">
          <span>GhecoSoft <span class="text-cyan-400">-Code</span></span>
        </a>
        <!-- hidden = display:none; md:flex = desde 48rem, display:flex -->
        <nav aria-label="Principal" class="hidden gap-6 text-sm md:flex">
          <a href="#cursos" class="hover:text-cyan-400">Cursos</a>
          <a href="#" class="hover:text-cyan-400">Rutas</a>
          <a href="#" class="hover:text-cyan-400">Top 10</a>
          <a href="#" class="hover:text-cyan-400">Bóveda de tokens</a>
        </nav>
        <p class="font-mono text-sm">⚡ 1.450 <span class="hidden sm:inline">· 🔥 12</span></p>
      </div>
    </header>

    <main class="mx-auto max-w-7xl space-y-12 px-4 py-6 lg:py-12">
      <!-- Hero: 1 columna; desde lg, 2 columnas -->
      <section aria-labelledby="titulo" class="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-center">
        <div>
          <h1 id="titulo" class="text-3xl leading-tight font-extrabold sm:text-4xl lg:text-5xl">
            Aprendé a programar avanzando por tu <span class="text-cyan-400">árbol de habilidades</span>.
          </h1>
          <p class="mt-3 text-slate-400 lg:text-lg">Compilá algoritmos reales y competí por el rango Supremo.</p>
          <!-- Botones: apilados en el celular, en fila desde sm -->
          <div class="mt-6 flex flex-col gap-3 sm:flex-row">
            <a href="#" class="rounded-lg bg-cyan-400 px-5 py-3 text-center font-semibold text-slate-950">Explorar cursos →</a>
            <a href="#" class="rounded-lg border border-slate-700 px-5 py-3 text-center font-semibold text-cyan-400">Ver leaderboard</a>
          </div>
        </div>
        <div class="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <p class="font-semibold">Entrá a tu cuenta</p>
          <p class="mt-1 text-sm text-slate-400">Formulario completo en el nodo «El panel central: hero y acceso».</p>
        </div>
      </section>

      <!-- Grilla: 1 → 2 (sm) → 4 (lg) columnas -->
      <section id="cursos" aria-labelledby="titulo-cursos">
        <h2 id="titulo-cursos" class="mb-4 text-xl font-bold lg:text-2xl">Rutas de entrenamiento</h2>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <article class="rounded-xl border border-cyan-400/60 bg-slate-900 p-4">C++ Moderno</article>
          <article class="rounded-xl border border-slate-800 bg-slate-900 p-4">SDL3 &amp; Game Loops</article>
          <article class="rounded-xl border border-slate-800 bg-slate-900 p-4">OpenGL 4.6</article>
          <article class="rounded-xl border border-slate-800 bg-slate-900 p-4">WebAssembly</article>
          <article class="rounded-xl border border-slate-800 bg-slate-900 p-4">Python</article>
          <article class="rounded-xl border border-slate-800 bg-slate-900 p-4">Spring Boot</article>
          <article class="rounded-xl border border-slate-800 bg-slate-900 p-4">TypeScript</article>
          <article class="rounded-xl border border-slate-800 bg-slate-900 p-4">Phaser</article>
        </div>
      </section>

      <p class="font-mono text-sm text-cyan-400">
        <span class="sm:hidden">celular (&lt; sm)</span>
        <span class="hidden sm:inline md:hidden">sm: 40rem o más</span>
        <span class="hidden md:inline lg:hidden">md: 48rem o más</span>
        <span class="hidden lg:inline">lg: 64rem o más</span>
      </p>
    </main>

    <!-- Barra inferior: fija y SOLO en el celular (md:hidden) -->
    <nav aria-label="Secciones" class="fixed inset-x-0 bottom-0 z-10 flex h-16 border-t border-slate-800 bg-slate-900 text-xs md:hidden">
      <a href="#cursos" class="flex flex-1 flex-col items-center justify-center text-slate-400"><span aria-hidden="true">🗺</span>Campañas</a>
      <a href="#" class="flex flex-1 flex-col items-center justify-center text-slate-400"><span aria-hidden="true">📖</span>Lecciones</a>
      <a href="#" aria-current="page" class="flex flex-1 flex-col items-center justify-center text-cyan-400"><span aria-hidden="true">⚔</span>Arena</a>
      <a href="#" class="flex flex-1 flex-col items-center justify-center text-slate-400"><span aria-hidden="true">🌳</span>Árbol</a>
    </nav>
  </body>
</html>
```

### Así se ve

celular: capturas/R03-N04-ejemplo-celular.webp
compu: capturas/R03-N04-ejemplo-compu.webp

### ¿Para qué sirve?

En cualquier proyecto con Tailwind, el diseño adaptable se escribe así: una clase para el celular y otra con prefijo para pantallas más grandes, en la misma línea. Es muchísimo más rápido que mantener media queries en un archivo aparte, y se ve de un vistazo cómo cambia cada pieza.

### Errores habituales

**Ogro: pensar en «desktop first»**: `lg:hidden` en un elemento que solo querés en la computadora lo oculta **en la computadora**. Lo correcto es `hidden lg:block`.

**Ogro: prefijo sin la base**: con `md:grid-cols-2` sin `grid`, no hay grilla a la que cambiarle las columnas.

**Troll: la barra fija tapa el final**: falta `pb-16` en el `body` (y `md:pb-0` para sacarlo cuando la barra desaparece).

**Orco del Desborde: algo con ancho fijo** (`w-[500px]`) se sale en el celular. Usá `w-full max-w-[500px]`.

### Micro-misión R03-N04-P5 · La fila adaptable

```meta
lugar: La mesa de los pergaminos de Ofidia
personajes: Iris, Gheco, Nora
recompensa: xp 15, monedas 6
antes: R03-N04-M1
```

#### Escena
Nora arma la tabla de posiciones para la mesa de Ofidia. En el celular solo entran tres datos; en la compu, cinco.
—Que los dos de más aparezcan solos cuando hay lugar.

#### Gheco sugiere
`hidden md:block` esconde algo en el celular y lo muestra desde `md`. La fila es `flex` en el celular y pasa a grilla con `md:grid` y unas columnas a medida.

#### Desafío
Una fila del ranking que en el celular muestra lo justo y en la compu muestra todo. Escribí todo **adentro del `<body>`**.

1. La fila: `<div class="flex md:grid">` y su `</div>`.
2. Adentro, **cinco** `span`: el puesto, el nombre, la especialidad, la racha y los puntos.
3. La especialidad y la racha no entran en el celular: a esos dos `span` ponerles `class="hidden md:block"`.

**Se comprueba:** un `div` con `flex` y `md:grid`, cinco `span` adentro, y dos de ellos con `hidden` y `md:block`.

#### Pasos
1. En el `body`: `<div class="flex md:grid">`.
2. Adentro, cinco `span`: puesto, nombre, especialidad, racha y puntos.
3. A la especialidad y a la racha: `<span class="hidden md:block">`.
4. Cerrá con `</div>`.
5. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>La fila adaptable</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body>

  </body>
</html>
```

#### Inspector
```
div[class~="flex"][class~="md:grid"] #
div[class~="md:grid"] > span #
span[class~="hidden"][class~="md:block"] #
```

#### Salida esperada
```
div[class~="flex"][class~="md:grid"] #: 1
div[class~="md:grid"] > span #: 5
span[class~="hidden"][class~="md:block"] #: 2
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Fila del ranking adaptable</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body class="bg-slate-950 p-4 text-slate-200">
    <!-- Celular: puesto, nombre y puntos. Desde md aparecen especialidad y racha -->
    <div class="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 md:grid md:grid-cols-[3rem_1fr_1fr_6rem_6rem]">
      <span class="font-mono text-cyan-400">#04</span>
      <span class="min-w-0 flex-1 truncate font-semibold">@ZeroByte_Arg</span>
      <span class="hidden text-slate-400 md:block">C++ Moderno / Memory Guru</span>
      <span class="hidden md:block">🔥 14d</span>
      <span class="text-right font-mono">10.900 XP</span>
    </div>
  </body>
</html>
```

#### Al superarla
En el celular la fila muestra lo justo; en la compu, todo. Ofidia mira la tabla y no dice nada, que es su forma de aprobar.

#### Imagen
- Una mesa con pergaminos enrollados y una fila de cinco plaquitas de vidrio de colores, dos de ellas más tenues.
- Nora acomoda las plaquitas; Iris enciende las dos tenues con un dedo; Gheco duerme sobre un pergamino.

### Micro-misión R03-N04-P6 · El texto que crece

```meta
lugar: La mesa de los pergaminos de Ofidia
personajes: Iris, Gheco, Nora
recompensa: xp 15, monedas 6
antes: R03-N04-M2
```

#### Escena
El título de la liga en el celular queda enorme y en la compu, chiquito.
—Al revés —dice Nora—. Que crezca con la pantalla. Y el párrafo, que no se estire de punta a punta.

#### Gheco sugiere
Las clases con prefijo valen desde ese ancho: `text-2xl sm:text-4xl lg:text-6xl`. Un ancho máximo para el párrafo, como `lg:max-w-xl`, deja los renglones cómodos de leer.

#### Desafío
Un título que crece con la pantalla y un párrafo que no se estira de más. Escribí todo **adentro del `<body>`**.

1. El título: `<h1 class="text-2xl sm:text-4xl lg:text-6xl">` con un texto y su `</h1>`.
2. Un párrafo: `<p class="lg:max-w-xl">` con un texto y su `</p>`.

Sin prefijo vale para el celular; `sm:` desde una pantalla chica y `lg:` desde una grande.

**Se comprueba:** el `h1` con `text-2xl`, `sm:text-4xl` y `lg:text-6xl`, y un párrafo con `lg:max-w-xl`.

#### Pasos
1. En el `body`: `<h1 class="text-2xl sm:text-4xl lg:text-6xl">` con un texto y `</h1>`.
2. Debajo: `<p class="lg:max-w-xl">` con un texto y `</p>`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>El texto que crece</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body>

  </body>
</html>
```

#### Inspector
```
h1[class~="text-2xl"][class~="sm:text-4xl"][class~="lg:text-6xl"] #
p[class~="lg:max-w-xl"] #
```

#### Salida esperada
```
h1[class~="text-2xl"][class~="sm:text-4xl"][class~="lg:text-6xl"] #: 1
p[class~="lg:max-w-xl"] #: 1
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Texto que crece</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body class="bg-slate-950 p-4 text-slate-200 md:p-10">
    <h1 class="text-2xl font-black sm:text-4xl lg:text-6xl">Liga Obsidiana</h1>
    <p class="mt-2 text-sm text-slate-400 lg:max-w-xl lg:text-lg">El texto, el padding y el ancho de línea crecen con la pantalla.</p>
  </body>
</html>
```

#### Al superarla
El título crece con la pantalla como un vitral que se agranda al acercarse. Nora lo mira en las tres pantallas, una por una.

#### Imagen
- Tres pergaminos desplegados uno al lado del otro, cada uno más grande que el anterior, con un título de vidrio que crece.
- Nora compara los tres pergaminos; Iris sostiene el más grande; Gheco se para sobre el más chico.

### Prueba del sello

#### ¿Qué significa `md:` exactamente?

"Desde 48 rem (768 px) **en adelante**". No significa "en tablets": `md:flex` también se aplica en una pantalla de 1920 px.

#### ¿Cómo mostrás algo **solo** en el celular? ¿Y solo en la computadora?

Solo en el celular: visible y con `md:hidden`. Solo en la compu: `hidden md:block` (o `hidden md:flex`): oculto de entrada y visible desde `md`.

#### ¿Por qué el mismo `mx-auto max-w-7xl px-4` va en la cabecera y en el `main`?

Para que el contenido de las dos partes quede **alineado** con los mismos bordes: el mismo ancho máximo, centrado, y el mismo margen a los costados en el celular.

### Micro-misión R03-N04-P1 · Los pergaminos de Ofidia

```meta
lugar: La mesa de los pergaminos de Ofidia
personajes: Iris, Tesela
carta: Prefijos | sin prefijo = la cabaña (celular) · md: desde 768 px · lg: desde 1024 px
recompensa: xp 10, oro 10
```

#### Escena
Desde el Valle llega un encargo de **Ofidia**: una ventana para sus pergaminos, que se vea bien en el espejo de bolsillo de cada aldeano y en el gran salón. Iris saca el espejito antes de que {mentor} se lo alcance.

#### Gheco sugiere
En Tailwind, una clase **sin prefijo** vale siempre, también en el celular (la «cabaña»). Con un prefijo de tamaño, vale **desde** ese ancho de pantalla en adelante:

```html
<div class="grid md:grid-cols-2">
```

En el celular, una columna; desde la ventana mediana (`md`), dos columnas. Es como una `@media (min-width: …)`, pero en la clase.

#### Desafío
En el celular los pergaminos van uno debajo del otro. Desde una pantalla mediana, queremos dos columnas. Eso se hace con el prefijo `md:`.

1. En el `class` del `div` de afuera, después de `gap-4`, dejá un espacio y escribí `md:grid-cols-2`.

Queda: `class="grid gap-4 md:grid-cols-2"`. Mirá la vista previa en *Celular* y en *Compu*.

**Se comprueba:** que el `class` del `div` de afuera sea exactamente `grid gap-4 md:grid-cols-2`.

#### Pasos
1. En el `class` del `div` de afuera, después de `gap-4`, dejá un espacio y escribí `md:grid-cols-2`.
2. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<div class="grid gap-4">
  <div class="bg-emerald-400/20 p-4">Pergamino de los ríos</div>
  <div class="bg-emerald-400/20 p-4">Pergamino de las cosechas</div>
</div>
```

#### Inspector
```
body > div @class
```

#### Salida esperada
```
body > div @class: grid gap-4 md:grid-cols-2
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<div class="grid gap-4 md:grid-cols-2">
  <div class="bg-emerald-400/20 p-4">Pergamino de los ríos</div>
  <div class="bg-emerald-400/20 p-4">Pergamino de las cosechas</div>
</div>
```

#### Al superarla
En *Celular*, uno debajo del otro; en *Compu*, de a dos. Ofidia manda las gracias con una serpiente de luz que se enrosca en el marco.

#### Imagen
- Una ventana con dos pergaminos verdes, en la cabaña uno debajo del otro y en el salón lado a lado.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) con el espejito.
- Ofidia (la líder del Valle de la Serpiente, con una túnica verde y una serpiente de luz enroscada en el brazo) en un vitral, saludando.

### Micro-misión R03-N04-P2 · El menú del castillo

```meta
lugar: La mesa de los pergaminos de Ofidia
personajes: Iris, Gheco
carta: Esconder y mostrar | hidden = no se ve · md:flex = desde md se ve como flex
recompensa: xp 10, oro 10
```

#### Escena
El menú largo no entra en la cabaña: en la cabaña va el menú de abajo, y el largo solo en el castillo.

#### Gheco sugiere
`hidden` lo esconde; `md:flex` lo muestra (como flex) desde la ventana mediana.

#### Desafío
Este menú no tiene que verse en el celular, pero sí en una pantalla mediana o más grande.

1. Agregale al `nav` el atributo: `class="hidden md:flex gap-4"`

`hidden` lo esconde siempre, y `md:flex` lo vuelve a mostrar, en fila, desde la pantalla mediana. En ese orden. Probalo en *Celular* y en *Compu*.

**Se comprueba:** que el `class` del `nav` sea exactamente `hidden md:flex gap-4`.

#### Pasos
1. Buscá `<nav>`.
2. Cambialo por `<nav class="hidden md:flex gap-4">`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<nav>
  <a href="#">Taller</a>
  <a href="#">Encargos</a>
  <a href="#">Liga</a>
  <a href="#">Contacto</a>
</nav>
```

#### Inspector
```
nav @class
```

#### Salida esperada
```
nav @class: hidden md:flex gap-4
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<nav class="hidden md:flex gap-4">
  <a href="#">Taller</a>
  <a href="#">Encargos</a>
  <a href="#">Liga</a>
  <a href="#">Contacto</a>
</nav>
```

#### Al superarla
En *Celular* el menú desaparece; en *Compu*, vuelve. Gheco aparece y desaparece con él, para hacerse el mago.

#### Imagen
- Un menú de vidrio que aparece en un ventanal grande y se esconde en una ventanita.
- Gheco (gecko de luz con antiparras) haciendo de mago.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) se ríe.

### Micro-misión R03-N04-P3 · El título que crece

```meta
lugar: La mesa de los pergaminos de Ofidia
personajes: Iris, Nora
carta: Tamaños por pantalla | text-2xl md:text-4xl · en la cabaña chico, en el castillo grande
recompensa: xp 10, oro 10
```

#### Escena
El título de los pergaminos es enorme en la cabaña y se parte en cuatro renglones.

#### Gheco sugiere
Primero el tamaño de la cabaña (`text-2xl`), y con `md:text-4xl` crece en el castillo.

#### Desafío
El título es enorme en el celular. Queremos que sea mediano en el celular y grande en la compu.

1. En el `class` del `h1`, borrá `text-5xl`.
2. Dejá: `class="text-2xl md:text-4xl font-bold"`

Primero el tamaño del celular (`text-2xl`), después el de la pantalla mediana (`md:text-4xl`) y al final `font-bold`.

**Se comprueba:** que el `class` del `h1` sea exactamente `text-2xl md:text-4xl font-bold`.

#### Pasos
1. En el `class` del `h1`, cambiá `text-5xl` por `text-2xl md:text-4xl`.
2. Tiene que quedar `class="text-2xl md:text-4xl font-bold"`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<h1 class="text-5xl font-bold">Los pergaminos de Ofidia</h1>
```

#### Inspector
```
h1 @class
```

#### Salida esperada
```
h1 @class: text-2xl md:text-4xl font-bold
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<h1 class="text-2xl md:text-4xl font-bold">Los pergaminos de Ofidia</h1>
```

#### Al superarla
El título entra en un renglón en la cabaña y crece en el castillo.

#### Imagen
- Un título de vitral chico en una ventanita y grande en un ventanal.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) compara las dos ventanas.
- Nora (30, ciega, alta, piel oscura, trenzas finas con un broche de vidrio, túnica gris perla, guantes sin dedos, bastón de vidrio) toca el marco.

### Micro-misión R03-N04-P4 · El contenedor del salón

```meta
lugar: La mesa de los pergaminos de Ofidia
personajes: Iris, Tesela
carta: Contenedor | mx-auto centra · max-w-5xl pone un ancho máximo · px-4 deja aire a los costados
recompensa: xp 10, oro 10
```

#### Escena
En el gran salón, el texto de los pergaminos se estira de pared a pared y no hay quien lo lea.

#### Gheco sugiere
`max-w-5xl` le pone un ancho máximo, `mx-auto` lo centra y `px-4` deja aire a los costados en la cabaña.

#### Desafío
En una compu ancha, el texto ocupa toda la pantalla y cuesta leerlo. Le ponemos un ancho máximo y lo centramos.

1. Agregale al `main` el atributo: `class="mx-auto max-w-5xl px-4"`

`max-w-5xl` es el ancho máximo, `mx-auto` lo centra y `px-4` deja aire a los costados en el celular. En ese orden.

**Se comprueba:** que el `class` del `main` sea exactamente `mx-auto max-w-5xl px-4`.

#### Pasos
1. Buscá `<main>`.
2. Cambialo por `<main class="mx-auto max-w-5xl px-4">`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<main>
  <p>Los pergaminos cuentan los ríos, las cosechas y las lunas del Valle.</p>
</main>
```

#### Inspector
```
main @class
```

#### Salida esperada
```
main @class: mx-auto max-w-5xl px-4
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<main class="mx-auto max-w-5xl px-4">
  <p>Los pergaminos cuentan los ríos, las cosechas y las lunas del Valle.</p>
</main>
```

#### Al superarla
El texto se queda en el medio del salón, de un ancho que se lee. {mentor} se saca el monóculo, lo mira y se lo vuelve a poner. Todavía no.

#### Imagen
- Un salón enorme con un pergamino centrado de ancho cómodo.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) con el monóculo en la mano.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) espera.

### Encargo R03-N04-E1 · La portada de la inmobiliaria

```meta
obligatoria: no
entrega: codigo
entorno: navegador
monedas: 3
xp: 10
```

#### Consigna

Una inmobiliaria quiere su portada: el título centrado en el celular y alineado a la izquierda desde `md`, y las propiedades en **1 → 2 → 3** columnas.

#### Criterio de aprobación

- El título usa `text-center md:text-left`.
- Las propiedades pasan de 1 a 2 y a 3 columnas con prefijos.

#### Cómo debe quedar

celular: capturas/R03-N04-E1-celular.webp
compu: capturas/R03-N04-E1-compu.webp

#### Código inicial

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>La portada de la inmobiliaria</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body>

  </body>
</html>
```

#### Solución de referencia

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Inmobiliaria Costa</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body class="bg-white text-slate-800">
    <main class="mx-auto max-w-6xl px-4 py-8">
      <h1 class="text-center text-3xl font-bold md:text-left md:text-5xl">Encontrá tu casa en la costa</h1>
      <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <article class="rounded-xl border p-4"><h2 class="font-semibold">Casa 3 ambientes</h2><p class="text-slate-500">USD 85.000</p></article>
        <article class="rounded-xl border p-4"><h2 class="font-semibold">Depto. frente al mar</h2><p class="text-slate-500">USD 120.000</p></article>
        <article class="rounded-xl border p-4"><h2 class="font-semibold">Lote 600 m²</h2><p class="text-slate-500">USD 30.000</p></article>
      </div>
    </main>
  </body>
</html>
```

## R03-N05 · Estados y transiciones

```meta
tipo: tema
padre: R03-N04
precio: 10
criatura: troll
temas: css.animaciones, css.frameworks
usa: html.formularios
```

### Crónica

Un vitral vivo cambia con la luz: brilla cuando alguien se acerca y se oscurece cuando no se puede pasar. Teo toca una tarjeta y no pasa nada. —¿Está rota?

Nora la recorre con el teclado, una tecla por vez, y tampoco pasa nada: no sabe dónde está parada. —No está rota —dice {mentor}—. Está **muda**. Toda pieza que se puede tocar tiene que responder: al mouse, al dedo y al teclado.

### Objetivos

Dar respuesta visual a la interacción con **variantes** de estado (`hover:`, `focus-visible:`, `active:`, `disabled:`), reaccionar al estado de un padre (`group`), de un hermano (`peer`) o de lo que hay adentro (`has-`), y animar los cambios con `transition`. Todo sin JavaScript.

### Antes de empezar

- Utilidades y responsive con Tailwind (de «Las utilidades» a «Responsive con Tailwind»). Formularios («Formularios»).

### Explicación

#### Variantes: "esta clase, solo cuando…"
| Variante | Cuándo se aplica |
|---|---|
| `hover:` | el mouse está encima (en el celular casi no existe: no dependas de él) |
| `focus-visible:` | tiene el foco **con teclado** (Tab): ¡imprescindible para la accesibilidad! |
| `focus:` | tiene el foco (también con clic o toque) |
| `active:` | se está apretando |
| `disabled:` | el elemento está desactivado |
| `user-invalid:` | el campo es inválido **después** de que la persona lo tocó |
| `placeholder:` | el texto de ayuda del campo |
| `open:` | un `details` está abierto |
| `aria-[current=page]:` | el elemento tiene `aria-current="page"` |
| `motion-reduce:` | la persona pidió en su sistema "reducir movimiento" |

Se combinan con los prefijos de tamaño: `md:hover:underline`.

#### Padre, hermano, contenido
| Técnica | Cómo | Ejemplo |
|---|---|---|
| **group** | `group` en el padre, `group-hover:` en los hijos | al pasar sobre la tarjeta, el título se pone cian |
| **peer** | `peer` en un elemento, `peer-checked:` / `peer-user-invalid:` en un **hermano que viene después** | mensaje de error debajo del campo; interruptor |
| **has** | `has-checked:` en el contenedor | la etiqueta del filtro se pinta si su radio está elegido |

`sr-only` esconde algo **a la vista** pero no al lector de pantalla: los radios de los filtros siguen existiendo (y se manejan con el teclado), solo que lo que se ve es la etiqueta.

#### Transiciones
`transition` anima los cambios de color, sombra, opacidad y movimiento (150 ms por defecto); `duration-300` lo hace más lento. `hover:-translate-y-1` levanta la tarjeta, `active:scale-95` la "aprieta". Con `motion-reduce:transition-none` se respeta a quien se marea con las animaciones.

#### El ejemplo

Botones, tarjeta con `group`, filtros con `has-checked`, campo de email con `user-invalid` y `peer`, y menú con `aria-current`.

**Probalo**: pasá el mouse, apretá Tab para recorrer con el teclado, escribí un email sin `@` y salí del campo, tocá los filtros.

#### Cómo se ve el ejemplo

La captura muestra el estado inicial. Interactuando: el botón brilla y se achica al apretarlo; la tarjeta sube, se ilumina su borde y aparece "Entrenar →"; el filtro elegido se pinta de cian; con un email inválido, el borde se pone rojo y aparece "Ese email no es válido."; con Tab, cada control muestra un contorno cian.

### Código de ejemplo

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Estados y transiciones</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body class="bg-slate-950 p-5 text-slate-200 antialiased">
    <main class="mx-auto max-w-3xl space-y-10">
      <!-- 1) Boton con hover, foco de teclado y "apretado" -->
      <section aria-labelledby="t1" class="space-y-3">
        <h2 id="t1" class="font-mono text-xs tracking-widest text-cyan-400 uppercase">1 · Botones</h2>
        <div class="flex flex-wrap gap-3">
          <button type="button" class="rounded-lg bg-cyan-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300 hover:shadow-lg hover:shadow-cyan-400/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 active:scale-95">Entrar a la terminal →</button>
          <button type="button" disabled class="rounded-lg bg-cyan-400 px-5 py-3 font-semibold text-slate-950 disabled:cursor-not-allowed disabled:opacity-40">Desactivado</button>
        </div>
      </section>

      <!-- 2) Tarjeta: al pasar sobre el PADRE (group) cambian los hijos -->
      <section aria-labelledby="t2" class="space-y-3">
        <h2 id="t2" class="font-mono text-xs tracking-widest text-cyan-400 uppercase">2 · Tarjeta con group-hover</h2>
        <a href="#" class="group block rounded-xl border border-slate-800 bg-slate-900 p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/60 hover:shadow-xl hover:shadow-cyan-500/10 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
          <p class="font-mono text-xs text-slate-400">MOD-10</p>
          <h3 class="mt-1 font-semibold transition group-hover:text-cyan-300">OpenGL 4.6 &amp; GLSL</h3>
          <p class="mt-3 text-sm text-slate-400">Shaders, texturas e iluminación Phong.</p>
          <p class="mt-4 text-sm text-cyan-400 opacity-0 transition group-hover:opacity-100">Entrenar →</p>
        </a>
      </section>

      <!-- 3) Filtros sin JavaScript: radios escondidos + has-checked en la etiqueta -->
      <section aria-labelledby="t3" class="space-y-3">
        <h2 id="t3" class="font-mono text-xs tracking-widest text-cyan-400 uppercase">3 · Filtros (has-checked)</h2>
        <fieldset class="flex flex-wrap gap-2">
          <legend class="sr-only">Filtrar rutas</legend>
          <label class="cursor-pointer rounded-md border border-slate-700 px-3 py-1 text-sm transition has-checked:border-cyan-400 has-checked:bg-cyan-400 has-checked:text-slate-950 has-focus-visible:outline-2 has-focus-visible:outline-cyan-300">
            <input type="radio" name="filtro" class="sr-only" checked> Todos (23)
          </label>
          <label class="cursor-pointer rounded-md border border-slate-700 px-3 py-1 text-sm transition has-checked:border-cyan-400 has-checked:bg-cyan-400 has-checked:text-slate-950 has-focus-visible:outline-2 has-focus-visible:outline-cyan-300">
            <input type="radio" name="filtro" class="sr-only"> Bajo nivel / C++
          </label>
          <label class="cursor-pointer rounded-md border border-slate-700 px-3 py-1 text-sm transition has-checked:border-cyan-400 has-checked:bg-cyan-400 has-checked:text-slate-950 has-focus-visible:outline-2 has-focus-visible:outline-cyan-300">
            <input type="radio" name="filtro" class="sr-only"> Gráficos &amp; Shaders
          </label>
        </fieldset>
      </section>

      <!-- 4) Campo con foco y error (user-invalid: solo despues de que la persona escribio) -->
      <section aria-labelledby="t4" class="space-y-3">
        <h2 id="t4" class="font-mono text-xs tracking-widest text-cyan-400 uppercase">4 · Formularios</h2>
        <form action="#" class="max-w-sm space-y-1">
          <label for="email" class="block text-xs tracking-wider text-slate-400 uppercase">Email</label>
          <input id="email" type="email" required placeholder="kira@codexia.dev" class="peer w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 placeholder:text-slate-600 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 focus:outline-none user-invalid:border-red-400">
          <p class="hidden text-sm text-red-400 peer-user-invalid:block">Ese email no es válido.</p>
          <button type="submit" class="mt-2 rounded-lg border border-slate-700 px-4 py-2 text-sm hover:border-cyan-400">Suscribirme</button>
        </form>
      </section>

      <!-- 5) Menu: el enlace de la pagina actual se marca con aria-current -->
      <section aria-labelledby="t5" class="space-y-3">
        <h2 id="t5" class="font-mono text-xs tracking-widest text-cyan-400 uppercase">5 · Enlace actual</h2>
        <nav aria-label="Ejemplo" class="flex gap-2 text-sm">
          <a href="#" class="rounded-md px-3 py-1.5 text-slate-400 hover:text-slate-200">Cursos</a>
          <a href="#" aria-current="page" class="rounded-md px-3 py-1.5 text-slate-400 hover:text-slate-200 aria-[current=page]:bg-cyan-400/10 aria-[current=page]:text-cyan-300">Top 10</a>
          <a href="#" class="rounded-md px-3 py-1.5 text-slate-400 hover:text-slate-200">Bóveda</a>
        </nav>
      </section>
    </main>
  </body>
</html>
```

### Así se ve

celular: capturas/R03-N05-ejemplo-celular.webp
compu: capturas/R03-N05-ejemplo-compu.webp

### ¿Para qué sirve?

Un botón que cambia al pasar el mouse, un campo que se marca en rojo cuando está mal, un interruptor de "recordarme": son los detalles que hacen que una página se sienta como una aplicación. Y el foco visible con el teclado no es un adorno: es lo que permite usar la página a quien no puede usar un mouse.

### Errores habituales

**Ogro: `peer` después del hermano.** `peer-*` solo funciona en elementos que vienen
**después** del que tiene `peer` (es una regla de CSS: `~`).

**Ogro: quitar el contorno de foco** (`outline-none`) sin poner otro: quien navega con teclado no sabe dónde está. Si sacás el de fábrica, poné `focus-visible:outline-*` o `focus:ring-*`.

**Ogro: el error aparece antes de escribir.** Con `invalid:` el campo vacío y obligatorio ya está en rojo al cargar la página; `user-invalid:` espera a que la persona lo use.

**Esqueleto: un filtro hecho con `display: none` en el radio**: deja de funcionar con el teclado y el lector de pantalla. Usá `sr-only`.

### Micro-misión R03-N05-P5 · La fila con hover

```meta
lugar: El taller de Tesela
personajes: Iris, Gheco, Teo
recompensa: xp 15, monedas 6
antes: R03-N05-M1
```

#### Escena
Teo quiere que su fila del ranking reaccione cuando alguien pasa el mouse: que cambie el fondo, que el puesto se ponga cian y que aparezca una flechita.
—Y suave —dice—. Nada de golpes.

#### Gheco sugiere
`group` en la fila y `group-hover:` en sus partes: así cada parte reacciona cuando el mouse está sobre la fila entera. `transition` suaviza los cambios.

#### Desafío
Una fila del ranking que se ilumina entera al pasar el mouse. Escribí todo **adentro del `<body>`**.

1. La fila es un enlace: `<a href="#" class="group transition hover:bg-slate-800">` y su `</a>`.
2. Adentro, el puesto: `<span class="group-hover:text-cyan-400">#1</span>`.
3. Adentro también, una flecha que aparece solo con el mouse: `<span class="opacity-0 transition group-hover:opacity-100">></span>`.

(Podés sumar el nombre y los puntos en otros `span`.)

**Se comprueba:** el enlace con `group`, `transition` y `hover:bg-slate-800`; adentro, algo con `group-hover:text-cyan-400` y algo con `opacity-0`, `transition` y `group-hover:opacity-100`.

#### Pasos
1. En el `body`: `<a href="#" class="group transition hover:bg-slate-800">`.
2. Adentro: `<span class="group-hover:text-cyan-400">#1</span>`.
3. También adentro: `<span class="opacity-0 transition group-hover:opacity-100">></span>`.
4. Cerrá con `</a>`.
5. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>La fila con hover</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body>

  </body>
</html>
```

#### Inspector
```
a[class~="group"][class~="transition"][class~="hover:bg-slate-800"] #
a[class~="group"] [class~="group-hover:text-cyan-400"] #
a[class~="group"] [class~="opacity-0"][class~="transition"][class~="group-hover:opacity-100"] #
```

#### Salida esperada
```
a[class~="group"][class~="transition"][class~="hover:bg-slate-800"] #: 1
a[class~="group"] [class~="group-hover:text-cyan-400"] #: 1
a[class~="group"] [class~="opacity-0"][class~="transition"][class~="group-hover:opacity-100"] #: 1
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Fila con hover</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body class="bg-slate-950 p-4 text-slate-200">
    <a href="#" class="group flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 transition hover:border-cyan-400/60 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-cyan-300">
      <span class="font-mono text-slate-400 group-hover:text-cyan-400">4</span>
      <span class="flex-1 font-semibold">@ZeroByte_Arg</span>
      <span class="font-mono">10.900 XP</span>
      <span class="translate-x-0 text-cyan-400 opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100" aria-hidden="true">→</span>
    </a>
  </body>
</html>
```

#### Al superarla
Teo pasa el mouse por su fila una y otra vez, solo para ver aparecer la flechita.

#### Imagen
- Una fila de vidrio que se ilumina suave al acercar la mano, con una flechita cian que aparece en la punta.
- Teo pasa la mano por encima de la fila; Iris mira la flechita; Gheco persigue la flechita.

### Micro-misión R03-N05-P6 · El interruptor

```meta
lugar: El taller de Tesela
personajes: Iris, Gheco, Nora
recompensa: xp 15, monedas 6
antes: R03-N05-M2
```

#### Escena
En la entrada del taller hay una caja que pregunta si se recuerda al visitante. Nora la quiere con forma de interruptor.
—Pero que sea una casilla de verdad —dice—. Que se pueda usar con el teclado.

#### Gheco sugiere
La casilla real se esconde con `sr-only` y se marca como `peer`. Su hermano, un `span`, dibuja el interruptor y cambia con `peer-checked:`. La bolita es un pseudo-elemento: `after:`.

#### Desafío
Un interruptor de encendido hecho con una casilla escondida. Escribí todo **adentro del `<body>`**.

1. Abrí un `<label>`. Todo lo que sigue va adentro, y al final lo cerrás.
2. La casilla real, escondida: `<input type="checkbox" class="peer sr-only">`.
3. El dibujo del interruptor, un `span` con estas clases: `peer-checked:bg-cyan-400 after:absolute peer-checked:after:translate-x-5` (podés sumar otras para darle tamaño y forma).
4. El texto: «Recordarme en esta terminal».

`peer` marca a la casilla; `peer-checked:` cambia al `span` cuando la casilla está marcada; `after:` dibuja la bolita.

**Se comprueba:** adentro del `label`, la casilla con `peer` y `sr-only`, y el `span` con `peer-checked:bg-cyan-400`, `after:absolute` y `peer-checked:after:translate-x-5`.

#### Pasos
1. En el `body`, abrí `<label>`.
2. Adentro: `<input type="checkbox" class="peer sr-only">`.
3. Después: `<span class="peer-checked:bg-cyan-400 after:absolute peer-checked:after:translate-x-5"></span>`.
4. El texto `Recordarme en esta terminal` y `</label>`.
5. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>El interruptor</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body>

  </body>
</html>
```

#### Inspector
```
label input[type="checkbox"][class~="peer"][class~="sr-only"] #
label span[class~="peer-checked:bg-cyan-400"][class~="after:absolute"][class~="peer-checked:after:translate-x-5"] #
```

#### Salida esperada
```
label input[type="checkbox"][class~="peer"][class~="sr-only"] #: 1
label span[class~="peer-checked:bg-cyan-400"][class~="after:absolute"][class~="peer-checked:after:translate-x-5"] #: 1
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Interruptor sin JavaScript</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body class="bg-slate-950 p-4 text-slate-200">
    <label class="flex cursor-pointer items-center gap-3">
      <input type="checkbox" class="peer sr-only" checked>
      <!-- El "riel" y la "bolita" reaccionan al checkbox hermano (peer) -->
      <span class="relative h-6 w-11 rounded-full bg-slate-700 transition peer-checked:bg-cyan-400 peer-focus-visible:outline-2 peer-focus-visible:outline-cyan-300 after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5"></span>
      Recordarme en esta terminal
    </label>
  </body>
</html>
```

#### Al superarla
Nora aprieta el interruptor con el teclado y la bolita se desliza. Lo deja prendido: quiere que el taller la recuerde.

#### Imagen
- Un interruptor de vidrio con una bolita blanca que se desliza sobre un riel que pasa de gris a cian.
- Nora desliza la bolita con un dedo; Iris aplaude; Gheco se sube a la bolita.

### Prueba del sello

#### ¿Qué diferencia hay entre `focus:` y `focus-visible:`?

`focus:` se aplica cada vez que el elemento tiene el foco, también al hacer clic con el mouse. `focus-visible:` solo cuando el foco llega **con el teclado** (Tab): ahí es donde hace falta ver dónde estás.

#### ¿Para qué sirven `group` y `peer`? ¿Qué limitación tiene `peer`?

`group` en un padre permite que sus hijos reaccionen al estado del padre (`group-hover:`). `peer` en un elemento permite que **un hermano** reaccione a su estado (`peer-checked:`). La limitación: `peer` solo funciona con hermanos que vienen **después** en el HTML.

#### ¿Por qué `sr-only` y no `hidden` para esconder un radio?

Porque `hidden` lo saca del todo: no se puede elegir con el teclado ni lo lee el lector de pantalla. `sr-only` lo esconde **solo a la vista**: sigue funcionando y accesible.

### Micro-misión R03-N05-P1 · El vitral mudo

```meta
lugar: El taller de Tesela
personajes: Iris, Teo
carta: hover: | hover:bg-cyan-300 = ese fondo solo cuando el mouse está encima
recompensa: xp 10, oro 10
```

#### Escena
Teo toca una tarjeta y no pasa nada. —¿Está rota? —No está rota —dice {mentor}—. Está **muda**.

#### Gheco sugiere
`hover:` delante de una clase hace que se aplique **solo** cuando el mouse está encima: `hover:bg-cyan-300`.

#### Desafío
El botón no reacciona cuando le pasás el mouse. El prefijo `hover:` hace que una clase valga **solo** con el mouse encima.

1. En el `class` del botón, después de `py-2`, dejá un espacio y escribí `hover:bg-cyan-300`.

Probalo pasando el mouse por la vista previa: el botón se aclara.

**Se comprueba:** que el `class` del botón sea exactamente `rounded-lg bg-cyan-400 px-4 py-2 hover:bg-cyan-300`.

#### Pasos
1. En el `class` del botón, después de `py-2`, dejá un espacio y escribí `hover:bg-cyan-300`.
2. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<button type="button" class="rounded-lg bg-cyan-400 px-4 py-2">Ver encargo</button>
```

#### Inspector
```
button @class
```

#### Salida esperada
```
button @class: rounded-lg bg-cyan-400 px-4 py-2 hover:bg-cyan-300
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<button type="button" class="rounded-lg bg-cyan-400 px-4 py-2 hover:bg-cyan-300">Ver encargo</button>
```

#### Al superarla
Teo pasa el mouse y el botón se aclara. Lo pasa cuarenta veces más.

#### Imagen
- Un botón de vidrio cian que se aclara cuando se le acerca una mano.
- Teo (15, flaco, pelo negro enrulado con purpurina, pecas, delantal manchado de todos los colores, cinturón con frascos de vidrio molido) pasa la mano una y otra vez.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) lo mira.

### Micro-misión R03-N05-P2 · Para quien usa el teclado

```meta
lugar: El taller de Tesela
personajes: Iris, Nora
carta: focus-visible: | el anillo de foco cuando se llega con el teclado · focus-visible:ring-2
recompensa: xp 10, oro 10
```

#### Escena
Nora recorre la tarjeta con el teclado, una tecla por vez, y no sabe dónde está parada: nada cambia.

#### Gheco sugiere
`focus-visible:ring-2 focus-visible:ring-cyan-400` dibuja un anillo cuando llegás con el teclado (no con el mouse).

#### Desafío
Quien usa el teclado (con la tecla Tab) no ve qué botón está seleccionado. Le dibujamos un anillo.

1. En el `class` del botón, al final (después de `hover:bg-cyan-300`), agregá con espacios: `focus-visible:ring-2 focus-visible:ring-cyan-400`

Son dos clases, y las dos llevan el prefijo `focus-visible:`. Probalo con la tecla Tab en la vista previa.

**Se comprueba:** que el `class` termine en `hover:bg-cyan-300 focus-visible:ring-2 focus-visible:ring-cyan-400`.

#### Pasos
1. En el `class` del botón, después de `hover:bg-cyan-300`, agregá ` focus-visible:ring-2 focus-visible:ring-cyan-400`.
2. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<button type="button" class="rounded-lg bg-cyan-400 px-4 py-2 hover:bg-cyan-300">Ver encargo</button>
```

#### Inspector
```
button @class
```

#### Salida esperada
```
button @class: rounded-lg bg-cyan-400 px-4 py-2 hover:bg-cyan-300 focus-visible:ring-2 focus-visible:ring-cyan-400
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<button type="button" class="rounded-lg bg-cyan-400 px-4 py-2 hover:bg-cyan-300 focus-visible:ring-2 focus-visible:ring-cyan-400">Ver encargo</button>
```

#### Al superarla
Nora aprieta Tab y el botón se enciende con un anillo. —Ahí estoy —dice.

#### Imagen
- Un botón de vidrio rodeado de un anillo de luz cian.
- Nora (30, ciega, alta, piel oscura, trenzas finas con un broche de vidrio, túnica gris perla, guantes sin dedos, bastón de vidrio) con la mano sobre un teclado de vidrio.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) al lado.

### Micro-misión R03-N05-P3 · Que se mueva suave

```meta
lugar: El taller de Tesela
personajes: Iris, Gheco
carta: transition | transition hace suave el cambio · hover:-translate-y-1 lo levanta un poquito
recompensa: xp 10, oro 10
```

#### Escena
La tarjeta cambia de golpe, como un parpadeo. Iris la quiere suave, como la luz de la tarde.

#### Gheco sugiere
`transition` suaviza los cambios, y `hover:-translate-y-1` levanta la tarjeta un poquito cuando el mouse pasa.

#### Desafío
Queremos que la tarjeta se levante un poquito, suave, al pasar el mouse.

1. En el `class` del `article`, al final, agregá con espacios: `transition hover:-translate-y-1`

`transition` hace que el cambio sea suave, y `hover:-translate-y-1` la sube (fijate el guion antes de `translate`).

**Se comprueba:** que el `class` termine en `text-slate-100 transition hover:-translate-y-1`.

#### Pasos
1. En el `class` del `article`, después de `text-slate-100`, agregá ` transition hover:-translate-y-1`.
2. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<article class="rounded-xl bg-slate-800 p-4 text-slate-100">Ventana para el Valle</article>
```

#### Inspector
```
article @class
```

#### Salida esperada
```
article @class: rounded-xl bg-slate-800 p-4 text-slate-100 transition hover:-translate-y-1
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<article class="rounded-xl bg-slate-800 p-4 text-slate-100 transition hover:-translate-y-1">Ventana para el Valle</article>
```

#### Al superarla
La tarjeta se levanta despacito cuando pasa el mouse. Gheco se sube arriba para que lo levante también.

#### Imagen
- Una tarjeta de vidrio que se eleva suavemente.
- Gheco (gecko de luz con antiparras) sentado arriba.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) mira la luz.

### Micro-misión R03-N05-P4 · El vitral que se ilumina entero

```meta
lugar: El taller de Tesela
personajes: Iris, Tesela
carta: group | group en el padre · group-hover:… en un hijo · el hijo cambia cuando el mouse pasa por el padre
recompensa: xp 10, oro 10
```

#### Escena
Cuando alguien se acerca a la tarjeta, Iris quiere que se encienda el **título** adentro, aunque el mouse no esté justo encima.

#### Gheco sugiere
`group` en el padre, y `group-hover:text-cyan-400` en el hijo: el hijo cambia cuando el mouse pasa por **el padre**.

#### Desafío
Queremos que el título cambie de color cuando el mouse pasa por **cualquier parte** de la tarjeta, no solo por el título.

1. En el `class` del `article`, escribí `group` **al principio**: `class="group rounded-xl bg-slate-800 p-4"`.
2. En el `class` del `h3`, agregá al final: `group-hover:text-cyan-400`.

`group` marca a la tarjeta como «el grupo», y `group-hover:` cambia al hijo cuando el mouse está sobre el grupo.

**Se comprueba:** que el `article` tenga `group rounded-xl bg-slate-800 p-4` y el `h3`, `font-bold text-slate-100 group-hover:text-cyan-400`.

#### Pasos
1. En el `class` del `article`, al principio, escribí `group `.
2. En el `class` del `h3`, al final, agregá ` group-hover:text-cyan-400`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<article class="rounded-xl bg-slate-800 p-4">
  <h3 class="font-bold text-slate-100">Ventana para el Valle</h3>
  <p class="text-slate-400">Encargo de Ofidia</p>
</article>
```

#### Inspector
```
article @class
h3 @class
```

#### Salida esperada
```
article @class: group rounded-xl bg-slate-800 p-4
h3 @class: font-bold text-slate-100 group-hover:text-cyan-400
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<article class="group rounded-xl bg-slate-800 p-4">
  <h3 class="font-bold text-slate-100 group-hover:text-cyan-400">Ventana para el Valle</h3>
  <p class="text-slate-400">Encargo de Ofidia</p>
</article>
```

#### Al superarla
El mouse roza la tarjeta y el título se enciende en cian. {mentor} se queda mirando un segundo de más.

#### Imagen
- Una tarjeta de vidrio oscuro cuyo título se enciende en cian.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) la mira.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) acerca la mano.

### Encargo R03-N05-E1 · Las preguntas frecuentes

```meta
obligatoria: no
entrega: codigo
entorno: navegador
monedas: 3
xp: 10
```

#### Consigna

Una tienda quiere sus preguntas frecuentes con `details` y `summary`: se abren y se cierran **sin JavaScript**, y la flecha gira con `group-open:rotate-180`.

#### Criterio de aprobación

- Usa `details`/`summary` (sin JavaScript).
- La flecha gira al abrir (`group-open:rotate-180`).

#### Cómo debe quedar

celular: capturas/R03-N05-E1-celular.webp
compu: capturas/R03-N05-E1-compu.webp

#### Código inicial

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Las preguntas frecuentes</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body>

  </body>
</html>
```

#### Solución de referencia

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Preguntas frecuentes</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body class="bg-white p-4 text-slate-800">
    <h1 class="mb-4 text-2xl font-bold">Preguntas frecuentes</h1>
    <!-- details/summary: se abre y cierra sin JavaScript; open: estiliza el estado abierto -->
    <details class="group rounded-lg border p-4 open:bg-slate-50">
      <summary class="flex cursor-pointer list-none justify-between font-semibold">
        ¿Hacen envíos?
        <span class="transition group-open:rotate-180" aria-hidden="true">▾</span>
      </summary>
      <p class="mt-2 text-slate-600">Sí, a todo el país en 48 horas.</p>
    </details>
    <details class="group mt-2 rounded-lg border p-4 open:bg-slate-50">
      <summary class="flex cursor-pointer list-none justify-between font-semibold">
        ¿Puedo devolver un producto?
        <span class="transition group-open:rotate-180" aria-hidden="true">▾</span>
      </summary>
      <p class="mt-2 text-slate-600">Dentro de los 30 días.</p>
    </details>
  </body>
</html>
```

## R03-N06 · Tema propio

```meta
tipo: tema
padre: R03-N05
precio: 10
criatura: skeleton
temas: css.temas
usa: css.frameworks, css.selectores
```

### Crónica

Cada taller tiene sus colores. Los de GhecoSoft son el azul noche, el cian neón y el oro de los campeones. Iris copió `#22d3ee` en veinte lugares y, cuando el Gremio pide un cian «un poquito más claro», tiene que cambiar los veinte. Se le escapa uno. Teo lo encuentra y se ríe durante media hora.

—Grabá los colores **en el cofre** —le enseña {mentor}—. Una vez. Y que todo lo demás los use por su nombre.

### Objetivos

Definir la identidad visual del proyecto en un solo lugar con `@theme` (colores, fuentes, sombras, animaciones), poner estilos de fábrica con `@layer base` y crear utilidades propias con `@utility`.

### Antes de empezar

- Variables CSS («Primeros vidrios: CSS»). Utilidades y estados (de «Las utilidades» a «Estados y transiciones»).

### Explicación

#### `@theme`: los tokens del diseño
Dentro de `@theme` —en el bloque `<style type="text/tailwindcss">`, o en `entrada.css` en tu compu— cada variable con un nombre especial **genera clases**:

| Variable en `@theme` | Clases que crea |
|---|---|
| `--color-neon: #22d3ee;` | `text-neon`, `bg-neon`, `border-neon`, `bg-neon/10`, `shadow-neon/30`… |
| `--font-display: "Space Grotesk", …;` | `font-display` |
| `--font-mono: "JetBrains Mono", …;` | **reemplaza** a `font-mono` |
| `--shadow-brillo: …;` | `shadow-brillo` |
| `--animate-latido: latido 1.6s …;` + `@keyframes` | `animate-latido` |
| `--breakpoint-3xl: 120rem;` | el prefijo `3xl:` |

Ventajas: un cambio de color se hace en **un** lugar; los nombres hablan del proyecto (`bg-panel` en vez de `bg-[#0e1626]`); y como son **variables CSS**, se pueden pisar en una parte de la página (misión 1: otro tema con las mismas clases).

#### `@layer base`: estilos de fábrica
Para cosas que valen para **todas** las etiquetas de un tipo (el fondo del `body`, la letra de los títulos). Adentro, `@apply` permite usar clases de Tailwind:
```css
@layer base {
  body { @apply bg-fondo text-slate-200 antialiased; }
  h1, h2, h3 { @apply font-display; }
}
```
#### `@utility`: utilidades propias
Para un efecto que Tailwind no trae (el fondo cuadriculado de esta plataforma, un brillo en el texto). Se usan como cualquier clase y aceptan variantes: `hover:texto-neon`, `md:fondo-cuadricula`.

#### Fuentes
Se cargan con el `<link>` de Google Fonts en el `head` y se nombran en el tema, **con fuentes de reserva** al final: sin internet, la página igual se ve bien.

#### El ejemplo

Este tema es el que usa el proyecto (de «El marco: navegación» a «Jefe final: el Dragón de los Talleres»).

#### Cómo se ve el ejemplo

Tocá *Celular* y *Compu* en la vista previa: fondo azul muy oscuro con una cuadrícula cian tenue, la píldora con un punto verde que **late**, el título en Space Grotesk con "árbol de habilidades" brillando, cuatro muestras de color y la tarjeta con brillo neón.

### Código de ejemplo

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Tema GhecoSoft</title>
    <!-- Fuentes de Google (si no hay internet, se usan las de reserva del tema) -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&amp;family=Space+Grotesk:wght@500;700&amp;display=swap">
    <style type="text/tailwindcss">
      @import "tailwindcss";

      /* 1) TEMA: cada variable crea clases nuevas.
            --color-neon  ->  bg-neon, text-neon, border-neon, shadow-neon/30...
            --font-display -> font-display */
      @theme {
        --color-fondo: #070b16;
        --color-panel: #0e1626;
        --color-borde: #1d2a42;
        --color-neon: #22d3ee;
        --color-neon-suave: #67e8f9;
        --color-oro: #fbbf24;
        --color-fuego: #fb923c;

        --font-display: "Space Grotesk", system-ui, sans-serif;
        --font-mono: "JetBrains Mono", ui-monospace, Consolas, monospace;

        --shadow-brillo: 0 0 0 1px rgb(34 211 238 / 35%), 0 0 24px rgb(34 211 238 / 25%);

        /* Animacion propia: animate-latido */
        --animate-latido: latido 1.6s ease-in-out infinite;
        @keyframes latido {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      }

      /* 2) BASE: estilos de fabrica para etiquetas (en vez de repetir clases en cada una) */
      @layer base {
        body {
          @apply bg-fondo font-sans text-slate-200 antialiased;
        }
        h1, h2, h3 {
          @apply font-display;
        }
      }

      /* 3) UTILIDADES PROPIAS: se usan como cualquier clase (y aceptan hover:, md:...) */
      @utility fondo-cuadricula {
        background-image:
          linear-gradient(rgb(34 211 238 / 6%) 1px, transparent 1px),
          linear-gradient(90deg, rgb(34 211 238 / 6%) 1px, transparent 1px);
        background-size: 32px 32px;
      }

      @utility texto-neon {
        text-shadow: 0 0 12px rgb(34 211 238 / 60%);
      }
    </style>
  </head>
  <body>
    <main class="fondo-cuadricula min-h-screen p-5 md:p-10">
      <div class="mx-auto max-w-3xl space-y-8">
        <p class="inline-flex items-center gap-2 rounded-full border border-neon/40 bg-neon/10 px-3 py-1 font-mono text-xs tracking-widest text-neon uppercase">
          <span class="size-2 animate-latido rounded-full bg-emerald-400"></span> Plataforma de cursos
        </p>

        <h1 class="text-4xl leading-tight font-bold md:text-5xl">
          Aprendé a programar avanzando por tu <span class="texto-neon text-neon">árbol de habilidades</span>.
        </h1>

        <!-- Tokens del tema: cada muestra usa una clase generada por @theme -->
        <section aria-labelledby="paleta">
          <h2 id="paleta" class="mb-3 text-lg font-bold">Paleta del tema</h2>
          <ul class="grid grid-cols-2 gap-3 font-mono text-xs sm:grid-cols-4">
            <li class="rounded-lg border border-borde bg-panel p-3">bg-panel</li>
            <li class="rounded-lg bg-neon p-3 text-fondo">bg-neon</li>
            <li class="rounded-lg bg-oro p-3 text-fondo">bg-oro</li>
            <li class="rounded-lg bg-fuego p-3 text-fondo">bg-fuego</li>
          </ul>
        </section>

        <article class="max-w-sm rounded-xl border border-borde bg-panel p-5 shadow-brillo">
          <p class="font-mono text-xs text-slate-400">MOD-04 · font-mono</p>
          <h3 class="mt-1 text-lg">C++ Moderno · font-display</h3>
          <p class="mt-2 text-sm text-slate-400">La sombra <code class="font-mono text-neon-suave">shadow-brillo</code> es un token del tema.</p>
        </article>
      </div>
    </main>
  </body>
</html>
```

### Así se ve

celular: capturas/R03-N06-ejemplo-celular.webp
compu: capturas/R03-N06-ejemplo-compu.webp

### ¿Para qué sirve?

Las empresas definen su marca —colores, letras, sombras— en un solo lugar, el **sistema de diseño**, y todas sus páginas y apps lo usan. Cuando cambian el color de la marca, cambian una línea. Es exactamente lo que hace `@theme`, y la razón por la que existen los "modo oscuro" que se activan con un botón.

### Errores habituales

**Esqueleto: la clase del tema no existe.** El nombre tiene que empezar con el prefijo correcto: `--color-…` para colores, `--font-…` para letras. `--neon` a secas no crea ninguna clase.

**Ogro: `@apply` para todo.** Convertir cada componente en `.boton { @apply … }` es volver a escribir CSS con otra sintaxis y perder las ventajas de Tailwind. Usalo en la base y en casos puntuales («Componentes»).

**Ogro: las fuentes no cambian.** Sin internet, o con el `<link>` de Google Fonts mal escrito, se usan las de reserva. En DevTools → *Calculado* → `font-family` se ve cuál se está usando de verdad.

### Micro-misión R03-N06-P5 · La utilidad en acción

```meta
lugar: El cofre del Gremio
personajes: Iris, Gheco, Teo
recompensa: xp 15, monedas 6
antes: R03-N06-M2
```

#### Escena
En el tema del Gremio hay dos utilidades propias: un fondo cuadriculado y un texto que brilla. Teo quiere usarlas en una palabra gigante.
—Que brille solo cuando pasás el mouse. Si no, cansa.

#### Gheco sugiere
Las utilidades del tema se usan como cualquier clase: `fondo-cuadricula`, `texto-neon`. Con el prefijo `hover:`, solo se aplican al pasar el mouse.

Lo nuevo del CSS de base: `@theme` define los colores y letras propios del tema; `@layer base` agrupa los estilos de base; `@apply` usa clases de Tailwind adentro del CSS; y `@keyframes latido` describe los pasos de una animación (`antialiased` solo suaviza la letra).

#### Desafío
El bloque de Tailwind ya trae dos utilidades propias: `fondo-cuadricula` y `texto-neon`. Se usan como cualquier clase. Escribí el HTML **adentro del `<body>`**.

1. Un `<main class="fondo-cuadricula">` y su `</main>`.
2. Adentro, un párrafo con una palabra bien grande y la clase `hover:texto-neon`: `<p class="text-6xl hover:texto-neon">NEON</p>`.

El brillo va **solo con el mouse encima**: usá `hover:texto-neon`, no `texto-neon` solo.

**Se comprueba:** el `main` con `fondo-cuadricula`, un párrafo adentro con `hover:texto-neon`, y que nada tenga `texto-neon` sin el `hover:`.

#### Pasos
1. En el `body`: `<main class="fondo-cuadricula">`.
2. Adentro: `<p class="text-6xl hover:texto-neon">NEON</p>`.
3. Cerrá con `</main>`.
4. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>La utilidad en acción</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";

      /* 1) TEMA: cada variable crea clases nuevas.
            --color-neon  ->  bg-neon, text-neon, border-neon, shadow-neon/30...
            --font-display -> font-display */
      @theme {
        --color-fondo: #070b16;
        --color-panel: #0e1626;
        --color-borde: #1d2a42;
        --color-neon: #22d3ee;
        --color-neon-suave: #67e8f9;
        --color-oro: #fbbf24;
        --color-fuego: #fb923c;

        --font-display: "Space Grotesk", system-ui, sans-serif;
        --font-mono: "JetBrains Mono", ui-monospace, Consolas, monospace;

        --shadow-brillo: 0 0 0 1px rgb(34 211 238 / 35%), 0 0 24px rgb(34 211 238 / 25%);

        /* Animacion propia: animate-latido */
        --animate-latido: latido 1.6s ease-in-out infinite;
        @keyframes latido {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      }

      /* 2) BASE: estilos de fabrica para etiquetas (en vez de repetir clases en cada una) */
      @layer base {
        body {
          @apply bg-fondo font-sans text-slate-200 antialiased;
        }
        h1, h2, h3 {
          @apply font-display;
        }
      }

      /* 3) UTILIDADES PROPIAS: se usan como cualquier clase (y aceptan hover:, md:...) */
      @utility fondo-cuadricula {
        background-image:
          linear-gradient(rgb(34 211 238 / 6%) 1px, transparent 1px),
          linear-gradient(90deg, rgb(34 211 238 / 6%) 1px, transparent 1px);
        background-size: 32px 32px;
      }

      @utility texto-neon {
        text-shadow: 0 0 12px rgb(34 211 238 / 60%);
      }
    </style>
  </head>
  <body>

  </body>
</html>
```

#### Inspector
```
main[class~="fondo-cuadricula"] #
main p[class~="hover:texto-neon"] #
[class~="texto-neon"] #
```

#### Salida esperada
```
main[class~="fondo-cuadricula"] #: 1
main p[class~="hover:texto-neon"] #: 1
[class~="texto-neon"] #: 0
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Utilidades del tema en acción</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";

      /* 1) TEMA: cada variable crea clases nuevas.
            --color-neon  ->  bg-neon, text-neon, border-neon, shadow-neon/30...
            --font-display -> font-display */
      @theme {
        --color-fondo: #070b16;
        --color-panel: #0e1626;
        --color-borde: #1d2a42;
        --color-neon: #22d3ee;
        --color-neon-suave: #67e8f9;
        --color-oro: #fbbf24;
        --color-fuego: #fb923c;

        --font-display: "Space Grotesk", system-ui, sans-serif;
        --font-mono: "JetBrains Mono", ui-monospace, Consolas, monospace;

        --shadow-brillo: 0 0 0 1px rgb(34 211 238 / 35%), 0 0 24px rgb(34 211 238 / 25%);

        /* Animacion propia: animate-latido */
        --animate-latido: latido 1.6s ease-in-out infinite;
        @keyframes latido {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      }

      /* 2) BASE: estilos de fabrica para etiquetas (en vez de repetir clases en cada una) */
      @layer base {
        body {
          @apply bg-fondo font-sans text-slate-200 antialiased;
        }
        h1, h2, h3 {
          @apply font-display;
        }
      }

      /* 3) UTILIDADES PROPIAS: se usan como cualquier clase (y aceptan hover:, md:...) */
      @utility fondo-cuadricula {
        background-image:
          linear-gradient(rgb(34 211 238 / 6%) 1px, transparent 1px),
          linear-gradient(90deg, rgb(34 211 238 / 6%) 1px, transparent 1px);
        background-size: 32px 32px;
      }

      @utility texto-neon {
        text-shadow: 0 0 12px rgb(34 211 238 / 60%);
      }
    </style>
  </head>
  <body>
    <main class="fondo-cuadricula grid min-h-screen place-items-center p-5">
      <p class="font-display text-5xl font-bold text-neon hover:texto-neon">HOVER</p>
    </main>
  </body>
</html>
```

#### Al superarla
Teo pasa el mouse por la palabra y brilla; lo saca y se apaga. Repite hasta que Gheco le tapa los ojos.

#### Imagen
- Una pared cuadriculada como papel de cuaderno con una palabra gigante de vidrio que brilla en cian.
- Teo acerca la mano a la palabra; Iris mira de lejos; Gheco le tapa los ojos a Teo con la cola.

### Prueba del sello

#### ¿Qué clases crea `--color-oro: #fbbf24;`?

Todas las de color con el nombre `oro`: `text-oro`, `bg-oro`, `border-oro`, `ring-oro`, `from-oro`, `shadow-oro`… y con transparencia, como `bg-oro/20`.

#### ¿Para qué sirve `@layer base` y cuándo no conviene `@apply`?

`@layer base` define estilos de fábrica para **etiquetas** (el fondo del `body`, la letra de los títulos), sin repetir clases en cada una. `@apply` no conviene para convertir cada elemento en una clase propia: termina siendo escribir CSS de nuevo, con otra sintaxis.

#### ¿Por qué las fuentes del tema terminan en `system-ui, sans-serif`?

Son las fuentes **de reserva**: si no hay internet o Google Fonts tarda en cargar, la página usa la letra del sistema y se sigue viendo bien.

### Micro-misión R03-N06-P1 · Los colores, en el cofre

```meta
lugar: El cofre del Gremio
personajes: Iris, Tesela
carta: @theme | --color-neon: #22d3ee; crea text-neon, bg-neon, border-neon…
recompensa: xp 10, oro 10
```

#### Escena
Iris copió `#22d3ee` en veinte lugares. Cuando el Gremio pide un cian «un poquito más claro», tiene que cambiar los veinte. Se le escapa uno. Teo lo encuentra y se ríe media hora.
—Grabá los colores **en el cofre** —le enseña {mentor}—. Una vez.

#### Gheco sugiere
Adentro del bloque de Tailwind, `@theme { --color-neon: #22d3ee; }` crea las clases `text-neon`, `bg-neon`…

#### Desafío
El color `#22d3ee` está escrito a mano en el `h1`. Lo guardamos en el **tema** con un nombre, y Tailwind crea la clase solo.

1. Adentro del bloque `<style type="text/tailwindcss">`, debajo de `@import "tailwindcss";`, escribí:
   ```css
   @theme {
     --color-neon: #22d3ee;
   }
   ```
2. En el `h1`, cambiá la clase `text-[#22d3ee]` por `text-neon`.

Como la variable se llama `--color-neon`, Tailwind crea `text-neon`, `bg-neon`, etc.

**Se comprueba:** que el `@theme` tenga `--color-neon` con `#22d3ee` y que el `class` del `h1` sea `text-neon`.

#### Pasos
1. Debajo de `@import "tailwindcss";`, escribí `@theme {`, después `--color-neon: #22d3ee;` y después `}`.
2. En el `h1`, cambiá `text-[#22d3ee]` por `text-neon`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<h1 class="text-[#22d3ee]">GhecoSoft</h1>
```

#### Inspector
```
css @theme { --color-neon }
h1 @class
```

#### Salida esperada
```
css @theme { --color-neon }: #22d3ee
h1 @class: text-neon
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
  @theme {
    --color-neon: #22d3ee;
  }
</style>
<h1 class="text-neon">GhecoSoft</h1>
```

#### Al superarla
El título usa el color por su nombre. Teo deja de reírse: ya no hay nada que encontrar.

#### Imagen
- Un cofre con un frasco de color cian etiquetado «neón».
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) escribe la etiqueta.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) asiente.

### Micro-misión R03-N06-P2 · Un cian un poquito más claro

```meta
lugar: El cofre del Gremio
personajes: Iris, Teo
carta: Cambiar el tema | se cambia el valor en @theme y cambia en todos lados
recompensa: xp 10, oro 10
```

#### Escena
El Gremio vuelve a pedir el cian «un poquito más claro». Teo prepara una lista para buscar los veinte lugares.

#### Gheco sugiere
Con el color en el `@theme`, se cambia **una sola vez**: el valor de `--color-neon`.

#### Desafío
Queremos un cian más claro en toda la página. Como el color está en el tema, se cambia en **un solo lugar**.

1. En el `@theme`, cambiá `--color-neon: #22d3ee;` por `--color-neon: #67e8f9;`

No toques los `class` del HTML: el título y el párrafo cambian solos.

**Se comprueba:** que `--color-neon` en el `@theme` sea `#67e8f9`.

#### Pasos
1. En el `@theme`, cambiá `#22d3ee` por `#67e8f9`.
2. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
  @theme {
    --color-neon: #22d3ee;
  }
</style>
<h1 class="text-neon">GhecoSoft</h1>
<p class="text-neon">Aprendé a programar.</p>
```

#### Inspector
```
css @theme { --color-neon }
```

#### Salida esperada
```
css @theme { --color-neon }: #67e8f9
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
  @theme {
    --color-neon: #67e8f9;
  }
</style>
<h1 class="text-neon">GhecoSoft</h1>
<p class="text-neon">Aprendé a programar.</p>
```

#### Al superarla
Iris cambia un solo número y todo se aclara a la vez. Teo rompe su lista.

#### Imagen
- Un vitral entero que cambia de cian a un cian más claro, todo a la vez.
- Teo (15, flaco, pelo negro enrulado con purpurina, pecas, delantal manchado de todos los colores, cinturón con frascos de vidrio molido) rompe una lista de papel.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) sonríe.

### Micro-misión R03-N06-P3 · Los títulos de fábrica

```meta
lugar: El cofre del Gremio
personajes: Iris, Tesela
carta: @layer base | estilos de fábrica para etiquetas · h1 { @apply font-bold; }
recompensa: xp 10, oro 10
```

#### Escena
Todos los títulos del taller van en negrita. Iris le pone `font-bold` a cada uno, de a uno.

#### Gheco sugiere
`@layer base { h2 { @apply font-bold; } }` le da a **todos** los `h2` la letra gruesa, sin ponérsela a cada uno.

#### Desafío
Los dos `h2` repiten las mismas clases. Les damos ese estilo a **todos** los `h2` desde el bloque de Tailwind.

1. En el bloque de Tailwind, debajo del `@theme`, escribí:
   ```css
   @layer base {
     h2 { @apply font-bold text-neon; }
   }
   ```
2. En el HTML, borrale el atributo `class` a los dos `h2` (que queden `<h2>Encargos</h2>` y `<h2>Liga</h2>`).

`@apply` aplica clases de Tailwind adentro de una regla.

**Se comprueba:** que la regla `h2` tenga `@apply font-bold text-neon` y que ningún `h2` tenga `class`.

#### Pasos
1. Debajo del `@theme`, escribí `@layer base {`, después `h2 { @apply font-bold text-neon; }` y después `}`.
2. En los dos `h2`, borrá ` class="font-bold text-neon"`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
  @theme {
    --color-neon: #22d3ee;
  }
</style>
<h2 class="font-bold text-neon">Encargos</h2>
<h2 class="font-bold text-neon">Liga</h2>
```

#### Inspector
```
css h2 { @apply }
h2 @class
```

#### Salida esperada
```
css h2 { @apply }: font-bold text-neon
h2 @class: (no tiene)
h2 @class: (no tiene)
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
  @theme {
    --color-neon: #22d3ee;
  }
  @layer base {
    h2 { @apply font-bold text-neon; }
  }
</style>
<h2>Encargos</h2>
<h2>Liga</h2>
```

#### Al superarla
Los títulos salen gruesos y cian de fábrica. Iris mira sus manos, sin saber qué hacer con el tiempo que le sobra.

#### Imagen
- Una fila de títulos de vitral todos iguales, saliendo de un molde.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) con las manos vacías.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) sonríe.

### Micro-misión R03-N06-P4 · La letra del taller

```meta
lugar: El cofre del Gremio
personajes: Iris, Nora
carta: Fuentes | --font-display: "Space Grotesk", sans-serif; en @theme crea font-display
recompensa: xp 10, oro 10
```

#### Escena
El taller tiene su propia letra para los títulos. Nora no la ve, pero la reconoce cuando se la leen: «suena moderna», dice.

#### Gheco sugiere
En `@theme`, `--font-display: "Space Grotesk", sans-serif;` crea la clase `font-display`. El nombre de la fuente va entre comillas.

`<link rel="stylesheet" href="…">` conecta la página con una hoja de estilos en otro archivo.

#### Desafío
La letra *Space Grotesk* ya se carga, pero falta crear la clase `font-display` que usa el título.

1. Adentro del `@theme`, debajo de `--color-neon`, agregá:
   `--font-display: "Space Grotesk", sans-serif;`

El nombre de la fuente va entre comillas dobles, después una coma y `sans-serif`. Como la variable se llama `--font-display`, Tailwind crea la clase `font-display`.

**Se comprueba:** que el `@theme` tenga `--font-display` con `"Space Grotesk", sans-serif`.

#### Pasos
1. En el `@theme`, debajo de `--color-neon`, escribí `--font-display: "Space Grotesk", sans-serif;`.
2. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
  @theme {
    --color-neon: #22d3ee;
  }
</style>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@700&display=swap" rel="stylesheet">
                   <h1 class="font-display text-neon">Los Talleres</h1>
```

#### Inspector
```
css @theme { --font-display }
```

#### Salida esperada
```
css @theme { --font-display }: "Space Grotesk", sans-serif
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
  @theme {
    --color-neon: #22d3ee;
    --font-display: "Space Grotesk", sans-serif;
  }
</style>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@700&display=swap" rel="stylesheet">
                   <h1 class="font-display text-neon">Los Talleres</h1>
```

#### Al superarla
El título toma la letra del taller. Nora pasa la mano y sonríe: —Moderna. Lo sabía.

#### Imagen
- Un título de vitral con una letra moderna y geométrica.
- Nora (30, ciega, alta, piel oscura, trenzas finas con un broche de vidrio, túnica gris perla, guantes sin dedos, bastón de vidrio) sonríe.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) lee en voz alta.

### Misión R03-N06-M1 · La Liga Amatista

```meta
entrega: codigo
entorno: navegador
monedas: 6
xp: 15
```

#### Consigna

En el editor ya está el tema de GhecoSoft. Pisá sus variables dentro de una clase **`.tema-amatista`** y mostrá una tarjeta violeta usando **las mismas clases** de siempre (`bg-panel`, `text-neon`…).

#### Criterio de aprobación

- La clase `.tema-amatista` redefine variables del tema (`--color-neon`, `--color-panel`…).
- La tarjeta violeta usa las mismas clases que una tarjeta normal.
- Fuera de `.tema-amatista` todo sigue cian.

#### Cómo debe quedar

celular: capturas/R03-N06-M1-celular.webp
compu: capturas/R03-N06-M1-compu.webp

#### Código inicial

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>La Liga Amatista</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";

      /* 1) TEMA: cada variable crea clases nuevas.
            --color-neon  ->  bg-neon, text-neon, border-neon, shadow-neon/30...
            --font-display -> font-display */
      @theme {
        --color-fondo: #070b16;
        --color-panel: #0e1626;
        --color-borde: #1d2a42;
        --color-neon: #22d3ee;
        --color-neon-suave: #67e8f9;
        --color-oro: #fbbf24;
        --color-fuego: #fb923c;

        --font-display: "Space Grotesk", system-ui, sans-serif;
        --font-mono: "JetBrains Mono", ui-monospace, Consolas, monospace;

        --shadow-brillo: 0 0 0 1px rgb(34 211 238 / 35%), 0 0 24px rgb(34 211 238 / 25%);

        /* Animacion propia: animate-latido */
        --animate-latido: latido 1.6s ease-in-out infinite;
        @keyframes latido {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      }

      /* 2) BASE: estilos de fabrica para etiquetas (en vez de repetir clases en cada una) */
      @layer base {
        body {
          @apply bg-fondo font-sans text-slate-200 antialiased;
        }
        h1, h2, h3 {
          @apply font-display;
        }
      }

      /* 3) UTILIDADES PROPIAS: se usan como cualquier clase (y aceptan hover:, md:...) */
      @utility fondo-cuadricula {
        background-image:
          linear-gradient(rgb(34 211 238 / 6%) 1px, transparent 1px),
          linear-gradient(90deg, rgb(34 211 238 / 6%) 1px, transparent 1px);
        background-size: 32px 32px;
      }

      @utility texto-neon {
        text-shadow: 0 0 12px rgb(34 211 238 / 60%);
      }
    </style>
  </head>
  <body>

  </body>
</html>
```

#### Solución de referencia

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Otro tema: Liga Amatista</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";

      /* 1) TEMA: cada variable crea clases nuevas.
            --color-neon  ->  bg-neon, text-neon, border-neon, shadow-neon/30...
            --font-display -> font-display */
      @theme {
        --color-fondo: #070b16;
        --color-panel: #0e1626;
        --color-borde: #1d2a42;
        --color-neon: #22d3ee;
        --color-neon-suave: #67e8f9;
        --color-oro: #fbbf24;
        --color-fuego: #fb923c;

        --font-display: "Space Grotesk", system-ui, sans-serif;
        --font-mono: "JetBrains Mono", ui-monospace, Consolas, monospace;

        --shadow-brillo: 0 0 0 1px rgb(34 211 238 / 35%), 0 0 24px rgb(34 211 238 / 25%);

        /* Animacion propia: animate-latido */
        --animate-latido: latido 1.6s ease-in-out infinite;
        @keyframes latido {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      }

      /* 2) BASE: estilos de fabrica para etiquetas (en vez de repetir clases en cada una) */
      @layer base {
        body {
          @apply bg-fondo font-sans text-slate-200 antialiased;
        }
        h1, h2, h3 {
          @apply font-display;
        }
      }

      /* 3) UTILIDADES PROPIAS: se usan como cualquier clase (y aceptan hover:, md:...) */
      @utility fondo-cuadricula {
        background-image:
          linear-gradient(rgb(34 211 238 / 6%) 1px, transparent 1px),
          linear-gradient(90deg, rgb(34 211 238 / 6%) 1px, transparent 1px);
        background-size: 32px 32px;
      }

      @utility texto-neon {
        text-shadow: 0 0 12px rgb(34 211 238 / 60%);
      }
    </style>
    <!-- Los tokens del tema son variables CSS: se pueden pisar para una parte de la pagina -->
    <style>
      .tema-amatista {
        --color-neon: #c084fc;
        --color-neon-suave: #e9d5ff;
        --color-panel: #1a1027;
        --color-borde: #3b2357;
      }
    </style>
  </head>
  <body>
    <main class="tema-amatista p-5">
      <article class="max-w-sm rounded-xl border border-borde bg-panel p-5">
        <p class="font-mono text-xs text-neon-suave">MOD-23</p>
        <h1 class="mt-1 text-lg text-neon">TypeScript Pro</h1>
        <p class="mt-2 text-sm">Mismas clases, otros valores.</p>
      </article>
    </main>
  </body>
</html>
```


### Encargo R03-N06-E1 · La marca de la cafetería

```meta
obligatoria: no
entrega: codigo
entorno: navegador
monedas: 3
xp: 10
```

#### Consigna

Una cafetería quiere su marca: crema, blanco y marrón, usando **los mismos tokens del tema** (`bg-fondo`, `text-neon`…) con otros valores.

#### Criterio de aprobación

- Cambia los valores de las variables del tema, no las clases del HTML.
- La paleta es crema, blanco y marrón.

#### Cómo debe quedar

celular: capturas/R03-N06-E1-celular.webp
compu: capturas/R03-N06-E1-compu.webp

#### Código inicial

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>La marca de la cafetería</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";

      /* 1) TEMA: cada variable crea clases nuevas.
            --color-neon  ->  bg-neon, text-neon, border-neon, shadow-neon/30...
            --font-display -> font-display */
      @theme {
        --color-fondo: #070b16;
        --color-panel: #0e1626;
        --color-borde: #1d2a42;
        --color-neon: #22d3ee;
        --color-neon-suave: #67e8f9;
        --color-oro: #fbbf24;
        --color-fuego: #fb923c;

        --font-display: "Space Grotesk", system-ui, sans-serif;
        --font-mono: "JetBrains Mono", ui-monospace, Consolas, monospace;

        --shadow-brillo: 0 0 0 1px rgb(34 211 238 / 35%), 0 0 24px rgb(34 211 238 / 25%);

        /* Animacion propia: animate-latido */
        --animate-latido: latido 1.6s ease-in-out infinite;
        @keyframes latido {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      }

      /* 2) BASE: estilos de fabrica para etiquetas (en vez de repetir clases en cada una) */
      @layer base {
        body {
          @apply bg-fondo font-sans text-slate-200 antialiased;
        }
        h1, h2, h3 {
          @apply font-display;
        }
      }

      /* 3) UTILIDADES PROPIAS: se usan como cualquier clase (y aceptan hover:, md:...) */
      @utility fondo-cuadricula {
        background-image:
          linear-gradient(rgb(34 211 238 / 6%) 1px, transparent 1px),
          linear-gradient(90deg, rgb(34 211 238 / 6%) 1px, transparent 1px);
        background-size: 32px 32px;
      }

      @utility texto-neon {
        text-shadow: 0 0 12px rgb(34 211 238 / 60%);
      }
    </style>
  </head>
  <body>

  </body>
</html>
```

#### Solución de referencia

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Marca de una cafetería</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";

      /* 1) TEMA: cada variable crea clases nuevas.
            --color-neon  ->  bg-neon, text-neon, border-neon, shadow-neon/30...
            --font-display -> font-display */
      @theme {
        --color-fondo: #070b16;
        --color-panel: #0e1626;
        --color-borde: #1d2a42;
        --color-neon: #22d3ee;
        --color-neon-suave: #67e8f9;
        --color-oro: #fbbf24;
        --color-fuego: #fb923c;

        --font-display: "Space Grotesk", system-ui, sans-serif;
        --font-mono: "JetBrains Mono", ui-monospace, Consolas, monospace;

        --shadow-brillo: 0 0 0 1px rgb(34 211 238 / 35%), 0 0 24px rgb(34 211 238 / 25%);

        /* Animacion propia: animate-latido */
        --animate-latido: latido 1.6s ease-in-out infinite;
        @keyframes latido {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      }

      /* 2) BASE: estilos de fabrica para etiquetas (en vez de repetir clases en cada una) */
      @layer base {
        body {
          @apply bg-fondo font-sans text-slate-200 antialiased;
        }
        h1, h2, h3 {
          @apply font-display;
        }
      }

      /* 3) UTILIDADES PROPIAS: se usan como cualquier clase (y aceptan hover:, md:...) */
      @utility fondo-cuadricula {
        background-image:
          linear-gradient(rgb(34 211 238 / 6%) 1px, transparent 1px),
          linear-gradient(90deg, rgb(34 211 238 / 6%) 1px, transparent 1px);
        background-size: 32px 32px;
      }

      @utility texto-neon {
        text-shadow: 0 0 12px rgb(34 211 238 / 60%);
      }
    </style>
    <style>
      /* Paleta de la marca: se reutilizan las clases del tema con otros valores */
      .marca-cafe {
        --color-fondo: #f6ecd9;
        --color-panel: #ffffff;
        --color-borde: #e4d3b4;
        --color-neon: #7c4a2d;
      }
    </style>
  </head>
  <body>
    <main class="marca-cafe min-h-screen bg-fondo p-5 text-stone-800">
      <h1 class="text-3xl font-bold text-neon">Café del Puerto</h1>
      <article class="mt-4 max-w-xs rounded-xl border border-borde bg-panel p-4">
        <h2 class="font-semibold">Café con leche</h2>
        <p class="font-mono text-neon">$2500</p>
      </article>
    </main>
  </body>
</html>
```

## R03-N07 · Componentes

```meta
tipo: tema
padre: R03-N06
precio: 10
criatura: orc
temas: css.temas
usa: css.frameworks
```

### Crónica

El **Orco del Desborde** asoma la cabeza por la puerta: la misma tarjeta, copiada treinta veces con treinta diferencias chiquitas, y nadie sabe cuál es la buena. Cada copia mal hecha lo hace más fuerte.

{mentor} cuelga en la pared del taller un **muestrario**: cada pieza una sola vez, la oficial. Para armarlo usa el canasto de bocetos de Iris, que ya va por el 180: las piezas que salieron bien de entre tantas que salieron mal. —Desde hoy se copia de acá.

### Objetivos

Organizar las piezas que se repiten: decidir cuándo repetir clases y cuándo crear un
**componente** con `@utility` + `@apply`, y armar la **guía de estilo** de GhecoSoft (botones, chips, avatares, tarjeta de curso, barras, campo, título de sección) que usa el proyecto.

### Antes de empezar

- Tema propio («Tema propio»). Estados («Estados y transiciones»).

### Explicación

#### El problema
Con Tailwind, una tarjeta tiene 10–15 clases. Si aparece en 30 lugares y hay que cambiar el borde, son 30 cambios. Hay tres soluciones, de la mejor a la peor:

1. **Que la pieza exista una sola vez en el código.** En un proyecto real, el HTML lo genera algo: un componente de React (en el Archipiélago de los Espejos, el curso de React Native), una plantilla de PHP/Blade (en el Puerto de Elefa, el curso de PHP), un `for` en JavaScript (en la Feria de las Luces, el curso de JavaScript). La tarjeta se escribe **una** vez y se repite con datos distintos.
2. **Un componente de CSS** para piezas chicas que se repiten **siempre iguales** (botones, chips):
   ```css
   @utility btn {
     @apply inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 font-semibold transition …;
   }
   @utility btn-primario {
     @apply bg-neon text-fondo hover:bg-neon-suave;
   }
   ```
   ```html
   <a class="btn btn-primario">Continuar</a>
   <a class="btn btn-primario w-full sm:w-auto">Entrar</a>   <!-- se combina con clases sueltas -->
   ```
   Con `@utility` (y no con una clase común) el componente acepta variantes (`md:btn`) y se ordena bien con las demás clases.
3. **Copiar y pegar** desde la guía de estilo, en una página estática como esta. Es lo que hacemos en el proyecto porque todavía no hay JavaScript ni servidor: por eso el muestrario es importante.

**No conviertas todo en componentes.** Si cada `div` tiene su `.algo { @apply … }`, volviste a escribir CSS con otra sintaxis.

#### Las piezas del kit
| Pieza | Clave del diseño |
|---|---|
| botón | `btn` + `btn-primario` / `btn-secundario` |
| chip / filtro | `chip`; el elegido con `bg-neon text-fondo` |
| píldora | `rounded-full border` + color al 40 % |
| avatar | `size-*` + `rounded-full` + `object-cover` (imagen) o iniciales centradas |
| tarjeta de curso | `tarjeta` + `shadow-brillo` si está activa |
| barra de progreso | caja `bg-borde` + relleno con `w-*` y el color del curso |
| campo | `focus:border-neon focus:ring-2 focus:ring-neon/30` |
| título de sección | etiqueta mono chica + título en `font-display` |

`object-cover` hace que una imagen llene su caja recortando lo que sobra, sin deformarse (avatares).

#### Cómo se ve el ejemplo

Tocá *Celular* y *Compu* en la vista previa: los tres botones, los chips y píldoras, los avatares (iniciales, el héroe y Gheco), la tarjeta de C++ igual a la de esta plataforma, tres barras de colores, el campo con su botón y el título de sección.

### Código de ejemplo

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Kit de componentes GhecoSoft</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&amp;family=Space+Grotesk:wght@500;700&amp;display=swap">
    <style type="text/tailwindcss">
      @import "tailwindcss";

      /* 1) TEMA: cada variable crea clases nuevas.
            --color-neon  ->  bg-neon, text-neon, border-neon, shadow-neon/30...
            --font-display -> font-display */
      @theme {
        --color-fondo: #070b16;
        --color-panel: #0e1626;
        --color-borde: #1d2a42;
        --color-neon: #22d3ee;
        --color-neon-suave: #67e8f9;
        --color-oro: #fbbf24;
        --color-fuego: #fb923c;

        --font-display: "Space Grotesk", system-ui, sans-serif;
        --font-mono: "JetBrains Mono", ui-monospace, Consolas, monospace;

        --shadow-brillo: 0 0 0 1px rgb(34 211 238 / 35%), 0 0 24px rgb(34 211 238 / 25%);

        /* Animacion propia: animate-latido */
        --animate-latido: latido 1.6s ease-in-out infinite;
        @keyframes latido {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      }

      /* 2) BASE: estilos de fabrica para etiquetas (en vez de repetir clases en cada una) */
      @layer base {
        body {
          @apply bg-fondo font-sans text-slate-200 antialiased;
        }
        h1, h2, h3 {
          @apply font-display;
        }
      }

      /* 3) UTILIDADES PROPIAS: se usan como cualquier clase (y aceptan hover:, md:...) */
      @utility fondo-cuadricula {
        background-image:
          linear-gradient(rgb(34 211 238 / 6%) 1px, transparent 1px),
          linear-gradient(90deg, rgb(34 211 238 / 6%) 1px, transparent 1px);
        background-size: 32px 32px;
      }

      @utility texto-neon {
        text-shadow: 0 0 12px rgb(34 211 238 / 60%);
      }

      /* 4) COMPONENTES: solo para piezas que se repiten MUCHO y siempre iguales.
            Se definen con @utility para que acepten variantes (hover:, md:...)
            y se puedan combinar con otras clases en el HTML. */
      @utility btn {
        @apply inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 font-semibold whitespace-nowrap transition
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon active:scale-95;
      }

      @utility btn-primario {
        @apply bg-neon text-fondo hover:bg-neon-suave hover:shadow-lg hover:shadow-neon/30;
      }

      @utility btn-secundario {
        @apply border border-borde text-neon hover:border-neon/60 hover:bg-neon/5;
      }

      @utility tarjeta {
        @apply rounded-xl border border-borde bg-panel p-5;
      }

      @utility chip {
        @apply rounded-md border border-borde px-3 py-1 text-sm transition;
      }

      @utility etiqueta-mono {
        @apply font-mono text-xs tracking-widest uppercase;
      }

      /* Respetar "reducir movimiento" del sistema: sin animaciones decorativas */
      @layer base {
        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      }
    </style>
  </head>
  <body>
    <main class="mx-auto max-w-5xl space-y-12 p-5 md:p-10">
      <header>
        <p class="etiqueta-mono text-neon">Guía de estilo</p>
        <h1 class="mt-1 text-3xl font-bold">Kit de componentes</h1>
        <p class="mt-2 text-slate-400">Cada pieza que usa la plataforma, una sola vez, para copiar.</p>
      </header>

      <!-- Botones: componente (btn + variante) -->
      <section aria-labelledby="c-botones" class="space-y-3">
        <h2 id="c-botones" class="etiqueta-mono text-slate-400">Botones</h2>
        <div class="flex flex-wrap gap-3">
          <a href="#" class="btn btn-primario">▷ Continuar campaña</a>
          <a href="#" class="btn btn-secundario">Nodos</a>
          <!-- Un componente se puede ajustar con clases sueltas -->
          <a href="#" class="btn btn-primario w-full sm:w-auto">Entrar a la terminal →</a>
        </div>
      </section>

      <!-- Chips y pildoras -->
      <section aria-labelledby="c-chips" class="space-y-3">
        <h2 id="c-chips" class="etiqueta-mono text-slate-400">Chips, píldoras e insignias</h2>
        <div class="flex flex-wrap items-center gap-2">
          <span class="chip border-neon bg-neon text-fondo">Todos (23)</span>
          <span class="chip">Bajo nivel / C++</span>
          <span class="rounded-full border border-emerald-400/40 px-2 py-0.5 font-mono text-xs text-emerald-400">23 módulos</span>
          <span class="rounded bg-emerald-400/15 px-2 py-0.5 font-mono text-xs text-emerald-400">ACTIVO</span>
          <span class="rounded bg-violet-600 px-1.5 font-mono text-[10px] font-bold text-white">LV.14</span>
        </div>
      </section>

      <!-- Avatares -->
      <section aria-labelledby="c-avatares" class="space-y-3">
        <h2 id="c-avatares" class="etiqueta-mono text-slate-400">Avatares</h2>
        <div class="flex items-end gap-4">
          <span class="grid size-10 place-items-center rounded-lg bg-borde">🦊</span>
          <span class="grid size-14 place-items-center rounded-full border-2 border-slate-300 font-display font-bold text-slate-200">VAL</span>
          <span class="grid size-20 place-items-center rounded-full border-2 border-oro bg-oro/10 font-display text-xl font-bold text-oro shadow-lg shadow-oro/30">NEO</span>
          <img src="/img/cursos/html/heroe-avatar.webp" alt="Avatar de @GhecoDev" width="80" height="80" class="size-20 rounded-full border-2 border-neon object-cover shadow-brillo">
          <img src="/img/cursos/html/gheco-logo.webp" alt="Gheco, la mascota" width="56" height="56" class="size-14 rounded-xl ring-1 ring-neon/40">
        </div>
      </section>

      <!-- Tarjeta de curso: componente "tarjeta" + contenido propio -->
      <section aria-labelledby="c-tarjeta" class="space-y-3">
        <h2 id="c-tarjeta" class="etiqueta-mono text-slate-400">Tarjeta de curso</h2>
        <article class="tarjeta flex max-w-sm flex-col gap-3 border-neon/60 shadow-brillo">
          <div class="flex items-center justify-between">
            <span class="rounded bg-neon/10 px-2 py-0.5 font-mono text-xs text-neon">MOD-04</span>
            <span class="font-mono text-xs text-emerald-400">Core activo</span>
          </div>
          <h3 class="text-lg font-bold">04-C++ Moderno &amp; Videojuegos</h3>
          <p class="text-sm text-slate-400">Gestión de memoria, RAII, Smart Pointers y C++20.</p>
          <div>
            <div class="flex justify-between text-xs text-slate-400"><span>Progreso de nodos</span><span class="font-mono text-neon">18 / 24</span></div>
            <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Progreso de C++ Moderno" aria-valuenow="75" aria-valuemin="0" aria-valuemax="100">
              <div class="h-full w-3/4 rounded-full bg-neon"></div>
            </div>
          </div>
          <div class="flex items-center justify-between">
            <span class="font-mono text-sm text-neon">+350 XP <span class="text-slate-500">| Intermedio</span></span>
            <a href="#" class="btn btn-primario px-3 py-1 text-xs">Continuar</a>
          </div>
        </article>
      </section>

      <!-- Barras de progreso: cada curso con su color -->
      <section aria-labelledby="c-barras" class="space-y-3">
        <h2 id="c-barras" class="etiqueta-mono text-slate-400">Barras de progreso</h2>
        <div class="max-w-sm space-y-2">
          <div class="h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="SDL3" aria-valuenow="45" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-[45%] bg-violet-400"></div></div>
          <div class="h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Python" aria-valuenow="70" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-[70%] bg-oro"></div></div>
          <div class="h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Spring Boot" aria-valuenow="66" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-2/3 bg-rose-500"></div></div>
        </div>
      </section>

      <!-- Campo de formulario -->
      <section aria-labelledby="c-campo" class="space-y-3">
        <h2 id="c-campo" class="etiqueta-mono text-slate-400">Campo</h2>
        <form action="#" class="max-w-sm space-y-1">
          <label for="usuario" class="etiqueta-mono block text-slate-400">Usuario o email</label>
          <input id="usuario" type="text" class="w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 placeholder:text-slate-600 focus:border-neon focus:ring-2 focus:ring-neon/30 focus:outline-none" placeholder="cliente">
          <button type="submit" class="btn btn-primario mt-3 w-full">Entrar</button>
        </form>
      </section>

      <!-- Titulo de seccion -->
      <section aria-labelledby="c-titulo" class="space-y-3">
        <h2 id="c-titulo" class="etiqueta-mono text-slate-400">Título de sección</h2>
        <div>
          <p class="etiqueta-mono inline-block rounded border border-neon/40 px-2 py-0.5 text-[10px] text-neon">Directorio curricular</p>
          <p class="mt-2 font-display text-2xl font-bold">Rutas de Entrenamiento Tecnológico</p>
        </div>
      </section>
    </main>
  </body>
</html>
```

### Así se ve

celular: capturas/R03-N07-ejemplo-celular.webp
compu: capturas/R03-N07-ejemplo-compu.webp

### ¿Para qué sirve?

Las empresas tienen su **guía de estilo** (o *design system*): la página donde está cada botón, cada campo y cada tarjeta, la versión oficial. Diseñadores y programadores trabajan desde ahí. Y cuando el HTML lo genera un programa —PHP, Java, React—, cada pieza se escribe una sola vez y se repite con datos distintos.

### Errores habituales

**Ogro: `@apply` con una clase que no existe** (mal escrita, o un color que no está en el `@theme`): el CLI **se detiene** y no actualiza `salida.css`. Es de los pocos errores que sí avisan:
```
Error: Cannot apply unknown utility class `bg-neon`
```

**Ogro: componente que no se deja ajustar.** Si `btn` pone `px-5` y en el HTML agregás `px-3`, gana la que Tailwind ordenó después. Con `@utility` las clases sueltas del HTML se pueden sumar sin pelear (como en "Continuar", que achica el padding).

**Orco: la tarjeta copiada que se desvía.** Si se cambia en un lugar, cambiala en la guía primero.

### Micro-misión R03-N07-P5 · Las alertas

```meta
lugar: El muestrario
personajes: Iris, Gheco, Tesela
recompensa: xp 15, monedas 6
antes: R03-N07-M1
```

#### Escena
En el muestrario hay una tarjeta modelo y Tesela quiere tres avisos: uno de éxito, uno de advertencia y uno de error.
—Los tres con la misma tarjeta —dice—. Lo único que cambia es el color, con clases sueltas.

#### Gheco sugiere
Un componente del tema (`tarjeta`) se reutiliza tal cual. El color se agrega con clases sueltas al lado: `text-emerald-300`, `text-rose-300`…

Más CSS nuevo: `animation: latido …` usa la animación del `@keyframes`; `:active` es mientras se está apretando; `outline-offset` separa el contorno del borde; y `@media (prefers-reduced-motion: reduce)` apaga las animaciones para quien lo pidió en su sistema.

#### Desafío
El bloque de Tailwind ya trae la pieza `tarjeta`. Hacemos tres avisos con ella, cada uno de un color. Escribí todo **adentro del `<body>`**.

1. Un aviso de éxito: `<p class="tarjeta text-emerald-300">Guardado.</p>`
2. Uno de advertencia, con `text-oro`: `<p class="tarjeta text-oro">...</p>`
3. Uno de error, con `text-rose-300`: `<p class="tarjeta text-rose-300">...</p>`

Los tres son `p` y los tres llevan `tarjeta`; lo que cambia es la clase del color.

**Se comprueba:** tres `p` con `tarjeta`, uno con `text-emerald-300`, otro con `text-oro` y otro con `text-rose-300`.

#### Pasos
1. En el `body`: `<p class="tarjeta text-emerald-300">Guardado.</p>`.
2. Debajo: `<p class="tarjeta text-oro">Te queda poco abono.</p>`.
3. Debajo: `<p class="tarjeta text-rose-300">No se pudo guardar.</p>`.
4. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Las alertas</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";

      /* 1) TEMA: cada variable crea clases nuevas.
            --color-neon  ->  bg-neon, text-neon, border-neon, shadow-neon/30...
            --font-display -> font-display */
      @theme {
        --color-fondo: #070b16;
        --color-panel: #0e1626;
        --color-borde: #1d2a42;
        --color-neon: #22d3ee;
        --color-neon-suave: #67e8f9;
        --color-oro: #fbbf24;
        --color-fuego: #fb923c;

        --font-display: "Space Grotesk", system-ui, sans-serif;
        --font-mono: "JetBrains Mono", ui-monospace, Consolas, monospace;

        --shadow-brillo: 0 0 0 1px rgb(34 211 238 / 35%), 0 0 24px rgb(34 211 238 / 25%);

        /* Animacion propia: animate-latido */
        --animate-latido: latido 1.6s ease-in-out infinite;
        @keyframes latido {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      }

      /* 2) BASE: estilos de fabrica para etiquetas (en vez de repetir clases en cada una) */
      @layer base {
        body {
          @apply bg-fondo font-sans text-slate-200 antialiased;
        }
        h1, h2, h3 {
          @apply font-display;
        }
      }

      /* 3) UTILIDADES PROPIAS: se usan como cualquier clase (y aceptan hover:, md:...) */
      @utility fondo-cuadricula {
        background-image:
          linear-gradient(rgb(34 211 238 / 6%) 1px, transparent 1px),
          linear-gradient(90deg, rgb(34 211 238 / 6%) 1px, transparent 1px);
        background-size: 32px 32px;
      }

      @utility texto-neon {
        text-shadow: 0 0 12px rgb(34 211 238 / 60%);
      }

      /* 4) COMPONENTES: solo para piezas que se repiten MUCHO y siempre iguales.
            Se definen con @utility para que acepten variantes (hover:, md:...)
            y se puedan combinar con otras clases en el HTML. */
      @utility btn {
        @apply inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 font-semibold whitespace-nowrap transition
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon active:scale-95;
      }

      @utility btn-primario {
        @apply bg-neon text-fondo hover:bg-neon-suave hover:shadow-lg hover:shadow-neon/30;
      }

      @utility btn-secundario {
        @apply border border-borde text-neon hover:border-neon/60 hover:bg-neon/5;
      }

      @utility tarjeta {
        @apply rounded-xl border border-borde bg-panel p-5;
      }

      @utility chip {
        @apply rounded-md border border-borde px-3 py-1 text-sm transition;
      }

      @utility etiqueta-mono {
        @apply font-mono text-xs tracking-widest uppercase;
      }

      /* Respetar "reducir movimiento" del sistema: sin animaciones decorativas */
      @layer base {
        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      }
    </style>
  </head>
  <body>

  </body>
</html>
```

#### Inspector
```
p.tarjeta #
p.tarjeta[class~="text-emerald-300"] #
p.tarjeta[class~="text-oro"] #
p.tarjeta[class~="text-rose-300"] #
```

#### Salida esperada
```
p.tarjeta #: 3
p.tarjeta[class~="text-emerald-300"] #: 1
p.tarjeta[class~="text-oro"] #: 1
p.tarjeta[class~="text-rose-300"] #: 1
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Componente alerta</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";

      /* 1) TEMA: cada variable crea clases nuevas.
            --color-neon  ->  bg-neon, text-neon, border-neon, shadow-neon/30...
            --font-display -> font-display */
      @theme {
        --color-fondo: #070b16;
        --color-panel: #0e1626;
        --color-borde: #1d2a42;
        --color-neon: #22d3ee;
        --color-neon-suave: #67e8f9;
        --color-oro: #fbbf24;
        --color-fuego: #fb923c;

        --font-display: "Space Grotesk", system-ui, sans-serif;
        --font-mono: "JetBrains Mono", ui-monospace, Consolas, monospace;

        --shadow-brillo: 0 0 0 1px rgb(34 211 238 / 35%), 0 0 24px rgb(34 211 238 / 25%);

        /* Animacion propia: animate-latido */
        --animate-latido: latido 1.6s ease-in-out infinite;
        @keyframes latido {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      }

      /* 2) BASE: estilos de fabrica para etiquetas (en vez de repetir clases en cada una) */
      @layer base {
        body {
          @apply bg-fondo font-sans text-slate-200 antialiased;
        }
        h1, h2, h3 {
          @apply font-display;
        }
      }

      /* 3) UTILIDADES PROPIAS: se usan como cualquier clase (y aceptan hover:, md:...) */
      @utility fondo-cuadricula {
        background-image:
          linear-gradient(rgb(34 211 238 / 6%) 1px, transparent 1px),
          linear-gradient(90deg, rgb(34 211 238 / 6%) 1px, transparent 1px);
        background-size: 32px 32px;
      }

      @utility texto-neon {
        text-shadow: 0 0 12px rgb(34 211 238 / 60%);
      }

      /* 4) COMPONENTES: solo para piezas que se repiten MUCHO y siempre iguales.
            Se definen con @utility para que acepten variantes (hover:, md:...)
            y se puedan combinar con otras clases en el HTML. */
      @utility btn {
        @apply inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 font-semibold whitespace-nowrap transition
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon active:scale-95;
      }

      @utility btn-primario {
        @apply bg-neon text-fondo hover:bg-neon-suave hover:shadow-lg hover:shadow-neon/30;
      }

      @utility btn-secundario {
        @apply border border-borde text-neon hover:border-neon/60 hover:bg-neon/5;
      }

      @utility tarjeta {
        @apply rounded-xl border border-borde bg-panel p-5;
      }

      @utility chip {
        @apply rounded-md border border-borde px-3 py-1 text-sm transition;
      }

      @utility etiqueta-mono {
        @apply font-mono text-xs tracking-widest uppercase;
      }

      /* Respetar "reducir movimiento" del sistema: sin animaciones decorativas */
      @layer base {
        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      }
    </style>
  </head>
  <body>
    <main class="space-y-3 p-5">
      <!-- Misma estructura, el color se cambia con clases sueltas -->
      <p class="tarjeta flex gap-3 border-emerald-400/40 py-3 text-emerald-300"><span aria-hidden="true">✔</span> Nodo desbloqueado: Smart Pointers.</p>
      <p class="tarjeta flex gap-3 border-oro/40 py-3 text-oro"><span aria-hidden="true">⚠</span> Tu racha se corta en 2 horas.</p>
      <p class="tarjeta flex gap-3 border-rose-400/40 py-3 text-rose-300"><span aria-hidden="true">✘</span> El compilador encontró 3 errores.</p>
    </main>
  </body>
</html>
```

#### Al superarla
Tres avisos de la misma familia, cada uno de su color. Tesela los cuelga en el muestrario, al lado de la tarjeta modelo.

#### Imagen
- Tres placas de vidrio iguales en la pared del muestrario: una verde, una dorada y una roja.
- Tesela cuelga la roja; Iris acomoda la verde; Gheco toca la dorada.

### Micro-misión R03-N07-P6 · Las tarjetas chicas

```meta
lugar: El muestrario
personajes: Iris, Gheco, Teo
recompensa: xp 15, monedas 6
antes: R03-N07-M2
```

#### Escena
Teo quiere las tarjetitas de cursos de la versión celular: dos, iguales en forma, distintas en datos y color.
—Con las piezas del kit —dice—. Nada inventado.

#### Gheco sugiere
La misma estructura dos veces: una grilla de dos columnas con dos `article.tarjeta`. Lo que cambia son los textos y la clase del color de la etiqueta.

#### Desafío
Dos tarjetas chicas, una al lado de la otra, con la pieza `tarjeta` del tema. Escribí todo **adentro del `<body>`**.

1. Un `<main class="grid grid-cols-2">` y su `</main>`.
2. Adentro, **dos** `article` con `class="tarjeta"`: uno con el título «TypeScript Pro» y otro con «Spring Boot Cloud».
3. En cada tarjeta, la cantidad de nodos con la clase `text-neon`: `<p class="text-neon">22 nodos</p>`.

**Se comprueba:** el `main` con `grid` y `grid-cols-2`, dos `article.tarjeta` directamente adentro, y un elemento con `text-neon` en cada tarjeta.

#### Pasos
1. En el `body`: `<main class="grid grid-cols-2">`.
2. Adentro: `<article class="tarjeta">` con `<h2>TypeScript Pro</h2>`, `<p class="text-neon">22 nodos</p>` y `</article>`.
3. Otro igual con `Spring Boot Cloud`.
4. Cerrá con `</main>`.
5. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Las tarjetas chicas</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";

      /* 1) TEMA: cada variable crea clases nuevas.
            --color-neon  ->  bg-neon, text-neon, border-neon, shadow-neon/30...
            --font-display -> font-display */
      @theme {
        --color-fondo: #070b16;
        --color-panel: #0e1626;
        --color-borde: #1d2a42;
        --color-neon: #22d3ee;
        --color-neon-suave: #67e8f9;
        --color-oro: #fbbf24;
        --color-fuego: #fb923c;

        --font-display: "Space Grotesk", system-ui, sans-serif;
        --font-mono: "JetBrains Mono", ui-monospace, Consolas, monospace;

        --shadow-brillo: 0 0 0 1px rgb(34 211 238 / 35%), 0 0 24px rgb(34 211 238 / 25%);

        /* Animacion propia: animate-latido */
        --animate-latido: latido 1.6s ease-in-out infinite;
        @keyframes latido {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      }

      /* 2) BASE: estilos de fabrica para etiquetas (en vez de repetir clases en cada una) */
      @layer base {
        body {
          @apply bg-fondo font-sans text-slate-200 antialiased;
        }
        h1, h2, h3 {
          @apply font-display;
        }
      }

      /* 3) UTILIDADES PROPIAS: se usan como cualquier clase (y aceptan hover:, md:...) */
      @utility fondo-cuadricula {
        background-image:
          linear-gradient(rgb(34 211 238 / 6%) 1px, transparent 1px),
          linear-gradient(90deg, rgb(34 211 238 / 6%) 1px, transparent 1px);
        background-size: 32px 32px;
      }

      @utility texto-neon {
        text-shadow: 0 0 12px rgb(34 211 238 / 60%);
      }

      /* 4) COMPONENTES: solo para piezas que se repiten MUCHO y siempre iguales.
            Se definen con @utility para que acepten variantes (hover:, md:...)
            y se puedan combinar con otras clases en el HTML. */
      @utility btn {
        @apply inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 font-semibold whitespace-nowrap transition
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon active:scale-95;
      }

      @utility btn-primario {
        @apply bg-neon text-fondo hover:bg-neon-suave hover:shadow-lg hover:shadow-neon/30;
      }

      @utility btn-secundario {
        @apply border border-borde text-neon hover:border-neon/60 hover:bg-neon/5;
      }

      @utility tarjeta {
        @apply rounded-xl border border-borde bg-panel p-5;
      }

      @utility chip {
        @apply rounded-md border border-borde px-3 py-1 text-sm transition;
      }

      @utility etiqueta-mono {
        @apply font-mono text-xs tracking-widest uppercase;
      }

      /* Respetar "reducir movimiento" del sistema: sin animaciones decorativas */
      @layer base {
        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      }
    </style>
  </head>
  <body>

  </body>
</html>
```

#### Inspector
```
main[class~="grid"][class~="grid-cols-2"] #
main > article.tarjeta #
article.tarjeta [class~="text-neon"] #
```

#### Salida esperada
```
main[class~="grid"][class~="grid-cols-2"] #: 1
main > article.tarjeta #: 2
article.tarjeta [class~="text-neon"] #: 2
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Tarjetas chicas</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";

      /* 1) TEMA: cada variable crea clases nuevas.
            --color-neon  ->  bg-neon, text-neon, border-neon, shadow-neon/30...
            --font-display -> font-display */
      @theme {
        --color-fondo: #070b16;
        --color-panel: #0e1626;
        --color-borde: #1d2a42;
        --color-neon: #22d3ee;
        --color-neon-suave: #67e8f9;
        --color-oro: #fbbf24;
        --color-fuego: #fb923c;

        --font-display: "Space Grotesk", system-ui, sans-serif;
        --font-mono: "JetBrains Mono", ui-monospace, Consolas, monospace;

        --shadow-brillo: 0 0 0 1px rgb(34 211 238 / 35%), 0 0 24px rgb(34 211 238 / 25%);

        /* Animacion propia: animate-latido */
        --animate-latido: latido 1.6s ease-in-out infinite;
        @keyframes latido {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      }

      /* 2) BASE: estilos de fabrica para etiquetas (en vez de repetir clases en cada una) */
      @layer base {
        body {
          @apply bg-fondo font-sans text-slate-200 antialiased;
        }
        h1, h2, h3 {
          @apply font-display;
        }
      }

      /* 3) UTILIDADES PROPIAS: se usan como cualquier clase (y aceptan hover:, md:...) */
      @utility fondo-cuadricula {
        background-image:
          linear-gradient(rgb(34 211 238 / 6%) 1px, transparent 1px),
          linear-gradient(90deg, rgb(34 211 238 / 6%) 1px, transparent 1px);
        background-size: 32px 32px;
      }

      @utility texto-neon {
        text-shadow: 0 0 12px rgb(34 211 238 / 60%);
      }

      /* 4) COMPONENTES: solo para piezas que se repiten MUCHO y siempre iguales.
            Se definen con @utility para que acepten variantes (hover:, md:...)
            y se puedan combinar con otras clases en el HTML. */
      @utility btn {
        @apply inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 font-semibold whitespace-nowrap transition
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon active:scale-95;
      }

      @utility btn-primario {
        @apply bg-neon text-fondo hover:bg-neon-suave hover:shadow-lg hover:shadow-neon/30;
      }

      @utility btn-secundario {
        @apply border border-borde text-neon hover:border-neon/60 hover:bg-neon/5;
      }

      @utility tarjeta {
        @apply rounded-xl border border-borde bg-panel p-5;
      }

      @utility chip {
        @apply rounded-md border border-borde px-3 py-1 text-sm transition;
      }

      @utility etiqueta-mono {
        @apply font-mono text-xs tracking-widest uppercase;
      }

      /* Respetar "reducir movimiento" del sistema: sin animaciones decorativas */
      @layer base {
        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      }
    </style>
  </head>
  <body>
    <main class="grid grid-cols-2 gap-3 p-5">
      <article class="tarjeta p-3">
        <p class="font-mono text-xs"><span class="rounded bg-sky-400/15 px-1 text-sky-300">TS</span> 23 · TYPE-SYS</p>
        <h1 class="mt-2 text-sm font-bold">TypeScript Pro</h1>
        <p class="mt-1 flex justify-between font-mono text-xs"><span class="text-neon">12 Nodos</span><span class="text-slate-400">+290 XP</span></p>
      </article>
      <article class="tarjeta p-3">
        <p class="font-mono text-xs"><span class="rounded bg-rose-400/15 px-1 text-rose-300">JV</span> 20 · SPRING</p>
        <h2 class="mt-2 text-sm font-bold">Spring Boot Cloud</h2>
        <p class="mt-1 flex justify-between font-mono text-xs"><span class="text-neon">16 Nodos</span><span class="text-slate-400">+310 XP</span></p>
      </article>
    </main>
  </body>
</html>
```

#### Al superarla
Las dos tarjetitas quedan en el muestrario. Teo agrega una tercera de cartón, con su nombre. Tesela la deja.

#### Imagen
- Dos tarjetitas de vidrio en el muestrario, iguales en forma, una con detalle celeste y otra con detalle rosado.
- Teo pega una tarjetita de cartón al lado; Tesela sonríe; Iris y Gheco las comparan.

### Prueba del sello

#### Nombrá las tres formas de evitar repetir una tarjeta. ¿Cuál es la mejor y por qué?

1) Que la pieza exista **una sola vez en el código** (una plantilla de PHP, un componente de React, un bucle en JavaScript); 2) un componente de CSS con `@utility` y `@apply`; 3) copiarla de la guía de estilo. La mejor es la primera: un cambio se hace en un lugar y todas las copias quedan iguales.

#### ¿Cuándo conviene un componente con `@apply` y cuándo no?

Conviene para piezas **chicas** que se repiten **siempre iguales**: botones, chips, campos. No conviene para todo: si cada `div` tiene su clase con `@apply`, volviste a escribir CSS con otra sintaxis.

#### ¿Para qué sirve una guía de estilo en una página estática?

Es la **fuente oficial** de cada pieza: como no hay un programa que genere el HTML, se copia de ahí y todas las páginas quedan iguales. También sirve para ver todas las piezas juntas y probar un cambio del tema de un vistazo.

### Micro-misión R03-N07-P1 · La pieza oficial

```meta
lugar: El muestrario
personajes: Iris, Tesela
carta: @utility | @utility btn { @apply …; } · una pieza con nombre, se usa con class="btn"
recompensa: xp 10, oro 10
```

#### Escena
El **Orco del Desborde** asoma la cabeza por la puerta: la misma tarjeta, copiada treinta veces con treinta diferencias chiquitas. Cada copia mal hecha lo hace más fuerte.
{mentor} cuelga en la pared un **muestrario**: cada pieza una sola vez, la oficial.

#### Gheco sugiere
`@utility btn { @apply rounded-lg px-4 py-2 font-semibold; }` crea la clase `btn`. Se escribe una vez y se usa en todos lados.

#### Desafío
Los dos botones tienen clases distintas y se ven distintos. Creamos una pieza `btn` para que sean iguales.

1. En el bloque de Tailwind, debajo del `@theme`, escribí:
   ```css
   @utility btn {
     @apply rounded-lg px-4 py-2 font-semibold;
   }
   ```
2. En los dos enlaces, borrá todas las clases y dejá solo `class="btn"`.

**Se comprueba:** que `@utility btn` aplique `rounded-lg px-4 py-2 font-semibold` y que los dos enlaces tengan solo `btn`.

#### Pasos
1. Debajo del `@theme`, escribí `@utility btn {`, después `@apply rounded-lg px-4 py-2 font-semibold;` y después `}`.
2. En los dos enlaces, dejá solo `class="btn"`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
  @theme {
    --color-neon: #22d3ee;
  }
</style>
<a class="rounded-lg px-4 py-2 font-semibold" href="#">Encargos</a>
<a class="rounded-md px-5 py-2 font-bold" href="#">Liga</a>
```

#### Inspector
```
css @utility btn { @apply }
a @class
```

#### Salida esperada
```
css @utility btn { @apply }: rounded-lg px-4 py-2 font-semibold
a @class: btn
a @class: btn
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
  @theme {
    --color-neon: #22d3ee;
  }
  @utility btn {
    @apply rounded-lg px-4 py-2 font-semibold;
  }
</style>
<a class="btn" href="#">Encargos</a>
<a class="btn" href="#">Liga</a>
```

#### Al superarla
Los dos botones quedan idénticos. El orco pierde una de sus treinta copias y gruñe.

#### Imagen
- Una pared con un muestrario de piezas de vitral, cada una una sola vez.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) cuelga una pieza.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) al lado.
- En la puerta asoma un orco verde enorme.

### Micro-misión R03-N07-P2 · El botón principal

```meta
lugar: El muestrario
personajes: Iris, Teo
carta: Variantes de componente | btn + btn-primario · la base y el color, por separado
recompensa: xp 10, oro 10
```

#### Escena
Teo quiere que el botón de «Entrar» sea distinto: cian y llamativo. Pero sin copiar todo el botón.

#### Gheco sugiere
Se combinan: `class="btn btn-primario"`. La base en `btn` y el color en `btn-primario`, con su propio `@utility`.

#### Desafío
Ya existe `btn` (la forma del botón). Creamos `btn-primario` para el color, y las combinamos.

1. En el bloque de Tailwind, debajo de `@utility btn { ... }`, escribí:
   ```css
   @utility btn-primario {
     @apply bg-neon text-slate-950;
   }
   ```
2. En el enlace, dejá `class="btn btn-primario"`.

**Se comprueba:** que `@utility btn-primario` aplique `bg-neon text-slate-950` y que el enlace tenga `btn btn-primario`.

#### Pasos
1. Debajo de `@utility btn { ... }`, escribí `@utility btn-primario {`, después `@apply bg-neon text-slate-950;` y después `}`.
2. En el enlace, cambiá `class="btn"` por `class="btn btn-primario"`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
  @theme {
    --color-neon: #22d3ee;
  }
  @utility btn {
    @apply rounded-lg px-4 py-2 font-semibold;
  }
</style>
<a class="btn" href="#">Entrar</a>
```

#### Inspector
```
css @utility btn-primario { @apply }
a @class
```

#### Salida esperada
```
css @utility btn-primario { @apply }: bg-neon text-slate-950
a @class: btn btn-primario
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
  @theme {
    --color-neon: #22d3ee;
  }
  @utility btn {
    @apply rounded-lg px-4 py-2 font-semibold;
  }
  @utility btn-primario {
    @apply bg-neon text-slate-950;
  }
</style>
<a class="btn btn-primario" href="#">Entrar</a>
```

#### Al superarla
El botón de Entrar brilla cian y sigue siendo un `btn`. Teo, por primera vez, no le agrega nada.

#### Imagen
- Un botón de vidrio cian brillante al lado de botones grises iguales.
- Teo (15, flaco, pelo negro enrulado con purpurina, pecas, delantal manchado de todos los colores, cinturón con frascos de vidrio molido) con las manos en los bolsillos, conteniéndose.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) sonríe.

### Micro-misión R03-N07-P3 · Se combina con clases sueltas

```meta
lugar: El muestrario
personajes: Iris, Tesela
carta: Componente + clases | btn btn-primario w-full sm:w-auto · el componente no impide ajustar
recompensa: xp 10, oro 10
```

#### Escena
En la cabaña, el botón de Entrar tiene que ocupar todo el ancho; en el castillo, su ancho justo.

#### Gheco sugiere
Un componente se combina con clases sueltas: `btn btn-primario w-full sm:w-auto`.

#### Desafío
Las piezas propias se combinan con clases sueltas. Queremos el botón a todo el ancho en el celular y de su tamaño en la compu.

1. En el `class` del enlace, después de `btn-primario`, agregá con espacios: `w-full sm:w-auto`

Queda: `class="btn btn-primario w-full sm:w-auto"`.

**Se comprueba:** que el `class` del enlace sea exactamente `btn btn-primario w-full sm:w-auto`.

#### Pasos
1. En el `class` del enlace, después de `btn-primario`, agregá ` w-full sm:w-auto`.
2. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
  @theme {
    --color-neon: #22d3ee;
  }
  @utility btn {
    @apply rounded-lg px-4 py-2 font-semibold;
  }
  @utility btn-primario {
    @apply bg-neon text-slate-950;
  }
</style>
<a class="btn btn-primario" href="#">Entrar</a>
```

#### Inspector
```
a @class
```

#### Salida esperada
```
a @class: btn btn-primario w-full sm:w-auto
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
  @theme {
    --color-neon: #22d3ee;
  }
  @utility btn {
    @apply rounded-lg px-4 py-2 font-semibold;
  }
  @utility btn-primario {
    @apply bg-neon text-slate-950;
  }
</style>
<a class="btn btn-primario w-full sm:w-auto" href="#">Entrar</a>
```

#### Al superarla
En la cabaña, el botón se estira de lado a lado. En el castillo, vuelve a su tamaño.

#### Imagen
- Un botón cian que en una ventanita ocupa todo el ancho y en un ventanal es chico.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) lo mira en el espejito.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) al lado.

### Micro-misión R03-N07-P4 · El chip del curso

```meta
lugar: El muestrario
personajes: Iris, Gheco
carta: No todo es componente | si se usa una vez, clases sueltas · si se repite, @utility
recompensa: xp 10, oro 10
```

#### Escena
Las tarjetas de los cursos llevan un chip con el lenguaje, y se repite en ocho tarjetas. Va al muestrario.

#### Gheco sugiere
Lo que se repite va a un `@utility`. `@utility chip { @apply rounded-full px-3 py-1 text-xs; }`.

#### Desafío
Los tres `span` repiten las mismas cuatro clases. Las juntamos en una pieza `chip`.

1. En el bloque de Tailwind, debajo del `@theme`, escribí:
   ```css
   @utility chip {
     @apply rounded-full px-3 py-1 text-xs;
   }
   ```
2. En los tres `span`, borrá las clases y dejá solo `class="chip"`.

**Se comprueba:** que `@utility chip` aplique `rounded-full px-3 py-1 text-xs` y que los tres `span` tengan solo `chip`.

#### Pasos
1. Debajo del `@theme`, escribí `@utility chip {`, después `@apply rounded-full px-3 py-1 text-xs;` y después `}`.
2. En los tres `span`, dejá solo `class="chip"`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
  @theme {
    --color-neon: #22d3ee;
  }
</style>
<span class="rounded-full px-3 py-1 text-xs">Python</span>
<span class="rounded-full px-3 py-1 text-xs">Java</span>
<span class="rounded-full px-3 py-1 text-xs">C++</span>
```

#### Inspector
```
css @utility chip { @apply }
span @class
```

#### Salida esperada
```
css @utility chip { @apply }: rounded-full px-3 py-1 text-xs
span @class: chip
span @class: chip
span @class: chip
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
  @theme {
    --color-neon: #22d3ee;
  }
  @utility chip {
    @apply rounded-full px-3 py-1 text-xs;
  }
</style>
<span class="chip">Python</span>
<span class="chip">Java</span>
<span class="chip">C++</span>
```

#### Al superarla
Tres chips iguales. El muestrario ya tiene botones y chips. Iris le agrega una etiqueta prolija debajo de cada pieza.

#### Imagen
- Un muestrario de vidrio con botones y chips redondos de colores, cada uno con su etiqueta.
- Gheco (gecko de luz con antiparras) señala un chip.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) escribe etiquetas.

### Encargo R03-N07-E1 · El kit de la verdulería

```meta
obligatoria: no
entrega: codigo
entorno: navegador
monedas: 3
xp: 10
```

#### Consigna

Una verdulería quiere su kit: los mismos componentes (botón, chip, tarjeta) con la marca de la tienda, **pisando las variables del tema** como en «Tema propio».

#### Criterio de aprobación

- Usa los mismos componentes del kit.
- La marca sale de pisar las variables del tema.

#### Cómo debe quedar

celular: capturas/R03-N07-E1-celular.webp
compu: capturas/R03-N07-E1-compu.webp

#### Código inicial

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>El kit de la verdulería</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";

      /* 1) TEMA: cada variable crea clases nuevas.
            --color-neon  ->  bg-neon, text-neon, border-neon, shadow-neon/30...
            --font-display -> font-display */
      @theme {
        --color-fondo: #070b16;
        --color-panel: #0e1626;
        --color-borde: #1d2a42;
        --color-neon: #22d3ee;
        --color-neon-suave: #67e8f9;
        --color-oro: #fbbf24;
        --color-fuego: #fb923c;

        --font-display: "Space Grotesk", system-ui, sans-serif;
        --font-mono: "JetBrains Mono", ui-monospace, Consolas, monospace;

        --shadow-brillo: 0 0 0 1px rgb(34 211 238 / 35%), 0 0 24px rgb(34 211 238 / 25%);

        /* Animacion propia: animate-latido */
        --animate-latido: latido 1.6s ease-in-out infinite;
        @keyframes latido {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      }

      /* 2) BASE: estilos de fabrica para etiquetas (en vez de repetir clases en cada una) */
      @layer base {
        body {
          @apply bg-fondo font-sans text-slate-200 antialiased;
        }
        h1, h2, h3 {
          @apply font-display;
        }
      }

      /* 3) UTILIDADES PROPIAS: se usan como cualquier clase (y aceptan hover:, md:...) */
      @utility fondo-cuadricula {
        background-image:
          linear-gradient(rgb(34 211 238 / 6%) 1px, transparent 1px),
          linear-gradient(90deg, rgb(34 211 238 / 6%) 1px, transparent 1px);
        background-size: 32px 32px;
      }

      @utility texto-neon {
        text-shadow: 0 0 12px rgb(34 211 238 / 60%);
      }

      /* 4) COMPONENTES: solo para piezas que se repiten MUCHO y siempre iguales.
            Se definen con @utility para que acepten variantes (hover:, md:...)
            y se puedan combinar con otras clases en el HTML. */
      @utility btn {
        @apply inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 font-semibold whitespace-nowrap transition
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon active:scale-95;
      }

      @utility btn-primario {
        @apply bg-neon text-fondo hover:bg-neon-suave hover:shadow-lg hover:shadow-neon/30;
      }

      @utility btn-secundario {
        @apply border border-borde text-neon hover:border-neon/60 hover:bg-neon/5;
      }

      @utility tarjeta {
        @apply rounded-xl border border-borde bg-panel p-5;
      }

      @utility chip {
        @apply rounded-md border border-borde px-3 py-1 text-sm transition;
      }

      @utility etiqueta-mono {
        @apply font-mono text-xs tracking-widest uppercase;
      }

      /* Respetar "reducir movimiento" del sistema: sin animaciones decorativas */
      @layer base {
        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      }
    </style>
  </head>
  <body>

  </body>
</html>
```

#### Solución de referencia

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Kit de una tienda</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";

      /* 1) TEMA: cada variable crea clases nuevas.
            --color-neon  ->  bg-neon, text-neon, border-neon, shadow-neon/30...
            --font-display -> font-display */
      @theme {
        --color-fondo: #070b16;
        --color-panel: #0e1626;
        --color-borde: #1d2a42;
        --color-neon: #22d3ee;
        --color-neon-suave: #67e8f9;
        --color-oro: #fbbf24;
        --color-fuego: #fb923c;

        --font-display: "Space Grotesk", system-ui, sans-serif;
        --font-mono: "JetBrains Mono", ui-monospace, Consolas, monospace;

        --shadow-brillo: 0 0 0 1px rgb(34 211 238 / 35%), 0 0 24px rgb(34 211 238 / 25%);

        /* Animacion propia: animate-latido */
        --animate-latido: latido 1.6s ease-in-out infinite;
        @keyframes latido {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      }

      /* 2) BASE: estilos de fabrica para etiquetas (en vez de repetir clases en cada una) */
      @layer base {
        body {
          @apply bg-fondo font-sans text-slate-200 antialiased;
        }
        h1, h2, h3 {
          @apply font-display;
        }
      }

      /* 3) UTILIDADES PROPIAS: se usan como cualquier clase (y aceptan hover:, md:...) */
      @utility fondo-cuadricula {
        background-image:
          linear-gradient(rgb(34 211 238 / 6%) 1px, transparent 1px),
          linear-gradient(90deg, rgb(34 211 238 / 6%) 1px, transparent 1px);
        background-size: 32px 32px;
      }

      @utility texto-neon {
        text-shadow: 0 0 12px rgb(34 211 238 / 60%);
      }

      /* 4) COMPONENTES: solo para piezas que se repiten MUCHO y siempre iguales.
            Se definen con @utility para que acepten variantes (hover:, md:...)
            y se puedan combinar con otras clases en el HTML. */
      @utility btn {
        @apply inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 font-semibold whitespace-nowrap transition
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon active:scale-95;
      }

      @utility btn-primario {
        @apply bg-neon text-fondo hover:bg-neon-suave hover:shadow-lg hover:shadow-neon/30;
      }

      @utility btn-secundario {
        @apply border border-borde text-neon hover:border-neon/60 hover:bg-neon/5;
      }

      @utility tarjeta {
        @apply rounded-xl border border-borde bg-panel p-5;
      }

      @utility chip {
        @apply rounded-md border border-borde px-3 py-1 text-sm transition;
      }

      @utility etiqueta-mono {
        @apply font-mono text-xs tracking-widest uppercase;
      }

      /* Respetar "reducir movimiento" del sistema: sin animaciones decorativas */
      @layer base {
        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      }
    </style>
    <style>
      .marca-tienda {
        --color-fondo: #ffffff;
        --color-panel: #f8fafc;
        --color-borde: #e2e8f0;
        --color-neon: #16a34a;
        --color-neon-suave: #22c55e;
      }
    </style>
  </head>
  <body>
    <main class="marca-tienda min-h-screen space-y-4 bg-fondo p-5 text-slate-800">
      <h1 class="text-2xl font-bold">Verdulería Don Tito</h1>
      <div class="flex gap-2"><span class="chip border-neon bg-neon text-white">Frutas</span><span class="chip">Verduras</span></div>
      <article class="tarjeta max-w-xs">
        <h2 class="font-semibold">Manzana roja</h2>
        <p class="font-mono text-neon">$2200 / kg</p>
        <a href="#" class="btn btn-primario mt-3 w-full text-white">Agregar al carrito</a>
      </article>
    </main>
  </body>
</html>
```

## R03-N08 · Jefe: el Orco del Desborde

```meta
tipo: jefe
padre: R03-N07
precio: 10
criatura: dragon
insignia: Guardián del borde
insignia_descripcion: Venciste al Orco del Desborde: nada de tu página se sale de la pantalla.
usa: css.frameworks, css.responsive, css.flexbox, css.grid
```

### Crónica

El Orco del Desborde se cansó de mirar desde la puerta y entró al taller. Es tan ancho que no entra en ningún marco: agarró el **tablón de encargos** y lo estiró con sus manos enormes. En la ventanita de la cabaña, ahora todo se sale por el costado: la cabecera, la imagen, una dirección larguísima, las tarjetas, la tabla. Para leer hay que arrastrar la página de un lado al otro.

—Mirá la cabaña, no el castillo —dice {mentor}—. En la compu el orco no se nota. **En el celular, se ve todo.**

Cuando la última pieza entra en la cabaña, el orco se queda sin lugar adonde estirarse y sale por la puerta de costado. En el fondo del cofre, donde estaba sentado, queda una plantilla vieja que no es del Gremio: un vitral redondo, con la inscripción **«para quien llegue»**. Es la letra del Vidriero.

### Objetivos

- Encontrar qué elemento hace aparecer el scroll horizontal en el celular.
- Corregir anchos fijos, imágenes, textos sin cortes, filas que no bajan de línea y tablas anchas.
- Lograr que la página se vea bien en celular **y** en compu.

### Antes de empezar

- Todos los nodos de las Plantillas del Gremio, sobre todo «Flex y Grid con Tailwind» y «Responsive con Tailwind».

### Explicación

#### Cómo cazar al orco
1. Mirá la página en **Celular**: si aparece una barra de scroll horizontal abajo, hay orco.
2. En tu navegador, con el inspector en modo celular, buscá el elemento que se sale: suele ser el que tiene un **ancho fijo** (`w-[600px]`) o algo que **no se achica**.
3. Arreglá de a uno y volvé a mirar.

#### Los cinco escondites del orco
| Escondite | Arreglo |
|---|---|
| Un ancho fijo (`w-[600px]`) | `w-full max-w-[600px]`: como mucho 600, pero se achica |
| Una imagen con `max-w-none` | `w-full h-auto`: nunca más ancha que su contenedor |
| Un texto sin espacios (una dirección web) | `break-all`: se puede cortar en cualquier letra |
| Una fila de tarjetas con `shrink-0` | una grilla: una columna en el celular, varias desde `sm` |
| Una tabla ancha | un contenedor con `overflow-x-auto`: la tabla se desplaza sola, la página no |

### ¿Para qué sirve?

"En mi celular la página se mueve para el costado" es uno de los reclamos más comunes en cualquier sitio web. Arreglarlo rápido —encontrar el elemento culpable y saber cuál de los cinco arreglos usar— es una habilidad que se usa todas las semanas.

### Errores habituales

El orco se esconde en cinco lugares a la vez. Y hay que tener cuidado con la trampa más común: ponerle `overflow-x-hidden` al `body`. Eso **esconde** el desborde, pero no lo arregla: lo que se salía queda cortado y no se puede leer.

### Prueba del sello

#### ¿Por qué `overflow-x-hidden` en el `body` no es un buen arreglo?

Porque esconde el síntoma, no el problema: lo que se salía de la pantalla queda cortado y nadie lo puede ver ni leer. Hay que encontrar el elemento que desborda y arreglarlo.

#### ¿Qué diferencia hay entre `w-[600px]` y `w-full max-w-[600px]`?

`w-[600px]` mide siempre 600 px, aunque la pantalla tenga 390. `w-full max-w-[600px]` ocupa todo el ancho disponible, pero nunca más de 600: en la compu mide 600 y en el celular se achica.

### Micro-misión R03-N08-P1 · La imagen que estira la pared

```meta
lugar: El tablón de encargos
personajes: Iris, Tesela
criatura: orco
carta: Imágenes que entran | max-w-full h-auto · nunca más ancha que su caja
recompensa: xp 15, oro 15
```

#### Escena
El Orco del Desborde entró al taller y estiró el **tablón de encargos** con sus manos enormes. En la ventanita de la cabaña todo se sale por el costado.
—Mirá la cabaña, no el castillo —dice {mentor}—. **En el celular, se ve todo.**

#### Gheco sugiere
`max-w-full h-auto` hace que la imagen nunca sea más ancha que su caja.

#### Desafío
La imagen tiene un ancho fijo de 900px y en el celular se sale de la pantalla.

1. En el `class` de la imagen, cambiá `w-[900px]` por `max-w-full h-auto`.

Queda: `class="max-w-full h-auto"`. La imagen nunca va a ser más ancha que su caja, y no se deforma. Probalo en *Celular*.

**Se comprueba:** que el `class` de la imagen sea exactamente `max-w-full h-auto`.

#### Pasos
1. En el `class` de la imagen, cambiá `w-[900px]` por `max-w-full h-auto`.
2. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<img src="/img/cursos/html/heroe-896.webp" alt="El aprendiz con su buzo de circuitos" width="896" height="896" class="w-[900px]">
```

#### Inspector
```
img @class
```

#### Salida esperada
```
img @class: max-w-full h-auto
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<img src="/img/cursos/html/heroe-896.webp" alt="El aprendiz con su buzo de circuitos" width="896" height="896" class="max-w-full h-auto">
```

#### Al superarla
La imagen entra en la cabaña. El orco pierde un brazo de ancho.

#### Imagen
- Un tablón de encargos de madera que se encoge para entrar en una ventanita.
- el Orco del Desborde (un orco verde musgo tan ancho que no entra en el marco del vitral, con vidrios rotos clavados en la armadura, estirando los brazos)
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) con el espejito.

### Micro-misión R03-N08-P2 · La dirección larguísima

```meta
lugar: El tablón de encargos
personajes: Iris, Gheco
criatura: orco
carta: break-all | corta las palabras larguísimas (direcciones, códigos) donde haga falta
recompensa: xp 15, oro 15
```

#### Escena
La dirección para seguir el encargo es una sola palabra larguísima, y empuja la pared.

#### Gheco sugiere
`break-all` deja cortar una palabra larguísima en cualquier letra, para que entre.

#### Desafío
La dirección es una sola palabra larguísima y se sale de la pantalla del celular. Dejamos que se corte donde haga falta.

1. Agregale al párrafo el atributo: `<p class="break-all">`.

**Se comprueba:** que el `class` del párrafo sea `break-all`.

#### Pasos
1. Buscá `<p>`.
2. Cambialo por `<p class="break-all">`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<p>Seguí tu encargo en: https://talleres-de-los-vitrales.example/encargos/ventanal-del-gran-castillo-de-la-montana</p>
```

#### Inspector
```
p @class
```

#### Salida esperada
```
p @class: break-all
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<p class="break-all">Seguí tu encargo en: https://talleres-de-los-vitrales.example/encargos/ventanal-del-gran-castillo-de-la-montana</p>
```

#### Al superarla
La dirección se corta en dos renglones y entra. El orco pierde el otro brazo de ancho.

#### Imagen
- Un cartel con una dirección larguísima que se dobla en dos renglones.
- el Orco del Desborde (un orco verde musgo tan ancho que no entra en el marco del vitral, con vidrios rotos clavados en la armadura, estirando los brazos)
- Gheco (gecko de luz con antiparras) dobla el cartel.

### Micro-misión R03-N08-P3 · La tabla que no entra

```meta
lugar: El tablón de encargos
personajes: Iris, Nora
criatura: orco
carta: overflow-x-auto | un contenedor que se desliza de costado · la tabla entera, sin romper la página
recompensa: xp 15, oro 15
```

#### Escena
La tabla de encargos tiene seis columnas y en la cabaña no entra de ninguna forma.

#### Gheco sugiere
Envolvé la tabla en un `div` con `overflow-x-auto`: la **tabla** se desliza de costado, no la página entera.

#### Desafío
La tabla es más ancha que el celular y hace que se mueva **toda** la página. Queremos que se deslice solo la tabla.

1. Antes de `<table ...>`, escribí `<div class="overflow-x-auto">`.
2. Después de `</table>`, escribí `</div>`.

La tabla queda **adentro** del `div`, y la tabla no se toca.

**Se comprueba:** que la tabla esté directamente adentro de un `div` con la clase `overflow-x-auto`.

#### Pasos
1. Antes de `<table`, escribí `<div class="overflow-x-auto">`.
2. Después de `</table>`, escribí `</div>`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<table class="min-w-[40rem]">
  <tr><th>Encargo</th><th>Cliente</th><th>Vidrios</th><th>Plomo</th><th>Entrega</th><th>Estado</th></tr>
  <tr><td>Ventanal</td><td>Kaffa</td><td>12</td><td>8 kg</td><td>Lunes</td><td>En curso</td></tr>
</table>
```

#### Inspector
```
div.overflow-x-auto > table #
```

#### Salida esperada
```
div.overflow-x-auto > table #: 1
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<div class="overflow-x-auto">
  <table class="min-w-[40rem]">
    <tr><th>Encargo</th><th>Cliente</th><th>Vidrios</th><th>Plomo</th><th>Entrega</th><th>Estado</th></tr>
    <tr><td>Ventanal</td><td>Kaffa</td><td>12</td><td>8 kg</td><td>Lunes</td><td>En curso</td></tr>
  </table>
</div>
```

#### Al superarla
La tabla se desliza sola, sin mover la página. Nora la recorre de punta a punta sin perderse.

#### Imagen
- Una tabla de vidrio que se desliza de costado dentro de un marco, sin moverlo.
- el Orco del Desborde (un orco verde musgo tan ancho que no entra en el marco del vitral, con vidrios rotos clavados en la armadura, estirando los brazos) encogido.
- Nora (30, ciega, alta, piel oscura, trenzas finas con un broche de vidrio, túnica gris perla, guantes sin dedos, bastón de vidrio) recorre la tabla.

### Micro-misión R03-N08-P4 · El ancho fijo

```meta
lugar: El tablón de encargos
personajes: Iris, Tesela
criatura: orco
carta: Anchos que se adaptan | w-full max-w-xl · nunca un ancho fijo más grande que la cabaña
recompensa: xp 20, oro 25
item: Plantilla del Vidriero
```

#### Escena
Queda la última trampa del orco: la tarjeta del tablón tiene un ancho fijo de 600 píxeles.

#### Gheco sugiere
En vez de un ancho fijo, `w-full max-w-xl`: ocupa todo lo que hay, pero nunca más que `max-w-xl`.

#### Desafío
La tarjeta mide 600px fijos y en el celular no entra. Queremos que ocupe todo el ancho, pero sin pasar de un máximo.

1. En el `class` del `article`, cambiá `w-[600px]` por `w-full max-w-xl`.

Las otras clases quedan igual y en su lugar: `class="w-full max-w-xl rounded-xl bg-slate-800 p-4 text-slate-100"`.

**Se comprueba:** que el `class` sea exactamente `w-full max-w-xl rounded-xl bg-slate-800 p-4 text-slate-100`.

#### Pasos
1. En el `class` del `article`, cambiá `w-[600px]` por `w-full max-w-xl`.
2. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<article class="w-[600px] rounded-xl bg-slate-800 p-4 text-slate-100">Tablón de encargos</article>
```

#### Inspector
```
article @class
```

#### Salida esperada
```
article @class: w-full max-w-xl rounded-xl bg-slate-800 p-4 text-slate-100
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<article class="w-full max-w-xl rounded-xl bg-slate-800 p-4 text-slate-100">Tablón de encargos</article>
```

#### Al superarla
El orco se queda sin lugar adonde estirarse y sale por la puerta, de costado. En el fondo del cofre, donde estaba sentado, queda una plantilla vieja que no es del Gremio: un vitral redondo, con la inscripción **«para quien llegue»**. Es la letra del Vidriero: **la Plantilla del Vidriero**.

#### Imagen
- Un taller ordenado; un orco enorme sale por la puerta de costado.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) sostiene una plantilla vieja de un vitral redondo con una inscripción a mano.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) la mira, pálida.

### Misión R03-N08-M1 · El tablón estirado

```meta
entrega: codigo
entorno: navegador
monedas: 12
xp: 40
```

#### Consigna

El Orco estiró el tablón del taller. Arreglalo para que **en *Celular* no haya scroll horizontal** y en *Compu* se siga viendo bien:

1. La cabecera, como mucho de 600 px, y el menú que baje de línea si no entra.
2. La imagen, nunca más ancha que la pantalla.
3. La dirección larga, que se corte.
4. Las tres tarjetas: una abajo de la otra en el celular, en fila desde `sm`.
5. La tabla, con su propio scroll horizontal.

No vale `overflow-x-hidden` en el `body`. Mirá «Cómo debería verse».

#### Criterio de aprobación

- En *Celular* la página no tiene scroll horizontal y todo el texto se puede leer.
- No usa `overflow-hidden` en el `body` ni en `main` para esconder el desborde.
- La tabla tiene scroll propio dentro de un contenedor con `overflow-x-auto`.
- En *Compu* se ve como en «Cómo debería verse».

#### Cómo debe quedar

celular: capturas/R03-N08-M1-celular.webp
compu: capturas/R03-N08-M1-compu.webp

#### Código inicial

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>El tablón del taller</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body class="bg-slate-950 p-4 text-slate-200">
    <header class="flex w-[600px] items-center justify-between rounded-xl bg-slate-900 p-4">
      <h1 class="text-xl font-bold text-cyan-400">Tablón del taller</h1>
      <nav class="flex gap-6 text-sm">
        <a href="#">Inicio</a><a href="#">Encargos</a><a href="#">Galería</a><a href="#">Contacto</a>
      </nav>
    </header>
    <main class="mt-4 space-y-4">
      <img src="/img/cursos/html/heroe-896.webp" alt="Aprendiz del taller con un vitral en las manos" class="w-[896px] max-w-none rounded-xl">
      <p>Seguí tu encargo en: https://talleres-de-los-vitrales.example/encargos/ventanal-del-gran-castillo-de-la-montana</p>
      <div class="flex gap-4">
        <article class="w-64 shrink-0 rounded-xl bg-slate-900 p-4">Vitral del Valle</article>
        <article class="w-64 shrink-0 rounded-xl bg-slate-900 p-4">Ventanas de la Ciudadela</article>
        <article class="w-64 shrink-0 rounded-xl bg-slate-900 p-4">Escaparate del Puerto</article>
      </div>
      <table class="w-[640px] text-left text-sm">
        <caption class="text-left font-bold">Entregas de la semana</caption>
        <thead><tr><th scope="col">Encargo</th><th scope="col">Región</th><th scope="col">Vidrios</th><th scope="col">Plomo</th><th scope="col">Entrega</th></tr></thead>
        <tbody><tr><td>Ventanal</td><td>Valle de la Serpiente</td><td>48</td><td>12 kg</td><td>Lunes</td></tr><tr><td>Rosetón</td><td>Imperio de las Clases</td><td>96</td><td>20 kg</td><td>Jueves</td></tr></tbody>
      </table>
    </main>
  </body>
</html>
```

#### Solución de referencia

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>El tablón del taller</title>
    <style type="text/tailwindcss">
      @import "tailwindcss";
    </style>
  </head>
  <body class="bg-slate-950 p-4 text-slate-200">
    <!-- Como mucho 600 px, pero en el celular se achica; si no entra, el menú baja -->
    <header class="flex w-full max-w-[600px] flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-900 p-4">
      <h1 class="text-xl font-bold text-cyan-400">Tablón del taller</h1>
      <nav class="flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <a href="#">Inicio</a><a href="#">Encargos</a><a href="#">Galería</a><a href="#">Contacto</a>
      </nav>
    </header>
    <main class="mt-4 space-y-4">
      <!-- La imagen nunca más ancha que su contenedor -->
      <img src="/img/cursos/html/heroe-896.webp" alt="Aprendiz del taller con un vitral en las manos" class="h-auto w-full max-w-[896px] rounded-xl">
      <!-- Un texto sin espacios (una dirección) se puede cortar en cualquier letra -->
      <p class="break-all">Seguí tu encargo en: https://talleres-de-los-vitrales.example/encargos/ventanal-del-gran-castillo-de-la-montana</p>
      <!-- Una columna en el celular, tres desde sm -->
      <div class="grid gap-4 sm:grid-cols-3">
        <article class="rounded-xl bg-slate-900 p-4">Vitral del Valle</article>
        <article class="rounded-xl bg-slate-900 p-4">Ventanas de la Ciudadela</article>
        <article class="rounded-xl bg-slate-900 p-4">Escaparate del Puerto</article>
      </div>
      <!-- La tabla mantiene su ancho, pero con scroll propio: la página no se mueve -->
      <div class="overflow-x-auto">
        <table class="min-w-[640px] text-left text-sm">
          <caption class="text-left font-bold">Entregas de la semana</caption>
          <thead><tr><th scope="col">Encargo</th><th scope="col">Región</th><th scope="col">Vidrios</th><th scope="col">Plomo</th><th scope="col">Entrega</th></tr></thead>
          <tbody><tr><td>Ventanal</td><td>Valle de la Serpiente</td><td>48</td><td>12 kg</td><td>Lunes</td></tr><tr><td>Rosetón</td><td>Imperio de las Clases</td><td>96</td><td>20 kg</td><td>Jueves</td></tr></tbody>
        </table>
      </div>
    </main>
  </body>
</html>
```
