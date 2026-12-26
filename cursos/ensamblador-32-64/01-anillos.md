# RAMA R01 · Los Anillos de Silicio: x86 de 32 bits en Linux y en Windows

```meta
tipo: tronco
posicion: 1
```

## R01-N01 · Hola, 32 bits: el programa línea por línea

```meta
tipo: tema
criatura: orc
padre: R00-N01
precio: 0
temas: maq.modo-protegido, maq.llamadas-sistema, prog.salida
usa: maq.registros, maq.memoria
```

### Crónica

—Mostrame lo que sabés —dice Sinapsis.

Nova escribe lo que aprendió con Axón: `.model small`, `mov ax, @data`, `int 21h`… y no pasa nada.

—Eso era para el bronce —dice Sinapsis, y su luz tiembla como si se riera—. Acá no hay DOS. Hay un sistema operativo que cuida la máquina y no te deja tocar nada sin pedirle permiso. La buena noticia: ya no tenés que cargar `DS`. Toda la memoria es una sola calle larga.

### Objetivos

Entender **cada línea** de un programa de 32 bits para Linux y para Windows: qué se le dice al
ensamblador, qué se le pide al sistema y cómo termina. Escribir varios renglones, cambiar su orden, usar
el largo que calcula fasm y ver qué pasa cuando el largo está mal (un agujero de seguridad de verdad).

### Antes de empezar

- La Clase 0: los registros de 32 bits, el programa de Linux con `int 0x80` y el de Windows con `invoke`.

### Explicación

#### Del 8086 a acá
El mismo programa (un renglón y terminar), en DOS y en Linux:

```asm
; ---- 8086 / DOS ----                        ; ---- 32 bits / Linux ----
.model small                                  format ELF executable 3
.stack 100h                                   entry inicio
.data                                         segment readable writeable
saludo db 'Hola', 13, 10, '$'                 saludo db 'Hola', 10
                                              largo = $ - saludo
.code                                         segment readable executable
main proc                                     inicio:
    mov ax, @data                                 ; (nada: no hay que cargar DS)
    mov ds, ax
    mov ah, 09h                                   mov eax, 4          ; write
    mov dx, offset saludo                         mov ebx, 1          ; a la pantalla
                                                  mov ecx, saludo     ; este texto
                                                  mov edx, largo      ; de este largo
    int 21h                                       int 0x80            ; «sistema: hacelo»
    mov ah, 4Ch                                   mov eax, 1          ; exit
    int 21h                                       mov ebx, 0          ; código 0
                                                  int 0x80
main endp
end main
```

| | 8086 / DOS | 32 bits |
|---|---|---|
| Qué se fabrica | `.model small` | `format ELF executable 3` (Linux) o `format PE console 4.0` (Windows) |
| Dónde empieza | `end main` | `entry inicio` |
| Partes del programa | `.data` y `.code` | `segment` (Linux) o `section` (Windows), con permisos |
| Cargar `DS` | obligatorio | **no existe**: memoria plana |
| Fin de un texto | `'$'` | no hay marca: se pasa el **largo** (Linux) o se termina en `0` (Windows, en las funciones de texto) |
| Pedirle algo al sistema | función en `AH`, `int 21h` | Linux: servicio en `EAX`, datos en `EBX`, `ECX`, `EDX`, `int 0x80` · Windows: una función de una DLL |

#### La memoria plana: adiós a los segmentos
En el 8086 una dirección eran **dos** números (`DS:offset`) porque los registros de 16 bits solo llegaban
a 64 KB. Con registros de 32 bits, **un solo número** alcanza para recorrer 4 GB. Entonces el sistema
operativo deja todos los segmentos apuntando al comienzo y nunca más hace falta tocar `DS`: una
dirección es un número de 32 bits. Eso se llama **memoria plana**.

`CS`, `DS` y `SS` siguen existiendo, pero los maneja el sistema. Si los tocás, el programa termina con error.

#### Los permisos: readable, writeable, executable
Cada `segment` (o `section` en Windows) es un pedazo de memoria con **permisos**:

- **`readable`**: se puede leer.
- **`writeable`**: se puede escribir.
- **`executable`**: la CPU puede ejecutar lo que hay adentro.

El código va en uno `readable executable` (no se puede escribir: así nadie lo modifica mientras corre) y los datos, en uno `readable writeable` (no se puede ejecutar: así un dato no se convierte en órdenes). Esos permisos **los hace cumplir la CPU**: si el programa intenta escribir en el código, el sistema lo corta con *segmentation fault* (Linux) o *access violation* (Windows).

#### Línea por línea (Linux)
```asm
format ELF executable 3                 ; [1] qué fabricar: un ejecutable ELF de 32 bits
entry inicio                            ; [2] por dónde arranca

segment readable executable             ; [3] el código
inicio:
        mov     eax, 4                  ; [4] servicio 4 = write (escribir)
        mov     ebx, 1                  ;     dónde: 1 = la pantalla
        mov     ecx, saludo             ;     qué: la DIRECCIÓN del primer byte del texto
        mov     edx, largo_saludo       ;     cuántos bytes
        int     0x80                    ;     llamar al sistema

        mov     eax, 1                  ; [5] servicio 1 = exit (terminar)
        mov     ebx, 0                  ;     código de salida: 0 = todo bien
        int     0x80

segment readable writeable              ; [6] los datos
saludo          db 'Nova: mi primer programa de 32 bits', 10
largo_saludo    = $ - saludo            ; [7] $ = «acá»; acá menos el comienzo = el largo
```

- **[4]** Cada `int 0x80` es **un pedido**: el sistema mira `EAX` para saber qué querés, hace el trabajo y vuelve a la orden siguiente.
- **[5]** `exit` no vuelve: el programa termina ahí.
- **[7]** `$` es «la dirección actual». Justo después del texto, `$ - saludo` da su largo. El `=` define una **constante del ensamblador**: no ocupa memoria, fasm pone el número (36) donde la uses.

> **¿`int 0x80` o `int 80h`?** Es lo mismo: dos formas de escribir 128 en hexadecimal. Usamos `0x` porque es la forma de la documentación de Linux y de Windows.

#### Línea por línea (Windows)
Windows hace lo mismo con tres funciones de **KERNEL32.DLL**:

| Función | Qué hace | En Linux |
|---|---|---|
| `GetStdHandle(STD_OUTPUT_HANDLE)` | devuelve en `EAX` una **manija** (*handle*) de la pantalla: un número que la identifica | el `1` de `EBX` |
| `WriteFile(manija, texto, largo, &escritos, 0)` | escribe; anota en `escritos` cuántos bytes escribió | `write` (servicio 4) |
| `ExitProcess(código)` | termina el programa | `exit` (servicio 1) |

```asm
        invoke  GetStdHandle, STD_OUTPUT_HANDLE ; pedir la manija de la pantalla
        mov     [pantalla], eax                 ; la respuesta vuelve en EAX: la guardamos
        invoke  WriteFile, [pantalla], saludo, largo_saludo, escritos, 0
        invoke  ExitProcess, 0
```

`[pantalla]` con corchetes es **lo que hay guardado** en `pantalla` (la manija), y `saludo` sin corchetes es **la dirección** de `saludo`. Igual que `[bx]` y `offset` en el 8086. En Windows el renglón termina con **13, 10**.

> **¿Por qué Windows no deja usar `int`?** Windows también tiene una forma interna de llamar al sistema, pero **cambia los números en cada versión**: un programa que la usara directo dejaría de andar con la siguiente actualización. Las funciones de KERNEL32 se mantienen iguales desde Windows 95. Linux, al revés, promete no cambiar nunca sus números.

#### fasm 1.73 y fasm2
**fasm** lo escribe Tomasz Grysztar, un programador polaco, desde fines de los 90, y está escrito en su propio lenguaje: fasm se ensambla a sí mismo. La rama **1.73** es la clásica. **fasm2** es la nueva: un motor (fasmg) donde hasta `mov` está definido con macros, más un paquete que imita la sintaxis de fasm 1. Los programas del curso entienden las dos versiones igual; el tablero ensambla como fasm2, y por eso sus mensajes de error son los de fasm2.

### Código de ejemplo

```asm
; Hola, 32 bits (Linux): el primer programa, linea por linea.
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4                  ; servicio 4 = write
        mov     ebx, 1                  ; 1 = la pantalla
        mov     ecx, saludo             ; la DIRECCION del texto
        mov     edx, largo_saludo       ; cuantos bytes
        int     0x80

        mov     eax, 4                  ; lo mismo con el segundo renglon
        mov     ebx, 1
        mov     ecx, lema
        mov     edx, largo_lema
        int     0x80

        mov     eax, 1                  ; servicio 1 = exit
        mov     ebx, 0                  ; codigo de salida 0
        int     0x80

segment readable writeable
saludo          db 'Nova: mi primer programa de 32 bits', 10
largo_saludo    = $ - saludo
lema            db 'Sinapsis: cada orden cruza un puente hasta el sistema.', 10
largo_lema      = $ - lema
```

### Salida esperada

```
Nova: mi primer programa de 32 bits
Sinapsis: cada orden cruza un puente hasta el sistema.
```

### ¿Para qué sirve?

El `write(1, texto, largo)` de C en Linux es **exactamente** este `int 0x80` con `EAX = 4`: la biblioteca de C solo acomoda los registros. Y el `printf` de C en Windows termina llamando a `WriteFile`. Entender estos pedidos es entender qué hace cualquier programa cuando muestra algo, y por qué los permisos de la memoria frenan a la mayoría de los ataques.

### Errores habituales

**Ogro: te olvidaste de terminar.** Si sacás el `exit`, la CPU sigue ejecutando lo que haya en memoria después del código: ceros, que también son una orden (`add [eax], al`). El programa explota con *Violación de segmento* en Linux (código 139) o *dejó de funcionar* en Windows.

**Orco: escribir en el segmento de código.** Si ponés un texto adentro del segmento `executable` y después hacés `mov byte [texto], 'H'`, el programa termina con *Violación de segmento*: ese segmento no tiene permiso de escritura.

**Orco: el largo equivocado.** Con `mov edx, 30` en vez del largo real, `write` muestra 30 bytes **sean lo que sean**, y se filtra lo que esté guardado al lado. Muchos agujeros de seguridad reales son exactamente esto: mostrar más bytes de los que había que mostrar. Por eso se usa `largo = $ - texto`, que nunca se equivoca.

**Slime: `segment` en un programa de Windows.** En un `format PE` las partes son `section`.

**Slime: una variable que se llama como una palabra reservada.** En fasm2, `esc` es una palabra reservada, así que `esc dd 0` da `Error: unexpected instruction.` Con nombres en castellano (`escritos`) te salvás de casi todos.

### Prueba del sello

- ¿Qué significan `readable`, `writeable` y `executable`? ¿Quién controla que se cumplan?
- ¿Por qué en 32 bits no hace falta `mov ax, @data` / `mov ds, ax`?
- En Linux, ¿qué va en `EAX`, `EBX`, `ECX` y `EDX` para escribir en pantalla?
- ¿Qué es una **manija** en Windows y de dónde sale?
- ¿Qué calcula `largo = $ - texto`, y por qué no ocupa memoria?

### Referencias

- [`syscalls`](https://man7.org/linux/man-pages/man2/syscalls.2.html) · la lista de todos los pedidos que atiende Linux · el manual de Linux, en inglés
- [Los encabezados de Windows de fasm](https://flatassembler.net/docs.php?article=win32) · `import`, `proc`, `invoke` y las estructuras · la página oficial, en inglés

### Micro-misión R01-N01-P1 · El segundo renglón

```meta
lugar: La Estación del Rayo
personajes: Nova, Sinapsis
carta: un pedido por renglón | cada int 0x80 es un pedido · para escribir dos textos, dos write con sus cuatro registros
recompensa: xp 10, oro 10
```

#### Escena
Sinapsis le dicta a Nova su lema, para que lo escriba en el cartel de la estación debajo de su saludo.

#### Gheco sugiere
Cada `int 0x80` es **un pedido** al sistema, y cada pedido lleva sus cuatro registros. Para escribir un segundo texto, se repite el bloque entero: `EAX = 4`, `EBX = 1`, `ECX` = la dirección del texto y `EDX` = su largo.

#### Desafío
El segundo bloque está a medio hacer. Completá `ECX` con la dirección del lema y `EDX` con su largo.

#### Pasos
1. Buscá el segundo bloque de `write`, el que tiene los `___`.
2. En `mov ecx, ___` va el nombre del texto: `lema`.
3. En `mov edx, ___` va su largo: `largo_lema`.
4. Tocá **Ejecutar**: tienen que salir los dos renglones.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, saludo
        mov     edx, largo_saludo
        int     0x80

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
saludo          db 'Nova: mi primer programa de 32 bits', 10
largo_saludo    = $ - saludo
lema            db 'Sinapsis: cada orden cruza un puente hasta el sistema.', 10
largo_lema      = $ - lema
```

#### Salida esperada
```
Nova: mi primer programa de 32 bits
Sinapsis: cada orden cruza un puente hasta el sistema.
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, saludo
        mov     edx, largo_saludo
        int     0x80

        mov     eax, 4
        mov     ebx, 1
        mov     ecx, lema
        mov     edx, largo_lema
        int     0x80

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
saludo          db 'Nova: mi primer programa de 32 bits', 10
largo_saludo    = $ - saludo
lema            db 'Sinapsis: cada orden cruza un puente hasta el sistema.', 10
largo_lema      = $ - lema
```

#### Al superarla
Dos renglones de luz en el cartel. En la pestaña **Sistema**, dos `write` seguidos: uno por renglón.

#### Imagen
- El cartel de neón de la estación de luz con dos renglones encendidos, uno debajo del otro.
- Nova de Cobre escribe con el dedo del guantelete; Sinapsis (red de filamentos cian con núcleo de bronce) le dicta.

### Micro-misión R01-N01-P2 · Al revés

```meta
lugar: La Estación del Rayo
personajes: Nova, Sinapsis, Gheco
carta: el orden de los pedidos | la CPU ejecuta de arriba hacia abajo · para cambiar el orden de la salida, se mueven los bloques, no los datos
recompensa: xp 10, oro 10
```

#### Escena
—El lema va primero —dice Sinapsis—. Lo que se aprende, antes que quién lo aprende.

#### Gheco sugiere
La CPU ejecuta las órdenes **en orden**, de arriba hacia abajo. Para que el lema salga antes, no hace falta tocar los datos: alcanza con **mover el bloque entero** del segundo `write` (sus cinco renglones) arriba del primero.

#### Desafío
Hacé que el lema salga **antes** que el saludo, moviendo bloques de órdenes (sin cambiar los textos).

#### Pasos
1. Seleccioná los cinco renglones del bloque del lema (desde `mov eax, 4` hasta su `int 0x80`).
2. Cortalos (Ctrl+X).
3. Pegalos (Ctrl+V) justo debajo de `inicio:`, antes del bloque del saludo.
4. Tocá **Ejecutar**: primero el lema, después el saludo.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, saludo
        mov     edx, largo_saludo
        int     0x80

        mov     eax, 4
        mov     ebx, 1
        mov     ecx, lema
        mov     edx, largo_lema
        int     0x80

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
saludo          db 'Nova: mi primer programa de 32 bits', 10
largo_saludo    = $ - saludo
lema            db 'Sinapsis: cada orden cruza un puente hasta el sistema.', 10
largo_lema      = $ - lema
```

#### Salida esperada
```
Sinapsis: cada orden cruza un puente hasta el sistema.
Nova: mi primer programa de 32 bits
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, lema
        mov     edx, largo_lema
        int     0x80

        mov     eax, 4
        mov     ebx, 1
        mov     ecx, saludo
        mov     edx, largo_saludo
        int     0x80

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
saludo          db 'Nova: mi primer programa de 32 bits', 10
largo_saludo    = $ - saludo
lema            db 'Sinapsis: cada orden cruza un puente hasta el sistema.', 10
largo_lema      = $ - lema
```

#### Al superarla
El cartel se reescribe con el lema arriba. —Mismos datos, otro orden —dice Gheco—. El programa es la lista de órdenes; los datos solo esperan.

#### Imagen
- El cartel de neón de la estación con los dos renglones intercambiando lugar, como si flotaran.
- Gheco (gecko de luz cian con antiparras) empuja un renglón de luz hacia arriba con las dos patas.

### Micro-misión R01-N01-P3 · La firma

```meta
lugar: La Estación del Rayo
personajes: Nova, Gheco
carta: un texto nuevo | nombre db 'texto', 10 · largo_nombre = $ - nombre · y su bloque de write
recompensa: xp 15, oro 15
```

#### Escena
Abajo del cartel queda lugar. —Firmalo —dice Gheco—. Que se sepa quién lo hizo.

#### Gheco sugiere
Un texto nuevo necesita dos cosas en los datos: el texto (`firma db 'Escrito por Nova de Cobre', 10`) y su largo (`largo_firma = $ - firma`, **justo abajo** del texto). Y en el código, su bloque de `write`, igual a los otros. Los datos ya están: falta el bloque.

#### Desafío
Escribí el bloque de `write` de la firma (cinco renglones), debajo del bloque del lema, para que salga como tercer renglón.

#### Pasos
1. Buscá el comentario `; acá va el write de la firma`.
2. Escribí `mov eax, 4` y `mov ebx, 1`.
3. Escribí `mov ecx, firma` y `mov edx, largo_firma`.
4. Cerrá con `int 0x80` y tocá **Ejecutar**: tres renglones.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, saludo
        mov     edx, largo_saludo
        int     0x80

        mov     eax, 4
        mov     ebx, 1
        mov     ecx, lema
        mov     edx, largo_lema
        int     0x80

        ; acá va el write de la firma

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
saludo          db 'Nova: mi primer programa de 32 bits', 10
largo_saludo    = $ - saludo
lema            db 'Sinapsis: cada orden cruza un puente hasta el sistema.', 10
largo_lema      = $ - lema
firma           db 'Escrito por Nova de Cobre', 10
largo_firma     = $ - firma
```

#### Salida esperada
```
Nova: mi primer programa de 32 bits
Sinapsis: cada orden cruza un puente hasta el sistema.
Escrito por Nova de Cobre
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, saludo
        mov     edx, largo_saludo
        int     0x80

        mov     eax, 4
        mov     ebx, 1
        mov     ecx, lema
        mov     edx, largo_lema
        int     0x80

        mov     eax, 4
        mov     ebx, 1
        mov     ecx, firma
        mov     edx, largo_firma
        int     0x80

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
saludo          db 'Nova: mi primer programa de 32 bits', 10
largo_saludo    = $ - saludo
lema            db 'Sinapsis: cada orden cruza un puente hasta el sistema.', 10
largo_lema      = $ - lema
firma           db 'Escrito por Nova de Cobre', 10
largo_firma     = $ - firma
```

#### Al superarla
La firma aparece abajo, en letras más chicas. Nova la mira un rato largo. —Es la primera vez que algo dice mi nombre —dice.

#### Imagen
- El cartel de neón con tres renglones; el de abajo, más chico, con la firma de Nova.
- Nova de Cobre sonríe frente al cartel; Gheco aplaude desde su hombro.

### Micro-misión R01-N01-P4 · El código que cuenta

```meta
lugar: La Estación del Rayo
personajes: Nova, Sinapsis
carta: una constante como dato | mov ebx, largo_saludo · fasm pone el número · el código de salida puede ser cualquier valor
recompensa: xp 10, oro 10
```

#### Escena
—¿Cuántas letras tiene tu saludo? —pregunta Sinapsis—. No las cuentes: que lo diga el programa, en su código de salida.

#### Gheco sugiere
`largo_saludo` es una **constante del ensamblador**: fasm la reemplaza por el número donde la uses. Así que `mov ebx, largo_saludo` es lo mismo que escribir el número a mano, pero sin contar. Y lo que hay en `EBX` al hacer `exit` es el **código de salida**.

#### Desafío
Hacé que el código de salida sea el **largo del saludo**, usando la constante `largo_saludo` (no escribas el número).

#### Pasos
1. Buscá `mov ebx, 0`, debajo de `fin:`.
2. Cambiá el `0` por `largo_saludo`.
3. Tocá **Ejecutar**: el tablero tiene que decir que terminó con el código 36 (35 letras y el 10 del renglón).

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, saludo
        mov     edx, largo_saludo
        int     0x80

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
saludo          db 'Nova: mi primer programa de 32 bits', 10
largo_saludo    = $ - saludo
```

#### Salida esperada
```
Nova: mi primer programa de 32 bits
```

#### Estado esperado
```
código = 36
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, saludo
        mov     edx, largo_saludo
        int     0x80

fin:
        mov     eax, 1
        mov     ebx, largo_saludo
        int     0x80

segment readable writeable
saludo          db 'Nova: mi primer programa de 32 bits', 10
largo_saludo    = $ - saludo
```

#### Al superarla
—Treinta y seis —dice Sinapsis—. Y no contaste ninguna. Que cuente la máquina: para eso está.

#### Imagen
- Un contador de luz flotando en la estación que marca 36, con letras de luz cayendo adentro como monedas.
- Nova de Cobre lo mira con los brazos cruzados, satisfecha.

### Micro-misión R01-N01-P5 · El largo equivocado

```meta
lugar: El depósito de la estación
personajes: Nova, Gheco
criatura: orc
carta: el largo justo | write muestra EDX bytes, sean lo que sean · un largo de más filtra lo que está al lado · usá largo = $ - texto
recompensa: xp 15, oro 15
```

#### Escena
En el depósito de la estación, el cartel de la puerta dice «Nova»… y después, en letras chiquitas, algo que no tendría que estar ahí. Un orco se ríe en la oscuridad.

#### Gheco sugiere
`write` escribe **exactamente** la cantidad de bytes que hay en `EDX`, sin mirar qué son. Si el número es más grande que el texto, sigue con lo que esté guardado **al lado** en la memoria. Acá alguien puso `mov edx, 30` a mano, y se filtra el secreto que está guardado justo después de `nombre`.

Muchos agujeros de seguridad reales son esto: mostrar más bytes de los que había que mostrar. La cura es no contar a mano: `largo_nombre = $ - nombre`.

#### Desafío
Ejecutalo y mirá qué se filtra. Después arreglalo: en `EDX` tiene que ir el largo justo del nombre, `largo_nombre`, que ya está calculado abajo.

#### Pasos
1. Tocá **Ejecutar** y mirá la salida: aparece el secreto.
2. Buscá `mov edx, 30`.
3. Cambiá el `30` por `largo_nombre`.
4. Tocá **Ejecutar**: tiene que salir solo `Nova`.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, nombre
        mov     edx, 30
        int     0x80

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
nombre          db 'Nova', 10
largo_nombre    = $ - nombre
secreto         db 'la clave del deposito es 4321', 10
```

#### Salida esperada
```
Nova
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, nombre
        mov     edx, largo_nombre
        int     0x80

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
nombre          db 'Nova', 10
largo_nombre    = $ - nombre
secreto         db 'la clave del deposito es 4321', 10
```

#### Al superarla
El cartel de la puerta ahora dice solo «Nova». El orco deja de reírse y se escabulle. —Cinco bytes —dice Gheco—. Ni uno más.

#### Imagen
- La puerta de un depósito oscuro de la estación, con un cartel de luz que dice «Nova» y letras chiquitas que se borran a su lado.
- Un orco verde de dientes grandes se escabulle por las sombras; Nova de Cobre y Gheco lo miran irse.

### Micro-misión R01-N01-P6 · Dos renglones en Windows

```meta
lugar: El andén de Windows
personajes: Nova, Sinapsis
carta: WriteFile dos veces | invoke WriteFile, [pantalla], texto, largo, escritos, 0 · una llamada por texto · los renglones terminan en 13, 10
recompensa: xp 15, oro 15
```

#### Escena
—Ahora lo mismo del otro lado —dice Sinapsis—. En el andén de Windows.

#### Gheco sugiere
En Windows, cada texto es un `invoke WriteFile` con la manija `[pantalla]` (entre corchetes: lo que hay guardado ahí), el texto, su largo, `escritos` (donde Windows anota cuántos bytes escribió) y un 0. Los renglones terminan con **13, 10**.

#### Desafío
Agregá el segundo `invoke WriteFile`, el del lema, debajo del primero.

#### Pasos
1. Buscá el comentario `; acá va el WriteFile del lema`.
2. Escribí `invoke WriteFile, [pantalla], lema, largo_lema, escritos, 0`.
3. Tocá **Ejecutar**: dos renglones en la consola de Windows.
4. En **Sistema** vas a ver los dos `WriteFile`, cada uno con su respuesta `TRUE` (salió bien).

#### Código inicial
```asm
format PE console 4.0
entry inicio
include 'win32a.inc'

section '.text' code readable executable
inicio:
        invoke  GetStdHandle, STD_OUTPUT_HANDLE
        mov     [pantalla], eax
        invoke  WriteFile, [pantalla], saludo, largo_saludo, escritos, 0
        ; acá va el WriteFile del lema

fin:
        invoke  ExitProcess, 0

section '.data' data readable writeable
pantalla        dd 0
escritos        dd 0
saludo          db 'Nova: mi primer programa de 32 bits', 13, 10
largo_saludo    = $ - saludo
lema            db 'Sinapsis: cada orden cruza un puente hasta el sistema.', 13, 10
largo_lema      = $ - lema

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Salida esperada
```
Nova: mi primer programa de 32 bits
Sinapsis: cada orden cruza un puente hasta el sistema.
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
        invoke  WriteFile, [pantalla], saludo, largo_saludo, escritos, 0
        invoke  WriteFile, [pantalla], lema, largo_lema, escritos, 0

fin:
        invoke  ExitProcess, 0

section '.data' data readable writeable
pantalla        dd 0
escritos        dd 0
saludo          db 'Nova: mi primer programa de 32 bits', 13, 10
largo_saludo    = $ - saludo
lema            db 'Sinapsis: cada orden cruza un puente hasta el sistema.', 13, 10
largo_lema      = $ - lema

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Al superarla
Los dos andenes muestran lo mismo, cada uno a su manera. —Un sistema escucha números; el otro, nombres de funciones —dice Sinapsis—. Vos ya hablás los dos.

#### Imagen
- Los dos andenes de la estación de luz, uno al lado del otro, con el mismo cartel de dos renglones: uno con letras de terminal verde (Linux) y otro dentro de una ventana de consola (Windows).
- Nova de Cobre en el medio, con un pie en cada andén; Sinapsis flota arriba.

## R01-N02 · Los registros de 32 bits: las luces por dentro

```meta
tipo: tema
criatura: goblin
padre: R01-N01
precio: 0
temas: maq.registros, maq.banderas
usa: maq.numeracion, maq.pila
```

### Crónica

En el cuerpo de bronce, Nova tenía palancas de 16 posiciones. En el guantelete encuentra luces el doble de largas, con una marca a la mitad.

—Son las mismas —dice Sinapsis—, pero estiradas. La parte de abajo es tu vieja palanca: si movés solo esa, la de arriba ni se entera.

### Objetivos

Ver en qué se convirtieron **todos** los registros del 8086: los ocho de uso general, el puntero de
instrucción (`EIP`), las banderas (`EFLAGS`) y los de segmento. Comprobar cómo `EAX` contiene a `AX`,
`AH` y `AL`, cómo se lee la mitad de arriba, cómo se copia un registro chico en uno grande (`movzx`),
cuánto baja `ESP` con un `push` y cómo cambian las banderas con y sin signo.

### Antes de empezar

- El nodo anterior: un programa de 32 bits.
- Del 8086: registros, banderas, hexadecimal y binario.

### Explicación

#### Los ocho registros de uso general
A cada registro de 16 bits se le agregó una **E** (de *extended*) y 16 bits más arriba:

```
        31               16 15        8 7         0
       ┌──────────────────┬────────────┬───────────┐
  EAX  │  (sin nombre)    │     AH     │    AL     │
       └──────────────────┴────────────┴───────────┘
                          └──────── AX ────────────┘
```

| 32 bits | 16 bits | 8 bits | Uso típico (igual que en el 8086) |
|---|---|---|---|
| `EAX` | `AX` | `AH`, `AL` | acumulador: cuentas, resultados, el número de servicio en Linux |
| `EBX` | `BX` | `BH`, `BL` | base: direcciones |
| `ECX` | `CX` | `CH`, `CL` | contador: `loop`, `rep`, corrimientos (`CL`) |
| `EDX` | `DX` | `DH`, `DL` | datos: la mitad alta en `mul` y `div` |
| `ESI` | `SI` | — | índice de origen (*source*) en las copias |
| `EDI` | `DI` | — | índice de destino (*destination*) |
| `EBP` | `BP` | — | base de la pila: las variables de una rutina |
| `ESP` | `SP` | — | tope de la pila: **no se usa para otra cosa** |

Tres cosas para tener claras:

1. **`AX`, `AH` y `AL` son pedazos de `EAX`**, no registros aparte. Escribir en `AL` cambia el byte de abajo de `EAX`; los otros tres quedan como estaban.
2. **La mitad de arriba no tiene nombre.** No existe «`EAH`». Para leerla hay que correrla hacia abajo: `shr eax, 16` (*shift right*, correr a la derecha 16 bits).
3. **Todos sirven para direcciones.** En el 8086 solo `BX`, `SI`, `DI` y `BP` podían ir entre corchetes. En 32 bits, **cualquiera**: `[eax]`, `[ecx + edx*4 + 8]`… (lo vemos en el nodo de los datos).

#### Copiar un registro chico en uno grande: `movzx`
`mov eax, bl` no se puede: los dos lados de un `mov` tienen que tener el mismo tamaño (el goblin). Para copiar un byte en un registro de 32 bits está **`movzx`** (*move with zero extension*, mover extendiendo con ceros): `movzx eax, bl` deja en `EAX` el valor de `BL` y **rellena con ceros** los 24 bits de arriba. (Su hermano `movsx` rellena copiando el signo: lo vemos en la aritmética.)

#### `xchg`: intercambiar
`xchg eax, ebx` (*exchange*) intercambia los dos registros de una vez, sin un tercero de ayuda.

#### El puntero de instrucción: `EIP`
`IP` pasó a ser **`EIP`**: la dirección de la **próxima orden** que va a ejecutar la CPU. No se puede usar con `mov`: cambia solo, con cada orden, y con los saltos, `call` y `ret`. En el tablero lo ves avanzar con cada **Paso**.

#### Las banderas: `EFLAGS`
`FLAGS` pasó a ser **`EFLAGS`** (32 bits), con las mismas banderas en los mismos lugares:

| Bandera | Se prende cuando… | Para qué sirve |
|---|---|---|
| **CF** (*carry*, acarreo) | el resultado **sin signo** no entra (se pasa o pide prestado) | comparar sin signo: `ja`, `jb` |
| **ZF** (*zero*, cero) | el resultado es **cero** | `je`, `jne` |
| **SF** (*sign*, signo) | el bit de arriba del resultado es 1 (**negativo** leído con signo) | `js`, `jns` |
| **OF** (*overflow*, desborde) | el resultado **con signo** no entra | comparar con signo: `jg`, `jl` |
| DF (*direction*) | lo pone el programa (`std`, `cld`) | la dirección de las órdenes de cadena |
| IF (*interrupt*) | lo maneja el sistema | un programa normal no puede cambiarla |

Dos sumas «+ 1», con banderas muy distintas:

- `0xFFFFFFFF + 1`: sin signo es 4.294.967.295 + 1, que no entra en 32 bits → **CF = 1**, y el resultado es 0 → **ZF = 1**. Con signo es −1 + 1 = 0: correcto → **OF = 0**.
- `0x7FFFFFFF + 1`: con signo es 2.147.483.647 + 1, el positivo más grande más uno: no entra → **OF = 1**, y el bit de arriba queda prendido → **SF = 1**. Sin signo es una suma normal → **CF = 0**.

Es la misma CPU haciendo la misma suma: **las banderas no saben si el número tiene signo**. Te dan las dos lecturas y vos elegís cuál mirar.

#### La pila: de a 4 bytes
`SP` pasó a ser **`ESP`**. La pila sigue creciendo **hacia abajo**, pero en 32 bits cada `push` de un registro guarda **4 bytes** (en el 8086, 2). `push al` no existe: la pila trabaja con 16 o 32 bits.

#### Los registros de segmento
`CS`, `DS`, `SS` y `ES` siguen ahí, y aparecieron dos más: `FS` y `GS`. Con memoria plana los carga el sistema y **no se tocan**: si un programa pone cualquier valor en `DS`, la CPU lo rechaza y el programa termina. En un depurador vas a ver `CS = 0x23` y `DS = 0x2B`: no son direcciones, son números de entrada en una tabla que arma el sistema (la GDT, que vas a armar vos en El Despertar).

> **Adelanto de Supernova:** en 64 bits, `EAX` se estira otra vez (`RAX`) y aparecen ocho registros nuevos, `R8` a `R15`.

### Código de ejemplo

```asm
; Los registros de 32 bits: EAX contiene a AX, AH y AL. Mira el tablero con Paso a paso.
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 0x12345678         ; EAX = 12345678h
        mov     al, 0xFF                ; solo el byte de abajo: EAX = 123456FFh
        mov     ah, 0x00                ; el segundo byte: EAX = 123400FFh
        mov     ax, 0xBEEF              ; los 16 de abajo: EAX = 1234BEEFh
        shr     eax, 16                 ; la mitad de arriba baja: EAX = 00001234h

        mov     ebx, esp                ; anotar el tope de la pila
        push    eax                     ; guardar 4 bytes
        sub     ebx, esp                ; cuanto bajo ESP: EBX = 4
        pop     eax

        mov     ecx, 0xFFFFFFFF
        add     ecx, 1                  ; ECX = 0: CF = 1, ZF = 1
fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

### ¿Para qué sirve?

En C, un `int` es un registro de 32 bits y un `char`, uno de 8: cuando C convierte un `char` en `int`, hace un `movzx` o un `movsx`. Y el desborde que ves en `0x7FFFFFFF + 1` es el mismo que hace fallar programas de verdad cuando un contador pasa de 2.147.483.647: en juegos, en relojes, en cuentas bancarias.

### Errores habituales

**Goblin: mezclar tamaños** (`mov eax, bl`):
```
Processed: mov eax, bl
Custom error: operand sizes do not match.
```
Para copiar un registro chico en uno grande: `movzx`.

**Goblin: `push al`.** La pila no trabaja de a un byte:
```
Custom error: invalid operand size.
```

**Goblin: un número que no entra** (`mov al, 300`): `AL` llega hasta 255.
```
Error: value out of allowed range.
```

**Troll: tocar un registro de segmento.** `mov ax, 0x1234` y `mov ds, ax` ensambla bien, pero al ejecutar el programa se corta: la CPU revisa cada valor que se carga en un registro de segmento.

**Ogro: creer que `AL` es un registro aparte.** Guardás algo en `EAX`, después usás `AL` para otra cosa… y el valor de `EAX` cambió.

### Prueba del sello

- ¿Qué relación hay entre `EAX`, `AX`, `AH` y `AL`? ¿Cómo se lee la mitad de arriba de `EAX`?
- ¿Para qué sirve `movzx`? ¿Por qué no alcanza con `mov`?
- `0xFFFFFFFF + 1` y `0x7FFFFFFF + 1`: ¿qué banderas prende cada una y por qué?
- ¿Cuántos bytes baja `ESP` con un `push` de un registro de 32 bits?
- ¿Por qué un programa no debe tocar `DS`?

### Referencias

- [`mov`](https://www.felixcloutier.com/x86/mov) · todas las formas de copiar un dato · referencia de órdenes x86, en inglés
- [Complemento a dos](https://es.wikipedia.org/wiki/Complemento_a_dos) · cómo se guardan los números negativos · Wikipedia

### Micro-misión R01-N02-P1 · La mitad de abajo

```meta
lugar: La sala de los Anillos
personajes: Nova, Sinapsis
carta: AX dentro de EAX | mov ax, valor · cambia solo los 16 bits de abajo de EAX · los de arriba quedan
recompensa: xp 10, oro 10
```

#### Escena
La luz de EAX marca `12345678`. Sinapsis quiere que diga `1234BEEF`. —Sin tocar la mitad de arriba —aclara.

#### Gheco sugiere
`AX` es la **mitad de abajo** de `EAX` (los 16 bits de la derecha, las últimas 4 cifras hexa). Con `mov ax, valor` cambian solo esas cuatro cifras; las cuatro de la izquierda quedan como estaban.

#### Desafío
Con **una sola orden** que use `AX`, hacé que `EAX` quede en `1234BEEFh`.

#### Pasos
1. Buscá `mov ax, ___`.
2. Las cuatro cifras de abajo tienen que ser `BEEF`: escribí `0xBEEF`.
3. Tocá **Paso a paso** y mirá cómo cambian solo las cuatro cifras de la derecha de EAX.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 0x12345678
        mov     ax, ___

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Estado esperado
```
EAX = 1234BEEFh
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 0x12345678
        mov     ax, 0xBEEF

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Al superarla
La mitad de abajo de la luz cambia de color; la de arriba ni se entera. —Como dijo Axón —dice Nova—: la parte de abajo es mi vieja palanca.

#### Imagen
- Una luz larga del guantelete dividida en dos mitades por una marca, la derecha cambiando de color y la izquierda quieta.
- Nova de Cobre la mira de cerca; Sinapsis señala la marca del medio.

### Micro-misión R01-N02-P2 · La mitad sin nombre

```meta
lugar: La sala de los Anillos
personajes: Nova, Gheco
carta: shr | shr eax, 16 · corre EAX 16 bits a la derecha · la mitad de arriba baja y arriba entran ceros
recompensa: xp 10, oro 10
```

#### Escena
—¿Y la mitad de arriba cómo se llama? —pregunta Nova.

—No tiene nombre —dice Gheco—. Pero se la puede hacer bajar.

#### Gheco sugiere
No existe un registro para los 16 bits de arriba de `EAX`. Para leerlos se **corre** el registro a la derecha con **`shr`** (*shift right*): `shr eax, 16` mueve todo 16 lugares; lo de arriba baja a `AX` y arriba entran ceros. Lo que estaba abajo se pierde.

#### Desafío
Completá el `shr` para que la mitad de arriba de `EAX` (`ABCD`) baje: `EAX` tiene que quedar en `0000ABCDh`.

#### Pasos
1. Buscá `shr eax, ___`.
2. Cada cifra hexa son 4 bits; cuatro cifras son 16. Escribí `16`.
3. Tocá **Ejecutar**: EAX = `0000ABCDh`.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 0xABCD1234
        shr     eax, ___

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Estado esperado
```
EAX = 0000ABCDh
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 0xABCD1234
        shr     eax, 16

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Al superarla
Las cuatro cifras de arriba bajan como si se deslizaran por un tobogán. —Ahora tienen nombre —dice Gheco—: se llaman AX.

#### Imagen
- Cuatro cifras de luz deslizándose por un tobogán de neón desde la mitad izquierda de una luz larga a la derecha.
- Gheco se tira detrás de ellas por el tobogán, contento.

### Micro-misión R01-N02-P3 · Un byte en un registro grande

```meta
lugar: La sala de los Anillos
personajes: Nova, Gheco
criatura: goblin
carta: movzx | movzx eax, bl · copia un byte en un registro de 32 bits · rellena con ceros los 24 bits de arriba
recompensa: xp 15, oro 15
```

#### Escena
Un goblin le pasó a Nova una orden que no anda: `mov eax, bl`. —Cajón chico en registro grande —se burla—. No entra, no entra.

#### Gheco sugiere
Los dos lados de un `mov` tienen que tener **el mismo tamaño**. `BL` es de 8 bits y `EAX` de 32: fasm se queja con *operand sizes do not match*. Para copiar un byte en un registro grande está **`movzx`**: copia el byte y rellena con **ceros** los 24 bits de arriba. Así `EAX` queda con el mismo número, sin basura.

#### Desafío
Cambiá la orden para que `EAX` quede con el valor de `BL` (200, que en hexa es `C8`) y ceros arriba, aunque `EAX` empezaba con basura.

#### Pasos
1. Tocá **Ejecutar**: fasm marca la línea del `mov eax, bl`.
2. Cambiá `mov` por `movzx`: queda `movzx eax, bl`.
3. Tocá **Ejecutar**: EAX = `000000C8h`.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 0xFFFFFFFF
        mov     bl, 200
        mov     eax, bl

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Estado esperado
```
EAX = 000000C8h
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 0xFFFFFFFF
        mov     bl, 200
        movzx   eax, bl

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Al superarla
El goblin abre grande los ojos: el byte entró, y arriba quedaron ceros prolijos. Se va refunfuñando.

#### Imagen
- Un goblin verde y flaco con un cajoncito en las manos, sorprendido, frente a una luz larga donde el cajoncito encajó en la punta derecha y el resto quedó en cero.
- Nova de Cobre con el guantelete extendido; Gheco señala los ceros.

### Micro-misión R01-N02-P4 · Intercambio

```meta
lugar: La sala de los Anillos
personajes: Nova, Sinapsis
carta: xchg | xchg eax, ebx · intercambia los dos registros de una vez · sin un tercero de ayuda
recompensa: xp 10, oro 10
```

#### Escena
—Las luces de EAX y EBX quedaron al revés —dice Sinapsis—. Dalas vuelta.

#### Gheco sugiere
Para intercambiar dos registros con `mov` hace falta un tercero de ayuda (`mov ecx, eax`, `mov eax, ebx`, `mov ebx, ecx`). La CPU tiene una orden que lo hace de una: **`xchg`** (*exchange*): `xchg eax, ebx`.

#### Desafío
Intercambiá `EAX` y `EBX` con una sola orden: `EAX` tiene que terminar en 2 y `EBX` en 1.

#### Pasos
1. Buscá el comentario `; acá va el intercambio`.
2. Escribí `xchg eax, ebx`.
3. Tocá **Ejecutar**: EAX = 2 y EBX = 1.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 1
        mov     ebx, 2
        ; acá va el intercambio

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Estado esperado
```
EAX = 2
EBX = 1
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 1
        mov     ebx, 2
        xchg    eax, ebx

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Al superarla
Las dos luces cambian de lugar en un parpadeo. —Una orden, dos movimientos —dice Sinapsis.

#### Imagen
- Dos luces del guantelete cruzándose en el aire como chispas que intercambian lugar.
- Nova de Cobre gira la muñeca; Sinapsis observa.

### Micro-misión R01-N02-P5 · El acarreo

```meta
lugar: El Anillo de las Banderas
personajes: Nova, Sinapsis, Gheco
carta: CF y ZF | 0xFFFFFFFF + 1 = 0 · sin signo no entra: CF = 1 · da cero: ZF = 1 · con signo es -1 + 1: OF = 0
recompensa: xp 15, oro 15
```

#### Escena
Alrededor del Anillo de las Banderas hay cuatro interruptores: CF, ZF, SF y OF. —Prendé CF y ZF a la vez —dice Sinapsis—, con una suma de uno.

#### Gheco sugiere
**CF** (acarreo) se prende cuando el resultado **sin signo** no entra en el registro. **ZF** (cero), cuando el resultado es cero. El número sin signo más grande de 32 bits es `0xFFFFFFFF`: si le sumás 1, da `0x100000000`, que tiene 33 bits. El 1 de adelante se cae (va a CF) y en el registro queda **0**.

#### Desafío
Elegí el valor de `EAX` para que, al sumarle 1, queden **EAX = 0**, **CF = 1** y **ZF = 1** (y OF = 0).

#### Pasos
1. Buscá `mov eax, ___`.
2. Poné el número más grande de 32 bits: `0xFFFFFFFF`.
3. Tocá **Paso a paso** y mirá las banderas después del `add`.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, ___
        add     eax, 1

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Estado esperado
```
EAX = 0
CF = 1
ZF = 1
OF = 0
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 0xFFFFFFFF
        add     eax, 1

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Al superarla
Se prenden dos interruptores: CF y ZF. —Sin signo, se pasó —dice Gheco—. Con signo, −1 + 1 = 0: perfecto. Las dos cosas a la vez.

#### Imagen
- Un anillo de luz con cuatro interruptores grandes rotulados CF, ZF, SF y OF; CF y ZF encendidos en cian.
- Nova de Cobre baja una palanca; Sinapsis y Gheco miran los interruptores.

### Micro-misión R01-N02-P6 · El desborde con signo

```meta
lugar: El Anillo de las Banderas
personajes: Nova, Sinapsis
criatura: ogre
carta: OF y SF | 0x7FFFFFFF + 1 = 0x80000000 · con signo no entra: OF = 1 · el bit de arriba queda en 1: SF = 1 · sin signo, bien: CF = 0
recompensa: xp 15, oro 15
```

#### Escena
—Ahora los otros dos —dice Sinapsis—. OF y SF. También con una suma de uno.

#### Gheco sugiere
Leído **con signo**, el positivo más grande de 32 bits es `0x7FFFFFFF` (2.147.483.647). Si le sumás 1 da `0x80000000`: el bit de arriba se prende y, con signo, eso es **negativo** (−2.147.483.648). El resultado con signo no entra → **OF = 1**; el bit de arriba en 1 → **SF = 1**. Sin signo es una suma común → **CF = 0**.

#### Desafío
Elegí el valor de `EAX` para que, al sumarle 1, queden **EAX = 80000000h**, **OF = 1**, **SF = 1** y **CF = 0**.

#### Pasos
1. Buscá `mov eax, ___`.
2. Poné el positivo con signo más grande: `0x7FFFFFFF`.
3. Tocá **Paso a paso** y mirá las banderas después del `add`.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, ___
        add     eax, 1

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Estado esperado
```
EAX = 80000000h
OF = 1
SF = 1
CF = 0
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 0x7FFFFFFF
        add     eax, 1

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Al superarla
Se prenden OF y SF. —La misma suma, otras banderas —dice Sinapsis—. La CPU no sabe si tu número tiene signo. Te da las dos lecturas, y vos elegís.

#### Imagen
- El mismo anillo de cuatro interruptores, ahora con OF y SF encendidos en violeta, y un ogro grandote y torpe rascándose la cabeza al costado.
- Nova de Cobre señala los interruptores; Sinapsis brilla tranquila.

### Micro-misión R01-N02-P7 · La pila de a cuatro

```meta
lugar: La torre de la estación
personajes: Nova, Gheco
carta: push en 32 bits | push eax · ESP baja 4 bytes · la pila crece hacia abajo
recompensa: xp 10, oro 10
```

#### Escena
—En el Gólem, cada plato de la torre era de 2 bytes —recuerda Nova—. ¿Y acá?

#### Gheco sugiere
Medilo: guardá `ESP` en `EBX` antes del `push`, hacé el `push` y restá: `sub ebx, esp`. Como la pila crece **hacia abajo**, `ESP` queda más chico, y la resta da cuánto bajó.

#### Desafío
Falta el `push`. Completalo para guardar `EAX` en la pila, y así `EBX` termina con cuántos bytes bajó `ESP`.

#### Pasos
1. Buscá `___ eax`, entre `mov ebx, esp` y `sub ebx, esp`.
2. Cambiá `___` por `push`.
3. Tocá **Ejecutar**: EBX tiene que valer 4.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 0x2A
        mov     ebx, esp
        ___     eax
        sub     ebx, esp

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Estado esperado
```
EBX = 4
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 0x2A
        mov     ebx, esp
        push    eax
        sub     ebx, esp

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Al superarla
—Cuatro bytes por plato —dice Nova—. Platos más grandes, para registros más grandes.

#### Imagen
- Una torre de platos de luz dentro de la estación, con platos más anchos que los de bronce del Gólem.
- Nova de Cobre apoya un plato nuevo arriba; Gheco mide la torre con una regla de luz.

## R01-N03 · Hablar con el sistema: pedidos, respuestas y errores

```meta
tipo: tema
criatura: orc
padre: R01-N02
precio: 0
temas: maq.llamadas-sistema, prog.entrada
usa: maq.registros, maq.banderas, maq.saltos
```

### Crónica

Nova manda una chispa por una pista de luz y la ve volver con algo.

—Eso es un pedido —explica Sinapsis—. Vos no tocás la pantalla ni el teclado: se los pedís al guardián del anillo de adentro, el sistema operativo. Él decide, lo hace y te contesta. A veces te contesta que no.

### Objetivos

Entender **cómo un programa le pide cosas al sistema operativo** en Linux y en Windows: qué datos le
pasa, dónde vuelve la respuesta y cómo se entera de que algo salió mal. Leer del teclado con `read` y
con `ReadFile`, reconocer un error (el número negativo de Linux, el `GetLastError` de Windows) y espiar
los pedidos en la bitácora del tablero.

### Antes de empezar

- El primer nodo: `write`, `exit`, `WriteFile` y `ExitProcess`.
- Los registros y la bandera `SF`.
- Del 8086: los saltos condicionales (`jz`, `js`…).

### Explicación

#### Del 8086 a acá: los anillos
En el 8086, `int 21h` era hablar con **DOS**, que no protegía nada: un programa podía escribir directo en
la memoria de video o en cualquier lado. Ahora hay un **sistema operativo** que vive en el **anillo 0**
(el modo con todos los permisos de la CPU) y los programas viven en el **anillo 3**, sin permiso para
tocar el hardware. Para todo lo que sale del programa (pantalla, teclado, archivos, red) hay que
**pedírselo**. Cada pedido cruza del anillo 3 al anillo 0 y vuelve.

#### Linux: los servicios del sistema (*syscalls*)
Cada servicio tiene un **número**, como con `int 21h`. En 32 bits se piden con `int 0x80`:

| Registro | Qué lleva |
|---|---|
| `EAX` | el número de servicio |
| `EBX`, `ECX`, `EDX`, `ESI`, `EDI`, `EBP` | los datos del pedido, en ese orden |
| `EAX` (a la vuelta) | la **respuesta** |

| Nº | Servicio | Datos (`EBX`, `ECX`, `EDX`) | Respuesta en `EAX` |
|---|---|---|---|
| 1 | `exit` | código de salida | — (no vuelve) |
| 3 | `read` | de dónde (0 = teclado), adónde, máximo de bytes | cuántos bytes leyó |
| 4 | `write` | adónde (1 = pantalla), dirección, cantidad | cuántos bytes escribió |
| 5 | `open` | nombre del archivo (terminado en 0), modo | un número de archivo |
| 6 | `close` | número de archivo | 0 |

Los números 0, 1 y 2 se llaman **descriptores**: 0 es la entrada (el teclado), 1 la salida (la pantalla) y 2 la salida de errores. Cuando abrís un archivo, el sistema te da otro número (3, 4…).

**Cómo avisa un error Linux:** la respuesta en `EAX` es un número **negativo**, el número del error con signo menos: `−9` es `EBADF` («ese descriptor no existe»), `−2` es `ENOENT` («ese archivo no existe»). Por eso se pregunta con `test eax, eax` (prende las banderas según `EAX`, sin cambiarlo) y `js` (saltar si dio negativo, es decir, si SF = 1).

#### Leer del teclado
`read` **espera el Enter** y deja en la memoria lo que escribiste, **con el Enter incluido** (el byte 10). En `EAX` vuelve cuántos bytes llegaron: para `Kira` y Enter, 5. Por eso, para quedarse con el nombre solo, se hace `dec eax`.

`nombre rb 64` reserva 64 bytes sin valor inicial (*reserve bytes*): el lugar donde `read` deja lo leído.

#### Windows: funciones de KERNEL32.DLL
| Función | Equivale a | Respuesta en `EAX` |
|---|---|---|
| `GetStdHandle(STD_INPUT_HANDLE)` | el `0` de Linux | la manija del teclado |
| `ReadFile(manija, destino, máximo, &cuántos, 0)` | `read` | 1 si salió bien, 0 si falló |
| `WriteFile(manija, texto, largo, &cuántos, 0)` | `write` | 1 si salió bien, **0 si falló** |
| `GetLastError()` | — | **el número del último error** |

Dos diferencias con Linux:
- La cantidad de bytes no vuelve en `EAX`: Windows la **anota en una variable** que le pasás (`cuantos`). En `EAX` vuelve solo «salió bien» (1, `TRUE`) o «salió mal» (0, `FALSE`).
- El número del error se pide aparte con **`GetLastError`**: `6` es `ERROR_INVALID_HANDLE` («esa manija no existe») y `2` es `ERROR_FILE_NOT_FOUND`.

En Windows, el Enter llega como **dos** bytes (13 y 10): para quedarse con el nombre, `sub eax, 2`.

#### Espiar los pedidos
La pestaña **Sistema** del tablero muestra cada pedido con sus datos y su respuesta, como hace **`strace`** en Linux:
```
write(1, "Como te llamas? ", 16)        = 16
read(0, "Kira\n", 64)                   = 5
write(99, ".", 1)                       = -1 EBADF
```
En tu compu: `strace ./main` en Linux; en Windows, x64dbg o *API Monitor* (lo vemos en el nodo de los depuradores).

### Código de ejemplo

```asm
; Hablar con el sistema (Linux): preguntar el nombre y saludar.
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4                  ; write
        mov     ebx, 1
        mov     ecx, pregunta
        mov     edx, largo_pregunta
        int     0x80

        mov     eax, 3                  ; read
        mov     ebx, 0                  ; 0 = el teclado
        mov     ecx, nombre             ; donde dejar lo que se escriba
        mov     edx, 64                 ; como mucho 64 bytes
        int     0x80
        dec     eax                     ; sin el Enter del final
        mov     [largo_nombre], eax

        mov     eax, 4
        mov     ebx, 1
        mov     ecx, saludo
        mov     edx, largo_saludo
        int     0x80
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, nombre
        mov     edx, [largo_nombre]     ; con corchetes: el VALOR guardado
        int     0x80
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, cierre
        mov     edx, largo_cierre
        int     0x80

        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
pregunta        db 'Como te llamas? '
largo_pregunta  = $ - pregunta
saludo          db 'Bienvenida a la Constelacion, '
largo_saludo    = $ - saludo
cierre          db '.', 10
largo_cierre    = $ - cierre
largo_nombre    dd 0
nombre          rb 64
```

### Entrada de ejemplo

```
Kira
```

### Salida esperada

```
Como te llamas? Bienvenida a la Constelacion, Kira.
```

### ¿Para qué sirve?

`input()` en Python, `scanf` en C y `Console.ReadLine` en C# terminan haciendo este mismo `read` (o `ReadFile`). Y los números de error son los que ves cuando un programa dice «No such file or directory» (es el `ENOENT`, el 2) o «Acceso denegado». Leerlos en la bitácora es la primera herramienta para entender por qué falla un programa que no escribiste vos.

### Errores habituales

**Ogro: no restar el Enter.** Si mostrás el nombre con el largo que devolvió `read`, sale con su Enter y el punto queda en el renglón de abajo.

**Ogro: el Enter de Windows.** En Windows el Enter son **dos** bytes: con `dec eax` queda el 13 pegado al nombre.

**Esqueleto: confundir la dirección con el valor.** `mov edx, largo_nombre` (sin corchetes) pone la **dirección** de la variable, un número enorme; `mov edx, [largo_nombre]` pone **lo que hay guardado**. Con el primero, `write` intenta escribir millones de bytes.

**Orco: no mirar la respuesta.** Si el pedido falló y el programa sigue como si nada, usa datos que no existen. Siempre `test eax, eax` y un salto.

### Prueba del sello

- ¿Qué es el anillo 0 y qué es el anillo 3? ¿Por qué un programa no puede escribir directo en la pantalla?
- En Linux, ¿dónde vuelve la respuesta de un pedido y cómo se reconoce un error?
- ¿Por qué `read` devuelve 5 si escribiste `Kira`? ¿Y `ReadFile`, cuánto?
- ¿Qué hace `test eax, eax`? ¿Y `js`?
- En Windows, ¿cómo se averigua por qué falló una función?

### Referencias

- [`write`](https://man7.org/linux/man-pages/man2/write.2.html) · qué devuelve y qué puede salir mal · el manual de Linux, en inglés
- [`errno`](https://man7.org/linux/man-pages/man3/errno.3.html) · los códigos de error, con su nombre · el manual de Linux, en inglés
- [`GetStdHandle`](https://learn.microsoft.com/es-es/windows/console/getstdhandle) · las manijas de la consola · Microsoft
- [Códigos de error de Windows](https://learn.microsoft.com/es-es/windows/win32/debug/system-error-codes) · qué quiere decir cada número · Microsoft

### Micro-misión R01-N03-P1 · El pedido de leer

```meta
lugar: La Estación del Rayo, la ventanilla
personajes: Nova, Sinapsis
carta: read de Linux | EAX = 3 · EBX = 0 (el teclado) · ECX = adónde · EDX = máximo · vuelve en EAX cuántos bytes leyó, con el Enter
recompensa: xp 15, oro 15
```

#### Escena
En la ventanilla de la estación, una guardiana de luz pregunta el nombre de cada viajero. Nova tiene que escuchar la respuesta.

#### Gheco sugiere
Leer del teclado es el pedido **3** (*read*): en `EBX` va **0** (el teclado), en `ECX` la dirección donde dejar lo que se escriba y en `EDX` el máximo de bytes. El sistema **espera el Enter**. El programa ya tiene todo menos el número del pedido.

#### Desafío
Completá el número del servicio de leer para que el programa pregunte el nombre, lo lea y salude.

#### Pasos
1. Buscá el bloque del `read`, con `mov eax, ___`.
2. El servicio de leer es el 3: cambiá `___` por `3`.
3. Tocá **Ejecutar**. La entrada ya tiene `Kira` (en la pestaña de entrada); si no, escribí un nombre y Enter.
4. Mirá en **Sistema** el `read`: respondió 5, `Kira` más el Enter.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, pregunta
        mov     edx, largo_pregunta
        int     0x80

        mov     eax, ___
        mov     ebx, 0
        mov     ecx, nombre
        mov     edx, 64
        int     0x80
        dec     eax
        mov     [largo_nombre], eax

        mov     eax, 4
        mov     ebx, 1
        mov     ecx, saludo
        mov     edx, largo_saludo
        int     0x80
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, nombre
        mov     edx, [largo_nombre]
        int     0x80
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, cierre
        mov     edx, largo_cierre
        int     0x80

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
pregunta        db 'Como te llamas? '
largo_pregunta  = $ - pregunta
saludo          db 'Bienvenida a la Constelacion, '
largo_saludo    = $ - saludo
cierre          db '.', 10
largo_cierre    = $ - cierre
largo_nombre    dd 0
nombre          rb 64
```

#### Entrada
```
Kira
```

#### Salida esperada
```
Como te llamas? Bienvenida a la Constelacion, Kira.
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, pregunta
        mov     edx, largo_pregunta
        int     0x80

        mov     eax, 3
        mov     ebx, 0
        mov     ecx, nombre
        mov     edx, 64
        int     0x80
        dec     eax
        mov     [largo_nombre], eax

        mov     eax, 4
        mov     ebx, 1
        mov     ecx, saludo
        mov     edx, largo_saludo
        int     0x80
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, nombre
        mov     edx, [largo_nombre]
        int     0x80
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, cierre
        mov     edx, largo_cierre
        int     0x80

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
pregunta        db 'Como te llamas? '
largo_pregunta  = $ - pregunta
saludo          db 'Bienvenida a la Constelacion, '
largo_saludo    = $ - saludo
cierre          db '.', 10
largo_cierre    = $ - cierre
largo_nombre    dd 0
nombre          rb 64
```

#### Al superarla
La guardiana anota el nombre en su libro de luz y sonríe. —Bienvenida —dice—. Kira pasó por acá hace mucho, ¿sabés?

#### Imagen
- La ventanilla de la estación de luz, con una guardiana hecha de luz blanca que anota en un libro flotante.
- Nova de Cobre frente a la ventanilla; Gheco asoma por encima del mostrador.

### Micro-misión R01-N03-P2 · El Enter que sobra

```meta
lugar: La ventanilla
personajes: Nova, Gheco
criatura: ogre
carta: el Enter de read | read cuenta el Enter (byte 10) · dec eax lo descuenta · si no, el punto baja de renglón
recompensa: xp 10, oro 10
```

#### Escena
La guardiana escribe el saludo, pero el punto final quedó solo, en el renglón de abajo. —Algo se coló —dice Gheco—. Algo invisible.

#### Gheco sugiere
`read` devuelve cuántos bytes llegaron **con el Enter** (el byte 10, que baja de renglón). Si mostrás el nombre con ese largo, el Enter sale también y el punto queda abajo. Hay que descontarlo: **`dec eax`** (*decrement*, restar uno) justo después del `int 0x80` del `read`.

#### Desafío
Agregá el `dec eax` que falta para que el saludo y el punto queden en el mismo renglón.

#### Pasos
1. Tocá **Ejecutar** y mirá dónde queda el punto.
2. Buscá el comentario `; acá falta descontar el Enter`.
3. Escribí `dec eax` en ese lugar (antes de `mov [largo_nombre], eax`).
4. Tocá **Ejecutar**: el punto vuelve al renglón del nombre.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 3
        mov     ebx, 0
        mov     ecx, nombre
        mov     edx, 64
        int     0x80
        ; acá falta descontar el Enter
        mov     [largo_nombre], eax

        mov     eax, 4
        mov     ebx, 1
        mov     ecx, nombre
        mov     edx, [largo_nombre]
        int     0x80
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, cierre
        mov     edx, largo_cierre
        int     0x80

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
cierre          db '.', 10
largo_cierre    = $ - cierre
largo_nombre    dd 0
nombre          rb 64
```

#### Entrada
```
Sinapsis
```

#### Salida esperada
```
Sinapsis.
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 3
        mov     ebx, 0
        mov     ecx, nombre
        mov     edx, 64
        int     0x80
        dec     eax
        mov     [largo_nombre], eax

        mov     eax, 4
        mov     ebx, 1
        mov     ecx, nombre
        mov     edx, [largo_nombre]
        int     0x80
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, cierre
        mov     edx, largo_cierre
        int     0x80

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
cierre          db '.', 10
largo_cierre    = $ - cierre
largo_nombre    dd 0
nombre          rb 64
```

#### Al superarla
El punto sube y se acomoda al lado del nombre. —El Enter también es un byte —dice Gheco—. Invisible, pero byte.

#### Imagen
- Un renglón de luz con un nombre y, abajo, un punto solitario que sube flotando a su lugar.
- Gheco empuja el punto hacia arriba; un ogro torpe se aleja con un renglón vacío bajo el brazo.

### Micro-misión R01-N03-P3 · Un pedido equivocado

```meta
lugar: La ventanilla
personajes: Nova, Sinapsis
carta: el error de Linux | si el pedido falla, EAX vuelve negativo · -9 = EBADF: ese descriptor no existe · -9 en hexa es FFFFFFF7
recompensa: xp 15, oro 15
```

#### Escena
—Pedile algo imposible —dice Sinapsis—. Que escriba en un destino que no existe. Quiero que veas cómo dice que no.

#### Gheco sugiere
Los destinos que existen son 0, 1 y 2 (y los archivos que abras). Si le pedís a `write` que escriba en el **99**, el sistema contesta con un número **negativo** en `EAX`: **−9**, que es `EBADF` («ese descriptor no existe»). En el tablero, −9 se ve como `FFFFFFF7h`: así se escriben los negativos en 32 bits (el complemento a dos, como en el 8086).

#### Desafío
Hacé el pedido equivocado: poné **99** como destino del `write`. `EAX` tiene que terminar en −9.

#### Pasos
1. Buscá `mov ebx, ___`.
2. Cambiá `___` por `99`.
3. Tocá **Ejecutar** y mirá EAX: `FFFFFFF7h`.
4. En **Sistema**, el pedido dice `= -1 EBADF` y su explicación.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, ___
        mov     ecx, punto
        mov     edx, 1
        int     0x80
        mov     esi, eax

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
punto   db '.'
```

#### Estado esperado
```
ESI = -9
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, 99
        mov     ecx, punto
        mov     edx, 1
        int     0x80
        mov     esi, eax

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
punto   db '.'
```

#### Al superarla
La chispa vuelve sin nada, y con un número negativo pegado. —Así dice que no Linux —dice Sinapsis—. Sin gritar. Con un número.

#### Imagen
- Una chispa de luz volviendo por una pista con una etiqueta roja que dice −9.
- Nova de Cobre la recibe en la palma del guantelete; Sinapsis lee la etiqueta.

### Micro-misión R01-N03-P4 · ¿Salió bien?

```meta
lugar: La ventanilla
personajes: Nova, Gheco
carta: test y js | test eax, eax · prende las banderas según EAX sin cambiarlo · js salta si dio negativo (SF = 1)
recompensa: xp 15, oro 15
```

#### Escena
—No alcanza con hacer el pedido —dice Gheco—. Hay que mirar qué contestó. Si el programa sigue como si nada, el orco se te come.

#### Gheco sugiere
**`test eax, eax`** compara `EAX` consigo mismo: no cambia nada, pero prende las banderas. Si `EAX` es negativo, prende **SF**. Y **`js`** (*jump if sign*) salta si SF = 1. Así:

```asm
        test    eax, eax
        js      hubo_error
```

Si el pedido salió bien, sigue de largo; si falló, salta a `hubo_error`.

#### Desafío
Completá el salto para que, cuando el `write` falla, el programa vaya a `hubo_error` y muestre el aviso.

#### Pasos
1. Buscá `js ___`, debajo de `test eax, eax`.
2. Cambiá `___` por `hubo_error`, el nombre de la etiqueta.
3. Tocá **Ejecutar**: tiene que salir el aviso.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, 99
        mov     ecx, punto
        mov     edx, 1
        int     0x80
        test    eax, eax
        js      ___
        jmp     fin

hubo_error:
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, aviso
        mov     edx, largo_aviso
        int     0x80

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
punto           db '.'
aviso           db 'El sistema dijo que no: ese destino no existe.', 10
largo_aviso     = $ - aviso
```

#### Salida esperada
```
El sistema dijo que no: ese destino no existe.
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, 99
        mov     ecx, punto
        mov     edx, 1
        int     0x80
        test    eax, eax
        js      hubo_error
        jmp     fin

hubo_error:
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, aviso
        mov     edx, largo_aviso
        int     0x80

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
punto           db '.'
aviso           db 'El sistema dijo que no: ese destino no existe.', 10
largo_aviso     = $ - aviso
```

#### Al superarla
El programa se da cuenta y avisa. —Eso es un programa que se cuida —dice Gheco—. Mira lo que le contestan.

#### Imagen
- Un desvío de vías de luz en la estación: un tren de chispas se va por la vía de la izquierda, hacia un cartel de aviso.
- Gheco mueve la palanca del desvío; Nova de Cobre mira el cartel.

### Micro-misión R01-N03-P5 · El error de Windows

```meta
lugar: El andén de Windows
personajes: Nova, Sinapsis
carta: GetLastError | WriteFile devuelve 0 si falla · invoke GetLastError · el número del error vuelve en EAX · 6 = ERROR_INVALID_HANDLE
recompensa: xp 15, oro 15
```

#### Escena
—Del otro lado, los errores se piden —dice Sinapsis—. Windows no te los da en la respuesta: te dice «salió mal», y si querés saber por qué, preguntás.

#### Gheco sugiere
`WriteFile` devuelve en `EAX` un 1 (`TRUE`) si salió bien y un **0** (`FALSE`) si salió mal. Para saber **por qué**, se llama a **`GetLastError`**, sin datos: el número del último error vuelve en `EAX`. Escribir en la manija 0 (la «nula», que no existe) da el error **6**: `ERROR_INVALID_HANDLE`.

#### Desafío
Después del `WriteFile` equivocado, llamá a `GetLastError` para que `EAX` termine con el número del error.

#### Pasos
1. Buscá el comentario `; acá: preguntarle a Windows por qué falló`.
2. Escribí `invoke GetLastError`.
3. Tocá **Ejecutar**: EAX tiene que valer 6.
4. En **Sistema**, `WriteFile` respondió `FALSE` y `GetLastError`, `6 (ERROR_INVALID_HANDLE)`.

#### Código inicial
```asm
format PE console 4.0
entry inicio
include 'win32a.inc'

section '.text' code readable executable
inicio:
        invoke  WriteFile, 0, punto, 1, cuantos, 0
        ; acá: preguntarle a Windows por qué falló

fin:
        invoke  ExitProcess, 0

section '.data' data readable writeable
cuantos dd 0
punto   db '.'

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Estado esperado
```
EAX = 6
```

#### Solución
```asm
format PE console 4.0
entry inicio
include 'win32a.inc'

section '.text' code readable executable
inicio:
        invoke  WriteFile, 0, punto, 1, cuantos, 0
        invoke  GetLastError

fin:
        invoke  ExitProcess, 0

section '.data' data readable writeable
cuantos dd 0
punto   db '.'

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Al superarla
—Seis —dice Sinapsis—. «Esa manija no existe». Windows lo sabía; solo había que preguntarle.

#### Imagen
- Una ventana de consola flotante en el andén de Windows con un 6 grande y el texto ERROR_INVALID_HANDLE.
- Nova de Cobre levanta la mano para preguntar; Sinapsis responde con un filamento de luz.

### Micro-misión R01-N03-P6 · Leer en Windows

```meta
lugar: El andén de Windows
personajes: Nova, Gheco
carta: ReadFile | invoke ReadFile, [teclado], destino, máximo, cuantos, 0 · Windows anota en cuantos los bytes leídos · el Enter son 13 y 10: sub eax, 2
recompensa: xp 15, oro 15
```

#### Escena
En el andén de Windows, otra guardiana pregunta el nombre. Esta escucha distinto.

#### Gheco sugiere
`ReadFile` lee del teclado (la manija sale de `GetStdHandle, STD_INPUT_HANDLE`). La cantidad de bytes leídos **no vuelve en EAX**: Windows la anota en la variable que le pasás, `cuantos`. Y el Enter, en Windows, son **dos** bytes (13 y 10): para quedarse con el nombre solo hay que restar 2.

#### Desafío
Completá la resta para descontar el Enter de Windows, así el saludo queda en un solo renglón.

#### Pasos
1. Buscá `sub eax, ___`, después de `mov eax, [cuantos]`.
2. El Enter de Windows son dos bytes: cambiá `___` por `2`.
3. Tocá **Ejecutar** con `Kira` en la entrada.

#### Código inicial
```asm
format PE console 4.0
entry inicio
include 'win32a.inc'

section '.text' code readable executable
inicio:
        invoke  GetStdHandle, STD_OUTPUT_HANDLE
        mov     [pantalla], eax
        invoke  GetStdHandle, STD_INPUT_HANDLE
        mov     [teclado], eax
        invoke  WriteFile, [pantalla], pregunta, largo_pregunta, cuantos, 0

        invoke  ReadFile, [teclado], nombre, 64, cuantos, 0
        mov     eax, [cuantos]
        sub     eax, ___
        mov     [largo_nombre], eax

        invoke  WriteFile, [pantalla], saludo, largo_saludo, cuantos, 0
        invoke  WriteFile, [pantalla], nombre, [largo_nombre], cuantos, 0
        invoke  WriteFile, [pantalla], cierre, largo_cierre, cuantos, 0

fin:
        invoke  ExitProcess, 0

section '.data' data readable writeable
pantalla        dd 0
teclado         dd 0
cuantos         dd 0
largo_nombre    dd 0
pregunta        db 'Como te llamas? '
largo_pregunta  = $ - pregunta
saludo          db 'Bienvenida a la Constelacion, '
largo_saludo    = $ - saludo
cierre          db '.', 13, 10
largo_cierre    = $ - cierre
nombre          rb 64

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Entrada
```
Kira
```

#### Salida esperada
```
Como te llamas? Bienvenida a la Constelacion, Kira.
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
        invoke  GetStdHandle, STD_INPUT_HANDLE
        mov     [teclado], eax
        invoke  WriteFile, [pantalla], pregunta, largo_pregunta, cuantos, 0

        invoke  ReadFile, [teclado], nombre, 64, cuantos, 0
        mov     eax, [cuantos]
        sub     eax, 2
        mov     [largo_nombre], eax

        invoke  WriteFile, [pantalla], saludo, largo_saludo, cuantos, 0
        invoke  WriteFile, [pantalla], nombre, [largo_nombre], cuantos, 0
        invoke  WriteFile, [pantalla], cierre, largo_cierre, cuantos, 0

fin:
        invoke  ExitProcess, 0

section '.data' data readable writeable
pantalla        dd 0
teclado         dd 0
cuantos         dd 0
largo_nombre    dd 0
pregunta        db 'Como te llamas? '
largo_pregunta  = $ - pregunta
saludo          db 'Bienvenida a la Constelacion, '
largo_saludo    = $ - saludo
cierre          db '.', 13, 10
largo_cierre    = $ - cierre
nombre          rb 64

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Al superarla
La guardiana de Windows anota el nombre en su libro. —Dos sistemas, dos maneras de escuchar —dice Gheco—. Y vos ya entendés las dos.

#### Imagen
- Una segunda ventanilla, en el andén de Windows, con una guardiana de luz que anota en una ventana flotante.
- Nova de Cobre responde; Gheco cuenta con los dedos: 13, 10.

## R01-N04 · Datos y direcciones: el inventario byte por byte

```meta
tipo: tema
criatura: goblin
padre: R01-N03
precio: 0
temas: maq.memoria, maq.direcciones
usa: maq.registros, maq.numeracion
```

### Crónica

Los cajones del Gólem eran todos iguales: dos bytes cada uno. Acá Nova encuentra cajones de todos los tamaños, uno pegado al otro, en una sola fila que no termina nunca.

—Cada cosa ocupa lo que ocupa —dice Sinapsis—. Si abrís un cajón de cuatro donde guardaste uno de dos, te llevás también lo que había al lado.

### Objetivos

Definir datos de 1, 2, 4 y 8 bytes, entender **cómo quedan en memoria** (*little endian*), leerlos y
escribirlos con el tamaño correcto y recorrer tablas con la dirección completa de 32 bits:
**`[base + índice*escala + desplazamiento]`**. Conocer `lea`, que calcula una dirección sin ir a buscarla.

### Antes de empezar

- Los registros de 32 bits y `movzx`.
- Del 8086: `db`, `dw`, `dup`, arreglos y la diferencia entre dirección y contenido.

### Explicación

#### Las directivas de datos
| Directiva | Tamaño | Nombre | Ejemplo |
|---|---|---|---|
| `db` | 1 byte | *byte* | `pociones db 3` |
| `dw` | 2 bytes | *word* (palabra) | `oro dw 1500` |
| `dd` | 4 bytes | *double word* (palabra doble) | `puntos dd 70000` |
| `dq` | 8 bytes | *quad word* (palabra cuádruple) | `estrellas dq 5` |
| `rb`, `rw`, `rd`, `rq` | 1, 2, 4 u 8 bytes **sin valor** | *reserve* | `nombre rb 64` |

`dup` funciona igual que en el 8086: `db 3 dup (7)` son tres bytes 7. En 32 bits el tamaño natural es **`dd`**: entra justo en un registro. Las cuentas, los contadores y las direcciones van en `dd`.

#### Little endian: el byte de abajo, primero
`puntos dd 70000` guarda 70000 = `0x00011170`. En memoria **no** queda `00 01 11 70`, sino al revés:

```
dirección:   puntos+0   puntos+1   puntos+2   puntos+3
contenido:     0x70       0x11       0x01       0x00
```

El byte **menos** significativo va **primero** (en la dirección más baja). Se llama *little endian* («el extremo chico primero») y es igual que en el 8086. Por eso un `dq` en 32 bits se lee en **dos mitades**: los primeros 4 bytes son la mitad **baja**.

#### Las etiquetas tienen tamaño
Cuando escribís `oro dw 1500`, fasm recuerda que `oro` es un **word**:

| Orden | Qué pasa |
|---|---|
| `mov ax, [oro]` | ✔ los tamaños coinciden (2 y 2) |
| `mov eax, [oro]` | ✘ *operand sizes do not match* |
| `movzx eax, word [oro]` | ✔ lee 2 bytes y completa `EAX` con ceros |
| `mov eax, dword [oro]` | ✔ fasm obedece… y te llevás 2 bytes **del dato de al lado** |
| `mov [oro], 5` | ✔ escribe un word (el tamaño de la etiqueta) |

Ojo con las reservas: **`rb` deja la etiqueta de tamaño byte**. Con `y rb 4`, `mov [y], 5` escribe **un solo byte**. Si querés los 4: `mov dword [y], 5`. Los prefijos de tamaño son `byte`, `word`, `dword` y `qword` (en el 8086 eran `byte ptr`: fasm no usa `ptr`).

#### La dirección completa de 32 bits
En el 8086, entre corchetes solo podían ir `BX`/`BP` y `SI`/`DI`, en combinaciones fijas. En 32 bits, la forma general es:

```
[ base  +  índice * escala  +  desplazamiento ]
   │         │        │           └─ un número fijo (puede ser una etiqueta)
   │         │        └─ 1, 2, 4 u 8
   │         └─ cualquier registro de 32 bits, salvo ESP
   └─ cualquier registro de 32 bits
```

| Dirección | Para qué |
|---|---|
| `[ebx]` | lo que hay en la dirección guardada en `EBX` |
| `[precios + ecx*4]` | el elemento `ECX` de una tabla de `dd` (cada uno ocupa 4) |
| `[ebx + 12]` | el campo que empieza en el byte 12 de una ficha |

La **escala** es lo que hace cómodo recorrer tablas: si cada elemento ocupa 4 bytes, el elemento `i` está en `comienzo + i*4`, y la CPU hace la multiplicación sola.

#### `lea`: calcular la dirección sin ir a buscarla
`lea` (*load effective address*) hace la cuenta de los corchetes y deja **el resultado**, sin leer la memoria:

```asm
mov eax, [precios + 4*4]      ; EAX = lo que HAY en precios[4]
lea eax, [precios + 4*4]      ; EAX = DÓNDE está precios[4]
```

Como solo calcula, también sirve para cuentas rápidas: `lea eax, [ebx + ebx*4]` es `EAX = EBX * 5`, en una sola orden y sin tocar las banderas.

#### Mirar la memoria en el tablero
En la pestaña **Memoria** del tablero ves los bytes de los datos, con su dirección. Los programas de Linux de fasm se cargan desde `0x08048000`, y los de Windows desde `0x00400000`.

### Código de ejemplo

```asm
; Datos y direcciones: tamaños, little endian, tablas y lea. Mira la memoria en el tablero.
format ELF executable 3
entry inicio

segment readable executable
inicio:
        movzx   eax, byte [pociones]    ; 1 byte: EAX = 3
        movzx   ebx, word [oro]         ; 2 bytes: EBX = 1500
        mov     ecx, [puntos]           ; 4 bytes: ECX = 70000
        movzx   edx, byte [puntos]      ; el primer byte de puntos: 0x70 (little endian)

        mov     esi, 4
        mov     edi, [precios + esi*4]  ; precios[4] = 99
        lea     ebp, [precios + esi*4]  ; la DIRECCION de precios[4]
fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
pociones db 3
oro      dw 1500
puntos   dd 70000
precios  dd 10, 20, 35, 50, 99
```

### ¿Para qué sirve?

Un `struct` de C es exactamente una fila de datos de distintos tamaños, y cada campo se lee como `[base + desplazamiento]`. Un arreglo `int a[10]` se recorre con `[a + i*4]`. Y el *little endian* es la razón por la que, al leer un archivo binario o un paquete de red, hay que saber en qué orden vienen los bytes.

### Errores habituales

**Goblin: leer con otro tamaño** (`mov al, [x]` con `x dd 5`):
```
Custom error: operand sizes do not match.
```
Usá `movzx` o un prefijo de tamaño.

**Goblin: una etiqueta sin tamaño** (`sinTam:` y después `mov [sinTam], 5`):
```
Custom error: operand size not specified.
```
Agregá `byte`, `word` o `dword`.

**Ogro: el `rb` que escribe un solo byte.** Con `y rb 4`, `mov [y], 5` no da error y escribe 1 byte.

**Ogro: leer de más.** `mov eax, dword [vida]` con `vida dw 250` seguido de `mana db 40` trae los 2 bytes de `vida`, el de `mana` y lo que siga.

**Ogro: la escala equivocada.** `[precios + ecx*2]` en una tabla de `dd` lee «a caballo» entre dos elementos.

### Prueba del sello

- ¿Cuántos bytes ocupa cada uno: `db`, `dw`, `dd`, `dq`? ¿Qué hace `rb 64`?
- ¿Cómo queda `dd 0x12345678` en memoria, byte por byte?
- ¿Por qué `mov eax, [oro]` da error si `oro` es `dw`? ¿Cómo se arregla?
- ¿Qué partes puede tener una dirección de 32 bits? ¿Para qué sirve la escala?
- ¿Qué diferencia hay entre `mov eax, [x]` y `lea eax, [x]`?

### Referencias

- [Endianness](https://es.wikipedia.org/wiki/Endianness) · por qué los bytes van «al revés» en la memoria · Wikipedia
- [Manual de fasm](https://flatassembler.net/docs.php?article=manual) · las directivas y los formatos · la página oficial, en inglés

### Micro-misión R01-N04-P1 · Al revés en la memoria

```meta
lugar: La fila de cajones
personajes: Nova, Sinapsis
carta: little endian | dd 0x00011170 queda 70 11 01 00 · el byte de abajo, primero · byte [x + 1] es el segundo byte
recompensa: xp 10, oro 10
```

#### Escena
Sinapsis guarda un 70000 en un cajón de cuatro. —Abrí solo el segundo byte —le pide a Nova—. Y decime qué hay.

#### Gheco sugiere
70000 en hexa es `0x00011170`. En memoria queda **al revés**, el byte de abajo primero: `70 11 01 00`. `byte [puntos]` es el primero (`70`), `byte [puntos + 1]` el segundo, y así. `movzx eax, byte [...]` lo trae a EAX con ceros arriba.

#### Desafío
Completá el desplazamiento para leer el **segundo byte** de `puntos`: `EAX` tiene que quedar en `11h`.

#### Pasos
1. Buscá `movzx eax, byte [puntos + ___]`.
2. El primer byte es `+ 0`; el segundo, `+ 1`. Cambiá `___` por `1`.
3. Tocá **Ejecutar**: EAX = `00000011h`. Mirá también la pestaña **Memoria**.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        movzx   eax, byte [puntos + ___]

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
puntos  dd 70000
```

#### Estado esperado
```
EAX = 11h
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        movzx   eax, byte [puntos + 1]

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
puntos  dd 70000
```

#### Al superarla
—Once —dice Nova—. Está en el medio, pero al revés. —Little endian —dice Sinapsis—. La máquina guarda primero lo chico.

#### Imagen
- Una fila de cuatro cajoncitos de luz con los números 70, 11, 01, 00; el segundo abierto y brillando.
- Nova de Cobre sostiene el número 11 en la palma; Sinapsis señala la fila.

### Micro-misión R01-N04-P2 · El cajón de dos

```meta
lugar: La fila de cajones
personajes: Nova, Gheco
criatura: goblin
carta: el tamaño de la etiqueta | oro dw 1500 es un word · mov eax, [oro] no entra · movzx eax, word [oro] lee 2 bytes y rellena con ceros
recompensa: xp 10, oro 10
```

#### Escena
Un goblin cuida el cajón del oro. —Dos bytes —dice—. Y vos querés meterlo en una luz de cuatro. No se puede.

#### Gheco sugiere
`oro dw 1500` es un **word** (2 bytes), y fasm lo recuerda. `mov eax, [oro]` mezcla 4 con 2: error. Para leer un word en un registro de 32 bits, `movzx eax, word [oro]`: lee los 2 bytes y rellena con ceros.

#### Desafío
Arreglá la orden para que `EAX` quede con el oro (1500).

#### Pasos
1. Tocá **Ejecutar**: fasm marca *operand sizes do not match*.
2. Cambiá `mov eax, [oro]` por `movzx eax, word [oro]`.
3. Tocá **Ejecutar**: EAX = 1500 (`000005DCh`).

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, [oro]

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
oro     dw 1500
mana    db 40
```

#### Estado esperado
```
EAX = 1500
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        movzx   eax, word [oro]

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
oro     dw 1500
mana    db 40
```

#### Al superarla
El goblin se rasca la cabeza: el oro entró entero, y arriba quedaron ceros. —Con permiso —dice Nova, y se lleva el cajón.

#### Imagen
- Un goblin flaco con un cajón de dos compartimentos lleno de monedas, frente a una luz larga de cuatro.
- Nova de Cobre toma el cajón; Gheco señala los ceros de la luz.

### Micro-misión R01-N04-P3 · La reserva tramposa

```meta
lugar: La fila de cajones
personajes: Nova, Gheco
criatura: ogre
carta: dword | y rb 4 es de tamaño byte · mov dword [y], valor escribe los 4 bytes
recompensa: xp 15, oro 15
```

#### Escena
—Guardá 100000 en el cajón reservado —dice Gheco—. Tiene lugar para cuatro bytes.

#### Gheco sugiere
`cajon rb 4` reserva 4 bytes, pero la etiqueta queda de tamaño **byte**. `mov [cajon], 100000` intenta escribir un byte, y 100000 no entra: *value out of allowed range*. Hay que decir el tamaño: `mov dword [cajon], 100000`.

#### Desafío
Agregá el prefijo de tamaño para que los 4 bytes de `cajon` queden con 100000.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. Cambiá `mov [cajon], 100000` por `mov dword [cajon], 100000`.
3. Tocá **Ejecutar** y mirá en el estado `dword [cajon]`.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     [cajon], 100000

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
cajon   rb 4
```

#### Estado esperado
```
dword [cajon] = 100000
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     dword [cajon], 100000

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
cajon   rb 4
```

#### Al superarla
Los cuatro compartimentos del cajón se llenan de luz. —Si no le decís el tamaño —dice Gheco—, fasm usa el de la etiqueta. Y la de `rb` es chiquita.

#### Imagen
- Un cajón de cuatro compartimentos que se llena de luz de izquierda a derecha.
- Gheco con una etiqueta en la mano que dice dword; un ogro torpe se aleja.

### Micro-misión R01-N04-P4 · La tabla de precios

```meta
lugar: El mercado de la estación
personajes: Nova, Sinapsis
carta: la escala | [precios + ecx*4] · el elemento ECX de una tabla de dd · cada uno ocupa 4 bytes
recompensa: xp 15, oro 15
```

#### Escena
En el mercado, un cartel de precios: 10, 20, 35, 50 y 99 fotones. —El quinto —dice Sinapsis—. Leelo con la escala justa.

#### Gheco sugiere
En `precios dd 10, 20, 35, 50, 99` cada precio ocupa **4 bytes**. El elemento número `ECX` (contando desde 0) está en `precios + ECX*4`. La **escala** de los corchetes multiplica por vos: `[precios + ecx*4]`. Con una escala equivocada, leés «a caballo» entre dos precios.

#### Desafío
`ECX` vale 4 (el quinto). Completá la escala para que `EAX` quede en 99.

#### Pasos
1. Buscá `mov eax, [precios + ecx*___]`.
2. Cada `dd` ocupa 4 bytes: cambiá `___` por `4`.
3. Tocá **Ejecutar**: EAX = 99 (`00000063h`).

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     ecx, 4
        mov     eax, [precios + ecx*___]

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
precios dd 10, 20, 35, 50, 99
```

#### Estado esperado
```
EAX = 99
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     ecx, 4
        mov     eax, [precios + ecx*4]

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
precios dd 10, 20, 35, 50, 99
```

#### Al superarla
—Noventa y nueve fotones —dice el vendedor, un autómata de luz—. Es el más caro, pero vale cada uno.

#### Imagen
- Un puesto de mercado flotante con un cartel de cinco precios de luz; el quinto, 99, resaltado.
- Nova de Cobre señala el precio; Sinapsis a su lado; un vendedor autómata de luz detrás del mostrador.

### Micro-misión R01-N04-P5 · Escribir en la tabla

```meta
lugar: El mercado de la estación
personajes: Nova, Gheco
carta: escribir en una tabla | mov dword [precios + 2*4], 40 · el tercer elemento (índice 2) · desplazamiento = índice × 4
recompensa: xp 10, oro 10
```

#### Escena
—Bajó el precio del tercero —dice el vendedor—. Ahora vale 40. ¿Me lo cambiás?

#### Gheco sugiere
Los corchetes también sirven para **escribir**. Si la cuenta es fija, fasm la hace al ensamblar: `[precios + 2*4]` es el tercer elemento (índice 2: 0, 1, 2). Con un número hay que decir el tamaño: `dword`.

#### Desafío
Completá el índice para que el **tercer** precio (el 35) pase a valer 40.

#### Pasos
1. Buscá `mov dword [precios + ___*4], 40`.
2. El tercero es el índice 2: cambiá `___` por `2`.
3. Tocá **Ejecutar** y mirá `dword [precios + 8]` en el estado (8 = 2 × 4).

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     dword [precios + ___*4], 40

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
precios dd 10, 20, 35, 50, 99
```

#### Estado esperado
```
dword [precios + 8] = 40
dword [precios + 4] = 20
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     dword [precios + 2*4], 40

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
precios dd 10, 20, 35, 50, 99
```

#### Al superarla
El tercer número del cartel cambia de 35 a 40. —Gracias —dice el vendedor—. Y no tocaste los otros: eso es tener buena puntería.

#### Imagen
- El cartel de precios del mercado con el tercer número cambiando de 35 a 40.
- Gheco apunta con una mira de luz al tercer casillero.

### Micro-misión R01-N04-P6 · lea, la calculadora rápida

```meta
lugar: El mercado de la estación
personajes: Nova, Sinapsis
carta: lea para cuentas | lea eax, [ebx + ebx*4] · EAX = EBX × 5 · calcula sin leer la memoria ni tocar las banderas
recompensa: xp 15, oro 15
```

#### Escena
—Cinco cajas de siete fotones —dice el vendedor—. ¿Cuánto es? Rápido.

#### Gheco sugiere
`lea` hace la cuenta de los corchetes **sin ir a la memoria**: deja el resultado. `[ebx + ebx*4]` es EBX + EBX·4 = EBX · **5**. Así que `lea eax, [ebx + ebx*4]` multiplica por 5 en una sola orden, sin tocar las banderas.

#### Desafío
`EBX` vale 7. Completá la escala para que `lea` deje en `EAX` el valor `EBX × 5` (35).

#### Pasos
1. Buscá `lea eax, [ebx + ebx*___]`.
2. EBX + EBX·4 = EBX·5: cambiá `___` por `4`.
3. Tocá **Ejecutar**: EAX = 35 (`00000023h`).

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     ebx, 7
        lea     eax, [ebx + ebx*___]

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Estado esperado
```
EAX = 35
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     ebx, 7
        lea     eax, [ebx + ebx*4]

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Al superarla
—Treinta y cinco —dice Nova, antes de que el vendedor termine de contar con los dedos.

#### Imagen
- Cinco cajas de luz apiladas, cada una con un 7, y encima un 35 brillando.
- Nova de Cobre responde rápido; el vendedor autómata todavía cuenta con los dedos; Sinapsis sonríe.

### Micro-misión R01-N04-P7 · La ficha del viajero

```meta
lugar: La ventanilla
personajes: Nova, Gheco
carta: campos de una ficha | [ebx + 12] · EBX = dónde empieza la ficha · 12 = dónde empieza el campo · como un struct de C
recompensa: xp 15, oro 15
```

#### Escena
La guardiana de la ventanilla guarda una ficha por viajero: el nombre (12 bytes) y, después, la vida (4 bytes). —Leé la vida de Kira —pide.

#### Gheco sugiere
Una **ficha** es una fila de datos seguidos. Si `EBX` tiene dónde empieza (`mov ebx, ficha`, sin corchetes: la dirección), cada campo está a una distancia fija: el nombre en `[ebx + 0]` y la vida, después de los 12 bytes del nombre, en `[ebx + 12]`. Es lo que hace un `struct` de C por dentro.

#### Desafío
Completá el desplazamiento para leer la **vida** de la ficha: `EAX` tiene que quedar en 250.

#### Pasos
1. Buscá `mov eax, [ebx + ___]`.
2. El nombre ocupa 12 bytes: la vida empieza en el 12. Cambiá `___` por `12`.
3. Tocá **Ejecutar**: EAX = 250.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     ebx, ficha
        mov     eax, [ebx + ___]

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
ficha   db 'Kira', 0, 0, 0, 0, 0, 0, 0, 0
        dd 250
```

#### Estado esperado
```
EAX = 250
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     ebx, ficha
        mov     eax, [ebx + 12]

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
ficha   db 'Kira', 0, 0, 0, 0, 0, 0, 0, 0
        dd 250
```

#### Al superarla
—Doscientos cincuenta de vida —lee la guardiana—. Kira siempre fue dura.

#### Imagen
- Una ficha de luz flotante con dos casilleros: un nombre (Kira) de 12 cuadraditos y un número 250.
- Gheco señala el casillero del número con una flecha que dice +12; Nova de Cobre lee.

## R01-N05 · El pergamino: ver a la CPU con un depurador

```meta
tipo: tema
criatura: ogre
padre: R01-N04
precio: 0
temas: cal.depuracion
usa: maq.registros, maq.memoria, maq.direcciones, maq.llamadas-sistema
```

### Crónica

En el Gólem, el pergamino de la maldición mostraba cada palanca moverse.

—Acá también hay pergamino —dice Sinapsis—, pero ya no es un dibujo: es la máquina de verdad, frenada entre una orden y la siguiente. Podés mirar cada registro y cada byte. Y hoy lo vas a necesitar: alguien dejó un error en el cofre.

### Objetivos

Usar un **depurador** para ejecutar un programa **de a una orden**, mirar los registros y la memoria y
**encontrar un error** que no se ve leyendo el código por arriba. En el tablero con **Paso a paso** y
la bitácora del sistema; en tu compu, con **GDB** (Linux) y **x32dbg** (Windows), paso a paso.

### Antes de empezar

- Los registros, los datos y las tablas con escala.
- Del 8086: el paso a paso del tablero del Gólem.

### Explicación

#### Del tablero al depurador real
El tablero de Nova ya es un depurador: frena entre orden y orden y te muestra todo. En tu compu, el mismo trabajo lo hacen **GDB** (Linux) y **x32dbg** (Windows, viene con x64dbg):

| Tablero | GDB (Linux) | x32dbg (Windows) |
|---|---|---|
| **Paso** | `stepi` (o `si`) | **F7** |
| **Paso** sobre un `call` (sin entrar) | `nexti` (o `ni`) | **F8** |
| ejecutar hasta el final | `continue` (o `c`) | **F9** |
| frenar en un lugar | `break *dirección` | **F2** sobre la orden |
| los registros | `info registers` | el panel de la derecha |
| la memoria | `x/…` | el panel *Dump* |
| la pila | `x/8xw $esp` | el panel de abajo a la derecha |
| la bitácora del sistema | `strace` (otro programa) | *API Monitor* (otro programa) |

#### Sin nombres: todo por dirección
fasm no guarda los nombres de tus etiquetas dentro del ejecutable: no hay «información de depuración». El depurador no sabe que `0x080490fb` se llamaba `tesoros`: ve **direcciones**. Al principio cuesta; después es una ventaja, porque así se ven **todos** los programas, incluidos los que no escribiste vos.

#### El método para cazar un error
1. **Saber qué tendría que pasar.** Antes de mirar, decí qué valor esperás en cada paso («después del segundo `add`, EAX tiene que valer 300»).
2. **Avanzar de a una** y comparar lo que esperabas con lo que ves.
3. **La primera orden donde no coincide** es donde está el error (o justo antes).
4. Mirá los datos que usa esa orden: el registro, la dirección, los bytes de la memoria.

Un depurador **no arregla nada**: te muestra la primera diferencia entre lo que pensabas y lo que pasa.

#### La cacería en Linux, con GDB, paso a paso
1. Instalalo: `sudo apt install gdb`.
2. Ensamblá el programa del cofre (el código de ejemplo de este nodo) y abrilo: `fasm cofre.asm cofre` y `gdb -q ./cofre`.
3. Dos ajustes, para ver las órdenes como las escribimos (podés guardarlos en el archivo `~/.gdbinit`):
   ```
   (gdb) set disassembly-flavor intel
   (gdb) set pagination off
   ```
   Sin el primero, GDB usa la notación AT&T (`mov $0x4,%eax`), con los operandos al revés.
4. Arrancá y frená en la primera orden: `starti`. Dice `0x080480b4 in ?? ()`: `??` es «no sé cómo se llama», porque no hay nombres.
5. Mirá el código que viene: `x/12i $pc` («examiná 12 instrucciones desde `$pc`», que es `EIP`). La flecha `=>` marca la próxima. Donde escribiste `tesoros + ecx*2`, GDB muestra `ecx+ecx*1+0x80490fb`: fasm codificó `ecx*2` como `ecx + ecx`, y `tesoros` es la dirección `0x80490fb`.
6. Avanzá con `stepi` y mirá los registros con `info registers eax ecx`. Después del primer `add`, EAX = 100. Bien. Después del segundo, **13107300** en vez de 300: ahí está el error.
7. Mirá la memoria: `x/4dw 0x80490fb` muestra `100 200 300 400` (los tesoros están bien). Byte por byte, `x/16xb 0x80490fb`. Con ECX = 1, la orden lee desde `0x80490fb + 2` y trae la mitad de un tesoro y la mitad del otro.
8. Un punto de parada: `break *0x80480da` (la dirección del `shr`) y `continue` frena justo ahí.
9. Para salir: `kill` y `quit`.

> GDB tiene un modo con ventanas: `layout asm` y `layout regs` (los registros que cambian se resaltan). Se sale con `tui disable`.

#### La cacería en Windows, con x32dbg, paso a paso
1. Bajá x64dbg de <https://x64dbg.com>, descomprimilo en una carpeta y listo: no se instala.
2. x64dbg trae **dos** depuradores: `release\x32\x32dbg.exe` para programas de **32 bits** (los de esta región) y `x64dbg.exe` para los de 64. Con el de 64, un programa de 32 bits no carga.
3. Ensamblá la versión de Windows del cofre: `fasm cofre.asm cofre.exe`. Abrí `x32dbg.exe` → *File → Open* → `cofre.exe`.
4. Frena primero en el **System breakpoint** (código de Windows que prepara el programa). Apretá **F9** una vez y frena en el **EntryPoint**: tu `inicio`. Las direcciones empiezan cerca de `00401000`.
5. **F7** ejecuta una orden; el registro que cambió se pinta de rojo. Avanzá hasta después del segundo `add` y mirá EAX.
6. Clic derecho sobre la orden del `add` → *Follow in Dump* → la dirección: el panel *Dump* muestra los bytes `64 00 00 00 C8 00…`.
7. Clic sobre el `shr` y **F2** pone un punto de parada (se marca en rojo); **F9** corre hasta ahí.

### Código de ejemplo

```asm
; El cofre: suma cuatro tesoros y divide por 4. Tendria que dar 250... y no da.
; Cazalo con Paso a paso: mira EAX despues de cada add.
format ELF executable 3
entry inicio

segment readable executable
inicio:
        xor     eax, eax                ; EAX = 0: aca se acumula la suma
        mov     ecx, 0                  ; ECX = numero de tesoro
        add     eax, [tesoros + ecx*2]  ; sumar el tesoro ECX
        inc     ecx
        add     eax, [tesoros + ecx*2]
        inc     ecx
        add     eax, [tesoros + ecx*2]
        inc     ecx
        add     eax, [tesoros + ecx*2]
        shr     eax, 2                  ; dividir por 4 (correr 2 bits)
fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
tesoros dd 100, 200, 300, 400
```

### ¿Para qué sirve?

Todo programador profesional usa un depurador todos los días: en Visual Studio, en VS Code, en el navegador. Los de C, C# o Python muestran tus nombres porque el compilador guarda información de depuración; por debajo, hacen exactamente esto. Y los que analizan programas sin el código fuente (para encontrar un virus, o para entender cómo funciona algo) trabajan siempre así: por dirección, de a una orden.

### Errores habituales

**Slime: en GDB, `break inicio`.** Responde `Function "inicio" not defined.` No hay nombres: los puntos de parada van con asterisco y dirección, `break *0x80480da`. Si pregunta *Make breakpoint pending…*, respondé `n`.

**Goblin: abrir un programa de 32 bits con `x64dbg.exe`.** No lo carga: usá `x32dbg.exe`.

**Ogro: confundir la notación.** Sin `set disassembly-flavor intel`, GDB muestra `add 0x80490fb(%ecx,%ecx,1),%eax`: la misma orden, con el destino a la derecha.

**Troll: `stepi` dentro de una rutina.** Si das `stepi` sobre un `call`, entrás a la rutina y puede ser largo. `nexti` (o **F8** en x32dbg) ejecuta el `call` entero y frena a la vuelta.

### Prueba del sello

- ¿Qué es un depurador? ¿Qué diferencia hay entre `stepi` y `nexti`?
- ¿Por qué GDB muestra direcciones y no los nombres de tus etiquetas?
- ¿Cuál es el método para encontrar un error con el paso a paso?
- ¿Para qué sirve un punto de parada?
- ¿Por qué hay que usar `x32dbg` y no `x64dbg` para los programas de esta región?

### Referencias

- [Manual de GDB](https://sourceware.org/gdb/current/onlinedocs/gdb.html/) · el depurador de Linux, en inglés
- [x64dbg](https://x64dbg.com/) · un depurador gratuito para Windows, con ventanas · la página oficial, en inglés

### Micro-misión R01-N05-P1 · El cofre

```meta
lugar: La cámara del cofre
personajes: Nova, Sinapsis
criatura: ogre
carta: cazar con el paso a paso | decí qué esperás · avanzá de a una · la primera orden que no coincide es el error
recompensa: xp 20, oro 20
item: Pergamino de Sinapsis
```

#### Escena
El cofre de la Constelación tiene cuatro tesoros: 100, 200, 300 y 400. El promedio tendría que ser 250, pero el cofre dice un número absurdo.

—No lo arregles leyendo —dice Sinapsis—. Cazalo.

#### Gheco sugiere
Usá el método: **antes** de cada paso, decí qué esperás. Después del primer `add`, EAX = 100; después del segundo, 300. Tocá **Paso a paso** y mirá EAX: el primer número que no coincide te dice dónde está el error. Después mirá la dirección que usa esa orden. Pista: cada tesoro es un `dd`.

#### Desafío
Encontrá el error con **Paso a paso** y arreglalo: al llegar a `fin:`, `EAX` tiene que valer el promedio, 250.

#### Pasos
1. Tocá **Paso a paso** y avanzá hasta después del segundo `add`: EAX no vale 300.
2. Esa orden lee `[tesoros + ecx*2]`, con ECX = 1: la dirección `tesoros + 2`, en el medio del primer tesoro.
3. Cada tesoro ocupa 4 bytes: la escala tiene que ser `4`. Cambiá los cuatro `ecx*2` por `ecx*4`.
4. Tocá **Ejecutar**: EAX = 250 (`000000FAh`).

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        xor     eax, eax
        mov     ecx, 0
        add     eax, [tesoros + ecx*2]
        inc     ecx
        add     eax, [tesoros + ecx*2]
        inc     ecx
        add     eax, [tesoros + ecx*2]
        inc     ecx
        add     eax, [tesoros + ecx*2]
        shr     eax, 2

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
tesoros dd 100, 200, 300, 400
```

#### Estado esperado
```
EAX = 250
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        xor     eax, eax
        mov     ecx, 0
        add     eax, [tesoros + ecx*4]
        inc     ecx
        add     eax, [tesoros + ecx*4]
        inc     ecx
        add     eax, [tesoros + ecx*4]
        inc     ecx
        add     eax, [tesoros + ecx*4]
        shr     eax, 2

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
tesoros dd 100, 200, 300, 400
```

#### Al superarla
El cofre se abre con un clic. Adentro, enrollado, hay un pergamino de luz: el **Pergamino de Sinapsis**, que muestra cada orden de cualquier programa. —Ahora podés ver todo —dice Sinapsis—. Hasta lo que no escribiste vos.

#### Imagen
- Una cámara oscura con un cofre de cobre abierto, de donde sale un pergamino de luz cian desenrollándose con renglones de órdenes.
- Nova de Cobre sostiene el pergamino; Sinapsis ilumina la cámara.

### Micro-misión R01-N05-P2 · Dirección o contenido

```meta
lugar: La cámara del cofre
personajes: Nova, Gheco
criatura: skeleton
carta: con y sin corchetes | mov eax, tesoro = la dirección (un número grande) · mov eax, [tesoro] = lo que hay guardado
recompensa: xp 10, oro 10
```

#### Escena
El segundo cofre tendría que dar 100. Da un número enorme, de ocho cifras.

#### Gheco sugiere
Hacé **Paso a paso** y mirá EAX después del primer `mov`: tiene un número como `0804909Ch`. Eso es una **dirección**: dónde está guardado el tesoro, no el tesoro. `mov eax, tesoro` (sin corchetes) trae la dirección; `mov eax, [tesoro]` (con corchetes), lo que hay guardado ahí.

#### Desafío
Arreglá la orden para que `EAX` quede con el **valor** del tesoro (100), no con su dirección.

#### Pasos
1. Tocá **Paso a paso** y mirá EAX: una dirección.
2. Cambiá `mov eax, tesoro` por `mov eax, [tesoro]`.
3. Tocá **Ejecutar**: EAX = 100.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, tesoro

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
tesoro  dd 100
```

#### Estado esperado
```
EAX = 100
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, [tesoro]

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
tesoro  dd 100
```

#### Al superarla
—La dirección es el mapa —dice Gheco—. Los corchetes son ir a buscar el tesoro.

#### Imagen
- Un mapa de luz con una equis y, al lado, un cofre abierto con un 100 adentro.
- Gheco señala el mapa y después el cofre; un esqueleto con una dirección escrita en la frente se desarma al fondo.

### Micro-misión R01-N05-P3 · El byte pisado

```meta
lugar: La cámara del cofre
personajes: Nova, Sinapsis
criatura: ogre
carta: escribir de más | mov dword [vida], eax con vida dw pisa los 2 bytes de al lado · escribí con el tamaño justo: mov [vida], ax
recompensa: xp 15, oro 15
```

#### Escena
La ficha de Nova tiene la vida (2 bytes) y, pegado, el maná (1 byte). Después de curarse, el maná quedó en cero.

#### Gheco sugiere
Mirá la pestaña **Memoria** con **Paso a paso**: `mov dword [vida], eax` escribe **4 bytes**, pero `vida` ocupa 2. Los otros dos van a parar al maná (y a lo que sigue). Hay que escribir con el tamaño justo: `mov [vida], ax` (AX es la mitad de abajo de EAX, 2 bytes).

#### Desafío
Arreglá la orden para que la vida quede en 250 **sin pisar** el maná, que tiene que seguir en 40.

#### Pasos
1. Tocá **Paso a paso** y mirá `mana` en la memoria después del `mov`: se puso en 0.
2. Cambiá `mov dword [vida], eax` por `mov [vida], ax`.
3. Tocá **Ejecutar**: `word [vida]` = 250 y `byte [mana]` = 40.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 250
        mov     dword [vida], eax

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
vida    dw 100
mana    db 40
```

#### Estado esperado
```
word [vida] = 250
byte [mana] = 40
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 250
        mov     [vida], ax

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
vida    dw 100
mana    db 40
```

#### Al superarla
El maná vuelve a brillar. —Escribir de más es como gritar en una biblioteca —dice Sinapsis—: molestás a los de al lado.

#### Imagen
- Dos frascos de luz pegados, uno rojo (vida) que se llena y uno azul (maná) que se mantiene lleno.
- Nova de Cobre con el guantelete sobre el frasco rojo; un ogro se va con las manos vacías.

### Micro-misión R01-N05-P4 · La bitácora no miente

```meta
lugar: La Estación del Rayo
personajes: Nova, Gheco
criatura: orc
carta: leer la bitácora | la pestaña Sistema muestra cada pedido con sus datos · -14 EFAULT = una dirección que no existe · como strace
recompensa: xp 15, oro 15
```

#### Escena
El cartel de la estación no muestra nada. El programa termina sin error, pero mudo.

#### Gheco sugiere
Cuando el programa no muestra nada, mirá la pestaña **Sistema** (la bitácora, como `strace` en Linux): ahí está el `write` con los datos que recibió el sistema y su respuesta. Si los datos están cruzados, el sistema contesta con un error: **−14** es `EFAULT` («esa dirección no existe»). Recordá el orden: `ECX` es la **dirección** del texto y `EDX`, **cuántos** bytes.

#### Desafío
Mirá la bitácora, encontrá qué datos están cruzados y arreglalos para que salga el mensaje.

#### Pasos
1. Tocá **Ejecutar** y abrí la pestaña **Sistema**: el `write` respondió `-14 EFAULT`.
2. Fijate los datos: la dirección y el largo están al revés.
3. Cambiá a `mov ecx, mensaje` y `mov edx, largo`.
4. Tocá **Ejecutar**: aparece el mensaje.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, largo
        mov     edx, mensaje
        int     0x80

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
mensaje db 'La bitacora no miente', 10
largo   = $ - mensaje
```

#### Salida esperada
```
La bitacora no miente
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
mensaje db 'La bitacora no miente', 10
largo   = $ - mensaje
```

#### Al superarla
El cartel se enciende. —Si el programa no habla —dice Gheco—, preguntale al sistema qué le pidió.

#### Imagen
- Un libro de bitácora de luz abierto en el aire, con renglones de pedidos y uno marcado en rojo con −14.
- Gheco lee el libro con una lupa; Nova de Cobre mira el cartel que se enciende.

### Micro-misión R01-N05-P5 · La manija perdida

```meta
lugar: El andén de Windows
personajes: Nova, Sinapsis
carta: guardar la respuesta | GetStdHandle devuelve la manija en EAX · si no se guarda, WriteFile recibe 0 · la bitácora dice FALSE
recompensa: xp 15, oro 15
```

#### Escena
Del lado de Windows, el mismo problema: el programa no escribe nada.

#### Gheco sugiere
Abrí la pestaña **Sistema**: `GetStdHandle` devolvió una manija, pero `WriteFile` recibió **0** (la manija nula) y respondió `FALSE`. La respuesta de una función vuelve en **EAX**, y si no se guarda, se pierde: falta `mov [pantalla], eax` justo después de `GetStdHandle`.

#### Desafío
Guardá la manija que devuelve `GetStdHandle` en `pantalla`, para que `WriteFile` la use.

#### Pasos
1. Tocá **Ejecutar** y mirá **Sistema**: `WriteFile(0, …) = FALSE`.
2. Buscá el comentario `; la respuesta de GetStdHandle se pierde`.
3. Escribí ahí `mov [pantalla], eax`.
4. Tocá **Ejecutar**: aparece el mensaje.

#### Código inicial
```asm
format PE console 4.0
entry inicio
include 'win32a.inc'

section '.text' code readable executable
inicio:
        invoke  GetStdHandle, STD_OUTPUT_HANDLE
        ; la respuesta de GetStdHandle se pierde
        invoke  WriteFile, [pantalla], mensaje, largo, escritos, 0

fin:
        invoke  ExitProcess, 0

section '.data' data readable writeable
pantalla dd 0
escritos dd 0
mensaje  db 'La manija aparecio', 13, 10
largo    = $ - mensaje

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Salida esperada
```
La manija aparecio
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
        invoke  WriteFile, [pantalla], mensaje, largo, escritos, 0

fin:
        invoke  ExitProcess, 0

section '.data' data readable writeable
pantalla dd 0
escritos dd 0
mensaje  db 'La manija aparecio', 13, 10
largo    = $ - mensaje

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc'
```

#### Al superarla
—Windows te la dio —dice Sinapsis—. Solo había que guardarla. Las respuestas vuelven una vez: si no las agarrás, se van.

#### Imagen
- Una llave de luz (la manija) cayendo al vacío desde el andén de Windows, y la mano del guantelete atrapándola a tiempo.
- Nova de Cobre atrapa la llave; Sinapsis asiente.

## R01-N06 · Aritmética y banderas: la balanza de Sinapsis

```meta
tipo: tema
criatura: ogre
padre: R01-N05
precio: 0
temas: prog.operadores, maq.banderas
usa: maq.registros, prog.bits
```

### Crónica

Sinapsis arma una balanza de luz con dos platillos.

—Una cuenta siempre da un resultado —dice—. Pero el mismo resultado se puede leer de dos maneras: con signo o sin signo. La balanza no sabe cuál querés. Vos sí tenés que saberlo.

### Objetivos

Hacer cuentas de 32 bits: sumar, restar y cambiar el signo; multiplicar con `mul` e `imul` (sus tres
formas) y dividir con `div` e `idiv` sin que el programa se caiga (`xor edx, edx` y `cdq`). Agrandar
valores con `movzx` y `movsx`, dividir con signo con `sar` y sumar números más grandes que un registro
con `adc`.

### Antes de empezar

- Las banderas CF, ZF, SF y OF (el nodo de los registros).
- Del 8086: `add`, `sub`, `inc`, `dec`, `neg`, `mul`, `div` y el *Divide overflow*.

### Explicación

#### Del 8086 a acá
| Operación | 8086 | 32 bits |
|---|---|---|
| `add`, `sub`, `inc`, `dec`, `neg` | con 16 bits | igual, con 32 |
| `mul bx` | `DX:AX = AX * BX` | `mul ebx` → **`EDX:EAX = EAX * EBX`** |
| `div bx` | `AX = DX:AX / BX`, `DX = resto` | `div ebx` → **`EAX = EDX:EAX / EBX`, `EDX = resto`** |
| `imul` | solo con un operando | también **`imul eax, ebx`** y **`imul eax, ebx, 10`** |
| `cwd` | extiende el signo de `AX` a `DX` | **`cdq`**: de `EAX` a `EDX` |
| `movzx`, `movsx` | no existían | agrandar con ceros o con el signo |

#### Suma, resta y el signo
La CPU hace **una sola cuenta** y prende las banderas para las dos lecturas: `100 − 250` con signo es **−150**; sin signo, el mismo patrón de bits es 4.294.967.146. `neg eax` cambia el signo (calcula `0 − EAX`). `inc` y `dec` **no tocan CF**.

#### Multiplicar: `mul` e `imul`
**`mul operando`** (sin signo) multiplica `EAX` por el operando y deja un resultado de **64 bits** en **`EDX:EAX`**: EDX la mitad alta, EAX la baja. 70000 × 70000 = 4.900.000.000, que no entra en 32 bits: queda `EDX = 1` y `EAX = 0x24101100`. `mul` no acepta un número fijo (`mul 5` no existe).

**`imul`** es la multiplicación **con signo**, con tres formas:

| Forma | Hace |
|---|---|
| `imul ebx` | `EDX:EAX = EAX * EBX` (como `mul`, con signo) |
| `imul eax, ebx` | `EAX = EAX * EBX` (lo que no entra se pierde) |
| `imul eax, ebx, 10` | `EAX = EBX * 10`, con un número fijo |

#### Dividir: `div` e `idiv`
**`div operando`** divide el número de 64 bits **`EDX:EAX`**: deja el **cociente en EAX** y el **resto en EDX**. La trampa es la del 8086: **EDX es parte del dividendo**. Si tiene basura, el número es enorme, el cociente no entra, y el programa **se cae** (Linux: *Floating point exception*; Windows: *Integer divide by zero*). Antes de cada `div`:

```asm
xor  edx, edx        ; EDX = 0 (xor de un registro consigo mismo da 0)
div  ebx
```

Para **`idiv`** (con signo), si EAX es negativo, EDX tiene que ser `0xFFFFFFFF`. Eso hace **`cdq`** (*convert double to quad*): copia el bit de signo de EAX en todo EDX. El resto de `idiv` tiene el signo del dividendo: −1000 / 7 da −142, resto −6.

#### Agrandar valores: `movzx` y `movsx`
| Orden | Rellena con | El byte `0xFB` queda |
|---|---|---|
| `movzx eax, byte [x]` | ceros | `0x000000FB` = **251** |
| `movsx eax, byte [x]` | copias del bit de signo | `0xFFFFFFFB` = **−5** |

#### Correr bits para multiplicar y dividir
`shl eax, n` multiplica por 2ⁿ; `shr eax, n` divide por 2ⁿ **sin signo** (mete ceros por arriba); **`sar eax, n`** divide por 2ⁿ **con signo** (repite el bit de signo). Con −100 y 2 bits: `sar` da −25 y `shr`, 1.073.741.799.

#### Números más grandes que un registro: `adc`
Para sumar números de 64 bits con registros de 32, se suman de a mitades, como a mano: las bajas con `add` (si se pasan, queda **CF = 1**) y las altas con **`adc`** (*add with carry*), que suma **también el acarreo**. `sbb` hace lo mismo para restar.

### Código de ejemplo

```asm
; La balanza de Sinapsis: cuentas de 32 bits. Mira los registros y las banderas con Paso a paso.
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 70000
        mov     ebx, 70000
        mul     ebx                     ; EDX:EAX = 4900000000 = 1:24101100h

        mov     eax, 1000
        xor     edx, edx                ; EDX = 0 antes de dividir
        mov     ebx, 7
        div     ebx                     ; EAX = 142, EDX = 6

        mov     eax, -1000
        cdq                             ; EDX:EAX = -1000 en 64 bits
        idiv    ebx                     ; EAX = -142, EDX = -6
fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

### ¿Para qué sirve?

En C, `a * b` con `int` es un `imul eax, ebx`, y `a / b` un `cdq` y un `idiv`; con `unsigned`, `mul` y `div`. La diferencia entre `sar` y `shr` es la que hay entre `int` y `unsigned` cuando corrés bits. Y `adc` es como se suman números de 64 bits en una máquina de 32, o los números gigantes de la criptografía.

### Errores habituales

**Orco: dividir con basura en EDX.** El programa se cae con *Floating point exception* (Linux) o *Integer divide by zero* (Windows). Siempre `xor edx, edx` (o `cdq`) antes de dividir.

**Goblin: `mul 5`.** `mul` no acepta un número fijo: ponelo en un registro o usá `imul eax, eax, 5`.

**Ogro: `shr` con un negativo.** Divide como si fuera un positivo enorme. Con signo, `sar`.

**Ogro: `movzx` con un negativo.** Un byte −5 queda en 251. Con signo, `movsx`.

**Ogro: el resultado de `mul` en dos partes.** Si el resultado no entra en EAX, la mitad alta está en EDX: mirá las dos.

### Prueba del sello

- ¿Dónde deja `mul ebx` el resultado? ¿Y `div ebx`, el cociente y el resto?
- ¿Por qué hay que poner `EDX` en 0 antes de `div`? ¿Qué hace `cdq` y cuándo se usa?
- ¿Qué diferencia hay entre `movzx` y `movsx`? ¿Y entre `shr` y `sar`?
- ¿Para qué sirve `adc`?

### Referencias

- [`div`](https://www.felixcloutier.com/x86/div) · qué hay en EDX:EAX antes y después · referencia de órdenes x86, en inglés
- [Todas las órdenes x86](https://www.felixcloutier.com/x86/) · una ficha por cada orden, con las banderas que cambia, en inglés

### Micro-misión R01-N06-P1 · La resta con signo

```meta
lugar: La balanza de Sinapsis
personajes: Nova, Sinapsis
carta: el signo de una resta | 100 - 250 = -150 (FFFFFF6A) · SF = 1: negativo con signo · CF = 1: sin signo pidió prestado
recompensa: xp 10, oro 10
```

#### Escena
—Tenés 100 fotones y gastás 250 —dice Sinapsis—. ¿Cuánto te queda?

#### Gheco sugiere
`sub eax, 250` resta. Con signo, 100 − 250 = **−150**, que en 32 bits se ve como `FFFFFF6Ah` (el complemento a dos). **SF** se prende porque el resultado es negativo con signo, y **CF**, porque sin signo «se pidió prestado» (100 es menor que 250).

#### Desafío
Completá la resta para que `EAX` quede en −150, con SF = 1 y CF = 1.

#### Pasos
1. Buscá `sub eax, ___`.
2. Cambiá `___` por `250`.
3. Tocá **Ejecutar**: EAX = `FFFFFF6Ah`, SF = 1 y CF = 1.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 100
        sub     eax, ___

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Estado esperado
```
EAX = -150
SF = 1
CF = 1
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 100
        sub     eax, 250

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Al superarla
—Menos ciento cincuenta —dice Nova—. Debo fotones.

—O tenés 4.294.967.146 —dice Sinapsis—, según cómo lo mires. Los bits son los mismos.

#### Imagen
- Una balanza de luz con dos platillos: uno con 100 fotones y otro con 250, inclinada.
- Nova de Cobre la mira, pensativa; Sinapsis sostiene la balanza con un filamento.

### Micro-misión R01-N06-P2 · La multiplicación grande

```meta
lugar: La balanza de Sinapsis
personajes: Nova, Gheco
carta: mul | mul ebx · EDX:EAX = EAX × EBX · el resultado tiene 64 bits: EDX es la mitad alta
recompensa: xp 15, oro 15
```

#### Escena
—70000 estrellas por 70000 planetas —dice Gheco—. Ese número no entra en una sola luz.

#### Gheco sugiere
`mul ebx` multiplica `EAX` por `EBX` sin signo y deja el resultado de **64 bits** en **EDX:EAX**: la mitad alta en EDX y la baja en EAX. 70000 × 70000 = 4.900.000.000 = `0x1_24101100`. `mul` solo multiplica a EAX, y el otro número tiene que estar en un registro (o en la memoria).

#### Desafío
Completá el `mul` para multiplicar EAX por EBX: tiene que quedar `EDX = 1` y `EAX = 24101100h`.

#### Pasos
1. Buscá `mul ___`.
2. El otro número está en EBX: cambiá `___` por `ebx`.
3. Tocá **Ejecutar** y mirá EDX y EAX.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 70000
        mov     ebx, 70000
        mul     ___

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Estado esperado
```
EDX = 1
EAX = 24101100h
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 70000
        mov     ebx, 70000
        mul     ebx

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Al superarla
Dos luces se prenden juntas para sostener un solo número. —Cuando no entra en una —dice Gheco—, se usan dos.

#### Imagen
- Dos luces del guantelete unidas por un puente de luz, sosteniendo un número gigante.
- Gheco, asombrado, con los ojos grandes detrás de las antiparras.

### Micro-misión R01-N06-P3 · imul con tres

```meta
lugar: La balanza de Sinapsis
personajes: Nova, Sinapsis
carta: imul de tres operandos | imul eax, ebx, 10 · EAX = EBX × 10 · en una sola orden, con un número fijo
recompensa: xp 10, oro 10
```

#### Escena
—Cada viajero paga 10 fotones por cruzar —dice Sinapsis—. Hoy cruzaron 25. ¿Cuánto se juntó?

#### Gheco sugiere
`imul` tiene una forma de **tres operandos**: `imul eax, ebx, 10` deja en EAX el valor de EBX por 10, en una sola orden. Es la forma que más usan los compiladores de C.

#### Desafío
EBX vale 25. Completá el `imul` para que EAX quede en EBX × 10 (250).

#### Pasos
1. Buscá `imul eax, ebx, ___`.
2. Cambiá `___` por `10`.
3. Tocá **Ejecutar**: EAX = 250.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     ebx, 25
        imul    eax, ebx, ___

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Estado esperado
```
EAX = 250
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     ebx, 25
        imul    eax, ebx, 10

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Al superarla
—Doscientos cincuenta fotones —dice Nova—. Y una sola orden.

#### Imagen
- Una fila de 25 viajeros de luz cruzando un puente, cada uno dejando una monedita brillante en una caja.
- Nova de Cobre cuenta; Sinapsis anota.

### Micro-misión R01-N06-P4 · La división que se cae

```meta
lugar: La balanza de Sinapsis
personajes: Nova, Gheco
criatura: orc
carta: xor edx, edx antes de div | div divide EDX:EAX · con basura en EDX, el cociente no entra y el programa se cae
recompensa: xp 15, oro 15
```

#### Escena
—Repartí 1000 fotones entre 7 viajeros —dice Gheco. Nova escribe la división… y el programa se cae.

#### Gheco sugiere
`div ebx` no divide EAX: divide el número de 64 bits **EDX:EAX**. Acá EDX quedó con basura de antes, así que el número que se divide es enorme, el cociente no entra en EAX y la CPU corta el programa. Antes de dividir sin signo hay que poner EDX en 0: **`xor edx, edx`** (un registro `xor` consigo mismo da 0).

#### Desafío
Agregá `xor edx, edx` antes del `div` para que el reparto dé cociente 142 (EAX) y resto 6 (EDX).

#### Pasos
1. Tocá **Ejecutar**: el programa se cae.
2. Buscá el comentario `; acá falta limpiar EDX`.
3. Escribí `xor edx, edx` en ese lugar.
4. Tocá **Ejecutar**: EAX = 142 y EDX = 6.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     edx, 0x2A
        mov     eax, 1000
        mov     ebx, 7
        ; acá falta limpiar EDX
        div     ebx

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Estado esperado
```
EAX = 142
EDX = 6
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     edx, 0x2A
        mov     eax, 1000
        mov     ebx, 7
        xor     edx, edx
        div     ebx

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Al superarla
—Ciento cuarenta y dos para cada uno, y sobran seis —dice Gheco—. Los seis te los quedás vos, por hacer la cuenta.

#### Imagen
- Siete montoncitos de fotones iguales y uno chiquito aparte, de seis.
- Gheco sentado sobre el montoncito chico; un orco gruñe porque la división ya no se rompe.

### Micro-misión R01-N06-P5 · Dividir con signo

```meta
lugar: La balanza de Sinapsis
personajes: Nova, Sinapsis
carta: cdq | copia el signo de EAX en todo EDX · se usa antes de idiv · -1000 / 7 = -142, resto -6
recompensa: xp 15, oro 15
```

#### Escena
—Ahora una deuda —dice Sinapsis—. Debés 1000 fotones entre 7. ¿Cuánto debe cada uno?

#### Gheco sugiere
Para dividir **con signo** se usa `idiv`, y EDX:EAX tiene que ser −1000 en 64 bits: EAX = −1000 y **EDX = `FFFFFFFFh`** (todo unos, porque es negativo). Eso hace **`cdq`**: copia el bit de signo de EAX en todo EDX. Con `xor edx, edx` el número sería un positivo enorme.

#### Desafío
Completá la orden que prepara EDX antes del `idiv`, para que quede EAX = −142 y EDX = −6.

#### Pasos
1. Buscá la línea `___`, antes del `idiv`.
2. Cambiala por `cdq`.
3. Tocá **Ejecutar**: EAX = −142 (`FFFFFF72h`) y EDX = −6 (`FFFFFFFAh`).

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, -1000
        mov     ebx, 7
        ___
        idiv    ebx

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Estado esperado
```
EAX = -142
EDX = -6
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, -1000
        mov     ebx, 7
        cdq
        idiv    ebx

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Al superarla
—Cada uno debe 142, y quedan 6 de deuda —dice Sinapsis—. El resto lleva el signo de lo que dividiste.

#### Imagen
- La balanza de luz con platillos rojos (deuda), siete montoncitos negativos y uno chico.
- Nova de Cobre sostiene un cartel con −142; Sinapsis con uno con −6.

### Micro-misión R01-N06-P6 · El byte negativo

```meta
lugar: La balanza de Sinapsis
personajes: Nova, Gheco
criatura: ogre
carta: movsx | copia un byte con su signo · el byte FB queda FFFFFFFB = -5 · movzx lo dejaría en 251
recompensa: xp 10, oro 10
```

#### Escena
La temperatura de la estación está guardada en un byte: `0xFB`. Gheco la lee y dice que hace 251 grados. —Imposible —dice Nova—. Hace frío.

#### Gheco sugiere
`0xFB` leído **sin signo** es 251; **con signo** es −5. `movzx` rellena con ceros (sin signo); **`movsx`** (*move with sign extension*) rellena copiando el bit de signo, así que el −5 sigue siendo −5 en 32 bits (`FFFFFFFBh`).

#### Desafío
Cambiá la orden para que `EAX` quede con la temperatura **con signo**: −5.

#### Pasos
1. Tocá **Ejecutar**: EAX = 251.
2. Cambiá `movzx` por `movsx`.
3. Tocá **Ejecutar**: EAX = −5 (`FFFFFFFBh`).

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        movzx   eax, byte [temperatura]

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
temperatura db 0xFB
```

#### Estado esperado
```
EAX = -5
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        movsx   eax, byte [temperatura]

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
temperatura db 0xFB
```

#### Al superarla
—Cinco bajo cero —dice Nova, y se envuelve en la capa—. Te dije.

#### Imagen
- Un termómetro de luz con escarcha que marca −5, en un andén nevado de la estación.
- Nova de Cobre envuelta en su capa corta; Gheco tiritando con las antiparras empañadas.

### Micro-misión R01-N06-P7 · Dividir corriendo bits

```meta
lugar: La balanza de Sinapsis
personajes: Nova, Sinapsis
criatura: ogre
carta: sar | divide por 2ⁿ con signo: repite el bit de signo · -100 sar 2 = -25 · shr lo trata como positivo
recompensa: xp 15, oro 15
```

#### Escena
—Dividí −100 por 4 —dice Sinapsis—. Sin `idiv`: corriendo bits.

#### Gheco sugiere
Correr a la derecha 2 bits divide por 4. Pero `shr` mete **ceros** por arriba, así que un negativo se convierte en un positivo enorme. **`sar`** (*shift arithmetic right*) mete copias del **bit de signo**: el negativo sigue negativo.

#### Desafío
Cambiá la orden para que `EAX` quede en −100 / 4 = −25.

#### Pasos
1. Tocá **Ejecutar**: EAX = `3FFFFFE7h`, un positivo enorme.
2. Cambiá `shr` por `sar`.
3. Tocá **Ejecutar**: EAX = −25 (`FFFFFFE7h`).

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, -100
        shr     eax, 2

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Estado esperado
```
EAX = -25
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, -100
        sar     eax, 2

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Al superarla
—Menos veinticinco —dice Sinapsis—. `shr` para los que no tienen signo, `sar` para los que sí. Elegí bien, o el ogro se ríe.

#### Imagen
- Una fila de bits de luz deslizándose a la derecha, con unos entrando por la izquierda.
- Nova de Cobre empuja la fila; un ogro mira decepcionado.

### Micro-misión R01-N06-P8 · El acarreo que sube

```meta
lugar: La balanza de Sinapsis
personajes: Nova, Gheco
carta: adc | suma con el acarreo · add las mitades bajas, adc las altas · así se suman números de 64 bits en 32
recompensa: xp 15, oro 15
```

#### Escena
—Un número de 64 bits partido en dos luces —dice Gheco—: `EDX:EAX = 0:FFFFFFFF`. Sumale uno.

#### Gheco sugiere
Se suma como a mano: primero las mitades **bajas** con `add eax, 1`. Como `0xFFFFFFFF + 1` se pasa, EAX queda en 0 y **CF = 1** (el «me llevo uno»). Después las **altas** con **`adc`**, que suma también el acarreo: `adc edx, 0` es EDX + 0 + CF.

#### Desafío
Completá el `adc` para que el acarreo suba a la mitad alta: tiene que quedar `EDX = 1` y `EAX = 0`.

#### Pasos
1. Buscá `adc edx, ___`.
2. A la mitad alta no hay que sumarle nada más que el acarreo: cambiá `___` por `0`.
3. Tocá **Paso a paso**: mirá CF después del `add` y EDX después del `adc`.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     edx, 0
        mov     eax, 0xFFFFFFFF
        add     eax, 1
        adc     edx, ___

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Estado esperado
```
EDX = 1
EAX = 0
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     edx, 0
        mov     eax, 0xFFFFFFFF
        add     eax, 1
        adc     edx, 0

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Al superarla
El uno salta de una luz a la otra como una chispa. —Me llevo uno —dice Gheco—. Como en la escuela.

#### Imagen
- Dos luces del guantelete: una que se apaga a cero y una chispa que salta a la otra, que marca 1.
- Gheco con un cuaderno de cuentas a mano, contento.

## R01-N07 · Jefe: el Slime de los Anillos

```meta
tipo: jefe
criatura: slime
padre: R01-N06
precio: 0
insignia: Sello del Slime de los Anillos
insignia_descripcion: Venciste al Slime de los Anillos: leés los mensajes de fasm y la bitácora del sistema, y arreglás un programa de 32 bits sin miedo.
usa: maq.registros, maq.memoria, maq.llamadas-sistema, maq.banderas, prog.entrada, prog.salida
temas: cal.depuracion
```

### Crónica

En el primer anillo, una baba verde y brillante se enrosca alrededor de la pista de luz y no deja pasar a nadie. Es el **Slime de los Anillos**: nació de todas las órdenes que alguien escribió con apuro al pasar del bronce al cobre. Cada `mvo`, cada corchete olvidado, cada programa que no pidió terminar lo hace más grande.

—No lo vas a vencer de un golpe —dice Sinapsis—. Se esconde en los errores chicos. Encontrálos de a uno.

### Objetivos

Juntar todo lo del bloque: leer el mensaje de fasm y saber qué criatura es, mirar la bitácora del
sistema para entender un pedido que falla, usar el tamaño justo en la memoria, terminar siempre el
programa y escribir un programa completo que lee, responde y deja un código de salida.

### Antes de empezar

- Todo el bloque: los programas de Linux y de Windows, los registros, los pedidos al sistema, los datos y el paso a paso.

### Explicación

#### Cómo se vence a un slime
1. **Leé el mensaje entero.** fasm dice la línea, la orden que estaba procesando (`Processed:`) y el problema.
2. **Reconocé la criatura:** *illegal instruction* es un slime (algo mal escrito); *operand sizes do not match*, un goblin (tamaños); *undefined*, un esqueleto (un nombre que no existe); si ensambla pero se cae al correr, un orco (la memoria) o un troll (la pila); si corre y da otra cosa, un ogro (la lógica).
3. **Arreglá uno por vez** y volvé a ejecutar: un error suele esconder al siguiente.
4. Si ensambla y no hace lo que esperabas, **Paso a paso** y la pestaña **Sistema**.

#### La lista de control de un programa de 32 bits
- ¿Tiene su `format` y su `entry`?
- ¿El código está en un segmento `executable` y los datos en uno `writeable`?
- ¿Cada pedido tiene sus registros en el orden justo (en Linux: `EAX` el servicio, `EBX`, `ECX`, `EDX` los datos)?
- ¿Las variables se leen y escriben con su tamaño?
- ¿Termina pidiéndole al sistema que lo termine?

### Código de ejemplo

```asm
; El conjuro limpio: pregunta un nombre, lo saluda y termina con el largo del nombre como codigo.
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, pregunta
        mov     edx, largo_pregunta
        int     0x80

        mov     eax, 3
        mov     ebx, 0
        mov     ecx, nombre
        mov     edx, 32
        int     0x80
        dec     eax                     ; sin el Enter
        mov     [largo_nombre], eax

        mov     eax, 4
        mov     ebx, 1
        mov     ecx, nombre
        mov     edx, [largo_nombre]
        int     0x80
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, cierre
        mov     edx, largo_cierre
        int     0x80

        mov     eax, 1
        mov     ebx, [largo_nombre]     ; el codigo de salida: el largo del nombre
        int     0x80

segment readable writeable
pregunta        db 'Quien pasa? '
largo_pregunta  = $ - pregunta
cierre          db ' puede pasar.', 10
largo_cierre    = $ - cierre
largo_nombre    dd 0
nombre          rb 32
```

### Entrada de ejemplo

```
Nova
```

### Salida esperada

```
Quien pasa? Nova puede pasar.
```

### ¿Para qué sirve?

Leer un mensaje de error y saber qué familia de problema es ahorra horas en cualquier lenguaje. Y la lista de control vale para todo programa que habla con el sistema: decirle qué fabricar, separar código de datos, pedir bien y terminar bien.

### Errores habituales

Los del bloque entero: el slime de la orden mal escrita, el goblin de los tamaños, el esqueleto del nombre que no existe, el orco del programa que no termina o del largo de más, y el ogro de la cuenta equivocada.

### Prueba del sello

- ¿Qué criatura es cada uno: *illegal instruction*, *operand sizes do not match*, *undefined*, *segmentation fault*?
- ¿Qué tiene que tener todo programa de 32 bits para Linux? ¿Y para Windows?
- Si un programa ensambla pero no muestra nada, ¿dónde mirás primero?

### Referencias

- [Manual de fasm](https://flatassembler.net/docs.php?article=manual) · las directivas y los formatos · la página oficial, en inglés
- [Todas las órdenes x86](https://www.felixcloutier.com/x86/) · una ficha por cada orden, con las banderas que cambia, en inglés

### Micro-misión R01-N07-P1 · La primera baba

```meta
lugar: El primer anillo
personajes: Nova, Sinapsis
criatura: slime
carta: illegal instruction | fasm no reconoce la orden · está mal escrita · leé la línea que marca y corregí la palabra
recompensa: xp 15, oro 15
```

#### Escena
El slime escupe una orden pegajosa sobre el programa de Nova. —Ahora no ensambla —se ríe, con una voz de burbujas.

#### Gheco sugiere
Tocá **Ejecutar** y leé el mensaje: dice la **línea** y *illegal instruction* («orden ilegal»): fasm no conoce esa palabra. Es un slime: algo mal escrito. Mirá la línea con atención, letra por letra.

#### Desafío
Encontrá la orden mal escrita y corregila para que el programa muestre su mensaje.

#### Pasos
1. Tocá **Ejecutar** y mirá qué línea marca.
2. En esa línea dice `mvo` en vez de `mov`.
3. Corregila y tocá **Ejecutar**.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, 1
        mvo     ecx, mensaje
        mov     edx, largo
        int     0x80

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
mensaje db 'Una baba menos', 10
largo   = $ - mensaje
```

#### Salida esperada
```
Una baba menos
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
mensaje db 'Una baba menos', 10
largo   = $ - mensaje
```

#### Al superarla
Un pedazo del slime se desprende y se evapora en chispitas verdes. —Una letra —dice Nova—. Era una letra.

#### Imagen
- Un slime verde enorme y brillante enroscado alrededor de un anillo de luz, con un pedazo que se evapora en chispas.
- Nova de Cobre apunta con el guantelete; Sinapsis detrás.

### Micro-misión R01-N07-P2 · El goblin escondido

```meta
lugar: El primer anillo
personajes: Nova, Gheco
criatura: goblin
carta: el tamaño en la memoria | contador dd · mov al, [contador] no coincide · movzx eax, byte [contador] o mov eax, [contador]
recompensa: xp 15, oro 15
```

#### Escena
Del slime cae un goblin chiquito que se mete en el programa y cambia una orden.

#### Gheco sugiere
*operand sizes do not match*: un goblin. `contador` es un `dd` (4 bytes) y el programa lo quiere leer en `AL` (1 byte). Para leerlo entero en un registro de 32 bits, `mov eax, [contador]`.

#### Desafío
Arreglá la lectura para que `EAX` quede con el contador entero (300).

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. Cambiá `mov al, [contador]` por `mov eax, [contador]`.
3. Tocá **Ejecutar**: EAX = 300.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     al, [contador]

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
contador dd 300
```

#### Estado esperado
```
EAX = 300
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, [contador]

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
contador dd 300
```

#### Al superarla
El goblin sale corriendo del programa. Otro pedazo de slime se evapora.

#### Imagen
- Un goblin diminuto huyendo de un renglón de código de luz, con un byte robado en la mano.
- Gheco lo persigue con una red de luz.

### Micro-misión R01-N07-P3 · El esqueleto del nombre

```meta
lugar: El primer anillo
personajes: Nova, Sinapsis
criatura: skeleton
carta: undefined | un nombre que no existe · casi siempre una letra cambiada · compará con el nombre de los datos
recompensa: xp 15, oro 15
```

#### Escena
Un esqueleto de huesos de luz se arma frente a Nova. Tiene un nombre escrito en la frente… mal escrito.

#### Gheco sugiere
*is undefined or out of scope*: un esqueleto. fasm no encuentra ese nombre. Compará letra por letra el nombre de la orden con el de los datos: casi siempre es una letra cambiada.

#### Desafío
Encontrá el nombre mal escrito y corregilo para que el programa muestre su mensaje.

#### Pasos
1. Tocá **Ejecutar** y mirá qué nombre no encuentra fasm.
2. En los datos el texto se llama `aviso`; en la orden dice `avizo`.
3. Corregilo y tocá **Ejecutar**.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, avizo
        mov     edx, largo
        int     0x80

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
aviso   db 'El esqueleto se desarma', 10
largo   = $ - aviso
```

#### Salida esperada
```
El esqueleto se desarma
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, aviso
        mov     edx, largo
        int     0x80

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
aviso   db 'El esqueleto se desarma', 10
largo   = $ - aviso
```

#### Al superarla
El esqueleto se desarma en un montoncito de huesos de luz. Su nombre, ahora bien escrito, queda flotando.

#### Imagen
- Un esqueleto de huesos de luz desarmándose, con un nombre que se corrige solo en el aire.
- Nova de Cobre lo mira; Sinapsis ilumina los huesos.

### Micro-misión R01-N07-P4 · El orco del final

```meta
lugar: El primer anillo
personajes: Nova, Gheco
criatura: orc
carta: terminar siempre | sin exit, la CPU sigue con lo que haya después y el programa se cae · eax = 1, ebx = código, int 0x80
recompensa: xp 15, oro 15
```

#### Escena
El programa muestra su mensaje… y después se cae con un estruendo. Un orco se asoma por el final del código.

#### Gheco sugiere
El programa escribe bien, pero **no pide terminar**. Después de su última orden, la CPU sigue ejecutando lo que haya en la memoria (ceros, que también son una orden) y termina escribiendo donde no puede: el orco. Todo programa tiene que terminar con el pedido 1 (*exit*).

#### Desafío
Agregá el final: `fin:`, y el pedido de terminar con el código 0.

#### Pasos
1. Tocá **Ejecutar**: el mensaje sale, pero el programa se cae.
2. Buscá el comentario `; acá falta terminar`.
3. Escribí debajo: `fin:`, `mov eax, 1`, `mov ebx, 0` e `int 0x80`.
4. Tocá **Ejecutar**: termina limpio, con el código 0.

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
        ; acá falta terminar

segment readable writeable
mensaje db 'El orco no me alcanza', 10
largo   = $ - mensaje
```

#### Salida esperada
```
El orco no me alcanza
```

#### Estado esperado
```
código = 0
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
mensaje db 'El orco no me alcanza', 10
largo   = $ - mensaje
```

#### Al superarla
El orco se queda con las ganas: el programa terminó antes de que llegara. El slime ya es la mitad de lo que era.

#### Imagen
- Un orco verde estirando la mano hacia el final de un camino de luz que se cierra con una puerta brillante justo antes.
- Gheco cierra la puerta de un portazo.

### Micro-misión R01-N07-P5 · El corazón del slime

```meta
lugar: El corazón del primer anillo
personajes: Nova, Sinapsis, Gheco
criatura: dragon
carta: un programa completo | pregunta (write) · lee (read, dec eax) · responde (write) · termina con un código (exit)
recompensa: xp 30, oro 30, monedas 0
item: Anillo Despegado
```

#### Escena
En el centro del anillo late el corazón del slime: una burbuja verde que pregunta, una y otra vez, **«¿Quién pasa?»**. Solo se abre si alguien contesta con su nombre, se lo devuelven bien escrito y el programa termina con el largo de ese nombre.

#### Gheco sugiere
Es todo lo del bloque junto. El programa ya pregunta y ya responde; faltan dos piezas:

1. **El `read`:** `EAX = 3`, `EBX = 0`, `ECX = nombre`, `EDX = 32`, `int 0x80`, y después `dec eax` para descontar el Enter y `mov [largo_nombre], eax` para guardar el largo.
2. **El código de salida:** el largo del nombre, que está guardado en `largo_nombre`: `mov ebx, [largo_nombre]` (con corchetes: el valor).

#### Desafío
Completá el `read` (con su `dec eax` y el guardado del largo) y el código de salida, para que con `Nova` el programa responda `Quien pasa? Nova puede pasar.` y termine con el código 4.

#### Pasos
1. Buscá el comentario `; acá: leer el nombre`. Escribí debajo `mov eax, 3`, `mov ebx, 0`, `mov ecx, nombre`, `mov edx, 32` e `int 0x80`.
2. Debajo, `dec eax` y `mov [largo_nombre], eax`.
3. Buscá `mov ebx, ___`, debajo de `fin:`, y cambiá `___` por `[largo_nombre]`.
4. Tocá **Ejecutar** con `Nova` en la entrada: la respuesta y el código 4.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, pregunta
        mov     edx, largo_pregunta
        int     0x80

        ; acá: leer el nombre

        mov     eax, 4
        mov     ebx, 1
        mov     ecx, nombre
        mov     edx, [largo_nombre]
        int     0x80
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, cierre
        mov     edx, largo_cierre
        int     0x80

fin:
        mov     eax, 1
        mov     ebx, ___
        int     0x80

segment readable writeable
pregunta        db 'Quien pasa? '
largo_pregunta  = $ - pregunta
cierre          db ' puede pasar.', 10
largo_cierre    = $ - cierre
largo_nombre    dd 0
nombre          rb 32
```

#### Entrada
```
Nova
```

#### Salida esperada
```
Quien pasa? Nova puede pasar.
```

#### Estado esperado
```
código = 4
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, pregunta
        mov     edx, largo_pregunta
        int     0x80

        mov     eax, 3
        mov     ebx, 0
        mov     ecx, nombre
        mov     edx, 32
        int     0x80
        dec     eax
        mov     [largo_nombre], eax

        mov     eax, 4
        mov     ebx, 1
        mov     ecx, nombre
        mov     edx, [largo_nombre]
        int     0x80
        mov     eax, 4
        mov     ebx, 1
        mov     ecx, cierre
        mov     edx, largo_cierre
        int     0x80

fin:
        mov     eax, 1
        mov     ebx, [largo_nombre]
        int     0x80

segment readable writeable
pregunta        db 'Quien pasa? '
largo_pregunta  = $ - pregunta
cierre          db ' puede pasar.', 10
largo_cierre    = $ - cierre
largo_nombre    dd 0
nombre          rb 32
```

#### Al superarla
La burbuja escucha el nombre, lo repite bien escrito y revienta en mil gotas que se evaporan antes de tocar el piso. La pista del primer anillo queda libre.

—Ningún error es grande —dice Sinapsis—. Son muchos chicos, juntos. Y vos ya sabés encontrarlos de a uno.

En el guantelete se prenden las ocho luces a la vez, por primera vez. Nova se gana el **Sello del Slime de los Anillos**.

#### Imagen
- El corazón de un slime verde gigante, una burbuja que revienta en mil gotas brillantes, en el centro de un anillo de luz.
- Nova de Cobre con el guantelete en alto, sus ocho luces encendidas a la vez; Sinapsis y Gheco celebran detrás.


## R01-N08 · Decisiones y bucles: el guardián de las puertas

```meta
tipo: tema
criatura: ogre
padre: R01-N07
precio: 0
temas: prog.condicionales, prog.bucles, maq.saltos
usa: maq.banderas, maq.registros, maq.direcciones, prog.salida
```

### Crónica

Pasado el primer anillo, las pistas de luz de la Constelación se abren en cruces. En cada cruce hay un guardián de vidrio que mira la chispa que llega y decide por dónde sigue.

—Es lo mismo que las compuertas del Gólem —dice Sinapsis—. Pero estos guardianes saben dos cosas nuevas: anotar lo que vieron sin desviar a nadie, y cambiar una carga sin moverse de su lugar.

### Objetivos

Comparar con `cmp` y decidir con los saltos condicionales, **con signo** (`jg`, `jl`) y **sin signo**
(`ja`, `jb`). Armar en ensamblador un `if` / `else`, un `while`, un `do-while` y un `for`. Usar `loop` sin
caer en su trampa (`jecxz`). Conocer lo nuevo desde el 8086: **`setcc`** (anotar el resultado de una
comparación) y **`cmovcc`** (copiar solo si se cumple). Y empezar a usar el **grimorio de Nova** para
mostrar números.

### Antes de empezar

- Las banderas ZF, SF, CF y OF y los números con y sin signo (los nodos de los registros y de la aritmética).
- Las tablas con `[valores + ebx*4]` (el nodo de datos y direcciones).
- Del 8086: `cmp`, los saltos condicionales, `loop` y `jcxz`.

### Explicación

#### Del 8086 a acá
| | 8086 | 32 bits |
|---|---|---|
| `cmp a, b` | resta sin guardar y prende las banderas | igual |
| saltos condicionales (`je`, `jg`…) | solo hasta 127 bytes: *Jump out of range* | **llegan a cualquier lado** (fasm elige la forma corta o la larga) |
| `loop`, `jcxz` | con `CX`, solo saltos cortos | con **`ECX`** (`jecxz`), y **siguen siendo cortos** |
| anotar el resultado de una comparación | había que saltar | **`setcc`** (desde el 386) |
| copiar según una condición | había que saltar | **`cmovcc`** (en cualquier PC actual) |

#### `cmp` y los saltos: con signo o sin signo
`cmp eax, ebx` calcula `EAX − EBX`, **no guarda el resultado** y prende las banderas. Después, un salto
condicional mira las banderas y decide: si se cumple su condición, salta a la etiqueta; si no, sigue con
la orden de abajo.

Hay **dos familias** de saltos, según cómo leas los números:

| Condición | Sin signo | Con signo |
|---|---|---|
| igual | `je` (= `jz`) | `je` |
| distinto | `jne` (= `jnz`) | `jne` |
| mayor | **`ja`** (*above*, «arriba») | **`jg`** (*greater*, «mayor») |
| mayor o igual | `jae` | `jge` |
| menor | **`jb`** (*below*, «abajo») | **`jl`** (*less*, «menos») |
| menor o igual | `jbe` | `jle` |

Para acordarse: **a**bove y **b**elow son **sin** signo; **g**reater y **l**ess, **con** signo. Hay también
saltos que miran una sola bandera: `js` / `jns` (el signo), `jc` / `jnc` (el acarreo) y `jo` / `jno` (el
desborde).

**El mismo `cmp`, dos respuestas.** Compará −3 con 42. Con signo, −3 es menor: `jl` salta. Sin signo, −3
es `FFFFFFFDh` = 4.294.967.293, mucho más grande que 42: `ja` salta. La CPU hizo una sola resta; sos vos
quien elige cómo leerla.

#### Los patrones de siempre
Ensamblador no tiene `if` ni `while`: se arman con `cmp`, saltos y etiquetas.

**`if` / `else`.** Se salta con la condición **contraria**, para saltear el bloque del `if`:
```asm
        cmp     eax, 0
        jle     sino            ; si NO es mayor que 0, ir al else
        ...                     ; el bloque del if (EAX > 0)
        jmp     fin_si          ; ¡no olvidar saltear el else!
sino:   ...                     ; el bloque del else
fin_si:
```

**`while (i < n)`.** La condición se mira **antes** de cada vuelta, así que puede no dar ninguna:
```asm
mientras:
        cmp     ebx, n
        jae     fin_mientras    ; si i >= n, salir
        ...
        inc     ebx             ; i++
        jmp     mientras
fin_mientras:
```

**`do { } while (i < n)`.** La condición se mira **al final**: da al menos una vuelta.
```asm
hacer:  ...
        inc     ebx
        cmp     ebx, n
        jb      hacer
```

**`for (i = 1; i <= 10; i++)`** es un `while` con el contador preparado antes del bucle.

#### `loop` y `jecxz`
`loop etiqueta` resta 1 a **`ECX`** y salta si no llegó a 0, como en el 8086 con `CX`. Dos cuidados:

1. **Con `ECX = 0` da 4.294.967.296 vueltas**: primero resta (queda `FFFFFFFFh`) y después pregunta.
   Se protege con **`jecxz etiqueta`** («saltar si ECX es 0») antes del bucle.
2. **`loop` y `jecxz` son saltos cortos** (hasta 127 bytes). Con un cuerpo largo vuelve el *jump out of
   range* del 8086. La salida: `dec ecx` y `jnz`, que llegan a cualquier lado.

> En las CPU de hoy, `loop` es más lento que `dec ecx` / `jnz`, y los compiladores casi no lo usan. Acá lo
> usamos porque es claro y es el que ya conocés.

#### `setcc`: anotar sin saltar
`setg dl` pone **`DL = 1`** si la última comparación dio «mayor» (con signo) y **`DL = 0`** si no. Hay un
`set` para cada condición de la tabla: `sete`, `setne`, `seta`, `setb`, `setl`… Siempre escribe **un
solo byte**, así que va en un registro de 8 bits (`dl`, `al`…). Sirve para **contar** sin saltos:
```asm
        cmp     dword [valores + ebx*4], 0
        setg    dl              ; DL = 1 si es positivo
        movzx   edx, dl         ; agrandarlo a 32 bits
        add     edi, edx        ; sumarlo al contador
```

#### `cmovcc`: copiar solo si se cumple
`cmovg eax, edx` copia `EDX` en `EAX` **solo si** la comparación anterior dio «mayor» (con signo). Si no,
no hace nada. Es un `if` de una línea sin salto:
```asm
        cmp     edx, eax
        cmovg   eax, edx        ; if (edx > eax) eax = edx;
```
Hay uno para cada condición (`cmova`, `cmovb`, `cmove`…). No acepta un número fijo: `cmovg eax, 5` no
existe.

¿Para qué existen, si ya había saltos? La CPU moderna **adivina** hacia dónde va a ir cada salto para
adelantar trabajo, y cuando se equivoca pierde tiempo. Sin salto, no hay nada que adivinar.

#### El grimorio de Nova
Mostrar un número con pedidos al sistema es largo: hay que pasarlo a dígitos uno por uno. Para no
repetirlo en cada programa, Nova tiene un **grimorio**: un archivo con rutinas listas. Se incluye **al
final** del programa:

```asm
include 'grimorio/linux32.inc'          ; en Windows: include 'grimorio/win32.inc'
```

Y se usa con **`call`**, que va a la rutina y, cuando termina, vuelve a la orden de abajo (cómo lo hace
por dentro lo vemos en el nodo de la pila):

| Rutina | Qué le das | Qué hace |
|---|---|---|
| `imprimir_cadena` | `ESI` = un texto terminado en 0 | lo muestra |
| `nueva_linea` | — | baja de renglón |
| `imprimir_dec` | `EAX` = un número sin signo | lo muestra: `1234` |
| `imprimir_dec_signo` | `EAX` = un número con signo | lo muestra: `-1234` |
| `salir` | `EBX` = el código de salida | termina el programa |

Las rutinas **no cambian ningún registro**: después del `call`, todo sigue como estaba. Los textos que
usan terminan en un **0** (`db 'Hola', 0`), porque así la rutina sabe dónde cortar.

### Código de ejemplo

```asm
; El guardian de las puertas: clasifica una tabla, cuenta con setg, busca el maximo
; con y sin signo, y hace una cuenta regresiva con loop.
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     esi, t_titulo
        call    imprimir_cadena

        ; [1] while (i < CANTIDAD): clasificar cada valor
        xor     ebx, ebx                ; EBX = i = 0
mientras:
        cmp     ebx, CANTIDAD
        jae     fin_mientras            ; si i >= CANTIDAD, salir
        mov     eax, [valores + ebx*4]
        call    imprimir_dec_signo
        mov     esi, t_dos_puntos
        call    imprimir_cadena

        cmp     eax, 0                  ; comparar CON SIGNO contra 0
        jg      es_positivo
        jl      es_negativo
        mov     esi, t_cero             ; ni mayor ni menor: es cero
        jmp     mostrar_signo
es_positivo:
        mov     esi, t_positivo
        jmp     mostrar_signo
es_negativo:
        mov     esi, t_negativo
mostrar_signo:
        call    imprimir_cadena

        test    eax, 1                  ; el bit 0: par (0) o impar (1)
        jnz     es_impar
        mov     esi, t_par
        jmp     mostrar_paridad
es_impar:
        mov     esi, t_impar
mostrar_paridad:
        call    imprimir_cadena
        inc     ebx                     ; i++
        jmp     mientras
fin_mientras:

        ; [2] do-while + setg: contar los positivos sin saltos adentro
        xor     edi, edi
        xor     ebx, ebx
contar:
        cmp     dword [valores + ebx*4], 0
        setg    dl
        movzx   edx, dl
        add     edi, edx
        inc     ebx
        cmp     ebx, CANTIDAD
        jb      contar
        mov     esi, t_positivos
        call    imprimir_cadena
        mov     eax, edi
        call    imprimir_dec
        call    nueva_linea

        ; [3] el maximo CON signo, con cmovg
        mov     eax, [valores]
        mov     ebx, 1
maximo_con_signo:
        mov     edx, [valores + ebx*4]
        cmp     edx, eax
        cmovg   eax, edx
        inc     ebx
        cmp     ebx, CANTIDAD
        jb      maximo_con_signo
        mov     esi, t_max_signo
        call    imprimir_cadena
        call    imprimir_dec_signo
        call    nueva_linea

        ; [4] el mismo recorrido SIN signo, con cmova
        mov     eax, [valores]
        mov     ebx, 1
maximo_sin_signo:
        mov     edx, [valores + ebx*4]
        cmp     edx, eax
        cmova   eax, edx
        inc     ebx
        cmp     ebx, CANTIDAD
        jb      maximo_sin_signo
        mov     esi, t_max_sin
        call    imprimir_cadena
        call    imprimir_dec
        call    nueva_linea

        ; [5] loop: resta 1 a ECX y salta mientras no llegue a 0
        mov     esi, t_cuenta
        call    imprimir_cadena
        mov     ecx, 5
cuenta_regresiva:
        mov     eax, ecx
        call    imprimir_dec
        mov     esi, t_espacio
        call    imprimir_cadena
        loop    cuenta_regresiva
        mov     esi, t_despegue
        call    imprimir_cadena

        mov     ebx, 0
        call    salir

segment readable writeable
valores     dd 15, -3, 0, 42, -100, 7
CANTIDAD    = ($ - valores) / 4         ; 24 bytes / 4 = 6 valores
t_titulo    db '== El guardian de las puertas ==', 10, 0
t_dos_puntos db ': ', 0
t_positivo  db 'positivo, ', 0
t_negativo  db 'negativo, ', 0
t_cero      db 'cero, ', 0
t_par       db 'par', 10, 0
t_impar     db 'impar', 10, 0
t_positivos db 'Positivos (contados con setg): ', 0
t_max_signo db 'Maximo con signo (cmovg): ', 0
t_max_sin   db 'Maximo sin signo (cmova): ', 0
t_cuenta    db 'Cuenta regresiva con loop: ', 0
t_espacio   db ' ', 0
t_despegue  db 'despegue!', 10, 0

include 'grimorio/linux32.inc'
```

### Salida esperada

```
== El guardian de las puertas ==
15: positivo, impar
-3: negativo, impar
0: cero, par
42: positivo, par
-100: negativo, par
7: positivo, impar
Positivos (contados con setg): 3
Maximo con signo (cmovg): 42
Maximo sin signo (cmova): 4294967293
Cuenta regresiva con loop: 5 4 3 2 1 despegue!
```

### ¿Para qué sirve?

Todo `if`, `while` y `for` de cualquier lenguaje termina siendo un `cmp` y un salto. En C, `if (a > b)` con
`int` se compila a `cmp` + `jle` (la condición contraria); con `unsigned`, a `jbe`. Mezclar `int` y
`unsigned` es justamente la trampa del `ja` y el `jg`. `int positivo = (x > 0);` se compila a un `setg`, y
`m = (x > m) ? x : m;`, muchas veces, a un `cmovg`.

### Errores habituales

**Ogro: `ja` en lugar de `jg`** (o al revés). Con números negativos el resultado sale al revés: sin signo,
−3 es «el más grande». Preguntate siempre: ¿estos números pueden ser negativos?

**Ogro: el `jmp` que falta en el `if`.** Sin el `jmp fin_si` al final del bloque del `if`, la CPU sigue de
largo y ejecuta **también** el `else`.

**Troll: el `while` que no avanza.** Si te olvidás el `inc ebx`, la condición nunca cambia y el bucle no
termina. En la terminal se corta con **Ctrl+C**; en el tablero, Nova avisa que se quedó dando vueltas.

**Ogro: `loop` con `ECX = 0`.** No da cero vueltas: da 4.294.967.296, y el programa parece colgado.
Protegelo con `jecxz`.

**Goblin: `setg` en un registro de 32 bits** (`setg edx`): *invalid operand size*. `setcc` escribe un solo
byte: va `setg dl` y después `movzx edx, dl`.

**Orco: el *jump out of range* que sobrevivió.** Un `loop` con un cuerpo de más de 127 bytes no ensambla.
Con `dec ecx` y `jnz` sí.

### Prueba del sello

- ¿Qué diferencia hay entre `ja` y `jg`? Dá dos números donde den resultados distintos.
- En un `if` / `else`, ¿por qué se salta con la condición **contraria**?
- ¿Qué diferencia hay entre un `while` y un `do-while`? ¿Cuál puede dar cero vueltas?
- ¿Qué pasa con `loop` si `ECX` vale 0? ¿Cómo se evita?
- ¿Qué hace `setg dl`? ¿Y `cmovg eax, edx`?

### Referencias

- [Los saltos condicionales](https://www.felixcloutier.com/x86/jcc) · todos los `jcc`, con la bandera que mira cada uno · referencia de órdenes x86, en inglés
- [Todas las órdenes x86](https://www.felixcloutier.com/x86/) · una ficha por cada orden, con las banderas que cambia, en inglés

### Micro-misión R01-N08-P1 · La puerta de los iguales

```meta
lugar: El cruce de los guardianes
personajes: Nova, Sinapsis
carta: je | cmp eax, 7 · je abrir · salta a «abrir» solo si eran iguales (ZF = 1)
recompensa: xp 10, oro 10
```

#### Escena
El primer guardián solo deja pasar a la chispa que trae la clave 7. —Si es la clave —dice Sinapsis—, abre. Si no, ni se mueve.

#### Gheco sugiere
`cmp eax, 7` resta `EAX − 7` sin guardar nada: si eran iguales, la resta da 0 y se prende **ZF**. Después, **`je abrir`** (*jump if equal*, «saltar si es igual») salta a la etiqueta `abrir` solo si ZF = 1. Si no son iguales, sigue de largo con la orden de abajo.

#### Desafío
Completá el salto para que el guardián abra (`EBX = 1`) cuando la clave es 7.

#### Pasos
1. Buscá `___ abrir`.
2. Cambiá `___` por `je`.
3. Tocá **Ejecutar**: EBX = 1.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 7                  ; la clave que trae la chispa
        mov     ebx, 0                  ; 0 = la puerta sigue cerrada
        cmp     eax, 7
        ___     abrir
        jmp     fin
abrir:
        mov     ebx, 1                  ; 1 = la puerta se abre

fin:
        mov     eax, 1
        int     0x80
```

#### Estado esperado
```
EBX = 1
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 7                  ; la clave que trae la chispa
        mov     ebx, 0                  ; 0 = la puerta sigue cerrada
        cmp     eax, 7
        je      abrir
        jmp     fin
abrir:
        mov     ebx, 1                  ; 1 = la puerta se abre

fin:
        mov     eax, 1
        int     0x80
```

#### Al superarla
El guardián de vidrio se corre a un costado. —Igual que en el Gólem —dice Nova.

—Igual —dice Sinapsis—. Esperá a los siguientes.

#### Imagen
- Un guardián de vidrio en un cruce de pistas de luz, corriéndose para dejar pasar una chispa con un 7 de luz.
- Nova de Cobre lo mira pasar; Sinapsis flota a su lado.

### Micro-misión R01-N08-P2 · Con signo o sin signo

```meta
lugar: El cruce de los guardianes
personajes: Nova, Gheco
carta: jl y jb | jl = menor CON signo · jb = menor SIN signo · −3 < 42 con signo, pero sin signo −3 es enorme
recompensa: xp 15, oro 15
```

#### Escena
—Este guardián deja pasar a las chispas más chicas que 42 —dice Gheco—. Llegó una de −3… y no la deja pasar.

#### Gheco sugiere
El programa usa **`jb`** (*below*), que compara **sin signo**: para él, −3 es `FFFFFFFDh`, un número enorme, así que no es menor que 42. Para comparar **con signo** va **`jl`** (*less*). La resta es la misma; lo que cambia es qué banderas mira el salto.

#### Desafío
Cambiá el salto para que compare con signo y la chispa de −3 pase (`EBX = 1`).

#### Pasos
1. Tocá **Ejecutar**: EBX queda en 0.
2. Buscá `jb      pasa`.
3. Cambiá `jb` por `jl` y tocá **Ejecutar**.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, -3
        mov     ebx, 0
        cmp     eax, 42
        jb      pasa                    ; ¿es menor que 42?
        jmp     fin
pasa:
        mov     ebx, 1

fin:
        mov     eax, 1
        int     0x80
```

#### Estado esperado
```
EBX = 1
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, -3
        mov     ebx, 0
        cmp     eax, 42
        jl      pasa                    ; ¿es menor que 42?
        jmp     fin
pasa:
        mov     ebx, 1

fin:
        mov     eax, 1
        int     0x80
```

#### Al superarla
—Abajo y arriba para los que no tienen signo —repite Gheco—; menor y mayor para los que sí.

#### Imagen
- Un guardián de vidrio con dos caras: una mira una regla con números negativos, la otra una regla que solo tiene positivos.
- Gheco, con las antiparras levantadas, señala la cara de la regla con negativos.

### Micro-misión R01-N08-P3 · El salto que faltaba

```meta
lugar: El cruce de los guardianes
personajes: Nova, Sinapsis
criatura: ogre
carta: if / else | cmp + salto contrario al else · al final del if: jmp fin_si · sin ese jmp se ejecuta también el else
recompensa: xp 15, oro 15
```

#### Escena
—Le di un 5 al guardián —dice Nova—. Tendría que decir «positivo»… y dice «no positivo».

#### Gheco sugiere
Seguí el programa con **Paso a paso**: como 5 > 0, el `jle` no salta y se ejecuta `mov ebx, 1`. Pero después la CPU **sigue de largo** y entra en el `else`, que pisa EBX con 2. Al final del bloque del `if` falta **`jmp fin_si`**, para saltear el `else`. Es el ogro del `jmp` olvidado.

#### Desafío
Agregá el `jmp` que falta para que con un 5 quede `EBX = 1`.

#### Pasos
1. Buscá `mov     ebx, 1` (el bloque del `if`).
2. Abajo de esa línea, agregá `jmp fin_si`.
3. Tocá **Ejecutar**: EBX = 1.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 5
        cmp     eax, 0
        jle     sino                    ; si NO es mayor que 0, al else
        mov     ebx, 1                  ; if: 1 = positivo
sino:
        mov     ebx, 2                  ; else: 2 = no positivo
fin_si:

fin:
        mov     eax, 1
        int     0x80
```

#### Estado esperado
```
EBX = 1
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 5
        cmp     eax, 0
        jle     sino                    ; si NO es mayor que 0, al else
        mov     ebx, 1                  ; if: 1 = positivo
        jmp     fin_si
sino:
        mov     ebx, 2                  ; else: 2 = no positivo
fin_si:

fin:
        mov     eax, 1
        int     0x80
```

#### Al superarla
—Un `if` sin su salto final no es un `if` —dice Sinapsis—: es todo junto.

#### Imagen
- Una pista de luz que se divide en dos; una chispa intenta recorrer las dos a la vez y se estira, confundida.
- Nova de Cobre coloca una pasarela de luz que la lleva directo al final; Sinapsis asiente.

### Micro-misión R01-N08-P4 · El while de la tabla

```meta
lugar: El cruce de los guardianes
personajes: Nova, Gheco
carta: while | cmp ebx, CANTIDAD · jae fin_mientras · la condición se mira antes de cada vuelta
recompensa: xp 15, oro 15
```

#### Escena
—Los guardianes anotaron las cargas de las chispas en una tabla —dice Gheco—. ¿Cuánto suman todas?

#### Gheco sugiere
Es un **`while (i < CANTIDAD)`**: antes de cada vuelta se compara `EBX` (el índice) con `CANTIDAD`, y si ya llegó **o se pasó** se sale. «Mayor o igual» sin signo es **`jae`** (el índice nunca es negativo). Adentro, `add eax, [valores + ebx*4]` suma el valor número EBX (cada uno ocupa 4 bytes) e `inc ebx` avanza.

#### Desafío
Completá la condición del `while` para que sume toda la tabla: 15 − 3 + 0 + 42 − 100 + 7 = **−39**.

#### Pasos
1. Buscá `___     fin_mientras`.
2. Cambiá `___` por `jae`.
3. Tocá **Ejecutar**: EAX = −39 (`FFFFFFD9h`).

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        xor     eax, eax                ; la suma empieza en 0
        xor     ebx, ebx                ; i = 0
mientras:
        cmp     ebx, CANTIDAD
        ___     fin_mientras            ; si i >= CANTIDAD, salir
        add     eax, [valores + ebx*4]
        inc     ebx                     ; i++
        jmp     mientras
fin_mientras:

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

segment readable writeable
valores     dd 15, -3, 0, 42, -100, 7
CANTIDAD    = ($ - valores) / 4
```

#### Estado esperado
```
EAX = -39
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        xor     eax, eax                ; la suma empieza en 0
        xor     ebx, ebx                ; i = 0
mientras:
        cmp     ebx, CANTIDAD
        jae     fin_mientras            ; si i >= CANTIDAD, salir
        add     eax, [valores + ebx*4]
        inc     ebx                     ; i++
        jmp     mientras
fin_mientras:

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

segment readable writeable
valores     dd 15, -3, 0, 42, -100, 7
CANTIDAD    = ($ - valores) / 4
```

#### Al superarla
—Menos treinta y nueve —dice Nova—. Hay más deudas que cargas.

—Y si agregás un valor a la tabla —dice Gheco—, `CANTIDAD` se calcula sola: el bucle no se entera.

#### Imagen
- Una tabla de luz con seis casilleros, cada uno con una carga; una chispa recorre los casilleros de a uno.
- Nova de Cobre suma con el guantelete; Gheco va tachando los casilleros recorridos.

### Micro-misión R01-N08-P5 · Contar sin saltar

```meta
lugar: El cruce de los guardianes
personajes: Nova, Sinapsis
criatura: goblin
carta: setg | setg dl · DL = 1 si dio mayor, 0 si no · siempre un byte: setg edx no existe
recompensa: xp 15, oro 15
```

#### Escena
—Este guardián no desvía a nadie —dice Sinapsis—. Solo anota: una marca por cada chispa positiva.

#### Gheco sugiere
**`setg`** anota el resultado de la comparación: pone un **1** si dio «mayor» (con signo) y un **0** si no. Escribe **un solo byte**, por eso fasm se queja con *invalid operand size* si le das `edx` (4 bytes). Va **`setg dl`**, y después `movzx edx, dl` lo agranda a 32 bits para sumarlo al contador.

#### Desafío
Arreglá el `setg` para que el programa cuente los positivos de la tabla: `EDI = 3`.

#### Pasos
1. Tocá **Ejecutar** y leé el error: marca la línea del `setg`.
2. Cambiá `setg    edx` por `setg    dl`.
3. Tocá **Ejecutar**: EDI = 3.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        xor     edi, edi                ; el contador
        xor     ebx, ebx                ; i = 0
contar:
        cmp     dword [valores + ebx*4], 0
        setg    edx                     ; ¿era positivo?
        movzx   edx, dl
        add     edi, edx
        inc     ebx
        cmp     ebx, CANTIDAD
        jb      contar                  ; do { } while (i < CANTIDAD)

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

segment readable writeable
valores     dd 15, -3, 0, 42, -100, 7
CANTIDAD    = ($ - valores) / 4
```

#### Estado esperado
```
EDI = 3
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        xor     edi, edi                ; el contador
        xor     ebx, ebx                ; i = 0
contar:
        cmp     dword [valores + ebx*4], 0
        setg    dl                      ; ¿era positivo?
        movzx   edx, dl
        add     edi, edx
        inc     ebx
        cmp     ebx, CANTIDAD
        jb      contar                  ; do { } while (i < CANTIDAD)

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

segment readable writeable
valores     dd 15, -3, 0, 42, -100, 7
CANTIDAD    = ($ - valores) / 4
```

#### Al superarla
Tres marcas de luz brillan en el costado del guardián. —Contó sin desviar a nadie —dice Sinapsis—. Eso el Gólem no lo sabía hacer.

Y fijate: este bucle es un **`do-while`**. La condición está al final, así que da al menos una vuelta.

#### Imagen
- Un guardián de vidrio con tres marcas de luz en el costado, mientras las chispas pasan sin detenerse.
- Nova de Cobre observa; Sinapsis señala las marcas con un filamento.

### Micro-misión R01-N08-P6 · El más grande

```meta
lugar: El cruce de los guardianes
personajes: Nova, Gheco
carta: cmovg | cmp edx, eax · cmovg eax, edx · copia solo si EDX era mayor (con signo) · un if sin salto
recompensa: xp 15, oro 15
```

#### Escena
—¿Cuál es la carga más grande de la tabla? —pregunta Gheco—. El guardián la quiere guardar en su cofre.

#### Gheco sugiere
Se empieza suponiendo que el primero es el más grande (`mov eax, [valores]`) y se recorre el resto. En cada vuelta, `cmp edx, eax` compara el valor nuevo con el mejor hasta ahora y **`cmovg eax, edx`** lo copia en EAX **solo si** era mayor, con signo. Es el `if (edx > eax) eax = edx;` en una sola orden.

#### Desafío
Completá la copia condicional para que EAX termine con el máximo: **42**.

#### Pasos
1. Buscá `___   eax, edx`.
2. Cambiá `___` por `cmovg`.
3. Tocá **Ejecutar**: EAX = 42 (`0000002Ah`).

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, [valores]          ; el primero es el maximo... por ahora
        mov     ebx, 1
maximo:
        mov     edx, [valores + ebx*4]
        cmp     edx, eax
        ___   eax, edx                  ; si EDX > EAX (con signo): EAX = EDX
        inc     ebx
        cmp     ebx, CANTIDAD
        jb      maximo

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

segment readable writeable
valores     dd 15, -3, 0, 42, -100, 7
CANTIDAD    = ($ - valores) / 4
```

#### Estado esperado
```
EAX = 42
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, [valores]          ; el primero es el maximo... por ahora
        mov     ebx, 1
maximo:
        mov     edx, [valores + ebx*4]
        cmp     edx, eax
        cmovg   eax, edx                ; si EDX > EAX (con signo): EAX = EDX
        inc     ebx
        cmp     ebx, CANTIDAD
        jb      maximo

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

segment readable writeable
valores     dd 15, -3, 0, 42, -100, 7
CANTIDAD    = ($ - valores) / 4
```

#### Al superarla
El cofre del guardián se cierra con un 42 adentro. —Ni un solo salto en la comparación —dice Gheco—. La CPU no tuvo nada que adivinar.

#### Imagen
- Un cofre de cristal que se cierra con una chispa grande adentro, marcada con un 42 de luz.
- Gheco, sentado sobre la tapa, satisfecho; Nova de Cobre sonríe.

### Micro-misión R01-N08-P7 · La misma tabla, sin signo

```meta
lugar: El cruce de los guardianes
personajes: Nova, Sinapsis
criatura: ogre
carta: cmova | el mismo recorrido con cmova (sin signo) · −3 = FFFFFFFDh es «el más grande» · elegí según tus números
recompensa: xp 15, oro 15
```

#### Escena
—Otro guardián, al lado, hizo la misma cuenta —dice Sinapsis— y guardó otra chispa. ¿Se equivocó?

#### Gheco sugiere
No se equivocó: lee los números **sin signo**. Cambiá `cmovg` por **`cmova`** (*above*) y mirá qué queda: −3 es `FFFFFFFDh`, que sin signo es 4.294.967.293, el más grande de todos. Es el ogro del `ja` y el `jg`: el mismo `cmp`, otra respuesta.

#### Desafío
Cambiá la copia condicional a sin signo: EAX tiene que quedar en `FFFFFFFDh`.

#### Pasos
1. Buscá `cmovg   eax, edx`.
2. Cambiá `cmovg` por `cmova`.
3. Tocá **Ejecutar**: EAX = `FFFFFFFDh`.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, [valores]
        mov     ebx, 1
maximo:
        mov     edx, [valores + ebx*4]
        cmp     edx, eax
        cmovg   eax, edx                ; ¿mayor con signo o sin signo?
        inc     ebx
        cmp     ebx, CANTIDAD
        jb      maximo

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

segment readable writeable
valores     dd 15, -3, 0, 42, -100, 7
CANTIDAD    = ($ - valores) / 4
```

#### Estado esperado
```
EAX = FFFFFFFDh
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, [valores]
        mov     ebx, 1
maximo:
        mov     edx, [valores + ebx*4]
        cmp     edx, eax
        cmova   eax, edx                ; ¿mayor con signo o sin signo?
        inc     ebx
        cmp     ebx, CANTIDAD
        jb      maximo

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

segment readable writeable
valores     dd 15, -3, 0, 42, -100, 7
CANTIDAD    = ($ - valores) / 4
```

#### Al superarla
—Los dos tenían razón —dice Nova—. Cada uno leyó los bits a su manera.

—Por eso, antes de elegir el salto —dice Sinapsis—, preguntate si tus números pueden ser negativos.

#### Imagen
- Dos guardianes de vidrio lado a lado, cada uno con un cofre: uno guarda un 42, el otro una chispa rara, gigante y oscura.
- Nova de Cobre los mira a los dos, entendiendo; Sinapsis entre ambos.

### Micro-misión R01-N08-P8 · La suma con loop

```meta
lugar: El cruce de los guardianes
personajes: Nova, Gheco
carta: loop | loop suma · ECX = ECX − 1 · salta a «suma» si ECX no llegó a 0
recompensa: xp 10, oro 10
```

#### Escena
—Sumá de 1 a 100 —dice Gheco—. Pero de atrás para adelante: 100 + 99 + 98… hasta el 1.

#### Gheco sugiere
**`loop suma`** resta 1 a **ECX** y, si no llegó a 0, salta a la etiqueta `suma`. Con `ECX = 100`, el cuerpo corre 100 veces: la primera con ECX = 100 y la última con ECX = 1. Por eso `add eax, ecx` suma 100 + 99 + … + 1.

#### Desafío
Completá el `loop` para que vuelva a la etiqueta `suma`: EAX tiene que quedar en **5050**.

#### Pasos
1. Buscá `loop    ___`.
2. Cambiá `___` por `suma`.
3. Tocá **Ejecutar**: EAX = 5050 (`000013BAh`).

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        xor     eax, eax                ; la suma
        mov     ecx, [n]                ; las vueltas
suma:
        add     eax, ecx
        loop    ___

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

segment readable writeable
n       dd 100
```

#### Estado esperado
```
EAX = 5050
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        xor     eax, eax                ; la suma
        mov     ecx, [n]                ; las vueltas
suma:
        add     eax, ecx
        loop    suma

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

segment readable writeable
n       dd 100
```

#### Al superarla
—Cinco mil cincuenta —dice Nova—. Como la cuenta del chico Gauss.

—Ahora probá con cero vueltas —dice Gheco, con una sonrisa que no le gusta nada a Nova.

#### Imagen
- Una escalera de luz con cien escalones que bajan, cada uno con su número; una chispa los recorre y va juntando su brillo.
- Nova de Cobre arriba de la escalera; Gheco espía desde el último escalón.

### Micro-misión R01-N08-P9 · Cero vueltas

```meta
lugar: El cruce de los guardianes
personajes: Nova, Sinapsis
criatura: ogre
carta: jecxz | jecxz fin_suma · salta si ECX = 0 · ponelo antes del loop: con ECX = 0, loop da 4294967296 vueltas
recompensa: xp 15, oro 15
```

#### Escena
Nova pone `n` en 0 y toca Ejecutar. El guardián empieza a dar vueltas y no para. —Se quedó girando —dice Sinapsis—. Con cero vueltas, `loop` da… todas.

#### Gheco sugiere
`loop` **primero resta y después pregunta**: con ECX = 0, la resta deja `FFFFFFFFh` y faltan más de cuatro mil millones de vueltas. Antes del bucle va **`jecxz fin_suma`** (*jump if ECX is zero*): si no hay vueltas que dar, saltea el bucle entero.

#### Desafío
Protegé el bucle con `jecxz` para que, con `n = 0`, termine enseguida con EAX = 0.

#### Pasos
1. Tocá **Ejecutar**: Nova avisa que se quedó dando vueltas.
2. Arriba de la etiqueta `suma:` (abajo de `mov ecx, [n]`), agregá `jecxz fin_suma`.
3. Tocá **Ejecutar**: EAX = 0.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        xor     eax, eax                ; la suma
        mov     ecx, [n]                ; las vueltas
suma:
        add     eax, ecx
        loop    suma
fin_suma:

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

segment readable writeable
n       dd 0
```

#### Estado esperado
```
EAX = 0
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        xor     eax, eax                ; la suma
        mov     ecx, [n]                ; las vueltas
        jecxz   fin_suma                ; sin vueltas, saltear el bucle
suma:
        add     eax, ecx
        loop    suma
fin_suma:

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

segment readable writeable
n       dd 0
```

#### Al superarla
El guardián se detiene en seco. —Cero es cero —dice Nova, aliviada.

—Para `loop`, no —dice Sinapsis—. Por eso se le pone una guardia en la puerta.

#### Imagen
- Un guardián de vidrio girando como un trompo, con estelas de luz, que se detiene de golpe.
- Nova de Cobre con la mano extendida, frenándolo; Sinapsis suspira aliviada.

### Micro-misión R01-N08-P10 · La tabla del 7

```meta
lugar: La escuela del Gremio
personajes: Nova, Gheco
carta: for + grimorio | mov ebx, 1 · cmp ebx, 10 · ja fin_para · ... · inc ebx · jmp para · call imprimir_dec muestra EAX
recompensa: xp 20, oro 20
```

#### Escena
La escuela del Gremio necesita la tabla del 7 para sus aprendices, del 1 al 10. —Y que se lea bien —dice Gheco—: `7 x 3 = 21`.

#### Gheco sugiere
Es un **`for (i = 1; i <= 10; i++)`**: `EBX` arranca en 1 y, antes de cada vuelta, si **es mayor que 10** se sale. «Mayor» sin signo es **`ja`**. Para mostrar los números se usa el **grimorio**: `call imprimir_dec` muestra el número que hay en EAX, `call imprimir_cadena` el texto que señala ESI y `call nueva_linea` baja de renglón. El grimorio no cambia ningún registro, así que EBX sigue contando.

#### Desafío
Completá la condición del `for` para que muestre la tabla del 7 del 1 al 10.

#### Pasos
1. Buscá `___     fin_para`.
2. Cambiá `___` por `ja`.
3. Tocá **Ejecutar**: diez renglones, del `7 x 1 = 7` al `7 x 10 = 70`.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     ebx, 1                  ; i = 1
para:
        cmp     ebx, 10
        ___     fin_para                ; si i > 10, salir
        mov     eax, 7
        call    imprimir_dec
        mov     esi, t_por
        call    imprimir_cadena
        mov     eax, ebx
        call    imprimir_dec
        mov     esi, t_igual
        call    imprimir_cadena
        imul    eax, ebx, 7             ; EAX = i * 7
        call    imprimir_dec
        call    nueva_linea
        inc     ebx                     ; i++
        jmp     para
fin_para:
        mov     ebx, 0
        call    salir

segment readable writeable
t_por       db ' x ', 0
t_igual     db ' = ', 0

include 'grimorio/linux32.inc'
```

#### Salida esperada
```
7 x 1 = 7
7 x 2 = 14
7 x 3 = 21
7 x 4 = 28
7 x 5 = 35
7 x 6 = 42
7 x 7 = 49
7 x 8 = 56
7 x 9 = 63
7 x 10 = 70
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     ebx, 1                  ; i = 1
para:
        cmp     ebx, 10
        ja      fin_para                ; si i > 10, salir
        mov     eax, 7
        call    imprimir_dec
        mov     esi, t_por
        call    imprimir_cadena
        mov     eax, ebx
        call    imprimir_dec
        mov     esi, t_igual
        call    imprimir_cadena
        imul    eax, ebx, 7             ; EAX = i * 7
        call    imprimir_dec
        call    nueva_linea
        inc     ebx                     ; i++
        jmp     para
fin_para:
        mov     ebx, 0
        call    salir

segment readable writeable
t_por       db ' x ', 0
t_igual     db ' = ', 0

include 'grimorio/linux32.inc'
```

#### Al superarla
Los aprendices del Gremio copian la tabla en sus pizarras de luz. —Con el grimorio, mostrar un número es una línea —dice Nova.

—Una línea tuya —dice Gheco—. Adentro hay muchas más. Algún día las vas a abrir.

#### Imagen
- Un aula del Gremio con pizarras de luz, cada una con una fila de figuras geométricas en vez de números; aprendices de vidrio copiándolas.
- Nova de Cobre frente a la clase con un libro de cobre abierto (el grimorio); Gheco sobre el escritorio.

### Micro-misión R01-N08-P11 · La tabla en Windows

```meta
lugar: La escuela del Gremio
personajes: Nova, Sinapsis
carta: el grimorio en Windows | include 'win32a.inc' arriba · include 'grimorio/win32.inc' al final · las mismas rutinas, el mismo código
recompensa: xp 20, oro 20
```

#### Escena
—La escuela de la otra orilla usa Windows —dice Sinapsis—. ¿Le servirá la misma tabla?

#### Gheco sugiere
El grimorio tiene una versión para Windows con **las mismas rutinas**, así que el bucle no cambia: cambian el principio y el final. Arriba van `format PE console`, `include 'win32a.inc'` y la sección `.text`; los datos van en la sección `.data`, y al final, **`include 'grimorio/win32.inc'`**. No hace falta la sección `.idata`: el grimorio trae la suya.

#### Desafío
Completá el `include` del final con el grimorio de Windows para que muestre la tabla del 7 del 1 al 5.

#### Pasos
1. Buscá `include 'grimorio/___.inc'`.
2. Cambiá `___` por `win32`.
3. Tocá **Ejecutar**: cinco renglones, del `7 x 1 = 7` al `7 x 5 = 35`.

#### Código inicial
```asm
format PE console 4.0
entry inicio
include 'win32a.inc'

section '.text' code readable executable
inicio:
        mov     ebx, 1                  ; i = 1
para:
        cmp     ebx, 5
        ja      fin_para                ; si i > 5, salir
        mov     eax, 7
        call    imprimir_dec
        mov     esi, t_por
        call    imprimir_cadena
        mov     eax, ebx
        call    imprimir_dec
        mov     esi, t_igual
        call    imprimir_cadena
        imul    eax, ebx, 7
        call    imprimir_dec
        call    nueva_linea
        inc     ebx
        jmp     para
fin_para:
        mov     ebx, 0
        call    salir

section '.data' data readable writeable
t_por       db ' x ', 0
t_igual     db ' = ', 0

include 'grimorio/___.inc'
```

#### Salida esperada
```
7 x 1 = 7
7 x 2 = 14
7 x 3 = 21
7 x 4 = 28
7 x 5 = 35
```

#### Solución
```asm
format PE console 4.0
entry inicio
include 'win32a.inc'

section '.text' code readable executable
inicio:
        mov     ebx, 1                  ; i = 1
para:
        cmp     ebx, 5
        ja      fin_para                ; si i > 5, salir
        mov     eax, 7
        call    imprimir_dec
        mov     esi, t_por
        call    imprimir_cadena
        mov     eax, ebx
        call    imprimir_dec
        mov     esi, t_igual
        call    imprimir_cadena
        imul    eax, ebx, 7
        call    imprimir_dec
        call    nueva_linea
        inc     ebx
        jmp     para
fin_para:
        mov     ebx, 0
        call    salir

section '.data' data readable writeable
t_por       db ' x ', 0
t_igual     db ' = ', 0

include 'grimorio/win32.inc'
```

#### Al superarla
—El mismo bucle en las dos orillas —dice Nova.

—Lo que cambia es cómo se le habla al sistema —dice Sinapsis—, y eso lo guarda el grimorio. Tu lógica es la misma.

#### Imagen
- Dos aulas en orillas opuestas de un río de luz, cada una con la misma pizarra de figuras; un puente de luz las une.
- Nova de Cobre en el medio del puente con el grimorio de cobre; Sinapsis vuela sobre el río.


## R01-N09 · Cadenas: el copista de la Constelación

```meta
tipo: tema
criatura: troll
padre: R01-N08
precio: 0
temas: prog.cadenas
usa: maq.direcciones, maq.banderas, prog.bucles, prog.entrada, prog.salida
```

### Crónica

En una torre de la Constelación trabaja el copista: copia, rellena, busca y compara textos larguísimos sin cansarse.

—Tiene un secreto —dice Sinapsis—. No copia letra por letra con la mano. Le dice a la máquina «repetí esto», y la máquina lo hace sola. Hacia adelante… o hacia atrás, si alguien le cambió la flecha.

### Objetivos

Usar las **órdenes de cadena** con sus prefijos de repetición: copiar (`movsb`), rellenar (`stosb`),
buscar (`scasb`), comparar (`cmpsb`) y recorrer de a una letra (`lodsb` y `stosb`). Medir el largo de
un texto. Entender la **bandera de dirección** (`DF`) y por qué hay que dejarla siempre como estaba.

### Antes de empezar

- Los bucles y los saltos (el nodo anterior) y el grimorio de Nova.
- Las direcciones y `lea` (el nodo de datos y direcciones).
- Del 8086: las órdenes de cadena con `SI` y `DI`.

### Explicación

#### Del 8086 a acá
Las órdenes de cadena son **las mismas** del 8086, con los registros de 32 bits:

| | 8086 | 32 bits |
|---|---|---|
| origen | `DS:SI` | **`ESI`** |
| destino | `ES:DI` | **`EDI`** (ya no hay que preparar `ES`: la memoria es plana) |
| contador de `rep` | `CX` | **`ECX`** |
| de a 4 bytes | — | `movsd`, `stosd`, `scasd`, `cmpsd`, `lodsd` |

#### Las cinco órdenes
Cada una hace **un** paso y después avanza sola sus punteros: 1 byte las terminadas en `b` (*byte*), 2
las terminadas en `w` y 4 las terminadas en `d`:

| Orden | Hace | Avanza |
|---|---|---|
| `movsb` | copia `[ESI]` en `[EDI]` | `ESI` y `EDI` |
| `stosb` | escribe `AL` en `[EDI]` | `EDI` |
| `lodsb` | lee `[ESI]` en `AL` | `ESI` |
| `scasb` | compara `AL` con `[EDI]` y prende las banderas | `EDI` |
| `cmpsb` | compara `[ESI]` con `[EDI]` y prende las banderas | `ESI` y `EDI` |

Para acordarse: **S**I es la **s**alida de los datos (*source*, el origen) y **D**I el **d**estino.

#### Los prefijos que repiten
Delante de una orden de cadena, un **prefijo** la repite, usando `ECX` como contador:

| Prefijo | Repite… | Se usa con |
|---|---|---|
| `rep` | `ECX` veces | `movsb`, `stosb` (copiar, rellenar) |
| `repe` (= `repz`) | mientras sean **iguales** y `ECX` no llegue a 0 | `cmpsb` (comparar) |
| `repne` (= `repnz`) | mientras sean **distintos** y `ECX` no llegue a 0 | `scasb` (buscar) |

Cuando `repe` o `repne` terminan, hay que mirar **por qué**: por la condición (se encontró algo, o hubo
una diferencia: lo dice `ZF`) o porque `ECX` llegó a 0.

#### La bandera de dirección: `DF`
- **`cld`** (*clear direction*): `DF = 0`, los punteros **suben**. Es lo normal.
- **`std`** (*set direction*): `DF = 1`, los punteros **bajan**: se recorre hacia atrás.

Linux y Windows esperan que **`DF` esté en 0** cada vez que se llama a una función. Si la cambiás con
`std`, volvé a ponerla en 0 con `cld` **enseguida** después de usarla.

#### El largo de un texto
Así mide el grimorio un texto terminado en 0:
```asm
        mov     edi, frase
        xor     eax, eax        ; AL = 0: buscar el 0 del final
        mov     ecx, -1         ; "sin límite"
        repne   scasb
        not     ecx
        dec     ecx             ; ECX = el largo
```
¿Por qué `not` y `dec`? `ECX` empieza en −1, y `scasb` le resta 1 por cada byte que revisa, **incluido el
0**. Con un texto de *n* letras, revisa *n* + 1 bytes y `ECX` termina en −1 − (*n* + 1). **`not`** invierte
todos los bits, que es lo mismo que cambiarle el signo y restarle 1: queda *n* + 1. El `dec` saca el 0.

#### Mayúsculas
Las letras minúsculas están 32 lugares después de las mayúsculas en la tabla ASCII (`'a'` es 97 y `'A'`,
65). Para pasar a mayúscula se resta `'a' - 'A'` (= 32), pero solo si la letra está entre `'a'` y `'z'`.
Las letras con tilde no están en ese tramo: por eso los textos del curso no las usan.

### Código de ejemplo

```asm
; El copista de la Constelacion: largo, copia, relleno, comparacion, mayusculas y busqueda hacia atras.
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     esi, t_titulo
        call    imprimir_cadena
        cld                             ; DF = 0: hacia adelante

        ; [1] el largo: repne scasb busca el 0 del final
        mov     edi, frase
        xor     eax, eax
        mov     ecx, -1
        repne   scasb
        not     ecx
        dec     ecx
        mov     [largo], ecx
        mov     esi, t_largo
        call    imprimir_cadena
        mov     eax, ecx
        call    imprimir_dec
        call    nueva_linea

        ; [2] copiar: rep movsb copia ECX bytes de [ESI] a [EDI]
        mov     esi, frase
        mov     edi, copia
        mov     ecx, [largo]
        inc     ecx                     ; +1 para llevarse tambien el 0
        rep     movsb
        mov     esi, t_copia
        call    imprimir_cadena
        mov     esi, copia
        call    imprimir_cadena
        call    nueva_linea

        ; [3] rellenar: rep stosb escribe AL en ECX bytes desde [EDI]
        mov     edi, linea
        mov     al, '='
        mov     ecx, 30
        rep     stosb
        mov     byte [edi], 0           ; EDI quedo justo despues: ahi va el 0
        mov     esi, t_relleno
        call    imprimir_cadena
        mov     esi, linea
        call    imprimir_cadena
        call    nueva_linea

        ; [4] comparar: repe cmpsb avanza mientras [ESI] = [EDI]
        mov     esi, nombre_a
        mov     edi, nombre_b
        mov     ecx, 5                  ; 4 letras + el 0
        repe    cmpsb
        je      son_iguales
        mov     eax, 5
        sub     eax, ecx                ; cuantas comparo...
        dec     eax                     ; ...la ultima fue la distinta
        mov     esi, t_distintas
        call    imprimir_cadena
        call    imprimir_dec
        call    nueva_linea
        jmp     paso5
son_iguales:
        mov     esi, t_iguales
        call    imprimir_cadena

        ; [5] de a una letra: lodsb lee, stosb escribe
paso5:
        mov     esi, minusculas
        mov     edi, mayusculas
letra:
        lodsb                           ; AL = [ESI], ESI++
        cmp     al, 'a'
        jb      guardar
        cmp     al, 'z'
        ja      guardar
        sub     al, 'a' - 'A'           ; minuscula -> mayuscula
guardar:
        stosb                           ; [EDI] = AL, EDI++
        test    al, al
        jnz     letra                   ; hasta copiar el 0
        mov     esi, t_mayus
        call    imprimir_cadena
        mov     esi, mayusculas
        call    imprimir_cadena
        call    nueva_linea

        ; [6] hacia ATRAS: con std, scasb resta 1 a EDI
        mov     ecx, [largo]
        lea     edi, [frase + ecx - 1]  ; la ultima letra
        mov     al, ' '
        std                             ; DF = 1: hacia atras
        repne   scasb                   ; buscar el ultimo espacio
        cld                             ; ¡volver a DF = 0 enseguida!
        lea     ebx, [edi + 2]          ; EDI quedo una antes del espacio
        mov     esi, t_ultima
        call    imprimir_cadena
        mov     esi, ebx
        call    imprimir_cadena
        call    nueva_linea

        mov     ebx, 0
        call    salir

segment readable writeable
frase       db 'Constelacion de Silicio', 0
nombre_a    db 'Nova', 0
nombre_b    db 'Nove', 0
minusculas  db 'hola nova, soy una chispa', 0
largo       dd 0
copia       rb 64
linea       rb 32
mayusculas  rb 64
t_titulo    db '== El copista de la Constelacion ==', 10, 0
t_largo     db '[1] largo de la frase (repne scasb): ', 0
t_copia     db '[2] copia (rep movsb): ', 0
t_relleno   db '[3] relleno (rep stosb): ', 0
t_distintas db '[4] Nova contra Nove (repe cmpsb): distintas en la posicion ', 0
t_iguales   db '[4] Nova contra Nove (repe cmpsb): iguales', 10, 0
t_mayus     db '[5] mayusculas (lodsb / stosb): ', 0
t_ultima    db '[6] ultima palabra, buscando hacia atras (std): ', 0

include 'grimorio/linux32.inc'
```

### Salida esperada

```
== El copista de la Constelacion ==
[1] largo de la frase (repne scasb): 23
[2] copia (rep movsb): Constelacion de Silicio
[3] relleno (rep stosb): ==============================
[4] Nova contra Nove (repe cmpsb): distintas en la posicion 3
[5] mayusculas (lodsb / stosb): HOLA NOVA, SOY UNA CHISPA
[6] ultima palabra, buscando hacia atras (std): Silicio
```

### ¿Para qué sirve?

`strlen`, `strcpy`, `memset`, `memcmp` y `strchr` de C, en su versión más simple, son `repne scasb`,
`rep movsb`, `rep stosb`, `repe cmpsb` y otra vez `repne scasb`. Las versiones de verdad usan trucos más
rápidos (los vas a ver con SIMD), pero la idea es esta. Y `toupper()` de C, para letras sin tilde, es el
`sub al, 32`.

### Errores habituales

**Troll: `std` sin su `cld`.** Si te olvidás de volver a `DF = 0`, el próximo `rep movsb` copia **para
atrás**, encima de lo que haya antes del destino. Y si llamás al sistema con `DF = 1`, puede fallar de
formas muy raras.

**Orco: `ECX` sin cargar.** `rep movsb` con un valor viejo en `ECX` (por ejemplo `12345678h`) copia 305
millones de bytes, hasta que se sale de la memoria: *Segmentation fault*.

**Ogro: comparar de más.** `repe cmpsb` con `ECX = 32` para comparar textos de 5 letras **sigue
comparando después del 0**, con lo que haya en la memoria a continuación, y una contraseña correcta sale
«incorrecta». Se compara **el largo + 1** (con el 0).

**Ogro: copiar sin el 0.** Si copiás solo el largo, la copia no lleva el 0 del final, y al mostrarla puede
aparecer pegado lo que había antes en el destino.

**Goblin: `ESI` y `EDI` al revés.** `movsb` copia **de** `ESI` **a** `EDI`. Si los cargás al revés, pisás
el original con lo que haya en el destino.

### Prueba del sello

- ¿Qué registros usan `movsb`, `stosb` y `scasb`? ¿Cuál avanza en cada caso?
- ¿Qué diferencia hay entre `rep`, `repe` y `repne`?
- Después de un `repne scasb`, ¿cómo sabés si encontró lo que buscaba?
- ¿Para qué sirve `DF`? ¿Por qué hay que volver a `cld` enseguida después de `std`?
- ¿Por qué `repne scasb` con `ECX = −1`, `not` y `dec` da el largo de un texto?

### Referencias

- [`movs`](https://www.felixcloutier.com/x86/movs:movsb:movsw:movsd:movsq) · copiar de a un byte, dos, cuatro u ocho · referencia de órdenes x86, en inglés
- [`scas`](https://www.felixcloutier.com/x86/scas:scasb:scasw:scasd) · buscar un byte en un texto · referencia de órdenes x86, en inglés

### Micro-misión R01-N09-P1 · Medir el nombre

```meta
lugar: La torre del copista
personajes: Nova, Sinapsis
carta: el largo con repne scasb | AL = 0, ECX = −1 · repne scasb busca el 0 · not ecx · dec ecx = el largo
recompensa: xp 15, oro 15
```

#### Escena
El copista le pide a Nova que mida su nombre completo antes de copiarlo en el libro de la torre.

#### Gheco sugiere
**`scasb`** compara `AL` con el byte que señala `EDI` y avanza `EDI`. Con el prefijo **`repne`** se repite **mientras sean distintos**: con `AL = 0`, recorre el texto hasta encontrar el 0 del final. Por cada byte que revisa le resta 1 a `ECX`, así que después, `not ecx` y `dec ecx` dejan el largo.

El `cld` del principio pone la bandera de dirección en 0, para que las órdenes de cadena recorran **hacia adelante** (la vas a usar en «La flecha al revés»).

#### Desafío
Completá el prefijo para que `ECX` termine con el largo de `'Nova de Cobre'`: **13**.

#### Pasos
1. Buscá `___   scasb`.
2. Cambiá `___` por `repne`.
3. Tocá **Ejecutar**: ECX = 13 (`0000000Dh`).

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        cld
        mov     edi, nombre
        xor     eax, eax                ; AL = 0: buscar el 0 del final
        mov     ecx, -1                 ; sin limite
        ___   scasb
        not     ecx
        dec     ecx                     ; ECX = el largo

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

segment readable writeable
nombre  db 'Nova de Cobre', 0
```

#### Estado esperado
```
ECX = 13
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        cld
        mov     edi, nombre
        xor     eax, eax                ; AL = 0: buscar el 0 del final
        mov     ecx, -1                 ; sin limite
        repne   scasb
        not     ecx
        dec     ecx                     ; ECX = el largo

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

segment readable writeable
nombre  db 'Nova de Cobre', 0
```

#### Al superarla
—Trece —anota el copista—. Contando los espacios, que también son letras para la máquina.

#### Imagen
- Un copista de vidrio en una torre llena de rollos de luz, midiendo una cinta luminosa con una regla.
- Nova de Cobre le dicta su nombre; Sinapsis flota cerca de un atril.

### Micro-misión R01-N09-P2 · La copia de una vez

```meta
lugar: La torre del copista
personajes: Nova, Gheco
carta: rep movsb | ESI = origen · EDI = destino · ECX = cuántos bytes (con el 0) · rep movsb copia todo
recompensa: xp 15, oro 15
```

#### Escena
—Copiá el nombre de la Constelación en el libro —dice Gheco—. Pero sin escribir letra por letra.

#### Gheco sugiere
**`movsb`** copia un byte de `[ESI]` a `[EDI]` y avanza los dos. Con **`rep`** delante, lo repite `ECX` veces. Acá `ECX = 13`: las 12 letras de `Constelacion` y el 0 del final, para que la copia también sepa dónde termina.

#### Desafío
Completá el prefijo para que la copia muestre `Constelacion`.

#### Pasos
1. Buscá `___     movsb`.
2. Cambiá `___` por `rep`.
3. Tocá **Ejecutar**: se ve `Constelacion`.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        cld
        mov     esi, original           ; de donde
        mov     edi, copia              ; a donde
        mov     ecx, 13                 ; 12 letras + el 0
        ___     movsb
        mov     esi, copia
        call    imprimir_cadena
        call    nueva_linea
        mov     ebx, 0
        call    salir

segment readable writeable
original    db 'Constelacion', 0
copia       rb 32

include 'grimorio/linux32.inc'
```

#### Salida esperada
```
Constelacion
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        cld
        mov     esi, original           ; de donde
        mov     edi, copia              ; a donde
        mov     ecx, 13                 ; 12 letras + el 0
        rep     movsb
        mov     esi, copia
        call    imprimir_cadena
        call    nueva_linea
        mov     ebx, 0
        call    salir

segment readable writeable
original    db 'Constelacion', 0
copia       rb 32

include 'grimorio/linux32.inc'
```

#### Al superarla
La palabra aparece en el libro en un solo destello. —Ni una letra a mano —dice Gheco.

#### Imagen
- Un libro de luz abierto donde una palabra aparece de golpe, copiada desde un rollo luminoso.
- Gheco sobre el libro, con las patitas levantadas para no tapar nada; Nova de Cobre lo mira.

### Micro-misión R01-N09-P3 · De dónde y a dónde

```meta
lugar: La torre del copista
personajes: Nova, Sinapsis
criatura: goblin
carta: ESI y EDI | movsb copia DE ESI A EDI · al revés, el original se pisa con el destino vacío
recompensa: xp 15, oro 15
```

#### Escena
—Copié el nombre de Sinapsis —dice Nova— y en la copia no hay nada. Y el original… ¡se borró!

#### Gheco sugiere
`movsb` copia **de `ESI`** (el origen) **a `EDI`** (el destino). El programa los cargó al revés: copió el destino, que estaba vacío, **encima** del original. Es el goblin de los punteros cruzados: `ESI` tiene que señalar a `original` y `EDI` a `copia`.

#### Desafío
Corregí los punteros para que la copia muestre `Sinapsis`.

#### Pasos
1. Buscá `mov     esi, copia` y `mov     edi, original`.
2. Cambiá la primera por `mov esi, original` y la segunda por `mov edi, copia`.
3. Tocá **Ejecutar**: se ve `Sinapsis`.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        cld
        mov     esi, copia
        mov     edi, original
        mov     ecx, 9                  ; 8 letras + el 0
        rep     movsb
        mov     esi, copia
        call    imprimir_cadena
        call    nueva_linea
        mov     ebx, 0
        call    salir

segment readable writeable
original    db 'Sinapsis', 0
copia       rb 16

include 'grimorio/linux32.inc'
```

#### Salida esperada
```
Sinapsis
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        cld
        mov     esi, original
        mov     edi, copia
        mov     ecx, 9                  ; 8 letras + el 0
        rep     movsb
        mov     esi, copia
        call    imprimir_cadena
        call    nueva_linea
        mov     ebx, 0
        call    salir

segment readable writeable
original    db 'Sinapsis', 0
copia       rb 16

include 'grimorio/linux32.inc'
```

#### Al superarla
—**S**I, la **s**alida; **D**I, el **d**estino —dice Sinapsis—. Que no se te crucen más.

#### Imagen
- Dos rollos de luz unidos por un chorro de letras que va en la dirección equivocada, vaciando el rollo lleno.
- Nova de Cobre da vuelta el chorro con el guantelete; Sinapsis se agarra la cabeza con un filamento.

### Micro-misión R01-N09-P4 · La línea de estrellas

```meta
lugar: La torre del copista
personajes: Nova, Gheco
carta: rep stosb | AL = el carácter · EDI = dónde · ECX = cuántos · después, EDI quedó justo detrás: ahí va el 0
recompensa: xp 15, oro 15
```

#### Escena
—El copista adorna cada capítulo con una línea de diez estrellas —dice Gheco—. Hacela vos.

#### Gheco sugiere
**`stosb`** escribe el byte de **`AL`** donde señala `EDI` y avanza. Con `rep`, lo repite `ECX` veces: rellena. Al terminar, `EDI` quedó justo detrás de lo último escrito, y ahí va el 0 que cierra el texto. Un carácter entre comillas simples, como `'*'`, es su número en la tabla ASCII.

#### Desafío
Completá el carácter de relleno para que se vean diez estrellas: `**********`.

#### Pasos
1. Buscá `mov     al, ___`.
2. Cambiá `___` por `'*'` (con las comillas simples).
3. Tocá **Ejecutar**.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        cld
        mov     edi, linea
        mov     al, ___                 ; el caracter de relleno
        mov     ecx, 10                 ; cuantos
        rep     stosb
        mov     byte [edi], 0           ; cerrar el texto
        mov     esi, linea
        call    imprimir_cadena
        call    nueva_linea
        mov     ebx, 0
        call    salir

segment readable writeable
linea   rb 16

include 'grimorio/linux32.inc'
```

#### Salida esperada
```
**********
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        cld
        mov     edi, linea
        mov     al, '*'                 ; el caracter de relleno
        mov     ecx, 10                 ; cuantos
        rep     stosb
        mov     byte [edi], 0           ; cerrar el texto
        mov     esi, linea
        call    imprimir_cadena
        call    nueva_linea
        mov     ebx, 0
        call    salir

segment readable writeable
linea   rb 16

include 'grimorio/linux32.inc'
```

#### Al superarla
Diez estrellas de luz se ordenan en fila sobre la página. —El copista va a querer que le hagas todos los capítulos —dice Gheco.

#### Imagen
- Una página de luz con una fila de diez estrellas brillantes como guarda.
- Gheco cuenta las estrellas con la cola; Nova de Cobre sonríe.

### Micro-misión R01-N09-P5 · La puerta de la contraseña

```meta
lugar: La torre del copista
personajes: Nova, Sinapsis
criatura: ogre
carta: repe cmpsb | ECX = el largo + 1 (con el 0) · si termina con ZF = 1, eran iguales · con ECX de más compara basura
recompensa: xp 20, oro 20
```

#### Escena
La puerta de la biblioteca de la torre pide una contraseña. Nova escribe `cobre`, que es la correcta… y la puerta dice que no.

#### Gheco sugiere
**`repe cmpsb`** compara `[ESI]` con `[EDI]` y sigue **mientras sean iguales**, hasta que `ECX` llega a 0. El programa pone `ECX = 32`: después de las 5 letras y el 0, sigue comparando lo que haya en la memoria, que ya no es la contraseña. Es el ogro de comparar de más. Hay que comparar **el largo + 1**: las 5 letras de `cobre` y su 0. Si las dos terminan juntas, todo coincide y queda `ZF = 1`.

Después, **`jne incorrecta`** («saltar si no es igual») salta cuando quedó `ZF = 0`: hubo una diferencia.

#### Desafío
Corregí cuántos bytes se comparan para que, con `cobre`, la puerta se abra.

#### Pasos
1. Tocá **Ejecutar**: la entrada es `cobre`, y dice «Contrasena incorrecta.».
2. Buscá `mov     ecx, 32                 ; ¿cuantos bytes comparar?`.
3. Cambiá `32` por `6` (5 letras + el 0) y tocá **Ejecutar**.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     esi, t_pregunta
        call    imprimir_cadena
        mov     edi, intento
        mov     ecx, 32
        call    leer_linea              ; lee un renglon (sin el Enter) y le pone su 0
        cld
        mov     esi, clave
        mov     edi, intento
        mov     ecx, 32                 ; ¿cuantos bytes comparar?
        repe    cmpsb
        jne     incorrecta              ; ZF = 0: hubo una diferencia
        mov     esi, t_abre
        jmp     mostrar
incorrecta:
        mov     esi, t_no
mostrar:
        call    imprimir_cadena
        mov     ebx, 0
        call    salir

segment readable writeable
clave       db 'cobre', 0
intento     rb 32
t_pregunta  db 'Contrasena? ', 0
t_abre      db 'La puerta se abre.', 10, 0
t_no        db 'Contrasena incorrecta.', 10, 0

include 'grimorio/linux32.inc'
```

#### Entrada
```
cobre
```

#### Salida esperada
```
Contrasena? La puerta se abre.
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     esi, t_pregunta
        call    imprimir_cadena
        mov     edi, intento
        mov     ecx, 32
        call    leer_linea              ; lee un renglon (sin el Enter) y le pone su 0
        cld
        mov     esi, clave
        mov     edi, intento
        mov     ecx, 6                  ; ¿cuantos bytes comparar?
        repe    cmpsb
        jne     incorrecta              ; ZF = 0: hubo una diferencia
        mov     esi, t_abre
        jmp     mostrar
incorrecta:
        mov     esi, t_no
mostrar:
        call    imprimir_cadena
        mov     ebx, 0
        call    salir

segment readable writeable
clave       db 'cobre', 0
intento     rb 32
t_pregunta  db 'Contrasena? ', 0
t_abre      db 'La puerta se abre.', 10, 0
t_no        db 'Contrasena incorrecta.', 10, 0

include 'grimorio/linux32.inc'
```

#### Al superarla
La puerta de la biblioteca se abre con un suspiro de luz. —Comparaba hasta lo que no era suyo —dice Sinapsis—. Ahora compara justo lo que tiene que comparar.

Fijate también en **`leer_linea`**, del grimorio: le das en `EDI` dónde guardar y en `ECX` cuánto lugar hay, y lee un renglón del teclado sin el Enter, ya cerrado con su 0.

#### Imagen
- Una puerta redonda de vidrio en lo alto de la torre, abriéndose con un halo de luz; detrás, estantes con rollos.
- Nova de Cobre frente a la puerta; Sinapsis ilumina el teclado de luz de la cerradura.

### Micro-misión R01-N09-P6 · Todo en mayúsculas

```meta
lugar: La torre del copista
personajes: Nova, Gheco
carta: lodsb y stosb | lodsb: AL = [ESI], ESI++ · stosb: [EDI] = AL, EDI++ · minúscula − 32 = mayúscula
recompensa: xp 15, oro 15
```

#### Escena
—Los títulos del libro van en mayúsculas —dice Gheco—. El copista los escribió todos en minúsculas.

#### Gheco sugiere
El bucle trae una letra con **`lodsb`** (la deja en `AL` y avanza `ESI`), la cambia si es minúscula y la deja en el destino con **`stosb`**. Entre `'a'` y `'A'` hay 32 lugares en la tabla ASCII, así que, para pasar a mayúscula, se le resta **32** (o, lo que es lo mismo, `'a' - 'A'`). El bucle termina cuando copia el 0.

Al final de cada vuelta, `test al, al` y **`jnz letra`** («saltar si no es cero») vuelven a empezar mientras la letra copiada no sea el 0 del final.

#### Desafío
Completá la resta para que el título quede `NOVA DE COBRE`.

#### Pasos
1. Buscá `sub     al, ___`.
2. Cambiá `___` por `32`.
3. Tocá **Ejecutar**: `NOVA DE COBRE`.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        cld
        mov     esi, titulo
        mov     edi, mayusculas
letra:
        lodsb                           ; AL = [ESI], ESI++
        cmp     al, 'a'
        jb      guardar                 ; antes de la 'a': no es minuscula
        cmp     al, 'z'
        ja      guardar                 ; despues de la 'z': tampoco
        sub     al, ___                 ; minuscula -> mayuscula
guardar:
        stosb                           ; [EDI] = AL, EDI++
        test    al, al
        jnz     letra                   ; hasta copiar el 0
        mov     esi, mayusculas
        call    imprimir_cadena
        call    nueva_linea
        mov     ebx, 0
        call    salir

segment readable writeable
titulo      db 'nova de cobre', 0
mayusculas  rb 32

include 'grimorio/linux32.inc'
```

#### Salida esperada
```
NOVA DE COBRE
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        cld
        mov     esi, titulo
        mov     edi, mayusculas
letra:
        lodsb                           ; AL = [ESI], ESI++
        cmp     al, 'a'
        jb      guardar                 ; antes de la 'a': no es minuscula
        cmp     al, 'z'
        ja      guardar                 ; despues de la 'z': tampoco
        sub     al, 32                  ; minuscula -> mayuscula
guardar:
        stosb                           ; [EDI] = AL, EDI++
        test    al, al
        jnz     letra                   ; hasta copiar el 0
        mov     esi, mayusculas
        call    imprimir_cadena
        call    nueva_linea
        mov     ebx, 0
        call    salir

segment readable writeable
titulo      db 'nova de cobre', 0
mayusculas  rb 32

include 'grimorio/linux32.inc'
```

#### Al superarla
—Los espacios quedaron igual —nota Nova.

—Porque no están entre la `a` y la `z` —dice Gheco—. El bucle solo toca lo que tiene que tocar.

#### Imagen
- Letras de luz chiquitas que entran por un lado de una prensa de vidrio y salen grandes por el otro.
- Gheco empuja la palanca de la prensa; Nova de Cobre recibe las letras grandes.

### Micro-misión R01-N09-P7 · La flecha al revés

```meta
lugar: La torre del copista
personajes: Nova, Sinapsis
criatura: troll
carta: std y cld | std: DF = 1, hacia atrás · cld: DF = 0, hacia adelante · después de std, cld enseguida
recompensa: xp 15, oro 15
```

#### Escena
El copista busca la última palabra de una frase, recorriéndola para atrás. Encuentra la palabra… y deja la flecha de la torre dada vuelta.

#### Gheco sugiere
Con **`std`**, `DF = 1` y las órdenes de cadena **bajan**: `repne scasb` busca desde la última letra hacia atrás. Funciona, pero después **hay que volver a `DF = 0`** con **`cld`**: si no, la próxima copia sale para atrás, y el sistema espera encontrar `DF` en 0. Es el troll de la flecha dada vuelta.

#### Desafío
Agregá el `cld` que falta para que el programa termine con `DF = 0`. `DL` tiene que quedar con la primera letra de la última palabra.

#### Pasos
1. Tocá **Ejecutar** y mirá DF en el tablero: quedó en 1.
2. Abajo de `repne   scasb`, agregá `cld`.
3. Tocá **Ejecutar**: DF = 0.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        lea     edi, [frase + LARGO - 1] ; la ultima letra
        mov     al, ' '
        mov     ecx, LARGO
        std                             ; DF = 1: hacia atras
        repne   scasb                   ; buscar el ultimo espacio
        mov     dl, [edi + 2]           ; la primera letra de la ultima palabra

fin:
        mov     eax, 1
        int     0x80

segment readable writeable
frase   db 'Constelacion de Silicio', 0
LARGO   = $ - frase - 1
```

#### Estado esperado
```
DF = 0
DL = 'S'
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        lea     edi, [frase + LARGO - 1] ; la ultima letra
        mov     al, ' '
        mov     ecx, LARGO
        std                             ; DF = 1: hacia atras
        repne   scasb                   ; buscar el ultimo espacio
        cld                             ; ¡volver a DF = 0 enseguida!
        mov     dl, [edi + 2]           ; la primera letra de la ultima palabra

fin:
        mov     eax, 1
        int     0x80

segment readable writeable
frase   db 'Constelacion de Silicio', 0
LARGO   = $ - frase - 1
```

#### Al superarla
La flecha de la torre vuelve a apuntar hacia adelante. —Y en `DL` quedó la `S` de Silicio —dice Sinapsis—: la primera letra de la última palabra. Como `scasb` resta 1 después de comparar, `EDI` quedó una antes del espacio; por eso el `+ 2`.

#### Imagen
- Una gran flecha de luz en la pared de la torre, girando para volver a apuntar hacia adelante.
- Nova de Cobre empuja la flecha con el guantelete; Sinapsis señala una palabra iluminada en un rollo.

### Micro-misión R01-N09-P8 · El censor del Gremio

```meta
lugar: La escuela del Gremio
personajes: Nova, Gheco
carta: buscar con repne scasb | AL = 'a' · repne scasb salta a la próxima 'a' · EDI quedó una después: [edi − 1]
recompensa: xp 20, oro 20
```

#### Escena
El censor del Gremio quiere tapar todas las letras `a` de un aviso con estrellas. —Sin revisar letra por letra a mano —dice Gheco.

#### Gheco sugiere
Con `AL = 'a'`, **`repne scasb`** avanza hasta la próxima `a` (o hasta que `ECX` llegue a 0). Si la encontró, `ZF = 1`, y como `scasb` avanza después de comparar, `EDI` quedó **una después** de la `a`: la `a` está en **`[edi - 1]`**. Ahí se escribe la estrella, y se sigue buscando mientras queden letras.

#### Desafío
Completá dónde se escribe la estrella para que el aviso quede censurado.

#### Pasos
1. Buscá `mov     byte [___], '*'`.
2. Cambiá `___` por `edi - 1`.
3. Tocá **Ejecutar**: `El t*ller *bre * l*s nueve`.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        cld
        mov     edi, aviso              ; el largo del aviso, sin el 0
        xor     eax, eax
        mov     ecx, -1
        repne   scasb
        not     ecx
        dec     ecx
        mov     edi, aviso
        mov     al, 'a'
buscar:
        repne   scasb                   ; la proxima 'a' (o se acaban las letras)
        jne     listo                   ; ZF = 0: no habia mas
        mov     byte [___], '*'         ; EDI quedo una despues de la 'a'
        test    ecx, ecx
        jnz     buscar                  ; quedan letras: seguir
listo:
        mov     esi, aviso
        call    imprimir_cadena
        call    nueva_linea
        mov     ebx, 0
        call    salir

segment readable writeable
aviso   db 'El taller abre a las nueve', 0

include 'grimorio/linux32.inc'
```

#### Salida esperada
```
El t*ller *bre * l*s nueve
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        cld
        mov     edi, aviso              ; el largo del aviso, sin el 0
        xor     eax, eax
        mov     ecx, -1
        repne   scasb
        not     ecx
        dec     ecx
        mov     edi, aviso
        mov     al, 'a'
buscar:
        repne   scasb                   ; la proxima 'a' (o se acaban las letras)
        jne     listo                   ; ZF = 0: no habia mas
        mov     byte [edi - 1], '*'     ; EDI quedo una despues de la 'a'
        test    ecx, ecx
        jnz     buscar                  ; quedan letras: seguir
listo:
        mov     esi, aviso
        call    imprimir_cadena
        call    nueva_linea
        mov     ebx, 0
        call    salir

segment readable writeable
aviso   db 'El taller abre a las nueve', 0

include 'grimorio/linux32.inc'
```

#### Al superarla
—Cinco `a`, cinco estrellas —dice Gheco—, y la máquina saltó de una a otra sola.

El censor cuelga el aviso en la puerta del Gremio, todo estrellado.

#### Imagen
- Un cartel de luz en la puerta del Gremio con algunas figuras tapadas por estrellas brillantes.
- Nova de Cobre pega la última estrella; Gheco, en su hombro, aplaude.


## R01-N10 · Pila y procedimientos: la torre de las llamadas

```meta
tipo: tema
criatura: troll
padre: R01-N09
precio: 0
temas: maq.pila, prog.funciones, prog.recursion
usa: maq.registros, maq.direcciones, maq.saltos, prog.salida
```

### Crónica

En la espalda del Gólem había una torre de platos. Acá hay una torre de cristal que llega hasta el cielo, y cada vez que alguien llama a una rutina se le agrega un piso.

—Cada piso tiene lo mismo —explica Sinapsis—: los datos que te pasaron, la dirección para volver y un rincón para tus cosas. Cuando terminás, desarmás tu piso. Si te olvidás de algo, el de abajo vuelve a cualquier lado.

### Objetivos

Entender **por dentro** cómo funcionan `call` y `ret`; pasar **datos por la pila**; armar el **marco** de
una rutina con `EBP`; usar **variables locales**; ver qué pasa en la pila con la **recursión**, y saber qué
registros hay que guardar.

### Antes de empezar

- `ESP` y `EBP`, y que cada `push` baja 4 (el nodo de los registros).
- Los saltos y el grimorio (el nodo de decisiones y bucles).
- Del 8086: `push`, `pop`, `call`, `ret` y la pila pareja.

### Explicación

#### Del 8086 a acá
| | 8086 | 32 bits |
|---|---|---|
| `push` / `pop` | de a 2 bytes, con `SP` | de a **4** bytes, con `ESP` |
| `call` | guarda `IP` (2 bytes) | guarda **`EIP`** (4 bytes) |
| datos de una rutina | por registros | por registros **o por la pila** (lo que hacen C, Windows y Linux) |
| `push 5` | no existía | **sí** existe |

#### La pila, de nuevo
La pila es un pedazo de memoria que se usa **de arriba hacia abajo**. `ESP` señala el **tope**, el último
valor guardado:

- **`push valor`**: baja `ESP` 4 bytes y guarda el valor ahí.
- **`pop registro`**: copia el valor del tope en el registro y sube `ESP` 4 bytes.

Lo último que entra es lo primero que sale, como en una torre de platos.

#### `call` y `ret` por dentro
- **`call rutina`** = `push` de la dirección de la **orden siguiente** + salto a `rutina`.
- **`ret`** = `pop` de esa dirección + salto ahí.

O sea, `call` deja en el tope de la pila **la dirección de vuelta**. Por eso, **cuando se ejecuta `ret`,
en el tope tiene que estar esa dirección**. Si dejaste algo apilado de más, o sacaste de más, `ret` salta
a cualquier lado.

#### Pasar datos por la pila
Los registros son pocos. La forma de C, de Windows y de Linux es **apilar los datos antes del `call`**:
```asm
        push    7               ; segundo dato
        push    5               ; primer dato (el último apilado queda más cerca del tope)
        call    sumar
        add     esp, 8          ; quien apiló, limpia: 2 datos × 4 bytes
```
Se apilan **del último al primero**, así el primero queda más cerca. El `add esp, 8` los saca sin leerlos.

#### El marco: `EBP` como punto fijo
Adentro de la rutina, `ESP` se mueve con cada `push`. Para encontrar los datos siempre en el mismo lugar se
usa **`EBP`** como punto fijo. Es el **marco** de la rutina (en inglés, *stack frame*):
```asm
sumar:  push    ebp             ; 1) guardar el EBP de quien llamó
        mov     ebp, esp        ; 2) EBP = este punto de la pila
        sub     esp, 4          ; 3) (si hace falta) lugar para variables locales
        ...
        mov     esp, ebp        ; 4) liberar las locales
        pop     ebp             ; 5) devolver el EBP de quien llamó
        ret
```
Con eso, la pila queda así:

```
  dirección      contenido
  [ebp + 12]     segundo dato        (7)      ← lo apiló quien llamó
  [ebp + 8]      primer dato         (5)      ← lo apiló quien llamó
  [ebp + 4]      dirección de vuelta          ← la puso call
  [ebp]          EBP de quien llamó           ← push ebp
  [ebp - 4]      variable local 1             ← sub esp, 4
  [ebp - 8]      variable local 2             ← (si hay)
```
Regla práctica: **los datos, en `[ebp + 8]`, `[ebp + 12]`, `[ebp + 16]`…; las locales, en `[ebp - 4]`,
`[ebp - 8]`…** La orden `leave` hace los pasos 4 y 5 juntos.

#### Variables locales
Una variable local es **un pedazo de pila** que la rutina reserva al empezar (`sub esp, 4`) y libera al
terminar (`mov esp, ebp`). No tiene nombre: es `[ebp - 4]`. Por eso **no sobrevive** a la rutina: la
próxima llamada va a usar ese mismo lugar.

#### Recursión: un piso por llamada
Una rutina puede llamarse a sí misma (eso es la **recursión**) porque **cada llamada tiene su propio
marco**, con sus datos y sus locales en otro lugar de la pila. `factorial(10)` llama a `factorial(9)`, que
llama a `factorial(8)`… hasta `factorial(1)`, que ya no llama a nadie: es el **caso base**. En ese momento
hay diez marcos apilados, de 12 bytes cada uno (el dato, la dirección de vuelta y el `EBP` guardado).

La pila no es infinita: Linux le da 8 MB a cada programa. Una recursión sin caso base se la come entera.

#### Guardar los registros que usás
Si una rutina usa `EBX` para sus cuentas, el que la llamó pierde lo que tenía ahí. La regla de Linux y de
Windows (la vemos entera en el nodo siguiente): una rutina puede pisar **`EAX`, `ECX` y `EDX`**, pero si
usa **`EBX`, `ESI`, `EDI` o `EBP`**, los **guarda** con `push` al empezar y los recupera con `pop` al
terminar, en el orden contrario.

### Código de ejemplo

```asm
; La torre de las llamadas: datos por la pila, la direccion de vuelta, una local y la recursion.
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     esi, t_titulo
        call    imprimir_cadena

        ; [1] pasar datos por la pila: se apilan, se llama y se limpia
        push    7                       ; segundo dato
        push    5                       ; primer dato
        call    sumar                   ; EAX = 5 + 7
        add     esp, 8                  ; sacar los 2 datos
        mov     esi, t_sumar
        call    imprimir_cadena
        call    imprimir_dec
        call    nueva_linea

        ; [2] call guarda la direccion de la orden siguiente
        call    donde_vuelvo            ; EAX = la direccion que guardo call
despues_del_call:
        mov     esi, t_vuelta
        call    imprimir_cadena
        mov     esi, t_si
        cmp     eax, despues_del_call
        je      mostrar_vuelta
        mov     esi, t_no
mostrar_vuelta:
        call    imprimir_cadena

        ; [3] una variable local, debajo de EBP
        push    4                       ; alto
        push    6                       ; ancho
        call    area                    ; EAX = area, EDX = perimetro
        add     esp, 8
        mov     esi, t_area
        call    imprimir_cadena
        call    imprimir_dec
        mov     esi, t_perimetro
        call    imprimir_cadena
        mov     eax, edx
        call    imprimir_dec
        mov     esi, t_cierre
        call    imprimir_cadena

        ; [4] recursion: cada llamada tiene su propio pedazo de pila
        mov     [esp_inicial], esp
        push    10
        call    factorial
        add     esp, 4
        mov     esi, t_factorial
        call    imprimir_cadena
        call    imprimir_dec
        call    nueva_linea
        mov     esi, t_pila
        call    imprimir_cadena
        mov     eax, [esp_inicial]
        sub     eax, [esp_minimo]       ; cuanto bajo ESP en la llamada mas profunda
        call    imprimir_dec
        mov     esi, t_bytes
        call    imprimir_cadena

        mov     ebx, 0
        call    salir

; sumar(a, b): devuelve a + b en EAX
sumar:
        push    ebp
        mov     ebp, esp
        mov     eax, [ebp + 8]          ; primer dato
        add     eax, [ebp + 12]         ; segundo dato
        pop     ebp
        ret

; donde_vuelvo(): devuelve en EAX la direccion que guardo call
donde_vuelvo:
        mov     eax, [esp]              ; el tope de la pila
        ret

; area(ancho, alto): EAX = area; EDX = perimetro, calculado en una variable local
area:
        push    ebp
        mov     ebp, esp
        sub     esp, 4                  ; la local, en [ebp - 4]
        mov     eax, [ebp + 8]
        add     eax, [ebp + 12]
        shl     eax, 1
        mov     [ebp - 4], eax          ; perimetro = 2 * (ancho + alto)
        mov     eax, [ebp + 8]
        imul    eax, [ebp + 12]         ; area = ancho * alto
        mov     edx, [ebp - 4]
        mov     esp, ebp                ; liberar la local
        pop     ebp
        ret

; factorial(n): n! recursivo; anota el ESP mas bajo al que llega
factorial:
        push    ebp
        mov     ebp, esp
        mov     eax, [ebp + 8]
        cmp     eax, 1
        ja      factorial_sigue
        mov     [esp_minimo], esp       ; caso base: la pila, en su punto mas bajo
        mov     eax, 1
        pop     ebp
        ret
factorial_sigue:
        dec     eax
        push    eax                     ; n - 1
        call    factorial               ; EAX = (n - 1)!
        add     esp, 4
        imul    eax, [ebp + 8]          ; n * (n - 1)!
        pop     ebp
        ret

segment readable writeable
esp_inicial dd 0
esp_minimo  dd 0
t_titulo    db '== La torre de las llamadas ==', 10, 0
t_sumar     db '[1] sumar(5, 7) con los datos en la pila: ', 0
t_vuelta    db '[2] la direccion que guarda call es la de la instruccion siguiente: ', 0
t_si        db 'si', 10, 0
t_no        db 'no', 10, 0
t_area      db '[3] area(6, 4): ', 0
t_perimetro db '   (perimetro, guardado en la local [ebp-4]: ', 0
t_cierre    db ')', 10, 0
t_factorial db '[4] factorial(10), recursivo: ', 0
t_pila      db '    pila usada en la llamada mas profunda: ', 0
t_bytes     db ' bytes (12 por llamada)', 10, 0

include 'grimorio/linux32.inc'
```

### Salida esperada

```
== La torre de las llamadas ==
[1] sumar(5, 7) con los datos en la pila: 12
[2] la direccion que guarda call es la de la instruccion siguiente: si
[3] area(6, 4): 24   (perimetro, guardado en la local [ebp-4]: 20)
[4] factorial(10), recursivo: 3628800
    pila usada en la llamada mas profunda: 120 bytes (12 por llamada)
```

### ¿Para qué sirve?

Una función de C compilada sin optimizar empieza con `push ebp` / `mov ebp, esp` y termina con `leave` /
`ret`: es exactamente este marco, y sus variables locales son `[ebp - n]`. El *stack overflow* de una
recursión infinita en C es el troll de este nodo; en Python aparece antes, como `RecursionError`, porque
el intérprete corta a las 1000 llamadas. Y el depurador arma su lista de «quién llamó a quién» recorriendo
estos marcos.

### Errores habituales

**Troll: el `pop ebp` que falta.** La rutina hace `push ebp` y termina con `ret` sin `pop ebp`. En el tope
no está la dirección de vuelta sino el `EBP` guardado, y `ret` salta **ahí**: *Segmentation fault*.

**Troll: recursión sin caso base.** Una rutina que se llama a sí misma sin condición de salida se come la
pila: *Segmentation fault* (en Windows, *stack overflow*).

**Troll: no limpiar la pila después del `call`.** Sin el `add esp, 8`, los datos quedan apilados. En un
bucle la pila baja y baja, y un `ret` posterior saca un dato en lugar de la dirección de vuelta.

**Ogro: los datos en el orden equivocado.** Se apilan del último al primero. Al revés, `resta(10, 3)` da
−7.

**Ogro: devolver la dirección de una local.** Es un lugar que se va a pisar en la próxima llamada.

**Ogro: pisar `EBX` sin guardarlo.** El que llamó tenía algo en `EBX` y vuelve con otro valor. Guardalo con
`push ebx` / `pop ebx`.

### Prueba del sello

- ¿Qué hace `call` con la pila? ¿Y `ret`?
- Si apilaste dos datos antes del `call`, ¿dónde quedan, contados desde `EBP`?
- ¿Para qué sirve `EBP` si ya existe `ESP`?
- ¿Dónde vive una variable local? ¿Por qué no se puede usar después de que la rutina termina?
- ¿Qué pasa si una recursión no tiene caso base?
- ¿Qué registros puede pisar una rutina sin guardarlos?

### Referencias

- [`push`](https://www.felixcloutier.com/x86/push) · qué pasa con ESP · referencia de órdenes x86, en inglés
- [`call`](https://www.felixcloutier.com/x86/call) · qué queda guardado en la pila · referencia de órdenes x86, en inglés

### Micro-misión R01-N10-P1 · Dar vuelta con la pila

```meta
lugar: La torre de las llamadas
personajes: Nova, Sinapsis
carta: push y pop | push: ESP − 4 y guarda · pop: lee el tope y ESP + 4 · lo último que entra sale primero
recompensa: xp 10, oro 10
```

#### Escena
—Dos chispas, una en cada mano —dice Sinapsis—. Cambialas de mano usando solo la torre.

#### Gheco sugiere
`push eax` y `push ebx` apilan las dos: EBX queda **arriba**. El primer `pop` saca lo de arriba (lo que era de EBX) y lo deja en EAX. El segundo `pop` saca lo que era de EAX… y tiene que ir a **EBX**. Lo último que entra es lo primero que sale.

#### Desafío
Completá el último `pop` para que los valores queden cambiados: `EAX = 2` y `EBX = 1`.

#### Pasos
1. Buscá `pop     ___`.
2. Cambiá `___` por `ebx`.
3. Tocá **Paso a paso** y mirá cómo baja y sube ESP; después, **Ejecutar**.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 1
        mov     ebx, 2
        push    eax                     ; la torre: 1
        push    ebx                     ; la torre: 1, 2 (el 2 arriba)
        pop     eax                     ; EAX = 2
        pop     ___                     ; ¿a donde va el 1?

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Estado esperado
```
EAX = 2
EBX = 1
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 1
        mov     ebx, 2
        push    eax                     ; la torre: 1
        push    ebx                     ; la torre: 1, 2 (el 2 arriba)
        pop     eax                     ; EAX = 2
        pop     ebx                     ; ¿a donde va el 1?

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Al superarla
—Igual que la torre de platos del Gólem —dice Nova—, pero cada plato pesa cuatro bytes.

#### Imagen
- Una torre de cristal con dos discos de luz apilados, uno celeste y otro naranja.
- Nova de Cobre saca el de arriba con el guantelete; Sinapsis señala el de abajo.

### Micro-misión R01-N10-P2 · Los datos en la torre

```meta
lugar: La torre de las llamadas
personajes: Nova, Gheco
carta: datos por la pila | push 7 · push 5 · call sumar · add esp, 8 · adentro: [ebp + 8] el 1.º, [ebp + 12] el 2.º
recompensa: xp 15, oro 15
```

#### Escena
—La rutina `sumar` recibe sus dos números en la torre —dice Gheco—. Pero no sabe dónde buscar el primero.

#### Gheco sugiere
Después de `push ebp` y `mov ebp, esp`, la torre queda así: en `[ebp]` el EBP guardado, en `[ebp + 4]` la dirección de vuelta (la puso `call`), en **`[ebp + 8]` el primer dato** y en `[ebp + 12]` el segundo. Cada piso mide 4 bytes.

Al terminar, **`ret`** saca la dirección de vuelta del tope de la torre y salta ahí, a la orden que sigue al `call`.

#### Desafío
Completá dónde está el primer dato para que `sumar(5, 7)` deje `EAX = 12`.

#### Pasos
1. Buscá `mov     eax, [ebp + ___]`.
2. Cambiá `___` por `8`.
3. Tocá **Ejecutar**: EAX = 12 (`0000000Ch`).

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        push    7                       ; segundo dato
        push    5                       ; primer dato
        call    sumar
        add     esp, 8                  ; quien apilo, limpia

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

; sumar(a, b): EAX = a + b
sumar:
        push    ebp
        mov     ebp, esp
        mov     eax, [ebp + ___]        ; primer dato
        add     eax, [ebp + 12]         ; segundo dato
        pop     ebp
        ret
```

#### Estado esperado
```
EAX = 12
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        push    7                       ; segundo dato
        push    5                       ; primer dato
        call    sumar
        add     esp, 8                  ; quien apilo, limpia

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

; sumar(a, b): EAX = a + b
sumar:
        push    ebp
        mov     ebp, esp
        mov     eax, [ebp + 8]          ; primer dato
        add     eax, [ebp + 12]         ; segundo dato
        pop     ebp
        ret
```

#### Al superarla
—Ocho pisos de bytes para abajo… digo, para arriba —se enreda Gheco—. Bueno: `ebp + 8`.

#### Imagen
- Un corte de la torre de cristal, con pisos rotulados por colores: dos datos arriba, una flecha de vuelta y un ancla de luz (EBP).
- Gheco trepa por los pisos contando con los dedos; Nova de Cobre lo sigue con la mirada.

### Micro-misión R01-N10-P3 · El piso olvidado

```meta
lugar: La torre de las llamadas
personajes: Nova, Sinapsis
criatura: troll
carta: el pop ebp que falta | sin pop ebp, ret saca el EBP guardado en vez de la dirección de vuelta · salta a cualquier lado
recompensa: xp 15, oro 15
```

#### Escena
El programa de Nova se cae apenas termina la rutina. Sobre la torre aparece un troll de piedra, riéndose. —Te olvidaste un piso —gruñe.

#### Gheco sugiere
La rutina empieza con `push ebp`, pero termina con `ret` **sin `pop ebp`**. Entonces, en el tope de la torre no está la dirección de vuelta sino el EBP guardado (que al arrancar vale 0), y `ret` salta a la dirección 0. Antes del `ret` tiene que ir **`pop ebp`**: cada `push` con su `pop`.

#### Desafío
Agregá el `pop ebp` que falta para que el programa vuelva bien con `EAX = 12`.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. En `sumar`, arriba de `ret`, agregá `pop ebp`.
3. Tocá **Ejecutar**: EAX = 12.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        push    7
        push    5
        call    sumar
        add     esp, 8

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

; sumar(a, b): EAX = a + b
sumar:
        push    ebp
        mov     ebp, esp
        mov     eax, [ebp + 8]
        add     eax, [ebp + 12]
        ret
```

#### Estado esperado
```
EAX = 12
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        push    7
        push    5
        call    sumar
        add     esp, 8

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

; sumar(a, b): EAX = a + b
sumar:
        push    ebp
        mov     ebp, esp
        mov     eax, [ebp + 8]
        add     eax, [ebp + 12]
        pop     ebp
        ret
```

#### Al superarla
El troll se encoge hasta quedar del tamaño de una piedrita. —Cada `push` con su `pop` —dice Sinapsis—. Es la única forma de bajar de la torre por la escalera correcta.

#### Imagen
- Un troll de piedra encaramado en la torre de cristal, encogiéndose hasta quedar diminuto.
- Nova de Cobre coloca un disco de luz faltante en la torre; Sinapsis ilumina la escalera.

### Micro-misión R01-N10-P4 · Un rincón propio

```meta
lugar: La torre de las llamadas
personajes: Nova, Gheco
carta: variable local | sub esp, 4 reserva [ebp − 4] · mov esp, ebp la libera · no sobrevive a la rutina
recompensa: xp 15, oro 15
```

#### Escena
—La rutina `area` necesita anotar el perímetro en algún lado mientras calcula el área —dice Gheco—. Sin pedirle una variable al segmento de datos.

#### Gheco sugiere
Una **variable local** es un pedazo de la torre que la rutina reserva para ella: **`sub esp, 4`** baja ESP 4 bytes y ese lugar queda en **`[ebp - 4]`**. Al final, `mov esp, ebp` lo libera. Sin la reserva, el `[ebp - 4]` sería un lugar que cualquier `push` pisaría.

`shl eax, 1` corre los bits de EAX un lugar a la izquierda: lo **multiplica por 2**.

#### Desafío
Completá la reserva de la variable local para que `area(6, 4)` deje `EAX = 24` (el área) y `EDX = 20` (el perímetro).

#### Pasos
1. Buscá `sub     esp, ___`.
2. Cambiá `___` por `4` (una variable de 4 bytes).
3. Tocá **Ejecutar**: EAX = 24 y EDX = 20.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        push    4                       ; alto
        push    6                       ; ancho
        call    area
        add     esp, 8

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

; area(ancho, alto): EAX = area; EDX = perimetro (calculado en una local)
area:
        push    ebp
        mov     ebp, esp
        sub     esp, ___                ; lugar para la local [ebp - 4]
        mov     eax, [ebp + 8]
        add     eax, [ebp + 12]
        shl     eax, 1
        mov     [ebp - 4], eax          ; perimetro = 2 * (ancho + alto)
        mov     eax, [ebp + 8]
        imul    eax, [ebp + 12]         ; area = ancho * alto
        mov     edx, [ebp - 4]
        mov     esp, ebp                ; liberar la local
        pop     ebp
        ret
```

#### Estado esperado
```
EAX = 24
EDX = 20
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        push    4                       ; alto
        push    6                       ; ancho
        call    area
        add     esp, 8

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

; area(ancho, alto): EAX = area; EDX = perimetro (calculado en una local)
area:
        push    ebp
        mov     ebp, esp
        sub     esp, 4                  ; lugar para la local [ebp - 4]
        mov     eax, [ebp + 8]
        add     eax, [ebp + 12]
        shl     eax, 1
        mov     [ebp - 4], eax          ; perimetro = 2 * (ancho + alto)
        mov     eax, [ebp + 8]
        imul    eax, [ebp + 12]         ; area = ancho * alto
        mov     edx, [ebp - 4]
        mov     esp, ebp                ; liberar la local
        pop     ebp
        ret
```

#### Al superarla
—Un rincón que dura lo que dura la rutina —dice Nova—. Después, se lo queda la torre.

#### Imagen
- Un piso de la torre de cristal con un pequeño cajón de luz abierto, que guarda un número brillante.
- Gheco espía adentro del cajón; Nova de Cobre mide un rectángulo de luz con las manos.

### Micro-misión R01-N10-P5 · Al revés no da lo mismo

```meta
lugar: La torre de las llamadas
personajes: Nova, Sinapsis
criatura: ogre
carta: el orden de los datos | se apilan del último al primero · resta(10, 3): push 3, push 10 · al revés da −7
recompensa: xp 15, oro 15
```

#### Escena
—Quiero `resta(10, 3)` —dice Nova—, y me da −7.

#### Gheco sugiere
La rutina hace `[ebp + 8] − [ebp + 12]`: el primer dato menos el segundo. El primer dato es **el último que se apiló**, porque queda más cerca del tope. El programa apiló el 10 primero, así que el 3 quedó como primer dato. Para `resta(10, 3)` hay que apilar **primero el 3 y después el 10**.

#### Desafío
Cambiá el orden de los `push` para que `resta(10, 3)` deje `EAX = 7`.

#### Pasos
1. Tocá **Ejecutar**: EAX = −7.
2. Buscá `push    10` y `push    3`, e intercambialos: primero `push 3` y después `push 10`.
3. Tocá **Ejecutar**: EAX = 7.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        push    10
        push    3
        call    resta                   ; queremos resta(10, 3)
        add     esp, 8

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

; resta(a, b): EAX = a - b
resta:
        push    ebp
        mov     ebp, esp
        mov     eax, [ebp + 8]          ; a
        sub     eax, [ebp + 12]         ; - b
        pop     ebp
        ret
```

#### Estado esperado
```
EAX = 7
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        push    3
        push    10
        call    resta                   ; queremos resta(10, 3)
        add     esp, 8

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

; resta(a, b): EAX = a - b
resta:
        push    ebp
        mov     ebp, esp
        mov     eax, [ebp + 8]          ; a
        sub     eax, [ebp + 12]         ; - b
        pop     ebp
        ret
```

#### Al superarla
—Del último al primero —repite Nova—. Así el primero queda a mano.

#### Imagen
- Dos discos de luz con un 10 y un 3 que cambian de lugar en la torre de cristal.
- Nova de Cobre los acomoda con cuidado; Sinapsis asiente.

### Micro-misión R01-N10-P6 · Lo que no era tuyo

```meta
lugar: La torre de las llamadas
personajes: Nova, Gheco
criatura: ogre
carta: guardar EBX | la rutina puede pisar EAX, ECX y EDX · si usa EBX, ESI, EDI o EBP: push al entrar, pop al salir
recompensa: xp 15, oro 15
```

#### Escena
—Le presté a la rutina mi EBX con 100 adentro —se queja Gheco— y me lo devolvió con otra cosa.

#### Gheco sugiere
La rutina `triple` usa EBX para su cuenta y no lo guarda. La regla: una rutina puede pisar EAX, ECX y EDX, pero **EBX, ESI, EDI y EBP son del que llamó**. Si la rutina los usa, los guarda con **`push ebx`** al empezar y los recupera con **`pop ebx`** antes de volver.

#### Desafío
Hacé que `triple` guarde y recupere EBX: al final tiene que quedar `EAX = 21` y `EBX = 100`.

#### Pasos
1. Tocá **Ejecutar** y mirá EBX: ya no es 100.
2. Al empezar `triple` (abajo de `mov ebp, esp`), agregá `push ebx`.
3. Antes de `pop ebp`, agregá `pop ebx`. Tocá **Ejecutar**.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     ebx, 100                ; algo mio en EBX
        push    7
        call    triple                  ; EAX = 7 * 3
        add     esp, 4

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

; triple(n): EAX = n * 3
triple:
        push    ebp
        mov     ebp, esp
        mov     ebx, [ebp + 8]          ; usa EBX para la cuenta
        lea     eax, [ebx + ebx*2]      ; EAX = n * 3
        pop     ebp
        ret
```

#### Estado esperado
```
EAX = 21
EBX = 100
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     ebx, 100                ; algo mio en EBX
        push    7
        call    triple                  ; EAX = 7 * 3
        add     esp, 4

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

; triple(n): EAX = n * 3
triple:
        push    ebp
        mov     ebp, esp
        push    ebx                     ; EBX no es mio: guardarlo
        mov     ebx, [ebp + 8]          ; usa EBX para la cuenta
        lea     eax, [ebx + ebx*2]      ; EAX = n * 3
        pop     ebx                     ; y devolverlo como estaba
        pop     ebp
        ret
```

#### Al superarla
—Cien, como lo dejé —dice Gheco, contando—. Prestar está bien; devolver distinto, no.

#### Imagen
- Gheco recibe de vuelta una caja de luz con un 100, intacta; la rutina, un pequeño autómata de vidrio, le hace una reverencia.
- Nova de Cobre sonríe detrás.

### Micro-misión R01-N10-P7 · El factorial

```meta
lugar: La torre de las llamadas
personajes: Nova, Sinapsis
carta: recursión | factorial(n) = n × factorial(n − 1) · caso base: factorial(1) = 1 · cada llamada, su propio piso
recompensa: xp 20, oro 20
```

#### Escena
La torre crece y crece: cada piso pregunta al de arriba, y el de arriba al siguiente. —Diez pisos —dice Sinapsis— para calcular un solo número.

#### Gheco sugiere
`factorial(n)` es `n × factorial(n − 1)`, y `factorial(1)` es 1: ese es el **caso base**, el piso que ya no pregunta. La rutina apila `n − 1` y **se llama a sí misma** con `call factorial`. Cada llamada tiene su propio marco, así que su `[ebp + 8]` es su propio `n`, aunque haya diez llamadas a la vez.

#### Desafío
Completá la llamada recursiva para que `factorial(10)` deje `EAX = 3628800`.

#### Pasos
1. Buscá `___     factorial`, en `factorial_sigue`.
2. Cambiá `___` por `call`.
3. Tocá **Ejecutar**: EAX = 3628800 (`00375F00h`). Con **Paso a paso**, mirá cómo crece la pila.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        push    10
        call    factorial
        add     esp, 4

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

; factorial(n): n! recursivo
factorial:
        push    ebp
        mov     ebp, esp
        mov     eax, [ebp + 8]          ; n
        cmp     eax, 1
        ja      factorial_sigue         ; n > 1: seguir preguntando
        mov     eax, 1                  ; caso base: 1! = 1
        pop     ebp
        ret
factorial_sigue:
        dec     eax
        push    eax                     ; n - 1
        ___     factorial               ; EAX = (n - 1)!
        add     esp, 4
        imul    eax, [ebp + 8]          ; n * (n - 1)!
        pop     ebp
        ret
```

#### Estado esperado
```
EAX = 3628800
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        push    10
        call    factorial
        add     esp, 4

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

; factorial(n): n! recursivo
factorial:
        push    ebp
        mov     ebp, esp
        mov     eax, [ebp + 8]          ; n
        cmp     eax, 1
        ja      factorial_sigue         ; n > 1: seguir preguntando
        mov     eax, 1                  ; caso base: 1! = 1
        pop     ebp
        ret
factorial_sigue:
        dec     eax
        push    eax                     ; n - 1
        call    factorial               ; EAX = (n - 1)!
        add     esp, 4
        imul    eax, [ebp + 8]          ; n * (n - 1)!
        pop     ebp
        ret
```

#### Al superarla
La torre baja piso por piso, y cada uno multiplica al bajar. —Tres millones seiscientos veintiocho mil ochocientos —dice Nova—. Y la torre quedó como estaba.

#### Imagen
- Una torre de cristal altísima con diez pisos encendidos, cada uno con un número; una cascada de luz baja multiplicándose.
- Nova de Cobre al pie de la torre, mirando hacia arriba; Sinapsis sube volando entre los pisos.

### Micro-misión R01-N10-P8 · Fibonacci

```meta
lugar: La torre de las llamadas
personajes: Nova, Gheco
carta: dos llamadas | fib(n) = fib(n − 1) + fib(n − 2) · guardá el primer resultado en EBX (guardado con push) mientras pedís el segundo
recompensa: xp 20, oro 20
```

#### Escena
—Cada conejo de luz tiene crías al mes siguiente —dice Gheco—. ¿Cuántas parejas hay al mes 15?

#### Gheco sugiere
`fib(n) = fib(n − 1) + fib(n − 2)`, con `fib(0) = 0` y `fib(1) = 1`. Hay **dos** llamadas: el resultado de la primera llega en EAX, pero la segunda también devuelve en EAX y lo pisaría. Por eso se **guarda en EBX** mientras se hace la segunda. Y como EBX es del que llamó (que también es `fib`), la rutina lo guarda con `push ebx` al entrar.

#### Desafío
Completá dónde se guarda el primer resultado para que `fib(15)` deje `EAX = 610`.

#### Pasos
1. Buscá `mov     ___, eax`.
2. Cambiá `___` por `ebx`.
3. Tocá **Ejecutar**: EAX = 610 (`00000262h`).

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        push    15
        call    fib
        add     esp, 4

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

; fib(n): el numero de Fibonacci n, recursivo
fib:
        push    ebp
        mov     ebp, esp
        push    ebx                     ; lo vamos a usar: guardarlo
        mov     eax, [ebp + 8]          ; n
        cmp     eax, 2
        jb      fib_fin                 ; fib(0) = 0 y fib(1) = 1: devuelve n
        dec     eax
        push    eax
        call    fib                     ; EAX = fib(n - 1)
        add     esp, 4
        mov     ___, eax                ; guardarlo mientras se pide el otro
        mov     eax, [ebp + 8]
        sub     eax, 2
        push    eax
        call    fib                     ; EAX = fib(n - 2)
        add     esp, 4
        add     eax, ebx                ; fib(n - 1) + fib(n - 2)
fib_fin:
        pop     ebx
        pop     ebp
        ret
```

#### Estado esperado
```
EAX = 610
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        push    15
        call    fib
        add     esp, 4

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

; fib(n): el numero de Fibonacci n, recursivo
fib:
        push    ebp
        mov     ebp, esp
        push    ebx                     ; lo vamos a usar: guardarlo
        mov     eax, [ebp + 8]          ; n
        cmp     eax, 2
        jb      fib_fin                 ; fib(0) = 0 y fib(1) = 1: devuelve n
        dec     eax
        push    eax
        call    fib                     ; EAX = fib(n - 1)
        add     esp, 4
        mov     ebx, eax                ; guardarlo mientras se pide el otro
        mov     eax, [ebp + 8]
        sub     eax, 2
        push    eax
        call    fib                     ; EAX = fib(n - 2)
        add     esp, 4
        add     eax, ebx                ; fib(n - 1) + fib(n - 2)
fib_fin:
        pop     ebx
        pop     ebp
        ret
```

#### Al superarla
—Seiscientas diez parejas —dice Gheco— y unas dos mil llamadas para contarlas. Cada una devolvió el EBX como lo encontró, si no, nada habría dado bien.

#### Imagen
- Un campo de luz lleno de conejitos de vidrio brillante que se multiplican en espiral.
- Gheco, abrumado, intenta contarlos; Nova de Cobre se ríe.

### Micro-misión R01-N10-P9 · El cambista de Windows

```meta
lugar: La escuela del Gremio
personajes: Nova, Sinapsis
carta: una rutina que llama a otra | push dword [ebp + 8] apila un dato propio · cada rutina con su marco · en Windows, igual
recompensa: xp 20, oro 20
```

#### Escena
El cambista del Gremio, en la orilla de Windows, cambia oro por plata: 1 de oro son 12 de plata. —¿Cuánta plata son 3 de oro y 5 de plata? —pregunta.

#### Gheco sugiere
`plata_total(oro, plata)` llama a su vez a `multiplicar(oro, 12)`. Para pasarle el oro, lo apila con **`push dword [ebp + 8]`**: `push` también acepta un valor de la memoria, y `dword` dice que son 4 bytes. Cuando `multiplicar` vuelve, `plata_total` sigue teniendo su marco intacto: la plata sigue en **`[ebp + 12]`**. En Windows la pila funciona igual.

#### Desafío
Completá dónde está la plata para que el cambista diga `41`.

#### Pasos
1. Buscá `add     eax, [ebp + ___]`.
2. Cambiá `___` por `12` (el segundo dato).
3. Tocá **Ejecutar**: `3 de oro y 5 de plata son 41 de plata`.

#### Código inicial
```asm
format PE console 4.0
entry inicio
include 'win32a.inc'

section '.text' code readable executable
inicio:
        push    5                       ; plata
        push    3                       ; oro
        call    plata_total
        add     esp, 8
        mov     esi, t_cuenta
        call    imprimir_cadena
        call    imprimir_dec
        mov     esi, t_plata
        call    imprimir_cadena
        mov     ebx, 0
        call    salir

; plata_total(oro, plata): EAX = oro * 12 + plata
plata_total:
        push    ebp
        mov     ebp, esp
        push    12
        push    dword [ebp + 8]         ; el oro
        call    multiplicar             ; EAX = oro * 12
        add     esp, 8
        add     eax, [ebp + ___]        ; + la plata
        pop     ebp
        ret

; multiplicar(a, b): EAX = a * b
multiplicar:
        push    ebp
        mov     ebp, esp
        mov     eax, [ebp + 8]
        imul    eax, [ebp + 12]
        pop     ebp
        ret

section '.data' data readable writeable
t_cuenta    db '3 de oro y 5 de plata son ', 0
t_plata     db ' de plata', 10, 0

include 'grimorio/win32.inc'
```

#### Salida esperada
```
3 de oro y 5 de plata son 41 de plata
```

#### Solución
```asm
format PE console 4.0
entry inicio
include 'win32a.inc'

section '.text' code readable executable
inicio:
        push    5                       ; plata
        push    3                       ; oro
        call    plata_total
        add     esp, 8
        mov     esi, t_cuenta
        call    imprimir_cadena
        call    imprimir_dec
        mov     esi, t_plata
        call    imprimir_cadena
        mov     ebx, 0
        call    salir

; plata_total(oro, plata): EAX = oro * 12 + plata
plata_total:
        push    ebp
        mov     ebp, esp
        push    12
        push    dword [ebp + 8]         ; el oro
        call    multiplicar             ; EAX = oro * 12
        add     esp, 8
        add     eax, [ebp + 12]         ; + la plata
        pop     ebp
        ret

; multiplicar(a, b): EAX = a * b
multiplicar:
        push    ebp
        mov     ebp, esp
        mov     eax, [ebp + 8]
        imul    eax, [ebp + 12]
        pop     ebp
        ret

section '.data' data readable writeable
t_cuenta    db '3 de oro y 5 de plata son ', 0
t_plata     db ' de plata', 10, 0

include 'grimorio/win32.inc'
```

#### Al superarla
El cambista entrega cuarenta y una monedas de plata. —Dos pisos de torre —dice Sinapsis— y cada uno encontró sus datos donde los dejó.

#### Imagen
- Un mostrador de cambista en la orilla de Windows, con una balanza y pilas de monedas de oro y de plata de luz.
- Nova de Cobre recibe las monedas; Sinapsis supervisa desde la balanza.


## R01-N11 · Convenciones de llamada: el protocolo de los puentes

```meta
tipo: tema
criatura: troll
padre: R01-N10
precio: 0
temas: maq.convenciones
usa: maq.pila, prog.funciones, maq.registros, prog.salida
```

### Crónica

Dos reinos de la Constelación se pelean. En uno, el que manda una carta paga el regreso del mensajero; en el otro, lo paga el que la recibe. Si una carta cruza de un reino al otro y nadie se pone de acuerdo, el mensajero cobra dos veces… o ninguna.

—Por eso existen los protocolos —dice Sinapsis—. No importa cuál elijas. Importa que los dos lados usen el mismo.

### Objetivos

Conocer las dos **convenciones de llamada** de 32 bits, **cdecl** y **stdcall**: quién limpia la pila, qué
registros hay que devolver intactos y dónde vuelve el resultado. Y ver **por dentro** las macros de fasm
`proc`, `stdcall`, `ccall` e `invoke`.

### Antes de empezar

- La pila, el marco con `EBP`, `call` y `ret` (el nodo anterior).
- `invoke` con funciones de Windows (el primer programa de Windows y los pedidos al sistema).

### Explicación

#### ¿Qué es una convención de llamada?
Es un **acuerdo** entre la rutina que llama y la rutina llamada sobre cuatro cosas:
1. **Por dónde** van los datos (en 32 bits, por la pila, del último al primero).
2. **Quién limpia** la pila al terminar.
3. **Qué registros** puede pisar la rutina y cuáles tiene que devolver como estaban.
4. **Dónde vuelve** el resultado.

Si una rutina escrita con una convención se llama con otra, el programa se rompe.

#### cdecl y stdcall
| | **cdecl** (la de C) | **stdcall** (la de Windows) |
|---|---|---|
| Datos | por la pila, del último al primero | igual |
| **Quién limpia** | **quien llama**: `add esp, N` después del `call` | **la rutina**: termina con **`ret N`** |
| Cantidad variable de datos | **sí** (como `printf`) | no |
| Quién la usa | C y sus bibliotecas, las bibliotecas de Linux | `KERNEL32.DLL`, `USER32.DLL` y casi toda la API de Windows |

**`ret N`** hace lo mismo que `ret` y además suma `N` a `ESP`: saca la dirección de vuelta **y** los datos
de una vez. Una rutina stdcall con dos datos de 4 bytes termina con `ret 8`.

¿Por qué cdecl permite una cantidad variable de datos? Porque **solo quien llama sabe cuántos apiló**. La
rutina no podría terminar con un `ret N` fijo si `N` cambia en cada llamada. Por eso `printf` es cdecl.

#### Lo que comparten las dos
| Registro | Regla |
|---|---|
| `EAX` | el **resultado** vuelve acá (si es de 64 bits, en `EDX:EAX`) |
| `EAX`, `ECX`, `EDX` | la rutina **puede pisarlos**: si te importan, guardalos vos antes del `call` |
| `EBX`, `ESI`, `EDI`, `EBP` | la rutina tiene que **devolverlos como estaban** |
| `ESP` | tiene que quedar como estaba, con la limpieza que diga la convención |
| `DF` | en 0 al llamar y al volver |

Esta tabla explica muchas cosas que ya hiciste: por qué en Fibonacci se guarda `EBX`, y por qué después de
un `invoke` no hay que confiar en lo que había en `ECX`.

#### Las macros de fasm, por dentro
`win32a.inc` (en Windows) y `macro/proc32.inc` (en Linux) traen **macros**: palabras que fasm reemplaza
por varias órdenes antes de ensamblar. Escriben por vos lo que hiciste a mano en el nodo anterior.

**Para llamar:**
| Escribís | fasm genera |
|---|---|
| `stdcall restar, 10, 3` | `push 3` / `push 10` / `call restar` |
| `ccall multiplicar, 6, 7` | `push 7` / `push 6` / `call multiplicar` / **`add esp, 8`** |
| `invoke MessageBox, …` | como `stdcall`, pero `call [MessageBox]`: **con corchetes**, porque `MessageBox` es la casilla de la tabla de importaciones donde Windows anotó la dirección de la función |

**Para definir:**
```asm
proc promedio3 uses ebx, a, b, c
  locals
    suma dd ?
  endl
        mov     eax, [a]
        ...
        ret
endp
```
se convierte en:
```
push   ebp
mov    ebp, esp
sub    esp, 4              ← la local «suma»
push   ebx                 ← uses ebx
mov    eax, [ebp + 8]      ← [a]
...
pop    ebx
leave
ret    12                  ← stdcall: 3 datos × 4 bytes
```
- `proc` es **stdcall**, salvo que pongas **`c`** después del nombre (`proc multiplicar c a, b`): entonces
  termina con `ret` a secas.
- El `ret` que escribís adentro de un `proc` **no es un `ret` común**: la macro lo reemplaza por los `pop`
  de `uses`, `leave` y el `ret N` que corresponda.
- Los datos y las locales tienen **nombre**: `[a]` es `[ebp + 8]` y `[suma]` es `[ebp - 4]`.
- En Linux hay que poner `include 'macro/proc32.inc'` arriba; en Windows ya vienen con `win32a.inc`.

Las macros no hacen nada que no sepas hacer: escriben menos y se equivocan menos. Pero cuando algo falla, el
depurador muestra las órdenes de verdad, y para entenderlas hay que saber el nodo de la pila.

#### Cómo medir si la pila quedó bien
En las micro-misiones se guarda `ESP` antes de apilar los datos y se compara después:
```asm
        mov     [esp_antes], esp
        ...                             ; apilar, llamar, limpiar
        mov     edx, esp
        sub     edx, [esp_antes]        ; 0 = la pila quedó como estaba
```

### Código de ejemplo

```asm
; El protocolo de los puentes: cdecl y stdcall a mano y con macros, y el error de limpiar dos veces.
format ELF executable 3
entry inicio
include 'macro/proc32.inc'              ; proc, stdcall, ccall

segment readable executable
inicio:
        mov     esi, t_titulo
        call    imprimir_cadena

        ; [1] cdecl a mano: QUIEN LLAMA limpia
        mov     [esp_antes], esp
        push    7
        push    5
        call    sumar_cdecl
        add     esp, 8
        mov     esi, t_cdecl
        call    mostrar_resultado

        ; [2] stdcall a mano: LA RUTINA limpia (ret 8)
        mov     [esp_antes], esp
        push    7
        push    5
        call    sumar_stdcall
        mov     esi, t_stdcall
        call    mostrar_resultado

        ; [3] con las macros de fasm
        mov     [esp_antes], esp
        stdcall restar, 10, 3
        mov     esi, t_macro_std
        call    mostrar_resultado

        mov     [esp_antes], esp
        ccall   multiplicar, 6, 7
        mov     esi, t_macro_c
        call    mostrar_resultado

        ; [4] proc con uses y una local
        mov     [esp_antes], esp
        stdcall promedio3, 10, 20, 33
        mov     esi, t_promedio
        call    mostrar_resultado

        ; [5] MAL: una rutina stdcall limpiada tambien por quien llama
        mov     [esp_antes], esp
        push    7
        push    5
        call    sumar_stdcall           ; ya limpio con ret 8...
        add     esp, 8                  ; ...y se vuelve a limpiar
        mov     esi, t_mal
        call    mostrar_resultado
        sub     esp, 8                  ; (arreglarlo a mano para seguir)

        mov     ebx, 0
        call    salir

; mostrar_resultado: ESI = el texto; muestra EAX y cuanto se corrio ESP
mostrar_resultado:
        call    imprimir_cadena
        call    imprimir_dec
        push    eax
        mov     esi, t_esp
        call    imprimir_cadena
        lea     eax, [esp + 8]          ; el ESP de quien me llamo
        sub     eax, [esp_antes]
        call    imprimir_dec_signo
        call    nueva_linea
        pop     eax
        ret

sumar_cdecl:                            ; cdecl: ret a secas
        push    ebp
        mov     ebp, esp
        mov     eax, [ebp + 8]
        add     eax, [ebp + 12]
        pop     ebp
        ret

sumar_stdcall:                          ; stdcall: ret 8
        push    ebp
        mov     ebp, esp
        mov     eax, [ebp + 8]
        add     eax, [ebp + 12]
        pop     ebp
        ret     8

proc restar a, b                        ; stdcall: termina en ret 8
        mov     eax, [a]
        sub     eax, [b]
        ret
endp

proc multiplicar c a, b                 ; la "c" la hace cdecl
        mov     eax, [a]
        imul    eax, [b]
        ret
endp

proc promedio3 uses ebx, a, b, c
  locals
    suma dd ?
  endl
        mov     eax, [a]
        add     eax, [b]
        add     eax, [c]
        mov     [suma], eax
        xor     edx, edx
        mov     ebx, 3
        mov     eax, [suma]
        div     ebx
        ret
endp

segment readable writeable
esp_antes   dd 0
t_titulo    db '== El protocolo de los puentes ==', 10, 0
t_cdecl     db '[1] cdecl a mano, sumar(5, 7) = ', 0
t_stdcall   db '[2] stdcall a mano, sumar(5, 7) = ', 0
t_macro_std db '[3] stdcall restar, 10, 3 = ', 0
t_macro_c   db '    ccall multiplicar, 6, 7 = ', 0
t_promedio  db '[4] proc promedio3 (uses ebx, locals): ', 0
t_mal       db '[5] MAL: stdcall limpiado como cdecl = ', 0
t_esp       db '   ESP se corrio: ', 0

include 'grimorio/linux32.inc'
```

### Salida esperada

```
== El protocolo de los puentes ==
[1] cdecl a mano, sumar(5, 7) = 12   ESP se corrio: 0
[2] stdcall a mano, sumar(5, 7) = 12   ESP se corrio: 0
[3] stdcall restar, 10, 3 = 7   ESP se corrio: 0
    ccall multiplicar, 6, 7 = 42   ESP se corrio: 0
[4] proc promedio3 (uses ebx, locals): 21   ESP se corrio: 0
[5] MAL: stdcall limpiado como cdecl = 12   ESP se corrio: 8
```

### ¿Para qué sirve?

En C para Windows, `int __stdcall f(int a)` e `int __cdecl f(int a)` eligen la convención, y `WINAPI` en
los encabezados de Windows es `__stdcall`. Los `...` de `printf` son la cantidad variable de cdecl. Y
`ctypes` de Python tiene `CDLL` (cdecl) y `WinDLL` (stdcall): si elegís mal, en 32 bits la pila queda
corrida. Más adelante vas a llamar a tu propia biblioteca desde C, C# y Python, y esto es lo que hace que
funcione.

### Errores habituales

**Troll: limpiar dos veces.** Una rutina stdcall ya limpió con `ret 8`; si además hacés `add esp, 8`, `ESP`
queda 8 bytes más arriba. Lo que había guardado en la pila justo antes «desaparece», y el próximo `ret`
salta a cualquier lado.

**Troll: no limpiar nunca.** Llamar a una rutina cdecl con `stdcall` (o con `call` y sin `add esp`): cada
llamada deja los datos en la pila, y en un bucle la pila baja sin parar.

**Ogro: una letra entre comillas en `stdcall` o `invoke`.** `stdcall contar_letra, frase, 'i'` **no** pasa
la letra: las macros toman lo que va entre comillas como un **texto**, lo guardan en la memoria y pasan su
dirección. La letra va como número: `105`, el código ASCII de la `i`.

**Ogro: confiar en `ECX` o `EDX` después de una llamada.** La rutina puede pisarlos. Si tu bucle usa `ECX`
y adentro hay un `invoke`, guardalo antes (`push ecx` … `pop ecx`).

**Ogro: una rutina que pisa `EBX`, `ESI` o `EDI` sin guardarlos.** Funciona cuando la llamás vos, pero si
la llama Windows (como pasa con las ventanas), el programa se cae en un lugar que no tiene nada que ver.

### Prueba del sello

- En cdecl, ¿quién limpia la pila? ¿Y en stdcall? ¿Cómo se ve cada una en el código?
- ¿Qué hace `ret 12`?
- ¿Por qué `printf` usa cdecl y `MessageBox` stdcall?
- ¿Qué registros tiene que devolver intactos una rutina? ¿Cuáles puede pisar?
- ¿En qué se convierte `stdcall f, 1, 2`? ¿Y `ccall f, 1, 2`?
- ¿Por qué `invoke` usa `call [MessageBox]`, con corchetes?

### Referencias

- [`__cdecl`](https://learn.microsoft.com/es-es/cpp/cpp/cdecl) · limpia el que llama · Microsoft
- [`__stdcall`](https://learn.microsoft.com/es-es/cpp/cpp/stdcall) · limpia la función: así son las de Windows de 32 bits · Microsoft
- [Compiler Explorer](https://godbolt.org/) · escribís C y ves al lado el ensamblador que genera el compilador, en inglés

### Micro-misión R01-N11-P1 · El mensajero que se paga solo

```meta
lugar: El puente de los dos reinos
personajes: Nova, Sinapsis
carta: stdcall | la rutina limpia: ret 8 = ret + sacar 8 bytes de datos · quien llama no hace add esp
recompensa: xp 15, oro 15
```

#### Escena
En el reino de Windows, el que recibe la carta paga el regreso del mensajero. —La rutina limpia —dice Sinapsis—. Quien llama, no toca nada.

#### Gheco sugiere
Una rutina **stdcall** termina con **`ret N`**: vuelve y, además, saca `N` bytes de la pila. Recibe dos datos de 4 bytes, así que limpia **8**. El programa mide cuánto se corrió la pila en `EDX`: tiene que dar 0.

#### Desafío
Completá el `ret` de la rutina stdcall para que la suma dé 12 y la pila quede como estaba (`EDX = 0`).

#### Pasos
1. Buscá `ret     ___`.
2. Cambiá `___` por `8`.
3. Tocá **Ejecutar**: EAX = 12 y EDX = 0.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     [esp_antes], esp
        push    7
        push    5
        call    sumar_stdcall           ; vuelve con la pila ya limpia
        mov     edx, esp
        sub     edx, [esp_antes]        ; 0 = la pila quedo como estaba

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

; sumar_stdcall(a, b): EAX = a + b; limpia sus datos al volver
sumar_stdcall:
        push    ebp
        mov     ebp, esp
        mov     eax, [ebp + 8]
        add     eax, [ebp + 12]
        pop     ebp
        ret     ___

segment readable writeable
esp_antes   dd 0
```

#### Estado esperado
```
EAX = 12
EDX = 0
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     [esp_antes], esp
        push    7
        push    5
        call    sumar_stdcall           ; vuelve con la pila ya limpia
        mov     edx, esp
        sub     edx, [esp_antes]        ; 0 = la pila quedo como estaba

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

; sumar_stdcall(a, b): EAX = a + b; limpia sus datos al volver
sumar_stdcall:
        push    ebp
        mov     ebp, esp
        mov     eax, [ebp + 8]
        add     eax, [ebp + 12]
        pop     ebp
        ret     8

segment readable writeable
esp_antes   dd 0
```

#### Al superarla
—Volvió y se llevó sus cartas —dice Nova—. El puente quedó limpio.

#### Imagen
- Un puente de luz entre dos reinos; un mensajero de vidrio cruza de vuelta llevándose su bolsa de cartas.
- Nova de Cobre lo mira desde un extremo; Sinapsis sostiene un pergamino con un sello.

### Micro-misión R01-N11-P2 · Pagar dos veces

```meta
lugar: El puente de los dos reinos
personajes: Nova, Gheco
criatura: troll
carta: limpiar dos veces | rutina stdcall (ret 8) + add esp, 8 en quien llama · ESP queda 8 bytes corrido
recompensa: xp 15, oro 15
```

#### Escena
Un troll cobra peaje en el medio del puente. —El mensajero ya pagó —dice Gheco—, y vos le pagaste otra vez. Ahora la pila está corrida.

#### Gheco sugiere
`sumar_stdcall` ya limpia con `ret 8`. Pero quien llama hace **además** `add esp, 8`, como si fuera cdecl: la pila queda 8 bytes más arriba (`EDX = 8`). Con una rutina stdcall, quien llama **no limpia**.

#### Desafío
Sacá la limpieza de más para que la pila quede como estaba: `EDX = 0`.

#### Pasos
1. Tocá **Ejecutar**: EDX = 8.
2. Borrá la línea `add     esp, 8` que está abajo del `call`.
3. Tocá **Ejecutar**: EDX = 0.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     [esp_antes], esp
        push    7
        push    5
        call    sumar_stdcall           ; ya limpio con ret 8...
        add     esp, 8                  ; ...¿y otra vez?
        mov     edx, esp
        sub     edx, [esp_antes]        ; 0 = la pila quedo como estaba

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

sumar_stdcall:
        push    ebp
        mov     ebp, esp
        mov     eax, [ebp + 8]
        add     eax, [ebp + 12]
        pop     ebp
        ret     8

segment readable writeable
esp_antes   dd 0
```

#### Estado esperado
```
EAX = 12
EDX = 0
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     [esp_antes], esp
        push    7
        push    5
        call    sumar_stdcall           ; ya limpio con ret 8
        mov     edx, esp
        sub     edx, [esp_antes]        ; 0 = la pila quedo como estaba

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

sumar_stdcall:
        push    ebp
        mov     ebp, esp
        mov     eax, [ebp + 8]
        add     eax, [ebp + 12]
        pop     ebp
        ret     8

segment readable writeable
esp_antes   dd 0
```

#### Al superarla
El troll del peaje refunfuña y se va. —Un solo pago por carta —dice Gheco—. El que diga el protocolo.

#### Imagen
- Un troll de piedra con una alcancía en el medio de un puente de luz, alejándose enojado.
- Gheco cuenta monedas en la palma de Nova de Cobre.

### Micro-misión R01-N11-P3 · Con las macros

```meta
lugar: El puente de los dos reinos
personajes: Nova, Sinapsis
carta: ccall | ccall f, 6, 7 = push 7 · push 6 · call f · add esp, 8 · para rutinas cdecl (proc f c a, b)
recompensa: xp 15, oro 15
```

#### Escena
—En el reino de C, el que manda la carta paga el regreso —dice Sinapsis—. Y fasm tiene una macro que lo hace por vos.

#### Gheco sugiere
`multiplicar` está definida con **`proc multiplicar c a, b`**: la `c` la hace **cdecl**, así que termina con `ret` a secas y no limpia. Para llamarla va la macro **`ccall`**, que apila los datos, llama y después limpia con `add esp, 8`. Si usaras `stdcall`, nadie limpiaría y EDX daría −8.

**`endp`** cierra la rutina que abrió `proc`: todo lo que está entre los dos es la rutina.

#### Desafío
Completá la macro para llamar a la rutina cdecl: `EAX = 42` y `EDX = 0`.

#### Pasos
1. Buscá `___   multiplicar, 6, 7`.
2. Cambiá `___` por `ccall`.
3. Tocá **Ejecutar**: EAX = 42 y EDX = 0.

#### Código inicial
```asm
format ELF executable 3
entry inicio
include 'macro/proc32.inc'

segment readable executable
inicio:
        mov     [esp_antes], esp
        ___   multiplicar, 6, 7
        mov     edx, esp
        sub     edx, [esp_antes]

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

proc multiplicar c a, b                 ; cdecl: no limpia
        mov     eax, [a]
        imul    eax, [b]
        ret
endp

segment readable writeable
esp_antes   dd 0
```

#### Estado esperado
```
EAX = 42
EDX = 0
```

#### Solución
```asm
format ELF executable 3
entry inicio
include 'macro/proc32.inc'

segment readable executable
inicio:
        mov     [esp_antes], esp
        ccall   multiplicar, 6, 7
        mov     edx, esp
        sub     edx, [esp_antes]

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

proc multiplicar c a, b                 ; cdecl: no limpia
        mov     eax, [a]
        imul    eax, [b]
        ret
endp

segment readable writeable
esp_antes   dd 0
```

#### Al superarla
—Cuarenta y dos, y la pila en su lugar —dice Nova—. Una línea en vez de cuatro.

Probá cambiar `ccall` por `stdcall`: EDX queda en −8, porque nadie limpió. La macro no te salva si elegís la convención equivocada.

#### Imagen
- Una máquina de vidrio que arma cartas solas: mete los datos, las sella y limpia la mesa.
- Nova de Cobre aprieta la palanca; Sinapsis lee las instrucciones de la máquina.

### Micro-misión R01-N11-P4 · Los datos con nombre

```meta
lugar: El puente de los dos reinos
personajes: Nova, Gheco
carta: proc con nombres | proc restar a, b · [a] = [ebp + 8] · [b] = [ebp + 12] · stdcall: termina en ret 8
recompensa: xp 10, oro 10
```

#### Escena
—Con `proc` no hace falta contar pisos de la torre —dice Gheco—. Los datos tienen nombre.

#### Gheco sugiere
`proc restar a, b` le pone nombre a los datos: **`[a]`** es `[ebp + 8]` y **`[b]`** es `[ebp + 12]`. La macro arma sola el `push ebp` / `mov ebp, esp` al entrar, y cambia el `ret` por `leave` y `ret 8` (es stdcall). Se llama con `stdcall restar, 10, 3`.

#### Desafío
Completá la resta con el segundo dato para que `restar(10, 3)` deje `EAX = 7`.

#### Pasos
1. Buscá `sub     eax, [___]`.
2. Cambiá `___` por `b`.
3. Tocá **Ejecutar**: EAX = 7 y EDX = 0.

#### Código inicial
```asm
format ELF executable 3
entry inicio
include 'macro/proc32.inc'

segment readable executable
inicio:
        mov     [esp_antes], esp
        stdcall restar, 10, 3
        mov     edx, esp
        sub     edx, [esp_antes]

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

proc restar a, b                        ; stdcall
        mov     eax, [a]
        sub     eax, [___]
        ret
endp

segment readable writeable
esp_antes   dd 0
```

#### Estado esperado
```
EAX = 7
EDX = 0
```

#### Solución
```asm
format ELF executable 3
entry inicio
include 'macro/proc32.inc'

segment readable executable
inicio:
        mov     [esp_antes], esp
        stdcall restar, 10, 3
        mov     edx, esp
        sub     edx, [esp_antes]

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

proc restar a, b                        ; stdcall
        mov     eax, [a]
        sub     eax, [b]
        ret
endp

segment readable writeable
esp_antes   dd 0
```

#### Al superarla
—Abrí el paso a paso —sugiere Gheco—: vas a ver el `push ebp`, el `[ebp + 8]` y el `ret 8` que escribió la macro. Las órdenes de siempre, con otro nombre.

#### Imagen
- Una torre de cristal con etiquetas de luz colgadas en cada piso, cada una con una letra.
- Gheco pega la última etiqueta; Nova de Cobre lo sostiene para que llegue.

### Micro-misión R01-N11-P5 · uses

```meta
lugar: El puente de los dos reinos
personajes: Nova, Sinapsis
criatura: ogre
carta: uses | proc f uses ebx, a, b · la macro agrega push ebx al entrar y pop ebx al salir
recompensa: xp 15, oro 15
```

#### Escena
—`promedio3` me devolvió el EBX roto —dice Nova—. Tenía un 100 y ahora tiene un 3.

#### Gheco sugiere
La rutina usa `EBX` para dividir por 3 y no lo guarda. Con `proc` no hace falta escribir los `push` y `pop`: alcanza con **`uses ebx`** después del nombre, y la macro guarda EBX al entrar y lo recupera antes del `ret`. Va así: `proc promedio3 uses ebx, a, b, c` (con una coma antes del primer dato).

#### Desafío
Agregá `uses ebx` a `promedio3` para que deje `EAX = 21` y devuelva `EBX = 100`.

#### Pasos
1. Tocá **Ejecutar** y mirá EBX.
2. Cambiá `proc promedio3 a, b, c` por `proc promedio3 uses ebx, a, b, c`.
3. Tocá **Ejecutar**: EAX = 21 y EBX = 100.

#### Código inicial
```asm
format ELF executable 3
entry inicio
include 'macro/proc32.inc'

segment readable executable
inicio:
        mov     ebx, 100                ; algo mio en EBX
        stdcall promedio3, 10, 20, 33

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

proc promedio3 a, b, c
        mov     eax, [a]
        add     eax, [b]
        add     eax, [c]
        xor     edx, edx
        mov     ebx, 3
        div     ebx                     ; EAX = la suma / 3
        ret
endp
```

#### Estado esperado
```
EAX = 21
EBX = 100
```

#### Solución
```asm
format ELF executable 3
entry inicio
include 'macro/proc32.inc'

segment readable executable
inicio:
        mov     ebx, 100                ; algo mio en EBX
        stdcall promedio3, 10, 20, 33

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

proc promedio3 uses ebx, a, b, c
        mov     eax, [a]
        add     eax, [b]
        add     eax, [c]
        xor     edx, edx
        mov     ebx, 3
        div     ebx                     ; EAX = la suma / 3
        ret
endp
```

#### Al superarla
—Dos palabras y la macro hace el resto —dice Nova.

—Y fijate que EDX no lo guardaste —dice Sinapsis—: ese la rutina lo puede pisar. EBX, no.

#### Imagen
- Un cofre de luz con el número 100 que vuelve intacto a las manos de Nova de Cobre.
- Sinapsis traza en el aire las dos palabras «uses ebx» como un sello de luz.

### Micro-misión R01-N11-P6 · La letra que no era letra

```meta
lugar: El puente de los dos reinos
personajes: Nova, Gheco
criatura: ogre
carta: letras en las macros | stdcall f, texto, 'i' pasa la DIRECCIÓN de un texto «i» · la letra va como número: 105
recompensa: xp 20, oro 20
```

#### Escena
—Quiero contar las `i` de «Constelacion de Silicio» —dice Gheco—, y la rutina no cuenta ninguna.

#### Gheco sugiere
Para las macros `stdcall` e `invoke`, lo que va **entre comillas es un texto**: lo guardan en la memoria y pasan **su dirección**, no la letra. La rutina recibe un número enorme y nunca lo encuentra. La letra va como su **número en la tabla ASCII**: la `i` es **105**.

Adentro, **`jz .listo`** («saltar si es cero») sale del bucle al encontrar el 0 que termina el texto.

#### Desafío
Cambiá la letra por su número para que la rutina cuente 4 `i` (`EAX = 4`).

#### Pasos
1. Tocá **Ejecutar** y mirá qué pasa.
2. En `stdcall contar_letra, frase, 'i'`, cambiá `'i'` por `105`.
3. Tocá **Ejecutar**: EAX = 4.

#### Código inicial
```asm
format ELF executable 3
entry inicio
include 'macro/proc32.inc'

segment readable executable
inicio:
        cld
        stdcall contar_letra, frase, 'i'

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

; contar_letra(texto, letra): EAX = cuantas veces aparece la letra
proc contar_letra uses esi ebx, texto, letra
        mov     esi, [texto]
        xor     ebx, ebx                ; el contador
.siguiente:
        lodsb
        test    al, al
        jz      .listo                  ; el 0 del final
        cmp     al, byte [letra]
        jne     .siguiente
        inc     ebx
        jmp     .siguiente
.listo:
        mov     eax, ebx
        ret
endp

segment readable writeable
frase   db 'Constelacion de Silicio', 0
```

#### Estado esperado
```
EAX = 4
```

#### Solución
```asm
format ELF executable 3
entry inicio
include 'macro/proc32.inc'

segment readable executable
inicio:
        cld
        stdcall contar_letra, frase, 105        ; 105 = 'i'

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

; contar_letra(texto, letra): EAX = cuantas veces aparece la letra
proc contar_letra uses esi ebx, texto, letra
        mov     esi, [texto]
        xor     ebx, ebx                ; el contador
.siguiente:
        lodsb
        test    al, al
        jz      .listo                  ; el 0 del final
        cmp     al, byte [letra]
        jne     .siguiente
        inc     ebx
        jmp     .siguiente
.listo:
        mov     eax, ebx
        ret
endp

segment readable writeable
frase   db 'Constelacion de Silicio', 0
```

#### Al superarla
—Cuatro —dice Gheco—. Constelac**i**on de S**i**l**i**c**i**o.

Las etiquetas que empiezan con un punto (`.siguiente`, `.listo`) son **locales**: pertenecen a la última etiqueta normal (acá, `contar_letra`). Así, otra rutina puede tener su propio `.listo` sin chocar.

#### Imagen
- Una lupa de luz sobre una frase luminosa, con cuatro letras resaltadas; una carta con una dirección en vez de letra flota a un costado, tachada.
- Gheco con la lupa; Nova de Cobre cuenta con los dedos.

### Micro-misión R01-N11-P7 · El escriba del Gremio

```meta
lugar: La escuela del Gremio
personajes: Nova, Sinapsis
carta: proc + grimorio | proc anotar uses esi, nombre, cantidad · mov esi, [nombre] · stdcall anotar, t_espadas, 12
recompensa: xp 20, oro 20
```

#### Escena
El escriba del Gremio anota el inventario de la armería. —Cada artículo, con sus puntitos y su cantidad —pide—: `Espadas ....: 12`.

#### Gheco sugiere
`anotar` recibe la **dirección** del nombre (un texto terminado en 0) y la cantidad. Para mostrar el nombre, el grimorio quiere la dirección en ESI: **`mov esi, [nombre]`** copia el dato que llegó por la pila. Como la rutina usa ESI, lo guarda con `uses esi`.

#### Desafío
Completá de dónde sale el nombre para que el escriba anote los tres artículos.

#### Pasos
1. Buscá `mov     esi, [___]`.
2. Cambiá `___` por `nombre`.
3. Tocá **Ejecutar**: tres renglones con espadas, escudos y flechas.

#### Código inicial
```asm
format ELF executable 3
entry inicio
include 'macro/proc32.inc'

segment readable executable
inicio:
        stdcall anotar, t_espadas, 12
        stdcall anotar, t_escudos, 7
        stdcall anotar, t_flechas, 340
        mov     ebx, 0
        call    salir

; anotar(nombre, cantidad): muestra "nombre ....: cantidad"
proc anotar uses esi, nombre, cantidad
        mov     esi, [___]
        call    imprimir_cadena
        mov     esi, t_puntos
        call    imprimir_cadena
        mov     eax, [cantidad]
        call    imprimir_dec
        call    nueva_linea
        ret
endp

segment readable writeable
t_espadas db 'Espadas', 0
t_escudos db 'Escudos', 0
t_flechas db 'Flechas', 0
t_puntos  db ' ....: ', 0

include 'grimorio/linux32.inc'
```

#### Salida esperada
```
Espadas ....: 12
Escudos ....: 7
Flechas ....: 340
```

#### Solución
```asm
format ELF executable 3
entry inicio
include 'macro/proc32.inc'

segment readable executable
inicio:
        stdcall anotar, t_espadas, 12
        stdcall anotar, t_escudos, 7
        stdcall anotar, t_flechas, 340
        mov     ebx, 0
        call    salir

; anotar(nombre, cantidad): muestra "nombre ....: cantidad"
proc anotar uses esi, nombre, cantidad
        mov     esi, [nombre]
        call    imprimir_cadena
        mov     esi, t_puntos
        call    imprimir_cadena
        mov     eax, [cantidad]
        call    imprimir_dec
        call    nueva_linea
        ret
endp

segment readable writeable
t_espadas db 'Espadas', 0
t_escudos db 'Escudos', 0
t_flechas db 'Flechas', 0
t_puntos  db ' ....: ', 0

include 'grimorio/linux32.inc'
```

#### Al superarla
El escriba sopla la tinta de luz para que se seque. —Tres artículos, tres llamadas —dice Sinapsis—, y la pila siempre en su lugar.

#### Imagen
- Un escriba de vidrio en un pupitre de la armería del Gremio, escribiendo en un libro de luz; detrás, espadas, escudos y un carcaj de flechas.
- Nova de Cobre le dicta; Sinapsis ilumina la página.

### Micro-misión R01-N11-P8 · El mayor, en Windows

```meta
lugar: El puente de los dos reinos
personajes: Nova, Gheco
carta: proc en Windows | win32a.inc ya trae proc y stdcall · cmovl eax, [b] acepta memoria como origen
recompensa: xp 20, oro 20
```

#### Escena
—Del otro lado del puente, en Windows, quieren saber cuál de dos cargas es la mayor —dice Gheco—. Con el mismo protocolo.

#### Gheco sugiere
En Windows, `include 'win32a.inc'` ya trae `proc` y `stdcall`. La rutina empieza con `EAX = [a]`, compara con `[b]` y, si `EAX` era **menor**, **`cmovl eax, [b]`** copia el segundo. `cmovl` acepta un dato de la memoria como origen.

#### Desafío
Completá la copia condicional para que el programa diga `El mayor de 17 y 42 es 42`.

#### Pasos
1. Buscá `cmovl   eax, [___]`.
2. Cambiá `___` por `b`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
format PE console 4.0
entry inicio
include 'win32a.inc'

section '.text' code readable executable
inicio:
        stdcall mayor, 17, 42
        mov     esi, t_mayor
        call    imprimir_cadena
        call    imprimir_dec
        call    nueva_linea
        mov     ebx, 0
        call    salir

; mayor(a, b): EAX = el mayor de los dos (con signo)
proc mayor a, b
        mov     eax, [a]
        cmp     eax, [b]
        cmovl   eax, [___]              ; si a < b, EAX = b
        ret
endp

section '.data' data readable writeable
t_mayor db 'El mayor de 17 y 42 es ', 0

include 'grimorio/win32.inc'
```

#### Salida esperada
```
El mayor de 17 y 42 es 42
```

#### Solución
```asm
format PE console 4.0
entry inicio
include 'win32a.inc'

section '.text' code readable executable
inicio:
        stdcall mayor, 17, 42
        mov     esi, t_mayor
        call    imprimir_cadena
        call    imprimir_dec
        call    nueva_linea
        mov     ebx, 0
        call    salir

; mayor(a, b): EAX = el mayor de los dos (con signo)
proc mayor a, b
        mov     eax, [a]
        cmp     eax, [b]
        cmovl   eax, [b]                ; si a < b, EAX = b
        ret
endp

section '.data' data readable writeable
t_mayor db 'El mayor de 17 y 42 es ', 0

include 'grimorio/win32.inc'
```

#### Al superarla
—El mismo protocolo en las dos orillas —dice Nova—. Ahora entiendo por qué Windows quiere sus rutinas en stdcall.

—Y por qué `invoke` funciona —dice Gheco—: es un `stdcall` con corchetes.

#### Imagen
- Dos cargas de luz en una balanza en la orilla de Windows; la de 42 pesa más.
- Gheco salta sobre el platillo más pesado; Nova de Cobre se ríe.


## R01-N12 · Números y teclado: el grimorio desarmado

```meta
tipo: tema
criatura: ogre
padre: R01-N11
precio: 0
temas: prog.entrada, maq.numeracion
usa: prog.operadores, prog.bucles, prog.funciones, prog.cadenas, prog.salida, err.validacion
```

### Crónica

Desde que llegó, Nova usa el grimorio sin saber qué tiene adentro.

—Hoy lo abrimos —dice Sinapsis—. No hay magia: un número es una fila de cifras, y una cifra es una letra. Lo que hace el grimorio es traducir de un idioma al otro, de a una cifra por vez.

### Objetivos

Escribir **desde cero** las dos traducciones que hace el grimorio: de **número a texto** (para mostrar) y
de **texto a número** (para leer del teclado), con signo y validando lo que escribe el usuario. Avisar con
la bandera `CF` si algo salió mal, y no dejar que una división haga caer el programa.

### Antes de empezar

- `div`, `idiv`, `cdq` y `neg` (el nodo de la aritmética).
- Los bucles y las comparaciones sin signo (el nodo de decisiones y bucles).
- Las rutinas y qué registros guardar (los nodos de la pila y de las convenciones).
- Del 8086: `imprimir_numero` y `leer_numero`, el grimorio del Gólem.

### Explicación

#### Del 8086 a acá
Las ideas son **las mismas** que en el grimorio del 8086. Cambia el tamaño: con 32 bits, los números llegan
a ±2.147.483.647 (diez cifras) en lugar de ±32.767 (cinco).

#### Un número no es un texto
El número 125 en `EAX` es `0000007Dh`: un patrón de bits. El texto `"125"` son **tres bytes**: `'1'`, `'2'` y
`'5'`, que valen 49, 50 y 53 en la tabla ASCII. Para pasar de una cifra a su letra se **suma `'0'`** (48);
para pasar de la letra a la cifra se **resta `'0'`**.

#### De número a texto
Dividir por 10 deja **la última cifra** en el resto: 125 / 10 = 12, resto **5**. Otra vez: 12 / 10 = 1, resto
**2**. Y otra: 1 / 10 = 0, resto **1**. Cuando el cociente es 0, terminó.

Las cifras salen **al revés** (5, 2, 1). Por eso se van guardando desde el **final** de un lugar de la
memoria (un *buffer*) hacia el principio: así quedan en orden sin tener que darlas vuelta.
```asm
        mov     edi, buffer + 15        ; el final
        mov     byte [edi], 0           ; el 0 que termina el texto
        mov     ecx, 10
.digito:
        xor     edx, edx
        div     ecx                     ; EAX = EAX / 10, EDX = la última cifra
        add     dl, '0'                 ; 5 -> '5'
        dec     edi
        mov     [edi], dl
        test    eax, eax
        jnz     .digito
```
**El signo:** si el número es negativo, se le cambia el signo con `neg`, se convierte el positivo y al final
se agrega un `'-'` adelante.

#### De texto a número
Se lee de **izquierda a derecha**. Por cada cifra: `número = número × 10 + cifra`.
`"125"` → 0 × 10 + 1 = **1** → 1 × 10 + 2 = **12** → 12 × 10 + 5 = **125**.

**Validar:** cada letra tiene que estar entre `'0'` y `'9'`. El truco: restar `'0'` y comparar **sin signo**
con 9:
```asm
        sub     ecx, '0'
        cmp     ecx, 9
        ja      .error          ; mayor que 9 SIN signo
```
Si la letra era menor que `'0'` (por ejemplo, un espacio, que vale 32), la resta da negativo, y **sin signo**
un negativo es un número enorme: `ja` también lo atrapa. Una comparación cubre los dos lados.

#### Avisar con `CF`
La rutina devuelve el número en `EAX` y usa la **bandera `CF`** como respuesta de «sí o no»: **`clc`** la pone
en 0 (salió bien) y **`stc`** en 1 (no era un número). Quien llama pregunta con **`jc`**. Funciona porque
`pop` y `ret` **no cambian las banderas**. Es una costumbre muy vieja: el BIOS de la PC respondía así.

#### `pushad` y `popad`
**`pushad`** apila los ocho registros de una vez (`EAX`, `ECX`, `EDX`, `EBX`, `ESP`, `EBP`, `ESI` y `EDI`), y
**`popad`** los recupera. El grimorio los usa para no cambiar ningún registro: por eso, después de un
`call imprimir_dec`, todo sigue como estaba.

#### Las dos divisiones que explotan
`idiv` hace caer el programa en dos casos: **dividir por 0**, y **−2.147.483.648 / −1** (el resultado,
+2.147.483.648, no entra en 32 bits con signo). Antes de dividir algo que vino del teclado, hay que
preguntar por los dos.

#### El grimorio, por dentro
Con esto ya podés leer el grimorio entero:
- `imprimir_dec` es el bucle de dividir por 10, e `imprimir_dec_signo` le agrega el `'-'`.
- `imprimir_hex` no divide: **rota** el número 4 bits por vez (`rol edx, 4`) y busca cada cifra en la tabla
  `'0123456789ABCDEF'`.
- `imprimir_cadena` busca el 0 con `repne scasb` y llama a `write`.
- `leer_linea` lee **de a una letra** hasta el Enter, e ignora el 13 que agrega Windows.

La versión de Windows es igual, pero con `WriteFile` y `ReadFile`.

### Código de ejemplo

```asm
; La calculadora del Gremio: lee dos numeros del teclado y muestra las cuatro cuentas
; con rutinas propias (texto_a_numero y mostrar_numero).
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     esi, t_titulo
        call    imprimir_cadena

        ; [1] leer los dos numeros como TEXTO y convertirlos
        mov     esi, t_primero
        call    imprimir_cadena
        mov     edi, renglon
        mov     ecx, 32
        call    leer_linea
        mov     esi, renglon
        call    texto_a_numero          ; EAX = el numero, CF = 1 si no era un numero
        jc      no_es_numero
        mov     [a], eax

        mov     esi, t_segundo
        call    imprimir_cadena
        mov     edi, renglon
        mov     ecx, 32
        call    leer_linea
        mov     esi, renglon
        call    texto_a_numero
        jc      no_es_numero
        mov     [b], eax
        call    nueva_linea

        ; [2] las cuatro cuentas, con NUESTRA rutina mostrar_numero
        mov     edx, '+'
        mov     eax, [a]
        add     eax, [b]
        call    mostrar_cuenta

        mov     edx, '-'
        mov     eax, [a]
        sub     eax, [b]
        call    mostrar_cuenta

        mov     edx, '*'
        mov     eax, [a]
        imul    eax, [b]
        call    mostrar_cuenta

        cmp     dword [b], 0            ; dividir por cero: avisar en vez de explotar
        je      division_por_cero
        mov     eax, [a]
        cdq
        idiv    dword [b]               ; EAX = cociente, EDX = resto
        push    edx                     ; guardar el resto...
        mov     edx, '/'                ; ...recien ahora EDX puede llevar la operacion
        call    mostrar_cuenta
        mov     esi, t_resto
        call    imprimir_cadena
        pop     eax
        call    mostrar_numero
        mov     esi, t_cierre
        call    imprimir_cadena
        jmp     terminar

division_por_cero:
        mov     esi, t_div_cero
        call    imprimir_cadena
terminar:
        mov     ebx, 0
        call    salir

no_es_numero:
        call    nueva_linea
        mov     esi, t_no_numero
        call    imprimir_cadena
        mov     esi, renglon
        call    imprimir_cadena
        call    nueva_linea
        mov     ebx, 1                  ; codigo 1: termino con error
        call    salir

; mostrar_cuenta: muestra "a <op> b = EAX" (DL = la operacion)
mostrar_cuenta:
        pushad
        push    eax
        mov     [t_op + 1], dl
        mov     eax, [a]
        call    mostrar_numero
        mov     esi, t_op
        call    imprimir_cadena
        mov     eax, [b]
        call    mostrar_numero
        mov     esi, t_igual
        call    imprimir_cadena
        pop     eax
        call    mostrar_numero
        cmp     dl, '/'
        je      .sin_salto              ; la division sigue en el mismo renglon
        call    nueva_linea
.sin_salto:
        popad
        ret

; mostrar_numero: EAX = numero CON signo; lo escribe en decimal
mostrar_numero:
        pushad
        mov     edi, buffer + 15        ; el final del buffer
        mov     byte [edi], 0
        mov     ebx, eax                ; guardar el numero para saber el signo
        test    eax, eax
        jns     .convertir
        neg     eax                     ; trabajar con el positivo
.convertir:
        mov     ecx, 10
.digito:
        xor     edx, edx
        div     ecx                     ; EDX = la ultima cifra
        add     dl, '0'                 ; 7 -> '7'
        dec     edi
        mov     [edi], dl               ; de atras para adelante
        test    eax, eax
        jnz     .digito
        test    ebx, ebx
        jns     .mostrar
        dec     edi
        mov     byte [edi], '-'         ; el signo, adelante de todo
.mostrar:
        mov     esi, edi
        call    imprimir_cadena
        popad
        ret

; texto_a_numero: ESI = texto ("-125"). EAX = el numero; CF = 1 si no era un numero
texto_a_numero:
        push    ebx
        push    ecx
        push    esi
        xor     eax, eax                ; lo acumulado
        xor     ebx, ebx                ; EBX = 1 si es negativo
        cmp     byte [esi], '-'
        jne     .primero
        inc     ebx
        inc     esi
.primero:
        cmp     byte [esi], 0
        je      .error                  ; vacio (o solo "-")
.otro:
        movzx   ecx, byte [esi]
        test    ecx, ecx
        jz      .fin
        sub     ecx, '0'                ; '7' -> 7
        cmp     ecx, 9
        ja      .error                  ; no era '0'..'9'
        imul    eax, eax, 10
        add     eax, ecx
        inc     esi
        jmp     .otro
.fin:
        test    ebx, ebx
        jz      .bien
        neg     eax
.bien:
        clc                             ; CF = 0: todo bien
        jmp     .salir
.error:
        stc                             ; CF = 1: no era un numero
.salir:
        pop     esi                     ; pop no toca las banderas
        pop     ecx
        pop     ebx
        ret

segment readable writeable
a           dd 0
b           dd 0
renglon     rb 32
buffer      rb 16
t_titulo    db '== La calculadora del Gremio ==', 10, 0
t_primero   db 'Primer numero: ', 0
t_segundo   db 'Segundo numero: ', 0
t_op        db ' ? ', 0
t_igual     db ' = ', 0
t_resto     db ' (resto ', 0
t_cierre    db ')', 10, 0
t_div_cero  db 'No se puede dividir por cero.', 10, 0
t_no_numero db 'Eso no es un numero: ', 0

include 'grimorio/linux32.inc'
```

### Entrada de ejemplo

```
125
-40
```

### Salida esperada

```
== La calculadora del Gremio ==
Primer numero: Segundo numero:
125 + -40 = 85
125 - -40 = 165
125 * -40 = -5000
125 / -40 = -3 (resto 5)
```

### ¿Para qué sirve?

`printf("%d", n)` de C hace por dentro el bucle de `mostrar_numero`, y `atoi()` y `strtol()` hacen
`texto_a_numero`. El `int("12a")` de Python lanza un `ValueError`: es nuestro `stc` convertido en
excepción. Y cada formulario que pide un número hace esta validación antes de usarlo.

### Errores habituales

**Goblin: olvidarse del `'0'`.** Sin el `add dl, '0'`, se guardan los bytes 1, 2 y 5 en lugar de las letras
`'1'`, `'2'` y `'5'`: en pantalla salen símbolos raros o nada.

**Ogro: no validar.** Sin el `cmp ecx, 9` / `ja .error`, `"12a"` se convierte en un número cualquiera y el
programa sigue como si nada.

**Ogro: `idiv` pisa `EDX`.** Todo lo que tenga que ir en `EDX` se carga **después** de la división: `idiv`
deja ahí el resto.

**Ogro: dividir sin preguntar.** Con un 0 que vino del teclado, el programa se cae (*Floating point
exception* en Linux). Lo mismo con −2.147.483.648 / −1.

**Ogro: el número que no entra.** `"99999999999"` se convierte sin quejarse en 1.215.752.191: `imul` se pasa
de 32 bits y se pierden los bits de arriba. Se detecta mirando **`OF`** con `jo` después de `imul` y de
`add`.

**Orco: el buffer chico.** `mostrar_numero` escribe hacia atrás desde `buffer + 15`. El peor caso,
`-2147483648`, son 11 letras más el 0: entra. Con 8 bytes, las cifras pisarían otra variable.

### Prueba del sello

- ¿Qué diferencia hay entre el número 7 y el carácter `'7'`? ¿Cómo se pasa de uno al otro?
- ¿Por qué las cifras salen al revés al dividir por 10? ¿Cómo se acomodan sin darlas vuelta?
- ¿Cómo se valida que una letra sea una cifra con **una sola** comparación?
- ¿Para qué se usa `CF` en `texto_a_numero`? ¿Por qué no se pierde con el `pop`?
- ¿Qué dos divisiones hacen caer a `idiv`?

### Referencias

- [`read`](https://man7.org/linux/man-pages/man2/read.2.html) · cuántos bytes devuelve, y qué es el 0 · el manual de Linux, en inglés
- [`ReadConsole`](https://learn.microsoft.com/es-es/windows/console/readconsole) · leer un renglón en Windows · Microsoft

### Micro-misión R01-N12-P1 · De cifra a letra

```meta
lugar: El grimorio abierto
personajes: Nova, Sinapsis
carta: cifra y letra | cifra + '0' = su letra (7 + 48 = '7') · letra − '0' = su cifra
recompensa: xp 10, oro 10
```

#### Escena
Sinapsis abre el grimorio en la primera página. —Un 7 y un `'7'` no son lo mismo —dice—. Uno es una cantidad; el otro, un dibujo para la pantalla.

#### Gheco sugiere
En la tabla ASCII, las letras de las cifras van seguidas: `'0'` es 48, `'1'` es 49… y `'7'` es 55. Para pasar de la cifra 7 a su letra, se le **suma `'0'`** (48).

#### Desafío
Completá la suma para que `AL` termine con la letra `'7'`.

#### Pasos
1. Buscá `add     al, ___`.
2. Cambiá `___` por `'0'` (con las comillas simples).
3. Tocá **Ejecutar**: AL = 37h, que es `'7'`.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     al, 7                   ; la cifra
        add     al, ___                 ; ...y su letra

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80
```

#### Estado esperado
```
AL = '7'
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     al, 7                   ; la cifra
        add     al, '0'                 ; ...y su letra

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80
```

#### Al superarla
—Cuarenta y ocho lugares de distancia —dice Nova—. Entre lo que vale y cómo se dibuja.

#### Imagen
- Un grimorio de cobre abierto: en una página, siete chispas sueltas; en la otra, el dibujo de un 7 hecho de luz.
- Nova de Cobre pasa la página; Sinapsis señala las dos.

### Micro-misión R01-N12-P2 · De texto a número

```meta
lugar: El grimorio abierto
personajes: Nova, Gheco
carta: texto a número | por cada cifra: número = número × 10 + cifra · "42" → 4 → 4 × 10 + 2 = 42
recompensa: xp 15, oro 15
```

#### Escena
—El teclado no manda números —dice Gheco—. Manda letras. Si escribís 42, llegan un `'4'` y un `'2'`.

#### Gheco sugiere
Se lee de izquierda a derecha. Primero el `'4'`: se le resta `'0'` y queda la cifra 4. Después, lo acumulado se multiplica por 10 (40) y se le suma la cifra siguiente: el `'2'` menos `'0'`. **Las dos letras** necesitan su `sub ..., '0'`.

#### Desafío
Completá la resta de la segunda cifra para que el texto `"42"` quede como el número 42 en EAX.

#### Pasos
1. Buscá `sub     ecx, ___`.
2. Cambiá `___` por `'0'`.
3. Tocá **Ejecutar**: EAX = 42 (`0000002Ah`).

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        movzx   eax, byte [texto]       ; '4'
        sub     eax, '0'                ; 4
        imul    eax, eax, 10            ; 40
        movzx   ecx, byte [texto + 1]   ; '2'
        sub     ecx, ___                ; 2
        add     eax, ecx                ; 42

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

segment readable writeable
texto   db '42', 0
```

#### Estado esperado
```
EAX = 42
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        movzx   eax, byte [texto]       ; '4'
        sub     eax, '0'                ; 4
        imul    eax, eax, 10            ; 40
        movzx   ecx, byte [texto + 1]   ; '2'
        sub     ecx, '0'                ; 2
        add     eax, ecx                ; 42

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

segment readable writeable
texto   db '42', 0
```

#### Al superarla
—Cada cifra nueva corre las anteriores un lugar a la izquierda —dice Gheco—. Por eso el × 10.

#### Imagen
- Dos letras de luz, un 4 y un 2, que entran a un engranaje de vidrio y salen fundidas en una sola chispa grande.
- Gheco gira la manivela; Nova de Cobre recibe la chispa.

### Micro-misión R01-N12-P3 · Las cifras sin dibujo

```meta
lugar: El grimorio abierto
personajes: Nova, Sinapsis
criatura: goblin
carta: mostrar un número | dividir por 10 · el resto es la última cifra · add dl, '0' · se guarda de atrás para adelante
recompensa: xp 15, oro 15
```

#### Escena
Nova escribe su propia rutina para mostrar el 125. En la pantalla no aparece nada… o unos símbolos raros.

#### Gheco sugiere
La rutina divide por 10 y guarda cada resto: 5, 2 y 1. Pero guarda la **cifra**, no su **letra**: los bytes 1, 2 y 5 no son dibujos de la tabla ASCII. Antes de guardar cada resto falta **`add dl, '0'`**. Es el goblin de la letra olvidada.

Al empezar, **`pushad`** guarda los ocho registros de una vez y, al terminar, **`popad`** los devuelve como estaban. El **`buffer`** es el lugar reservado (`rb 16`) donde se arma el texto del número.

#### Desafío
Agregá la conversión a letra para que el programa muestre `125`.

#### Pasos
1. Tocá **Ejecutar** y mirá qué sale.
2. En `mostrar_numero`, abajo de `div     ecx`, agregá `add dl, '0'`.
3. Tocá **Ejecutar**: `125`.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 125
        call    mostrar_numero
        call    nueva_linea
        mov     ebx, 0
        call    salir

; mostrar_numero: EAX = un numero sin signo; lo muestra en decimal
mostrar_numero:
        pushad
        mov     edi, buffer + 15        ; el final del buffer
        mov     byte [edi], 0           ; el 0 que termina el texto
        mov     ecx, 10
.digito:
        xor     edx, edx
        div     ecx                     ; EAX = EAX / 10, EDX = la ultima cifra
        dec     edi
        mov     [edi], dl               ; de atras para adelante
        test    eax, eax
        jnz     .digito
        mov     esi, edi
        call    imprimir_cadena
        popad
        ret

segment readable writeable
buffer  rb 16

include 'grimorio/linux32.inc'
```

#### Salida esperada
```
125
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 125
        call    mostrar_numero
        call    nueva_linea
        mov     ebx, 0
        call    salir

; mostrar_numero: EAX = un numero sin signo; lo muestra en decimal
mostrar_numero:
        pushad
        mov     edi, buffer + 15        ; el final del buffer
        mov     byte [edi], 0           ; el 0 que termina el texto
        mov     ecx, 10
.digito:
        xor     edx, edx
        div     ecx                     ; EAX = EAX / 10, EDX = la ultima cifra
        add     dl, '0'                 ; la cifra -> su letra
        dec     edi
        mov     [edi], dl               ; de atras para adelante
        test    eax, eax
        jnz     .digito
        mov     esi, edi
        call    imprimir_cadena
        popad
        ret

segment readable writeable
buffer  rb 16

include 'grimorio/linux32.inc'
```

#### Al superarla
—Ahora sí: uno, dos, cinco —dice Nova—. Y en orden, porque los fui guardando de atrás para adelante.

—Así trabaja `imprimir_dec` —dice Sinapsis—. Ya no es magia.

#### Imagen
- Tres chispas que caen de una división de luz y se convierten en los dibujos 1, 2 y 5 al entrar en una cinta, de derecha a izquierda.
- Nova de Cobre sostiene la cinta; Sinapsis guía las chispas.

### Micro-misión R01-N12-P4 · El doble del año

```meta
lugar: El grimorio abierto
personajes: Nova, Gheco
carta: leer un número | leer_linea trae el texto · texto_a_numero lo convierte: imul eax, eax, 10 · add eax, cifra
recompensa: xp 15, oro 15
```

#### Escena
—Escribí un número y te digo su doble —propone Gheco—. Con tu propia rutina, no con la del grimorio.

#### Gheco sugiere
`leer_linea` trae lo que se escribió como **texto**, y `texto_a_numero` lo convierte. En cada vuelta, lo acumulado se corre una cifra a la izquierda **multiplicándolo por 10** y se le suma la cifra nueva.

#### Desafío
Completá la multiplicación para que con `2026` el programa diga `El doble es 4052`.

#### Pasos
1. Buscá `imul    eax, eax, ___`.
2. Cambiá `___` por `10`.
3. Tocá **Ejecutar** (la entrada es `2026`).

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     esi, t_pregunta
        call    imprimir_cadena
        mov     edi, renglon
        mov     ecx, 32
        call    leer_linea
        mov     esi, renglon
        call    texto_a_numero
        add     eax, eax                ; el doble
        mov     esi, t_doble
        call    imprimir_cadena
        call    imprimir_dec
        call    nueva_linea
        mov     ebx, 0
        call    salir

; texto_a_numero: ESI = texto de cifras; EAX = el numero
texto_a_numero:
        push    ecx
        push    esi
        xor     eax, eax
.otro:
        movzx   ecx, byte [esi]
        test    ecx, ecx
        jz      .fin                    ; el 0 del final
        sub     ecx, '0'
        imul    eax, eax, ___           ; correr una cifra
        add     eax, ecx                ; y sumar la nueva
        inc     esi
        jmp     .otro
.fin:
        pop     esi
        pop     ecx
        ret

segment readable writeable
renglon     rb 32
t_pregunta  db 'Un numero: ', 0
t_doble     db 'El doble es ', 0

include 'grimorio/linux32.inc'
```

#### Entrada
```
2026
```

#### Salida esperada
```
Un numero: El doble es 4052
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     esi, t_pregunta
        call    imprimir_cadena
        mov     edi, renglon
        mov     ecx, 32
        call    leer_linea
        mov     esi, renglon
        call    texto_a_numero
        add     eax, eax                ; el doble
        mov     esi, t_doble
        call    imprimir_cadena
        call    imprimir_dec
        call    nueva_linea
        mov     ebx, 0
        call    salir

; texto_a_numero: ESI = texto de cifras; EAX = el numero
texto_a_numero:
        push    ecx
        push    esi
        xor     eax, eax
.otro:
        movzx   ecx, byte [esi]
        test    ecx, ecx
        jz      .fin                    ; el 0 del final
        sub     ecx, '0'
        imul    eax, eax, 10            ; correr una cifra
        add     eax, ecx                ; y sumar la nueva
        inc     esi
        jmp     .otro
.fin:
        pop     esi
        pop     ecx
        ret

segment readable writeable
renglon     rb 32
t_pregunta  db 'Un numero: ', 0
t_doble     db 'El doble es ', 0

include 'grimorio/linux32.inc'
```

#### Al superarla
—Cuatro mil cincuenta y dos —dice Gheco—. Leído, convertido, duplicado y vuelto a convertir. Ida y vuelta.

#### Imagen
- Un número de luz que entra por un teclado de cristal, se duplica en un espejo y sale por una pantalla.
- Gheco teclea con la cola; Nova de Cobre mira la pantalla.

### Micro-misión R01-N12-P5 · Eso no es un número

```meta
lugar: El grimorio abierto
personajes: Nova, Sinapsis
criatura: ogre
carta: validar | sub ecx, '0' · cmp ecx, 9 · ja .error (sin signo atrapa también lo menor que '0') · stc / clc · jc
recompensa: xp 20, oro 20
```

#### Escena
Alguien escribe `12a` en la calculadora del Gremio, y la calculadora responde con un número cualquiera, muy segura de sí misma.

#### Gheco sugiere
La rutina no **valida**: le resta `'0'` a la `a` y la usa como si fuera una cifra. Después del `sub ecx, '0'` va la pregunta: **`cmp ecx, 9`** y **`ja .error`**. Comparando **sin signo**, atrapa lo que es mayor que `'9'` y también lo que es menor que `'0'`, porque una resta que da negativo, sin signo, es un número enorme. En `.error`, `stc` prende CF y quien llama pregunta con `jc`.

#### Desafío
Agregá la validación para que, con `12a`, el programa diga `Eso no es un numero: 12a`.

#### Pasos
1. Tocá **Ejecutar** (la entrada es `12a`) y mirá qué responde.
2. Abajo de `sub     ecx, '0'`, agregá dos líneas: `cmp ecx, 9` y `ja .error`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     esi, t_pregunta
        call    imprimir_cadena
        mov     edi, renglon
        mov     ecx, 32
        call    leer_linea
        mov     esi, renglon
        call    texto_a_numero
        jc      no_es_numero            ; CF = 1: no era un numero
        mov     esi, t_leido
        call    imprimir_cadena
        call    imprimir_dec
        call    nueva_linea
        mov     ebx, 0
        call    salir
no_es_numero:
        mov     esi, t_no
        call    imprimir_cadena
        mov     esi, renglon
        call    imprimir_cadena
        call    nueva_linea
        mov     ebx, 1
        call    salir

; texto_a_numero: ESI = texto; EAX = el numero, CF = 1 si no era un numero
texto_a_numero:
        push    ecx
        push    esi
        xor     eax, eax
        cmp     byte [esi], 0
        je      .error                  ; texto vacio
.otro:
        movzx   ecx, byte [esi]
        test    ecx, ecx
        jz      .bien
        sub     ecx, '0'
        imul    eax, eax, 10
        add     eax, ecx
        inc     esi
        jmp     .otro
.bien:
        clc                             ; CF = 0: todo bien
        jmp     .salir
.error:
        stc                             ; CF = 1: no era un numero
.salir:
        pop     esi                     ; pop no toca las banderas
        pop     ecx
        ret

segment readable writeable
renglon     rb 32
t_pregunta  db 'Un numero: ', 0
t_leido     db 'Leido: ', 0
t_no        db 'Eso no es un numero: ', 0

include 'grimorio/linux32.inc'
```

#### Entrada
```
12a
```

#### Salida esperada
```
Un numero: Eso no es un numero: 12a
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     esi, t_pregunta
        call    imprimir_cadena
        mov     edi, renglon
        mov     ecx, 32
        call    leer_linea
        mov     esi, renglon
        call    texto_a_numero
        jc      no_es_numero            ; CF = 1: no era un numero
        mov     esi, t_leido
        call    imprimir_cadena
        call    imprimir_dec
        call    nueva_linea
        mov     ebx, 0
        call    salir
no_es_numero:
        mov     esi, t_no
        call    imprimir_cadena
        mov     esi, renglon
        call    imprimir_cadena
        call    nueva_linea
        mov     ebx, 1
        call    salir

; texto_a_numero: ESI = texto; EAX = el numero, CF = 1 si no era un numero
texto_a_numero:
        push    ecx
        push    esi
        xor     eax, eax
        cmp     byte [esi], 0
        je      .error                  ; texto vacio
.otro:
        movzx   ecx, byte [esi]
        test    ecx, ecx
        jz      .bien
        sub     ecx, '0'
        cmp     ecx, 9
        ja      .error                  ; no era '0'..'9'
        imul    eax, eax, 10
        add     eax, ecx
        inc     esi
        jmp     .otro
.bien:
        clc                             ; CF = 0: todo bien
        jmp     .salir
.error:
        stc                             ; CF = 1: no era un numero
.salir:
        pop     esi                     ; pop no toca las banderas
        pop     ecx
        ret

segment readable writeable
renglon     rb 32
t_pregunta  db 'Un numero: ', 0
t_leido     db 'Leido: ', 0
t_no        db 'Eso no es un numero: ', 0

include 'grimorio/linux32.inc'
```

#### Al superarla
—Dos líneas —dice Nova— y la calculadora aprendió a decir que no.

—Nunca confíes en lo que llega del teclado —dice Sinapsis—. Ni en el Gremio ni en ningún lado.

#### Imagen
- Una calculadora de vidrio del Gremio con una luz roja encendida, rechazando una ficha con una figura rara.
- Nova de Cobre ajusta un engranaje de la calculadora; Sinapsis asiente con seriedad.

### Micro-misión R01-N12-P6 · Antes de dividir

```meta
lugar: El grimorio abierto
personajes: Nova, Gheco
criatura: ogre
carta: división segura | cmp dword [b], 0 · je division_por_cero · antes del idiv, siempre
recompensa: xp 15, oro 15
```

#### Escena
—Siete dividido cero —dice Gheco, con picardía— y el programa se cayó entero.

#### Gheco sugiere
`idiv` con un divisor 0 hace caer el programa: la CPU no tiene forma de responder. Antes de dividir hay que **preguntar**: **`cmp dword [b], 0`** y, si es 0, **`je division_por_cero`** para avisar en vez de dividir.

#### Desafío
Agregá la pregunta antes de dividir para que el programa diga `No se puede dividir por cero.`

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. Arriba de `mov     eax, [a]`, agregá `cmp dword [b], 0` y abajo `je division_por_cero`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, [a]
        cdq
        idiv    dword [b]
        mov     esi, t_cociente
        call    imprimir_cadena
        call    imprimir_dec_signo
        call    nueva_linea
        jmp     terminar
division_por_cero:
        mov     esi, t_div_cero
        call    imprimir_cadena
terminar:
        mov     ebx, 0
        call    salir

segment readable writeable
a           dd 7
b           dd 0
t_cociente  db 'Cociente: ', 0
t_div_cero  db 'No se puede dividir por cero.', 10, 0

include 'grimorio/linux32.inc'
```

#### Salida esperada
```
No se puede dividir por cero.
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        cmp     dword [b], 0            ; ¿el divisor es 0?
        je      division_por_cero
        mov     eax, [a]
        cdq
        idiv    dword [b]
        mov     esi, t_cociente
        call    imprimir_cadena
        call    imprimir_dec_signo
        call    nueva_linea
        jmp     terminar
division_por_cero:
        mov     esi, t_div_cero
        call    imprimir_cadena
terminar:
        mov     ebx, 0
        call    salir

segment readable writeable
a           dd 7
b           dd 0
t_cociente  db 'Cociente: ', 0
t_div_cero  db 'No se puede dividir por cero.', 10, 0

include 'grimorio/linux32.inc'
```

#### Al superarla
—Mejor un aviso que una caída —dice Nova.

—Y hay otro caso que explota —recuerda Gheco—: el número más negativo dividido por −1. Ese, la próxima.

#### Imagen
- Un abismo de luz con un cartel de advertencia hecho de figuras; un puente que se detiene justo antes del borde.
- Gheco sostiene el cartel; Nova de Cobre frena en el borde.

### Micro-misión R01-N12-P7 · La caja del Gremio

```meta
lugar: La escuela del Gremio
personajes: Nova, Sinapsis
carta: un bucle con el teclado | pedir · convertir · jc siguiente (si no es un número, volver a pedir) · el 0 cierra
recompensa: xp 25, oro 25
```

#### Escena
La caja del Gremio recibe importes uno por uno. Si le escriben algo que no es un número, lo vuelve a pedir. Cuando le dan un 0, cierra y muestra la cuenta.

#### Gheco sugiere
Es un bucle que pide un importe, lo convierte y decide: si **`texto_a_numero`** prendió **CF** (no era un número), **`jc siguiente`** vuelve a pedir sin sumar nada; si es 0, cierra la caja; si no, lo suma al total (EBX) y cuenta un importe más (EBP).

#### Desafío
Completá a dónde vuelve el salto cuando no es un número, para que la caja ignore el `hola` y cierre con 3 importes y 235 de total.

#### Pasos
1. Buscá `jc      ___`.
2. Cambiá `___` por `siguiente`.
3. Tocá **Ejecutar** (la entrada es `120`, `35`, `hola`, `80` y `0`).

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        xor     ebx, ebx                ; EBX = el total
        xor     ebp, ebp                ; EBP = cuantos importes
siguiente:
        mov     esi, t_importe
        call    imprimir_cadena
        mov     edi, renglon
        mov     ecx, 32
        call    leer_linea
        mov     esi, renglon
        call    texto_a_numero
        jc      ___                     ; no era un numero: volver a pedir
        test    eax, eax
        jz      cerrar_caja             ; el 0 cierra la caja
        add     ebx, eax
        inc     ebp
        jmp     siguiente
cerrar_caja:
        call    nueva_linea
        mov     esi, t_cantidad
        call    imprimir_cadena
        mov     eax, ebp
        call    imprimir_dec
        call    nueva_linea
        mov     esi, t_total
        call    imprimir_cadena
        mov     eax, ebx
        call    imprimir_dec
        call    nueva_linea
        mov     ebx, 0
        call    salir

; texto_a_numero: ESI = texto; EAX = el numero, CF = 1 si no era un numero
texto_a_numero:
        push    ecx
        push    esi
        xor     eax, eax
        cmp     byte [esi], 0
        je      .error
.otro:
        movzx   ecx, byte [esi]
        test    ecx, ecx
        jz      .bien
        sub     ecx, '0'
        cmp     ecx, 9
        ja      .error
        imul    eax, eax, 10
        add     eax, ecx
        inc     esi
        jmp     .otro
.bien:
        clc
        jmp     .salir
.error:
        stc
.salir:
        pop     esi
        pop     ecx
        ret

segment readable writeable
renglon    rb 32
t_importe  db 'Importe (0 para cerrar): ', 0
t_cantidad db 'Importes cargados: ', 0
t_total    db 'Total de la caja: ', 0

include 'grimorio/linux32.inc'
```

#### Entrada
```
120
35
hola
80
0
```

#### Salida esperada
```
Importe (0 para cerrar): Importe (0 para cerrar): Importe (0 para cerrar): Importe (0 para cerrar): Importe (0 para cerrar):
Importes cargados: 3
Total de la caja: 235
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        xor     ebx, ebx                ; EBX = el total
        xor     ebp, ebp                ; EBP = cuantos importes
siguiente:
        mov     esi, t_importe
        call    imprimir_cadena
        mov     edi, renglon
        mov     ecx, 32
        call    leer_linea
        mov     esi, renglon
        call    texto_a_numero
        jc      siguiente               ; no era un numero: volver a pedir
        test    eax, eax
        jz      cerrar_caja             ; el 0 cierra la caja
        add     ebx, eax
        inc     ebp
        jmp     siguiente
cerrar_caja:
        call    nueva_linea
        mov     esi, t_cantidad
        call    imprimir_cadena
        mov     eax, ebp
        call    imprimir_dec
        call    nueva_linea
        mov     esi, t_total
        call    imprimir_cadena
        mov     eax, ebx
        call    imprimir_dec
        call    nueva_linea
        mov     ebx, 0
        call    salir

; texto_a_numero: ESI = texto; EAX = el numero, CF = 1 si no era un numero
texto_a_numero:
        push    ecx
        push    esi
        xor     eax, eax
        cmp     byte [esi], 0
        je      .error
.otro:
        movzx   ecx, byte [esi]
        test    ecx, ecx
        jz      .bien
        sub     ecx, '0'
        cmp     ecx, 9
        ja      .error
        imul    eax, eax, 10
        add     eax, ecx
        inc     esi
        jmp     .otro
.bien:
        clc
        jmp     .salir
.error:
        stc
.salir:
        pop     esi
        pop     ecx
        ret

segment readable writeable
renglon    rb 32
t_importe  db 'Importe (0 para cerrar): ', 0
t_cantidad db 'Importes cargados: ', 0
t_total    db 'Total de la caja: ', 0

include 'grimorio/linux32.inc'
```

#### Al superarla
La caja del Gremio suena con un tintineo de luz. —Ciento veinte, treinta y cinco y ochenta —dice Sinapsis—. El `hola` no entró en la cuenta.

En la salida, las preguntas quedan todas en un renglón porque lo que se escribe no aparece: llega por la entrada, sin eco. En tu compu, con el teclado, cada respuesta se ve en su lugar.

#### Imagen
- Una caja registradora de vidrio del Gremio con monedas de luz cayendo en su cajón; una ficha rara rebota afuera.
- Nova de Cobre carga los importes; Sinapsis lleva la cuenta en un pergamino.

### Micro-misión R01-N12-P8 · El signo, en Windows

```meta
lugar: El grimorio abierto
personajes: Nova, Gheco
carta: números con signo | si el texto empieza con '-': saltearlo y, al final, neg eax · en Windows, el mismo código
recompensa: xp 20, oro 20
```

#### Escena
—En la orilla de Windows quieren el triple de una deuda —dice Gheco—. Las deudas llevan un menos adelante.

#### Gheco sugiere
Antes de convertir, la rutina mira el primer carácter: si es **`'-'`**, anota que es negativo (EBX = 1) y lo saltea. Al final, si era negativo, **`neg eax`** le cambia el signo. Para mostrarlo con su menos, va `imprimir_dec_signo`. En Windows, `leer_linea` del grimorio ya saca el Enter y el 13.

#### Desafío
Completá el carácter que se compara para que, con `-40`, el programa diga `El triple es -120`.

#### Pasos
1. Buscá `cmp     byte [esi], ___`.
2. Cambiá `___` por `'-'`.
3. Tocá **Ejecutar** (la entrada es `-40`).

#### Código inicial
```asm
format PE console 4.0
entry inicio
include 'win32a.inc'

section '.text' code readable executable
inicio:
        mov     esi, t_pregunta
        call    imprimir_cadena
        mov     edi, renglon
        mov     ecx, 32
        call    leer_linea
        mov     esi, renglon
        call    texto_a_numero
        imul    eax, eax, 3             ; el triple
        mov     esi, t_triple
        call    imprimir_cadena
        call    imprimir_dec_signo
        call    nueva_linea
        mov     ebx, 0
        call    salir

; texto_a_numero: ESI = texto, con o sin '-' adelante; EAX = el numero
texto_a_numero:
        push    ebx
        push    ecx
        push    esi
        xor     eax, eax
        xor     ebx, ebx                ; EBX = 1 si es negativo
        cmp     byte [esi], ___
        jne     .otro
        inc     ebx
        inc     esi                     ; saltear el signo
.otro:
        movzx   ecx, byte [esi]
        test    ecx, ecx
        jz      .fin
        sub     ecx, '0'
        imul    eax, eax, 10
        add     eax, ecx
        inc     esi
        jmp     .otro
.fin:
        test    ebx, ebx
        jz      .salir
        neg     eax                     ; era negativo
.salir:
        pop     esi
        pop     ecx
        pop     ebx
        ret

section '.data' data readable writeable
renglon     rb 32
t_pregunta  db 'Un numero: ', 0
t_triple    db 'El triple es ', 0

include 'grimorio/win32.inc'
```

#### Entrada
```
-40
```

#### Salida esperada
```
Un numero: El triple es -120
```

#### Solución
```asm
format PE console 4.0
entry inicio
include 'win32a.inc'

section '.text' code readable executable
inicio:
        mov     esi, t_pregunta
        call    imprimir_cadena
        mov     edi, renglon
        mov     ecx, 32
        call    leer_linea
        mov     esi, renglon
        call    texto_a_numero
        imul    eax, eax, 3             ; el triple
        mov     esi, t_triple
        call    imprimir_cadena
        call    imprimir_dec_signo
        call    nueva_linea
        mov     ebx, 0
        call    salir

; texto_a_numero: ESI = texto, con o sin '-' adelante; EAX = el numero
texto_a_numero:
        push    ebx
        push    ecx
        push    esi
        xor     eax, eax
        xor     ebx, ebx                ; EBX = 1 si es negativo
        cmp     byte [esi], '-'
        jne     .otro
        inc     ebx
        inc     esi                     ; saltear el signo
.otro:
        movzx   ecx, byte [esi]
        test    ecx, ecx
        jz      .fin
        sub     ecx, '0'
        imul    eax, eax, 10
        add     eax, ecx
        inc     esi
        jmp     .otro
.fin:
        test    ebx, ebx
        jz      .salir
        neg     eax                     ; era negativo
.salir:
        pop     esi
        pop     ecx
        pop     ebx
        ret

section '.data' data readable writeable
renglon     rb 32
t_pregunta  db 'Un numero: ', 0
t_triple    db 'El triple es ', 0

include 'grimorio/win32.inc'
```

#### Al superarla
—Menos ciento veinte —dice Gheco—. La deuda se triplicó, y el signo llegó entero.

Ahora conocés todo lo que hay dentro del grimorio. A partir de acá, cada vez que lo uses, sabés qué hace.

#### Imagen
- Un grimorio de cobre abierto del todo, con sus páginas iluminadas mostrando engranajes de luz por dentro.
- Gheco sentado sobre una página; Nova de Cobre lee con atención en la orilla de Windows.


## R01-N13 · Jefe: el Troll de la Pila Torcida

```meta
tipo: jefe
criatura: troll
padre: R01-N12
precio: 0
insignia: Sello del Troll de la Pila Torcida
insignia_descripcion: Venciste al Troll de la Pila Torcida: cada push con su pop, cada convención respetada, ningún bucle sin salida y ninguna flecha dada vuelta.
usa: maq.pila, maq.convenciones, prog.funciones, prog.recursion, prog.bucles, prog.cadenas, prog.entrada
temas: cal.depuracion
```

### Crónica

En lo alto de la torre de las llamadas, un troll enorme se sentó encima de la pila y la torció. Es el **Troll de la Pila Torcida**: nació de cada `push` sin su `pop`, de cada rutina que limpió dos veces, de cada recursión que no supo cuándo parar.

—Con él no alcanza con leer el mensaje de fasm —dice Sinapsis—. Sus programas ensamblan perfecto. Se caen después, o no terminan nunca. Vas a tener que seguirlos piso por piso.

### Objetivos

Juntar todo el bloque: encontrar y arreglar los errores de la pila (un `push` sin su `pop`, un registro que
la rutina pisó, una recursión sin caso base, una limpieza de más), la bandera de dirección olvidada, y
escribir un programa completo que lee del teclado, valida, llama a sus rutinas y responde.

### Antes de empezar

- Todo el bloque: decisiones y bucles, cadenas, la pila, las convenciones y los números con el teclado.

### Explicación

#### Cómo se vence a un troll
Un troll no da error al ensamblar: el programa **se cae al volver de una rutina** (*Segmentation fault* en
Linux, *access violation* en Windows) o **no termina nunca**. Para encontrarlo:
1. **Paso a paso**, y mirá **ESP** y la pila en el tablero.
2. Antes de cada `ret`, preguntate: **¿en el tope está la dirección de vuelta?** Contá los `push` y los
   `pop` de la rutina: tienen que ser la misma cantidad.
3. Después de cada `call`, preguntate: **¿quién limpia?** Si la rutina termina con `ret N`, nadie más.
4. Si no termina, mirá el **contador** del bucle: ¿alguien lo pisa adentro? Y si es recursiva: ¿tiene
   **caso base**?

#### La lista de control de una rutina
- ¿Arma su marco (`push ebp` / `mov ebp, esp`) y lo desarma antes de volver?
- ¿Cada `push` tiene su `pop`, en el orden contrario?
- ¿Guarda `EBX`, `ESI`, `EDI` y `EBP` si los usa?
- ¿Termina con el `ret` que pide su convención (`ret` en cdecl, `ret N` en stdcall)?
- Si usa `std`, ¿vuelve a `cld` enseguida?
- Si llama a otras rutinas, ¿guarda antes lo que tenga en `EAX`, `ECX` o `EDX` y le importe?

### Código de ejemplo

```asm
; La puerta del troll: lee un numero, lo valida y suma de 1 a N con una rutina stdcall.
format ELF executable 3
entry inicio
include 'macro/proc32.inc'

segment readable executable
inicio:
        mov     esi, t_pregunta
        call    imprimir_cadena
        mov     edi, renglon
        mov     ecx, 32
        call    leer_linea
        stdcall texto_a_numero, renglon ; EAX = el numero, CF = 1 si no era
        jc      no_es_numero
        mov     ebx, eax                ; EBX = n
        stdcall sumar_hasta, eax        ; stdcall: la rutina limpia
        mov     edi, eax                ; EDI = la suma
        mov     esi, t_suma
        call    imprimir_cadena
        mov     eax, ebx
        call    imprimir_dec
        mov     esi, t_es
        call    imprimir_cadena
        mov     eax, edi
        call    imprimir_dec
        call    nueva_linea
        mov     ebx, 0
        call    salir
no_es_numero:
        mov     esi, t_no
        call    imprimir_cadena
        mov     ebx, 1
        call    salir

; sumar_hasta(n): EAX = 1 + 2 + ... + n (con n = 0 da 0)
proc sumar_hasta n
        mov     ecx, [n]
        xor     eax, eax
        jecxz   .listo                  ; con n = 0, ni una vuelta
.vuelta:
        add     eax, ecx
        loop    .vuelta
.listo:
        ret
endp

; texto_a_numero(texto): EAX = el numero; CF = 1 si no era un numero
proc texto_a_numero uses esi, texto
        mov     esi, [texto]
        xor     eax, eax
        cmp     byte [esi], 0
        je      .error
.otro:
        movzx   ecx, byte [esi]
        test    ecx, ecx
        jz      .bien
        sub     ecx, '0'
        cmp     ecx, 9
        ja      .error
        imul    eax, eax, 10
        add     eax, ecx
        inc     esi
        jmp     .otro
.bien:
        clc
        ret
.error:
        stc
        ret
endp

segment readable writeable
renglon     rb 32
t_pregunta  db 'Hasta que numero? ', 0
t_suma      db 'La suma de 1 a ', 0
t_es        db ' es ', 0
t_no        db 'Eso no es un numero.', 10, 0

include 'grimorio/linux32.inc'
```

### Entrada de ejemplo

```
100
```

### Salida esperada

```
Hasta que numero? La suma de 1 a 100 es 5050
```

### ¿Para qué sirve?

Los errores de la pila son de los más difíciles de encontrar en cualquier programa de bajo nivel, porque el
problema aparece lejos de donde está la causa: la rutina que apiló de más se cae recién al volver. Saber
seguir la pila en el depurador es lo que separa a quien adivina de quien encuentra. Y es lo mismo en C: un
*stack overflow* o un *stack smashing detected* son trolls.

### Errores habituales

Los del bloque entero: el troll del `push` sin `pop`, de la limpieza doble y de la recursión sin fin; el ogro
del registro pisado, del `ja` por `jg` y de la división sin preguntar; y el troll de la flecha dada vuelta.

### Prueba del sello

- Una rutina se cae justo en el `ret`. ¿Qué es lo primero que revisás?
- ¿Cómo sabés si después de un `call` tenés que limpiar la pila?
- Un bucle con `loop` no termina nunca y adentro hay un `call`. ¿Qué sospechás?
- ¿Qué tiene que tener toda rutina recursiva?

### Referencias

- [`push`](https://www.felixcloutier.com/x86/push) · qué pasa con ESP · referencia de órdenes x86, en inglés
- [Manual de GDB](https://sourceware.org/gdb/current/onlinedocs/gdb.html/) · el depurador de Linux, en inglés

### Micro-misión R01-N13-P1 · El piso de más

```meta
lugar: La cima de la torre
personajes: Nova, Sinapsis
criatura: troll
carta: cada push con su pop | push ebp · push esi … pop esi · pop ebp · ret · en el orden contrario
recompensa: xp 20, oro 20
```

#### Escena
El troll apoya una pata en la torre y una rutina que sumaba una tabla se cae al volver. —Contá los pisos —gruñe—, si te animás.

#### Gheco sugiere
La rutina apila **dos** cosas: `push ebp` y `push esi`. Pero al final saca **una sola**: `pop ebp`. Ese `pop` se lleva el ESI guardado (no el EBP), y el `ret` encuentra en el tope el EBP viejo en vez de la dirección de vuelta. Antes de `pop ebp` falta **`pop esi`**: se saca en el orden contrario al que se puso.

#### Desafío
Agregá el `pop` que falta para que `sumar_tabla` vuelva bien con `EAX = 60`.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. En `sumar_tabla`, arriba de `pop     ebp`, agregá `pop esi`.
3. Tocá **Ejecutar**: EAX = 60.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        push    CANTIDAD
        push    tabla
        call    sumar_tabla             ; cdecl
        add     esp, 8

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

; sumar_tabla(tabla, cantidad): EAX = la suma
sumar_tabla:
        push    ebp
        mov     ebp, esp
        push    esi                     ; ESI no es mio: guardarlo
        mov     esi, [ebp + 8]          ; la tabla
        mov     ecx, [ebp + 12]         ; la cantidad
        xor     eax, eax
.vuelta:
        add     eax, [esi]
        add     esi, 4
        loop    .vuelta
        pop     ebp
        ret

segment readable writeable
tabla       dd 10, 20, 30
CANTIDAD    = ($ - tabla) / 4
```

#### Estado esperado
```
EAX = 60
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        push    CANTIDAD
        push    tabla
        call    sumar_tabla             ; cdecl
        add     esp, 8

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

; sumar_tabla(tabla, cantidad): EAX = la suma
sumar_tabla:
        push    ebp
        mov     ebp, esp
        push    esi                     ; ESI no es mio: guardarlo
        mov     esi, [ebp + 8]          ; la tabla
        mov     ecx, [ebp + 12]         ; la cantidad
        xor     eax, eax
.vuelta:
        add     eax, [esi]
        add     esi, 4
        loop    .vuelta
        pop     esi
        pop     ebp
        ret

segment readable writeable
tabla       dd 10, 20, 30
CANTIDAD    = ($ - tabla) / 4
```

#### Al superarla
El troll pierde el equilibrio y la torre se endereza un poco. —Dos que entran, dos que salen —dice Sinapsis—. Al revés de como entraron.

#### Imagen
- Un troll de piedra enorme sentado sobre una torre de cristal torcida, que se tambalea cuando un piso vuelve a su lugar.
- Nova de Cobre empuja un disco de luz hacia la torre; Sinapsis vigila desde el aire.

### Micro-misión R01-N13-P2 · El contador robado

```meta
lugar: La cima de la torre
personajes: Nova, Gheco
criatura: troll
carta: ECX y las llamadas | la rutina puede pisar ECX · si tu loop lo usa: push ecx antes del call, pop ecx después
recompensa: xp 20, oro 20
```

#### Escena
El troll mete la mano en un bucle y le cambia el contador en cada vuelta. El bucle gira y gira, y no termina nunca.

#### Gheco sugiere
El bucle cuenta con **ECX** y `loop`, y adentro llama a `doble`. Pero `doble` usa ECX para su cuenta, y la convención **se lo permite**: ECX es de los que una rutina puede pisar. Cada vez que vuelve, ECX vale 2, y `loop` nunca llega a 0. El que tiene que cuidar su ECX es **quien llama**: `push ecx` antes del `call` y `pop ecx` después.

#### Desafío
Protegé el contador para que el bucle sume los dobles de 3, 2 y 1: `EBX = 12`.

#### Pasos
1. Tocá **Ejecutar**: Nova avisa que se quedó dando vueltas.
2. Arriba de `call    doble`, agregá `push ecx`; abajo, `pop ecx`.
3. Tocá **Ejecutar**: EBX = 12.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        xor     ebx, ebx                ; la suma
        mov     ecx, 3                  ; el contador
vuelta:
        mov     eax, ecx
        call    doble                   ; EAX = EAX * 2
        add     ebx, eax
        loop    vuelta

fin:
        mov     eax, 1
        int     0x80

; doble: EAX = EAX * 2 (pisa ECX, como le permite la convencion)
doble:
        mov     ecx, 2
        imul    eax, ecx
        ret
```

#### Estado esperado
```
EBX = 12
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        xor     ebx, ebx                ; la suma
        mov     ecx, 3                  ; el contador
vuelta:
        mov     eax, ecx
        push    ecx                     ; mi contador: guardarlo
        call    doble                   ; EAX = EAX * 2
        pop     ecx
        add     ebx, eax
        loop    vuelta

fin:
        mov     eax, 1
        int     0x80

; doble: EAX = EAX * 2 (pisa ECX, como le permite la convencion)
doble:
        mov     ecx, 2
        imul    eax, ecx
        ret
```

#### Al superarla
—Seis, cuatro y dos —cuenta Gheco—. Doce. El contador volvió a ser mío.

—La rutina no hizo nada malo —dice Sinapsis—. El que tenía que cuidar su ECX eras vos.

#### Imagen
- Un bucle de luz con forma de rueda que por fin se detiene; la mano de piedra del troll se retira.
- Gheco abraza un contador de luz como si fuera un tesoro; Nova de Cobre sonríe.

### Micro-misión R01-N13-P3 · La escalera sin fin

```meta
lugar: La cima de la torre
personajes: Nova, Sinapsis
criatura: troll
carta: caso base | toda recursión necesita una salida: si n = 0, devolver 0 sin volver a llamarse
recompensa: xp 20, oro 20
```

#### Escena
El troll le saca el último escalón a una escalera recursiva. Las llamadas bajan y bajan, y la torre se queda sin pisos.

#### Gheco sugiere
`suma(n) = n + suma(n − 1)`, pero la rutina **no tiene caso base**: con n = 0 se sigue llamando con −1, −2… hasta que se come la pila entera. Al empezar, después de leer `n`, va la salida: **`test eax, eax`** y **`jz .listo`**: si n es 0, devuelve 0 (EAX ya vale 0) sin llamarse otra vez.

#### Desafío
Agregá el caso base para que `suma(10)` deje `EAX = 55`.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. Abajo de `mov     eax, [ebp + 8]`, agregá `test eax, eax` y `jz .listo`.
3. Tocá **Ejecutar**: EAX = 55.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        push    10
        call    suma
        add     esp, 4

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

; suma(n): EAX = n + (n - 1) + ... + 1, recursiva
suma:
        push    ebp
        mov     ebp, esp
        mov     eax, [ebp + 8]          ; n
        dec     eax
        push    eax
        call    suma                    ; EAX = suma(n - 1)
        add     esp, 4
        add     eax, [ebp + 8]          ; + n
.listo:
        pop     ebp
        ret
```

#### Estado esperado
```
EAX = 55
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        push    10
        call    suma
        add     esp, 4

fin:
        mov     ebx, 0
        mov     eax, 1
        int     0x80

; suma(n): EAX = n + (n - 1) + ... + 1, recursiva
suma:
        push    ebp
        mov     ebp, esp
        mov     eax, [ebp + 8]          ; n
        test    eax, eax
        jz      .listo                  ; caso base: suma(0) = 0
        dec     eax
        push    eax
        call    suma                    ; EAX = suma(n - 1)
        add     esp, 4
        add     eax, [ebp + 8]          ; + n
.listo:
        pop     ebp
        ret
```

#### Al superarla
La escalera vuelve a tener su primer escalón. —Cincuenta y cinco —dice Nova—, y once pisos, ni uno más.

#### Imagen
- Una escalera de luz en espiral que baja hacia la oscuridad; en el fondo aparece, por fin, un escalón firme y brillante.
- Nova de Cobre coloca el escalón; Sinapsis ilumina el fondo.

### Micro-misión R01-N13-P4 · La flecha del troll

```meta
lugar: La cima de la torre
personajes: Nova, Gheco
criatura: troll
carta: DF olvidada | después de std (buscar hacia atrás), cld · si no, el próximo rep movsb copia para atrás
recompensa: xp 20, oro 20
```

#### Escena
El troll gira la flecha de la torre y se va silbando. Nova busca la última palabra de una frase, la copia… y la copia sale vacía.

#### Gheco sugiere
La búsqueda hacia atrás usa `std` y nadie vuelve a poner **`cld`**. Entonces el `rep movsb` que viene después también copia **hacia atrás**: arranca bien, en la `S`, pero después retrocede por encima de lo que hay antes. Después de `repne scasb` va `cld`.

#### Desafío
Agregá el `cld` para que la copia muestre `Silicio`.

#### Pasos
1. Tocá **Ejecutar** y mirá qué sale.
2. Abajo de `repne   scasb`, agregá `cld`.
3. Tocá **Ejecutar**: `Silicio`.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        lea     edi, [frase + LARGO - 1] ; la ultima letra
        mov     al, ' '
        mov     ecx, LARGO
        std                             ; hacia atras
        repne   scasb                   ; buscar el ultimo espacio
        lea     esi, [edi + 2]          ; la ultima palabra
        mov     edi, copia
        mov     ecx, 8                  ; 7 letras + el 0
        rep     movsb
        mov     esi, copia
        call    imprimir_cadena
        call    nueva_linea
        mov     ebx, 0
        call    salir

segment readable writeable
frase   db 'Constelacion de Silicio', 0
LARGO   = $ - frase - 1
copia   rb 16

include 'grimorio/linux32.inc'
```

#### Salida esperada
```
Silicio
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        lea     edi, [frase + LARGO - 1] ; la ultima letra
        mov     al, ' '
        mov     ecx, LARGO
        std                             ; hacia atras
        repne   scasb                   ; buscar el ultimo espacio
        cld                             ; ¡y volver hacia adelante!
        lea     esi, [edi + 2]          ; la ultima palabra
        mov     edi, copia
        mov     ecx, 8                  ; 7 letras + el 0
        rep     movsb
        mov     esi, copia
        call    imprimir_cadena
        call    nueva_linea
        mov     ebx, 0
        call    salir

segment readable writeable
frase   db 'Constelacion de Silicio', 0
LARGO   = $ - frase - 1
copia   rb 16

include 'grimorio/linux32.inc'
```

#### Al superarla
—Una flecha dada vuelta —dice Gheco— y la copia se fue para el otro lado.

La flecha de la torre vuelve a apuntar hacia adelante, y al troll le queda una sola trampa.

#### Imagen
- Una gran flecha de luz en la cima de la torre, girando de vuelta hacia adelante; una palabra brillante se copia en un rollo.
- Gheco agarrado a la punta de la flecha; Nova de Cobre la empuja.

### Micro-misión R01-N13-P5 · El corazón del troll

```meta
lugar: La cima de la torre
personajes: Nova, Sinapsis, Gheco
criatura: dragon
carta: un programa completo | leer · validar (CF) · stdcall a una rutina que limpia sola · responder · y nadie limpia dos veces
recompensa: xp 30, oro 30, monedas 0
item: Nivel del Troll
```

#### Escena
En la cima, el troll guarda su corazón: una puerta que pregunta **«¿Hasta qué número?»** y solo se abre si alguien le contesta con la suma de 1 hasta ese número. El programa de Nova lee, valida, suma… y se cae justo al final.

#### Gheco sugiere
`responder` llama a `sumar_hasta` con la macro **`stdcall`**: `sumar_hasta` es un `proc` stdcall, así que **ya limpia** su dato con `ret 4`. Pero después del `stdcall` hay un **`add esp, 4`** de más: ESP sube un piso, el `pop ebx` del final se lleva el EBP guardado, el `pop ebp` se lleva la dirección de vuelta, y el `ret 4` de `responder` salta a cualquier lado. Es el último truco del troll: limpiar dos veces.

#### Desafío
Sacá la limpieza de más para que, con `100`, la puerta responda `La suma de 1 a 100 es 5050`.

#### Pasos
1. Tocá **Ejecutar** (la entrada es `100`) y leé el error.
2. En `responder`, borrá la línea `add     esp, 4` que está abajo de `stdcall sumar_hasta, dword [ebp + 8]`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
format ELF executable 3
entry inicio
include 'macro/proc32.inc'

segment readable executable
inicio:
        mov     esi, t_pregunta
        call    imprimir_cadena
        mov     edi, renglon
        mov     ecx, 32
        call    leer_linea
        stdcall texto_a_numero, renglon ; EAX = el numero, CF = 1 si no era
        jc      no_es_numero
        stdcall responder, eax
        mov     ebx, 0
        call    salir
no_es_numero:
        mov     esi, t_no
        call    imprimir_cadena
        mov     ebx, 1
        call    salir

; responder(n): muestra "La suma de 1 a n es ..." (stdcall, escrita a mano)
responder:
        push    ebp
        mov     ebp, esp
        push    ebx                     ; EBX no es mio: guardarlo
        stdcall sumar_hasta, dword [ebp + 8] ; stdcall: la rutina limpia
        add     esp, 4
        mov     ebx, eax                ; la suma
        mov     esi, t_suma
        call    imprimir_cadena
        mov     eax, [ebp + 8]          ; n
        call    imprimir_dec
        mov     esi, t_es
        call    imprimir_cadena
        mov     eax, ebx
        call    imprimir_dec
        call    nueva_linea
        pop     ebx
        pop     ebp
        ret     4                       ; stdcall: limpia su dato

; sumar_hasta(n): EAX = 1 + 2 + ... + n
proc sumar_hasta n
        mov     ecx, [n]
        xor     eax, eax
        jecxz   .listo
.vuelta:
        add     eax, ecx
        loop    .vuelta
.listo:
        ret
endp

; texto_a_numero(texto): EAX = el numero; CF = 1 si no era un numero
proc texto_a_numero uses esi, texto
        mov     esi, [texto]
        xor     eax, eax
        cmp     byte [esi], 0
        je      .error
.otro:
        movzx   ecx, byte [esi]
        test    ecx, ecx
        jz      .bien
        sub     ecx, '0'
        cmp     ecx, 9
        ja      .error
        imul    eax, eax, 10
        add     eax, ecx
        inc     esi
        jmp     .otro
.bien:
        clc
        ret
.error:
        stc
        ret
endp

segment readable writeable
renglon     rb 32
t_pregunta  db 'Hasta que numero? ', 0
t_suma      db 'La suma de 1 a ', 0
t_es        db ' es ', 0
t_no        db 'Eso no es un numero.', 10, 0

include 'grimorio/linux32.inc'
```

#### Entrada
```
100
```

#### Salida esperada
```
Hasta que numero? La suma de 1 a 100 es 5050
```

#### Solución
```asm
format ELF executable 3
entry inicio
include 'macro/proc32.inc'

segment readable executable
inicio:
        mov     esi, t_pregunta
        call    imprimir_cadena
        mov     edi, renglon
        mov     ecx, 32
        call    leer_linea
        stdcall texto_a_numero, renglon ; EAX = el numero, CF = 1 si no era
        jc      no_es_numero
        stdcall responder, eax
        mov     ebx, 0
        call    salir
no_es_numero:
        mov     esi, t_no
        call    imprimir_cadena
        mov     ebx, 1
        call    salir

; responder(n): muestra "La suma de 1 a n es ..." (stdcall, escrita a mano)
responder:
        push    ebp
        mov     ebp, esp
        push    ebx                     ; EBX no es mio: guardarlo
        stdcall sumar_hasta, dword [ebp + 8] ; stdcall: la rutina limpia
        mov     ebx, eax                ; la suma
        mov     esi, t_suma
        call    imprimir_cadena
        mov     eax, [ebp + 8]          ; n
        call    imprimir_dec
        mov     esi, t_es
        call    imprimir_cadena
        mov     eax, ebx
        call    imprimir_dec
        call    nueva_linea
        pop     ebx
        pop     ebp
        ret     4                       ; stdcall: limpia su dato

; sumar_hasta(n): EAX = 1 + 2 + ... + n
proc sumar_hasta n
        mov     ecx, [n]
        xor     eax, eax
        jecxz   .listo
.vuelta:
        add     eax, ecx
        loop    .vuelta
.listo:
        ret
endp

; texto_a_numero(texto): EAX = el numero; CF = 1 si no era un numero
proc texto_a_numero uses esi, texto
        mov     esi, [texto]
        xor     eax, eax
        cmp     byte [esi], 0
        je      .error
.otro:
        movzx   ecx, byte [esi]
        test    ecx, ecx
        jz      .bien
        sub     ecx, '0'
        cmp     ecx, 9
        ja      .error
        imul    eax, eax, 10
        add     eax, ecx
        inc     esi
        jmp     .otro
.bien:
        clc
        ret
.error:
        stc
        ret
endp

segment readable writeable
renglon     rb 32
t_pregunta  db 'Hasta que numero? ', 0
t_suma      db 'La suma de 1 a ', 0
t_es        db ' es ', 0
t_no        db 'Eso no es un numero.', 10, 0

include 'grimorio/linux32.inc'
```

#### Al superarla
La puerta se abre con un estallido de luz, y el troll, sin pila que torcer, se desarma en piedritas que ruedan por la torre.

—Cada piso en su lugar —dice Sinapsis—. Leíste, validaste, llamaste y volviste. Esto ya es programar en serio.

—Y ni una limpieza de más —agrega Gheco.

Nova se gana el **Sello del Troll de la Pila Torcida**.

#### Imagen
- La cima de la torre de cristal, otra vez derecha, con una puerta de luz abierta de par en par; el troll se deshace en piedritas brillantes.
- Nova de Cobre con el guantelete en alto; Sinapsis y Gheco celebran a su lado.

## R01-N14 · Macros y plataforma: un fuente, dos sistemas

```meta
tipo: tema
criatura: slime
padre: R01-N13
precio: 0
temas: prog.modulos
usa: prog.funciones, prog.bucles, prog.condicionales, maq.pila, maq.convenciones, prog.salida
```

### Crónica

Hasta ahora Nova escribía cada hechizo dos veces: uno para la orilla de Linux y otro para la de Windows. Le duelen los dedos de cobre.

—Es mucho trabajo y te vas a equivocar —dice Sinapsis—. Escribí el hechizo **una** vez, y armá dos traductores chiquitos: uno por reino. Eso es una **capa de plataforma**.

### Objetivos

Escribir tus propias **macros** (`macro`, `local`, `repeat` e `if`), saber cuándo conviene una macro y cuándo
una rutina, y usar una **capa de plataforma**: dos archivos chicos, uno por sistema, que permiten escribir el
programa **una sola vez** y ensamblarlo para Linux o para Windows.

### Antes de empezar

- Las rutinas, la pila y qué registros hay que cuidar (los nodos de la pila y de las convenciones).
- Las macros que ya usaste sin escribirlas: `invoke`, `proc`, `stdcall` y `ccall`.
- El grimorio de Nova (`imprimir_cadena`, `imprimir_dec`…).

### Explicación

#### Requisitos: fasm2 en tu compu
Acá en el tablero no hay que instalar nada. Pero si practicás en tu compu, **desde este nodo hace falta fasm2**: las macros que vamos a escribir **no andan en fasm 1.73**, que es el que instalaste en la Clase 0. Los dos pueden convivir.

El `.zip` del botón **Para la compu** ya trae fasm2 adentro. Para instalarlo vos:

En <https://flatassembler.net/download.php>, buscá **flat assembler 2** y bajá `fasm2.zip` (el mismo archivo sirve para los dos sistemas).

**En Windows:**
1. Descomprimilo en `C:\fasm2`. Adentro tiene que quedar `C:\fasm2\fasm2.cmd` y la carpeta `C:\fasm2\include`.
2. Sumalo al PATH, en una consola: `setx PATH "%PATH%;C:\fasm2"`. Cerrala y abrí otra.
3. **Para comprobar que quedó:** escribí `fasm2` y Enter. Tiene que aparecer `flat assembler  version g…` (la **g** es la del motor nuevo).

**En Linux:**
```bash
mkdir -p ~/fasm2 && unzip fasm2.zip -d ~/fasm2
chmod +x ~/fasm2/fasm2 ~/fasm2/fasmg.x64
sudo ln -s ~/fasm2/fasm2 /usr/local/bin/fasm2
fasm2          # para comprobar que quedó: flat assembler  version g…
```
(`ln -s` crea un **enlace**: un acceso directo, para poder escribir `fasm2` desde cualquier carpeta.)

Se usa igual que fasm: `fasm2 programa.asm programa` en Linux y `fasm2 programa.asm programa.exe` en Windows.

#### Del 8086 a acá
| | En el 8086 (emu8086, MASM) | fasm 1.73 | **fasm2** (el del tablero) |
|---|---|---|---|
| Definir una macro | `nombre MACRO a, b` … `ENDM` | `macro nombre a, b { … }` | `macro nombre a, b` … `end macro` |
| Etiquetas propias | `LOCAL x` | `local x` | `local x` |
| Repetir al ensamblar | `REPT n` … `ENDM` | `repeat n` … `end repeat` | `repeat n, i:1` … `end repeat` |
| Elegir al ensamblar | `IF` … `ENDIF` | `if` … `end if` | `if` … `end if` |

Si copiás una macro de internet, fijate para cuál es: con llaves `{ }` es de fasm 1.73; con `end macro`, de fasm2.

#### Qué es una macro
Una **macro** es un **molde de texto** con nombre. Cada vez que la usás, fasm **copia** su contenido en ese lugar y cambia los parámetros por lo que le pasaste:
```asm
macro triplicar registro
        imul    registro, registro, 3
end macro

        triplicar eax           ; fasm escribe: imul eax, eax, 3
        triplicar ebx           ; fasm escribe: imul ebx, ebx, 3
```
No es una rutina: no hay `call` ni `ret`, y nada pasa por la pila. La CPU nunca se entera de que hubo una macro.

| | Macro | Rutina |
|---|---|---|
| Cómo se usa | se **copia** en cada uso | se **llama** con `call` |
| Tamaño | crece con cada uso | el código está una sola vez |
| Los datos | texto que fasm cambia **al ensamblar** | valores que llegan **al ejecutar** |
| Qué puede hacer de más | escribir datos, elegir órdenes, repetir | — |

Lo habitual es combinarlas: la macro arma lo que cambia en cada uso y llama a una rutina que hace el trabajo.

#### `local`: etiquetas propias en cada copia
Si la macro tiene una etiqueta adentro, la segunda vez que la usás fasm la encuentra **repetida** y protesta. Con **`local`**, cada copia recibe sus propias etiquetas. Así es `escribir`, la macro que más vas a usar:
```asm
macro escribir texto
        local cadena, despues
        jmp     despues                 ; saltar por encima del texto
cadena  db texto, 0                     ; el texto queda en medio del código
despues:
        push    esi                     ; cuidar ESI: quien la usa no sabe que se toca
        mov     esi, cadena
        call    imprimir_cadena
        pop     esi
end macro
```
Con eso, `escribir 'Hola'` muestra un texto sin declararlo en los datos.

#### Al ensamblar y al ejecutar
Hay dos momentos muy distintos:
1. **Al ensamblar**, trabaja **fasm**: copia las macros, hace las cuentas con constantes y escribe el ejecutable.
2. **Al ejecutar**, trabaja **la CPU**: recién ahí existen `EAX`, la pila y la memoria.

`repeat` e `if` son **directivas** (órdenes para fasm, no para la CPU):
```asm
cuadrados:
repeat 10, i:1          ; i va de 1 a 10
        dd i * i        ; fasm escribe 1, 4, 9, … 100
end repeat
```
La tabla ya está calculada **adentro del ejecutable**: la CPU no hace ninguna multiplicación.
```asm
if ES_WINDOWS
        escribir_linea 'Estoy en Windows'
else
        escribir_linea 'Estoy en Linux'
end if
```
Solo **una** de las dos ramas llega al ejecutable. No hay `cmp` ni saltos: la otra nunca existió.

Y dos formas de poner nombre a algo: `ES_WINDOWS = 1` es una **constante** (un número); `SISTEMA equ 'Linux'` es un **reemplazo de texto** (donde dice `SISTEMA`, fasm pone `'Linux'`).

#### La capa de plataforma
Todo lo que **cambia** entre los sistemas va en dos archivos chicos, y el programa usa solo lo que **no cambia**:

| | `plataforma/linux32.inc` | `plataforma/windows32.inc` |
|---|---|---|
| Formato | `format ELF executable 3` | `format PE console 4.0` |
| `SISTEMA` | `'Linux'` | `'Windows'` |
| `ES_LINUX` / `ES_WINDOWS` | 1 / 0 | 0 / 1 |
| `seccion_codigo` | `segment readable executable` | `section '.text' code readable executable` |
| `seccion_datos` | `segment readable writeable` | `section '.data' data readable writeable` |
| El grimorio | el de `int 0x80` | el de KERNEL32 |

Los dos traen además las mismas macros, que están en `comun.inc`:

| Macro | Qué hace |
|---|---|
| `escribir 'texto'` | muestra un texto |
| `escribir_linea 'texto'` | muestra un texto y baja de renglón |
| `mostrar_valor 'Vida: ', valor` | muestra el texto, el número (con su signo) y baja de renglón |
| `terminar codigo` | termina el programa con ese código de salida |

Un programa con plataforma queda así, y **cambiando la primera línea** es de Linux o de Windows:
```asm
include 'plataforma/linux32.inc'        ; o 'plataforma/windows32.inc'

seccion_codigo
inicio:
        escribir_linea 'Hola desde cualquier orilla'
        terminar 0
```
¿Por qué se puede incluir el grimorio **antes** del programa? Porque el programa empieza donde dice `entry inicio` (lo pone la plataforma), no en la primera línea.

Es lo mismo que hacen los programas grandes (los juegos, los navegadores): una capa delgada por sistema y todo lo demás compartido.

### Código de ejemplo

```asm
; Un fuente, dos sistemas. Cambia linux32 por windows32 en la primera linea y volve a ejecutar.
include 'plataforma/linux32.inc'

seccion_codigo
inicio:
        escribir_linea '== Un fuente, dos sistemas =='

        ; [1] SISTEMA lo define la plataforma: el mismo codigo dice cosas distintas
        escribir 'Este programa fue ensamblado para: '
        escribir SISTEMA
        call    nueva_linea

        ; [2] una tabla que calculo FASM al ensamblar (repeat), no la CPU al ejecutar
        escribir 'Cuadrados calculados por fasm al ensamblar:'
        xor     ebx, ebx
mostrar_cuadrados:
        escribir ' '
        mov     eax, [cuadrados + ebx*4]
        call    imprimir_dec
        inc     ebx
        cmp     ebx, 10
        jb      mostrar_cuadrados
        call    nueva_linea

        ; [3] una macro con datos: mostrar_valor 'texto', valor
        mov     ecx, 17
        mostrar_valor 'Ataque de Nova: ', 42
        mostrar_valor 'Escudo de Nova: ', ecx

        ; [4] if: elegir que se ensambla segun el sistema
if ES_WINDOWS
        escribir_linea 'En Windows el fin de renglon son dos bytes: 13 y 10.'
else
        escribir_linea 'En Linux el fin de renglon es un byte: 10.'
end if

        terminar 0

seccion_datos
cuadrados:
repeat 10, i:1                          ; i va de 1 a 10...
        dd i * i                        ; ...y fasm escribe 1, 4, 9, ... 100
end repeat
```

### Salida esperada

```
== Un fuente, dos sistemas ==
Este programa fue ensamblado para: Linux
Cuadrados calculados por fasm al ensamblar: 1 4 9 16 25 36 49 64 81 100
Ataque de Nova: 42
Escudo de Nova: 17
En Linux el fin de renglon es un byte: 10.
```

### ¿Para qué sirve?

- Las macros de fasm son el `#define` de C, pero más potentes: `repeat` e `if` se parecen a las plantillas y al `constexpr` de C++ (cuentas que hace el compilador).
- `#ifdef _WIN32 … #else … #endif` en C es exactamente el `if ES_WINDOWS` de la plataforma.
- En Python, `sys.platform` se pregunta **al ejecutar**; acá se decide **al ensamblar**, y el ejecutable de cada sistema ni siquiera contiene el código del otro.

### Errores habituales

**Slime: la macro sin `local`, usada dos veces:**
```
Error: definition of 'salto' in conflict with already defined symbol.
```
**Slime: una macro de fasm 1.73 (con llaves) en fasm2:**
```
Error: missing end directive.
```
**Ogro: confundir el `if` de fasm con una decisión del programa.** `if eax = 0` no pregunta cuánto vale `EAX`: cuando fasm ensambla, `EAX` todavía no existe. fasm2 lo frena:
```
Error: values not comparable.
```
Para decidir al ejecutar van `cmp` y un salto.

**Ogro: la macro que pisa registros.** Si la macro usa `EAX` por dentro sin guardarlo, rompe el código de quien la usa, que no ve esas órdenes porque están escondidas.

**Esqueleto: `file not found`.** En tu compu, los `include` se buscan **desde la carpeta del archivo que los incluye**: si movés el `.asm`, se pierde el camino.

### Prueba del sello

- ¿Qué diferencia hay entre una macro y una rutina? ¿Cuándo conviene cada una?
- ¿Para qué sirve `local` adentro de una macro?
- ¿Quién hace las cuentas de un `repeat`: fasm o la CPU?
- ¿Qué diferencia hay entre el `if` de fasm y un `cmp` con un salto?
- ¿Qué va en la capa de plataforma y qué va en el programa?

### Referencias

- [Manual de fasm](https://flatassembler.net/docs.php?article=manual) · las directivas y los formatos · la página oficial, en inglés
- [Los encabezados de Windows de fasm](https://flatassembler.net/docs.php?article=win32) · `import`, `proc`, `invoke` y las estructuras · la página oficial, en inglés

### Micro-misión R01-N14-P1 · El primer molde

```meta
lugar: El taller de los moldes
personajes: Nova, Sinapsis
carta: macro | macro nombre parámetro … end macro · fasm copia su contenido en cada uso · no hay call ni ret
recompensa: xp 15, oro 15
```

#### Escena
En un taller de la Constelación hay estantes llenos de moldes. Sinapsis baja uno vacío. —Se llena una vez —dice— y después se estampa todas las veces que quieras.

#### Gheco sugiere
Una **macro** es un molde de texto con nombre. Se escribe entre `macro` y `end macro`, y lo que va al lado del nombre es el **parámetro**: una palabra que fasm cambia por lo que le pases.

```asm
macro poner_cinco registro
        mov     registro, 5
end macro

        poner_cinco ecx         ; fasm escribe: mov ecx, 5
```
**`imul registro, registro, 3`** multiplica por 3 y deja el resultado en el mismo registro.

#### Desafío
Completá la macro `triplicar` para que multiplique por 3 el registro que le pasen: EAX = 21 y EBX = 30.

#### Pasos
1. Buscá la línea `imul    ___, ___, 3`, adentro de la macro.
2. Cambiá los dos `___` por `registro`, el nombre del parámetro.
3. Tocá **Ejecutar**: EAX = 21 y EBX = 30.
4. Con **Paso a paso** vas a ver que la CPU ejecuta dos `imul`: la macro se copió dos veces.

#### Código inicial
```asm
format ELF executable 3
entry inicio

; triplicar registro -> registro = registro * 3
macro triplicar registro
        imul    ___, ___, 3
end macro

segment readable executable
inicio:
        mov     eax, 7
        mov     ebx, 10
        triplicar eax
        triplicar ebx
fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Estado esperado
```
EAX = 21
EBX = 30
```

#### Solución
```asm
format ELF executable 3
entry inicio

; triplicar registro -> registro = registro * 3
macro triplicar registro
        imul    registro, registro, 3
end macro

segment readable executable
inicio:
        mov     eax, 7
        mov     ebx, 10
        triplicar eax
        triplicar ebx
fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Al superarla
—Un molde, dos estampas —dice Nova, mirando las dos luces.

—Y la CPU nunca vio el molde —dice Sinapsis—. Solo vio las estampas.

#### Imagen
- Un taller luminoso con estantes llenos de moldes de cobre; uno estampa dos placas de luz iguales, una con 21 y otra con 30.
- Nova de Cobre presiona el molde con el guantelete; Sinapsis flota a su lado.

### Micro-misión R01-N14-P2 · El molde del cambalache

```meta
lugar: El taller de los moldes
personajes: Nova, Gheco
carta: macro con dos parámetros | macro intercambiar a, b · push a · mov a, b · pop b · la pila guarda el valor viejo
recompensa: xp 20, oro 20
```

#### Escena
Dos cajas llegaron con las etiquetas cambiadas. Nova podría arreglarlas a mano, pero mañana van a llegar cien más.

#### Gheco sugiere
Una macro puede tener **varios parámetros**, separados por comas. Esta intercambia dos registros usando la pila como mesa de apoyo:
1. `push a` guarda el valor de `a` en la pila;
2. `mov a, b` copia `b` en `a`;
3. `pop b` saca de la pila el valor **viejo** de `a` y lo deja en `b`.

(`xchg` hace lo mismo en una orden; acá practicamos el molde.)

#### Desafío
Completá la última orden de `intercambiar` para que EAX quede en 25 y EBX en 10.

#### Pasos
1. Buscá `pop     ___`, adentro de la macro.
2. Cambiá `___` por `b`.
3. Tocá **Ejecutar**: EAX = 25 y EBX = 10.

#### Código inicial
```asm
format ELF executable 3
entry inicio

; intercambiar a, b -> cada uno queda con el valor del otro
macro intercambiar a, b
        push    a                       ; guardar a
        mov     a, b                    ; a = b
        pop     ___                       ; b = el a de antes
end macro

segment readable executable
inicio:
        mov     eax, 10
        mov     ebx, 25
        intercambiar eax, ebx
fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Estado esperado
```
EAX = 25
EBX = 10
```

#### Solución
```asm
format ELF executable 3
entry inicio

; intercambiar a, b -> cada uno queda con el valor del otro
macro intercambiar a, b
        push    a                       ; guardar a
        mov     a, b                    ; a = b
        pop     b                       ; b = el a de antes
end macro

segment readable executable
inicio:
        mov     eax, 10
        mov     ebx, 25
        intercambiar eax, ebx
fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Al superarla
—Tres órdenes adentro, un solo nombre afuera —dice Gheco—. En C++ se llama `std::swap`, y es casi igual de corta.

#### Imagen
- Dos cajas de luz con los números 10 y 25 que cruzan de lugar por encima de una bandeja.
- Nova de Cobre sostiene el molde; Gheco acomoda las etiquetas.

### Micro-misión R01-N14-P3 · La etiqueta repetida

```meta
lugar: El taller de los moldes
personajes: Nova, Sinapsis
criatura: slime
carta: local | etiquetas propias en cada copia de la macro · sin local, el segundo uso da «in conflict with already defined symbol»
recompensa: xp 20, oro 20
```

#### Escena
El molde anduvo perfecto la primera vez. La segunda, una baba verde salió del estante: había dos placas con **el mismo nombre**.

#### Gheco sugiere
Esta macro convierte un número negativo en positivo. Con **`jns`** (*jump if not sign*: salta si no es negativo) saltea el cambio de signo cuando no hace falta, y para eso tiene una etiqueta adentro: `listo`. Como fasm **copia** todo, el segundo uso define `listo` **otra vez**, y dos etiquetas no pueden llamarse igual.

La solución es **`local listo`**, en el primer renglón de la macro: le pide a fasm que cada copia tenga su propia `listo`.

#### Desafío
Agregá la línea `local listo` en la macro para que se pueda usar dos veces: EAX = 8 y EBX = 15.

#### Pasos
1. Tocá **Ejecutar** y leé el error: `listo` ya está definido.
2. Debajo de `macro positivo registro`, agregá una línea con `local listo`.
3. Tocá **Ejecutar**: EAX = 8 y EBX = 15.

#### Código inicial
```asm
format ELF executable 3
entry inicio

; positivo registro -> si era negativo, le cambia el signo
macro positivo registro
        test    registro, registro
        jns     listo                   ; ya era positivo
        neg     registro
listo:
end macro

segment readable executable
inicio:
        mov     eax, -8
        mov     ebx, 15
        positivo eax
        positivo ebx
fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Estado esperado
```
EAX = 8
EBX = 15
```

#### Solución
```asm
format ELF executable 3
entry inicio

; positivo registro -> si era negativo, le cambia el signo
macro positivo registro
        local listo
        test    registro, registro
        jns     listo                   ; ya era positivo
        neg     registro
listo:
end macro

segment readable executable
inicio:
        mov     eax, -8
        mov     ebx, 15
        positivo eax
        positivo ebx
fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Al superarla
La baba se seca y se cae del estante. —Cada copia con sus etiquetas —dice Sinapsis—. Si la macro tiene una etiqueta adentro, `local` va siempre.

#### Imagen
- Un estante de moldes del que chorrea una baba verde luminosa; dos placas con el mismo nombre se separan con colores distintos.
- Nova de Cobre escribe en un molde; Sinapsis ilumina la etiqueta repetida.

### Micro-misión R01-N14-P4 · La tabla que se calcula sola

```meta
lugar: El taller de los moldes
personajes: Nova, Gheco
carta: repeat | repeat 11, i:0 … end repeat · fasm copia 11 veces con i = 0, 1 … 10 · dd 1 shl i = 2 elevado a la i
recompensa: xp 20, oro 20
```

#### Escena
El Gremio pide la tabla de las potencias de 2 grabada en una placa. —¿La calculo cuando arranque el programa? —pregunta Nova. —¿Para qué, si ya se sabe cuánto da? —dice Gheco.

#### Gheco sugiere
**`repeat 11, i:0`** le dice a **fasm** que copie 11 veces lo que hay hasta `end repeat`, con `i` valiendo 0, 1, 2… 10. Es un bucle que corre **al ensamblar**: la CPU no da ninguna vuelta por él.

**`shl`** (*shift left*, correr a la izquierda) ya la conocés como orden; en una cuenta de fasm es un operador. Correr el 1 `i` lugares es 2 elevado a la `i`: `1 shl 3` es 8.

#### Desafío
Completá la cuenta para que la tabla tenga las potencias de 2, de 1 a 1024.

#### Pasos
1. Buscá la línea `dd ___`, adentro del `repeat`.
2. Cambiá `___` por `1 shl i`.
3. Tocá **Ejecutar**.
4. Mirá la pestaña **Memoria**: `potencias` ya está completa antes de la primera orden.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     esi, t_titulo
        call    imprimir_cadena
        xor     ebx, ebx
mostrar:
        mov     esi, t_espacio
        call    imprimir_cadena
        mov     eax, [potencias + ebx*4]
        call    imprimir_dec
        inc     ebx
        cmp     ebx, CANTIDAD
        jb      mostrar
        call    nueva_linea
        mov     ebx, 0
        call    salir

segment readable writeable
t_titulo    db 'Potencias de 2:', 0
t_espacio   db ' ', 0
potencias:
repeat 11, i:0                          ; i = 0, 1, ... 10
        dd ___
end repeat
CANTIDAD    = ($ - potencias) / 4

include 'grimorio/linux32.inc' 
```

#### Salida esperada
```
Potencias de 2: 1 2 4 8 16 32 64 128 256 512 1024
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     esi, t_titulo
        call    imprimir_cadena
        xor     ebx, ebx
mostrar:
        mov     esi, t_espacio
        call    imprimir_cadena
        mov     eax, [potencias + ebx*4]
        call    imprimir_dec
        inc     ebx
        cmp     ebx, CANTIDAD
        jb      mostrar
        call    nueva_linea
        mov     ebx, 0
        call    salir

segment readable writeable
t_titulo    db 'Potencias de 2:', 0
t_espacio   db ' ', 0
potencias:
repeat 11, i:0                          ; i = 0, 1, ... 10
        dd 1 shl i
end repeat
CANTIDAD    = ($ - potencias) / 4

include 'grimorio/linux32.inc' 
```

#### Al superarla
La placa sale grabada y todavía tibia. —Once números y ninguna cuenta al arrancar —dice Gheco—. Los juegos hacen lo mismo con los senos y los cosenos: tablas listas de antemano.

#### Imagen
- Una placa de cobre recién grabada con las potencias de 2, de 1 a 1024, saliendo de una prensa de luz.
- Nova de Cobre la levanta con el guantelete; Gheco, sobre la prensa.

### Micro-misión R01-N14-P5 · El renglón que nunca existió

```meta
lugar: El taller de los moldes
personajes: Nova, Sinapsis
carta: if de fasm | if DEPURAR … end if · con DEPURAR = 0, esas órdenes ni llegan al ejecutable · se decide al ensamblar
recompensa: xp 20, oro 20
```

#### Escena
Para encontrar un error, Nova llenó su programa de carteles. Ahora anda, y el Gremio no quiere ver los carteles. Pero si mañana falla, los va a necesitar.

#### Gheco sugiere
**`if … end if`** (sin `cmp`, sin saltos) es una pregunta para **fasm**. Si la condición da 0, fasm **saltea** esos renglones: no ocupan lugar en el ejecutable, no existen. Se llama **compilación condicional**.

`DEPURAR` es una constante: con `DEPURAR = 1` aparecen los carteles (*depurar* es buscar errores) y con `DEPURAR = 0` desaparecen, sin borrar nada.

#### Desafío
El cartel de depuración tiene que salir solo si `DEPURAR` vale 1. Encerralo entre `if DEPURAR` y `end if`.

#### Pasos
1. Tocá **Ejecutar**: con `DEPURAR = 0`, el cartel sale igual.
2. Arriba de la línea `mov     esi, t_cartel`, agregá `if DEPURAR`.
3. Debajo del `call nueva_linea` que está justo después, agregá `end if`.
4. Tocá **Ejecutar**: queda solo la respuesta.
5. Probá con `DEPURAR = 1` y volvé a dejarlo en 0.

#### Código inicial
```asm
format ELF executable 3
entry inicio

DEPURAR = 0                             ; 1 = con carteles, 0 = sin carteles

segment readable executable
inicio:
        mov     eax, 6
        imul    eax, eax, 7

        mov     esi, t_cartel
        call    imprimir_cadena
        call    imprimir_dec
        call    nueva_linea

        mov     esi, t_respuesta
        call    imprimir_cadena
        call    imprimir_dec
        mov     ebx, 0
        call    salir

segment readable writeable
t_cartel    db '[depuracion] EAX = ', 0
t_respuesta db 'La respuesta es ', 0

include 'grimorio/linux32.inc' 
```

#### Salida esperada
```
La respuesta es 42
```

#### Solución
```asm
format ELF executable 3
entry inicio

DEPURAR = 0                             ; 1 = con carteles, 0 = sin carteles

segment readable executable
inicio:
        mov     eax, 6
        imul    eax, eax, 7

if DEPURAR
        mov     esi, t_cartel
        call    imprimir_cadena
        call    imprimir_dec
        call    nueva_linea
end if

        mov     esi, t_respuesta
        call    imprimir_cadena
        call    imprimir_dec
        mov     ebx, 0
        call    salir

segment readable writeable
t_cartel    db '[depuracion] EAX = ', 0
t_respuesta db 'La respuesta es ', 0

include 'grimorio/linux32.inc' 
```

#### Al superarla
—No está escondido —dice Sinapsis—. **No está.** El ejecutable pesa menos.

Así se arman las versiones *Debug* y *Release* de los programas grandes: el mismo código, con y sin carteles.

#### Imagen
- Unos carteles de luz con flechas que se desvanecen en el aire, y detrás queda una sola placa con el número 42.
- Nova de Cobre baja una palanca chiquita; Sinapsis asiente.

### Micro-misión R01-N14-P6 · La pregunta a destiempo

```meta
lugar: El taller de los moldes
personajes: Nova, Sinapsis
criatura: ogre
carta: al ensamblar y al ejecutar | if de fasm: solo constantes · un registro se pregunta con cmp y un salto, cuando el programa corre
recompensa: xp 20, oro 20
```

#### Escena
Un ogro se sienta en la puerta del taller y pregunta cuánto vale EAX. Nadie le contesta: el programa todavía no arrancó.

#### Gheco sugiere
`if eax = 0` le pregunta a **fasm** por un registro. Pero fasm trabaja **antes** de que el programa corra, y en ese momento `EAX` no vale nada. Por eso avisa: *values not comparable* («no se pueden comparar»).

Para preguntar **cuando el programa corre** va lo de siempre: `cmp` y un salto al final si la respuesta es que no.

```asm
        cmp     eax, 0
        jne     no_es_cero      ; si NO es cero, se saltea
        ...
no_es_cero:
```

#### Desafío
Cambiá el `if` de fasm por un `cmp` y un `jne` para que EBX quede en 1 cuando EAX vale 0.

#### Pasos
1. Tocá **Ejecutar** y leé el mensaje.
2. Cambiá `if eax = 0` por dos líneas: `cmp     eax, 0` y `jne     no_es_cero`.
3. Cambiá `end if` por la etiqueta `no_es_cero:`.
4. Tocá **Ejecutar**: EBX = 1.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     ebx, 9
        mov     eax, 12
        sub     eax, 12                 ; EAX = 0

if eax = 0
        mov     ebx, 1                  ; solo si EAX es cero
end if

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Estado esperado
```
EBX = 1
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     ebx, 9
        mov     eax, 12
        sub     eax, 12                 ; EAX = 0

        cmp     eax, 0
        jne     no_es_cero
        mov     ebx, 1                  ; solo si EAX es cero
no_es_cero:

fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Al superarla
El ogro se levanta, conforme: le contestaron cuando correspondía.

—`if`, para lo que se sabe de antemano —repasa Nova—. `cmp`, para lo que recién se sabe al correr.

#### Imagen
- Un ogro de piedra sentado frente a la puerta de un taller, con un signo de pregunta de luz; dos relojes marcan momentos distintos.
- Nova de Cobre le muestra el segundo reloj; Sinapsis flota arriba.

### Micro-misión R01-N14-P7 · La macro que ensucia

```meta
lugar: El taller de los moldes
personajes: Nova, Gheco
criatura: ogre
carta: macros que cuidan | si la macro usa un registro por dentro: push al empezar, pop al terminar · quien la usa no ve esas órdenes
recompensa: xp 20, oro 20
```

#### Escena
La vida de Nova era 80. Mostró un cartel y ahora vale cualquier cosa. —Yo no toqué EAX —dice Nova. —Vos no —dice Gheco—. El molde sí.

#### Gheco sugiere
La macro `mostrar` pone el número en `EAX` para llamar a `imprimir_dec`. Quien la usa **no ve** ese `mov eax`, porque está escondido adentro del molde, y pierde lo que tenía en `EAX`.

La regla es la misma que en las rutinas: **lo que usás, lo guardás**. `push eax` antes de tocarlo y `pop eax` al terminar.

#### Desafío
Hacé que `mostrar` cuide EAX, para que la vida siga en 80 después del cartel.

#### Pasos
1. Tocá **Ejecutar**: EAX no quedó en 80.
2. Adentro de la macro, arriba de `mov     eax, valor`, agregá `push    eax`.
3. Debajo de `call    imprimir_dec`, agregá `pop     eax`.
4. Tocá **Ejecutar**: EAX = 80.

#### Código inicial
```asm
format ELF executable 3
entry inicio

; mostrar texto, valor -> muestra el texto y el numero
macro mostrar texto, valor
        mov     esi, texto
        call    imprimir_cadena
        mov     eax, valor
        call    imprimir_dec
        call    nueva_linea
end macro

segment readable executable
inicio:
        mov     eax, 80                 ; la vida de Nova
        mostrar t_nivel, 14
fin:
        mov     ebx, 0
        call    salir

segment readable writeable
t_nivel     db 'Nivel: ', 0

include 'grimorio/linux32.inc' 
```

#### Salida esperada
```
Nivel: 14
```

#### Estado esperado
```
EAX = 80
```

#### Solución
```asm
format ELF executable 3
entry inicio

; mostrar texto, valor -> muestra el texto y el numero
macro mostrar texto, valor
        mov     esi, texto
        call    imprimir_cadena
        push    eax
        mov     eax, valor
        call    imprimir_dec
        pop     eax
        call    nueva_linea
end macro

segment readable executable
inicio:
        mov     eax, 80                 ; la vida de Nova
        mostrar t_nivel, 14
fin:
        mov     ebx, 0
        call    salir

segment readable writeable
t_nivel     db 'Nivel: ', 0

include 'grimorio/linux32.inc' 
```

#### Al superarla
—Entró, hizo lo suyo y dejó todo como estaba —dice Gheco—. Así da gusto prestar los registros.

#### Imagen
- Un molde de cobre que deja manchas de tinta de luz sobre una mesa; después, la mesa limpia con el número 80 intacto.
- Nova de Cobre limpia con el guantelete; Gheco señala el molde.

### Micro-misión R01-N14-P8 · La primera capa

```meta
lugar: El puente de las dos orillas
personajes: Nova, Sinapsis, Gheco
carta: la plataforma | include 'plataforma/linux32.inc' · seccion_codigo · escribir_linea 'texto' · mostrar_valor 'texto', valor · terminar 0
recompensa: xp 20, oro 20
```

#### Escena
Entre la orilla de Linux y la de Windows hay un puente a medio hacer. Sinapsis pone la primera piedra: una capa finita, del grueso de una hoja.

#### Gheco sugiere
La **capa de plataforma** ya trae el `format`, el `entry` y el grimorio. Se incluye en la primera línea, y después el programa usa sus macros:
- **`escribir_linea 'texto'`** muestra un texto y baja de renglón;
- **`mostrar_valor 'texto', valor`** muestra un texto, un número y baja de renglón;
- **`terminar 0`** termina con el código 0.

Fijate que ya no hay `int 0x80` ni textos declarados aparte: la plataforma se ocupa.

#### Desafío
Completá la macro que falta para que el programa muestre `Escudo de Nova: 17`.

#### Pasos
1. Buscá `___ 'Escudo de Nova: ', ecx`.
2. Cambiá `___` por `mostrar_valor`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
include 'plataforma/linux32.inc'

seccion_codigo
inicio:
        escribir_linea '== Ficha de combate =='
        mov     ecx, 17
        mostrar_valor 'Ataque de Nova: ', 42
        ___ 'Escudo de Nova: ', ecx
        terminar 0
```

#### Salida esperada
```
== Ficha de combate ==
Ataque de Nova: 42
Escudo de Nova: 17
```

#### Solución
```asm
include 'plataforma/linux32.inc'

seccion_codigo
inicio:
        escribir_linea '== Ficha de combate =='
        mov     ecx, 17
        mostrar_valor 'Ataque de Nova: ', 42
        mostrar_valor 'Escudo de Nova: ', ecx
        terminar 0
```

#### Al superarla
—Siete renglones —cuenta Nova—. Antes eran treinta.

—No desaparecieron —dice Sinapsis—. Están en la capa. Los escribiste vos, en los nodos anteriores.

#### Imagen
- Un puente de luz a medio construir entre dos orillas, una con un pingüino tallado en piedra y la otra con una ventana de vidrio.
- Nova de Cobre coloca la primera losa; Sinapsis sostiene los hilos y Gheco mira desde la baranda.

### Micro-misión R01-N14-P9 · La otra orilla

```meta
lugar: El puente de las dos orillas
personajes: Nova, Gheco
carta: un fuente, dos sistemas | cambiar linux32.inc por windows32.inc en el include · el resto del programa no se toca
recompensa: xp 20, oro 20
```

#### Escena
El puente está listo. Del otro lado, en la orilla de las Ventanas, esperan **el mismo** mensaje de Nova.

—¿Cuánto hay que reescribir? —pregunta Nova, resignada.

#### Gheco sugiere
**Una palabra.** Todo lo que cambia de un sistema a otro está en la plataforma, así que alcanza con incluir **la otra**: `plataforma/windows32.inc`.

`SISTEMA` es un `equ` que define cada plataforma (un **reemplazo de texto**), y el `if ES_WINDOWS` elige qué renglón se ensambla. El mismo programa, sin tocarlo, va a decir otra cosa.

#### Desafío
Pasá el programa a Windows cambiando solamente la primera línea.

#### Pasos
1. En la primera línea, cambiá `linux32.inc` por `windows32.inc`.
2. Tocá **Ejecutar**.
3. Abrí la pestaña **Sistema**: los pedidos ya no son `write`, son `WriteFile`.

#### Código inicial
```asm
include 'plataforma/linux32.inc'

seccion_codigo
inicio:
        escribir 'Nova saluda desde '
        escribir SISTEMA
        call    nueva_linea
if ES_WINDOWS
        escribir_linea 'Aca el fin de renglon son dos bytes: 13 y 10.'
else
        escribir_linea 'Aca el fin de renglon es un byte: 10.'
end if
        terminar 0
```

#### Salida esperada
```
Nova saluda desde Windows
Aca el fin de renglon son dos bytes: 13 y 10.
```

#### Solución
```asm
include 'plataforma/windows32.inc'

seccion_codigo
inicio:
        escribir 'Nova saluda desde '
        escribir SISTEMA
        call    nueva_linea
if ES_WINDOWS
        escribir_linea 'Aca el fin de renglon son dos bytes: 13 y 10.'
else
        escribir_linea 'Aca el fin de renglon es un byte: 10.'
end if
        terminar 0
```

#### Al superarla
—¿Eso era todo? —Nova cruza el puente de un salto.

—Todo lo que cambia, en la capa —dice Gheco—. Todo lo demás, una sola vez. Así viajan los juegos de una consola a otra.

#### Imagen
- El puente de luz terminado, uniendo las dos orillas; un mismo mensaje brilla en las dos.
- Nova de Cobre cruza corriendo hacia la orilla de las ventanas, con Gheco en el hombro.

## R01-N15 · Anatomía de un ejecutable: la armadura de Nova

```meta
tipo: tema
criatura: goblin
padre: R01-N14
precio: 0
temas: maq.ejecutables
usa: maq.memoria, maq.direcciones, maq.modo-protegido, prog.bits, prog.bucles, prog.salida
```

### Crónica

Cada programa que Nova arma viaja adentro de una **armadura**: una caja con etiquetas que le dicen al guardián del sistema qué hay adentro, dónde ponerlo y por dónde empezar.

—Hasta ahora la armadura te la cosía fasm —dice Sinapsis—. Hoy la vas a abrir. Y al final vas a coser una vos misma, byte por byte.

### Objetivos

Entender **qué hay adentro** de un ejecutable de Linux (**ELF**) y de uno de Windows (**PE**): las cabeceras, los
segmentos o secciones, el punto de entrada y los permisos. Leerlos **desde el propio programa** y, como
trofeo, **escribir un ELF a mano**, sin que fasm arme nada.

### Antes de empezar

- Los datos: `db`, `dw` y `dd`, *little endian* y los campos de una ficha (`[ebx + 12]`).
- `format`, `segment` y `section`, con sus permisos.
- `test`, los bits y los bucles.

### Explicación

#### Del 8086 a acá
El `.EXE` de DOS ya tenía una cabecera: empezaba con las letras **`MZ`** (las iniciales de Mark Zbikowski, que diseñó el formato). Los `.exe` de Windows **todavía empiezan con `MZ`**: adentro llevan un programita de DOS que muestra *This program cannot be run in DOS mode* y, más adelante, la cabecera nueva. Los ELF de Linux no tienen esa herencia.

Una **cabecera** (*header*) es una ficha al comienzo del archivo: campos de tamaño fijo, cada uno a una distancia fija del principio. Se lee igual que la ficha del viajero del nodo de los datos.

#### ELF, el de Linux
```
 byte 0   ┌───────────────────────────────┐
          │ cabecera ELF (52 bytes)       │  firma 7F 'E' 'L' 'F', 32 bits, Intel 386,
          │                               │  PUNTO DE ENTRADA, dónde están los encabezados
 byte 52  ├───────────────────────────────┤
          │ encabezados de programa       │  uno por segmento (32 bytes cada uno):
          │                               │  «copiá N bytes del archivo a la dirección D,
          ├───────────────────────────────┤   con estos permisos»
          │ segmento 1: código            │
          │ segmento 2: datos             │
          └───────────────────────────────┘
```
Los campos de la cabecera que vamos a leer:

| Distancia | Tamaño | Campo | En nuestros programas |
|---|---|---|---|
| +0 | 4 bytes | la **firma** | `7F 45 4C 46` = `7F 'E' 'L' 'F'` |
| +4 | 1 | clase | 1 = 32 bits, 2 = 64 |
| +5 | 1 | orden de los bytes | 1 = little endian |
| +16 | 2 | tipo | 2 = ejecutable |
| +18 | 2 | máquina | 3 = Intel 386 |
| +24 | 4 | **punto de entrada** | la dirección de `inicio` |
| +28 | 4 | dónde empiezan los encabezados de programa | 52 |
| +42 | 2 | cuánto mide cada encabezado | 32 |
| +44 | 2 | cuántos hay | uno por `segment` |

Y los de cada **encabezado de programa** (uno por segmento):

| Distancia | Campo | Nombre oficial |
|---|---|---|
| +0 | tipo: 1 = cargar en memoria | `p_type` |
| +4 | en qué byte **del archivo** empieza | `p_offset` |
| +8 | a qué **dirección de memoria** va | `p_vaddr` |
| +16 | cuántos bytes ocupa en el archivo | `p_filesz` |
| +20 | cuántos bytes ocupa en memoria | `p_memsz` |
| +24 | permisos: 4 = leer, 2 = escribir, 1 = ejecutar | `p_flags` |

**Linux copia el archivo a la memoria tal cual**, a partir de `0x08048000`. Como el primer segmento empieza en el byte 0, **la cabecera también queda en memoria**: el programa puede leer su propia armadura en esa dirección.

#### PE, el de Windows
```
 byte 0     ┌──────────────────────────────┐
            │ cabecera de DOS ('MZ')       │  en +0x3C: a qué distancia está la cabecera PE
            │ + el programita de DOS       │
 byte 0x80  ├──────────────────────────────┤
            │ 'PE', 0, 0                   │
            │ cabecera COFF (20 bytes)     │  máquina y cuántas secciones
            │ cabecera «opcional» (224)    │  punto de entrada, base, consola o ventanas…
            │ tabla de secciones           │  40 bytes cada una: nombre, dirección, permisos
 byte 512   ├──────────────────────────────┤
            │ .text · .data · .idata       │  cada una ocupa un MÚLTIPLO de 512 bytes
            └──────────────────────────────┘
```
Windows carga nuestros `.exe` a partir de `0x00400000`, la **base de la imagen** (la *imagen* es el programa ya puesto en la memoria).

| Dónde | Campo | Valor |
|---|---|---|
| base + 0 | firma de DOS | `'MZ'` |
| base + 0x3C | distancia hasta la cabecera PE (`e_lfanew`) | `0x80` en los de fasm |
| PE + 0 | firma | `'PE', 0, 0` |
| PE + 4 | máquina | `0x014C` = Intel 386 |
| PE + 6 | cuántas secciones | |
| PE + 20 | cuánto mide la cabecera opcional | 224 |
| PE + 40 | **punto de entrada** (+24 + 16) | **relativo** a la base |
| PE + 52 | base de la imagen (+24 + 28) | `0x00400000` |
| PE + 84 | cuánto ocupan todas las cabeceras (+24 + 60) | 512 (1024 si hay muchas secciones) |
| PE + 92 | subsistema (+24 + 68) | 2 = ventanas, 3 = consola |

Dos diferencias con ELF:
- Las direcciones son **relativas a la base** (*RVA*, *Relative Virtual Address*): un punto de entrada `0x1000` quiere decir `0x00400000 + 0x1000`.
- **Cada sección ocupa en el archivo un múltiplo de 512 bytes**, aunque use menos: lo que sobra se rellena con ceros. Por eso un `.exe` mínimo de fasm pesa 2048 bytes (512 de cabeceras y tres secciones de 512) y el mismo programa en ELF, menos de 250.

La tabla de importaciones (`.idata`) es otra estructura adentro del PE. La vamos a desarmar en la región de las bibliotecas.

#### Coser una armadura a mano
Con **`format binary`**, fasm **no arma ningún formato**: escribe exactamente los bytes que le pedís, ni uno más. Entonces podés escribir **vos** la cabecera ELF con `db`, `dw` y `dd`, campo por campo, y poner el código a continuación. Tres detalles:
- **`as ''`**: el archivo sale sin extensión, como los programas de Linux.
- **`use32`**: `format binary` arranca armando código de **16 bits**, como un `.COM` de DOS. `use32` le dice que es para una CPU de 32.
- **`org 0x08048000`** (de *origin*, origen): las etiquetas cuentan sus direcciones desde ahí, que es donde Linux va a poner el archivo.

#### Para mirar cualquier ejecutable en tu compu
- **Linux:** `readelf -h -l programa` muestra la cabecera y los segmentos; `xxd programa | head`, los bytes.
- **Windows:** en PowerShell, `Format-Hex programa.exe | Select-Object -First 8` muestra los primeros bytes.

### Código de ejemplo

```asm
; El programa lee SU PROPIA cabecera ELF en memoria. En tu compu, comparalo con: readelf -h -l main
format ELF executable 3
entry inicio

BASE    = 0x08048000                    ; aca carga Linux el primer segmento, que empieza con la cabecera

segment readable executable
inicio:
        mov     esi, t_titulo
        call    imprimir_cadena

        ; [1] la firma: los primeros 4 bytes de todo ELF son 7F 'E' 'L' 'F'
        mov     esi, t_firma
        call    imprimir_cadena
        mov     ecx, 2
        xor     ebx, ebx
firma:
        movzx   eax, byte [BASE + ebx]
        call    imprimir_hex
        mov     esi, t_espacio
        call    imprimir_cadena
        inc     ebx
        cmp     ebx, 4
        jb      firma
        call    nueva_linea

        ; [2] campos de la cabecera, cada uno a una distancia fija del comienzo
        mov     esi, t_clase
        movzx   eax, byte [BASE + 4]    ; 1 = 32 bits, 2 = 64 bits
        call    mostrar_campo
        mov     esi, t_datos
        movzx   eax, byte [BASE + 5]    ; 1 = little endian
        call    mostrar_campo
        mov     esi, t_tipo
        movzx   eax, word [BASE + 16]   ; 2 = ejecutable
        call    mostrar_campo
        mov     esi, t_maquina
        movzx   eax, word [BASE + 18]   ; 3 = Intel 386
        call    mostrar_campo

        ; [3] el punto de entrada: la direccion de "inicio"
        mov     esi, t_entrada
        call    imprimir_cadena
        mov     eax, [BASE + 24]
        mov     ecx, 8
        call    imprimir_hex
        mov     esi, t_es_inicio
        call    imprimir_cadena
        mov     esi, t_si
        cmp     eax, inicio
        je      mostrar_si
        mov     esi, t_no
mostrar_si:
        call    imprimir_cadena

        ; [4] los encabezados de programa: un renglon por segmento
        mov     esi, t_segmentos
        movzx   eax, word [BASE + 44]   ; cuantos hay
        call    mostrar_campo
        mov     ebx, [BASE + 28]        ; donde empiezan (distancia desde el comienzo)
        add     ebx, BASE
        movzx   edi, word [BASE + 44]   ; EDI = cuantos faltan
        mov     ebp, 1                  ; EBP = numero de segmento
segmento:
        mov     esi, t_seg
        call    imprimir_cadena
        mov     eax, ebp
        call    imprimir_dec
        mov     esi, t_dir
        call    imprimir_cadena
        mov     eax, [ebx + 8]          ; p_vaddr: la direccion en memoria
        mov     ecx, 8
        call    imprimir_hex
        mov     esi, t_tam
        call    imprimir_cadena
        mov     eax, [ebx + 16]         ; p_filesz: cuantos bytes del archivo
        call    imprimir_dec
        mov     esi, t_permisos
        call    imprimir_cadena
        mov     edx, [ebx + 24]         ; p_flags: 4 = leer, 2 = escribir, 1 = ejecutar
        mov     al, 'R'
        test    edx, 4
        call    letra_permiso
        mov     al, 'W'
        test    edx, 2
        call    letra_permiso
        mov     al, 'X'
        test    edx, 1
        call    letra_permiso
        call    nueva_linea
        movzx   eax, word [BASE + 42]   ; el tamano de cada encabezado (32)
        add     ebx, eax
        inc     ebp
        dec     edi
        jnz     segmento

        mov     ebx, 0
        call    salir

; mostrar_campo: ESI = texto, EAX = valor -> "texto valor"
mostrar_campo:
        call    imprimir_cadena
        call    imprimir_dec
        call    nueva_linea
        ret

; letra_permiso: muestra AL si ZF = 0 (el bit estaba prendido), o '-' si no
letra_permiso:
        jnz     .mostrar
        mov     al, '-'
.mostrar:
        mov     [t_letra], al
        mov     esi, t_letra
        call    imprimir_cadena
        ret

segment readable writeable
t_titulo    db '== La armadura de Nova (ELF) ==', 10, 0
t_firma     db '[1] firma: ', 0
t_espacio   db ' ', 0
t_clase     db '[2] clase (1 = 32 bits): ', 0
t_datos     db '    datos (1 = little endian): ', 0
t_tipo      db '    tipo (2 = ejecutable): ', 0
t_maquina   db '    maquina (3 = Intel 386): ', 0
t_entrada   db '[3] punto de entrada: ', 0
t_es_inicio db '  (es la etiqueta inicio: ', 0
t_si        db 'si)', 10, 0
t_no        db 'no)', 10, 0
t_segmentos db '[4] segmentos: ', 0
t_seg       db '    segmento ', 0
t_dir       db ': direccion ', 0
t_tam       db ', ', 0
t_permisos  db ' bytes, permisos ', 0
t_letra     db '?', 0

include 'grimorio/linux32.inc'
```

### Salida esperada

```
== La armadura de Nova (ELF) ==
[1] firma: 0x7F 0x45 0x4C 0x46 
[2] clase (1 = 32 bits): 1
    datos (1 = little endian): 1
    tipo (2 = ejecutable): 2
    maquina (3 = Intel 386): 3
[3] punto de entrada: 0x080480B4  (es la etiqueta inicio: si)
[4] segmentos: 4
    segmento 1: direccion 0x08048000, 580 bytes, permisos R-X
    segmento 2: direccion 0x08049244, 289 bytes, permisos RW-
    segmento 3: direccion 0x0804A365, 316 bytes, permisos R-X
    segmento 4: direccion 0x0804B4A1, 36 bytes, permisos RW-
```

### ¿Para qué sirve?

- `gcc` arma estas mismas cabeceras por vos, con muchas secciones más (nombres, información para depurar). Por eso un «hola» de C pesa varios KB.
- En Python, el módulo `struct` lee cabeceras así: `struct.unpack_from('<I', datos, 0x3C)` es leer la distancia hasta la cabecera PE.
- Los antivirus y los depuradores leen estas estructuras para saber qué es un programa **antes** de ejecutarlo. Es lo que vas a construir en el próximo nodo.

### Errores habituales

**Goblin: `format binary` sin `use32`.** Ensambla sin quejarse, pero `mov eax, 4` sale en su versión de 16 bits, la CPU de 32 la lee torcida y el programa se cae con *Segmentation fault*.

**Goblin: leer un campo con el tamaño equivocado.** El campo de +44 mide 2 bytes. Con `mov eax, [BASE + 44]` se leen 4, y el número sale mezclado con el campo de al lado.

**Troll: olvidarse del `chmod +x`.** En tu compu, un `format binary` es para fasm «un archivo de bytes», así que no lo marca como programa: `bash: ./armadura: Permiso denegado`. Se arregla con `chmod +x armadura`.

**Ogro: olvidarse de sumar la base.** En un PE, el punto de entrada es relativo. Saltar a `0x1000` en vez de `0x00401000` es salirse de la memoria.

**Slime: restar un registro en una dirección** (`[ebx - eax]`): `Error: invalid expression.` Entre corchetes los registros solo se **suman**.

> **Curiosidad.** En un ELF de 32 bits a mano, si le sacás el permiso de ejecutar y dejás solo el de leer, en un Linux de verdad **igual se ejecuta**: es una regla vieja que se mantiene para no romper programas antiguos. En 64 bits esa excepción ya no está.

### Prueba del sello

- ¿Con qué bytes empieza un ELF? ¿Y un `.exe`? ¿Por qué el `.exe` empieza con `MZ`?
- ¿Qué le dice a Linux un encabezado de programa?
- ¿Qué quiere decir que una dirección sea relativa a la base?
- ¿Por qué un `.exe` de fasm siempre pesa un múltiplo de 512 bytes?
- ¿Qué hace `format binary`? ¿Por qué hace falta `use32`?

### Referencias

- [`elf`](https://man7.org/linux/man-pages/man5/elf.5.html) · el formato de los ejecutables de Linux, campo por campo · el manual de Linux, en inglés
- [El formato PE](https://learn.microsoft.com/es-es/windows/win32/debug/pe-format) · cómo está armado un `.exe` por dentro · Microsoft

### Micro-misión R01-N15-P1 · La firma

```meta
lugar: La sala de las armaduras
personajes: Nova, Sinapsis
carta: la firma de ELF | los primeros 4 bytes del archivo: 7F 'E' 'L' 'F' · en memoria, en 0x08048000 · leídos como dd: 464C457Fh
recompensa: xp 15, oro 15
```

#### Escena
En la sala hay cientos de armaduras colgadas. Todas las de Linux tienen grabado lo mismo en el cuello: un símbolo raro y tres letras.

#### Gheco sugiere
Linux pone el archivo entero en la memoria a partir de **`0x08048000`**, y lo primero del archivo es su **cabecera**: una ficha con datos sobre el programa. Los primeros 4 bytes son la **firma**: el byte `7F` y las letras `E`, `L`, `F`.

`mov eax, [BASE]` lee esos 4 bytes juntos. Como la memoria es *little endian* (el primer byte queda abajo), en el registro se ven al revés: **`46 4C 45 7F`**.

#### Desafío
Leé la firma de tu propio programa en EAX.

#### Pasos
1. Buscá `mov     eax, [___]`.
2. Cambiá `___` por `BASE`, que es la dirección donde empieza la cabecera.
3. Tocá **Ejecutar**: EAX = 464C457Fh.

#### Código inicial
```asm
format ELF executable 3
entry inicio

BASE    = 0x08048000                    ; aca pone Linux el comienzo del archivo

segment readable executable
inicio:
        mov     eax, [___]             ; la firma: 7F 'E' 'L' 'F'
fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Estado esperado
```
EAX = 464C457Fh
```

#### Solución
```asm
format ELF executable 3
entry inicio

BASE    = 0x08048000                    ; aca pone Linux el comienzo del archivo

segment readable executable
inicio:
        mov     eax, [BASE]             ; la firma: 7F 'E' 'L' 'F'
fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Al superarla
—Un programa que se lee el cuello de la camisa —dice Nova, encantada.

—Ahí dice quién es —contesta Sinapsis—. Todo archivo serio empieza con su firma: un PNG, un PDF, un ZIP.

#### Imagen
- Una sala con armaduras de luz colgadas en hileras; en el cuello de una se lee grabado ELF.
- Nova de Cobre acerca el guantelete a la etiqueta; Sinapsis ilumina desde atrás.

### Micro-misión R01-N15-P2 · Por dónde se entra

```meta
lugar: La sala de las armaduras
personajes: Nova, Gheco
carta: el punto de entrada | cabecera + 24: la dirección de la primera orden · es la etiqueta que pusiste en entry
recompensa: xp 20, oro 20
```

#### Escena
Una armadura sin marcar por dónde se entra no sirve: el guardián no sabría dónde meter la cabeza.

#### Gheco sugiere
Cada dato de la cabecera está a una **distancia fija** del comienzo. El **punto de entrada** (la dirección de la primera orden que corre) está en **+24** y mide 4 bytes.

Es lo que anotó fasm cuando escribiste `entry inicio`. El programa lo compara con la etiqueta `inicio`: si son iguales, EBX queda en 1.

#### Desafío
Leé el punto de entrada de la cabecera y comprobá que es `inicio`: EBX = 1.

#### Pasos
1. Buscá `mov     eax, [BASE + ___]`.
2. Cambiá `___` por `24`, la distancia del punto de entrada.
3. Tocá **Ejecutar**: EBX = 1.

#### Código inicial
```asm
format ELF executable 3
entry inicio

BASE    = 0x08048000

segment readable executable
inicio:
        mov     ebx, 0
        mov     eax, [BASE + ___]        ; el punto de entrada, segun la cabecera
        cmp     eax, inicio             ; es la etiqueta inicio?
        jne     fin
        mov     ebx, 1                  ; si
fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Estado esperado
```
EBX = 1
```

#### Solución
```asm
format ELF executable 3
entry inicio

BASE    = 0x08048000

segment readable executable
inicio:
        mov     ebx, 0
        mov     eax, [BASE + 24]        ; el punto de entrada, segun la cabecera
        cmp     eax, inicio             ; es la etiqueta inicio?
        jne     fin
        mov     ebx, 1                  ; si
fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
```

#### Al superarla
—Así que `entry` era esto —dice Nova—. Un número en el casillero 24.

—Cuatro bytes —dice Gheco—. Sin ellos, Linux no sabría por dónde empezar.

#### Imagen
- Una armadura de luz con una flecha brillante que marca la entrada, y el número 24 en una etiqueta.
- Nova de Cobre se asoma por la abertura; Gheco señala la flecha.

### Micro-misión R01-N15-P3 · El campo de dos bytes

```meta
lugar: La sala de las armaduras
personajes: Nova, Sinapsis
criatura: goblin
carta: el tamaño de cada campo | cabecera + 44: cuántos segmentos, en 2 bytes · movzx eax, word [BASE + 44] · con mov eax se lee de más
recompensa: xp 20, oro 20
```

#### Escena
Nova cuenta los segmentos de su armadura: dos. El número que sale de la cabecera dice **dos millones seiscientos mil**. Un goblin se ríe atrás de una hombrera.

#### Gheco sugiere
Los campos de una cabecera no miden todos igual. **Cuántos segmentos hay** está en **+44** y mide **2 bytes** (un *word*). `mov eax, […]` lee **4**: se trae también el campo de al lado, y los dos quedan pegados.

Para leer 2 bytes en un registro de 32 va `movzx`, que rellena con ceros lo de arriba: `movzx eax, word […]`.

#### Desafío
Arreglá la lectura para que EAX quede en 2: un segmento para el código y otro para los datos.

#### Pasos
1. Tocá **Ejecutar**: EAX queda en un número enorme.
2. Cambiá `mov     eax, [BASE + 44]` por `movzx   eax, word [BASE + 44]`.
3. Tocá **Ejecutar**: EAX = 2.

#### Código inicial
```asm
format ELF executable 3
entry inicio

BASE    = 0x08048000

segment readable executable
inicio:
        mov     eax, [BASE + 44]   ; cuantos segmentos tiene la armadura
        mov     [cuantos], eax
fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
cuantos     dd 0
```

#### Estado esperado
```
EAX = 2
dword [cuantos] = 2
```

#### Solución
```asm
format ELF executable 3
entry inicio

BASE    = 0x08048000

segment readable executable
inicio:
        movzx   eax, word [BASE + 44]   ; cuantos segmentos tiene la armadura
        mov     [cuantos], eax
fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80

segment readable writeable
cuantos     dd 0
```

#### Al superarla
El goblin sale corriendo con una hombrera puesta. —Una cabecera es una ficha con casilleros de distinto tamaño —dice Sinapsis—. Antes de leer, mirá cuánto mide el casillero.

#### Imagen
- Una ficha de luz con casilleros de distinto ancho; un goblin intenta pegar dos casilleros.
- Nova de Cobre separa los casilleros con el dedo; Sinapsis ilumina el correcto.

### Micro-misión R01-N15-P4 · El inspector del Gremio

```meta
lugar: La sala de las armaduras
personajes: Nova, Gheco
carta: recorrer los encabezados | el primero: BASE + [BASE + 28] · el siguiente: + 32 · permisos en +24: 4 leer, 2 escribir, 1 ejecutar
recompensa: xp 20, oro 20
```

#### Escena
El inspector del Gremio revisa armaduras con una lupa. —¿Cuántas partes tiene? ¿Y cuántas **se pueden escribir**? Eso es lo que me importa.

#### Gheco sugiere
Después de la cabecera vienen los **encabezados de programa**: una ficha de 32 bytes por cada segmento, que dice a qué dirección va y con qué permisos. Los **permisos** están en **+24** de cada ficha y son bits: **4** es leer, **2** es escribir y **1** es ejecutar.

**`test`** mira un bit sin cambiar nada: `test dword [ebx + 24], 2` prende ZF si el bit de escribir está apagado. Entonces `jz` saltea la cuenta.

(El grimorio trae dos segmentos propios: por eso el total es 4.)

#### Desafío
Completá el bit que hay que mirar para contar los segmentos que se pueden **escribir**.

#### Pasos
1. Buscá `test    dword [ebx + 24], ___`.
2. Cambiá `___` por `2`, el bit de escribir.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
format ELF executable 3
entry inicio

BASE    = 0x08048000

segment readable executable
inicio:
        movzx   ecx, word [BASE + 44]   ; cuantos segmentos
        mov     ebx, [BASE + 28]        ; donde empiezan sus fichas
        add     ebx, BASE               ; EBX = la primera ficha
        xor     edi, edi                ; EDI = cuantos se pueden escribir
revisar:
        test    dword [ebx + 24], ___     ; el bit de escribir
        jz      siguiente
        inc     edi
siguiente:
        add     ebx, 32                 ; cada ficha mide 32 bytes
        loop    revisar

        mov     esi, t_partes
        call    imprimir_cadena
        movzx   eax, word [BASE + 44]
        call    imprimir_dec
        mov     esi, t_escribibles
        call    imprimir_cadena
        mov     eax, edi
        call    imprimir_dec
        call    nueva_linea
        mov     ebx, 0
        call    salir

segment readable writeable
t_partes      db 'Segmentos: ', 0
t_escribibles db ' - se pueden escribir: ', 0

include 'grimorio/linux32.inc' 
```

#### Salida esperada
```
Segmentos: 4 - se pueden escribir: 2
```

#### Solución
```asm
format ELF executable 3
entry inicio

BASE    = 0x08048000

segment readable executable
inicio:
        movzx   ecx, word [BASE + 44]   ; cuantos segmentos
        mov     ebx, [BASE + 28]        ; donde empiezan sus fichas
        add     ebx, BASE               ; EBX = la primera ficha
        xor     edi, edi                ; EDI = cuantos se pueden escribir
revisar:
        test    dword [ebx + 24], 2     ; el bit de escribir
        jz      siguiente
        inc     edi
siguiente:
        add     ebx, 32                 ; cada ficha mide 32 bytes
        loop    revisar

        mov     esi, t_partes
        call    imprimir_cadena
        movzx   eax, word [BASE + 44]
        call    imprimir_dec
        mov     esi, t_escribibles
        call    imprimir_cadena
        mov     eax, edi
        call    imprimir_dec
        call    nueva_linea
        mov     ebx, 0
        call    salir

segment readable writeable
t_partes      db 'Segmentos: ', 0
t_escribibles db ' - se pueden escribir: ', 0

include 'grimorio/linux32.inc' 
```

#### Al superarla
—Cuatro partes, dos escribibles —anota el inspector—. Los datos del programa y los del grimorio. El código, con candado. Aprobada.

Un programa que se puede escribir a sí mismo es sospechoso: los antivirus miran justo eso.

#### Imagen
- Un inspector anciano con lupa revisa una armadura abierta en cuatro partes; dos tienen un lápiz dibujado y dos, un candado.
- Nova de Cobre espera con los brazos cruzados; Gheco sostiene la planilla.

### Micro-misión R01-N15-P5 · Cuánto peso

```meta
lugar: La sala de las armaduras
personajes: Nova, Sinapsis
carta: el tamaño del archivo | en la última ficha: dónde empieza en el archivo (+4) + cuántos bytes ocupa (+16) = dónde termina el archivo
recompensa: xp 20, oro 20
```

#### Escena
—¿Cuánto pesa tu armadura? —pregunta Sinapsis. Nova busca una balanza. —No hace falta —dice Sinapsis—. Está escrito adentro.

#### Gheco sugiere
En un ELF, los segmentos van uno atrás del otro, sin relleno. Entonces el archivo termina **donde termina el último segmento**. Su ficha dice dos cosas:
- en **+4**, en qué byte **del archivo** empieza (`p_offset`, de *offset*, distancia);
- en **+16**, cuántos bytes ocupa en el archivo (`p_filesz`, de *file size*, tamaño en el archivo).

La suma es el tamaño del archivo entero: lo mismo que diría `ls -l`.

#### Desafío
Sumá lo que ocupa el último segmento para que EAX tenga el tamaño del archivo. `TAMANO` lo calculó fasm: si coinciden, EBX queda en 1.

#### Pasos
1. Buscá `add     eax, [ebx + ___]`.
2. Cambiá `___` por `16`, la distancia de `p_filesz`.
3. Tocá **Ejecutar**: EBX = 1.

#### Código inicial
```asm
format ELF executable 3
entry inicio

BASE    = 0x08048000

segment readable executable
inicio:
        movzx   ecx, word [BASE + 44]   ; cuantos segmentos
        dec     ecx                     ; el ultimo: cantidad - 1
        shl     ecx, 5                  ; por 32 bytes cada ficha (2 a la 5)
        add     ecx, [BASE + 28]        ; + donde empieza la primera
        lea     ebx, [BASE + ecx]       ; EBX = la ultima ficha

        mov     eax, [ebx + 4]          ; en que byte del archivo empieza
        add     eax, [ebx + ___]         ; + cuantos bytes ocupa
        xor     ebx, ebx
        cmp     eax, TAMANO             ; lo mismo que conto fasm?
        jne     fin
        mov     ebx, 1
fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
final_codigo:

segment readable writeable
mensaje     db 'Peso pluma', 10
largo       = $ - mensaje
TAMANO      = 52 + 2*32 + (final_codigo - inicio) + largo
```

#### Estado esperado
```
EBX = 1
```

#### Solución
```asm
format ELF executable 3
entry inicio

BASE    = 0x08048000

segment readable executable
inicio:
        movzx   ecx, word [BASE + 44]   ; cuantos segmentos
        dec     ecx                     ; el ultimo: cantidad - 1
        shl     ecx, 5                  ; por 32 bytes cada ficha (2 a la 5)
        add     ecx, [BASE + 28]        ; + donde empieza la primera
        lea     ebx, [BASE + ecx]       ; EBX = la ultima ficha

        mov     eax, [ebx + 4]          ; en que byte del archivo empieza
        add     eax, [ebx + 16]         ; + cuantos bytes ocupa
        xor     ebx, ebx
        cmp     eax, TAMANO             ; lo mismo que conto fasm?
        jne     fin
        mov     ebx, 1
fin:
        mov     eax, 1
        mov     ebx, 0
        int     0x80
final_codigo:

segment readable writeable
mensaje     db 'Peso pluma', 10
largo       = $ - mensaje
TAMANO      = 52 + 2*32 + (final_codigo - inicio) + largo
```

#### Al superarla
—Liviana como una pluma —dice Nova.

—Sin relleno —dice Sinapsis—. En un ELF no sobra un byte. Esperá a ver la de Windows.

#### Imagen
- Una armadura de luz sobre una balanza que marca muy poco; en su interior se lee una cifra grabada.
- Nova de Cobre mira la cifra; Sinapsis apaga la balanza, que no hace falta.

### Micro-misión R01-N15-P6 · La herencia de DOS

```meta
lugar: La sala de las ventanas
personajes: Nova, Gheco
carta: MZ y PE | base + 0 = 'MZ' · base + 0x3C = a qué distancia está la cabecera nueva · ahí dice 'PE', 0, 0 (4550h)
recompensa: xp 20, oro 20
```

#### Escena
Las armaduras de Windows tienen dos etiquetas en el cuello. La de arriba es viejísima y está en el idioma del Gólem: **MZ**.

#### Gheco sugiere
Windows pone el programa a partir de **`0x00400000`** (la **base**). Lo primero es la cabecera vieja de DOS, que empieza con `MZ`. En la distancia **`0x3C`** hay un número de 4 bytes que dice **a cuántos bytes está la cabecera nueva**, la que empieza con `PE`.

Se lee en dos pasos: primero la distancia, después se le suma la base. `'PE'` seguido de dos ceros, leído como 4 bytes, es `00004550h`.

#### Desafío
Completá de dónde sale la distancia para llegar a la firma `PE`.

#### Pasos
1. Buscá `mov     ebx, [BASE + ___]`.
2. Cambiá `___` por `0x3C`.
3. Tocá **Ejecutar**: EDX = 5A4Dh (`MZ`) y EAX = 4550h (`PE`).

#### Código inicial
```asm
format PE console 4.0
entry inicio
include 'win32a.inc'

BASE    = 0x00400000                    ; aca pone Windows el programa

section '.text' code readable executable
inicio:
        movzx   edx, word [BASE]        ; 'MZ': la firma de DOS
        mov     ebx, [BASE + ___]      ; a que distancia esta la cabecera PE
        add     ebx, BASE               ; su direccion de verdad
        mov     eax, [ebx]              ; 'PE', 0, 0
fin:
        invoke  ExitProcess, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc' 
```

#### Estado esperado
```
EDX = 5A4Dh
EAX = 4550h
```

#### Solución
```asm
format PE console 4.0
entry inicio
include 'win32a.inc'

BASE    = 0x00400000                    ; aca pone Windows el programa

section '.text' code readable executable
inicio:
        movzx   edx, word [BASE]        ; 'MZ': la firma de DOS
        mov     ebx, [BASE + 0x3C]      ; a que distancia esta la cabecera PE
        add     ebx, BASE               ; su direccion de verdad
        mov     eax, [ebx]              ; 'PE', 0, 0
fin:
        invoke  ExitProcess, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc' 
```

#### Al superarla
—¿Cuarenta años con la etiqueta vieja? —dice Nova.

—Por si alguien lo corre en DOS —dice Gheco—. Se llama compatibilidad. Es como el apéndice: no molesta, y ahí está.

#### Imagen
- Una armadura de vidrio con dos etiquetas en el cuello: una antigua de bronce que dice MZ y una moderna que dice PE, unidas por una flecha.
- Nova de Cobre sigue la flecha con el dedo; Gheco mira la etiqueta vieja con una lupa.

### Micro-misión R01-N15-P7 · La dirección a medias

```meta
lugar: La sala de las ventanas
personajes: Nova, Sinapsis
criatura: ogre
carta: RVA | en un PE las direcciones de la cabecera son relativas: dirección de verdad = base + RVA · punto de entrada en PE + 40
recompensa: xp 20, oro 20
```

#### Escena
La etiqueta dice que se entra por la puerta 1000. Nova cuenta mil pasos desde la calle y choca contra una pared. —Mil desde **dónde**, es la pregunta —dice Sinapsis.

#### Gheco sugiere
En un PE, las direcciones de la cabecera son **relativas a la base**. Se llaman **RVA** (*Relative Virtual Address*, dirección virtual relativa). El punto de entrada está en **PE + 40** y vale `1000h`: quiere decir «mil (en hexa) **desde la base**».

La dirección de verdad sale de una suma: base + RVA. La base también está escrita en la cabecera, en **PE + 52**.

#### Desafío
Sumale la base al punto de entrada para que coincida con `inicio`: ECX = 1.

#### Pasos
1. Tocá **Ejecutar**: ECX queda en 0, porque `1000h` no es la dirección de `inicio`.
2. Debajo de `mov     eax, [ebx + 40]`, agregá `add     eax, [ebx + 52]`.
3. Tocá **Ejecutar**: ECX = 1.

#### Código inicial
```asm
format PE console 4.0
entry inicio
include 'win32a.inc'

BASE    = 0x00400000

section '.text' code readable executable
inicio:
        mov     ebx, [BASE + 0x3C]
        add     ebx, BASE               ; EBX = la cabecera PE
        xor     ecx, ecx
        mov     eax, [ebx + 40]         ; el punto de entrada (relativo)
        cmp     eax, inicio             ; es la etiqueta inicio?
        jne     fin
        mov     ecx, 1
fin:
        invoke  ExitProcess, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc' 
```

#### Estado esperado
```
ECX = 1
```

#### Solución
```asm
format PE console 4.0
entry inicio
include 'win32a.inc'

BASE    = 0x00400000

section '.text' code readable executable
inicio:
        mov     ebx, [BASE + 0x3C]
        add     ebx, BASE               ; EBX = la cabecera PE
        xor     ecx, ecx
        mov     eax, [ebx + 40]         ; el punto de entrada (relativo)
        add     eax, [ebx + 52]         ; + la base de la imagen
        cmp     eax, inicio             ; es la etiqueta inicio?
        jne     fin
        mov     ecx, 1
fin:
        invoke  ExitProcess, 0

section '.idata' import data readable
library kernel32, 'KERNEL32.DLL'
include 'api/kernel32.inc' 
```

#### Al superarla
—Mil desde la base —repite Nova, y la puerta aparece donde tenía que estar.

—Así Windows puede mudar un programa entero a otra base sin reescribir la ficha —dice Sinapsis.

#### Imagen
- Un pasillo de vidrio con un cartel que dice BASE y una puerta de luz a lo lejos marcada 1000.
- Nova de Cobre cuenta los pasos desde el cartel; Sinapsis ilumina el camino.

### Micro-misión R01-N15-P8 · El relleno de los 512

```meta
lugar: La sala de las ventanas
personajes: Nova, Gheco
carta: alineación en el archivo | cada sección de un .exe ocupa un múltiplo de 512 bytes · tamaño = cabeceras (PE + 84) + lo que ocupa cada sección (+16)
recompensa: xp 20, oro 20
```

#### Escena
La armadura de Windows hace lo mismo que la de Linux y pesa diez veces más. Nova la sacude, y adentro suena a hueco.

#### Gheco sugiere
La **tabla de secciones** tiene una ficha de **40 bytes** por sección. En **+16** dice cuántos bytes ocupa **en el archivo**, y siempre es un múltiplo de **512**: Windows pide las secciones **alineadas**, y fasm rellena con ceros lo que sobra.

El tamaño del `.exe` es la suma: lo que ocupan las cabeceras (en **PE + 84**) más lo que ocupa cada sección.

#### Desafío
Completá el tamaño de cada ficha para recorrer la tabla y sumar el peso del archivo.

#### Pasos
1. Buscá `add     ebx, ___`, adentro del bucle.
2. Cambiá `___` por `40`: cada ficha de sección mide 40 bytes.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
format PE console 4.0
entry inicio
include 'win32a.inc'

BASE    = 0x00400000

section '.text' code readable executable
inicio:
        mov     ebx, [BASE + 0x3C]
        add     ebx, BASE               ; EBX = la cabecera PE
        mov     eax, [ebx + 84]         ; lo que ocupan todas las cabeceras
        movzx   ecx, word [ebx + 6]     ; cuantas secciones
        movzx   edx, word [ebx + 20]    ; cuanto mide la cabecera opcional
        lea     ebx, [ebx + 24 + edx]   ; EBX = la ficha de la primera seccion
sumar:
        add     eax, [ebx + 16]         ; + lo que ocupa en el archivo
        add     ebx, ___                 ; la ficha siguiente
        loop    sumar

        mov     esi, t_peso
        call    imprimir_cadena
        call    imprimir_dec
        mov     esi, t_bytes
        call    imprimir_cadena
        mov     ebx, 0
        call    salir

section '.data' data readable writeable
t_peso      db 'Mi archivo pesa ', 0
t_bytes     db ' bytes', 13, 10, 0

include 'grimorio/win32.inc' 
```

#### Salida esperada
```
Mi archivo pesa 3584 bytes
```

#### Solución
```asm
format PE console 4.0
entry inicio
include 'win32a.inc'

BASE    = 0x00400000

section '.text' code readable executable
inicio:
        mov     ebx, [BASE + 0x3C]
        add     ebx, BASE               ; EBX = la cabecera PE
        mov     eax, [ebx + 84]         ; lo que ocupan todas las cabeceras
        movzx   ecx, word [ebx + 6]     ; cuantas secciones
        movzx   edx, word [ebx + 20]    ; cuanto mide la cabecera opcional
        lea     ebx, [ebx + 24 + edx]   ; EBX = la ficha de la primera seccion
sumar:
        add     eax, [ebx + 16]         ; + lo que ocupa en el archivo
        add     ebx, 40                 ; la ficha siguiente
        loop    sumar

        mov     esi, t_peso
        call    imprimir_cadena
        call    imprimir_dec
        mov     esi, t_bytes
        call    imprimir_cadena
        mov     ebx, 0
        call    salir

section '.data' data readable writeable
t_peso      db 'Mi archivo pesa ', 0
t_bytes     db ' bytes', 13, 10, 0

include 'grimorio/win32.inc' 
```

#### Al superarla
—Siete bloques de 512 —cuenta Gheco—: dos de cabeceras y cinco secciones, con más aire que metal.

—Por eso hasta el `.exe` más chiquito pesa lo suyo —dice Nova.

#### Imagen
- Una armadura de vidrio abierta en bloques iguales de 512, cada uno con mucho espacio vacío adentro.
- Nova de Cobre golpea un bloque con el nudillo; Gheco escucha el eco.

### Micro-misión R01-N15-P9 · La aguja de 16 bits

```meta
lugar: El costurero de Sinapsis
personajes: Nova, Sinapsis, Gheco
criatura: goblin
carta: coser un ELF a mano | format binary as '' · use32 · org 0x08048000 · la cabecera campo por campo con db, dw y dd
recompensa: xp 25, oro 25
```

#### Escena
Sobre la mesa hay aguja, hilo de luz y ninguna armadura hecha. —Fasm no te va a ayudar —dice Sinapsis—. Va a escribir los bytes que le pidas, y nada más.

#### Gheco sugiere
**`format binary`** le dice a fasm que no arme ningún formato: escribe solo los bytes que le pedís. La cabecera ELF la ponemos **nosotros**, campo por campo, con `db` (1 byte), `dw` (2) y `dd` (4); `8 dup 0` es «el 0, ocho veces» (*dup*, de duplicar). **`org`** dice en qué dirección va a quedar el archivo, para que las etiquetas cuenten desde ahí.

Pero hay una trampa: `format binary` arranca armando órdenes de **16 bits**, como las del 8086. La CPU de 32 las lee torcidas y el programa se cae. Hace falta **`use32`**.

#### Desafío
La armadura está bien cosida, pero con la aguja equivocada. Agregá `use32` para que el programa salude.

#### Pasos
1. Tocá **Ejecutar**: el programa se cae.
2. Debajo de `format binary as ''`, agregá una línea con `use32`.
3. Tocá **Ejecutar**.
4. Mirá la cabecera: cada renglón es un campo de la tabla del nodo.

#### Código inicial
```asm
format binary as ''
org 0x08048000                          ; donde Linux va a poner el archivo

; ---------------- la cabecera ELF (52 bytes) ----------------
cabecera:
        db      0x7F, 'ELF'             ; la firma
        db      1, 1, 1, 0              ; 32 bits, little endian, version 1, sistema 0
        db      8 dup 0                 ; relleno
        dw      2, 3                    ; ejecutable, Intel 386
        dd      1                       ; version
        dd      inicio                  ; EL PUNTO DE ENTRADA
        dd      programa - cabecera     ; donde empiezan las fichas de los segmentos
        dd      0, 0                    ; (secciones y banderas: no hay)
        dw      52, 32, 1               ; tamano de esta cabecera, de cada ficha, y cuantas
        dw      0, 0, 0                 ; (secciones: no hay)

; ---------------- la ficha del unico segmento (32 bytes) ----------------
programa:
        dd      1                       ; tipo 1: cargar en memoria
        dd      0                       ; desde el byte 0 del archivo
        dd      cabecera, cabecera      ; a esta direccion
        dd      tamano, tamano          ; cuantos bytes: en el archivo y en memoria
        dd      5                       ; permisos: 4 (leer) + 1 (ejecutar)
        dd      0x1000                  ; alineacion: una pagina

; ---------------- el codigo y los datos ----------------
inicio:
        mov     eax, 4                  ; write
        mov     ebx, 1
        mov     ecx, mensaje
        mov     edx, largo
        int     0x80
        mov     eax, 1                  ; exit
        xor     ebx, ebx
        int     0x80
mensaje db      'Nova: esta armadura la cosi byte por byte.', 10
largo   =       $ - mensaje

tamano  =       $ - cabecera            ; el archivo entero
```

#### Salida esperada
```
Nova: esta armadura la cosi byte por byte.
```

#### Solución
```asm
format binary as ''
use32
org 0x08048000                          ; donde Linux va a poner el archivo

; ---------------- la cabecera ELF (52 bytes) ----------------
cabecera:
        db      0x7F, 'ELF'             ; la firma
        db      1, 1, 1, 0              ; 32 bits, little endian, version 1, sistema 0
        db      8 dup 0                 ; relleno
        dw      2, 3                    ; ejecutable, Intel 386
        dd      1                       ; version
        dd      inicio                  ; EL PUNTO DE ENTRADA
        dd      programa - cabecera     ; donde empiezan las fichas de los segmentos
        dd      0, 0                    ; (secciones y banderas: no hay)
        dw      52, 32, 1               ; tamano de esta cabecera, de cada ficha, y cuantas
        dw      0, 0, 0                 ; (secciones: no hay)

; ---------------- la ficha del unico segmento (32 bytes) ----------------
programa:
        dd      1                       ; tipo 1: cargar en memoria
        dd      0                       ; desde el byte 0 del archivo
        dd      cabecera, cabecera      ; a esta direccion
        dd      tamano, tamano          ; cuantos bytes: en el archivo y en memoria
        dd      5                       ; permisos: 4 (leer) + 1 (ejecutar)
        dd      0x1000                  ; alineacion: una pagina

; ---------------- el codigo y los datos ----------------
inicio:
        mov     eax, 4                  ; write
        mov     ebx, 1
        mov     ecx, mensaje
        mov     edx, largo
        int     0x80
        mov     eax, 1                  ; exit
        xor     ebx, ebx
        int     0x80
mensaje db      'Nova: esta armadura la cosi byte por byte.', 10
largo   =       $ - mensaje

tamano  =       $ - cabecera            ; el archivo entero
```

#### Al superarla
La armadura se prende de una sola vez, de la cabeza a los pies.

—**Ciento cincuenta y ocho bytes** —dice Sinapsis—. Nadie te la armó. Ni fasm.

#### Imagen
- Una mesa de costura con hilo de luz cian y una armadura pequeña, recién cosida, que se enciende.
- Nova de Cobre levanta la aguja; Sinapsis y Gheco miran asombrados.

### Micro-misión R01-N15-P10 · La armadura más chica del mundo

```meta
lugar: El costurero de Sinapsis
personajes: Nova, Gheco
carta: el ELF mínimo | 52 bytes de cabecera + 32 de una ficha + el código · el campo del punto de entrada: dd inicio
recompensa: xp 25, oro 25
```

#### Escena
—¿Cuánto es lo mínimo? —pregunta Nova, con la aguja todavía en la mano. Gheco saca un dedal.

#### Gheco sugiere
Una armadura que no saluda: solo termina con el **código de salida 42**. Son 84 bytes de fichas y 12 de código.

Le falta un dato: **por dónde se entra**. Es el campo que está después de la versión, y lleva la dirección de la etiqueta del código.

#### Desafío
Completá el punto de entrada para que Linux acepte la armadura y el programa termine con el código 42.

#### Pasos
1. Buscá el renglón `dd      ___`, el del punto de entrada.
2. Cambiá `___` por `inicio`.
3. Tocá **Ejecutar**: el código de salida es 42.

#### Código inicial
```asm
format binary as ''
use32
org 0x08048000

cabecera:
        db      0x7F, 'ELF', 1, 1, 1, 0
        db      8 dup 0
        dw      2, 3                    ; ejecutable, Intel 386
        dd      1                       ; version
        dd      ___                  ; el punto de entrada
        dd      programa - cabecera, 0, 0
        dw      52, 32, 1, 0, 0, 0
programa:
        dd      1, 0, cabecera, cabecera, tamano, tamano, 5, 0x1000
inicio:
        mov     eax, 1                  ; exit(42)
        mov     ebx, 42
        int     0x80
tamano  =       $ - cabecera            ; 84 + 12 = 96 bytes
```

#### Estado esperado
```
código = 42
```

#### Solución
```asm
format binary as ''
use32
org 0x08048000

cabecera:
        db      0x7F, 'ELF', 1, 1, 1, 0
        db      8 dup 0
        dw      2, 3                    ; ejecutable, Intel 386
        dd      1                       ; version
        dd      inicio                  ; el punto de entrada
        dd      programa - cabecera, 0, 0
        dw      52, 32, 1, 0, 0, 0
programa:
        dd      1, 0, cabecera, cabecera, tamano, tamano, 5, 0x1000
inicio:
        mov     eax, 1                  ; exit(42)
        mov     ebx, 42
        int     0x80
tamano  =       $ - cabecera            ; 84 + 12 = 96 bytes
```

#### Al superarla
—**Noventa y seis bytes** —dice Nova—. Entera. Un programa de verdad.

—Cabe en este dedal —dice Gheco—, y sobra lugar.

Para hacerlo en tu compu, con Linux: `fasm2 minimo.asm minimo`, después `chmod +x minimo` (le da permiso de ejecutarse), `./minimo` y `echo $?`, que muestra el 42.

#### Imagen
- Una armadura diminuta y brillante de pie adentro de un dedal, con el número 42 en el pecho.
- Nova de Cobre la mira de cerca, agachada; Gheco sostiene el dedal con las dos manos.

## R01-N16 · Proyecto: el visor de armaduras

```meta
tipo: tema
criatura: orc
padre: R01-N15
precio: 0
temas: arch.binarios
usa: maq.ejecutables, prog.modulos, prog.condicionales, prog.bucles, prog.funciones, err.validacion, maq.llamadas-sistema
```

### Crónica

El Gremio recibe programas de todos los reinos y no sabe si confiar en ellos.

—Antes de abrir un cofre, mirá su etiqueta —dice Sinapsis.

Nova va a armar un **visor**: le das cualquier archivo y te dice qué armadura trae, para qué máquina es, por dónde empieza y qué partes tiene. Y como lo va a escribir una sola vez, va a andar igual en las dos orillas.

### Objetivos

Construir una **herramienta de verdad**: un programa que lee **cualquier archivo** y reconoce si es un ejecutable
**ELF** o **PE**, de **32 o 64 bits**, o un `.EXE` de DOS, y muestra su cabecera. En el camino: abrir, leer y
cerrar archivos, leer uno entero de a pedazos y **no confiar** en lo que dice un archivo ajeno.

### Antes de empezar

- Las cabeceras ELF y PE (el nodo anterior).
- La capa de plataforma (`escribir`, `mostrar_valor`, `terminar`).
- Los bucles, las comparaciones y `leer_linea`.

### Explicación

#### La carpeta de muestras
Tus programas tienen una carpeta **`muestras`** con seis archivos para revisar. Los programas que hay adentro **solo se leen**, no se ejecutan:

| Archivo | Qué es | Bytes |
|---|---|---|
| `muestras/hola32` | un ELF de 32 bits | 183 |
| `muestras/hola64` | un ELF de 64 bits | 245 |
| `muestras/hola32.exe` | un PE de 32 bits | 2048 |
| `muestras/hola64.exe` | un PE de 64 bits | 2048 |
| `muestras/dos.exe` | un `.EXE` de DOS, como los del 8086 | 146 |
| `muestras/nota.txt` | una nota de texto | 102 |

#### Leer un archivo
Un archivo se usa en tres pasos: **abrir, leer y cerrar**. El grimorio tiene una rutina para cada uno, con la misma forma en los dos sistemas:

| Rutina | Recibe | Devuelve en `EAX` | Por dentro (Linux / Windows) |
|---|---|---|---|
| `abrir_archivo` | `ESI` = el nombre, terminado en 0 | el **número de archivo**, o −1 si no pudo | `open` (pedido 5) / `CreateFileA` |
| `leer_archivo` | `EAX` = el número, `EDI` = dónde guardar, `ECX` = cuántos bytes como máximo | cuántos leyó: 0 = no hay más; −1 = error | `read` (3) / `ReadFile` |
| `cerrar_archivo` | `EAX` = el número | — | `close` (6) / `CloseHandle` |

El **número de archivo** es el ticket del guardarropa: el sistema se queda con el archivo y te da un número para pedirle cosas. En Linux se llama *descriptor* (el 0 es el teclado y el 1, la pantalla: los ya abiertos); en Windows, *handle* o manija.

#### Un archivo entero, de a pedazos
¿Y si el archivo es más grande que tu memoria reservada? Se lee **de a pedazos**, en un bucle, hasta que `leer_archivo` devuelva 0. Cada lectura **sigue donde quedó la anterior**: el sistema se acuerda.

Ese lugar de la memoria donde van cayendo los pedazos se llama **buffer** (*almacenamiento intermedio*).

#### Reconocer la armadura
1. **¿Empieza con `7F 'E' 'L' 'F'`?** Es un ELF. Se comparan los 4 bytes de una sola vez: `cmp dword [datos], 0x464C457F` (los mismos bytes, leídos como `dd`).
2. **¿Empieza con `'MZ'`?** Puede ser un PE… o un `.EXE` de DOS. Se lee la distancia de `+0x3C` y se mira si ahí dice `'PE', 0, 0`. Si no, es de DOS.
3. Si no es ninguno, no es un ejecutable.

#### 32 y 64 bits: las mismas ideas en otros lugares
El visor entiende también los formatos de **64 bits**, los de la próxima región. Las ideas son iguales; cambia **dónde están** los campos, porque las direcciones pasan a ocupar 8 bytes (`dq`, *quad word*):

| Campo de ELF | 32 bits | 64 bits |
|---|---|---|
| punto de entrada | `dd` en +24 | **`dq`** en +24 |
| dónde empiezan las fichas de los segmentos | +28 | +32 |
| cuánto mide cada ficha / cuántas hay | +42 / +44 | +54 / +56 |
| en cada ficha: permisos / dirección / bytes | +24 / +8 / +16 | **+4** / +16 / +32 |

| Campo de PE | 32 bits | 64 bits |
|---|---|---|
| marca de la cabecera opcional | `0x10B` | `0x20B` |
| base de la imagen | `dd` en +28 | **`dq`** en +24 |
| máquina | `0x014C` | `0x8664` |

Un `dq` no entra en un registro de 32, así que el visor lo muestra en dos mitades: `0x00000000:0x00400000`.

#### Cuidar los bordes
Un archivo puede ser **cualquier cosa**: un texto, uno roto o uno armado a propósito para engañar. Antes de leer un campo, el visor comprueba que esté **adentro de lo que leyó**:
```asm
        lea     eax, [ebx + 32]         ; hasta donde llega la ficha que voy a leer
        cmp     eax, [leidos]
        ja      fin_elf                 ; se pasa: no la leo
```
Sin esa pregunta, un archivo con una distancia mentirosa en `+0x3C` haría que el visor lea memoria que no le corresponde. **Es la regla número uno de cualquier programa que lee datos de afuera.**

### Código de ejemplo

```asm
; El visor de armaduras, entero. Cambia linux32 por windows32 y anda igual en la otra orilla.
; Proba tambien con: muestras/hola32 - muestras/dos.exe - muestras/nota.txt - main (el propio visor)
include 'plataforma/linux32.inc'

TAM_DATOS = 4096                        ; se leen como mucho los primeros 4 KB (alcanzan para las cabeceras)

seccion_codigo
inicio:
        escribir_linea '== El visor de armaduras de Nova =='
        escribir 'Archivo a revisar: '
        mov     edi, nombre
        mov     ecx, 256
        call    leer_linea
        call    nueva_linea

        ; [1] abrir, leer el comienzo y cerrar (rutinas de archivos del grimorio)
        mov     esi, nombre
        call    abrir_archivo
        cmp     eax, -1
        je      no_abre
        mov     [archivo], eax
        mov     edi, datos
        mov     ecx, TAM_DATOS
        call    leer_archivo
        mov     [leidos], eax
        mov     eax, [archivo]
        call    cerrar_archivo
        mostrar_valor 'Bytes leidos: ', [leidos]
        cmp     dword [leidos], 64
        jl      muy_chico               ; con signo: tambien atrapa el -1 de error

        ; [2] reconocer la firma
        cmp     dword [datos], 0x464C457F       ; 7F 'E' 'L' 'F' en little endian
        je      es_elf
        cmp     word [datos], 'MZ'
        je      es_mz
        escribir_linea 'No es un ejecutable ELF ni PE. Primeros 16 bytes:'
        call    mostrar_16_bytes
        terminar 0

no_abre:
        escribir 'No pude abrir el archivo: '
        mov     esi, nombre
        call    imprimir_cadena
        call    nueva_linea
        terminar 1

muy_chico:
        escribir_linea 'El archivo es demasiado chico para ser un ejecutable.'
        terminar 0

; ============================== ELF ==============================
es_elf:
        escribir_linea 'Formato: ELF (Linux)'
        movzx   eax, word [datos + 18]
        call    mostrar_maquina
        cmp     byte [datos + 4], 2     ; clase: 1 = 32 bits, 2 = 64 bits
        je      elf64

        escribir_linea 'Clase: 32 bits'
        escribir 'Punto de entrada: '
        mov     eax, [datos + 24]
        mov     ecx, 8
        call    imprimir_hex
        call    nueva_linea
        movzx   ebp, word [datos + 44]  ; cuantos segmentos
        mostrar_valor 'Segmentos: ', ebp
        mov     ebx, [datos + 28]       ; donde empiezan
.segmento:
        test    ebp, ebp
        jz      fin_elf
        lea     eax, [ebx + 32]
        cmp     eax, [leidos]
        ja      fin_elf                 ; no leer fuera de lo que trajimos
        escribir '  direccion '
        mov     eax, [datos + ebx + 8]  ; p_vaddr
        mov     ecx, 8
        call    imprimir_hex
        escribir ', '
        mov     eax, [datos + ebx + 16] ; p_filesz
        call    imprimir_dec
        escribir ' bytes, '
        mov     edx, [datos + ebx + 24] ; p_flags
        call    permisos_elf
        call    nueva_linea
        movzx   eax, word [datos + 42]
        add     ebx, eax
        dec     ebp
        jmp     .segmento

elf64:
        escribir_linea 'Clase: 64 bits'
        escribir 'Punto de entrada: '
        mov     eax, [datos + 28]       ; un dq: primero la mitad alta...
        mov     ecx, 8
        call    imprimir_hex
        escribir ':'
        mov     eax, [datos + 24]       ; ...despues la baja
        call    imprimir_hex
        call    nueva_linea
        movzx   ebp, word [datos + 56]  ; en 64 bits los campos estan corridos
        mostrar_valor 'Segmentos: ', ebp
        mov     ebx, [datos + 32]       ; (la mitad baja alcanza: el archivo es chico)
.segmento:
        test    ebp, ebp
        jz      fin_elf
        lea     eax, [ebx + 56]
        cmp     eax, [leidos]
        ja      fin_elf
        escribir '  direccion '
        mov     eax, [datos + ebx + 20] ; p_vaddr (dq en +16): mitad alta
        mov     ecx, 8
        call    imprimir_hex
        escribir ':'
        mov     eax, [datos + ebx + 16] ; mitad baja
        call    imprimir_hex
        escribir ', '
        mov     eax, [datos + ebx + 32] ; p_filesz (dq en +32)
        call    imprimir_dec
        escribir ' bytes, '
        mov     edx, [datos + ebx + 4]  ; en 64 bits los permisos van en +4
        call    permisos_elf
        call    nueva_linea
        movzx   eax, word [datos + 54]
        add     ebx, eax
        dec     ebp
        jmp     .segmento
fin_elf:
        terminar 0

; ============================== MZ / PE ==============================
es_mz:
        mov     ebx, [datos + 0x3C]     ; la distancia a la cabecera PE
        lea     eax, [ebx + 24 + 240]
        cmp     eax, [leidos]
        ja      solo_dos                ; apunta fuera de lo leido: no hay PE
        cmp     dword [datos + ebx], 0x00004550 ; 'P','E',0,0
        jne     solo_dos
        escribir_linea 'Formato: PE (Windows)'
        movzx   eax, word [datos + ebx + 4]
        call    mostrar_maquina
        lea     edi, [ebx + 24]         ; EDI = la cabecera opcional
        cmp     word [datos + edi], 0x20B
        je      pe64
        escribir_linea 'Clase: 32 bits (PE32)'
        escribir 'Base de la imagen: '
        mov     eax, [datos + edi + 28]
        mov     ecx, 8
        call    imprimir_hex
        call    nueva_linea
        jmp     pe_comun
pe64:
        escribir_linea 'Clase: 64 bits (PE32+)'
        escribir 'Base de la imagen: '
        mov     eax, [datos + edi + 28] ; en PE32+ la base es un dq en +24: mitad alta...
        mov     ecx, 8
        call    imprimir_hex
        escribir ':'
        mov     eax, [datos + edi + 24] ; ...y baja
        call    imprimir_hex
        call    nueva_linea
pe_comun:
        escribir 'Punto de entrada (relativo): '
        mov     eax, [datos + edi + 16]
        mov     ecx, 8
        call    imprimir_hex
        call    nueva_linea
        escribir 'Subsistema: '
        cmp     word [datos + edi + 68], 2
        jne     .consola
        escribir_linea 'ventanas (GUI)'
        jmp     .secciones
.consola:
        escribir_linea 'consola'
.secciones:
        movzx   ebp, word [datos + ebx + 6]
        mostrar_valor 'Secciones: ', ebp
        movzx   eax, word [datos + ebx + 20]
        add     edi, eax                ; EDI = la primera seccion
.seccion:
        test    ebp, ebp
        jz      fin_pe
        lea     eax, [edi + 40]
        cmp     eax, [leidos]
        ja      fin_pe
        escribir '  '
        mov     eax, [datos + edi]      ; el nombre: 8 bytes
        mov     dword [nombre_sec], eax
        mov     eax, [datos + edi + 4]
        mov     dword [nombre_sec + 4], eax
        mov     esi, nombre_sec
        call    imprimir_cadena
        escribir ': base + '
        mov     eax, [datos + edi + 12]
        mov     ecx, 8
        call    imprimir_hex
        escribir ', '
        mov     eax, [datos + edi + 8]
        call    imprimir_dec
        escribir ' bytes, '
        mov     edx, [datos + edi + 36]
        mov     al, 'R'
        test    edx, 0x40000000
        call    letra
        mov     al, 'W'
        test    edx, 0x80000000
        call    letra
        mov     al, 'X'
        test    edx, 0x20000000
        call    letra
        call    nueva_linea
        add     edi, 40
        dec     ebp
        jmp     .seccion
fin_pe:
        terminar 0

solo_dos:
        escribir_linea 'Formato: MZ sin cabecera PE: un .EXE de DOS (como los del 8086).'
        terminar 0

; ============================== rutinas ==============================
; mostrar_maquina: EAX = codigo de maquina (ELF o PE)
mostrar_maquina:
        escribir 'Maquina: '
        cmp     eax, 3                  ; ELF: Intel 386
        je      .x86
        cmp     eax, 0x14C              ; PE: Intel 386
        je      .x86
        cmp     eax, 62                 ; ELF: AMD64
        je      .x64
        cmp     eax, 0x8664             ; PE: AMD64
        je      .x64
        escribir 'desconocida, codigo '
        mov     ecx, 4
        call    imprimir_hex
        call    nueva_linea
        ret
.x86:
        escribir_linea 'x86 de 32 bits (Intel 386)'
        ret
.x64:
        escribir_linea 'x86-64 (AMD64)'
        ret

; permisos_elf: EDX = p_flags (4 leer, 2 escribir, 1 ejecutar)
permisos_elf:
        mov     al, 'R'
        test    edx, 4
        call    letra
        mov     al, 'W'
        test    edx, 2
        call    letra
        mov     al, 'X'
        test    edx, 1
        call    letra
        ret

; letra: muestra AL si ZF = 0, o '-' si ZF = 1
letra:
        jnz     .mostrar
        mov     al, '-'
.mostrar:
        mov     [una_letra], al
        mov     esi, una_letra
        call    imprimir_cadena
        ret

; mostrar_16_bytes: los primeros 16 bytes de datos, en hexa
mostrar_16_bytes:
        xor     ebx, ebx
        mov     ecx, 2
.byte:
        movzx   eax, byte [datos + ebx]
        call    imprimir_hex
        escribir ' '
        inc     ebx
        cmp     ebx, 16
        jb      .byte
        call    nueva_linea
        ret

seccion_datos
archivo     dd 0
leidos      dd 0
una_letra   db '?', 0
nombre_sec  db 9 dup 0
nombre      rb 256
datos       rd TAM_DATOS / 4             ; rd: la etiqueta queda de tamano dword
```

### Entrada de ejemplo

```
muestras/hola64.exe
```

### Salida esperada

```
== El visor de armaduras de Nova ==
Archivo a revisar: 
Bytes leidos: 2048
Formato: PE (Windows)
Maquina: x86-64 (AMD64)
Clase: 64 bits (PE32+)
Base de la imagen: 0x00000000:0x00400000
Punto de entrada (relativo): 0x00001000
Subsistema: ventanas (GUI)
Secciones: 3
  .text: base + 0x00001000, 67 bytes, R-X
  .data: base + 0x00002000, 34 bytes, RW-
  .idata: base + 0x00003000, 182 bytes, R--
```

### ¿Para qué sirve?

- `file`, `readelf` y `objdump`, de Linux, son visores como este, con muchos más formatos.
- Todo programa que abre una imagen, un video o un documento hace lo mismo: mira la firma, lee la cabecera y recién después decide. Una foto renombrada a `.txt` sigue siendo una foto: manda la firma, no la extensión.
- La regla de cuidar los bordes vale oro: muchos agujeros de seguridad famosos de los visores de imágenes y de documentos fueron **confiar en un número que venía en el archivo**.

**Para probarlo en tu compu:** guardá el visor como `visor.asm`, con las carpetas `grimorio` y `plataforma` al lado. En Linux, `fasm2 visor.asm visor` y `./visor`; probá con `/bin/ls`. En Windows, cambiá la primera línea a `windows32.inc`, `fasm2 visor.asm visor.exe` y `visor.exe`; probá con `C:\Windows\notepad.exe`.

### Errores habituales

**Orco: confiar en el archivo.** Leer `[datos + ebx]` con un `EBX` que salió del propio archivo, sin comprobar que esté adentro de lo leído: *Segmentation fault*, o algo peor, datos ajenos.

**Esqueleto: el nombre con el Enter adentro.** Si leyeras el nombre con `read` directo, quedaría `nota.txt` más un salto de renglón, y `open` no lo encontraría. `leer_linea` ya saca el Enter.

**Ogro: no preguntar si abrió.** Con −1 en vez de un número de archivo, todo lo que sigue falla y no se sabe por qué.

**Ogro: los campos de 64 bits en el lugar de 32.** Cada formato tiene su tabla.

**Goblin: el buffer de tamaño byte.** `datos rb 4096` deja la etiqueta de tamaño byte, y leer 4 bytes da *operand sizes do not match*. Con `datos rd 4096 / 4` queda de tamaño *dword*.

**Ogro: no cerrar.** El sistema cierra todo cuando el programa termina, pero uno que abre miles de archivos sin cerrarlos se queda sin números.

### Prueba del sello

- ¿Cómo distingue el visor un ELF de un PE? ¿Y un PE de un `.EXE` de DOS?
- ¿Por qué `cmp dword [datos], 0x464C457F` compara la firma `7F 'E' 'L' 'F'`?
- ¿Cómo se lee un archivo entero si no sabés cuánto mide?
- ¿Por qué el visor comprueba que cada campo esté adentro de los bytes que leyó?
- ¿Por qué cambian de lugar los campos entre ELF de 32 y de 64 bits?

### Referencias

- [`elf`](https://man7.org/linux/man-pages/man5/elf.5.html) · el formato de los ejecutables de Linux, campo por campo · el manual de Linux, en inglés
- [El formato PE](https://learn.microsoft.com/es-es/windows/win32/debug/pe-format) · cómo está armado un `.exe` por dentro · Microsoft

### Micro-misión R01-N16-P1 · Abrir el cofre

```meta
lugar: La aduana del Gremio
personajes: Nova, Sinapsis
carta: abrir, leer y cerrar | abrir_archivo (ESI = nombre) → EAX = su número · leer_archivo (EAX, EDI = dónde, ECX = máximo) → EAX = cuántos leyó
recompensa: xp 15, oro 15
```

#### Escena
En la aduana hay una mesa larga y una fila de cofres cerrados. El primero es una cajita con una nota.

#### Gheco sugiere
Un archivo se usa en tres pasos: **abrir, leer, cerrar**. Las tres rutinas vienen en el grimorio.

`abrir_archivo` recibe en **ESI** el nombre y devuelve en EAX un **número de archivo**: es como el ticket del guardarropa. Con ese número se le pide a `leer_archivo`:
- **EAX**: el número;
- **EDI**: dónde guardar lo que lee. A ese lugar se le dice **buffer**;
- **ECX**: cuántos bytes como máximo.

En EAX vuelve cuántos bytes leyó. Acá, la carpeta `muestras` trae archivos para practicar.

#### Desafío
Decile a `leer_archivo` dónde guardar lo que lee, para mostrar la nota.

#### Pasos
1. Buscá `mov     edi, ___`.
2. Cambiá `___` por `datos`, el lugar reservado abajo de todo.
3. Tocá **Ejecutar**.
4. En la pestaña **Sistema** están los tres pedidos: `open`, `read` y `close`.

#### Código inicial
```asm
include 'plataforma/linux32.inc'

seccion_codigo
inicio:
        mov     esi, nombre
        call    abrir_archivo           ; EAX = el numero de archivo
        mov     ebx, eax                ; guardarlo para cerrarlo despues

        mov     edi, ___              ; donde guardar
        mov     ecx, 200                ; como mucho, 200 bytes
        call    leer_archivo            ; EAX = cuantos leyo
        mov     byte [datos + eax], 0   ; el 0 del final, para mostrarlo como texto
        mov     edx, eax

        mov     eax, ebx
        call    cerrar_archivo

        mov     esi, datos
        call    imprimir_cadena
        mostrar_valor 'Bytes leidos: ', edx
        terminar 0

seccion_datos
nombre  db 'muestras/nota.txt', 0
datos   rb 201
```

#### Salida esperada
```
Esto no es un programa: es una nota del Gremio.
Las armaduras de verdad empiezan con MZ o con 7F ELF.
Bytes leidos: 102
```

#### Solución
```asm
include 'plataforma/linux32.inc'

seccion_codigo
inicio:
        mov     esi, nombre
        call    abrir_archivo           ; EAX = el numero de archivo
        mov     ebx, eax                ; guardarlo para cerrarlo despues

        mov     edi, datos              ; donde guardar
        mov     ecx, 200                ; como mucho, 200 bytes
        call    leer_archivo            ; EAX = cuantos leyo
        mov     byte [datos + eax], 0   ; el 0 del final, para mostrarlo como texto
        mov     edx, eax

        mov     eax, ebx
        call    cerrar_archivo

        mov     esi, datos
        call    imprimir_cadena
        mostrar_valor 'Bytes leidos: ', edx
        terminar 0

seccion_datos
nombre  db 'muestras/nota.txt', 0
datos   rb 201
```

#### Al superarla
—Una nota del Gremio —lee Nova—. Y da pistas de lo que viene.

—Abrir, leer, cerrar —dice Sinapsis—. En C se llaman `fopen`, `fread` y `fclose`. Debajo, son estos mismos pedidos.

#### Imagen
- Una mesa de aduana de madera con cofres en fila; de uno chiquito sale una nota de papel iluminada.
- Nova de Cobre lee la nota; Sinapsis sostiene un ticket de luz con un número.

### Micro-misión R01-N16-P2 · El cofre que no está

```meta
lugar: La aduana del Gremio
personajes: Nova, Gheco
criatura: ogre
carta: preguntar si abrió | abrir_archivo devuelve −1 si no pudo · cmp eax, -1 · je no_abre · código de salida 1 = algo falló
recompensa: xp 20, oro 20
```

#### Escena
El viajero jura que dejó un cofre. Nova estira la mano y agarra… aire. Y sigue adelante como si lo tuviera.

#### Gheco sugiere
Si el archivo no existe (o el nombre está mal escrito), `abrir_archivo` devuelve **−1** en vez de un número. Si no preguntás, el programa sigue de largo, lee de un archivo que no hay y muestra cualquier cosa.

Se pregunta **apenas vuelve**: `cmp eax, -1` y `je` a la parte que avisa. Esa parte termina con el **código 1**, que para el sistema quiere decir «algo falló».

#### Desafío
Agregá la pregunta para que, si el archivo no existe, el programa avise y termine con el código 1.

#### Pasos
1. Tocá **Ejecutar**: dice que leyó −1 bytes.
2. Debajo de `call    abrir_archivo`, agregá `cmp     eax, -1`.
3. Debajo, agregá `je      no_abre`.
4. Tocá **Ejecutar**.

#### Código inicial
```asm
include 'plataforma/linux32.inc'

seccion_codigo
inicio:
        mov     esi, nombre
        call    abrir_archivo
        mov     ebx, eax
        mov     edi, datos
        mov     ecx, 200
        call    leer_archivo
        mostrar_valor 'Bytes leidos: ', eax
        mov     eax, ebx
        call    cerrar_archivo
        terminar 0

no_abre:
        escribir 'No pude abrir el archivo: '
        mov     esi, nombre
        call    imprimir_cadena
        call    nueva_linea
        terminar 1

seccion_datos
nombre  db 'muestras/tesoro.txt', 0
datos   rb 200
```

#### Salida esperada
```
No pude abrir el archivo: muestras/tesoro.txt
```

#### Estado esperado
```
código = 1
```

#### Solución
```asm
include 'plataforma/linux32.inc'

seccion_codigo
inicio:
        mov     esi, nombre
        call    abrir_archivo
        cmp     eax, -1
        je      no_abre
        mov     ebx, eax
        mov     edi, datos
        mov     ecx, 200
        call    leer_archivo
        mostrar_valor 'Bytes leidos: ', eax
        mov     eax, ebx
        call    cerrar_archivo
        terminar 0

no_abre:
        escribir 'No pude abrir el archivo: '
        mov     esi, nombre
        call    imprimir_cadena
        call    nueva_linea
        terminar 1

seccion_datos
nombre  db 'muestras/tesoro.txt', 0
datos   rb 200
```

#### Al superarla
—No hay tal cofre —anuncia Nova, y lo anota en la planilla.

—Un error dicho a tiempo vale más que diez respuestas inventadas —dice Gheco.

#### Imagen
- Un estante de aduana con un hueco vacío entre los cofres y un cartel de luz que dice que falta.
- Nova de Cobre anota en una planilla; Gheco señala el hueco.

### Micro-misión R01-N16-P3 · ¿Es de Linux?

```meta
lugar: La aduana del Gremio
personajes: Nova, Sinapsis
carta: reconocer un ELF | cmp dword [datos], 0x464C457F · los 4 bytes 7F 'E' 'L' 'F' de una sola vez
recompensa: xp 20, oro 20
```

#### Escena
Llega un cofre sin etiqueta por fuera. —Da lo mismo cómo se llame —dice Sinapsis—. Mirá los primeros cuatro bytes.

#### Gheco sugiere
La firma de un ELF son los bytes `7F 'E' 'L' 'F'`. En vez de comparar de a uno, se comparan **los cuatro juntos** como un número de 32 bits. Ojo con el orden: en la memoria el primer byte es el de abajo, así que el número es `0x464C457F`.

El buffer se reserva con **`rd 16`** (16 lugares de 4 bytes): así `datos` es de tamaño *dword* y se puede leer de a 4.

El nombre no importa: un archivo se reconoce por su firma, no por su extensión.

#### Desafío
Completá la firma para reconocer que `hola64` es un programa de Linux.

#### Pasos
1. Buscá `cmp     dword [datos], ___`.
2. Cambiá `___` por `0x464C457F`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
include 'plataforma/linux32.inc'

seccion_codigo
inicio:
        mov     esi, nombre
        call    abrir_archivo
        cmp     eax, -1
        je      no_es
        mov     ebx, eax
        mov     edi, datos
        mov     ecx, 64
        call    leer_archivo
        mov     eax, ebx
        call    cerrar_archivo

        cmp     dword [datos], ___       ; 7F 'E' 'L' 'F'
        jne     no_es
        escribir_linea 'Es una armadura de Linux (ELF).'
        cmp     byte [datos + 4], 2     ; la clase: 1 = 32 bits, 2 = 64
        jne     de_32
        escribir_linea 'Clase: 64 bits.'
        terminar 0
de_32:
        escribir_linea 'Clase: 32 bits.'
        terminar 0
no_es:
        escribir_linea 'No es una armadura de Linux.'
        terminar 0

seccion_datos
nombre  db 'muestras/hola64', 0
datos   rd 16
```

#### Salida esperada
```
Es una armadura de Linux (ELF).
Clase: 64 bits.
```

#### Solución
```asm
include 'plataforma/linux32.inc'

seccion_codigo
inicio:
        mov     esi, nombre
        call    abrir_archivo
        cmp     eax, -1
        je      no_es
        mov     ebx, eax
        mov     edi, datos
        mov     ecx, 64
        call    leer_archivo
        mov     eax, ebx
        call    cerrar_archivo

        cmp     dword [datos], 0x464C457F       ; 7F 'E' 'L' 'F'
        jne     no_es
        escribir_linea 'Es una armadura de Linux (ELF).'
        cmp     byte [datos + 4], 2     ; la clase: 1 = 32 bits, 2 = 64
        jne     de_32
        escribir_linea 'Clase: 64 bits.'
        terminar 0
de_32:
        escribir_linea 'Clase: 32 bits.'
        terminar 0
no_es:
        escribir_linea 'No es una armadura de Linux.'
        terminar 0

seccion_datos
nombre  db 'muestras/hola64', 0
datos   rd 16
```

#### Al superarla
—De Linux, y de 64 bits —dice Nova—. ¿Sesenta y cuatro?

Sinapsis no contesta. Pero brilla un poco más fuerte, como cuando sabe algo.

#### Imagen
- Un cofre abierto del que sale un resplandor con las letras ELF y el número 64.
- Nova de Cobre, sorprendida, acerca el guantelete; Sinapsis brilla más de lo normal.

### Micro-misión R01-N16-P4 · Dos que dicen MZ

```meta
lugar: La aduana del Gremio
personajes: Nova, Gheco
carta: PE o DOS | los dos empiezan con 'MZ' · en +0x3C está la distancia a la cabecera nueva · si ahí dice 'PE',0,0 (0x00004550), es de Windows
recompensa: xp 20, oro 20
```

#### Escena
Dos armaduras iguales por fuera, con las mismas letras: **MZ**. Una es de Windows; la otra, de los tiempos del Gólem.

#### Gheco sugiere
`MZ` no alcanza: los `.EXE` de DOS y los de Windows empiezan igual. La diferencia está en la **cabecera nueva**: en `+0x3C` dice a qué distancia está, y ahí los de Windows tienen `'PE'` y dos ceros (leído como 4 bytes, `0x00004550`).

**`[datos + ebx]`** es «el buffer, más la distancia que leí».

#### Desafío
Completá la firma que distingue a un `.exe` de Windows de uno de DOS.

#### Pasos
1. Buscá `cmp     dword [datos + ebx], ___`.
2. Cambiá `___` por `0x00004550`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
include 'plataforma/windows32.inc'

seccion_codigo
inicio:
        mov     esi, nombre
        call    abrir_archivo
        cmp     eax, -1
        je      no_es
        mov     ebx, eax
        mov     edi, datos
        mov     ecx, 4096
        call    leer_archivo
        mov     eax, ebx
        call    cerrar_archivo

        cmp     word [datos], 'MZ'
        jne     no_es
        mov     ebx, [datos + 0x3C]     ; a que distancia esta la cabecera nueva
        cmp     dword [datos + ebx], ___ ; 'P', 'E', 0, 0
        jne     de_dos
        escribir_linea 'Es una armadura de Windows (PE).'
        movzx   eax, word [datos + ebx + 6]
        mostrar_valor 'Secciones: ', eax
        terminar 0
de_dos:
        escribir_linea 'Es un .EXE de DOS.'
        terminar 0
no_es:
        escribir_linea 'No empieza con MZ.'
        terminar 0

seccion_datos
nombre  db 'muestras/hola32.exe', 0
datos   rd 4096 / 4
```

#### Salida esperada
```
Es una armadura de Windows (PE).
Secciones: 3
```

#### Solución
```asm
include 'plataforma/windows32.inc'

seccion_codigo
inicio:
        mov     esi, nombre
        call    abrir_archivo
        cmp     eax, -1
        je      no_es
        mov     ebx, eax
        mov     edi, datos
        mov     ecx, 4096
        call    leer_archivo
        mov     eax, ebx
        call    cerrar_archivo

        cmp     word [datos], 'MZ'
        jne     no_es
        mov     ebx, [datos + 0x3C]     ; a que distancia esta la cabecera nueva
        cmp     dword [datos + ebx], 0x00004550 ; 'P', 'E', 0, 0
        jne     de_dos
        escribir_linea 'Es una armadura de Windows (PE).'
        movzx   eax, word [datos + ebx + 6]
        mostrar_valor 'Secciones: ', eax
        terminar 0
de_dos:
        escribir_linea 'Es un .EXE de DOS.'
        terminar 0
no_es:
        escribir_linea 'No empieza con MZ.'
        terminar 0

seccion_datos
nombre  db 'muestras/hola32.exe', 0
datos   rd 4096 / 4
```

#### Al superarla
—De Windows, con tres secciones —dicta Nova.

—Y lo revisaste **desde** Windows —dice Gheco—. El de Linux lo revisaste desde Linux. Pero podría haber sido al revés: para el visor, un archivo son bytes.

#### Imagen
- Dos armaduras casi iguales con las letras MZ en el cuello; al levantar una solapa, una muestra PE.
- Nova de Cobre levanta la solapa; Gheco compara las dos con una lupa.

### Micro-misión R01-N16-P5 · El cofre mentiroso

```meta
lugar: La aduana del Gremio
personajes: Nova, Sinapsis
criatura: orc
carta: cuidar los bordes | antes de leer [datos + ebx], con EBX sacado del archivo: cmp contra los bytes leídos · ja → no leer
recompensa: xp 25, oro 25
```

#### Escena
El cofre de DOS tiene un papelito que dice: «la otra etiqueta está a 633.473.460 pasos». Nova sale corriendo a buscarla y se cae de la aduana.

#### Gheco sugiere
Un `.EXE` de DOS no tiene cabecera nueva, así que en `+0x3C` hay **cualquier cosa** (acá, un pedazo de código). Si el programa confía en ese número y lee `[datos + ebx]`, se va de la memoria: *Segmentation fault*.

La regla de oro: **un número que vino de un archivo no se usa sin revisarlo**. Antes de leer 4 bytes en la distancia EBX, hay que ver que entren en lo leído:

```asm
        lea     eax, [ebx + 4]  ; hasta dónde llegaría la lectura
        cmp     eax, [leidos]
        ja      de_dos          ; se pasa: no hay cabecera nueva
```
Va `ja` (sin signo), porque una distancia nunca es negativa.

#### Desafío
Agregá las tres líneas que cuidan el borde, para que `dos.exe` se reconozca sin caerse.

#### Pasos
1. Tocá **Ejecutar** y leé qué pasó.
2. Debajo de `mov     ebx, [datos + 0x3C]`, agregá `lea     eax, [ebx + 4]`.
3. Debajo, `cmp     eax, [leidos]`.
4. Debajo, `ja      de_dos`.
5. Tocá **Ejecutar**.

#### Código inicial
```asm
include 'plataforma/linux32.inc'

seccion_codigo
inicio:
        mov     esi, nombre
        call    abrir_archivo
        cmp     eax, -1
        je      no_es
        mov     ebx, eax
        mov     edi, datos
        mov     ecx, 4096
        call    leer_archivo
        mov     [leidos], eax
        mov     eax, ebx
        call    cerrar_archivo

        cmp     word [datos], 'MZ'
        jne     no_es
        mov     ebx, [datos + 0x3C]     ; un numero que dice EL ARCHIVO
        cmp     dword [datos + ebx], 0x00004550
        jne     de_dos
        escribir_linea 'Es una armadura de Windows (PE).'
        terminar 0
de_dos:
        escribir_linea 'Es un .EXE de DOS, como los del Golem.'
        terminar 0
no_es:
        escribir_linea 'No empieza con MZ.'
        terminar 0

seccion_datos
leidos  dd 0
nombre  db 'muestras/dos.exe', 0
datos   rd 4096 / 4
```

#### Salida esperada
```
Es un .EXE de DOS, como los del Golem.
```

#### Solución
```asm
include 'plataforma/linux32.inc'

seccion_codigo
inicio:
        mov     esi, nombre
        call    abrir_archivo
        cmp     eax, -1
        je      no_es
        mov     ebx, eax
        mov     edi, datos
        mov     ecx, 4096
        call    leer_archivo
        mov     [leidos], eax
        mov     eax, ebx
        call    cerrar_archivo

        cmp     word [datos], 'MZ'
        jne     no_es
        mov     ebx, [datos + 0x3C]     ; un numero que dice EL ARCHIVO
        lea     eax, [ebx + 4]
        cmp     eax, [leidos]
        ja      de_dos
        cmp     dword [datos + ebx], 0x00004550
        jne     de_dos
        escribir_linea 'Es una armadura de Windows (PE).'
        terminar 0
de_dos:
        escribir_linea 'Es un .EXE de DOS, como los del Golem.'
        terminar 0
no_es:
        escribir_linea 'No empieza con MZ.'
        terminar 0

seccion_datos
leidos  dd 0
nombre  db 'muestras/dos.exe', 0
datos   rd 4096 / 4
```

#### Al superarla
—Del Gólem —dice Nova, y sonríe: conoce esa letra.

—Una distancia mentirosa es la trampa más vieja —dice Sinapsis—. Visores de fotos, de documentos, de tipografías: a todos les pasó. El tuyo ya está curado.

#### Imagen
- Un cofre antiguo de bronce con un papelito que señala un abismo al borde de la aduana; una baranda de luz aparece justo a tiempo.
- Nova de Cobre frena en la baranda; Sinapsis la sostiene de la capa.

### Micro-misión R01-N16-P6 · De a pedazos

```meta
lugar: La aduana del Gremio
personajes: Nova, Gheco
carta: leer un archivo entero | repetir leer_archivo hasta que devuelva 0 · cada lectura sigue donde quedó la anterior · sumar cada EAX
recompensa: xp 20, oro 20
```

#### Escena
El cofre más grande no entra en la mesa. —Sacalo de a brazadas —dice Gheco—. Y contá.

#### Gheco sugiere
Si el archivo es más grande que el buffer, se lee **de a pedazos**. Cada `leer_archivo` **sigue donde quedó** la anterior, y devuelve cuántos bytes trajo. Cuando devuelve **0**, no hay más.

El bucle: leer, preguntar si se terminó, sumar lo que llegó y volver a leer. Nunca hace falta saber de antemano cuánto mide el archivo.

#### Desafío
Completá el salto que vuelve a leer, para contar todos los bytes de `hola32.exe` de a 512.

#### Pasos
1. Buscá `jmp     ___`, debajo de la suma.
2. Cambiá `___` por `otro_pedazo`.
3. Tocá **Ejecutar**.
4. En la pestaña **Sistema**, contá los `read`: cuatro de 512 y uno de 0.

#### Código inicial
```asm
include 'plataforma/linux32.inc'

seccion_codigo
inicio:
        mov     esi, nombre
        call    abrir_archivo
        mov     ebx, eax                ; EBX = el archivo
        xor     ebp, ebp                ; EBP = el total

otro_pedazo:
        mov     eax, ebx
        mov     edi, pedazo
        mov     ecx, 512
        call    leer_archivo            ; EAX = cuantos llegaron
        cmp     eax, 0
        jle     listo                   ; 0 = no hay mas (o -1 = error)
        add     ebp, eax
        jmp     ___

listo:
        mov     eax, ebx
        call    cerrar_archivo
        mostrar_valor 'Bytes en total: ', ebp
        terminar 0

seccion_datos
nombre  db 'muestras/hola32.exe', 0
pedazo  rb 512
```

#### Salida esperada
```
Bytes en total: 2048
```

#### Solución
```asm
include 'plataforma/linux32.inc'

seccion_codigo
inicio:
        mov     esi, nombre
        call    abrir_archivo
        mov     ebx, eax                ; EBX = el archivo
        xor     ebp, ebp                ; EBP = el total

otro_pedazo:
        mov     eax, ebx
        mov     edi, pedazo
        mov     ecx, 512
        call    leer_archivo            ; EAX = cuantos llegaron
        cmp     eax, 0
        jle     listo                   ; 0 = no hay mas (o -1 = error)
        add     ebp, eax
        jmp     otro_pedazo

listo:
        mov     eax, ebx
        call    cerrar_archivo
        mostrar_valor 'Bytes en total: ', ebp
        terminar 0

seccion_datos
nombre  db 'muestras/hola32.exe', 0
pedazo  rb 512
```

#### Al superarla
—Dos mil cuarenta y ocho —dice Nova, con los brazos cansados.

—En cuatro brazadas —dice Gheco—. Así copia archivos tu compu: una película de 4 GB no entra entera en la memoria, y no hace falta.

#### Imagen
- Un cofre enorme del que salen paquetes de luz iguales, de a uno, hacia una mesa; un contador marca 2048.
- Nova de Cobre carga un paquete; Gheco lleva la cuenta.

### Micro-misión R01-N16-P7 · El sello del Gremio

```meta
lugar: La aduana del Gremio
personajes: Nova, Sinapsis
carta: suma de control | sumar todos los bytes de un archivo · si cambia uno, cambia el sello · lodsb: AL = [ESI], ESI + 1
recompensa: xp 20, oro 20
```

#### Escena
El Gremio quiere saber si alguien abrió un cofre por el camino. —Ponele un sello —dice Sinapsis—. Uno que cambie si cambia **un solo byte**.

#### Gheco sugiere
Una **suma de control** (*checksum*) es la suma de todos los bytes del archivo. Es fácil de calcular, y si alguien toca un byte, el número cambia. Se lee de a pedazos, y cada pedazo se suma byte por byte.

**`lodsb`** trae en AL el byte de `[ESI]` y avanza ESI. Antes hay que poner EAX en 0: si no, arriba de AL queda basura y se suma también.

#### Desafío
Completá qué registro hay que sumarle al sello en cada vuelta.

#### Pasos
1. Buscá `add     ebp, ___`, adentro de `sumar`.
2. Cambiá `___` por `eax`, que tiene el byte.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
include 'plataforma/linux32.inc'

seccion_codigo
inicio:
        mov     esi, nombre
        call    abrir_archivo
        mov     ebx, eax
        xor     ebp, ebp                ; EBP = el sello
otro_pedazo:
        mov     eax, ebx
        mov     edi, pedazo
        mov     ecx, 512
        call    leer_archivo
        cmp     eax, 0
        jle     listo
        mov     ecx, eax                ; cuantos bytes hay que sumar
        mov     esi, pedazo
        cld
sumar:
        xor     eax, eax                ; limpio, para que solo quede el byte
        lodsb
        add     ebp, ___
        loop    sumar
        jmp     otro_pedazo
listo:
        mov     eax, ebx
        call    cerrar_archivo
        escribir 'Sello del Gremio: '
        mov     eax, ebp
        mov     ecx, 8
        call    imprimir_hex
        call    nueva_linea
        terminar 0

seccion_datos
nombre  db 'muestras/nota.txt', 0
pedazo  rb 512
```

#### Salida esperada
```
Sello del Gremio: 0x0000225E
```

#### Solución
```asm
include 'plataforma/linux32.inc'

seccion_codigo
inicio:
        mov     esi, nombre
        call    abrir_archivo
        mov     ebx, eax
        xor     ebp, ebp                ; EBP = el sello
otro_pedazo:
        mov     eax, ebx
        mov     edi, pedazo
        mov     ecx, 512
        call    leer_archivo
        cmp     eax, 0
        jle     listo
        mov     ecx, eax                ; cuantos bytes hay que sumar
        mov     esi, pedazo
        cld
sumar:
        xor     eax, eax                ; limpio, para que solo quede el byte
        lodsb
        add     ebp, eax
        loop    sumar
        jmp     otro_pedazo
listo:
        mov     eax, ebx
        call    cerrar_archivo
        escribir 'Sello del Gremio: '
        mov     eax, ebp
        mov     ecx, 8
        call    imprimir_hex
        call    nueva_linea
        terminar 0

seccion_datos
nombre  db 'muestras/nota.txt', 0
pedazo  rb 512
```

#### Al superarla
Un sello de lacre cian se estampa sobre la nota.

—Para un descuido, alcanza —dice Sinapsis—. Para alguien con malas intenciones, no: dos cambios se pueden compensar. Para eso están los sellos fuertes, como SHA-256.

#### Imagen
- Una nota de papel con un sello de lacre de luz cian que muestra un número en hexadecimal.
- Nova de Cobre presiona el sello; Sinapsis vigila los bytes que pasan en fila.

### Micro-misión R01-N16-P8 · Los permisos corridos

```meta
lugar: La aduana del Gremio
personajes: Nova, Sinapsis, Gheco
criatura: ogre
carta: ELF de 64 bits | las mismas ideas en otros lugares · en cada ficha, los permisos están en +4 (en 32 bits, en +24)
recompensa: xp 25, oro 25
```

#### Escena
El último cofre del día es `hola64`. El visor lo abre, muestra las direcciones bien… y dice que los permisos son un disparate.

#### Gheco sugiere
En 64 bits las direcciones miden 8 bytes, y los campos de la ficha **cambiaron de lugar**. Este visor lee la dirección (+16) y el tamaño (+32) donde corresponde, pero busca los **permisos** en **+24**, que es donde están en 32 bits. En un ELF de 64, están en **+4**.

Los bits son los mismos: 4 leer, 2 escribir, 1 ejecutar.

#### Desafío
Corregí la distancia de los permisos para que el visor diga `R-X` en el código y `RW-` en los datos.

#### Pasos
1. Tocá **Ejecutar** y mirá los permisos.
2. Buscá `mov     edx, [datos + ebx + 24]`.
3. Cambiá `24` por `4`.
4. Tocá **Ejecutar**.

#### Código inicial
```asm
include 'plataforma/linux32.inc'

seccion_codigo
inicio:
        mov     esi, nombre
        call    abrir_archivo
        cmp     eax, -1
        je      no_abre
        mov     ebx, eax
        mov     edi, datos
        mov     ecx, 4096
        call    leer_archivo
        mov     [leidos], eax
        mov     eax, ebx
        call    cerrar_archivo

        movzx   ebp, word [datos + 56]  ; cuantos segmentos (en 64 bits: +56)
        mostrar_valor 'Segmentos: ', ebp
        mov     ebx, [datos + 32]       ; donde empiezan las fichas (+32)
segmento:
        test    ebp, ebp
        jz      fin_visor
        lea     eax, [ebx + 56]         ; cada ficha mide 56 bytes
        cmp     eax, [leidos]
        ja      fin_visor               ; cuidar el borde

        escribir '  direccion '
        mov     eax, [datos + ebx + 16] ; la mitad baja de la direccion
        mov     ecx, 8
        call    imprimir_hex
        escribir ', '
        mov     eax, [datos + ebx + 32] ; cuantos bytes
        call    imprimir_dec
        escribir ' bytes, '
        mov     edx, [datos + ebx + 24] ; los permisos
        mov     al, 'R'
        test    edx, 4
        call    letra
        mov     al, 'W'
        test    edx, 2
        call    letra
        mov     al, 'X'
        test    edx, 1
        call    letra
        call    nueva_linea

        add     ebx, 56
        dec     ebp
        jmp     segmento
fin_visor:
        terminar 0
no_abre:
        escribir_linea 'No pude abrir el archivo.'
        terminar 1

; letra: muestra AL si el bit estaba prendido (ZF = 0), o un guion si no
letra:
        jnz     .mostrar
        mov     al, '-'
.mostrar:
        mov     [una_letra], al
        mov     esi, una_letra
        call    imprimir_cadena
        ret

seccion_datos
leidos      dd 0
una_letra   db '?', 0
nombre      db 'muestras/hola64', 0
datos       rd 4096 / 4
```

#### Salida esperada
```
Segmentos: 2
  direccion 0x00400000, 212 bytes, R-X
  direccion 0x004010D4, 33 bytes, RW-
```

#### Solución
```asm
include 'plataforma/linux32.inc'

seccion_codigo
inicio:
        mov     esi, nombre
        call    abrir_archivo
        cmp     eax, -1
        je      no_abre
        mov     ebx, eax
        mov     edi, datos
        mov     ecx, 4096
        call    leer_archivo
        mov     [leidos], eax
        mov     eax, ebx
        call    cerrar_archivo

        movzx   ebp, word [datos + 56]  ; cuantos segmentos (en 64 bits: +56)
        mostrar_valor 'Segmentos: ', ebp
        mov     ebx, [datos + 32]       ; donde empiezan las fichas (+32)
segmento:
        test    ebp, ebp
        jz      fin_visor
        lea     eax, [ebx + 56]         ; cada ficha mide 56 bytes
        cmp     eax, [leidos]
        ja      fin_visor               ; cuidar el borde

        escribir '  direccion '
        mov     eax, [datos + ebx + 16] ; la mitad baja de la direccion
        mov     ecx, 8
        call    imprimir_hex
        escribir ', '
        mov     eax, [datos + ebx + 32] ; cuantos bytes
        call    imprimir_dec
        escribir ' bytes, '
        mov     edx, [datos + ebx + 4]  ; los permisos
        mov     al, 'R'
        test    edx, 4
        call    letra
        mov     al, 'W'
        test    edx, 2
        call    letra
        mov     al, 'X'
        test    edx, 1
        call    letra
        call    nueva_linea

        add     ebx, 56
        dec     ebp
        jmp     segmento
fin_visor:
        terminar 0
no_abre:
        escribir_linea 'No pude abrir el archivo.'
        terminar 1

; letra: muestra AL si el bit estaba prendido (ZF = 0), o un guion si no
letra:
        jnz     .mostrar
        mov     al, '-'
.mostrar:
        mov     [una_letra], al
        mov     esi, una_letra
        call    imprimir_cadena
        ret

seccion_datos
leidos      dd 0
una_letra   db '?', 0
nombre      db 'muestras/hola64', 0
datos       rd 4096 / 4
```

#### Al superarla
—Código con candado, datos con lápiz —lee Nova—. El visor está completo.

El inspector del Gremio lo cuelga al lado de la puerta: desde hoy, ningún cofre entra sin pasar por ahí.

El visor entero, con los formatos de Windows y los de 32 bits, está en el **Código de ejemplo** de este nodo. Probalo con las seis muestras… y con `main`: se revisa a sí mismo.

#### Imagen
- El visor terminado: un arco de luz por el que pasan cofres y que proyecta sus partes con sus permisos.
- Nova de Cobre, orgullosa, al lado del arco; Sinapsis y Gheco lo prueban con el último cofre.

## R01-N17 · Jefe: el Dragón de las Dos Caras

```meta
tipo: jefe
criatura: dragon
padre: R01-N16
precio: 0
insignia: Sello del Dragón de las Dos Caras
insignia_descripcion: Venciste al Dragón de las Dos Caras: escribiste un juego entero de 32 bits una sola vez, y corre en Linux y en Windows.
temas: prog.matematica-azar
usa: prog.modulos, prog.bucles, prog.condicionales, prog.entrada, prog.funciones, err.validacion, alg.busqueda, maq.banderas
```

### Crónica

En el último anillo duerme un dragón con **dos cabezas**. Una mira hacia la orilla de Linux; la otra, hacia la de Windows. Cada una habla su idioma, y si le contestás en el de la otra, te quema.

—No se lo vence peleando —dice Sinapsis—. Se lo vence **jugando**. En el Gólem construiste un Oráculo que adivinaba números. Traelo. El mismo juego, escrito una vez, para las dos caras. Con colores, y con un azar que se pueda repetir, para que nadie diga que hiciste trampa.

### Objetivos

Armar un **juego completo** de consola que corre en los dos sistemas: el **Oráculo de la Constelación** (adivinar un
número del 1 al 100 en 7 intentos). Junta todo lo de la región: decisiones y bucles, rutinas, leer y validar
números y la capa de plataforma. Y suma dos cosas nuevas: **números al azar** con semilla y **colores** en la consola.

### Antes de empezar

- La capa de plataforma y sus macros.
- Leer y validar un número; `CF` como respuesta de «sí o no».
- `div` con `EDX` en 0, y las comparaciones con signo.
- Del 8086: el Oráculo del Gólem.

### Explicación

#### Del 8086 a acá
| | El Oráculo del Gólem (DOS) | El de la Constelación |
|---|---|---|
| Colores | `int 10h` con un atributo | Linux: **códigos ANSI** · Windows: **`SetConsoleTextAttribute`** |
| Azar | el reloj de la BIOS (`int 1Ah`) | un **generador** propio, con semilla del reloj del sistema |
| Leer un número | `leer_numero` de 16 bits | `leer_numero` de la plataforma |
| Sistemas | uno | dos, con el mismo código |

#### El azar es una cuenta
La CPU no sabe «tirar un dado» como necesitamos. Lo que se usa es un **generador pseudoaleatorio**: una cuenta que, repetida, da números que **parecen** al azar (*pseudo* es «falso»). El nuestro es el clásico de la biblioteca de C:
```
semilla = semilla × 1103515245 + 12345        (se queda con los 32 bits de abajo)
```
Con eso, la rutina `azar` de la plataforma toma los bits de **arriba** (los de abajo son poco variados), divide por N y se queda con el **resto**: un número entre 0 y N − 1.

La **semilla** es el punto de partida, y **la misma semilla da siempre la misma serie**. Parece un defecto y es una ventaja: se puede repetir una partida, probar el juego y saber que nadie hizo trampa. Para que cada partida sea distinta, la semilla sale del reloj.

| Rutina de la plataforma | Qué hace |
|---|---|
| `elegir_semilla` | recibe en `EAX` la semilla |
| `azar` | recibe en `EAX` un N y devuelve en `EAX` un número de 0 a N − 1 |
| `semilla_del_reloj` | devuelve en `EAX` un número que cambia con el tiempo |
| `leer_numero` | lee un renglón y devuelve el número en `EAX`; `CF = 1` si no era un número |
| `poner_color` | recibe en `AL` el color de lo que se escriba desde ahí |

> Para contraseñas y claves, este azar **no sirve**: quien descubre la semilla, descubre todo. Los sistemas tienen otro para eso (`getrandom` en Linux, `BCryptGenRandom` en Windows).

#### Colores: la misma idea, dos idiomas
- **Linux** (y las terminales modernas) entiende **códigos ANSI**: textos que empiezan con el byte 27 (*escape*) y que la terminal **obedece** en vez de mostrar. `27, '[1;36m'` pone cian brillante y `27, '[0m'` vuelve a lo normal.
- **Windows** tiene una función, `SetConsoleTextAttribute(manija, atributo)`, donde el atributo suma 1 (azul), 2 (verde), 4 (rojo) y 8 (brillante). Cian brillante es 1 + 2 + 8 = 11.

La plataforma esconde la diferencia en **`poner_color`**, con el color en `AL`: 0 normal, 1 rojo, 2 verde, 3 amarillo, 4 azul, 5 magenta, 6 cian y 7 blanco. Eso es una capa de plataforma haciendo su trabajo: **misma pregunta, dos respuestas por dentro**.

Y solo pone colores **si la salida es una pantalla**. Si la mandás a un archivo (`./oraculo > partida.txt`), los códigos lo ensuciarían: por eso primero pregunta (`ioctl` en Linux, `GetConsoleMode` en Windows).

#### Cómo se vence a un dragón
Un dragón es un programa grande hecho de piezas chicas. Se lo divide:
1. pedir la semilla;
2. pensar el secreto: `azar(100) + 1`;
3. pedir un intento y **validarlo**: si no es un número, o está fuera de 1 a 100, avisar y **no contarlo**;
4. comparar y responder «más alto» o «más bajo»;
5. ganar, o perder al séptimo;
6. preguntar si jugar otra vez… y **volver a empezar de cero**.

### Código de ejemplo

```asm
; El Oraculo de la Constelacion. Cambia linux32 por windows32: el mismo juego, en la otra orilla.
include 'plataforma/linux32.inc'

INTENTOS = 7
MAXIMO   = 100

NORMAL   = 0                            ; los colores de poner_color
ROJO     = 1
VERDE    = 2
AMARILLO = 3
CIAN     = 6

seccion_codigo
inicio:
        mov     al, CIAN
        call    poner_color
        escribir_linea '== El Oraculo de la Constelacion =='
        mov     al, NORMAL
        call    poner_color

        ; [1] la semilla del azar: un numero elegido, o el reloj
        escribir 'Semilla (Enter = al azar): '
        call    leer_numero
        jnc     usar_semilla            ; escribio un numero: partidas repetibles
        call    semilla_del_reloj       ; si no: cada partida distinta
usar_semilla:
        call    elegir_semilla

nueva_partida:
        ; [2] pensar el numero secreto
        mov     eax, MAXIMO
        call    azar                    ; 0 .. 99
        inc     eax                     ; 1 .. 100
        mov     [secreto], eax
        mov     dword [intento], 0
        call    nueva_linea
        escribir 'Pense un numero del 1 al '
        mov     eax, MAXIMO
        call    imprimir_dec
        escribir '. Tenes '
        mov     eax, INTENTOS
        call    imprimir_dec
        escribir_linea ' intentos.'

pedir:
        ; [3] pedir un intento (y validarlo)
        mov     eax, [intento]
        inc     eax
        escribir 'Intento '
        call    imprimir_dec
        escribir ': '
        call    leer_numero
        jc      no_es_numero
        cmp     eax, 1
        jl      fuera_de_rango
        cmp     eax, MAXIMO
        jg      fuera_de_rango
        inc     dword [intento]

        ; [4] comparar con el secreto
        cmp     eax, [secreto]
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
        cmp     dword [intento], INTENTOS
        jb      pedir

        ; [5] se terminaron los intentos
        mov     al, ROJO
        call    poner_color
        escribir 'Se terminaron los intentos. Era el '
        mov     eax, [secreto]
        call    imprimir_dec
        escribir_linea '.'
        jmp     otra_vez

no_es_numero:
        escribir_linea '  Eso no es un numero (no cuenta como intento).'
        jmp     pedir
fuera_de_rango:
        escribir_linea '  Tiene que ser del 1 al 100 (no cuenta como intento).'
        jmp     pedir

gano:
        mov     al, VERDE
        call    poner_color
        escribir 'Adivinaste en '
        mov     eax, [intento]
        call    imprimir_dec
        escribir_linea ' intentos!'

otra_vez:
        ; [6] jugar otra vez
        mov     al, NORMAL
        call    poner_color
        escribir 'Jugar otra vez? (s/n): '
        mov     edi, respuesta
        mov     ecx, 8
        call    leer_linea
        mov     al, [respuesta]
        or      al, 0x20                ; 'S' -> 's'
        cmp     al, 's'
        je      nueva_partida
        call    nueva_linea
        escribir_linea 'Hasta la proxima, Nova.'
        terminar 0

seccion_datos
secreto     dd 0
intento     dd 0
respuesta   rb 8
```

### Entrada de ejemplo

```
2026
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
== El Oraculo de la Constelacion ==
Semilla (Enter = al azar): 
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
Hasta la proxima, Nova.
```

### ¿Para qué sirve?

- `srand(semilla)` y `rand()` de C son exactamente `elegir_semilla` y `azar`. `random.seed(2026)` en Python hace lo mismo.
- Los juegos con mundos que se arman solos guardan **la semilla**, no el mundo: con ese número, el mismo mapa vuelve a aparecer en cualquier compu.
- Separar lo que cambia de lo que no cambia es lo que permite que un juego salga en varias consolas.

**Para jugarlo en tu compu:** guardalo como `oraculo.asm`, con las carpetas `grimorio` y `plataforma` al lado. En Linux: `fasm2 oraculo.asm oraculo` y `./oraculo`. En Windows, con `windows32.inc` en la primera línea: `fasm2 oraculo.asm oraculo.exe` y `oraculo.exe`. Ahí vas a ver los colores en tu propia consola.

### Errores habituales

**Ogro: `div` sin limpiar `EDX`.** En `azar`, el resto es el número al azar. Con `EDX` sucio, el cociente no entra y el programa se cae.

**Ogro: la semilla que no cambia.** Si el juego usa siempre la misma, siempre piensa el mismo número.

**Troll: el intento inválido que cuenta.** Si se suma el intento **antes** de validar, escribir `hola` gasta uno. Primero se valida, después se cuenta.

**Ogro: la segunda partida que arranca por la mitad.** Al volver a empezar, hay que volver a poner **todo** en su valor inicial.

**Ogro: cuando se termina la entrada.** Si cortás la entrada en medio de una partida (Ctrl+D en Linux), este Oráculo pide y pide para siempre: `leer_linea` devuelve un renglón vacío, que no es un número. Lo vamos a resolver cuando lo mudemos a 64 bits.

### Prueba del sello

- ¿Por qué la misma semilla da siempre la misma serie? ¿Para qué sirve eso?
- ¿De dónde sale la semilla cuando apretás Enter?
- ¿Cómo pone colores Linux? ¿Y Windows? ¿En qué archivo está esa diferencia?
- ¿Qué partes del juego son iguales en los dos sistemas y cuáles no?
- ¿Por qué adivinar un número del 1 al 100 nunca necesita más de 7 intentos, si se prueba siempre el medio?

### Referencias

- [Generador lineal congruencial](https://es.wikipedia.org/wiki/Generador_lineal_congruencial) · la cuenta que hace el azar de `azar` · Wikipedia
- [Los códigos de la consola](https://man7.org/linux/man-pages/man4/console_codes.4.html) · colores y movimientos del cursor · el manual de Linux, en inglés
- [`SetConsoleTextAttribute`](https://learn.microsoft.com/es-es/windows/console/setconsoletextattribute) · los colores en Windows · Microsoft

### Micro-misión R01-N17-P1 · El dado del dragón

```meta
lugar: El último anillo
personajes: Nova, Sinapsis
criatura: ogre
carta: azar con div | resto de dividir por N = un número de 0 a N − 1 · xor edx, edx antes del div · + 1 para que empiece en 1
recompensa: xp 20, oro 20
```

#### Escena
La primera cabeza abre un ojo y empuja un dado de piedra. —Tirá —dice—. Pero si el dado explota, perdés.

El dado explota.

#### Gheco sugiere
El azar de un programa es **una cuenta**. Se parte de un número, la **semilla**; se lo multiplica por uno enorme y se le suma otro; el resultado es la semilla nueva. Después se divide por las caras del dado y se usa el **resto**: dividir por 6 deja un resto de 0 a 5.

El resto queda en EDX. Pero `div` divide **EDX:EAX**: si EDX trae basura, el cociente no entra y el programa se cae. Antes va **`xor edx, edx`**.

#### Desafío
Limpiá EDX antes de dividir para que el dado dé un número de 1 a 6.

#### Pasos
1. Tocá **Ejecutar**: el programa se cae en la división.
2. Arriba de `div     ecx`, agregá `xor     edx, edx`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     edx, 2026               ; EDX venia con otra cosa
        mov     eax, [semilla]
        imul    eax, eax, 1103515245    ; la cuenta del azar
        add     eax, 12345
        mov     [semilla], eax          ; la semilla nueva
        shr     eax, 16                 ; los bits de arriba son mas variados

        mov     ecx, 6                  ; un dado de 6 caras
        div     ecx                     ; EDX = el resto: 0 a 5
        inc     edx                     ; 1 a 6
        mov     [dado], edx

        mov     esi, t_dado
        call    imprimir_cadena
        mov     eax, [dado]
        call    imprimir_dec
        mov     ebx, 0
        call    salir

segment readable writeable
semilla     dd 7
dado        dd 0
t_dado      db 'Salio el ', 0

include 'grimorio/linux32.inc' 
```

#### Salida esperada
```
Salio el 1
```

#### Solución
```asm
format ELF executable 3
entry inicio

segment readable executable
inicio:
        mov     edx, 2026               ; EDX venia con otra cosa
        mov     eax, [semilla]
        imul    eax, eax, 1103515245    ; la cuenta del azar
        add     eax, 12345
        mov     [semilla], eax          ; la semilla nueva
        shr     eax, 16                 ; los bits de arriba son mas variados

        mov     ecx, 6                  ; un dado de 6 caras
        xor     edx, edx
        div     ecx                     ; EDX = el resto: 0 a 5
        inc     edx                     ; 1 a 6
        mov     [dado], edx

        mov     esi, t_dado
        call    imprimir_cadena
        mov     eax, [dado]
        call    imprimir_dec
        mov     ebx, 0
        call    salir

segment readable writeable
semilla     dd 7
dado        dd 0
t_dado      db 'Salio el ', 0

include 'grimorio/linux32.inc' 
```

#### Al superarla
El dado rueda y se queda quieto. El dragón acerca un ojo, desconfiado.

—No hay magia —dice Sinapsis—. Hay una cuenta que no se deja adivinar a simple vista.

#### Imagen
- Un dragón enorme de dos cabezas, una de piedra y otra de vidrio, con un dado de piedra luminoso entre las garras.
- Nova de Cobre tira el dado; Sinapsis flota detrás.

### Micro-misión R01-N17-P2 · La noche que se repite

```meta
lugar: La taberna del último anillo
personajes: Nova, Gheco
carta: la semilla | la misma semilla da la misma serie · elegir_semilla (EAX = semilla) · azar (EAX = N) → 0 a N − 1
recompensa: xp 20, oro 20
```

#### Escena
—Anoche me ganaste con trampa —dice la segunda cabeza—. Quiero ver **los mismos** dados otra vez.

Nova se queda helada. ¿Cómo se repite el azar?

#### Gheco sugiere
La capa de plataforma ya trae el generador en dos rutinas: **`elegir_semilla`** recibe en EAX el punto de partida y **`azar`** recibe en EAX cuántas posibilidades hay y devuelve un número desde 0.

Como es una cuenta, **la misma semilla da siempre la misma serie**. La noche de los dados se jugó con la semilla **7**: alcanza con volver a ponerla. Los juegos que arman mundos solos hacen lo mismo: guardan la semilla, no el mundo.

#### Desafío
Poné la semilla de anoche para que los cinco dados se repitan.

#### Pasos
1. Buscá `mov     eax, ___`, arriba de `elegir_semilla`.
2. Cambiá `___` por `7`.
3. Tocá **Ejecutar**.
4. Probá con otra semilla: cambian los cinco. Volvé a poner el 7.

#### Código inicial
```asm
include 'plataforma/windows32.inc'

seccion_codigo
inicio:
        mov     eax, ___
        call    elegir_semilla

        escribir 'Los dados de anoche:'
        mov     ebx, 5                  ; cinco tiros
tirar:
        escribir ' '
        mov     eax, 6
        call    azar                    ; 0 a 5
        inc     eax                     ; 1 a 6
        call    imprimir_dec
        dec     ebx
        jnz     tirar
        call    nueva_linea
        terminar 0
```

#### Salida esperada
```
Los dados de anoche: 1 3 3 1 6
```

#### Solución
```asm
include 'plataforma/windows32.inc'

seccion_codigo
inicio:
        mov     eax, 7
        call    elegir_semilla

        escribir 'Los dados de anoche:'
        mov     ebx, 5                  ; cinco tiros
tirar:
        escribir ' '
        mov     eax, 6
        call    azar                    ; 0 a 5
        inc     eax                     ; 1 a 6
        call    imprimir_dec
        dec     ebx
        jnz     tirar
        call    nueva_linea
        terminar 0
```

#### Al superarla
La segunda cabeza los cuenta uno por uno. —Son los mismos —gruñe—. No hubo trampa.

—Con la misma semilla, la misma noche —dice Gheco—. Y en las dos orillas.

#### Imagen
- Una mesa de taberna con cinco dados brillantes en fila y, encima, la misma fila repetida como un eco de luz.
- Nova de Cobre señala los dados; la cabeza de vidrio del dragón los cuenta; Gheco sonríe.

### Micro-misión R01-N17-P3 · El fuego de colores

```meta
lugar: El último anillo
personajes: Nova, Sinapsis
carta: poner_color | AL = 0 normal, 1 rojo, 2 verde, 3 amarillo, 6 cian · Linux lo hace con códigos ANSI y Windows con una función · al terminar, volver a 0
recompensa: xp 20, oro 20
```

#### Escena
Cada cabeza respira fuego de un color distinto. —Contestanos —dicen a la vez—, cada una en su idioma.

#### Gheco sugiere
Para escribir con color, Linux manda un **código ANSI** (un texto que empieza con el byte 27 y que la terminal obedece en vez de mostrar) y Windows llama a `SetConsoleTextAttribute`. La plataforma esconde la diferencia en **`poner_color`**: el color va en **AL**, y vale para todo lo que se escriba después.

Los colores tienen número: 0 es el normal, 1 rojo, **2 verde**, 3 amarillo, 6 cian. Acá les pusimos nombre con constantes.

#### Desafío
Hacé que «Adivinaste!» salga en **verde**, y que AL quede en 2 al llegar a `fin:`.

#### Pasos
1. Buscá `mov     al, ___`.
2. Cambiá `___` por `VERDE`.
3. Tocá **Ejecutar** y mirá el color en la pestaña **Consola**.
4. Probá con `windows32.inc` en la primera línea: mismo color, otro pedido en la pestaña **Sistema**.

#### Código inicial
```asm
include 'plataforma/linux32.inc'

NORMAL   = 0
ROJO     = 1
VERDE    = 2
AMARILLO = 3

seccion_codigo
inicio:
        mov     al, ___
        call    poner_color             ; desde aca, todo sale de ese color
        escribir_linea 'Adivinaste!'
fin:
        mov     al, NORMAL              ; dejar la consola como estaba
        call    poner_color
        terminar 0
```

#### Salida esperada
```
Adivinaste!
```

#### Estado esperado
```
AL = 2
```

#### Solución
```asm
include 'plataforma/linux32.inc'

NORMAL   = 0
ROJO     = 1
VERDE    = 2
AMARILLO = 3

seccion_codigo
inicio:
        mov     al, VERDE
        call    poner_color             ; desde aca, todo sale de ese color
        escribir_linea 'Adivinaste!'
fin:
        mov     al, NORMAL              ; dejar la consola como estaba
        call    poner_color
        terminar 0
```

#### Al superarla
Las dos cabezas se miran, desconcertadas: les contestaron a las dos, con las mismas palabras.

—Una pregunta, dos respuestas por dentro —dice Sinapsis—. Para eso es la capa.

#### Imagen
- El dragón de dos cabezas rodeado de un fuego verde que sale igual de las dos bocas.
- Nova de Cobre, iluminada de verde, con el guantelete abierto; Sinapsis une las dos cabezas con un hilo de luz.

### Micro-misión R01-N17-P4 · El intento robado

```meta
lugar: El último anillo
personajes: Nova, Gheco
criatura: troll
carta: primero validar, después contar | jc (no era un número) va ANTES de inc dword [intento] · lo que no vale, no cuenta
recompensa: xp 20, oro 20
```

#### Escena
—Te quedan menos intentos —dice la primera cabeza. —¡Si escribí mal uno! —protesta Nova. —Lo escribiste, lo conté —dice el dragón, y se ríe por las dos bocas.

#### Gheco sugiere
`leer_numero` (de la plataforma) devuelve el número en EAX y prende **CF** si lo escrito no era un número. El programa pregunta con `jc`.

El problema es el **orden**: `inc dword [intento]` está **antes** de la pregunta, así que `hola` también gasta un intento. Primero se **valida**; recién cuando el intento es bueno, se **cuenta**.

#### Desafío
Mové `inc dword [intento]` para que solo cuenten los números: con `hola`, `50` y `75`, son 2 intentos.

#### Pasos
1. Tocá **Ejecutar**: cuenta 3.
2. Borrá la línea `inc     dword [intento]` que está debajo de `call    leer_numero`… o mejor, cortala.
3. Pegala debajo de `jc      no_vale`.
4. Tocá **Ejecutar**: cuenta 2.

#### Código inicial
```asm
include 'plataforma/linux32.inc'

seccion_codigo
inicio:
        mov     ebx, 3                  ; tres renglones del teclado
pedir:
        call    leer_numero             ; CF = 1 si no era un numero
        inc     dword [intento]
        jc      no_vale
        mostrar_valor 'Intento con el ', eax
        jmp     siguiente
no_vale:
        escribir_linea 'Eso no es un numero (no cuenta).'
siguiente:
        dec     ebx
        jnz     pedir

        mostrar_valor 'Intentos usados: ', [intento]
        terminar 0

seccion_datos
intento     dd 0
```

#### Entrada
```
hola
50
75
```

#### Salida esperada
```
Eso no es un numero (no cuenta).
Intento con el 50
Intento con el 75
Intentos usados: 2
```

#### Solución
```asm
include 'plataforma/linux32.inc'

seccion_codigo
inicio:
        mov     ebx, 3                  ; tres renglones del teclado
pedir:
        call    leer_numero             ; CF = 1 si no era un numero
        jc      no_vale
        inc     dword [intento]
        mostrar_valor 'Intento con el ', eax
        jmp     siguiente
no_vale:
        escribir_linea 'Eso no es un numero (no cuenta).'
siguiente:
        dec     ebx
        jnz     pedir

        mostrar_valor 'Intentos usados: ', [intento]
        terminar 0

seccion_datos
intento     dd 0
```

#### Al superarla
—Dos —admite el dragón, de mala gana.

`inc` no toca CF, así que el `jc` de abajo igual andaba: el programa parecía bien. —Los errores de orden son los más callados —dice Gheco.

#### Imagen
- Un marcador de piedra con muescas de luz; una de ellas se borra sola mientras el dragón se tapa la boca con una garra.
- Nova de Cobre señala la muesca robada; Gheco sostiene la planilla de intentos.

### Micro-misión R01-N17-P5 · El Oráculo al revés

```meta
lugar: El último anillo
personajes: Nova, Sinapsis
carta: búsqueda binaria | probar siempre el medio: (desde + hasta) / 2 · cada respuesta descarta la mitad · de 1 a 100, nunca más de 7
recompensa: xp 20, oro 20
```

#### Escena
—Ahora al revés —dice la segunda cabeza—. **Yo** pienso un número del 1 al 100 y **vos** lo adivinás. Tenés siete.

Nova sonríe. Con siete le sobra.

#### Gheco sugiere
El truco se llama **búsqueda binaria**: probar siempre **el medio** de lo que queda. Con cada respuesta se descarta la mitad: 100, 50, 25, 13, 7, 4, 2, 1. Por eso nunca hacen falta más de **7** intentos.

El medio es `(desde + hasta) / 2`. Dividir por 2 un número sin signo es correr los bits **un lugar a la derecha**: `shr eax, 1`.

El dragón responde `+` (es más alto), `-` (más bajo) o `=` (acertaste). Pensó el **73**.

#### Desafío
Completá el corrimiento para que Nova pruebe siempre el medio.

#### Pasos
1. Buscá `shr     eax, ___`.
2. Cambiá `___` por `1`.
3. Tocá **Ejecutar**.

#### Código inicial
```asm
include 'plataforma/linux32.inc'

seccion_codigo
inicio:
        mov     dword [desde], 1
        mov     dword [hasta], 100
probar:
        mov     eax, [desde]
        add     eax, [hasta]
        shr     eax, ___                  ; el medio
        mov     [medio], eax
        inc     dword [intentos]
        escribir 'Es el '
        call    imprimir_dec
        escribir '? '

        mov     edi, respuesta
        mov     ecx, 8
        call    leer_linea
        call    nueva_linea
        cmp     byte [respuesta], '+'
        je      mas_alto
        cmp     byte [respuesta], '-'
        je      mas_bajo
        mostrar_valor 'Lo adivine! Intentos: ', [intentos]
        terminar 0
mas_alto:
        mov     eax, [medio]
        inc     eax
        mov     [desde], eax            ; queda la mitad de arriba
        jmp     probar
mas_bajo:
        mov     eax, [medio]
        dec     eax
        mov     [hasta], eax            ; queda la mitad de abajo
        jmp     probar

seccion_datos
desde       dd 0
hasta       dd 0
medio       dd 0
intentos    dd 0
respuesta   rb 8
```

#### Entrada
```
+
-
+
+
+
=
```

#### Salida esperada
```
Es el 50? 
Es el 75? 
Es el 62? 
Es el 68? 
Es el 71? 
Es el 73? 
Lo adivine! Intentos: 6
```

#### Solución
```asm
include 'plataforma/linux32.inc'

seccion_codigo
inicio:
        mov     dword [desde], 1
        mov     dword [hasta], 100
probar:
        mov     eax, [desde]
        add     eax, [hasta]
        shr     eax, 1                  ; el medio
        mov     [medio], eax
        inc     dword [intentos]
        escribir 'Es el '
        call    imprimir_dec
        escribir '? '

        mov     edi, respuesta
        mov     ecx, 8
        call    leer_linea
        call    nueva_linea
        cmp     byte [respuesta], '+'
        je      mas_alto
        cmp     byte [respuesta], '-'
        je      mas_bajo
        mostrar_valor 'Lo adivine! Intentos: ', [intentos]
        terminar 0
mas_alto:
        mov     eax, [medio]
        inc     eax
        mov     [desde], eax            ; queda la mitad de arriba
        jmp     probar
mas_bajo:
        mov     eax, [medio]
        dec     eax
        mov     [hasta], eax            ; queda la mitad de abajo
        jmp     probar

seccion_datos
desde       dd 0
hasta       dd 0
medio       dd 0
intentos    dd 0
respuesta   rb 8
```

#### Al superarla
—**Setenta y tres** —dice Nova, sin apuro.

Las dos cabezas se quedan con la boca abierta.

—Con veinte preguntas, encontrás uno entre un millón —dice Sinapsis—. Así busca una base de datos con índice.

#### Imagen
- Una regla de luz del 1 al 100 que se parte por la mitad una y otra vez hasta dejar encendido el 73.
- Nova de Cobre señala el 73, tranquila; las dos cabezas del dragón, boquiabiertas.

### Micro-misión R01-N17-P6 · El corazón de las dos caras

```meta
lugar: El último anillo
personajes: Nova, Sinapsis, Gheco
criatura: dragon
carta: volver a empezar de cero | al empezar otra partida se reinicia TODO lo que cambia: el secreto y los intentos · mov dword [intento], 0
recompensa: xp 40, oro 40
item: Moneda de Dos Caras
```

#### Escena
El dragón juega la primera partida y pierde. Pide la revancha. Nova acepta, escribe su primer número… y el juego le dice que va por el **intento 5**.

#### Gheco sugiere
El Oráculo está casi entero: semilla, secreto, validación, colores y la pregunta de jugar otra vez. Pero `[intento]` **sigue con el valor de la partida anterior**: al volver a `nueva_partida` se piensa un secreto nuevo, pero la cuenta no arranca de 0.

(`jnc`, el contrario de `jc`, salta si CF es 0: en la semilla, «si escribió un número, usalo».)

Todo lo que cambia durante una partida hay que ponerlo en su valor inicial **al empezar cada una**, no solo la primera vez. Se hace justo después de guardar el secreto: `mov dword [intento], 0`.

#### Desafío
Reiniciá la cuenta al empezar cada partida. Con la semilla 2026, las dos partidas se ganan.

#### Pasos
1. Tocá **Ejecutar**: la revancha empieza en el intento 5.
2. Debajo de `mov     [secreto], eax`, agregá `mov     dword [intento], 0`.
3. Tocá **Ejecutar**.
4. Cambiá `linux32.inc` por `windows32.inc` y jugá en la otra orilla: el mismo juego, los mismos secretos.

#### Código inicial
```asm
include 'plataforma/linux32.inc'

INTENTOS = 7
MAXIMO   = 100

NORMAL   = 0
ROJO     = 1
VERDE    = 2
AMARILLO = 3

seccion_codigo
inicio:
        escribir_linea '== El Oraculo de la Constelacion =='
        escribir_linea 'Semilla (Enter = al azar):'
        call    leer_numero
        jnc     usar_semilla            ; escribio un numero: se puede repetir
        call    semilla_del_reloj       ; si no: cada partida, distinta
usar_semilla:
        call    elegir_semilla

nueva_partida:
        mov     eax, MAXIMO
        call    azar                    ; 0 a 99
        inc     eax                     ; 1 a 100
        mov     [secreto], eax
        escribir_linea 'Pense un numero del 1 al 100.'

pedir:
        call    leer_numero
        jc      no_vale
        cmp     eax, 1
        jl      no_vale
        cmp     eax, MAXIMO
        jg      no_vale
        inc     dword [intento]
        push    eax
        escribir 'Intento '
        mov     eax, [intento]
        call    imprimir_dec
        pop     eax
        cmp     eax, [secreto]
        je      gano
        jl      es_mas_alto
        mov     cl, AMARILLO
        call    con_color
        escribir_linea ': mas bajo.'
        jmp     siguiente
es_mas_alto:
        mov     cl, AMARILLO
        call    con_color
        escribir_linea ': mas alto.'
siguiente:
        mov     cl, NORMAL
        call    con_color
        cmp     dword [intento], INTENTOS
        jb      pedir
        mov     cl, ROJO
        call    con_color
        mostrar_valor 'Se terminaron los intentos. Era el ', [secreto]
        jmp     otra_vez

no_vale:
        escribir_linea 'Tiene que ser un numero del 1 al 100 (no cuenta).'
        jmp     pedir

gano:
        mov     cl, VERDE
        call    con_color
        escribir_linea ': adivinaste!'

otra_vez:
        mov     cl, NORMAL
        call    con_color
        escribir_linea 'Jugar otra vez? (s/n)'
        mov     edi, respuesta
        mov     ecx, 8
        call    leer_linea
        cmp     byte [respuesta], 's'
        je      nueva_partida
        escribir_linea 'Hasta la proxima, Nova.'
        terminar 0

; con_color: CL = el color (no cambia ningun registro)
con_color:
        push    eax
        mov     al, cl
        call    poner_color
        pop     eax
        ret

seccion_datos
secreto     dd 0
intento     dd 0
respuesta   rb 8
```

#### Entrada
```
2026
50
75
hola
94
89
s
50
59
n
```

#### Salida esperada
```
== El Oraculo de la Constelacion ==
Semilla (Enter = al azar):
Pense un numero del 1 al 100.
Intento 1: mas alto.
Intento 2: mas alto.
Tiene que ser un numero del 1 al 100 (no cuenta).
Intento 3: mas bajo.
Intento 4: adivinaste!
Jugar otra vez? (s/n)
Pense un numero del 1 al 100.
Intento 1: mas alto.
Intento 2: adivinaste!
Jugar otra vez? (s/n)
Hasta la proxima, Nova.
```

#### Solución
```asm
include 'plataforma/linux32.inc'

INTENTOS = 7
MAXIMO   = 100

NORMAL   = 0
ROJO     = 1
VERDE    = 2
AMARILLO = 3

seccion_codigo
inicio:
        escribir_linea '== El Oraculo de la Constelacion =='
        escribir_linea 'Semilla (Enter = al azar):'
        call    leer_numero
        jnc     usar_semilla            ; escribio un numero: se puede repetir
        call    semilla_del_reloj       ; si no: cada partida, distinta
usar_semilla:
        call    elegir_semilla

nueva_partida:
        mov     eax, MAXIMO
        call    azar                    ; 0 a 99
        inc     eax                     ; 1 a 100
        mov     [secreto], eax
        mov     dword [intento], 0
        escribir_linea 'Pense un numero del 1 al 100.'

pedir:
        call    leer_numero
        jc      no_vale
        cmp     eax, 1
        jl      no_vale
        cmp     eax, MAXIMO
        jg      no_vale
        inc     dword [intento]
        push    eax
        escribir 'Intento '
        mov     eax, [intento]
        call    imprimir_dec
        pop     eax
        cmp     eax, [secreto]
        je      gano
        jl      es_mas_alto
        mov     cl, AMARILLO
        call    con_color
        escribir_linea ': mas bajo.'
        jmp     siguiente
es_mas_alto:
        mov     cl, AMARILLO
        call    con_color
        escribir_linea ': mas alto.'
siguiente:
        mov     cl, NORMAL
        call    con_color
        cmp     dword [intento], INTENTOS
        jb      pedir
        mov     cl, ROJO
        call    con_color
        mostrar_valor 'Se terminaron los intentos. Era el ', [secreto]
        jmp     otra_vez

no_vale:
        escribir_linea 'Tiene que ser un numero del 1 al 100 (no cuenta).'
        jmp     pedir

gano:
        mov     cl, VERDE
        call    con_color
        escribir_linea ': adivinaste!'

otra_vez:
        mov     cl, NORMAL
        call    con_color
        escribir_linea 'Jugar otra vez? (s/n)'
        mov     edi, respuesta
        mov     ecx, 8
        call    leer_linea
        cmp     byte [respuesta], 's'
        je      nueva_partida
        escribir_linea 'Hasta la proxima, Nova.'
        terminar 0

; con_color: CL = el color (no cambia ningun registro)
con_color:
        push    eax
        mov     al, cl
        call    poner_color
        pop     eax
        ret

seccion_datos
secreto     dd 0
intento     dd 0
respuesta   rb 8
```

#### Al superarla
La revancha termina bien, y el dragón hace algo que nadie le había visto: **las dos cabezas se miran**. Nunca habían hablado el mismo idioma. Se acomodan una al lado de la otra, se enroscan alrededor del anillo y se duermen.

Nova se gana el **Sello del Dragón de las Dos Caras**.

Las ocho luces del guantelete brillan juntas por primera vez, y no se apagan. El cobre se pone tibio. Después, caliente.

—Sinapsis… —dice Nova, mirándose la mano—. ¿Qué me pasa?

—Que ya no entrás en treinta y dos bits —dice Sinapsis, muy bajito—. Vamos. Lo que sigue hay que verlo desde más arriba.

#### Imagen
- El dragón de dos cabezas dormido y enroscado alrededor del último anillo, con las dos cabezas juntas, en paz.
- Nova de Cobre en primer plano se mira el guantelete: las ocho luces brillan con una luz blanca azulada que empieza a subirle por el brazo.
- Sinapsis y Gheco la miran, iluminados por esa luz; arriba, una estrella a punto de estallar.
