# RAMA R02 · Supernova: el salto a 64 bits

```meta
tipo: tronco
posicion: 2
```

## R02-N01 · Hola, 64 bits: el modo largo

```meta
tipo: tema
criatura: ogre
padre: R01-N17
precio: 0
temas: maq.llamadas-sistema, maq.modo-protegido
usa: maq.registros, maq.memoria, prog.salida, prog.bucles
```

### Crónica

La luz blanca le sube a Nova por el brazo, le cruza el pecho y estalla.

No hace ruido. Primero se apagan todos los anillos. Después, en el medio de lo negro, queda una estrella. La estrella abre los ojos.

—¿Nova? —dice Gheco, agarrado a su hombro con las cuatro patas.

Está más alta. El cobre ya no está: lleva un abrigo largo con caminos de luz, un **núcleo** que late en el pecho y un visor fino sobre los ojos. Alrededor de la cintura giran **dieciséis nanobots**, como un anillo. Ocho brillan. Los otros ocho duermen.

—Las ocho luces del guantelete eran la mitad —dice Sinapsis—. Y cada una, la mitad de lo que podía ser. Bienvenida al **modo largo**, **Supernova**.

### Objetivos

Escribir tu primer programa de **64 bits** para Linux y entender cada cosa que cambió respecto del de 32: la
instrucción para llamar al sistema (**`syscall`**), los números de servicio, los registros donde van los datos
y qué registros se pierden en cada pedido.

### Antes de empezar

- El primer programa de 32 bits, línea por línea, y los pedidos al sistema con `int 0x80`.
- La bitácora del sistema (la pestaña **Sistema**), para ver qué se pidió de verdad.
- fasm2, instalado en el nodo de las macros, si practicás también en tu compu.

### Explicación

#### Por qué 64 bits
Con 32 bits se pueden numerar 4 GB de memoria, ni uno más. Hoy cualquier compu tiene más, y los sistemas que usás (Windows 11, Linux, macOS) son de 64 bits. Los programas de 32 siguen andando, pero son la excepción.

Los procesadores de 64 bits de las PC se llaman **x86-64** (también vas a leer **x64** o **AMD64**, porque lo diseñó AMD). No es otra máquina: es la de 32 bits **estirada**, igual que la de 32 fue la del 8086 estirada. Por eso todo lo que sabés sigue valiendo. Cuando la CPU trabaja así, se dice que está en **modo largo**.

#### Los registros, en una línea
`EAX` ahora es la mitad de abajo de **`RAX`**, que tiene 64 bits. Lo mismo con `RBX`, `RCX`, `RDX`, `RSI`, `RDI`, `RBP` y `RSP`. Y hay **ocho nuevos**: `R8` a `R15`. Son los nanobots dormidos, y los vamos a ir despertando.

Por ahora alcanza con una regla: **escribir en `EAX` deja en cero la mitad de arriba de `RAX`**. Por eso `mov eax, 1` deja `RAX = 1` entero.

#### Del 8086 a acá: el mismo pedido en tres épocas
| | 8086 (DOS) | 32 bits (Linux) | **64 bits (Linux)** |
|---|---|---|---|
| Qué se fabrica | `.model small` | `format ELF executable 3` | **`format ELF64 executable 3`** |
| Llamar al sistema | `int 21h` | `int 0x80` | **`syscall`** |
| Número de «escribir» | `AH = 09h` | `EAX = 4` | **`EAX = 1`** |
| Número de «terminar» | `AH = 4Ch` | `EAX = 1` | **`EAX = 60`** |
| 1.er dato | — | `EBX` | **`RDI`** |
| 2.º dato | `DX` | `ECX` | **`RSI`** |
| 3.er dato | — | `EDX` | **`RDX`** |

Si hacen falta más datos, siguen en `R10`, `R8` y `R9`. La respuesta vuelve en `RAX`.

> **¿Por qué cambiaron los números?** Cuando Linux pasó a 64 bits armaron la tabla de servicios de nuevo, sin arrastrar los viejos que ya nadie usaba. La de 32 bits sigue existiendo, con sus números. Por eso el mismo número quiere decir cosas distintas según la puerta que uses.

#### `syscall`: la puerta nueva
**`syscall`** (*system call*, «llamada al sistema») hace lo mismo que `int 0x80`: salta al sistema, que atiende el pedido y vuelve. Es más rápida porque no pasa por la tabla de interrupciones.

Esa velocidad tiene un precio. Para acordarse de por dónde volver, `syscall` **no usa la pila**: anota la dirección de vuelta en **`RCX`** y las banderas en **`R11`**. Lo que tuvieras ahí **se pierde**. Todos los demás registros quedan como estaban, salvo `RAX`, que trae la respuesta.

#### `lea`: la dirección, sin atarla a un lugar
En 32 bits escribías `mov ecx, saludo` para cargar la dirección de un texto. En 64 se usa **`lea rsi, [saludo]`**: «poné en `RSI` la dirección de `saludo`» (ya usaste `lea` en el inventario de los Anillos). Así el programa anda cargado en cualquier lugar de la memoria. En el nodo de las direcciones lo abrimos para ver cómo lo logra.

#### El prefijo REX
Andá de a una orden y tocá **Código máquina**. Algunas órdenes empiezan con un byte **`48`**: es el **prefijo REX**, un byte que le avisa a la CPU «esta orden usa registros de 64 bits». Las que usan registros de 32 no lo llevan: por eso, cuando el número entra en 32 bits, conviene `mov eax, 1` antes que `mov rax, 1`. Ocupa menos y deja lo mismo.

### Código de ejemplo

```asm
; Hola, 64 bits (Linux): el primer programa, ahora en modo largo.
format ELF64 executable 3               ; [1] que fabricar: un ejecutable ELF de 64 bits
entry inicio                            ; [2] por donde arranca (igual que en 32 bits)

segment readable executable             ; [3] segmento de CODIGO (igual que en 32 bits)
inicio:
        mov     eax, 1                  ; [4] servicio 1 = write   (en 32 bits era el 4)
        mov     edi, 1                  ;     donde: 1 = la pantalla       (antes en EBX)
        lea     rsi, [saludo]           ;     que: la DIRECCION del texto  (antes en ECX)
        mov     edx, largo_saludo       ;     cuantos bytes                (EDX, como antes)
        syscall                         ; [5] llamar al sistema            (antes int 0x80)

        mov     eax, 1                  ; [6] lo mismo con el segundo renglon
        mov     edi, 1
        lea     rsi, [lema]
        mov     edx, largo_lema
        syscall

        mov     eax, 60                 ; [7] servicio 60 = exit   (en 32 bits era el 1)
        mov     edi, 0                  ;     codigo de salida: 0  (antes en EBX)
        syscall

segment readable writeable              ; [8] segmento de DATOS (igual que en 32 bits)
saludo          db 'Nova: mi primer programa de 64 bits', 10
largo_saludo    = $ - saludo
lema            db 'Sinapsis: mismo puente, camino mas ancho.', 10
largo_lema      = $ - lema
```

### Salida esperada

```
Nova: mi primer programa de 64 bits
Sinapsis: mismo puente, camino mas ancho.
```

### ¿Para qué sirve?

Todo lo que corre hoy en una PC con Linux (el navegador, Python, un servidor web) termina haciendo `syscall`. El `print` de Python, el `printf` de C y el `console.log` de Node llegan, después de muchas vueltas, al mismo `write` número 1 que acabás de usar.

**Para probarlo en tu compu:** en Linux, `fasm2 hola64.asm hola64` y `./hola64`. El comando `file hola64` tiene que decir `ELF 64-bit`, y `strace ./hola64` muestra los pedidos, como la pestaña **Sistema**. Si tu compu tiene Windows, este programa corre adentro de **WSL** (lo instalaste en la Clase 0); el de Windows es el nodo que sigue.

### Errores habituales

**Ogro: los números de 32 bits.** Cambiar `int 0x80` por `syscall` y dejar `EAX = 4` para escribir y `EAX = 1` para terminar. En 64 bits el 4 es **`stat`** (preguntar por un archivo) y el 1 es **`write`**: el programa no escribe cuando creés, y **nunca termina**. La CPU sigue de largo por donde ya no hay código y Linux la corta.

**Ogro: el contador en `RCX`.** `syscall` lo pisa en cada vuelta: el bucle no termina nunca. Lo mismo con `R11`.

**Slime: `push eax`.** En 64 bits la pila va de a 8 bytes: `push rax`.

**Ogro: la puerta vieja.** `int 0x80` sigue abierta en un programa de 64 bits, pero es de 32: mira **solo la mitad de abajo** de cada registro. Con una dirección grande, como las de la pila, pide leer en cualquier lado.

### Prueba del sello

- ¿Qué instrucción reemplaza a `int 0x80`? ¿Qué dos registros pisa, y por qué?
- ¿En qué registros van el número de servicio y los tres primeros datos?
- ¿Por qué `write` es el 1 en 64 bits y el 4 en 32?
- ¿Qué pasa con la mitad de arriba de `RAX` cuando escribís en `EAX`?
- ¿Qué avisa el prefijo REX?

### Referencias

- [`syscall`](https://www.felixcloutier.com/x86/syscall) · por qué pisa RCX y R11 · referencia de órdenes x86, en inglés
- [Las convenciones de los pedidos a Linux](https://man7.org/linux/man-pages/man2/syscall.2.html) · qué registro lleva cada dato, en 32 y en 64 bits · el manual de Linux, en inglés
- [x86-64](https://es.wikipedia.org/wiki/X86-64) · la historia del salto a 64 bits · Wikipedia

### Micro-misión R02-N01-P1 · La puerta nueva

```meta
lugar: La Estrella recién nacida
personajes: Supernova, Sinapsis
carta: syscall | la puerta al sistema en 64 bits (antes int 0x80) · EAX = número de servicio
recompensa: xp 20, oro 20
```

#### Escena
La puerta que Nova usaba en los Anillos sigue ahí, vieja y angosta. Al lado se abre otra, tan alta que no se le ve el borde.

—Esta es la tuya —dice Sinapsis.

#### Gheco sugiere
En 64 bits, los pedidos a Linux salen por otra puerta: la instrucción **`syscall`** (*system call*, «llamada al sistema»). Se escribe sola, sin números ni registros al lado.

Los datos ya están puestos: el **servicio 1** es `write` (escribir), y van la pantalla en `EDI`, la dirección del texto en `RSI` y el largo en `EDX`. Falta cruzar.

El programa es de 64 bits por su primera línea: `format ELF64`.

#### Desafío
Hacé el pedido con la instrucción nueva para que salga el saludo.

#### Pasos
1. Buscá el `___` debajo de `mov     edx, largo`.
2. Cambialo por `syscall`.
3. Tocá **Ejecutar** y mirá la pestaña **Sistema**: ahí quedó anotado el `write`.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 1                  ; servicio 1 = write (escribir)
        mov     edi, 1                  ; donde: 1 = la pantalla
        lea     rsi, [saludo]           ; que: la direccion del texto
        mov     edx, largo              ; cuantos bytes
        ___                             ; cruzar la puerta

        mov     eax, 60                 ; servicio 60 = exit (terminar)
        xor     edi, edi                ; codigo de salida: 0
        syscall


segment readable writeable
saludo  db 'Desperte en modo largo.', 10
largo   = $ - saludo
```

#### Salida esperada
```
Desperte en modo largo.
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 1                  ; servicio 1 = write (escribir)
        mov     edi, 1                  ; donde: 1 = la pantalla
        lea     rsi, [saludo]           ; que: la direccion del texto
        mov     edx, largo              ; cuantos bytes
        syscall                         ; cruzar la puerta

        mov     eax, 60                 ; servicio 60 = exit (terminar)
        xor     edi, edi                ; codigo de salida: 0
        syscall


segment readable writeable
saludo  db 'Desperte en modo largo.', 10
largo   = $ - saludo
```

#### Al superarla
La puerta se abre sin ruido. Del otro lado alguien anota el pedido y lo devuelve cumplido.

—Ni una interrupción —dice Nova—. ¡Pasé derecho!

#### Imagen
- Supernova, con su abrigo de luz y el anillo de nanobots en la cintura, frente a una puerta altísima de luz blanca azulada.
- Al lado, una puerta de cobre vieja y angosta con la marca «0x80»; Sinapsis señala la nueva.

### Micro-misión R02-N01-P2 · Los números cambiaron

```meta
lugar: La Estación del Rayo
personajes: Supernova, Gheco
criatura: ogre
carta: servicios en 64 bits | write = 1 · exit = 60 · (en 32 bits eran 4 y 1)
recompensa: xp 20, oro 20
```

#### Escena
En la ventanilla de la Estación del Rayo, Nova pide el servicio 4, como toda la vida.

—¿El 4? —dice el empleado—. Acá el 4 es preguntar por un archivo. ¿Usted de qué época viene?

#### Gheco sugiere
La tabla de servicios de 64 bits se armó **de nuevo**: los mismos pedidos tienen otro número. **Escribir** (`write`) es el **1** y **terminar** (`exit`) es el **60**.

El programa todavía usa los de 32 bits. Pide el 4, que acá es `stat` (preguntar por un archivo), y después el 1 para terminar, que acá es escribir. Nunca termina: la CPU sigue de largo hasta donde no hay código.

#### Desafío
Poné los dos números de 64 bits para que escriba y termine.

#### Pasos
1. Tocá **Ejecutar** y mirá la pestaña **Sistema**: no pidió lo que creías.
2. En `mov     eax, 4`, cambiá el 4 por `1`.
3. Abajo, en `mov     eax, 1`, cambiá el 1 por `60`.
4. Tocá **Ejecutar**.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4                  ; escribir
        mov     edi, 1
        lea     rsi, [boleto]
        mov     edx, largo
        syscall

        mov     eax, 1                  ; terminar
        mov     edi, 0
        syscall


segment readable writeable
boleto  db 'Boleto al modo largo: un viaje.', 10
largo   = $ - boleto
```

#### Salida esperada
```
Boleto al modo largo: un viaje.
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 1                  ; escribir
        mov     edi, 1
        lea     rsi, [boleto]
        mov     edx, largo
        syscall

        mov     eax, 60                 ; terminar
        mov     edi, 0
        syscall


segment readable writeable
boleto  db 'Boleto al modo largo: un viaje.', 10
largo   = $ - boleto
```

#### Al superarla
—El 1 y el 60 —repite el empleado, y le sella el boleto—. Y no me pida el 4 nunca más.

#### Imagen
- Una ventanilla de estación hecha de luz, con un cartel de dos columnas de números (una vieja de cobre, una nueva brillante).
- Supernova muestra un boleto luminoso; Gheco se ríe en su hombro.

### Micro-misión R02-N01-P3 · Cada dato en su lugar

```meta
lugar: La Estación del Rayo
personajes: Supernova, Sinapsis
carta: datos de syscall | 1.º RDI · 2.º RSI · 3.º RDX · 4.º R10 · 5.º R8 · 6.º R9 · respuesta en RAX
recompensa: xp 20, oro 20
```

#### Escena
Tres andenes brillan en el piso, cada uno con un cartel. El equipaje de Nova va a tres trenes distintos, y solo hay un orden que sirve.

#### Gheco sugiere
Los datos de un pedido ya no van en `EBX`, `ECX` y `EDX`. En 64 bits van, **en este orden**: **`RDI`**, **`RSI`**, **`RDX`**.

`write` pide: dónde escribir, qué texto, cuántos bytes. O sea: **dónde** en `RDI`, **qué** en `RSI` y **cuántos** en `RDX`.

Cuando el número es chico alcanza con la mitad de abajo (`EDI`, `EDX`): la de arriba queda en cero sola. La dirección del texto va en el registro entero.

#### Desafío
Poné los dos datos que faltan en el registro que les toca.

#### Pasos
1. El primer `___` es dónde escribir (la pantalla): poné `edi`.
2. El segundo `___` es la dirección del texto: poné `rsi`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 1                  ; write
        mov     ___, 1                  ; 1er dato: donde (la pantalla)
        lea     ___, [valija]           ; 2do dato: que texto
        mov     edx, largo              ; 3er dato: cuantos bytes
        syscall

        mov     eax, 60                 ; exit
        xor     edi, edi
        syscall


segment readable writeable
valija  db 'Tres valijas, tres andenes.', 10
largo   = $ - valija
```

#### Salida esperada
```
Tres valijas, tres andenes.
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 1                  ; write
        mov     edi, 1                  ; 1er dato: donde (la pantalla)
        lea     rsi, [valija]           ; 2do dato: que texto
        mov     edx, largo              ; 3er dato: cuantos bytes
        syscall

        mov     eax, 60                 ; exit
        xor     edi, edi
        syscall


segment readable writeable
valija  db 'Tres valijas, tres andenes.', 10
largo   = $ - valija
```

#### Al superarla
Los tres trenes salen a la vez. —RDI, RSI, RDX —canta Nova, para no olvidarse—. Suena a tres notas.

#### Imagen
- Tres andenes de luz con los carteles RDI, RSI y RDX; tres valijas luminosas, cada una en su tren.
- Supernova las despide; Sinapsis mira los carteles.

### Micro-misión R02-N01-P4 · El saludo que no termina

```meta
lugar: La sala de los ecos
personajes: Supernova, Sinapsis
criatura: ogre
carta: syscall pisa RCX y R11 | el contador de un bucle va en otro: EBX, R12…
recompensa: xp 20, oro 20
```

#### Escena
Nova quiere saludar tres veces. La sala le devuelve el saludo una vez, y otra, y otra… y no para.

—Alguien me roba la cuenta —dice, tapándose los oídos.

#### Gheco sugiere
El contador está en `ECX`: empieza en 3 y baja de a uno. Pero **`syscall` pisa `RCX`**: anota ahí la dirección por donde volver. Después de cada pedido, la cuenta ya no está: hay un número enorme, que nunca llega a cero.

La solución es contar en un registro que el sistema **no toca**. **`EBX`** sirve.

#### Desafío
Pasá el contador a un registro que `syscall` no pise, para que salude tres veces.

#### Pasos
1. Andá con **Paso a paso** hasta pasar el primer `syscall`: `RCX` cambia solo.
2. Cambiá `mov     ecx, 3` por `mov     ebx, 3`.
3. Cambiá `dec     ecx` por `dec     ebx`.
4. Tocá **Ejecutar**.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     ecx, 3                  ; tres saludos
otra:
        mov     eax, 1
        mov     edi, 1
        lea     rsi, [eco]
        mov     edx, largo
        syscall
        dec     ecx                     ; uno menos
        jnz     otra                    ; si no llego a cero, otra vez

        mov     eax, 60
        xor     edi, edi
        syscall


segment readable writeable
eco     db 'Hola, eco!', 10
largo   = $ - eco
```

#### Salida esperada
```
Hola, eco!
Hola, eco!
Hola, eco!
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     ebx, 3                  ; tres saludos
otra:
        mov     eax, 1
        mov     edi, 1
        lea     rsi, [eco]
        mov     edx, largo
        syscall
        dec     ebx                     ; uno menos
        jnz     otra                    ; si no llego a cero, otra vez

        mov     eax, 60
        xor     edi, edi
        syscall


segment readable writeable
eco     db 'Hola, eco!', 10
largo   = $ - eco
```

#### Al superarla
Tres saludos y silencio. —Uno a uno —dice Nova, despacito, por si acaso.

#### Imagen
- Una sala redonda de vidrio llena de ondas de sonido luminosas que rebotan sin parar.
- Supernova se tapa los oídos; un nanobot con la marca RCX sale volando con un número en las pinzas.

### Micro-misión R02-N01-P5 · Atrapar al ladrón

```meta
lugar: La sala de los ecos
personajes: Supernova, Gheco
criatura: ogre
carta: RCX después de syscall | la dirección de la orden que sigue · R11 = las banderas
recompensa: xp 20, oro 20
```

#### Escena
—Lo quiero ver con mis ojos —dice Nova, y pone un 3 de carnada en `RCX`.

Gheco apaga la luz. Esperan.

#### Gheco sugiere
¿Qué deja `syscall` en `RCX`? **La dirección de la orden que sigue**: por ahí tiene que volver.

Para probarlo, el programa pone una etiqueta, `vuelta:`, justo después del `syscall`, y compara su dirección con lo que quedó en `RCX`. Si son iguales, **`sete al`** pone un 1 en `AL` (`sete` es «poné 1 si dio igual»; ya la usaste en la balanza).

El servicio 39, `getpid`, solo pregunta el número del programa: no molesta a nadie.

#### Desafío
Cargá en `RDX` la dirección de `vuelta` para demostrar que es lo que quedó en `RCX`.

#### Pasos
1. Buscá `lea     rdx, [___]`.
2. Cambiá `___` por `vuelta`.
3. Tocá **Ejecutar**: EAX = 1 quiere decir «eran iguales».
4. Mirá también `R11`: ahí quedaron las banderas.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     ecx, 3                  ; la carnada
        mov     eax, 39                 ; getpid: un pedido cualquiera
        syscall
vuelta:
        lea     rdx, [___]           ; la direccion de esta orden
        cmp     rcx, rdx                ; ¿es lo que quedo en RCX?
        sete    al                      ; AL = 1 si son iguales
        movzx   eax, al

fin:
        mov     eax, 60
        xor     edi, edi
        syscall
```

#### Estado esperado
```
EAX = 1
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     ecx, 3                  ; la carnada
        mov     eax, 39                 ; getpid: un pedido cualquiera
        syscall
vuelta:
        lea     rdx, [vuelta]           ; la direccion de esta orden
        cmp     rcx, rdx                ; ¿es lo que quedo en RCX?
        sete    al                      ; AL = 1 si son iguales
        movzx   eax, al

fin:
        mov     eax, 60
        xor     edi, edi
        syscall
```

#### Al superarla
La luz se prende de golpe. El ladrón es un nanobot chiquito que Nova nunca había visto despierto: lleva un papel con la dirección de vuelta en una pinza y las banderas en la otra.

—¡Pero si vos sos de los míos! —dice Nova. En el anillo, **`R11`** se enciende: el primero de los ocho dormidos.

#### Imagen
- Una trampa de luz en la oscuridad; adentro, un nanobot con la marca R11 sostiene un papel con una dirección.
- Supernova lo ilumina con el visor, sorprendida; Gheco asoma detrás de ella.

### Micro-misión R02-N01-P6 · La firma de Supernova

```meta
lugar: La Estrella recién nacida
personajes: Supernova, Sinapsis
carta: un renglón más | otro write entero: EAX, EDI, RSI, EDX y syscall
recompensa: xp 20, oro 20
```

#### Escena
Sinapsis le alcanza el libro de la Constelación. Hay una línea vacía al final de la página.

—Firmá. Con el nombre nuevo.

#### Gheco sugiere
Cada renglón es un pedido completo: los cuatro registros y `syscall`. **No alcanza con cambiar el texto**: después de un pedido, `RAX` ya no tiene el número de servicio (trae la respuesta: cuántos bytes escribió), así que hay que volver a cargar todo.

Los datos de la firma ya están declarados abajo: `firma` y `largo_firma`.

#### Desafío
Escribí el segundo `write` completo para que salga la firma.

#### Pasos
1. Copiá las cinco líneas del primer pedido, de `mov     eax, 1` a `syscall`.
2. Pegalas donde dice `; aca va la firma`.
3. En la copia, cambiá `[titulo]` por `[firma]` y `largo_titulo` por `largo_firma`.
4. Tocá **Ejecutar**.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 1
        mov     edi, 1
        lea     rsi, [titulo]
        mov     edx, largo_titulo
        syscall

        ; aca va la firma

        mov     eax, 60
        xor     edi, edi
        syscall


segment readable writeable
titulo        db 'Libro de la Constelacion', 10
largo_titulo  = $ - titulo
firma         db 'Firma: Supernova', 10
largo_firma   = $ - firma
```

#### Salida esperada
```
Libro de la Constelacion
Firma: Supernova
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 1
        mov     edi, 1
        lea     rsi, [titulo]
        mov     edx, largo_titulo
        syscall

        ; aca va la firma
        mov     eax, 1
        mov     edi, 1
        lea     rsi, [firma]
        mov     edx, largo_firma
        syscall

        mov     eax, 60
        xor     edi, edi
        syscall


segment readable writeable
titulo        db 'Libro de la Constelacion', 10
largo_titulo  = $ - titulo
firma         db 'Firma: Supernova', 10
largo_firma   = $ - firma
```

#### Al superarla
La tinta es luz blanca. Nova mira su nombre nuevo escrito al lado del de todos los que pasaron antes.

—Todavía me suena raro —confiesa.

—Al principio, «Nova» también —dice Sinapsis.

#### Imagen
- Un libro enorme abierto, con firmas antiguas de muchos colores y una nueva que todavía brilla: «Supernova».
- Supernova con una pluma de luz; Sinapsis sostiene el libro.

### Micro-misión R02-N01-P7 · La puerta vieja

```meta
lugar: El umbral de cobre
personajes: Supernova, Gheco
criatura: ogre
carta: int 0x80 en 64 bits | mira solo los 32 bits de abajo: con una dirección grande falla (−14, EFAULT)
recompensa: xp 20, oro 20
```

#### Escena
La puerta de cobre todavía abre. Nova mete la mano con un mensaje… y la puerta le devuelve medio papel.

—Le entregaste una dirección larga —dice Gheco—. Esa puerta lee hasta la mitad.

#### Gheco sugiere
`int 0x80` sigue funcionando en un programa de 64 bits, pero es **de 32**: usa los números viejos y mira **solo la mitad de abajo** de cada registro.

Este texto está en **la pila**, y en 64 bits la pila vive muy arriba (`7FFD…`): media dirección no sirve. Linux contesta **−14** (*EFAULT*, «dirección mala») y no escribe nada. Con `syscall`, `RSI` viaja entero: la dirección de la pila es **`RSP`**.

#### Desafío
Cambiá el pedido viejo por uno de 64 bits para que salga el texto que está en la pila.

#### Pasos
1. Tocá **Ejecutar** y mirá la pestaña **Sistema**: el `write` dio −14.
2. Cambiá `mov     eax, 4` por `mov     eax, 1`.
3. Cambiá `mov     ebx, 1` por `mov     edi, 1`.
4. Cambiá `mov     ecx, esp` por `mov     rsi, rsp`.
5. Cambiá `int     0x80` por `syscall` y tocá **Ejecutar**.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        sub     rsp, 16                 ; lugar en la pila
        mov     dword [rsp], 'pila'     ; el texto: cuatro letras
        mov     byte [rsp + 4], 10      ; y el salto de renglon

        mov     eax, 4                  ; escribir
        mov     ebx, 1                  ; en la pantalla
        mov     ecx, esp                ; el texto esta en la pila
        mov     edx, 5
        int     0x80

        add     rsp, 16                 ; devolver el lugar
        mov     eax, 60
        xor     edi, edi
        syscall
```

#### Salida esperada
```
pila
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        sub     rsp, 16                 ; lugar en la pila
        mov     dword [rsp], 'pila'     ; el texto: cuatro letras
        mov     byte [rsp + 4], 10      ; y el salto de renglon

        mov     eax, 1                  ; escribir
        mov     edi, 1                  ; en la pantalla
        mov     rsi, rsp                ; el texto esta en la pila
        mov     edx, 5
        syscall

        add     rsp, 16                 ; devolver el lugar
        mov     eax, 60
        xor     edi, edi
        syscall
```

#### Al superarla
El mensaje cruza entero. Detrás de Nova, la puerta de cobre se cierra sola, despacio, como quien ya cumplió.

—Gracias por todo —le dice Nova en voz baja.

#### Imagen
- Una puerta de cobre angosta con media hoja de papel atascada; en la hoja, una dirección larga cortada al medio.
- Supernova pasa el mensaje entero por la puerta de luz; Gheco sostiene la otra mitad.

## R02-N02 · Windows de 64 bits: la sombra y la pila alineada

```meta
tipo: tema
criatura: troll
padre: R02-N01
precio: 0
temas: maq.llamadas-sistema, maq.convenciones
usa: maq.pila, maq.registros, prog.salida, maq.ejecutables
```

### Crónica

En la orilla de Windows la recibe el mismo mensajero de siempre, el de las cartas. Nova empieza a apilar los datos en la pila, uno por uno, del último al primero.

—No, no —dice el mensajero—. Ahora me los das **en la mano**. Los cuatro primeros. Y otra cosa: antes de llamarme, dejame lugar para apoyar mis cosas. Y la mesa, derecha. Si la mesa está torcida, me caigo.

Nova mira su pila. Está corrida ocho bytes. Nunca se había fijado.

### Objetivos

Llamar a las funciones de Windows de 64 bits: dónde va cada dato, qué es la **sombra** (*shadow space*), por qué la
pila tiene que estar **alineada a 16** en cada `call` y qué hace `invoke` por vos.

### Antes de empezar

- `GetStdHandle`, `WriteFile` y `ExitProcess`, y cómo funcionan en 32 bits con `invoke`.
- La pila: qué apila un `call`, qué hacen `sub rsp` y `add rsp`.
- El nodo anterior: los registros de 64 bits y `lea`.

### Explicación

#### Qué cambió
| | 32 bits | **64 bits** |
|---|---|---|
| Qué se fabrica | `format PE console 4.0` | **`format PE64 console 5.0`** |
| Los nombres de Windows | `include 'win32a.inc'` | **`include 'win64a.inc'`** |
| Los datos | todos por la pila, del último al primero | **los 4 primeros en `RCX`, `RDX`, `R8` y `R9`**; del 5.º en adelante, en la pila |
| Quién limpia la pila | la función (stdcall) | **quien llama** |
| Antes de llamar | nada | **32 bytes libres y la pila alineada a 16** |
| La respuesta | `EAX` | **`RAX`** |
| Una manija | 4 bytes (`dd`) | **8 bytes (`dq`)** |

Es una sola forma para todas las funciones: en Windows de 64 bits ya no hay stdcall y cdecl. Se llama **convención Microsoft x64**.

`dq` declara datos de 8 bytes, y para pedir 8 bytes de la memoria se escribe **`qword`**, igual que antes usabas `dword`.

#### La sombra
La función que llamás tiene derecho a **32 bytes** en lo más alto de la pila, para guardar ahí sus cuatro datos si los necesita. Se llama **sombra** (en inglés, *shadow space*). **Los reserva quien llama, siempre**, aunque la función tenga un solo dato. Si no los reservás, la función escribe igual… encima de lo tuyo.

Del quinto dato en adelante van justo después de la sombra: el 5.º en `[rsp + 32]`, el 6.º en `[rsp + 40]`.

#### La pila alineada a 16
En el momento del `call`, **`RSP` tiene que ser múltiplo de 16**: en hexadecimal, terminar en 0. Windows usa órdenes que leen 16 bytes de una vez y exigen que la dirección sea múltiplo de 16. Si está corrida 8, el programa se cae **adentro de Windows**, lejos del error.

Cuando Windows arranca tu programa llega a `inicio` con un `call`: en la pila ya quedaron 8 bytes, los de la dirección de vuelta. O sea que **empezás corrido 8**. Por eso se resta **40**, y no 32:
```
  RSP → [rsp + 0  … 31]   32 bytes de sombra
        [rsp + 32 … 39]   el 5.º dato (o 8 de relleno)
        [rsp + 40]        la vuelta que dejó Windows
        40 + 8 = 48, que es múltiplo de 16
```
La pestaña **Pila** del tablero te dice en cada paso si está alineada.

#### Qué se pierde en cada llamada
Una función de Windows puede pisar **`RAX`, `RCX`, `RDX`, `R8`, `R9`, `R10` y `R11`**. Si un valor te importa después de la llamada, no puede quedar ahí: guardalo en la memoria o en `RBX`, `R12`…

#### Qué escribe `invoke`
`invoke` sigue existiendo, con la convención nueva. Esto es lo que fasm arma con `invoke WriteFile, [pantalla], saludo, largo, escritos, 0`:
```
sub    rsp, 48                  ; 32 de sombra + el 5.º dato + 8 de relleno
mov    rcx, [pantalla]
mov    rdx, saludo
mov    r8, largo
mov    r9, escritos
mov    qword [rsp + 32], 0
call   [WriteFile]
add    rsp, 48
```
Como `invoke` reserva y devuelve su lugar, a vos te queda **solo alinear**: un `sub rsp, 8` al principio.

#### Para que el antivirus no lo confunda
En el código de ejemplo hay una línea más: `include 'grimorio/prolijo.inc'`. No cambia lo que hace el programa: le da la **forma** de un `.exe` común. Los antivirus desconfían de los ejecutables muy chicos, sin datos de quién los hizo y con secciones de nombres raros, porque muchos virus hechos a mano se ven así. Es una **heurística**: «se parece a», no «es».

`prolijo.inc` junta las secciones en las de siempre (`.text`, `.data`, `.idata`) y agrega la información de versión que se ve en *Propiedades → Detalles*. Al probarlo en VirusTotal, un programa del curso pasó de 8 alarmas a ninguna. En el tablero no hace falta; **en tu compu, ponela siempre**.

### Código de ejemplo

```asm
; Hola, 64 bits (Windows), sin invoke: para ver donde va cada dato.
format PE64 console 5.0                 ; [1] que fabricar: un .exe de 64 bits de consola
entry inicio                            ; [2] por donde arranca
include 'win64a.inc'                    ; [3] los nombres de Windows, version 64 bits
include 'grimorio/prolijo.inc'   ; la forma de un .exe comun

section '.text' code readable executable
inicio:
        sub     rsp, 40                 ; [4] lugar en la pila para las funciones (ver el README)

        mov     ecx, STD_OUTPUT_HANDLE  ; [5] GetStdHandle(STD_OUTPUT_HANDLE): 1er dato en RCX
        call    [GetStdHandle]          ;     llamar a la funcion de KERNEL32
        mov     [pantalla], rax         ;     la respuesta vuelve en RAX: una manija de 8 bytes

        mov     rcx, [pantalla]         ; [6] WriteFile(manija, texto, largo, &escritos, 0)
        lea     rdx, [saludo]           ;     2do dato: RDX
        mov     r8d, largo_saludo       ;     3er dato: R8 (R8D es su mitad de abajo)
        lea     r9, [escritos]          ;     4to dato: R9
        mov     qword [rsp + 32], 0     ;     5to dato: ya no hay registros, va a la pila
        call    [WriteFile]

        mov     rcx, [pantalla]         ; [7] lo mismo con el segundo renglon
        lea     rdx, [lema]
        mov     r8d, largo_lema
        lea     r9, [escritos]
        mov     qword [rsp + 32], 0
        call    [WriteFile]

        mov     ecx, 0                  ; [8] ExitProcess(0)
        call    [ExitProcess]

section '.data' data readable writeable
pantalla        dq 0                    ; [9] una manija ocupa 8 bytes en 64 bits
escritos        dd 0                    ;     la cantidad escrita sigue siendo de 4 bytes
saludo          db 'Nova: mi primer programa de 64 bits', 13, 10
largo_saludo    = $ - saludo
lema            db 'Sinapsis: mismo puente, camino mas ancho.', 13, 10
largo_lema      = $ - lema

section '.idata' import data readable   ; [10] lo que le pedimos a KERNEL32.DLL
library kernel32, 'KERNEL32.DLL'
import  kernel32, GetStdHandle, 'GetStdHandle', \
                  WriteFile,    'WriteFile', \
                  ExitProcess,  'ExitProcess'
```

### Salida esperada

```
Nova: mi primer programa de 64 bits
Sinapsis: mismo puente, camino mas ancho.
```

### ¿Para qué sirve?

Esta convención es la que usan C, C++, C#, Rust y Python cuando le hablan a Windows de 64 bits. Si abrís cualquier programa de Windows con un depurador, vas a ver `sub rsp, 28h` al principio de casi todas las funciones: 28 en hexadecimal es 40. Ahora sabés por qué.

**Para probarlo en tu compu:** en Windows, `fasm2 hola64.asm hola64.exe` y `hola64.exe`. En Linux, con Wine: `wine hola64.exe`.

### Errores habituales

**Troll: la pila corrida.** Sin el `sub`, o con `sub rsp, 32`: hay sombra, pero `RSP` queda corrido 8. A veces anda de casualidad y un día se cae. El tablero lo marca en la primera llamada.

**Goblin: la manija en `EAX`.** `mov [pantalla], eax` con `pantalla dq 0` da *operand sizes do not match*. Una manija mide 8 bytes: va `RAX`.

**Ogro: el quinto dato con `push`.** La costumbre de 32 bits: un `push 0` antes del `call` corre la pila 8 y pone el dato donde va la sombra. El 5.º dato se escribe con `mov qword [rsp + 32], 0`, en el lugar que ya reservaste.

**Ogro: confiar en un registro que Windows pisa.** Un contador en `ECX` o `R8` no sobrevive a un `WriteFile`.

### Prueba del sello

- ¿En qué registros van los cuatro primeros datos? ¿Y el quinto?
- ¿Qué es la sombra? ¿Quién la reserva y quién la usa?
- ¿Por qué se resta 40 y no 32?
- ¿Cuánto ocupa una manija en 64 bits?
- ¿Por qué con `invoke` alcanza con `sub rsp, 8`?

### Referencias

- [La convención de llamada x64](https://learn.microsoft.com/es-es/cpp/build/x64-calling-convention) · los cuatro registros y la sombra · Microsoft
- [El uso de la pila en x64](https://learn.microsoft.com/es-es/cpp/build/stack-usage) · la sombra y la alineación, con dibujos · Microsoft

### Micro-misión R02-N02-P1 · En la mano

```meta
lugar: La orilla de Windows
personajes: Supernova, Sinapsis
carta: datos en Windows 64 | 1.º RCX · 2.º RDX · 3.º R8 · 4.º R9 · 5.º [rsp + 32] · respuesta en RAX
recompensa: xp 20, oro 20
```

#### Escena
—Cuatro manos tengo —dice el mensajero, y las extiende todas—. Uno en cada una. En orden.

Dos manos están ocupadas. Las otras dos esperan.

#### Gheco sugiere
En Windows de 64 bits los **cuatro primeros datos** de una función van en registros, siempre en este orden: **`RCX`, `RDX`, `R8`, `R9`**.

`WriteFile` pide: la manija, la dirección del texto, **cuántos bytes** (3.º) y **dónde anotar cuántos escribió** (4.º). Los dos últimos caen en registros nuevos. El largo entra en 32 bits, así que alcanza con la mitad de abajo de `R8`, que se llama **`R8D`**. El cuarto es una dirección: va en `R9` entero.

En el código también aparece **`qword`**: son 8 bytes, como `dword` eran 4. Y `dq` declara un dato de ese tamaño. La línea `mov qword [rsp + 32], 0` es el quinto dato de `WriteFile`, que ya no tiene registro y va a la pila: lo vas a escribir vos dentro de poco.

#### Desafío
Poné el tercer y el cuarto dato de `WriteFile` en sus registros.

#### Pasos
1. Buscá `mov     ___, largo` y poné `r8d`.
2. Buscá `lea     ___, [escritos]` y poné `r9`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40                 ; 32 de sombra + 8 para alinear

        mov     ecx, STD_OUTPUT_HANDLE
        call    [GetStdHandle]
        mov     [pantalla], rax         ; la manija mide 8 bytes

        mov     rcx, [pantalla]         ; 1ro: la manija
        lea     rdx, [carta]            ; 2do: el texto
        mov     ___, largo              ; 3ro: cuantos bytes
        lea     ___, [escritos]          ; 4to: donde anotar cuantos salieron
        mov     qword [rsp + 32], 0     ; 5to: en la pila
        call    [WriteFile]

        xor     ecx, ecx
        call    [ExitProcess]

section '.data' data readable writeable
pantalla  dq 0
escritos  dd 0
carta     db 'Una carta en cada mano.', 13, 10
largo     = $ - carta

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Salida esperada
```
Una carta en cada mano.
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40                 ; 32 de sombra + 8 para alinear

        mov     ecx, STD_OUTPUT_HANDLE
        call    [GetStdHandle]
        mov     [pantalla], rax         ; la manija mide 8 bytes

        mov     rcx, [pantalla]         ; 1ro: la manija
        lea     rdx, [carta]            ; 2do: el texto
        mov     r8d, largo              ; 3ro: cuantos bytes
        lea     r9, [escritos]          ; 4to: donde anotar cuantos salieron
        mov     qword [rsp + 32], 0     ; 5to: en la pila
        call    [WriteFile]

        xor     ecx, ecx
        call    [ExitProcess]

section '.data' data readable writeable
pantalla  dq 0
escritos  dd 0
carta     db 'Una carta en cada mano.', 13, 10
largo     = $ - carta

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Al superarla
El mensajero sale corriendo con las cuatro manos llenas. En la cintura de Nova, dos nanobots más abren los ojos: **`R8`** y **`R9`**.

—Ya son tres —cuenta Gheco.

#### Imagen
- Un mensajero de luz con cuatro brazos extendidos; en cada mano recibe una carta con las marcas RCX, RDX, R8 y R9.
- Supernova le entrega las dos últimas; dos nanobots de su anillo se encienden.

### Micro-misión R02-N02-P2 · Media manija

```meta
lugar: La orilla de Windows
personajes: Supernova, Gheco
criatura: goblin
carta: manija de 64 bits | 8 bytes: dq y RAX, no EAX
recompensa: xp 20, oro 20
```

#### Escena
Windows le da a Nova la manija de la puerta. Ella la parte al medio para que entre en el bolsillo de siempre.

—Con media manija no abrís nada —dice Gheco.

#### Gheco sugiere
`GetStdHandle` devuelve la **manija** de la pantalla (el número con que Windows la identifica) en **`RAX`**: en 64 bits mide **8 bytes**.

`pantalla` está declarada con `dq`, que son 8 bytes. Pero el programa quiere guardar `EAX`, que son 4: no coinciden, y fasm frena con *operand sizes do not match* («los tamaños no coinciden»).

#### Desafío
Guardá la manija entera en `pantalla`.

#### Pasos
1. Tocá **Ejecutar** y leé el error: habla de tamaños.
2. En `mov     [pantalla], eax`, cambiá `eax` por `rax`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40                 ; 32 de sombra + 8 para alinear

        mov     ecx, STD_OUTPUT_HANDLE
        call    [GetStdHandle]
        mov     [pantalla], eax         ; guardar la manija

        mov     rcx, [pantalla]
        lea     rdx, [puerta]
        mov     r8d, largo
        lea     r9, [escritos]
        mov     qword [rsp + 32], 0
        call    [WriteFile]

        xor     ecx, ecx
        call    [ExitProcess]

section '.data' data readable writeable
pantalla  dq 0
escritos  dd 0
puerta    db 'La puerta se abre con la manija entera.', 13, 10
largo     = $ - puerta

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Salida esperada
```
La puerta se abre con la manija entera.
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40                 ; 32 de sombra + 8 para alinear

        mov     ecx, STD_OUTPUT_HANDLE
        call    [GetStdHandle]
        mov     [pantalla], rax         ; la manija mide 8 bytes

        mov     rcx, [pantalla]
        lea     rdx, [puerta]
        mov     r8d, largo
        lea     r9, [escritos]
        mov     qword [rsp + 32], 0
        call    [WriteFile]

        xor     ecx, ecx
        call    [ExitProcess]

section '.data' data readable writeable
pantalla  dq 0
escritos  dd 0
puerta    db 'La puerta se abre con la manija entera.', 13, 10
largo     = $ - puerta

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Al superarla
La manija entra justa y gira sin un ruido.

#### Imagen
- Una puerta de vidrio enorme con el hueco de una manija larga; Supernova sostiene una manija de luz partida al medio.
- Gheco junta las dos mitades.

### Micro-misión R02-N02-P3 · El quinto no entra

```meta
lugar: El muelle de las cartas
personajes: Supernova, Sinapsis
carta: 5.º dato en adelante | en la pila, arriba de la sombra: [rsp + 32], [rsp + 40]… · se escribe con mov qword
recompensa: xp 20, oro 20
```

#### Escena
Las cuatro manos del mensajero están llenas y todavía queda una carta.

—Esa apoyala en la mesa —dice—. Arriba de mi lugar. **Mi** lugar no lo toques.

#### Gheco sugiere
`WriteFile` tiene cinco datos, y solo cuatro entran en registros. El **quinto** va en la pila, justo arriba de la **sombra**: los **32 bytes** que le dejás libres a la función.

La sombra ocupa de `[rsp + 0]` a `[rsp + 31]`. Entonces el primer lugar que sigue es `[rsp + 32]`. Se escribe `qword` porque cada lugar de la pila mide 8 bytes, y con `[rsp + …]` a secas fasm no sabría cuántos poner.

#### Desafío
Escribí el quinto dato justo después de los 32 bytes de sombra.

#### Pasos
1. Buscá `mov     qword [rsp + ___], 0`.
2. La sombra ocupa 32 bytes: cambiá `___` por `32`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40                 ; 32 de sombra + 8 para alinear

        mov     ecx, STD_OUTPUT_HANDLE
        call    [GetStdHandle]
        mov     [pantalla], rax         ; la manija mide 8 bytes

        mov     rcx, [pantalla]
        lea     rdx, [mesa]
        mov     r8d, largo
        lea     r9, [escritos]
        mov     qword [rsp + ___], 0     ; 5to: arriba de la sombra
        call    [WriteFile]

        xor     ecx, ecx
        call    [ExitProcess]

section '.data' data readable writeable
pantalla  dq 0
escritos  dd 0
mesa      db 'Cuatro en la mano y una en la mesa.', 13, 10
largo     = $ - mesa

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Salida esperada
```
Cuatro en la mano y una en la mesa.
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40                 ; 32 de sombra + 8 para alinear

        mov     ecx, STD_OUTPUT_HANDLE
        call    [GetStdHandle]
        mov     [pantalla], rax         ; la manija mide 8 bytes

        mov     rcx, [pantalla]
        lea     rdx, [mesa]
        mov     r8d, largo
        lea     r9, [escritos]
        mov     qword [rsp + 32], 0     ; 5to: arriba de la sombra
        call    [WriteFile]

        xor     ecx, ecx
        call    [ExitProcess]

section '.data' data readable writeable
pantalla  dq 0
escritos  dd 0
mesa      db 'Cuatro en la mano y una en la mesa.', 13, 10
largo     = $ - mesa

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Al superarla
—Así da gusto —dice el mensajero, y apoya sus cosas en el lugar que le dejaron.

#### Imagen
- Una mesa larga de luz con cuatro casilleros vacíos marcados «sombra» y, a continuación, una carta apoyada en el quinto.
- Supernova la deja con cuidado; el mensajero de cuatro brazos espera.

### Micro-misión R02-N02-P4 · La mesa torcida

```meta
lugar: El muelle de las cartas
personajes: Supernova, Sinapsis
criatura: ogre
carta: alinear | RSP múltiplo de 16 en cada call · al entrar está corrido 8 → sub rsp, 40 (32 + 8)
recompensa: xp 20, oro 20
```

#### Escena
El mensajero apoya la primera carta y la mesa se inclina. Las cartas patinan. Desde debajo de la mesa, algo grande y de mal humor gruñe.

#### Gheco sugiere
En cada `call` a Windows, **`RSP` tiene que ser múltiplo de 16**: en hexadecimal, terminar en 0.

Cuando el programa arranca, en la pila ya hay 8 bytes (la dirección de vuelta que dejó Windows): empieza **corrida 8**. Con `sub rsp, 32` hay sombra, pero sigue corrida: 8 + 32 = 40, que no es múltiplo de 16. Restando **40**, queda 8 + 40 = 48, que sí.

La pestaña **Pila** te dice en cada paso si está alineada.

#### Desafío
Corregí la resta para que la pila quede con sombra y alineada.

#### Pasos
1. Tocá **Ejecutar**: el Ogro aparece en la primera llamada.
2. Cambiá `sub     rsp, 32` por `sub     rsp, 40`.
3. Andá con **Paso a paso** y mirá la pestaña **Pila** después del `sub`: ya está alineada.
4. Tocá **Ejecutar** (o *Seguir hasta el final*).

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 32                 ; la sombra

        mov     ecx, STD_OUTPUT_HANDLE
        call    [GetStdHandle]
        mov     [pantalla], rax         ; la manija mide 8 bytes

        mov     rcx, [pantalla]
        lea     rdx, [nivel]
        mov     r8d, largo
        lea     r9, [escritos]
        mov     qword [rsp + 32], 0
        call    [WriteFile]

        xor     ecx, ecx
        call    [ExitProcess]

section '.data' data readable writeable
pantalla  dq 0
escritos  dd 0
nivel     db 'La mesa quedo derecha.', 13, 10
largo     = $ - nivel

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Salida esperada
```
La mesa quedo derecha.
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40                 ; 32 de sombra + 8 para alinear

        mov     ecx, STD_OUTPUT_HANDLE
        call    [GetStdHandle]
        mov     [pantalla], rax         ; la manija mide 8 bytes

        mov     rcx, [pantalla]
        lea     rdx, [nivel]
        mov     r8d, largo
        lea     r9, [escritos]
        mov     qword [rsp + 32], 0
        call    [WriteFile]

        xor     ecx, ecx
        call    [ExitProcess]

section '.data' data readable writeable
pantalla  dq 0
escritos  dd 0
nivel     db 'La mesa quedo derecha.', 13, 10
largo     = $ - nivel

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Al superarla
La mesa se endereza con un golpe seco. Debajo, dos ojos amarillos miran a Nova un momento y se apagan.

—¿Eso qué era? —pregunta.

—Un ogro —dice Sinapsis—. Vive de las mesas torcidas. Lo vas a volver a ver.

#### Imagen
- Una mesa de luz inclinada de la que resbalan cartas; debajo, en la oscuridad, dos ojos amarillos enormes.
- Supernova endereza la mesa; Sinapsis ilumina la sombra de abajo.

### Micro-misión R02-N02-P5 · El lugar que no era tuyo

```meta
lugar: El muelle de las cartas
personajes: Supernova, Gheco
criatura: troll
carta: la sombra es ajena | [rsp] a [rsp + 31] los puede usar la función que llamás: lo tuyo va más arriba
recompensa: xp 20, oro 20
```

#### Escena
Nova deja su medallón sobre la mesa, en el casillero del mensajero, y llama. Cuando vuelve, en el lugar del medallón hay un 9.

—¡Eh!

#### Gheco sugiere
La función `doblar` guarda su dato en su **sombra**, como hacen muchísimas funciones de Windows: está en su derecho. Pero el programa había dejado ahí, en `[rsp]`, un valor propio. Nadie avisa: el valor simplemente cambió.

Tus cosas van **arriba** de la sombra. Desde `[rsp + 32]` es tuyo.

#### Desafío
Mudá el valor propio a un lugar de la pila que la función no toque.

#### Pasos
1. Tocá **Ejecutar**: sale 9 en vez de 1234.
2. Cambiá `mov     qword [rsp], 1234` por `mov     qword [rsp + 32], 1234`.
3. Más abajo, cambiá `mov     rax, [rsp]` por `mov     rax, [rsp + 32]`.
4. Tocá **Ejecutar**.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40                 ; 32 de sombra + 8
        mov     qword [rsp], 1234       ; mi medallon

        mov     ecx, 9
        call    doblar                  ; RAX = 18 (no lo usamos)

        mov     rax, [rsp]              ; mi medallon, ¿sigue ahi?
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

; doblar(n): RAX = n * 2. Guarda su dato en la sombra, como las funciones de C
doblar:
        mov     [rsp + 8], rcx          ; su sombra: justo arriba de la vuelta
        mov     rax, [rsp + 8]
        add     rax, rax
        ret

section '.data' data readable writeable
nada    dq 0

include 'grimorio/win64.inc'
```

#### Salida esperada
```
1234
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40                 ; 32 de sombra + 8
        mov     qword [rsp + 32], 1234  ; mi medallon

        mov     ecx, 9
        call    doblar                  ; RAX = 18 (no lo usamos)

        mov     rax, [rsp + 32]         ; mi medallon, ¿sigue ahi?
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

; doblar(n): RAX = n * 2. Guarda su dato en la sombra, como las funciones de C
doblar:
        mov     [rsp + 8], rcx          ; su sombra: justo arriba de la vuelta
        mov     rax, [rsp + 8]
        add     rax, rax
        ret

section '.data' data readable writeable
nada    dq 0

include 'grimorio/win64.inc'
```

#### Al superarla
El medallón está donde lo dejó. En el casillero de al lado, el mensajero ya apoyó su 9 y ni se enteró.

#### Imagen
- Una mesa con casilleros; en uno dice «sombra» y tiene un 9 luminoso, en el de al lado hay un medallón de Nova.
- Supernova recupera el medallón; Gheco lee el cartel del casillero.

### Micro-misión R02-N02-P6 · Que lo haga la macro

```meta
lugar: La oficina de los moldes
personajes: Supernova, Sinapsis
carta: invoke en 64 bits | pone RCX, RDX, R8, R9 y la pila, y reserva su sombra · a vos te queda sub rsp, 8
recompensa: xp 20, oro 20
```

#### Escena
En la oficina de los moldes, una máquina arma el paquete entero: cartas, sombra y mesa. Nova pone los datos en fila y aprieta un botón.

#### Gheco sugiere
**`invoke`** sigue existiendo y sabe la convención nueva: pone cada dato en su registro, escribe el quinto en la pila, **reserva la sombra y la devuelve**.

Lo único que no puede saber es cómo estaba tu pila. Empieza corrida 8, y a cada llamada `invoke` le resta un múltiplo de 16. Entonces a vos te queda alinearla **una vez**, al principio, con un `sub` de **8**.

#### Desafío
Completá la resta del principio: con `invoke` solo hay que alinear.

#### Pasos
1. Buscá `sub     rsp, ___`.
2. Cambiá `___` por `8`.
3. Andá con **Paso a paso**: cada renglón de `invoke` son varias órdenes.
4. Tocá **Ejecutar**.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, ___                ; solo alinear: la sombra la pone invoke

        invoke  GetStdHandle, STD_OUTPUT_HANDLE
        mov     [pantalla], rax
        invoke  WriteFile, [pantalla], molde, largo_molde, escritos, 0
        invoke  WriteFile, [pantalla], listo, largo_listo, escritos, 0
        invoke  ExitProcess, 0


section '.data' data readable writeable
pantalla    dq 0
escritos    dd 0
molde       db 'El molde arma el paquete.', 13, 10
largo_molde = $ - molde
listo       db 'Y la mesa queda derecha.', 13, 10
largo_listo = $ - listo

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Salida esperada
```
El molde arma el paquete.
Y la mesa queda derecha.
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8                  ; solo alinear: la sombra la pone invoke

        invoke  GetStdHandle, STD_OUTPUT_HANDLE
        mov     [pantalla], rax
        invoke  WriteFile, [pantalla], molde, largo_molde, escritos, 0
        invoke  WriteFile, [pantalla], listo, largo_listo, escritos, 0
        invoke  ExitProcess, 0


section '.data' data readable writeable
pantalla    dq 0
escritos    dd 0
molde       db 'El molde arma el paquete.', 13, 10
largo_molde = $ - molde
listo       db 'Y la mesa queda derecha.', 13, 10
largo_listo = $ - listo

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Al superarla
—Sé lo que hace —dice Nova, acariciando la máquina—. Por eso puedo usarla.

Sinapsis brilla: es la respuesta correcta.

#### Imagen
- Una máquina de moldes que empaqueta cartas de luz con cinta; un botón grande dice «invoke».
- Supernova aprieta el botón; Sinapsis observa desde arriba.

### Micro-misión R02-N02-P7 · Dos renglones a mano

```meta
lugar: La orilla de Windows
personajes: Supernova, Sinapsis
carta: cada llamada desde cero | RCX, RDX, R8 y R9 se pierden en cada call: hay que cargarlos de nuevo
recompensa: xp 20, oro 20
```

#### Escena
—Una vez más, sin la máquina —dice Sinapsis—. Quiero ver si tus manos se acuerdan.

#### Gheco sugiere
Después de un `WriteFile`, en `RCX`, `RDX`, `R8` y `R9` **ya no está lo que pusiste**: Windows los puede pisar. Para el segundo renglón hay que volver a cargar **los cinco datos**.

La manija no se perdió, porque la guardaste en la memoria: `[pantalla]`. Los datos del segundo renglón son `segundo` y `largo2`.

#### Desafío
Escribí la segunda llamada completa, con sus cinco datos.

#### Pasos
1. Copiá las seis líneas de la primera llamada, de `mov     rcx, [pantalla]` a `call    [WriteFile]`.
2. Pegalas donde dice `; aca va el segundo renglon`.
3. En la copia, cambiá `[primero]` por `[segundo]` y `largo1` por `largo2`.
4. Tocá **Ejecutar**.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40                 ; 32 de sombra + 8 para alinear

        mov     ecx, STD_OUTPUT_HANDLE
        call    [GetStdHandle]
        mov     [pantalla], rax         ; la manija mide 8 bytes

        mov     rcx, [pantalla]
        lea     rdx, [primero]
        mov     r8d, largo1
        lea     r9, [escritos]
        mov     qword [rsp + 32], 0
        call    [WriteFile]

        ; aca va el segundo renglon

        xor     ecx, ecx
        call    [ExitProcess]

section '.data' data readable writeable
pantalla  dq 0
escritos  dd 0
primero   db 'RCX, RDX, R8, R9.', 13, 10
largo1    = $ - primero
segundo   db 'La sombra y la mesa derecha.', 13, 10
largo2    = $ - segundo

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Salida esperada
```
RCX, RDX, R8, R9.
La sombra y la mesa derecha.
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40                 ; 32 de sombra + 8 para alinear

        mov     ecx, STD_OUTPUT_HANDLE
        call    [GetStdHandle]
        mov     [pantalla], rax         ; la manija mide 8 bytes

        mov     rcx, [pantalla]
        lea     rdx, [primero]
        mov     r8d, largo1
        lea     r9, [escritos]
        mov     qword [rsp + 32], 0
        call    [WriteFile]

        ; aca va el segundo renglon
        mov     rcx, [pantalla]
        lea     rdx, [segundo]
        mov     r8d, largo2
        lea     r9, [escritos]
        mov     qword [rsp + 32], 0
        call    [WriteFile]

        xor     ecx, ecx
        call    [ExitProcess]

section '.data' data readable writeable
pantalla  dq 0
escritos  dd 0
primero   db 'RCX, RDX, R8, R9.', 13, 10
largo1    = $ - primero
segundo   db 'La sombra y la mesa derecha.', 13, 10
largo2    = $ - segundo

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Al superarla
Las cinco cartas, en orden, sin mirar el cartel. El mensajero le guiña uno de sus ojos y se va silbando.

#### Imagen
- Supernova reparte cinco cartas con los ojos cerrados; el mensajero de cuatro brazos las atrapa todas.
- Sinapsis y Gheco aplauden desde el muelle.

## R02-N03 · Los registros de 64 bits: la mitad de arriba

```meta
tipo: tema
criatura: ogre
padre: R02-N02
precio: 0
temas: maq.registros, maq.numeracion
usa: maq.banderas, maq.pila, prog.bucles, prog.condicionales
```

### Crónica

Nova prueba sus luces nuevas. Prende `RAX` entero y el núcleo del pecho se enciende como un faro. Después escribe algo chiquito en `EAX`… y la mitad de arriba del faro **se apaga sola**.

—¡Yo no toqué eso!

—Escribir en la mitad de abajo borra la de arriba —dice Sinapsis—. Es la regla más rara del modo largo. Y la que más gente olvida.

### Objetivos

Usar los **dieciséis registros** de 64 bits y sus partes con nombre; saber qué le pasa al resto cuando escribís en una
parte; estirar un número con signo de 32 a 64 bits; y leer las banderas de una cuenta de 64.

### Antes de empezar

- Los registros de 32 bits y sus partes: `EAX`, `AX`, `AH`, `AL`.
- Los números con signo y las banderas `CF`, `ZF`, `SF` y `OF`.
- El grimorio: desde acá se usa la versión de 64 bits, `grimorio/linux64.inc`.

### Explicación

#### El grimorio de 64 bits
Son las mismas rutinas, con los registros nuevos. El texto va en **`RSI`** y el número en **`RAX`**:

| Rutina | Qué recibe | Qué hace |
|---|---|---|
| `imprimir_cadena` | `RSI` = dirección de un texto terminado en 0 | lo muestra |
| `nueva_linea` | — | salto de renglón |
| `imprimir_dec` | `RAX` | en decimal, sin signo (hasta 18446744073709551615) |
| `imprimir_dec_signo` | `RAX` | en decimal, con signo |
| `imprimir_hex` | `RAX`, y en `ECX` cuántas cifras (1 a 16) | en hexadecimal |
| `leer_linea` | `RDI` = dónde, `ECX` = lugar | lee un renglón; el largo vuelve en `RAX` |
| `salir` | `EBX` = código de salida | termina |

Todas devuelven los registros como estaban, salvo `RAX` cuando traen una respuesta.

#### Los dieciséis
```
        63                        32 31             16 15     8 7      0
       ┌────────────────────────────┬─────────────────┬────────┬────────┐
  RAX  │         (sin nombre)       │   (sin nombre)  │   AH   │   AL   │
       └────────────────────────────┴─────────────────┴────────┴────────┘
                                    └──────────── EAX ───────────────────┘
                                                      └────── AX ────────┘
```
| 64 bits | 32 | 16 | 8 |
|---|---|---|---|
| `RAX`, `RBX`, `RCX`, `RDX` | `EAX`… | `AX`… | `AL`… (y `AH`…) |
| `RSI`, `RDI`, `RBP`, `RSP` | `ESI`… | `SI`… | **`SIL`, `DIL`, `BPL`, `SPL`** (nuevos) |
| **`R8` a `R15`** | `R8D` a `R15D` | `R8W` a `R15W` | `R8B` a `R15B` |

La **D** es de *double word* (4 bytes), la **W** de *word* (2) y la **B** de *byte* (1).

#### La regla de la mitad de arriba
| Escribís en… | Qué pasa con el resto |
|---|---|
| 8 bits (`AL`) | queda como estaba |
| 16 bits (`AX`) | queda como estaba |
| **32 bits (`EAX`)** | **la mitad de arriba de `RAX` pasa a cero** |
| 64 bits (`RAX`) | es todo |

¿Por qué? Así la CPU no tiene que mezclar lo nuevo con lo viejo, y trabaja más rápido. Trae dos consecuencias:

- `xor eax, eax` borra **todo** `RAX`. Es la forma más corta de poner un cero.
- **Un negativo de 32 bits no es negativo en 64.** `mov eax, -1` deja `RAX = 00000000FFFFFFFFh`, que es 4294967295. Para −1 en 64 bits: `mov rax, -1`.

#### Estirar el signo: `movsxd`
Si un número con signo vive en 32 bits y lo necesitás en 64, hay que copiar su signo en toda la mitad de arriba. Eso hace **`movsxd`** (*move with sign extension, doubleword*): `movsxd rax, ecx`, o `movsxd rax, dword [x]`. Es la hermana mayor de `movsx`.

Si no tiene signo, alcanza con `mov eax, [x]`: la regla de arriba ya pone los ceros.

#### `RIP` y las banderas
El puntero de instrucción (la dirección de la orden que sigue) ahora es **`RIP`**. Las banderas viven en **`RFLAGS`**, en los mismos lugares. Lo que cambia es **en qué tamaño se miran**: `add eax, 1` prende `CF` si se pasó de 32 bits; `add rax, 1`, si se pasó de 64.

Para verlas como número están **`pushfq`** y `popfq` (la **q** es de *quadword*, 8 bytes). En 64 bits cada `push` guarda **8 bytes**, siempre.

### Código de ejemplo

```asm
; Las luces de 64 bits: cada parte de RAX, los registros nuevos y las banderas.
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        lea     rsi, [t_titulo]
        call    imprimir_cadena

        ; [1] RAX entero y sus partes con nombre: EAX, AX, AH, AL
        lea     rsi, [t_paso1]
        call    imprimir_cadena
        mov     rax, 0x1122334455667788
        call    mostrar_partes

        ; [2] escribir en AL cambia SOLO el byte de abajo (como en 32 bits)
        lea     rsi, [t_paso2]
        call    imprimir_cadena
        mov     al, 0xFF
        call    mostrar_partes

        ; [3] escribir en AX cambia SOLO los 16 bits de abajo (como en 32 bits)
        lea     rsi, [t_paso3]
        call    imprimir_cadena
        mov     ax, 0xBEEF
        call    mostrar_partes

        ; [4] LA SORPRESA: escribir en EAX pone en CERO la mitad de arriba de RAX
        lea     rsi, [t_paso4]
        call    imprimir_cadena
        mov     eax, 0x12345678
        call    mostrar_partes

        ; [5] por eso un -1 en EAX ya no es -1 en RAX
        lea     rsi, [t_paso5]
        call    imprimir_cadena
        mov     rax, -1
        call    mostrar_partes
        lea     rsi, [t_paso5b]
        call    imprimir_cadena
        mov     eax, -1
        call    mostrar_partes

        ; [6] los registros nuevos: R8 a R15, con sus partes R8D, R8W, R8B
        lea     rsi, [t_paso6]
        call    imprimir_cadena
        mov     r8, 0x1122334455667788
        mov     r8b, 0xAA               ; el byte de abajo
        mov     rax, r8
        mov     ecx, 16
        lea     rsi, [t_r8]
        call    imprimir_cadena
        call    imprimir_hex
        lea     rsi, [t_r8d]
        call    imprimir_cadena
        mov     eax, r8d                ; R8D: los 32 de abajo
        mov     ecx, 8
        call    imprimir_hex
        lea     rsi, [t_r8w]
        call    imprimir_cadena
        movzx   eax, r8w                ; R8W: los 16 de abajo
        mov     ecx, 4
        call    imprimir_hex
        lea     rsi, [t_r8b]
        call    imprimir_cadena
        movzx   eax, r8b                ; R8B: el byte de abajo
        mov     ecx, 2
        call    imprimir_hex
        call    nueva_linea

        ; [7] bytes nuevos: SIL, DIL, SPL, BPL (en 32 bits ESI no tenia byte con nombre)
        lea     rsi, [t_paso7]
        call    imprimir_cadena
        mov     rdi, 0x1234
        mov     dil, 0xAB               ; el byte de abajo de RDI
        mov     rax, rdi
        mov     ecx, 4
        lea     rsi, [t_rdi]
        call    imprimir_cadena
        call    imprimir_hex
        call    nueva_linea

        ; [8] la pila: en 64 bits cada push guarda 8 bytes
        lea     rsi, [t_paso8]
        call    imprimir_cadena
        mov     rbp, rsp                ; anotar donde estaba el tope
        push    rax
        mov     rax, rbp
        sub     rax, rsp                ; cuanto bajo RSP
        call    imprimir_dec
        call    nueva_linea
        pop     rax

        ; [9] RIP: en 64 bits se puede leer (en 32 bits EIP no)
        lea     rsi, [t_paso9]
        call    imprimir_cadena
        lea     rax, [rip]              ; RAX = la direccion de la instruccion siguiente
aca:    mov     ecx, 8
        call    imprimir_hex
        lea     rsi, [t_aca]
        call    imprimir_cadena
        lea     rax, [aca]
        mov     ecx, 8
        call    imprimir_hex
        lea     rsi, [t_par]
        call    imprimir_cadena

        ; [10] RFLAGS: las banderas, ahora con numeros de 64 bits
        lea     rsi, [t_paso10]
        call    imprimir_cadena
        mov     rax, -1                 ; 0xFFFFFFFFFFFFFFFF
        add     rax, 1                  ; se pasa de 64 bits: vuelve a 0
        call    mostrar_banderas
        lea     rsi, [t_paso11]
        call    imprimir_cadena
        mov     rax, 0x7FFFFFFFFFFFFFFF
        add     rax, 1                  ; el positivo mas grande + 1 = negativo
        call    mostrar_banderas
        lea     rsi, [t_paso12]
        call    imprimir_cadena
        mov     eax, 0xFFFFFFFF
        add     eax, 1                  ; la misma cuenta en 32 bits: CF=1 y RAX = 0
        call    mostrar_banderas

        mov     ebx, 0
        call    salir

; mostrar_partes: muestra RAX, EAX, AX, AH y AL (no cambia nada)
mostrar_partes:
        push    rax
        push    rcx
        push    rdx
        push    rsi
        mov     rdx, rax                ; guardar el valor original
        lea     rsi, [t_rax]
        call    imprimir_cadena
        mov     ecx, 16
        call    imprimir_hex            ; RAX: 16 digitos
        lea     rsi, [t_eax]
        call    imprimir_cadena
        mov     eax, edx                ; EAX: los 32 de abajo
        mov     ecx, 8
        call    imprimir_hex
        lea     rsi, [t_ax]
        call    imprimir_cadena
        movzx   eax, dx                 ; AX: los 16 de abajo
        mov     ecx, 4
        call    imprimir_hex
        lea     rsi, [t_ah]
        call    imprimir_cadena
        movzx   eax, dh                 ; AH: el segundo byte
        mov     ecx, 2
        call    imprimir_hex
        lea     rsi, [t_al]
        call    imprimir_cadena
        movzx   eax, dl                 ; AL: el byte de abajo
        mov     ecx, 2
        call    imprimir_hex
        call    nueva_linea
        pop     rsi
        pop     rdx
        pop     rcx
        pop     rax
        ret

; mostrar_banderas: muestra RAX y CF, ZF, SF y OF tal como estaban al llamarla
mostrar_banderas:
        pushfq                          ; lo PRIMERO: guardar RFLAGS (en 64 bits: pushfq)
        push    rax
        push    rcx
        push    rdx
        push    rsi
        mov     rdx, [rsp + 32]         ; el RFLAGS guardado (4 push de 8 bytes = 32)
        lea     rsi, [t_rax]
        call    imprimir_cadena
        mov     ecx, 16
        call    imprimir_hex
        lea     rsi, [t_cf]
        mov     ecx, 0                  ; CF es el bit 0
        call    mostrar_bit
        lea     rsi, [t_zf]
        mov     ecx, 6                  ; ZF, el bit 6
        call    mostrar_bit
        lea     rsi, [t_sf]
        mov     ecx, 7                  ; SF, el bit 7
        call    mostrar_bit
        lea     rsi, [t_of]
        mov     ecx, 11                 ; OF, el bit 11
        call    mostrar_bit
        call    nueva_linea
        pop     rsi
        pop     rdx
        pop     rcx
        pop     rax
        popfq
        ret

; mostrar_bit: escribe el texto de RSI y el bit numero ECX de RDX (0 o 1)
mostrar_bit:
        call    imprimir_cadena
        mov     rax, rdx
        shr     rax, cl                 ; correr el bit pedido hasta el fondo
        and     eax, 1                  ; quedarse solo con ese bit
        call    imprimir_dec
        ret

segment readable writeable
t_titulo db '== Las palancas de 64 bits de Nova ==', 10, 0
t_paso1  db '[1] mov rax, 0x1122334455667788', 10, 0
t_paso2  db '[2] mov al, 0xFF', 10, 0
t_paso3  db '[3] mov ax, 0xBEEF', 10, 0
t_paso4  db '[4] mov eax, 0x12345678   (la mitad de arriba queda en CERO)', 10, 0
t_paso5  db '[5] mov rax, -1', 10, 0
t_paso5b db '    mov eax, -1', 10, 0
t_paso6  db '[6] mov r8, 0x1122334455667788 / mov r8b, 0xAA', 10, 0
t_paso7  db '[7] mov rdi, 0x1234 / mov dil, 0xAB', 10, 0
t_paso8  db '[8] bytes que baja RSP con un push: ', 0
t_paso9  db '[9] lea rax, [rip] = ', 0
t_paso10 db '[10] 0xFFFFFFFFFFFFFFFF + 1', 10, 0
t_paso11 db '[11] 0x7FFFFFFFFFFFFFFF + 1', 10, 0
t_paso12 db '[12] en 32 bits: mov eax, 0xFFFFFFFF / add eax, 1', 10, 0
t_aca    db '   (la etiqueta aca = ', 0
t_par    db ')', 10, 0
t_rax    db '    RAX = ', 0
t_eax    db '   EAX = ', 0
t_ax     db '   AX = ', 0
t_ah     db '   AH = ', 0
t_al     db '   AL = ', 0
t_r8     db '    R8 = ', 0
t_r8d    db '   R8D = ', 0
t_r8w    db '   R8W = ', 0
t_r8b    db '   R8B = ', 0
t_rdi    db '    DI (los 16 de abajo de RDI) = ', 0
t_cf     db '   CF=', 0
t_zf     db ' ZF=', 0
t_sf     db ' SF=', 0
t_of     db ' OF=', 0

include 'grimorio/linux64.inc'
```

### Salida esperada

```
== Las palancas de 64 bits de Nova ==
[1] mov rax, 0x1122334455667788
    RAX = 0x1122334455667788   EAX = 0x55667788   AX = 0x7788   AH = 0x77   AL = 0x88
[2] mov al, 0xFF
    RAX = 0x11223344556677FF   EAX = 0x556677FF   AX = 0x77FF   AH = 0x77   AL = 0xFF
[3] mov ax, 0xBEEF
    RAX = 0x112233445566BEEF   EAX = 0x5566BEEF   AX = 0xBEEF   AH = 0xBE   AL = 0xEF
[4] mov eax, 0x12345678   (la mitad de arriba queda en CERO)
    RAX = 0x0000000012345678   EAX = 0x12345678   AX = 0x5678   AH = 0x56   AL = 0x78
[5] mov rax, -1
    RAX = 0xFFFFFFFFFFFFFFFF   EAX = 0xFFFFFFFF   AX = 0xFFFF   AH = 0xFF   AL = 0xFF
    mov eax, -1
    RAX = 0x00000000FFFFFFFF   EAX = 0xFFFFFFFF   AX = 0xFFFF   AH = 0xFF   AL = 0xFF
[6] mov r8, 0x1122334455667788 / mov r8b, 0xAA
    R8 = 0x11223344556677AA   R8D = 0x556677AA   R8W = 0x77AA   R8B = 0xAA
[7] mov rdi, 0x1234 / mov dil, 0xAB
    DI (los 16 de abajo de RDI) = 0x12AB
[8] bytes que baja RSP con un push: 8
[9] lea rax, [rip] = 0x0040029F   (la etiqueta aca = 0x0040029F)
[10] 0xFFFFFFFFFFFFFFFF + 1
    RAX = 0x0000000000000000   CF=1 ZF=1 SF=0 OF=0
[11] 0x7FFFFFFFFFFFFFFF + 1
    RAX = 0x8000000000000000   CF=0 ZF=0 SF=1 OF=1
[12] en 32 bits: mov eax, 0xFFFFFFFF / add eax, 1
    RAX = 0x0000000000000000   CF=1 ZF=1 SF=0 OF=0
```

### ¿Para qué sirve?

En C y en Java, un `int` sigue siendo de 32 bits y un `long long` (el `long` de Java) es de 64: son `EAX` y `RAX`. Pasar de uno a otro es, exactamente, un `movsxd`. Python no tiene tope: sus enteros crecen solos, y por eso ahí no existe este problema.

Con dieciséis registros, un programa casi no necesita ir a la memoria mientras trabaja. Es buena parte de por qué los programas de 64 bits son más rápidos.

### Errores habituales

**Ogro: el −1 que no es −1.** `mov eax, -1` y después comparar `RAX` con 0: es positivo, y `jl` no salta.

**Ogro: copiar una dirección con 32 bits.** `mov eax, ebx` con una dirección en `RBX` pierde la mitad de arriba. Con direcciones chicas anda; con las de la pila, se cae.

**Slime: `AH` con un registro nuevo.** `mov ah, sil` da *disallowed combination of registers* («combinación de registros que no se permite»). `SIL`, `R8B` y compañía necesitan el prefijo REX, y con REX los nombres `AH`, `BH`, `CH` y `DH` no existen. Usá `AL`.

**Goblin: lo que ya no está.** `pushad`, `popad` y `pushfd` no existen en 64 bits. Los registros se guardan uno por uno; las banderas, con `pushfq`.

**Goblin: un dato de 4 bytes en uno de 8.** `mov rax, [x]` con `x dd 0`: tamaños distintos. Va `mov eax, [x]` o `movsxd rax, dword [x]`.

### Prueba del sello

- ¿Qué pasa con la mitad de arriba de `RAX` al escribir en `EAX`? ¿Y en `AX`?
- ¿Por qué `mov eax, -1` no deja −1 en `RAX`?
- ¿Cuándo va `movsxd` y cuándo alcanza con `mov eax, …`?
- ¿Cómo se llaman las partes de `R10`?
- ¿Cuántos bytes guarda un `push`?

### Referencias

- [Los registros en x64](https://learn.microsoft.com/es-es/cpp/build/x64-software-conventions) · cuáles se pueden pisar y cuáles hay que devolver · Microsoft
- [`mov`](https://www.felixcloutier.com/x86/mov) · qué pasa con la mitad de arriba · referencia de órdenes x86, en inglés

### Micro-misión R02-N03-P1 · La mitad que se apaga

```meta
lugar: La cámara del núcleo
personajes: Supernova, Sinapsis
carta: escribir una parte | AL y AX no tocan el resto · EAX pone en 0 la mitad de arriba de RAX
recompensa: xp 20, oro 20
```

#### Escena
Las sesenta y cuatro luces de `RAX` están encendidas. Nova quiere apagar solo las dieciséis últimas. La primera vez apagó de más.

#### Gheco sugiere
`mov rax, -1` prende **los 64 bits**. Ahora hay que poner en cero **solo los 16 de abajo** y dejar lo demás prendido.

Escribir en `EAX` no sirve: por la regla del modo largo, borra también **toda la mitad de arriba**. La parte de 16 bits de `RAX` se llama **`AX`**, y escribir ahí no toca el resto.

#### Desafío
Poné en cero solo los 16 bits de abajo de `RAX`.

#### Pasos
1. Buscá `mov     ___, 0`.
2. Probá primero con `eax` y tocá **Ejecutar**: `RAX` queda entero en cero.
3. Ahora cambialo por `ax` y volvé a **Ejecutar**: quedan 48 luces prendidas.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     rax, -1                 ; los 64 bits prendidos
        mov     ___, 0                  ; apagar los 16 de abajo

fin:
        mov     eax, 60
        xor     edi, edi
        syscall
```

#### Estado esperado
```
RAX = 0xFFFFFFFFFFFF0000
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     rax, -1                 ; los 64 bits prendidos
        mov     ax, 0                   ; apagar los 16 de abajo

fin:
        mov     eax, 60
        xor     edi, edi
        syscall
```

#### Al superarla
Cuarenta y ocho luces quedan encendidas, ni una menos. —El cuchillo fino —dice Nova— para el corte fino.

#### Imagen
- Una columna de 64 luces blancas azuladas; las 16 de abajo apagadas.
- Supernova con una pinza finita de luz; Sinapsis observa el corte.

### Micro-misión R02-N03-P2 · El menos uno que miente

```meta
lugar: La cámara del núcleo
personajes: Supernova, Gheco
criatura: ogre
carta: negativo en 64 bits | mov eax, -1 deja 4294967295 en RAX · mov rax, -1 sí es −1
recompensa: xp 20, oro 20
```

#### Escena
El termómetro del núcleo marca un grado bajo cero. El cartel dice «hace calor».

—Uno de los dos miente —dice Gheco, y se sopla las patas heladas.

#### Gheco sugiere
`mov eax, -1` prende los 32 bits de abajo y **deja en cero los de arriba**. Mirado en 64 bits, eso es 4294967295: un número enorme y **positivo**. Por eso `cmp rax, 0` con `jl` («saltar si es menor») no salta.

Para tener −1 en 64 bits hay que escribir el **registro entero**: `mov rax, -1`.

#### Desafío
Cargá la temperatura para que siga siendo negativa en 64 bits.

#### Pasos
1. Tocá **Ejecutar** y mirá `RAX` en el tablero: la mitad de arriba está en cero.
2. Cambiá `mov     eax, -1` por `mov     rax, -1`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, -1                 ; la temperatura del nucleo
        lea     rsi, [frio]
        cmp     rax, 0
        jl      mostrar                 ; menor que cero: frio
        lea     rsi, [calor]
mostrar:
        call    imprimir_cadena

        mov     ebx, 0
        call    salir

segment readable writeable
frio    db 'Hace frio.', 10, 0
calor   db 'Hace calor.', 10, 0

include 'grimorio/linux64.inc'
```

#### Salida esperada
```
Hace frio.
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     rax, -1                 ; la temperatura del nucleo
        lea     rsi, [frio]
        cmp     rax, 0
        jl      mostrar                 ; menor que cero: frio
        lea     rsi, [calor]
mostrar:
        call    imprimir_cadena

        mov     ebx, 0
        call    salir

segment readable writeable
frio    db 'Hace frio.', 10, 0
calor   db 'Hace calor.', 10, 0

include 'grimorio/linux64.inc'
```

#### Al superarla
El cartel se corrige solo. Gheco señala el termómetro, muy digno. —Yo **sabía** que tenía frío.

#### Imagen
- Un termómetro de cristal bajo cero con escarcha, al lado de un cartel luminoso; Gheco tirita.
- Supernova cambia una pieza del termómetro.

### Micro-misión R02-N03-P3 · Estirar sin romper

```meta
lugar: El depósito de las sondas
personajes: Supernova, Sinapsis
carta: movsxd | copia 32 bits en 64 repitiendo el signo · movsxd rax, dword [x]
recompensa: xp 20, oro 20
```

#### Escena
Las sondas viejas mandan sus números en cajas de 32 bits. Nova las abre en su mesa de 64 y un −15 se convierte en cuatro mil millones.

#### Gheco sugiere
La temperatura está guardada con **`dd`**: 4 bytes. Con `mov eax, [sonda]` entra, pero la mitad de arriba queda en cero y el negativo **se pierde**.

**`movsxd`** (de *sign extension*, «extender el signo») copia los 32 bits y **repite el signo** en toda la mitad de arriba: −15 sigue siendo −15. Como la etiqueta es de 4 bytes y el destino de 8, se aclara el tamaño del dato: `dword [sonda]`.

#### Desafío
Leé la temperatura estirando el signo a 64 bits.

#### Pasos
1. Buscá `___     rax, dword [sonda]`.
2. Cambiá `___` por `movsxd`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        lea     rsi, [t_sonda]
        call    imprimir_cadena
        ___     rax, dword [sonda]      ; de 32 a 64, con su signo
        call    imprimir_dec_signo
        call    nueva_linea

        mov     ebx, 0
        call    salir

segment readable writeable
sonda   dd -15                          ; 4 bytes
t_sonda db 'La sonda marca: ', 0

include 'grimorio/linux64.inc'
```

#### Salida esperada
```
La sonda marca: -15
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        lea     rsi, [t_sonda]
        call    imprimir_cadena
        movsxd  rax, dword [sonda]      ; de 32 a 64, con su signo
        call    imprimir_dec_signo
        call    nueva_linea

        mov     ebx, 0
        call    salir

segment readable writeable
sonda   dd -15                          ; 4 bytes
t_sonda db 'La sonda marca: ', 0

include 'grimorio/linux64.inc'
```

#### Al superarla
—Quince bajo cero —lee Nova—. Ahora sí. Pobre sonda.

#### Imagen
- Una mesa con cajas chicas de cobre marcadas «32» que se abren y estiran su luz hasta llenar cajas grandes marcadas «64».
- Supernova lee el número de una sonda cubierta de hielo.

### Micro-misión R02-N03-P4 · Ocho dormidos

```meta
lugar: El anillo orbital
personajes: Supernova, Sinapsis
carta: R8 a R15 | ocho registros más: se usan igual que los otros · su mitad de abajo es R8D … R15D
recompensa: xp 20, oro 20
```

#### Escena
Los nanobots dormidos se dejan cargar. Nova les pone un número a cada uno, del 1 al 8, como quien acuesta a ocho gatos. Al último no le alcanza la manta.

#### Gheco sugiere
Los registros nuevos se usan **igual** que los otros. `mov r8d, 1` escribe en la mitad de abajo de `R8` (la **D** es de *double word*, 4 bytes) y, por la regla del 32, la de arriba queda en cero.

Al programa le falta el octavo: cargar un 8 en `R15` y sumarlo a `RAX`. Si están todos, 1 + 2 + … + 8 da 36.

#### Desafío
Cargá y sumá el registro que falta para que el total dé 36.

#### Pasos
1. Debajo de `mov     r14d, 7`, agregá `mov     r15d, 8`.
2. Debajo de `add     rax, r14`, agregá `add     rax, r15`.
3. Tocá **Ejecutar**: RAX = 36, que en hexadecimal es 24h.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     r8d, 1
        mov     r9d, 2
        mov     r10d, 3
        mov     r11d, 4
        mov     r12d, 5
        mov     r13d, 6
        mov     r14d, 7

        xor     eax, eax                ; RAX = 0, entero
        add     rax, r8
        add     rax, r9
        add     rax, r10
        add     rax, r11
        add     rax, r12
        add     rax, r13
        add     rax, r14

fin:
        mov     eax, 60
        xor     edi, edi
        syscall
```

#### Estado esperado
```
RAX = 36
R15 = 8
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     r8d, 1
        mov     r9d, 2
        mov     r10d, 3
        mov     r11d, 4
        mov     r12d, 5
        mov     r13d, 6
        mov     r14d, 7
        mov     r15d, 8

        xor     eax, eax                ; RAX = 0, entero
        add     rax, r8
        add     rax, r9
        add     rax, r10
        add     rax, r11
        add     rax, r12
        add     rax, r13
        add     rax, r14
        add     rax, r15

fin:
        mov     eax, 60
        xor     edi, edi
        syscall
```

#### Al superarla
Por un instante, las dieciséis luces brillan juntas. Después cinco se vuelven a dormir.

—Están cerca —dice Sinapsis—. Cada uno va a despertarse cuando te haga falta **de verdad**.

#### Imagen
- Ocho nanobots en fila sobre una manta de luz, numerados del 1 al 8; el último se asoma sin manta.
- Supernova lo tapa; Sinapsis sonríe con su luz.

### Micro-misión R02-N03-P5 · Los nombres que no se juntan

```meta
lugar: El anillo orbital
personajes: Supernova, Gheco
criatura: slime
carta: SIL y AH | los bytes nuevos (SIL, DIL, R8B…) no conviven con AH, BH, CH, DH en una orden
recompensa: xp 20, oro 20
```

#### Escena
Dos nanobots se niegan a trabajar juntos. El viejo, `AH`, viene del 8086 y dice que él estaba primero. El nuevo, `SIL`, ni lo mira.

#### Gheco sugiere
En 64 bits, `RSI` tiene por fin un byte con nombre: **`SIL`**. Pero para nombrarlo la CPU usa el **prefijo REX**, y con REX los nombres `AH`, `BH`, `CH` y `DH` **dejan de existir**. Por eso `mov ah, sil` da *disallowed combination of registers* («combinación de registros que no se permite»).

`AL` no tiene ese problema: copiá ahí.

#### Desafío
Copiá el byte de `SIL` a un registro que sí pueda estar con él.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. Cambiá `mov     ah, sil` por `mov     al, sil`.
3. Tocá **Ejecutar**: AL = 07h.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        xor     eax, eax
        mov     esi, 0x1207
        mov     ah, sil                 ; el byte de abajo de RSI

fin:
        mov     eax, 60
        xor     edi, edi
        syscall
```

#### Estado esperado
```
AL = 7
SIL = 7
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        xor     eax, eax
        mov     esi, 0x1207
        mov     al, sil                 ; el byte de abajo de RSI

fin:
        mov     eax, 60
        xor     edi, edi
        syscall
```

#### Al superarla
`AH` se queda en su rincón, refunfuñando. `AL` y `SIL` se dan la pinza.

#### Imagen
- Dos nanobots de espaldas, uno de cobre viejo con la marca AH y otro nuevo con la marca SIL.
- Supernova los separa; Gheco presenta a AL y SIL, que se dan la mano.

### Micro-misión R02-N03-P6 · La gota que rebalsa

```meta
lugar: El depósito de las sondas
personajes: Supernova, Sinapsis
criatura: ogre
carta: el tamaño de la cuenta | add eax se pasa en 4294967295 · add rax sigue de largo
recompensa: xp 20, oro 20
```

#### Escena
El tanque de energía marca 4294967295. Nova deja caer una gota más y la aguja vuelve a cero.

—¿Se vació?

—No. Se te terminaron los números —dice Sinapsis.

#### Gheco sugiere
4294967295 es **lo más grande que entra en 32 bits**. `add eax, 1` hace la cuenta en 32: da la vuelta, queda 0 y prende `CF` y `ZF`. Encima, por escribir en `EAX`, la mitad de arriba de `RAX` también queda en cero.

Si la cuenta se hace en **64 bits**, con `RAX`, hay lugar de sobra.

#### Desafío
Hacé la suma en 64 bits para que el tanque siga contando.

#### Pasos
1. Tocá **Ejecutar**: da 0.
2. Cambiá `add     eax, 1` por `add     rax, 1`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4294967295         ; el tanque, al tope de 32 bits
        add     eax, 1                  ; una gota mas
        lea     rsi, [t_tanque]
        call    imprimir_cadena
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

segment readable writeable
t_tanque db 'Energia: ', 0

include 'grimorio/linux64.inc'
```

#### Salida esperada
```
Energia: 4294967296
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4294967295         ; el tanque, al tope de 32 bits
        add     rax, 1                  ; una gota mas
        lea     rsi, [t_tanque]
        call    imprimir_cadena
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

segment readable writeable
t_tanque db 'Energia: ', 0

include 'grimorio/linux64.inc'
```

#### Al superarla
La aguja pasa el tope como si no existiera. —¿Y hasta dónde llega? —pregunta Nova.

—Hasta dieciocho trillones. Avisame cuando lo llenes.

#### Imagen
- Un tanque de vidrio gigante lleno hasta el borde de una marca «32 bits»; arriba, mucho más lugar vacío hasta «64 bits».
- Supernova deja caer una gota de luz; Sinapsis mira la aguja.

### Micro-misión R02-N03-P7 · La foto de las banderas

```meta
lugar: La cámara del núcleo
personajes: Supernova, Sinapsis
criatura: goblin
carta: pushfq | apila las banderas (8 bytes) · pop rax las pasa a un registro · CF es el bit 0
recompensa: xp 20, oro 20
```

#### Escena
Las banderas duran lo que dura la orden siguiente. Nova quiere una foto, para mirarlas tranquila.

#### Gheco sugiere
Para guardar las banderas se **apilan** y se sacan a un registro. En 32 bits era `pushfd`; en 64 ya no existe, porque la pila va de a 8 bytes. Se llama **`pushfq`** (la **q** es de *quadword*, 8 bytes).

Después, `pop rax` trae la foto, y `and eax, 1` deja solo el **bit 0**, que es `CF`: 1 si la cuenta se pasó de 64 bits.

#### Desafío
Apilá las banderas con la orden de 64 bits.

#### Pasos
1. Tocá **Ejecutar** y leé el error: `pushfd` ya no existe.
2. Cambiá `pushfd` por `pushfq`.
3. Tocá **Ejecutar**: EAX = 1, la cuenta se pasó.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     rax, -1                 ; los 64 bits prendidos
        add     rax, 1                  ; se pasa: CF = 1
        pushfd                          ; la foto, a la pila
        pop     rax
        and     eax, 1                  ; solo el bit 0: CF

fin:
        mov     eax, 60
        xor     edi, edi
        syscall
```

#### Estado esperado
```
EAX = 1
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     rax, -1                 ; los 64 bits prendidos
        add     rax, 1                  ; se pasa: CF = 1
        pushfq                          ; la foto, a la pila
        pop     rax
        and     eax, 1                  ; solo el bit 0: CF

fin:
        mov     eax, 60
        xor     edi, edi
        syscall
```

#### Al superarla
La foto sale nítida: una banderita levantada y las demás quietas. Nova la guarda en el abrigo.

#### Imagen
- Una cámara de luz que fotografía un mástil con banderitas; una está levantada, con la marca CF.
- Supernova sostiene la foto revelada.

### Micro-misión R02-N03-P8 · Los granos de la leyenda

```meta
lugar: El tablero del sabio
personajes: Supernova, Gheco, Sinapsis
carta: R12 de contador | sobrevive a las llamadas al sistema y a Windows · shl rbx, 1 = el doble
recompensa: xp 20, oro 20
```

#### Escena
Un sabio pidió su pago en trigo: un grano en la primera casilla del ajedrez, dos en la segunda, cuatro en la tercera… siempre el doble.

—¿Y eso es mucho? —pregunta Gheco.

#### Gheco sugiere
El programa suma casilla por casilla. `RBX` tiene los granos de la casilla, y **`shl rbx, 1`** (correr los bits un lugar a la izquierda) los duplica. El contador está en **`R12`**: el sistema no lo toca.

Ahora cuenta hasta la casilla **32**, y el total es justo lo más grande de 32 bits. Un tablero tiene **64** casillas.

El **`jbe`** del final ya lo conocés (*jump if below or equal*): vuelve a `casilla` mientras el contador sea menor o igual.

#### Desafío
Recorré el tablero entero y mirá cuántos granos son.

#### Pasos
1. Tocá **Ejecutar**: el total hasta la casilla 32 es 4294967295.
2. Cambiá `cmp     r12d, 32` por `cmp     r12d, 64`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        xor     eax, eax                ; RAX = el total
        mov     ebx, 1                  ; RBX = granos de esta casilla
        mov     r12d, 1                 ; R12 = numero de casilla
casilla:
        add     rax, rbx
        shl     rbx, 1                  ; la que sigue tiene el doble
        inc     r12d
        cmp     r12d, 32
        jbe     casilla

        lea     rsi, [t_total]
        call    imprimir_cadena
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

segment readable writeable
t_total db 'Granos: ', 0

include 'grimorio/linux64.inc'
```

#### Salida esperada
```
Granos: 18446744073709551615
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        xor     eax, eax                ; RAX = el total
        mov     ebx, 1                  ; RBX = granos de esta casilla
        mov     r12d, 1                 ; R12 = numero de casilla
casilla:
        add     rax, rbx
        shl     rbx, 1                  ; la que sigue tiene el doble
        inc     r12d
        cmp     r12d, 64
        jbe     casilla

        lea     rsi, [t_total]
        call    imprimir_cadena
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

segment readable writeable
t_total db 'Granos: ', 0

include 'grimorio/linux64.inc'
```

#### Al superarla
Dieciocho trillones. Es justo el número más grande que entra en 64 bits: todas las luces de `RAX` prendidas.

Gheco se sienta. En el anillo, **`R12`** abre los ojos, muy orgulloso de no haber perdido la cuenta. Ya son cuatro.

#### Imagen
- Un tablero de ajedrez gigante con montañas de granos luminosos que crecen casilla a casilla hasta tapar el cielo.
- Supernova cuenta con un nanobot marcado R12; Gheco, sentado, con la boca abierta.

## R02-N04 · Datos y direcciones en 64 bits: qué tan lejos está

```meta
tipo: tema
criatura: orc
padre: R02-N03
precio: 0
temas: maq.direcciones, maq.memoria
usa: maq.registros, prog.bucles, prog.matematica-azar
```

### Crónica

Nova arma su inventario de nuevo. En los Anillos, cada «dónde está» ocupaba 4 bytes. Acá ocupa 8, y al primer intento se le mezcla la espada con el escudo.

—Mirá adentro de tu `lea` —dice Sinapsis—. No guarda **dónde** está la espada. Guarda **qué tan lejos** está de vos. Por eso tu programa anda aunque el sistema lo cargue en cualquier lado.

### Objetivos

Manejar direcciones de **8 bytes**: tablas de punteros con `dq` y escala `*8`, las direcciones **relativas a `RIP`**, el
límite de los números escritos adentro de una orden, y cómo leer datos chicos en registros grandes.

### Antes de empezar

- `db`, `dw`, `dd`, `dq`; `[base + índice*escala + desplazamiento]` y `lea`.
- `movsxd` y la regla de la mitad de arriba.
- `div`, `idiv` y `cdq` de los Anillos.

### Explicación

#### Una dirección ocupa 8 bytes
| | 8086 | 32 bits | **64 bits** |
|---|---|---|---|
| Guardar una dirección | `dw` | `dd` | **`dq`** |
| Recorrer una tabla de direcciones | de a 2 | `[ebx + ecx*4]` | **`[rbx + rcx*8]`** |

Una **tabla de punteros** es una lista de direcciones (un **puntero** es eso: un dato que guarda la dirección de otro):
```asm
punteros   dq n_espada, n_escudo, n_pocion      ; tres direcciones de 8 bytes
CANTIDAD   = ($ - punteros) / 8                 ; fasm cuenta cuántas hay
...
        lea     rbx, [punteros]
        mov     rsi, [rbx + r13*8]              ; la número R13
```
`$` es «acá»: `$ - punteros` son los bytes de la tabla. Si agregás un objeto, `CANTIDAD` se ajusta sola.

#### Relativas a `RIP`
En 32 bits, `mov eax, [vida]` guarda adentro de la orden **la dirección** de `vida`. En 64, guarda **la distancia** desde la orden hasta el dato: `[rip + distancia]`. Mientras la CPU ejecuta una orden, `RIP` ya apunta a la siguiente. Le suma la distancia y llega.

¿Para qué tanta vuelta? Porque **la distancia no cambia si el programa se carga en otro lugar**: el código y los datos se mudan juntos. Hoy los sistemas cargan los programas en direcciones al azar, para que un atacante no pueda adivinar dónde está cada cosa. Eso se llama **ASLR** (*address space layout randomization*, «desordenar las direcciones»).

Dos consecuencias prácticas:
1. Para cargar una dirección, **`lea rsi, [texto]`**. `mov esi, texto` mete la dirección como un número de 32 bits: anda mientras el programa esté cargado abajo, y un día no.
2. **`RIP` no se junta con un índice.** En vez de `[tabla + rcx*8]`, primero `lea rbx, [tabla]` y después `[rbx + rcx*8]`.

#### Los números adentro de una orden siguen siendo de 32 bits
Un número escrito en la orden (un **inmediato**) ocupa como mucho 4 bytes, y la CPU lo **estira con signo**. Por eso `add rax, -2` anda, pero `add rax, 100000000h` no entra: *immediate value out of signed range*.

La única que acepta 8 bytes es **`mov` a un registro de 64**: `mov rdx, 100000000h`. Cargalo ahí y hacé la cuenta con el registro.

#### Leer datos chicos
| Dato | Con signo | Sin signo |
|---|---|---|
| byte | `movsx rax, byte [x]` | `movzx eax, byte [x]` |
| word | `movsx rax, word [x]` | `movzx eax, word [x]` |
| dword | `movsxd rax, dword [x]` | `mov eax, [x]` |

#### Dividir con signo: `cqo`
`idiv rcx` divide el número de 128 bits que forman `RDX:RAX`. Antes hay que estirar el signo de `RAX` a `RDX`: eso hace **`cqo`** (*convert quadword to octoword*), el `cdq` de 64 bits. Sin signo, `xor edx, edx` y `div`.

#### Lo que se fue
En 64 bits ya no existen `pushad`/`popad`, las cuentas en BCD (`daa`, `aaa`…), `into`, `bound`, `jcxz` (queda `jrcxz`) ni apilar los registros de segmento. Casi nadie los usaba, y liberaron lugar para el prefijo REX.

### Código de ejemplo

```asm
; El inventario de Nova en 64 bits: punteros de 8 bytes y direcciones relativas a RIP.
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        lea     rsi, [t_titulo]
        call    imprimir_cadena

        ; [1] una direccion ocupa 8 bytes: se guarda en un dq
        lea     rsi, [t_paso1]
        call    imprimir_cadena
        lea     rax, [n_espada]         ; la direccion del primer nombre
        mov     ecx, 16
        call    imprimir_hex
        call    nueva_linea
        lea     rsi, [t_paso1b]
        call    imprimir_cadena
        mov     rax, [punteros]         ; la misma direccion, guardada en la tabla
        call    imprimir_hex
        call    nueva_linea

        ; [2] recorrer la tabla de punteros: [base + indice*8]
        lea     rsi, [t_paso2]
        call    imprimir_cadena
        lea     rbx, [punteros]         ; RBX = donde empieza la tabla de nombres
        lea     r12, [cantidades]       ; R12 = donde empieza la tabla de cantidades
        xor     r13d, r13d              ; R13 = el numero de objeto (0, 1, 2...)
.objeto:
        lea     rsi, [t_guion]
        call    imprimir_cadena
        mov     rsi, [rbx + r13*8]      ; el puntero numero R13 (cada uno ocupa 8)
        call    imprimir_cadena
        lea     rsi, [t_dos_puntos]
        call    imprimir_cadena
        mov     rax, [r12 + r13*8]      ; la cantidad numero R13 (un dq)
        call    imprimir_dec
        call    nueva_linea
        inc     r13d
        cmp     r13d, CANTIDAD
        jb      .objeto

        ; [3] relativa a RIP: la instruccion guarda una DISTANCIA, no la direccion
        lea     rsi, [t_paso3]
        call    imprimir_cadena
aca:    lea     r14, [n_espada]         ; 7 bytes: 4C 8D 35 y 4 bytes de distancia
        movsxd  r15, dword [aca + 3]    ; leer esos 4 bytes desde el propio codigo
        lea     rsi, [t_dist]
        call    imprimir_cadena
        mov     rax, r15
        mov     ecx, 8
        call    imprimir_hex
        call    nueva_linea
        lea     rsi, [t_cuenta]
        call    imprimir_cadena
        lea     rax, [aca + 7]          ; donde termina la instruccion (= RIP al ejecutarla)
        add     rax, r15                ; + la distancia
        mov     ecx, 16
        call    imprimir_hex
        call    nueva_linea
        lea     rsi, [t_lea]
        call    imprimir_cadena
        mov     rax, r14                ; lo que dio el lea
        call    imprimir_hex
        call    nueva_linea

        ; [4] los numeros dentro de una instruccion siguen siendo de 32 bits
        lea     rsi, [t_paso4]
        call    imprimir_cadena
        xor     eax, eax
        add     rax, -2                 ; el -2 viaja en 4 bytes (FFFFFFFE) y se estira con signo
        mov     ecx, 16
        call    imprimir_hex
        call    nueva_linea
        lea     rsi, [t_paso4b]
        call    imprimir_cadena
        mov     rax, 0x123456789ABCDEF0 ; la UNICA instruccion que lleva un numero de 8 bytes
        call    imprimir_hex
        call    nueva_linea

        ; [5] estirar al leer: movsxd (con signo) y movzx (con ceros)
        lea     rsi, [t_paso5]
        call    imprimir_cadena
        movsxd  rax, dword [temperatura]        ; -15 en 4 bytes -> -15 en 8
        call    imprimir_dec_signo
        call    nueva_linea
        lea     rsi, [t_paso5b]
        call    imprimir_cadena
        mov     eax, dword [temperatura]        ; sin estirar el signo: ceros arriba
        call    imprimir_dec_signo
        call    nueva_linea
        lea     rsi, [t_paso5c]
        call    imprimir_cadena
        movzx   eax, byte [nivel]               ; un byte -> todo RAX, con ceros
        call    imprimir_dec
        call    nueva_linea

        ; [6] little endian, igual que siempre: el byte de abajo va primero
        lea     rsi, [t_paso6]
        call    imprimir_cadena
        movzx   eax, byte [numero]
        mov     ecx, 2
        call    imprimir_hex
        call    nueva_linea

        mov     ebx, 0
        call    salir

segment readable writeable
punteros        dq n_espada, n_escudo, n_pocion, n_llave        ; direcciones: 8 bytes cada una
CANTIDAD        = ($ - punteros) / 8                            ; cuantos punteros hay (4)
cantidades      dq 1, 2, 12, 3
n_espada        db 'espada de luz', 0
n_escudo        db 'escudo de fotones', 0
n_pocion        db 'pocion de energia', 0
n_llave         db 'llave del anillo', 0
temperatura     dd -15
nivel           db 200
numero          dq 0x1122334455667788

t_titulo        db '== El inventario de Nova ==', 10, 0
t_paso1         db '[1] lea rax, [n_espada]   = ', 0
t_paso1b        db '    mov rax, [punteros]   = ', 0
t_paso2         db '[2] la tabla de punteros:', 10, 0
t_guion         db '    - ', 0
t_dos_puntos    db ': ', 0
t_paso3         db '[3] lea r14, [n_espada] por dentro:', 10, 0
t_dist          db '    distancia guardada en la instruccion = ', 0
t_cuenta        db '    fin de la instruccion + distancia    = ', 0
t_lea           db '    lo que dio el lea                    = ', 0
t_paso4         db '[4] xor eax, eax / add rax, -2           = ', 0
t_paso4b        db '    mov rax, 0x123456789ABCDEF0          = ', 0
t_paso5         db '[5] movsxd rax, dword [temperatura]      = ', 0
t_paso5b        db '    mov eax, dword [temperatura]         = ', 0
t_paso5c        db '    movzx eax, byte [nivel]              = ', 0
t_paso6         db '[6] primer byte de 0x1122334455667788    = ', 0

include 'grimorio/linux64.inc'
```

### Salida esperada

```
== El inventario de Nova ==
[1] lea rax, [n_espada]   = 0x0000000000401339
    mov rax, [punteros]   = 0x0000000000401339
[2] la tabla de punteros:
    - espada de luz: 1
    - escudo de fotones: 2
    - pocion de energia: 12
    - llave del anillo: 3
[3] lea r14, [n_espada] por dentro:
    distancia guardada en la instruccion = 0x00001166
    fin de la instruccion + distancia    = 0x0000000000401339
    lo que dio el lea                    = 0x0000000000401339
[4] xor eax, eax / add rax, -2           = 0xFFFFFFFFFFFFFFFE
    mov rax, 0x123456789ABCDEF0          = 0x123456789ABCDEF0
[5] movsxd rax, dword [temperatura]      = -15
    mov eax, dword [temperatura]         = 4294967281
    movzx eax, byte [nivel]              = 200
[6] primer byte de 0x1122334455667788    = 0x88
```

### ¿Para qué sirve?

`char *nombres[] = {"espada", "escudo"};` en C es, byte por byte, `nombres dq espada, escudo`. Una lista de Python es lo mismo: una tabla de punteros de 8 bytes, uno por elemento. Y los compiladores generan `lea …, [rip + distancia]` todo el tiempo: así se hacen los programas que pueden cargarse en cualquier lado.

### Errores habituales

**Ogro: punteros en `dd`.** La tabla ensambla, pero cada lectura de 8 bytes junta **dos** direcciones en una: *segmentation fault*.

**Ogro: la escala vieja.** `[rbx + rcx*4]` en una tabla de `dq` lee a caballo entre dos elementos.

**Goblin: el número grande en la cuenta.** `add rax, 100000000h`: no entra. Pasalo por un registro.

**Ogro: dividir sin `cqo`.** Con `xor edx, edx` y un número negativo, `idiv` cree que es uno positivo enorme.

**Goblin: `movzx rax, dword [x]`.** No existe porque no hace falta: `mov eax, [x]` ya pone los ceros.

### Prueba del sello

- ¿Con qué se declara una tabla de direcciones? ¿Qué escala lleva?
- ¿Qué guarda adentro `lea rsi, [texto]`: una dirección o una distancia? ¿Por qué conviene?
- ¿Cómo se suma 100000000h a `RAX`?
- ¿Qué hace `cqo` y cuándo va?
- ¿Por qué `CANTIDAD` no hay que cambiarla al agregar un objeto?

### Referencias

- [`lea`](https://www.felixcloutier.com/x86/lea) · calcular una dirección sin leerla · referencia de órdenes x86, en inglés
- [Manual de fasm](https://flatassembler.net/docs.php?article=manual) · las directivas y los formatos · la página oficial, en inglés

### Micro-misión R02-N04-P1 · La espada y el escudo mezclados

```meta
lugar: El inventario de la Estrella
personajes: Supernova, Gheco
carta: tabla de punteros | dq (8 bytes cada uno) · [rbx + rcx*8]
recompensa: xp 20, oro 20
```

#### Escena
Nova pide el segundo objeto y le sale algo que es mitad espada, mitad escudo. No sirve para atacar **ni** para defenderse.

#### Gheco sugiere
La tabla guarda **direcciones**, y en 64 bits cada una ocupa **8 bytes**: por eso se declara con `dq`.

Para llegar a la número `RCX` hay que avanzar `RCX` veces 8 bytes. Eso se escribe con la **escala**: `[rbx + rcx*8]`. En 32 bits era `*4`.

#### Desafío
Poné la escala de una tabla de direcciones de 64 bits.

#### Pasos
1. Buscá `mov     rsi, [rbx + rcx*___]`.
2. Cada dirección mide 8 bytes: cambiá `___` por `8`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        lea     rbx, [punteros]         ; donde empieza la tabla
        mov     ecx, 1                  ; el segundo (se cuenta desde 0)
        mov     rsi, [rbx + rcx*___]      ; su direccion
        call    imprimir_cadena

        mov     ebx, 0
        call    salir

segment readable writeable
punteros dq n_espada, n_escudo, n_pocion
n_espada db 'espada de luz', 10, 0
n_escudo db 'escudo de fotones', 10, 0
n_pocion db 'pocion de energia', 10, 0

include 'grimorio/linux64.inc'
```

#### Salida esperada
```
escudo de fotones
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        lea     rbx, [punteros]         ; donde empieza la tabla
        mov     ecx, 1                  ; el segundo (se cuenta desde 0)
        mov     rsi, [rbx + rcx*8]      ; su direccion
        call    imprimir_cadena

        mov     ebx, 0
        call    salir

segment readable writeable
punteros dq n_espada, n_escudo, n_pocion
n_espada db 'espada de luz', 10, 0
n_escudo db 'escudo de fotones', 10, 0
n_pocion db 'pocion de energia', 10, 0

include 'grimorio/linux64.inc'
```

#### Al superarla
El escudo aparece entero. Gheco se mete abajo, por las dudas.

#### Imagen
- Estanterías de luz con casilleros anchos marcados «8 bytes»; en uno, un escudo de fotones.
- Supernova lo saca; en el piso quedó un objeto raro mitad espada, mitad escudo.

### Micro-misión R02-N04-P2 · El estante angosto

```meta
lugar: El inventario de la Estrella
personajes: Supernova, Sinapsis
criatura: orc
carta: punteros en dd | cada lectura de 8 bytes junta dos: Segmentation fault → dq
recompensa: xp 20, oro 20
```

#### Escena
El estante es de los Anillos: casilleros de 4 bytes. Las direcciones entran… apretadas de a dos. Cuando Nova mete la mano, el estante la muerde.

#### Gheco sugiere
La tabla está declarada con **`dd`**: 4 bytes por dirección. fasm no se queja, porque estas direcciones son chicas y entran.

Pero `mov rsi, [rbx + rcx*8]` lee **8 bytes**: se lleva **dos direcciones pegadas**, que juntas no apuntan a ningún lado. Linux corta el programa con *Segmentation fault*. Las direcciones de 64 bits van en **`dq`**.

#### Desafío
Ensanchá la tabla para que cada dirección tenga sus 8 bytes.

#### Pasos
1. Tocá **Ejecutar**: el Orco de la memoria aparece con una dirección rarísima.
2. En `punteros dd`, cambiá `dd` por `dq`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        lea     rbx, [punteros]
        mov     ecx, 0                  ; el primero
        mov     rsi, [rbx + rcx*8]
        call    imprimir_cadena

        mov     ebx, 0
        call    salir

segment readable writeable
punteros dd n_mapa, n_llave
n_mapa   db 'mapa estelar', 10, 0
n_llave  db 'llave del anillo', 10, 0

include 'grimorio/linux64.inc'
```

#### Salida esperada
```
mapa estelar
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        lea     rbx, [punteros]
        mov     ecx, 0                  ; el primero
        mov     rsi, [rbx + rcx*8]
        call    imprimir_cadena

        mov     ebx, 0
        call    salir

segment readable writeable
punteros dq n_mapa, n_llave
n_mapa   db 'mapa estelar', 10, 0
n_llave  db 'llave del anillo', 10, 0

include 'grimorio/linux64.inc'
```

#### Al superarla
El estante se ensancha con un suspiro. El mapa sale sin que nadie muerda a nadie.

#### Imagen
- Un estante de cobre angosto con dientes, del que asoman papeles apretados; al lado, uno ancho de luz.
- Supernova se mira los dedos; Sinapsis cambia los carteles.

### Micro-misión R02-N04-P3 · Qué tan lejos

```meta
lugar: El faro de las distancias
personajes: Supernova, Sinapsis
carta: [rip + distancia] | dónde termina la orden + la distancia guardada = la dirección del dato
recompensa: xp 20, oro 20
```

#### Escena
Sinapsis abre el `lea` con dos dedos de luz, como quien abre una nuez. Adentro no hay ninguna dirección. Hay un número chiquito.

—¿Y esto qué es?

—Los pasos que te faltan para llegar.

#### Gheco sugiere
Esta orden `lea` ocupa **7 bytes**: tres que dicen qué hacer y cuatro con la **distancia** hasta el dato. El programa lee esos cuatro desde su propio código (`[aca + 3]`).

La distancia se cuenta **desde el final de la orden**, porque ahí está `RIP` mientras se ejecuta. El final es `aca` más 7. Si a eso se le suma la distancia, tiene que dar lo mismo que dio el `lea`: entonces `RBX` menos `RAX` da 0.

#### Desafío
Calculá dónde termina la orden para que la cuenta cierre.

#### Pasos
1. Buscá `lea     rax, [aca + ___]`.
2. La orden ocupa 7 bytes: cambiá `___` por `7`.
3. Andá con **Paso a paso** y tocá **Código máquina** en el `lea` de `aca`: los últimos 4 bytes son la distancia.
4. Tocá **Ejecutar**: RDX = 0, son iguales.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
aca:    lea     rbx, [n_faro]           ; 7 bytes: 48 8D 1D y 4 de distancia
        movsxd  rcx, dword [aca + 3]    ; leer la distancia del propio codigo

        lea     rax, [aca + ___]          ; donde termina la orden (ahi esta RIP)
        add     rax, rcx                ; + la distancia

        mov     rdx, rbx
        sub     rdx, rax                ; 0 = dio la misma direccion

fin:
        mov     eax, 60
        xor     edi, edi
        syscall

segment readable writeable
n_faro  db 'el faro', 0
```

#### Estado esperado
```
RDX = 0
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
aca:    lea     rbx, [n_faro]           ; 7 bytes: 48 8D 1D y 4 de distancia
        movsxd  rcx, dword [aca + 3]    ; leer la distancia del propio codigo

        lea     rax, [aca + 7]          ; donde termina la orden (ahi esta RIP)
        add     rax, rcx                ; + la distancia

        mov     rdx, rbx
        sub     rdx, rax                ; 0 = dio la misma direccion

fin:
        mov     eax, 60
        xor     edi, edi
        syscall

segment readable writeable
n_faro  db 'el faro', 0
```

#### Al superarla
—O sea que si mudo todo, las cosas siguen igual de lejos —dice Nova.

—Por eso el programa no se entera de la mudanza —dice Sinapsis.

#### Imagen
- Un faro en un mar de luz con una cuerda numerada que sale de una orden abierta como una nuez y llega hasta el faro.
- Supernova cuenta los pasos en la cuerda; Sinapsis sostiene la nuez.

### Micro-misión R02-N04-P4 · El número que no entra

```meta
lugar: El inventario de la Estrella
personajes: Supernova, Gheco
criatura: goblin
carta: inmediato de 32 bits | número grande en una cuenta: primero mov rdx, número y después add rax, rdx
recompensa: xp 20, oro 20
```

#### Escena
Nova quiere sumar un cofre entero de monedas de una sola vez. La boca de la máquina mide 32 bits. El cofre, no.

#### Gheco sugiere
Un número escrito **adentro de una orden** es de 32 bits como mucho. `100000000h` tiene 33: fasm avisa *immediate value out of signed range* («el número se pasa del rango con signo»).

Hay una sola orden que acepta los 64: **`mov` a un registro de 64**. Entonces se hace en dos pasos: el cofre a `RDX`, y después la suma con el registro.

#### Desafío
Sumá el número grande pasándolo antes por `RDX`.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. Cambiá `add     rax, 100000000h` por `mov     rdx, 100000000h`.
3. Debajo, agregá `add     rax, rdx`.
4. Tocá **Ejecutar**.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 5                  ; lo que ya habia
        add     rax, 100000000h         ; el cofre, de un saque

fin:
        mov     eax, 60
        xor     edi, edi
        syscall
```

#### Estado esperado
```
RAX = 0x100000005
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 5                  ; lo que ya habia
        mov     rdx, 100000000h         ; el cofre: no entra en una suma
        add     rax, rdx

fin:
        mov     eax, 60
        xor     edi, edi
        syscall
```

#### Al superarla
Primero a la carretilla, después a la máquina. Gheco empuja. Bueno, va sentado arriba.

#### Imagen
- Una máquina con una boca angosta marcada «32» y un cofre enorme que no pasa.
- Supernova lo lleva en una carretilla marcada RDX; Gheco va sentado encima del cofre.

### Micro-misión R02-N04-P5 · La caja chica en la mesa grande

```meta
lugar: El inventario de la Estrella
personajes: Supernova, Sinapsis
criatura: goblin
carta: leer un dd en 64 bits | sin signo: mov eax, [x] (arriba quedan ceros) · con signo: movsxd
recompensa: xp 20, oro 20
```

#### Escena
Los precios viejos están en cajas de 4 bytes. Nova las apoya en su mesa de 8 y la mesa protesta.

#### Gheco sugiere
`precio` está en un `dd` (4 bytes) y el programa lo quiere leer en `RAX` (8 bytes): *operand sizes do not match*.

Un precio no es negativo. Entonces alcanza con leerlo en **`EAX`**: entran los 4 bytes y, por la regla del modo largo, **la mitad de arriba queda en cero**. `RAX` ya vale el precio.

#### Desafío
Leé el precio en la mitad que le corresponde.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. Cambiá `mov     rax, [precio]` por `mov     eax, [precio]`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     rax, -1                 ; RAX venia lleno de otra cosa
        mov     rax, [precio]           ; 4 bytes: arriba quedan ceros
        add     rax, rax                ; compramos dos
        lea     rsi, [t_total]
        call    imprimir_cadena
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

segment readable writeable
precio  dd 1500
t_total db 'Dos escudos: ', 0

include 'grimorio/linux64.inc'
```

#### Salida esperada
```
Dos escudos: 3000
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     rax, -1                 ; RAX venia lleno de otra cosa
        mov     eax, [precio]           ; 4 bytes: arriba quedan ceros
        add     rax, rax                ; compramos dos
        lea     rsi, [t_total]
        call    imprimir_cadena
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

segment readable writeable
precio  dd 1500
t_total db 'Dos escudos: ', 0

include 'grimorio/linux64.inc'
```

#### Al superarla
La caja chica entra en la mitad de abajo y la de arriba queda limpia. —Gratis —dice Sinapsis, que no regala nada.

#### Imagen
- Una mesa de dos mitades; en la de abajo, una caja de cobre chica; la de arriba se limpia sola con un brillo.
- Supernova cuenta monedas de fotones.

### Micro-misión R02-N04-P6 · El promedio del hielo

```meta
lugar: El faro de las distancias
personajes: Supernova, Gheco
criatura: ogre
carta: cqo | estira el signo de RAX a RDX antes de idiv (el cdq de 64 bits)
recompensa: xp 20, oro 20
```

#### Escena
Cinco sondas, cinco temperaturas, casi todas bajo cero. El promedio da tres trillones de grados. Gheco se abanica.

#### Gheco sugiere
`idiv rcx` divide el número que forman **`RDX:RAX`** juntos. La suma es −30, pero el programa pone `RDX` en 0: entonces el número entero deja de ser negativo y se vuelve gigante.

Con signo, `RDX` tiene que llevar **el signo de `RAX`** repetido. Lo hace **`cqo`**, sin datos al lado: es el `cdq` de los Anillos, en 64 bits.

#### Desafío
Prepará `RDX` para una división con signo.

#### Pasos
1. Tocá **Ejecutar**: el promedio es un disparate.
2. Cambiá `xor     edx, edx` por `cqo`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        lea     rbx, [sondas]
        xor     eax, eax                ; RAX = la suma
        xor     r13d, r13d              ; R13 = que sonda
sumar:
        movsxd  rdx, dword [rbx + r13*4] ; cada una ocupa 4 bytes
        add     rax, rdx
        inc     r13d
        cmp     r13d, 5
        jb      sumar

        mov     ecx, 5
        xor     edx, edx                ; preparar RDX
        idiv    rcx                     ; RAX = suma / 5
        lea     rsi, [t_prom]
        call    imprimir_cadena
        call    imprimir_dec_signo
        call    nueva_linea

        mov     ebx, 0
        call    salir

segment readable writeable
sondas  dd -15, 3, -22, -4, 8
t_prom  db 'Promedio: ', 0

include 'grimorio/linux64.inc'
```

#### Salida esperada
```
Promedio: -6
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        lea     rbx, [sondas]
        xor     eax, eax                ; RAX = la suma
        xor     r13d, r13d              ; R13 = que sonda
sumar:
        movsxd  rdx, dword [rbx + r13*4] ; cada una ocupa 4 bytes
        add     rax, rdx
        inc     r13d
        cmp     r13d, 5
        jb      sumar

        mov     ecx, 5
        cqo                             ; RDX = el signo de RAX
        idiv    rcx                     ; RAX = suma / 5
        lea     rsi, [t_prom]
        call    imprimir_cadena
        call    imprimir_dec_signo
        call    nueva_linea

        mov     ebx, 0
        call    salir

segment readable writeable
sondas  dd -15, 3, -22, -4, 8
t_prom  db 'Promedio: ', 0

include 'grimorio/linux64.inc'
```

#### Al superarla
—Seis bajo cero —dice Nova. Gheco deja de abanicarse y pide una manta.

El que llevaba la cuenta de las sondas, **`R13`**, se queda despierto. Ya son cinco.

#### Imagen
- Cinco sondas con escarcha flotan en fila; un nanobot con la marca R13 las va señalando.
- Gheco con un abanico en una pata y una manta en la otra; Supernova lee el promedio.

### Micro-misión R02-N04-P7 · Un objeto más

```meta
lugar: El inventario de la Estrella
personajes: Supernova, Sinapsis
carta: CANTIDAD = ($ - tabla) / 8 | fasm cuenta los elementos: agregás un dato y el código no cambia
recompensa: xp 20, oro 20
```

#### Escena
Nova encontró un mapa estelar. Quiere guardarlo sin desarmar el inventario.

—Si lo armaste bien —dice Sinapsis—, no vas a tocar ni una orden.

#### Gheco sugiere
El bucle termina cuando `R13` llega a `CANTIDAD`, y `CANTIDAD` la calcula fasm: los bytes de la tabla divididos por 8. **`$`** quiere decir «esta posición».

Para agregar un objeto solo hay que tocar los **datos**, en tres lugares: el puntero en `punteros`, la cantidad en `cantidades` y el texto del nombre. Los dos primeros, **al final de su lista**, para que queden en el mismo lugar.

#### Desafío
Agregá el mapa estelar (hay 1) al inventario, sin tocar el código.

#### Pasos
1. En `punteros`, después de `n_pocion`, agregá `, n_mapa`.
2. En `cantidades`, después del `12`, agregá `, 1`.
3. Debajo de `n_pocion`, agregá una línea: `n_mapa     db 'mapa estelar: ', 0`.
4. Tocá **Ejecutar**.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        lea     rbx, [punteros]
        lea     r12, [cantidades]
        xor     r13d, r13d
objeto:
        mov     rsi, [rbx + r13*8]      ; el nombre
        call    imprimir_cadena
        mov     rax, [r12 + r13*8]      ; la cantidad
        call    imprimir_dec
        call    nueva_linea
        inc     r13d
        cmp     r13d, CANTIDAD
        jb      objeto

        mov     ebx, 0
        call    salir

segment readable writeable
punteros   dq n_espada, n_pocion
CANTIDAD   = ($ - punteros) / 8         ; fasm cuenta
cantidades dq 1, 12
n_espada   db 'espada de luz: ', 0
n_pocion   db 'pocion de energia: ', 0

include 'grimorio/linux64.inc'
```

#### Salida esperada
```
espada de luz: 1
pocion de energia: 12
mapa estelar: 1
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        lea     rbx, [punteros]
        lea     r12, [cantidades]
        xor     r13d, r13d
objeto:
        mov     rsi, [rbx + r13*8]      ; el nombre
        call    imprimir_cadena
        mov     rax, [r12 + r13*8]      ; la cantidad
        call    imprimir_dec
        call    nueva_linea
        inc     r13d
        cmp     r13d, CANTIDAD
        jb      objeto

        mov     ebx, 0
        call    salir

segment readable writeable
punteros   dq n_espada, n_pocion, n_mapa
CANTIDAD   = ($ - punteros) / 8         ; fasm cuenta
cantidades dq 1, 12, 1
n_espada   db 'espada de luz: ', 0
n_pocion   db 'pocion de energia: ', 0
n_mapa     db 'mapa estelar: ', 0

include 'grimorio/linux64.inc'
```

#### Al superarla
El mapa se acomoda solo en el estante. Ni una orden cambió de lugar.

#### Imagen
- Un estante de luz que se alarga solo para recibir un mapa estelar enrollado.
- Supernova lo apoya; en el borde, un contador pasa de 2 a 3.

### Micro-misión R02-N04-P8 · Cuánto vale todo

```meta
lugar: El mercado de la Estación
personajes: Supernova, Gheco
carta: imul con memoria | imul rax, [r14 + r13*8] multiplica por un dato de la tabla
recompensa: xp 20, oro 20
```

#### Escena
El mercader del Gremio le compra el inventario entero. Saca una calculadora de dos pisos y hace una oferta sospechosamente baja.

—Sacá **vos** la cuenta —susurra Gheco.

#### Gheco sugiere
Hay dos tablas paralelas: en el mismo lugar están la cantidad y el precio del mismo objeto. Para cada uno: **cantidad por precio**, y sumarlo al total.

`RAX` ya tiene la cantidad. `imul` puede multiplicar por un dato de la memoria: **`imul rax, [r14 + r13*8]`**, donde `R14` es la tabla de precios. Después, sumar `RAX` al total, que está en `RBX`.

#### Desafío
Escribí las dos órdenes: multiplicar por el precio y sumar al total.

#### Pasos
1. Debajo de `; aca van las dos`, agregá `imul    rax, [r14 + r13*8]`.
2. Debajo, agregá `add     rbx, rax`.
3. Tocá **Ejecutar**: el total tiene que dar 3760.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        lea     r12, [cantidades]
        lea     r14, [precios]
        xor     ebx, ebx                ; RBX = el total
        xor     r13d, r13d
objeto:
        mov     rax, [r12 + r13*8]      ; la cantidad
        ; aca van las dos
        inc     r13d
        cmp     r13d, 4
        jb      objeto

        lea     rsi, [t_total]
        call    imprimir_cadena
        mov     rax, rbx
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

segment readable writeable
cantidades dq 1, 2, 12, 3
precios    dq 1500, 800, 25, 120
t_total    db 'Vale en total: ', 0

include 'grimorio/linux64.inc'
```

#### Salida esperada
```
Vale en total: 3760
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        lea     r12, [cantidades]
        lea     r14, [precios]
        xor     ebx, ebx                ; RBX = el total
        xor     r13d, r13d
objeto:
        mov     rax, [r12 + r13*8]      ; la cantidad
        ; aca van las dos
        imul    rax, [r14 + r13*8]      ; por su precio
        add     rbx, rax                ; al total
        inc     r13d
        cmp     r13d, 4
        jb      objeto

        lea     rsi, [t_total]
        call    imprimir_cadena
        mov     rax, rbx
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

segment readable writeable
cantidades dq 1, 2, 12, 3
precios    dq 1500, 800, 25, 120
t_total    db 'Vale en total: ', 0

include 'grimorio/linux64.inc'
```

#### Al superarla
Tres mil setecientos sesenta. El mercader guarda la calculadora, muy rojo, y paga lo justo.

#### Imagen
- Un mercader de sombrero raro con una calculadora de dos pisos, en un puesto de mercado de luz.
- Supernova le muestra el número en el visor; Gheco cruza los brazos.

## R02-N05 · Las funciones de Linux: la convención System V

```meta
tipo: tema
criatura: troll
padre: R02-N04
precio: 0
temas: maq.convenciones, prog.funciones
usa: maq.pila, maq.registros, prog.recursion
```

### Crónica

En la Estación del Rayo todos hablan el mismo idioma cuando se pasan cosas. El que entrega pone el primer paquete en la mano izquierda, el segundo en la derecha, el tercero en el bolsillo. Siempre igual. Nadie mira.

—¿Y si alguien los pone al revés? —pregunta Nova.

—Recibe lo que no pidió —dice Sinapsis—. Y no se entera hasta mucho después.

### Objetivos

Escribir y llamar funciones de 64 bits como lo hacen C y todas las bibliotecas de **Linux**: dónde va cada dato, qué
registros hay que devolver intactos, cómo se alinea la pila y cómo escribir una función **recursiva** que respete el acuerdo.

### Antes de empezar

- Las convenciones de 32 bits (cdecl y stdcall): qué es una convención y qué registros se cuidan.
- La pila y su alineación a 16, del nodo de Windows.
- Los registros de 64 bits.

### Explicación

#### Un acuerdo por sistema
En 32 bits había dos convenciones que discutían quién limpiaba la pila. En 64 hay **una por sistema**: **System V** en Linux (y macOS) y **Microsoft x64** en Windows. En las dos los datos van primero en **registros** y la pila la limpia **quien llama**.

Este nodo es el de Linux. El siguiente, el de Windows.

#### System V
| | Regla |
|---|---|
| Datos 1 a 6 | **`RDI`, `RSI`, `RDX`, `RCX`, `R8`, `R9`** |
| Del 7.º en adelante | por la pila, apilados del último al primero |
| Respuesta | `RAX` |
| La función **puede romper** | `RAX`, `RCX`, `RDX`, `RSI`, `RDI`, `R8` a `R11` |
| La función tiene que **devolver intactos** | **`RBX`, `RBP`, `R12` a `R15`** (y `RSP`) |
| Pila en el `call` | múltiplo de 16 |

> Se parece a los datos de `syscall`, con una diferencia: ahí el 4.º va en **`R10`** y acá en **`RCX`**. Es porque `syscall` pisa `RCX`.

#### Lo prestado se devuelve
Si tu función quiere usar `RBX`, lo guarda al entrar y lo devuelve al salir:
```asm
cuadrado:                       ; RAX = RDI * RDI
        push    rbx             ; RBX es de quien me llamó
        mov     rbx, rdi
        imul    rbx, rbx
        mov     rax, rbx
        pop     rbx             ; y se lo devuelvo
        ret
```
Del otro lado, **quien llama** sabe que después de un `call` los registros de la lista «puede romper» traen cualquier cosa. Lo que necesite después lo guarda en uno de los otros: por eso los contadores de los bucles vienen viviendo en `RBX`, `R12` y `R13`.

#### Los datos que no entran
El 7.º y el 8.º se apilan **del último al primero**, así el 7.º queda más cerca. Al entrar, la función encuentra:
```
[rsp]        la dirección de vuelta
[rsp + 8]    el 7.º dato
[rsp + 16]   el 8.º dato
```
Después del `call`, quien llamó los saca con `add rsp, 16`.

#### La pila, derecha también acá
Linux arranca tu programa con la pila **ya alineada** (a diferencia de Windows, no llega con un `call`). Cada `call` apila 8 bytes: **al entrar a una función, `RSP` está corrido 8**. Si esa función llama a otra, tiene que volver a alinear: con un `push` (que de paso guarda un registro) o con `sub rsp, 8`.

Con tus propias funciones, una pila corrida puede no notarse. Con las de una biblioteca, se cae adentro de la biblioteca.

#### Una función que se llama a sí misma
Una función **recursiva** se llama a sí misma con un problema más chico, hasta llegar a uno que ya sabe resolver. El **factorial** de 5 es 5 × 4 × 3 × 2 × 1: se puede pensar como «5 por el factorial de 4». Cada llamada guarda **su** número en `RBX` (con su `push` y su `pop`), y la pila recuerda los de todas.

#### La zona roja
Vas a ver funciones de Linux que escriben en `[rsp - 8]` sin restar nada. Es la **zona roja**: 128 bytes debajo de `RSP` que el sistema promete no tocar. La aprovechan las funciones que no llaman a nadie. En Windows no existe.

### Código de ejemplo

```asm
; Las funciones de Linux: cuatro, seis y ocho datos, un registro prestado y un factorial.
format ELF64 executable 3
entry inicio

segment readable executable
inicio:                                 ; (en Linux, RSP llega a inicio alineado a 16)
        lea     rsi, [t_titulo]
        call    imprimir_cadena

        ; [1] sumar4(10, 20, 30, 40): los datos van en RDI, RSI, RDX, RCX
        lea     rsi, [t_paso1]
        call    imprimir_cadena
        mov     edi, 10                 ; 1er dato
        mov     esi, 20                 ; 2do
        mov     edx, 30                 ; 3ro
        mov     ecx, 40                 ; 4to
        call    sumar4
        call    imprimir_dec            ; la respuesta vuelve en RAX
        call    nueva_linea

        ; [2] sumar6(1..6): en Linux los SEIS van en registros (5to R8, 6to R9)
        lea     rsi, [t_paso2]
        call    imprimir_cadena
        mov     edi, 1
        mov     esi, 2
        mov     edx, 3
        mov     ecx, 4
        mov     r8d, 5
        mov     r9d, 6
        call    sumar6
        call    imprimir_dec
        call    nueva_linea

        ; [3] sumar8(1..8): del 7mo en adelante, a la pila (el ultimo primero)
        lea     rsi, [t_paso3]
        call    imprimir_cadena
        push    8                       ; 8vo dato
        push    7                       ; 7mo dato (queda arriba: el mas cerca)
        mov     edi, 1
        mov     esi, 2
        mov     edx, 3
        mov     ecx, 4
        mov     r8d, 5
        mov     r9d, 6
        call    sumar8
        add     rsp, 16                 ; el que llama limpia la pila (2 datos x 8 bytes)
        call    imprimir_dec
        call    nueva_linea

        ; [4] RBX se conserva: la funcion lo usa, pero lo devuelve como estaba
        lea     rsi, [t_paso4]
        call    imprimir_cadena
        mov     rbx, 0x1234
        mov     edi, 9
        call    cuadrado                ; usa RBX adentro
        call    imprimir_dec            ; 81
        lea     rsi, [t_rbx]
        call    imprimir_cadena
        mov     rax, rbx                ; RBX sigue valiendo 0x1234
        mov     ecx, 4
        call    imprimir_hex
        lea     rsi, [t_par]
        call    imprimir_cadena

        ; [5] la pila al entrar a una funcion: RSP termina en 8 (el call apilo 8 bytes)
        lea     rsi, [t_paso5]
        call    imprimir_cadena
        call    medir_pila
        call    imprimir_dec
        call    nueva_linea

        ; [6] recursion: factorial(20), que entra justo en 64 bits
        lea     rsi, [t_paso6]
        call    imprimir_cadena
        mov     edi, 20
        call    factorial
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

; ---- funciones con la convencion System V ----
sumar4:                                 ; RAX = RDI + RSI + RDX + RCX
        lea     rax, [rdi + rsi]
        add     rax, rdx
        add     rax, rcx
        ret

sumar6:                                 ; RAX = RDI + RSI + RDX + RCX + R8 + R9
        call    sumar4                  ; (sumar4 no toca R8 ni R9)
        add     rax, r8
        add     rax, r9
        ret

sumar8:                                 ; los 6 de siempre + 2 en la pila
        call    sumar6
        add     rax, [rsp + 8]          ; 7mo: justo arriba de la direccion de vuelta
        add     rax, [rsp + 16]         ; 8vo
        ret

cuadrado:                               ; RAX = RDI * RDI, usando RBX (que hay que conservar)
        push    rbx                     ; RBX es del que llama: lo guardo
        mov     rbx, rdi
        imul    rbx, rbx
        mov     rax, rbx
        pop     rbx                     ; y lo devuelvo como estaba
        ret

medir_pila:                             ; RAX = RSP mod 16 al entrar
        mov     rax, rsp
        and     eax, 15
        ret

factorial:                              ; RAX = RDI!  (recursiva)
        cmp     rdi, 1
        jbe     .uno
        push    rbx                     ; guardar RBX (y de paso, la pila vuelve a quedar alineada)
        mov     rbx, rdi                ; RBX = n (sobrevive a la llamada de abajo)
        lea     rdi, [rdi - 1]
        call    factorial               ; RAX = (n-1)!
        imul    rax, rbx                ; RAX = n * (n-1)!
        pop     rbx
        ret
.uno:
        mov     eax, 1
        ret

segment readable writeable
t_titulo db '== Las dos convenciones: System V (Linux) ==', 10, 0
t_paso1  db '[1] sumar4(10, 20, 30, 40)    = ', 0
t_paso2  db '[2] sumar6(1, ..., 6)         = ', 0
t_paso3  db '[3] sumar8(1, ..., 8)         = ', 0
t_paso4  db '[4] cuadrado(9)               = ', 0
t_rbx    db '   (RBX despues = ', 0
t_par    db ')', 10, 0
t_paso5  db '[5] RSP mod 16 al entrar      = ', 0
t_paso6  db '[6] factorial(20)             = ', 0

include 'grimorio/linux64.inc'
```

### Salida esperada

```
== Las dos convenciones: System V (Linux) ==
[1] sumar4(10, 20, 30, 40)    = 100
[2] sumar6(1, ..., 6)         = 21
[3] sumar8(1, ..., 8)         = 36
[4] cuadrado(9)               = 81   (RBX despues = 0x1234)
[5] RSP mod 16 al entrar      = 8
[6] factorial(20)             = 2432902008176640000
```

### ¿Para qué sirve?

`long sumar6(long a, long b, long c, long d, long e, long f)` compilada con gcc en Linux recibe `a` en `RDI` y `f` en `R9`: lo mismo que escribiste a mano. Con esto podés leer en un depurador cualquier función de C, y en la región que viene vas a llamar a tus funciones desde C, C# y Python.

### Errores habituales

**Ogro: el idioma equivocado.** Pasar los datos en `RCX`, `RDX`, `R8`, `R9` (los de Windows) a una función de Linux: ensambla, corre y da cualquier cosa.

**Troll: no devolver lo prestado.** La función anda bien, pero quien la llamó se queda sin su `RBX`. El programa falla **en otro lado**.

**Ogro: confiar en `RSI`, `RDI` o `R10`.** Después de un `call` pueden traer otra cosa.

**Troll: los datos que nadie saca.** Apilaste dos y no hiciste `add rsp, 16`: el próximo `ret` salta a un dato.

### Prueba del sello

- ¿En qué registros van los seis primeros datos en Linux?
- ¿Cuáles tiene que devolver intactos una función?
- ¿Por qué el 8.º dato se apila antes que el 7.º?
- ¿Por qué `RSP` está corrido 8 al entrar a una función?
- ¿Cuál es el 4.º dato de una función, y cuál el 4.º de un `syscall`?

### Referencias

- [La ABI System V de 64 bits](https://gitlab.com/x86-psABIs/x86-64-ABI) · el documento que fija quién lleva cada dato en Linux, en inglés
- [Compiler Explorer](https://godbolt.org/) · escribís C y ves al lado el ensamblador que genera el compilador, en inglés

### Micro-misión R02-N05-P1 · Al revés

```meta
lugar: La Estación del Rayo
personajes: Supernova, Gheco
criatura: ogre
carta: System V (Linux) | datos en RDI, RSI, RDX, RCX, R8, R9 · respuesta en RAX
recompensa: xp 20, oro 20
```

#### Escena
Nova le pide al cambista que reste 3 a 10. El cambista le cobra siete monedas en lugar de devolverle siete.

—Le diste los papeles cambiados de mano —dice Gheco.

#### Gheco sugiere
`restar` hace **primero menos segundo**, y en Linux el **1.er dato** va en **`RDI`** y el **2.º** en **`RSI`**.

El programa los puso al revés: `RDI = 3` y `RSI = 10`. La función hizo su trabajo: 3 − 10 = −7. Nadie avisa, porque para la CPU los dos son números.

#### Desafío
Poné cada dato en la mano que le toca para que dé 7.

#### Pasos
1. Tocá **Ejecutar**: da -7.
2. Cambiá `mov     edi, 3` por `mov     edi, 10`.
3. Cambiá `mov     esi, 10` por `mov     esi, 3`.
4. Tocá **Ejecutar**.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     edi, 3                  ; 1er dato: de cuanto
        mov     esi, 10                 ; 2do dato: cuanto saco
        call    restar
        call    imprimir_dec_signo
        call    nueva_linea

        mov     ebx, 0
        call    salir

; restar(a, b): RAX = a - b
restar:
        mov     rax, rdi
        sub     rax, rsi
        ret

include 'grimorio/linux64.inc'
```

#### Salida esperada
```
7
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     edi, 10                 ; 1er dato: de cuanto
        mov     esi, 3                  ; 2do dato: cuanto saco
        call    restar
        call    imprimir_dec_signo
        call    nueva_linea

        mov     ebx, 0
        call    salir

; restar(a, b): RAX = a - b
restar:
        mov     rax, rdi
        sub     rax, rsi
        ret

include 'grimorio/linux64.inc'
```

#### Al superarla
El cambista le devuelve siete monedas y una sonrisa. —Mano izquierda, mano derecha —repite Nova.

#### Imagen
- Un cambista de la estación con muchas manos y un cartel: «1.º RDI, 2.º RSI».
- Supernova intercambia dos papeles; Gheco cuenta las monedas.

### Micro-misión R02-N05-P2 · Seis en la mano

```meta
lugar: La Estación del Rayo
personajes: Supernova, Sinapsis
carta: 5.º y 6.º dato | en Linux van en R8 y R9: los seis primeros viajan en registros
recompensa: xp 20, oro 20
```

#### Escena
Seis paquetes para un solo pasajero. Nova reparte cuatro y se queda mirando los otros dos.

#### Gheco sugiere
En Linux entran **seis** datos en registros: `RDI`, `RSI`, `RDX`, `RCX` y, para el **5.º** y el **6.º**, los nuevos **`R8`** y **`R9`**. Nada va a la pila.

Como los números son chicos, alcanza con las mitades de abajo: `R8D` y `R9D`.

#### Desafío
Cargá el quinto y el sexto dato en sus registros.

#### Pasos
1. El primer `___` es el 5.º dato: poné `r8d`.
2. El segundo `___` es el 6.º: poné `r9d`.
3. Tocá **Ejecutar**: 1 + 2 + … + 6 = 21.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     edi, 1
        mov     esi, 2
        mov     edx, 3
        mov     ecx, 4
        mov     ___, 5                  ; el 5to
        mov     ___, 6                  ; el 6to
        call    sumar6
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

; sumar6(a, b, c, d, e, f): RAX = la suma
sumar6:
        lea     rax, [rdi + rsi]
        add     rax, rdx
        add     rax, rcx
        add     rax, r8
        add     rax, r9
        ret

include 'grimorio/linux64.inc'
```

#### Salida esperada
```
21
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     edi, 1
        mov     esi, 2
        mov     edx, 3
        mov     ecx, 4
        mov     r8d, 5                  ; el 5to
        mov     r9d, 6                  ; el 6to
        call    sumar6
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

; sumar6(a, b, c, d, e, f): RAX = la suma
sumar6:
        lea     rax, [rdi + rsi]
        add     rax, rdx
        add     rax, rcx
        add     rax, r8
        add     rax, r9
        ret

include 'grimorio/linux64.inc'
```

#### Al superarla
El pasajero se va con seis paquetes y ninguno en el piso. `R8` y `R9` chocan las pinzas.

#### Imagen
- Un pasajero de luz con seis paquetes numerados del 1 al 6 en equilibrio.
- Supernova le alcanza los dos últimos con dos nanobots marcados R8 y R9.

### Micro-misión R02-N05-P3 · Los que van a la bodega

```meta
lugar: La bodega de la estación
personajes: Supernova, Sinapsis
carta: 7.º dato en adelante | push del último al primero · quien llama limpia: add rsp, 8 por cada uno
recompensa: xp 20, oro 20
```

#### Escena
Los paquetes siete y ocho van a la bodega. El tren sale, vuelve… y los dos siguen ahí, ocupando lugar.

—Los que llevaste vos, los sacás vos —dice el de la bodega.

#### Gheco sugiere
Los datos que no entran en los seis registros van por la **pila**: el 8.º primero y el 7.º después, así el 7.º queda más cerca.

En 64 bits **siempre limpia quien llama**. Se apilaron dos, de 8 bytes cada uno. El programa anotó la altura de la pila antes y la compara después: `RDX` tiene que dar 0.

#### Desafío
Sacá de la pila los dos datos que apilaste.

#### Pasos
1. Buscá `add     rsp, ___`.
2. Son 2 datos de 8 bytes: cambiá `___` por `16`.
3. Tocá **Ejecutar**: RAX = 36 y RDX = 0.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     rbx, rsp                ; la altura de la pila, antes
        push    8                       ; 8vo dato
        push    7                       ; 7mo dato: queda mas cerca
        mov     edi, 1
        mov     esi, 2
        mov     edx, 3
        mov     ecx, 4
        mov     r8d, 5
        mov     r9d, 6
        call    sumar8
        add     rsp, ___                ; limpiar lo que apile
        mov     rdx, rsp
        sub     rdx, rbx                ; 0 = quedo como estaba

fin:
        mov     eax, 60
        xor     edi, edi
        syscall

; sumar8: seis datos en registros y dos en la pila
sumar8:
        lea     rax, [rdi + rsi]
        add     rax, rdx
        add     rax, rcx
        add     rax, r8
        add     rax, r9
        add     rax, [rsp + 8]          ; el 7mo, justo arriba de la vuelta
        add     rax, [rsp + 16]         ; el 8vo
        ret
```

#### Estado esperado
```
RAX = 36
RDX = 0
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     rbx, rsp                ; la altura de la pila, antes
        push    8                       ; 8vo dato
        push    7                       ; 7mo dato: queda mas cerca
        mov     edi, 1
        mov     esi, 2
        mov     edx, 3
        mov     ecx, 4
        mov     r8d, 5
        mov     r9d, 6
        call    sumar8
        add     rsp, 16                 ; limpiar lo que apile
        mov     rdx, rsp
        sub     rdx, rbx                ; 0 = quedo como estaba

fin:
        mov     eax, 60
        xor     edi, edi
        syscall

; sumar8: seis datos en registros y dos en la pila
sumar8:
        lea     rax, [rdi + rsi]
        add     rax, rdx
        add     rax, rcx
        add     rax, r8
        add     rax, r9
        add     rax, [rsp + 8]          ; el 7mo, justo arriba de la vuelta
        add     rax, [rsp + 16]         ; el 8vo
        ret
```

#### Al superarla
La bodega queda vacía y barrida. El de la bodega le sella el papel sin levantar la vista.

#### Imagen
- Una bodega de tren con dos paquetes marcados 7 y 8 apilados; un empleado de luz con una planilla.
- Supernova se lleva los dos paquetes.

### Micro-misión R02-N05-P4 · El registro prestado

```meta
lugar: La Estación del Rayo
personajes: Supernova, Gheco
criatura: troll
carta: registros que se devuelven (Linux) | RBX, RBP y R12 a R15: push al entrar, pop al salir
recompensa: xp 20, oro 20
```

#### Escena
Nova dejó su valija en el banco `RBX`. La función pasó, la usó de asiento y se fue. Adentro ahora hay otra cosa.

#### Gheco sugiere
`cuadrado` usa `RBX` para hacer su cuenta, y está bien que lo use. Lo que está mal es que **no lo devuelve**: `RBX` es de los registros que una función tiene que dejar **como los encontró**.

La forma es un sándwich: **`push rbx`** apenas entra y **`pop rbx`** justo antes del `ret`.

#### Desafío
Hacé que `cuadrado` devuelva `RBX` como estaba.

#### Pasos
1. Tocá **Ejecutar**: RAX está bien, pero RBX cambió.
2. Debajo de `cuadrado:`, agregá `push    rbx`.
3. Arriba del `ret`, agregá `pop     rbx`.
4. Tocá **Ejecutar**.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     ebx, 0x1234             ; mi valija
        mov     edi, 9
        call    cuadrado                ; RAX = 81

fin:
        mov     eax, 60
        xor     edi, edi
        syscall

; cuadrado(n): RAX = n * n
cuadrado:
        mov     rbx, rdi
        imul    rbx, rbx
        mov     rax, rbx
        ret
```

#### Estado esperado
```
RAX = 81
RBX = 0x1234
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     ebx, 0x1234             ; mi valija
        mov     edi, 9
        call    cuadrado                ; RAX = 81

fin:
        mov     eax, 60
        xor     edi, edi
        syscall

; cuadrado(n): RAX = n * n
cuadrado:
        push    rbx
        mov     rbx, rdi
        imul    rbx, rbx
        mov     rax, rbx
        pop     rbx
        ret
```

#### Al superarla
La valija está en el banco, cerrada, con el mismo nudo. —Lo prestado se devuelve —dice Gheco, y esconde una galletita que no era suya.

#### Imagen
- Un banco de estación con la marca RBX y una valija de luz cerrada; una función con forma de viajero la deja donde estaba.
- Supernova revisa el nudo; Gheco esconde una galletita.

### Micro-misión R02-N05-P5 · El que se olvida rápido

```meta
lugar: La Estación del Rayo
personajes: Supernova, Sinapsis
criatura: ogre
carta: registros que se pierden (Linux) | RAX, RCX, RDX, RSI, RDI y R8 a R11: lo que importa va en RBX o R12…
recompensa: xp 20, oro 20
```

#### Escena
Un nanobot dormido levanta la pinza. —Yo lo guardo —dice. Es `R10`.

Nova le da un número. Pasa el tren. —¿Qué número? —dice `R10`.

#### Gheco sugiere
`R10` está en la lista de los que una función **puede romper**. `doblar` lo usa y no tiene por qué avisar: la que se equivocó es quien llamó, que dejó ahí algo que necesitaba después.

Lo que tiene que sobrevivir a un `call` va en un registro que las funciones devuelven: **`R12`**, por ejemplo.

#### Desafío
Guardá el total en un registro que sobreviva a la llamada.

#### Pasos
1. Tocá **Ejecutar**: en vez de 108, sale 12.
2. Cambiá `mov     r10d, 100` por `mov     r12d, 100`.
3. Cambiá `add     rax, r10` por `add     rax, r12`.
4. Tocá **Ejecutar**.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     r10d, 100               ; un total que necesito despues
        mov     edi, 4
        call    doblar                  ; RAX = 8
        add     rax, r10                ; 8 + 100
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

; doblar(n): RAX = n * 2. Usa R10: esta permitido
doblar:
        mov     r10, rdi
        lea     rax, [r10 + r10]
        ret

include 'grimorio/linux64.inc'
```

#### Salida esperada
```
108
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     r12d, 100               ; un total que necesito despues
        mov     edi, 4
        call    doblar                  ; RAX = 8
        add     rax, r12                ; 8 + 100
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

; doblar(n): RAX = n * 2. Usa R10: esta permitido
doblar:
        mov     r10, rdi
        lea     rax, [r10 + r10]
        ret

include 'grimorio/linux64.inc'
```

#### Al superarla
—No es que seas malo —le dice Nova a `R10`—. Es que lo tuyo son los mensajes cortos. Te voy a llamar para esos.

**`R10`** se despierta del todo, contentísimo. Seis.

#### Imagen
- Un nanobot con la marca R10 se rasca la cabeza con un papel en blanco; al lado, uno con la marca R12 sostiene firme el número 100.
- Supernova se ríe y le acaricia la antena a R10.

### Micro-misión R02-N05-P6 · El vigía de la pila

```meta
lugar: La bodega de la estación
personajes: Supernova, Sinapsis
criatura: troll
carta: alinear antes de un call | un push impar corre la pila 8: sub rsp, 8 (y add rsp, 8 después)
recompensa: xp 20, oro 20
```

#### Escena
El vigía de la bodega tiene un nivel de burbuja y muy poca paciencia. —¡CORRIDA! —grita cada vez que Nova pasa con un bulto de más.

#### Gheco sugiere
`revisar` mira `RSP` y dice si la pila estaba **alineada a 16** en el `call`.

Linux arranca con la pila alineada, pero el programa hizo **un** `push`: 8 bytes, y quedó corrida. Hay que restar **8 más** antes de llamar. Como todo lo que se resta se devuelve, después va el `add rsp, 8`.

#### Desafío
Alineá la pila antes de la llamada y devolvé el lugar después.

#### Pasos
1. Tocá **Ejecutar**: el vigía protesta.
2. Arriba de `call    revisar`, agregá `sub     rsp, 8`.
3. Debajo del `call`, agregá `add     rsp, 8`.
4. Tocá **Ejecutar** y mirá la pestaña **Pila** en el paso a paso.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        push    rbx                     ; un bulto: la pila queda corrida 8
        call    revisar
        pop     rbx

        mov     ebx, 0
        call    salir

; revisar: dice si la pila estaba alineada a 16 en el call
revisar:
        lea     rsi, [bien]
        lea     rax, [rsp + 8]          ; RSP antes del call
        test    al, 15                  ; los 4 bits de abajo: 0 = multiplo de 16
        jz      .decir
        lea     rsi, [mal]
.decir:
        call    imprimir_cadena
        ret

segment readable writeable
bien    db 'La pila esta alineada.', 10, 0
mal     db 'CORRIDA!', 10, 0

include 'grimorio/linux64.inc'
```

#### Salida esperada
```
La pila esta alineada.
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        push    rbx                     ; un bulto: la pila queda corrida 8
        sub     rsp, 8                  ; alinear
        call    revisar
        add     rsp, 8
        pop     rbx

        mov     ebx, 0
        call    salir

; revisar: dice si la pila estaba alineada a 16 en el call
revisar:
        lea     rsi, [bien]
        lea     rax, [rsp + 8]          ; RSP antes del call
        test    al, 15                  ; los 4 bits de abajo: 0 = multiplo de 16
        jz      .decir
        lea     rsi, [mal]
.decir:
        call    imprimir_cadena
        ret

segment readable writeable
bien    db 'La pila esta alineada.', 10, 0
mal     db 'CORRIDA!', 10, 0

include 'grimorio/linux64.inc'
```

#### Al superarla
La burbuja se queda quieta en el medio. El vigía baja el nivel, decepcionado: quería gritar.

#### Imagen
- Un vigía bajito con casco y un nivel de burbuja gigante apoyado en una pila de bultos de luz.
- Supernova agrega una cuña de 8 bytes; la burbuja se centra.

### Micro-misión R02-N05-P7 · La escalera que se llama a sí misma

```meta
lugar: La escalera del reloj
personajes: Supernova, Sinapsis
carta: función recursiva | guarda su dato en RBX (push/pop) para que sobreviva a la llamada de adentro
recompensa: xp 20, oro 20
```

#### Escena
En la torre del reloj hay una escalera que, en cada escalón, pregunta cuánto mide la escalera de abajo. Nova baja veinte escalones. Después suben las respuestas, una por una.

#### Gheco sugiere
El **factorial** de 20 es 20 × 19 × 18 × … × 1. La función lo piensa así: «mi número **por** el factorial del anterior». Se llama a sí misma hasta llegar a 1.

Cada llamada guarda su número en `RBX`, que sobrevive. Cuando la de abajo contesta, su respuesta está en `RAX`: falta **multiplicarla por el número propio**.

#### Desafío
Multiplicá la respuesta de abajo por el número de este escalón.

#### Pasos
1. Buscá `; aca va la cuenta`.
2. Debajo, agregá `imul    rax, rbx`.
3. Tocá **Ejecutar**: 20! es 2432902008176640000.
4. Con **Paso a paso**, mirá crecer la pila en cada llamada.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     edi, 20
        call    factorial
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

; factorial(n): RAX = n * (n-1) * ... * 1
factorial:
        cmp     rdi, 1
        jbe     .uno                    ; 1: ya se la respuesta
        push    rbx                     ; guarda el de quien me llamo (y alinea)
        mov     rbx, rdi                ; mi numero
        lea     rdi, [rdi - 1]          ; preguntarle al escalon de abajo
        call    factorial
        ; aca va la cuenta
        pop     rbx
        ret
.uno:
        mov     eax, 1
        ret

include 'grimorio/linux64.inc'
```

#### Salida esperada
```
2432902008176640000
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     edi, 20
        call    factorial
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

; factorial(n): RAX = n * (n-1) * ... * 1
factorial:
        cmp     rdi, 1
        jbe     .uno                    ; 1: ya se la respuesta
        push    rbx                     ; guarda el de quien me llamo (y alinea)
        mov     rbx, rdi                ; mi numero
        lea     rdi, [rdi - 1]          ; preguntarle al escalon de abajo
        call    factorial
        ; aca va la cuenta
        imul    rax, rbx                ; su respuesta por mi numero
        pop     rbx
        ret
.uno:
        mov     eax, 1
        ret

include 'grimorio/linux64.inc'
```

#### Al superarla
La última respuesta llega arriba: dos trillones y pico. Es el factorial más grande que entra en 64 bits con signo.

—Uno más y rebalsa —dice Sinapsis, y la escalera aplaude con los escalones.

#### Imagen
- Una escalera caracol infinita adentro de un reloj; en cada escalón, una copia tenue de Supernova con un número.
- Desde abajo suben números de luz que se multiplican.

## R02-N06 · Las funciones de Windows: Microsoft x64 por dentro

```meta
tipo: tema
criatura: troll
padre: R02-N05
precio: 0
temas: maq.convenciones, prog.funciones
usa: maq.pila, maq.registros, prog.modulos, prog.recursion
```

### Crónica

Nova cruza a la otra orilla con una función de Linux bajo el brazo. La apoya, la llama, y la función se queda mirándola.

—Me hablás en el idioma de allá —dice—. `RDI` acá no significa nada. Y ya que estamos: si tocás `RSI`, me lo devolvés.

### Objetivos

Escribir funciones propias con la convención **Microsoft x64**: los cuatro registros, los datos de la pila **arriba de la
sombra**, los registros que hay que cuidar, y las macros que lo hacen por vos: `proc`, `fastcall` y `frame`.

### Antes de empezar

- La sombra y la alineación, del primer nodo de Windows de 64 bits.
- La convención System V, del nodo anterior.
- `proc`, `uses` y `endp` de 32 bits.

### Explicación

#### Los dos idiomas, lado a lado
| | **Linux** (System V) | **Windows** (Microsoft x64) |
|---|---|---|
| En registros | 6: `RDI`, `RSI`, `RDX`, `RCX`, `R8`, `R9` | 4: **`RCX`, `RDX`, `R8`, `R9`** |
| Sombra | no hay | **32 bytes**, siempre |
| Los que van por la pila, al entrar | desde `[rsp + 8]` | desde **`[rsp + 40]`** |
| Hay que devolver | `RBX`, `RBP`, `R12` a `R15` | los mismos **más `RSI` y `RDI`** |
| Zona roja | 128 bytes | no hay |
| Quién limpia | quien llama | quien llama |

Dos diferencias muerden: **los registros de los datos son otros**, y en Windows **`RSI` y `RDI` se devuelven**.

#### Dónde está el quinto dato
Quien llama lo escribió en `[rsp + 32]`. Pero el `call` apiló 8 bytes más. Al entrar a la función:
```
[rsp]              la dirección de vuelta
[rsp + 8 … 39]     la sombra (tuya: podés guardar ahí RCX, RDX, R8 y R9)
[rsp + 40]         el 5.º dato
[rsp + 48]         el 6.º
```

#### Reservar una sola vez
En Linux se apila con `push`. En Windows se reserva **todo el lugar al principio** y después se escribe con `mov`. Para llamar a una función de 10 datos: 32 de sombra + 6 datos × 8 = 80, y 8 para alinear: **`sub rsp, 88`**.

#### Las macros
| Macro | Qué hace |
|---|---|
| `proc nombre a, b` … `endp` | arma el marco con `RBP` y les pone nombre a los datos |
| `proc nombre uses rbx rsi, a` | además guarda y devuelve esos registros, y alinea |
| `fastcall nombre, 1, 2, 3` | llama a **tu** función con la convención |
| `invoke Función, …` | lo mismo, para una función importada de una DLL |
| `frame` … `endf` | reserva **una sola vez** el lugar para todas las llamadas de adentro |

**La trampa de `proc` en 64 bits.** Los cuatro primeros datos llegan en registros, y **`proc` no los guarda en la memoria**. `[n]` es su lugar en la sombra, pero ahí no hay nada hasta que vos escribas `mov [n], rcx`. Si usás `[n]` sin guardarlo, leés basura. El 5.º y los que siguen sí están: los puso quien llamó.

### Código de ejemplo

```asm
; Las funciones de Windows con las macros de fasm: proc, fastcall, uses y frame.
format PE64 console 5.0
entry inicio
include 'win64a.inc'
include 'grimorio/prolijo.inc'   ; la forma de un .exe comun

section '.text' code readable executable
inicio:
        sub     rsp, 8                  ; alinear (el resto lo reserva frame)
        frame                           ; UN solo sub rsp para todas las llamadas de abajo
        lea     rsi, [t_titulo]
        call    imprimir_cadena

        lea     rsi, [t_paso1]
        call    imprimir_cadena
        fastcall sumar4, 10, 20, 30, 40 ; acomoda RCX, RDX, R8, R9 y llama
        call    imprimir_dec
        call    nueva_linea

        lea     rsi, [t_paso2]
        call    imprimir_cadena
        fastcall sumar6, 1, 2, 3, 4, 5, 6       ; el 5to y el 6to los pone en [rsp+32] y [rsp+40]
        call    imprimir_dec
        call    nueva_linea

        lea     rsi, [t_paso4]
        call    imprimir_cadena
        mov     rbx, 0x1234
        fastcall cuadrado, 9
        call    imprimir_dec
        lea     rsi, [t_rbx]
        call    imprimir_cadena
        mov     rax, rbx
        mov     ecx, 4
        call    imprimir_hex
        lea     rsi, [t_par]
        call    imprimir_cadena

        lea     rsi, [t_paso6]
        call    imprimir_cadena
        fastcall factorial, 20
        call    imprimir_dec
        call    nueva_linea
        endf

        mov     ebx, 0
        call    salir

proc sumar4 a, b, c, d                  ; los 4 llegan en RCX, RDX, R8, R9
        lea     rax, [rcx + rdx]
        add     rax, r8
        add     rax, r9
        ret                             ; proc cambia este ret por "leave / ret"
endp

proc sumar6 a, b, c, d, e, f            ; e y f son los que llegan por la pila
        lea     rax, [rcx + rdx]
        add     rax, r8
        add     rax, r9
        add     rax, [e]                ; fasm sabe donde esta: [rbp + 48]
        add     rax, [f]
        ret
endp

proc cuadrado uses rbx, n               ; uses: guarda RBX al entrar y lo devuelve al salir
        mov     rbx, rcx
        imul    rbx, rbx
        mov     rax, rbx
        ret
endp

proc factorial uses rbx, n
        cmp     rcx, 1
        jbe     .uno
        mov     rbx, rcx
        lea     rcx, [rcx - 1]
        fastcall factorial, rcx         ; la llamada recursiva, con su sombra
        imul    rax, rbx
        ret
.uno:
        mov     eax, 1
        ret
endp

section '.data' data readable writeable
t_titulo db '== Las dos convenciones: Microsoft x64, con macros ==', 10, 0
t_paso1  db '[1] sumar4(10, 20, 30, 40)    = ', 0
t_paso2  db '[2] sumar6(1, ..., 6)         = ', 0
t_paso4  db '[4] cuadrado(9)               = ', 0
t_rbx    db '   (RBX despues = ', 0
t_par    db ')', 10, 0
t_paso6  db '[6] factorial(20)             = ', 0

include 'grimorio/win64.inc'
```

### Salida esperada

```
== Las dos convenciones: Microsoft x64, con macros ==
[1] sumar4(10, 20, 30, 40)    = 100
[2] sumar6(1, ..., 6)         = 21
[4] cuadrado(9)               = 81   (RBX despues = 0x1234)
[6] factorial(20)             = 2432902008176640000
```

### ¿Para qué sirve?

El mismo código de C, compilado para Windows y para Linux, sale con registros distintos: por eso un programa compilado para uno no anda en el otro, aunque la CPU sea la misma. Los depuradores de Windows muestran `rcx, rdx, r8, r9` al frenar en una función: ahora sabés que estás mirando sus cuatro primeros datos.

### Errores habituales

**Ogro: la función de Linux en Windows.** Lee `RDI` y `RSI`, donde nadie puso nada.

**Troll: romper `RSI` o `RDI`.** En Linux está permitido; en Windows, no. Quien te llamó puede ser Windows mismo, y entonces falla Windows.

**Ogro: `[n]` sin guardar.** El nombre existe, el valor no.

**Slime: `proc` sin `endp`, `frame` sin `endf`.** Al primero fasm lo nombra: *missing end directive*. Del segundo no se da cuenta: se queja de que `size` (el tamaño que se calcula en el `endf`) no existe.

### Prueba del sello

- ¿Cuáles son los dos registros que Windows cuida y Linux no?
- ¿Por qué el 5.º dato está en `[rsp + 40]` al entrar?
- ¿Cuánto hay que reservar para llamar a una función de 6 datos?
- ¿Qué ahorra `frame`?
- ¿Por qué `[n]` puede traer basura adentro de un `proc`?

### Referencias

- [La convención de llamada x64](https://learn.microsoft.com/es-es/cpp/build/x64-calling-convention) · los cuatro registros y la sombra · Microsoft
- [El uso de la pila en x64](https://learn.microsoft.com/es-es/cpp/build/stack-usage) · la sombra y la alineación, con dibujos · Microsoft

### Micro-misión R02-N06-P1 · El idioma de allá

```meta
lugar: La orilla de Windows
personajes: Supernova, Sinapsis
criatura: ogre
carta: traducir una función | Linux RDI, RSI → Windows RCX, RDX
recompensa: xp 20, oro 20
```

#### Escena
La función de Linux mira a Nova sin entender. Nova le habla más fuerte. Sigue sin entender.

#### Gheco sugiere
`restar` busca sus datos en `RDI` y `RSI`, que es donde los deja **Linux**. En **Windows**, el 1.º llega en **`RCX`** y el 2.º en **`RDX`**.

Quien llama lo hizo bien: puso 10 en `ECX` y 3 en `EDX`. Hay que traducir la función.

#### Desafío
Hacé que `restar` lea los registros de Windows.

#### Pasos
1. Tocá **Ejecutar**: da cualquier cosa.
2. En la función, cambiá `mov     rax, rdi` por `mov     rax, rcx`.
3. Cambiá `sub     rax, rsi` por `sub     rax, rdx`.
4. Tocá **Ejecutar**: da 7.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40
        mov     edi, 500                ; lo que habia de antes
        mov     esi, 8

        mov     ecx, 10                 ; 1er dato
        mov     edx, 3                  ; 2do dato
        call    restar
        call    imprimir_dec_signo
        call    nueva_linea

        mov     ebx, 0
        call    salir

; restar(a, b): RAX = a - b
restar:
        mov     rax, rdi
        sub     rax, rsi
        ret

include 'grimorio/win64.inc'
```

#### Salida esperada
```
7
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40
        mov     edi, 500                ; lo que habia de antes
        mov     esi, 8

        mov     ecx, 10                 ; 1er dato
        mov     edx, 3                  ; 2do dato
        call    restar
        call    imprimir_dec_signo
        call    nueva_linea

        mov     ebx, 0
        call    salir

; restar(a, b): RAX = a - b
restar:
        mov     rax, rcx
        sub     rax, rdx
        ret

include 'grimorio/win64.inc'
```

#### Al superarla
—¡Ah! —dice la función—. Haberlo dicho.

#### Imagen
- Dos orillas con carteles en idiomas distintos: «RDI, RSI» y «RCX, RDX»; una función con forma de turista con un diccionario.
- Supernova le traduce; Sinapsis tiende un puentecito entre los carteles.

### Micro-misión R02-N06-P2 · Arriba de la sombra

```meta
lugar: La orilla de Windows
personajes: Supernova, Sinapsis
carta: 5.º dato al entrar (Windows) | [rsp + 40] = 8 de la vuelta + 32 de la sombra
recompensa: xp 20, oro 20
```

#### Escena
El quinto paquete está en la mesa. Nova lo dejó en el casillero 32, pero adentro de la función la mesa parece más larga.

#### Gheco sugiere
Quien llama escribió el 5.º dato en `[rsp + 32]`. Después el `call` apiló la **dirección de vuelta**: 8 bytes más. Entonces, **visto desde adentro de la función**, el dato está 8 más lejos.

32 de la sombra más 8 de la vuelta: **40**.

#### Desafío
Leé el quinto dato desde adentro de la función.

#### Pasos
1. Buscá `add     rax, [rsp + ___]`.
2. Cambiá `___` por `40`.
3. Tocá **Ejecutar**: 10 + 20 + 30 + 40 + 50 = 150.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40                 ; 32 de sombra + el 5to: alineada
        mov     ecx, 10
        mov     edx, 20
        mov     r8d, 30
        mov     r9d, 40
        mov     qword [rsp + 32], 50    ; el 5to
        call    sumar5
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

; sumar5(a, b, c, d, e): RAX = la suma
sumar5:
        lea     rax, [rcx + rdx]
        add     rax, r8
        add     rax, r9
        add     rax, [rsp + ___]        ; el 5to: vuelta (8) + sombra (32)
        ret

include 'grimorio/win64.inc'
```

#### Salida esperada
```
150
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40                 ; 32 de sombra + el 5to: alineada
        mov     ecx, 10
        mov     edx, 20
        mov     r8d, 30
        mov     r9d, 40
        mov     qword [rsp + 32], 50    ; el 5to
        call    sumar5
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

; sumar5(a, b, c, d, e): RAX = la suma
sumar5:
        lea     rax, [rcx + rdx]
        add     rax, r8
        add     rax, r9
        add     rax, [rsp + 40]         ; el 5to: vuelta (8) + sombra (32)
        ret

include 'grimorio/win64.inc'
```

#### Al superarla
Ciento cincuenta. —Siempre hay que contar la vuelta —dice Nova.

—En los viajes y en las pilas —dice Sinapsis.

#### Imagen
- Una mesa larga vista desde arriba con una regla: 0, 8, 40; en el 40, un paquete con el número 50.
- Supernova mide con la regla desde su lado.

### Micro-misión R02-N06-P3 · Los dos que también se devuelven

```meta
lugar: La orilla de Windows
personajes: Supernova, Gheco
criatura: troll
carta: registros que se devuelven (Windows) | RBX, RBP, RSI, RDI y R12 a R15
recompensa: xp 20, oro 20
```

#### Escena
—En mi barrio `RSI` es de todos —protesta la función.

—Acá no —dice Gheco, señalando el cartel.

#### Gheco sugiere
`largo` cuenta las letras de un texto usando `RSI` para recorrerlo. En Linux podría pisarlo. En **Windows**, `RSI` y `RDI` están entre los que hay que **devolver como estaban**.

El programa tenía en `RSI` la dirección de un cartel. Después de la llamada `RSI` quedó al final del otro texto, y el cartel no sale.

#### Desafío
Hacé que `largo` guarde y devuelva `RSI`.

#### Pasos
1. Tocá **Ejecutar**: falta el cartel.
2. Debajo de `largo:`, agregá `push    rsi`.
3. Arriba del `ret`, agregá `pop     rsi`.
4. Tocá **Ejecutar**.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40
        lea     rsi, [cartel]           ; lo voy a mostrar despues
        lea     rcx, [texto]
        call    largo                   ; RAX = 9
        call    imprimir_cadena         ; muestra RSI
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

; largo(texto): RAX = cuantas letras hasta el 0
largo:
        mov     rsi, rcx
        xor     eax, eax
.letra:
        cmp     byte [rsi], 0
        je      .fin
        inc     rsi
        inc     eax
        jmp     .letra
.fin:
        ret

section '.data' data readable writeable
cartel  db 'Letras: ', 0
texto   db 'Supernova', 0

include 'grimorio/win64.inc'
```

#### Salida esperada
```
Letras: 9
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40
        lea     rsi, [cartel]           ; lo voy a mostrar despues
        lea     rcx, [texto]
        call    largo                   ; RAX = 9
        call    imprimir_cadena         ; muestra RSI
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

; largo(texto): RAX = cuantas letras hasta el 0
largo:
        push    rsi
        mov     rsi, rcx
        xor     eax, eax
.letra:
        cmp     byte [rsi], 0
        je      .fin
        inc     rsi
        inc     eax
        jmp     .letra
.fin:
        pop     rsi
        ret

section '.data' data readable writeable
cartel  db 'Letras: ', 0
texto   db 'Supernova', 0

include 'grimorio/win64.inc'
```

#### Al superarla
El cartel aparece entero. La función se va mascullando algo sobre las costumbres de la otra orilla.

#### Imagen
- Un cartel con dos columnas: «de todos» y «se devuelve»; RSI y RDI están en la segunda, en amarillo.
- Gheco lo señala con un puntero; una función con forma de turista se rasca la cabeza.

### Micro-misión R02-N06-P4 · Que lo llame la macro

```meta
lugar: La oficina de los moldes
personajes: Supernova, Sinapsis
carta: fastcall | llama a tu función con la convención de Windows: registros, sombra y limpieza
recompensa: xp 20, oro 20
```

#### Escena
La máquina de los moldes tiene un botón nuevo, al lado de `invoke`. Dice: «para funciones de la casa».

#### Gheco sugiere
`invoke` llama a funciones de una **DLL**. Para llamar a **tus** funciones con la misma convención está **`fastcall`**: pone los datos en `RCX`, `RDX`, `R8` y `R9`, reserva la sombra y la devuelve.

Se escribe el nombre y los datos separados por comas: `fastcall sumar4, 1, 2, 3, 4`. La función está hecha con **`proc`** y cierra con `endp`, como en 32 bits.

#### Desafío
Llamá a `sumar4` con 10, 20, 30 y 40 usando la macro.

#### Pasos
1. Buscá la línea `; aca va la llamada`.
2. Debajo, escribí `fastcall sumar4, 10, 20, 30, 40`.
3. Tocá **Ejecutar**.
4. Con **Paso a paso**, mirá las órdenes que armó la macro.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8                  ; alinear: la sombra la pone fastcall
        xor     eax, eax
        ; aca va la llamada
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

proc sumar4 a, b, c, d                  ; llegan en RCX, RDX, R8 y R9
        lea     rax, [rcx + rdx]
        add     rax, r8
        add     rax, r9
        ret
endp

include 'grimorio/win64.inc'
```

#### Salida esperada
```
100
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8                  ; alinear: la sombra la pone fastcall
        xor     eax, eax
        ; aca va la llamada
        fastcall sumar4, 10, 20, 30, 40
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

proc sumar4 a, b, c, d                  ; llegan en RCX, RDX, R8 y R9
        lea     rax, [rcx + rdx]
        add     rax, r8
        add     rax, r9
        ret
endp

include 'grimorio/win64.inc'
```

#### Al superarla
El paquete sale armado, con moño. —El moño no hacía falta —dice Sinapsis.

#### Imagen
- La máquina de moldes con dos botones: «invoke» y «fastcall»; sale un paquete con cuatro cartas numeradas.
- Supernova aprieta el segundo botón.

### Micro-misión R02-N06-P5 · El nombre sin nada adentro

```meta
lugar: La oficina de los moldes
personajes: Supernova, Gheco
criatura: ogre
carta: proc en 64 bits | [n] existe pero está vacío: antes mov [n], rcx (o usar RCX directo)
recompensa: xp 20, oro 20
```

#### Escena
La caja tiene una etiqueta muy prolija: «n». Nova la abre. Está llena de pelusa.

#### Gheco sugiere
En 32 bits los datos viajaban por la pila y `[n]` ya tenía el valor. En 64 llega **en un registro**: el 1.º está en `RCX`. `proc` le pone nombre a su lugar en la sombra, pero **no guarda nada ahí**. Leer `[n]` trae lo que hubiera en esa memoria.

Para usar el nombre, primero se guarda: **`mov [n], rcx`**.

#### Desafío
Guardá el dato en su lugar antes de usarlo por su nombre.

#### Pasos
1. Tocá **Ejecutar**: el triple de 14 no es eso.
2. Debajo de la línea de `proc`, agregá `mov     [n], rcx`.
3. Tocá **Ejecutar**: da 42.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        fastcall triple, 14
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

proc triple n                           ; n llega en RCX
        mov     rax, [n]
        add     rax, [n]
        add     rax, [n]
        ret
endp

include 'grimorio/win64.inc'
```

#### Salida esperada
```
42
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        fastcall triple, 14
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

proc triple n                           ; n llega en RCX
        mov     [n], rcx
        mov     rax, [n]
        add     rax, [n]
        add     rax, [n]
        ret
endp

include 'grimorio/win64.inc'
```

#### Al superarla
Cuarenta y dos. Gheco sopla la pelusa y la mira alejarse con cariño.

#### Imagen
- Cajas con etiquetas prolijas; una abierta, con la etiqueta «n», llena de pelusa de luz.
- Supernova le pone adentro un 14 brillante; Gheco estornuda.

### Micro-misión R02-N06-P6 · Una sola reserva

```meta
lugar: La oficina de los moldes
personajes: Supernova, Sinapsis
criatura: slime
carta: frame … endf | reserva una vez el lugar de todas las llamadas de adentro
recompensa: xp 20, oro 20
```

#### Escena
Tres pedidos seguidos, y la máquina arma y desarma la mesa las tres veces. Sinapsis se impacienta, que en ella es brillar parpadeando.

#### Gheco sugiere
Cada `fastcall` reserva su sombra y la devuelve. Si hay varias seguidas, se puede reservar **una sola vez**: eso hace **`frame`**, que calcula el lugar más grande que necesita cualquiera de las llamadas de adentro.

El bloque se abre con `frame` y se cierra con **`endf`** (*end frame*). Acá falta cerrarlo. fasm no sabe decirlo así: se queja de que no existe `size`, el tamaño que se calcula recién en el `endf`.

#### Desafío
Cerrá el bloque `frame`.

#### Pasos
1. Tocá **Ejecutar** y leé el error: habla de `size`, el lugar que nadie terminó de calcular.
2. Después del último `call    nueva_linea`, agregá una línea con `endf`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame                           ; un solo lugar para las tres
        fastcall doble, 1
        call    imprimir_dec
        call    nueva_linea
        fastcall doble, 10
        call    imprimir_dec
        call    nueva_linea
        fastcall doble, 100
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

proc doble n
        lea     rax, [rcx + rcx]
        ret
endp

include 'grimorio/win64.inc'
```

#### Salida esperada
```
2
20
200
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame                           ; un solo lugar para las tres
        fastcall doble, 1
        call    imprimir_dec
        call    nueva_linea
        fastcall doble, 10
        call    imprimir_dec
        call    nueva_linea
        fastcall doble, 100
        call    imprimir_dec
        call    nueva_linea
        endf

        mov     ebx, 0
        call    salir

proc doble n
        lea     rax, [rcx + rcx]
        ret
endp

include 'grimorio/win64.inc'
```

#### Al superarla
La mesa se arma una vez, pasan los tres pedidos y se desarma. Sinapsis deja de parpadear.

#### Imagen
- Una mesa plegable de luz con un marco dorado marcado «frame»; tres pedidos pasan en fila.
- Supernova cierra el marco con un broche; Sinapsis asiente.

### Micro-misión R02-N06-P7 · Diez invitados

```meta
lugar: La orilla de Windows
personajes: Supernova, Sinapsis
carta: cuánto reservar (Windows) | 32 de sombra + 8 por cada dato desde el 5.º + 8 si hace falta para alinear
recompensa: xp 20, oro 20
```

#### Escena
Diez invitados. Cuatro se sientan en registros. Los otros seis necesitan silla, y la mesa tiene que quedar derecha.

#### Gheco sugiere
La cuenta: **32** de sombra. Más los datos del 5.º al 10.º: son 6, de 8 bytes cada uno, **48**. Van 80.

Falta alinear. Al arrancar, la pila está corrida 8: 8 + 80 = 88, que no es múltiplo de 16. Con **8 más**, 8 + 88 = 96, que sí.

El bucle escribe los seis datos de la pila: `[rsp + 32 + rcx*8]`.

#### Desafío
Calculá cuánto hay que restar para los diez datos.

#### Pasos
1. Buscá `sub     rsp, ___`.
2. 32 + 48 + 8: cambiá `___` por `88`.
3. Tocá **Ejecutar**: del 1 al 10 suman 55.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, ___                ; 32 de sombra + 6 datos x 8 + 8

        xor     ecx, ecx                ; los datos 5 a 10, a la pila
silla:
        lea     rax, [rcx + 5]
        mov     [rsp + 32 + rcx*8], rax
        inc     ecx
        cmp     ecx, 6
        jb      silla

        mov     ecx, 1                  ; los cuatro primeros, en registros
        mov     edx, 2
        mov     r8d, 3
        mov     r9d, 4
        call    sumar10
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

; sumar10: cuatro datos en registros y seis en la pila
sumar10:
        lea     rax, [rcx + rdx]
        add     rax, r8
        add     rax, r9
        xor     ecx, ecx
.otro:
        add     rax, [rsp + 40 + rcx*8] ; desde el 5to
        inc     ecx
        cmp     ecx, 6
        jb      .otro
        ret

include 'grimorio/win64.inc'
```

#### Salida esperada
```
55
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 88                 ; 32 de sombra + 6 datos x 8 + 8

        xor     ecx, ecx                ; los datos 5 a 10, a la pila
silla:
        lea     rax, [rcx + 5]
        mov     [rsp + 32 + rcx*8], rax
        inc     ecx
        cmp     ecx, 6
        jb      silla

        mov     ecx, 1                  ; los cuatro primeros, en registros
        mov     edx, 2
        mov     r8d, 3
        mov     r9d, 4
        call    sumar10
        call    imprimir_dec
        call    nueva_linea

        mov     ebx, 0
        call    salir

; sumar10: cuatro datos en registros y seis en la pila
sumar10:
        lea     rax, [rcx + rdx]
        add     rax, r8
        add     rax, r9
        xor     ecx, ecx
.otro:
        add     rax, [rsp + 40 + rcx*8] ; desde el 5to
        inc     ecx
        cmp     ecx, 6
        jb      .otro
        ret

include 'grimorio/win64.inc'
```

#### Al superarla
Los diez se sientan. Nadie se cae. La que hizo la cuenta de las sillas, una nanobot tímida con la marca **`R14`**, abre un ojo, se ve descubierta y se queda despierta. Siete.

#### Imagen
- Una mesa larga de banquete con cuatro sillas altas y seis bajas; una regla marca 32, 48 y 8.
- Una nanobot con la marca R14 cuenta las sillas; Supernova la descubre y le sonríe.

## R02-N07 · El grimorio de 64 bits por dentro y la plataforma

```meta
tipo: tema
criatura: troll
padre: R02-N06
precio: 0
temas: maq.convenciones, prog.modulos
usa: prog.funciones, maq.pila, maq.llamadas-sistema, prog.matematica-azar
```

### Crónica

Desde que despertó, Nova usa el grimorio nuevo como usaba el viejo: confiando.

—Ya sabés lo suficiente para abrirlo —dice Sinapsis.

El libro se abre solo. Adentro no hay hechizos nuevos. Está **todo** lo que aprendió en esta estrella, junto: los registros que se guardan uno por uno, el `syscall` que roba dos, la sombra, la pila que se endereza venga como venga. En el margen, con letra de otra época, alguien anotó: «*nunca confíes en quien te llama*».

### Objetivos

Entender las rutinas del grimorio de 64 bits y escribir una propia que sea **segura la llame quien la llame**. Usar la
**capa de plataforma** de 64 bits para que un programa escrito una sola vez corra en Linux y en Windows.

### Antes de empezar

- El grimorio de 32 bits desarmado y la capa de plataforma de los Anillos.
- Las dos convenciones de 64 bits.

### Explicación

#### Qué cambió en el grimorio
Las ideas son las mismas. Cambió todo lo que viste en esta región:

| | 32 bits | **64 bits** |
|---|---|---|
| Guardar los registros | `pushad` / `popad` | un `push` y un `pop` por cada uno |
| Pedirle algo a Linux | `int 0x80` | `syscall`, y **guardar `RCX` y `R11`** |
| Una dirección | `mov esi, texto` | `lea rsi, [texto]` |
| Tabla con índice | `[tabla + eax]` | `lea rbx, [tabla]` y `[rbx + rax]` |
| Llamar a Windows | `invoke` | registros, sombra y alinear |
| Una manija | `dd` | `dq` |

Una rutina del grimorio de Linux guarda exactamente lo que toca **y lo que le pisa el sistema**. Si no guardara `R11`, se lo cambiaría a quien la llamó, sin que nadie entendiera por qué.

#### El marco de Windows: la pila, como venga
Las rutinas de Windows llaman a `KERNEL32`, que exige la pila alineada. Pero ¿cómo estaba la pila de quien llamó? No se sabe. Entonces cada rutina se protege sola:
```asm
        push    rbp
        mov     rbp, rsp            ; [1] anotar dónde estaba la pila
        push    rax                 ; [2] guardar lo que Windows puede romper
        push    rcx
        ...
        and     rsp, -16            ; [3] alinear, venga como venga
        sub     rsp, 48             ; [4] sombra + el 5.º dato + 8
        ...                         ;     acá llamar a Windows es seguro
        lea     rsp, [rbp - 8*N]    ; [5] volver justo debajo de los N push
        ...                         ; [6] los pop
        pop     rbp
        ret
```
**`and rsp, -16`** es el truco. −16 en binario termina en cuatro ceros: el `and` pone en 0 los cuatro bits de abajo de `RSP`, y eso es ser múltiplo de 16. Baja 0 u 8 bytes, **y no te dice cuánto bajó**. Por eso [1] lo anota antes y [5] vuelve al lugar exacto sin sacar cuentas.

#### La plataforma de 64 bits
| Archivo | Para qué |
|---|---|
| `plataforma/linux64.inc` | Linux: `format ELF64`, el grimorio, los colores y el reloj |
| `plataforma/windows64.inc` | Windows: `format PE64`, `win64a.inc`, `prolijo.inc` y lo mismo |

Se usa igual que la de los Anillos: `seccion_codigo`, `seccion_datos`, `escribir`, `escribir_linea`, `mostrar_valor`, `terminar`, `leer_numero`, `azar` y `poner_color`. **Los números viven en `RAX`** y los contadores, en **`dq`**: `mostrar_valor 'x: ', [contador]` hace `mov rax, [contador]`.

**El azar sigue en 32 bits, a propósito.** `azar` hace sus cuentas con `EAX`: así la misma semilla da la misma serie en 32 y en 64 bits. Con la 2026, el Oráculo sigue pensando el 89.

#### El fin de la entrada
El `leer_linea` de 64 bits trae algo nuevo: si la entrada **se terminó**, deja un 1 en el byte **`grim_fin_entrada`**. Un renglón vacío (solo Enter) no lo prende. En el próximo nodo vas a ver por qué hacía falta.

### Código de ejemplo

```asm
; El grimorio de 64 bits a prueba: cambia linux64 por windows64 y anda igual.
include 'plataforma/linux64.inc'

seccion_codigo
inicio:
        escribir_linea '== El grimorio de 64 bits por dentro =='
        escribir 'Ensamblado para: '
        escribir SISTEMA
        call    nueva_linea

        ; [1] el grimorio conserva TODO, aunque lo llames con la pila corrida
        mov     rbx, 0x1111             ; marcar doce registros con valores conocidos
        mov     rdx, 0x2222
        mov     rdi, 0x3333
        mov     rbp, 0x4444
        mov     r8, 0x8888
        mov     r9, 0x9999
        mov     r10, 0xAAAA
        mov     r11, 0xBBBB
        mov     r12, 0xCCCC
        mov     r13, 0xDDDD
        mov     r14, 0xEEEE
        mov     r15, 0xFFFF
        push    rax                     ; un push de mas: la pila queda corrida 8 a proposito
        escribir '[1] con la pila corrida: '
        mov     eax, 42
        mov     ecx, 2
        call    imprimir_hex
        escribir ' = '
        call    imprimir_dec
        call    nueva_linea
        pop     rax
        mov     rax, rbx                ; sumar las doce marcas
        add     rax, rdx
        add     rax, rdi
        add     rax, rbp
        add     rax, r8
        add     rax, r9
        add     rax, r10
        add     rax, r11
        add     rax, r12
        add     rax, r13
        add     rax, r14
        add     rax, r15
        cmp     rax, 0x1111 + 0x2222 + 0x3333 + 0x4444 + 0x8888 + 0x9999 + 0xAAAA + 0xBBBB + 0xCCCC + 0xDDDD + 0xEEEE + 0xFFFF
        jne     .rotas
        cmp     ecx, 2                  ; y ECX, que era un dato, tambien quedo igual
        jne     .rotas
        escribir_linea '    las doce palancas marcadas (y ECX) quedaron intactas'
        jmp     .paso2
.rotas:
        escribir_linea '    ALGUNA PALANCA CAMBIO'

.paso2:
        ; [2] numeros de 64 bits con mostrar_valor
        mov     rax, 0x7FFFFFFFFFFFFFFF
        mostrar_valor '[2] el mas grande con signo: ', rax
        mostrar_valor '    el mas chico con signo:  ', 0x8000000000000000

        ; [3] leer_numero: un numero, y algo que no es un numero
        escribir '[3] escribi un numero: '
        call    leer_numero
        jc      .no_numero1
        add     rax, rax
        mostrar_valor 'el doble: ', rax
.no_numero1:
        escribir '    otro: '
        call    leer_numero
        jnc     .numero2
        escribir_linea 'eso no es un numero (CF = 1)'
.numero2:

        ; [4] azar con semilla: los mismos numeros que en la parte 1
        escribir '[4] semilla 2026, cinco tiradas del 1 al 100:'
        mov     eax, 2026
        call    elegir_semilla
        mov     ebx, 5
.tirada:
        escribir ' '
        mov     eax, 100
        call    azar
        inc     eax
        call    imprimir_dec
        dec     ebx
        jnz     .tirada
        call    nueva_linea

        ; [5] colores (si la salida es una pantalla)
        escribir '[5] '
        mov     al, 6
        call    poner_color
        escribir 'cian'
        mov     al, 0
        call    poner_color
        escribir_linea ' y normal otra vez'

        terminar 0
```

### Entrada de ejemplo

```
1234
hola
```

### Salida esperada

```
== El grimorio de 64 bits por dentro ==
Ensamblado para: Linux
[1] con la pila corrida: 0x2A = 42
    las doce palancas marcadas (y ECX) quedaron intactas
[2] el mas grande con signo: 9223372036854775807
    el mas chico con signo:  -9223372036854775808
[3] escribi un numero: el doble: 2468
    otro: eso no es un numero (CF = 1)
[4] semilla 2026, cinco tiradas del 1 al 100: 89 59 56 51 13
[5] cian y normal otra vez
```

### ¿Para qué sirve?

Las bibliotecas de verdad hacen lo mismo. gcc tiene una opción que arma este mismo marco cuando no puede confiar en quien llama. Y la capa de plataforma es lo que en C se escribe con `#ifdef _WIN32`, y lo que tiene adentro cualquier motor de juegos.

**Para tu compu:** `fasm2 programa.asm programa` con `linux64.inc`, o `fasm2 programa.asm programa.exe` con `windows64.inc`, con las carpetas `grimorio` y `plataforma` al lado.

### Errores habituales

**Troll: alinear sin anotar.** `and rsp, -16` y después `add rsp, 48` para volver. A veces el `and` bajó 8 bytes más: entonces los `pop` sacan corrido y el `ret` salta a cualquier lado. Y a veces no bajó nada, y anda.

**Ogro: olvidarse de `R11`.** Una rutina que hace `syscall` y no lo guarda se lo rompe a quien la llamó.

**Goblin: un contador en `dd`.** `mostrar_valor` espera 8 bytes: *operand sizes do not match*.

### Prueba del sello

- ¿Por qué la rutina de Linux guarda `R11` si nunca lo usa?
- ¿Qué hace `and rsp, -16`? ¿Por qué hay que anotar `RSP` antes?
- ¿Qué cambia al pasar un programa de `linux64.inc` a `windows64.inc`?
- ¿Por qué `azar` cuenta en 32 bits?

### Referencias

- [Manual de fasm](https://flatassembler.net/docs.php?article=manual) · las directivas y los formatos · la página oficial, en inglés
- [Manual de fasm g](https://flatassembler.net/docs.php?article=fasmg_manual) · el lenguaje de macros que usa fasm2 · la página oficial, en inglés

### Micro-misión R02-N07-P1 · Lo que roba el sistema

```meta
lugar: La biblioteca del grimorio
personajes: Supernova, Sinapsis
criatura: ogre
carta: rutina con syscall | guardar también RCX y R11: push al entrar, pop al salir en orden inverso
recompensa: xp 20, oro 20
```

#### Escena
Nova escribe su primera página del grimorio. La prueba. Anda perfecto, salvo que el nanobot `R11` de la lectora de al lado ahora dice cualquier cosa.

#### Gheco sugiere
`decir` guarda los registros que **usa**… y se olvida de los que le **pisa el sistema**. `syscall` deja la vuelta en `RCX` y las banderas en **`R11`**. `RCX` ya está guardado; falta el otro.

Los `pop` van en el **orden inverso** a los `push`: lo último que se apiló es lo primero que sale.

#### Desafío
Hacé que `decir` devuelva también `R11`.

#### Pasos
1. Tocá **Ejecutar**: `R11` no vale 55.
2. Debajo de `push    rcx`, agregá `push    r11`.
3. Arriba de `pop     rcx`, agregá `pop     r11`.
4. Tocá **Ejecutar**: R11 = 55, que en hexadecimal es 37h.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     r11d, 55                ; de quien llama
        lea     rsi, [pagina]
        mov     edx, largo
        call    decir

fin:
        mov     eax, 60
        xor     edi, edi
        syscall

; decir: RSI = texto, EDX = largo. Devuelve todos los registros
decir:
        push    rax
        push    rdi
        push    rcx
        mov     eax, 1
        mov     edi, 1
        syscall                         ; pisa RCX y R11
        pop     rcx
        pop     rdi
        pop     rax
        ret

segment readable writeable
pagina  db 'Mi primera pagina.', 10
largo   = $ - pagina
```

#### Salida esperada
```
Mi primera pagina.
```

#### Estado esperado
```
R11 = 55
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     r11d, 55                ; de quien llama
        lea     rsi, [pagina]
        mov     edx, largo
        call    decir

fin:
        mov     eax, 60
        xor     edi, edi
        syscall

; decir: RSI = texto, EDX = largo. Devuelve todos los registros
decir:
        push    rax
        push    rdi
        push    rcx
        push    r11
        mov     eax, 1
        mov     edi, 1
        syscall                         ; pisa RCX y R11
        pop     r11
        pop     rcx
        pop     rdi
        pop     rax
        ret

segment readable writeable
pagina  db 'Mi primera pagina.', 10
largo   = $ - pagina
```

#### Al superarla
La lectora de al lado recupera su número y ni se entera. Es la mejor crítica que puede tener una rutina.

#### Imagen
- Una biblioteca de luz con un libro gigante abierto; Supernova escribe una página con una pluma.
- En la mesa de al lado, un nanobot con la marca R11 muestra el número 55 en su pancita.

### Micro-misión R02-N07-P2 · Derecha, venga como venga

```meta
lugar: La biblioteca del grimorio
personajes: Supernova, Sinapsis
carta: and rsp, -16 | pone en 0 los 4 bits de abajo: la pila queda múltiplo de 16 sin saber cómo estaba
recompensa: xp 20, oro 20
```

#### Escena
«*Nunca confíes en quien te llama*», dice el margen. Nova levanta la vista: hay una fila de gente esperando para llamar a su rutina, cada uno con la mesa inclinada para un lado distinto.

#### Gheco sugiere
`anunciar` llama a Windows, que exige `RSP` múltiplo de 16. Pero la llaman con la pila corrida, y no puede saberlo de antemano.

El truco: **`and rsp, -16`**. El número −16 tiene todos los bits prendidos **menos los cuatro de abajo**, así que el `and` los apaga en `RSP`. Que los cuatro de abajo estén en cero es, justamente, ser múltiplo de 16.

Antes, la función anota en **`RBP`** (el `EBP` de 64 bits, la estaca del marco) dónde estaba `RSP`, para poder volver al final.

#### Desafío
Completá el `and` que alinea la pila.

#### Pasos
1. Buscá `and     rsp, ___`.
2. Cambiá `___` por `-16`.
3. Tocá **Ejecutar**.
4. Con **Paso a paso**, mirá `RSP` antes y después del `and`.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        call    anunciar                ; la pila llega corrida 8
        sub     rsp, 40
        xor     ecx, ecx
        call    [ExitProcess]


anunciar:
        push    rbp
        mov     rbp, rsp                ; anotar donde estaba
        and     rsp, ___                ; alinear
        sub     rsp, 48                 ; sombra + el 5to dato + 8
        mov     ecx, STD_OUTPUT_HANDLE
        call    [GetStdHandle]
        mov     rcx, rax
        lea     rdx, [aviso]
        mov     r8d, largo
        lea     r9, [escritos]
        mov     qword [rsp + 32], 0
        call    [WriteFile]
        mov     rsp, rbp                ; volver adonde estaba
        pop     rbp
        ret

section '.data' data readable writeable
escritos  dd 0
aviso     db 'Derecha, venga como venga.', 13, 10
largo     = $ - aviso

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Salida esperada
```
Derecha, venga como venga.
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        call    anunciar                ; la pila llega corrida 8
        sub     rsp, 40
        xor     ecx, ecx
        call    [ExitProcess]


anunciar:
        push    rbp
        mov     rbp, rsp                ; anotar donde estaba
        and     rsp, -16                ; alinear
        sub     rsp, 48                 ; sombra + el 5to dato + 8
        mov     ecx, STD_OUTPUT_HANDLE
        call    [GetStdHandle]
        mov     rcx, rax
        lea     rdx, [aviso]
        mov     r8d, largo
        lea     r9, [escritos]
        mov     qword [rsp + 32], 0
        call    [WriteFile]
        mov     rsp, rbp                ; volver adonde estaba
        pop     rbp
        ret

section '.data' data readable writeable
escritos  dd 0
aviso     db 'Derecha, venga como venga.', 13, 10
largo     = $ - aviso

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Al superarla
La fila avanza. Mesas torcidas, mesas derechas: adentro de la rutina, todas quedan iguales.

#### Imagen
- Una fila de personajes de luz, cada uno con una bandeja inclinada para un lado distinto, frente a una puerta.
- Del otro lado de la puerta, todas las bandejas están derechas; Supernova las recibe.

### Micro-misión R02-N07-P3 · El camino de vuelta

```meta
lugar: La biblioteca del grimorio
personajes: Supernova, Gheco
criatura: troll
carta: volver de un and rsp | lea rsp, [rbp - 8*N]: N es la cantidad de push después de mov rbp, rsp
recompensa: xp 20, oro 20
```

#### Escena
La rutina alineó, llamó y habló. Ahora tiene que volver. Cuenta los pasos hacia atrás, abre la puerta… y sale a la calle equivocada.

#### Gheco sugiere
Después del `and`, la pila pudo haber bajado 8 bytes de más. `add rsp, 48` deshace el `sub`, pero **no deshace el `and`**: los `pop` sacan corrido y el `ret` salta a cualquier parte.

`RBP` sabe dónde estaba la pila al principio. Después de anotarlo se apilaron **3** registros de 8 bytes: el lugar exacto es `rbp - 8*3`. Con **`lea rsp, [rbp - 8*3]`** se vuelve ahí sin contar nada más.

#### Desafío
Volvé al lugar exacto usando la anotación de `RBP`.

#### Pasos
1. Tocá **Ejecutar**: el texto sale, pero el programa se cae al volver.
2. Cambiá `add     rsp, 48` por `lea     rsp, [rbp - 8*3]`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40                 ; alineada: adentro, el and va a bajar 8
        call    anunciar
        xor     ecx, ecx                ; volvimos
        call    [ExitProcess]


anunciar:
        push    rbp
        mov     rbp, rsp                ; anotar donde estaba
        push    rbx                     ; tres registros guardados
        push    rsi
        push    rdi
        and     rsp, -16                ; puede bajar 0 u 8
        sub     rsp, 48
        mov     ecx, STD_OUTPUT_HANDLE
        call    [GetStdHandle]
        mov     rcx, rax
        lea     rdx, [aviso]
        mov     r8d, largo
        lea     r9, [escritos]
        mov     qword [rsp + 32], 0
        call    [WriteFile]
        add     rsp, 48                 ; volver
        pop     rdi
        pop     rsi
        pop     rbx
        pop     rbp
        ret

section '.data' data readable writeable
escritos  dd 0
aviso     db 'Ida y vuelta.', 13, 10
largo     = $ - aviso

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Salida esperada
```
Ida y vuelta.
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40                 ; alineada: adentro, el and va a bajar 8
        call    anunciar
        xor     ecx, ecx                ; volvimos
        call    [ExitProcess]


anunciar:
        push    rbp
        mov     rbp, rsp                ; anotar donde estaba
        push    rbx                     ; tres registros guardados
        push    rsi
        push    rdi
        and     rsp, -16                ; puede bajar 0 u 8
        sub     rsp, 48
        mov     ecx, STD_OUTPUT_HANDLE
        call    [GetStdHandle]
        mov     rcx, rax
        lea     rdx, [aviso]
        mov     r8d, largo
        lea     r9, [escritos]
        mov     qword [rsp + 32], 0
        call    [WriteFile]
        lea     rsp, [rbp - 8*3]        ; justo debajo de los tres push
        pop     rdi
        pop     rsi
        pop     rbx
        pop     rbp
        ret

section '.data' data readable writeable
escritos  dd 0
aviso     db 'Ida y vuelta.', 13, 10
largo     = $ - aviso

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Al superarla
Misma puerta, misma calle, mismo farol. —Anotar primero —dice Gheco—. Yo siempre anoto dónde dejé las galletitas.

#### Imagen
- Un pasillo con migas de luz que marcan el camino de vuelta hasta una puerta con la marca RBP.
- Supernova sigue las migas; Gheco se come la última.

### Micro-misión R02-N07-P4 · Bit por bit

```meta
lugar: La biblioteca del grimorio
personajes: Supernova, Sinapsis
carta: bt y adc | bt rdx, rcx copia el bit número RCX a CF · adc al, 0 le suma CF a AL
recompensa: xp 20, oro 20
```

#### Escena
Al grimorio le falta una página: nadie escribió cómo mostrar un número en binario. Sinapsis le deja a Nova la pluma y se aparta.

#### Gheco sugiere
**`bt rdx, rcx`** (*bit test*, «probar un bit») copia el bit número `RCX` de `RDX` a la bandera `CF`. Después hay que convertir ese 0 o 1 en el carácter `'0'` o `'1'`.

`AL` ya tiene `'0'`. **`adc al, 0`** (*add with carry*, «sumar con acarreo») suma 0 **más lo que haya en `CF`**: si el bit era 1, queda `'1'`.

#### Desafío
Convertí cada bit en su carácter.

#### Pasos
1. Buscá la línea `; aca va la suma`.
2. Debajo, agregá `adc     al, 0`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     rdx, 42
        mov     ecx, 6                  ; seis bits
        lea     rdi, [bits]
otro:
        dec     ecx
        bt      rdx, rcx                ; CF = el bit numero RCX
        mov     al, '0'
        ; aca va la suma
        mov     [rdi], al
        inc     rdi
        test    ecx, ecx
        jnz     otro
        lea     rsi, [bits]
        call    imprimir_cadena
        call    nueva_linea

        mov     ebx, 0
        call    salir

segment readable writeable
bits    rb 7                            ; seis cifras y el 0 del final

include 'grimorio/linux64.inc'
```

#### Salida esperada
```
101010
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     rdx, 42
        mov     ecx, 6                  ; seis bits
        lea     rdi, [bits]
otro:
        dec     ecx
        bt      rdx, rcx                ; CF = el bit numero RCX
        mov     al, '0'
        ; aca va la suma
        adc     al, 0                   ; '0' + CF
        mov     [rdi], al
        inc     rdi
        test    ecx, ecx
        jnz     otro
        lea     rsi, [bits]
        call    imprimir_cadena
        call    nueva_linea

        mov     ebx, 0
        call    salir

segment readable writeable
bits    rb 7                            ; seis cifras y el 0 del final

include 'grimorio/linux64.inc'
```

#### Al superarla
101010. La página queda escrita con letra de Nova. Al lado de la de otra época.

—¿De quién es esa letra? —pregunta.

—Todavía no lo sé —dice Sinapsis. Y Sinapsis no adivina.

#### Imagen
- Un libro gigante con una página nueva llena de unos y ceros luminosos; en el margen, una letra antigua y desconocida.
- Supernova pasa el dedo por esa letra; Sinapsis la ilumina.

### Micro-misión R02-N07-P5 · Un texto, dos orillas

```meta
lugar: El puente de las dos orillas
personajes: Supernova, Sinapsis
criatura: goblin
carta: plataforma de 64 bits | linux64.inc o windows64.inc · contadores en dq · mostrar_valor usa RAX
recompensa: xp 20, oro 20
```

#### Escena
Nova cruza el puente con su contador de los Anillos. El guardia lo mide: cuatro bytes. —Acá se entra con ocho —dice.

#### Gheco sugiere
La capa de plataforma de 64 bits se usa igual que la de 32. Cambia un detalle: `mostrar_valor 'Puentes: ', [puentes]` hace por dentro **`mov rax, [puentes]`**, que lee **8 bytes**.

`puentes` está en un `dd`, de 4: *operand sizes do not match*. En 64 bits los contadores van en **`dq`**. Y si el dato es de 8, para sumarle uno se usa `inc qword`.

#### Desafío
Agrandá el contador para que cruce el puente.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. En los datos, cambiá `puentes dd 0` por `puentes dq 0`.
3. Cambiá `inc     dword [puentes]` por `inc     qword [puentes]`.
4. Tocá **Ejecutar**. Después cambiá `windows64` por `linux64` y probá en la otra orilla.

#### Código inicial
```asm
include 'plataforma/windows64.inc'

seccion_codigo
inicio:
        inc     dword [puentes]
        add     dword [puentes], 1
        escribir_linea SISTEMA
        mostrar_valor 'Puentes: ', [puentes]
        terminar 0

seccion_datos
puentes dd 0
```

#### Salida esperada
```
Windows
Puentes: 2
```

#### Solución
```asm
include 'plataforma/windows64.inc'

seccion_codigo
inicio:
        inc     qword [puentes]
        inc     qword [puentes]
        escribir_linea SISTEMA
        mostrar_valor 'Puentes: ', [puentes]
        terminar 0

seccion_datos
puentes dq 0
```

#### Al superarla
El guardia levanta la barrera. Del otro lado, el mismo programa; en el cartel, otro nombre.

#### Imagen
- Un puente de luz con una barrera y un guardia que mide un contador con una regla marcada «8 bytes».
- Supernova muestra el contador estirado; a cada lado del puente, un cartel: Linux y Windows.

### Micro-misión R02-N07-P6 · La mudanza de los cuadrados

```meta
lugar: El puente de las dos orillas
personajes: Supernova, Gheco
criatura: ogre
carta: mudar una tabla | dd → dq · mov ebx, tabla → lea rbx, [tabla] · escala *4 → *8
recompensa: xp 20, oro 20
```

#### Escena
Gheco trae una caja de los Anillos que dice «FRÁGIL: cuadrados». Nova reconoce su propia letra de hace un montón.

#### Gheco sugiere
Tres cosas cambian al mudar una tabla de 32 a 64 bits: los datos pasan de **`dd`** a **`dq`**, la dirección se carga con **`lea`** en un registro entero, y la escala pasa de **`*4`** a **`*8`**.

`repeat 5, i:1` es la de las macros: fasm repite el renglón cinco veces, con `i` de 1 a 5, y calcula los cuadrados **antes** de que el programa corra. El `lea` ya está cambiado. Faltan las otras dos.

#### Desafío
Terminá la mudanza de la tabla.

#### Pasos
1. Tocá **Ejecutar**: salen números pegados de a dos.
2. En los datos, cambiá `dd i * i` por `dq i * i`.
3. Cambiá la escala `*4` por `*8`.
4. Tocá **Ejecutar**.

#### Código inicial
```asm
include 'plataforma/linux64.inc'

seccion_codigo
inicio:
        lea     r12, [cuadrados]        ; primero, la direccion
        xor     ebx, ebx
otro:
        mov     rax, [r12 + rbx*4]      ; el numero RBX
        call    imprimir_dec
        escribir ' '
        inc     ebx
        cmp     ebx, 5
        jb      otro
        call    nueva_linea
        terminar 0

seccion_datos
cuadrados:
repeat 5, i:1
        dd i * i                        ; 1, 4, 9, 16, 25
end repeat
```

#### Salida esperada
```
1 4 9 16 25 
```

#### Solución
```asm
include 'plataforma/linux64.inc'

seccion_codigo
inicio:
        lea     r12, [cuadrados]        ; primero, la direccion
        xor     ebx, ebx
otro:
        mov     rax, [r12 + rbx*8]      ; el numero RBX
        call    imprimir_dec
        escribir ' '
        inc     ebx
        cmp     ebx, 5
        jb      otro
        call    nueva_linea
        terminar 0

seccion_datos
cuadrados:
repeat 5, i:1
        dq i * i                        ; 1, 4, 9, 16, 25
end repeat
```

#### Al superarla
La caja llega entera. Adentro, al fondo, hay un dibujo: Nova, chiquita, de cobre, saludando. Gheco lo pega en la pared.

#### Imagen
- Una caja de cobre abierta con números luminosos: 1, 4, 9, 16, 25; en el fondo, un dibujo infantil de Nova de Cobre.
- Supernova lo sostiene con ternura; Gheco trae cinta adhesiva.

### Micro-misión R02-N07-P7 · El dado del Gremio

```meta
lugar: La taberna de la Estación
personajes: Supernova, Gheco
carta: azar en 64 bits | EAX = N → RAX de 0 a N − 1 · la misma semilla da la misma serie que en 32 bits
recompensa: xp 20, oro 20
```

#### Escena
En la taberna de la Estación hay un dado de veinte caras que, dicen, sale siempre igual los martes. Gheco apuesta una galletita.

#### Gheco sugiere
`azar` recibe en `EAX` un número N y devuelve en `RAX` uno **de 0 a N − 1**. Para un dado de 20 caras, que va del **1 al 20**, al resultado hay que **sumarle 1**.

Con la semilla 1, las primeras cinco tiradas son siempre las mismas, en 32 y en 64 bits, en Linux y en Windows. La quinta es un 20.

#### Desafío
Hacé que el dado vaya del 1 al 20.

#### Pasos
1. Tocá **Ejecutar**: los números salen corridos uno para abajo.
2. Debajo de `call    azar`, agregá `inc     eax`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
include 'plataforma/linux64.inc'

seccion_codigo
inicio:
        mov     eax, 1
        call    elegir_semilla
        mov     r15d, 5                 ; cinco tiradas
tirar:
        mov     eax, 20
        call    azar
        call    imprimir_dec
        escribir ' '
        dec     r15d
        jnz     tirar
        call    nueva_linea
        terminar 0
```

#### Salida esperada
```
19 7 14 4 20 
```

#### Solución
```asm
include 'plataforma/linux64.inc'

seccion_codigo
inicio:
        mov     eax, 1
        call    elegir_semilla
        mov     r15d, 5                 ; cinco tiradas
tirar:
        mov     eax, 20
        call    azar
        inc     eax                     ; de 1 a 20
        call    imprimir_dec
        escribir ' '
        dec     r15d
        jnz     tirar
        call    nueva_linea
        terminar 0
```

#### Al superarla
Diecinueve, siete, catorce, cuatro… ¡veinte! La taberna entera grita. Gheco cobra su galletita.

La que llevó la cuenta de las tiradas es la última que quedaba: **`R15`** abre los ojos. El anillo da una vuelta completa y, por primera vez, **las dieciséis luces giran juntas**.

#### Imagen
- Una taberna de estación llena de personajes de luz; un dado de veinte caras gira sobre la mesa mostrando el 20.
- El anillo de Supernova, con los 16 nanobots encendidos, ilumina toda la taberna; Gheco levanta una galletita.

### Micro-misión R02-N07-P8 · Cuánto pesa una nota

```meta
lugar: La biblioteca del grimorio
personajes: Supernova, Sinapsis
carta: leer un archivo de a pedazos | RAX = bytes leídos · 0 = no hay más · el total, en un registro que sobreviva
recompensa: xp 20, oro 20
```

#### Escena
En la carpeta `muestras` del Visor hay una nota del Gremio. Nova quiere saber cuánto pesa sin levantarla entera.

#### Gheco sugiere
Las rutinas de archivos del grimorio: `abrir_archivo` (nombre en `RSI`) devuelve el número del archivo en `RAX`; `leer_archivo` recibe ese número en `RAX`, el destino en `RDI` y el máximo en `ECX`, y devuelve en `RAX` **cuántos bytes leyó**. Cuando devuelve **0**, se terminó.

El bucle lee de a 16. A cada vuelta hay que **sumar lo leído** al total, que vive en `R13`.

#### Desafío
Sumá lo leído en cada vuelta.

#### Pasos
1. Buscá la línea `; aca va la suma`.
2. Debajo, agregá `add     r13, rax`.
3. Tocá **Ejecutar** y mirá la pestaña **Sistema**: un `read` por vuelta, de a 16, y el último, 0.

#### Código inicial
```asm
include 'plataforma/linux64.inc'

seccion_codigo
inicio:
        lea     rsi, [nombre]
        call    abrir_archivo
        mov     r12, rax                ; R12 = el numero del archivo
        xor     r13d, r13d              ; R13 = el total
leer:
        mov     rax, r12
        lea     rdi, [pedazo]
        mov     ecx, 16
        call    leer_archivo            ; RAX = cuantos leyo
        test    rax, rax
        jz      listo                   ; 0: no hay mas
        ; aca va la suma
        jmp     leer
listo:
        mov     rax, r12
        call    cerrar_archivo
        mostrar_valor 'Bytes: ', r13
        terminar 0

seccion_datos
nombre  db 'muestras/nota.txt', 0
pedazo  rb 16
```

#### Salida esperada
```
Bytes: 102
```

#### Solución
```asm
include 'plataforma/linux64.inc'

seccion_codigo
inicio:
        lea     rsi, [nombre]
        call    abrir_archivo
        mov     r12, rax                ; R12 = el numero del archivo
        xor     r13d, r13d              ; R13 = el total
leer:
        mov     rax, r12
        lea     rdi, [pedazo]
        mov     ecx, 16
        call    leer_archivo            ; RAX = cuantos leyo
        test    rax, rax
        jz      listo                   ; 0: no hay mas
        ; aca va la suma
        add     r13, rax
        jmp     leer
listo:
        mov     rax, r12
        call    cerrar_archivo
        mostrar_valor 'Bytes: ', r13
        terminar 0

seccion_datos
nombre  db 'muestras/nota.txt', 0
pedazo  rb 16
```

#### Al superarla
La nota pesa poco y dice mucho: que las armaduras empiezan con una firma. Nova la deja donde estaba.

#### Imagen
- Una balanza de luz con una hojita escrita; al costado, una cuentita que suma de a 16.
- Supernova anota el total; Sinapsis lee la nota por encima de su hombro.

## R02-N08 · Proyecto: el Oráculo cruza a 64 bits

```meta
tipo: tema
criatura: ogre
padre: R02-N07
precio: 0
temas: prog.menu, err.validacion
usa: prog.modulos, prog.bucles, prog.condicionales, prog.matematica-azar, maq.direcciones, alg.busqueda
```

### Crónica

El Oráculo de los Anillos todavía funciona, pero habla como un abuelo: todo en 32 bits.

—Traelo con vos —dice Sinapsis—. No lo reescribas: **mudalo**. Vas a ver que casi todo cruza igual. Y lo que no cruza es justo lo que aprendiste en esta estrella.

Nova lo desempolva, le da cuerda y lo hace jugar. A la tercera partida se corta la luz del teclado… y el Oráculo no para más de preguntar.

—Eso también lo tenía en los Anillos —dice Gheco—. Nadie se había dado cuenta.

### Objetivos

**Mudar un programa real** de 32 a 64 bits: qué cambia y qué no. Y sumarle tres cosas: **niveles** con una tabla de dos
filas, un **marcador** de partidas y la detección del **fin de la entrada**.

### Antes de empezar

- El Oráculo del Dragón de las Dos Caras.
- La capa de plataforma de 64 bits y `grim_fin_entrada`.
- Tablas de `dq` y direcciones con las cuatro partes.

### Explicación

#### La mudanza, línea por línea
| En 32 bits | En 64 bits | Por qué |
|---|---|---|
| `include 'plataforma/linux32.inc'` | `include 'plataforma/linux64.inc'` | la capa nueva |
| `secreto dd 0` | `secreto dq 0` | el contador, del tamaño del registro |
| `mov [secreto], eax` | `mov [secreto], rax` | `azar` y `leer_numero` devuelven `RAX` |
| `inc dword [intento]` | `inc qword [intento]` | el dato ahora es de 8 bytes |
| `mov edi, respuesta` | `lea rdi, [respuesta]` | direcciones relativas a `RIP` |

**El resto cruza igual**: los textos, los colores, los saltos, la lógica. Mudar a 64 bits es, sobre todo, cambiar **tamaños** y **direcciones**.

#### Los niveles: una tabla de dos filas
```asm
niveles   dq 10, 100, 1000      ; fila 1: hasta qué número
          dq 4, 7, 10           ; fila 2: cuántos intentos
```
Con el nivel (0, 1 o 2) en `RAX`:
```asm
        lea     rbx, [niveles]
        mov     rcx, [rbx + rax*8]        ; de la fila 1
        mov     rcx, [rbx + rax*8 + 24]   ; de la fila 2: 3 datos × 8 bytes más adelante
```
Es la dirección con sus cuatro partes: base, índice, escala y desplazamiento. ¿Por qué esos intentos? Probando siempre el número del medio, cada intento descarta la mitad: para 10 números alcanzan 4, para 100, 7, y para 1000, 10.

#### Cuando se termina la entrada
¿Qué pasa si el jugador corta la entrada (Ctrl+D en Linux, Ctrl+Z y Enter en Windows), o si el juego lee de un archivo que se acabó? `leer_linea` devuelve un renglón vacío. Vacío no es un número, así que el juego vuelve a pedir. Y otra vez vacío. **Para siempre.**

La solución es mirar `grim_fin_entrada` cuando el intento no es un número:
```asm
no_es_numero:
        cmp     byte [grim_fin_entrada], 1
        je      se_acabo
```
Vale para cualquier programa que lee datos: **probá qué pasa cuando los datos se terminan**.

### Código de ejemplo

```asm
; El Oraculo de la Constelacion, en 64 bits. Cambia linux64 por windows64: el mismo juego.
include 'plataforma/linux64.inc'


NORMAL   = 0                            ; los colores de poner_color
ROJO     = 1
VERDE    = 2
AMARILLO = 3
CIAN     = 6

seccion_codigo
inicio:
        mov     al, CIAN
        call    poner_color
        escribir_linea '== El Oraculo de la Constelacion (64 bits) =='
        mov     al, NORMAL
        call    poner_color

        ; [1] la semilla del azar: un numero elegido, o el reloj
        escribir 'Semilla (Enter = al azar): '
        call    leer_numero
        jnc     .usar_semilla           ; escribio un numero: partidas repetibles
        call    semilla_del_reloj       ; si no: cada partida distinta
.usar_semilla:
        call    elegir_semilla

        ; [2] NUEVO: el nivel elige el maximo y los intentos (de una tabla)
        escribir 'Nivel (1 facil, 2 normal, 3 dificil): '
        call    leer_numero
        jc      .nivel_normal
        cmp     rax, 1
        jl      .nivel_normal
        cmp     rax, 3
        jle     .nivel_elegido
.nivel_normal:
        mov     eax, 2                  ; cualquier otra cosa: normal
.nivel_elegido:
        dec     eax                     ; 0, 1 o 2: el renglon de la tabla
        lea     rbx, [niveles]
        mov     rcx, [rbx + rax*8]      ; maximos: 10, 100, 1000
        mov     [maximo], rcx
        mov     rcx, [rbx + rax*8 + 24] ; intentos: 4, 7, 10 (la segunda fila, 3 x 8 bytes despues)
        mov     [intentos], rcx

nueva_partida:
        ; [3] pensar el numero secreto
        mov     rax, [maximo]
        call    azar                    ; 0 .. maximo-1
        inc     rax                     ; 1 .. maximo
        mov     [secreto], rax
        mov     qword [intento], 0
        call    nueva_linea
        escribir 'Pense un numero del 1 al '
        mov     rax, [maximo]
        call    imprimir_dec
        escribir '. Tenes '
        mov     rax, [intentos]
        call    imprimir_dec
        escribir_linea ' intentos.'

pedir:
        ; [4] pedir un intento (y validarlo)
        mov     rax, [intento]
        inc     rax
        escribir 'Intento '
        call    imprimir_dec
        escribir ': '
        call    leer_numero
        jc      no_es_numero
        cmp     rax, 1
        jl      fuera_de_rango
        cmp     rax, [maximo]
        jg      fuera_de_rango
        inc     qword [intento]

        ; [5] comparar con el secreto
        cmp     rax, [secreto]
        je      gano
        jl      es_mas_alto
        mov     al, AMARILLO
        call    poner_color
        escribir_linea '  Mas bajo.'
        jmp     siguiente
es_mas_alto:
        mov     al, AMARILLO
        call    poner_color
        escribir_linea '  Mas alto.'
siguiente:
        mov     al, NORMAL
        call    poner_color
        mov     rax, [intento]
        cmp     rax, [intentos]
        jb      pedir

        ; [6] se terminaron los intentos
        inc     qword [perdidas]
        mov     al, ROJO
        call    poner_color
        escribir 'Se terminaron los intentos. Era el '
        mov     rax, [secreto]
        call    imprimir_dec
        escribir_linea '.'
        jmp     otra_vez

no_es_numero:
        cmp     byte [grim_fin_entrada], 1      ; NUEVO: ¿se termino la entrada? (Ctrl+D, o
        je      se_acabo_la_entrada             ;  un archivo que no tiene mas renglones)
        escribir_linea '  Eso no es un numero (no cuenta como intento).'
        jmp     pedir
se_acabo_la_entrada:
        call    nueva_linea
        escribir_linea '(se termino la entrada)'
        jmp     marcador
fuera_de_rango:
        escribir '  Tiene que ser del 1 al '
        mov     rax, [maximo]
        call    imprimir_dec
        escribir_linea ' (no cuenta como intento).'
        jmp     pedir

gano:
        inc     qword [ganadas]
        mov     al, VERDE
        call    poner_color
        escribir 'Adivinaste en '
        mov     rax, [intento]
        call    imprimir_dec
        escribir_linea ' intentos!'

otra_vez:
        ; [7] jugar otra vez
        mov     al, NORMAL
        call    poner_color
        escribir 'Jugar otra vez? (s/n): '
        lea     rdi, [respuesta]        ; (en 32 bits: mov edi, respuesta)
        mov     ecx, 8
        call    leer_linea
        mov     al, [respuesta]
        or      al, 0x20                ; 'S' -> 's'
        cmp     al, 's'
        je      nueva_partida

        ; [8] NUEVO: el marcador
        call    nueva_linea
marcador:
        mov     al, CIAN
        call    poner_color
        mostrar_valor 'Ganadas:  ', [ganadas]
        mostrar_valor 'Perdidas: ', [perdidas]
        mov     al, NORMAL
        call    poner_color
        escribir_linea 'Hasta la proxima, Nova.'
        terminar 0

seccion_datos
niveles     dq 10, 100, 1000            ; fila 1: el maximo de cada nivel
            dq 4, 7, 10                 ; fila 2: los intentos de cada nivel
maximo      dq 0
intentos    dq 0
secreto     dq 0                        ; en 64 bits, todos los contadores en dq
intento     dq 0
ganadas     dq 0
perdidas    dq 0
respuesta   rb 8
```

### Entrada de ejemplo

```
2026
2
50
75
88
94
91
89
s
hola
150
10
20
30
40
45
48
49
n
```

### Salida esperada

```
== El Oraculo de la Constelacion (64 bits) ==
Semilla (Enter = al azar): Nivel (1 facil, 2 normal, 3 dificil): 
Pense un numero del 1 al 100. Tenes 7 intentos.
Intento 1:   Mas alto.
Intento 2:   Mas alto.
Intento 3:   Mas alto.
Intento 4:   Mas bajo.
Intento 5:   Mas bajo.
Intento 6: Adivinaste en 6 intentos!
Jugar otra vez? (s/n): 
Pense un numero del 1 al 100. Tenes 7 intentos.
Intento 1:   Eso no es un numero (no cuenta como intento).
Intento 1:   Tiene que ser del 1 al 100 (no cuenta como intento).
Intento 1:   Mas alto.
Intento 2:   Mas alto.
Intento 3:   Mas alto.
Intento 4:   Mas alto.
Intento 5:   Mas alto.
Intento 6:   Mas alto.
Intento 7:   Mas alto.
Se terminaron los intentos. Era el 59.
Jugar otra vez? (s/n): 
Ganadas:  1
Perdidas: 1
Hasta la proxima, Nova.
```

### ¿Para qué sirve?

Cuando el mundo pasó de 32 a 64 bits, miles de programas hicieron esta misma mudanza, y los errores fueron estos mismos: una dirección guardada en un `int`, un contador que quedó de 4 bytes, una cuenta que suponía el tamaño viejo. Por eso C tiene `sizeof` y tipos como `int64_t`.

**Para jugarlo en tu compu:** `fasm2 oraculo.asm oraculo` y `./oraculo`, o con `windows64.inc`, `fasm2 oraculo.asm oraculo.exe`. Probá cortar la entrada en medio de una partida.

### Errores habituales

**Ogro: el `dword` que quedó.** `mov dword [intento], 0` con `intento dq 0`: fasm **no avisa**, porque el tamaño lo dijiste vos. Solo se borran 4 de los 8 bytes. Al mudar, buscá todos los `dword` del programa viejo.

**Goblin: `EAX` en un `dq`.** `mov [secreto], eax`: este sí lo frena.

**Slime: comparar memoria con memoria.** `cmp [intento], [intentos]` no existe: uno de los dos pasa por un registro.

**Ogro: el bucle del final de la entrada.** El programa que pide y pide cuando ya no hay nada.

### Prueba del sello

- ¿Qué cosas cambian al mudar un programa a 64 bits? ¿Cuáles no?
- En `[rbx + rax*8 + 24]`, ¿qué es cada parte?
- ¿Por qué fasm no avisa de `mov dword [intento], 0`?
- ¿Por qué el juego piensa los mismos números que en 32 bits?
- ¿Cómo sabe el programa que se terminó la entrada?

### Referencias

- [`read`](https://man7.org/linux/man-pages/man2/read.2.html) · qué quiere decir que devuelva 0 · el manual de Linux, en inglés
- [La convención de llamada x64](https://learn.microsoft.com/es-es/cpp/build/x64-calling-convention) · los cuatro registros y la sombra · Microsoft

### Micro-misión R02-N08-P1 · El secreto no entra

```meta
lugar: La sala del Oráculo
personajes: Supernova, Gheco
criatura: goblin
carta: mudar un dato | dd → dq obliga a guardar el registro entero: RAX
recompensa: xp 20, oro 20
```

#### Escena
El Oráculo piensa un número y trata de guardarlo en su caja nueva, que es del doble de ancho. El número baila adentro.

#### Gheco sugiere
El secreto ya se mudó a un **`dq`**: 8 bytes. Pero la orden que lo guarda quedó de la época vieja: `mov [secreto], eax`, 4 bytes. *Operand sizes do not match*.

`azar` deja su número en **`RAX`**: se guarda entero.

#### Desafío
Guardá el secreto completo.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. Cambiá `mov     [secreto], eax` por `mov     [secreto], rax`.
3. Tocá **Ejecutar**: con la semilla 2026, el secreto es el de siempre.

#### Código inicial
```asm
include 'plataforma/linux64.inc'

seccion_codigo
inicio:
        mov     eax, 2026
        call    elegir_semilla
        mov     eax, 100
        call    azar
        inc     rax
        mov     [secreto], eax          ; guardar el numero pensado
        mostrar_valor 'Pense el ', [secreto]
        terminar 0

seccion_datos
secreto dq 0
```

#### Salida esperada
```
Pense el 89
```

#### Solución
```asm
include 'plataforma/linux64.inc'

seccion_codigo
inicio:
        mov     eax, 2026
        call    elegir_semilla
        mov     eax, 100
        call    azar
        inc     rax
        mov     [secreto], rax          ; guardar el numero pensado
        mostrar_valor 'Pense el ', [secreto]
        terminar 0

seccion_datos
secreto dq 0
```

#### Al superarla
Ochenta y nueve. El mismo que en los Anillos. —Es él —dice Nova, aliviada—. Solo que más ancho.

#### Imagen
- Un oráculo mecánico de bronce y vidrio con un ojo que brilla; una caja doble de ancho recibe el número 89.
- Supernova cierra la tapa; Gheco espía por la rendija.

### Micro-misión R02-N08-P2 · El dword que quedó

```meta
lugar: La sala del Oráculo
personajes: Supernova, Sinapsis
criatura: ogre
carta: resto de la mudanza | mov dword [x], 0 borra 4 de los 8 bytes de un dq, y fasm no avisa → qword
recompensa: xp 20, oro 20
```

#### Escena
El contador de intentos arranca en cuatro mil millones y pico. Nadie lo tocó. Salvo, claro, el que lo borró a medias.

#### Gheco sugiere
El contador es un `dq` y quedó con basura de la partida anterior. Para empezar de cero, el programa hace `mov **dword** [intento], 0`: borra **4** bytes. Los otros 4 quedan sucios.

fasm no avisa, porque el tamaño lo escribiste vos y te cree. Al mudar un programa hay que buscar cada `dword` viejo y cambiarlo por **`qword`**.

#### Desafío
Borrá el contador entero.

#### Pasos
1. Tocá **Ejecutar**: el contador no arranca en 1.
2. Cambiá `mov     dword [intento], 0` por `mov     qword [intento], 0`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
include 'plataforma/linux64.inc'

seccion_codigo
inicio:
        mov     dword [intento], 0      ; partida nueva: de cero
        inc     qword [intento]
        mostrar_valor 'Intento ', [intento]
        terminar 0

seccion_datos
intento dq 100000003h                   ; quedo de la partida anterior
```

#### Salida esperada
```
Intento 1
```

#### Solución
```asm
include 'plataforma/linux64.inc'

seccion_codigo
inicio:
        mov     qword [intento], 0      ; partida nueva: de cero
        inc     qword [intento]
        mostrar_valor 'Intento ', [intento]
        terminar 0

seccion_datos
intento dq 100000003h                   ; quedo de la partida anterior
```

#### Al superarla
—La mitad de una limpieza no es una limpieza —dice Sinapsis. Gheco esconde la escoba: él barrió solo hasta la alfombra.

#### Imagen
- Un contador de rueditas con la mitad izquierda sucia de telarañas luminosas y la derecha limpia.
- Supernova termina de limpiarlo; Gheco esconde una escoba detrás de la espalda.

### Micro-misión R02-N08-P3 · La segunda fila

```meta
lugar: La sala del Oráculo
personajes: Supernova, Sinapsis
carta: tabla de dos filas | [base + columna*8 + 24]: la fila 2 está 3 datos × 8 bytes más adelante
recompensa: xp 20, oro 20
```

#### Escena
El Oráculo aprende a tener niveles. En la pared cuelga una planilla: arriba, hasta qué número; abajo, cuántos intentos.

#### Gheco sugiere
La tabla tiene dos filas de tres números, pero en la memoria están **en una sola hilera**: 10, 100, 1000, 4, 7, 10.

`[rbx + rax*8]` llega a la columna del nivel en la **primera** fila. La segunda empieza **una fila más adelante**: son 3 números de 8 bytes, o sea **24**. Ese número se suma al final.

#### Desafío
Leé los intentos del nivel, que están en la segunda fila.

#### Pasos
1. Buscá `[rbx + rax*8 + ___]`.
2. Una fila son 3 datos de 8 bytes: cambiá `___` por `24`.
3. Tocá **Ejecutar**: el nivel difícil va hasta 1000 en 10 intentos.

#### Código inicial
```asm
include 'plataforma/linux64.inc'

seccion_codigo
inicio:
        mov     eax, 2                  ; 0 facil, 1 normal, 2 dificil
        lea     rbx, [niveles]
        mov     rcx, [rbx + rax*8]      ; fila 1
        mov     rdx, [rbx + rax*8 + ___] ; fila 2
        mostrar_valor 'Hasta: ', rcx
        mostrar_valor 'Intentos: ', rdx
        terminar 0

seccion_datos
niveles dq 10, 100, 1000                ; fila 1: hasta que numero
        dq 4, 7, 10                     ; fila 2: cuantos intentos
```

#### Salida esperada
```
Hasta: 1000
Intentos: 10
```

#### Solución
```asm
include 'plataforma/linux64.inc'

seccion_codigo
inicio:
        mov     eax, 2                  ; 0 facil, 1 normal, 2 dificil
        lea     rbx, [niveles]
        mov     rcx, [rbx + rax*8]      ; fila 1
        mov     rdx, [rbx + rax*8 + 24] ; fila 2
        mostrar_valor 'Hasta: ', rcx
        mostrar_valor 'Intentos: ', rdx
        terminar 0

seccion_datos
niveles dq 10, 100, 1000                ; fila 1: hasta que numero
        dq 4, 7, 10                     ; fila 2: cuantos intentos
```

#### Al superarla
—¿Diez intentos para mil números? —se queja Gheco.

—Si preguntás siempre por el del medio, sobran —dice Nova.

#### Imagen
- Una planilla luminosa en la pared con dos filas y tres columnas; una flecha salta de la fila de arriba a la de abajo con el número 24.
- Supernova la señala; el Oráculo toma nota.

### Micro-misión R02-N08-P4 · Dos que no se miran

```meta
lugar: La sala del Oráculo
personajes: Supernova, Gheco
criatura: slime
carta: cmp | nunca memoria con memoria: uno de los dos pasa antes por un registro
recompensa: xp 20, oro 20
```

#### Escena
Nova quiere comparar los intentos usados con los permitidos. Los dos viven en la memoria y ninguno piensa moverse.

#### Gheco sugiere
`cmp [intento], [intentos]` no existe: la CPU no compara **dos datos de la memoria** en una sola orden. Es así desde el 8086. Da *invalid combination of operands*.

Uno de los dos tiene que pasar antes por un registro: se carga `intento` en `RAX` y se compara `RAX` con el otro.

#### Desafío
Compará pasando uno de los datos por `RAX`.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. Cambiá `cmp     [intento], [intentos]` por `mov     rax, [intento]`.
3. Debajo, agregá `cmp     rax, [intentos]`.
4. Tocá **Ejecutar**.

#### Código inicial
```asm
include 'plataforma/linux64.inc'

seccion_codigo
inicio:
        cmp     [intento], [intentos]
        jb      quedan
        escribir_linea 'Se terminaron los intentos.'
        terminar 0
quedan:
        escribir_linea 'Segui probando.'
        terminar 0

seccion_datos
intento  dq 7
intentos dq 7
```

#### Salida esperada
```
Se terminaron los intentos.
```

#### Solución
```asm
include 'plataforma/linux64.inc'

seccion_codigo
inicio:
        mov     rax, [intento]
        cmp     rax, [intentos]
        jb      quedan
        escribir_linea 'Se terminaron los intentos.'
        terminar 0
quedan:
        escribir_linea 'Segui probando.'
        terminar 0

seccion_datos
intento  dq 7
intentos dq 7
```

#### Al superarla
—Vos vení conmigo —le dice Nova a uno, y lo lleva de la mano hasta `RAX`. Desde ahí, por fin, se miran.

#### Imagen
- Dos cajas de luz, espalda con espalda, marcadas «intento» e «intentos»; entre ellas, un escalón con la marca RAX.
- Supernova lleva a una de la mano hasta el escalón.

### Micro-misión R02-N08-P5 · El que pregunta para siempre

```meta
lugar: La sala del Oráculo
personajes: Supernova, Sinapsis
criatura: ogre
carta: fin de la entrada | leer_linea deja un 1 en grim_fin_entrada: mirarlo antes de volver a pedir
recompensa: xp 20, oro 20
```

#### Escena
Se cortó la luz del teclado. El Oráculo pregunta. Nadie contesta. El Oráculo pregunta. Nadie contesta. El Oráculo…

#### Gheco sugiere
Cuando la entrada **se terminó**, `leer_numero` devuelve «no es un número» (`CF = 1`). El programa vuelve a pedir, y vuelve a pasar lo mismo: no para nunca.

El grimorio avisa: si ya no hay nada más para leer, el byte **`grim_fin_entrada`** queda en **1**. Hay que mirarlo **antes** de volver a preguntar, y salir. La etiqueta de la salida ya está: `se_acabo`.

#### Desafío
Salí del bucle cuando la entrada se terminó.

#### Pasos
1. Tocá **Ejecutar**: lee el 21 y, cuando pida otro renglón, tocá **Se terminó la entrada** (es como Ctrl+D). El programa enloquece.
2. Debajo de `no_es_numero:`, agregá `cmp     byte [grim_fin_entrada], 1`.
3. Debajo, agregá `je      se_acabo`.
4. Tocá **Ejecutar** y, cuando pida otro renglón, **Se terminó la entrada**.

#### Código inicial
```asm
include 'plataforma/linux64.inc'

seccion_codigo
inicio:
pedir:
        escribir 'Numero? '
        call    leer_numero
        jc      no_es_numero
        add     rax, rax
        mostrar_valor 'el doble: ', rax
        jmp     pedir
no_es_numero:
        jmp     pedir                   ; otra vez
se_acabo:
        call    nueva_linea
        escribir_linea '(se termino la entrada)'
        terminar 0
```

#### Entrada
```
21
```

#### Salida esperada
```
Numero? el doble: 42
Numero? 
(se termino la entrada)
```

#### Solución
```asm
include 'plataforma/linux64.inc'

seccion_codigo
inicio:
pedir:
        escribir 'Numero? '
        call    leer_numero
        jc      no_es_numero
        add     rax, rax
        mostrar_valor 'el doble: ', rax
        jmp     pedir
no_es_numero:
        cmp     byte [grim_fin_entrada], 1
        je      se_acabo
        jmp     pedir                   ; otra vez
se_acabo:
        call    nueva_linea
        escribir_linea '(se termino la entrada)'
        terminar 0
```

#### Al superarla
El Oráculo hace una pausa, mira el teclado apagado y cierra el ojo con dignidad.

—Siempre hay que pensar qué pasa cuando el otro se va —dice Sinapsis.

#### Imagen
- El Oráculo rodeado de cientos de globos de diálogo repetidos con un signo de pregunta; un teclado apagado en el piso.
- Supernova le baja un interruptor con cuidado; los globos se desvanecen.

### Micro-misión R02-N08-P6 · El récord

```meta
lugar: El marcador de la taberna
personajes: Supernova, Gheco
criatura: ogre
carta: buscar el menor | empezar con el más grande posible (-1 sin signo) y comparar con jb
recompensa: xp 20, oro 20
```

#### Escena
En la taberna cuelga un marcador: «Mejor partida». Nadie ganó todavía, así que el récord a batir es… ¿cuál?

#### Gheco sugiere
Para guardar la partida de **menos** intentos, el récord empieza en el número **más grande** posible: cualquiera lo supera. `-1` en un `dq` son los 64 bits prendidos: sin signo, 18446744073709551615.

Por eso la comparación tiene que ser **sin signo**: **`jb`** (*below*, «por debajo»). Con `jl`, que mira el signo, ese −1 sería el más chico de todos y nadie ganaría nunca.

#### Desafío
Usá el salto que compara sin signo.

#### Pasos
1. Tocá **Ejecutar**: el récord no se actualiza y sale un número enorme.
2. Cambiá `jl      nuevo_record` por `jb      nuevo_record`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
include 'plataforma/linux64.inc'

seccion_codigo
inicio:
        lea     r12, [partidas]
        xor     r13d, r13d
revisar:
        mov     rax, [r12 + r13*8]      ; los intentos de esta partida
        cmp     rax, [mejor]
        jl      nuevo_record
        jmp     seguir
nuevo_record:
        mov     [mejor], rax
seguir:
        inc     r13d
        cmp     r13d, 4
        jb      revisar
        escribir 'Mejor partida: '
        mov     rax, [mejor]
        call    imprimir_dec
        escribir_linea ' intentos'
        terminar 0

seccion_datos
partidas dq 6, 4, 7, 5
mejor    dq -1                          ; el mas grande, sin signo
```

#### Salida esperada
```
Mejor partida: 4 intentos
```

#### Solución
```asm
include 'plataforma/linux64.inc'

seccion_codigo
inicio:
        lea     r12, [partidas]
        xor     r13d, r13d
revisar:
        mov     rax, [r12 + r13*8]      ; los intentos de esta partida
        cmp     rax, [mejor]
        jb      nuevo_record
        jmp     seguir
nuevo_record:
        mov     [mejor], rax
seguir:
        inc     r13d
        cmp     r13d, 4
        jb      revisar
        escribir 'Mejor partida: '
        mov     rax, [mejor]
        call    imprimir_dec
        escribir_linea ' intentos'
        terminar 0

seccion_datos
partidas dq 6, 4, 7, 5
mejor    dq -1                          ; el mas grande, sin signo
```

#### Al superarla
Cuatro intentos. La taberna aplaude. Al lado del número, alguien ya escribió con tiza: «fue suerte».

#### Imagen
- Un marcador de taberna hecho de luz con el cartel «Mejor partida: 4»; abajo, escrito con tiza, un comentario envidioso.
- Supernova se ríe; Gheco borra el comentario con la cola.

### Micro-misión R02-N08-P7 · ¡Caliente!

```meta
lugar: La sala del Oráculo
personajes: Supernova, Gheco
criatura: ogre
carta: distancia entre dos números | restar, y si dio negativo (js), neg
recompensa: xp 20, oro 20
```

#### Escena
—¿Y si me da una ayudita? —pide Gheco, que va por el intento número seis.

#### Gheco sugiere
Para saber si un intento está **cerca** del secreto hay que restarlos y mirar cuánto da **sin importar el signo**: 84 está a 5 de 89, y 94 también.

Si la resta dio negativa, **`neg rax`** le cambia el signo. **`jns`** salta si el resultado **no** fue negativo. Al programa le falta dar vuelta el número.

#### Desafío
Sacale el signo a la distancia.

#### Pasos
1. Tocá **Ejecutar**: el 20, que está lejísimos, también dice caliente.
2. Debajo de `jns     .comparar`, agregá `neg     rax`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
include 'plataforma/linux64.inc'

seccion_codigo
inicio:
        mov     eax, 20
        call    pista
        mov     eax, 94
        call    pista
        mov     eax, 85
        call    pista
        terminar 0

; pista: RAX = el intento. Avisa si esta a 5 o menos del secreto
pista:
        call    imprimir_dec
        sub     rax, [secreto]          ; la distancia, con signo
        jns     .comparar
.comparar:
        cmp     rax, 5
        jg      .lejos
        escribir ' (caliente!)'
.lejos:
        call    nueva_linea
        ret

seccion_datos
secreto dq 89
```

#### Salida esperada
```
20
94 (caliente!)
85 (caliente!)
```

#### Solución
```asm
include 'plataforma/linux64.inc'

seccion_codigo
inicio:
        mov     eax, 20
        call    pista
        mov     eax, 94
        call    pista
        mov     eax, 85
        call    pista
        terminar 0

; pista: RAX = el intento. Avisa si esta a 5 o menos del secreto
pista:
        call    imprimir_dec
        sub     rax, [secreto]          ; la distancia, con signo
        jns     .comparar
        neg     rax                     ; negativa: darla vuelta
.comparar:
        cmp     rax, 5
        jg      .lejos
        escribir ' (caliente!)'
.lejos:
        call    nueva_linea
        ret

seccion_datos
secreto dq 89
```

#### Al superarla
—¡Caliente! —grita el Oráculo, que le tomó el gusto. Gheco prueba el 89 y finge que lo sabía desde el principio.

#### Imagen
- Un termómetro de colores entre Gheco y el Oráculo, con la aguja en «caliente».
- Gheco escribe un número con la cola; Supernova aguanta la risa.

### Micro-misión R02-N08-P8 · La lotería de la Constelación

```meta
lugar: El marcador de la taberna
personajes: Supernova, Gheco, Sinapsis
criatura: ogre
carta: no repetir | una tabla de marcas: si salio[n] ya es 1, tirar de nuevo · recorrerla da los números en orden
recompensa: xp 20, oro 20
```

#### Escena
El Gremio sortea seis números del 1 al 45. En el primer ensayo, el 42 sale dos veces y se arma una pelea.

#### Gheco sugiere
La tabla `salio` tiene un byte por número: 0 si no salió, 1 si ya salió. Antes de aceptar uno hay que mirar su casillero: si está en 1, **se tira de nuevo**.

Con la semilla 7 hay repetidos. Como `RBX` tiene la dirección de la tabla y `RAX` el número, el casillero es `[rbx + rax]`: son bytes, no hace falta escala.

#### Desafío
Rechazá los números que ya salieron.

#### Pasos
1. Tocá **Ejecutar** y buscá el repetido.
2. Debajo de `; aca va el control`, agregá `cmp     byte [rbx + rax], 1`.
3. Debajo, agregá `je      tirar`.
4. Tocá **Ejecutar**: los seis son distintos.

#### Código inicial
```asm
include 'plataforma/linux64.inc'

seccion_codigo
inicio:
        mov     eax, 7   
        call    elegir_semilla
        lea     rbx, [salio]
        xor     r12d, r12d              ; R12 = cuantos salieron
        escribir 'Salieron:'
tirar:
        mov     eax, 45
        call    azar
        inc     eax                     ; de 1 a 45
        ; aca va el control
        mov     byte [rbx + rax], 1
        escribir ' '
        call    imprimir_dec
        inc     r12d
        cmp     r12d, 6
        jb      tirar
        call    nueva_linea
        terminar 0

seccion_datos
salio   db 46 dup 0                     ; un casillero por numero
```

#### Salida esperada
```
Salieron: 43 42 24 40 44 21
```

#### Solución
```asm
include 'plataforma/linux64.inc'

seccion_codigo
inicio:
        mov     eax, 7   
        call    elegir_semilla
        lea     rbx, [salio]
        xor     r12d, r12d              ; R12 = cuantos salieron
        escribir 'Salieron:'
tirar:
        mov     eax, 45
        call    azar
        inc     eax                     ; de 1 a 45
        ; aca va el control
        cmp     byte [rbx + rax], 1
        je      tirar                   ; repetido: otra vez
        mov     byte [rbx + rax], 1
        escribir ' '
        call    imprimir_dec
        inc     r12d
        cmp     r12d, 6
        jb      tirar
        call    nueva_linea
        terminar 0

seccion_datos
salio   db 46 dup 0                     ; un casillero por numero
```

#### Al superarla
Seis distintos. Nadie pelea. El Oráculo, desde su sala, dice que él ya sabía cuáles iban a salir. Con la semilla, cualquiera sabe.

Afuera, la mesa de la taberna se inclina apenas. Ocho bytes. Nova deja el vaso.

—¿Lo sentiste?

—Sí —dice Sinapsis—. Ya sabe que estás acá.

#### Imagen
- Un bolillero de luz con seis bolillas numeradas en fila; el público de la taberna mira.
- En primer plano, el vaso de Supernova se desliza solo: la mesa está apenas inclinada; debajo, dos ojos amarillos.

## R02-N09 · Jefe: el Ogro de la Pila Desalineada

```meta
tipo: jefe
criatura: ogre
padre: R02-N08
precio: 0
insignia: Sello del Ogro de la Pila Desalineada
insignia_descripcion: Venciste al Ogro de la Pila Desalineada: en 64 bits, cada dato va en su registro, cada registro prestado vuelve y la pila está derecha en cada llamada.
temas: cal.depuracion
usa: maq.convenciones, maq.pila, maq.registros, prog.funciones, maq.llamadas-sistema, prog.recursion
```

### Crónica

La taberna se inclina. Ocho bytes, nada más. Los vasos resbalan todos para el mismo lado.

De abajo del piso sale una mano, después otra, y después el resto. Es enorme y camina torcido, como si el mundo estuviera derecho y él no. Dos ojos amarillos buscan a Nova.

—Yo no rompo nada —dice el Ogro, con una voz que arrastra—. Yo **empujo un poquito**. Ocho bytes. Y espero. Se caen solos, más adelante, lejos de mí. Y nadie sabe por qué.

—Yo sí —dice Nova. El anillo gira. Dieciséis luces.

### Objetivos

Encontrar y arreglar los errores más traicioneros de los 64 bits, los que **ensamblan sin quejas** y fallan lejos de donde
están: la pila corrida, el registro que no vuelve, la reserva que nadie devolvió y la dirección cortada al medio.

### Antes de empezar

- Toda la región: las dos convenciones, la sombra, la alineación y las partes de los registros.
- La pestaña **Pila** (dice si `RSP` está alineada) y la pestaña **Sistema**.

### Explicación

#### La cuenta de la pila
Al **entrar** a cualquier función, `RSP` está corrido 8. Para saber si una función llama bien, sumá:
```
  8                           (la vuelta)
+ 8 × cuántos push hace
+ lo que resta con sub rsp
= tiene que ser múltiplo de 16
```
En Windows, la resta tiene que incluir además los 32 de la sombra:

| Push que hace | `sub rsp` más chico que sirve en Windows |
|---|---|
| 0 | 40 |
| 1 | 32 |
| 2 | 40 |
| 3 | 32 |

Si la cantidad de `push` es **par**, 40; si es **impar**, 32. Y si hay un quinto dato, 8 más… y otra vez la cuenta.

#### Cómo se caza a este Ogro
1. **El programa se cae adentro de una función de Windows** (o dice que la pila está corrida): revisá la cuenta de quien llamó.
2. **Se cae en un `ret`**: algo quedó en la pila, o se sacó de más. Cada `sub` con su `add`; cada `push` con su `pop`, al revés.
3. **Da un resultado raro, sin caerse**: un registro que no sobrevivió a una llamada, o uno que una función tuya no devolvió.
4. **Anda con unos textos y con otros no**: una dirección copiada con 32 bits.

#### La lista para cada función tuya
- ¿Qué registros uso? Los que hay que devolver, ¿tienen su `push` y su `pop`?
- ¿La cuenta de la pila da múltiplo de 16 antes de cada `call`?
- En Windows, ¿está la sombra?
- ¿Algo que necesito después de un `call` quedó en un registro que se puede romper?
- ¿Las direcciones viajan enteras?

### Código de ejemplo

```asm
; Tres pisos de llamadas en Windows, y el vigia revisando la pila en cada uno.
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40                 ; 8 (vuelta) + 40 = 48
        lea     rcx, [t_titulo]
        call    decir
        mov     ecx, 3                  ; tres pisos
        call    bajar
        lea     rcx, [t_fin]
        call    decir

        mov     ebx, 0
        call    salir

; decir(texto): muestra un texto terminado en 0
decir:
        push    rsi                     ; en Windows, RSI se devuelve
        sub     rsp, 32                 ; 8 + 8 + 32 = 48: sombra y alineada
        mov     rsi, rcx
        call    imprimir_cadena
        add     rsp, 32
        pop     rsi
        ret

; bajar(n): revisa la pila y baja un piso mas, hasta llegar a 0
bajar:
        test    ecx, ecx
        jz      .fondo
        push    rbx                     ; RBX se devuelve
        sub     rsp, 32                 ; 8 + 8 + 32 = 48
        mov     ebx, ecx                ; n sobrevive a las llamadas
        call    revisar
        lea     ecx, [rbx - 1]
        call    bajar
        add     rsp, 32
        pop     rbx
.fondo:
        ret

; revisar(): dice si la pila estaba alineada en el call
revisar:
        sub     rsp, 40                 ; 8 + 40 = 48
        lea     rcx, [t_bien]
        lea     rax, [rsp + 48]         ; RSP antes del call que nos llamo
        test    al, 15                  ; ¿multiplo de 16?
        jz      .decir
        lea     rcx, [t_mal]
.decir:
        call    decir
        add     rsp, 40
        ret

section '.data' data readable writeable
t_titulo  db 'El vigia baja al sotano del Ogro:', 13, 10, 0
t_bien    db '  pila alineada, todo derecho', 13, 10, 0
t_mal     db '  PILA CORRIDA', 13, 10, 0
t_fin     db 'Subimos. Ningun vaso se cayo.', 13, 10, 0

include 'grimorio/win64.inc'
```

### Salida esperada

```
El vigia baja al sotano del Ogro:
  pila alineada, todo derecho
  pila alineada, todo derecho
  pila alineada, todo derecho
Subimos. Ningun vaso se cayo.
```

### ¿Para qué sirve?

Este error es famoso entre quienes unen ensamblador con C: el programa anda en la compu de uno y se cae en la de otro, adentro de `printf` o de `kernel32`, en una orden que se llama `movaps`. Es una que lee 16 bytes de una vez y exige la pila derecha. Cuando la veas en un depurador, ya sabés a quién buscar.

Los compiladores hacen esta cuenta en cada función, sin equivocarse. Por eso casi nadie sabe que existe.

### Errores habituales

**Ogro: «a mí me anda».** Con la pila corrida, muchas funciones andan igual. Que ande no quiere decir que esté bien.

**Troll: arreglar sumando 8 en cualquier lado.** Si corregís el `sub` y te olvidás del `add`, cambiaste un Ogro por un Troll.

**Ogro: el `push` para pasar el quinto dato.** Corre la pila y pone el dato donde va la sombra.

### Prueba del sello

- Una función hace dos `push` y llama a Windows: ¿cuánto resta?
- ¿Por qué el programa se cae lejos del error?
- Un programa se cae en un `ret`: ¿qué revisás primero?
- ¿Cómo te das cuenta de que una dirección se cortó al medio?
- ¿Qué tiene que pasar con `RBX` si lo usa tu función?

### Referencias

- [El uso de la pila en x64](https://learn.microsoft.com/es-es/cpp/build/stack-usage) · la sombra y la alineación, con dibujos · Microsoft
- [La ABI System V de 64 bits](https://gitlab.com/x86-psABIs/x86-64-ABI) · el documento que fija quién lleva cada dato en Linux, en inglés
- [Manual de GDB](https://sourceware.org/gdb/current/onlinedocs/gdb.html/) · el depurador de Linux, en inglés

### Micro-misión R02-N09-P1 · Dos bolsos y la mesa torcida

```meta
lugar: El sótano del Ogro
personajes: Supernova, Sinapsis
criatura: ogre
carta: la cuenta de la pila | 8 (vuelta) + 8 por cada push + sub = múltiplo de 16 · con 2 push, sub rsp, 40
recompensa: xp 25, oro 25
```

#### Escena
El Ogro apoya un dedo en la mesa. Un dedo, nomás. —Dos bolsos —dice—. Siempre se olvidan de contar los bolsos.

#### Gheco sugiere
`cartel` guarda dos registros y después reserva 32 para la sombra. La cuenta: 8 de la vuelta, más 16 de los dos `push`, más 32, da **56**: no es múltiplo de 16.

Con **40** da 64, que sí. Y lo que se resta se suma: el `add rsp` del final tiene que decir **lo mismo**.

#### Desafío
Corregí la reserva de `cartel`, y también su devolución.

#### Pasos
1. Tocá **Ejecutar**: el Ogro aparece adentro de `cartel`.
2. Debajo de los dos `push`, cambiá `sub     rsp, 32` por `sub     rsp, 40`.
3. Antes de los `pop`, cambiá `add     rsp, 32` por `add     rsp, 40`.
4. Tocá **Ejecutar**.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40
        lea     rcx, [texto]
        mov     edx, largo
        call    cartel
        xor     ecx, ecx
        call    [ExitProcess]


; cartel(texto, largo)
cartel:
        push    rbx
        push    rsi
        sub     rsp, 32                 ; sombra
        mov     rbx, rcx                ; los datos, a salvo
        mov     esi, edx
        mov     ecx, STD_OUTPUT_HANDLE
        call    [GetStdHandle]
        mov     rcx, rax
        mov     rdx, rbx
        mov     r8d, esi
        lea     r9, [escritos]
        mov     qword [rsp + 32], 0
        call    [WriteFile]
        add     rsp, 32
        pop     rsi
        pop     rbx
        ret

section '.data' data readable writeable
escritos  dd 0
texto     db 'Dos bolsos, mesa derecha.', 13, 10
largo     = $ - texto

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Salida esperada
```
Dos bolsos, mesa derecha.
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40
        lea     rcx, [texto]
        mov     edx, largo
        call    cartel
        xor     ecx, ecx
        call    [ExitProcess]


; cartel(texto, largo)
cartel:
        push    rbx
        push    rsi
        sub     rsp, 40                 ; sombra
        mov     rbx, rcx                ; los datos, a salvo
        mov     esi, edx
        mov     ecx, STD_OUTPUT_HANDLE
        call    [GetStdHandle]
        mov     rcx, rax
        mov     rdx, rbx
        mov     r8d, esi
        lea     r9, [escritos]
        mov     qword [rsp + 32], 0
        call    [WriteFile]
        add     rsp, 40
        pop     rsi
        pop     rbx
        ret

section '.data' data readable writeable
escritos  dd 0
texto     db 'Dos bolsos, mesa derecha.', 13, 10
largo     = $ - texto

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Al superarla
La mesa queda derecha. El Ogro mira su dedo, extrañado, como si le hubiera fallado.

#### Imagen
- Un sótano de piedra y cables; el Ogro, enorme y torcido, de ojos amarillos, apoya un dedo en una mesa inclinada.
- Sobre la mesa hay dos bolsos con las marcas RBX y RSI; Supernova la endereza.

### Micro-misión R02-N09-P2 · El quinto, empujado

```meta
lugar: El sótano del Ogro
personajes: Supernova, Gheco
criatura: ogre
carta: 5.º dato en Windows | nunca con push: mov qword [rsp + 32], valor, en el lugar ya reservado
recompensa: xp 25, oro 25
```

#### Escena
—Empujalo, empujalo —susurra el Ogro—. Como en los viejos tiempos.

Nova casi le hace caso.

#### Gheco sugiere
`push 0` era la forma de pasar un dato en 32 bits. En 64 hace **dos** daños: corre la pila 8 (deja de estar alineada) y pone el dato en `[rsp]`, que es de la **sombra**, no del quinto dato.

El lugar ya está reservado: el dato se **escribe** con `mov`, justo arriba de los 32 bytes de sombra.

#### Desafío
Pasá el quinto dato sin mover la pila.

#### Pasos
1. Tocá **Ejecutar**: la pila quedó corrida por el `push`.
2. Cambiá `push    0` por `mov     qword [rsp + 32], 0`.
3. Borrá la línea `add     rsp, 8`, que sacaba lo apilado.
4. Tocá **Ejecutar**.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40
        mov     ecx, STD_OUTPUT_HANDLE
        call    [GetStdHandle]

        mov     rcx, rax
        lea     rdx, [texto]
        mov     r8d, largo
        lea     r9, [escritos]
        push    0                       ; el 5to dato
        call    [WriteFile]
        add     rsp, 8

        xor     ecx, ecx
        call    [ExitProcess]

section '.data' data readable writeable
escritos  dd 0
texto     db 'No lo empujes: apoyalo.', 13, 10
largo     = $ - texto

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Salida esperada
```
No lo empujes: apoyalo.
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40
        mov     ecx, STD_OUTPUT_HANDLE
        call    [GetStdHandle]

        mov     rcx, rax
        lea     rdx, [texto]
        mov     r8d, largo
        lea     r9, [escritos]
        mov     qword [rsp + 32], 0     ; el 5to dato
        call    [WriteFile]

        xor     ecx, ecx
        call    [ExitProcess]

section '.data' data readable writeable
escritos  dd 0
texto     db 'No lo empujes: apoyalo.', 13, 10
largo     = $ - texto

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Al superarla
—En los viejos tiempos —le contesta Nova— yo era de cobre.

El Ogro retrocede un paso. Torcido, pero para atrás.

#### Imagen
- El Ogro le habla al oído a Supernova desde la sombra; ella sostiene un paquete con el número 5 sobre la mesa.
- Lo apoya con cuidado en el casillero 32; Gheco le saca la lengua al Ogro.

### Micro-misión R02-N09-P3 · La cuenta que se borra sola

```meta
lugar: El sótano del Ogro
personajes: Supernova, Sinapsis
criatura: ogre
carta: contador en Windows | R10 y R11 se pierden en cada llamada: usar EBX, ESI, R12…
recompensa: xp 25, oro 25
```

#### Escena
El Ogro golpea la pared tres veces. Nova cuenta: uno… ¿cuántos iban?

—Ocho bytes no son mi único truco —dice él.

#### Gheco sugiere
El bucle tiene que escribir tres renglones y el contador está en **`R10`**. `WriteFile` es una función de Windows: puede romper `RAX`, `RCX`, `RDX` y **de `R8` a `R11`**. Cuando vuelve, la cuenta ya no está.

**`EBX`** sobrevive: todas las funciones lo devuelven.

#### Desafío
Pasá el contador a un registro que Windows devuelva.

#### Pasos
1. Tocá **Ejecutar**: no salen tres renglones.
2. Cambiá `mov     r10d, 3` por `mov     ebx, 3`.
3. Cambiá `dec     r10d` por `dec     ebx`.
4. Tocá **Ejecutar**.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40
        mov     ecx, STD_OUTPUT_HANDLE
        call    [GetStdHandle]
        mov     [pantalla], rax

        mov     r10d, 3                 ; tres golpes
golpe:
        mov     rcx, [pantalla]
        lea     rdx, [toc]
        mov     r8d, largo
        lea     r9, [escritos]
        mov     qword [rsp + 32], 0
        call    [WriteFile]
        dec     r10d
        jnz     golpe

        xor     ecx, ecx
        call    [ExitProcess]

section '.data' data readable writeable
pantalla  dq 0
escritos  dd 0
toc       db 'Toc.', 13, 10
largo     = $ - toc

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Salida esperada
```
Toc.
Toc.
Toc.
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40
        mov     ecx, STD_OUTPUT_HANDLE
        call    [GetStdHandle]
        mov     [pantalla], rax

        mov     ebx, 3                  ; tres golpes
golpe:
        mov     rcx, [pantalla]
        lea     rdx, [toc]
        mov     r8d, largo
        lea     r9, [escritos]
        mov     qword [rsp + 32], 0
        call    [WriteFile]
        dec     ebx
        jnz     golpe

        xor     ecx, ecx
        call    [ExitProcess]

section '.data' data readable writeable
pantalla  dq 0
escritos  dd 0
toc       db 'Toc.', 13, 10
largo     = $ - toc

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Al superarla
—Tres —dice Nova, sin dudar. `RBX`, en el anillo, infla el pecho.

El Ogro se agarra la cabeza con las dos manos.

#### Imagen
- El Ogro golpea una pared de piedra; tres ondas de luz salen de los golpes.
- Supernova levanta tres dedos; un nanobot con la marca RBX infla el pecho.

### Micro-misión R02-N09-P4 · La escalera sin último escalón

```meta
lugar: El sótano del Ogro
personajes: Supernova, Gheco
criatura: troll
carta: se cae en un ret | quedó algo en la pila: cada sub rsp con su add rsp antes del ret
recompensa: xp 25, oro 25
```

#### Escena
Nova sube la escalera del sótano. Pone el pie donde tendría que haber un escalón. No hay.

#### Gheco sugiere
`contar` reserva 40 bytes al entrar, hace su trabajo… y vuelve sin devolverlos. El **`ret`** saca de la pila **lo que haya arriba de todo**, creyendo que es la dirección de vuelta. Como faltan sacar 40 bytes, salta a cualquier lado.

El texto sale bien: por eso parece que el error está en otra parte. Cuando un programa se cae **en un `ret`**, se mira la pila de esa función.

#### Desafío
Devolvé los 40 bytes antes de volver.

#### Pasos
1. Tocá **Ejecutar**: el texto sale y después el programa se cae.
2. Arriba del `ret`, agregá `add     rsp, 40`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40
        call    contar
        lea     rsi, [arriba]
        call    imprimir_cadena

        mov     ebx, 0
        call    salir

contar:
        sub     rsp, 40                 ; sombra y alinear
        lea     rsi, [escalon]
        call    imprimir_cadena
        ret

section '.data' data readable writeable
escalon   db 'Un escalon mas.', 13, 10, 0
arriba    db 'Llegamos arriba.', 13, 10, 0

include 'grimorio/win64.inc'
```

#### Salida esperada
```
Un escalon mas.
Llegamos arriba.
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40
        call    contar
        lea     rsi, [arriba]
        call    imprimir_cadena

        mov     ebx, 0
        call    salir

contar:
        sub     rsp, 40                 ; sombra y alinear
        lea     rsi, [escalon]
        call    imprimir_cadena
        add     rsp, 40
        ret

section '.data' data readable writeable
escalon   db 'Un escalon mas.', 13, 10, 0
arriba    db 'Llegamos arriba.', 13, 10, 0

include 'grimorio/win64.inc'
```

#### Al superarla
El escalón aparece justo a tiempo. Gheco, que ya había cerrado los ojos, abre uno.

#### Imagen
- Una escalera de piedra que sube del sótano, con un hueco donde falta un escalón de luz marcado «40».
- Supernova lo coloca en el último momento; Gheco se tapa los ojos con las patas.

### Micro-misión R02-N09-P5 · Media dirección

```meta
lugar: El sótano del Ogro
personajes: Supernova, Sinapsis
criatura: ogre
carta: una dirección viaja entera | mov esi, edi corta las de la pila (7FFD…): mov rsi, rdi
recompensa: xp 25, oro 25
```

#### Escena
—Acá arriba andaba —dice Nova, mostrando el cartel.

—Arriba, sí —dice el Ogro—. Acá abajo las direcciones son largas.

#### Gheco sugiere
La función `gritar` (en Linux) recibe la dirección de un texto en `RDI` y la copia con `mov esi, edi`: **32 bits**. Con un texto de la sección de datos anda, porque esas direcciones son chicas.

Este texto está en **la pila**, que vive en `7FFD…`: la mitad de arriba se pierde y `write` contesta −14 (dirección mala). Las direcciones se copian **siempre** con el registro entero.

#### Desafío
Copiá la dirección completa.

#### Pasos
1. Tocá **Ejecutar**: no sale nada. Mirá la pestaña **Sistema**.
2. Cambiá `mov     esi, edi` por `mov     rsi, rdi`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        sub     rsp, 16
        mov     rax, 'GRRRRR!'          ; siete letras: entran en 8 bytes
        mov     [rsp], rax
        mov     byte [rsp + 7], 10
        mov     rdi, rsp                ; el texto esta en la pila
        call    gritar
        add     rsp, 16

        mov     eax, 60
        xor     edi, edi
        syscall


; gritar(texto): escribe 8 letras
gritar:
        mov     esi, edi                ; la direccion del texto
        mov     eax, 1
        mov     edi, 1
        mov     edx, 8
        syscall
        ret
```

#### Salida esperada
```
GRRRRR!
```

#### Solución
```asm
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        sub     rsp, 16
        mov     rax, 'GRRRRR!'          ; siete letras: entran en 8 bytes
        mov     [rsp], rax
        mov     byte [rsp + 7], 10
        mov     rdi, rsp                ; el texto esta en la pila
        call    gritar
        add     rsp, 16

        mov     eax, 60
        xor     edi, edi
        syscall


; gritar(texto): escribe 8 letras
gritar:
        mov     rsi, rdi                ; la direccion del texto
        mov     eax, 1
        mov     edi, 1
        mov     edx, 8
        syscall
        ret
```

#### Al superarla
El rugido sale entero y hace temblar el sótano. Era el del Ogro. Nova se lo devolvió.

#### Imagen
- Una cinta larguísima con una dirección escrita, cortada al medio por unas tijeras enormes que sostiene el Ogro.
- Supernova empalma la cinta; del otro lado sale un rugido en letras de luz.

### Micro-misión R02-N09-P6 · El Ogro entero

```meta
lugar: El sótano del Ogro
personajes: Supernova, Sinapsis, Gheco
criatura: ogre
carta: revisar una función | manija en RAX · la cuenta de la pila · sub = add · pop al revés que push
recompensa: xp 40, oro 40
item: Plomada del Ogro
```

#### Escena
El Ogro se para en el medio del sótano y empuja **todo** a la vez: las paredes, el piso, la mesa, el nombre de las cosas.

—¡Arreglá esto! —ruge.

—De a uno —le dice Nova, con una calma que no tenía cuando era de cobre.

#### Gheco sugiere
La función `decir` tiene **tres** errores. Sacalos de a uno, ejecutando después de cada arreglo:

1. Uno lo encuentra fasm: es de **tamaños**. ¿Cuánto mide una manija?
2. Otro lo encuentra el tablero: hacé **la cuenta de la pila** (8 + los `push` + el `sub`). Acordate de que el `sub` y el `add` van juntos.
3. El último no se cae: el programa termina con un código que no es 8. Alguien no devolvió bien los registros. Los `pop` van **al revés** que los `push`.

#### Desafío
Arreglá los tres errores para que salgan los dos renglones y termine con el código 8.

#### Pasos
1. En `mov     [pantalla], eax`, va `rax`.
2. Con dos `push`, la reserva es de 40: cambiá el `sub     rsp, 32` y el `add     rsp, 32` de `decir`.
3. Al final, poné `pop     rsi` **antes** que `pop     rbx`.
4. Tocá **Ejecutar**.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40
        mov     ebx, 8                  ; mi numero de la suerte
        lea     rcx, [uno]
        mov     edx, largo_uno
        call    decir
        lea     rcx, [dos]
        mov     edx, largo_dos
        call    decir
        mov     ecx, ebx                ; terminar con el 8 de codigo
        call    [ExitProcess]


; decir(texto, largo): escribe en la pantalla
decir:
        push    rbx
        push    rsi
        sub     rsp, 32
        mov     rbx, rcx                ; el texto
        mov     esi, edx                ; el largo
        mov     ecx, STD_OUTPUT_HANDLE
        call    [GetStdHandle]
        mov     [pantalla], eax
        mov     rcx, [pantalla]
        mov     rdx, rbx
        mov     r8d, esi
        lea     r9, [escritos]
        mov     qword [rsp + 32], 0
        call    [WriteFile]
        add     rsp, 32
        pop     rbx
        pop     rsi
        ret

section '.data' data readable writeable
pantalla  dq 0
escritos  dd 0
uno       db 'La mesa esta derecha.', 13, 10
largo_uno = $ - uno
dos       db 'El Ogro se quedo sin empujones.', 13, 10
largo_dos = $ - dos

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Salida esperada
```
La mesa esta derecha.
El Ogro se quedo sin empujones.
```

#### Estado esperado
```
código = 8
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40
        mov     ebx, 8                  ; mi numero de la suerte
        lea     rcx, [uno]
        mov     edx, largo_uno
        call    decir
        lea     rcx, [dos]
        mov     edx, largo_dos
        call    decir
        mov     ecx, ebx                ; terminar con el 8 de codigo
        call    [ExitProcess]


; decir(texto, largo): escribe en la pantalla
decir:
        push    rbx
        push    rsi
        sub     rsp, 40
        mov     rbx, rcx                ; el texto
        mov     esi, edx                ; el largo
        mov     ecx, STD_OUTPUT_HANDLE
        call    [GetStdHandle]
        mov     [pantalla], rax
        mov     rcx, [pantalla]
        mov     rdx, rbx
        mov     r8d, esi
        lea     r9, [escritos]
        mov     qword [rsp + 32], 0
        call    [WriteFile]
        add     rsp, 40
        pop     rsi
        pop     rbx
        ret

section '.data' data readable writeable
pantalla  dq 0
escritos  dd 0
uno       db 'La mesa esta derecha.', 13, 10
largo_uno = $ - uno
dos       db 'El Ogro se quedo sin empujones.', 13, 10
largo_dos = $ - dos

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Al superarla
Todo queda derecho. **Todo**. Las paredes, el piso, los vasos de la taberna, arriba.

El Ogro mira alrededor. Se mira a sí mismo. Por primera vez en su vida, está parado **derecho**, y se lleva una mano a la cintura, sorprendido.

—No me dolía nada —dice, con otra voz—. Me dolió siempre y yo creía que era así.

Se va por la escalera, agachando la cabeza para no golpearse con el techo. Nova se gana el **Sello del Ogro de la Pila Desalineada**.

Afuera, entre las estrellas, algo se acerca planeando con las hojas abiertas, como un pájaro enorme. No es un pájaro. Es un **libro**.

—¿Y eso? —pregunta Nova.

—Eso es una biblioteca —dice Sinapsis, y su núcleo de bronce late más rápido—. La primera. Hay miles. Ahora que hablás el idioma de los dos mundos, te van a contestar.

#### Imagen
- El Ogro, por primera vez parado derecho, se lleva una mano a la cintura con cara de sorpresa; el sótano entero está nivelado.
- Supernova, con los dieciséis nanobots girando a su alrededor, le sonríe; Gheco, en su hombro.
- Arriba, por la puerta abierta, se ve un libro gigante que llega volando entre las estrellas con las hojas abiertas.
