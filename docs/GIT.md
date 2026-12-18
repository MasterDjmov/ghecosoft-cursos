# Git y GitHub (D143) — aprobado; fases 0, 1 y 2 hechas, a probar

Pedido del docente (2026-12-16): **Git, como curso corto o Senda, porque les sirve a todos, no solo a los de la UTN**. Hoy no hay nada de Git en ningún curso.

## 1. Curso corto, no Senda

**Recomiendo un curso corto y aparte.** Una Senda vive adentro de un curso: si va en React, el de C o el de Python no la ve. Como curso, la hace cualquiera, sin saber programar y sin requisitos. Son **11 nodos y unas 55 micro-misiones**.

**Recomiendo también que sea gratis para quien tenga cualquier abono vigente**: ayuda a todos los demás cursos. Hoy eso no existe (cada curso tiene su abono), así que habría que sumarlo con su Policy y su test.

## 2. Cómo se practica sin instalar nada

Una **terminal de mentira** en el navegador, con un Git propio, en memoria. El alumno escribe los comandos de verdad y al lado ve tres cosas, que son lo que más cuesta imaginar:

1. **Los tres lugares:** la carpeta, la mesa de preparación (`git add`) y la historia (`git commit`), con los archivos que pasan de uno a otro.
2. **El árbol de commits**, con las ramas y `HEAD` moviéndose.
3. **El remoto**, con una compañera que también sube cambios.

| | |
|---|---|
| **Comandos** | `init`, `status`, `add`, `commit`, `log`, `diff`, `restore`, `reset`, `revert`, `branch`, `switch`, `merge`, `rebase`, `stash`, `tag`, `clone`, `remote`, `fetch`, `pull`, `push`, `.gitignore`, `format-patch` y `am`; también `checkout`, que aparece en todos lados |
| **Archivos** | un editor al lado, y los comandos mínimos de la terminal (`ls`, `cat`, `mkdir`, `cd`) |
| **Cómo se comprueba** | el estado final: en qué rama estás, qué commits hay, qué dice un archivo, si quedó algo sin guardar. No importa **cómo** llegaste |
| **Los mensajes** | los de Git, en inglés como en la compu, con la explicación al lado |

**Por qué uno propio:** la biblioteca de Git para JavaScript que existe (`isomorphic-git`) no trae todo lo que hay que enseñar, y lo que más vale es el dibujo. El emulador del 8086 mostró que este camino funciona. Para saber que no enseña mentiras, se compara cada comando con el Git de verdad, como se hizo con el ensamblador.

## 3. El temario

| Rama | Nodos | Qué se ve |
|---|---|---|
| **R00 · Clase 0** | 1 | para qué sirve, tu primer commit. Requisitos: instalar Git en Windows y Linux, `git config`, una cuenta de GitHub |
| **R01 · Guardar** | 4 + jefe | los tres lugares, ver qué cambió, volver atrás sin miedo, `.gitignore` y **qué no se sube nunca** (claves, `.env`), ramas, `merge` y conflictos |
| **R02 · Entre varios** | 4 + jefe | `clone`, `push` y `pull`; **el push rechazado**; `fork` y *pull request*; los **tres flujos** (centralizado, administrador de integración, dictador y tenientes); parches |

El jefe de R01 es un conflicto enredado; el de R02, un repositorio donde cuatro personas subieron cosas al mismo tiempo. Los temas en negrita los toma la cátedra de Programación IV.

**En la compu, de verdad:** cada rama termina con un encargo corto que se hace con Git instalado y se sube a GitHub. El alumno entrega el enlace, y lo corregís vos.

## 4. La historia (dos caminos)

1. **La Encuadernadora (recomendada).** En los sótanos de la biblioteca del Mundo del Código, **Colofón**, un tejón encuadernador, cose las páginas de todos los libros del mundo. Cada commit es una página cosida; una rama, un cuaderno aparte; un conflicto, dos manos que escribieron el mismo renglón. El jefe es **la Polilla del Olvido**, que se come lo que no se cosió. El héroe es **el propio alumno** (Alfa), sin protagonista nuevo: es un curso para todos y no hace falta saber de otro.
2. **Un paseo con los héroes.** Cada nodo visita una región y ayuda a un héroe conocido a no perder su trabajo. Es lindo para quien ya hizo otros cursos, y confuso para quien recién llega.

## 5. Las fases

| Fase | Qué |
|---|---|
| **0** | el Git de la caja y sus dibujos, en *Herramientas* («La Encuadernadora»), comparado con el Git de verdad |
| **1** | R00 y R01 |
| **2** | R02, con la compañera que sube cambios |
| **3** | imágenes, enciclopedia, mapa, simulación |

## 6. Lo que se decidió (docente, 2026-12-16)

1. **Curso corto y aparte**, no una Senda.
2. **Gratis con cualquier abono vigente.** Hecho: `courses.included_with_any` (*Admin → Cursos → Datos*, o `incluido_con_cualquier_abono: si` en el `# CURSO`). `TreeAccess::activeSubscription` y `paidUntil` toman el abono de cualquier curso, el que termine más tarde; el curso no se pide ni se renueva (`EnrollmentRequester` lo rechaza) y la ficha lo explica. Al vencer todos los abonos, queda para repasar, como los demás. Al revés no vale: un abono del curso de Git no abre otros.
3. **La historia de la Encuadernadora** (la recomendada, sin objeciones).
4. **Git antes que Node.**

## 7. La fase 0 (hecha, a probar)

*Herramientas → La Encuadernadora* (`GitTool`, `<x-git-board>`): la terminal a la izquierda y, al lado, los tres lugares, el árbol de commits y el GitHub de mentira. Cuatro puntos de partida: desde cero, con historia, dos ramas que chocan, y con Ada (un botón la hace subir algo, y también te podés sentar en su compu). Lo hecho se recuerda en el navegador como la lista de comandos, y al volver se repite. Mientras el curso no esté publicado, la ve solo el staff; después, cualquier alumno con un abono vigente (`CoursePolicy::useGitTool`).

| Archivo | Qué tiene |
|---|---|
| `resources/js/runners/git/repo.js` | los objetos con su SHA-1 de verdad, las ramas, el recorrido de la historia |
| `commands.js` | los comandos, con los mensajes de git 2.43 |
| `diff.js`, `graph.js`, `ignore.js` | las diferencias y el merge de tres lados, `log --graph`, `.gitignore` |
| `index.js` | el mundo: las computadoras, la terminal (`ls`, `cd`, `cat`, `nano`…), el reloj fijo y los remotos |
| `view.js` | lo que se dibuja: los tres lugares, el árbol, los colores |

**Contra el Git de verdad:** `node scripts/git-micro/probar-motor.mjs` corre 18 guiones (`guiones.txt`) acá y en el Git instalado, con las mismas fechas, y compara lo que imprime cada comando, los hashes, la mesa y los archivos. `node scripts/git-micro/probar-tablero.mjs` prueba la herramienta en Chrome.

**Lo que no está:** `add -p`, el rebase interactivo (`-i`), submódulos, `bisect`, `worktree`, y reconocer un archivo que cambió de nombre **y** de contenido a la vez (Git lo adivina por parecido; acá se ve como uno borrado y otro nuevo). Git pone colores y `push` muestra además el progreso.

## 8. La fase 1 (hecha, a probar): la Clase 0 y R01

[cursos/git/](../cursos/git/): 6 nodos y 31 micro-misiones; la historia, en [historias/git.md](historias/git.md). Es un curso que se comprueba solo, como Ensamblador: sin prácticas para entregar ni monedas del curso, y cada nodo abre el siguiente gratis.

**Cómo es una micro-misión** (el formato, en [FORMATO-CURSO.md](FORMATO-CURSO.md)):
- arranca con lo que ya pasó (`#### Código inicial`), corrido y sin mostrar;
- abajo de la terminal, **«Cómo tiene que quedar»**: una lista que **se tilda sola** con cada comando. Al completarse, la micro-misión se supera sin tocar nada;
- *Comprobar* dice qué falta, cuenta como intento y habilita *Necesito ayuda*, que muestra los comandos de la solución de a uno;
- mira el **resultado, no el camino**: sirve igual `git commit -am` que `add` y `commit`;
- lo escrito se recuerda al recargar, y *Empezar de nuevo* vuelve al principio.

El ejemplo de cada nodo se corre solo en una terminal donde se puede seguir probando.

**El encargo en la compu** quedó como texto en el jefe (R01-N05, «En tu compu»), sin entrega: como curso que se comprueba solo, no hay nada para corregir. La cuenta de GitHub y el enlace llegan con R02.

**Las consultas:** un alumno entra con el abono de otro curso, así que en este no tiene comisión. Sus mensajes los ve **el administrador**.

| Verificación | Resultado |
|---|---|
| `node scripts/git-micro/probar-curso.mjs cursos/git --guiones` | las 31 soluciones llegan al estado pedido, y ninguna viene resuelta |
| `GUIONES=/tmp/guiones-curso-git.txt node scripts/git-micro/probar-motor.mjs` | las soluciones y los ejemplos dan lo mismo que en el Git instalado, hasta los hashes |
| `NODE_URL=… node scripts/git-micro/probar-nodo.mjs R01-N04` | la micro-misión en Chrome, también en el ancho de un celular |
| `tests/Feature/Student/GitCourseTest.php` | se importa, se cursa con el abono de otro curso y la ayuda funciona |

Esta comparación encontró dos diferencias con el Git de verdad, ya corregidas: al cerrar un merge con `--no-edit`, el mensaje conserva los renglones `# Conflicts`, y `git log` muestra los tabuladores como espacios.

## 9. La fase 2 (hecha, a probar): R02, Entre varios

5 nodos y 26 micro-misiones más: el curso queda completo en **11 nodos y 57 micro-misiones**.

| Nodo | Qué se ve |
|---|---|
| R02-N01 | remoto, `push`, `clone`, `fetch`, `pull`; los Requisitos: la cuenta de GitHub y cómo iniciar sesión en Windows y en Linux |
| R02-N02 | **el push rechazado**, los tres pasos, conflicto al traer, `--rebase`, y por qué no `--force` |
| R02-N03 | **fork y pull request**: proponer, corregir lo que piden, ponerse al día con `upstream`, y revisar el de otro |
| R02-N04 | **los tres flujos** (centralizado, administrador de integración, dictador y tenientes) y **los parches** (`format-patch`, `am`) |
| R02-N05 | el jefe, el Nudo Ciego: cinco líos de un equipo en el mismo día, publicar `v2` y el encargo con el GitHub de verdad |

Cubre lo que toma la cátedra de Programación IV en «Git en entornos distribuidos».

**El GitHub de mentira** (`runners/git/github.js`, pestaña *GitHub* del tablero) tiene los botones de la página, con el mismo nombre: **Fork**, **Compare & pull request** y **Merge pull request**. Un repositorio puede estar cerrado: quien no es el dueño recibe el *403*. Un botón más puede hacer lo que hace otra persona (*Ada acepta tu pull request*). Todo queda escrito en la terminal y se recuerda al recargar.

El probador hace lo mismo en el Git instalado, con repositorios de verdad en una carpeta: los merges de los *pull requests* y los parches dan los mismos hashes. Encontró dos diferencias más, corregidas: `origin/HEAD` no acompañaba a `origin/main`, y `git fetch --all` no decía de dónde traía.

**En FullCursos** (2026-12-16): el capítulo `32-Git` es el resumen para dar clases en la compu, con el Git de verdad: 12 prácticas con el mismo orden, la misma historia y el repaso del parcial. Si cambia un tema acá, revisarlo también allá.

## 10. Antes de activarlo

El curso se sube con `scripts/deploy.sh --cursos` como **Próximamente** y sin publicar. **No se activa hasta tener las escenas** (docente, 2026-12-16). Al activarlo, además de publicarlo en *Admin → Cursos*, hay que pasar `proximamente` a `no` en `cursos/git/00-curso.md`: si no, la próxima importación lo vuelve a poner en Próximamente.

## 11. Lo que falta

Los pedidos de imágenes, listos para Stitch, están en [escenas-git.md](escenas-git.md). Lista de [ALTA-DE-CURSOS-Y-PERSONAJES.md](ALTA-DE-CURSOS-Y-PERSONAJES.md):

| Qué | Cuándo |
|---|---|
| Imágenes: Colofón, la Polilla y el Nudo Ciego, logo, puntada y las 57 escenas | **hecho (2026-12-17)**: el curso ya se puede activar con el OK del docente |
| Ítems con imagen (los 10, en `cursos/git/items/`), el fondo de la Encuadernadora (`marca/mundo_colofon.webp`) y el medallón de Colofón | **hecho (2026-12-18)**, con Stitch |
| Portal en Mis Crónicas, afiche, alcance en PDF | fase 3 |
| ~~Súper test~~ | **hecho** (2026-12-16): los cinco alumnos terminan los 11 nodos y pasan los 9 controles. El simulador aprendió a pagar el abono de otro curso cuando el que se prueba viene incluido |
| Su temporada en las Crónicas en Inglés | cuando le toque |
