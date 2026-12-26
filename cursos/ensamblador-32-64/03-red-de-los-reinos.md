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

### Referencias

- [`printf`](https://man7.org/linux/man-pages/man3/printf.3.html) · todos los formatos · el manual de Linux, en inglés
- [`ldd`](https://man7.org/linux/man-pages/man1/ldd.1.html) · qué bibliotecas pide un programa · el manual de Linux, en inglés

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

### Referencias

- [`printf` en Windows](https://learn.microsoft.com/es-es/cpp/c-runtime-library/reference/printf-printf-l-wprintf-wprintf-l) · la versión de la biblioteca de C de Microsoft · Microsoft
- [Los encabezados de Windows de fasm](https://flatassembler.net/docs.php?article=win32) · `import`, `proc`, `invoke` y las estructuras · la página oficial, en inglés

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

### Referencias

- [Compiler Explorer](https://godbolt.org/) · escribís C y ves al lado el ensamblador que genera el compilador, en inglés
- [La ABI System V de 64 bits](https://gitlab.com/x86-psABIs/x86-64-ABI) · el documento que fija quién lleva cada dato en Linux, en inglés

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

### Referencias

- [`dlopen`](https://man7.org/linux/man-pages/man3/dlopen.3.html) · abrir una biblioteca con el programa andando · el manual de Linux, en inglés
- [`dlsym`](https://man7.org/linux/man-pages/man3/dlsym.3.html) · buscar una función por su nombre · el manual de Linux, en inglés
- [`LoadLibraryA`](https://learn.microsoft.com/es-es/windows/win32/api/libloaderapi/nf-libloaderapi-loadlibrarya) · lo mismo, en Windows · Microsoft
- [`GetProcAddress`](https://learn.microsoft.com/es-es/windows/win32/api/libloaderapi/nf-libloaderapi-getprocaddress) · buscar la función en la DLL · Microsoft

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

### Referencias

- [`DllMain`](https://learn.microsoft.com/es-es/windows/win32/dlls/dllmain) · la entrada de una DLL · Microsoft
- [`ld.so`](https://man7.org/linux/man-pages/man8/ld.so.8.html) · dónde busca Linux las bibliotecas · el manual de Linux, en inglés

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

### Referencias

- [`ctypes`](https://docs.python.org/es/3/library/ctypes.html) · llamar a tu biblioteca desde Python · la documentación oficial
- [P/Invoke](https://learn.microsoft.com/es-es/dotnet/standard/native-interop/pinvoke) · llamar a tu biblioteca desde C# · Microsoft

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

### Referencias

- [El orden de búsqueda de las DLL](https://learn.microsoft.com/es-es/windows/win32/dlls/dynamic-link-library-search-order) · en qué carpetas mira Windows, y en qué orden · Microsoft
- [`ld.so`](https://man7.org/linux/man-pages/man8/ld.so.8.html) · lo mismo, en Linux · el manual de Linux, en inglés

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
item: Ficha del Catálogo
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

## R03-N08 · La primera ventana: el programa que escucha

```meta
tipo: tema
criatura: golem
padre: R03-N07
precio: 0
temas: gui.eventos
usa: maq.bibliotecas, maq.convenciones, prog.funciones, prog.condicionales
```

### Crónica

La ventana mide como un edificio. Nova camina a lo largo del vidrio, y del otro lado camina su reflejo.

Detrás, sentado en un trono de escarcha, hay un gólem. Piedra oscura, hielo en las juntas. Tiene una mano levantada, como quien estaba por contestar algo. No parpadea.

—¿Está… apagado? —susurra Gheco.

—Está esperando algo —dice Sinapsis—. Hace mucho.

Por debajo de la ventana, desde el fondo de la Red, viene una fila de luces chiquitas. Llegan hasta el trono, una detrás de otra, y ahí se amontonan. Miles. Nadie las atiende.

Nova apoya la mano en el vidrio. —Para despertarlo, primero tengo que aprender a hacer una de estas.

### Objetivos

Abrir una ventana de verdad en Windows y en Linux, entender la **cola de mensajes** y contestar lo que hace la persona: un
clic, una tecla, la X para cerrar.

### Antes de empezar

- `invoke`, `frame` y `proc`, de Supernova.
- Las bibliotecas: hoy se usan `USER32.DLL` (Windows) y `libX11` (Linux).
- Un *callback*: una función tuya que llama **otro**. Como la que le pasaste a `qsort`.

### Explicación

#### El programa deja de mandar
Hasta hoy tu programa decidía todo: preguntaba, esperaba la respuesta y seguía. Con una ventana es al revés. La persona puede hacer clic, escribir, achicarla o cerrarla, **cuando quiera**.

El sistema anota cada cosa como un **mensaje** y la deja en una fila: la **cola de mensajes**. Tu programa los saca de a uno:
```
  clic   ─┐                        ┌────────────────────┐
  tecla  ─┼──> [ la cola ] ──────> │ sacar un mensaje   │
  cerrar ─┘                        │ contestarlo        │
                                   │ volver a la cola   │
                                   └────────────────────┘
```
Eso es el **bucle de mensajes**. Todo programa con ventanas tiene uno adentro: el bloc de notas, un navegador, un juego. Y mientras no pasa nada, el programa duerme: no gasta nada.

#### En Windows, cuatro pasos
1. **El molde** (`RegisterClassExA`). Antes de abrir una ventana se registra su *clase*. Lo más importante que dice es **qué función va a contestar los mensajes**. La nuestra se llama `WndProc`.
2. **La ventana** (`CreateWindowExA`). Título, estilo, posición y tamaño. Devuelve su *manija* (`HWND`): el número con el que la vas a nombrar.
3. **El bucle.**
```asm
.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; dormir hasta que haya uno
        test    eax, eax
        jz      .fin                            ; 0: no hay mas, terminar
        invoke  TranslateMessage, mensaje       ; de tecla a letra
        invoke  DispatchMessageA, mensaje       ; mandarlo a WndProc
        jmp     .bucle
```
4. **`WndProc`**, que Windows llama con cada mensaje.

En el estilo, `WS_OVERLAPPEDWINDOW` es «una ventana común: con título, borde y botones». `WS_VISIBLE` es «que se vea».

#### `WndProc`: la que contesta
Recibe cuatro datos: la ventana (`hwnd`), **qué pasó** (`umsg`) y dos con los detalles (`wparam` y `lparam`). Compara `umsg` con los mensajes que le interesan:

| Mensaje | Cuándo llega | Los detalles |
|---|---|---|
| `WM_LBUTTONDOWN` | clic izquierdo | en `lparam`: x (los 16 bits de abajo) e y (los 16 de arriba) |
| `WM_KEYDOWN` | se apretó una tecla | en `wparam`: su código |
| `WM_TIMER` | pasó el tiempo que pediste | en `wparam`: qué temporizador |
| `WM_CLOSE` | tocaron la X | — |
| `WM_DESTROY` | la ventana se está yendo | — |

Lo que **no** le interesa se lo pasa a **`DefWindowProcA`**, que hace lo de siempre: dibujar el borde, mover la ventana, cerrarla con la X. Si no se lo pasás, nada de eso anda.

Cuando contestó, devuelve 0 (`xor eax, eax`).

#### Cerrar son dos cosas
Cuando la ventana se destruye, llega `WM_DESTROY`. Pero **el programa sigue vivo**: el bucle está esperando mensajes. Con `PostQuitMessage` le dejás un último aviso en la cola, `WM_QUIT`, y `GetMessageA` devuelve 0.

Sin eso queda un programa sin ventana que nadie ve y no termina nunca.

#### Los datos en registros, otra vez
Los cuatro datos llegan en `RCX`, `RDX`, `R8` y `R9`, y cualquier `invoke` los pisa. Por eso `WndProc` empieza guardándolos en su lugar de la sombra: `mov [hwnd], rcx`. Desde ahí se usan por su nombre.

Y otra vez la regla: en un `invoke`, tus datos van en `R10`, `R11` o en memoria. Nunca en `RCX`, `RDX`, `R8` ni `R9`.

#### En Linux: el servidor X
En Linux, las ventanas las dibuja **otro programa**, el **servidor X**. El tuyo se conecta y le pide cosas con la biblioteca `libX11` (se enlaza con `-lX11`):
1. `XOpenDisplay` se conecta. Lo que devuelve va como primer dato en casi todo.
2. `XCreateSimpleWindow` crea la ventana. Tiene **9 datos**: seis en registros y tres en la pila.
3. `XSelectInput` dice **qué eventos** querés (X les dice *eventos* a los mensajes). Lo que no pidas, no llega.
4. `XMapWindow` la muestra.
5. `XNextEvent` espera el próximo evento. El primer número dice qué es. No hay `WndProc`: los contestás ahí mismo.

| | Windows | Linux |
|---|---|---|
| Qué llega | todo | solo lo que pediste |
| Esperar | `GetMessageA` | `XNextEvent` |
| Quién contesta | `WndProc` | el mismo bucle |
| Un clic | `lparam` | x en `evento + 64`, y en `evento + 68` |
| La X de la ventana | `WM_CLOSE` | `ClientMessage`, si lo pediste |

#### La X de la ventana, en Linux
Si no avisás nada, tocar la X **corta la conexión**: el programa muere de golpe, sin poder guardar. Para enterarte, se lo pedís:
- `XInternAtom` te da el número que representa el texto `WM_DELETE_WINDOW`. A ese número se le dice *átomo*.
- `XSetWMProtocols` dice: «cuando toquen la X, mandame eso».

Después llega un `ClientMessage` con ese átomo en `evento + 56`.

#### La Entrada es la persona
En el tablero, la ventana se abre de verdad: la podés tocar y cerrar con la X. Al comprobar una micro-misión, la persona hace lo que dice la **Entrada**, un renglón por cosa:

| Renglón | Qué hace |
|---|---|
| `clic 120 40` | un clic en x = 120, y = 40 (desde la esquina de arriba a la izquierda, hacia abajo) |
| `tecla Esc` | aprieta una tecla |
| `escribir Nova` | escribe eso |
| `esperar 500` | espera 500 milisegundos (medio segundo) |
| `cerrar` | toca la X |

Si no hay Entrada, la persona **sos vos**: mirá la ventana y cerrala con la X. Recién ahí se comprueba.

### Código de ejemplo

```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  printf, t_fin
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_LBUTTONDOWN
        je      .clic
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.clic:
        movsx   r10d, word [lparam]             ; x: los 16 bits de abajo
        movsx   r11d, word [lparam + 2]         ; y: los 16 de arriba
        invoke  printf, f_clic, r10, r11
        xor     eax, eax
        ret

.destruir:
        invoke  printf, t_adios
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
f_clic  db 'Clic en (%d, %d)', 10, 0
t_adios db 'La ventana se fue: aviso al bucle.', 10, 0
t_fin   db 'GetMessageA dio 0: fin.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

### Entrada de ejemplo

```
clic 120 40
clic 30 90
cerrar
```

### Salida esperada

```
Clic en (120, 40)
Clic en (30, 90)
La ventana se fue: aviso al bucle.
GetMessageA dio 0: fin.
```

### ¿Para qué sirve?

El bucle de mensajes está en todos lados, aunque no lo veas. `addEventListener` en una página, el `OnClick` de C#, el `mainloop()` de Python: por debajo, alguien saca mensajes de una cola y llama a tu función. Hoy ese alguien sos vos.

**En tu compu (Windows):** `fasm2 main.asm main.exe` y `main.exe`. Es un programa de consola, así ves los mensajes; para que no abra la consola, cambiá `console` por `GUI` en el primer renglón. **En Linux:** `sudo apt install libx11-dev` una sola vez; después `fasm2 main.asm main.o`, `gcc -no-pie main.o -lX11 -o main` y `./main`. Si tu Linux usa Wayland (el reemplazo nuevo de X), anda igual: trae un traductor.

### Errores habituales

**Gólem: sin `PostQuitMessage`.** La ventana se cierra y el programa queda vivo, escondido, en el Administrador de tareas.

**Gólem: no llamar a `DefWindowProcA`.** La ventana no se mueve, no se dibuja y la X no hace nada.

**Ogro: la ventana invisible.** Falta `WS_VISIBLE` (Windows) o `XMapWindow` (Linux). Existe, pero nadie la ve.

**Troll: usar `RCX` después de un `invoke`.** Ya no es la ventana. Usá `[hwnd]`.

**Ogro: los eventos que no pediste (Linux).** Sin `ButtonPressMask`, los clics no llegan, y nadie te avisa.

### Prueba del sello

- ¿Qué es la cola de mensajes? ¿Por qué el programa no gasta nada mientras nadie lo toca?
- ¿Quién llama a `WndProc`?
- ¿Para qué está `DefWindowProcA`?
- ¿Por qué cerrar la ventana no termina el programa? ¿Qué lo termina?
- En Linux, ¿qué pasa si no pedís `WM_DELETE_WINDOW`?

### Referencias

- [Tu primer programa de Windows](https://learn.microsoft.com/es-es/windows/win32/learnwin32/your-first-windows-program) · la ventana mínima, explicada en C++ · Microsoft
- [Los mensajes de una ventana](https://learn.microsoft.com/es-es/windows/win32/learnwin32/window-messages) · la cola y el bucle · Microsoft
- [El manual de Xlib](https://tronche.com/gui/x/xlib/) · las ventanas en Linux, en inglés

### Micro-misión R03-N08-P1 · La ventana que nadie ve

```meta
lugar: El ventanal helado
personajes: Supernova, Gheco
criatura: golem
carta: WS_VISIBLE | en el estilo de la ventana: que se vea. Sin eso existe, pero escondida
recompensa: xp 20, oro 20
```

#### Escena
Nova termina su primera ventana y da un paso atrás para admirarla. No hay nada. —¿Dónde está? —pregunta Gheco. —Acá —dice Nova, tanteando el aire—. Creo.

#### Gheco sugiere
El estilo dice **cómo es** la ventana. `WS_OVERLAPPEDWINDOW` es «una común, con título, borde y botones». Pero ninguna de esas dice que se muestre.

Los estilos se suman: `WS_OVERLAPPEDWINDOW + WS_VISIBLE`.

**El resto del código, por única vez.** Vas a verlo igual en todas las ventanas:
- `clase WNDCLASSEX …` es **el molde**: dice cuánto mide (`sizeof` es «el tamaño de»), qué función contesta (`WndProc`), el puntero del mouse (`IDC_ARROW`, la flecha) y de qué programa es (`hInstance`).
- `CW_USEDEFAULT`: «ubicala donde quieras».
- `mensaje MSG`: el lugar donde `GetMessageA` deja cada mensaje. `TranslateMessage` convierte teclas en letras y `DispatchMessageA` se lo da a `WndProc`.
- `WndProc` recibe cuatro datos: `hwnd` (la ventana), `umsg` (qué pasó), `wparam` y `lparam` (los detalles). Los guarda apenas llegan.
- `WM_DESTROY`: el mensaje que llega cuando la ventana se va.

#### Desafío
Hacé que la ventana se vea.

#### Pasos
1. Ejecutá y leé qué dice el Gólem.
2. Buscá `WS_OVERLAPPEDWINDOW` en `CreateWindowExA`.
3. Agregale `+ WS_VISIBLE`, antes de la coma.
4. Ejecutá: ahí está. Cerrala con la X para que se compruebe.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.destruir:
        invoke  printf, t_adios
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
t_adios db 'La persona vio la ventana y la cerro.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Salida esperada
```
La persona vio la ventana y la cerro.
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.destruir:
        invoke  printf, t_adios
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
t_adios db 'La persona vio la ventana y la cerro.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
Un rectángulo de luz cian se abre en el aire, con su barra de título y su X. Nova pasa la mano por el borde. Del otro lado del ventanal, al gólem se le derrite una gota.

#### Imagen
- Supernova abre los brazos frente a un marco de ventana luminoso que recién aparece en el aire; atrás, un ventanal gigante helado con un gólem sentado.

### Micro-misión R03-N08-P2 · La fila de luces

```meta
lugar: El ventanal helado
personajes: Supernova, Sinapsis
carta: el bucle | GetMessageA espera uno, DispatchMessageA lo manda a WndProc; 0 es el final
recompensa: xp 20, oro 20
```

#### Escena
—Una ventana sin bucle es un buzón que nadie abre —dice Sinapsis, y señala la fila de luces—. Las cartas llegan igual.

#### Gheco sugiere
El bucle son cuatro pasos: **pedir** un mensaje, ver si es el último, **mandarlo** a `WndProc` y volver.

- Pide: `GetMessageA`. Si no hay, duerme ahí.
- Devuelve 0 cuando se terminó: hay que saltar a `.fin`.
- Manda: `DispatchMessageA`.

Para ver las luces, `WndProc` contesta un mensaje más: `WM_LBUTTONDOWN`, el clic izquierdo.

#### Desafío
Completá el bucle de mensajes.

#### Pasos
1. `invoke  ___, mensaje, 0, 0, 0` → `GetMessageA`.
2. `jz      ___` → `.fin`.
3. El último: `invoke  ___, mensaje` → `DispatchMessageA`.
4. Ejecutá: se ven los dos clics.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  ___, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      ___                             ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  ___, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  printf, t_fin
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_LBUTTONDOWN
        je      .clic
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.clic:
        invoke  printf, t_clic
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
t_clic  db 'Una luz atendida.', 10, 0
t_fin   db 'No quedan mas.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Entrada
```
clic 60 50
clic 200 80
cerrar
```

#### Salida esperada
```
Una luz atendida.
Una luz atendida.
No quedan mas.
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  printf, t_fin
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_LBUTTONDOWN
        je      .clic
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.clic:
        invoke  printf, t_clic
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
t_clic  db 'Una luz atendida.', 10, 0
t_fin   db 'No quedan mas.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
Dos lucecitas entran por la ventana de Nova, una atrás de la otra, dan una vuelta contentas y se van. Las miles que esperan al gólem se dan vuelta a mirar.

#### Imagen
- Una fila de lucecitas entra de a una por una ventana flotante; Supernova las recibe con la mano abierta; atrás, miles de luces amontonadas miran.

### Micro-misión R03-N08-P3 · El programa fantasma

```meta
lugar: El ventanal helado
personajes: Supernova, Gheco
criatura: golem
carta: PostQuitMessage | la ventana se fue; esto le avisa al bucle que termine
recompensa: xp 20, oro 20
```

#### Escena
Gheco toca la X. La ventana se cierra. Nova espera. El programa… sigue ahí. Sin ventana. Escuchando en la oscuridad.

#### Gheco sugiere
Cerrar la ventana y terminar el programa son **dos cosas**. Cuando se destruye, llega `WM_DESTROY`; ahí el programa tiene que dejarle al bucle el último aviso.

Se hace con `invoke  PostQuitMessage, 0`. El 0 es el código de salida: todo bien.

#### Desafío
Hacé que el programa termine cuando se va la ventana.

#### Pasos
1. Ejecutá: el Gólem dice que no queda ninguna ventana.
2. Buscá la etiqueta `.destruir`.
3. Debajo de su `printf`, agregá `invoke  PostQuitMessage, 0`.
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  printf, t_fin
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.destruir:
        invoke  printf, t_adios
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
t_adios db 'La ventana se fue.', 10, 0
t_fin   db 'Y el programa tambien.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Entrada
```
cerrar
```

#### Salida esperada
```
La ventana se fue.
Y el programa tambien.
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  printf, t_fin
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.destruir:
        invoke  printf, t_adios
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
t_adios db 'La ventana se fue.', 10, 0
t_fin   db 'Y el programa tambien.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
—Despedirse también es un mensaje —dice Sinapsis. Nova mira al gólem. —Él nunca recibió el suyo.

#### Imagen
- Una silueta transparente de programa flota en la oscuridad sin ventana; Supernova le entrega una lucecita de despedida.

### Micro-misión R03-N08-P4 · Dónde tocaste

```meta
lugar: El ventanal helado
personajes: Supernova, Gheco
carta: lparam de un clic | x en los 16 bits de abajo, y en los 16 de arriba: dos números en uno
recompensa: xp 20, oro 20
```

#### Escena
Gheco aprieta el vidrio con la nariz en tres lugares distintos. Nova quiere saber cuáles.

#### Gheco sugiere
`lparam` trae **dos** números pegados, de 16 bits cada uno:
```
   bits 31..16    bits 15..0
       y              x
```
`word [lparam]` lee los 16 de abajo: la x. La y está **2 bytes más adelante** (16 bits son 2 bytes).

`movsx` lee un número chico y lo agranda cuidando el signo: en un escritorio con dos pantallas, puede ser negativo.

#### Desafío
Leé la y del clic.

#### Pasos
1. Buscá `movsx   r11d, word [lparam + ___]`.
2. Poné `2`.
3. Ejecutá: las tres marcas de nariz.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_LBUTTONDOWN
        je      .clic
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.clic:
        movsx   r10d, word [lparam]             ; x
        movsx   r11d, word [lparam + ___]        ; y
        invoke  printf, f_clic, r10, r11
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
f_clic  db 'Marca de nariz en (%d, %d)', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Entrada
```
clic 40 30
clic 150 75
clic 300 100
cerrar
```

#### Salida esperada
```
Marca de nariz en (40, 30)
Marca de nariz en (150, 75)
Marca de nariz en (300, 100)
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_LBUTTONDOWN
        je      .clic
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.clic:
        movsx   r10d, word [lparam]             ; x
        movsx   r11d, word [lparam + 2]         ; y
        invoke  printf, f_clic, r10, r11
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
f_clic  db 'Marca de nariz en (%d, %d)', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
Tres marcas redondas en el vidrio, cada una con su número. Gheco las mira orgulloso. —Soy un artista.

#### Imagen
- Gheco, con la nariz pegada al vidrio de una ventana flotante, deja tres marcas redondas con coordenadas luminosas.

### Micro-misión R03-N08-P5 · Esc es «me voy»

```meta
lugar: El ventanal helado
personajes: Supernova, Sinapsis
carta: WM_KEYDOWN | en wparam, el código de la tecla: las letras, su ASCII en mayúscula; Esc es 27
recompensa: xp 20, oro 20
```

#### Escena
Las ventanas buenas se cierran con Esc. Las mejores, también, te escuchan escribir.

#### Gheco sugiere
`WM_KEYDOWN` trae en `wparam` el **código** de la tecla. Las letras usan su número ASCII en mayúscula (N es 78). Las otras tienen nombre: `VK_ESCAPE`, `VK_RETURN`, `VK_LEFT`.

Para cerrar desde el programa está `DestroyWindow`, con la manija de la ventana. Después llega solo el `WM_DESTROY`, y de ahí en más ya sabés.

#### Desafío
Hacé que Esc cierre la ventana.

#### Pasos
1. `cmp     [wparam], ___` → `VK_ESCAPE`.
2. `invoke  ___, [hwnd]` → `DestroyWindow`.
3. Ejecutá: tres teclas y afuera. Nadie tocó la X.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_KEYDOWN
        je      .tecla
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.tecla:
        cmp     [wparam], ___
        je      .salir
        invoke  printf, f_tecla, [wparam], [wparam]
        xor     eax, eax
        ret
.salir:
        invoke  printf, t_esc
        invoke  ___, [hwnd]
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
f_tecla db 'Tecla %d: %c', 10, 0
t_esc   db 'Esc: me voy.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Entrada
```
tecla N
tecla O
tecla V
tecla Esc
```

#### Salida esperada
```
Tecla 78: N
Tecla 79: O
Tecla 86: V
Esc: me voy.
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_KEYDOWN
        je      .tecla
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.tecla:
        cmp     [wparam], VK_ESCAPE
        je      .salir
        invoke  printf, f_tecla, [wparam], [wparam]
        xor     eax, eax
        ret
.salir:
        invoke  printf, t_esc
        invoke  DestroyWindow, [hwnd]
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
f_tecla db 'Tecla %d: %c', 10, 0
t_esc   db 'Esc: me voy.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
N, O, V. Esc. La ventana se pliega como una carta y desaparece. Al gólem se le movió un dedo. Gheco jura que lo vio.

#### Imagen
- Letras luminosas N, O y V entran en una ventana que se pliega como una carta; detrás del ventanal helado, un dedo de piedra apenas levantado.

### Micro-misión R03-N08-P6 · El título que cuenta

```meta
lugar: El ventanal helado
personajes: Supernova, Gheco
carta: SetWindowTextA | cambia el texto de una ventana; GetWindowTextA lo lee
recompensa: xp 20, oro 20
```

#### Escena
Gheco toca la ventana muchas veces seguidas. —¿Cuántas van? —pregunta Nova. —No sé. Que lo diga ella.

#### Gheco sugiere
El título de una ventana se cambia con `SetWindowTextA`: la manija y el texto nuevo. Para armar el texto con un número adentro está `sprintf`, igual que `printf` pero escribe **en la memoria** (en `nuevo`) y no en la pantalla.

Acá están las dos cosas, pero el contador no se mueve: falta sumarle 1 en cada clic. Y el título hay que mandarlo.

#### Desafío
Contá los clics en el título.

#### Pasos
1. En `.clic`, primero: `inc     [clics]`.
2. `sprintf` ya arma el texto en `nuevo`. Debajo, agregá `invoke  SetWindowTextA, [hwnd], nuevo`.
3. Ejecutá. Al cerrar, el programa lee su propio título y lo muestra.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_LBUTTONDOWN
        je      .clic
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.clic:
        invoke  sprintf, nuevo, f_titulo, [clics]
        xor     eax, eax
        ret

.destruir:
        invoke  GetWindowTextA, [hwnd], leido, 64
        invoke  printf, f_final, leido
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
clics    dq 0
nuevo    rb 64
leido    rb 64
f_titulo db 'Nova - %lld clics', 0
f_final  db 'El titulo dice: %s', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', sprintf, 'sprintf', \
                exit, 'exit'
```

#### Entrada
```
clic 50 50
clic 60 50
clic 70 50
clic 80 50
cerrar
```

#### Salida esperada
```
El titulo dice: Nova - 4 clics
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_LBUTTONDOWN
        je      .clic
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.clic:
        inc     [clics]
        invoke  sprintf, nuevo, f_titulo, [clics]
        invoke  SetWindowTextA, [hwnd], nuevo
        xor     eax, eax
        ret

.destruir:
        invoke  GetWindowTextA, [hwnd], leido, 64
        invoke  printf, f_final, leido
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
clics    dq 0
nuevo    rb 64
leido    rb 64
f_titulo db 'Nova - %lld clics', 0
f_final  db 'El titulo dice: %s', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', sprintf, 'sprintf', \
                exit, 'exit'
```

#### Al superarla
«Nova - 4 clics». —¿Y si toco cinco? —Cinco —dice Nova. —¿Y seis? —Gheco.

#### Imagen
- Gheco toca muchas veces una ventana flotante cuya barra de título muestra un número que sube; Supernova se ríe.

### Micro-misión R03-N08-P7 · Lo que no pedís no llega

```meta
lugar: La orilla de Linux del ventanal
personajes: Supernova, Sinapsis
carta: XSelectInput | la lista de eventos que querés: lo que no esté, no llega
recompensa: xp 20, oro 20
```

#### Escena
Del lado de Linux, la ventana la dibuja otro: el servidor X, un gigante amable con un lápiz. —¿Clics? —dice—. Nadie me pidió clics.

#### Gheco sugiere
En X, los eventos se **piden** con `XSelectInput`. Cada uno es un bit, y se juntan con `or`:
- `ExposureMask`: cuando hay que dibujar.
- `ButtonPressMask`: los clics.

El que falta no da error: simplemente no llega nunca.

**El resto del código, por única vez:**
- `XOpenDisplay` se conecta con el servidor X; `XDefaultRootWindow` da el escritorio, la «madre» de tu ventana.
- `XCreateSimpleWindow` la crea, con un fondo blanco (`0FFFFFFh`), y `XMapWindow` la muestra.
- `XNextEvent` espera un evento y lo deja en `evento`.
- `XInternAtom` y `ClientMessage` son para la X de la ventana: los ves en la próxima.
- `XDestroyWindow` y `XCloseDisplay` cierran la ventana y la conexión.
- `align 8` acomoda lo que sigue en una dirección múltiplo de 8.

#### Desafío
Pedile los clics al servidor X.

#### Pasos
1. Ejecutá: la ventana se abre y los clics se pierden.
2. Buscá `mov     edx, ExposureMask`, antes de `XSelectInput`.
3. Agregale ` or ButtonPressMask`.
4. Ejecutá: las coordenadas vienen en `evento + 64` y `evento + 68`.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lX11 -o %e
format ELF64

public main
extrn XOpenDisplay
extrn XDefaultRootWindow
extrn XCreateSimpleWindow
extrn XStoreName
extrn XSelectInput
extrn XInternAtom
extrn XSetWMProtocols
extrn XMapWindow
extrn XNextEvent
extrn XDestroyWindow
extrn XCloseDisplay
extrn printf

; los numeros de X11/X.h
ButtonPress     = 4
ClientMessage   = 33
ExposureMask    = 1 shl 15
ButtonPressMask = 1 shl 2

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13

        xor     edi, edi
        call    XOpenDisplay            ; conectarse con el servidor X
        mov     rbx, rax                ; RBX = la conexion
        mov     rdi, rbx
        call    XDefaultRootWindow      ; el escritorio: la madre de la ventana
        sub     rsp, 8                  ; relleno
        push    0FFFFFFh                ; 9no: el fondo
        push    0                       ; 8vo: el borde
        push    1                       ; 7mo: cuanto mide el borde
        mov     rdi, rbx
        mov     rsi, rax
        xor     edx, edx                ; x, y
        xor     ecx, ecx
        mov     r8d, 360                ; ancho y alto
        mov     r9d, 160
        call    XCreateSimpleWindow
        add     rsp, 32
        mov     r12, rax                ; R12 = la ventana

        mov     rdi, rbx
        mov     rsi, r12
        lea     rdx, [titulo]
        call    XStoreName
        mov     rdi, rbx                ; que eventos queremos
        mov     rsi, r12
        mov     edx, ExposureMask
        call    XSelectInput
        mov     rdi, rbx                ; que la X nos avise
        lea     rsi, [t_cerrar]
        xor     edx, edx
        call    XInternAtom
        mov     [cerrar], rax
        mov     rdi, rbx
        mov     rsi, r12
        lea     rdx, [cerrar]
        mov     ecx, 1
        call    XSetWMProtocols
        mov     rdi, rbx
        mov     rsi, r12
        call    XMapWindow              ; y que se vea

.bucle:
        mov     rdi, rbx
        lea     rsi, [evento]
        call    XNextEvent              ; esperar un evento
        mov     eax, dword [evento]     ; su tipo
        cmp     eax, ButtonPress
        je      .clic
        cmp     eax, ClientMessage
        jne     .bucle
        mov     rax, qword [evento + 56]
        cmp     rax, [cerrar]
        jne     .bucle
        mov     rdi, rbx
        mov     rsi, r12
        call    XDestroyWindow
        mov     rdi, rbx
        call    XCloseDisplay
        xor     eax, eax
        pop     r13
        pop     r12
        pop     rbx
        ret

.clic:
        lea     rdi, [f_clic]
        mov     esi, dword [evento + 64]
        mov     edx, dword [evento + 68]
        xor     eax, eax
        call    printf
        jmp     .bucle

section '.data' writeable
align 8
cerrar   dq 0
evento   rb 192                         ; un evento de X ocupa 192 bytes
titulo   db 'Nova', 0
t_cerrar db 'WM_DELETE_WINDOW', 0
f_clic   db 'El gigante avisa: clic en (%d, %d)', 10, 0

section '.note.GNU-stack'
```

#### Entrada
```
clic 90 45
clic 200 110
cerrar
```

#### Salida esperada
```
El gigante avisa: clic en (90, 45)
El gigante avisa: clic en (200, 110)
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lX11 -o %e
format ELF64

public main
extrn XOpenDisplay
extrn XDefaultRootWindow
extrn XCreateSimpleWindow
extrn XStoreName
extrn XSelectInput
extrn XInternAtom
extrn XSetWMProtocols
extrn XMapWindow
extrn XNextEvent
extrn XDestroyWindow
extrn XCloseDisplay
extrn printf

; los numeros de X11/X.h
ButtonPress     = 4
ClientMessage   = 33
ExposureMask    = 1 shl 15
ButtonPressMask = 1 shl 2

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13

        xor     edi, edi
        call    XOpenDisplay            ; conectarse con el servidor X
        mov     rbx, rax                ; RBX = la conexion
        mov     rdi, rbx
        call    XDefaultRootWindow      ; el escritorio: la madre de la ventana
        sub     rsp, 8                  ; relleno
        push    0FFFFFFh                ; 9no: el fondo
        push    0                       ; 8vo: el borde
        push    1                       ; 7mo: cuanto mide el borde
        mov     rdi, rbx
        mov     rsi, rax
        xor     edx, edx                ; x, y
        xor     ecx, ecx
        mov     r8d, 360                ; ancho y alto
        mov     r9d, 160
        call    XCreateSimpleWindow
        add     rsp, 32
        mov     r12, rax                ; R12 = la ventana

        mov     rdi, rbx
        mov     rsi, r12
        lea     rdx, [titulo]
        call    XStoreName
        mov     rdi, rbx                ; que eventos queremos
        mov     rsi, r12
        mov     edx, ExposureMask or ButtonPressMask
        call    XSelectInput
        mov     rdi, rbx                ; que la X nos avise
        lea     rsi, [t_cerrar]
        xor     edx, edx
        call    XInternAtom
        mov     [cerrar], rax
        mov     rdi, rbx
        mov     rsi, r12
        lea     rdx, [cerrar]
        mov     ecx, 1
        call    XSetWMProtocols
        mov     rdi, rbx
        mov     rsi, r12
        call    XMapWindow              ; y que se vea

.bucle:
        mov     rdi, rbx
        lea     rsi, [evento]
        call    XNextEvent              ; esperar un evento
        mov     eax, dword [evento]     ; su tipo
        cmp     eax, ButtonPress
        je      .clic
        cmp     eax, ClientMessage
        jne     .bucle
        mov     rax, qword [evento + 56]
        cmp     rax, [cerrar]
        jne     .bucle
        mov     rdi, rbx
        mov     rsi, r12
        call    XDestroyWindow
        mov     rdi, rbx
        call    XCloseDisplay
        xor     eax, eax
        pop     r13
        pop     r12
        pop     rbx
        ret

.clic:
        lea     rdi, [f_clic]
        mov     esi, dword [evento + 64]
        mov     edx, dword [evento + 68]
        xor     eax, eax
        call    printf
        jmp     .bucle

section '.data' writeable
align 8
cerrar   dq 0
evento   rb 192                         ; un evento de X ocupa 192 bytes
titulo   db 'Nova', 0
t_cerrar db 'WM_DELETE_WINDOW', 0
f_clic   db 'El gigante avisa: clic en (%d, %d)', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
—¡Haberlo dicho antes! —El gigante del lápiz anota «clics» en su libreta. A partir de ahora, avisa.

#### Imagen
- Un gigante amable de luz con un lápiz enorme dibuja el marco de una ventana y anota en una libreta; Supernova le habla desde abajo.

### Micro-misión R03-N08-P8 · La X sin portazo

```meta
lugar: La orilla de Linux del ventanal
personajes: Supernova, Sinapsis
carta: ClientMessage | la X de la ventana avisa con el átomo WM_DELETE_WINDOW, y el programa decide
recompensa: xp 20, oro 20
```

#### Escena
Del lado de Linux, tocar la X es un portazo: se corta todo, y lo que estaba sin guardar se pierde.

#### Gheco sugiere
Se arregla en dos partes. La primera ya está: `XSetWMProtocols` le pide al servidor que avise.

La segunda es **reconocer** el aviso. Llega un evento `ClientMessage`, y en `evento + 56` trae el átomo: hay que compararlo con el que guardaste en `cerrar`. Si es ese, guardar y salir.

#### Desafío
Reconocé el pedido de cerrar.

#### Pasos
1. `cmp     eax, ___` → `ClientMessage`.
2. `mov     rax, qword [evento + ___]` → `56`.
3. `cmp     rax, ___` → `[cerrar]`.
4. Ejecutá: guarda y se despide.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lX11 -o %e
format ELF64

public main
extrn XOpenDisplay
extrn XDefaultRootWindow
extrn XCreateSimpleWindow
extrn XStoreName
extrn XSelectInput
extrn XInternAtom
extrn XSetWMProtocols
extrn XMapWindow
extrn XNextEvent
extrn XDestroyWindow
extrn XCloseDisplay
extrn printf

; los numeros de X11/X.h
ClientMessage   = 33
ExposureMask    = 1 shl 15

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13

        xor     edi, edi
        call    XOpenDisplay            ; conectarse con el servidor X
        mov     rbx, rax                ; RBX = la conexion
        mov     rdi, rbx
        call    XDefaultRootWindow      ; el escritorio: la madre de la ventana
        sub     rsp, 8                  ; relleno
        push    0FFFFFFh                ; 9no: el fondo
        push    0                       ; 8vo: el borde
        push    1                       ; 7mo: cuanto mide el borde
        mov     rdi, rbx
        mov     rsi, rax
        xor     edx, edx                ; x, y
        xor     ecx, ecx
        mov     r8d, 360                ; ancho y alto
        mov     r9d, 160
        call    XCreateSimpleWindow
        add     rsp, 32
        mov     r12, rax                ; R12 = la ventana

        mov     rdi, rbx
        mov     rsi, r12
        lea     rdx, [titulo]
        call    XStoreName
        mov     rdi, rbx                ; que eventos queremos
        mov     rsi, r12
        mov     edx, ExposureMask
        call    XSelectInput
        mov     rdi, rbx                ; que la X nos avise
        lea     rsi, [t_cerrar]
        xor     edx, edx
        call    XInternAtom
        mov     [cerrar], rax
        mov     rdi, rbx
        mov     rsi, r12
        lea     rdx, [cerrar]
        mov     ecx, 1
        call    XSetWMProtocols
        mov     rdi, rbx
        mov     rsi, r12
        call    XMapWindow              ; y que se vea

.bucle:
        mov     rdi, rbx
        lea     rsi, [evento]
        call    XNextEvent              ; esperar un evento
        mov     eax, dword [evento]     ; su tipo
        cmp     eax, ___
        jne     .bucle
        mov     rax, qword [evento + ___]
        cmp     rax, ___
        jne     .bucle
        lea     rdi, [t_chau]
        xor     eax, eax
        call    printf
        mov     rdi, rbx
        mov     rsi, r12
        call    XDestroyWindow
        mov     rdi, rbx
        call    XCloseDisplay
        xor     eax, eax
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
align 8
cerrar   dq 0
evento   rb 192                         ; un evento de X ocupa 192 bytes
titulo   db 'Nova', 0
t_cerrar db 'WM_DELETE_WINDOW', 0
t_chau   db 'Pidieron cerrar: guardo todo y me voy.', 10, 0

section '.note.GNU-stack'
```

#### Entrada
```
cerrar
```

#### Salida esperada
```
Pidieron cerrar: guardo todo y me voy.
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lX11 -o %e
format ELF64

public main
extrn XOpenDisplay
extrn XDefaultRootWindow
extrn XCreateSimpleWindow
extrn XStoreName
extrn XSelectInput
extrn XInternAtom
extrn XSetWMProtocols
extrn XMapWindow
extrn XNextEvent
extrn XDestroyWindow
extrn XCloseDisplay
extrn printf

; los numeros de X11/X.h
ClientMessage   = 33
ExposureMask    = 1 shl 15

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13

        xor     edi, edi
        call    XOpenDisplay            ; conectarse con el servidor X
        mov     rbx, rax                ; RBX = la conexion
        mov     rdi, rbx
        call    XDefaultRootWindow      ; el escritorio: la madre de la ventana
        sub     rsp, 8                  ; relleno
        push    0FFFFFFh                ; 9no: el fondo
        push    0                       ; 8vo: el borde
        push    1                       ; 7mo: cuanto mide el borde
        mov     rdi, rbx
        mov     rsi, rax
        xor     edx, edx                ; x, y
        xor     ecx, ecx
        mov     r8d, 360                ; ancho y alto
        mov     r9d, 160
        call    XCreateSimpleWindow
        add     rsp, 32
        mov     r12, rax                ; R12 = la ventana

        mov     rdi, rbx
        mov     rsi, r12
        lea     rdx, [titulo]
        call    XStoreName
        mov     rdi, rbx                ; que eventos queremos
        mov     rsi, r12
        mov     edx, ExposureMask
        call    XSelectInput
        mov     rdi, rbx                ; que la X nos avise
        lea     rsi, [t_cerrar]
        xor     edx, edx
        call    XInternAtom
        mov     [cerrar], rax
        mov     rdi, rbx
        mov     rsi, r12
        lea     rdx, [cerrar]
        mov     ecx, 1
        call    XSetWMProtocols
        mov     rdi, rbx
        mov     rsi, r12
        call    XMapWindow              ; y que se vea

.bucle:
        mov     rdi, rbx
        lea     rsi, [evento]
        call    XNextEvent              ; esperar un evento
        mov     eax, dword [evento]     ; su tipo
        cmp     eax, ClientMessage
        jne     .bucle
        mov     rax, qword [evento + 56]
        cmp     rax, [cerrar]
        jne     .bucle
        lea     rdi, [t_chau]
        xor     eax, eax
        call    printf
        mov     rdi, rbx
        mov     rsi, r12
        call    XDestroyWindow
        mov     rdi, rbx
        call    XCloseDisplay
        xor     eax, eax
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
align 8
cerrar   dq 0
evento   rb 192                         ; un evento de X ocupa 192 bytes
titulo   db 'Nova', 0
t_cerrar db 'WM_DELETE_WINDOW', 0
t_chau   db 'Pidieron cerrar: guardo todo y me voy.', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
La ventana se cierra despacio, sin ruido. El gigante del lápiz hace una reverencia. Del otro lado del vidrio, la mano levantada del gólem bajó un centímetro.

#### Imagen
- Una ventana se cierra como una puerta suave; el gigante del lápiz hace una reverencia y Supernova saluda; atrás, el gólem helado.

### Micro-misión R03-N08-P9 · Tres, dos, uno

```meta
lugar: El ventanal helado
personajes: Supernova, Sinapsis, Gheco
carta: SetTimer | cada tantos milisegundos llega un WM_TIMER, solo
recompensa: xp 25, oro 25
```

#### Escena
El Gremio pide un aviso que se cierre solo. Con cuenta regresiva. —Así da más emoción —dice Gheco.

#### Gheco sugiere
`invoke  SetTimer, [ventana], 1, 1000, 0` pide un `WM_TIMER` cada 1000 milisegundos. El 1 es el número del temporizador, por si hay varios.

El programa no espera en un bucle: **le avisan**. En cada aviso resta uno. Cuando llega a 0, se cierra.

#### Desafío
Armá la cuenta regresiva.

#### Pasos
1. `invoke  ___, [ventana], 1, 1000, 0` → `SetTimer`.
2. El mensaje que llega: `cmp     edx, ___` → `WM_TIMER`.
3. Restá uno: `___     [falta]` → `dec`.
4. Si dio 0, a cerrar: `___      .salir` → `jz`.
5. Ejecutá.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax
        invoke  ___, [ventana], 1, 1000, 0         ; un aviso por segundo

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, ___
        je      .segundo
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.segundo:
        ___     [falta]
        ___      .salir
        invoke  printf, f_falta, [falta]
        xor     eax, eax
        ret
.salir:
        invoke  printf, t_cero
        invoke  DestroyWindow, [hwnd]
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
falta   dq 4
f_falta db 'Se cierra en %lld...', 10, 0
t_cero  db 'Cero. Chau!', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Salida esperada
```
Se cierra en 3...
Se cierra en 2...
Se cierra en 1...
Cero. Chau!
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax
        invoke  SetTimer, [ventana], 1, 1000, 0         ; un aviso por segundo

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_TIMER
        je      .segundo
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.segundo:
        dec     [falta]
        jz      .salir
        invoke  printf, f_falta, [falta]
        xor     eax, eax
        ret
.salir:
        invoke  printf, t_cero
        invoke  DestroyWindow, [hwnd]
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
falta   dq 4
f_falta db 'Se cierra en %lld...', 10, 0
t_cero  db 'Cero. Chau!', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
Tres. Dos. Uno. La ventana se pliega sola y deja una chispita en el aire.

—¿Vieron eso? —Gheco apunta al ventanal. Del otro lado, los ojos del gólem están encendidos. Muy poco, como dos brasas bajo la nieve. Mira la fila de luces. No se mueve. Pero ahora **las ve**.

#### Imagen
- Una ventana flotante con un tres, dos, uno luminoso; Gheco cuenta con los dedos.
- Primer plano del gólem detrás del vidrio helado: dos brasas tenues se encienden en sus ojos.

## R03-N09 · Formularios: un lugar para escribir y un botón

```meta
tipo: tema
criatura: golem
padre: R03-N08
precio: 0
temas: gui.componentes, gui.eventos
usa: maq.bibliotecas, maq.registros, maq.convenciones, prog.cadenas, prog.condicionales
```

### Crónica

Al pie del ventanal hay un mostrador de vidrio, vacío, con un cartel gastado: **ATENCIÓN**.

—Acá trabajaba —dice Sinapsis, y mira al gólem—. La gente dejaba un pedido y él contestaba.

—¿Y dónde lo dejaba? —pregunta Nova—. No hay nada para tocar.

Pasa la mano por el mostrador. Nada. Ni un papelito, ni una campana.

—Una ventana vacía no le sirve a nadie —dice Nova, y se arremanga—. Le falta un lugar para escribir. Y un botón.

### Objetivos

Armar un **formulario**: una etiqueta, un campo de texto, un botón y una casilla. Enterarte de qué tocaron, leer lo
escrito y contestar. Y ver cómo se hace un botón cuando el sistema no te da ninguno.

### Antes de empezar

- La ventana, el bucle y `WndProc`, del nodo anterior.
- Los tamaños: `word` son 16 bits y `movzx` completa con ceros.

### Explicación

#### Un botón es una ventana
En Windows, un botón es **una ventana**. Un campo de texto, también. Se crean con la misma `CreateWindowExA`, con tres diferencias:
- el molde **ya existe**: `BUTTON` (botón), `EDIT` (campo para escribir) o `STATIC` (un texto fijo, una etiqueta);
- el estilo lleva `WS_CHILD`: es una **hija**, vive adentro de otra;
- donde iba el menú va **su número**, el que elijas. Así sabés después quién avisa.
```asm
invoke  CreateWindowExA, 0, c_boton, t_boton, WS_CHILD + WS_VISIBLE, \
        20, 60, 100, 26, [hwnd], 1, [clase.hInstance], 0
```
Los cuatro números son x, y, ancho y alto, adentro de la madre. A todos estos se les dice **controles**.

El mejor momento para crearlos es `WM_CREATE`: la ventana ya existe y todavía no se vio.

#### `WM_COMMAND`: la hija avisa
Cuando pasa algo en un control, a la **madre** le llega un `WM_COMMAND`. En `wparam` hay dos números de 16 bits:
```
   bits 31..16       bits 15..0
   qué pasó          quién avisa (su número)
```
```asm
movzx   esi, word [wparam]              ; quien
movzx   edi, word [wparam + 2]          ; que paso
```

| Control | Aviso | Cuándo |
|---|---|---|
| botón | `BN_CLICKED` (vale 0) | lo apretaron |
| campo | `EN_CHANGE` | cambió el texto: una letra más, una menos |

#### Leer y escribir un control
Las mismas dos funciones del título:
- `GetWindowTextA` copia lo que dice en tu memoria, y devuelve cuántas letras copió. 0 es «está vacío».
- `SetWindowTextA` le cambia el texto.

Necesitan la **manija** del control: guardala cuando lo creás.

#### Preguntarle algo a un control
`SendMessageA` le manda un mensaje a una ventana **y espera la respuesta**. A una casilla (un `BUTTON` con el estilo `BS_AUTOCHECKBOX`) se le pregunta si está marcada con el mensaje `BM_GETCHECK`: contesta 1 o 0.

Tiene una prima, `PostMessageA`, que deja el mensaje en la cola y sigue de largo, sin esperar nada.

#### Tab, Enter y Esc
En cualquier formulario, Tab pasa al siguiente y Enter aprieta el botón principal. No lo hacen los controles: lo hace `IsDialogMessageA`, y hay que llamarla **en el bucle**, antes que nada:
```asm
invoke  IsDialogMessageA, [ventana], mensaje
test    eax, eax
jnz     .bucle                          ; era una de esas teclas: ya la atendio
```
Con Enter, le manda a la ventana un `WM_COMMAND` con el número 1 (`IDOK`). Con Esc, el número 2 (`IDCANCEL`). Por eso el botón principal conviene que sea el 1. Y los controles que Tab recorre llevan `WS_TABSTOP`.

#### En Linux no hay botones
El servidor X sabe dibujar rectángulos y letras, y avisar de teclas y clics. **No sabe qué es un botón.** Lo hacés vos:
1. Cada vez que llega `Expose`, dibujás el rectángulo y el texto. X no guarda lo que dibujaste: si algo tapó la ventana, hay que dibujar de nuevo.
2. En cada clic, te fijás si cayó **adentro** del rectángulo. Son cuatro comparaciones.

Para dibujar hace falta un **GC** (*graphics context*, contexto gráfico): el lápiz, con su color y su letra. Lo da `XCreateGC`.

Por eso en Linux casi nadie programa con X directo: usa una biblioteca que ya trae los controles hechos, como GTK o Qt.

#### Tocar un control desde la Entrada
Además de `clic 120 40`, la persona entiende `clic Saludar`: busca el control que dice eso y lo toca.

### Código de ejemplo

```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 340, 140, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  IsDialogMessageA, [ventana], mensaje
        test    eax, eax
        jnz     .bucle                          ; Tab, Enter o Esc: ya lo atendio
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_CREATE
        je      .crear
        cmp     edx, WM_COMMAND
        je      .aviso
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.crear:
        invoke  CreateWindowExA, 0, c_edit, 0, WS_CHILD + WS_VISIBLE + WS_BORDER + WS_TABSTOP + ES_AUTOHSCROLL, \
                20, 20, 180, 24, [hwnd], 101, [clase.hInstance], 0
        mov     [campo], rax
        invoke  CreateWindowExA, 0, c_boton, t_boton, WS_CHILD + WS_VISIBLE + WS_TABSTOP + BS_DEFPUSHBUTTON, \
                210, 19, 90, 26, [hwnd], 1, [clase.hInstance], 0
        invoke  CreateWindowExA, 0, c_texto, t_indica, WS_CHILD + WS_VISIBLE, \
                20, 60, 300, 20, [hwnd], 102, [clase.hInstance], 0
        mov     [cartel], rax
        invoke  SetFocus, [campo]               ; el cursor arranca en el campo
        xor     eax, eax
        ret

.aviso:
        movzx   esi, word [wparam]              ; quien avisa
        cmp     esi, 1
        jne     .listo
        invoke  GetWindowTextA, [campo], nombre, 32
        test    eax, eax
        jz      .listo                          ; no escribio nada
        invoke  sprintf, saludo, f_saludo, nombre
        invoke  SetWindowTextA, [cartel], saludo
        invoke  printf, f_dice, saludo
.listo:
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
campo    dq 0
cartel   dq 0
nombre   rb 32
saludo   rb 64
c_edit   db 'EDIT', 0
c_boton  db 'BUTTON', 0
c_texto  db 'STATIC', 0
t_boton  db 'Saludar', 0
t_indica db 'Escribi tu nombre', 0
f_saludo db 'Hola, %s!', 0
f_dice   db 'El cartel dice: %s', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', sprintf, 'sprintf', \
                exit, 'exit'
```

### Entrada de ejemplo

```
escribir Nova
clic Saludar
cerrar
```

### Salida esperada

```
El cartel dice: Hola, Nova!
```

### ¿Para qué sirve?

Un `Button` de C# crea por dentro una ventana `BUTTON`, y su `Click` es este mismo `WM_COMMAND`. El `<button>` de una página lo dibuja el navegador a mano, como vos en Linux. Las herramientas que prueban programas solas hacen lo que hace acá la Entrada: buscan el botón por su texto y le mandan un clic.

**En tu compu (Windows):** `fasm2 main.asm main.exe` y `main.exe`. Las letras te van a salir gruesas, como en Windows 3.1: para las modernas, a cada control se le manda `WM_SETFONT` con la letra que da `GetStockObject, DEFAULT_GUI_FONT`. **En Linux:** igual que en el nodo anterior, con `-lX11`.

### Errores habituales

**Troll: comparar `wparam` entero.** Trae pegado qué pasó. Con un botón parece que anda, porque su aviso vale 0. Con un campo, no coincide nunca.

**Ogro: el control huérfano.** Sin `WS_CHILD` no se crea, o aparece afuera como una ventana suelta.

**Ogro: Enter no hace nada.** Falta `IsDialogMessageA` en el bucle.

**Orco: guardar la manija de otro.** `GetWindowTextA` con la manija de la ventana lee **el título**, no el campo.

### Prueba del sello

- ¿Qué tiene de distinto crear un botón y crear una ventana?
- ¿Qué dos cosas vienen en `wparam` con `WM_COMMAND`?
- ¿Qué diferencia hay entre `SendMessageA` y `PostMessageA`?
- ¿Por qué el botón principal conviene que sea el número 1?
- ¿Por qué en Linux hay que dibujar con cada `Expose`?

### Referencias

- [Botones](https://learn.microsoft.com/es-es/windows/win32/controls/buttons) · estilos y avisos · Microsoft
- [Cajas de texto](https://learn.microsoft.com/es-es/windows/win32/controls/edit-controls) · el control `EDIT` · Microsoft

### Micro-misión R03-N09-P1 · Una campana en el mostrador

```meta
lugar: El mostrador de vidrio
personajes: Supernova, Gheco
carta: BUTTON + WS_CHILD | un botón es una ventana hija de un molde que Windows ya trae
recompensa: xp 20, oro 20
```

#### Escena
Todo mostrador necesita una campana. Gheco busca una de bronce. Nova apoya dos dedos en el vidrio: —Esta se aprieta.

#### Gheco sugiere
El botón se crea igual que la ventana, en `WM_CREATE`, pero con un molde que Windows ya tiene: `BUTTON`. Y con el estilo de hija: `WS_CHILD`.

Su número es 1. Cuando lo aprieten, a la madre le llega `WM_COMMAND`.

#### Desafío
Poné el botón y enterate cuando lo tocan.

#### Pasos
1. En los datos: `c_boton  db '___', 0` → `BUTTON`.
2. En `CreateWindowExA`: `___ + WS_VISIBLE` → `WS_CHILD`.
3. El aviso: `cmp     edx, ___` → `WM_COMMAND`.
4. Ejecutá: la persona la toca dos veces.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_CREATE
        je      .crear
        cmp     edx, ___
        je      .aviso
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.crear:
        invoke  CreateWindowExA, 0, c_boton, t_boton, ___ + WS_VISIBLE, \
                20, 30, 120, 30, [hwnd], 1, [clase.hInstance], 0
        xor     eax, eax
        ret

.aviso:
        invoke  printf, t_ding
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
c_boton db '___', 0
t_boton db 'Campana', 0
t_ding  db 'Ding!', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Entrada
```
clic Campana
clic Campana
cerrar
```

#### Salida esperada
```
Ding!
Ding!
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_CREATE
        je      .crear
        cmp     edx, WM_COMMAND
        je      .aviso
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.crear:
        invoke  CreateWindowExA, 0, c_boton, t_boton, WS_CHILD + WS_VISIBLE, \
                20, 30, 120, 30, [hwnd], 1, [clase.hInstance], 0
        xor     eax, eax
        ret

.aviso:
        invoke  printf, t_ding
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
c_boton db 'BUTTON', 0
t_boton db 'Campana', 0
t_ding  db 'Ding!', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
¡Ding! ¡Ding! El sonido cruza el ventanal y se pierde en el salón helado. Los ojos del gólem se mueven hacia el mostrador.

#### Imagen
- Un mostrador de vidrio con un botón luminoso en forma de campana; Gheco lo aprieta con las dos manos; del otro lado del ventanal, el gólem mira de reojo.

### Micro-misión R03-N09-P2 · El número con algo pegado

```meta
lugar: El mostrador de vidrio
personajes: Supernova, Sinapsis
criatura: troll
carta: movzx … word [wparam] | quién avisa son los 16 bits de abajo; arriba viene qué pasó
recompensa: xp 20, oro 20
```

#### Escena
El campo avisa cada vez que le escriben. Nova lo sabe porque Sinapsis lo ve pasar. Pero el programa, ni enterado.

#### Gheco sugiere
`wparam` trae dos números pegados: abajo, **quién** avisa (101); arriba, **qué** pasó. El programa los compara juntos, y `03000065h` no es 101.

Lo engañoso: con un botón andaría igual, porque su aviso vale 0 y no ensucia nada.

Leé solo los 16 de abajo: `movzx   esi, word [wparam]`.

El campo es un control `EDIT`. `WS_TABSTOP` es «se llega con Tab», y `SetFocus` deja el cursor adentro, listo para escribir.

#### Desafío
Leé solo quién avisa.

#### Pasos
1. Ejecutá: el campo avisa y nadie lo anota.
2. Buscá `mov     esi, dword [wparam]`.
3. Cambialo por `movzx   esi, word [wparam]`.
4. Ejecutá: un aviso por cada letra.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_CREATE
        je      .crear
        cmp     edx, WM_COMMAND
        je      .aviso
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.crear:
        invoke  CreateWindowExA, 0, c_edit, 0, WS_CHILD + WS_VISIBLE + WS_BORDER + WS_TABSTOP + ES_AUTOHSCROLL, \
                20, 30, 180, 24, [hwnd], 101, [clase.hInstance], 0
        mov     [campo], rax
        invoke  SetFocus, [campo]
        xor     eax, eax
        ret

.aviso:
        mov     esi, dword [wparam]
        movzx   edi, word [wparam + 2]          ; que paso
        cmp     esi, 101
        jne     .listo
        cmp     edi, EN_CHANGE                  ; cambio el texto
        jne     .listo
        invoke  GetWindowTextA, [campo], texto, 32
        invoke  printf, f_dice, texto
.listo:
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
campo   dq 0
texto   rb 32
c_edit  db 'EDIT', 0
f_dice  db 'El campo dice: %s', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Entrada
```
escribir Hola
cerrar
```

#### Salida esperada
```
El campo dice: H
El campo dice: Ho
El campo dice: Hol
El campo dice: Hola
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_CREATE
        je      .crear
        cmp     edx, WM_COMMAND
        je      .aviso
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.crear:
        invoke  CreateWindowExA, 0, c_edit, 0, WS_CHILD + WS_VISIBLE + WS_BORDER + WS_TABSTOP + ES_AUTOHSCROLL, \
                20, 30, 180, 24, [hwnd], 101, [clase.hInstance], 0
        mov     [campo], rax
        invoke  SetFocus, [campo]
        xor     eax, eax
        ret

.aviso:
        movzx   esi, word [wparam]
        movzx   edi, word [wparam + 2]          ; que paso
        cmp     esi, 101
        jne     .listo
        cmp     edi, EN_CHANGE                  ; cambio el texto
        jne     .listo
        invoke  GetWindowTextA, [campo], texto, 32
        invoke  printf, f_dice, texto
.listo:
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
campo   dq 0
texto   rb 32
c_edit  db 'EDIT', 0
f_dice  db 'El campo dice: %s', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
H, Ho, Hol, Hola. Cada letra, un aviso. Sinapsis despega con la uña la etiqueta de arriba y se la guarda. —Esto se lee aparte.

#### Imagen
- Sinapsis, alta y de filamentos de luz, separa con delicadeza dos etiquetas pegadas una encima de otra; Supernova mira un campo de texto flotante.

### Micro-misión R03-N09-P3 · Leer el papelito

```meta
lugar: El mostrador de vidrio
personajes: Supernova, Gheco
carta: GetWindowTextA | la manija del control, dónde copiar y cuánto lugar hay
recompensa: xp 20, oro 20
```

#### Escena
Gheco escribe un pedido y toca el botón. Nova se asoma. El papelito está ahí, del otro lado del vidrio. Hay que leerlo.

#### Gheco sugiere
`GetWindowTextA` copia el texto de **una ventana** en tu memoria. ¿De cuál? De la que le pases. El campo tiene su propia manija, y hay que guardarla cuando nace: `CreateWindowExA` la devuelve en `RAX`.

Devuelve cuántas letras copió. Si es 0, no escribieron nada.

#### Desafío
Guardá la manija del campo y leé lo que dice.

#### Pasos
1. Después de crear el campo: `mov     [campo], ___` → `rax`.
2. `invoke  ___, [campo], texto, 64` → `GetWindowTextA`.
3. Si copió 0 letras: `test    eax, eax` y `___      .vacio` → `jz`.
4. Ejecutá: el primer toque es con el campo vacío. Después la persona vuelve al campo (`clic 60 40`), porque el botón se quedó con el teclado.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_CREATE
        je      .crear
        cmp     edx, WM_COMMAND
        je      .aviso
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.crear:
        invoke  CreateWindowExA, 0, c_edit, 0, WS_CHILD + WS_VISIBLE + WS_BORDER + WS_TABSTOP + ES_AUTOHSCROLL, \
                20, 30, 180, 24, [hwnd], 101, [clase.hInstance], 0
        mov     [campo], ___
        invoke  CreateWindowExA, 0, c_boton, t_boton, WS_CHILD + WS_VISIBLE, \
                210, 29, 90, 26, [hwnd], 1, [clase.hInstance], 0
        invoke  SetFocus, [campo]
        xor     eax, eax
        ret

.aviso:
        movzx   esi, word [wparam]
        cmp     esi, 1
        jne     .listo
        invoke  ___, [campo], texto, 64
        test    eax, eax
        ___      .vacio
        invoke  printf, f_pedido, texto, rax
        jmp     .listo
.vacio:
        invoke  printf, t_vacio
.listo:
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
campo    dq 0
texto    rb 64
c_edit   db 'EDIT', 0
c_boton  db 'BUTTON', 0
t_boton  db 'Pedir', 0
f_pedido db 'Pedido: %s (%d letras)', 10, 0
t_vacio  db 'El papelito esta en blanco.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Entrada
```
clic Pedir
clic 60 40
escribir Una sopa caliente
clic Pedir
cerrar
```

#### Salida esperada
```
El papelito esta en blanco.
Pedido: Una sopa caliente (17 letras)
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_CREATE
        je      .crear
        cmp     edx, WM_COMMAND
        je      .aviso
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.crear:
        invoke  CreateWindowExA, 0, c_edit, 0, WS_CHILD + WS_VISIBLE + WS_BORDER + WS_TABSTOP + ES_AUTOHSCROLL, \
                20, 30, 180, 24, [hwnd], 101, [clase.hInstance], 0
        mov     [campo], rax
        invoke  CreateWindowExA, 0, c_boton, t_boton, WS_CHILD + WS_VISIBLE, \
                210, 29, 90, 26, [hwnd], 1, [clase.hInstance], 0
        invoke  SetFocus, [campo]
        xor     eax, eax
        ret

.aviso:
        movzx   esi, word [wparam]
        cmp     esi, 1
        jne     .listo
        invoke  GetWindowTextA, [campo], texto, 64
        test    eax, eax
        jz      .vacio
        invoke  printf, f_pedido, texto, rax
        jmp     .listo
.vacio:
        invoke  printf, t_vacio
.listo:
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
campo    dq 0
texto    rb 64
c_edit   db 'EDIT', 0
c_boton  db 'BUTTON', 0
t_boton  db 'Pedir', 0
f_pedido db 'Pedido: %s (%d letras)', 10, 0
t_vacio  db 'El papelito esta en blanco.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
«Una sopa caliente». Nova lee, mira a Gheco, mira al gólem de hielo. —No es para mí —se defiende Gheco—. Es para él.

#### Imagen
- Gheco escribe un papelito detrás de un mostrador de vidrio; Supernova lo lee al trasluz y sonríe; al fondo, el gólem de hielo.

### Micro-misión R03-N09-P4 · El cartel que contesta

```meta
lugar: El mostrador de vidrio
personajes: Supernova, Sinapsis
carta: SetWindowTextA | cambia el texto de cualquier ventana: un título, un botón, una etiqueta
recompensa: xp 20, oro 20
```

#### Escena
El cartel del mostrador dice ATENCIÓN desde hace un siglo. Va siendo hora de que diga otra cosa.

#### Gheco sugiere
Una etiqueta es una ventana del molde `STATIC`. Se le cambia el texto con `SetWindowTextA`, la misma que cambiaba el título.

Fijate **a quién** se lo cambia el programa: le pasa `[hwnd]`, la ventana de afuera. Cambia el título, y el cartel sigue igual.

#### Desafío
Cambiale el texto al cartel, no a la ventana.

#### Pasos
1. Ejecutá: el cartel sigue diciendo ATENCION.
2. Buscá `invoke  SetWindowTextA, [hwnd], t_abierto`.
3. Cambiá `[hwnd]` por `[cartel]`.
4. Ejecutá: al irse, el programa le pregunta al cartel qué dice.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_CREATE
        je      .crear
        cmp     edx, WM_COMMAND
        je      .aviso
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.crear:
        invoke  CreateWindowExA, 0, c_texto, t_viejo, WS_CHILD + WS_VISIBLE, \
                20, 20, 260, 20, [hwnd], 102, [clase.hInstance], 0
        mov     [cartel], rax
        invoke  CreateWindowExA, 0, c_boton, t_boton, WS_CHILD + WS_VISIBLE, \
                20, 60, 90, 26, [hwnd], 1, [clase.hInstance], 0
        xor     eax, eax
        ret

.aviso:
        invoke  SetWindowTextA, [hwnd], t_abierto
        xor     eax, eax
        ret

.destruir:
        invoke  GetWindowTextA, [cartel], leido, 64
        invoke  printf, f_cartel, leido
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
cartel    dq 0
leido     rb 64
c_texto   db 'STATIC', 0
c_boton   db 'BUTTON', 0
t_viejo   db 'ATENCION', 0
t_boton   db 'Abrir', 0
t_abierto db 'Abierto: dejen sus pedidos', 0
f_cartel  db 'El cartel dice: %s', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Entrada
```
clic Abrir
cerrar
```

#### Salida esperada
```
El cartel dice: Abierto: dejen sus pedidos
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_CREATE
        je      .crear
        cmp     edx, WM_COMMAND
        je      .aviso
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.crear:
        invoke  CreateWindowExA, 0, c_texto, t_viejo, WS_CHILD + WS_VISIBLE, \
                20, 20, 260, 20, [hwnd], 102, [clase.hInstance], 0
        mov     [cartel], rax
        invoke  CreateWindowExA, 0, c_boton, t_boton, WS_CHILD + WS_VISIBLE, \
                20, 60, 90, 26, [hwnd], 1, [clase.hInstance], 0
        xor     eax, eax
        ret

.aviso:
        invoke  SetWindowTextA, [cartel], t_abierto
        xor     eax, eax
        ret

.destruir:
        invoke  GetWindowTextA, [cartel], leido, 64
        invoke  printf, f_cartel, leido
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
cartel    dq 0
leido     rb 64
c_texto   db 'STATIC', 0
c_boton   db 'BUTTON', 0
t_viejo   db 'ATENCION', 0
t_boton   db 'Abrir', 0
t_abierto db 'Abierto: dejen sus pedidos', 0
f_cartel  db 'El cartel dice: %s', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
«Abierto: dejen sus pedidos». Las miles de luces de la fila se agitan. Un murmullo. ¿Abierto? ¿Abierto **de verdad**?

#### Imagen
- Un cartel viejo y gastado se enciende con letras nuevas y cálidas; una multitud de lucecitas se agita esperanzada.

### Micro-misión R03-N09-P5 · Enter también vale

```meta
lugar: El mostrador de vidrio
personajes: Supernova, Gheco
carta: IsDialogMessageA | en el bucle: se ocupa de Tab, Enter y Esc antes que nadie
recompensa: xp 20, oro 20
```

#### Escena
Gheco escribe y aprieta Enter. Nada. Aprieta más fuerte. Nada. —Con la lengua tampoco anda —informa.

#### Gheco sugiere
Enter, Tab y Esc no los entiende el campo: los entiende `IsDialogMessageA`, y hay que preguntarle **en el bucle**, antes de `TranslateMessage`.

Si devuelve algo distinto de 0, ya lo atendió: de vuelta a `.bucle`, sin mandarlo a nadie más.

Con Enter llega un `WM_COMMAND` con el número 1. Con Esc, con el 2.

El estilo `BS_DEFPUSHBUTTON` es «botón principal»: se dibuja con un borde más marcado.

#### Desafío
Hacé que Enter apriete el botón y Esc cierre.

#### Pasos
1. `invoke  ___, [ventana], mensaje` → `IsDialogMessageA`.
2. Debajo del `test`: `___     .bucle` → `jnz`.
3. Ejecutá: escribe, Enter, y con Esc se va.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  ___, [ventana], mensaje
        test    eax, eax
        ___     .bucle                          ; era Tab, Enter o Esc
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_CREATE
        je      .crear
        cmp     edx, WM_COMMAND
        je      .aviso
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.crear:
        invoke  CreateWindowExA, 0, c_edit, 0, WS_CHILD + WS_VISIBLE + WS_BORDER + WS_TABSTOP + ES_AUTOHSCROLL, \
                20, 30, 180, 24, [hwnd], 101, [clase.hInstance], 0
        mov     [campo], rax
        invoke  CreateWindowExA, 0, c_boton, t_boton, WS_CHILD + WS_VISIBLE + WS_TABSTOP + BS_DEFPUSHBUTTON, \
                210, 29, 90, 26, [hwnd], 1, [clase.hInstance], 0
        invoke  SetFocus, [campo]
        xor     eax, eax
        ret

.aviso:
        movzx   esi, word [wparam]
        cmp     esi, 2                          ; IDCANCEL: Esc
        je      .salir
        cmp     esi, 1                          ; IDOK: el boton, o Enter
        jne     .listo
        invoke  GetWindowTextA, [campo], texto, 64
        invoke  printf, f_pedido, texto
.listo:
        xor     eax, eax
        ret
.salir:
        invoke  printf, t_esc
        invoke  DestroyWindow, [hwnd]
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
campo    dq 0
texto    rb 64
c_edit   db 'EDIT', 0
c_boton  db 'BUTTON', 0
t_boton  db 'Pedir', 0
f_pedido db 'Pedido: %s', 10, 0
t_esc    db 'Esc: mostrador cerrado.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Entrada
```
escribir Un abrigo
tecla Enter
tecla Esc
```

#### Salida esperada
```
Pedido: Un abrigo
Esc: mostrador cerrado.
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  IsDialogMessageA, [ventana], mensaje
        test    eax, eax
        jnz     .bucle                          ; era Tab, Enter o Esc
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_CREATE
        je      .crear
        cmp     edx, WM_COMMAND
        je      .aviso
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.crear:
        invoke  CreateWindowExA, 0, c_edit, 0, WS_CHILD + WS_VISIBLE + WS_BORDER + WS_TABSTOP + ES_AUTOHSCROLL, \
                20, 30, 180, 24, [hwnd], 101, [clase.hInstance], 0
        mov     [campo], rax
        invoke  CreateWindowExA, 0, c_boton, t_boton, WS_CHILD + WS_VISIBLE + WS_TABSTOP + BS_DEFPUSHBUTTON, \
                210, 29, 90, 26, [hwnd], 1, [clase.hInstance], 0
        invoke  SetFocus, [campo]
        xor     eax, eax
        ret

.aviso:
        movzx   esi, word [wparam]
        cmp     esi, 2                          ; IDCANCEL: Esc
        je      .salir
        cmp     esi, 1                          ; IDOK: el boton, o Enter
        jne     .listo
        invoke  GetWindowTextA, [campo], texto, 64
        invoke  printf, f_pedido, texto
.listo:
        xor     eax, eax
        ret
.salir:
        invoke  printf, t_esc
        invoke  DestroyWindow, [hwnd]
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
campo    dq 0
texto    rb 64
c_edit   db 'EDIT', 0
c_boton  db 'BUTTON', 0
t_boton  db 'Pedir', 0
f_pedido db 'Pedido: %s', 10, 0
t_esc    db 'Esc: mostrador cerrado.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
Enter. El pedido entra solo. Gheco mira sus dedos con respeto nuevo. —Tanto tiempo buscando el botón.

#### Imagen
- Gheco, agotado, con la lengua afuera, apoya un dedo en una tecla Enter enorme y luminosa que se enciende.

### Micro-misión R03-N09-P6 · La casilla del brillo

```meta
lugar: El mostrador de vidrio
personajes: Supernova, Sinapsis
carta: SendMessageA + BM_GETCHECK | le pregunta a la casilla si está marcada: 1 sí, 0 no
recompensa: xp 20, oro 20
```

#### Escena
Un pedido nuevo: una puerta. Con una casilla al lado: «Con brillo». Hay que saber si está marcada **en el momento** de hacerla.

#### Gheco sugiere
Una casilla es un `BUTTON` con el estilo `BS_AUTOCHECKBOX`: se marca y se desmarca sola. No hace falta contar los clics: se le **pregunta**.

`SendMessageA` manda un mensaje y espera la respuesta en `RAX`. El mensaje es `BM_GETCHECK`. Contesta 1 si está marcada.

#### Desafío
Preguntale a la casilla antes de hacer la puerta.

#### Pasos
1. `invoke  ___, [casilla], BM_GETCHECK, 0, 0` → `SendMessageA`.
2. `cmp     eax, ___` → `1`.
3. Ejecutá: una puerta sin brillo y una con.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_CREATE
        je      .crear
        cmp     edx, WM_COMMAND
        je      .aviso
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.crear:
        invoke  CreateWindowExA, 0, c_boton, t_brillo, WS_CHILD + WS_VISIBLE + BS_AUTOCHECKBOX, \
                20, 20, 160, 22, [hwnd], 3, [clase.hInstance], 0
        mov     [casilla], rax
        invoke  CreateWindowExA, 0, c_boton, t_hacer, WS_CHILD + WS_VISIBLE, \
                20, 60, 120, 26, [hwnd], 1, [clase.hInstance], 0
        xor     eax, eax
        ret

.aviso:
        movzx   esi, word [wparam]
        cmp     esi, 1
        jne     .listo                          ; el 3 es la casilla: se marca sola
        invoke  ___, [casilla], BM_GETCHECK, 0, 0
        cmp     eax, ___
        je      .con_brillo
        invoke  printf, t_sin
        jmp     .listo
.con_brillo:
        invoke  printf, t_con
.listo:
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
casilla  dq 0
c_boton  db 'BUTTON', 0
t_brillo db 'Con brillo', 0
t_hacer  db 'Hacer la puerta', 0
t_sin    db 'Puerta de hielo, lisa.', 10, 0
t_con    db 'Puerta de hielo, con brillo.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Entrada
```
clic Hacer la puerta
clic Con brillo
clic Hacer la puerta
cerrar
```

#### Salida esperada
```
Puerta de hielo, lisa.
Puerta de hielo, con brillo.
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_CREATE
        je      .crear
        cmp     edx, WM_COMMAND
        je      .aviso
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.crear:
        invoke  CreateWindowExA, 0, c_boton, t_brillo, WS_CHILD + WS_VISIBLE + BS_AUTOCHECKBOX, \
                20, 20, 160, 22, [hwnd], 3, [clase.hInstance], 0
        mov     [casilla], rax
        invoke  CreateWindowExA, 0, c_boton, t_hacer, WS_CHILD + WS_VISIBLE, \
                20, 60, 120, 26, [hwnd], 1, [clase.hInstance], 0
        xor     eax, eax
        ret

.aviso:
        movzx   esi, word [wparam]
        cmp     esi, 1
        jne     .listo                          ; el 3 es la casilla: se marca sola
        invoke  SendMessageA, [casilla], BM_GETCHECK, 0, 0
        cmp     eax, 1
        je      .con_brillo
        invoke  printf, t_sin
        jmp     .listo
.con_brillo:
        invoke  printf, t_con
.listo:
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
casilla  dq 0
c_boton  db 'BUTTON', 0
t_brillo db 'Con brillo', 0
t_hacer  db 'Hacer la puerta', 0
t_sin    db 'Puerta de hielo, lisa.', 10, 0
t_con    db 'Puerta de hielo, con brillo.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
Dos puertas de hielo, una al lado de la otra. La segunda tiene brillitos. El gólem las mira largo. Mueve apenas la boca, como si dijera «prolijas».

#### Imagen
- Dos puertas de hielo flotantes, una lisa y otra con destellos; una casilla marcada con una tilde luminosa; Supernova orgullosa.

### Micro-misión R03-N09-P7 · ¿Cuánto frío hace?

```meta
lugar: El mostrador de vidrio
personajes: Supernova, Gheco
carta: ES_NUMBER | el campo acepta solo cifras; atoi las pasa a número
recompensa: xp 20, oro 20
```

#### Escena
Para calentar a alguien hay que saber qué tan frío está. El termómetro mide en Celsius. El pergamino del gólem, en Fahrenheit.

#### Gheco sugiere
Dos cosas:
1. En el campo se puede escribir cualquier cosa. Con el estilo `ES_NUMBER`, Windows deja pasar **solo cifras**.
2. La cuenta es F = C × 9 ÷ 5 + 32. Primero multiplicar, después dividir: al revés se pierden decimales.

`cdq` prepara `EDX` para la división con signo (`idiv`), como ya hiciste.

`atoi` es la de la biblioteca de C: del texto `37` al número 37.

#### Desafío
Terminá el conversor.

#### Pasos
1. Al campo, agregale el estilo: cambiá `+ ___` por `+ ES_NUMBER`.
2. `imul    eax, eax, ___` → `9`.
3. `mov     ecx, ___`, lo que divide → `5`.
4. `add     eax, ___` → `32`.
5. Ejecutá: la persona escribe `3x7a`, y quedan las cifras.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_CREATE
        je      .crear
        cmp     edx, WM_COMMAND
        je      .aviso
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.crear:
        invoke  CreateWindowExA, 0, c_edit, 0, WS_CHILD + WS_VISIBLE + WS_BORDER + ___, \
                20, 30, 100, 24, [hwnd], 101, [clase.hInstance], 0
        mov     [campo], rax
        invoke  CreateWindowExA, 0, c_boton, t_boton, WS_CHILD + WS_VISIBLE, \
                130, 29, 100, 26, [hwnd], 1, [clase.hInstance], 0
        invoke  SetFocus, [campo]
        xor     eax, eax
        ret

.aviso:
        movzx   esi, word [wparam]
        cmp     esi, 1
        jne     .listo
        invoke  GetWindowTextA, [campo], texto, 16
        invoke  atoi, texto                     ; del texto al numero
        mov     esi, eax                        ; ESI = Celsius
        imul    eax, eax, ___
        cdq
        mov     ecx, ___
        idiv    ecx
        add     eax, ___
        mov     edi, eax                        ; EDI = Fahrenheit
        invoke  printf, f_da, rsi, rdi
.listo:
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
campo    dq 0
texto    rb 16
c_edit   db 'EDIT', 0
c_boton  db 'BUTTON', 0
t_boton  db 'Convertir', 0
f_da     db '%d C = %d F', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', atoi, 'atoi', \
                exit, 'exit'
```

#### Entrada
```
escribir 3x7a
clic Convertir
cerrar
```

#### Salida esperada
```
37 C = 98 F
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_CREATE
        je      .crear
        cmp     edx, WM_COMMAND
        je      .aviso
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.crear:
        invoke  CreateWindowExA, 0, c_edit, 0, WS_CHILD + WS_VISIBLE + WS_BORDER + ES_NUMBER, \
                20, 30, 100, 24, [hwnd], 101, [clase.hInstance], 0
        mov     [campo], rax
        invoke  CreateWindowExA, 0, c_boton, t_boton, WS_CHILD + WS_VISIBLE, \
                130, 29, 100, 26, [hwnd], 1, [clase.hInstance], 0
        invoke  SetFocus, [campo]
        xor     eax, eax
        ret

.aviso:
        movzx   esi, word [wparam]
        cmp     esi, 1
        jne     .listo
        invoke  GetWindowTextA, [campo], texto, 16
        invoke  atoi, texto                     ; del texto al numero
        mov     esi, eax                        ; ESI = Celsius
        imul    eax, eax, 9
        cdq
        mov     ecx, 5
        idiv    ecx
        add     eax, 32
        mov     edi, eax                        ; EDI = Fahrenheit
        invoke  printf, f_da, rsi, rdi
.listo:
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
campo    dq 0
texto    rb 16
c_edit   db 'EDIT', 0
c_boton  db 'BUTTON', 0
t_boton  db 'Convertir', 0
f_da     db '%d C = %d F', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', atoi, 'atoi', \
                exit, 'exit'
```

#### Al superarla
37 C son 98 F. —Eso es la temperatura de alguien vivo —dice Nova, y apoya la palma en el vidrio—. Falta.

#### Imagen
- Un termómetro gigante de vidrio con dos escalas luminosas junto al ventanal; Supernova apoya la palma en el hielo, que se empaña.

### Micro-misión R03-N09-P8 · Un botón hecho a mano

```meta
lugar: La orilla de Linux del ventanal
personajes: Supernova, Sinapsis
carta: adentro del rectángulo | x entre izquierda y derecha, y entre arriba y abajo: cuatro comparaciones
recompensa: xp 20, oro 20
```

#### Escena
—¿Botones? —el gigante del lápiz se ríe—. Yo te doy rectángulos y letras. El resto, armalo vos.

#### Gheco sugiere
El botón es un dibujo: un rectángulo de 120 × 30 en la posición (20, 40), y un texto. X no sabe que es un botón.

Cuando llega un clic, preguntás si cayó adentro:
- x menor que **20**: afuera. x desde **140** (20 + 120): afuera.
- y menor que **40**: afuera. y desde **70** (40 + 30): afuera.

Las dos de la x ya están. Faltan las de la y.

Para dibujar: `XCreateGC` da **el lápiz** (GC), `XDrawRectangle` hace el borde y `XDrawString` escribe. Se dibuja cuando llega `Expose`: «hay que pintar».

#### Desafío
Completá las dos comparaciones de la altura.

#### Pasos
1. `cmp     edx, ___` con `jl`: el borde de arriba → `40`.
2. `cmp     edx, ___` con `jge`: el borde de abajo → `70`.
3. Ejecutá: tres clics, y uno solo cae en el botón.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lX11 -o %e
format ELF64

public main
extrn XOpenDisplay
extrn XDefaultRootWindow
extrn XCreateSimpleWindow
extrn XStoreName
extrn XSelectInput
extrn XInternAtom
extrn XSetWMProtocols
extrn XMapWindow
extrn XNextEvent
extrn XDestroyWindow
extrn XCloseDisplay
extrn printf
extrn XCreateGC
extrn XDrawRectangle
extrn XDrawString

; los numeros de X11/X.h
Expose          = 12
ButtonPress     = 4
ClientMessage   = 33
ExposureMask    = 1 shl 15
ButtonPressMask = 1 shl 2

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13

        xor     edi, edi
        call    XOpenDisplay            ; conectarse con el servidor X
        mov     rbx, rax                ; RBX = la conexion
        mov     rdi, rbx
        call    XDefaultRootWindow      ; el escritorio: la madre de la ventana
        sub     rsp, 8                  ; relleno
        push    0FFFFFFh                ; 9no: el fondo
        push    0                       ; 8vo: el borde
        push    1                       ; 7mo: cuanto mide el borde
        mov     rdi, rbx
        mov     rsi, rax
        xor     edx, edx                ; x, y
        xor     ecx, ecx
        mov     r8d, 360                ; ancho y alto
        mov     r9d, 160
        call    XCreateSimpleWindow
        add     rsp, 32
        mov     r12, rax                ; R12 = la ventana

        mov     rdi, rbx
        mov     rsi, r12
        lea     rdx, [titulo]
        call    XStoreName
        mov     rdi, rbx                ; que eventos queremos
        mov     rsi, r12
        mov     edx, ExposureMask or ButtonPressMask
        call    XSelectInput
        mov     rdi, rbx                ; que la X nos avise
        lea     rsi, [t_cerrar]
        xor     edx, edx
        call    XInternAtom
        mov     [cerrar], rax
        mov     rdi, rbx
        mov     rsi, r12
        lea     rdx, [cerrar]
        mov     ecx, 1
        call    XSetWMProtocols
        mov     rdi, rbx                ; el lapiz (GC)
        mov     rsi, r12
        xor     edx, edx
        xor     ecx, ecx
        call    XCreateGC
        mov     r13, rax                ; R13 = el lapiz
        mov     rdi, rbx
        mov     rsi, r12
        call    XMapWindow              ; y que se vea

.bucle:
        mov     rdi, rbx
        lea     rsi, [evento]
        call    XNextEvent              ; esperar un evento
        mov     eax, dword [evento]     ; su tipo
        cmp     eax, Expose
        je      .dibujar
        cmp     eax, ButtonPress
        je      .clic
        cmp     eax, ClientMessage
        jne     .bucle
        mov     rax, qword [evento + 56]
        cmp     rax, [cerrar]
        jne     .bucle
        mov     rdi, rbx
        mov     rsi, r12
        call    XDestroyWindow
        mov     rdi, rbx
        call    XCloseDisplay
        xor     eax, eax
        pop     r13
        pop     r12
        pop     rbx
        ret

.dibujar:
        mov     rdi, rbx                ; el borde del boton
        mov     rsi, r12
        mov     rdx, r13
        mov     ecx, 20                 ; x, y
        mov     r8d, 40
        mov     r9d, 120                ; ancho
        sub     rsp, 8
        push    30                      ; alto: el 7mo dato, en la pila
        call    XDrawRectangle
        add     rsp, 16
        mov     rdi, rbx                ; y su texto
        mov     rsi, r12
        mov     rdx, r13
        mov     ecx, 52
        mov     r8d, 60
        lea     r9, [t_boton]
        sub     rsp, 8
        push    7                       ; cuantas letras
        call    XDrawString
        add     rsp, 16
        jmp     .bucle

.clic:
        mov     esi, dword [evento + 64]; x
        mov     edx, dword [evento + 68]; y
        cmp     esi, 20
        jl      .afuera
        cmp     esi, 140
        jge     .afuera
        cmp     edx, ___
        jl      .afuera
        cmp     edx, ___
        jge     .afuera
        lea     rdi, [f_si]
        jmp     .contar
.afuera:
        lea     rdi, [f_no]
.contar:
        xor     eax, eax
        call    printf
        jmp     .bucle

section '.data' writeable
align 8
cerrar   dq 0
evento   rb 192                         ; un evento de X ocupa 192 bytes
titulo   db 'Nova', 0
t_cerrar db 'WM_DELETE_WINDOW', 0
t_boton  db 'Campana'
f_si     db '(%d, %d): ding!', 10, 0
f_no     db '(%d, %d): vidrio.', 10, 0

section '.note.GNU-stack'
```

#### Entrada
```
clic 80 20
clic 80 55
clic 200 55
cerrar
```

#### Salida esperada
```
(80, 20): vidrio.
(80, 55): ding!
(200, 55): vidrio.
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lX11 -o %e
format ELF64

public main
extrn XOpenDisplay
extrn XDefaultRootWindow
extrn XCreateSimpleWindow
extrn XStoreName
extrn XSelectInput
extrn XInternAtom
extrn XSetWMProtocols
extrn XMapWindow
extrn XNextEvent
extrn XDestroyWindow
extrn XCloseDisplay
extrn printf
extrn XCreateGC
extrn XDrawRectangle
extrn XDrawString

; los numeros de X11/X.h
Expose          = 12
ButtonPress     = 4
ClientMessage   = 33
ExposureMask    = 1 shl 15
ButtonPressMask = 1 shl 2

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13

        xor     edi, edi
        call    XOpenDisplay            ; conectarse con el servidor X
        mov     rbx, rax                ; RBX = la conexion
        mov     rdi, rbx
        call    XDefaultRootWindow      ; el escritorio: la madre de la ventana
        sub     rsp, 8                  ; relleno
        push    0FFFFFFh                ; 9no: el fondo
        push    0                       ; 8vo: el borde
        push    1                       ; 7mo: cuanto mide el borde
        mov     rdi, rbx
        mov     rsi, rax
        xor     edx, edx                ; x, y
        xor     ecx, ecx
        mov     r8d, 360                ; ancho y alto
        mov     r9d, 160
        call    XCreateSimpleWindow
        add     rsp, 32
        mov     r12, rax                ; R12 = la ventana

        mov     rdi, rbx
        mov     rsi, r12
        lea     rdx, [titulo]
        call    XStoreName
        mov     rdi, rbx                ; que eventos queremos
        mov     rsi, r12
        mov     edx, ExposureMask or ButtonPressMask
        call    XSelectInput
        mov     rdi, rbx                ; que la X nos avise
        lea     rsi, [t_cerrar]
        xor     edx, edx
        call    XInternAtom
        mov     [cerrar], rax
        mov     rdi, rbx
        mov     rsi, r12
        lea     rdx, [cerrar]
        mov     ecx, 1
        call    XSetWMProtocols
        mov     rdi, rbx                ; el lapiz (GC)
        mov     rsi, r12
        xor     edx, edx
        xor     ecx, ecx
        call    XCreateGC
        mov     r13, rax                ; R13 = el lapiz
        mov     rdi, rbx
        mov     rsi, r12
        call    XMapWindow              ; y que se vea

.bucle:
        mov     rdi, rbx
        lea     rsi, [evento]
        call    XNextEvent              ; esperar un evento
        mov     eax, dword [evento]     ; su tipo
        cmp     eax, Expose
        je      .dibujar
        cmp     eax, ButtonPress
        je      .clic
        cmp     eax, ClientMessage
        jne     .bucle
        mov     rax, qword [evento + 56]
        cmp     rax, [cerrar]
        jne     .bucle
        mov     rdi, rbx
        mov     rsi, r12
        call    XDestroyWindow
        mov     rdi, rbx
        call    XCloseDisplay
        xor     eax, eax
        pop     r13
        pop     r12
        pop     rbx
        ret

.dibujar:
        mov     rdi, rbx                ; el borde del boton
        mov     rsi, r12
        mov     rdx, r13
        mov     ecx, 20                 ; x, y
        mov     r8d, 40
        mov     r9d, 120                ; ancho
        sub     rsp, 8
        push    30                      ; alto: el 7mo dato, en la pila
        call    XDrawRectangle
        add     rsp, 16
        mov     rdi, rbx                ; y su texto
        mov     rsi, r12
        mov     rdx, r13
        mov     ecx, 52
        mov     r8d, 60
        lea     r9, [t_boton]
        sub     rsp, 8
        push    7                       ; cuantas letras
        call    XDrawString
        add     rsp, 16
        jmp     .bucle

.clic:
        mov     esi, dword [evento + 64]; x
        mov     edx, dword [evento + 68]; y
        cmp     esi, 20
        jl      .afuera
        cmp     esi, 140
        jge     .afuera
        cmp     edx, 40
        jl      .afuera
        cmp     edx, 70
        jge     .afuera
        lea     rdi, [f_si]
        jmp     .contar
.afuera:
        lea     rdi, [f_no]
.contar:
        xor     eax, eax
        call    printf
        jmp     .bucle

section '.data' writeable
align 8
cerrar   dq 0
evento   rb 192                         ; un evento de X ocupa 192 bytes
titulo   db 'Nova', 0
t_cerrar db 'WM_DELETE_WINDOW', 0
t_boton  db 'Campana'
f_si     db '(%d, %d): ding!', 10, 0
f_no     db '(%d, %d): vidrio.', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
El botón de Nova, dibujado a mano, suena igual que el otro. El gigante aplaude con la punta de los dedos. —Así hacen todos —confiesa—. Pero casi nadie mira cómo.

#### Imagen
- Supernova dibuja con un lápiz gigante prestado un botón rectangular en el aire; el gigante de luz aplaude bajito; una línea punteada marca el rectángulo.

## R03-N10 · Dibujar: puntos, pinceles y cosas que se mueven

```meta
tipo: tema
criatura: golem
padre: R03-N09
precio: 0
temas: gui.dibujo
usa: gui.eventos, maq.bibliotecas, maq.convenciones, prog.matematica-azar, prog.bucles
```

### Crónica

El salón del gólem es gris. Paredes grises, piso gris, escarcha gris.

—Con razón se congeló —dice Gheco—. Mirá lo que es esto.

Nova toca el muro con un dedo y queda un punto de color. Un solo punto, chiquito, cian.

—Cada punto es un número —dice Sinapsis—. Pintá los que quieras. Pero el muro **olvida**: si algo lo tapa, te va a pedir que pintes de nuevo.

—¿Y si quiero que algo se mueva?

—No lo movés —Sinapsis sonríe apenas—. Lo borrás y lo pintás un poquito más allá. Treinta veces por segundo.

### Objetivos

Dibujar rectángulos y círculos en los dos sistemas, entender los colores como números, pintar cuando Windows lo pide y
hacer que algo se mueva.

### Antes de empezar

- La ventana y `WM_TIMER`.
- Los números hexadecimales: dos cifras son un byte.

### Explicación

#### Dónde está cada punto
El (0, 0) es la esquina de **arriba a la izquierda**. La x crece hacia la derecha; la y, **hacia abajo**, al revés que en matemática.

#### Un color es un número
Rojo, verde y azul, de 0 a 255 cada uno: un byte por color. Los dos sistemas usan los mismos tres… en **distinto orden**:

| | El número | El amarillo del sol (rojo 255, verde 200, azul 0) |
|---|---|---|
| Windows | `00BBGGRRh` (azul, verde, rojo) | `0000C8FFh` |
| Linux, y las páginas web | `00RRGGBBh` (rojo, verde, azul) | `00FFC800h` |

Si te equivocás de orden no hay ningún error: el sol sale celeste.

#### Windows pide, vos pintás
Windows no guarda tu dibujo. Cuando la ventana aparece, o algo la tapó y se fue, te manda **`WM_PAINT`**: «pintá». Se contesta siempre así:
```asm
invoke  BeginPaint, [hwnd], hoja        ; devuelve el DC
mov     rbx, rax
; ... dibujar ...
invoke  EndPaint, [hwnd], hoja
```
El **DC** (*device context*, contexto de dispositivo) es la hoja con sus herramientas: un **pincel** para rellenar y un **lápiz** para los bordes. Va como primer dato en todo lo que dibuja. Las funciones de dibujo están en `GDI32.DLL`.

| Para | Se usa |
|---|---|
| un pincel de un color | `CreateSolidBrush, color` |
| rellenar un rectángulo | `FillRect, dc, rect, pincel` (está en `USER32`) |
| un círculo o una elipse | `Ellipse, dc, izquierda, arriba, derecha, abajo` |
| elegir el pincel del DC | `SelectObject, dc, pincel` (devuelve el que estaba) |
| devolver un pincel | `DeleteObject, pincel` |

Un `RECT` son cuatro números de 4 bytes: izquierda, arriba, derecha y abajo.

`FillRect` recibe el pincel. `Ellipse` **no**: usa el que esté elegido en el DC. Por eso antes va `SelectObject`.

#### Lo que se crea, se devuelve
Cada `CreateSolidBrush` ocupa un lugar, y Windows le da a cada programa **10.000**. Si pintás treinta veces por segundo y no los devolvés, en unos minutos te quedás sin pinceles y la ventana deja de dibujar. Todo lo que se crea, va a `DeleteObject`.

#### Que algo se mueva
1. Un temporizador avisa cada 30 milisegundos (`WM_TIMER`).
2. Cambiás los números: `x = x + velocidad`.
3. `InvalidateRect, [hwnd], 0, 0`: «lo que se ve está viejo». Windows manda un `WM_PAINT` apenas puede.
4. Se pinta todo otra vez, con los números nuevos.

Si cambiás los números y no avisás, la pelota se movió… pero nadie lo ve.

**El rebote.** Cuando se pasa de un borde, la velocidad cambia de signo (`neg`) y empieza a volver.

#### En Linux
Con el GC (el lápiz) del nodo anterior:
- `XSetForeground` elige el color;
- `XFillRectangle` rellena: conexión, ventana, lápiz, x, y, ancho y **alto**, que es el séptimo y va en la pila.

Y no hay temporizador. `XNextEvent` duerme hasta que pase algo; si nadie toca nada, la pelota queda quieta. Se arregla preguntando con límite de tiempo:
- `XPending` dice cuántos eventos hay esperando.
- Si no hay ninguno, `poll` espera en la conexión **hasta 30 milisegundos**. Si devuelve 0, se cumplió el tiempo: toca mover y pintar.

#### Cómo se comprueba un dibujo
En el **Estado esperado** vas a ver renglones como `punto 100 60 = 46A032h`: de qué color tiene que ser ese punto de la ventana cuando se cierra. Siempre en el orden rojo, verde, azul.

### Código de ejemplo

```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPED + WS_CAPTION + WS_SYSMENU + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 326, 229, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_PAINT
        je      .pintar
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.pintar:
        invoke  BeginPaint, [hwnd], hoja
        mov     rbx, rax                        ; RBX = el DC: donde se dibuja
        invoke  CreateSolidBrush, 00EBCE87h     ; celeste: azul EB, verde CE, rojo 87
        mov     rsi, rax
        invoke  FillRect, rbx, cielo, rsi
        invoke  DeleteObject, rsi
        invoke  CreateSolidBrush, 0032A046h     ; verde
        mov     rsi, rax
        invoke  FillRect, rbx, pasto, rsi
        invoke  DeleteObject, rsi
        invoke  CreateSolidBrush, 0000C8FFh     ; amarillo
        mov     rsi, rax
        invoke  SelectObject, rbx, rsi          ; el pincel para Ellipse
        mov     rdi, rax                        ; RDI = el que estaba
        invoke  Ellipse, rbx, 230, 15, 270, 55
        invoke  SelectObject, rbx, rdi          ; devolver el de antes...
        invoke  DeleteObject, rsi               ; ...y borrar el nuestro
        invoke  EndPaint, [hwnd], hoja
        xor     eax, eax
        ret

.destruir:
        invoke  printf, t_hola
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
hoja    PAINTSTRUCT
cielo   RECT 0, 0, 320, 120
pasto   RECT 0, 120, 320, 200
t_hola  db 'Un cielo, un pasto y un sol.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        gdi32, 'GDI32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  gdi32, CreateSolidBrush, 'CreateSolidBrush', DeleteObject, 'DeleteObject', \
                SelectObject, 'SelectObject', Ellipse, 'Ellipse'
import  msvcrt, printf, 'printf', exit, 'exit'
```

### Salida esperada

```
Un cielo, un pasto y un sol.
```

### ¿Para qué sirve?

Todo lo que ves en una pantalla termina en esto: puntos con un número de color, pintados muchas veces por segundo. Los juegos, los videos y los gráficos de una planilla hacen lo mismo, con ayuda de la placa de video. Y los colores de una página (`#FFC800`) son los tres mismos bytes.

**En tu compu (Windows):** `fasm2 main.asm main.exe` y `main.exe`. **En Linux:** con `-lX11`, como los anteriores. Para saber el color de un punto de la pantalla hay un cuentagotas en PowerToys (Windows) y en la mayoría de los escritorios de Linux (`xcolor`, `gpick`).

### Errores habituales

**Ogro: los colores al revés.** El rojo sale azul y el azul sale rojo. El verde sale bien, y eso confunde más.

**Gólem: pinceles que no vuelven.** Anda bien un rato y después deja de dibujar.

**Ogro: se movió y no se ve.** Falta `InvalidateRect`.

**Gólem: pintar sin `BeginPaint`.** Windows cree que no contestaste y manda `WM_PAINT` sin parar.

**Troll: `RCX` como dato de un `invoke`.** Las coordenadas van en `R10`, `R11` o en memoria, o el dibujo aparece en cualquier lado.

### Prueba del sello

- ¿Hacia dónde crece la y?
- ¿Cómo se escribe el rojo puro en Windows? ¿Y en Linux?
- ¿Por qué hay que volver a pintar cuando otra ventana tapó la tuya?
- ¿Por qué `Ellipse` necesita `SelectObject` y `FillRect` no?
- ¿Qué cuatro pasos hacen falta para que algo se mueva?

### Referencias

- [`WM_PAINT`](https://learn.microsoft.com/es-es/windows/win32/gdi/wm-paint) · cuándo te pide Windows que dibujes · Microsoft
- [Pintar y dibujar](https://learn.microsoft.com/es-es/windows/win32/gdi/painting-and-drawing) · cómo se dibuja en una ventana · Microsoft

### Micro-misión R03-N10-P1 · El primer color

```meta
lugar: El muro de escarcha
personajes: Supernova, Gheco
carta: WM_PAINT | BeginPaint da la hoja (el DC), se dibuja, y EndPaint avisa que terminaste
recompensa: xp 20, oro 20
```

#### Escena
Nova elige el color: verde pasto. Después de un siglo de gris, los nanobots casi no se animan.

#### Gheco sugiere
Cuando Windows manda `WM_PAINT`, te está pidiendo que pintes. Pedís la hoja con `BeginPaint`, dibujás y avisás con `EndPaint`.

Para rellenar hacen falta un pincel (`CreateSolidBrush`) y un rectángulo (`FillRect`). `pasto` es un `RECT`: izquierda 40, arriba 30, derecha 200, abajo 90.

`hoja PAINTSTRUCT` es el lugar donde Windows anota los datos de la hoja. Las funciones de dibujo están en otra DLL, `GDI32`. Y `DeleteObject`, al final, devuelve el pincel.

#### Desafío
Pintá el rectángulo verde.

#### Pasos
1. `invoke  ___, [hwnd], hoja`, el primero → `BeginPaint`.
2. `invoke  ___, 0032A046h` → `CreateSolidBrush`.
3. `invoke  ___, rbx, pasto, rsi` → `FillRect`.
4. Ejecutá: se comprueba un punto de adentro y uno de afuera. Cerrá la ventana con la X para que se compruebe.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_PAINT
        je      .pintar
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.pintar:
        invoke  ___, [hwnd], hoja
        mov     rbx, rax                        ; RBX = el DC: donde se dibuja
        invoke  ___, 0032A046h     ; verde
        mov     rsi, rax
        invoke  ___, rbx, pasto, rsi
        invoke  DeleteObject, rsi
        invoke  EndPaint, [hwnd], hoja
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
hoja    PAINTSTRUCT
pasto   RECT 40, 30, 200, 90

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        gdi32, 'GDI32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  gdi32, CreateSolidBrush, 'CreateSolidBrush', DeleteObject, 'DeleteObject'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Estado esperado
```
punto 100 60 = 46A032h
punto 10 10 = FFFFFFh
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_PAINT
        je      .pintar
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.pintar:
        invoke  BeginPaint, [hwnd], hoja
        mov     rbx, rax                        ; RBX = el DC: donde se dibuja
        invoke  CreateSolidBrush, 0032A046h     ; verde
        mov     rsi, rax
        invoke  FillRect, rbx, pasto, rsi
        invoke  DeleteObject, rsi
        invoke  EndPaint, [hwnd], hoja
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
hoja    PAINTSTRUCT
pasto   RECT 40, 30, 200, 90

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        gdi32, 'GDI32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  gdi32, CreateSolidBrush, 'CreateSolidBrush', DeleteObject, 'DeleteObject'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
Un rectángulo verde en un muro gris. No es gran cosa. El gólem gira la cabeza para verlo mejor, y le cruje un siglo de hielo en el cuello.

#### Imagen
- Supernova pinta con la mano un rectángulo verde intenso en un muro de escarcha gris; sus nanobots hacen de pincel; el gólem gira apenas la cabeza.

### Micro-misión R03-N10-P2 · El sol celeste

```meta
lugar: El muro de escarcha
personajes: Supernova, Sinapsis
criatura: ogre
carta: 00BBGGRRh | en Windows el color va azul, verde, rojo: al revés que en Linux y en la web
recompensa: xp 20, oro 20
```

#### Escena
Nova pinta un sol. Le sale celeste. Gheco lo mira con los ojos entrecerrados. —¿Es de otro planeta?

#### Gheco sugiere
El amarillo es rojo 255 (`FF`), verde 200 (`C8`) y azul 0 (`00`). Ella escribió `00FFC800h`, en el orden de las páginas web: rojo, verde, azul.

Windows lo lee **al revés**: azul, verde, rojo. Entonces entendió «azul 255, verde 200, rojo 0». Dalo vuelta de a dos cifras.

#### Desafío
Escribí el amarillo en el orden de Windows.

#### Pasos
1. Ejecutá: sale `00C8FF`, celeste.
2. Buscá `AMARILLO  = 00FFC800h`.
3. Dejalo en `0000C8FFh`: azul 00, verde C8, rojo FF.
4. Ejecutá. Cerrá la ventana con la X para que se compruebe.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

AMARILLO  = 00FFC800h                  ; azul, verde, rojo

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_PAINT
        je      .pintar
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.pintar:
        invoke  BeginPaint, [hwnd], hoja
        mov     rbx, rax                        ; RBX = el DC: donde se dibuja
        invoke  CreateSolidBrush, AMARILLO
        mov     rsi, rax
        invoke  FillRect, rbx, sol, rsi
        invoke  DeleteObject, rsi
        invoke  EndPaint, [hwnd], hoja
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
hoja    PAINTSTRUCT
sol     RECT 120, 20, 200, 100

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        gdi32, 'GDI32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  gdi32, CreateSolidBrush, 'CreateSolidBrush', DeleteObject, 'DeleteObject'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Estado esperado
```
punto 160 60 = FFC800h
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

AMARILLO  = 0000C8FFh                  ; azul, verde, rojo

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_PAINT
        je      .pintar
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.pintar:
        invoke  BeginPaint, [hwnd], hoja
        mov     rbx, rax                        ; RBX = el DC: donde se dibuja
        invoke  CreateSolidBrush, AMARILLO
        mov     rsi, rax
        invoke  FillRect, rbx, sol, rsi
        invoke  DeleteObject, rsi
        invoke  EndPaint, [hwnd], hoja
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
hoja    PAINTSTRUCT
sol     RECT 120, 20, 200, 100

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        gdi32, 'GDI32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  gdi32, CreateSolidBrush, 'CreateSolidBrush', DeleteObject, 'DeleteObject'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
Amarillo. Un sol cuadrado, pero amarillo. Sobre el piso de escarcha se estira, por primera vez en años, una sombra.

#### Imagen
- Un sol cuadrado amarillo en un muro de escarcha da luz cálida; al lado, una versión celeste borrándose; Gheco entrecierra los ojos.

### Micro-misión R03-N10-P3 · Redondo

```meta
lugar: El muro de escarcha
personajes: Supernova, Gheco
carta: SelectObject | Ellipse pinta con el pincel que esté elegido en el DC; devuelve el de antes
recompensa: xp 20, oro 20
```

#### Escena
—Los soles son redondos —dice Gheco. —Ya lo sé. —Lo digo nomás.

#### Gheco sugiere
`Ellipse` dibuja el círculo que entra en un cuadrado: izquierda, arriba, derecha y abajo. Pero no recibe el pincel: usa **el que esté elegido** en el DC, que al principio es blanco.

Se elige con `SelectObject, rbx, rsi`. Devuelve el que estaba; se lo guarda en `RDI` para dejar todo como antes.

#### Desafío
Elegí el pincel amarillo antes de dibujar.

#### Pasos
1. Ejecutá: el círculo está, pero es blanco.
2. Antes de `Ellipse`, agregá `invoke  SelectObject, rbx, rsi`.
3. Debajo, `mov     rdi, rax`: el que estaba.
4. Ejecutá. Cerrá la ventana con la X para que se compruebe.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_PAINT
        je      .pintar
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.pintar:
        invoke  BeginPaint, [hwnd], hoja
        mov     rbx, rax                        ; RBX = el DC: donde se dibuja
        invoke  CreateSolidBrush, 0000C8FFh     ; amarillo
        mov     rsi, rax
        invoke  Ellipse, rbx, 120, 20, 200, 100
        invoke  SelectObject, rbx, rdi          ; el de antes
        invoke  DeleteObject, rsi
        invoke  EndPaint, [hwnd], hoja
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
hoja    PAINTSTRUCT

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        gdi32, 'GDI32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  gdi32, CreateSolidBrush, 'CreateSolidBrush', DeleteObject, 'DeleteObject', \
                SelectObject, 'SelectObject', Ellipse, 'Ellipse'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Estado esperado
```
punto 160 60 = FFC800h
punto 122 22 = FFFFFFh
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_PAINT
        je      .pintar
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.pintar:
        invoke  BeginPaint, [hwnd], hoja
        mov     rbx, rax                        ; RBX = el DC: donde se dibuja
        invoke  CreateSolidBrush, 0000C8FFh     ; amarillo
        mov     rsi, rax
        invoke  SelectObject, rbx, rsi
        mov     rdi, rax
        invoke  Ellipse, rbx, 120, 20, 200, 100
        invoke  SelectObject, rbx, rdi          ; el de antes
        invoke  DeleteObject, rsi
        invoke  EndPaint, [hwnd], hoja
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
hoja    PAINTSTRUCT

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        gdi32, 'GDI32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  gdi32, CreateSolidBrush, 'CreateSolidBrush', DeleteObject, 'DeleteObject', \
                SelectObject, 'SelectObject', Ellipse, 'Ellipse'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
Redondo, amarillo, tibio. Del trono caen dos gotas. Tres. El gólem cierra los ojos, de cara al sol.

#### Imagen
- Un sol redondo pintado en el muro ilumina al gólem de hielo sentado en su trono, que cierra los ojos disfrutando el calor; gotitas caen.

### Micro-misión R03-N10-P4 · Sin pinceles

```meta
lugar: El muro de escarcha
personajes: Supernova, Sinapsis
criatura: golem
carta: DeleteObject | todo pincel que se crea se devuelve: hay lugar para 10.000
recompensa: xp 20, oro 20
```

#### Escena
El muro se pinta, se pinta, se pinta… y de golpe, nada. A los pies de Nova hay una montaña de pinceles usados.

#### Gheco sugiere
En cada pintada, el programa llena el muro de cuadraditos: 400. Y por cada uno crea un pincel. En 25 pintadas son 10.000, y Windows no da más: `CreateSolidBrush` devuelve 0.

El que se crea y no se devuelve **se pierde**, aunque el programa siga. Después de usarlo: `DeleteObject`.

Un `RECT` tiene cuatro partes con nombre: `left` (izquierda), `top` (arriba), `right` (derecha) y `bottom` (abajo). `InvalidateRect` le pide a Windows otra pintada: así hay un cuadro nuevo cada 30 milisegundos.

#### Desafío
Devolvé cada pincel después de usarlo.

#### Pasos
1. Ejecutá: se queda sin pinceles antes del cuadro 30.
2. Buscá `FillRect`, adentro del bucle.
3. Debajo, agregá `invoke  DeleteObject, rdi`.
4. Ejecutá: los 30 cuadros.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax
        invoke  SetTimer, [ventana], 1, 30, 0

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_TIMER
        je      .cuadro
        cmp     edx, WM_PAINT
        je      .pintar
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.cuadro:
        inc     [cuadros]
        cmp     [cuadros], 30
        je      .listo
        invoke  InvalidateRect, [hwnd], 0, 0
        xor     eax, eax
        ret
.listo:
        invoke  printf, t_bien
        invoke  DestroyWindow, [hwnd]
        xor     eax, eax
        ret

.pintar:
        invoke  BeginPaint, [hwnd], hoja
        mov     rbx, rax                        ; RBX = el DC: donde se dibuja
        mov     esi, 400                        ; 400 cuadraditos
.otro:
        invoke  CreateSolidBrush, 00EBCE87h
        test    rax, rax
        jz      .sin_pinceles
        mov     rdi, rax                        ; RDI = el pincel
        mov     eax, esi                        ; x = 12 * (n mod 20)
        cdq
        mov     ecx, 20
        idiv    ecx
        imul    edx, edx, 12
        imul    eax, eax, 6                     ; y = 6 * (n / 20)
        mov     [cuadro.left], edx
        mov     [cuadro.top], eax
        add     edx, 10
        add     eax, 5
        mov     [cuadro.right], edx
        mov     [cuadro.bottom], eax
        invoke  FillRect, rbx, cuadro, rdi
        dec     esi
        jnz     .otro
        jmp     .fin_pintar
.sin_pinceles:
        invoke  printf, f_mal, [cuadros]
        invoke  DestroyWindow, [hwnd]
.fin_pintar:
        invoke  EndPaint, [hwnd], hoja
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
hoja    PAINTSTRUCT
cuadro  RECT
cuadros dq 0
t_bien  db '30 cuadros, y todos los pinceles en su lugar.', 10, 0
f_mal   db 'Me quede sin pinceles en el cuadro %lld.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        gdi32, 'GDI32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  gdi32, CreateSolidBrush, 'CreateSolidBrush', DeleteObject, 'DeleteObject'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Salida esperada
```
30 cuadros, y todos los pinceles en su lugar.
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax
        invoke  SetTimer, [ventana], 1, 30, 0

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_TIMER
        je      .cuadro
        cmp     edx, WM_PAINT
        je      .pintar
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.cuadro:
        inc     [cuadros]
        cmp     [cuadros], 30
        je      .listo
        invoke  InvalidateRect, [hwnd], 0, 0
        xor     eax, eax
        ret
.listo:
        invoke  printf, t_bien
        invoke  DestroyWindow, [hwnd]
        xor     eax, eax
        ret

.pintar:
        invoke  BeginPaint, [hwnd], hoja
        mov     rbx, rax                        ; RBX = el DC: donde se dibuja
        mov     esi, 400                        ; 400 cuadraditos
.otro:
        invoke  CreateSolidBrush, 00EBCE87h
        test    rax, rax
        jz      .sin_pinceles
        mov     rdi, rax                        ; RDI = el pincel
        mov     eax, esi                        ; x = 12 * (n mod 20)
        cdq
        mov     ecx, 20
        idiv    ecx
        imul    edx, edx, 12
        imul    eax, eax, 6                     ; y = 6 * (n / 20)
        mov     [cuadro.left], edx
        mov     [cuadro.top], eax
        add     edx, 10
        add     eax, 5
        mov     [cuadro.right], edx
        mov     [cuadro.bottom], eax
        invoke  FillRect, rbx, cuadro, rdi
        invoke  DeleteObject, rdi
        dec     esi
        jnz     .otro
        jmp     .fin_pintar
.sin_pinceles:
        invoke  printf, f_mal, [cuadros]
        invoke  DestroyWindow, [hwnd]
.fin_pintar:
        invoke  EndPaint, [hwnd], hoja
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
hoja    PAINTSTRUCT
cuadro  RECT
cuadros dq 0
t_bien  db '30 cuadros, y todos los pinceles en su lugar.', 10, 0
f_mal   db 'Me quede sin pinceles en el cuadro %lld.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        gdi32, 'GDI32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  gdi32, CreateSolidBrush, 'CreateSolidBrush', DeleteObject, 'DeleteObject'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
Los pinceles vuelven solos a su vaso, uno por uno. La montaña desaparece. —Eso no lo enseña nadie hasta que se te cae el programa —dice Sinapsis—. Ahora ya lo sabés.

#### Imagen
- Miles de pinceles vuelan ordenados de vuelta a un vaso enorme; Supernova dirige el tránsito con las manos; Sinapsis asiente.

### Micro-misión R03-N10-P5 · Se movió y nadie lo vio

```meta
lugar: El muro de escarcha
personajes: Supernova, Gheco
carta: InvalidateRect | lo que se ve está viejo: Windows manda un WM_PAINT
recompensa: xp 20, oro 20
```

#### Escena
Gheco empuja el cuadrado rojo. Adentro del programa se movió. En el muro, no. —¡Lo empujé! ¡Te juro que lo empujé!

#### Gheco sugiere
Cada clic le suma 60 a la x del cuadrado. El número cambia de verdad. Pero nadie volvió a pintar: se sigue viendo el dibujo de antes.

Hay que avisarle a Windows: `invoke  InvalidateRect, [hwnd], 0, 1`. El 0 es «toda la ventana», y el 1, «borrá el fondo antes»: si no, quedaría también el cuadrado viejo.

#### Desafío
Avisá que lo que se ve está viejo.

#### Pasos
1. Ejecutá: los clics no cambian nada.
2. En `.clic`, después de los `add`, agregá `invoke  InvalidateRect, [hwnd], 0, 1`.
3. Ejecutá: dos clics, 120 puntos a la derecha.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_LBUTTONDOWN
        je      .clic
        cmp     edx, WM_PAINT
        je      .pintar
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.clic:
        add     [cuadro.left], 60
        add     [cuadro.right], 60
        xor     eax, eax
        ret

.pintar:
        invoke  BeginPaint, [hwnd], hoja
        mov     rbx, rax                        ; RBX = el DC: donde se dibuja
        invoke  CreateSolidBrush, 002828DCh     ; rojo
        mov     rsi, rax
        invoke  FillRect, rbx, cuadro, rsi
        invoke  DeleteObject, rsi
        invoke  EndPaint, [hwnd], hoja
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
hoja    PAINTSTRUCT
cuadro  RECT 20, 40, 60, 80

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        gdi32, 'GDI32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  gdi32, CreateSolidBrush, 'CreateSolidBrush', DeleteObject, 'DeleteObject'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Entrada
```
clic 30 60
clic 30 60
```

#### Estado esperado
```
punto 160 60 = DC2828h
punto 40 60 = FFFFFFh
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_LBUTTONDOWN
        je      .clic
        cmp     edx, WM_PAINT
        je      .pintar
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.clic:
        add     [cuadro.left], 60
        add     [cuadro.right], 60
        invoke  InvalidateRect, [hwnd], 0, 1
        xor     eax, eax
        ret

.pintar:
        invoke  BeginPaint, [hwnd], hoja
        mov     rbx, rax                        ; RBX = el DC: donde se dibuja
        invoke  CreateSolidBrush, 002828DCh     ; rojo
        mov     rsi, rax
        invoke  FillRect, rbx, cuadro, rsi
        invoke  DeleteObject, rsi
        invoke  EndPaint, [hwnd], hoja
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
hoja    PAINTSTRUCT
cuadro  RECT 20, 40, 60, 80

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        gdi32, 'GDI32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  gdi32, CreateSolidBrush, 'CreateSolidBrush', DeleteObject, 'DeleteObject'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
El cuadrado salta. Y salta. Gheco corre atrás, empujando como si pesara. —¿Ves? Te dije que lo empujaba.

#### Imagen
- Gheco empuja con todas sus fuerzas un cuadrado rojo pintado en el muro, que deja una estela; Supernova cruza los brazos divertida.

### Micro-misión R03-N10-P6 · La que rebota

```meta
lugar: El muro de escarcha
personajes: Supernova, Sinapsis, Gheco
carta: neg | cambiar el signo de la velocidad: la pelota vuelve
recompensa: xp 20, oro 20
```

#### Escena
La pelota sale rodando, llega al borde… y sigue. Por afuera del muro. Gheco se asoma a ver dónde cayó.

#### Gheco sugiere
Cada 30 milisegundos, `x = x + velocidad`. Cuando la x pasa de 300 (el borde), tiene que **volver**: la velocidad, que era 7, pasa a ser -7. `neg` cambia el signo.

Y de nuevo del otro lado: cuando la x es menor que 0, otro `neg`. Las comparaciones ya saltan a `.rebote`; falta lo que pasa ahí.

#### Desafío
Hacé que rebote.

#### Pasos
1. Ejecutá: pasa el borde y no para de «rebotar» afuera.
2. En `.rebote`, antes de todo, agregá `neg     [vel]`.
3. Debajo, `mov     eax, [vel]` y `add     [pel_x], eax`: un paso para adentro.
4. Ejecutá: tres rebotes y listo.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax
        invoke  SetTimer, [ventana], 1, 30, 0

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_TIMER
        je      .cuadro
        cmp     edx, WM_PAINT
        je      .pintar
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.cuadro:
        inc     [cuadros]
        mov     eax, [vel]
        add     [pel_x], eax                    ; moverla
        cmp     [pel_x], 300
        jg      .rebote
        cmp     [pel_x], 0
        jl      .rebote
        jmp     .ver
.rebote:
        invoke  printf, f_rebote, [cuadros], [pel_x]
        inc     [rebotes]
        cmp     [rebotes], 3
        jne     .ver
        invoke  DestroyWindow, [hwnd]
        xor     eax, eax
        ret
.ver:
        invoke  InvalidateRect, [hwnd], 0, 1
        xor     eax, eax
        ret

.pintar:
        invoke  BeginPaint, [hwnd], hoja
        mov     rbx, rax                        ; RBX = el DC: donde se dibuja
        mov     r10d, [pel_x]
        lea     r11d, [r10 + 30]                ; mide 30
        invoke  Ellipse, rbx, r10, 40, r11, 70
        invoke  EndPaint, [hwnd], hoja
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
hoja     PAINTSTRUCT
pel_x    dd 40
vel      dd 7
cuadros  dd 0
rebotes  dd 0
f_rebote db 'cuadro %3d: rebota, x = %d', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        gdi32, 'GDI32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  gdi32, Ellipse, 'Ellipse'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Salida esperada
```
cuadro  38: rebota, x = 299
cuadro  81: rebota, x = 5
cuadro 124: rebota, x = 299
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax
        invoke  SetTimer, [ventana], 1, 30, 0

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_TIMER
        je      .cuadro
        cmp     edx, WM_PAINT
        je      .pintar
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.cuadro:
        inc     [cuadros]
        mov     eax, [vel]
        add     [pel_x], eax                    ; moverla
        cmp     [pel_x], 300
        jg      .rebote
        cmp     [pel_x], 0
        jl      .rebote
        jmp     .ver
.rebote:
        neg     [vel]
        mov     eax, [vel]
        add     [pel_x], eax
        invoke  printf, f_rebote, [cuadros], [pel_x]
        inc     [rebotes]
        cmp     [rebotes], 3
        jne     .ver
        invoke  DestroyWindow, [hwnd]
        xor     eax, eax
        ret
.ver:
        invoke  InvalidateRect, [hwnd], 0, 1
        xor     eax, eax
        ret

.pintar:
        invoke  BeginPaint, [hwnd], hoja
        mov     rbx, rax                        ; RBX = el DC: donde se dibuja
        mov     r10d, [pel_x]
        lea     r11d, [r10 + 30]                ; mide 30
        invoke  Ellipse, rbx, r10, 40, r11, 70
        invoke  EndPaint, [hwnd], hoja
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
hoja     PAINTSTRUCT
pel_x    dd 40
vel      dd 7
cuadros  dd 0
rebotes  dd 0
f_rebote db 'cuadro %3d: rebota, x = %d', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        gdi32, 'GDI32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  gdi32, Ellipse, 'Ellipse'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
Va y viene, va y viene. Del otro lado, los ojos del gólem la siguen. Izquierda. Derecha. Izquierda. Nadie se anima a decir nada, para no cortarlo.

#### Imagen
- Una pelota luminosa rebota en el muro dejando una estela en zigzag; los ojos del gólem la siguen; Gheco y Supernova contienen la respiración.

### Micro-misión R03-N10-P7 · El lápiz del gigante

```meta
lugar: La orilla de Linux del ventanal
personajes: Supernova, Sinapsis
carta: XFillRectangle | siete datos: el alto va en la pila, con 8 de relleno
recompensa: xp 20, oro 20
```

#### Escena
—Prestame el lápiz —dice Nova. El gigante se lo da. Es más grande que ella—. ¿Colores? —Los que quieras. Acá van **al derecho**.

#### Gheco sugiere
Primero el color del lápiz: `XSetForeground` con conexión, lápiz y color. En Linux, el orden es rojo, verde, azul: `00FFC800h` es amarillo.

Después el rectángulo, con **siete** datos. Los seis primeros en registros, y el séptimo (el alto) en la pila. Como un `push` son 8 bytes, antes van 8 de relleno, para que la pila quede en 16.

Las que rellenan el rectángulo son `XFillRectangle` (la de acá) y, del lado de Windows, la `FillRect` que ya usaste.

#### Desafío
Pintá un sol cuadrado de 80 × 60.

#### Pasos
1. El color: `mov     edx, ___` → `00FFC800h`.
2. El séptimo dato: `push    ___` → `60`.
3. La limpieza: `add     rsp, ___`, el relleno y el dato → `16`.
4. Ejecutá. Cerrá la ventana con la X para que se compruebe.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lX11 -o %e
format ELF64

public main
extrn XOpenDisplay
extrn XDefaultRootWindow
extrn XCreateSimpleWindow
extrn XStoreName
extrn XSelectInput
extrn XInternAtom
extrn XSetWMProtocols
extrn XMapWindow
extrn XNextEvent
extrn XDestroyWindow
extrn XCloseDisplay
extrn printf
extrn XCreateGC
extrn XSetForeground
extrn XFillRectangle

; los numeros de X11/X.h
Expose          = 12
ClientMessage   = 33
ExposureMask    = 1 shl 15

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13

        xor     edi, edi
        call    XOpenDisplay            ; conectarse con el servidor X
        mov     rbx, rax                ; RBX = la conexion
        mov     rdi, rbx
        call    XDefaultRootWindow      ; el escritorio: la madre de la ventana
        sub     rsp, 8                  ; relleno
        push    0FFFFFFh                ; 9no: el fondo
        push    0                       ; 8vo: el borde
        push    1                       ; 7mo: cuanto mide el borde
        mov     rdi, rbx
        mov     rsi, rax
        xor     edx, edx                ; x, y
        xor     ecx, ecx
        mov     r8d, 360                ; ancho y alto
        mov     r9d, 160
        call    XCreateSimpleWindow
        add     rsp, 32
        mov     r12, rax                ; R12 = la ventana

        mov     rdi, rbx
        mov     rsi, r12
        lea     rdx, [titulo]
        call    XStoreName
        mov     rdi, rbx                ; que eventos queremos
        mov     rsi, r12
        mov     edx, ExposureMask
        call    XSelectInput
        mov     rdi, rbx                ; que la X nos avise
        lea     rsi, [t_cerrar]
        xor     edx, edx
        call    XInternAtom
        mov     [cerrar], rax
        mov     rdi, rbx
        mov     rsi, r12
        lea     rdx, [cerrar]
        mov     ecx, 1
        call    XSetWMProtocols
        mov     rdi, rbx                ; el lapiz (GC)
        mov     rsi, r12
        xor     edx, edx
        xor     ecx, ecx
        call    XCreateGC
        mov     r13, rax                ; R13 = el lapiz
        mov     rdi, rbx
        mov     rsi, r12
        call    XMapWindow              ; y que se vea

.bucle:
        mov     rdi, rbx
        lea     rsi, [evento]
        call    XNextEvent              ; esperar un evento
        mov     eax, dword [evento]     ; su tipo
        cmp     eax, Expose
        je      .dibujar
        cmp     eax, ClientMessage
        jne     .bucle
        mov     rax, qword [evento + 56]
        cmp     rax, [cerrar]
        jne     .bucle
        mov     rdi, rbx
        mov     rsi, r12
        call    XDestroyWindow
        mov     rdi, rbx
        call    XCloseDisplay
        xor     eax, eax
        pop     r13
        pop     r12
        pop     rbx
        ret

.dibujar:
        mov     rdi, rbx                ; el color del lapiz
        mov     rsi, r13
        mov     edx, ___          ; rojo, verde, azul
        call    XSetForeground
        mov     rdi, rbx
        mov     rsi, r12
        mov     rdx, r13
        mov     ecx, 120                ; x
        mov     r8d, 30                 ; y
        mov     r9d, 80                 ; ancho
        sub     rsp, 8                  ; relleno
        push    ___                     ; alto
        call    XFillRectangle
        add     rsp, ___
        jmp     .bucle

section '.data' writeable
align 8
cerrar   dq 0
evento   rb 192                         ; un evento de X ocupa 192 bytes
titulo   db 'Nova', 0
t_cerrar db 'WM_DELETE_WINDOW', 0

section '.note.GNU-stack'
```

#### Estado esperado
```
punto 160 60 = FFC800h
punto 110 60 = FFFFFFh
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lX11 -o %e
format ELF64

public main
extrn XOpenDisplay
extrn XDefaultRootWindow
extrn XCreateSimpleWindow
extrn XStoreName
extrn XSelectInput
extrn XInternAtom
extrn XSetWMProtocols
extrn XMapWindow
extrn XNextEvent
extrn XDestroyWindow
extrn XCloseDisplay
extrn printf
extrn XCreateGC
extrn XSetForeground
extrn XFillRectangle

; los numeros de X11/X.h
Expose          = 12
ClientMessage   = 33
ExposureMask    = 1 shl 15

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13

        xor     edi, edi
        call    XOpenDisplay            ; conectarse con el servidor X
        mov     rbx, rax                ; RBX = la conexion
        mov     rdi, rbx
        call    XDefaultRootWindow      ; el escritorio: la madre de la ventana
        sub     rsp, 8                  ; relleno
        push    0FFFFFFh                ; 9no: el fondo
        push    0                       ; 8vo: el borde
        push    1                       ; 7mo: cuanto mide el borde
        mov     rdi, rbx
        mov     rsi, rax
        xor     edx, edx                ; x, y
        xor     ecx, ecx
        mov     r8d, 360                ; ancho y alto
        mov     r9d, 160
        call    XCreateSimpleWindow
        add     rsp, 32
        mov     r12, rax                ; R12 = la ventana

        mov     rdi, rbx
        mov     rsi, r12
        lea     rdx, [titulo]
        call    XStoreName
        mov     rdi, rbx                ; que eventos queremos
        mov     rsi, r12
        mov     edx, ExposureMask
        call    XSelectInput
        mov     rdi, rbx                ; que la X nos avise
        lea     rsi, [t_cerrar]
        xor     edx, edx
        call    XInternAtom
        mov     [cerrar], rax
        mov     rdi, rbx
        mov     rsi, r12
        lea     rdx, [cerrar]
        mov     ecx, 1
        call    XSetWMProtocols
        mov     rdi, rbx                ; el lapiz (GC)
        mov     rsi, r12
        xor     edx, edx
        xor     ecx, ecx
        call    XCreateGC
        mov     r13, rax                ; R13 = el lapiz
        mov     rdi, rbx
        mov     rsi, r12
        call    XMapWindow              ; y que se vea

.bucle:
        mov     rdi, rbx
        lea     rsi, [evento]
        call    XNextEvent              ; esperar un evento
        mov     eax, dword [evento]     ; su tipo
        cmp     eax, Expose
        je      .dibujar
        cmp     eax, ClientMessage
        jne     .bucle
        mov     rax, qword [evento + 56]
        cmp     rax, [cerrar]
        jne     .bucle
        mov     rdi, rbx
        mov     rsi, r12
        call    XDestroyWindow
        mov     rdi, rbx
        call    XCloseDisplay
        xor     eax, eax
        pop     r13
        pop     r12
        pop     rbx
        ret

.dibujar:
        mov     rdi, rbx                ; el color del lapiz
        mov     rsi, r13
        mov     edx, 00FFC800h          ; rojo, verde, azul
        call    XSetForeground
        mov     rdi, rbx
        mov     rsi, r12
        mov     rdx, r13
        mov     ecx, 120                ; x
        mov     r8d, 30                 ; y
        mov     r9d, 80                 ; ancho
        sub     rsp, 8                  ; relleno
        push    60                      ; alto
        call    XFillRectangle
        add     rsp, 16
        jmp     .bucle

section '.data' writeable
align 8
cerrar   dq 0
evento   rb 192                         ; un evento de X ocupa 192 bytes
titulo   db 'Nova', 0
t_cerrar db 'WM_DELETE_WINDOW', 0

section '.note.GNU-stack'
```

#### Al superarla
Amarillo de una. El gigante se agacha a mirar el sol cuadrado y lo firma en un rincón, con permiso.

#### Imagen
- Supernova abraza un lápiz gigante y pinta con él un sol cuadrado; el gigante de luz se agacha a mirarlo de cerca.

### Micro-misión R03-N10-P8 · El tic que no existe

```meta
lugar: La orilla de Linux del ventanal
personajes: Supernova, Sinapsis
carta: poll | esperar con límite: si devuelve 0, se cumplió el tiempo y toca mover
recompensa: xp 20, oro 20
```

#### Escena
Del lado de Linux, la pelota solo se mueve cuando alguien toca la ventana. Gheco la toca sin parar. —¡Me canso!

#### Gheco sugiere
`XNextEvent` duerme hasta que **pase algo**. Acá no hay `WM_TIMER`, así que se pregunta distinto:
1. `XPending`: ¿hay eventos? Si hay, a atenderlos.
2. Si no, `poll` espera en la conexión hasta 30 milisegundos.
3. `poll` devolvió **0**: nadie habló y se cumplió el tiempo. A mover.

`poll` recibe una fichita con el número de la conexión, cuántas fichas son (1) y el límite.

El número de la conexión lo da `XConnectionNumber`: para Linux, la conexión con X es como un archivo abierto.

#### Desafío
Hacé que la pelota avance sola.

#### Pasos
1. Con eventos, a atenderlos: `___     .hay` → `jnz`.
2. El límite de `poll`: `mov     edx, ___` → `30`.
3. Si devolvió 0 se sigue de largo, a mover. Si no, `jne     .bucle` ya está.
4. El paso: `add     [x], ___` → `10`.
5. Ejecutá: llega sola a la otra punta.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lX11 -o %e
format ELF64

public main
extrn XOpenDisplay
extrn XDefaultRootWindow
extrn XCreateSimpleWindow
extrn XStoreName
extrn XSelectInput
extrn XInternAtom
extrn XSetWMProtocols
extrn XMapWindow
extrn XNextEvent
extrn XDestroyWindow
extrn XCloseDisplay
extrn printf
extrn XConnectionNumber
extrn XPending
extrn poll

; los numeros de X11/X.h
ClientMessage   = 33
ExposureMask    = 1 shl 15

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13

        xor     edi, edi
        call    XOpenDisplay            ; conectarse con el servidor X
        mov     rbx, rax                ; RBX = la conexion
        mov     rdi, rbx
        call    XDefaultRootWindow      ; el escritorio: la madre de la ventana
        sub     rsp, 8                  ; relleno
        push    0FFFFFFh                ; 9no: el fondo
        push    0                       ; 8vo: el borde
        push    1                       ; 7mo: cuanto mide el borde
        mov     rdi, rbx
        mov     rsi, rax
        xor     edx, edx                ; x, y
        xor     ecx, ecx
        mov     r8d, 360                ; ancho y alto
        mov     r9d, 160
        call    XCreateSimpleWindow
        add     rsp, 32
        mov     r12, rax                ; R12 = la ventana

        mov     rdi, rbx
        mov     rsi, r12
        lea     rdx, [titulo]
        call    XStoreName
        mov     rdi, rbx                ; que eventos queremos
        mov     rsi, r12
        mov     edx, ExposureMask
        call    XSelectInput
        mov     rdi, rbx                ; que la X nos avise
        lea     rsi, [t_cerrar]
        xor     edx, edx
        call    XInternAtom
        mov     [cerrar], rax
        mov     rdi, rbx
        mov     rsi, r12
        lea     rdx, [cerrar]
        mov     ecx, 1
        call    XSetWMProtocols
        mov     rdi, rbx
        call    XConnectionNumber
        mov     [ficha], eax
        mov     rdi, rbx
        mov     rsi, r12
        call    XMapWindow              ; y que se vea

.bucle:
        mov     rdi, rbx
        call    XPending                ; cuantos eventos hay?
        test    eax, eax
        ___     .hay
        lea     rdi, [ficha]
        mov     esi, 1                  ; una ficha
        mov     edx, ___                ; hasta 30 milisegundos
        call    poll
        cmp     eax, 0
        jne     .bucle                  ; hablo alguien
        add     [x], ___                ; se cumplio el tiempo: un paso
        cmp     [x], 300
        jl      .bucle
        lea     rdi, [t_fin]
        mov     esi, [x]
        xor     eax, eax
        call    printf
        jmp     .salir
.hay:
        mov     rdi, rbx
        lea     rsi, [evento]
        call    XNextEvent              ; esperar un evento
        mov     eax, dword [evento]     ; su tipo
        cmp     eax, ClientMessage
        jne     .bucle
        mov     rax, qword [evento + 56]
        cmp     rax, [cerrar]
        jne     .bucle
.salir:
        mov     rdi, rbx
        mov     rsi, r12
        call    XDestroyWindow
        mov     rdi, rbx
        call    XCloseDisplay
        xor     eax, eax
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
align 8
cerrar   dq 0
evento   rb 192                         ; un evento de X ocupa 192 bytes
titulo   db 'Nova', 0
t_cerrar db 'WM_DELETE_WINDOW', 0
x        dd 0
ficha    dd 0                           ; el numero de la conexion
         dw 1, 0                        ; POLLIN: avisame si hay algo para leer
t_fin    db 'La pelota llego sola a x = %d', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
La pelota llego sola a x = 300
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lX11 -o %e
format ELF64

public main
extrn XOpenDisplay
extrn XDefaultRootWindow
extrn XCreateSimpleWindow
extrn XStoreName
extrn XSelectInput
extrn XInternAtom
extrn XSetWMProtocols
extrn XMapWindow
extrn XNextEvent
extrn XDestroyWindow
extrn XCloseDisplay
extrn printf
extrn XConnectionNumber
extrn XPending
extrn poll

; los numeros de X11/X.h
ClientMessage   = 33
ExposureMask    = 1 shl 15

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13

        xor     edi, edi
        call    XOpenDisplay            ; conectarse con el servidor X
        mov     rbx, rax                ; RBX = la conexion
        mov     rdi, rbx
        call    XDefaultRootWindow      ; el escritorio: la madre de la ventana
        sub     rsp, 8                  ; relleno
        push    0FFFFFFh                ; 9no: el fondo
        push    0                       ; 8vo: el borde
        push    1                       ; 7mo: cuanto mide el borde
        mov     rdi, rbx
        mov     rsi, rax
        xor     edx, edx                ; x, y
        xor     ecx, ecx
        mov     r8d, 360                ; ancho y alto
        mov     r9d, 160
        call    XCreateSimpleWindow
        add     rsp, 32
        mov     r12, rax                ; R12 = la ventana

        mov     rdi, rbx
        mov     rsi, r12
        lea     rdx, [titulo]
        call    XStoreName
        mov     rdi, rbx                ; que eventos queremos
        mov     rsi, r12
        mov     edx, ExposureMask
        call    XSelectInput
        mov     rdi, rbx                ; que la X nos avise
        lea     rsi, [t_cerrar]
        xor     edx, edx
        call    XInternAtom
        mov     [cerrar], rax
        mov     rdi, rbx
        mov     rsi, r12
        lea     rdx, [cerrar]
        mov     ecx, 1
        call    XSetWMProtocols
        mov     rdi, rbx
        call    XConnectionNumber
        mov     [ficha], eax
        mov     rdi, rbx
        mov     rsi, r12
        call    XMapWindow              ; y que se vea

.bucle:
        mov     rdi, rbx
        call    XPending                ; cuantos eventos hay?
        test    eax, eax
        jnz     .hay
        lea     rdi, [ficha]
        mov     esi, 1                  ; una ficha
        mov     edx, 30                 ; hasta 30 milisegundos
        call    poll
        cmp     eax, 0
        jne     .bucle                  ; hablo alguien
        add     [x], 10                 ; se cumplio el tiempo: un paso
        cmp     [x], 300
        jl      .bucle
        lea     rdi, [t_fin]
        mov     esi, [x]
        xor     eax, eax
        call    printf
        jmp     .salir
.hay:
        mov     rdi, rbx
        lea     rsi, [evento]
        call    XNextEvent              ; esperar un evento
        mov     eax, dword [evento]     ; su tipo
        cmp     eax, ClientMessage
        jne     .bucle
        mov     rax, qword [evento + 56]
        cmp     rax, [cerrar]
        jne     .bucle
.salir:
        mov     rdi, rbx
        mov     rsi, r12
        call    XDestroyWindow
        mov     rdi, rbx
        call    XCloseDisplay
        xor     eax, eax
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
align 8
cerrar   dq 0
evento   rb 192                         ; un evento de X ocupa 192 bytes
titulo   db 'Nova', 0
t_cerrar db 'WM_DELETE_WINDOW', 0
x        dd 0
ficha    dd 0                           ; el numero de la conexion
         dw 1, 0                        ; POLLIN: avisame si hay algo para leer
t_fin    db 'La pelota llego sola a x = %d', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
La pelota cruza sola. Gheco, tirado en el piso, levanta un pulgar. —Esto mismo hacen los juegos —dice Sinapsis—: esperar un poquito, mover, pintar.

#### Imagen
- Una pelota cruza sola una ventana dibujada; un reloj de arena diminuto marca treinta milésimas; Gheco, panza arriba, agotado y feliz.

### Micro-misión R03-N10-P9 · Las barras del Gremio

```meta
lugar: El muro de escarcha
personajes: Supernova, Sinapsis, Gheco
carta: valor × 140 ÷ el mayor | primero multiplicar y después dividir, o da 0
recompensa: xp 25, oro 25
```

#### Escena
El Gremio quiere ver sus ventas. No los números: **verlas**. Siete días, siete barras.

#### Gheco sugiere
La más alta mide 140 puntos, y las demás, en proporción: `alto = valor × 140 ÷ el mayor`. El mayor es 40. Con enteros, si dividís primero, 12 ÷ 40 da 0 y no hay barra.

Otra trampa: la y crece hacia abajo. La base está en 150; una barra de 42 va desde la y **150 − 42** hasta 150.

El bucle recorre los siete con `RSI`. La x de cada una es `20 + 45 × día`.

#### Desafío
Dibujá el gráfico de la semana.

#### Pasos
1. `imul    eax, eax, ___` → `140`.
2. `mov     ecx, ___`, el mayor → `40`.
3. Arriba de la barra: `mov     ecx, 150` y `___     ecx, eax` → `sub`.
4. El bucle: `cmp     rsi, ___` → `7`.
5. Ejecutá: se comprueban las barras del lunes, el jueves y el domingo. Cerrá la ventana con la X para que se compruebe.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 380, 220, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_PAINT
        je      .pintar
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.pintar:
        invoke  BeginPaint, [hwnd], hoja
        mov     rbx, rax                        ; RBX = el DC: donde se dibuja
        invoke  CreateSolidBrush, 00EBCE87h
        mov     rdi, rax                        ; RDI = el pincel
        xor     esi, esi                        ; RSI = el dia
.dia:
        lea     r10, [ventas]
        mov     eax, [r10 + rsi*4]
        imul    eax, eax, ___                   ; primero multiplicar
        cdq
        mov     ecx, ___                        ; el mayor
        idiv    ecx                             ; EAX = el alto
        mov     ecx, 150
        ___     ecx, eax                        ; la y crece hacia abajo
        mov     [barra.top], ecx
        mov     [barra.bottom], 150
        imul    eax, esi, 45
        add     eax, 20
        mov     [barra.left], eax
        add     eax, 30
        mov     [barra.right], eax
        mov     [alto], ecx
        invoke  FillRect, rbx, barra, rdi
        cmp     [anotado], 0
        jne     .sigue                          ; anotar una sola vez
        mov     r10d, 150
        sub     r10d, [alto]
        lea     r11, [ventas]
        mov     r11d, [r11 + rsi*4]
        invoke  printf, f_barra, r11, r10
.sigue:
        inc     rsi
        cmp     rsi, ___
        jl      .dia
        mov     [anotado], 1
        invoke  DeleteObject, rdi
        invoke  EndPaint, [hwnd], hoja
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
hoja    PAINTSTRUCT
barra   RECT
ventas  dd 12, 30, 25, 40, 18, 35, 22
alto    dd 0
anotado db 0
f_barra db '%d ventas: %d puntos', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        gdi32, 'GDI32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  gdi32, CreateSolidBrush, 'CreateSolidBrush', DeleteObject, 'DeleteObject'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Salida esperada
```
12 ventas: 42 puntos
30 ventas: 105 puntos
25 ventas: 87 puntos
40 ventas: 140 puntos
18 ventas: 63 puntos
35 ventas: 122 puntos
22 ventas: 77 puntos
```

#### Estado esperado
```
punto 30 140 = 87CEEBh
punto 30 100 = FFFFFFh
punto 170 15 = 87CEEBh
punto 300 80 = 87CEEBh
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 380, 220, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_PAINT
        je      .pintar
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.pintar:
        invoke  BeginPaint, [hwnd], hoja
        mov     rbx, rax                        ; RBX = el DC: donde se dibuja
        invoke  CreateSolidBrush, 00EBCE87h
        mov     rdi, rax                        ; RDI = el pincel
        xor     esi, esi                        ; RSI = el dia
.dia:
        lea     r10, [ventas]
        mov     eax, [r10 + rsi*4]
        imul    eax, eax, 140                   ; primero multiplicar
        cdq
        mov     ecx, 40                         ; el mayor
        idiv    ecx                             ; EAX = el alto
        mov     ecx, 150
        sub     ecx, eax                        ; la y crece hacia abajo
        mov     [barra.top], ecx
        mov     [barra.bottom], 150
        imul    eax, esi, 45
        add     eax, 20
        mov     [barra.left], eax
        add     eax, 30
        mov     [barra.right], eax
        mov     [alto], ecx
        invoke  FillRect, rbx, barra, rdi
        cmp     [anotado], 0
        jne     .sigue                          ; anotar una sola vez
        mov     r10d, 150
        sub     r10d, [alto]
        lea     r11, [ventas]
        mov     r11d, [r11 + rsi*4]
        invoke  printf, f_barra, r11, r10
.sigue:
        inc     rsi
        cmp     rsi, 7
        jl      .dia
        mov     [anotado], 1
        invoke  DeleteObject, rdi
        invoke  EndPaint, [hwnd], hoja
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
hoja    PAINTSTRUCT
barra   RECT
ventas  dd 12, 30, 25, 40, 18, 35, 22
alto    dd 0
anotado db 0
f_barra db '%d ventas: %d puntos', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        gdi32, 'GDI32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  gdi32, CreateSolidBrush, 'CreateSolidBrush', DeleteObject, 'DeleteObject'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
Siete barras celestes, de distinto alto, como una fila de edificios. El Gremio aplaude.

Nova da un paso atrás. El muro que era gris ahora tiene pasto, un sol, una pelota y una ciudad. Y hay un ruido nuevo: **toc, toc, toc**.

Es agua. El gólem se está derritiendo de a gotas, y tiene los ojos bien abiertos. Mira la fila de luces. Mira sus manos de piedra. Y por primera vez se le oye la voz, ronca, como un cajón que no se abre hace años:

—Son… muchas. Yo… **solo**.

Sinapsis mira a Nova. —Entonces hay que enseñarle a no trabajar solo.

#### Imagen
- Un muro que era gris, ahora pintado con pasto, sol, pelota y siete barras celestes como una ciudad; Supernova lo contempla.
- El gólem, goteando, se mira las manos enormes de piedra y hielo; delante, una fila interminable de lucecitas.

## R03-N11 · Procesos: un programa que despierta a otro

```meta
tipo: tema
criatura: ogre
padre: R03-N10
precio: 0
temas: conc.procesos
usa: maq.bibliotecas, maq.convenciones, prog.bits, prog.salida, err.validacion
```

### Crónica

A un costado del trono hay una puerta baja. Atrás, un taller: mesas chiquitas, banquitos chiquitos, una estufa apagada.

—Tuve ayudantes —dice el gólem, cada palabra con un crujido—. Se durmieron… esperándome.

En cada banquito hay una chispa, hecha un ovillo. Nova se agacha y sopla una, despacito. La chispa se estira, bosteza y se cuadra como un soldado.

—¿Qué hago? —pregunta, con voz de campanita.

—Sumá de uno a cinco —dice Nova—. Y volvé a contarme.

La chispa sale corriendo. Nova se queda esperando. **Esperar** también es parte del trabajo.

### Objetivos

Lanzar otro programa desde el tuyo, esperarlo, saber cómo terminó y leer lo que escribió, en Linux y en Windows.

### Antes de empezar

- El código de salida: ese número que deja un programa al terminar. 0 es «salió bien».
- Los bits: `shr` y `and` para sacar un pedazo de un número.
- Las manijas de Windows y los descriptores de Linux.

### Explicación

#### Programa y proceso
Un **programa** es un archivo. Un **proceso** es un programa **corriendo**: tiene su memoria, sus registros y un número propio, el **PID** (*process id*). Del mismo programa puede haber diez procesos a la vez.

El que lanza es el **padre**; el lanzado, el **hijo**.

Acá hay dos archivos: `main.asm` es Nova, y `aprendiz.asm`, la chispa. Recibe un número, suma de 1 a ese número, lo cuenta y devuelve la suma como código de salida.

#### En Linux: copiarse y transformarse
Son dos pasos que se usan juntos.

**1. `fork()`: el proceso se copia.** En la instrucción siguiente hay **dos** procesos iguales, cada uno con su copia de todo. Lo único distinto es `EAX`:
```
                  call fork
                ┌─────┴──────┐
   padre: EAX = PID del hijo   hijo: EAX = 0
```
Por eso después hay un `test` y dos caminos.

**2. `execv(ruta, datos)`: el hijo se vuelve otro programa.** Se borra entero y arranca el nuevo en su lugar. Si anda, **no vuelve nunca**. Si vuelve, es que falló. `datos` es una tabla de punteros: el nombre del programa, sus datos y **un 0 al final**.

El padre, mientras, llama a `waitpid(pid, &estado, 0)`: duerme hasta que el hijo termina.

#### El estado
`waitpid` deja un número con dos cosas adentro:
```
   bits 15..8                bits 6..0
   el código de salida       la señal que lo mató (0: terminó solo)
```
El código se saca con `shr eax, 8` y `and eax, 0FFh`.

Fijate: son **8 bits**. En Linux, un código de salida va de 0 a 255. Si el hijo devuelve 300, llega 44 (300 − 256).

#### En Windows: todo en uno
No hay copia. `CreateProcessA` crea el proceso y le carga el programa. Son diez datos, pero casi todos van en 0:

| Dato | Acá | Para qué |
|---|---|---|
| 2.º | `linea` | el texto entero: `aprendiz.exe 24` |
| 5.º | `TRUE` | que el hijo herede la pantalla |
| 9.º | `arranque` | un `STARTUPINFO`: cómo arranca. Su primer campo, `cb`, es **su propio tamaño** |
| 10.º | `proceso` | un `PROCESS_INFORMATION`: acá te deja las manijas del hijo |

Después:
- `WaitForSingleObject, [proceso.hProcess], INFINITE` espera a que termine.
- `GetExitCodeProcess` te da el código, de **32 bits**: 300 llega como 300.
- `CloseHandle` a las **dos** manijas que te dio: la del proceso y la de su hilo.

#### Vaciar la bandeja
`printf` no escribe en el momento: junta el texto en una bandeja (un *búfer*) y lo manda de a mucho. Con `fork`, la copia se lleva **también la bandeja**, y el texto sale dos veces. Por eso antes de lanzar a alguien se llama a `fflush(0)`: mandá todo ya.

#### La tubería: leer lo que dice el hijo
Un código es un solo número. Para recibir texto se arma una **tubería** (*pipe*): un caño con dos puntas. Lo que entra por la de **escritura** sale por la de **lectura**.

Al hijo se le pone la punta de escritura **en el lugar de la pantalla**. Escribe como siempre y no se entera. En Linux lo hace `dup2(punta, 1)`; en Windows, el campo `hStdOutput` del `STARTUPINFO`.

El padre lee hasta que le contestan 0: «del otro lado ya no queda nadie que pueda escribir». Y acá está la trampa: **el padre también tiene una copia de la punta de escritura**. Si no la cierra, siempre queda alguien que podría escribir: él mismo. Se espera a sí mismo para siempre.

### Código de ejemplo

`main.asm`
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn fflush
extrn fork
extrn execv
extrn waitpid
extrn _exit

section '.text' executable
main:
        push    rbx
        lea     rdi, [t_manda]
        xor     eax, eax
        call    printf
        xor     edi, edi
        call    fflush                  ; vaciar la bandeja de printf

        call    fork                    ; desde aca hay DOS procesos
        test    eax, eax
        jz      .hijo                   ; 0: soy el hijo
        mov     ebx, eax                ; si no: el numero del hijo

        mov     edi, ebx                ; el padre espera
        lea     rsi, [estado]
        xor     edx, edx
        call    waitpid
        mov     esi, [estado]
        shr     esi, 8
        and     esi, 0FFh               ; el codigo: bits 8 a 15
        lea     rdi, [f_fin]
        xor     eax, eax
        call    printf
        jmp     .listo

.hijo:
        lea     rdi, [t_ruta]
        lea     rsi, [datos]
        call    execv                   ; si anda, no vuelve
        mov     edi, 127
        call    _exit                   ; fallo: salir ya
.listo:

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
estado  dd 0
align 8
datos   dq t_ruta, t_cinco, 0           ; su nombre, el dato y el 0 del final
t_ruta  db './aprendiz', 0
t_cinco db '5', 0
t_manda db 'Nova manda una chispa.', 10, 0
f_fin   db 'Nova: volvio con el codigo %d.', 10, 0

section '.note.GNU-stack'
```

`aprendiz.asm`
```asm
; programa: aprendiz
; enlazar: gcc -no-pie
; Recibe N, suma de 1 a N, lo cuenta y devuelve la suma como codigo de salida.
format ELF64

public main
extrn printf
extrn atoi

section '.text' executable
main:
        push    rbx
        cmp     edi, 2                  ; su nombre y un dato
        jne     .uso
        mov     rdi, [rsi + 8]          ; el dato, en texto
        call    atoi
        mov     esi, eax                ; N
        xor     ebx, ebx
.sumar:
        add     ebx, eax
        dec     eax
        jg      .sumar
        lea     rdi, [f_da]
        mov     edx, ebx
        xor     eax, eax
        call    printf
        mov     eax, ebx                ; lo que devuelve main es el codigo
        pop     rbx
        ret
.uso:
        lea     rdi, [t_uso]
        xor     eax, eax
        call    printf
        mov     eax, 2
        pop     rbx
        ret

section '.data' writeable
f_da    db '  chispa: de 1 a %d suman %d', 10, 0
t_uso   db '  chispa: necesito un solo numero', 10, 0

section '.note.GNU-stack'
```

### Salida esperada

```
Nova manda una chispa.
  chispa: de 1 a 5 suman 15
Nova: volvio con el codigo 15.
```

### ¿Para qué sirve?

La terminal hace esto con cada comando que escribís: se copia, se transforma, espera, y el código queda en `$?`. Un editor lanza al compilador y lee sus errores por una tubería. Un navegador tiene un proceso por pestaña: si una se cae, las demás siguen.

**En tu compu (Linux):** se arman los dos, en la misma carpeta: `fasm2 aprendiz.asm aprendiz.o`, `gcc -no-pie aprendiz.o -o aprendiz`, y lo mismo con `main`. Probá `./aprendiz 5 ; echo $?`. **En Windows:** `fasm2 aprendiz.asm aprendiz.exe`, `fasm2 main.asm main.exe` y `main.exe`; el código se ve con `echo %ERRORLEVEL%`. Los procesos que están corriendo se miran con `ps` en Linux y con el Administrador de tareas en Windows.

### Errores habituales

**Ogro: el texto repetido.** Faltó `fflush` antes de `fork`: el hijo se llevó la bandeja llena.

**Ogro: el hijo que siguió de largo.** `execv` falló y no había un `_exit` debajo: ahora hay dos Novas haciendo lo mismo.

**Orco: la tabla sin el 0.** `execv` sigue leyendo lo que haya después.

**Gólem: la tubería sin cerrar.** Padre e hijo esperándose. El tablero lo llama «abrazo mortal».

**Ogro: creerle a un código de más de 255 en Linux.** Para números grandes, tubería.

### Prueba del sello

- ¿Qué diferencia hay entre un programa y un proceso?
- ¿Cuántas veces vuelve `fork`? ¿Y `execv`?
- ¿Por qué 300 llega como 44 en Linux y como 300 en Windows?
- ¿Qué puede pasar si no llamás a `fflush` antes de `fork`?
- ¿Quién tiene que cerrar la punta de escritura, y cuándo?

### Referencias

- [Crear procesos](https://learn.microsoft.com/es-es/windows/win32/procthread/creating-processes) · `CreateProcess` con un ejemplo · Microsoft
- [Hablar con otro programa](https://learn.microsoft.com/es-es/windows/win32/procthread/creating-a-child-process-with-redirected-input-and-output) · las tuberías en Windows · Microsoft
- [`fork`](https://man7.org/linux/man-pages/man2/fork.2.html) · cómo se crea un proceso en Linux · el manual de Linux, en inglés
- [`pipe`](https://man7.org/linux/man-pages/man2/pipe.2.html) · las tuberías en Linux · el manual de Linux, en inglés

### Micro-misión R03-N11-P1 · La chispa y su copia

```meta
lugar: El taller de las chispas
personajes: Supernova, Gheco
carta: fork | el proceso se copia: al hijo le da 0, y al padre, el número del hijo
recompensa: xp 20, oro 20
```

#### Escena
Nova sopla la primera chispa. La chispa se estira, se parte en dos y las dos dicen a la vez: —¿Yo soy yo?

#### Gheco sugiere
Después de `fork` hay **dos** procesos leyendo el mismo renglón. Se distinguen por `EAX`: el hijo tiene un 0.

Entonces: `test eax, eax`, y si es 0, al camino del hijo. El otro es el padre, que espera con `waitpid`.

Antes, `fflush(0)` vacía la bandeja de `printf`: si quedara algo adentro, la copia también lo llevaría y saldría dos veces.

#### Desafío
Mandá a cada uno por su camino.

#### Pasos
1. Debajo de `test    eax, eax`: `___      .hijo` → `jz`.
2. El padre espera: `call    ___` → `waitpid`.
3. Ejecutá: habla el hijo, y después el padre.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn fflush
extrn fork
extrn waitpid

section '.text' executable
main:
        push    rbp
        xor     edi, edi
        call    fflush                  ; vaciar la bandeja de printf
        call    fork
        test    eax, eax
        ___      .hijo
        mov     edi, eax                ; el padre: EAX es el numero del hijo
        xor     esi, esi                ; no me interesa el estado
        xor     edx, edx
        call    ___
        lea     rdi, [t_padre]
        xor     eax, eax
        call    printf
        jmp     .listo
.hijo:
        lea     rdi, [t_hijo]
        xor     eax, eax
        call    printf
.listo:

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
t_hijo  db 'Chispa nueva: fork me dio 0, soy la copia.', 10, 0
t_padre db 'Chispa vieja: ya termino. Sigo yo.', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Chispa nueva: fork me dio 0, soy la copia.
Chispa vieja: ya termino. Sigo yo.
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn fflush
extrn fork
extrn waitpid

section '.text' executable
main:
        push    rbp
        xor     edi, edi
        call    fflush                  ; vaciar la bandeja de printf
        call    fork
        test    eax, eax
        jz      .hijo
        mov     edi, eax                ; el padre: EAX es el numero del hijo
        xor     esi, esi                ; no me interesa el estado
        xor     edx, edx
        call    waitpid
        lea     rdi, [t_padre]
        xor     eax, eax
        call    printf
        jmp     .listo
.hijo:
        lea     rdi, [t_hijo]
        xor     eax, eax
        call    printf
.listo:

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
t_hijo  db 'Chispa nueva: fork me dio 0, soy la copia.', 10, 0
t_padre db 'Chispa vieja: ya termino. Sigo yo.', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Las dos chispas se miran, se dan la mano y se reparten el trabajo. Gheco cuenta con los dedos: —Había una. Ahora hay dos. Y yo no toqué nada.

#### Imagen
- Una chispa luminosa con carita se divide en dos idénticas que se miran sorprendidas; Supernova agachada en un taller de mesas chiquitas.

### Micro-misión R03-N11-P2 · La lista con un cero al final

```meta
lugar: El taller de las chispas
personajes: Supernova, Sinapsis
criatura: orc
carta: execv | el nombre, los datos y un 0: sin el 0, sigue leyendo lo que haya
recompensa: xp 20, oro 20
```

#### Escena
—Necesito **un solo** número —protesta la chispa. Nova revisa la nota: le dio uno. Pero abajo hay otra nota pegada.

#### Gheco sugiere
`execv` recibe una tabla de punteros y la lee **hasta encontrar un 0**. En la tabla no está, así que siguió de largo y se llevó también lo que había debajo: `otra`.

Agregale un 0 al final.

Debajo de `execv` hay un `_exit`: si `execv` falló, el hijo termina ahí mismo.

#### Desafío
Cerrá la tabla de datos.

#### Pasos
1. Ejecutá: la chispa se queja de que le llegaron de más.
2. Buscá `datos   dq t_ruta, t_diez`.
3. Agregale `, 0` al final.
4. Ejecutá.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn fflush
extrn fork
extrn execv
extrn waitpid
extrn _exit

section '.text' executable
main:
        push    rbp
        xor     edi, edi
        call    fflush                  ; vaciar la bandeja de printf
        call    fork
        test    eax, eax
        jz      .hijo
        mov     edi, eax
        xor     esi, esi
        xor     edx, edx
        call    waitpid
        lea     rdi, [t_fin]
        xor     eax, eax
        call    printf
        jmp     .listo
.hijo:
        lea     rdi, [t_ruta]
        lea     rsi, [datos]
        call    execv                   ; si anda, no vuelve
        mov     edi, 127
        call    _exit
.listo:

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
datos   dq t_ruta, t_diez
otra    dq t_otra, 0
t_ruta  db './aprendiz', 0
t_diez  db '10', 0
t_otra  db 'comprar carbon', 0
t_fin   db 'Nova: gracias.', 10, 0

section '.note.GNU-stack'
```

#### Archivos
aprendiz.asm
```asm
; programa: aprendiz
; enlazar: gcc -no-pie
; Recibe N, suma de 1 a N, lo cuenta y devuelve la suma como codigo de salida.
format ELF64

public main
extrn printf
extrn atoi

section '.text' executable
main:
        push    rbx
        cmp     edi, 2                  ; su nombre y un dato
        jne     .uso
        mov     rdi, [rsi + 8]          ; el dato, en texto
        call    atoi
        mov     esi, eax                ; N
        xor     ebx, ebx
.sumar:
        add     ebx, eax
        dec     eax
        jg      .sumar
        lea     rdi, [f_da]
        mov     edx, ebx
        xor     eax, eax
        call    printf
        mov     eax, ebx                ; lo que devuelve main es el codigo
        pop     rbx
        ret
.uso:
        lea     rdi, [t_uso]
        xor     eax, eax
        call    printf
        mov     eax, 2
        pop     rbx
        ret

section '.data' writeable
f_da    db '  chispa: de 1 a %d suman %d', 10, 0
t_uso   db '  chispa: necesito un solo numero', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
  chispa: de 1 a 10 suman 55
Nova: gracias.
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn fflush
extrn fork
extrn execv
extrn waitpid
extrn _exit

section '.text' executable
main:
        push    rbp
        xor     edi, edi
        call    fflush                  ; vaciar la bandeja de printf
        call    fork
        test    eax, eax
        jz      .hijo
        mov     edi, eax
        xor     esi, esi
        xor     edx, edx
        call    waitpid
        lea     rdi, [t_fin]
        xor     eax, eax
        call    printf
        jmp     .listo
.hijo:
        lea     rdi, [t_ruta]
        lea     rsi, [datos]
        call    execv                   ; si anda, no vuelve
        mov     edi, 127
        call    _exit
.listo:

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
datos   dq t_ruta, t_diez, 0
otra    dq t_otra, 0
t_ruta  db './aprendiz', 0
t_diez  db '10', 0
t_otra  db 'comprar carbon', 0
t_fin   db 'Nova: gracias.', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Diez. Cincuenta y cinco. La chispa hace la venia. Después vuelve, en puntas de pie: —¿Y lo de comprar carbón… va igual?

#### Imagen
- Una chispa con carita lee una nota larguísima con un cero luminoso recién agregado al final; otra nota se despega y cae.

### Micro-misión R03-N11-P3 · ¿Cómo te fue?

```meta
lugar: El taller de las chispas
personajes: Supernova, Sinapsis
criatura: ogre
carta: el estado | shr 8 y and 0FFh: el código está en el segundo byte
recompensa: xp 20, oro 20
```

#### Escena
La chispa vuelve y le entrega a Nova una ficha: **3840**. —¿Sumaste de 1 a 5 y te dio tres mil ochocientos cuarenta? —¡Quince! —dice la chispa, ofendida.

#### Gheco sugiere
`waitpid` no da el código pelado: da el **estado**. 3840 es `0F00h`. El código está en el segundo byte, y los de abajo dicen si lo mató una señal.

`0F` es 15. Se corre 8 lugares a la derecha y se dejan 8 bits.

#### Desafío
Sacá el código del estado.

#### Pasos
1. `shr     esi, ___` → `8`.
2. `and     esi, ___` → `0FFh`.
3. Ejecutá. Después mirá el segundo: 300 no entra en 8 bits.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn fflush
extrn fork
extrn execv
extrn waitpid
extrn _exit

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     r12, [tareas]
.otra:
        xor     edi, edi
        call    fflush                  ; vaciar la bandeja de printf
        mov     rax, [r12]
        mov     [datos + 8], rax        ; el dato de esta vuelta
        call    fork
        test    eax, eax
        jz      .hijo
        mov     edi, eax
        lea     rsi, [estado]
        xor     edx, edx
        call    waitpid
        mov     esi, [estado]
        shr     esi, ___
        and     esi, ___
        lea     rdi, [f_fin]
        xor     eax, eax
        call    printf
        add     r12, 8
        cmp     qword [r12], 0
        jne     .otra
        jmp     .listo
.hijo:
        lea     rdi, [t_ruta]
        lea     rsi, [datos]
        call    execv
        mov     edi, 127
        call    _exit
.listo:

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
estado  dd 0
align 8
datos   dq t_ruta, 0, 0
tareas  dq t_5, t_24, 0
t_ruta  db './aprendiz', 0
t_5     db '5', 0
t_24    db '24', 0
f_fin   db 'Nova: codigo %d', 10, 0

section '.note.GNU-stack'
```

#### Archivos
aprendiz.asm
```asm
; programa: aprendiz
; enlazar: gcc -no-pie
; Recibe N, suma de 1 a N, lo cuenta y devuelve la suma como codigo de salida.
format ELF64

public main
extrn printf
extrn atoi

section '.text' executable
main:
        push    rbx
        cmp     edi, 2                  ; su nombre y un dato
        jne     .uso
        mov     rdi, [rsi + 8]          ; el dato, en texto
        call    atoi
        mov     esi, eax                ; N
        xor     ebx, ebx
.sumar:
        add     ebx, eax
        dec     eax
        jg      .sumar
        lea     rdi, [f_da]
        mov     edx, ebx
        xor     eax, eax
        call    printf
        mov     eax, ebx                ; lo que devuelve main es el codigo
        pop     rbx
        ret
.uso:
        lea     rdi, [t_uso]
        xor     eax, eax
        call    printf
        mov     eax, 2
        pop     rbx
        ret

section '.data' writeable
f_da    db '  chispa: de 1 a %d suman %d', 10, 0
t_uso   db '  chispa: necesito un solo numero', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
  chispa: de 1 a 5 suman 15
Nova: codigo 15
  chispa: de 1 a 24 suman 300
Nova: codigo 44
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn fflush
extrn fork
extrn execv
extrn waitpid
extrn _exit

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     r12, [tareas]
.otra:
        xor     edi, edi
        call    fflush                  ; vaciar la bandeja de printf
        mov     rax, [r12]
        mov     [datos + 8], rax        ; el dato de esta vuelta
        call    fork
        test    eax, eax
        jz      .hijo
        mov     edi, eax
        lea     rsi, [estado]
        xor     edx, edx
        call    waitpid
        mov     esi, [estado]
        shr     esi, 8
        and     esi, 0FFh
        lea     rdi, [f_fin]
        xor     eax, eax
        call    printf
        add     r12, 8
        cmp     qword [r12], 0
        jne     .otra
        jmp     .listo
.hijo:
        lea     rdi, [t_ruta]
        lea     rsi, [datos]
        call    execv
        mov     edi, 127
        call    _exit
.listo:

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
estado  dd 0
align 8
datos   dq t_ruta, 0, 0
tareas  dq t_5, t_24, 0
t_ruta  db './aprendiz', 0
t_5     db '5', 0
t_24    db '24', 0
f_fin   db 'Nova: codigo %d', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Quince. Y la segunda chispa trae 44. —Hizo trescientos —la defiende Sinapsis—. El sobre era chico: entran ocho bits. —300 menos 256 —dice Nova—. Cuarenta y cuatro.

#### Imagen
- Dos chispas entregan sobres diminutos; de uno asoma un 300 que no entra y se ve un 44; Sinapsis explica con el único ojo encendido.

### Micro-misión R03-N11-P4 · La que siguió de largo

```meta
lugar: El taller de las chispas
personajes: Supernova, Gheco
criatura: ogre
carta: _exit(127) | si execv vuelve, falló: el hijo tiene que irse en ese momento
recompensa: xp 20, oro 20
```

#### Escena
Nova manda una chispa a despertar a «fantasma». No existe. La chispa, sin saber qué hacer, se pone un guantelete y empieza a dar órdenes.

#### Gheco sugiere
Si `execv` **vuelve**, es que falló. Y el hijo sigue siendo una copia del padre: cae en el renglón de abajo y hace **el trabajo del padre**. Por eso el mensaje de Nova sale dos veces.

El hijo tiene que irse ahí mismo: 127 (la costumbre para «no lo pude ejecutar») y `_exit`. Con el guion bajo: sale sin tocar lo que heredó.

#### Desafío
Hacé que el hijo se vaya si `execv` falla.

#### Pasos
1. Ejecutá: hay dos «Nova».
2. Debajo del `fflush` del hijo, agregá `mov     edi, 127`.
3. Debajo, `call    _exit`.
4. Ejecutá: una sola Nova, y el código 127.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn fflush
extrn fork
extrn execv
extrn waitpid
extrn _exit

section '.text' executable
main:
        push    rbp
        xor     edi, edi
        call    fflush                  ; vaciar la bandeja de printf
        call    fork
        mov     ebx, eax
        test    eax, eax
        jnz     .padre

        lea     rdi, [t_ruta]           ; el hijo
        lea     rsi, [datos]
        call    execv
        lea     rdi, [t_fallo]          ; si llego aca, fallo
        xor     eax, eax
        call    printf
        xor     edi, edi
        call    fflush
.padre:
        mov     edi, ebx
        lea     rsi, [estado]
        xor     edx, edx
        call    waitpid
        mov     esi, [estado]
        shr     esi, 8
        and     esi, 0FFh
        lea     rdi, [f_fin]
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
estado  dd 0
align 8
datos   dq t_ruta, 0
t_ruta  db './fantasma', 0
t_fallo db '  chispa: no existe ese programa', 10, 0
f_fin   db 'Nova: termino con el codigo %d', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
  chispa: no existe ese programa
Nova: termino con el codigo 127
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn fflush
extrn fork
extrn execv
extrn waitpid
extrn _exit

section '.text' executable
main:
        push    rbp
        xor     edi, edi
        call    fflush                  ; vaciar la bandeja de printf
        call    fork
        mov     ebx, eax
        test    eax, eax
        jnz     .padre

        lea     rdi, [t_ruta]           ; el hijo
        lea     rsi, [datos]
        call    execv
        lea     rdi, [t_fallo]          ; si llego aca, fallo
        xor     eax, eax
        call    printf
        xor     edi, edi
        call    fflush
        mov     edi, 127
        call    _exit
.padre:
        mov     edi, ebx
        lea     rsi, [estado]
        xor     edx, edx
        call    waitpid
        mov     esi, [estado]
        shr     esi, 8
        and     esi, 0FFh
        lea     rdi, [f_fin]
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
estado  dd 0
align 8
datos   dq t_ruta, 0
t_ruta  db './fantasma', 0
t_fallo db '  chispa: no existe ese programa', 10, 0
f_fin   db 'Nova: termino con el codigo %d', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
La chispa vuelve, se saca el guantelete prestado y confiesa: —Era lindo mandar.

#### Imagen
- Una chispa diminuta con un guantelete cian enorme da órdenes subida a un banquito; Supernova se aguanta la risa; Gheco obedece.

### Micro-misión R03-N11-P5 · Del lado de Windows, de una

```meta
lugar: El taller de las chispas
personajes: Supernova, Sinapsis
carta: CreateProcessA | crear, esperar (WaitForSingleObject) y preguntar el código (GetExitCodeProcess)
recompensa: xp 20, oro 20
```

#### Escena
Las chispas del otro costado del taller no se copian. Les das una nota con **todo** escrito y salen corriendo.

#### Gheco sugiere
Un solo pedido: `CreateProcessA`, con la línea entera (`aprendiz.exe 24`). Después, esperar y preguntar.

El `STARTUPINFO` tiene que decir **cuánto mide**: su primer campo, `cb`, es `sizeof.STARTUPINFO`. Windows lo mira para saber qué versión le diste.

`INFINITE` es «esperá lo que haga falta». Windows te da **dos** manijas, la del proceso (`hProcess`) y la de su hilo (`hThread`, el camino por donde va leyendo las órdenes): las dos se devuelven con `CloseHandle`.

#### Desafío
Lanzá, esperá y preguntá el código.

#### Pasos
1. `mov     [arranque.cb], ___` → `sizeof.STARTUPINFO`.
2. `invoke  ___, [proceso.hProcess], INFINITE` → `WaitForSingleObject`.
3. `invoke  ___, [proceso.hProcess], codigo` → `GetExitCodeProcess`.
4. Ejecutá: el 300 llega entero.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

INFINITE = 0FFFFFFFFh                   ; sin limite de tiempo

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        mov     [arranque.cb], ___
        invoke  CreateProcessA, 0, linea, 0, 0, TRUE, 0, 0, 0, arranque, proceso
        invoke  ___, [proceso.hProcess], INFINITE
        invoke  ___, [proceso.hProcess], codigo
        invoke  CloseHandle, [proceso.hThread]
        invoke  CloseHandle, [proceso.hProcess]
        invoke  printf, f_fin, [codigo]
        invoke  exit, 0
        endf

section '.data' data readable writeable
linea    db 'aprendiz.exe 24', 0
codigo   dd 0
arranque STARTUPINFO
proceso  PROCESS_INFORMATION
f_fin    db 'Nova: codigo %d', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
import  msvcrt, printf, 'printf', fflush, 'fflush', exit, 'exit'
```

#### Archivos
aprendiz.asm
```asm
; programa: aprendiz.exe
; Recibe N, suma de 1 a N, lo cuenta y devuelve la suma como codigo de salida.
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  __getmainargs, argc, argv, entorno, 0, info     ; corta la linea en palabras
        cmp     [argc], 2
        jne     .uso
        mov     rax, [argv]
        invoke  atoi, qword [rax + 8]
        mov     esi, eax                ; N
        xor     ebx, ebx
.sumar:
        add     ebx, eax
        dec     eax
        jg      .sumar
        invoke  printf, f_da, rsi, rbx
        invoke  exit, rbx
.uso:
        invoke  printf, t_uso
        invoke  exit, 2
        endf

section '.data' data readable writeable
argc    dd 0
info    dd 0
argv    dq 0
entorno dq 0
f_da    db '  chispa: de 1 a %d suman %d', 10, 0
t_uso   db '  chispa: necesito un solo numero', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, __getmainargs, '__getmainargs', atoi, 'atoi', \
                printf, 'printf', exit, 'exit'
```

#### Salida esperada
```
  chispa: de 1 a 24 suman 300
Nova: codigo 300
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

INFINITE = 0FFFFFFFFh                   ; sin limite de tiempo

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        mov     [arranque.cb], sizeof.STARTUPINFO
        invoke  CreateProcessA, 0, linea, 0, 0, TRUE, 0, 0, 0, arranque, proceso
        invoke  WaitForSingleObject, [proceso.hProcess], INFINITE
        invoke  GetExitCodeProcess, [proceso.hProcess], codigo
        invoke  CloseHandle, [proceso.hThread]
        invoke  CloseHandle, [proceso.hProcess]
        invoke  printf, f_fin, [codigo]
        invoke  exit, 0
        endf

section '.data' data readable writeable
linea    db 'aprendiz.exe 24', 0
codigo   dd 0
arranque STARTUPINFO
proceso  PROCESS_INFORMATION
f_fin    db 'Nova: codigo %d', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
import  msvcrt, printf, 'printf', fflush, 'fflush', exit, 'exit'
```

#### Al superarla
—¡Trescientos! —canta la chispa, y entrega un sobre grande, de 32 bits. Nova le devuelve las dos manijas. Las chispas prolijas siempre piden las manijas de vuelta.

#### Imagen
- Una chispa entrega un sobre grande con un 300 luminoso; Supernova le devuelve dos manijas doradas; mesas chiquitas alrededor.

### Micro-misión R03-N11-P6 · El código de nadie

```meta
lugar: El taller de las chispas
personajes: Supernova, Gheco
criatura: ogre
carta: GetLastError | CreateProcessA devolvió 0: no hay hijo. El 2 es «no encuentro el archivo»
recompensa: xp 20, oro 20
```

#### Escena
—¿Cómo le fue a Fantasma? —Cero —lee Nova—. O sea, perfecto. Gheco mira alrededor. —¿Y vos la viste salir?

#### Gheco sugiere
`fantasma.exe` no existe. `CreateProcessA` devolvió **0**, y nadie lo miró. El programa siguió preguntando por un hijo que no nació, y `codigo` quedó en 0, como estaba. «Salió bien.»

Hay que revisar apenas vuelve: si dio 0, a `.no_salio`. Ahí `GetLastError` dice por qué.

#### Desafío
Revisá si el hijo existe antes de preguntar por él.

#### Pasos
1. Ejecutá: dice que terminó con 0. Mentira.
2. Debajo de `CreateProcessA`, agregá `test    eax, eax`.
3. Debajo, `jz      .no_salio`.
4. Ejecutá.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

INFINITE = 0FFFFFFFFh                   ; sin limite de tiempo

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        mov     [arranque.cb], sizeof.STARTUPINFO
        invoke  CreateProcessA, 0, linea, 0, 0, TRUE, 0, 0, 0, arranque, proceso
        invoke  WaitForSingleObject, [proceso.hProcess], INFINITE
        invoke  GetExitCodeProcess, [proceso.hProcess], codigo
        invoke  CloseHandle, [proceso.hThread]
        invoke  CloseHandle, [proceso.hProcess]
        invoke  printf, f_fin, [codigo]
        invoke  exit, 0
.no_salio:
        invoke  GetLastError
        invoke  printf, f_error, rax
        invoke  exit, 0
        endf

section '.data' data readable writeable
linea    db 'fantasma.exe', 0
codigo   dd 0
arranque STARTUPINFO
proceso  PROCESS_INFORMATION
f_fin    db 'Nova: termino con %d', 10, 0
f_error  db 'Nova: no salio nadie. Error %d: no encuentro el archivo.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
import  msvcrt, printf, 'printf', fflush, 'fflush', exit, 'exit'
```

#### Salida esperada
```
Nova: no salio nadie. Error 2: no encuentro el archivo.
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

INFINITE = 0FFFFFFFFh                   ; sin limite de tiempo

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        mov     [arranque.cb], sizeof.STARTUPINFO
        invoke  CreateProcessA, 0, linea, 0, 0, TRUE, 0, 0, 0, arranque, proceso
        test    eax, eax
        jz      .no_salio
        invoke  WaitForSingleObject, [proceso.hProcess], INFINITE
        invoke  GetExitCodeProcess, [proceso.hProcess], codigo
        invoke  CloseHandle, [proceso.hThread]
        invoke  CloseHandle, [proceso.hProcess]
        invoke  printf, f_fin, [codigo]
        invoke  exit, 0
.no_salio:
        invoke  GetLastError
        invoke  printf, f_error, rax
        invoke  exit, 0
        endf

section '.data' data readable writeable
linea    db 'fantasma.exe', 0
codigo   dd 0
arranque STARTUPINFO
proceso  PROCESS_INFORMATION
f_fin    db 'Nova: termino con %d', 10, 0
f_error  db 'Nova: no salio nadie. Error %d: no encuentro el archivo.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
import  msvcrt, printf, 'printf', fflush, 'fflush', exit, 'exit'
```

#### Al superarla
—Un cero puede ser «todo bien» o «no pasó nada» —dice Sinapsis—. Se parecen mucho. Por eso se pregunta antes.

#### Imagen
- Un banquito vacío iluminado por un reflector; Gheco lo señala; Supernova tacha un cero en una planilla.

### Micro-misión R03-N11-P7 · El caño que no termina nunca

```meta
lugar: El taller de las chispas
personajes: Supernova, Sinapsis
criatura: golem
carta: cerrar tu punta | mientras el padre tenga la de escritura, read espera para siempre
recompensa: xp 20, oro 20
```

#### Escena
Nova pone un caño entre su oído y la chispa. La chispa cuenta todo y se va. Nova sigue con la oreja pegada. Pasa una hora.

#### Gheco sugiere
`read` avisa que se terminó (con un 0) cuando **nadie más** puede escribir en el caño. Pero `fork` copió las dos puntas: Nova tiene una de escritura en la mano. Se está esperando a sí misma.

Antes de leer, hay que cerrar la propia: está en `[puntas + 4]`.

Las tres de los caños: `pipe` arma uno y deja sus dos puntas en `puntas`; `dup2(punta, 1)` pone esa punta **en el lugar de la pantalla** (la número 1), y `close` suelta una punta.

#### Desafío
Soltá la punta que no usás.

#### Pasos
1. Ejecutá y leé qué dice: un abrazo mortal.
2. Arriba del primer `read`, agregá `mov     edi, [puntas + 4]`.
3. Debajo, `call    close`.
4. Ejecutá.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn fork
extrn execv
extrn waitpid
extrn _exit
extrn pipe
extrn dup2
extrn close
extrn read

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     rdi, [puntas]
        call    pipe                    ; [puntas]: leer; [puntas + 4]: escribir
        call    fork
        test    eax, eax
        jz      .hijo
        mov     ebx, eax

        mov     edi, [puntas]
        lea     rsi, [texto]
        mov     edx, 200
        call    read                    ; lo que conto la chispa
        mov     r12, rax                ; R12 = cuantos bytes
.hasta_el_final:
        mov     edi, [puntas]           ; leer hasta que no quede nadie del otro lado
        lea     rsi, [sobra]
        mov     edx, 64
        call    read
        test    rax, rax
        jg      .hasta_el_final
        mov     edi, ebx
        xor     esi, esi
        xor     edx, edx
        call    waitpid
        lea     rdi, [f_oi]
        mov     rsi, r12
        lea     rdx, [texto]
        xor     eax, eax
        call    printf
        jmp     .listo
.hijo:
        mov     edi, [puntas + 4]
        mov     esi, 1
        call    dup2                    ; la punta, en el lugar de la pantalla
        mov     edi, [puntas]
        call    close
        mov     edi, [puntas + 4]
        call    close
        lea     rdi, [t_ruta]
        lea     rsi, [datos]
        call    execv
        mov     edi, 127
        call    _exit
.listo:

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
puntas  dd 0, 0
datos   dq t_ruta, t_12, 0
t_ruta  db './aprendiz', 0
t_12    db '12', 0
f_oi    db 'Nova escucho %ld bytes:', 10, '%s', 0
texto   rb 256
sobra   rb 64

section '.note.GNU-stack'
```

#### Archivos
aprendiz.asm
```asm
; programa: aprendiz
; enlazar: gcc -no-pie
; Recibe N, suma de 1 a N, lo cuenta y devuelve la suma como codigo de salida.
format ELF64

public main
extrn printf
extrn atoi

section '.text' executable
main:
        push    rbx
        cmp     edi, 2                  ; su nombre y un dato
        jne     .uso
        mov     rdi, [rsi + 8]          ; el dato, en texto
        call    atoi
        mov     esi, eax                ; N
        xor     ebx, ebx
.sumar:
        add     ebx, eax
        dec     eax
        jg      .sumar
        lea     rdi, [f_da]
        mov     edx, ebx
        xor     eax, eax
        call    printf
        mov     eax, ebx                ; lo que devuelve main es el codigo
        pop     rbx
        ret
.uso:
        lea     rdi, [t_uso]
        xor     eax, eax
        call    printf
        mov     eax, 2
        pop     rbx
        ret

section '.data' writeable
f_da    db '  chispa: de 1 a %d suman %d', 10, 0
t_uso   db '  chispa: necesito un solo numero', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Nova escucho 29 bytes:
  chispa: de 1 a 12 suman 78
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn fork
extrn execv
extrn waitpid
extrn _exit
extrn pipe
extrn dup2
extrn close
extrn read

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     rdi, [puntas]
        call    pipe                    ; [puntas]: leer; [puntas + 4]: escribir
        call    fork
        test    eax, eax
        jz      .hijo
        mov     ebx, eax

        mov     edi, [puntas + 4]       ; Nova no escribe
        call    close
        mov     edi, [puntas]
        lea     rsi, [texto]
        mov     edx, 200
        call    read                    ; lo que conto la chispa
        mov     r12, rax                ; R12 = cuantos bytes
.hasta_el_final:
        mov     edi, [puntas]           ; leer hasta que no quede nadie del otro lado
        lea     rsi, [sobra]
        mov     edx, 64
        call    read
        test    rax, rax
        jg      .hasta_el_final
        mov     edi, ebx
        xor     esi, esi
        xor     edx, edx
        call    waitpid
        lea     rdi, [f_oi]
        mov     rsi, r12
        lea     rdx, [texto]
        xor     eax, eax
        call    printf
        jmp     .listo
.hijo:
        mov     edi, [puntas + 4]
        mov     esi, 1
        call    dup2                    ; la punta, en el lugar de la pantalla
        mov     edi, [puntas]
        call    close
        mov     edi, [puntas + 4]
        call    close
        lea     rdi, [t_ruta]
        lea     rsi, [datos]
        call    execv
        mov     edi, 127
        call    _exit
.listo:

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
puntas  dd 0, 0
datos   dq t_ruta, t_12, 0
t_ruta  db './aprendiz', 0
t_12    db '12', 0
f_oi    db 'Nova escucho %ld bytes:', 10, '%s', 0
texto   rb 256
sobra   rb 64

section '.note.GNU-stack'
```

#### Al superarla
Nova suelta la punta y el caño se queda mudo. Terminó. —Estaba esperando que yo misma dijera algo —dice, colorada. El gólem baja la cabeza. Él sabe cómo se siente eso.

#### Imagen
- Supernova con la oreja pegada a un caño luminoso sostiene en la otra mano la otra punta; una chispa la mira perpleja; el gólem asoma por la puerta baja.

### Micro-misión R03-N11-P8 · La pantalla de la chispa es un caño

```meta
lugar: El taller de las chispas
personajes: Supernova, Sinapsis
carta: hStdOutput | la pantalla del hijo es la punta de escritura; y cerrá tu copia
recompensa: xp 20, oro 20
```

#### Escena
Del lado de Windows, el caño viene en caja, con instrucciones. Seis renglones de instrucciones.

#### Gheco sugiere
`CreatePipe` da las dos puntas. En el `STARTUPINFO` se anota que el hijo use la de escritura **como pantalla**:
- `dwFlags` = `STARTF_USESTDHANDLES`: «mirá las manijas que te pongo».
- `hStdOutput` = la punta de escritura.

`seguridad` dice que las manijas se pueden heredar. Y lo de siempre: cerrar tu copia antes de leer. Acá llega un byte más que en Linux, porque cada renglón termina en **dos**: 13 y 10.

#### Desafío
Conectá la chispa al caño.

#### Pasos
1. `mov     [arranque.dwFlags], ___` → `STARTF_USESTDHANDLES`.
2. `mov     [arranque.hStdOutput], ___` → `rax`, que tiene la punta de escritura.
3. `invoke  CloseHandle, ___` → `[escribir]`: tu copia.
4. Ejecutá.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

INFINITE = 0FFFFFFFFh                   ; sin limite de tiempo

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  CreatePipe, leer, escribir, seguridad, 0
        mov     [arranque.cb], sizeof.STARTUPINFO
        mov     [arranque.dwFlags], ___
        mov     rax, [escribir]
        mov     [arranque.hStdOutput], ___
        invoke  CreateProcessA, 0, linea, 0, 0, TRUE, 0, 0, 0, arranque, proceso
        invoke  CloseHandle, ___        ; Nova no escribe
        xor     esi, esi                        ; RSI = cuantos bytes van
.leer:
        lea     r10, [texto]
        add     r10, rsi
        invoke  ReadFile, [leer], r10, 100, leidos, 0
        test    eax, eax
        jz      .listo                          ; ya no hay nadie del otro lado
        mov     eax, [leidos]
        test    eax, eax
        jz      .listo
        add     rsi, rax
        jmp     .leer
.listo:
        invoke  WaitForSingleObject, [proceso.hProcess], INFINITE
        invoke  CloseHandle, [proceso.hThread]
        invoke  CloseHandle, [proceso.hProcess]
        invoke  printf, f_oi, rsi, texto
        invoke  exit, 0
        endf

section '.data' data readable writeable
linea     db 'aprendiz.exe 12', 0
align 8
seguridad dd 24, 0                      ; su tamano, y relleno
          dq 0
          dd TRUE, 0                     ; TRUE: el hijo puede heredar las puntas
leer      dq 0
escribir  dq 0
leidos    dd 0
arranque  STARTUPINFO
proceso   PROCESS_INFORMATION
f_oi      db 'Nova escucho %d bytes:', 10, '%s', 0
texto     rb 256

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Archivos
aprendiz.asm
```asm
; programa: aprendiz.exe
; Recibe N, suma de 1 a N, lo cuenta y devuelve la suma como codigo de salida.
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  __getmainargs, argc, argv, entorno, 0, info     ; corta la linea en palabras
        cmp     [argc], 2
        jne     .uso
        mov     rax, [argv]
        invoke  atoi, qword [rax + 8]
        mov     esi, eax                ; N
        xor     ebx, ebx
.sumar:
        add     ebx, eax
        dec     eax
        jg      .sumar
        invoke  printf, f_da, rsi, rbx
        invoke  exit, rbx
.uso:
        invoke  printf, t_uso
        invoke  exit, 2
        endf

section '.data' data readable writeable
argc    dd 0
info    dd 0
argv    dq 0
entorno dq 0
f_da    db '  chispa: de 1 a %d suman %d', 10, 0
t_uso   db '  chispa: necesito un solo numero', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, __getmainargs, '__getmainargs', atoi, 'atoi', \
                printf, 'printf', exit, 'exit'
```

#### Salida esperada
```
Nova escucho 30 bytes:
  chispa: de 1 a 12 suman 78
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

INFINITE = 0FFFFFFFFh                   ; sin limite de tiempo

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  CreatePipe, leer, escribir, seguridad, 0
        mov     [arranque.cb], sizeof.STARTUPINFO
        mov     [arranque.dwFlags], STARTF_USESTDHANDLES
        mov     rax, [escribir]
        mov     [arranque.hStdOutput], rax
        invoke  CreateProcessA, 0, linea, 0, 0, TRUE, 0, 0, 0, arranque, proceso
        invoke  CloseHandle, [escribir]         ; Nova no escribe
        xor     esi, esi                        ; RSI = cuantos bytes van
.leer:
        lea     r10, [texto]
        add     r10, rsi
        invoke  ReadFile, [leer], r10, 100, leidos, 0
        test    eax, eax
        jz      .listo                          ; ya no hay nadie del otro lado
        mov     eax, [leidos]
        test    eax, eax
        jz      .listo
        add     rsi, rax
        jmp     .leer
.listo:
        invoke  WaitForSingleObject, [proceso.hProcess], INFINITE
        invoke  CloseHandle, [proceso.hThread]
        invoke  CloseHandle, [proceso.hProcess]
        invoke  printf, f_oi, rsi, texto
        invoke  exit, 0
        endf

section '.data' data readable writeable
linea     db 'aprendiz.exe 12', 0
align 8
seguridad dd 24, 0                      ; su tamano, y relleno
          dq 0
          dd TRUE, 0                     ; TRUE: el hijo puede heredar las puntas
leer      dq 0
escribir  dq 0
leidos    dd 0
arranque  STARTUPINFO
proceso   PROCESS_INFORMATION
f_oi      db 'Nova escucho %d bytes:', 10, '%s', 0
texto     rb 256

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
La chispa habla como siempre, mirando al frente. Ni se entera de que su voz sale por otro lado. Gheco se asoma al caño y saluda: —¡Holaaa! —Dos bytes de más —dice Sinapsis.

#### Imagen
- Una chispa habla frente a un embudo de bronce; por un caño su voz llega como letras luminosas al oído de Supernova; Gheco mete la cabeza.

### Micro-misión R03-N11-P9 · Tres chispas a la vez

```meta
lugar: El taller de las chispas
personajes: Supernova, Sinapsis, Gheco
carta: waitpid(-1) | esperar a cualquiera: el primero que termine
recompensa: xp 25, oro 25
```

#### Escena
—De a una es lento —dice Nova. Sopla tres banquitos seguidos. Tres chispas se cuadran. El taller, por primera vez en un siglo, tiene ruido de taller.

#### Gheco sugiere
Si mandás una y la esperás, trabajan de a una. La gracia es **mandar a las tres** y recién después esperar.

- El primer bucle lanza, con `fork`, sin esperar.
- El segundo espera **a cualquiera**: en vez del número de un hijo, `waitpid` recibe **-1**. Se repite tres veces, y cada código se suma en `R13`.

#### Desafío
Repartí el trabajo y juntá los resultados.

#### Pasos
1. El padre no espera en el primer bucle: `___     .lanzar` mientras quede un dato → `jne`.
2. En el segundo: `mov     edi, ___` → `-1`.
3. `add     r13, ___`, el código ya limpio → `rax`.
4. Son tres: `cmp     ebx, ___` → `3`.
5. Ejecutá: 15 + 55 + 210.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn fflush
extrn fork
extrn execv
extrn waitpid
extrn _exit

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     r12, [tareas]
        xor     r13d, r13d              ; el total
        xor     edi, edi
        call    fflush                  ; vaciar la bandeja de printf
.lanzar:
        mov     rax, [r12]
        mov     [datos + 8], rax
        call    fork
        test    eax, eax
        jz      .hijo
        add     r12, 8
        cmp     qword [r12], 0
        ___     .lanzar                 ; sin esperar: otra mas
        lea     rdi, [t_salieron]
        xor     eax, eax
        call    printf

        xor     ebx, ebx                ; cuantas volvieron
.esperar:
        mov     edi, ___                ; a cualquiera
        lea     rsi, [estado]
        xor     edx, edx
        call    waitpid
        mov     eax, [estado]
        shr     eax, 8
        and     eax, 0FFh
        add     r13, ___
        inc     ebx
        cmp     ebx, ___
        jl      .esperar
        lea     rdi, [f_total]
        mov     rsi, r13
        xor     eax, eax
        call    printf
        jmp     .listo
.hijo:
        lea     rdi, [t_ruta]
        lea     rsi, [datos]
        call    execv
        mov     edi, 127
        call    _exit
.listo:

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
estado  dd 0
align 8
datos   dq t_ruta, 0, 0
tareas  dq t_5, t_10, t_20, 0
t_ruta  db './aprendiz', 0
t_5     db '5', 0
t_10    db '10', 0
t_20    db '20', 0
t_salieron db 'Salieron las tres.', 10, 0
f_total db 'Volvieron las tres. Entre todas: %ld', 10, 0

section '.note.GNU-stack'
```

#### Archivos
aprendiz.asm
```asm
; programa: aprendiz
; enlazar: gcc -no-pie
; Recibe N, suma de 1 a N, y devuelve la suma como codigo de salida.
format ELF64

public main
extrn printf
extrn atoi

section '.text' executable
main:
        push    rbx
        cmp     edi, 2                  ; su nombre y un dato
        jne     .uso
        mov     rdi, [rsi + 8]          ; el dato, en texto
        call    atoi
        mov     esi, eax                ; N
        xor     ebx, ebx
.sumar:
        add     ebx, eax
        dec     eax
        jg      .sumar
        mov     eax, ebx                ; lo que devuelve main es el codigo
        pop     rbx
        ret
.uso:
        lea     rdi, [t_uso]
        xor     eax, eax
        call    printf
        mov     eax, 2
        pop     rbx
        ret

section '.data' writeable
t_uso   db '  chispa: necesito un solo numero', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Salieron las tres.
Volvieron las tres. Entre todas: 280
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn fflush
extrn fork
extrn execv
extrn waitpid
extrn _exit

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     r12, [tareas]
        xor     r13d, r13d              ; el total
        xor     edi, edi
        call    fflush                  ; vaciar la bandeja de printf
.lanzar:
        mov     rax, [r12]
        mov     [datos + 8], rax
        call    fork
        test    eax, eax
        jz      .hijo
        add     r12, 8
        cmp     qword [r12], 0
        jne     .lanzar                 ; sin esperar: otra mas
        lea     rdi, [t_salieron]
        xor     eax, eax
        call    printf

        xor     ebx, ebx                ; cuantas volvieron
.esperar:
        mov     edi, -1                 ; a cualquiera
        lea     rsi, [estado]
        xor     edx, edx
        call    waitpid
        mov     eax, [estado]
        shr     eax, 8
        and     eax, 0FFh
        add     r13, rax
        inc     ebx
        cmp     ebx, 3
        jl      .esperar
        lea     rdi, [f_total]
        mov     rsi, r13
        xor     eax, eax
        call    printf
        jmp     .listo
.hijo:
        lea     rdi, [t_ruta]
        lea     rsi, [datos]
        call    execv
        mov     edi, 127
        call    _exit
.listo:

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
estado  dd 0
align 8
datos   dq t_ruta, 0, 0
tareas  dq t_5, t_10, t_20, 0
t_ruta  db './aprendiz', 0
t_5     db '5', 0
t_10    db '10', 0
t_20    db '20', 0
t_salieron db 'Salieron las tres.', 10, 0
f_total db 'Volvieron las tres. Entre todas: %ld', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
—Doscientos ochenta —dice Nova—. Entre las tres.

Las chispas chocan las manos. Se despiertan las otras: cinco, diez, todo el taller. La estufa se enciende sola.

En la puerta baja, agachado para entrar, está el gólem. Se levantó del trono. Deja un charco a cada paso. Mira sus ayudantes despiertas y le tiembla la barba de hielo.

—La fila —dice—. ¿Todavía… hay alguien en la fila?

Nova le tiende la mano. —**Todos**. Vamos.

#### Imagen
- Un taller lleno de chispas con carita despertándose, la estufa encendida, tres chocando las manos.
- El gólem de hielo, agachado bajo una puerta baja, emocionado, goteando; Supernova le tiende la mano.

## R03-N12 · Jefe: el Gólem Congelado de las Ventanas

```meta
tipo: jefe
criatura: golem
padre: R03-N11
precio: 0
insignia: Sello del Gólem Congelado de las Ventanas
insignia_descripcion: Descongelaste al Gólem de las Ventanas: un programa con ventana contesta de a un mensaje, rápido, y vuelve siempre a la cola.
temas: cal.depuracion, conc.ui-hilo
usa: gui.eventos, gui.componentes, gui.dibujo, conc.procesos, maq.bibliotecas, maq.convenciones, err.validacion
```

### Crónica

El gólem se planta frente al mostrador. Por la ventana enorme se ve la fila: miles y miles de luces, hasta donde llega la vista.

—¿Qué te pasó? —pregunta Nova.

—Un día… alguien pidió algo **largo** —dice él—. «Contame todos los copos de nieve.» Y los conté. Uno por uno. Sin levantar la cabeza. —Un crujido—. Cuando la levanté, había fila. Mucha. Me asusté. Y me quedé… así.

Levanta la mano, quieta, como estaba.

—No te congelaron —dice Nova, despacio—. **Dejaste de volver a la cola.**

El gólem asiente. Caen pedacitos de hielo. El frío todavía lo tironea: la escarcha le sube otra vez por las rodillas.

—Rápido —dice Sinapsis—. Antes de que se vuelva a dormir.

### Objetivos

Encontrar y arreglar todo lo que congela, esconde o deja huérfana a una ventana. Y armar un programa que mande el trabajo a
otro, para poder seguir atendiendo.

### Antes de empezar

- La ventana, el formulario, el dibujo y los procesos: todo lo de este lado del ventanal.

### Explicación

#### «No responde»
Cuando una ventana se pone blanca y dice **(No responde)**, no se rompió. Windows le manda mensajes y nadie los saca de la cola. Después de unos cinco segundos, la da por congelada.

La causa casi siempre es una: `WndProc` **todavía no volvió**. Está haciendo algo largo. Y mientras no vuelve, no hay bucle: no se pinta, no se mueve, la X no contesta.

**La regla de oro: `WndProc` contesta rápido y vuelve.**

#### ¿Y si el trabajo es largo?
Tres maneras, de menor a mayor:
1. **En pedacitos.** Un `WM_TIMER` hace un poco, vuelve a la cola y sigue en el próximo aviso. Entre pedacito y pedacito, se atiende a la persona.
2. **Otro proceso.** Se lo mandás a un aprendiz.
3. **Otro hilo.** Dos caminos del mismo programa andando a la vez. Más adelante en la Constelación.

#### ¿Qué ves? ¿Dónde miro?

| Lo que se ve | Dónde mirar |
|---|---|
| No aparece ninguna ventana | ¿`RegisterClassExA` devolvió 0? `GetLastError` **87** es «un dato está mal» |
| No aparece y no hay error | falta `WS_VISIBLE`, o `WndProc` no llama a `DefWindowProcA` |
| Aparece y no contesta | `WndProc` está en algo largo |
| La X no hace nada | `WM_CLOSE` no llega a `DefWindowProcA` |
| Se cierra y el programa sigue vivo | falta `PostQuitMessage`, o el bucle no termina |
| Deja de dibujar al rato | pinceles sin `DeleteObject` |
| Padre e hijo quietos | una tubería que nadie cerró |

#### `GetMessageA` tiene tres respuestas
- **1**: hay un mensaje.
- **0**: se terminó (`WM_QUIT`).
- **−1**: error. Por ejemplo, pediste los mensajes de **una ventana que ya no existe**.

El segundo dato es «los mensajes de qué ventana». Casi siempre va **0**, de todas. Si ponés la tuya, cuando se cierra empieza a dar −1; y un bucle que solo mira el 0 gira para siempre.

### Código de ejemplo

```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax
        invoke  SetTimer, [ventana], 1, 300, 0

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_LBUTTONDOWN
        je      .clic
        cmp     edx, WM_TIMER
        je      .pedacito
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.clic:
        inc     [clics]
        invoke  printf, f_clic, [clics]         ; corto, y de vuelta a la cola
        xor     eax, eax
        ret

.pedacito:
        mov     ecx, 100                        ; un pedacito: 100 copos
.copo:
        inc     [copos]
        dec     ecx
        jnz     .copo
        cmp     [copos], 500
        jl      .seguir
        invoke  KillTimer, [hwnd], 1
        invoke  printf, f_copos, [copos]
.seguir:
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
copos   dq 0
clics   dq 0
f_clic  db 'Clic %lld: sigo atendiendo.', 10, 0
f_copos db '%lld copos contados.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

### Entrada de ejemplo

```
clic 50 50
esperar 400
clic 90 50
esperar 1500
cerrar
```

### Salida esperada

```
Clic 1: sigo atendiendo.
Clic 2: sigo atendiendo.
500 copos contados.
```

### ¿Para qué sirve?

Es el problema más común de cualquier programa con interfaz, en cualquier lenguaje. En una página, una cuenta larga congela la pestaña; en Android, la aplicación «no responde»; en C#, se usa `async` para no trabar la ventana. La regla es siempre la misma: el que atiende no se pone a contar copos.

**En tu compu (Windows):** para verlo, poné `invoke Sleep, 20000` adentro de un clic y tocá la ventana: en unos segundos aparece «(No responde)». En el Administrador de tareas se ve igual. **En Linux** es el escritorio el que pregunta si querés forzar el cierre.

### Errores habituales

**Gólem: un `Sleep` adentro de `WndProc`.** Duerme todo: la ventana también.

**Gólem: esperar a un hijo largo con `INFINITE`.** Es lo mismo: mientras espera, no atiende. Para uno cortito no se nota.

**Ogro: mirar solo si `GetMessageA` dio 0.** También existe el −1.

**Ogro: no preguntar si el molde se registró.** Todo lo que sigue falla en silencio.

### Prueba del sello

- ¿Qué quiere decir «No responde»?
- ¿Por qué un `Sleep` en `WndProc` es mala idea?
- ¿Cómo se hace algo largo sin congelar la ventana? Decí dos maneras.
- ¿Qué tres cosas puede devolver `GetMessageA`?
- No aparece ninguna ventana: ¿qué es lo primero que mirás?

### Referencias

- [Evitar que una ventana se cuelgue](https://learn.microsoft.com/es-es/windows/win32/win7appqual/preventing-hangs-in-windows-applications) · por qué aparece «no responde» · Microsoft
- [El procedimiento de ventana](https://learn.microsoft.com/es-es/windows/win32/learnwin32/writing-the-window-procedure) · cómo se atiende cada mensaje · Microsoft

### Micro-misión R03-N12-P1 · El molde sin medida

```meta
lugar: El salón del trono
personajes: Supernova, Sinapsis
criatura: golem
carta: WNDCLASSEX | su primer campo es su propio tamaño: sizeof.WNDCLASSEX
recompensa: xp 25, oro 25
```

#### Escena
La escarcha le llega a las rodillas. Nova saca una ventana nueva para airear el salón. No abre. **Error 87.**

#### Gheco sugiere
El 87 es «un dato está mal». Las estructuras grandes de Windows empiezan diciendo **cuánto miden**, para que sepa qué versión le diste. Ya lo hiciste con `STARTUPINFO`.

En `clase`, ese primer dato está en 0: «mido cero». Con razón no le cree.

#### Desafío
Decile a Windows cuánto mide el molde.

#### Pasos
1. Ejecutá y leé el error.
2. Buscá `clase   WNDCLASSEX 0, 0, WndProc`.
3. Cambiá **el primer** 0 por `sizeof.WNDCLASSEX`.
4. Ejecutá. Cerrá la ventana con la X para que se compruebe.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        test    eax, eax
        jz      .sin_molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
.sin_molde:
        invoke  GetLastError
        invoke  printf, f_mal, rax
        invoke  exit, 1
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.destruir:
        invoke  printf, t_bien
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX 0, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
t_bien  db 'El molde sirve. Ventana abierta y cerrada.', 10, 0
f_mal   db 'El molde no se registro: error %d', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Salida esperada
```
El molde sirve. Ventana abierta y cerrada.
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        test    eax, eax
        jz      .sin_molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
.sin_molde:
        invoke  GetLastError
        invoke  printf, f_mal, rax
        invoke  exit, 1
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.destruir:
        invoke  printf, t_bien
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
t_bien  db 'El molde sirve. Ventana abierta y cerrada.', 10, 0
f_mal   db 'El molde no se registro: error %d', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
Una bocanada de aire tibio entra por la ventana nueva. La escarcha retrocede un palmo. El gólem mueve los dedos del pie. Los dos.

#### Imagen
- Supernova abre de golpe una ventana luminosa en un salón de hielo; entra viento cálido; la escarcha retrocede de las rodillas del gólem.

### Micro-misión R03-N12-P2 · Lo de siempre

```meta
lugar: El salón del trono
personajes: Supernova, Gheco
criatura: golem
carta: DefWindowProcA | lo que no atendés, se lo pasás: abrir, mover, cerrar
recompensa: xp 25, oro 25
```

#### Escena
—¿Y los demás mensajes? —pregunta Nova. —No eran para mí —dice el gólem—. Los… tiré. —¿**Todos**?

#### Gheco sugiere
A una ventana le llegan decenas de mensajes que vos no pediste: crearse, mostrarse, tener foco, pintarse el borde. Alguien los tiene que contestar.

Este `WndProc` contesta 0 a todo lo que no conoce. Con eso, la ventana **ni siquiera nace**: uno de los primeros mensajes pregunta «¿seguimos?», y 0 es «no».

Los que no te interesan van a `DefWindowProcA`, con los mismos cuatro datos.

#### Desafío
Pasale a Windows lo que no atendés.

#### Pasos
1. Ejecutá y leé.
2. Buscá `xor     eax, eax`, justo antes del primer `ret` de `WndProc`.
3. Cambialo por `invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]`.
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_LBUTTONDOWN
        je      .clic
        cmp     edx, WM_DESTROY
        je      .destruir
        xor     eax, eax
        ret

.clic:
        invoke  printf, t_clic
        xor     eax, eax
        ret

.destruir:
        invoke  printf, t_adios
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
t_clic  db 'Este si era mio.', 10, 0
t_adios db 'Y los demas, a quien corresponde.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Entrada
```
clic 80 50
cerrar
```

#### Salida esperada
```
Este si era mio.
Y los demas, a quien corresponde.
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_LBUTTONDOWN
        je      .clic
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.clic:
        invoke  printf, t_clic
        xor     eax, eax
        ret

.destruir:
        invoke  printf, t_adios
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
t_clic  db 'Este si era mio.', 10, 0
t_adios db 'Y los demas, a quien corresponde.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
Montones de papelitos salen del piso y vuelan a un buzón que dice «lo de siempre». El gólem respira hondo: no tenía que contestar todo él.

#### Imagen
- Cientos de papelitos luminosos vuelan del piso helado a un buzón enorme; el gólem suspira aliviado; Gheco surfea arriba de uno.

### Micro-misión R03-N12-P3 · La pregunta que da menos uno

```meta
lugar: El salón del trono
personajes: Supernova, Sinapsis
criatura: golem
carta: GetMessageA, 0 | de todas las ventanas. Si pedís los de una que ya no está, da -1 para siempre
recompensa: xp 25, oro 25
```

#### Escena
La ventana se cierra… y el programa gira. Gira y gira. El gólem se marea de solo mirarlo.

#### Gheco sugiere
El bucle pide los mensajes de `[ventana]`. Mientras existe, anda perfecto. Cuando se destruye, `GetMessageA` contesta **-1**: «¿de cuál?». El bucle solo reconoce el 0, así que sigue preguntando.

El segundo dato tiene que ser `0`: los mensajes de todas. Y, por las dudas, si da negativo (`js`), también a `.fin`.

#### Desafío
Hacé que el bucle termine.

#### Pasos
1. Ejecutá y leé.
2. En `GetMessageA`, cambiá `[ventana]` por `0`.
3. Debajo de `jz      .fin`, agregá `js      .fin`: salta si el resultado es negativo.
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, [ventana], 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  printf, t_fin
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
t_fin   db 'Cerrada y terminada.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Entrada
```
cerrar
```

#### Salida esperada
```
Cerrada y terminada.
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        js      .fin
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  printf, t_fin
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
t_fin   db 'Cerrada y terminada.', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
El giro para. El gólem se apoya en el mostrador y suelta un vapor largo, como una locomotora que se va deteniendo. La escarcha está por los tobillos.

#### Imagen
- Un remolino de flechas circulares se detiene; el gólem, mareado, apoya las manos en el mostrador y suelta vapor; Supernova lo sostiene.

### Micro-misión R03-N12-P4 · Contar copos sin congelarse

```meta
lugar: El salón del trono
personajes: Supernova, Sinapsis
criatura: golem
carta: en pedacitos | WndProc hace un poco y vuelve; el temporizador trae el próximo pedacito
recompensa: xp 25, oro 25
```

#### Escena
—Mostrame cómo contabas —dice Nova.

El gólem empieza. Uno. Dos. Alguien le toca el hombro y no se entera. Tres. La escarcha le salta a la cintura. —¡Pará! ¡**Volvé a la cola**!

#### Gheco sugiere
El clic entra a un bucle con `Sleep` y no vuelve hasta terminar. El segundo clic espera en la cola.

En vez de un bucle, un **temporizador**:
1. El clic lo enciende (`SetTimer`, cada 300) y **vuelve**.
2. Cada `WM_TIMER` cuenta **un** copo y vuelve.
3. Al llegar a 4, se apaga con `KillTimer`.

La parte de `.copo` ya está escrita abajo, pero nadie la llama.

#### Desafío
Contá los copos de a uno, atendiendo en el medio.

#### Pasos
1. Ejecutá: «te escucho» sale al final de todo.
2. Arriba, en las comparaciones de `WndProc`, agregá `cmp     edx, WM_TIMER` y `je      .copo`.
3. En `.clic`, borrá desde `.contar:` hasta `jl      .contar`.
4. En su lugar: `invoke  SetTimer, [hwnd], 1, 300, 0`.
5. Ejecutá: contesta en el medio.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_LBUTTONDOWN
        je      .clic
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.clic:
        cmp     [empezo], 1
        je      .otra_vez
        mov     [empezo], 1
        invoke  printf, t_empiezo
.contar:
        inc     [copos]
        invoke  printf, f_copo, [copos]
        invoke  Sleep, 300                      ; un copo lleva su tiempo
        cmp     [copos], 4
        jl      .contar
        xor     eax, eax
        ret
.otra_vez:
        invoke  printf, t_si
        xor     eax, eax
        ret

.copo:
        inc     [copos]                         ; un pedacito
        invoke  printf, f_copo, [copos]
        cmp     [copos], 4
        jl      .sigue
        invoke  KillTimer, [hwnd], 1            ; ya estan todos
.sigue:
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
empezo    db 0
copos     dq 0
t_empiezo db 'Cuento copos.', 10, 0
f_copo    db 'copo %lld', 10, 0
t_si      db 'Si, te escucho!', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Entrada
```
clic 60 50
esperar 540
clic 60 50
esperar 1500
cerrar
```

#### Salida esperada
```
Cuento copos.
copo 1
copo 2
Si, te escucho!
copo 3
copo 4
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
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_LBUTTONDOWN
        je      .clic
        cmp     edx, WM_TIMER
        je      .copo
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.clic:
        cmp     [empezo], 1
        je      .otra_vez
        mov     [empezo], 1
        invoke  printf, t_empiezo
        invoke  SetTimer, [hwnd], 1, 300, 0
        xor     eax, eax
        ret
.otra_vez:
        invoke  printf, t_si
        xor     eax, eax
        ret

.copo:
        inc     [copos]                         ; un pedacito
        invoke  printf, f_copo, [copos]
        cmp     [copos], 4
        jl      .sigue
        invoke  KillTimer, [hwnd], 1            ; ya estan todos
.sigue:
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
empezo    db 0
copos     dq 0
t_empiezo db 'Cuento copos.', 10, 0
f_copo    db 'copo %lld', 10, 0
t_si      db 'Si, te escucho!', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
—Uno —dice el gólem. Levanta la cabeza. —¿Sí? ¿Qué necesita? —Atiende. Baja la cabeza—. Dos. Se queda duro. No de frío: de sorpresa. —Se puede… hacer las dos cosas.

#### Imagen
- El gólem cuenta copos de nieve con una mano y con la otra atiende a una lucecita en el mostrador, sorprendido de sí mismo.

### Micro-misión R03-N12-P5 · El que dice que sí y no se va

```meta
lugar: La orilla de Linux del ventanal
personajes: Supernova, Gheco
criatura: golem
carta: reconocer y salir | atender el ClientMessage no alcanza: hay que dejar el bucle
recompensa: xp 25, oro 25
```

#### Escena
El gigante del lápiz pide ayuda. Tiene una ventana educadísima: le pedís que se cierre, dice que sí, que ya va… y ahí se queda.

#### Gheco sugiere
Reconoce el pedido y lo anuncia. Pero después hay un `jmp     .bucle`: vuelve a esperar eventos, como si nada.

Para irse hay que **no volver** al bucle: seguir de largo a `XDestroyWindow` y `XCloseDisplay`.

#### Desafío
Hacé que se vaya de verdad.

#### Pasos
1. Ejecutá: la persona lo pide tres veces.
2. Buscá el `printf` de `t_si`.
3. Borrá el `jmp     .bucle` que tiene debajo.
4. Ejecutá.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lX11 -o %e
format ELF64

public main
extrn XOpenDisplay
extrn XDefaultRootWindow
extrn XCreateSimpleWindow
extrn XStoreName
extrn XSelectInput
extrn XInternAtom
extrn XSetWMProtocols
extrn XMapWindow
extrn XNextEvent
extrn XDestroyWindow
extrn XCloseDisplay
extrn printf

; los numeros de X11/X.h
ClientMessage   = 33
ExposureMask    = 1 shl 15

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13

        xor     edi, edi
        call    XOpenDisplay            ; conectarse con el servidor X
        mov     rbx, rax                ; RBX = la conexion
        mov     rdi, rbx
        call    XDefaultRootWindow      ; el escritorio: la madre de la ventana
        sub     rsp, 8                  ; relleno
        push    0FFFFFFh                ; 9no: el fondo
        push    0                       ; 8vo: el borde
        push    1                       ; 7mo: cuanto mide el borde
        mov     rdi, rbx
        mov     rsi, rax
        xor     edx, edx                ; x, y
        xor     ecx, ecx
        mov     r8d, 360                ; ancho y alto
        mov     r9d, 160
        call    XCreateSimpleWindow
        add     rsp, 32
        mov     r12, rax                ; R12 = la ventana

        mov     rdi, rbx
        mov     rsi, r12
        lea     rdx, [titulo]
        call    XStoreName
        mov     rdi, rbx                ; que eventos queremos
        mov     rsi, r12
        mov     edx, ExposureMask
        call    XSelectInput
        mov     rdi, rbx                ; que la X nos avise
        lea     rsi, [t_cerrar]
        xor     edx, edx
        call    XInternAtom
        mov     [cerrar], rax
        mov     rdi, rbx
        mov     rsi, r12
        lea     rdx, [cerrar]
        mov     ecx, 1
        call    XSetWMProtocols
        mov     rdi, rbx
        mov     rsi, r12
        call    XMapWindow              ; y que se vea

.bucle:
        mov     rdi, rbx
        lea     rsi, [evento]
        call    XNextEvent              ; esperar un evento
        mov     eax, dword [evento]     ; su tipo
        cmp     eax, ClientMessage
        jne     .bucle
        mov     rax, qword [evento + 56]
        cmp     rax, [cerrar]
        jne     .bucle
        lea     rdi, [t_si]
        xor     eax, eax
        call    printf
        jmp     .bucle
        mov     rdi, rbx
        mov     rsi, r12
        call    XDestroyWindow
        mov     rdi, rbx
        call    XCloseDisplay
        xor     eax, eax
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
align 8
cerrar   dq 0
evento   rb 192                         ; un evento de X ocupa 192 bytes
titulo   db 'Nova', 0
t_cerrar db 'WM_DELETE_WINDOW', 0
t_si     db 'Si, si, ya me voy.', 10, 0

section '.note.GNU-stack'
```

#### Entrada
```
cerrar
```

#### Salida esperada
```
Si, si, ya me voy.
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lX11 -o %e
format ELF64

public main
extrn XOpenDisplay
extrn XDefaultRootWindow
extrn XCreateSimpleWindow
extrn XStoreName
extrn XSelectInput
extrn XInternAtom
extrn XSetWMProtocols
extrn XMapWindow
extrn XNextEvent
extrn XDestroyWindow
extrn XCloseDisplay
extrn printf

; los numeros de X11/X.h
ClientMessage   = 33
ExposureMask    = 1 shl 15

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13

        xor     edi, edi
        call    XOpenDisplay            ; conectarse con el servidor X
        mov     rbx, rax                ; RBX = la conexion
        mov     rdi, rbx
        call    XDefaultRootWindow      ; el escritorio: la madre de la ventana
        sub     rsp, 8                  ; relleno
        push    0FFFFFFh                ; 9no: el fondo
        push    0                       ; 8vo: el borde
        push    1                       ; 7mo: cuanto mide el borde
        mov     rdi, rbx
        mov     rsi, rax
        xor     edx, edx                ; x, y
        xor     ecx, ecx
        mov     r8d, 360                ; ancho y alto
        mov     r9d, 160
        call    XCreateSimpleWindow
        add     rsp, 32
        mov     r12, rax                ; R12 = la ventana

        mov     rdi, rbx
        mov     rsi, r12
        lea     rdx, [titulo]
        call    XStoreName
        mov     rdi, rbx                ; que eventos queremos
        mov     rsi, r12
        mov     edx, ExposureMask
        call    XSelectInput
        mov     rdi, rbx                ; que la X nos avise
        lea     rsi, [t_cerrar]
        xor     edx, edx
        call    XInternAtom
        mov     [cerrar], rax
        mov     rdi, rbx
        mov     rsi, r12
        lea     rdx, [cerrar]
        mov     ecx, 1
        call    XSetWMProtocols
        mov     rdi, rbx
        mov     rsi, r12
        call    XMapWindow              ; y que se vea

.bucle:
        mov     rdi, rbx
        lea     rsi, [evento]
        call    XNextEvent              ; esperar un evento
        mov     eax, dword [evento]     ; su tipo
        cmp     eax, ClientMessage
        jne     .bucle
        mov     rax, qword [evento + 56]
        cmp     rax, [cerrar]
        jne     .bucle
        lea     rdi, [t_si]
        xor     eax, eax
        call    printf
        mov     rdi, rbx
        mov     rsi, r12
        call    XDestroyWindow
        mov     rdi, rbx
        call    XCloseDisplay
        xor     eax, eax
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
align 8
cerrar   dq 0
evento   rb 192                         ; un evento de X ocupa 192 bytes
titulo   db 'Nova', 0
t_cerrar db 'WM_DELETE_WINDOW', 0
t_si     db 'Si, si, ya me voy.', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Se va. El gigante guarda el lápiz detrás de la oreja. —Yo también a veces digo «ya va» —dice el gólem. —Todos —dice Nova.

#### Imagen
- Una ventana educada con sombrerito saluda y al fin se marcha; el gigante de luz se pone el lápiz detrás de la oreja; el gólem sonríe apenas.

### Micro-misión R03-N12-P6 · Siguiente, por favor

```meta
lugar: El salón del trono
personajes: Supernova, Sinapsis, Gheco
criatura: golem
carta: todo junto | la ventana atiende, la chispa trabaja, la tubería trae la respuesta
recompensa: xp 40, oro 40
item: Campanita del Mostrador
```

#### Escena
La escarcha está en los pies. Falta un solo pedido, el primero, el de hace un siglo: «contame los copos de nieve».

El gólem mira a Nova. Nova mira a la chispa más chiquita. La chispa ya está en puntas de pie, lista.

#### Gheco sugiere
La ventana tiene un cartel y un botón. Al tocarlo, `preguntar` lanza a la chispa con una tubería, lee lo que dice y lo deja en `respuesta`.

Faltan cuatro cosas, y todas las hiciste ya:
- el aviso de un control;
- dónde escribe la chispa;
- soltar tu punta de la tubería, o se esperan para siempre;
- mostrar la respuesta **en el cartel**.

#### Desafío
Hacé que el gólem atienda el primer pedido de la fila.

#### Pasos
1. `cmp     edx, ___`, antes de `je      .aviso` → `WM_COMMAND`.
2. `mov     [arranque.hStdOutput], ___` → `rax`.
3. `invoke  CloseHandle, ___`, la copia nuestra → `[escribir]`.
4. `invoke  SetWindowTextA, ___, respuesta` → `[cartel]`.
5. Ejecutá.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

INFINITE = 0FFFFFFFFh

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_CREATE
        je      .crear
        cmp     edx, ___
        je      .aviso
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.crear:
        invoke  CreateWindowExA, 0, c_texto, t_hola, WS_CHILD + WS_VISIBLE, \
                20, 20, 300, 20, [hwnd], 102, [clase.hInstance], 0
        mov     [cartel], rax
        invoke  CreateWindowExA, 0, c_boton, t_boton, WS_CHILD + WS_VISIBLE, \
                20, 60, 120, 28, [hwnd], 1, [clase.hInstance], 0
        xor     eax, eax
        ret

.aviso:
        movzx   esi, word [wparam]
        cmp     esi, 1
        jne     .nada
        call    preguntar                       ; se lo manda a una chispa
        test    eax, eax
        jz      .nada
        invoke  SetWindowTextA, ___, respuesta
        invoke  printf, f_cartel, respuesta
.nada:
        xor     eax, eax
        ret

.destruir:
        invoke  printf, t_paz
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

; preguntar: lanza a la chispa y deja lo que dijo en "respuesta". Devuelve 0 si no salio.
proc preguntar uses rsi
        invoke  CreatePipe, leer, escribir, seguridad, 0
        mov     [arranque.cb], sizeof.STARTUPINFO
        mov     [arranque.dwFlags], STARTF_USESTDHANDLES
        mov     rax, [escribir]
        mov     [arranque.hStdOutput], ___
        invoke  CreateProcessA, 0, linea, 0, 0, TRUE, 0, 0, 0, arranque, proceso
        mov     esi, eax                        ; salio?
        invoke  CloseHandle, ___         ; nuestra copia
        test    esi, esi
        jz      .volver
        invoke  ReadFile, [leer], respuesta, 127, leidos, 0
        mov     eax, [leidos]
        lea     r10, [respuesta]
        mov     byte [r10 + rax], 0             ; cerrar el texto
        invoke  WaitForSingleObject, [proceso.hProcess], INFINITE
        invoke  CloseHandle, [proceso.hThread]
        invoke  CloseHandle, [proceso.hProcess]
.volver:
        invoke  CloseHandle, [leer]
        mov     eax, esi
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
cartel    dq 0
c_texto   db 'STATIC', 0
c_boton   db 'BUTTON', 0
t_hola    db 'Que necesita?', 0
t_boton   db 'Contar copos', 0
f_cartel  db 'El cartel dice: %s', 10, 0
t_paz     db 'La fila esta vacia.', 10, 0
linea     db 'aprendiz.exe 100', 0
align 8
seguridad dd 24, 0                      ; su tamano, y relleno
          dq 0
          dd TRUE, 0                    ; las puntas se pueden heredar
leer      dq 0
escribir  dq 0
leidos    dd 0
arranque  STARTUPINFO
proceso   PROCESS_INFORMATION
respuesta rb 128

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Archivos
aprendiz.asm
```asm
; programa: aprendiz.exe
; Recibe N y contesta cuantos copos hay en una montania de N pisos: 1 + 2 + ... + N
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  __getmainargs, argc, argv, entorno, 0, info     ; corta la linea en palabras
        cmp     [argc], 2
        jne     .uso
        mov     rax, [argv]
        invoke  atoi, qword [rax + 8]
        mov     esi, eax                ; N
        xor     ebx, ebx
.sumar:
        add     ebx, eax
        dec     eax
        jg      .sumar
        invoke  printf, f_da, rsi, rbx
        invoke  exit, 0
.uso:
        invoke  printf, t_uso
        invoke  exit, 2
        endf

section '.data' data readable writeable
argc    dd 0
info    dd 0
argv    dq 0
entorno dq 0
f_da    db 'En %d pisos hay %d copos', 0
t_uso   db 'cuantos pisos?', 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, __getmainargs, '__getmainargs', atoi, 'atoi', \
                printf, 'printf', exit, 'exit'
```

#### Entrada
```
clic Contar copos
cerrar
```

#### Salida esperada
```
El cartel dice: En 100 pisos hay 5050 copos
La fila esta vacia.
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

INFINITE = 0FFFFFFFFh

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase         ; el molde
        invoke  CreateWindowExA, 0, molde, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 360, 160, 0, 0, [clase.hInstance], 0
        mov     [ventana], rax

.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0   ; esperar un mensaje
        test    eax, eax
        jz      .fin                            ; 0: se termino
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje       ; y que lo atienda WndProc
        jmp     .bucle
.fin:
        invoke  exit, 0
        endf

proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_CREATE
        je      .crear
        cmp     edx, WM_COMMAND
        je      .aviso
        cmp     edx, WM_DESTROY
        je      .destruir
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.crear:
        invoke  CreateWindowExA, 0, c_texto, t_hola, WS_CHILD + WS_VISIBLE, \
                20, 20, 300, 20, [hwnd], 102, [clase.hInstance], 0
        mov     [cartel], rax
        invoke  CreateWindowExA, 0, c_boton, t_boton, WS_CHILD + WS_VISIBLE, \
                20, 60, 120, 28, [hwnd], 1, [clase.hInstance], 0
        xor     eax, eax
        ret

.aviso:
        movzx   esi, word [wparam]
        cmp     esi, 1
        jne     .nada
        call    preguntar                       ; se lo manda a una chispa
        test    eax, eax
        jz      .nada
        invoke  SetWindowTextA, [cartel], respuesta
        invoke  printf, f_cartel, respuesta
.nada:
        xor     eax, eax
        ret

.destruir:
        invoke  printf, t_paz
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

; preguntar: lanza a la chispa y deja lo que dijo en "respuesta". Devuelve 0 si no salio.
proc preguntar uses rsi
        invoke  CreatePipe, leer, escribir, seguridad, 0
        mov     [arranque.cb], sizeof.STARTUPINFO
        mov     [arranque.dwFlags], STARTF_USESTDHANDLES
        mov     rax, [escribir]
        mov     [arranque.hStdOutput], rax
        invoke  CreateProcessA, 0, linea, 0, 0, TRUE, 0, 0, 0, arranque, proceso
        mov     esi, eax                        ; salio?
        invoke  CloseHandle, [escribir]         ; nuestra copia
        test    esi, esi
        jz      .volver
        invoke  ReadFile, [leer], respuesta, 127, leidos, 0
        mov     eax, [leidos]
        lea     r10, [respuesta]
        mov     byte [r10 + rax], 0             ; cerrar el texto
        invoke  WaitForSingleObject, [proceso.hProcess], INFINITE
        invoke  CloseHandle, [proceso.hThread]
        invoke  CloseHandle, [proceso.hProcess]
.volver:
        invoke  CloseHandle, [leer]
        mov     eax, esi
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_WINDOW + 1, 0, molde, 0
mensaje MSG
ventana dq 0
molde   db 'NovaVentana', 0
titulo  db 'Nova', 0
cartel    dq 0
c_texto   db 'STATIC', 0
c_boton   db 'BUTTON', 0
t_hola    db 'Que necesita?', 0
t_boton   db 'Contar copos', 0
f_cartel  db 'El cartel dice: %s', 10, 0
t_paz     db 'La fila esta vacia.', 10, 0
linea     db 'aprendiz.exe 100', 0
align 8
seguridad dd 24, 0                      ; su tamano, y relleno
          dq 0
          dd TRUE, 0                    ; las puntas se pueden heredar
leer      dq 0
escribir  dq 0
leidos    dd 0
arranque  STARTUPINFO
proceso   PROCESS_INFORMATION
respuesta rb 128

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
include 'api/kernel32.inc'
include 'api/user32.inc'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
El cartel se enciende: **En 100 pisos hay 5050 copos**.

La primera luz de la fila lee la respuesta. Da un saltito. Y se va, feliz, con un siglo de demora.

El último pedazo de hielo se suelta y cae con un ruido de campanas. Debajo no hay un monstruo: hay un gólem de piedra tibia, con musgo en los hombros y una sonrisa tímida. Se acomoda detrás del mostrador. A cada lado, una hilera de chispas.

—**Siguiente, por favor** —dice. Y la fila, por fin, avanza.

Pasan las luces, de a una. Azules, doradas, rojas. Nova las mira pasar. Y entonces frunce el ceño.

Una no brilla. Es una **sombra** con forma de luz. Avanza con la fila, en su lugar, sin apuro. Cuando pasa frente al mostrador, el gólem la atiende como a todas, y no nota nada. Pero la luz que venía atrás sale… distinta.

—¿Viste eso? —susurra Nova.

—Lo vi —dice Sinapsis, muy quieta—. Se metió **en el medio**.

#### Imagen
- Un gólem de piedra tibia con musgo en los hombros, ya sin hielo, atiende sonriente detrás de un mostrador de vidrio con una hilera de chispas a cada lado; una fila de luces de colores avanza.
- El cartel luminoso con «5050»; una lucecita salta de alegría; pedazos de hielo caen como campanas.
- Entre las luces de la fila, una sombra oscura con forma de luz pasa inadvertida; Supernova y Sinapsis la miran, serias.

## R03-N13 · El Espectro Intruso: cambiar una función por otra (IAT, GOT y `LD_PRELOAD`)

```meta
tipo: tema
criatura: espectro
padre: R03-N12
precio: 0
temas: seg.ganchos
usa: maq.ejecutables, maq.bibliotecas, maq.convenciones, prog.funciones, maq.direcciones
```

### Crónica

Nova escribe `puts("todo en orden")` y en la pantalla aparece **`[espectro] todo en orden`**.

Revisa el código. El `call` sigue ahí, igual que siempre. Nadie lo tocó.

—No cambió la llamada —dice Sinapsis—. Cambió **la libreta de direcciones**. Tu programa no sabe dónde vive `puts`: lo anota en un casillero cuando arranca, y después llama a lo que diga el casillero. El que escribe en ese casillero decide a quién llamás.

Del fondo del salón, entre estanterías de casilleros numerados, algo sin cara los mira. No camina: está, y después está en otro lado.

—Es el Espectro Intruso —dice Nova—. Vamos a aprender a hacer lo que hace. Y, sobre todo, a **darnos cuenta** cuando nos lo hacen a nosotros.

> **Laboratorio cerrado.** Todo esto se hace **sobre programas propios**. Es lo que usan los depuradores, los perfiladores, los *mods* de los juegos, los antivirus… y también el malware. Saber cómo funciona es saber cómo se detecta. No se usa contra programas ajenos.

### Objetivos

Interceptar una función de biblioteca **dentro del propio proceso** cambiando su casillero en la tabla de importaciones: la **IAT** en Windows y la **GOT** en Linux. Buscar el casillero **por nombre**, llamar a la original desde la falsa, y armar un **vigía** que descubra el gancho preguntando dónde vive la función. En Linux, además, meterse **desde afuera** con `LD_PRELOAD`.

### Antes de empezar

- Las cabeceras MZ/PE y ELF, y qué hace el cargador con la IAT (Windows) y la PLT/GOT (Linux): los nodos de bibliotecas (N01–N07).
- `call qword [algo]`: llamar a una dirección guardada en memoria.
- Armar una `.so` en asm (`gcc -shared`).

### Explicación

#### El casillero: por qué se puede
Cuando tu programa hace `call [puts]` (Windows) o `call puts` (Linux), **no salta a `puts`**: salta a lo que dice un **casillero** de 8 bytes que el cargador llenó con la dirección de `puts` dentro de `msvcrt.dll` o de la libc.
```
  tu código                  la tabla de importaciones           la biblioteca
  call [puts]  ───────────>  casillero de puts: 0x7ff...  ─────>  puts (msvcrt.dll / libc)

  después del gancho:
  call [puts]  ───────────>  casillero de puts: espectro_puts ─>  espectro_puts (en tu programa)
                                                                     │ hace lo suyo
                                                                     └──> call [puts_original] ──> puts
```
Para interceptar alcanza con **4 pasos**: encontrar el casillero, pedir permiso para escribir ahí, **guardar** lo que tenía (para llamar a la original y para devolverlo después) y escribir la dirección de la función falsa. El código que llama **no cambia nada**: por eso funciona con cualquier programa.

#### La función falsa
Recibe **lo mismo** que la original y devuelve **lo mismo**: el programa no nota nada.
```asm
espectro_puts:                          ; Windows: el texto llega en RCX (Linux: en RDI)
        push    rbx
        mov     rbx, rdi                ; guardar el dato: printf lo pisaria
        inc     dword [atrapadas]
        lea     rdi, [t_marca]
        xor     eax, eax
        call    printf                  ; lo del espectro: "[espectro] "
        mov     rdi, rbx
        call    qword [puts_original]   ; la de verdad, con el MISMO dato
        pop     rbx
        ret
```
Lo único raro es **cómo** llega el programa hasta ella.

#### Windows: el casillero vive en la IAT
`GetModuleHandleA(0)` da la base del programa; desde ahí, por las cabeceras PE, se llega al **directorio de importaciones**: un descriptor de 20 bytes por DLL (`+0` tabla de nombres, `+12` nombre de la DLL, `+16` la IAT). Las dos tablas van en paralelo: en la misma posición que el nombre `"puts"` está su casillero. La IAT es **de solo lectura**: `VirtualProtect(dir, 8, PAGE_READWRITE, &viejo)` la hace escribible, y otro `VirtualProtect` la deja como estaba.

#### Linux: el casillero vive en la GOT
La información está en la **sección dinámica** (`_DYNAMIC`): `DT_JMPREL` apunta a las reubicaciones (una de 24 bytes por función: `+0` = la dirección del casillero, `+12` = el número de símbolo), `DT_SYMTAB` a los símbolos y `DT_STRTAB` a los nombres. El permiso se pide con `mprotect(pagina, 4096, PROT_READ or PROT_WRITE)` (páginas enteras: `and rdi, -4096`).

**El enlace perezoso (Linux).** El casillero **no** se llena al arrancar: la primera vez que llamás a `puts`, un pedacito de la PLT llama al cargador, que busca `puts`, **escribe el casillero** y recién ahí salta. Por eso el programa llama a `puts` **antes** de poner el gancho (si no, el "original" que guardás es el pedacito de la PLT, no `puts`).

#### El vigía: ¿dónde vive esta función?
La defensa: mirar **adónde apunta** el casillero y preguntarle al sistema **en qué módulo** está esa dirección. En Linux, `dladdr(dir, &info)` → `info.dli_fbase` (la base) y `info.dli_fname` (el nombre). En Windows, `GetModuleHandleExA(FROM_ADDRESS, dir, &modulo)` + `GetModuleFileNameA`. Si `puts` vive en `libc.so.6` / `msvcrt.dll`, limpio. Si vive en **el propio programa** o en **otra biblioteca**, alguien se metió. Así trabajan los antitrampas y los antivirus.

#### Desde afuera: `LD_PRELOAD` (solo Linux)
`LD_PRELOAD=./libespectro.so ./programa` le pide al cargador que cargue una biblioteca **antes que todas**. Si define una función `puts`, el cargador la encuentra primero. El `puts` del espectro busca la de verdad con `dlsym(RTLD_NEXT, "puts")`: "el siguiente `puts` después de mí". En Windows no hay `LD_PRELOAD`: para meterse desde afuera hay que **inyectar** (el nodo que viene).

### Referencias

- [`LD_PRELOAD`](https://man7.org/linux/man-pages/man8/ld.so.8.html) · cargar una biblioteca antes que las otras · el manual de Linux, en inglés
- [`dladdr`](https://man7.org/linux/man-pages/man3/dladdr.3.html) · de qué biblioteca es una dirección · el manual de Linux, en inglés
- [`VirtualProtect`](https://learn.microsoft.com/es-es/windows/win32/api/memoryapi/nf-memoryapi-virtualprotect) · cambiar los permisos de una página · Microsoft

### Micro-misión R03-N13-P1 · El casillero en la GOT

```meta
lugar: El salon de los casilleros (orilla de Linux)
personajes: Supernova, Sinapsis
criatura: espectro
carta: la GOT | el casillero de 8 bytes que el cargador llena con la direccion de puts
recompensa: xp 20, oro 20
```

#### Escena
Nova mira la estantería de casilleros. Cada uno tiene un nombre pintado y, adentro, un papelito con una dirección. —`call puts` no va a `puts` —dice Sinapsis—. Va a **leer este papelito** y salta a lo que diga.

#### Gheco sugiere
`buscar_casillero` recorre la sección dinámica (`_DYNAMIC`) buscando `DT_JMPREL`: las reubicaciones de la PLT, una de 24 bytes por función importada. En `+0` de cada una está **la dirección del casillero**; en `+12`, el número de símbolo (para sacar el nombre y compararlo).

El valor de `DT_JMPREL` en la tabla dinámica es **23**.

Palabras nuevas: `strcmp` compara dos textos y devuelve 0 si son iguales (lo que usa `buscar_casillero` para encontrar la función por su nombre). `cmove` (*conditional move*) copia un registro **solo si** la comparación anterior dio igual: así se guarda cada etiqueta de la sección dinámica sin un salto.

#### Desafío
Completá la etiqueta que busca las reubicaciones de la PLT.

#### Pasos
1. Ejecutá: el programa no encuentra el casillero (busca la etiqueta equivocada).
2. Buscá `cmp     rax, ___             ; DT_JMPREL` en `buscar_casillero`.
3. Cambiá `___` por `23`.
4. Ejecutá: ahora muestra la dirección del casillero de `puts`.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn puts
extrn strcmp
extrn _DYNAMIC

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     rdi, [t_hola]
        call    puts                    ; usamos puts: asi queda en la tabla de importaciones
        lea     rdi, [t_puts]
        call    buscar_casillero
        test    rax, rax
        jz      .no
        lea     rdi, [t_si]
        xor     eax, eax
        call    printf
        jmp     .listo
.no:
        lea     rdi, [t_no]
        xor     eax, eax
        call    printf
.listo:

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

; buscar_casillero(RDI = nombre): devuelve en RAX la direccion del casillero en la GOT, o 0.
buscar_casillero:
        push    r12
        push    r13
        push    r14
        push    r15
        push    rbx
        mov     r12, rdi
        lea     rsi, [_DYNAMIC]
        xor     ebx, ebx                ; RBX = tamano de JMPREL
        xor     r13d, r13d              ; R13 = JMPREL
.etiqueta:
        mov     rax, [rsi]
        mov     rdx, [rsi + 8]
        cmp     rax, 0                  ; DT_NULL: fin
        je      .recorrer
        cmp     rax, 2                  ; DT_PLTRELSZ
        cmove   rbx, rdx
        cmp     rax, 5                  ; DT_STRTAB
        cmove   r15, rdx
        cmp     rax, 6                  ; DT_SYMTAB
        cmove   r14, rdx
        cmp     rax, 99                 ; DT_JMPREL
        cmove   r13, rdx
        add     rsi, 16
        jmp     .etiqueta
.recorrer:
        add     rbx, r13                ; el final = comienzo + tamano
.reubicacion:
        cmp     r13, rbx
        jae     .no_hay
        mov     eax, [r13 + 12]         ; el numero de simbolo
        imul    rax, rax, 24
        mov     eax, [r14 + rax]        ; st_name
        lea     rsi, [r15 + rax]
        mov     rdi, r12
        call    strcmp
        test    eax, eax
        jz      .encontrado
        add     r13, 24
        jmp     .reubicacion
.encontrado:
        mov     rax, [r13]              ; r_offset: la direccion del casillero
        jmp     .fin
.no_hay:
        xor     eax, eax
.fin:
        pop     rbx
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        ret

section '.data' writeable
t_hola  db 'Nova busca el casillero de puts', 0
t_puts  db 'puts', 0
t_si    db 'Encontrado: puts tiene su casillero en la GOT.', 10, 0
t_no    db 'No lo encuentro: busco la etiqueta equivocada.', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Nova busca el casillero de puts
Encontrado: puts tiene su casillero en la GOT.
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn puts
extrn strcmp
extrn _DYNAMIC

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     rdi, [t_hola]
        call    puts                    ; usamos puts: asi queda en la tabla de importaciones
        lea     rdi, [t_puts]
        call    buscar_casillero
        test    rax, rax
        jz      .no
        lea     rdi, [t_si]
        xor     eax, eax
        call    printf
        jmp     .listo
.no:
        lea     rdi, [t_no]
        xor     eax, eax
        call    printf
.listo:

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

; buscar_casillero(RDI = nombre): devuelve en RAX la direccion del casillero en la GOT, o 0.
buscar_casillero:
        push    r12
        push    r13
        push    r14
        push    r15
        push    rbx
        mov     r12, rdi
        lea     rsi, [_DYNAMIC]
        xor     ebx, ebx                ; RBX = tamano de JMPREL
        xor     r13d, r13d              ; R13 = JMPREL
.etiqueta:
        mov     rax, [rsi]
        mov     rdx, [rsi + 8]
        cmp     rax, 0                  ; DT_NULL: fin
        je      .recorrer
        cmp     rax, 2                  ; DT_PLTRELSZ
        cmove   rbx, rdx
        cmp     rax, 5                  ; DT_STRTAB
        cmove   r15, rdx
        cmp     rax, 6                  ; DT_SYMTAB
        cmove   r14, rdx
        cmp     rax, 23                 ; DT_JMPREL
        cmove   r13, rdx
        add     rsi, 16
        jmp     .etiqueta
.recorrer:
        add     rbx, r13                ; el final = comienzo + tamano
.reubicacion:
        cmp     r13, rbx
        jae     .no_hay
        mov     eax, [r13 + 12]         ; el numero de simbolo
        imul    rax, rax, 24
        mov     eax, [r14 + rax]        ; st_name
        lea     rsi, [r15 + rax]
        mov     rdi, r12
        call    strcmp
        test    eax, eax
        jz      .encontrado
        add     r13, 24
        jmp     .reubicacion
.encontrado:
        mov     rax, [r13]              ; r_offset: la direccion del casillero
        jmp     .fin
.no_hay:
        xor     eax, eax
.fin:
        pop     rbx
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        ret

section '.data' writeable
t_hola  db 'Nova busca el casillero de puts', 0
t_puts  db 'puts', 0
t_si    db 'Encontrado: puts tiene su casillero en la GOT.', 10, 0
t_no    db 'No lo encuentro: busco la etiqueta equivocada.', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
—Ahí está —dice Nova, tocando un casillero—. No es `puts`. Es el **papelito** que dice dónde está `puts`. Si cambio el papelito, cambio a quién llama todo el programa.

#### Imagen
- Supernova frente a una estantería de casilleros numerados; uno, abierto, deja ver un papelito luminoso con una dirección.

### Micro-misión R03-N13-P2 · El gancho

```meta
lugar: El salon de los casilleros (orilla de Linux)
personajes: Supernova, Sinapsis
criatura: espectro
carta: mprotect | la GOT puede ser de solo lectura: hay que pedir permiso de escribir
recompensa: xp 20, oro 20
```

#### Escena
Nova encontró el casillero. Para escribir adentro, primero tiene que **abrirlo**: la estantería está cerrada con llave.

#### Gheco sugiere
Antes de escribir en el casillero hay que pedir permiso con `mprotect`, que trabaja con **páginas enteras** de 4096 bytes: `and rdi, -4096` borra los 12 bits de abajo para quedarse en el comienzo de la página.

Los permisos se suman: `PROT_READ or PROT_WRITE` es `1 or 2`.

Palabras nuevas (aparecen en el vigía, que vas a tocar en la próxima): `strrchr` busca la **última** aparición de un carácter en un texto (para quedarse con lo que sigue a la última barra); `strncmp` compara los **primeros N** caracteres de dos textos; `dladdr(dir, &info)` llena una ficha con **de qué biblioteca** es esa dirección.

#### Desafío
Pedí permiso de lectura **y** escritura para la página del casillero.

#### Pasos
1. Ejecutá: al escribir el gancho sin permiso, el programa se cae (página de solo lectura).
2. Buscá `mov     edx, 1                  ; PROT_READ...` antes de `mprotect`.
3. Cambialo por `mov     edx, 1 or 2             ; PROT_READ or PROT_WRITE`.
4. Ejecutá: ahora el gancho entra y aparece `[espectro]`.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn puts
extrn strcmp
extrn strrchr
extrn strncmp
extrn dladdr
extrn mprotect
extrn _DYNAMIC

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     rdi, [main]             ; [0] la base del propio programa: la dice dladdr
        lea     rsi, [info]
        call    dladdr
        mov     rax, [info + 8]
        mov     [base_propia], rax
        lea     rdi, [t_titulo]
        xor     eax, eax
        call    printf
        lea     rdi, [t_fase1]          ; [1] sin gancho
        xor     eax, eax
        call    printf
        lea     rdi, [t_orden]
        call    puts
        call    vigilar
        lea     rdi, [t_puts]           ; [2] buscar y cambiar el casillero
        call    buscar_casillero
        mov     r12, rax
        mov     rdi, r12                ; pedir permiso: paginas enteras
        and     rdi, -4096
        mov     esi, 4096
        mov     edx, 1                  ; PROT_READ (falta escribir)
        call    mprotect
        mov     rax, [r12]              ; guardar el original
        mov     [puts_original], rax
        lea     rax, [espectro_puts]
        mov     [r12], rax              ; EL GANCHO
        lea     rdi, [t_fase2]
        xor     eax, eax
        call    printf
        lea     rdi, [t_orden]
        call    puts                    ; este call no cambio... pero el casillero si
        lea     rdi, [t_sigo]
        call    puts
        call    vigilar
        mov     rax, [puts_original]    ; [3] devolver el casillero
        mov     [r12], rax
        lea     rdi, [t_fase3]
        xor     eax, eax
        call    printf
        lea     rdi, [t_orden]
        call    puts
        call    vigilar
        lea     rdi, [f_atrapadas]
        mov     esi, [atrapadas]
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

; buscar_casillero(RDI = nombre): devuelve en RAX la direccion del casillero en la GOT, o 0.
buscar_casillero:
        push    r12
        push    r13
        push    r14
        push    r15
        push    rbx
        mov     r12, rdi
        lea     rsi, [_DYNAMIC]
        xor     ebx, ebx                ; RBX = tamano de JMPREL
        xor     r13d, r13d              ; R13 = JMPREL
.etiqueta:
        mov     rax, [rsi]
        mov     rdx, [rsi + 8]
        cmp     rax, 0                  ; DT_NULL: fin
        je      .recorrer
        cmp     rax, 2                  ; DT_PLTRELSZ
        cmove   rbx, rdx
        cmp     rax, 5                  ; DT_STRTAB
        cmove   r15, rdx
        cmp     rax, 6                  ; DT_SYMTAB
        cmove   r14, rdx
        cmp     rax, 23                 ; DT_JMPREL
        cmove   r13, rdx
        add     rsi, 16
        jmp     .etiqueta
.recorrer:
        add     rbx, r13                ; el final = comienzo + tamano
.reubicacion:
        cmp     r13, rbx
        jae     .no_hay
        mov     eax, [r13 + 12]         ; el numero de simbolo
        imul    rax, rax, 24
        mov     eax, [r14 + rax]        ; st_name
        lea     rsi, [r15 + rax]
        mov     rdi, r12
        call    strcmp
        test    eax, eax
        jz      .encontrado
        add     r13, 24
        jmp     .reubicacion
.encontrado:
        mov     rax, [r13]              ; r_offset: la direccion del casillero
        jmp     .fin
.no_hay:
        xor     eax, eax
.fin:
        pop     rbx
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        ret

; espectro_puts: la falsa. RDI = el texto. Llama a la original con el MISMO dato.
espectro_puts:
        push    rbx
        mov     rbx, rdi
        inc     dword [atrapadas]
        lea     rdi, [t_marca]
        xor     eax, eax
        call    printf
        mov     rdi, rbx
        call    qword [puts_original]   ; NO "call puts": volveria a caer aca
        pop     rbx
        ret

; vigilar: mira a quien apunta el casillero de puts y en que biblioteca vive.
vigilar:
        push    rbx
        lea     rdi, [t_puts]
        call    buscar_casillero
        mov     rdi, [rax]              ; a donde apunta el casillero
        lea     rsi, [info]
        call    dladdr                  ; info.dli_fname / info.dli_fbase
        mov     rbx, [info + 0]         ; dli_fname: el nombre del archivo
        mov     rax, [info + 8]         ; dli_fbase: la base
        cmp     rax, [base_propia]
        je      .propio
        mov     rdi, rbx                ; quedarse con lo que sigue a la ultima '/'
        mov     esi, '/'
        call    strrchr
        test    rax, rax
        jz      .nombre
        lea     rbx, [rax + 1]
.nombre:
        mov     rdi, rbx
        lea     rsi, [t_libc]
        mov     edx, 7
        call    strncmp
        lea     rdx, [t_limpio]
        test    eax, eax
        jz      .anotar
        lea     rdx, [t_gancho]
        jmp     .anotar
.propio:
        lea     rbx, [t_propio]
        lea     rdx, [t_gancho]
.anotar:
        lea     rdi, [f_vigia]
        mov     rsi, rbx
        xor     eax, eax
        call    printf
        pop     rbx
        ret

section '.data' writeable
t_titulo    db '== Nova y el Espectro (la GOT) ==', 10, 0
t_fase1     db 10, '[1] Sin gancho', 10, 0
t_fase2     db 10, '[2] El espectro cambio el casillero de puts', 10, 0
t_fase3     db 10, '[3] Nova devuelve el casillero', 10, 0
t_orden     db 'Nova: todo en orden', 0
t_sigo      db 'Nova: sigo trabajando', 0
t_marca     db '[espectro] ', 0
t_puts      db 'puts', 0
t_libc      db 'libc.so', 0
t_propio    db 'el propio programa', 0
t_limpio    db 'limpio', 0
t_gancho    db 'GANCHO!', 0
f_vigia     db '  vigia: puts vive en %s -> %s', 10, 0
f_atrapadas db 10, 'El espectro atrapo %d llamadas', 10, 0
puts_original dq 0
atrapadas   dd 0
base_propia dq 0
info:       rq 4

section '.note.GNU-stack'
```

#### Salida esperada
```
== Nova y el Espectro (la GOT) ==

[1] Sin gancho
Nova: todo en orden
  vigia: puts vive en libc.so.6 -> limpio

[2] El espectro cambio el casillero de puts
[espectro] Nova: todo en orden
[espectro] Nova: sigo trabajando
  vigia: puts vive en el propio programa -> GANCHO!

[3] Nova devuelve el casillero
Nova: todo en orden
  vigia: puts vive en libc.so.6 -> limpio

El espectro atrapo 2 llamadas
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn puts
extrn strcmp
extrn strrchr
extrn strncmp
extrn dladdr
extrn mprotect
extrn _DYNAMIC

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     rdi, [main]             ; [0] la base del propio programa: la dice dladdr
        lea     rsi, [info]
        call    dladdr
        mov     rax, [info + 8]
        mov     [base_propia], rax
        lea     rdi, [t_titulo]
        xor     eax, eax
        call    printf
        lea     rdi, [t_fase1]          ; [1] sin gancho
        xor     eax, eax
        call    printf
        lea     rdi, [t_orden]
        call    puts
        call    vigilar
        lea     rdi, [t_puts]           ; [2] buscar y cambiar el casillero
        call    buscar_casillero
        mov     r12, rax
        mov     rdi, r12                ; pedir permiso: paginas enteras
        and     rdi, -4096
        mov     esi, 4096
        mov     edx, 1 or 2             ; PROT_READ or PROT_WRITE
        call    mprotect
        mov     rax, [r12]              ; guardar el original
        mov     [puts_original], rax
        lea     rax, [espectro_puts]
        mov     [r12], rax              ; EL GANCHO
        lea     rdi, [t_fase2]
        xor     eax, eax
        call    printf
        lea     rdi, [t_orden]
        call    puts                    ; este call no cambio... pero el casillero si
        lea     rdi, [t_sigo]
        call    puts
        call    vigilar
        mov     rax, [puts_original]    ; [3] devolver el casillero
        mov     [r12], rax
        lea     rdi, [t_fase3]
        xor     eax, eax
        call    printf
        lea     rdi, [t_orden]
        call    puts
        call    vigilar
        lea     rdi, [f_atrapadas]
        mov     esi, [atrapadas]
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

; buscar_casillero(RDI = nombre): devuelve en RAX la direccion del casillero en la GOT, o 0.
buscar_casillero:
        push    r12
        push    r13
        push    r14
        push    r15
        push    rbx
        mov     r12, rdi
        lea     rsi, [_DYNAMIC]
        xor     ebx, ebx                ; RBX = tamano de JMPREL
        xor     r13d, r13d              ; R13 = JMPREL
.etiqueta:
        mov     rax, [rsi]
        mov     rdx, [rsi + 8]
        cmp     rax, 0                  ; DT_NULL: fin
        je      .recorrer
        cmp     rax, 2                  ; DT_PLTRELSZ
        cmove   rbx, rdx
        cmp     rax, 5                  ; DT_STRTAB
        cmove   r15, rdx
        cmp     rax, 6                  ; DT_SYMTAB
        cmove   r14, rdx
        cmp     rax, 23                 ; DT_JMPREL
        cmove   r13, rdx
        add     rsi, 16
        jmp     .etiqueta
.recorrer:
        add     rbx, r13                ; el final = comienzo + tamano
.reubicacion:
        cmp     r13, rbx
        jae     .no_hay
        mov     eax, [r13 + 12]         ; el numero de simbolo
        imul    rax, rax, 24
        mov     eax, [r14 + rax]        ; st_name
        lea     rsi, [r15 + rax]
        mov     rdi, r12
        call    strcmp
        test    eax, eax
        jz      .encontrado
        add     r13, 24
        jmp     .reubicacion
.encontrado:
        mov     rax, [r13]              ; r_offset: la direccion del casillero
        jmp     .fin
.no_hay:
        xor     eax, eax
.fin:
        pop     rbx
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        ret

; espectro_puts: la falsa. RDI = el texto. Llama a la original con el MISMO dato.
espectro_puts:
        push    rbx
        mov     rbx, rdi
        inc     dword [atrapadas]
        lea     rdi, [t_marca]
        xor     eax, eax
        call    printf
        mov     rdi, rbx
        call    qword [puts_original]   ; NO "call puts": volveria a caer aca
        pop     rbx
        ret

; vigilar: mira a quien apunta el casillero de puts y en que biblioteca vive.
vigilar:
        push    rbx
        lea     rdi, [t_puts]
        call    buscar_casillero
        mov     rdi, [rax]              ; a donde apunta el casillero
        lea     rsi, [info]
        call    dladdr                  ; info.dli_fname / info.dli_fbase
        mov     rbx, [info + 0]         ; dli_fname: el nombre del archivo
        mov     rax, [info + 8]         ; dli_fbase: la base
        cmp     rax, [base_propia]
        je      .propio
        mov     rdi, rbx                ; quedarse con lo que sigue a la ultima '/'
        mov     esi, '/'
        call    strrchr
        test    rax, rax
        jz      .nombre
        lea     rbx, [rax + 1]
.nombre:
        mov     rdi, rbx
        lea     rsi, [t_libc]
        mov     edx, 7
        call    strncmp
        lea     rdx, [t_limpio]
        test    eax, eax
        jz      .anotar
        lea     rdx, [t_gancho]
        jmp     .anotar
.propio:
        lea     rbx, [t_propio]
        lea     rdx, [t_gancho]
.anotar:
        lea     rdi, [f_vigia]
        mov     rsi, rbx
        xor     eax, eax
        call    printf
        pop     rbx
        ret

section '.data' writeable
t_titulo    db '== Nova y el Espectro (la GOT) ==', 10, 0
t_fase1     db 10, '[1] Sin gancho', 10, 0
t_fase2     db 10, '[2] El espectro cambio el casillero de puts', 10, 0
t_fase3     db 10, '[3] Nova devuelve el casillero', 10, 0
t_orden     db 'Nova: todo en orden', 0
t_sigo      db 'Nova: sigo trabajando', 0
t_marca     db '[espectro] ', 0
t_puts      db 'puts', 0
t_libc      db 'libc.so', 0
t_propio    db 'el propio programa', 0
t_limpio    db 'limpio', 0
t_gancho    db 'GANCHO!', 0
f_vigia     db '  vigia: puts vive en %s -> %s', 10, 0
f_atrapadas db 10, 'El espectro atrapo %d llamadas', 10, 0
puts_original dq 0
atrapadas   dd 0
base_propia dq 0
info:       rq 4

section '.note.GNU-stack'
```

#### Al superarla
—La estantería se abrió —dice Sinapsis—. Escribiste el papelito. Desde ahora, `call puts` te llama a **vos**. Nova mira el `[espectro]` en la pantalla y siente un escalofrío de cobre.

#### Imagen
- Supernova desliza un papelito nuevo dentro de un casillero abierto; de fondo, el Espectro sin cara la observa.

### Micro-misión R03-N13-P3 · No te llames a vos mismo

```meta
lugar: El salon de los casilleros (orilla de Linux)
personajes: Supernova, Gheco
criatura: espectro
carta: el Troll | call puts dentro del espectro vuelve al espectro: pila llena
recompensa: xp 20, oro 20
```

#### Escena
Gheco toca Ejecutar y la pantalla se llena: `[espectro] [espectro] [espectro]…` sin parar, hasta que el programa revienta. —¿Se trabó? —No —dice Nova—. Se llama a sí mismo.

#### Gheco sugiere
Adentro de la función falsa, `call puts` pasa **por el mismo casillero**: o sea, otra vez por el espectro, que vuelve a llamar… hasta llenar la pila.

La original se llama **siempre** por el puntero que guardaste: `call qword [puts_original]`.

#### Desafío
Hacé que el espectro llame a la original, no a sí mismo.

#### Pasos
1. Ejecutá y mirá la catarata de `[espectro]` hasta el error.
2. En `espectro_puts`, buscá `call    puts`.
3. Cambialo por `call    qword [puts_original]`.
4. Ejecutá: un solo `[espectro]` por línea.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn puts
extrn strcmp
extrn strrchr
extrn strncmp
extrn dladdr
extrn mprotect
extrn _DYNAMIC

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     rdi, [main]             ; [0] la base del propio programa: la dice dladdr
        lea     rsi, [info]
        call    dladdr
        mov     rax, [info + 8]
        mov     [base_propia], rax
        lea     rdi, [t_titulo]
        xor     eax, eax
        call    printf
        lea     rdi, [t_fase1]          ; [1] sin gancho
        xor     eax, eax
        call    printf
        lea     rdi, [t_orden]
        call    puts
        call    vigilar
        lea     rdi, [t_puts]           ; [2] buscar y cambiar el casillero
        call    buscar_casillero
        mov     r12, rax
        mov     rdi, r12                ; pedir permiso: paginas enteras
        and     rdi, -4096
        mov     esi, 4096
        mov     edx, 1 or 2             ; PROT_READ or PROT_WRITE
        call    mprotect
        mov     rax, [r12]              ; guardar el original
        mov     [puts_original], rax
        lea     rax, [espectro_puts]
        mov     [r12], rax              ; EL GANCHO
        lea     rdi, [t_fase2]
        xor     eax, eax
        call    printf
        lea     rdi, [t_orden]
        call    puts                    ; este call no cambio... pero el casillero si
        lea     rdi, [t_sigo]
        call    puts
        call    vigilar
        mov     rax, [puts_original]    ; [3] devolver el casillero
        mov     [r12], rax
        lea     rdi, [t_fase3]
        xor     eax, eax
        call    printf
        lea     rdi, [t_orden]
        call    puts
        call    vigilar
        lea     rdi, [f_atrapadas]
        mov     esi, [atrapadas]
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

; buscar_casillero(RDI = nombre): devuelve en RAX la direccion del casillero en la GOT, o 0.
buscar_casillero:
        push    r12
        push    r13
        push    r14
        push    r15
        push    rbx
        mov     r12, rdi
        lea     rsi, [_DYNAMIC]
        xor     ebx, ebx                ; RBX = tamano de JMPREL
        xor     r13d, r13d              ; R13 = JMPREL
.etiqueta:
        mov     rax, [rsi]
        mov     rdx, [rsi + 8]
        cmp     rax, 0                  ; DT_NULL: fin
        je      .recorrer
        cmp     rax, 2                  ; DT_PLTRELSZ
        cmove   rbx, rdx
        cmp     rax, 5                  ; DT_STRTAB
        cmove   r15, rdx
        cmp     rax, 6                  ; DT_SYMTAB
        cmove   r14, rdx
        cmp     rax, 23                 ; DT_JMPREL
        cmove   r13, rdx
        add     rsi, 16
        jmp     .etiqueta
.recorrer:
        add     rbx, r13                ; el final = comienzo + tamano
.reubicacion:
        cmp     r13, rbx
        jae     .no_hay
        mov     eax, [r13 + 12]         ; el numero de simbolo
        imul    rax, rax, 24
        mov     eax, [r14 + rax]        ; st_name
        lea     rsi, [r15 + rax]
        mov     rdi, r12
        call    strcmp
        test    eax, eax
        jz      .encontrado
        add     r13, 24
        jmp     .reubicacion
.encontrado:
        mov     rax, [r13]              ; r_offset: la direccion del casillero
        jmp     .fin
.no_hay:
        xor     eax, eax
.fin:
        pop     rbx
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        ret

; espectro_puts: la falsa. RDI = el texto. Llama a la original con el MISMO dato.
espectro_puts:
        push    rbx
        mov     rbx, rdi
        inc     dword [atrapadas]
        lea     rdi, [t_marca]
        xor     eax, eax
        call    printf
        mov     rdi, rbx
        call    puts                    ; MAL: vuelve a caer en el espectro
        pop     rbx
        ret

; vigilar: mira a quien apunta el casillero de puts y en que biblioteca vive.
vigilar:
        push    rbx
        lea     rdi, [t_puts]
        call    buscar_casillero
        mov     rdi, [rax]              ; a donde apunta el casillero
        lea     rsi, [info]
        call    dladdr                  ; info.dli_fname / info.dli_fbase
        mov     rbx, [info + 0]         ; dli_fname: el nombre del archivo
        mov     rax, [info + 8]         ; dli_fbase: la base
        cmp     rax, [base_propia]
        je      .propio
        mov     rdi, rbx                ; quedarse con lo que sigue a la ultima '/'
        mov     esi, '/'
        call    strrchr
        test    rax, rax
        jz      .nombre
        lea     rbx, [rax + 1]
.nombre:
        mov     rdi, rbx
        lea     rsi, [t_libc]
        mov     edx, 7
        call    strncmp
        lea     rdx, [t_limpio]
        test    eax, eax
        jz      .anotar
        lea     rdx, [t_gancho]
        jmp     .anotar
.propio:
        lea     rbx, [t_propio]
        lea     rdx, [t_gancho]
.anotar:
        lea     rdi, [f_vigia]
        mov     rsi, rbx
        xor     eax, eax
        call    printf
        pop     rbx
        ret

section '.data' writeable
t_titulo    db '== Nova y el Espectro (la GOT) ==', 10, 0
t_fase1     db 10, '[1] Sin gancho', 10, 0
t_fase2     db 10, '[2] El espectro cambio el casillero de puts', 10, 0
t_fase3     db 10, '[3] Nova devuelve el casillero', 10, 0
t_orden     db 'Nova: todo en orden', 0
t_sigo      db 'Nova: sigo trabajando', 0
t_marca     db '[espectro] ', 0
t_puts      db 'puts', 0
t_libc      db 'libc.so', 0
t_propio    db 'el propio programa', 0
t_limpio    db 'limpio', 0
t_gancho    db 'GANCHO!', 0
f_vigia     db '  vigia: puts vive en %s -> %s', 10, 0
f_atrapadas db 10, 'El espectro atrapo %d llamadas', 10, 0
puts_original dq 0
atrapadas   dd 0
base_propia dq 0
info:       rq 4

section '.note.GNU-stack'
```

#### Salida esperada
```
== Nova y el Espectro (la GOT) ==

[1] Sin gancho
Nova: todo en orden
  vigia: puts vive en libc.so.6 -> limpio

[2] El espectro cambio el casillero de puts
[espectro] Nova: todo en orden
[espectro] Nova: sigo trabajando
  vigia: puts vive en el propio programa -> GANCHO!

[3] Nova devuelve el casillero
Nova: todo en orden
  vigia: puts vive en libc.so.6 -> limpio

El espectro atrapo 2 llamadas
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn puts
extrn strcmp
extrn strrchr
extrn strncmp
extrn dladdr
extrn mprotect
extrn _DYNAMIC

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     rdi, [main]             ; [0] la base del propio programa: la dice dladdr
        lea     rsi, [info]
        call    dladdr
        mov     rax, [info + 8]
        mov     [base_propia], rax
        lea     rdi, [t_titulo]
        xor     eax, eax
        call    printf
        lea     rdi, [t_fase1]          ; [1] sin gancho
        xor     eax, eax
        call    printf
        lea     rdi, [t_orden]
        call    puts
        call    vigilar
        lea     rdi, [t_puts]           ; [2] buscar y cambiar el casillero
        call    buscar_casillero
        mov     r12, rax
        mov     rdi, r12                ; pedir permiso: paginas enteras
        and     rdi, -4096
        mov     esi, 4096
        mov     edx, 1 or 2             ; PROT_READ or PROT_WRITE
        call    mprotect
        mov     rax, [r12]              ; guardar el original
        mov     [puts_original], rax
        lea     rax, [espectro_puts]
        mov     [r12], rax              ; EL GANCHO
        lea     rdi, [t_fase2]
        xor     eax, eax
        call    printf
        lea     rdi, [t_orden]
        call    puts                    ; este call no cambio... pero el casillero si
        lea     rdi, [t_sigo]
        call    puts
        call    vigilar
        mov     rax, [puts_original]    ; [3] devolver el casillero
        mov     [r12], rax
        lea     rdi, [t_fase3]
        xor     eax, eax
        call    printf
        lea     rdi, [t_orden]
        call    puts
        call    vigilar
        lea     rdi, [f_atrapadas]
        mov     esi, [atrapadas]
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

; buscar_casillero(RDI = nombre): devuelve en RAX la direccion del casillero en la GOT, o 0.
buscar_casillero:
        push    r12
        push    r13
        push    r14
        push    r15
        push    rbx
        mov     r12, rdi
        lea     rsi, [_DYNAMIC]
        xor     ebx, ebx                ; RBX = tamano de JMPREL
        xor     r13d, r13d              ; R13 = JMPREL
.etiqueta:
        mov     rax, [rsi]
        mov     rdx, [rsi + 8]
        cmp     rax, 0                  ; DT_NULL: fin
        je      .recorrer
        cmp     rax, 2                  ; DT_PLTRELSZ
        cmove   rbx, rdx
        cmp     rax, 5                  ; DT_STRTAB
        cmove   r15, rdx
        cmp     rax, 6                  ; DT_SYMTAB
        cmove   r14, rdx
        cmp     rax, 23                 ; DT_JMPREL
        cmove   r13, rdx
        add     rsi, 16
        jmp     .etiqueta
.recorrer:
        add     rbx, r13                ; el final = comienzo + tamano
.reubicacion:
        cmp     r13, rbx
        jae     .no_hay
        mov     eax, [r13 + 12]         ; el numero de simbolo
        imul    rax, rax, 24
        mov     eax, [r14 + rax]        ; st_name
        lea     rsi, [r15 + rax]
        mov     rdi, r12
        call    strcmp
        test    eax, eax
        jz      .encontrado
        add     r13, 24
        jmp     .reubicacion
.encontrado:
        mov     rax, [r13]              ; r_offset: la direccion del casillero
        jmp     .fin
.no_hay:
        xor     eax, eax
.fin:
        pop     rbx
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        ret

; espectro_puts: la falsa. RDI = el texto. Llama a la original con el MISMO dato.
espectro_puts:
        push    rbx
        mov     rbx, rdi
        inc     dword [atrapadas]
        lea     rdi, [t_marca]
        xor     eax, eax
        call    printf
        mov     rdi, rbx
        call    qword [puts_original]   ; la original, por el puntero guardado
        pop     rbx
        ret

; vigilar: mira a quien apunta el casillero de puts y en que biblioteca vive.
vigilar:
        push    rbx
        lea     rdi, [t_puts]
        call    buscar_casillero
        mov     rdi, [rax]              ; a donde apunta el casillero
        lea     rsi, [info]
        call    dladdr                  ; info.dli_fname / info.dli_fbase
        mov     rbx, [info + 0]         ; dli_fname: el nombre del archivo
        mov     rax, [info + 8]         ; dli_fbase: la base
        cmp     rax, [base_propia]
        je      .propio
        mov     rdi, rbx                ; quedarse con lo que sigue a la ultima '/'
        mov     esi, '/'
        call    strrchr
        test    rax, rax
        jz      .nombre
        lea     rbx, [rax + 1]
.nombre:
        mov     rdi, rbx
        lea     rsi, [t_libc]
        mov     edx, 7
        call    strncmp
        lea     rdx, [t_limpio]
        test    eax, eax
        jz      .anotar
        lea     rdx, [t_gancho]
        jmp     .anotar
.propio:
        lea     rbx, [t_propio]
        lea     rdx, [t_gancho]
.anotar:
        lea     rdi, [f_vigia]
        mov     rsi, rbx
        xor     eax, eax
        call    printf
        pop     rbx
        ret

section '.data' writeable
t_titulo    db '== Nova y el Espectro (la GOT) ==', 10, 0
t_fase1     db 10, '[1] Sin gancho', 10, 0
t_fase2     db 10, '[2] El espectro cambio el casillero de puts', 10, 0
t_fase3     db 10, '[3] Nova devuelve el casillero', 10, 0
t_orden     db 'Nova: todo en orden', 0
t_sigo      db 'Nova: sigo trabajando', 0
t_marca     db '[espectro] ', 0
t_puts      db 'puts', 0
t_libc      db 'libc.so', 0
t_propio    db 'el propio programa', 0
t_limpio    db 'limpio', 0
t_gancho    db 'GANCHO!', 0
f_vigia     db '  vigia: puts vive en %s -> %s', 10, 0
f_atrapadas db 10, 'El espectro atrapo %d llamadas', 10, 0
puts_original dq 0
atrapadas   dd 0
base_propia dq 0
info:       rq 4

section '.note.GNU-stack'
```

#### Al superarla
—El Troll de la pila —dice Nova—. El mismo de siempre, con otra ropa. Gheco respira. La pantalla, por fin, dice las cosas una sola vez.

#### Imagen
- El Espectro reflejado en un espejo que refleja otro espejo, infinitos espectros; Supernova corta el reflejo con un gesto.

### Micro-misión R03-N13-P4 · El vigía

```meta
lugar: El salon de los casilleros (orilla de Linux)
personajes: Supernova, Sinapsis
criatura: espectro
carta: dladdr | a que biblioteca pertenece una direccion: info.dli_fbase
recompensa: xp 20, oro 20
```

#### Escena
Nova ya sabe poner el gancho. Ahora quiere lo contrario: una alarma que lo descubra. —Si sé **dónde vive** `puts` de verdad —dice—, sé si alguien lo cambió.

#### Gheco sugiere
El vigía mira adónde apunta el casillero y le pregunta al sistema con `dladdr(dir, &info)`. Llena una ficha `Dl_info`: en `+0` el nombre del archivo (`dli_fname`) y en `+8` la **base** del módulo (`dli_fbase`).

Si esa base es la del propio programa, el gancho está puesto. Si es la de `libc.so.6`, limpio.

#### Desafío
Hacé que el vigía compare la base que devuelve `dladdr` con la del programa.

#### Pasos
1. Ejecutá: el vigía dice "limpio" aunque el gancho esté puesto (no compara bien).
2. Buscá `mov     rax, [info + 8]         ; dli_fbase` en `vigilar`.
3. Debajo, `cmp     rax, [base_propia]` y `je      .propio`: asegurate de que estén.
4. El `___` en `cmp     rax, [___]` va con `base_propia`.
5. Ejecutá: en la fase [2] el vigía grita GANCHO!

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn puts
extrn strcmp
extrn strrchr
extrn strncmp
extrn dladdr
extrn mprotect
extrn _DYNAMIC

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     rdi, [main]             ; [0] la base del propio programa: la dice dladdr
        lea     rsi, [info]
        call    dladdr
        mov     rax, [info + 8]
        mov     [base_propia], rax
        lea     rdi, [t_titulo]
        xor     eax, eax
        call    printf
        lea     rdi, [t_fase1]          ; [1] sin gancho
        xor     eax, eax
        call    printf
        lea     rdi, [t_orden]
        call    puts
        call    vigilar
        lea     rdi, [t_puts]           ; [2] buscar y cambiar el casillero
        call    buscar_casillero
        mov     r12, rax
        mov     rdi, r12                ; pedir permiso: paginas enteras
        and     rdi, -4096
        mov     esi, 4096
        mov     edx, 1 or 2             ; PROT_READ or PROT_WRITE
        call    mprotect
        mov     rax, [r12]              ; guardar el original
        mov     [puts_original], rax
        lea     rax, [espectro_puts]
        mov     [r12], rax              ; EL GANCHO
        lea     rdi, [t_fase2]
        xor     eax, eax
        call    printf
        lea     rdi, [t_orden]
        call    puts                    ; este call no cambio... pero el casillero si
        lea     rdi, [t_sigo]
        call    puts
        call    vigilar
        mov     rax, [puts_original]    ; [3] devolver el casillero
        mov     [r12], rax
        lea     rdi, [t_fase3]
        xor     eax, eax
        call    printf
        lea     rdi, [t_orden]
        call    puts
        call    vigilar
        lea     rdi, [f_atrapadas]
        mov     esi, [atrapadas]
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

; buscar_casillero(RDI = nombre): devuelve en RAX la direccion del casillero en la GOT, o 0.
buscar_casillero:
        push    r12
        push    r13
        push    r14
        push    r15
        push    rbx
        mov     r12, rdi
        lea     rsi, [_DYNAMIC]
        xor     ebx, ebx                ; RBX = tamano de JMPREL
        xor     r13d, r13d              ; R13 = JMPREL
.etiqueta:
        mov     rax, [rsi]
        mov     rdx, [rsi + 8]
        cmp     rax, 0                  ; DT_NULL: fin
        je      .recorrer
        cmp     rax, 2                  ; DT_PLTRELSZ
        cmove   rbx, rdx
        cmp     rax, 5                  ; DT_STRTAB
        cmove   r15, rdx
        cmp     rax, 6                  ; DT_SYMTAB
        cmove   r14, rdx
        cmp     rax, 23                 ; DT_JMPREL
        cmove   r13, rdx
        add     rsi, 16
        jmp     .etiqueta
.recorrer:
        add     rbx, r13                ; el final = comienzo + tamano
.reubicacion:
        cmp     r13, rbx
        jae     .no_hay
        mov     eax, [r13 + 12]         ; el numero de simbolo
        imul    rax, rax, 24
        mov     eax, [r14 + rax]        ; st_name
        lea     rsi, [r15 + rax]
        mov     rdi, r12
        call    strcmp
        test    eax, eax
        jz      .encontrado
        add     r13, 24
        jmp     .reubicacion
.encontrado:
        mov     rax, [r13]              ; r_offset: la direccion del casillero
        jmp     .fin
.no_hay:
        xor     eax, eax
.fin:
        pop     rbx
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        ret

; espectro_puts: la falsa. RDI = el texto. Llama a la original con el MISMO dato.
espectro_puts:
        push    rbx
        mov     rbx, rdi
        inc     dword [atrapadas]
        lea     rdi, [t_marca]
        xor     eax, eax
        call    printf
        mov     rdi, rbx
        call    qword [puts_original]   ; NO "call puts": volveria a caer aca
        pop     rbx
        ret

; vigilar: mira a quien apunta el casillero de puts y en que biblioteca vive.
vigilar:
        push    rbx
        lea     rdi, [t_puts]
        call    buscar_casillero
        mov     rdi, [rax]              ; a donde apunta el casillero
        lea     rsi, [info]
        call    dladdr                  ; info.dli_fname / info.dli_fbase
        mov     rbx, [info + 0]         ; dli_fname: el nombre del archivo
        mov     rax, [info + 8]         ; dli_fbase: la base
        cmp     rax, [rax]               ; MAL: se compara con sigo mismo
        je      .propio
        mov     rdi, rbx                ; quedarse con lo que sigue a la ultima '/'
        mov     esi, '/'
        call    strrchr
        test    rax, rax
        jz      .nombre
        lea     rbx, [rax + 1]
.nombre:
        mov     rdi, rbx
        lea     rsi, [t_libc]
        mov     edx, 7
        call    strncmp
        lea     rdx, [t_limpio]
        test    eax, eax
        jz      .anotar
        lea     rdx, [t_gancho]
        jmp     .anotar
.propio:
        lea     rbx, [t_propio]
        lea     rdx, [t_gancho]
.anotar:
        lea     rdi, [f_vigia]
        mov     rsi, rbx
        xor     eax, eax
        call    printf
        pop     rbx
        ret

section '.data' writeable
t_titulo    db '== Nova y el Espectro (la GOT) ==', 10, 0
t_fase1     db 10, '[1] Sin gancho', 10, 0
t_fase2     db 10, '[2] El espectro cambio el casillero de puts', 10, 0
t_fase3     db 10, '[3] Nova devuelve el casillero', 10, 0
t_orden     db 'Nova: todo en orden', 0
t_sigo      db 'Nova: sigo trabajando', 0
t_marca     db '[espectro] ', 0
t_puts      db 'puts', 0
t_libc      db 'libc.so', 0
t_propio    db 'el propio programa', 0
t_limpio    db 'limpio', 0
t_gancho    db 'GANCHO!', 0
f_vigia     db '  vigia: puts vive en %s -> %s', 10, 0
f_atrapadas db 10, 'El espectro atrapo %d llamadas', 10, 0
puts_original dq 0
atrapadas   dd 0
base_propia dq 0
info:       rq 4

section '.note.GNU-stack'
```

#### Salida esperada
```
== Nova y el Espectro (la GOT) ==

[1] Sin gancho
Nova: todo en orden
  vigia: puts vive en libc.so.6 -> limpio

[2] El espectro cambio el casillero de puts
[espectro] Nova: todo en orden
[espectro] Nova: sigo trabajando
  vigia: puts vive en el propio programa -> GANCHO!

[3] Nova devuelve el casillero
Nova: todo en orden
  vigia: puts vive en libc.so.6 -> limpio

El espectro atrapo 2 llamadas
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn puts
extrn strcmp
extrn strrchr
extrn strncmp
extrn dladdr
extrn mprotect
extrn _DYNAMIC

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     rdi, [main]             ; [0] la base del propio programa: la dice dladdr
        lea     rsi, [info]
        call    dladdr
        mov     rax, [info + 8]
        mov     [base_propia], rax
        lea     rdi, [t_titulo]
        xor     eax, eax
        call    printf
        lea     rdi, [t_fase1]          ; [1] sin gancho
        xor     eax, eax
        call    printf
        lea     rdi, [t_orden]
        call    puts
        call    vigilar
        lea     rdi, [t_puts]           ; [2] buscar y cambiar el casillero
        call    buscar_casillero
        mov     r12, rax
        mov     rdi, r12                ; pedir permiso: paginas enteras
        and     rdi, -4096
        mov     esi, 4096
        mov     edx, 1 or 2             ; PROT_READ or PROT_WRITE
        call    mprotect
        mov     rax, [r12]              ; guardar el original
        mov     [puts_original], rax
        lea     rax, [espectro_puts]
        mov     [r12], rax              ; EL GANCHO
        lea     rdi, [t_fase2]
        xor     eax, eax
        call    printf
        lea     rdi, [t_orden]
        call    puts                    ; este call no cambio... pero el casillero si
        lea     rdi, [t_sigo]
        call    puts
        call    vigilar
        mov     rax, [puts_original]    ; [3] devolver el casillero
        mov     [r12], rax
        lea     rdi, [t_fase3]
        xor     eax, eax
        call    printf
        lea     rdi, [t_orden]
        call    puts
        call    vigilar
        lea     rdi, [f_atrapadas]
        mov     esi, [atrapadas]
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

; buscar_casillero(RDI = nombre): devuelve en RAX la direccion del casillero en la GOT, o 0.
buscar_casillero:
        push    r12
        push    r13
        push    r14
        push    r15
        push    rbx
        mov     r12, rdi
        lea     rsi, [_DYNAMIC]
        xor     ebx, ebx                ; RBX = tamano de JMPREL
        xor     r13d, r13d              ; R13 = JMPREL
.etiqueta:
        mov     rax, [rsi]
        mov     rdx, [rsi + 8]
        cmp     rax, 0                  ; DT_NULL: fin
        je      .recorrer
        cmp     rax, 2                  ; DT_PLTRELSZ
        cmove   rbx, rdx
        cmp     rax, 5                  ; DT_STRTAB
        cmove   r15, rdx
        cmp     rax, 6                  ; DT_SYMTAB
        cmove   r14, rdx
        cmp     rax, 23                 ; DT_JMPREL
        cmove   r13, rdx
        add     rsi, 16
        jmp     .etiqueta
.recorrer:
        add     rbx, r13                ; el final = comienzo + tamano
.reubicacion:
        cmp     r13, rbx
        jae     .no_hay
        mov     eax, [r13 + 12]         ; el numero de simbolo
        imul    rax, rax, 24
        mov     eax, [r14 + rax]        ; st_name
        lea     rsi, [r15 + rax]
        mov     rdi, r12
        call    strcmp
        test    eax, eax
        jz      .encontrado
        add     r13, 24
        jmp     .reubicacion
.encontrado:
        mov     rax, [r13]              ; r_offset: la direccion del casillero
        jmp     .fin
.no_hay:
        xor     eax, eax
.fin:
        pop     rbx
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        ret

; espectro_puts: la falsa. RDI = el texto. Llama a la original con el MISMO dato.
espectro_puts:
        push    rbx
        mov     rbx, rdi
        inc     dword [atrapadas]
        lea     rdi, [t_marca]
        xor     eax, eax
        call    printf
        mov     rdi, rbx
        call    qword [puts_original]   ; NO "call puts": volveria a caer aca
        pop     rbx
        ret

; vigilar: mira a quien apunta el casillero de puts y en que biblioteca vive.
vigilar:
        push    rbx
        lea     rdi, [t_puts]
        call    buscar_casillero
        mov     rdi, [rax]              ; a donde apunta el casillero
        lea     rsi, [info]
        call    dladdr                  ; info.dli_fname / info.dli_fbase
        mov     rbx, [info + 0]         ; dli_fname: el nombre del archivo
        mov     rax, [info + 8]         ; dli_fbase: la base
        cmp     rax, [base_propia]       ; ¿vive en el propio programa?
        je      .propio
        mov     rdi, rbx                ; quedarse con lo que sigue a la ultima '/'
        mov     esi, '/'
        call    strrchr
        test    rax, rax
        jz      .nombre
        lea     rbx, [rax + 1]
.nombre:
        mov     rdi, rbx
        lea     rsi, [t_libc]
        mov     edx, 7
        call    strncmp
        lea     rdx, [t_limpio]
        test    eax, eax
        jz      .anotar
        lea     rdx, [t_gancho]
        jmp     .anotar
.propio:
        lea     rbx, [t_propio]
        lea     rdx, [t_gancho]
.anotar:
        lea     rdi, [f_vigia]
        mov     rsi, rbx
        xor     eax, eax
        call    printf
        pop     rbx
        ret

section '.data' writeable
t_titulo    db '== Nova y el Espectro (la GOT) ==', 10, 0
t_fase1     db 10, '[1] Sin gancho', 10, 0
t_fase2     db 10, '[2] El espectro cambio el casillero de puts', 10, 0
t_fase3     db 10, '[3] Nova devuelve el casillero', 10, 0
t_orden     db 'Nova: todo en orden', 0
t_sigo      db 'Nova: sigo trabajando', 0
t_marca     db '[espectro] ', 0
t_puts      db 'puts', 0
t_libc      db 'libc.so', 0
t_propio    db 'el propio programa', 0
t_limpio    db 'limpio', 0
t_gancho    db 'GANCHO!', 0
f_vigia     db '  vigia: puts vive en %s -> %s', 10, 0
f_atrapadas db 10, 'El espectro atrapo %d llamadas', 10, 0
puts_original dq 0
atrapadas   dd 0
base_propia dq 0
info:       rq 4

section '.note.GNU-stack'
```

#### Al superarla
—Así trabajan los antivirus —dice Sinapsis—, en mucho más grande. No buscan al ladrón: miran si las llaves siguen en su lugar.

#### Imagen
- Supernova con una lupa de luz sobre un casillero; la lupa muestra un hilo rojo que sale del casillero y vuelve al propio programa.

### Micro-misión R03-N13-P5 · La IAT de Windows

```meta
lugar: El salon de los casilleros (orilla de Windows)
personajes: Supernova, Sinapsis
criatura: espectro
carta: VirtualProtect | la IAT es de solo lectura: hay que abrirla y despues cerrarla
recompensa: xp 20, oro 20
```

#### Escena
La misma idea, otra orilla. En Windows la libreta se llama **IAT** y el cargador la llena **entera** al arrancar (nada de perezoso). Pero la deja **cerrada con llave**.

#### Gheco sugiere
`buscar_casillero` recorre el directorio de importaciones del PE: compara el nombre de cada DLL con `lstrcmpiA` (sin mayúsculas) y el de cada función con `lstrcmpA`. Para escribir en el casillero, `VirtualProtect(dir, 8, PAGE_READWRITE, &viejo)` lo abre; `PAGE_READWRITE` vale **4**. Después, otro `VirtualProtect` con el permiso viejo lo cierra.

Palabra nueva: `_strlwr` pasa un texto a **minúsculas** (cada Windows escribe la ruta a su manera, así que el vigía la empareja antes de comparar).

#### Desafío
Abrí el casillero con el permiso correcto.

#### Pasos
1. Ejecutá: sin abrir, el gancho no entra.
2. Buscá `invoke  VirtualProtect, r12, 8, 0, permiso_viejo` (la primera).
3. Cambiá el `0` por `4` (`PAGE_READWRITE`).
4. Ejecutá: aparece `[espectro]`.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [base_propia], rax
        invoke  printf, t_titulo
        invoke  printf, t_fase1
        invoke  puts, t_orden
        fastcall vigilar
        fastcall buscar_casillero, t_msvcrt, t_puts
        mov     r12, rax
        invoke  VirtualProtect, r12, 8, 0, permiso_viejo      ; PAGE_NOACCESS: no abre
        mov     rax, [r12]
        mov     [puts_original], rax
        lea     rax, [espectro_puts]
        mov     [r12], rax
        invoke  VirtualProtect, r12, 8, [permiso_viejo], permiso_viejo
        invoke  printf, t_fase2
        invoke  puts, t_orden
        invoke  puts, t_sigo
        fastcall vigilar
        invoke  VirtualProtect, r12, 8, 4, permiso_viejo
        mov     rax, [puts_original]
        mov     [r12], rax
        invoke  VirtualProtect, r12, 8, [permiso_viejo], permiso_viejo
        invoke  printf, t_fase3
        invoke  puts, t_orden
        fastcall vigilar
        invoke  printf, f_atrapadas, [atrapadas]

        invoke  exit, 0
        endf

; buscar_casillero(RCX = DLL, RDX = funcion): RAX = la direccion del casillero en la IAT, o 0.
proc buscar_casillero uses rbx rsi rdi r12 r13
        mov     r12, rcx
        mov     r13, rdx
        mov     rbx, [base_propia]
        mov     eax, [rbx + 3Ch]        ; e_lfanew
        add     rax, rbx
        mov     eax, [rax + 24 + 112 + 8]   ; el directorio de importaciones (RVA)
        test    eax, eax
        jz      .no_hay
        lea     rsi, [rbx + rax]
.dll:   mov     eax, [rsi + 12]
        test    eax, eax
        jz      .no_hay
        lea     rax, [rbx + rax]
        invoke  lstrcmpiA, r12, rax
        test    eax, eax
        jz      .esta_la_dll
        add     rsi, 20
        jmp     .dll
.esta_la_dll:
        mov     eax, [rsi]
        lea     rdi, [rbx + rax]        ; tabla de nombres
        mov     eax, [rsi + 16]
        lea     rsi, [rbx + rax]        ; tabla de casilleros (la IAT)
.funcion:
        mov     rax, [rdi]
        test    rax, rax
        jz      .no_hay
        bt      rax, 63                 ; importada por numero: sin nombre
        jc      .siguiente
        lea     rax, [rbx + rax + 2]
        invoke  lstrcmpA, r13, rax
        test    eax, eax
        jz      .encontrada
.siguiente:
        add     rdi, 8
        add     rsi, 8
        jmp     .funcion
.encontrada:
        mov     rax, rsi
        ret
.no_hay:
        xor     eax, eax
        ret
endp

; espectro_puts: la falsa de Windows. RCX = el texto.
espectro_puts:
        push    rbx
        sub     rsp, 32                 ; +sombra de 32: alineada
        mov     rbx, rcx
        inc     dword [atrapadas]
        lea     rcx, [t_marca]
        call    [printf]
        mov     rcx, rbx
        call    [puts_original]
        add     rsp, 32
        pop     rbx
        ret

; vigilar: ¿en que modulo vive el puts al que apunta el casillero?
proc vigilar uses rbx
        invoke  GetModuleHandleExA, 4 + 2, [puts], modulo   ; FROM_ADDRESS + UNCHANGED_REFCOUNT
        mov     rax, [modulo]
        cmp     rax, [base_propia]
        je      .propio
        invoke  GetModuleFileNameA, [modulo], ruta, 260
        invoke  _strlwr, ruta
        invoke  strrchr, ruta, 5Ch      ; la ultima '\' (5Ch, no comillas)
        lea     rbx, [rax + 1]
        test    rax, rax
        jnz     .comparar
        lea     rbx, [ruta]
.comparar:
        invoke  lstrcmpA, rbx, t_msvcrt_min
        lea     rdx, [t_limpio]
        test    eax, eax
        jz      .anotar
        lea     rdx, [t_gancho]
        jmp     .anotar
.propio:
        lea     rbx, [t_propio]
        lea     rdx, [t_gancho]
.anotar:
        mov     r8, rdx
        invoke  printf, f_vigia, rbx, r8
        ret
endp

section '.data' data readable writeable
t_titulo    db '== Nova y el Espectro (la IAT) ==', 10, 0
t_fase1     db 10, '[1] Sin gancho', 10, 0
t_fase2     db 10, '[2] El espectro cambio el casillero de puts', 10, 0
t_fase3     db 10, '[3] Nova devuelve el casillero', 10, 0
t_orden     db 'Nova: todo en orden', 0
t_sigo      db 'Nova: sigo trabajando', 0
t_marca     db '[espectro] ', 0
t_msvcrt    db 'MSVCRT.DLL', 0
t_msvcrt_min db 'msvcrt.dll', 0
t_puts      db 'puts', 0
t_propio    db 'el propio programa', 0
t_limpio    db 'limpio', 0
t_gancho    db 'GANCHO!', 0
f_vigia     db '  vigia: puts vive en %s -> %s', 10, 0
f_atrapadas db 10, 'El espectro atrapo %d llamadas', 10, 0
base_propia dq 0
puts_original dq 0
modulo      dq 0
atrapadas   dd 0
permiso_viejo dd 0
ruta        rb 260

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt, 'MSVCRT.DLL'
import  kernel32, GetModuleHandleA, 'GetModuleHandleA', \
                GetModuleHandleExA, 'GetModuleHandleExA', \
                GetModuleFileNameA, 'GetModuleFileNameA', \
                VirtualProtect, 'VirtualProtect', \
                lstrcmpA, 'lstrcmpA', \
                lstrcmpiA, 'lstrcmpiA'
import  msvcrt, puts, 'puts', \
                printf, 'printf', \
                strrchr, 'strrchr', \
                _strlwr, '_strlwr', \
                exit, 'exit'
```

#### Salida esperada
```
== Nova y el Espectro (la IAT) ==

[1] Sin gancho
Nova: todo en orden
  vigia: puts vive en msvcrt.dll -> limpio

[2] El espectro cambio el casillero de puts
[espectro] Nova: todo en orden
[espectro] Nova: sigo trabajando
  vigia: puts vive en el propio programa -> GANCHO!

[3] Nova devuelve el casillero
Nova: todo en orden
  vigia: puts vive en msvcrt.dll -> limpio

El espectro atrapo 2 llamadas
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
        invoke  GetModuleHandleA, 0
        mov     [base_propia], rax
        invoke  printf, t_titulo
        invoke  printf, t_fase1
        invoke  puts, t_orden
        fastcall vigilar
        fastcall buscar_casillero, t_msvcrt, t_puts
        mov     r12, rax
        invoke  VirtualProtect, r12, 8, 4, permiso_viejo      ; PAGE_READWRITE = 4
        mov     rax, [r12]
        mov     [puts_original], rax
        lea     rax, [espectro_puts]
        mov     [r12], rax
        invoke  VirtualProtect, r12, 8, [permiso_viejo], permiso_viejo
        invoke  printf, t_fase2
        invoke  puts, t_orden
        invoke  puts, t_sigo
        fastcall vigilar
        invoke  VirtualProtect, r12, 8, 4, permiso_viejo
        mov     rax, [puts_original]
        mov     [r12], rax
        invoke  VirtualProtect, r12, 8, [permiso_viejo], permiso_viejo
        invoke  printf, t_fase3
        invoke  puts, t_orden
        fastcall vigilar
        invoke  printf, f_atrapadas, [atrapadas]

        invoke  exit, 0
        endf

; buscar_casillero(RCX = DLL, RDX = funcion): RAX = la direccion del casillero en la IAT, o 0.
proc buscar_casillero uses rbx rsi rdi r12 r13
        mov     r12, rcx
        mov     r13, rdx
        mov     rbx, [base_propia]
        mov     eax, [rbx + 3Ch]        ; e_lfanew
        add     rax, rbx
        mov     eax, [rax + 24 + 112 + 8]   ; el directorio de importaciones (RVA)
        test    eax, eax
        jz      .no_hay
        lea     rsi, [rbx + rax]
.dll:   mov     eax, [rsi + 12]
        test    eax, eax
        jz      .no_hay
        lea     rax, [rbx + rax]
        invoke  lstrcmpiA, r12, rax
        test    eax, eax
        jz      .esta_la_dll
        add     rsi, 20
        jmp     .dll
.esta_la_dll:
        mov     eax, [rsi]
        lea     rdi, [rbx + rax]        ; tabla de nombres
        mov     eax, [rsi + 16]
        lea     rsi, [rbx + rax]        ; tabla de casilleros (la IAT)
.funcion:
        mov     rax, [rdi]
        test    rax, rax
        jz      .no_hay
        bt      rax, 63                 ; importada por numero: sin nombre
        jc      .siguiente
        lea     rax, [rbx + rax + 2]
        invoke  lstrcmpA, r13, rax
        test    eax, eax
        jz      .encontrada
.siguiente:
        add     rdi, 8
        add     rsi, 8
        jmp     .funcion
.encontrada:
        mov     rax, rsi
        ret
.no_hay:
        xor     eax, eax
        ret
endp

; espectro_puts: la falsa de Windows. RCX = el texto.
espectro_puts:
        push    rbx
        sub     rsp, 32                 ; +sombra de 32: alineada
        mov     rbx, rcx
        inc     dword [atrapadas]
        lea     rcx, [t_marca]
        call    [printf]
        mov     rcx, rbx
        call    [puts_original]
        add     rsp, 32
        pop     rbx
        ret

; vigilar: ¿en que modulo vive el puts al que apunta el casillero?
proc vigilar uses rbx
        invoke  GetModuleHandleExA, 4 + 2, [puts], modulo   ; FROM_ADDRESS + UNCHANGED_REFCOUNT
        mov     rax, [modulo]
        cmp     rax, [base_propia]
        je      .propio
        invoke  GetModuleFileNameA, [modulo], ruta, 260
        invoke  _strlwr, ruta
        invoke  strrchr, ruta, 5Ch      ; la ultima '\' (5Ch, no comillas)
        lea     rbx, [rax + 1]
        test    rax, rax
        jnz     .comparar
        lea     rbx, [ruta]
.comparar:
        invoke  lstrcmpA, rbx, t_msvcrt_min
        lea     rdx, [t_limpio]
        test    eax, eax
        jz      .anotar
        lea     rdx, [t_gancho]
        jmp     .anotar
.propio:
        lea     rbx, [t_propio]
        lea     rdx, [t_gancho]
.anotar:
        mov     r8, rdx
        invoke  printf, f_vigia, rbx, r8
        ret
endp

section '.data' data readable writeable
t_titulo    db '== Nova y el Espectro (la IAT) ==', 10, 0
t_fase1     db 10, '[1] Sin gancho', 10, 0
t_fase2     db 10, '[2] El espectro cambio el casillero de puts', 10, 0
t_fase3     db 10, '[3] Nova devuelve el casillero', 10, 0
t_orden     db 'Nova: todo en orden', 0
t_sigo      db 'Nova: sigo trabajando', 0
t_marca     db '[espectro] ', 0
t_msvcrt    db 'MSVCRT.DLL', 0
t_msvcrt_min db 'msvcrt.dll', 0
t_puts      db 'puts', 0
t_propio    db 'el propio programa', 0
t_limpio    db 'limpio', 0
t_gancho    db 'GANCHO!', 0
f_vigia     db '  vigia: puts vive en %s -> %s', 10, 0
f_atrapadas db 10, 'El espectro atrapo %d llamadas', 10, 0
base_propia dq 0
puts_original dq 0
modulo      dq 0
atrapadas   dd 0
permiso_viejo dd 0
ruta        rb 260

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt, 'MSVCRT.DLL'
import  kernel32, GetModuleHandleA, 'GetModuleHandleA', \
                GetModuleHandleExA, 'GetModuleHandleExA', \
                GetModuleFileNameA, 'GetModuleFileNameA', \
                VirtualProtect, 'VirtualProtect', \
                lstrcmpA, 'lstrcmpA', \
                lstrcmpiA, 'lstrcmpiA'
import  msvcrt, puts, 'puts', \
                printf, 'printf', \
                strrchr, 'strrchr', \
                _strlwr, '_strlwr', \
                exit, 'exit'
```

#### Al superarla
—En Windows el cargador es más prolijo —dice Sinapsis—: llena todo de una y cierra con llave. Pero una llave que abre, abre para cualquiera.

#### Imagen
- Supernova con una llave de luz frente a una fila de casilleros con candado; uno, abierto, brilla.

### Micro-misión R03-N13-P6 · El vigía de Windows

```meta
lugar: El salon de los casilleros (orilla de Windows)
personajes: Supernova, Gheco
criatura: espectro
carta: GetModuleHandleExA | FROM_ADDRESS: decile una direccion, te dice el modulo
recompensa: xp 20, oro 20
```

#### Escena
El vigía de Windows pregunta distinto, pero busca lo mismo: ¿de qué módulo es esta dirección?

#### Gheco sugiere
`GetModuleHandleExA(flags, dir, &modulo)` con el *flag* **FROM_ADDRESS (4)** dice "lo que te paso es una dirección, no un nombre". Se le suma **UNCHANGED_REFCOUNT (2)** para que no cuente la consulta como un uso (si no, habría que hacer `FreeLibrary`). Total: `4 + 2`.

Después, `GetModuleFileNameA` da la ruta, y comparamos el nombre con `msvcrt.dll`.

#### Desafío
Pasale a `GetModuleHandleExA` los dos *flags* que necesita.

#### Pasos
1. Ejecutá: el vigía falla (le falta decir que le pasás una dirección).
2. Buscá `invoke  GetModuleHandleExA, 2, [puts], modulo`.
3. Cambiá el `2` por `4 + 2` (FROM_ADDRESS + UNCHANGED_REFCOUNT).
4. Ejecutá: en la fase [2], GANCHO!

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [base_propia], rax
        invoke  printf, t_titulo
        invoke  printf, t_fase1
        invoke  puts, t_orden
        fastcall vigilar
        fastcall buscar_casillero, t_msvcrt, t_puts
        mov     r12, rax
        invoke  VirtualProtect, r12, 8, 4, permiso_viejo      ; PAGE_READWRITE = 4
        mov     rax, [r12]
        mov     [puts_original], rax
        lea     rax, [espectro_puts]
        mov     [r12], rax
        invoke  VirtualProtect, r12, 8, [permiso_viejo], permiso_viejo
        invoke  printf, t_fase2
        invoke  puts, t_orden
        invoke  puts, t_sigo
        fastcall vigilar
        invoke  VirtualProtect, r12, 8, 4, permiso_viejo
        mov     rax, [puts_original]
        mov     [r12], rax
        invoke  VirtualProtect, r12, 8, [permiso_viejo], permiso_viejo
        invoke  printf, t_fase3
        invoke  puts, t_orden
        fastcall vigilar
        invoke  printf, f_atrapadas, [atrapadas]

        invoke  exit, 0
        endf

; buscar_casillero(RCX = DLL, RDX = funcion): RAX = la direccion del casillero en la IAT, o 0.
proc buscar_casillero uses rbx rsi rdi r12 r13
        mov     r12, rcx
        mov     r13, rdx
        mov     rbx, [base_propia]
        mov     eax, [rbx + 3Ch]        ; e_lfanew
        add     rax, rbx
        mov     eax, [rax + 24 + 112 + 8]   ; el directorio de importaciones (RVA)
        test    eax, eax
        jz      .no_hay
        lea     rsi, [rbx + rax]
.dll:   mov     eax, [rsi + 12]
        test    eax, eax
        jz      .no_hay
        lea     rax, [rbx + rax]
        invoke  lstrcmpiA, r12, rax
        test    eax, eax
        jz      .esta_la_dll
        add     rsi, 20
        jmp     .dll
.esta_la_dll:
        mov     eax, [rsi]
        lea     rdi, [rbx + rax]        ; tabla de nombres
        mov     eax, [rsi + 16]
        lea     rsi, [rbx + rax]        ; tabla de casilleros (la IAT)
.funcion:
        mov     rax, [rdi]
        test    rax, rax
        jz      .no_hay
        bt      rax, 63                 ; importada por numero: sin nombre
        jc      .siguiente
        lea     rax, [rbx + rax + 2]
        invoke  lstrcmpA, r13, rax
        test    eax, eax
        jz      .encontrada
.siguiente:
        add     rdi, 8
        add     rsi, 8
        jmp     .funcion
.encontrada:
        mov     rax, rsi
        ret
.no_hay:
        xor     eax, eax
        ret
endp

; espectro_puts: la falsa de Windows. RCX = el texto.
espectro_puts:
        push    rbx
        sub     rsp, 32                 ; +sombra de 32: alineada
        mov     rbx, rcx
        inc     dword [atrapadas]
        lea     rcx, [t_marca]
        call    [printf]
        mov     rcx, rbx
        call    [puts_original]
        add     rsp, 32
        pop     rbx
        ret

; vigilar: ¿en que modulo vive el puts al que apunta el casillero?
proc vigilar uses rbx
        invoke  GetModuleHandleExA, 2, [puts], modulo   ; FROM_ADDRESS + UNCHANGED_REFCOUNT
        mov     rax, [modulo]
        cmp     rax, [base_propia]
        je      .propio
        invoke  GetModuleFileNameA, [modulo], ruta, 260
        invoke  _strlwr, ruta
        invoke  strrchr, ruta, 5Ch      ; la ultima '\' (5Ch, no comillas)
        lea     rbx, [rax + 1]
        test    rax, rax
        jnz     .comparar
        lea     rbx, [ruta]
.comparar:
        invoke  lstrcmpA, rbx, t_msvcrt_min
        lea     rdx, [t_limpio]
        test    eax, eax
        jz      .anotar
        lea     rdx, [t_gancho]
        jmp     .anotar
.propio:
        lea     rbx, [t_propio]
        lea     rdx, [t_gancho]
.anotar:
        mov     r8, rdx
        invoke  printf, f_vigia, rbx, r8
        ret
endp

section '.data' data readable writeable
t_titulo    db '== Nova y el Espectro (la IAT) ==', 10, 0
t_fase1     db 10, '[1] Sin gancho', 10, 0
t_fase2     db 10, '[2] El espectro cambio el casillero de puts', 10, 0
t_fase3     db 10, '[3] Nova devuelve el casillero', 10, 0
t_orden     db 'Nova: todo en orden', 0
t_sigo      db 'Nova: sigo trabajando', 0
t_marca     db '[espectro] ', 0
t_msvcrt    db 'MSVCRT.DLL', 0
t_msvcrt_min db 'msvcrt.dll', 0
t_puts      db 'puts', 0
t_propio    db 'el propio programa', 0
t_limpio    db 'limpio', 0
t_gancho    db 'GANCHO!', 0
f_vigia     db '  vigia: puts vive en %s -> %s', 10, 0
f_atrapadas db 10, 'El espectro atrapo %d llamadas', 10, 0
base_propia dq 0
puts_original dq 0
modulo      dq 0
atrapadas   dd 0
permiso_viejo dd 0
ruta        rb 260

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt, 'MSVCRT.DLL'
import  kernel32, GetModuleHandleA, 'GetModuleHandleA', \
                GetModuleHandleExA, 'GetModuleHandleExA', \
                GetModuleFileNameA, 'GetModuleFileNameA', \
                VirtualProtect, 'VirtualProtect', \
                lstrcmpA, 'lstrcmpA', \
                lstrcmpiA, 'lstrcmpiA'
import  msvcrt, puts, 'puts', \
                printf, 'printf', \
                strrchr, 'strrchr', \
                _strlwr, '_strlwr', \
                exit, 'exit'
```

#### Salida esperada
```
== Nova y el Espectro (la IAT) ==

[1] Sin gancho
Nova: todo en orden
  vigia: puts vive en msvcrt.dll -> limpio

[2] El espectro cambio el casillero de puts
[espectro] Nova: todo en orden
[espectro] Nova: sigo trabajando
  vigia: puts vive en el propio programa -> GANCHO!

[3] Nova devuelve el casillero
Nova: todo en orden
  vigia: puts vive en msvcrt.dll -> limpio

El espectro atrapo 2 llamadas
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
        invoke  GetModuleHandleA, 0
        mov     [base_propia], rax
        invoke  printf, t_titulo
        invoke  printf, t_fase1
        invoke  puts, t_orden
        fastcall vigilar
        fastcall buscar_casillero, t_msvcrt, t_puts
        mov     r12, rax
        invoke  VirtualProtect, r12, 8, 4, permiso_viejo      ; PAGE_READWRITE = 4
        mov     rax, [r12]
        mov     [puts_original], rax
        lea     rax, [espectro_puts]
        mov     [r12], rax
        invoke  VirtualProtect, r12, 8, [permiso_viejo], permiso_viejo
        invoke  printf, t_fase2
        invoke  puts, t_orden
        invoke  puts, t_sigo
        fastcall vigilar
        invoke  VirtualProtect, r12, 8, 4, permiso_viejo
        mov     rax, [puts_original]
        mov     [r12], rax
        invoke  VirtualProtect, r12, 8, [permiso_viejo], permiso_viejo
        invoke  printf, t_fase3
        invoke  puts, t_orden
        fastcall vigilar
        invoke  printf, f_atrapadas, [atrapadas]

        invoke  exit, 0
        endf

; buscar_casillero(RCX = DLL, RDX = funcion): RAX = la direccion del casillero en la IAT, o 0.
proc buscar_casillero uses rbx rsi rdi r12 r13
        mov     r12, rcx
        mov     r13, rdx
        mov     rbx, [base_propia]
        mov     eax, [rbx + 3Ch]        ; e_lfanew
        add     rax, rbx
        mov     eax, [rax + 24 + 112 + 8]   ; el directorio de importaciones (RVA)
        test    eax, eax
        jz      .no_hay
        lea     rsi, [rbx + rax]
.dll:   mov     eax, [rsi + 12]
        test    eax, eax
        jz      .no_hay
        lea     rax, [rbx + rax]
        invoke  lstrcmpiA, r12, rax
        test    eax, eax
        jz      .esta_la_dll
        add     rsi, 20
        jmp     .dll
.esta_la_dll:
        mov     eax, [rsi]
        lea     rdi, [rbx + rax]        ; tabla de nombres
        mov     eax, [rsi + 16]
        lea     rsi, [rbx + rax]        ; tabla de casilleros (la IAT)
.funcion:
        mov     rax, [rdi]
        test    rax, rax
        jz      .no_hay
        bt      rax, 63                 ; importada por numero: sin nombre
        jc      .siguiente
        lea     rax, [rbx + rax + 2]
        invoke  lstrcmpA, r13, rax
        test    eax, eax
        jz      .encontrada
.siguiente:
        add     rdi, 8
        add     rsi, 8
        jmp     .funcion
.encontrada:
        mov     rax, rsi
        ret
.no_hay:
        xor     eax, eax
        ret
endp

; espectro_puts: la falsa de Windows. RCX = el texto.
espectro_puts:
        push    rbx
        sub     rsp, 32                 ; +sombra de 32: alineada
        mov     rbx, rcx
        inc     dword [atrapadas]
        lea     rcx, [t_marca]
        call    [printf]
        mov     rcx, rbx
        call    [puts_original]
        add     rsp, 32
        pop     rbx
        ret

; vigilar: ¿en que modulo vive el puts al que apunta el casillero?
proc vigilar uses rbx
        invoke  GetModuleHandleExA, 4 + 2, [puts], modulo   ; FROM_ADDRESS + UNCHANGED_REFCOUNT
        mov     rax, [modulo]
        cmp     rax, [base_propia]
        je      .propio
        invoke  GetModuleFileNameA, [modulo], ruta, 260
        invoke  _strlwr, ruta
        invoke  strrchr, ruta, 5Ch      ; la ultima '\' (5Ch, no comillas)
        lea     rbx, [rax + 1]
        test    rax, rax
        jnz     .comparar
        lea     rbx, [ruta]
.comparar:
        invoke  lstrcmpA, rbx, t_msvcrt_min
        lea     rdx, [t_limpio]
        test    eax, eax
        jz      .anotar
        lea     rdx, [t_gancho]
        jmp     .anotar
.propio:
        lea     rbx, [t_propio]
        lea     rdx, [t_gancho]
.anotar:
        mov     r8, rdx
        invoke  printf, f_vigia, rbx, r8
        ret
endp

section '.data' data readable writeable
t_titulo    db '== Nova y el Espectro (la IAT) ==', 10, 0
t_fase1     db 10, '[1] Sin gancho', 10, 0
t_fase2     db 10, '[2] El espectro cambio el casillero de puts', 10, 0
t_fase3     db 10, '[3] Nova devuelve el casillero', 10, 0
t_orden     db 'Nova: todo en orden', 0
t_sigo      db 'Nova: sigo trabajando', 0
t_marca     db '[espectro] ', 0
t_msvcrt    db 'MSVCRT.DLL', 0
t_msvcrt_min db 'msvcrt.dll', 0
t_puts      db 'puts', 0
t_propio    db 'el propio programa', 0
t_limpio    db 'limpio', 0
t_gancho    db 'GANCHO!', 0
f_vigia     db '  vigia: puts vive en %s -> %s', 10, 0
f_atrapadas db 10, 'El espectro atrapo %d llamadas', 10, 0
base_propia dq 0
puts_original dq 0
modulo      dq 0
atrapadas   dd 0
permiso_viejo dd 0
ruta        rb 260

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt, 'MSVCRT.DLL'
import  kernel32, GetModuleHandleA, 'GetModuleHandleA', \
                GetModuleHandleExA, 'GetModuleHandleExA', \
                GetModuleFileNameA, 'GetModuleFileNameA', \
                VirtualProtect, 'VirtualProtect', \
                lstrcmpA, 'lstrcmpA', \
                lstrcmpiA, 'lstrcmpiA'
import  msvcrt, puts, 'puts', \
                printf, 'printf', \
                strrchr, 'strrchr', \
                _strlwr, '_strlwr', \
                exit, 'exit'
```

#### Al superarla
—Mismo laburo, otra herramienta —dice Gheco—. ¿Por qué no es igual en los dos lados? —Porque los hicieron personas distintas —dice Nova—, con el mismo problema.

#### Imagen
- Supernova sostiene dos lupas, una con una runa de Linux y otra de Windows; las dos apuntan al mismo hilo rojo.

### Micro-misión R03-N13-P7 · El silenciador

```meta
lugar: El salon de los casilleros (orilla de Windows)
personajes: Supernova, Gheco
criatura: espectro
carta: interceptar MessageBoxA | en vez de abrir la ventana, la escribe y dice que apretaron Aceptar
recompensa: xp 20, oro 20
```

#### Escena
Un programa molesto abre una ventanita tras otra: "¿Seguro?", "¿Seguro?", "¿Seguro?". —Lo voy a hacer callar —dice Nova— sin tocarlo.

#### Gheco sugiere
El casillero de `MessageBoxA` vive en `USER32.DLL`. La falsa recibe los 4 datos (`RCX` = ventana, `RDX` = texto, `R8` = título, `R9` = botones), en vez de abrir la ventana **escribe** el título y el texto en la consola, y devuelve **IDOK (1)**: el programa "cree" que apretaron Aceptar.

El gancho se pone igual que antes: buscar el casillero, `VirtualProtect`, escribir la falsa.

#### Desafío
Hacé que la falsa devuelva IDOK, para que el programa siga sin esperar a nadie.

#### Pasos
1. Ejecutá: el mensaje sale en la consola, pero el programa dice que devolvió 0 (como "Cancelar").
2. En `falso_mbox`, buscá `mov     eax, 1                  ; IDOK`.
3. Si estuviera en `0`, el programa creería que cancelaron. Dejalo en `1`.
4. Ejecutá: devuelve 1 (Aceptar).

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetModuleHandleA, 0
        mov     [base_propia], rax
        invoke  printf, t_titulo
        fastcall buscar_casillero, t_user32, t_mbox
        mov     r12, rax
        invoke  VirtualProtect, r12, 8, 4, permiso_viejo
        lea     rax, [falso_mbox]
        mov     [r12], rax              ; el gancho sobre MessageBoxA
        invoke  VirtualProtect, r12, 8, [permiso_viejo], permiso_viejo
        invoke  MessageBoxA, 0, t_aviso, t_cuidado, 0
        invoke  printf, f_devolvio, rax

        invoke  exit, 0
        endf

proc buscar_casillero uses rbx rsi rdi r12 r13
        mov     r12, rcx
        mov     r13, rdx
        mov     rbx, [base_propia]
        mov     eax, [rbx + 3Ch]
        add     rax, rbx
        mov     eax, [rax + 24 + 112 + 8]
        lea     rsi, [rbx + rax]
.dll:   mov     eax, [rsi + 12]
        test    eax, eax
        jz      .no_hay
        lea     rax, [rbx + rax]
        invoke  lstrcmpiA, r12, rax
        test    eax, eax
        jz      .esta
        add     rsi, 20
        jmp     .dll
.esta:  mov     eax, [rsi]
        lea     rdi, [rbx + rax]
        mov     eax, [rsi + 16]
        lea     rsi, [rbx + rax]
.fn:    mov     rax, [rdi]
        test    rax, rax
        jz      .no_hay
        bt      rax, 63
        jc      .sig
        lea     rax, [rbx + rax + 2]
        invoke  lstrcmpA, r13, rax
        test    eax, eax
        jz      .ok
.sig:   add     rdi, 8
        add     rsi, 8
        jmp     .fn
.ok:    mov     rax, rsi
        ret
.no_hay: xor    eax, eax
        ret
endp

; falso_MessageBoxA(RCX = ventana, RDX = texto, R8 = titulo, R9 = botones): lo escribe y devuelve IDOK (1).
falso_mbox:
        push    rbx
        sub     rsp, 32
        mov     rbx, r8                 ; el titulo
        mov     r8, rdx                 ; el texto
        mov     rdx, rbx
        lea     rcx, [f_mbox]
        call    [printf]
        mov     eax, 0                  ; MAL: IDCANCEL, como si cancelaran
        add     rsp, 32
        pop     rbx
        ret

section '.data' data readable writeable
t_titulo    db '== El silenciador: MessageBoxA en la consola ==', 10, 0
t_user32    db 'USER32.DLL', 0
t_mbox      db 'MessageBoxA', 0
t_aviso     db 'Se va a formatear el disco. Seguro?', 0
t_cuidado   db 'Cuidado', 0
f_mbox      db '  [silenciado] caja "%s": %s', 10, 0
f_devolvio  db 'El programa cree que apretaron Aceptar (devolvio %d).', 10, 0
base_propia dq 0
permiso_viejo dd 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
import  kernel32, GetModuleHandleA, 'GetModuleHandleA', \
                VirtualProtect, 'VirtualProtect', \
                lstrcmpA, 'lstrcmpA', \
                lstrcmpiA, 'lstrcmpiA'
import  user32, MessageBoxA, 'MessageBoxA'
import  msvcrt, printf, 'printf', \
                exit, 'exit'
```

#### Salida esperada
```
== El silenciador: MessageBoxA en la consola ==
  [silenciado] caja "Cuidado": Se va a formatear el disco. Seguro?
El programa cree que apretaron Aceptar (devolvio 1).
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
        invoke  GetModuleHandleA, 0
        mov     [base_propia], rax
        invoke  printf, t_titulo
        fastcall buscar_casillero, t_user32, t_mbox
        mov     r12, rax
        invoke  VirtualProtect, r12, 8, 4, permiso_viejo
        lea     rax, [falso_mbox]
        mov     [r12], rax              ; el gancho sobre MessageBoxA
        invoke  VirtualProtect, r12, 8, [permiso_viejo], permiso_viejo
        invoke  MessageBoxA, 0, t_aviso, t_cuidado, 0
        invoke  printf, f_devolvio, rax

        invoke  exit, 0
        endf

proc buscar_casillero uses rbx rsi rdi r12 r13
        mov     r12, rcx
        mov     r13, rdx
        mov     rbx, [base_propia]
        mov     eax, [rbx + 3Ch]
        add     rax, rbx
        mov     eax, [rax + 24 + 112 + 8]
        lea     rsi, [rbx + rax]
.dll:   mov     eax, [rsi + 12]
        test    eax, eax
        jz      .no_hay
        lea     rax, [rbx + rax]
        invoke  lstrcmpiA, r12, rax
        test    eax, eax
        jz      .esta
        add     rsi, 20
        jmp     .dll
.esta:  mov     eax, [rsi]
        lea     rdi, [rbx + rax]
        mov     eax, [rsi + 16]
        lea     rsi, [rbx + rax]
.fn:    mov     rax, [rdi]
        test    rax, rax
        jz      .no_hay
        bt      rax, 63
        jc      .sig
        lea     rax, [rbx + rax + 2]
        invoke  lstrcmpA, r13, rax
        test    eax, eax
        jz      .ok
.sig:   add     rdi, 8
        add     rsi, 8
        jmp     .fn
.ok:    mov     rax, rsi
        ret
.no_hay: xor    eax, eax
        ret
endp

; falso_MessageBoxA(RCX = ventana, RDX = texto, R8 = titulo, R9 = botones): lo escribe y devuelve IDOK (1).
falso_mbox:
        push    rbx
        sub     rsp, 32
        mov     rbx, r8                 ; el titulo
        mov     r8, rdx                 ; el texto
        mov     rdx, rbx
        lea     rcx, [f_mbox]
        call    [printf]
        mov     eax, 1                  ; IDOK: "la persona apreto Aceptar"
        add     rsp, 32
        pop     rbx
        ret

section '.data' data readable writeable
t_titulo    db '== El silenciador: MessageBoxA en la consola ==', 10, 0
t_user32    db 'USER32.DLL', 0
t_mbox      db 'MessageBoxA', 0
t_aviso     db 'Se va a formatear el disco. Seguro?', 0
t_cuidado   db 'Cuidado', 0
f_mbox      db '  [silenciado] caja "%s": %s', 10, 0
f_devolvio  db 'El programa cree que apretaron Aceptar (devolvio %d).', 10, 0
base_propia dq 0
permiso_viejo dd 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32, 'USER32.DLL', \
        msvcrt, 'MSVCRT.DLL'
import  kernel32, GetModuleHandleA, 'GetModuleHandleA', \
                VirtualProtect, 'VirtualProtect', \
                lstrcmpA, 'lstrcmpA', \
                lstrcmpiA, 'lstrcmpiA'
import  user32, MessageBoxA, 'MessageBoxA'
import  msvcrt, printf, 'printf', \
                exit, 'exit'
```

#### Al superarla
—La ventanita nunca apareció —dice Gheco— y el programa quedó re contento. —Igual que un botón de "Aceptar todo" —dice Nova—. Útil… y peligroso.

#### Imagen
- Una ventana de alerta se desvanece en humo cian; su texto reaparece ordenado en una consola. Supernova con un dedo sobre los labios.

### Micro-misión R03-N13-P8 · El Encargo del Gremio: el registro

```meta
lugar: El salon de los casilleros (orilla de Linux)
personajes: Supernova, Sinapsis
criatura: espectro
carta: RTLD_DEFAULT | el enlace perezoso: pedir la original por nombre, no por el casillero
recompensa: xp 20, oro 20
item: Lupa del Vigía
```

#### Escena
El Gremio quiere saber **qué archivos abre** un programa, sin cambiarle el código. —Un gancho sobre `fopen` que anote cada pedido —dice Nova—. Fácil. —Fácil con una trampa —dice Sinapsis.

#### Gheco sugiere
En Linux el casillero se llena **perezoso**: si guardás como "original" lo que tiene el casillero de `fopen` **antes** de que el programa la haya llamado, estás guardando el pedacito de la PLT que llama al cargador. La primera apertura anda; después el cargador **pisa tu gancho** y no anotás más.

El arreglo: pedir la original **por nombre**, con `dlsym(RTLD_DEFAULT, "fopen")`. `RTLD_DEFAULT` vale **0**.

Palabras nuevas de archivos: `fputs(texto, archivo)` escribe un texto en un archivo abierto; `fgets(buffer, tamaño, archivo)` lee una línea; `fclose(archivo)` lo cierra. Son las de C de siempre: acá lo importante es que **todas** pasan por el casillero de `fopen`, y por eso el registro las ve.

#### Desafío
Pedí la `fopen` original por nombre, no leyéndola del casillero.

#### Pasos
1. El programa de prueba abre `mapa.txt`, `tesoro.txt` (que no existe) y otra vez `mapa.txt`.
2. Ejecutá: con `mov rdi, [r12]` (leer el casillero perezoso) el programa falla o anota de menos.
3. Cambiá esa línea por `xor     edi, edi` (RTLD_DEFAULT): pedir la original **por nombre**.
4. Ejecutá: las 3 aperturas quedan anotadas.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn fopen
extrn fputs
extrn fgets
extrn fclose
extrn strcmp
extrn dlsym
extrn mprotect
extrn _DYNAMIC

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     rdi, [t_titulo]
        xor     eax, eax
        call    printf
        lea     rdi, [t_mapa]           ; dejar mapa.txt listo (en tu compu ya existe)
        lea     rsi, [t_w]
        call    fopen
        mov     rbx, rax
        lea     rdi, [t_contenido]
        mov     rsi, rbx
        call    fputs
        mov     rdi, rbx
        call    fclose
        mov     rdi, [r12]              ; MAL: el casillero perezoso (ver el bestiario)
        lea     rsi, [t_fopen]
        call    dlsym
        mov     [fopen_original], rax
        lea     rdi, [t_fopen]
        call    buscar_slot
        mov     r12, rax
        mov     rdi, r12
        and     rdi, -4096
        mov     esi, 4096
        mov     edx, 1 or 2
        call    mprotect
        lea     rax, [registro_fopen]
        mov     [r12], rax
        lea     rdi, [t_mapa]
        call    abrir_y_leer
        lea     rdi, [t_tesoro]
        call    abrir_y_leer
        lea     rdi, [t_mapa]
        call    abrir_y_leer
        mov     rax, [fopen_original]
        mov     [r12], rax
        lea     rdi, [f_total]
        mov     esi, [anotados]
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

; buscar_slot(RDI = nombre): devuelve en RAX la direccion del casillero en la GOT, o 0.
buscar_slot:
        push    r12
        push    r13
        push    r14
        push    r15
        push    rbx
        mov     r12, rdi
        lea     rsi, [_DYNAMIC]
        xor     ebx, ebx                ; RBX = tamano de JMPREL
        xor     r13d, r13d              ; R13 = JMPREL
.et:
        mov     rax, [rsi]
        mov     rdx, [rsi + 8]
        cmp     rax, 0                  ; DT_NULL: fin
        je      .rec
        cmp     rax, 2                  ; DT_PLTRELSZ
        cmove   rbx, rdx
        cmp     rax, 5                  ; DT_STRTAB
        cmove   r15, rdx
        cmp     rax, 6                  ; DT_SYMTAB
        cmove   r14, rdx
        cmp     rax, 23                 ; DT_JMPREL
        cmove   r13, rdx
        add     rsi, 16
        jmp     .et
.rec:
        add     rbx, r13                ; el final = comienzo + tamano
.reu:
        cmp     r13, rbx
        jae     .nh
        mov     eax, [r13 + 12]         ; el numero de simbolo
        imul    rax, rax, 24
        mov     eax, [r14 + rax]        ; st_name
        lea     rsi, [r15 + rax]
        mov     rdi, r12
        call    strcmp
        test    eax, eax
        jz      .enc
        add     r13, 24
        jmp     .reu
.enc:
        mov     rax, [r13]              ; r_offset: la direccion del casillero
        jmp     .f2
.nh:
        xor     eax, eax
.f2:
        pop     rbx
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        ret

; registro_fopen(RDI = nombre, RSI = modo): llama a la original y anota.
registro_fopen:
        push    rbx
        push    r12
        push    r13                     ; +ret = 32: alineada
        mov     rbx, rdi
        mov     r12, rsi
        call    qword [fopen_original]
        mov     r13, rax
        inc     dword [anotados]
        lea     rcx, [t_abierto]
        test    r13, r13
        jnz     .an
        lea     rcx, [t_null]
.an:    lea     rdi, [f_reg]
        mov     rsi, rbx                ; el nombre
        mov     rdx, rcx                ; "abierto" o "NULL"
        xor     eax, eax
        call    printf
        mov     rax, r13                ; devolver lo mismo que la original
        pop     r13
        pop     r12
        pop     rbx
        ret

; abrir_y_leer(RDI = nombre): fopen, fgets, fclose (lo de cualquier programa).
abrir_y_leer:
        push    rbx                     ; RBX = el archivo (FILE *)
        push    r12                     ; R12 = el nombre (se guarda: printf lo pisaria)
        sub     rsp, 8                  ; 2 push + la vuelta = 24: hay que alinear
        mov     r12, rdi
        lea     rdi, [f_abro]
        mov     rsi, r12
        xor     eax, eax
        call    printf
        mov     rdi, r12
        lea     rsi, [t_modo]
        call    fopen
        test    rax, rax
        jz      .no
        mov     rbx, rax
        lea     rdi, [linea]
        mov     esi, 128
        mov     rdx, rbx
        call    fgets
        lea     rdi, [f_linea]
        lea     rsi, [linea]
        xor     eax, eax
        call    printf
        mov     rdi, rbx
        call    fclose
        add     rsp, 8
        pop     r12
        pop     rbx
        ret
.no:    lea     rdi, [t_nohay]
        xor     eax, eax
        call    printf
        add     rsp, 8
        pop     r12
        pop     rbx
        ret

section '.data' writeable
t_titulo    db '== El registro del Gremio: cada fopen, anotado ==', 10, 10, 0
t_fopen     db 'fopen', 0
t_mapa      db 'mapa.txt', 0
t_tesoro    db 'tesoro.txt', 0
t_modo      db 'r', 0
t_w         db 'w', 0
t_contenido db 'Mapa del Gremio: el tesoro esta bajo el tercer roble', 0
t_abierto   db 'abierto', 0
t_null      db 'NULL', 0
f_abro      db 'Programa: abro %s', 10, 0
f_linea     db 'Programa: la primera linea es: %s', 10, 10, 0
t_nohay     db 'Programa: no lo pude abrir', 10, 10, 0
f_reg       db '  [registro] fopen("%s", "r") -> %s', 10, 0
f_total     db 'El registro anoto %d aperturas', 10, 0
fopen_original dq 0
anotados    dd 0
base_propia dq 0
info        rq 4
linea       rb 128

section '.note.GNU-stack'
```

#### Salida esperada
```
== El registro del Gremio: cada fopen, anotado ==

Programa: abro mapa.txt
  [registro] fopen("mapa.txt", "r") -> abierto
Programa: la primera linea es: Mapa del Gremio: el tesoro esta bajo el tercer roble

Programa: abro tesoro.txt
  [registro] fopen("tesoro.txt", "r") -> NULL
Programa: no lo pude abrir

Programa: abro mapa.txt
  [registro] fopen("mapa.txt", "r") -> abierto
Programa: la primera linea es: Mapa del Gremio: el tesoro esta bajo el tercer roble

El registro anoto 3 aperturas
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn fopen
extrn fputs
extrn fgets
extrn fclose
extrn strcmp
extrn dlsym
extrn mprotect
extrn _DYNAMIC

section '.text' executable
main:
        push    rbx
        push    r12
        push    r13
        lea     rdi, [t_titulo]
        xor     eax, eax
        call    printf
        lea     rdi, [t_mapa]           ; dejar mapa.txt listo (en tu compu ya existe)
        lea     rsi, [t_w]
        call    fopen
        mov     rbx, rax
        lea     rdi, [t_contenido]
        mov     rsi, rbx
        call    fputs
        mov     rdi, rbx
        call    fclose
        xor     edi, edi                ; RTLD_DEFAULT: la fopen de verdad, por nombre
        lea     rsi, [t_fopen]
        call    dlsym
        mov     [fopen_original], rax
        lea     rdi, [t_fopen]
        call    buscar_slot
        mov     r12, rax
        mov     rdi, r12
        and     rdi, -4096
        mov     esi, 4096
        mov     edx, 1 or 2
        call    mprotect
        lea     rax, [registro_fopen]
        mov     [r12], rax
        lea     rdi, [t_mapa]
        call    abrir_y_leer
        lea     rdi, [t_tesoro]
        call    abrir_y_leer
        lea     rdi, [t_mapa]
        call    abrir_y_leer
        mov     rax, [fopen_original]
        mov     [r12], rax
        lea     rdi, [f_total]
        mov     esi, [anotados]
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

; buscar_slot(RDI = nombre): devuelve en RAX la direccion del casillero en la GOT, o 0.
buscar_slot:
        push    r12
        push    r13
        push    r14
        push    r15
        push    rbx
        mov     r12, rdi
        lea     rsi, [_DYNAMIC]
        xor     ebx, ebx                ; RBX = tamano de JMPREL
        xor     r13d, r13d              ; R13 = JMPREL
.et:
        mov     rax, [rsi]
        mov     rdx, [rsi + 8]
        cmp     rax, 0                  ; DT_NULL: fin
        je      .rec
        cmp     rax, 2                  ; DT_PLTRELSZ
        cmove   rbx, rdx
        cmp     rax, 5                  ; DT_STRTAB
        cmove   r15, rdx
        cmp     rax, 6                  ; DT_SYMTAB
        cmove   r14, rdx
        cmp     rax, 23                 ; DT_JMPREL
        cmove   r13, rdx
        add     rsi, 16
        jmp     .et
.rec:
        add     rbx, r13                ; el final = comienzo + tamano
.reu:
        cmp     r13, rbx
        jae     .nh
        mov     eax, [r13 + 12]         ; el numero de simbolo
        imul    rax, rax, 24
        mov     eax, [r14 + rax]        ; st_name
        lea     rsi, [r15 + rax]
        mov     rdi, r12
        call    strcmp
        test    eax, eax
        jz      .enc
        add     r13, 24
        jmp     .reu
.enc:
        mov     rax, [r13]              ; r_offset: la direccion del casillero
        jmp     .f2
.nh:
        xor     eax, eax
.f2:
        pop     rbx
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        ret

; registro_fopen(RDI = nombre, RSI = modo): llama a la original y anota.
registro_fopen:
        push    rbx
        push    r12
        push    r13                     ; +ret = 32: alineada
        mov     rbx, rdi
        mov     r12, rsi
        call    qword [fopen_original]
        mov     r13, rax
        inc     dword [anotados]
        lea     rcx, [t_abierto]
        test    r13, r13
        jnz     .an
        lea     rcx, [t_null]
.an:    lea     rdi, [f_reg]
        mov     rsi, rbx                ; el nombre
        mov     rdx, rcx                ; "abierto" o "NULL"
        xor     eax, eax
        call    printf
        mov     rax, r13                ; devolver lo mismo que la original
        pop     r13
        pop     r12
        pop     rbx
        ret

; abrir_y_leer(RDI = nombre): fopen, fgets, fclose (lo de cualquier programa).
abrir_y_leer:
        push    rbx                     ; RBX = el archivo (FILE *)
        push    r12                     ; R12 = el nombre (se guarda: printf lo pisaria)
        sub     rsp, 8                  ; 2 push + la vuelta = 24: hay que alinear
        mov     r12, rdi
        lea     rdi, [f_abro]
        mov     rsi, r12
        xor     eax, eax
        call    printf
        mov     rdi, r12
        lea     rsi, [t_modo]
        call    fopen
        test    rax, rax
        jz      .no
        mov     rbx, rax
        lea     rdi, [linea]
        mov     esi, 128
        mov     rdx, rbx
        call    fgets
        lea     rdi, [f_linea]
        lea     rsi, [linea]
        xor     eax, eax
        call    printf
        mov     rdi, rbx
        call    fclose
        add     rsp, 8
        pop     r12
        pop     rbx
        ret
.no:    lea     rdi, [t_nohay]
        xor     eax, eax
        call    printf
        add     rsp, 8
        pop     r12
        pop     rbx
        ret

section '.data' writeable
t_titulo    db '== El registro del Gremio: cada fopen, anotado ==', 10, 10, 0
t_fopen     db 'fopen', 0
t_mapa      db 'mapa.txt', 0
t_tesoro    db 'tesoro.txt', 0
t_modo      db 'r', 0
t_w         db 'w', 0
t_contenido db 'Mapa del Gremio: el tesoro esta bajo el tercer roble', 0
t_abierto   db 'abierto', 0
t_null      db 'NULL', 0
f_abro      db 'Programa: abro %s', 10, 0
f_linea     db 'Programa: la primera linea es: %s', 10, 10, 0
t_nohay     db 'Programa: no lo pude abrir', 10, 10, 0
f_reg       db '  [registro] fopen("%s", "r") -> %s', 10, 0
f_total     db 'El registro anoto %d aperturas', 10, 0
fopen_original dq 0
anotados    dd 0
base_propia dq 0
info        rq 4
linea       rb 128

section '.note.GNU-stack'
```

#### Al superarla
—Tres aperturas, tres renglones —dice Nova—. Si lo hubiera sacado del casillero, el cargador me borraba el gancho y ni me enteraba. El Fantasma del bestiario.

#### Imagen
- Supernova con un libro de registro donde se escriben solas tres líneas; al lado, un casillero con un hilo que se desvanece (el gancho perezoso).

## R03-N14 · La Inyección: meter una biblioteca en OTRO proceso (`CreateRemoteThread` y `ptrace`)

```meta
tipo: tema
criatura: espectro
padre: R03-N13
precio: 0
temas: seg.inyeccion
usa: seg.ganchos, maq.bibliotecas, maq.ejecutables, maq.direcciones
```

### Crónica

En el nodo anterior el Espectro tenía trampa: el gancho lo ponía el propio programa, desde adentro. —Un intruso de verdad está **afuera** —dice Sinapsis—. No puede tocar tu código ni tus etiquetas. Lo único que tiene es tu número de proceso… y el permiso del sistema.

Nova arma un pueblo de prueba, **la aldea**: un programa que anuncia cada turno y espera un Enter, y no sabe nada de espectros. Después aprende a hacer lo que hacen los depuradores, los *trainers* de los juegos y el malware: **congelar otro proceso, escribir en su memoria y obligarlo a cargar una biblioteca**. Y, para cerrar, arma un **guardián** que se dé cuenta y una **defensa** que directamente no lo deja entrar.

> **Laboratorio cerrado.** Todo se hace sobre **la aldea, un programa propio lanzado por nosotros**. En una PC real, Windows Defender y otros antivirus **van a marcar** el inyector de Windows: `VirtualAllocEx` + `WriteProcessMemory` + `CreateRemoteThread` es exactamente lo que buscan. No es un falso positivo: es lo que hace. Se prueba en una máquina virtual o con Wine; no se usa contra programas ajenos. Acá corre todo en el tablero, sin tocar tu sistema.

### Objetivos

Meter una biblioteca en **otro** proceso sin que ese proceso tenga una sola línea preparada para eso. En **Windows**, con `VirtualAllocEx` + `WriteProcessMemory` + `CreateRemoteThread(LoadLibraryA)`. En **Linux**, con `ptrace`: congelar la aldea, ubicar su `dlopen` a pesar del ASLR y teledirigirla para que lo llame. Después: un **entrenador** que cambia la memoria de otro proceso sin cargarle nada (Linux y Windows), un **guardián** que detecta el módulo intruso (`dl_iterate_phdr` y Toolhelp) y una **defensa** (`prctl`) que bloquea el enganche.

### Antes de empezar

- Lanzar un proceso y hablarle por **tuberías** (el nodo de procesos): así el inyector sabe en qué momento está la aldea.
- El gancho de la IAT/GOT, la función falsa y **el enlace perezoso** (N13): la biblioteca inyectada hace eso, pero desde adentro del otro proceso.
- Cargar una biblioteca con el programa andando (`LoadLibraryA`, `dlopen`) y armar una `.so` / una DLL con función de arranque (`DllMain`, `-Wl,-init`).

### Explicación

#### Los tres programas
Por sistema hay tres archivos, armados en la misma carpeta:

| | Linux | Windows |
|---|---|---|
| La víctima | `aldea` | `aldea.exe` |
| Lo que se inyecta | `libinyectado.so` | `espectro.dll` |
| El inyector (Nova) | `main` | `main.exe` |

**La aldea** anuncia un turno con `puts` («Aldea: turno 1, todo en orden») y espera un Enter. **Nova** la lanza con dos tuberías (como en procesos): por una le «aprieta Enter», por la otra lee lo que la aldea escribe y lo muestra con `aldea>` adelante. Así Nova sabe **exactamente** cuándo la aldea está quieta esperando: ahí ataca.

#### Lo que se inyecta: una biblioteca que se ejecuta sola
Una biblioteca tiene una función que el cargador ejecuta **al cargarla**: `DllMain` (motivo `DLL_PROCESS_ATTACH`) en Windows, la función de arranque (`-Wl,-init,iniciar`) en Linux. Ahí adentro, el espectro hace lo del N13 pero **sobre el programa que lo cargó**: busca el casillero de `puts` en la IAT/GOT de la **aldea** y lo cambia por el suyo. Al final escribe `[espectro] entre en la aldea y cambie su puts` en la salida **de la aldea**: Nova lo lee por la tubería, como prueba de que el código corrió **adentro del otro proceso**.

#### Windows: un hilo ajeno que ejecuta `LoadLibraryA`
Nova pide memoria en la aldea (`VirtualAllocEx`), escribe ahí la **ruta completa** de la DLL (`WriteProcessMemory`) y crea **un hilo nuevo en la aldea** (`CreateRemoteThread`) que arranca en `LoadLibraryA` con esa ruta. `KERNEL32.DLL` está en el mismo lugar en todos los procesos, así que la dirección de `LoadLibraryA` de Nova sirve allá. La aldea no se congela: el hilo corre al mismo tiempo que el principal.

#### Linux: `ptrace`, congelar y teledirigir
No hay «crear un hilo en otro proceso». Hay `ptrace`: congelar la aldea (`PTRACE_ATTACH`), guardar sus registros (`PTRACE_GETREGS`), ubicar su `dlopen` (la libc se carga en otro lugar por el **ASLR**, pero `dlopen` está a distancia fija del arranque: se calcula con `/proc/PID/maps`), escribirle la ruta en la pila (`PTRACE_POKEDATA`), cambiarle los registros para que llame a `dlopen` (`PTRACE_SETREGS`, con la vuelta a 0) y soltarla (`PTRACE_CONT` → `SIGSEGV` al volver a 0 → `PTRACE_SETREGS` de vuelta + `PTRACE_DETACH`).

#### Sin cargar nada: el entrenador
A veces no hace falta una biblioteca: alcanza con **cambiarle la memoria** a la aldea. En Linux, por `/proc/PID/mem` (su memoria como un archivo) después de congelarla. En Windows, con `VirtualQueryEx` + `WriteProcessMemory`, sin congelarla. El texto nuevo tiene que medir **lo mismo** que el viejo.

#### Darse cuenta, y no dejar entrar
Un **guardián** cuenta sus módulos y desconfía de lo nuevo: `dl_iterate_phdr` en Linux, `CreateToolhelp32Snapshot` (Toolhelp) en Windows. Así trabajan los antitrampas y los antivirus. Y una **defensa** mejor todavía: `prctl(PR_SET_DUMPABLE, 0)` le dice al sistema que a este proceso **nadie lo engancha** con `ptrace` — el inyector de Linux rebota antes de empezar.

### Referencias

- [`ptrace`](https://man7.org/linux/man-pages/man2/ptrace.2.html) · cómo un proceso controla a otro: así trabajan los depuradores · el manual de Linux, en inglés
- [`CreateRemoteThread`](https://learn.microsoft.com/es-es/windows/win32/api/processthreadsapi/nf-processthreadsapi-createremotethread) · un hilo en otro proceso · Microsoft
- [La biblioteca Toolhelp](https://learn.microsoft.com/es-es/windows/win32/toolhelp/tool-help-library) · ver los procesos y sus módulos · Microsoft
- [`dl_iterate_phdr`](https://man7.org/linux/man-pages/man3/dl_iterate_phdr.3.html) · qué bibliotecas tiene cargadas un programa · el manual de Linux, en inglés

### Micro-misión R03-N14-P1 · Windows: el hilo ajeno

```meta
lugar: La aldea (orilla de Windows)
personajes: Supernova, Sinapsis
criatura: espectro
carta: CreateRemoteThread | crear un hilo que arranca en una funcion de un dato, adentro de OTRO proceso
recompensa: xp 20, oro 20
```

#### Escena
La aldea anuncia su turno y espera un Enter, tranquila. Nova la lanzó ella misma, con dos tuberías: por una le aprieta Enter, por la otra escucha lo que dice. —No le toqué ni una línea —dice Nova—. Solo tengo su número de proceso… y el permiso del sistema.

#### Gheco sugiere
Para meter una biblioteca en **otro** proceso en Windows, Nova hace tres cosas sobre la aldea (el primer dato de cada función es la **manija del proceso**, la que devolvió `CreateProcessA`):

1. **`VirtualAllocEx`**: pedir memoria **adentro de la aldea** (como `VirtualAlloc`, pero en otro proceso).
2. **`WriteProcessMemory`**: escribir ahí la **ruta completa** de `espectro.dll`. Tiene que estar en la memoria **de la aldea**: una dirección de Nova, allá, no significa nada.
3. **`CreateRemoteThread`**: crear un **hilo nuevo adentro de la aldea** que empiece en `LoadLibraryA`, con la ruta como su único dato.

El truco es el **encaje**: un hilo empieza en una función que recibe **un** dato, y `LoadLibraryA(ruta)` es exactamente eso. Por eso el hilo arranca en `LoadLibraryA` y recibe la ruta. La aldea **no se congela**: el hilo nuevo corre al mismo tiempo que el principal (que sigue esperando el Enter), porque un proceso puede tener muchos hilos y todos comparten la memoria.

¿Por qué sirve la dirección de `LoadLibraryA` **de Nova** en la aldea? Porque `KERNEL32.DLL` se carga en el **mismo lugar en todos los procesos** (Windows lo elige una vez por arranque). La misma función, en el mismo lugar.

Palabras nuevas: `VirtualAllocEx` / `WriteProcessMemory` / `CreateRemoteThread` son las versiones «en otro proceso» de `VirtualAlloc`, un `mov` y crear un hilo; la primera manija que reciben dice **sobre qué proceso** trabajan. `GetProcAddress(módulo, "nombre")` busca una función por su nombre dentro de una DLL ya cargada y devuelve su dirección.

#### Desafío
El hilo remoto tiene que **arrancar en `LoadLibraryA`** (que quedó en `RSI`), con la ruta (`RBX`) como su dato. El código inicial lo hace arrancar en la ruta.

#### Pasos
1. Ejecutá: el hilo arranca en la ruta (un texto, no código) y no carga nada; no aparece el espectro.
2. Buscá `CreateRemoteThread, [proceso.hProcess], 0, 0, rbx, rbx, 0, 0`.
3. El 4.º dato es **dónde arranca el hilo**: cambiá el primer `rbx` por `rsi` (la dirección de `LoadLibraryA`).
4. Tiene que quedar `..., 0, 0, rsi, rbx, 0, 0`. Ejecutá: ahora el espectro entra en la aldea.

#### Archivo
main.asm

#### Código inicial
```asm
; 33 - Inyeccion (Windows): Nova lanza la aldea y le hace cargar espectro.dll creando un hilo
; ADENTRO de ella (CreateRemoteThread) que ejecuta LoadLibraryA. La DLL intercepta su puts.
; Ensamblar:  fasm2 main.asm main.exe     Ejecutar:  main.exe
;             (con aldea.exe y espectro.dll armados en la misma carpeta)
; usa: aldea.exe
format PE64 console 5.0
entry inicio
include 'win64a.inc'

INFINITE            = 0FFFFFFFFh
HANDLE_FLAG_INHERIT = 1
MEM_COMMIT_RESERVE  = 1000h + 2000h     ; MEM_COMMIT + MEM_RESERVE: reservar Y darle memoria de verdad
MEM_RELEASE         = 8000h
PAGE_READWRITE      = 4

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  printf, t_titulo
        invoke  fflush, 0

        ; [1] lanzar la aldea con dos tuberias: su teclado y su pantalla (31)
        invoke  CreatePipe, aldea_lee, nova_escribe, seguridad, 0
        invoke  CreatePipe, nova_lee, aldea_escribe, seguridad, 0
        invoke  SetHandleInformation, [nova_escribe], HANDLE_FLAG_INHERIT, 0   ; las puntas de Nova
        invoke  SetHandleInformation, [nova_lee], HANDLE_FLAG_INHERIT, 0       ; no se heredan
        mov     [arranque.cb], sizeof.STARTUPINFO
        mov     [arranque.dwFlags], STARTF_USESTDHANDLES
        mov     rax, [aldea_lee]
        mov     [arranque.hStdInput], rax
        mov     rax, [aldea_escribe]
        mov     [arranque.hStdOutput], rax
        mov     [arranque.hStdError], rax
        invoke  CreateProcessA, 0, t_aldea, 0, 0, TRUE, 0, 0, 0, arranque, proceso
        test    eax, eax
        jz      .error
        invoke  CloseHandle, [aldea_lee]        ; esas puntas son de la aldea
        invoke  CloseHandle, [aldea_escribe]

        fastcall escuchar               ; "Aldea: turno 1, todo en orden"

        ; [2] la inyeccion
        fastcall inyectar
        test    eax, eax
        jnz     .error
        fastcall escuchar               ; lo que dice el espectro al entrar

        ; [3] la aldea sigue sola: dos Enter, y despues se le cierra el teclado
        fastcall apretar_enter
        fastcall escuchar
        fastcall apretar_enter
        fastcall escuchar
        invoke  CloseHandle, [nova_escribe]
        fastcall escuchar

        invoke  WaitForSingleObject, [proceso.hProcess], INFINITE
        invoke  GetExitCodeProcess, [proceso.hProcess], codigo
        invoke  printf, f_termino, [codigo]
        invoke  CloseHandle, [proceso.hThread]
        invoke  CloseHandle, [proceso.hProcess]
        invoke  exit, 0
.error:
        invoke  GetLastError
        invoke  printf, f_error, rax
        invoke  exit, 1
        endf

; escuchar: lee un renglon de la aldea (de a un byte, hasta el fin de linea) y lo muestra
proc escuchar uses rbx
        xor     ebx, ebx
.letra: lea     rdx, [renglon + rbx]
        invoke  ReadFile, [nova_lee], rdx, 1, leidos, 0
        test    eax, eax
        jz      .fin
        cmp     [leidos], 0
        je      .fin
        mov     al, [renglon + rbx]
        cmp     al, 13                  ; el 13 del fin de linea de Windows: no se guarda
        je      .letra
        inc     ebx
        cmp     al, 10
        je      .fin
        cmp     ebx, 254
        jb      .letra
.fin:   test    ebx, ebx
        jz      .nada
        mov     byte [renglon + rbx], 0
        invoke  printf, f_aldea, renglon
.nada:  ret
endp

; apretar_enter: un Enter en el teclado de la aldea
proc apretar_enter
        invoke  printf, t_enter
        invoke  WriteFile, [nova_escribe], t_salto, 1, leidos, 0
        ret
endp

; inyectar: devuelve EAX = 0 si salio bien
proc inyectar uses rbx rsi
        ; [a] la ruta COMPLETA de la DLL: la aldea la va a buscar desde su propia carpeta
        invoke  GetFullPathNameA, t_dll, 260, ruta, 0
        mov     esi, eax
        inc     esi                     ; RSI = el largo, con el 0 del final

        ; [b] pedir memoria ADENTRO de la aldea y escribir ahi la ruta
        invoke  VirtualAllocEx, [proceso.hProcess], 0, 4096, MEM_COMMIT_RESERVE, PAGE_READWRITE
        test    rax, rax
        jz      .fallo
        mov     rbx, rax                ; RBX = la direccion, en la memoria de la ALDEA
        invoke  WriteProcessMemory, [proceso.hProcess], rbx, ruta, rsi, 0
        test    eax, eax
        jz      .fallo
        invoke  printf, t_escribi

        ; [c] la direccion de LoadLibraryA: KERNEL32.DLL esta en el MISMO lugar en todos los procesos
        ;     (se elige una vez por arranque de Windows), asi que la nuestra sirve para la aldea
        invoke  GetModuleHandleA, t_kernel32
        invoke  GetProcAddress, rax, t_loadlibrary
        mov     rsi, rax

        ; [d] un hilo NUEVO adentro de la aldea, que empieza en LoadLibraryA(ruta)
        invoke  CreateRemoteThread, [proceso.hProcess], 0, 0, rbx, rbx, 0, 0
        test    rax, rax
        jz      .fallo
        mov     rsi, rax                ; RSI = el hilo
        invoke  printf, t_hilo
        invoke  WaitForSingleObject, rsi, INFINITE
        invoke  GetExitCodeThread, rsi, codigo          ; lo que devolvio LoadLibraryA (32 bits)
        invoke  CloseHandle, rsi
        invoke  VirtualFreeEx, [proceso.hProcess], rbx, 0, MEM_RELEASE  ; la ruta ya no hace falta
        cmp     [codigo], 0
        je      .no_cargo
        invoke  printf, t_cargada
        xor     eax, eax
        ret
.no_cargo:
        invoke  printf, t_no_cargada
.fallo: mov     eax, 1
        ret
endp

section '.data' data readable writeable
t_titulo    db '== Nova inyecta al espectro en la aldea (CreateRemoteThread + LoadLibraryA) ==', 10, 'Lanzo aldea.exe', 10, 0
t_aldea     db 'aldea.exe', 0
t_dll       db 'espectro.dll', 0
t_kernel32  db 'KERNEL32.DLL', 0
t_loadlibrary db 'LoadLibraryA', 0
f_aldea     db '  aldea> %s', 0
t_enter     db 'Nova aprieta Enter', 10, 0
t_salto     db 10
t_escribi   db 'Nova pide memoria en la aldea (VirtualAllocEx) y escribe la ruta de espectro.dll', 10, \
               '  (WriteProcessMemory)', 10, 0
t_hilo      db 'Nova crea un hilo en la aldea (CreateRemoteThread) que ejecuta LoadLibraryA(ruta)', 10, 0
t_cargada   db '  el hilo termino: LoadLibraryA devolvio una manija, la DLL quedo cargada', 10, 0
t_no_cargada db '  LoadLibraryA devolvio 0: no pudo cargar la DLL', 10, 0
f_termino   db 'La aldea termino con el codigo %d', 10, 0
f_error     db 'Algo fallo: error %d', 10, 0
seguridad   dd 24, 0
            dq 0
            dd TRUE, 0                  ; SECURITY_ATTRIBUTES con bInheritHandle = TRUE (31)
aldea_lee   dq 0
nova_escribe dq 0
nova_lee    dq 0
aldea_escribe dq 0
leidos      dd 0
codigo      dd 0
arranque    STARTUPINFO
proceso     PROCESS_INFORMATION
ruta        rb 260
renglon     rb 256

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt,   'MSVCRT.DLL'
import  kernel32, CreateProcessA, 'CreateProcessA', CreatePipe, 'CreatePipe', \
                  SetHandleInformation, 'SetHandleInformation', ReadFile, 'ReadFile', \
                  WriteFile, 'WriteFile', CloseHandle, 'CloseHandle', \
                  WaitForSingleObject, 'WaitForSingleObject', GetExitCodeProcess, 'GetExitCodeProcess', \
                  GetExitCodeThread, 'GetExitCodeThread', GetLastError, 'GetLastError', \
                  GetFullPathNameA, 'GetFullPathNameA', VirtualAllocEx, 'VirtualAllocEx', \
                  VirtualFreeEx, 'VirtualFreeEx', WriteProcessMemory, 'WriteProcessMemory', \
                  CreateRemoteThread, 'CreateRemoteThread', GetModuleHandleA, 'GetModuleHandleA', \
                  GetProcAddress, 'GetProcAddress'
import  msvcrt,   printf, 'printf', fflush, 'fflush', exit, 'exit'
```

#### Archivos
aldea.asm
```asm
; 33 - La aldea (Windows): la VICTIMA, un programa comun y corriente. Anuncia cada turno con puts
; y espera un Enter. No sabe nada de espectros. (La lanza y la maneja main.asm, el inyector.)
; Ensamblar:  fasm2 aldea.asm aldea.exe    Ejecutar:  aldea.exe
; programa: aldea.exe
format PE64 console 5.0
entry inicio
include 'win64a.inc'

TURNOS = 3

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetStdHandle, STD_INPUT_HANDLE
        mov     r12, rax                ; R12 = el teclado (o la tuberia que lo reemplace)
        mov     ebx, 1                  ; RBX = el turno
.turno:
        lea     rdi, [linea]            ; "Aldea: turno N, todo en orden"
        lea     rsi, [t_turno]
.copiar:
        lodsb
        cmp     al, '#'
        jne     .poner
        lea     eax, [ebx + '0']
.poner: stosb
        test    al, al
        jnz     .copiar
        invoke  puts, linea             ; [1] el anuncio: lo que el espectro va a interceptar
        invoke  fflush, 0               ; [2] la salida es una tuberia: mandarla YA (31)
        invoke  ReadFile, r12, linea, 64, leidos, 0     ; [3] esperar un Enter
        test    eax, eax
        jz      .fin                    ; no hay mas entrada (la tuberia se cerro)
        cmp     [leidos], 0
        je      .fin
        inc     ebx
        cmp     ebx, TURNOS
        jbe     .turno
.fin:   invoke  puts, t_dormir
        invoke  exit, 0
        endf

section '.data' data readable writeable
t_turno     db 'Aldea: turno #, todo en orden', 0
t_dormir    db 'Aldea: no hay mas turnos, me voy a dormir', 0
leidos      dd 0
linea       rb 64

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt,   'MSVCRT.DLL'
import  kernel32, GetStdHandle, 'GetStdHandle', ReadFile, 'ReadFile'
import  msvcrt,   puts, 'puts', fflush, 'fflush', exit, 'exit'
```

espectro.asm
```asm
; 33 - El espectro inyectado (Windows): la DLL que main.asm le hace cargar a la aldea con
; CreateRemoteThread + LoadLibraryA. Al cargarse, Windows llama a su DllMain: ahi busca el casillero
; de puts en la IAT del programa que la cargo y pone su propia funcion (la tecnica del 32, desde adentro).
; Ensamblar:  fasm2 espectro.asm espectro.dll
; biblioteca: espectro.dll
format PE64 DLL
entry DllMain
include 'win64a.inc'

PAGE_READWRITE     = 4
DLL_PROCESS_ATTACH = 1

section '.text' code readable executable

; BOOL DllMain(dll, motivo, reservado): RCX, RDX, R8. Se ejecuta en el hilo que hizo LoadLibraryA:
; aca, el hilo que el inyector creo ADENTRO de la aldea
proc DllMain uses r12
        cmp     edx, DLL_PROCESS_ATTACH ; [1] solo al cargarse
        jne     .listo
        invoke  GetModuleHandleA, 0     ; [2] GetModuleHandleA(0) = el .exe del PROCESO: la aldea
        mov     [base_propia], rax      ;     (no esta DLL)
        fastcall buscar_casillero, t_msvcrt, t_puts
        test    rax, rax
        jz      .listo
        mov     r12, rax
        invoke  VirtualProtect, r12, 8, PAGE_READWRITE, permiso_viejo
        mov     rax, [r12]              ; [3] en Windows la IAT ya esta llena: el original esta ahi
        mov     [original], rax
        lea     rax, [espectro_puts]
        mov     [r12], rax
        invoke  VirtualProtect, r12, 8, [permiso_viejo], permiso_viejo
        invoke  printf, t_entre         ; [4] avisar (en la salida de la aldea: lo ve el inyector)
        invoke  fflush, 0
.listo: mov     eax, 1                  ; TRUE: "cargame"
        ret
endp

; espectro_puts: el puts falso (como en el 32)
espectro_puts:
        push    rbx
        sub     rsp, 32
        mov     rbx, rcx
        lea     rcx, [t_marca]
        call    [printf]
        mov     rcx, rbx
        call    [original]
        add     rsp, 32
        pop     rbx
        ret

; buscar_casillero(dll, funcion): RCX = nombre de la DLL, RDX = nombre de la funcion.
; Devuelve en RAX la direccion de su casillero en la IAT, o 0. Recorre el propio programa en memoria:
;   base + [base + 3Ch] = la cabecera PE; PE + 144 = el directorio de importaciones (su RVA)
;   descriptores de 20 bytes, uno por DLL: +0 nombres (OriginalFirstThunk), +12 nombre de la DLL,
;   +16 casilleros (FirstThunk). Las dos tablas van en paralelo, de a 8 bytes, hasta un 0.
proc buscar_casillero uses rbx rsi rdi r12 r13
        mov     r12, rcx
        mov     r13, rdx
        mov     rbx, [base_propia]      ; todas las direcciones de la cabecera son RVA: base + RVA
        mov     eax, [rbx + 3Ch]        ; e_lfanew: donde empieza la cabecera PE (14)
        add     rax, rbx
        mov     eax, [rax + 24 + 112 + 8]   ; cabecera opcional (24) -> directorios (112) -> el 2.o
        test    eax, eax
        jz      .no_hay
        lea     rsi, [rbx + rax]        ; RSI = el primer descriptor
.dll:   mov     eax, [rsi + 12]
        test    eax, eax
        jz      .no_hay                 ; el descriptor vacio marca el final
        lea     rax, [rbx + rax]
        invoke  lstrcmpiA, r12, rax     ; los nombres de DLL no distinguen mayusculas
        test    eax, eax
        jz      .esta_la_dll
        add     rsi, 20
        jmp     .dll
.esta_la_dll:
        mov     eax, [rsi]              ; RDI = la tabla de NOMBRES
        lea     rdi, [rbx + rax]
        mov     eax, [rsi + 16]         ; RSI = la tabla de CASILLEROS (la IAT)
        lea     rsi, [rbx + rax]
.funcion:
        mov     rax, [rdi]
        test    rax, rax
        jz      .no_hay
        bt      rax, 63                 ; bit 63 = importada por numero, no por nombre
        jc      .siguiente
        lea     rax, [rbx + rax + 2]    ; RVA de { pista (2 bytes), nombre }
        invoke  lstrcmpA, r13, rax
        test    eax, eax
        jz      .encontrada
.siguiente:
        add     rdi, 8
        add     rsi, 8
        jmp     .funcion
.encontrada:
        mov     rax, rsi
        ret
.no_hay:
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
t_msvcrt    db 'MSVCRT.DLL', 0
t_puts      db 'puts', 0
t_marca     db '[espectro] ', 0
t_entre     db '[espectro] entre en la aldea y cambie su puts', 10, 0
base_propia dq 0
original    dq 0
permiso_viejo dd 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt,   'MSVCRT.DLL'
import  kernel32, GetModuleHandleA, 'GetModuleHandleA', VirtualProtect, 'VirtualProtect', \
                  lstrcmpA, 'lstrcmpA', lstrcmpiA, 'lstrcmpiA'
import  msvcrt,   printf, 'printf', fflush, 'fflush'

section '.reloc' fixups data readable discardable   ; la DLL puede caer en cualquier lugar (26)
```

#### Salida esperada
```
== Nova inyecta al espectro en la aldea (CreateRemoteThread + LoadLibraryA) ==
Lanzo aldea.exe
  aldea> Aldea: turno 1, todo en orden
Nova pide memoria en la aldea (VirtualAllocEx) y escribe la ruta de espectro.dll
  (WriteProcessMemory)
Nova crea un hilo en la aldea (CreateRemoteThread) que ejecuta LoadLibraryA(ruta)
  el hilo termino: LoadLibraryA devolvio una manija, la DLL quedo cargada
  aldea> [espectro] entre en la aldea y cambie su puts
Nova aprieta Enter
  aldea> [espectro] Aldea: turno 2, todo en orden
Nova aprieta Enter
  aldea> [espectro] Aldea: turno 3, todo en orden
  aldea> [espectro] Aldea: no hay mas turnos, me voy a dormir
La aldea termino con el codigo 0
```

#### Solución
```asm
; 33 - Inyeccion (Windows): Nova lanza la aldea y le hace cargar espectro.dll creando un hilo
; ADENTRO de ella (CreateRemoteThread) que ejecuta LoadLibraryA. La DLL intercepta su puts.
; Ensamblar:  fasm2 main.asm main.exe     Ejecutar:  main.exe
;             (con aldea.exe y espectro.dll armados en la misma carpeta)
; usa: aldea.exe
format PE64 console 5.0
entry inicio
include 'win64a.inc'

INFINITE            = 0FFFFFFFFh
HANDLE_FLAG_INHERIT = 1
MEM_COMMIT_RESERVE  = 1000h + 2000h     ; MEM_COMMIT + MEM_RESERVE: reservar Y darle memoria de verdad
MEM_RELEASE         = 8000h
PAGE_READWRITE      = 4

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  printf, t_titulo
        invoke  fflush, 0

        ; [1] lanzar la aldea con dos tuberias: su teclado y su pantalla (31)
        invoke  CreatePipe, aldea_lee, nova_escribe, seguridad, 0
        invoke  CreatePipe, nova_lee, aldea_escribe, seguridad, 0
        invoke  SetHandleInformation, [nova_escribe], HANDLE_FLAG_INHERIT, 0   ; las puntas de Nova
        invoke  SetHandleInformation, [nova_lee], HANDLE_FLAG_INHERIT, 0       ; no se heredan
        mov     [arranque.cb], sizeof.STARTUPINFO
        mov     [arranque.dwFlags], STARTF_USESTDHANDLES
        mov     rax, [aldea_lee]
        mov     [arranque.hStdInput], rax
        mov     rax, [aldea_escribe]
        mov     [arranque.hStdOutput], rax
        mov     [arranque.hStdError], rax
        invoke  CreateProcessA, 0, t_aldea, 0, 0, TRUE, 0, 0, 0, arranque, proceso
        test    eax, eax
        jz      .error
        invoke  CloseHandle, [aldea_lee]        ; esas puntas son de la aldea
        invoke  CloseHandle, [aldea_escribe]

        fastcall escuchar               ; "Aldea: turno 1, todo en orden"

        ; [2] la inyeccion
        fastcall inyectar
        test    eax, eax
        jnz     .error
        fastcall escuchar               ; lo que dice el espectro al entrar

        ; [3] la aldea sigue sola: dos Enter, y despues se le cierra el teclado
        fastcall apretar_enter
        fastcall escuchar
        fastcall apretar_enter
        fastcall escuchar
        invoke  CloseHandle, [nova_escribe]
        fastcall escuchar

        invoke  WaitForSingleObject, [proceso.hProcess], INFINITE
        invoke  GetExitCodeProcess, [proceso.hProcess], codigo
        invoke  printf, f_termino, [codigo]
        invoke  CloseHandle, [proceso.hThread]
        invoke  CloseHandle, [proceso.hProcess]
        invoke  exit, 0
.error:
        invoke  GetLastError
        invoke  printf, f_error, rax
        invoke  exit, 1
        endf

; escuchar: lee un renglon de la aldea (de a un byte, hasta el fin de linea) y lo muestra
proc escuchar uses rbx
        xor     ebx, ebx
.letra: lea     rdx, [renglon + rbx]
        invoke  ReadFile, [nova_lee], rdx, 1, leidos, 0
        test    eax, eax
        jz      .fin
        cmp     [leidos], 0
        je      .fin
        mov     al, [renglon + rbx]
        cmp     al, 13                  ; el 13 del fin de linea de Windows: no se guarda
        je      .letra
        inc     ebx
        cmp     al, 10
        je      .fin
        cmp     ebx, 254
        jb      .letra
.fin:   test    ebx, ebx
        jz      .nada
        mov     byte [renglon + rbx], 0
        invoke  printf, f_aldea, renglon
.nada:  ret
endp

; apretar_enter: un Enter en el teclado de la aldea
proc apretar_enter
        invoke  printf, t_enter
        invoke  WriteFile, [nova_escribe], t_salto, 1, leidos, 0
        ret
endp

; inyectar: devuelve EAX = 0 si salio bien
proc inyectar uses rbx rsi
        ; [a] la ruta COMPLETA de la DLL: la aldea la va a buscar desde su propia carpeta
        invoke  GetFullPathNameA, t_dll, 260, ruta, 0
        mov     esi, eax
        inc     esi                     ; RSI = el largo, con el 0 del final

        ; [b] pedir memoria ADENTRO de la aldea y escribir ahi la ruta
        invoke  VirtualAllocEx, [proceso.hProcess], 0, 4096, MEM_COMMIT_RESERVE, PAGE_READWRITE
        test    rax, rax
        jz      .fallo
        mov     rbx, rax                ; RBX = la direccion, en la memoria de la ALDEA
        invoke  WriteProcessMemory, [proceso.hProcess], rbx, ruta, rsi, 0
        test    eax, eax
        jz      .fallo
        invoke  printf, t_escribi

        ; [c] la direccion de LoadLibraryA: KERNEL32.DLL esta en el MISMO lugar en todos los procesos
        ;     (se elige una vez por arranque de Windows), asi que la nuestra sirve para la aldea
        invoke  GetModuleHandleA, t_kernel32
        invoke  GetProcAddress, rax, t_loadlibrary
        mov     rsi, rax

        ; [d] un hilo NUEVO adentro de la aldea, que empieza en LoadLibraryA(ruta)
        invoke  CreateRemoteThread, [proceso.hProcess], 0, 0, rsi, rbx, 0, 0
        test    rax, rax
        jz      .fallo
        mov     rsi, rax                ; RSI = el hilo
        invoke  printf, t_hilo
        invoke  WaitForSingleObject, rsi, INFINITE
        invoke  GetExitCodeThread, rsi, codigo          ; lo que devolvio LoadLibraryA (32 bits)
        invoke  CloseHandle, rsi
        invoke  VirtualFreeEx, [proceso.hProcess], rbx, 0, MEM_RELEASE  ; la ruta ya no hace falta
        cmp     [codigo], 0
        je      .no_cargo
        invoke  printf, t_cargada
        xor     eax, eax
        ret
.no_cargo:
        invoke  printf, t_no_cargada
.fallo: mov     eax, 1
        ret
endp

section '.data' data readable writeable
t_titulo    db '== Nova inyecta al espectro en la aldea (CreateRemoteThread + LoadLibraryA) ==', 10, 'Lanzo aldea.exe', 10, 0
t_aldea     db 'aldea.exe', 0
t_dll       db 'espectro.dll', 0
t_kernel32  db 'KERNEL32.DLL', 0
t_loadlibrary db 'LoadLibraryA', 0
f_aldea     db '  aldea> %s', 0
t_enter     db 'Nova aprieta Enter', 10, 0
t_salto     db 10
t_escribi   db 'Nova pide memoria en la aldea (VirtualAllocEx) y escribe la ruta de espectro.dll', 10, \
               '  (WriteProcessMemory)', 10, 0
t_hilo      db 'Nova crea un hilo en la aldea (CreateRemoteThread) que ejecuta LoadLibraryA(ruta)', 10, 0
t_cargada   db '  el hilo termino: LoadLibraryA devolvio una manija, la DLL quedo cargada', 10, 0
t_no_cargada db '  LoadLibraryA devolvio 0: no pudo cargar la DLL', 10, 0
f_termino   db 'La aldea termino con el codigo %d', 10, 0
f_error     db 'Algo fallo: error %d', 10, 0
seguridad   dd 24, 0
            dq 0
            dd TRUE, 0                  ; SECURITY_ATTRIBUTES con bInheritHandle = TRUE (31)
aldea_lee   dq 0
nova_escribe dq 0
nova_lee    dq 0
aldea_escribe dq 0
leidos      dd 0
codigo      dd 0
arranque    STARTUPINFO
proceso     PROCESS_INFORMATION
ruta        rb 260
renglon     rb 256

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt,   'MSVCRT.DLL'
import  kernel32, CreateProcessA, 'CreateProcessA', CreatePipe, 'CreatePipe', \
                  SetHandleInformation, 'SetHandleInformation', ReadFile, 'ReadFile', \
                  WriteFile, 'WriteFile', CloseHandle, 'CloseHandle', \
                  WaitForSingleObject, 'WaitForSingleObject', GetExitCodeProcess, 'GetExitCodeProcess', \
                  GetExitCodeThread, 'GetExitCodeThread', GetLastError, 'GetLastError', \
                  GetFullPathNameA, 'GetFullPathNameA', VirtualAllocEx, 'VirtualAllocEx', \
                  VirtualFreeEx, 'VirtualFreeEx', WriteProcessMemory, 'WriteProcessMemory', \
                  CreateRemoteThread, 'CreateRemoteThread', GetModuleHandleA, 'GetModuleHandleA', \
                  GetProcAddress, 'GetProcAddress'
import  msvcrt,   printf, 'printf', fflush, 'fflush', exit, 'exit'
```

#### Al superarla
—Un hilo mío, corriendo en su casa —dice Nova—. Arrancó en `LoadLibraryA`, cargó la DLL, y la DLL hizo lo suyo en SU `puts`. La aldea ni se enteró: sigue esperando el Enter.

#### Imagen
- Supernova, desde afuera de una casa-proceso, mete un hilo de luz por una ventana; adentro, un segundo farol se enciende sin que el primero (el hilo principal) se apague.

### Micro-misión R03-N14-P2 · Linux: congelar y teledirigir

```meta
lugar: La aldea (orilla de Linux)
personajes: Supernova, Sinapsis
criatura: espectro
carta: ptrace | congelar otro proceso, leerle y cambiarle los registros, y hacerlo llamar a dlopen
recompensa: xp 20, oro 20
```

#### Escena
En Linux no hay «crear un hilo en otro proceso». —Lo que hay es `ptrace` —dice Sinapsis—, lo que usa `gdb`: congelar un proceso, leerle y cambiarle la memoria y los registros, y dejarlo seguir. —Entonces lo congelo —dice Nova— y lo obligo a llamar a `dlopen` él mismo.

#### Gheco sugiere
La inyección en Linux es una coreografía de `ptrace`, siempre con el PID de la aldea:

1. **`PTRACE_ATTACH`** + `waitpid`: la aldea se detiene (señal 19, `SIGSTOP`). Estaba **adentro de `read`** esperando el Enter.
2. **`PTRACE_GETREGS`**: copiar sus 27 registros (`struct user_regs_struct`), para devolvérselos **exactos** al final.
3. **¿Dónde está `dlopen` en la aldea?** Cada proceso carga la libc en **otro lugar** (ASLR: la dirección se sortea, justamente para complicarle la vida a los intrusos). Pero **adentro** de la libc, `dlopen` está siempre a la misma distancia del comienzo:
```
  mi  dlopen  = dlsym(0, "dlopen")
  mi  libc    = el 1.er renglón con "/libc.so" de /proc/self/maps
  su  libc    = el 1.er renglón con "/libc.so" de /proc/PID/maps
  su  dlopen  = su libc + (mi dlopen - mi libc)
```
4. **`PTRACE_POKEDATA`** escribe la ruta en su pila, y **`PTRACE_SETREGS`** le cambia los registros: `RIP = su dlopen`, `RDI = la ruta`, y la dirección de vuelta puesta en **0**.
5. **`PTRACE_CONT`**: la aldea corre `dlopen` (y el constructor de la biblioteca) y, al volver, salta a 0 → se detiene con `SIGSEGV`. Ahí Nova le devuelve sus registros (`PTRACE_SETREGS`) y la suelta (`PTRACE_DETACH`). La aldea sigue, **cambiada**.

`/proc/PID/maps` es un archivo de texto que el núcleo arma con el mapa de memoria del proceso: un renglón por zona, que empieza con la dirección (`strtoul(renglón, …, 16)` saca el número).

Palabras nuevas: `ptrace(qué, pid, dir, dato)` es la llamada con la que un proceso controla a otro (engancharse, leer/escribir su memoria y sus registros, soltarlo). `dlsym(0, "nombre")` busca una función por su nombre en lo que ya está cargado. `strtoul(texto, …, 16)` lee un número en hexadecimal del principio de un texto.

#### Desafío
`base_libc` busca en `/proc/PID/maps` el renglón de la libc para saber **dónde se cargó en la aldea**. El código inicial busca un nombre que no existe, así que no la encuentra y la inyección falla.

#### Pasos
1. Ejecutá: «Algo falló» — `base_libc` no encuentra la libc en el mapa (busca `/libc.XX`).
2. Buscá en la sección `.data`: `t_libc_so   db '/libc.XX', 0`.
3. Cambialo por `t_libc_so   db '/libc.so', 0`: así reconoce el renglón de la libc (`.../libc.so.6`).
4. Ejecutá: ahora ubica su `dlopen`, la teledirige y el espectro entra.

#### Archivo
main.asm

#### Código inicial
```asm
; 33 - Inyeccion (Linux): Nova lanza la aldea, la congela con ptrace y le hace llamar a dlopen
; para que cargue libinyectado.so, que intercepta su puts. Despues la suelta y la aldea sigue... cambiada.
; Ensamblar:  fasm2 main.asm main.o       Enlazar:  gcc -no-pie main.o -o main
; Ejecutar:   ./main          (con ./aldea y ./libinyectado.so armados en la misma carpeta)
; enlazar: gcc -no-pie
; usa: aldea
format ELF64

public main
extrn printf
extrn sprintf
extrn fflush
extrn fork
extrn execv
extrn _exit
extrn pipe
extrn dup2
extrn close
extrn write
extrn fdopen
extrn fopen
extrn fgets
extrn fclose
extrn strstr
extrn strtoul
extrn waitpid
extrn ptrace
extrn dlsym

PTRACE_POKEDATA = 5                     ; escribir 8 bytes en la memoria del otro
PTRACE_CONT     = 7                     ; que siga
PTRACE_GETREGS  = 12                    ; leer todos sus registros
PTRACE_SETREGS  = 13                    ; cambiarlos
PTRACE_ATTACH   = 16                    ; engancharse (lo congela con SIGSTOP)
PTRACE_DETACH   = 17                    ; soltarlo
RTLD_DEFAULT    = 0
RTLD_NOW        = 2
SIGSEGV         = 11

; struct user_regs_struct (sys/user.h): 27 registros de 8 bytes, en este orden
REG_RAX      = 80
REG_RSI      = 104
REG_RDI      = 112
REG_ORIG_RAX = 120                      ; el numero de llamada al sistema en la que estaba (o -1)
REG_RIP      = 128
REG_RSP      = 152
TAM_REGS     = 27 * 8

section '.text' executable
main:
        push    rbx                     ; RBX = el PID de la aldea
        push    r12
        push    r13                     ; 3 push + la vuelta = 32: alineada
        lea     rdi, [t_titulo]
        xor     eax, eax
        call    printf

        ; [1] lanzar la aldea con dos tuberias: una para su teclado y otra para su pantalla (31)
        lea     rdi, [a_aldea]
        call    pipe
        lea     rdi, [de_aldea]
        call    pipe
        xor     edi, edi
        call    fflush
        call    fork
        test    eax, eax
        js      .error
        jz      .hijo
        mov     ebx, eax
        mov     edi, [a_aldea]          ; el padre no lee de la entrada de la aldea...
        call    close
        mov     edi, [de_aldea + 4]     ; ...ni escribe en su salida
        call    close
        mov     edi, [de_aldea]         ; FILE * para leer de a renglones con fgets
        lea     rsi, [t_modo_r]
        call    fdopen
        mov     [entrada], rax

        call    escuchar                ; "Aldea: turno 1, todo en orden"

        ; [2] la inyeccion
        call    inyectar
        test    eax, eax
        jnz     .error
        call    escuchar                ; lo que dice el espectro al entrar

        ; [3] la aldea sigue sola: dos Enter, y despues se le cierra el teclado
        call    apretar_enter
        call    escuchar
        call    apretar_enter
        call    escuchar
        mov     edi, [a_aldea + 4]
        call    close
        call    escuchar

        mov     edi, ebx
        lea     rsi, [estado]
        xor     edx, edx
        call    waitpid
        lea     rdi, [f_termino]
        movzx   esi, byte [estado + 1]
        xor     eax, eax
        call    printf
        xor     eax, eax
        jmp     .salir
.error:
        lea     rdi, [t_error]
        xor     eax, eax
        call    printf
        mov     eax, 1
.salir: pop     r13
        pop     r12
        pop     rbx
        ret

.hijo:                                  ; ---- la aldea: teclado y pantalla = las tuberias ----
        mov     edi, [a_aldea]
        xor     esi, esi
        call    dup2
        mov     edi, [de_aldea + 4]
        mov     esi, 1
        call    dup2
        mov     edi, [a_aldea]
        call    close
        mov     edi, [a_aldea + 4]
        call    close
        mov     edi, [de_aldea]
        call    close
        mov     edi, [de_aldea + 4]
        call    close
        lea     rdi, [t_aldea]
        lea     rsi, [argumentos]
        call    execv
        mov     edi, 127
        call    _exit

; escuchar: lee un renglon de la aldea y lo muestra
escuchar:
        sub     rsp, 8
        lea     rdi, [renglon]
        mov     esi, 256
        mov     rdx, [entrada]
        call    fgets
        test    rax, rax
        jz      .nada
        lea     rdi, [f_aldea]
        lea     rsi, [renglon]
        xor     eax, eax
        call    printf
.nada:  add     rsp, 8
        ret

; apretar_enter: "aprieta Enter" en el teclado de la aldea
apretar_enter:
        sub     rsp, 8
        lea     rdi, [t_enter]
        xor     eax, eax
        call    printf
        mov     edi, [a_aldea + 4]
        lea     rsi, [t_salto]
        mov     edx, 1
        call    write
        add     rsp, 8
        ret

; inyectar: RBX = PID de la aldea. Devuelve EAX = 0 si salio bien
inyectar:
        push    r12                     ; R12 = la direccion de dlopen en la aldea
        push    r13                     ; R13 = donde queda la ruta en la pila de la aldea
        push    r14                     ; la vuelta + 3 push = 32: alineada
        ; [a] engancharse: la aldea se congela (estaba esperando un Enter, adentro de read)
        mov     edi, PTRACE_ATTACH
        mov     esi, ebx
        xor     edx, edx
        xor     ecx, ecx
        xor     eax, eax
        call    ptrace
        test    rax, rax
        jnz     .fallo
        mov     edi, ebx
        lea     rsi, [estado]
        xor     edx, edx
        call    waitpid                 ; esperar a que se detenga de verdad
        lea     rdi, [f_congelada]
        movzx   esi, byte [estado + 1]  ; detenido: la senal que lo detuvo (19 = SIGSTOP)
        xor     eax, eax
        call    printf

        ; [b] guardar todos sus registros, para dejarla despues exactamente como estaba
        mov     edi, PTRACE_GETREGS
        mov     esi, ebx
        xor     edx, edx
        lea     rcx, [guardados]
        xor     eax, eax
        call    ptrace
        lea     rdi, [f_syscall]
        mov     rsi, [guardados + REG_ORIG_RAX]
        xor     eax, eax
        call    printf

        ; [c] donde esta dlopen EN LA ALDEA: la libc de cada proceso se carga en otro lugar (ASLR),
        ;     pero adentro de la libc, dlopen esta siempre a la misma distancia del comienzo
        xor     edi, edi
        lea     rsi, [t_dlopen]
        call    dlsym                   ; mi dlopen
        mov     r12, rax
        lea     rdi, [ruta_maps]
        lea     rsi, [t_maps_mio]
        xor     eax, eax
        call    sprintf
        call    base_libc               ; el comienzo de MI libc
        sub     r12, rax                ; la distancia
        mov     r13, rax
        lea     rdi, [ruta_maps]
        lea     rsi, [f_maps]
        mov     edx, ebx
        xor     eax, eax
        call    sprintf
        call    base_libc               ; el comienzo de SU libc
        test    rax, rax
        jz      .fallo
        lea     rdi, [t_misma]
        cmp     rax, r13
        je      .decir
        lea     rdi, [t_distinta]
.decir: add     r12, rax                ; R12 = su dlopen
        xor     eax, eax
        call    printf

        ; [d] escribir la ruta de la biblioteca en SU pila, bien lejos de lo que esta usando
        mov     r13, [guardados + REG_RSP]
        sub     r13, 1024
        and     r13, -16
        xor     r14d, r14d
.palabra:
        mov     edi, PTRACE_POKEDATA    ; de a 8 bytes
        mov     esi, ebx
        lea     rdx, [r13 + r14]
        mov     rcx, qword [t_biblioteca + r14]
        xor     eax, eax
        call    ptrace
        add     r14, 8
        cmp     r14, LARGO_BIBLIOTECA
        jb      .palabra
        lea     rdi, [f_escribi]
        lea     rsi, [t_biblioteca]
        xor     eax, eax
        call    printf

        ; [e] registros nuevos: "llama a dlopen(ruta, RTLD_NOW)", con la vuelta a la direccion 0
        lea     rsi, [guardados]
        lea     rdi, [nuevos]
        mov     ecx, TAM_REGS
        rep     movsb
        lea     rax, [r13 - 32 - 8]     ; la pila: alineada a 16 menos los 8 de la vuelta
        mov     [nuevos + REG_RSP], rax
        mov     edi, PTRACE_POKEDATA
        mov     esi, ebx
        mov     rdx, rax
        xor     ecx, ecx                ; la direccion de vuelta: 0
        xor     eax, eax
        call    ptrace
        mov     [nuevos + REG_RIP], r12
        mov     [nuevos + REG_RDI], r13
        mov     qword [nuevos + REG_RSI], RTLD_NOW
        mov     qword [nuevos + REG_RAX], 0
        mov     qword [nuevos + REG_ORIG_RAX], -1   ; "no estaba en una llamada al sistema" (ver abajo)
        mov     edi, PTRACE_SETREGS
        mov     esi, ebx
        xor     edx, edx
        lea     rcx, [nuevos]
        xor     eax, eax
        call    ptrace

        ; [f] que siga: corre dlopen (y el constructor de la biblioteca) y al volver salta a 0
        mov     edi, PTRACE_CONT
        mov     esi, ebx
        xor     edx, edx
        xor     ecx, ecx
        xor     eax, eax
        call    ptrace
        mov     edi, ebx
        lea     rsi, [estado]
        xor     edx, edx
        call    waitpid
        cmp     byte [estado + 1], SIGSEGV      ; se detuvo por el salto a 0: dlopen termino
        jne     .fallo
        mov     edi, PTRACE_GETREGS
        mov     esi, ebx
        xor     edx, edx
        lea     rcx, [nuevos]
        xor     eax, eax
        call    ptrace
        lea     rdi, [t_cargada]
        cmp     qword [nuevos + REG_RAX], 0     ; lo que devolvio dlopen: la manija (o 0)
        jne     .resultado
        lea     rdi, [t_no_cargada]
.resultado:
        xor     eax, eax
        call    printf

        ; [g] devolverle sus registros y soltarla (el SIGSEGV no se le entrega: dato 0)
        mov     edi, PTRACE_SETREGS
        mov     esi, ebx
        xor     edx, edx
        lea     rcx, [guardados]
        xor     eax, eax
        call    ptrace
        mov     edi, PTRACE_DETACH
        mov     esi, ebx
        xor     edx, edx
        xor     ecx, ecx
        xor     eax, eax
        call    ptrace
        lea     rdi, [t_suelto]
        xor     eax, eax
        call    printf
        xor     eax, eax
        jmp     .volver
.fallo:
        mov     eax, 1
.volver:
        pop     r14
        pop     r13
        pop     r12
        ret

; base_libc: busca en el mapa de memoria (ruta_maps) el primer renglon de la libc y devuelve
; en RAX donde empieza (el numero en hexadecimal del principio del renglon), o 0
base_libc:
        push    rbx                     ; RBX = el archivo
        push    r12                     ; R12 = el resultado
        sub     rsp, 8                  ; la vuelta + 2 push + 8 = 32: alineada
        xor     r12d, r12d
        lea     rdi, [ruta_maps]
        lea     rsi, [t_modo_r]
        call    fopen
        test    rax, rax
        jz      .fin
        mov     rbx, rax
.renglon:
        lea     rdi, [renglon]
        mov     esi, 256
        mov     rdx, rbx
        call    fgets
        test    rax, rax
        jz      .cerrar
        lea     rdi, [renglon]
        lea     rsi, [t_libc_so]        ; ".../libc.so.6" (o ".../libc-2.31.so" en Linux viejos)
        call    strstr
        test    rax, rax
        jnz     .esta
        lea     rdi, [renglon]
        lea     rsi, [t_libc_guion]
        call    strstr
        test    rax, rax
        jz      .renglon
.esta:  lea     rdi, [renglon]          ; "7f12a3c00000-7f12a3c28000 r--p ..."
        xor     esi, esi
        mov     edx, 16
        call    strtoul
        mov     r12, rax
.cerrar:
        mov     rdi, rbx
        call    fclose
.fin:   mov     rax, r12
        add     rsp, 8
        pop     r12
        pop     rbx
        ret

section '.data' writeable
t_titulo    db '== Nova inyecta al espectro en la aldea (ptrace + dlopen) ==', 10, 'Lanzo ./aldea', 10, 0
t_aldea     db './aldea', 0
argumentos  dq t_aldea, 0
t_modo_r    db 'r', 0
f_aldea     db '  aldea> %s', 0
t_enter     db 'Nova aprieta Enter', 10, 0
t_salto     db 10
f_congelada db 'Nova se engancha (PTRACE_ATTACH): la aldea queda congelada por la senal %d', 10, 0
f_syscall   db '  estaba adentro de la llamada al sistema %ld (0 = read: esperando el Enter)', 10, 0
t_dlopen    db 'dlopen', 0
t_maps_mio  db '/proc/self/maps', 0
f_maps      db '/proc/%d/maps', 0
t_libc_so   db '/libc.XX', 0
t_libc_guion db '/libc-', 0
t_misma     db '  su libc esta en el MISMO lugar que la mia (sin ASLR?)', 10, 0
t_distinta  db '  su libc esta en otro lugar que la mia (ASLR): su dlopen = su libc + la misma distancia', 10, 0
f_escribi   db '  escribo "%s" en su pila (PTRACE_POKEDATA)', 10, 'Nova le cambia los registros: RIP = dlopen, RDI = la ruta, vuelta a 0', 10, 0
t_cargada   db '  la aldea se detuvo al volver a 0 (SIGSEGV): dlopen devolvio una manija, biblioteca cargada', 10, 0
t_no_cargada db '  dlopen devolvio 0: no pudo cargar la biblioteca', 10, 0
t_suelto    db 'Nova le devuelve sus registros y la suelta (PTRACE_DETACH)', 10, 0
f_termino   db 'La aldea termino con el codigo %d', 10, 0
t_error     db 'Algo fallo (ptrace no permitido? ver el bestiario)', 10, 0
align 8
t_biblioteca db './libinyectado.so', 0
LARGO_BIBLIOTECA = ($ - t_biblioteca + 7) and not 7
            rb LARGO_BIBLIOTECA - ($ - t_biblioteca)   ; relleno hasta un multiplo de 8
a_aldea     dd 0, 0
de_aldea    dd 0, 0
estado      dd 0
entrada     dq 0
align 8
guardados   rq 27                       ; rq (y no rb): cada registro es un qword
nuevos      rq 27
ruta_maps   rb 64
renglon     rb 256

section '.note.GNU-stack'
```

#### Archivos
aldea.asm
```asm
; 33 - La aldea (Linux): la VICTIMA, un programa comun y corriente. Anuncia cada turno con puts
; y espera un Enter. No sabe nada de espectros. (Lo lanza y lo maneja main.asm, el inyector.)
; Ensamblar:  fasm2 aldea.asm aldea.o    Enlazar:  gcc -no-pie aldea.o -o aldea    Ejecutar:  ./aldea
; enlazar: gcc -no-pie
; programa: aldea
format ELF64

public main
extrn puts
extrn fflush
extrn fgets
extrn stdin                             ; FILE *stdin: una VARIABLE de la libc, no una funcion

TURNOS = 3

section '.text' executable
main:
        push    rbx                     ; RBX = el turno
        mov     ebx, 1
.turno:
        lea     rsi, [linea]            ; "Aldea: turno N, todo en orden"
        mov     edx, ebx
        call    armar_turno
        lea     rdi, [linea]
        call    puts                    ; [1] el anuncio: lo que el espectro va a interceptar
        xor     edi, edi
        call    fflush                  ; [2] la salida es una tuberia: mandarla YA (31)
        lea     rdi, [linea]            ; [3] esperar un Enter (si no hay mas entrada, terminar)
        mov     esi, 64
        mov     rdx, [stdin]
        call    fgets
        test    rax, rax
        jz      .fin
        inc     ebx
        cmp     ebx, TURNOS
        jbe     .turno
.fin:   lea     rdi, [t_dormir]
        call    puts
        xor     eax, eax
        pop     rbx
        ret

; armar_turno: escribe "Aldea: turno N, todo en orden" en el bufer (RSI), con N = EDX (1 a 9)
armar_turno:
        mov     rdi, rsi
        lea     rsi, [t_turno]
.copiar:
        lodsb
        cmp     al, '#'
        jne     .poner
        lea     eax, [edx + '0']
.poner: stosb
        test    al, al
        jnz     .copiar
        ret

section '.data' writeable
t_turno     db 'Aldea: turno #, todo en orden', 0
t_dormir    db 'Aldea: no hay mas turnos, me voy a dormir', 0
linea       rb 64

section '.note.GNU-stack'
```

inyectado.asm
```asm
; 33 - El espectro inyectado (Linux): la biblioteca que main.asm le hace cargar a la aldea con ptrace.
; Al cargarse se ejecuta sola (un "constructor": -Wl,-init,iniciar), busca el casillero de puts en la
; GOT del programa que la cargo y pone ahi su propia funcion (la tecnica del 32, pero desde ADENTRO de otro).
; Ensamblar:  fasm2 inyectado.asm inyectado.o
; Armar:      gcc -shared -Wl,-init,iniciar inyectado.o -o libinyectado.so
; biblioteca: libinyectado.so
; enlazar: gcc -shared -Wl,-init,iniciar
format ELF64

public iniciar                          ; el enlazador la anota como la funcion de arranque (DT_INIT)
extrn dlopen
extrn dlsym
extrn printf
extrn fflush
extrn mprotect
extrn strcmp

RTLD_NOW    = 2
RTLD_DEFAULT = 0
DT_NULL     = 0
DT_PLTRELSZ = 2
DT_STRTAB   = 5
DT_SYMTAB   = 6
DT_JMPREL   = 23
PROT_READ   = 1
PROT_WRITE  = 2

section '.text' executable

; iniciar: el constructor. El cargador (ld.so) lo llama al terminar de cargar la biblioteca,
; antes de que dlopen vuelva. Igual que DllMain en Windows.
iniciar:
        push    rbx
        push    r12
        push    r13                     ; la vuelta + 3 push = 32: alineada
        xor     edi, edi                ; [1] dlopen(NULL): "el programa principal". Devuelve su
        mov     esi, RTLD_NOW           ;     link_map, la ficha que el cargador lleva de cada modulo:
        call    PLT.dlopen              ;     +0 l_addr, +8 l_name, +16 l_ld (su seccion dinamica)
        test    rax, rax
        jz      .volver
        mov     rdi, [rax + 16]
        lea     rsi, [t_puts]
        mov     rdx, [rax]
        call    buscar_casillero        ; [2] el casillero de puts en la GOT de la ALDEA
        test    rax, rax
        jz      .volver
        mov     rbx, rax
        mov     rdi, rbx
        and     rdi, -4096
        mov     esi, 4096
        mov     edx, PROT_READ + PROT_WRITE
        call    PLT.mprotect
        xor     edi, edi                ; [3] el original, pedido por nombre (el casillero puede no
        lea     rsi, [t_puts]           ;     tenerlo todavia: el gancho que se borra solo, 32)
        call    PLT.dlsym
        mov     [original], rax
        lea     rax, [espectro_puts]
        mov     [rbx], rax
        lea     rdi, [t_entre]          ; [4] avisar (en la salida de la aldea: lo ve el inyector)
        xor     eax, eax
        call    PLT.printf
        xor     edi, edi
        call    PLT.fflush
.volver:
        pop     r13
        pop     r12
        pop     rbx
        ret

; espectro_puts: el puts falso (como en el 32)
espectro_puts:
        push    rbx
        mov     rbx, rdi
        lea     rdi, [t_marca]
        xor     eax, eax
        call    PLT.printf
        mov     rdi, rbx
        call    qword [original]
        pop     rbx
        ret

; buscar_casillero: RDI = la seccion dinamica de un programa, RSI = nombre de una funcion importada,
; RDX = l_addr (cuanto se corrio el programa al cargarse: 0 con gcc -no-pie). Devuelve en RAX la
; direccion de su casillero en la GOT, o 0. Es el del 32, con la seccion dinamica como dato:
;   _DYNAMIC: pares (etiqueta, valor) -> donde estan JMPREL, SYMTAB y STRTAB
;   JMPREL: reubicaciones de 24 bytes: r_offset (el casillero), r_info (simbolo << 32 | tipo), r_addend
;   SYMTAB: simbolos de 24 bytes; los primeros 4 = donde empieza su nombre en STRTAB
buscar_casillero:
        push    rbx                     ; RBX = el final de JMPREL
        push    r12                     ; R12 = el nombre buscado
        push    r13                     ; R13 = la reubicacion actual
        push    r14                     ; R14 = SYMTAB
        push    r15                     ; R15 = STRTAB
        push    rbp                     ; RBP = l_addr
        sub     rsp, 8                  ; la vuelta + 6 push + 8 = 64: alineada
        mov     r12, rsi
        mov     rbp, rdx
        mov     rsi, rdi
        xor     ebx, ebx
        xor     r13d, r13d
.etiqueta:
        mov     rax, [rsi]
        mov     rdx, [rsi + 8]
        cmp     rax, DT_NULL
        je      .recorrer
        cmp     rax, DT_PLTRELSZ
        cmove   rbx, rdx
        cmp     rax, DT_STRTAB
        cmove   r15, rdx
        cmp     rax, DT_SYMTAB
        cmove   r14, rdx
        cmp     rax, DT_JMPREL
        cmove   r13, rdx
        add     rsi, 16
        jmp     .etiqueta
.recorrer:
        add     rbx, r13                ; el final = el comienzo + el tamano
.reubicacion:
        cmp     r13, rbx
        jae     .no_hay
        mov     eax, [r13 + 12]         ; los 32 bits de arriba de r_info: el numero de simbolo
        imul    rax, rax, 24
        mov     eax, [r14 + rax]        ; st_name: donde empieza el nombre
        lea     rsi, [r15 + rax]
        mov     rdi, r12
        call    PLT.strcmp
        test    eax, eax
        jz      .encontrado
        add     r13, 24
        jmp     .reubicacion
.encontrado:
        mov     rax, [r13]              ; r_offset: la direccion del casillero...
        add     rax, rbp                ; ...corrida lo que se corrio el programa
        jmp     .volver
.no_hay:
        xor     eax, eax
.volver:
        add     rsp, 8
        pop     rbp
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
t_puts      db 'puts', 0
t_marca     db '[espectro] ', 0
t_entre     db '[espectro] entre en la aldea y cambie su puts', 10, 0
original    dq 0

section '.note.GNU-stack'
```

#### Salida esperada
```
== Nova inyecta al espectro en la aldea (ptrace + dlopen) ==
Lanzo ./aldea
  aldea> Aldea: turno 1, todo en orden
Nova se engancha (PTRACE_ATTACH): la aldea queda congelada por la senal 19
  estaba adentro de la llamada al sistema 0 (0 = read: esperando el Enter)
  su libc esta en otro lugar que la mia (ASLR): su dlopen = su libc + la misma distancia
  escribo "./libinyectado.so" en su pila (PTRACE_POKEDATA)
Nova le cambia los registros: RIP = dlopen, RDI = la ruta, vuelta a 0
  la aldea se detuvo al volver a 0 (SIGSEGV): dlopen devolvio una manija, biblioteca cargada
Nova le devuelve sus registros y la suelta (PTRACE_DETACH)
  aldea> [espectro] entre en la aldea y cambie su puts
Nova aprieta Enter
  aldea> [espectro] Aldea: turno 2, todo en orden
Nova aprieta Enter
  aldea> [espectro] Aldea: turno 3, todo en orden
  aldea> [espectro] Aldea: no hay mas turnos, me voy a dormir
La aldea termino con el codigo 0
```

#### Solución
```asm
; 33 - Inyeccion (Linux): Nova lanza la aldea, la congela con ptrace y le hace llamar a dlopen
; para que cargue libinyectado.so, que intercepta su puts. Despues la suelta y la aldea sigue... cambiada.
; Ensamblar:  fasm2 main.asm main.o       Enlazar:  gcc -no-pie main.o -o main
; Ejecutar:   ./main          (con ./aldea y ./libinyectado.so armados en la misma carpeta)
; enlazar: gcc -no-pie
; usa: aldea
format ELF64

public main
extrn printf
extrn sprintf
extrn fflush
extrn fork
extrn execv
extrn _exit
extrn pipe
extrn dup2
extrn close
extrn write
extrn fdopen
extrn fopen
extrn fgets
extrn fclose
extrn strstr
extrn strtoul
extrn waitpid
extrn ptrace
extrn dlsym

PTRACE_POKEDATA = 5                     ; escribir 8 bytes en la memoria del otro
PTRACE_CONT     = 7                     ; que siga
PTRACE_GETREGS  = 12                    ; leer todos sus registros
PTRACE_SETREGS  = 13                    ; cambiarlos
PTRACE_ATTACH   = 16                    ; engancharse (lo congela con SIGSTOP)
PTRACE_DETACH   = 17                    ; soltarlo
RTLD_DEFAULT    = 0
RTLD_NOW        = 2
SIGSEGV         = 11

; struct user_regs_struct (sys/user.h): 27 registros de 8 bytes, en este orden
REG_RAX      = 80
REG_RSI      = 104
REG_RDI      = 112
REG_ORIG_RAX = 120                      ; el numero de llamada al sistema en la que estaba (o -1)
REG_RIP      = 128
REG_RSP      = 152
TAM_REGS     = 27 * 8

section '.text' executable
main:
        push    rbx                     ; RBX = el PID de la aldea
        push    r12
        push    r13                     ; 3 push + la vuelta = 32: alineada
        lea     rdi, [t_titulo]
        xor     eax, eax
        call    printf

        ; [1] lanzar la aldea con dos tuberias: una para su teclado y otra para su pantalla (31)
        lea     rdi, [a_aldea]
        call    pipe
        lea     rdi, [de_aldea]
        call    pipe
        xor     edi, edi
        call    fflush
        call    fork
        test    eax, eax
        js      .error
        jz      .hijo
        mov     ebx, eax
        mov     edi, [a_aldea]          ; el padre no lee de la entrada de la aldea...
        call    close
        mov     edi, [de_aldea + 4]     ; ...ni escribe en su salida
        call    close
        mov     edi, [de_aldea]         ; FILE * para leer de a renglones con fgets
        lea     rsi, [t_modo_r]
        call    fdopen
        mov     [entrada], rax

        call    escuchar                ; "Aldea: turno 1, todo en orden"

        ; [2] la inyeccion
        call    inyectar
        test    eax, eax
        jnz     .error
        call    escuchar                ; lo que dice el espectro al entrar

        ; [3] la aldea sigue sola: dos Enter, y despues se le cierra el teclado
        call    apretar_enter
        call    escuchar
        call    apretar_enter
        call    escuchar
        mov     edi, [a_aldea + 4]
        call    close
        call    escuchar

        mov     edi, ebx
        lea     rsi, [estado]
        xor     edx, edx
        call    waitpid
        lea     rdi, [f_termino]
        movzx   esi, byte [estado + 1]
        xor     eax, eax
        call    printf
        xor     eax, eax
        jmp     .salir
.error:
        lea     rdi, [t_error]
        xor     eax, eax
        call    printf
        mov     eax, 1
.salir: pop     r13
        pop     r12
        pop     rbx
        ret

.hijo:                                  ; ---- la aldea: teclado y pantalla = las tuberias ----
        mov     edi, [a_aldea]
        xor     esi, esi
        call    dup2
        mov     edi, [de_aldea + 4]
        mov     esi, 1
        call    dup2
        mov     edi, [a_aldea]
        call    close
        mov     edi, [a_aldea + 4]
        call    close
        mov     edi, [de_aldea]
        call    close
        mov     edi, [de_aldea + 4]
        call    close
        lea     rdi, [t_aldea]
        lea     rsi, [argumentos]
        call    execv
        mov     edi, 127
        call    _exit

; escuchar: lee un renglon de la aldea y lo muestra
escuchar:
        sub     rsp, 8
        lea     rdi, [renglon]
        mov     esi, 256
        mov     rdx, [entrada]
        call    fgets
        test    rax, rax
        jz      .nada
        lea     rdi, [f_aldea]
        lea     rsi, [renglon]
        xor     eax, eax
        call    printf
.nada:  add     rsp, 8
        ret

; apretar_enter: "aprieta Enter" en el teclado de la aldea
apretar_enter:
        sub     rsp, 8
        lea     rdi, [t_enter]
        xor     eax, eax
        call    printf
        mov     edi, [a_aldea + 4]
        lea     rsi, [t_salto]
        mov     edx, 1
        call    write
        add     rsp, 8
        ret

; inyectar: RBX = PID de la aldea. Devuelve EAX = 0 si salio bien
inyectar:
        push    r12                     ; R12 = la direccion de dlopen en la aldea
        push    r13                     ; R13 = donde queda la ruta en la pila de la aldea
        push    r14                     ; la vuelta + 3 push = 32: alineada
        ; [a] engancharse: la aldea se congela (estaba esperando un Enter, adentro de read)
        mov     edi, PTRACE_ATTACH
        mov     esi, ebx
        xor     edx, edx
        xor     ecx, ecx
        xor     eax, eax
        call    ptrace
        test    rax, rax
        jnz     .fallo
        mov     edi, ebx
        lea     rsi, [estado]
        xor     edx, edx
        call    waitpid                 ; esperar a que se detenga de verdad
        lea     rdi, [f_congelada]
        movzx   esi, byte [estado + 1]  ; detenido: la senal que lo detuvo (19 = SIGSTOP)
        xor     eax, eax
        call    printf

        ; [b] guardar todos sus registros, para dejarla despues exactamente como estaba
        mov     edi, PTRACE_GETREGS
        mov     esi, ebx
        xor     edx, edx
        lea     rcx, [guardados]
        xor     eax, eax
        call    ptrace
        lea     rdi, [f_syscall]
        mov     rsi, [guardados + REG_ORIG_RAX]
        xor     eax, eax
        call    printf

        ; [c] donde esta dlopen EN LA ALDEA: la libc de cada proceso se carga en otro lugar (ASLR),
        ;     pero adentro de la libc, dlopen esta siempre a la misma distancia del comienzo
        xor     edi, edi
        lea     rsi, [t_dlopen]
        call    dlsym                   ; mi dlopen
        mov     r12, rax
        lea     rdi, [ruta_maps]
        lea     rsi, [t_maps_mio]
        xor     eax, eax
        call    sprintf
        call    base_libc               ; el comienzo de MI libc
        sub     r12, rax                ; la distancia
        mov     r13, rax
        lea     rdi, [ruta_maps]
        lea     rsi, [f_maps]
        mov     edx, ebx
        xor     eax, eax
        call    sprintf
        call    base_libc               ; el comienzo de SU libc
        test    rax, rax
        jz      .fallo
        lea     rdi, [t_misma]
        cmp     rax, r13
        je      .decir
        lea     rdi, [t_distinta]
.decir: add     r12, rax                ; R12 = su dlopen
        xor     eax, eax
        call    printf

        ; [d] escribir la ruta de la biblioteca en SU pila, bien lejos de lo que esta usando
        mov     r13, [guardados + REG_RSP]
        sub     r13, 1024
        and     r13, -16
        xor     r14d, r14d
.palabra:
        mov     edi, PTRACE_POKEDATA    ; de a 8 bytes
        mov     esi, ebx
        lea     rdx, [r13 + r14]
        mov     rcx, qword [t_biblioteca + r14]
        xor     eax, eax
        call    ptrace
        add     r14, 8
        cmp     r14, LARGO_BIBLIOTECA
        jb      .palabra
        lea     rdi, [f_escribi]
        lea     rsi, [t_biblioteca]
        xor     eax, eax
        call    printf

        ; [e] registros nuevos: "llama a dlopen(ruta, RTLD_NOW)", con la vuelta a la direccion 0
        lea     rsi, [guardados]
        lea     rdi, [nuevos]
        mov     ecx, TAM_REGS
        rep     movsb
        lea     rax, [r13 - 32 - 8]     ; la pila: alineada a 16 menos los 8 de la vuelta
        mov     [nuevos + REG_RSP], rax
        mov     edi, PTRACE_POKEDATA
        mov     esi, ebx
        mov     rdx, rax
        xor     ecx, ecx                ; la direccion de vuelta: 0
        xor     eax, eax
        call    ptrace
        mov     [nuevos + REG_RIP], r12
        mov     [nuevos + REG_RDI], r13
        mov     qword [nuevos + REG_RSI], RTLD_NOW
        mov     qword [nuevos + REG_RAX], 0
        mov     qword [nuevos + REG_ORIG_RAX], -1   ; "no estaba en una llamada al sistema" (ver abajo)
        mov     edi, PTRACE_SETREGS
        mov     esi, ebx
        xor     edx, edx
        lea     rcx, [nuevos]
        xor     eax, eax
        call    ptrace

        ; [f] que siga: corre dlopen (y el constructor de la biblioteca) y al volver salta a 0
        mov     edi, PTRACE_CONT
        mov     esi, ebx
        xor     edx, edx
        xor     ecx, ecx
        xor     eax, eax
        call    ptrace
        mov     edi, ebx
        lea     rsi, [estado]
        xor     edx, edx
        call    waitpid
        cmp     byte [estado + 1], SIGSEGV      ; se detuvo por el salto a 0: dlopen termino
        jne     .fallo
        mov     edi, PTRACE_GETREGS
        mov     esi, ebx
        xor     edx, edx
        lea     rcx, [nuevos]
        xor     eax, eax
        call    ptrace
        lea     rdi, [t_cargada]
        cmp     qword [nuevos + REG_RAX], 0     ; lo que devolvio dlopen: la manija (o 0)
        jne     .resultado
        lea     rdi, [t_no_cargada]
.resultado:
        xor     eax, eax
        call    printf

        ; [g] devolverle sus registros y soltarla (el SIGSEGV no se le entrega: dato 0)
        mov     edi, PTRACE_SETREGS
        mov     esi, ebx
        xor     edx, edx
        lea     rcx, [guardados]
        xor     eax, eax
        call    ptrace
        mov     edi, PTRACE_DETACH
        mov     esi, ebx
        xor     edx, edx
        xor     ecx, ecx
        xor     eax, eax
        call    ptrace
        lea     rdi, [t_suelto]
        xor     eax, eax
        call    printf
        xor     eax, eax
        jmp     .volver
.fallo:
        mov     eax, 1
.volver:
        pop     r14
        pop     r13
        pop     r12
        ret

; base_libc: busca en el mapa de memoria (ruta_maps) el primer renglon de la libc y devuelve
; en RAX donde empieza (el numero en hexadecimal del principio del renglon), o 0
base_libc:
        push    rbx                     ; RBX = el archivo
        push    r12                     ; R12 = el resultado
        sub     rsp, 8                  ; la vuelta + 2 push + 8 = 32: alineada
        xor     r12d, r12d
        lea     rdi, [ruta_maps]
        lea     rsi, [t_modo_r]
        call    fopen
        test    rax, rax
        jz      .fin
        mov     rbx, rax
.renglon:
        lea     rdi, [renglon]
        mov     esi, 256
        mov     rdx, rbx
        call    fgets
        test    rax, rax
        jz      .cerrar
        lea     rdi, [renglon]
        lea     rsi, [t_libc_so]        ; ".../libc.so.6" (o ".../libc-2.31.so" en Linux viejos)
        call    strstr
        test    rax, rax
        jnz     .esta
        lea     rdi, [renglon]
        lea     rsi, [t_libc_guion]
        call    strstr
        test    rax, rax
        jz      .renglon
.esta:  lea     rdi, [renglon]          ; "7f12a3c00000-7f12a3c28000 r--p ..."
        xor     esi, esi
        mov     edx, 16
        call    strtoul
        mov     r12, rax
.cerrar:
        mov     rdi, rbx
        call    fclose
.fin:   mov     rax, r12
        add     rsp, 8
        pop     r12
        pop     rbx
        ret

section '.data' writeable
t_titulo    db '== Nova inyecta al espectro en la aldea (ptrace + dlopen) ==', 10, 'Lanzo ./aldea', 10, 0
t_aldea     db './aldea', 0
argumentos  dq t_aldea, 0
t_modo_r    db 'r', 0
f_aldea     db '  aldea> %s', 0
t_enter     db 'Nova aprieta Enter', 10, 0
t_salto     db 10
f_congelada db 'Nova se engancha (PTRACE_ATTACH): la aldea queda congelada por la senal %d', 10, 0
f_syscall   db '  estaba adentro de la llamada al sistema %ld (0 = read: esperando el Enter)', 10, 0
t_dlopen    db 'dlopen', 0
t_maps_mio  db '/proc/self/maps', 0
f_maps      db '/proc/%d/maps', 0
t_libc_so   db '/libc.so', 0
t_libc_guion db '/libc-', 0
t_misma     db '  su libc esta en el MISMO lugar que la mia (sin ASLR?)', 10, 0
t_distinta  db '  su libc esta en otro lugar que la mia (ASLR): su dlopen = su libc + la misma distancia', 10, 0
f_escribi   db '  escribo "%s" en su pila (PTRACE_POKEDATA)', 10, 'Nova le cambia los registros: RIP = dlopen, RDI = la ruta, vuelta a 0', 10, 0
t_cargada   db '  la aldea se detuvo al volver a 0 (SIGSEGV): dlopen devolvio una manija, biblioteca cargada', 10, 0
t_no_cargada db '  dlopen devolvio 0: no pudo cargar la biblioteca', 10, 0
t_suelto    db 'Nova le devuelve sus registros y la suelta (PTRACE_DETACH)', 10, 0
f_termino   db 'La aldea termino con el codigo %d', 10, 0
t_error     db 'Algo fallo (ptrace no permitido? ver el bestiario)', 10, 0
align 8
t_biblioteca db './libinyectado.so', 0
LARGO_BIBLIOTECA = ($ - t_biblioteca + 7) and not 7
            rb LARGO_BIBLIOTECA - ($ - t_biblioteca)   ; relleno hasta un multiplo de 8
a_aldea     dd 0, 0
de_aldea    dd 0, 0
estado      dd 0
entrada     dq 0
align 8
guardados   rq 27                       ; rq (y no rb): cada registro es un qword
nuevos      rq 27
ruta_maps   rb 64
renglon     rb 256

section '.note.GNU-stack'
```

#### Al superarla
—La libc estaba en otro lado por el ASLR —dice Nova—, pero `dlopen` siempre a la misma distancia del arranque. La congelé, le puse `RIP = dlopen`, la solté… y se cargó sola la biblioteca. Como mover la mano de otro.

#### Imagen
- Supernova sostiene a una figura-proceso congelada como una estatua; con un dedo le reescribe un número en la frente (el RIP) y la figura, sin despertar, abre una puertita por la que entra el espectro.

### Micro-misión R03-N14-P3 · El entrenador (Linux): cambiar su memoria sin cargar nada

```meta
lugar: La aldea (orilla de Linux)
personajes: Supernova, Gheco
criatura: espectro
carta: /proc/PID/mem | la memoria de otro proceso, abierta como un archivo: leerla y escribirla
recompensa: xp 20, oro 20
```

#### Escena
No siempre hace falta cargarle una biblioteca. —Como los *trainers* de los juegos —dice Gheco—: le cambiás la vida, las monedas, un texto… en la memoria, en vivo. —Eso —dice Nova—. Le busco «todo en orden» y se lo cambio por «todo es fuego», sin que la aldea cargue nada.

#### Gheco sugiere
El entrenador no inyecta ninguna biblioteca: solo **lee y escribe la memoria** de la aldea.

- **`/proc/PID/maps`** le dice qué zonas tiene; se queda con las del programa `aldea` que se pueden **escribir** (`rw`).
- **`/proc/PID/mem`** es su memoria **abierta como un archivo**: la posición = la dirección. `pread(fd, buf, n, dir)` lee `n` bytes desde `dir`; `pwrite(fd, buf, n, dir)` los escribe.
- **`memmem`** es como `strstr`, pero con largos: busca el texto viejo en lo que leyó.

La clave: el texto nuevo tiene que **medir lo mismo** que el viejo. No podés agrandar un dato en su lugar sin pisar lo de al lado. Por eso `"todo en orden"` y `"todo es fuego"` tienen **el mismo largo**: `LARGO_TEXTO` = 13.

Palabras nuevas: `pread(fd, buf, n, pos)` y `pwrite(fd, buf, n, pos)` leen y escriben `n` bytes en una **posición** de un archivo, sin moverse por él (acá el «archivo» es la memoria de otro proceso). `memmem(aguja?, … , pajar, …)` busca una secuencia de bytes dentro de otra, dado el largo de cada una.

#### Desafío
El texto viejo y el nuevo miden **13** bytes (`"todo en orden"` y `"todo es fuego"`). El código inicial busca y reemplaza de a **4** bytes, así que cambia solo `"todo"` por `"todo"`: no se ve ningún cambio.

#### Pasos
1. Ejecutá: la aldea sigue diciendo «todo en orden» en los turnos 2 y 3 (no cambió nada).
2. Buscá `LARGO_TEXTO     = 4`.
3. Cambiá el `4` por `13`: el largo exacto de `"todo en orden"`.
4. Ejecutá: ahora los turnos 2 y 3 dicen «todo es fuego».

#### Archivo
entrenador.asm

#### Código inicial
```asm
; 33 - Mision 1 (Linux): el ENTRENADOR. Como los "trainers" de los juegos: Nova congela la aldea,
; recorre su memoria buscando un texto y lo cambia, sin cargarle ninguna biblioteca.
; Usa /proc/PID/maps (que zonas de memoria tiene) y /proc/PID/mem (su memoria, como un archivo).
; Ensamblar:  fasm2 mision1_entrenador_linux.asm e.o    Enlazar:  gcc -no-pie e.o -o entrenador
; Ejecutar:   ./entrenador        (con ./aldea al lado)
; enlazar: gcc -no-pie
; usa: aldea
format ELF64

public main
extrn printf
extrn sprintf
extrn fflush
extrn fork
extrn execv
extrn _exit
extrn pipe
extrn dup2
extrn close
extrn write
extrn open
extrn pread
extrn pwrite
extrn fdopen
extrn fopen
extrn fgets
extrn fclose
extrn strstr
extrn strtoul
extrn memmem
extrn waitpid
extrn ptrace

PTRACE_ATTACH   = 16
PTRACE_DETACH   = 17
O_RDWR          = 2
LARGO_TEXTO     = 4                    ; "todo en orden" y "todo es fuego": el MISMO largo

section '.text' executable
main:
        push    rbx                     ; RBX = el PID de la aldea
        push    r12
        push    r13
        lea     rdi, [t_titulo]
        xor     eax, eax
        call    printf
        lea     rdi, [a_aldea]
        call    pipe
        lea     rdi, [de_aldea]
        call    pipe
        xor     edi, edi
        call    fflush
        call    fork
        test    eax, eax
        js      .error
        jz      .hijo
        mov     ebx, eax
        mov     edi, [a_aldea]
        call    close
        mov     edi, [de_aldea + 4]
        call    close
        mov     edi, [de_aldea]
        lea     rsi, [t_modo_r]
        call    fdopen
        mov     [entrada], rax

        call    escuchar
        call    entrenar
        test    eax, eax
        jnz     .error
        call    apretar_enter
        call    escuchar
        call    apretar_enter
        call    escuchar
        mov     edi, [a_aldea + 4]
        call    close
        call    escuchar
        mov     edi, ebx
        lea     rsi, [estado]
        xor     edx, edx
        call    waitpid
        xor     eax, eax
        jmp     .salir
.error:
        lea     rdi, [t_error]
        xor     eax, eax
        call    printf
        mov     eax, 1
.salir: pop     r13
        pop     r12
        pop     rbx
        ret

.hijo:
        mov     edi, [a_aldea]
        xor     esi, esi
        call    dup2
        mov     edi, [de_aldea + 4]
        mov     esi, 1
        call    dup2
        mov     edi, [a_aldea]
        call    close
        mov     edi, [a_aldea + 4]
        call    close
        mov     edi, [de_aldea]
        call    close
        mov     edi, [de_aldea + 4]
        call    close
        lea     rdi, [t_aldea]
        lea     rsi, [argumentos]
        call    execv
        mov     edi, 127
        call    _exit

; escuchar: lee un renglon de la aldea y lo muestra
escuchar:
        sub     rsp, 8
        lea     rdi, [renglon]
        mov     esi, 256
        mov     rdx, [entrada]
        call    fgets
        test    rax, rax
        jz      .nada
        lea     rdi, [f_aldea]
        lea     rsi, [renglon]
        xor     eax, eax
        call    printf
.nada:  add     rsp, 8
        ret

; apretar_enter: "aprieta Enter" en el teclado de la aldea
apretar_enter:
        sub     rsp, 8
        lea     rdi, [t_enter]
        xor     eax, eax
        call    printf
        mov     edi, [a_aldea + 4]
        lea     rsi, [t_salto]
        mov     edx, 1
        call    write
        add     rsp, 8
        ret

; entrenar: RBX = PID. Busca "todo en orden" en las zonas ESCRIBIBLES del programa aldea y lo
; reemplaza. Devuelve EAX = 0 si salio bien
entrenar:
        push    r12                     ; R12 = el mapa (FILE *)
        push    r13                     ; R13 = /proc/PID/mem (descriptor)
        push    r14                     ; R14 = el comienzo de la zona
        push    r15                     ; R15 = el final
        push    rbp                     ; RBP = donde se busca adentro del bufer
        mov     edi, PTRACE_ATTACH      ; [1] congelarla (y tener permiso de ptrace sobre ella)
        mov     esi, ebx
        xor     edx, edx
        xor     ecx, ecx
        xor     eax, eax
        call    ptrace
        test    rax, rax
        jnz     .fallo
        mov     edi, ebx
        lea     rsi, [estado]
        xor     edx, edx
        call    waitpid
        lea     rdi, [t_congelada]
        xor     eax, eax
        call    printf

        lea     rdi, [ruta]             ; [2] su memoria, como un archivo: leer y escribir en
        lea     rsi, [f_mem]            ;     la posicion = la direccion
        mov     edx, ebx
        xor     eax, eax
        call    sprintf
        lea     rdi, [ruta]
        mov     esi, O_RDWR
        xor     eax, eax
        call    open
        test    eax, eax
        js      .fallo
        mov     r13d, eax
        lea     rdi, [ruta]             ; [3] su mapa: un renglon por zona
        lea     rsi, [f_maps]
        mov     edx, ebx
        xor     eax, eax
        call    sprintf
        lea     rdi, [ruta]
        lea     rsi, [t_modo_r]
        call    fopen
        test    rax, rax
        jz      .fallo
        mov     r12, rax

.renglon:                               ; "00404000-00405000 rw-p 00003000 08:02 1234  /ruta/aldea"
        lea     rdi, [renglon]
        mov     esi, 256
        mov     rdx, r12
        call    fgets
        test    rax, rax
        jz      .fin_mapa
        lea     rdi, [renglon]
        lea     rsi, [t_nombre]         ; solo las zonas del programa aldea...
        call    strstr
        test    rax, rax
        jz      .renglon
        lea     rdi, [renglon]
        lea     rsi, [t_rw]             ; ...que se pueden escribir (sus datos)
        call    strstr
        test    rax, rax
        jz      .renglon
        lea     rdi, [renglon]          ; el comienzo (hexadecimal)
        lea     rsi, [fin_numero]
        mov     edx, 16
        call    strtoul
        mov     r14, rax
        mov     rdi, [fin_numero]       ; despues del '-', el final
        inc     rdi
        xor     esi, esi
        mov     edx, 16
        call    strtoul
        mov     r15, rax
        sub     r15, r14                ; R15 = el tamano
        cmp     r15, TAM_BUFER
        ja      .renglon                ; (una zona muy grande no es la nuestra)
        mov     edi, r13d               ; [4] leer la zona entera
        lea     rsi, [bufer]
        mov     rdx, r15
        mov     rcx, r14
        call    pread
        cmp     rax, r15
        jne     .renglon
        lea     rbp, [bufer]
.buscar:                                ; [5] buscar el texto (memmem: como strstr, con largos)
        mov     rdi, rbp
        lea     rsi, [bufer + r15]
        sub     rsi, rbp
        lea     rdx, [t_viejo]
        mov     ecx, LARGO_TEXTO
        call    memmem
        test    rax, rax
        jz      .renglon
        lea     rbp, [rax + LARGO_TEXTO]
        sub     rax, bufer              ; la posicion en el bufer...
        lea     rcx, [r14 + rax]        ; ...= la direccion en la aldea
        mov     edi, r13d               ; [6] escribir el texto nuevo ahi
        lea     rsi, [t_nuevo]
        mov     edx, LARGO_TEXTO
        call    pwrite
        inc     dword [cambios]
        jmp     .buscar

.fin_mapa:
        mov     rdi, r12
        call    fclose
        mov     edi, r13d
        call    close
        lea     rdi, [f_cambie]
        mov     esi, [cambios]
        xor     eax, eax
        call    printf
        mov     edi, PTRACE_DETACH      ; [7] soltarla
        mov     esi, ebx
        xor     edx, edx
        xor     ecx, ecx
        xor     eax, eax
        call    ptrace
        lea     rdi, [t_suelto]
        xor     eax, eax
        call    printf
        xor     eax, eax
        jmp     .volver
.fallo: mov     eax, 1
.volver:
        pop     rbp
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        ret

section '.data' writeable
t_titulo    db '== El entrenador de Nova: cambiar la memoria de otro proceso ==', 10, 'Lanzo ./aldea', 10, 0
t_aldea     db './aldea', 0
argumentos  dq t_aldea, 0
t_modo_r    db 'r', 0
f_aldea     db '  aldea> %s', 0
t_enter     db 'Nova aprieta Enter', 10, 0
t_salto     db 10
t_congelada db 'Nova la congela (PTRACE_ATTACH) y lee su mapa: /proc/PID/maps', 10, 0
f_mem       db '/proc/%d/mem', 0
f_maps      db '/proc/%d/maps', 0
t_nombre    db '/aldea', 10, 0          ; el renglon TERMINA en "/aldea" (no en libinyectado...)
t_rw        db ' rw', 0
t_viejo     db 'todo en orden'
t_nuevo     db 'todo es fuego'
f_cambie    db '  en sus zonas escribibles encontre "todo en orden" %d veces y lo cambie (/proc/PID/mem)', 10, 0
t_suelto    db 'Nova la suelta (PTRACE_DETACH)', 10, 0
t_error     db 'Algo fallo', 10, 0
a_aldea     dd 0, 0
de_aldea    dd 0, 0
estado      dd 0
cambios     dd 0
entrada     dq 0
fin_numero  dq 0
ruta        rb 64
renglon     rb 256
TAM_BUFER   = 65536
bufer       rb TAM_BUFER

section '.note.GNU-stack'
```

#### Archivos
aldea.asm
```asm
; 33 - La aldea (Linux): la VICTIMA, un programa comun y corriente. Anuncia cada turno con puts
; y espera un Enter. No sabe nada de espectros. (Lo lanza y lo maneja main.asm, el inyector.)
; Ensamblar:  fasm2 aldea.asm aldea.o    Enlazar:  gcc -no-pie aldea.o -o aldea    Ejecutar:  ./aldea
; enlazar: gcc -no-pie
; programa: aldea
format ELF64

public main
extrn puts
extrn fflush
extrn fgets
extrn stdin                             ; FILE *stdin: una VARIABLE de la libc, no una funcion

TURNOS = 3

section '.text' executable
main:
        push    rbx                     ; RBX = el turno
        mov     ebx, 1
.turno:
        lea     rsi, [linea]            ; "Aldea: turno N, todo en orden"
        mov     edx, ebx
        call    armar_turno
        lea     rdi, [linea]
        call    puts                    ; [1] el anuncio: lo que el espectro va a interceptar
        xor     edi, edi
        call    fflush                  ; [2] la salida es una tuberia: mandarla YA (31)
        lea     rdi, [linea]            ; [3] esperar un Enter (si no hay mas entrada, terminar)
        mov     esi, 64
        mov     rdx, [stdin]
        call    fgets
        test    rax, rax
        jz      .fin
        inc     ebx
        cmp     ebx, TURNOS
        jbe     .turno
.fin:   lea     rdi, [t_dormir]
        call    puts
        xor     eax, eax
        pop     rbx
        ret

; armar_turno: escribe "Aldea: turno N, todo en orden" en el bufer (RSI), con N = EDX (1 a 9)
armar_turno:
        mov     rdi, rsi
        lea     rsi, [t_turno]
.copiar:
        lodsb
        cmp     al, '#'
        jne     .poner
        lea     eax, [edx + '0']
.poner: stosb
        test    al, al
        jnz     .copiar
        ret

section '.data' writeable
t_turno     db 'Aldea: turno #, todo en orden', 0
t_dormir    db 'Aldea: no hay mas turnos, me voy a dormir', 0
linea       rb 64

section '.note.GNU-stack'
```

#### Salida esperada
```
== El entrenador de Nova: cambiar la memoria de otro proceso ==
Lanzo ./aldea
  aldea> Aldea: turno 1, todo en orden
Nova la congela (PTRACE_ATTACH) y lee su mapa: /proc/PID/maps
  en sus zonas escribibles encontre "todo en orden" 2 veces y lo cambie (/proc/PID/mem)
Nova la suelta (PTRACE_DETACH)
Nova aprieta Enter
  aldea> Aldea: turno 2, todo es fuego
Nova aprieta Enter
  aldea> Aldea: turno 3, todo es fuego
  aldea> Aldea: no hay mas turnos, me voy a dormir
```

#### Solución
```asm
; 33 - Mision 1 (Linux): el ENTRENADOR. Como los "trainers" de los juegos: Nova congela la aldea,
; recorre su memoria buscando un texto y lo cambia, sin cargarle ninguna biblioteca.
; Usa /proc/PID/maps (que zonas de memoria tiene) y /proc/PID/mem (su memoria, como un archivo).
; Ensamblar:  fasm2 mision1_entrenador_linux.asm e.o    Enlazar:  gcc -no-pie e.o -o entrenador
; Ejecutar:   ./entrenador        (con ./aldea al lado)
; enlazar: gcc -no-pie
; usa: aldea
format ELF64

public main
extrn printf
extrn sprintf
extrn fflush
extrn fork
extrn execv
extrn _exit
extrn pipe
extrn dup2
extrn close
extrn write
extrn open
extrn pread
extrn pwrite
extrn fdopen
extrn fopen
extrn fgets
extrn fclose
extrn strstr
extrn strtoul
extrn memmem
extrn waitpid
extrn ptrace

PTRACE_ATTACH   = 16
PTRACE_DETACH   = 17
O_RDWR          = 2
LARGO_TEXTO     = 13                    ; "todo en orden" y "todo es fuego": el MISMO largo

section '.text' executable
main:
        push    rbx                     ; RBX = el PID de la aldea
        push    r12
        push    r13
        lea     rdi, [t_titulo]
        xor     eax, eax
        call    printf
        lea     rdi, [a_aldea]
        call    pipe
        lea     rdi, [de_aldea]
        call    pipe
        xor     edi, edi
        call    fflush
        call    fork
        test    eax, eax
        js      .error
        jz      .hijo
        mov     ebx, eax
        mov     edi, [a_aldea]
        call    close
        mov     edi, [de_aldea + 4]
        call    close
        mov     edi, [de_aldea]
        lea     rsi, [t_modo_r]
        call    fdopen
        mov     [entrada], rax

        call    escuchar
        call    entrenar
        test    eax, eax
        jnz     .error
        call    apretar_enter
        call    escuchar
        call    apretar_enter
        call    escuchar
        mov     edi, [a_aldea + 4]
        call    close
        call    escuchar
        mov     edi, ebx
        lea     rsi, [estado]
        xor     edx, edx
        call    waitpid
        xor     eax, eax
        jmp     .salir
.error:
        lea     rdi, [t_error]
        xor     eax, eax
        call    printf
        mov     eax, 1
.salir: pop     r13
        pop     r12
        pop     rbx
        ret

.hijo:
        mov     edi, [a_aldea]
        xor     esi, esi
        call    dup2
        mov     edi, [de_aldea + 4]
        mov     esi, 1
        call    dup2
        mov     edi, [a_aldea]
        call    close
        mov     edi, [a_aldea + 4]
        call    close
        mov     edi, [de_aldea]
        call    close
        mov     edi, [de_aldea + 4]
        call    close
        lea     rdi, [t_aldea]
        lea     rsi, [argumentos]
        call    execv
        mov     edi, 127
        call    _exit

; escuchar: lee un renglon de la aldea y lo muestra
escuchar:
        sub     rsp, 8
        lea     rdi, [renglon]
        mov     esi, 256
        mov     rdx, [entrada]
        call    fgets
        test    rax, rax
        jz      .nada
        lea     rdi, [f_aldea]
        lea     rsi, [renglon]
        xor     eax, eax
        call    printf
.nada:  add     rsp, 8
        ret

; apretar_enter: "aprieta Enter" en el teclado de la aldea
apretar_enter:
        sub     rsp, 8
        lea     rdi, [t_enter]
        xor     eax, eax
        call    printf
        mov     edi, [a_aldea + 4]
        lea     rsi, [t_salto]
        mov     edx, 1
        call    write
        add     rsp, 8
        ret

; entrenar: RBX = PID. Busca "todo en orden" en las zonas ESCRIBIBLES del programa aldea y lo
; reemplaza. Devuelve EAX = 0 si salio bien
entrenar:
        push    r12                     ; R12 = el mapa (FILE *)
        push    r13                     ; R13 = /proc/PID/mem (descriptor)
        push    r14                     ; R14 = el comienzo de la zona
        push    r15                     ; R15 = el final
        push    rbp                     ; RBP = donde se busca adentro del bufer
        mov     edi, PTRACE_ATTACH      ; [1] congelarla (y tener permiso de ptrace sobre ella)
        mov     esi, ebx
        xor     edx, edx
        xor     ecx, ecx
        xor     eax, eax
        call    ptrace
        test    rax, rax
        jnz     .fallo
        mov     edi, ebx
        lea     rsi, [estado]
        xor     edx, edx
        call    waitpid
        lea     rdi, [t_congelada]
        xor     eax, eax
        call    printf

        lea     rdi, [ruta]             ; [2] su memoria, como un archivo: leer y escribir en
        lea     rsi, [f_mem]            ;     la posicion = la direccion
        mov     edx, ebx
        xor     eax, eax
        call    sprintf
        lea     rdi, [ruta]
        mov     esi, O_RDWR
        xor     eax, eax
        call    open
        test    eax, eax
        js      .fallo
        mov     r13d, eax
        lea     rdi, [ruta]             ; [3] su mapa: un renglon por zona
        lea     rsi, [f_maps]
        mov     edx, ebx
        xor     eax, eax
        call    sprintf
        lea     rdi, [ruta]
        lea     rsi, [t_modo_r]
        call    fopen
        test    rax, rax
        jz      .fallo
        mov     r12, rax

.renglon:                               ; "00404000-00405000 rw-p 00003000 08:02 1234  /ruta/aldea"
        lea     rdi, [renglon]
        mov     esi, 256
        mov     rdx, r12
        call    fgets
        test    rax, rax
        jz      .fin_mapa
        lea     rdi, [renglon]
        lea     rsi, [t_nombre]         ; solo las zonas del programa aldea...
        call    strstr
        test    rax, rax
        jz      .renglon
        lea     rdi, [renglon]
        lea     rsi, [t_rw]             ; ...que se pueden escribir (sus datos)
        call    strstr
        test    rax, rax
        jz      .renglon
        lea     rdi, [renglon]          ; el comienzo (hexadecimal)
        lea     rsi, [fin_numero]
        mov     edx, 16
        call    strtoul
        mov     r14, rax
        mov     rdi, [fin_numero]       ; despues del '-', el final
        inc     rdi
        xor     esi, esi
        mov     edx, 16
        call    strtoul
        mov     r15, rax
        sub     r15, r14                ; R15 = el tamano
        cmp     r15, TAM_BUFER
        ja      .renglon                ; (una zona muy grande no es la nuestra)
        mov     edi, r13d               ; [4] leer la zona entera
        lea     rsi, [bufer]
        mov     rdx, r15
        mov     rcx, r14
        call    pread
        cmp     rax, r15
        jne     .renglon
        lea     rbp, [bufer]
.buscar:                                ; [5] buscar el texto (memmem: como strstr, con largos)
        mov     rdi, rbp
        lea     rsi, [bufer + r15]
        sub     rsi, rbp
        lea     rdx, [t_viejo]
        mov     ecx, LARGO_TEXTO
        call    memmem
        test    rax, rax
        jz      .renglon
        lea     rbp, [rax + LARGO_TEXTO]
        sub     rax, bufer              ; la posicion en el bufer...
        lea     rcx, [r14 + rax]        ; ...= la direccion en la aldea
        mov     edi, r13d               ; [6] escribir el texto nuevo ahi
        lea     rsi, [t_nuevo]
        mov     edx, LARGO_TEXTO
        call    pwrite
        inc     dword [cambios]
        jmp     .buscar

.fin_mapa:
        mov     rdi, r12
        call    fclose
        mov     edi, r13d
        call    close
        lea     rdi, [f_cambie]
        mov     esi, [cambios]
        xor     eax, eax
        call    printf
        mov     edi, PTRACE_DETACH      ; [7] soltarla
        mov     esi, ebx
        xor     edx, edx
        xor     ecx, ecx
        xor     eax, eax
        call    ptrace
        lea     rdi, [t_suelto]
        xor     eax, eax
        call    printf
        xor     eax, eax
        jmp     .volver
.fallo: mov     eax, 1
.volver:
        pop     rbp
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        ret

section '.data' writeable
t_titulo    db '== El entrenador de Nova: cambiar la memoria de otro proceso ==', 10, 'Lanzo ./aldea', 10, 0
t_aldea     db './aldea', 0
argumentos  dq t_aldea, 0
t_modo_r    db 'r', 0
f_aldea     db '  aldea> %s', 0
t_enter     db 'Nova aprieta Enter', 10, 0
t_salto     db 10
t_congelada db 'Nova la congela (PTRACE_ATTACH) y lee su mapa: /proc/PID/maps', 10, 0
f_mem       db '/proc/%d/mem', 0
f_maps      db '/proc/%d/maps', 0
t_nombre    db '/aldea', 10, 0          ; el renglon TERMINA en "/aldea" (no en libinyectado...)
t_rw        db ' rw', 0
t_viejo     db 'todo en orden'
t_nuevo     db 'todo es fuego'
f_cambie    db '  en sus zonas escribibles encontre "todo en orden" %d veces y lo cambie (/proc/PID/mem)', 10, 0
t_suelto    db 'Nova la suelta (PTRACE_DETACH)', 10, 0
t_error     db 'Algo fallo', 10, 0
a_aldea     dd 0, 0
de_aldea    dd 0, 0
estado      dd 0
cambios     dd 0
entrada     dq 0
fin_numero  dq 0
ruta        rb 64
renglon     rb 256
TAM_BUFER   = 65536
bufer       rb TAM_BUFER

section '.note.GNU-stack'
```

#### Al superarla
—Sin cargarle nada —dice Nova—. Le entré a la memoria por `/proc/PID/mem` como quien abre un archivo, busqué el texto y lo pisé con otro del mismo largo. La aldea ni se despeinó.

#### Imagen
- Supernova, con un buscaminas y un lápiz, tacha «todo en orden» escrito en la pared de una casa-proceso y encima escribe «todo es fuego», de exactamente el mismo ancho.

### Micro-misión R03-N14-P4 · El entrenador en Windows (VirtualQueryEx)

```meta
lugar: La aldea (orilla de Windows)
personajes: Supernova, Gheco
criatura: espectro
carta: VirtualQueryEx | recorrer las zonas de memoria de otro proceso para saber cuales se pueden escribir
recompensa: xp 20, oro 20
```

#### Escena
—El mismo truco, en Windows —dice Nova—. Acá no hace falta ni congelarla. —`VirtualQueryEx` te cuenta zona por zona —dice Gheco—, y `ReadProcessMemory` / `WriteProcessMemory` las leen y las escriben, de afuera.

#### Gheco sugiere
En Windows el entrenador ni siquiera congela a la aldea. Recorre su memoria con **`VirtualQueryEx`**: pregunta «¿qué hay en esta dirección?» y devuelve una zona (dónde empieza, cuánto mide, qué permiso tiene). Avanza al final de una y pregunta por la siguiente.

Se queda con las zonas que **se pueden escribir** y que vienen de la imagen del programa (`MEM_IMAGE`, `PAGE_READWRITE`/`PAGE_WRITECOPY`…), las lee con `ReadProcessMemory`, busca el texto y lo pisa con `WriteProcessMemory`.

Igual que en Linux, el texto nuevo tiene que medir **lo mismo** que el viejo: `LARGO_TEXTO` = 13.

Palabras nuevas: `VirtualQueryEx(proceso, dir, &info, tam)` cuenta cómo es la zona de memoria que contiene `dir` en otro proceso (base, tamaño, estado y permiso), sin leer su contenido. `ReadProcessMemory` es `WriteProcessMemory` al revés: copia bytes **desde** otro proceso.

#### Desafío
El texto viejo y el nuevo miden **13** bytes. El código inicial reemplaza de a **4** bytes: cambia `"todo"` por `"todo"` y no se nota nada.

#### Pasos
1. Ejecutá: la aldea sigue diciendo «todo en orden» en los turnos 2 y 3.
2. Buscá `LARGO_TEXTO         = 4`.
3. Cambiá el `4` por `13`.
4. Ejecutá: ahora los turnos 2 y 3 dicen «todo es fuego».

#### Archivo
entrenador.asm

#### Código inicial
```asm
; 33 - Mision 1 (Windows): el ENTRENADOR. Como los "trainers" de los juegos: Nova recorre la memoria
; de la aldea buscando un texto y lo cambia, sin cargarle ninguna DLL.
; VirtualQueryEx (que zonas tiene), ReadProcessMemory y WriteProcessMemory.
; Ensamblar:  fasm2 mision1_entrenador_windows.asm entrenador.exe    Ejecutar:  entrenador.exe
;             (con aldea.exe al lado)
; usa: aldea.exe
format PE64 console 5.0
entry inicio
include 'win64a.inc'

INFINITE            = 0FFFFFFFFh
HANDLE_FLAG_INHERIT = 1
MEM_COMMIT          = 1000h             ; zona con memoria de verdad
MEM_IMAGE           = 1000000h          ; zona que viene de un .exe o una DLL
PAGE_READWRITE      = 4                 ; leer y escribir
PAGE_WRITECOPY      = 8                 ; leer y escribir "con copia" (los datos de un .exe: ver el README)
PAGE_EXECUTE_READWRITE = 40h
PAGE_EXECUTE_WRITECOPY = 80h
SE_PUEDE_ESCRIBIR   = PAGE_READWRITE + PAGE_WRITECOPY + PAGE_EXECUTE_READWRITE + PAGE_EXECUTE_WRITECOPY
LARGO_TEXTO         = 4                ; "todo en orden" y "todo es fuego": el MISMO largo
TAM_BUFER           = 65536

; MEMORY_BASIC_INFORMATION (64 bits): lo que VirtualQueryEx cuenta de una zona
MBI_BASE    = 0                         ; dq: donde empieza
MBI_TAMANO  = 24                        ; dq: cuanto mide
MBI_ESTADO  = 32                        ; dd: MEM_COMMIT, MEM_RESERVE o MEM_FREE
MBI_PERMISO = 36                        ; dd: PAGE_READWRITE, PAGE_READONLY...
MBI_TIPO    = 40                        ; dd: MEM_IMAGE, MEM_MAPPED o MEM_PRIVATE
TAM_MBI     = 48

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  printf, t_titulo
        invoke  fflush, 0
        invoke  CreatePipe, aldea_lee, nova_escribe, seguridad, 0
        invoke  CreatePipe, nova_lee, aldea_escribe, seguridad, 0
        invoke  SetHandleInformation, [nova_escribe], HANDLE_FLAG_INHERIT, 0
        invoke  SetHandleInformation, [nova_lee], HANDLE_FLAG_INHERIT, 0
        mov     [arranque.cb], sizeof.STARTUPINFO
        mov     [arranque.dwFlags], STARTF_USESTDHANDLES
        mov     rax, [aldea_lee]
        mov     [arranque.hStdInput], rax
        mov     rax, [aldea_escribe]
        mov     [arranque.hStdOutput], rax
        mov     [arranque.hStdError], rax
        invoke  CreateProcessA, 0, t_aldea, 0, 0, TRUE, 0, 0, 0, arranque, proceso
        test    eax, eax
        jz      .error
        invoke  CloseHandle, [aldea_lee]
        invoke  CloseHandle, [aldea_escribe]

        fastcall escuchar
        fastcall entrenar
        fastcall apretar_enter
        fastcall escuchar
        fastcall apretar_enter
        fastcall escuchar
        invoke  CloseHandle, [nova_escribe]
        fastcall escuchar
        invoke  WaitForSingleObject, [proceso.hProcess], INFINITE
        invoke  CloseHandle, [proceso.hThread]
        invoke  CloseHandle, [proceso.hProcess]
        invoke  exit, 0
.error:
        invoke  GetLastError
        invoke  printf, f_error, rax
        invoke  exit, 1
        endf

; escuchar: lee un renglon de la aldea (de a un byte, hasta el fin de linea) y lo muestra
proc escuchar uses rbx
        xor     ebx, ebx
.letra: lea     rdx, [renglon + rbx]
        invoke  ReadFile, [nova_lee], rdx, 1, leidos, 0
        test    eax, eax
        jz      .fin
        cmp     [leidos], 0
        je      .fin
        mov     al, [renglon + rbx]
        cmp     al, 13                  ; el 13 del fin de linea de Windows: no se guarda
        je      .letra
        inc     ebx
        cmp     al, 10
        je      .fin
        cmp     ebx, 254
        jb      .letra
.fin:   test    ebx, ebx
        jz      .nada
        mov     byte [renglon + rbx], 0
        invoke  printf, f_aldea, renglon
.nada:  ret
endp

; apretar_enter: un Enter en el teclado de la aldea
proc apretar_enter
        invoke  printf, t_enter
        invoke  WriteFile, [nova_escribe], t_salto, 1, leidos, 0
        ret
endp

; entrenar: recorre las zonas de memoria de la aldea, de la direccion 0 para arriba, y en las de
; imagen (.exe y DLL) que se pueden escribir busca "todo en orden" y lo cambia
proc entrenar uses rbx rsi rdi r12
        invoke  printf, t_recorro
        xor     ebx, ebx                ; RBX = la direccion que se pregunta
.zona:  invoke  VirtualQueryEx, [proceso.hProcess], rbx, zona, TAM_MBI
        test    rax, rax
        jz      .listo                  ; 0: no hay mas zonas
        mov     r12, qword [zona + MBI_TAMANO]
        cmp     dword [zona + MBI_ESTADO], MEM_COMMIT
        jne     .siguiente
        cmp     dword [zona + MBI_TIPO], MEM_IMAGE
        jne     .siguiente
        test    dword [zona + MBI_PERMISO], SE_PUEDE_ESCRIBIR
        jz      .siguiente
        cmp     r12, TAM_BUFER
        ja      .siguiente
        invoke  ReadProcessMemory, [proceso.hProcess], qword [zona + MBI_BASE], bufer, r12, 0
        test    eax, eax
        jz      .siguiente
        ; buscar el texto en el bufer (a mano: msvcrt no tiene memmem)
        xor     esi, esi                ; RSI = la posicion
.posicion:
        lea     rax, [rsi + LARGO_TEXTO]
        cmp     rax, r12
        ja      .siguiente
        lea     rdi, [bufer + rsi]
        lea     rdx, [t_viejo]
        mov     ecx, LARGO_TEXTO
.letra: mov     al, [rdi]
        cmp     al, [rdx]
        jne     .no_es
        inc     rdi
        inc     rdx
        dec     ecx
        jnz     .letra
        mov     rax, qword [zona + MBI_BASE]  ; encontrado: la direccion en la aldea = la zona + la posicion
        add     rax, rsi
        invoke  WriteProcessMemory, [proceso.hProcess], rax, t_nuevo, LARGO_TEXTO, 0
        inc     [cambios]
        add     rsi, LARGO_TEXTO
        jmp     .posicion
.no_es: inc     rsi
        jmp     .posicion
.siguiente:
        add     rbx, qword [zona + MBI_TAMANO]        ; la zona que sigue
        jmp     .zona
.listo: invoke  printf, f_cambie, [cambios]
        ret
endp

section '.data' data readable writeable
t_titulo    db '== El entrenador de Nova: cambiar la memoria de otro proceso ==', 10, 'Lanzo aldea.exe', 10, 0
t_aldea     db 'aldea.exe', 0
f_aldea     db '  aldea> %s', 0
t_enter     db 'Nova aprieta Enter', 10, 0
t_salto     db 10
t_recorro   db 'Nova recorre las zonas de memoria de la aldea (VirtualQueryEx), sin congelarla', 10, 0
t_viejo     db 'todo en orden'
t_nuevo     db 'todo es fuego'
f_cambie    db '  en sus zonas escribibles encontre "todo en orden" %d veces y lo cambie (WriteProcessMemory)', 10, 0
f_error     db 'Algo fallo: error %d', 10, 0
seguridad   dd 24, 0
            dq 0
            dd TRUE, 0
aldea_lee   dq 0
nova_escribe dq 0
nova_lee    dq 0
aldea_escribe dq 0
leidos      dd 0
cambios     dd 0
arranque    STARTUPINFO
proceso     PROCESS_INFORMATION
align 8
zona        rb TAM_MBI
renglon     rb 256
bufer       rb TAM_BUFER

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt,   'MSVCRT.DLL'
import  kernel32, CreateProcessA, 'CreateProcessA', CreatePipe, 'CreatePipe', \
                  SetHandleInformation, 'SetHandleInformation', ReadFile, 'ReadFile', \
                  WriteFile, 'WriteFile', CloseHandle, 'CloseHandle', \
                  WaitForSingleObject, 'WaitForSingleObject', GetLastError, 'GetLastError', \
                  VirtualQueryEx, 'VirtualQueryEx', ReadProcessMemory, 'ReadProcessMemory', \
                  WriteProcessMemory, 'WriteProcessMemory'
import  msvcrt,   printf, 'printf', fflush, 'fflush', exit, 'exit'
```

#### Archivos
aldea.asm
```asm
; 33 - La aldea (Windows): la VICTIMA, un programa comun y corriente. Anuncia cada turno con puts
; y espera un Enter. No sabe nada de espectros. (La lanza y la maneja main.asm, el inyector.)
; Ensamblar:  fasm2 aldea.asm aldea.exe    Ejecutar:  aldea.exe
; programa: aldea.exe
format PE64 console 5.0
entry inicio
include 'win64a.inc'

TURNOS = 3

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  GetStdHandle, STD_INPUT_HANDLE
        mov     r12, rax                ; R12 = el teclado (o la tuberia que lo reemplace)
        mov     ebx, 1                  ; RBX = el turno
.turno:
        lea     rdi, [linea]            ; "Aldea: turno N, todo en orden"
        lea     rsi, [t_turno]
.copiar:
        lodsb
        cmp     al, '#'
        jne     .poner
        lea     eax, [ebx + '0']
.poner: stosb
        test    al, al
        jnz     .copiar
        invoke  puts, linea             ; [1] el anuncio: lo que el espectro va a interceptar
        invoke  fflush, 0               ; [2] la salida es una tuberia: mandarla YA (31)
        invoke  ReadFile, r12, linea, 64, leidos, 0     ; [3] esperar un Enter
        test    eax, eax
        jz      .fin                    ; no hay mas entrada (la tuberia se cerro)
        cmp     [leidos], 0
        je      .fin
        inc     ebx
        cmp     ebx, TURNOS
        jbe     .turno
.fin:   invoke  puts, t_dormir
        invoke  exit, 0
        endf

section '.data' data readable writeable
t_turno     db 'Aldea: turno #, todo en orden', 0
t_dormir    db 'Aldea: no hay mas turnos, me voy a dormir', 0
leidos      dd 0
linea       rb 64

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt,   'MSVCRT.DLL'
import  kernel32, GetStdHandle, 'GetStdHandle', ReadFile, 'ReadFile'
import  msvcrt,   puts, 'puts', fflush, 'fflush', exit, 'exit'
```

#### Salida esperada
```
== El entrenador de Nova: cambiar la memoria de otro proceso ==
Lanzo aldea.exe
  aldea> Aldea: turno 1, todo en orden
Nova recorre las zonas de memoria de la aldea (VirtualQueryEx), sin congelarla
  en sus zonas escribibles encontre "todo en orden" 2 veces y lo cambie (WriteProcessMemory)
Nova aprieta Enter
  aldea> Aldea: turno 2, todo es fuego
Nova aprieta Enter
  aldea> Aldea: turno 3, todo es fuego
  aldea> Aldea: no hay mas turnos, me voy a dormir
```

#### Solución
```asm
; 33 - Mision 1 (Windows): el ENTRENADOR. Como los "trainers" de los juegos: Nova recorre la memoria
; de la aldea buscando un texto y lo cambia, sin cargarle ninguna DLL.
; VirtualQueryEx (que zonas tiene), ReadProcessMemory y WriteProcessMemory.
; Ensamblar:  fasm2 mision1_entrenador_windows.asm entrenador.exe    Ejecutar:  entrenador.exe
;             (con aldea.exe al lado)
; usa: aldea.exe
format PE64 console 5.0
entry inicio
include 'win64a.inc'

INFINITE            = 0FFFFFFFFh
HANDLE_FLAG_INHERIT = 1
MEM_COMMIT          = 1000h             ; zona con memoria de verdad
MEM_IMAGE           = 1000000h          ; zona que viene de un .exe o una DLL
PAGE_READWRITE      = 4                 ; leer y escribir
PAGE_WRITECOPY      = 8                 ; leer y escribir "con copia" (los datos de un .exe: ver el README)
PAGE_EXECUTE_READWRITE = 40h
PAGE_EXECUTE_WRITECOPY = 80h
SE_PUEDE_ESCRIBIR   = PAGE_READWRITE + PAGE_WRITECOPY + PAGE_EXECUTE_READWRITE + PAGE_EXECUTE_WRITECOPY
LARGO_TEXTO         = 13                ; "todo en orden" y "todo es fuego": el MISMO largo
TAM_BUFER           = 65536

; MEMORY_BASIC_INFORMATION (64 bits): lo que VirtualQueryEx cuenta de una zona
MBI_BASE    = 0                         ; dq: donde empieza
MBI_TAMANO  = 24                        ; dq: cuanto mide
MBI_ESTADO  = 32                        ; dd: MEM_COMMIT, MEM_RESERVE o MEM_FREE
MBI_PERMISO = 36                        ; dd: PAGE_READWRITE, PAGE_READONLY...
MBI_TIPO    = 40                        ; dd: MEM_IMAGE, MEM_MAPPED o MEM_PRIVATE
TAM_MBI     = 48

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  printf, t_titulo
        invoke  fflush, 0
        invoke  CreatePipe, aldea_lee, nova_escribe, seguridad, 0
        invoke  CreatePipe, nova_lee, aldea_escribe, seguridad, 0
        invoke  SetHandleInformation, [nova_escribe], HANDLE_FLAG_INHERIT, 0
        invoke  SetHandleInformation, [nova_lee], HANDLE_FLAG_INHERIT, 0
        mov     [arranque.cb], sizeof.STARTUPINFO
        mov     [arranque.dwFlags], STARTF_USESTDHANDLES
        mov     rax, [aldea_lee]
        mov     [arranque.hStdInput], rax
        mov     rax, [aldea_escribe]
        mov     [arranque.hStdOutput], rax
        mov     [arranque.hStdError], rax
        invoke  CreateProcessA, 0, t_aldea, 0, 0, TRUE, 0, 0, 0, arranque, proceso
        test    eax, eax
        jz      .error
        invoke  CloseHandle, [aldea_lee]
        invoke  CloseHandle, [aldea_escribe]

        fastcall escuchar
        fastcall entrenar
        fastcall apretar_enter
        fastcall escuchar
        fastcall apretar_enter
        fastcall escuchar
        invoke  CloseHandle, [nova_escribe]
        fastcall escuchar
        invoke  WaitForSingleObject, [proceso.hProcess], INFINITE
        invoke  CloseHandle, [proceso.hThread]
        invoke  CloseHandle, [proceso.hProcess]
        invoke  exit, 0
.error:
        invoke  GetLastError
        invoke  printf, f_error, rax
        invoke  exit, 1
        endf

; escuchar: lee un renglon de la aldea (de a un byte, hasta el fin de linea) y lo muestra
proc escuchar uses rbx
        xor     ebx, ebx
.letra: lea     rdx, [renglon + rbx]
        invoke  ReadFile, [nova_lee], rdx, 1, leidos, 0
        test    eax, eax
        jz      .fin
        cmp     [leidos], 0
        je      .fin
        mov     al, [renglon + rbx]
        cmp     al, 13                  ; el 13 del fin de linea de Windows: no se guarda
        je      .letra
        inc     ebx
        cmp     al, 10
        je      .fin
        cmp     ebx, 254
        jb      .letra
.fin:   test    ebx, ebx
        jz      .nada
        mov     byte [renglon + rbx], 0
        invoke  printf, f_aldea, renglon
.nada:  ret
endp

; apretar_enter: un Enter en el teclado de la aldea
proc apretar_enter
        invoke  printf, t_enter
        invoke  WriteFile, [nova_escribe], t_salto, 1, leidos, 0
        ret
endp

; entrenar: recorre las zonas de memoria de la aldea, de la direccion 0 para arriba, y en las de
; imagen (.exe y DLL) que se pueden escribir busca "todo en orden" y lo cambia
proc entrenar uses rbx rsi rdi r12
        invoke  printf, t_recorro
        xor     ebx, ebx                ; RBX = la direccion que se pregunta
.zona:  invoke  VirtualQueryEx, [proceso.hProcess], rbx, zona, TAM_MBI
        test    rax, rax
        jz      .listo                  ; 0: no hay mas zonas
        mov     r12, qword [zona + MBI_TAMANO]
        cmp     dword [zona + MBI_ESTADO], MEM_COMMIT
        jne     .siguiente
        cmp     dword [zona + MBI_TIPO], MEM_IMAGE
        jne     .siguiente
        test    dword [zona + MBI_PERMISO], SE_PUEDE_ESCRIBIR
        jz      .siguiente
        cmp     r12, TAM_BUFER
        ja      .siguiente
        invoke  ReadProcessMemory, [proceso.hProcess], qword [zona + MBI_BASE], bufer, r12, 0
        test    eax, eax
        jz      .siguiente
        ; buscar el texto en el bufer (a mano: msvcrt no tiene memmem)
        xor     esi, esi                ; RSI = la posicion
.posicion:
        lea     rax, [rsi + LARGO_TEXTO]
        cmp     rax, r12
        ja      .siguiente
        lea     rdi, [bufer + rsi]
        lea     rdx, [t_viejo]
        mov     ecx, LARGO_TEXTO
.letra: mov     al, [rdi]
        cmp     al, [rdx]
        jne     .no_es
        inc     rdi
        inc     rdx
        dec     ecx
        jnz     .letra
        mov     rax, qword [zona + MBI_BASE]  ; encontrado: la direccion en la aldea = la zona + la posicion
        add     rax, rsi
        invoke  WriteProcessMemory, [proceso.hProcess], rax, t_nuevo, LARGO_TEXTO, 0
        inc     [cambios]
        add     rsi, LARGO_TEXTO
        jmp     .posicion
.no_es: inc     rsi
        jmp     .posicion
.siguiente:
        add     rbx, qword [zona + MBI_TAMANO]        ; la zona que sigue
        jmp     .zona
.listo: invoke  printf, f_cambie, [cambios]
        ret
endp

section '.data' data readable writeable
t_titulo    db '== El entrenador de Nova: cambiar la memoria de otro proceso ==', 10, 'Lanzo aldea.exe', 10, 0
t_aldea     db 'aldea.exe', 0
f_aldea     db '  aldea> %s', 0
t_enter     db 'Nova aprieta Enter', 10, 0
t_salto     db 10
t_recorro   db 'Nova recorre las zonas de memoria de la aldea (VirtualQueryEx), sin congelarla', 10, 0
t_viejo     db 'todo en orden'
t_nuevo     db 'todo es fuego'
f_cambie    db '  en sus zonas escribibles encontre "todo en orden" %d veces y lo cambie (WriteProcessMemory)', 10, 0
f_error     db 'Algo fallo: error %d', 10, 0
seguridad   dd 24, 0
            dq 0
            dd TRUE, 0
aldea_lee   dq 0
nova_escribe dq 0
nova_lee    dq 0
aldea_escribe dq 0
leidos      dd 0
cambios     dd 0
arranque    STARTUPINFO
proceso     PROCESS_INFORMATION
align 8
zona        rb TAM_MBI
renglon     rb 256
bufer       rb TAM_BUFER

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt,   'MSVCRT.DLL'
import  kernel32, CreateProcessA, 'CreateProcessA', CreatePipe, 'CreatePipe', \
                  SetHandleInformation, 'SetHandleInformation', ReadFile, 'ReadFile', \
                  WriteFile, 'WriteFile', CloseHandle, 'CloseHandle', \
                  WaitForSingleObject, 'WaitForSingleObject', GetLastError, 'GetLastError', \
                  VirtualQueryEx, 'VirtualQueryEx', ReadProcessMemory, 'ReadProcessMemory', \
                  WriteProcessMemory, 'WriteProcessMemory'
import  msvcrt,   printf, 'printf', fflush, 'fflush', exit, 'exit'
```

#### Al superarla
—Ni la congelé —dice Nova—. `VirtualQueryEx` me dijo qué zonas se podían escribir, y `WriteProcessMemory` hizo el resto, desde afuera. En Windows alcanza con el permiso.

#### Imagen
- Supernova mira una casa-proceso de Windows con rayos X (VirtualQueryEx): algunas ventanas brillan (se pueden escribir) y por una de ellas cambia el cartel de adentro sin entrar.

### Micro-misión R03-N14-P5 · El guardián del Gremio (Linux): darse cuenta

```meta
lugar: La aldea con guardián (orilla de Linux)
personajes: Supernova, Sinapsis
criatura: espectro
carta: dl_iterate_phdr | recorrer los modulos cargados: si aparece uno nuevo, alguien se metio
recompensa: xp 20, oro 20
```

#### Escena
El Gremio le pide a Nova lo contrario de todo lo anterior: una aldea que **se dé cuenta** si la inyectan. —Fácil —dice Nova—. Antes de cada turno cuento mis módulos; si aparece uno que no estaba, aviso y me cierro.

#### Gheco sugiere
La defensa más simple: **contar los módulos** (el programa + sus bibliotecas) al arrancar, y volver a contarlos antes de cada turno. Si apareció uno nuevo, alguien inyectó algo.

**`dl_iterate_phdr(callback, dato)`** recorre los módulos cargados y llama a `callback` **una vez por módulo**. En cada llamada recibe un `info`: `+0` dónde se cargó, `+8` su nombre (el programa principal: `""`). El guardián solo **cuenta** (y se guarda el nombre del último, que es el intruso).

Para probarlo sin otro programa, esta aldea con guardián **se carga sola** `libinyectado.so` en el turno 2 (un *simulacro*: igual que si se la inyectaran desde afuera, como en P1 y P2). El guardián lo detecta antes del turno 2, avisa y se cierra con código **3**.

Palabras nuevas: `dl_iterate_phdr` es la forma portable de preguntar «¿qué módulos tengo cargados?» sin leer `/proc` a mano; le pasás una función tuya (un *callback*) y el sistema la llama por cada módulo. `exit(código)` termina el programa devolviendo ese número (3 = «me invadieron»).

#### Desafío
En `un_modulo` (la función que `dl_iterate_phdr` llama por cada módulo) hay que **sumar uno** a la cuenta. El código inicial no cuenta, así que la cuenta queda siempre igual y nunca detecta nada.

#### Pasos
1. Ejecutá: el espectro entra y cambia el `puts` de la aldea; el guardián **no se da cuenta** (los turnos 2 y 3 salen con `[espectro]`).
2. Buscá en `un_modulo` la línea `nop                             ; MAL: no cuenta este modulo`.
3. Cambiala por `inc     dword [cuenta]`: contar este módulo.
4. Ejecutá: al aparecer el módulo nuevo, el guardián avisa y la aldea se cierra con código 3.

#### Archivo
guardian.asm

#### Código inicial
```asm
; 33 - Encargo del Gremio (Linux): la aldea con GUARDIAN. Antes de cada turno cuenta los modulos
; (programa + bibliotecas) que tiene cargados; si aparecio uno nuevo, avisa cual y cierra la aldea.
; Ensamblar:  fasm2 gremio_guardian_linux.asm g.o    Enlazar:  gcc -no-pie g.o -o guardian
; Ejecutar:   ./guardian --simulacro   (se carga sola libinyectado.so en el turno 2, como si la inyectaran)
;             o renombrala "aldea" y lanzala con el main de linux/ (la inyeccion de verdad)
; enlazar: gcc -no-pie
; usa: libinyectado.so
format ELF64

public main
extrn puts
extrn printf
extrn fflush
extrn fgets
extrn strcmp
extrn strrchr
extrn dlopen
extrn dl_iterate_phdr                   ; recorre los modulos cargados, llamando a una funcion nuestra
extrn exit
extrn stdin

TURNOS   = 3
RTLD_NOW = 2

section '.text' executable
main:                                   ; EDI = argc, RSI = argv
        push    rbx                     ; RBX = el turno
        push    r12                     ; R12 = 1 si es simulacro
        push    r13
        mov     r12d, 1                 ; demostracion: la aldea se carga sola la biblioteca
.contar:
        call    contar_modulos          ; [1] los de siempre, al arrancar
        mov     eax, [cuenta]
        mov     [cuenta_inicial], eax
        mov     ebx, 1
.turno:
        call    contar_modulos          ; [2] antes de cada turno: hay alguno mas?
        mov     eax, [cuenta]
        cmp     eax, [cuenta_inicial]
        jne     .intruso
        lea     rdi, [t_turno]
        mov     byte [t_turno + POS_NUMERO], bl
        add     byte [t_turno + POS_NUMERO], '0'
        call    puts
        xor     edi, edi
        call    fflush
        test    r12d, r12d
        jz      .esperar
        cmp     ebx, 1                  ; simulacro: despues del turno 1, la "inyeccion"
        jne     .siguiente
        lea     rdi, [t_aviso]
        xor     eax, eax
        call    printf
        lea     rdi, [t_biblioteca]
        mov     esi, RTLD_NOW
        call    dlopen
        jmp     .siguiente
.esperar:
        lea     rdi, [linea]
        mov     esi, 64
        mov     rdx, [stdin]
        call    fgets
        test    rax, rax
        jz      .fin
.siguiente:
        inc     ebx
        cmp     ebx, TURNOS
        jbe     .turno
.fin:   lea     rdi, [t_dormir]
        call    puts
        xor     eax, eax
        pop     r13
        pop     r12
        pop     rbx
        ret

.intruso:                               ; [3] el nombre del ultimo modulo (el nuevo), sin la ruta
        mov     rdi, [ultimo]
        mov     esi, '/'
        call    strrchr
        lea     rsi, [rax + 1]
        test    rax, rax
        jnz     .avisar
        mov     rsi, [ultimo]
.avisar:
        lea     rdi, [f_intruso]
        xor     eax, eax
        call    printf
        xor     edi, edi
        call    fflush
        mov     edi, 3                  ; 3 = "me invadieron"
        call    exit

; contar_modulos: cuenta = cuantos modulos hay; ultimo = el nombre del ultimo
contar_modulos:
        sub     rsp, 8
        mov     dword [cuenta], 0
        lea     rdi, [un_modulo]
        xor     esi, esi
        call    dl_iterate_phdr
        add     rsp, 8
        ret

; un_modulo(info, tamano, dato): dl_iterate_phdr la llama UNA vez por modulo.
; info: +0 donde se cargo, +8 su nombre (el programa principal: "")
un_modulo:
        nop                             ; MAL: no cuenta este modulo
        mov     rax, [rdi + 8]
        mov     [ultimo], rax
        xor     eax, eax                ; 0 = "segui con el siguiente"
        ret

section '.data' writeable
t_simulacro  db '--simulacro', 0
t_turno      db 'Aldea: turno #, todo en orden', 0
POS_NUMERO   = 13
t_dormir     db 'Aldea: no hay mas turnos, me voy a dormir', 0
t_aviso      db '  (simulacro: la aldea se carga ./libinyectado.so, como si se la inyectaran)', 10, 0
t_biblioteca db './libinyectado.so', 0
f_intruso    db '  guardian: hay un modulo nuevo en la aldea: %s -> la aldea se cierra', 10, 0
cuenta       dd 0
cuenta_inicial dd 0
ultimo       dq 0
linea        rb 64

section '.note.GNU-stack'
```

#### Archivos
inyectado.asm
```asm
; 33 - El espectro inyectado (Linux): la biblioteca que main.asm le hace cargar a la aldea con ptrace.
; Al cargarse se ejecuta sola (un "constructor": -Wl,-init,iniciar), busca el casillero de puts en la
; GOT del programa que la cargo y pone ahi su propia funcion (la tecnica del 32, pero desde ADENTRO de otro).
; Ensamblar:  fasm2 inyectado.asm inyectado.o
; Armar:      gcc -shared -Wl,-init,iniciar inyectado.o -o libinyectado.so
; biblioteca: libinyectado.so
; enlazar: gcc -shared -Wl,-init,iniciar
format ELF64

public iniciar                          ; el enlazador la anota como la funcion de arranque (DT_INIT)
extrn dlopen
extrn dlsym
extrn printf
extrn fflush
extrn mprotect
extrn strcmp

RTLD_NOW    = 2
RTLD_DEFAULT = 0
DT_NULL     = 0
DT_PLTRELSZ = 2
DT_STRTAB   = 5
DT_SYMTAB   = 6
DT_JMPREL   = 23
PROT_READ   = 1
PROT_WRITE  = 2

section '.text' executable

; iniciar: el constructor. El cargador (ld.so) lo llama al terminar de cargar la biblioteca,
; antes de que dlopen vuelva. Igual que DllMain en Windows.
iniciar:
        push    rbx
        push    r12
        push    r13                     ; la vuelta + 3 push = 32: alineada
        xor     edi, edi                ; [1] dlopen(NULL): "el programa principal". Devuelve su
        mov     esi, RTLD_NOW           ;     link_map, la ficha que el cargador lleva de cada modulo:
        call    PLT.dlopen              ;     +0 l_addr, +8 l_name, +16 l_ld (su seccion dinamica)
        test    rax, rax
        jz      .volver
        mov     rdi, [rax + 16]
        lea     rsi, [t_puts]
        mov     rdx, [rax]
        call    buscar_casillero        ; [2] el casillero de puts en la GOT de la ALDEA
        test    rax, rax
        jz      .volver
        mov     rbx, rax
        mov     rdi, rbx
        and     rdi, -4096
        mov     esi, 4096
        mov     edx, PROT_READ + PROT_WRITE
        call    PLT.mprotect
        xor     edi, edi                ; [3] el original, pedido por nombre (el casillero puede no
        lea     rsi, [t_puts]           ;     tenerlo todavia: el gancho que se borra solo, 32)
        call    PLT.dlsym
        mov     [original], rax
        lea     rax, [espectro_puts]
        mov     [rbx], rax
        lea     rdi, [t_entre]          ; [4] avisar (en la salida de la aldea: lo ve el inyector)
        xor     eax, eax
        call    PLT.printf
        xor     edi, edi
        call    PLT.fflush
.volver:
        pop     r13
        pop     r12
        pop     rbx
        ret

; espectro_puts: el puts falso (como en el 32)
espectro_puts:
        push    rbx
        mov     rbx, rdi
        lea     rdi, [t_marca]
        xor     eax, eax
        call    PLT.printf
        mov     rdi, rbx
        call    qword [original]
        pop     rbx
        ret

; buscar_casillero: RDI = la seccion dinamica de un programa, RSI = nombre de una funcion importada,
; RDX = l_addr (cuanto se corrio el programa al cargarse: 0 con gcc -no-pie). Devuelve en RAX la
; direccion de su casillero en la GOT, o 0. Es el del 32, con la seccion dinamica como dato:
;   _DYNAMIC: pares (etiqueta, valor) -> donde estan JMPREL, SYMTAB y STRTAB
;   JMPREL: reubicaciones de 24 bytes: r_offset (el casillero), r_info (simbolo << 32 | tipo), r_addend
;   SYMTAB: simbolos de 24 bytes; los primeros 4 = donde empieza su nombre en STRTAB
buscar_casillero:
        push    rbx                     ; RBX = el final de JMPREL
        push    r12                     ; R12 = el nombre buscado
        push    r13                     ; R13 = la reubicacion actual
        push    r14                     ; R14 = SYMTAB
        push    r15                     ; R15 = STRTAB
        push    rbp                     ; RBP = l_addr
        sub     rsp, 8                  ; la vuelta + 6 push + 8 = 64: alineada
        mov     r12, rsi
        mov     rbp, rdx
        mov     rsi, rdi
        xor     ebx, ebx
        xor     r13d, r13d
.etiqueta:
        mov     rax, [rsi]
        mov     rdx, [rsi + 8]
        cmp     rax, DT_NULL
        je      .recorrer
        cmp     rax, DT_PLTRELSZ
        cmove   rbx, rdx
        cmp     rax, DT_STRTAB
        cmove   r15, rdx
        cmp     rax, DT_SYMTAB
        cmove   r14, rdx
        cmp     rax, DT_JMPREL
        cmove   r13, rdx
        add     rsi, 16
        jmp     .etiqueta
.recorrer:
        add     rbx, r13                ; el final = el comienzo + el tamano
.reubicacion:
        cmp     r13, rbx
        jae     .no_hay
        mov     eax, [r13 + 12]         ; los 32 bits de arriba de r_info: el numero de simbolo
        imul    rax, rax, 24
        mov     eax, [r14 + rax]        ; st_name: donde empieza el nombre
        lea     rsi, [r15 + rax]
        mov     rdi, r12
        call    PLT.strcmp
        test    eax, eax
        jz      .encontrado
        add     r13, 24
        jmp     .reubicacion
.encontrado:
        mov     rax, [r13]              ; r_offset: la direccion del casillero...
        add     rax, rbp                ; ...corrida lo que se corrio el programa
        jmp     .volver
.no_hay:
        xor     eax, eax
.volver:
        add     rsp, 8
        pop     rbp
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
t_puts      db 'puts', 0
t_marca     db '[espectro] ', 0
t_entre     db '[espectro] entre en la aldea y cambie su puts', 10, 0
original    dq 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Aldea: turno 1, todo en orden
  (simulacro: la aldea se carga ./libinyectado.so, como si se la inyectaran)
[espectro] entre en la aldea y cambie su puts
  guardian: hay un modulo nuevo en la aldea: libinyectado.so -> la aldea se cierra
```

#### Solución
```asm
; 33 - Encargo del Gremio (Linux): la aldea con GUARDIAN. Antes de cada turno cuenta los modulos
; (programa + bibliotecas) que tiene cargados; si aparecio uno nuevo, avisa cual y cierra la aldea.
; Ensamblar:  fasm2 gremio_guardian_linux.asm g.o    Enlazar:  gcc -no-pie g.o -o guardian
; Ejecutar:   ./guardian --simulacro   (se carga sola libinyectado.so en el turno 2, como si la inyectaran)
;             o renombrala "aldea" y lanzala con el main de linux/ (la inyeccion de verdad)
; enlazar: gcc -no-pie
; usa: libinyectado.so
format ELF64

public main
extrn puts
extrn printf
extrn fflush
extrn fgets
extrn strcmp
extrn strrchr
extrn dlopen
extrn dl_iterate_phdr                   ; recorre los modulos cargados, llamando a una funcion nuestra
extrn exit
extrn stdin

TURNOS   = 3
RTLD_NOW = 2

section '.text' executable
main:                                   ; EDI = argc, RSI = argv
        push    rbx                     ; RBX = el turno
        push    r12                     ; R12 = 1 si es simulacro
        push    r13
        mov     r12d, 1                 ; demostracion: la aldea se carga sola la biblioteca
.contar:
        call    contar_modulos          ; [1] los de siempre, al arrancar
        mov     eax, [cuenta]
        mov     [cuenta_inicial], eax
        mov     ebx, 1
.turno:
        call    contar_modulos          ; [2] antes de cada turno: hay alguno mas?
        mov     eax, [cuenta]
        cmp     eax, [cuenta_inicial]
        jne     .intruso
        lea     rdi, [t_turno]
        mov     byte [t_turno + POS_NUMERO], bl
        add     byte [t_turno + POS_NUMERO], '0'
        call    puts
        xor     edi, edi
        call    fflush
        test    r12d, r12d
        jz      .esperar
        cmp     ebx, 1                  ; simulacro: despues del turno 1, la "inyeccion"
        jne     .siguiente
        lea     rdi, [t_aviso]
        xor     eax, eax
        call    printf
        lea     rdi, [t_biblioteca]
        mov     esi, RTLD_NOW
        call    dlopen
        jmp     .siguiente
.esperar:
        lea     rdi, [linea]
        mov     esi, 64
        mov     rdx, [stdin]
        call    fgets
        test    rax, rax
        jz      .fin
.siguiente:
        inc     ebx
        cmp     ebx, TURNOS
        jbe     .turno
.fin:   lea     rdi, [t_dormir]
        call    puts
        xor     eax, eax
        pop     r13
        pop     r12
        pop     rbx
        ret

.intruso:                               ; [3] el nombre del ultimo modulo (el nuevo), sin la ruta
        mov     rdi, [ultimo]
        mov     esi, '/'
        call    strrchr
        lea     rsi, [rax + 1]
        test    rax, rax
        jnz     .avisar
        mov     rsi, [ultimo]
.avisar:
        lea     rdi, [f_intruso]
        xor     eax, eax
        call    printf
        xor     edi, edi
        call    fflush
        mov     edi, 3                  ; 3 = "me invadieron"
        call    exit

; contar_modulos: cuenta = cuantos modulos hay; ultimo = el nombre del ultimo
contar_modulos:
        sub     rsp, 8
        mov     dword [cuenta], 0
        lea     rdi, [un_modulo]
        xor     esi, esi
        call    dl_iterate_phdr
        add     rsp, 8
        ret

; un_modulo(info, tamano, dato): dl_iterate_phdr la llama UNA vez por modulo.
; info: +0 donde se cargo, +8 su nombre (el programa principal: "")
un_modulo:
        inc     dword [cuenta]
        mov     rax, [rdi + 8]
        mov     [ultimo], rax
        xor     eax, eax                ; 0 = "segui con el siguiente"
        ret

section '.data' writeable
t_simulacro  db '--simulacro', 0
t_turno      db 'Aldea: turno #, todo en orden', 0
POS_NUMERO   = 13
t_dormir     db 'Aldea: no hay mas turnos, me voy a dormir', 0
t_aviso      db '  (simulacro: la aldea se carga ./libinyectado.so, como si se la inyectaran)', 10, 0
t_biblioteca db './libinyectado.so', 0
f_intruso    db '  guardian: hay un modulo nuevo en la aldea: %s -> la aldea se cierra', 10, 0
cuenta       dd 0
cuenta_inicial dd 0
ultimo       dq 0
linea        rb 64

section '.note.GNU-stack'
```

#### Al superarla
—Un módulo que no estaba —dice Nova—. No sé qué hace ni me importa: no lo cargué yo, así que cierro. Así trabajan los antitrampas: no buscan al intruso, buscan **lo que cambió**.

#### Imagen
- Un vigía de la aldea revisa una lista de módulos con un dedo; al final hay un renglón nuevo, borroso (el espectro). El vigía toca una campana y baja un portón.

### Micro-misión R03-N14-P6 · El guardián en Windows (Toolhelp)

```meta
lugar: La aldea con guardián (orilla de Windows)
personajes: Supernova, Sinapsis
criatura: espectro
carta: CreateToolhelp32Snapshot | una foto de los modulos del proceso, para recorrerlos y contarlos
recompensa: xp 20, oro 20
```

#### Escena
—En Windows no hay `dl_iterate_phdr` —dice Sinapsis—, pero hay **Toolhelp**: le sacás una foto a los módulos del proceso y la recorrés. —Mismo plan —dice Nova—: cuento, y si aparece uno de más, cierro.

#### Gheco sugiere
La misma idea que en Linux, con la herramienta de Windows: **Toolhelp**.

- **`CreateToolhelp32Snapshot(TH32CS_SNAPMODULE, 0)`** saca una **foto** de los módulos del proceso (el `.exe` + las DLL). El `0` es «este mismo proceso».
- **`Module32First`** / **`Module32Next`** recorren la foto, un módulo por vez. Cada uno es un `MODULEENTRY32` (como `STARTUPINFO`: hay que poner su tamaño primero). En `+48` está el nombre, sin la ruta.

El guardián cuenta los módulos de la foto al arrancar y antes de cada turno. Para probarlo, esta aldea con guardián **se carga sola** `espectro.dll` en el turno 2 (un simulacro, como si se la inyectaran). Al aparecer el módulo nuevo, avisa y se cierra con código **3**.

Palabras nuevas: una **foto** (*snapshot*) de los módulos es una lista congelada en un instante; `Module32First`/`Module32Next` la recorren como `fgets` recorre un archivo. `lstrcpynA` copia un texto hasta un tope de caracteres (acá, el nombre del módulo).

#### Desafío
En `contar_modulos` hay que **sumar uno** por cada módulo de la foto. El código inicial no cuenta, así que la cuenta no cambia nunca y el guardián no detecta la inyección.

#### Pasos
1. Ejecutá: el espectro entra y cambia el `puts`; el guardián no se da cuenta (los turnos 2 y 3 salen con `[espectro]`).
2. Buscá en `contar_modulos` la línea `nop                             ; MAL: no cuenta este modulo`.
3. Cambiala por `inc     [cuenta]`.
4. Ejecutá: al aparecer `espectro.dll` en la foto, el guardián avisa y la aldea se cierra con código 3.

#### Archivo
guardian.asm

#### Código inicial
```asm
; 33 - Encargo del Gremio (Windows): la aldea con GUARDIAN. Antes de cada turno cuenta los modulos
; (el .exe + las DLL) que tiene cargados; si aparecio uno nuevo, avisa cual y cierra la aldea.
; Ensamblar:  fasm2 gremio_guardian_windows.asm guardian.exe
; Ejecutar:   guardian.exe --simulacro   (se carga sola espectro.dll en el turno 2, como si la inyectaran)
;             o renombrala aldea.exe y lanzala con el main de windows\ (la inyeccion de verdad)
; usa: espectro.dll
format PE64 console 5.0
entry inicio
include 'win64a.inc'

TURNOS            = 3
TH32CS_SNAPMODULE = 8                   ; "una foto de los modulos"
; MODULEENTRY32 (64 bits, version A): 568 bytes. +0 su tamano, +48 el nombre (sin la ruta)
TAM_MODULO        = 568
MOD_NOMBRE        = 48

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        mov     r12d, 1                 ; demostracion: la aldea se carga sola la biblioteca
        invoke  GetStdHandle, STD_INPUT_HANDLE
        mov     r13, rax
        fastcall contar_modulos         ; [1] los de siempre, al arrancar
        mov     eax, [cuenta]
        mov     [cuenta_inicial], eax
        mov     ebx, 1
.turno:
        fastcall contar_modulos         ; [2] antes de cada turno: hay alguno mas?
        mov     eax, [cuenta]
        cmp     eax, [cuenta_inicial]
        jne     .intruso
        mov     byte [t_turno + POS_NUMERO], bl
        add     byte [t_turno + POS_NUMERO], '0'
        invoke  puts, t_turno
        invoke  fflush, 0
        test    r12d, r12d
        jz      .esperar
        cmp     ebx, 1                  ; simulacro: despues del turno 1, la "inyeccion"
        jne     .siguiente
        invoke  printf, t_aviso
        invoke  LoadLibraryA, t_dll
        jmp     .siguiente
.esperar:
        invoke  ReadFile, r13, linea, 64, leidos, 0
        test    eax, eax
        jz      .fin
        cmp     [leidos], 0
        je      .fin
.siguiente:
        inc     ebx
        cmp     ebx, TURNOS
        jbe     .turno
.fin:   invoke  puts, t_dormir
        invoke  exit, 0
.intruso:                               ; [3] el ultimo modulo de la foto es el nuevo
        invoke  printf, f_intruso, ultimo
        invoke  fflush, 0
        invoke  exit, 3                 ; 3 = "me invadieron"
        endf

; contar_modulos: cuenta = cuantos modulos hay; ultimo = el nombre del ultimo
proc contar_modulos uses rbx
        mov     [cuenta], 0
        invoke  CreateToolhelp32Snapshot, TH32CS_SNAPMODULE, 0  ; 0 = este mismo proceso
        mov     rbx, rax
        mov     dword [modulo], TAM_MODULO      ; como STARTUPINFO: el tamano primero
        invoke  Module32First, rbx, modulo
.otro:  test    eax, eax
        jz      .listo
        nop                             ; MAL: no cuenta este modulo
        invoke  lstrcpynA, ultimo, modulo + MOD_NOMBRE, 256
        invoke  Module32Next, rbx, modulo
        jmp     .otro
.listo: invoke  CloseHandle, rbx
        ret
endp

section '.data' data readable writeable
t_simulacro  db '--simulacro', 0
t_turno      db 'Aldea: turno #, todo en orden', 0
POS_NUMERO   = 13
t_dormir     db 'Aldea: no hay mas turnos, me voy a dormir', 0
t_aviso      db '  (simulacro: la aldea se carga espectro.dll, como si se la inyectaran)', 10, 0
t_dll        db 'espectro.dll', 0
f_intruso    db '  guardian: hay un modulo nuevo en la aldea: %s -> la aldea se cierra', 10, 0
cuenta       dd 0
cuenta_inicial dd 0
leidos       dd 0
linea        rb 64
ultimo       rb 256
align 8
modulo       rb TAM_MODULO

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt,   'MSVCRT.DLL'
import  kernel32, GetCommandLineA, 'GetCommandLineA', GetStdHandle, 'GetStdHandle', \
                  ReadFile, 'ReadFile', LoadLibraryA, 'LoadLibraryA', CloseHandle, 'CloseHandle', \
                  CreateToolhelp32Snapshot, 'CreateToolhelp32Snapshot', \
                  Module32First, 'Module32First', Module32Next, 'Module32Next', lstrcpynA, 'lstrcpynA'
import  msvcrt,   puts, 'puts', printf, 'printf', fflush, 'fflush', strstr, 'strstr', exit, 'exit'
```

#### Archivos
espectro.asm
```asm
; 33 - El espectro inyectado (Windows): la DLL que main.asm le hace cargar a la aldea con
; CreateRemoteThread + LoadLibraryA. Al cargarse, Windows llama a su DllMain: ahi busca el casillero
; de puts en la IAT del programa que la cargo y pone su propia funcion (la tecnica del 32, desde adentro).
; Ensamblar:  fasm2 espectro.asm espectro.dll
; biblioteca: espectro.dll
format PE64 DLL
entry DllMain
include 'win64a.inc'

PAGE_READWRITE     = 4
DLL_PROCESS_ATTACH = 1

section '.text' code readable executable

; BOOL DllMain(dll, motivo, reservado): RCX, RDX, R8. Se ejecuta en el hilo que hizo LoadLibraryA:
; aca, el hilo que el inyector creo ADENTRO de la aldea
proc DllMain uses r12
        cmp     edx, DLL_PROCESS_ATTACH ; [1] solo al cargarse
        jne     .listo
        invoke  GetModuleHandleA, 0     ; [2] GetModuleHandleA(0) = el .exe del PROCESO: la aldea
        mov     [base_propia], rax      ;     (no esta DLL)
        fastcall buscar_casillero, t_msvcrt, t_puts
        test    rax, rax
        jz      .listo
        mov     r12, rax
        invoke  VirtualProtect, r12, 8, PAGE_READWRITE, permiso_viejo
        mov     rax, [r12]              ; [3] en Windows la IAT ya esta llena: el original esta ahi
        mov     [original], rax
        lea     rax, [espectro_puts]
        mov     [r12], rax
        invoke  VirtualProtect, r12, 8, [permiso_viejo], permiso_viejo
        invoke  printf, t_entre         ; [4] avisar (en la salida de la aldea: lo ve el inyector)
        invoke  fflush, 0
.listo: mov     eax, 1                  ; TRUE: "cargame"
        ret
endp

; espectro_puts: el puts falso (como en el 32)
espectro_puts:
        push    rbx
        sub     rsp, 32
        mov     rbx, rcx
        lea     rcx, [t_marca]
        call    [printf]
        mov     rcx, rbx
        call    [original]
        add     rsp, 32
        pop     rbx
        ret

; buscar_casillero(dll, funcion): RCX = nombre de la DLL, RDX = nombre de la funcion.
; Devuelve en RAX la direccion de su casillero en la IAT, o 0. Recorre el propio programa en memoria:
;   base + [base + 3Ch] = la cabecera PE; PE + 144 = el directorio de importaciones (su RVA)
;   descriptores de 20 bytes, uno por DLL: +0 nombres (OriginalFirstThunk), +12 nombre de la DLL,
;   +16 casilleros (FirstThunk). Las dos tablas van en paralelo, de a 8 bytes, hasta un 0.
proc buscar_casillero uses rbx rsi rdi r12 r13
        mov     r12, rcx
        mov     r13, rdx
        mov     rbx, [base_propia]      ; todas las direcciones de la cabecera son RVA: base + RVA
        mov     eax, [rbx + 3Ch]        ; e_lfanew: donde empieza la cabecera PE (14)
        add     rax, rbx
        mov     eax, [rax + 24 + 112 + 8]   ; cabecera opcional (24) -> directorios (112) -> el 2.o
        test    eax, eax
        jz      .no_hay
        lea     rsi, [rbx + rax]        ; RSI = el primer descriptor
.dll:   mov     eax, [rsi + 12]
        test    eax, eax
        jz      .no_hay                 ; el descriptor vacio marca el final
        lea     rax, [rbx + rax]
        invoke  lstrcmpiA, r12, rax     ; los nombres de DLL no distinguen mayusculas
        test    eax, eax
        jz      .esta_la_dll
        add     rsi, 20
        jmp     .dll
.esta_la_dll:
        mov     eax, [rsi]              ; RDI = la tabla de NOMBRES
        lea     rdi, [rbx + rax]
        mov     eax, [rsi + 16]         ; RSI = la tabla de CASILLEROS (la IAT)
        lea     rsi, [rbx + rax]
.funcion:
        mov     rax, [rdi]
        test    rax, rax
        jz      .no_hay
        bt      rax, 63                 ; bit 63 = importada por numero, no por nombre
        jc      .siguiente
        lea     rax, [rbx + rax + 2]    ; RVA de { pista (2 bytes), nombre }
        invoke  lstrcmpA, r13, rax
        test    eax, eax
        jz      .encontrada
.siguiente:
        add     rdi, 8
        add     rsi, 8
        jmp     .funcion
.encontrada:
        mov     rax, rsi
        ret
.no_hay:
        xor     eax, eax
        ret
endp

section '.data' data readable writeable
t_msvcrt    db 'MSVCRT.DLL', 0
t_puts      db 'puts', 0
t_marca     db '[espectro] ', 0
t_entre     db '[espectro] entre en la aldea y cambie su puts', 10, 0
base_propia dq 0
original    dq 0
permiso_viejo dd 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt,   'MSVCRT.DLL'
import  kernel32, GetModuleHandleA, 'GetModuleHandleA', VirtualProtect, 'VirtualProtect', \
                  lstrcmpA, 'lstrcmpA', lstrcmpiA, 'lstrcmpiA'
import  msvcrt,   printf, 'printf', fflush, 'fflush'

section '.reloc' fixups data readable discardable   ; la DLL puede caer en cualquier lugar (26)
```

#### Salida esperada
```
Aldea: turno 1, todo en orden
  (simulacro: la aldea se carga espectro.dll, como si se la inyectaran)
[espectro] entre en la aldea y cambie su puts
  guardian: hay un modulo nuevo en la aldea: espectro.dll -> la aldea se cierra
```

#### Solución
```asm
; 33 - Encargo del Gremio (Windows): la aldea con GUARDIAN. Antes de cada turno cuenta los modulos
; (el .exe + las DLL) que tiene cargados; si aparecio uno nuevo, avisa cual y cierra la aldea.
; Ensamblar:  fasm2 gremio_guardian_windows.asm guardian.exe
; Ejecutar:   guardian.exe --simulacro   (se carga sola espectro.dll en el turno 2, como si la inyectaran)
;             o renombrala aldea.exe y lanzala con el main de windows\ (la inyeccion de verdad)
; usa: espectro.dll
format PE64 console 5.0
entry inicio
include 'win64a.inc'

TURNOS            = 3
TH32CS_SNAPMODULE = 8                   ; "una foto de los modulos"
; MODULEENTRY32 (64 bits, version A): 568 bytes. +0 su tamano, +48 el nombre (sin la ruta)
TAM_MODULO        = 568
MOD_NOMBRE        = 48

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        mov     r12d, 1                 ; demostracion: la aldea se carga sola la biblioteca
        invoke  GetStdHandle, STD_INPUT_HANDLE
        mov     r13, rax
        fastcall contar_modulos         ; [1] los de siempre, al arrancar
        mov     eax, [cuenta]
        mov     [cuenta_inicial], eax
        mov     ebx, 1
.turno:
        fastcall contar_modulos         ; [2] antes de cada turno: hay alguno mas?
        mov     eax, [cuenta]
        cmp     eax, [cuenta_inicial]
        jne     .intruso
        mov     byte [t_turno + POS_NUMERO], bl
        add     byte [t_turno + POS_NUMERO], '0'
        invoke  puts, t_turno
        invoke  fflush, 0
        test    r12d, r12d
        jz      .esperar
        cmp     ebx, 1                  ; simulacro: despues del turno 1, la "inyeccion"
        jne     .siguiente
        invoke  printf, t_aviso
        invoke  LoadLibraryA, t_dll
        jmp     .siguiente
.esperar:
        invoke  ReadFile, r13, linea, 64, leidos, 0
        test    eax, eax
        jz      .fin
        cmp     [leidos], 0
        je      .fin
.siguiente:
        inc     ebx
        cmp     ebx, TURNOS
        jbe     .turno
.fin:   invoke  puts, t_dormir
        invoke  exit, 0
.intruso:                               ; [3] el ultimo modulo de la foto es el nuevo
        invoke  printf, f_intruso, ultimo
        invoke  fflush, 0
        invoke  exit, 3                 ; 3 = "me invadieron"
        endf

; contar_modulos: cuenta = cuantos modulos hay; ultimo = el nombre del ultimo
proc contar_modulos uses rbx
        mov     [cuenta], 0
        invoke  CreateToolhelp32Snapshot, TH32CS_SNAPMODULE, 0  ; 0 = este mismo proceso
        mov     rbx, rax
        mov     dword [modulo], TAM_MODULO      ; como STARTUPINFO: el tamano primero
        invoke  Module32First, rbx, modulo
.otro:  test    eax, eax
        jz      .listo
        inc     [cuenta]
        invoke  lstrcpynA, ultimo, modulo + MOD_NOMBRE, 256
        invoke  Module32Next, rbx, modulo
        jmp     .otro
.listo: invoke  CloseHandle, rbx
        ret
endp

section '.data' data readable writeable
t_simulacro  db '--simulacro', 0
t_turno      db 'Aldea: turno #, todo en orden', 0
POS_NUMERO   = 13
t_dormir     db 'Aldea: no hay mas turnos, me voy a dormir', 0
t_aviso      db '  (simulacro: la aldea se carga espectro.dll, como si se la inyectaran)', 10, 0
t_dll        db 'espectro.dll', 0
f_intruso    db '  guardian: hay un modulo nuevo en la aldea: %s -> la aldea se cierra', 10, 0
cuenta       dd 0
cuenta_inicial dd 0
leidos       dd 0
linea        rb 64
ultimo       rb 256
align 8
modulo       rb TAM_MODULO

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt,   'MSVCRT.DLL'
import  kernel32, GetCommandLineA, 'GetCommandLineA', GetStdHandle, 'GetStdHandle', \
                  ReadFile, 'ReadFile', LoadLibraryA, 'LoadLibraryA', CloseHandle, 'CloseHandle', \
                  CreateToolhelp32Snapshot, 'CreateToolhelp32Snapshot', \
                  Module32First, 'Module32First', Module32Next, 'Module32Next', lstrcpynA, 'lstrcpynA'
import  msvcrt,   puts, 'puts', printf, 'printf', fflush, 'fflush', strstr, 'strstr', exit, 'exit'
```

#### Al superarla
—Dos sistemas, misma defensa —dice Nova—: contar lo que tengo cargado y desconfiar de lo nuevo. Linux lo llama `dl_iterate_phdr`; Windows, Toolhelp. El Gremio queda contento.

#### Imagen
- Supernova sostiene una foto Polaroid con la lista de módulos de la aldea; compara con la anterior y marca con un círculo rojo el renglón nuevo (espectro.dll).

### Micro-misión R03-N14-P7 · La defensa (Linux): que no te enganchen

```meta
lugar: La aldea blindada (orilla de Linux)
personajes: Supernova, Sinapsis
criatura: espectro
carta: prctl(PR_SET_DUMPABLE, 0) | el candado: que ni ptrace pueda engancharse a este proceso
recompensa: xp 20, oro 20
```

#### Escena
Darse cuenta está bien, pero Nova quiere algo mejor: que al inyector **ni lo dejen entrar**. —Hay un candado —dice Sinapsis—: le pedís al sistema que nadie te pueda enganchar con `ptrace`. Sin enganche no hay inyección (en Linux).

#### Gheco sugiere
Acá la que cambia es **la aldea**, no el inyector: la aldea se defiende sola.

**`prctl(PR_SET_DUMPABLE, 0)`** le pide al sistema: «a este proceso **no** se le puede hacer un volcado ni engancharse con `ptrace`». Por omisión vale 1 (sí); poniéndolo en 0, cualquier `PTRACE_ATTACH` de otro proceso **falla**. Y la inyección de Linux empieza justamente con `PTRACE_ATTACH`: sin enganche, no hay nada.

`PR_SET_DUMPABLE` es el número **4** (la «opción» de `prctl`). Si le pasás otro número, no estás poniendo ese candado.

> En Windows la defensa equivalente existe (`SetProcessMitigationPolicy`), pero es más áspera y no la probamos acá. La idea es la misma: decirle al sistema quién puede tocarte.

Palabras nuevas: `prctl(opción, valor, …)` es una llanave para pedirle al sistema cosas sobre **uno mismo** (nombre del proceso, candados, permisos). `PR_SET_DUMPABLE` es una de esas opciones: controla si a este proceso lo pueden depurar/inyectar.

#### Desafío
La aldea tiene que llamar a `prctl` con la opción **`PR_SET_DUMPABLE` (4)** para ponerse el candado. El código inicial pasa `0`, que no es esa opción: la aldea queda abierta y el inyector entra.

#### Pasos
1. Ejecutá: el inyector se engancha y el espectro entra (los turnos salen con `[espectro]`).
2. Buscá al arranque de `main`: `mov     edi, 0                  ; MAL: 0 no es PR_SET_DUMPABLE...`.
3. Cambiá el `0` por `4` (`PR_SET_DUMPABLE`).
4. Ejecutá: ahora el `PTRACE_ATTACH` del inyector falla y la aldea queda a salvo.

#### Archivo
aldea.asm

#### Código inicial
```asm
; 33 - La aldea con defensa (Linux): igual que la aldea comun, pero al arrancar le pide al sistema
; que NADIE la pueda enganchar con ptrace: prctl(PR_SET_DUMPABLE, 0). Asi el inyector no entra.
; Ensamblar:  fasm2 aldea.asm aldea.o    Enlazar:  gcc -no-pie aldea.o -o aldea
; enlazar: gcc -no-pie
; programa: aldea
format ELF64

public main
extrn puts
extrn fflush
extrn fgets
extrn prctl                             ; para pedirle cosas al sistema sobre uno mismo
extrn stdin

TURNOS = 3
PR_SET_DUMPABLE = 4                     ; "se me puede depurar / volcar": 1 = si (lo de siempre), 0 = no

section '.text' executable
main:
        push    rbx                     ; RBX = el turno
        mov     edi, 0                  ; MAL: 0 no es PR_SET_DUMPABLE; la aldea queda sin candado
        xor     esi, esi                ; 0 = que NADIE me enganche (ni para depurar ni para inyectar)
        xor     edx, edx
        xor     ecx, ecx
        xor     r8d, r8d
        call    prctl
        mov     ebx, 1
.turno:
        lea     rsi, [linea]            ; "Aldea: turno N, todo en orden"
        mov     edx, ebx
        call    armar_turno
        lea     rdi, [linea]
        call    puts
        xor     edi, edi
        call    fflush                  ; la salida es una tuberia: mandarla YA (31)
        lea     rdi, [linea]            ; esperar un Enter (si no hay mas entrada, terminar)
        mov     esi, 64
        mov     rdx, [stdin]
        call    fgets
        test    rax, rax
        jz      .fin
        inc     ebx
        cmp     ebx, TURNOS
        jbe     .turno
.fin:   lea     rdi, [t_dormir]
        call    puts
        xor     eax, eax
        pop     rbx
        ret

; armar_turno: escribe "Aldea: turno N, todo en orden" en el bufer (RSI), con N = EDX (1 a 9)
armar_turno:
        mov     rdi, rsi
        lea     rsi, [t_turno]
.copiar:
        lodsb
        cmp     al, '#'
        jne     .poner
        lea     eax, [edx + '0']
.poner: stosb
        test    al, al
        jnz     .copiar
        ret

section '.data' writeable
t_turno     db 'Aldea: turno #, todo en orden', 0
t_dormir    db 'Aldea: no hay mas turnos, me voy a dormir', 0
linea       rb 64

section '.note.GNU-stack'
```

#### Archivos
main.asm
```asm
; 33 - Inyeccion (Linux): Nova lanza la aldea, la congela con ptrace y le hace llamar a dlopen
; para que cargue libinyectado.so, que intercepta su puts. Despues la suelta y la aldea sigue... cambiada.
; Ensamblar:  fasm2 main.asm main.o       Enlazar:  gcc -no-pie main.o -o main
; Ejecutar:   ./main          (con ./aldea y ./libinyectado.so armados en la misma carpeta)
; enlazar: gcc -no-pie
; usa: aldea
format ELF64

public main
extrn printf
extrn sprintf
extrn fflush
extrn fork
extrn execv
extrn _exit
extrn pipe
extrn dup2
extrn close
extrn write
extrn fdopen
extrn fopen
extrn fgets
extrn fclose
extrn strstr
extrn strtoul
extrn waitpid
extrn ptrace
extrn dlsym

PTRACE_POKEDATA = 5                     ; escribir 8 bytes en la memoria del otro
PTRACE_CONT     = 7                     ; que siga
PTRACE_GETREGS  = 12                    ; leer todos sus registros
PTRACE_SETREGS  = 13                    ; cambiarlos
PTRACE_ATTACH   = 16                    ; engancharse (lo congela con SIGSTOP)
PTRACE_DETACH   = 17                    ; soltarlo
RTLD_DEFAULT    = 0
RTLD_NOW        = 2
SIGSEGV         = 11

; struct user_regs_struct (sys/user.h): 27 registros de 8 bytes, en este orden
REG_RAX      = 80
REG_RSI      = 104
REG_RDI      = 112
REG_ORIG_RAX = 120                      ; el numero de llamada al sistema en la que estaba (o -1)
REG_RIP      = 128
REG_RSP      = 152
TAM_REGS     = 27 * 8

section '.text' executable
main:
        push    rbx                     ; RBX = el PID de la aldea
        push    r12
        push    r13                     ; 3 push + la vuelta = 32: alineada
        lea     rdi, [t_titulo]
        xor     eax, eax
        call    printf

        ; [1] lanzar la aldea con dos tuberias: una para su teclado y otra para su pantalla (31)
        lea     rdi, [a_aldea]
        call    pipe
        lea     rdi, [de_aldea]
        call    pipe
        xor     edi, edi
        call    fflush
        call    fork
        test    eax, eax
        js      .error
        jz      .hijo
        mov     ebx, eax
        mov     edi, [a_aldea]          ; el padre no lee de la entrada de la aldea...
        call    close
        mov     edi, [de_aldea + 4]     ; ...ni escribe en su salida
        call    close
        mov     edi, [de_aldea]         ; FILE * para leer de a renglones con fgets
        lea     rsi, [t_modo_r]
        call    fdopen
        mov     [entrada], rax

        call    escuchar                ; "Aldea: turno 1, todo en orden"

        ; [2] la inyeccion
        call    inyectar
        test    eax, eax
        jnz     .error
        call    escuchar                ; lo que dice el espectro al entrar

        ; [3] la aldea sigue sola: dos Enter, y despues se le cierra el teclado
        call    apretar_enter
        call    escuchar
        call    apretar_enter
        call    escuchar
        mov     edi, [a_aldea + 4]
        call    close
        call    escuchar

        mov     edi, ebx
        lea     rsi, [estado]
        xor     edx, edx
        call    waitpid
        lea     rdi, [f_termino]
        movzx   esi, byte [estado + 1]
        xor     eax, eax
        call    printf
        xor     eax, eax
        jmp     .salir
.error:
        lea     rdi, [t_error]
        xor     eax, eax
        call    printf
        mov     eax, 1
.salir: pop     r13
        pop     r12
        pop     rbx
        ret

.hijo:                                  ; ---- la aldea: teclado y pantalla = las tuberias ----
        mov     edi, [a_aldea]
        xor     esi, esi
        call    dup2
        mov     edi, [de_aldea + 4]
        mov     esi, 1
        call    dup2
        mov     edi, [a_aldea]
        call    close
        mov     edi, [a_aldea + 4]
        call    close
        mov     edi, [de_aldea]
        call    close
        mov     edi, [de_aldea + 4]
        call    close
        lea     rdi, [t_aldea]
        lea     rsi, [argumentos]
        call    execv
        mov     edi, 127
        call    _exit

; escuchar: lee un renglon de la aldea y lo muestra
escuchar:
        sub     rsp, 8
        lea     rdi, [renglon]
        mov     esi, 256
        mov     rdx, [entrada]
        call    fgets
        test    rax, rax
        jz      .nada
        lea     rdi, [f_aldea]
        lea     rsi, [renglon]
        xor     eax, eax
        call    printf
.nada:  add     rsp, 8
        ret

; apretar_enter: "aprieta Enter" en el teclado de la aldea
apretar_enter:
        sub     rsp, 8
        lea     rdi, [t_enter]
        xor     eax, eax
        call    printf
        mov     edi, [a_aldea + 4]
        lea     rsi, [t_salto]
        mov     edx, 1
        call    write
        add     rsp, 8
        ret

; inyectar: RBX = PID de la aldea. Devuelve EAX = 0 si salio bien
inyectar:
        push    r12                     ; R12 = la direccion de dlopen en la aldea
        push    r13                     ; R13 = donde queda la ruta en la pila de la aldea
        push    r14                     ; la vuelta + 3 push = 32: alineada
        ; [a] engancharse: la aldea se congela (estaba esperando un Enter, adentro de read)
        mov     edi, PTRACE_ATTACH
        mov     esi, ebx
        xor     edx, edx
        xor     ecx, ecx
        xor     eax, eax
        call    ptrace
        test    rax, rax
        jnz     .fallo
        mov     edi, ebx
        lea     rsi, [estado]
        xor     edx, edx
        call    waitpid                 ; esperar a que se detenga de verdad
        lea     rdi, [f_congelada]
        movzx   esi, byte [estado + 1]  ; detenido: la senal que lo detuvo (19 = SIGSTOP)
        xor     eax, eax
        call    printf

        ; [b] guardar todos sus registros, para dejarla despues exactamente como estaba
        mov     edi, PTRACE_GETREGS
        mov     esi, ebx
        xor     edx, edx
        lea     rcx, [guardados]
        xor     eax, eax
        call    ptrace
        lea     rdi, [f_syscall]
        mov     rsi, [guardados + REG_ORIG_RAX]
        xor     eax, eax
        call    printf

        ; [c] donde esta dlopen EN LA ALDEA: la libc de cada proceso se carga en otro lugar (ASLR),
        ;     pero adentro de la libc, dlopen esta siempre a la misma distancia del comienzo
        xor     edi, edi
        lea     rsi, [t_dlopen]
        call    dlsym                   ; mi dlopen
        mov     r12, rax
        lea     rdi, [ruta_maps]
        lea     rsi, [t_maps_mio]
        xor     eax, eax
        call    sprintf
        call    base_libc               ; el comienzo de MI libc
        sub     r12, rax                ; la distancia
        mov     r13, rax
        lea     rdi, [ruta_maps]
        lea     rsi, [f_maps]
        mov     edx, ebx
        xor     eax, eax
        call    sprintf
        call    base_libc               ; el comienzo de SU libc
        test    rax, rax
        jz      .fallo
        lea     rdi, [t_misma]
        cmp     rax, r13
        je      .decir
        lea     rdi, [t_distinta]
.decir: add     r12, rax                ; R12 = su dlopen
        xor     eax, eax
        call    printf

        ; [d] escribir la ruta de la biblioteca en SU pila, bien lejos de lo que esta usando
        mov     r13, [guardados + REG_RSP]
        sub     r13, 1024
        and     r13, -16
        xor     r14d, r14d
.palabra:
        mov     edi, PTRACE_POKEDATA    ; de a 8 bytes
        mov     esi, ebx
        lea     rdx, [r13 + r14]
        mov     rcx, qword [t_biblioteca + r14]
        xor     eax, eax
        call    ptrace
        add     r14, 8
        cmp     r14, LARGO_BIBLIOTECA
        jb      .palabra
        lea     rdi, [f_escribi]
        lea     rsi, [t_biblioteca]
        xor     eax, eax
        call    printf

        ; [e] registros nuevos: "llama a dlopen(ruta, RTLD_NOW)", con la vuelta a la direccion 0
        lea     rsi, [guardados]
        lea     rdi, [nuevos]
        mov     ecx, TAM_REGS
        rep     movsb
        lea     rax, [r13 - 32 - 8]     ; la pila: alineada a 16 menos los 8 de la vuelta
        mov     [nuevos + REG_RSP], rax
        mov     edi, PTRACE_POKEDATA
        mov     esi, ebx
        mov     rdx, rax
        xor     ecx, ecx                ; la direccion de vuelta: 0
        xor     eax, eax
        call    ptrace
        mov     [nuevos + REG_RIP], r12
        mov     [nuevos + REG_RDI], r13
        mov     qword [nuevos + REG_RSI], RTLD_NOW
        mov     qword [nuevos + REG_RAX], 0
        mov     qword [nuevos + REG_ORIG_RAX], -1   ; "no estaba en una llamada al sistema" (ver abajo)
        mov     edi, PTRACE_SETREGS
        mov     esi, ebx
        xor     edx, edx
        lea     rcx, [nuevos]
        xor     eax, eax
        call    ptrace

        ; [f] que siga: corre dlopen (y el constructor de la biblioteca) y al volver salta a 0
        mov     edi, PTRACE_CONT
        mov     esi, ebx
        xor     edx, edx
        xor     ecx, ecx
        xor     eax, eax
        call    ptrace
        mov     edi, ebx
        lea     rsi, [estado]
        xor     edx, edx
        call    waitpid
        cmp     byte [estado + 1], SIGSEGV      ; se detuvo por el salto a 0: dlopen termino
        jne     .fallo
        mov     edi, PTRACE_GETREGS
        mov     esi, ebx
        xor     edx, edx
        lea     rcx, [nuevos]
        xor     eax, eax
        call    ptrace
        lea     rdi, [t_cargada]
        cmp     qword [nuevos + REG_RAX], 0     ; lo que devolvio dlopen: la manija (o 0)
        jne     .resultado
        lea     rdi, [t_no_cargada]
.resultado:
        xor     eax, eax
        call    printf

        ; [g] devolverle sus registros y soltarla (el SIGSEGV no se le entrega: dato 0)
        mov     edi, PTRACE_SETREGS
        mov     esi, ebx
        xor     edx, edx
        lea     rcx, [guardados]
        xor     eax, eax
        call    ptrace
        mov     edi, PTRACE_DETACH
        mov     esi, ebx
        xor     edx, edx
        xor     ecx, ecx
        xor     eax, eax
        call    ptrace
        lea     rdi, [t_suelto]
        xor     eax, eax
        call    printf
        xor     eax, eax
        jmp     .volver
.fallo:
        mov     eax, 1
.volver:
        pop     r14
        pop     r13
        pop     r12
        ret

; base_libc: busca en el mapa de memoria (ruta_maps) el primer renglon de la libc y devuelve
; en RAX donde empieza (el numero en hexadecimal del principio del renglon), o 0
base_libc:
        push    rbx                     ; RBX = el archivo
        push    r12                     ; R12 = el resultado
        sub     rsp, 8                  ; la vuelta + 2 push + 8 = 32: alineada
        xor     r12d, r12d
        lea     rdi, [ruta_maps]
        lea     rsi, [t_modo_r]
        call    fopen
        test    rax, rax
        jz      .fin
        mov     rbx, rax
.renglon:
        lea     rdi, [renglon]
        mov     esi, 256
        mov     rdx, rbx
        call    fgets
        test    rax, rax
        jz      .cerrar
        lea     rdi, [renglon]
        lea     rsi, [t_libc_so]        ; ".../libc.so.6" (o ".../libc-2.31.so" en Linux viejos)
        call    strstr
        test    rax, rax
        jnz     .esta
        lea     rdi, [renglon]
        lea     rsi, [t_libc_guion]
        call    strstr
        test    rax, rax
        jz      .renglon
.esta:  lea     rdi, [renglon]          ; "7f12a3c00000-7f12a3c28000 r--p ..."
        xor     esi, esi
        mov     edx, 16
        call    strtoul
        mov     r12, rax
.cerrar:
        mov     rdi, rbx
        call    fclose
.fin:   mov     rax, r12
        add     rsp, 8
        pop     r12
        pop     rbx
        ret

section '.data' writeable
t_titulo    db '== Nova inyecta al espectro en la aldea (ptrace + dlopen) ==', 10, 'Lanzo ./aldea', 10, 0
t_aldea     db './aldea', 0
argumentos  dq t_aldea, 0
t_modo_r    db 'r', 0
f_aldea     db '  aldea> %s', 0
t_enter     db 'Nova aprieta Enter', 10, 0
t_salto     db 10
f_congelada db 'Nova se engancha (PTRACE_ATTACH): la aldea queda congelada por la senal %d', 10, 0
f_syscall   db '  estaba adentro de la llamada al sistema %ld (0 = read: esperando el Enter)', 10, 0
t_dlopen    db 'dlopen', 0
t_maps_mio  db '/proc/self/maps', 0
f_maps      db '/proc/%d/maps', 0
t_libc_so   db '/libc.so', 0
t_libc_guion db '/libc-', 0
t_misma     db '  su libc esta en el MISMO lugar que la mia (sin ASLR?)', 10, 0
t_distinta  db '  su libc esta en otro lugar que la mia (ASLR): su dlopen = su libc + la misma distancia', 10, 0
f_escribi   db '  escribo "%s" en su pila (PTRACE_POKEDATA)', 10, 'Nova le cambia los registros: RIP = dlopen, RDI = la ruta, vuelta a 0', 10, 0
t_cargada   db '  la aldea se detuvo al volver a 0 (SIGSEGV): dlopen devolvio una manija, biblioteca cargada', 10, 0
t_no_cargada db '  dlopen devolvio 0: no pudo cargar la biblioteca', 10, 0
t_suelto    db 'Nova le devuelve sus registros y la suelta (PTRACE_DETACH)', 10, 0
f_termino   db 'La aldea termino con el codigo %d', 10, 0
t_error     db 'Algo fallo (ptrace no permitido? ver el bestiario)', 10, 0
align 8
t_biblioteca db './libinyectado.so', 0
LARGO_BIBLIOTECA = ($ - t_biblioteca + 7) and not 7
            rb LARGO_BIBLIOTECA - ($ - t_biblioteca)   ; relleno hasta un multiplo de 8
a_aldea     dd 0, 0
de_aldea    dd 0, 0
estado      dd 0
entrada     dq 0
align 8
guardados   rq 27                       ; rq (y no rb): cada registro es un qword
nuevos      rq 27
ruta_maps   rb 64
renglon     rb 256

section '.note.GNU-stack'
```

inyectado.asm
```asm
; 33 - El espectro inyectado (Linux): la biblioteca que main.asm le hace cargar a la aldea con ptrace.
; Al cargarse se ejecuta sola (un "constructor": -Wl,-init,iniciar), busca el casillero de puts en la
; GOT del programa que la cargo y pone ahi su propia funcion (la tecnica del 32, pero desde ADENTRO de otro).
; Ensamblar:  fasm2 inyectado.asm inyectado.o
; Armar:      gcc -shared -Wl,-init,iniciar inyectado.o -o libinyectado.so
; biblioteca: libinyectado.so
; enlazar: gcc -shared -Wl,-init,iniciar
format ELF64

public iniciar                          ; el enlazador la anota como la funcion de arranque (DT_INIT)
extrn dlopen
extrn dlsym
extrn printf
extrn fflush
extrn mprotect
extrn strcmp

RTLD_NOW    = 2
RTLD_DEFAULT = 0
DT_NULL     = 0
DT_PLTRELSZ = 2
DT_STRTAB   = 5
DT_SYMTAB   = 6
DT_JMPREL   = 23
PROT_READ   = 1
PROT_WRITE  = 2

section '.text' executable

; iniciar: el constructor. El cargador (ld.so) lo llama al terminar de cargar la biblioteca,
; antes de que dlopen vuelva. Igual que DllMain en Windows.
iniciar:
        push    rbx
        push    r12
        push    r13                     ; la vuelta + 3 push = 32: alineada
        xor     edi, edi                ; [1] dlopen(NULL): "el programa principal". Devuelve su
        mov     esi, RTLD_NOW           ;     link_map, la ficha que el cargador lleva de cada modulo:
        call    PLT.dlopen              ;     +0 l_addr, +8 l_name, +16 l_ld (su seccion dinamica)
        test    rax, rax
        jz      .volver
        mov     rdi, [rax + 16]
        lea     rsi, [t_puts]
        mov     rdx, [rax]
        call    buscar_casillero        ; [2] el casillero de puts en la GOT de la ALDEA
        test    rax, rax
        jz      .volver
        mov     rbx, rax
        mov     rdi, rbx
        and     rdi, -4096
        mov     esi, 4096
        mov     edx, PROT_READ + PROT_WRITE
        call    PLT.mprotect
        xor     edi, edi                ; [3] el original, pedido por nombre (el casillero puede no
        lea     rsi, [t_puts]           ;     tenerlo todavia: el gancho que se borra solo, 32)
        call    PLT.dlsym
        mov     [original], rax
        lea     rax, [espectro_puts]
        mov     [rbx], rax
        lea     rdi, [t_entre]          ; [4] avisar (en la salida de la aldea: lo ve el inyector)
        xor     eax, eax
        call    PLT.printf
        xor     edi, edi
        call    PLT.fflush
.volver:
        pop     r13
        pop     r12
        pop     rbx
        ret

; espectro_puts: el puts falso (como en el 32)
espectro_puts:
        push    rbx
        mov     rbx, rdi
        lea     rdi, [t_marca]
        xor     eax, eax
        call    PLT.printf
        mov     rdi, rbx
        call    qword [original]
        pop     rbx
        ret

; buscar_casillero: RDI = la seccion dinamica de un programa, RSI = nombre de una funcion importada,
; RDX = l_addr (cuanto se corrio el programa al cargarse: 0 con gcc -no-pie). Devuelve en RAX la
; direccion de su casillero en la GOT, o 0. Es el del 32, con la seccion dinamica como dato:
;   _DYNAMIC: pares (etiqueta, valor) -> donde estan JMPREL, SYMTAB y STRTAB
;   JMPREL: reubicaciones de 24 bytes: r_offset (el casillero), r_info (simbolo << 32 | tipo), r_addend
;   SYMTAB: simbolos de 24 bytes; los primeros 4 = donde empieza su nombre en STRTAB
buscar_casillero:
        push    rbx                     ; RBX = el final de JMPREL
        push    r12                     ; R12 = el nombre buscado
        push    r13                     ; R13 = la reubicacion actual
        push    r14                     ; R14 = SYMTAB
        push    r15                     ; R15 = STRTAB
        push    rbp                     ; RBP = l_addr
        sub     rsp, 8                  ; la vuelta + 6 push + 8 = 64: alineada
        mov     r12, rsi
        mov     rbp, rdx
        mov     rsi, rdi
        xor     ebx, ebx
        xor     r13d, r13d
.etiqueta:
        mov     rax, [rsi]
        mov     rdx, [rsi + 8]
        cmp     rax, DT_NULL
        je      .recorrer
        cmp     rax, DT_PLTRELSZ
        cmove   rbx, rdx
        cmp     rax, DT_STRTAB
        cmove   r15, rdx
        cmp     rax, DT_SYMTAB
        cmove   r14, rdx
        cmp     rax, DT_JMPREL
        cmove   r13, rdx
        add     rsi, 16
        jmp     .etiqueta
.recorrer:
        add     rbx, r13                ; el final = el comienzo + el tamano
.reubicacion:
        cmp     r13, rbx
        jae     .no_hay
        mov     eax, [r13 + 12]         ; los 32 bits de arriba de r_info: el numero de simbolo
        imul    rax, rax, 24
        mov     eax, [r14 + rax]        ; st_name: donde empieza el nombre
        lea     rsi, [r15 + rax]
        mov     rdi, r12
        call    PLT.strcmp
        test    eax, eax
        jz      .encontrado
        add     r13, 24
        jmp     .reubicacion
.encontrado:
        mov     rax, [r13]              ; r_offset: la direccion del casillero...
        add     rax, rbp                ; ...corrida lo que se corrio el programa
        jmp     .volver
.no_hay:
        xor     eax, eax
.volver:
        add     rsp, 8
        pop     rbp
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
t_puts      db 'puts', 0
t_marca     db '[espectro] ', 0
t_entre     db '[espectro] entre en la aldea y cambie su puts', 10, 0
original    dq 0

section '.note.GNU-stack'
```

#### Salida esperada
```
== Nova inyecta al espectro en la aldea (ptrace + dlopen) ==
Lanzo ./aldea
  aldea> Aldea: turno 1, todo en orden
Algo fallo (ptrace no permitido? ver el bestiario)
```

#### Solución
```asm
; 33 - La aldea con defensa (Linux): igual que la aldea comun, pero al arrancar le pide al sistema
; que NADIE la pueda enganchar con ptrace: prctl(PR_SET_DUMPABLE, 0). Asi el inyector no entra.
; Ensamblar:  fasm2 aldea.asm aldea.o    Enlazar:  gcc -no-pie aldea.o -o aldea
; enlazar: gcc -no-pie
; programa: aldea
format ELF64

public main
extrn puts
extrn fflush
extrn fgets
extrn prctl                             ; para pedirle cosas al sistema sobre uno mismo
extrn stdin

TURNOS = 3
PR_SET_DUMPABLE = 4                     ; "se me puede depurar / volcar": 1 = si (lo de siempre), 0 = no

section '.text' executable
main:
        push    rbx                     ; RBX = el turno
        mov     edi, 4                  ; PR_SET_DUMPABLE: el candado contra ptrace
        xor     esi, esi                ; 0 = que NADIE me enganche (ni para depurar ni para inyectar)
        xor     edx, edx
        xor     ecx, ecx
        xor     r8d, r8d
        call    prctl
        mov     ebx, 1
.turno:
        lea     rsi, [linea]            ; "Aldea: turno N, todo en orden"
        mov     edx, ebx
        call    armar_turno
        lea     rdi, [linea]
        call    puts
        xor     edi, edi
        call    fflush                  ; la salida es una tuberia: mandarla YA (31)
        lea     rdi, [linea]            ; esperar un Enter (si no hay mas entrada, terminar)
        mov     esi, 64
        mov     rdx, [stdin]
        call    fgets
        test    rax, rax
        jz      .fin
        inc     ebx
        cmp     ebx, TURNOS
        jbe     .turno
.fin:   lea     rdi, [t_dormir]
        call    puts
        xor     eax, eax
        pop     rbx
        ret

; armar_turno: escribe "Aldea: turno N, todo en orden" en el bufer (RSI), con N = EDX (1 a 9)
armar_turno:
        mov     rdi, rsi
        lea     rsi, [t_turno]
.copiar:
        lodsb
        cmp     al, '#'
        jne     .poner
        lea     eax, [edx + '0']
.poner: stosb
        test    al, al
        jnz     .copiar
        ret

section '.data' writeable
t_turno     db 'Aldea: turno #, todo en orden', 0
t_dormir    db 'Aldea: no hay mas turnos, me voy a dormir', 0
linea       rb 64

section '.note.GNU-stack'
```

#### Al superarla
—Una línea —dice Nova—. La aldea le dijo al sistema «a mí no me enganchan», y el inyector rebotó antes de empezar. La mejor defensa no es darse cuenta: es no dejar entrar.

#### Imagen
- Una casa-proceso con un candado grande en la puerta; Supernova, afuera, intenta meter su hilo de luz (ptrace) y rebota con un chispazo.


## R03-N15 · Leer un binario ajeno: el cofre de los tres sellos

```meta
tipo: tema
criatura: espectro
padre: R03-N14
precio: 0
temas: seg.binarios
usa: maq.ejecutables, seg.ganchos, maq.direcciones
```

### Crónica

Último encuentro con el Espectro Intruso. Esta vez no hay programa que atacar: hay un **cofre** cerrado con tres sellos, que alguien dejó en la Constelación. Nova no tiene el código fuente, solo el cofre armado.

—Un binario no es una caja negra —dice Sinapsis—. Es un libro en un idioma que ya sabés leer. Lo que escribiste en los nodos anteriores —los textos en `.data`, las llamadas a `strcmp`, las cuentas con `xor`— **también está ahí adentro**, y se puede ver.

Nova abre los tres sellos, cada uno con una técnica distinta, y al final entiende por qué guardar una contraseña dentro de un programa nunca la mantiene secreta.

> **Laboratorio cerrado.** El cofre es un programa **hecho para esta clase**, que se entrega armado. Todo lo que se hace acá es sobre ese binario propio. La idea es **entender** cómo se mira un ejecutable —y, del otro lado, por qué un secreto metido en el código no es un secreto— no atacar programas ajenos.

### Objetivos

Abrir, **sin el código fuente**, un cofre con tres sellos, cada uno con una defensa más dura, y aprender la herramienta que le corresponde:

| Sello | Cómo guarda la clave | Cómo se abre |
|---|---|---|
| 1 | el texto, **tal cual**, en los datos | la **lupa** (nuestro propio `strings`) |
| 2 | el texto **cifrado con XOR**, se descifra al comparar | **fuerza bruta** del XOR |
| 3 | **no usa `strcmp`**: transforma cada letra y la compara con una tabla | **leer el desensamblado** y dar vuelta la cuenta |

### Antes de empezar

- Las secciones de un ELF/PE y dónde viven los datos (los nodos de ejecutables y el Visor).
- `strcmp` y cómo se ve una llamada a la libc.
- Mirar qué hace un programa por dentro (el nodo de interceptar ya frenaba una comparación).

### Explicación

#### La lupa: nuestro propio `strings`
Antes de usar herramientas ajenas, Nova escribe la suya, porque es simple y muestra **por qué** funciona: un programa guarda sus textos en los datos, uno detrás de otro. La lupa lee el archivo **entero** y lo recorre byte por byte buscando **tiradas** de caracteres legibles (del `32` al `126`) de 3 o más, y muestra cada una con su **posición**:
```
bufer[i] legible y no había tirada  → empieza una (guardo dónde)
bufer[i] legible                    → la tirada crece
bufer[i] NO legible (o fin)         → si llegó a 3, la muestro; la cierro
```
Para mostrarla con `printf %s` hay que **cortarla con un 0**. Leer el archivo: en Linux `open`/`read`/`close`; en Windows `CreateFileA`/`ReadFile`/`CloseHandle`.

#### Sello 1: la clave está a la vista
El cofre compara lo que escribís (`strcmp`) contra un texto guardado **tal cual**. Ese texto aparece en la lupa: `aurora`. **Nunca** guardes una contraseña así. Las claves del segundo y del tercero **no** aparecen: por eso hacen falta las otras técnicas.

#### Sello 2: XOR, el disfraz más común
El cofre guarda la segunda clave con sus bytes **mezclados con XOR** y los descifra en memoria justo antes de comparar. XOR es reversible con la misma llave: `(texto XOR k) XOR k = texto`. Si la llave es de **un byte**, hay 256: se prueban **todas** (fuerza bruta) y se filtra por «¿da un texto legible?». Queda `nebulosa`.

#### Sello 3: leer el desensamblado
El tercer sello no usa `strcmp`: **transforma** cada letra —`(letra + i*3) XOR 0x2F`— y la compara con una tabla. No hay texto que buscar ni llave que probar: se lee el **desensamblado** (`objdump -d`), se entiende la cuenta y se la **da vuelta**: `letra = ((tabla[i] XOR 0x2F) − i*3) y 0xFF`. Queda `silicio`.

#### La moraleja
Tres sellos, tres técnicas, y una sola lección: **un secreto metido en un programa no es un secreto**. A la vista, cifrado con XOR o escondido en una cuenta, con las herramientas justas se recupera. Las contraseñas de verdad no se guardan nunca así (se guarda un *hash*, otro nodo).

### Referencias

- [`strings`](https://man7.org/linux/man-pages/man1/strings.1.html) · los textos que hay adentro de un archivo · el manual de Linux, en inglés
- [Cifrado XOR](https://es.wikipedia.org/wiki/Cifrado_XOR) · por qué se deshace con la misma llave · Wikipedia

### Micro-misión R03-N15-P1 · La lupa: nuestro propio «strings» (Linux)

```meta
lugar: La cámara del cofre (orilla de Linux)
personajes: Supernova, Sinapsis
criatura: espectro
carta: strings | las tiradas de letras legibles de un binario: lo primero que se mira
recompensa: xp 20, oro 20
```

#### Escena
No hay programa que atacar: hay un **cofre** cerrado con tres sellos, que alguien dejó en la Constelación. Nova no tiene el código fuente, solo el cofre armado. —Un binario no es una caja negra —dice Sinapsis—. Es un libro en un idioma que ya sabés leer. Empezá por lo más fácil: **qué textos tiene adentro**.

#### Gheco sugiere
Un programa guarda sus textos en los datos, uno detrás de otro. La **lupa** (nuestro propio `strings`) lee el archivo **entero** y lo recorre byte por byte buscando **tiradas** de caracteres legibles (del espacio `32` a `~` `126`) de **3 o más**, y muestra cada una con la **posición** donde empieza.

Para mostrar una tirada con `printf %s` hay que **cortarla con un 0** (se pisa el byte no legible que la terminó, que de todos modos no servía). Leer el archivo: en Linux, `open` / `read` (en un bucle) / `close`.

La primera clave del cofre está guardada **tal cual**: va a aparecer en la lupa (es la palabra `aurora`). Las otras dos **no** aparecen —están cifradas—: por eso después hacen falta otras técnicas. **Nunca** guardes una contraseña así: cualquiera con `strings` la ve.

`MINIMO` dice desde cuántas letras seguidas una tirada «vale la pena». Con 3, se ven las palabras de verdad; con un número muy alto, te perdés las cortas (como `aurora`, de 6).

Palabras nuevas: `strings` es una herramienta clásica que lista los textos de un binario; acá hacemos la nuestra. `open(nombre, modo)` abre un archivo y devuelve un descriptor; `read(fd, bufer, n)` copia hasta `n` bytes a un bufer.

#### Desafío
La lupa muestra las tiradas de **3 o más** letras: `MINIMO` tiene que valer **3**. El código inicial lo pone en 8, así que se pierde las palabras cortas (entre ellas `aurora`, la del primer sello).

#### Pasos
1. Ejecutá: faltan tiradas cortas; `aurora` (6 letras) no aparece.
2. Buscá `MINIMO  = 8`.
3. Cambiá el `8` por `3`.
4. Ejecutá: ahora aparece `aurora` y las demás palabras cortas.

#### Archivo
lupa.asm

#### Código inicial
```asm
; 34 - La lupa de Nova (Linux): un "strings" propio. Abre un archivo, lo lee entero y muestra las
; tiradas de letras legibles (3 o mas), con la posicion donde empieza cada una. Asi se empieza a
; mirar un binario ajeno: que textos tiene adentro.
; Ensamblar:  fasm2 main.asm main.o      Enlazar:  gcc -no-pie main.o -o lupa
; Ejecutar:   ./lupa ../binarios/cofre          (o cualquier archivo)
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn open
extrn read
extrn close

MINIMO  = 8                             ; una tirada vale la pena desde 3 letras
TAM_MAX = 1048576                       ; leemos hasta 1 MB (de sobra para el cofre)

section '.text' executable
main:                                   ; EDI = argc, RSI = argv
        push    rbx                     ; RBX = el descriptor del archivo
        push    r12                     ; R12 = cuantos bytes tiene el archivo
        push    r13                     ; R13 = donde empieza la tirada actual
        push    r14                     ; R14 = el indice que recorre el bufer (i)
        push    r15                     ; R15 = 1 si hay una tirada abierta (la vuelta + 5 push = 48)
        lea     rdi, [t_cofre]          ; el cofre, que armamos al lado
        xor     esi, esi                ; O_RDONLY
        xor     eax, eax
        call    open
        test    eax, eax
        js      .no_abre
        mov     ebx, eax

        ; [1] leer el archivo entero (en varias vueltas si hace falta)
        xor     r12d, r12d
.leer:  mov     edi, ebx
        lea     rsi, [bufer]
        add     rsi, r12
        mov     edx, TAM_MAX
        sub     edx, r12d
        jz      .leido                  ; el bufer se lleno
        call    read
        test    rax, rax
        jle     .leido
        add     r12, rax
        jmp     .leer
.leido:
        mov     edi, ebx
        call    close

        ; [2] recorrer el bufer una vez, de 0 a r12 (incluido: el final cierra la ultima tirada)
        xor     r13d, r13d
        xor     r14d, r14d
        xor     r15d, r15d
.byte:  cmp     r14, r12
        je      .ultima
        movzx   eax, byte [bufer + r14]
        cmp     al, 32                  ; legible: del espacio (32) a '~' (126)
        jb      .corta
        cmp     al, 126
        ja      .corta
        test    r15, r15                ; byte legible: abrir la tirada si no habia
        jnz     .siguiente
        mov     r13, r14
        mov     r15d, 1
        jmp     .siguiente
.corta: call    cerrar_tirada           ; byte no legible: cierra la tirada (si estaba abierta)
.siguiente:
        inc     r14
        jmp     .byte
.ultima:
        call    cerrar_tirada
        xor     eax, eax
        jmp     .salir
.uso:
        lea     rdi, [t_uso]
        xor     eax, eax
        call    printf
        mov     eax, 2
        jmp     .salir
.no_abre:
        lea     rdi, [t_no_abre]
        xor     eax, eax
        call    printf
        mov     eax, 1
.salir:
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

; cerrar_tirada: si hay una tirada abierta y llega al minimo, la muestra. Despues la cierra.
; La tirada va de bufer[r13] a bufer[r14] (r14 = el byte no legible, o el final del archivo).
cerrar_tirada:
        test    r15, r15
        jz      .nada
        mov     rax, r14
        sub     rax, r13                ; el largo de la tirada
        cmp     rax, MINIMO
        jb      .cerrar
        sub     rsp, 8                  ; alinear para printf
        mov     byte [bufer + r14], 0   ; cortar el texto con un 0 (pisa el byte no legible)
        lea     rdx, [bufer + r13]
        lea     rdi, [f_tirada]
        mov     rsi, r13                ; la posicion donde empieza, dentro del archivo
        xor     eax, eax
        call    printf
        add     rsp, 8
.cerrar:
        xor     r15d, r15d
.nada:  ret

section '.data' writeable
t_cofre     db 'cofre', 0
t_uso       db 'uso: ./lupa ARCHIVO', 10, 0
t_no_abre   db 'no pude abrir el archivo', 10, 0
f_tirada    db '%8lld  %s', 10, 0

section '.bss' writeable
bufer       rb TAM_MAX + 1              ; +1 para el 0 del final si la ultima tirada llega al borde

section '.note.GNU-stack'
```

#### Archivos
cofre.asm
```asm
; cofre de muestra (Linux): un binario propio para mirar con la lupa.
; programa: cofre
; enlazar: gcc -no-pie
format ELF64
public main
extrn puts
section '.text' executable
main:
        lea     rdi, [t_titulo]
        call    puts
        xor     eax, eax
        ret
section '.data' writeable
t_titulo    db '== El cofre de los tres sellos ==', 0
t_sello1    db 'Primer sello, la palabra: ', 0
t_sello2    db 'Segundo sello, la palabra: ', 0
t_sello3    db 'Tercer sello, la palabra: ', 0
clave1      db 'aurora', 0                                      ; sello 1: guardada tal cual (se ve)
cifrada2    db 0CBh, 0C0h, 0C7h, 0D0h, 0C9h, 0CAh, 0D6h, 0C4h   ; sello 2: con XOR (no se lee)
tabla3      db 5Ch, 43h, 5Dh, 5Dh, 40h, 57h, 0AEh               ; sello 3: transformada (no se lee)
section '.note.GNU-stack'
```

#### Salida esperada
```
       1  ELF
     512  /lib64/ld-linux-x86-64.so.2
     641  __libc_start_main
     659  puts
     664  libc.so.6
    4141  PTE1
    8480  == El cofre de los tres sellos ==
    8514  Primer sello, la palabra:
    8541  Segundo sello, la palabra:
    8569  Tercer sello, la palabra:
    8596  aurora
    8611  \C]]@W
```

#### Solución
```asm
; 34 - La lupa de Nova (Linux): un "strings" propio. Abre un archivo, lo lee entero y muestra las
; tiradas de letras legibles (3 o mas), con la posicion donde empieza cada una. Asi se empieza a
; mirar un binario ajeno: que textos tiene adentro.
; Ensamblar:  fasm2 main.asm main.o      Enlazar:  gcc -no-pie main.o -o lupa
; Ejecutar:   ./lupa ../binarios/cofre          (o cualquier archivo)
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn open
extrn read
extrn close

MINIMO  = 3                             ; una tirada vale la pena desde 3 letras
TAM_MAX = 1048576                       ; leemos hasta 1 MB (de sobra para el cofre)

section '.text' executable
main:                                   ; EDI = argc, RSI = argv
        push    rbx                     ; RBX = el descriptor del archivo
        push    r12                     ; R12 = cuantos bytes tiene el archivo
        push    r13                     ; R13 = donde empieza la tirada actual
        push    r14                     ; R14 = el indice que recorre el bufer (i)
        push    r15                     ; R15 = 1 si hay una tirada abierta (la vuelta + 5 push = 48)
        lea     rdi, [t_cofre]          ; el cofre, que armamos al lado
        xor     esi, esi                ; O_RDONLY
        xor     eax, eax
        call    open
        test    eax, eax
        js      .no_abre
        mov     ebx, eax

        ; [1] leer el archivo entero (en varias vueltas si hace falta)
        xor     r12d, r12d
.leer:  mov     edi, ebx
        lea     rsi, [bufer]
        add     rsi, r12
        mov     edx, TAM_MAX
        sub     edx, r12d
        jz      .leido                  ; el bufer se lleno
        call    read
        test    rax, rax
        jle     .leido
        add     r12, rax
        jmp     .leer
.leido:
        mov     edi, ebx
        call    close

        ; [2] recorrer el bufer una vez, de 0 a r12 (incluido: el final cierra la ultima tirada)
        xor     r13d, r13d
        xor     r14d, r14d
        xor     r15d, r15d
.byte:  cmp     r14, r12
        je      .ultima
        movzx   eax, byte [bufer + r14]
        cmp     al, 32                  ; legible: del espacio (32) a '~' (126)
        jb      .corta
        cmp     al, 126
        ja      .corta
        test    r15, r15                ; byte legible: abrir la tirada si no habia
        jnz     .siguiente
        mov     r13, r14
        mov     r15d, 1
        jmp     .siguiente
.corta: call    cerrar_tirada           ; byte no legible: cierra la tirada (si estaba abierta)
.siguiente:
        inc     r14
        jmp     .byte
.ultima:
        call    cerrar_tirada
        xor     eax, eax
        jmp     .salir
.uso:
        lea     rdi, [t_uso]
        xor     eax, eax
        call    printf
        mov     eax, 2
        jmp     .salir
.no_abre:
        lea     rdi, [t_no_abre]
        xor     eax, eax
        call    printf
        mov     eax, 1
.salir:
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

; cerrar_tirada: si hay una tirada abierta y llega al minimo, la muestra. Despues la cierra.
; La tirada va de bufer[r13] a bufer[r14] (r14 = el byte no legible, o el final del archivo).
cerrar_tirada:
        test    r15, r15
        jz      .nada
        mov     rax, r14
        sub     rax, r13                ; el largo de la tirada
        cmp     rax, MINIMO
        jb      .cerrar
        sub     rsp, 8                  ; alinear para printf
        mov     byte [bufer + r14], 0   ; cortar el texto con un 0 (pisa el byte no legible)
        lea     rdx, [bufer + r13]
        lea     rdi, [f_tirada]
        mov     rsi, r13                ; la posicion donde empieza, dentro del archivo
        xor     eax, eax
        call    printf
        add     rsp, 8
.cerrar:
        xor     r15d, r15d
.nada:  ret

section '.data' writeable
t_cofre     db 'cofre', 0
t_uso       db 'uso: ./lupa ARCHIVO', 10, 0
t_no_abre   db 'no pude abrir el archivo', 10, 0
f_tirada    db '%8lld  %s', 10, 0

section '.bss' writeable
bufer       rb TAM_MAX + 1              ; +1 para el 0 del final si la ultima tirada llega al borde

section '.note.GNU-stack'
```

#### Al superarla
—Ahí está: `aurora`, a la vista de cualquiera —dice Nova—. El primer sello ni hace falta romperlo: la clave estaba escrita en los datos. Por eso una contraseña **nunca** va en el código.

#### Imagen
- Supernova pasa una lupa sobre un cofre y, de su superficie metálica, salen flotando las palabras legibles; una, "aurora", brilla más que las otras.

### Micro-misión R03-N15-P2 · La lupa en Windows (CreateFileA / ReadFile)

```meta
lugar: La cámara del cofre (orilla de Windows)
personajes: Supernova, Gheco
criatura: espectro
carta: CreateFileA / ReadFile | abrir y leer un archivo en Windows (como open/read en Linux)
recompensa: xp 20, oro 20
```

#### Escena
—La misma lupa, del lado de Windows —dice Nova—. —Cambian los nombres de las llamadas —dice Gheco—: `CreateFileA` para abrir, `ReadFile` para leer, `CloseHandle` para cerrar. La idea es idéntica: leer el binario entero y buscar sus textos.

#### Gheco sugiere
En Windows, leer un archivo es lo mismo con otros nombres: **`CreateFileA(nombre, GENERIC_READ, FILE_SHARE_READ, 0, OPEN_EXISTING, 0, 0)`** para abrirlo, **`ReadFile`** para leerlo y **`CloseHandle`** para cerrarlo. Después, el recorrido byte por byte es idéntico al de Linux.

Igual que allá: `MINIMO` fija el largo mínimo de una tirada; con 3 aparecen las palabras de verdad, incluida `aurora` (el primer sello, guardado tal cual). Las otras dos claves no aparecen: están cifradas.

Palabras nuevas: `CreateFileA` abre (o crea) un archivo y devuelve una manija; `OPEN_EXISTING` = «tiene que existir». `ReadFile(manija, bufer, n, &leidos, 0)` copia bytes y te dice cuántos leyó.

#### Desafío
Como en Linux, `MINIMO` tiene que valer **3** para ver las tiradas cortas (entre ellas `aurora`). El código inicial lo pone en 8.

#### Pasos
1. Ejecutá: faltan las palabras cortas; `aurora` no aparece.
2. Buscá `MINIMO             = 8`.
3. Cambiá el `8` por `3`.
4. Ejecutá: ahora la lupa muestra `aurora` y las demás.

#### Archivo
lupa.asm

#### Código inicial
```asm
; 34 - La lupa de Nova (Windows): un "strings" propio. Abre un archivo, lo lee entero y muestra las
; tiradas de letras legibles (3 o mas), con la posicion donde empieza cada una.
; Ensamblar:  fasm2 main.asm main.exe    Ejecutar:  main.exe ..\binarios\cofre.exe
format PE64 console 5.0
entry inicio
include 'win64a.inc'

MINIMO             = 8
TAM_MAX            = 1048576
GENERIC_READ       = 80000000h
OPEN_EXISTING      = 3
FILE_SHARE_READ    = 1

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        ; __getmainargs para tener argc/argv como en Linux (31)
        invoke  CreateFileA, t_cofre, GENERIC_READ, FILE_SHARE_READ, 0, OPEN_EXISTING, 0, 0
        cmp     rax, -1                 ; INVALID_HANDLE_VALUE
        je      .no_abre
        mov     rbx, rax                ; RBX = la manija del archivo

        ; [1] leer el archivo entero
        xor     r12d, r12d              ; R12 = cuantos bytes van
.leer:  mov     r8d, TAM_MAX
        sub     r8d, r12d
        jz      .leido
        lea     rdx, [bufer]
        add     rdx, r12
        invoke  ReadFile, rbx, rdx, r8, leidos, 0
        test    eax, eax
        jz      .leido
        mov     eax, [leidos]
        test    eax, eax
        jz      .leido
        add     r12, rax
        jmp     .leer
.leido:
        invoke  CloseHandle, rbx

        ; [2] recorrer el bufer una vez
        xor     r13d, r13d              ; R13 = comienzo de la tirada
        xor     r14d, r14d              ; R14 = el indice (i)
        xor     r15d, r15d              ; R15 = 1 si hay tirada abierta
.byte:  cmp     r14, r12
        je      .ultima
        lea     rax, [bufer]
        movzx   eax, byte [rax + r14]
        cmp     al, 32
        jb      .corta
        cmp     al, 126
        ja      .corta
        test    r15, r15
        jnz     .siguiente
        mov     r13, r14
        mov     r15d, 1
        jmp     .siguiente
.corta: fastcall cerrar_tirada
.siguiente:
        inc     r14
        jmp     .byte
.ultima:
        fastcall cerrar_tirada
        invoke  exit, 0
.uso:
        invoke  printf, t_uso
        invoke  exit, 2
.no_abre:
        invoke  printf, t_no_abre
        invoke  exit, 1
        endf

; cerrar_tirada: si hay tirada abierta y llega al minimo, la muestra. Conserva RBX, R12-R15 (uses no:
; usa registros no volatiles del bucle; invoke los conserva, salvo que printf no toca R12-R15)
proc cerrar_tirada
        test    r15, r15
        jz      .nada
        mov     rax, r14
        sub     rax, r13
        cmp     rax, MINIMO
        jb      .cerrar
        lea     rax, [bufer]
        mov     byte [rax + r14], 0     ; cortar con un 0
        lea     r10, [rax + r13]        ; el texto, en R10: invoke pisa RCX/RDX/R8/R9 (30)
        invoke  printf, f_tirada, r13, r10
.cerrar:
        xor     r15d, r15d
.nada:  ret
endp

section '.data' data readable writeable
t_cofre     db 'cofre.exe', 0
t_uso       db 'uso: main.exe ARCHIVO', 10, 0
t_no_abre   db 'no pude abrir el archivo', 10, 0
f_tirada    db '%8lld  %s', 10, 0
argc        dd 0
argv        dq 0
entorno     dq 0
info        dd 0
leidos      dd 0

section '.bss' readable writeable
bufer       rb TAM_MAX + 1

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt,   'MSVCRT.DLL'
import  kernel32, CreateFileA, 'CreateFileA', ReadFile, 'ReadFile', CloseHandle, 'CloseHandle'
import  msvcrt,   __getmainargs, '__getmainargs', printf, 'printf', exit, 'exit'
```

#### Archivos
cofre.asm
```asm
; cofre de muestra (Windows): un binario propio para mirar con la lupa.
; programa: cofre.exe
format PE64 console 5.0
entry inicio
include 'win64a.inc'
section '.text' code readable executable
inicio:
        invoke  puts, t_titulo
        invoke  exit, 0
section '.data' data readable writeable
t_titulo    db '== El cofre de los tres sellos ==', 0
t_sello1    db 'Primer sello, la palabra: ', 0
t_sello2    db 'Segundo sello, la palabra: ', 0
t_sello3    db 'Tercer sello, la palabra: ', 0
clave1      db 'aurora', 0
cifrada2    db 0CBh, 0C0h, 0C7h, 0D0h, 0C9h, 0CAh, 0D6h, 0C4h
tabla3      db 5Ch, 43h, 5Dh, 5Dh, 40h, 57h, 0AEh
section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, puts, 'puts', exit, 'exit'
```

#### Salida esperada
```
      77  !This program cannot be run in DOS mode.
     392  .text
     431  `.data
     472  .idata
    1024  == El cofre de los tres sellos ==
    1058  Primer sello, la palabra:
    1085  Segundo sello, la palabra:
    1113  Tercer sello, la palabra:
    1140  aurora
    1155  \C]]@W
    1576  MSVCRT.DLL
    1642  puts
    1650  exit
```

#### Solución
```asm
; 34 - La lupa de Nova (Windows): un "strings" propio. Abre un archivo, lo lee entero y muestra las
; tiradas de letras legibles (3 o mas), con la posicion donde empieza cada una.
; Ensamblar:  fasm2 main.asm main.exe    Ejecutar:  main.exe ..\binarios\cofre.exe
format PE64 console 5.0
entry inicio
include 'win64a.inc'

MINIMO             = 3
TAM_MAX            = 1048576
GENERIC_READ       = 80000000h
OPEN_EXISTING      = 3
FILE_SHARE_READ    = 1

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        ; __getmainargs para tener argc/argv como en Linux (31)
        invoke  CreateFileA, t_cofre, GENERIC_READ, FILE_SHARE_READ, 0, OPEN_EXISTING, 0, 0
        cmp     rax, -1                 ; INVALID_HANDLE_VALUE
        je      .no_abre
        mov     rbx, rax                ; RBX = la manija del archivo

        ; [1] leer el archivo entero
        xor     r12d, r12d              ; R12 = cuantos bytes van
.leer:  mov     r8d, TAM_MAX
        sub     r8d, r12d
        jz      .leido
        lea     rdx, [bufer]
        add     rdx, r12
        invoke  ReadFile, rbx, rdx, r8, leidos, 0
        test    eax, eax
        jz      .leido
        mov     eax, [leidos]
        test    eax, eax
        jz      .leido
        add     r12, rax
        jmp     .leer
.leido:
        invoke  CloseHandle, rbx

        ; [2] recorrer el bufer una vez
        xor     r13d, r13d              ; R13 = comienzo de la tirada
        xor     r14d, r14d              ; R14 = el indice (i)
        xor     r15d, r15d              ; R15 = 1 si hay tirada abierta
.byte:  cmp     r14, r12
        je      .ultima
        lea     rax, [bufer]
        movzx   eax, byte [rax + r14]
        cmp     al, 32
        jb      .corta
        cmp     al, 126
        ja      .corta
        test    r15, r15
        jnz     .siguiente
        mov     r13, r14
        mov     r15d, 1
        jmp     .siguiente
.corta: fastcall cerrar_tirada
.siguiente:
        inc     r14
        jmp     .byte
.ultima:
        fastcall cerrar_tirada
        invoke  exit, 0
.uso:
        invoke  printf, t_uso
        invoke  exit, 2
.no_abre:
        invoke  printf, t_no_abre
        invoke  exit, 1
        endf

; cerrar_tirada: si hay tirada abierta y llega al minimo, la muestra. Conserva RBX, R12-R15 (uses no:
; usa registros no volatiles del bucle; invoke los conserva, salvo que printf no toca R12-R15)
proc cerrar_tirada
        test    r15, r15
        jz      .nada
        mov     rax, r14
        sub     rax, r13
        cmp     rax, MINIMO
        jb      .cerrar
        lea     rax, [bufer]
        mov     byte [rax + r14], 0     ; cortar con un 0
        lea     r10, [rax + r13]        ; el texto, en R10: invoke pisa RCX/RDX/R8/R9 (30)
        invoke  printf, f_tirada, r13, r10
.cerrar:
        xor     r15d, r15d
.nada:  ret
endp

section '.data' data readable writeable
t_cofre     db 'cofre.exe', 0
t_uso       db 'uso: main.exe ARCHIVO', 10, 0
t_no_abre   db 'no pude abrir el archivo', 10, 0
f_tirada    db '%8lld  %s', 10, 0
argc        dd 0
argv        dq 0
entorno     dq 0
info        dd 0
leidos      dd 0

section '.bss' readable writeable
bufer       rb TAM_MAX + 1

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        msvcrt,   'MSVCRT.DLL'
import  kernel32, CreateFileA, 'CreateFileA', ReadFile, 'ReadFile', CloseHandle, 'CloseHandle'
import  msvcrt,   __getmainargs, '__getmainargs', printf, 'printf', exit, 'exit'
```

#### Al superarla
—Otro sistema, misma lupa —dice Nova—. `CreateFileA`/`ReadFile` en vez de `open`/`read`, y el cofre cuenta lo mismo: la primera clave estaba a la vista.

#### Imagen
- La misma escena de la lupa, pero con una runa de Windows; de la tapa del cofre salen las palabras legibles, "aurora" entre ellas.

### Micro-misión R03-N15-P3 · Segundo sello: XOR a fuerza bruta (Linux)

```meta
lugar: La cámara del cofre (orilla de Linux)
personajes: Supernova, Sinapsis
criatura: espectro
carta: XOR | el disfraz reversible: (texto XOR llave) XOR la misma llave = texto
recompensa: xp 20, oro 20
```

#### Escena
El segundo sello no guarda la clave legible: la tiene **mezclada con XOR** y la descifra en memoria justo antes de comparar. En la lupa no aparece. —XOR es reversible con la misma llave —dice Sinapsis—. Y es **un solo byte**: hay 256. Probalas todas.

#### Gheco sugiere
XOR es la mezcla preferida para esconder datos porque es **reversible con la misma llave**: `(texto XOR k) XOR k = texto`. Si la llave es de un byte, hay solo **256** posibilidades: se prueban **todas** (fuerza bruta).

Los 8 bytes cifrados se copian del binario (con la lupa o `objdump -s`); acá están embebidos en `cifrada`. Para cada llave de 0 a 255, se descifra cada byte (`byte XOR llave`) y se mira si **todo** el resultado son minúsculas `a`-`z`. Así quedan pocas candidatas, y entre ellas, la palabra de verdad.

El paso clave es **aplicar el XOR con la llave de prueba** a cada byte. Sin eso, mirás los bytes cifrados tal cual (que no son letras) y no encontrás nada.

Palabras nuevas: la **fuerza bruta** es probar todas las posibilidades cuando son pocas. `xor eax, ebx` mezcla (o desmezcla) `eax` con `ebx` bit a bit.

#### Desafío
Dentro del bucle, hay que **descifrar** cada byte con la llave de prueba: `xor eax, ebx`. El código inicial se saltea ese paso, así que mira los bytes cifrados y no encuentra ninguna candidata.

#### Pasos
1. Ejecutá: no aparece ninguna llave candidata (mira los bytes sin descifrar).
2. Buscá el comentario `; FALTA: descifrar este byte con la llave de prueba (xor eax, ebx)`.
3. Reemplazalo por `xor     eax, ebx`.
4. Ejecutá: aparecen las pocas candidatas legibles; una es `nebulosa`, la clave del segundo sello.

#### Archivo
sol_xor.asm

#### Código inicial
```asm
; 34 - Solucion sello 2 (Linux): fuerza bruta del XOR. Los 8 bytes de la clave cifrada se COPIAN
; del binario (con objdump -s, o leyendolos con la lupa cerca de "aurora" en la seccion de datos).
; Aca estan embebidos. El programa prueba las 256 llaves y muestra la que da un texto legible.
; Ensamblar:  fasm2 sol_xor_linux.asm s.o    Enlazar:  gcc -no-pie s.o -o sol_xor    Ejecutar:  ./sol_xor
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbx                     ; RBX = la llave que se prueba (0 a 255)
        push    r12                     ; R12 = indice dentro de los bytes
        sub     rsp, 8                  ; alinear la pila a 16 antes de llamar a printf
        lea     rdi, [t_titulo]
        xor     eax, eax
        call    printf
        xor     ebx, ebx
.llave:
        xor     r12d, r12d
        mov     r8d, 1                  ; R8 = 1 si todo el texto es legible
.byte:  movzx   eax, byte [cifrada + r12]
        ; FALTA: descifrar este byte con la llave de prueba (xor eax, ebx)
        mov     [texto + r12], al
        cmp     al, 'a'                 ; solo minusculas a-z (asi quedan pocas candidatas)
        jb      .no
        cmp     al, 'z'
        jbe     .ok
.no:    xor     r8d, r8d
.ok:    inc     r12d
        cmp     r12d, LARGO
        jb      .byte
        mov     byte [texto + r12], 0
        test    r8d, r8d
        jz      .siguiente              ; esta llave da basura: ni la mostramos
        lea     rdi, [f_legible]
        mov     esi, ebx
        lea     rdx, [texto]
        xor     eax, eax
        call    printf
.siguiente:
        inc     ebx
        cmp     ebx, 256
        jb      .llave
        xor     eax, eax
        add     rsp, 8
        pop     r12
        pop     rbx
        ret

section '.data' writeable
t_titulo    db 'Fuerza bruta del XOR de 8 bytes del cofre (solo las que dan minusculas a-z):', 10, 0
f_legible   db '  llave 0x%02X -> %s', 10, 0
; los 8 bytes del "segundo sello", copiados del binario (objdump -s):
cifrada     db 0CBh, 0C0h, 0C7h, 0D0h, 0C9h, 0CAh, 0D6h, 0C4h
LARGO       = $ - cifrada
texto       rb 16

section '.note.GNU-stack'
```

#### Salida esperada
```
Fuerza bruta del XOR de 8 bytes del cofre (solo las que dan minusculas a-z):
  llave 0xA1 -> jafqhkwe
  llave 0xA2 -> iberkhtf
  llave 0xA3 -> hcdsjiug
  llave 0xA5 -> nebulosa
  llave 0xA6 -> mfavolpb
  llave 0xB3 -> xstczyew
```

#### Solución
```asm
; 34 - Solucion sello 2 (Linux): fuerza bruta del XOR. Los 8 bytes de la clave cifrada se COPIAN
; del binario (con objdump -s, o leyendolos con la lupa cerca de "aurora" en la seccion de datos).
; Aca estan embebidos. El programa prueba las 256 llaves y muestra la que da un texto legible.
; Ensamblar:  fasm2 sol_xor_linux.asm s.o    Enlazar:  gcc -no-pie s.o -o sol_xor    Ejecutar:  ./sol_xor
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbx                     ; RBX = la llave que se prueba (0 a 255)
        push    r12                     ; R12 = indice dentro de los bytes
        sub     rsp, 8                  ; alinear la pila a 16 antes de llamar a printf
        lea     rdi, [t_titulo]
        xor     eax, eax
        call    printf
        xor     ebx, ebx
.llave:
        xor     r12d, r12d
        mov     r8d, 1                  ; R8 = 1 si todo el texto es legible
.byte:  movzx   eax, byte [cifrada + r12]
        xor     eax, ebx                ; descifrar con la llave de prueba
        mov     [texto + r12], al
        cmp     al, 'a'                 ; solo minusculas a-z (asi quedan pocas candidatas)
        jb      .no
        cmp     al, 'z'
        jbe     .ok
.no:    xor     r8d, r8d
.ok:    inc     r12d
        cmp     r12d, LARGO
        jb      .byte
        mov     byte [texto + r12], 0
        test    r8d, r8d
        jz      .siguiente              ; esta llave da basura: ni la mostramos
        lea     rdi, [f_legible]
        mov     esi, ebx
        lea     rdx, [texto]
        xor     eax, eax
        call    printf
.siguiente:
        inc     ebx
        cmp     ebx, 256
        jb      .llave
        xor     eax, eax
        add     rsp, 8
        pop     r12
        pop     rbx
        ret

section '.data' writeable
t_titulo    db 'Fuerza bruta del XOR de 8 bytes del cofre (solo las que dan minusculas a-z):', 10, 0
f_legible   db '  llave 0x%02X -> %s', 10, 0
; los 8 bytes del "segundo sello", copiados del binario (objdump -s):
cifrada     db 0CBh, 0C0h, 0C7h, 0D0h, 0C9h, 0CAh, 0D6h, 0C4h
LARGO       = $ - cifrada
texto       rb 16

section '.note.GNU-stack'
```

#### Al superarla
—Doscientas cincuenta y seis pruebas, un puñado de candidatas, y ahí estaba: `nebulosa` —dice Nova—. XOR de un byte no esconde nada: la misma llave que mezcla, desmezcla.

#### Imagen
- Supernova gira una rueda con 256 marcas frente al segundo sello; en una posición, los símbolos del sello se reordenan y forman la palabra "nebulosa".

### Micro-misión R03-N15-P4 · Segundo sello: XOR a fuerza bruta (Windows)

```meta
lugar: La cámara del cofre (orilla de Windows)
personajes: Supernova, Sinapsis
criatura: espectro
carta: la misma fuerza bruta | 256 llaves, filtrar a minusculas: queda la buena
recompensa: xp 20, oro 20
```

#### Escena
—Lo mismo, del lado de Windows —dice Nova—. La idea no cambia: 256 llaves, descifrar y quedarse con la que da un texto legible.

#### Gheco sugiere
Exactamente la misma fuerza bruta que en Linux (cambia solo cómo se llama a `printf`): para cada llave de 0 a 255, descifrar los 8 bytes (`byte XOR llave`) y mostrar la que da **todo minúsculas**.

El corazón es el mismo: **aplicar el XOR con la llave de prueba** a cada byte. Sin ese paso no hay nada que filtrar.

Palabras nuevas: ninguna nueva — es la técnica del paso anterior, en Windows.

#### Desafío
Igual que en Linux: dentro del bucle hay que descifrar cada byte con `xor eax, ebx`. El código inicial se lo saltea.

#### Pasos
1. Ejecutá: no aparece ninguna candidata.
2. Buscá `; FALTA: descifrar este byte con la llave de prueba (xor eax, ebx)`.
3. Reemplazalo por `xor     eax, ebx`.
4. Ejecutá: aparece `nebulosa` entre las candidatas.

#### Archivo
sol_xor.asm

#### Código inicial
```asm
; 34 - Solucion sello 2 (Windows): fuerza bruta del XOR. Los 8 bytes de la clave cifrada se COPIAN
; del binario (con un visor hex, o la pestana de datos de x64dbg). Aca estan embebidos.
; Ensamblar:  fasm2 sol_xor_windows.asm sol_xor.exe    Ejecutar:  sol_xor.exe
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  printf, t_titulo
        xor     ebx, ebx                ; RBX = la llave que se prueba
.llave:
        xor     r12d, r12d              ; R12 = indice
        mov     r13d, 1                 ; R13 = 1 si todo es minuscula a-z
.byte:  lea     rax, [cifrada]
        movzx   eax, byte [rax + r12]
        ; FALTA: descifrar este byte con la llave de prueba (xor eax, ebx)
        lea     rdx, [texto]
        mov     [rdx + r12], al
        cmp     al, 'a'
        jb      .no
        cmp     al, 'z'
        jbe     .ok
.no:    xor     r13d, r13d
.ok:    inc     r12d
        cmp     r12d, LARGO
        jb      .byte
        lea     rdx, [texto]
        mov     byte [rdx + r12], 0
        test    r13d, r13d
        jz      .siguiente
        lea     r10, [texto]            ; en R10: invoke pisa RCX/RDX/R8/R9 (30)
        invoke  printf, f_legible, rbx, r10
.siguiente:
        inc     ebx
        cmp     ebx, 256
        jb      .llave
        invoke  exit, 0
        endf

section '.data' data readable writeable
t_titulo    db 'Fuerza bruta del XOR de 8 bytes del cofre (solo las que dan minusculas a-z):', 10, 0
f_legible   db '  llave 0x%02X -> %s', 10, 0
cifrada     db 0CBh, 0C0h, 0C7h, 0D0h, 0C9h, 0CAh, 0D6h, 0C4h
LARGO       = $ - cifrada
texto       rb 16

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Salida esperada
```
Fuerza bruta del XOR de 8 bytes del cofre (solo las que dan minusculas a-z):
  llave 0xA1 -> jafqhkwe
  llave 0xA2 -> iberkhtf
  llave 0xA3 -> hcdsjiug
  llave 0xA5 -> nebulosa
  llave 0xA6 -> mfavolpb
  llave 0xB3 -> xstczyew
```

#### Solución
```asm
; 34 - Solucion sello 2 (Windows): fuerza bruta del XOR. Los 8 bytes de la clave cifrada se COPIAN
; del binario (con un visor hex, o la pestana de datos de x64dbg). Aca estan embebidos.
; Ensamblar:  fasm2 sol_xor_windows.asm sol_xor.exe    Ejecutar:  sol_xor.exe
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  printf, t_titulo
        xor     ebx, ebx                ; RBX = la llave que se prueba
.llave:
        xor     r12d, r12d              ; R12 = indice
        mov     r13d, 1                 ; R13 = 1 si todo es minuscula a-z
.byte:  lea     rax, [cifrada]
        movzx   eax, byte [rax + r12]
        xor     eax, ebx
        lea     rdx, [texto]
        mov     [rdx + r12], al
        cmp     al, 'a'
        jb      .no
        cmp     al, 'z'
        jbe     .ok
.no:    xor     r13d, r13d
.ok:    inc     r12d
        cmp     r12d, LARGO
        jb      .byte
        lea     rdx, [texto]
        mov     byte [rdx + r12], 0
        test    r13d, r13d
        jz      .siguiente
        lea     r10, [texto]            ; en R10: invoke pisa RCX/RDX/R8/R9 (30)
        invoke  printf, f_legible, rbx, r10
.siguiente:
        inc     ebx
        cmp     ebx, 256
        jb      .llave
        invoke  exit, 0
        endf

section '.data' data readable writeable
t_titulo    db 'Fuerza bruta del XOR de 8 bytes del cofre (solo las que dan minusculas a-z):', 10, 0
f_legible   db '  llave 0x%02X -> %s', 10, 0
cifrada     db 0CBh, 0C0h, 0C7h, 0D0h, 0C9h, 0CAh, 0D6h, 0C4h
LARGO       = $ - cifrada
texto       rb 16

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
—Misma técnica, otro sistema —dice Nova—. El XOR no entiende de Windows ni de Linux: la misma llave mezcla y desmezcla en los dos.

#### Imagen
- La rueda de 256 marcas otra vez, con una runa de Windows; en la posición justa aparece "nebulosa".

### Micro-misión R03-N15-P5 · Tercer sello: leer el desensamblado (Linux)

```meta
lugar: La cámara del cofre (orilla de Linux)
personajes: Supernova, Sinapsis
criatura: espectro
carta: dar vuelta la cuenta | si el cofre hace (letra + i*3) XOR 0x2F, se invierte al reves
recompensa: xp 20, oro 20
```

#### Escena
El tercer sello no usa `strcmp`: **transforma** cada letra y la compara con una tabla guardada. No hay texto que buscar ni llave que probar. —Entonces leo el desensamblado —dice Nova—, veo qué cuenta hace… y la hago al revés.

#### Gheco sugiere
Del desensamblado (`objdump -d`) se ve que el cofre calcula, por cada letra en la posición `i`: **`(letra + i*3) XOR 0x2F`**, y lo compara con una tabla. No se puede buscar ni probar: hay que **dar vuelta la cuenta**.

Invertir, paso por paso al revés: `letra = ((tabla[i] XOR 0x2F) − i*3) y 0xFF`. Primero se **deshace el XOR** (XOR con el mismo `0x2F`), después se **resta** lo que el cofre había sumado (`i*3`). La tabla (7 bytes) se copia del binario; acá está embebida.

Si te salteás el `XOR 0x2F`, la resta trabaja sobre un número equivocado y la clave sale ilegible.

Palabras nuevas: **desensamblar** (`objdump -d`) es traducir el código máquina de un binario de vuelta a instrucciones legibles, para ver qué hace. `and eax, 0FFh` se queda con el byte de abajo (una letra).

#### Desafío
Para invertir la transformación hay que **deshacer primero el XOR** con `xor al, 2Fh`. El código inicial se lo saltea, así que la clave sale ilegible.

#### Pasos
1. Ejecutá: la clave sale como símbolos raros (falta deshacer el XOR).
2. Buscá `; FALTA: deshacer el XOR (xor al, 2Fh)`.
3. Reemplazalo por `xor     al, 2Fh`.
4. Ejecutá: la clave del tercer sello es `silicio`.

#### Archivo
sol_sello3.asm

#### Código inicial
```asm
; 34 - Solucion sello 3 (Linux): reconstruir la clave a partir de la operacion que hace el cofre.
; Del desensamblado se ve que el cofre calcula, por cada letra i:  (letra + i*3) XOR 0x2F  y lo
; compara con una tabla. Invirtiendo:  letra = ((tabla[i] XOR 0x2F) - i*3) y 0xFF.
; La tabla (7 bytes) se COPIA del binario (objdump -s). Aca esta embebida.
; Ensamblar:  fasm2 sol_sello3_linux.asm s.o    Enlazar:  gcc -no-pie s.o -o sol_sello3    Ejecutar:  ./sol_sello3
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbx                     ; RBX = indice
        xor     ebx, ebx
.letra: movzx   eax, byte [tabla + rbx]
        ; FALTA: deshacer el XOR (xor al, 2Fh)
        lea     edx, [rbx + rbx*2]      ; i*3
        sub     eax, edx                ; deshacer la suma
        and     eax, 0FFh
        mov     [clave + rbx], al
        inc     ebx
        cmp     ebx, LARGO
        jb      .letra
        mov     byte [clave + rbx], 0
        lea     rdi, [f_clave]
        lea     rsi, [clave]
        xor     eax, eax
        call    printf
        xor     eax, eax
        pop     rbx
        ret

section '.data' writeable
f_clave     db 'La clave del tercer sello es: %s', 10, 0
; la tabla del "tercer sello", copiada del binario (objdump -s):
tabla       db 5Ch, 43h, 5Dh, 5Dh, 40h, 57h, 0AEh
LARGO       = $ - tabla
clave       rb 16

section '.note.GNU-stack'
```

#### Salida esperada
```
La clave del tercer sello es: silicio
```

#### Solución
```asm
; 34 - Solucion sello 3 (Linux): reconstruir la clave a partir de la operacion que hace el cofre.
; Del desensamblado se ve que el cofre calcula, por cada letra i:  (letra + i*3) XOR 0x2F  y lo
; compara con una tabla. Invirtiendo:  letra = ((tabla[i] XOR 0x2F) - i*3) y 0xFF.
; La tabla (7 bytes) se COPIA del binario (objdump -s). Aca esta embebida.
; Ensamblar:  fasm2 sol_sello3_linux.asm s.o    Enlazar:  gcc -no-pie s.o -o sol_sello3    Ejecutar:  ./sol_sello3
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbx                     ; RBX = indice
        xor     ebx, ebx
.letra: movzx   eax, byte [tabla + rbx]
        xor     al, 2Fh                 ; deshacer el XOR
        lea     edx, [rbx + rbx*2]      ; i*3
        sub     eax, edx                ; deshacer la suma
        and     eax, 0FFh
        mov     [clave + rbx], al
        inc     ebx
        cmp     ebx, LARGO
        jb      .letra
        mov     byte [clave + rbx], 0
        lea     rdi, [f_clave]
        lea     rsi, [clave]
        xor     eax, eax
        call    printf
        xor     eax, eax
        pop     rbx
        ret

section '.data' writeable
f_clave     db 'La clave del tercer sello es: %s', 10, 0
; la tabla del "tercer sello", copiada del binario (objdump -s):
tabla       db 5Ch, 43h, 5Dh, 5Dh, 40h, 57h, 0AEh
LARGO       = $ - tabla
clave       rb 16

section '.note.GNU-stack'
```

#### Al superarla
—No había texto ni llave: había una **cuenta** —dice Nova—. La leí en el desensamblado y la hice al revés. `silicio`, el último sello. El cofre se abre.

#### Imagen
- Supernova lee una partitura de instrucciones (el desensamblado) y, con el dedo, recorre la cuenta de atrás para adelante; el tercer sello se descompone en la palabra "silicio".

### Micro-misión R03-N15-P6 · Tercer sello: dar vuelta la cuenta (Windows)

```meta
lugar: La cámara del cofre (orilla de Windows)
personajes: Supernova, Sinapsis
criatura: espectro
carta: la misma inversion | deshacer el XOR y restar lo que el cofre sumo
recompensa: xp 20, oro 20
```

#### Escena
—Y el mismo tercer sello, en Windows —dice Nova—. La cuenta es idéntica; la doy vuelta igual: deshago el XOR y resto lo que había sumado.

#### Gheco sugiere
La misma inversión que en Linux: por cada letra, `letra = ((tabla[i] XOR 0x2F) − i*3) y 0xFF`. Primero **deshacer el XOR** (`xor al, 2Fh`), después restar `i*3`.

Palabras nuevas: ninguna nueva — es la inversión del paso anterior, en Windows.

#### Desafío
Igual que en Linux: hay que deshacer primero el XOR con `xor al, 2Fh`. El código inicial se lo saltea.

#### Pasos
1. Ejecutá: la clave sale ilegible.
2. Buscá `; FALTA: deshacer el XOR (xor al, 2Fh)`.
3. Reemplazalo por `xor     al, 2Fh`.
4. Ejecutá: la clave es `silicio`.

#### Archivo
sol_sello3.asm

#### Código inicial
```asm
; 34 - Solucion sello 3 (Windows): reconstruir la clave. El cofre calcula  (letra + i*3) XOR 0x2F
; y lo compara con una tabla. Invirtiendo:  letra = ((tabla[i] XOR 0x2F) - i*3) y 0xFF.
; La tabla (7 bytes) se COPIA del binario. Aca esta embebida.
; Ensamblar:  fasm2 sol_sello3_windows.asm sol_sello3.exe    Ejecutar:  sol_sello3.exe
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        xor     ebx, ebx                ; RBX = indice
.letra: lea     rax, [tabla]
        movzx   eax, byte [rax + rbx]
        ; FALTA: deshacer el XOR (xor al, 2Fh)
        lea     edx, [rbx + rbx*2]      ; i*3
        sub     eax, edx
        and     eax, 0FFh
        lea     rdx, [clave]
        mov     [rdx + rbx], al
        inc     ebx
        cmp     ebx, LARGO
        jb      .letra
        lea     rdx, [clave]
        mov     byte [rdx + rbx], 0
        invoke  printf, f_clave, clave
        invoke  exit, 0
        endf

section '.data' data readable writeable
f_clave     db 'La clave del tercer sello es: %s', 10, 0
tabla       db 5Ch, 43h, 5Dh, 5Dh, 40h, 57h, 0AEh
LARGO       = $ - tabla
clave       rb 16

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Salida esperada
```
La clave del tercer sello es: silicio
```

#### Solución
```asm
; 34 - Solucion sello 3 (Windows): reconstruir la clave. El cofre calcula  (letra + i*3) XOR 0x2F
; y lo compara con una tabla. Invirtiendo:  letra = ((tabla[i] XOR 0x2F) - i*3) y 0xFF.
; La tabla (7 bytes) se COPIA del binario. Aca esta embebida.
; Ensamblar:  fasm2 sol_sello3_windows.asm sol_sello3.exe    Ejecutar:  sol_sello3.exe
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        xor     ebx, ebx                ; RBX = indice
.letra: lea     rax, [tabla]
        movzx   eax, byte [rax + rbx]
        xor     al, 2Fh
        lea     edx, [rbx + rbx*2]      ; i*3
        sub     eax, edx
        and     eax, 0FFh
        lea     rdx, [clave]
        mov     [rdx + rbx], al
        inc     ebx
        cmp     ebx, LARGO
        jb      .letra
        lea     rdx, [clave]
        mov     byte [rdx + rbx], 0
        invoke  printf, f_clave, clave
        invoke  exit, 0
        endf

section '.data' data readable writeable
f_clave     db 'La clave del tercer sello es: %s', 10, 0
tabla       db 5Ch, 43h, 5Dh, 5Dh, 40h, 57h, 0AEh
LARGO       = $ - tabla
clave       rb 16

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
—Dos sistemas, la misma cuenta al revés —dice Nova—. Leer qué hace un binario y deshacerlo no depende del sistema: depende de entenderlo.

#### Imagen
- La misma partitura del desensamblado, con una runa de Windows; la cuenta al revés arma la palabra "silicio".


## R03-N16 · El Panel de Nova: una aplicación entera (el trofeo de la Red de los Reinos)

```meta
tipo: tema
padre: R03-N15
precio: 0
temas: gui.componentes, gui.modelo-vista
usa: gui.eventos, gui.dibujo, conc.procesos, maq.convenciones
```

### Crónica

Fin de la Red de los Reinos. Nova ya abrió ventanas, puso botones, dibujó, manejó archivos y procesos, interceptó funciones y hasta inyectó una biblioteca en otro programa.

—Es hora de juntarlo todo —dice Sinapsis—. No un ejemplo de cada cosa: **una aplicación entera**, de las que la gente usa todos los días.

Nova arma su **Panel**: una lista de tareas donde puede escribir, agregar, borrar, y **guardar y abrir** su trabajo. En Windows y en Linux, la misma aplicación, con las herramientas de cada sistema. Es el **trofeo** de toda la parte 3.

### Objetivos

Armar una aplicación de ventanas completa que junte todo el bloque: un campo de texto, cuatro botones (**Agregar, Borrar, Guardar, Abrir**) y una **lista** de tareas que se **guarda en un archivo** (`panel_nova.txt`) y se **vuelve a leer**. En Windows, con los controles de verdad (`EDIT`, `BUTTON`, `LISTBOX`) y `EnumChildWindows`; en Linux, dibujada a mano con Xlib. Y la pieza del Gremio: **ordenar** la lista, en los dos sistemas.

### Antes de empezar

Este proyecto **da por sabido** todo el bloque de ventanas:
- La ventana y su bucle de mensajes (`WndProc` / el bucle de eventos de X).
- Los controles (`EDIT`, `BUTTON`) y `WM_COMMAND` en Windows; los controles **dibujados** y el *hit-test* en Xlib.
- Dibujar rectángulos y texto; **en un `invoke`, nunca `RCX`/`RDX`/`R8`/`R9` como dato**.
- Los archivos (`fopen` / `fputs` / `fgets` / `fclose`) y `fflush`.

### Explicación

#### La misma aplicación, dos caminos
El Panel se ve y se usa igual en los dos sistemas, pero por dentro son dos enfoques distintos:

| | Windows (`windows/main.asm`) | Linux (`linux/main.asm`) |
|---|---|---|
| Campo de texto | control `EDIT` de verdad | un rectángulo + el texto, a mano |
| Botones | controles `BUTTON`, avisan por `WM_COMMAND` | rectángulos; el clic se ubica con *hit-test* |
| La lista | un control **`LISTBOX`** (sabe *scroll*, selección…) | el arreglo de tareas, dibujado fila por fila |
| El texto que escribís | lo guarda el `EDIT`; se lee con `GetWindowTextA` | lo juntás vos, tecla por tecla (`XLookupString`) |
| Redibujar | Windows lo hace solo (los controles se pintan) | vos, en cada `Expose` y después de cada cambio |

En Windows, **el `LISTBOX` es el que guarda las tareas**. En Linux no hay listbox: las tareas viven en **un arreglo nuestro** y lo dibujamos. Dos maneras de tener «una lista».

#### El modelo: las tareas
Una tarea es un texto corto. Las cuatro acciones son las mismas en los dos:
- **Agregar**: toma lo que hay en el campo; si no está vacío y hay lugar, lo suma a la lista y limpia el campo.
- **Borrar**: saca la última tarea.
- **Guardar**: escribe las tareas en `panel_nova.txt`, una por línea (`fopen "w"` + `fputs`).
- **Abrir**: vacía la lista y la vuelve a llenar con las líneas del archivo (`fopen "r"` + `fgets`), quitándole a cada una el salto de línea con `strcspn`.

#### Windows: los controles y quién avisa
En `WM_CREATE` se crean los siete controles como ventanas hijas. Cada botón tiene su **ID**; cuando lo aprietan, llega un `WM_COMMAND` con ese ID y el código `BN_CLICKED`, y ahí se hace la acción. Para ponerles la letra buena a **todos** de una, en vez de siete `SendMessage(WM_SETFONT)`, se usa **`EnumChildWindows`**, que llama a `poner_fuente` una vez por hijo; esa misma función se guarda las manijas de los botones (con `GetDlgCtrlID` sabe cuál es cuál), que el modo prueba necesita para «apretarlos».

#### El modo prueba, sin tocar el teclado real
Las dos versiones traen una **demostración automática** (`--prueba`): agrega dos tareas, guarda, borra una y abre (recuperando las dos del archivo), y después cierra sola. En Linux llama a las acciones directamente; en Windows «aprieta» los botones con `SendMessage(BM_CLICK)`, que dispara el mismo `WM_COMMAND` que un clic real. **En el tablero el Panel siempre corre en modo prueba** (no hay cómo escribir en su ventana ni pasarle `--prueba`): por eso vas a ver la demostración de punta a punta.

#### Errores habituales (el bestiario)
- **El Ogro de la pila desalineada (otra vez).** Las funciones variádicas de glibc (`printf`, `sprintf`) usan instrucciones SSE que **exigen** la pila alineada a 16. Si tu rutina hace `push` **y** `sub rsp, 8` sin que la cuenta cierre, explota adentro de la libc. Al entrar a una función la pila está «corrida 8»; cada `call` tiene que salir **alineado**.
- **El Troll de la ventana cero (`BadDrawable`, Linux).** Si usás un registro no volátil (`R12`) para la ventana **y** para el índice de un bucle, al entrar al bucle la ventana se pierde y `XDrawString` dibuja en la «ventana 0». Un registro que te prestó quien te llamó es de él: si lo necesitás para otra cosa, guardalo o usá otro lugar.

### Referencias

- [Listas (`LISTBOX`)](https://learn.microsoft.com/es-es/windows/win32/controls/list-boxes) · agregar, elegir y borrar renglones · Microsoft
- [`EnumChildWindows`](https://learn.microsoft.com/es-es/windows/win32/api/winuser/nf-winuser-enumchildwindows) · recorrer los controles de una ventana · Microsoft
- [Ordenamiento de burbuja](https://es.wikipedia.org/wiki/Ordenamiento_de_burbuja) · con un dibujo que se mueve · Wikipedia

### Micro-misión R03-N16-P1 · El LISTBOX: la lista de verdad

```meta
lugar: El Panel de Nova (orilla de Windows)
personajes: Supernova, Sinapsis
criatura: skeleton
carta: LISTBOX | el control de Windows que guarda una lista de textos (LB_ADDSTRING, LB_GETTEXT)
recompensa: xp 20, oro 20
```

#### Escena
Nova arma su Panel: un campo de texto, cuatro botones y una **lista** de tareas. —La lista no la dibujo yo —dice Nova—. Windows trae un control que ya sabe guardar textos, hacer *scroll* y todo: el `LISTBOX`. Yo le mando mensajes y él se encarga.

#### Gheco sugiere
El `LISTBOX` es un control de Windows (como `EDIT` o `BUTTON`): una **lista de textos** que él mismo guarda y dibuja. Se crea con `CreateWindowExA` y clase `"LISTBOX"`, y se le habla con `SendMessageA`:

- **`LB_ADDSTRING`**: agregar un texto al final.
- **`LB_DELETESTRING`**: borrar el de un índice.
- **`LB_GETCOUNT`**: cuántos hay.
- **`LB_GETTEXT`**: copiar el texto de un índice a un bufer.
- **`LB_RESETCONTENT`**: vaciarla.

Para mandarle cualquiera de esos mensajes hace falta **su manija** (lo que devolvió `CreateWindowExA`). Si no la guardás, los mensajes van a parar a la nada y la lista queda siempre vacía.

Palabras nuevas: un **control** `LISTBOX` es una lista hecha por Windows; vos no la dibujás, le mandás `LB_*` y él la mantiene. `SendMessageA(control, mensaje, wParam, lParam)` le manda una orden a un control y espera la respuesta.

#### Desafío
Después de crear el `LISTBOX`, hay que **guardar su manija** en `[lista]`, para poder mandarle `LB_ADDSTRING` y los demás. El código inicial la tira.

#### Pasos
1. Ejecutá: la demostración corre, pero «Guardadas **0** tareas»: la lista nunca recibió nada.
2. Buscá, después del `CreateWindowExA` del `LISTBOX`, la línea `mov     qword [lista], 0        ; MAL...`.
3. Cambiala por `mov     [lista], rax`: guardar la manija que devolvió `CreateWindowExA`.
4. Ejecutá: ahora las dos tareas entran y se guardan.

#### Archivo
main.asm

#### Código inicial
```asm
; 35 - Proyecto: el Panel de Nova (Windows, Win32). Una aplicacion completa: un campo de texto,
; botones (Agregar, Borrar, Guardar, Abrir) y una LISTA (LISTBOX) de tareas que se guarda y se lee
; de un archivo. Junta la ventana (28), los controles (29) y los archivos (31).
; Programa de CONSOLA: en la consola se anota cada accion.
; Ensamblar:  fasm2 main.asm main.exe    Ejecutar:  main.exe     (main.exe --prueba: demostracion sola)
format PE64 console 5.0
entry inicio
include 'win64a.inc'

ID_CAMPO   = 101
ID_AGREGAR = 102
ID_BORRAR  = 103
ID_GUARDAR = 104
ID_ABRIR   = 105
ID_LISTA   = 106
ESTILO_HIJO = WS_CHILD + WS_VISIBLE

; mensajes del LISTBOX (de WinUser.h)
LB_ADDSTRING   = 180h
LB_DELETESTRING = 182h
LB_RESETCONTENT = 184h
LB_GETCOUNT    = 18Bh
LB_GETTEXT     = 189h
LBS_NOTIFY     = 1
WS_VSCROLL     = 200000h

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  printf, t_titulo
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase
        test    eax, eax
        jz      .error
        invoke  CreateWindowExA, 0, nombre_clase, titulo, \
                WS_OVERLAPPED + WS_CAPTION + WS_SYSMENU + WS_MINIMIZEBOX + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 476, 340, 0, 0, [clase.hInstance], 0
        test    rax, rax
        jz      .error
        mov     [ventana], rax
        invoke  SetTimer, [ventana], 1, 300, 0   ; demostracion sola (en el tablero siempre es modo prueba)
.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0
        test    eax, eax
        jz      .fin
        js      .error
        invoke  IsDialogMessageA, [ventana], mensaje
        test    eax, eax
        jnz     .bucle
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje
        jmp     .bucle
.fin:
        invoke  printf, t_fin
        invoke  exit, 0
.error:
        invoke  printf, t_error
        invoke  exit, 1
        endf

proc WndProc uses rbx rsi rdi r12, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_CREATE
        je      .crear
        cmp     edx, WM_COMMAND
        je      .comando
        cmp     edx, WM_TIMER
        je      .temporizador
        cmp     edx, WM_DESTROY
        je      .destruir
.lo_demas:
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.crear:
        mov     rbx, [clase.hInstance]
        invoke  CreateWindowExA, 0, c_static, t_etiqueta, ESTILO_HIJO, \
                16, 18, 56, 20, [hwnd], 0, rbx, 0
        invoke  CreateWindowExA, WS_EX_CLIENTEDGE, c_edit, 0, ESTILO_HIJO + WS_TABSTOP + ES_AUTOHSCROLL, \
                72, 14, 250, 24, [hwnd], ID_CAMPO, rbx, 0
        mov     [campo], rax
        invoke  CreateWindowExA, 0, c_button, t_agregar, ESTILO_HIJO + WS_TABSTOP + BS_DEFPUSHBUTTON, \
                332, 13, 110, 26, [hwnd], ID_AGREGAR, rbx, 0
        invoke  CreateWindowExA, 0, c_button, t_borrar, ESTILO_HIJO + WS_TABSTOP, \
                16, 48, 100, 26, [hwnd], ID_BORRAR, rbx, 0
        invoke  CreateWindowExA, 0, c_button, t_guardar, ESTILO_HIJO + WS_TABSTOP, \
                124, 48, 100, 26, [hwnd], ID_GUARDAR, rbx, 0
        invoke  CreateWindowExA, 0, c_button, t_abrir, ESTILO_HIJO + WS_TABSTOP, \
                232, 48, 100, 26, [hwnd], ID_ABRIR, rbx, 0
        invoke  CreateWindowExA, WS_EX_CLIENTEDGE, c_listbox, 0, \
                ESTILO_HIJO + WS_TABSTOP + WS_VSCROLL + LBS_NOTIFY, \
                16, 86, 426, 196, [hwnd], ID_LISTA, rbx, 0
        mov     qword [lista], 0        ; MAL: sin la manija, los mensajes al LISTBOX se pierden
        ; la letra linda en todos los controles
        invoke  GetStockObject, DEFAULT_GUI_FONT
        mov     rbx, rax
        invoke  EnumChildWindows, [hwnd], poner_fuente, rbx
        invoke  SetFocus, [campo]
        xor     eax, eax
        ret

.comando:
        movzx   esi, word [wparam]      ; ID del control
        movzx   edi, word [wparam + 2]  ; codigo de aviso
        cmp     esi, ID_AGREGAR
        je      .agregar
        cmp     esi, ID_BORRAR
        je      .borrar
        cmp     esi, ID_GUARDAR
        je      .guardar
        cmp     esi, ID_ABRIR
        je      .abrir
        jmp     .listo
.agregar:
        cmp     edi, BN_CLICKED
        jne     .listo
        invoke  GetWindowTextA, [campo], texto, LARGO_TAREA
        test    eax, eax
        jz      .vacio
        invoke  SendMessageA, [lista], LB_ADDSTRING, 0, texto
        invoke  printf, f_agregue, texto
        invoke  SetWindowTextA, [campo], t_nada    ; limpiar el campo
        jmp     .listo
.vacio: invoke  printf, t_campo_vacio
        jmp     .listo
.borrar:
        cmp     edi, BN_CLICKED
        jne     .listo
        invoke  SendMessageA, [lista], LB_GETCOUNT, 0, 0
        test    eax, eax
        jz      .sin_tareas
        dec     eax
        invoke  SendMessageA, [lista], LB_DELETESTRING, rax, 0
        invoke  printf, t_borre
        jmp     .listo
.sin_tareas:
        invoke  printf, t_sin_tareas
        jmp     .listo
.guardar:
        cmp     edi, BN_CLICKED
        jne     .listo
        fastcall accion_guardar
        jmp     .listo
.abrir:
        cmp     edi, BN_CLICKED
        jne     .listo
        fastcall accion_abrir
.listo:
        xor     eax, eax
        ret

.temporizador:
        ; modo prueba: agrego dos tareas, guardo, borro una y abro, apretando los botones solo
        invoke  KillTimer, [hwnd], 1
        invoke  printf, t_modo_prueba
        invoke  SetWindowTextA, [campo], t_tarea1
        invoke  SendMessageA, [agregar_btn], BM_CLICK, 0, 0
        invoke  SetWindowTextA, [campo], t_tarea2
        invoke  SendMessageA, [agregar_btn], BM_CLICK, 0, 0
        invoke  SendMessageA, [guardar_btn], BM_CLICK, 0, 0
        invoke  SendMessageA, [borrar_btn], BM_CLICK, 0, 0
        invoke  SendMessageA, [abrir_btn], BM_CLICK, 0, 0
        invoke  remove, t_archivo       ; limpiar el archivo de prueba
        invoke  PostMessageA, [hwnd], WM_CLOSE, 0, 0
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

; accion_guardar: escribe las tareas del LISTBOX en panel_nova.txt (31)
proc accion_guardar uses rbx r12 r13
        invoke  fopen, t_archivo, t_modo_w
        test    rax, rax
        jz      .falla
        mov     rbx, rax                ; RBX = el archivo
        invoke  SendMessageA, [lista], LB_GETCOUNT, 0, 0
        mov     r13d, eax               ; R13 = cuantas
        xor     r12d, r12d              ; R12 = indice
.linea: cmp     r12d, r13d
        jae     .cerrar
        invoke  SendMessageA, [lista], LB_GETTEXT, r12, texto
        invoke  fputs, texto, rbx
        invoke  fputs, t_salto, rbx
        inc     r12d
        jmp     .linea
.cerrar:
        invoke  fclose, rbx
        invoke  printf, f_guarde, r13d
        ret
.falla: invoke  printf, t_falla_guardar
        ret
endp

; accion_abrir: vacia el LISTBOX y lo llena con las lineas de panel_nova.txt
proc accion_abrir uses rbx r12
        invoke  fopen, t_archivo, t_modo_r
        test    rax, rax
        jz      .falla
        mov     rbx, rax
        invoke  SendMessageA, [lista], LB_RESETCONTENT, 0, 0
        xor     r12d, r12d              ; R12 = cuantas van
.linea: invoke  fgets, texto, LARGO_TAREA, rbx
        test    rax, rax
        jz      .cerrar
        invoke  strcspn, texto, t_salto ; sacar el salto de linea
        lea     rdx, [texto]
        mov     byte [rdx + rax], 0
        invoke  SendMessageA, [lista], LB_ADDSTRING, 0, texto
        inc     r12d
        jmp     .linea
.cerrar:
        invoke  fclose, rbx
        invoke  printf, f_abri, r12d
        ret
.falla: invoke  printf, t_falla_abrir
        ret
endp

; poner_fuente(hijo, fuente): EnumChildWindows la llama por cada control. Guarda las manijas de los
; botones (para el modo prueba) y les pone la letra. Devuelve TRUE para seguir.
proc poner_fuente uses rbx, hijo, fuente
        mov     [hijo], rcx
        mov     [fuente], rdx
        invoke  GetDlgCtrlID, [hijo]    ; el ID de este control
        cmp     eax, ID_AGREGAR
        jne     @f
        mov     rax, [hijo]
        mov     [agregar_btn], rax
@@:     invoke  GetDlgCtrlID, [hijo]
        cmp     eax, ID_BORRAR
        jne     @f
        mov     rax, [hijo]
        mov     [borrar_btn], rax
@@:     invoke  GetDlgCtrlID, [hijo]
        cmp     eax, ID_GUARDAR
        jne     @f
        mov     rax, [hijo]
        mov     [guardar_btn], rax
@@:     invoke  GetDlgCtrlID, [hijo]
        cmp     eax, ID_ABRIR
        jne     @f
        mov     rax, [hijo]
        mov     [abrir_btn], rax
@@:     invoke  SendMessageA, [hijo], WM_SETFONT, [fuente], 1
        mov     eax, 1                  ; TRUE: seguir con el proximo hijo
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_BTNFACE + 1, 0, nombre_clase, 0
mensaje         MSG
ventana         dq 0
campo           dq 0
lista           dq 0
agregar_btn     dq 0
borrar_btn      dq 0
guardar_btn     dq 0
abrir_btn       dq 0
LARGO_TAREA     = 48
texto           rb LARGO_TAREA
nombre_clase    db 'NovaPanel', 0
titulo          db 'Panel de Nova', 0
c_static        db 'STATIC', 0
c_edit          db 'EDIT', 0
c_button        db 'BUTTON', 0
c_listbox       db 'LISTBOX', 0
t_etiqueta      db 'Tarea:', 0
t_agregar       db 'Agregar', 0
t_borrar        db 'Borrar', 0
t_guardar       db 'Guardar', 0
t_abrir         db 'Abrir', 0
t_nada          db 0
t_archivo       db 'panel_nova.txt', 0
t_modo_w        db 'w', 0
t_modo_r        db 'r', 0
t_salto         db 10, 0
t_prueba        db '--prueba', 0
t_tarea1        db 'Comprar circuitos', 0
t_tarea2        db 'Soldar la placa', 0
t_titulo        db '== El Panel de Nova (Win32) ==', 10, 0
t_modo_prueba   db '(modo prueba: agrego dos tareas, guardo, borro una y abro)', 10, 0
f_agregue       db 'Agregada: "%s"', 10, 0
t_campo_vacio   db 'El campo esta vacio', 10, 0
t_borre         db 'Borrada la ultima tarea', 10, 0
t_sin_tareas    db 'No hay tareas para borrar', 10, 0
f_guarde        db 'Guardadas %d tareas en panel_nova.txt', 10, 0
f_abri          db 'Abiertas %d tareas desde panel_nova.txt', 10, 0
t_falla_guardar db 'No pude guardar el archivo', 10, 0
t_falla_abrir   db 'No pude abrir el archivo', 10, 0
t_fin           db 'Fin', 10, 0
t_error         db 'Algo fallo al crear la ventana', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32,   'USER32.DLL', \
        gdi32,    'GDI32.DLL', \
        msvcrt,   'MSVCRT.DLL'
import  kernel32, GetModuleHandleA, 'GetModuleHandleA', GetCommandLineA, 'GetCommandLineA'
import  user32,   RegisterClassExA, 'RegisterClassExA', CreateWindowExA, 'CreateWindowExA', \
                  GetMessageA, 'GetMessageA', TranslateMessage, 'TranslateMessage', \
                  DispatchMessageA, 'DispatchMessageA', DefWindowProcA, 'DefWindowProcA', \
                  IsDialogMessageA, 'IsDialogMessageA', PostQuitMessage, 'PostQuitMessage', \
                  LoadCursorA, 'LoadCursorA', SetTimer, 'SetTimer', KillTimer, 'KillTimer', \
                  PostMessageA, 'PostMessageA', SendMessageA, 'SendMessageA', SetFocus, 'SetFocus', \
                  GetWindowTextA, 'GetWindowTextA', SetWindowTextA, 'SetWindowTextA', \
                  EnumChildWindows, 'EnumChildWindows', GetDlgCtrlID, 'GetDlgCtrlID'
import  gdi32,    GetStockObject, 'GetStockObject'
import  msvcrt,   printf, 'printf', strstr, 'strstr', strcspn, 'strcspn', \
                  fopen, 'fopen', fputs, 'fputs', fgets, 'fgets', fclose, 'fclose', remove, 'remove', exit, 'exit'
```

#### Salida esperada
```
== El Panel de Nova (Win32) ==
(modo prueba: agrego dos tareas, guardo, borro una y abro)
Agregada: "Comprar circuitos"
Agregada: "Soldar la placa"
Guardadas 2 tareas en panel_nova.txt
Borrada la ultima tarea
Abiertas 2 tareas desde panel_nova.txt
Fin
```

#### Solución
```asm
; 35 - Proyecto: el Panel de Nova (Windows, Win32). Una aplicacion completa: un campo de texto,
; botones (Agregar, Borrar, Guardar, Abrir) y una LISTA (LISTBOX) de tareas que se guarda y se lee
; de un archivo. Junta la ventana (28), los controles (29) y los archivos (31).
; Programa de CONSOLA: en la consola se anota cada accion.
; Ensamblar:  fasm2 main.asm main.exe    Ejecutar:  main.exe     (main.exe --prueba: demostracion sola)
format PE64 console 5.0
entry inicio
include 'win64a.inc'

ID_CAMPO   = 101
ID_AGREGAR = 102
ID_BORRAR  = 103
ID_GUARDAR = 104
ID_ABRIR   = 105
ID_LISTA   = 106
ESTILO_HIJO = WS_CHILD + WS_VISIBLE

; mensajes del LISTBOX (de WinUser.h)
LB_ADDSTRING   = 180h
LB_DELETESTRING = 182h
LB_RESETCONTENT = 184h
LB_GETCOUNT    = 18Bh
LB_GETTEXT     = 189h
LBS_NOTIFY     = 1
WS_VSCROLL     = 200000h

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  printf, t_titulo
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase
        test    eax, eax
        jz      .error
        invoke  CreateWindowExA, 0, nombre_clase, titulo, \
                WS_OVERLAPPED + WS_CAPTION + WS_SYSMENU + WS_MINIMIZEBOX + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 476, 340, 0, 0, [clase.hInstance], 0
        test    rax, rax
        jz      .error
        mov     [ventana], rax
        invoke  SetTimer, [ventana], 1, 300, 0   ; demostracion sola (en el tablero siempre es modo prueba)
.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0
        test    eax, eax
        jz      .fin
        js      .error
        invoke  IsDialogMessageA, [ventana], mensaje
        test    eax, eax
        jnz     .bucle
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje
        jmp     .bucle
.fin:
        invoke  printf, t_fin
        invoke  exit, 0
.error:
        invoke  printf, t_error
        invoke  exit, 1
        endf

proc WndProc uses rbx rsi rdi r12, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_CREATE
        je      .crear
        cmp     edx, WM_COMMAND
        je      .comando
        cmp     edx, WM_TIMER
        je      .temporizador
        cmp     edx, WM_DESTROY
        je      .destruir
.lo_demas:
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.crear:
        mov     rbx, [clase.hInstance]
        invoke  CreateWindowExA, 0, c_static, t_etiqueta, ESTILO_HIJO, \
                16, 18, 56, 20, [hwnd], 0, rbx, 0
        invoke  CreateWindowExA, WS_EX_CLIENTEDGE, c_edit, 0, ESTILO_HIJO + WS_TABSTOP + ES_AUTOHSCROLL, \
                72, 14, 250, 24, [hwnd], ID_CAMPO, rbx, 0
        mov     [campo], rax
        invoke  CreateWindowExA, 0, c_button, t_agregar, ESTILO_HIJO + WS_TABSTOP + BS_DEFPUSHBUTTON, \
                332, 13, 110, 26, [hwnd], ID_AGREGAR, rbx, 0
        invoke  CreateWindowExA, 0, c_button, t_borrar, ESTILO_HIJO + WS_TABSTOP, \
                16, 48, 100, 26, [hwnd], ID_BORRAR, rbx, 0
        invoke  CreateWindowExA, 0, c_button, t_guardar, ESTILO_HIJO + WS_TABSTOP, \
                124, 48, 100, 26, [hwnd], ID_GUARDAR, rbx, 0
        invoke  CreateWindowExA, 0, c_button, t_abrir, ESTILO_HIJO + WS_TABSTOP, \
                232, 48, 100, 26, [hwnd], ID_ABRIR, rbx, 0
        invoke  CreateWindowExA, WS_EX_CLIENTEDGE, c_listbox, 0, \
                ESTILO_HIJO + WS_TABSTOP + WS_VSCROLL + LBS_NOTIFY, \
                16, 86, 426, 196, [hwnd], ID_LISTA, rbx, 0
        mov     [lista], rax
        ; la letra linda en todos los controles
        invoke  GetStockObject, DEFAULT_GUI_FONT
        mov     rbx, rax
        invoke  EnumChildWindows, [hwnd], poner_fuente, rbx
        invoke  SetFocus, [campo]
        xor     eax, eax
        ret

.comando:
        movzx   esi, word [wparam]      ; ID del control
        movzx   edi, word [wparam + 2]  ; codigo de aviso
        cmp     esi, ID_AGREGAR
        je      .agregar
        cmp     esi, ID_BORRAR
        je      .borrar
        cmp     esi, ID_GUARDAR
        je      .guardar
        cmp     esi, ID_ABRIR
        je      .abrir
        jmp     .listo
.agregar:
        cmp     edi, BN_CLICKED
        jne     .listo
        invoke  GetWindowTextA, [campo], texto, LARGO_TAREA
        test    eax, eax
        jz      .vacio
        invoke  SendMessageA, [lista], LB_ADDSTRING, 0, texto
        invoke  printf, f_agregue, texto
        invoke  SetWindowTextA, [campo], t_nada    ; limpiar el campo
        jmp     .listo
.vacio: invoke  printf, t_campo_vacio
        jmp     .listo
.borrar:
        cmp     edi, BN_CLICKED
        jne     .listo
        invoke  SendMessageA, [lista], LB_GETCOUNT, 0, 0
        test    eax, eax
        jz      .sin_tareas
        dec     eax
        invoke  SendMessageA, [lista], LB_DELETESTRING, rax, 0
        invoke  printf, t_borre
        jmp     .listo
.sin_tareas:
        invoke  printf, t_sin_tareas
        jmp     .listo
.guardar:
        cmp     edi, BN_CLICKED
        jne     .listo
        fastcall accion_guardar
        jmp     .listo
.abrir:
        cmp     edi, BN_CLICKED
        jne     .listo
        fastcall accion_abrir
.listo:
        xor     eax, eax
        ret

.temporizador:
        ; modo prueba: agrego dos tareas, guardo, borro una y abro, apretando los botones solo
        invoke  KillTimer, [hwnd], 1
        invoke  printf, t_modo_prueba
        invoke  SetWindowTextA, [campo], t_tarea1
        invoke  SendMessageA, [agregar_btn], BM_CLICK, 0, 0
        invoke  SetWindowTextA, [campo], t_tarea2
        invoke  SendMessageA, [agregar_btn], BM_CLICK, 0, 0
        invoke  SendMessageA, [guardar_btn], BM_CLICK, 0, 0
        invoke  SendMessageA, [borrar_btn], BM_CLICK, 0, 0
        invoke  SendMessageA, [abrir_btn], BM_CLICK, 0, 0
        invoke  remove, t_archivo       ; limpiar el archivo de prueba
        invoke  PostMessageA, [hwnd], WM_CLOSE, 0, 0
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

; accion_guardar: escribe las tareas del LISTBOX en panel_nova.txt (31)
proc accion_guardar uses rbx r12 r13
        invoke  fopen, t_archivo, t_modo_w
        test    rax, rax
        jz      .falla
        mov     rbx, rax                ; RBX = el archivo
        invoke  SendMessageA, [lista], LB_GETCOUNT, 0, 0
        mov     r13d, eax               ; R13 = cuantas
        xor     r12d, r12d              ; R12 = indice
.linea: cmp     r12d, r13d
        jae     .cerrar
        invoke  SendMessageA, [lista], LB_GETTEXT, r12, texto
        invoke  fputs, texto, rbx
        invoke  fputs, t_salto, rbx
        inc     r12d
        jmp     .linea
.cerrar:
        invoke  fclose, rbx
        invoke  printf, f_guarde, r13d
        ret
.falla: invoke  printf, t_falla_guardar
        ret
endp

; accion_abrir: vacia el LISTBOX y lo llena con las lineas de panel_nova.txt
proc accion_abrir uses rbx r12
        invoke  fopen, t_archivo, t_modo_r
        test    rax, rax
        jz      .falla
        mov     rbx, rax
        invoke  SendMessageA, [lista], LB_RESETCONTENT, 0, 0
        xor     r12d, r12d              ; R12 = cuantas van
.linea: invoke  fgets, texto, LARGO_TAREA, rbx
        test    rax, rax
        jz      .cerrar
        invoke  strcspn, texto, t_salto ; sacar el salto de linea
        lea     rdx, [texto]
        mov     byte [rdx + rax], 0
        invoke  SendMessageA, [lista], LB_ADDSTRING, 0, texto
        inc     r12d
        jmp     .linea
.cerrar:
        invoke  fclose, rbx
        invoke  printf, f_abri, r12d
        ret
.falla: invoke  printf, t_falla_abrir
        ret
endp

; poner_fuente(hijo, fuente): EnumChildWindows la llama por cada control. Guarda las manijas de los
; botones (para el modo prueba) y les pone la letra. Devuelve TRUE para seguir.
proc poner_fuente uses rbx, hijo, fuente
        mov     [hijo], rcx
        mov     [fuente], rdx
        invoke  GetDlgCtrlID, [hijo]    ; el ID de este control
        cmp     eax, ID_AGREGAR
        jne     @f
        mov     rax, [hijo]
        mov     [agregar_btn], rax
@@:     invoke  GetDlgCtrlID, [hijo]
        cmp     eax, ID_BORRAR
        jne     @f
        mov     rax, [hijo]
        mov     [borrar_btn], rax
@@:     invoke  GetDlgCtrlID, [hijo]
        cmp     eax, ID_GUARDAR
        jne     @f
        mov     rax, [hijo]
        mov     [guardar_btn], rax
@@:     invoke  GetDlgCtrlID, [hijo]
        cmp     eax, ID_ABRIR
        jne     @f
        mov     rax, [hijo]
        mov     [abrir_btn], rax
@@:     invoke  SendMessageA, [hijo], WM_SETFONT, [fuente], 1
        mov     eax, 1                  ; TRUE: seguir con el proximo hijo
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_BTNFACE + 1, 0, nombre_clase, 0
mensaje         MSG
ventana         dq 0
campo           dq 0
lista           dq 0
agregar_btn     dq 0
borrar_btn      dq 0
guardar_btn     dq 0
abrir_btn       dq 0
LARGO_TAREA     = 48
texto           rb LARGO_TAREA
nombre_clase    db 'NovaPanel', 0
titulo          db 'Panel de Nova', 0
c_static        db 'STATIC', 0
c_edit          db 'EDIT', 0
c_button        db 'BUTTON', 0
c_listbox       db 'LISTBOX', 0
t_etiqueta      db 'Tarea:', 0
t_agregar       db 'Agregar', 0
t_borrar        db 'Borrar', 0
t_guardar       db 'Guardar', 0
t_abrir         db 'Abrir', 0
t_nada          db 0
t_archivo       db 'panel_nova.txt', 0
t_modo_w        db 'w', 0
t_modo_r        db 'r', 0
t_salto         db 10, 0
t_prueba        db '--prueba', 0
t_tarea1        db 'Comprar circuitos', 0
t_tarea2        db 'Soldar la placa', 0
t_titulo        db '== El Panel de Nova (Win32) ==', 10, 0
t_modo_prueba   db '(modo prueba: agrego dos tareas, guardo, borro una y abro)', 10, 0
f_agregue       db 'Agregada: "%s"', 10, 0
t_campo_vacio   db 'El campo esta vacio', 10, 0
t_borre         db 'Borrada la ultima tarea', 10, 0
t_sin_tareas    db 'No hay tareas para borrar', 10, 0
f_guarde        db 'Guardadas %d tareas en panel_nova.txt', 10, 0
f_abri          db 'Abiertas %d tareas desde panel_nova.txt', 10, 0
t_falla_guardar db 'No pude guardar el archivo', 10, 0
t_falla_abrir   db 'No pude abrir el archivo', 10, 0
t_fin           db 'Fin', 10, 0
t_error         db 'Algo fallo al crear la ventana', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32,   'USER32.DLL', \
        gdi32,    'GDI32.DLL', \
        msvcrt,   'MSVCRT.DLL'
import  kernel32, GetModuleHandleA, 'GetModuleHandleA', GetCommandLineA, 'GetCommandLineA'
import  user32,   RegisterClassExA, 'RegisterClassExA', CreateWindowExA, 'CreateWindowExA', \
                  GetMessageA, 'GetMessageA', TranslateMessage, 'TranslateMessage', \
                  DispatchMessageA, 'DispatchMessageA', DefWindowProcA, 'DefWindowProcA', \
                  IsDialogMessageA, 'IsDialogMessageA', PostQuitMessage, 'PostQuitMessage', \
                  LoadCursorA, 'LoadCursorA', SetTimer, 'SetTimer', KillTimer, 'KillTimer', \
                  PostMessageA, 'PostMessageA', SendMessageA, 'SendMessageA', SetFocus, 'SetFocus', \
                  GetWindowTextA, 'GetWindowTextA', SetWindowTextA, 'SetWindowTextA', \
                  EnumChildWindows, 'EnumChildWindows', GetDlgCtrlID, 'GetDlgCtrlID'
import  gdi32,    GetStockObject, 'GetStockObject'
import  msvcrt,   printf, 'printf', strstr, 'strstr', strcspn, 'strcspn', \
                  fopen, 'fopen', fputs, 'fputs', fgets, 'fgets', fclose, 'fclose', remove, 'remove', exit, 'exit'
```

#### Al superarla
—Una línea —dice Nova—. Sin la manija del `LISTBOX`, mandaba mensajes a la nada. Con ella, la lista se llena sola. El control hace el trabajo; yo solo le hablo.

#### Imagen
- Supernova le entrega una llave (la manija) a un casillero-lista de Windows; el casillero se abre y adentro se ven las tareas en fila.

### Micro-misión R03-N16-P2 · La letra a todos de una (EnumChildWindows)

```meta
lugar: El Panel de Nova (orilla de Windows)
personajes: Supernova, Gheco
criatura: skeleton
carta: EnumChildWindows | que el sistema llame a una funcion nuestra por cada control hijo
recompensa: xp 20, oro 20
```

#### Escena
Los siete controles salen con una letra fea, de otra época. —Les pongo la letra buena —dice Nova—. ¿A los siete, uno por uno? —pregunta Gheco. —A los siete **de una** —dice Nova—, y de paso me guardo las manijas de los botones.

#### Gheco sugiere
Para ponerle la fuente a cada control habría que mandar `WM_SETFONT` siete veces. Hay algo mejor: **`EnumChildWindows(ventana, callback, dato)`** recorre **todos los controles hijos** de una ventana y llama a una **función nuestra** por cada uno.

Esa función (`poner_fuente`) recibe cada hijo y hace dos cosas: le pone la letra (`WM_SETFONT`) y, con **`GetDlgCtrlID`** (que devuelve el ID del control), se **guarda las manijas de los botones** (`agregar_btn`, `borrar_btn`…). El modo prueba las necesita para «apretarlos» con `SendMessage(BM_CLICK)`.

Si a `EnumChildWindows` le pasás una ventana que no existe, no recorre nada: las manijas quedan en cero y la demostración no puede apretar ningún botón.

Palabras nuevas: `EnumChildWindows` es un *callback* al revés — vos le das una función y el sistema la llama por cada hijo. `GetDlgCtrlID(control)` devuelve el número de ID con el que se creó ese control.

#### Desafío
A `EnumChildWindows` hay que pasarle **la ventana del Panel** (`[hwnd]`) como primer dato, para que recorra sus controles. El código inicial le pasa `0`.

#### Pasos
1. Ejecutá: la demostración no agrega nada («Guardadas 0»): sin recorrer los hijos, no guardó las manijas de los botones.
2. Buscá `invoke  EnumChildWindows, 0, poner_fuente, rbx`.
3. Cambiá el `0` por `[hwnd]`: la ventana cuyos controles hay que recorrer.
4. Ejecutá: ahora les pone la letra a todos y guarda las manijas; la demostración agrega las dos tareas.

#### Archivo
main.asm

#### Código inicial
```asm
; 35 - Proyecto: el Panel de Nova (Windows, Win32). Una aplicacion completa: un campo de texto,
; botones (Agregar, Borrar, Guardar, Abrir) y una LISTA (LISTBOX) de tareas que se guarda y se lee
; de un archivo. Junta la ventana (28), los controles (29) y los archivos (31).
; Programa de CONSOLA: en la consola se anota cada accion.
; Ensamblar:  fasm2 main.asm main.exe    Ejecutar:  main.exe     (main.exe --prueba: demostracion sola)
format PE64 console 5.0
entry inicio
include 'win64a.inc'

ID_CAMPO   = 101
ID_AGREGAR = 102
ID_BORRAR  = 103
ID_GUARDAR = 104
ID_ABRIR   = 105
ID_LISTA   = 106
ESTILO_HIJO = WS_CHILD + WS_VISIBLE

; mensajes del LISTBOX (de WinUser.h)
LB_ADDSTRING   = 180h
LB_DELETESTRING = 182h
LB_RESETCONTENT = 184h
LB_GETCOUNT    = 18Bh
LB_GETTEXT     = 189h
LBS_NOTIFY     = 1
WS_VSCROLL     = 200000h

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  printf, t_titulo
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase
        test    eax, eax
        jz      .error
        invoke  CreateWindowExA, 0, nombre_clase, titulo, \
                WS_OVERLAPPED + WS_CAPTION + WS_SYSMENU + WS_MINIMIZEBOX + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 476, 340, 0, 0, [clase.hInstance], 0
        test    rax, rax
        jz      .error
        mov     [ventana], rax
        invoke  SetTimer, [ventana], 1, 300, 0   ; demostracion sola (en el tablero siempre es modo prueba)
.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0
        test    eax, eax
        jz      .fin
        js      .error
        invoke  IsDialogMessageA, [ventana], mensaje
        test    eax, eax
        jnz     .bucle
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje
        jmp     .bucle
.fin:
        invoke  printf, t_fin
        invoke  exit, 0
.error:
        invoke  printf, t_error
        invoke  exit, 1
        endf

proc WndProc uses rbx rsi rdi r12, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_CREATE
        je      .crear
        cmp     edx, WM_COMMAND
        je      .comando
        cmp     edx, WM_TIMER
        je      .temporizador
        cmp     edx, WM_DESTROY
        je      .destruir
.lo_demas:
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.crear:
        mov     rbx, [clase.hInstance]
        invoke  CreateWindowExA, 0, c_static, t_etiqueta, ESTILO_HIJO, \
                16, 18, 56, 20, [hwnd], 0, rbx, 0
        invoke  CreateWindowExA, WS_EX_CLIENTEDGE, c_edit, 0, ESTILO_HIJO + WS_TABSTOP + ES_AUTOHSCROLL, \
                72, 14, 250, 24, [hwnd], ID_CAMPO, rbx, 0
        mov     [campo], rax
        invoke  CreateWindowExA, 0, c_button, t_agregar, ESTILO_HIJO + WS_TABSTOP + BS_DEFPUSHBUTTON, \
                332, 13, 110, 26, [hwnd], ID_AGREGAR, rbx, 0
        invoke  CreateWindowExA, 0, c_button, t_borrar, ESTILO_HIJO + WS_TABSTOP, \
                16, 48, 100, 26, [hwnd], ID_BORRAR, rbx, 0
        invoke  CreateWindowExA, 0, c_button, t_guardar, ESTILO_HIJO + WS_TABSTOP, \
                124, 48, 100, 26, [hwnd], ID_GUARDAR, rbx, 0
        invoke  CreateWindowExA, 0, c_button, t_abrir, ESTILO_HIJO + WS_TABSTOP, \
                232, 48, 100, 26, [hwnd], ID_ABRIR, rbx, 0
        invoke  CreateWindowExA, WS_EX_CLIENTEDGE, c_listbox, 0, \
                ESTILO_HIJO + WS_TABSTOP + WS_VSCROLL + LBS_NOTIFY, \
                16, 86, 426, 196, [hwnd], ID_LISTA, rbx, 0
        mov     [lista], rax
        ; la letra linda en todos los controles
        invoke  GetStockObject, DEFAULT_GUI_FONT
        mov     rbx, rax
        invoke  EnumChildWindows, 0, poner_fuente, rbx     ; MAL: 0 no es la ventana del Panel
        invoke  SetFocus, [campo]
        xor     eax, eax
        ret

.comando:
        movzx   esi, word [wparam]      ; ID del control
        movzx   edi, word [wparam + 2]  ; codigo de aviso
        cmp     esi, ID_AGREGAR
        je      .agregar
        cmp     esi, ID_BORRAR
        je      .borrar
        cmp     esi, ID_GUARDAR
        je      .guardar
        cmp     esi, ID_ABRIR
        je      .abrir
        jmp     .listo
.agregar:
        cmp     edi, BN_CLICKED
        jne     .listo
        invoke  GetWindowTextA, [campo], texto, LARGO_TAREA
        test    eax, eax
        jz      .vacio
        invoke  SendMessageA, [lista], LB_ADDSTRING, 0, texto
        invoke  printf, f_agregue, texto
        invoke  SetWindowTextA, [campo], t_nada    ; limpiar el campo
        jmp     .listo
.vacio: invoke  printf, t_campo_vacio
        jmp     .listo
.borrar:
        cmp     edi, BN_CLICKED
        jne     .listo
        invoke  SendMessageA, [lista], LB_GETCOUNT, 0, 0
        test    eax, eax
        jz      .sin_tareas
        dec     eax
        invoke  SendMessageA, [lista], LB_DELETESTRING, rax, 0
        invoke  printf, t_borre
        jmp     .listo
.sin_tareas:
        invoke  printf, t_sin_tareas
        jmp     .listo
.guardar:
        cmp     edi, BN_CLICKED
        jne     .listo
        fastcall accion_guardar
        jmp     .listo
.abrir:
        cmp     edi, BN_CLICKED
        jne     .listo
        fastcall accion_abrir
.listo:
        xor     eax, eax
        ret

.temporizador:
        ; modo prueba: agrego dos tareas, guardo, borro una y abro, apretando los botones solo
        invoke  KillTimer, [hwnd], 1
        invoke  printf, t_modo_prueba
        invoke  SetWindowTextA, [campo], t_tarea1
        invoke  SendMessageA, [agregar_btn], BM_CLICK, 0, 0
        invoke  SetWindowTextA, [campo], t_tarea2
        invoke  SendMessageA, [agregar_btn], BM_CLICK, 0, 0
        invoke  SendMessageA, [guardar_btn], BM_CLICK, 0, 0
        invoke  SendMessageA, [borrar_btn], BM_CLICK, 0, 0
        invoke  SendMessageA, [abrir_btn], BM_CLICK, 0, 0
        invoke  remove, t_archivo       ; limpiar el archivo de prueba
        invoke  PostMessageA, [hwnd], WM_CLOSE, 0, 0
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

; accion_guardar: escribe las tareas del LISTBOX en panel_nova.txt (31)
proc accion_guardar uses rbx r12 r13
        invoke  fopen, t_archivo, t_modo_w
        test    rax, rax
        jz      .falla
        mov     rbx, rax                ; RBX = el archivo
        invoke  SendMessageA, [lista], LB_GETCOUNT, 0, 0
        mov     r13d, eax               ; R13 = cuantas
        xor     r12d, r12d              ; R12 = indice
.linea: cmp     r12d, r13d
        jae     .cerrar
        invoke  SendMessageA, [lista], LB_GETTEXT, r12, texto
        invoke  fputs, texto, rbx
        invoke  fputs, t_salto, rbx
        inc     r12d
        jmp     .linea
.cerrar:
        invoke  fclose, rbx
        invoke  printf, f_guarde, r13d
        ret
.falla: invoke  printf, t_falla_guardar
        ret
endp

; accion_abrir: vacia el LISTBOX y lo llena con las lineas de panel_nova.txt
proc accion_abrir uses rbx r12
        invoke  fopen, t_archivo, t_modo_r
        test    rax, rax
        jz      .falla
        mov     rbx, rax
        invoke  SendMessageA, [lista], LB_RESETCONTENT, 0, 0
        xor     r12d, r12d              ; R12 = cuantas van
.linea: invoke  fgets, texto, LARGO_TAREA, rbx
        test    rax, rax
        jz      .cerrar
        invoke  strcspn, texto, t_salto ; sacar el salto de linea
        lea     rdx, [texto]
        mov     byte [rdx + rax], 0
        invoke  SendMessageA, [lista], LB_ADDSTRING, 0, texto
        inc     r12d
        jmp     .linea
.cerrar:
        invoke  fclose, rbx
        invoke  printf, f_abri, r12d
        ret
.falla: invoke  printf, t_falla_abrir
        ret
endp

; poner_fuente(hijo, fuente): EnumChildWindows la llama por cada control. Guarda las manijas de los
; botones (para el modo prueba) y les pone la letra. Devuelve TRUE para seguir.
proc poner_fuente uses rbx, hijo, fuente
        mov     [hijo], rcx
        mov     [fuente], rdx
        invoke  GetDlgCtrlID, [hijo]    ; el ID de este control
        cmp     eax, ID_AGREGAR
        jne     @f
        mov     rax, [hijo]
        mov     [agregar_btn], rax
@@:     invoke  GetDlgCtrlID, [hijo]
        cmp     eax, ID_BORRAR
        jne     @f
        mov     rax, [hijo]
        mov     [borrar_btn], rax
@@:     invoke  GetDlgCtrlID, [hijo]
        cmp     eax, ID_GUARDAR
        jne     @f
        mov     rax, [hijo]
        mov     [guardar_btn], rax
@@:     invoke  GetDlgCtrlID, [hijo]
        cmp     eax, ID_ABRIR
        jne     @f
        mov     rax, [hijo]
        mov     [abrir_btn], rax
@@:     invoke  SendMessageA, [hijo], WM_SETFONT, [fuente], 1
        mov     eax, 1                  ; TRUE: seguir con el proximo hijo
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_BTNFACE + 1, 0, nombre_clase, 0
mensaje         MSG
ventana         dq 0
campo           dq 0
lista           dq 0
agregar_btn     dq 0
borrar_btn      dq 0
guardar_btn     dq 0
abrir_btn       dq 0
LARGO_TAREA     = 48
texto           rb LARGO_TAREA
nombre_clase    db 'NovaPanel', 0
titulo          db 'Panel de Nova', 0
c_static        db 'STATIC', 0
c_edit          db 'EDIT', 0
c_button        db 'BUTTON', 0
c_listbox       db 'LISTBOX', 0
t_etiqueta      db 'Tarea:', 0
t_agregar       db 'Agregar', 0
t_borrar        db 'Borrar', 0
t_guardar       db 'Guardar', 0
t_abrir         db 'Abrir', 0
t_nada          db 0
t_archivo       db 'panel_nova.txt', 0
t_modo_w        db 'w', 0
t_modo_r        db 'r', 0
t_salto         db 10, 0
t_prueba        db '--prueba', 0
t_tarea1        db 'Comprar circuitos', 0
t_tarea2        db 'Soldar la placa', 0
t_titulo        db '== El Panel de Nova (Win32) ==', 10, 0
t_modo_prueba   db '(modo prueba: agrego dos tareas, guardo, borro una y abro)', 10, 0
f_agregue       db 'Agregada: "%s"', 10, 0
t_campo_vacio   db 'El campo esta vacio', 10, 0
t_borre         db 'Borrada la ultima tarea', 10, 0
t_sin_tareas    db 'No hay tareas para borrar', 10, 0
f_guarde        db 'Guardadas %d tareas en panel_nova.txt', 10, 0
f_abri          db 'Abiertas %d tareas desde panel_nova.txt', 10, 0
t_falla_guardar db 'No pude guardar el archivo', 10, 0
t_falla_abrir   db 'No pude abrir el archivo', 10, 0
t_fin           db 'Fin', 10, 0
t_error         db 'Algo fallo al crear la ventana', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32,   'USER32.DLL', \
        gdi32,    'GDI32.DLL', \
        msvcrt,   'MSVCRT.DLL'
import  kernel32, GetModuleHandleA, 'GetModuleHandleA', GetCommandLineA, 'GetCommandLineA'
import  user32,   RegisterClassExA, 'RegisterClassExA', CreateWindowExA, 'CreateWindowExA', \
                  GetMessageA, 'GetMessageA', TranslateMessage, 'TranslateMessage', \
                  DispatchMessageA, 'DispatchMessageA', DefWindowProcA, 'DefWindowProcA', \
                  IsDialogMessageA, 'IsDialogMessageA', PostQuitMessage, 'PostQuitMessage', \
                  LoadCursorA, 'LoadCursorA', SetTimer, 'SetTimer', KillTimer, 'KillTimer', \
                  PostMessageA, 'PostMessageA', SendMessageA, 'SendMessageA', SetFocus, 'SetFocus', \
                  GetWindowTextA, 'GetWindowTextA', SetWindowTextA, 'SetWindowTextA', \
                  EnumChildWindows, 'EnumChildWindows', GetDlgCtrlID, 'GetDlgCtrlID'
import  gdi32,    GetStockObject, 'GetStockObject'
import  msvcrt,   printf, 'printf', strstr, 'strstr', strcspn, 'strcspn', \
                  fopen, 'fopen', fputs, 'fputs', fgets, 'fgets', fclose, 'fclose', remove, 'remove', exit, 'exit'
```

#### Salida esperada
```
== El Panel de Nova (Win32) ==
(modo prueba: agrego dos tareas, guardo, borro una y abro)
Agregada: "Comprar circuitos"
Agregada: "Soldar la placa"
Guardadas 2 tareas en panel_nova.txt
Borrada la ultima tarea
Abiertas 2 tareas desde panel_nova.txt
Fin
```

#### Solución
```asm
; 35 - Proyecto: el Panel de Nova (Windows, Win32). Una aplicacion completa: un campo de texto,
; botones (Agregar, Borrar, Guardar, Abrir) y una LISTA (LISTBOX) de tareas que se guarda y se lee
; de un archivo. Junta la ventana (28), los controles (29) y los archivos (31).
; Programa de CONSOLA: en la consola se anota cada accion.
; Ensamblar:  fasm2 main.asm main.exe    Ejecutar:  main.exe     (main.exe --prueba: demostracion sola)
format PE64 console 5.0
entry inicio
include 'win64a.inc'

ID_CAMPO   = 101
ID_AGREGAR = 102
ID_BORRAR  = 103
ID_GUARDAR = 104
ID_ABRIR   = 105
ID_LISTA   = 106
ESTILO_HIJO = WS_CHILD + WS_VISIBLE

; mensajes del LISTBOX (de WinUser.h)
LB_ADDSTRING   = 180h
LB_DELETESTRING = 182h
LB_RESETCONTENT = 184h
LB_GETCOUNT    = 18Bh
LB_GETTEXT     = 189h
LBS_NOTIFY     = 1
WS_VSCROLL     = 200000h

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  printf, t_titulo
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase
        test    eax, eax
        jz      .error
        invoke  CreateWindowExA, 0, nombre_clase, titulo, \
                WS_OVERLAPPED + WS_CAPTION + WS_SYSMENU + WS_MINIMIZEBOX + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 476, 340, 0, 0, [clase.hInstance], 0
        test    rax, rax
        jz      .error
        mov     [ventana], rax
        invoke  SetTimer, [ventana], 1, 300, 0   ; demostracion sola (en el tablero siempre es modo prueba)
.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0
        test    eax, eax
        jz      .fin
        js      .error
        invoke  IsDialogMessageA, [ventana], mensaje
        test    eax, eax
        jnz     .bucle
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje
        jmp     .bucle
.fin:
        invoke  printf, t_fin
        invoke  exit, 0
.error:
        invoke  printf, t_error
        invoke  exit, 1
        endf

proc WndProc uses rbx rsi rdi r12, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_CREATE
        je      .crear
        cmp     edx, WM_COMMAND
        je      .comando
        cmp     edx, WM_TIMER
        je      .temporizador
        cmp     edx, WM_DESTROY
        je      .destruir
.lo_demas:
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.crear:
        mov     rbx, [clase.hInstance]
        invoke  CreateWindowExA, 0, c_static, t_etiqueta, ESTILO_HIJO, \
                16, 18, 56, 20, [hwnd], 0, rbx, 0
        invoke  CreateWindowExA, WS_EX_CLIENTEDGE, c_edit, 0, ESTILO_HIJO + WS_TABSTOP + ES_AUTOHSCROLL, \
                72, 14, 250, 24, [hwnd], ID_CAMPO, rbx, 0
        mov     [campo], rax
        invoke  CreateWindowExA, 0, c_button, t_agregar, ESTILO_HIJO + WS_TABSTOP + BS_DEFPUSHBUTTON, \
                332, 13, 110, 26, [hwnd], ID_AGREGAR, rbx, 0
        invoke  CreateWindowExA, 0, c_button, t_borrar, ESTILO_HIJO + WS_TABSTOP, \
                16, 48, 100, 26, [hwnd], ID_BORRAR, rbx, 0
        invoke  CreateWindowExA, 0, c_button, t_guardar, ESTILO_HIJO + WS_TABSTOP, \
                124, 48, 100, 26, [hwnd], ID_GUARDAR, rbx, 0
        invoke  CreateWindowExA, 0, c_button, t_abrir, ESTILO_HIJO + WS_TABSTOP, \
                232, 48, 100, 26, [hwnd], ID_ABRIR, rbx, 0
        invoke  CreateWindowExA, WS_EX_CLIENTEDGE, c_listbox, 0, \
                ESTILO_HIJO + WS_TABSTOP + WS_VSCROLL + LBS_NOTIFY, \
                16, 86, 426, 196, [hwnd], ID_LISTA, rbx, 0
        mov     [lista], rax
        ; la letra linda en todos los controles
        invoke  GetStockObject, DEFAULT_GUI_FONT
        mov     rbx, rax
        invoke  EnumChildWindows, [hwnd], poner_fuente, rbx
        invoke  SetFocus, [campo]
        xor     eax, eax
        ret

.comando:
        movzx   esi, word [wparam]      ; ID del control
        movzx   edi, word [wparam + 2]  ; codigo de aviso
        cmp     esi, ID_AGREGAR
        je      .agregar
        cmp     esi, ID_BORRAR
        je      .borrar
        cmp     esi, ID_GUARDAR
        je      .guardar
        cmp     esi, ID_ABRIR
        je      .abrir
        jmp     .listo
.agregar:
        cmp     edi, BN_CLICKED
        jne     .listo
        invoke  GetWindowTextA, [campo], texto, LARGO_TAREA
        test    eax, eax
        jz      .vacio
        invoke  SendMessageA, [lista], LB_ADDSTRING, 0, texto
        invoke  printf, f_agregue, texto
        invoke  SetWindowTextA, [campo], t_nada    ; limpiar el campo
        jmp     .listo
.vacio: invoke  printf, t_campo_vacio
        jmp     .listo
.borrar:
        cmp     edi, BN_CLICKED
        jne     .listo
        invoke  SendMessageA, [lista], LB_GETCOUNT, 0, 0
        test    eax, eax
        jz      .sin_tareas
        dec     eax
        invoke  SendMessageA, [lista], LB_DELETESTRING, rax, 0
        invoke  printf, t_borre
        jmp     .listo
.sin_tareas:
        invoke  printf, t_sin_tareas
        jmp     .listo
.guardar:
        cmp     edi, BN_CLICKED
        jne     .listo
        fastcall accion_guardar
        jmp     .listo
.abrir:
        cmp     edi, BN_CLICKED
        jne     .listo
        fastcall accion_abrir
.listo:
        xor     eax, eax
        ret

.temporizador:
        ; modo prueba: agrego dos tareas, guardo, borro una y abro, apretando los botones solo
        invoke  KillTimer, [hwnd], 1
        invoke  printf, t_modo_prueba
        invoke  SetWindowTextA, [campo], t_tarea1
        invoke  SendMessageA, [agregar_btn], BM_CLICK, 0, 0
        invoke  SetWindowTextA, [campo], t_tarea2
        invoke  SendMessageA, [agregar_btn], BM_CLICK, 0, 0
        invoke  SendMessageA, [guardar_btn], BM_CLICK, 0, 0
        invoke  SendMessageA, [borrar_btn], BM_CLICK, 0, 0
        invoke  SendMessageA, [abrir_btn], BM_CLICK, 0, 0
        invoke  remove, t_archivo       ; limpiar el archivo de prueba
        invoke  PostMessageA, [hwnd], WM_CLOSE, 0, 0
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

; accion_guardar: escribe las tareas del LISTBOX en panel_nova.txt (31)
proc accion_guardar uses rbx r12 r13
        invoke  fopen, t_archivo, t_modo_w
        test    rax, rax
        jz      .falla
        mov     rbx, rax                ; RBX = el archivo
        invoke  SendMessageA, [lista], LB_GETCOUNT, 0, 0
        mov     r13d, eax               ; R13 = cuantas
        xor     r12d, r12d              ; R12 = indice
.linea: cmp     r12d, r13d
        jae     .cerrar
        invoke  SendMessageA, [lista], LB_GETTEXT, r12, texto
        invoke  fputs, texto, rbx
        invoke  fputs, t_salto, rbx
        inc     r12d
        jmp     .linea
.cerrar:
        invoke  fclose, rbx
        invoke  printf, f_guarde, r13d
        ret
.falla: invoke  printf, t_falla_guardar
        ret
endp

; accion_abrir: vacia el LISTBOX y lo llena con las lineas de panel_nova.txt
proc accion_abrir uses rbx r12
        invoke  fopen, t_archivo, t_modo_r
        test    rax, rax
        jz      .falla
        mov     rbx, rax
        invoke  SendMessageA, [lista], LB_RESETCONTENT, 0, 0
        xor     r12d, r12d              ; R12 = cuantas van
.linea: invoke  fgets, texto, LARGO_TAREA, rbx
        test    rax, rax
        jz      .cerrar
        invoke  strcspn, texto, t_salto ; sacar el salto de linea
        lea     rdx, [texto]
        mov     byte [rdx + rax], 0
        invoke  SendMessageA, [lista], LB_ADDSTRING, 0, texto
        inc     r12d
        jmp     .linea
.cerrar:
        invoke  fclose, rbx
        invoke  printf, f_abri, r12d
        ret
.falla: invoke  printf, t_falla_abrir
        ret
endp

; poner_fuente(hijo, fuente): EnumChildWindows la llama por cada control. Guarda las manijas de los
; botones (para el modo prueba) y les pone la letra. Devuelve TRUE para seguir.
proc poner_fuente uses rbx, hijo, fuente
        mov     [hijo], rcx
        mov     [fuente], rdx
        invoke  GetDlgCtrlID, [hijo]    ; el ID de este control
        cmp     eax, ID_AGREGAR
        jne     @f
        mov     rax, [hijo]
        mov     [agregar_btn], rax
@@:     invoke  GetDlgCtrlID, [hijo]
        cmp     eax, ID_BORRAR
        jne     @f
        mov     rax, [hijo]
        mov     [borrar_btn], rax
@@:     invoke  GetDlgCtrlID, [hijo]
        cmp     eax, ID_GUARDAR
        jne     @f
        mov     rax, [hijo]
        mov     [guardar_btn], rax
@@:     invoke  GetDlgCtrlID, [hijo]
        cmp     eax, ID_ABRIR
        jne     @f
        mov     rax, [hijo]
        mov     [abrir_btn], rax
@@:     invoke  SendMessageA, [hijo], WM_SETFONT, [fuente], 1
        mov     eax, 1                  ; TRUE: seguir con el proximo hijo
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_BTNFACE + 1, 0, nombre_clase, 0
mensaje         MSG
ventana         dq 0
campo           dq 0
lista           dq 0
agregar_btn     dq 0
borrar_btn      dq 0
guardar_btn     dq 0
abrir_btn       dq 0
LARGO_TAREA     = 48
texto           rb LARGO_TAREA
nombre_clase    db 'NovaPanel', 0
titulo          db 'Panel de Nova', 0
c_static        db 'STATIC', 0
c_edit          db 'EDIT', 0
c_button        db 'BUTTON', 0
c_listbox       db 'LISTBOX', 0
t_etiqueta      db 'Tarea:', 0
t_agregar       db 'Agregar', 0
t_borrar        db 'Borrar', 0
t_guardar       db 'Guardar', 0
t_abrir         db 'Abrir', 0
t_nada          db 0
t_archivo       db 'panel_nova.txt', 0
t_modo_w        db 'w', 0
t_modo_r        db 'r', 0
t_salto         db 10, 0
t_prueba        db '--prueba', 0
t_tarea1        db 'Comprar circuitos', 0
t_tarea2        db 'Soldar la placa', 0
t_titulo        db '== El Panel de Nova (Win32) ==', 10, 0
t_modo_prueba   db '(modo prueba: agrego dos tareas, guardo, borro una y abro)', 10, 0
f_agregue       db 'Agregada: "%s"', 10, 0
t_campo_vacio   db 'El campo esta vacio', 10, 0
t_borre         db 'Borrada la ultima tarea', 10, 0
t_sin_tareas    db 'No hay tareas para borrar', 10, 0
f_guarde        db 'Guardadas %d tareas en panel_nova.txt', 10, 0
f_abri          db 'Abiertas %d tareas desde panel_nova.txt', 10, 0
t_falla_guardar db 'No pude guardar el archivo', 10, 0
t_falla_abrir   db 'No pude abrir el archivo', 10, 0
t_fin           db 'Fin', 10, 0
t_error         db 'Algo fallo al crear la ventana', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32,   'USER32.DLL', \
        gdi32,    'GDI32.DLL', \
        msvcrt,   'MSVCRT.DLL'
import  kernel32, GetModuleHandleA, 'GetModuleHandleA', GetCommandLineA, 'GetCommandLineA'
import  user32,   RegisterClassExA, 'RegisterClassExA', CreateWindowExA, 'CreateWindowExA', \
                  GetMessageA, 'GetMessageA', TranslateMessage, 'TranslateMessage', \
                  DispatchMessageA, 'DispatchMessageA', DefWindowProcA, 'DefWindowProcA', \
                  IsDialogMessageA, 'IsDialogMessageA', PostQuitMessage, 'PostQuitMessage', \
                  LoadCursorA, 'LoadCursorA', SetTimer, 'SetTimer', KillTimer, 'KillTimer', \
                  PostMessageA, 'PostMessageA', SendMessageA, 'SendMessageA', SetFocus, 'SetFocus', \
                  GetWindowTextA, 'GetWindowTextA', SetWindowTextA, 'SetWindowTextA', \
                  EnumChildWindows, 'EnumChildWindows', GetDlgCtrlID, 'GetDlgCtrlID'
import  gdi32,    GetStockObject, 'GetStockObject'
import  msvcrt,   printf, 'printf', strstr, 'strstr', strcspn, 'strcspn', \
                  fopen, 'fopen', fputs, 'fputs', fgets, 'fgets', fclose, 'fclose', remove, 'remove', exit, 'exit'
```

#### Al superarla
—Una función, siete controles —dice Nova—. El sistema la llamó por cada uno. Así le puse la letra a todos y me quedé con las manijas de los botones, sin repetir siete veces lo mismo.

#### Imagen
- Supernova toca un control y una ola de luz recorre a los otros seis, todos cambiando a la misma tipografía; de cuatro de ellos (los botones) sale un hilo hacia la mano de Nova.

### Micro-misión R03-N16-P3 · Guardar en el disco (el Panel y el archivo son cosas distintas)

```meta
lugar: El Panel de Nova (orilla de Windows)
personajes: Supernova, Sinapsis
criatura: skeleton
carta: fopen "w" | abrir un archivo para ESCRIBIR (crea o vacia); "r" solo lee
recompensa: xp 20, oro 20
```

#### Escena
—Cierro el Panel y pierdo todo —dice Nova—. —Por eso se **guarda** —dice Sinapsis—. La lista vive en la memoria; el archivo, en el disco. Son dos cosas distintas: por eso hay un botón Guardar y otro Abrir.

#### Gheco sugiere
La prueba de que el archivo sirve: el modo prueba agrega **dos** tareas, **guarda**, **borra** una (queda una en la lista) y **abre** — que vuelve a leer el archivo (que tenía dos) y recupera **las dos**. El Panel y el disco son cosas distintas.

**Guardar** recorre el `LISTBOX` (`LB_GETCOUNT` + `LB_GETTEXT`) y escribe cada tarea en `panel_nova.txt`, una por línea. Para eso abre el archivo con `fopen(nombre, "w")`: **`"w"`** crea el archivo (o lo vacía si existía) para **escribir**. **Abrir** hace lo inverso: `fopen(nombre, "r")` para **leer**, vacía la lista (`LB_RESETCONTENT`) y la llena con las líneas (`fgets`).

Si abrís para guardar con `"r"` (solo lectura) y el archivo todavía no existe, `fopen` devuelve 0 y no se guarda nada.

Palabras nuevas: `fopen(nombre, modo)` abre un archivo; el modo `"w"` es para **escribir** (crea o vacía) y `"r"` para **leer**. Son las de C de siempre (las viste en procesos).

#### Desafío
Para **guardar**, el archivo se abre con el modo **`"w"`** (escribir). El código inicial usa `"r"` (leer), así que no crea el archivo y no guarda nada.

#### Pasos
1. Ejecutá: «no se pudo guardar» — abrió para leer un archivo que todavía no existe.
2. Buscá, en `accion_guardar`, `invoke  fopen, t_archivo, t_modo_r`.
3. Cambiá `t_modo_r` por `t_modo_w`: abrir para **escribir**.
4. Ejecutá: ahora guarda las dos tareas y «Abrir» las recupera.

#### Archivo
main.asm

#### Código inicial
```asm
; 35 - Proyecto: el Panel de Nova (Windows, Win32). Una aplicacion completa: un campo de texto,
; botones (Agregar, Borrar, Guardar, Abrir) y una LISTA (LISTBOX) de tareas que se guarda y se lee
; de un archivo. Junta la ventana (28), los controles (29) y los archivos (31).
; Programa de CONSOLA: en la consola se anota cada accion.
; Ensamblar:  fasm2 main.asm main.exe    Ejecutar:  main.exe     (main.exe --prueba: demostracion sola)
format PE64 console 5.0
entry inicio
include 'win64a.inc'

ID_CAMPO   = 101
ID_AGREGAR = 102
ID_BORRAR  = 103
ID_GUARDAR = 104
ID_ABRIR   = 105
ID_LISTA   = 106
ESTILO_HIJO = WS_CHILD + WS_VISIBLE

; mensajes del LISTBOX (de WinUser.h)
LB_ADDSTRING   = 180h
LB_DELETESTRING = 182h
LB_RESETCONTENT = 184h
LB_GETCOUNT    = 18Bh
LB_GETTEXT     = 189h
LBS_NOTIFY     = 1
WS_VSCROLL     = 200000h

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  printf, t_titulo
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase
        test    eax, eax
        jz      .error
        invoke  CreateWindowExA, 0, nombre_clase, titulo, \
                WS_OVERLAPPED + WS_CAPTION + WS_SYSMENU + WS_MINIMIZEBOX + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 476, 340, 0, 0, [clase.hInstance], 0
        test    rax, rax
        jz      .error
        mov     [ventana], rax
        invoke  SetTimer, [ventana], 1, 300, 0   ; demostracion sola (en el tablero siempre es modo prueba)
.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0
        test    eax, eax
        jz      .fin
        js      .error
        invoke  IsDialogMessageA, [ventana], mensaje
        test    eax, eax
        jnz     .bucle
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje
        jmp     .bucle
.fin:
        invoke  printf, t_fin
        invoke  exit, 0
.error:
        invoke  printf, t_error
        invoke  exit, 1
        endf

proc WndProc uses rbx rsi rdi r12, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_CREATE
        je      .crear
        cmp     edx, WM_COMMAND
        je      .comando
        cmp     edx, WM_TIMER
        je      .temporizador
        cmp     edx, WM_DESTROY
        je      .destruir
.lo_demas:
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.crear:
        mov     rbx, [clase.hInstance]
        invoke  CreateWindowExA, 0, c_static, t_etiqueta, ESTILO_HIJO, \
                16, 18, 56, 20, [hwnd], 0, rbx, 0
        invoke  CreateWindowExA, WS_EX_CLIENTEDGE, c_edit, 0, ESTILO_HIJO + WS_TABSTOP + ES_AUTOHSCROLL, \
                72, 14, 250, 24, [hwnd], ID_CAMPO, rbx, 0
        mov     [campo], rax
        invoke  CreateWindowExA, 0, c_button, t_agregar, ESTILO_HIJO + WS_TABSTOP + BS_DEFPUSHBUTTON, \
                332, 13, 110, 26, [hwnd], ID_AGREGAR, rbx, 0
        invoke  CreateWindowExA, 0, c_button, t_borrar, ESTILO_HIJO + WS_TABSTOP, \
                16, 48, 100, 26, [hwnd], ID_BORRAR, rbx, 0
        invoke  CreateWindowExA, 0, c_button, t_guardar, ESTILO_HIJO + WS_TABSTOP, \
                124, 48, 100, 26, [hwnd], ID_GUARDAR, rbx, 0
        invoke  CreateWindowExA, 0, c_button, t_abrir, ESTILO_HIJO + WS_TABSTOP, \
                232, 48, 100, 26, [hwnd], ID_ABRIR, rbx, 0
        invoke  CreateWindowExA, WS_EX_CLIENTEDGE, c_listbox, 0, \
                ESTILO_HIJO + WS_TABSTOP + WS_VSCROLL + LBS_NOTIFY, \
                16, 86, 426, 196, [hwnd], ID_LISTA, rbx, 0
        mov     [lista], rax
        ; la letra linda en todos los controles
        invoke  GetStockObject, DEFAULT_GUI_FONT
        mov     rbx, rax
        invoke  EnumChildWindows, [hwnd], poner_fuente, rbx
        invoke  SetFocus, [campo]
        xor     eax, eax
        ret

.comando:
        movzx   esi, word [wparam]      ; ID del control
        movzx   edi, word [wparam + 2]  ; codigo de aviso
        cmp     esi, ID_AGREGAR
        je      .agregar
        cmp     esi, ID_BORRAR
        je      .borrar
        cmp     esi, ID_GUARDAR
        je      .guardar
        cmp     esi, ID_ABRIR
        je      .abrir
        jmp     .listo
.agregar:
        cmp     edi, BN_CLICKED
        jne     .listo
        invoke  GetWindowTextA, [campo], texto, LARGO_TAREA
        test    eax, eax
        jz      .vacio
        invoke  SendMessageA, [lista], LB_ADDSTRING, 0, texto
        invoke  printf, f_agregue, texto
        invoke  SetWindowTextA, [campo], t_nada    ; limpiar el campo
        jmp     .listo
.vacio: invoke  printf, t_campo_vacio
        jmp     .listo
.borrar:
        cmp     edi, BN_CLICKED
        jne     .listo
        invoke  SendMessageA, [lista], LB_GETCOUNT, 0, 0
        test    eax, eax
        jz      .sin_tareas
        dec     eax
        invoke  SendMessageA, [lista], LB_DELETESTRING, rax, 0
        invoke  printf, t_borre
        jmp     .listo
.sin_tareas:
        invoke  printf, t_sin_tareas
        jmp     .listo
.guardar:
        cmp     edi, BN_CLICKED
        jne     .listo
        fastcall accion_guardar
        jmp     .listo
.abrir:
        cmp     edi, BN_CLICKED
        jne     .listo
        fastcall accion_abrir
.listo:
        xor     eax, eax
        ret

.temporizador:
        ; modo prueba: agrego dos tareas, guardo, borro una y abro, apretando los botones solo
        invoke  KillTimer, [hwnd], 1
        invoke  printf, t_modo_prueba
        invoke  SetWindowTextA, [campo], t_tarea1
        invoke  SendMessageA, [agregar_btn], BM_CLICK, 0, 0
        invoke  SetWindowTextA, [campo], t_tarea2
        invoke  SendMessageA, [agregar_btn], BM_CLICK, 0, 0
        invoke  SendMessageA, [guardar_btn], BM_CLICK, 0, 0
        invoke  SendMessageA, [borrar_btn], BM_CLICK, 0, 0
        invoke  SendMessageA, [abrir_btn], BM_CLICK, 0, 0
        invoke  remove, t_archivo       ; limpiar el archivo de prueba
        invoke  PostMessageA, [hwnd], WM_CLOSE, 0, 0
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

; accion_guardar: escribe las tareas del LISTBOX en panel_nova.txt (31)
proc accion_guardar uses rbx r12 r13
        invoke  fopen, t_archivo, t_modo_r      ; MAL: "r" solo lee, no crea el archivo
        test    rax, rax
        jz      .falla
        mov     rbx, rax                ; RBX = el archivo
        invoke  SendMessageA, [lista], LB_GETCOUNT, 0, 0
        mov     r13d, eax               ; R13 = cuantas
        xor     r12d, r12d              ; R12 = indice
.linea: cmp     r12d, r13d
        jae     .cerrar
        invoke  SendMessageA, [lista], LB_GETTEXT, r12, texto
        invoke  fputs, texto, rbx
        invoke  fputs, t_salto, rbx
        inc     r12d
        jmp     .linea
.cerrar:
        invoke  fclose, rbx
        invoke  printf, f_guarde, r13d
        ret
.falla: invoke  printf, t_falla_guardar
        ret
endp

; accion_abrir: vacia el LISTBOX y lo llena con las lineas de panel_nova.txt
proc accion_abrir uses rbx r12
        invoke  fopen, t_archivo, t_modo_r
        test    rax, rax
        jz      .falla
        mov     rbx, rax
        invoke  SendMessageA, [lista], LB_RESETCONTENT, 0, 0
        xor     r12d, r12d              ; R12 = cuantas van
.linea: invoke  fgets, texto, LARGO_TAREA, rbx
        test    rax, rax
        jz      .cerrar
        invoke  strcspn, texto, t_salto ; sacar el salto de linea
        lea     rdx, [texto]
        mov     byte [rdx + rax], 0
        invoke  SendMessageA, [lista], LB_ADDSTRING, 0, texto
        inc     r12d
        jmp     .linea
.cerrar:
        invoke  fclose, rbx
        invoke  printf, f_abri, r12d
        ret
.falla: invoke  printf, t_falla_abrir
        ret
endp

; poner_fuente(hijo, fuente): EnumChildWindows la llama por cada control. Guarda las manijas de los
; botones (para el modo prueba) y les pone la letra. Devuelve TRUE para seguir.
proc poner_fuente uses rbx, hijo, fuente
        mov     [hijo], rcx
        mov     [fuente], rdx
        invoke  GetDlgCtrlID, [hijo]    ; el ID de este control
        cmp     eax, ID_AGREGAR
        jne     @f
        mov     rax, [hijo]
        mov     [agregar_btn], rax
@@:     invoke  GetDlgCtrlID, [hijo]
        cmp     eax, ID_BORRAR
        jne     @f
        mov     rax, [hijo]
        mov     [borrar_btn], rax
@@:     invoke  GetDlgCtrlID, [hijo]
        cmp     eax, ID_GUARDAR
        jne     @f
        mov     rax, [hijo]
        mov     [guardar_btn], rax
@@:     invoke  GetDlgCtrlID, [hijo]
        cmp     eax, ID_ABRIR
        jne     @f
        mov     rax, [hijo]
        mov     [abrir_btn], rax
@@:     invoke  SendMessageA, [hijo], WM_SETFONT, [fuente], 1
        mov     eax, 1                  ; TRUE: seguir con el proximo hijo
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_BTNFACE + 1, 0, nombre_clase, 0
mensaje         MSG
ventana         dq 0
campo           dq 0
lista           dq 0
agregar_btn     dq 0
borrar_btn      dq 0
guardar_btn     dq 0
abrir_btn       dq 0
LARGO_TAREA     = 48
texto           rb LARGO_TAREA
nombre_clase    db 'NovaPanel', 0
titulo          db 'Panel de Nova', 0
c_static        db 'STATIC', 0
c_edit          db 'EDIT', 0
c_button        db 'BUTTON', 0
c_listbox       db 'LISTBOX', 0
t_etiqueta      db 'Tarea:', 0
t_agregar       db 'Agregar', 0
t_borrar        db 'Borrar', 0
t_guardar       db 'Guardar', 0
t_abrir         db 'Abrir', 0
t_nada          db 0
t_archivo       db 'panel_nova.txt', 0
t_modo_w        db 'w', 0
t_modo_r        db 'r', 0
t_salto         db 10, 0
t_prueba        db '--prueba', 0
t_tarea1        db 'Comprar circuitos', 0
t_tarea2        db 'Soldar la placa', 0
t_titulo        db '== El Panel de Nova (Win32) ==', 10, 0
t_modo_prueba   db '(modo prueba: agrego dos tareas, guardo, borro una y abro)', 10, 0
f_agregue       db 'Agregada: "%s"', 10, 0
t_campo_vacio   db 'El campo esta vacio', 10, 0
t_borre         db 'Borrada la ultima tarea', 10, 0
t_sin_tareas    db 'No hay tareas para borrar', 10, 0
f_guarde        db 'Guardadas %d tareas en panel_nova.txt', 10, 0
f_abri          db 'Abiertas %d tareas desde panel_nova.txt', 10, 0
t_falla_guardar db 'No pude guardar el archivo', 10, 0
t_falla_abrir   db 'No pude abrir el archivo', 10, 0
t_fin           db 'Fin', 10, 0
t_error         db 'Algo fallo al crear la ventana', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32,   'USER32.DLL', \
        gdi32,    'GDI32.DLL', \
        msvcrt,   'MSVCRT.DLL'
import  kernel32, GetModuleHandleA, 'GetModuleHandleA', GetCommandLineA, 'GetCommandLineA'
import  user32,   RegisterClassExA, 'RegisterClassExA', CreateWindowExA, 'CreateWindowExA', \
                  GetMessageA, 'GetMessageA', TranslateMessage, 'TranslateMessage', \
                  DispatchMessageA, 'DispatchMessageA', DefWindowProcA, 'DefWindowProcA', \
                  IsDialogMessageA, 'IsDialogMessageA', PostQuitMessage, 'PostQuitMessage', \
                  LoadCursorA, 'LoadCursorA', SetTimer, 'SetTimer', KillTimer, 'KillTimer', \
                  PostMessageA, 'PostMessageA', SendMessageA, 'SendMessageA', SetFocus, 'SetFocus', \
                  GetWindowTextA, 'GetWindowTextA', SetWindowTextA, 'SetWindowTextA', \
                  EnumChildWindows, 'EnumChildWindows', GetDlgCtrlID, 'GetDlgCtrlID'
import  gdi32,    GetStockObject, 'GetStockObject'
import  msvcrt,   printf, 'printf', strstr, 'strstr', strcspn, 'strcspn', \
                  fopen, 'fopen', fputs, 'fputs', fgets, 'fgets', fclose, 'fclose', remove, 'remove', exit, 'exit'
```

#### Salida esperada
```
== El Panel de Nova (Win32) ==
(modo prueba: agrego dos tareas, guardo, borro una y abro)
Agregada: "Comprar circuitos"
Agregada: "Soldar la placa"
Guardadas 2 tareas en panel_nova.txt
Borrada la ultima tarea
Abiertas 2 tareas desde panel_nova.txt
Fin
```

#### Solución
```asm
; 35 - Proyecto: el Panel de Nova (Windows, Win32). Una aplicacion completa: un campo de texto,
; botones (Agregar, Borrar, Guardar, Abrir) y una LISTA (LISTBOX) de tareas que se guarda y se lee
; de un archivo. Junta la ventana (28), los controles (29) y los archivos (31).
; Programa de CONSOLA: en la consola se anota cada accion.
; Ensamblar:  fasm2 main.asm main.exe    Ejecutar:  main.exe     (main.exe --prueba: demostracion sola)
format PE64 console 5.0
entry inicio
include 'win64a.inc'

ID_CAMPO   = 101
ID_AGREGAR = 102
ID_BORRAR  = 103
ID_GUARDAR = 104
ID_ABRIR   = 105
ID_LISTA   = 106
ESTILO_HIJO = WS_CHILD + WS_VISIBLE

; mensajes del LISTBOX (de WinUser.h)
LB_ADDSTRING   = 180h
LB_DELETESTRING = 182h
LB_RESETCONTENT = 184h
LB_GETCOUNT    = 18Bh
LB_GETTEXT     = 189h
LBS_NOTIFY     = 1
WS_VSCROLL     = 200000h

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  printf, t_titulo
        invoke  GetModuleHandleA, 0
        mov     [clase.hInstance], rax
        invoke  LoadCursorA, 0, IDC_ARROW
        mov     [clase.hCursor], rax
        invoke  RegisterClassExA, clase
        test    eax, eax
        jz      .error
        invoke  CreateWindowExA, 0, nombre_clase, titulo, \
                WS_OVERLAPPED + WS_CAPTION + WS_SYSMENU + WS_MINIMIZEBOX + WS_VISIBLE, \
                CW_USEDEFAULT, CW_USEDEFAULT, 476, 340, 0, 0, [clase.hInstance], 0
        test    rax, rax
        jz      .error
        mov     [ventana], rax
        invoke  SetTimer, [ventana], 1, 300, 0   ; demostracion sola (en el tablero siempre es modo prueba)
.bucle:
        invoke  GetMessageA, mensaje, 0, 0, 0
        test    eax, eax
        jz      .fin
        js      .error
        invoke  IsDialogMessageA, [ventana], mensaje
        test    eax, eax
        jnz     .bucle
        invoke  TranslateMessage, mensaje
        invoke  DispatchMessageA, mensaje
        jmp     .bucle
.fin:
        invoke  printf, t_fin
        invoke  exit, 0
.error:
        invoke  printf, t_error
        invoke  exit, 1
        endf

proc WndProc uses rbx rsi rdi r12, hwnd, umsg, wparam, lparam
        mov     [hwnd], rcx
        mov     [umsg], rdx
        mov     [wparam], r8
        mov     [lparam], r9
        cmp     edx, WM_CREATE
        je      .crear
        cmp     edx, WM_COMMAND
        je      .comando
        cmp     edx, WM_TIMER
        je      .temporizador
        cmp     edx, WM_DESTROY
        je      .destruir
.lo_demas:
        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
        ret

.crear:
        mov     rbx, [clase.hInstance]
        invoke  CreateWindowExA, 0, c_static, t_etiqueta, ESTILO_HIJO, \
                16, 18, 56, 20, [hwnd], 0, rbx, 0
        invoke  CreateWindowExA, WS_EX_CLIENTEDGE, c_edit, 0, ESTILO_HIJO + WS_TABSTOP + ES_AUTOHSCROLL, \
                72, 14, 250, 24, [hwnd], ID_CAMPO, rbx, 0
        mov     [campo], rax
        invoke  CreateWindowExA, 0, c_button, t_agregar, ESTILO_HIJO + WS_TABSTOP + BS_DEFPUSHBUTTON, \
                332, 13, 110, 26, [hwnd], ID_AGREGAR, rbx, 0
        invoke  CreateWindowExA, 0, c_button, t_borrar, ESTILO_HIJO + WS_TABSTOP, \
                16, 48, 100, 26, [hwnd], ID_BORRAR, rbx, 0
        invoke  CreateWindowExA, 0, c_button, t_guardar, ESTILO_HIJO + WS_TABSTOP, \
                124, 48, 100, 26, [hwnd], ID_GUARDAR, rbx, 0
        invoke  CreateWindowExA, 0, c_button, t_abrir, ESTILO_HIJO + WS_TABSTOP, \
                232, 48, 100, 26, [hwnd], ID_ABRIR, rbx, 0
        invoke  CreateWindowExA, WS_EX_CLIENTEDGE, c_listbox, 0, \
                ESTILO_HIJO + WS_TABSTOP + WS_VSCROLL + LBS_NOTIFY, \
                16, 86, 426, 196, [hwnd], ID_LISTA, rbx, 0
        mov     [lista], rax
        ; la letra linda en todos los controles
        invoke  GetStockObject, DEFAULT_GUI_FONT
        mov     rbx, rax
        invoke  EnumChildWindows, [hwnd], poner_fuente, rbx
        invoke  SetFocus, [campo]
        xor     eax, eax
        ret

.comando:
        movzx   esi, word [wparam]      ; ID del control
        movzx   edi, word [wparam + 2]  ; codigo de aviso
        cmp     esi, ID_AGREGAR
        je      .agregar
        cmp     esi, ID_BORRAR
        je      .borrar
        cmp     esi, ID_GUARDAR
        je      .guardar
        cmp     esi, ID_ABRIR
        je      .abrir
        jmp     .listo
.agregar:
        cmp     edi, BN_CLICKED
        jne     .listo
        invoke  GetWindowTextA, [campo], texto, LARGO_TAREA
        test    eax, eax
        jz      .vacio
        invoke  SendMessageA, [lista], LB_ADDSTRING, 0, texto
        invoke  printf, f_agregue, texto
        invoke  SetWindowTextA, [campo], t_nada    ; limpiar el campo
        jmp     .listo
.vacio: invoke  printf, t_campo_vacio
        jmp     .listo
.borrar:
        cmp     edi, BN_CLICKED
        jne     .listo
        invoke  SendMessageA, [lista], LB_GETCOUNT, 0, 0
        test    eax, eax
        jz      .sin_tareas
        dec     eax
        invoke  SendMessageA, [lista], LB_DELETESTRING, rax, 0
        invoke  printf, t_borre
        jmp     .listo
.sin_tareas:
        invoke  printf, t_sin_tareas
        jmp     .listo
.guardar:
        cmp     edi, BN_CLICKED
        jne     .listo
        fastcall accion_guardar
        jmp     .listo
.abrir:
        cmp     edi, BN_CLICKED
        jne     .listo
        fastcall accion_abrir
.listo:
        xor     eax, eax
        ret

.temporizador:
        ; modo prueba: agrego dos tareas, guardo, borro una y abro, apretando los botones solo
        invoke  KillTimer, [hwnd], 1
        invoke  printf, t_modo_prueba
        invoke  SetWindowTextA, [campo], t_tarea1
        invoke  SendMessageA, [agregar_btn], BM_CLICK, 0, 0
        invoke  SetWindowTextA, [campo], t_tarea2
        invoke  SendMessageA, [agregar_btn], BM_CLICK, 0, 0
        invoke  SendMessageA, [guardar_btn], BM_CLICK, 0, 0
        invoke  SendMessageA, [borrar_btn], BM_CLICK, 0, 0
        invoke  SendMessageA, [abrir_btn], BM_CLICK, 0, 0
        invoke  remove, t_archivo       ; limpiar el archivo de prueba
        invoke  PostMessageA, [hwnd], WM_CLOSE, 0, 0
        xor     eax, eax
        ret

.destruir:
        invoke  PostQuitMessage, 0
        xor     eax, eax
        ret
endp

; accion_guardar: escribe las tareas del LISTBOX en panel_nova.txt (31)
proc accion_guardar uses rbx r12 r13
        invoke  fopen, t_archivo, t_modo_w
        test    rax, rax
        jz      .falla
        mov     rbx, rax                ; RBX = el archivo
        invoke  SendMessageA, [lista], LB_GETCOUNT, 0, 0
        mov     r13d, eax               ; R13 = cuantas
        xor     r12d, r12d              ; R12 = indice
.linea: cmp     r12d, r13d
        jae     .cerrar
        invoke  SendMessageA, [lista], LB_GETTEXT, r12, texto
        invoke  fputs, texto, rbx
        invoke  fputs, t_salto, rbx
        inc     r12d
        jmp     .linea
.cerrar:
        invoke  fclose, rbx
        invoke  printf, f_guarde, r13d
        ret
.falla: invoke  printf, t_falla_guardar
        ret
endp

; accion_abrir: vacia el LISTBOX y lo llena con las lineas de panel_nova.txt
proc accion_abrir uses rbx r12
        invoke  fopen, t_archivo, t_modo_r
        test    rax, rax
        jz      .falla
        mov     rbx, rax
        invoke  SendMessageA, [lista], LB_RESETCONTENT, 0, 0
        xor     r12d, r12d              ; R12 = cuantas van
.linea: invoke  fgets, texto, LARGO_TAREA, rbx
        test    rax, rax
        jz      .cerrar
        invoke  strcspn, texto, t_salto ; sacar el salto de linea
        lea     rdx, [texto]
        mov     byte [rdx + rax], 0
        invoke  SendMessageA, [lista], LB_ADDSTRING, 0, texto
        inc     r12d
        jmp     .linea
.cerrar:
        invoke  fclose, rbx
        invoke  printf, f_abri, r12d
        ret
.falla: invoke  printf, t_falla_abrir
        ret
endp

; poner_fuente(hijo, fuente): EnumChildWindows la llama por cada control. Guarda las manijas de los
; botones (para el modo prueba) y les pone la letra. Devuelve TRUE para seguir.
proc poner_fuente uses rbx, hijo, fuente
        mov     [hijo], rcx
        mov     [fuente], rdx
        invoke  GetDlgCtrlID, [hijo]    ; el ID de este control
        cmp     eax, ID_AGREGAR
        jne     @f
        mov     rax, [hijo]
        mov     [agregar_btn], rax
@@:     invoke  GetDlgCtrlID, [hijo]
        cmp     eax, ID_BORRAR
        jne     @f
        mov     rax, [hijo]
        mov     [borrar_btn], rax
@@:     invoke  GetDlgCtrlID, [hijo]
        cmp     eax, ID_GUARDAR
        jne     @f
        mov     rax, [hijo]
        mov     [guardar_btn], rax
@@:     invoke  GetDlgCtrlID, [hijo]
        cmp     eax, ID_ABRIR
        jne     @f
        mov     rax, [hijo]
        mov     [abrir_btn], rax
@@:     invoke  SendMessageA, [hijo], WM_SETFONT, [fuente], 1
        mov     eax, 1                  ; TRUE: seguir con el proximo hijo
        ret
endp

section '.data' data readable writeable
clase   WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_BTNFACE + 1, 0, nombre_clase, 0
mensaje         MSG
ventana         dq 0
campo           dq 0
lista           dq 0
agregar_btn     dq 0
borrar_btn      dq 0
guardar_btn     dq 0
abrir_btn       dq 0
LARGO_TAREA     = 48
texto           rb LARGO_TAREA
nombre_clase    db 'NovaPanel', 0
titulo          db 'Panel de Nova', 0
c_static        db 'STATIC', 0
c_edit          db 'EDIT', 0
c_button        db 'BUTTON', 0
c_listbox       db 'LISTBOX', 0
t_etiqueta      db 'Tarea:', 0
t_agregar       db 'Agregar', 0
t_borrar        db 'Borrar', 0
t_guardar       db 'Guardar', 0
t_abrir         db 'Abrir', 0
t_nada          db 0
t_archivo       db 'panel_nova.txt', 0
t_modo_w        db 'w', 0
t_modo_r        db 'r', 0
t_salto         db 10, 0
t_prueba        db '--prueba', 0
t_tarea1        db 'Comprar circuitos', 0
t_tarea2        db 'Soldar la placa', 0
t_titulo        db '== El Panel de Nova (Win32) ==', 10, 0
t_modo_prueba   db '(modo prueba: agrego dos tareas, guardo, borro una y abro)', 10, 0
f_agregue       db 'Agregada: "%s"', 10, 0
t_campo_vacio   db 'El campo esta vacio', 10, 0
t_borre         db 'Borrada la ultima tarea', 10, 0
t_sin_tareas    db 'No hay tareas para borrar', 10, 0
f_guarde        db 'Guardadas %d tareas en panel_nova.txt', 10, 0
f_abri          db 'Abiertas %d tareas desde panel_nova.txt', 10, 0
t_falla_guardar db 'No pude guardar el archivo', 10, 0
t_falla_abrir   db 'No pude abrir el archivo', 10, 0
t_fin           db 'Fin', 10, 0
t_error         db 'Algo fallo al crear la ventana', 10, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL', \
        user32,   'USER32.DLL', \
        gdi32,    'GDI32.DLL', \
        msvcrt,   'MSVCRT.DLL'
import  kernel32, GetModuleHandleA, 'GetModuleHandleA', GetCommandLineA, 'GetCommandLineA'
import  user32,   RegisterClassExA, 'RegisterClassExA', CreateWindowExA, 'CreateWindowExA', \
                  GetMessageA, 'GetMessageA', TranslateMessage, 'TranslateMessage', \
                  DispatchMessageA, 'DispatchMessageA', DefWindowProcA, 'DefWindowProcA', \
                  IsDialogMessageA, 'IsDialogMessageA', PostQuitMessage, 'PostQuitMessage', \
                  LoadCursorA, 'LoadCursorA', SetTimer, 'SetTimer', KillTimer, 'KillTimer', \
                  PostMessageA, 'PostMessageA', SendMessageA, 'SendMessageA', SetFocus, 'SetFocus', \
                  GetWindowTextA, 'GetWindowTextA', SetWindowTextA, 'SetWindowTextA', \
                  EnumChildWindows, 'EnumChildWindows', GetDlgCtrlID, 'GetDlgCtrlID'
import  gdi32,    GetStockObject, 'GetStockObject'
import  msvcrt,   printf, 'printf', strstr, 'strstr', strcspn, 'strcspn', \
                  fopen, 'fopen', fputs, 'fputs', fgets, 'fgets', fclose, 'fclose', remove, 'remove', exit, 'exit'
```

#### Al superarla
—Guardé, borré una, y al abrir volvieron las dos —dice Nova—. La lista era una cosa; el archivo, otra. `"w"` para escribir, `"r"` para leer: un modo cambia todo.

#### Imagen
- Supernova, frente al Panel, aprieta «Guardar»: dos tareas vuelan de la pantalla a un disco rotulado panel_nova.txt; al lado, una flecha de vuelta («Abrir») las trae de nuevo.

### Micro-misión R03-N16-P4 · El Encargo del Gremio: ordenar la lista (Windows)

```meta
lugar: El taller del Gremio (orilla de Windows)
personajes: Supernova, Sinapsis
criatura: skeleton
carta: ordenar con strcmp | la burbuja: comparar de a dos y, si estan al reves, intercambiar
recompensa: xp 20, oro 20
```

#### Escena
El Gremio pide una pieza más para el Panel: un botón **Ordenar**, que ponga las tareas alfabéticamente. —La lógica va sola —dice Nova—: comparo de a dos y, si están al revés, las doy vuelta. La burbuja de siempre, pero con textos.

#### Gheco sugiere
Ordenar textos es la **burbuja** del principio del curso, cambiando «mayor que» por `strcmp`: recorrer la lista comparando cada par de vecinos y, si están **al revés**, intercambiarlos; repetir hasta que no haya más cambios.

`strcmp(a, b)` compara dos textos y devuelve: **< 0** si `a` va antes, **0** si son iguales, **> 0** si `a` va después. Para ordenar de la A a la Z, dos vecinos están bien cuando `tareas[j] <= tareas[j+1]`, o sea cuando `strcmp` dio **≤ 0**: ahí no se tocan. Si dio **> 0**, se intercambian (con una copia temporal y `strcpy`).

Acá la pieza se demuestra sola, sobre una lista de ejemplo, sin ventana (en el Panel sería lo que hace el botón Ordenar sobre el arreglo de tareas).

Palabras nuevas: `strcmp` ya la usaste; lo que importa es **el signo** de lo que devuelve, que dice el orden. `strcpy(destino, origen)` copia un texto completo (para intercambiar dos tareas por una temporal).

#### Desafío
Dos vecinos están en orden cuando `strcmp` da **≤ 0** (`tareas[j] <= tareas[j+1]`): ahí NO se tocan (`jle`). El código inicial usa `jge`, que deja «en orden» justo los que están al revés, y la lista sale al revés.

#### Pasos
1. Ejecutá: las tareas salen ordenadas **al revés** (de la Z a la A).
2. Buscá, después del `strcmp` y `test eax, eax`, la línea `jge     .sig_j`.
3. Cambiá `jge` por `jle`: no tocar el par cuando ya está en orden (`strcmp ≤ 0`).
4. Ejecutá: ahora quedan de la A a la Z.

#### Archivo
ordenar.asm

#### Código inicial
```asm
; 35 - Encargo del Gremio (Windows): ordenar las tareas alfabeticamente. La PIEZA de logica que se
; le agrega al panel (un boton "Ordenar"): burbuja + strcmp sobre el arreglo de tareas.
; Aca se demuestra sola, sobre una lista de ejemplo, sin ventana.
; Ensamblar:  fasm2 gremio_ordenar_windows.asm ordenar.exe    Ejecutar:  ordenar.exe
format PE64 console 5.0
entry inicio
include 'win64a.inc'

LARGO_TAREA = 48

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  printf, t_antes
        fastcall mostrar
        fastcall ordenar_tareas
        invoke  printf, t_despues
        fastcall mostrar
        invoke  exit, 0
        endf

; ordenar_tareas: burbuja sobre "tareas" con strcmp
proc ordenar_tareas uses rbx r12 r13
        xor     ebx, ebx                ; RBX = i
.i:     mov     eax, [cantidad]
        dec     eax
        cmp     ebx, eax
        jge     .fin
        xor     r12d, r12d              ; R12 = j
.j:     mov     eax, [cantidad]
        dec     eax
        sub     eax, ebx
        cmp     r12d, eax
        jge     .sig_i
        imul    r13, r12, LARGO_TAREA
        lea     r13, [tareas + r13]     ; R13 = tareas[j]
        lea     rdx, [r13 + LARGO_TAREA]
        invoke  strcmp, r13, rdx
        test    eax, eax
        jge     .sig_j                  ; MAL: asi ordena al reves
        invoke  strcpy, temporal, r13           ; intercambiar tareas[j] y tareas[j+1]
        lea     rdx, [r13 + LARGO_TAREA]
        invoke  strcpy, r13, rdx
        lea     rcx, [r13 + LARGO_TAREA]
        invoke  strcpy, rcx, temporal
.sig_j: inc     r12d
        jmp     .j
.sig_i: inc     ebx
        jmp     .i
.fin:   ret
endp

proc mostrar uses rbx
        xor     ebx, ebx
.item:  cmp     ebx, [cantidad]
        jge     .fin
        imul    rdx, rbx, LARGO_TAREA
        lea     r8, [tareas + rdx]
        lea     edx, [ebx + 1]
        invoke  printf, f_item, rdx, r8
        inc     ebx
        jmp     .item
.fin:   ret
endp

section '.data' data readable writeable
cantidad    dd 4
tareas:
        db 'Soldar la placa', 0
        rb LARGO_TAREA - 16
        db 'Comprar circuitos', 0
        rb LARGO_TAREA - 18
        db 'Probar el golem', 0
        rb LARGO_TAREA - 16
        db 'Anotar el resultado', 0
        rb LARGO_TAREA - 20
temporal    rb LARGO_TAREA
t_antes     db 'Las tareas, como se cargaron:', 10, 0
t_despues   db 10, 'Ordenadas alfabeticamente:', 10, 0
f_item      db '  %d. %s', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', strcmp, 'strcmp', strcpy, 'strcpy', exit, 'exit'
```

#### Salida esperada
```
Las tareas, como se cargaron:
  1. Soldar la placa
  2. Comprar circuitos
  3. Probar el golem
  4. Anotar el resultado

Ordenadas alfabeticamente:
  1. Anotar el resultado
  2. Comprar circuitos
  3. Probar el golem
  4. Soldar la placa
```

#### Solución
```asm
; 35 - Encargo del Gremio (Windows): ordenar las tareas alfabeticamente. La PIEZA de logica que se
; le agrega al panel (un boton "Ordenar"): burbuja + strcmp sobre el arreglo de tareas.
; Aca se demuestra sola, sobre una lista de ejemplo, sin ventana.
; Ensamblar:  fasm2 gremio_ordenar_windows.asm ordenar.exe    Ejecutar:  ordenar.exe
format PE64 console 5.0
entry inicio
include 'win64a.inc'

LARGO_TAREA = 48

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  printf, t_antes
        fastcall mostrar
        fastcall ordenar_tareas
        invoke  printf, t_despues
        fastcall mostrar
        invoke  exit, 0
        endf

; ordenar_tareas: burbuja sobre "tareas" con strcmp
proc ordenar_tareas uses rbx r12 r13
        xor     ebx, ebx                ; RBX = i
.i:     mov     eax, [cantidad]
        dec     eax
        cmp     ebx, eax
        jge     .fin
        xor     r12d, r12d              ; R12 = j
.j:     mov     eax, [cantidad]
        dec     eax
        sub     eax, ebx
        cmp     r12d, eax
        jge     .sig_i
        imul    r13, r12, LARGO_TAREA
        lea     r13, [tareas + r13]     ; R13 = tareas[j]
        lea     rdx, [r13 + LARGO_TAREA]
        invoke  strcmp, r13, rdx
        test    eax, eax
        jle     .sig_j
        invoke  strcpy, temporal, r13           ; intercambiar tareas[j] y tareas[j+1]
        lea     rdx, [r13 + LARGO_TAREA]
        invoke  strcpy, r13, rdx
        lea     rcx, [r13 + LARGO_TAREA]
        invoke  strcpy, rcx, temporal
.sig_j: inc     r12d
        jmp     .j
.sig_i: inc     ebx
        jmp     .i
.fin:   ret
endp

proc mostrar uses rbx
        xor     ebx, ebx
.item:  cmp     ebx, [cantidad]
        jge     .fin
        imul    rdx, rbx, LARGO_TAREA
        lea     r8, [tareas + rdx]
        lea     edx, [ebx + 1]
        invoke  printf, f_item, rdx, r8
        inc     ebx
        jmp     .item
.fin:   ret
endp

section '.data' data readable writeable
cantidad    dd 4
tareas:
        db 'Soldar la placa', 0
        rb LARGO_TAREA - 16
        db 'Comprar circuitos', 0
        rb LARGO_TAREA - 18
        db 'Probar el golem', 0
        rb LARGO_TAREA - 16
        db 'Anotar el resultado', 0
        rb LARGO_TAREA - 20
temporal    rb LARGO_TAREA
t_antes     db 'Las tareas, como se cargaron:', 10, 0
t_despues   db 10, 'Ordenadas alfabeticamente:', 10, 0
f_item      db '  %d. %s', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', strcmp, 'strcmp', strcpy, 'strcpy', exit, 'exit'
```

#### Al superarla
—La misma burbuja de siempre —dice Nova—, pero el «mayor que» lo dice `strcmp`. El signo de lo que devuelve es todo: `≤ 0` ya está en orden, `> 0` hay que dar vuelta.

#### Imagen
- Supernova acomoda cuatro tarjetas con nombres de tareas; una runa de comparación (strcmp) brilla entre cada par mientras las ordena de la A a la Z.

### Micro-misión R03-N16-P5 · El Encargo del Gremio: ordenar la lista (Linux)

```meta
lugar: El taller del Gremio (orilla de Linux)
personajes: Supernova, Sinapsis
criatura: skeleton
carta: la misma logica, otra ABI | en Linux los datos van en RDI y RSI (no RCX/RDX)
recompensa: xp 20, oro 20
```

#### Escena
—Lo mismo, pero del lado de Linux —dice Nova—. La burbuja es igual; lo que cambia es **cómo se llaman las funciones**: acá los datos van en `RDI` y `RSI`, no en `RCX` y `RDX`. La lógica no sabe de sistemas.

#### Gheco sugiere
La misma burbuja con `strcmp`, pero en la convención de Linux: el primer dato en `RDI`, el segundo en `RSI` (en Windows eran `RCX` y `RDX`). La **idea** —comparar vecinos, intercambiar si están al revés— no cambia de un sistema a otro; cambian los registros por los que pasan los datos.

Igual que en Windows: dos vecinos están bien cuando `strcmp` da **≤ 0**; si da **> 0**, se intercambian con `strcpy` y una copia temporal.

Palabras nuevas: la **convención de llamada** es el acuerdo de en qué registros van los datos de una función. Linux (System V) usa `RDI, RSI, RDX, RCX, R8, R9`; Windows, `RCX, RDX, R8, R9`. Es lo único que cambia entre las dos versiones de esta pieza.

#### Desafío
Igual que en Windows: no tocar el par cuando `strcmp` da **≤ 0** (`jle`). El código inicial usa `jge` y ordena al revés.

#### Pasos
1. Ejecutá: las tareas salen al revés (de la Z a la A).
2. Buscá `jge     .sig_j` (después del `call strcmp` y `test eax, eax`).
3. Cambiá `jge` por `jle`.
4. Ejecutá: quedan de la A a la Z, igual que la versión de Windows.

#### Archivo
ordenar.asm

#### Código inicial
```asm
; 35 - Encargo del Gremio (Linux): ordenar las tareas alfabeticamente. Esta es la PIEZA de logica
; que se le agrega al panel (un boton "Ordenar"): ordena el arreglo de tareas con el metodo de la
; burbuja y strcmp. Aca se demuestra sola, sobre una lista de ejemplo, sin ventana.
; Ensamblar:  fasm2 gremio_ordenar_linux.asm o.o   Enlazar:  gcc -no-pie o.o -o ordenar   Ejecutar:  ./ordenar
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn strcmp
extrn strcpy

LARGO_TAREA = 48

section '.text' executable
main:
        push    rbx
        lea     rdi, [t_antes]
        xor     eax, eax
        call    printf
        call    mostrar
        call    ordenar_tareas
        lea     rdi, [t_despues]
        xor     eax, eax
        call    printf
        call    mostrar
        xor     eax, eax
        pop     rbx
        ret

; ordenar_tareas: burbuja sobre el arreglo "tareas" (cantidad elementos de LARGO_TAREA).
; Si dos estan al reves (strcmp > 0), las intercambia (por una copia temporal).
ordenar_tareas:
        push    rbx                     ; RBX = i
        push    r12                     ; R12 = j
        push    r13                     ; R13 = tareas[j]  (la vuelta + 3 push = 32: alineada)
        xor     ebx, ebx
.i:     mov     eax, [cantidad]
        dec     eax
        cmp     ebx, eax
        jge     .fin
        xor     r12d, r12d
.j:     mov     eax, [cantidad]
        dec     eax
        sub     eax, ebx                ; cantidad - 1 - i
        cmp     r12d, eax
        jge     .sig_i
        imul    r13, r12, LARGO_TAREA
        lea     r13, [tareas + r13]     ; tareas[j]
        mov     rdi, r13
        lea     rsi, [r13 + LARGO_TAREA] ; tareas[j+1]
        call    strcmp
        test    eax, eax
        jge     .sig_j                  ; MAL: asi ordena al reves                  ; ya estan en orden (tareas[j] <= tareas[j+1])
        ; intercambiar tareas[j] y tareas[j+1] usando "temporal"
        mov     rdi, temporal
        mov     rsi, r13
        call    strcpy
        mov     rdi, r13
        lea     rsi, [r13 + LARGO_TAREA]
        call    strcpy
        lea     rdi, [r13 + LARGO_TAREA]
        mov     rsi, temporal
        call    strcpy
.sig_j: inc     r12d
        jmp     .j
.sig_i: inc     ebx
        jmp     .i
.fin:
        pop     r13
        pop     r12
        pop     rbx
        ret

; mostrar: imprime las tareas numeradas
mostrar:
        push    rbx
        xor     ebx, ebx
.item:  cmp     ebx, [cantidad]
        jge     .fin
        imul    rsi, rbx, LARGO_TAREA
        lea     rsi, [tareas + rsi]
        lea     edx, [ebx + 1]
        mov     rcx, rsi
        lea     rdi, [f_item]
        mov     rsi, rdx
        mov     rdx, rcx
        xor     eax, eax
        call    printf
        inc     ebx
        jmp     .item
.fin:   pop     rbx
        ret

section '.data' writeable
cantidad    dd 4
tareas:
        db 'Soldar la placa', 0
        rb LARGO_TAREA - 16
        db 'Comprar circuitos', 0
        rb LARGO_TAREA - 18
        db 'Probar el golem', 0
        rb LARGO_TAREA - 16
        db 'Anotar el resultado', 0
        rb LARGO_TAREA - 20
temporal    rb LARGO_TAREA
t_antes     db 'Las tareas, como se cargaron:', 10, 0
t_despues   db 10, 'Ordenadas alfabeticamente:', 10, 0
f_item      db '  %d. %s', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Las tareas, como se cargaron:
  1. Soldar la placa
  2. Comprar circuitos
  3. Probar el golem
  4. Anotar el resultado

Ordenadas alfabeticamente:
  1. Anotar el resultado
  2. Comprar circuitos
  3. Probar el golem
  4. Soldar la placa
```

#### Solución
```asm
; 35 - Encargo del Gremio (Linux): ordenar las tareas alfabeticamente. Esta es la PIEZA de logica
; que se le agrega al panel (un boton "Ordenar"): ordena el arreglo de tareas con el metodo de la
; burbuja y strcmp. Aca se demuestra sola, sobre una lista de ejemplo, sin ventana.
; Ensamblar:  fasm2 gremio_ordenar_linux.asm o.o   Enlazar:  gcc -no-pie o.o -o ordenar   Ejecutar:  ./ordenar
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn strcmp
extrn strcpy

LARGO_TAREA = 48

section '.text' executable
main:
        push    rbx
        lea     rdi, [t_antes]
        xor     eax, eax
        call    printf
        call    mostrar
        call    ordenar_tareas
        lea     rdi, [t_despues]
        xor     eax, eax
        call    printf
        call    mostrar
        xor     eax, eax
        pop     rbx
        ret

; ordenar_tareas: burbuja sobre el arreglo "tareas" (cantidad elementos de LARGO_TAREA).
; Si dos estan al reves (strcmp > 0), las intercambia (por una copia temporal).
ordenar_tareas:
        push    rbx                     ; RBX = i
        push    r12                     ; R12 = j
        push    r13                     ; R13 = tareas[j]  (la vuelta + 3 push = 32: alineada)
        xor     ebx, ebx
.i:     mov     eax, [cantidad]
        dec     eax
        cmp     ebx, eax
        jge     .fin
        xor     r12d, r12d
.j:     mov     eax, [cantidad]
        dec     eax
        sub     eax, ebx                ; cantidad - 1 - i
        cmp     r12d, eax
        jge     .sig_i
        imul    r13, r12, LARGO_TAREA
        lea     r13, [tareas + r13]     ; tareas[j]
        mov     rdi, r13
        lea     rsi, [r13 + LARGO_TAREA] ; tareas[j+1]
        call    strcmp
        test    eax, eax
        jle     .sig_j                  ; ya estan en orden (tareas[j] <= tareas[j+1])
        ; intercambiar tareas[j] y tareas[j+1] usando "temporal"
        mov     rdi, temporal
        mov     rsi, r13
        call    strcpy
        mov     rdi, r13
        lea     rsi, [r13 + LARGO_TAREA]
        call    strcpy
        lea     rdi, [r13 + LARGO_TAREA]
        mov     rsi, temporal
        call    strcpy
.sig_j: inc     r12d
        jmp     .j
.sig_i: inc     ebx
        jmp     .i
.fin:
        pop     r13
        pop     r12
        pop     rbx
        ret

; mostrar: imprime las tareas numeradas
mostrar:
        push    rbx
        xor     ebx, ebx
.item:  cmp     ebx, [cantidad]
        jge     .fin
        imul    rsi, rbx, LARGO_TAREA
        lea     rsi, [tareas + rsi]
        lea     edx, [ebx + 1]
        mov     rcx, rsi
        lea     rdi, [f_item]
        mov     rsi, rdx
        mov     rdx, rcx
        xor     eax, eax
        call    printf
        inc     ebx
        jmp     .item
.fin:   pop     rbx
        ret

section '.data' writeable
cantidad    dd 4
tareas:
        db 'Soldar la placa', 0
        rb LARGO_TAREA - 16
        db 'Comprar circuitos', 0
        rb LARGO_TAREA - 18
        db 'Probar el golem', 0
        rb LARGO_TAREA - 16
        db 'Anotar el resultado', 0
        rb LARGO_TAREA - 20
temporal    rb LARGO_TAREA
t_antes     db 'Las tareas, como se cargaron:', 10, 0
t_despues   db 10, 'Ordenadas alfabeticamente:', 10, 0
f_item      db '  %d. %s', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
—Dos sistemas, la misma lógica —dice Nova—. Cambié `RCX`/`RDX` por `RDI`/`RSI` y listo. Ordenar es ordenar; cada sistema solo elige por dónde entran los datos.

#### Imagen
- Dos talleres espejados, uno con la runa de Linux y otro de Windows; en los dos, Supernova ordena las mismas cuatro tarjetas de la A a la Z.

