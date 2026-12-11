# RAMA R01 · El Plomo: la estructura (HTML)

```meta
tipo: tronco
posicion: 1
```

## R01-N01 · Texto, enlaces e imágenes

```meta
tipo: tema
padre: R00-N01
precio: 10
criatura: skeleton
temas: html.texto, html.listas-tablas
usa: html.estructura
```

### Crónica

—Llevá un diario del taller, Iris —le pide {mentor}, y le da un cuaderno en blanco—: lo que aprendés, los pasos de cada trabajo, un dibujo de la mascota y los caminos hacia otros talleres.

Iris tarda una hora en elegir la letra del título. Arranca tres veces la primera hoja. {mentor} junta las hojas arrancadas en un canasto y les escribe un número con tiza: «Boceto 1, 2, 3».

Nora, la vitralista más vieja del taller, pasa la mano por el diario. Nora no ve: lee los vitrales tocando el plomo. —¿Y qué hay en el dibujo de la mascota? —pregunta. El dibujo no dice nada. Para Nora, no existe.

{mentor} señala los ventanales del fondo: uno da al Valle de la Serpiente, otro al Puerto de los Mensajeros. —Un vitral también **conecta**. Cada ventana da a otra. —Entre los bocetos viejos del canasto, Iris encuentra uno que no es suyo: **un vitral redondo**, firmado por alguien que se hacía llamar el Vidriero.

### Objetivos

Usar listas (con y sin orden, de definiciones), enlaces (externos, relativos e internos), imágenes accesibles y algunas etiquetas de texto más.

### Antes de empezar

- Esqueleto de una página, títulos y párrafos («Clase 0 · Hola, HTML»).

### Explicación

#### Listas
| Etiqueta | Qué es |
|---|---|
| `<ul>` + `<li>` | lista sin orden (viñetas): ingredientes, características |
| `<ol>` + `<li>` | lista **ordenada** (números): pasos, rankings |
| `<dl>` + `<dt>` + `<dd>` | lista de definiciones: término y explicación |

Adentro de `ul`/`ol` solo van `li`. Un menú de navegación también es una lista (lo vamos a ver en 03).

#### Enlaces: `<a href="...">`
| `href` | Lleva a |
|---|---|
| `https://sitio.com` | otro sitio (**absoluto**) |
| `../01-Hola-HTML/index.html` | otro archivo del proyecto (**relativo**: `..` = carpeta de arriba) |
| `#glosario` | el elemento con `id="glosario"` de esta página |
| `mailto:...` / `tel:...` | abrir el correo / llamar (muy útil en el celular) |

`target="_blank"` abre otra pestaña: agregá `rel="noopener"` (seguridad) y **avisalo en el texto** del enlace. El texto del enlace tiene que decir adónde lleva: "Ver la documentación", nunca "clic acá" (los lectores de pantalla listan los enlaces por su texto).

#### Imágenes: `<img>`
```html
<img src="../img/gheco-logo.webp" alt="Gheco, el gecko mascota del taller…" width="96" height="96">
```
- `src`: la ruta. `alt`: **qué muestra**, para quien no la ve (y si no carga). Si la imagen es solo decorativa: `alt=""`.
- `width`/`height`: el navegador reserva el lugar antes de cargarla (la página no "salta").
- Formatos: `.jpg` (fotos e ilustraciones), `.png` (con transparencia), `.svg` (dibujos vectoriales: nítidos en cualquier tamaño), **`.webp`** (como jpg/png pero mucho más liviano: las imágenes del curso pesan 150–180 KB en jpg y 6–60 KB en webp).

#### Imágenes que se adaptan: `srcset`, `sizes`, `figure`
```html
<figure>
  <img src="../img/heroe-448.webp"
       srcset="../img/heroe-448.webp 448w, ../img/heroe-896.webp 896w"
       sizes="240px"
       alt="…" width="240" height="321" loading="lazy">
  <figcaption>Epígrafe</figcaption>
</figure>
```
- `srcset`: la lista de archivos con su ancho real (`448w`). `sizes`: qué ancho va a ocupar en pantalla (acá, 240 px). Con eso, **el navegador elige** el archivo: una pantalla común baja el chico; una de alta densidad (la mayoría de los celulares), el grande para que se vea nítido. Mobile first también es no hacer bajar de más.
- `width`/`height` también fijan el tamaño mientras no haya CSS: con `width="448"`, en un celular de 390 px la imagen **se sale de la pantalla** (en «Responsive: celular primero» aprendemos `max-width: 100%`).
- `loading="lazy"`: la imagen se descarga recién cuando se acerca a la vista.
- `figure` + `figcaption`: imagen con epígrafe.

#### Más texto
`<code>` (código), `<small>` (letra chica, notas), `<hr>` (separador temático), `<time datetime="2026-10-01">` (una fecha que las máquinas entienden), `<br>` (salto de línea dentro de un párrafo; no lo uses para separar bloques).

#### El ejemplo

Diario con imagen, listas, los tres tipos de enlace, glosario y pie.

#### Cómo se ve el ejemplo

El título, el logo de Gheco (el gecko celeste con anteojos), la ilustración del aprendiz con su epígrafe, una lista con viñetas, una numerada del 1 al 3, enlaces azules subrayados (morados si ya se visitaron), el glosario con las definiciones sangradas y una línea separadora. "Ir al glosario" baja hasta esa sección.

### Código de ejemplo

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Diario del Taller</title>
  </head>
  <body>
    <h1>Diario del Taller</h1>

    <!-- Imagen: src = ruta al archivo, alt = descripcion para quien no la ve -->
    <img src="/img/cursos/html/gheco-logo.webp" alt="Gheco, el gecko mascota del taller, con anteojos de realidad aumentada" width="96" height="96">

    <!-- figure + figcaption: una imagen con su epigrafe.
         srcset: el navegador elige el archivo segun el ancho de la pantalla -->
    <figure>
      <img src="/img/cursos/html/heroe-448.webp"
           srcset="/img/cursos/html/heroe-448.webp 448w, /img/cursos/html/heroe-896.webp 896w"
           sizes="240px"
           alt="Ilustración de un joven con buzo negro de circuitos neón, sobre una grilla futurista"
           width="240" height="321" loading="lazy">
      <figcaption>El aprendiz del taller, con el buzo de GhecoSoft.</figcaption>
    </figure>

    <h2>Lo que aprendí hoy</h2>
    <!-- Lista sin orden (vinetas) -->
    <ul>
      <li>Las etiquetas se abren y se cierran.</li>
      <li>El <code>head</code> no se ve.</li>
      <li>Un solo <code>h1</code> por página.</li>
    </ul>

    <h2>Pasos para templar el vidrio</h2>
    <!-- Lista ordenada (numeros) -->
    <ol>
      <li>Calentar el horno.</li>
      <li>Meter el vidrio.</li>
      <li>Esperar <strong>sin abrir</strong>.</li>
    </ol>

    <h2>Enlaces</h2>
    <p>
      <!-- Enlace a otro sitio: se abre en otra pestana y se avisa -->
      Documentación oficial en
      <a href="https://developer.mozilla.org/es/docs/Web/HTML" target="_blank" rel="noopener">MDN (se abre en otra pestaña)</a>.
    </p>
    <p>
      <!-- Enlace relativo: a otro archivo del proyecto -->
      Volver a la <a href="../01-Hola-HTML/index.html">práctica 01</a>.
    </p>
    <p>
      <!-- Enlace interno: a un id de esta misma pagina -->
      Ir al <a href="#glosario">glosario</a>.
    </p>

    <h2 id="glosario">Glosario</h2>
    <dl>
      <dt>Plomo</dt>
      <dd>La estructura del vitral (el HTML).</dd>
      <dt>Vidrio</dt>
      <dd>El color y la forma (el CSS).</dd>
    </dl>

    <hr>
    <p><small>Escrito por Iris · <time datetime="2026-10-01">1 de octubre de 2026</time></small></p>
  </body>
</html>
```

### Así se ve

celular: capturas/R01-N01-ejemplo-celular.webp
compu: capturas/R01-N01-ejemplo-compu.webp

### ¿Para qué sirve?

Los enlaces son la "web" de la web: lo que une una página con otra. Las listas están en todos lados (menús, ingredientes, pasos de un trámite) y las imágenes bien hechas cargan rápido en el celular y se pueden "leer" con un lector de pantalla. Un texto alternativo bien escrito también ayuda a que la página aparezca en los buscadores.

### Errores habituales

**Esqueleto: imagen que no aparece** (ruta mal escrita): se ve el texto del `alt` o un ícono roto. En DevTools → pestaña *Red* aparece en rojo con `404`. Las rutas distinguen mayúsculas: `Gheco-logo.webp` ≠ `gheco-logo.webp`.

**Slime: imagen sin `alt`**:
```
6:2  error  <img> is missing required "alt" attribute  wcag/h37
```
**Slime: algo que no es `li` dentro de una lista**:
```
11:6  error  <p> element is not permitted as content under <ul>  element-permitted-content
```
**Ogro: `id` repetido**: el enlace `#glosario` va al primero. El validador avisa `Duplicate ID`.

### Micro-misión R01-N01-P5 · La receta de la poción

```meta
lugar: El taller de Tesela
personajes: Iris, Gheco, Nora
recompensa: xp 15, monedas 6
antes: R01-N01-M1
```

#### Escena
Nora prepara pociones para los vitralistas que se cortan con el vidrio, pero se olvida siempre de los pasos.
—Escribime la receta —le pide a Iris—. Con la imagen de la poción, los ingredientes y los pasos en orden.

#### Gheco sugiere
`<ul>` es una lista sin orden (los ingredientes) y `<ol>`, una con orden (los pasos). Cada elemento va en un `<li>` adentro de su lista. La imagen lleva `alt` con lo que muestra.

En el código vas a ver dos cosas nuevas: `<meta name="viewport" content="width=device-width, initial-scale=1">` en el `<head>`, que hace que la página se vea bien en el celular (usa el ancho real de la pantalla), y `width` y `height` en la imagen, que le reservan el lugar antes de que cargue.

#### Desafío
Esta vez la página está vacía: escribís todo vos, **adentro del `<body>`** (entre `<body>` y `</body>`).

1. Un título `h1` con el nombre de la poción.
2. **Una** imagen: `<img src="/img/cursos/html/gheco-logo.webp" alt="...">`, con un `alt` que diga qué se ve (no lo dejes vacío).
3. Los ingredientes en **una** lista sin números: un `ul` con **tres** `li` adentro.
4. Los pasos en **una** lista numerada: un `ol` con **tres** `li` adentro.

Los textos los inventás vos. Podés poner un `h2` arriba de cada lista.

**Se comprueba:** una sola imagen y con `alt` escrito, un `ul` con tres `li` y un `ol` con tres `li`.

#### Pasos
1. Entre `<body>` y `</body>`, escribí `<h1>` con el nombre de la poción.
2. Debajo, la imagen: `<img src="/img/cursos/html/gheco-logo.webp" alt="...">`, con un `alt` que diga qué se ve.
3. Los ingredientes: `<ul>`, tres `<li>...</li>` y `</ul>`.
4. Los pasos: `<ol>`, tres `<li>...</li>` y `</ol>`.
5. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>La receta de la poción</title>
  </head>
  <body>

  </body>
</html>
```

#### Inspector
```
img #
img:not([alt]) #
img[alt=""] #
ul #
ul > li #
ol #
ol > li #
```

#### Salida esperada
```
img #: 1
img:not([alt]) #: 0
img[alt=""] #: 0
ul #: 1
ul > li #: 3
ol #: 1
ol > li #: 3
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Poción de vida</title>
  </head>
  <body>
    <h1>Poción de vida</h1>
    <img src="/img/cursos/html/gheco-logo.webp" alt="Gheco, el gecko que prepara la poción" width="64" height="64">
    <h2>Ingredientes</h2>
    <ul>
      <li>2 hojas de menta</li>
      <li>1 gota de rocío</li>
      <li>Agua del manantial</li>
    </ul>
    <h2>Preparación</h2>
    <ol>
      <li>Hervir el agua.</li>
      <li>Agregar la menta.</li>
      <li>Al final, la gota de rocío.</li>
    </ol>
  </body>
</html>
```

#### Al superarla
Nora pega la receta en la pared, al lado del caldero. Esa tarde no se olvida de ningún paso.

#### Imagen
- Un caldero de cobre humeante sobre un fueguito, en un rincón del taller de Tesela, con frascos de vidrio de colores.
- Nora revuelve el caldero; Iris lee una hoja lisa; Gheco olfatea el vapor.

### Micro-misión R01-N01-P6 · El índice con saltos

```meta
lugar: El taller de Tesela
personajes: Iris, Gheco, Tesela
recompensa: xp 15, monedas 6
antes: R01-N01-M2
```

#### Escena
El bestiario del taller es una sola página larguísima y nadie encuentra nada.
—Un índice arriba que salte a cada criatura —dice Tesela—. Y una forma de volver arriba, que la página es larga.

#### Gheco sugiere
Un enlace interno apunta a un `id`: `<a href="#slime">` salta al elemento con `id="slime"`. `href="#"` vuelve al principio de la página.

#### Desafío
Una página que salta a cada criatura. Escribí todo **adentro del `<body>`**.

1. Arriba, un `ul` con **dos** `li`, y en cada uno un enlace interno: `<a href="#slime">Slime</a>` y `<a href="#goblin">Goblin</a>`.
2. Más abajo, un `h2` para cada criatura con su `id`: `<h2 id="slime">Slime</h2>` y `<h2 id="goblin">Goblin</h2>`. Debajo de cada uno, un `p` con una frase.
3. Al final, **un** enlace para volver: `<a href="#">Volver arriba</a>`.

El `href` lleva `#` y el `id`, no: `href="#slime"` salta a `id="slime"`.

**Se comprueba:** dos enlaces internos en el `ul`, dos `h2` con `id` (`slime` y `goblin`) y un enlace con `href="#"`.

#### Pasos
1. Entre `<body>` y `</body>`, escribí un `<ul>` con dos `<li>`: `<li><a href="#slime">Slime</a></li>` y `<li><a href="#goblin">Goblin</a></li>`.
2. Debajo, `<h2 id="slime">Slime</h2>` y un `<p>` con una frase.
3. Después, `<h2 id="goblin">Goblin</h2>` y otro `<p>`.
4. Al final, `<p><a href="#">Volver arriba</a></p>`.
5. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>El índice con saltos</title>
  </head>
  <body>

  </body>
</html>
```

#### Inspector
```
ul a[href^="#"] #
h2[id] #
#slime #
#goblin #
a[href="#"] #
```

#### Salida esperada
```
ul a[href^="#"] #: 2
h2[id] #: 2
#slime #: 1
#goblin #: 1
a[href="#"] #: 1
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Índice con saltos</title>
  </head>
  <body>
    <h1>Bestiario</h1>
    <ul>
      <li><a href="#slime">Slime</a></li>
      <li><a href="#goblin">Goblin</a></li>
    </ul>
    <h2 id="slime">Slime</h2>
    <p>Nace de etiquetas mal cerradas.</p>
    <h2 id="goblin">Goblin</h2>
    <p>Nace de valores de CSS inválidos.</p>
    <p><a href="#">Volver arriba</a></p>
  </body>
</html>
```

#### Al superarla
Teo prueba el índice: salta al goblin, vuelve arriba, salta al slime. Lo hace veinte veces, hasta que Tesela le saca la página.

#### Imagen
- Un libro enorme del bestiario abierto sobre un atril, con dibujos de un slime verde y un goblin.
- Tesela pasa las páginas; Iris señala un dibujo; Gheco esquiva el dibujo del slime.

### Prueba del sello

#### ¿Qué diferencia hay entre una ruta absoluta y una relativa? ¿Qué significa `..`?

Una ruta **absoluta** es la dirección completa (`https://sitio.com/img/foto.webp`) y funciona desde cualquier lado. Una **relativa** se cuenta desde donde está la página: `img/foto.webp` busca la carpeta `img` al lado de la página. `..` significa "subí una carpeta": `../img/foto.webp` sale de la carpeta actual y entra a `img`.

#### ¿Qué tiene que decir el `alt`? ¿Cuándo va vacío?

Tiene que decir **lo que la imagen aporta**, como si se la contaras a alguien por teléfono: "Gheco señalando el mapa", no "imagen". Va vacío (`alt=""`) cuando la imagen es solo decorativa: así el lector de pantalla la saltea en lugar de leer el nombre del archivo.

#### ¿Por qué "clic acá" es un mal texto para un enlace?

Porque fuera de contexto no dice nada. Quien usa lector de pantalla suele pedir la lista de enlaces de la página, y diez "clic acá" son inútiles. El texto del enlace tiene que decir **adónde lleva**: "Ver el horario de las clases".

### Micro-misión R01-N01-P1 · Los pasos del trabajo

```meta
lugar: El taller de Tesela
personajes: Iris, Tesela
carta: Listas | <ul> con viñetas · <ol> numerada · cada elemento en un <li>
recompensa: xp 10, oro 10
```

#### Escena
—Llevá un diario del taller —le pide {mentor}, y le da un cuaderno en blanco—. Lo primero: los pasos de cada trabajo, en orden.

#### Gheco sugiere
Hay dos tipos de listas:

- `<ol>` es una lista **numerada** (*ordered list*), para cuando el orden importa, como los pasos;
- `<ul>` es una lista con viñetas (*unordered list*).

Cada elemento va en su propio `<li>` (*list item*), adentro de la lista:

```html
<ol>
  <li>Cortar el vidrio</li>
  <li>Emplomar</li>
</ol>
```

#### Desafío
Los tres pasos están en párrafos sueltos (`<p>`). Queremos que sean una **lista numerada**.

1. Abajo del `h2`, escribí `<ol>` y, al final de todo, `</ol>`: esa es la lista.
2. Cambiá cada `<p>` por `<li>` y cada `</p>` por `</li>`. Así queda el primero: `<li>Dibujar el boceto</li>`.
3. No cambies el texto de los pasos ni su orden.

**Se comprueba:** que haya una `ol` con tres `li` y que digan los tres pasos.

#### Pasos
1. Debajo del `<h2>`, escribí `<ol>`.
2. Cambiá cada `<p>` por `<li>` y cada `</p>` por `</li>`.
3. Al final de todo, escribí `</ol>`.
4. Tocá **Ver**: tiene que salir una lista numerada.

#### Código inicial
```html
<h2>Pasos de un vitral</h2>
<p>Dibujar el boceto</p>
<p>Soldar el plomo</p>
<p>Elegir los vidrios</p>
```

#### Inspector
```
ol li #
ol li
```

#### Salida esperada
```
ol li #: 3
ol li: Dibujar el boceto
ol li: Soldar el plomo
ol li: Elegir los vidrios
```

#### Solución
```html
<h2>Pasos de un vitral</h2>
<ol>
  <li>Dibujar el boceto</li>
  <li>Soldar el plomo</li>
  <li>Elegir los vidrios</li>
</ol>
```

#### Al superarla
{mentor} asiente. Iris arranca la hoja, la vuelve a escribir con mejor letra y tira la primera al canasto. {mentor} le escribe un número con tiza: «Boceto 1».

#### Imagen
- Una mesa de taller con un cuaderno abierto y una lista numerada de tres pasos.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) escribe.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) pone un papel en un canasto y le escribe un 1 con tiza.

### Micro-misión R01-N01-P2 · Una ventana a otro taller

```meta
lugar: El taller de Tesela
personajes: Iris, Tesela, Gheco
carta: Enlaces | <a href="destino">texto</a> · el texto dice adónde lleva (nunca «clic acá»)
recompensa: xp 10, oro 10
```

#### Escena
{mentor} señala los ventanales del fondo: uno da al Valle de la Serpiente, otro al Puerto de los Mensajeros. —Un vitral también **conecta**. Cada ventana da a otra.

#### Gheco sugiere
Un **enlace** lleva a otra página:

```html
<a href="https://ejemplo.com">Visitá el Puerto</a>
```

- `href` es un **atributo**: un dato extra que va adentro de la etiqueta que abre. Dice adónde va el enlace;
- el texto de adentro es lo que se ve y se toca. Tiene que decir qué hay ahí: «Clic acá» no le dice nada a nadie (y menos a quien usa un lector de pantalla).

#### Desafío
Queremos que el nombre *Valle de la Serpiente* sea un **enlace** que lleve a la página `valle.html`.

1. Justo antes de `Valle`, escribí `<a href="valle.html">`.
2. Justo después de `Serpiente` (antes del punto), escribí `</a>`.
3. El resto del párrafo queda igual.

Ojo: el texto que queda entre `<a ...>` y `</a>` tiene que ser exactamente **Valle de la Serpiente**.

**Se comprueba:** que el enlace diga *Valle de la Serpiente* y que su `href` sea `valle.html`.

#### Pasos
1. Justo antes de `Valle`, escribí `<a href="valle.html">`.
2. Justo después de `Serpiente` (antes del punto), escribí `</a>`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<h2>Caminos</h2>
<p>Desde el taller se ve el Valle de la Serpiente.</p>
```

#### Inspector
```
a
a @href
```

#### Salida esperada
```
a: Valle de la Serpiente
a @href: valle.html
```

#### Solución
```html
<h2>Caminos</h2>
<p>Desde el taller se ve el <a href="valle.html">Valle de la Serpiente</a>.</p>
```

#### Al superarla
El ventanal del Valle se ilumina de verde. Por un segundo, Iris escucha el río.

#### Imagen
- Un ventanal enorme de taller que da a un valle verde con un río, brillando.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) lo señala.
- Gheco (gecko de luz con antiparras) cuelga del marco.

### Micro-misión R01-N01-P3 · Lo que Nora no ve

```meta
lugar: El taller de Tesela
personajes: Iris, Nora
carta: Imágenes | <img src="ruta" alt="qué muestra"> · el alt es lo que lee quien no la ve · alt="" si es solo decoración
recompensa: xp 10, oro 10
```

#### Escena
Nora, la vitralista más vieja del taller, pasa la mano por el diario. Nora no ve: lee los vitrales tocando el plomo.
—¿Y qué hay en el dibujo de la mascota? —pregunta. El dibujo no dice nada. Para Nora, no existe.

#### Gheco sugiere
Una imagen se pone con `<img>`, que no tiene etiqueta de cierre:

```html
<img src="vitral.png" alt="Un vitral azul con una estrella">
```

- `src` dice dónde está la imagen;
- `alt` describe lo que muestra, para quien no la ve (por ejemplo, alguien ciego que usa un lector de pantalla) o por si no carga. Sin `alt`, el lector lee el nombre del archivo.

#### Desafío
La imagen no tiene descripción, y Nora no la puede «ver». Le agregamos un `alt`.

1. Adentro de la etiqueta `<img ...>`, después de `src="..."`, dejá un espacio y escribí `alt=""`.
2. Entre las comillas poné exactamente: **Gheco, el gecko celeste con anteojos** (con la coma y sin punto final).

Así empieza: `<img src="/img/personajes/gheco.webp" alt="Gheco, ...`

**Se comprueba:** que el `alt` de la imagen diga exactamente esa frase.

#### Pasos
1. Buscá `<img src="/img/personajes/gheco.webp"`.
2. Después de las comillas del `src`, dejá un espacio y escribí `alt="Gheco, el gecko celeste con anteojos"`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<h2>La mascota del taller</h2>
<img src="/img/personajes/gheco.webp" width="160" height="160">
```

#### Inspector
```
img @alt
```

#### Salida esperada
```
img @alt: Gheco, el gecko celeste con anteojos
```

#### Solución
```html
<h2>La mascota del taller</h2>
<img src="/img/personajes/gheco.webp" alt="Gheco, el gecko celeste con anteojos" width="160" height="160">
```

#### Al superarla
Nora pasa los dedos por el dibujo y sonríe. —Un gecko con anteojos. Ahora sí lo veo.

#### Imagen
- Un taller de vitrales con luz de tarde.
- Nora (30, ciega, alta, piel oscura, trenzas finas con un broche de vidrio, túnica gris perla, guantes sin dedos, bastón de vidrio) pasa los dedos por un cuaderno abierto con un dibujo de un gecko.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) la mira.

### Micro-misión R01-N01-P4 · El boceto del canasto

```meta
lugar: El taller de Tesela
personajes: Iris, Tesela
carta: figure y figcaption | <figure> agrupa una imagen con su epígrafe · <figcaption> es el epígrafe
recompensa: xp 10, oro 10
```

#### Escena
Entre los bocetos viejos del canasto, Iris encuentra uno que no es suyo: **un vitral redondo**, firmado por alguien que se hacía llamar *el Vidriero*. Quiere pegarlo en el diario con su epígrafe.

#### Gheco sugiere
`<figure>` agrupa una imagen con su epígrafe, y el epígrafe va en `<figcaption>`, adentro de la misma `figure`.

#### Desafío
La imagen y su epígrafe (el textito de abajo) están sueltos. Los agrupamos en una **figura**.

1. Antes de la `<img ...>`, escribí `<figure>`.
2. Cambiá el `<p>` del epígrafe por `<figcaption>` y su `</p>` por `</figcaption>`.
3. Después del epígrafe, cerrá con `</figure>`.

La imagen y el `figcaption` tienen que quedar los dos **adentro** de la misma `figure`. No cambies el `alt` ni el texto.

**Se comprueba:** que adentro de la `figure` estén la imagen (con su `alt`) y el `figcaption` con el epígrafe.

#### Pasos
1. Antes de la `<img ...>`, escribí `<figure>`.
2. Cambiá el `<p>` del epígrafe por `<figcaption>` y su `</p>` por `</figcaption>`.
3. Al final, escribí `</figure>`.
4. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<img src="/img/cursos/html/vitral.webp" alt="Boceto de un vitral redondo" width="240" height="240">
<p>Boceto firmado por el Vidriero</p>
```

#### Inspector
```
figure img @alt
figure figcaption
```

#### Salida esperada
```
figure img @alt: Boceto de un vitral redondo
figure figcaption: Boceto firmado por el Vidriero
```

#### Solución
```html
<figure>
  <img src="/img/cursos/html/vitral.webp" alt="Boceto de un vitral redondo" width="240" height="240">
  <figcaption>Boceto firmado por el Vidriero</figcaption>
</figure>
```

#### Al superarla
Iris le muestra el boceto a {mentor}. Ella lo mira un segundo de más, lo dobla y se lo guarda en el sobretodo. —Ese no es para el diario.

#### Imagen
- Un canasto lleno de papeles arrugados; arriba, un boceto viejo de un vitral redondo con una firma.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) lo sostiene.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) lo mira, seria.

### Encargo R01-N01-E1 · La página de contacto

```meta
obligatoria: no
entrega: codigo
entorno: navegador
monedas: 3
xp: 10
```

#### Consigna

Un comercio del barrio quiere su página de contacto: un teléfono que se pueda tocar para llamar (`tel:`), un correo que abra el programa de correo (`mailto:`) y un enlace al mapa que se abra en otra pestaña.

#### Criterio de aprobación

- El teléfono usa `href="tel:…"` y el correo `href="mailto:…"`.
- El enlace al mapa abre en otra pestaña (`target="_blank"` con `rel="noopener"`).
- Los textos de los enlaces dicen qué hacen.

#### Cómo debe quedar

celular: capturas/R01-N01-E1-celular.webp
compu: capturas/R01-N01-E1-compu.webp

#### Código inicial

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>La página de contacto</title>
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
    <title>Contacto del taller</title>
  </head>
  <body>
    <h1>Taller de Tesela</h1>
    <ul>
      <li>Teléfono: <a href="tel:+543804123456">380 412-3456</a></li>
      <li>Correo: <a href="mailto:taller@ejemplo.com">taller@ejemplo.com</a></li>
      <li>Mapa: <a href="https://www.openstreetmap.org" target="_blank" rel="noopener">ver en OpenStreetMap (otra pestaña)</a></li>
    </ul>
    <p><small>Abierto de lunes a viernes.</small></p>
  </body>
</html>
```

## R01-N02 · HTML semántico

```meta
tipo: tema
padre: R01-N01
precio: 10
criatura: skeleton
temas: html.semantica
usa: html.texto
```

### Crónica

El Gremio le encargó a {mentor} un ventanal enorme, y el boceto tiene zonas: la cornisa, el panel central, los paneles de los costados, el zócalo.

Iris ya eligió los colores de las cuatro. {mentor} le saca el lápiz de la mano. —Antes de pensar en colores, **nombrá cada zona**.

Nora recorre el boceto con los dedos, de arriba abajo. —No encuentro el menú —dice—. Ni el contenido. Para mí son cajas, todas iguales. —Iris escribe el nombre de cada zona sobre el plomo, y Nora las encuentra al instante, una por una, con una sonrisa. —Ahora sí. El que no ve el vitral se guía por esos nombres.

### Objetivos

Organizar una página con etiquetas **semánticas** (`header`, `nav`, `main`, `section`, `article`, `aside`, `footer`) y dejar armado el **esqueleto** de la plataforma que vamos a diseñar en todo el curso.

### Antes de empezar

- Títulos, listas, enlaces e imágenes (de «Clase 0 · Hola, HTML» a «Texto, enlaces e imágenes»).

### Explicación

#### ¿Por qué no todo con `<div>`?
`<div>` es una caja **sin significado**. Las etiquetas semánticas dicen **qué rol** cumple cada parte. Lo aprovechan:
- los **lectores de pantalla**: permiten saltar directo a "navegación" o "contenido principal" (se llaman *landmarks*, puntos de referencia);
- los **buscadores** (Google entiende mejor la página);
- **vos**: el código se lee solo.

| Etiqueta | Rol | En la plataforma |
|---|---|---|
| `<header>` | cabecera (del sitio o de una sección) | logo + menú |
| `<nav>` | navegación principal | Cursos, Top 10, Bóveda |
| `<main>` | contenido principal (**uno** por página) | todo lo del medio |
| `<section>` | parte temática **con título** | Hero, Rutas, Hall of Fame |
| `<article>` | algo que se entiende solo | cada tarjeta de curso |
| `<aside>` | contenido secundario o relacionado | la Bóveda de tokens |
| `<footer>` | pie | derechos, estado del sistema |

Regla práctica: si tiene un título y es una parte de la página → `section`; si lo podrías publicar suelto → `article`; si es solo para agrupar y dar estilo → `div`.

#### Nombres accesibles
- `aria-label="Principal"` le da nombre a un `nav` (útil si hay más de uno: el de arriba y el de abajo en el celular).
- `aria-labelledby="titulo-rutas"` dice "esta sección se llama como el título con ese `id`".
- **Enlace de salto**: `<a href="#contenido">Saltar al contenido</a>` al principio deja ir directo al `main` sin recorrer todo el menú (en 22 lo escondemos hasta que recibe el foco).

#### El ejemplo

El esqueleto de **GhecoSoft-Code**, esta misma plataforma, sin nada de diseño: cabecera, navegación, hero, rutas (dos tarjetas), Hall of Fame, bóveda y pie. Lo vamos a ir vistiendo hasta el nodo «Jefe final: el Dragón de los Talleres».

#### Cómo se ve el ejemplo

Todo en una columna, letra con serifa, enlaces azules: así se ve la estructura pura. Con DevTools → pestaña *Accesibilidad* (o una extensión de *landmarks*) se ven las zonas: banner, navigation, main, region, complementary, contentinfo.

### Código de ejemplo

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>GhecoSoft-Code · Esqueleto</title>
  </head>
  <body>
    <!-- Enlace para saltear el menu con el teclado o un lector de pantalla -->
    <a href="#contenido">Saltar al contenido</a>

    <!-- header: la cabecera del sitio (logo + navegacion) -->
    <header>
      <a href="#">
        <img src="/img/cursos/html/gheco-logo.webp" alt="" width="40" height="40">
        GhecoSoft-Code
      </a>
      <!-- nav: el bloque de navegacion principal. aria-label lo nombra -->
      <nav aria-label="Principal">
        <ul>
          <li><a href="#rutas">Cursos</a></li>
          <li><a href="#fama">Top 10</a></li>
          <li><a href="#tokens">Bóveda de tokens</a></li>
        </ul>
      </nav>
    </header>

    <!-- main: el contenido principal, UNO por pagina -->
    <main id="contenido">
      <!-- section: una parte tematica, con su titulo -->
      <section aria-labelledby="titulo-hero">
        <p>Plataforma de cursos · Temporada 04</p>
        <h1 id="titulo-hero">Aprendé a programar avanzando por tu árbol de habilidades.</h1>
        <p>Compilá algoritmos reales, desbloqueá nodos tecnológicos y competí por el rango Supremo.</p>
        <a href="#rutas">Explorar cursos</a>
      </section>

      <section id="rutas" aria-labelledby="titulo-rutas">
        <h2 id="titulo-rutas">Rutas de entrenamiento</h2>
        <!-- article: algo que tiene sentido por si solo (una tarjeta, una noticia) -->
        <article>
          <h3>C++ Moderno y Videojuegos</h3>
          <p>Gestión de memoria, RAII y punteros inteligentes.</p>
          <p>Progreso: 18 de 24 nodos</p>
        </article>
        <article>
          <h3>Motores gráficos con SDL3</h3>
          <p>Ventanas, eventos y game loops.</p>
          <p>Progreso: 10 de 22 nodos</p>
        </article>
      </section>

      <section id="fama" aria-labelledby="titulo-fama">
        <h2 id="titulo-fama">Hall of Fame</h2>
        <ol>
          <li>@NeoCoder_X — 14.850 XP</li>
          <li>@DevValkyrie — 13.200 XP</li>
          <li>@GlitchHunter — 12.450 XP</li>
        </ol>
      </section>

      <!-- aside: contenido relacionado pero secundario -->
      <aside id="tokens" aria-labelledby="titulo-tokens">
        <h2 id="titulo-tokens">Bóveda de tokens</h2>
        <p>Cada módulo completado acuña una moneda en tu inventario.</p>
      </aside>
    </main>

    <!-- footer: el pie del sitio -->
    <footer>
      <p>© 2026 GhecoSoft-Code. Formación en bajo nivel, motores de videojuegos y compilación real.</p>
    </footer>
  </body>
</html>
```

### Así se ve

celular: capturas/R01-N02-ejemplo-celular.webp
compu: capturas/R01-N02-ejemplo-compu.webp

### ¿Para qué sirve?

Los lectores de pantalla, que usan las personas ciegas, saltan de zona en zona usando estas etiquetas: "ir al menú", "ir al contenido". Los buscadores también las leen para entender qué es lo importante de tu página. Y en un equipo, el que abre tu archivo entiende enseguida dónde está cada cosa.

### Errores habituales

**Ogro: "divitis"**: todo está hecho con `div`. Funciona, pero el lector de pantalla no encuentra nada.

**Ogro: dos `main`**: solo puede haber uno visible.

**Ogro: `section` sin título**: si no tiene título, probablemente es un `div`.

**Esqueleto: `aria-labelledby` que apunta a un `id` que no existe**: el validador avisa y la sección queda sin nombre.

### Micro-misión R01-N02-P5 · El blog del taller

```meta
lugar: Los ríos de plomo
personajes: Iris, Gheco, Nora, Tesela
recompensa: xp 15, monedas 6
antes: R01-N02-M1
```

#### Escena
Tesela tiene un blog donde cuenta los trabajos del taller, pero está hecho todo con cajas iguales y nadie sabe dónde empieza cada cosa.
—Cada parte con su nombre —dice—. La cabecera, el menú, las entradas, el costado y el pie.

#### Gheco sugiere
Las etiquetas semánticas dicen qué es cada parte: `header`, `nav`, `main`, `article`, `aside` y `footer`. La fecha va en `<time datetime="2026-09-30">`.

`aria-labelledby="id"` en una sección le dice a los lectores de pantalla qué título la nombra: el elemento con ese `id`.

#### Desafío
Un blog con cada parte en su etiqueta. Escribí todo **adentro del `<body>`**, sin usar ningún `div`.

1. Un `header` con el nombre del blog y, adentro del mismo `header`, un `nav` con **dos** enlaces (`<a href="#">Inicio</a>` y otro).
2. Un `main` con **dos** `article`. Cada `article` lleva su `h2` y su fecha así: `<time datetime="2026-09-30">30 de septiembre</time>`.
3. Después del `main`, un `aside` con un `h2` que diga «Sobre la autora».
4. Al final, un `footer`.

**Se comprueba:** un `header` con un `nav` adentro y dos enlaces, un `main` con dos `article`, cada uno con su `h2` y su `time` con `datetime`, un `aside` con su `h2`, un `footer` y ningún `div`.

#### Pasos
1. Entre `<body>` y `</body>`, escribí `<header>`, el nombre del blog en un `<p>`, y adentro un `<nav>` con dos enlaces. Cerrá `</nav>` y `</header>`.
2. Debajo, `<main>` con dos `<article>`. Cada uno: `<h2>...</h2>` y `<p><time datetime="2026-09-30">30 de septiembre</time></p>`.
3. Cerrá `</main>`. Debajo, `<aside>` con `<h2>Sobre la autora</h2>` y `</aside>`.
4. Al final, `<footer>...</footer>`. No uses ningún `<div>`.
5. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>El blog del taller</title>
  </head>
  <body>

  </body>
</html>
```

#### Inspector
```
header #
header nav #
nav a #
main #
main article #
article h2 #
article time[datetime] #
aside #
aside h2 #
footer #
div #
```

#### Salida esperada
```
header #: 1
header nav #: 1
nav a #: 2
main #: 1
main article #: 2
article h2 #: 2
article time[datetime] #: 2
aside #: 1
aside h2 #: 1
footer #: 1
div #: 0
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Blog del Taller</title>
  </head>
  <body>
    <header>
      <p>Blog del Taller</p>
      <nav aria-label="Principal">
        <ul>
          <li><a href="#">Inicio</a></li>
          <li><a href="#">Archivo</a></li>
        </ul>
      </nav>
    </header>
    <main>
      <h1>Últimas entradas</h1>
      <article>
        <h2>Cómo cortar vidrio sin romperlo</h2>
        <p><time datetime="2026-09-30">30 de septiembre</time></p>
        <p>Primero se marca, después se golpea suave.</p>
      </article>
      <article>
        <h2>El plomo perfecto</h2>
        <p><time datetime="2026-09-28">28 de septiembre</time></p>
        <p>Ni muy grueso ni muy fino.</p>
      </article>
    </main>
    <aside aria-labelledby="titulo-autora">
      <h2 id="titulo-autora">Sobre la autora</h2>
      <p>Tesela, vitralista desde hace 300 años.</p>
    </aside>
    <footer>
      <p>© 2026 Blog del Taller</p>
    </footer>
  </body>
</html>
```

#### Al superarla
El blog queda con cada parte en su lugar. Nora lo lee de punta a punta y descubre que Tesela cumple trescientos años de vitralista.

#### Imagen
- Un río de plomo derretido que corre brillante por un canal de piedra, con vitrales en las paredes.
- Tesela escribe en un cuaderno grande; Nora lee por encima de su hombro; Iris y Gheco miran el río.

### Micro-misión R01-N02-P6 · El perfil del jugador

```meta
lugar: Los ríos de plomo
personajes: Iris, Gheco, Nora
recompensa: xp 15, monedas 6
antes: R01-N02-M2
```

#### Escena
Nora quiere su ficha de jugadora de los Talleres, como la que tienen los aprendices viejos.
—Que sea una ficha de verdad, que se entienda sola —dice—. Con mi cara, mis logros y desde cuándo estoy.

#### Gheco sugiere
Un `article` es algo que se entiende solo. Puede tener su propio `header` y su propio `footer`, y una `section` con su título adentro.

#### Desafío
El perfil de una jugadora es **un** `article` con partes adentro. Escribí todo **adentro del `<body>`**.

1. Abrí un `<article>`; todo lo que sigue va adentro, y al final lo cerrás.
2. Primero, el `header` del perfil: **una** imagen del avatar con `alt` (por ejemplo `<img src="/img/cursos/html/heroe-avatar.webp" alt="Avatar de Iris">`), el nombre y el nivel.
3. Después, **una** `section` de logros: su `h2` y una lista con **dos** `li`.
4. Al final, el `footer` del perfil con la fecha en que se unió.

El `header`, la `section` y el `footer` van directamente adentro del `article`.

**Se comprueba:** un `article` con su `header`, una imagen con `alt`, una `section` con `h2` y dos `li`, y su `footer`.

#### Pasos
1. Entre `<body>` y `</body>`, abrí `<article>`.
2. Adentro, `<header>` con `<img src="/img/cursos/html/heroe-avatar.webp" alt="Avatar de Iris">`, el nombre en un `<h1>` y el nivel en un `<p>`. Cerrá `</header>`.
3. Después, `<section>` con `<h2>Logros</h2>`, un `<ul>` con dos `<li>` y `</section>`.
4. Después, `<footer>` con la fecha en un `<p>` y `</footer>`.
5. Cerrá `</article>`. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>El perfil del jugador</title>
  </head>
  <body>

  </body>
</html>
```

#### Inspector
```
article #
article > header #
article img #
article img:not([alt]) #
article > section #
section h2 #
section li #
article > footer #
```

#### Salida esperada
```
article #: 1
article > header #: 1
article img #: 1
article img:not([alt]) #: 0
article > section #: 1
section h2 #: 1
section li #: 2
article > footer #: 1
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Perfil de jugador</title>
  </head>
  <body>
    <main>
      <article aria-labelledby="nombre">
        <header>
          <img src="/img/cursos/html/heroe-avatar.webp" alt="Avatar de Iris" width="96" height="96">
          <h1 id="nombre">@Iris</h1>
          <p>Nivel 14 · Espadachina</p>
        </header>
        <section aria-labelledby="titulo-logros">
          <h2 id="titulo-logros">Logros</h2>
          <ul>
            <li>Rey Slime vencido</li>
            <li>10 gemas en una partida</li>
          </ul>
        </section>
        <footer>
          <p>Miembro desde 2026</p>
        </footer>
      </article>
    </main>
  </body>
</html>
```

#### Al superarla
Nora imprime su ficha y la lleva en el bolsillo. Se la muestra a todos los que pasan.

#### Imagen
- Una ficha de jugadora de cartón con un retrato redondo y dos estrellitas, sobre una mesa junto al río de plomo.
- Nora muestra la ficha orgullosa; Iris aplaude; Gheco se sienta en la mesa.

### Prueba del sello

#### ¿Qué gana una persona ciega con `nav` y `main` en lugar de `div`?

Puede **saltar directo** al menú o al contenido principal con un atajo, en lugar de escuchar la página entera desde el principio. Para su lector de pantalla un `div` no dice nada; un `nav` dice "esto es navegación".

#### ¿Cuándo `section`, cuándo `article` y cuándo `div`?

`article` es algo que tiene sentido **solo**, aunque lo saques de la página (una entrada de blog, una tarjeta de producto). `section` es una **parte temática** de la página, con su título. `div` es una caja **sin significado**, solo para agrupar y darle estilo.

#### ¿Para qué sirve el enlace "Saltar al contenido"?

Para que quien navega con el teclado o con un lector de pantalla no tenga que recorrer todo el menú en cada página: con un solo `Tab` + `Enter` llega directo al `main`.

### Micro-misión R01-N02-P1 · El menú que Nora no encuentra

```meta
lugar: Los ríos de plomo
personajes: Iris, Nora, Tesela
carta: nav | <nav> agrupa los enlaces principales · el lector de pantalla lo anuncia como «navegación»
recompensa: xp 10, oro 10
```

#### Escena
Nora recorre el boceto del ventanal con los dedos, de arriba abajo. —No encuentro el menú —dice—. Para mí son cajas, todas iguales.

#### Gheco sugiere
`<div>` es una caja que no dice nada de lo que tiene adentro. Las etiquetas **semánticas** dicen qué es cada parte: `<nav>` quiere decir «acá está el menú de navegación».

Se ven igual, pero el lector de pantalla anuncia el `<nav>` y deja saltar directo a él.

#### Desafío
El menú está en un `div`, que no dice qué es. Lo cambiamos por `nav`, que significa «navegación».

1. Cambiá `<div>` (arriba) por `<nav>`.
2. Cambiá `</div>` (abajo) por `</nav>`.
3. Los tres enlaces quedan iguales, adentro.

**Se comprueba:** que los tres enlaces estén adentro de un `nav` y que no quede ningún `div`.

#### Pasos
1. Cambiá `<div>` por `<nav>`.
2. Cambiá `</div>` por `</nav>`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<div>
  <a href="#taller">Taller</a>
  <a href="#encargos">Encargos</a>
  <a href="#contacto">Contacto</a>
</div>
```

#### Inspector
```
nav a #
div #
```

#### Salida esperada
```
nav a #: 3
div #: 0
```

#### Solución
```html
<nav>
  <a href="#taller">Taller</a>
  <a href="#encargos">Encargos</a>
  <a href="#contacto">Contacto</a>
</nav>
```

#### Al superarla
Nora encuentra el menú al instante. —Ahí está. Navegación, tres enlaces.

#### Imagen
- Un boceto de ventanal sobre una mesa, dividido en zonas.
- Nora (30, ciega, alta, piel oscura, trenzas finas con un broche de vidrio, túnica gris perla, guantes sin dedos, bastón de vidrio) recorre el plomo con los dedos.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) escribe una palabra sobre una zona.

### Micro-misión R01-N02-P2 · Las zonas del ventanal

```meta
lugar: Los ríos de plomo
personajes: Iris, Tesela
carta: Zonas de la página | <header> cornisa · <main> el contenido (uno solo) · <footer> zócalo
recompensa: xp 10, oro 10
```

#### Escena
El ventanal del Gremio tiene zonas: la cornisa, el panel central y el zócalo. Iris ya eligió los colores de las tres. {mentor} le saca el lápiz de la mano. —Antes de los colores, **nombrá cada zona**.

#### Gheco sugiere
`<header>` es la cabecera, `<main>` el contenido principal (uno por página) y `<footer>` el pie.

#### Desafío
Las tres zonas de la página están en `div` iguales. Cada una pasa a tener su nombre.

1. El **primer** `div` (el del título) pasa a ser `header`: `<header>...</header>`.
2. El **segundo** (la descripción) pasa a ser `main`.
3. El **tercero** (el de abajo) pasa a ser `footer`.

Cambiá la etiqueta de apertura **y** la de cierre de cada uno. Lo de adentro no se toca.

**Se comprueba:** el `h1` adentro del `header`, el primer párrafo adentro del `main` y el último adentro del `footer`.

#### Pasos
1. Primer renglón: cambiá `<div>` y `</div>` por `<header>` y `</header>`.
2. Segundo renglón: por `<main>` y `</main>`.
3. Tercer renglón: por `<footer>` y `</footer>`.
4. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<div><h1>Los Talleres de los Vitrales</h1></div>
<div><p>Encargos de vitrales para todo el mundo.</p></div>
<div><p>Hecho con plomo de las Forjas.</p></div>
```

#### Inspector
```
header h1
main p
footer p
```

#### Salida esperada
```
header h1: Los Talleres de los Vitrales
main p: Encargos de vitrales para todo el mundo.
footer p: Hecho con plomo de las Forjas.
```

#### Solución
```html
<header><h1>Los Talleres de los Vitrales</h1></header>
<main><p>Encargos de vitrales para todo el mundo.</p></main>
<footer><p>Hecho con plomo de las Forjas.</p></footer>
```

#### Al superarla
{mentor} le devuelve el lápiz. —Ahora sí, el color. —Iris ya no se acuerda de qué colores había elegido.

#### Imagen
- Un ventanal gótico dividido en tres franjas de plomo: arriba, centro y abajo, con etiquetas escritas a mano.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) escribe los nombres.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) sostiene el lápiz.

### Micro-misión R01-N02-P3 · Una sección con nombre

```meta
lugar: Los ríos de plomo
personajes: Iris, Nora
carta: section y article | <section> una parte con título propio · <article> algo que se entiende solo (una entrada, una tarjeta)
recompensa: xp 10, oro 10
```

#### Escena
En el panel central van los encargos de la semana. Nora toca uno y pregunta: —¿Esto es una parte del ventanal, o se puede leer suelto?

#### Gheco sugiere
`<article>` es algo que se entiende solo, aunque lo saques de la página (un encargo, una noticia). Lleva su propio título.

#### Desafío
Hay dos encargos, cada uno con su título (`h3`) y su párrafo (`p`). Cada encargo va en su propio `article`.

1. Antes del primer `h3`, escribí `<article>`; después de su `p`, escribí `</article>`.
2. Hacé lo mismo con el segundo encargo.

Así queda el primero:

```html
<article>
  <h3>Ventanal de Kaffa</h3>
  <p>Doce vitrales iguales para la catedral.</p>
</article>
```

El `h2` de la sección queda afuera de los `article`.

**Se comprueba:** dos `article` adentro de la `section`, cada uno con su `h3`.

#### Pasos
1. Antes del primer `<h3>`, escribí `<article>`. Después de su `</p>`, escribí `</article>`.
2. Lo mismo con el segundo `<h3>` y su párrafo.
3. El `<h2>` queda afuera.
4. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<section>
  <h2>Encargos de la semana</h2>
  <h3>Ventanal de Kaffa</h3>
  <p>Doce vitrales iguales para la catedral.</p>
  <h3>Ventana de Ofidia</h3>
  <p>Una ventana para los pergaminos del Valle.</p>
</section>
```

#### Inspector
```
section article #
article h3
```

#### Salida esperada
```
section article #: 2
article h3: Ventanal de Kaffa
article h3: Ventana de Ofidia
```

#### Solución
```html
<section>
  <h2>Encargos de la semana</h2>
  <article>
    <h3>Ventanal de Kaffa</h3>
    <p>Doce vitrales iguales para la catedral.</p>
  </article>
  <article>
    <h3>Ventana de Ofidia</h3>
    <p>Una ventana para los pergaminos del Valle.</p>
  </article>
</section>
```

#### Al superarla
Nora pasa de un encargo al otro sin perderse. —Dos encargos. Ahora sé dónde empieza y dónde termina cada uno.

#### Imagen
- Un panel de vitral con dos cuadros separados por plomo grueso, cada uno con su título.
- Nora (30, ciega, alta, piel oscura, trenzas finas con un broche de vidrio, túnica gris perla, guantes sin dedos, bastón de vidrio) toca uno de los cuadros.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) sonríe.

### Micro-misión R01-N02-P4 · Saltar al contenido

```meta
lugar: Los ríos de plomo
personajes: Iris, Nora, Gheco
carta: Enlace de salto | <a href="#contenido"> al principio · <main id="contenido"> · el que usa teclado no recorre todo el menú
recompensa: xp 10, oro 10
```

#### Escena
Nora usa el teclado para recorrer las páginas: cada vez tiene que pasar por todos los enlaces del menú antes de llegar a lo importante. —Veinte enlaces —suspira—. Todos los días.

#### Gheco sugiere
Un `id` le pone nombre a un elemento, y `href="#ese-id"` salta hasta él. Un enlace **«Saltar al contenido»** al principio le ahorra el menú a quien usa teclado.

#### Desafío
Arriba hay un enlace «Saltar al contenido» que apunta a `#contenido`, pero ningún elemento se llama así todavía.

1. Buscá la etiqueta `<main>`.
2. Agregale el atributo `id="contenido"`, así: `<main id="contenido">`.

No se escribe el `#` en el `id`: el `#` va solo en el `href` del enlace.

**Se comprueba:** que el enlace siga igual y que el `main` tenga `id="contenido"`.

#### Pasos
1. Buscá `<main>`.
2. Cambialo por `<main id="contenido">` (sin `#`).
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<a href="#contenido">Saltar al contenido</a>
<nav>
  <a href="#taller">Taller</a>
  <a href="#encargos">Encargos</a>
</nav>
<main>
  <h1>Los Talleres de los Vitrales</h1>
</main>
```

#### Inspector
```
a[href="#contenido"]
main @id
```

#### Salida esperada
```
a[href="#contenido"]: Saltar al contenido
main @id: contenido
```

#### Solución
```html
<a href="#contenido">Saltar al contenido</a>
<nav>
  <a href="#taller">Taller</a>
  <a href="#encargos">Encargos</a>
</nav>
<main id="contenido">
  <h1>Los Talleres de los Vitrales</h1>
</main>
```

#### Al superarla
Nora aprieta una tecla y llega directo al título. Se ríe. —Me devolviste diez minutos por día.

#### Imagen
- Un pasillo de taller con muchas puertas y un cartel de atajo brillante que salta directo a la última.
- Nora (30, ciega, alta, piel oscura, trenzas finas con un broche de vidrio, túnica gris perla, guantes sin dedos, bastón de vidrio) camina con su bastón de vidrio.
- Gheco (gecko de luz con antiparras) señala el atajo.

### Encargo R01-N02-E1 · La página del restaurante

```meta
obligatoria: no
entrega: codigo
entorno: navegador
monedas: 3
xp: 10
```

#### Consigna

Un restaurante quiere su página: un enlace "Saltar al contenido" al principio, un menú de navegación, las secciones "Menú" y "Reservas" y un pie con la dirección.

#### Criterio de aprobación

- El primer enlace de la página salta al `main` (`href="#contenido"` con su `id`).
- Hay `nav`, `main` con dos `section` con título, y `footer` con la dirección (idealmente en un `address`).

#### Cómo debe quedar

celular: capturas/R01-N02-E1-celular.webp
compu: capturas/R01-N02-E1-compu.webp

#### Código inicial

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>La página del restaurante</title>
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
    <title>Restaurante El Puerto</title>
  </head>
  <body>
    <a href="#contenido">Saltar al contenido</a>
    <header>
      <p>Restaurante El Puerto</p>
      <nav aria-label="Principal">
        <ul>
          <li><a href="#menu">Menú</a></li>
          <li><a href="#reservas">Reservas</a></li>
        </ul>
      </nav>
    </header>
    <main id="contenido">
      <h1>Cocina de mar desde 1990</h1>
      <section id="menu" aria-labelledby="titulo-menu">
        <h2 id="titulo-menu">Menú</h2>
        <ul>
          <li>Rabas — $9000</li>
          <li>Merluza a la romana — $12000</li>
        </ul>
      </section>
      <section id="reservas" aria-labelledby="titulo-reservas">
        <h2 id="titulo-reservas">Reservas</h2>
        <p>Llamá al <a href="tel:+543804000000">380 400-0000</a>.</p>
      </section>
    </main>
    <footer>
      <p>Av. Costanera 123</p>
    </footer>
  </body>
</html>
```

## R01-N03 · Formularios

```meta
tipo: tema
padre: R01-N02
precio: 10
criatura: goblin
temas: html.formularios
usa: html.semantica
```

### Crónica

A la entrada del portal hay una terminal que pide nombre y contraseña. Teo la deja vacía y aprieta «Entrar», tres veces, cada vez más fuerte. La terminal le contesta sola que falta completar un campo.

—¡Está rota! —No está rota —se ríe {mentor}—. El navegador ya sabe validar. Solo hay que pedírselo bien.

Y cuando el formulario está completo, le explica a Iris, el mensaje viaja al Puerto de los Mensajeros: ahí Elefa lo recibe y lo contesta. —Nosotros armamos la ventanilla; ellos, la respuesta.

### Objetivos

Armar formularios accesibles (cada campo con su `label`), elegir el tipo de campo correcto y usar la validación que trae el navegador.

### Antes de empezar

- Estructura semántica («HTML semántico»).

### Explicación

#### La estructura
```html
<form action="/login" method="post">
  <label for="usuario">Usuario</label>
  <input id="usuario" name="usuario" type="text" required>
  <button type="submit">Entrar</button>
</form>
```
- `action`: adónde se envían los datos (un servidor: PHP/Laravel, Spring…). Acá `#` porque todavía no hay servidor.
- `method`: `get` (los datos van en la URL: búsquedas) o `post` (van ocultos: login, registro).
- `name`: el nombre con el que llega cada dato al servidor. Sin `name`, el campo **no se envía**.
- **`label` siempre.** `for` = el `id` del campo. Tocar el texto enfoca el campo (zona táctil más grande en el celular) y el lector de pantalla dice qué hay que escribir. El `placeholder` es solo un ejemplo: **no reemplaza** al label (desaparece al escribir).

#### Tipos de campo
| `type` | Para | En el celular |
|---|---|---|
| `text`, `password` | texto, contraseña oculta | teclado común |
| `email` | correo (valida el formato) | teclado con `@` |
| `number` (+ `min`/`max`) | números | teclado numérico |
| `tel` | teléfono | teclado de teléfono |
| `search` | búsqueda | botón "buscar" |
| `date`, `time` | fecha, hora | selector nativo |
| `checkbox` | sí/no, varias opciones | |
| `radio` (mismo `name`) | **una** opción entre varias | |

Más: `<select>` + `<option>` (lista desplegable), `<textarea>` (texto largo), `<fieldset>` + `<legend>` (agrupar campos con un título; obligatorio para grupos de `radio`).

#### Validación del navegador
`required`, `minlength`/`maxlength`, `min`/`max`, `pattern="[A-Za-z0-9_]+"` (un patrón de caracteres permitidos). Si algo no cumple, el navegador **no envía** el formulario y muestra un mensaje en el campo. Es una ayuda: el servidor **siempre** tiene que volver a validar.

`autocomplete="username"`, `"current-password"`, `"email"`, `"tel"` permiten que el celular complete los datos guardados.

#### Botones
`<button type="submit">` envía, `type="reset"` borra, `type="button"` no hace nada (se usa con JavaScript). Poné siempre el `type`.

#### El ejemplo

El login de la plataforma (como en esta plataforma) y un formulario de registro con casi todos los tipos de campo.

#### Cómo se ve el ejemplo

Campos con su texto arriba, casillas y botones del sistema (sin diseño todavía). Tocar "Entrar a la terminal" vacío muestra un globo del navegador sobre el usuario pidiendo completarlo (el texto exacto depende del idioma del navegador, por ejemplo "Completa este campo"). Un alias con espacios avisa que no coincide con el formato.

### Código de ejemplo

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Formularios del portal</title>
  </head>
  <body>
    <main>
      <h1>Portal del desarrollador</h1>

      <!-- 1) Login: action = adonde se envia, method = como -->
      <section aria-labelledby="titulo-login">
        <h2 id="titulo-login">Entrá a tu cuenta</h2>
        <form action="#" method="post">
          <!-- label + for = id: tocar el texto enfoca el campo, y el lector lo anuncia -->
          <p>
            <label for="usuario">Usuario o email</label><br>
            <input id="usuario" name="usuario" type="text" autocomplete="username" required>
          </p>
          <p>
            <label for="clave">Contraseña</label><br>
            <input id="clave" name="clave" type="password" autocomplete="current-password" required minlength="8">
          </p>
          <p>
            <!-- checkbox: label que ENVUELVE al input (otra forma valida) -->
            <label><input type="checkbox" name="recordarme" checked> Recordarme en esta terminal</label>
          </p>
          <button type="submit">Entrar a la terminal</button>
          <p><a href="#registro">¿No tenés cuenta? Registrate gratis</a></p>
        </form>
      </section>

      <!-- 2) Registro: mas tipos de campo y validaciones del navegador -->
      <section id="registro" aria-labelledby="titulo-registro">
        <h2 id="titulo-registro">Crear cuenta</h2>
        <form action="#" method="post">
          <fieldset>
            <legend>Datos personales</legend>
            <p>
              <label for="alias">Alias (3 a 15 letras o números)</label><br>
              <input id="alias" name="alias" type="text" required minlength="3" maxlength="15" pattern="[A-Za-z0-9_]+" placeholder="NeoCoder_X">
            </p>
            <p>
              <label for="email">Email</label><br>
              <input id="email" name="email" type="email" autocomplete="email" required>
            </p>
            <p>
              <label for="edad">Edad</label><br>
              <input id="edad" name="edad" type="number" min="10" max="99">
            </p>
          </fieldset>

          <fieldset>
            <legend>Ruta inicial</legend>
            <!-- radio: mismo name = solo se puede elegir uno -->
            <label><input type="radio" name="ruta" value="cpp" checked> C++</label>
            <label><input type="radio" name="ruta" value="web"> Web</label>
            <label><input type="radio" name="ruta" value="python"> Python</label>
          </fieldset>

          <p>
            <label for="nivel">Nivel</label><br>
            <select id="nivel" name="nivel">
              <option value="inicial">Inicial</option>
              <option value="intermedio" selected>Intermedio</option>
              <option value="avanzado">Avanzado</option>
            </select>
          </p>
          <p>
            <label for="objetivo">¿Qué querés aprender?</label><br>
            <textarea id="objetivo" name="objetivo" rows="3" cols="30"></textarea>
          </p>
          <button type="submit">Crear cuenta</button>
          <button type="reset">Borrar todo</button>
        </form>
      </section>
    </main>
  </body>
</html>
```

### Así se ve

celular: capturas/R01-N03-ejemplo-celular.webp
compu: capturas/R01-N03-ejemplo-compu.webp

### ¿Para qué sirve?

Todo lo que se completa en internet es un formulario: el login, el buscador, la compra con tarjeta, la encuesta, el turno del médico. Un formulario bien hecho se usa rápido con el teclado, muestra el teclado numérico en el celular cuando hace falta y avisa los errores antes de enviar. En el curso de PHP vas a ver el otro lado: cómo el servidor recibe esos datos.

### Errores habituales

**Esqueleto: `label` que apunta a un `id` que no existe**: tocar el texto no hace nada y el lector de pantalla anuncia "campo de texto" sin nombre.

**Ogro: falta `name`**: el campo se ve, pero el dato no llega al servidor.

**Slime: botón sin `type`**:
```
9:2  error  <button> is missing recommended "type" attribute  no-implicit-button-type
```
**Ogro: varios checkbox con el mismo nombre**:
```
21:47  error  Duplicate form control name "temas"  form-dup-name
```
Para enviar **varios** valores se usa `name="temas[]"` (así lo entienden PHP y Laravel).

### Micro-misión R01-N03-P5 · El buscador

```meta
lugar: La ventanilla del portal
personajes: Iris, Gheco, Teo
recompensa: xp 15, monedas 6
antes: R01-N03-M1
```

#### Escena
En la ventanilla del portal llegan preguntas por criaturas y Teo las busca a mano, página por página.
—Un buscador —dice Iris—. Un campo para escribir y un botón.

#### Gheco sugiere
`<form method="get">` manda lo que se escribe en la dirección. El campo `type="search"` necesita su `label` conectado: el `for` del `label` igual al `id` del campo.

Lo nuevo del formulario: `action` es la dirección adonde se mandarían los datos, `placeholder` es el texto gris de ejemplo que se borra al escribir, y `role="…"` le avisa a los lectores de pantalla qué es ese elemento.

#### Desafío
Un buscador: el `label` y el campo se unen con el mismo nombre, `q`. Escribí todo **adentro del `<body>`**.

1. Un `<form method="get">` y, al final, su `</form>`. Lo que sigue va adentro.
2. El texto del campo: `<label for="q">Buscar</label>`.
3. El campo: `<input type="search" id="q" name="q">`.
4. El botón: `<button type="submit">Buscar</button>`.

**Se comprueba:** el `form` con `method` `get`, el `label` con `for` `q`, el campo con `type` `search`, `id` `q` y `name` `q`, y el botón `submit` que diga *Buscar*.

#### Pasos
1. Entre `<body>` y `</body>`, escribí `<form method="get">`.
2. Adentro: `<label for="q">Buscar</label>`.
3. Debajo: `<input type="search" id="q" name="q">`.
4. Debajo: `<button type="submit">Buscar</button>` y cerrá `</form>`.
5. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>El buscador</title>
  </head>
  <body>

  </body>
</html>
```

#### Inspector
```
form @method
label @for
input @type
input @id
input @name
button @type
button
```

#### Salida esperada
```
form @method: get
label @for: q
input @type: search
input @id: q
input @name: q
button @type: submit
button: Buscar
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Buscar cursos</title>
  </head>
  <body>
    <main>
      <h1>Buscar cursos</h1>
      <form action="#" method="get" role="search">
        <label for="q">Buscar</label>
        <input id="q" name="q" type="search" placeholder="Ej.: OpenGL">
        <button type="submit">Buscar</button>
      </form>
    </main>
  </body>
</html>
```

#### Al superarla
Teo escribe «slime», aprieta Buscar y se queda mirando la pantalla, maravillado.
—¿Y esto hace lo mismo que yo, pero sin cansarse?

#### Imagen
- Una ventanilla de madera con un vidrio de colores y una lupa grande de bronce colgada al lado.
- Teo, muchacho de delantal, sostiene la lupa; Iris escribe en un cuadernito; Gheco espía por la ventanilla.

### Micro-misión R01-N03-P6 · La encuesta del gremio

```meta
lugar: La ventanilla del portal
personajes: Iris, Gheco, Teo, Tesela
recompensa: xp 15, monedas 6
antes: R01-N03-M2
```

#### Escena
Tesela quiere saber qué piensan los aprendices de la temporada. Teo propone preguntar de a uno, en el pasillo.
—Mejor una encuesta —dice Tesela—. Con opciones para elegir y un lugar para los comentarios. Cortitos.

#### Gheco sugiere
Los `radio` del mismo grupo comparten el `name` (se elige uno solo). Un `fieldset` agrupa y su `legend` dice qué se pregunta. `maxlength` en el `textarea` limita los caracteres.

`<br>` es un salto de línea dentro de un texto.

En el código: el `value` de cada opción es lo que se manda si la eligen, y `rows="4"` le da al `textarea` un alto de cuatro renglones.

#### Desafío
Una encuesta con dos grupos de preguntas y un comentario. Escribí todo **adentro del `<body>`** (si querés, adentro de un `form`).

1. Un `fieldset` con su `legend` (la pregunta) y **tres** opciones de una sola respuesta. Cada una así: `<label><input type="radio" name="opinion"> Excelente</label>`. Las tres llevan el mismo `name="opinion"`, y **solo una** lleva `required`.
2. Otro `fieldset` con su `legend` y **tres** opciones para marcar varias: `<label><input type="checkbox"> Vulkan</label>`.
3. Un comentario: `<label for="comentario">Comentario</label>` y `<textarea id="comentario" maxlength="300"></textarea>`.

Cada `input` va **adentro** de su `label`.

**Se comprueba:** dos `fieldset` con su `legend`, tres `radio` con `name="opinion"` (uno con `required`), tres `checkbox`, los seis `input` adentro de un `label` y el `textarea` con `id` `comentario`, `maxlength` 300 y su `label`.

#### Pasos
1. Entre `<body>` y `</body>`, escribí un `<fieldset>` con `<legend>` (la pregunta).
2. Adentro, tres opciones: `<label><input type="radio" name="opinion" required> Excelente</label>` (solo la primera con `required`), y dos más sin `required`. Cerrá `</fieldset>`.
3. Otro `<fieldset>` con su `<legend>` y tres `<label><input type="checkbox"> ...</label>`. Cerrá `</fieldset>`.
4. El comentario: `<label for="comentario">Comentario</label>` y `<textarea id="comentario" maxlength="300"></textarea>`.
5. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>La encuesta del gremio</title>
  </head>
  <body>

  </body>
</html>
```

#### Inspector
```
fieldset #
fieldset legend #
input[type="radio"][name="opinion"] #
input[type="radio"][required] #
input[type="checkbox"] #
label input #
textarea @id
textarea @maxlength
label[for="comentario"] #
```

#### Salida esperada
```
fieldset #: 2
fieldset legend #: 2
input[type="radio"][name="opinion"] #: 3
input[type="radio"][required] #: 1
input[type="checkbox"] #: 3
label input #: 6
textarea @id: comentario
textarea @maxlength: 300
label[for="comentario"] #: 1
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Encuesta de la temporada</title>
  </head>
  <body>
    <main>
      <h1>Encuesta de la temporada</h1>
      <form action="#" method="post">
        <fieldset>
          <legend>¿Qué te pareció el curso?</legend>
          <label><input type="radio" name="opinion" value="5" required> Excelente</label>
          <label><input type="radio" name="opinion" value="3"> Bien</label>
          <label><input type="radio" name="opinion" value="1"> Mejorable</label>
        </fieldset>
        <fieldset>
          <legend>¿Qué temas querés? (podés elegir varios)</legend>
          <label><input type="checkbox" name="temas[]" value="vulkan"> Vulkan</label>
          <label><input type="checkbox" name="temas[]" value="rust"> Rust</label>
          <label><input type="checkbox" name="temas[]" value="godot"> Godot</label>
        </fieldset>
        <p>
          <label for="comentario">Comentario</label><br>
          <textarea id="comentario" name="comentario" rows="4" maxlength="300"></textarea>
        </p>
        <button type="submit">Enviar</button>
      </form>
    </main>
  </body>
</html>
```

#### Al superarla
Llegan treinta respuestas en una tarde. La mayoría pide más vidrios de colores. Uno pide que Teo deje de cantar en el pasillo.

#### Imagen
- Una caja de madera con una ranura en la ventanilla del portal, llena de papelitos doblados.
- Tesela lee un papelito y sonríe; Teo se pone colorado; Iris y Gheco cuentan papelitos.

### Prueba del sello

#### ¿Por qué el `placeholder` no reemplaza al `label`?

Porque el `placeholder` **desaparece** apenas empezás a escribir, y entonces ya no sabés qué iba en ese campo. Además, muchos lectores de pantalla no lo leen y su gris suele tener poco contraste. El `label` queda siempre a la vista y, si lo tocás, pone el cursor en su campo.

#### ¿Qué diferencia hay entre `get` y `post`?

Con `get` los datos viajan **en la dirección** (`buscar?q=slime`): sirve para búsquedas, que se pueden guardar o compartir. Con `post` viajan **dentro del pedido**, sin verse en la barra: es para lo que cambia algo o es privado (un login, un formulario de compra).

#### Si el navegador ya valida, ¿por qué hay que validar también en el servidor?

Porque la validación del navegador **se puede saltear**: cualquiera puede borrar el `required` con el inspector o mandar datos sin usar tu página. Lo del navegador es una ayuda para quien completa; la seguridad está en el servidor.

### Micro-misión R01-N03-P1 · Cada campo con su nombre

```meta
lugar: La ventanilla del portal
personajes: Iris, Nora
carta: label | <label for="id"> une el texto con su campo · tocar el texto enfoca el campo
recompensa: xp 10, oro 10
```

#### Escena
A la entrada del portal hay una terminal que pide nombre y contraseña. Nora apoya la mano: —Hay dos cajas, pero ninguna dice qué es.

#### Gheco sugiere
Un formulario tiene **campos** donde se escribe (`<input>`), y cada campo necesita su **etiqueta** de texto (`<label>`) que diga qué va ahí.

Se unen así: el `for` del `label` igual al `id` del campo.

```html
<label for="usuario">Usuario</label>
<input id="usuario">
```

Así el lector de pantalla lee el nombre del campo, y tocar el texto pone el cursor en el campo.

#### Desafío
Cada `label` tiene que estar unido a su campo. Se unen así: el `for` del `label` es igual al `id` del campo.

1. Mirá el `id` del primer campo: `usuario`. Agregale al primer `label` `for="usuario"`: `<label for="usuario">Usuario</label>`.
2. Mirá el `id` del segundo campo y hacé lo mismo con el segundo `label`.

Ojo: el segundo `id` es `clave`, no «contraseña».

**Se comprueba:** que el primer `label` tenga `for="usuario"` y el segundo `for="clave"`.

#### Pasos
1. Al primer `<label>`, agregale `for="usuario"`: `<label for="usuario">`.
2. Al segundo, `for="clave"`: `<label for="clave">`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<form>
  <label>Usuario</label>
  <input id="usuario" name="usuario">
  <label>Contraseña</label>
  <input id="clave" name="clave" type="password">
</form>
```

#### Inspector
```
label @for
```

#### Salida esperada
```
label @for: usuario
label @for: clave
```

#### Solución
```html
<form>
  <label for="usuario">Usuario</label>
  <input id="usuario" name="usuario">
  <label for="clave">Contraseña</label>
  <input id="clave" name="clave" type="password">
</form>
```

#### Al superarla
—Usuario. Contraseña —lee Nora, tocando cada caja—. Ahora sí sé qué me piden.

#### Imagen
- Una ventanilla de piedra con una terminal de vidrio que muestra dos campos con su nombre.
- Nora (30, ciega, alta, piel oscura, trenzas finas con un broche de vidrio, túnica gris perla, guantes sin dedos, bastón de vidrio) apoya la mano en la terminal.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) al lado.

### Micro-misión R01-N03-P2 · Teo aprieta Entrar

```meta
lugar: La ventanilla del portal
personajes: Iris, Teo, Tesela
carta: required | <input required> · el navegador no deja enviar el formulario con ese campo vacío
recompensa: xp 10, oro 10
```

#### Escena
Teo deja la terminal vacía y aprieta «Entrar», tres veces, cada vez más fuerte. La terminal acepta todo. —¡Entré! —¿Con qué usuario? —pregunta {mentor}. Teo no sabe.

#### Gheco sugiere
Con el atributo `required`, el navegador no deja enviar el formulario si ese campo está vacío, y le avisa solo al que lo llena.

#### Desafío
Si un campo es obligatorio, el formulario no se envía vacío. Eso se marca con la palabra `required`.

1. En el primer `<input ...>`, antes del `>`, agregá un espacio y `required`.
2. Hacé lo mismo en el segundo `<input ...>`.

Así queda el primero: `<input id="usuario" name="usuario" required>`. A `required` no le hace falta `=""`.

**Se comprueba:** que haya dos campos con `required`.

#### Pasos
1. En el primer `<input ...>`, antes del `>`, agregá un espacio y `required`.
2. Lo mismo en el segundo `<input ...>`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<form>
  <label for="usuario">Usuario</label>
  <input id="usuario" name="usuario">
  <label for="clave">Contraseña</label>
  <input id="clave" name="clave" type="password">
  <button type="submit">Entrar</button>
</form>
```

#### Inspector
```
input[required] #
```

#### Salida esperada
```
input[required] #: 2
```

#### Solución
```html
<form>
  <label for="usuario">Usuario</label>
  <input id="usuario" name="usuario" required>
  <label for="clave">Contraseña</label>
  <input id="clave" name="clave" type="password" required>
  <button type="submit">Entrar</button>
</form>
```

#### Al superarla
Teo vuelve a apretar «Entrar». La terminal le muestra un globito: *Completá este campo*. —¡Está rota! —No está rota —se ríe {mentor}—. Ahora sabe pedir.

#### Imagen
- Una terminal de vidrio con un globito de aviso sobre un campo vacío.
- Teo (15, flaco, pelo negro enrulado con purpurina, pecas, delantal manchado de todos los colores, cinturón con frascos de vidrio molido) aprieta un botón con fuerza.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) se ríe.

### Micro-misión R01-N03-P3 · El tipo de cada campo

```meta
lugar: La ventanilla del portal
personajes: Iris, Gheco
carta: Tipos de campo | type="email" · type="number" con min y max · type="date" · el celular muestra el teclado justo
recompensa: xp 10, oro 10
```

#### Escena
El formulario de encargos pide el correo y cuántos vitrales. En el celular de un cliente, el campo del correo muestra el teclado de letras sin `@`, y en «cantidad» se puede escribir «muchos».

#### Gheco sugiere
`type="email"` pide un correo (y el celular muestra la `@`); `type="number"` pide un número, y con `min` y `max` marca los límites.

#### Desafío
Cada campo puede decir qué tipo de dato pide, con el atributo `type`.

1. En el campo del correo (`id="correo"`), agregá `type="email"`.
2. En el de la cantidad (`id="cantidad"`), agregá `type="number"`, `min="1"` y `max="12"`.

Así queda el segundo: `<input id="cantidad" name="cantidad" type="number" min="1" max="12">`. El `required` del correo se queda donde está.

**Se comprueba:** el correo con `type` `email`, y la cantidad con `type` `number`, `min` 1 y `max` 12.

#### Pasos
1. En el `<input id="correo" ...>`, agregá `type="email"`.
2. En el `<input id="cantidad" ...>`, agregá `type="number" min="1" max="12"`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<form>
  <label for="correo">Correo</label>
  <input id="correo" name="correo" required>
  <label for="cantidad">Cantidad de vitrales</label>
  <input id="cantidad" name="cantidad">
</form>
```

#### Inspector
```
#correo @type
#cantidad @type
#cantidad @min
#cantidad @max
```

#### Salida esperada
```
#correo @type: email
#cantidad @type: number
#cantidad @min: 1
#cantidad @max: 12
```

#### Solución
```html
<form>
  <label for="correo">Correo</label>
  <input id="correo" name="correo" type="email" required>
  <label for="cantidad">Cantidad de vitrales</label>
  <input id="cantidad" name="cantidad" type="number" min="1" max="12">
</form>
```

#### Al superarla
Gheco prueba escribir «muchos» en la cantidad. El campo no lo deja. Gheco se ofende un poco.

#### Imagen
- Un formulario de vidrio con un campo de correo y un selector de números del 1 al 12.
- Gheco (gecko de luz con antiparras) intenta escribir letras en el campo de números.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) se ríe.

### Micro-misión R01-N03-P4 · La carta al Puerto

```meta
lugar: La ventanilla del portal
personajes: Iris, Tesela
carta: Botones | <button type="submit"> envía · type="button" no envía · type="reset" borra todo (casi nunca se usa)
recompensa: xp 10, oro 10
```

#### Escena
Cuando el formulario está completo, le explica {mentor}, el mensaje viaja al Puerto de los Mensajeros: ahí Elefa lo recibe y lo contesta. —Nosotros armamos la ventanilla; ellos, la respuesta.
Pero el botón de enviar está escrito como un enlace.

#### Gheco sugiere
Lo que **envía** un formulario es un `<button type="submit">`, adentro del `form`. Un enlace lleva a otra página; no envía nada.

#### Desafío
Un enlace `a` lleva a otra página, pero **no envía** el formulario. Para enviar se usa un botón.

1. Borrá la línea del enlace `<a href="#">Enviar al Puerto</a>`.
2. En su lugar, antes del `</form>`, escribí `<button type="submit">Enviar al Puerto</button>`.

**Se comprueba:** que adentro del `form` haya un `button` de tipo `submit` que diga *Enviar al Puerto* y ningún enlace.

#### Pasos
1. Borrá la línea `<a href="#">Enviar al Puerto</a>`.
2. En su lugar escribí `<button type="submit">Enviar al Puerto</button>`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<form>
  <label for="mensaje">Mensaje</label>
  <textarea id="mensaje" name="mensaje" required></textarea>
  <a href="#">Enviar al Puerto</a>
</form>
```

#### Inspector
```
form button
form button @type
form a #
```

#### Salida esperada
```
form button: Enviar al Puerto
form button @type: submit
form a #: 0
```

#### Solución
```html
<form>
  <label for="mensaje">Mensaje</label>
  <textarea id="mensaje" name="mensaje" required></textarea>
  <button type="submit">Enviar al Puerto</button>
</form>
```

#### Al superarla
Un mensajero de papel sale volando por la ventanilla, rumbo al Puerto. —Elefa contesta rápido —dice {mentor}—. Ya vas a ver.

#### Imagen
- Una ventanilla de piedra de la que sale volando un sobre de papel con alas, hacia un faro a lo lejos.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) lo mira irse.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) con los brazos cruzados.

### Encargo R01-N03-E1 · Los turnos de la veterinaria

```meta
obligatoria: no
entrega: codigo
entorno: navegador
monedas: 3
xp: 10
```

#### Consigna

Una veterinaria quiere un formulario para pedir turno: nombre, teléfono, fecha (desde hoy en adelante), hora (de 9 a 18, cada media hora) y la especie en un `select` obligatorio.

#### Criterio de aprobación

- Usa los tipos de campo correctos (`tel`, `date`, `time`).
- La hora tiene `min="09:00"`, `max="18:00"` y `step="1800"`.
- El `select` es `required` y su primera opción vacía pide elegir.
- Todos los campos tienen su `label`.

#### Cómo debe quedar

celular: capturas/R01-N03-E1-celular.webp
compu: capturas/R01-N03-E1-compu.webp

#### Código inicial

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Los turnos de la veterinaria</title>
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
    <title>Pedir turno</title>
  </head>
  <body>
    <main>
      <h1>Pedir turno en la veterinaria</h1>
      <form action="#" method="post">
        <p>
          <label for="duenio">Nombre y apellido</label><br>
          <input id="duenio" name="duenio" type="text" autocomplete="name" required>
        </p>
        <p>
          <label for="telefono">Teléfono</label><br>
          <input id="telefono" name="telefono" type="tel" autocomplete="tel" required>
        </p>
        <p>
          <label for="fecha">Fecha</label><br>
          <input id="fecha" name="fecha" type="date" required min="2026-10-01">
        </p>
        <p>
          <label for="hora">Hora</label><br>
          <input id="hora" name="hora" type="time" min="09:00" max="18:00" step="1800" required>
        </p>
        <p>
          <label for="especie">Especie</label><br>
          <select id="especie" name="especie" required>
            <option value="">Elegí una opción</option>
            <option>Perro</option>
            <option>Gato</option>
            <option>Otro</option>
          </select>
        </p>
        <button type="submit">Reservar</button>
      </form>
    </main>
  </body>
</html>
```

## R01-N04 · Tablas

```meta
tipo: tema
padre: R01-N03
precio: 10
criatura: orc
temas: html.listas-tablas
usa: html.semantica
```

### Crónica

En la entrada de los Talleres cuelga la tabla de la **Liga Obsidiana**: puesto, aprendiz, especialidad, racha y puntos. Pero anoche el Slime de las Etiquetas Huérfanas desarmó las filas, y ahora nadie sabe de quién es cada número. Teo jura que él estaba primero.

—Volvé a armarla, Iris —le pide {mentor}—, **para que se entienda leyéndola en voz alta**.

Nora se ofrece a probarla. Pasa la mano fila por fila y lee: «Puesto 3, Teo, especialidad… colores, racha: dos días». Teo no estaba primero.

### Objetivos

Mostrar datos en filas y columnas con `table`, con encabezados accesibles, partes (`thead`, `tbody`, `tfoot`) y celdas combinadas.

### Antes de empezar

- Estructura semántica («HTML semántico»).

### Explicación

| Etiqueta | Qué es |
|---|---|
| `<table>` | la tabla |
| `<caption>` | su título (va primero) |
| `<thead>` / `<tbody>` / `<tfoot>` | encabezado, cuerpo, pie |
| `<tr>` | una fila (*table row*) |
| `<th>` | celda de **encabezado** |
| `<td>` | celda de **dato** |

- `scope="col"`: el `th` es el título de su **columna**. `scope="row"`: identifica su **fila**. Con eso, el lector de pantalla dice "Puntos, 9.850 XP" en vez de solo "9.850 XP".
- `colspan="4"`: una celda que ocupa 4 columnas (`rowspan` para filas).
- Las tablas son **para datos tabulares** (rankings, horarios, facturas), **nunca** para ubicar cosas en la página: eso es trabajo de CSS (de «Flexbox» a «Grid»).

#### Tablas en el celular
Una tabla de 5 columnas en 390 píxeles de ancho se aprieta o se sale de la pantalla. Soluciones: envolverla en una caja con scroll horizontal, o mostrar los mismos datos como **lista de tarjetas** en pantallas chicas. La plataforma de la imagen hace justamente eso: lista en el celular, tabla en la computadora (práctica 21).

#### El ejemplo

La tabla del Hall of Fame (puestos 4 a 10, recortada) con `caption`, encabezados con `scope`, pie con `colspan`.

#### Cómo se ve el ejemplo

Una tabla sin bordes (todavía sin CSS), con los encabezados en negrita y centrados, el título "Clasificación de la temporada 04" arriba y la fila del total abajo. En la captura de celular se ve apretada: es el problema que resolvemos más adelante.

### Código de ejemplo

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Liga Obsidiana · Tabla</title>
  </head>
  <body>
    <main>
      <h1>Liga Obsidiana: Top 10</h1>

      <table>
        <!-- caption: el titulo de la tabla (lo lee el lector de pantalla) -->
        <caption>Clasificación de la temporada 04</caption>
        <thead>
          <tr>
            <!-- th con scope="col": encabezado de columna -->
            <th scope="col">Puesto</th>
            <th scope="col">Alumno</th>
            <th scope="col">Especialidad</th>
            <th scope="col">Racha</th>
            <th scope="col">Puntos</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>4</td>
            <!-- th con scope="row": el dato que identifica la fila -->
            <th scope="row">@ZeroByte_Arg</th>
            <td>C++ Moderno</td>
            <td>14 días</td>
            <td>10.900 XP</td>
          </tr>
          <tr>
            <td>5</td>
            <th scope="row">@PixelSage</th>
            <td>SDL3 Engine</td>
            <td>11 días</td>
            <td>9.850 XP</td>
          </tr>
          <tr>
            <td>6</td>
            <th scope="row">@CodeKitsune</th>
            <td>OpenGL Shaders</td>
            <td>8 días</td>
            <td>8.920 XP</td>
          </tr>
          <tr>
            <td>10</td>
            <th scope="row">@GhecoDev</th>
            <td>TypeScript Pro</td>
            <td>9 días</td>
            <td>6.400 XP</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <!-- colspan: una celda que ocupa varias columnas -->
            <td colspan="4">Total de la tabla</td>
            <td>36.070 XP</td>
          </tr>
        </tfoot>
      </table>

      <p>
        En el celular, una tabla de 5 columnas no entra: en el nodo «El Hall of Fame» la vamos a
        mostrar como <strong>lista</strong> en pantallas chicas y como
        <strong>tabla</strong> en pantallas grandes.
      </p>
    </main>
  </body>
</html>
```

### Así se ve

celular: capturas/R01-N04-ejemplo-celular.webp
compu: capturas/R01-N04-ejemplo-compu.webp

### ¿Para qué sirve?

Horarios, facturas, comparaciones de precios, tablas de posiciones, resultados de un examen: todo dato que se lee **cruzando una fila con una columna** va en una tabla. Bien hecha, un lector de pantalla puede decir "Iris, racha: 12 días" en lugar de leer números sueltos.

### Errores habituales

**Slime: `td` fuera de un `tr`**: el navegador inventa filas y la tabla se desarma.

**Ogro: filas con distinta cantidad de celdas**: la tabla queda con huecos; revisá los `colspan`.

**Ogro: tabla para maquetar** (logo a la izquierda, menú a la derecha): el lector de pantalla anuncia "tabla de 1 fila y 2 columnas" y en el celular no se adapta.

**Orco: tabla ancha en el celular**: aparece un scroll horizontal en toda la página.

### Micro-misión R01-N04-P5 · El horario del taller

```meta
lugar: La entrada de los Talleres
personajes: Iris, Gheco, Nora, Teo
recompensa: xp 15, monedas 6
antes: R01-N04-M1
```

#### Escena
En la entrada de los Talleres hay un pizarrón con los horarios de las clases, borroneado de tanto cambiarlo.
—Una tabla —dice Nora—. Los días arriba, las horas al costado. Y la práctica libre ocupa dos días.

#### Gheco sugiere
`caption` es el título de la tabla. Los encabezados son `th`: con `scope="col"` los de columna y con `scope="row"` los de fila. `colspan="2"` hace que una celda ocupe dos columnas.

Una tabla se arma con `<table>`: cada **fila** es un `<tr>`, y adentro van las celdas, `<th>` para los títulos y `<td>` para los datos.

#### Desafío
Un horario como tabla. Escribí todo **adentro del `<body>`**, en un `<table>`.

1. El título: `<caption>Clases de la semana</caption>` (o el que quieras).
2. Un `thead` con una fila de **tres** títulos de columna: `<th scope="col">Hora</th>` y dos días, también con `scope="col"`.
3. Un `tbody` con **dos** filas. Cada fila empieza con la hora como título de fila (`<th scope="row">18:00</th>`) y sigue con celdas `td`.
4. En la segunda fila, después de la hora, **una sola** celda que ocupe dos columnas: `<td colspan="2">Práctica libre</td>`.

**Se comprueba:** un `caption`, un `thead`, un `tbody`, tres `th` con `scope="col"`, dos con `scope="row"` y una `td` con `colspan="2"`.

#### Pasos
1. Entre `<body>` y `</body>`, escribí `<table>` y adentro `<caption>Clases de la semana</caption>`.
2. `<thead>` con una fila: `<tr><th scope="col">Hora</th><th scope="col">Lunes</th><th scope="col">Miércoles</th></tr>` y `</thead>`.
3. `<tbody>`. Primera fila: `<tr><th scope="row">18:00</th><td>HTML</td><td>CSS</td></tr>`.
4. Segunda fila: `<tr><th scope="row">20:00</th><td colspan="2">Práctica libre</td></tr>`.
5. Cerrá `</tbody>` y `</table>`. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>El horario del taller</title>
  </head>
  <body>

  </body>
</html>
```

#### Inspector
```
caption #
thead #
tbody #
th[scope="col"] #
th[scope="row"] #
td[colspan="2"] #
```

#### Salida esperada
```
caption #: 1
thead #: 1
tbody #: 1
th[scope="col"] #: 3
th[scope="row"] #: 2
td[colspan="2"] #: 1
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Horario de clases</title>
  </head>
  <body>
    <main>
      <h1>Horario del taller</h1>
      <table>
        <caption>Clases de la semana</caption>
        <thead>
          <tr>
            <th scope="col">Hora</th>
            <th scope="col">Lunes</th>
            <th scope="col">Miércoles</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">18:00</th>
            <td>HTML</td>
            <td>CSS</td>
          </tr>
          <tr>
            <th scope="row">20:00</th>
            <td colspan="2">Práctica libre</td>
          </tr>
        </tbody>
      </table>
    </main>
  </body>
</html>
```

#### Al superarla
Nora borra el pizarrón y cuelga la tabla. Nadie vuelve a llegar tarde. Bueno, Teo sí.

#### Imagen
- La entrada de los Talleres de los Vitrales, con una puerta grande de vitral y un pizarrón al costado.
- Nora borra el pizarrón con un trapo; Teo llega corriendo, tarde; Iris y Gheco cuelgan una hoja lisa.

### Micro-misión R01-N04-P6 · Comparar planes

```meta
lugar: La entrada de los Talleres
personajes: Iris, Gheco, Nora, Teo
recompensa: xp 15, monedas 6
antes: R01-N04-M2
```

#### Escena
Un viajero pregunta en la entrada qué diferencia hay entre el plan Gratis y el plan Supremo de los Talleres. Teo le explica con las manos y lo confunde más.
—Una tabla —dice Nora—. Que se lea bien hasta en voz alta.

#### Gheco sugiere
Con `thead` y `tbody` la tabla se entiende por partes. Los `th scope="col"` nombran las columnas (los planes) y los `th scope="row"`, las filas (las características): así un lector de pantalla dice cada dato con su nombre.

#### Desafío
Una tabla que compara dos planes. Escribí todo **adentro del `<body>`**, en un `<table>`.

1. Un `caption` con el título de la tabla.
2. Un `thead` con una fila de **tres** títulos de columna (`th scope="col"`): *Característica*, *Gratis* y *Supremo*.
3. Un `tbody` con **dos** filas. Cada una empieza con la característica como título de fila (`<th scope="row">Cursos</th>`) y sigue con **dos** `td`, una por plan.

Así queda una fila: `<tr><th scope="row">Cursos</th><td>3</td><td>Todos</td></tr>`.

**Se comprueba:** un `caption`, un `thead`, un `tbody`, tres `th` con `scope="col"`, dos con `scope="row"` y cuatro `td` en total.

#### Pasos
1. Entre `<body>` y `</body>`, escribí `<table>` y adentro un `<caption>` con el título.
2. `<thead>` con una fila de tres `<th scope="col">`: `Característica`, `Gratis` y `Supremo`. Cerrá `</thead>`.
3. `<tbody>` con dos filas. Ejemplo: `<tr><th scope="row">Cursos</th><td>3</td><td>Todos</td></tr>`.
4. Cerrá `</tbody>` y `</table>`. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Comparar planes</title>
  </head>
  <body>

  </body>
</html>
```

#### Inspector
```
caption #
thead #
tbody #
th[scope="col"] #
th[scope="row"] #
td #
```

#### Salida esperada
```
caption #: 1
thead #: 1
tbody #: 1
th[scope="col"] #: 3
th[scope="row"] #: 2
td #: 4
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Comparar planes</title>
  </head>
  <body>
    <main>
      <h1>Planes</h1>
      <table>
        <caption>Comparación de planes de la plataforma</caption>
        <thead>
          <tr>
            <th scope="col">Característica</th>
            <th scope="col">Gratis</th>
            <th scope="col">Supremo</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Cursos</th>
            <td>3</td>
            <td>Todos</td>
          </tr>
          <tr>
            <th scope="row">Certificado</th>
            <td>No</td>
            <td>Sí</td>
          </tr>
        </tbody>
      </table>
    </main>
  </body>
</html>
```

#### Al superarla
El viajero lee la tabla y elige el plan Gratis. Teo, que le vendía el Supremo, se lleva las manos a la cabeza.

#### Imagen
- Una mesa en la entrada de los Talleres con una hoja grande dividida en columnas de colores.
- Un viajero con capa señala una columna; Teo se agarra la cabeza; Nora y Gheco se ríen.

### Prueba del sello

#### ¿Qué diferencia hay entre `th` y `td`? ¿Para qué sirve `scope`?

`th` es una celda de **encabezado** (dice qué es la columna o la fila) y `td` una celda de **dato**. `scope="col"` o `scope="row"` le dice al lector de pantalla si ese encabezado manda sobre la columna o sobre la fila, para leer cada dato con su nombre.

#### ¿Para qué **no** se usa una tabla?

Para **acomodar** cosas en la pantalla (columnas, menús, la estructura de la página). Eso se hace con CSS (flexbox y grid). La tabla es solo para datos que tienen filas y columnas de verdad.

#### ¿Qué problema tienen las tablas en el celular y cómo se puede resolver?

Una tabla con muchas columnas **no entra** en una pantalla chica y empuja toda la página de costado (un orco). Se resuelve poniéndola dentro de un contenedor con scroll horizontal propio, o mostrando los mismos datos como tarjetas en el celular (lo vas a hacer en el Hall of Fame).

### Micro-misión R01-N04-P1 · La tabla desarmada

```meta
lugar: La entrada de los Talleres
personajes: Iris, Teo
criatura: slime
carta: Tablas | <table> · <tr> una fila · <td> una celda · <th> una celda de encabezado
recompensa: xp 10, oro 10
```

#### Escena
En la entrada de los Talleres cuelga la tabla de la **Liga Obsidiana**, pero anoche el Slime desarmó las filas y quedaron los datos sueltos. Teo jura que él estaba primero.

#### Gheco sugiere
Una tabla se arma con etiquetas anidadas:

- `<table>` es la tabla entera;
- `<tr>` (*table row*) es una fila;
- `<td>` (*table data*) es una celda con un dato.

Una fila por aprendiz, y en cada fila una celda por dato.

#### Desafío
Los datos están sueltos adentro de la tabla. Hay que armar una fila (`tr`) por aprendiz, con dos celdas (`td`).

1. Cambiá la línea `Nadia 120` por: `<tr><td>Nadia</td><td>120</td></tr>`.
2. Hacé lo mismo con la línea de Teo.

Cada dato va en su propia celda: el nombre en una `td` y los puntos en otra.

**Se comprueba:** que haya dos filas y que las celdas digan Nadia, 120, Teo y 45, en ese orden.

#### Pasos
1. Cambiá la línea `Nadia 120` por `<tr><td>Nadia</td><td>120</td></tr>`.
2. Cambiá la línea `Teo 45` por `<tr><td>Teo</td><td>45</td></tr>`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<table>
  Nadia 120
  Teo 45
</table>
```

#### Inspector
```
tr #
td
```

#### Salida esperada
```
tr #: 2
td: Nadia
td: 120
td: Teo
td: 45
```

#### Solución
```html
<table>
  <tr><td>Nadia</td><td>120</td></tr>
  <tr><td>Teo</td><td>45</td></tr>
</table>
```

#### Al superarla
Los números vuelven a su lugar. Teo tenía 45 puntos. Teo dice que la tabla está mal.

#### Imagen
- Un tablero de piedra en la entrada de un taller con una tabla de posiciones de vidrio.
- Teo (15, flaco, pelo negro enrulado con purpurina, pecas, delantal manchado de todos los colores, cinturón con frascos de vidrio molido) señala su nombre, indignado.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) acomoda las filas.

### Micro-misión R01-N04-P2 · Para leerla en voz alta

```meta
lugar: La entrada de los Talleres
personajes: Iris, Nora
carta: Encabezados | <thead> con <th scope="col"> · <tbody> con los datos · el lector dice «Puntos: 120» y no un número suelto
recompensa: xp 10, oro 10
```

#### Escena
—Volvé a armarla —le pide {mentor}—, **para que se entienda leyéndola en voz alta**. Nora se ofrece a probarla: —¿120 qué? ¿Años?

#### Gheco sugiere
La primera fila va en `<thead>` con celdas `<th scope="col">` (los títulos de las columnas); los datos, en `<tbody>`.

#### Desafío
La tabla no tiene títulos de columna. Los agregamos en un `thead`, arriba del `tbody`.

1. Entre `<table>` y `<tbody>`, escribí `<thead>` y `</thead>`.
2. Adentro, una fila: `<tr>` y `</tr>`.
3. Adentro de la fila, dos títulos: `<th scope="col">Aprendiz</th>` y `<th scope="col">Puntos</th>`.

Los títulos van en `th`, no en `td`. El `tbody` con los datos no se toca.

**Se comprueba:** que el `thead` tenga los títulos *Aprendiz* y *Puntos*, los dos con `scope="col"`, y que el `tbody` siga con sus dos filas.

#### Pasos
1. Entre `<table>` y `<tbody>`, escribí `<thead>`.
2. Adentro: `<tr><th scope="col">Aprendiz</th><th scope="col">Puntos</th></tr>`.
3. Cerrá con `</thead>`.
4. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<table>
  <tbody>
    <tr><td>Nadia</td><td>120</td></tr>
    <tr><td>Teo</td><td>45</td></tr>
  </tbody>
</table>
```

#### Inspector
```
thead th
thead th @scope
tbody tr #
```

#### Salida esperada
```
thead th: Aprendiz
thead th: Puntos
thead th @scope: col
thead th @scope: col
tbody tr #: 2
```

#### Solución
```html
<table>
  <thead>
    <tr><th scope="col">Aprendiz</th><th scope="col">Puntos</th></tr>
  </thead>
  <tbody>
    <tr><td>Nadia</td><td>120</td></tr>
    <tr><td>Teo</td><td>45</td></tr>
  </tbody>
</table>
```

#### Al superarla
Nora pasa la mano fila por fila: «Aprendiz: Teo. Puntos: 45». Teo no estaba primero.

#### Imagen
- Una tabla de posiciones de vidrio con la fila de títulos más gruesa.
- Nora (30, ciega, alta, piel oscura, trenzas finas con un broche de vidrio, túnica gris perla, guantes sin dedos, bastón de vidrio) la recorre con la mano.
- Teo (15, flaco, pelo negro enrulado con purpurina, pecas, delantal manchado de todos los colores, cinturón con frascos de vidrio molido) detrás, con los brazos cruzados.

### Micro-misión R01-N04-P3 · El título de la tabla

```meta
lugar: La entrada de los Talleres
personajes: Iris, Nora
carta: caption | <caption> es el título de la tabla · va primero, adentro de <table>
recompensa: xp 10, oro 10
```

#### Escena
—¿Y de qué es esta tabla? —pregunta Nora—. Antes de los números, decime de qué se trata.

#### Gheco sugiere
`<caption>` es el título de una tabla. Va como **primer** elemento adentro de `<table>`.

#### Desafío
Toda tabla puede tener un título, que va en `caption`.

1. Justo después de `<table>` (antes del `<thead>`), escribí: `<caption>Liga Obsidiana: la semana</caption>`.

Tiene que ser lo **primero** adentro de la tabla, y el texto tiene que ser exactamente ese, con los dos puntos.

**Se comprueba:** que la tabla tenga un `caption` que diga *Liga Obsidiana: la semana*.

#### Pasos
1. Justo debajo de `<table>`, escribí `<caption>Liga Obsidiana: la semana</caption>`.
2. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<table>
  <thead>
    <tr><th scope="col">Aprendiz</th><th scope="col">Puntos</th></tr>
  </thead>
  <tbody>
    <tr><td>Nadia</td><td>120</td></tr>
  </tbody>
</table>
```

#### Inspector
```
table caption
```

#### Salida esperada
```
table caption: Liga Obsidiana: la semana
```

#### Solución
```html
<table>
  <caption>Liga Obsidiana: la semana</caption>
  <thead>
    <tr><th scope="col">Aprendiz</th><th scope="col">Puntos</th></tr>
  </thead>
  <tbody>
    <tr><td>Nadia</td><td>120</td></tr>
  </tbody>
</table>
```

#### Al superarla
—Liga Obsidiana —lee Nora—. Ahora sé qué estoy tocando.

#### Imagen
- Un cartel de piedra tallada sobre una tabla de vidrio, con el título grabado.
- Nora (30, ciega, alta, piel oscura, trenzas finas con un broche de vidrio, túnica gris perla, guantes sin dedos, bastón de vidrio) toca el título.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) al lado.

### Micro-misión R01-N04-P4 · Encabezados de fila

```meta
lugar: La entrada de los Talleres
personajes: Iris, Nora, Teo
carta: th de fila | <th scope="row"> en la primera celda · el lector anuncia de quién es cada número
recompensa: xp 10, oro 10
```

#### Escena
La tabla ahora tiene racha y puntos. Nora pregunta por la fila de Teo: —¿De quién es esta racha de dos días?

#### Gheco sugiere
La primera celda de cada fila, si dice **de quién** es la fila, es un `<th scope="row">`: así el lector anuncia «Teo, racha: 2 días».

#### Desafío
El nombre de cada aprendiz es el **título de su fila**. Por eso no va en una celda común (`td`), sino en un `th` con `scope="row"`.

1. En cada fila del `tbody`, buscá la **primera** celda: `<td>Nadia</td>`.
2. Cambiá `td` por `th`, en la apertura y en el cierre: `<th>Nadia</th>`.
3. Agregale `scope="row"` en la apertura: `<th scope="row">Nadia</th>`.
4. Hacé lo mismo con la fila de Teo.

Las otras celdas de cada fila quedan como `td`. No toques el `thead`.

**Se comprueba:** que en el `tbody` haya dos `th` (Nadia y Teo) con `scope="row"`, y que queden cuatro `td`.

#### Pasos
1. En la fila de Nadia, cambiá `<td>Nadia</td>` por `<th scope="row">Nadia</th>`.
2. En la fila de Teo, cambiá `<td>Teo</td>` por `<th scope="row">Teo</th>`.
3. Las otras celdas quedan como están.
4. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<table>
  <thead>
    <tr><th scope="col">Aprendiz</th><th scope="col">Racha</th><th scope="col">Puntos</th></tr>
  </thead>
  <tbody>
    <tr><td>Nadia</td><td>12 días</td><td>120</td></tr>
    <tr><td>Teo</td><td>2 días</td><td>45</td></tr>
  </tbody>
</table>
```

#### Inspector
```
tbody th
tbody th @scope
tbody td #
```

#### Salida esperada
```
tbody th: Nadia
tbody th: Teo
tbody th @scope: row
tbody th @scope: row
tbody td #: 4
```

#### Solución
```html
<table>
  <thead>
    <tr><th scope="col">Aprendiz</th><th scope="col">Racha</th><th scope="col">Puntos</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">Nadia</th><td>12 días</td><td>120</td></tr>
    <tr><th scope="row">Teo</th><td>2 días</td><td>45</td></tr>
  </tbody>
</table>
```

#### Al superarla
«Teo, racha: dos días», lee Nora. Teo propone que la racha se cuente en horas.

#### Imagen
- Una tabla de vidrio con la primera columna en vidrio más oscuro.
- Nora (30, ciega, alta, piel oscura, trenzas finas con un broche de vidrio, túnica gris perla, guantes sin dedos, bastón de vidrio) lee con la mano.
- Teo (15, flaco, pelo negro enrulado con purpurina, pecas, delantal manchado de todos los colores, cinturón con frascos de vidrio molido) protesta al fondo.

### Encargo R01-N04-E1 · La factura

```meta
obligatoria: no
entrega: codigo
entorno: navegador
monedas: 3
xp: 10
```

#### Consigna

Un almacén necesita una factura: productos, cantidad, precio unitario y subtotal, y el **total** al pie, en un `tfoot`.

#### Criterio de aprobación

- Usa `thead`, `tbody` y `tfoot`; el total va en el `tfoot`.
- Los encabezados son `th` con `scope`.

#### Cómo debe quedar

celular: capturas/R01-N04-E1-celular.webp
compu: capturas/R01-N04-E1-compu.webp

#### Código inicial

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>La factura</title>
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
    <title>Factura</title>
  </head>
  <body>
    <main>
      <h1>Factura N.º 0001-00001234</h1>
      <table>
        <caption>Detalle de la compra</caption>
        <thead>
          <tr>
            <th scope="col">Producto</th>
            <th scope="col">Cantidad</th>
            <th scope="col">Precio</th>
            <th scope="col">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Teclado</th>
            <td>1</td>
            <td>$30000</td>
            <td>$30000</td>
          </tr>
          <tr>
            <th scope="row">Mouse</th>
            <td>2</td>
            <td>$12000</td>
            <td>$24000</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colspan="3">Total</th>
            <td>$54000</td>
          </tr>
        </tfoot>
      </table>
    </main>
  </body>
</html>
```

## R01-N05 · Jefe: el Slime de las Etiquetas Huérfanas

```meta
tipo: jefe
padre: R01-N04
precio: 10
criatura: dragon
insignia: Soldador de plomo
insignia_descripcion: Venciste al Slime de las Etiquetas Huérfanas: tu HTML se sostiene solo.
usa: html.estructura, html.semantica, html.texto, html.formularios
```

### Crónica

Una mañana, el escaparate de la panadería del Gremio amanece **derretido**: los títulos chorrean sobre los párrafos, la lista se escapó de su caja y todo, hasta el teléfono, sale en negrita. En el medio, temblando, está el **Slime de las Etiquetas Huérfanas**, un slime de vidrio derretido, gordo de tanto comer cierres que nadie escribió.

Iris quiere arreglar primero lo que se ve más feo. —No lo vas a vencer así —dice {mentor}—. Se alimenta de etiquetas sin cerrar. **Cerralas todas**, de adentro hacia afuera, y se queda sin comida.

Cuando cae el último cierre, el slime se encoge hasta ser una gotita y se va rodando. {mentor} le pide a Iris el fragmento astillado, lo rodea con una varilla de plomo y lo cuelga en la ventana: ahora se sostiene solo, **el Fragmento Emplomado**. Lo mira de cerca con el monóculo y frunce el ceño. —Este plomo no es de los Talleres.

### Objetivos

- Encontrar y arreglar etiquetas sin cerrar, mal anidadas y fuera de su lugar.
- Usar el validador como el pergamino que dice dónde está cada slime.
- Corregir una página entera sin cambiar lo que dice: solo su estructura.

### Antes de empezar

- Todos los nodos del Plomo: «Clase 0 · Hola, HTML», «Texto, enlaces e imágenes», «HTML semántico», «Formularios» y «Tablas».

### Explicación

#### Cómo cazar slimes
1. **Validá primero.** Pegá el código en [validator.w3.org](https://validator.w3.org/#validate_by_input). Cada error dice la línea y qué encontró.
2. **Arreglá de arriba hacia abajo.** Un solo `<strong>` sin cerrar puede producir diez errores más abajo: arreglás el primero y los otros desaparecen.
3. **Mirá el árbol en el inspector.** El navegador "adivina" cómo cerrar lo que quedó abierto; en *Elementos* ves cómo lo armó él, y ahí se nota qué quedó adentro de qué.
4. **Revisá lo que no es error, pero está mal:** imágenes sin `alt`, `label` que no apuntan a su campo, un `li` suelto fuera de su lista, niveles de título salteados.

#### Lo que se abre adentro, se cierra adentro
```html
<p>Pan <strong>caliente</strong></p>   <!-- bien -->
<p>Pan <strong>caliente</p></strong>   <!-- slime: se cierran cruzados -->
```

### ¿Para qué sirve?

Arreglar el HTML de otro es una de las tareas más comunes del trabajo real: una página que alguien armó apurado, un correo que se ve roto en un celular, una plantilla vieja. Saber leer el árbol y el validador te ahorra horas.

### Errores habituales

Los slimes de este jefe son los de siempre, pero todos juntos: etiquetas sin cerrar, cierres cruzados, un `li` fuera de su `ul`, un `h3` sin `h2`, una imagen sin `alt` y un `label` que no apunta a ningún campo. El navegador no se queja de ninguno: **el validador sí**.

### Prueba del sello

#### ¿Por qué un solo `<strong>` sin cerrar puede poner en negrita toda la página?

Porque el navegador no sabe dónde terminaba: lo deja abierto hasta que encuentra algo que lo obliga a cerrarlo, y todo lo que está en el medio queda "adentro" del `strong`.

#### ¿Por qué hay que arreglar los errores del validador de arriba hacia abajo?

Porque un error al principio genera otros más abajo (el validador sigue confundido por lo que quedó abierto). Al arreglar el primero, muchos de los siguientes desaparecen solos.

### Micro-misión R01-N05-P1 · El escaparate derretido

```meta
lugar: La panadería del Gremio
personajes: Iris, Tesela
criatura: slime
carta: Cazar slimes | el navegador «adivina» las etiquetas mal cerradas · el validador las encuentra todas
recompensa: xp 15, oro 15
```

#### Escena
El escaparate de la panadería del Gremio amaneció **derretido**: el título chorrea sobre el párrafo y todo sale en negrita. En el medio, temblando, está el **Slime de las Etiquetas Huérfanas**.
—Se alimenta de etiquetas sin cerrar —dice {mentor}—. **Cerralas todas** y se queda sin comida.

#### Gheco sugiere
Un `<h2>` sin su `</h2>` se traga todo lo que viene después. Cerrá cada etiqueta antes de abrir la siguiente.

#### Desafío
El `h2` se abrió y nunca se cerró, y se «tragó» el párrafo de abajo.

1. Al final de la primera línea, después de `Panadería del Gremio`, escribí `</h2>`.

Así el título termina ahí y el párrafo queda afuera, solo.

**Se comprueba:** que el `h2` diga solo *Panadería del Gremio* y que el párrafo quede afuera.

#### Pasos
1. En la primera línea, después de `Panadería del Gremio`, escribí `</h2>`.
2. Tocá **Ver**: el párrafo ya no tiene que salir grande.

#### Código inicial
```html
<h2>Panadería del Gremio
<p>Pan de miel recién horneado.</p>
```

#### Inspector
```
h2
body > p #
```

#### Salida esperada
```
h2: Panadería del Gremio
body > p #: 1
```

#### Solución
```html
<h2>Panadería del Gremio</h2>
<p>Pan de miel recién horneado.</p>
```

#### Al superarla
El título deja de chorrear. El slime pierde una burbuja y achica un poco.

#### Imagen
- El escaparate de una panadería de vidrio derretido que chorrea letras.
- el Slime de las Etiquetas Huérfanas (un slime gordo de vidrio derretido verde y rosa, con etiquetas sin cerrar flotando adentro como burbujas) en la puerta.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) frente a él.

### Micro-misión R01-N05-P2 · La lista que se escapó

```meta
lugar: La panadería del Gremio
personajes: Iris, Gheco
criatura: slime
carta: Listas bien armadas | cada <li> adentro de su <ul> u <ol> · un <li> suelto es un slime
recompensa: xp 15, oro 15
```

#### Escena
La lista de panes se escapó de su caja: los `li` andan sueltos por el escaparate.

#### Gheco sugiere
Un `<li>` siempre vive adentro de un `<ul>` o un `<ol>`. Suelto, el navegador no sabe de qué lista es.

#### Desafío
Los tres `li` están sueltos. Un `li` siempre va adentro de una lista.

1. Antes del primer `<li>`, escribí `<ul>`.
2. Después del último `</li>`, escribí `</ul>`.

El `h2` queda afuera de la lista.

**Se comprueba:** que haya un `ul` con los tres `li` adentro: *Pan de miel*, *Trenza de anís* y *Medialunas*.

#### Pasos
1. Antes del primer `<li>`, escribí `<ul>`.
2. Después del último `</li>`, escribí `</ul>`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<h2>Panes del día</h2>
<li>Pan de miel</li>
<li>Trenza de anís</li>
<li>Medialunas</li>
```

#### Inspector
```
ul > li #
ul > li
```

#### Salida esperada
```
ul > li #: 3
ul > li: Pan de miel
ul > li: Trenza de anís
ul > li: Medialunas
```

#### Solución
```html
<h2>Panes del día</h2>
<ul>
  <li>Pan de miel</li>
  <li>Trenza de anís</li>
  <li>Medialunas</li>
</ul>
```

#### Al superarla
La lista vuelve a su caja. El slime escupe tres burbujas con forma de `<li>` y se pone pálido.

#### Imagen
- Tres panes de vidrio volviendo a ordenarse en una canasta.
- el Slime de las Etiquetas Huérfanas (un slime gordo de vidrio derretido verde y rosa, con etiquetas sin cerrar flotando adentro como burbujas) escupe burbujas.
- Gheco (gecko de luz con antiparras) lo señala.

### Micro-misión R01-N05-P3 · Todo en negrita

```meta
lugar: La panadería del Gremio
personajes: Iris, Tesela
criatura: slime
carta: Cierres en orden | el último que abriste es el primero que cerrás · <p><strong>…</strong></p>
recompensa: xp 15, oro 15
item: Amuleto del Validador
```

#### Escena
Todo el escaparate sale en negrita, hasta el teléfono. Un `strong` quedó abierto y se comió el resto.

#### Gheco sugiere
Buscá el `<strong>` que no tiene su `</strong>`, y cerralo donde termina lo importante, **adentro** de su párrafo.

#### Desafío
El `strong` (negrita) se abrió y no se cerró, así que la negrita se escapa del párrafo.

1. Buscá `recién horneado` en la primera línea.
2. Justo después, **antes** del `</p>`, escribí `</strong>`.

Así queda: `<p>Pan de miel <strong>recién horneado</strong></p>`. El orden importa: primero se cierra el `strong` y después el `p`.

**Se comprueba:** un solo `strong` que diga *recién horneado*, y los dos párrafos completos.

#### Pasos
1. Buscá `recién horneado</p>`.
2. Escribí `</strong>` entre `horneado` y `</p>`. Queda: `recién horneado</strong></p>`
3. Tocá **Ver**: el teléfono ya no tiene que salir en negrita.

#### Código inicial
```html
<p>Pan de miel <strong>recién horneado</p>
<p>Teléfono: 4455-1020</p>
```

#### Inspector
```
strong #
strong
p
```

#### Salida esperada
```
strong #: 1
strong: recién horneado
p: Pan de miel recién horneado
p: Teléfono: 4455-1020
```

#### Solución
```html
<p>Pan de miel <strong>recién horneado</strong></p>
<p>Teléfono: 4455-1020</p>
```

#### Al superarla
El teléfono vuelve a verse normal. El slime está casi transparente. {mentor} le cuelga a Iris un vidrio transparente al cuello: se pone rojo donde algo quedó mal cerrado. —**El Amuleto del Validador.** Con esto no se te escapa ninguno.

#### Imagen
- Un escaparate con letras gruesas que vuelven a afinarse.
- el Slime de las Etiquetas Huérfanas (un slime gordo de vidrio derretido verde y rosa, con etiquetas sin cerrar flotando adentro como burbujas) casi transparente.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) observa con el monóculo.

### Micro-misión R01-N05-P4 · El fragmento emplomado

```meta
lugar: La panadería del Gremio
personajes: Iris, Tesela, Gheco
criatura: slime
carta: Amuleto del Validador | validator.w3.org · *No errors* = el plomo está bien soldado
recompensa: xp 20, oro 25
item: Fragmento Emplomado
```

#### Escena
Queda el último cierre: el `div` del escaparate nunca se cerró, y la nota del pie quedó atrapada adentro.

#### Gheco sugiere
Cada `<div>` que abrís necesita su `</div>`. Contalos: tiene que haber tantos cierres como aperturas.

`class="…"` le pone un nombre al elemento, para darle estilo desde el CSS con un punto: `.nombre { … }`.

#### Desafío
El `div` del escaparate se abrió y nunca se cerró, así que el pie (`footer`) quedó adentro.

1. Después del párrafo `<p>Pan de miel recién horneado.</p>` y **antes** del `<footer>`, escribí `</div>`.

Así el `footer` queda afuera del escaparate.

**Se comprueba:** que el `footer` no esté adentro del escaparate y que diga *Abierto de 7 a 13.*

#### Pasos
1. Buscá el párrafo `<p>Pan de miel recién horneado.</p>`.
2. Debajo, antes de `<footer>`, escribí `</div>`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<div class="escaparate">
  <h2>Panadería del Gremio</h2>
  <p>Pan de miel recién horneado.</p>
<footer>Abierto de 7 a 13.</footer>
```

#### Inspector
```
.escaparate footer #
body > footer
```

#### Salida esperada
```
.escaparate footer #: 0
body > footer: Abierto de 7 a 13.
```

#### Solución
```html
<div class="escaparate">
  <h2>Panadería del Gremio</h2>
  <p>Pan de miel recién horneado.</p>
</div>
<footer>Abierto de 7 a 13.</footer>
```

#### Al superarla
El slime se encoge hasta ser una gotita y se va rodando. {mentor} le pide a Iris el fragmento astillado, lo rodea con una varilla de plomo y lo cuelga en la ventana: ahora se sostiene solo, **el Fragmento Emplomado**. Lo mira con el monóculo y frunce el ceño. —Este plomo no es de los Talleres.

#### Imagen
- Una ventana de taller con un fragmento de vidrio iridiscente rodeado de plomo, proyectando rayos de colores.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) lo mira con el monóculo, frunciendo el ceño.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) con un amuleto de vidrio al cuello.
- Una gotita de slime se va rodando por el piso.

### Misión R01-N05-M1 · El escaparate derretido

```meta
entrega: codigo
entorno: navegador
monedas: 12
xp: 40
```

#### Consigna

Este es el escaparate que derritió el Slime. **Arreglá la estructura sin cambiar los textos**:

1. Cerrá cada etiqueta en su lugar y en el orden correcto.
2. Poné cada `li` dentro de su lista y cada título en su nivel (sin saltear).
3. Agregá lo que falta: el `alt` de la imagen y el `for` del `label`.
4. Pasá el validador hasta que diga *No errors*.

#### Criterio de aprobación

- El validador no marca errores.
- Los textos son los mismos que en el código inicial.
- La página usa `header`, `main` y `footer`; los títulos van de `h1` a `h2` sin saltos.
- La imagen tiene `alt` y el `label` apunta a su campo.

#### Cómo debe quedar

celular: capturas/R01-N05-M1-celular.webp
compu: capturas/R01-N05-M1-compu.webp

#### Código inicial

```html
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <title>Panadería del Gremio
  </head>
  <body>
    <header>
      <h1>Panadería del Gremio</h2>
      <p>Abierto de <strong>7 a 20 h</p></strong>
    </header>
    <main>
      <h3>Lo de hoy</h3>
      <img src="/img/cursos/html/gheco-logo.webp" width="64" height="64">
      <li>Pan de campo</li>
      <ul>
        <li>Medialunas
        <li>Facturas de dulce de leche</li>
      </ul>
      <h2>Pedidos</h2>
      <form>
        <label>Tu nombre</label>
        <input id="nombre" name="nombre">
        <button>Encargar</button>
      </form>
    <footer>
      <p>Teléfono: <a href="tel:+543804000000">3804 00-0000</a>
    </footer>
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
    <title>Panadería del Gremio</title>
  </head>
  <body>
    <header>
      <h1>Panadería del Gremio</h1>
      <p>Abierto de <strong>7 a 20 h</strong></p>
    </header>
    <main>
      <h2>Lo de hoy</h2>
      <img src="/img/cursos/html/gheco-logo.webp" width="64" height="64" alt="Gheco, la mascota de la panadería">
      <ul>
        <li>Pan de campo</li>
        <li>Medialunas</li>
        <li>Facturas de dulce de leche</li>
      </ul>
      <h2>Pedidos</h2>
      <form>
        <label for="nombre">Tu nombre</label>
        <input id="nombre" name="nombre">
        <button>Encargar</button>
      </form>
    </main>
    <footer>
      <p>Teléfono: <a href="tel:+543804000000">3804 00-0000</a></p>
    </footer>
  </body>
</html>
```
