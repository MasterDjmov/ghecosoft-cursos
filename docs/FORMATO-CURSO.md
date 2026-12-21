# Formato de curso para importar (Fase 7)

Un curso completo se escribe en uno o varios archivos **Markdown** y se carga en *Admin → Cursos → Importar* (o con `php artisan app:import-course carpeta/ --apply`).

- Es el mismo formato para **todos los lenguajes** (D39). Lo único que cambia por lenguaje está en el [anexo](#anexo-por-lenguaje).
- Ejemplo completo y probado: [tests/Fixtures/curso-ejemplo.md](../tests/Fixtures/curso-ejemplo.md).
- Primero se **revisa** (no guarda nada y muestra qué pasaría). Si hay un error, no se guarda nada.
- **Reimportar actualiza** por ID: no duplica, no borra y no toca el progreso de los alumnos (aperturas, entregas, monedas, XP). Lo que está en la base y no en el archivo queda como estaba, y el informe lo avisa.

## 1. Reglas generales

1. Los títulos marcan la estructura:

   | Título | Qué es |
   |---|---|
   | `# CURSO` | Datos del curso |
   | `# DICCIONARIO` | Nombres narrativos (tabla) |
   | `## R00-N01 · Título` antes de la primera rama | El **nodo raíz** (Clase 0) |
   | `# RAMA R01 · Título` | Una rama (un acto de la historia) |
   | `## R01-N01 · Título` | Un nodo de esa rama |
   | `### Crónica`, `### Explicación`… | Una sección del nodo |
   | `### Misión R01-N01-M1 · Título` | Una práctica obligatoria (`Encargo` o `Desafío` = optativa) |
   | `#### Consigna`, `#### Criterio de aprobación`… | Una parte de la práctica |
   | `#### ¿Pregunta?` dentro de `### Prueba del sello` | Una pregunta; lo que sigue es la respuesta |

2. **Dentro del texto de una sección**, los subtítulos van con `####` o más (nunca `#`, `##` o `###`, que cortan la sección). Lo que está dentro de un bloque de código nunca cuenta como título.
3. Cada curso, rama, nodo y práctica puede llevar un bloque de datos justo debajo de su título:

   ````
   ```meta
   clave: valor
   ```
   ````

4. Los **IDs son estables**: una vez importado, no se cambian (si cambian, se crea otro nodo). Convención: rama `R01`, nodo `R01-N02`, práctica `R01-N02-M1` (misión) o `R01-N02-E1` (encargo). El raíz suele ser `R00-N01`.
5. Separador del título: `·`, `:` o `-` (`## R01-N01 · Variables`).
6. Valores de sí/no: `si` o `no`.
7. Todo el texto admite markdown. El HTML se muestra escapado.

### Marcadores en los textos

En cualquier texto (crónicas, explicación, consignas, historia del diccionario) se pueden usar:

| Marcador | Se reemplaza por |
|---|---|
| `{heroe}` | El héroe que eligió el alumno (o `hero.name`, "Kira", si todavía no eligió) |
| `{mentor}` | `mentor.name` del curso (por ejemplo, Ofidia) |
| `{mundo}` | `world.name` |
| `{region}` | `world.region` del curso |

Escribí en segunda persona y sin marcar el género del héroe: *"—Bien hecho, {heroe} —dice {mentor}."*

Textos de historia del diccionario que se muestran: `story.course_intro` (bienvenida, en la ficha y el árbol), `story.branch_completed` (al completar una rama), `story.course_completed` (al terminar el curso). El **título** es la columna *singular* y el texto, la columna *historia*.

## 2. `# CURSO`

```meta
slug: python             # obligatorio; minúsculas y guiones; identifica el curso al reimportar
titulo: Python desde cero # obligatorio
lenguaje: python          # obligatorio: python, c, cpp, java, csharp, javascript, typescript, php, sql, git, arduino, other
descripcion_corta: Tu primera lengua: clara y legible.
precio_raiz: 10           # monedas para abrir la Clase 0
dias_abono: 30
nivel: desde_cero         # desde_cero | intermedio | avanzado
destacado: si             # sale en la landing entre los cursos que más se dictan
proximamente: no          # "Próximamente": se ve con su temario pero no se abre (solo si no está publicado)
publicado: no             # solo al crearlo (por defecto, borrador); después se publica desde el admin
micromisiones_completan: no  # D111: si, las micro-misiones completan el nodo (con las obligatorias que le queden)
incluido_con_cualquier_abono: no  # D143: si, se cursa con el abono vigente de cualquier otro curso (no se pide ni se paga)
requiere: c:R02-N07       # D126: nodos de OTROS cursos que hay que completar antes (curso:nodo, separados por comas)
```

- `requiere` (D126, requisitos entre cursos): sin cumplirlos, el alumno no puede pedir la inscripción ni abrir el raíz
  (la Clase 0 se prueba igual) y la ficha del curso le dice qué le falta, con un botón para ir al otro curso. Si un
  requisito todavía no existe (el otro curso no se importó), se avisa y se ignora: reimportar cuando esté. Con la
  clave, la lista queda exactamente así; sin la clave, no se toca lo cargado en *Admin → Cursos → Editar*.

- `### Descripción`: texto largo de la ficha del curso.
- `### Temario`: una lista corta (un tema por línea, con `-`; admite `código`). La tarjeta del catálogo y de la landing muestra los 5 primeros y el botón **Ver temario** abre la lista completa. No hace falta nombrar las Sendas: el modal las agrega solo, como opcionales (ver § 4).

## 3. `# DICCIONARIO`

Una tabla con estas columnas (la última es opcional):

```
| clave | singular | plural | género | descripción | historia | ámbito |
```

- **género**: `f` o `m`. **historia**: el texto largo (lore); para saltos de línea usá `<br>`.
- **ámbito**: `curso` o `general`. Si se deja vacío: `world.name`, `hero.name`, `coin.wildcard`, `xp`, `xp.short`, `level`, `level.N`, `companion.*` y `state.*` van a **general** (valen para toda la plataforma); el resto, al **curso**.
- Claves existentes: ver *Admin → Diccionario* o `config/glossary.php`. Se pueden crear claves nuevas (por ejemplo `beast.hydra`, `story.rey_slime_intro`).

## 4. Rama: `# RAMA R01 · Título`

```meta
tipo: tronco      # tronco (por defecto) | extra (nodos optativos sueltos) | senda (especialización optativa)
posicion: 1       # orden en el árbol (por defecto, el orden del archivo)
```

### Sendas

Una Senda es una rama `tipo: senda`. Conviene titularla «Nombre: de qué trata» (`# RAMA S01 · Senda de la Arena: videojuegos con pygame`): el temario de la landing la muestra así, en el bloque de opcionales (solo las que tienen algún nodo publicado; nunca los títulos de sus nodos). Su primer nodo tiene como `padre` el nodo del tronco del que **brota** (normalmente una `ventana`) y suele cobrarse en `comodin`; los de adentro, en la moneda del curso. Si el curso no tiene prácticas optativas (solo micro-misiones), no hay de dónde sacar comodines: la entrada va en `curso` (D134). Si un tramo necesita un tema más avanzado del tronco, se agrega con `requiere:`. Una Senda puede brotar de otra. En el árbol se dibuja saliendo de su nodo de origen, y **no cuenta** para completar el curso (como los extras).

## 5. Nodo: `## R01-N01 · Título`

```meta
tipo: tema        # raiz | tema | jefe | extra | ventana (nodo corto que hace probar un campo; de ahí brota una Senda)
padre: R00-N01    # obligatorio salvo el raíz: el nodo que hay que completar antes
requiere: R03-N02, R05-N01 # requisitos extra: también hay que completarlos (además del padre)
precio: 10        # el raíz toma precio_raiz del curso
moneda: curso     # curso | comodin (cualquier nodo salvo el raíz; la entrada a una Senda suele ir en comodín)
criatura: slime   # del bestiario: slime, goblin, esqueleto… o la clave completa (beast.hydra)
video: https://www.youtube.com/watch?v=…
ejecutable: no    # el Código de ejemplo se muestra y se copia, sin botón Ejecutar (pygame, hardware, paquetes externos)
insignia: Cazador de slimes            # solo jefes
insignia_descripcion: Venciste al Rey Slime.
publicado: si     # un nodo nuevo se publica por defecto; uno existente cambia solo si se escribe
temas: html.formularios, css.selectores  # lo que ENSEÑA, con claves de cursos/temas.md (universo de cursos, D70)
usa: html.estructura                     # lo que da por sabido (de este u otro curso); el alumno no ve ninguno de los dos
```

Secciones (todas opcionales; el alumno ve solo las que tienen texto, en este orden):

| Título | Qué es | Quién la presenta |
|---|---|---|
| `### Crónica` | 2 a 4 líneas de historia, en segunda persona | — |
| `### Objetivos` | Lista «Al terminar, vas a poder…» | — |
| `### Antes de empezar` | Qué tiene que saber ya | — |
| `### Explicación` | La teoría | Mia (`companion.theory`) |
| `### Código de ejemplo` | Un bloque de código ejecutable | — |
| (varios archivos) | (D116) Un ejemplo (o una solución de referencia) de varios archivos se escribe con un renglón `` `ruta/archivo.ext` `` antes de cada bloque; el texto entre bloques es la explicación del archivo que sigue. El alumno lo ve en solapas. Si es un solo programa con los archivos simulados, un comentario pegado al margen los separa: `/* ===== dado.h ===== */` o `// ===== main.cpp =====` | — |
| `### Así se ve` | (D116, HTML y CSS) Las capturas del ejemplo ya dibujado, como `#### Cómo debe quedar` de las prácticas: `celular: ruta` y `compu: ruta`. El alumno las ve abiertas debajo del ejemplo. Las genera `node scripts/html-captures.mjs` | — |
| `### Entrada de ejemplo` | Lo que se tipea (una línea por lectura) | — |
| `### Salida esperada` | Lo que tiene que mostrar el ejemplo | — |
| `### ¿Para qué sirve?` | Usos reales fuera del juego | Bron (`companion.uses`) |
| `### Errores habituales` | El error típico y cómo leer el traceback | Zed (`companion.errors`) + la criatura |
| `### Referencias` | (D127, opcional; también `### Para saber más`) Links y textos que explican más, en markdown: `- [Título](https://…): para qué sirve`. El alumno los ve en *Referencias* (como el grimorio) cuando **termina el nodo**; los links abren en otra pestaña. También se escriben en *Admin → Árbol → nodo* | — |
| `### Prueba del sello` | Preguntas `####` con su respuesta debajo (autoevaluación **sin nota**) | — |
| `### Soluciones` | **Solo el docente**: soluciones, tiempos y dificultades | — |

Lo que va entre paréntesis en el título se ignora: `### Explicación (Mia)` vale.

## 6. Práctica: `### Misión R01-N01-M1 · Título`

**Todo nodo necesita al menos una misión obligatoria**, incluidos el raíz, los jefes, las ventanas, los extras y los nodos narrativos (como la Encrucijada: una misión de reflexión, que puede ser `entrega: ninguna`).


`Misión` o `Práctica` = obligatoria; `Encargo` o `Desafío` = optativa (paga comodines).

```meta
obligatoria: si     # pisa lo que dice el título
entrega: codigo     # codigo | archivo | ambos | ninguna
entorno: navegador  # navegador | local (se resuelve en la compu del alumno)
extensiones: py, zip  # solo con entrega archivo o ambos
monedas: 3          # las obligatorias pagan moneda del curso; las optativas, comodines
xp: 10
```

Partes:

| Título | Qué es |
|---|---|
| `#### Consigna` | Qué hay que hacer, en pasos |
| `#### Criterio de aprobación` | Lista verificable; la ve el alumno («Para aprobar») y el docente al corregir |
| `#### Código inicial` | Bloque de código con el que arranca el editor |
| `#### Entrada de ejemplo` | Lo que se tipea al ejecutar |
| `#### Salida esperada` | Lo que tiene que mostrar |
| `#### Solución de referencia` | **Solo el docente** |
| `#### Pruebas` | **Solo el docente** (D73): casos extra para corregir más rápido. Cada uno es un `##### Nombre` con un bloque ` ```entrada ` (opcional) y uno ` ```salida ` |
| `#### Cómo debe quedar` | (D77, sobre todo HTML y CSS) Las capturas de la página resuelta: una línea `celular: ruta` y otra `compu: ruta`, relativas a la carpeta del curso (PNG, JPG o WebP; celular a 390 px de ancho y compu a 1280). El alumno las ve en «Cómo debería verse» y con *Comparar* en la vista previa. Solo las copia `php artisan app:import-course carpeta/`: la importación desde la web sube solo los `.md` y las deja como estaban |

Las **Pruebas** sirven en los programas que leen entrada (uno sin entrada muestra siempre lo mismo): 2 a 4 casos que el ejemplo no cubre, como el vacío, el borde o el dato inválido. El alumno ve solo la de ejemplo; el docente las corre todas al corregir.

````markdown
#### Pruebas

##### Sin piezas
```entrada
fin
```
```salida
No hay piezas.
```
````

La salida no se escribe a mano: se deja el bloque ` ```salida ` vacío (o se omite) y `php artisan app:course-tests cursos/cpp --fill` lo completa corriendo la *Solución de referencia* en esta compu. Sin `--fill`, el comando verifica que la solución de referencia dé el ejemplo y todas las pruebas (con `--only=R02` se limita a una rama o nodo). Al comparar se ignoran los espacios del final de cada línea y las líneas vacías del principio y del final; la sangría sí cuenta.

## 6 bis. Micro-misión: `### Micro-misión R01-N01-P1 · Título` (D84)

Pasos **cortos** del nodo, antes de las prácticas: una sola cosa por micro-misión. Se comprueban **solas** en el navegador del alumno (su salida contra la `Salida esperada`) y solo dan premios de juego (XP; el oro y los ítems se guardan para más adelante). Nunca dan monedas del curso, no abren nodos ni cuentan para el CV. Si un nodo tiene micro-misiones, su «Teoría» aparece cerrada, como material para profundizar.

````
### Micro-misión R01-N01-P2 · Sumar números, no letras

```meta
lugar: El Mercado de la Aldea del Script
personajes: Mia, Gheco, Baldo
criatura: goblin                      # opcional
carta: Conversiones | int("12") → 12 · float("3.5") → 3.5
recompensa: xp 15, oro 15
item: Bolsa de cuero                  # opcional
se abre: el oro del jugador           # opcional
antes: R01-N01-M1                     # opcional (D111): la misión de la que viene; quien la tenía aprobada la tiene superada
```

Con `micromisiones_completan: si` (D111), `recompensa` admite `monedas N`: la micro-misión paga monedas del curso
(las que pagaba la misión de la que viene), una sola vez. Una práctica que se saca del archivo se **borra** si nadie
la usó y queda **retirada** (no se ve ni es obligatoria; el docente sigue viendo sus entregas) si tiene entregas,
consultas o marcas.

#### Escena            (2 a 4 líneas; {mentor}, {mundo}, {region})
#### Gheco sugiere     (el concepto mínimo, con un ejemplo)
#### Desafío           (qué hacer)
#### Pasos             (opcional, D123: el desafío en 2 a 6 pasos numerados, cortos y literales, sin historia; la ayuda «¿Qué me piden?»)
#### Código inicial    (```python … ```; con ___ donde completa)
#### Entrada           (opcional: lo que se «tipea»)
#### Inspector         (solo HTML y CSS, obligatorio: qué revisar, un pedido por renglón; D102)
#### Estado esperado   (solo Ensamblador 8086, D110: registros, banderas y memoria al llegar a fin:)
#### Salida esperada   (obligatoria: con esto se comprueba)
#### Solución          (oculta: al alumno solo le llega de a un renglón si pide «Mostrame una línea», D123)
#### Al superarla      (qué cambia en la historia)
#### Imagen            (el pedido para generarla)
````

- **IDs estables:** se actualizan por su ID; quién las superó no se pierde al reimportar. Las que ya no están en el archivo se borran.
- **La imagen** se busca sola en `escenas/<ID>.webp` (o `.jpg`/`.png`) dentro de la carpeta del curso. Si no hay, se muestra el fondo del mundo con el cartel «Escena en construcción».
- **Salida esperada:** se compara sin espacios al final de cada línea ni líneas vacías al final. Generala ejecutando la solución, no a mano. Lo que el alumno tiene que tipear lleva solo caracteres del teclado: nada de `·`, `—`, `…`, `→` ni comillas tipográficas (en el código inicial ya escrito sí pueden ir).
- **HTML y CSS (D102):** la página no imprime nada, así que la micro-misión trae un `#### Inspector` con qué revisar, y la salida esperada es el **informe del inspector** (`resources/js/runners/inspector.js`, que lee el código sin ejecutarlo). Los pedidos: `!doctype`; `h1` (el texto de cada uno); `nav a #` (cuántos hay); `img @alt` (el atributo de cada uno); `css .tarjeta { padding }` (el valor de la última regla con ese selector en los `<style>`); `css @media (min-width: 768px) | .grilla { display }`. El informe se genera corriendo el inspector en Chrome con `scripts/micro-misiones/genhtml.py`, nunca a mano.
- **Git (D143):** la micro-misión corre en una terminal, y cambian tres bloques:
  - `#### Código inicial`: lo que ya pasó antes de empezar, un comando por renglón con `$ ` adelante (`$ git init`). Corre sin mostrarse. El renglón `sin identidad` borra el nombre y el correo, como en una compu recién instalada. Otra persona trabaja en su compu con su nombre adelante (`ada$ git push`). `github: nuevo ada/libro`, `github: fork ada/libro`, `github: cerrado ada/libro` (solo sube la dueña), `github: pull request alfa/libro rama` y `github: merge ada/libro 1` hacen lo de la página (el alumno es `alfa`). `correo: ada` trae los `.patch` de su carpeta. `botón Ada acepta :: github: merge ada/libro 1` pone un botón; varios pasos se separan con `;;`.
  - `#### Estado esperado`: cómo tiene que quedar, un objetivo por renglón, `clave = valor`. El alumno los ve como una lista que se tilda sola. Claves: `repositorio`, `rama`, `ramas` (separadas por coma), `commits` o `commits de RAMA`, `título` o `título de RAMA` (el mensaje del último commit), `historia contiene «texto»`, `mesa` (`vacía` o los archivos), `carpeta` (`limpia` o los archivos con cambios), `archivo X` (`existe` / `no existe`), `archivo X contiene «texto»` (en la carpeta), `guardado X` y `guardado X contiene «texto»` (en el último commit), `ignora X`, `junta RAMA`, `conflicto`, `identidad`, `apartados`, `etiqueta X`, `remoto origin` (la dirección), `al día` (tu rama y la de GitHub, iguales), `autor` (del último commit), `pull request` (`abierto`, `aceptado` o `ninguno`), `en ada/libro` (`existe` / `no existe`), `en ada/libro, ramas`, `en ada/libro, commits de main`, `en ada/libro, historia de main contiene «texto»`, `en ada/libro, guardado X de main contiene «texto»`, `en ada/libro, etiqueta X`, `usó git diff` (el comando anduvo) y `probó git push` (lo escribió, haya andado o no). Las de sí o no llevan `sí` o `no`. Si un renglón no se entiende, el importador avisa.
  - `#### Solución`: los comandos, uno por renglón y **sin** `$`; lo que se toca, `github: fork ada/libro` o `botón: Ada acepta`. La ayuda los muestra de a uno.
  - El `### Código de ejemplo` del nodo es un bloque ```` ```git ```` con `$ ` en cada comando, y se corre a la vista.
  - Verificar con `node scripts/git-micro/probar-curso.mjs cursos/git --guiones`.
- **Ensamblador 32/64, con varios archivos (D139, fase 6):** `#### Archivos` trae los otros archivos del proyecto, que el alumno lee pero no cambia (el nombre en un renglón, `main.asm`, `saludar.c`, y debajo su bloque de código), y `#### Archivo`, el nombre del que escribe (sin esto, `main.asm`). Cómo se arma lo dice cada archivo arriba de todo: `; enlazar: gcc -no-pie`, `; biblioteca: libnova.so`. Si hay un `.c`, correr `node scripts/asm3264/armar-c.mjs cursos/ensamblador-32-64` antes de probar e importar. El «Código de ejemplo» de un nodo también puede traer varios: el nombre entre acentos graves y su bloque.
- **Ensamblador 32/64, con ventanas (D139, fase 6):** si el programa abre una ventana (Win32, Xlib o SDL2), la `#### Entrada` es lo que hace la persona, un renglón por cosa: `clic 120 40`, `clic derecho 120 40`, `clic Saludar` (el control que dice eso, solo en Windows), `escribir Nova`, `tecla Enter` (o `Esc`, `Tab`, `Espacio`, `Borrar`, las flechas, una letra), `mantener derecha 500` (la tecla apretada 500 ms; dos juntas, `mantener derecha+abajo 500`: para los juegos con SDL2), `esperar 500` (milisegundos), `tamaño 640 300` y `cerrar` (la X). Sin nada más que hacer, la persona cierra la ventana sola. En el `#### Estado esperado` se puede pedir el color de un punto de la ventana, como quedó al cerrarse: `punto 100 60 = 46A032h` (siempre rojo, verde, azul). Los programas que lanza el principal van en `#### Archivos` con `; programa: aprendiz` (o `aprendiz.exe`) arriba de todo.
- **Ensamblador 32/64, sin sistema (D139, fase 8):** si el programa es `format binary` (y no una cabecera ELF escrita a mano), lo que se arma se graba en el disco de una PC de mentira y arranca desde su primer sector. La salida es **la pantalla de texto** como quedó, o lo que se mandó al puerto `0E9h` o `3F8h`. La `#### Entrada` es la persona frente al teclado (`escribir nova`, `tecla Enter`, `tecla arriba`, `esperar 1500`). En el `#### Estado esperado` se suman `CR0`, `CR2`, `CR3`, `CR4`, `EFER`, los segmentos (`CS = 8`), `A20 = 1`, `modo = 64` (16, 32 o 64) y `punto X Y = RRGGBBh` sobre la pantalla de 640 × 400 (cada letra, 8 × 16).
- **Ensamblador 8086 (D110):** además de la salida (o en vez de ella) se puede pedir un `#### Estado esperado`: cómo tienen que quedar registros, banderas y memoria **cuando el programa llega a la etiqueta `fin:`** (antes del `mov ax, 4C00h` que apaga). Un pedido por renglón: `AX = 1234h`, `BL = 255`, `ZF = 1`, `[pociones] = 4` (un byte de la variable), `word [vida] = 300`, `AL = 'A'`. El importador lo normaliza (`App\Support\AsmState`) y lo guarda debajo de la salida esperada con el encabezado `── Estado ──`; el tablero del navegador arma el mismo informe y dice qué no coincidió («AX quedó en 0012h; tenía que ser 1234h»). Los cursos con `lenguaje: asm` se comprueban solos, con el árbol de siempre. Antes de importar, `node scripts/asm8086/probar-curso.mjs cursos/ensamblador` corre cada solución y comprueba que el código inicial todavía no la resuelva.
- **JavaScript (D115):** corre en la caja del navegador (sin red, con el mundo virtual: reloj, temporizadores, cookies, almacenamiento y el Puerto simulado; ver [JAVASCRIPT-TYPESCRIPT.md](JAVASCRIPT-TYPESCRIPT.md) § 1 bis). Una micro-misión de consola es como en Python: la salida de `console.log`. Una **de página** suma, en bloques ``` ```:
  - `#### Página`: el HTML donde corre el código;
  - `#### Eventos`: uno por renglón, en orden:
    - mouse: `click #boton` (o `click canvas 120 80`, o por el texto: `click button "Encender"`, que busca entre botones, enlaces, etiquetas y campos el que dice eso, por su texto, su valor o su `aria-label`; sirve cuando la pieza no tiene `id`), `doble`, `pasar`, `salir`, `mover`;
    - formularios: `escribir #nombre Ana`, `elegir #talle M`, `marcar #acepto`, `foco #x`, `enviar form`;
    - teclado: `tecla ArrowUp`, `apretar ArrowRight` y `soltar ArrowRight`;
    - reloj: `esperar 1000`, `cuadros 30`;
  - `#### Estado`: qué se revisa al final, un pedido por renglón:
    - de la página, como el inspector: `#cartel`, `li #`, `.farol @class`, `#nombre @value` y `@checked`, `estilo #f { color }`, `título`, `foco` (dónde quedó el foco: `input#nombre`, `button "Cerrar"` o `(ninguno)`);
    - de lo guardado: `cookie nombre`, `cookies`, `local clave` y `local`, `session clave`;
    - del dibujo: `lienzo` (lo que se dibujó en el último cuadro);
    - del resto: `pedidos` (los fetch al Puerto), `temporizadores` y `reloj`;
  - `#### Almacenamiento`: lo que ya está guardado al empezar (`local visitas = 1`, `session x = y`, `cookie nombre = Nima`).
  - `#### Archivos`: otros archivos que el código importa (`import { Vec2 } from './vec2.js'`): el nombre en un renglón y debajo su bloque ```` ```javascript ````. El alumno los ve en el tablero, pero no los cambia; los errores dicen en qué archivo y en qué línea.
  - **TypeScript** (D115, fase 5): lo mismo que JavaScript (consola, `#### Página`, `#### Eventos`, `#### Estado`…), con el código en bloques ```` ```typescript ````. Antes de ejecutar, el compilador revisa los tipos: si algo no encaja, el programa no corre y se explica cada error con su línea. Los módulos de `#### Archivos` se llaman `vec2.ts` y se importan igual, con `'./vec2.js'`.
  - `#### Compilador` (solo TypeScript, con cualquier texto, por ejemplo `sí`): la micro-misión **no ejecuta**; su «Salida esperada» son los errores de tipos, uno por renglón (`TS2322 en la línea 3`), o `Compila sin errores`. Sirve para «hacé que dé este error» o «arreglá los tipos sin cambiar lo que hace».
  - `#### tsconfig` (solo TypeScript): las «compilerOptions» de la micro-misión, en JSON (```` ```json ````), que se suman a las del Mirador; por ejemplo `{ "noUncheckedIndexedAccess": true }` o `{ "strictNullChecks": false }`. El alumno las ve en el tablero.
  - **React** (D132, `lenguaje: react`): lo mismo que TypeScript, con el código en bloques ```` ```tsx ```` (o ```` ```jsx ````, sin tipos). El código es el componente (`App.tsx`, con `export default`) y la caja lo monta en `<div id="root">`; sin `#### Página` alcanza. En `#### Archivos` van otras piezas (`Pieza.tsx`, `datos.ts`) y estilos (`estilos.css`, `App.module.css`; las clases de un `.module.css` quedan como `boton__App`). Suma:
    - `#### Ruta`: la dirección con la que arranca el enrutador (`/tienda/3`); los enrutadores del navegador pasan a ser de memoria;
    - React Native con **Expo Router** (D133): las pantallas son archivos de `app/`. En `#### Archivos` van con su carpeta (`app/_layout.tsx`, `app/isla/[nombre].tsx`, `app/(tabs)/index.tsx`, `app/+not-found.tsx`) y `#### Pantalla` dice cuál es el código del editor (`app/_layout.tsx`, `app/isla/[nombre].tsx`…); sin `#### Pantalla`, el código del editor es `app/index.tsx`. En el Estado, `ruta` y `pantallas` (la pila); con React Navigation (`@react-navigation/native-stack`), los nombres de las pantallas;
    - pruebas de React Native (R04): un código que importa `'@jest/globals'` (o `'vitest'`) es un archivo de pruebas, con `@testing-library/react-native` y el componente en `#### Archivos`; la salida son las ✓ y ✗;
    - eventos: `atrás` (o `atras`) e `ir /ruta`;
    - estado: `ruta` (dónde quedó), `componentes` (el árbol de piezas con sus props y estados) y `dibujos Pieza` (cuántas veces se dibujó esa pieza), y `avisos` (los avisos de React, como la `key` que falta en una lista, o `(ninguno)`);
    - estilos con Tailwind: un `.css` de `#### Archivos` que tiene `@import "tailwindcss"` se compila afuera de la caja con las clases que aparecen en los textos del código (como en HTML, D76).
  - En TypeScript, `#### Archivos` también acepta una biblioteca de JavaScript sin tipos (`brujula.js`, en un bloque ```` ```javascript ````) junto a su declaración (`brujula.d.ts`): el compilador lee el `.d.ts` y la caja ejecuta el `.js`.
  - **Node** (D142, `lenguaje: node`): el código, en bloques ```` ```javascript ````, es `index.js` y corre en el Node del navegador. La salida es la consola y, si hay pedidos, cada uno con lo que contestó el servidor (`→ GET /faroles` y `← 200 OK`). Suma:
    - `#### Pedidos`: lo que se le pide al servidor, en orden, en un bloque ```` ```http ```` (como los de REST Client, separados con `###`). Un renglón `# @cabeceras Location` encima del verbo muestra esas cabeceras de la respuesta;
    - `#### Archivo`: qué archivo escribe el alumno si no es `index.js` (`pedidos.http`, `package.json`, `rutas/faroles.js`). En ese caso, `index.js` va en `#### Archivos`. Un archivo de pruebas (`app.test.js`) corre solo: no lo necesita;
    - `#### Archivos`: los otros del proyecto, también `.html`, `.json`, `.sql`, `.txt`, `.xml`, `.env` y con carpetas;
    - el `### Código de ejemplo` con varios archivos (su nombre entre comillas invertidas y su bloque) corre entero: se enciende `index.js` con los demás, y se mandan los de `pedidos.http`;
    - verificar (y escribir las salidas con `--fill`) con `node scripts/node-micro/probar-curso.mjs cursos/node`.
  - El importador lo junta en un JSON (`App\Support\JsMission`). La salida esperada es la consola y, debajo, `── Estado ──` con el informe.
  - `#### Entrada` da las respuestas de `prompt` y `confirm`.
  - Las salidas esperadas se escriben con `node scripts/js-micro/probar.mjs cursos/javascript --fill` (también `cursos/typescript` y `cursos/react`), que corre cada solución en la misma caja (en Chrome) y avisa si el código inicial ya la resuelve. Nunca se escriben a mano.
- **Juegos con SDL3 (D126, curso `lenguaje: c` cuyo código inicial incluye `<SDL3/`):** el juego no imprime: lo comprueba el **robot de Arcadia**, que lo juega solo con un reloj de mentira (cada cuadro con VSync son 16,7 ms; `SDL_Delay` suma lo que pide sin esperar) y el azar fijo, así que da siempre lo mismo. El alumno ve **Jugar** (juega él) y **Comprobar** (juega el robot). Suma, en bloques ``` ```:
  - `#### Eventos`: uno por renglón, en orden (sin eventos, el juego corre 30 cuadros): `cuadros 30` (dejar pasar cuadros), `tecla W` (apretar y soltar), `apretar Arriba` / `soltar Arriba` (mantener), `mouse 100 200`, `clic 100 200`, `boton A` / `apretar boton A` / `soltar boton A` y `palanca izquierda|derecha|arriba|abajo|centro` (un joystick de prueba), `cerrar` (la cruz de la ventana). Las teclas: una letra o un número, `Arriba`, `Abajo`, `Izquierda`, `Derecha`, `Espacio`, `Enter`, `Escape`, o el nombre del navegador (`KeyW`, `ArrowUp`).
  - `#### Estado`: qué mira al final, un pedido por renglón: `ventana` (título y tamaño), `pixel 320 240` (su color, `#rrggbb`), `buscar #ffdc00` (el rectángulo donde está ese color: x, y, ancho y alto), `textos` (lo escrito con `SDL_RenderDebugText` en el último cuadro), `sonido` (si sonó algo) y `terminó` (si el juego terminó y qué devolvió).
  - La salida esperada es lo que imprimió el juego (`printf`, `SDL_Log`) y, debajo, `── Estado ──` con el informe. El importador junta los eventos y el Estado en `checks` (`App\Support\GameMission`).
  - El código inicial **compila** (sin `___`: se juega antes de tocarlo); lo que hay que cambiar se marca con un comentario `/* acá: … */` o con números para cambiar.
  - Las salidas esperadas se escriben con `node scripts/videojuegos/probar-curso.mjs cursos/videojuegos --fill`, que corre cada solución con el robot (en Chrome, con la plataforma local en el puerto 8123) y avisa si el código inicial ya la resuelve o no compila. Nunca se escriben a mano.
- **Gheco sugiere (pedido del docente, 2026-10-31):** se escribe para alguien que empieza solo, de 11 años en adelante.
  - **La primera vez que aparece algo** (una función, un símbolo, una idea), se explica entero, en frases cortas: qué es, para qué sirve, un ejemplo con lo que se ve al ejecutarlo y cómo se llama. Sin dar por sabida ninguna palabra técnica: si aparece «función», «variable» o «compilar», se dice qué es la primera vez.
  - **Las veces siguientes**, alcanza un recordatorio corto («`\n` baja de línea, como antes»).
  - Lo que se ve en pantalla y lo que solo marca algo se distingue: «las comillas no se ven, solo marcan dónde empieza y dónde termina el texto».
  - No resuelve el desafío: explica con otro ejemplo, no con la respuesta.

  Modelo (C, la primera micro-misión): «En C hay una función que se llama `printf()`. Sirve para mostrar texto en la consola. El texto va entre comillas dobles: `printf("Hola");` muestra **Hola** (las comillas no se ven, solo marcan dónde empieza y dónde termina). Si al final ponés `\n`, el cursor baja a la línea siguiente, como un Enter. `\n` es una **secuencia de escape**: sirven para mostrar mensajes en varias líneas.»
- **Orden:** se juegan en orden; cada una se habilita al superar la anterior. En la Clase 0 de prueba (D71) también se juegan y quedan los premios.

## 6 ter. Micro-misión de inglés (D106)

En un curso con `lenguaje: english` no hay código ni salida: la micro-misión lleva `#### Inglés` (la historia), `#### Español` (la traducción), `#### Palabras` («window = ventana», una por renglón), `#### Gheco sugiere` y `#### Ejercicio`, que se escribe en líneas simples (`tipo:`, `consigna:`, `banco:`, `opciones:`, `hablar:` y un ítem por renglón con «- »). El formato completo, con ejemplos, está en [INGLES.md](INGLES.md) § 6. En el meta, `imagen: html/R00-N01-P1` toma la escena de otro curso. Los nodos de un curso de inglés no llevan prácticas: se completan con sus micro-misiones.

## 7. Qué revisa el importador

- **Errores** (no se guarda nada): un nodo publicado **sin ninguna práctica obligatoria** (todo nodo necesita al menos una; si no está listo, `publicado: no`); falta `slug`, `titulo` o `lenguaje`; no hay exactamente un raíz; IDs repetidos; `padre` o `requiere` que no existen; ciclos (por padre o por requisitos); rama inexistente; valores desconocidos en `tipo`, `entrega` o `entorno`; bloques de código sin cerrar; un nodo que pasa de raíz a otro tipo.
- **Avisos**: secciones o claves desconocidas; obligatorias sin criterio; jefes sin insignia; obligatorias que cambian de tipo con entregas de alumnos; **economía**: si las obligatorias de un nodo pagan menos de lo que cuesta un hijo (en la moneda del curso).

## Anexo por lenguaje

| Lenguaje | Se ejecuta en el navegador | Prácticas |
|---|---|---|
| **Python** | Sí (Pyodide, programas de consola, corte a los 5 s) | `entorno: navegador` para consola; `local` + `entrega: archivo` para pygame, Tkinter, hardware, archivos del disco, red o paquetes externos (numpy, pandas) |
| C, C++, Java, PHP, SQL, Arduino, otros | No (por ahora) | El ejemplo se muestra y se copia, no se ejecuta (el editor colorea C, C++, Arduino, Java y PHP). Las prácticas van `entorno: local` con `entrega: codigo` (pegar el código) o `archivo` (programas de varios archivos, SDL, Qt, sketches de Arduino: `.zip`). La *Entrada de ejemplo* y la *Salida esperada* sirven igual: el alumno compara en su compu, y el súper test compila con `gcc -std=c11` / `g++ -std=c++20` (o corre `java Main.java` / `php8.3 main.php`) y las verifica |
| JavaScript / TypeScript | No (por ahora; es posible a futuro) | Igual que el anterior |

Detalles del ejecutor de Python (para escribir salidas esperadas que coincidan):

- La salida es la misma que en la terminal con la entrada redirigida: el texto de `input("Nivel: ")` queda en la misma línea que lo que se muestra después, y lo que se "tipea" **no** aparece.
- `if __name__ == "__main__":` funciona, y también `asyncio.run(...)`.
- Los archivos que escribe el programa viven en una memoria temporal: se pueden crear y leer durante la ejecución (conviene borrarlos al final para que cada ejecución arranque igual).
- Las salidas esperadas se comparan tal cual (se respetan los tabuladores); la forma segura de obtenerlas es ejecutar la solución de referencia en una terminal.

Para C y C++ vale lo mismo: la salida esperada es la de la terminal con la entrada redirigida (`./programa < entrada.txt`). Lo que tiene que ser igual en cualquier compu va por la salida estándar; lo que cambia (tiempos medidos) va por `std::cerr`. Con `<random>`, la salida esperada es la de `g++` en Linux: `std::mt19937` es igual en todos lados, pero las distribuciones pueden dar otros números con `clang`.
