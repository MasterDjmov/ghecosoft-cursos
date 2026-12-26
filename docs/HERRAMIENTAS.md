# Herramientas (D120)

Lugares para practicar lo que se quiera sin instalar nada. Es práctica personal: no cuenta para el curso y no guarda nada en el servidor.

## Qué hay

| En el menú | Cómo corre | Se habilita con |
|---|---|---|
| Practicar Python, C, C++, C#, PHP, HTML y CSS | En el navegador, con los mismos ejecutores de los cursos | El abono vigente de un curso de ese lenguaje |
| Practicar SQL | SQLite en el navegador, con la base vacía en cada ejecución | El abono vigente de un curso de PHP o de Java (los que usan SQL) |
| Practicar Java | En la compu del alumno, con el Ejecutor de Java abierto | El abono vigente de un curso de Java |
| Practicar JavaScript y TypeScript (la caja de la Feria) y Ensamblador 8086 (el Gólem) | En el navegador, como antes | Sus reglas de siempre (`useJsTool`, `useAsmTool`) |
| Practicar React (el Taller de Vex, D132) | En la caja de la Feria, con React, Zustand y React Router; 7 ejemplos | El abono vigente de un curso de React (`useReactTool`); el de JavaScript no alcanza |
| Practicar Ensamblador 32/64 (la Forja, D139) | En el navegador: nuestro fasm, la CPU de 32 y de 64 bits y un Linux o un Windows de mentira (con la MessageBox), con el tablero de Nova; 8 ejemplos | El abono vigente de un curso de Ensamblador x86 (`useX86Tool`); el del 8086 no alcanza |
| Practicar Git (la Encuadernadora, D143) | En el navegador: un Git propio, con archivos, la compu de Ada y un GitHub de mentira, y los tres lugares y el árbol de commits al lado; 4 puntos de partida. No se guarda en Mis prácticas: se recuerda en el navegador | Cualquier abono vigente, con el curso de Git publicado (`useGitTool`) |
| Practicar Node y Express (la Central, D142) | En la caja de JavaScript: un proyecto de varios archivos con su servidor, los pedidos `.http` o armados a mano, y la base a la vista; 5 ejemplos. Se guarda en Mis prácticas como un solo texto (`===== archivo =====`) | El abono vigente de un curso de Node (`useNodeTool`); el staff, siempre |
| Calculadora, Tabla ASCII y Códigos HTTP y errores (D147) | En el navegador, sin guardar nada en el servidor | Todos los que iniciaron sesión, con o sin abono |
| Ejecutor de Java | Es la página para instalarlo | Quien cursa o pidió un curso de Java, aunque el abono no esté vigente (D85) |

El administrador y el docente las tienen todas. Se calcula en cada request; con el abono vencido se cierra la herramienta y sale del menú. La Clase 0 no las habilita.

## Qué hace cada página

- **Tarjeta del menú:** `<x-tools-card>`, con lo que da `App\Support\PracticeTools::menu()`. Todo lo que es para practicar va bajo el título «Practicar» y se nombra por su lenguaje; el nombre de la historia queda solo en el título de su página (2026-12-26). Una herramienta nueva sigue esa regla: `label` es «Practicar X» y `short`, el nombre corto que entra en el menú.
- **Editor:** `<x-code-runner>` con `keep` y `autocomplete`. Solo en las Herramientas: en las clases y las micro-misiones no hay sugerencias, porque ahí se aprende a escribir las palabras.
- **Lo escrito:** queda en el `localStorage` de ese navegador, por usuario y por lenguaje. «Restaurar» vuelve al ejemplo.
- **Sugerencias:** `resources/js/editor/completions.js`. Son palabras del lenguaje, estructuras que se completan con Tab y las palabras que ya están en el programa. **No entienden el código:** no saben los métodos de una variable ni marcan errores.
- **Ventanas flotantes:** `resources/js/tool-window.js`. Se mueven, cambian de tamaño, se achican y quedan por encima de la página (tocar una la trae adelante). Siguen corriendo mientras se navega, porque viven fuera del `<body>` que reemplaza `wire:navigate`, y se recuerdan al recargar. Puede haber una por herramienta a la vez. En el celular ocupan toda la pantalla, no se arrastran y las achicadas se apilan abajo.

## Calculadora, Tabla ASCII y Códigos HTTP

Son de consulta y para todos (`PracticeTools::utilities()`). En el menú, un clic abre su ventana o trae la que estaba; el **+** abre otra, hasta 3 de cada una (`limit`), por ejemplo para llevar sumas parciales. Solo se cierran con la cruz: no tienen «Abrir como página» y Esc no las cierra. Cada ventana recuerda lo suyo en el navegador (`tool-instance:usuario:ventana`) y lo olvida al cerrarse. También se abren como página, con Ctrl + clic o desde el enlace directo.

- **Calculadora** (`resources/js/tools/calculator.js`, la cuenta en `calculator-core.js`): analizador propio, nunca `eval`. Simple: `+ − × ÷ mod % √ x² π`, paréntesis y lo hecho arriba. Programador: enteros exactos de 8 a 64 bits; escribe en HEX, DEC, OCT o BIN y muestra las cuatro, con signo y el carácter; bits que se tocan; `AND OR XOR NOT << >>` (escriben su símbolo, el de C) y complemento a dos. La cuenta se hace sin tope y se recorta al final, como un registro, y avisa si no entró.
- **Tabla** (`resources/js/tools/ascii.js`, los datos en `ascii-data.js`): ASCII de 0 a 127, Windows 850, Linux y Unicode, y DOS 437. Copia el símbolo, DEC, HEX, OCT, BIN, código, HTML o UTF-8. Los de control se copian como código (`\n`) o en hexa (`0x1B`). Busca en todas por carácter, número, `0x41`, `41h`, `U+00F1` o nombre. Unicode muestra los grupos útiles para programar; otro carácter se encuentra por su código o pegándolo.

**Qué tabla usar.** Depende del lenguaje además del sistema; la guía está en cada pestaña. Probado: Python, Java, JavaScript, C#, PHP y C en Linux con sus programas reales; Python, C, C++, C#, PHP, JavaScript y el Gólem en los ejecutores de la plataforma (el Gólem usa la 437 y C y C++ se comportan como en Linux, con UTF-8). **Falta probar la 850 en una consola real de Windows.**

- **Códigos HTTP y errores** (D147, 2026-12-21, pedido del docente mientras daba Express: «no recuerdo bien todos los errores que vimos»; hasta 2 ventanas). Dos solapas:
  - **Códigos HTTP** (`resources/js/tools/http.js`, los datos en `http-data.js`): los 21 que conviene conocer, de 200 a 504, agrupados (2xx salió bien, 3xx en otro lado, 4xx culpa de quien pide, 5xx del servidor). Cada uno dice qué quiere decir, cuándo se usa y, si se manda a mano, el ejemplo para copiar en Express o en PHP (con la forma de Laravel), y en qué nodo del curso de Node aparece. Abajo, «Las dudas de siempre» (¿401 o 403?, ¿400 o 422?, ¿404 o 200 con `[]`?, `fetch` y `respuesta.ok`…). Se busca por número (`404`, `4xx`) o por palabra, sin acentos. Sirve para Node, PHP, JavaScript y React.
  - **Errores que viste** (`App\Support\CommonErrors`): los «Errores habituales» (`nodes.common_errors`) de los nodos que el alumno ya abrió (`node_unlocks`), uno por nodo, con el enlace al nodo y un elegidor de curso; nunca los de un nodo cerrado, tampoco los de la Clase 0 de prueba. El staff ve los de todos. Se dibujan en el servidor con `Narrative::render`; la búsqueda filtra en el navegador y abre los que coinciden.
  - **Desde La Central y las micro-misiones de Node:** el botón **Códigos** de la barra del tablero (`<x-node-board>`) la abre con `?curso=node`. Para eso, `tool-window.js` ahora pasa a la ventana lo que va después del `?` del botón (solo letras, números y `=&-_`). Adentro de una ventana, el botón abre una pestaña.

Pruebas: `node scripts/herramientas/probar.mjs` (la cuenta y las tablas) y `node scripts/herramientas/probar-ventanas.mjs` (las ventanas en Chrome, con la plataforma local en el puerto 8123) y `node scripts/herramientas/probar-http.mjs` (Códigos HTTP y errores desde La Central, como admin).

## Sumar un lenguaje

Si el lenguaje ya corre en `<x-code-runner>`, alcanza con agregarlo a `PracticeTools::TOOLS` (con su ejemplo, sus avisos y los cursos que lo habilitan) y a `LISTS` en `completions.js`.

## Bajar y Mis prácticas (D124, 2026-11-22)

Pedido del docente: dando clase con Practicar no tenía cómo bajar el archivo que usaba, y quiere que el alumno pueda guardar lo que practica, retomarlo y consultarlo.

- **En qué herramientas**: todos los Practicar, el **Gólem 8086** y **la caja de la Feria** (cada ejemplo; la guardada de la caja lleva también el HTML de su página, `saved_practices.page`, y se abre sola, sin los ejemplos). La lógica es una sola: `Concerns\SavesPractices` (+ los parciales `student/partials/saved-*`); una herramienta nueva la usa diciendo qué lenguajes guarda.
- **Bajar**: botón en la barra del editor (`<x-code-runner download>`): el código que se ve, como archivo (`practica.php`, `practica.asm`, `feria.js`, o el nombre de la práctica guardada). Se arma en el navegador.
- **Guardar**: en Practicar, «Guardar» lo deja en **Mis prácticas** (tabla `saved_practices`: lenguaje, nombre, código y entrada) con un nombre que se cambia arriba. Abierta una guardada (`?practica=id`), «Guardar» la actualiza (un punto ámbar avisa los cambios sin guardar), «Copia» guarda otra aparte, y se abre con lo guardado, no con lo que quedó en el navegador. Hasta 200 por persona y 100.000 caracteres cada una.
- **Mis prácticas** (*Herramientas → Mis prácticas*, `SavedPractices`): la lista, con búsqueda y lenguaje, para abrir, bajar o borrar; marca «el profe te respondió». Abrirlas para seguirlas, cambiarlas y borrarlas es solo de su dueño, **ni el administrador** (`SavedPracticePolicy`; `Gate::before` las exceptúa); **leerlas** también pueden el administrador y el docente de sus comisiones (D128, abajo). Para abrir una hace falta poder usar esa herramienta (el abono de un curso de ese lenguaje); bajarla y borrarla, siempre.
- **Preguntale al profe**: desde una práctica guardada, como en las micro-misiones (el mensaje lleva el código y la salida). El hilo va en `practice_messages.saved_practice_id`; lo ven el administrador y **cualquier docente que tenga al alumno en una comisión** (no es de un curso), y les avisa a todos ellos (`PlatformNotification::toStaffOf`). En *Admin → Mensajes* sale con la etiqueta «mi práctica» y su código con «Ejecutar», sin consigna ni solución. Escribir pide el abono vigente de algún curso; leer, no.
- Se borran al reiniciar la cuenta (`StudentAccounts::RESET`); reiniciar un curso no las toca.
- **D128 (2026-11-30, pedido del docente: «ver sus Mis prácticas para ver cómo avanza»)**: en la ficha del alumno (*Admin → Alumnos → Ver la ficha completa*, sección **Sus prácticas**, `#practicas`; en la fila desplegada de *Alumnos*, el botón «Sus prácticas (N)») el administrador y el docente que lo tiene en alguna comisión ven la lista (nombre, lenguaje, cuándo la cambió, si tiene consulta), leen el código y la entrada y bajan el archivo. Solo lectura: no la abren en la herramienta ni la cambian (`SavedPracticePolicy::review`). El alumno lo sabe: Mis prácticas dice «Tu profe también puede leerlas».

## Para más adelante

- **Sugerencias que entiendan el código** (por ejemplo, los métodos de una variable). Para C# se podría usar Roslyn, que ya corre en el navegador; para Python, Jedi con Pyodide. Cada lenguaje es un trabajo aparte.
- **Varios archivos por programa**. Bajar el archivo ya está (D124).
