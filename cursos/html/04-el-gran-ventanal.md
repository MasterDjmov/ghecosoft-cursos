# RAMA R04 · El Gran Ventanal: la plataforma GhecoSoft-Code

```meta
tipo: tronco
posicion: 4
```

## R04-N01 · El marco: navegación

```meta
tipo: tema
padre: R03-N08
precio: 10
criatura: troll
temas: css.posicion
usa: css.frameworks, css.temas, html.semantica
```

### Crónica

El Gremio le encarga a {mentor} el trabajo más grande de los Talleres: **el gran ventanal**, la plataforma **GhecoSoft-Code**, la misma por la que se aprende en todos los mundos. {mentor} se lo pasa a Iris. Despliega el boceto —uno para la ventana de la cabaña y otro para el castillo— y le da un consejo:

—No empieces por el vidrio más lindo. Empezá por el **marco**: arriba, abajo y cómo se llega a cada parte.

Iris empieza por el marco. No tira ningún boceto en toda la mañana. Teo se preocupa y le pregunta si se siente bien.

### Objetivos

Armar el esqueleto de la página definitiva: cabecera fija con marca y estadísticas, menú principal **solo en la computadora**, barra inferior **solo en el celular**, pie, y el enlace de salto accesible.

### Antes de empezar

- Todo lo de las Plantillas del Gremio: el kit de «Componentes» es la base visual.
- El esqueleto semántico de «HTML semántico»: es el mismo, ahora con diseño.

### Explicación

#### El proyecto crece en cinco pasos
| Nodo | Agrega |
|---|---|
| **El marco: navegación** | cabecera, menú, barra inferior, pie |
| El panel central: hero y acceso | hero con la ilustración + login |
| Los vidrios de las rutas | grilla de cursos y filtros |
| El Hall of Fame | podio + lista en el celular / tabla en la compu |
| Jefe final: el Dragón de los Talleres | bóveda de tokens, revisión final y accesibilidad |

El CSS del tema es el del kit de «Componentes», con una animación más. Todas las etapas comparten el mismo tema: en la plataforma va en el bloque `<style type="text/tailwindcss">` de cada página.

#### La cabecera
- `sticky top-0 z-40 bg-fondo/85 backdrop-blur`: queda pegada y deja ver, borroso, lo que pasa por detrás.
- Contenedor: `mx-auto max-w-7xl px-4` (igual en el `main` y el pie: todo alineado).
- **Marca**: el logo de Gheco con la etiqueta `LV.14` encima (`relative` en el logo + `absolute -bottom-1.5 left-1/2 -translate-x-1/2` en la etiqueta), y "SYSTEM ONLINE" con el punto que late (`animate-latido`). La etiqueta de nivel solo se ve en el celular (`lg:hidden`): en la computadora el nivel va en la barra de la derecha.
- **Estadísticas**: en el celular, una sola pastilla `⚡ 1.450 · 🔥 12`; desde `lg`, la racha se separa en "🔥 12 días", aparece el avatar, y desde `xl` la barrita de nivel. Es el mismo dato mostrado según el espacio.
- **Menú**: `hidden lg:flex`. El enlace actual lleva `aria-current="page"` y un estilo de pastilla. `whitespace-nowrap` evita que un enlace se parta en dos líneas; y las etiquetas largas se acortan entre `lg` y `xl` ("Top 10" → "Top 10 alumnos").

#### La barra inferior (el menú del celular)
`fixed inset-x-0 bottom-0 lg:hidden` + `pb-20 lg:pb-0` en el `body` para que no tape el final. La sección activa tiene recuadro y color. Los íconos llevan `aria-hidden="true"`: el lector de pantalla lee solo el texto ("Arena"), no "espadas cruzadas Arena".

#### El enlace de salto
`sr-only focus:not-sr-only focus:fixed …`: invisible, pero al apretar Tab aparece arriba a la izquierda. Probalo.

#### El ejemplo


#### Cómo se ve el ejemplo

Tocá *Celular* y *Compu* en la vista previa: . Celular: cabecera con el logo y su `LV.14`, la pastilla de estadísticas, un recuadro punteado (lugar de las próximas secciones), el pie apilado y la barra de 4 secciones abajo con "Arena" marcada. Computadora: menú en la cabecera con "Top 10 alumnos" resaltado, nivel, ESC, racha y avatar; sin barra inferior; pie en 3 columnas.

### Código de ejemplo

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>GhecoSoft-Code · Etapa: Navegación</title>
    <meta name="description" content="Aprendé a programar avanzando por tu árbol de habilidades: C++, SDL3, OpenGL, WebAssembly y más.">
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
  <!-- pb-20: lugar para la barra inferior del celular; desde lg no hay barra -->
  <body class="pb-20 lg:pb-0">
    <!-- SECCION:salto -->
    <!-- Enlace de salto: invisible hasta que recibe el foco con Tab -->
    <a href="#contenido" class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-neon focus:px-4 focus:py-2 focus:text-fondo">Saltar al contenido</a>
    <!-- /SECCION:salto -->

    <!-- SECCION:cabecera -->
    <!-- ===== CABECERA ===== -->
    <header class="sticky top-0 z-40 border-b border-borde bg-fondo/85 backdrop-blur">
      <div class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <!-- Marca: logo con su nivel + nombre + estado -->
        <a href="#" class="flex items-center gap-3">
          <span class="relative shrink-0">
            <img src="/img/cursos/html/gheco-logo.webp" alt="" width="44" height="44" class="size-11 rounded-xl ring-1 ring-neon/50">
            <span class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded bg-violet-600 px-1 font-mono text-[9px] leading-tight font-bold text-white lg:hidden">LV.14</span>
          </span>
          <span>
            <span class="block font-display text-lg leading-tight font-bold whitespace-nowrap">GhecoSoft <span class="text-neon">-Code</span></span>
            <span class="flex items-center gap-1.5 font-mono text-[10px] tracking-widest text-slate-400 uppercase">
              <span class="size-1.5 animate-latido rounded-full bg-emerald-400"></span> System online
            </span>
          </span>
        </a>

        <!-- Menu principal: solo desde lg (en el celular esta la barra de abajo) -->
        <nav aria-label="Principal" class="hidden items-center gap-1 text-sm whitespace-nowrap lg:flex">
          <a href="#rutas" class="rounded-lg px-3 py-2 text-slate-300 hover:text-neon">Cursos</a>
          <a href="#rutas" class="rounded-lg px-3 py-2 text-slate-300 hover:text-neon">Rutas</a>
          <a href="#fama" aria-current="page" class="rounded-lg border border-neon/50 bg-neon/10 px-3 py-2 text-neon">🏆 Top 10<span class="hidden xl:inline"> alumnos</span></a>
          <a href="#" class="rounded-lg px-3 py-2 text-slate-300 hover:text-neon">Skill Tree</a>
          <a href="#boveda" class="rounded-lg px-3 py-2 text-slate-300 hover:text-neon">Bóveda<span class="hidden xl:inline"> de tokens</span></a>
        </nav>

        <!-- Estadisticas del jugador -->
        <div class="flex items-center gap-2 font-mono text-xs whitespace-nowrap">
          <span class="hidden items-center gap-2 rounded-lg border border-borde px-2.5 py-1.5 xl:flex">
            LVL 14
            <span class="h-1.5 w-12 overflow-hidden rounded-full bg-borde"><span class="block h-full w-2/3 bg-violet-500"></span></span>
          </span>
          <span class="rounded-lg border border-borde px-2.5 py-1.5"><span class="text-neon">⚡ 1.450</span><span class="hidden lg:inline"> ESC</span><span class="lg:hidden"> · <span class="text-fuego">🔥 12</span></span></span>
          <span class="hidden rounded-lg border border-fuego/40 px-2.5 py-1.5 text-fuego lg:inline">🔥 12 días</span>
          <img src="/img/cursos/html/heroe-avatar.webp" alt="Tu perfil" width="36" height="36" class="hidden size-9 rounded-full border-2 border-neon object-cover lg:block">
        </div>
      </div>
    </header>
    <!-- /SECCION:cabecera -->

    <main id="contenido" class="mx-auto max-w-7xl space-y-16 px-4 py-6 lg:space-y-24 lg:py-10">
      <!-- Lo que falta se agrega en las proximas etapas del proyecto -->
      <p class="rounded-xl border border-dashed border-borde p-6 text-center font-mono text-sm text-slate-500">Próximas secciones: prácticas siguientes del proyecto (hasta la 22).</p>



    </main>

    <!-- SECCION:pie -->
    <!-- ===== PIE ===== -->
    <footer class="border-t border-borde">
      <div class="mx-auto grid max-w-7xl gap-6 px-4 py-8 text-sm md:grid-cols-[2fr_1fr_1fr] md:items-center">
        <div class="flex items-center gap-3">
          <img src="/img/cursos/html/gheco-logo.webp" alt="" width="36" height="36" class="size-9 rounded-lg">
          <p><span class="font-display font-bold">GhecoSoft-Code Platform</span><br><span class="text-xs text-slate-500">Formación avanzada en bajo nivel, motores de videojuegos y compilación real.</span></p>
        </div>
        <ul class="space-y-1 font-mono text-xs text-slate-400">
          <li><span class="text-emerald-400">●</span> Cloud Compiler Clang 18: online</li>
          <li><span class="text-emerald-400">●</span> GCC 14 / Emscripten: 99.98% uptime</li>
        </ul>
        <p class="font-mono text-xs text-slate-500 md:text-right">© 2026 GhecoSoft-Code.<br>Obsidian Design Protocol v4.2</p>
      </div>
    </footer>
    <!-- /SECCION:pie -->

    <!-- SECCION:barra -->
    <!-- ===== BARRA INFERIOR (solo celular y tablet) ===== -->
    <nav aria-label="Secciones" class="fixed inset-x-0 bottom-0 z-40 border-t border-borde bg-panel/95 backdrop-blur lg:hidden">
      <div class="mx-auto flex max-w-lg">
        <a href="#rutas" class="flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] text-slate-400 hover:text-neon"><span aria-hidden="true" class="text-lg">🗺</span>Campañas</a>
        <a href="#" class="flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] text-slate-400 hover:text-neon"><span aria-hidden="true" class="text-lg">📖</span>Lecciones</a>
        <a href="#fama" aria-current="page" class="my-1 flex flex-1 flex-col items-center gap-0.5 rounded-xl border border-neon/50 bg-neon/10 py-1 text-[11px] text-neon"><span aria-hidden="true" class="text-lg">⚔</span>Arena</a>
        <a href="#" class="flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] text-slate-400 hover:text-neon"><span aria-hidden="true" class="text-lg">🌳</span>Árbol</a>
      </div>
    </nav>
    <!-- /SECCION:barra -->
  </body>
</html>
```

### Así se ve

celular: capturas/R04-N01-ejemplo-celular.webp
compu: capturas/R04-N01-ejemplo-compu.webp

### ¿Para qué sirve?

Toda aplicación web tiene este marco: una cabecera con la marca y el usuario, un menú, y en el celular una barra abajo, al alcance del pulgar (como Instagram o Mercado Libre). Armarlo bien —accesible, que no tape contenido, que se adapte— es lo primero que se hace en cualquier proyecto.

### Errores habituales

**Troll: la cabecera queda debajo del contenido** al hacer scroll: falta `z-40` (o algo de adentro tiene un `z` mayor).

**Ogro: el menú se parte en dos líneas** entre 1024 y 1280 px. Medí en DevTools a 1024: acortá etiquetas, usá `whitespace-nowrap` o mostrá el menú desde `xl`.

**Troll: los enlaces `#seccion` quedan tapados por la cabecera fija.** Las secciones llevan `scroll-mt-24` (margen al hacer scroll hasta ellas).

### Micro-misión R04-N01-P5 · El menú desplegable

```meta
lugar: La Gran Catedral de los Vitrales
personajes: Iris, Gheco, Nora
recompensa: xp 15, monedas 6
antes: R04-N01-M1
```

#### Escena
En la Catedral, el menú de la cabecera no entra en el celular. Nora propone un botón que lo abra.
—Sin trucos de JavaScript —dice Iris—. Con lo que trae el HTML.

#### Gheco sugiere
`<details>` se abre y se cierra solo al tocar su `<summary>`. `lg:hidden` lo esconde en la compu, donde el menú ya se ve entero. El botón necesita un texto para quien no ve: `aria-label`.

En el CSS del ejemplo, `transform: translateY(…)` **mueve** un elemento para arriba o para abajo sin correr a los demás.

#### Desafío
Un menú para el celular que se abre y se cierra solo, sin JavaScript. Escribí todo **adentro del `<body>`**.

1. Un `<details class="lg:hidden">` y su `</details>` (en la compu se esconde). Lo que sigue va adentro.
2. El botón que lo abre: `<summary aria-label="Abrir el menú">Menú</summary>`. El `aria-label` es el nombre que lee quien no ve.
3. Debajo del `summary`, un `nav` con **cuatro** enlaces.

No uses `script`: `details` ya sabe abrirse y cerrarse.

**Se comprueba:** un `details` con `lg:hidden`, un `summary` con `aria-label` directamente adentro, cuatro enlaces en el `nav` de adentro y ningún `script`.

#### Pasos
1. En el `body`: `<details class="lg:hidden">`.
2. Adentro: `<summary aria-label="Abrir el menú">Menú</summary>`.
3. Debajo: `<nav>` con cuatro `<a href="#">…</a>` y `</nav>`.
4. Cerrá con `</details>`.
5. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>El menú desplegable</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
details[class~="lg:hidden"] #
details > summary[aria-label] #
details nav a #
script #
```

#### Salida esperada
```
details[class~="lg:hidden"] #: 1
details > summary[aria-label] #: 1
details nav a #: 4
script #: 0
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Menú desplegable sin JavaScript</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
    <header class="border-b border-borde">
      <div class="flex items-center justify-between px-4 py-3">
        <a href="#" class="flex items-center gap-2 font-display font-bold"><img src="/img/cursos/html/gheco-logo.webp" alt="" width="36" height="36" class="size-9 rounded-lg"> GhecoSoft</a>
        <!-- details/summary: se abre y se cierra sin JavaScript. Solo en el celular -->
        <details class="group relative lg:hidden">
          <summary class="btn btn-secundario cursor-pointer list-none px-3 py-2" aria-label="Abrir menú"><span class="group-open:hidden" aria-hidden="true">☰</span><span class="hidden group-open:inline" aria-hidden="true">✕</span></summary>
          <nav aria-label="Principal (celular)" class="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-borde bg-panel p-2 shadow-xl">
            <a href="#" class="block rounded-lg px-3 py-2 hover:bg-neon/10">Cursos</a>
            <a href="#" class="block rounded-lg px-3 py-2 hover:bg-neon/10">Rutas</a>
            <a href="#" aria-current="page" class="block rounded-lg bg-neon/10 px-3 py-2 text-neon">Top 10</a>
            <a href="#" class="block rounded-lg px-3 py-2 hover:bg-neon/10">Bóveda</a>
          </nav>
        </details>
        <nav aria-label="Principal" class="hidden gap-4 lg:flex"><a href="#">Cursos</a><a href="#">Rutas</a><a href="#" class="text-neon">Top 10</a><a href="#">Bóveda</a></nav>
      </div>
    </header>
    <main class="p-4 text-slate-400">Tocá ☰ (en el celular).</main>
  </body>
</html>
```

#### Al superarla
El botón abre y cierra el menú sin una línea de JavaScript. Nora lo prueba en la cabaña y en el castillo: anda en los dos.

#### Imagen
- La nave de una catedral de vitrales con un cofrecito de vidrio que se abre y deja ver cuatro vitrales chicos.
- Nora abre el cofrecito; Iris señala los vitrales; Gheco se asoma desde adentro.

### Micro-misión R04-N01-P6 · La barra con indicador

```meta
lugar: La Gran Catedral de los Vitrales
personajes: Iris, Gheco, Tesela
recompensa: xp 15, monedas 6
antes: R04-N01-M2
```

#### Escena
La barra de secciones de la Catedral no dice dónde estás. Tesela quiere una rayita arriba de la sección activa.
—Sin agregar nada al HTML. Que la rayita la dibuje el CSS.

#### Gheco sugiere
`aria-current="page"` marca la sección activa. Un pseudo-elemento con `before:` dibuja algo arriba sin tocar el HTML: `before:absolute before:top-0 before:h-0.5`.

#### Desafío
La barra de abajo, con una rayita en la sección donde estás. Escribí todo **adentro del `<body>`**.

1. Un `nav` con **cinco** enlaces, todos con la clase `flex-1` (podés sumarle `flex` al `nav` para ponerlos en fila).
2. Al enlace de la sección actual sumale `aria-current="page"` y las clases `relative before:absolute before:top-0`. Por ejemplo:
   `<a href="#" aria-current="page" class="flex-1 relative before:absolute before:top-0 before:h-0.5">Árbol</a>`

`before:` dibuja la rayita arriba del enlace sin agregar HTML. Solo **uno** lleva `aria-current`.

**Se comprueba:** cinco enlaces con `flex-1` en el `nav`, uno solo con `aria-current="page"`, y ese con `relative`, `before:absolute` y `before:top-0`.

#### Pasos
1. En el `body`: `<nav class="flex">` con cinco `<a href="#" class="flex-1">…</a>` y `</nav>`.
2. A uno solo, cambialo por `<a href="#" aria-current="page" class="flex-1 relative before:absolute before:top-0 before:h-0.5">Árbol</a>`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>La barra con indicador</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
nav > a[class~="flex-1"] #
nav > a[aria-current="page"] #
a[aria-current="page"][class~="relative"][class~="before:absolute"][class~="before:top-0"] #
```

#### Salida esperada
```
nav > a[class~="flex-1"] #: 5
nav > a[aria-current="page"] #: 1
a[aria-current="page"][class~="relative"][class~="before:absolute"][class~="before:top-0"] #: 1
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Barra inferior con indicador</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
  <body class="min-h-screen pb-20">
    <main class="p-4 text-slate-400">La sección activa tiene una rayita arriba.</main>
    <nav aria-label="Secciones" class="fixed inset-x-0 bottom-0 flex border-t border-borde bg-panel text-[11px]">
      <a href="#" class="flex flex-1 flex-col items-center py-2 text-slate-400"><span aria-hidden="true" class="text-lg">🗺</span>Campañas</a>
      <a href="#" class="flex flex-1 flex-col items-center py-2 text-slate-400"><span aria-hidden="true" class="text-lg">📖</span>Lecciones</a>
      <!-- before: un pseudo-elemento: la rayita de arriba -->
      <a href="#" aria-current="page" class="relative flex flex-1 flex-col items-center py-2 text-neon before:absolute before:top-0 before:h-0.5 before:w-10 before:rounded-full before:bg-neon"><span aria-hidden="true" class="text-lg">⚔</span>Arena</a>
      <a href="#" class="flex flex-1 flex-col items-center py-2 text-slate-400"><span aria-hidden="true" class="text-lg">🌳</span>Árbol</a>
      <a href="#" class="flex flex-1 flex-col items-center py-2 text-slate-400"><span aria-hidden="true" class="text-lg">👤</span>Perfil</a>
    </nav>
  </body>
</html>
```

#### Al superarla
La rayita se enciende arriba de la sección activa. Tesela cambia de sección diez veces, solo para verla moverse.

#### Imagen
- Una barra de cinco vitrales en el piso de la Catedral, con una rayita de luz cian arriba del del medio.
- Tesela salta de vitral en vitral; Iris sigue la rayita con el dedo; Gheco se para en el del medio.

### Prueba del sello

#### ¿Por qué el menú principal y la barra inferior son dos `nav` distintos? ¿Cómo los distingue un lector de pantalla?

Porque son dos menús distintos: uno se ve solo en la compu (arriba) y el otro solo en el celular (abajo). El lector de pantalla los distingue por su nombre: cada `nav` lleva un `aria-label` distinto ("Principal", "Secciones").

#### ¿Para qué sirve `pb-20 lg:pb-0` en el `body`?

Deja lugar abajo para la barra fija del celular, así no tapa el final de la página. Desde `lg` la barra no existe, entonces el relleno vuelve a cero.

#### ¿Por qué los íconos de la barra llevan `aria-hidden="true"`?

Para que el lector de pantalla lea solo el texto ("Arena") y no la descripción del ícono ("espadas cruzadas Arena"). El ícono es decoración; el texto es la información.

### Micro-misión R04-N01-P1 · La cornisa que no se va

```meta
lugar: La Gran Catedral de los Vitrales
personajes: Iris, Tesela
carta: sticky con clases | sticky top-0 z-10 · queda arriba al bajar y por encima del resto
recompensa: xp 10, oro 10
```

#### Escena
El Gremio le encarga a {mentor} **el gran ventanal**: la plataforma **GhecoSoft-Code**, la misma por la que se aprende en todos los mundos. {mentor} se lo pasa a Iris. —Empezá por el **marco**: arriba, abajo y cómo se llega a cada parte.

#### Gheco sugiere
`sticky top-0` la deja pegada arriba al bajar, y `z-10` la pone por encima de lo que pasa por debajo.

#### Desafío
Al bajar por la página, la cabecera se va. Queremos que quede pegada arriba y por encima del resto.

1. En el `class` del `header`, **al principio** (antes de `bg-slate-950/90`), escribí `sticky top-0 z-10` y un espacio.

Queda: `class="sticky top-0 z-10 bg-slate-950/90 p-4 text-slate-100"`. Bajá en la vista previa para probarlo.

**Se comprueba:** que el `class` del `header` sea exactamente `sticky top-0 z-10 bg-slate-950/90 p-4 text-slate-100`.

#### Pasos
1. En el `class` del `header`, al principio, escribí `sticky top-0 z-10 `.
2. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<header class="bg-slate-950/90 p-4 text-slate-100">GhecoSoft-Code</header>
<main class="h-[200rem] p-4">El gran ventanal…</main>
```

#### Inspector
```
header @class
```

#### Salida esperada
```
header @class: sticky top-0 z-10 bg-slate-950/90 p-4 text-slate-100
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<header class="sticky top-0 z-10 bg-slate-950/90 p-4 text-slate-100">GhecoSoft-Code</header>
<main class="h-[200rem] p-4">El gran ventanal…</main>
```

#### Al superarla
La cornisa acompaña al bajar. Iris no tira ningún boceto en toda la mañana. Teo se preocupa y le pregunta si se siente bien.

#### Imagen
- Una catedral gótica enorme con un ventanal en obra, andamios y una cornisa ya colocada.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) en un andamio.
- Teo (15, flaco, pelo negro enrulado con purpurina, pecas, delantal manchado de todos los colores, cinturón con frascos de vidrio molido) abajo, preocupado.

### Micro-misión R04-N01-P2 · La barra de la cabaña

```meta
lugar: La Gran Catedral de los Vitrales
personajes: Iris, Gheco
carta: fixed | fixed inset-x-0 bottom-0 · una barra pegada abajo · md:hidden la saca en el castillo
recompensa: xp 10, oro 10
```

#### Escena
En la cabaña, el menú va abajo, al alcance del pulgar. En el castillo no hace falta: ya está arriba.

#### Gheco sugiere
`fixed inset-x-0 bottom-0` la pega abajo de todo, de lado a lado; `md:hidden` la esconde desde la ventana mediana.

#### Desafío
Queremos esta barra pegada abajo de todo en el celular, y escondida en pantallas más grandes.

1. En el `class` del `nav`, **al principio** (antes de `flex`), escribí `fixed inset-x-0 bottom-0 md:hidden` y un espacio.

`fixed bottom-0` la pega abajo, `inset-x-0` la estira de lado a lado y `md:hidden` la esconde desde la pantalla mediana. Probalo en *Celular* y en *Compu*.

**Se comprueba:** que el `class` del `nav` sea exactamente `fixed inset-x-0 bottom-0 md:hidden flex justify-around bg-slate-900 p-3 text-slate-100`.

#### Pasos
1. En el `class` del `nav`, al principio, escribí `fixed inset-x-0 bottom-0 md:hidden `.
2. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<nav class="flex justify-around bg-slate-900 p-3 text-slate-100">
  <a href="#">Inicio</a>
  <a href="#">Árbol</a>
  <a href="#">Liga</a>
</nav>
```

#### Inspector
```
nav @class
```

#### Salida esperada
```
nav @class: fixed inset-x-0 bottom-0 md:hidden flex justify-around bg-slate-900 p-3 text-slate-100
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<nav class="fixed inset-x-0 bottom-0 md:hidden flex justify-around bg-slate-900 p-3 text-slate-100">
  <a href="#">Inicio</a>
  <a href="#">Árbol</a>
  <a href="#">Liga</a>
</nav>
```

#### Al superarla
En *Celular* la barra queda abajo; en *Compu* desaparece. Gheco se acuesta encima, como en una hamaca.

#### Imagen
- Una ventanita de cabaña con una barra de vidrio pegada abajo.
- Gheco (gecko de luz con antiparras) acostado sobre la barra.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) mira.

### Micro-misión R04-N01-P3 · El atajo escondido

```meta
lugar: La Gran Catedral de los Vitrales
personajes: Iris, Nora
carta: sr-only | lo lee el lector de pantalla pero no se ve · focus:not-sr-only lo muestra al llegar con el teclado
recompensa: xp 10, oro 10
```

#### Escena
Nora pide el atajo de siempre, «Saltar al contenido». Teo dice que queda feo arriba de todo.

#### Gheco sugiere
`sr-only` lo esconde a la vista pero no al lector de pantalla; `focus:not-sr-only` lo muestra cuando se llega con el teclado.

#### Desafío
El enlace «Saltar al contenido» es para quien usa el teclado. Queremos que no se vea, salvo cuando se llega a él con la tecla Tab.

1. Agregale al enlace el atributo: `class="sr-only focus:not-sr-only"`

`sr-only` lo esconde (pero el lector de pantalla lo lee) y `focus:not-sr-only` lo muestra cuando tiene el foco. Probalo con Tab en la vista previa.

**Se comprueba:** que el `class` del enlace de salto sea exactamente `sr-only focus:not-sr-only`.

#### Pasos
1. En el enlace `<a href="#contenido">`, después del `href`, agregá ` class="sr-only focus:not-sr-only"`.
2. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<a href="#contenido">Saltar al contenido</a>
<header class="p-4">GhecoSoft-Code</header>
<main id="contenido" class="p-4">El gran ventanal…</main>
```

#### Inspector
```
a[href="#contenido"] @class
```

#### Salida esperada
```
a[href="#contenido"] @class: sr-only focus:not-sr-only
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<a href="#contenido" class="sr-only focus:not-sr-only">Saltar al contenido</a>
<header class="p-4">GhecoSoft-Code</header>
<main id="contenido" class="p-4">El gran ventanal…</main>
```

#### Al superarla
Teo no lo ve. Nora aprieta Tab y aparece. Los dos contentos.

#### Imagen
- Un ventanal con un cartel de atajo que aparece solo cuando alguien se acerca con un bastón.
- Nora (30, ciega, alta, piel oscura, trenzas finas con un broche de vidrio, túnica gris perla, guantes sin dedos, bastón de vidrio) con su bastón de vidrio.
- Teo (15, flaco, pelo negro enrulado con purpurina, pecas, delantal manchado de todos los colores, cinturón con frascos de vidrio molido) no lo ve y se encoge de hombros.

### Micro-misión R04-N01-P4 · Dos menús con nombre

```meta
lugar: La Gran Catedral de los Vitrales
personajes: Iris, Nora
carta: aria-label | le pone nombre a lo que no tiene texto visible · dos nav: «Principal» y «Atajos»
recompensa: xp 10, oro 10
```

#### Escena
El ventanal tiene dos menús: el de arriba y la barra de abajo. Nora los encuentra a los dos, pero se llaman igual: «navegación».

#### Gheco sugiere
Si hay dos `nav`, cada uno necesita un nombre: `aria-label="Principal"` y `aria-label="Atajos"`.

#### Desafío
Hay dos menús, y quien usa lector de pantalla no sabe cuál es cuál. Les ponemos nombre.

1. En el **primer** `nav`, agregá `aria-label="Principal"`: `<nav aria-label="Principal" class="...">`.
2. En el **segundo** `nav`, agregá `aria-label="Atajos"`.

Las clases no se tocan.

**Se comprueba:** que el primer `nav` se llame *Principal* y el segundo *Atajos*.

#### Pasos
1. En el primer `<nav`, escribí ` aria-label="Principal"` antes de `class`.
2. En el segundo, ` aria-label="Atajos"`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<nav class="hidden md:flex gap-4 p-4"><a href="#">Cursos</a><a href="#">Liga</a></nav>
<nav class="flex gap-4 p-4 md:hidden"><a href="#">Inicio</a><a href="#">Árbol</a></nav>
```

#### Inspector
```
nav @aria-label
```

#### Salida esperada
```
nav @aria-label: Principal
nav @aria-label: Atajos
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<nav aria-label="Principal" class="hidden md:flex gap-4 p-4"><a href="#">Cursos</a><a href="#">Liga</a></nav>
<nav aria-label="Atajos" class="flex gap-4 p-4 md:hidden"><a href="#">Inicio</a><a href="#">Árbol</a></nav>
```

#### Al superarla
—Navegación principal. Navegación de atajos —lee Nora—. Ahora sí sé cuál es cuál.

#### Imagen
- Dos menús de vidrio, uno arriba y uno abajo, cada uno con su placa grabada.
- Nora (30, ciega, alta, piel oscura, trenzas finas con un broche de vidrio, túnica gris perla, guantes sin dedos, bastón de vidrio) toca las placas.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) las grabó.

### Encargo R04-N01-E1 · El armazón del delivery

```meta
obligatoria: no
entrega: codigo
entorno: navegador
monedas: 3
xp: 10
```

#### Consigna

Una app de delivery necesita su armazón: cabecera con el logo y el carrito, menú en la compu y barra inferior en el celular.

#### Criterio de aprobación

- Cabecera con logo y carrito.
- Menú visible solo en la compu y barra inferior solo en el celular.
- La barra no tapa el final de la página.

#### Cómo debe quedar

celular: capturas/R04-N01-E1-celular.webp
compu: capturas/R04-N01-E1-compu.webp

#### Código inicial

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>El armazón del delivery</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
    <title>App de delivery</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
  <body class="min-h-screen bg-white pb-20 text-slate-800 lg:pb-0">
    <header class="sticky top-0 border-b bg-white/90 backdrop-blur">
      <div class="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <a href="#" class="text-xl font-black text-red-600">Pedí<span class="text-slate-800">Ya</span></a>
        <nav aria-label="Principal" class="hidden gap-6 lg:flex"><a href="#">Restaurantes</a><a href="#">Mercados</a><a href="#">Farmacias</a></nav>
        <a href="#" class="rounded-full bg-red-600 px-4 py-1.5 text-sm font-semibold text-white">🛒 3</a>
      </div>
    </header>
    <main class="mx-auto max-w-6xl p-4">Contenido</main>
    <nav aria-label="Secciones" class="fixed inset-x-0 bottom-0 flex border-t bg-white text-xs lg:hidden">
      <a href="#" aria-current="page" class="flex flex-1 flex-col items-center py-2 text-red-600"><span aria-hidden="true">🏠</span>Inicio</a>
      <a href="#" class="flex flex-1 flex-col items-center py-2"><span aria-hidden="true">🔍</span>Buscar</a>
      <a href="#" class="flex flex-1 flex-col items-center py-2"><span aria-hidden="true">📦</span>Pedidos</a>
    </nav>
  </body>
</html>
```

## R04-N02 · El panel central: hero y acceso

```meta
tipo: tema
padre: R04-N01
precio: 10
criatura: troll
temas: css.posicion
usa: html.formularios, css.frameworks
```

### Crónica

El panel central del ventanal es el que todos miran primero: la figura del aprendiz con su buzo de circuitos, la promesa del taller y, al costado, la puerta de entrada.

—El texto tiene que leerse **sobre** la ilustración, sin taparla —dice {mentor}—. Son tres capas de vidrio, una encima de la otra. Pensalas en orden.

Nora pasa la mano por el panel. —¿Qué dice la figura? —Iris ya le había escrito el nombre.

### Objetivos

Construir el **hero** (texto sobre una ilustración de fondo con degradé) y el **portal de acceso** (formulario de login), que en el celular van uno abajo del otro y en la computadora en dos columnas.

### Antes de empezar

- Etapa 18. Formularios («Formularios»), estados de los campos («Estados y transiciones»), imágenes con `srcset` («Texto, enlaces e imágenes»).

### Explicación

#### La tarjeta del hero
`overflow-hidden rounded-3xl border bg-panel lg:grid lg:grid-cols-[1.5fr_1fr]`: una sola caja con bordes redondeados; desde `lg`, dos columnas (texto más ancho que el login). `overflow-hidden` recorta la imagen en las esquinas redondeadas.

#### Texto sobre una imagen: las capas
```
┌──────────────── div relative isolate ──────────────────┐
│ img absolute -z-10 (la ilustración, a la derecha)      │  capa del fondo
│ div absolute inset-0 -z-10 (degradé)                    │  capa del medio
│ etiqueta, h1, párrafo, botones (normales)               │  capa de arriba
└──────────────────────────────────────────────────────────┘
```
- `isolate` crea un "grupo de capas" propio: los `-z-10` quedan detrás del texto pero
  **adentro** de la tarjeta (sin `isolate`, se irían detrás del fondo de la página).
- La imagen: `absolute top-0 right-0 h-full w-auto max-w-none object-cover`: ocupa todo el alto y se pega a la derecha.
- El degradé hace legible el texto. **Mobile first**: en el celular va de abajo hacia arriba (`bg-linear-to-t`), porque el texto está abajo y el personaje arriba; desde `lg`, de izquierda a derecha (`lg:bg-linear-to-r`), porque el texto va a la izquierda.
- `justify-end` + `min-h-[36rem]` en el celular: el texto baja y deja ver al personaje arriba, como en esta plataforma.
- La ilustración es **decorativa** (`alt=""`): lo importante está en el texto. Usa `srcset` con dos tamaños (448 y 896 px).

#### El portal (login)
El formulario del 04 con el kit del 17: etiquetas `etiqueta-mono`, campos con `focus:ring`, error con `peer` + `user-invalid`, "¿Olvidaste tu contraseña?" alineado con su etiqueta (`flex items-baseline justify-between`), un divisor "o seguí con tu email" hecho con dos líneas `h-px flex-1` y una tarjeta de **misión en curso**. `accent-cyan-400` pinta la casilla nativa con el color del tema.

#### Botones del hero
En el celular, "Continuar campaña" ocupa el resto (`flex-1`) y el segundo dice solo "Top 10"; desde `sm`, cada uno mide lo suyo y el segundo dice "Ver leaderboard".

#### Cómo se ve el ejemplo

Tocá *Celular* y *Compu* en la vista previa: . Celular: el aprendiz arriba, que se funde hacia abajo con el texto, los dos botones en una fila y el portal debajo. Computadora: el texto a la izquierda con el personaje detrás y a la derecha, y el portal en su columna con borde a la izquierda.

### Código de ejemplo

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>GhecoSoft-Code · Etapa: Hero y login</title>
    <meta name="description" content="Aprendé a programar avanzando por tu árbol de habilidades: C++, SDL3, OpenGL, WebAssembly y más.">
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
  <!-- pb-20: lugar para la barra inferior del celular; desde lg no hay barra -->
  <body class="pb-20 lg:pb-0">
    <!-- SECCION:salto -->
    <!-- Enlace de salto: invisible hasta que recibe el foco con Tab -->
    <a href="#contenido" class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-neon focus:px-4 focus:py-2 focus:text-fondo">Saltar al contenido</a>
    <!-- /SECCION:salto -->

    <!-- SECCION:cabecera -->
    <!-- ===== CABECERA ===== -->
    <header class="sticky top-0 z-40 border-b border-borde bg-fondo/85 backdrop-blur">
      <div class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <!-- Marca: logo con su nivel + nombre + estado -->
        <a href="#" class="flex items-center gap-3">
          <span class="relative shrink-0">
            <img src="/img/cursos/html/gheco-logo.webp" alt="" width="44" height="44" class="size-11 rounded-xl ring-1 ring-neon/50">
            <span class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded bg-violet-600 px-1 font-mono text-[9px] leading-tight font-bold text-white lg:hidden">LV.14</span>
          </span>
          <span>
            <span class="block font-display text-lg leading-tight font-bold whitespace-nowrap">GhecoSoft <span class="text-neon">-Code</span></span>
            <span class="flex items-center gap-1.5 font-mono text-[10px] tracking-widest text-slate-400 uppercase">
              <span class="size-1.5 animate-latido rounded-full bg-emerald-400"></span> System online
            </span>
          </span>
        </a>

        <!-- Menu principal: solo desde lg (en el celular esta la barra de abajo) -->
        <nav aria-label="Principal" class="hidden items-center gap-1 text-sm whitespace-nowrap lg:flex">
          <a href="#rutas" class="rounded-lg px-3 py-2 text-slate-300 hover:text-neon">Cursos</a>
          <a href="#rutas" class="rounded-lg px-3 py-2 text-slate-300 hover:text-neon">Rutas</a>
          <a href="#fama" aria-current="page" class="rounded-lg border border-neon/50 bg-neon/10 px-3 py-2 text-neon">🏆 Top 10<span class="hidden xl:inline"> alumnos</span></a>
          <a href="#" class="rounded-lg px-3 py-2 text-slate-300 hover:text-neon">Skill Tree</a>
          <a href="#boveda" class="rounded-lg px-3 py-2 text-slate-300 hover:text-neon">Bóveda<span class="hidden xl:inline"> de tokens</span></a>
        </nav>

        <!-- Estadisticas del jugador -->
        <div class="flex items-center gap-2 font-mono text-xs whitespace-nowrap">
          <span class="hidden items-center gap-2 rounded-lg border border-borde px-2.5 py-1.5 xl:flex">
            LVL 14
            <span class="h-1.5 w-12 overflow-hidden rounded-full bg-borde"><span class="block h-full w-2/3 bg-violet-500"></span></span>
          </span>
          <span class="rounded-lg border border-borde px-2.5 py-1.5"><span class="text-neon">⚡ 1.450</span><span class="hidden lg:inline"> ESC</span><span class="lg:hidden"> · <span class="text-fuego">🔥 12</span></span></span>
          <span class="hidden rounded-lg border border-fuego/40 px-2.5 py-1.5 text-fuego lg:inline">🔥 12 días</span>
          <img src="/img/cursos/html/heroe-avatar.webp" alt="Tu perfil" width="36" height="36" class="hidden size-9 rounded-full border-2 border-neon object-cover lg:block">
        </div>
      </div>
    </header>
    <!-- /SECCION:cabecera -->

    <main id="contenido" class="mx-auto max-w-7xl space-y-16 px-4 py-6 lg:space-y-24 lg:py-10">
      <!-- Lo que falta se agrega en las proximas etapas del proyecto -->
      <p class="rounded-xl border border-dashed border-borde p-6 text-center font-mono text-sm text-slate-500">Próximas secciones: prácticas siguientes del proyecto (hasta la 22).</p>
      <!-- SECCION:hero -->
      <!-- ===== HERO + LOGIN ===== -->
      <section aria-labelledby="titulo-hero" class="overflow-hidden rounded-3xl border border-borde bg-panel lg:grid lg:grid-cols-[1.5fr_1fr]">
        <!-- Lado izquierdo: ilustracion de fondo + texto -->
        <div class="fondo-cuadricula relative isolate flex min-h-[36rem] flex-col justify-end p-6 sm:min-h-[30rem] sm:p-10 lg:min-h-[34rem]">
          <img src="/img/cursos/html/heroe-448.webp" srcset="/img/cursos/html/heroe-448.webp 448w, /img/cursos/html/heroe-896.webp 896w" sizes="(min-width: 64rem) 30rem, 70vw" alt="" width="448" height="600" class="absolute top-0 right-0 -z-10 h-full w-auto max-w-none object-cover opacity-80">
          <!-- Degrade para que el texto se lea sobre la imagen -->
          <div class="absolute inset-0 -z-10 bg-linear-to-t from-panel from-30% via-panel/70 to-transparent lg:bg-linear-to-r lg:via-panel/70 lg:to-transparent"></div>

          <p class="etiqueta-mono inline-flex w-fit items-center gap-2 rounded-full border border-neon/40 bg-fondo/60 px-3 py-1 text-[10px] text-neon">
            <span class="size-1.5 animate-latido rounded-full bg-neon"></span> Plataforma de cursos <span class="hidden sm:inline">· Temporada 04</span>
          </p>
          <h1 id="titulo-hero" class="mt-4 max-w-xl text-3xl leading-tight font-bold sm:text-4xl lg:text-5xl">
            Aprendé a programar avanzando por tu <span class="texto-neon text-neon">árbol de habilidades</span>.
          </h1>
          <p class="mt-3 max-w-lg text-slate-300 lg:text-lg">
            Compilá algoritmos reales, desbloqueá nodos tecnológicos de bajo nivel (C++, SDL3, OpenGL, WASM) y competí por el rango Supremo del salón de la fama.
          </p>
          <div class="mt-6 flex gap-3">
            <a href="#rutas" class="btn btn-primario flex-1 sm:flex-none">▷ Continuar campaña</a>
            <a href="#fama" class="btn btn-secundario"><span class="sm:hidden">Top 10</span><span class="hidden sm:inline">Ver leaderboard <span class="ml-1 rounded bg-neon/10 px-1.5 text-xs">Top 10</span></span></a>
          </div>
        </div>

        <!-- Lado derecho: el portal (login). En el celular va debajo -->
        <div class="border-t border-borde bg-fondo/40 p-6 sm:p-10 lg:border-t-0 lg:border-l">
          <p class="etiqueta-mono text-center text-[10px] text-slate-500">Portal del desarrollador</p>
          <h2 class="mt-2 text-center text-2xl font-bold">Entrá a tu cuenta</h2>
          <p class="mt-1 text-center text-sm text-slate-400">Ingresá tu usuario y contraseña para retomar tu entrenamiento.</p>

          <form action="#" method="post" class="mt-6 space-y-4">
            <button type="button" class="btn w-full border border-borde bg-panel py-2.5 text-sm text-slate-200 hover:border-neon/60">🔑 Entrar con llave de acceso (Passkey)</button>
            <p class="flex items-center gap-3 font-mono text-[10px] tracking-widest text-slate-500 uppercase" aria-hidden="true">
              <span class="h-px flex-1 bg-borde"></span> o seguí con tu email <span class="h-px flex-1 bg-borde"></span>
            </p>
            <div class="space-y-1">
              <label for="usuario" class="etiqueta-mono block text-[10px] text-slate-400">Usuario o email</label>
              <input id="usuario" name="usuario" type="text" autocomplete="username" required placeholder="cliente" class="peer w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 placeholder:text-slate-600 focus:border-neon focus:ring-2 focus:ring-neon/30 focus:outline-none user-invalid:border-rose-400">
              <p class="hidden text-xs text-rose-400 peer-user-invalid:block">Completá tu usuario o email.</p>
            </div>
            <div class="space-y-1">
              <div class="flex items-baseline justify-between">
                <label for="clave" class="etiqueta-mono text-[10px] text-slate-400">Contraseña</label>
                <a href="#" class="text-xs text-neon hover:underline">¿Olvidaste tu contraseña?</a>
              </div>
              <input id="clave" name="clave" type="password" autocomplete="current-password" required minlength="8" class="w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 focus:border-neon focus:ring-2 focus:ring-neon/30 focus:outline-none">
            </div>
            <label class="flex items-center gap-2 text-sm text-slate-300">
              <input type="checkbox" name="recordarme" checked class="size-4 accent-cyan-400"> Recordarme en esta terminal
            </label>
            <button type="submit" class="btn btn-primario w-full tracking-wider uppercase">Entrar a la terminal →</button>
          </form>
          <p class="mt-4 text-center text-sm text-slate-400">¿No tenés cuenta aún? <a href="#" class="font-semibold text-neon hover:underline">Registrate gratis</a></p>

          <!-- Mision en curso -->
          <div class="mt-6 flex items-center gap-3 rounded-xl border border-borde bg-panel p-3">
            <span class="size-2 shrink-0 rounded-full bg-emerald-400"></span>
            <p class="min-w-0 flex-1 text-xs">
              <span class="etiqueta-mono block text-[10px] text-neon">Misión en curso</span>
              <span class="block truncate text-slate-300">04-C++ Moderno: Smart Pointers</span>
            </p>
            <span class="rounded-md bg-neon/10 px-2 py-1 font-mono text-xs text-neon">75%</span>
          </div>
        </div>
      </section>
      <!-- /SECCION:hero -->



    </main>

    <!-- SECCION:pie -->
    <!-- ===== PIE ===== -->
    <footer class="border-t border-borde">
      <div class="mx-auto grid max-w-7xl gap-6 px-4 py-8 text-sm md:grid-cols-[2fr_1fr_1fr] md:items-center">
        <div class="flex items-center gap-3">
          <img src="/img/cursos/html/gheco-logo.webp" alt="" width="36" height="36" class="size-9 rounded-lg">
          <p><span class="font-display font-bold">GhecoSoft-Code Platform</span><br><span class="text-xs text-slate-500">Formación avanzada en bajo nivel, motores de videojuegos y compilación real.</span></p>
        </div>
        <ul class="space-y-1 font-mono text-xs text-slate-400">
          <li><span class="text-emerald-400">●</span> Cloud Compiler Clang 18: online</li>
          <li><span class="text-emerald-400">●</span> GCC 14 / Emscripten: 99.98% uptime</li>
        </ul>
        <p class="font-mono text-xs text-slate-500 md:text-right">© 2026 GhecoSoft-Code.<br>Obsidian Design Protocol v4.2</p>
      </div>
    </footer>
    <!-- /SECCION:pie -->

    <!-- SECCION:barra -->
    <!-- ===== BARRA INFERIOR (solo celular y tablet) ===== -->
    <nav aria-label="Secciones" class="fixed inset-x-0 bottom-0 z-40 border-t border-borde bg-panel/95 backdrop-blur lg:hidden">
      <div class="mx-auto flex max-w-lg">
        <a href="#rutas" class="flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] text-slate-400 hover:text-neon"><span aria-hidden="true" class="text-lg">🗺</span>Campañas</a>
        <a href="#" class="flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] text-slate-400 hover:text-neon"><span aria-hidden="true" class="text-lg">📖</span>Lecciones</a>
        <a href="#fama" aria-current="page" class="my-1 flex flex-1 flex-col items-center gap-0.5 rounded-xl border border-neon/50 bg-neon/10 py-1 text-[11px] text-neon"><span aria-hidden="true" class="text-lg">⚔</span>Arena</a>
        <a href="#" class="flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] text-slate-400 hover:text-neon"><span aria-hidden="true" class="text-lg">🌳</span>Árbol</a>
      </div>
    </nav>
    <!-- /SECCION:barra -->
  </body>
</html>
```

### Así se ve

celular: capturas/R04-N02-ejemplo-celular.webp
compu: capturas/R04-N02-ejemplo-compu.webp

### ¿Para qué sirve?

El "hero" es la primera pantalla de cualquier sitio: la de una película, un juego, una tienda. Poner texto legible sobre una imagen, sin que una cosa tape a la otra, es una de las tareas de diseño más pedidas. Y el login es la puerta de entrada de casi todas las aplicaciones.

### Errores habituales

**Troll: la imagen tapa el texto**: falta `-z-10` en la imagen y el degradé, o falta `isolate` en el contenedor (la imagen desaparece detrás del fondo de la página).

**Orco: la imagen se sale de la tarjeta**: falta `overflow-hidden` en la tarjeta.

**Ogro: el texto no se lee** sobre la parte clara de la ilustración: reforzá el degradé (`from-30%`, `via-panel/70`).

**Ogro: "Continuar campaña" en tres líneas**: el botón de al lado es demasiado largo para el celular. Acortalo en el celular o usá `whitespace-nowrap` (el componente `btn` ya lo trae).

### Micro-misión R04-N02-P5 · El registro

```meta
lugar: La Gran Catedral de los Vitrales
personajes: Iris, Gheco, Nora
recompensa: xp 15, monedas 6
antes: R04-N02-M1
```

#### Escena
Nora arma la página para que los aprendices nuevos se anoten en la Catedral.
—Un alias con reglas, el email y la ruta para empezar, con chips que se marquen al elegirlos.

#### Gheco sugiere
`pattern` define qué caracteres acepta un campo. Los chips son `label` con un `radio` real escondido con `sr-only`; con `has-checked:` el chip se pinta cuando su radio está marcado.

En el formulario: `autocomplete` deja que el navegador sugiera lo ya escrito (por ejemplo, `email`), y `minlength` pide un mínimo de letras.

#### Desafío
Un formulario de registro con chips para elegir una ruta. Escribí todo **adentro del `<body>`** (si querés, adentro de un `form`).

1. El alias, que solo acepta letras, números y guion bajo:
   `<label for="alias">Alias</label>` y `<input id="alias" pattern="[A-Za-z0-9_]+">`
2. El correo: `<label for="email">Correo</label>` y `<input id="email" type="email">`
3. **Tres** chips. Cada uno es un `label` que se pinta al elegirlo, con un `radio` escondido adentro:
   `<label class="has-checked:bg-neon"><input type="radio" name="ruta" class="sr-only"> Juegos</label>`

Los tres `radio` llevan el mismo `name="ruta"`. Copiá el `pattern` tal cual.

**Se comprueba:** el alias con ese `pattern` y su `label`, el correo con `type` `email` y su `label`, y tres `label` con `has-checked:bg-neon` y un `radio` `ruta` con `sr-only` adentro.

#### Pasos
1. El alias: `<label for="alias">Alias</label>` y `<input id="alias" pattern="[A-Za-z0-9_]+">`.
2. El correo: `<label for="email">Correo</label>` y `<input id="email" type="email">`.
3. Tres chips como este: `<label class="has-checked:bg-neon"><input type="radio" name="ruta" class="sr-only"> Juegos</label>` (cambiá solo el texto).
4. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>El registro</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
input#alias @pattern
label[for="alias"] #
input#email @type
label[for="email"] #
label[class~="has-checked:bg-neon"] > input[type="radio"][name="ruta"][class~="sr-only"] #
```

#### Salida esperada
```
input#alias @pattern: [A-Za-z0-9_]+
label[for="alias"] #: 1
input#email @type: email
label[for="email"] #: 1
label[class~="has-checked:bg-neon"] > input[type="radio"][name="ruta"][class~="sr-only"] #: 3
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Registro con el estilo de la plataforma</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
  <body class="fondo-cuadricula grid min-h-screen place-items-center p-4">
    <main class="tarjeta w-full max-w-md p-6 sm:p-8">
      <h1 class="text-center text-2xl font-bold">Creá tu cuenta</h1>
      <form action="#" method="post" class="mt-6 space-y-4">
        <div class="space-y-1">
          <label for="alias" class="etiqueta-mono block text-[10px] text-slate-400">Alias</label>
          <input id="alias" name="alias" type="text" required minlength="3" pattern="[A-Za-z0-9_]+" class="peer w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 focus:border-neon focus:ring-2 focus:ring-neon/30 focus:outline-none user-invalid:border-rose-400">
          <p class="hidden text-xs text-rose-400 peer-user-invalid:block">Mínimo 3 letras, números o _.</p>
        </div>
        <div class="space-y-1">
          <label for="email" class="etiqueta-mono block text-[10px] text-slate-400">Email</label>
          <input id="email" name="email" type="email" autocomplete="email" required class="peer w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 focus:border-neon focus:ring-2 focus:ring-neon/30 focus:outline-none user-invalid:border-rose-400">
          <p class="hidden text-xs text-rose-400 peer-user-invalid:block">Revisá el email.</p>
        </div>
        <fieldset class="space-y-2">
          <legend class="etiqueta-mono text-[10px] text-slate-400">Ruta inicial</legend>
          <div class="grid grid-cols-3 gap-2">
            <label class="chip cursor-pointer text-center has-checked:border-neon has-checked:bg-neon has-checked:text-fondo"><input type="radio" name="ruta" class="sr-only" checked> C++</label>
            <label class="chip cursor-pointer text-center has-checked:border-neon has-checked:bg-neon has-checked:text-fondo"><input type="radio" name="ruta" class="sr-only"> Web</label>
            <label class="chip cursor-pointer text-center has-checked:border-neon has-checked:bg-neon has-checked:text-fondo"><input type="radio" name="ruta" class="sr-only"> Python</label>
          </div>
        </fieldset>
        <button type="submit" class="btn btn-primario w-full">Crear cuenta</button>
      </form>
    </main>
  </body>
</html>
```

#### Al superarla
El primer aprendiz se anota y elige la ruta de Python. Nora le da la bienvenida con un vidrio cian.

#### Imagen
- Un atril de piedra en la Catedral con una hoja de inscripción lisa y tres fichas de vidrio de colores.
- Nora le da un vidrio cian a un aprendiz chico; Iris sostiene las fichas; Gheco elige una ficha con la cola.

### Micro-misión R04-N02-P6 · El hero con la mascota

```meta
lugar: La Gran Catedral de los Vitrales
personajes: Iris, Gheco, Tesela
recompensa: xp 15, monedas 6
antes: R04-N02-M2
```

#### Escena
En la entrada de la Catedral va un cartel grande con Gheco presentándose. En el celular, Gheco arriba; en la compu, a la derecha.
—Una sola imagen —dice Tesela—. Que cambie de lugar, no que se repita.

#### Gheco sugiere
En una grilla, `lg:order-2` manda un elemento al final desde `lg`: la imagen pasa a la derecha sin moverla en el HTML. Y su `alt` cuenta lo que muestra.

#### Desafío
La portada con Gheco: en el celular la imagen va arriba, y en la compu, a la derecha. Escribí todo **adentro del `<body>`**.

1. Una `<section class="grid lg:grid-cols-2">` y su `</section>`.
2. Adentro, **una** imagen: `<img src="/img/cursos/html/gheco-512.webp" alt="Gheco saluda" class="lg:order-2">`.
3. Adentro también, un `div` con el `h1` y un párrafo.

`lg:order-2` la manda a la segunda columna en la compu, aunque en el HTML esté primero.

**Se comprueba:** la `section` con `grid` y `lg:grid-cols-2`, una sola imagen con `alt` y `lg:order-2`, y un `div` con un `h1` adentro.

#### Pasos
1. En el `body`: `<section class="grid lg:grid-cols-2">`.
2. Adentro: `<img src="/img/cursos/html/gheco-512.webp" alt="Gheco saluda" class="lg:order-2">`.
3. Después: `<div>` con un `<h1>`, un `<p>` y `</div>`.
4. Cerrá con `</section>`.
5. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>El hero con la mascota</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
section[class~="grid"][class~="lg:grid-cols-2"] #
section img #
section img[class~="lg:order-2"] #
img:not([alt]) #
section > div h1 #
```

#### Salida esperada
```
section[class~="grid"][class~="lg:grid-cols-2"] #: 1
section img #: 1
section img[class~="lg:order-2"] #: 1
img:not([alt]) #: 0
section > div h1 #: 1
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Hero con la mascota</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
  <body class="p-4">
    <!-- En el celular la imagen va arriba; desde lg, a la derecha (order) -->
    <section aria-labelledby="t" class="tarjeta mx-auto grid max-w-5xl items-center gap-6 lg:grid-cols-2">
      <img src="/img/cursos/html/gheco-512.webp" alt="Gheco, el gecko de GhecoSoft, señalando hacia arriba" width="512" height="512" class="mx-auto w-48 rounded-full shadow-brillo sm:w-64 lg:order-2 lg:w-80">
      <div>
        <h1 id="t" class="text-3xl font-bold lg:text-5xl">Conocé a <span class="texto-neon text-neon">Gheco</span></h1>
        <p class="mt-3 text-slate-400">Tu guía en cada nodo del árbol de habilidades.</p>
        <a href="#" class="btn btn-primario mt-6">Empezar</a>
      </div>
    </section>
  </body>
</html>
```

#### Al superarla
Gheco aparece arriba en el celular y a la derecha en la compu. El Gheco de verdad se mira en el cartel, encantado.

#### Imagen
- Un cartel de vitral enorme en la entrada de la Catedral con el retrato de un gecko cian a un costado.
- Gheco se mira en el cartel, encantado; Tesela lo mira divertida; Iris señala el retrato.

### Prueba del sello

#### ¿Para qué sirve `isolate` en el contenedor del hero?

Crea un grupo de capas propio: la imagen y el degradé con `-z-10` quedan detrás del texto pero **adentro** de la tarjeta. Sin `isolate` se irían detrás del fondo de la página y desaparecerían.

#### ¿Por qué el degradé cambia de dirección en `lg`?

Porque cambia dónde está el texto: en el celular el texto va abajo y el personaje arriba, así que el degradé sube desde abajo (`bg-linear-to-t`); en la compu el texto va a la izquierda, así que el degradé va de izquierda a derecha (`lg:bg-linear-to-r`).

#### ¿Por qué la ilustración lleva `alt=""` y la de la misión 2 no?

Porque la ilustración del hero es **decorativa**: todo lo importante está en el texto. En la misión 2, la imagen de Gheco es parte del contenido, así que necesita un `alt` que la describa.

### Micro-misión R04-N02-P1 · Tres capas de vidrio

```meta
lugar: La Gran Catedral de los Vitrales
personajes: Iris, Tesela
carta: Capas | relative en el padre · absolute inset-0 en la capa · la imagen ocupa todo el panel
recompensa: xp 10, oro 10
```

#### Escena
El panel central lleva la figura del aprendiz de fondo y el texto encima. —Son tres capas de vidrio, una encima de la otra —dice {mentor}—. Pensalas en orden.

#### Gheco sugiere
El panel lleva `relative`; la imagen, `absolute inset-0 h-full w-full object-cover`: ocupa todo el panel, de fondo.

#### Desafío
Queremos la imagen de **fondo** del panel, ocupándolo entero, con el título encima.

1. En el `class` de la `section`, **al principio**, escribí `relative` y un espacio: `class="relative h-80 overflow-hidden rounded-xl"`.
2. En la imagen, el `class` está vacío (`class=""`). Escribí adentro de las comillas: `absolute inset-0 h-full w-full object-cover`.

`relative` en la caja y `absolute inset-0` en la imagen hacen que la imagen la cubra entera; `object-cover` la recorta sin deformarla.

**Se comprueba:** el `class` de la `section` (`relative h-80 overflow-hidden rounded-xl`) y el de la imagen (`absolute inset-0 h-full w-full object-cover`).

#### Pasos
1. En el `class` de la `section`, al principio, escribí `relative `.
2. En la imagen, entre las comillas de `class=""`, escribí `absolute inset-0 h-full w-full object-cover`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<section class="h-80 overflow-hidden rounded-xl">
  <img src="/img/cursos/html/heroe-896.webp" alt="" class="">
  <h1 class="p-6 text-3xl font-bold text-white">Aprendé a programar</h1>
</section>
```

#### Inspector
```
section @class
img @class
```

#### Salida esperada
```
section @class: relative h-80 overflow-hidden rounded-xl
img @class: absolute inset-0 h-full w-full object-cover
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<section class="relative h-80 overflow-hidden rounded-xl">
  <img src="/img/cursos/html/heroe-896.webp" alt="" class="absolute inset-0 h-full w-full object-cover">
  <h1 class="p-6 text-3xl font-bold text-white">Aprendé a programar</h1>
</section>
```

#### Al superarla
La figura llena el panel de fondo. El título queda… tapado. Iris ya sabe por qué.

#### Imagen
- Un panel de vitral con una figura de fondo y un título encima a medio ver.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) acomoda capas de vidrio.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) observa.

### Micro-misión R04-N02-P2 · El texto, encima y legible

```meta
lugar: La Gran Catedral de los Vitrales
personajes: Iris, Nora
carta: Velo y orden | un velo absolute inset-0 bg-slate-950/60 · el texto con relative queda arriba
recompensa: xp 10, oro 10
```

#### Escena
El título quedó debajo de la imagen. Y aunque lo subas, sobre la figura no se lee.

#### Gheco sugiere
Un velo oscuro (`absolute inset-0 bg-slate-950/60`) entre la imagen y el texto, y el texto con `relative` para que quede arriba.

#### Desafío
El título blanco no se lee bien sobre la foto. Ponemos un velo oscuro entre la foto y el texto.

1. El `div` vacío es el velo. Agregale: `<div class="absolute inset-0 bg-slate-950/60"></div>`.
2. En el `class` del `h1`, **al principio**, escribí `relative` y un espacio: `class="relative p-6 text-3xl font-bold text-white"`.

El `relative` del título hace que quede **encima** del velo.

**Se comprueba:** el `class` del velo (`absolute inset-0 bg-slate-950/60`) y el del `h1` (`relative p-6 text-3xl font-bold text-white`).

#### Pasos
1. Cambiá `<div></div>` por `<div class="absolute inset-0 bg-slate-950/60"></div>`.
2. En el `class` del `h1`, al principio, escribí `relative `.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<section class="relative h-80 overflow-hidden rounded-xl">
  <img src="/img/cursos/html/heroe-896.webp" alt="" class="absolute inset-0 h-full w-full object-cover">
  <div></div>
  <h1 class="p-6 text-3xl font-bold text-white">Aprendé a programar</h1>
</section>
```

#### Inspector
```
section > div @class
h1 @class
```

#### Salida esperada
```
section > div @class: absolute inset-0 bg-slate-950/60
h1 @class: relative p-6 text-3xl font-bold text-white
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<section class="relative h-80 overflow-hidden rounded-xl">
  <img src="/img/cursos/html/heroe-896.webp" alt="" class="absolute inset-0 h-full w-full object-cover">
  <div class="absolute inset-0 bg-slate-950/60"></div>
  <h1 class="relative p-6 text-3xl font-bold text-white">Aprendé a programar</h1>
</section>
```

#### Al superarla
El título se lee sobre la figura. Nora pasa la mano por el panel: —¿Y qué dice la figura? —Iris ya le había puesto `alt=""`: es decoración. —Bien —dice Nora—. Entonces no me la leas.

#### Imagen
- Un panel de vitral con una figura oscurecida de fondo y un título blanco bien legible encima.
- Nora (30, ciega, alta, piel oscura, trenzas finas con un broche de vidrio, túnica gris perla, guantes sin dedos, bastón de vidrio) pasa la mano por el panel.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) al lado.

### Micro-misión R04-N02-P3 · La puerta de entrada

```meta
lugar: La Gran Catedral de los Vitrales
personajes: Iris, Gheco
carta: autocomplete | autocomplete="username" y "current-password" · el navegador completa la clave guardada
recompensa: xp 10, oro 10
```

#### Escena
Al costado del panel va el portal de acceso. Gheco se olvida su clave tres veces por día.

#### Gheco sugiere
`autocomplete="username"` y `autocomplete="current-password"` le dicen al navegador qué es cada campo, para completarlo solo.

#### Desafío
Queremos que el navegador pueda completar solo el usuario y la contraseña guardados.

1. En el `input` del usuario (`id="usuario"`), agregá `autocomplete="username"`.
2. En el de la contraseña (`id="clave"`), agregá `autocomplete="current-password"`.

Los demás atributos y las clases quedan como están.

**Se comprueba:** que el primer campo tenga `autocomplete` `username` y el segundo, `current-password`.

#### Pasos
1. En el `input` con `id="usuario"`, agregá ` autocomplete="username"`.
2. En el de `id="clave"`, agregá ` autocomplete="current-password"`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<form class="flex flex-col gap-2 rounded-xl bg-slate-900 p-4 text-slate-100">
  <label for="usuario">Usuario</label>
  <input id="usuario" name="usuario" required class="rounded border border-slate-600 bg-slate-950 p-2">
  <label for="clave">Contraseña</label>
  <input id="clave" name="clave" type="password" required class="rounded border border-slate-600 bg-slate-950 p-2">
</form>
```

#### Inspector
```
input @autocomplete
```

#### Salida esperada
```
input @autocomplete: username
input @autocomplete: current-password
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<form class="flex flex-col gap-2 rounded-xl bg-slate-900 p-4 text-slate-100">
  <label for="usuario">Usuario</label>
  <input id="usuario" name="usuario" autocomplete="username" required class="rounded border border-slate-600 bg-slate-950 p-2">
  <label for="clave">Contraseña</label>
  <input id="clave" name="clave" type="password" autocomplete="current-password" required class="rounded border border-slate-600 bg-slate-950 p-2">
</form>
```

#### Al superarla
El navegador le ofrece a Gheco su clave guardada. Gheco finge que se la acordaba.

#### Imagen
- Un portal de acceso de vidrio con dos campos que se completan solos.
- Gheco (gecko de luz con antiparras) silba disimulando.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) se ríe.

### Micro-misión R04-N02-P4 · Los dos botones del hero

```meta
lugar: La Gran Catedral de los Vitrales
personajes: Iris, Tesela
carta: Botón principal y secundario | uno lleno (btn-primario) y uno con borde · el más importante, más fuerte
recompensa: xp 10, oro 10
```

#### Escena
El hero tiene dos botones: «Empezá gratis» y «Ver los cursos». —No pueden gritar los dos —dice {mentor}—. Uno manda; el otro acompaña.

#### Gheco sugiere
El principal, lleno: `btn btn-primario`. El secundario, solo con borde: `btn border border-neon text-neon`.

#### Desafío
Dos botones: el principal lleno de color y el otro solo con borde. Las piezas `btn` y `btn-primario` ya están en el bloque de Tailwind.

1. En «Empezá gratis», dejá `class="btn btn-primario"`.
2. En «Ver los cursos», dejá `class="btn border border-neon text-neon"`.

**Se comprueba:** que el primer enlace tenga `btn btn-primario` y el segundo, `btn border border-neon text-neon`.

#### Pasos
1. En «Empezá gratis», cambiá `class="btn"` por `class="btn btn-primario"`.
2. En «Ver los cursos», por `class="btn border border-neon text-neon"`.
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
  @utility btn-primario {
    @apply bg-neon text-slate-950;
  }
</style>
<div class="flex gap-3">
  <a href="#" class="btn">Empezá gratis</a>
  <a href="#cursos" class="btn">Ver los cursos</a>
</div>
```

#### Inspector
```
a @class
```

#### Salida esperada
```
a @class: btn btn-primario
a @class: btn border border-neon text-neon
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
<div class="flex gap-3">
  <a href="#" class="btn btn-primario">Empezá gratis</a>
  <a href="#cursos" class="btn border border-neon text-neon">Ver los cursos</a>
</div>
```

#### Al superarla
Un botón brilla, el otro acompaña. {mentor} mira el panel central entero desde la cabaña y desde el castillo. No dice nada. Eso, en {mentor}, es mucho.

#### Imagen
- Dos botones de vidrio: uno cian lleno y otro con borde cian.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) mira el panel desde lejos.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) espera.

### Encargo R04-N02-E1 · El hero del gimnasio

```meta
obligatoria: no
entrega: codigo
entorno: navegador
monedas: 3
xp: 10
```

#### Consigna

Un gimnasio quiere su hero con un formulario "Quiero mi clase", apilado en el celular y en dos columnas en la compu.

#### Criterio de aprobación

- Apilado en *Celular*, dos columnas en *Compu*.
- El formulario tiene sus `label`.

#### Cómo debe quedar

celular: capturas/R04-N02-E1-celular.webp
compu: capturas/R04-N02-E1-compu.webp

#### Código inicial

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>El hero del gimnasio</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
    <title>Gimnasio Faro</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
  <body class="bg-zinc-950 text-zinc-100">
    <section aria-labelledby="t" class="mx-auto grid max-w-6xl gap-6 p-4 lg:grid-cols-[1.4fr_1fr] lg:items-center lg:py-16">
      <div>
        <p class="text-sm font-bold tracking-widest text-lime-400 uppercase">Primera clase gratis</p>
        <h1 id="t" class="mt-2 text-4xl font-black lg:text-6xl">Entrená en el Gimnasio Faro</h1>
        <p class="mt-3 text-zinc-400">Musculación, funcional y natación, de 6 a 23.</p>
      </div>
      <form action="#" method="post" class="space-y-3 rounded-2xl bg-zinc-900 p-6">
        <label for="nombre" class="block text-sm">Nombre</label>
        <input id="nombre" name="nombre" type="text" required autocomplete="name" class="w-full rounded-lg bg-zinc-800 px-3 py-2 focus:ring-2 focus:ring-lime-400 focus:outline-none">
        <label for="tel" class="block text-sm">Teléfono</label>
        <input id="tel" name="tel" type="tel" required autocomplete="tel" class="w-full rounded-lg bg-zinc-800 px-3 py-2 focus:ring-2 focus:ring-lime-400 focus:outline-none">
        <button type="submit" class="w-full rounded-lg bg-lime-400 py-3 font-bold text-zinc-950 hover:bg-lime-300">Quiero mi clase</button>
      </form>
    </section>
  </body>
</html>
```

## R04-N03 · Los vidrios de las rutas

```meta
tipo: tema
padre: R04-N02
precio: 10
criatura: orc
temas: css.grid
usa: css.frameworks, html.formularios
```

### Crónica

Debajo del panel central van los vidrios de las rutas: ocho cursos, cada uno con su color. El violeta de los Artífices, el verde del Valle, el oro del Imperio. En la cabaña tienen que verse de a uno; en el castillo, de a cuatro.

Teo propone un noveno color «para que quede más alegre». —Y cuidado con los filtros de arriba —advierte {mentor}—: son justo el escondite favorito del orco. No pueden empujar la pared hacia afuera.

### Objetivos

Armar la sección de **cursos**: encabezado con título y filtros, y una grilla de tarjetas que pasa de 1 a 2 a 4 columnas, con todas las tarjetas de la misma altura y los botones alineados abajo.

### Antes de empezar

- Etapa 19. Grid responsive («Responsive con Tailwind»), filtros con `has-checked` («Estados y transiciones»), tarjeta del kit («Componentes»).

### Explicación

#### El encabezado
`flex flex-wrap items-end justify-between`: en la computadora, título a la izquierda y filtros a la derecha; en el celular, los filtros bajan solos (`flex-wrap`).

Los filtros en el celular **no** pasan de línea: van en una fila con **scroll horizontal propio** (`overflow-x-auto` en el contenedor, `shrink-0` en cada chip). En `lg` vuelven a acomodarse en varias líneas (`lg:flex-wrap lg:overflow-visible`).

#### Dos trampas reales que aparecieron al armar esta sección
Al mirar la página en el celular, apareció scroll horizontal. Dos culpables:

1. **Un `fieldset` no se achica.** Por defecto tiene `min-width: min-content`: mide lo que miden todos los chips juntos, aunque tenga `overflow-x-auto`. Solución: `w-full min-w-0`.
2. **Los radios `sr-only` se escapan.** `sr-only` usa `position: absolute`, que se ubica respecto del primer ancestro **posicionado**. Como el `fieldset` no lo era, los radios quedaban fuera del recorte del scroll y estiraban la página. Solución: `relative` en el `fieldset`.

#### La grilla y las tarjetas
- `grid gap-4 sm:grid-cols-2 lg:grid-cols-4`.
- En una fila de la grilla, todas las celdas miden lo mismo de alto. Para que el progreso y el botón queden **siempre abajo** aunque una descripción sea más larga: la tarjeta es `flex flex-col` y el bloque de progreso lleva `mt-auto` (empuja todo lo de abajo hacia el fondo).
- La tarjeta activa (C++) se distingue con `border-neon/60 shadow-brillo` y botón primario; las demás, botón secundario.
- Cada curso tiene su color (violeta, esmeralda, oro…) en la etiqueta, el contador y la barra; el XP siempre en cian.

#### Cómo se ve el ejemplo

Tocá *Celular* y *Compu* en la vista previa: . Celular: el título con "DIRECTORIO CURRICULAR · 23 módulos", los filtros en una fila que se desliza y las ocho tarjetas una abajo de la otra. Computadora: filtros a la derecha del título y dos filas de cuatro tarjetas, con las barras y los botones alineados. Igual a la sección de esta plataforma.

### Código de ejemplo

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>GhecoSoft-Code · Etapa: Rutas de entrenamiento</title>
    <meta name="description" content="Aprendé a programar avanzando por tu árbol de habilidades: C++, SDL3, OpenGL, WebAssembly y más.">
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
  <!-- pb-20: lugar para la barra inferior del celular; desde lg no hay barra -->
  <body class="pb-20 lg:pb-0">
    <!-- SECCION:salto -->
    <!-- Enlace de salto: invisible hasta que recibe el foco con Tab -->
    <a href="#contenido" class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-neon focus:px-4 focus:py-2 focus:text-fondo">Saltar al contenido</a>
    <!-- /SECCION:salto -->

    <!-- SECCION:cabecera -->
    <!-- ===== CABECERA ===== -->
    <header class="sticky top-0 z-40 border-b border-borde bg-fondo/85 backdrop-blur">
      <div class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <!-- Marca: logo con su nivel + nombre + estado -->
        <a href="#" class="flex items-center gap-3">
          <span class="relative shrink-0">
            <img src="/img/cursos/html/gheco-logo.webp" alt="" width="44" height="44" class="size-11 rounded-xl ring-1 ring-neon/50">
            <span class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded bg-violet-600 px-1 font-mono text-[9px] leading-tight font-bold text-white lg:hidden">LV.14</span>
          </span>
          <span>
            <span class="block font-display text-lg leading-tight font-bold whitespace-nowrap">GhecoSoft <span class="text-neon">-Code</span></span>
            <span class="flex items-center gap-1.5 font-mono text-[10px] tracking-widest text-slate-400 uppercase">
              <span class="size-1.5 animate-latido rounded-full bg-emerald-400"></span> System online
            </span>
          </span>
        </a>

        <!-- Menu principal: solo desde lg (en el celular esta la barra de abajo) -->
        <nav aria-label="Principal" class="hidden items-center gap-1 text-sm whitespace-nowrap lg:flex">
          <a href="#rutas" class="rounded-lg px-3 py-2 text-slate-300 hover:text-neon">Cursos</a>
          <a href="#rutas" class="rounded-lg px-3 py-2 text-slate-300 hover:text-neon">Rutas</a>
          <a href="#fama" aria-current="page" class="rounded-lg border border-neon/50 bg-neon/10 px-3 py-2 text-neon">🏆 Top 10<span class="hidden xl:inline"> alumnos</span></a>
          <a href="#" class="rounded-lg px-3 py-2 text-slate-300 hover:text-neon">Skill Tree</a>
          <a href="#boveda" class="rounded-lg px-3 py-2 text-slate-300 hover:text-neon">Bóveda<span class="hidden xl:inline"> de tokens</span></a>
        </nav>

        <!-- Estadisticas del jugador -->
        <div class="flex items-center gap-2 font-mono text-xs whitespace-nowrap">
          <span class="hidden items-center gap-2 rounded-lg border border-borde px-2.5 py-1.5 xl:flex">
            LVL 14
            <span class="h-1.5 w-12 overflow-hidden rounded-full bg-borde"><span class="block h-full w-2/3 bg-violet-500"></span></span>
          </span>
          <span class="rounded-lg border border-borde px-2.5 py-1.5"><span class="text-neon">⚡ 1.450</span><span class="hidden lg:inline"> ESC</span><span class="lg:hidden"> · <span class="text-fuego">🔥 12</span></span></span>
          <span class="hidden rounded-lg border border-fuego/40 px-2.5 py-1.5 text-fuego lg:inline">🔥 12 días</span>
          <img src="/img/cursos/html/heroe-avatar.webp" alt="Tu perfil" width="36" height="36" class="hidden size-9 rounded-full border-2 border-neon object-cover lg:block">
        </div>
      </div>
    </header>
    <!-- /SECCION:cabecera -->

    <main id="contenido" class="mx-auto max-w-7xl space-y-16 px-4 py-6 lg:space-y-24 lg:py-10">
      <!-- Lo que falta se agrega en las proximas etapas del proyecto -->
      <p class="rounded-xl border border-dashed border-borde p-6 text-center font-mono text-sm text-slate-500">Próximas secciones: prácticas siguientes del proyecto (hasta la 22).</p>
      <!-- SECCION:hero -->
      <!-- ===== HERO + LOGIN ===== -->
      <section aria-labelledby="titulo-hero" class="overflow-hidden rounded-3xl border border-borde bg-panel lg:grid lg:grid-cols-[1.5fr_1fr]">
        <!-- Lado izquierdo: ilustracion de fondo + texto -->
        <div class="fondo-cuadricula relative isolate flex min-h-[36rem] flex-col justify-end p-6 sm:min-h-[30rem] sm:p-10 lg:min-h-[34rem]">
          <img src="/img/cursos/html/heroe-448.webp" srcset="/img/cursos/html/heroe-448.webp 448w, /img/cursos/html/heroe-896.webp 896w" sizes="(min-width: 64rem) 30rem, 70vw" alt="" width="448" height="600" class="absolute top-0 right-0 -z-10 h-full w-auto max-w-none object-cover opacity-80">
          <!-- Degrade para que el texto se lea sobre la imagen -->
          <div class="absolute inset-0 -z-10 bg-linear-to-t from-panel from-30% via-panel/70 to-transparent lg:bg-linear-to-r lg:via-panel/70 lg:to-transparent"></div>

          <p class="etiqueta-mono inline-flex w-fit items-center gap-2 rounded-full border border-neon/40 bg-fondo/60 px-3 py-1 text-[10px] text-neon">
            <span class="size-1.5 animate-latido rounded-full bg-neon"></span> Plataforma de cursos <span class="hidden sm:inline">· Temporada 04</span>
          </p>
          <h1 id="titulo-hero" class="mt-4 max-w-xl text-3xl leading-tight font-bold sm:text-4xl lg:text-5xl">
            Aprendé a programar avanzando por tu <span class="texto-neon text-neon">árbol de habilidades</span>.
          </h1>
          <p class="mt-3 max-w-lg text-slate-300 lg:text-lg">
            Compilá algoritmos reales, desbloqueá nodos tecnológicos de bajo nivel (C++, SDL3, OpenGL, WASM) y competí por el rango Supremo del salón de la fama.
          </p>
          <div class="mt-6 flex gap-3">
            <a href="#rutas" class="btn btn-primario flex-1 sm:flex-none">▷ Continuar campaña</a>
            <a href="#fama" class="btn btn-secundario"><span class="sm:hidden">Top 10</span><span class="hidden sm:inline">Ver leaderboard <span class="ml-1 rounded bg-neon/10 px-1.5 text-xs">Top 10</span></span></a>
          </div>
        </div>

        <!-- Lado derecho: el portal (login). En el celular va debajo -->
        <div class="border-t border-borde bg-fondo/40 p-6 sm:p-10 lg:border-t-0 lg:border-l">
          <p class="etiqueta-mono text-center text-[10px] text-slate-500">Portal del desarrollador</p>
          <h2 class="mt-2 text-center text-2xl font-bold">Entrá a tu cuenta</h2>
          <p class="mt-1 text-center text-sm text-slate-400">Ingresá tu usuario y contraseña para retomar tu entrenamiento.</p>

          <form action="#" method="post" class="mt-6 space-y-4">
            <button type="button" class="btn w-full border border-borde bg-panel py-2.5 text-sm text-slate-200 hover:border-neon/60">🔑 Entrar con llave de acceso (Passkey)</button>
            <p class="flex items-center gap-3 font-mono text-[10px] tracking-widest text-slate-500 uppercase" aria-hidden="true">
              <span class="h-px flex-1 bg-borde"></span> o seguí con tu email <span class="h-px flex-1 bg-borde"></span>
            </p>
            <div class="space-y-1">
              <label for="usuario" class="etiqueta-mono block text-[10px] text-slate-400">Usuario o email</label>
              <input id="usuario" name="usuario" type="text" autocomplete="username" required placeholder="cliente" class="peer w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 placeholder:text-slate-600 focus:border-neon focus:ring-2 focus:ring-neon/30 focus:outline-none user-invalid:border-rose-400">
              <p class="hidden text-xs text-rose-400 peer-user-invalid:block">Completá tu usuario o email.</p>
            </div>
            <div class="space-y-1">
              <div class="flex items-baseline justify-between">
                <label for="clave" class="etiqueta-mono text-[10px] text-slate-400">Contraseña</label>
                <a href="#" class="text-xs text-neon hover:underline">¿Olvidaste tu contraseña?</a>
              </div>
              <input id="clave" name="clave" type="password" autocomplete="current-password" required minlength="8" class="w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 focus:border-neon focus:ring-2 focus:ring-neon/30 focus:outline-none">
            </div>
            <label class="flex items-center gap-2 text-sm text-slate-300">
              <input type="checkbox" name="recordarme" checked class="size-4 accent-cyan-400"> Recordarme en esta terminal
            </label>
            <button type="submit" class="btn btn-primario w-full tracking-wider uppercase">Entrar a la terminal →</button>
          </form>
          <p class="mt-4 text-center text-sm text-slate-400">¿No tenés cuenta aún? <a href="#" class="font-semibold text-neon hover:underline">Registrate gratis</a></p>

          <!-- Mision en curso -->
          <div class="mt-6 flex items-center gap-3 rounded-xl border border-borde bg-panel p-3">
            <span class="size-2 shrink-0 rounded-full bg-emerald-400"></span>
            <p class="min-w-0 flex-1 text-xs">
              <span class="etiqueta-mono block text-[10px] text-neon">Misión en curso</span>
              <span class="block truncate text-slate-300">04-C++ Moderno: Smart Pointers</span>
            </p>
            <span class="rounded-md bg-neon/10 px-2 py-1 font-mono text-xs text-neon">75%</span>
          </div>
        </div>
      </section>
      <!-- /SECCION:hero -->

      <!-- SECCION:rutas -->
      <!-- ===== RUTAS DE ENTRENAMIENTO ===== -->
      <section id="rutas" aria-labelledby="titulo-rutas" class="scroll-mt-24">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p class="flex items-center gap-2">
              <span class="etiqueta-mono rounded border border-neon/40 px-2 py-0.5 text-[10px] text-neon">Directorio curricular</span>
              <span class="font-mono text-xs text-slate-500">23 módulos</span>
            </p>
            <h2 id="titulo-rutas" class="mt-2 text-2xl font-bold lg:text-3xl">Rutas de Entrenamiento</h2>
          </div>
          <!-- Filtros: radios escondidos (sr-only) + has-checked -->
          <fieldset class="relative flex w-full min-w-0 gap-2 overflow-x-auto pb-1 lg:w-auto lg:flex-wrap lg:overflow-visible">
            <legend class="sr-only">Filtrar rutas</legend>
            <label class="chip shrink-0 cursor-pointer has-checked:border-neon has-checked:bg-neon has-checked:text-fondo has-focus-visible:outline-2 has-focus-visible:outline-neon"><input type="radio" name="filtro" class="sr-only" checked> Todos (23)</label>
            <label class="chip shrink-0 cursor-pointer has-checked:border-neon has-checked:bg-neon has-checked:text-fondo has-focus-visible:outline-2 has-focus-visible:outline-neon"><input type="radio" name="filtro" class="sr-only"> Bajo nivel / C++</label>
            <label class="chip shrink-0 cursor-pointer has-checked:border-neon has-checked:bg-neon has-checked:text-fondo has-focus-visible:outline-2 has-focus-visible:outline-neon"><input type="radio" name="filtro" class="sr-only"> Gráficos &amp; Shaders</label>
            <label class="chip shrink-0 cursor-pointer has-checked:border-neon has-checked:bg-neon has-checked:text-fondo has-focus-visible:outline-2 has-focus-visible:outline-neon"><input type="radio" name="filtro" class="sr-only"> Desarrollo web</label>
            <label class="chip shrink-0 cursor-pointer has-checked:border-neon has-checked:bg-neon has-checked:text-fondo has-focus-visible:outline-2 has-focus-visible:outline-neon"><input type="radio" name="filtro" class="sr-only"> Backend &amp; Cloud</label>
          </fieldset>
        </div>

        <!-- 1 columna → 2 (sm) → 4 (lg) -->
        <div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <article class="tarjeta flex flex-col gap-3 border-neon/60 shadow-brillo">
            <div class="flex items-center justify-between"><span class="rounded bg-neon/10 px-2 py-0.5 font-mono text-xs text-neon">MOD-04</span><span class="font-mono text-xs text-emerald-400">Core activo</span></div>
            <h3 class="text-lg font-bold">C++ Moderno &amp; Videojuegos</h3>
            <p class="text-sm text-slate-400">Gestión de memoria, RAII, Smart Pointers, conceptos de C++20 y ciclo de vida de motores.</p>
            <div class="mt-auto">
              <p class="flex justify-between text-xs text-slate-400"><span>Progreso de nodos</span><span class="font-mono text-neon">18 / 24</span></p>
              <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Progreso de C++ Moderno" aria-valuenow="75" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-3/4 rounded-full bg-neon"></div></div>
            </div>
            <div class="flex items-center justify-between"><span class="font-mono text-sm text-neon">+350 XP <span class="text-xs text-slate-500">| Intermedio</span></span><a href="#" class="btn btn-primario px-3 py-1 text-xs">Continuar</a></div>
          </article>

          <article class="tarjeta flex flex-col gap-3">
            <div class="flex items-center justify-between"><span class="rounded bg-violet-400/10 px-2 py-0.5 font-mono text-xs text-violet-300">MOD-06</span><span class="font-mono text-xs text-slate-500">Pipeline 2D/3D</span></div>
            <h3 class="text-lg font-bold">SDL3 &amp; Game Loops</h3>
            <p class="text-sm text-slate-400">Renderizado acelerado por hardware, buffers de audio y gestión de ventanas en tiempo real.</p>
            <div class="mt-auto">
              <p class="flex justify-between text-xs text-slate-400"><span>Progreso de nodos</span><span class="font-mono text-violet-300">10 / 22</span></p>
              <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Progreso de SDL3" aria-valuenow="45" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-[45%] rounded-full bg-violet-400"></div></div>
            </div>
            <div class="flex items-center justify-between"><span class="font-mono text-sm text-neon">+420 XP <span class="text-xs text-slate-500">| Avanzado</span></span><a href="#" class="btn btn-secundario px-3 py-1 text-xs">Entrenar</a></div>
          </article>

          <article class="tarjeta flex flex-col gap-3">
            <div class="flex items-center justify-between"><span class="rounded bg-emerald-400/10 px-2 py-0.5 font-mono text-xs text-emerald-300">MOD-10</span><span class="font-mono text-xs text-slate-500">Shader pipeline</span></div>
            <h3 class="text-lg font-bold">OpenGL 4.6 &amp; GLSL</h3>
            <p class="text-sm text-slate-400">Vertex y fragment shaders, texturas, transformaciones e iluminación Phong.</p>
            <div class="mt-auto">
              <p class="flex justify-between text-xs text-slate-400"><span>Progreso de nodos</span><span class="font-mono text-emerald-300">3 / 16</span></p>
              <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Progreso de OpenGL" aria-valuenow="19" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-[19%] rounded-full bg-emerald-400"></div></div>
            </div>
            <div class="flex items-center justify-between"><span class="font-mono text-sm text-neon">+500 XP <span class="text-xs text-slate-500">| Experto</span></span><a href="#" class="btn btn-secundario px-3 py-1 text-xs">Entrenar</a></div>
          </article>

          <article class="tarjeta flex flex-col gap-3">
            <div class="flex items-center justify-between"><span class="rounded bg-oro/10 px-2 py-0.5 font-mono text-xs text-oro">MOD-13</span><span class="font-mono text-xs text-slate-500">Bajo nivel web</span></div>
            <h3 class="text-lg font-bold">WebAssembly &amp; Emscripten</h3>
            <p class="text-sm text-slate-400">Compilación nativa de C/C++ directo al navegador con velocidad cercana al metal.</p>
            <div class="mt-auto">
              <p class="flex justify-between text-xs text-slate-400"><span>Progreso de nodos</span><span class="font-mono text-oro">5 / 19</span></p>
              <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Progreso de WebAssembly" aria-valuenow="26" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-[26%] rounded-full bg-oro"></div></div>
            </div>
            <div class="flex items-center justify-between"><span class="font-mono text-sm text-neon">+380 XP <span class="text-xs text-slate-500">| Avanzado</span></span><a href="#" class="btn btn-secundario px-3 py-1 text-xs">Entrenar</a></div>
          </article>

          <article class="tarjeta flex flex-col gap-3">
            <div class="flex items-center justify-between"><span class="rounded bg-fuego/10 px-2 py-0.5 font-mono text-xs text-fuego">MOD-17</span><span class="font-mono text-xs text-slate-500">Data &amp; scripting</span></div>
            <h3 class="text-lg font-bold">Python &amp; Algoritmos</h3>
            <p class="text-sm text-slate-400">Estructuras de datos, resolución algorítmica y automatización de procesos.</p>
            <div class="mt-auto">
              <p class="flex justify-between text-xs text-slate-400"><span>Progreso de nodos</span><span class="font-mono text-fuego">14 / 20</span></p>
              <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Progreso de Python" aria-valuenow="70" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-[70%] rounded-full bg-fuego"></div></div>
            </div>
            <div class="flex items-center justify-between"><span class="font-mono text-sm text-neon">+290 XP <span class="text-xs text-slate-500">| Inicial</span></span><a href="#" class="btn btn-secundario px-3 py-1 text-xs">Entrenar</a></div>
          </article>

          <article class="tarjeta flex flex-col gap-3">
            <div class="flex items-center justify-between"><span class="rounded bg-rose-400/10 px-2 py-0.5 font-mono text-xs text-rose-300">MOD-20</span><span class="font-mono text-xs text-slate-500">Enterprise core</span></div>
            <h3 class="text-lg font-bold">Spring Boot &amp; Java Cloud</h3>
            <p class="text-sm text-slate-400">Arquitectura en capas, JPA, endpoints REST seguros y contenedores Docker.</p>
            <div class="mt-auto">
              <p class="flex justify-between text-xs text-slate-400"><span>Progreso de nodos</span><span class="font-mono text-rose-300">16 / 24</span></p>
              <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Progreso de Spring Boot" aria-valuenow="66" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-2/3 rounded-full bg-rose-400"></div></div>
            </div>
            <div class="flex items-center justify-between"><span class="font-mono text-sm text-neon">+310 XP <span class="text-xs text-slate-500">| Avanzado</span></span><a href="#" class="btn btn-secundario px-3 py-1 text-xs">Entrenar</a></div>
          </article>

          <article class="tarjeta flex flex-col gap-3">
            <div class="flex items-center justify-between"><span class="rounded bg-sky-400/10 px-2 py-0.5 font-mono text-xs text-sky-300">MOD-23</span><span class="font-mono text-xs text-slate-500">Tipado estricto</span></div>
            <h3 class="text-lg font-bold">TypeScript Pro</h3>
            <p class="text-sm text-slate-400">Genéricos avanzados, decoradores, tipos condicionales y diseño de bibliotecas.</p>
            <div class="mt-auto">
              <p class="flex justify-between text-xs text-slate-400"><span>Progreso de nodos</span><span class="font-mono text-sky-300">12 / 16</span></p>
              <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Progreso de TypeScript" aria-valuenow="75" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-3/4 rounded-full bg-sky-400"></div></div>
            </div>
            <div class="flex items-center justify-between"><span class="font-mono text-sm text-neon">+290 XP <span class="text-xs text-slate-500">| Intermedio</span></span><a href="#" class="btn btn-secundario px-3 py-1 text-xs">Entrenar</a></div>
          </article>

          <article class="tarjeta flex flex-col gap-3">
            <div class="flex items-center justify-between"><span class="rounded bg-pink-400/10 px-2 py-0.5 font-mono text-xs text-pink-300">MOD-16</span><span class="font-mono text-xs text-slate-500">Game dev web</span></div>
            <h3 class="text-lg font-bold">Phaser Engine &amp; JS</h3>
            <p class="text-sm text-slate-400">Física arcade, spritesheets, colisiones y publicación web de minijuegos.</p>
            <div class="mt-auto">
              <p class="flex justify-between text-xs text-slate-400"><span>Progreso de nodos</span><span class="font-mono text-pink-300">8 / 15</span></p>
              <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Progreso de Phaser" aria-valuenow="53" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-[53%] rounded-full bg-pink-400"></div></div>
            </div>
            <div class="flex items-center justify-between"><span class="font-mono text-sm text-neon">+260 XP <span class="text-xs text-slate-500">| Inicial</span></span><a href="#" class="btn btn-secundario px-3 py-1 text-xs">Entrenar</a></div>
          </article>
        </div>
      </section>
      <!-- /SECCION:rutas -->


    </main>

    <!-- SECCION:pie -->
    <!-- ===== PIE ===== -->
    <footer class="border-t border-borde">
      <div class="mx-auto grid max-w-7xl gap-6 px-4 py-8 text-sm md:grid-cols-[2fr_1fr_1fr] md:items-center">
        <div class="flex items-center gap-3">
          <img src="/img/cursos/html/gheco-logo.webp" alt="" width="36" height="36" class="size-9 rounded-lg">
          <p><span class="font-display font-bold">GhecoSoft-Code Platform</span><br><span class="text-xs text-slate-500">Formación avanzada en bajo nivel, motores de videojuegos y compilación real.</span></p>
        </div>
        <ul class="space-y-1 font-mono text-xs text-slate-400">
          <li><span class="text-emerald-400">●</span> Cloud Compiler Clang 18: online</li>
          <li><span class="text-emerald-400">●</span> GCC 14 / Emscripten: 99.98% uptime</li>
        </ul>
        <p class="font-mono text-xs text-slate-500 md:text-right">© 2026 GhecoSoft-Code.<br>Obsidian Design Protocol v4.2</p>
      </div>
    </footer>
    <!-- /SECCION:pie -->

    <!-- SECCION:barra -->
    <!-- ===== BARRA INFERIOR (solo celular y tablet) ===== -->
    <nav aria-label="Secciones" class="fixed inset-x-0 bottom-0 z-40 border-t border-borde bg-panel/95 backdrop-blur lg:hidden">
      <div class="mx-auto flex max-w-lg">
        <a href="#rutas" class="flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] text-slate-400 hover:text-neon"><span aria-hidden="true" class="text-lg">🗺</span>Campañas</a>
        <a href="#" class="flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] text-slate-400 hover:text-neon"><span aria-hidden="true" class="text-lg">📖</span>Lecciones</a>
        <a href="#fama" aria-current="page" class="my-1 flex flex-1 flex-col items-center gap-0.5 rounded-xl border border-neon/50 bg-neon/10 py-1 text-[11px] text-neon"><span aria-hidden="true" class="text-lg">⚔</span>Arena</a>
        <a href="#" class="flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] text-slate-400 hover:text-neon"><span aria-hidden="true" class="text-lg">🌳</span>Árbol</a>
      </div>
    </nav>
    <!-- /SECCION:barra -->
  </body>
</html>
```

### Así se ve

celular: capturas/R04-N03-ejemplo-celular.webp
compu: capturas/R04-N03-ejemplo-compu.webp

### ¿Para qué sirve?

Los catálogos con filtros están en todas las tiendas online, los servicios de streaming y las plataformas de cursos. Las dos trampas de este nodo —el `fieldset` que no se achica y los radios que se escapan— son problemas reales que aparecieron al armar esta misma página.

### Errores habituales

**Orco del Desborde: `fieldset` que no se achica** y **radios `sr-only` que se escapan** (ver arriba). El detector imprime qué elemento llega más allá del borde:
```
FALLO 22-Proyecto-Plataforma: scroll horizontal a 390px:
  <fieldset class="flex gap-2 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-vis"> llega a 426px
```
**Ogro: botones desalineados** entre tarjetas: falta `flex flex-col` en la tarjeta o `mt-auto` en el bloque de abajo.

### Micro-misión R04-N03-P5 · El curso bloqueado

```meta
lugar: La Gran Catedral de los Vitrales
personajes: Iris, Gheco, Nora
recompensa: xp 15, monedas 6
antes: R04-N03-M1
```

#### Escena
En la Catedral hay cursos que todavía no se pueden tomar. Nora quiere que se note: la tarjeta apagada, con candado, y un botón que no se pueda apretar.
—Y que diga por qué —agrega.

#### Gheco sugiere
`opacity-60 grayscale` apaga la tarjeta. Un `button` con `disabled` no se puede apretar (un enlace sí se podría seguir). El texto del botón cuenta qué falta para desbloquearla.

#### Desafío
Dos tarjetas de curso: una disponible y otra bloqueada. Escribí todo **adentro del `<body>`**.

1. La disponible: un `<article class="tarjeta">` con el nombre del curso y un enlace para continuar (`<a href="#">Continuar</a>`).
2. La bloqueada: un `<article class="tarjeta opacity-60 grayscale">` con el nombre, un candado (🔒) y un botón que no se puede apretar:
   `<button type="button" disabled>Aprobá Python para abrirlo</button>`

La bloqueada **no** lleva enlace: solo el `button` con `disabled`.

**Se comprueba:** dos `article.tarjeta`; uno con `opacity-60` y `grayscale`, con un `button` `disabled` adentro y sin enlaces.

#### Pasos
1. La disponible: `<article class="tarjeta">` con un `<h2>` con el nombre, `<a href="#">Continuar</a>` y `</article>`.
2. La bloqueada: `<article class="tarjeta opacity-60 grayscale">` con el nombre y 🔒.
3. Adentro de la bloqueada, sin enlace: `<button type="button" disabled>Aprobá Python para abrirlo</button>` y `</article>`.
4. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>El curso bloqueado</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
article.tarjeta #
article.tarjeta[class~="opacity-60"][class~="grayscale"] #
article[class~="grayscale"] button[disabled] #
article[class~="grayscale"] a #
```

#### Salida esperada
```
article.tarjeta #: 2
article.tarjeta[class~="opacity-60"][class~="grayscale"] #: 1
article[class~="grayscale"] button[disabled] #: 1
article[class~="grayscale"] a #: 0
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Tarjeta bloqueada</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
  <body class="p-4">
    <div class="grid max-w-3xl gap-4 sm:grid-cols-2">
      <article class="tarjeta flex flex-col gap-3">
        <div class="flex items-center justify-between"><span class="rounded bg-neon/10 px-2 py-0.5 font-mono text-xs text-neon">MOD-04</span><span class="font-mono text-xs text-emerald-400">Disponible</span></div>
        <h1 class="text-lg font-bold">C++ Moderno</h1>
        <a href="#" class="btn btn-primario mt-auto px-3 py-1 text-xs">Continuar</a>
      </article>
      <!-- Bloqueada: apagada, con candado, y el boton no es un enlace -->
      <article class="tarjeta relative flex flex-col gap-3 opacity-60 grayscale">
        <div class="flex items-center justify-between"><span class="rounded bg-borde px-2 py-0.5 font-mono text-xs text-slate-400">MOD-30</span><span class="font-mono text-xs text-slate-400">🔒 Bloqueado</span></div>
        <h2 class="text-lg font-bold">Vulkan &amp; Ray Tracing</h2>
        <p class="text-sm text-slate-400">Se desbloquea al completar OpenGL 4.6.</p>
        <button type="button" disabled class="btn btn-secundario mt-auto cursor-not-allowed px-3 py-1 text-xs">Requiere MOD-10</button>
      </article>
    </div>
  </body>
</html>
```

#### Al superarla
La tarjeta bloqueada se ve apagada y el botón no responde. Teo lo aprieta igual, por las dudas. Nada.

#### Imagen
- Dos vitrales en la pared de la Catedral: uno brillante y otro gris y apagado con un candado de bronce.
- Nora señala el candado; Teo aprieta un botón que no se mueve; Iris y Gheco miran el vitral brillante.

### Micro-misión R04-N03-P6 · Los filtros que filtran

```meta
lugar: La Gran Catedral de los Vitrales
personajes: Iris, Gheco, Tesela
recompensa: xp 15, monedas 6
antes: R04-N03-M2
```

#### Escena
En la sala de las rutas, los chips de filtro se marcan pero no esconden nada. Tesela quiere que filtren de verdad.
—Sin JavaScript. Que cada tarjeta pregunte si el grupo tiene marcado un filtro que no es el suyo.

#### Gheco sugiere
`group` en el contenedor y, en cada tarjeta, `group-has-[#f-graf:checked]:hidden`: la tarjeta se esconde cuando, adentro del grupo, está marcado el radio con `id="f-graf"`.

#### Desafío
Filtros que esconden tarjetas sin JavaScript. Escribí todo **adentro del `<body>`**, dentro de un `<div class="group">`.

1. **Cuatro** opciones, cada una con su `radio` adentro de un `label` y todas con `name="f"`. La de gráficos lleva `id="f-graf"`:
   `<label><input type="radio" name="f" id="f-graf"> Gráficos</label>`
2. **Cuatro** tarjetas `<article class="tarjeta">`: dos de gráficos y dos de otra cosa.
3. A las **dos que no son de gráficos**, sumales la clase `group-has-[#f-graf:checked]:hidden`.

Esa clase dice: «escondete cuando, en el grupo, esté marcado `#f-graf`». Sin `script`.

**Se comprueba:** el `div` con `group`, cuatro `radio` `f` adentro de su `label`, uno con `id="f-graf"`, cuatro `article.tarjeta`, dos con la clase del filtro y ningún `script`.

#### Pasos
1. En el `body`: `<div class="group">`.
2. Adentro, cuatro opciones como `<label><input type="radio" name="f"> Todos</label>`. La de gráficos: `<label><input type="radio" name="f" id="f-graf"> Gráficos</label>`.
3. Cuatro `<article class="tarjeta">`: dos de gráficos y dos de otra cosa.
4. A las dos que no son de gráficos: `<article class="tarjeta group-has-[#f-graf:checked]:hidden">`.
5. Cerrá con `</div>`.
6. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Los filtros que filtran</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
div[class~="group"] #
label > input[type="radio"][name="f"] #
#f-graf #
article.tarjeta #
article[class~="group-has-[#f-graf:checked]:hidden"] #
script #
```

#### Salida esperada
```
div[class~="group"] #: 1
label > input[type="radio"][name="f"] #: 4
#f-graf #: 1
article.tarjeta #: 4
article[class~="group-has-[#f-graf:checked]:hidden"] #: 2
script #: 0
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Filtros que filtran sin JavaScript</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
  <body class="p-4">
    <!-- group en el contenedor: las tarjetas preguntan "¿el grupo TIENE tal radio marcado?" -->
    <div class="group mx-auto max-w-4xl space-y-4">
      <fieldset class="flex flex-wrap gap-2">
        <legend class="sr-only">Filtrar rutas</legend>
        <label class="chip cursor-pointer has-checked:bg-neon has-checked:text-fondo"><input id="f-todos" type="radio" name="f" class="sr-only" checked> Todos</label>
        <label class="chip cursor-pointer has-checked:bg-neon has-checked:text-fondo"><input id="f-bajo" type="radio" name="f" class="sr-only"> Bajo nivel</label>
        <label class="chip cursor-pointer has-checked:bg-neon has-checked:text-fondo"><input id="f-graf" type="radio" name="f" class="sr-only"> Gráficos</label>
        <label class="chip cursor-pointer has-checked:bg-neon has-checked:text-fondo"><input id="f-web" type="radio" name="f" class="sr-only"> Web</label>
      </fieldset>
      <div class="grid gap-3 sm:grid-cols-2">
        <article class="tarjeta group-has-[#f-graf:checked]:hidden group-has-[#f-web:checked]:hidden">C++ Moderno · bajo nivel</article>
        <article class="tarjeta group-has-[#f-bajo:checked]:hidden group-has-[#f-web:checked]:hidden">SDL3 · gráficos</article>
        <article class="tarjeta group-has-[#f-bajo:checked]:hidden group-has-[#f-web:checked]:hidden">OpenGL · gráficos</article>
        <article class="tarjeta group-has-[#f-graf:checked]:hidden group-has-[#f-bajo:checked]:hidden">TypeScript · web</article>
      </div>
    </div>
  </body>
</html>
```

#### Al superarla
Tesela elige «Gráficos» y las demás tarjetas desaparecen. Elige «Todos» y vuelven. Ni una línea de JavaScript.

#### Imagen
- Una pared de la Catedral con cuatro vitrales y una fila de fichas de colores abajo; dos vitrales se apagan.
- Tesela mueve una ficha; Iris mira apagarse los vitrales; Gheco se esconde detrás de uno apagado.

### Prueba del sello

#### ¿Por qué un `fieldset` con `overflow-x-auto` puede igual desbordar la página?

Porque un `fieldset` tiene, de fábrica, `min-width: min-content`: mide lo que miden todos los chips juntos, y su scroll nunca se activa. Se arregla con `w-full min-w-0`.

#### ¿Qué hace `mt-auto` dentro de una tarjeta `flex flex-col`?

Usa todo el espacio libre como margen de arriba: empuja ese bloque (y todo lo que sigue) **hasta el fondo** de la tarjeta. Así el progreso y el botón quedan alineados aunque las descripciones tengan distinto largo.

#### ¿Cómo se filtra con CSS sin JavaScript? ¿Qué limitación tiene frente a JavaScript?

Con radios y `:has()`: el contenedor es `group` y cada tarjeta que no es de la categoría tiene `group-has-[#f-graf:checked]:hidden`. La limitación: cada filtro hay que escribirlo a mano en el HTML; no se puede buscar por texto, combinar filtros libremente ni traer datos nuevos. Eso es lo que hace JavaScript.

### Micro-misión R04-N03-P1 · La sección con su título

```meta
lugar: La Gran Catedral de los Vitrales
personajes: Iris, Nora
carta: aria-labelledby | la section toma el nombre de su título · section aria-labelledby="id-del-h2"
recompensa: xp 10, oro 10
```

#### Escena
Debajo del panel central van los vidrios de las rutas: ocho cursos. Nora quiere saber cómo se llama esa zona cuando llega.

#### Gheco sugiere
Con `id` en el `h2` y `aria-labelledby` con ese id en la `section`, la sección se llama como su título.

#### Desafío
Queremos que la sección se llame como su título. Se unen con un nombre: el `id` del título y el `aria-labelledby` de la sección.

1. En el `h2`, agregá `id="rutas-titulo"`.
2. En la `section`, agregá `aria-labelledby="rutas-titulo"`.

Los dos con el mismo nombre, sin `#`.

**Se comprueba:** que la `section` tenga `aria-labelledby` `rutas-titulo` y el `h2`, `id` `rutas-titulo`.

#### Pasos
1. En el `<h2`, agregá ` id="rutas-titulo"`.
2. En la `<section`, agregá ` aria-labelledby="rutas-titulo"`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<section class="p-4">
  <h2 class="text-2xl font-bold">Elegí tu ruta</h2>
</section>
```

#### Inspector
```
section @aria-labelledby
h2 @id
```

#### Salida esperada
```
section @aria-labelledby: rutas-titulo
h2 @id: rutas-titulo
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<section aria-labelledby="rutas-titulo" class="p-4">
  <h2 id="rutas-titulo" class="text-2xl font-bold">Elegí tu ruta</h2>
</section>
```

#### Al superarla
—Región: Elegí tu ruta —lee Nora—. Me gusta. Suena a que puedo elegir.

#### Imagen
- Una franja de vitral con un título grabado en una placa.
- Nora (30, ciega, alta, piel oscura, trenzas finas con un broche de vidrio, túnica gris perla, guantes sin dedos, bastón de vidrio) toca la placa.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) al lado.

### Micro-misión R04-N03-P2 · De a uno, de a dos, de a cuatro

```meta
lugar: La Gran Catedral de los Vitrales
personajes: Iris, Teo
carta: Varios prefijos | grid gap-4 sm:grid-cols-2 lg:grid-cols-4 · una clase por tamaño de ventana
recompensa: xp 10, oro 10
```

#### Escena
En la cabaña, los vidrios de las rutas van de a uno; en una ventana mediana, de a dos; en el castillo, de a cuatro. Teo propone un noveno color.

#### Gheco sugiere
Se suman prefijos: `sm:grid-cols-2` desde la ventana chica-mediana y `lg:grid-cols-4` desde la grande.

#### Desafío
Cuatro tarjetas: una columna en el celular, dos en una pantalla mediana y cuatro en una grande.

1. Agregale al `div` de afuera el atributo: `class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"`

En ese orden. Las tarjetas de adentro no se tocan. Probalo en *Celular* y en *Compu*.

**Se comprueba:** que el `class` del `div` de afuera sea exactamente `grid gap-4 sm:grid-cols-2 lg:grid-cols-4`.

#### Pasos
1. Buscá el `<div>` de afuera.
2. Cambialo por `<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<div>
  <article class="rounded-xl bg-emerald-500/20 p-4">Python</article>
  <article class="rounded-xl bg-amber-500/20 p-4">Java</article>
  <article class="rounded-xl bg-orange-500/20 p-4">C</article>
  <article class="rounded-xl bg-violet-500/20 p-4">C++</article>
</div>
```

#### Inspector
```
body > div @class
```

#### Salida esperada
```
body > div @class: grid gap-4 sm:grid-cols-2 lg:grid-cols-4
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
  <article class="rounded-xl bg-emerald-500/20 p-4">Python</article>
  <article class="rounded-xl bg-amber-500/20 p-4">Java</article>
  <article class="rounded-xl bg-orange-500/20 p-4">C</article>
  <article class="rounded-xl bg-violet-500/20 p-4">C++</article>
</div>
```

#### Al superarla
Los vidrios se acomodan solos en cada ventana. Nadie le contesta a Teo lo del noveno color.

#### Imagen
- Cuatro vidrios de colores (verde, oro, naranja, violeta) acomodados en fila en un ventanal.
- Teo (15, flaco, pelo negro enrulado con purpurina, pecas, delantal manchado de todos los colores, cinturón con frascos de vidrio molido) sostiene un vidrio rosa que nadie pidió.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) sonríe.

### Micro-misión R04-N03-P3 · Los filtros que empujan la pared

```meta
lugar: La Gran Catedral de los Vitrales
personajes: Iris, Tesela
criatura: orco
carta: Filtros que no desbordan | flex gap-2 overflow-x-auto · se deslizan adentro, no empujan la página
recompensa: xp 10, oro 10
```

#### Escena
—Y cuidado con los filtros de arriba —advierte {mentor}—: son justo el escondite favorito del orco. No pueden empujar la pared hacia afuera.

#### Gheco sugiere
`overflow-x-auto` en la fila de filtros: si no entran, se deslizan **adentro** de su fila, sin empujar la página.

#### Desafío
Los filtros no entran en el celular y empujan la página de costado. Queremos que se deslicen dentro de su fila.

1. En el `class` del `div` de afuera, después de `gap-2`, dejá un espacio y escribí `overflow-x-auto`.

Queda: `class="flex gap-2 overflow-x-auto"`. Los botones no se tocan.

**Se comprueba:** que el `class` del `div` sea exactamente `flex gap-2 overflow-x-auto`.

#### Pasos
1. En el `class` del `div` de afuera, después de `gap-2`, agregá ` overflow-x-auto`.
2. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<div class="flex gap-2">
  <button type="button" class="shrink-0 rounded-full border px-3 py-1">Todos</button>
  <button type="button" class="shrink-0 rounded-full border px-3 py-1">Desde cero</button>
  <button type="button" class="shrink-0 rounded-full border px-3 py-1">Con juegos</button>
  <button type="button" class="shrink-0 rounded-full border px-3 py-1">Para la facultad</button>
  <button type="button" class="shrink-0 rounded-full border px-3 py-1">Próximamente</button>
</div>
```

#### Inspector
```
body > div @class
```

#### Salida esperada
```
body > div @class: flex gap-2 overflow-x-auto
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<div class="flex gap-2 overflow-x-auto">
  <button type="button" class="shrink-0 rounded-full border px-3 py-1">Todos</button>
  <button type="button" class="shrink-0 rounded-full border px-3 py-1">Desde cero</button>
  <button type="button" class="shrink-0 rounded-full border px-3 py-1">Con juegos</button>
  <button type="button" class="shrink-0 rounded-full border px-3 py-1">Para la facultad</button>
  <button type="button" class="shrink-0 rounded-full border px-3 py-1">Próximamente</button>
</div>
```

#### Al superarla
En la cabaña, los filtros se deslizan con el dedo y la pared no se mueve. Un orquito que se había escondido ahí se va, desilusionado.

#### Imagen
- Una fila de botones redondos que se desliza dentro de su marco en una ventanita.
- Un orco chiquito se va desilusionado.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) con el espejito.

### Micro-misión R04-N03-P4 · Las imágenes que esperan

```meta
lugar: La Gran Catedral de los Vitrales
personajes: Iris, Gheco
carta: loading="lazy" | la imagen se baja recién cuando se acerca a la pantalla · ahorra datos en el celular
recompensa: xp 10, oro 10
```

#### Escena
Cada vidrio de ruta tiene su imagen, y en el celular se bajan las ocho de golpe, aunque estén muy abajo.

#### Gheco sugiere
`loading="lazy"` en una imagen: el navegador la baja recién cuando se acerca a la pantalla.

#### Desafío
Las imágenes se descargan todas de entrada, aunque no se vean. Queremos que esperen a estar cerca de la pantalla.

1. En la primera imagen, agregá `loading="lazy"`.
2. En la segunda, también.

Por ejemplo: `<img src="..." alt="" width="128" height="128" loading="lazy">`.

**Se comprueba:** que las dos imágenes tengan `loading` `lazy`.

#### Pasos
1. En la primera imagen, después de `height="128"`, agregá ` loading="lazy"`.
2. En la segunda, lo mismo.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<article class="rounded-xl p-4"><img src="/img/cursos/html/gheco-512.webp" alt="" width="128" height="128"> Python</article>
<article class="rounded-xl p-4"><img src="/img/cursos/html/vitral.webp" alt="" width="128" height="128"> HTML y CSS</article>
```

#### Inspector
```
img @loading
```

#### Salida esperada
```
img @loading: lazy
img @loading: lazy
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<article class="rounded-xl p-4"><img src="/img/cursos/html/gheco-512.webp" alt="" width="128" height="128" loading="lazy"> Python</article>
<article class="rounded-xl p-4"><img src="/img/cursos/html/vitral.webp" alt="" width="128" height="128" loading="lazy"> HTML y CSS</article>
```

#### Al superarla
Las imágenes esperan su turno. Gheco también: se pone en la fila, detrás de la última.

#### Imagen
- Una fila de vitrales que se encienden de a uno a medida que alguien camina.
- Gheco (gecko de luz con antiparras) espera en la fila.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) camina.

### Encargo R04-N03-E1 · El catálogo de la librería

```meta
obligatoria: no
entrega: codigo
entorno: navegador
monedas: 3
xp: 10
```

#### Consigna

Una librería quiere su catálogo: **1 → 2 → 3 → 4** columnas, y el precio **siempre al pie** de cada tarjeta aunque el título ocupe dos líneas.

#### Criterio de aprobación

- Pasa de 1 a 4 columnas con prefijos.
- El precio queda abajo en todas las tarjetas (`flex flex-col` + `mt-auto`).

#### Cómo debe quedar

celular: capturas/R04-N03-E1-celular.webp
compu: capturas/R04-N03-E1-compu.webp

#### Código inicial

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>El catálogo de la librería</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
    <title>Catálogo de una librería</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
  <body class="bg-amber-50 p-4 text-stone-800">
    <main class="mx-auto max-w-6xl">
      <h1 class="text-2xl font-bold lg:text-4xl">Librería El Faro</h1>
      <div class="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
        <article class="flex flex-col rounded-xl bg-white p-4 shadow-sm"><p class="text-xs text-stone-500">Novela</p><h2 class="font-semibold">Rayuela</h2><p class="mt-auto pt-3 font-bold">$18000</p></article>
        <article class="flex flex-col rounded-xl bg-white p-4 shadow-sm"><p class="text-xs text-stone-500">Ensayo</p><h2 class="font-semibold">Breve historia del tiempo, edición ilustrada y ampliada</h2><p class="mt-auto pt-3 font-bold">$25000</p></article>
        <article class="flex flex-col rounded-xl bg-white p-4 shadow-sm"><p class="text-xs text-stone-500">Infantil</p><h2 class="font-semibold">El Principito</h2><p class="mt-auto pt-3 font-bold">$9000</p></article>
        <article class="flex flex-col rounded-xl bg-white p-4 shadow-sm"><p class="text-xs text-stone-500">Poesía</p><h2 class="font-semibold">Veinte poemas de amor</h2><p class="mt-auto pt-3 font-bold">$11000</p></article>
      </div>
    </main>
  </body>
</html>
```

## R04-N04 · El Hall of Fame

```meta
tipo: tema
padre: R04-N03
precio: 10
criatura: orc
temas: html.listas-tablas, css.responsive
usa: css.grid, css.frameworks
```

### Crónica

En lo más alto del ventanal van los campeones de la **Liga Obsidiana**. El podio tiene que verse imponente en el castillo y entrar igual en la ventanita de la cabaña. Y la tabla de diez filas… en el celular no entra.

—Los mismos datos pueden tener **dos formas** —dice {mentor}. Y después, más bajito—: Cuando termines, quiero pedirte algo para mí. Siempre quise un vitral con todas las líderes del mundo juntas.

### Objetivos

Construir el **podio** (tres columnas que se adaptan de tamaño, el primero más alto) y mostrar los puestos 4 a 10 como **lista de filas en el celular** y como **tabla en la computadora**, con la fila del usuario resaltada.

### Antes de empezar

- Etapa 20. Tablas accesibles («Tablas»), Grid («Grid», «Flex y Grid con Tailwind»), responsive («Responsive con Tailwind»).

### Explicación

#### El podio
- `grid grid-cols-[1fr_1.15fr_1fr] items-end`: **siempre** tres columnas (también en el celular, como en esta plataforma), el centro un poco más ancho y todos apoyados abajo. El orden en el HTML es 2-1-3 para que se vea así.
- El 1.º es más alto por el padding (`pt-10 pb-6`) y por contenido extra; tiene borde dorado, sombra dorada y un degradé desde arriba (`bg-linear-to-b from-oro/15 to-panel`).
- La medalla y la corona salen por arriba del borde: `relative` en la tarjeta y `absolute -top-4` en la medalla.
- En el celular hay poco lugar: los nombres se cortan (`w-full truncate`) y las etiquetas de especialidad y la racha aparecen recién en `sm`/`lg` (`hidden sm:block`, `hidden lg:flex`). El avatar crece con `sm:size-16`/`sm:size-20`.

#### Lista o tabla
| | Celular (`md:hidden`) | Computadora (`hidden md:block`) |
|---|---|---|
| etiqueta | `<ol start="4">` | `<table>` con `caption`, `th scope` |
| columnas | puesto · avatar · nombre (y especialidad debajo) · puntos | rank · desarrollador · especialidad · tendencia · racha · puntos |

Los datos están **dos veces** en el HTML, pero el lector de pantalla lee **uno** solo: lo que tiene `display: none` no existe para él. La desventaja es mantener dos copias (en un proyecto real, las dos salen de los mismos datos con JavaScript o una plantilla del servidor). La alternativa —una sola tabla con scroll horizontal— es la misión 2.

- `divide-y divide-borde` en el `tbody`: una línea entre filas sin tocar cada `tr`.
- La fila del usuario: fondo `bg-neon/5`, texto cian y "(vos)".

#### Cómo se ve el ejemplo

Tocá *Celular* y *Compu* en la vista previa: . Celular: el título con el cierre de temporada, el podio de tres con el
1.º dorado y más alto, y siete filas (la de @GhecoDev con el logo de Gheco y borde cian). Computadora: el podio grande con especialidades y rachas, y la tabla de seis columnas.

### Código de ejemplo

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>GhecoSoft-Code · Etapa: Hall of Fame</title>
    <meta name="description" content="Aprendé a programar avanzando por tu árbol de habilidades: C++, SDL3, OpenGL, WebAssembly y más.">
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
  <!-- pb-20: lugar para la barra inferior del celular; desde lg no hay barra -->
  <body class="pb-20 lg:pb-0">
    <!-- SECCION:salto -->
    <!-- Enlace de salto: invisible hasta que recibe el foco con Tab -->
    <a href="#contenido" class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-neon focus:px-4 focus:py-2 focus:text-fondo">Saltar al contenido</a>
    <!-- /SECCION:salto -->

    <!-- SECCION:cabecera -->
    <!-- ===== CABECERA ===== -->
    <header class="sticky top-0 z-40 border-b border-borde bg-fondo/85 backdrop-blur">
      <div class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <!-- Marca: logo con su nivel + nombre + estado -->
        <a href="#" class="flex items-center gap-3">
          <span class="relative shrink-0">
            <img src="/img/cursos/html/gheco-logo.webp" alt="" width="44" height="44" class="size-11 rounded-xl ring-1 ring-neon/50">
            <span class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded bg-violet-600 px-1 font-mono text-[9px] leading-tight font-bold text-white lg:hidden">LV.14</span>
          </span>
          <span>
            <span class="block font-display text-lg leading-tight font-bold whitespace-nowrap">GhecoSoft <span class="text-neon">-Code</span></span>
            <span class="flex items-center gap-1.5 font-mono text-[10px] tracking-widest text-slate-400 uppercase">
              <span class="size-1.5 animate-latido rounded-full bg-emerald-400"></span> System online
            </span>
          </span>
        </a>

        <!-- Menu principal: solo desde lg (en el celular esta la barra de abajo) -->
        <nav aria-label="Principal" class="hidden items-center gap-1 text-sm whitespace-nowrap lg:flex">
          <a href="#rutas" class="rounded-lg px-3 py-2 text-slate-300 hover:text-neon">Cursos</a>
          <a href="#rutas" class="rounded-lg px-3 py-2 text-slate-300 hover:text-neon">Rutas</a>
          <a href="#fama" aria-current="page" class="rounded-lg border border-neon/50 bg-neon/10 px-3 py-2 text-neon">🏆 Top 10<span class="hidden xl:inline"> alumnos</span></a>
          <a href="#" class="rounded-lg px-3 py-2 text-slate-300 hover:text-neon">Skill Tree</a>
          <a href="#boveda" class="rounded-lg px-3 py-2 text-slate-300 hover:text-neon">Bóveda<span class="hidden xl:inline"> de tokens</span></a>
        </nav>

        <!-- Estadisticas del jugador -->
        <div class="flex items-center gap-2 font-mono text-xs whitespace-nowrap">
          <span class="hidden items-center gap-2 rounded-lg border border-borde px-2.5 py-1.5 xl:flex">
            LVL 14
            <span class="h-1.5 w-12 overflow-hidden rounded-full bg-borde"><span class="block h-full w-2/3 bg-violet-500"></span></span>
          </span>
          <span class="rounded-lg border border-borde px-2.5 py-1.5"><span class="text-neon">⚡ 1.450</span><span class="hidden lg:inline"> ESC</span><span class="lg:hidden"> · <span class="text-fuego">🔥 12</span></span></span>
          <span class="hidden rounded-lg border border-fuego/40 px-2.5 py-1.5 text-fuego lg:inline">🔥 12 días</span>
          <img src="/img/cursos/html/heroe-avatar.webp" alt="Tu perfil" width="36" height="36" class="hidden size-9 rounded-full border-2 border-neon object-cover lg:block">
        </div>
      </div>
    </header>
    <!-- /SECCION:cabecera -->

    <main id="contenido" class="mx-auto max-w-7xl space-y-16 px-4 py-6 lg:space-y-24 lg:py-10">
      <!-- Lo que falta se agrega en las proximas etapas del proyecto -->
      <p class="rounded-xl border border-dashed border-borde p-6 text-center font-mono text-sm text-slate-500">Próximas secciones: prácticas siguientes del proyecto (hasta la 22).</p>
      <!-- SECCION:hero -->
      <!-- ===== HERO + LOGIN ===== -->
      <section aria-labelledby="titulo-hero" class="overflow-hidden rounded-3xl border border-borde bg-panel lg:grid lg:grid-cols-[1.5fr_1fr]">
        <!-- Lado izquierdo: ilustracion de fondo + texto -->
        <div class="fondo-cuadricula relative isolate flex min-h-[36rem] flex-col justify-end p-6 sm:min-h-[30rem] sm:p-10 lg:min-h-[34rem]">
          <img src="/img/cursos/html/heroe-448.webp" srcset="/img/cursos/html/heroe-448.webp 448w, /img/cursos/html/heroe-896.webp 896w" sizes="(min-width: 64rem) 30rem, 70vw" alt="" width="448" height="600" class="absolute top-0 right-0 -z-10 h-full w-auto max-w-none object-cover opacity-80">
          <!-- Degrade para que el texto se lea sobre la imagen -->
          <div class="absolute inset-0 -z-10 bg-linear-to-t from-panel from-30% via-panel/70 to-transparent lg:bg-linear-to-r lg:via-panel/70 lg:to-transparent"></div>

          <p class="etiqueta-mono inline-flex w-fit items-center gap-2 rounded-full border border-neon/40 bg-fondo/60 px-3 py-1 text-[10px] text-neon">
            <span class="size-1.5 animate-latido rounded-full bg-neon"></span> Plataforma de cursos <span class="hidden sm:inline">· Temporada 04</span>
          </p>
          <h1 id="titulo-hero" class="mt-4 max-w-xl text-3xl leading-tight font-bold sm:text-4xl lg:text-5xl">
            Aprendé a programar avanzando por tu <span class="texto-neon text-neon">árbol de habilidades</span>.
          </h1>
          <p class="mt-3 max-w-lg text-slate-300 lg:text-lg">
            Compilá algoritmos reales, desbloqueá nodos tecnológicos de bajo nivel (C++, SDL3, OpenGL, WASM) y competí por el rango Supremo del salón de la fama.
          </p>
          <div class="mt-6 flex gap-3">
            <a href="#rutas" class="btn btn-primario flex-1 sm:flex-none">▷ Continuar campaña</a>
            <a href="#fama" class="btn btn-secundario"><span class="sm:hidden">Top 10</span><span class="hidden sm:inline">Ver leaderboard <span class="ml-1 rounded bg-neon/10 px-1.5 text-xs">Top 10</span></span></a>
          </div>
        </div>

        <!-- Lado derecho: el portal (login). En el celular va debajo -->
        <div class="border-t border-borde bg-fondo/40 p-6 sm:p-10 lg:border-t-0 lg:border-l">
          <p class="etiqueta-mono text-center text-[10px] text-slate-500">Portal del desarrollador</p>
          <h2 class="mt-2 text-center text-2xl font-bold">Entrá a tu cuenta</h2>
          <p class="mt-1 text-center text-sm text-slate-400">Ingresá tu usuario y contraseña para retomar tu entrenamiento.</p>

          <form action="#" method="post" class="mt-6 space-y-4">
            <button type="button" class="btn w-full border border-borde bg-panel py-2.5 text-sm text-slate-200 hover:border-neon/60">🔑 Entrar con llave de acceso (Passkey)</button>
            <p class="flex items-center gap-3 font-mono text-[10px] tracking-widest text-slate-500 uppercase" aria-hidden="true">
              <span class="h-px flex-1 bg-borde"></span> o seguí con tu email <span class="h-px flex-1 bg-borde"></span>
            </p>
            <div class="space-y-1">
              <label for="usuario" class="etiqueta-mono block text-[10px] text-slate-400">Usuario o email</label>
              <input id="usuario" name="usuario" type="text" autocomplete="username" required placeholder="cliente" class="peer w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 placeholder:text-slate-600 focus:border-neon focus:ring-2 focus:ring-neon/30 focus:outline-none user-invalid:border-rose-400">
              <p class="hidden text-xs text-rose-400 peer-user-invalid:block">Completá tu usuario o email.</p>
            </div>
            <div class="space-y-1">
              <div class="flex items-baseline justify-between">
                <label for="clave" class="etiqueta-mono text-[10px] text-slate-400">Contraseña</label>
                <a href="#" class="text-xs text-neon hover:underline">¿Olvidaste tu contraseña?</a>
              </div>
              <input id="clave" name="clave" type="password" autocomplete="current-password" required minlength="8" class="w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 focus:border-neon focus:ring-2 focus:ring-neon/30 focus:outline-none">
            </div>
            <label class="flex items-center gap-2 text-sm text-slate-300">
              <input type="checkbox" name="recordarme" checked class="size-4 accent-cyan-400"> Recordarme en esta terminal
            </label>
            <button type="submit" class="btn btn-primario w-full tracking-wider uppercase">Entrar a la terminal →</button>
          </form>
          <p class="mt-4 text-center text-sm text-slate-400">¿No tenés cuenta aún? <a href="#" class="font-semibold text-neon hover:underline">Registrate gratis</a></p>

          <!-- Mision en curso -->
          <div class="mt-6 flex items-center gap-3 rounded-xl border border-borde bg-panel p-3">
            <span class="size-2 shrink-0 rounded-full bg-emerald-400"></span>
            <p class="min-w-0 flex-1 text-xs">
              <span class="etiqueta-mono block text-[10px] text-neon">Misión en curso</span>
              <span class="block truncate text-slate-300">04-C++ Moderno: Smart Pointers</span>
            </p>
            <span class="rounded-md bg-neon/10 px-2 py-1 font-mono text-xs text-neon">75%</span>
          </div>
        </div>
      </section>
      <!-- /SECCION:hero -->

      <!-- SECCION:rutas -->
      <!-- ===== RUTAS DE ENTRENAMIENTO ===== -->
      <section id="rutas" aria-labelledby="titulo-rutas" class="scroll-mt-24">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p class="flex items-center gap-2">
              <span class="etiqueta-mono rounded border border-neon/40 px-2 py-0.5 text-[10px] text-neon">Directorio curricular</span>
              <span class="font-mono text-xs text-slate-500">23 módulos</span>
            </p>
            <h2 id="titulo-rutas" class="mt-2 text-2xl font-bold lg:text-3xl">Rutas de Entrenamiento</h2>
          </div>
          <!-- Filtros: radios escondidos (sr-only) + has-checked -->
          <fieldset class="relative flex w-full min-w-0 gap-2 overflow-x-auto pb-1 lg:w-auto lg:flex-wrap lg:overflow-visible">
            <legend class="sr-only">Filtrar rutas</legend>
            <label class="chip shrink-0 cursor-pointer has-checked:border-neon has-checked:bg-neon has-checked:text-fondo has-focus-visible:outline-2 has-focus-visible:outline-neon"><input type="radio" name="filtro" class="sr-only" checked> Todos (23)</label>
            <label class="chip shrink-0 cursor-pointer has-checked:border-neon has-checked:bg-neon has-checked:text-fondo has-focus-visible:outline-2 has-focus-visible:outline-neon"><input type="radio" name="filtro" class="sr-only"> Bajo nivel / C++</label>
            <label class="chip shrink-0 cursor-pointer has-checked:border-neon has-checked:bg-neon has-checked:text-fondo has-focus-visible:outline-2 has-focus-visible:outline-neon"><input type="radio" name="filtro" class="sr-only"> Gráficos &amp; Shaders</label>
            <label class="chip shrink-0 cursor-pointer has-checked:border-neon has-checked:bg-neon has-checked:text-fondo has-focus-visible:outline-2 has-focus-visible:outline-neon"><input type="radio" name="filtro" class="sr-only"> Desarrollo web</label>
            <label class="chip shrink-0 cursor-pointer has-checked:border-neon has-checked:bg-neon has-checked:text-fondo has-focus-visible:outline-2 has-focus-visible:outline-neon"><input type="radio" name="filtro" class="sr-only"> Backend &amp; Cloud</label>
          </fieldset>
        </div>

        <!-- 1 columna → 2 (sm) → 4 (lg) -->
        <div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <article class="tarjeta flex flex-col gap-3 border-neon/60 shadow-brillo">
            <div class="flex items-center justify-between"><span class="rounded bg-neon/10 px-2 py-0.5 font-mono text-xs text-neon">MOD-04</span><span class="font-mono text-xs text-emerald-400">Core activo</span></div>
            <h3 class="text-lg font-bold">C++ Moderno &amp; Videojuegos</h3>
            <p class="text-sm text-slate-400">Gestión de memoria, RAII, Smart Pointers, conceptos de C++20 y ciclo de vida de motores.</p>
            <div class="mt-auto">
              <p class="flex justify-between text-xs text-slate-400"><span>Progreso de nodos</span><span class="font-mono text-neon">18 / 24</span></p>
              <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Progreso de C++ Moderno" aria-valuenow="75" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-3/4 rounded-full bg-neon"></div></div>
            </div>
            <div class="flex items-center justify-between"><span class="font-mono text-sm text-neon">+350 XP <span class="text-xs text-slate-500">| Intermedio</span></span><a href="#" class="btn btn-primario px-3 py-1 text-xs">Continuar</a></div>
          </article>

          <article class="tarjeta flex flex-col gap-3">
            <div class="flex items-center justify-between"><span class="rounded bg-violet-400/10 px-2 py-0.5 font-mono text-xs text-violet-300">MOD-06</span><span class="font-mono text-xs text-slate-500">Pipeline 2D/3D</span></div>
            <h3 class="text-lg font-bold">SDL3 &amp; Game Loops</h3>
            <p class="text-sm text-slate-400">Renderizado acelerado por hardware, buffers de audio y gestión de ventanas en tiempo real.</p>
            <div class="mt-auto">
              <p class="flex justify-between text-xs text-slate-400"><span>Progreso de nodos</span><span class="font-mono text-violet-300">10 / 22</span></p>
              <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Progreso de SDL3" aria-valuenow="45" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-[45%] rounded-full bg-violet-400"></div></div>
            </div>
            <div class="flex items-center justify-between"><span class="font-mono text-sm text-neon">+420 XP <span class="text-xs text-slate-500">| Avanzado</span></span><a href="#" class="btn btn-secundario px-3 py-1 text-xs">Entrenar</a></div>
          </article>

          <article class="tarjeta flex flex-col gap-3">
            <div class="flex items-center justify-between"><span class="rounded bg-emerald-400/10 px-2 py-0.5 font-mono text-xs text-emerald-300">MOD-10</span><span class="font-mono text-xs text-slate-500">Shader pipeline</span></div>
            <h3 class="text-lg font-bold">OpenGL 4.6 &amp; GLSL</h3>
            <p class="text-sm text-slate-400">Vertex y fragment shaders, texturas, transformaciones e iluminación Phong.</p>
            <div class="mt-auto">
              <p class="flex justify-between text-xs text-slate-400"><span>Progreso de nodos</span><span class="font-mono text-emerald-300">3 / 16</span></p>
              <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Progreso de OpenGL" aria-valuenow="19" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-[19%] rounded-full bg-emerald-400"></div></div>
            </div>
            <div class="flex items-center justify-between"><span class="font-mono text-sm text-neon">+500 XP <span class="text-xs text-slate-500">| Experto</span></span><a href="#" class="btn btn-secundario px-3 py-1 text-xs">Entrenar</a></div>
          </article>

          <article class="tarjeta flex flex-col gap-3">
            <div class="flex items-center justify-between"><span class="rounded bg-oro/10 px-2 py-0.5 font-mono text-xs text-oro">MOD-13</span><span class="font-mono text-xs text-slate-500">Bajo nivel web</span></div>
            <h3 class="text-lg font-bold">WebAssembly &amp; Emscripten</h3>
            <p class="text-sm text-slate-400">Compilación nativa de C/C++ directo al navegador con velocidad cercana al metal.</p>
            <div class="mt-auto">
              <p class="flex justify-between text-xs text-slate-400"><span>Progreso de nodos</span><span class="font-mono text-oro">5 / 19</span></p>
              <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Progreso de WebAssembly" aria-valuenow="26" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-[26%] rounded-full bg-oro"></div></div>
            </div>
            <div class="flex items-center justify-between"><span class="font-mono text-sm text-neon">+380 XP <span class="text-xs text-slate-500">| Avanzado</span></span><a href="#" class="btn btn-secundario px-3 py-1 text-xs">Entrenar</a></div>
          </article>

          <article class="tarjeta flex flex-col gap-3">
            <div class="flex items-center justify-between"><span class="rounded bg-fuego/10 px-2 py-0.5 font-mono text-xs text-fuego">MOD-17</span><span class="font-mono text-xs text-slate-500">Data &amp; scripting</span></div>
            <h3 class="text-lg font-bold">Python &amp; Algoritmos</h3>
            <p class="text-sm text-slate-400">Estructuras de datos, resolución algorítmica y automatización de procesos.</p>
            <div class="mt-auto">
              <p class="flex justify-between text-xs text-slate-400"><span>Progreso de nodos</span><span class="font-mono text-fuego">14 / 20</span></p>
              <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Progreso de Python" aria-valuenow="70" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-[70%] rounded-full bg-fuego"></div></div>
            </div>
            <div class="flex items-center justify-between"><span class="font-mono text-sm text-neon">+290 XP <span class="text-xs text-slate-500">| Inicial</span></span><a href="#" class="btn btn-secundario px-3 py-1 text-xs">Entrenar</a></div>
          </article>

          <article class="tarjeta flex flex-col gap-3">
            <div class="flex items-center justify-between"><span class="rounded bg-rose-400/10 px-2 py-0.5 font-mono text-xs text-rose-300">MOD-20</span><span class="font-mono text-xs text-slate-500">Enterprise core</span></div>
            <h3 class="text-lg font-bold">Spring Boot &amp; Java Cloud</h3>
            <p class="text-sm text-slate-400">Arquitectura en capas, JPA, endpoints REST seguros y contenedores Docker.</p>
            <div class="mt-auto">
              <p class="flex justify-between text-xs text-slate-400"><span>Progreso de nodos</span><span class="font-mono text-rose-300">16 / 24</span></p>
              <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Progreso de Spring Boot" aria-valuenow="66" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-2/3 rounded-full bg-rose-400"></div></div>
            </div>
            <div class="flex items-center justify-between"><span class="font-mono text-sm text-neon">+310 XP <span class="text-xs text-slate-500">| Avanzado</span></span><a href="#" class="btn btn-secundario px-3 py-1 text-xs">Entrenar</a></div>
          </article>

          <article class="tarjeta flex flex-col gap-3">
            <div class="flex items-center justify-between"><span class="rounded bg-sky-400/10 px-2 py-0.5 font-mono text-xs text-sky-300">MOD-23</span><span class="font-mono text-xs text-slate-500">Tipado estricto</span></div>
            <h3 class="text-lg font-bold">TypeScript Pro</h3>
            <p class="text-sm text-slate-400">Genéricos avanzados, decoradores, tipos condicionales y diseño de bibliotecas.</p>
            <div class="mt-auto">
              <p class="flex justify-between text-xs text-slate-400"><span>Progreso de nodos</span><span class="font-mono text-sky-300">12 / 16</span></p>
              <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Progreso de TypeScript" aria-valuenow="75" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-3/4 rounded-full bg-sky-400"></div></div>
            </div>
            <div class="flex items-center justify-between"><span class="font-mono text-sm text-neon">+290 XP <span class="text-xs text-slate-500">| Intermedio</span></span><a href="#" class="btn btn-secundario px-3 py-1 text-xs">Entrenar</a></div>
          </article>

          <article class="tarjeta flex flex-col gap-3">
            <div class="flex items-center justify-between"><span class="rounded bg-pink-400/10 px-2 py-0.5 font-mono text-xs text-pink-300">MOD-16</span><span class="font-mono text-xs text-slate-500">Game dev web</span></div>
            <h3 class="text-lg font-bold">Phaser Engine &amp; JS</h3>
            <p class="text-sm text-slate-400">Física arcade, spritesheets, colisiones y publicación web de minijuegos.</p>
            <div class="mt-auto">
              <p class="flex justify-between text-xs text-slate-400"><span>Progreso de nodos</span><span class="font-mono text-pink-300">8 / 15</span></p>
              <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Progreso de Phaser" aria-valuenow="53" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-[53%] rounded-full bg-pink-400"></div></div>
            </div>
            <div class="flex items-center justify-between"><span class="font-mono text-sm text-neon">+260 XP <span class="text-xs text-slate-500">| Inicial</span></span><a href="#" class="btn btn-secundario px-3 py-1 text-xs">Entrenar</a></div>
          </article>
        </div>
      </section>
      <!-- /SECCION:rutas -->

      <!-- SECCION:fama -->
      <!-- ===== HALL OF FAME ===== -->
      <section id="fama" aria-labelledby="titulo-fama" class="scroll-mt-24">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p class="etiqueta-mono inline-block rounded border border-oro/40 px-2 py-0.5 text-[10px] text-oro">🏆 Hall of Fame · Temporada 04</p>
            <h2 id="titulo-fama" class="mt-2 text-2xl font-bold lg:text-3xl">Liga Obsidiana: Top 10 Alumnos</h2>
          </div>
          <p class="rounded-lg border border-borde px-3 py-1.5 font-mono text-xs text-slate-400">Cierre de temporada: <span class="text-neon">04d : 18h : 32m</span></p>
        </div>

        <!-- Podio: 3 columnas siempre; el 1.º mas alto y mas ancho -->
        <ol class="mt-10 grid grid-cols-[1fr_1.15fr_1fr] items-end gap-2 sm:gap-4 lg:gap-6">
          <li class="relative flex flex-col items-center gap-2 rounded-2xl border-2 border-slate-300/70 bg-panel px-1 pt-8 pb-4 text-center sm:px-4">
            <span class="absolute -top-4 grid size-8 place-items-center rounded-full border-2 border-slate-300 bg-fondo font-bold">2</span>
            <span class="grid size-12 place-items-center rounded-full border-2 border-neon/60 font-display font-bold text-neon sm:size-16 sm:text-lg">VAL</span>
            <span class="w-full truncate text-xs font-semibold sm:text-base">@DevValkyrie</span>
            <span class="font-mono text-[10px] text-slate-400">Cyber Wizard</span>
            <span class="rounded-full bg-neon/10 px-2 py-0.5 font-mono text-xs text-neon sm:text-sm">13.200 XP</span>
            <span class="hidden gap-1 text-[10px] lg:flex"><span class="rounded border border-borde px-1.5">OpenGL</span><span class="rounded border border-borde px-1.5">Rust</span></span>
            <span class="hidden text-xs text-fuego sm:block">🔥 Racha 28 días</span>
          </li>
          <li class="relative flex flex-col items-center gap-2 rounded-2xl border-2 border-oro bg-linear-to-b from-oro/15 to-panel px-1 pt-10 pb-6 text-center shadow-xl shadow-oro/20 sm:px-4 lg:pb-8">
            <span class="absolute -top-4 rounded-full bg-oro px-3 py-1 font-mono text-[10px] font-bold text-fondo uppercase"><span aria-hidden="true">👑</span> 1.º <span class="hidden sm:inline">lugar supremo</span></span>
            <span class="grid size-16 place-items-center rounded-full border-2 border-oro bg-oro/10 font-display text-lg font-bold text-oro shadow-lg shadow-oro/40 sm:size-20 sm:text-xl">NEO</span>
            <span class="w-full truncate text-sm font-bold sm:text-lg">@NeoCoder_X</span>
            <span class="font-mono text-[10px] text-oro">Gran Arquitecto Obsidian</span>
            <span class="rounded-full border border-oro/50 bg-oro/10 px-3 py-0.5 font-mono text-sm font-bold text-oro sm:text-base">14.850 XP</span>
            <span class="hidden gap-1 text-[10px] lg:flex"><span class="rounded border border-borde px-1.5">C++20</span><span class="rounded border border-borde px-1.5">SDL3 Engine</span></span>
            <span class="hidden text-xs text-fuego sm:block">🔥 Racha 45 días continuos</span>
          </li>
          <li class="relative flex flex-col items-center gap-2 rounded-2xl border-2 border-orange-500/80 bg-panel px-1 pt-8 pb-4 text-center sm:px-4">
            <span class="absolute -top-4 grid size-8 place-items-center rounded-full border-2 border-orange-500 bg-fondo font-bold">3</span>
            <span class="grid size-12 place-items-center rounded-full border-2 border-orange-500/70 font-display font-bold text-fuego sm:size-16 sm:text-lg">GLT</span>
            <span class="w-full truncate text-xs font-semibold sm:text-base">@GlitchHunter</span>
            <span class="font-mono text-[10px] text-slate-400">Kernel Master</span>
            <span class="rounded-full bg-fuego/10 px-2 py-0.5 font-mono text-xs text-fuego sm:text-sm">12.450 XP</span>
            <span class="hidden gap-1 text-[10px] lg:flex"><span class="rounded border border-borde px-1.5">WASM</span><span class="rounded border border-borde px-1.5">C++ Core</span></span>
            <span class="hidden text-xs text-fuego sm:block">🔥 Racha 19 días</span>
          </li>
        </ol>

        <!-- Puestos 4 a 10, CELULAR: lista de filas (oculta desde md) -->
        <ol start="4" class="mt-8 space-y-2 md:hidden">
          <li class="flex items-center gap-3 rounded-xl border border-borde bg-panel px-4 py-3"><span class="w-5 font-mono text-slate-400">4</span><span class="grid size-9 shrink-0 place-items-center rounded-lg bg-borde" aria-hidden="true">⚡</span><span class="min-w-0 flex-1"><span class="block truncate font-semibold">@ZeroByte_Arg</span><span class="block text-xs text-slate-400">C++ · <span class="text-emerald-400">▲ +1</span></span></span><span class="text-right font-mono">10.900<span class="block text-xs text-slate-500">XP</span></span></li>
          <li class="flex items-center gap-3 rounded-xl border border-borde bg-panel px-4 py-3"><span class="w-5 font-mono text-slate-400">5</span><span class="grid size-9 shrink-0 place-items-center rounded-lg bg-borde" aria-hidden="true">🧙</span><span class="min-w-0 flex-1"><span class="block truncate font-semibold">@PixelSage</span><span class="block text-xs text-slate-400">SDL3 · <span class="text-emerald-400">▲ +3</span></span></span><span class="text-right font-mono">9.850<span class="block text-xs text-slate-500">XP</span></span></li>
          <li class="flex items-center gap-3 rounded-xl border border-borde bg-panel px-4 py-3"><span class="w-5 font-mono text-slate-400">6</span><span class="grid size-9 shrink-0 place-items-center rounded-lg bg-borde" aria-hidden="true">🦊</span><span class="min-w-0 flex-1"><span class="block truncate font-semibold">@CodeKitsune</span><span class="block text-xs text-slate-400">OpenGL · <span class="text-rose-400">▼ −2</span></span></span><span class="text-right font-mono">8.920<span class="block text-xs text-slate-500">XP</span></span></li>
          <li class="flex items-center gap-3 rounded-xl border border-borde bg-panel px-4 py-3"><span class="w-5 font-mono text-slate-400">7</span><span class="grid size-9 shrink-0 place-items-center rounded-lg bg-borde" aria-hidden="true">⚔</span><span class="min-w-0 flex-1"><span class="block truncate font-semibold">@ByteSamurai</span><span class="block text-xs text-slate-400">WASM · <span class="text-slate-400">= 0</span></span></span><span class="text-right font-mono">8.100<span class="block text-xs text-slate-500">XP</span></span></li>
          <li class="flex items-center gap-3 rounded-xl border border-borde bg-panel px-4 py-3"><span class="w-5 font-mono text-slate-400">8</span><span class="grid size-9 shrink-0 place-items-center rounded-lg bg-borde" aria-hidden="true">🐍</span><span class="min-w-0 flex-1"><span class="block truncate font-semibold">@LaraBinary</span><span class="block text-xs text-slate-400">Python · <span class="text-emerald-400">▲ +1</span></span></span><span class="text-right font-mono">7.650<span class="block text-xs text-slate-500">XP</span></span></li>
          <li class="flex items-center gap-3 rounded-xl border border-borde bg-panel px-4 py-3"><span class="w-5 font-mono text-slate-400">9</span><span class="grid size-9 shrink-0 place-items-center rounded-lg bg-borde" aria-hidden="true">🕶</span><span class="min-w-0 flex-1"><span class="block truncate font-semibold">@MatrixWalker</span><span class="block text-xs text-slate-400">Java · <span class="text-rose-400">▼ −3</span></span></span><span class="text-right font-mono">6.980<span class="block text-xs text-slate-500">XP</span></span></li>
          <li class="flex items-center gap-3 rounded-xl border border-neon/60 bg-neon/5 px-4 py-3"><span class="w-5 font-mono text-neon">10</span><img src="/img/cursos/html/gheco-logo.webp" alt="" width="36" height="36" class="size-9 shrink-0 rounded-lg"><span class="min-w-0 flex-1"><span class="block truncate font-semibold text-neon">@GhecoDev <span class="text-xs font-normal text-slate-400">(vos)</span></span><span class="block text-xs text-slate-400">TypeScript · <span class="text-emerald-400">▲ +4</span></span></span><span class="text-right font-mono text-neon">6.400<span class="block text-xs text-slate-500">XP</span></span></li>
        </ol>

        <!-- Puestos 4 a 10, COMPUTADORA: tabla de verdad (visible desde md) -->
        <div class="mt-10 hidden overflow-hidden rounded-2xl border border-borde md:block">
          <table class="w-full text-left text-sm">
            <caption class="sr-only">Puestos 4 a 10 de la Liga Obsidiana</caption>
            <thead class="bg-panel font-mono text-[10px] tracking-widest text-slate-500 uppercase">
              <tr><th scope="col" class="px-5 py-3">Rank</th><th scope="col" class="px-5 py-3">Desarrollador</th><th scope="col" class="px-5 py-3">Rango y especialidad</th><th scope="col" class="px-5 py-3">Tendencia</th><th scope="col" class="px-5 py-3">Racha</th><th scope="col" class="px-5 py-3 text-right">Puntos</th></tr>
            </thead>
            <tbody class="divide-y divide-borde">
              <tr class="hover:bg-panel"><td class="px-5 py-3 font-mono text-neon">#04</td><th scope="row" class="px-5 py-3 font-semibold">@ZeroByte_Arg</th><td class="px-5 py-3 text-slate-400">C++ Moderno / Memory Guru</td><td class="px-5 py-3 text-emerald-400">▲ +1</td><td class="px-5 py-3 text-fuego">🔥 14d</td><td class="px-5 py-3 text-right font-mono">10.900 XP</td></tr>
              <tr class="hover:bg-panel"><td class="px-5 py-3 font-mono text-neon">#05</td><th scope="row" class="px-5 py-3 font-semibold">@PixelSage</th><td class="px-5 py-3 text-slate-400">SDL3 Engine / Game Loops</td><td class="px-5 py-3 text-emerald-400">▲ +3</td><td class="px-5 py-3 text-fuego">🔥 11d</td><td class="px-5 py-3 text-right font-mono">9.850 XP</td></tr>
              <tr class="hover:bg-panel"><td class="px-5 py-3 font-mono text-neon">#06</td><th scope="row" class="px-5 py-3 font-semibold">@CodeKitsune</th><td class="px-5 py-3 text-slate-400">OpenGL Shader Specialist</td><td class="px-5 py-3 text-rose-400">▼ −2</td><td class="px-5 py-3 text-fuego">🔥 8d</td><td class="px-5 py-3 text-right font-mono">8.920 XP</td></tr>
              <tr class="hover:bg-panel"><td class="px-5 py-3 font-mono text-neon">#07</td><th scope="row" class="px-5 py-3 font-semibold">@ByteSamurai</th><td class="px-5 py-3 text-slate-400">WebAssembly &amp; C Native</td><td class="px-5 py-3 text-slate-400">= 0</td><td class="px-5 py-3 text-fuego">🔥 18d</td><td class="px-5 py-3 text-right font-mono">8.100 XP</td></tr>
              <tr class="hover:bg-panel"><td class="px-5 py-3 font-mono text-neon">#08</td><th scope="row" class="px-5 py-3 font-semibold">@LaraBinary</th><td class="px-5 py-3 text-slate-400">Python Algorithms &amp; ML</td><td class="px-5 py-3 text-emerald-400">▲ +1</td><td class="px-5 py-3 text-fuego">🔥 15d</td><td class="px-5 py-3 text-right font-mono">7.650 XP</td></tr>
              <tr class="hover:bg-panel"><td class="px-5 py-3 font-mono text-neon">#09</td><th scope="row" class="px-5 py-3 font-semibold">@MatrixWalker</th><td class="px-5 py-3 text-slate-400">Java Spring Boot Cloud</td><td class="px-5 py-3 text-rose-400">▼ −3</td><td class="px-5 py-3 text-fuego">🔥 6d</td><td class="px-5 py-3 text-right font-mono">6.980 XP</td></tr>
              <tr class="bg-neon/5"><td class="px-5 py-3 font-mono text-neon">#10</td><th scope="row" class="px-5 py-3 font-semibold text-neon">@GhecoDev <span class="font-normal text-slate-400">(vos)</span></th><td class="px-5 py-3 text-slate-400">TypeScript Pro / Fullstack</td><td class="px-5 py-3 text-emerald-400">▲ +4</td><td class="px-5 py-3 text-fuego">🔥 9d</td><td class="px-5 py-3 text-right font-mono text-neon">6.400 XP</td></tr>
            </tbody>
          </table>
        </div>
      </section>
      <!-- /SECCION:fama -->

    </main>

    <!-- SECCION:pie -->
    <!-- ===== PIE ===== -->
    <footer class="border-t border-borde">
      <div class="mx-auto grid max-w-7xl gap-6 px-4 py-8 text-sm md:grid-cols-[2fr_1fr_1fr] md:items-center">
        <div class="flex items-center gap-3">
          <img src="/img/cursos/html/gheco-logo.webp" alt="" width="36" height="36" class="size-9 rounded-lg">
          <p><span class="font-display font-bold">GhecoSoft-Code Platform</span><br><span class="text-xs text-slate-500">Formación avanzada en bajo nivel, motores de videojuegos y compilación real.</span></p>
        </div>
        <ul class="space-y-1 font-mono text-xs text-slate-400">
          <li><span class="text-emerald-400">●</span> Cloud Compiler Clang 18: online</li>
          <li><span class="text-emerald-400">●</span> GCC 14 / Emscripten: 99.98% uptime</li>
        </ul>
        <p class="font-mono text-xs text-slate-500 md:text-right">© 2026 GhecoSoft-Code.<br>Obsidian Design Protocol v4.2</p>
      </div>
    </footer>
    <!-- /SECCION:pie -->

    <!-- SECCION:barra -->
    <!-- ===== BARRA INFERIOR (solo celular y tablet) ===== -->
    <nav aria-label="Secciones" class="fixed inset-x-0 bottom-0 z-40 border-t border-borde bg-panel/95 backdrop-blur lg:hidden">
      <div class="mx-auto flex max-w-lg">
        <a href="#rutas" class="flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] text-slate-400 hover:text-neon"><span aria-hidden="true" class="text-lg">🗺</span>Campañas</a>
        <a href="#" class="flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] text-slate-400 hover:text-neon"><span aria-hidden="true" class="text-lg">📖</span>Lecciones</a>
        <a href="#fama" aria-current="page" class="my-1 flex flex-1 flex-col items-center gap-0.5 rounded-xl border border-neon/50 bg-neon/10 py-1 text-[11px] text-neon"><span aria-hidden="true" class="text-lg">⚔</span>Arena</a>
        <a href="#" class="flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] text-slate-400 hover:text-neon"><span aria-hidden="true" class="text-lg">🌳</span>Árbol</a>
      </div>
    </nav>
    <!-- /SECCION:barra -->
  </body>
</html>
```

### Así se ve

celular: capturas/R04-N04-ejemplo-celular.webp
compu: capturas/R04-N04-ejemplo-compu.webp

### ¿Para qué sirve?

Los rankings, las tablas de posiciones y los resultados de búsqueda tienen que funcionar en cualquier pantalla. Mostrar los mismos datos como tarjetas en el celular y como tabla en la compu es una técnica que usan los diarios deportivos, los bancos y las tiendas.

### Errores habituales

**Orco: el podio se sale en el celular**: un nombre largo o un `min-w` empujan la columna. `truncate` necesita un ancho (`w-full`) para cortar.

**Troll: la medalla queda cortada**: la tarjeta (o un padre) tiene `overflow-hidden`; o le falta espacio arriba a la lista (`mt-10`).

**Ogro: `hidden` y `md:table`**: para mostrar una tabla desde `md` se usa `hidden md:table` (o envolverla en un `div` con `hidden md:block`); con `md:block` en la propia tabla, sus columnas se desarman.

### Micro-misión R04-N04-P5 · Tu puesto a la vista

```meta
lugar: La Gran Catedral de los Vitrales
personajes: Iris, Gheco, Nora
recompensa: xp 15, monedas 6
antes: R04-N04-M1
```

#### Escena
En el salón de la fama la lista es larguísima y tu puesto se pierde abajo.
—Que tu fila quede pegada abajo de la pantalla —dice Nora— hasta que llegues a ella.

#### Gheco sugiere
`sticky bottom-4` deja un elemento pegado a 1rem del borde de abajo mientras su lugar real no aparece en pantalla. Cuando llegás, se queda en su posición.

#### Desafío
Un ranking largo, donde tu puesto queda siempre a la vista. Escribí todo **adentro del `<body>`**.

1. Un `ol` con **doce** `li`, todos con la clase `tarjeta` (cada uno con un nombre y sus puntos).
2. A **uno** de ellos (tu puesto), sumale `sticky bottom-4 text-neon`: `<li class="tarjeta sticky bottom-4 text-neon">8 · Vos</li>`.

`sticky bottom-4` lo deja pegado abajo mientras bajás, hasta que llegás a su lugar.

**Se comprueba:** doce `li.tarjeta` en el `ol`, y uno solo con `sticky`, `bottom-4` y `text-neon`.

#### Pasos
1. En el `body`: `<ol>` con doce `<li class="tarjeta">1 · Nombre</li>` (cada uno con su nombre y puntos).
2. A uno solo (tu puesto): `<li class="tarjeta sticky bottom-4 text-neon">8 · Vos</li>`.
3. Cerrá con `</ol>`.
4. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Tu puesto a la vista</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
ol > li.tarjeta #
li.tarjeta[class~="sticky"][class~="bottom-4"] #
li[class~="sticky"][class~="text-neon"] #
```

#### Salida esperada
```
ol > li.tarjeta #: 12
li.tarjeta[class~="sticky"][class~="bottom-4"] #: 1
li[class~="sticky"][class~="text-neon"] #: 1
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Tu puesto siempre a la vista</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
  <body class="pb-20">
    <main class="space-y-2 p-4">
      <p class="text-sm text-slate-400">Hacé scroll: tu fila queda pegada abajo hasta que llegás a ella.</p>
      <ol start="4" class="space-y-2">
        <li class="tarjeta py-3">4 · @ZeroByte_Arg</li><li class="tarjeta py-3">5 · @PixelSage</li><li class="tarjeta py-3">6 · @CodeKitsune</li>
        <li class="tarjeta py-3">7 · @ByteSamurai</li><li class="tarjeta py-3">8 · @LaraBinary</li><li class="tarjeta py-3">9 · @MatrixWalker</li>
        <li class="tarjeta py-3">11 · @NullPointer</li><li class="tarjeta py-3">12 · @SegFaultKid</li><li class="tarjeta py-3">13 · @HeapHero</li>
        <li class="tarjeta py-3">14 · @StackSmash</li><li class="tarjeta py-3">15 · @RustAcean</li>
        <!-- sticky bottom: se queda abajo mientras su lugar real no aparece en pantalla -->
        <li class="tarjeta sticky bottom-4 border-neon/60 bg-panel py-3 text-neon shadow-brillo">10 · @GhecoDev (vos) · 6.400 XP</li>
      </ol>
    </main>
  </body>
</html>
```

#### Al superarla
Nora baja por la lista y tu fila la acompaña desde abajo, hasta que se encuentra con su lugar. Se ríe sola.

#### Imagen
- Una columna larga de plaquitas de vidrio en el salón de la fama, con una plaquita cian brillante abajo de todo.
- Nora baja una escalera mirando las plaquitas; Iris señala la cian; Gheco viaja sobre la plaquita cian.

### Micro-misión R04-N04-P6 · Una sola tabla

```meta
lugar: La Gran Catedral de los Vitrales
personajes: Iris, Gheco, Tesela
recompensa: xp 15, monedas 6
antes: R04-N04-M2
```

#### Escena
La tabla del salón de la fama tenía dos versiones, una para cada pantalla. Tesela quiere una sola.
—En el celular, que se deslice de costado ella sola. La página, quieta.

#### Gheco sugiere
`overflow-x-auto` en el contenedor le da scroll propio; `min-w-[40rem]` en la tabla la mantiene ancha aunque la pantalla sea angosta. Y la tabla, con su `caption` y sus `scope`.

#### Desafío
Una tabla ancha que, en el celular, se desliza de costado. Escribí todo **adentro del `<body>`**.

1. Un `<div class="overflow-x-auto">` y, directamente adentro, `<table class="min-w-[40rem]">`.
2. Adentro de la tabla, un `caption` con el título.
3. Un `thead` con una fila de **cinco** `th scope="col"`.
4. Un `tbody` con **tres** filas; cada una empieza con un `th scope="row"` y sigue con cuatro `td`.

**Se comprueba:** la tabla con `min-w-[40rem]` directamente adentro del `div` con `overflow-x-auto`, un `caption`, cinco `th` con `scope="col"` y tres con `scope="row"`.

#### Pasos
1. En el `body`: `<div class="overflow-x-auto">` y, adentro, `<table class="min-w-[40rem]">`.
2. Adentro de la tabla: `<caption>` con el título.
3. `<thead><tr>` con cinco `<th scope="col">…</th>` y `</tr></thead>`.
4. `<tbody>` con tres filas; cada una `<tr><th scope="row">…</th>` y cuatro `<td>…</td>` `</tr>`.
5. Cerrá `</tbody>`, `</table>` y `</div>`.
6. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Una sola tabla</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
div[class~="overflow-x-auto"] > table[class~="min-w-[40rem]"] #
caption #
th[scope="col"] #
th[scope="row"] #
```

#### Salida esperada
```
div[class~="overflow-x-auto"] > table[class~="min-w-[40rem]"] #: 1
caption #: 1
th[scope="col"] #: 5
th[scope="row"] #: 3
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Tabla con scroll horizontal</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
  <body class="p-4">
    <!-- La otra solucion: UNA sola tabla que en el celular se desliza de costado -->
    <div class="overflow-x-auto rounded-2xl border border-borde">
      <table class="w-full min-w-[40rem] text-left text-sm">
        <caption class="sr-only">Puestos 4 a 6</caption>
        <thead class="bg-panel font-mono text-[10px] tracking-widest text-slate-500 uppercase">
          <tr><th scope="col" class="px-4 py-3">Rank</th><th scope="col" class="px-4 py-3">Desarrollador</th><th scope="col" class="px-4 py-3">Especialidad</th><th scope="col" class="px-4 py-3">Racha</th><th scope="col" class="px-4 py-3 text-right">Puntos</th></tr>
        </thead>
        <tbody class="divide-y divide-borde">
          <tr><td class="px-4 py-3 font-mono text-neon">#04</td><th scope="row" class="px-4 py-3">@ZeroByte_Arg</th><td class="px-4 py-3 text-slate-400">C++ Moderno</td><td class="px-4 py-3 text-fuego">🔥 14d</td><td class="px-4 py-3 text-right font-mono">10.900</td></tr>
          <tr><td class="px-4 py-3 font-mono text-neon">#05</td><th scope="row" class="px-4 py-3">@PixelSage</th><td class="px-4 py-3 text-slate-400">SDL3 Engine</td><td class="px-4 py-3 text-fuego">🔥 11d</td><td class="px-4 py-3 text-right font-mono">9.850</td></tr>
          <tr><td class="px-4 py-3 font-mono text-neon">#06</td><th scope="row" class="px-4 py-3">@CodeKitsune</th><td class="px-4 py-3 text-slate-400">OpenGL</td><td class="px-4 py-3 text-fuego">🔥 8d</td><td class="px-4 py-3 text-right font-mono">8.920</td></tr>
        </tbody>
      </table>
    </div>
  </body>
</html>
```

#### Al superarla
En el celular la tabla se desliza sola y la página no se mueve. Tesela tira a la basura la versión vieja de la tabla.

#### Imagen
- Una tira larga de vidrio con columnas de colores que se desliza de costado dentro de un marco de piedra.
- Tesela desliza la tira con un dedo; Iris sostiene el marco; Gheco corre por arriba de la tira.

### Prueba del sello

#### ¿Por qué el orden del podio en el HTML es 2-1-3?

Porque la grilla acomoda las columnas en el orden del HTML: escribiendo 2-1-3, el segundo queda a la izquierda, el primero en el medio (la columna más ancha) y el tercero a la derecha, como un podio de verdad.

#### Si los datos están dos veces, ¿por qué el lector de pantalla no los lee dos veces?

Porque una de las dos copias está oculta con `display: none` (`md:hidden` o `hidden md:block`), y lo que tiene `display: none` no existe para el lector de pantalla.

#### ¿Qué ventaja y qué desventaja tiene la tabla con scroll frente a lista + tabla?

Ventaja: los datos están **una sola vez**, más fácil de mantener. Desventaja: en el celular hay que deslizar de costado para ver todas las columnas, que es más incómodo que una lista pensada para la pantalla chica.

### Micro-misión R04-N04-P1 · El podio imponente

```meta
lugar: La Gran Catedral de los Vitrales
personajes: Iris, Teo
carta: El podio con clases | grid grid-cols-3 items-end gap-2 · el del medio, más alto
recompensa: xp 10, oro 10
```

#### Escena
En lo más alto del ventanal van los campeones de la **Liga Obsidiana**. Teo ya está practicando la pose del primer puesto.

#### Gheco sugiere
`grid grid-cols-3 items-end gap-2`: tres columnas, apoyadas abajo, con espacio entre ellas.

#### Desafío
Los tres escalones del podio están uno debajo del otro. Los queremos en fila y apoyados abajo.

1. Agregale al `ol` el atributo: `class="grid grid-cols-3 items-end gap-2"`

`grid-cols-3` arma tres columnas e `items-end` los apoya abajo, como un podio. Los `li` no se tocan.

**Se comprueba:** que el `class` del `ol` sea exactamente `grid grid-cols-3 items-end gap-2`.

#### Pasos
1. Buscá `<ol>`.
2. Cambialo por `<ol class="grid grid-cols-3 items-end gap-2">`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<ol>
  <li class="h-24 bg-slate-400/40 text-center">2 · Nadia</li>
  <li class="h-32 bg-amber-400/60 text-center">1 · Iris</li>
  <li class="h-16 bg-orange-700/40 text-center">3 · Teo</li>
</ol>
```

#### Inspector
```
ol @class
```

#### Salida esperada
```
ol @class: grid grid-cols-3 items-end gap-2
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<ol class="grid grid-cols-3 items-end gap-2">
  <li class="h-24 bg-slate-400/40 text-center">2 · Nadia</li>
  <li class="h-32 bg-amber-400/60 text-center">1 · Iris</li>
  <li class="h-16 bg-orange-700/40 text-center">3 · Teo</li>
</ol>
```

#### Al superarla
El podio se para sobre el piso. Teo está tercero y dice que el podio está mal.

#### Imagen
- Un podio de vidrio de tres escalones, dorado en el medio.
- Teo (15, flaco, pelo negro enrulado con purpurina, pecas, delantal manchado de todos los colores, cinturón con frascos de vidrio molido) en el tercer escalón, protestando.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) se ríe.

### Micro-misión R04-N04-P2 · Dos formas para los mismos datos

```meta
lugar: La Gran Catedral de los Vitrales
personajes: Iris, Tesela
carta: Lista o tabla | md:hidden en la lista · hidden md:table en la tabla · los mismos datos, dos formas
recompensa: xp 10, oro 10
```

#### Escena
La tabla de diez filas no entra en la cabaña. —Los mismos datos pueden tener **dos formas** —dice {mentor}.

#### Gheco sugiere
En la cabaña, la lista (`md:hidden`); en el castillo, la tabla (`hidden md:table`). Una se ve, la otra no.

#### Desafío
Los mismos datos están dos veces: como lista (para el celular) y como tabla (para la compu). Hay que mostrar uno u otro según la pantalla.

1. Agregale al `ol` el atributo `class="md:hidden"` (se esconde desde la pantalla mediana).
2. Agregale a la `table` el atributo `class="hidden md:table"` (escondida en el celular y visible como tabla desde la mediana).

Probalo en *Celular* y en *Compu*: tiene que verse uno solo por vez.

**Se comprueba:** que el `ol` tenga `md:hidden` y la `table`, `hidden md:table`.

#### Pasos
1. Cambiá `<ol>` por `<ol class="md:hidden">`.
2. Cambiá `<table>` por `<table class="hidden md:table">`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<ol>
  <li>Nadia · 120 puntos</li>
  <li>Iris · 95 puntos</li>
</ol>
<table>
  <thead><tr><th scope="col">Aprendiz</th><th scope="col">Puntos</th></tr></thead>
  <tbody><tr><td>Nadia</td><td>120</td></tr><tr><td>Iris</td><td>95</td></tr></tbody>
</table>
```

#### Inspector
```
ol @class
table @class
```

#### Salida esperada
```
ol @class: md:hidden
table @class: hidden md:table
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<ol class="md:hidden">
  <li>Nadia · 120 puntos</li>
  <li>Iris · 95 puntos</li>
</ol>
<table class="hidden md:table">
  <thead><tr><th scope="col">Aprendiz</th><th scope="col">Puntos</th></tr></thead>
  <tbody><tr><td>Nadia</td><td>120</td></tr><tr><td>Iris</td><td>95</td></tr></tbody>
</table>
```

#### Al superarla
En la cabaña, una lista prolija; en el castillo, la tabla. {mentor}, más bajito: —Cuando termines, quiero pedirte algo para mí.

#### Imagen
- Una ventanita con una lista y un ventanal con una tabla, con los mismos nombres.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) habla en voz baja.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) escucha.

### Micro-misión R04-N04-P3 · El título que no se ve pero se oye

```meta
lugar: La Gran Catedral de los Vitrales
personajes: Iris, Nora
carta: caption sr-only | el título de la tabla para el lector de pantalla, sin ocupar lugar en la página
recompensa: xp 10, oro 10
```

#### Escena
El diseño del ventanal no lleva título encima de la tabla: ya hay uno grande arriba. Pero Nora necesita saber de qué es la tabla.

#### Gheco sugiere
Un `caption` con la clase `sr-only`: no se ve, pero el lector de pantalla lo lee.

#### Desafío
La tabla necesita un título para quien usa lector de pantalla, pero no queremos que se vea.

1. Justo después de `<table>` (antes del `<thead>`), escribí:
   `<caption class="sr-only">Liga Obsidiana: los diez mejores</caption>`

Tiene que ser lo **primero** adentro de la tabla. `sr-only` lo esconde a la vista, pero el lector lo lee.

**Se comprueba:** que el `caption` diga *Liga Obsidiana: los diez mejores* y tenga la clase `sr-only`.

#### Pasos
1. Justo debajo de `<table>`, escribí `<caption class="sr-only">Liga Obsidiana: los diez mejores</caption>`.
2. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<table>
  <thead><tr><th scope="col">Aprendiz</th><th scope="col">Puntos</th></tr></thead>
  <tbody><tr><td>Nadia</td><td>120</td></tr></tbody>
</table>
```

#### Inspector
```
caption
caption @class
```

#### Salida esperada
```
caption: Liga Obsidiana: los diez mejores
caption @class: sr-only
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<table>
  <caption class="sr-only">Liga Obsidiana: los diez mejores</caption>
  <thead><tr><th scope="col">Aprendiz</th><th scope="col">Puntos</th></tr></thead>
  <tbody><tr><td>Nadia</td><td>120</td></tr></tbody>
</table>
```

#### Al superarla
Nora toca la tabla: —Liga Obsidiana, los diez mejores. —Teo no está. Nadie se lo dice.

#### Imagen
- Una tabla de vidrio con un título que solo brilla para quien la toca.
- Nora (30, ciega, alta, piel oscura, trenzas finas con un broche de vidrio, túnica gris perla, guantes sin dedos, bastón de vidrio) toca la tabla.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) sonríe.

### Micro-misión R04-N04-P4 · El vitral de las líderes

```meta
lugar: La Gran Catedral de los Vitrales
personajes: Iris, Tesela
carta: Listas con sentido | una lista de personas es un <ul> · cada una en su <li>, con su retrato y su nombre
recompensa: xp 10, oro 10
```

#### Escena
—Siempre quise un vitral con todas las líderes del mundo juntas —le dice {mentor}. Iris ya empezó: falta una.

#### Gheco sugiere
Cada líder es un `li` de la lista. Copiá uno y cambiale el nombre.

#### Desafío
Falta una líder en la lista.

1. Después del último `<li>Kaffa</li>` y **antes** del `</ul>`, escribí `<li>Tesela</li>`.

Ojo: es *Tesela* (con **e**), no *Tesla*.

**Se comprueba:** que la lista tenga cinco `li` y que el último diga *Tesela*.

#### Pasos
1. Debajo de `<li>Kaffa</li>`, escribí `<li>Tesela</li>`.
2. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<ul class="grid grid-cols-2 gap-4 md:grid-cols-4">
  <li>Ofidia</li>
  <li>Maese Ferrum</li>
  <li>Tesla</li>
  <li>Kaffa</li>
</ul>
```

#### Inspector
```
ul li #
ul li:last-child
```

#### Salida esperada
```
ul li #: 5
ul li:last-child: Tesela
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<ul class="grid grid-cols-2 gap-4 md:grid-cols-4">
  <li>Ofidia</li>
  <li>Maese Ferrum</li>
  <li>Tesla</li>
  <li>Kaffa</li>
  <li>Tesela</li>
</ul>
```

#### Al superarla
{mentor} se ve en el vitral, al lado de Tesla y de su viejo maestro Ferrum. Se saca el monóculo y no lo limpia: se lo queda mirando un rato largo.

#### Imagen
- Un vitral con cinco retratos de líderes, uno al lado del otro.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) se mira en el vitral, emocionada, con el monóculo en la mano.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) al lado.

### Encargo R04-N04-E1 · La tabla del torneo

```meta
obligatoria: no
entrega: codigo
entorno: navegador
monedas: 3
xp: 10
```

#### Consigna

Una liga de fútbol quiere su tabla de posiciones: tarjetas en el celular y la tabla completa (PJ, G, E, P, Pts) en la compu.

#### Criterio de aprobación

- Tarjetas en *Celular* y tabla en *Compu*, con `md:hidden` / `hidden md:block`.
- La tabla tiene `caption` y `scope`.

#### Cómo debe quedar

celular: capturas/R04-N04-E1-celular.webp
compu: capturas/R04-N04-E1-compu.webp

#### Código inicial

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>La tabla del torneo</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
    <title>Torneo de fútbol</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
  <body class="bg-green-50 p-4 text-slate-800">
    <main class="mx-auto max-w-4xl">
      <h1 class="text-2xl font-bold">Liga Barrial · Fecha 12</h1>
      <!-- Celular: tarjetas -->
      <ol class="mt-4 space-y-2 md:hidden">
        <li class="flex justify-between rounded-lg bg-white p-3 shadow-sm"><span>1. Los Pumas</span><strong>28 pts</strong></li>
        <li class="flex justify-between rounded-lg bg-white p-3 shadow-sm"><span>2. Atlético Faro</span><strong>25 pts</strong></li>
        <li class="flex justify-between rounded-lg bg-white p-3 shadow-sm"><span>3. Deportivo Sur</span><strong>21 pts</strong></li>
      </ol>
      <!-- Computadora: tabla -->
      <table class="mt-4 hidden w-full overflow-hidden rounded-lg bg-white shadow-sm md:table">
        <caption class="sr-only">Tabla de posiciones</caption>
        <thead class="bg-green-700 text-left text-white"><tr><th scope="col" class="p-3">Equipo</th><th scope="col" class="p-3">PJ</th><th scope="col" class="p-3">G</th><th scope="col" class="p-3">E</th><th scope="col" class="p-3">P</th><th scope="col" class="p-3">Pts</th></tr></thead>
        <tbody class="divide-y">
          <tr><th scope="row" class="p-3 text-left">Los Pumas</th><td class="p-3">12</td><td class="p-3">9</td><td class="p-3">1</td><td class="p-3">2</td><td class="p-3 font-bold">28</td></tr>
          <tr><th scope="row" class="p-3 text-left">Atlético Faro</th><td class="p-3">12</td><td class="p-3">8</td><td class="p-3">1</td><td class="p-3">3</td><td class="p-3 font-bold">25</td></tr>
          <tr><th scope="row" class="p-3 text-left">Deportivo Sur</th><td class="p-3">12</td><td class="p-3">6</td><td class="p-3">3</td><td class="p-3">3</td><td class="p-3 font-bold">21</td></tr>
        </tbody>
      </table>
    </main>
  </body>
</html>
```


### Encargo R04-N04-E2 · La galería de las líderes

```meta
obligatoria: no
entrega: codigo
entorno: navegador
monedas: 3
xp: 10
```

#### Consigna

El pedido de {mentor}: un vitral con **las seis líderes del mundo**. Armá una galería con una tarjeta por líder —su retrato, su nombre, su región y su lengua— en **1 → 2 → 3** columnas. Los retratos están en `/img/cursos/html/lideres/`: `ofidia.webp`, `ferrum.webp`, `tesla.webp`, `kaffa.webp`, `elefa.webp` y `tesela.webp`.

| Líder | Región | Lengua |
|---|---|---|
| Ofidia | Valle de la Serpiente | Python |
| Maese Ferrum | Forjas de Hierro | C |
| Tesla | Ciudadela de los Artífices | C++ |
| Kaffa | Imperio de las Clases | Java |
| Elefa | Puerto de los Mensajeros | PHP |
| Tesela | Talleres de los Vitrales | HTML y CSS |

#### Criterio de aprobación

- Seis tarjetas iguales, una por líder, con retrato, nombre, región y lengua.
- Cada retrato tiene un `alt` con el nombre.
- La grilla pasa de 1 a 2 y a 3 columnas.

#### Cómo debe quedar

celular: capturas/R04-N04-E2-celular.webp
compu: capturas/R04-N04-E2-compu.webp

#### Código inicial

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>La galería de las líderes</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
    <title>La galería de las líderes</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
  <body class="min-h-screen p-4 sm:p-8">
    <main class="mx-auto max-w-6xl">
      <p class="etiqueta-mono text-neon">Hall of Fame</p>
      <h1 class="mt-1 font-display text-3xl font-bold text-white sm:text-4xl">La galería de las líderes</h1>
      <p class="mt-2 max-w-prose text-slate-400">Las maestras y maestros de cada región del Mundo del Código.</p>
      <ul class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <li class="tarjeta flex flex-col items-center gap-3 p-5 text-center">
          <div class="rounded-full bg-linear-to-br from-emerald-400 to-teal-600 p-1">
            <img src="/img/cursos/html/lideres/ofidia.webp" alt="Retrato de Ofidia" width="112" height="112" loading="lazy" class="size-28 rounded-full object-cover">
          </div>
          <h3 class="font-display text-lg font-bold text-white">Ofidia</h3>
          <p class="text-sm text-slate-400">Valle de la Serpiente</p>
          <span class="chip">Python</span>
        </li>
        <li class="tarjeta flex flex-col items-center gap-3 p-5 text-center">
          <div class="rounded-full bg-linear-to-br from-orange-400 to-red-700 p-1">
            <img src="/img/cursos/html/lideres/ferrum.webp" alt="Retrato de Maese Ferrum" width="112" height="112" loading="lazy" class="size-28 rounded-full object-cover">
          </div>
          <h3 class="font-display text-lg font-bold text-white">Maese Ferrum</h3>
          <p class="text-sm text-slate-400">Forjas de Hierro</p>
          <span class="chip">C</span>
        </li>
        <li class="tarjeta flex flex-col items-center gap-3 p-5 text-center">
          <div class="rounded-full bg-linear-to-br from-sky-400 to-blue-700 p-1">
            <img src="/img/cursos/html/lideres/tesla.webp" alt="Retrato de Tesla" width="112" height="112" loading="lazy" class="size-28 rounded-full object-cover">
          </div>
          <h3 class="font-display text-lg font-bold text-white">Tesla</h3>
          <p class="text-sm text-slate-400">Ciudadela de los Artífices</p>
          <span class="chip">C++</span>
        </li>
        <li class="tarjeta flex flex-col items-center gap-3 p-5 text-center">
          <div class="rounded-full bg-linear-to-br from-amber-300 to-yellow-700 p-1">
            <img src="/img/cursos/html/lideres/kaffa.webp" alt="Retrato de Kaffa" width="112" height="112" loading="lazy" class="size-28 rounded-full object-cover">
          </div>
          <h3 class="font-display text-lg font-bold text-white">Kaffa</h3>
          <p class="text-sm text-slate-400">Imperio de las Clases</p>
          <span class="chip">Java</span>
        </li>
        <li class="tarjeta flex flex-col items-center gap-3 p-5 text-center">
          <div class="rounded-full bg-linear-to-br from-violet-400 to-purple-700 p-1">
            <img src="/img/cursos/html/lideres/elefa.webp" alt="Retrato de Elefa" width="112" height="112" loading="lazy" class="size-28 rounded-full object-cover">
          </div>
          <h3 class="font-display text-lg font-bold text-white">Elefa</h3>
          <p class="text-sm text-slate-400">Puerto de los Mensajeros</p>
          <span class="chip">PHP</span>
        </li>
        <li class="tarjeta flex flex-col items-center gap-3 p-5 text-center">
          <div class="rounded-full bg-linear-to-br from-cyan-300 to-fuchsia-500 p-1">
            <img src="/img/cursos/html/lideres/tesela.webp" alt="Retrato de Tesela" width="112" height="112" loading="lazy" class="size-28 rounded-full object-cover">
          </div>
          <h3 class="font-display text-lg font-bold text-white">Tesela</h3>
          <p class="text-sm text-slate-400">Talleres de los Vitrales</p>
          <span class="chip">HTML y CSS</span>
        </li>
      </ul>
    </main>
  </body>
</html>
```

## R04-N05 · Jefe final: el Dragón de los Talleres

```meta
tipo: jefe
padre: R04-N04
precio: 10
criatura: dragon
insignia: Maestro vitralista
insignia_descripcion: Venciste al Dragón de los Talleres: terminaste el gran ventanal, en el celular y en la compu.
temas: herr.navegador
usa: css.frameworks, css.temas, html.semantica, css.responsive
```

### Crónica

Falta el último vidrio: la **Bóveda**, donde brillan las monedas de maestría, con Gheco señalándolas. Iris lo coloca, da un paso atrás y mira el ventanal entero, desde la cabaña y desde el castillo.

Entonces aparece el **Dragón de los Talleres**, de plomo y vidrio, con una lupa enorme en la garra: el que vive en cada detalle que nadie revisó. Un menú que se parte, un botón sin foco, una imagen sin `alt`. —Inspección final —gruñe—. Si encuentro un solo error, el ventanal es mío.

—No te apures —dice {mentor}—. Revisá como revisaría él. **Celular, teclado y validador.**

El dragón no encuentra nada. Se va volando, ofendido. Esa noche, {mentor} saca una llave vieja y abre por fin la puerta del candado: el taller de su maestro, el Vidriero. En la mesa hay **un marco de plomo redondo y vacío**, con un hueco en el centro del tamaño exacto del fragmento de Iris. {mentor} reconoce el plomo. Iris no pone el fragmento en ese marco: arma su propio vitral, chiquito, empezando por la ventanita de la cabaña, con el fragmento en el centro. **El Vitral de Iris.** {mentor} le muestra el canasto: —Boceto 214. Ese fue el primero que colgaste.

### Objetivos

Terminar la página de **GhecoSoft-Code** igual a las imágenes de referencia (celular y computadora): agregar la bóveda de tokens y hacer la **revisión final** de accesibilidad, desbordes, rendimiento y validez. Y saber cómo publicarla.

### Antes de empezar

- Las cuatro etapas del Gran Ventanal: esta página es la misma, completa.

### Explicación

#### La bóveda de tokens
- Tarjeta de dos columnas desde `lg` (texto | monedas), apilada en el celular.
- Los datos "6 / 6" y "100%" son una lista de definiciones (`dl`/`dt`/`dd`): término y valor.
- **Las monedas** son `li` redondos con degradé (`bg-linear-to-br from-sky-400 to-blue-700`), borde claro y sombra de color. Flotan con la animación del tema (`animate-flotar`) y cada una arranca un poco después con un valor a medida: `[animation-delay:300ms]` (corchetes también para propiedades enteras).
- **Gheco** (`gheco-512.webp`) va detrás, abajo a la izquierda, semitransparente, con `loading="lazy"` porque está lejos del principio de la página.

#### Revisión final (la inspección del Dragón)
| Revisión | Cómo |
|---|---|
| HTML válido | Pegá el código en [validator.w3.org](https://validator.w3.org/#validate_by_input): tiene que decir *No errors* |
| Sin scroll horizontal | Mirá la vista *Celular* entera: no puede aparecer la barra de scroll de costado. En tu compu, probá también a 768 y 1024 px con el modo celular del inspector |
| Teclado | Tab desde el principio: aparece "Saltar al contenido", todo control tiene contorno de foco, los filtros se eligen con las flechas |
| Lector de pantalla | landmarks (banner, 2 navigation con nombre, main, contentinfo), títulos en orden h1 → h2 → h3, imágenes decorativas con `alt=""`, íconos con `aria-hidden`, tabla con `caption` y `scope`, barras con `role="progressbar"` |
| Imágenes | WebP (6–60 KB en vez de 150–180 KB), `srcset` en el héroe, `width`/`height` siempre, `lazy` en las de abajo |
| Movimiento | si el sistema pide "reducir movimiento", el tema apaga animaciones y transiciones (`@media (prefers-reduced-motion: reduce)`) |

En Chrome, DevTools → **Lighthouse** → "Analizar" da puntajes de rendimiento, accesibilidad y buenas prácticas, con la lista de lo que falta.

#### Publicar la página
1. Pasar el CSS de Tailwind a un archivo y compilarlo **minificado** (sin espacios ni comentarios), en tu compu:
   ```bash
   npx @tailwindcss/cli -i entrada.css -o salida.css --minify
   ```
2. Subir `index.html`, `salida.css` y las imágenes que usa (respetando las rutas) a cualquier hosting estático: GitHub Pages, Netlify, Cloudflare Pages o el servidor del instituto. No hace falta Node en el servidor: es HTML y CSS.

#### Lo que falta para que "funcione"
La página es **estática**: el login no entra a ningún lado y el ranking está escrito a mano. El paso siguiente es darle vida: con JavaScript (en la Feria de las Luces, el curso de JavaScript), como app con React Native (en el Archipiélago de los Espejos, el curso de React Native) o generada desde un servidor con PHP/Laravel (en el Puerto de Elefa, el curso de PHP) o Spring Boot (en el Imperio de Kaffa, el curso de Java), que llenan las mismas tarjetas y filas con datos reales.

#### El ejemplo

La página completa, con comentarios `<!-- SECCION:x -->` que marcan cada parte. Las etapas del Gran Ventanal salieron de este mismo archivo.

#### Cómo se ve el ejemplo

Cabecera, hero con el aprendiz, portal, ocho rutas, podio, ranking, bóveda con las seis monedas y Gheco, y pie. En el celular, la barra de 4 secciones abajo. Miralo en *Celular*, en *Compu* y en pantalla completa.

### Código de ejemplo

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>GhecoSoft-Code · Plataforma de cursos</title>
    <meta name="description" content="Aprendé a programar avanzando por tu árbol de habilidades: C++, SDL3, OpenGL, WebAssembly y más.">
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
  <!-- pb-20: lugar para la barra inferior del celular; desde lg no hay barra -->
  <body class="pb-20 lg:pb-0">
    <!-- SECCION:salto -->
    <!-- Enlace de salto: invisible hasta que recibe el foco con Tab -->
    <a href="#contenido" class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-neon focus:px-4 focus:py-2 focus:text-fondo">Saltar al contenido</a>
    <!-- /SECCION:salto -->

    <!-- SECCION:cabecera -->
    <!-- ===== CABECERA ===== -->
    <header class="sticky top-0 z-40 border-b border-borde bg-fondo/85 backdrop-blur">
      <div class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <!-- Marca: logo con su nivel + nombre + estado -->
        <a href="#" class="flex items-center gap-3">
          <span class="relative shrink-0">
            <img src="/img/cursos/html/gheco-logo.webp" alt="" width="44" height="44" class="size-11 rounded-xl ring-1 ring-neon/50">
            <span class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded bg-violet-600 px-1 font-mono text-[9px] leading-tight font-bold text-white lg:hidden">LV.14</span>
          </span>
          <span>
            <span class="block font-display text-lg leading-tight font-bold whitespace-nowrap">GhecoSoft <span class="text-neon">-Code</span></span>
            <span class="flex items-center gap-1.5 font-mono text-[10px] tracking-widest text-slate-400 uppercase">
              <span class="size-1.5 animate-latido rounded-full bg-emerald-400"></span> System online
            </span>
          </span>
        </a>

        <!-- Menu principal: solo desde lg (en el celular esta la barra de abajo) -->
        <nav aria-label="Principal" class="hidden items-center gap-1 text-sm whitespace-nowrap lg:flex">
          <a href="#rutas" class="rounded-lg px-3 py-2 text-slate-300 hover:text-neon">Cursos</a>
          <a href="#rutas" class="rounded-lg px-3 py-2 text-slate-300 hover:text-neon">Rutas</a>
          <a href="#fama" aria-current="page" class="rounded-lg border border-neon/50 bg-neon/10 px-3 py-2 text-neon">🏆 Top 10<span class="hidden xl:inline"> alumnos</span></a>
          <a href="#" class="rounded-lg px-3 py-2 text-slate-300 hover:text-neon">Skill Tree</a>
          <a href="#boveda" class="rounded-lg px-3 py-2 text-slate-300 hover:text-neon">Bóveda<span class="hidden xl:inline"> de tokens</span></a>
        </nav>

        <!-- Estadisticas del jugador -->
        <div class="flex items-center gap-2 font-mono text-xs whitespace-nowrap">
          <span class="hidden items-center gap-2 rounded-lg border border-borde px-2.5 py-1.5 xl:flex">
            LVL 14
            <span class="h-1.5 w-12 overflow-hidden rounded-full bg-borde"><span class="block h-full w-2/3 bg-violet-500"></span></span>
          </span>
          <span class="rounded-lg border border-borde px-2.5 py-1.5"><span class="text-neon">⚡ 1.450</span><span class="hidden lg:inline"> ESC</span><span class="lg:hidden"> · <span class="text-fuego">🔥 12</span></span></span>
          <span class="hidden rounded-lg border border-fuego/40 px-2.5 py-1.5 text-fuego lg:inline">🔥 12 días</span>
          <img src="/img/cursos/html/heroe-avatar.webp" alt="Tu perfil" width="36" height="36" class="hidden size-9 rounded-full border-2 border-neon object-cover lg:block">
        </div>
      </div>
    </header>
    <!-- /SECCION:cabecera -->

    <main id="contenido" class="mx-auto max-w-7xl space-y-16 px-4 py-6 lg:space-y-24 lg:py-10">
      <!-- SECCION:hero -->
      <!-- ===== HERO + LOGIN ===== -->
      <section aria-labelledby="titulo-hero" class="overflow-hidden rounded-3xl border border-borde bg-panel lg:grid lg:grid-cols-[1.5fr_1fr]">
        <!-- Lado izquierdo: ilustracion de fondo + texto -->
        <div class="fondo-cuadricula relative isolate flex min-h-[36rem] flex-col justify-end p-6 sm:min-h-[30rem] sm:p-10 lg:min-h-[34rem]">
          <img src="/img/cursos/html/heroe-448.webp" srcset="/img/cursos/html/heroe-448.webp 448w, /img/cursos/html/heroe-896.webp 896w" sizes="(min-width: 64rem) 30rem, 70vw" alt="" width="448" height="600" class="absolute top-0 right-0 -z-10 h-full w-auto max-w-none object-cover opacity-80">
          <!-- Degrade para que el texto se lea sobre la imagen -->
          <div class="absolute inset-0 -z-10 bg-linear-to-t from-panel from-30% via-panel/70 to-transparent lg:bg-linear-to-r lg:via-panel/70 lg:to-transparent"></div>

          <p class="etiqueta-mono inline-flex w-fit items-center gap-2 rounded-full border border-neon/40 bg-fondo/60 px-3 py-1 text-[10px] text-neon">
            <span class="size-1.5 animate-latido rounded-full bg-neon"></span> Plataforma de cursos <span class="hidden sm:inline">· Temporada 04</span>
          </p>
          <h1 id="titulo-hero" class="mt-4 max-w-xl text-3xl leading-tight font-bold sm:text-4xl lg:text-5xl">
            Aprendé a programar avanzando por tu <span class="texto-neon text-neon">árbol de habilidades</span>.
          </h1>
          <p class="mt-3 max-w-lg text-slate-300 lg:text-lg">
            Compilá algoritmos reales, desbloqueá nodos tecnológicos de bajo nivel (C++, SDL3, OpenGL, WASM) y competí por el rango Supremo del salón de la fama.
          </p>
          <div class="mt-6 flex gap-3">
            <a href="#rutas" class="btn btn-primario flex-1 sm:flex-none">▷ Continuar campaña</a>
            <a href="#fama" class="btn btn-secundario"><span class="sm:hidden">Top 10</span><span class="hidden sm:inline">Ver leaderboard <span class="ml-1 rounded bg-neon/10 px-1.5 text-xs">Top 10</span></span></a>
          </div>
        </div>

        <!-- Lado derecho: el portal (login). En el celular va debajo -->
        <div class="border-t border-borde bg-fondo/40 p-6 sm:p-10 lg:border-t-0 lg:border-l">
          <p class="etiqueta-mono text-center text-[10px] text-slate-500">Portal del desarrollador</p>
          <h2 class="mt-2 text-center text-2xl font-bold">Entrá a tu cuenta</h2>
          <p class="mt-1 text-center text-sm text-slate-400">Ingresá tu usuario y contraseña para retomar tu entrenamiento.</p>

          <form action="#" method="post" class="mt-6 space-y-4">
            <button type="button" class="btn w-full border border-borde bg-panel py-2.5 text-sm text-slate-200 hover:border-neon/60">🔑 Entrar con llave de acceso (Passkey)</button>
            <p class="flex items-center gap-3 font-mono text-[10px] tracking-widest text-slate-500 uppercase" aria-hidden="true">
              <span class="h-px flex-1 bg-borde"></span> o seguí con tu email <span class="h-px flex-1 bg-borde"></span>
            </p>
            <div class="space-y-1">
              <label for="usuario" class="etiqueta-mono block text-[10px] text-slate-400">Usuario o email</label>
              <input id="usuario" name="usuario" type="text" autocomplete="username" required placeholder="cliente" class="peer w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 placeholder:text-slate-600 focus:border-neon focus:ring-2 focus:ring-neon/30 focus:outline-none user-invalid:border-rose-400">
              <p class="hidden text-xs text-rose-400 peer-user-invalid:block">Completá tu usuario o email.</p>
            </div>
            <div class="space-y-1">
              <div class="flex items-baseline justify-between">
                <label for="clave" class="etiqueta-mono text-[10px] text-slate-400">Contraseña</label>
                <a href="#" class="text-xs text-neon hover:underline">¿Olvidaste tu contraseña?</a>
              </div>
              <input id="clave" name="clave" type="password" autocomplete="current-password" required minlength="8" class="w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 focus:border-neon focus:ring-2 focus:ring-neon/30 focus:outline-none">
            </div>
            <label class="flex items-center gap-2 text-sm text-slate-300">
              <input type="checkbox" name="recordarme" checked class="size-4 accent-cyan-400"> Recordarme en esta terminal
            </label>
            <button type="submit" class="btn btn-primario w-full tracking-wider uppercase">Entrar a la terminal →</button>
          </form>
          <p class="mt-4 text-center text-sm text-slate-400">¿No tenés cuenta aún? <a href="#" class="font-semibold text-neon hover:underline">Registrate gratis</a></p>

          <!-- Mision en curso -->
          <div class="mt-6 flex items-center gap-3 rounded-xl border border-borde bg-panel p-3">
            <span class="size-2 shrink-0 rounded-full bg-emerald-400"></span>
            <p class="min-w-0 flex-1 text-xs">
              <span class="etiqueta-mono block text-[10px] text-neon">Misión en curso</span>
              <span class="block truncate text-slate-300">04-C++ Moderno: Smart Pointers</span>
            </p>
            <span class="rounded-md bg-neon/10 px-2 py-1 font-mono text-xs text-neon">75%</span>
          </div>
        </div>
      </section>
      <!-- /SECCION:hero -->

      <!-- SECCION:rutas -->
      <!-- ===== RUTAS DE ENTRENAMIENTO ===== -->
      <section id="rutas" aria-labelledby="titulo-rutas" class="scroll-mt-24">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p class="flex items-center gap-2">
              <span class="etiqueta-mono rounded border border-neon/40 px-2 py-0.5 text-[10px] text-neon">Directorio curricular</span>
              <span class="font-mono text-xs text-slate-500">23 módulos</span>
            </p>
            <h2 id="titulo-rutas" class="mt-2 text-2xl font-bold lg:text-3xl">Rutas de Entrenamiento</h2>
          </div>
          <!-- Filtros: radios escondidos (sr-only) + has-checked -->
          <fieldset class="relative flex w-full min-w-0 gap-2 overflow-x-auto pb-1 lg:w-auto lg:flex-wrap lg:overflow-visible">
            <legend class="sr-only">Filtrar rutas</legend>
            <label class="chip shrink-0 cursor-pointer has-checked:border-neon has-checked:bg-neon has-checked:text-fondo has-focus-visible:outline-2 has-focus-visible:outline-neon"><input type="radio" name="filtro" class="sr-only" checked> Todos (23)</label>
            <label class="chip shrink-0 cursor-pointer has-checked:border-neon has-checked:bg-neon has-checked:text-fondo has-focus-visible:outline-2 has-focus-visible:outline-neon"><input type="radio" name="filtro" class="sr-only"> Bajo nivel / C++</label>
            <label class="chip shrink-0 cursor-pointer has-checked:border-neon has-checked:bg-neon has-checked:text-fondo has-focus-visible:outline-2 has-focus-visible:outline-neon"><input type="radio" name="filtro" class="sr-only"> Gráficos &amp; Shaders</label>
            <label class="chip shrink-0 cursor-pointer has-checked:border-neon has-checked:bg-neon has-checked:text-fondo has-focus-visible:outline-2 has-focus-visible:outline-neon"><input type="radio" name="filtro" class="sr-only"> Desarrollo web</label>
            <label class="chip shrink-0 cursor-pointer has-checked:border-neon has-checked:bg-neon has-checked:text-fondo has-focus-visible:outline-2 has-focus-visible:outline-neon"><input type="radio" name="filtro" class="sr-only"> Backend &amp; Cloud</label>
          </fieldset>
        </div>

        <!-- 1 columna → 2 (sm) → 4 (lg) -->
        <div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <article class="tarjeta flex flex-col gap-3 border-neon/60 shadow-brillo">
            <div class="flex items-center justify-between"><span class="rounded bg-neon/10 px-2 py-0.5 font-mono text-xs text-neon">MOD-04</span><span class="font-mono text-xs text-emerald-400">Core activo</span></div>
            <h3 class="text-lg font-bold">C++ Moderno &amp; Videojuegos</h3>
            <p class="text-sm text-slate-400">Gestión de memoria, RAII, Smart Pointers, conceptos de C++20 y ciclo de vida de motores.</p>
            <div class="mt-auto">
              <p class="flex justify-between text-xs text-slate-400"><span>Progreso de nodos</span><span class="font-mono text-neon">18 / 24</span></p>
              <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Progreso de C++ Moderno" aria-valuenow="75" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-3/4 rounded-full bg-neon"></div></div>
            </div>
            <div class="flex items-center justify-between"><span class="font-mono text-sm text-neon">+350 XP <span class="text-xs text-slate-500">| Intermedio</span></span><a href="#" class="btn btn-primario px-3 py-1 text-xs">Continuar</a></div>
          </article>

          <article class="tarjeta flex flex-col gap-3">
            <div class="flex items-center justify-between"><span class="rounded bg-violet-400/10 px-2 py-0.5 font-mono text-xs text-violet-300">MOD-06</span><span class="font-mono text-xs text-slate-500">Pipeline 2D/3D</span></div>
            <h3 class="text-lg font-bold">SDL3 &amp; Game Loops</h3>
            <p class="text-sm text-slate-400">Renderizado acelerado por hardware, buffers de audio y gestión de ventanas en tiempo real.</p>
            <div class="mt-auto">
              <p class="flex justify-between text-xs text-slate-400"><span>Progreso de nodos</span><span class="font-mono text-violet-300">10 / 22</span></p>
              <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Progreso de SDL3" aria-valuenow="45" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-[45%] rounded-full bg-violet-400"></div></div>
            </div>
            <div class="flex items-center justify-between"><span class="font-mono text-sm text-neon">+420 XP <span class="text-xs text-slate-500">| Avanzado</span></span><a href="#" class="btn btn-secundario px-3 py-1 text-xs">Entrenar</a></div>
          </article>

          <article class="tarjeta flex flex-col gap-3">
            <div class="flex items-center justify-between"><span class="rounded bg-emerald-400/10 px-2 py-0.5 font-mono text-xs text-emerald-300">MOD-10</span><span class="font-mono text-xs text-slate-500">Shader pipeline</span></div>
            <h3 class="text-lg font-bold">OpenGL 4.6 &amp; GLSL</h3>
            <p class="text-sm text-slate-400">Vertex y fragment shaders, texturas, transformaciones e iluminación Phong.</p>
            <div class="mt-auto">
              <p class="flex justify-between text-xs text-slate-400"><span>Progreso de nodos</span><span class="font-mono text-emerald-300">3 / 16</span></p>
              <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Progreso de OpenGL" aria-valuenow="19" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-[19%] rounded-full bg-emerald-400"></div></div>
            </div>
            <div class="flex items-center justify-between"><span class="font-mono text-sm text-neon">+500 XP <span class="text-xs text-slate-500">| Experto</span></span><a href="#" class="btn btn-secundario px-3 py-1 text-xs">Entrenar</a></div>
          </article>

          <article class="tarjeta flex flex-col gap-3">
            <div class="flex items-center justify-between"><span class="rounded bg-oro/10 px-2 py-0.5 font-mono text-xs text-oro">MOD-13</span><span class="font-mono text-xs text-slate-500">Bajo nivel web</span></div>
            <h3 class="text-lg font-bold">WebAssembly &amp; Emscripten</h3>
            <p class="text-sm text-slate-400">Compilación nativa de C/C++ directo al navegador con velocidad cercana al metal.</p>
            <div class="mt-auto">
              <p class="flex justify-between text-xs text-slate-400"><span>Progreso de nodos</span><span class="font-mono text-oro">5 / 19</span></p>
              <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Progreso de WebAssembly" aria-valuenow="26" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-[26%] rounded-full bg-oro"></div></div>
            </div>
            <div class="flex items-center justify-between"><span class="font-mono text-sm text-neon">+380 XP <span class="text-xs text-slate-500">| Avanzado</span></span><a href="#" class="btn btn-secundario px-3 py-1 text-xs">Entrenar</a></div>
          </article>

          <article class="tarjeta flex flex-col gap-3">
            <div class="flex items-center justify-between"><span class="rounded bg-fuego/10 px-2 py-0.5 font-mono text-xs text-fuego">MOD-17</span><span class="font-mono text-xs text-slate-500">Data &amp; scripting</span></div>
            <h3 class="text-lg font-bold">Python &amp; Algoritmos</h3>
            <p class="text-sm text-slate-400">Estructuras de datos, resolución algorítmica y automatización de procesos.</p>
            <div class="mt-auto">
              <p class="flex justify-between text-xs text-slate-400"><span>Progreso de nodos</span><span class="font-mono text-fuego">14 / 20</span></p>
              <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Progreso de Python" aria-valuenow="70" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-[70%] rounded-full bg-fuego"></div></div>
            </div>
            <div class="flex items-center justify-between"><span class="font-mono text-sm text-neon">+290 XP <span class="text-xs text-slate-500">| Inicial</span></span><a href="#" class="btn btn-secundario px-3 py-1 text-xs">Entrenar</a></div>
          </article>

          <article class="tarjeta flex flex-col gap-3">
            <div class="flex items-center justify-between"><span class="rounded bg-rose-400/10 px-2 py-0.5 font-mono text-xs text-rose-300">MOD-20</span><span class="font-mono text-xs text-slate-500">Enterprise core</span></div>
            <h3 class="text-lg font-bold">Spring Boot &amp; Java Cloud</h3>
            <p class="text-sm text-slate-400">Arquitectura en capas, JPA, endpoints REST seguros y contenedores Docker.</p>
            <div class="mt-auto">
              <p class="flex justify-between text-xs text-slate-400"><span>Progreso de nodos</span><span class="font-mono text-rose-300">16 / 24</span></p>
              <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Progreso de Spring Boot" aria-valuenow="66" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-2/3 rounded-full bg-rose-400"></div></div>
            </div>
            <div class="flex items-center justify-between"><span class="font-mono text-sm text-neon">+310 XP <span class="text-xs text-slate-500">| Avanzado</span></span><a href="#" class="btn btn-secundario px-3 py-1 text-xs">Entrenar</a></div>
          </article>

          <article class="tarjeta flex flex-col gap-3">
            <div class="flex items-center justify-between"><span class="rounded bg-sky-400/10 px-2 py-0.5 font-mono text-xs text-sky-300">MOD-23</span><span class="font-mono text-xs text-slate-500">Tipado estricto</span></div>
            <h3 class="text-lg font-bold">TypeScript Pro</h3>
            <p class="text-sm text-slate-400">Genéricos avanzados, decoradores, tipos condicionales y diseño de bibliotecas.</p>
            <div class="mt-auto">
              <p class="flex justify-between text-xs text-slate-400"><span>Progreso de nodos</span><span class="font-mono text-sky-300">12 / 16</span></p>
              <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Progreso de TypeScript" aria-valuenow="75" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-3/4 rounded-full bg-sky-400"></div></div>
            </div>
            <div class="flex items-center justify-between"><span class="font-mono text-sm text-neon">+290 XP <span class="text-xs text-slate-500">| Intermedio</span></span><a href="#" class="btn btn-secundario px-3 py-1 text-xs">Entrenar</a></div>
          </article>

          <article class="tarjeta flex flex-col gap-3">
            <div class="flex items-center justify-between"><span class="rounded bg-pink-400/10 px-2 py-0.5 font-mono text-xs text-pink-300">MOD-16</span><span class="font-mono text-xs text-slate-500">Game dev web</span></div>
            <h3 class="text-lg font-bold">Phaser Engine &amp; JS</h3>
            <p class="text-sm text-slate-400">Física arcade, spritesheets, colisiones y publicación web de minijuegos.</p>
            <div class="mt-auto">
              <p class="flex justify-between text-xs text-slate-400"><span>Progreso de nodos</span><span class="font-mono text-pink-300">8 / 15</span></p>
              <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Progreso de Phaser" aria-valuenow="53" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-[53%] rounded-full bg-pink-400"></div></div>
            </div>
            <div class="flex items-center justify-between"><span class="font-mono text-sm text-neon">+260 XP <span class="text-xs text-slate-500">| Inicial</span></span><a href="#" class="btn btn-secundario px-3 py-1 text-xs">Entrenar</a></div>
          </article>
        </div>
      </section>
      <!-- /SECCION:rutas -->

      <!-- SECCION:fama -->
      <!-- ===== HALL OF FAME ===== -->
      <section id="fama" aria-labelledby="titulo-fama" class="scroll-mt-24">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p class="etiqueta-mono inline-block rounded border border-oro/40 px-2 py-0.5 text-[10px] text-oro">🏆 Hall of Fame · Temporada 04</p>
            <h2 id="titulo-fama" class="mt-2 text-2xl font-bold lg:text-3xl">Liga Obsidiana: Top 10 Alumnos</h2>
          </div>
          <p class="rounded-lg border border-borde px-3 py-1.5 font-mono text-xs text-slate-400">Cierre de temporada: <span class="text-neon">04d : 18h : 32m</span></p>
        </div>

        <!-- Podio: 3 columnas siempre; el 1.º mas alto y mas ancho -->
        <ol class="mt-10 grid grid-cols-[1fr_1.15fr_1fr] items-end gap-2 sm:gap-4 lg:gap-6">
          <li class="relative flex flex-col items-center gap-2 rounded-2xl border-2 border-slate-300/70 bg-panel px-1 pt-8 pb-4 text-center sm:px-4">
            <span class="absolute -top-4 grid size-8 place-items-center rounded-full border-2 border-slate-300 bg-fondo font-bold">2</span>
            <span class="grid size-12 place-items-center rounded-full border-2 border-neon/60 font-display font-bold text-neon sm:size-16 sm:text-lg">VAL</span>
            <span class="w-full truncate text-xs font-semibold sm:text-base">@DevValkyrie</span>
            <span class="font-mono text-[10px] text-slate-400">Cyber Wizard</span>
            <span class="rounded-full bg-neon/10 px-2 py-0.5 font-mono text-xs text-neon sm:text-sm">13.200 XP</span>
            <span class="hidden gap-1 text-[10px] lg:flex"><span class="rounded border border-borde px-1.5">OpenGL</span><span class="rounded border border-borde px-1.5">Rust</span></span>
            <span class="hidden text-xs text-fuego sm:block">🔥 Racha 28 días</span>
          </li>
          <li class="relative flex flex-col items-center gap-2 rounded-2xl border-2 border-oro bg-linear-to-b from-oro/15 to-panel px-1 pt-10 pb-6 text-center shadow-xl shadow-oro/20 sm:px-4 lg:pb-8">
            <span class="absolute -top-4 rounded-full bg-oro px-3 py-1 font-mono text-[10px] font-bold text-fondo uppercase"><span aria-hidden="true">👑</span> 1.º <span class="hidden sm:inline">lugar supremo</span></span>
            <span class="grid size-16 place-items-center rounded-full border-2 border-oro bg-oro/10 font-display text-lg font-bold text-oro shadow-lg shadow-oro/40 sm:size-20 sm:text-xl">NEO</span>
            <span class="w-full truncate text-sm font-bold sm:text-lg">@NeoCoder_X</span>
            <span class="font-mono text-[10px] text-oro">Gran Arquitecto Obsidian</span>
            <span class="rounded-full border border-oro/50 bg-oro/10 px-3 py-0.5 font-mono text-sm font-bold text-oro sm:text-base">14.850 XP</span>
            <span class="hidden gap-1 text-[10px] lg:flex"><span class="rounded border border-borde px-1.5">C++20</span><span class="rounded border border-borde px-1.5">SDL3 Engine</span></span>
            <span class="hidden text-xs text-fuego sm:block">🔥 Racha 45 días continuos</span>
          </li>
          <li class="relative flex flex-col items-center gap-2 rounded-2xl border-2 border-orange-500/80 bg-panel px-1 pt-8 pb-4 text-center sm:px-4">
            <span class="absolute -top-4 grid size-8 place-items-center rounded-full border-2 border-orange-500 bg-fondo font-bold">3</span>
            <span class="grid size-12 place-items-center rounded-full border-2 border-orange-500/70 font-display font-bold text-fuego sm:size-16 sm:text-lg">GLT</span>
            <span class="w-full truncate text-xs font-semibold sm:text-base">@GlitchHunter</span>
            <span class="font-mono text-[10px] text-slate-400">Kernel Master</span>
            <span class="rounded-full bg-fuego/10 px-2 py-0.5 font-mono text-xs text-fuego sm:text-sm">12.450 XP</span>
            <span class="hidden gap-1 text-[10px] lg:flex"><span class="rounded border border-borde px-1.5">WASM</span><span class="rounded border border-borde px-1.5">C++ Core</span></span>
            <span class="hidden text-xs text-fuego sm:block">🔥 Racha 19 días</span>
          </li>
        </ol>

        <!-- Puestos 4 a 10, CELULAR: lista de filas (oculta desde md) -->
        <ol start="4" class="mt-8 space-y-2 md:hidden">
          <li class="flex items-center gap-3 rounded-xl border border-borde bg-panel px-4 py-3"><span class="w-5 font-mono text-slate-400">4</span><span class="grid size-9 shrink-0 place-items-center rounded-lg bg-borde" aria-hidden="true">⚡</span><span class="min-w-0 flex-1"><span class="block truncate font-semibold">@ZeroByte_Arg</span><span class="block text-xs text-slate-400">C++ · <span class="text-emerald-400">▲ +1</span></span></span><span class="text-right font-mono">10.900<span class="block text-xs text-slate-500">XP</span></span></li>
          <li class="flex items-center gap-3 rounded-xl border border-borde bg-panel px-4 py-3"><span class="w-5 font-mono text-slate-400">5</span><span class="grid size-9 shrink-0 place-items-center rounded-lg bg-borde" aria-hidden="true">🧙</span><span class="min-w-0 flex-1"><span class="block truncate font-semibold">@PixelSage</span><span class="block text-xs text-slate-400">SDL3 · <span class="text-emerald-400">▲ +3</span></span></span><span class="text-right font-mono">9.850<span class="block text-xs text-slate-500">XP</span></span></li>
          <li class="flex items-center gap-3 rounded-xl border border-borde bg-panel px-4 py-3"><span class="w-5 font-mono text-slate-400">6</span><span class="grid size-9 shrink-0 place-items-center rounded-lg bg-borde" aria-hidden="true">🦊</span><span class="min-w-0 flex-1"><span class="block truncate font-semibold">@CodeKitsune</span><span class="block text-xs text-slate-400">OpenGL · <span class="text-rose-400">▼ −2</span></span></span><span class="text-right font-mono">8.920<span class="block text-xs text-slate-500">XP</span></span></li>
          <li class="flex items-center gap-3 rounded-xl border border-borde bg-panel px-4 py-3"><span class="w-5 font-mono text-slate-400">7</span><span class="grid size-9 shrink-0 place-items-center rounded-lg bg-borde" aria-hidden="true">⚔</span><span class="min-w-0 flex-1"><span class="block truncate font-semibold">@ByteSamurai</span><span class="block text-xs text-slate-400">WASM · <span class="text-slate-400">= 0</span></span></span><span class="text-right font-mono">8.100<span class="block text-xs text-slate-500">XP</span></span></li>
          <li class="flex items-center gap-3 rounded-xl border border-borde bg-panel px-4 py-3"><span class="w-5 font-mono text-slate-400">8</span><span class="grid size-9 shrink-0 place-items-center rounded-lg bg-borde" aria-hidden="true">🐍</span><span class="min-w-0 flex-1"><span class="block truncate font-semibold">@LaraBinary</span><span class="block text-xs text-slate-400">Python · <span class="text-emerald-400">▲ +1</span></span></span><span class="text-right font-mono">7.650<span class="block text-xs text-slate-500">XP</span></span></li>
          <li class="flex items-center gap-3 rounded-xl border border-borde bg-panel px-4 py-3"><span class="w-5 font-mono text-slate-400">9</span><span class="grid size-9 shrink-0 place-items-center rounded-lg bg-borde" aria-hidden="true">🕶</span><span class="min-w-0 flex-1"><span class="block truncate font-semibold">@MatrixWalker</span><span class="block text-xs text-slate-400">Java · <span class="text-rose-400">▼ −3</span></span></span><span class="text-right font-mono">6.980<span class="block text-xs text-slate-500">XP</span></span></li>
          <li class="flex items-center gap-3 rounded-xl border border-neon/60 bg-neon/5 px-4 py-3"><span class="w-5 font-mono text-neon">10</span><img src="/img/cursos/html/gheco-logo.webp" alt="" width="36" height="36" class="size-9 shrink-0 rounded-lg"><span class="min-w-0 flex-1"><span class="block truncate font-semibold text-neon">@GhecoDev <span class="text-xs font-normal text-slate-400">(vos)</span></span><span class="block text-xs text-slate-400">TypeScript · <span class="text-emerald-400">▲ +4</span></span></span><span class="text-right font-mono text-neon">6.400<span class="block text-xs text-slate-500">XP</span></span></li>
        </ol>

        <!-- Puestos 4 a 10, COMPUTADORA: tabla de verdad (visible desde md) -->
        <div class="mt-10 hidden overflow-hidden rounded-2xl border border-borde md:block">
          <table class="w-full text-left text-sm">
            <caption class="sr-only">Puestos 4 a 10 de la Liga Obsidiana</caption>
            <thead class="bg-panel font-mono text-[10px] tracking-widest text-slate-500 uppercase">
              <tr><th scope="col" class="px-5 py-3">Rank</th><th scope="col" class="px-5 py-3">Desarrollador</th><th scope="col" class="px-5 py-3">Rango y especialidad</th><th scope="col" class="px-5 py-3">Tendencia</th><th scope="col" class="px-5 py-3">Racha</th><th scope="col" class="px-5 py-3 text-right">Puntos</th></tr>
            </thead>
            <tbody class="divide-y divide-borde">
              <tr class="hover:bg-panel"><td class="px-5 py-3 font-mono text-neon">#04</td><th scope="row" class="px-5 py-3 font-semibold">@ZeroByte_Arg</th><td class="px-5 py-3 text-slate-400">C++ Moderno / Memory Guru</td><td class="px-5 py-3 text-emerald-400">▲ +1</td><td class="px-5 py-3 text-fuego">🔥 14d</td><td class="px-5 py-3 text-right font-mono">10.900 XP</td></tr>
              <tr class="hover:bg-panel"><td class="px-5 py-3 font-mono text-neon">#05</td><th scope="row" class="px-5 py-3 font-semibold">@PixelSage</th><td class="px-5 py-3 text-slate-400">SDL3 Engine / Game Loops</td><td class="px-5 py-3 text-emerald-400">▲ +3</td><td class="px-5 py-3 text-fuego">🔥 11d</td><td class="px-5 py-3 text-right font-mono">9.850 XP</td></tr>
              <tr class="hover:bg-panel"><td class="px-5 py-3 font-mono text-neon">#06</td><th scope="row" class="px-5 py-3 font-semibold">@CodeKitsune</th><td class="px-5 py-3 text-slate-400">OpenGL Shader Specialist</td><td class="px-5 py-3 text-rose-400">▼ −2</td><td class="px-5 py-3 text-fuego">🔥 8d</td><td class="px-5 py-3 text-right font-mono">8.920 XP</td></tr>
              <tr class="hover:bg-panel"><td class="px-5 py-3 font-mono text-neon">#07</td><th scope="row" class="px-5 py-3 font-semibold">@ByteSamurai</th><td class="px-5 py-3 text-slate-400">WebAssembly &amp; C Native</td><td class="px-5 py-3 text-slate-400">= 0</td><td class="px-5 py-3 text-fuego">🔥 18d</td><td class="px-5 py-3 text-right font-mono">8.100 XP</td></tr>
              <tr class="hover:bg-panel"><td class="px-5 py-3 font-mono text-neon">#08</td><th scope="row" class="px-5 py-3 font-semibold">@LaraBinary</th><td class="px-5 py-3 text-slate-400">Python Algorithms &amp; ML</td><td class="px-5 py-3 text-emerald-400">▲ +1</td><td class="px-5 py-3 text-fuego">🔥 15d</td><td class="px-5 py-3 text-right font-mono">7.650 XP</td></tr>
              <tr class="hover:bg-panel"><td class="px-5 py-3 font-mono text-neon">#09</td><th scope="row" class="px-5 py-3 font-semibold">@MatrixWalker</th><td class="px-5 py-3 text-slate-400">Java Spring Boot Cloud</td><td class="px-5 py-3 text-rose-400">▼ −3</td><td class="px-5 py-3 text-fuego">🔥 6d</td><td class="px-5 py-3 text-right font-mono">6.980 XP</td></tr>
              <tr class="bg-neon/5"><td class="px-5 py-3 font-mono text-neon">#10</td><th scope="row" class="px-5 py-3 font-semibold text-neon">@GhecoDev <span class="font-normal text-slate-400">(vos)</span></th><td class="px-5 py-3 text-slate-400">TypeScript Pro / Fullstack</td><td class="px-5 py-3 text-emerald-400">▲ +4</td><td class="px-5 py-3 text-fuego">🔥 9d</td><td class="px-5 py-3 text-right font-mono text-neon">6.400 XP</td></tr>
            </tbody>
          </table>
        </div>
      </section>
      <!-- /SECCION:fama -->

      <!-- SECCION:boveda -->
      <!-- ===== BOVEDA DE TOKENS ===== -->
      <section id="boveda" aria-labelledby="titulo-boveda" class="scroll-mt-24 overflow-hidden rounded-3xl border border-borde bg-panel lg:grid lg:grid-cols-2">
        <div class="p-6 sm:p-10">
          <p class="etiqueta-mono inline-flex items-center gap-2 rounded-full border border-oro/40 px-3 py-1 text-[10px] text-oro"><span class="size-1.5 rounded-full bg-oro"></span> Bóveda de coleccionables · Skill tokens</p>
          <h2 id="titulo-boveda" class="mt-4 text-2xl font-bold lg:text-3xl">Forjá tus Monedas de Maestría</h2>
          <p class="mt-3 text-slate-400">Cada módulo completado y nodo desbloqueado acuña una moneda en tu inventario. Dominá C++, JS, Rust, TS y Java para alcanzar el estatus de Arquitecto Obsidian.</p>
          <dl class="mt-6 flex gap-8 font-mono">
            <div><dt class="text-xs text-slate-500">Tokens principales</dt><dd class="text-2xl text-slate-100">6 / 6</dd></div>
            <div><dt class="text-xs text-slate-500">Trazabilidad en cadena</dt><dd class="text-2xl text-neon">100%</dd></div>
          </dl>
        </div>
        <!-- Monedas hechas con CSS + la mascota -->
        <div class="fondo-cuadricula relative flex min-h-64 items-center justify-center overflow-hidden border-t border-borde p-6 lg:border-t-0 lg:border-l">
          <img src="/img/cursos/html/gheco-512.webp" alt="Gheco, la mascota, señalando las monedas" width="512" height="512" loading="lazy" class="absolute bottom-0 left-0 size-36 rounded-full opacity-80 sm:size-48">
          <h3 class="sr-only">Monedas obtenidas</h3>
          <ul class="relative grid grid-cols-3 gap-4">
            <li class="grid size-16 animate-flotar place-items-center rounded-full border-4 border-sky-300 bg-linear-to-br from-sky-400 to-blue-700 font-display font-bold text-white shadow-lg shadow-sky-500/40 sm:size-20">C++</li>
            <li class="grid size-16 animate-flotar place-items-center rounded-full border-4 border-yellow-200 bg-linear-to-br from-yellow-300 to-amber-600 font-display font-bold text-fondo shadow-lg shadow-amber-500/40 [animation-delay:300ms] sm:size-20">JS</li>
            <li class="grid size-16 animate-flotar place-items-center rounded-full border-4 border-cyan-200 bg-linear-to-br from-cyan-400 to-blue-600 font-display font-bold text-white shadow-lg shadow-cyan-500/40 [animation-delay:600ms] sm:size-20">TS</li>
            <li class="grid size-16 animate-flotar place-items-center rounded-full border-4 border-orange-200 bg-linear-to-br from-orange-400 to-red-700 font-display font-bold text-white shadow-lg shadow-orange-500/40 [animation-delay:900ms] sm:size-20">Rust</li>
            <li class="grid size-16 animate-flotar place-items-center rounded-full border-4 border-rose-200 bg-linear-to-br from-rose-400 to-red-700 font-display font-bold text-white shadow-lg shadow-rose-500/40 [animation-delay:1200ms] sm:size-20">Java</li>
            <li class="grid size-16 animate-flotar place-items-center rounded-full border-4 border-emerald-200 bg-linear-to-br from-emerald-400 to-teal-700 font-display font-bold text-white shadow-lg shadow-emerald-500/40 [animation-delay:1500ms] sm:size-20">Py</li>
          </ul>
        </div>
      </section>
      <!-- /SECCION:boveda -->
    </main>

    <!-- SECCION:pie -->
    <!-- ===== PIE ===== -->
    <footer class="border-t border-borde">
      <div class="mx-auto grid max-w-7xl gap-6 px-4 py-8 text-sm md:grid-cols-[2fr_1fr_1fr] md:items-center">
        <div class="flex items-center gap-3">
          <img src="/img/cursos/html/gheco-logo.webp" alt="" width="36" height="36" class="size-9 rounded-lg">
          <p><span class="font-display font-bold">GhecoSoft-Code Platform</span><br><span class="text-xs text-slate-500">Formación avanzada en bajo nivel, motores de videojuegos y compilación real.</span></p>
        </div>
        <ul class="space-y-1 font-mono text-xs text-slate-400">
          <li><span class="text-emerald-400">●</span> Cloud Compiler Clang 18: online</li>
          <li><span class="text-emerald-400">●</span> GCC 14 / Emscripten: 99.98% uptime</li>
        </ul>
        <p class="font-mono text-xs text-slate-500 md:text-right">© 2026 GhecoSoft-Code.<br>Obsidian Design Protocol v4.2</p>
      </div>
    </footer>
    <!-- /SECCION:pie -->

    <!-- SECCION:barra -->
    <!-- ===== BARRA INFERIOR (solo celular y tablet) ===== -->
    <nav aria-label="Secciones" class="fixed inset-x-0 bottom-0 z-40 border-t border-borde bg-panel/95 backdrop-blur lg:hidden">
      <div class="mx-auto flex max-w-lg">
        <a href="#rutas" class="flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] text-slate-400 hover:text-neon"><span aria-hidden="true" class="text-lg">🗺</span>Campañas</a>
        <a href="#" class="flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] text-slate-400 hover:text-neon"><span aria-hidden="true" class="text-lg">📖</span>Lecciones</a>
        <a href="#fama" aria-current="page" class="my-1 flex flex-1 flex-col items-center gap-0.5 rounded-xl border border-neon/50 bg-neon/10 py-1 text-[11px] text-neon"><span aria-hidden="true" class="text-lg">⚔</span>Arena</a>
        <a href="#" class="flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] text-slate-400 hover:text-neon"><span aria-hidden="true" class="text-lg">🌳</span>Árbol</a>
      </div>
    </nav>
    <!-- /SECCION:barra -->
  </body>
</html>
```

### Así se ve

celular: capturas/R04-N05-ejemplo-celular.webp
compu: capturas/R04-N05-ejemplo-compu.webp

### ¿Para qué sirve?

Ninguna página se da por terminada sin esta inspección: en cualquier empresa, antes de publicar, alguien la revisa en el celular, con el teclado y con herramientas como Lighthouse. Y publicar una página estática es gratis: GitHub Pages, Netlify o el hosting de tu escuela alcanzan. Este ventanal puede ser el primer proyecto de tu portafolio.

### Errores habituales

**Esqueleto: imagen lazy que "no carga"** en una captura de página completa o en una herramienta que no hace scroll: `loading="lazy"` espera a que la imagen se acerque a la vista. En el navegador funciona: bajá y aparece.

**Dragón: el detalle que nadie revisó.** Probá **siempre** en 390 px, con teclado y con el validador antes de dar algo por terminado. En este proyecto, esas tres revisiones encontraron: un `fieldset` que desbordaba, radios que se escapaban del scroll, un menú que se partía a 1280 px y un botón que se partía en tres líneas en el celular.

### Prueba del sello

#### ¿Qué cuatro revisiones hacés antes de dar por terminada una página?

Que el HTML sea **válido** (validador), que **no haya scroll horizontal** en el celular, que se pueda usar **con el teclado** (foco visible, saltar al contenido) y que sea **accesible** para un lector de pantalla (landmarks, títulos en orden, `alt`, tablas con `scope`). Y además, que las imágenes sean livianas.

#### ¿Por qué el CSS se compila con `--minify` para publicar?

Porque saca los espacios, los saltos de línea y los comentarios: el archivo pesa menos y la página carga más rápido, sobre todo en el celular.

#### ¿Qué le falta a esta página para ser una aplicación de verdad?

Datos y comportamiento: el login no entra a ningún lado y el ranking está escrito a mano. Para que funcione hace falta JavaScript (en la Feria de las Luces) o un servidor que arme la página con datos reales (como en el Puerto de Elefa, con PHP).

### Micro-misión R04-N05-P1 · La imagen sin nombre

```meta
lugar: La Gran Catedral de los Vitrales
personajes: Iris, Tesela
criatura: dragon
carta: Inspección: alt | toda imagen con contenido tiene alt · alt="" solo si es decoración
recompensa: xp 15, oro 15
```

#### Escena
Iris coloca el último vidrio y da un paso atrás. Entonces aparece el **Dragón de los Talleres**, de plomo y vidrio, con una lupa en la garra. —Inspección final —gruñe—. Si encuentro un solo error, el ventanal es mío.
—Revisá como revisaría él —dice {mentor}—. **Celular, teclado y validador.**

#### Gheco sugiere
Toda imagen que dice algo lleva `alt` con lo que muestra.

#### Desafío
La imagen de Gheco no tiene descripción.

1. En la `<img ...>`, después de `src="..."`, agregá: `alt="Gheco señala las monedas de maestría"`

Copiá la frase exacta, con la tilde de *maestría*.

**Se comprueba:** que el `alt` de la imagen diga exactamente *Gheco señala las monedas de maestría*.

#### Pasos
1. En la `<img`, después de `src="..."`, agregá ` alt="Gheco señala las monedas de maestría"`.
2. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<section class="p-4">
  <h2 class="text-2xl font-bold">La Bóveda</h2>
  <img src="/img/cursos/html/gheco-512.webp" width="160" height="160">
</section>
```

#### Inspector
```
img @alt
```

#### Salida esperada
```
img @alt: Gheco señala las monedas de maestría
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<section class="p-4">
  <h2 class="text-2xl font-bold">La Bóveda</h2>
  <img src="/img/cursos/html/gheco-512.webp" alt="Gheco señala las monedas de maestría" width="160" height="160">
</section>
```

#### Al superarla
El dragón acerca la lupa a la imagen. Lee el `alt`. Gruñe y sigue buscando.

#### Imagen
- Un ventanal enorme terminado en una catedral; un dragón de plomo y vidrio lo inspecciona con una lupa.
- el Dragón de los Talleres (un dragón de plomo y vidrio con escamas como teselas de colores y una lupa enorme en la garra)
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) lo mira, tranquila.

### Micro-misión R04-N05-P2 · El botón sin voz

```meta
lugar: La Gran Catedral de los Vitrales
personajes: Iris, Nora
criatura: dragon
carta: Botones con nombre | un botón de solo ícono necesita aria-label · si no, el lector dice «botón» y nada más
recompensa: xp 15, oro 15
```

#### Escena
El dragón encuentra un botón con un ícono de tres rayitas. Nora llega con el teclado: «Botón». Nada más.

#### Gheco sugiere
Un botón que solo tiene un ícono necesita un nombre: `aria-label="Abrir el menú"`.

#### Desafío
El botón solo tiene un ícono (☰), y quien no ve no sabe para qué sirve. Le damos un nombre.

1. En el `<button ...>`, agregá: `aria-label="Abrir el menú"`

Queda: `<button type="button" aria-label="Abrir el menú" class="...">☰</button>`.

**Se comprueba:** que el botón tenga `aria-label` *Abrir el menú*.

#### Pasos
1. En el `<button`, después de `type="button"`, agregá ` aria-label="Abrir el menú"`.
2. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<button type="button" class="rounded-lg p-2 text-2xl">☰</button>
```

#### Inspector
```
button @aria-label
```

#### Salida esperada
```
button @aria-label: Abrir el menú
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<button type="button" aria-label="Abrir el menú" class="rounded-lg p-2 text-2xl">☰</button>
```

#### Al superarla
—Botón: abrir el menú —lee Nora. El dragón tacha algo en su libreta, enojado.

#### Imagen
- Un botón de vidrio con un ícono de tres rayas que se ilumina.
- Nora (30, ciega, alta, piel oscura, trenzas finas con un broche de vidrio, túnica gris perla, guantes sin dedos, bastón de vidrio) con la mano en el teclado.
- el Dragón de los Talleres (un dragón de plomo y vidrio con escamas como teselas de colores y una lupa enorme en la garra) tacha en una libreta.

### Micro-misión R04-N05-P3 · El menú que se parte

```meta
lugar: El taller del Vidriero
personajes: Iris, Tesela
criatura: dragon
carta: whitespace-nowrap | el texto no se corta en dos renglones · para los enlaces del menú
recompensa: xp 15, oro 15
item: Marco Vacío
```

#### Escena
El dragón agranda la ventana justo hasta 1024 píxeles, con una sonrisa: el menú se parte en dos renglones. «Mis cursos» queda «Mis» arriba y «cursos» abajo.

#### Gheco sugiere
`whitespace-nowrap` en cada enlace del menú: el texto no se corta en dos renglones.

#### Desafío
En pantallas angostas, «Liga Obsidiana» se parte en dos renglones. Queremos que cada enlace quede en un solo renglón.

1. Los dos enlaces tienen `class=""` vacío. Escribí adentro de las comillas de cada uno: `whitespace-nowrap`.

Queda: `<a href="#" class="whitespace-nowrap">Mis cursos</a>`, y lo mismo en el otro.

**Se comprueba:** que los dos enlaces del menú tengan `whitespace-nowrap`.

#### Pasos
1. En los dos enlaces, cambiá `class=""` por `class="whitespace-nowrap"`.
2. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<nav class="flex gap-4">
  <a href="#" class="">Mis cursos</a>
  <a href="#" class="">Liga Obsidiana</a>
</nav>
```

#### Inspector
```
nav a @class
```

#### Salida esperada
```
nav a @class: whitespace-nowrap
nav a @class: whitespace-nowrap
```

#### Solución
```html
<style type="text/tailwindcss">
  @import "tailwindcss";
</style>
<nav class="flex gap-4">
  <a href="#" class="whitespace-nowrap">Mis cursos</a>
  <a href="#" class="whitespace-nowrap">Liga Obsidiana</a>
</nav>
```

#### Al superarla
El menú queda entero. El dragón, furioso, golpea con la cola la puerta del candado del fondo del taller, y la puerta cede. {mentor} se queda quieta. Saca una llave vieja que ya no hace falta y entra: es el taller de su maestro, el Vidriero. En la mesa hay **un marco de plomo redondo y vacío**, con un hueco del tamaño exacto del fragmento de Iris. {mentor} reconoce el plomo. **El Marco Vacío.**

#### Imagen
- Un taller viejo y polvoriento con una puerta forzada; sobre la mesa, un marco de plomo redondo y vacío.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) entra despacio, con una llave vieja en la mano.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) detrás, con su fragmento emplomado.

### Micro-misión R04-N05-P4 · El Vitral de Iris

```meta
lugar: El taller del Vidriero
personajes: Iris, Tesela, Teo, Nora
criatura: dragon
carta: La inspección final | lang, title y description · celular, teclado y validador · todo vitral empieza chico
recompensa: xp 25, oro 30
item: Vitral de Iris
```

#### Escena
El dragón vuelve para la última pasada: la cabecera de la página. Busca el idioma y la descripción que leen los buscadores.

#### Gheco sugiere
`<html lang="es">` dice el idioma, y `<meta name="description" content="…">` es el resumen que muestran los buscadores.

#### Desafío
Falta decir en qué idioma está la página y el resumen que muestran los buscadores. Las dos cosas van arriba, fuera de lo que se ve.

1. En la etiqueta `<html>` (la segunda línea), agregá `lang="es"`: `<html lang="es">`.
2. Adentro del `<head>`, debajo del `<title>`, escribí:
   `<meta name="description" content="Aprendé a programar avanzando por tu árbol de habilidades.">`

Copiá la frase exacta, con el punto final. El `title` no se toca.

**Se comprueba:** el `lang` `es`, el `meta` `description` con esa frase y el `title` *GhecoSoft-Code*.

#### Pasos
1. Cambiá `<html>` por `<html lang="es">`.
2. Debajo del `<title>`, escribí `<meta name="description" content="Aprendé a programar avanzando por tu árbol de habilidades.">`.
3. Tocá **Ver** y fijate que el inspector quede en verde.

#### Código inicial
```html
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>GhecoSoft-Code</title>
  </head>
  <body>
    <h1>GhecoSoft-Code</h1>
  </body>
</html>
```

#### Inspector
```
html @lang
meta[name="description"] @content
title
```

#### Salida esperada
```
html @lang: es
meta[name="description"] @content: Aprendé a programar avanzando por tu árbol de habilidades.
title: GhecoSoft-Code
```

#### Solución
```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>GhecoSoft-Code</title>
    <meta name="description" content="Aprendé a programar avanzando por tu árbol de habilidades.">
  </head>
  <body>
    <h1>GhecoSoft-Code</h1>
  </body>
</html>
```

#### Al superarla
El dragón no encuentra nada. Se va volando, ofendido. Iris no pone su fragmento en el marco del Vidriero: arma su propio vitral, chiquito, empezando por la ventanita de la cabaña, con el fragmento en el centro. **El Vitral de Iris.** Teo aplaude. Nora pasa la mano por el plomo y asiente. {mentor} le muestra el canasto: —Boceto 214. Ese fue el primero que colgaste.

#### Imagen
- Una ventanita de cabaña con un vitral redondo chico que brilla como un sol, con un fragmento iridiscente en el centro.
- Iris (16, delgada, trenza larga castaño claro con mechones rojo, ámbar y azul, anteojos redondos, delantal de cuero marrón con lápices y vidrios en los bolsillos, botas con luz cian) lo cuelga.
- Tesela (22, pelo corto iridiscente violeta y cian, monóculo de cristal tallado, sobretodo largo negro con fragmentos de vidrio de colores cosidos) sostiene un canasto lleno de bocetos.
- Teo (15, flaco, pelo negro enrulado con purpurina, pecas, delantal manchado de todos los colores, cinturón con frascos de vidrio molido) aplaude.
- Nora (30, ciega, alta, piel oscura, trenzas finas con un broche de vidrio, túnica gris perla, guantes sin dedos, bastón de vidrio) toca el plomo y sonríe.

### Misión R04-N05-M1 · El árbol de habilidades

```meta
entrega: codigo
entorno: navegador
monedas: 6
xp: 15
```

#### Consigna

Agregá una sección nueva: un **árbol de habilidades** con nodos completados, el actual (brillante) y los bloqueados, unidos por una **línea vertical** hecha con `before:`.

#### Criterio de aprobación

- Tres estados de nodo bien distintos: completado, actual (con brillo) y bloqueado.
- La línea que los une sale de `before:` (sin elementos extra).
- Es una lista (`ol`) y el estado se entiende también sin colores (texto o `aria-current`).

#### Cómo debe quedar

celular: capturas/R04-N05-M1-celular.webp
compu: capturas/R04-N05-M1-compu.webp

#### Código inicial

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>El árbol de habilidades</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
    <title>Árbol de habilidades</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
  <body class="fondo-cuadricula min-h-screen p-4">
    <section aria-labelledby="t" class="mx-auto max-w-3xl">
      <p class="etiqueta-mono text-neon">Skill Tree · C++</p>
      <h1 id="t" class="mt-1 text-2xl font-bold">Árbol de habilidades</h1>
      <!-- Cada nivel es una fila; la linea vertical une los niveles -->
      <ol class="relative mt-8 space-y-8 before:absolute before:inset-y-0 before:left-1/2 before:w-px before:bg-borde">
        <li class="relative flex justify-center"><span class="tarjeta border-emerald-400 py-2 text-emerald-300">✔ Punteros</span></li>
        <li class="relative flex justify-center gap-4"><span class="tarjeta border-emerald-400 py-2 text-emerald-300">✔ RAII</span><span class="tarjeta border-neon py-2 text-neon shadow-brillo">▶ Smart Pointers</span></li>
        <li class="relative flex justify-center gap-4"><span class="tarjeta py-2 text-slate-500">🔒 Move</span><span class="tarjeta py-2 text-slate-500">🔒 Templates</span><span class="tarjeta py-2 text-slate-500">🔒 Concepts</span></li>
      </ol>
    </section>
  </body>
</html>
```


### Misión R04-N05-M2 · El tema claro

```meta
entrega: codigo
entorno: navegador
monedas: 6
xp: 15
```

#### Consigna

Mostrá la tarjeta de curso en un **tema claro**, pisando **solo las variables del tema** (fondo, panel, borde, texto), sin cambiar las clases de la tarjeta.

#### Criterio de aprobación

- El tema claro sale de redefinir las variables del tema.
- La tarjeta usa las mismas clases que en el tema oscuro.
- El texto se lee bien sobre el fondo claro.

#### Cómo debe quedar

celular: capturas/R04-N05-M2-celular.webp
compu: capturas/R04-N05-M2-compu.webp

#### Código inicial

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>El tema claro</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
    <title>Tema claro</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
      /* Tema claro: mismos tokens, otros valores. El HTML no cambia */
      .tema-claro {
        --color-fondo: #f8fafc;
        --color-panel: #ffffff;
        --color-borde: #e2e8f0;
        --color-neon: #0891b2;
        --color-neon-suave: #0e7490;
        background: var(--color-fondo);
      }
    </style>
  </head>
  <body class="tema-claro min-h-screen p-4 text-slate-800">
    <article class="tarjeta mx-auto flex max-w-sm flex-col gap-3 border-neon/60">
      <div class="flex items-center justify-between"><span class="rounded bg-neon/10 px-2 py-0.5 font-mono text-xs text-neon">MOD-04</span><span class="font-mono text-xs text-emerald-600">Core activo</span></div>
      <h1 class="text-lg font-bold">C++ Moderno &amp; Videojuegos</h1>
      <div class="h-1.5 overflow-hidden rounded-full bg-borde" role="progressbar" aria-label="Progreso" aria-valuenow="75" aria-valuemin="0" aria-valuemax="100"><div class="h-full w-3/4 rounded-full bg-neon"></div></div>
      <a href="#" class="btn btn-primario text-white">Continuar</a>
    </article>
  </body>
</html>
```


### Encargo R04-N05-E1 · La academia de idiomas

```meta
obligatoria: no
entrega: codigo
entorno: navegador
monedas: 3
xp: 10
```

#### Consigna

Armá la misma estructura —cabecera, menú, barra inferior y grilla de tarjetas— para una **academia de idiomas**, con su propia paleta.

#### Criterio de aprobación

- Tiene cabecera, menú (compu), barra inferior (celular) y grilla de tarjetas.
- La paleta propia sale de las variables del tema.

#### Cómo debe quedar

celular: capturas/R04-N05-E1-celular.webp
compu: capturas/R04-N05-E1-compu.webp

#### Código inicial

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>La academia de idiomas</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
    <title>Academia de idiomas</title>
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

      /* 5) PROYECTO: las monedas de la boveda flotan (animate-flotar) */
      @theme {
        --animate-flotar: flotar 4s ease-in-out infinite;
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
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
      .marca-academia {
        --color-fondo: #fffbf5;
        --color-panel: #ffffff;
        --color-borde: #f1e4d3;
        --color-neon: #e11d48;
        --color-neon-suave: #f43f5e;
      }
    </style>
  </head>
  <body class="marca-academia min-h-screen bg-fondo pb-20 text-slate-800 lg:pb-0">
    <header class="sticky top-0 border-b border-borde bg-fondo/90 backdrop-blur">
      <div class="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <a href="#" class="font-display text-xl font-bold">Lingua<span class="text-neon">Viva</span></a>
        <nav aria-label="Principal" class="hidden gap-6 lg:flex"><a href="#">Cursos</a><a href="#">Profesores</a><a href="#">Precios</a></nav>
        <a href="#" class="btn btn-primario px-4 py-2 text-sm text-white">Inscribirme</a>
      </div>
    </header>
    <main class="mx-auto max-w-6xl space-y-10 px-4 py-8">
      <h1 class="text-4xl font-bold lg:text-6xl">Hablá inglés en 6 meses</h1>
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <article class="tarjeta"><h2 class="font-bold">Inglés inicial</h2><p class="text-sm text-slate-500">Desde cero.</p></article>
        <article class="tarjeta"><h2 class="font-bold">Conversación</h2><p class="text-sm text-slate-500">Con nativos.</p></article>
        <article class="tarjeta"><h2 class="font-bold">Exámenes</h2><p class="text-sm text-slate-500">FCE, CAE.</p></article>
      </div>
    </main>
    <nav aria-label="Secciones" class="fixed inset-x-0 bottom-0 flex border-t border-borde bg-panel text-xs lg:hidden">
      <a href="#" aria-current="page" class="flex flex-1 flex-col items-center py-2 text-neon"><span aria-hidden="true">🏠</span>Inicio</a>
      <a href="#" class="flex flex-1 flex-col items-center py-2"><span aria-hidden="true">📚</span>Cursos</a>
      <a href="#" class="flex flex-1 flex-col items-center py-2"><span aria-hidden="true">👤</span>Mi cuenta</a>
    </nav>
  </body>
</html>
```
