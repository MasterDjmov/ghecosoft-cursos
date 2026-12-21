# RAMA R04 · Los Poderes de la Estrella: hacer muchas cosas a la vez

```meta
tipo: tronco
posicion: 4
```

## R04-N01 · CPUID: Nova consulta sus poderes

```meta
tipo: tema
criatura: hidra
padre: R03-N16
precio: 0
temas: maq.vectorial
usa: maq.bibliotecas, maq.convenciones, maq.registros, maq.memoria
```

### Crónica

Donde termina la Red de los Reinos hay una escalera de luz, y arriba, una cúpula de cristal: **el Observatorio de los Poderes**.

Desde adentro llega un barullo enorme. Son dieciséis voces que gritan la misma palabra, cada una a su tiempo.

—¿Qué es eso? —pregunta Nova.

—La **Hidra Vectorial** —dice Sinapsis—. Tiene muchas cabezas y todas quieren hacer lo mismo. Vas a tener que hablarles a todas juntas.

—¿Y yo puedo?

—No sé —dice Sinapsis—. Yo no adivino. **Preguntale a tu núcleo.** Él sabe con qué poderes naciste.

### Objetivos

Usar la orden **`CPUID`**, con la que la CPU cuenta quién la fabricó, cómo se llama y qué sabe hacer. Leer esas respuestas **bit por bit** y elegir, con ellas, qué camino puede tomar un programa.

### Antes de empezar

- `printf` en Linux (libc) y en Windows (`MSVCRT.DLL`).
- Las convenciones de 64 bits: `RBX` se le devuelve intacto a quien te llamó.
- Los bits de un número: cada uno vale 0 o 1, y se cuentan desde la derecha, empezando en el 0.

### Explicación

#### Por qué hay que preguntar
Todas las CPU de PC entienden las órdenes que venimos usando. Pero cada tanto los fabricantes suman órdenes nuevas, y una máquina vieja no las conoce. Si un programa usa una orden que la CPU no tiene, el sistema lo corta: *instrucción ilegal*.

Por eso los programas que quieren ir rápido hacen dos pasos: **primero preguntan, después usan**.

#### `CPUID`: la ficha de la CPU
**`CPUID`** viene de *CPU identification*, identificación de la CPU. Es una orden sin datos al lado. Antes de darla, se pone en `EAX` **el número de la pregunta**; en los manuales, a cada pregunta se la llama **hoja** (*leaf*), como las hojas de una ficha.

```asm
        mov     eax, 0          ; la hoja 0: ¿quien te fabrico?
        cpuid                   ; contesta en EAX, EBX, ECX y EDX
```

| `EAX`, antes | Qué contesta |
|---|---|
| `0` | en `EAX`, la última hoja que existe; en `EBX`, `EDX` y `ECX`, el **fabricante** (12 letras) |
| `1` | en `ECX` y `EDX`, los poderes clásicos, uno por bit |
| `7`, con `ECX = 0` | en `EBX`, poderes más nuevos |
| `80000002h` a `80000004h` | el **nombre** del procesador, de a 16 letras |

No es una llamada al sistema: es la CPU hablando de sí misma. Por eso esta parte es **idéntica en Linux y en Windows**; lo único que cambia es cómo se imprime.

#### Del 8086 a acá
El 8086 no tenía `CPUID`: apareció en los años 90. En 64 bits está siempre, así que no hace falta comprobar que exista.

#### El fabricante llega en un orden raro
Son 12 letras: 4 en `EBX`, 4 en `EDX` y 4 en `ECX`, **en ese orden**. No es alfabético, y hay que respetarlo:

```asm
        mov     dword [fabricante + 0], ebx
        mov     dword [fabricante + 4], edx
        mov     dword [fabricante + 8], ecx
```

Una CPU Intel contesta `GenuineIntel` y una AMD, `AuthenticAMD`. **La del tablero** es de mentira y contesta `Constelacion`. En tu compu va a salir la tuya.

#### Un poder, un bit
En las hojas 1 y 7, cada bit es una pregunta de sí o no. Los que vamos a usar en esta región:

| Poder | Qué permite | Hoja | Registro | Bit |
|---|---|---|---|---|
| SSE | juntar 4 números con coma | 1 | `EDX` | 25 |
| SSE2 | juntar 16 bytes | 1 | `EDX` | 26 |
| SSE4.2 | más órdenes del mismo tamaño | 1 | `ECX` | 20 |
| AVX | registros del doble de ancho | 1 | `ECX` | 28 |
| AVX2 | juntar 32 bytes | 7 | `EBX` | 5 |

En los dos nodos que siguen vas a ver cada uno de estos poderes en acción. Por ahora alcanza con saber leerlos.

#### `BT`: mirar un solo bit
**`bt`** (*bit test*, probar un bit) copia el bit que le digas en la bandera de acarreo, `CF`:
```asm
        bt      ecx, 28         ; CF = el bit 28 de ECX
        jnc     .no_tiene       ; CF = 0: no lo tiene
```
`jnc` es «saltar si no hay acarreo», o sea, si el bit valía 0.

#### Cuidado con `RBX`
`CPUID` **escribe en los cuatro registros**, y uno es `EBX`. En las dos convenciones, `RBX` hay que devolverlo como estaba. Toda función que use `CPUID` lo guarda al entrar y lo devuelve al salir.

### Código de ejemplo

```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbx                     ; CPUID pisa EBX: se guarda

        mov     eax, 0                  ; hoja 0: el fabricante
        cpuid
        mov     dword [fabricante + 0], ebx
        mov     dword [fabricante + 4], edx
        mov     dword [fabricante + 8], ecx
        lea     rdi, [f_quien]
        lea     rsi, [fabricante]
        xor     eax, eax
        call    printf

        mov     eax, 1                  ; hoja 1: los poderes clasicos
        cpuid
        lea     rsi, [t_no]
        lea     rdx, [t_si]
        bt      ecx, 28                 ; ¿AVX?
        cmovc   rsi, rdx                ; si CF = 1, el texto es «si»
        lea     rdi, [f_avx]
        xor     eax, eax
        call    printf

        xor     eax, eax
        pop     rbx
        ret

section '.data' writeable
fabricante  db 13 dup 0                 ; 12 letras y el 0 del final
f_quien     db 'Me fabrico: %s', 10, 0
f_avx       db 'AVX: %s', 10, 0
t_si        db 'si', 0
t_no        db 'no', 0

section '.note.GNU-stack'
```

### Salida esperada

```
Me fabrico: Constelacion
AVX: si
```

### ¿Para qué sirve?

Un reproductor de video, un juego o una biblioteca como NumPy traen varias versiones de la misma cuenta. Al arrancar preguntan con `CPUID` y eligen la más rápida que esa máquina entiende. Así, el mismo programa anda en una compu vieja y vuela en una nueva.

**Para hacerlo en tu compu:** el mismo programa, con *Para la compu*. La salida va a ser distinta: es **tu** CPU la que contesta. En Linux podés comparar con `lscpu`; en Windows, con *Administrador de tareas → Rendimiento → CPU*.

**Si venís de C:** gcc tiene `__builtin_cpu_supports("avx2")`, que por dentro hace esto mismo.

### Errores habituales

**Ogro: olvidarse de `RBX`.** El programa anda, y más adelante quien te llamó encuentra basura en su `RBX`. No avisa: aparece como algo rarísimo en otro lado.

**Ogro: el fabricante mezclado.** El orden es `EBX`, `EDX`, `ECX`. Con el orden «natural», las letras salen cambiadas de lugar.

**Goblin: la variable de bytes.** `mov [fabricante + 4], edx` da *operand sizes do not match*, porque la etiqueta se declaró con `db`. Va `mov dword [fabricante + 4], edx`.

**Ogro: la hoja 7 sin poner `ECX` en 0.** Esa hoja tiene subhojas, y el número va en `ECX`. Si quedó con otra cosa, contesta otra pregunta.

### Prueba del sello

- ¿Qué se pone en `EAX` antes de `CPUID`?
- ¿En qué orden llegan las 12 letras del fabricante?
- ¿Qué hace `bt ecx, 28` y dónde queda la respuesta?
- ¿Por qué hay que guardar `RBX`?
- ¿Por qué un programa pregunta antes de usar AVX2?

### Micro-misión R04-N01-P1 · ¿Quién te hizo?

```meta
lugar: El Observatorio de los Poderes
personajes: Supernova, Sinapsis
carta: CPUID | la CPU cuenta de sí misma: la pregunta va en EAX y contesta en EAX, EBX, ECX y EDX
recompensa: xp 20, oro 20
```

#### Escena
En el centro de la cúpula hay un espejo. Nova se para enfrente y ve su propio núcleo latiendo. —¿Quién te hizo? —pregunta. El espejo se queda esperando.

#### Gheco sugiere
La pregunta ya está puesta: `mov eax, 0` es la **hoja 0**, «¿quién te fabricó?». Falta **hacerla**.

La orden que le pregunta a la CPU es **`cpuid`** (*CPU identification*, identificación de la CPU). Va sola, sin nada al lado. Contesta en `EBX`, `EDX` y `ECX`, 4 letras en cada uno; los tres renglones que siguen las guardan en la memoria.

La CPU del tablero es de mentira, así que tiene un fabricante de mentira.

#### Desafío
Hacele la pregunta a la CPU.

#### Pasos
1. Buscá el `___` que está abajo de `mov eax, 0`.
2. Cambialo por `cpuid`.
3. Ejecutá: aparece quién la fabricó.
4. Con *Paso a paso*, mirá cómo cambian cuatro registros con una sola orden.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbx                     ; CPUID pisa EBX: se guarda

        mov     eax, 0                  ; la hoja 0: ¿quien te fabrico?
        ___
        mov     dword [fabricante + 0], ebx
        mov     dword [fabricante + 4], edx
        mov     dword [fabricante + 8], ecx

        lea     rdi, [formato]
        lea     rsi, [fabricante]
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
fabricante  db 13 dup 0                 ; 12 letras y el 0 del final
formato     db 'Me fabrico: %s', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Me fabrico: Constelacion
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbx                     ; CPUID pisa EBX: se guarda

        mov     eax, 0                  ; la hoja 0: ¿quien te fabrico?
        cpuid
        mov     dword [fabricante + 0], ebx
        mov     dword [fabricante + 4], edx
        mov     dword [fabricante + 8], ecx

        lea     rdi, [formato]
        lea     rsi, [fabricante]
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
fabricante  db 13 dup 0                 ; 12 letras y el 0 del final
formato     db 'Me fabrico: %s', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Doce letras aparecen escritas en el cristal. —Constelacion —lee Nova—. Lo tenía adentro desde siempre. —Las mejores respuestas —dice Sinapsis— están ahí. Hay que saber la pregunta.

#### Imagen
- Interior de un observatorio con cúpula de cristal; Supernova frente a un espejo alto donde se ve su núcleo brillante y doce letras de luz.
- Sinapsis atrás, con su ojo redondo encendido.

### Micro-misión R04-N01-P2 · El orden raro

```meta
lugar: El Observatorio de los Poderes
personajes: Supernova, Gheco
criatura: ogre
carta: EBX, EDX, ECX | el orden de las 12 letras del fabricante: no es alfabético
recompensa: xp 20, oro 20
```

#### Escena
—Me fabricó… ¿**Consciontela**? —lee Gheco, ladeando la cabeza—. Eso no existe.

#### Gheco sugiere
Las letras están todas, pero en desorden. Son tres grupos de 4, y llegan así: el primero en `EBX`, el segundo en **`EDX`** y el tercero en **`ECX`**.

El número que se suma a `fabricante` es el **lugar**: `+ 0` es el principio, `+ 4`, después de las primeras 4 letras, y `+ 8`, al final.

#### Desafío
Guardá cada grupo en su lugar.

#### Pasos
1. Ejecutá y leé cómo sale la palabra.
2. En el renglón de `[fabricante + 4]`, cambiá `ecx` por `edx`.
3. En el de `[fabricante + 8]`, cambiá `edx` por `ecx`.
4. Ejecutá de nuevo.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbx

        mov     eax, 0
        cpuid
        mov     dword [fabricante + 0], ebx
        mov     dword [fabricante + 4], ecx
        mov     dword [fabricante + 8], edx

        lea     rdi, [formato]
        lea     rsi, [fabricante]
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
fabricante  db 13 dup 0
formato     db 'Me fabrico: %s', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Me fabrico: Constelacion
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

        mov     eax, 0
        cpuid
        mov     dword [fabricante + 0], ebx
        mov     dword [fabricante + 4], edx
        mov     dword [fabricante + 8], ecx

        lea     rdi, [formato]
        lea     rsi, [fabricante]
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
fabricante  db 13 dup 0
formato     db 'Me fabrico: %s', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
—¿Y por qué ese orden? —pregunta Gheco. —Porque alguien lo decidió así hace treinta años —dice Nova— y desde entonces todos lo respetan. Hay cosas que se deducen y cosas que se miran en la tabla.

#### Imagen
- Tres bloques de cristal con cuatro letras cada uno flotan sobre las manos de Supernova; ella cambia de lugar el segundo y el tercero.
- Gheco los mira con la cabeza ladeada.

### Micro-misión R04-N01-P3 · El nombre completo

```meta
lugar: El Observatorio de los Poderes
personajes: Supernova, Sinapsis
carta: hojas 80000002h a 80000004h | el nombre del procesador, 16 letras en cada una
recompensa: xp 20, oro 20
```

#### Escena
—Eso es quién te hizo —dice Sinapsis—. ¿Y cómo te **llamás**? El espejo tiene tres hojas más, y el nombre está repartido entre las tres.

#### Gheco sugiere
El nombre es largo: hasta 48 letras. Viene en **tres hojas** seguidas, `80000002h`, `80000003h` y `80000004h`, con 16 letras cada una. Acá el orden es el natural: `EAX`, `EBX`, `ECX`, `EDX`.

El bucle lleva en `R12` el número de hoja y en `R13`, dónde se escribe. Las dos cosas tienen que avanzar en cada vuelta: `R13` ya suma 16, y a `R12` le falta pasar **a la hoja siguiente**.

#### Desafío
Hacé que cada vuelta pregunte por la hoja que sigue.

#### Pasos
1. Buscá `___     r12d`.
2. Cambiá `___` por `inc`: suma 1.
3. Ejecutá: tiene que salir el nombre entero.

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

        mov     r12d, 80000002h         ; la primera hoja del nombre
        lea     r13, [nombre]           ; donde se escribe
.hoja:  mov     eax, r12d
        cpuid
        mov     dword [r13 + 0], eax    ; 16 letras: 4 en cada registro
        mov     dword [r13 + 4], ebx
        mov     dword [r13 + 8], ecx
        mov     dword [r13 + 12], edx
        add     r13, 16
        ___     r12d                    ; la hoja que sigue
        cmp     r12d, 80000004h
        jbe     .hoja                   ; hasta la ultima, inclusive

        lea     rdi, [formato]
        lea     rsi, [nombre]
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
nombre      db 49 dup 0                 ; 48 letras y el 0 del final
formato     db 'Me llamo: %s', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Me llamo: Supernova de la Constelacion, 16 nanobots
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

        mov     r12d, 80000002h         ; la primera hoja del nombre
        lea     r13, [nombre]           ; donde se escribe
.hoja:  mov     eax, r12d
        cpuid
        mov     dword [r13 + 0], eax    ; 16 letras: 4 en cada registro
        mov     dword [r13 + 4], ebx
        mov     dword [r13 + 8], ecx
        mov     dword [r13 + 12], edx
        add     r13, 16
        inc     r12d                    ; la hoja que sigue
        cmp     r12d, 80000004h
        jbe     .hoja                   ; hasta la ultima, inclusive

        lea     rdi, [formato]
        lea     rsi, [nombre]
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
nombre      db 49 dup 0                 ; 48 letras y el 0 del final
formato     db 'Me llamo: %s', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
—«Supernova de la Constelacion, 16 nanobots» —lee Nova despacio, y los dieciséis se encienden a la vez. —Ya sabés quién sos —dice Sinapsis—. Ahora preguntá **qué sabés hacer**.

#### Imagen
- Tres hojas de cristal se unen en el aire y forman un cartel largo de luz con un nombre; el anillo de dieciséis nanobots de Supernova brilla completo.

### Micro-misión R04-N01-P4 · Un bit, una respuesta

```meta
lugar: El Observatorio de los Poderes
personajes: Supernova, Gheco
carta: bt | copia un bit en la bandera CF: después, jc si valía 1 y jnc si valía 0
recompensa: xp 20, oro 20
```

#### Escena
La hoja siguiente no tiene letras. Son 32 lamparitas en fila: algunas prendidas, otras apagadas.

#### Gheco sugiere
En la **hoja 1**, cada bit de `ECX` es un poder: 1, lo tiene; 0, no. El de **AVX** (los registros del doble de ancho) es el **bit 28**.

Para mirar un solo bit está **`bt`** (*bit test*, probar un bit): `bt registro, número` copia ese bit en la bandera `CF`. Después, `jnc` salta si valía 0.

#### Desafío
Preguntá por el poder AVX.

#### Pasos
1. Buscá `___      ecx, ___`.
2. En el primer hueco va `bt`; en el segundo, `28`.
3. Ejecutá.
4. Con *Paso a paso*, mirá la bandera `CF` justo después del `bt`.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbx

        mov     eax, 1                  ; la hoja 1: los poderes clasicos
        cpuid
        lea     rdi, [t_no]
        ___      ecx, ___                 ; CF = el bit de AVX
        jnc     .mostrar                ; valia 0: queda el «no»
        lea     rdi, [t_si]
.mostrar:
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
t_si        db 'AVX: si, lo tengo.', 10, 0
t_no        db 'AVX: no lo tengo.', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
AVX: si, lo tengo.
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

        mov     eax, 1                  ; la hoja 1: los poderes clasicos
        cpuid
        lea     rdi, [t_no]
        bt      ecx, 28                 ; CF = el bit de AVX
        jnc     .mostrar                ; valia 0: queda el «no»
        lea     rdi, [t_si]
.mostrar:
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
t_si        db 'AVX: si, lo tengo.', 10, 0
t_no        db 'AVX: no lo tengo.', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
La lamparita 28 parpadea, como saludando. —Treinta y dos preguntas en un solo número —dice Nova—. —Y contestadas de una —agrega Gheco—. Este espejo no pierde el tiempo.

#### Imagen
- Una fila de treinta y dos lamparitas de cristal, algunas encendidas; Supernova señala una con el dedo y la bandera CF se levanta al lado.

### Micro-misión R04-N01-P5 · La tabla de poderes

```meta
lugar: El Observatorio de los Poderes
personajes: Supernova, Sinapsis
carta: una fila por poder | nombre, dónde está la respuesta y qué bit mirar: sumar un poder es sumar una fila
recompensa: xp 25, oro 25
```

#### Escena
Preguntar de a uno es lento. Sinapsis dibuja en el aire una planilla: —Poné cada poder en una fila y que el programa la recorra.

#### Gheco sugiere
La tabla tiene **tres datos por fila**, cada uno de 8 bytes (`dq`): la dirección del nombre, la dirección de la variable donde se guardó la respuesta y el número de bit. Un 0 marca el final.

Falta la fila de **AVX2**, el poder de juntar 32 bytes. Su respuesta no está en la hoja 1, sino en la **7**: quedó guardada en `hoja7_ebx`, y es el **bit 5**. Mirá las filas de arriba y copiales la forma.

**SSE**, **SSE2** y **SSE4.2** son familias de órdenes que trabajan con 16 bytes juntos; el número dice cuáles llegaron después. Las vas a usar en el nodo que sigue.

`bt ecx, edx` es el mismo `bt` de antes, con el número de bit en un registro.

#### Desafío
Agregá la fila de AVX2.

#### Pasos
1. Buscá `; FALTA: la fila de AVX2`.
2. Escribí ahí `dq t_avx2, hoja7_ebx, 5`.
3. Ejecutá: tienen que salir cinco poderes.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbx

        mov     eax, 1                  ; la hoja 1
        cpuid
        mov     [hoja1_ecx], ecx
        mov     [hoja1_edx], edx
        mov     eax, 7                  ; la hoja 7, parte 0
        xor     ecx, ecx
        cpuid
        mov     [hoja7_ebx], ebx

        lea     rbx, [tabla]
.fila:  mov     rsi, [rbx]              ; el nombre (0 = se termino)
        test    rsi, rsi
        jz      .fin
        mov     rcx, [rbx + 8]          ; donde esta la respuesta
        mov     ecx, [rcx]
        mov     edx, [rbx + 16]         ; que bit
        bt      ecx, edx
        lea     rdx, [t_no]
        jnc     .mostrar
        lea     rdx, [t_si]
.mostrar:
        lea     rdi, [f_fila]
        xor     eax, eax
        call    printf
        add     rbx, 24                 ; cada fila ocupa 3 x 8 bytes
        jmp     .fila

.fin:   xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
hoja1_ecx   dd 0
hoja1_edx   dd 0
hoja7_ebx   dd 0

tabla:                                  ; nombre, respuesta, bit
        dq t_sse,   hoja1_edx, 25
        dq t_sse2,  hoja1_edx, 26
        dq t_sse42, hoja1_ecx, 20
        dq t_avx,   hoja1_ecx, 28
        ; FALTA: la fila de AVX2
        dq 0

t_sse       db 'SSE', 0
t_sse2      db 'SSE2', 0
t_sse42     db 'SSE4.2', 0
t_avx       db 'AVX', 0
t_avx2      db 'AVX2', 0
t_si        db 'si', 0
t_no        db 'no', 0
f_fila      db '%-8s %s', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
SSE      si
SSE2     si
SSE4.2   si
AVX      si
AVX2     si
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

        mov     eax, 1                  ; la hoja 1
        cpuid
        mov     [hoja1_ecx], ecx
        mov     [hoja1_edx], edx
        mov     eax, 7                  ; la hoja 7, parte 0
        xor     ecx, ecx
        cpuid
        mov     [hoja7_ebx], ebx

        lea     rbx, [tabla]
.fila:  mov     rsi, [rbx]              ; el nombre (0 = se termino)
        test    rsi, rsi
        jz      .fin
        mov     rcx, [rbx + 8]          ; donde esta la respuesta
        mov     ecx, [rcx]
        mov     edx, [rbx + 16]         ; que bit
        bt      ecx, edx
        lea     rdx, [t_no]
        jnc     .mostrar
        lea     rdx, [t_si]
.mostrar:
        lea     rdi, [f_fila]
        xor     eax, eax
        call    printf
        add     rbx, 24                 ; cada fila ocupa 3 x 8 bytes
        jmp     .fila

.fin:   xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
hoja1_ecx   dd 0
hoja1_edx   dd 0
hoja7_ebx   dd 0

tabla:                                  ; nombre, respuesta, bit
        dq t_sse,   hoja1_edx, 25
        dq t_sse2,  hoja1_edx, 26
        dq t_sse42, hoja1_ecx, 20
        dq t_avx,   hoja1_ecx, 28
        dq t_avx2,  hoja7_ebx, 5
        dq 0

t_sse       db 'SSE', 0
t_sse2      db 'SSE2', 0
t_sse42     db 'SSE4.2', 0
t_avx       db 'AVX', 0
t_avx2      db 'AVX2', 0
t_si        db 'si', 0
t_no        db 'no', 0
f_fila      db '%-8s %s', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Cinco filas, cinco «si». —Para sumar un poder no toqué ni una orden —dice Nova—. Solo un renglón de datos. —Eso —dice Sinapsis— es programar bien: que lo que cambia viva en una tabla.

#### Imagen
- Una planilla de luz con cinco filas flota en la cúpula; Supernova encaja la última, que se enciende en verde.

### Micro-misión R04-N01-P6 · Devolvé lo que te prestaron

```meta
lugar: El Observatorio de los Poderes
personajes: Supernova, Gheco
criatura: ogre
carta: CPUID pisa RBX | la función que lo use hace push rbx al entrar y pop rbx antes del ret
recompensa: xp 25, oro 25
```

#### Escena
Nova quiere preguntar tres veces y contar las vueltas con `RBX`. Pregunta una sola vez y el programa se va, lo más tranquilo, diciendo que fue la **consulta 526337**.

—Yo conté una —dice Gheco—. ¿Me dormí?

#### Gheco sugiere
`main` lleva la cuenta en `EBX`. La función `tiene_avx` usa `cpuid`, y `cpuid` **escribe en `EBX`**: le borró la cuenta a quien la llamó.

Para contestar 1 o 0 usa **`setc`** (*set if carry*, poner si hay acarreo): deja en `AL` un 1 si `CF` vale 1, y un 0 si no.

La regla de las dos convenciones es la misma: `RBX` se devuelve como estaba. Se guarda en la pila al entrar (`push rbx`) y se saca antes de volver (`pop rbx`).

#### Desafío
Hacé que `tiene_avx` devuelva `RBX` intacto.

#### Pasos
1. Ejecutá: sale una sola consulta, con un número disparatado.
2. Cambiá `; FALTA: guardar RBX` por `push rbx`.
3. Cambiá `; FALTA: devolver RBX` por `pop rbx`.
4. Ejecutá: tienen que salir tres.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbx
        xor     ebx, ebx                ; EBX cuenta las consultas

.otra:  call    tiene_avx               ; EAX = 1 o 0
        inc     ebx
        lea     rdi, [formato]
        mov     esi, ebx
        mov     edx, eax
        xor     eax, eax
        call    printf
        cmp     ebx, 3
        jb      .otra

        xor     eax, eax                ; return 0
        pop     rbx
        ret

; tiene_avx: devuelve EAX = 1 si la CPU tiene AVX, 0 si no
tiene_avx:
        ; FALTA: guardar RBX
        mov     eax, 1
        cpuid                           ; escribe en EAX, EBX, ECX y EDX
        xor     eax, eax
        bt      ecx, 28
        setc    al                      ; AL = 1 si CF = 1
        ; FALTA: devolver RBX
        ret

section '.data' writeable
formato     db 'Consulta %d: AVX = %d', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Consulta 1: AVX = 1
Consulta 2: AVX = 1
Consulta 3: AVX = 1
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
        xor     ebx, ebx                ; EBX cuenta las consultas

.otra:  call    tiene_avx               ; EAX = 1 o 0
        inc     ebx
        lea     rdi, [formato]
        mov     esi, ebx
        mov     edx, eax
        xor     eax, eax
        call    printf
        cmp     ebx, 3
        jb      .otra

        xor     eax, eax                ; return 0
        pop     rbx
        ret

; tiene_avx: devuelve EAX = 1 si la CPU tiene AVX, 0 si no
tiene_avx:
        push    rbx
        mov     eax, 1
        cpuid                           ; escribe en EAX, EBX, ECX y EDX
        xor     eax, eax
        bt      ecx, 28
        setc    al                      ; AL = 1 si CF = 1
        pop     rbx
        ret

section '.data' writeable
formato     db 'Consulta %d: AVX = %d', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
—El ogro no rompió nada —dice Nova—. La CPU obedeció perfecto y la cuenta se perdió igual. —Por eso es ogro —dice Gheco— y no slime. Los slimes, por lo menos, avisan.

#### Imagen
- Supernova guarda un nanobot en una cajita antes de tocar el espejo y lo vuelve a sacar después; Gheco cuenta con los dedos hasta tres.

### Micro-misión R04-N01-P7 · La misma pregunta, en Windows

```meta
lugar: El Observatorio de los Poderes (orilla de Windows)
personajes: Supernova, Sinapsis
carta: uses rbx | en un proc, guarda RBX al entrar y lo devuelve al salir
recompensa: xp 25, oro 25
```

#### Escena
Del otro lado de la cúpula hay un espejo igual, con marco de ventana. —¿Contestará distinto? —pregunta Nova.

#### Gheco sugiere
La CPU es la misma: `cpuid` y `bt` se escriben **igual** que en Linux. Cambia cómo se imprime (`invoke printf`) y cómo se arma la función (`proc` y `endp`).

En un `proc`, guardar y devolver un registro se pide en el mismo renglón: **`uses rbx`**. La macro escribe el `push` y el `pop`.

#### Desafío
Pedile al `proc` que cuide `RBX`.

#### Pasos
1. Ejecutá: otra vez, una sola consulta.
2. Buscá `proc tiene_avx` y agregale ` uses rbx` al final del renglón.
3. Ejecutá: tienen que salir tres.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        xor     ebx, ebx                ; EBX cuenta las consultas
.otra:  fastcall tiene_avx              ; EAX = 1 o 0
        inc     ebx
        mov     r10d, eax               ; a salvo: invoke pisa RCX, RDX, R8 y R9
        invoke  printf, formato, rbx, r10
        cmp     ebx, 3
        jb      .otra
        invoke  exit, 0
        endf

; tiene_avx: devuelve EAX = 1 si la CPU tiene AVX, 0 si no
proc tiene_avx
        mov     eax, 1
        cpuid
        xor     eax, eax
        bt      ecx, 28
        setc    al
        ret
endp

section '.data' data readable writeable
formato     db 'Consulta %d: AVX = %d', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Salida esperada
```
Consulta 1: AVX = 1
Consulta 2: AVX = 1
Consulta 3: AVX = 1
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
        xor     ebx, ebx                ; EBX cuenta las consultas
.otra:  fastcall tiene_avx              ; EAX = 1 o 0
        inc     ebx
        mov     r10d, eax               ; a salvo: invoke pisa RCX, RDX, R8 y R9
        invoke  printf, formato, rbx, r10
        cmp     ebx, 3
        jb      .otra
        invoke  exit, 0
        endf

; tiene_avx: devuelve EAX = 1 si la CPU tiene AVX, 0 si no
proc tiene_avx uses rbx
        mov     eax, 1
        cpuid
        xor     eax, eax
        bt      ecx, 28
        setc    al
        ret
endp

section '.data' data readable writeable
formato     db 'Consulta %d: AVX = %d', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
—La misma respuesta, letra por letra —dice Nova—. —El sistema operativo es la casa —dice Sinapsis—. La CPU es el piso donde está construida. No cambia porque pintes las paredes de otro color.

#### Imagen
- Dos espejos enfrentados, uno con marco de cristal y otro con marco de ventana, muestran el mismo núcleo de Supernova en el medio.

### Micro-misión R04-N01-P8 · El Encargo del Gremio: elegir la ruta

```meta
lugar: El Observatorio de los Poderes
personajes: Supernova, Sinapsis
criatura: hidra
carta: de a un escalón | cada poder se pregunta solo si estaba el anterior
recompensa: xp 35, oro 35
```

#### Escena
El Gremio manda un mensaje: «La lista es linda. Nosotros necesitamos **una decisión**».

Arriba, la Hidra se queda callada. Dieciséis cabezas se asoman por la baranda para ver qué contesta.

#### Gheco sugiere
La función `mejor_nivel` devuelve un número: 0, solo SSE2; 1, hasta SSE4.2; 2, hasta AVX; 3, hasta AVX2. Sube **de a un escalón**: si falta un poder, no pregunta por los de arriba.

El último escalón es AVX2, y está en otra hoja. Antes del `cpuid` hacen falta dos cosas: `EAX = 7` (la hoja) y `ECX = 0` (la subhoja: la hoja 7 está dividida en partes, y queremos la primera).

#### Desafío
Preguntá por AVX2: hoja 7, parte 0, `EBX` bit 5.

#### Pasos
1. En `mov eax, ___` poné `7`.
2. En `___     ecx, ecx` poné `xor`: deja `ECX` en 0.
3. En `bt ebx, ___` poné `5`.
4. Ejecutá: tiene que salir el nivel más alto.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        call    mejor_nivel             ; EAX = 0, 1, 2 o 3
        lea     rcx, [nombres]
        mov     rdx, [rcx + rax*8]      ; el nombre de ese nivel
        mov     esi, eax
        lea     rdi, [formato]
        xor     eax, eax
        call    printf
        xor     eax, eax                ; return 0
        pop     rbp
        ret

; mejor_nivel: hasta donde llega esta CPU
mejor_nivel:
        push    rbx
        push    r12
        xor     r12d, r12d              ; nivel 0: SSE2 esta en toda CPU de 64 bits
        mov     eax, 1
        cpuid
        bt      ecx, 20                 ; ¿SSE4.2?
        jnc     .listo
        inc     r12d                    ; nivel 1
        bt      ecx, 28                 ; ¿AVX?
        jnc     .listo
        inc     r12d                    ; nivel 2
        mov     eax, ___                  ; ¿AVX2? esta en otra hoja
        ___     ecx, ecx                ; la parte 0 de esa hoja
        cpuid
        bt      ebx, ___
        jnc     .listo
        inc     r12d                    ; nivel 3
.listo: mov     eax, r12d
        pop     r12
        pop     rbx
        ret

section '.data' writeable
nombres     dq n0, n1, n2, n3
n0          db 'SSE2', 0
n1          db 'SSE4.2', 0
n2          db 'AVX', 0
n3          db 'AVX2', 0
formato     db 'Nivel %d: puedo llegar hasta %s', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Nivel 3: puedo llegar hasta AVX2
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
        call    mejor_nivel             ; EAX = 0, 1, 2 o 3
        lea     rcx, [nombres]
        mov     rdx, [rcx + rax*8]      ; el nombre de ese nivel
        mov     esi, eax
        lea     rdi, [formato]
        xor     eax, eax
        call    printf
        xor     eax, eax                ; return 0
        pop     rbp
        ret

; mejor_nivel: hasta donde llega esta CPU
mejor_nivel:
        push    rbx
        push    r12
        xor     r12d, r12d              ; nivel 0: SSE2 esta en toda CPU de 64 bits
        mov     eax, 1
        cpuid
        bt      ecx, 20                 ; ¿SSE4.2?
        jnc     .listo
        inc     r12d                    ; nivel 1
        bt      ecx, 28                 ; ¿AVX?
        jnc     .listo
        inc     r12d                    ; nivel 2
        mov     eax, 7                  ; ¿AVX2? esta en otra hoja
        xor     ecx, ecx                ; la parte 0 de esa hoja
        cpuid
        bt      ebx, 5
        jnc     .listo
        inc     r12d                    ; nivel 3
.listo: mov     eax, r12d
        pop     r12
        pop     rbx
        ret

section '.data' writeable
nombres     dq n0, n1, n2, n3
n0          db 'SSE2', 0
n1          db 'SSE4.2', 0
n2          db 'AVX', 0
n3          db 'AVX2', 0
formato     db 'Nivel %d: puedo llegar hasta %s', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
—Hasta arriba de todo —dice Nova, y por primera vez no suena a pregunta.

Las cabezas de la Hidra se miran entre ellas. Una baja despacio por la escalera y le grita en la cara: **«¡CUARENTA!»**. Las otras quince la siguen.

—¿Cuarenta qué? —pregunta Gheco. —Ya nos vamos a enterar —dice Sinapsis.

#### Imagen
- La Hidra Vectorial, una criatura de cristal azul con dieciséis cuellos finos y caras simpáticas, asomada a la baranda de la cúpula; una cabeza baja y le habla de cerca a Supernova.
- Gheco se tapa las orejas.

### Micro-misión R04-N01-P9 · La decisión, en Windows

```meta
lugar: El Observatorio de los Poderes (orilla de Windows)
personajes: Supernova, Gheco
criatura: hidra
carta: la misma escalera | cpuid y bt no cambian de un sistema a otro; cambian el proc y el invoke
recompensa: xp 35, oro 35
```

#### Escena
El Gremio también tiene oficina del otro lado. —Quieren lo mismo con marco de ventana —suspira Gheco.

#### Gheco sugiere
La escalera es la misma. Falta el escalón del medio, el de **AVX**: su bit es el **28** de `ECX`, en la hoja 1, que ya se consultó.

Si el bit vale 0, hay que cortar ahí: `jnc .listo`. Si vale 1, se suma un nivel con `inc r12d`.

#### Desafío
Escribí el escalón de AVX: tres órdenes.

#### Pasos
1. Ejecutá: el programa se queda en un nivel más bajo del que puede.
2. Borrá `; FALTA: el escalon de AVX` y escribí en su lugar `bt ecx, 28`.
3. Abajo, `jnc .listo`.
4. Abajo, `inc r12d`. Ejecutá.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        fastcall mejor_nivel            ; EAX = 0, 1, 2 o 3
        lea     rcx, [nombres]
        mov     r11, [rcx + rax*8]
        mov     r10d, eax
        invoke  printf, formato, r10, r11
        invoke  exit, 0
        endf

; mejor_nivel: hasta donde llega esta CPU
proc mejor_nivel uses rbx r12
        xor     r12d, r12d              ; nivel 0: SSE2
        mov     eax, 1
        cpuid
        bt      ecx, 20                 ; ¿SSE4.2?
        jnc     .listo
        inc     r12d                    ; nivel 1
        ; FALTA: el escalon de AVX
        mov     eax, 7                  ; ¿AVX2?
        xor     ecx, ecx
        cpuid
        bt      ebx, 5
        jnc     .listo
        inc     r12d                    ; nivel 3
.listo: mov     eax, r12d
        ret
endp

section '.data' data readable writeable
nombres     dq n0, n1, n2, n3
n0          db 'SSE2', 0
n1          db 'SSE4.2', 0
n2          db 'AVX', 0
n3          db 'AVX2', 0
formato     db 'Nivel %d: puedo llegar hasta %s', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Salida esperada
```
Nivel 3: puedo llegar hasta AVX2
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
        fastcall mejor_nivel            ; EAX = 0, 1, 2 o 3
        lea     rcx, [nombres]
        mov     r11, [rcx + rax*8]
        mov     r10d, eax
        invoke  printf, formato, r10, r11
        invoke  exit, 0
        endf

; mejor_nivel: hasta donde llega esta CPU
proc mejor_nivel uses rbx r12
        xor     r12d, r12d              ; nivel 0: SSE2
        mov     eax, 1
        cpuid
        bt      ecx, 20                 ; ¿SSE4.2?
        jnc     .listo
        inc     r12d                    ; nivel 1
        bt      ecx, 28                 ; ¿AVX?
        jnc     .listo
        inc     r12d                    ; nivel 2
        mov     eax, 7                  ; ¿AVX2?
        xor     ecx, ecx
        cpuid
        bt      ebx, 5
        jnc     .listo
        inc     r12d                    ; nivel 3
.listo: mov     eax, r12d
        ret
endp

section '.data' data readable writeable
nombres     dq n0, n1, n2, n3
n0          db 'SSE2', 0
n1          db 'SSE4.2', 0
n2          db 'AVX', 0
n3          db 'AVX2', 0
formato     db 'Nivel %d: puedo llegar hasta %s', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
El Gremio sella las dos hojas. —Ya sabés hasta dónde podés llegar —dice Sinapsis—. Ahora hay que ir. —Y señala hacia arriba, donde dieciséis voces siguen gritando «¡CUARENTA!».

#### Imagen
- Supernova y Gheco entregan dos hojas selladas en un mostrador con marco de ventana; arriba, entre sombras azules, se ven los cuellos de la Hidra.

## R04-N02 · SSE: dieciséis de una sola vez

```meta
tipo: tema
criatura: hidra
padre: R04-N01
precio: 0
temas: maq.vectorial
usa: maq.memoria, maq.bibliotecas, maq.direcciones
```

### Crónica

—¡CUARENTA! —grita una cabeza. —¡CUARENTA! —grita la de al lado, un ratito después. Y la otra. Y la otra.

La Hidra cuida **las fotos del Observatorio**: cientos de placas de vidrio con fotos de estrellas, todas demasiado oscuras. Para aclararlas hay que sumarle 40 a cada punto. Cada cabeza se ocupa de uno, pero nadie las coordina. Se pisan, se marean y vuelven a empezar.

—No está enojada —dice Nova—. Está **cansada**.

—Dieciséis cabezas haciendo lo mismo —dice Sinapsis—. ¿Cuántas órdenes les darías?

Nova mira el arreglo de vidrios, mira las cabezas y sonríe. —Una.

### Objetivos

Usar los registros **`XMM`**, donde entran **16 bytes juntos**, y las órdenes que los trabajan a todos a la vez. Con ellas, aclarar y oscurecer una foto sin que se arruine, y encontrar un punto sin mirar uno por uno.

### Antes de empezar

- Bytes en la memoria y direcciones con corchetes.
- `printf` y la pila alineada.
- El nodo anterior: SSE2 está en **toda** CPU de 64 bits, así que acá no hace falta preguntar.

### Explicación

#### Una orden, muchos datos
Hasta ahora, cada orden tocaba **un** número: `add` suma uno con otro. Una foto en blanco y negro es una fila larguísima de números, y a todos se les hace lo mismo.

Para eso la CPU tiene **SIMD** (*Single Instruction, Multiple Data*, una sola instrucción, muchos datos): registros anchos donde entran varios números uno al lado del otro, y órdenes que los trabajan **a todos juntos**. La familia que está en todas las PC de 64 bits se llama **SSE**.

#### Los registros `XMM`
Son 16 registros aparte de los que conocés, de `XMM0` a `XMM15`. Cada uno tiene **128 bits, o sea 16 bytes**: el doble que `RAX`. No reemplazan a los otros; se suman.

```
XMM0:  [ 0 ][ 30 ][ 60 ][ 100 ] ... [ 245 ]      16 casilleros de un byte
```

**En el tablero**, cuando el programa usa un `XMM` aparece abajo de los registros comunes, con sus casilleros. El primero de la izquierda es el que está primero en la memoria.

#### Del 8086 a acá
Los registros del 8086 tenían 16 **bits**. Estos tienen 16 **bytes**. SSE apareció en 1999, y en 64 bits es obligatorio.

#### Cargar, hacer la cuenta, guardar
```asm
        movdqu  xmm0, dqword [foto]     ; cargar 16 bytes
        movdqu  xmm1, dqword [luz]      ; otros 16: dieciseis veces el 40
        paddusb xmm0, xmm1              ; 16 sumas
        movdqu  dqword [foto], xmm0     ; guardar los 16
```

- **`movdqu`** es el `mov` de los `XMM`. El nombre se lee por partes: *move*, mover; *double quadword*, 16 bytes; *unaligned*, sin alinear: acepta **cualquier dirección**.
- **`dqword`** es la palabra para «16 bytes», como `dword` para 4. fasm la necesita: la etiqueta `foto` se declaró con `db`, de a un byte.

Hay un gemelo, **`movdqa`** (*aligned*, alineado), que exige una dirección múltiplo de 16. Si no lo es, el programa se corta. Con `movdqu` no hay que preocuparse, y en las CPU de hoy tardan lo mismo.

#### Sumar sin dar la vuelta
Un punto de la foto es un byte: 0 es negro y 255, blanco. ¿Qué pasa con `220 + 40`? Da 260, y en un byte **no entra**. Hay dos maneras de resolverlo:

| Orden | Cómo suma | 220 + 40 |
|---|---|---|
| `paddb` | da la vuelta, como `add al, 40` | 4: casi negro |
| `paddusb` | **se queda en el tope** | 255: blanco |

Quedarse en el tope se llama **saturar**. El nombre `paddusb` también se lee por partes: *packed* (empaquetado: varios juntos), *add* (sumar), *unsigned* (sin signo), *saturate* (saturar), *byte* (de a un byte). Para restar está **`psubusb`**, que se queda en 0.

#### Comparar los 16 juntos
**`pcmpeqb`** compara casillero con casillero. Donde son iguales deja `FFh` (todos los bits en 1) y donde no, `00h`.

El resultado son 16 bytes, y nosotros queremos una respuesta. **`pmovmskb`** toma el **bit más alto de cada casillero** y arma con ellos un número de 16 bits en un registro común. A un número así, donde cada bit dice sí o no de un casillero, se lo llama **máscara**.

```asm
        pcmpeqb  xmm0, xmm1     ; FFh donde coinciden
        pmovmskb eax, xmm0      ; un bit por casillero
        bsf      eax, eax       ; ¿cual es el primero en 1?
```
**`bsf`** (*bit scan forward*, recorrer los bits hacia adelante) da la posición del primer bit en 1, empezando por el 0. Si no hay ninguno, prende `ZF`.

#### Repetir un byte dieciséis veces
Para comparar los 16 con un mismo valor hace falta un `XMM` con ese valor repetido. Si se conoce de antemano, se escribe en los datos. Si no, se arma en tres pasos:
```asm
        imul    eax, eax, 01010101h     ; 1) el byte, repetido 4 veces en EAX
        movd    xmm1, eax               ; 2) EAX al primer casillero de 4 bytes
        pshufd  xmm1, xmm1, 0           ; 3) ese casillero, copiado a los otros tres
```
- Multiplicar por `01010101h` copia el byte en los cuatro lugares: `82h × 01010101h = 82828282h`.
- **`movd`** (*move dword*) pasa 4 bytes entre un registro común y un `XMM`.
- **`pshufd`** (*shuffle*, mezclar) reparte los casilleros de 4 bytes. Con un 0 al final, los cuatro toman el primero.

### Código de ejemplo

```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        call    mostrar                 ; la foto, como vino

        movdqu  xmm0, dqword [foto]     ; 16 puntos
        movdqu  xmm1, dqword [luz]      ; dieciseis veces el 40
        paddusb xmm0, xmm1              ; 16 sumas en una orden, con tope en 255
        movdqu  dqword [foto], xmm0
        call    mostrar

        movdqu  xmm1, dqword [blanco]   ; ¿cuales quedaron en 255?
        movdqu  xmm0, dqword [foto]
        pcmpeqb xmm0, xmm1
        pmovmskb eax, xmm0              ; un bit por punto
        bsf     esi, eax                ; el primero
        lea     rdi, [f_primero]
        xor     eax, eax
        call    printf
        xor     eax, eax                ; return 0
        pop     rbp
        ret

; mostrar: los 16 puntos de la foto, en un renglon
mostrar:
        push    rbx
        xor     ebx, ebx
.punto: lea     rcx, [foto]
        movzx   esi, byte [rcx + rbx]
        lea     rdi, [f_punto]
        xor     eax, eax
        call    printf
        inc     ebx
        cmp     ebx, 16
        jb      .punto
        lea     rdi, [f_salto]
        xor     eax, eax
        call    printf
        pop     rbx
        ret

section '.data' writeable
foto        db 0, 30, 60, 100, 150, 200, 220, 240, 250, 255, 5, 80, 130, 190, 210, 245
luz         db 16 dup 40
blanco      db 16 dup 255
f_punto     db '%4d', 0
f_salto     db 10, 0
f_primero   db 'El primer punto en blanco es el %d', 10, 0

section '.note.GNU-stack'
```

### Salida esperada

```
   0  30  60 100 150 200 220 240 250 255   5  80 130 190 210 245
  40  70 100 140 190 240 255 255 255 255  45 120 170 230 250 255
El primer punto en blanco es el 6
```

### ¿Para qué sirve?

Los filtros de una foto, el volumen de una canción, buscar una letra en un archivo enorme: todo eso es «lo mismo, para muchos». `strlen` de la libc busca el 0 del final justamente así, de a 16 bytes o más.

**Si venís de C o de Python:** con `-O3`, gcc convierte solo algunos bucles simples en órdenes SSE (a eso se le dice **vectorizar**). En NumPy, `foto + 40` termina en órdenes de esta familia, aunque ahí la suma da la vuelta.

### Errores habituales

**Goblin: falta `dqword`.** `movdqu xmm0, [foto]` da *invalid operand size*. fasm ve una etiqueta de bytes y un registro de 16.

**Ogro: `paddb` en una foto.** Los puntos casi blancos dan la vuelta y quedan casi negros. Para brillo va `paddusb`.

**Orco: `movdqa` en cualquier lado.** Si la dirección no es múltiplo de 16, *Segmentation fault*. Va `movdqu`, o `align 16` antes de la variable.

**Ogro: leer más allá del final.** Cada orden lee 16 bytes **siempre**. Si a la foto le quedan 5, los otros 11 son de otro. Lo que sobra se hace de a uno, o se reserva lugar de más.

**Troll: `invoke` pisa el dato (Windows).** `invoke printf, formato, rcx` carga primero el formato en `RCX`, y tu valor se pierde. Copialo antes a otro registro.

### Prueba del sello

- ¿Cuántos bytes entran en un `XMM`?
- ¿Por qué hay que escribir `dqword`?
- ¿Qué hace `paddusb` que `paddb` no hace?
- ¿Qué deja `pcmpeqb` donde los casilleros son iguales?
- ¿Qué es una máscara, y qué orden la arma?

### Micro-misión R04-N02-P1 · Dieciséis de un viaje

```meta
lugar: La galería de vidrio
personajes: Supernova, Gheco
carta: movdqu | mueve 16 bytes de una vez entre la memoria y un XMM, desde cualquier dirección
recompensa: xp 20, oro 20
```

#### Escena
Para llegar hasta la Hidra hay que mover un cartel de dieciséis letras. Gheco ya empezó: agarró la primera. —Quince más —dice, transpirando.

#### Gheco sugiere
Los registros `XMM` (de `XMM0` a `XMM15`) son nuevos: en cada uno entran **16 bytes**. Es justo lo que mide el cartel.

Se cargan con **`movdqu`**, el `mov` de 16 bytes. La palabra **`dqword`** antes del corchete dice eso mismo, «16 bytes», como `dword` dice «4». El renglón de abajo ya hace la segunda mitad del viaje, del registro a la memoria.

#### Desafío
Cargá las 16 letras en `XMM0`.

#### Pasos
1. Buscá `___  xmm0, ___ [cartel]`.
2. En el primer hueco va `movdqu`; en el segundo, `dqword`.
3. Ejecutá.
4. Con *Paso a paso*, mirá aparecer `XMM0` abajo de los registros, con sus 16 casilleros.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn puts

section '.text' executable
main:
        push    rbp
        ___  xmm0, ___ [cartel]   ; 16 letras a XMM0
        movdqu  dqword [copia], xmm0    ; y de XMM0 a la copia

        lea     rdi, [copia]
        call    puts                    ; muestra el texto y baja de renglon
        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
cartel      db 'NO TOCAR: HIDRAS'       ; 16 letras justas
copia       db 17 dup 0                 ; 16 y el 0 del final

section '.note.GNU-stack'
```

#### Salida esperada
```
NO TOCAR: HIDRAS
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn puts

section '.text' executable
main:
        push    rbp
        movdqu  xmm0, dqword [cartel]   ; 16 letras a XMM0
        movdqu  dqword [copia], xmm0    ; y de XMM0 a la copia

        lea     rdi, [copia]
        call    puts                    ; muestra el texto y baja de renglon
        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
cartel      db 'NO TOCAR: HIDRAS'       ; 16 letras justas
copia       db 17 dup 0                 ; 16 y el 0 del final

section '.note.GNU-stack'
```

#### Al superarla
El cartel entero aparece del otro lado. Gheco mira la letra que tiene en la mano. —¿Y esta? —Esa —dice Nova— guardala de recuerdo.

#### Imagen
- Un cartel de dieciséis letras cruza el aire de una sola vez, sostenido por un marco de luz de dieciséis casilleros que sale del anillo de Supernova.
- Gheco, con una letra en la mano, mira el cartel pasar.

### Micro-misión R04-N02-P2 · Dieciséis sumas en una orden

```meta
lugar: La galería de vidrio
personajes: Supernova, Sinapsis
criatura: hidra
carta: paddb | suma dos XMM casillero por casillero: 16 sumas de un byte en una orden
recompensa: xp 20, oro 20
```

#### Escena
La Hidra apoya dieciséis monedas en el piso, una por cabeza, y todas quieren diez más. —¿De a una? —pregunta Nova. Quince cabezas dicen que sí. La más chica dice que no.

#### Gheco sugiere
**`paddb`** suma dos `XMM` **casillero por casillero**: el primero con el primero, el segundo con el segundo, y así los dieciséis. La `p` es de *packed*, empaquetado: varios juntos. La `b`, de *byte*.

`diez` tiene dieciséis veces el número 10: `16 dup 10` quiere decir «repetí 16 veces el 10».

#### Desafío
Sumá los dieciséis pares.

#### Pasos
1. Buscá `___   xmm0, xmm1`.
2. Cambiá `___` por `paddb`.
3. Ejecutá: cada número tiene que subir 10.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        movdqu  xmm0, dqword [monedas]
        movdqu  xmm1, dqword [diez]
        ___   xmm0, xmm1              ; 16 sumas
        movdqu  dqword [monedas], xmm0
        call    mostrar
        xor     eax, eax                ; return 0
        pop     rbp
        ret

; mostrar: los 16 numeros, en un renglon
mostrar:
        push    rbx
        xor     ebx, ebx
.uno:   lea     rcx, [monedas]
        movzx   esi, byte [rcx + rbx]
        lea     rdi, [formato]
        xor     eax, eax
        call    printf
        inc     ebx
        cmp     ebx, 16
        jb      .uno
        lea     rdi, [salto]
        xor     eax, eax
        call    printf
        pop     rbx
        ret

section '.data' writeable
monedas     db 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16
diez        db 16 dup 10
formato     db '%4d', 0
salto       db 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
  11  12  13  14  15  16  17  18  19  20  21  22  23  24  25  26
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
        movdqu  xmm0, dqword [monedas]
        movdqu  xmm1, dqword [diez]
        paddb   xmm0, xmm1              ; 16 sumas
        movdqu  dqword [monedas], xmm0
        call    mostrar
        xor     eax, eax                ; return 0
        pop     rbp
        ret

; mostrar: los 16 numeros, en un renglon
mostrar:
        push    rbx
        xor     ebx, ebx
.uno:   lea     rcx, [monedas]
        movzx   esi, byte [rcx + rbx]
        lea     rdi, [formato]
        xor     eax, eax
        call    printf
        inc     ebx
        cmp     ebx, 16
        jb      .uno
        lea     rdi, [salto]
        xor     eax, eax
        call    printf
        pop     rbx
        ret

section '.data' writeable
monedas     db 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16
diez        db 16 dup 10
formato     db '%4d', 0
salto       db 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Silencio. Es la primera vez en siglos que las dieciséis cabezas terminan **al mismo tiempo**. Se miran, desconfiadas. —Otra vez —pide la más chica.

#### Imagen
- La Hidra Vectorial con dieciséis pilitas de monedas en fila; una sola onda de luz de Supernova las hace crecer todas a la vez.
- Las dieciséis caras, con los ojos muy abiertos.

### Micro-misión R04-N02-P3 · La foto quemada

```meta
lugar: La galería de vidrio
personajes: Supernova, Gheco
criatura: ogre
carta: paddusb | suma 16 bytes con tope: lo que pasa de 255 se queda en 255
recompensa: xp 25, oro 25
```

#### Escena
Le toca a la primera foto. Nova le suma 40 a cada punto y el cielo se aclara… salvo las estrellas más brillantes, que ahora son **agujeros negros**.

#### Gheco sugiere
Un punto es un byte: de 0 (negro) a 255 (blanco). `220 + 40` da 260, y no entra. `paddb` hace lo que hace siempre un byte: **da la vuelta** y queda en 4, casi negro.

Para una foto queremos que se quede **en el tope**. Eso se llama **saturar**, y lo hace **`paddusb`**: la `us` es de *unsigned saturate*, sin signo y con tope.

#### Desafío
Cambiá la suma por la que satura.

#### Pasos
1. Ejecutá y mirá el segundo renglón: los puntos más brillantes (220, 240, 250, 255 y 245) quedaron oscuros.
2. Cambiá `paddb` por `paddusb`.
3. Ejecutá: esos puntos tienen que quedar en 255.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        call    mostrar

        movdqu  xmm0, dqword [foto]
        movdqu  xmm1, dqword [luz]
        paddb xmm0, xmm1              ; mas luz para los 16 puntos
        movdqu  dqword [foto], xmm0
        call    mostrar
        xor     eax, eax                ; return 0
        pop     rbp
        ret

; mostrar: los 16 puntos de la foto, en un renglon
mostrar:
        push    rbx
        xor     ebx, ebx
.punto: lea     rcx, [foto]
        movzx   esi, byte [rcx + rbx]
        lea     rdi, [formato]
        xor     eax, eax
        call    printf
        inc     ebx
        cmp     ebx, 16
        jb      .punto
        lea     rdi, [salto]
        xor     eax, eax
        call    printf
        pop     rbx
        ret

section '.data' writeable
foto        db 0, 30, 60, 100, 150, 200, 220, 240, 250, 255, 5, 80, 130, 190, 210, 245
luz         db 16 dup 40
formato     db '%4d', 0
salto       db 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
   0  30  60 100 150 200 220 240 250 255   5  80 130 190 210 245
  40  70 100 140 190 240 255 255 255 255  45 120 170 230 250 255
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
        call    mostrar

        movdqu  xmm0, dqword [foto]
        movdqu  xmm1, dqword [luz]
        paddusb xmm0, xmm1              ; mas luz para los 16 puntos
        movdqu  dqword [foto], xmm0
        call    mostrar
        xor     eax, eax                ; return 0
        pop     rbp
        ret

; mostrar: los 16 puntos de la foto, en un renglon
mostrar:
        push    rbx
        xor     ebx, ebx
.punto: lea     rcx, [foto]
        movzx   esi, byte [rcx + rbx]
        lea     rdi, [formato]
        xor     eax, eax
        call    printf
        inc     ebx
        cmp     ebx, 16
        jb      .punto
        lea     rdi, [salto]
        xor     eax, eax
        call    printf
        pop     rbx
        ret

section '.data' writeable
foto        db 0, 30, 60, 100, 150, 200, 220, 240, 250, 255, 5, 80, 130, 190, 210, 245
luz         db 16 dup 40
formato     db '%4d', 0
salto       db 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Las estrellas vuelven a brillar. —Mirá vos —dice Gheco—: dos letras de diferencia y la foto pasa de quemada a perfecta. —No es que `paddb` esté mal —dice Nova—. Es que no era para esto.

#### Imagen
- Dos placas de vidrio con la misma foto de un cielo: en una las estrellas son agujeros negros; en la otra brillan. Supernova sostiene la segunda a contraluz.

### Micro-misión R04-N02-P4 · Bajar la luz

```meta
lugar: La galería de vidrio
personajes: Supernova, Sinapsis
carta: psubusb | resta 16 bytes con piso: lo que baja de 0 se queda en 0
recompensa: xp 20, oro 20
```

#### Escena
Hay una placa con el problema contrario: la sacaron apuntando al núcleo de una estrella y no se ve nada. —Demasiada luz —dice Sinapsis—. Restá.

#### Gheco sugiere
Restar tiene el mismo peligro del otro lado: `30 − 40` da −10, y en un byte eso es 246, casi blanco.

La resta que se queda en 0 se llama como la suma, cambiando `add` por `sub` (*subtract*, restar): **`psubusb`**.

#### Desafío
Oscurecé la foto sin que dé la vuelta.

#### Pasos
1. Buscá `___ xmm0, xmm1`.
2. Cambiá `___` por `psubusb`.
3. Ejecutá: los puntos más oscuros tienen que quedar en 0, no en 246.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        call    mostrar

        movdqu  xmm0, dqword [foto]
        movdqu  xmm1, dqword [luz]
        ___ xmm0, xmm1              ; menos luz, con piso en 0
        movdqu  dqword [foto], xmm0
        call    mostrar
        xor     eax, eax                ; return 0
        pop     rbp
        ret

; mostrar: los 16 puntos de la foto, en un renglon
mostrar:
        push    rbx
        xor     ebx, ebx
.punto: lea     rcx, [foto]
        movzx   esi, byte [rcx + rbx]
        lea     rdi, [formato]
        xor     eax, eax
        call    printf
        inc     ebx
        cmp     ebx, 16
        jb      .punto
        lea     rdi, [salto]
        xor     eax, eax
        call    printf
        pop     rbx
        ret

section '.data' writeable
foto        db 0, 30, 60, 100, 150, 200, 220, 240, 250, 255, 5, 80, 130, 190, 210, 245
luz         db 16 dup 40
formato     db '%4d', 0
salto       db 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
   0  30  60 100 150 200 220 240 250 255   5  80 130 190 210 245
   0   0  20  60 110 160 180 200 210 215   0  40  90 150 170 205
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
        call    mostrar

        movdqu  xmm0, dqword [foto]
        movdqu  xmm1, dqword [luz]
        psubusb xmm0, xmm1              ; menos luz, con piso en 0
        movdqu  dqword [foto], xmm0
        call    mostrar
        xor     eax, eax                ; return 0
        pop     rbp
        ret

; mostrar: los 16 puntos de la foto, en un renglon
mostrar:
        push    rbx
        xor     ebx, ebx
.punto: lea     rcx, [foto]
        movzx   esi, byte [rcx + rbx]
        lea     rdi, [formato]
        xor     eax, eax
        call    printf
        inc     ebx
        cmp     ebx, 16
        jb      .punto
        lea     rdi, [salto]
        xor     eax, eax
        call    printf
        pop     rbx
        ret

section '.data' writeable
foto        db 0, 30, 60, 100, 150, 200, 220, 240, 250, 255, 5, 80, 130, 190, 210, 245
luz         db 16 dup 40
formato     db '%4d', 0
salto       db 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Del blanco sale, de a poco, el dibujo de una galaxia. Las dieciséis cabezas dicen «ahhh». Juntas.

#### Imagen
- Supernova baja la mano y una placa de vidrio blanca se oscurece hasta mostrar una galaxia en espiral; la Hidra mira con las dieciséis bocas abiertas.

### Micro-misión R04-N02-P5 · Una foto más grande

```meta
lugar: La galería de vidrio
personajes: Supernova, Gheco
carta: add rdi, 16 | el bucle avanza de a 16 bytes: cuatro vueltas alcanzan para 64 puntos
recompensa: xp 25, oro 25
```

#### Escena
La placa que sigue tiene **64 puntos**. La Hidra se cuenta las cabezas, dos veces. No alcanzan.

#### Gheco sugiere
No hace falta tener 64 cabezas: alcanza con que las 16 hagan **cuatro pasadas**. Es un bucle como cualquiera, pero en cada vuelta la dirección avanza **de a 16**, porque ya se hicieron 16 puntos.

`RDI` apunta a los puntos que tocan ahora. El bucle termina cuando `RDI` llega a `foto + 64`.

La luz se carga **una sola vez**, antes del bucle: no cambia.

#### Desafío
Hacé que cada vuelta pase a los 16 puntos siguientes.

#### Pasos
1. Buscá `add     rdi, ___`.
2. Cambiá `___` por `16`.
3. Ejecutá: tienen que cambiar los cuatro renglones.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        movdqu  xmm1, dqword [luz]      ; la luz se carga una sola vez
        lea     rdi, [foto]
        lea     rsi, [foto + 64]        ; donde termina

.pasada:
        movdqu  xmm0, dqword [rdi]      ; 16 puntos
        paddusb xmm0, xmm1
        movdqu  dqword [rdi], xmm0
        add     rdi, ___                 ; los 16 que siguen
        cmp     rdi, rsi
        jb      .pasada

        call    mostrar
        xor     eax, eax                ; return 0
        pop     rbp
        ret

; mostrar: los 64 puntos, 16 por renglon
mostrar:
        push    rbx
        xor     ebx, ebx
.punto: lea     rcx, [foto]
        movzx   esi, byte [rcx + rbx]
        lea     rdi, [formato]
        xor     eax, eax
        call    printf
        inc     ebx
        test    ebx, 15                 ; ¿ya van 16?
        jnz     .sigue
        lea     rdi, [salto]
        xor     eax, eax
        call    printf
.sigue: cmp     ebx, 64
        jb      .punto
        pop     rbx
        ret

section '.data' writeable
foto        db 16 dup 10, 16 dup 90, 16 dup 170, 16 dup 240
luz         db 16 dup 40
formato     db '%4d', 0
salto       db 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
  50  50  50  50  50  50  50  50  50  50  50  50  50  50  50  50
 130 130 130 130 130 130 130 130 130 130 130 130 130 130 130 130
 210 210 210 210 210 210 210 210 210 210 210 210 210 210 210 210
 255 255 255 255 255 255 255 255 255 255 255 255 255 255 255 255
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
        movdqu  xmm1, dqword [luz]      ; la luz se carga una sola vez
        lea     rdi, [foto]
        lea     rsi, [foto + 64]        ; donde termina

.pasada:
        movdqu  xmm0, dqword [rdi]      ; 16 puntos
        paddusb xmm0, xmm1
        movdqu  dqword [rdi], xmm0
        add     rdi, 16                 ; los 16 que siguen
        cmp     rdi, rsi
        jb      .pasada

        call    mostrar
        xor     eax, eax                ; return 0
        pop     rbp
        ret

; mostrar: los 64 puntos, 16 por renglon
mostrar:
        push    rbx
        xor     ebx, ebx
.punto: lea     rcx, [foto]
        movzx   esi, byte [rcx + rbx]
        lea     rdi, [formato]
        xor     eax, eax
        call    printf
        inc     ebx
        test    ebx, 15                 ; ¿ya van 16?
        jnz     .sigue
        lea     rdi, [salto]
        xor     eax, eax
        call    printf
.sigue: cmp     ebx, 64
        jb      .punto
        pop     rbx
        ret

section '.data' writeable
foto        db 16 dup 10, 16 dup 90, 16 dup 170, 16 dup 240
luz         db 16 dup 40
formato     db '%4d', 0
salto       db 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Cuatro vueltas, sesenta y cuatro puntos. —¿Y si tuviera un millón? —pregunta la cabeza más chica. —El mismo bucle —dice Nova—. Solo cambia dónde termina.

#### Imagen
- Una placa grande dividida en cuatro franjas; una barra de luz de dieciséis casilleros va bajando de a una franja y la deja más clara.

### Micro-misión R04-N02-P6 · ¿Quién levanta la mano?

```meta
lugar: La galería de vidrio
personajes: Supernova, Sinapsis
criatura: hidra
carta: pcmpeqb y pmovmskb | compara 16 casilleros a la vez y arma una máscara: un bit por casillero
recompensa: xp 25, oro 25
```

#### Escena
—¿Quién tiene un punto en blanco? —pregunta Nova. Contestan las dieciséis al mismo tiempo, cada una lo suyo. No se entiende nada.

—Que no hablen —propone Sinapsis—. Que **levanten la mano**.

#### Gheco sugiere
Son dos órdenes:
- **`pcmpeqb`** compara casillero con casillero (*compare equal*, comparar si son iguales). Deja `FFh` donde coinciden y 0 donde no.
- **`pmovmskb`** toma el bit más alto de cada casillero y arma con ellos un número de 16 bits en `EAX`. Ese número es una **máscara**: el bit 0 es la respuesta del casillero 0; el bit 1, la del 1…

En la foto hay blancos (255) en los lugares 0, 4 y 9.

#### Desafío
Compará y armá la máscara.

#### Pasos
1. En el primer hueco va `pcmpeqb`.
2. En el segundo, `pmovmskb`.
3. Ejecutá. La máscara sale en hexadecimal: `0211h` es, en binario, `0000 0010 0001 0001`. Los unos están en los lugares 0, 4 y 9.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        movdqu  xmm0, dqword [foto]
        movdqu  xmm1, dqword [blanco]
        ___ xmm0, xmm1              ; FFh donde el punto es 255
        ___ eax, xmm0              ; un bit por casillero

        lea     rdi, [formato]
        mov     esi, eax
        xor     eax, eax
        call    printf
        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
foto        db 255, 30, 60, 100, 255, 200, 220, 240, 250, 255, 5, 80, 130, 190, 210, 245
blanco      db 16 dup 255
formato     db 'Los que tienen blanco: %04Xh', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Los que tienen blanco: 0211h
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
        movdqu  xmm0, dqword [foto]
        movdqu  xmm1, dqword [blanco]
        pcmpeqb xmm0, xmm1              ; FFh donde el punto es 255
        pmovmskb eax, xmm0              ; un bit por casillero

        lea     rdi, [formato]
        mov     esi, eax
        xor     eax, eax
        call    printf
        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
foto        db 255, 30, 60, 100, 255, 200, 220, 240, 250, 255, 5, 80, 130, 190, 210, 245
blanco      db 16 dup 255
formato     db 'Los que tienen blanco: %04Xh', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Tres cuellos se estiran, orgullosos. Los otros trece se quedan abajo. —Dieciséis respuestas en un solo número —dice Sinapsis—. Y sin gritos.

#### Imagen
- La Hidra con trece cabezas bajas y tres en alto (la primera, la quinta y la décima); encima de cada una, un 0 o un 1 de luz.

### Micro-misión R04-N02-P7 · Dieciséis copias

```meta
lugar: La galería de vidrio
personajes: Supernova, Gheco
carta: movd y pshufd | llevan un valor de EAX a los cuatro casilleros de 4 bytes de un XMM
recompensa: xp 25, oro 25
```

#### Escena
—El 255 lo teníamos escrito dieciséis veces en los datos —dice Gheco—. ¿Y si el número lo elige otro y recién nos enteramos ahora?

#### Gheco sugiere
Hay que **repartir** un número que está en un registro. Va en tres pasos, y en cada uno se multiplica por cuatro lo que hay:
- Multiplicar por `01010101h` repite el byte cuatro veces en `EAX`: el 7 pasa a ser `07070707h`.
- **`movd`** (*move dword*) copia esos 4 bytes al primer lugar de un `XMM`.
- **`pshufd`** (*shuffle*, mezclar) reparte los grupos de 4 bytes. El 0 del final le dice que los cuatro tomen **el primero**.

#### Desafío
Repartí el número elegido a los 16 casilleros.

#### Pasos
1. En `___    xmm1, eax` poné `movd`.
2. En `pshufd  xmm1, xmm1, ___` poné `0`.
3. Ejecutá: tienen que salir dieciséis 7.
4. Con *Paso a paso*, tocá `XMM1` en el tablero para ver sus bytes en hexadecimal.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        movzx   eax, byte [elegido]     ; EAX = 7
        imul    eax, eax, 01010101h     ; EAX = 07070707h
        ___    xmm1, eax               ; al primer grupo de 4 bytes
        pshufd  xmm1, xmm1, ___           ; y de ahi, a los otros tres
        movdqu  dqword [copias], xmm1
        call    mostrar
        xor     eax, eax                ; return 0
        pop     rbp
        ret

; mostrar: los 16 casilleros, en un renglon
mostrar:
        push    rbx
        xor     ebx, ebx
.uno:   lea     rcx, [copias]
        movzx   esi, byte [rcx + rbx]
        lea     rdi, [formato]
        xor     eax, eax
        call    printf
        inc     ebx
        cmp     ebx, 16
        jb      .uno
        lea     rdi, [salto]
        xor     eax, eax
        call    printf
        pop     rbx
        ret

section '.data' writeable
elegido     db 7
copias      db 16 dup 0
formato     db '%3d', 0
salto       db 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
  7  7  7  7  7  7  7  7  7  7  7  7  7  7  7  7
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
        movzx   eax, byte [elegido]     ; EAX = 7
        imul    eax, eax, 01010101h     ; EAX = 07070707h
        movd    xmm1, eax               ; al primer grupo de 4 bytes
        pshufd  xmm1, xmm1, 0           ; y de ahi, a los otros tres
        movdqu  dqword [copias], xmm1
        call    mostrar
        xor     eax, eax                ; return 0
        pop     rbp
        ret

; mostrar: los 16 casilleros, en un renglon
mostrar:
        push    rbx
        xor     ebx, ebx
.uno:   lea     rcx, [copias]
        movzx   esi, byte [rcx + rbx]
        lea     rdi, [formato]
        xor     eax, eax
        call    printf
        inc     ebx
        cmp     ebx, 16
        jb      .uno
        lea     rdi, [salto]
        xor     eax, eax
        call    printf
        pop     rbx
        ret

section '.data' writeable
elegido     db 7
copias      db 16 dup 0
formato     db '%3d', 0
salto       db 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Uno, cuatro, dieciséis. —Es como un rumor —dice Gheco—. Se lo contás a uno y al ratito lo saben todos. —Este, por lo menos —dice Nova—, llega sin cambiar.

#### Imagen
- Una chispa con un 7 se divide en cuatro y después en dieciséis; cada copia cae en la boca de una cabeza de la Hidra.

### Micro-misión R04-N02-P8 · El Encargo del Gremio: buscar un punto

```meta
lugar: La galería de vidrio
personajes: Supernova, Sinapsis
criatura: hidra
carta: bsf | la posición del primer bit en 1; si no hay ninguno, prende ZF
recompensa: xp 35, oro 35
```

#### Escena
El Gremio perdió una estrella. Saben cuánto brillaba, 130, pero no en qué lugar de la foto está. —¿Reviso una por una? —pregunta la cabeza más chica, ya sin ganas.

—No —dice Nova—. Todas juntas.

#### Gheco sugiere
`buscar` recibe el valor en `EDI` y junta todo lo del nodo: lo repite 16 veces, compara y arma la máscara. (`DIL` es el byte de abajo de `EDI`, como `AL` es el de `EAX`.)

Falta la última pregunta: **¿cuál es el primer bit en 1?** La contesta **`bsf`** (*bit scan forward*, recorrer los bits hacia adelante): `bsf destino, origen` deja la posición, empezando en 0.

Si la máscara es 0, no hubo ninguno. Eso se mira **antes**, con `test eax, eax`, y se devuelve −1.

#### Desafío
Sacá la posición de la máscara.

#### Pasos
1. Buscá `___     eax, eax`, abajo de `jz .no`.
2. Cambiá `___` por `bsf`.
3. Ejecutá: una estrella está y la otra no.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        mov     edi, 130
        call    buscar                  ; EAX = posicion o -1
        lea     rdi, [formato]
        mov     esi, 130
        mov     edx, eax
        xor     eax, eax
        call    printf

        mov     edi, 99
        call    buscar
        lea     rdi, [formato]
        mov     esi, 99
        mov     edx, eax
        xor     eax, eax
        call    printf
        xor     eax, eax                ; return 0
        pop     rbp
        ret

; buscar: EDI = el valor. Devuelve EAX = en que lugar de la foto esta, o -1
buscar:
        movzx   eax, dil
        imul    eax, eax, 01010101h     ; el valor, 4 veces
        movd    xmm1, eax
        pshufd  xmm1, xmm1, 0           ; 16 veces
        movdqu  xmm0, dqword [foto]
        pcmpeqb xmm0, xmm1              ; ¿donde coincide?
        pmovmskb eax, xmm0              ; la mascara
        test    eax, eax
        jz      .no                     ; ningun bit en 1: no esta
        ___     eax, eax                ; el primer bit en 1
        ret
.no:    mov     eax, -1
        ret

section '.data' writeable
foto        db 0, 30, 60, 100, 150, 200, 220, 240, 250, 255, 5, 80, 130, 190, 210, 245
formato     db 'Brillo %d: lugar %d', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Brillo 130: lugar 12
Brillo 99: lugar -1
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
        mov     edi, 130
        call    buscar                  ; EAX = posicion o -1
        lea     rdi, [formato]
        mov     esi, 130
        mov     edx, eax
        xor     eax, eax
        call    printf

        mov     edi, 99
        call    buscar
        lea     rdi, [formato]
        mov     esi, 99
        mov     edx, eax
        xor     eax, eax
        call    printf
        xor     eax, eax                ; return 0
        pop     rbp
        ret

; buscar: EDI = el valor. Devuelve EAX = en que lugar de la foto esta, o -1
buscar:
        movzx   eax, dil
        imul    eax, eax, 01010101h     ; el valor, 4 veces
        movd    xmm1, eax
        pshufd  xmm1, xmm1, 0           ; 16 veces
        movdqu  xmm0, dqword [foto]
        pcmpeqb xmm0, xmm1              ; ¿donde coincide?
        pmovmskb eax, xmm0              ; la mascara
        test    eax, eax
        jz      .no                     ; ningun bit en 1: no esta
        bsf     eax, eax                ; el primer bit en 1
        ret
.no:    mov     eax, -1
        ret

section '.data' writeable
foto        db 0, 30, 60, 100, 150, 200, 220, 240, 250, 255, 5, 80, 130, 190, 210, 245
formato     db 'Brillo %d: lugar %d', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
—¡En el doce! —gritan dieciséis voces a la vez, y los dieciséis cuellos de cristal se encienden juntos, como un faro.

—Nunca habíamos dicho lo mismo al mismo tiempo —dice la Hidra—. Es… cómodo.

#### Imagen
- La Hidra señala con las dieciséis cabezas la misma estrella de una placa; los dieciséis cuellos de cristal brillan juntos, como un faro.
- Supernova y Sinapsis, asombradas.

### Micro-misión R04-N02-P9 · El que pisa el dato

```meta
lugar: La galería de vidrio (orilla de Windows)
personajes: Supernova, Gheco
criatura: troll
carta: invoke pisa RCX | el dato que está en RCX, RDX, R8 o R9 se copia a otro registro antes del invoke
recompensa: xp 30, oro 30
```

#### Escena
El mismo buscador, en la orilla de Windows. —Encontré el brillo **4202512** —informa el programa. —¿Tanto brilla? —pregunta Gheco.

#### Gheco sugiere
Las órdenes de los `XMM` son las mismas que en Linux. El problema está en `informar`: recibe el valor en `RCX` y la posición en `RDX`, y se los pasa a `invoke printf`.

`invoke` llena los registros en orden. Primero pone el **formato en `RCX`**… y pisa tu valor antes de usarlo. Hay que copiarlo antes a un registro que `invoke` no toque, como `R10`, y mandar ese.

#### Desafío
Poné a salvo el valor.

#### Pasos
1. Ejecutá y mirá el número disparatado.
2. Cambiá `; FALTA: poner a salvo el valor` por `mov r10, rcx`.
3. En el `invoke`, cambiá el `rcx` por `r10`.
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
        fastcall buscar, 130            ; EAX = posicion o -1
        fastcall informar, 130, rax
        fastcall buscar, 99
        fastcall informar, 99, rax
        invoke  exit, 0
        endf

; buscar: ECX = el valor. Devuelve EAX = en que lugar de la foto esta, o -1
proc buscar
        movzx   eax, cl
        imul    eax, eax, 01010101h
        movd    xmm1, eax
        pshufd  xmm1, xmm1, 0
        movdqu  xmm0, dqword [foto]
        pcmpeqb xmm0, xmm1
        pmovmskb eax, xmm0
        test    eax, eax
        jz      .no
        bsf     eax, eax
        ret
.no:    mov     eax, -1
        ret
endp

; informar: RCX = el valor, RDX = la posicion
proc informar
        mov     r11d, edx               ; la posicion, a salvo
        ; FALTA: poner a salvo el valor
        invoke  printf, formato, rcx, r11
        ret
endp

section '.data' data readable writeable
foto        db 0, 30, 60, 100, 150, 200, 220, 240, 250, 255, 5, 80, 130, 190, 210, 245
formato     db 'Brillo %d: lugar %d', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Salida esperada
```
Brillo 130: lugar 12
Brillo 99: lugar -1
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
        fastcall buscar, 130            ; EAX = posicion o -1
        fastcall informar, 130, rax
        fastcall buscar, 99
        fastcall informar, 99, rax
        invoke  exit, 0
        endf

; buscar: ECX = el valor. Devuelve EAX = en que lugar de la foto esta, o -1
proc buscar
        movzx   eax, cl
        imul    eax, eax, 01010101h
        movd    xmm1, eax
        pshufd  xmm1, xmm1, 0
        movdqu  xmm0, dqword [foto]
        pcmpeqb xmm0, xmm1
        pmovmskb eax, xmm0
        test    eax, eax
        jz      .no
        bsf     eax, eax
        ret
.no:    mov     eax, -1
        ret
endp

; informar: RCX = el valor, RDX = la posicion
proc informar
        mov     r11d, edx               ; la posicion, a salvo
        mov     r10, rcx                ; el valor, a salvo
        invoke  printf, formato, r10, r11
        ret
endp

section '.data' data readable writeable
foto        db 0, 30, 60, 100, 150, 200, 220, 240, 250, 255, 5, 80, 130, 190, 210, 245
formato     db 'Brillo %d: lugar %d', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
—El Troll de siempre —suspira Nova—: el que se lleva lo que dejaste en la mano equivocada. —Yo por eso —dice Gheco— las cosas me las trago.

#### Imagen
- Una fila de cuatro cajitas rotuladas RCX, RDX, R8 y R9; una mano mecánica tira un papel en la primera y pisa lo que había. Supernova alcanza a pasar su estrella a otra cajita, R10.

## R04-N03 · AVX2 y la carrera: treinta y dos, y medirlo

```meta
tipo: tema
criatura: hidra
padre: R04-N02
precio: 0
temas: maq.vectorial, cal.rendimiento
usa: maq.bibliotecas, maq.convenciones, maq.saltos
```

### Crónica

La Hidra está contenta, y cuando está contenta **crece**. Donde había dieciséis cuellos ahora hay treinta y dos.

—¡El doble de cabezas! —festejan todas—. ¡Vamos a ir **el doble de rápido**!

—Seguro —dice Nova.

—¿Seguro? —Sinapsis apaga un poco su luz, que es su forma de levantar una ceja—. Yo no adivino. En esta cúpula hay un reloj. **Medilo.**

### Objetivos

Usar los registros **`YMM`**, de **32 bytes**, y las órdenes de **AVX2**. Preguntar antes si la CPU las tiene. **Medir** cuánto tarda cada versión con el contador de la CPU, y comprobar que todas den lo mismo.

### Antes de empezar

- `CPUID`: la hoja 7 y el bit de AVX2.
- `paddusb`, `movdqu` y los `XMM`.

### Explicación

#### Los registros `YMM`
**AVX** agrandó los registros: de `YMM0` a `YMM15`, cada uno de **256 bits, 32 bytes**. No son registros nuevos sueltos: la mitad de abajo de `YMM0` **es** `XMM0`, igual que `EAX` es la mitad de abajo de `RAX`.

**AVX2** sumó las cuentas con números enteros para ese ancho. Son las que necesita una foto.

#### Del 8086 a acá
El manual del 8086 decía cuántos ciclos tardaba cada orden: `ADD`, 3; `MUL`, más de 100. Un **ciclo** es un latido del reloj de la CPU. Hoy esa cuenta no sirve: la CPU hace varias órdenes a la vez y a veces espera a la memoria. **La única forma de saber cuánto tarda algo es medirlo.**

#### Las órdenes con `v`
Las órdenes de AVX empiezan con **`v`** y llevan **tres** datos: el destino y las dos fuentes.
```asm
        vmovdqu  ymm0, yword [foto]     ; cargar 32 bytes
        vpaddusb ymm2, ymm0, ymm1       ; ymm2 = ymm0 + ymm1
```
- **`yword`** es «32 bytes», como `dqword` es 16.
- Como el destino va aparte, las dos fuentes **quedan como estaban**.

#### `vzeroupper`: dejar la mesa limpia
Al terminar con los `YMM` se escribe **`vzeroupper`** (*zero upper*, poner en cero lo de arriba). Borra la mitad de arriba de los 16 registros.

Si queda algo ahí y después viene código que usa los `XMM` de siempre (`printf`, por ejemplo), algunas CPU tardan de más en cada cambio. No da error: da lentitud. La regla es fija: **terminaste con los `YMM`, `vzeroupper`**.

#### Preguntar antes
En una CPU sin AVX2, `vpaddusb` es una *instrucción ilegal* y el programa muere. Hay PC no tan viejas que no lo tienen, así que se pregunta con `CPUID` y, si no está, se usa SSE.

#### El contador de la CPU: `RDTSC`
**`rdtsc`** (*read time-stamp counter*, leer el contador de tiempo) da un número de 64 bits que avanza siempre. Llega partido: la mitad de arriba en `EDX` y la de abajo en `EAX`. Se lee antes y después de una tarea, y se resta.

```asm
ahora:
        lfence                  ; que terminen las ordenes de antes
        rdtsc                   ; EDX y EAX
        shl     rdx, 32         ; la mitad de arriba, a su lugar
        or      rax, rdx        ; RAX = el numero entero
        ret
```
**`lfence`** (*load fence*, valla) hace esperar hasta que terminen las órdenes anteriores. La CPU adelanta trabajo, y sin la valla podría leer el reloj antes de tiempo.

#### En el tablero, el reloj cuenta órdenes
Hay que decirlo claro: el tablero es un **emulador** y no puede medir lo que tarda tu CPU. Acá `rdtsc` cuenta **cuántas órdenes** ejecutó el programa. Sirve para ver cuánto trabajo se ahorra cada versión.

En una CPU de verdad la cosa cambia. Esto dio aclarar 1 MB en una PC de 2018:

| Versión | Ciclos | Cuántas veces más rápida |
|---|---|---|
| de a 1 | 2.651.542 | — |
| SSE, de a 16 | 234.838 | 11 |
| AVX2, de a 32 | 166.346 | 15 |

**AVX2 no fue el doble que SSE.** La cuenta es tan simple que la CPU termina enseguida y se queda **esperando a la memoria**, que no llega a traer los datos tan rápido. El problema ya no es cuántas cabezas hay: es el ancho de la puerta.

### Código de ejemplo

```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbx
        call    ahora
        mov     rbx, rax                ; el reloj, antes

        vmovdqu ymm1, yword [luz]
        vmovdqu ymm0, yword [foto]
        vpaddusb ymm0, ymm0, ymm1       ; 32 sumas con tope
        vmovdqu yword [foto], ymm0
        vzeroupper                      ; se termino con los YMM

        call    ahora
        sub     rax, rbx                ; despues - antes
        lea     rdi, [f_reloj]
        mov     rsi, rax
        xor     eax, eax
        call    printf

        movzx   esi, byte [foto]        ; el primero y el ultimo
        movzx   edx, byte [foto + 31]
        lea     rdi, [f_foto]
        xor     eax, eax
        call    printf

        xor     eax, eax
        pop     rbx
        ret

; ahora: RAX = el contador de la CPU
ahora:
        lfence
        rdtsc
        shl     rdx, 32
        or      rax, rdx
        ret

section '.data' writeable
foto        db 16 dup 100, 16 dup 230
luz         db 32 dup 40
f_reloj     db 'Avanzo %ld', 10, 0
f_foto      db 'Primer punto: %d, ultimo: %d', 10, 0

section '.note.GNU-stack'
```

### Salida esperada

```
Avanzo 12
Primer punto: 140, ultimo: 255
```

### ¿Para qué sirve?

Medir es lo que separa una mejora de una ilusión. En los programas de verdad se mide, se encuentra la parte lenta y recién ahí se escribe esa parte con SIMD. Casi siempre son diez renglones entre miles.

**Hacelo en tu compu:** bajá con *Para la compu* el programa de la carrera (la micro-misión 6) y ejecutalo varias veces. Vas a ver ciclos de verdad, y que **cambian en cada corrida**: hay otros programas funcionando a la vez. Por eso, para comparar en serio, se mide muchas veces y se toma el **mínimo**.

**¿Y contra el compilador?** En esa misma PC, la cuenta escrita en C con `gcc -O2` tardó 818.434 ciclos: ganó el ensamblador. El compilador no se dio cuenta de que la cuenta era «sumar con tope». En cuentas más comunes suele empatar o ganar. Otra vez: medilo.

### Errores habituales

**Goblin: falta `yword`.** `vmovdqu ymm0, [foto]` da *operand sizes do not match*.

**Goblin: mezclar anchos.** `vpaddusb ymm0, ymm0, xmm1` no existe: van todos `YMM` o todos `XMM`.

**Ogro: usar AVX2 sin preguntar.** En tu PC anda, y en la de otro, *Illegal instruction*.

**Ogro: olvidarse de `vzeroupper`.** Nada falla; lo que viene después anda más lento, y no se sabe por qué.

**Ogro: medir una sola vez.** Un número solo no dice nada. Se repite y se toma el mínimo.

### Prueba del sello

- ¿Cuántos bytes tiene un `YMM`? ¿Qué relación tiene con el `XMM` del mismo número?
- ¿Por qué las órdenes con `v` llevan tres datos?
- ¿Cuándo se usa `vzeroupper`?
- ¿Cómo se arma el número entero de `rdtsc`?
- ¿Por qué AVX2 no fue el doble de rápido que SSE?

### Micro-misión R04-N03-P1 · Treinta y dos cabezas

```meta
lugar: La cúpula del reloj
personajes: Supernova, Gheco
criatura: hidra
carta: YMM y yword | registros de 32 bytes: su mitad de abajo es el XMM del mismo número
recompensa: xp 20, oro 20
```

#### Escena
Treinta y dos bocas abiertas, treinta y dos puntos por aclarar. —Una orden —pide la Hidra—. ¡Una sola!

#### Gheco sugiere
Los registros **`YMM`** tienen 32 bytes, el doble que los `XMM`. Se cargan con `vmovdqu` y se dice **`yword`** para «32 bytes».

La suma con tope es la misma de antes con una **`v`** adelante: `vpaddusb`. Lleva **tres** registros: primero dónde se guarda, después los dos que se suman.

Al final hay un `vzeroupper`: vacía los `YMM` cuando ya no se usan. Dentro de tres micro-misiones vas a ver por qué.

#### Desafío
Aclará los 32 puntos con una sola suma.

#### Pasos
1. En `vmovdqu ymm0, ___ [foto]` poné `yword`.
2. En `___ ymm0, ymm0, ymm1` poné `vpaddusb`.
3. Ejecutá.
4. Con *Paso a paso*, mirá `YMM0` en el tablero: dos renglones de 16 casilleros.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        vmovdqu ymm0, ___ [foto]      ; 32 puntos
        vmovdqu ymm1, yword [luz]
        ___ ymm0, ymm0, ymm1       ; 32 sumas con tope
        vmovdqu yword [foto], ymm0
        vzeroupper                      ; se termino con los YMM

        call    mostrar
        xor     eax, eax                ; return 0
        pop     rbp
        ret

; mostrar: los 32 puntos, 16 por renglon
mostrar:
        push    rbx
        xor     ebx, ebx
.punto: lea     rcx, [foto]
        movzx   esi, byte [rcx + rbx]
        lea     rdi, [formato]
        xor     eax, eax
        call    printf
        inc     ebx
        test    ebx, 15
        jnz     .sigue
        lea     rdi, [salto]
        xor     eax, eax
        call    printf
.sigue: cmp     ebx, 32
        jb      .punto
        pop     rbx
        ret

section '.data' writeable
foto        db 16 dup 100, 16 dup 230
luz         db 32 dup 40
formato     db '%4d', 0
salto       db 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
 140 140 140 140 140 140 140 140 140 140 140 140 140 140 140 140
 255 255 255 255 255 255 255 255 255 255 255 255 255 255 255 255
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
        vmovdqu ymm0, yword [foto]      ; 32 puntos
        vmovdqu ymm1, yword [luz]
        vpaddusb ymm0, ymm0, ymm1       ; 32 sumas con tope
        vmovdqu yword [foto], ymm0
        vzeroupper                      ; se termino con los YMM

        call    mostrar
        xor     eax, eax                ; return 0
        pop     rbp
        ret

; mostrar: los 32 puntos, 16 por renglon
mostrar:
        push    rbx
        xor     ebx, ebx
.punto: lea     rcx, [foto]
        movzx   esi, byte [rcx + rbx]
        lea     rdi, [formato]
        xor     eax, eax
        call    printf
        inc     ebx
        test    ebx, 15
        jnz     .sigue
        lea     rdi, [salto]
        xor     eax, eax
        call    printf
.sigue: cmp     ebx, 32
        jb      .punto
        pop     rbx
        ret

section '.data' writeable
foto        db 16 dup 100, 16 dup 230
luz         db 32 dup 40
formato     db '%4d', 0
salto       db 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Treinta y dos «¡ya está!» suenan como uno solo. A Gheco se le vuela la gorra que no tiene.

#### Imagen
- La Hidra, ahora con treinta y dos cuellos en dos filas, aclara una placa larga de una sola vez; la onda de aire despeina a Supernova.

### Micro-misión R04-N03-P2 · El lugar de sobra

```meta
lugar: La cúpula del reloj
personajes: Supernova, Sinapsis
carta: tres datos | en las órdenes con v el destino va aparte: las dos fuentes no se pisan
recompensa: xp 20, oro 20
```

#### Escena
—¿Cuánta luz entró **de verdad** en cada punto? —pregunta Sinapsis—. A algunos les sumaste 40, y otros tocaron el tope.

—Para saberlo necesito la foto vieja y la nueva —dice Nova— y la suma pisa la vieja.

#### Gheco sugiere
Con SSE, `paddusb xmm0, xmm1` guarda el resultado **encima** de `xmm0`. Las órdenes con `v` tienen un lugar aparte para el resultado, así que se puede dejar la foto vieja quieta en `ymm0` y poner la nueva en **`ymm2`**.

Después, `vpsubusb` resta: nueva menos vieja.

#### Desafío
Guardá la foto nueva sin pisar la vieja.

#### Pasos
1. Ejecutá: sale 0 en todos, porque se resta la foto nueva de sí misma.
2. En el `vpaddusb`, cambiá el primer `ymm0` (el destino) por `ymm2`.
3. En el `vpsubusb`, cambiá el primer `ymm0` que se resta, el del medio, por `ymm2`.
4. Ejecutá: tiene que salir cuánta luz entró en cada punto.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        vmovdqu ymm0, yword [foto]      ; la foto vieja
        vmovdqu ymm1, yword [luz]
        vpaddusb ymm0, ymm0, ymm1       ; la foto nueva
        vpsubusb ymm3, ymm0, ymm0       ; nueva - vieja: la luz que entro
        vmovdqu yword [entro], ymm3
        vzeroupper

        call    mostrar
        xor     eax, eax                ; return 0
        pop     rbp
        ret

; mostrar: los 32 valores, 16 por renglon
mostrar:
        push    rbx
        xor     ebx, ebx
.uno:   lea     rcx, [entro]
        movzx   esi, byte [rcx + rbx]
        lea     rdi, [formato]
        xor     eax, eax
        call    printf
        inc     ebx
        test    ebx, 15
        jnz     .sigue
        lea     rdi, [salto]
        xor     eax, eax
        call    printf
.sigue: cmp     ebx, 32
        jb      .uno
        pop     rbx
        ret

section '.data' writeable
foto        db 16 dup 100, 8 dup 230, 8 dup 250
luz         db 32 dup 40
entro       db 32 dup 0
formato     db '%4d', 0
salto       db 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
  40  40  40  40  40  40  40  40  40  40  40  40  40  40  40  40
  25  25  25  25  25  25  25  25   5   5   5   5   5   5   5   5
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
        vmovdqu ymm0, yword [foto]      ; la foto vieja
        vmovdqu ymm1, yword [luz]
        vpaddusb ymm2, ymm0, ymm1       ; la foto nueva
        vpsubusb ymm3, ymm2, ymm0       ; nueva - vieja: la luz que entro
        vmovdqu yword [entro], ymm3
        vzeroupper

        call    mostrar
        xor     eax, eax                ; return 0
        pop     rbp
        ret

; mostrar: los 32 valores, 16 por renglon
mostrar:
        push    rbx
        xor     ebx, ebx
.uno:   lea     rcx, [entro]
        movzx   esi, byte [rcx + rbx]
        lea     rdi, [formato]
        xor     eax, eax
        call    printf
        inc     ebx
        test    ebx, 15
        jnz     .sigue
        lea     rdi, [salto]
        xor     eax, eax
        call    printf
.sigue: cmp     ebx, 32
        jb      .uno
        pop     rbx
        ret

section '.data' writeable
foto        db 16 dup 100, 8 dup 230, 8 dup 250
luz         db 32 dup 40
entro       db 32 dup 0
formato     db '%4d', 0
salto       db 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Cuarenta, cuarenta, cuarenta… y al final, cinco. —A los que ya brillaban casi no les entró luz —dice Nova. —Pasa también con las personas —dice Sinapsis.

#### Imagen
- Dos placas de vidrio, la vieja y la nueva, y una tercera en el medio que muestra solo la diferencia, en tonos dorados.

### Micro-misión R04-N03-P3 · Preguntar antes de saltar

```meta
lugar: La cúpula del reloj
personajes: Supernova, Gheco
criatura: ogre
carta: hay_avx2 | hoja 7, parte 0, EBX bit 5: se pregunta antes de la primera orden con v de 32 bytes
recompensa: xp 25, oro 25
```

#### Escena
—Este programa va a correr en compus que no conocemos —dice Gheco—. ¿Y si alguna no tiene las treinta y dos?

—Entonces con dieciséis —dice Nova—. Pero hay que **saberlo antes**. Si la CPU no conoce la orden, el programa se muere ahí mismo.

#### Gheco sugiere
Es la pregunta del espejo: **hoja 7**, con `ECX` en 0, y el **bit 5** de `EBX`.

`bt` deja la respuesta en `CF`. **`setc`** la convierte en un número: pone 1 en `AL` si `CF` vale 1, y 0 si no.

#### Desafío
Completá `hay_avx2`.

#### Pasos
1. En `mov eax, ___` poné `7`.
2. En `bt ebx, ___` poné `5`.
3. En `___    al` poné `setc`.
4. Ejecutá: tiene que elegir la ruta de 32.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn puts

section '.text' executable
main:
        push    rbp
        call    hay_avx2                ; EAX = 1 o 0
        lea     rdi, [t_sse]
        test    eax, eax
        jz      .avisar
        lea     rdi, [t_avx]
.avisar:
        call    puts
        xor     eax, eax                ; return 0
        pop     rbp
        ret

; hay_avx2: devuelve EAX = 1 si la CPU tiene AVX2, 0 si no
hay_avx2:
        push    rbx                     ; CPUID pisa EBX
        mov     eax, ___
        xor     ecx, ecx
        cpuid
        xor     eax, eax
        bt      ebx, ___
        ___    al
        pop     rbx
        ret

section '.data' writeable
t_avx       db 'Voy de a 32.', 0
t_sse       db 'Voy de a 16.', 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Voy de a 32.
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn puts

section '.text' executable
main:
        push    rbp
        call    hay_avx2                ; EAX = 1 o 0
        lea     rdi, [t_sse]
        test    eax, eax
        jz      .avisar
        lea     rdi, [t_avx]
.avisar:
        call    puts
        xor     eax, eax                ; return 0
        pop     rbp
        ret

; hay_avx2: devuelve EAX = 1 si la CPU tiene AVX2, 0 si no
hay_avx2:
        push    rbx                     ; CPUID pisa EBX
        mov     eax, 7
        xor     ecx, ecx
        cpuid
        xor     eax, eax
        bt      ebx, 5
        setc    al
        pop     rbx
        ret

section '.data' writeable
t_avx       db 'Voy de a 32.', 0
t_sse       db 'Voy de a 16.', 0

section '.note.GNU-stack'
```

#### Al superarla
—En la compu de mi abuela diría «de a 16» —comenta Gheco. —Y andaría igual —dice Nova—. Esa es la gracia.

#### Imagen
- Dos puertas en la cúpula, una con un 16 y otra con un 32; Supernova le muestra una credencial con lamparitas a un guardián de luz, que abre la de 32.

### Micro-misión R04-N03-P4 · La mesa limpia

```meta
lugar: La cúpula del reloj
personajes: Supernova, Sinapsis
carta: vzeroupper | borra la mitad de arriba de los 16 YMM: va siempre al terminar de usarlos
recompensa: xp 20, oro 20
```

#### Escena
Nova termina con las treinta y dos y llama a `printf`. Sinapsis la frena: —Dejaste cosas arriba de la mesa. El que viene va a tener que esquivarlas.

#### Gheco sugiere
Los `YMM` tienen dos mitades. La de abajo es el `XMM` de siempre, y la de arriba no la usa casi nadie. Si queda ocupada, en algunas CPU todo lo que venga después anda **más lento**.

La orden que la vacía es **`vzeroupper`** (*zero upper*, poner en cero lo de arriba). Va sola.

Para que se vea, este programa guarda `YMM0` entero después de limpiar: la segunda mitad tiene que quedar en 0.

#### Desafío
Dejá la mesa limpia.

#### Pasos
1. Ejecutá: la mitad de arriba (el segundo renglón) sigue ocupada.
2. Cambiá `; FALTA: limpiar lo de arriba` por `vzeroupper`.
3. Ejecutá: el segundo renglón tiene que quedar en 0.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        vmovdqu ymm0, yword [numeros]
        ; FALTA: limpiar lo de arriba
        vmovdqu yword [copia], ymm0     ; para mirar que quedo

        call    mostrar
        xor     eax, eax                ; return 0
        pop     rbp
        ret

; mostrar: los 32 casilleros, 16 por renglon
mostrar:
        push    rbx
        xor     ebx, ebx
.uno:   lea     rcx, [copia]
        movzx   esi, byte [rcx + rbx]
        lea     rdi, [formato]
        xor     eax, eax
        call    printf
        inc     ebx
        test    ebx, 15
        jnz     .sigue
        lea     rdi, [salto]
        xor     eax, eax
        call    printf
.sigue: cmp     ebx, 32
        jb      .uno
        pop     rbx
        ret

section '.data' writeable
numeros     db 16 dup 11, 16 dup 22
copia       db 32 dup 0
formato     db '%3d', 0
salto       db 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
 11 11 11 11 11 11 11 11 11 11 11 11 11 11 11 11
  0  0  0  0  0  0  0  0  0  0  0  0  0  0  0  0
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
        vmovdqu ymm0, yword [numeros]
        vzeroupper
        vmovdqu yword [copia], ymm0     ; para mirar que quedo

        call    mostrar
        xor     eax, eax                ; return 0
        pop     rbp
        ret

; mostrar: los 32 casilleros, 16 por renglon
mostrar:
        push    rbx
        xor     ebx, ebx
.uno:   lea     rcx, [copia]
        movzx   esi, byte [rcx + rbx]
        lea     rdi, [formato]
        xor     eax, eax
        call    printf
        inc     ebx
        test    ebx, 15
        jnz     .sigue
        lea     rdi, [salto]
        xor     eax, eax
        call    printf
.sigue: cmp     ebx, 32
        jb      .uno
        pop     rbx
        ret

section '.data' writeable
numeros     db 16 dup 11, 16 dup 22
copia       db 32 dup 0
formato     db '%3d', 0
salto       db 10, 0

section '.note.GNU-stack'
```

#### Al superarla
—No daba ningún error —dice Nova. —Los peores descuidos no lo dan —contesta Sinapsis—. Por eso son **reglas** y no arreglos.

#### Imagen
- Una mesa larga de cristal: la mitad de abajo ordenada, la de arriba que Supernova despeja con el brazo; una fila de luces espera para pasar.

### Micro-misión R04-N03-P5 · El reloj de la cúpula

```meta
lugar: La cúpula del reloj
personajes: Supernova, Sinapsis
carta: rdtsc | el contador de la CPU, partido: arriba en EDX, abajo en EAX
recompensa: xp 25, oro 25
```

#### Escena
En lo más alto de la cúpula hay un reloj sin agujas. Solo tiene un número, enorme, que no para de crecer. —¿Qué hora es? —pregunta Gheco. —No dice la hora —contesta Sinapsis—. Dice **cuánto pasó**.

#### Gheco sugiere
**`rdtsc`** (*read time-stamp counter*, leer el contador de tiempo) da un número de 64 bits, pero **partido en dos**: arriba en `EDX`, abajo en `EAX`.

Para unirlo, se corre `RDX` 32 lugares a la izquierda (`shl rdx, 32`) y se pegan las dos mitades con `or`.

Antes va `lfence`, una valla: que terminen las órdenes anteriores y recién entonces mirar.

**Importante:** en el tablero, este reloj cuenta **órdenes ejecutadas**, no ciclos de tu CPU. Para verlo con ciclos de verdad, *Para la compu*.

#### Desafío
Armá el número entero y medí un bucle de cien vueltas.

#### Pasos
1. En `shl     rdx, ___` poné `32`.
2. En `___      rax, rdx` poné `or`.
3. Ejecutá. El bucle tiene 2 órdenes por vuelta: el número tiene que ser un poquito más de 200.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbx
        call    ahora
        mov     rbx, rax                ; el reloj, antes

        mov     ecx, 100
.vuelta:
        dec     ecx
        jnz     .vuelta

        call    ahora
        sub     rax, rbx                ; despues - antes
        lea     rdi, [formato]
        mov     rsi, rax
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbx
        ret

; ahora: RAX = el contador de la CPU
ahora:
        lfence                          ; que terminen las ordenes de antes
        rdtsc                           ; EDX = la mitad de arriba, EAX = la de abajo
        shl     rdx, ___
        ___      rax, rdx
        ret

section '.data' writeable
formato     db 'El reloj avanzo %ld', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
El reloj avanzo 208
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
        call    ahora
        mov     rbx, rax                ; el reloj, antes

        mov     ecx, 100
.vuelta:
        dec     ecx
        jnz     .vuelta

        call    ahora
        sub     rax, rbx                ; despues - antes
        lea     rdi, [formato]
        mov     rsi, rax
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     rbx
        ret

; ahora: RAX = el contador de la CPU
ahora:
        lfence                          ; que terminen las ordenes de antes
        rdtsc                           ; EDX = la mitad de arriba, EAX = la de abajo
        shl     rdx, 32
        or      rax, rdx
        ret

section '.data' writeable
formato     db 'El reloj avanzo %ld', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
—Doscientos y pico —lee Gheco—. ¿El pico qué es? —Lo que tardé en mirar el reloj —dice Nova—. Medir también cuesta.

#### Imagen
- Un reloj inmenso sin agujas, solo con un número que crece, en lo alto de la cúpula; Supernova levanta dos dedos, marcando «antes» y «después».

### Micro-misión R04-N03-P6 · La carrera

```meta
lugar: La cúpula del reloj
personajes: Supernova, Gheco
criatura: hidra
carta: después − antes | se mira el reloj, se hace la tarea, se mira de nuevo y se resta
recompensa: xp 35, oro 35
```

#### Escena
Tres corredoras en la línea: una cabeza sola, dieciséis y treinta y dos. La foto tiene 4096 puntos. La Hidra ya compró el trofeo.

#### Gheco sugiere
Cada versión aclara **su propia copia**: si usaran la misma, la segunda aclararía una foto ya aclarada.

`medir` recibe en `RDI` la foto y en `RSI`, la función que corre. Mira el reloj, la llama y mira otra vez. Falta la **resta**: el reloj de ahora está en `RAX` y el de antes, en `RBX`.

Acordate: acá se cuentan órdenes. En la tabla del nodo están los ciclos de una CPU de verdad, y ahí la diferencia es otra.

#### Desafío
Calculá cuánto avanzó el reloj.

#### Pasos
1. Ejecutá: los tres números se parecen y van creciendo, porque muestran la hora y no la diferencia.
2. Cambiá `; FALTA: despues - antes` por `sub rax, rbx`.
3. Ejecutá y compará los tres.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
TAM = 4096

        push    rbp
        lea     rdi, [foto1]
        lea     rsi, [de_a_1]
        lea     rdx, [t_1]
        call    medir
        lea     rdi, [foto2]
        lea     rsi, [de_a_16]
        lea     rdx, [t_16]
        call    medir
        lea     rdi, [foto3]
        lea     rsi, [de_a_32]
        lea     rdx, [t_32]
        call    medir
        xor     eax, eax                ; return 0
        pop     rbp
        ret

; medir: RDI = la foto, RSI = la funcion, RDX = el cartel. Muestra cuanto avanzo el reloj
medir:
        push    rbx
        push    r12
        push    r13
        mov     r12, rsi
        mov     r13, rdx
        call    ahora
        mov     rbx, rax                ; antes
        call    r12                     ; ¡a correr!
        call    ahora                   ; despues
        ; FALTA: despues - antes
        mov     rdi, r13
        mov     rsi, rax
        xor     eax, eax
        call    printf
        pop     r13
        pop     r12
        pop     rbx
        ret

; ahora: RAX = el contador (no toca RDI)
ahora:
        lfence
        rdtsc
        shl     rdx, 32
        or      rax, rdx
        ret

; las tres corredoras: RDI = la foto (TAM puntos)
de_a_1:
        mov     esi, TAM
.l:     movzx   eax, byte [rdi]
        add     eax, 40
        cmp     eax, 255
        jbe     .ok
        mov     eax, 255
.ok:    mov     [rdi], al
        inc     rdi
        dec     esi
        jnz     .l
        ret

de_a_16:
        mov     esi, TAM
        movdqu  xmm1, dqword [luz]
.l:     movdqu  xmm0, dqword [rdi]
        paddusb xmm0, xmm1
        movdqu  dqword [rdi], xmm0
        add     rdi, 16
        sub     esi, 16
        jnz     .l
        ret

de_a_32:
        mov     esi, TAM
        vmovdqu ymm1, yword [luz]
.l:     vmovdqu ymm0, yword [rdi]
        vpaddusb ymm0, ymm0, ymm1
        vmovdqu yword [rdi], ymm0
        add     rdi, 32
        sub     esi, 32
        jnz     .l
        vzeroupper
        ret

section '.data' writeable
luz         db 32 dup 40
t_1         db 'de a 1:  %6ld', 10, 0
t_16        db 'de a 16: %6ld', 10, 0
t_32        db 'de a 32: %6ld', 10, 0
foto1       db TAM dup 100
foto2       db TAM dup 100
foto3       db TAM dup 100

section '.note.GNU-stack'
```

#### Salida esperada
```
de a 1:   32778
de a 16:   1547
de a 32:    780
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
TAM = 4096

        push    rbp
        lea     rdi, [foto1]
        lea     rsi, [de_a_1]
        lea     rdx, [t_1]
        call    medir
        lea     rdi, [foto2]
        lea     rsi, [de_a_16]
        lea     rdx, [t_16]
        call    medir
        lea     rdi, [foto3]
        lea     rsi, [de_a_32]
        lea     rdx, [t_32]
        call    medir
        xor     eax, eax                ; return 0
        pop     rbp
        ret

; medir: RDI = la foto, RSI = la funcion, RDX = el cartel. Muestra cuanto avanzo el reloj
medir:
        push    rbx
        push    r12
        push    r13
        mov     r12, rsi
        mov     r13, rdx
        call    ahora
        mov     rbx, rax                ; antes
        call    r12                     ; ¡a correr!
        call    ahora                   ; despues
        sub     rax, rbx
        mov     rdi, r13
        mov     rsi, rax
        xor     eax, eax
        call    printf
        pop     r13
        pop     r12
        pop     rbx
        ret

; ahora: RAX = el contador (no toca RDI)
ahora:
        lfence
        rdtsc
        shl     rdx, 32
        or      rax, rdx
        ret

; las tres corredoras: RDI = la foto (TAM puntos)
de_a_1:
        mov     esi, TAM
.l:     movzx   eax, byte [rdi]
        add     eax, 40
        cmp     eax, 255
        jbe     .ok
        mov     eax, 255
.ok:    mov     [rdi], al
        inc     rdi
        dec     esi
        jnz     .l
        ret

de_a_16:
        mov     esi, TAM
        movdqu  xmm1, dqword [luz]
.l:     movdqu  xmm0, dqword [rdi]
        paddusb xmm0, xmm1
        movdqu  dqword [rdi], xmm0
        add     rdi, 16
        sub     esi, 16
        jnz     .l
        ret

de_a_32:
        mov     esi, TAM
        vmovdqu ymm1, yword [luz]
.l:     vmovdqu ymm0, yword [rdi]
        vpaddusb ymm0, ymm0, ymm1
        vmovdqu yword [rdi], ymm0
        add     rdi, 32
        sub     esi, 32
        jnz     .l
        vzeroupper
        ret

section '.data' writeable
luz         db 32 dup 40
t_1         db 'de a 1:  %6ld', 10, 0
t_16        db 'de a 16: %6ld', 10, 0
t_32        db 'de a 32: %6ld', 10, 0
foto1       db TAM dup 100
foto2       db TAM dup 100
foto3       db TAM dup 100

section '.note.GNU-stack'
```

#### Al superarla
La Hidra levanta el trofeo. —¡El doble! ¡El doble!

—En **órdenes**, sí —dice Sinapsis, y proyecta la tabla de una compu real—. En tiempo, una vez y media. Las cabezas terminaban enseguida y se quedaban esperando en la puerta a que llegaran más fotos.

Las treinta y dos miran la puerta. —Es verdad —admiten—. Es angosta.

#### Imagen
- Una pista de luz con tres carriles: una cabecita sola muy atrás, dieciséis en el medio y treinta y dos llegando a la meta; al fondo, una puerta angosta por la que pasan placas de vidrio de a una.

### Micro-misión R04-N03-P7 · ¿Dio lo mismo?

```meta
lugar: La cúpula del reloj (orilla de Windows)
personajes: Supernova, Sinapsis
criatura: ogre
carta: memcmp | compara dos pedazos de memoria: 0, si son iguales
recompensa: xp 30, oro 30
```

#### Escena
—Ganaron las treinta y dos —dice la Hidra. —¿Y la foto quedó **bien**? —pregunta Sinapsis.

Silencio. Nadie la había mirado.

#### Gheco sugiere
Una versión rápida que da otro resultado no sirve. Por eso, después de una carrera, siempre se comparan las fotos.

**`memcmp`** (*memory compare*, comparar memoria) es una función de la biblioteca de C. Recibe dos direcciones y cuántos bytes mirar, y devuelve **0 si son iguales**.

Acá una de las dos versiones usa la suma equivocada, la que **da la vuelta**. El programa la descubre y termina con el código 1.

#### Desafío
Encontrá la versión que arruina la foto y corregila.

#### Pasos
1. Ejecutá: el programa avisa que las fotos son distintas.
2. Mirá la suma de `de_a_32`: le falta la parte de «con tope».
3. Cambiá `vpaddb` por `vpaddusb`.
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
        fastcall de_a_1, foto1
        fastcall de_a_32, foto2
        invoke  memcmp, foto1, foto2, 64
        test    eax, eax
        jnz     .distintas
        invoke  printf, t_iguales
        invoke  exit, 0
.distintas:
        invoke  printf, t_distintas
        invoke  exit, 1
        endf

; las dos reciben la foto en RCX (64 puntos)
proc de_a_1
        mov     edx, 64
.l:     movzx   eax, byte [rcx]
        add     eax, 40
        cmp     eax, 255
        jbe     .ok
        mov     eax, 255
.ok:    mov     [rcx], al
        inc     rcx
        dec     edx
        jnz     .l
        ret
endp

proc de_a_32
        vmovdqu ymm1, yword [luz]
        mov     edx, 2                  ; 2 pasadas de 32
.l:     vmovdqu ymm0, yword [rcx]
        vpaddb ymm0, ymm0, ymm1
        vmovdqu yword [rcx], ymm0
        add     rcx, 32
        dec     edx
        jnz     .l
        vzeroupper
        ret
endp

section '.data' data readable writeable
luz         db 32 dup 40
foto1       db 32 dup 100, 32 dup 230
foto2       db 32 dup 100, 32 dup 230
t_iguales   db 'Las dos fotos son iguales.', 10, 0
t_distintas db 'Las fotos son DISTINTAS.', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', memcmp, 'memcmp', exit, 'exit'
```

#### Salida esperada
```
Las dos fotos son iguales.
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
        fastcall de_a_1, foto1
        fastcall de_a_32, foto2
        invoke  memcmp, foto1, foto2, 64
        test    eax, eax
        jnz     .distintas
        invoke  printf, t_iguales
        invoke  exit, 0
.distintas:
        invoke  printf, t_distintas
        invoke  exit, 1
        endf

; las dos reciben la foto en RCX (64 puntos)
proc de_a_1
        mov     edx, 64
.l:     movzx   eax, byte [rcx]
        add     eax, 40
        cmp     eax, 255
        jbe     .ok
        mov     eax, 255
.ok:    mov     [rcx], al
        inc     rcx
        dec     edx
        jnz     .l
        ret
endp

proc de_a_32
        vmovdqu ymm1, yword [luz]
        mov     edx, 2                  ; 2 pasadas de 32
.l:     vmovdqu ymm0, yword [rcx]
        vpaddusb ymm0, ymm0, ymm1
        vmovdqu yword [rcx], ymm0
        add     rcx, 32
        dec     edx
        jnz     .l
        vzeroupper
        ret
endp

section '.data' data readable writeable
luz         db 32 dup 40
foto1       db 32 dup 100, 32 dup 230
foto2       db 32 dup 100, 32 dup 230
t_iguales   db 'Las dos fotos son iguales.', 10, 0
t_distintas db 'Las fotos son DISTINTAS.', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', memcmp, 'memcmp', exit, 'exit'
```

#### Al superarla
—Rápido **y** bien —dice Nova. —En ese orden no —corrige Sinapsis—: primero bien. Rápido y mal ya lo sabe hacer cualquiera.

#### Imagen
- Supernova superpone dos placas de vidrio a contraluz para ver si coinciden; Sinapsis sostiene una lupa; la Hidra espera el veredicto mordiéndose los labios.

### Micro-misión R04-N03-P8 · El Encargo del Gremio: que elija solo

```meta
lugar: La cúpula del reloj
personajes: Supernova, Gheco
criatura: hidra
carta: cmov y una dirección | se guarda en un registro la función que conviene y después se la llama con call
recompensa: xp 35, oro 35
```

#### Escena
El Gremio quiere **un solo programa** para todas sus máquinas: las nuevas y las del sótano. —Que use lo mejor que haya —escriben— y que no nos pregunte nada.

#### Gheco sugiere
Una función también tiene dirección, así que se puede guardar en un registro y llamarla después con `call r12`.

El plan es: `R12` arranca con la dirección de `de_a_16`, que anda en todas. Si `hay_avx2` contestó que sí, se cambia por la de `de_a_32`. Lo hace **`cmovnz`**: copia solo si el resultado de la comparación **no fue cero**.

#### Desafío
Cambiá la ruta solo si hay AVX2.

#### Pasos
1. Buscá `___  r12, rcx`, abajo de `test eax, eax`.
2. Cambiá `___` por `cmovnz`.
3. Ejecutá: la función que corre avisa cuál es.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    r12
        call    hay_avx2                ; EAX = 1 o 0
        lea     r12, [de_a_16]          ; la que anda siempre
        lea     rcx, [de_a_32]          ; la mejor
        test    eax, eax
        ___  r12, rcx                ; si hay AVX2, la mejor

        lea     rdi, [foto]
        call    r12                     ; RSI = el nombre de la que corrio
        lea     rdi, [formato]
        movzx   edx, byte [foto]
        movzx   ecx, byte [foto + 31]
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     r12
        ret

hay_avx2:
        push    rbx
        mov     eax, 7
        xor     ecx, ecx
        cpuid
        xor     eax, eax
        bt      ebx, 5
        setc    al
        pop     rbx
        ret

; las dos aclaran los 32 puntos de RDI y dejan en RSI su nombre
de_a_16:
        movdqu  xmm1, dqword [luz]
        movdqu  xmm0, dqword [rdi]
        paddusb xmm0, xmm1
        movdqu  dqword [rdi], xmm0
        movdqu  xmm0, dqword [rdi + 16]
        paddusb xmm0, xmm1
        movdqu  dqword [rdi + 16], xmm0
        lea     rsi, [n_16]
        ret

de_a_32:
        vmovdqu ymm0, yword [rdi]
        vpaddusb ymm0, ymm0, yword [luz]
        vmovdqu yword [rdi], ymm0
        vzeroupper
        lea     rsi, [n_32]
        ret

section '.data' writeable
foto        db 16 dup 100, 16 dup 230
luz         db 32 dup 40
n_16        db 'de a 16', 0
n_32        db 'de a 32', 0
formato     db 'Aclaro %s: de %d a %d', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Aclaro de a 32: de 140 a 255
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    r12
        call    hay_avx2                ; EAX = 1 o 0
        lea     r12, [de_a_16]          ; la que anda siempre
        lea     rcx, [de_a_32]          ; la mejor
        test    eax, eax
        cmovnz  r12, rcx                ; si hay AVX2, la mejor

        lea     rdi, [foto]
        call    r12                     ; RSI = el nombre de la que corrio
        lea     rdi, [formato]
        movzx   edx, byte [foto]
        movzx   ecx, byte [foto + 31]
        xor     eax, eax
        call    printf

        xor     eax, eax                ; return 0
        pop     r12
        ret

hay_avx2:
        push    rbx
        mov     eax, 7
        xor     ecx, ecx
        cpuid
        xor     eax, eax
        bt      ebx, 5
        setc    al
        pop     rbx
        ret

; las dos aclaran los 32 puntos de RDI y dejan en RSI su nombre
de_a_16:
        movdqu  xmm1, dqword [luz]
        movdqu  xmm0, dqword [rdi]
        paddusb xmm0, xmm1
        movdqu  dqword [rdi], xmm0
        movdqu  xmm0, dqword [rdi + 16]
        paddusb xmm0, xmm1
        movdqu  dqword [rdi + 16], xmm0
        lea     rsi, [n_16]
        ret

de_a_32:
        vmovdqu ymm0, yword [rdi]
        vpaddusb ymm0, ymm0, yword [luz]
        vmovdqu yword [rdi], ymm0
        vzeroupper
        lea     rsi, [n_32]
        ret

section '.data' writeable
foto        db 16 dup 100, 16 dup 230
luz         db 32 dup 40
n_16        db 'de a 16', 0
n_32        db 'de a 32', 0
formato     db 'Aclaro %s: de %d a %d', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
El Gremio lo instala en las máquinas nuevas y en las del sótano, y no llama nunca más. Es el mejor elogio que sabe hacer.

La Hidra se acomoda en su baranda, con las treinta y dos cabezas en silencio. Todas menos una: la más chica, que levanta la mano. —¿Y las cosas **a medias**? —pregunta—. ¿Cómo sumo tres y medio?

#### Imagen
- Un camino de luz que se bifurca hacia dos puertas, 16 y 32, y una aguja que gira sola hacia la mejor; la cabeza más chica de la Hidra levanta la mano al fondo.

## R04-N04 · Los números con coma

```meta
tipo: tema
criatura: hidra
padre: R04-N03
precio: 0
temas: maq.punto-flotante
usa: maq.vectorial, maq.bibliotecas, maq.convenciones, maq.banderas, prog.matematica-azar
```

### Crónica

La cabeza más chica de la Hidra se llama **Coma**. Nunca lo dice, porque las otras se ríen.

—A mí no me tocan bytes —le confiesa a Nova—. A mí me tocan las cosas **a medias**: tres y medio, un cuarto, el peso de una luz. Y de esas nadie se ocupa.

Nova se queda pensando. En el 8086 no había números con coma. En los Anillos, tampoco. —Yo tampoco sé hacerlo —admite.

—Sí sabés —dice Sinapsis—. Son los mismos `XMM`. Pero esta vez, **le hablás a una sola cabeza**.

### Objetivos

Hacer cuentas con números con coma en los registros `XMM`: sumar, multiplicar, dividir y sacar raíces. Pasar de enteros a números con coma, compararlos y mostrarlos con `printf` en Linux y en Windows.

### Antes de empezar

- Los registros `XMM`.
- `printf` y su `AL` en Linux; `invoke` en Windows.
- `jb` y `jae`, los saltos sin signo.

### Explicación

#### Cómo guarda la CPU un número con coma
Se guarda como en la notación científica: `4096 = 4,096 × 10³`. La CPU hace lo mismo en binario, con tres partes: el **signo**, las **cifras** y **dónde va la coma**. Como la coma se corre de lugar, a estos números se los llama de **punto flotante** (en inglés la coma es un punto).

| Tipo | Bytes | Se declara con | Cifras confiables |
|---|---|---|---|
| **`float`** | 4 | `dd 9.8` | unas 7 |
| **`double`** (el doble) | 8 | `dq 9.8` | unas 15 |

En el código van **con punto**: `9.8`. Con coma serían dos números. Y si es redondo, igual lleva su punto: `dd 100.0`. Un `dd 100` guarda el entero 100, que visto como `float` es otra cosa.

#### Del 8086 a acá
El 8086 no sabía hacer estas cuentas. Había que comprar **otro chip**, el 8087, que iba en un zócalo al lado. Hoy viene adentro, y hay dos maneras: la vieja (el **x87**, que conocemos en el nodo que sigue) y la de ahora, con los `XMM`.

#### Una sola cabeza: las órdenes `ss`
En un `XMM` entran 4 `float`. Las órdenes que terminan en **`ss`** (*scalar single*) usan **solo el primero**. *Scalar*, escalar, quiere decir «un solo número»; *single*, `float`.

| Orden | Qué hace |
|---|---|
| `movss xmm0, [x]` | carga un `float` |
| `addss`, `subss` | suma, resta |
| `mulss`, `divss` | multiplica, divide |
| `sqrtss` | raíz cuadrada, en una sola orden |

Con **`sd`** al final (*scalar double*) hacen lo mismo con un `double`: `movsd`, `addsd`, `sqrtsd`. Y con **`ps`** (*packed single*) trabajan con los cuatro `float` a la vez.

#### Mostrarlo con `printf`
`printf` recibe los números con coma **como `double`**. Si calculaste en `float`, se convierte antes con **`cvtss2sd`** (*convert ss to sd*, convertir de `ss` a `sd`; el 2 se lee «tu», «a» en inglés).

La marca es **`%f`**, y se le puede decir cuántas cifras van después de la coma: `%.2f`, dos.

Después cambia según el sistema:

| | Linux | Windows |
|---|---|---|
| Dónde va el número | en `XMM0`, después `XMM1`… | en el registro **común** que le toca (`RDX`, `R8`, `R9`) |
| Qué más hace falta | **`AL`** = cuántos `XMM` se usaron | nada más |
| Cómo se escribe | `mov eax, 1` y `call printf` | `movsd [d1], xmm0` y `invoke printf, formato, qword [d1]` |

En Linux, ese `xor eax, eax` que ponemos siempre decía justamente eso: «ningún número con coma». Ahora hay uno.

#### Entre enteros y números con coma
- **`cvtsi2ss xmm0, ecx`** (*convert signed integer to ss*): el entero 7 pasa a ser `7.0`.
- **`cvttss2si eax, xmm0`**: al revés, tirando lo que hay después de la coma. La segunda `t` es de *truncate*, cortar.

#### Comparar
Para números con coma no va `cmp`: va **`comiss`**. Deja las banderas como una comparación **sin signo**, así que después se salta con `ja`, `jae`, `jb` o `jbe`. Los de con signo (`jg`, `jl`, `jge`) miran otras banderas, que `comiss` pone siempre en 0: con ellos el salto sale mal.

#### No son exactos
En decimal, un tercio no se puede escribir entero: 0,3333… En binario le pasa lo mismo a **un décimo**. `0.1` se guarda redondeado y, si lo sumás muchas veces, el error se nota. Por eso no se pregunta si dos números con coma son **iguales**, y en un banco se cuentan centavos con enteros.

### Código de ejemplo

```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        movss   xmm0, [precio]          ; 12.5
        mulss   xmm0, [cantidad]        ; 12.5 x 3
        addss   xmm0, [envio]           ; + 4.25
        cvtss2sd xmm0, xmm0             ; printf quiere un double
        lea     rdi, [f_total]
        mov     eax, 1                  ; va un numero con coma
        call    printf

        movss   xmm0, [dos]
        sqrtss  xmm0, xmm0              ; la raiz de 2
        cvtss2sd xmm0, xmm0
        movsd   xmm1, [dos_doble]
        sqrtsd  xmm1, xmm1              ; la misma, con double
        lea     rdi, [f_raiz]
        mov     eax, 2                  ; van dos
        call    printf
        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
precio      dd 12.5
cantidad    dd 3.0
envio       dd 4.25
dos         dd 2.0
dos_doble   dq 2.0
f_total     db 'Total: %.2f', 10, 0
f_raiz      db 'Raiz de 2, con float:  %.15f', 10, 'Raiz de 2, con double: %.15f', 10, 0

section '.note.GNU-stack'
```

### Salida esperada

```
Total: 41.75
Raiz de 2, con float:  1.414213538169861
Raiz de 2, con double: 1.414213562373095
```

### ¿Para qué sirve?

Posiciones en un juego, temperaturas, sonido, inteligencia artificial: todo eso son números con coma. En C, `total = precio * 3 + envio` se convierte exactamente en estas órdenes, `mulss` y `addss`.

**Mirá la salida del ejemplo:** las dos raíces empiezan igual y se separan después de la séptima cifra. Esa es toda la precisión que tiene un `float`.

**Para probar:** abrí *Herramientas → Python* y escribí `0.1 + 0.2`. No da `0.3`. No es un error de Python: es esto.

### Errores habituales

**Troll: `printf` muestra 0.** En Linux, con `xor eax, eax`, le estás diciendo que no hay números con coma y no los busca. Va `mov eax, 1`. En Windows pasa lo mismo si el número va solo en un `XMM`.

**Ogro: `jge` después de `comiss`.** Mira banderas que `comiss` deja siempre en 0, y salta **siempre**. Va `jae`.

**Ogro: `dd 100` en vez de `dd 100.0`.** Sin el punto se guarda el entero 100. Leído como `float` es casi 0.

**Slime: una variable llamada `dt`.** `dt` es una orden de fasm (define un dato de 10 bytes). Para el paso del tiempo, usá otro nombre.

### Prueba del sello

- ¿Qué diferencia hay entre `addss`, `addsd` y `addps`?
- ¿Qué hace `cvtss2sd` y por qué hace falta antes de `printf`?
- ¿Qué significa `mov eax, 1` antes de un `printf` en Linux?
- ¿Por qué después de `comiss` va `jb` y no `jl`?
- ¿Por qué `0.1` no es exacto?

### Micro-misión R04-N04-P1 · Dos y medio más un cuarto

```meta
lugar: El rincón de Coma
personajes: Supernova, Sinapsis
criatura: hidra
carta: addss | suma dos float: usa solo el primer casillero del XMM
recompensa: xp 20, oro 20
```

#### Escena
Coma saca dos frasquitos de luz. Uno tiene dos y medio. El otro, un cuarto. —Nunca supe cuánto dan —dice bajito.

#### Gheco sugiere
Un número con coma de 4 bytes se llama **`float`**. Se declara con `dd` y **punto**: `dd 2.5`.

Se carga con `movss` y se suma con **`addss`**. La `ss` del final es *scalar single*: «un solo `float`». De los cuatro que entran en el `XMM`, usa el primero y nada más.

Abajo, `cvtss2sd` lo convierte al tamaño que quiere `printf`, y `mov eax, 1` le avisa que va un número con coma. Los dos los vas a usar en un rato.

#### Desafío
Sumá los dos frasquitos.

#### Pasos
1. Buscá `___   xmm0, [segundo]`.
2. Cambiá `___` por `addss`.
3. Ejecutá.
4. Con *Paso a paso*, mirá `XMM0`: el tablero lo muestra con su coma.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        movss   xmm0, [primero]
        ___   xmm0, [segundo]

        cvtss2sd xmm0, xmm0             ; printf quiere un double
        lea     rdi, [formato]
        mov     eax, 1                  ; va un numero con coma
        call    printf
        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
primero     dd 2.5
segundo     dd 0.25
formato     db 'Hay %.2f de luz', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Hay 2.75 de luz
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
        movss   xmm0, [primero]
        addss   xmm0, [segundo]

        cvtss2sd xmm0, xmm0             ; printf quiere un double
        lea     rdi, [formato]
        mov     eax, 1                  ; va un numero con coma
        call    printf
        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
primero     dd 2.5
segundo     dd 0.25
formato     db 'Hay %.2f de luz', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
—Dos con setenta y cinco —repite Coma, y se le ilumina la cara. Literalmente.

#### Imagen
- Coma, la cabeza más chica de la Hidra, vuelca dos frasquitos de luz en uno solo; Supernova sostiene el frasco y la luz llega hasta una marca.

### Micro-misión R04-N04-P2 · Avisale a printf

```meta
lugar: El rincón de Coma
personajes: Supernova, Gheco
criatura: troll
carta: AL en printf | en Linux, cuántos números con coma van en los XMM: con 0, printf no los mira
recompensa: xp 25, oro 25
```

#### Escena
Coma pesa una luz en su balanza: 36 gramos y medio. El cartel dice **0.0**.

—La balanza anda —dice Gheco, subido a ella—. A mí me da perfecto.

#### Gheco sugiere
La cuenta está bien. El que falla es el cartel: `printf` acepta una cantidad variable de datos y, en Linux, **`AL` le dice cuántos números con coma** le mandás en los `XMM`.

Desde la Biblioteca Flotante venimos poniendo `xor eax, eax`, que significa «ninguno». Ahora hay **uno**.

#### Desafío
Decile a `printf` que va un número con coma.

#### Pasos
1. Ejecutá: sale 0.0.
2. Cambiá `xor     eax, eax`, el de arriba del `call printf`, por `mov     eax, 1`.
3. Ejecutá de nuevo.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        movss   xmm0, [peso]
        cvtss2sd xmm0, xmm0             ; de float a double
        lea     rdi, [formato]
        xor     eax, eax                  ; cuantos numeros con coma van
        call    printf
        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
peso        dd 36.5
formato     db 'La balanza marca %.1f gramos', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
La balanza marca 36.5 gramos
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
        movss   xmm0, [peso]
        cvtss2sd xmm0, xmm0             ; de float a double
        lea     rdi, [formato]
        mov     eax, 1                  ; cuantos numeros con coma van
        call    printf
        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
peso        dd 36.5
formato     db 'La balanza marca %.1f gramos', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
—Entonces todo este tiempo —dice Nova— ese `xor eax, eax` decía algo. —Todo dice algo —contesta Sinapsis—. A veces falta el día en que importe.

#### Imagen
- Una balanza de cristal con Gheco sentado en un platillo y una luz en el otro; el cartel pasa de 0.0 a 36.5.

### Micro-misión R04-N04-P3 · Cuánto tarda en caer

```meta
lugar: El rincón de Coma
personajes: Supernova, Sinapsis
carta: sqrtss | la raíz cuadrada de un float, en una sola orden
recompensa: xp 25, oro 25
```

#### Escena
La cúpula tiene cien metros. Coma asoma un frasquito por la baranda. —Si se me cae —pregunta—, ¿cuánto tarda en llegar abajo?

#### Gheco sugiere
La física tiene la fórmula: `tiempo = raíz(2 × altura ÷ gravedad)`. La gravedad de la Tierra es 9,8.

Se hace de adentro hacia afuera: sumar la altura con ella misma da el doble; después se **divide** con `divss` (*divide*) y al final se saca la **raíz cuadrada** con `sqrtss` (*square root*).

#### Desafío
Completá la división y la raíz.

#### Pasos
1. En `___   xmm0, [gravedad]` poné `divss`.
2. En `___  xmm0, xmm0` poné `sqrtss`.
3. Ejecutá: tiene que dar un poco más de 4 segundos y medio.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        movss   xmm0, [altura]
        addss   xmm0, xmm0              ; 2 x altura
        ___   xmm0, [gravedad]        ; dividido la gravedad
        ___  xmm0, xmm0              ; y la raiz de todo eso

        cvtss2sd xmm0, xmm0
        lea     rdi, [formato]
        mov     eax, 1
        call    printf
        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
altura      dd 100.0
gravedad    dd 9.8
formato     db 'Tarda %.3f segundos en caer', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Tarda 4.518 segundos en caer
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
        movss   xmm0, [altura]
        addss   xmm0, xmm0              ; 2 x altura
        divss   xmm0, [gravedad]        ; dividido la gravedad
        sqrtss  xmm0, xmm0              ; y la raiz de todo eso

        cvtss2sd xmm0, xmm0
        lea     rdi, [formato]
        mov     eax, 1
        call    printf
        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
altura      dd 100.0
gravedad    dd 9.8
formato     db 'Tarda %.3f segundos en caer', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
—Cuatro segundos y medio —dice Nova. —Alcanza para arrepentirse —dice Gheco, y corre a Coma de la baranda.

#### Imagen
- Vista desde arriba de la cúpula: Coma asomada a la baranda con un frasquito de luz, cien metros de vacío debajo; una línea punteada marca la caída.

### Micro-misión R04-N04-P4 · Siete, ocho y ocho

```meta
lugar: El rincón de Coma
personajes: Supernova, Gheco
criatura: ogre
carta: cvtsi2ss | convierte un entero en float: 7 pasa a ser 7.0
recompensa: xp 25, oro 25
```

#### Escena
Coma dio tres exámenes: 7, 8 y 8. —Con los enteros mi promedio da **7** —dice—. Siempre me sacan un pedacito.

#### Gheco sugiere
`div` corta lo que hay después de la coma: 23 dividido 3 da 7. Para no perderlo hay que pasar la suma a `float` **antes** de dividir.

La orden es **`cvtsi2ss`**. Se lee por partes: *convert* (convertir), *signed integer* (entero con signo), 2 («a»), `ss` (un `float`). El entero 23 pasa a ser 23.0.

#### Desafío
Convertí la suma y sacá el promedio justo.

#### Pasos
1. Buscá `___ xmm0, ecx`.
2. Cambiá `___` por `cvtsi2ss`.
3. Ejecutá.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        mov     ecx, [notas]            ; la suma, con enteros
        add     ecx, [notas + 4]
        add     ecx, [notas + 8]
        ___ xmm0, ecx               ; 23 -> 23.0
        divss   xmm0, [cuantas]

        cvtss2sd xmm0, xmm0
        lea     rdi, [formato]
        mov     eax, 1
        call    printf
        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
notas       dd 7, 8, 8
cuantas     dd 3.0
formato     db 'Promedio: %.2f', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Promedio: 7.67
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
        mov     ecx, [notas]            ; la suma, con enteros
        add     ecx, [notas + 4]
        add     ecx, [notas + 8]
        cvtsi2ss xmm0, ecx               ; 23 -> 23.0
        divss   xmm0, [cuantas]

        cvtss2sd xmm0, xmm0
        lea     rdi, [formato]
        mov     eax, 1
        call    printf
        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
notas       dd 7, 8, 8
cuantas     dd 3.0
formato     db 'Promedio: %.2f', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
—¡Siete con **sesenta y siete**! —Coma lo escribe en la pared, con las dos cifras después de la coma, bien grandes.

#### Imagen
- Coma escribe 7.67 con luz en una pared del Observatorio, con el ,67 más grande que el 7; Gheco aplaude con las patitas.

### Micro-misión R04-N04-P5 · Bajo cero

```meta
lugar: El rincón de Coma
personajes: Supernova, Sinapsis
criatura: ogre
carta: comiss | compara dos float; después se salta con ja, jae, jb o jbe, nunca con jg o jl
recompensa: xp 25, oro 25
```

#### Escena
Los frasquitos se rompen si la temperatura baja de cero. El termómetro marca **−1,4** y la alarma está muda.

#### Gheco sugiere
Los números con coma se comparan con **`comiss`** (*compare ss*). Deja la respuesta en `CF` y `ZF`, como una comparación **sin signo**, y pone en 0 las banderas que miran los saltos con signo.

Por eso `jge` («mayor o igual», con signo) después de `comiss` salta **siempre**, dé lo que dé la comparación. El que corresponde es **`jae`** (*above or equal*, por encima o igual).

`xorps xmm1, xmm1` es la manera más corta de tener un 0.0.

#### Desafío
Usá el salto que entiende a `comiss`.

#### Pasos
1. Ejecutá: dice que está todo bien, con 1,4 bajo cero.
2. Cambiá `jge` por `jae`.
3. Ejecutá: tiene que sonar la alarma.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn puts

section '.text' executable
main:
        push    rbp
        movss   xmm0, [temperatura]
        xorps   xmm1, xmm1              ; 0.0
        comiss  xmm0, xmm1              ; ¿la temperatura contra 0?
        lea     rdi, [t_bien]
        jge     .avisar                 ; 0 o mas: todo bien
        lea     rdi, [t_alarma]
.avisar:
        call    puts
        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
temperatura dd -1.4
t_bien      db 'Todo bien.', 0
t_alarma    db 'ALARMA: los frascos se congelan.', 0

section '.note.GNU-stack'
```

#### Salida esperada
```
ALARMA: los frascos se congelan.
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn puts

section '.text' executable
main:
        push    rbp
        movss   xmm0, [temperatura]
        xorps   xmm1, xmm1              ; 0.0
        comiss  xmm0, xmm1              ; ¿la temperatura contra 0?
        lea     rdi, [t_bien]
        jae     .avisar                 ; 0 o mas: todo bien
        lea     rdi, [t_alarma]
.avisar:
        call    puts
        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
temperatura dd -1.4
t_bien      db 'Todo bien.', 0
t_alarma    db 'ALARMA: los frascos se congelan.', 0

section '.note.GNU-stack'
```

#### Al superarla
Suena una campana finita y Nova abriga los frascos con su manto. —El número estaba bien, la comparación estaba bien —dice—. Y el salto miraba para otro lado. —Un ogro clásico —dice Sinapsis.

#### Imagen
- Un estante de frasquitos de luz con escarcha; Supernova los cubre con el abrigo mientras una campanita suena y un termómetro marca -1.4.

### Micro-misión R04-N04-P6 · Diez décimos

```meta
lugar: El rincón de Coma
personajes: Supernova, Gheco
criatura: ogre
carta: 0.1 no es exacto | sumarlo muchas veces junta error: mejor contar con enteros y multiplicar una vez
recompensa: xp 30, oro 30
```

#### Escena
Coma llena un frasco con un cuentagotas de **un décimo**. Diez gotas, ni una más. La marca dice que se pasó. Por poquísimo, pero se pasó.

—Yo conté bien —dice, a punto de llorar.

#### Gheco sugiere
Contaste bien. Pasa que un décimo **no se puede escribir exacto en binario**, igual que un tercio en decimal (0,3333…). Se guarda redondeado, y cada suma arrastra ese pedacito.

La salida es contar con **enteros**, que son exactos, y multiplicar **una sola vez** al final: 10 gotas × 0,1. Es lo que hacen los juegos con el tiempo.

#### Desafío
Cambiá las diez sumas por una multiplicación.

#### Pasos
1. Ejecutá y mirá las últimas cifras.
2. Cambiá `xorps   xmm0, xmm0` por `cvtsi2ss xmm0, ecx`: `XMM0` pasa a valer 10.0.
3. Cambiá `addss   xmm0, [gota]` por `mulss   xmm0, [gota]` (*multiply*, multiplicar).
4. Borrá los dos renglones de abajo, `dec ecx` y `jnz .otra`: ya no hay bucle.
5. Ejecutá.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        mov     ecx, 10                 ; diez gotas
        xorps   xmm0, xmm0              ; el frasco vacio: 0.0
.otra:  addss   xmm0, [gota]            ; una gota mas
        dec     ecx
        jnz     .otra

        cvtss2sd xmm0, xmm0
        lea     rdi, [formato]
        mov     eax, 1
        call    printf
        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
gota        dd 0.1
formato     db 'En el frasco hay %.9f', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
En el frasco hay 1.000000000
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
        mov     ecx, 10                 ; diez gotas
        cvtsi2ss xmm0, ecx              ; 10.0
        mulss   xmm0, [gota]            ; 10 x 0.1, de una

        cvtss2sd xmm0, xmm0
        lea     rdi, [formato]
        mov     eax, 1
        call    printf
        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
gota        dd 0.1
formato     db 'En el frasco hay %.9f', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
—Entonces no era yo —dice Coma. —Eran los decimales —dice Nova—. A vos te salió perfecto.

#### Imagen
- Coma con un cuentagotas y un frasco cuya marca se pasa por un pelito; a través de una lupa se ve el sobrante diminuto.

### Micro-misión R04-N04-P7 · Cuatro con coma

```meta
lugar: El rincón de Coma
personajes: Supernova, Sinapsis
criatura: hidra
carta: addps | suma los cuatro float de un XMM a la vez: la p es de packed, varios juntos
recompensa: xp 25, oro 25
```

#### Escena
Tres cabezas se acercan a Coma, tímidas. —Nosotras también queremos aprender lo de la coma —dicen. Con ella son cuatro.

#### Gheco sugiere
En un `XMM` entran 16 bytes y un `float` ocupa 4: entran **cuatro**. Las órdenes que terminan en **`ps`** (*packed single*, varios `float` juntos) los trabajan a todos.

`addps` es a `addss` lo que un coro a una solista: la misma cuenta, cuatro veces, en una orden. `movups` los carga (la `u`, como en `movdqu`, acepta cualquier dirección).

#### Desafío
Sumale 0,5 a las cuatro alturas a la vez.

#### Pasos
1. Ejecutá: sube solo la primera.
2. Cambiá `addss` por `addps`.
3. Ejecutá: tienen que subir las cuatro.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbx
        movups  xmm0, dqword [alturas]  ; cuatro float
        movups  xmm1, dqword [salto]
        addss   xmm0, xmm1
        movups  dqword [alturas], xmm0

        xor     ebx, ebx
.una:   lea     rcx, [alturas]
        cvtss2sd xmm0, [rcx + rbx*4]    ; de a una, para mostrarlas
        lea     rdi, [formato]
        mov     eax, 1
        call    printf
        inc     ebx
        cmp     ebx, 4
        jb      .una

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
alturas     dd 1.0, 2.25, 3.5, 4.75
salto       dd 0.5, 0.5, 0.5, 0.5
formato     db 'altura %.2f', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
altura 1.50
altura 2.75
altura 4.00
altura 5.25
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
        movups  xmm0, dqword [alturas]  ; cuatro float
        movups  xmm1, dqword [salto]
        addps   xmm0, xmm1
        movups  dqword [alturas], xmm0

        xor     ebx, ebx
.una:   lea     rcx, [alturas]
        cvtss2sd xmm0, [rcx + rbx*4]    ; de a una, para mostrarlas
        lea     rdi, [formato]
        mov     eax, 1
        call    printf
        inc     ebx
        cmp     ebx, 4
        jb      .una

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
alturas     dd 1.0, 2.25, 3.5, 4.75
salto       dd 0.5, 0.5, 0.5, 0.5
formato     db 'altura %.2f', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Las cuatro saltan medio metro, exactamente al mismo tiempo. Coma las mira aterrizar. Ya nadie se ríe de su nombre.

#### Imagen
- Cuatro cabezas de la Hidra flotan a distintas alturas y suben juntas el mismo tramito; Coma, adelante, dirige con una batuta de luz.

### Micro-misión R04-N04-P8 · La coma, en Windows

```meta
lugar: El rincón de Coma (orilla de Windows)
personajes: Supernova, Gheco
criatura: troll
carta: qword [d1] | en Windows, a printf el double le llega por el registro común: invoke lo pone si se lo pasás desde la memoria
recompensa: xp 30, oro 30
```

#### Escena
La misma balanza, con marco de ventana. El cartel vuelve a decir **0.0**. —¿Otra vez sopa? —dice Gheco.

#### Gheco sugiere
La cuenta es igual. Cambia por dónde busca `printf`. En Windows lo busca en el registro **común** que le toca por posición, y para el segundo dato es `RDX`. El `XMM` no lo mira.

Lo más simple es guardarlo en la memoria con `movsd [d1], xmm0` (*move sd*, mover un `double`) y pasarle **`qword [d1]`** a `invoke`, que lo pone en `RDX`. Son 8 bytes, por eso `qword`.

#### Desafío
Guardá el `double` y pasáselo a `invoke`.

#### Pasos
1. Ejecutá: sale 0.0, porque `d1` está vacío.
2. Cambiá `; FALTA: guardar el double en d1` por `movsd [d1], xmm0`.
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
        movss   xmm0, [peso]
        cvtss2sd xmm0, xmm0             ; de float a double
        ; FALTA: guardar el double en d1
        invoke  printf, formato, qword [d1]
        invoke  exit, 0
        endf

section '.data' data readable writeable
peso        dd 36.5
d1          dq 0
formato     db 'La balanza marca %.1f gramos', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Salida esperada
```
La balanza marca 36.5 gramos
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
        movss   xmm0, [peso]
        cvtss2sd xmm0, xmm0             ; de float a double
        movsd   [d1], xmm0
        invoke  printf, formato, qword [d1]
        invoke  exit, 0
        endf

section '.data' data readable writeable
peso        dd 36.5
d1          dq 0
formato     db 'La balanza marca %.1f gramos', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
—En Linux se avisa cuántos van; en Windows se los lleva a otra puerta —resume Nova. —Dos costumbres —dice Sinapsis— para el mismo paquete.

#### Imagen
- La misma balanza de cristal con marco de ventana; un paquete de luz sale de un casillero XMM, pasa por una caja «d1» y entra por la puerta RDX.

## R04-N05 · La gema que cae: la física de un juego

```meta
tipo: tema
criatura: hidra
padre: R04-N04
precio: 0
temas: maq.punto-flotante, juegos.fisica
usa: maq.vectorial, maq.bibliotecas, maq.saltos, prog.matematica-azar, juegos.bucle, juegos.colisiones
```

### Crónica

Algo golpea la cúpula desde afuera. *Toc.* Es una **gema** de luz, del tamaño de un puño, con un puntito de color rosa neón adentro.

—No es de acá —dice Sinapsis, girando el ojo despacio—. Esto es de **Ciudad Arcadia**. Un lugar donde hacen juegos.

Gheco la hace rodar por la baranda. La gema cae, pega contra el piso de cristal, rebota, sube, vuelve a caer.

Nova no le saca los ojos de encima. —¿Alguien **programó** eso? —Alguien programó cada cuadro —dice Sinapsis.

—Yo quiero hacer uno.

### Objetivos

Mover un objeto como en un juego: cuadro por cuadro, con velocidad, gravedad y rebote. Saber si dos cosas se tocan. Conocer el **x87**, la manera vieja de hacer cuentas con coma.

### Antes de empezar

- `movss`, `addss`, `subss`, `mulss` y `comiss`.
- `printf` con números con coma, en Linux y en Windows.

### Explicación

#### Un juego es una película
Un juego dibuja muchas imágenes por segundo. A cada una se la llama **cuadro** (*frame*). Entre un cuadro y el siguiente pasa un ratito fijo, el **paso**. Acá usamos 0,1 segundos, para que se vea bien; un juego de verdad usa unos 0,016 (60 por segundo).

En cada cuadro se hacen dos cuentas:
```
velocidad = velocidad − gravedad × paso
altura    = altura + velocidad × paso
```
- La **gravedad** cambia la velocidad: 9,8 metros por segundo, cada segundo.
- La **velocidad** cambia la altura. Si es negativa, la cosa baja.

Primero una, después la otra, y a dibujar. Este método se llama **de Euler**, por el matemático Leonhard Euler, y lo usan casi todos los juegos.

#### El rebote
Si la altura quedó **por debajo de 0**, la gema atravesó el piso. Se la vuelve a poner arriba cambiándole el signo a la altura, y la velocidad se da vuelta y pierde un poco:
```
si altura < 0:
    altura    = −altura
    velocidad = velocidad × −0,8
```
El `−` la manda para arriba. El `0,8` dice que conserva 8 de cada 10 partes de la velocidad: por eso cada salto es más bajo.

#### ¿Se tocan?
Dos cosas se tocan si la **distancia** entre ellas es menor que un radio. La distancia sale del teorema de Pitágoras: `raíz(dx² + dy²)`, donde `dx` y `dy` son cuánto hay de una a la otra a lo ancho y a lo alto.

Pero la raíz es una cuenta lenta, y se puede evitar: si `distancia < 10`, entonces `distancia² < 100`. Se comparan los cuadrados y listo.

#### El x87: la manera vieja
El chip de números con coma de los años 80 sigue adentro de toda CPU x86. Se llama **x87** y no tiene registros sueltos: tiene una **pila** de ocho, de `ST0` (el de arriba) a `ST7`.
```asm
        fld     qword [dos]     ; poner 2.0 arriba de la pila
        fsqrt                   ; la raiz de lo que esta arriba
        fstp    qword [raiz]    ; sacarlo y guardarlo
```
Sus órdenes empiezan con **`f`**. Por dentro calcula con 80 bits, más que un `double`. Lo vas a ver en código viejo y en alguna cuenta especial; para todo lo demás están los `XMM`.

**En el tablero**, la pila del x87 aparece abajo de los registros. Nuestro emulador la lleva con 64 bits en vez de 80: las últimas cifras de una cuenta larga podrían ser distintas a las de tu CPU.

#### Del 8086 a acá
El 8087 era un chip aparte que se compraba para el 8086, y sus órdenes son estas mismas. Un programa de 1981 con `fld` y `fsqrt` usa lo que ves acá.

### Código de ejemplo

```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
CUADROS = 60                            ; 6 segundos, de a 0.1

        push    rbx
        push    rbp
        sub     rsp, 8
        xor     ebx, ebx                ; EBX = el cuadro
.cuadro:
        movss   xmm0, [gravedad]
        mulss   xmm0, [paso]
        movss   xmm1, [v]
        subss   xmm1, xmm0              ; v = v - gravedad x paso
        movss   [v], xmm1
        mulss   xmm1, [paso]
        addss   xmm1, [y]               ; y = y + v x paso
        movss   [y], xmm1

        xorps   xmm2, xmm2
        comiss  xmm1, xmm2
        jae     .aire                   ; 0 o mas: sigue en el aire
        mulss   xmm1, [menos_uno]       ; atraveso el piso: vuelve arriba
        movss   [y], xmm1
        movss   xmm0, [v]
        mulss   xmm0, [rebote]          ; y sale para el otro lado, mas despacio
        movss   [v], xmm0
.aire:  inc     ebx
        mov     eax, ebx                ; mostrar uno de cada 5 cuadros
        xor     edx, edx
        mov     ecx, 5
        div     ecx
        test    edx, edx
        jnz     .otro
        cvtsi2ss xmm0, ebx              ; el tiempo = cuadro x paso
        mulss   xmm0, [paso]
        cvtss2sd xmm0, xmm0
        cvtss2sd xmm1, [y]
        cvtss2sd xmm2, [v]
        lea     rdi, [formato]
        mov     eax, 3                  ; van tres numeros con coma
        call    printf
.otro:  cmp     ebx, CUADROS
        jb      .cuadro

        xor     eax, eax
        add     rsp, 8
        pop     rbp
        pop     rbx
        ret

section '.data' writeable
y           dd 100.0                    ; la altura
v           dd 0.0                      ; la velocidad
gravedad    dd 9.8
paso        dd 0.1
rebote      dd -0.8
menos_uno   dd -1.0
formato     db 't = %.1f s   altura %6.2f m   velocidad %6.2f', 10, 0

section '.note.GNU-stack'
```

### Salida esperada

```
t = 0.5 s   altura  98.53 m   velocidad  -4.90
t = 1.0 s   altura  94.61 m   velocidad  -9.80
t = 1.5 s   altura  88.24 m   velocidad -14.70
t = 2.0 s   altura  79.42 m   velocidad -19.60
t = 2.5 s   altura  68.15 m   velocidad -24.50
t = 3.0 s   altura  54.43 m   velocidad -29.40
t = 3.5 s   altura  38.26 m   velocidad -34.30
t = 4.0 s   altura  19.64 m   velocidad -39.20
t = 4.5 s   altura   1.43 m   velocidad  35.28
t = 5.0 s   altura  17.60 m   velocidad  30.38
t = 5.5 s   altura  31.32 m   velocidad  25.48
t = 6.0 s   altura  42.59 m   velocidad  20.58
```

### ¿Para qué sirve?

Es la base de todo lo que se mueve en una pantalla. Los motores de juegos (Unity, Godot) hacen esta cuenta en cada cuadro para cada objeto, casi siempre con las mismas órdenes `XMM`, y de a cuatro o más objetos a la vez.

**Mirá el ejemplo:** rebota cerca de los 4,5 segundos. La fórmula del nodo anterior daba 4,518. No coincide justo porque la simulación solo «mira» cada 0,1 segundos. Con un paso más chico, se acerca más.

**Los mismos números en los dos sistemas:** las cuentas de los `XMM` siguen una norma (IEEE 754) que dice hasta cómo redondear. Por eso Linux y Windows dan lo mismo, cifra por cifra.

### Errores habituales

**Ogro: `jge` en el piso.** La gema lo atraviesa y sigue bajando para siempre. Después de `comiss` va `jae`.

**Ogro: dar vuelta la velocidad y no la altura.** La gema queda debajo del piso, rebota de nuevo en el cuadro siguiente y tiembla en el lugar.

**Troll: dejar cosas en la pila del x87.** Cada `fld` pone uno. Si no se sacan con `fstp`, a los ocho se llena y las cuentas dan «no es un número».

### Prueba del sello

- ¿Qué dos cuentas se hacen en cada cuadro, y en qué orden?
- ¿Por qué el rebote multiplica por −0,8?
- ¿Por qué no hace falta la raíz para saber si dos cosas se tocan?
- ¿Qué hacen `fld` y `fstp`?

### Micro-misión R04-N05-P1 · Cada vez más rápido

```meta
lugar: La baranda de la cúpula
personajes: Supernova, Sinapsis
carta: velocidad − gravedad × paso | en cada cuadro, la gravedad le resta un poquito a la velocidad
recompensa: xp 25, oro 25
```

#### Escena
Nova suelta la gema. Sinapsis apaga las luces y las prende diez veces por segundo: se ven gemas quietas, una más abajo que la otra, cada vez más separadas.

#### Gheco sugiere
Cada una de esas imágenes es un **cuadro**. Entre dos cuadros pasa siempre lo mismo, el **paso**: 0,1 segundos.

La gravedad (9,8) le cambia la velocidad un poquito en cada cuadro: `gravedad × paso`. Como la gema va **hacia abajo**, ese poquito se **resta**. La resta de un `float` es `subss` (*subtract*).

Fijate que la variable se llama `paso`. En fasm no puede llamarse `dt`: es una orden del ensamblador.

#### Desafío
Restale a la velocidad lo que le hace la gravedad.

#### Pasos
1. Buscá `___   xmm1, xmm0`.
2. Cambiá `___` por `subss`.
3. Ejecutá: la velocidad tiene que ir de −0.98 a −4.90.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbx
        xor     ebx, ebx                ; EBX = el cuadro
.cuadro:
        movss   xmm0, [gravedad]
        mulss   xmm0, [paso]            ; lo que cambia en un cuadro
        movss   xmm1, [v]
        ___   xmm1, xmm0              ; v = v - gravedad x paso
        movss   [v], xmm1

        inc     ebx
        cvtss2sd xmm0, [v]
        lea     rdi, [formato]
        mov     esi, ebx
        mov     eax, 1
        call    printf
        cmp     ebx, 5
        jb      .cuadro

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
v           dd 0.0
gravedad    dd 9.8
paso        dd 0.1
formato     db 'cuadro %d: velocidad %.2f', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
cuadro 1: velocidad -0.98
cuadro 2: velocidad -1.96
cuadro 3: velocidad -2.94
cuadro 4: velocidad -3.92
cuadro 5: velocidad -4.90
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
        xor     ebx, ebx                ; EBX = el cuadro
.cuadro:
        movss   xmm0, [gravedad]
        mulss   xmm0, [paso]            ; lo que cambia en un cuadro
        movss   xmm1, [v]
        subss   xmm1, xmm0              ; v = v - gravedad x paso
        movss   [v], xmm1

        inc     ebx
        cvtss2sd xmm0, [v]
        lea     rdi, [formato]
        mov     esi, ebx
        mov     eax, 1
        call    printf
        cmp     ebx, 5
        jb      .cuadro

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
v           dd 0.0
gravedad    dd 9.8
paso        dd 0.1
formato     db 'cuadro %d: velocidad %.2f', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
—Es siempre la misma resta —dice Nova—, y sin embargo cada vez va más rápido. —Así funciona casi todo —dice Sinapsis—: un poquito, muchas veces.

#### Imagen
- Una gema rosa neón cayendo, repetida cinco veces como en una foto con flashes, cada vez más separada; Supernova la mira con el brazo extendido.

### Micro-misión R04-N05-P2 · Dónde está ahora

```meta
lugar: La baranda de la cúpula
personajes: Supernova, Gheco
carta: altura + velocidad × paso | la velocidad dice cuánto se mueve en un cuadro
recompensa: xp 25, oro 25
```

#### Escena
—Muy linda la velocidad —dice Gheco—. ¿Y la gema **dónde** está? El número de la altura no se movió.

#### Gheco sugiere
Falta la segunda cuenta del cuadro: `altura = altura + velocidad × paso`.

`XMM1` ya tiene la velocidad nueva. Se la multiplica por el paso y se le suma la altura que había, `[y]`. Se **suma** aunque la gema baje: la velocidad ya es negativa.

#### Desafío
Actualizá la altura en cada cuadro.

#### Pasos
1. En `mulss   xmm1, [___]` poné `paso`.
2. En `addss   xmm1, [___]` poné `y`.
3. Ejecutá: la altura tiene que bajar, cada vez más rápido.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbx
        xor     ebx, ebx                ; EBX = el cuadro
.cuadro:
        movss   xmm0, [gravedad]
        mulss   xmm0, [paso]
        movss   xmm1, [v]
        subss   xmm1, xmm0              ; v = v - gravedad x paso
        movss   [v], xmm1

        mulss   xmm1, [___]            ; cuanto se movio en este cuadro
        addss   xmm1, [___]               ; y = y + eso
        movss   [y], xmm1

        inc     ebx
        cvtss2sd xmm0, [y]
        lea     rdi, [formato]
        mov     esi, ebx
        mov     eax, 1
        call    printf
        cmp     ebx, 8
        jb      .cuadro

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
y           dd 100.0
v           dd 0.0
gravedad    dd 9.8
paso        dd 0.1
formato     db 'cuadro %d: altura %.2f', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
cuadro 1: altura 99.90
cuadro 2: altura 99.71
cuadro 3: altura 99.41
cuadro 4: altura 99.02
cuadro 5: altura 98.53
cuadro 6: altura 97.94
cuadro 7: altura 97.26
cuadro 8: altura 96.47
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
        xor     ebx, ebx                ; EBX = el cuadro
.cuadro:
        movss   xmm0, [gravedad]
        mulss   xmm0, [paso]
        movss   xmm1, [v]
        subss   xmm1, xmm0              ; v = v - gravedad x paso
        movss   [v], xmm1

        mulss   xmm1, [paso]            ; cuanto se movio en este cuadro
        addss   xmm1, [y]               ; y = y + eso
        movss   [y], xmm1

        inc     ebx
        cvtss2sd xmm0, [y]
        lea     rdi, [formato]
        mov     esi, ebx
        mov     eax, 1
        call    printf
        cmp     ebx, 8
        jb      .cuadro

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
y           dd 100.0
v           dd 0.0
gravedad    dd 9.8
paso        dd 0.1
formato     db 'cuadro %d: altura %.2f', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Al lado de la gema de verdad cae otra, dibujada con números. Van **parejas**. Gheco mira una, mira la otra. —¿Cuál es la que programaste vos?

#### Imagen
- Dos gemas idénticas cayendo a la par: una de cristal y la otra hecha de cifras luminosas; Gheco las mira confundido.

### Micro-misión R04-N05-P3 · El piso existe

```meta
lugar: La baranda de la cúpula
personajes: Supernova, Sinapsis
criatura: ogre
carta: el rebote | si la altura es negativa, se le cambia el signo; la velocidad se multiplica por -0.8
recompensa: xp 30, oro 30
```

#### Escena
La gema de cristal rebota. La de números atraviesa el piso, sigue de largo y se pierde hacia el centro de la Constelación. —Nadie le contó del piso —dice Sinapsis.

#### Gheco sugiere
Después de mover la gema hay que preguntar: ¿la altura quedó **por debajo de 0**? Si es así, dos arreglos:
- la altura cambia de signo, para sacarla de abajo del piso;
- la velocidad se da vuelta y pierde un poco: se multiplica por **−0,8**, que está en `[rebote]`.

El primero ya está hecho. Falta el segundo.

#### Desafío
Dale vuelta la velocidad en el rebote.

#### Pasos
1. Ejecutá: la altura cambia de signo, pero la gema tiembla en el piso. Va para abajo todo el tiempo.
2. Cambiá `; FALTA: dar vuelta la velocidad` por `mulss xmm0, [rebote]`.
3. Ejecutá: después del rebote, la altura tiene que volver a subir.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbx
        xor     ebx, ebx                ; EBX = el cuadro
.cuadro:
        movss   xmm0, [gravedad]
        mulss   xmm0, [paso]
        movss   xmm1, [v]
        subss   xmm1, xmm0
        movss   [v], xmm1
        mulss   xmm1, [paso]
        addss   xmm1, [y]
        movss   [y], xmm1

        xorps   xmm2, xmm2              ; 0.0: el piso
        comiss  xmm1, xmm2
        jae     .aire                   ; 0 o mas: sigue en el aire
        mulss   xmm1, [menos_uno]       ; la altura, otra vez arriba del piso
        movss   [y], xmm1
        movss   xmm0, [v]
        ; FALTA: dar vuelta la velocidad
        movss   [v], xmm0
.aire:
        inc     ebx
        cvtss2sd xmm0, [y]
        lea     rdi, [formato]
        mov     esi, ebx
        mov     eax, 1
        call    printf
        cmp     ebx, 10
        jb      .cuadro

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
y           dd 1.5
v           dd 0.0
gravedad    dd 9.8
paso        dd 0.1
rebote      dd -0.8
menos_uno   dd -1.0
formato     db 'cuadro %2d: altura %.2f', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
cuadro  1: altura 1.40
cuadro  2: altura 1.21
cuadro  3: altura 0.91
cuadro  4: altura 0.52
cuadro  5: altura 0.03
cuadro  6: altura 0.56
cuadro  7: altura 0.93
cuadro  8: altura 1.20
cuadro  9: altura 1.38
cuadro 10: altura 1.46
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
        xor     ebx, ebx                ; EBX = el cuadro
.cuadro:
        movss   xmm0, [gravedad]
        mulss   xmm0, [paso]
        movss   xmm1, [v]
        subss   xmm1, xmm0
        movss   [v], xmm1
        mulss   xmm1, [paso]
        addss   xmm1, [y]
        movss   [y], xmm1

        xorps   xmm2, xmm2              ; 0.0: el piso
        comiss  xmm1, xmm2
        jae     .aire                   ; 0 o mas: sigue en el aire
        mulss   xmm1, [menos_uno]       ; la altura, otra vez arriba del piso
        movss   [y], xmm1
        movss   xmm0, [v]
        mulss   xmm0, [rebote]
        movss   [v], xmm0
.aire:
        inc     ebx
        cvtss2sd xmm0, [y]
        lea     rdi, [formato]
        mov     esi, ebx
        mov     eax, 1
        call    printf
        cmp     ebx, 10
        jb      .cuadro

        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
y           dd 1.5
v           dd 0.0
gravedad    dd 9.8
paso        dd 0.1
rebote      dd -0.8
menos_uno   dd -1.0
formato     db 'cuadro %2d: altura %.2f', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
¡Toc! La gema de números pega en el piso y sube. —¡Rebotó! —grita Nova, y se tapa la boca. Las supernovas serias no gritan. Las otras, sí.

#### Imagen
- La gema de cifras luminosas rebota en el piso de cristal con un anillo de chispas; Supernova salta con los brazos en alto y la Hidra festeja atrás.

### Micro-misión R04-N05-P4 · La misma gema, en Windows

```meta
lugar: La baranda de la cúpula (orilla de Windows)
personajes: Supernova, Gheco
carta: la física no cambia | subss, mulss y comiss son iguales en los dos sistemas; cambia cómo se muestra
recompensa: xp 30, oro 30
```

#### Escena
—¿Y allá cae igual? —pregunta Gheco, señalando la orilla de las ventanas. —La gravedad no sabe de sistemas operativos —dice Nova.

#### Gheco sugiere
El corazón del programa se copia tal cual. Lo que hay que mirar es el **orden** de las dos cuentas: primero la velocidad y después la altura, con la velocidad **ya cambiada**.

Acá quedó un hueco en la primera: la gravedad se multiplica por el paso **antes** de restarla.

Para mostrar, el `double` va por la memoria: `movsd [d1], xmm0` y `qword [d1]`.

#### Desafío
Multiplicá la gravedad por el paso.

#### Pasos
1. Ejecutá: la gema baja a una velocidad ridícula, porque le resta 9,8 enteros en cada cuadro.
2. Cambiá `; FALTA: por el paso` por `mulss xmm0, [paso]`.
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
        xor     ebx, ebx                ; EBX = el cuadro
.cuadro:
        movss   xmm0, [gravedad]
        ; FALTA: por el paso
        movss   xmm1, [v]
        subss   xmm1, xmm0              ; v = v - gravedad x paso
        movss   [v], xmm1
        mulss   xmm1, [paso]
        addss   xmm1, [y]               ; y = y + v x paso
        movss   [y], xmm1

        inc     ebx
        cvtss2sd xmm0, [y]
        movsd   [d1], xmm0
        cvtss2sd xmm0, [v]
        movsd   [d2], xmm0
        invoke  printf, formato, rbx, qword [d1], qword [d2]
        cmp     ebx, 8
        jb      .cuadro
        invoke  exit, 0
        endf

section '.data' data readable writeable
y           dd 100.0
v           dd 0.0
gravedad    dd 9.8
paso        dd 0.1
d1          dq 0
d2          dq 0
formato     db 'cuadro %d: altura %.2f, velocidad %.2f', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Salida esperada
```
cuadro 1: altura 99.90, velocidad -0.98
cuadro 2: altura 99.71, velocidad -1.96
cuadro 3: altura 99.41, velocidad -2.94
cuadro 4: altura 99.02, velocidad -3.92
cuadro 5: altura 98.53, velocidad -4.90
cuadro 6: altura 97.94, velocidad -5.88
cuadro 7: altura 97.26, velocidad -6.86
cuadro 8: altura 96.47, velocidad -7.84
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
        xor     ebx, ebx                ; EBX = el cuadro
.cuadro:
        movss   xmm0, [gravedad]
        mulss   xmm0, [paso]
        movss   xmm1, [v]
        subss   xmm1, xmm0              ; v = v - gravedad x paso
        movss   [v], xmm1
        mulss   xmm1, [paso]
        addss   xmm1, [y]               ; y = y + v x paso
        movss   [y], xmm1

        inc     ebx
        cvtss2sd xmm0, [y]
        movsd   [d1], xmm0
        cvtss2sd xmm0, [v]
        movsd   [d2], xmm0
        invoke  printf, formato, rbx, qword [d1], qword [d2]
        cmp     ebx, 8
        jb      .cuadro
        invoke  exit, 0
        endf

section '.data' data readable writeable
y           dd 100.0
v           dd 0.0
gravedad    dd 9.8
paso        dd 0.1
d1          dq 0
d2          dq 0
formato     db 'cuadro %d: altura %.2f, velocidad %.2f', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
Las mismas alturas, hasta la última cifra. —Hay una norma —explica Sinapsis— que dice cómo redondear cada cuenta. Todas las CPU la cumplen. —Un acuerdo —dice Nova— entre gente que nunca se vio.

#### Imagen
- La cúpula dividida en dos orillas, una con marco de ventana; en las dos cae la misma gema a la misma altura, unidas por una línea horizontal de luz.

### Micro-misión R04-N05-P5 · La máquina de los abuelos

```meta
lugar: El sótano del Observatorio
personajes: Supernova, Sinapsis
carta: fld, fsqrt, fstp | el x87: poner arriba de la pila, hacer la cuenta, sacar y guardar
recompensa: xp 25, oro 25
```

#### Escena
En el sótano hay una máquina tapada con una lona. Sinapsis la destapa con cuidado y su núcleo de bronce brilla. —Con esta hacía las cuentas con coma **mi** generación.

#### Gheco sugiere
Es el **x87**. No tiene registros sueltos: tiene una **pila**, como la de siempre, pero de números con coma. El de arriba se llama `ST0`.

- `fld qword [dos]` (*load*, cargar) pone 2.0 arriba.
- **`fsqrt`** saca la raíz de lo que está arriba y la deja ahí.
- `fstp qword [raiz]` (*store and pop*, guardar y sacar) se la lleva a la memoria.

Al lado, `sqrtsd` hace la misma raíz con los `XMM`, para comparar. Es `sqrtss` para un `double`.

#### Desafío
Hacé la cuenta con la máquina vieja.

#### Pasos
1. Buscá el `___` que está solo, entre `fld` y `fstp`.
2. Cambialo por `fsqrt`.
3. Ejecutá: las dos máquinas tienen que dar lo mismo.
4. Con *Paso a paso*, mirá la pila del x87 en el tablero.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf

section '.text' executable
main:
        push    rbp
        fld     qword [dos]             ; 2.0 arriba de la pila: ST0
        ___                           ; ST0 = su raiz
        fstp    qword [raiz]            ; sacarla y guardarla

        movsd   xmm0, [raiz]
        movsd   xmm1, [dos]
        sqrtsd  xmm1, xmm1              ; la misma cuenta, con los XMM
        lea     rdi, [formato]
        mov     eax, 2                  ; van dos numeros con coma
        call    printf
        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
dos         dq 2.0
raiz        dq 0.0
formato     db 'Con el x87: %.15f', 10, 'Con XMM:    %.15f', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Con el x87: 1.414213562373095
Con XMM:    1.414213562373095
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
        fld     qword [dos]             ; 2.0 arriba de la pila: ST0
        fsqrt                           ; ST0 = su raiz
        fstp    qword [raiz]            ; sacarla y guardarla

        movsd   xmm0, [raiz]
        movsd   xmm1, [dos]
        sqrtsd  xmm1, xmm1              ; la misma cuenta, con los XMM
        lea     rdi, [formato]
        mov     eax, 2                  ; van dos numeros con coma
        call    printf
        xor     eax, eax                ; return 0
        pop     rbp
        ret

section '.data' writeable
dos         dq 2.0
raiz        dq 0.0
formato     db 'Con el x87: %.15f', 10, 'Con XMM:    %.15f', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
La máquina vieja carraspea, gira dos engranajes y escupe quince cifras perfectas. —Sigue andando —dice Nova. —Lo bien hecho —dice Sinapsis, y la tapa despacio— no se apura en irse.

#### Imagen
- Un sótano cálido con una máquina de bronce de ocho bandejas apiladas; Sinapsis apoya una mano de luz sobre ella y Supernova mira la cinta de papel que sale.

### Micro-misión R04-N05-P6 · El Encargo del Gremio: ¿la tocó?

```meta
lugar: La baranda de la cúpula
personajes: Supernova, Gheco
criatura: hidra
carta: distancia al cuadrado | dx·dx + dy·dy contra radio·radio: se sabe si se tocan sin sacar la raíz
recompensa: xp 40, oro 40
```

#### Escena
Tres gemas más golpean la cúpula. El Gremio quiere saber cuáles **toca** Nova desde donde está, y rápido: en un juego se pregunta sesenta veces por segundo.

#### Gheco sugiere
Es el teorema de Pitágoras: `distancia² = dx² + dy²`. Para saber si es menor que 10 no hace falta la raíz: se comparan los **cuadrados**, con 100.

- `dx` ya está al cuadrado en `XMM0`.
- A `dy`, en `XMM1`, le falta multiplicarse **por sí misma**: `mulss xmm1, xmm1`.
- Después se suman las dos con `addss xmm0, xmm1`.

#### Desafío
Completá la distancia al cuadrado.

#### Pasos
1. Ejecutá: dice que las tres se tocan, y una está lejos.
2. Cambiá `; FALTA: dy al cuadrado` por `mulss xmm1, xmm1`.
3. Cambiá `; FALTA: sumar los dos` por `addss xmm0, xmm1`.
4. Ejecutá: tienen que ser dos.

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
        sub     rsp, 8
        xor     ebx, ebx                ; EBX = la gema
        xor     r12d, r12d              ; R12 = cuantas toca
.gema:
        lea     rcx, [gemas_x]
        lea     rdx, [gemas_y]
        movss   xmm0, [rcx + rbx*4]
        subss   xmm0, [nova_x]          ; dx
        mulss   xmm0, xmm0              ; dx al cuadrado
        movss   xmm1, [rdx + rbx*4]
        subss   xmm1, [nova_y]          ; dy
        ; FALTA: dy al cuadrado
        ; FALTA: sumar los dos

        lea     rdx, [t_lejos]
        comiss  xmm0, [radio2]          ; ¿menos de 10 x 10?
        jae     .mostrar
        lea     rdx, [t_toca]
        inc     r12d
.mostrar:
        inc     ebx
        lea     rdi, [f_gema]
        mov     esi, ebx
        xor     eax, eax
        call    printf
        cmp     ebx, 3
        jb      .gema

        lea     rdi, [f_total]
        mov     esi, r12d
        xor     eax, eax
        call    printf
        xor     eax, eax                ; return 0
        add     rsp, 8
        pop     r12
        pop     rbx
        ret

section '.data' writeable
nova_x      dd 100.0
nova_y      dd 100.0
gemas_x     dd 103.0, 106.0, 95.0
gemas_y     dd 104.0, 130.0, 98.0
radio2      dd 100.0                    ; 10 x 10
f_gema      db 'gema %d: %s', 10, 0
t_toca      db 'la toca', 0
t_lejos     db 'lejos', 0
f_total     db 'Toca %d', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
gema 1: la toca
gema 2: lejos
gema 3: la toca
Toca 2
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
        sub     rsp, 8
        xor     ebx, ebx                ; EBX = la gema
        xor     r12d, r12d              ; R12 = cuantas toca
.gema:
        lea     rcx, [gemas_x]
        lea     rdx, [gemas_y]
        movss   xmm0, [rcx + rbx*4]
        subss   xmm0, [nova_x]          ; dx
        mulss   xmm0, xmm0              ; dx al cuadrado
        movss   xmm1, [rdx + rbx*4]
        subss   xmm1, [nova_y]          ; dy
        mulss   xmm1, xmm1              ; dy al cuadrado
        addss   xmm0, xmm1              ; la distancia al cuadrado

        lea     rdx, [t_lejos]
        comiss  xmm0, [radio2]          ; ¿menos de 10 x 10?
        jae     .mostrar
        lea     rdx, [t_toca]
        inc     r12d
.mostrar:
        inc     ebx
        lea     rdi, [f_gema]
        mov     esi, ebx
        xor     eax, eax
        call    printf
        cmp     ebx, 3
        jb      .gema

        lea     rdi, [f_total]
        mov     esi, r12d
        xor     eax, eax
        call    printf
        xor     eax, eax                ; return 0
        add     rsp, 8
        pop     r12
        pop     rbx
        ret

section '.data' writeable
nova_x      dd 100.0
nova_y      dd 100.0
gemas_x     dd 103.0, 106.0, 95.0
gemas_y     dd 104.0, 130.0, 98.0
radio2      dd 100.0                    ; 10 x 10
f_gema      db 'gema %d: %s', 10, 0
t_toca      db 'la toca', 0
t_lejos     db 'lejos', 0
f_total     db 'Toca %d', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Nova estira la mano dos veces y atrapa dos gemas. La tercera pasa de largo, justo, por donde decía la cuenta. Las treinta y dos cabezas aplauden (es un decir).

#### Imagen
- Supernova rodeada por un círculo de luz: dos gemas adentro, que ella atrapa, y una afuera; líneas finas marcan las distancias a lo ancho y a lo alto.

### Micro-misión R04-N05-P7 · La invitación

```meta
lugar: La baranda de la cúpula (orilla de Windows)
personajes: Supernova, Sinapsis, Gheco
criatura: hidra
carta: menor que el radio | comiss y jae: si la distancia al cuadrado no es menor, no se tocan
recompensa: xp 40, oro 40
```

#### Escena
Una última gema viene derecho hacia Nova. Adentro, el puntito rosa neón late como un corazón.

—Esta no la quiero esquivar —dice—. Quiero saber **en qué cuadro** llega.

#### Gheco sugiere
La gema avanza 3,5 por cuadro. En cada uno se calcula la distancia al cuadrado y se la compara con el radio al cuadrado, 100.

La comparación ya está hecha con `comiss`. Falta el salto: si **no** es menor («por encima o igual»), se pasa al cuadro siguiente. Es el salto que entiende a `comiss`.

#### Desafío
Seguí mirando cuadros hasta que la gema llegue.

#### Pasos
1. Buscá `___     .cuadro`, abajo del `comiss`.
2. Cambiá `___` por `jae`.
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
        xor     ebx, ebx                ; EBX = el cuadro
.cuadro:
        inc     ebx
        movss   xmm0, [gema_x]
        subss   xmm0, [avanza]          ; la gema se acerca
        movss   [gema_x], xmm0

        subss   xmm0, [nova_x]          ; dx
        mulss   xmm0, xmm0
        movss   xmm1, [gema_y]
        subss   xmm1, [nova_y]          ; dy
        mulss   xmm1, xmm1
        addss   xmm0, xmm1              ; la distancia al cuadrado
        comiss  xmm0, [radio2]
        ___     .cuadro                 ; todavia no llego

        sqrtss  xmm0, xmm0              ; ahora si, la distancia de verdad
        cvtss2sd xmm0, xmm0
        movsd   [d1], xmm0
        invoke  printf, formato, rbx, qword [d1]
        invoke  exit, 0
        endf

section '.data' data readable writeable
nova_x      dd 100.0
nova_y      dd 100.0
gema_x      dd 190.0
gema_y      dd 106.0
avanza      dd 3.5
radio2      dd 100.0
d1          dq 0
formato     db 'Llego en el cuadro %d, a %.2f de distancia', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Salida esperada
```
Llego en el cuadro 24, a 8.49 de distancia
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
        xor     ebx, ebx                ; EBX = el cuadro
.cuadro:
        inc     ebx
        movss   xmm0, [gema_x]
        subss   xmm0, [avanza]          ; la gema se acerca
        movss   [gema_x], xmm0

        subss   xmm0, [nova_x]          ; dx
        mulss   xmm0, xmm0
        movss   xmm1, [gema_y]
        subss   xmm1, [nova_y]          ; dy
        mulss   xmm1, xmm1
        addss   xmm0, xmm1              ; la distancia al cuadrado
        comiss  xmm0, [radio2]
        jae     .cuadro                 ; todavia no llego

        sqrtss  xmm0, xmm0              ; ahora si, la distancia de verdad
        cvtss2sd xmm0, xmm0
        movsd   [d1], xmm0
        invoke  printf, formato, rbx, qword [d1]
        invoke  exit, 0
        endf

section '.data' data readable writeable
nova_x      dd 100.0
nova_y      dd 100.0
gema_x      dd 190.0
gema_y      dd 106.0
avanza      dd 3.5
radio2      dd 100.0
d1          dq 0
formato     db 'Llego en el cuadro %d, a %.2f de distancia', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL'
import  msvcrt, printf, 'printf', exit, 'exit'
```

#### Al superarla
La gema se abre en la palma de Nova como una carta. Adentro hay una voz de chica, con música de fichines atrás:

—*Vi tu gema rebotar desde acá. Linda física. ¿Te animás a hacer **un juego entero**? Traé el guantelete. Yo pongo la ciudad.* — Y una firma, en rosa neón: **Kira**.

Del otro lado de la cúpula, muy lejos, se enciende una ciudad de luces. Y detrás de la ciudad, algo enorme abre un ojo.

#### Imagen
- La palma de Supernova con una gema abierta como una flor y un holograma rosa neón con un joystick y una firma; al fondo, la silueta encendida de Ciudad Arcadia y, detrás, un gran ojo de dragón entre las estrellas.
- Coma y las demás cabezas de la Hidra se asoman a mirar.
