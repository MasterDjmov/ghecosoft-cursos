# D131 · Las misiones del bot (idea, a revisar, sin programar)

Pedido del docente (2026-12-04): sumarle al narrativo **una parte gráfica simple**, en la línea de 8-bitBot, pero propia, con
la interfaz que pulió en Stitch («BotCode IDE»). Material de referencia, fuera del proyecto:
`/home/djmov/Programas/LaRiojaClick-Aprende/publicidad/logos cursos/idea dic/`.

| Archivo | Qué es |
|---|---|
| `4` a `14.png`, `enviar.mp4` | Capturas y video de 8-bitBot: tablero isométrico, lista de instrucciones, robot-monitor que explica con globos, mapa de capítulos, selección de nivel, estrellas por vueltas e instrucciones |
| `botcode_ide_modo_c_digo.html` | La interfaz propia: escenario a la izquierda, editor a la derecha, comandos y estructuras para tocar, pestañas Bloques / Puente / Código y Python / JS / C# |
| `botcode_ide_error_en_ejecuci_n.html` | Error en una línea, con la vuelta del bucle, «Ver en Puente» e «Insertar giro» |
| `botcode_ide_nivel_completado.html` | Tres estrellas, líneas usadas, energía, equivalencia en bloques y la comparación con una solución más corta |
| `botcode_ide_tablet.html` | La misma pantalla para tableta: escenario arriba, editor abajo |

## 1. Qué es

Niveles chicos y fijos: un mosaico isométrico, el bot de ese curso, una meta («Estacioná el bot en la casilla P») y un
tope de líneas y de energía. El alumno escribe el programa con los comandos del bot, lo ejecuta y lo ve moverse paso a paso,
con la línea que se está ejecutando marcada. Gana de una a tres estrellas.

**Es lo mismo que D122 (NANOBOT.md), pero más simple:** sin niebla, sin monstruos, sin azar y sin expediciones. Podría ser
la puerta de entrada al nanobot (los tutoriales y el Patio de § 3 bis) y usar sus imágenes: bot en 8 direcciones y
mosaicos por mundo, ya probados en la fase 0.

## 2. Lo que se puede

| Pieza | Cómo | Dificultad |
|---|---|---|
| La pantalla de Stitch (escenario, editor, comandos, condiciones de victoria, barra de arriba) | Blade + el CodeMirror que ya tenemos; la versión tableta, con el mismo HTML | Baja |
| **Código en Python, JavaScript y C#** | Corre en el navegador, con los ejecutores de hoy. El bot es una biblioteca chica en cada lenguaje (`bot.avanzar()`, `bot.girar_izq()`, `bot.hay_pared()`…) | Media |
| Sensores (`if bot.hay_pared():`) | Como el nivel es fijo y se conoce entero, el simulador va **adentro** del ejecutor y contesta en el momento: una sola corrida, sin el problema de «correr varias veces» de D122 § 3 | Media |
| Marcar la línea que se ejecuta y la vuelta del bucle | Cada comando anota de qué línea lo llamaron: en Python con el marco que lo llama, en C# con `[CallerLineNumber]` y en JS con la instrumentación de acorn que ya existe | Media |
| ⏮ ▶ ⏭ ⏹ y 1.0x | El programa corre entero primero y sale una lista de pasos; la animación es solo recorrer esa lista. Paso atrás y velocidad salen gratis | Baja |
| Error con su línea y explicación («chocó contra el tocón en la vuelta 2») | El simulador sabe qué pasó en cada paso | Baja |
| Pantalla de nivel completado, estrellas, líneas y energía | Se calcula al terminar | Baja |
| «Con bucle optimizado»: la solución más corta | Solo **después** de ganar, como las Referencias (D127). Nunca antes: es una solución del docente | Baja |
| Mapa de capítulos y niveles con estrellas | Ya tenemos el mapa de cada mundo con sus puntos | Baja |
| Gheco como el robot que explica, con globos y una zona resaltada | Mismo papel que el monitor de 8-bitBot, con nuestro personaje. Se apoya en «Necesito ayuda» (D123) | Baja |
| Modo **Bloques** para los más chicos | Lista de casilleros numerados donde se arrastran comandos, como 8-bitBot. Blockly (Apache 2.0) es la otra opción, más pesada | Media |
| **Puente**: bloques al lado del código equivalente | Ver § 3 | Media |
| Validar en el servidor | El navegador manda la lista de pasos y el código; el servidor **repite los pasos** sobre el nivel y comprueba la meta y las líneas. Nunca ejecuta código | Baja |
| Premios | Solo de juego (oro, XP, ítems), por `Ledger` e `Inventory`. Nunca monedas del curso ni aperturas, como las micro-misiones | Baja |

## 3. Lo que no, o no como está en Stitch

| Pieza | Por qué | Qué propongo |
|---|---|---|
| **Pasar cualquier código de un lenguaje a otro** (las pestañas Python / JS / C# sobre el mismo programa) | No hay traductor general; un `for` con `range` o una lista no tienen equivalente directo seguro | Si el programa salió de Bloques, se genera en los tres lenguajes. Si el alumno lo escribió a mano, cambiar de lenguaje arranca de la plantilla del nivel en ese lenguaje. Las pestañas de la comparación final sí andan: la solución se guarda en cada lenguaje |
| **De código a bloques** | Solo para un subconjunto muy chico (comandos, `for` con número, `if` con sensor) | Puente va en un solo sentido: bloques → código. El código escrito no vuelve a bloques |
| «Insertar giro»: un arreglo automático | No se puede adivinar el arreglo en general | Para los errores comunes del nivel, un arreglo escrito por nivel. En los demás, la ayuda de siempre (D123) |
| **3D de verdad** como 8-bitBot (raylib, cámara que gira, luces, dioramas con mucho detalle) | Mucho trabajo de arte y de motor para la plataforma, y pesado para las compus de los alumnos | Isométrico en 2D (casillas y bot en 8 direcciones, como el prototipo de D122), con la cámara fija y zoom. Si después se quiere 3D, Three.js con modelos CC0 (Kenney), como fase aparte |
| **Java, PHP, C y C++** desde el primer día | Java no corre en el navegador (salvo con el ejecutor local); C, C++ y PHP sí, pero compilar en cada intento es lento | Python, JS y C#, como pide la pantalla de Stitch. Los otros, después y uno a la vez |
| **Copiar 8-bitBot** | No se puede ni conviene: su robot-monitor, sus niveles, sus nombres («Bot One») y su arte son de ellos | Inspiración en la mecánica (que es de un género), con todo lo demás nuestro: los bots de D122, Gheco, nuestros mundos y nuestras escenas |
| La interfaz de Stitch tal cual | Usa Tailwind por CDN y las imágenes de Google: no cargan en la plataforma | Rehacerla con nuestro Tailwind y los tokens de [IDENTIDAD-VISUAL.md](IDENTIDAD-VISUAL.md), guardando su disposición |

## 4. Preguntas para decidir

1. ¿Es la entrada al nanobot (D122) o una cosa aparte? Recomiendo la entrada: mismo bot, mismos mosaicos, y lo más caro
   de D122 (exploración, peleas, el servidor por salto) queda para después.
2. ¿Dónde vive? Como «Misiones del bot» en cada mundo, o como un curso aparte con Bloques para chicos (podría ir antes de
   Python, o junto a Inglés Primaria).
3. ¿Bloques con casilleros, como 8-bitBot, o con Blockly? Recomiendo casilleros: es lo «simple» que gusta.
4. ¿Las estrellas premian menos líneas, menos energía o las dos? 8-bitBot usa vueltas e instrucciones.
5. ¿Qué lenguaje primero? Recomiendo Python, con Serphira, en el Valle.

## 5. Fases (si se aprueba)

| Fase | Qué incluye |
|---|---|
| 0. Prototipo | Una página aparte con 3 niveles en Python: la pantalla de Stitch rehecha, el simulador adentro de Pyodide, la línea marcada, ⏮ ▶ ⏭, el error y la pantalla de completado. Arte: los mosaicos y la Serphira de la fase 0 de D122 |
| 1. Bloques y Puente | Casilleros, la generación a Python, JS y C#, y la vista Puente |
| 2. En la plataforma | Mapa de niveles, estrellas, premios de juego, validación en el servidor, Gheco guiando |
| 3. Prueba con alumnos | Se frena acá |
| 4. Más lenguajes y mundos | JS y C#, después los demás |

## 6. Charla del 2026-12-04 (segunda vuelta)

**Lo que pide el docente:** no copiar 8-bitBot, sino tomar ideas con nuestros diseños y mascotas. Empezar por un lenguaje
(ejemplo: C) y pasar sus misiones de código a bloques desde el despertar de la mascota (D122). Vista isométrica, o lateral
tipo MapleStory si cumple con las misiones. **Prioridad: primero los assets y el escenario**, fijo o generado al azar
(plantas, rocas, ríos, lo que pida la práctica).

### Punteros, memoria, structs y archivos también van al mundo
El docente tiene razón: no hay que dejarlos solo en código. Propuesta de metáforas, todas sobre el bot:

| Tema de C | En el mundo | Bloques |
|---|---|---|
| Variable | Un **cajón con etiqueta** en el lomo del bot; `sizeof` es el tamaño del cajón | «crear cajón», «guardar en» |
| Arreglo | Un **estante** de cajones pegados y numerados | «cajón número ___» |
| `struct` | Un **plano** para armar una pieza del bot (el árbol de `robot.md`: cabeza, brazos, mochila…); cada campo es un hueco del plano | «nuevo plano», «poner en el hueco» |
| Puntero | Un **cable** que sale del bot y se enchufa en un cajón lejano (un cofre del mapa); `*p` es abrir lo que está en la otra punta; `NULL`, el cable suelto: si se abre, chispazo (el error de segmento, con su explicación) | «enchufar a», «abrir la otra punta» |
| `malloc` / `free` | Pedirle cajones nuevos al **Almacén** (aparecen en el mapa) y devolverlos; lo que no se devuelve se acumula y tapa el camino (la fuga) | «pedir cajones», «devolver» |
| Pila de llamadas | La pila de platos del tablero de Ensamblador (D110), que ya existe | — |
| Archivos | El **diario** del bot, que queda entre misiones (la Caja negra de D122 § 5) | «escribir en el diario», «leer» |

El tablero de registros, memoria y pila de Ensamblador ya muestra que se puede dibujar la memoria y entenderla.

### Lo que ya se hizo en los otros proyectos
- `larioja-aprende-web-fase3`: **editor de mapas para docentes** (`src/app/docente/misiones/[misionId]/editor-mapa/page.tsx`):
  grilla con herramientas pared, cubo, inicio y meta, y una prueba con teclado. Sirve de modelo para el editor de escenarios.
- `larioja-aprende-api-fase3/documento/fase4/arquitectura-juego.md`: se eligió **Phaser 3 en lugar de Godot web** (1 MB
  contra 15 a 40 MB, sin cabeceras COOP/COEP, liviano en tabletas) y se armó la **generación de mapas con semilla**
  (pisos, escaleras, objetos) que se valida con un recorrido BFS y se vuelve a tirar con `semilla + 1` si no tiene solución.
  Prototipo en `FullC++/16-Phaser/13-Mapa-Procedural/`.
- Phaser 3 dibuja mosaicos **isométricos** y también **laterales** con física: sirve para las dos vistas.

### Los assets de `/home/djmov/Programas/LaRiojaClick-Aprende/assets free/`
| Pack | Vista | Licencia | ¿Sirve? |
|---|---|---|---|
| Kenney (Scribble Dungeons, Scribble Platformer, Abstract Platformer) | Desde arriba y lateral | CC0 | Sí |
| Ansimuz Legacy Collection (3230 imágenes: TinyRPG bosque, pueblo y mundo; Gothicvania; Warped) | Desde arriba y lateral, pixel art | CC0 | Sí |
| Tiny Swords | Desde arriba, pixel art | Gratis, también comercial (sin archivo de licencia en la carpeta: confirmarla) | Probablemente |
| Ninja Adventure, fourSeasons, Sprites [Enemies] | Desde arriba y lateral | Sin licencia en la carpeta | Confirmar antes |
| **Cute Fantasy (Free)** | Desde arriba | **Solo no comercial** | **No**: la plataforma cobra el abono |

**No hay ningún pack isométrico en la carpeta.** Kenney tiene packs isométricos CC0 (paisaje, naturaleza, ciudad) para bajar.
También está PyxelEdit para dibujar o retocar pixel art propio.

### Animaciones por cuadros (pedido del 2026-12-05, para después de la primera prueba)
La primera prueba va quieta. Después, la mascota que se pruebe lleva **mini animaciones por cuadros** que den sensación de
movimiento (quieta respirando, caminando en sus direcciones, parpadeo, festejo, chispazo de error) y, si se puede, también
los assets (lava que burbujea, mineral que brilla, el cofre que se abre). Phaser las arma de una hoja de sprites
(`anims.create` con los cuadros). Son los detalles que la gente mira.

### Imágenes conceptuales (Stitch, 2026-12-05; solo imagen, nada programado)
En `storage/app/vistas-previas/misiones-bot/` (fuera de git), hechas en «Escenas Arcadia (cuenta 2)» a partir del nivel
generado con semilla 4 y la hoja de PixelShell:
- `concepto-pixel2` y `concepto-ilustrado2`: **el mismo nivel en las dos versiones**. Para que salga pixel art de verdad hubo
  que pedir «chunky retro pixel art like a SNES game, big visible square pixels, limited palette»; y para que la lava sea un
  río y no charcos, «ONE continuous lava river channel with stone banks (not separate blobs)». El ilustrado salió como
  diorama flotante con base de tierra (estilo maqueta).
- `concepto-mision`: la pantalla de juego entera (diorama + Bloques / Puente / Código con C abajo + ▶ ⏭ ⏹ 1x).
- `concepto-mundo-holo` (mesa holográfica en el taller) y `concepto-mundo-lentes` (adentro de unas lentes virtuales): la vista
  del mundo con islas por lenguaje y niveles en el camino, en vez de las nubes.
- `concepto-modal-niveles2` y `concepto-modal-completado2`: ventanas de juego con marco de bronce y PixelShell. La primera
  tanda (como pantalla web) salió chata: para ventanas, pedir «chunky cartoon game popup, thick bevelled frame». Son
  conceptos: los números de nivel se repiten y las estrellas no coinciden; la versión real se arma con texto de verdad.

## 7. Decisiones del 2026-12-06
1. **Estilo: ilustrado** (el diorama flotante con base de tierra, `concepto-ilustrado2` y `concepto-mision`).
2. **Vista del mundo: la mesa holográfica** del taller, donde aparecen todos los mundos que se vayan creando (pueden ser más
   que cinco). Da más identidad a cada mundo que las lentes.
3. **Ventanas como `concepto-modal-*`, y la vista de juego es un circuito paralelo:** el alumno elige entre la vista actual
   (la que ya anda: árbol, nodo, micro-misiones) y la vista tipo juego (mesa → nivel → pantalla de misión). Lo que funciona
   hoy no se toca; la vista de juego se suma al lado y se puede ir y volver.
4. **Primero, el generador local de escenarios.** Las imágenes de Stitch no respetan la lógica: en `concepto-ilustrado2` el
   puente va en la misma dirección que la lava y no se puede cruzar. Por eso los niveles los arma nuestro código con casillas
   sueltas, no se piden como imagen entera:
   - **Casillas en todas sus orientaciones:** piso, río recto (dos sentidos), curvas (cuatro), puente (dos sentidos, siempre
     cruzado al río), rocas, yunque, mineral, cofre, borde de la base. De Stitch o de packs CC0, todas con el mismo ángulo y luz.
   - **Reglas del generador:** el puente se elige según el sentido del río en esa casilla, el río empalma con sus vecinos
     (cada casilla mira a sus cuatro vecinos para elegir recta o curva) y el BFS garantiza que se llegue al cofre.
   - **Editor para el administrador (simple por ahora):** generar con semilla, y después corregir a mano: elegir casilla,
     rotarla, moverla, cambiarla por otra y guardar el nivel. Como base, el editor de mapas de `larioja-aprende-web-fase3`.

### Prueba de casillas sueltas (2026-12-06)
- `casillas-hoja1.png` y `casillas-hoja2-verde.png` (en `storage/app/vistas-previas/misiones-bot/`): Stitch respeta el estilo, el
  ángulo y la luz del diorama. Pedirlas sobre **fondo verde liso (#00FF00)**: sobre violeta, el piso oscuro se confunde con el
  fondo y el recorte lo lava.
- `armado-con-casillas.png`: un nivel de 7 × 7 armado por código con esas casillas. La recta empalma con sus vecinas y
  **espejarla da el otro sentido**; el puente sale cruzado al río. El método sirve.
- **Lo que Stitch no hace bien: las curvas y las uniones del río.** Las pide y dibuja rectas. Por eso el río no se pide como
  casilla entera: el generador lo arma (piso + el centro del cauce + un «brazo» hacia cada vecino que también es río; dos
  brazos dibujados, los otros dos espejados), o se pintan a mano las piezas una vez. Los objetos (rocas, yunque, cofre,
  mineral, puente) sí salen bien de Stitch.

## 8. Fase 0: generador y editor de escenarios (prototipo, 2026-12-06)
En [scripts/misiones-bot-prototipo/](../scripts/misiones-bot-prototipo/), aparte de la plataforma (como el del nanobot). Se abre
`index.html` directo en el navegador, sin servidor ni compilar.
- **Piezas:** `recortar.py` las corta de las hojas de Stitch sobre verde que están en `fuentes/` (la casilla de piso, puente,
  rocas, yunque, cofre, cristal, mineral, la textura de lava y PixelShell de frente y de espaldas; espejadas dan las cuatro
  direcciones) y las deja en `img/`. Para sumar una pieza: pedirla a Stitch sobre `#00FF00`, ponerla en `fuentes/` y anotar su
  caja y su ancho en `PIEZAS`.
- **El río lo dibuja el código**, no es una casilla: una línea gruesa por el centro de las casillas de lava, con capas de orilla
  y la lava encima. Así empalma solo y dobla con curvas, en cualquier forma que pinte el administrador.
- **Generador con semilla:** un río que cruza el tablero (sin doblar dos filas seguidas, para que no haga anillos), uno o dos
  puentes donde el río va derecho y cruzados a él, el bot en una orilla y el cofre en la otra, rocas, yunques, mineral y un
  cristal. Si algo queda sin llegar, prueba con la semilla siguiente y muestra la que usó.
- **Editor:** Mover (arrastrar objetos; si cae sobre otro, se intercambian), pintar Piso / Lava / Hueco, poner objetos o el
  inicio, `R` o clic derecho gira (puente: cambia de eje; bot: de dirección; el resto se espeja), `Supr` saca, `Ctrl Z` deshace.
- **Revisión en vivo:** marca en rojo el puente que no cruza el río, lo que el bot no alcanza, objetos sobre lava, falta de inicio
  o de cofre. El puente se cruza solo a lo largo de su eje (la misma regla para la revisión y para andar).
- **Probar el nivel:** el bot camina con las flechas con esas reglas y cuenta pasos y lo que junta.
- **Guardar:** se guarda solo en el navegador y se baja o abre como `.json` (`{ n, semilla, terreno, objetos, inicio }`).
- **Prueba:** `node scripts/misiones-bot-prototipo/probar.mjs [carpeta-para-capturas]`: 200 niveles libres que se resuelvan,
  girar, deshacer, sacar el puente, recorrerlo con las flechas; y 40 niveles por cada micro-misión que su solución resuelva
  (ver § 9), correrla animada y tapar el camino.
- **Archivos:** `js/c-mini.js` (el C chico), `js/mundo.js` (reglas y generadores), `js/misiones.js` (las micro-misiones con su
  versión juego), `js/editor.js` (dibujo y edición). Árboles, pino, barril, cajón y columna salieron de una tercera hoja.

Falta, para después: más mundos (otras hojas de piezas), el agua y los ríos de otros materiales, el programa por bloques que
mueve al bot, las animaciones por cuadros, pasarlo a Phaser para la vista de juego.

## 9. Cada nivel es la versión juego de una micro-misión (2026-12-06)
El docente lo pidió así: «debe existir una relación entre la misión actual y su versión juego». Los niveles no se inventan
al azar: salen del código.
- **La relación:** cada nivel está atado a una micro-misión real del curso (su id, por ejemplo `R01-N06-P1`) y su solución en
  juego es **el mismo programa, con la misma forma y los mismos números**, pero moviendo al bot. Ejemplos del prototipo
  (`js/misiones.js`, de `cursos/c/01-templar-el-metal.md`):

  | Micro-misión | En consola | En el juego |
  |---|---|---|
  | R01-N06-P1 «Cuarenta martillazos» (`for`) | cuenta de 10 a 40 de diez en diez | el mismo `for`: 4 vueltas, avanza y junta un lingote en cada una |
  | R01-N06-P2 «El fuelle que no para» (`while`) | sopla mientras el horno esté por debajo de 900 | `while (hay_camino()) avanzar();` con su contador; cada nivel tiene otro largo |
  | R01-N05-P1 «El horno que se derrite» (`if`/`else`) | más fuego o bajar el fuego | si hay lava adelante la rodea; si no, sigue; salen las dos variantes |
  | R01-N06-P4 «El acumulador del carbón» (`while` + contador) | suma bolsas hasta el 0 | mientras haya escalón, sube, junta la bolsa y la cuenta |

- **Cómo se genera:** el generador corre la solución en un mundo que todavía no existe. Cada casilla que el bot pisa, o por la
  que pregunta (`hay_camino()`, `hay_lava()`, `hay_escalon()`, `hay_mineral()`), queda con una regla. Lo que el bot pregunta y
  nadie decidió todavía lo decide el generador al azar, dentro de los límites de la misión (cuántas vueltas da el `while`,
  si hay lava o no). Después arma el nivel respetando esas reglas, adorna solo lo que el código nunca miró (árboles, rocas,
  barriles, un río de adorno, huecos en el borde) y lo comprueba corriendo la solución otra vez.
- **Variantes:** como en las pruebas de una micro-misión (D73), las semillas dan niveles distintos para el mismo código: el
  `while` sale con otro largo y el `if` por las dos ramas. Una solución que «se sabe el camino» de memoria no sirve en todas.
- **Si el administrador lo edita** y la solución deja de andar, la revisión avisa: «La solución de R01-N06-P4 ya no resuelve
  el nivel: Adelante hay un barril (línea 7)». En los niveles libres, sin código, solo mira que se llegue a todo.
- **Alturas:** cada casilla puede subir hasta 3 escalones (como 8-bitBot); `avanzar()` es a la misma altura y `saltar()` sube
  o baja uno. La lava va siempre abajo.
- **Órdenes del bot (C):** `avanzar()`, `saltar()`, `girar_derecha()`, `girar_izquierda()`, `juntar()`; preguntas:
  `hay_camino()`, `hay_escalon()`, `hay_lava()`, `hay_mineral()`. En el prototipo las corre un C chico (`js/c-mini.js`); en la
  plataforma correría con el Clang del navegador, como las micro-misiones.
- **Pendiente:** dónde vive la versión juego en el curso (una sección `#### Versión juego` en cada micro-misión del .md, con
  su código y sus límites, que el importador lea) y qué micro-misiones la tienen (no todas: las de `printf` con formato o
  bits no se ven en un mapa; las de bucles, condiciones, funciones y arreglos sí).
