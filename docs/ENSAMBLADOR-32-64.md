# Curso de Ensamblador 32/64 bits (D139)

Pedido del docente (2026-12-14): armar el curso que sigue al 8086 mientras Stitch no tenga cuota; las imágenes
van al final. Material: `/home/djmov/Programas/Cursos/FullCursos/28-Ensamblador-32-64/` (solo lectura). Su
`PLAN.md` tiene el temario de 49 ejemplos en 5 partes y las decisiones del docente del 2026-11-21. Las
partes 1 y 2 están hechas y la 3 casi. La 4 y la 5 están planificadas.

**Estado (2026-12-14):** fase 1 cerrada: el docente respondió las preguntas (§ 8) y la historia está en
[historias/ensamblador-32-64.md](historias/ensamblador-32-64.md). **Fase 2 hecha, a probar:** nuestro fasm
(`resources/js/runners/x86/`: los 70 programas de Linux de la parte 1 salen byte a byte iguales a fasm2 y dan su salida),
la CPU de 32 bits, el Linux de mentira con la bitácora, el tablero de Nova (`<x-x86-board>`) y la herramienta libre
*Herramientas → La Forja* (`X86Tool`, que se adelantó de la fase 3). **Fase 3 hecha, a probar:** `format PE` en nuestro
fasm (con `win32a.inc`, `library`, `import`, `api` y las constantes de Windows armadas por dentro: los 68 programas de
Windows de la parte 1 salen byte a byte iguales a fasm2, suma de control incluida) y el Windows de mentira
(`runners/x86/windows.js`: el cargador con la tabla de importaciones, KERNEL32 con la consola, los archivos y
`GetLastError`, y `MessageBox` de USER32 que muestra la ventana y espera el botón); los 68 dan la salida esperada.
**Fase 4 hecha, a probar (2026-12-18):** la Clase 0 y toda la región R01, 18 nodos y 132 micro-misiones. El curso en [cursos/ensamblador-32-64/](../cursos/ensamblador-32-64/) (`lenguaje: x86`, Próximamente y
sin publicar, con el 8086 como requisito): la Clase 0 (La Forja, con sus Requisitos de fasm en Linux y Windows) y el
bloque 1 de R01 (N01–N07: el programa línea por línea, los registros, los pedidos al sistema, datos y direcciones, el
depurador, la aritmética y el jefe, el Slime de los Anillos), 50 micro-misiones que `scripts/asm3264/probar-curso.mjs`
comprueba con su solución. La plataforma ya lo trata como ensamblador (el «Estado esperado» de 32 bits en
`AsmState`, con `código = N` para el código de salida; la entrada de las micro-misiones llega como un teclado, de a
un renglón y con su Enter). El bloque 2 también está hecho (N08–N13: decisiones y bucles, donde aparece el grimorio
de Nova; cadenas; la pila; las convenciones con `proc`, `stdcall` y `ccall`; números y teclado, con el grimorio
desarmado, y el jefe, el Troll de la Pila Torcida): 50 micro-misiones más. Y el bloque 3 (N14–N17, 33 micro-misiones): las macros y la
capa de plataforma (con los Requisitos de **fasm2**, porque sus macros no andan en fasm 1.73), la anatomía de ELF y PE
(con un ELF cosido byte por byte), el Visor de armaduras y el jefe, el Dragón de las Dos Caras, que es el Oráculo en los
dos sistemas. Para el Visor, la carpeta de mentira trae `muestras/` (`runners/x86/muestras.js`, que arma
`scripts/asm3264/armar-muestras.mjs`) y el propio ejecutable. Las soluciones del bloque 3 se armaron también con el
fasm2 real y se corrieron en la PC (las de Windows, con Wine): dan lo mismo. `app:simulate-course`: los 5 alumnos
terminan los 18 nodos (el simulador no cursa el 8086: para correrlo hay que publicar el curso y sacar el requisito en
la base local, y reimportar después).
**Fase 5 hecha, a probar (2026-12-18):** nuestro fasm arma ELF64 y PE64 (con `proc64`, `win64a`, `fastcall` y `frame`),
con los mismos bytes que fasm2 en toda la parte 2 del material, y la CPU x86-64 se comparó con el procesador de verdad
(`probar-cpu64.mjs`, 3000 órdenes al azar) y el codificador con fasm2 (`probar-codificador.mjs`, 3093 órdenes). Las
fallas son las reales: `syscall` pisa `RCX` y `R11`; Windows rompe los registros que tiene permiso de romper, y una
llamada con la pila corrida trae al Ogro. El tablero muestra los dieciséis registros con su mitad de 32 bits, `RIP` y
`RFLAGS`, la pila de a 8 con el aviso de alineación, y el botón **Se terminó la entrada** (Ctrl+D en Linux, Ctrl+Z en
Windows). R02 · Supernova ([02-supernova.md](../cursos/ensamblador-32-64/02-supernova.md)): 9 nodos y 66
micro-misiones (N01 el modo largo, N02 Windows y la sombra, N03 las partes de los registros, N04 direcciones y
estructuras, N05 System V, N06 las macros de 64 bits, N07 unir las dos convenciones, N08 el grimorio de 64 bits y N09
el jefe, el Ogro de la Pila Desalineada). Todas las soluciones se armaron con el fasm2 real y se corrieron en la PC
(Windows, con Wine). El curso queda en 27 nodos y 198 micro-misiones, y `app:simulate-course` lo termina con los 5
alumnos.
**Fase 6 en marcha, en tres bloques: el 1 (las bibliotecas), el 2 (ventanas y procesos) y el sub-bloque 3a de los ganchos (interceptar) están hechos y a probar (2026-12-18).** Bloque 1: Nuestro fasm arma
objetos (ELF64 y COFF) y DLL; un enlazador propio hace de `gcc`, `gcc -shared` y mingw; y los dos sistemas de mentira
cargan bibliotecas de verdad: la PLT y la GOT, la IAT, el `rpath`, `dlopen` y `dlsym`, `LoadLibraryA` y `GetProcAddress`,
`DllMain` y la biblioteca de C (la libc y MSVCRT). El tablero suma la pestaña **Bibliotecas** (qué se cargó y qué hay en
cada casillero) y muestra los otros archivos del proyecto. R03 · La Red de los Reinos
([03-red-de-los-reinos.md](../cursos/ensamblador-32-64/03-red-de-los-reinos.md)) tiene 7 nodos y 56 micro-misiones: N01 la
libc, N02 MSVCRT, N03 asm y C, N04 cargar con el programa andando, N05 tu propia biblioteca, N06 desde C++, Python y C# (con
la guía para la compu) y N07 el jefe, el Liche de las Importaciones. Todas las soluciones se armaron también con fasm2, gcc
y mingw y se corrieron en la PC (las de Windows, con Wine). Los `.c` de las micro-misiones llegan compilados en
`runners/x86/c-objetos.js` (`scripts/asm3264/armar-c.mjs`). 
**Bloque 2, ventanas y procesos (2026-12-18):** un escritorio de mentira (`runners/x86/desktop.js`, `surface.js`, `font.js`)
que comparten USER32 y GDI32 (`user32.js`) y Xlib (`xlib.js`): clases, ventanas, la cola de mensajes, controles, temporizadores,
`WM_PAINT` y dibujo. En el tablero, las ventanas se ven, se tocan y se cierran; al comprobar, lo que hace la persona sale de la
Entrada (`clic 120 40`, `clic Saludar`, `escribir Nova`, `tecla Enter`, `esperar 500`, `cerrar`) y el dibujo se revisa con
`punto X Y = RRGGBBh`. Los procesos (`processes.js`): `fork`, `execv`, `waitpid` y `pipe` en Linux; `CreateProcessA`,
`WaitForSingleObject` y `CreatePipe` en Windows. Los errores se explican como en la PC: la ventana que «no responde», el programa
que queda vivo sin ventana, el límite de 10.000 pinceles, el abrazo mortal de una tubería. El contenido: N08 la primera ventana,
N09 formularios, N10 dibujar, N11 procesos y N12 el jefe, el Gólem Congelado de las Ventanas (5 nodos y 41 micro-misiones; el
curso queda en 39 nodos y 295). Cada solución se armó también con fasm2 y gcc y se corrió en ventanas de verdad (X y Wine), con
un programa que hace lo que dice la Entrada.
**Bloque 3 · los ganchos (el Espectro Intruso), sub-bloque 3a — interceptar (2026-12-18):** interceptar una función de biblioteca
**en el propio proceso** cambiando su casillero en la IAT (Windows) o la GOT (Linux), buscado **por nombre** recorriendo las cabeceras
PE / la sección dinámica `_DYNAMIC`; llamar a la original por el puntero guardado; un **vigía** que descubre el gancho preguntando
dónde vive la función; y `LD_PRELOAD` (en la teoría; el emulador no lo drillea como micro-misión porque no hay un comando de «correr
con preload»). En el emulador se sumaron las APIs que faltaban, todas sobre la infraestructura que ya existía (IAT/GOT reales en
memoria, rangos de módulos, `dlsym` con `RTLD_NEXT`/`RTLD_DEFAULT`): Windows `GetModuleHandleExA` (FROM_ADDRESS), `GetModuleFileNameA`,
`VirtualProtect`, `lstrcmpiA`; Linux `dladdr`, `mprotect`; y `Memory.protect` (reemplaza permisos de páginas, para `VirtualProtect`/`mprotect`).
El nodo N13 (`seg.ganchos`; criatura `beast.espectro`) tiene 8 micro-misiones: el casillero en la GOT, el gancho (`mprotect`), «no te
llames a vos mismo» (el Troll), el vigía (`dladdr`), la IAT y el vigía de Windows, el silenciador (interceptar `MessageBoxA`) y el
Encargo del Gremio (registro de `fopen`, con la trampa del enlace perezoso y `dlsym(RTLD_DEFAULT)`). El curso queda en **40 nodos y 303
micro-misiones**. Los seis ejemplos del material de `32-Interceptar` corren en el emulador (el único que no, `gremio_registro_linux.asm`,
es una desalineación de pila del propio material que la PC tolera con AL=0; la micro-misión del curso está alineada).

**Sub-bloque 3b — inyectar en OTRO proceso (2026-12-19):** meter una biblioteca en un proceso ajeno sin que tenga una línea preparada.
El nodo N14 (`seg.inyeccion`; criatura `beast.espectro`; `padre: R03-N13`) tiene **7 micro-misiones**: Windows el hilo ajeno
(`VirtualAllocEx` + `WriteProcessMemory` + `CreateRemoteThread(LoadLibraryA)`); Linux congelar y teledirigir (`ptrace` ATTACH/GETREGS/
POKEDATA/SETREGS/CONT, el ASLR con `/proc/PID/maps` y `su dlopen = su libc + distancia fija`); el entrenador que cambia la memoria de
otro proceso sin cargarle nada (Linux `/proc/PID/mem`, Windows `VirtualQueryEx`); el guardián que detecta el módulo intruso (Linux
`dl_iterate_phdr`, Windows Toolhelp `CreateToolhelp32Snapshot`/`Module32First`/`Module32Next`, en modo simulacro: la aldea se carga sola
la biblioteca); y la defensa `prctl(PR_SET_DUMPABLE, 0)` que hace rebotar el `PTRACE_ATTACH`. Las APIs ya estaban en el emulador desde el
motor de 3b (sesión anterior): se verificó con `probar-material.mjs --parte=3 Inyeccion` (6/6) sin regresiones (parte 1 141/141, parte 2
44/44). El curso queda en **41 nodos y 310 micro-misiones**.

**Sub-bloque 3c — leer un binario y el proyecto final (2026-12-19):** cierra R03 con dos nodos. **N15 · Leer un binario ajeno**
(`seg.binarios`; criatura `beast.espectro`) tiene **6 micro-misiones** (el cofre de los tres sellos): la lupa (nuestro `strings`) en
Linux (`open`/`read`) y Windows (`CreateFileA`/`ReadFile`) leyendo un **cofre de muestra** armado como compañero —chico y seguro de
mostrar: `aurora` a la vista, los bytes de los sellos 2 y 3 cifrados—, el sello 2 (fuerza bruta del XOR, embebido, Linux y Windows) y el
sello 3 (dar vuelta la cuenta `(letra+i*3) XOR 0x2F` leyendo el desensamblado, Linux y Windows). La lupa se abre a un nombre fijo (el
tablero no pasa argumentos) y a `sol_xor_linux` se le alinea la pila (el `push r8` interno sobraba). **N16 · El Panel de Nova** (el
«trofeo» de R03; `gui.componentes`, `gui.modelo-vista`; sin criatura) tiene **5 micro-misiones**: el `LISTBOX` (guardar su manija),
`EnumChildWindows` (la letra y las manijas de los botones), guardar/abrir con archivos (el panel Windows corre forzado en modo prueba) y
el Encargo del Gremio (ordenar la lista con burbuja + `strcmp`, Linux y Windows). Para N16 se agregó al emulador (`user32.js`)
**`EnumChildWindows`** y el soporte de **`LISTBOX`** (`LB_ADDSTRING`/`DELETESTRING`/`RESETCONTENT`/`GETTEXT`/`GETCOUNT` + dibujo); el
material de `35-Panel-de-Nova` da 4/4. Sin regresiones (parte 1 141/141, parte 2 44/44). `probar-curso.mjs cursos/ensamblador-32-64` =
**360 bien, 0 mal**. **R03 completo; el curso queda en 43 nodos y 321 micro-misiones.**

**Fase 9 — «Para la compu» (2026-12-20), hecha y a probar.** Se adelantó a las fases 7 y 8. En el tablero
de Nova (micro-misiones y *La Forja*), el botón **Para la compu** baja un `.zip` para Windows o Linux, armado en el navegador
(`resources/js/runners/x86-zip.js`): el programa con sus archivos, fasm2, el grimorio, la capa de plataforma, `muestras/` si el programa
la usa, un `LEEME.txt` y el lanzador (`Armar.bat` o `armar.sh`), que arma las bibliotecas y los programas auxiliares antes que el
principal. Va fasm2 y no fasm 1.73, porque las macros del curso solo andan en fasm2. Los proyectos con `; enlazar:` necesitan gcc, y el
lanzador lo avisa si falta. El kit de fasm2 lo arma `scripts/build-x86-kit.sh` en `public/toolchains/x86-kit/` (unos 300 KB por sistema;
`deploy.sh` corta si no está). `scripts/asm3264/probar-zip.mjs` baja los `.zip` en Chrome y corre el lanzador tal cual, en Linux y con Wine:
32 y 64 bits, con C, con bibliotecas propias y con programas auxiliares. Falta la guía de las pruebas fuera del navegador (la DLL desde C#,
el pendrive), que va con las fases que faltan. Lo que muestra bytes del binario armado (N15, la lupa) puede salir distinto en cada compu:
cambia con la versión de gcc y con la fecha del `.exe`.

**Fase 7 — R04 · Los Poderes de la Estrella, en dos bloques.**

**Bloque 1 — los poderes de la CPU (2026-12-21), hecho y a probar.** Material 36 a 39. Cinco nodos y 41 micro-misiones, en
`cursos/ensamblador-32-64/04-poderes-de-la-estrella.md`:

| Nodo | Qué | Micro-misiones |
|---|---|---|
| N01 · CPUID | la ficha de la CPU, los bits, la tabla de poderes, `RBX`, elegir la ruta | 9 |
| N02 · SSE | `XMM`, `movdqu`, `paddb`/`paddusb`/`psubusb`, máscaras, repartir un byte, buscar | 9 |
| N03 · AVX2 y la carrera | `YMM`, tres datos, preguntar antes, `vzeroupper`, `rdtsc`, `memcmp`, elegir solo | 8 |
| N04 · Números con coma | `float` y `double`, `printf` con coma en los dos sistemas, `comiss`, la precisión, `addps` | 8 |
| N05 · La gema que cae | Euler, el rebote, el x87, la distancia al cuadrado | 7 |

El material 39 se partió en dos nodos (la cuenta y la física). El motor: `runners/x86/simd.js` (una sola tabla para el codificador y la
CPU: SSE a SSE4.2 en lo que usa el curso, AVX, AVX2 y el x87), `printf` y `scanf` con números con coma, y las reglas de cada sistema (el
`AL` de Linux; el registro común de Windows). La CPU del tablero dice que tiene hasta AVX2; no FMA ni AVX-512. **En el tablero**, los `XMM`,
los `YMM` y la pila del x87 aparecen cuando el programa los usa, con cada casillero, y las variables con coma se muestran así.

**Lo que es distinto de una CPU de verdad, y el curso lo dice:** `rdtsc` cuenta órdenes y no ciclos (la carrera trae la tabla medida en una
PC y manda a *Para la compu*), y el x87 calcula con 64 bits y no con 80.

Controles: material 36 a 39, 14/14 byte a byte; 4000 órdenes contra el procesador, 0 distintas; 6000 contra fasm2, 0 distintas; el curso entero, 406
bien y 0 mal. Las 41 soluciones y los 5 ejemplos se corrieron también en la PC (Linux y Wine): dan lo mismo, salvo los 7 que muestran el
nombre de la CPU o el reloj. **El curso queda en 48 nodos y 362 micro-misiones.** Faltan las imágenes de R04.

**Bloque 2 — SDL2 y «Junta las gemas» (2026-12-21), hecho y a probar.** Material 40 y 41. Cuatro nodos y 31 micro-misiones:

| Nodo | Qué | Micro-misiones |
|---|---|---|
| N06 · Ciudad Arcadia | arrancar SDL2, la ventana, el *renderer*, la hoja escondida, `SDL_GetError`, la pila, Windows; el bloque de Requisitos | 7 |
| N07 · El bucle de juego | la cola de eventos, limpiar, rebotar, una rutina para los dos ejes, varias fichas, cuadros por segundo | 8 |
| N08 · El teclado | el evento y el estado, diagonal, límites, la repetición, el título como puntaje | 8 |
| N09 · Jefe: el Dragón Supernova | la tabla de gemas, el choque, el orden del dibujo, ganar, la chispa, el récord y el juego entero | 8 |

El motor: `runners/x86/sdl2.js`, uno solo para Linux (`-lSDL2`) y Windows (`SDL2.DLL`), sobre el escritorio que ya usaban Win32 y Xlib. Trae
la ventana, los rectángulos, las líneas, los eventos, el teclado, el mouse y el reloj; no trae sonido, imágenes ni texto. En la Entrada se
puede escribir `mantener derecha 500` (o `derecha+abajo`), que también repite la tecla como un teclado de verdad. En el tablero, la
ventana de un juego toma el teclado al abrirse, y en el celular aparecen cuatro flechas para mantener apretadas. La Forja tiene el juego
de ejemplo. **Para la compu**: el `.zip` de Windows trae la `SDL2.dll` oficial (2.32.10, comprobada con su sha256) si el programa la usa; el
de Linux avisa si falta `libsdl2-dev`.

Controles: el material de la parte 4, 18/18; los 29 programas de Linux (micro-misiones y ejemplos) corridos con el SDL 2.30 de la PC, con
una persona de mentira enganchada para las teclas, 29/29 iguales, puntos de color incluidos. Los 5 de Windows, con la
`SDL2.dll` oficial en Wine y la misma persona, 5/5. Falta jugarlo en una PC con Windows. **R04 completo: el curso queda en 52 nodos y 393 micro-misiones.** Faltan las imágenes.

El README del 40 (FullCursos) dice que el scancode está en el byte 48 del evento: es el **16** (medido con `offsetof`). El curso usa 16.

**Fase 8 — R05 · El Despertar, en dos bloques.**

**Bloque 1 — la BIOS y los modos de la CPU (2026-12-21), hecho y a probar.** Material 42 a 45. Seis nodos y 45 micro-misiones, en
`cursos/ensamblador-32-64/05-el-despertar.md`:

| Nodo | Qué | Micro-misiones |
|---|---|---|
| N01 · El sector de arranque | la primera letra, la firma, un texto, `org`, los segmentos, `hlt`; Requisitos: QEMU | 7 |
| N02 · La BIOS | teclado, Enter, contar, color, la memoria de la pantalla, flechas, el reloj, un menú que reinicia | 8 |
| N03 · Cargar más sectores | `int 13h`, guardar `DL`, `CF`, `SECTORES` calculado, `org` de la etapa 2, tres intentos | 7 |
| N04 · Modo protegido | A20, la GDT, PE, el salto lejano, selectores, escribir sin BIOS, `cli`, mostrar `CR0` | 8 |
| N05 · Modo largo | PML4, la página de 2 MB, PAE, `CR3`, EFER, PG, 64 bits de verdad, mapear 1 GB | 8 |
| N06 · Jefe: el Guardián del Anillo 0 | la IDT, `iretq`, mudar el PIC, EOI, el teclado, la excepción 0, dormir y atender | 7 |

El N06 no está en el material (que llega a 64 bits y se detiene): se sumó porque sin interrupciones propias no hay teclado ni reloj, y el
bloque 2 los necesita. El motor: `runners/x86/pc.js`, una **PC de mentira** para `format binary` (la BIOS, un disquete de 1,44 MB, la pantalla
de texto, el teclado, el PIC, el temporizador, A20), y `ring0.js`, la CPU en los tres modos con sus segmentos, su GDT, su IDT y sus páginas.
Nuestro fasm suma los 16 bits y las órdenes del sistema. **Cuando algo sale mal, el tablero dice por qué**: en una PC de verdad la triple
falta es una pantalla que parpadea; acá, el selector, la fila o la página que faltó. En el tablero hay una solapa nueva, **Anillo 0** (el modo,
`CR0`, `CR3`, `CR4`, EFER, la GDT, la IDT). **Para la compu** baja el disco `.img` con un lanzador que lo abre en QEMU, en Linux y en Windows.

Controles: `scripts/asm3264/probar-pc.mjs` corre el mismo disco acá y en QEMU, y compara los bytes con fasm2, la pantalla entera con sus
colores y los registros de control: 64 programas (los 4 del material, las 45 micro-misiones y 15 propios), todos iguales. **El curso queda en 58
nodos y 438 micro-misiones.** Faltan las imágenes, con el aspecto de Nova del Despertar a aprobar.

**Pendiente en todo el curso (ALTA-DE-CURSOS-Y-PERSONAJES.md):** su temporada de inglés y el afiche (las Referencias y las fichas, hechas el 2026-12-25).

**Bloque 2 — UEFI, `/init` y el juego que arranca la PC (2026-12-21), hecho y a probar.** Material 46 a 49. Seis nodos y 40 micro-misiones,
en el mismo archivo:

| Nodo | Qué | Micro-misiones |
|---|---|---|
| N07 · UEFI: la puerta de vidrio | la tabla del sistema, ConOut, `du`, la sombra, una rutina, color y lugar, `CR0` ya prendido, `RAX` y el `ret`; Requisitos: OVMF | 7 |
| N08 · El GOP | `LocateProtocol` y el GUID, un punto, una fila, `y × pps + x`, una caja, un degradé, un rombo | 7 |
| N09 · Teclado y tiempo | `ReadKeyStroke`, `Stall`, `WaitForEvent`, ScanCode, `CreateEvent`/`SetTimer`, dos eventos, algo que va y viene | 7 |
| N10 · Tu propio Linux | `/init` como PID 1, el pánico y `reboot`, `mkdir` + `mount` de `/proc`, leer el teclado, una consola, `/proc/meminfo`, una tabla de pedidos | 7 |
| N11 · Jefe: el Dragón del Despertar | «Junta las gemas» sin sistema: escenario, gemas, borrar y mover, bordes, tocar, marcador, la nube con reloj, el amanecer | 8 |
| N12 · El pendrive | la guía paso a paso en Windows y Linux (FAT32, `EFI\BOOT\BOOTX64.EFI`, Secure Boot y BitLocker, el menú de arranque, volver todo atrás), pantalla de inicio, «¿otra?», el récord en la NVRAM, apagar | 4 |

Desde N08, los programas incluyen `efi.inc` (la cabecera, los lugares de las tablas con nombre, `abrir` y `escribir`), `pantalla.inc`
(`abrir_pantalla`) y `pintar.inc` (`caja`); los `/init`, `init.inc` (`decir` y `apagar`). Todo lo de adentro ya lo escribió el alumno antes.

El motor: `runners/x86/uefi.js`, una **PC moderna de mentira** para `format PE64 efi`: las tablas del firmware con los lugares de la
especificación y los valores de OVMF (texto de 100 × 31, pantalla de 1280 × 800), ConOut, ConIn, los eventos y el reloj, el GOP con su
memoria de verdad, la NVRAM que sobrevive al reinicio y el puerto serie. Un `/init` se marca con `; arrancar: /init` en un renglón: el Linux
de mentira lo corre como PID 1, con `mkdir`, `mount` de `/proc`, `reboot` con sus números mágicos y el pánico si termina. **Para la compu**
arma el pendrive (`pendrive/EFI/BOOT/BOOTX64.EFI`) y lo abre en QEMU con OVMF (en Windows, el firmware que trae el instalador de QEMU), o el
initramfs con un kernel: el de `/boot` en Linux y el de Tiny Core Linux en Windows. En La Forja hay dos ejemplos nuevos: *UEFI* y */init*.

Controles: `scripts/asm3264/probar-uefi.mjs` corre cada programa en el tablero y en QEMU con OVMF, y compara los bytes con fasm2, el texto
de la pantalla y cada punto; los `/init`, con un kernel de verdad. 54 programas (los 4 del material, las 40 micro-misiones y 10 propios),
todos iguales. (Con un reloj que se repite, cuántas veces suena depende de la PC: ahí se compara lo que dice, no cuántas veces.)

El 47 y el 49 del material desalinean la pila antes de `ReadKeyStroke` (`sub rsp, 8`): OVMF lo perdona y el tablero no. Los nodos llevan la
versión sin ese `sub`. FullCursos queda como está (es solo lectura). **R05 completo: el curso queda en 64 nodos y 478 micro-misiones.**
Faltan las imágenes, con el aspecto de Nova del Despertar, la Portera, el Guardián y el Dragón del Despertar a aprobar.

**Para quién (docente, 2026-12-14):** los cursos de Ensamblador los cursan **adultos**: recibidos y
universitarios; ningún menor. Por eso entra **todo** el contenido del material, ganchos e inyección incluidos,
explicado de forma pedagógica, lineal y clara, y cada prueba fuera del navegador (la DLL, el pendrive que
arranca la PC) con su **paso a paso completo** para que cada uno la pueda hacer en su compu.

## 1. Lo que ya está decidido (del material y de la línea de tiempo)

| Tema | Decisión | De dónde sale |
|---|---|---|
| Protagonista | **Nova**, en dos etapas: **Nova de Cobre** (32 bits, con el Guantelete de la Forja) y **Supernova** (64 bits, con núcleo, visor y el anillo de 16 nanobots) | [historias/LINEA-DE-TIEMPO.md](historias/LINEA-DE-TIEMPO.md), 2026-12-14 |
| 32 / 64 | **32 bits solo lo necesario, prioridad a 64.** La parte 1 es el puente desde el 8086; desde la parte 2, todo es x86-64 | FullCursos PLAN § 6 |
| Ensamblador | **fasm** (la sintaxis de fasm 1.73 y fasm2), como el material | FullCursos PLAN § 2 |
| Sistemas | **Windows y Linux a la par**: cada ejemplo, en los dos | FullCursos PLAN § 1 |
| Pedagogía | no omitir conceptos (cada nodo con **«Del 8086 a acá»**) y no dar por sentada ninguna tarea | FullCursos PLAN § 1b |
| Requisito | haber cursado **Ensamblador 8086** (requisito entre cursos de D126, `course_prerequisites`) | — |
| Corrección | **solo micro-misiones** que se comprueban solas, como el 8086 (`Language::isSelfChecked`): el formato que validaron los alumnos | D110 |
| Cruces | Vex (React) visita el «Panel de Nova» (la app de ventanas); Nova pasa por Ciudad Arcadia con «Junta las gemas» | LINEA-DE-TIEMPO |

## 2. La idea técnica: un emulador propio, como el del 8086

El código del alumno **nunca** corre en el servidor, y tampoco hace falta correr x86 de verdad: se hace lo
mismo que en D110. Se usa un **ensamblador y un emulador propios en JavaScript**, en el navegador, con un
**sistema operativo de mentira** adentro.

- **El ensamblador:** solo la parte de fasm que usa el curso.
  - Los formatos: `format ELF executable 3`, `ELF64`, `PE console`, `PE64 console` y `PE GUI`. También
    `entry`, `segment` y `section`.
  - Los datos: `db` a `dq`, `rb` a `rq`, `=`, `$` y `equ`.
  - Las direcciones: `[base + índice*escala + desp]`, `dword [x]` y las relativas a `rip`.
  - Las macros del material ya vienen armadas por dentro: `include 'win32a.inc'`, `import`, `invoke`,
    `cinvoke`, `proc` / `endp` / `locals` y `fastcall`. Lo mismo el `grimorio/` y la `plataforma/` del
    curso. El alumno escribe lo mismo que en su compu.
  - El `macro` / `struc` / `if` / `repeat` del alumno (ejemplo 13) se suma cuando llegue ese nodo.
- **La CPU:**
  - El modo usuario de 32 bits (IA-32) y el de 64 (x86-64): los registros, las banderas y las órdenes
    enteras que usa el material, con `setcc`, `cmovcc`, `movzx` / `movsx` y las de cadena.
  - Después, la parte de SSE / AVX y CPUID que pide la parte 4.
  - Los 64 bits se cuentan con `BigInt` o con dos mitades; eso se decide al programarlo.
  - El emulador del 8086 queda **intacto**: el núcleo nuevo es aparte, para no romper un curso que está en
    producción.
- **El sistema de mentira:**
  - **Linux:** `int 0x80` (32 bits) y `syscall` (64 bits) con sus números de verdad, para `read`,
    `write`, `exit`, `open`, `close` y `brk`. Tiene una carpeta vacía en memoria, como la de C.
  - **Windows:** `kernel32`, `user32` y `msvcrt` de mentira (`GetStdHandle`, `WriteFile`, `ReadConsole`,
    `ExitProcess`, `MessageBoxA`, `printf`…), con la convención de cada uno.
  - Si en 64 bits falta el *shadow space* o la pila no está alineada a 16, **falla como en la PC real**,
    con el mensaje explicado. Es el Troll de la Pila, de verdad.
- **El tablero de Nova**, que crece desde el del Gólem:
  - **Registros:** 8 en 32 bits y 16 en 64. Los 16 de 64 son **los 16 nanobots del anillo** de
    Supernova, cada uno con su nombre real (RAX…R15). Los de 32 son las 8 luces del guantelete.
  - **Banderas, memoria plana por secciones y la pila**, como en el 8086. Lo que cambia se ilumina, y se
    puede ir paso a paso.
  - **Consola** y las **ventanitas de MessageBox**.
  - **La bitácora del sistema (lo nuevo):** cada llamada al sistema o a una DLL queda anotada como la
    muestra `strace`, por ejemplo `write(1, "Nova: mi primer…", 36) = 36`. Son los «puentes» que enseña
    la mentora (§ 5).
- **Se comprueba como en el 8086,** con `#### Salida esperada` y `#### Estado esperado` (los registros y la
  memoria al terminar).
- **Prueba de aceptación, como en D110:** el material trae 107 programas de Linux (partes 1 y 2) con su
  `.salida.txt`. El emulador tiene que dar la misma salida en todos (`scripts/asm3264/probar-material.mjs`).
  Los de Windows se comparan donde tienen salida.

**Lo que el navegador no puede hacer:** una DLL usada desde C#, X11, arrancar una PC desde un pendrive. Eso va
en **«Para la compu»**, un `.zip` con fasm2 para Windows y Linux, el programa, sus lanzadores y los pasos.
Es lo mismo que ya hacen Videojuegos y React. En el navegador se ve **lo mismo, simulado**:

- la tabla de importaciones;
- una ventana Win32 sencilla (botones, campos de texto, GDI y un temporizador) dibujada en un lienzo;
- un SDL chico de mentira para «Junta las gemas»;
- el arranque, con el 8086 que ya existe para el sector de arranque y los registros de sistema (`CR0`,
  `EFER`, la GDT, las tablas de páginas) a la vista en el tablero.

## 3. El curso en la plataforma

Las 5 partes del material pasan a ser 5 regiones. Cada ejemplo es un nodo, partido en más nodos si se complica
(regla de pedagogía sencilla). Cada nodo tiene micro-misiones con «Necesito ayuda» (`#### Pasos`).

| Región | Del material | Nova | Jefes (del material) |
|---|---|---|---|
| **R00 · Clase 0: La Forja** | 01 | sale del Gólem; Axón le forja el guantelete | — |
| **R01 · Los Anillos de Silicio** (32 bits) | 02–16 | Nova de Cobre | el Slime de los Anillos, el Troll de la Pila Torcida, el Dragón de las Dos Caras |
| **R02 · Supernova** (el salto a 64) | 17–22 | pasa a Supernova | el Ogro de la Pila Desalineada |
| **R03 · La Red de los Reinos** | 23–35 | Supernova; visita de Vex | el Liche de las Importaciones, el Gólem Congelado de las Ventanas, el Espectro Intruso (ganchos) |
| **R04 · Los Poderes de la Estrella** | 36–41 | Supernova; visita a Arcadia (Kira) | la Hidra Vectorial, el Dragón Supernova |
| **R05 · El Despertar** | 42–49 | la etapa 4, todavía sin diseño | el Guardián del Anillo 0, el Dragón del Despertar |

Cuenta estimada: unos 50 nodos y 250 micro-misiones (el 8086 tiene 27 y 143). Es el curso más largo, y va
**entero, en un solo curso** (las 6 regiones, en orden): El Despertar es la fase 8.

**Los ganchos (32–34), lineales en R03:** interceptar en el propio programa (IAT / `LD_PRELOAD`), inyectar
en **otro proceso propio** (`CreateRemoteThread` + `LoadLibrary`, `ptrace`) y leer un binario hecho para la
clase. Siempre sobre programas del curso, en el emulador o en una VM, con el enfoque del material: así
trabajan los depuradores, los mods y los antivirus, y así se detecta y se defiende un programa.

**Las pruebas fuera del navegador** (la DLL desde C++, C# y Python; la ventana real; el `.exe` sin que salte
el antivirus; el pendrive con UEFI) van como **guía con el paso a paso completo**, en Windows y en Linux: qué
bajar, qué comando, qué tiene que aparecer y qué hacer si no aparece (incluido cómo preparar el pendrive sin
borrar otro disco por error y cómo probarlo antes en QEMU). Se cierra con «Continuar»: no hay entrega.

**La Clase 0 con su `#### Requisitos`** (regla del 2026-12-14):

- **Bajar fasm.**
  - Windows: el zip de <https://flatassembler.net/download.php>, más el paso de sumarlo al PATH.
  - Linux: `fasm` del mismo lugar, o `sudo apt install fasm`.
- **Comprobar que quedó:** `fasm` sin nada muestra su versión.
- **El primer programa:** crear la carpeta y `hola.asm`, después `fasm hola.asm` y ejecutarlo (`./hola` o
  `hola.exe`), en los dos sistemas.
- **Opcional, para ver la CPU de verdad:** x64dbg en Windows y `gdb` en Linux.
- **Aclarar que es opcional:** todas las micro-misiones corren en el navegador. Lo de la compu es para los
  trofeos de «Para la compu».

## 4. Fases

| Fase | Qué | Se prueba con |
|---|---|---|
| 1 | Este documento y la historia (§ 5); las respuestas del docente | su lectura |
| 2 ✓ | Ensamblador fasm, CPU de 32 bits y Linux de mentira; el tablero nuevo y la herramienta libre *Herramientas → La Forja* | `probar-material.mjs`: los programas de Linux de la parte 1 (70/70, byte a byte); `probar-tablero.mjs` en Chrome |
| 3 ✓ | El Windows de 32 bits de mentira (consola y MessageBox) | los programas de Windows de la parte 1 (68/68, byte a byte y con su salida) |
| 4 ✓ | Clase 0 y R01 en `cursos/ensamblador-32-64/` | `probar-curso` + `app:simulate-course` |
| 5 ✓ | La CPU de 64 bits, las dos convenciones con sus fallas reales; R02 | la parte 2 del material (byte a byte), `probar-codificador`, `probar-cpu64`, `probar-curso` + `app:simulate-course` |
| 6 | Las bibliotecas, las ventanas y los ganchos de mentira (interceptar, inyectar en un proceso propio dentro del emulador, leer un binario); R03 | la parte 3 |
| 7 ✓ | Bloque 1: CPUID, SSE, AVX2 y números con coma. Bloque 2: el SDL de mentira y el juego; R04 | la parte 4 |
| 8 (bloque 1 ✓) | El arranque (modo real con el 8086, modo protegido y modo largo); R05 | la parte 5 (ya escrita en FullCursos: 42 a 49) |
| 9 ✓ | «Para la compu» (el `.zip` con fasm2) | Linux y Wine, como `probar-zip` de Videojuegos |
| 10 ✓ | **Imágenes y juego (2026-12-25):** las 478 escenas, el logo, el fotón, los 6 aspectos y el medallón de Nova, el medallón de Sinapsis, el fondo y el mapa de la Constelación; la taberna de la Estación (13 ítems, 3 de taller, 4 recetas), 12 premios nuevos de la historia, 12 lugares de expedición; 16 fichas en la Enciclopedia y las Referencias de los 64 nodos. El curso queda **activo**. Faltan el afiche y su temporada de inglés | la revisión del docente |

Las cinco partes del material ya están escritas en FullCursos.

## 5. La historia (borrador)

Dos fuentes no coinciden, y la propuesta las junta:

- **FullCursos** dice que la región es **la Constelación de Silicio** y que la mentora es **Sinapsis**, «la
  evolución de Axón», hecha de filamentos de luz cian.
- **La línea de tiempo** dice que **Axón** le forja a Nova el guantelete con su propio metal al dejarla
  salir.

**Propuesta: las dos cosas son el mismo momento.**

**La Clase 0.** Axón funde su último bronce para forjarle el guantelete a Nova. Al hacerlo, deja de ser un
cuerpo y queda como luz: **Axón se vuelve Sinapsis**.

> «Antes yo llevaba una orden por una sola fibra. Ahora salto de una a otra: te enseño los puentes.»

Sinapsis acompaña a Nova en todo el curso. Axón «de bronce» aparece en el recuerdo en cada «Del 8086 a
acá».

**Cada región:**

- **R01.** Los anillos de la Constelación son los anillos de protección. Nova vive en el anillo 3 y para
  todo tiene que pedir permiso: las llamadas al sistema. El guantelete prende una luz por cada registro
  que aprende.
- **R02.** El salto a 64 bits es su **Supernova**: cambia de cuerpo, aparecen el núcleo y el visor, y las
  8 luces pasan a ser **16 nanobots** en órbita. Ocho son registros nuevos (R8–R15) y despiertan uno por
  uno, a medida que los usa.
- **R03.** Recorre los reinos y sus bibliotecas: el libro flotante es la tabla de importaciones. Arma el
  «Panel de Nova» con ventanas, y **Vex** viene a ayudar, porque de pantallas sabe ella.
- **R04.** Descubre sus poderes (SIMD: 16 cosas a la vez) y pasa por **Ciudad Arcadia**, donde Kira la
  desafía a «Junta las gemas».
- **R05.** Toca el anillo 0 y enciende una máquina ella sola: **El Despertar**. Su forma final queda para
  diseñar.

**El bestiario sigue el del material,** con los mensajes reales de fasm explicados:

| Criatura | Qué error es | Ejemplos |
|---|---|---|
| Slime | la sintaxis | — |
| Goblin | los tamaños | *operand sizes do not match* |
| Esqueleto | un nombre que no existe | *undefined symbol* |
| Orco | salirse de la memoria | *segmentation fault*, *access violation* |
| Ogro | la lógica | las banderas o la convención mal usadas |
| Troll | la pila | desbalanceada, desalineada o sin *shadow space* |
| Liche | las bibliotecas: un nombre que nadie ofrece | *undefined reference*, «no se encontró el punto de entrada» |
| Dragón | el jefe de cada región | — |

Cuando el docente responda § 8, la historia va a [historias/ensamblador-32-64.md](historias/) con sus
personajes en PERSONAJES.md, y se recorre la lista de [ALTA-DE-CURSOS-Y-PERSONAJES.md](ALTA-DE-CURSOS-Y-PERSONAJES.md).

## 6. Lo que se reutiliza

- **El tablero:** `<x-asm-board>` y la sesión paso a paso de `runners/asm8086/session.js`, con la ventana
  flotante incluida.
- **La comprobación:** `App\Support\AsmState`, ampliado a los registros de 32 y 64 bits.
- **Los cursos que se comprueban solos y las consultas desde la micro-misión** con la solución al lado
  (D110). Las ayudas de D123.
- **La carpeta de mentira de C** (D98) y las ventanas flotantes de Herramientas.
- **El `.zip` de «Para la compu»:** `sdl-zip.js` y `react-zip.js` sirven de molde.

## 7. Riesgos

- **El tamaño:** es el emulador más grande de la plataforma. Por eso las fases van por partes y cada una se
  prueba contra los programas del material antes de escribir los nodos.
- **Las macros de fasm:** se arman por dentro las del material y no el lenguaje de macros completo. Si un
  alumno copia un ejemplo de internet con macros raras, el mensaje tiene que decir que eso corre en su compu
  con «Para la compu».
- **Los antivirus:** los `.exe` del alumno en Windows llevan `prolijo.inc`, la decisión del material, para
  que nadie tenga que apagar el antivirus.

## 8. Decisiones del docente (2026-12-14)

| Pregunta | Decisión |
|---|---|
| Nombres | **la Constelación de Silicio** y **Sinapsis**: Axón se transforma en ella al forjarle el guantelete a Nova |
| Uno o dos cursos | **uno, con todo el contenido** (R00–R05). Lo cursan adultos (recibidos y universitarios) |
| Ganchos | **entran enteros, en el camino lineal de R03**, con inyección en un proceso propio: pedagógico, claro y todo explicado |
| Moneda | **fotones** |
| Trofeos reales | **guía con el paso a paso completo** para probarlo en la compu, y «Continuar»; sin entrega |
