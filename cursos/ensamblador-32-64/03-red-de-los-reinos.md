# RAMA R03 · La Red de los Reinos: bibliotecas, ventanas y ganchos

```meta
tipo: tronco
posicion: 3
```

## R03-N01 · La Biblioteca Flotante: pedirle a la libc

```meta
tipo: tema
criatura: skeleton
padre: R02-N09
precio: 0
temas: maq.bibliotecas, prog.salida
usa: maq.convenciones, maq.ejecutables, maq.pila, prog.entrada, prog.matematica-azar
```

### Crónica

El libro aterriza en la palma de Nova y casi la tira. Cada página es una función: `printf`, `strlen`, `atoi`… Son miles.

—Hasta acá hiciste todo con tus manos —dice Sinapsis—: partir un número en cifras, medir un texto, leer un renglón. Estuvo bien: así se aprende. Pero casi ningún programa del mundo hace eso. **Pide prestado.**

El libro abre las hojas, se convierte en puente y deja ver lo que hay del otro lado: una ciudad de estantes flotando en el vacío, con un cartel de luz: **La Red de los Reinos**.

—¿Y cómo hago para pedirle algo? —pregunta Nova.

—Escribís su nombre —dice Sinapsis— y dejás un hueco. Alguien lo va a completar.

### Objetivos

Llamar desde ensamblador a las funciones de la **biblioteca de C** de Linux (la **libc**): `printf`, `strlen`, `atoi` y
`scanf`. Entender qué es un **objeto**, qué hace el **enlazador** y qué hace el **cargador** antes de que tu programa arranque.

### Antes de empezar

- La convención System V: `RDI`, `RSI`, `RDX`, `RCX`, `R8`, `R9`, la respuesta en `RAX`.
- La pila alineada a 16 antes de cada `call`.
- La anatomía de un ejecutable ELF.

### Explicación

#### Qué es una biblioteca
Una **biblioteca** es un archivo lleno de funciones ya compiladas que usan muchos programas. La más usada de Linux es la **libc**, la biblioteca de C: vive en `libc.so.6` (`.so` es *shared object*, objeto compartido). Está en tu sistema, se carga una vez y la usan casi todos los programas a la vez.

| | Hasta ahora | Con la biblioteca |
|---|---|---|
| Mostrar un número | `imprimir_dec`, del grimorio | `printf("%d", n)` |
| Dónde está ese código | **adentro** de tu programa | **afuera**, en `libc.so.6` |
| Quién lo encuentra | fasm, al ensamblar | el **cargador**, al arrancar |

#### Un objeto: un programa con huecos
Hasta ahora fasm armaba el ejecutable entero. Para usar la libc arma un **objeto** (un archivo `.o`): código de verdad, pero con huecos donde van las direcciones que todavía no se saben.
```asm
format ELF64                    ; sin «executable»: un objeto

public main                     ; main se ve desde afuera
extrn printf                    ; printf existe, pero en otro lado

section '.text' executable      ; en un objeto las partes se llaman section
main:
```
- **`public main`** ofrece un nombre: el arranque de la libc busca `main` y la llama, igual que en C.
- **`extrn printf`** (de *external*, externo) pide un nombre: fasm deja el hueco y lo anota.

#### El enlazador
El **enlazador** (*linker*) junta los objetos, completa los huecos y escribe el ejecutable. Nosotros usamos **gcc**, que ya sabe dónde está la libc:
```
fasm2 main.asm main.o           (fasm arma el objeto)
gcc -no-pie main.o -o main      (gcc lo enlaza con la libc)
./main
```
**`-no-pie`** pide un programa que se carga siempre en la misma dirección. Sin eso, gcc arma uno que puede ir a cualquier lado (*PIE*, ejecutable independiente de la posición), y nuestro `call printf` simple no le sirve.

**En el tablero:** el comando se escribe arriba de todo, como comentario, y el tablero lo obedece:
```asm
; enlazar: gcc -no-pie
```
Para fasm es un comentario más, así que el mismo archivo sirve en tu compu.

#### `main` es una función más
- Entra con la pila **corrida 8**, como cualquiera: un `push rbp` la deja alineada.
- Termina con **`ret`**. En `EAX` va el código de salida: es el `return 0` de C.

#### `printf`: un texto con casilleros
El primer dato es el **formato**: un texto con lugares marcados con `%`. Los demás datos los llenan, en orden.
```asm
        lea     rdi, [formato]          ; 1.º: el formato
        mov     esi, 2026               ; 2.º: va en el primer %
        xor     eax, eax                ; AL = 0
        call    printf
...
formato db 'Es el %d', 10, 0            ; termina en 0
```

| Marca | Qué muestra |
|---|---|
| `%d` | un entero de 32 bits, con signo |
| `%ld` | un entero de 64 bits, con signo |
| `%u` | un entero de 32 bits, sin signo |
| `%X` | en hexadecimal; `%08X`, con 8 cifras y ceros adelante |
| `%c` | una letra |
| `%s` | un texto terminado en 0 (recibe la **dirección**) |
| `%5d`, `%-18s` | un ancho fijo: con `-`, pegado a la izquierda |
| `%%` | un signo `%` |

**¿Y ese `xor eax, eax`?** `printf` acepta una cantidad variable de datos. En esas funciones, Linux pide que **`AL` diga cuántos números con coma** van en unos registros especiales (los `XMM`, que vienen más adelante). Nosotros no mandamos ninguno: 0. Va siempre.

#### El cargador: quién llena el hueco de verdad
gcc tampoco sabe dónde va a estar `printf`: la libc se carga en un lugar distinto cada vez. Lo que hace es dejar preparado un trampolín.

1. Linux ve que el programa necesita bibliotecas y arranca primero a **`ld-linux`**, el **cargador dinámico**. Él pone la libc en la memoria.
2. Tu `call printf` salta a **`printf@plt`**, un trampolín de tres órdenes. La **PLT** (*Procedure Linkage Table*) tiene uno por función.
3. El trampolín salta a la dirección anotada en un casillero de la **GOT** (*Global Offset Table*, la tabla de direcciones).
4. La **primera vez**, ese casillero apunta al cargador: busca el nombre `printf` en la libc y **anota** la dirección. Desde la segunda, se salta derecho.

**Miralo en el tablero:** con *Paso a paso*, entrá en el primer `call printf` y abrí la pestaña **Bibliotecas**. Vas a ver el casillero pasar de «todavía no se buscó» a la dirección de la libc.

### Código de ejemplo

```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn strlen
extrn atoi

section '.text' executable
main:
        push    rbp
        lea     rdi, [f_hola]           ; printf(formato, 2026)
        mov     esi, 2026
        xor     eax, eax                ; AL = cuantos numeros con coma: ninguno
        call    printf

        lea     rdi, [nombre]           ; strlen(nombre): RAX = el largo
        call    strlen
        lea     rdi, [f_largo]          ; printf(formato, nombre, largo)
        lea     rsi, [nombre]
        mov     rdx, rax
        xor     eax, eax
        call    printf

        lea     rdi, [numero]           ; atoi("1234"): de texto a numero
        call    atoi
        lea     rdi, [f_doble]
        lea     esi, [rax + rax]        ; el doble
        xor     eax, eax
        call    printf

        lea     rdi, [f_formatos]       ; otros formatos: hexa, letra, negativo
        mov     esi, 48879
        mov     edx, 'N'
        mov     ecx, -15
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
f_hola      db 'Nova: hola desde la biblioteca de C, en %d', 10, 0
nombre      db 'Sinapsis', 0
f_largo     db '%s tiene %d letras', 10, 0
numero      db '1234', 0
f_doble     db 'atoi("1234") * 2 = %d', 10, 0
f_formatos  db 'En hexa: 0x%08X, la letra %c, %d grados', 10, 0

section '.note.GNU-stack'
```

### Salida esperada

```
Nova: hola desde la biblioteca de C, en 2026
Sinapsis tiene 8 letras
atoi("1234") * 2 = 2468
En hexa: 0x0000BEEF, la letra N, -15 grados
```

### ¿Para qué sirve?

Tu navegador, tus juegos y hasta Python están hechos así: un programa chico que le pide casi todo a bibliotecas. La ventaja es doble: no ocupan lugar repetido y, si se arregla un error en la libc, se arregla para **todos** los programas a la vez, sin volver a armarlos.

**Para hacerlo en tu compu (Linux):** hace falta gcc (`sudo apt install gcc`). Después, los tres renglones de arriba. Para espiar al cargador: `ldd ./main` (qué bibliotecas usa) y `LD_DEBUG=bindings ./main` (qué función busca y dónde la encuentra). **En Windows**, estos programas corren en WSL (`wsl --install` en PowerShell, y adentro lo mismo); la versión para Windows es el nodo que sigue.

La última línea, `section '.note.GNU-stack'`, está vacía a propósito: le avisa al enlazador que la pila de este programa no ejecuta código. Sin ella, gcc protesta.

### Errores habituales

**Esqueleto: falta el `extrn`.** fasm no sabe qué es `printf` y dice que no está definido.

**Liche: el nombre que nadie ofrece.** `extrn prinft` ensambla bien. El que se queja es el enlazador: *undefined reference to `prinft'*.

**Goblin: sin `-no-pie`.** *relocation R_X86_64_PC32 … can not be used when making a PIE object*.

**Ogro: terminar con `syscall`.** `printf` no escribe enseguida: junta el texto y lo manda de a mucho. Si el programa se va con el servicio 60, lo que quedó juntado **se pierde**. Salí de `main` con `ret`.

**Orco: `scanf` sin la dirección.** `scanf` tiene que **escribir** el número: necesita saber dónde, no cuánto vale.

### Prueba del sello

- ¿Qué diferencia hay entre un objeto y un ejecutable?
- ¿Para qué sirven `public main` y `extrn printf`?
- ¿Por qué va `xor eax, eax` antes de `printf`?
- ¿Qué pasa la primera vez que se llama a `printf`? ¿Y la segunda?
- ¿Por qué no conviene terminar con `syscall` un programa que usa `printf`?

### Micro-misión R03-N01-P1 · El nombre en el estante

```meta
lugar: La Biblioteca Flotante
personajes: Supernova, Sinapsis
carta: extrn | el nombre existe, pero en otro lado: fasm deja un hueco y lo completa el enlazador
recompensa: xp 20, oro 20
```

#### Escena
Nova dice «printf» en voz alta. Los estantes ni se mueven: todavía no avisó que ese nombre viene **de afuera**.

#### Gheco sugiere
fasm conoce los nombres que están en tu archivo. `printf` no está: vive en la libc. Para avisarle se usa **`extrn`** (*externo*), seguido del nombre exacto, en minúsculas.

Al revés, **`public main`** ofrece un nombre tuyo: el arranque de la libc busca una función llamada `main` y la llama.

Mirá también el primer renglón: `; enlazar: gcc -no-pie`. Ahí dice cómo se termina de armar el programa.

#### Desafío
Avisale a fasm que `printf` viene de afuera.

#### Pasos
1. Buscá `extrn ___`, arriba de todo.
2. Cambiá `___` por `printf`.
3. Tocá **Ejecutar**: la libc muestra el saludo.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn ___

section '.text' executable
main:
        push    rbp
        lea     rdi, [saludo]           ; 1er dato: el texto
        xor     eax, eax                ; AL = 0: ningun numero con coma
        call    printf

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
saludo  db 'La biblioteca me escucho.', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
La biblioteca me escucho.
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        lea     rdi, [saludo]           ; 1er dato: el texto
        xor     eax, eax                ; AL = 0: ningun numero con coma
        call    printf

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
saludo  db 'La biblioteca me escucho.', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Un libro se desprende de un estante lejanísimo, cruza la ciudad y se abre justo en la página. —Un nombre bien dicho —dice Sinapsis— es un puente entero.

#### Imagen
- Supernova en el borde de una plataforma, con la mano extendida; un libro abierto vuela hacia ella dejando una estela cian.
- Detrás, la ciudad de estantes flotantes en el vacío, con cientos de libros de luz.

### Micro-misión R03-N01-P2 · El comando de arriba

```meta
lugar: La Biblioteca Flotante
personajes: Supernova, Gheco
criatura: goblin
carta: -no-pie | el programa se carga siempre en la misma dirección: así anda un call printf simple
recompensa: xp 20, oro 20
```

#### Escena
El programa está perfecto. fasm lo arma sin una queja. Y en la ventanilla del enlazador le ponen un sello rojo: **RECHAZADO**.

#### Gheco sugiere
El error no está en el código: está en **cómo se lo enlaza**. gcc arma, si no le decís nada, un programa que puede ir a cualquier dirección (PIE), y para eso un `call printf` común no alcanza.

La opción es `-no-pie`: un guion, `no`, otro guion, `pie`.

#### Desafío
Agregale a gcc la opción que falta.

#### Pasos
1. Tocá **Ejecutar** y leé el error: lo dice `ld`, el enlazador.
2. En el primer renglón, escribí ` -no-pie` después de `gcc`.
3. Ejecutá de nuevo.

#### Código inicial
```asm
; enlazar: gcc
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        lea     rdi, [formato]
        mov     esi, 23
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
formato db 'Pasillo %d, por la izquierda.', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Pasillo 23, por la izquierda.
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        lea     rdi, [formato]
        mov     esi, 23
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
formato db 'Pasillo %d, por la izquierda.', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Sello verde. —¿O sea que fasm hizo bien su parte y gcc la suya? —pregunta Gheco. —Son dos —dice Nova—. Cuando algo falla, primero hay que ver **cuál** se quejó.

#### Imagen
- Una ventanilla de bronce con un sello rojo y otro verde; Supernova entrega un pergamino con tres renglones.
- Gheco se asoma al mostrador en puntas de pie.

### Micro-misión R03-N01-P3 · El molde del texto

```meta
lugar: La Biblioteca Flotante
personajes: Supernova, Sinapsis
carta: %s y %d | %s recibe la dirección de un texto; %d, un número de 32 bits
recompensa: xp 20, oro 20
```

#### Escena
El libro de `printf` tiene una página llena de moldes: frases con agujeros. Cada agujero tiene una forma distinta.

#### Gheco sugiere
Los datos llenan los `%` en orden: el 2.º dato (`RSI`) va en el primer `%` y el 3.º (`RDX`), en el segundo.

`RSI` tiene la dirección de un texto: le toca `%s` (*string*). `EDX` tiene un número: le toca `%d` (*decimal*).

#### Desafío
Completá el molde: primero un nombre, después un número.

#### Pasos
1. Buscá `formato db '___ tiene ___ luces', 10, 0`.
2. En el primer hueco va `%s`; en el segundo, `%d`.
3. Ejecutá y mirá que cada dato caiga en su lugar.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        lea     rdi, [formato]
        lea     rsi, [nombre]           ; va en el primer %
        mov     edx, 16                 ; va en el segundo
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
nombre  db 'Supernova', 0
formato db '___ tiene ___ luces', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Supernova tiene 16 luces
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        lea     rdi, [formato]
        lea     rsi, [nombre]           ; va en el primer %
        mov     edx, 16                 ; va en el segundo
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
nombre  db 'Supernova', 0
formato db '%s tiene %d luces', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
La frase se arma sola, como un rompecabezas. —¿Y si los pongo al revés? —pregunta Nova. —Toma el 16 como una **dirección** y va a leer ahí —dice Sinapsis—. Ya sabés quién vive en las direcciones malas.

#### Imagen
- Un molde de vidrio con forma de frase y dos huecos, uno redondo y otro cuadrado; Supernova encaja dos piezas de luz.

### Micro-misión R03-N01-P4 · Ocho cifras, una letra y dos enteros

```meta
lugar: La Biblioteca Flotante
personajes: Supernova, Gheco
carta: %08X | hexadecimal, con 8 cifras y ceros adelante
recompensa: xp 20, oro 20
```

#### Escena
En un estante alto hay una ficha con los datos de un libro. Está escrita en el idioma de las máquinas.

#### Gheco sugiere
- El código va en hexadecimal con **8 cifras** y ceros adelante: `%08X`.
- El estante es **una letra**: `%c`.
- La temperatura es un número que puede ser negativo: `%d`.

`mov edx, 'C'` pone en `EDX` el código de la letra C.

#### Desafío
Escribí el formato de la ficha.

#### Pasos
1. Buscá `0x___, estante ___, ___ grados`.
2. Completá, en orden: `%08X`, `%c` y `%d`.
3. Ejecutá: el código tiene que salir con ceros adelante.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        lea     rdi, [ficha]
        mov     esi, 48879              ; el codigo del libro
        mov     edx, 'C'                ; la letra del estante
        mov     ecx, -15                ; la temperatura
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
ficha   db 'Libro 0x___, estante ___, ___ grados', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Libro 0x0000BEEF, estante C, -15 grados
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        lea     rdi, [ficha]
        mov     esi, 48879              ; el codigo del libro
        mov     edx, 'C'                ; la letra del estante
        mov     ecx, -15                ; la temperatura
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
ficha   db 'Libro 0x%08X, estante %c, %d grados', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
—BEEF —lee Gheco, y se relame. —Es 48879 en hexadecimal —dice Nova. —Yo leo lo que leo.

#### Imagen
- Una ficha de biblioteca de luz con un código hexadecimal; Gheco, encaramado al estante, mira la palabra BEEF con cara de hambre.

### Micro-misión R03-N01-P5 · Lo que contesta una, lo usa otra

```meta
lugar: La Biblioteca Flotante
personajes: Supernova, Sinapsis
carta: strlen | RAX = cuántas letras tiene un texto terminado en 0
recompensa: xp 20, oro 20
```

#### Escena
Dos libros se pasan un papelito. Uno mide; el otro muestra. En el medio está Nova, con el papelito en la mano.

#### Gheco sugiere
`strlen` deja el largo en `RAX`. Para `printf` ese número es el **3.er dato**: va en `RDX`.

Cuidado con el orden: `xor eax, eax` borra `RAX`. Hay que guardar el largo **antes**.

Después de que ande, probá con **Paso a paso** y la pestaña **Bibliotecas**: vas a ver cómo se llenan los casilleros de `strlen` y de `printf`.

#### Desafío
Pasale a `printf` el largo que midió `strlen`.

#### Pasos
1. Buscá `mov     rdx, ___`.
2. El largo quedó en `rax`.
3. Ejecutá.
4. Con **Paso a paso**, entrá en el primer `call` y mirá la pestaña **Bibliotecas**.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn strlen

section '.text' executable
main:
        push    rbp
        lea     rdi, [palabra]
        call    strlen                  ; RAX = el largo

        lea     rdi, [formato]
        lea     rsi, [palabra]
        mov     rdx, ___                ; el 3er dato: antes de borrar RAX
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
palabra db 'constelacion', 0
formato db '%s: %d letras', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
constelacion: 12 letras
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn strlen

section '.text' executable
main:
        push    rbp
        lea     rdi, [palabra]
        call    strlen                  ; RAX = el largo

        lea     rdi, [formato]
        lea     rsi, [palabra]
        mov     rdx, rax                ; el 3er dato: antes de borrar RAX
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
palabra db 'constelacion', 0
formato db '%s: %d letras', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Doce letras. El casillero de `strlen` en la GOT, que hace un segundo estaba vacío, ahora tiene una dirección larguísima. —La próxima vez ya sabe el camino —dice Sinapsis.

#### Imagen
- Dos libros abiertos enfrentados, conectados por un hilo de luz que pasa por la mano de Supernova.
- Al costado, un tablero con casilleros: uno acaba de encenderse.

### Micro-misión R03-N01-P6 · Las letras que no salieron

```meta
lugar: La Biblioteca Flotante
personajes: Supernova, Gheco
criatura: ogre
carta: el buffer | printf junta el texto y lo escribe de a mucho; se vacía con un Enter o al volver de main
recompensa: xp 20, oro 20
```

#### Escena
El programa corre, termina bien, código 0. Y en la consola no hay **nada**. Ni una letra.

#### Gheco sugiere
`printf` es ahorrativa: guarda el texto en una bandeja (un *buffer*) y lo manda todo junto, cuando hay un Enter o cuando el programa termina **como corresponde**.

Este programa termina con el servicio 60: se va por la ventana, sin avisarle a la libc. La bandeja se tira, llena.

La salida correcta de `main` es `ret`.

#### Desafío
Hacé que el programa salga por la puerta.

#### Pasos
1. Ejecutá: no se ve nada.
2. Al final, borrá `mov     eax, 60`, `xor     edi, edi` y `syscall`.
3. En su lugar escribí `xor     eax, eax`, `pop     rbp` y `ret`.
4. Ejecutá de nuevo: ahora sí.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        lea     rdi, [aviso]
        xor     eax, eax
        call    printf                  ; sin Enter al final: queda en la bandeja

        mov     eax, 60                 ; exit(0), directo al sistema
        xor     edi, edi
        syscall

section '.data' writeable
aviso   db 'Ultimo aviso: la biblioteca cierra.', 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Ultimo aviso: la biblioteca cierra.
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        lea     rdi, [aviso]
        xor     eax, eax
        call    printf                  ; sin Enter al final: queda en la bandeja

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
aviso   db 'Ultimo aviso: la biblioteca cierra.', 0

section '.note.GNU-stack'
```

#### Al superarla
El aviso aparece entero. —¿Y todas las veces que salí con `syscall`? —pregunta Nova. —Escribías con `write`, que no guarda nada. Cada cosa con su puerta.

#### Imagen
- Una bandeja llena de letras luminosas a punto de caer al vacío; Supernova la agarra justo a tiempo.
- Al fondo, una puerta abierta con un cartel que dice RET.

### Micro-misión R03-N01-P7 · Dónde lo dejo

```meta
lugar: La Biblioteca Flotante
personajes: Supernova, Sinapsis
criatura: orc
carta: scanf | lee del teclado y escribe el número donde le digas: quiere una dirección
recompensa: xp 20, oro 20
```

#### Escena
El libro de `scanf` sabe escuchar. Nova le habla, él anota… y pregunta: «¿**Dónde** lo dejo?».

#### Gheco sugiere
`scanf` es `printf` al revés: lee un renglón y separa los datos según el formato. Como tiene que **guardar** lo que leyó, pide la **dirección** de la variable, no su valor.

`lea rsi, [n]` da la dirección. `mov esi, [n]` daría lo que hay adentro (0), y `scanf` escribiría en la dirección 0: el Orco.

Además contesta en `EAX` **cuántos datos pudo leer**.

#### Desafío
Pasale a `scanf` la dirección de `n`.

#### Pasos
1. Buscá `mov     esi, [n]`, antes del `call    scanf`.
2. Cambialo por `lea     rsi, [n]`.
3. Ejecutá: con el 37, el cuadrado es 1369.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn scanf

section '.text' executable
main:
        push    rbp
        lea     rdi, [f_leer]
        mov     esi, [n]                ; donde dejar el numero
        xor     eax, eax
        call    scanf                   ; EAX = cuantos datos leyo

        mov     edx, [n]
        imul    edx, edx                ; el cuadrado
        lea     rdi, [f_cuadrado]
        mov     esi, [n]
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
f_leer      db '%d', 0
f_cuadrado  db 'El cuadrado de %d es %d', 10, 0
n           dd 0                    ; %d guarda 4 bytes

section '.note.GNU-stack'
```

#### Entrada
```
37
```

#### Salida esperada
```
El cuadrado de 37 es 1369
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn scanf

section '.text' executable
main:
        push    rbp
        lea     rdi, [f_leer]
        lea     rsi, [n]                ; donde dejar el numero
        xor     eax, eax
        call    scanf                   ; EAX = cuantos datos leyo

        mov     edx, [n]
        imul    edx, edx                ; el cuadrado
        lea     rdi, [f_cuadrado]
        mov     esi, [n]
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
f_leer      db '%d', 0
f_cuadrado  db 'El cuadrado de %d es %d', 10, 0
n           dd 0                    ; %d guarda 4 bytes

section '.note.GNU-stack'
```

#### Al superarla
El libro anota el 37 en el casillero justo. —En C se escribe `&n` —dice Sinapsis—. Ese dibujito que tanta gente olvida es un `lea`.

#### Imagen
- Un libro con oídos de luz escucha a Supernova y escribe un número en una caja con una flecha que la señala.

### Micro-misión R03-N01-P8 · Cuando contestan cualquier cosa

```meta
lugar: La Biblioteca Flotante
personajes: Supernova, Gheco
carta: el valor de vuelta | scanf devuelve cuántos datos leyó: si no es lo que esperabas, no uses la variable
recompensa: xp 20, oro 20
```

#### Escena
—Decime un número —dice el libro. —Hola —dice Gheco.

#### Gheco sugiere
`scanf("%d")` con `hola` no puede leer ningún número: devuelve **0** y deja `n` como estaba.

Si leyó uno, devuelve **1**. Entonces: comparar `EAX` con 1 y, si no es igual, saltar a `.mal`.

#### Desafío
Revisá lo que contestó `scanf` antes de usar el número.

#### Pasos
1. Buscá `cmp     eax, ___`.
2. Escribí `1`: los datos que tendría que haber leído.
3. Completá el salto: si **no** es igual, `jne     .mal`.
4. Ejecutá con `hola`.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn scanf

section '.text' executable
main:
        push    rbp
        lea     rdi, [f_leer]
        lea     rsi, [n]
        xor     eax, eax
        call    scanf
        cmp     eax, ___                  ; leyo un dato?
        ___     .mal

        lea     rdi, [f_bien]
        mov     esi, [n]
        xor     eax, eax
        call    printf
        jmp     .listo
.mal:
        lea     rdi, [f_mal]
        xor     eax, eax
        call    printf
.listo:

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
f_leer  db '%d', 0
f_bien  db 'Anoto el %d', 10, 0
f_mal   db 'Eso no es un numero.', 10, 0
n       dd 0

section '.note.GNU-stack'
```

#### Entrada
```
hola
```

#### Salida esperada
```
Eso no es un numero.
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn scanf

section '.text' executable
main:
        push    rbp
        lea     rdi, [f_leer]
        lea     rsi, [n]
        xor     eax, eax
        call    scanf
        cmp     eax, 1                  ; leyo un dato?
        jne     .mal

        lea     rdi, [f_bien]
        mov     esi, [n]
        xor     eax, eax
        call    printf
        jmp     .listo
.mal:
        lea     rdi, [f_mal]
        xor     eax, eax
        call    printf
.listo:

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
f_leer  db '%d', 0
f_bien  db 'Anoto el %d', 10, 0
f_mal   db 'Eso no es un numero.', 10, 0
n       dd 0

section '.note.GNU-stack'
```

#### Al superarla
—Eso no es un número —dice el libro. —Es un saludo —dice Gheco, ofendido.

#### Imagen
- Gheco saluda con la pata a un libro abierto que muestra un signo de pregunta; Supernova se tapa la risa.

### Micro-misión R03-N01-P9 · El inventario en columnas

```meta
lugar: La Biblioteca Flotante
personajes: Supernova, Sinapsis
carta: %-18s %5d | ancho fijo: el texto a la izquierda en 18 lugares, el número a la derecha en 5
recompensa: xp 20, oro 20
```

#### Escena
El inventario del bolso de Nova está todo corrido. Nadie puede leer esa lista.

#### Gheco sugiere
Un número en el medio del `%` es el **ancho**. `%5d` ocupa 5 lugares y pega el número a la derecha; `%-18s`, con el signo menos, ocupa 18 y pega el texto a la izquierda.

Mirá los registros: `RBX`, `R12` y `R13` sobreviven a cada `call printf`. Por eso llevan el índice y las dos tablas. Son tres `push`: 8 + 24 = 32, la pila queda alineada.

#### Desafío
Mostrá la tabla con las columnas derechas.

#### Pasos
1. Buscá `f_fila    db '%s %d', 10, 0`.
2. Cambialo por `%-18s %5d`.
3. Ejecutá: los nombres a la izquierda, las cantidades a la derecha.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     rdi, [f_titulo]
        xor     eax, eax
        call    printf
        lea     r12, [punteros]
        lea     r13, [cantidades]
        xor     ebx, ebx                ; el renglon
.fila:
        lea     rdi, [f_fila]
        mov     rsi, [r12 + rbx*8]      ; la direccion del nombre
        mov     rdx, [r13 + rbx*8]      ; la cantidad
        xor     eax, eax
        call    printf
        inc     ebx
        cmp     ebx, CANTIDAD
        jb      .fila

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
f_titulo    db 'Objeto              Cant.', 10, 0
f_fila      db '%s %d', 10, 0
punteros    dq n1, n2, n3, n4
CANTIDAD    = ($ - punteros) / 8
cantidades  dq 1, 2, 12, 3
n1          db 'espada de luz', 0
n2          db 'escudo de fotones', 0
n3          db 'pocion de energia', 0
n4          db 'llave del anillo', 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Objeto              Cant.
espada de luz          1
escudo de fotones      2
pocion de energia     12
llave del anillo       3
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     rdi, [f_titulo]
        xor     eax, eax
        call    printf
        lea     r12, [punteros]
        lea     r13, [cantidades]
        xor     ebx, ebx                ; el renglon
.fila:
        lea     rdi, [f_fila]
        mov     rsi, [r12 + rbx*8]      ; la direccion del nombre
        mov     rdx, [r13 + rbx*8]      ; la cantidad
        xor     eax, eax
        call    printf
        inc     ebx
        cmp     ebx, CANTIDAD
        jb      .fila

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
f_titulo    db 'Objeto              Cant.', 10, 0
f_fila      db '%-18s %5d', 10, 0
punteros    dq n1, n2, n3, n4
CANTIDAD    = ($ - punteros) / 8
cantidades  dq 1, 2, 12, 3
n1          db 'espada de luz', 0
n2          db 'escudo de fotones', 0
n3          db 'pocion de energia', 0
n4          db 'llave del anillo', 0

section '.note.GNU-stack'
```

#### Al superarla
Las columnas se acomodan como soldaditos. —Esto a mano nos llevó una tarde —dice Nova, mirando la única línea que cambió.

#### Imagen
- Un pergamino de luz con una tabla perfectamente alineada; alrededor flotan una espada, un escudo, pociones y una llave.

### Micro-misión R03-N01-P10 · La factura del Gremio

```meta
lugar: La Biblioteca Flotante
personajes: Supernova, Gheco
carta: %d.%02d | centavos a pesos: se divide por 100, y el resto va con dos cifras y un cero adelante
recompensa: xp 25, oro 25
```

#### Escena
El Gremio manda su lista de precios. En centavos, porque no confía en los números con coma. Y quiere la factura en pesos.

#### Gheco sugiere
79950 centavos son 799 pesos con 50: `div` por 100 deja los **pesos** en `EAX` y los **centavos** en `EDX`.

Los centavos necesitan siempre dos cifras: 5 se escribe `05`. Eso es `%02d`.

`mostrar` es una función tuya: entra con la pila corrida 8, así que también hace su `push rbp`.

#### Desafío
Mostrá los precios y el total con dos decimales.

#### Pasos
1. En `f_total`, cambiá `%d.%d` por `%d.%02d`.
2. Hacé lo mismo en `f_item`.
3. En `mostrar`, antes del `div`, poné `EDX` en 0: `xor     edx, edx`.
4. Ejecutá: el tercer precio es 25.05.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     r12, [precios]
        xor     ebx, ebx                ; el renglon
        xor     r13d, r13d              ; el total, en centavos
.item:
        mov     eax, [r12 + rbx*4]
        add     r13d, eax
        lea     rdi, [f_item]
        call    mostrar
        inc     ebx
        cmp     ebx, CANTIDAD
        jb      .item

        mov     eax, r13d
        lea     rdi, [f_total]
        call    mostrar

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

; mostrar(RDI = formato, EAX = centavos)
mostrar:
        push    rbp                     ; entra corrida 8: la alinea
        ; (falta poner EDX en 0)
        mov     ecx, 100
        div     ecx                     ; EAX = pesos, EDX = centavos
        mov     esi, eax
        xor     eax, eax
        call    printf                  ; printf(formato, pesos, centavos)
        pop     rbp
        ret

section '.data' writeable
precios     dd 150000, 79950, 2505, 12000       ; en centavos
CANTIDAD    = ($ - precios) / 4
f_item      db 'Precio: %d.%d', 10, 0
f_total     db 'Total:  %d.%d', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Precio: 1500.00
Precio: 799.50
Precio: 25.05
Precio: 120.00
Total:  2444.55
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     r12, [precios]
        xor     ebx, ebx                ; el renglon
        xor     r13d, r13d              ; el total, en centavos
.item:
        mov     eax, [r12 + rbx*4]
        add     r13d, eax
        lea     rdi, [f_item]
        call    mostrar
        inc     ebx
        cmp     ebx, CANTIDAD
        jb      .item

        mov     eax, r13d
        lea     rdi, [f_total]
        call    mostrar

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

; mostrar(RDI = formato, EAX = centavos)
mostrar:
        push    rbp                     ; entra corrida 8: la alinea
        xor     edx, edx                ; EDX:EAX, la mitad de arriba en 0
        mov     ecx, 100
        div     ecx                     ; EAX = pesos, EDX = centavos
        mov     esi, eax
        xor     eax, eax
        call    printf                  ; printf(formato, pesos, centavos)
        pop     rbp
        ret

section '.data' writeable
precios     dd 150000, 79950, 2505, 12000       ; en centavos
CANTIDAD    = ($ - precios) / 4
f_item      db 'Precio: %d.%02d', 10, 0
f_total     db 'Total:  %d.%02d', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Veinticinco con cero cinco. El Gremio paga sin discutir, que es su forma de decir que está bien. El libro de la libc cierra las tapas y se acomoda en el hombro libre de Nova, como un halcón.

#### Imagen
- Una factura de luz con cuatro precios y un total; un libro azul, cerrado, apoyado en el hombro de Supernova como un halcón.
- Gheco, en el otro hombro, lo mira con celos.

## R03-N02 · MSVCRT: la misma ciudad, del lado de Windows

```meta
tipo: tema
criatura: goblin
padre: R03-N01
precio: 0
temas: maq.bibliotecas
usa: maq.convenciones, maq.ejecutables, prog.salida, prog.entrada
```

### Crónica

La ciudad de estantes tiene dos orillas. Del otro lado, los libros son los mismos, pero el cartel dice otra cosa: **MSVCRT.DLL**.

—`printf` también está acá —dice Sinapsis—. Con el mismo nombre y el mismo formato. Lo que cambia es **quién abre el libro**.

En la orilla de Linux, cada libro se abría la primera vez que alguien lo pedía. Acá hay un empleado muy serio que llega antes que todos, con una lista, y abre **todos** los libros de la lista antes de que suene el timbre.

—¿Y si falta uno? —pregunta Gheco.

—No suena el timbre —dice Sinapsis.

### Objetivos

Usar la biblioteca de C de Windows (`MSVCRT.DLL`) con `invoke`, y entender la **tabla de importaciones**: la lista de
nombres que Windows completa antes de que tu programa arranque.

### Antes de empezar

- `invoke`, `frame` y la sombra: la convención Microsoft x64.
- `library` e `import`, de la Clase 0.
- El nodo anterior: `printf`, `scanf` y el cargador de Linux.

### Explicación

#### Sin enlazador
En Windows, fasm arma el `.exe` **entero**, también la lista de lo que se pide. No hace falta gcc:
```asm
section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', \
                exit,   'exit'
```
- **`library`** le pone un nombre corto (`msvcrt`) al archivo `MSVCRT.DLL`.
- **`import`** dice qué funciones se piden: primero cómo la vas a llamar vos y después, entre comillas, **su nombre exacto en la DLL**.

#### La IAT: la tabla que se llena sola
`printf`, en tu programa, es una **variable de 8 bytes**: un casillero de la **IAT** (*Import Address Table*, la tabla de direcciones importadas). Al cargar el `.exe`, Windows:
1. abre cada DLL de la lista;
2. busca cada nombre en ella;
3. escribe la dirección en el casillero.

Recién ahí arranca `inicio`. Por eso se llama con corchetes: `call [printf]` es «saltá a la dirección que está **guardada** en el casillero». `invoke printf, …` hace justo eso, después de poner los datos en su lugar.

| | Linux | Windows |
|---|---|---|
| La lista de nombres | la arma gcc | la arma fasm (`import`) |
| Los casilleros | la **GOT** | la **IAT** |
| Cuándo se llenan | la primera vez que se llama (*lazy*, perezoso) | **todos antes de arrancar** |
| Si falta un nombre | falla cuando se lo llama | **el programa no arranca** |

**Miralo en el tablero:** pestaña **Bibliotecas**. Los casilleros están llenos desde la primera orden.

#### `exit`, no `ExitProcess`
`exit` es la salida de la biblioteca de C: vacía la bandeja de `printf` y después llama a `ExitProcess`. Si usás `printf`, salí con `exit`.

#### Dos trampas de `invoke`
**Las comillas.** Para `invoke`, algo entre comillas es siempre **un texto**: lo guarda en la memoria y pasa su **dirección**. `invoke printf, f, 'N'` no pasa la letra: pasa una dirección. Las letras van por su número: `LETRA_N = 78`.

**El orden.** `invoke` llena los registros de izquierda a derecha: primero `RCX`, con el formato. Si un dato tuyo estaba en `RCX`, ya lo pisó. Pasá los datos en registros que la convención no usa para eso: `RBX`, `R10`, `R11`.

### Código de ejemplo

```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  printf, f_hola, 2026
        invoke  strlen, nombre          ; RAX = el largo
        invoke  printf, f_largo, nombre, rax
        invoke  atoi, numero            ; EAX = 1234
        lea     edx, [rax + rax]
        invoke  printf, f_doble, rdx
        invoke  printf, f_formatos, 48879, LETRA_N, -15

        invoke  exit, 0
        endf

section '.data' data readable writeable
LETRA_N     = 78                        ; el codigo de la N
f_hola      db 'Nova: hola desde la biblioteca de C, en %d', 10, 0
nombre      db 'Sinapsis', 0
f_largo     db '%s tiene %d letras', 10, 0
numero      db '1234', 0
f_doble     db 'atoi("1234") * 2 = %d', 10, 0
f_formatos  db 'En hexa: 0x%08X, la letra %c, %d grados', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', \
                strlen, 'strlen', \
                atoi, 'atoi', \
                exit, 'exit'
```

### Salida esperada

```
Nova: hola desde la biblioteca de C, en 2026
Sinapsis tiene 8 letras
atoi("1234") * 2 = 2468
En hexa: 0x0000BEEF, la letra N, -15 grados
```

### ¿Para qué sirve?

La tabla de importaciones es lo primero que mira un antivirus: dice, sin ejecutar nada, qué le va a pedir un programa a Windows. También es lo que aprovechan los programas que graban la pantalla o muestran los cuadros por segundo arriba de un juego: cambian un casillero y la llamada pasa primero por ellos. Más adelante lo vas a hacer vos.

**En tu compu (Windows):** `fasm2 main.asm main.exe` y `main.exe`. `MSVCRT.DLL` viene con Windows. Para ver la tabla, `objdump -p main.exe` (viene con MSYS2) o la pestaña *Symbols* de x64dbg. **En Linux**, el mismo `.exe` corre con `wine main.exe`.

### Errores habituales

**Liche: un nombre mal escrito en el `import`.** fasm no puede saber qué trae la DLL: ensambla sin quejas. Windows no arranca el programa: *No se encontró el punto de entrada del procedimiento…*

**Goblin: la letra entre comillas.** `%c` muestra cualquier cosa: es un pedazo de una dirección.

**Ogro: pasarle `RCX` o `RDX` a `invoke`.** El dato se pisa antes de llegar.

**Slime: olvidarse la `\`.** Un `import` de varios renglones necesita la barra al final de cada uno, menos del último.

### Prueba del sello

- ¿Qué hay en el casillero `[printf]` cuando arranca `inicio`?
- ¿Cuándo se llena la GOT de Linux? ¿Y la IAT de Windows?
- ¿Por qué `invoke printf, f, 'N'` no muestra una N?
- ¿Qué pasa si el nombre del `import` está mal escrito?
- ¿Qué diferencia hay entre `exit` y `ExitProcess`?

### Micro-misión R03-N02-P1 · El cartel del otro lado

```meta
lugar: La orilla de Windows
personajes: Supernova, Sinapsis
carta: MSVCRT.DLL | la biblioteca de C de Windows: printf, strlen, atoi, exit…
recompensa: xp 20, oro 20
```

#### Escena
El empleado de la orilla tiene la lista en la mano y las cejas levantadas. Falta un dato: ¿en qué edificio están esos libros?

#### Gheco sugiere
`library` recibe un nombre corto, para usar en tu archivo, y el **nombre del archivo** de la DLL, entre comillas.

La biblioteca de C de Windows se llama `MSVCRT.DLL` (*Microsoft Visual C Run-Time*).

#### Desafío
Decile a Windows de qué DLL salen `printf` y `exit`.

#### Pasos
1. Buscá `library msvcrt, '___'`.
2. Escribí `MSVCRT.DLL` entre las comillas.
3. Ejecutá.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  printf, saludo

        invoke  exit, 0
        endf

section '.data' data readable writeable
saludo  db 'La otra orilla tambien me escucha.', 10, 0

section '.idata' import data readable
library msvcrt, '___'
import  msvcrt, printf, 'printf', \
                exit, 'exit'
```

#### Salida esperada
```
La otra orilla tambien me escucha.
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  printf, saludo

        invoke  exit, 0
        endf

section '.data' data readable writeable
saludo  db 'La otra orilla tambien me escucha.', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', \
                exit, 'exit'
```

#### Al superarla
El empleado tilda la lista, abre dos libros y toca el timbre. Recién entonces arranca `inicio`.

#### Imagen
- Un empleado de biblioteca hecho de placas de luz azul, muy serio, con una lista larguísima y un timbre de bronce.
- Supernova le señala un edificio flotante con un cartel luminoso.

### Micro-misión R03-N02-P2 · El que no está en la lista

```meta
lugar: La orilla de Windows
personajes: Supernova, Gheco
criatura: skeleton
carta: import | tu nombre, y entre comillas el nombre exacto de la DLL
recompensa: xp 20, oro 20
```

#### Escena
El timbre no suena. El empleado mira la lista, mira el estante, mira a Nova. «Este libro», dice, «no existe».

#### Gheco sugiere
El error es del **cargador**, no de fasm: el programa se armó bien y no llegó a arrancar.

Leé el nombre que dice el mensaje, letra por letra, y buscalo en el `import`. El que vale es el que va **entre comillas**. Las mayúsculas también cuentan.

#### Desafío
Corregí el nombre que la DLL no tiene.

#### Pasos
1. Ejecutá y leé qué nombre no encuentra.
2. En el `import`, buscá `'prinft'`.
3. Escribilo bien: `'printf'`.
4. Ejecutá de nuevo.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  printf, aviso, 7

        invoke  exit, 0
        endf

section '.data' data readable writeable
aviso   db 'Suena el timbre. Hay %d lectores esperando.', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'prinft', \
                exit, 'exit'
```

#### Salida esperada
```
Suena el timbre. Hay 7 lectores esperando.
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  printf, aviso, 7

        invoke  exit, 0
        endf

section '.data' data readable writeable
aviso   db 'Suena el timbre. Hay %d lectores esperando.', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', \
                exit, 'exit'
```

#### Al superarla
¡Ding! —Prefiero que no arranque —dice Nova— a que arranque y se caiga en la mitad. —Esa es la idea —dice Sinapsis.

#### Imagen
- El empleado serio señala un hueco vacío en el estante con una etiqueta mal escrita; Gheco la lee con una lupa.

### Micro-misión R03-N02-P3 · La letra que era una dirección

```meta
lugar: La orilla de Windows
personajes: Supernova, Sinapsis
criatura: goblin
carta: 'N' en invoke | es un texto: pasa su dirección. Una letra va por su número
recompensa: xp 20, oro 20
```

#### Escena
El cartel tiene que decir «Sala N». Dice «Sala» y una letra cualquiera, que encima no tiene nada que ver.

#### Gheco sugiere
`invoke` trata todo lo que va entre comillas como un texto: lo guarda en algún lado y manda la dirección. `%c` muestra el último byte de esa dirección: una letra al azar.

Abajo hay una constante: `LETRA_N = 78`. Ese es el código de la N.

#### Desafío
Pasale a `printf` la letra, no un texto.

#### Pasos
1. Buscá `invoke  printf, cartel, 'N', 3`.
2. Cambiá `'N'` por `LETRA_N`.
3. Ejecutá.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  printf, cartel, 'N', 3

        invoke  exit, 0
        endf

section '.data' data readable writeable
LETRA_N = 78                            ; el codigo de la N
cartel  db 'Sala %c, piso %d', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', \
                exit, 'exit'
```

#### Salida esperada
```
Sala N, piso 3
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  printf, cartel, LETRA_N, 3

        invoke  exit, 0
        endf

section '.data' data readable writeable
LETRA_N = 78                            ; el codigo de la N
cartel  db 'Sala %c, piso %d', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', \
                exit, 'exit'
```

#### Al superarla
—Comillas para los textos, números para las letras —anota Nova—. —Solo en `invoke` —aclara Sinapsis—. En `mov edx, 'N'` sigue siendo la letra.

#### Imagen
- Un cartel luminoso que dice «Sala N, piso 3»; debajo, apagada, la versión equivocada con una letra rara.

### Micro-misión R03-N02-P4 · El dato que pisaron al pasar

```meta
lugar: La orilla de Windows
personajes: Supernova, Gheco
criatura: ogre
carta: invoke y RCX | invoke carga RCX primero: no le pases datos en RCX, RDX, R8 ni R9
recompensa: xp 20, oro 20
```

#### Escena
Nova cuenta tres libros. Pone el número en `RCX` y llama a `printf`. El cartel dice que hay cuatro millones.

#### Gheco sugiere
`invoke printf, cartel, rcx` hace, en orden:
```asm
        lea     rcx, [cartel]           ; RCX = el formato: adios a tu numero
        mov     rdx, rcx                ; y RDX = la direccion del formato
```
Tu dato tiene que esperar en un registro que nadie use para pasar cosas, como `RBX`.

#### Desafío
Llevá la cuenta en un registro que `invoke` no pise.

#### Pasos
1. Buscá `mov     ecx, 3` y cambialo por `mov     ebx, 3`.
2. En el `invoke`, cambiá `rcx` por `rbx`.
3. Ejecutá.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        mov     ecx, 3                  ; cuantos libros
        invoke  printf, cartel, rcx

        invoke  exit, 0
        endf

section '.data' data readable writeable
cartel  db 'Hay %d libros en el mostrador.', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', \
                exit, 'exit'
```

#### Salida esperada
```
Hay 3 libros en el mostrador.
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        mov     ebx, 3                  ; cuantos libros
        invoke  printf, cartel, rbx

        invoke  exit, 0
        endf

section '.data' data readable writeable
cartel  db 'Hay %d libros en el mostrador.', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', \
                exit, 'exit'
```

#### Al superarla
Tres. —Cuatro millones era la dirección del cartel —dice Nova—. Ya me está empezando a resultar conocido ese número.

#### Imagen
- Una cinta transportadora con cuatro casilleros numerados; una caja enorme aplasta a un paquetito que decía «3».
- Gheco rescata el paquetito y lo pasa a otro casillero.

### Micro-misión R03-N02-P5 · Mirar adentro del casillero

```meta
lugar: La orilla de Windows
personajes: Supernova, Sinapsis
carta: la IAT | [printf] es una variable de 8 bytes con la dirección de la función
recompensa: xp 20, oro 20
```

#### Escena
—Si el casillero es una variable —dice Nova—, entonces la puedo **leer**. Como cualquiera.

#### Gheco sugiere
`mov rbx, [printf]`, con corchetes, copia la dirección que anotó Windows. Con esa dirección se puede llamar: `call rbx`.

Sin `invoke`, los datos los ponés vos: el formato en `RCX` y el número en `EDX`. La sombra ya está: la reserva el `sub rsp, 40`.

#### Desafío
Copiá la dirección de `printf` y llamala desde un registro.

#### Pasos
1. Buscá `mov     rbx, ___`.
2. Escribí `[printf]`, con corchetes: lo que hay **adentro** del casillero.
3. Ejecutá.
4. Abrí la pestaña **Bibliotecas** y compará la dirección con la de `RBX`.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40
        mov     rbx, ___           ; lo que anoto Windows
        lea     rcx, [formato]
        mov     edx, 2
        call    rbx
        lea     rcx, [formato]
        mov     edx, 3
        call    rbx

        xor     ecx, ecx
        call    [exit]

section '.data' data readable writeable
formato db 'Llamada directa numero %d', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', \
                exit, 'exit'
```

#### Salida esperada
```
Llamada directa numero 2
Llamada directa numero 3
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 40
        mov     rbx, [printf]           ; lo que anoto Windows
        lea     rcx, [formato]
        mov     edx, 2
        call    rbx
        lea     rcx, [formato]
        mov     edx, 3
        call    rbx

        xor     ecx, ecx
        call    [exit]

section '.data' data readable writeable
formato db 'Llamada directa numero %d', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', \
                exit, 'exit'
```

#### Al superarla
—O sea que `call [printf]` es leer un papelito y caminar hasta ahí. —Y si alguien **cambia** el papelito… —dice Sinapsis, y no termina la frase.

#### Imagen
- Un casillero abierto con un papelito que tiene una dirección larguísima; Supernova lo copia en la palma de la mano.
- Una sombra con capucha observa desde lejos.

### Micro-misión R03-N02-P6 · El mostrador de los curiosos

```meta
lugar: La orilla de Windows
personajes: Supernova, Gheco
carta: invoke scanf, f, n | en invoke, n a secas ya es la dirección; [n] es lo que hay adentro
recompensa: xp 20, oro 20
```

#### Escena
En el mostrador hay un cartel: «Diga un número y le decimos su cubo». Gheco va por la tercera vuelta.

#### Gheco sugiere
En `invoke`, el nombre de una variable **sin corchetes** es su dirección: justo lo que quiere `scanf`. Con corchetes, `[n]`, es su valor.

Para llamar a `scanf`: `n`. Para mostrarlo: `[n]`.

#### Desafío
Leé un número y mostrá su cubo.

#### Pasos
1. Buscá `invoke  scanf, f_leer, ___` y completá con `n`.
2. Buscá `invoke  printf, f_cubo, ___, rbx` y completá con `[n]`.
3. Ejecutá: con 5, el cubo es 125.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  scanf, f_leer, ___      ; la direccion
        mov     ebx, [n]
        imul    ebx, [n]
        imul    ebx, [n]                ; el cubo
        invoke  printf, f_cubo, ___, rbx

        invoke  exit, 0
        endf

section '.data' data readable writeable
f_leer  db '%d', 0
f_cubo  db 'El cubo de %d es %d', 10, 0
n       dd 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', \
                scanf, 'scanf', \
                exit, 'exit'
```

#### Entrada
```
5
```

#### Salida esperada
```
El cubo de 5 es 125
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  scanf, f_leer, n        ; la direccion
        mov     ebx, [n]
        imul    ebx, [n]
        imul    ebx, [n]                ; el cubo
        invoke  printf, f_cubo, [n], rbx

        invoke  exit, 0
        endf

section '.data' data readable writeable
f_leer  db '%d', 0
f_cubo  db 'El cubo de %d es %d', 10, 0
n       dd 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', \
                scanf, 'scanf', \
                exit, 'exit'
```

#### Al superarla
—Ciento veinticinco —dice Gheco—. Ahora el de «hola». —Ya sabemos cómo termina eso —dice Nova.

#### Imagen
- Un mostrador de feria con un cartel de luz; Gheco, subido a un banquito, muestra cinco dedos.

### Micro-misión R03-N02-P7 · Dos edificios, una lista

```meta
lugar: La orilla de Windows
personajes: Supernova, Sinapsis
carta: varias DLL | una library con cada archivo y un import por DLL
recompensa: xp 20, oro 20
```

#### Escena
El empleado trae **dos** listas. Nova necesita algo de la biblioteca de C y algo del sistema, en el mismo programa.

#### Gheco sugiere
`library` acepta varias DLL, separadas por comas. Después va **un `import` por cada una**.

`GetCurrentProcessId`, de KERNEL32, devuelve el número que Windows le puso a tu programa. Ese número cambia siempre, así que acá solo comprobamos que no sea 0.

#### Desafío
Pedile `GetCurrentProcessId` a KERNEL32.

#### Pasos
1. Buscá `import  kernel32, GetCurrentProcessId, '___'`.
2. Escribí `GetCurrentProcessId` entre las comillas.
3. Buscá `invoke  ___`, al principio, y completá con `GetCurrentProcessId`.
4. Ejecutá.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  ___                     ; EAX = el numero de este programa
        lea     rbx, [sin_numero]
        test    eax, eax
        jz      .mostrar
        lea     rbx, [con_numero]
.mostrar:
        invoke  printf, rbx

        invoke  exit, 0
        endf

section '.data' data readable writeable
con_numero  db 'Windows me puso un numero.', 10, 0
sin_numero  db 'Windows no me conoce.', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL', \
        kernel32, 'KERNEL32.DLL'
import  msvcrt, printf, 'printf', \
                exit, 'exit'
import  kernel32, GetCurrentProcessId, '___'
```

#### Salida esperada
```
Windows me puso un numero.
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetCurrentProcessId     ; EAX = el numero de este programa
        lea     rbx, [sin_numero]
        test    eax, eax
        jz      .mostrar
        lea     rbx, [con_numero]
.mostrar:
        invoke  printf, rbx

        invoke  exit, 0
        endf

section '.data' data readable writeable
con_numero  db 'Windows me puso un numero.', 10, 0
sin_numero  db 'Windows no me conoce.', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL', \
        kernel32, 'KERNEL32.DLL'
import  msvcrt, printf, 'printf', \
                exit, 'exit'
import  kernel32, GetCurrentProcessId, 'GetCurrentProcessId'
```

#### Al superarla
—Un número para cada programa que corre —dice Sinapsis—. Se llama **proceso**. Vas a conocer a varios.

#### Imagen
- Dos edificios flotantes unidos por un puente; el empleado sostiene una lista en cada mano.
- En el guantelete de Supernova aparece un número de identificación.

### Micro-misión R03-N02-P8 · La factura, versión Windows

```meta
lugar: La orilla de Windows
personajes: Supernova, Gheco
carta: dividir y mostrar | R10 y R11 sirven de paso hasta el invoke: no llevan datos de la convención
recompensa: xp 25, oro 25
```

#### Escena
El Gremio también tiene oficina en esta orilla. Quiere **la misma** factura, hasta el último centavo.

#### Gheco sugiere
`div ecx` deja los pesos en `EAX` y los centavos en `EDX`. Pero `invoke` usa `RDX`: si le pasás `rdx` directo, para cuando lo necesita ya lo pisó.

La solución es mudarlos antes: los pesos a `R10` y los centavos a `R11`.

El índice y el total van en `RBX` y `RSI`, que en Windows sobreviven a las llamadas.

#### Desafío
Mudá los pesos y los centavos antes del `invoke`.

#### Pasos
1. Después del `div`, completá `mov     r10d, ___` con `eax` (los pesos).
2. Completá `mov     r11d, ___` con `edx` (los centavos).
3. Ejecutá: el total es 2444.55.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        xor     ebx, ebx                ; el renglon
        xor     esi, esi                ; el total, en centavos
.item:
        lea     rax, [precios]
        mov     eax, [rax + rbx*4]
        add     esi, eax
        xor     edx, edx
        mov     ecx, 100
        div     ecx                     ; EAX = pesos, EDX = centavos
        mov     r10d, ___
        mov     r11d, ___
        invoke  printf, f_item, r10, r11
        inc     ebx
        cmp     ebx, CANTIDAD
        jb      .item

        mov     eax, esi
        xor     edx, edx
        mov     ecx, 100
        div     ecx
        mov     r10d, eax
        mov     r11d, edx
        invoke  printf, f_total, r10, r11

        invoke  exit, 0
        endf

section '.data' data readable writeable
precios     dd 150000, 79950, 2505, 12000
CANTIDAD    = ($ - precios) / 4
f_item      db 'Precio: %d.%02d', 10, 0
f_total     db 'Total:  %d.%02d', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', \
                exit, 'exit'
```

#### Salida esperada
```
Precio: 1500.00
Precio: 799.50
Precio: 25.05
Precio: 120.00
Total:  2444.55
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        xor     ebx, ebx                ; el renglon
        xor     esi, esi                ; el total, en centavos
.item:
        lea     rax, [precios]
        mov     eax, [rax + rbx*4]
        add     esi, eax
        xor     edx, edx
        mov     ecx, 100
        div     ecx                     ; EAX = pesos, EDX = centavos
        mov     r10d, eax
        mov     r11d, edx
        invoke  printf, f_item, r10, r11
        inc     ebx
        cmp     ebx, CANTIDAD
        jb      .item

        mov     eax, esi
        xor     edx, edx
        mov     ecx, 100
        div     ecx
        mov     r10d, eax
        mov     r11d, edx
        invoke  printf, f_total, r10, r11

        invoke  exit, 0
        endf

section '.data' data readable writeable
precios     dd 150000, 79950, 2505, 12000
CANTIDAD    = ($ - precios) / 4
f_item      db 'Precio: %d.%02d', 10, 0
f_total     db 'Total:  %d.%02d', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', \
                exit, 'exit'
```

#### Al superarla
Los dos papeles, el de Linux y el de Windows, apoyados uno sobre el otro, coinciden exactos. El empleado, por primera vez, sonríe. Un poquito.

#### Imagen
- Supernova sostiene dos facturas de luz superpuestas contra la luz: son idénticas.
- El empleado de placas azules sonríe apenas.

## R03-N03 · Asm y C: un mismo programa, dos idiomas

```meta
tipo: tema
criatura: ogre
padre: R03-N02
precio: 0
temas: maq.bibliotecas, maq.convenciones
usa: prog.funciones, prog.modulos, maq.direcciones, maq.pila, alg.ordenamiento
```

### Crónica

Al final de la ciudad hay un puente a medio hacer. De un lado trabaja gente que habla **C**. Del otro lado, nadie: están esperando a alguien que hable con las máquinas.

—Nos falta una función —dice una voz del lado de C—. Sabemos cómo se llama, qué recibe y qué devuelve. No sabemos hacerla rápido.

—¿Y cómo nos entendemos? —pregunta Nova—. Yo no hablo C.

—No hace falta —dice Sinapsis—. Los dos respetan **la misma convención**. Si ponés la respuesta en `RAX`, del otro lado la encuentran.

### Objetivos

Escribir en ensamblador funciones que llama un programa en **C**, llamar desde ensamblador a funciones de C, y recibir una
función como dato (un ***callback***). Leer un prototipo de C y saber en qué registro viene cada cosa.

### Antes de empezar

- `public`, `extrn` y el enlazador.
- Las dos convenciones de 64 bits y los registros que se devuelven.
- No hace falta saber programar en C: alcanza con leer los renglones que se explican.

### Explicación

#### Dos archivos, un programa
gcc compila el `.c` a un objeto; fasm arma otro con tu `.asm`. El enlazador los une:
```
fasm2 main.asm main.o
gcc main.c main.o -o programa
./programa
```
En el tablero, el renglón de arriba de tu archivo: `; enlazar: gcc main.c`. El `.c` está arriba del tablero, para leerlo. Y acá **no hace falta `-no-pie`**: tu código no llama a la libc, lo hace el de C.

#### El prototipo: el contrato
```c
int64_t sumar(int64_t a, int64_t b);
```
Es un **prototipo**: no tiene código, solo dice cómo se llama la función, qué recibe y qué devuelve. Se lee así:

| Pedazo | Qué dice | En Linux | En Windows |
|---|---|---|---|
| `int64_t` (adelante) | devuelve un entero de **64 bits** | `RAX` | `RAX` |
| `int64_t a` | el 1.er dato | `RDI` | `RCX` |
| `int64_t b` | el 2.º | `RSI` | `RDX` |

Los tipos que vas a ver:

| En C | Tamaño | Qué te llega |
|---|---|---|
| `int` | 4 bytes | el número, en la mitad de abajo (`EDI`, `ESI`…) |
| `int64_t` | 8 bytes | el número entero |
| `char *texto` | 8 bytes | la **dirección** de un texto terminado en 0 |
| `const int64_t *v` | 8 bytes | la **dirección** del primer número; `const`: prometés no cambiarlo |
| `int64_t *maximo` | 8 bytes | una dirección donde tenés que **escribir** |
| `void` | nada | no devuelve nada, o no recibe nada |

**Nadie revisa el contrato.** El enlazador solo mira el **nombre**. Si C dice que devolvés `int64_t` y llenás solo `EAX`, no hay ningún aviso: sale un número cortado.

#### `long`, la trampa
En C, `long` mide **8 bytes en Linux y 4 en Windows**. Por eso usamos `int64_t`, que mide lo mismo en todos lados.

#### Llamar a C desde tu función
Igual que a la libc: `extrn informar` y `call informar`. Y las reglas de siempre: pila alineada, y lo que quieras conservar, en `RBX`, `RBP` o `R12` a `R15` (devolviéndolos).

#### Una función como dato
C puede pasarte la dirección de una función, para que la llames vos:
```c
int64_t contar_si(const int64_t *v, int64_t n, int (*criterio)(int64_t));
```
Ese `int (*criterio)(int64_t)` es «la dirección de una función que recibe un `int64_t` y devuelve un `int`». Te llega en `RDX` como cualquier dirección, y se llama así:
```asm
        call    r13             ; con la direccion guardada en R13
```
Se llama ***callback***: «yo te doy mi función y vos me la llamás cuando haga falta». Así funcionan el ordenamiento de la libc (`qsort`) y, muy pronto, las ventanas de Windows.

### Código de ejemplo

`main.asm`
```asm
; enlazar: gcc main.c
format ELF64

public sumar_arreglo
public contar_si

section '.text' executable
; int64_t sumar_arreglo(const int64_t *v, int64_t n)       RDI = v, RSI = n
sumar_arreglo:
        xor     eax, eax                ; RAX = la suma
        xor     ecx, ecx                ; RCX = el indice
.otro:
        cmp     rcx, rsi
        jge     .listo
        add     rax, [rdi + rcx*8]
        inc     rcx
        jmp     .otro
.listo:
        ret

; int64_t contar_si(const int64_t *v, int64_t n, int (*criterio)(int64_t))
contar_si:
        push    rbx
        push    r12
        push    r13
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: alineada
        mov     rbx, rdi                ; v
        mov     r12, rsi                ; n
        mov     r13, rdx                ; la funcion que nos pasaron
        xor     r14d, r14d              ; el indice
        xor     r15d, r15d              ; cuantos cumplen
.otro:
        cmp     r14, r12
        jge     .listo
        mov     rdi, [rbx + r14*8]
        call    r13                     ; le preguntamos a C
        test    eax, eax
        jz      .no
        inc     r15
.no:
        inc     r14
        jmp     .otro
.listo:
        mov     rax, r15
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.note.GNU-stack'
```

`main.c`
```c
#include <stdio.h>
#include <stdint.h>

/* escrito en ensamblador */
int64_t sumar_arreglo(const int64_t *v, int64_t n);
int64_t contar_si(const int64_t *v, int64_t n, int (*criterio)(int64_t));

int es_par(int64_t x)
{
    return x % 2 == 0;
}

int main(void)
{
    int64_t numeros[] = { 3, 8, 15, 4, 42, 7 };

    printf("La suma: %lld\n", (long long) sumar_arreglo(numeros, 6));
    printf("Los pares: %lld\n", (long long) contar_si(numeros, 6, es_par));
    return 0;
}
```

### Salida esperada

```
La suma: 79
Los pares: 3
```

### ¿Para qué sirve?

Así se hacen las partes rápidas de los programas grandes: los reproductores de video, la compresión, la criptografía y los motores de juegos están en C o C++, con unas pocas funciones en ensamblador. También es el camino al revés: leer lo que arma un compilador (`gcc -S -O1 -masm=intel main.c`) y entenderlo.

**En tu compu (Linux):** los tres renglones de arriba. **En Windows (MSYS2):** `fasm2 main.asm main.o` y `gcc main.c main.o -o programa.exe`, con `format MS64 COFF` en el `.asm` y la convención de Windows. El comando largo, `x86_64-w64-mingw32-gcc`, es el mismo gcc para Windows, pero instalado en Linux.

### Errores habituales

**Liche: falta el `public`.** La función existe, pero nadie la ve desde afuera: *undefined reference to `sumar'*.

**Ogro: el prototipo que miente.** C dice `int64_t` y vos llenás `EAX`, o C dice `int` y la respuesta no entra en 32 bits. Sin avisos.

**Orco: usar la dirección como número.** En `int64_t *v`, `RDI` es **dónde** está el primero, no el primero.

**Troll: la pila corrida antes de llamar a C.** Al entrar está corrida 8. Un `push` la alinea.

### Prueba del sello

- ¿Qué revisa el enlazador: los nombres, los tipos o los dos?
- En `int64_t maximo(const int64_t *v, int64_t n)`, ¿qué hay en `RDI` y en `RSI`?
- ¿Qué es un *callback*?
- ¿Por qué usamos `int64_t` y no `long`?
- ¿Cómo devuelve tres resultados una función?

### Micro-misión R03-N03-P1 · Nadie me ve

```meta
lugar: El Puente de los Dos Idiomas
personajes: Supernova, Sinapsis
criatura: skeleton
carta: public | el nombre se ve desde los otros archivos del programa
recompensa: xp 20, oro 20
```

#### Escena
Nova termina su función y saluda. Del otro lado del puente miran para todos lados: «¿Hay alguien?».

#### Gheco sugiere
Las etiquetas de un objeto son **privadas**: solo las ve tu archivo. `public` las muestra afuera.

Abrí `main.c`, arriba del tablero: el programa en C llama a `doblar`. Ese es el nombre que hay que ofrecer.

#### Desafío
Hacé visible la función `doblar`.

#### Pasos
1. Abrí **main.c** y fijate qué función pide.
2. En el `.asm`, buscá `public  ___`.
3. Completá con `doblar`.
4. Ejecutá.

#### Código inicial
```asm
; enlazar: gcc main.c
format ELF64

public  ___

section '.text' executable
; int64_t doblar(int64_t n)            RDI = n
doblar:
        lea     rax, [rdi + rdi]
        ret

section '.note.GNU-stack'
```

#### Archivos
main.c
```c
#include <stdio.h>
#include <stdint.h>

/* escrito en ensamblador */
int64_t doblar(int64_t n);

int main(void)
{
    printf("doblar(21) = %lld\n", (long long) doblar(21));
    return 0;
}
```

#### Salida esperada
```
doblar(21) = 42
```

#### Solución
```asm
; enlazar: gcc main.c
format ELF64

public  doblar

section '.text' executable
; int64_t doblar(int64_t n)            RDI = n
doblar:
        lea     rax, [rdi + rdi]
        ret

section '.note.GNU-stack'
```

#### Al superarla
—¡Ahí está! —gritan del lado de C—. ¡Doblar, vení! —Una palabra —dice Sinapsis— y pasaste de ser un secreto a ser una herramienta.

#### Imagen
- Un puente a medio construir entre dos plataformas; de un lado, siluetas con cascos y planos; del otro, Supernova se enciende y pasa de transparente a visible.

### Micro-misión R03-N03-P2 · Leer el contrato

```meta
lugar: El Puente de los Dos Idiomas
personajes: Supernova, Gheco
carta: el prototipo | dice en qué registro viene cada dato y cómo vuelve la respuesta
recompensa: xp 20, oro 20
```

#### Escena
Le pasan un papel por arriba del puente. Es una sola línea y la tiene que cumplir al pie de la letra.

#### Gheco sugiere
`int64_t precio_final(int64_t precio, int64_t cantidad, int64_t envio);`

Son tres datos. En Linux van, en orden, en `RDI`, `RSI` y `RDX`. La respuesta, de 64 bits, en `RAX`.

La cuenta es `precio × cantidad + envio`.

#### Desafío
Completá la función según su prototipo.

#### Pasos
1. Buscá `imul    rax, ___`: la cantidad es el 2.º dato, `rsi`.
2. Buscá `add     rax, ___`: el envío es el 3.º, `rdx`.
3. Ejecutá: 250 × 4 + 120 = 1120.

#### Código inicial
```asm
; enlazar: gcc main.c
format ELF64

public precio_final

section '.text' executable
; int64_t precio_final(int64_t precio, int64_t cantidad, int64_t envio)
precio_final:
        mov     rax, rdi                ; el 1ro: el precio
        imul    rax, ___                ; por el 2do
        add     rax, ___                ; mas el 3ro
        ret

section '.note.GNU-stack'
```

#### Archivos
main.c
```c
#include <stdio.h>
#include <stdint.h>

/* escrito en ensamblador */
int64_t precio_final(int64_t precio, int64_t cantidad, int64_t envio);

int main(void)
{
    printf("Total: %lld\n", (long long) precio_final(250, 4, 120));
    return 0;
}
```

#### Salida esperada
```
Total: 1120
```

#### Solución
```asm
; enlazar: gcc main.c
format ELF64

public precio_final

section '.text' executable
; int64_t precio_final(int64_t precio, int64_t cantidad, int64_t envio)
precio_final:
        mov     rax, rdi                ; el 1ro: el precio
        imul    rax, rsi                ; por el 2do
        add     rax, rdx                ; mas el 3ro
        ret

section '.note.GNU-stack'
```

#### Al superarla
El papel vuelve firmado. —Nunca nos vimos la cara —dice Nova— y nos salió perfecto. —Para eso son los contratos.

#### Imagen
- Un papel con una sola línea de texto cruza el puente en una polea; Supernova lo lee mientras tres luces del anillo se encienden en orden.

### Micro-misión R03-N03-P3 · La mitad que no llegó

```meta
lugar: El Puente de los Dos Idiomas
personajes: Supernova, Sinapsis
criatura: ogre
carta: int64_t | la respuesta usa RAX entero: con EAX se pierde la mitad de arriba
recompensa: xp 20, oro 20
```

#### Escena
La cuenta es sencilla: 3 millones por 2 mil. Del otro lado reciben 1705032704 y empiezan a construir con eso.

#### Gheco sugiere
Seis mil millones no entran en 32 bits. El prototipo dice `int64_t`: 64 bits para los datos y para la respuesta.

La función usa `eax`, `edi` y `esi`: las mitades. Ni fasm ni gcc lo van a notar.

#### Desafío
Hacé la cuenta con los registros enteros.

#### Pasos
1. Ejecutá y mirá el número equivocado.
2. Cambiá `mov     eax, edi` por `mov     rax, rdi`.
3. Cambiá `imul    eax, esi` por `imul    rax, rsi`.
4. Ejecutá: 6000000000.

#### Código inicial
```asm
; enlazar: gcc main.c
format ELF64

public multiplicar

section '.text' executable
; int64_t multiplicar(int64_t a, int64_t b)
multiplicar:
        mov     eax, edi
        imul    eax, esi
        ret

section '.note.GNU-stack'
```

#### Archivos
main.c
```c
#include <stdio.h>
#include <stdint.h>

/* escrito en ensamblador */
int64_t multiplicar(int64_t a, int64_t b);

int main(void)
{
    printf("%lld\n", (long long) multiplicar(3000000, 2000));
    return 0;
}
```

#### Salida esperada
```
6000000000
```

#### Solución
```asm
; enlazar: gcc main.c
format ELF64

public multiplicar

section '.text' executable
; int64_t multiplicar(int64_t a, int64_t b)
multiplicar:
        mov     rax, rdi
        imul    rax, rsi
        ret

section '.note.GNU-stack'
```

#### Al superarla
—¿Nadie revisa esto? —pregunta Nova. —Nadie —dice Sinapsis—. El enlazador mira el nombre y nada más. El resto es tu palabra.

#### Imagen
- Un camión de luz cruza el puente con la mitad de la carga; la otra mitad se cae al vacío.
- Supernova frena el segundo camión y lo carga completo.

### Micro-misión R03-N03-P4 · La fila de paquetes

```meta
lugar: El Puente de los Dos Idiomas
personajes: Supernova, Gheco
carta: [rdi + rcx*8] | el número que sigue en un arreglo de int64_t: 8 bytes cada uno
recompensa: xp 20, oro 20
```

#### Escena
Del lado de C no mandan los números: mandan un papelito con **la dirección** del primero y cuántos son.

#### Gheco sugiere
`const int64_t *v` es una dirección: el primer número está en `[rdi]`, el segundo 8 bytes más adelante, y así.

Con el índice en `RCX`, el que toca es `[rdi + rcx*8]`.

`cmovg` copia **solo si el anterior `cmp` dio mayor**, con signo.

#### Desafío
Encontrá el mayor de la lista.

#### Pasos
1. Buscá `mov     rdx, [rdi + ___]`.
2. Completá con `rcx*8`.
3. Completá la condición: `___   rax, rdx` con `cmovg` (mayor, con signo).
4. Ejecutá: el mayor es 99. Y entre puros negativos, −3.

#### Código inicial
```asm
; enlazar: gcc main.c
format ELF64

public maximo

section '.text' executable
; int64_t maximo(const int64_t *v, int64_t n)    RDI = v, RSI = n
maximo:
        mov     rax, [rdi]              ; el primero es el mayor hasta ahora
        mov     ecx, 1
.otro:
        cmp     rcx, rsi
        jge     .listo
        mov     rdx, [rdi + ___]
        cmp     rdx, rax
        ___   rax, rdx
        inc     rcx
        jmp     .otro
.listo:
        ret

section '.note.GNU-stack'
```

#### Archivos
main.c
```c
#include <stdio.h>
#include <stdint.h>

/* escrito en ensamblador */
int64_t maximo(const int64_t *v, int64_t n);

int main(void)
{
    int64_t v[] = { -5, 12, 3, 99, -40, 7 };
    int64_t negativos[] = { -9, -3, -27 };

    printf("maximo: %lld\n", (long long) maximo(v, 6));
    printf("maximo de negativos: %lld\n", (long long) maximo(negativos, 3));
    return 0;
}
```

#### Salida esperada
```
maximo: 99
maximo de negativos: -3
```

#### Solución
```asm
; enlazar: gcc main.c
format ELF64

public maximo

section '.text' executable
; int64_t maximo(const int64_t *v, int64_t n)    RDI = v, RSI = n
maximo:
        mov     rax, [rdi]              ; el primero es el mayor hasta ahora
        mov     ecx, 1
.otro:
        cmp     rcx, rsi
        jge     .listo
        mov     rdx, [rdi + rcx*8]
        cmp     rdx, rax
        cmovg   rax, rdx
        inc     rcx
        jmp     .otro
.listo:
        ret

section '.note.GNU-stack'
```

#### Al superarla
Gheco corre al lado de la fila y se frena en el más grande. —¿Y si son todos negativos? —El menos negativo —dice Nova. —Qué consuelo.

#### Imagen
- Una fila larga de cajas de luz de distintos tamaños; Gheco, subido a la más grande, levanta los brazos.
- Supernova mide la separación entre cajas con una regla que dice «8».

### Micro-misión R03-N03-P5 · Ida y vuelta por el puente

```meta
lugar: El Puente de los Dos Idiomas
personajes: Supernova, Sinapsis
criatura: troll
carta: extrn + call | tu función también puede llamar a una función de C
recompensa: xp 20, oro 20
```

#### Escena
Ahora es Nova la que necesita algo del otro lado: que C anote en su cuaderno cuántas letras cambió.

#### Gheco sugiere
`informar` está escrita en C. Se la pide con `extrn` y se la llama como a cualquiera.

Pero ojo: tu función entró con la pila corrida 8. El `push rbx` hace dos cosas a la vez: **guarda** el registro donde llevás la cuenta y **alinea** la pila.

#### Desafío
Guardá `RBX` y llamá a `informar`.

#### Pasos
1. Antes de `xor     ebx, ebx`, agregá `push    rbx`.
2. Completá `call    ___` con `informar`.
3. Antes del `ret`, agregá `pop     rbx`.
4. Ejecutá.

#### Código inicial
```asm
; enlazar: gcc main.c
format ELF64

public a_mayusculas
extrn informar

section '.text' executable
; int64_t a_mayusculas(char *texto): cambia el texto y devuelve cuantas letras cambio
a_mayusculas:
        xor     ebx, ebx                ; la cuenta: tiene que sobrevivir a la llamada
.letra:
        mov     al, [rdi]
        test    al, al
        jz      .fin
        cmp     al, 'a'
        jb      .siguiente
        cmp     al, 'z'
        ja      .siguiente
        sub     al, 32                  ; 'a' -> 'A'
        mov     [rdi], al
        inc     rbx
.siguiente:
        inc     rdi
        jmp     .letra
.fin:
        lea     rdi, [t_letras]         ; informar("letras cambiadas", cuantas)
        mov     rsi, rbx
        call    ___
        mov     rax, rbx
        ret

section '.data' writeable
t_letras db 'letras cambiadas', 0

section '.note.GNU-stack'
```

#### Archivos
main.c
```c
#include <stdio.h>
#include <stdint.h>

/* escrito en ensamblador */
int64_t a_mayusculas(char *texto);

/* esta la llama el ensamblador */
void informar(const char *texto, int64_t valor)
{
    printf("  [C anota] %s: %lld\n", texto, (long long) valor);
}

int main(void)
{
    char nombre[] = "nova y sinapsis";

    int64_t cambiadas = a_mayusculas(nombre);
    printf("%s (%lld)\n", nombre, (long long) cambiadas);
    return 0;
}
```

#### Salida esperada
```
  [C anota] letras cambiadas: 13
NOVA Y SINAPSIS (13)
```

#### Solución
```asm
; enlazar: gcc main.c
format ELF64

public a_mayusculas
extrn informar

section '.text' executable
; int64_t a_mayusculas(char *texto): cambia el texto y devuelve cuantas letras cambio
a_mayusculas:
        push    rbx                     ; lo guarda y alinea la pila
        xor     ebx, ebx                ; la cuenta: tiene que sobrevivir a la llamada
.letra:
        mov     al, [rdi]
        test    al, al
        jz      .fin
        cmp     al, 'a'
        jb      .siguiente
        cmp     al, 'z'
        ja      .siguiente
        sub     al, 32                  ; 'a' -> 'A'
        mov     [rdi], al
        inc     rbx
.siguiente:
        inc     rdi
        jmp     .letra
.fin:
        lea     rdi, [t_letras]         ; informar("letras cambiadas", cuantas)
        mov     rsi, rbx
        call    informar
        mov     rax, rbx
        pop     rbx
        ret

section '.data' writeable
t_letras db 'letras cambiadas', 0

section '.note.GNU-stack'
```

#### Al superarla
El texto vuelve en mayúsculas y el cuaderno de C tiene una línea nueva. —Yo lo llamé a él en el medio de que él me llamaba a mí —dice Nova, y le da un mareo lindo.

#### Imagen
- Dos flechas de luz cruzan el puente en sentidos opuestos; del lado de C alguien anota en un cuaderno.
- Las letras de un cartel crecen y se vuelven mayúsculas.

### Micro-misión R03-N03-P6 · Preguntale a él

```meta
lugar: El Puente de los Dos Idiomas
personajes: Supernova, Gheco
carta: callback | recibís la dirección de una función y la llamás vos: call r13
recompensa: xp 20, oro 20
```

#### Escena
—Contame cuántos cumplen —piden del lado de C. —¿Cuántos cumplen **qué**? —pregunta Nova. —Eso no te lo decimos. Te mandamos a alguien que sabe.

#### Gheco sugiere
El 3.er dato es la **dirección de una función**. Llega en `RDX`, pero `RDX` no sobrevive a un `call`: por eso se muda a `R13` al principio.

Para llamarla: `call r13`. Contesta en `EAX`: 0 es que no; otra cosa, que sí.

#### Desafío
Llamá a la función que te pasaron con cada número.

#### Pasos
1. Completá `mov     r13, ___` con `rdx`: la función que llegó.
2. Completá `call    ___` con `r13`.
3. Ejecutá: el mismo código cuenta pares y también grandes.

#### Código inicial
```asm
; enlazar: gcc main.c
format ELF64

public contar_si

section '.text' executable
; int64_t contar_si(const int64_t *v, int64_t n, int (*criterio)(int64_t))
contar_si:
        push    rbx
        push    r12
        push    r13
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: alineada
        mov     rbx, rdi                ; v
        mov     r12, rsi                ; n
        mov     r13, ___                ; la funcion
        xor     r14d, r14d              ; el indice
        xor     r15d, r15d              ; cuantos cumplen
.otro:
        cmp     r14, r12
        jge     .listo
        mov     rdi, [rbx + r14*8]      ; el dato para ella
        call    ___
        test    eax, eax
        jz      .no
        inc     r15
.no:
        inc     r14
        jmp     .otro
.listo:
        mov     rax, r15
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.note.GNU-stack'
```

#### Archivos
main.c
```c
#include <stdio.h>
#include <stdint.h>

/* escrito en ensamblador */
int64_t contar_si(const int64_t *v, int64_t n, int (*criterio)(int64_t));

int es_par(int64_t x)    { return x % 2 == 0; }
int es_grande(int64_t x) { return x > 10; }

int main(void)
{
    int64_t numeros[] = { 3, 8, 15, 4, 42, 7 };

    printf("pares:   %lld\n", (long long) contar_si(numeros, 6, es_par));
    printf("grandes: %lld\n", (long long) contar_si(numeros, 6, es_grande));
    return 0;
}
```

#### Salida esperada
```
pares:   3
grandes: 2
```

#### Solución
```asm
; enlazar: gcc main.c
format ELF64

public contar_si

section '.text' executable
; int64_t contar_si(const int64_t *v, int64_t n, int (*criterio)(int64_t))
contar_si:
        push    rbx
        push    r12
        push    r13
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: alineada
        mov     rbx, rdi                ; v
        mov     r12, rsi                ; n
        mov     r13, rdx                ; la funcion
        xor     r14d, r14d              ; el indice
        xor     r15d, r15d              ; cuantos cumplen
.otro:
        cmp     r14, r12
        jge     .listo
        mov     rdi, [rbx + r14*8]      ; el dato para ella
        call    r13
        test    eax, eax
        jz      .no
        inc     r15
.no:
        inc     r14
        jmp     .otro
.listo:
        mov     rax, r15
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.note.GNU-stack'
```

#### Al superarla
Nova cuenta sin saber qué está contando. Le muestra cada número al enviado, y él dice sí o no con la cabeza. —Es raro —dice—. Pero sirve para **cualquier** pregunta.

#### Imagen
- Supernova le muestra cajas numeradas a un enviado del lado de C, que asiente o niega; una cuenta flota sobre su mano.

### Micro-misión R03-N03-P7 · El juez de la fila

```meta
lugar: El Puente de los Dos Idiomas
personajes: Supernova, Sinapsis
criatura: orc
carta: qsort | ordena lo que sea: vos le das la función que compara dos elementos
recompensa: xp 20, oro 20
```

#### Escena
La libc tiene un libro que ordena **cualquier cosa**. Solo pide un favor: que alguien le diga, de a dos, cuál va primero.

#### Gheco sugiere
`qsort` llama a tu función con la **dirección** de dos elementos. Primero hay que ir a buscar los valores: `[rdi]` y `[rsi]`.

Después contesta un número:
- **1** si el primero es mayor,
- **−1** si es menor,
- **0** si son iguales.

`setg cl` pone 1 en `CL` si dio mayor; `setl al` pone 1 en `AL` si dio menor. Restando uno del otro salen los tres casos.

#### Desafío
Compará los valores, no las direcciones.

#### Pasos
1. Cambiá `mov     rax, rdi` por `mov     rax, [rdi]`.
2. Cambiá `mov     rdx, rsi` por `mov     rdx, [rsi]`.
3. Ejecutá: quedan de menor a mayor.
4. Con **Paso a paso** mirá cómo `qsort` te llama una y otra vez.

#### Código inicial
```asm
; enlazar: gcc main.c
format ELF64

public comparar

section '.text' executable
; int comparar(const void *a, const void *b)    RDI y RSI: donde esta cada uno
comparar:
        mov     rax, rdi              ; los valores
        mov     rdx, rsi
        xor     ecx, ecx
        cmp     rax, rdx
        setg    cl                      ; 1 si a > b
        setl    al                      ; 1 si a < b
        movzx   eax, al
        sub     ecx, eax                ; 1, 0 o -1
        mov     eax, ecx
        ret

section '.note.GNU-stack'
```

#### Archivos
main.c
```c
#include <stdio.h>
#include <stdint.h>
#include <stdlib.h>

/* escrito en ensamblador */
int comparar(const void *a, const void *b);

int main(void)
{
    int64_t v[] = { 42, -7, 15, 3, 100, 0, -50 };

    qsort(v, 7, sizeof v[0], comparar);
    printf("ordenados:");
    for (int i = 0; i < 7; i++) printf(" %lld", (long long) v[i]);
    printf("\n");
    return 0;
}
```

#### Salida esperada
```
ordenados: -50 -7 0 3 15 42 100
```

#### Solución
```asm
; enlazar: gcc main.c
format ELF64

public comparar

section '.text' executable
; int comparar(const void *a, const void *b)    RDI y RSI: donde esta cada uno
comparar:
        mov     rax, [rdi]              ; los valores
        mov     rdx, [rsi]
        xor     ecx, ecx
        cmp     rax, rdx
        setg    cl                      ; 1 si a > b
        setl    al                      ; 1 si a < b
        movzx   eax, al
        sub     ecx, eax                ; 1, 0 o -1
        mov     eax, ecx
        ret

section '.note.GNU-stack'
```

#### Al superarla
La fila se acomoda sola, de a pares, como un mazo de cartas. —¿Por qué no resto y listo? —pregunta Nova. —Con números muy grandes la resta se desborda —dice Sinapsis— y el mayor pasa a ser el menor.

#### Imagen
- Una fila de números de luz que se acomodan solos de menor a mayor; Supernova, con una balanza, compara dos.

### Micro-misión R03-N03-P8 · Tres respuestas

```meta
lugar: El Puente de los Dos Idiomas
personajes: Supernova, Gheco
carta: devolver varias cosas | una en RAX y las demás, escritas en las direcciones que te pasaron
recompensa: xp 20, oro 20
```

#### Escena
—Quiero el total, el más chico y el más grande —dice C—. —Tengo un solo `RAX` —dice Nova.

#### Gheco sugiere
C manda también **dos direcciones** donde dejar los otros resultados: `int64_t *minimo` llega en `RDX` y `int64_t *maximo`, en `RCX`.

Escribir ahí es `mov [rdx], …`, con corchetes. Sin corchetes solo cambiarías tu registro, y C no se entera.

#### Desafío
Dejá el mínimo y el máximo donde C los espera.

#### Pasos
1. Buscá `mov     ___, r8` y completá con `[rdx]`: el mínimo.
2. Buscá `mov     ___, r9` y completá con `[rcx]`: el máximo.
3. Ejecutá.

#### Código inicial
```asm
; enlazar: gcc main.c
format ELF64

public estadisticas

section '.text' executable
; int64_t estadisticas(const int64_t *v, int64_t n, int64_t *minimo, int64_t *maximo)
estadisticas:
        mov     r8, [rdi]               ; el minimo hasta ahora
        mov     r9, r8                  ; y el maximo
        xor     eax, eax                ; la suma
        xor     r10d, r10d              ; el indice
.otro:
        cmp     r10, rsi
        jge     .listo
        mov     r11, [rdi + r10*8]
        add     rax, r11
        cmp     r11, r8
        cmovl   r8, r11
        cmp     r11, r9
        cmovg   r9, r11
        inc     r10
        jmp     .otro
.listo:
        mov     ___, r8
        mov     ___, r9
        ret

section '.note.GNU-stack'
```

#### Archivos
main.c
```c
#include <stdio.h>
#include <stdint.h>

/* escrito en ensamblador */
int64_t estadisticas(const int64_t *v, int64_t n, int64_t *minimo, int64_t *maximo);

int main(void)
{
    int64_t ventas[] = { 1200, 850, 3100, 40, 990, 2250 };
    int64_t minimo = 0, maximo = 0;

    int64_t total = estadisticas(ventas, 6, &minimo, &maximo);
    printf("total %lld, minima %lld, maxima %lld\n",
           (long long) total, (long long) minimo, (long long) maximo);
    return 0;
}
```

#### Salida esperada
```
total 8430, minima 40, maxima 3100
```

#### Solución
```asm
; enlazar: gcc main.c
format ELF64

public estadisticas

section '.text' executable
; int64_t estadisticas(const int64_t *v, int64_t n, int64_t *minimo, int64_t *maximo)
estadisticas:
        mov     r8, [rdi]               ; el minimo hasta ahora
        mov     r9, r8                  ; y el maximo
        xor     eax, eax                ; la suma
        xor     r10d, r10d              ; el indice
.otro:
        cmp     r10, rsi
        jge     .listo
        mov     r11, [rdi + r10*8]
        add     rax, r11
        cmp     r11, r8
        cmovl   r8, r11
        cmp     r11, r9
        cmovg   r9, r11
        inc     r10
        jmp     .otro
.listo:
        mov     [rdx], r8
        mov     [rcx], r9
        ret

section '.note.GNU-stack'
```

#### Al superarla
El total en la mano, los otros dos en los casilleros que le habían señalado. —Así se hace cuando un solo `return` no alcanza —dice Sinapsis.

#### Imagen
- Supernova entrega una caja en la mano y, al mismo tiempo, dos luces depositan otras dos cajas en casilleros lejanos.

### Micro-misión R03-N03-P9 · El mismo plano, la otra orilla

```meta
lugar: El Puente de los Dos Idiomas
personajes: Supernova, Sinapsis
carta: format MS64 COFF | el objeto de 64 bits de Windows; los datos vienen en RCX, RDX, R8 y R9
recompensa: xp 25, oro 25
```

#### Escena
El programa en C es **el mismo**, letra por letra. Hay que construir el puente en la orilla de Windows.

#### Gheco sugiere
Cambian tres cosas:
- el formato del objeto: **`format MS64 COFF`** (COFF es el formato de objetos de Windows);
- el enlazador: el gcc que arma para Windows, `x86_64-w64-mingw32-gcc`;
- la convención: `v` llega en `RCX` y `n`, en `RDX`.

El índice va en `R8`, que se puede romper.

#### Desafío
Pasá la función a la convención de Windows.

#### Pasos
1. Buscá `cmp     r8, ___`: la cantidad es el 2.º dato, `rdx`.
2. Buscá `add     rax, [___ + r8*8]`: la dirección es el 1.º, `rcx`.
3. Ejecutá.

#### Código inicial
```asm
; enlazar: x86_64-w64-mingw32-gcc main.c
format MS64 COFF

public sumar_arreglo

section '.text' code readable executable
; int64_t sumar_arreglo(const int64_t *v, int64_t n)
sumar_arreglo:
        xor     eax, eax
        xor     r8d, r8d                ; el indice
.otro:
        cmp     r8, ___
        jge     .listo
        add     rax, [___ + r8*8]
        inc     r8
        jmp     .otro
.listo:
        ret
```

#### Archivos
main.c
```c
#include <stdio.h>
#include <stdint.h>

/* escrito en ensamblador */
int64_t sumar_arreglo(const int64_t *v, int64_t n);

int main(void)
{
    int64_t numeros[] = { 3, 8, 15, 4, 42, 7 };

    printf("La suma: %lld\n", (long long) sumar_arreglo(numeros, 6));
    return 0;
}
```

#### Salida esperada
```
La suma: 79
```

#### Solución
```asm
; enlazar: x86_64-w64-mingw32-gcc main.c
format MS64 COFF

public sumar_arreglo

section '.text' code readable executable
; int64_t sumar_arreglo(const int64_t *v, int64_t n)
sumar_arreglo:
        xor     eax, eax
        xor     r8d, r8d                ; el indice
.otro:
        cmp     r8, rdx
        jge     .listo
        add     rax, [rcx + r8*8]
        inc     r8
        jmp     .otro
.listo:
        ret
```

#### Al superarla
Dos puentes, uno en cada orilla, y el mismo plano de C clavado en los dos. —El que hizo el plano —dice Sinapsis— no sabe en cuál de los dos está parado. Y no le hace falta.

#### Imagen
- Dos puentes de luz paralelos, uno cian y otro azul, con el mismo plano colgado en la entrada; Supernova está parada entre los dos.

## R03-N04 · Cargar una biblioteca mientras el programa corre

```meta
tipo: tema
criatura: orc
padre: R03-N03
precio: 0
temas: maq.bibliotecas
usa: prog.salida, prog.entrada, maq.convenciones, err.validacion
```

### Crónica

Debajo de la ciudad hay un depósito sin luz. Ahí van los libros que nadie pidió por adelantado.

—¿Y si no sé qué libro voy a necesitar? —pregunta Nova—. ¿Y si quizás no está?

—Entonces no lo pongas en la lista —dice Sinapsis—. Porque si lo ponés y falta, no arrancás. Vení a buscarlo **cuando lo necesites**. Si está, lo usás. Si no está, seguís sin él.

Algo se arrastra en la oscuridad. Un susurro de papel viejo. Nova levanta el guantelete y no hay nadie.

—¿Quién anda ahí?

Una voz seca contesta desde ningún lado: —¿De qué libro era… **ese nombre**?

### Objetivos

Abrir una biblioteca con el programa **andando**, buscar una función **por su nombre**, llamarla a través de un registro y
seguir adelante si no está. En Linux, con `dlopen` y `dlsym`; en Windows, con `LoadLibraryA` y `GetProcAddress`.

### Antes de empezar

- El cargador, la GOT y la IAT.
- Llamar a una dirección guardada en un registro (`call r13`).
- Los textos terminados en 0.

### Explicación

#### Las mismas tres preguntas, en los dos sistemas

| | Linux (están en la libc) | Windows (están en KERNEL32) | Si sale mal |
|---|---|---|---|
| Abrí esta biblioteca | `dlopen(nombre, modo)` | `LoadLibraryA(nombre)` | devuelve **0** |
| ¿Dónde está esta función? | `dlsym(manija, nombre)` | `GetProcAddress(manija, nombre)` | devuelve **0** |
| Ya no la uso | `dlclose(manija)` | `FreeLibrary(manija)` | |
| ¿Qué salió mal? | `dlerror()`: un texto | `GetLastError()`: un número | |

(*dl* es *dynamic loading*, carga dinámica; *sym*, símbolo: un nombre.) Es lo mismo que hace el cargador por vos al arrancar, pero pedido a mano.

```asm
        lea     rdi, [t_libc]           ; 'libc.so.6', 0
        mov     esi, RTLD_NOW           ; 2: busca ya todo lo que necesite
        call    dlopen                  ; RAX = la manija, o 0
        test    rax, rax
        jz      no_esta

        mov     rdi, rax                ; la manija
        lea     rsi, [t_strlen]         ; 'strlen', 0
        call    dlsym                   ; RAX = la direccion, o 0
        test    rax, rax
        jz      no_esta
        mov     r12, rax                ; guardarla: se usa cuantas veces quieras
```

#### El nombre es un texto
En un `extrn` mal escrito te avisa el enlazador; en un `import` mal escrito, Windows no arranca. Acá el nombre es un texto cualquiera: si está mal, **nadie avisa**. Te devuelven un 0, y si lo llamás igual, saltás a la dirección 0. Por eso, después de cada pedido, **siempre** `test rax, rax`.

#### Los errores con número de Windows
- **126**: no encontró el archivo de la DLL.
- **127**: la DLL está, pero no tiene esa función.

#### La A del final
`MessageBox` **no existe**. Windows tiene `MessageBoxA` (textos de un byte por letra) y `MessageBoxW` (de dos bytes, con todos los alfabetos). Cuando importás con los `include` de fasm, él elige por vos. Con `GetProcAddress` el nombre lo escribís vos, completo.

### Código de ejemplo

```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn dlopen
extrn dlsym
extrn dlclose
extrn printf
extrn scanf

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     rdi, [t_libc]
        mov     esi, RTLD_NOW
        call    dlopen                  ; la manija de la biblioteca
        mov     rbx, rax

.pedir:
        lea     rdi, [f_palabra]        ; una palabra, hasta 31 letras
        lea     rsi, [nombre]
        xor     eax, eax
        call    scanf
        cmp     eax, 1
        jne     .fin                    ; se termino la entrada

        mov     rdi, rbx
        lea     rsi, [nombre]
        call    dlsym                   ; esta en la biblioteca?
        test    rax, rax
        jz      .no_esta

        mov     r12, rax
        lea     rdi, [t_texto]
        call    r12                     ; la llamamos: recien ahora sabemos cual es
        lea     rdi, [f_da]
        lea     rsi, [nombre]
        movsxd  rdx, eax
        xor     eax, eax
        call    printf
        jmp     .pedir
.no_esta:
        lea     rdi, [f_no]
        lea     rsi, [nombre]
        xor     eax, eax
        call    printf
        jmp     .pedir
.fin:
        mov     rdi, rbx
        call    dlclose

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
RTLD_NOW    = 2
t_libc      db 'libc.so.6', 0
t_texto     db '1234 piezas', 0
f_palabra   db '%31s', 0
f_da        db '%s("1234 piezas") = %ld', 10, 0
f_no        db '%s: no esta en la biblioteca', 10, 0
nombre      rb 32

section '.note.GNU-stack'
```

### Entrada de ejemplo

```
strlen
atoi
inventada
```

### Salida esperada

```
strlen("1234 piezas") = 11
atoi("1234 piezas") = 1234
inventada: no esta en la biblioteca
```

### ¿Para qué sirve?

Los **plugins** son esto: un editor de fotos mira una carpeta, abre cada biblioteca que encuentra y le pide una función con un nombre acordado. También los juegos (si la placa de video tiene tal función, la usan; si no, dibujan de otra forma) y Python, cada vez que importás un módulo escrito en C.

Para quien analiza programas, un `GetProcAddress` con un nombre que el programa **arma de a letras** es una señal: alguien no quería que ese nombre se leyera en la tabla de importaciones.

**En tu compu:** en Linux, se arma como siempre (`gcc -no-pie`); en un Linux viejo puede hacer falta `-ldl` al final. En Windows, `fasm2 main.asm main.exe`.

### Errores habituales

**Orco: llamar sin mirar.** `dlsym` devolvió 0 y vos hiciste `call rax`: *Segmentation fault* en la dirección 0.

**Esqueleto: `MessageBox` sin la A.** No existe: error 127.

**Troll: guardar la dirección en un registro que no sobrevive.** `R12` sí; `RCX` no.

**Ogro: usar la función después de devolver la biblioteca.** `FreeLibrary` puede sacarla de la memoria: la dirección queda apuntando a nada.

### Prueba del sello

- ¿Qué gana un programa que abre la biblioteca él mismo, en lugar de ponerla en la lista?
- ¿Qué devuelven `dlsym` y `GetProcAddress` si el nombre no está?
- ¿Qué diferencia hay entre los errores 126 y 127?
- ¿Por qué `GetProcAddress(user32, "MessageBox")` da 0?
- ¿Quién avisa si el nombre está mal escrito?

### Micro-misión R03-N04-P1 · El libro que quizás no está

```meta
lugar: El Depósito sin Luz
personajes: Supernova, Sinapsis
carta: dlopen | abre una biblioteca con el programa andando: RAX = la manija, o 0 si no está
recompensa: xp 20, oro 20
```

#### Escena
Nova pide un libro en la oscuridad. Espera. Nadie contesta, y eso **también** es una respuesta.

#### Gheco sugiere
`dlopen` recibe el nombre del archivo y un modo (`RTLD_NOW`: preparala entera ya). Devuelve una **manija**, un número que representa a esa biblioteca, o **0** si no la pudo abrir.

`test rax, rax` prende la bandera de cero si `RAX` es 0. `jz` salta si se prendió.

En los datos, los nombres que empiezan con `t_` son **textos**, y los que empiezan con `f_`, formatos para `printf`. Es una costumbre para encontrarlos rápido: a fasm le da igual.

#### Desafío
Si la biblioteca no está, seguí por `.sin_ella`.

#### Pasos
1. Completá `test    rax, ___` con `rax`.
2. Completá el salto: `___      .sin_ella` con `jz`.
3. Ejecutá: el programa sigue como si nada.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn dlopen
extrn printf

section '.text' executable
main:
        push    rbp
        lea     rdi, [t_lib]
        mov     esi, 2                  ; RTLD_NOW
        call    dlopen                  ; RAX = la manija, o 0
        test    rax, ___
        ___      .sin_ella

        lea     rdi, [t_con]
        jmp     .decir
.sin_ella:
        lea     rdi, [t_sin]
.decir:
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
t_lib   db 'libmagia.so', 0
t_con   db 'Con efectos especiales.', 10, 0
t_sin   db 'Sin efectos especiales, pero andando.', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Sin efectos especiales, pero andando.
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn dlopen
extrn printf

section '.text' executable
main:
        push    rbp
        lea     rdi, [t_lib]
        mov     esi, 2                  ; RTLD_NOW
        call    dlopen                  ; RAX = la manija, o 0
        test    rax, rax
        jz      .sin_ella

        lea     rdi, [t_con]
        jmp     .decir
.sin_ella:
        lea     rdi, [t_sin]
.decir:
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
t_lib   db 'libmagia.so', 0
t_con   db 'Con efectos especiales.', 10, 0
t_sin   db 'Sin efectos especiales, pero andando.', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
—Si lo hubiera puesto en la lista —dice Nova—, ni arrancaba. —Por eso los juegos preguntan —dice Sinapsis—. «¿Tenés tal cosa? ¿No? Bueno, igual jugamos».

#### Imagen
- Un pasillo en penumbra con estantes vacíos; Supernova ilumina con el guantelete un hueco con una etiqueta: «libmagia».

### Micro-misión R03-N04-P2 · Por su nombre

```meta
lugar: El Depósito sin Luz
personajes: Supernova, Gheco
carta: dlsym | (manija, nombre) → la dirección de la función, o 0
recompensa: xp 20, oro 20
```

#### Escena
Este libro sí está. Pero las páginas no tienen número: hay que decir **el nombre** de la que se busca.

#### Gheco sugiere
`dlsym` recibe la manija en `RDI` y el nombre de la función (un texto terminado en 0) en `RSI`. Devuelve la **dirección**.

Guardala en un registro que sobreviva, como `R12`, y llamala con `call r12`.

#### Desafío
Buscá `strlen` y llamala.

#### Pasos
1. En los datos, completá `t_fun   db '___', 0` con `strlen`.
2. Buscá `call    ___` y completá con `r12`.
3. Ejecutá: «nanobot» tiene 7 letras.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn dlopen
extrn dlsym
extrn printf

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     rdi, [t_lib]
        mov     esi, 2
        call    dlopen
        mov     rdi, rax                ; la manija
        lea     rsi, [t_fun]
        call    dlsym                   ; RAX = donde esta la funcion
        mov     r12, rax

        lea     rdi, [palabra]
        call    ___
        lea     rdi, [formato]
        mov     rsi, rax
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
t_lib   db 'libc.so.6', 0
t_fun   db '___', 0
palabra db 'nanobot', 0
formato db 'Encontrada: dice %ld', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Encontrada: dice 7
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn dlopen
extrn dlsym
extrn printf

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     rdi, [t_lib]
        mov     esi, 2
        call    dlopen
        mov     rdi, rax                ; la manija
        lea     rsi, [t_fun]
        call    dlsym                   ; RAX = donde esta la funcion
        mov     r12, rax

        lea     rdi, [palabra]
        call    r12
        lea     rdi, [formato]
        mov     rsi, rax
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
t_lib   db 'libc.so.6', 0
t_fun   db 'strlen', 0
palabra db 'nanobot', 0
formato db 'Encontrada: dice %ld', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
La función contesta desde la oscuridad como si hubiera estado esperando. En todo el programa no hay ni un `extrn strlen`.

#### Imagen
- Un libro abierto en el piso de un depósito oscuro; Supernova pronuncia un nombre y una sola página se enciende.

### Micro-misión R03-N04-P3 · El hueco negro

```meta
lugar: El Depósito sin Luz
personajes: Supernova, Sinapsis
criatura: orc
carta: siempre test | si dlsym da 0 y lo llamás, saltás a la dirección 0
recompensa: xp 20, oro 20
```

#### Escena
Nova pide una página que no existe. Le dan un papelito en blanco. Ella lo sigue… y el piso desaparece.

#### Gheco sugiere
Ejecutá y mirá la caída: el programa saltó a la dirección **0**. `dlsym` había avisado, devolviendo 0, pero nadie miró.

Entre el `mov r12, rax` y el resto van dos renglones: la pregunta y el salto a `.falta`.

#### Desafío
Revisá la respuesta de `dlsym` antes de llamar.

#### Pasos
1. Ejecutá y mirá dónde se cae.
2. Debajo de `mov     r12, rax`, agregá `test    rax, rax`.
3. Debajo, `jz      .falta`.
4. Ejecutá de nuevo.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn dlopen
extrn dlsym
extrn printf

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     rdi, [t_lib]
        mov     esi, 2
        call    dlopen
        mov     rdi, rax
        lea     rsi, [t_fun]
        call    dlsym
        mov     r12, rax

        lea     rdi, [t_fun]
        call    r12
        jmp     .listo
.falta:
        lea     rdi, [formato]
        lea     rsi, [t_fun]
        xor     eax, eax
        call    printf
.listo:

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
t_lib   db 'libc.so.6', 0
t_fun   db 'invocar_dragon', 0
formato db '%s: no esta en esta biblioteca.', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
invocar_dragon: no esta en esta biblioteca.
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn dlopen
extrn dlsym
extrn printf

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     rdi, [t_lib]
        mov     esi, 2
        call    dlopen
        mov     rdi, rax
        lea     rsi, [t_fun]
        call    dlsym
        mov     r12, rax
        test    rax, rax
        jz      .falta

        lea     rdi, [t_fun]
        call    r12
        jmp     .listo
.falta:
        lea     rdi, [formato]
        lea     rsi, [t_fun]
        xor     eax, eax
        call    printf
.listo:

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
t_lib   db 'libc.so.6', 0
t_fun   db 'invocar_dragon', 0
formato db '%s: no esta en esta biblioteca.', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Nova se frena justo en el borde, con un pie en el aire. —El papelito en blanco **era** la respuesta —dice. —Aprendiste a leerlo —dice Sinapsis.

#### Imagen
- Supernova se frena al borde de un hueco negro en el piso, agarrada de un estante; en su mano, un papelito en blanco con un cero.

### Micro-misión R03-N04-P4 · ¿Qué pasó?

```meta
lugar: El Depósito sin Luz
personajes: Supernova, Gheco
carta: dlerror | un texto que explica el último error de dlopen o dlsym
recompensa: xp 20, oro 20
```

#### Escena
Que no esté es una cosa. Saber **por qué** no está es otra.

#### Gheco sugiere
`dlerror` no recibe nada y devuelve en `RAX` la **dirección de un texto** con la explicación. Es el que ves en la terminal cuando un programa no encuentra una biblioteca.

Como es un texto, va con `%s`: su dirección, en `RSI`.

#### Desafío
Mostrá la explicación de `dlerror`.

#### Pasos
1. Buscá `call    ___` y completá con `dlerror`.
2. Buscá `mov     rsi, ___`: el texto quedó en `rax`.
3. Ejecutá y leé el mensaje.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn dlopen
extrn dlerror
extrn printf

section '.text' executable
main:
        push    rbp
        lea     rdi, [t_lib]
        mov     esi, 2
        call    dlopen
        test    rax, rax
        jnz     .listo

        call    ___                     ; RAX = la direccion del mensaje
        lea     rdi, [formato]
        mov     rsi, ___
        xor     eax, eax
        call    printf
.listo:

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
t_lib   db 'libportal.so', 0
formato db 'El deposito dice: %s', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
El deposito dice: libportal.so: cannot open shared object file: No such file or directory
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn dlopen
extrn dlerror
extrn printf

section '.text' executable
main:
        push    rbp
        lea     rdi, [t_lib]
        mov     esi, 2
        call    dlopen
        test    rax, rax
        jnz     .listo

        call    dlerror                 ; RAX = la direccion del mensaje
        lea     rdi, [formato]
        mov     rsi, rax
        xor     eax, eax
        call    printf
.listo:

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
t_lib   db 'libportal.so', 0
formato db 'El deposito dice: %s', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
*No such file or directory*: ese archivo no existe. —Es la frase más repetida de Linux —dice Sinapsis. —Ahora ya sé quién la dice —dice Nova.

#### Imagen
- Una placa de bronce se enciende en la oscuridad con un mensaje en inglés; Gheco la alumbra con la cola.

### Micro-misión R03-N04-P5 · El depósito de la otra orilla

```meta
lugar: El Depósito sin Luz
personajes: Supernova, Sinapsis
carta: LoadLibraryA | (nombre) → la manija de la DLL, o 0; GetLastError 126: no encontró el archivo
recompensa: xp 20, oro 20
```

#### Escena
El depósito de Windows tiene un portero que no explica: muestra **un número** y se cruza de brazos.

#### Gheco sugiere
`LoadLibraryA` recibe solo el nombre. Si devuelve 0, `GetLastError` dice por qué.

Hay que preguntarlo **enseguida**: cualquier otra llamada puede cambiar ese número. Por eso se guarda en `RBX` antes de llamar a `printf`.

#### Desafío
Abrí la DLL que falta y mostrá el número del error.

#### Pasos
1. Completá `invoke  ___, t_dll` con `LoadLibraryA`.
2. Completá `invoke  ___`, después del `jnz`, con `GetLastError`.
3. Ejecutá: 126 es «no encontré el archivo».

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  ___, t_dll     ; RAX = la manija, o 0
        test    rax, rax
        jnz     .listo
        invoke  ___                     ; enseguida
        mov     ebx, eax
        invoke  printf, formato, t_dll, rbx
.listo:

        invoke  exit, 0
        endf

section '.data' data readable writeable
t_dll   db 'portal.dll', 0
formato db '%s no se pudo cargar: error %d', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt, 'MSVCRT.DLL'
import  kernel32, LoadLibraryA, 'LoadLibraryA', \
                GetLastError, 'GetLastError'
import  msvcrt, printf, 'printf', \
                exit, 'exit'
```

#### Salida esperada
```
portal.dll no se pudo cargar: error 126
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  LoadLibraryA, t_dll     ; RAX = la manija, o 0
        test    rax, rax
        jnz     .listo
        invoke  GetLastError            ; enseguida
        mov     ebx, eax
        invoke  printf, formato, t_dll, rbx
.listo:

        invoke  exit, 0
        endf

section '.data' data readable writeable
t_dll   db 'portal.dll', 0
formato db '%s no se pudo cargar: error %d', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt, 'MSVCRT.DLL'
import  kernel32, LoadLibraryA, 'LoadLibraryA', \
                GetLastError, 'GetLastError'
import  msvcrt, printf, 'printf', \
                exit, 'exit'
```

#### Al superarla
—126 —dice Nova. El portero levanta una ceja: no esperaba que nadie se lo supiera.

#### Imagen
- Un portero hecho de placas azules, de brazos cruzados, sostiene un cartelito con el número 126; detrás, un depósito oscuro.

### Micro-misión R03-N04-P6 · La letra que falta

```meta
lugar: El Depósito sin Luz
personajes: Supernova, Gheco
criatura: skeleton
carta: la A del final | MessageBox no existe: son MessageBoxA (un byte por letra) y MessageBoxW (dos)
recompensa: xp 20, oro 20
```

#### Escena
Gheco grita: «¡MessageBox!». Nada. Lo dijo mil veces antes y siempre anduvo.

#### Gheco sugiere
Cuando usás `include 'api/user32.inc'`, ese archivo importa `MessageBoxA` y te deja llamarla `MessageBox`: te lo traduce.

`GetProcAddress` no traduce nada: hay que darle el nombre **exacto** de la DLL. Con la A, porque nuestros textos tienen un byte por letra.

Al final, `FreeLibrary` (soltar la biblioteca) le avisa a Windows que ya no la usás.

#### Desafío
Pedí la función por su nombre completo.

#### Pasos
1. Ejecutá: dice que no está.
2. En los datos, cambiá `'MessageBox'` por `'MessageBoxA'`.
3. Ejecutá de nuevo.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  LoadLibraryA, t_dll
        mov     rbx, rax
        invoke  GetProcAddress, rbx, t_fun
        lea     rsi, [t_si]
        test    rax, rax
        jnz     .decir
        lea     rsi, [t_no]
.decir:
        invoke  printf, rsi, t_fun
        invoke  FreeLibrary, rbx

        invoke  exit, 0
        endf

section '.data' data readable writeable
t_dll   db 'user32.dll', 0
t_fun   db 'MessageBox', 0
t_si    db '%s: la encontre.', 10, 0
t_no    db '%s: no esta en la DLL.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt, 'MSVCRT.DLL'
import  kernel32, LoadLibraryA, 'LoadLibraryA', \
                GetProcAddress, 'GetProcAddress', \
                FreeLibrary, 'FreeLibrary', \
                GetLastError, 'GetLastError'
import  msvcrt, printf, 'printf', \
                exit, 'exit'
```

#### Salida esperada
```
MessageBoxA: la encontre.
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  LoadLibraryA, t_dll
        mov     rbx, rax
        invoke  GetProcAddress, rbx, t_fun
        lea     rsi, [t_si]
        test    rax, rax
        jnz     .decir
        lea     rsi, [t_no]
.decir:
        invoke  printf, rsi, t_fun
        invoke  FreeLibrary, rbx

        invoke  exit, 0
        endf

section '.data' data readable writeable
t_dll   db 'user32.dll', 0
t_fun   db 'MessageBoxA', 0
t_si    db '%s: la encontre.', 10, 0
t_no    db '%s: no esta en la DLL.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt, 'MSVCRT.DLL'
import  kernel32, LoadLibraryA, 'LoadLibraryA', \
                GetProcAddress, 'GetProcAddress', \
                FreeLibrary, 'FreeLibrary', \
                GetLastError, 'GetLastError'
import  msvcrt, printf, 'printf', \
                exit, 'exit'
```

#### Al superarla
—Todo este tiempo tenía apellido —dice Gheco. —Y una hermana, la W —dice Sinapsis—. Habla todos los alfabetos.

#### Imagen
- Dos libros gemelos en un estante, uno con una «A» dorada en el lomo y otro con una «W»; Gheco mira de uno a otro.

### Micro-misión R03-N04-P7 · ¿Puedo funcionar acá?

```meta
lugar: El Depósito sin Luz
personajes: Supernova, Sinapsis
carta: revisar requisitos | una tabla de nombres terminada en 0 y un dlsym para cada uno
recompensa: xp 20, oro 20
```

#### Escena
Antes de una expedición se revisa la mochila. Antes de usar funciones nuevas, se revisa el sistema.

#### Gheco sugiere
Hay una **tabla de direcciones** de textos, terminada en 0. Es el truco de siempre: leer la que sigue, y si es 0, terminar.

`nombres` tiene direcciones de 8 bytes: la que toca es `[r12 + r13*8]`.

#### Desafío
Revisá cuáles de las cuatro funciones tiene esta libc.

#### Pasos
1. Completá `mov     rsi, [r12 + ___]` con `r13*8`.
2. Debajo del `test    rsi, rsi`, completá el salto con `jz`: la tabla se terminó.
3. Ejecutá: hay una que no existe.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn dlopen
extrn dlsym
extrn printf

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     rdi, [t_libc]
        mov     esi, 2
        call    dlopen
        mov     rbx, rax                ; la libc
        lea     r12, [nombres]          ; la tabla
        xor     r13d, r13d              ; el renglon
.otro:
        mov     rsi, [r12 + ___]
        test    rsi, rsi
        ___      .listo
        mov     rdi, rbx
        call    dlsym
        lea     rdi, [f_si]
        test    rax, rax
        jnz     .mostrar
        lea     rdi, [f_no]
.mostrar:
        mov     rsi, [r12 + r13*8]
        xor     eax, eax
        call    printf
        inc     r13
        jmp     .otro
.listo:

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
t_libc  db 'libc.so.6', 0
f_si    db '%-16s si', 10, 0
f_no    db '%-16s NO', 10, 0
nombres dq n1, n2, n3, n4, 0            ; la tabla termina en 0
n1      db 'printf', 0
n2      db 'getrandom', 0
n3      db 'memfd_create', 0
n4      db 'abrir_portal', 0

section '.note.GNU-stack'
```

#### Salida esperada
```
printf           si
getrandom        si
memfd_create     si
abrir_portal     NO
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn dlopen
extrn dlsym
extrn printf

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     rdi, [t_libc]
        mov     esi, 2
        call    dlopen
        mov     rbx, rax                ; la libc
        lea     r12, [nombres]          ; la tabla
        xor     r13d, r13d              ; el renglon
.otro:
        mov     rsi, [r12 + r13*8]
        test    rsi, rsi
        jz      .listo
        mov     rdi, rbx
        call    dlsym
        lea     rdi, [f_si]
        test    rax, rax
        jnz     .mostrar
        lea     rdi, [f_no]
.mostrar:
        mov     rsi, [r12 + r13*8]
        xor     eax, eax
        call    printf
        inc     r13
        jmp     .otro
.listo:

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
t_libc  db 'libc.so.6', 0
f_si    db '%-16s si', 10, 0
f_no    db '%-16s NO', 10, 0
nombres dq n1, n2, n3, n4, 0            ; la tabla termina en 0
n1      db 'printf', 0
n2      db 'getrandom', 0
n3      db 'memfd_create', 0
n4      db 'abrir_portal', 0

section '.note.GNU-stack'
```

#### Al superarla
—Tres de cuatro —dice Nova—. Abrir portales, por ahora, no. En la oscuridad, un susurro repite el nombre despacio, como si lo anotara: «a-brir… por-tal…».

#### Imagen
- Una lista de control de luz con tres tildes y una cruz; al fondo, dos puntos de luz pálida entre los estantes.

### Micro-misión R03-N04-P8 · La función que llega más tarde

```meta
lugar: El Depósito sin Luz
personajes: Supernova, Gheco
carta: GetProcAddress + call registro | en Windows, la llamada a mano lleva su sombra
recompensa: xp 25, oro 25
```

#### Escena
Windows 7 trajo funciones que XP no tenía. Un buen programa pregunta, y si no está, usa la vieja.

#### Gheco sugiere
`GetTickCount64` dice cuántos milisegundos lleva prendida la PC, en 64 bits. Como el número cambia siempre, acá mostramos solo si la encontramos y si contestó algo.

Adentro de un `frame`, la sombra ya está reservada: alcanza con `call rbx`.

#### Desafío
Guardá la dirección y llamala.

#### Pasos
1. Completá `mov     rbx, ___` con `rax`: la dirección que encontró.
2. Completá `call    ___` con `rbx`.
3. Ejecutá.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  LoadLibraryA, t_dll
        invoke  GetProcAddress, rax, t_fun
        test    rax, rax
        jz      .vieja
        mov     rbx, ___
        call    ___                     ; RAX = los milisegundos
        test    rax, rax
        jz      .vieja
        invoke  printf, t_nueva
        jmp     .listo
.vieja:
        invoke  printf, t_vieja
.listo:

        invoke  exit, 0
        endf

section '.data' data readable writeable
t_dll   db 'kernel32.dll', 0
t_fun   db 'GetTickCount64', 0
t_nueva db 'Uso la nueva, de 64 bits.', 10, 0
t_vieja db 'Uso la vieja, de 32.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt, 'MSVCRT.DLL'
import  kernel32, LoadLibraryA, 'LoadLibraryA', \
                GetProcAddress, 'GetProcAddress'
import  msvcrt, printf, 'printf', \
                exit, 'exit'
```

#### Salida esperada
```
Uso la nueva, de 64 bits.
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  LoadLibraryA, t_dll
        invoke  GetProcAddress, rax, t_fun
        test    rax, rax
        jz      .vieja
        mov     rbx, rax
        call    rbx                     ; RAX = los milisegundos
        test    rax, rax
        jz      .vieja
        invoke  printf, t_nueva
        jmp     .listo
.vieja:
        invoke  printf, t_vieja
.listo:

        invoke  exit, 0
        endf

section '.data' data readable writeable
t_dll   db 'kernel32.dll', 0
t_fun   db 'GetTickCount64', 0
t_nueva db 'Uso la nueva, de 64 bits.', 10, 0
t_vieja db 'Uso la vieja, de 32.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt, 'MSVCRT.DLL'
import  kernel32, LoadLibraryA, 'LoadLibraryA', \
                GetProcAddress, 'GetProcAddress'
import  msvcrt, printf, 'printf', \
                exit, 'exit'
```

#### Al superarla
El mismo programa, en una máquina vieja y en una nueva, da lo mejor que cada una tiene. Nova sale del depósito. Algo, atrás, apaga la luz que ella había prendido.

#### Imagen
- Dos máquinas lado a lado, una antigua y una brillante; el mismo programa corre en las dos.
- En la puerta del depósito, una mano pálida con guante gris apoyada en el marco.

## R03-N05 · Tu propia biblioteca: un libro con tu nombre

```meta
tipo: tema
criatura: orc
padre: R03-N04
precio: 0
temas: maq.bibliotecas, prog.modulos
usa: maq.direcciones, maq.ejecutables, prog.funciones, prog.cadenas
```

### Crónica

En el piso más alto de la ciudad hay un estante vacío. Tiene una placa de bronce: **NOVA**.

—Ya sabés pedir —dice Sinapsis—. Ahora escribí **tu** libro. Uno que cualquiera pueda pedir: un programa en C, en Python, en lo que sea. No van a saber que está escrito en ensamblador. Solo van a ver tus funciones, con sus nombres.

Nova acaricia la placa. El libro de la libc, en su hombro, le hace un lugar.

### Objetivos

Escribir una **biblioteca compartida**: `libnova.so` en Linux y `nova.dll` en Windows. Entender la **tabla de
exportaciones**, por qué todo va relativo a `RIP` y cómo encuentra el programa su biblioteca.

### Antes de empezar

- `public`, `extrn` y el enlazador.
- Las direcciones relativas a `RIP` (`lea`).
- Cómo busca nombres el cargador.

### Explicación

#### Qué tiene de distinto
Una biblioteca compartida es casi un ejecutable: una `.so` es un ELF y una DLL es un PE. Con dos diferencias:
- **No arranca sola.** La carga otro programa.
- Trae una **tabla de exportaciones**: la lista de funciones que ofrece, con su nombre y su dirección. Es lo que leen el cargador, `dlsym` y `GetProcAddress`.

| | Linux | Windows |
|---|---|---|
| El archivo | `libnova.so` | `nova.dll` |
| Qué arma fasm | un objeto | **la DLL entera** (`format PE64 DLL`) |
| Quién lo termina | `gcc -shared nova.o -o libnova.so` | nadie más |
| Cómo se ofrece una función | `public nova_sumar` | `export 'NOVA.DLL', nova_sumar, 'nova_sumar'` |
| Al cargarla | nada | Windows llama a **`DllMain`** |

**En el tablero** hay dos archivos. El que es biblioteca lo dice arriba:
```asm
; biblioteca: libnova.so
; enlazar: gcc -shared
```
El otro programa se ve arriba del tablero, para leer.

#### No sabés dónde te van a poner
La biblioteca de un programa puede caer en cualquier dirección. Por eso adentro **todo es relativo a `RIP`**: `lea rax, [saludo]` es «tantos bytes más adelante de donde estoy», y anda en cualquier lado. `mov eax, saludo` clavaría una dirección fija, y gcc no lo acepta. (Con `mov rax, saludo` protesta, pero lo deja pasar: obliga al cargador a corregir la orden cada vez. Con `lea` no hace falta nada de eso.)

#### Encontrarla al enlazar y encontrarla al arrancar
```
gcc -no-pie main.o -L. -lnova -Wl,-rpath,'$ORIGIN' -o main
```
Son **dos** momentos distintos, y los dos hacen falta:
- **Al enlazar:** `-lnova` busca `libnova.so` (el `lib` y el `.so` los pone solo), y `-L.` le dice que busque también en esta carpeta.
- **Al arrancar:** `-Wl,-rpath,'$ORIGIN'` deja anotado en el programa «buscá las bibliotecas **al lado tuyo**». `$ORIGIN` es la carpeta del programa.

Y **el orden importa**: las `-l` van **después** del objeto que las usa. gcc lee de izquierda a derecha; si la biblioteca pasa primero, nadie le pidió nada todavía y la saltea.

En el tablero, `%o` es tu objeto y `%e`, el ejecutable: sirven para poder elegir el orden.

En Windows es más sencillo: la DLL se busca primero en la carpeta del programa.

#### `DllMain`
Windows llama a esa función cuando un programa carga la DLL. Devolver **1** es «estoy lista»; con **0**, Windows cancela la carga. Aunque no tengas nada que preparar, hay que contestar 1.

La DLL lleva también una sección `.reloc`, las **reubicaciones**: la lista de direcciones a corregir si Windows la pone en otro lugar. La nuestra no tiene ninguna, pero la sección tiene que estar.

### Código de ejemplo

`main.asm`
```asm
; enlazar: gcc -no-pie %o -L. -lnova -Wl,-rpath,'$ORIGIN' -o %e
format ELF64

public main
extrn printf
extrn nova_version
extrn nova_saludo
extrn nova_sumar

section '.text' executable
main:
        push    rbx
        call    nova_version
        lea     rdi, [f_version]
        mov     rsi, rax
        xor     eax, eax
        call    printf

        call    nova_saludo
        lea     rdi, [f_saludo]
        mov     rsi, rax
        xor     eax, eax
        call    printf

        mov     edi, 40
        mov     esi, 2
        call    nova_sumar
        lea     rdi, [f_sumar]
        mov     rsi, rax
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
f_version   db 'version %ld', 10, 0
f_saludo    db '%s', 10, 0
f_sumar     db '40 + 2 = %ld', 10, 0

section '.note.GNU-stack'
```

`nova.asm`
```asm
; biblioteca: libnova.so
; enlazar: gcc -shared
format ELF64

public nova_version
public nova_saludo
public nova_sumar

section '.text' executable
; int64_t nova_version(void)
nova_version:
        mov     eax, 1
        ret

; const char *nova_saludo(void): la direccion de un texto que vive en la biblioteca
nova_saludo:
        lea     rax, [saludo]           ; relativa a RIP: anda donde la carguen
        ret

; int64_t nova_sumar(int64_t a, int64_t b)
nova_sumar:
        lea     rax, [rdi + rsi]
        ret

section '.data' writeable
saludo  db 'Hola, soy el libro de Nova.', 0

section '.note.GNU-stack'
```

### Salida esperada

```
version 1
Hola, soy el libro de Nova.
40 + 2 = 42
```

### ¿Para qué sirve?

Todo lo que instalás con un «paquete» de una biblioteca es esto. Actualizarla arregla a la vez a todos los programas que la usan, sin volver a armarlos. Y el contrato es el **nombre**: si lo cambiás, todos esos programas dejan de arrancar.

**En tu compu (Linux):**
```
fasm2 nova.asm nova.o
gcc -shared nova.o -o libnova.so
fasm2 main.asm main.o
gcc -no-pie main.o -L. -lnova -Wl,-rpath,'$ORIGIN' -o main
./main
```
Para ver qué ofrece: `nm -D --defined-only libnova.so`. **En Windows:** `fasm2 nova.asm nova.dll`, `fasm2 main.asm main.exe` y `main.exe`, con los dos archivos en la misma carpeta.

### Errores habituales

**Liche: `-lnova` antes del objeto.** *undefined reference to `nova_sumar'*, aunque la biblioteca esté ahí.

**Orco: sin el `-rpath`.** Enlaza bien y no arranca: *error while loading shared libraries: libnova.so: cannot open shared object file*.

**Ogro: `DllMain` devuelve 0.** Windows cancela la carga, aunque todo lo demás esté perfecto.

**Esqueleto: exportar con otro nombre.** El programa pide `nova_sumar` y la DLL ofrece `nova_suma`.

### Prueba del sello

- ¿Qué tiene una biblioteca compartida que no tiene un ejecutable común?
- ¿Para qué sirve `-L.`? ¿Y el `-rpath`? ¿En qué momento actúa cada uno?
- ¿Por qué adentro de una biblioteca se usa `lea` y no `mov` para una dirección?
- ¿Qué tiene que devolver `DllMain`?
- ¿Qué significa que el nombre es un contrato?

### Micro-misión R03-N05-P1 · La primera página

```meta
lugar: El Estante con tu Nombre
personajes: Supernova, Sinapsis
carta: biblioteca compartida | gcc -shared: un archivo con funciones que cargan otros programas
recompensa: xp 20, oro 20
```

#### Escena
El estante está vacío. Nova apoya la mano en la primera hoja en blanco. ¿Qué escribir? Algo chico. Algo que ande.

#### Gheco sugiere
Ahora el editor tiene **`nova.asm`**: la biblioteca. `main.asm`, arriba del tablero, es el programa que la usa.

La función recibe dos números (`RDI` y `RSI`) y devuelve la suma. `lea rax, [a + b]` suma y deja el resultado en un solo paso.

#### Desafío
Completá `nova_sumar` y ofrecela con su nombre.

#### Pasos
1. Completá `public  ___` con `nova_sumar`.
2. Completá `lea     rax, [rdi + ___]` con `rsi`.
3. Ejecutá: el programa carga **tu** biblioteca.
4. Mirá la pestaña **Bibliotecas**: `libnova.so` está ahí, marcada como tuya.

#### Código inicial
```asm
; biblioteca: libnova.so
; enlazar: gcc -shared
format ELF64

public  ___

section '.text' executable
; int64_t nova_sumar(int64_t a, int64_t b)
nova_sumar:
        lea     rax, [rdi + ___]
        ret

section '.note.GNU-stack'
```

#### Archivo
nova.asm

#### Archivos
main.asm
```asm
; enlazar: gcc -no-pie %o -L. -lnova -Wl,-rpath,'$ORIGIN' -o %e
format ELF64

public main
extrn printf
extrn nova_sumar

section '.text' executable
main:
        push    rbx
        mov     edi, 40
        mov     esi, 2
        call    nova_sumar
        lea     rdi, [formato]
        mov     rsi, rax
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
formato db 'El libro de Nova dice %ld', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
El libro de Nova dice 42
```

#### Solución
```asm
; biblioteca: libnova.so
; enlazar: gcc -shared
format ELF64

public  nova_sumar

section '.text' executable
; int64_t nova_sumar(int64_t a, int64_t b)
nova_sumar:
        lea     rax, [rdi + rsi]
        ret

section '.note.GNU-stack'
```

#### Al superarla
El libro es finito: una sola página. Pero está en el estante, al lado de la libc, y alguien lo acaba de pedir.

#### Imagen
- Un estante altísimo con una placa de bronce que dice NOVA; Supernova coloca un librito delgado de tapa cian.
- El libro de la libc, enorme, le hace lugar.

### Micro-misión R03-N05-P2 · Primero el que pide

```meta
lugar: El Estante con tu Nombre
personajes: Supernova, Gheco
criatura: skeleton
carta: el orden de -l | las bibliotecas van después del objeto que las usa
recompensa: xp 20, oro 20
```

#### Escena
El enlazador recorre la fila una sola vez, de punta a punta. «¿Alguien necesita el libro de Nova?». Nadie contesta: Nova todavía está última.

#### Gheco sugiere
gcc lee de izquierda a derecha. Cuando llega a `-lnova`, se fija si alguien le pidió algo de ahí. Si tu objeto (`%o`) todavía no pasó, **nadie pidió nada** y la biblioteca se saltea.

La regla: primero los objetos, después las bibliotecas.

#### Desafío
Poné la biblioteca después del objeto.

#### Pasos
1. Ejecutá y leé el error del enlazador.
2. En el primer renglón, llevá `%o` adelante: justo después de `-no-pie`.
3. Tiene que quedar `gcc -no-pie %o -L. -lnova …`.
4. Ejecutá.

#### Código inicial
```asm
; enlazar: gcc -no-pie -L. -lnova %o -Wl,-rpath,'$ORIGIN' -o %e
format ELF64

public main
extrn printf
extrn nova_version

section '.text' executable
main:
        push    rbx
        call    nova_version
        lea     rdi, [formato]
        mov     rsi, rax
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
formato db 'Libro de Nova, edicion %ld', 10, 0

section '.note.GNU-stack'
```

#### Archivos
nova.asm
```asm
; biblioteca: libnova.so
; enlazar: gcc -shared
format ELF64

public nova_version
public nova_saludo
public nova_sumar

section '.text' executable
; int64_t nova_version(void)
nova_version:
        mov     eax, 1
        ret

; const char *nova_saludo(void): la direccion de un texto que vive en la biblioteca
nova_saludo:
        lea     rax, [saludo]           ; relativa a RIP: anda donde la carguen
        ret

; int64_t nova_sumar(int64_t a, int64_t b)
nova_sumar:
        lea     rax, [rdi + rsi]
        ret

section '.data' writeable
saludo  db 'Hola, soy el libro de Nova.', 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Libro de Nova, edicion 1
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -L. -lnova -Wl,-rpath,'$ORIGIN' -o %e
format ELF64

public main
extrn printf
extrn nova_version

section '.text' executable
main:
        push    rbx
        call    nova_version
        lea     rdi, [formato]
        mov     rsi, rax
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
formato db 'Libro de Nova, edicion %ld', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
—¿El código estaba bien? —Perfecto. —¿La biblioteca estaba? —Ahí mismo. —¿Entonces? —El orden —dice Nova—. Solo el orden.

#### Imagen
- Una fila frente a un mostrador; un empleado con una lupa pasa de izquierda a derecha y saltea un libro porque la persona que lo necesita está última.

### Micro-misión R03-N05-P3 · Buscalo al lado

```meta
lugar: El Estante con tu Nombre
personajes: Supernova, Sinapsis
criatura: orc
carta: -rpath,'$ORIGIN' | anota en el programa: al arrancar, buscá las bibliotecas en tu carpeta
recompensa: xp 20, oro 20
```

#### Escena
Ensambla. Enlaza. Y al arrancar: «no encuentro libnova.so». Está **en la misma mesa**.

#### Gheco sugiere
Enlazar y arrancar son dos momentos. `-L. -lnova` sirvió para enlazar; cuando el programa arranca, `ld-linux` busca por su cuenta, en las carpetas del sistema. La tuya no está entre esas.

`-Wl,-rpath,'$ORIGIN'` deja anotado adentro del programa dónde buscar. `-Wl,` quiere decir «esto es para el enlazador»; va todo junto, **sin espacios**.

#### Desafío
Anotale al programa que busque al lado suyo.

#### Pasos
1. Ejecutá: el que se queja ahora es el cargador.
2. En el primer renglón, después de `-lnova`, agregá `-Wl,-rpath,'$ORIGIN'`.
3. Dejá un espacio antes y otro después.
4. Ejecutá.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -L. -lnova -o %e
format ELF64

public main
extrn puts
extrn nova_saludo

section '.text' executable
main:
        push    rbx
        call    nova_saludo
        mov     rdi, rax                ; el texto que vive en la biblioteca
        call    puts                    ; lo muestra y baja de renglon

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
nada    db 0

section '.note.GNU-stack'
```

#### Archivos
nova.asm
```asm
; biblioteca: libnova.so
; enlazar: gcc -shared
format ELF64

public nova_version
public nova_saludo
public nova_sumar

section '.text' executable
; int64_t nova_version(void)
nova_version:
        mov     eax, 1
        ret

; const char *nova_saludo(void): la direccion de un texto que vive en la biblioteca
nova_saludo:
        lea     rax, [saludo]           ; relativa a RIP: anda donde la carguen
        ret

; int64_t nova_sumar(int64_t a, int64_t b)
nova_sumar:
        lea     rax, [rdi + rsi]
        ret

section '.data' writeable
saludo  db 'Hola, soy el libro de Nova.', 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Hola, soy el libro de Nova.
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -L. -lnova -Wl,-rpath,'$ORIGIN' -o %e
format ELF64

public main
extrn puts
extrn nova_saludo

section '.text' executable
main:
        push    rbx
        call    nova_saludo
        mov     rdi, rax                ; el texto que vive en la biblioteca
        call    puts                    ; lo muestra y baja de renglon

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
nada    db 0

section '.note.GNU-stack'
```

#### Al superarla
El libro se presenta. —La cantidad de gente que se topa con ese error —dice Sinapsis— es incontable. —Y todos lo tenían al lado —dice Nova.

#### Imagen
- Supernova busca con un catalejo a lo lejos mientras el libro cian está apoyado en la mesa, justo a su lado; Gheco lo señala.

### Micro-misión R03-N05-P4 · No sé dónde voy a caer

```meta
lugar: El Estante con tu Nombre
personajes: Supernova, Sinapsis
criatura: goblin
carta: lea, no mov | en una biblioteca las direcciones van relativas a RIP
recompensa: xp 20, oro 20
```

#### Escena
El libro de Nova quiere decir dónde está su propio texto. Pero cada vez lo ponen en un estante distinto.

#### Gheco sugiere
`mov eax, saludo` escribe una dirección **fija** adentro de la orden. Una biblioteca no puede tener eso: no sabe dónde va a estar.

`lea rax, [saludo]` escribe **la distancia** desde la orden hasta el texto. Esa no cambia nunca, porque viajan juntos.

#### Desafío
Devolvé la dirección del texto de forma relativa.

#### Pasos
1. Ejecutá y leé la queja de gcc.
2. Cambiá `mov     eax, saludo` por `lea     rax, [saludo]`, con corchetes.
3. Ejecutá.

#### Código inicial
```asm
; biblioteca: libnova.so
; enlazar: gcc -shared
format ELF64

public nova_saludo

section '.text' executable
; const char *nova_saludo(void)
nova_saludo:
        mov     eax, saludo
        ret

section '.data' writeable
saludo  db 'Estoy donde me pusieron.', 0

section '.note.GNU-stack'
```

#### Archivo
nova.asm

#### Archivos
main.asm
```asm
; enlazar: gcc -no-pie %o -L. -lnova -Wl,-rpath,'$ORIGIN' -o %e
format ELF64

public main
extrn puts
extrn nova_saludo

section '.text' executable
main:
        push    rbx
        call    nova_saludo
        mov     rdi, rax
        call    puts

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
nada    db 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Estoy donde me pusieron.
```

#### Solución
```asm
; biblioteca: libnova.so
; enlazar: gcc -shared
format ELF64

public nova_saludo

section '.text' executable
; const char *nova_saludo(void)
nova_saludo:
        lea     rax, [saludo]
        ret

section '.data' writeable
saludo  db 'Estoy donde me pusieron.', 0

section '.note.GNU-stack'
```

#### Al superarla
—«Tres pasos a mi derecha» —dice Nova—. Eso vale en cualquier estante. —Lo que viaja junto no se pierde —dice Sinapsis, y se le enciende un poquito el bronce.

#### Imagen
- Un libro vuela entre estantes; de una de sus páginas sale una flecha corta y fija hacia otra página del mismo libro.

### Micro-misión R03-N05-P5 · Escribir en el cuaderno ajeno

```meta
lugar: El Estante con tu Nombre
personajes: Supernova, Gheco
carta: la misma memoria | la biblioteca y el programa comparten la memoria: una dirección vale para los dos
recompensa: xp 20, oro 20
```

#### Escena
Un lector le pasa su cuaderno al libro: «¿me lo pasás en limpio?». El libro escribe **en el cuaderno del lector**.

#### Gheco sugiere
La biblioteca y el programa viven en el **mismo proceso**: la dirección que te pasan sirve tal cual.

De minúscula a mayúscula hay 32 de diferencia: `sub cl, 32`. Y hay que **guardar** la letra donde estaba: `mov [rdi], cl`.

#### Desafío
Guardá cada letra cambiada en el texto del que llamó.

#### Pasos
1. Completá `sub     cl, ___` con `32`.
2. Completá `mov     ___, cl` con `[rdi]`.
3. Ejecutá.

#### Código inicial
```asm
; biblioteca: libnova.so
; enlazar: gcc -shared
format ELF64

public nova_mayusculas

section '.text' executable
; int64_t nova_mayusculas(char *texto): cambia el texto de quien llama
nova_mayusculas:
        xor     eax, eax                ; cuantas cambio
.letra:
        mov     cl, [rdi]
        test    cl, cl
        jz      .fin
        cmp     cl, 'a'
        jb      .siguiente
        cmp     cl, 'z'
        ja      .siguiente
        sub     cl, ___
        mov     ___, cl
        inc     rax
.siguiente:
        inc     rdi
        jmp     .letra
.fin:
        ret

section '.note.GNU-stack'
```

#### Archivo
nova.asm

#### Archivos
main.asm
```asm
; enlazar: gcc -no-pie %o -L. -lnova -Wl,-rpath,'$ORIGIN' -o %e
format ELF64

public main
extrn printf
extrn nova_mayusculas

section '.text' executable
main:
        push    rbx
        lea     rdi, [cuaderno]
        call    nova_mayusculas
        lea     rdi, [formato]
        lea     rsi, [cuaderno]
        mov     rdx, rax
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
cuaderno db 'el taller de los reinos', 0
formato  db '%s (%ld letras)', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
EL TALLER DE LOS REINOS (19 letras)
```

#### Solución
```asm
; biblioteca: libnova.so
; enlazar: gcc -shared
format ELF64

public nova_mayusculas

section '.text' executable
; int64_t nova_mayusculas(char *texto): cambia el texto de quien llama
nova_mayusculas:
        xor     eax, eax                ; cuantas cambio
.letra:
        mov     cl, [rdi]
        test    cl, cl
        jz      .fin
        cmp     cl, 'a'
        jb      .siguiente
        cmp     cl, 'z'
        ja      .siguiente
        sub     cl, 32
        mov     [rdi], cl
        inc     rax
.siguiente:
        inc     rdi
        jmp     .letra
.fin:
        ret

section '.note.GNU-stack'
```

#### Al superarla
El cuaderno vuelve a su dueño, en mayúsculas prolijas. —¿Y si me pasan una dirección mala? —pregunta Nova. —Se cae **él**, adentro tuyo —dice Sinapsis—. Y te van a echar la culpa a vos.

#### Imagen
- Un libro con un brazo de luz escribe sobre el cuaderno de otro personaje, que lo mira encantado.

### Micro-misión R03-N05-P6 · ¿Estás lista?

```meta
lugar: El Estante con tu Nombre
personajes: Supernova, Sinapsis
criatura: ogre
carta: DllMain | Windows la llama al cargar la DLL: 1 es «estoy lista»; 0 cancela la carga
recompensa: xp 20, oro 20
```

#### Escena
Del lado de Windows, el empleado le pregunta al libro nuevo: «¿Estás listo?». El libro no contesta. El empleado lo devuelve a la caja.

#### Gheco sugiere
`DllMain` corre **antes** que el programa. Windows mira `EAX`: con 0, entiende «no me pude preparar», y el programa que pidió la DLL ni arranca.

`xor eax, eax` es 0. Hace falta un 1.

Las secciones de abajo son las dos de toda DLL: `export` es la lista de funciones que ofrece, y `fixups` (correcciones), la de direcciones a corregir si Windows la carga en otro lugar; acá está vacía. `discardable` quiere decir que, una vez cargada, se puede tirar.

#### Desafío
Contestale a Windows que todo está bien.

#### Pasos
1. Ejecutá y leé por qué no arranca.
2. En `DllMain`, cambiá `xor     eax, eax` por `mov     eax, 1`.
3. Ejecutá.

#### Código inicial
```asm
; biblioteca: nova.dll
format PE64 DLL
entry DllMain
include 'win64a.inc'

section '.text' code readable executable
DllMain:
        xor     eax, eax                ; lo que se le contesta a Windows
        ret

; int64_t nova_version(void)
nova_version:
        mov     eax, 1
        ret

section '.edata' export data readable
export  'NOVA.DLL', \
        nova_version, 'nova_version'

section '.reloc' fixups data readable discardable
        if $ = $$
                dd 0, 8                 ; nada que corregir
        end if
```

#### Archivo
nova.asm

#### Archivos
main.asm
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  nova_version
        invoke  printf, formato, rax

        invoke  exit, 0
        endf

section '.data' data readable writeable
formato db 'nova.dll, version %lld', 10, 0

section '.idata' import data readable
library nova, 'NOVA.DLL', \
        msvcrt, 'MSVCRT.DLL'
import  nova, nova_version, 'nova_version'
import  msvcrt, printf, 'printf', \
                exit, 'exit'
```

#### Salida esperada
```
nova.dll, version 1
```

#### Solución
```asm
; biblioteca: nova.dll
format PE64 DLL
entry DllMain
include 'win64a.inc'

section '.text' code readable executable
DllMain:
        mov     eax, 1                  ; TRUE: todo bien
        ret

; int64_t nova_version(void)
nova_version:
        mov     eax, 1
        ret

section '.edata' export data readable
export  'NOVA.DLL', \
        nova_version, 'nova_version'

section '.reloc' fixups data readable discardable
        if $ = $$
                dd 0, 8                 ; nada que corregir
        end if
```

#### Al superarla
—Estoy lista —dice el libro, con la voz de Nova. El empleado toca el timbre.

#### Imagen
- El empleado de placas azules se inclina sobre un librito cian y acerca la oreja; el librito brilla con un «1».

### Micro-misión R03-N05-P7 · El contrato es el nombre

```meta
lugar: El Estante con tu Nombre
personajes: Supernova, Gheco
criatura: skeleton
carta: export | etiqueta, 'nombre': lo que vale afuera es el texto
recompensa: xp 20, oro 20
```

#### Escena
En la tapa dice `nova_suma`. El lector pide `nova_sumar`. Están uno enfrente del otro y no se encuentran.

#### Gheco sugiere
En `export`, cada función va de a pares: la **etiqueta** (tu código) y el **nombre** entre comillas (lo que ven los demás). Pueden ser distintos, pero el que importa es el segundo.

Hay programas hechos que ya piden `nova_sumar`. No se cambia el programa: se cumple el contrato.

#### Desafío
Exportá la función con el nombre que piden.

#### Pasos
1. Ejecutá y leé qué nombre falta.
2. En `export`, cambiá `'nova_suma'` por `'nova_sumar'`.
3. Ejecutá.

#### Código inicial
```asm
; biblioteca: nova.dll
format PE64 DLL
entry DllMain
include 'win64a.inc'

section '.text' code readable executable
DllMain:
        mov     eax, 1                  ; TRUE: todo bien
        ret

; int64_t nova_sumar(int64_t a, int64_t b)     RCX y RDX
nova_sumar:
        lea     rax, [rcx + rdx]
        ret

section '.edata' export data readable
export  'NOVA.DLL', \
        nova_sumar, 'nova_suma'

section '.reloc' fixups data readable discardable
        if $ = $$
                dd 0, 8                 ; nada que corregir
        end if
```

#### Archivo
nova.asm

#### Archivos
main.asm
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  nova_sumar, 1999, 27
        invoke  printf, formato, rax

        invoke  exit, 0
        endf

section '.data' data readable writeable
formato db 'La DLL dice %lld', 10, 0

section '.idata' import data readable
library nova, 'NOVA.DLL', \
        msvcrt, 'MSVCRT.DLL'
import  nova, nova_sumar, 'nova_sumar'
import  msvcrt, printf, 'printf', \
                exit, 'exit'
```

#### Salida esperada
```
La DLL dice 2026
```

#### Solución
```asm
; biblioteca: nova.dll
format PE64 DLL
entry DllMain
include 'win64a.inc'

section '.text' code readable executable
DllMain:
        mov     eax, 1                  ; TRUE: todo bien
        ret

; int64_t nova_sumar(int64_t a, int64_t b)     RCX y RDX
nova_sumar:
        lea     rax, [rcx + rdx]
        ret

section '.edata' export data readable
export  'NOVA.DLL', \
        nova_sumar, 'nova_sumar'

section '.reloc' fixups data readable discardable
        if $ = $$
                dd 0, 8                 ; nada que corregir
        end if
```

#### Al superarla
Una letra. La erre encaja en la tapa y el lector se lleva el libro contento. En el suelo queda la etiqueta vieja. Un rato después ya no está.

#### Imagen
- Supernova agrega una letra R de luz en la tapa de un libro; un lector espera con la mano extendida.
- Una mano con guante gris asoma entre dos estantes y se lleva una etiqueta del piso.

### Micro-misión R03-N05-P8 · Pedir tu libro a ciegas

```meta
lugar: El Estante con tu Nombre
personajes: Supernova, Sinapsis
carta: dlopen('./libnova.so') | con una barra, dlopen va directo a ese archivo
recompensa: xp 20, oro 20
```

#### Escena
Este programa no nombra a la biblioteca en ningún comando. La va a buscar él, con sus pies.

#### Gheco sugiere
Como en el depósito: `dlopen`, `dlsym` y `call`. La diferencia es que ahora la biblioteca es **tuya**.

Con una barra en el nombre, `dlopen` no busca en ningún lado: va a ese archivo. `./` es «esta carpeta».

Fijate que el renglón de enlazar no dice `-lnova` por ninguna parte.

#### Desafío
Abrí tu biblioteca y pedile `nova_version`.

#### Pasos
1. Completá `t_lib   db '___', 0` con `./libnova.so`.
2. Completá `t_fun   db '___', 0` con `nova_version`.
3. Ejecutá.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn dlopen
extrn dlsym
extrn printf

section '.text' executable
main:
        push    rbp
        lea     rdi, [t_lib]
        mov     esi, 2
        call    dlopen
        test    rax, rax
        jz      .falta
        mov     rdi, rax
        lea     rsi, [t_fun]
        call    dlsym
        test    rax, rax
        jz      .falta
        call    rax                     ; nova_version()
        lea     rdi, [f_bien]
        mov     rsi, rax
        jmp     .decir
.falta:
        lea     rdi, [f_mal]
.decir:
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
t_lib   db '___', 0
t_fun   db '___', 0
f_bien  db 'La encontre sola: version %ld', 10, 0
f_mal   db 'No la encontre.', 10, 0

section '.note.GNU-stack'
```

#### Archivos
nova.asm
```asm
; biblioteca: libnova.so
; enlazar: gcc -shared
format ELF64

public nova_version
public nova_saludo
public nova_sumar

section '.text' executable
; int64_t nova_version(void)
nova_version:
        mov     eax, 1
        ret

; const char *nova_saludo(void): la direccion de un texto que vive en la biblioteca
nova_saludo:
        lea     rax, [saludo]           ; relativa a RIP: anda donde la carguen
        ret

; int64_t nova_sumar(int64_t a, int64_t b)
nova_sumar:
        lea     rax, [rdi + rsi]
        ret

section '.data' writeable
saludo  db 'Hola, soy el libro de Nova.', 0

section '.note.GNU-stack'
```

#### Salida esperada
```
La encontre sola: version 1
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn dlopen
extrn dlsym
extrn printf

section '.text' executable
main:
        push    rbp
        lea     rdi, [t_lib]
        mov     esi, 2
        call    dlopen
        test    rax, rax
        jz      .falta
        mov     rdi, rax
        lea     rsi, [t_fun]
        call    dlsym
        test    rax, rax
        jz      .falta
        call    rax                     ; nova_version()
        lea     rdi, [f_bien]
        mov     rsi, rax
        jmp     .decir
.falta:
        lea     rdi, [f_mal]
.decir:
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
t_lib   db './libnova.so', 0
t_fun   db 'nova_version', 0
f_bien  db 'La encontre sola: version %ld', 10, 0
f_mal   db 'No la encontre.', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
—Así funcionan los complementos de los programas —dice Sinapsis—. Una carpeta, un nombre acordado y la puerta abierta para cualquiera que escriba su libro.

#### Imagen
- Supernova camina con una linterna hasta su propio estante y saca su libro; el camino queda marcado con puntos de luz.

### Micro-misión R03-N05-P9 · La biblioteca del Gremio

```meta
lugar: El Estante con tu Nombre
personajes: Supernova, Gheco
carta: cqo + idiv | RDX queda con el resto: si es 0, la división fue exacta
recompensa: xp 25, oro 25
```

#### Escena
El Gremio no quiere un programa: quiere un **libro**, para que lo usen todos los programas del taller.

#### Gheco sugiere
`es_primo(n)` prueba divisores desde 2. Si alguno divide justo (resto **0**), no es primo. Cuando el divisor al cuadrado pasa a `n`, no hace falta seguir: es primo.

`cqo` estira `RAX` a `RDX:RAX` e `idiv` deja el cociente en `RAX` y el **resto en `RDX`**.

#### Desafío
Completá `es_primo`.

#### Pasos
1. Completá `test    ___, ___` con `rdx` en los dos lugares: el resto.
2. Completá el salto con `jz`: si el resto es 0, va a `.no_primo`.
3. Ejecutá: los primos hasta 30.

#### Código inicial
```asm
; biblioteca: libgremio.so
; enlazar: gcc -shared
format ELF64

public es_primo

section '.text' executable
; int64_t es_primo(int64_t n): 1 si es primo, 0 si no
es_primo:
        cmp     rdi, 2
        jl      .no_primo               ; 0, 1 y los negativos
        mov     ecx, 2                  ; el divisor de prueba
.probar:
        mov     r8, rcx
        imul    r8, rcx
        cmp     r8, rdi
        jg      .primo                  ; divisor x divisor > n: ya esta
        mov     rax, rdi
        cqo
        idiv    rcx                     ; RDX = el resto
        test    ___, ___
        ___      .no_primo
        inc     rcx
        jmp     .probar
.primo:
        mov     eax, 1
        ret
.no_primo:
        xor     eax, eax
        ret

section '.note.GNU-stack'
```

#### Archivo
gremio.asm

#### Archivos
main.asm
```asm
; enlazar: gcc -no-pie %o -L. -lgremio -Wl,-rpath,'$ORIGIN' -o %e
format ELF64

public main
extrn printf
extrn es_primo

section '.text' executable
main:
        push    rbx
        lea     rdi, [t_primos]
        xor     eax, eax
        call    printf
        mov     ebx, 1
.numero:
        mov     rdi, rbx
        call    es_primo
        test    rax, rax
        jz      .sigue
        lea     rdi, [f_n]
        mov     rsi, rbx
        xor     eax, eax
        call    printf
.sigue:
        inc     rbx
        cmp     rbx, 30
        jbe     .numero
        lea     rdi, [t_salto]
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
t_primos db 'Primos hasta 30:', 0
f_n      db ' %ld', 0
t_salto  db 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Primos hasta 30: 2 3 5 7 11 13 17 19 23 29
```

#### Solución
```asm
; biblioteca: libgremio.so
; enlazar: gcc -shared
format ELF64

public es_primo

section '.text' executable
; int64_t es_primo(int64_t n): 1 si es primo, 0 si no
es_primo:
        cmp     rdi, 2
        jl      .no_primo               ; 0, 1 y los negativos
        mov     ecx, 2                  ; el divisor de prueba
.probar:
        mov     r8, rcx
        imul    r8, rcx
        cmp     r8, rdi
        jg      .primo                  ; divisor x divisor > n: ya esta
        mov     rax, rdi
        cqo
        idiv    rcx                     ; RDX = el resto
        test    rdx, rdx
        jz      .no_primo
        inc     rcx
        jmp     .probar
.primo:
        mov     eax, 1
        ret
.no_primo:
        xor     eax, eax
        ret

section '.note.GNU-stack'
```

#### Al superarla
El libro del Gremio va a un estante con cerradura, que es como el Gremio guarda las cosas que le gustan. En el suyo, el de Nova ya tiene varias páginas. Hay tres lectores haciendo fila.

#### Imagen
- Un libro de tapa de bronce con el sello del Gremio en un estante con reja dorada.
- Frente al estante de Nova, tres visitantes de otros reinos esperan su turno: uno con capa de escriba, una con túnica violeta y un caballero.

## R03-N06 · Tu biblioteca desde otros lenguajes

```meta
tipo: tema
criatura: ogre
padre: R03-N05
precio: 0
temas: maq.bibliotecas
usa: maq.convenciones, maq.registros, prog.cadenas, prog.funciones
```

### Crónica

En el mostrador de la ciudad hay una campanita. La tocan tres veces.

Un escriba de C++, con un sello para cada cosa. Una maga de Python, que habla rapidísimo. Un caballero de C#, con los papeles en orden. Los tres quieren el mismo libro: **el de Nova**.

—¡Pero no saben ensamblador! —dice Nova.

—No les hace falta —dice Sinapsis—. Les alcanza con saber **qué recibe** y **qué devuelve** cada función. Ahora, si alguno lo entiende mal… el libro no se queja. Le contesta cualquier cosa.

### Objetivos

Usar una biblioteca escrita en ensamblador desde **C++**, **Python** y **C#**, y entender los errores que aparecen cuando
el otro lenguaje no conoce bien la función: el nombre decorado, la respuesta cortada, el texto sin final y la memoria que no se puede escribir.

### Antes de empezar

- Tu biblioteca: `libnova.so` y `nova.dll`.
- Qué registros llevan los datos y cuál trae la respuesta.
- Las partes de un registro: `EAX` es la mitad baja de `RAX`.

### Explicación

#### El prototipo: la ficha de la función
Una biblioteca solo trae **nombres y direcciones**. No dice cuántos datos recibe cada función ni de qué tipo. Eso se lo tiene que contar cada lenguaje a su manera, y se llama **prototipo**. Si está mal, nadie avisa.

| | C++ | Python | C# |
|---|---|---|---|
| Cómo la encuentra | `-lnova`, al enlazar | `ctypes.CDLL(ruta)` (por dentro, `dlopen`) | `[DllImport("nova")]` |
| Cómo dice el prototipo | `extern "C"` | `restype` y `argtypes` | los tipos del método |
| Entero de 64 bits | `std::int64_t` | `ctypes.c_int64` | `long` |
| Un texto que devuelve | `const char *` | `ctypes.c_char_p` | `IntPtr` |
| Memoria que se va a cambiar | `texto.data()` | `create_string_buffer(b"...")` | `byte[]` terminado en 0 |

Los tres terminan haciendo lo mismo que vos: ponen los datos en `RDI`, `RSI`… (o en `RCX`, `RDX`… en Windows) y hacen un `call`.

#### C++
```cpp
#include <cstdint>
#include <cstdio>

extern "C" std::int64_t nova_sumar(std::int64_t a, std::int64_t b);

int main()
{
    std::printf("%lld\n", (long long) nova_sumar(40, 2));
}
```
C++ deja tener varias funciones con el mismo nombre y distintos datos. Para distinguirlas, por dentro **les cambia el nombre**: `nova_sumar(long, long)` pasa a ser `_Z10nova_sumarll` (10 letras, y después una `l` por cada `long`). `extern "C"` le dice: «a esta, no».

#### Python
```python
import ctypes, os

ruta = os.path.join(os.path.dirname(os.path.abspath(__file__)), "libnova.so")
nova = ctypes.CDLL(ruta)

nova.nova_sumar.restype = ctypes.c_int64                      # lo que devuelve
nova.nova_sumar.argtypes = [ctypes.c_int64, ctypes.c_int64]   # lo que recibe
print(nova.nova_sumar(40, 2))
```
`ctypes` viene con Python. Sin `restype`, supone que toda función devuelve un número de **32 bits**.

#### C#
```csharp
using System.Runtime.InteropServices;

Console.WriteLine(nova_sumar(40, 2));

[DllImport("nova")]
static extern long nova_sumar(long a, long b);
```
En C#, `long` **siempre** es de 64 bits. En C y C++ depende: en Linux son 64; en Windows, 32. Por eso se usa `int64_t`, que no deja dudas.

#### En el tablero
El tablero solo arma ensamblador, así que los visitantes están representados por programas en asm que hacen **exactamente lo mismo** que haría cada lenguaje por dentro. Los de verdad los probás en tu compu, con los tres códigos de arriba.

### Código de ejemplo

`main.asm`
```asm
; enlazar: gcc -no-pie %o -L. -lnova -Wl,-rpath,'$ORIGIN' -o %e
format ELF64

public main
extrn printf
extrn nova_sumar
extrn nova_factorial
extrn nova_mayusculas

section '.text' executable
main:
        push    rbx
        mov     edi, 40
        mov     esi, 2
        call    nova_sumar
        lea     rdi, [f_sumar]
        mov     rsi, rax
        xor     eax, eax
        call    printf

        mov     edi, 20
        call    nova_factorial
        lea     rdi, [f_fact]
        mov     rsi, rax                ; entero: los 64 bits
        xor     eax, eax
        call    printf

        lea     rdi, [texto]
        call    nova_mayusculas
        lea     rdi, [f_mayus]
        lea     rsi, [texto]
        mov     rdx, rax
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
f_sumar db 'nova_sumar(40, 2): %ld', 10, 0
f_fact  db 'nova_factorial(20): %ld', 10, 0
f_mayus db 'nova_mayusculas: %s (%ld letras)', 10, 0
texto   db 'nova y sinapsis', 0

section '.note.GNU-stack'
```

`nova.asm`
```asm
; biblioteca: libnova.so
; enlazar: gcc -shared
format ELF64

public nova_sumar
public nova_factorial
public nova_mayusculas

section '.text' executable
; int64_t nova_sumar(int64_t a, int64_t b)
nova_sumar:
        lea     rax, [rdi + rsi]
        ret

; int64_t nova_factorial(int64_t n)
nova_factorial:
        mov     eax, 1
.otro:
        cmp     rdi, 1
        jle     .fin
        imul    rax, rdi
        dec     rdi
        jmp     .otro
.fin:
        ret

; int64_t nova_mayusculas(char *texto)
nova_mayusculas:
        xor     eax, eax
.letra:
        mov     cl, [rdi]
        test    cl, cl
        jz      .fin
        cmp     cl, 'a'
        jb      .siguiente
        cmp     cl, 'z'
        ja      .siguiente
        sub     cl, 32
        mov     [rdi], cl
        inc     rax
.siguiente:
        inc     rdi
        jmp     .letra
.fin:
        ret

section '.note.GNU-stack'
```

### Salida esperada

```
nova_sumar(40, 2): 42
nova_factorial(20): 2432902008176640000
nova_mayusculas: NOVA Y SINAPSIS (13 letras)
```

### ¿Para qué sirve?

Muchas bibliotecas famosas de Python, como NumPy, son esto: por fuera, Python cómodo; por dentro, C y ensamblador rápidos. Escribís en el lenguaje que te gusta y dejás la parte pesada en el que corre más cerca de la máquina.

Un consejo: cada cruce entre lenguajes **cuesta**. Conviene una llamada que haga mucho trabajo, y no un millón de llamadas que hagan poquito.

**En tu compu.** Con `libnova.so` (o `nova.dll`) en la misma carpeta:

| | Linux | Windows |
|---|---|---|
| C++ | `g++ main.cpp -L. -lnova -Wl,-rpath,'$ORIGIN' -o nova_cpp` y `./nova_cpp` | en la consola de MSYS2: `g++ main.cpp nova.dll -o nova_cpp.exe` y `./nova_cpp.exe` |
| Python | `python3 nova.py` | cambiá `libnova.so` por `nova.dll` y `python nova.py` |
| C# | en un proyecto de `dotnet new console`: `dotnet build`, copiá `libnova.so` a la carpeta que dice al final y `dotnet run --no-build` | igual, con `nova.dll` |

Un detalle de C#: no llames «nova» al proyecto. .NET arma su propio `nova.dll` y se confunden.

### Errores habituales

**Ogro: Python sin `restype`.** El factorial de 20 da `-2102132736`: leyó solo `EAX`.

**Ogro: C# con `int` donde va `long`.** El mismo número, por el mismo motivo.

**Esqueleto: C++ sin `extern "C"`.** *undefined reference to `nova_sumar(long, long)'*: la está buscando con el nombre cambiado.

**Orco: un texto que no se puede cambiar.** Los textos de Python son fijos. Para que la biblioteca escriba, `create_string_buffer`.

### Prueba del sello

- ¿Qué información **no** trae una biblioteca sobre sus funciones?
- ¿Para qué sirve `extern "C"`?
- ¿Por qué el factorial de 20 sale negativo en Python si falta `restype`?
- ¿Cuántos bits tiene un `long` en C#? ¿Y en C, en Windows?
- ¿Por qué conviene una llamada grande y no muchas chiquitas?

### Micro-misión R03-N06-P1 · El escriba y sus sellos

```meta
lugar: El Mostrador de los Visitantes
personajes: Supernova, Sinapsis
criatura: skeleton
carta: el nombre decorado | C++ cambia los nombres por dentro: nova_sumar(long, long) → _Z10nova_sumarll
recompensa: xp 20, oro 20
```

#### Escena
El escriba de C++ le pone un sello a todo. Pide `nova_sumar`… pero en su papel dice `_Z10nova_sumarll`.

#### Gheco sugiere
`main.asm` es lo que arma C++ cuando falta `extern "C"`: pide el nombre decorado.

Lo mejor es que el escriba escriba `extern "C"`. Pero si su programa ya está hecho, la biblioteca puede ofrecer **la misma función con los dos nombres**: `public etiqueta as 'otro nombre'`.

#### Desafío
Ofrecé `nova_sumar` también con el nombre decorado.

#### Pasos
1. Ejecutá y leé qué nombre está buscando.
2. Debajo de `public nova_sumar`, agregá `public nova_sumar as '_Z10nova_sumarll'`.
3. Ejecutá: los dos nombres llevan a la misma función.

#### Código inicial
```asm
; biblioteca: libnova.so
; enlazar: gcc -shared
format ELF64

public nova_sumar

section '.text' executable
; int64_t nova_sumar(int64_t a, int64_t b)
nova_sumar:
        lea     rax, [rdi + rsi]
        ret

section '.note.GNU-stack'
```

#### Archivo
nova.asm

#### Archivos
main.asm
```asm
; enlazar: gcc -no-pie %o -L. -lnova -Wl,-rpath,'$ORIGIN' -o %e
format ELF64

public main
extrn printf
extrn '_Z10nova_sumarll' as sumar

section '.text' executable
main:
        push    rbx
        mov     edi, 40
        mov     esi, 2
        call    sumar
        lea     rdi, [formato]
        mov     rsi, rax
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
formato db 'C++ dice: 40 + 2 = %ld', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
C++ dice: 40 + 2 = 42
```

#### Solución
```asm
; biblioteca: libnova.so
; enlazar: gcc -shared
format ELF64

public nova_sumar
public nova_sumar as '_Z10nova_sumarll'

section '.text' executable
; int64_t nova_sumar(int64_t a, int64_t b)
nova_sumar:
        lea     rax, [rdi + rsi]
        ret

section '.note.GNU-stack'
```

#### Al superarla
El escriba compara su papel con la tapa, sello por sello, y asiente. —Igual la próxima poné `extern "C"` —le dice Nova. —¿Y dónde va ese sello? —pregunta el escriba, fascinado.

#### Imagen
- Un escriba de túnica cerrada cubierta de sellos apoya un papel en un mostrador de luz; Supernova le muestra un libro con dos etiquetas en la tapa.

### Micro-misión R03-N06-P2 · La maga que lee la mitad

```meta
lugar: El Mostrador de los Visitantes
personajes: Supernova, Gheco
criatura: ogre
carta: restype | si no le dicen el tipo, Python lee solo EAX: los 32 bits de abajo
recompensa: xp 20, oro 20
```

#### Escena
La maga de Python abre el libro, lee el factorial de 20 y grita: «¡Menos dos mil ciento dos millones!».

#### Gheco sugiere
Este programa hace lo que hace Python sin `restype`: agarra `EAX` y lo estira con `movsxd`. La mitad de arriba de la respuesta se pierde.

El factorial de 20 necesita 62 bits. Está **entero en `RAX`**. Python lo lee así cuando le decís `restype = ctypes.c_int64`.

#### Desafío
Leé la respuesta completa.

#### Pasos
1. Ejecutá y mirá el número.
2. Cambiá `movsxd  rsi, eax` por `mov     rsi, rax`.
3. Ejecutá.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -L. -lnova -Wl,-rpath,'$ORIGIN' -o %e
format ELF64

public main
extrn printf
extrn nova_factorial

section '.text' executable
main:
        push    rbx
        mov     edi, 20
        call    nova_factorial
        lea     rdi, [formato]
        movsxd  rsi, eax
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
formato db 'El factorial de 20 es %ld', 10, 0

section '.note.GNU-stack'
```

#### Archivos
nova.asm
```asm
; biblioteca: libnova.so
; enlazar: gcc -shared
format ELF64

public nova_factorial

section '.text' executable
; int64_t nova_factorial(int64_t n)
nova_factorial:
        mov     eax, 1
.otro:
        cmp     rdi, 1
        jle     .fin
        imul    rax, rdi
        dec     rdi
        jmp     .otro
.fin:
        ret

section '.note.GNU-stack'
```

#### Salida esperada
```
El factorial de 20 es 2432902008176640000
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -L. -lnova -Wl,-rpath,'$ORIGIN' -o %e
format ELF64

public main
extrn printf
extrn nova_factorial

section '.text' executable
main:
        push    rbx
        mov     edi, 20
        call    nova_factorial
        lea     rdi, [formato]
        mov     rsi, rax
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
formato db 'El factorial de 20 es %ld', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
—Dos trillones y pico —dice la maga, más tranquila—. ¿Y el libro no me podía avisar? —El libro contestó bien —dice Sinapsis—. Vos leíste la mitad de la página.

#### Imagen
- Una maga de túnica violeta cerrada sostiene un libro con la mitad de la página tapada por su propia manga; Gheco le corre la manga.

### Micro-misión R03-N06-P3 · El texto que no termina

```meta
lugar: El Mostrador de los Visitantes
personajes: Supernova, Sinapsis
criatura: orc
carta: el 0 del final | la biblioteca no sabe cuánto mide un texto: sigue hasta encontrar un 0
recompensa: xp 20, oro 20
```

#### Escena
El caballero de C# entrega su nombre, letra por letra, sin una más. El libro lo pasa a mayúsculas… y sigue con lo que había al lado.

#### Gheco sugiere
En C# un arreglo de bytes sabe cuánto mide; en C y en asm, no. Lo único que marca el final es un **0**.

Sin ese 0, la función sigue de largo con el dato que está después en la memoria. A veces no se nota; a veces se lee algo que no tenía que leerse.

#### Desafío
Terminá el nombre con su 0.

#### Pasos
1. Ejecutá: aparece la clave de la armería, que nadie pidió.
2. Buscá `nombre  db 'sir dotnet'` y agregale `, 0` al final.
3. Ejecutá.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -L. -lnova -Wl,-rpath,'$ORIGIN' -o %e
format ELF64

public main
extrn printf
extrn nova_mayusculas

section '.text' executable
main:
        push    rbx
        lea     rdi, [nombre]
        call    nova_mayusculas
        lea     rdi, [formato]
        lea     rsi, [nombre]
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
formato db 'Bienvenido, %s.', 10, 0
nombre  db 'sir dotnet'
clave   db ' (la clave de la armeria es 4815)', 0

section '.note.GNU-stack'
```

#### Archivos
nova.asm
```asm
; biblioteca: libnova.so
; enlazar: gcc -shared
format ELF64

public nova_mayusculas

section '.text' executable
; int64_t nova_mayusculas(char *texto)
nova_mayusculas:
        xor     eax, eax
.letra:
        mov     cl, [rdi]
        test    cl, cl
        jz      .fin
        cmp     cl, 'a'
        jb      .siguiente
        cmp     cl, 'z'
        ja      .siguiente
        sub     cl, 32
        mov     [rdi], cl
        inc     rax
.siguiente:
        inc     rdi
        jmp     .letra
.fin:
        ret

section '.note.GNU-stack'
```

#### Salida esperada
```
Bienvenido, SIR DOTNET.
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -L. -lnova -Wl,-rpath,'$ORIGIN' -o %e
format ELF64

public main
extrn printf
extrn nova_mayusculas

section '.text' executable
main:
        push    rbx
        lea     rdi, [nombre]
        call    nova_mayusculas
        lea     rdi, [formato]
        lea     rsi, [nombre]
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
formato db 'Bienvenido, %s.', 10, 0
nombre  db 'sir dotnet', 0
clave   db ' (la clave de la armeria es 4815)', 0

section '.note.GNU-stack'
```

#### Al superarla
El caballero se pone colorado adentro del casco. —Acaba de contarle la clave a todo el mostrador —dice Gheco. —Así empezaron varias fallas de seguridad muy famosas —dice Sinapsis.

#### Imagen
- Un caballero de armadura completa se tapa el yelmo con las manos; de su carta se escapan letras de más que Gheco intenta atajar.

### Micro-misión R03-N06-P4 · No se escribe sobre piedra

```meta
lugar: El Mostrador de los Visitantes
personajes: Supernova, Gheco
criatura: orc
carta: create_string_buffer | para que la biblioteca escriba hace falta una copia en memoria que se pueda cambiar
recompensa: xp 20, oro 20
```

#### Escena
La maga vuelve con un texto tallado en piedra: «pasámelo a mayúsculas». El libro apoya la pluma y la pluma se rompe.

#### Gheco sugiere
El texto `fijo` está en una sección **sin** `writeable`: se lee, pero no se cambia. Así son los textos de Python.

`create_string_buffer` hace lo que hace este `strcpy`: **copia** el texto a una memoria que sí se puede escribir. Después hay que pasarle a la biblioteca la copia, no la piedra.

#### Desafío
Pasale a la biblioteca la copia.

#### Pasos
1. Ejecutá: *Segmentation fault*, adentro de la biblioteca.
2. Debajo de `call    strcpy`, cambiá `lea     rdi, [fijo]` por `lea     rdi, [copia]`.
3. Ejecutá.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -L. -lnova -Wl,-rpath,'$ORIGIN' -o %e
format ELF64

public main
extrn printf
extrn strcpy
extrn nova_mayusculas

section '.text' executable
main:
        push    rbx
        lea     rdi, [copia]            ; destino
        lea     rsi, [fijo]             ; origen
        call    strcpy                  ; copia hasta el 0, inclusive

        lea     rdi, [fijo]             ; lo que se va a cambiar
        call    nova_mayusculas
        lea     rdi, [formato]
        lea     rsi, [copia]
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
formato db 'Python dice: %s', 10, 0
copia   rb 64

section '.rodata'
fijo    db 'tallado en piedra', 0

section '.note.GNU-stack'
```

#### Archivos
nova.asm
```asm
; biblioteca: libnova.so
; enlazar: gcc -shared
format ELF64

public nova_mayusculas

section '.text' executable
; int64_t nova_mayusculas(char *texto)
nova_mayusculas:
        xor     eax, eax
.letra:
        mov     cl, [rdi]
        test    cl, cl
        jz      .fin
        cmp     cl, 'a'
        jb      .siguiente
        cmp     cl, 'z'
        ja      .siguiente
        sub     cl, 32
        mov     [rdi], cl
        inc     rax
.siguiente:
        inc     rdi
        jmp     .letra
.fin:
        ret

section '.note.GNU-stack'
```

#### Salida esperada
```
Python dice: TALLADO EN PIEDRA
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -L. -lnova -Wl,-rpath,'$ORIGIN' -o %e
format ELF64

public main
extrn printf
extrn strcpy
extrn nova_mayusculas

section '.text' executable
main:
        push    rbx
        lea     rdi, [copia]            ; destino
        lea     rsi, [fijo]             ; origen
        call    strcpy                  ; copia hasta el 0, inclusive

        lea     rdi, [copia]            ; lo que se va a cambiar
        call    nova_mayusculas
        lea     rdi, [formato]
        lea     rsi, [copia]
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
formato db 'Python dice: %s', 10, 0
copia   rb 64

section '.rodata'
fijo    db 'tallado en piedra', 0

section '.note.GNU-stack'
```

#### Al superarla
La piedra queda como estaba, y la copia, en mayúsculas. —Cuando te presten algo que no se puede tocar —dice Nova—, copialo.

#### Imagen
- Una losa de piedra tallada y, al lado, un pergamino de luz con el mismo texto en letras grandes; una pluma rota en el piso.

### Micro-misión R03-N06-P5 · La mitad de arriba trae basura

```meta
lugar: El Mostrador de los Visitantes
personajes: Supernova, Sinapsis
criatura: goblin
carta: movsxd rax, ecx | si el dato es int, los 32 bits de arriba del registro no están garantizados
recompensa: xp 20, oro 20
```

#### Escena
Del lado de Windows, un programa en C pasa un `int`. El `int` ocupa medio registro. ¿Y la otra mitad? Lo que haya quedado de antes.

#### Gheco sugiere
El prototipo es `int64_t nova_dias(int anios)`. Quien llama llena `ECX`, la mitad de abajo. La convención **no promete nada** sobre la de arriba: acá trae basura a propósito.

`movsxd rax, ecx` agarra solo `ECX` y lo estira a 64 bits con su signo.

#### Desafío
Usá solamente los 32 bits que te prometieron.

#### Pasos
1. Ejecutá: un número absurdo.
2. Cambiá `mov     rax, rcx` por `movsxd  rax, ecx`.
3. Ejecutá: siete años.

#### Código inicial
```asm
; biblioteca: nova.dll
format PE64 DLL
entry DllMain
include 'win64a.inc'

section '.text' code readable executable
DllMain:
        mov     eax, 1                  ; TRUE: todo bien
        ret

; int64_t nova_dias(int anios): el int llega en ECX
nova_dias:
        mov     rax, rcx
        imul    rax, rax, 365
        ret

section '.edata' export data readable
export  'NOVA.DLL', \
        nova_dias, 'nova_dias'

section '.reloc' fixups data readable discardable
        if $ = $$
                dd 0, 8                 ; nada que corregir
        end if
```

#### Archivo
nova.asm

#### Archivos
main.asm
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        mov     rcx, 0x5A5A5A5A00000007 ; ECX = 7; arriba, restos de otra cuenta
        call    [nova_dias]
        invoke  printf, formato, rax

        invoke  exit, 0
        endf

section '.data' data readable writeable
formato db '7 anios son %lld dias', 13, 10, 0

section '.idata' import data readable
library nova, 'NOVA.DLL', \
        msvcrt, 'MSVCRT.DLL'
import  nova, nova_dias, 'nova_dias'
import  msvcrt, printf, 'printf', \
                exit, 'exit'
```

#### Salida esperada
```
7 anios son 2555 dias
```

#### Solución
```asm
; biblioteca: nova.dll
format PE64 DLL
entry DllMain
include 'win64a.inc'

section '.text' code readable executable
DllMain:
        mov     eax, 1                  ; TRUE: todo bien
        ret

; int64_t nova_dias(int anios): el int llega en ECX
nova_dias:
        movsxd  rax, ecx
        imul    rax, rax, 365
        ret

section '.edata' export data readable
export  'NOVA.DLL', \
        nova_dias, 'nova_dias'

section '.reloc' fixups data readable discardable
        if $ = $$
                dd 0, 8                 ; nada que corregir
        end if
```

#### Al superarla
—Me pasaron una caja con medio cajón lleno de papeles viejos —dice Nova—. Y los sumé. —Leé el contrato —dice Sinapsis—. Si dice 32, son 32.

#### Imagen
- Una caja de luz partida al medio: abajo, un «7» prolijo; arriba, papeles arrugados y tornillos. Supernova aparta solo la parte de abajo.

### Micro-misión R03-N06-P6 · Un solo viaje

```meta
lugar: El Mostrador de los Visitantes
personajes: Supernova, Gheco
carta: una llamada grande | cada cruce entre lenguajes cuesta: mejor pasar todo el texto que letra por letra
recompensa: xp 25, oro 25
```

#### Escena
La maga quiere contar las letras «a» de un texto. Va y viene del mostrador: una letra, un viaje. Una letra, un viaje. Ya está transpirando.

#### Gheco sugiere
Cada llamada de Python a una biblioteca tiene su trabajo extra. Con un millón de letras, un millón de viajes. La solución es una función que reciba **todo el texto** y haga el ciclo adentro.

La letra buscada es un número chico: llega en `RSI`, y su byte es **`SIL`**.

#### Desafío
Completá la función que cuenta en un solo viaje.

#### Pasos
1. Completá `cmp     cl, ___` con `sil`.
2. El `jne` de abajo saltea la cuenta: completá `inc     ___` con `rax`.
3. Ejecutá.

#### Código inicial
```asm
; biblioteca: libnova.so
; enlazar: gcc -shared
format ELF64

public nova_contar

section '.text' executable
; int64_t nova_contar(const char *texto, char letra)
nova_contar:
        xor     eax, eax                ; cuantas van
.otra:
        mov     cl, [rdi]
        test    cl, cl
        jz      .fin
        cmp     cl, ___
        jne     .siguiente
        inc     ___
.siguiente:
        inc     rdi
        jmp     .otra
.fin:
        ret

section '.note.GNU-stack'
```

#### Archivo
nova.asm

#### Archivos
main.asm
```asm
; enlazar: gcc -no-pie %o -L. -lnova -Wl,-rpath,'$ORIGIN' -o %e
format ELF64

public main
extrn printf
extrn nova_contar

section '.text' executable
main:
        push    rbx
        lea     rdi, [texto]
        mov     esi, 'a'
        call    nova_contar
        lea     rdi, [formato]
        mov     rsi, rax
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
texto   db 'la maga baja la escalera a las carcajadas', 0
formato db 'Letras a: %ld, en un solo viaje.', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Letras a: 14, en un solo viaje.
```

#### Solución
```asm
; biblioteca: libnova.so
; enlazar: gcc -shared
format ELF64

public nova_contar

section '.text' executable
; int64_t nova_contar(const char *texto, char letra)
nova_contar:
        xor     eax, eax                ; cuantas van
.otra:
        mov     cl, [rdi]
        test    cl, cl
        jz      .fin
        cmp     cl, sil
        jne     .siguiente
        inc     rax
.siguiente:
        inc     rdi
        jmp     .otra
.fin:
        ret

section '.note.GNU-stack'
```

#### Al superarla
La maga entrega el texto entero, se apoya en el mostrador y recibe la respuesta antes de terminar de suspirar. Los tres visitantes se van con su libro. Cuando Nova da vuelta el cartel de «cerrado», nota que falta algo. El cajón de las fichas está **vacío**.

#### Imagen
- La maga de violeta descansa apoyada en el mostrador mientras el libro de Nova trabaja solo, con las letras «a» brillando.
- Un cajón de madera abierto y vacío, con una sola pluma negra adentro; Supernova lo mira preocupada.

## R03-N07 · Jefe: el Liche de las Importaciones

```meta
tipo: jefe
criatura: lich
padre: R03-N06
precio: 0
insignia: Sello del Liche de las Importaciones
insignia_descripcion: Venciste al Liche de las Importaciones: cada nombre que pide un programa tiene quién lo ofrezca, en el archivo justo, en el orden justo y con la letra justa.
temas: cal.depuracion
usa: maq.bibliotecas, maq.convenciones, maq.ejecutables, prog.funciones, col.arrays, err.validacion
```

### Crónica

Las fichas faltantes hacen un caminito. Nova lo sigue hasta una sala redonda, sin ventanas, forrada de cajones. Miles. En cada uno, una etiqueta: `nova_suma`, `MessageBox`, `invocar_dragon`, `abrir_portal`.

En el centro, encorvado sobre una mesa, alguien muy flaco y muy viejo escribe. Guantes grises. Una capa de papel. Dos ojos de luz pálida que se levantan despacio.

—¿Vos… me reclamás **a mí** un nombre? —susurra—. Yo guardo los que **nadie** reclama. Los mal escritos. Los que pidieron en otra biblioteca. Los que nunca existieron. Acá tienen un lugar.

—¿Quién sos? —pregunta Nova.

—Fui el bibliotecario. Tenía un catálogo. Se me perdió. —El Liche de las Importaciones aprieta un puñado de etiquetas contra el pecho—. Ahora tengo nombres.

### Objetivos

Encontrar y arreglar todo lo que puede salir mal entre un programa y sus bibliotecas, al enlazar, al arrancar y mientras
corre. Y armar un programa que pida funciones por su nombre sin caerse nunca.

### Antes de empezar

- Toda la primera parte de la Red: la libc, MSVCRT, los objetos, la carga a mano y tu propia biblioteca.
- La pestaña **Bibliotecas**: dice qué está cargado y qué hay en cada casillero.

### Explicación

#### ¿En qué momento se quejó?
Es lo primero que hay que mirar. Cada mensaje sale en un momento distinto y señala a un culpable distinto.

| Momento | Quién habla | Lo que dice | Dónde mirar |
|---|---|---|---|
| Al ensamblar | fasm | `symbol 'x' is undefined` | falta el `extrn`, o el nombre está mal |
| Al enlazar | gcc | `undefined reference to 'x'` | el `public` del otro lado, el `-l`, o el **orden** |
| Al enlazar | gcc | `cannot find -lx` | el nombre del archivo, o falta el `-L.` |
| Al arrancar | Linux | `cannot open shared object file` | falta el `-rpath` |
| Al arrancar | Windows | «No se encontró el punto de entrada» | el nombre en el `import`, o la **DLL equivocada** |
| Al arrancar | Windows | «No se pudo iniciar» (`0xC0000142`) | `DllMain` devolvió 0 |
| Corriendo | nadie | se cae en la dirección 0 | un `dlsym` o `GetProcAddress` sin revisar |
| Corriendo | nadie | da cualquier cosa | el prototipo, o un registro prestado que no volvió |

Fijate en los dos últimos: cuando el nombre es un texto, o cuando el problema es la convención, **no avisa nadie**.

#### Las letras cuentan
`nova_abrir`, `Nova_abrir` y `nova_abir` son tres nombres distintos, para Linux y para Windows. Mayúsculas incluidas.

#### La lista para revisar
- ¿El nombre es **idéntico** de los dos lados?
- ¿Está en **esa** biblioteca? (`strlen` está en `MSVCRT.DLL`, no en `KERNEL32.DLL`.)
- ¿Los objetos van antes que las `-l`?
- ¿El programa sabe dónde buscar al arrancar?
- ¿Cada puntero que pedí por nombre pasó por un `test`?
- ¿La biblioteca devuelve los registros que le prestaron?

### Código de ejemplo

`main.asm`
```asm
; Un catalogo: una tabla de nombres y una funcion para cada uno, si existe.
; enlazar: gcc -no-pie
format ELF64

public main
extrn dlopen
extrn dlsym
extrn printf

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     rdi, [t_lib]
        mov     esi, 2
        call    dlopen
        test    rax, rax
        jz      .sin_libro
        mov     rbx, rax                ; la biblioteca
        lea     r12, [catalogo]         ; la tabla de nombres
.otro:
        mov     r13, [r12]
        test    r13, r13
        jz      .listo                  ; el 0 del final
        mov     rdi, rbx
        mov     rsi, r13
        call    dlsym
        test    rax, rax
        jz      .sin_duenio

        mov     edi, 12
        mov     esi, 4
        call    rax                     ; la funcion que toco
        lea     rdi, [f_da]
        mov     rsi, r13
        mov     rdx, rax
        jmp     .mostrar
.sin_duenio:
        lea     rdi, [f_no]
        mov     rsi, r13
.mostrar:
        xor     eax, eax
        call    printf
        add     r12, 8
        jmp     .otro
.sin_libro:
        lea     rdi, [f_falta]
        xor     eax, eax
        call    printf
.listo:

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
t_lib    db './libnova.so', 0
f_da     db '%s(12, 4) = %ld', 10, 0
f_no     db '%s: para el cajon del Liche', 10, 0
f_falta  db 'No encontre el libro de Nova.', 10, 0
catalogo dq n1, n2, n3, 0
n1       db 'nova_sumar', 0
n2       db 'nova_suma', 0
n3       db 'nova_multiplicar', 0

section '.note.GNU-stack'
```

`nova.asm`
```asm
; biblioteca: libnova.so
; enlazar: gcc -shared
format ELF64

public nova_sumar
public nova_restar
public nova_multiplicar

section '.text' executable
; las tres reciben (int64_t a, int64_t b)
nova_sumar:
        lea     rax, [rdi + rsi]
        ret
nova_restar:
        mov     rax, rdi
        sub     rax, rsi
        ret
nova_multiplicar:
        mov     rax, rdi
        imul    rax, rsi
        ret

section '.note.GNU-stack'
```

### Salida esperada

```
nova_sumar(12, 4) = 16
nova_suma: para el cajon del Liche
nova_multiplicar(12, 4) = 48
```

### ¿Para qué sirve?

«No encuentra la DLL» y «*undefined reference*» están entre los mensajes más buscados de toda la programación, en cualquier lenguaje. Quien sabe en qué momento salió cada uno los resuelve en un minuto.

**En tu compu:** para ver qué bibliotecas pide un programa, `ldd ./programa` en Linux (y `nm -D libnova.so` para ver qué ofrece una). En Windows, `dumpbin /imports programa.exe` (viene con Visual Studio) o `objdump -p programa.exe` (con MSYS2).

### Errores habituales

**Liche: buscar el error en el código cuando está en el comando.** *undefined reference* no siempre es un nombre mal escrito: puede ser el orden.

**Liche: la función existe, pero en otra DLL.** Windows no la busca en las demás: solo en la que le dijiste.

**Orco: «si abrió la biblioteca, la función está».** No: son dos preguntas, y cada una lleva su `test`.

### Prueba del sello

- *undefined reference* y *cannot open shared object file*: ¿quién dice cada uno y en qué momento?
- ¿Por qué `import kernel32, strlen, 'strlen'` no arranca?
- ¿Qué dos cosas revisás cuando una DLL tuya «no se pudo iniciar»?
- ¿Cuáles son los dos errores que no avisa nadie?
- ¿Da lo mismo `Nova_sumar` que `nova_sumar`?

### Micro-misión R03-N07-P1 · Un nombre mal escrito y un turno perdido

```meta
lugar: La Sala de los Nombres Perdidos
personajes: Supernova, Sinapsis
criatura: lich
carta: undefined reference | o el nombre no coincide, o la biblioteca pasó antes que el objeto que la pide
recompensa: xp 25, oro 25
```

#### Escena
El Liche levanta una ficha con dos dedos. —`nova_sumer`. Preciosa. Nadie la reclamó. —Es mía —dice Nova—. Y está mal escrita.

#### Gheco sugiere
Acá hay **dos** errores. Si arreglás uno solo, el mensaje cambia, pero sigue sin enlazar. Es buena señal: avanzaste.

1. El nombre: la biblioteca, arriba, ofrece `nova_sumar`.
2. El orden: `%o` (el que pide) va antes que `-lnova` (la que ofrece).

#### Desafío
Arreglá el nombre y el orden.

#### Pasos
1. Ejecutá y leé qué nombre falta.
2. Cambiá `nova_sumer` por `nova_sumar` en el `extrn` **y** en el `call`.
3. Ejecutá: ahora la queja es por el orden.
4. En el primer renglón, llevá `%o` justo después de `-no-pie`. Ejecutá.

#### Código inicial
```asm
; enlazar: gcc -no-pie -L. -lnova %o -Wl,-rpath,'$ORIGIN' -o %e
format ELF64

public main
extrn nova_sumer
extrn printf

section '.text' executable
main:
        push    rbx
        mov     edi, 1000
        mov     esi, 24
        call    nova_sumer
        lea     rdi, [formato]
        mov     rsi, rax
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
formato db 'Reclamado: %ld', 10, 0

section '.note.GNU-stack'
```

#### Archivos
nova.asm
```asm
; biblioteca: libnova.so
; enlazar: gcc -shared
format ELF64

public nova_sumar
public nova_restar
public nova_multiplicar

section '.text' executable
; las tres reciben (int64_t a, int64_t b)
nova_sumar:
        lea     rax, [rdi + rsi]
        ret
nova_restar:
        mov     rax, rdi
        sub     rax, rsi
        ret
nova_multiplicar:
        mov     rax, rdi
        imul    rax, rsi
        ret

section '.note.GNU-stack'
```

#### Salida esperada
```
Reclamado: 1024
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -L. -lnova -Wl,-rpath,'$ORIGIN' -o %e
format ELF64

public main
extrn nova_sumar
extrn printf

section '.text' executable
main:
        push    rbx
        mov     edi, 1000
        mov     esi, 24
        call    nova_sumar
        lea     rdi, [formato]
        mov     rsi, rax
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
formato db 'Reclamado: %ld', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
La ficha se le deshace entre los dedos: ya no es un nombre perdido. El Liche mira el cajón vacío. —Uno —dice, muy bajito.

#### Imagen
- Una sala redonda forrada de miles de cajoncitos con etiquetas; un bibliotecario muy flaco y viejo, de capa de papel y guantes grises, ojos de luz pálida, sostiene una ficha; Supernova lo enfrenta.

### Micro-misión R03-N07-P2 · El cajón equivocado

```meta
lugar: La Sala de los Nombres Perdidos
personajes: Supernova, Gheco
criatura: lich
carta: la DLL justa | Windows busca cada nombre solo en la DLL donde lo pusiste
recompensa: xp 25, oro 25
```

#### Escena
—`strlen`, pedida en KERNEL32. `LoadLibrary`, sin su letra. —El Liche las acaricia—. Las dos existen… en otro lado.

#### Gheco sugiere
Windows busca cada función **solo** en la DLL de su renglón. `strlen` es de la biblioteca de C: `MSVCRT.DLL`.

Y el nombre entre comillas es el real: `LoadLibrary` a secas no existe. Es `LoadLibraryA`. La **etiqueta** de adelante, en cambio, es tuya: puede quedar como está.

#### Desafío
Poné cada nombre en su lugar.

#### Pasos
1. Ejecutá y leé cuál falta primero.
2. En `import  kernel32`, cambiá el texto `'LoadLibrary'` por `'LoadLibraryA'`.
3. Sacá `strlen, 'strlen'` de kernel32 (con la coma y la barra que le sobran) y ponelo en `import  msvcrt`.
4. Ejecutá.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  LoadLibrary, t_dll
        test    rax, rax
        jz      .sin_dll
        invoke  strlen, t_dll
        invoke  printf, formato, t_dll, rax
.sin_dll:
        invoke  exit, 0
        endf

section '.data' data readable writeable
t_dll   db 'user32.dll', 0
formato db '%s esta cargada. Su nombre tiene %lld letras.', 13, 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt, 'MSVCRT.DLL'
import  kernel32, \
        LoadLibrary, 'LoadLibrary', \
        strlen, 'strlen'
import  msvcrt, \
        printf, 'printf', \
        exit, 'exit'
```

#### Salida esperada
```
user32.dll esta cargada. Su nombre tiene 10 letras.
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  LoadLibrary, t_dll
        test    rax, rax
        jz      .sin_dll
        invoke  strlen, t_dll
        invoke  printf, formato, t_dll, rax
.sin_dll:
        invoke  exit, 0
        endf

section '.data' data readable writeable
t_dll   db 'user32.dll', 0
formato db '%s esta cargada. Su nombre tiene %lld letras.', 13, 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt, 'MSVCRT.DLL'
import  kernel32, \
        LoadLibrary, 'LoadLibraryA'
import  msvcrt, \
        strlen, 'strlen', \
        printf, 'printf', \
        exit, 'exit'
```

#### Al superarla
Dos cajones más se abren solos. —No estaban perdidas —dice Nova—. Las habían ido a buscar al cajón de al lado. —El Liche revisa sus etiquetas, una por una. Ya no tan seguro.

#### Imagen
- Dos fichas vuelan de un cajón a otro por el aire; el Liche intenta atajarlas con las manos flacas; Gheco salta detrás.

### Micro-misión R03-N07-P3 · El libro que dijo que no

```meta
lugar: La Sala de los Nombres Perdidos
personajes: Supernova, Sinapsis
criatura: lich
carta: DllMain y export | 1 para decir «estoy lista»; y el nombre, con sus mayúsculas y minúsculas
recompensa: xp 25, oro 25
```

#### Escena
—Este libro se negó a abrirse —dice el Liche, y saca uno cian del fondo—. Así que es mío. Es el de Nova. Con polvo.

#### Gheco sugiere
Otra vez dos errores, y aparecen de a uno:

1. El nombre que exporta no es **idéntico** al que pide el programa. Mirá bien las mayúsculas. Windows revisa esto primero.
2. `DllMain` contesta 0: «no estoy lista».

#### Desafío
Hacé que el libro se abra y que ofrezca el nombre justo.

#### Pasos
1. Ejecutá. Primer error: ¿qué nombre no encuentra?
2. En `export`, cambiá `'Nova_Abrir'` por `'nova_abrir'`.
3. Ejecutá. Segundo error: en `DllMain`, cambiá `xor     eax, eax` por `mov     eax, 1`.
4. Ejecutá.

#### Código inicial
```asm
; biblioteca: nova.dll
format PE64 DLL
entry DllMain
include 'win64a.inc'

section '.text' code readable executable
DllMain:
        xor     eax, eax                ; FALSE
        ret

; int64_t nova_abrir(int64_t pagina)
nova_abrir:
        lea     rax, [rcx*2 + 1]        ; la hoja de la derecha
        ret

section '.edata' export data readable
export  'NOVA.DLL', \
        nova_abrir, 'Nova_Abrir'

section '.reloc' fixups data readable discardable
        if $ = $$
                dd 0, 8                 ; nada que corregir
        end if
```

#### Archivo
nova.asm

#### Archivos
main.asm
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  nova_abrir, 13
        invoke  printf, formato, rax

        invoke  exit, 0
        endf

section '.data' data readable writeable
formato db 'El libro se abrio en la pagina %lld', 13, 10, 0

section '.idata' import data readable
library nova, 'NOVA.DLL', \
        msvcrt, 'MSVCRT.DLL'
import  nova, nova_abrir, 'nova_abrir'
import  msvcrt, printf, 'printf', \
                exit, 'exit'
```

#### Salida esperada
```
El libro se abrio en la pagina 27
```

#### Solución
```asm
; biblioteca: nova.dll
format PE64 DLL
entry DllMain
include 'win64a.inc'

section '.text' code readable executable
DllMain:
        mov     eax, 1                  ; TRUE: todo bien
        ret

; int64_t nova_abrir(int64_t pagina)
nova_abrir:
        lea     rax, [rcx*2 + 1]        ; la hoja de la derecha
        ret

section '.edata' export data readable
export  'NOVA.DLL', \
        nova_abrir, 'nova_abrir'

section '.reloc' fixups data readable discardable
        if $ = $$
                dd 0, 8                 ; nada que corregir
        end if
```

#### Al superarla
El libro se sacude el polvo y vuela derecho al hombro de Nova. El Liche se queda con las manos vacías en el aire, como si todavía lo sostuviera.

#### Imagen
- Un libro cian se escapa de las manos del Liche dejando una estela de polvo y vuela hacia Supernova.

### Micro-misión R03-N07-P4 · El nombre que nunca existió

```meta
lugar: La Sala de los Nombres Perdidos
personajes: Supernova, Gheco
criatura: lich
carta: un test por cada pedido | la biblioteca puede estar y la función no: dlsym da 0
recompensa: xp 25, oro 25
```

#### Escena
El Liche abre el cajón más grande y de adentro sale **nada**. Una nada con forma de agujero. —Estos son mis favoritos —dice—. Los que nunca fueron.

#### Gheco sugiere
El programa recorre una tabla de nombres. El segundo no existe: `dlsym` da 0 y `call rax` salta al vacío.

Entre `call dlsym` y `call rax` falta la pregunta. Si dio 0, el programa tiene que ir a `.sin_duenio` y **seguir** con el que sigue.

#### Desafío
Revisá cada dirección antes de usarla.

#### Pasos
1. Ejecutá: anda el primero y se cae en el segundo.
2. Debajo de `call    dlsym`, agregá `test    rax, rax`.
3. Debajo, `jz      .sin_duenio`.
4. Ejecutá: los tres renglones.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn dlopen
extrn dlsym
extrn printf

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     rdi, [t_lib]
        mov     esi, 2
        call    dlopen
        mov     rbx, rax
        lea     r12, [tabla]
.otro:
        mov     r13, [r12]
        test    r13, r13
        jz      .listo
        mov     rdi, rbx
        mov     rsi, r13
        call    dlsym

        lea     rdi, [t_texto]
        call    rax
        lea     rdi, [f_da]
        mov     rsi, r13
        movsxd  rdx, eax
        jmp     .mostrar
.sin_duenio:
        lea     rdi, [f_no]
        mov     rsi, r13
.mostrar:
        xor     eax, eax
        call    printf
        add     r12, 8                  ; el nombre que sigue
        jmp     .otro
.listo:

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
t_lib   db 'libc.so.6', 0
t_texto db '77 nombres', 0
f_da    db '%s = %ld', 10, 0
f_no    db '%s: nunca existio', 10, 0
tabla   dq n1, n2, n3, 0
n1      db 'strlen', 0
n2      db 'abrir_portal', 0
n3      db 'atoi', 0

section '.note.GNU-stack'
```

#### Salida esperada
```
strlen = 10
abrir_portal: nunca existio
atoi = 77
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn dlopen
extrn dlsym
extrn printf

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     rdi, [t_lib]
        mov     esi, 2
        call    dlopen
        mov     rbx, rax
        lea     r12, [tabla]
.otro:
        mov     r13, [r12]
        test    r13, r13
        jz      .listo
        mov     rdi, rbx
        mov     rsi, r13
        call    dlsym
        test    rax, rax
        jz      .sin_duenio

        lea     rdi, [t_texto]
        call    rax
        lea     rdi, [f_da]
        mov     rsi, r13
        movsxd  rdx, eax
        jmp     .mostrar
.sin_duenio:
        lea     rdi, [f_no]
        mov     rsi, r13
.mostrar:
        xor     eax, eax
        call    printf
        add     r12, 8                  ; el nombre que sigue
        jmp     .otro
.listo:

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
t_lib   db 'libc.so.6', 0
t_texto db '77 nombres', 0
f_da    db '%s = %ld', 10, 0
f_no    db '%s: nunca existio', 10, 0
tabla   dq n1, n2, n3, 0
n1      db 'strlen', 0
n2      db 'abrir_portal', 0
n3      db 'atoi', 0

section '.note.GNU-stack'
```

#### Al superarla
Nova pasa caminando al lado del agujero, lo mira y sigue. El agujero, sin nadie que se caiga adentro, se cierra. —Ese sí era tuyo —le dice al Liche—. Te lo podés quedar.

#### Imagen
- Supernova camina tranquila por el borde de un hueco negro con forma de ficha; del otro lado, el Liche la mira sin entender.

### Micro-misión R03-N07-P5 · El préstamo que no volvió

```meta
lugar: La Sala de los Nombres Perdidos
personajes: Supernova, Sinapsis
criatura: lich
carta: RBX, R12 a R15 | lo que la biblioteca usa y tiene que devolver, con push y pop
recompensa: xp 25, oro 25
```

#### Escena
Todo enlaza. Todo arranca. Y la cuenta final está mal. El Liche sonríe por primera vez: —De estos no avisa **nadie**.

#### Gheco sugiere
El programa guarda el total en `RBX`, que sobrevive a las llamadas. Pero la biblioteca lo usa para su propia cuenta y no lo devuelve.

El culpable es la **biblioteca**: si usa `RBX`, lo guarda al entrar (`push`) y lo devuelve antes de irse (`pop`).

#### Desafío
Hacé que la biblioteca devuelva el registro prestado.

#### Pasos
1. Ejecutá: el total da 14. Tendría que dar la suma de los tres.
2. Al principio de `nova_medir`, agregá `push    rbx`.
3. Justo antes del `ret`, agregá `pop     rbx`.
4. Ejecutá: 5, 9 y 7 suman 21.

#### Código inicial
```asm
; biblioteca: libnova.so
; enlazar: gcc -shared
format ELF64

public nova_medir

section '.text' executable
; int64_t nova_medir(const char *texto): cuantas letras tiene
nova_medir:
        xor     ebx, ebx
.otra:
        cmp     byte [rdi + rbx], 0
        je      .fin
        inc     rbx
        jmp     .otra
.fin:
        mov     rax, rbx
        ret

section '.note.GNU-stack'
```

#### Archivo
nova.asm

#### Archivos
main.asm
```asm
; enlazar: gcc -no-pie %o -L. -lnova -Wl,-rpath,'$ORIGIN' -o %e
format ELF64

public main
extrn nova_medir
extrn printf

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        xor     ebx, ebx                ; el total: RBX sobrevive a las llamadas
        lea     r12, [tabla]
.otro:
        mov     rdi, [r12]
        test    rdi, rdi
        jz      .listo
        call    nova_medir
        add     rbx, rax
        add     r12, 8
        jmp     .otro
.listo:
        lea     rdi, [formato]
        mov     rsi, rbx
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
formato db 'Letras en total: %ld', 10, 0
tabla   dq n1, n2, n3, 0
n1      db 'libro', 0
n2      db 'bronceado', 0
n3      db 'estante', 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Letras en total: 21
```

#### Solución
```asm
; biblioteca: libnova.so
; enlazar: gcc -shared
format ELF64

public nova_medir

section '.text' executable
; int64_t nova_medir(const char *texto): cuantas letras tiene
nova_medir:
        push    rbx
        xor     ebx, ebx
.otra:
        cmp     byte [rdi + rbx], 0
        je      .fin
        inc     rbx
        jmp     .otra
.fin:
        mov     rax, rbx
        pop     rbx
        ret

section '.note.GNU-stack'
```

#### Al superarla
—Los errores que no hacen ruido también se encuentran —dice Nova—. Se revisa lo prestado. El Liche deja de sonreír. Mira sus miles de cajones. —¿Y lo que yo tengo acá… también es prestado?

#### Imagen
- El Liche, encorvado, mira sus propias manos llenas de etiquetas con expresión de duda; Sinapsis, alta y de filamentos de luz, lo observa con su único ojo.

### Micro-misión R03-N07-P6 · El catálogo

```meta
lugar: La Sala de los Nombres Perdidos
personajes: Supernova, Sinapsis
criatura: lich
carta: un catálogo | leer un nombre, buscarlo, usarlo si está y anotar los que no
recompensa: xp 40, oro 40
```

#### Escena
—Perdí el catálogo —dice el Liche—. Sin catálogo no sé de quién es cada nombre. Por eso los guardo todos.

Nova se arremanga el guantelete. —Entonces hagamos uno.

#### Gheco sugiere
Es todo junto: abrir tu biblioteca, leer nombres del teclado hasta que se terminen, buscar cada uno y llamarlo con 20 y 5. Los que no tienen dueño se cuentan en `R12`.

Van cuatro huecos:
- `scanf` devuelve cuántos datos leyó: si no es **1**, se terminó la entrada.
- `dlsym` quiere la manija en `RDI`: está en `RBX`.
- Si da 0, a `.sin_duenio`.
- Y se llama a lo que devolvió.

#### Desafío
Completá el catálogo.

#### Pasos
1. `cmp     eax, ___` → `1`.
2. `mov     rdi, ___`, antes de `call    dlsym` → `rbx`.
3. `___      .sin_duenio` → `jz`.
4. `call    ___` → `rax`.
5. Ejecutá.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn dlopen
extrn dlsym
extrn printf
extrn scanf

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     rdi, [t_lib]
        mov     esi, 2                  ; RTLD_NOW
        call    dlopen
        test    rax, rax
        jz      .fin
        mov     rbx, rax                ; la biblioteca
        xor     r12d, r12d              ; los que no tienen duenio
.pedir:
        lea     rdi, [f_leer]
        lea     rsi, [nombre]
        xor     eax, eax
        call    scanf
        cmp     eax, ___
        jne     .resumen

        mov     rdi, ___
        lea     rsi, [nombre]
        call    dlsym
        test    rax, rax
        ___      .sin_duenio

        mov     edi, 20
        mov     esi, 5
        call    ___
        lea     rdi, [f_da]
        lea     rsi, [nombre]
        mov     rdx, rax
        xor     eax, eax
        call    printf
        jmp     .pedir
.sin_duenio:
        inc     r12
        lea     rdi, [f_no]
        lea     rsi, [nombre]
        xor     eax, eax
        call    printf
        jmp     .pedir
.resumen:
        lea     rdi, [f_fin]
        mov     rsi, r12
        xor     eax, eax
        call    printf
.fin:

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
t_lib   db './libnova.so', 0
f_leer  db '%31s', 0
f_da    db '%-18s %ld', 10, 0
f_no    db '%-18s sin duenio', 10, 0
f_fin   db 'Catalogo listo. Sin duenio: %ld', 10, 0
nombre  rb 32

section '.note.GNU-stack'
```

#### Archivos
nova.asm
```asm
; biblioteca: libnova.so
; enlazar: gcc -shared
format ELF64

public nova_sumar
public nova_restar
public nova_multiplicar

section '.text' executable
; las tres reciben (int64_t a, int64_t b)
nova_sumar:
        lea     rax, [rdi + rsi]
        ret
nova_restar:
        mov     rax, rdi
        sub     rax, rsi
        ret
nova_multiplicar:
        mov     rax, rdi
        imul    rax, rsi
        ret

section '.note.GNU-stack'
```

#### Entrada
```
nova_sumar
nova_suma
nova_restar
abrir_portal
nova_multiplicar
```

#### Salida esperada
```
nova_sumar         25
nova_suma          sin duenio
nova_restar        15
abrir_portal       sin duenio
nova_multiplicar   100
Catalogo listo. Sin duenio: 2
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn dlopen
extrn dlsym
extrn printf
extrn scanf

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     rdi, [t_lib]
        mov     esi, 2                  ; RTLD_NOW
        call    dlopen
        test    rax, rax
        jz      .fin
        mov     rbx, rax                ; la biblioteca
        xor     r12d, r12d              ; los que no tienen duenio
.pedir:
        lea     rdi, [f_leer]
        lea     rsi, [nombre]
        xor     eax, eax
        call    scanf
        cmp     eax, 1
        jne     .resumen

        mov     rdi, rbx
        lea     rsi, [nombre]
        call    dlsym
        test    rax, rax
        jz      .sin_duenio

        mov     edi, 20
        mov     esi, 5
        call    rax
        lea     rdi, [f_da]
        lea     rsi, [nombre]
        mov     rdx, rax
        xor     eax, eax
        call    printf
        jmp     .pedir
.sin_duenio:
        inc     r12
        lea     rdi, [f_no]
        lea     rsi, [nombre]
        xor     eax, eax
        call    printf
        jmp     .pedir
.resumen:
        lea     rdi, [f_fin]
        mov     rsi, r12
        xor     eax, eax
        call    printf
.fin:

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
t_lib   db './libnova.so', 0
f_leer  db '%31s', 0
f_da    db '%-18s %ld', 10, 0
f_no    db '%-18s sin duenio', 10, 0
f_fin   db 'Catalogo listo. Sin duenio: %ld', 10, 0
nombre  rb 32

section '.note.GNU-stack'
```

#### Al superarla
El catálogo se despliega en el aire como un mapa de estrellas: cada nombre, con una línea de luz hasta su dueño. Las etiquetas salen volando de los cajones, de a cientos, y se van a sus bibliotecas. Quedan unas pocas. Las que nunca existieron.

El Liche las junta con cuidado, las guarda en **un** cajón y lo cierra. Después se sienta frente al catálogo, se endereza la capa y toca la campanita del mostrador. —Siguiente —dice, con voz de bibliotecario.

Nova sonríe. Detrás del mostrador, una pared entera parpadea. No es una pared: es **una ventana**. Enorme, con su barra de título y su botón de cerrar. Del otro lado, alguien de piedra y hielo mira sin moverse.

#### Imagen
- La sala redonda se abre: miles de etiquetas vuelan como estrellas, unidas por líneas de luz a sus bibliotecas; Supernova en el centro.
- El Liche, ahora derecho y sereno, sentado tras un mostrador con una campanita y un catálogo luminoso.
- Una ventana de sistema gigantesca, de marco helado, con un gólem de hielo inmóvil del otro lado; Supernova, chiquita, de espaldas, la mira.
