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
