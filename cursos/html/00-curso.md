# CURSO

```meta
slug: html
titulo: HTML y CSS: Los Talleres de los Vitrales
lenguaje: html
nivel: desde_cero
descripcion_corta: HTML, CSS y Tailwind desde cero: páginas que se ven bien en el celular y en la compu.
precio_raiz: 10
dias_abono: 30
destacado: si
proximamente: no
publicado: si
micromisiones_completan: si
```

### Descripción

Aprendé a armar **páginas web desde cero**: primero la estructura con **HTML**, después el diseño a mano con **CSS** y al final la herramienta profesional, **Tailwind CSS**. No hace falta saber programar ni instalar nada para empezar: escribís en la plataforma y **ves tu página dibujada al lado**, en tamaño celular y en tamaño compu.

Todo se piensa **primero para el celular** (*mobile first*): si se ve bien en la pantalla chica, después se agranda. El curso termina con un proyecto grande: **reproducir esta misma plataforma, GhecoSoft-Code**, con su cabecera, su portal de acceso, la grilla de cursos y el Hall of Fame.

En los Talleres de los Vitrales las páginas son **vitrales**: primero se arma el **plomo** (HTML, la estructura), después se eligen los **vidrios de colores** (CSS) y al final llegan las **plantillas del gremio** (Tailwind) para trabajar rápido. Cada tema es un **nodo** del árbol: leés la explicación, probás el ejemplo y resolvés las **micro-misiones**, que se comprueban solas (el inspector lee tu página acá mismo, en tu navegador): las que vienen de una misión te dan cristales para abrir el siguiente. Algunos nodos tienen además un **proyecto** de diseño que corrige el profe. Cada rama termina con un **jefe**.

> Qué hace falta: un navegador (Chrome o Firefox) y la plataforma. Para practicar fuera de la plataforma, un editor como **VS Code**; desde la rama de Tailwind, si querés compilar en tu compu, **Node.js 20 o más nuevo**.

### Temario

- La estructura de una página: etiquetas, textos, enlaces, imágenes y listas
- HTML semántico y accesible, formularios con validación del navegador y tablas
- CSS: selectores, cascada, especificidad, variables y el modelo de caja
- Flexbox, Grid y diseño adaptable: celular primero, `@media`, `sticky` y `clamp()`
- Tailwind CSS: utilidades, flex y grid, prefijos de pantalla, estados y transiciones
- Tema propio, componentes reutilizables y una guía de estilo
- Proyecto: la plataforma GhecoSoft-Code completa, en celular y en compu

# DICCIONARIO

| clave | singular | plural | género | descripción | historia | ámbito |
|---|---|---|---|---|---|---|
| coin.course | cristal | cristales | m | La moneda de los Talleres: un vidrio de color tallado, listo para su vitral. Se gana superando las micro-misiones que vienen de una misión (y aprobando los proyectos) y abre los nodos del curso. | | curso |
| mentor.name | Tesela | | f | La Vitralista: maestra de los Talleres de los Vitrales, por los que se asoma todo el mundo. | Tesela aprendió a fundir el plomo en las Forjas de Hierro, con Maese Ferrum, junto a otro aprendiz que soñaba con engranajes: Tesla. Cuando terminaron, Tesla subió a la montaña a fundar la Ciudadela de los Artífices y Tesela eligió el vidrio. Hoy sus vitrales están en las catedrales del Imperio, en las ventanas del Valle y en cada mensaje que despacha el Puerto. Lleva un monóculo de cristal tallado y una sola regla: **todo vitral empieza chico; si se ve bien en la ventana de una cabaña, después se agranda al ventanal del castillo**. | curso |
| world.region | Talleres de los Vitrales | | m | La región del mundo donde se fabrican los vitrales: las páginas web. Su lengua es HTML, con CSS para los colores. | | curso |
| story.course_intro | Bienvenida a los Talleres | | f | | Iris dibujaba vitrales en una capilla abandonada de su mundo. Una tarde apoyó la mano en un **fragmento de vidrio de colores** que encontró entre los escombros, y el vidrio se abrió como una ventana. Despertó en un balcón de piedra de **los Talleres de los Vitrales**, en {mundo}: ventanales enormes que reparten la luz por toda la ciudad, y abajo, ríos de **plomo fundido** que corren hacia los hornos.<br><br>Soy {mentor}, la Vitralista. Acá se fabrican los vitrales por los que se asoma todo el mundo: las **páginas web**. Primero vas a aprender el **plomo**, la estructura; después, los **vidrios de colores**; y al final, las **plantillas del gremio**, para trabajar rápido.<br><br>Una sola regla: **todo vitral empieza chico**. Cada tema que domines te abre un taller nuevo; las micro-misiones más difíciles te dan cristales para abrir el siguiente. | curso |
| story.branch_completed | ¡Taller terminado! | | m | | {mentor} levanta el vitral de Iris contra la luz y lo mira despacio, desde la cabaña y desde el castillo. Después se saca el monóculo y lo limpia. —Esto ya se sostiene solo. Colgalo. —Teo aplaude. Nora pasa la mano por el plomo y asiente. | curso |
| story.course_completed | ¡El gran ventanal está terminado! | | m | | {mentor} se queda mirando el ventanal de Iris un largo rato. —¿Sabés a qué se parece? Al portal por el que llegaste. Ese portal es un vitral, y el plomo lo trabajó mi maestro, el Vidriero, antes de desaparecer. —Iris tiene en la mano su propio vitral, chiquito, con el fragmento en el centro—. Lo que hiciste está quieto: brilla, pero no se mueve. Lo que hace moverse a un vitral se aprende en la **Feria de las Luces**. Cuando quieras, ahí te espero. | curso |
| story.portal_piece | Lo que reconoció Tesela | | f | La pieza del misterio del portal que se lee al terminar este curso (Mis Crónicas). | Ese portal es un vitral, {heroe}, y el plomo lo trabajó mi maestro, el Vidriero. Desapareció antes de terminarlo: le falta lo que hace moverse. Eso se aprende en la Feria de las Luces. | curso |
| beast.slime | slime | slimes | m | Nace de las etiquetas mal cerradas o mal anidadas: las marca el validador. | Los slimes brotan de un `</p>` que nadie escribió, de un `<strong>` que se cierra afuera de su párrafo, de una lista sin su `<ul>`. El navegador los perdona y "adivina" qué quisiste decir… y casi siempre adivina mal. El validador los encuentra todos. | curso |
| beast.goblin | goblin | goblins | m | Nace de los valores de CSS inválidos: el navegador los ignora en silencio. | Los goblins viven en los detalles: `20 px` con un espacio, `colour` en vez de `color`, un color de cinco dígitos. El navegador no avisa: simplemente ignora la regla. En el inspector aparecen **tachados**, con un triangulito amarillo. | curso |
| beast.skeleton | esqueleto | esqueletos | m | Nace de lo que no existe: clases, rutas de imágenes o enlaces que no apuntan a nada. | Los esqueletos son nombres sin cuerpo: `class="Aviso"` cuando la regla dice `.aviso`, una imagen que se busca en la carpeta equivocada, un enlace a `#contacto` cuando la sección se llama `#contactos`. En la pestaña *Red* del inspector aparecen en rojo. | curso |
| beast.orc | orco | orcos | m | Nace de los desbordes: algo más ancho que la pantalla y aparece el scroll horizontal. | Los orcos atacan en el celular: una imagen de 1200 px, una tabla que no entra, un texto larguísimo sin cortes. La página entera se puede arrastrar de costado y todo se ve corrido. | curso |
| beast.ogre | ogro | ogros | m | Nace de la cascada y la especificidad: la regla está, pero otra le gana. | El ogro es el más frustrante: escribís el estilo, guardás, recargás… y no pasa nada. No es que esté mal escrito: hay otra regla más específica, o que viene después, que le gana. En el inspector, la tuya aparece tachada sin triangulito. | curso |
| beast.troll | troll | trolls | m | Nace de las capas que se pisan: `position`, `z-index` y los elementos fijos que tapan contenido. | El troll se esconde detrás de las cosas: una barra fija que tapa el último renglón, un menú que queda por debajo de una imagen, un botón que no se puede tocar porque otra caja invisible está encima. | curso |
| beast.dragon | dragón | dragones | m | Guardián de los jefes: una página grande hecha de piezas chicas. | Un dragón no se vence de un golpe. Se lo divide en piezas —el marco, el panel central, las tarjetas, la tabla—, se arma cada una y recién entonces cae. | curso |

## R00-N01 · Clase 0 · Hola, HTML

```meta
tipo: raiz
criatura: slime
temas: html.estructura, herr.navegador
```

### Crónica

Iris dibujaba vitrales en una capilla abandonada de su mundo. Entre los escombros encontró un **fragmento de vidrio de colores**, apoyó la mano y el vidrio se abrió como una ventana. Despierta en un balcón de piedra, sobre una ciudad de ventanales que brillan; abajo, ríos de **plomo fundido** bajan hacia los hornos. Tiene el fragmento todavía en la mano.

Lo primero que hace es buscarle un lugar: hay una ventana vacía en el taller de al lado, y ahí lo apoya, contra la luz, para ver cómo queda. El vidrio resbala, cae al piso y **se astilla en una punta**.

Una mujer con un monóculo de cristal junta el fragmento sin apuro. Es **{mentor}**, la Vitralista. —Un vidrio sin plomo es un vidrio en el piso —le dice, y le da una varilla gris—. ¿Vidrios de colores? Todavía no, Iris. Primero la **estructura**. Este plomo lo funden en las Forjas de Hierro, las de Maese Ferrum: sin su metal no habría ni un vitral en todo el mundo.

En ese momento entra corriendo Teo, otro aprendiz, con un vitral de doce colores en los brazos. —¡Miren lo que…! —El vitral no tiene plomo. Se le desarma en las manos. {mentor} ni lo mira: barre los vidrios hacia un rincón donde hay una puerta vieja, cerrada con un candado enorme, que nadie abre.

### Objetivos

Escribir una página HTML completa y válida, entender sus partes (`head` y `body`), abrirla en el navegador y revisarla con el inspector y el validador.

### Antes de empezar

Nada: escribís en la plataforma y tu página se dibuja al lado. Para practicar también en tu compu alcanza con un editor de texto (VS Code, por ejemplo) y un navegador (Chrome o Firefox).

### Explicación

#### ¿Qué es HTML?
**HTML** describe **qué es** cada parte de una página: "esto es un título", "esto es un párrafo". No dice cómo se ve: de eso se encarga CSS («Primeros vidrios: CSS»). Se escribe con
**etiquetas**:
```html
<p>Un párrafo</p>         <!-- apertura, contenido, cierre -->
<meta charset="utf-8">    <!-- etiqueta "vacía": no tiene contenido ni cierre -->
```
Dentro de la apertura van los **atributos**: `nombre="valor"` (`lang="es"`).

#### El esqueleto
| Parte | Para qué |
|---|---|
| `<!DOCTYPE html>` | "esto es HTML moderno" (siempre la primera línea) |
| `<html lang="es">` | la raíz; `lang` le dice al lector de pantalla en qué idioma leer |
| `<head>` | datos para el navegador: no se ven |
| `<meta charset="utf-8">` | permite tildes y eñes |
| `<meta name="viewport" ...>` | **clave para el celular**: sin esto, se ve la versión de escritorio achicada |
| `<title>` | el texto de la pestaña |
| `<body>` | todo lo que se ve |

#### Primeras etiquetas de texto
| Etiqueta | Qué es |
|---|---|
| `<h1>` … `<h6>` | títulos, del más importante al menos. Un solo `h1` por página, sin saltear niveles |
| `<p>` | párrafo |
| `<strong>` | texto **importante** (se ve en negrita) |
| `<em>` | texto con *énfasis* (se ve en cursiva) |
| `<!-- ... -->` | comentario: no se ve |

**Anidar bien:** lo que se abre adentro se cierra adentro. `<p><strong>bien</strong></p>`, no `<p><strong>mal</p></strong>`.

#### Herramientas
- **En la plataforma**: escribís y tu página se dibuja al lado, sola. Con *Celular* y *Compu* la ves en los dos tamaños; con el botón de pantalla completa, grande. Fuera de la plataforma: guardá el archivo como `index.html` y abrilo con doble clic.
- **Inspector (DevTools)**: clic derecho → *Inspeccionar* (o F12). Muestra el árbol de etiquetas. Con el ícono de celular (Ctrl+Shift+M) se ve la página **en tamaño celular**: lo vamos a usar todo el curso.
- **Validador**: revisa que el HTML esté bien escrito. Copiá tu código, abrí [validator.w3.org](https://validator.w3.org/#validate_by_input), pegalo en *Validate by Direct Input* y tocá *Check*. Si dice *No errors*, el plomo está bien soldado.

#### Requisitos: qué instalar en tu compu (Linux y Windows)
Para hacer el curso **no hace falta instalar nada**: todo se hace en la plataforma. Esto es **para armar tus páginas en tu compu**: un editor y un navegador (Chrome o Firefox). Para comprobar que quedó, abrí VS Code y creá la carpeta del proyecto como dice la tabla:

| | Windows | Linux |
|---|---|---|
| **Editor** | [VS Code](https://code.visualstudio.com): bajá el instalador para Windows y, al instalar, marcá *Agregar a PATH* y *Agregar «Abrir con Code»* al menú del Explorador | VS Code desde [code.visualstudio.com](https://code.visualstudio.com) (el `.deb` en Ubuntu/Debian, el `.rpm` en Fedora) o `sudo snap install code --classic` |
| **La carpeta** | En el Explorador, una carpeta nueva (por ejemplo `Documentos\vitrales`); clic derecho → *Abrir con Code* | Una carpeta nueva (por ejemplo `~/vitrales`); en la terminal, `code ~/vitrales` |
| **Ver la página** | Guardá el archivo como `index.html` y abrilo con doble clic: se abre en el navegador | Igual, con doble clic en el administrador de archivos, o `xdg-open index.html` en la terminal |
| **El inspector** | F12 o Ctrl+Shift+I | F12 o Ctrl+Shift+I |

**Que se recargue sola:** en VS Code, instalá la extensión **Live Server** (de Ritwick Dey). Con el `index.html` abierto, tocá **Go Live** abajo a la derecha: la página se abre en el navegador y se recarga cada vez que guardás (Ctrl+S). Funciona igual en Windows y en Linux.

Los nombres de archivo, **en minúscula y sin espacios ni tildes** (`mi-pagina.html`, no `Mi Página.html`): en Windows da lo mismo, pero en un servidor Linux `Foto.jpg` y `foto.jpg` son dos archivos distintos.

#### El ejemplo

Una página mínima con título y dos párrafos.

#### Cómo se ve el ejemplo

Pestaña "Mi primer vitral"; en la página, el título grande "¡Hola, Talleres!" y dos párrafos, con "HTML" en negrita y "qué es" en cursiva. Letra con serifa, fondo blanco: así se ve HTML **sin** CSS. El validador dice *No errors* si todo está bien.

### Código de ejemplo

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <!-- head: datos PARA el navegador; no se ven en la pagina -->
    <meta charset="utf-8">
    <!-- Sin esta linea, el celular muestra la pagina "achicada" como si fuera de escritorio -->
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Mi primer vitral</title>
  </head>
  <body>
    <!-- body: lo que SI se ve -->
    <h1>¡Hola, Talleres!</h1>
    <p>Soy Iris y este es mi primer vitral escrito en <strong>HTML</strong>.</p>
    <p>El HTML describe <em>qué es</em> cada cosa: un título, un párrafo, un texto importante.</p>
  </body>
</html>
```

### Así se ve

celular: capturas/R00-N01-ejemplo-celular.webp
compu: capturas/R00-N01-ejemplo-compu.webp

### ¿Para qué sirve?

Toda página que abrís —un diario, una tienda, esta misma plataforma— es un archivo HTML que el navegador dibuja. Las apps de los bancos, los correos que te llegan con colores y botones, las pantallas de muchos juegos: todo eso tiene HTML adentro. Y aunque después uses herramientas que lo escriben por vos, cuando algo se ve mal, el que entiende el HTML es el que lo arregla.

### Errores habituales

En HTML el navegador **no se queja**: intenta adivinar y sigue. Por eso se usa el validador.

**Slime: etiqueta sin cerrar** (`<p>Hola <strong>mundo</p>`):
```
5:10  error  Unclosed element '<strong>'                         close-order
5:23  error  End tag '</p>' seen but there were open elements    close-order
```
Y como el `<strong>` quedó abierto, **todo lo que sigue** sale en negrita.

**Slime: falta el idioma**:
```
2:2  error  <html> is missing required "lang" attribute   element-required-attributes
```
**Ogro: tildes rotas** (`Ã¡` en vez de `á`): falta `<meta charset="utf-8">` en el `head`.

**Ogro: en el celular se ve todo diminuto**: es que falta el `meta viewport`.

### Micro-misión R00-N01-P5 · La presentación

```meta
lugar: El balcón de los Talleres
personajes: Iris, Gheco, Tesela
recompensa: xp 15, monedas 6
antes: R00-N01-M1
```

#### Escena
Antes de entrar a los Talleres, Tesela le pide a Iris que se presente como se presentan todos los aprendices: con una página.
—El esqueleto completo, tu nombre, tu especialidad y dos párrafos sobre tu viaje. Una palabra fuerte y una con énfasis. Ni más ni menos.

#### Gheco sugiere
El esqueleto es siempre el mismo: `<!DOCTYPE html>`, `<html lang="es">` y, en el `head`, `<meta charset="utf-8">`, el `viewport` y el `title`. Adentro de un párrafo, `<strong>` marca algo importante y `<em>`, énfasis.

`<meta name="viewport" …>` es nuevo: le dice al celular que muestre la página del ancho de su pantalla, en lugar de achicarla como si fuera una compu. Va siempre igual, como el resto del esqueleto.

#### Desafío
Una página entera para presentar a tu personaje. El esqueleto ya está: escribí todo **adentro del `<body>`** (entre `<body>` y `</body>`).

1. **Un** `h1` con el nombre: `<h1>Iris</h1>` (o el nombre de tu personaje).
2. **Un** `h2` con su especialidad: `<h2>Aprendiz de vitralista</h2>`.
3. **Dos** párrafos (`<p>...</p>`) contando su viaje.
4. En uno de los párrafos, marcá **una** palabra con `<strong>` y **otra** con `<em>`. Por ejemplo: `<p>Llegué <strong>sola</strong> y con <em>mucho</em> miedo.</p>`

Los textos los inventás vos: el inspector solo cuenta las etiquetas.

**Se comprueba:** el esqueleto (doctype, `lang="es"`, `meta charset`, `viewport` y `title`), un `h1`, un `h2`, dos párrafos, y un `strong` y un `em` adentro de los párrafos.

#### Pasos
1. Entre `<body>` y `</body>`, escribí `<h1>` con el nombre: `<h1>Iris</h1>`.
2. Debajo, `<h2>` con la especialidad: `<h2>Aprendiz de vitralista</h2>`.
3. Debajo, dos párrafos: `<p>...</p>` y `<p>...</p>`, con lo que quieras contar.
4. En uno de los párrafos, rodeá una palabra con `<strong>...</strong>` y otra con `<em>...</em>`.
5. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>La presentación</title>
  </head>
  <body>

  </body>
</html>
```

#### Inspector
```
!doctype
html @lang
meta[charset] #
meta[name="viewport"] #
title #
h1 #
h2 #
p #
p strong #
p em #
```

#### Salida esperada
```
!doctype: html
html @lang: es
meta[charset] #: 1
meta[name="viewport"] #: 1
title #: 1
h1 #: 1
h2 #: 1
p #: 2
p strong #: 1
p em #: 1
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Presentación de Iris</title>
  </head>
  <body>
    <h1>Iris</h1>
    <h2>Espadachina aprendiz</h2>
    <p>Llegué a Codexia por un portal. Ahora aprendo a <strong>escribir magia</strong>.</p>
    <p>Mi objetivo: <em>volver a casa</em>.</p>
  </body>
</html>
```

#### Al superarla
Tesela lee la página y la cuelga en la puerta del balcón, al lado de las de los otros aprendices.
—Bienvenida a los Talleres.

#### Imagen
- Un balcón de piedra con una puerta de vitrales de colores, con hojas de pergamino colgadas a un lado.
- Iris cuelga una hoja lisa; Tesela la mira con los brazos cruzados; Gheco se trepa al marco de la puerta.

### Micro-misión R00-N01-P6 · El manual del taller

```meta
lugar: El taller de Tesela
personajes: Iris, Gheco, Tesela
recompensa: xp 15, monedas 6
antes: R00-N01-M2
```

#### Escena
En el taller hay un manual viejo donde los títulos están todos mezclados: capítulos adentro de apartados, apartados sin capítulo.
—Lo reescribimos —dice Tesela—. Un título, dos capítulos, y el primero con dos apartados. Sin saltear escalones.

#### Gheco sugiere
Los títulos tienen niveles, del más importante al menos importante, como en un libro:

- `<h1>` el nombre de la página;
- `<h2>` cada capítulo;
- `<h3>` los apartados de un capítulo.

Van en orden: nunca un `<h3>` sin su `<h2>` arriba. Quien usa un lector de pantalla navega por esos niveles.

#### Desafío
Un manual con capítulos y apartados. Los títulos van de mayor a menor: `h1` el nombre, `h2` cada capítulo y `h3` cada apartado. Escribí todo **adentro del `<body>`**, en este orden:

1. `<h1>` con el nombre del manual.
2. `<h2>` del **primer** capítulo.
3. Justo debajo, `<h3>` del primer apartado y su `<p>`.
4. `<h3>` del segundo apartado y su `<p>`.
5. `<h2>` del **segundo** capítulo y su `<p>`.

Ojo: el primer `h3` va **inmediatamente** después del primer `h2`, sin un párrafo en el medio. Y nunca un `h3` justo debajo del `h1`.

**Se comprueba:** un `h1`, dos `h2`, dos `h3` y tres párrafos; que el `h2` venga justo después del `h1` y el `h3` justo después de un `h2`.

#### Pasos
1. Entre `<body>` y `</body>`, escribí `<h1>` con el nombre del manual.
2. Debajo, `<h2>` del primer capítulo.
3. Justo debajo (sin párrafo en el medio), `<h3>` del primer apartado y su `<p>`.
4. Después, `<h3>` del segundo apartado y su `<p>`.
5. Al final, `<h2>` del segundo capítulo y su `<p>`.
6. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>El manual del taller</title>
  </head>
  <body>

  </body>
</html>
```

#### Inspector
```
h1 #
h2 #
h3 #
p #
h1 + h2 #
h2 + h3 #
h1 + h3 #
```

#### Salida esperada
```
h1 #: 1
h2 #: 2
h3 #: 2
p #: 3
h1 + h2 #: 1
h2 + h3 #: 1
h1 + h3 #: 0
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Jerarquía de títulos</title>
  </head>
  <body>
    <h1>Manual del Taller</h1>
    <h2>Capítulo 1: El plomo</h2>
    <h3>Cómo cortar el plomo</h3>
    <p>Con cuidado y en línea recta.</p>
    <h3>Cómo soldarlo</h3>
    <p>A fuego lento.</p>
    <h2>Capítulo 2: Los vidrios</h2>
    <p>Próximamente.</p>
  </body>
</html>
```

#### Al superarla
El manual queda con sus escalones en orden. Tesela lo guarda en el estante de los libros que se pueden leer.

#### Imagen
- Un estante del taller de Tesela con libros de tapas de colores ordenados por tamaño.
- Tesela acomoda un libro en el estante; Iris sostiene otro abierto; Gheco duerme encima de la fila de libros.

### Prueba del sello

#### ¿Qué va en `head` y qué en `body`?

En el `head` van los datos **para el navegador**, que no se ven en la página: el `charset`, el `viewport`, el `title` de la pestaña y, más adelante, los estilos. En el `body` va **todo lo que se ve**: títulos, párrafos, imágenes, botones.

#### ¿Para qué sirve el `meta viewport`?

Le dice al celular que use su ancho real. Sin él, el celular hace de cuenta que es una pantalla de compu de unos 980 px y achica todo: la página se ve diminuta y hay que hacer zoom para leer.

#### ¿Por qué no hay que usar `h3` solo porque "se ve más chico"?

Porque los títulos dicen **qué importancia** tiene cada parte, no qué tamaño tiene. Un lector de pantalla y un buscador usan esa jerarquía para entender la página; saltar de `h1` a `h3` es como un índice al que le falta un nivel. El tamaño se cambia con CSS.

### Micro-misión R00-N01-P1 · El esqueleto del vitral

```meta
lugar: El balcón de los Talleres
personajes: Iris, Gheco, Tesela
carta: El esqueleto | <!DOCTYPE html> · <html lang="es"> · <head> (no se ve) · <body> (todo lo que se ve)
recompensa: xp 10, oro 10
```

#### Escena
Iris despierta en un balcón de piedra, con el fragmento de vidrio todavía en la mano. Sobre su hombro aparece un gecko de luz con antiparras: **Gheco**.
—Acá los vitrales se escriben —le dice—. Y todos empiezan igual: con su esqueleto.

#### Gheco sugiere
Toda página empieza con `<!DOCTYPE html>` y tiene una raíz `<html lang="es">` con dos partes: `<head>` (lo que no se ve) y `<body>` (lo que se ve). Tu página se dibuja sola al lado mientras escribís; el **Inspector**, debajo, lee tu código (sin ejecutarlo) y te muestra qué encontró.

Cada cosa que está entre `<` y `>` es una **etiqueta**: le dice al navegador qué es cada parte (en la próxima las vas a ver con calma). En el `head`, `<meta charset="utf-8">` avisa con qué letras está escrita la página, para que se vean bien los acentos y la ñ, y `<title>` es el nombre que aparece en la pestaña del navegador.

#### Desafío
A este esqueleto de página le faltan dos cosas: la línea que avisa que es HTML y el idioma.

1. Arriba de todo, **antes** de `<html>`, agregá una línea nueva que diga: `<!DOCTYPE html>`
2. En la etiqueta `<html>`, agregá el idioma: tiene que quedar `<html lang="es">`.

El resto no se toca. Cuando esté bien, los renglones del inspector (abajo del editor) se ponen en verde.

**Se comprueba:** que esté el `<!DOCTYPE html>`, que el `html` tenga `lang="es"` y que el título siga siendo *Mi primer vitral*.

#### Pasos
1. Arriba de todo, antes de `<html>`, agregá un renglón: `<!DOCTYPE html>`
2. Cambiá `<html>` por `<html lang="es">`.
3. No toques nada más.
4. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<html>
  <head>
    <meta charset="utf-8">
    <title>Mi primer vitral</title>
  </head>
  <body>
    <p>Hola, Talleres.</p>
  </body>
</html>
```

#### Inspector
```
!doctype
html @lang
title
```

#### Salida esperada
```
!doctype: html
html @lang: es
title: Mi primer vitral
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <title>Mi primer vitral</title>
  </head>
  <body>
    <p>Hola, Talleres.</p>
  </body>
</html>
```

#### Al superarla
Una varilla de plomo se dobla sola y dibuja un marco en el aire. Gheco aplaude con la cola.

#### Imagen
- Un balcón de piedra sobre una ciudad de ventanales de colores, al atardecer; abajo, ríos de plomo fundido plateado.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) mira un marco de plomo vacío dibujado en el aire.
- Gheco (gecko de luz con antiparras) sobre su hombro.

### Micro-misión R00-N01-P2 · El título del vitral

```meta
lugar: El balcón de los Talleres
personajes: Iris, Tesela
carta: Títulos y párrafos | <h1> el título principal (uno por página) · <p> un párrafo
recompensa: xp 10, oro 10
```

#### Escena
—Un vitral sin título es un vidrio más —dice {mentor}, y le alcanza una varilla de plomo—. Decí qué es, arriba de todo.

#### Gheco sugiere
HTML es el idioma de las páginas web. Cada parte de la página va entre **etiquetas**: una que **abre** y otra que **cierra**, con una barra `/`:

```html
<p>Esto es un párrafo.</p>
```

- `<h1>…</h1>` es el título más importante de la página (hay uno solo);
- `<p>…</p>` es un párrafo.

Lo que se abre, se cierra.

#### Desafío
La página no tiene título. Le agregamos uno grande, con `h1`.

1. En el `body`, **arriba** del `<p>`, escribí una línea nueva: `<h1>¡Hola, Talleres!</h1>`

El texto tiene que ser exactamente ese, con los dos signos de exclamación (`¡` y `!`) y la coma. El párrafo queda igual, debajo.

**Se comprueba:** que el `h1` diga *¡Hola, Talleres!* y que el párrafo siga igual.

#### Pasos
1. Buscá el `<p>` adentro del `<body>`.
2. Arriba, en un renglón nuevo, escribí `<h1>¡Hola, Talleres!</h1>` (con `¡` y `!`).
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <title>Mi primer vitral</title>
  </head>
  <body>
    <p>Soy Iris y este es mi primer vitral.</p>
  </body>
</html>
```

#### Inspector
```
h1
p
```

#### Salida esperada
```
h1: ¡Hola, Talleres!
p: Soy Iris y este es mi primer vitral.
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <title>Mi primer vitral</title>
  </head>
  <body>
    <h1>¡Hola, Talleres!</h1>
    <p>Soy Iris y este es mi primer vitral.</p>
  </body>
</html>
```

#### Al superarla
Las letras del título se encienden en el plomo. {mentor} lo mira de reojo y sigue con lo suyo.

#### Imagen
- Un taller de vitralista con grandes ventanales; sobre la mesa, un vitral de plomo con un título que brilla.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) escribe con un lápiz de luz.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) la mira de reojo.

### Micro-misión R00-N01-P3 · Lo importante y lo dicho con énfasis

```meta
lugar: El taller de Tesela
personajes: Iris, Teo, Gheco
carta: strong y em | <strong> texto importante (negrita) · <em> énfasis (cursiva)
recompensa: xp 10, oro 10
```

#### Escena
Teo entra corriendo con un vitral de doce colores. —¡Miren lo que…! —Se le desarma en las manos.
Iris quiere que en su párrafo **HTML** se note más que el resto, y que *qué es* suene distinto.

#### Gheco sugiere
Adentro de un párrafo se pueden marcar palabras:

- `<strong>` marca lo **importante** (se ve en negrita);
- `<em>` marca lo dicho con *énfasis* (se ve en cursiva).

Van **adentro** del párrafo, envolviendo solo esas palabras: `<p>Hola <strong>mundo</strong></p>`.

#### Desafío
Vamos a marcar dos partes del párrafo: una como **importante** y otra con *énfasis*.

1. Rodeá la palabra `HTML` con `<strong>` y `</strong>`: `<strong>HTML</strong>`.
2. Rodeá las palabras `qué es` con `<em>` y `</em>`: `<em>qué es</em>`.

Las dos etiquetas van **adentro** del párrafo; el resto del texto queda igual.

**Se comprueba:** que adentro del párrafo, el `strong` diga *HTML* y el `em`, *qué es*.

#### Pasos
1. Buscá la palabra `HTML` en el párrafo y rodeala: `<strong>HTML</strong>`.
2. Buscá `qué es` y rodealo: `<em>qué es</em>`.
3. El resto del texto queda igual.
4. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<h1>¡Hola, Talleres!</h1>
<p>Aprendo HTML: el plomo dice qué es cada parte.</p>
```

#### Inspector
```
p strong
p em
```

#### Salida esperada
```
p strong: HTML
p em: qué es
```

#### Solución
```html
<h1>¡Hola, Talleres!</h1>
<p>Aprendo <strong>HTML</strong>: el plomo dice <em>qué es</em> cada parte.</p>
```

#### Al superarla
Teo junta los vidrios de su vitral desarmado y mira el párrafo de Iris. —¿Y el negrita no es un color? —No —dice Gheco—. Es una forma de decir «esto importa».

#### Imagen
- Un taller de vitrales con vidrios rotos de muchos colores en el piso.
- Teo (15, flaco, pelo negro enrulado con purpurina, pecas, delantal manchado de todos los colores, cinturón con frascos de vidrio molido) junta los vidrios con cara de susto.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) escribe en un cuaderno.

### Micro-misión R00-N01-P4 · Lo que se abre adentro, se cierra adentro

```meta
lugar: El taller de Tesela
personajes: Iris, Tesela, Gheco
criatura: slime
carta: Anidar bien | lo que se abre adentro se cierra adentro · <p><em>bien</em></p> · una etiqueta sin cerrar se come lo que sigue
recompensa: xp 10, oro 10
item: Fragmento Astillado
```

#### Escena
Iris apoya el fragmento en una ventana vacía, sin plomo, para ver cómo queda. El vidrio resbala, cae y **se astilla en una punta**.
—Un vidrio sin plomo es un vidrio en el piso —dice {mentor}. Y señala el vitral de Iris: un **slime** se está comiendo un cierre mal puesto.

#### Gheco sugiere
Las etiquetas se pueden meter una adentro de otra, como cajas. Se cierran en orden **inverso**: la última que abriste es la primera que cerrás.

```html
<p>Un <em>gran</em> día</p>
```

Si una queda abierta, el navegador «adivina» dónde termina… y casi siempre adivina mal: acá, el *énfasis* se contagia al párrafo de abajo.

#### Desafío
El `em` de *plomo* se abrió y nunca se cerró, y por eso el segundo párrafo también sale en cursiva.

1. En la segunda línea, justo después de `plomo` y **antes** de `</p>`, escribí `</em>`.

Queda: `<p>Primero el <em>plomo</em></p>`. Primero se cierra el `em` (el último que se abrió) y después el `p`.

**Se comprueba:** que haya un solo `em` y que diga *plomo*.

#### Pasos
1. Buscá `<em>plomo</p>`: el `em` nunca se cierra.
2. Escribí `</em>` justo después de `plomo`. Queda: `<em>plomo</em></p>`
3. Tocá **Ver**: el segundo párrafo ya no tiene que salir en cursiva.

#### Código inicial
```html
<h1>¡Hola, Talleres!</h1>
<p>Primero el <em>plomo</p>
<p>Después el color.</p>
```

#### Inspector
```
em #
p em
```

#### Salida esperada
```
em #: 1
p em: plomo
```

#### Solución
```html
<h1>¡Hola, Talleres!</h1>
<p>Primero el <em>plomo</em></p>
<p>Después el color.</p>
```

#### Al superarla
El slime se queda sin comida y se escurre por una rendija. {mentor} junta el fragmento astillado y se lo devuelve: —Guardalo. Ya le vamos a encontrar su plomo. Al fondo del taller, Iris ve una puerta vieja con un candado enorme.

#### Imagen
- Un taller de vitrales; en el piso, un fragmento de vidrio iridiscente con una punta astillada.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) lo levanta con cuidado.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) mira apenada.
- Al fondo, una puerta vieja con un candado enorme.

### Encargo R00-N01-E1 · El cartel de la panadería

```meta
obligatoria: no
entrega: codigo
entorno: navegador
monedas: 3
xp: 10
```

#### Consigna

El Gremio necesita el cartel de una panadería del barrio: el nombre (como título), el horario, el teléfono y una frase destacada ("¡Pan caliente a toda hora!"). Usá títulos, párrafos, `strong` y `em` donde corresponda.

#### Criterio de aprobación

- El nombre de la panadería es el único `h1`.
- Horario y teléfono están en párrafos.
- La frase destacada usa `strong` o `em`.
- El esqueleto está completo.

#### Cómo debe quedar

celular: capturas/R00-N01-E1-celular.webp
compu: capturas/R00-N01-E1-compu.webp

#### Código inicial

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>El cartel de la panadería</title>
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
    <title>Panadería La Ola</title>
  </head>
  <body>
    <h1>Panadería La Ola</h1>
    <p><strong>Horario:</strong> lunes a sábado, de 7 a 20.</p>
    <p><strong>Teléfono:</strong> 380 412-3456</p>
    <p><em>¡Pan caliente todas las mañanas!</em></p>
  </body>
</html>
```
