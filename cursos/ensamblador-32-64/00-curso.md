# CURSO

```meta
slug: ensamblador-32-64
titulo: Ensamblador 32/64: La Constelación de Silicio
lenguaje: x86
nivel: intermedio
descripcion_corta: Ensamblador x86 de 32 y 64 bits con fasm, para Linux y para Windows: lo que pasa de verdad cuando un programa le habla al sistema, con un emulador en tu navegador.
precio_raiz: 0
dias_abono: 30
destacado: si
proximamente: no
publicado: si
requiere: ensamblador:R04-N04
```

### Descripción

Seguí a **Nova** fuera del Gólem. En el 8086 aprendiste a mover palancas de a una dentro de una máquina de 1981. Ahora vas a programar **la CPU de tu compu**: el **x86 de 32 y de 64 bits**, con **fasm**, para **Linux y para Windows a la par**.

Vas a ver lo que pasa de verdad cuando un programa le habla al sistema operativo: cómo se arma un `.exe` y un ejecutable de Linux, cómo se llama a una función de Windows, qué es la pila de una función de C por dentro, cómo trabajan los depuradores, las bibliotecas, las ventanas y los ganchos, y cómo arranca una PC sin sistema.

Todo se hace acá mismo, en el **tablero de Nova**: escribís el programa, lo ejecutás de a una orden y ves los registros (de 32 y de 64 bits), las banderas, la memoria, la pila y la **bitácora del sistema** (cada pedido a Linux o a Windows, con su respuesta). Adentro hay un Linux y un Windows de mentira, así que no hace falta instalar nada. El mismo código corre igual con fasm en tu compu.

**Para quién es:** para quien terminó **Ensamblador 8086**. Es un curso para adultos: entra todo el contenido, explicado paso a paso. Las pruebas que se hacen fuera del navegador (la DLL desde otros lenguajes, el pendrive que arranca la PC) van con su guía completa para hacerlas en tu compu.

> Qué hace falta: este navegador. Para practicar también en tu compu, fasm (la Clase 0 explica cómo instalarlo en Linux y en Windows).

### Temario

- La Forja: fasm en Linux y en Windows, el primer ejecutable de verdad en los dos sistemas
- Los Anillos de Silicio (32 bits): registros de 32 bits, memoria plana, llamadas al sistema de Linux y funciones de Windows, datos y direcciones, depuradores, aritmética, decisiones, cadenas, la pila, convenciones de llamada, macros y un mismo programa para los dos sistemas
- Anatomía de un ejecutable: ELF y PE por dentro, leídos desde el propio programa
- Supernova (64 bits): los registros nuevos, las dos convenciones de llamada de 64 bits y la pila alineada
- La Red de los Reinos: bibliotecas, asm con C, tu propia DLL, ventanas, procesos, interceptar, inyectar en un proceso propio y leer un binario ajeno
- Los Poderes de la Estrella: CPUID, SSE y AVX2 (16 y 32 datos por orden), medir con el contador de la CPU, números con coma, y un juego entero con SDL2: ventana, teclado, choques y récord
- El Despertar: arrancar una PC sin sistema operativo. El sector de arranque y la BIOS, cargar el resto del disco, modo real, protegido y largo, las tablas de páginas, y atender el reloj, el teclado y los errores; después, UEFI (texto, pantalla de puntos, teclado y reloj del firmware), tu propio `/init` como primer proceso de Linux, un juego que arranca la PC y la guía para llevarlo a un pendrive

# DICCIONARIO

| clave | singular | plural | género | descripción | historia | ámbito |
|---|---|---|---|---|---|---|
| coin.course | fotón | fotones | m | La luz de Nova, que ahora brilla como una estrella. | | curso |
| mentor.name | Sinapsis | | f | Axón transformado: una red de filamentos de luz cian que conecta en vez de obedecer. | Al forjarle el guantelete a Nova con su último bronce, Axón dejó de ser un cuerpo. Lo que quedó es una red de luz que toma forma de gólem cuando habla, con un núcleo de bronce chiquito en el centro. Su lema sigue siendo «Yo no adivino», y suma otro: «Una orden ya no viaja sola: cruza puentes». | curso |
| world.region | La Constelación de Silicio | | f | El cielo de máquinas conectadas donde la lengua arcana es el ensamblador x86 de 32 y 64 bits. | | curso |
| story.course_intro | La Forja | | f | | Al final del 8086, Axón dio su primer paso en siglos y Nova descubrió que podía proyectarse fuera del bronce. El rayo del vitral que la encendió sigue brillando hacia arriba, y Nova quiere seguirlo.<br><br>Axón funde su último bronce, lo mezcla con el cobre de las Forjas y le forja un **guantelete** con ocho luces apagadas, una por cada registro de 32 bits. Por primera vez, Nova tiene un cuerpo propio: es **Nova de Cobre**. Y Axón, sin cuerpo, se vuelve **{mentor}**.<br><br>Juntas suben por el rayo hasta **{region}**, donde un sistema operativo cuida cada máquina y para todo hay que pedirle permiso. | curso |
| story.branch_completed | ¡Otra luz del guantelete! | | f | | Una luz nueva se prende en el guantelete. —Ya no muevo palancas —dice Nova—. Ahora cruzo puentes. —{mentor} brilla un poco más fuerte, que es su forma de sonreír. | curso |
| story.course_completed | El Despertar | | m | | Nova toca el anillo 0 y una máquina apagada se enciende sola, sin sistema operativo, porque ella se lo ordenó desde el primer byte.<br><br>—Yo no adivino —dice {mentor}—. Pero esto no lo había visto nunca. | curso |
| story.portal_piece | La luz que sigue subiendo | | f | La pieza del misterio del portal que se lee al terminar este curso (Mis Crónicas). | Desde el anillo 0 se ve de dónde sale el rayo del vitral: no viene de una sola máquina, sino de todas las que están conectadas en la Constelación. Alguien las encendió a la vez, y todas apuntan al portal. | curso |
| beast.slime | slime | slimes | m | Nace de los errores de sintaxis: una instrucción mal escrita, una coma o un corchete que falta. | fasm no adivina: si una orden está mal escrita, se para y dice dónde. Los slimes se esconden en las letras cambiadas («illegal instruction») y en los nombres que son palabras reservadas. | curso |
| beast.goblin | goblin | goblins | m | Nace de los tamaños que no coinciden: un byte en un registro de 32 bits, una memoria sin dword ni byte. | Los goblins mezclan cajones chicos con registros grandes. «Operand sizes do not match», gritan, o «operand size not specified». | curso |
| beast.skeleton | esqueleto | esqueletos | m | Nace de los nombres que no existen: una etiqueta, una variable o una función de Windows mal escrita. | Los esqueletos son nombres sin cuerpo: «undefined symbol». | curso |
| beast.orc | orco | orcos | m | Nace de salirse de la memoria: escribir donde no se puede, leer una dirección que no existe. | Los orcos viven donde terminan los permisos: Linux los llama «segmentation fault» y Windows, «access violation». | curso |
| beast.ogre | ogro | ogros | m | Nace de los errores de lógica: el programa corre y da otra cosa. | El ogro no hace ruido: la CPU obedece perfecto… la orden equivocada. Se esconde en las banderas mal leídas y en el signo que nadie miró. | curso |
| beast.troll | troll | trolls | m | Nace de la pila mal manejada: desbalanceada, desalineada o pisada. | El troll vive en la pila: un push de más y la función vuelve a cualquier lado. | curso |
| beast.dragon | dragón | dragones | m | Guardián de los jefes: un programa grande hecho de piezas chicas. | Un dragón no se vence de un golpe. Se lo divide en partes, se vence cada una y recién entonces cae. | curso |
| beast.lich | Liche de las Importaciones | Liches de las Importaciones | m | Nace de los nombres que un programa pide y nadie ofrece: la biblioteca que falta, la DLL equivocada, el orden al enlazar. | Fue el bibliotecario de la Red de los Reinos. Perdió el catálogo y se quedó juntando, en miles de cajoncitos, los nombres que nadie reclama: «undefined reference». | curso |
| beast.golem | Gólem Congelado de las Ventanas | Gólems Congelados de las Ventanas | m | Nace de una ventana que no vuelve a su cola de mensajes: la que «no responde», la que no se cierra, la que nadie ve. | Atendía el mostrador del Reino de las Ventanas. Un día le pidieron contar todos los copos de nieve, se puso a contar sin levantar la cabeza y se congeló con la mano en alto. | curso |
| beast.espectro | Espectro Intruso | Espectros Intrusos | m | Nace de la libreta de direcciones cambiada: el casillero de la IAT o la GOT que ahora apunta a otra función, sin que nadie tocara el `call`. | No camina: está, y después está en otro lado. Cambia el papelito que dice dónde vive cada función, y el programa llama a quien el Espectro quiera. Se lo descubre preguntándole al sistema dónde vive de verdad cada función. | curso |
| beast.hidra | Hidra Vectorial | Hidras Vectoriales | f | Nace de hacer de a uno lo que se puede hacer de a muchos, y de los casilleros mal contados: el ancho equivocado, la suma que da la vuelta, el poder que la CPU no tiene. | Dieciséis cabezas que cuidan las fotos del Observatorio y le suman luz a cada punto, cada una a su tiempo. Estaba cansada, no enojada. Nova le enseñó a contestar una sola orden, todas juntas. La cabeza más chica se llama Coma. | curso |
| beast.guardian | Guardián del Anillo 0 | Guardianes del Anillo 0 | m | Nace de lo que llama y nadie atiende: el latido del reloj, una tecla o un error sin quien los reciba. Termina en triple falta. | Una armadura colosal sentada ante la última puerta. Hace cuarenta años que atiende todo él solo: el reloj con una mano, el teclado con la otra y los errores con el pie. Parecía un enemigo y estaba cansado. Nova le enseñó a anotar quién atiende cada cosa, y ahora duerme entre una llamada y la otra. | curso |

## R00-N01 · Clase 0 · La Forja

```meta
tipo: raiz
criatura: slime
temas: prog.entorno, maq.registros, maq.llamadas-sistema
usa: maq.numeracion, maq.memoria, maq.interrupciones
```

### Crónica

El Gólem quedó quieto, con la rodilla doblada a medio paso. Adentro del pecho, el núcleo late despacio.

—Seguís mirando para arriba —dice {mentor}, que todavía se llama Axón y todavía es de bronce—. El rayo del vitral.

—Quiero ir —dice Nova—. Pero cada vez que me alejo de vos, me apago.

Axón no contesta. Abre su pecho, saca el último bronce que le queda, lo funde con el cobre de las Forjas y lo martilla sobre el yunque hasta darle forma: un **guantelete** con ocho lucecitas apagadas.

—Una por cada palanca nueva —dice—. Ahora son de 32 bits.

Nova se lo pone, y por primera vez **pisa el piso**. Es **Nova de Cobre**. Cuando se da vuelta, el Gólem ya no está: en su lugar flota una red de filamentos de luz cian con un núcleo de bronce chiquito en el centro.

—Antes yo llevaba una orden por una sola fibra —dice la red—. Ahora salto de una a otra. Llamame **Sinapsis**: te voy a enseñar los puentes.

### Objetivos

Conocer **fasm**, el ensamblador del curso, y lo que cambia del 8086 a una máquina de 32 bits con un
sistema operativo de verdad: los registros de 32 bits (`EAX`, `EBX`…), los programas de **Linux**
(formato ELF, pedidos con `int 0x80`) y los de **Windows** (formato PE, pedidos con funciones de una DLL).
Al final vas a haber escrito tu primer programa para los dos sistemas, y vas a saber terminarlo con un
**código de salida**.

### Antes de empezar

- **Ensamblador 8086**: registros, `mov`, hexadecimal, `int 21h`, `db` y las etiquetas.
- Nada más: todo corre acá, en el navegador. Si querés practicar también en tu compu, abajo, en **Requisitos**, está qué instalar.

### Explicación

#### Requisitos: qué instalar en tu compu
Para hacer el curso **no hace falta instalar nada**: el tablero de Nova corre en el navegador, con un Linux y un Windows de mentira adentro. Esto es **para practicar también en tu compu**, con las mismas herramientas que usa la gente que programa en ensamblador.

**El camino corto: el botón «Para la compu».** Está arriba de la consola del tablero. Elegís Windows o Linux y baja un `.zip` con tu programa y el ensamblador ya incluido:
1. Descomprimilo (clic derecho → *Extraer todo*). Desde adentro del `.zip` no anda.
2. En Windows, doble clic en `Armar.bat`. En Linux, abrí una terminal en esa carpeta y escribí `./armar.sh`.
3. Tiene que aparecer el mismo texto que en el tablero.

**El camino completo: instalarlo vos.** Sirve para programar en tu compu sin pasar por la página, y es lo que sigue.

**fasm** (*flat assembler*): el ensamblador del curso. Es gratis, ocupa menos de 1 MB y no necesita instalador. La página oficial es <https://flatassembler.net/download.php>.

**En Windows:**
1. En la página de descargas, bajá **flat assembler for Windows** (un `.zip`).
2. Descomprimilo en `C:\fasm` (clic derecho → *Extraer todo* → escribí `C:\fasm`). Adentro tiene que quedar `C:\fasm\FASM.EXE` y la carpeta `C:\fasm\INCLUDE`.
3. Sumalo al **PATH** (la lista de carpetas donde Windows busca los programas) y decile dónde están sus archivos de Windows: abrí una consola (tecla Windows, escribí `cmd`, Enter) y escribí:
   ```
   setx PATH "%PATH%;C:\fasm"
   setx INCLUDE "C:\fasm\INCLUDE"
   ```
   Cerrá esa consola y abrí otra: los cambios valen para las consolas nuevas.
4. **Para comprobar que quedó:** escribí `fasm` y Enter. Tiene que aparecer `flat assembler  version 1.73…` y cómo se usa.

**En Linux** (Ubuntu, Mint, Debian…):
1. En la página de descargas, bajá **flat assembler for Linux** (un `.tgz`), o instalalo con `sudo apt install fasm` si tu distribución lo trae.
2. Si bajaste el `.tgz`, descomprimilo y copiá el programa a una carpeta del PATH:
   ```bash
   tar xzf fasm-*.tgz
   sudo cp fasm/fasm /usr/local/bin/
   ```
3. **Para comprobar que quedó:** `fasm` en la terminal tiene que mostrar `flat assembler  version 1.73…`.

**Tu primer programa en la compu:**
1. Creá una carpeta para el curso (`mkdir forja` y `cd forja`, o con el Explorador) y adentro un archivo de texto `hola.asm`.
2. Pegale el código de la micro-misión **El primer mensaje** (el de Linux) o **La otra cara** (el de Windows), ya resuelto.
3. Ensamblalo y ejecutalo:
   - Linux: `fasm hola.asm hola` y después `./hola` (el `./` dice que el programa está en esta carpeta). `echo $?` muestra el código de salida.
   - Windows: `fasm hola.asm hola.exe` y después `hola.exe`. `echo %errorlevel%` muestra el código de salida.
4. Tiene que aparecer el mismo texto que en el tablero. fasm escribe el ejecutable completo él solo: no hace falta ningún otro programa.

> **«Windows protegió su PC».** SmartScreen puede avisar la primera vez que corrés un `.exe` hecho por vos, porque no tiene firma digital. Es normal: *Más información → Ejecutar de todas formas*. Si tenés otro antivirus y te borra tus `.exe`, agregá **la carpeta del curso** como excepción (no lo apagues entero).

**Cada sistema corre lo suyo.** En Linux se ejecutan los programas de Linux, y en Windows, los de Windows. Para probar los de Windows en Linux está **Wine** (`sudo apt install wine` y `wine hola.exe`); los de Linux en Windows, con **WSL** (`wsl --install` en una consola de administrador, y adentro, `sudo apt install fasm`).

**Opcional, para ver la CPU de verdad** (lo usamos en el nodo de los depuradores): **x64dbg** en Windows (<https://x64dbg.com>, se descomprime y listo; trae x32dbg para los de 32 bits) y **GDB** en Linux (`sudo apt install gdb`).

> Algunos programas del curso usan el **grimorio** (un archivo con rutinas para mostrar números y leer el teclado) o la **capa de plataforma**. En el tablero vienen incluidos. Para tu compu, tocá **Para la compu**, arriba de la consola del tablero: baja un `.zip` con tu programa, esos archivos y el ensamblador adentro.

#### Del 8086 a acá: qué cambia
| | Ensamblador 8086 | Desde ahora |
|---|---|---|
| Dónde corre | una PC de 1981 emulada | tu sistema operativo de verdad: Linux o Windows |
| El ejecutable | `.EXE` de DOS | **ELF** (Linux) y **PE** (el `.exe` de Windows) |
| El ensamblador | emu8086 | **fasm** |
| Pedirle cosas al sistema | `int 21h` | Linux: `int 0x80` · Windows: funciones de una DLL |
| Los registros | de 16 bits (`AX`) | de **32 bits** (`EAX`) y, desde Supernova, de 64 (`RAX`) |

Lo que ya sabés **sigue valiendo**: los registros, las banderas, la pila y los saltos son los mismos, solo que más grandes. Lo nuevo es que hay un sistema operativo de verdad al que hay que pedirle permiso para todo.

#### Los registros de 32 bits: las luces del guantelete
Cada registro del 8086 creció al doble: de 16 a **32 bits**. El nuevo lleva una **E** adelante (de *extended*, extendido): `AX` pasa a ser `EAX`, `BX` pasa a ser `EBX`, y así. Cada uno guarda un número de 0 a 4.294.967.295 (o de −2.147.483.648 a 2.147.483.647 con signo).

| De 32 bits | Adentro (16) | Para qué se usa sobre todo |
|---|---|---|
| `EAX` | `AX` (`AH`, `AL`) | cuentas, resultados y el número del pedido al sistema |
| `EBX` | `BX` (`BH`, `BL`) | datos y direcciones |
| `ECX` | `CX` (`CH`, `CL`) | contador de los bucles |
| `EDX` | `DX` (`DH`, `DL`) | datos y la otra mitad de una cuenta grande |
| `ESI`, `EDI` | `SI`, `DI` | de dónde y adónde, en las cadenas |
| `ESP`, `EBP` | `SP`, `BP` | la pila |

`AX` sigue existiendo: es la **mitad de abajo** de `EAX`. El nodo de los registros lo muestra con detalle. `mov` funciona igual que en el 8086:

```asm
mov eax, 5          ; EAX = 5
mov ebx, eax        ; EBX = EAX (copia)
```

#### Hexadecimal con 0x
fasm entiende el hexadecimal de las dos formas: `0FFh` (como en el 8086) y `0xFF` (como en C, Python y casi toda la documentación de Linux y Windows). Desde ahora usamos `0x`: `0x2A` es 42, y `0x80` es 128. El tablero muestra los registros con sus **8 cifras** hexadecimales (32 bits = 8 cifras de 4 bits): `0000002Ah`.

#### Un programa de Linux
```asm
format ELF executable 3         ; qué fabricar: un ejecutable de Linux de 32 bits
entry inicio                    ; por dónde arranca: la etiqueta inicio

segment readable executable     ; el código: se lee y se ejecuta
inicio:
        ; ... TUS ÓRDENES VAN ACÁ ...

fin:
        mov     eax, 1          ; pedido 1: exit (terminar)
        mov     ebx, 0          ; el código de salida
        int     0x80            ; «Sistema: hacé lo que te pido»
```

- **`format ELF executable 3`** le dice a fasm que fabrique un **ELF**, el formato de los programas de Linux. El 3 significa Linux.
- **`entry inicio`** dice cuál es la primera orden que corre: la que está en la etiqueta `inicio`.
- **`segment readable executable`** abre un **segmento**, un pedazo de memoria con permisos: este se puede leer (*readable*) y ejecutar (*executable*), pero no escribir. Los datos van en otro, `segment readable writeable`.
- **`int 0x80`** es el `int 21h` de Linux: le pasa el control al sistema operativo. En `EAX` va el número del pedido (1 es *exit*, terminar; 4 es *write*, escribir) y en `EBX`, `ECX` y `EDX`, los datos.

Ya **no hay `mov ax, @data`**: en 32 bits toda la memoria es una sola calle larga (la **memoria plana**) y el sistema se encarga de los segmentos.

#### Un programa de Windows
Windows **no atiende `int 0x80`**: para pedirle algo hay que llamar a una **función** de una biblioteca del sistema, una **DLL** (*Dynamic Link Library*, biblioteca de enlace dinámico). `KERNEL32.DLL` tiene las funciones de la consola, los archivos y la memoria; `USER32.DLL`, las de las ventanas.

```asm
format PE console 4.0           ; un .exe de Windows de 32 bits, de consola
entry inicio
include 'win32a.inc'            ; los nombres de Windows y la macro invoke

section '.text' code readable executable
inicio:
        invoke  ExitProcess, 0  ; terminar con el código 0

section '.idata' import data readable       ; qué funciones le pide a cada DLL
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

- **`format PE console 4.0`**: un **PE** (*Portable Executable*), el formato de los `.exe`. `console` es con la ventana negra; `GUI`, con ventanitas.
- **`include 'win32a.inc'`** trae los nombres de Windows (`MB_OK`, `STD_OUTPUT_HANDLE`…) y la macro **`invoke`**, que llama a una función con sus datos: `invoke ExitProcess, 0` es «llamá a ExitProcess con un 0».
- En Windows las partes se llaman **secciones** (`section`) y tienen nombre: `.text` es el código.
- **`section '.idata'`** es la **tabla de importaciones**: la lista de funciones que el programa usa de cada DLL. Cuando Windows carga el programa, busca cada una y anota su dirección.

#### El código de salida
Todo programa termina con un **número** que le deja al sistema: el **código de salida**. Por costumbre, 0 quiere decir «todo bien» y cualquier otro, «algo pasó». En Linux va en `EBX` antes del `int 0x80` con `EAX = 1`; en Windows, es el dato de `ExitProcess`. Los scripts y los otros programas lo usan para saber si el programa anduvo.

#### El tablero de Nova y la etiqueta `fin:`
El tablero muestra las ocho luces del guantelete (los registros de 32 bits), las banderas, la memoria, la pila y la pestaña **Sistema**: la **bitácora** con cada pedido que el programa le hizo a Linux o a Windows, con sus datos y su respuesta.

En las micro-misiones, el tablero mira cómo quedaron los registros **cuando Nova llega a `fin:`**, justo antes de terminar. Con **Paso a paso** ejecutás una orden por vez y se ilumina lo que cambió.

### Código de ejemplo

```asm
; La Forja: el primer mensaje de Nova en Linux, 32 bits.
format ELF executable 3                 ; ejecutable ELF de 32 bits para Linux
entry inicio                            ; la primera instruccion que corre

segment readable executable             ; aca va el codigo
inicio:
        mov     eax, 4                  ; pedido 4 del sistema: write (escribir)
        mov     ebx, 1                  ; donde: 1 = la pantalla (salida estandar)
        mov     ecx, mensaje            ; que: la direccion del texto
        mov     edx, largo              ; cuanto: la cantidad de bytes
        int     0x80                    ; "Sistema: hace lo que te pido"

        mov     eax, 1                  ; pedido 1: exit (terminar)
        mov     ebx, 0                  ; codigo de salida 0 = todo bien
        int     0x80

segment readable writeable              ; aca van los datos
mensaje db 'Nova: hola desde 32 bits (Linux)', 10
largo   = $ - mensaje                   ; el ensamblador cuenta los bytes por nosotros
```

### Salida esperada

```
Nova: hola desde 32 bits (Linux)
```

### ¿Para qué sirve?

Cada programa que corrés en tu compu, escrito en C, en Python o en C#, termina siendo un ejecutable como estos: un ELF en Linux, un PE en Windows, con órdenes de la CPU x86 adentro y pedidos al sistema operativo. Saber leerlos sirve para entender por qué un programa falla o es lento, para la **seguridad informática** (analizar un programa sin su código fuente, entender cómo trabajan los antivirus), para escribir las partes más rápidas de un juego o de un sistema, y para entender qué hace de verdad una computadora cuando arranca.

### Errores habituales

**Slime: una instrucción mal escrita** (`mvo` en vez de `mov`). fasm se para y muestra la línea:
```
Processed: mvo eax, 1
Error: illegal instruction.
```

**Esqueleto: un nombre que no existe** (`mov ecx, mensage` en vez de `mensaje`):
```
Error: symbol 'mensage' is undefined or out of scope.
```

**Ogro: te olvidaste de terminar.** Si sacás el `int 0x80` con `EAX = 1`, la CPU sigue ejecutando **lo que haya en memoria** después del código, y el programa explota: en Linux, *Violación de segmento* (código de salida 139); en Windows, *dejó de funcionar*. Todo programa tiene que pedirle al sistema que lo termine.

**Troll: querer ejecutar un `.exe` en Linux** (o un programa de Linux en Windows):
```
bash: ./hola.exe: Permiso denegado
```
Cada sistema tiene su formato de ejecutable. En Linux, los `.exe` se corren con `wine hola.exe`.

**Orco: «no se reconoce como un comando».** La consola no sabe dónde está fasm: revisá el paso del PATH de los Requisitos y abrí una consola **nueva**.

### Prueba del sello

- ¿Qué diferencia hay entre `AX` y `EAX`? ¿Cuántas cifras hexadecimales tiene un registro de 32 bits?
- ¿Qué significan `readable`, `writeable` y `executable`?
- En Linux, ¿qué va en `EAX` para terminar el programa? ¿Y dónde va el código de salida?
- ¿Por qué un programa de Windows no usa `int 0x80`? ¿Qué es una DLL?
- ¿Para qué sirve la sección `.idata`?

### Referencias

- [Descargar fasm](https://flatassembler.net/download.php) · la página oficial, para Linux y para Windows
- [Manual de fasm](https://flatassembler.net/docs.php?article=manual) · las directivas y los formatos · la página oficial, en inglés
- [x64dbg](https://x64dbg.com/) · un depurador gratuito para Windows, con ventanas · la página oficial, en inglés

### Micro-misión R00-N01-P1 · La primera luz del guantelete

```meta
lugar: La Forja, al pie del Gólem
personajes: Nova, Sinapsis, Gheco
carta: mov de 32 bits | mov eax, 5 · pone un 5 en el registro de 32 bits EAX · como mov ax, 5 en el 8086
recompensa: xp 10, oro 10
item: Guantelete de la Forja
```

#### Escena
Nova levanta el brazo. En el guantelete hay ocho lucecitas apagadas, y la primera dice **EAX**. —¿Cómo se prende? —pregunta.

—Igual que una palanca de Axón —dice Sinapsis—. Solo que ahora es más grande.

#### Gheco sugiere
Del 8086 ya conocés `mov ax, 5`. Ahora el registro creció a **32 bits** y se llama `EAX` (la **E** es de *extended*, extendido). La orden es la misma:

```asm
mov eax, 5
```

El programa tiene una forma nueva: `format ELF executable 3` arriba (es un programa de **Linux**), `entry inicio` (empieza en la etiqueta `inicio`) y, abajo de `fin:`, las tres órdenes que le piden al sistema que lo termine. Por ahora no hace falta entenderlas: vos escribís **en el medio**, donde está el `___`.

#### Desafío
Completá la orden para que **EAX** quede en **5** cuando Nova llegue a `fin:`. Después probá **Paso a paso** y mirá cómo se prende la luz de EAX.

#### Pasos
1. Buscá la línea `mov eax, ___`.
2. Cambiá `___` por `5`, y queda `mov eax, 5`.
3. Tocá **Ejecutar**: en el tablero, EAX tiene que valer `00000005h`.
4. Probá **Paso a paso** para ver cómo cambia EAX.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, ___

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Estado esperado
```
EAX = 5
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 5

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Al superarla
La primera luz del guantelete se prende, cian. Nova abre y cierra la mano. —Es mía —dice—. Esta mano es mía.

#### Imagen
- Una forja de piedra al pie de un gólem de bronce gigante, quieto, con un yunque al frente y brasas naranjas.
- Nova de Cobre (chica de 15 años, capa corta y técnica, túnica cerrada sobre calzas, placas de cobre en hombros y pecho con neón cian, pelo dorado que flota, ojos cian, cuello alto) levanta el brazo con el guantelete de cobre: la primera de sus ocho luces se enciende cian.
- Sinapsis (figura alta hecha de filamentos de luz cian, con un núcleo de bronce chiquito en el centro y un único ojo redondo de luz) mira desde atrás del yunque; Gheco sentado en el hombro de Nova.

### Micro-misión R00-N01-P2 · Dos luces a la vez

```meta
lugar: La Forja
personajes: Nova, Gheco
carta: mov entre registros | mov ebx, eax · EBX recibe una copia de EAX · EAX no cambia
recompensa: xp 10, oro 10
```

#### Escena
—¿Y si quiero que la segunda luz, la de EBX, tenga lo mismo que la primera? —pregunta Nova—. ¿Me tengo que acordar del número?

#### Gheco sugiere
No hace falta: `mov ebx, eax` **copia** en EBX lo que tiene EAX, como `b = a` en Python. EAX no se vacía.

#### Desafío
EAX ya tiene un 0x2A (un 42). Completá la segunda orden para que **EBX** también quede en 42, **sin escribir el número**.

#### Pasos
1. Buscá la línea `mov ___, ___`, debajo de `mov eax, 0x2A`.
2. El primer `___` es adónde va el dato: `ebx`.
3. El segundo es de dónde sale: `eax`.
4. Queda `mov ebx, eax`. Tocá **Ejecutar**: EAX y EBX tienen que valer `0000002Ah`.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 0x2A
        mov     ___, ___

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Estado esperado
```
EAX = 42
EBX = 42
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 0x2A
        mov     ebx, eax

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Al superarla
Dos luces prendidas, y las dos marcan lo mismo: `0000002Ah`. —Cuarenta y dos —dice Gheco—. En hexa, 2A. Ya lo vas a leer sin pensar.

#### Imagen
- Primer plano del guantelete de cobre de Nova de Cobre, con ocho lucecitas en fila: las dos primeras encendidas en cian y un pequeño visor encima de cada una que dice 2A.
- Gheco (gecko de luz cian con antiparras, chiquito) señala la segunda luz con la patita.

### Micro-misión R00-N01-P3 · El primer mensaje

```meta
lugar: La Estación del Rayo
personajes: Nova, Sinapsis, Gheco
carta: write de Linux | EAX = 4 · EBX = 1 (la pantalla) · ECX = la dirección del texto · EDX = cuántos bytes · int 0x80
recompensa: xp 15, oro 15
```

#### Escena
Nova y Sinapsis suben por el rayo y llegan a una estación de luz, en el borde de la Constelación. Hay un cartel apagado.

—Para escribir en él hay que pedírselo al sistema —dice Sinapsis—. Como con DOS, pero con otros números.

#### Gheco sugiere
En Linux, escribir en la pantalla es el pedido número **4** (*write*). Va así:

| Registro | Qué lleva |
|---|---|
| `EAX` | 4: el número del pedido |
| `EBX` | 1: adónde (1 es la pantalla) |
| `ECX` | la **dirección** del texto (su nombre, sin corchetes) |
| `EDX` | cuántos bytes escribir |

Y después `int 0x80`. El texto está abajo, en el segmento de datos: `mensaje db '...', 10` (el **10** baja de renglón). `largo = $ - mensaje` lo cuenta fasm por vos: `$` es «la dirección de acá», así que acá menos el comienzo da el largo. `largo` no ocupa memoria: fasm lo reemplaza por el número.

#### Desafío
Completá los dos `___` para que el programa escriba el mensaje: en `ECX` va la dirección del texto y en `EDX`, su largo.

#### Pasos
1. Buscá `mov ecx, ___` y cambiá `___` por `mensaje` (el nombre del texto).
2. Buscá `mov edx, ___` y cambiá `___` por `largo`.
3. Tocá **Ejecutar**: tiene que aparecer el mensaje.
4. Abrí la pestaña **Sistema** del tablero: ahí está el pedido `write` con sus datos.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, ___
        mov     edx, ___
        int     0x80

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
mensaje db 'Nova de Cobre: el guantelete se encendio', 10
largo   = $ - mensaje
```

#### Salida esperada
```
Nova de Cobre: el guantelete se encendio
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, mensaje
        mov     edx, largo
        int     0x80

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
mensaje db 'Nova de Cobre: el guantelete se encendio', 10
largo   = $ - mensaje
```

#### Al superarla
El cartel de la estación se enciende letra por letra. Sinapsis brilla. —Le pediste permiso al sistema, y te lo dio. Así va a ser todo, de acá en adelante.

#### Imagen
- Una estación de luz flotando en un cielo oscuro cruzado por pistas de luz que van y vienen entre estrellas, con un cartel de neón cian que se enciende letra por letra.
- Nova de Cobre (capa corta, placas de cobre con neón cian, guantelete con dos luces encendidas, pelo dorado que flota) mira el cartel; Sinapsis (red de filamentos de luz cian con núcleo de bronce y un ojo redondo) a su lado; Gheco en su hombro.

### Micro-misión R00-N01-P4 · El código de salida

```meta
lugar: La Estación del Rayo
personajes: Nova, Sinapsis
carta: el código de salida | Linux: EAX = 1, EBX = el código, int 0x80 · 0 = todo bien · se mira con echo $?
recompensa: xp 10, oro 10
```

#### Escena
—Cuando un programa termina —dice Sinapsis—, le deja un número al sistema. Un 0 quiere decir «todo bien». Los guardias de la estación esperan otro: el **7**, que quiere decir «llegó Nova».

#### Gheco sugiere
El pedido 1 (*exit*) termina el programa, y en **EBX** va el **código de salida**: el número que el programa le deja al sistema. En tu compu, en Linux, lo ves con `echo $?` justo después de ejecutarlo. En el tablero aparece en el estado como `código`.

#### Desafío
Hacé que el programa termine con el código **7** en vez de 0.

#### Pasos
1. Buscá las tres órdenes de abajo de `fin:`.
2. La del medio es `mov ebx, 0`: el código de salida.
3. Cambiá el `0` por `7`.
4. Tocá **Ejecutar**: el tablero tiene que decir que terminó con el código 7.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, mensaje
        mov     edx, largo
        int     0x80

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
mensaje db 'Nova pide permiso para pasar', 10
largo   = $ - mensaje
```

#### Salida esperada
```
Nova pide permiso para pasar
```

#### Estado esperado
```
código = 7
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, mensaje
        mov     edx, largo
        int     0x80

fin:
        mov     eax, 1
        mov     ebx, 7
        int     0x80

segment readable writeable
mensaje db 'Nova pide permiso para pasar', 10
largo   = $ - mensaje
```

#### Al superarla
El guardia de la estación, una silueta de luz con lanza, mira el número que dejó el programa y se corre. —Siete. Adelante.

#### Imagen
- La entrada de la estación de luz, con un guardia hecho de luz blanca con una lanza, frente a un arco de neón con un 7 grande encendido.
- Nova de Cobre pasa por el arco, decidida; Sinapsis flota detrás de ella.

### Micro-misión R00-N01-P5 · La otra cara: Windows

```meta
lugar: La Estación del Rayo, el andén de Windows
personajes: Nova, Sinapsis, Gheco
carta: WriteFile | invoke WriteFile, manija, texto, largo, escritos, 0 · escribe en la consola de Windows · la manija sale de GetStdHandle
recompensa: xp 15, oro 15
```

#### Escena
Del otro lado de la estación hay otro andén, con otro cartel. Nova le grita su `int 0x80`, pero el cartel ni se mueve.

—Este es el andén de **Windows** —dice Sinapsis—. Acá no se grita: se llama a una función de una biblioteca.

#### Gheco sugiere
Windows no atiende `int 0x80`. Para escribir en la consola se usan funciones de **KERNEL32.DLL**, con la macro **`invoke`** (llamar a una función con sus datos):

1. `invoke GetStdHandle, STD_OUTPUT_HANDLE` pide la **manija** de la pantalla: un número que la identifica (en Linux era el 1). La respuesta vuelve en **EAX**, y el programa la guarda en `pantalla`.
2. `invoke WriteFile, [pantalla], saludo, largo, escritos, 0` escribe: la manija (con corchetes, porque es **lo que hay guardado** en `pantalla`), la dirección del texto, su largo, dónde anotar cuántos bytes escribió y un 0.
3. `invoke ExitProcess, 0` termina.

En Windows, el renglón termina con **13, 10** (dos bytes, como en DOS).

#### Desafío
Falta la orden que escribe. Completá el `invoke WriteFile` con sus datos: la manija `[pantalla]`, el texto `saludo`, su largo `largo`, `escritos` y un `0`.

#### Pasos
1. Buscá la línea `invoke WriteFile, ___`.
2. Cambiá `___` por `[pantalla], saludo, largo, escritos, 0`.
3. Tocá **Ejecutar**: tiene que aparecer el saludo en la consola de Windows.
4. En la pestaña **Sistema** vas a ver los pedidos a KERNEL32: `GetStdHandle`, `WriteFile` y `ExitProcess`.

#### Código inicial
```asm
format PE console 4.0
entry inicio
include 'win32a.inc'

section '.text' code readable executable
inicio:
        invoke  GetStdHandle, STD_OUTPUT_HANDLE
        mov     [pantalla], eax
        invoke  WriteFile, ___

fin:
        invoke  ExitProcess, 0

section '.data' data readable writeable
pantalla dd 0
escritos dd 0
saludo   db 'Nova de Cobre: hola desde Windows', 13, 10
largo    = $ - saludo

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Salida esperada
```
Nova de Cobre: hola desde Windows
```

#### Solución
```asm
format PE console 4.0
entry inicio
include 'win32a.inc'

section '.text' code readable executable
inicio:
        invoke  GetStdHandle, STD_OUTPUT_HANDLE
        mov     [pantalla], eax
        invoke  WriteFile, [pantalla], saludo, largo, escritos, 0

fin:
        invoke  ExitProcess, 0

section '.data' data readable writeable
pantalla dd 0
escritos dd 0
saludo   db 'Nova de Cobre: hola desde Windows', 13, 10
largo    = $ - saludo

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Al superarla
El cartel del andén de Windows se enciende. —Mismo mensaje, otro camino —dice Sinapsis—. Eso es lo que vas a aprender: los dos caminos, a la par.

#### Imagen
- Un segundo andén de la estación de luz, con ventanas cuadradas de colores flotando y un cartel que se enciende en una consola negra.
- Nova de Cobre toca el cartel con la mano del guantelete; Sinapsis señala una biblioteca flotante a lo lejos; Gheco en su hombro.

### Micro-misión R00-N01-P6 · La ventanita de Windows

```meta
lugar: La Estación del Rayo, el andén de Windows
personajes: Nova, Sinapsis
carta: MessageBox | invoke MessageBox, 0, texto, título, MB_OK · muestra una ventanita y espera un botón · vive en USER32.DLL
recompensa: xp 15, oro 15
```

#### Escena
—En Windows también se puede pedir una ventana —dice Sinapsis—. Una de verdad, con su botón.

#### Gheco sugiere
`MessageBox` es una función de **USER32.DLL** que muestra una ventanita con un texto, un título y botones, y **espera** a que toques uno:

```asm
invoke MessageBox, 0, mensaje, titulo, MB_OK + MB_ICONINFORMATION
```

El 0 es «sin ventana dueña»; `MB_OK` pone el botón **Aceptar** y `MB_ICONINFORMATION`, el ícono de información. Los textos terminan con un **0**: así sabe Windows dónde terminan. `format PE GUI 4.0` es un programa **de ventanas**, sin consola negra.

En el tablero, la ventanita aparece y el programa espera: tocá **Aceptar** para que siga.

#### Desafío
Después de la ventanita, el programa tiene que terminar con el código **7**. Completá el `invoke ExitProcess`.

#### Pasos
1. Buscá la línea `invoke ExitProcess, ___`.
2. Cambiá `___` por `7`.
3. Tocá **Ejecutar**: aparece la ventanita de Nova. Tocá **Aceptar**.
4. El tablero tiene que decir que terminó con el código 7.

#### Código inicial
```asm
format PE GUI 4.0
entry inicio
include 'win32a.inc'

section '.text' code readable executable
inicio:
        invoke  MessageBox, 0, mensaje, titulo, MB_OK + MB_ICONINFORMATION

fin:
        invoke  ExitProcess, ___

section '.data' data readable writeable
titulo  db 'Nova', 0
mensaje db 'Hola desde 32 bits (Windows)', 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', user32, 'USER32.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
```

#### Estado esperado
```
código = 7
```

#### Solución
```asm
format PE GUI 4.0
entry inicio
include 'win32a.inc'

section '.text' code readable executable
inicio:
        invoke  MessageBox, 0, mensaje, titulo, MB_OK + MB_ICONINFORMATION

fin:
        invoke  ExitProcess, 7

section '.data' data readable writeable
titulo  db 'Nova', 0
mensaje db 'Hola desde 32 bits (Windows)', 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', user32, 'USER32.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
```

#### Al superarla
La ventanita se abre en el aire, con su ícono azul y su botón. Nova la toca y se cierra. —Dos sistemas, el mismo guantelete —dice—. Vamos.

Sinapsis señala hacia arriba, donde tres anillos de luz giran alrededor de un núcleo brillante: **los Anillos de Silicio**.

#### Imagen
- Una ventanita de Windows flotando en el aire de la estación de luz, con un ícono azul de información, el título «Nova» y un botón Aceptar.
- Nova de Cobre toca el botón con el dedo del guantelete; arriba, en el cielo, tres anillos de luz giran alrededor de un núcleo brillante.
- Sinapsis señala los anillos.
