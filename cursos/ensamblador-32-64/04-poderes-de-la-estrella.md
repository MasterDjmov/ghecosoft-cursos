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

### Referencias

- [`cpuid`](https://www.felixcloutier.com/x86/cpuid) · qué contesta cada pregunta · referencia de órdenes x86, en inglés
- [Los manuales de Intel](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html) · la descripción completa de la CPU, en PDF, en inglés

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

### Referencias

- [`paddb`](https://www.felixcloutier.com/x86/paddb:paddw:paddd:paddq) · dieciséis sumas de una vez · referencia de órdenes x86, en inglés
- [Guía de Intel de SSE y AVX](https://www.intel.com/content/www/us/en/docs/intrinsics-guide/index.html) · buscador de órdenes vectoriales, con lo que hace cada una, en inglés
- [SIMD](https://es.wikipedia.org/wiki/SIMD) · la idea de una orden y muchos datos · Wikipedia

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

### Referencias

- [`rdtsc`](https://www.felixcloutier.com/x86/rdtsc) · el contador de la CPU · referencia de órdenes x86, en inglés
- [Las guías de Agner Fog](https://www.agner.org/optimize/) · cómo hacer programas más rápidos y cuánto tarda cada orden, en inglés
- [Guía de Intel de SSE y AVX](https://www.intel.com/content/www/us/en/docs/intrinsics-guide/index.html) · buscador de órdenes vectoriales, con lo que hace cada una, en inglés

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

### Referencias

- [0,1 + 0,2](https://0.30000000000000004.com/) · por qué no da 0,3, en cada lenguaje, en inglés
- [IEEE 754](https://es.wikipedia.org/wiki/IEEE_754) · cómo se guarda un número con coma · Wikipedia
- [`addsd`](https://www.felixcloutier.com/x86/addsd) · sumar dos `double` · referencia de órdenes x86, en inglés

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
item: Coma de Cristal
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

### Referencias

- [`comiss`](https://www.felixcloutier.com/x86/comiss) · comparar dos números con coma · referencia de órdenes x86, en inglés
- [`cvtsi2sd`](https://www.felixcloutier.com/x86/cvtsi2sd) · pasar de entero a número con coma · referencia de órdenes x86, en inglés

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

## R04-N06 · Ciudad Arcadia: una ventana para jugar (SDL2)

```meta
tipo: tema
criatura: ogre
padre: R04-N05
precio: 0
temas: graf.sdl
usa: maq.bibliotecas, maq.convenciones, maq.pila, gui.dibujo
```

### Crónica

El puente que sale del Observatorio está hecho de letras de neón. Del otro lado hay calles, máquinas que titilan, una montaña rusa. **Ciudad Arcadia.**

Una chica espera sentada en la baranda. Pelo negro corto, un mechón cian, y un mando de juego sujeto al brazo.

Nova la conoce. La vio mil veces desde adentro del Gólem, cuando ella era apenas una chispa y esa chica bajaba de las Forjas a contestarle por el ojo.

—¡**Kira**!

—Creciste —dice Kira, y se baja de un salto—. Yo también. Vi rebotar tu gema. Eso ya es medio juego.

—¿Y el otro medio? —pregunta Nova.

Kira señala una pantalla enorme, apagada, en el medio de la plaza. —Que **se vea**.

Detrás de la ciudad, en el cielo, algo enorme cambia de posición y se vuelve a dormir. Kira ni se da vuelta. —Después te lo presento.

### Objetivos

Abrir la ventana de un juego con **SDL2** desde asm, pintarla, enterarse de qué falló y cerrarla bien. En Linux y en Windows.

### Antes de empezar

- Llamar funciones de una biblioteca, con `extrn` en Linux y con `import` en Windows.
- Las dos convenciones: qué registro lleva cada dato en cada sistema.
- La pila alineada a 16 antes de cada `call`.

### Explicación

#### Qué es SDL2
Ya abriste ventanas a mano: con `CreateWindowExA` en Windows y con Xlib en Linux. Eran dos programas distintos para hacer lo mismo.

**SDL2** (*Simple DirectMedia Layer*) es una biblioteca gratis, escrita en C, que hace ese trabajo por vos. Da la ventana, el dibujo, el teclado, el mouse y el sonido, y las funciones **se llaman igual en todos los sistemas**. La usan muchísimos juegos, chicos y enormes.

Para nosotros son funciones de C, como `printf`. Se llaman igual que cualquier otra.

#### Los cinco pasos
```
SDL_Init            1. arrancar SDL
SDL_CreateWindow    2. la ventana
SDL_CreateRenderer  3. con qué se dibuja
   (dibujar)        4. pintar y mostrar
SDL_Quit            5. cerrar y devolver todo
```

#### El renderer
El ***renderer*** (de *render*, «dibujar») es quien dibuja en la ventana. Todas las funciones de dibujo lo piden como primer dato. Es lo mismo que el **DC** de Windows o el **GC** de Xlib, pero trabaja con la placa de video, así que es muy rápido.

#### La hoja escondida
Lo que se dibuja **no aparece** enseguida en la ventana. Va a una hoja escondida. Cuando el dibujo está completo, `SDL_RenderPresent` la muestra entera, de una vez. Así nadie ve un dibujo a medio hacer. Esta idea se llama **doble búfer**: dos hojas, una a la vista y otra en la que se trabaja.

#### Qué registro lleva cada dato
`SDL_CreateWindow` recibe **seis** datos: título, x, y, ancho, alto y opciones.

| | 1.º | 2.º | 3.º | 4.º | 5.º | 6.º |
|---|---|---|---|---|---|---|
| Linux | `RDI` | `RSI` | `RDX` | `RCX` | `R8` | `R9` |
| Windows | `RCX` | `RDX` | `R8` | `R9` | en la pila | en la pila |

En Windows usamos `invoke`, que acomoda todo solo, también lo de la pila.

#### Requisitos: SDL2 en tu compu
En el tablero no hace falta nada: trae un SDL2 de mentira que responde como el de verdad. Para correr los programas en tu compu, **sí** hay que instalarlo.

**Linux (Ubuntu, Debian, Mint):**
```bash
sudo apt install gcc libsdl2-dev
sdl2-config --version      # tiene que contestar 2.algo
```
Se arma así:
```bash
fasm2 main.asm main.o
gcc -no-pie main.o -lSDL2 -o main
./main
```
`-lSDL2` le dice a `gcc` que enlace con esa biblioteca.

**Windows:** hace falta un solo archivo, `SDL2.dll`.
1. Entrá a la página oficial: https://github.com/libsdl-org/SDL/releases y buscá una versión que empiece con **2** (la 3 es otra biblioteca).
2. Bajá `SDL2-2.x.x-win32-x64.zip`. Es la de **64 bits**, como tus programas.
3. Descomprimila y copiá `SDL2.dll` **en la misma carpeta** que tu `.exe`.
```
fasm2 main.asm main.exe
main.exe
```
Con el botón **Para la compu** del tablero, el `.zip` de Windows ya trae la `SDL2.dll`.

### Código de ejemplo

```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderPresent
extrn SDL_Delay
extrn SDL_Quit

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

        mov     rdi, r12                ; rosa neon: rojo, verde, azul, opacidad
        mov     esi, 255
        mov     edx, 45
        mov     ecx, 149
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear         ; pintar toda la hoja
        mov     rdi, r12
        call    SDL_RenderPresent       ; y mostrarla
        mov     edi, 1500               ; un segundo y medio
        call    SDL_Delay

        lea     rdi, [t_fin]
        xor     eax, eax
        call    printf
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
t_ventana   db 'Ciudad Arcadia', 0
t_fin       db 'La pantalla se encendio.', 10, 0

section '.note.GNU-stack'
```

### Salida esperada

```
La pantalla se encendio.
```

### ¿Para qué sirve?

Este esqueleto es el comienzo de casi todos los juegos hechos con SDL2, en cualquier lenguaje. En C se escribe con las mismas funciones, en el mismo orden.

**¿Y el curso de Videojuegos?** Ahí se usa **SDL3**, la versión siguiente, y en C. Es la misma idea con algunos nombres cambiados. Si querés hacer juegos largos, es el lugar; acá venimos a ver qué pasa **por debajo**.

**En el tablero:** la ventana aparece abajo del código. Podés tocarla con el mouse, usar el teclado y cerrarla con la ✕. La pestaña **Sistema** anota cada llamada a SDL y qué contestó.

### Errores habituales

**Ogro: la pila desalineada.** El programa se cae **adentro** de SDL, en una función que no escribiste. SDL usa órdenes `XMM` alineadas, y además carga otras bibliotecas. Si una biblioteca grande se cae sin motivo a la vista, contá los `push`.

**Troll: dibujar y no mostrar.** Sin `SDL_RenderPresent`, la ventana queda negra. El dibujo existe, pero en la hoja escondida.

**Goblin: `err` y `ok` como nombres.** `err` es una orden de fasm2, y no puede ser una etiqueta: *symbol 'err' is undefined or out of scope*. Usá `t_err`, o `t_error`.

**Ogro: olvidarse de `SDL_Quit`.** SDL toma la placa de video y el teclado. Lo que se abrió, se cierra.

### Prueba del sello

- ¿Qué te da SDL2 que antes hacías a mano?
- ¿Qué es el *renderer*?
- ¿Por qué lo dibujado no se ve hasta `SDL_RenderPresent`?
- ¿Dónde van el 5.º y el 6.º dato en Windows?

### Referencias

- [SDL2](https://wiki.libsdl.org/SDL2/FrontPage) · la portada, con todas las funciones · la documentación de SDL2, en inglés
- [`SDL_CreateWindow`](https://wiki.libsdl.org/SDL2/SDL_CreateWindow) · abrir la ventana · la documentación de SDL2, en inglés
- [Tutoriales de SDL2 de Lazy Foo](https://lazyfoo.net/tutorials/SDL/index.php) · paso a paso, en C++, en inglés

### Micro-misión R04-N06-P1 · Insertá una ficha

```meta
lugar: La plaza de Ciudad Arcadia
personajes: Supernova, Kira
carta: SDL_Init(20h) | arranca SDL con la parte de video; 0 = salió bien
recompensa: xp 20, oro 20
```

#### Escena
Al pie de la pantalla gigante hay una ranura con una luz apagada. —Primero se enciende la máquina —dice Kira—. Todo lo demás viene después.

#### Gheco sugiere
**SDL2** es una biblioteca para hacer juegos: da la ventana, el dibujo y el teclado. Se la despierta con **`SDL_Init`**.

Recibe un número que dice **qué partes** encender: video, sonido, mando de juego… La parte de video es `20h`. Arriba le pusimos nombre: `SDL_INIT_VIDEO`.

En Linux, el primer dato va en `RDI`. Como es un número chico, alcanza con `EDI`. La respuesta vuelve en `EAX`: **0 si salió bien**.

Al final, **`SDL_Quit`** apaga todo lo que se encendió. No recibe nada.

#### Desafío
Arrancá SDL con la parte de video.

#### Pasos
1. Buscá `mov     edi, ___`.
2. Cambiá `___` por `SDL_INIT_VIDEO`.
3. Ejecutá: tiene que decir `SDL_Init contesto 0`.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn SDL_Init
extrn SDL_Quit
extrn printf

SDL_INIT_VIDEO = 20h

section '.text' executable
main:
        push    rbx                     ; un push: la pila queda alineada
        mov     edi, ___
        call    SDL_Init
        mov     ebx, eax                ; guardar la respuesta

        lea     rdi, [formato]
        mov     esi, ebx
        xor     eax, eax
        call    printf

        call    SDL_Quit                ; apagar SDL
        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
formato     db 'SDL_Init contesto %d', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
SDL_Init contesto 0
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn SDL_Init
extrn SDL_Quit
extrn printf

SDL_INIT_VIDEO = 20h

section '.text' executable
main:
        push    rbx                     ; un push: la pila queda alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        mov     ebx, eax                ; guardar la respuesta

        lea     rdi, [formato]
        mov     esi, ebx
        xor     eax, eax
        call    printf

        call    SDL_Quit                ; apagar SDL
        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
formato     db 'SDL_Init contesto %d', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
La ranura se enciende. Abajo de la plaza arranca un zumbido grave, como de cien máquinas que se despiertan juntas. —Un crédito —dice Kira—. Ya sos parte de la ciudad.

#### Imagen
- Supernova pone una ficha de luz en la ranura de una pantalla gigante apagada; Kira, con su brazal-mando, la mira con los brazos cruzados; las calles de neón se encienden de a una.

### Micro-misión R04-N06-P2 · Una ventana de 320 por 240

```meta
lugar: La plaza de Ciudad Arcadia
personajes: Supernova, Kira
carta: SDL_CreateWindow | título, x, y, ancho, alto, opciones: seis datos, seis registros
recompensa: xp 25, oro 25
```

#### Escena
—¿De qué tamaño la querés? —pregunta Kira. —¿Se puede elegir? —Es **tu** juego.

#### Gheco sugiere
**`SDL_CreateWindow`** abre la ventana. Recibe seis datos, y en Linux los seis entran en registros, en este orden: `RDI`, `RSI`, `RDX`, `RCX`, `R8`, `R9`.

- `RDI`: la dirección del título.
- `RSI` y `RDX`: dónde aparece. `CENTRADA` es un número especial que significa «en el medio».
- `RCX`: el **ancho**, en puntos.
- `R8`: el **alto**.
- `R9`: las opciones; 0 = ninguna.

Vuelve en `RAX` con la ventana. Ese número se guarda, porque se la va a necesitar.

Después, **`SDL_GetWindowSize`** nos dice el tamaño que quedó, y **`SDL_Delay`** (*delay* es «demora») deja el programa quieto los milisegundos que le pidas: 1000 es un segundo.

#### Desafío
Poné el ancho y el alto en sus registros.

#### Pasos
1. En `mov     ecx, ___` poné `ANCHO`.
2. En `mov     r8d, ___` poné `ALTO`.
3. Ejecutá: se abre la ventana un segundo y la consola dice `320 x 240`.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_GetWindowSize
extrn SDL_Delay
extrn SDL_Quit

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init

        lea     rdi, [t_ventana]        ; el titulo
        mov     esi, CENTRADA           ; x
        mov     edx, CENTRADA           ; y
        mov     ecx, ___
        mov     r8d, ___
        xor     r9d, r9d                ; opciones: ninguna
        call    SDL_CreateWindow
        mov     rbx, rax

        mov     rdi, rbx                ; ¿de que tamano quedo?
        lea     rsi, [w]
        lea     rdx, [h]
        call    SDL_GetWindowSize
        lea     rdi, [formato]
        mov     esi, [w]
        mov     edx, [h]
        xor     eax, eax
        call    printf

        mov     edi, 1000               ; que se vea un segundo
        call    SDL_Delay
        call    SDL_Quit
        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
w           dd 0
h           dd 0
t_ventana   db 'Ciudad Arcadia', 0
formato     db 'La ventana mide %d x %d', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
La ventana mide 320 x 240
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_GetWindowSize
extrn SDL_Delay
extrn SDL_Quit

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init

        lea     rdi, [t_ventana]        ; el titulo
        mov     esi, CENTRADA           ; x
        mov     edx, CENTRADA           ; y
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d                ; opciones: ninguna
        call    SDL_CreateWindow
        mov     rbx, rax

        mov     rdi, rbx                ; ¿de que tamano quedo?
        lea     rsi, [w]
        lea     rdx, [h]
        call    SDL_GetWindowSize
        lea     rdi, [formato]
        mov     esi, [w]
        mov     edx, [h]
        xor     eax, eax
        call    printf

        mov     edi, 1000               ; que se vea un segundo
        call    SDL_Delay
        call    SDL_Quit
        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
w           dd 0
h           dd 0
t_ventana   db 'Ciudad Arcadia', 0
formato     db 'La ventana mide %d x %d', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
En la pantalla gigante aparece un rectángulo negro, con marco y título. Negro, pero **encendido**. —Trescientos veinte por doscientos cuarenta —dice Kira—. Los juegos viejos medían eso.

#### Imagen
- Una ventana flotante con marco de luz y el interior negro en el centro de la plaza; Supernova mide el ancho con las manos y Kira el alto.

### Micro-misión R04-N06-P3 · Pintada, pero a escondidas

```meta
lugar: La plaza de Ciudad Arcadia
personajes: Supernova, Kira, Gheco
criatura: troll
carta: SDL_RenderPresent | muestra de una vez todo lo que se dibujó en la hoja escondida
recompensa: xp 25, oro 25
```

#### Escena
Nova pinta. Usa toda la pintura rosa que le dieron. La ventana sigue negra.

—¿Pintaste **atrás**? —pregunta Gheco.

#### Gheco sugiere
Para dibujar hace falta un ***renderer***: es quien dibuja en la ventana. Lo creó `SDL_CreateRenderer` y quedó en `R12`. Todas las funciones de dibujo lo piden primero, en `RDI`.

- **`SDL_SetRenderDrawColor`** elige el color: rojo, verde, azul y opacidad, de 0 a 255 cada uno. La **opacidad** dice cuánto tapa; 255 es del todo.
- **`SDL_RenderClear`** pinta la hoja entera con ese color.
- **`SDL_RenderPresent`** la muestra.

SDL dibuja en una **hoja escondida**, para que nadie vea un dibujo a medio hacer. Si no se la muestra, no se ve nada.

El **Estado esperado** pide el color de un punto de la ventana, como en el muro de escarcha.

#### Desafío
Mostrá lo que Nova pintó.

#### Pasos
1. Ejecutá: la ventana se abre, negra.
2. Cambiá `; FALTA: mostrar la hoja` por estas dos líneas: `mov     rdi, r12` y `call    SDL_RenderPresent`.
3. Ejecutá: la ventana tiene que verse rosa.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderPresent
extrn SDL_Delay
extrn SDL_Quit

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

        mov     rdi, r12                ; rosa neon: rojo, verde, azul, opacidad
        mov     esi, 255
        mov     edx, 45
        mov     ecx, 149
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear         ; pinta la hoja escondida
        ; FALTA: mostrar la hoja

        mov     edi, 1000               ; que se vea un segundo
        call    SDL_Delay
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
t_ventana   db 'Ciudad Arcadia', 0

section '.note.GNU-stack'
```

#### Estado esperado
```
punto 160 120 = FF2D95h
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderPresent
extrn SDL_Delay
extrn SDL_Quit

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

        mov     rdi, r12                ; rosa neon: rojo, verde, azul, opacidad
        mov     esi, 255
        mov     edx, 45
        mov     ecx, 149
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear         ; pinta la hoja escondida
        mov     rdi, r12
        call    SDL_RenderPresent       ; y la muestra

        mov     edi, 1000               ; que se vea un segundo
        call    SDL_Delay
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
t_ventana   db 'Ciudad Arcadia', 0

section '.note.GNU-stack'
```

#### Al superarla
La plaza entera se vuelve rosa. En la otra punta de la ciudad, alguien aplaude. —Eso es un **renderer** —dice Kira—. Te hace caso en todo, pero espera a que le digas *ahora*.

#### Imagen
- Una pantalla gigante color rosa neón ilumina la plaza; detrás de ella se ve una segunda hoja con pinceladas; Gheco, con pintura rosa en la cola, señala la de atrás.

### Micro-misión R04-N06-P4 · Preguntale qué pasó

```meta
lugar: El tablero de fusibles de la plaza
personajes: Supernova, Kira
criatura: troll
carta: SDL_GetError | devuelve el texto del último error de SDL
recompensa: xp 25, oro 25
```

#### Escena
La pantalla no prende. —¿Qué tiene? —pregunta Nova. Kira se encoge de hombros. —No sé. ¿Le preguntaste a **ella**?

#### Gheco sugiere
Casi todas las funciones de SDL avisan cuando algo falla: las que crean cosas devuelven **0**, y las demás, un número **negativo**. El motivo lo cuenta **`SDL_GetError`**: no recibe nada y devuelve en `RAX` la dirección de un texto.

Este programa pide un *renderer* sin haber creado la ventana. `SDL_CreateRenderer` va a devolver 0. ¿Por qué? Que lo diga SDL.

#### Desafío
Mostrá el motivo que da SDL.

#### Pasos
1. Ejecutá: dice que falló, pero no por qué.
2. Cambiá `lea     rax, [t_nose]` por `call    SDL_GetError`.
3. Ejecutá: tiene que aparecer el motivo, en inglés.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateRenderer
extrn SDL_GetError
extrn SDL_Quit

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240

section '.text' executable
main:
        push    rbx
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init

        xor     edi, edi                ; ventana = 0: ¡no hay ninguna!
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        test    rax, rax
        jnz     .bien                   ; 0 = no se pudo

        lea     rax, [t_nose]
        lea     rdi, [f_error]
        mov     rsi, rax
        xor     eax, eax
        call    printf
.bien:
        call    SDL_Quit
        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
t_nose      db 'ni idea', 0
f_error     db 'No hay renderer: %s', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
No hay renderer: Parameter 'window' is invalid
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateRenderer
extrn SDL_GetError
extrn SDL_Quit

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240

section '.text' executable
main:
        push    rbx
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init

        xor     edi, edi                ; ventana = 0: ¡no hay ninguna!
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        test    rax, rax
        jnz     .bien                   ; 0 = no se pudo

        call    SDL_GetError            ; RAX = el texto del motivo
        lea     rdi, [f_error]
        mov     rsi, rax
        xor     eax, eax
        call    printf
.bien:
        call    SDL_Quit
        xor     eax, eax                ; return 0
        pop     rbx
        ret

section '.data' writeable
t_nose      db 'ni idea', 0
f_error     db 'No hay renderer: %s', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
—«El dato *window* no es válido» —lee Nova—. ¡Porque no hay ventana! —Las máquinas de esta ciudad se quejan **claro** —dice Kira—. Hay que saber escucharlas.

#### Imagen
- Un tablero de fusibles antiguo con una pantallita que muestra un cartel de error; Supernova lo lee con el visor y Kira sostiene una linterna.

### Micro-misión R04-N06-P5 · Se cae adentro de SDL

```meta
lugar: El tablero de fusibles de la plaza
personajes: Supernova, Sinapsis
criatura: ogre
carta: push impares | la vuelta ocupa 8: con 1, 3 o 5 push, la pila queda alineada a 16
recompensa: xp 30, oro 30
```

#### Escena
La plaza se inclina un poquito. Nova conoce esa sensación. —El Ogro —dice—. Me siguió hasta acá.

#### Gheco sugiere
Cuando empieza `main`, la pila está corrida 8 (la dirección de vuelta). Antes de cada `call` tiene que quedar en un múltiplo de 16.

Acá hay **dos** `push`: 8 de la vuelta + 16 = 24. Mal. Falta correrla 8 más.

`printf` a veces perdona. SDL, no: usa órdenes que exigen 16 y se cae **adentro**, lejos de tu código. En la compu solo se ve `Segmentation fault`.

#### Desafío
Alineá la pila antes de llamar a SDL.

#### Pasos
1. Ejecutá: el tablero dice qué función encontró la pila torcida.
2. Cambiá la línea `; FALTA: 8 mas` por `sub     rsp, 8`.
3. Al final, cambiá `; FALTA: devolver los 8` por `add     rsp, 8`. Va **antes** de los `pop`.
4. Ejecutá.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_Delay
extrn SDL_Quit

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240

section '.text' executable
main:
        push    rbx                     ; vuelta + 2 push = 24
        push    r12
        ; FALTA: 8 mas
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     edi, 500
        call    SDL_Delay
        call    SDL_Quit
        lea     rdi, [t_fin]
        xor     eax, eax
        call    printf
        xor     eax, eax                ; return 0
        ; FALTA: devolver los 8
        pop     r12
        pop     rbx
        ret

section '.data' writeable
t_ventana   db 'Ciudad Arcadia', 0
t_fin       db 'La plaza esta derecha.', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
La plaza esta derecha.
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_Delay
extrn SDL_Quit

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240

section '.text' executable
main:
        push    rbx                     ; vuelta + 2 push = 24
        push    r12
        sub     rsp, 8                  ; + 8 = 32: alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     edi, 500
        call    SDL_Delay
        call    SDL_Quit
        lea     rdi, [t_fin]
        xor     eax, eax
        call    printf
        xor     eax, eax                ; return 0
        add     rsp, 8
        pop     r12
        pop     rbx
        ret

section '.data' writeable
t_ventana   db 'Ciudad Arcadia', 0
t_fin       db 'La plaza esta derecha.', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
La plaza vuelve a su lugar. De atrás de un kiosco se escucha una voz que arrastra: —*Ocho bytes, nada más…* —Chau, Ogro —dice Nova, sin darse vuelta.

#### Imagen
- La plaza de neón inclinada, con carteles y fichas que resbalan; Supernova la endereza con el guantelete apoyado en el piso mientras una silueta enorme y torcida se escapa por un callejón.

### Micro-misión R04-N06-P6 · La misma ciudad, desde Windows

```meta
lugar: La entrada de Windows de Ciudad Arcadia
personajes: Supernova, Kira
criatura: troll
carta: SDL_SetMainReady | en Windows, avisa que el programa arranca sin el main de SDL
recompensa: xp 30, oro 30
```

#### Escena
La ciudad tiene otra entrada, con otro cartel. —Es la misma plaza —dice Kira—. Pero de este lado el portero pregunta quién sos.

#### Gheco sugiere
En Windows, las funciones de SDL se llaman **igual**. Cambian tres cosas:
- la biblioteca es `SDL2.DLL`, y se nombra en el `import`;
- se llaman con `invoke`, que pone cada dato en su lugar;
- antes de `SDL_Init` hay que llamar a **`SDL_SetMainReady`** (*main ready*: «main listo»).

¿Por qué? En C, SDL cambia la función `main` por una suya que prepara cosas. Nosotros entramos por `inicio`, así que SDL cree que nos olvidamos y se niega a arrancar. Esa llamada le avisa que está todo bien.

#### Desafío
Avisale a SDL antes de arrancar.

#### Pasos
1. Ejecutá: SDL contesta −1 y dice por qué.
2. Cambiá `; FALTA: avisarle a SDL` por `invoke  SDL_SetMainReady`.
3. Ejecutá: ahora contesta 0.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

SDL_INIT_VIDEO = 20h

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        ; FALTA: avisarle a SDL
        invoke  SDL_Init, SDL_INIT_VIDEO
        mov     ebx, eax
        invoke  printf, formato, rbx
        test    ebx, ebx
        jz      .bien
        invoke  SDL_GetError
        invoke  printf, f_error, rax
.bien:
        invoke  SDL_Quit
        invoke  exit, 0
        endf

section '.data' data readable writeable
formato     db 'SDL_Init contesto %d', 10, 0
f_error     db '%s', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL', sdl2, 'SDL2.DLL'
import  msvcrt, printf, 'printf', exit, 'exit'
import  sdl2, SDL_SetMainReady, 'SDL_SetMainReady', SDL_Init, 'SDL_Init', \
        SDL_GetError, 'SDL_GetError', SDL_Quit, 'SDL_Quit'
```

#### Salida esperada
```
SDL_Init contesto 0
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

SDL_INIT_VIDEO = 20h

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  SDL_SetMainReady        ; "entramos por nuestra cuenta"
        invoke  SDL_Init, SDL_INIT_VIDEO
        mov     ebx, eax
        invoke  printf, formato, rbx
        test    ebx, ebx
        jz      .bien
        invoke  SDL_GetError
        invoke  printf, f_error, rax
.bien:
        invoke  SDL_Quit
        invoke  exit, 0
        endf

section '.data' data readable writeable
formato     db 'SDL_Init contesto %d', 10, 0
f_error     db '%s', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL', sdl2, 'SDL2.DLL'
import  msvcrt, printf, 'printf', exit, 'exit'
import  sdl2, SDL_SetMainReady, 'SDL_SetMainReady', SDL_Init, 'SDL_Init', \
        SDL_GetError, 'SDL_GetError', SDL_Quit, 'SDL_Quit'
```

#### Al superarla
El portero, una máquina de boletos con sombrero, corta la entrada y la devuelve. —Pasá —dice—. Hoy hay alguien durmiendo atrás de la montaña rusa. No hagas ruido.

#### Imagen
- Una máquina de boletos con sombrero de portero corta una entrada luminosa en un arco de neón; Supernova y Kira esperan para pasar; atrás, la montaña rusa y un lomo enorme de polvo luminoso, rosa y azul.

### Micro-misión R04-N06-P7 · El primer dibujo

```meta
lugar: La entrada de Windows de Ciudad Arcadia
personajes: Supernova, Kira, Gheco
carta: SDL_Rect | cuatro dd en la memoria: x, y, ancho y alto
recompensa: xp 30, oro 30
```

#### Escena
La pantalla de este lado es azul noche. Kira apunta con el mando. —Poné una ficha en el medio. Cuadrada. La hacemos dorada.

#### Gheco sugiere
Un rectángulo, para SDL, es un **`SDL_Rect`**: cuatro números de 32 bits seguidos en la memoria.
```asm
ficha   dd 140, 100, 40, 40     ; x, y, ancho, alto
```
Los puntos se cuentan desde la esquina de **arriba a la izquierda**: `x` crece hacia la derecha, `y` hacia **abajo**.

**`SDL_RenderFillRect`** recibe el *renderer* y la dirección del rectángulo, y lo rellena con el color elegido.

La ventana mide 320 × 240 y la ficha, 40 × 40. Para que quede en el medio: `(320 − 40) / 2 = 140` y `(240 − 40) / 2 = 100`.

#### Desafío
Dibujá la ficha en el centro.

#### Pasos
1. En los datos, completá `ficha   dd ___, ___, 40, 40` con `140` y `100`.
2. En `invoke  SDL_RenderFillRect, rsi, ___` poné `ficha`.
3. Ejecutá: una ficha dorada en el medio de la ventana.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  SDL_SetMainReady
        invoke  SDL_Init, SDL_INIT_VIDEO
        invoke  SDL_CreateWindow, t_ventana, CENTRADA, CENTRADA, ANCHO, ALTO, 0
        mov     rbx, rax                ; RBX = la ventana
        invoke  SDL_CreateRenderer, rbx, -1, 0
        mov     rsi, rax                ; RSI = el renderer

        invoke  SDL_SetRenderDrawColor, rsi, 20, 20, 40, 255
        invoke  SDL_RenderClear, rsi
        invoke  SDL_SetRenderDrawColor, rsi, 255, 200, 0, 255
        invoke  SDL_RenderFillRect, rsi, ___
        invoke  SDL_RenderPresent, rsi
        invoke  SDL_Delay, 1000

        invoke  SDL_Quit
        invoke  exit, 0
        endf

section '.data' data readable writeable
ficha       dd ___, ___, 40, 40    ; x, y, ancho, alto
t_ventana   db 'Ciudad Arcadia', 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL', sdl2, 'SDL2.DLL'
import  msvcrt, exit, 'exit'
import  sdl2, SDL_SetMainReady, 'SDL_SetMainReady', SDL_Init, 'SDL_Init', \
        SDL_CreateWindow, 'SDL_CreateWindow', SDL_CreateRenderer, 'SDL_CreateRenderer', \
        SDL_SetRenderDrawColor, 'SDL_SetRenderDrawColor', SDL_RenderClear, 'SDL_RenderClear', \
        SDL_RenderFillRect, 'SDL_RenderFillRect', SDL_RenderPresent, 'SDL_RenderPresent', \
        SDL_Delay, 'SDL_Delay', SDL_Quit, 'SDL_Quit'
```

#### Estado esperado
```
punto 160 120 = FFC800h
punto 142 102 = FFC800h
punto 100 120 = 141428h
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  SDL_SetMainReady
        invoke  SDL_Init, SDL_INIT_VIDEO
        invoke  SDL_CreateWindow, t_ventana, CENTRADA, CENTRADA, ANCHO, ALTO, 0
        mov     rbx, rax                ; RBX = la ventana
        invoke  SDL_CreateRenderer, rbx, -1, 0
        mov     rsi, rax                ; RSI = el renderer

        invoke  SDL_SetRenderDrawColor, rsi, 20, 20, 40, 255
        invoke  SDL_RenderClear, rsi
        invoke  SDL_SetRenderDrawColor, rsi, 255, 200, 0, 255
        invoke  SDL_RenderFillRect, rsi, ficha
        invoke  SDL_RenderPresent, rsi
        invoke  SDL_Delay, 1000

        invoke  SDL_Quit
        invoke  exit, 0
        endf

section '.data' data readable writeable
ficha       dd 140, 100, 40, 40    ; x, y, ancho, alto
t_ventana   db 'Ciudad Arcadia', 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL', sdl2, 'SDL2.DLL'
import  msvcrt, exit, 'exit'
import  sdl2, SDL_SetMainReady, 'SDL_SetMainReady', SDL_Init, 'SDL_Init', \
        SDL_CreateWindow, 'SDL_CreateWindow', SDL_CreateRenderer, 'SDL_CreateRenderer', \
        SDL_SetRenderDrawColor, 'SDL_SetRenderDrawColor', SDL_RenderClear, 'SDL_RenderClear', \
        SDL_RenderFillRect, 'SDL_RenderFillRect', SDL_RenderPresent, 'SDL_RenderPresent', \
        SDL_Delay, 'SDL_Delay', SDL_Quit, 'SDL_Quit'
```

#### Al superarla
La ficha brilla, quieta, en el centro de la noche. Nova la mira un rato largo. —Es linda —dice al fin—. Pero no hace nada. Kira sonríe por primera vez. —Ahora sí estás pensando en un juego.

#### Imagen
- Una ficha dorada cuadrada brilla en el centro de una pantalla azul noche; Supernova la mira con la mano en el mentón y Kira sonríe apoyada en su brazal-mando.

## R04-N07 · El bucle de juego: nada se queda quieto

```meta
tipo: tema
criatura: troll
padre: R04-N06
precio: 0
temas: juegos.bucle, graf.sdl
usa: gui.eventos, col.arrays, maq.saltos, juegos.fisica
```

### Crónica

Kira lleva a Nova a un galpón. En el techo hay una cinta larguísima de fotos, casi todas iguales.

—Mirá una sola —dice Kira. En la foto hay una ficha dorada, quieta. —Mirá la que sigue. —La misma ficha, dos puntos más a la derecha.

Aprieta un botón. La cinta empieza a pasar y la ficha **corre**.

—No se mueve nada —dice Nova, despacio—. Son fotos.

—Sesenta por segundo —dice Kira—. Bienvenida al **bucle**.

### Objetivos

Armar el corazón de cualquier juego: escuchar, mover, dibujar, esperar, y otra vez. Hacer que algo rebote contra los bordes y que la X cierre.

### Antes de empezar

- El esqueleto de SDL2: arrancar, ventana, *renderer*, mostrar y cerrar.
- El rebote «en espejo» y la idea de **cuadro**, de los nodos anteriores.

### Explicación

#### Las cuatro cosas de cada cuadro
```
.bucle:
    1. escuchar    ¿la persona hizo algo?     SDL_PollEvent
    2. mover       cambiar las posiciones     tus cuentas
    3. dibujar     fondo, cosas, mostrar      Clear, FillRect, Present
    4. esperar     16 milisegundos            SDL_Delay
    volver a .bucle
```
Es el **bucle de juego**. Lo tienen todos: el de naves de los 80 y el más caro de este año.

#### Los eventos y la cola
Todo lo que pasa es un **evento**: tocaron una tecla, movieron el mouse, cerraron la ventana. SDL los va poniendo en una **cola**, en orden de llegada.

`SDL_PollEvent` saca **uno**, lo copia donde le digas y devuelve 1. Si la cola está vacía, devuelve 0 y sigue de largo: **no espera**. Esa es la diferencia con `GetMessage` y `XNextEvent`, que duermen el programa. Un juego no puede dormirse esperando una tecla: hay cosas moviéndose.

En un cuadro pueden llegar varios, así que se llama en un bucle hasta que dé 0.

El evento ocupa **56 bytes** (reservamos 64). Los primeros 4 dicen **de qué tipo** es. `SDL_QUIT`, `100h`, es la X.

#### Por qué se limpia todo cada vez
La hoja escondida **no se borra sola**. Si se dibuja la ficha en su lugar nuevo sin pintar el fondo antes, la anterior sigue ahí, y queda un reguero. Por eso cada cuadro empieza con `SDL_RenderClear` y se dibuja **todo** de nuevo. Parece un desperdicio, pero la placa de video está hecha para eso.

#### Cuánto esperar
`SDL_Delay(16)` duerme el programa 16 milisegundos. En un segundo entran 1000 / 16 ≈ 60 cuadros. Sin esa espera, el juego corre tan rápido como puede, distinto en cada compu, y la CPU trabaja al 100 % por nada.

### Código de ejemplo

```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
LADO  = 20

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax
        xor     r14d, r14d              ; R14 = el cuadro

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar               ; tocaron la X
        jmp     .eventos
.sin_eventos:
        add     dword [ficha], 2        ; -- mover: x = x + 2 --
        inc     r14d

        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12                ; la ficha
        mov     esi, 255
        mov     edx, 200
        mov     ecx, 0
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [ficha]
        call    SDL_RenderFillRect
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        cmp     r14d, 120               ; dos segundos
        jb      .bucle

.terminar:
        lea     rdi, [formato]
        mov     esi, r14d
        mov     edx, [ficha]
        xor     eax, eax
        call    printf
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
ficha       dd 20, 110, LADO, LADO      ; x, y, ancho, alto
evento      rb 64
t_ventana   db 'El bucle', 0
formato     db '%d cuadros: la ficha llego a x = %d', 10, 0

section '.note.GNU-stack'
```

### Salida esperada

```
120 cuadros: la ficha llego a x = 260
```

### ¿Para qué sirve?

Unity, Godot y Unreal te esconden este bucle y te dejan escribir solo la parte de «mover» (`Update`, `_process`). Adentro está el mismo de acá: escuchar, mover, dibujar, esperar.

**Para probar en el ejemplo:** cambiá el `2` por `6`. Después sacá las dos líneas de `SDL_RenderClear` y mirá el reguero.

### Errores habituales

**Troll: dibujar sin limpiar.** Queda un reguero. Falta `SDL_RenderClear` al empezar el cuadro.

**Gólem: el juego no oye.** Sin `SDL_PollEvent`, la ventana «no responde» y no hay manera de cerrarla. Hay que vaciar la cola en **cada** cuadro.

**Troll: un contador en un registro prestado.** `RCX`, `R10` o `R11` vuelven con basura de cada llamada a SDL. Lo que tiene que durar todo el juego va en `RBX`, `R12`–`R15` o en la memoria.

### Prueba del sello

- ¿Cuáles son los cuatro pasos de cada cuadro?
- ¿Por qué `SDL_PollEvent` se llama en un bucle?
- ¿Qué pasa si no se limpia la hoja?
- ¿Qué cambia si se saca el `SDL_Delay`?

### Referencias

- [`SDL_GetTicks`](https://wiki.libsdl.org/SDL2/SDL_GetTicks) · los milisegundos desde que arrancó · la documentación de SDL2, en inglés
- [Fix Your Timestep!](https://gafferongames.com/post/fix_your_timestep/) · por qué el juego tiene que ir igual en toda compu, en inglés

### Micro-misión R04-N07-P1 · La X tiene que cerrar

```meta
lugar: El galpón de las cintas
personajes: Supernova, Kira
criatura: golem
carta: SDL_PollEvent | saca un evento de la cola: 1 = había; 0 = está vacía. No espera
recompensa: xp 25, oro 25
```

#### Escena
Nova prende su primer bucle y anda. El problema es otro: **no se apaga**. Kira toca la X. La toca de nuevo. —Tu juego es sordo —dice.

#### Gheco sugiere
Un **evento** es algo que pasó: una tecla, un clic, la X. SDL los guarda en una fila, la **cola**, y **`SDL_PollEvent`** saca uno por vez (*poll* es «consultar»). Devuelve 1 si había uno, 0 si no quedaba ninguno.

El evento se copia en `evento`. Sus primeros 4 bytes dicen **de qué tipo** es. El de la X se llama `SDL_QUIT` y vale `100h`.

Este bucle saca los eventos, pero no mira cuál es cada uno.

En la **Entrada** dice `cerrar`: es una persona de mentira que toca la X. En el tablero también podés tocarla vos.

#### Desafío
Si el evento es `SDL_QUIT`, salí del bucle.

#### Pasos
1. Ejecutá: tocan la X y no pasa nada. Podés parar el programa.
2. Cambiá `; FALTA: ¿es la X?` por estas dos líneas:
   `cmp     dword [evento], SDL_QUIT` y `je      .terminar`.
3. Ejecutá: la ventana se cierra y aparece el saludo.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

.bucle:
.eventos:
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        ; FALTA: ¿es la X?
        jmp     .eventos
.sin_eventos:
        mov     rdi, r12                ; violeta
        mov     esi, 90
        mov     edx, 40
        mov     ecx, 160
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        jmp     .bucle

.terminar:
        lea     rdi, [t_fin]
        xor     eax, eax
        call    printf
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
evento      rb 64                       ; aca SDL copia cada evento
t_ventana   db 'Tocame la X', 0
t_fin       db 'Alguien toco la X. Chau!', 10, 0

section '.note.GNU-stack'
```

#### Entrada
```
esperar 300
cerrar
```

#### Salida esperada
```
Alguien toco la X. Chau!
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

.bucle:
.eventos:
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar               ; tocaron la X
        jmp     .eventos
.sin_eventos:
        mov     rdi, r12                ; violeta
        mov     esi, 90
        mov     edx, 40
        mov     ecx, 160
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        jmp     .bucle

.terminar:
        lea     rdi, [t_fin]
        xor     eax, eax
        call    printf
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
evento      rb 64                       ; aca SDL copia cada evento
t_ventana   db 'Tocame la X', 0
t_fin       db 'Alguien toco la X. Chau!', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
La ventana se cierra a la primera. Kira asiente. —Arcadia, la que cuida la ciudad, siempre dice lo mismo: *un juego es un bucle que nunca deja de escuchar*.

#### Imagen
- Un galpón con una cinta de fotos colgando del techo; Kira toca la X de una ventana flotante mientras un gólem de altavoces rotos, con tapones en los oídos, no le hace caso; Supernova le quita un tapón.

### Micro-misión R04-N07-P2 · El reguero

```meta
lugar: El galpón de las cintas
personajes: Supernova, Gheco
criatura: troll
carta: SDL_RenderClear | al empezar cada cuadro se pinta todo el fondo de nuevo
recompensa: xp 25, oro 25
```

#### Escena
La ficha se mueve, pero deja una raya dorada atrás. Gheco la sigue con la lengua afuera. —Parece un caracol —dice, encantado.

#### Gheco sugiere
La hoja escondida guarda **todo** lo que se dibujó antes. Al dibujar la ficha en su lugar nuevo, la vieja sigue ahí.

Un juego no borra la ficha vieja: pinta **el fondo entero** y dibuja todo de nuevo, en cada cuadro. Para pintar el fondo ya tenés `SDL_RenderClear`, que usa el color elegido.

Mirá el estado esperado: el punto donde estaba la ficha al principio tiene que volver a ser del color del fondo.

#### Desafío
Limpiá la hoja al empezar cada cuadro.

#### Pasos
1. Ejecutá: aparece una raya dorada.
2. Cambiá `; FALTA: pintar el fondo` por `mov     rdi, r12` y, abajo, `call    SDL_RenderClear`.
3. Ejecutá: tiene que verse una sola ficha.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax
        xor     r14d, r14d              ; R14 = el cuadro

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar               ; tocaron la X
        jmp     .eventos
.sin_eventos:
        add     dword [ficha], 2        ; mover: x = x + 2

        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        ; FALTA: pintar el fondo
        mov     rdi, r12                ; la ficha
        mov     esi, 255
        mov     edx, 200
        mov     ecx, 0
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [ficha]
        call    SDL_RenderFillRect
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        inc     r14d
        cmp     r14d, 60                ; un segundo
        jb      .bucle

.terminar:
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
ficha       dd 20, 110, 20, 20          ; x, y, ancho, alto
evento      rb 64
t_ventana   db 'La ficha corre', 0

section '.note.GNU-stack'
```

#### Estado esperado
```
punto 30 120 = 141428h
punto 150 120 = FFC800h
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax
        xor     r14d, r14d              ; R14 = el cuadro

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar               ; tocaron la X
        jmp     .eventos
.sin_eventos:
        add     dword [ficha], 2        ; mover: x = x + 2

        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12                ; la ficha
        mov     esi, 255
        mov     edx, 200
        mov     ecx, 0
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [ficha]
        call    SDL_RenderFillRect
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        inc     r14d
        cmp     r14d, 60                ; un segundo
        jb      .bucle

.terminar:
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
ficha       dd 20, 110, 20, 20          ; x, y, ancho, alto
evento      rb 64
t_ventana   db 'La ficha corre', 0

section '.note.GNU-stack'
```

#### Al superarla
La raya desaparece. Queda una ficha sola, que cruza la noche de una punta a la otra. —Me gustaba más antes —dice Gheco.

#### Imagen
- Una ficha dorada cruza una pantalla dejando un reguero brillante; Gheco camina por encima de la raya con la lengua afuera; Supernova sostiene un rodillo de pintura azul noche.

### Micro-misión R04-N07-P3 · Contra la pared

```meta
lugar: El galpón de las cintas
personajes: Supernova, Kira
carta: el espejo | si x se pasó del tope, x = 2 × tope − x, y la velocidad cambia de signo
recompensa: xp 30, oro 30
```

#### Escena
La ficha llega al borde y sigue. Se va del dibujo, del galpón, de la ciudad. A lo lejos se escucha un *plin*. —Esa la pagás vos —dice Kira.

#### Gheco sugiere
La `x` de un rectángulo es su lado **izquierdo**. Para que no se salga por la derecha, `x` puede llegar hasta `ANCHO − LADO`. Es el **tope**: 320 − 20 = 300.

Si se pasó, se la devuelve **en espejo**: lo que se pasó hacia allá, vuelve para acá. La cuenta es `2 × tope − x`. Ya está escrita.

Falta que cambie de dirección. La velocidad `vx` es 6; tiene que pasar a −6. Cambiar el signo es la orden **`neg`**.

#### Desafío
Dale vuelta la velocidad cuando toca la pared.

#### Pasos
1. Ejecutá: la ficha queda temblando contra la pared.
2. Cambiá `; FALTA: cambiar el signo de vx` por `neg     dword [vx]`.
3. Ejecutá: tiene que rebotar y terminar en `x = 200`.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
LADO  = 20
TOPE_X = ANCHO - LADO

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax
        xor     r14d, r14d              ; R14 = el cuadro

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar               ; tocaron la X
        jmp     .eventos
.sin_eventos:
        mov     eax, [ficha]            ; -- mover --
        add     eax, [vx]
        cmp     eax, TOPE_X
        jle     .adentro
        mov     ecx, 2 * TOPE_X         ; se paso: el espejo
        sub     ecx, eax
        mov     eax, ecx
        ; FALTA: cambiar el signo de vx
.adentro:
        mov     [ficha], eax

        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12                ; la ficha
        mov     esi, 255
        mov     edx, 200
        mov     ecx, 0
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [ficha]
        call    SDL_RenderFillRect
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        inc     r14d
        cmp     r14d, 60
        jb      .bucle

.terminar:
        lea     rdi, [formato]
        mov     esi, [ficha]
        mov     edx, [vx]
        xor     eax, eax
        call    printf
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
ficha       dd 40, 110, LADO, LADO
vx          dd 6                        ; puntos por cuadro
evento      rb 64
t_ventana   db 'Contra la pared', 0
formato     db 'x = %d, vx = %d', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
x = 200, vx = -6
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
LADO  = 20
TOPE_X = ANCHO - LADO

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax
        xor     r14d, r14d              ; R14 = el cuadro

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar               ; tocaron la X
        jmp     .eventos
.sin_eventos:
        mov     eax, [ficha]            ; -- mover --
        add     eax, [vx]
        cmp     eax, TOPE_X
        jle     .adentro
        mov     ecx, 2 * TOPE_X         ; se paso: el espejo
        sub     ecx, eax
        mov     eax, ecx
        neg     dword [vx]              ; y sale para el otro lado
.adentro:
        mov     [ficha], eax

        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12                ; la ficha
        mov     esi, 255
        mov     edx, 200
        mov     ecx, 0
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [ficha]
        call    SDL_RenderFillRect
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        inc     r14d
        cmp     r14d, 60
        jb      .bucle

.terminar:
        lea     rdi, [formato]
        mov     esi, [ficha]
        mov     edx, [vx]
        xor     eax, eax
        call    printf
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
ficha       dd 40, 110, LADO, LADO
vx          dd 6                        ; puntos por cuadro
evento      rb 64
t_ventana   db 'Contra la pared', 0
formato     db 'x = %d, vx = %d', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
*Toc.* La ficha pega y vuelve. Nova suelta una carcajada, y todas las luces del galpón se prenden con ella.

#### Imagen
- Una ficha dorada rebota contra un borde de neón con un destello; Supernova se ríe y las luces del galpón se encienden; Kira espera al otro lado con la mano abierta para atajarla.

### Micro-misión R04-N07-P4 · Cuatro paredes

```meta
lugar: El galpón de las cintas
personajes: Supernova, Kira
carta: una rutina con dirección | RDI = dónde está x (o y), RSI = la velocidad, EDX = el tope: sirve para los dos ejes
recompensa: xp 35, oro 35
```

#### Escena
—Una pared —cuenta Kira—. Te faltan tres. —¿Tengo que escribir eso cuatro veces? —Solo si te gusta escribir.

#### Gheco sugiere
A lo ancho y a lo alto pasa **lo mismo**: sumar la velocidad, mirar si se pasó por 0 o por el tope, y rebotar. Una sola rutina sirve para los dos **ejes** (el eje x es a lo ancho; el eje y, a lo alto).

`mover_eje` recibe direcciones: `RDI` = dónde está la posición, `RSI` = dónde está la velocidad. Y en `EDX`, el tope. Devuelve en `EAX` un 1 si rebotó.

La ficha es `x, y, ancho, alto`. La `y` está **4 bytes** después de la `x`: `ficha + 4`. Y su velocidad es `vy`.

#### Desafío
Llamá a la rutina también para el eje y.

#### Pasos
1. En `lea     rdi, [___]` poné `ficha + 4`.
2. En `lea     rsi, [___]` poné `vy`.
3. En `mov     edx, ___` poné `ALTO - LADO`.
4. Ejecutá: la ficha rebota en las cuatro paredes y la consola cuenta 3 rebotes.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
LADO  = 20

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax
        xor     r14d, r14d              ; R14 = el cuadro
        xor     r15d, r15d              ; R15 = los rebotes

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar               ; tocaron la X
        jmp     .eventos
.sin_eventos:
        lea     rdi, [ficha]            ; el eje x
        lea     rsi, [vx]
        mov     edx, ANCHO - LADO
        call    mover_eje
        add     r15d, eax

        lea     rdi, [___]        ; el eje y
        lea     rsi, [___]
        mov     edx, ___
        call    mover_eje
        add     r15d, eax

        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12                ; la ficha
        mov     esi, 255
        mov     edx, 200
        mov     ecx, 0
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [ficha]
        call    SDL_RenderFillRect
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        inc     r14d
        cmp     r14d, 120
        jb      .bucle

.terminar:
        lea     rdi, [formato]
        mov     esi, r15d
        xor     eax, eax
        call    printf
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

; mover_eje: RDI = la posicion, RSI = la velocidad, EDX = el tope. EAX = 1 si reboto.
mover_eje:
        mov     ecx, [rdi]
        add     ecx, [rsi]
        xor     eax, eax
        test    ecx, ecx
        jns     .no_antes               ; 0 o mas: no se paso por este lado
        neg     ecx                     ; el espejo en 0
        jmp     .reboto
.no_antes:
        cmp     ecx, edx
        jle     .listo
        neg     ecx                     ; el espejo en el tope: 2 x tope - posicion
        lea     ecx, [ecx + 2 * edx]
.reboto:
        neg     dword [rsi]
        mov     eax, 1
.listo: mov     [rdi], ecx
        ret

section '.data' writeable
ficha       dd 40, 30, LADO, LADO
vx          dd 5
vy          dd 3
evento      rb 64
t_ventana   db 'Cuatro paredes', 0
formato     db 'Rebotes: %d', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Rebotes: 3
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
LADO  = 20

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax
        xor     r14d, r14d              ; R14 = el cuadro
        xor     r15d, r15d              ; R15 = los rebotes

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar               ; tocaron la X
        jmp     .eventos
.sin_eventos:
        lea     rdi, [ficha]            ; el eje x
        lea     rsi, [vx]
        mov     edx, ANCHO - LADO
        call    mover_eje
        add     r15d, eax

        lea     rdi, [ficha + 4]        ; el eje y
        lea     rsi, [vy]
        mov     edx, ALTO - LADO
        call    mover_eje
        add     r15d, eax

        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12                ; la ficha
        mov     esi, 255
        mov     edx, 200
        mov     ecx, 0
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [ficha]
        call    SDL_RenderFillRect
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        inc     r14d
        cmp     r14d, 120
        jb      .bucle

.terminar:
        lea     rdi, [formato]
        mov     esi, r15d
        xor     eax, eax
        call    printf
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

; mover_eje: RDI = la posicion, RSI = la velocidad, EDX = el tope. EAX = 1 si reboto.
mover_eje:
        mov     ecx, [rdi]
        add     ecx, [rsi]
        xor     eax, eax
        test    ecx, ecx
        jns     .no_antes               ; 0 o mas: no se paso por este lado
        neg     ecx                     ; el espejo en 0
        jmp     .reboto
.no_antes:
        cmp     ecx, edx
        jle     .listo
        neg     ecx                     ; el espejo en el tope: 2 x tope - posicion
        lea     ecx, [ecx + 2 * edx]
.reboto:
        neg     dword [rsi]
        mov     eax, 1
.listo: mov     [rdi], ecx
        ret

section '.data' writeable
ficha       dd 40, 30, LADO, LADO
vx          dd 5
vy          dd 3
evento      rb 64
t_ventana   db 'Cuatro paredes', 0
formato     db 'Rebotes: %d', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
La ficha va y viene en diagonal, sin cansarse. —Yo vi una así —dice Kira—, en la pantalla de una máquina vieja. Todos se quedaban mirando a ver si pegaba **justo en la esquina**.

#### Imagen
- Una ficha dorada rebota en las cuatro paredes de una pantalla, con su camino en zigzag marcado en luz tenue; Supernova y Kira, sentadas en el piso, la siguen con la cabeza esperando que toque la esquina.

### Micro-misión R04-N07-P5 · Un color por rebote

```meta
lugar: El galpón de las cintas
personajes: Supernova, Gheco
carta: and 3 | deja un número entre 0 y 3: después del último vuelve al primero
recompensa: xp 30, oro 30
```

#### Escena
Gheco se puso cuatro antifaces de colores, uno arriba del otro. —Que la ficha también se cambie —pide.

#### Gheco sugiere
Los colores van en una **tabla**: cuatro filas de tres bytes (rojo, verde, azul). `R15` dice cuál toca.

En cada rebote se pasa al siguiente. Pero hay solo cuatro, y después del 3 hay que volver al 0. El truco: **`and r15d, 3`**. Como 3 es `11` en binario, el `and` se queda con los dos últimos bits, y el 4 (`100`) se convierte en 0.

Sirve cuando la cantidad es 2, 4, 8, 16…

#### Desafío
Hacé que el número de color dé la vuelta.

#### Pasos
1. Buscá `; FALTA: que despues del 3 venga el 0`.
2. Cambiala por `and     r15d, 3`.
3. Ejecutá: la ficha rebota seis veces y termina en el color 2, rosa.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
LADO  = 20
TOPE_X = ANCHO - LADO

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax
        xor     r14d, r14d              ; R14 = el cuadro
        xor     r15d, r15d              ; R15 = el color que toca

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar               ; tocaron la X
        jmp     .eventos
.sin_eventos:
        mov     eax, [ficha]            ; mover y rebotar a lo ancho
        add     eax, [vx]
        test    eax, eax
        jz      .rebota                 ; llego justo a 0
        cmp     eax, TOPE_X
        jne     .sigue                  ; o justo al tope
.rebota:
        neg     dword [vx]
        inc     r15d                    ; el color que sigue
        ; FALTA: que despues del 3 venga el 0
.sigue: mov     [ficha], eax

        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        lea     eax, [r15d + 2 * r15d]  ; cada fila ocupa 3 bytes: color x 3
        lea     r10, [colores]
        add     r10, rax
        mov     rdi, r12
        movzx   esi, byte [r10]         ; rojo
        movzx   edx, byte [r10 + 1]     ; verde
        movzx   ecx, byte [r10 + 2]     ; azul
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [ficha]
        call    SDL_RenderFillRect
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        inc     r14d
        cmp     r14d, 180
        jb      .bucle

.terminar:
        lea     rdi, [formato]
        mov     esi, r15d
        xor     eax, eax
        call    printf
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
ficha       dd 150, 110, LADO, LADO
vx          dd 10
colores     db 255, 200, 0              ; 0: dorado
            db 0, 230, 255              ; 1: cian
            db 255, 45, 149             ; 2: rosa
            db 120, 255, 90             ; 3: verde
evento      rb 64
t_ventana   db 'Un color por rebote', 0
formato     db 'Termino en el color %d', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Termino en el color 2
```

#### Estado esperado
```
punto 160 120 = FF2D95h
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
LADO  = 20
TOPE_X = ANCHO - LADO

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax
        xor     r14d, r14d              ; R14 = el cuadro
        xor     r15d, r15d              ; R15 = el color que toca

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar               ; tocaron la X
        jmp     .eventos
.sin_eventos:
        mov     eax, [ficha]            ; mover y rebotar a lo ancho
        add     eax, [vx]
        test    eax, eax
        jz      .rebota                 ; llego justo a 0
        cmp     eax, TOPE_X
        jne     .sigue                  ; o justo al tope
.rebota:
        neg     dword [vx]
        inc     r15d                    ; el color que sigue
        and     r15d, 3                 ; 0, 1, 2, 3, 0, 1...
.sigue: mov     [ficha], eax

        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        lea     eax, [r15d + 2 * r15d]  ; cada fila ocupa 3 bytes: color x 3
        lea     r10, [colores]
        add     r10, rax
        mov     rdi, r12
        movzx   esi, byte [r10]         ; rojo
        movzx   edx, byte [r10 + 1]     ; verde
        movzx   ecx, byte [r10 + 2]     ; azul
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [ficha]
        call    SDL_RenderFillRect
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        inc     r14d
        cmp     r14d, 180
        jb      .bucle

.terminar:
        lea     rdi, [formato]
        mov     esi, r15d
        xor     eax, eax
        call    printf
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
ficha       dd 150, 110, LADO, LADO
vx          dd 10
colores     db 255, 200, 0              ; 0: dorado
            db 0, 230, 255              ; 1: cian
            db 255, 45, 149             ; 2: rosa
            db 120, 255, 90             ; 3: verde
evento      rb 64
t_ventana   db 'Un color por rebote', 0
formato     db 'Termino en el color %d', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Dorado, cian, rosa, verde, dorado otra vez. Gheco cambia de antifaz en cada golpe y llega siempre tarde.

#### Imagen
- Una pantalla con una ficha que cambia de color en cada pared (dorado, cian, rosa y verde); Gheco, con un antifaz puesto y otros tres volando, intenta seguirle el ritmo.

### Micro-misión R04-N07-P6 · Son varias

```meta
lugar: El galpón de las cintas
personajes: Supernova, Kira
criatura: goblin
carta: una fila por cosa | x, y, vx, vy: 4 números de 4 bytes; la fila n está en n × 16
recompensa: xp 35, oro 35
```

#### Escena
—Una ficha es un ejercicio —dice Kira—. **Tres** ya es un juego.

#### Gheco sugiere
Las fichas van en una **tabla**: una fila por ficha, con `x, y, vx, vy`. Son cuatro números de 4 bytes: cada fila ocupa **16 bytes**.

Un bucle recorre las fichas. `R15` es el puntero a la fila que toca; para pasar a la siguiente se le suma el tamaño de la fila.

Si se le suma 4, el programa toma la `y` como si fuera una `x`, y las fichas aparecen en cualquier lado.

#### Desafío
Avanzá de una ficha a la otra.

#### Pasos
1. Buscá `add     r15, ___`.
2. Cambiá `___` por `16`.
3. Ejecutá: tienen que verse tres fichas que se cruzan.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
LADO  = 20
FICHAS = 3

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax
        xor     r14d, r14d              ; R14 = el cuadro

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar               ; tocaron la X
        jmp     .eventos
.sin_eventos:
        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12                ; las fichas
        mov     esi, 255
        mov     edx, 200
        mov     ecx, 0
        mov     r8d, 255
        call    SDL_SetRenderDrawColor

        lea     r15, [fichas]           ; R15 = la fila que toca
        mov     r13d, FICHAS            ; R13 = cuantas faltan
.ficha:
        mov     eax, [r15]              ; x = x + vx
        add     eax, [r15 + 8]
        mov     [r15], eax
        mov     [rect], eax
        mov     eax, [r15 + 4]          ; y = y + vy
        add     eax, [r15 + 12]
        mov     [r15 + 4], eax
        mov     [rect + 4], eax
        mov     rdi, r12
        lea     rsi, [rect]
        call    SDL_RenderFillRect
        add     r15, ___                 ; la fila siguiente
        dec     r13d
        jnz     .ficha

        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        inc     r14d
        cmp     r14d, 60
        jb      .bucle

.terminar:
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
;                x,   y, vx, vy
fichas      dd  40,  40,  2,  0
            dd 300, 120, -2,  0
            dd 110,  10,  0,  3
rect        dd 0, 0, LADO, LADO         ; el que se dibuja
evento      rb 64
t_ventana   db 'Tres fichas', 0

section '.note.GNU-stack'
```

#### Estado esperado
```
punto 170 50 = FFC800h
punto 190 130 = FFC800h
punto 120 200 = FFC800h
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
LADO  = 20
FICHAS = 3

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax
        xor     r14d, r14d              ; R14 = el cuadro

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar               ; tocaron la X
        jmp     .eventos
.sin_eventos:
        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12                ; las fichas
        mov     esi, 255
        mov     edx, 200
        mov     ecx, 0
        mov     r8d, 255
        call    SDL_SetRenderDrawColor

        lea     r15, [fichas]           ; R15 = la fila que toca
        mov     r13d, FICHAS            ; R13 = cuantas faltan
.ficha:
        mov     eax, [r15]              ; x = x + vx
        add     eax, [r15 + 8]
        mov     [r15], eax
        mov     [rect], eax
        mov     eax, [r15 + 4]          ; y = y + vy
        add     eax, [r15 + 12]
        mov     [r15 + 4], eax
        mov     [rect + 4], eax
        mov     rdi, r12
        lea     rsi, [rect]
        call    SDL_RenderFillRect
        add     r15, 16                 ; la fila siguiente
        dec     r13d
        jnz     .ficha

        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        inc     r14d
        cmp     r14d, 60
        jb      .bucle

.terminar:
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
;                x,   y, vx, vy
fichas      dd  40,  40,  2,  0
            dd 300, 120, -2,  0
            dd 110,  10,  0,  3
rect        dd 0, 0, LADO, LADO         ; el que se dibuja
evento      rb 64
t_ventana   db 'Tres fichas', 0

section '.note.GNU-stack'
```

#### Al superarla
Tres fichas se cruzan sin tocarse, como si se conocieran. —Y si querés cien —dice Kira—, cambiás un número. Nova ya lo estaba cambiando.

#### Imagen
- Tres fichas doradas se cruzan en una pantalla, cada una con una estela tenue de distinta dirección; Supernova mueve una perilla marcada con un número y Kira levanta tres dedos.

### Micro-misión R04-N07-P7 · Demasiado rápido

```meta
lugar: El galpón de las cintas
personajes: Supernova, Kira, Sinapsis
criatura: orc
carta: SDL_GetTicks | cuántos milisegundos pasaron desde que arrancó SDL
recompensa: xp 35, oro 35
```

#### Escena
La cinta de fotos se vuelve un borrón. El galpón tiembla, huele a quemado. —¡**Esperá** entre foto y foto! —grita Kira.

#### Gheco sugiere
**`SDL_GetTicks`** devuelve cuántos **milisegundos** pasaron desde que arrancó SDL (hay mil en un segundo). *Tick* es el «tic» de un reloj.

Este programa corre **un segundo** y cuenta cuántos cuadros hizo. A eso se le dice **cuadros por segundo**, o **FPS** (*frames per second*).

Con unos 60, el movimiento se ve suave. Con miles, nadie nota la diferencia, pero la CPU trabaja al 100 % y el juego va a otra velocidad en cada compu.

Falta la espera del final de cada cuadro: `SDL_Delay`, con 16 milisegundos.

#### Desafío
Hacé que cada cuadro espere 16 milisegundos.

#### Pasos
1. Ejecutá: «demasiado rapido».
2. Cambiá `; FALTA: esperar` por `mov     edi, 16` y, abajo, `call    SDL_Delay`.
3. Ejecutá: tiene que decir «la ciudad respira».

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit
extrn SDL_GetTicks

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax
        xor     r14d, r14d              ; R14 = los cuadros
        call    SDL_GetTicks
        lea     r15d, [eax + 1000]      ; R15 = cuando termina: en un segundo

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar               ; tocaron la X
        jmp     .eventos
.sin_eventos:
        mov     rdi, r12                ; violeta
        mov     esi, 90
        mov     edx, 40
        mov     ecx, 160
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12
        call    SDL_RenderPresent
        ; FALTA: esperar
        inc     r14d
        call    SDL_GetTicks
        cmp     eax, r15d               ; ¿ya paso el segundo?
        jb      .bucle

.terminar:
        lea     rdi, [t_bien]
        cmp     r14d, 100
        jb      .contar
        lea     rdi, [t_rapido]
.contar:
        xor     eax, eax
        call    printf
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
evento      rb 64
t_ventana   db 'Un segundo', 0
t_bien      db 'Menos de 100 cuadros en un segundo: la ciudad respira.', 10, 0
t_rapido    db 'Demasiado rapido! El galpon se recalienta.', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Menos de 100 cuadros en un segundo: la ciudad respira.
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit
extrn SDL_GetTicks

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax
        xor     r14d, r14d              ; R14 = los cuadros
        call    SDL_GetTicks
        lea     r15d, [eax + 1000]      ; R15 = cuando termina: en un segundo

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar               ; tocaron la X
        jmp     .eventos
.sin_eventos:
        mov     rdi, r12                ; violeta
        mov     esi, 90
        mov     edx, 40
        mov     ecx, 160
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12
        call    SDL_RenderPresent
        mov     edi, 16                 ; 1000 / 16 = unos 60 por segundo
        call    SDL_Delay
        inc     r14d
        call    SDL_GetTicks
        cmp     eax, r15d               ; ¿ya paso el segundo?
        jb      .bucle

.terminar:
        lea     rdi, [t_bien]
        cmp     r14d, 100
        jb      .contar
        lea     rdi, [t_rapido]
.contar:
        xor     eax, eax
        call    printf
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
evento      rb 64
t_ventana   db 'Un segundo', 0
t_bien      db 'Menos de 100 cuadros en un segundo: la ciudad respira.', 10, 0
t_rapido    db 'Demasiado rapido! El galpon se recalienta.', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
La cinta vuelve a verse foto por foto. —Dieciséis milisegundos —dice Sinapsis—. Para vos son **millones** de órdenes de vacaciones. —Nunca me habían dado vacaciones —dice Nova.

#### Imagen
- Una cinta de fotos girando como un borrón, con humo y chispas; Kira tira de una palanca enorme que dice «16 ms»; Supernova, en una reposera de luz, descansa entre dos fotos.

### Micro-misión R04-N07-P8 · El contador que se olvida

```meta
lugar: El galpón de Windows
personajes: Supernova, Sinapsis
criatura: troll
carta: RSI, RDI y RBX se conservan | en Windows, lo que dura todo el bucle va en un registro que nadie toca
recompensa: xp 35, oro 35
```

#### Escena
En el galpón de Windows, el bucle no termina nunca. —Pero yo cuento los cuadros —protesta Nova—. ¡Cuento hasta sesenta! —Sí —dice Sinapsis—. ¿Y quién más usa esa pizarra?

#### Gheco sugiere
El bucle es el mismo, con `invoke`. El contador de cuadros está en **`R10`**, y ahí está el problema: `R10` es un registro **volátil**. Cualquier función lo puede usar para lo suyo, y vuelve con otra cosa.

En Windows se conservan `RBX`, `RSI`, `RDI`, `RBP` y de `R12` a `R15`. `RBX` ya tiene la ventana y `RSI`, el *renderer*. **`RDI`** está libre.

#### Desafío
Llevá la cuenta en un registro que se conserve.

#### Pasos
1. Ejecutá: la ficha se va de la ventana y el programa sigue, hasta que alguien toca la X.
2. Cambiá `r10d` por `edi` en los tres lugares: `xor`, `inc` y `cmp`.
3. Ejecutá: tiene que parar en el cuadro 60.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  SDL_SetMainReady
        invoke  SDL_Init, SDL_INIT_VIDEO
        invoke  SDL_CreateWindow, t_ventana, CENTRADA, CENTRADA, ANCHO, ALTO, 0
        mov     rbx, rax                ; RBX = la ventana
        invoke  SDL_CreateRenderer, rbx, -1, 0
        mov     rsi, rax                ; RSI = el renderer
        xor     r10d, r10d                ; el contador de cuadros

.bucle:
.eventos:
        invoke  SDL_PollEvent, evento
        test    eax, eax
        jz      .sin_eventos
        cmp     dword [evento], SDL_QUIT
        je      .terminar
        jmp     .eventos
.sin_eventos:
        add     dword [ficha], 4
        invoke  SDL_SetRenderDrawColor, rsi, 20, 20, 40, 255
        invoke  SDL_RenderClear, rsi
        invoke  SDL_SetRenderDrawColor, rsi, 255, 200, 0, 255
        invoke  SDL_RenderFillRect, rsi, ficha
        invoke  SDL_RenderPresent, rsi
        invoke  SDL_Delay, 16
        inc     r10d
        cmp     r10d, 60
        jb      .bucle

.terminar:
        mov     eax, [ficha]
        invoke  printf, formato, rax
        invoke  SDL_Quit
        invoke  exit, 0
        endf

section '.data' data readable writeable
ficha       dd 20, 110, 20, 20
evento      rb 64
t_ventana   db 'El galpon de Windows', 0
formato     db 'La ficha llego a x = %d', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL', sdl2, 'SDL2.DLL'
import  msvcrt, printf, 'printf', exit, 'exit'
import  sdl2, SDL_SetMainReady, 'SDL_SetMainReady', SDL_Init, 'SDL_Init', \
        SDL_CreateWindow, 'SDL_CreateWindow', SDL_CreateRenderer, 'SDL_CreateRenderer', \
        SDL_SetRenderDrawColor, 'SDL_SetRenderDrawColor', SDL_RenderClear, 'SDL_RenderClear', \
        SDL_RenderFillRect, 'SDL_RenderFillRect', SDL_RenderPresent, 'SDL_RenderPresent', \
        SDL_PollEvent, 'SDL_PollEvent', SDL_Delay, 'SDL_Delay', \
        SDL_Quit, 'SDL_Quit'
```

#### Salida esperada
```
La ficha llego a x = 260
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  SDL_SetMainReady
        invoke  SDL_Init, SDL_INIT_VIDEO
        invoke  SDL_CreateWindow, t_ventana, CENTRADA, CENTRADA, ANCHO, ALTO, 0
        mov     rbx, rax                ; RBX = la ventana
        invoke  SDL_CreateRenderer, rbx, -1, 0
        mov     rsi, rax                ; RSI = el renderer
        xor     edi, edi                ; el contador de cuadros

.bucle:
.eventos:
        invoke  SDL_PollEvent, evento
        test    eax, eax
        jz      .sin_eventos
        cmp     dword [evento], SDL_QUIT
        je      .terminar
        jmp     .eventos
.sin_eventos:
        add     dword [ficha], 4
        invoke  SDL_SetRenderDrawColor, rsi, 20, 20, 40, 255
        invoke  SDL_RenderClear, rsi
        invoke  SDL_SetRenderDrawColor, rsi, 255, 200, 0, 255
        invoke  SDL_RenderFillRect, rsi, ficha
        invoke  SDL_RenderPresent, rsi
        invoke  SDL_Delay, 16
        inc     edi
        cmp     edi, 60
        jb      .bucle

.terminar:
        mov     eax, [ficha]
        invoke  printf, formato, rax
        invoke  SDL_Quit
        invoke  exit, 0
        endf

section '.data' data readable writeable
ficha       dd 20, 110, 20, 20
evento      rb 64
t_ventana   db 'El galpon de Windows', 0
formato     db 'La ficha llego a x = %d', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL', sdl2, 'SDL2.DLL'
import  msvcrt, printf, 'printf', exit, 'exit'
import  sdl2, SDL_SetMainReady, 'SDL_SetMainReady', SDL_Init, 'SDL_Init', \
        SDL_CreateWindow, 'SDL_CreateWindow', SDL_CreateRenderer, 'SDL_CreateRenderer', \
        SDL_SetRenderDrawColor, 'SDL_SetRenderDrawColor', SDL_RenderClear, 'SDL_RenderClear', \
        SDL_RenderFillRect, 'SDL_RenderFillRect', SDL_RenderPresent, 'SDL_RenderPresent', \
        SDL_PollEvent, 'SDL_PollEvent', SDL_Delay, 'SDL_Delay', \
        SDL_Quit, 'SDL_Quit'
```

#### Al superarla
Sesenta. El bucle frena justo. —Mi pizarra —dice Nova, y le escribe el nombre arriba, por las dudas.

En ese momento se apagan todas las luces de la ciudad. Todas, menos una: un ojo, en el cielo, del tamaño de la plaza.

#### Imagen
- Una pizarra compartida donde varias manos de luz borran y escriben encima; Supernova escribe en otra, propia, con su nombre; por la ventana del galpón se ve la ciudad a oscuras y un ojo gigante de luz en el cielo.

## R04-N08 · El teclado: ¿está apretada ahora?

```meta
tipo: tema
criatura: golem
padre: R04-N07
precio: 0
temas: juegos.entrada, graf.sdl
usa: juegos.bucle, maq.memoria, maq.saltos, prog.cadenas
```

### Crónica

La ciudad quedó a oscuras. Kira abre su brazal y despliega un mando de luz.

—Tomá —le dice a Nova, y le pasa una copia—. Se despertó, y no podemos quedarnos quietas. Vas a tener que **moverte**.

Nova aprieta una flecha. En la pantalla, un cuadradito amarillo da un paso.

Un solo paso.

—¿Así vas a escapar de **eso**? —pregunta Kira.

Arriba, muy lejos, el ojo parpadea.

### Objetivos

Manejar un personaje con las flechas: saber qué tecla tocaron, saber cuáles están apretadas en este momento, y no salirse de la pantalla. Mostrar el puntaje en el título.

### Antes de empezar

- El bucle de juego y la cola de eventos.
- Leer un byte y un `dword` de la memoria, a partir de una dirección.
- `sprintf`, para armar un texto con números.

### Explicación

#### Dos preguntas distintas
Al teclado se le pueden preguntar dos cosas:

| Pregunta | Se usa para | Cómo |
|---|---|---|
| ¿**Tocaron** una tecla? | saltar, disparar, pausar | el evento `SDL_KEYDOWN` |
| ¿Está **apretada ahora**? | caminar, acelerar | `SDL_GetKeyboardState` |

Una tecla que se mantiene apretada manda un evento, **espera medio segundo**, y después empieza a mandar muchos. Es lo que pasa cuando dejás apretada una letra en un texto. Para escribir está bien. Para caminar, el personaje da un paso, se traba y después sale corriendo.

#### El scancode
Cada tecla tiene un número según **su lugar en el teclado**: el ***scancode***. No depende del idioma. Los de las flechas:

| Tecla | derecha | izquierda | abajo | arriba | espacio |
|---|---|---|---|---|---|
| Scancode | 79 | 80 | 81 | 82 | 44 |

#### El evento de una tecla
En `SDL_KEYDOWN` (`300h`) hay más datos, después del tipo:

| Byte | Qué es |
|---|---|
| 0 a 3 | el tipo del evento |
| 13 | 0 = recién apretada; 1 = se está repitiendo |
| 16 a 19 | el scancode |

#### El estado del teclado
**`SDL_GetKeyboardState`** devuelve la dirección de una tabla de 512 bytes, uno por tecla. El byte número 79 es la flecha derecha: vale 1 si está apretada **en este momento**, y 0 si no.
```asm
        call    SDL_GetKeyboardState
        cmp     byte [rax + 79], 0
        je      .no_derecha
        add     dword [x], 4
```
Como se mira cada tecla por separado, con dos apretadas se mueve en diagonal.

La tabla se actualiza **cuando se vacía la cola** de eventos. Si el juego no llama a `SDL_PollEvent`, ve siempre el mismo teclado.

### Código de ejemplo

```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit
extrn SDL_GetKeyboardState

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
SC_DERECHA   = 79                       ; el lugar de cada tecla
SC_IZQUIERDA = 80
SC_ABAJO     = 81
SC_ARRIBA    = 82
LADO = 16
PASO = 4

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar               ; tocaron la X
        jmp     .eventos
.sin_eventos:
        xor     edi, edi
        call    SDL_GetKeyboardState    ; RAX = la tabla de teclas
        cmp     byte [rax + SC_DERECHA], 0
        je      .no_der
        add     dword [nova], PASO
.no_der:
        cmp     byte [rax + SC_IZQUIERDA], 0
        je      .no_izq
        sub     dword [nova], PASO
.no_izq:
        cmp     byte [rax + SC_ABAJO], 0
        je      .no_aba
        add     dword [nova + 4], PASO
.no_aba:
        cmp     byte [rax + SC_ARRIBA], 0
        je      .no_arr
        sub     dword [nova + 4], PASO
.no_arr:
        lea     rdi, [nova]             ; que no se escape
        mov     esi, ANCHO - LADO
        call    limitar
        lea     rdi, [nova + 4]
        mov     esi, ALTO - LADO
        call    limitar

        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12                ; Nova
        mov     esi, 240
        mov     edx, 220
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [nova]
        call    SDL_RenderFillRect
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        jmp     .bucle

.terminar:
        lea     rdi, [formato]
        mov     esi, [nova]
        mov     edx, [nova + 4]
        xor     eax, eax
        call    printf
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

; limitar: deja el numero de [RDI] entre 0 y ESI
limitar:
        mov     eax, [rdi]
        test    eax, eax
        jns     .no_menos
        xor     eax, eax
.no_menos:
        cmp     eax, esi
        jle     .listo
        mov     eax, esi
.listo: mov     [rdi], eax
        ret

section '.data' writeable
nova        dd 152, 112, LADO, LADO     ; x, y, ancho, alto
evento      rb 64
t_ventana   db 'Usa las flechas', 0
formato     db 'Quedaste en (%d, %d)', 10, 0

section '.note.GNU-stack'
```

### Entrada de ejemplo

```
mantener derecha 1500
mantener arriba+izquierda 1500
cerrar
```

### Salida esperada

```
Quedaste en (0, 0)
```

### ¿Para qué sirve?

Las dos preguntas están en todos los motores. En Unity son `GetKeyDown` («la tocaron») y `GetKey` («está apretada»). En la web, el evento `keydown` tiene el mismo problema de la repetición.

**En el tablero:** el ejemplo se juega con las flechas de tu teclado. Si la ventana no responde, tocala con el mouse. En el celular aparecen cuatro flechas abajo. En la **Entrada** se escribe lo que hace una persona de mentira: `mantener derecha 1500` es dejar apretada la flecha un segundo y medio.

### Errores habituales

**Troll: caminar con eventos.** El personaje arranca, se traba y sale corriendo. Para moverse se usa el estado, no el evento.

**Gólem: el teclado congelado.** `SDL_GetKeyboardState` devuelve siempre lo mismo si nadie vacía la cola.

**Goblin: leer un `dword` de la tabla.** Cada tecla es **un byte**. `cmp dword [rax + 79], 0` mira cuatro teclas a la vez.

### Prueba del sello

- ¿Qué dos preguntas se le hacen al teclado, y para qué sirve cada una?
- ¿Qué es un scancode?
- ¿Por qué con el estado se puede ir en diagonal?
- ¿Cuándo se actualiza la tabla de teclas?

### Referencias

- [`SDL_PollEvent`](https://wiki.libsdl.org/SDL2/SDL_PollEvent) · los eventos, de a uno · la documentación de SDL2, en inglés
- [`SDL_GetKeyboardState`](https://wiki.libsdl.org/SDL2/SDL_GetKeyboardState) · qué teclas están apretadas ahora · la documentación de SDL2, en inglés

### Micro-misión R04-N08-P1 · ¿Qué tecla fue?

```meta
lugar: La plaza a oscuras
personajes: Supernova, Kira
carta: [evento + 16] | en un evento de teclado, el scancode está 16 bytes adentro
recompensa: xp 25, oro 25
```

#### Escena
Nova toca las cuatro flechas del mando. La pantalla dice cuatro veces lo mismo. —Sabe que tocaste **algo** —dice Kira—. No sabe qué.

#### Gheco sugiere
Cuando tocan una tecla llega un evento de tipo `SDL_KEYDOWN` (`300h`; *key down* es «tecla abajo»).

Adentro del evento, a **16 bytes** del comienzo, está el ***scancode***: el número de la tecla según su lugar en el teclado. La flecha derecha es 79; la izquierda, 80; la de abajo, 81; la de arriba, 82.

En `evento + 0` está el tipo. Por eso ahora muestra 768, que es `300h`.

#### Desafío
Mostrá el scancode de cada tecla.

#### Pasos
1. Ejecutá: dice 768 cuatro veces.
2. Cambiá `[evento + 0]` por `[evento + 16]`.
3. Ejecutá: tienen que aparecer 82, 79, 81 y 80.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
SDL_KEYDOWN = 300h                      ; apretaron una tecla

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

.bucle:
.eventos:
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos
        cmp     dword [evento], SDL_QUIT
        je      .terminar
        cmp     dword [evento], SDL_KEYDOWN
        jne     .eventos
        lea     rdi, [formato]
        mov     esi, dword [evento + 0]  ; que tecla fue
        xor     eax, eax
        call    printf
        jmp     .eventos
.sin_eventos:
        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        jmp     .bucle

.terminar:
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
evento      rb 64
t_ventana   db 'Toca las flechas', 0
formato     db 'Tocaste la tecla %d', 10, 0

section '.note.GNU-stack'
```

#### Entrada
```
tecla arriba
tecla derecha
tecla abajo
tecla izquierda
cerrar
```

#### Salida esperada
```
Tocaste la tecla 82
Tocaste la tecla 79
Tocaste la tecla 81
Tocaste la tecla 80
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
SDL_KEYDOWN = 300h                      ; apretaron una tecla

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

.bucle:
.eventos:
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos
        cmp     dword [evento], SDL_QUIT
        je      .terminar
        cmp     dword [evento], SDL_KEYDOWN
        jne     .eventos
        lea     rdi, [formato]
        mov     esi, dword [evento + 16]  ; que tecla fue
        xor     eax, eax
        call    printf
        jmp     .eventos
.sin_eventos:
        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        jmp     .bucle

.terminar:
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
evento      rb 64
t_ventana   db 'Toca las flechas', 0
formato     db 'Tocaste la tecla %d', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
—Ochenta y dos, setenta y nueve, ochenta y uno, ochenta —recita Nova. —Nadie se los acuerda —dice Kira—. Para eso están las constantes.

#### Imagen
- La plaza a oscuras; un mando holográfico de luz cian entre las manos de Supernova, con cuatro flechas y un número flotando sobre cada una; Kira ilumina la escena con su brazal.

### Micro-misión R04-N08-P2 · Un paso, una pausa, una carrera

```meta
lugar: La plaza a oscuras
personajes: Supernova, Kira
criatura: troll
carta: SDL_GetKeyboardState | una tabla con un byte por tecla: 1 si está apretada en este momento
recompensa: xp 35, oro 35
```

#### Escena
Nova deja apretada la flecha. El cuadradito da un paso, se queda pensando y **después** sale corriendo. —Así te alcanza —dice Kira, mirando el cielo.

#### Gheco sugiere
Si dejás apretada una tecla, el sistema manda un evento, espera medio segundo y recién ahí empieza a repetirlo. Sirve para escribir, no para caminar.

Un juego pregunta otra cosa: ¿está apretada **ahora**? **`SDL_GetKeyboardState`** devuelve en `RAX` una tabla con un byte por tecla. El byte 79, el de la flecha derecha, vale 1 si está apretada.

Se mira en cada cuadro, después de vaciar la cola. Esa parte ya está en el programa, pero mira el byte 0, que no es ninguna tecla. En la Entrada, una persona de mentira mantiene la flecha 700 milisegundos.

#### Desafío
Mové a Nova con el estado del teclado.

#### Pasos
1. Ejecutá: recorre muy poco. Casi todo el tiempo se queda esperando.
2. Borrá la línea `add     dword [nova], 4         ; un paso por evento`.
3. Más abajo, en `cmp     byte [rax + 0], 0`, cambiá el primer `0` por `SC_DERECHA`.
4. Ejecutá: tiene que decir que llegó lejos.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit
extrn SDL_GetKeyboardState

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
SDL_KEYDOWN = 300h
SC_DERECHA  = 79                        ; el lugar de la flecha derecha

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar
        cmp     dword [evento], SDL_KEYDOWN
        jne     .eventos
        add     dword [nova], 4         ; un paso por evento
        jmp     .eventos
.sin_eventos:
        xor     edi, edi                ; no nos hace falta la cantidad de teclas
        call    SDL_GetKeyboardState    ; RAX = la tabla de teclas
        cmp     byte [rax + 0], 0
        je      .quieta                 ; 0 = no esta apretada
        add     dword [nova], 4
.quieta:
        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12                ; Nova
        mov     esi, 240
        mov     edx, 220
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [nova]
        call    SDL_RenderFillRect
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        jmp     .bucle

.terminar:
        lea     rdi, [t_lejos]
        cmp     dword [nova], 80        ; ¿llego lejos?
        ja      .decir
        lea     rdi, [t_cerca]
.decir:
        xor     eax, eax
        call    printf
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
nova        dd 20, 112, 16, 16          ; x, y, ancho, alto
evento      rb 64
t_ventana   db 'La flecha derecha', 0
t_lejos     db 'Llego lejos: corre pareja.', 10, 0
t_cerca     db 'No llego ni a la esquina.', 10, 0

section '.note.GNU-stack'
```

#### Entrada
```
mantener derecha 700
cerrar
```

#### Salida esperada
```
Llego lejos: corre pareja.
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit
extrn SDL_GetKeyboardState

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
SDL_KEYDOWN = 300h
SC_DERECHA  = 79                        ; el lugar de la flecha derecha

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar
        cmp     dword [evento], SDL_KEYDOWN
        jne     .eventos
        jmp     .eventos
.sin_eventos:
        xor     edi, edi                ; no nos hace falta la cantidad de teclas
        call    SDL_GetKeyboardState    ; RAX = la tabla de teclas
        cmp     byte [rax + SC_DERECHA], 0
        je      .quieta                 ; 0 = no esta apretada
        add     dword [nova], 4
.quieta:
        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12                ; Nova
        mov     esi, 240
        mov     edx, 220
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [nova]
        call    SDL_RenderFillRect
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        jmp     .bucle

.terminar:
        lea     rdi, [t_lejos]
        cmp     dword [nova], 80        ; ¿llego lejos?
        ja      .decir
        lea     rdi, [t_cerca]
.decir:
        xor     eax, eax
        call    printf
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
nova        dd 20, 112, 16, 16          ; x, y, ancho, alto
evento      rb 64
t_ventana   db 'La flecha derecha', 0
t_lejos     db 'Llego lejos: corre pareja.', 10, 0
t_cerca     db 'No llego ni a la esquina.', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
El cuadradito corre parejo, sin pausas, y frena en el momento justo en que Nova suelta. —Ahora sí —dice Kira—. Ahora te escucha **los dedos**.

#### Imagen
- Un cuadrado amarillo corre por una calle de neón dejando una estela pareja; Supernova sostiene el mando con la flecha encendida; en el cielo, un ojo gigante de luz sigue el movimiento.

### Micro-misión R04-N08-P3 · En diagonal

```meta
lugar: La avenida de las máquinas
personajes: Supernova, Kira
carta: cada tecla por su lado | se miran las cuatro, una por una: dos apretadas suman las dos
recompensa: xp 30, oro 30
```

#### Escena
Una sombra cruza la avenida, tan grande que tarda en terminar de pasar. —¡En diagonal! —grita Kira—. ¡Abajo **y** a la derecha!

#### Gheco sugiere
Cada flecha se mira **por separado**. Si no está apretada, se salta su parte; si está, suma o resta. Con dos apretadas se hacen las dos cuentas, y Nova va en diagonal.

La `y` crece hacia **abajo**. Entonces la flecha de abajo **suma** y la de arriba **resta**.

Ya están la derecha y la izquierda. La `y` está en `nova + 4`.

#### Desafío
Agregá la flecha de abajo y la de arriba.

#### Pasos
1. En la parte de abajo, cambiá `___` por `add`.
2. En la de arriba, cambiá `___` por `sub`.
3. Ejecutá: Nova baja en diagonal hasta la esquina y después sube.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit
extrn SDL_GetKeyboardState

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
SC_DERECHA   = 79
SC_IZQUIERDA = 80
SC_ABAJO     = 81
SC_ARRIBA    = 82
PASO = 3

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar               ; tocaron la X
        jmp     .eventos
.sin_eventos:
        xor     edi, edi
        call    SDL_GetKeyboardState    ; RAX = la tabla de teclas
        cmp     byte [rax + SC_DERECHA], 0
        je      .no_der
        add     dword [nova], PASO
.no_der:
        cmp     byte [rax + SC_IZQUIERDA], 0
        je      .no_izq
        sub     dword [nova], PASO
.no_izq:
        cmp     byte [rax + SC_ABAJO], 0
        je      .no_aba
        ___     dword [nova + 4], PASO  ; la y crece hacia abajo
.no_aba:
        cmp     byte [rax + SC_ARRIBA], 0
        je      .no_arr
        ___     dword [nova + 4], PASO
.no_arr:
        mov     eax, [nova + 4]         ; anotar lo mas abajo que llego
        cmp     eax, [fondo]
        jle     .dibujar
        mov     [fondo], eax
.dibujar:
        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12                ; Nova
        mov     esi, 240
        mov     edx, 220
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [nova]
        call    SDL_RenderFillRect
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        jmp     .bucle

.terminar:
        cmp     dword [fondo], 80       ; ¿bajo bastante?
        jle     .mal
        cmp     dword [nova + 4], 60    ; ¿y volvio a subir?
        jge     .mal
        cmp     dword [nova], 80        ; ¿y fue a la derecha?
        jle     .mal
        lea     rdi, [t_bien]
        jmp     .decir
.mal:   lea     rdi, [t_mal]
.decir: xor     eax, eax
        call    printf
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
nova        dd 20, 20, 16, 16           ; x, y, ancho, alto
fondo       dd 0
evento      rb 64
t_ventana   db 'En diagonal', 0
t_bien      db 'Bajo en diagonal y volvio a subir.', 10, 0
t_mal       db 'La sombra la alcanzo.', 10, 0

section '.note.GNU-stack'
```

#### Entrada
```
mantener derecha+abajo 700
mantener arriba 700
cerrar
```

#### Salida esperada
```
Bajo en diagonal y volvio a subir.
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit
extrn SDL_GetKeyboardState

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
SC_DERECHA   = 79
SC_IZQUIERDA = 80
SC_ABAJO     = 81
SC_ARRIBA    = 82
PASO = 3

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar               ; tocaron la X
        jmp     .eventos
.sin_eventos:
        xor     edi, edi
        call    SDL_GetKeyboardState    ; RAX = la tabla de teclas
        cmp     byte [rax + SC_DERECHA], 0
        je      .no_der
        add     dword [nova], PASO
.no_der:
        cmp     byte [rax + SC_IZQUIERDA], 0
        je      .no_izq
        sub     dword [nova], PASO
.no_izq:
        cmp     byte [rax + SC_ABAJO], 0
        je      .no_aba
        add     dword [nova + 4], PASO  ; la y crece hacia abajo
.no_aba:
        cmp     byte [rax + SC_ARRIBA], 0
        je      .no_arr
        sub     dword [nova + 4], PASO
.no_arr:
        mov     eax, [nova + 4]         ; anotar lo mas abajo que llego
        cmp     eax, [fondo]
        jle     .dibujar
        mov     [fondo], eax
.dibujar:
        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12                ; Nova
        mov     esi, 240
        mov     edx, 220
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [nova]
        call    SDL_RenderFillRect
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        jmp     .bucle

.terminar:
        cmp     dword [fondo], 80       ; ¿bajo bastante?
        jle     .mal
        cmp     dword [nova + 4], 60    ; ¿y volvio a subir?
        jge     .mal
        cmp     dword [nova], 80        ; ¿y fue a la derecha?
        jle     .mal
        lea     rdi, [t_bien]
        jmp     .decir
.mal:   lea     rdi, [t_mal]
.decir: xor     eax, eax
        call    printf
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
nova        dd 20, 20, 16, 16           ; x, y, ancho, alto
fondo       dd 0
evento      rb 64
t_ventana   db 'En diagonal', 0
t_bien      db 'Bajo en diagonal y volvio a subir.', 10, 0
t_mal       db 'La sombra la alcanzo.', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Nova pasa por abajo de la sombra, dobla en la última máquina y sube por la otra calle. Kira la espera ahí, sin despeinarse. —No está mal. Para una estrella.

#### Imagen
- Una avenida de máquinas de juego apagadas; un cuadrado amarillo la cruza en diagonal con su estela mientras la sombra de un ala inmensa cubre media calle; Kira hace señas desde la vereda de enfrente.

### Micro-misión R04-N08-P4 · El borde del mundo

```meta
lugar: La avenida de las máquinas
personajes: Supernova, Kira
carta: limitar | si pasó de 0, es 0; si pasó del tope, es el tope
recompensa: xp 30, oro 30
```

#### Escena
Nova corre y corre, y de repente no está más. Queda la calle vacía. —Te saliste de la **pantalla** —dice la voz de Kira—. Seguí apretando para el otro lado.

#### Gheco sugiere
La fichita rebotaba. Nova no: tiene que **frenar** contra el borde.

La rutina `limitar` recibe en `RDI` la dirección del número y en `ESI` el tope. Si el número es menor que 0, lo deja en 0: esa parte ya está. Si es mayor que el tope, tiene que dejarlo **en el tope**.

Los topes son `ANCHO − LADO` para la x y `ALTO − LADO` para la y, porque la posición es la esquina de arriba a la izquierda.

#### Desafío
Completá el límite de abajo y de la derecha.

#### Pasos
1. Ejecutá: Nova termina afuera de la ventana.
2. Cambiá `; FALTA: si se paso, el tope` por `mov     eax, esi`.
3. Ejecutá: tiene que quedar en la esquina, en (304, 224).

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit
extrn SDL_GetKeyboardState

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
SC_DERECHA = 79
SC_ABAJO   = 81
LADO = 16
PASO = 5

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar               ; tocaron la X
        jmp     .eventos
.sin_eventos:
        xor     edi, edi
        call    SDL_GetKeyboardState
        cmp     byte [rax + SC_DERECHA], 0
        je      .no_der
        add     dword [nova], PASO
.no_der:
        cmp     byte [rax + SC_ABAJO], 0
        je      .no_aba
        add     dword [nova + 4], PASO
.no_aba:
        lea     rdi, [nova]             ; la x, entre 0 y su tope
        mov     esi, ANCHO - LADO
        call    limitar
        lea     rdi, [nova + 4]         ; la y, igual
        mov     esi, ALTO - LADO
        call    limitar

        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12                ; Nova
        mov     esi, 240
        mov     edx, 220
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [nova]
        call    SDL_RenderFillRect
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        jmp     .bucle

.terminar:
        lea     rdi, [formato]
        mov     esi, [nova]
        mov     edx, [nova + 4]
        xor     eax, eax
        call    printf
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

; limitar: deja el numero de [RDI] entre 0 y ESI
limitar:
        mov     eax, [rdi]
        test    eax, eax
        jns     .no_menos
        xor     eax, eax                ; menos de 0: queda en 0
.no_menos:
        cmp     eax, esi
        jle     .listo
        ; FALTA: si se paso, el tope
.listo: mov     [rdi], eax
        ret

section '.data' writeable
nova        dd 152, 112, LADO, LADO     ; x, y, ancho, alto
evento      rb 64
t_ventana   db 'El borde del mundo', 0
formato     db 'Nova quedo en (%d, %d)', 10, 0

section '.note.GNU-stack'
```

#### Entrada
```
mantener derecha+abajo 2500
cerrar
```

#### Salida esperada
```
Nova quedo en (304, 224)
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit
extrn SDL_GetKeyboardState

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
SC_DERECHA = 79
SC_ABAJO   = 81
LADO = 16
PASO = 5

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar               ; tocaron la X
        jmp     .eventos
.sin_eventos:
        xor     edi, edi
        call    SDL_GetKeyboardState
        cmp     byte [rax + SC_DERECHA], 0
        je      .no_der
        add     dword [nova], PASO
.no_der:
        cmp     byte [rax + SC_ABAJO], 0
        je      .no_aba
        add     dword [nova + 4], PASO
.no_aba:
        lea     rdi, [nova]             ; la x, entre 0 y su tope
        mov     esi, ANCHO - LADO
        call    limitar
        lea     rdi, [nova + 4]         ; la y, igual
        mov     esi, ALTO - LADO
        call    limitar

        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12                ; Nova
        mov     esi, 240
        mov     edx, 220
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [nova]
        call    SDL_RenderFillRect
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        jmp     .bucle

.terminar:
        lea     rdi, [formato]
        mov     esi, [nova]
        mov     edx, [nova + 4]
        xor     eax, eax
        call    printf
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

; limitar: deja el numero de [RDI] entre 0 y ESI
limitar:
        mov     eax, [rdi]
        test    eax, eax
        jns     .no_menos
        xor     eax, eax                ; menos de 0: queda en 0
.no_menos:
        cmp     eax, esi
        jle     .listo
        mov     eax, esi                ; se paso: queda en el tope
.listo: mov     [rdi], eax
        ret

section '.data' writeable
nova        dd 152, 112, LADO, LADO     ; x, y, ancho, alto
evento      rb 64
t_ventana   db 'El borde del mundo', 0
formato     db 'Nova quedo en (%d, %d)', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Nova apoya las dos manos en el borde. Del otro lado no hay nada: es vidrio. —¿Y afuera? —pregunta. —El que está mirando —dice Kira.

#### Imagen
- Supernova apoya las palmas en una pared invisible de vidrio en el límite de la ciudad, con el reflejo del código en su visor; Kira, unos pasos atrás, mira hacia nosotros.

### Micro-misión R04-N08-P5 · El teclado congelado

```meta
lugar: La avenida de las máquinas
personajes: Supernova, Sinapsis
criatura: golem
carta: la cola también es del teclado | la tabla de teclas se pone al día cuando SDL_PollEvent vacía la cola
recompensa: xp 30, oro 30
```

#### Escena
Nova aprieta todas las flechas. Nada. Las suelta. Nada. —Se rompió. —No —dice Sinapsis—. Está **dormido**. Nadie le avisó que apretaste.

#### Gheco sugiere
Este juego mira la tabla de teclas en cada cuadro, pero **nunca vacía la cola** de eventos. Como lo único que le importa es la tabla, a alguien le pareció que sobraba.

No sobra. SDL actualiza la tabla **cuando se vacía la cola**. Sin `SDL_PollEvent`, la tabla queda como al principio, con todo en 0. Y la X tampoco funciona.

Una llamada suelta no alcanza: hay que llamarla hasta que devuelva 0.

#### Desafío
Vaciá la cola al comienzo de cada cuadro.

#### Pasos
1. Ejecutá: el tablero avisa que el juego no escucha.
2. Cambiá `jmp     .sin_eventos` por `call    SDL_PollEvent`.
3. Ejecutá.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit
extrn SDL_GetKeyboardState

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
SC_ABAJO = 81
TOPE_Y   = ALTO - 16

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

.bucle:
.eventos:
        lea     rdi, [evento]
        jmp     .sin_eventos            ; ("para que, si miro la tabla...")
        test    eax, eax
        jz      .sin_eventos
        cmp     dword [evento], SDL_QUIT
        je      .terminar
        jmp     .eventos
.sin_eventos:
        xor     edi, edi
        call    SDL_GetKeyboardState
        cmp     byte [rax + SC_ABAJO], 0
        je      .quieta
        add     dword [nova + 4], 4
        cmp     dword [nova + 4], TOPE_Y
        jle     .quieta
        mov     dword [nova + 4], TOPE_Y
.quieta:
        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12                ; Nova
        mov     esi, 240
        mov     edx, 220
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [nova]
        call    SDL_RenderFillRect
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        jmp     .bucle

.terminar:
        lea     rdi, [formato]
        mov     esi, [nova + 4]
        xor     eax, eax
        call    printf
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
nova        dd 152, 20, 16, 16          ; x, y, ancho, alto
evento      rb 64
t_ventana   db 'El teclado dormido', 0
formato     db 'Nova bajo hasta y = %d', 10, 0

section '.note.GNU-stack'
```

#### Entrada
```
mantener abajo 2500
cerrar
```

#### Salida esperada
```
Nova bajo hasta y = 224
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit
extrn SDL_GetKeyboardState

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
SC_ABAJO = 81
TOPE_Y   = ALTO - 16

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

.bucle:
.eventos:
        lea     rdi, [evento]
        call    SDL_PollEvent           ; sin esto, el teclado no se entera
        test    eax, eax
        jz      .sin_eventos
        cmp     dword [evento], SDL_QUIT
        je      .terminar
        jmp     .eventos
.sin_eventos:
        xor     edi, edi
        call    SDL_GetKeyboardState
        cmp     byte [rax + SC_ABAJO], 0
        je      .quieta
        add     dword [nova + 4], 4
        cmp     dword [nova + 4], TOPE_Y
        jle     .quieta
        mov     dword [nova + 4], TOPE_Y
.quieta:
        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12                ; Nova
        mov     esi, 240
        mov     edx, 220
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [nova]
        call    SDL_RenderFillRect
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        jmp     .bucle

.terminar:
        lea     rdi, [formato]
        mov     esi, [nova + 4]
        xor     eax, eax
        call    printf
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
nova        dd 152, 20, 16, 16          ; x, y, ancho, alto
evento      rb 64
t_ventana   db 'El teclado dormido', 0
formato     db 'Nova bajo hasta y = %d', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Una máquina de la vereda abre un ojo y bosteza. —¿Apretaste algo? —pregunta. —Hace rato. —Perdón. Es que nadie me **preguntaba**.

#### Imagen
- Una máquina de juego con cara de sueño y una burbuja de siesta, llena de flechas de luz acumuladas encima; Supernova le golpea suavemente el costado y Sinapsis flota señalando la fila de eventos.

### Micro-misión R04-N08-P6 · Un salto por toque

```meta
lugar: La terraza de la avenida
personajes: Supernova, Kira
criatura: troll
carta: byte [evento + 13] | en SDL_KEYDOWN: 0 = recién apretada; 1 = se está repitiendo
recompensa: xp 35, oro 35
```

#### Escena
Hay que cruzar a la terraza de enfrente. Nova aprieta la barra, **la deja apretada**, y salta una docena de veces en el lugar. —¡Era uno solo! —grita Kira.

#### Gheco sugiere
Para saltar, disparar o pausar sí se usa el **evento**: interesa el momento en que la tocaron.

Pero al dejarla apretada, el sistema manda el evento repetido. Para distinguirlos, el evento trae un aviso en el **byte 13**: 0 si la acaban de apretar, 1 si es una repetición.

Las repeticiones se ignoran: se salta a buscar el evento que sigue.

#### Desafío
Contá solo los toques nuevos.

#### Pasos
1. Ejecutá: una sola tecla apretada cuenta muchos saltos.
2. Cambiá `; FALTA: ¿es una repeticion?` por estas dos líneas:
   `cmp     byte [evento + 13], 0` y `jne     .eventos`.
3. Ejecutá: 2 saltos, uno por cada vez que se apretó.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
SDL_KEYDOWN = 300h
SC_ESPACIO  = 44

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax
        xor     r13d, r13d              ; R13 = los saltos

.bucle:
.eventos:
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos
        cmp     dword [evento], SDL_QUIT
        je      .terminar
        cmp     dword [evento], SDL_KEYDOWN
        jne     .eventos
        cmp     dword [evento + 16], SC_ESPACIO
        jne     .eventos
        ; FALTA: ¿es una repeticion?
        inc     r13d
        jmp     .eventos
.sin_eventos:
        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        jmp     .bucle

.terminar:
        lea     rdi, [formato]
        mov     esi, r13d
        xor     eax, eax
        call    printf
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
evento      rb 64
t_ventana   db 'La barra espaciadora', 0
formato     db 'Saltos: %d', 10, 0

section '.note.GNU-stack'
```

#### Entrada
```
mantener espacio 900
mantener espacio 700
cerrar
```

#### Salida esperada
```
Saltos: 2
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
SDL_KEYDOWN = 300h
SC_ESPACIO  = 44

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax
        xor     r13d, r13d              ; R13 = los saltos

.bucle:
.eventos:
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos
        cmp     dword [evento], SDL_QUIT
        je      .terminar
        cmp     dword [evento], SDL_KEYDOWN
        jne     .eventos
        cmp     dword [evento + 16], SC_ESPACIO
        jne     .eventos
        cmp     byte [evento + 13], 0   ; 1 = es una repeticion
        jne     .eventos
        inc     r13d
        jmp     .eventos
.sin_eventos:
        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        jmp     .bucle

.terminar:
        lea     rdi, [formato]
        mov     esi, r13d
        xor     eax, eax
        call    printf
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
evento      rb 64
t_ventana   db 'La barra espaciadora', 0
formato     db 'Saltos: %d', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Un salto a la terraza. Otro al techo de la montaña rusa. Desde ahí se ve la ciudad entera, y se ve **quién** la tapa.

Está hecho de polvo que brilla, rosa y azul, como la nube que queda cuando explota una estrella. Adentro laten brasas blancas. Y en el pecho le faltan tres.

#### Imagen
- Supernova en pleno salto entre dos terrazas de neón, con el arco del salto dibujado en luz; del otro lado, un dragón inmenso hecho de nebulosa rosa y azul, con brasas blancas adentro, rodea la montaña rusa; en su pecho hay tres huecos oscuros.

### Micro-misión R04-N08-P7 · El puntaje, arriba

```meta
lugar: El techo de la montaña rusa
personajes: Supernova, Kira, Gheco
carta: SDL_SetWindowTitle | cambia el título de la ventana mientras el juego corre
recompensa: xp 30, oro 30
```

#### Escena
—¿Dónde anoto los puntos? —pregunta Nova. —Con SDL sola no se puede escribir letras en el dibujo —dice Kira—. Pero hay un renglón que **sí** tiene letras. Mirá más arriba.

#### Gheco sugiere
Para dibujar texto hace falta otra biblioteca, SDL_ttf. Hay un atajo: el **título** de la ventana.

1. Con `sprintf` se arma el texto en un espacio de la memoria: `Puntos: 3`.
2. **`SDL_SetWindowTitle`** lo pone. Recibe la ventana y la dirección del texto.

Al final, el programa le pregunta a SDL qué título quedó, con `SDL_GetWindowTitle`, y lo muestra en la consola.

#### Desafío
Poné el puntaje en el título.

#### Pasos
1. Ejecutá: el título no cambia.
2. Cambiá `; FALTA: ponerlo de titulo` por estas tres líneas:
   `mov     rdi, rbx`, `lea     rsi, [texto]` y `call    SDL_SetWindowTitle`.
3. Ejecutá.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn sprintf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit
extrn SDL_SetWindowTitle
extrn SDL_GetWindowTitle

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax
        xor     r13d, r13d              ; R13 = los puntos

.puntos:
        inc     r13d
        lea     rdi, [texto]            ; armar "Puntos: n"
        lea     rsi, [f_puntos]
        mov     edx, r13d
        xor     eax, eax
        call    sprintf
        ; FALTA: ponerlo de titulo

        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12
        call    SDL_RenderPresent
        mov     edi, 400
        call    SDL_Delay
        cmp     r13d, 5
        jb      .puntos

        mov     rdi, rbx                ; ¿que titulo quedo?
        call    SDL_GetWindowTitle
        lea     rdi, [formato]
        mov     rsi, rax
        xor     eax, eax
        call    printf
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
texto       rb 64
f_puntos    db 'Puntos: %d', 0
t_ventana   db 'Mi juego', 0
formato     db 'La ventana se llama "%s"', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
La ventana se llama "Puntos: 5"
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn sprintf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit
extrn SDL_SetWindowTitle
extrn SDL_GetWindowTitle

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax
        xor     r13d, r13d              ; R13 = los puntos

.puntos:
        inc     r13d
        lea     rdi, [texto]            ; armar "Puntos: n"
        lea     rsi, [f_puntos]
        mov     edx, r13d
        xor     eax, eax
        call    sprintf
        mov     rdi, rbx                ; la ventana
        lea     rsi, [texto]
        call    SDL_SetWindowTitle

        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12
        call    SDL_RenderPresent
        mov     edi, 400
        call    SDL_Delay
        cmp     r13d, 5
        jb      .puntos

        mov     rdi, rbx                ; ¿que titulo quedo?
        call    SDL_GetWindowTitle
        lea     rdi, [formato]
        mov     rsi, rax
        xor     eax, eax
        call    printf
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
texto       rb 64
f_puntos    db 'Puntos: %d', 0
t_ventana   db 'Mi juego', 0
formato     db 'La ventana se llama "%s"', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
En el cartel más alto de la ciudad se encienden las letras: **PUNTOS: 5**. Gheco pide que diga 500.

#### Imagen
- Un cartel de neón enorme arriba de la montaña rusa que marca los puntos; Supernova conecta cables de luz al cartel, Gheco intenta agregar ceros con un pincel y Kira lo sostiene de la cola.

### Micro-misión R04-N08-P8 · Las mismas flechas en Windows

```meta
lugar: El techo de la montaña rusa
personajes: Supernova, Kira
criatura: troll
carta: guardar RAX | la dirección de la tabla vuelve en RAX, y la próxima llamada lo pisa
recompensa: xp 35, oro 35
```

#### Escena
—La mitad de los que van a jugar entra por la otra puerta —dice Kira—. ¿También anda ahí? Nova prueba. Anda **una** flecha de las dos.

#### Gheco sugiere
En Windows, todo igual: `invoke  SDL_GetKeyboardState, 0`, y la tabla en `RAX`.

Pero acá, entre una flecha y la otra, hay un `printf`. Esa llamada **pisa `RAX`** con su propia respuesta, y la segunda comparación mira en cualquier parte de la memoria.

La tabla está siempre en el mismo lugar. Alcanza con guardar su dirección en un registro que se conserve, como `RDI`, y usar ese.

#### Desafío
Guardá la dirección de la tabla y usala en las dos flechas.

#### Pasos
1. Ejecutá: al mirar la segunda flecha, el programa se cae.
2. Cambiá `; FALTA: guardar la tabla` por `mov     rdi, rax`.
3. Cambiá los dos `[rax + …]` por `[rdi + …]`.
4. Ejecutá.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
SC_DERECHA = 79
SC_ABAJO   = 81
LADO = 16

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  SDL_SetMainReady
        invoke  SDL_Init, SDL_INIT_VIDEO
        invoke  SDL_CreateWindow, t_ventana, CENTRADA, CENTRADA, ANCHO, ALTO, 0
        mov     rbx, rax                ; RBX = la ventana
        invoke  SDL_CreateRenderer, rbx, -1, 0
        mov     rsi, rax                ; RSI = el renderer

.bucle:
.eventos:
        invoke  SDL_PollEvent, evento
        test    eax, eax
        jz      .sin_eventos
        cmp     dword [evento], SDL_QUIT
        je      .terminar
        jmp     .eventos
.sin_eventos:
        invoke  SDL_GetKeyboardState, 0
        ; FALTA: guardar la tabla
        cmp     byte [rax + SC_DERECHA], 0
        je      .no_der
        cmp     dword [nova], ANCHO - LADO
        jge     .no_der
        add     dword [nova], 4
        cmp     dword [nova], ANCHO - LADO
        jne     .no_der
        invoke  printf, t_pared         ; esto cambia RAX
.no_der:
        cmp     byte [rax + SC_ABAJO], 0
        je      .no_aba
        cmp     dword [nova + 4], ALTO - LADO
        jge     .no_aba
        add     dword [nova + 4], 4
.no_aba:
        invoke  SDL_SetRenderDrawColor, rsi, 20, 20, 40, 255
        invoke  SDL_RenderClear, rsi
        invoke  SDL_SetRenderDrawColor, rsi, 240, 220, 40, 255
        invoke  SDL_RenderFillRect, rsi, nova
        invoke  SDL_RenderPresent, rsi
        invoke  SDL_Delay, 16
        jmp     .bucle

.terminar:
        mov     eax, [nova]
        mov     r8d, [nova + 4]
        invoke  printf, formato, rax, r8
        invoke  SDL_Quit
        invoke  exit, 0
        endf

section '.data' data readable writeable
nova        dd 152, 112, LADO, LADO     ; x, y, ancho, alto
evento      rb 64
t_ventana   db 'Las flechas en Windows', 0
t_pared     db 'Toco la pared derecha.', 10, 0
formato     db 'Nova quedo en (%d, %d)', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL', sdl2, 'SDL2.DLL'
import  msvcrt, printf, 'printf', exit, 'exit'
import  sdl2, SDL_SetMainReady, 'SDL_SetMainReady', SDL_Init, 'SDL_Init', \
        SDL_CreateWindow, 'SDL_CreateWindow', SDL_CreateRenderer, 'SDL_CreateRenderer', \
        SDL_SetRenderDrawColor, 'SDL_SetRenderDrawColor', SDL_RenderClear, 'SDL_RenderClear', \
        SDL_RenderFillRect, 'SDL_RenderFillRect', SDL_RenderPresent, 'SDL_RenderPresent', \
        SDL_PollEvent, 'SDL_PollEvent', SDL_Delay, 'SDL_Delay', \
        SDL_Quit, 'SDL_Quit', SDL_GetKeyboardState, 'SDL_GetKeyboardState'
```

#### Entrada
```
mantener derecha+abajo 2500
cerrar
```

#### Salida esperada
```
Toco la pared derecha.
Nova quedo en (304, 224)
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
SC_DERECHA = 79
SC_ABAJO   = 81
LADO = 16

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  SDL_SetMainReady
        invoke  SDL_Init, SDL_INIT_VIDEO
        invoke  SDL_CreateWindow, t_ventana, CENTRADA, CENTRADA, ANCHO, ALTO, 0
        mov     rbx, rax                ; RBX = la ventana
        invoke  SDL_CreateRenderer, rbx, -1, 0
        mov     rsi, rax                ; RSI = el renderer

.bucle:
.eventos:
        invoke  SDL_PollEvent, evento
        test    eax, eax
        jz      .sin_eventos
        cmp     dword [evento], SDL_QUIT
        je      .terminar
        jmp     .eventos
.sin_eventos:
        invoke  SDL_GetKeyboardState, 0
        mov     rdi, rax                ; RDI = la tabla de teclas
        cmp     byte [rdi + SC_DERECHA], 0
        je      .no_der
        cmp     dword [nova], ANCHO - LADO
        jge     .no_der
        add     dword [nova], 4
        cmp     dword [nova], ANCHO - LADO
        jne     .no_der
        invoke  printf, t_pared         ; esto cambia RAX
.no_der:
        cmp     byte [rdi + SC_ABAJO], 0
        je      .no_aba
        cmp     dword [nova + 4], ALTO - LADO
        jge     .no_aba
        add     dword [nova + 4], 4
.no_aba:
        invoke  SDL_SetRenderDrawColor, rsi, 20, 20, 40, 255
        invoke  SDL_RenderClear, rsi
        invoke  SDL_SetRenderDrawColor, rsi, 240, 220, 40, 255
        invoke  SDL_RenderFillRect, rsi, nova
        invoke  SDL_RenderPresent, rsi
        invoke  SDL_Delay, 16
        jmp     .bucle

.terminar:
        mov     eax, [nova]
        mov     r8d, [nova + 4]
        invoke  printf, formato, rax, r8
        invoke  SDL_Quit
        invoke  exit, 0
        endf

section '.data' data readable writeable
nova        dd 152, 112, LADO, LADO     ; x, y, ancho, alto
evento      rb 64
t_ventana   db 'Las flechas en Windows', 0
t_pared     db 'Toco la pared derecha.', 10, 0
formato     db 'Nova quedo en (%d, %d)', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL', sdl2, 'SDL2.DLL'
import  msvcrt, printf, 'printf', exit, 'exit'
import  sdl2, SDL_SetMainReady, 'SDL_SetMainReady', SDL_Init, 'SDL_Init', \
        SDL_CreateWindow, 'SDL_CreateWindow', SDL_CreateRenderer, 'SDL_CreateRenderer', \
        SDL_SetRenderDrawColor, 'SDL_SetRenderDrawColor', SDL_RenderClear, 'SDL_RenderClear', \
        SDL_RenderFillRect, 'SDL_RenderFillRect', SDL_RenderPresent, 'SDL_RenderPresent', \
        SDL_PollEvent, 'SDL_PollEvent', SDL_Delay, 'SDL_Delay', \
        SDL_Quit, 'SDL_Quit', SDL_GetKeyboardState, 'SDL_GetKeyboardState'
```

#### Al superarla
Las dos puertas de la ciudad quedan abiertas. Y las dos tiemblan.

Desde el cielo baja una voz grave y suave, como un trueno que pide permiso: —*¿Quién encendió la plaza?*

Kira le alcanza el mando a Nova. —Te lo presento. El **Dragón Supernova**.

#### Imagen
- Supernova y Kira en lo alto de la montaña rusa, con la ciudad de neón a sus pies; frente a ellas, la cabeza gigantesca de un dragón de nebulosa rosa y azul las mira de cerca con un solo ojo abierto.

## R04-N09 · Jefe: el Dragón Supernova · Junta las gemas

```meta
tipo: jefe
criatura: dragon
padre: R04-N08
precio: 0
insignia: Sello del Dragón Supernova
insignia_descripcion: Le devolviste las tres estrellas al Dragón Supernova con un juego entero escrito en ensamblador: ventana, teclado, choques, puntaje y récord.
temas: juegos.colisiones, juegos.estados, juegos.guardado
usa: juegos.bucle, juegos.entrada, graf.sdl, maq.punto-flotante, col.arrays, arch.texto
```

### Crónica

De cerca no se lo puede ver entero. Es una pata, un ala, un pedazo de cola que da la vuelta a la ciudad. Todo hecho de polvo luminoso, rosa y azul, que se mueve despacito, como humo.

—No quiero pelear —dice Nova.

—*Yo tampoco* —contesta el Dragón—. *Hace mucho fui una estrella. Exploté. Desde entonces me junto, de a pedacitos. Me faltan tres. Cayeron acá.*

Se señala el pecho. Hay tres huecos oscuros.

—Las vi —dice Kira—. Están en la plaza, brillando. Pero nadie las puede agarrar con la mano. Solo **jugando**.

—*Soy enorme* —dice el Dragón, casi con vergüenza—. *No sé por dónde se empieza.*

Nova mira el mando. —Yo sí. Por un pedacito.

### Objetivos

Escribir un juego completo, «Junta las gemas»: una tabla de gemas, el choque entre Nova y cada una, el orden del dibujo, un enemigo, ganar, perder y guardar el récord. En Linux y en Windows.

### Antes de empezar

- Todo SDL2: el bucle, los eventos, el teclado y el título.
- La distancia al cuadrado con `comiss`, del nodo de la gema que cae.
- Guardar y abrir un archivo con las funciones de C, como hizo el Panel de Nova.

### Explicación

#### Un dragón se vence por partes
El juego entero son unas 200 líneas. Juntas asustan. Separadas, ya las hiciste casi todas:
```
eventos      ¿tocaron la X?                          (el bucle)
mover        las cuatro flechas y los límites        (el teclado)
chocar       ¿Nova toca alguna gema?                 (la gema que cae)
dibujar      el fondo, las gemas, Nova               (el bucle)
esperar      16 milisegundos                         (el bucle)
¿terminó?    ¿las juntó todas?                       lo nuevo
```

#### Una gema en la memoria
Cada gema es una fila de tres números: `x`, `y` y **`viva`**, que vale 1 si está en el juego y 0 si ya la juntaron.
```asm
;                x,   y, viva
gemas       dd 260,  40, 1
            dd 150, 180, 1
            dd  40, 150, 1
```
Cada fila ocupa 3 × 4 = **12 bytes**. La gema número `n` empieza en `gemas + n × 12`. «Borrar» una gema es poner su `viva` en 0: la fila sigue ahí, pero nadie la dibuja ni la toca.

#### El choque
Nova es un cuadrado de 16 y la gema, de 12. Se tocan si sus **centros** están a menos de 8 + 6 = 14 puntos. Como ya sabés, no hace falta la raíz: se compara la distancia **al cuadrado** con 14 × 14 = 196.

#### El orden del dibujo
Lo que se dibuja último queda **encima**. Primero el fondo, después las gemas, después Nova. Es el **algoritmo del pintor**: los que pintan cuadros empiezan por el cielo.

#### Los estados
Un juego siempre está en algún **estado**: jugando, ganaste, perdiste. Cada cuadro termina preguntando si hay que pasar a otro.

### Código de ejemplo

```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn sprintf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit
extrn SDL_GetKeyboardState
extrn SDL_SetWindowTitle

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
JUG   = 16                              ; el lado de Nova
GEMA  = 12                              ; el lado de una gema
PASO  = 4
GEMAS = 3

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar               ; tocaron la X
        jmp     .eventos
.sin_eventos:
        call    mover
        call    chocar
        call    dibujar
        mov     edi, 16
        call    SDL_Delay
        cmp     dword [juntadas], GEMAS
        jb      .bucle
        lea     rdi, [t_ganaste]
        xor     eax, eax
        call    printf
.terminar:
        lea     rdi, [f_final]
        mov     esi, [juntadas]
        xor     eax, eax
        call    printf
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

; mover: las cuatro flechas y los bordes
mover:
        sub     rsp, 8
        xor     edi, edi
        call    SDL_GetKeyboardState
        cmp     byte [rax + 79], 0      ; derecha
        je      .no_der
        add     dword [nova], PASO
.no_der:
        cmp     byte [rax + 80], 0      ; izquierda
        je      .no_izq
        sub     dword [nova], PASO
.no_izq:
        cmp     byte [rax + 81], 0      ; abajo
        je      .no_aba
        add     dword [nova + 4], PASO
.no_aba:
        cmp     byte [rax + 82], 0      ; arriba
        je      .no_arr
        sub     dword [nova + 4], PASO
.no_arr:
        lea     rdi, [nova]
        mov     esi, ANCHO - JUG
        call    limitar
        lea     rdi, [nova + 4]
        mov     esi, ALTO - JUG
        call    limitar
        add     rsp, 8
        ret

limitar:                                ; deja [RDI] entre 0 y ESI
        mov     eax, [rdi]
        xor     ecx, ecx
        test    eax, eax
        cmovs   eax, ecx                ; menos de 0: queda en 0
        cmp     eax, esi
        cmovg   eax, esi                ; se paso: queda en el tope
        mov     [rdi], eax
        ret

; chocar: junta cada gema viva que Nova este tocando
chocar:
        push    r13                     ; un push: alineada
        lea     r13, [gemas]            ; R13 = la gema que toca
.gema:
        cmp     dword [r13 + 8], 0      ; ¿esta viva?
        je      .otra
        mov     eax, [nova]             ; dx = centro de Nova - centro de la gema
        sub     eax, [r13]
        add     eax, (JUG - GEMA) / 2
        cvtsi2ss xmm0, eax
        mulss   xmm0, xmm0
        mov     eax, [nova + 4]         ; dy, igual
        sub     eax, [r13 + 4]
        add     eax, (JUG - GEMA) / 2
        cvtsi2ss xmm1, eax
        mulss   xmm1, xmm1
        addss   xmm0, xmm1              ; la distancia al cuadrado
        comiss  xmm0, [radio2]
        jae     .otra                   ; lejos
        mov     dword [r13 + 8], 0      ; juntada
        inc     dword [juntadas]
        lea     rdi, [f_junte]
        mov     esi, [juntadas]
        xor     eax, eax
        call    printf
        lea     rdi, [texto]            ; el puntaje, al titulo
        lea     rsi, [f_titulo]
        mov     edx, [juntadas]
        xor     eax, eax
        call    sprintf
        mov     rdi, rbx
        lea     rsi, [texto]
        call    SDL_SetWindowTitle
.otra:
        add     r13, 12
        lea     rax, [gemas + 12 * GEMAS]
        cmp     r13, rax                ; ¿era la ultima?
        jb      .gema
        pop     r13
        ret

; dibujar: el fondo, las gemas vivas y Nova, en ese orden
dibujar:
        push    r13
        mov     rdi, r12                ; el fondo
        mov     esi, 18
        mov     edx, 18
        mov     ecx, 30
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12                ; las gemas
        mov     esi, 60
        mov     edx, 220
        mov     ecx, 120
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        lea     r13, [gemas]
.gema:
        cmp     dword [r13 + 8], 0
        je      .otra
        mov     rax, [r13]              ; x e y, los 8 bytes juntos
        mov     [rect], rax
        mov     rdi, r12
        lea     rsi, [rect]
        call    SDL_RenderFillRect
.otra:
        add     r13, 12
        lea     rax, [gemas + 12 * GEMAS]
        cmp     r13, rax
        jb      .gema
        mov     rdi, r12                ; Nova
        mov     esi, 240
        mov     edx, 220
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [nova]
        call    SDL_RenderFillRect
        mov     rdi, r12
        call    SDL_RenderPresent
        pop     r13
        ret

section '.data' writeable
nova        dd 20, 30, JUG, JUG
;                x,   y, viva
gemas       dd 260,  40, 1
            dd 296, 200, 1
            dd  40, 214, 1
rect        dq 0                        ; x e y: se copian de la gema
            dd GEMA, GEMA               ; ancho y alto: siempre los mismos
juntadas    dd 0
radio2      dd 196.0                    ; 14 x 14
evento      rb 64
texto       rb 64
t_ventana   db 'Junta las gemas - 0', 0
f_titulo    db 'Junta las gemas - %d', 0
f_junte     db 'Una gema! Van %d', 10, 0
t_ganaste   db 'Las juntaste todas!', 10, 0
f_final     db 'Fin del juego: %d gemas', 10, 0

section '.note.GNU-stack'
```

### Entrada de ejemplo

```
mantener derecha 1700
mantener abajo 1100
mantener izquierda 1700
mantener arriba 1100
cerrar
```

### Salida esperada

```
Una gema! Van 1
Una gema! Van 2
Una gema! Van 3
Las juntaste todas!
Fin del juego: 3 gemas
```

### ¿Para qué sirve?

Este mismo juego está en otros cursos: en JavaScript, en C, en Python. Allá, una línea dibuja un rectángulo. Acá viste qué hay debajo de esa línea. Ningún motor de juegos te va a parecer magia.

**Jugalo en el ejemplo:** con las flechas. La Entrada tiene a la persona de mentira que lo juega sola; borrala para jugar vos. Y con **Para la compu** te lo llevás en un `.zip`.

**Para hacerlo tuyo:** más gemas (una fila más y `GEMAS = 4`), otro color, más velocidad, gemas que reaparecen en otro lugar.

### Errores habituales

**Troll: `je` por `jne`.** Con el salto al revés, el juego junta las gemas que ya no están y no toca las vivas. Anda, pero no pasa nada.

**Ogro: dibujar a Nova primero.** Las gemas la tapan al pasar.

**Goblin: el tamaño de la fila.** Tres números de 4 bytes son 12, no 16. Si se agrega una columna, hay que cambiarlo en **todos** los bucles.

**Ogro: pila torcida en una rutina.** Un solo `push` alcanza para alinear. Un `push` **y** un `sub rsp, 8` la tuercen de nuevo.

### Prueba del sello

- ¿Cómo se guarda una gema y cómo se «borra»?
- ¿Por qué se compara con 196 y no con 14?
- ¿En qué orden se dibuja, y por qué?
- ¿Qué parte del juego sería igual en C?

### Referencias

- [`SDL_RenderFillRect`](https://wiki.libsdl.org/SDL2/SDL_RenderFillRect) · dibujar un rectángulo lleno · la documentación de SDL2, en inglés
- [Tutoriales de SDL2 de Lazy Foo](https://lazyfoo.net/tutorials/SDL/index.php) · paso a paso, en C++, en inglés

### Micro-misión R04-N09-P1 · Tres estrellas en la plaza

```meta
lugar: La plaza de Ciudad Arcadia
personajes: Supernova, Kira
criatura: goblin
carta: gemas + n × 12 | cada fila tiene tres números de 4 bytes: x, y, viva
recompensa: xp 30, oro 30
```

#### Escena
Las tres estrellas caídas parpadean entre las máquinas. Nova estira la mano y pasa de largo, como si fueran de humo. —Primero, que **existan** en tu juego —dice Kira.

#### Gheco sugiere
Cada gema es una fila de tres números: `x`, `y` y `viva` (1 = está en el juego). Tres números de 4 bytes: la fila mide **12**.

`R13` apunta a la gema que toca. Para dibujarla hacen falta su `x` y su `y`. Como están juntas, se copian de una sola vez con un registro de 8 bytes.

Después de cada una hay que pasar a la fila siguiente.

#### Desafío
Avanzá de una gema a la otra.

#### Pasos
1. En `add     r13, ___` poné `12`.
2. Ejecutá: tienen que verse tres gemas verdes.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderPresent
extrn SDL_Delay
extrn SDL_Quit
extrn SDL_RenderFillRect

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
GEMA  = 12                              ; el lado de una gema
GEMAS = 3

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

        mov     rdi, r12                ; el fondo
        mov     esi, 18
        mov     edx, 18
        mov     ecx, 30
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12                ; las gemas
        mov     esi, 60
        mov     edx, 220
        mov     ecx, 120
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        lea     r13, [gemas]            ; R13 = la gema que toca
        mov     r14d, GEMAS             ; R14 = cuantas faltan
.gema:
        mov     rax, [r13]              ; x e y, los 8 bytes juntos
        mov     [rect], rax
        mov     rdi, r12
        lea     rsi, [rect]
        call    SDL_RenderFillRect
        add     r13, ___                 ; la fila siguiente
        dec     r14d
        jnz     .gema

        mov     rdi, r12
        call    SDL_RenderPresent
        mov     edi, 1500
        call    SDL_Delay
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
;                x,   y, viva
gemas       dd 260,  40, 1
            dd 150, 180, 1
            dd  40, 150, 1
rect        dq 0                        ; x e y: se copian de la gema
            dd GEMA, GEMA               ; ancho y alto: siempre los mismos
t_ventana   db 'Junta las gemas', 0

section '.note.GNU-stack'
```

#### Estado esperado
```
punto 265 45 = 3CDC78h
punto 155 185 = 3CDC78h
punto 45 155 = 3CDC78h
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderPresent
extrn SDL_Delay
extrn SDL_Quit
extrn SDL_RenderFillRect

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
GEMA  = 12                              ; el lado de una gema
GEMAS = 3

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

        mov     rdi, r12                ; el fondo
        mov     esi, 18
        mov     edx, 18
        mov     ecx, 30
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12                ; las gemas
        mov     esi, 60
        mov     edx, 220
        mov     ecx, 120
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        lea     r13, [gemas]            ; R13 = la gema que toca
        mov     r14d, GEMAS             ; R14 = cuantas faltan
.gema:
        mov     rax, [r13]              ; x e y, los 8 bytes juntos
        mov     [rect], rax
        mov     rdi, r12
        lea     rsi, [rect]
        call    SDL_RenderFillRect
        add     r13, 12                 ; la fila siguiente
        dec     r14d
        jnz     .gema

        mov     rdi, r12
        call    SDL_RenderPresent
        mov     edi, 1500
        call    SDL_Delay
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
;                x,   y, viva
gemas       dd 260,  40, 1
            dd 150, 180, 1
            dd  40, 150, 1
rect        dq 0                        ; x e y: se copian de la gema
            dd GEMA, GEMA               ; ancho y alto: siempre los mismos
t_ventana   db 'Junta las gemas', 0

section '.note.GNU-stack'
```

#### Al superarla
En la pantalla gigante aparecen tres puntos verdes, justo donde están las estrellas de verdad. El Dragón baja la cabeza para mirar. La nariz ocupa media avenida.

#### Imagen
- Tres gemas verdes brillan entre las máquinas de la plaza y, a la vez, en la pantalla gigante; la cabeza inmensa del dragón de nebulosa se asoma entre los edificios; Supernova y Kira, chiquitas, señalan la pantalla.

### Micro-misión R04-N09-P2 · Las que ya no están

```meta
lugar: La plaza de Ciudad Arcadia
personajes: Supernova, Sinapsis
criatura: troll
carta: viva = 0 | la fila sigue en la tabla, pero se la saltea
recompensa: xp 30, oro 30
```

#### Escena
La gema del medio ya no está en la plaza: alguien la movió. En la pantalla sigue brillando. —Tu dibujo miente —dice Sinapsis.

#### Gheco sugiere
Sacar una fila del medio de una tabla es un lío: hay que correr todas las demás. Es más fácil dejarla y marcarla: `viva = 0`.

Entonces, antes de dibujar cada gema, hay que mirar su tercer número, que está en `[r13 + 8]`. Si es 0, se saltea.

El salto es `je` («si es igual a 0, a la otra»). Con `jne` dibujarías solo las que **no** están.

#### Desafío
Dibujá solo las gemas vivas.

#### Pasos
1. Ejecutá: aparecen las tres.
2. Cambiá `; FALTA: ¿esta viva?` por estas dos líneas:
   `cmp     dword [r13 + 8], 0` y `je      .otra`.
3. Ejecutá: tienen que verse dos.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderPresent
extrn SDL_Delay
extrn SDL_Quit
extrn SDL_RenderFillRect

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
GEMA  = 12
GEMAS = 3

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

        mov     rdi, r12                ; el fondo
        mov     esi, 18
        mov     edx, 18
        mov     ecx, 30
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12                ; las gemas
        mov     esi, 60
        mov     edx, 220
        mov     ecx, 120
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        lea     r13, [gemas]            ; R13 = la gema que toca
        mov     r14d, GEMAS             ; R14 = cuantas faltan
.gema:
        ; FALTA: ¿esta viva?
        mov     rax, [r13]
        mov     [rect], rax
        mov     rdi, r12
        lea     rsi, [rect]
        call    SDL_RenderFillRect
.otra:
        add     r13, 12
        dec     r14d
        jnz     .gema

        mov     rdi, r12
        call    SDL_RenderPresent
        mov     edi, 1500
        call    SDL_Delay
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
;                x,   y, viva
gemas       dd 260,  40, 1
            dd 150, 180, 0              ; esta ya no esta
            dd  40, 150, 1
rect        dq 0
            dd GEMA, GEMA
t_ventana   db 'Junta las gemas', 0

section '.note.GNU-stack'
```

#### Estado esperado
```
punto 265 45 = 3CDC78h
punto 155 185 = 12121Eh
punto 45 155 = 3CDC78h
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderPresent
extrn SDL_Delay
extrn SDL_Quit
extrn SDL_RenderFillRect

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
GEMA  = 12
GEMAS = 3

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

        mov     rdi, r12                ; el fondo
        mov     esi, 18
        mov     edx, 18
        mov     ecx, 30
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12                ; las gemas
        mov     esi, 60
        mov     edx, 220
        mov     ecx, 120
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        lea     r13, [gemas]            ; R13 = la gema que toca
        mov     r14d, GEMAS             ; R14 = cuantas faltan
.gema:
        cmp     dword [r13 + 8], 0      ; 0 = ya la juntaron
        je      .otra
        mov     rax, [r13]
        mov     [rect], rax
        mov     rdi, r12
        lea     rsi, [rect]
        call    SDL_RenderFillRect
.otra:
        add     r13, 12
        dec     r14d
        jnz     .gema

        mov     rdi, r12
        call    SDL_RenderPresent
        mov     edi, 1500
        call    SDL_Delay
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
;                x,   y, viva
gemas       dd 260,  40, 1
            dd 150, 180, 0              ; esta ya no esta
            dd  40, 150, 1
rect        dq 0
            dd GEMA, GEMA
t_ventana   db 'Junta las gemas', 0

section '.note.GNU-stack'
```

#### Al superarla
La del medio se apaga en la pantalla. Y en la vereda de enfrente, Gheco la escupe, colorado. —Creí que era un caramelo.

#### Imagen
- Una tabla de luz con tres filas, la del medio atenuada; en la pantalla quedan dos gemas; Gheco, avergonzado, tiene la tercera en la lengua mientras Sinapsis lo ilumina con el ojo.

### Micro-misión R04-N09-P3 · Tocar una estrella

```meta
lugar: La plaza de Ciudad Arcadia
personajes: Supernova, Kira
carta: dx² + dy² < 196 | los centros están a menos de 14 puntos: se tocan
recompensa: xp 40, oro 40
```

#### Escena
Nova corre hasta la primera gema, le pasa por encima y sigue de largo. No hay ruido, no hay puntos. —Para el juego —dice Kira—, dos cosas se tocan solo si **alguien hace la cuenta**.

#### Gheco sugiere
La cuenta ya la hiciste con la gema que caía. Se mide de **centro a centro**: 8 (media Nova) + 6 (media gema) = 14 puntos. Para no sacar la raíz, se compara la distancia al cuadrado con 14 × 14 = 196.

`XMM0` ya tiene `dx² + dy²`. Falta compararlo con `[radio2]`. Con números con coma se usa `comiss`, y el salto para «mayor o igual» es `jae`: si está lejos, se va a `.lejos`.

En la Entrada, la persona de mentira camina hacia la derecha, donde está la gema.

#### Desafío
Compará la distancia con el radio.

#### Pasos
1. Ejecutá: dice que la junta **enseguida**, sin acercarse.
2. Cambiá `; FALTA: ¿esta lejos?` por estas dos líneas:
   `comiss  xmm0, [radio2]` y `jae     .lejos`.
3. Ejecutá: ahora la junta al llegar.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit
extrn SDL_GetKeyboardState

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
JUG  = 16                               ; el lado de Nova
GEMA = 12                               ; el lado de la gema

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar               ; tocaron la X
        jmp     .eventos
.sin_eventos:
        xor     edi, edi
        call    SDL_GetKeyboardState
        cmp     byte [rax + 79], 0      ; la flecha derecha
        je      .quieta
        add     dword [nova], 4
.quieta:
        mov     eax, [nova]             ; dx = centro de Nova - centro de la gema
        sub     eax, [gema]
        add     eax, (JUG - GEMA) / 2
        cvtsi2ss xmm0, eax
        mulss   xmm0, xmm0
        mov     eax, [nova + 4]         ; dy, igual
        sub     eax, [gema + 4]
        add     eax, (JUG - GEMA) / 2
        cvtsi2ss xmm1, eax
        mulss   xmm1, xmm1
        addss   xmm0, xmm1              ; la distancia al cuadrado
        ; FALTA: ¿esta lejos?

        mov     esi, [nova]             ; ¡la toca!
        lea     rdi, [formato]
        xor     eax, eax
        call    printf
        jmp     .terminar
.lejos:
        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12                ; la gema
        mov     esi, 60
        mov     edx, 220
        mov     ecx, 120
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [gema]
        call    SDL_RenderFillRect
        mov     rdi, r12                ; Nova
        mov     esi, 240
        mov     edx, 220
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [nova]
        call    SDL_RenderFillRect
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        jmp     .bucle

.terminar:
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
nova        dd 20, 100, JUG, JUG        ; x, y, ancho, alto
gema        dd 200, 104, GEMA, GEMA
radio2      dd 196.0                    ; 14 x 14
evento      rb 64
t_ventana   db 'Tocar una estrella', 0
formato     db 'La toco cuando estaba en x = %d', 10, 0

section '.note.GNU-stack'
```

#### Entrada
```
mantener derecha 2000
cerrar
```

#### Salida esperada
```
La toco cuando estaba en x = 188
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit
extrn SDL_GetKeyboardState

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
JUG  = 16                               ; el lado de Nova
GEMA = 12                               ; el lado de la gema

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar               ; tocaron la X
        jmp     .eventos
.sin_eventos:
        xor     edi, edi
        call    SDL_GetKeyboardState
        cmp     byte [rax + 79], 0      ; la flecha derecha
        je      .quieta
        add     dword [nova], 4
.quieta:
        mov     eax, [nova]             ; dx = centro de Nova - centro de la gema
        sub     eax, [gema]
        add     eax, (JUG - GEMA) / 2
        cvtsi2ss xmm0, eax
        mulss   xmm0, xmm0
        mov     eax, [nova + 4]         ; dy, igual
        sub     eax, [gema + 4]
        add     eax, (JUG - GEMA) / 2
        cvtsi2ss xmm1, eax
        mulss   xmm1, xmm1
        addss   xmm0, xmm1              ; la distancia al cuadrado
        comiss  xmm0, [radio2]
        jae     .lejos                  ; 196 o mas: no se tocan

        mov     esi, [nova]             ; ¡la toca!
        lea     rdi, [formato]
        xor     eax, eax
        call    printf
        jmp     .terminar
.lejos:
        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12                ; la gema
        mov     esi, 60
        mov     edx, 220
        mov     ecx, 120
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [gema]
        call    SDL_RenderFillRect
        mov     rdi, r12                ; Nova
        mov     esi, 240
        mov     edx, 220
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [nova]
        call    SDL_RenderFillRect
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        jmp     .bucle

.terminar:
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
nova        dd 20, 100, JUG, JUG        ; x, y, ancho, alto
gema        dd 200, 104, GEMA, GEMA
radio2      dd 196.0                    ; 14 x 14
evento      rb 64
t_ventana   db 'Tocar una estrella', 0
formato     db 'La toco cuando estaba en x = %d', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
*Pling.* La estrella salta de la vereda a la palma de Nova. Pesa poquísimo. En el pecho del Dragón se enciende el primer hueco, y su respiración se vuelve más tranquila.

#### Imagen
- La mano de Supernova a punto de tocar una gema verde, con dos círculos de luz tenue alrededor de sus centros y una línea entre ellos; en el fondo, un hueco del pecho del dragón se enciende.

### Micro-misión R04-N09-P4 · Lo último queda arriba

```meta
lugar: La plaza de Ciudad Arcadia
personajes: Supernova, Gheco
criatura: ogre
carta: el algoritmo del pintor | se dibuja de atrás para adelante: el fondo, las cosas, el personaje
recompensa: xp 25, oro 25
```

#### Escena
Nova pasa delante de la gema más grande y desaparece. —Pasaste por **atrás** —dice Gheco. —¡Pasé por adelante! —Decile eso al dibujo.

#### Gheco sugiere
En una hoja no hay «adelante» ni «atrás»: lo que se dibuja **último** tapa a lo de antes.

Los que pintan cuadros empiezan por el cielo, siguen con las montañas y dejan a las personas para el final. Se llama **algoritmo del pintor**.

Acá Nova se dibuja antes que la gema. Hay dos bloques iguales: elegir el color, `lea` y `SDL_RenderFillRect`. Alcanza con cambiar qué dibuja cada uno, y su color.

#### Desafío
Dibujá la gema primero y a Nova después.

#### Pasos
1. Ejecutá: la gema tapa a Nova.
2. En el primer bloque, poné `mov     r15, gema_datos`. En el segundo, `mov     r15, nova_datos`.
3. Ejecutá: Nova tiene que verse entera.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderPresent
extrn SDL_Delay
extrn SDL_Quit
extrn SDL_RenderFillRect

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

        mov     rdi, r12                ; el fondo
        mov     esi, 18
        mov     edx, 18
        mov     ecx, 30
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear

        mov     r15, nova_datos         ; el primero queda abajo
        call    pintar
        mov     r15, gema_datos         ; el ultimo queda arriba
        call    pintar

        mov     rdi, r12
        call    SDL_RenderPresent
        mov     edi, 1500
        call    SDL_Delay
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

; pintar: R15 = x, y, ancho, alto, rojo, verde, azul
pintar:
        sub     rsp, 8
        mov     rdi, r12
        mov     esi, [r15 + 16]
        mov     edx, [r15 + 20]
        mov     ecx, [r15 + 24]
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        mov     rsi, r15
        call    SDL_RenderFillRect
        add     rsp, 8
        ret

section '.data' writeable
nova_datos  dd 152, 112, 16, 16,  240, 220,  40
gema_datos  dd 130,  90, 60, 60,   60, 220, 120
t_ventana   db 'Delante o detras', 0

section '.note.GNU-stack'
```

#### Estado esperado
```
punto 160 120 = F0DC28h
punto 140 100 = 3CDC78h
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderPresent
extrn SDL_Delay
extrn SDL_Quit
extrn SDL_RenderFillRect

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

        mov     rdi, r12                ; el fondo
        mov     esi, 18
        mov     edx, 18
        mov     ecx, 30
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear

        mov     r15, gema_datos         ; el primero queda abajo
        call    pintar
        mov     r15, nova_datos         ; el ultimo queda arriba
        call    pintar

        mov     rdi, r12
        call    SDL_RenderPresent
        mov     edi, 1500
        call    SDL_Delay
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

; pintar: R15 = x, y, ancho, alto, rojo, verde, azul
pintar:
        sub     rsp, 8
        mov     rdi, r12
        mov     esi, [r15 + 16]
        mov     edx, [r15 + 20]
        mov     ecx, [r15 + 24]
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        mov     rsi, r15
        call    SDL_RenderFillRect
        add     rsp, 8
        ret

section '.data' writeable
nova_datos  dd 152, 112, 16, 16,  240, 220,  40
gema_datos  dd 130,  90, 60, 60,   60, 220, 120
t_ventana   db 'Delante o detras', 0

section '.note.GNU-stack'
```

#### Al superarla
Nova sale de atrás de la gema con las manos en la cintura. —**Adelante** —dice. Gheco aplaude con la cola.

#### Imagen
- Una pantalla partida en capas, como vidrios separados: el cielo atrás, la gema en el medio y Supernova adelante; Gheco, con boina y pincel, ordena los vidrios.

### Micro-misión R04-N09-P5 · Las tres

```meta
lugar: La plaza de Ciudad Arcadia
personajes: Supernova, Kira
criatura: dragon
carta: el estado del juego | jugando mientras juntadas < GEMAS; después, ganaste
recompensa: xp 40, oro 40
```

#### Escena
Nova junta la primera, la segunda, la tercera. La plaza queda vacía y el juego sigue, como si nada. —¿Y ahora? —pregunta. —Ahora hay que saber **terminar** —dice Kira—. Es lo más difícil de un juego.

#### Gheco sugiere
Un juego siempre está en un **estado**: jugando, ganaste, perdiste. Al final de cada cuadro hay que preguntar si se cambia.

Aquí la cuenta está en `[juntadas]`. Mientras sea **menor** que `GEMAS`, se vuelve al bucle. Si no, sigue de largo hacia «ganaste».

Para «menor», sin signo, el salto es `jb`.

#### Desafío
Terminá el juego cuando estén las tres.

#### Pasos
1. Ejecutá: junta las tres y no pasa nada más, hasta que tocan la X.
2. Cambiá `jmp     .bucle                  ; FALTA: ¿estan todas?` por estas dos líneas:
   `cmp     dword [juntadas], GEMAS` y `jb      .bucle`.
3. Ejecutá.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit
extrn SDL_GetKeyboardState

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
JUG   = 16
GEMA  = 12
GEMAS = 3

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar               ; tocaron la X
        jmp     .eventos
.sin_eventos:
        xor     edi, edi
        call    SDL_GetKeyboardState
        cmp     byte [rax + 79], 0      ; la flecha derecha
        je      .quieta
        cmp     dword [nova], ANCHO - JUG
        jge     .quieta
        add     dword [nova], 4
.quieta:
        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        lea     r13, [gemas]            ; -- chocar y dibujar cada gema --
        mov     r14d, GEMAS
.gema:
        cmp     dword [r13 + 8], 0
        je      .otra
        mov     eax, [nova]             ; todas estan a la misma altura: alcanza con dx
        sub     eax, [r13]
        add     eax, (JUG - GEMA) / 2
        cvtsi2ss xmm0, eax
        mulss   xmm0, xmm0
        comiss  xmm0, [radio2]
        jae     .lejos
        mov     dword [r13 + 8], 0      ; juntada
        inc     dword [juntadas]
        lea     rdi, [f_junte]
        mov     esi, [juntadas]
        xor     eax, eax
        call    printf
        jmp     .otra
.lejos:
        mov     rdi, r12
        mov     esi, 60
        mov     edx, 220
        mov     ecx, 120
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rax, [r13]
        mov     [rect], rax
        mov     rdi, r12
        lea     rsi, [rect]
        call    SDL_RenderFillRect
.otra:
        add     r13, 12
        dec     r14d
        jnz     .gema

        mov     rdi, r12                ; Nova, al final
        mov     esi, 240
        mov     edx, 220
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [nova]
        call    SDL_RenderFillRect
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        jmp     .bucle                  ; FALTA: ¿estan todas?

        lea     rdi, [t_ganaste]
        xor     eax, eax
        call    printf
.terminar:
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
nova        dd 20, 100, JUG, JUG
;                x,   y, viva
gemas       dd  90, 102, 1
            dd 170, 102, 1
            dd 250, 102, 1
rect        dq 0
            dd GEMA, GEMA
juntadas    dd 0
radio2      dd 196.0
evento      rb 64
t_ventana   db 'Junta las gemas', 0
f_junte     db 'Una gema! Van %d', 10, 0
t_ganaste   db 'Las tres! Ganaste.', 10, 0

section '.note.GNU-stack'
```

#### Entrada
```
mantener derecha 2500
cerrar
```

#### Salida esperada
```
Una gema! Van 1
Una gema! Van 2
Una gema! Van 3
Las tres! Ganaste.
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit
extrn SDL_GetKeyboardState

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
JUG   = 16
GEMA  = 12
GEMAS = 3

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar               ; tocaron la X
        jmp     .eventos
.sin_eventos:
        xor     edi, edi
        call    SDL_GetKeyboardState
        cmp     byte [rax + 79], 0      ; la flecha derecha
        je      .quieta
        cmp     dword [nova], ANCHO - JUG
        jge     .quieta
        add     dword [nova], 4
.quieta:
        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        lea     r13, [gemas]            ; -- chocar y dibujar cada gema --
        mov     r14d, GEMAS
.gema:
        cmp     dword [r13 + 8], 0
        je      .otra
        mov     eax, [nova]             ; todas estan a la misma altura: alcanza con dx
        sub     eax, [r13]
        add     eax, (JUG - GEMA) / 2
        cvtsi2ss xmm0, eax
        mulss   xmm0, xmm0
        comiss  xmm0, [radio2]
        jae     .lejos
        mov     dword [r13 + 8], 0      ; juntada
        inc     dword [juntadas]
        lea     rdi, [f_junte]
        mov     esi, [juntadas]
        xor     eax, eax
        call    printf
        jmp     .otra
.lejos:
        mov     rdi, r12
        mov     esi, 60
        mov     edx, 220
        mov     ecx, 120
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rax, [r13]
        mov     [rect], rax
        mov     rdi, r12
        lea     rsi, [rect]
        call    SDL_RenderFillRect
.otra:
        add     r13, 12
        dec     r14d
        jnz     .gema

        mov     rdi, r12                ; Nova, al final
        mov     esi, 240
        mov     edx, 220
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [nova]
        call    SDL_RenderFillRect
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        cmp     dword [juntadas], GEMAS
        jb      .bucle                  ; faltan: se sigue jugando

        lea     rdi, [t_ganaste]
        xor     eax, eax
        call    printf
.terminar:
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
nova        dd 20, 100, JUG, JUG
;                x,   y, viva
gemas       dd  90, 102, 1
            dd 170, 102, 1
            dd 250, 102, 1
rect        dq 0
            dd GEMA, GEMA
juntadas    dd 0
radio2      dd 196.0
evento      rb 64
t_ventana   db 'Junta las gemas', 0
f_junte     db 'Una gema! Van %d', 10, 0
t_ganaste   db 'Las tres! Ganaste.', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Tres. Nova las levanta y las suelta, y las estrellas suben solas, despacito, hasta el pecho del Dragón. Se acomodan. El cielo entero se enciende.

#### Imagen
- Tres gemas verdes suben desde las manos de Supernova hacia los huecos del pecho del dragón de nebulosa, que cierra los ojos; toda Ciudad Arcadia se ilumina; Kira levanta su brazal.

### Micro-misión R04-N09-P6 · La chispa roja

```meta
lugar: La plaza iluminada
personajes: Supernova, Kira, Sinapsis
criatura: orc
carta: SDL_HasIntersection | 1 si dos SDL_Rect se pisan; 0 si no
recompensa: xp 40, oro 40
```

#### Escena
De la cola del Dragón se desprende una chispa roja que rebota por la plaza, contentísima. —*Perdón* —dice el Dragón—. *Me río y se me escapan.* —**Perfecto** —dice Kira—. Un juego donde no se puede perder es un paseo.

#### Gheco sugiere
La chispa se mueve sola y rebota, como la ficha del galpón. Si toca a Nova, se termina el juego.

Para dos rectángulos, SDL ya trae la cuenta hecha: **`SDL_HasIntersection`** (*intersection* es «cruce»). Recibe las direcciones de los dos y devuelve 1 si se pisan.

¿Cuándo conviene cada una? Los círculos con radio, para cosas redondas; los rectángulos, para cajas, paredes y plataformas.

En la Entrada, nadie toca nada: Nova se queda quieta en el camino de la chispa.

#### Desafío
Preguntá si la chispa toca a Nova.

#### Pasos
1. En `lea     rdi, [___]` poné `nova`.
2. En `lea     rsi, [___]` poné `chispa`.
3. Ejecutá: la chispa rebota una vez y después la alcanza.

#### Código inicial
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit
extrn SDL_HasIntersection

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
JUG    = 16
CHISPA = 14

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax
        xor     r13d, r13d              ; R13 = los rebotes

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar               ; tocaron la X
        jmp     .eventos
.sin_eventos:
        mov     eax, [chispa]           ; la chispa va y viene
        add     eax, [vx]
        cmp     eax, ANCHO - CHISPA
        jl      .mover
        neg     dword [vx]
        inc     r13d
.mover: mov     [chispa], eax

        lea     rdi, [___]
        lea     rsi, [___]
        call    SDL_HasIntersection     ; ¿se pisan?
        test    eax, eax
        jnz     .perdiste

        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12                ; Nova
        mov     esi, 240
        mov     edx, 220
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [nova]
        call    SDL_RenderFillRect
        mov     rdi, r12                ; la chispa
        mov     esi, 255
        mov     edx, 60
        mov     ecx, 60
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [chispa]
        call    SDL_RenderFillRect
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        jmp     .bucle

.perdiste:
        lea     rdi, [formato]
        mov     esi, r13d
        xor     eax, eax
        call    printf
.terminar:
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
nova        dd 40, 110, JUG, JUG
chispa      dd 100, 112, CHISPA, CHISPA
vx          dd 5
evento      rb 64
t_ventana   db 'La chispa roja', 0
formato     db 'La chispa te alcanzo despues de %d rebote.', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
La chispa te alcanzo despues de 1 rebote.
```

#### Solución
```asm
; enlazar: gcc -no-pie %o -lSDL2 -o %e
format ELF64

public main
extrn printf
extrn SDL_Init
extrn SDL_CreateWindow
extrn SDL_CreateRenderer
extrn SDL_SetRenderDrawColor
extrn SDL_RenderClear
extrn SDL_RenderFillRect
extrn SDL_RenderPresent
extrn SDL_PollEvent
extrn SDL_Delay
extrn SDL_Quit
extrn SDL_HasIntersection

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
JUG    = 16
CHISPA = 14

section '.text' executable
main:
        push    rbx                     ; RBX = la ventana
        push    r12                     ; R12 = el renderer
        push    r13                     ; R13, R14 y R15: libres para vos
        push    r14
        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
        mov     edi, SDL_INIT_VIDEO
        call    SDL_Init
        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
        mov     esi, CENTRADA
        mov     edx, CENTRADA
        mov     ecx, ANCHO
        mov     r8d, ALTO
        xor     r9d, r9d
        call    SDL_CreateWindow
        mov     rbx, rax
        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
        mov     esi, -1
        xor     edx, edx
        call    SDL_CreateRenderer
        mov     r12, rax
        xor     r13d, r13d              ; R13 = los rebotes

.bucle:
.eventos:                               ; -- vaciar la cola de eventos --
        lea     rdi, [evento]
        call    SDL_PollEvent
        test    eax, eax
        jz      .sin_eventos            ; 0 = no queda ninguno
        cmp     dword [evento], SDL_QUIT
        je      .terminar               ; tocaron la X
        jmp     .eventos
.sin_eventos:
        mov     eax, [chispa]           ; la chispa va y viene
        add     eax, [vx]
        cmp     eax, ANCHO - CHISPA
        jl      .mover
        neg     dword [vx]
        inc     r13d
.mover: mov     [chispa], eax

        lea     rdi, [nova]
        lea     rsi, [chispa]
        call    SDL_HasIntersection     ; ¿se pisan?
        test    eax, eax
        jnz     .perdiste

        mov     rdi, r12                ; el fondo
        mov     esi, 20
        mov     edx, 20
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        call    SDL_RenderClear
        mov     rdi, r12                ; Nova
        mov     esi, 240
        mov     edx, 220
        mov     ecx, 40
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [nova]
        call    SDL_RenderFillRect
        mov     rdi, r12                ; la chispa
        mov     esi, 255
        mov     edx, 60
        mov     ecx, 60
        mov     r8d, 255
        call    SDL_SetRenderDrawColor
        mov     rdi, r12
        lea     rsi, [chispa]
        call    SDL_RenderFillRect
        mov     rdi, r12
        call    SDL_RenderPresent       ; mostrar el cuadro
        mov     edi, 16                 ; unos 60 cuadros por segundo
        call    SDL_Delay
        jmp     .bucle

.perdiste:
        lea     rdi, [formato]
        mov     esi, r13d
        xor     eax, eax
        call    printf
.terminar:
        call    SDL_Quit                ; cierra la ventana y devuelve todo
        xor     eax, eax                ; return 0
        pop     r15
        pop     r14
        pop     r13
        pop     r12
        pop     rbx
        ret

section '.data' writeable
nova        dd 40, 110, JUG, JUG
chispa      dd 100, 112, CHISPA, CHISPA
vx          dd 5
evento      rb 64
t_ventana   db 'La chispa roja', 0
formato     db 'La chispa te alcanzo despues de %d rebote.', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
La chispa le pega a Nova en la nariz y explota en papelitos. No duele nada. —¡Otra vez! —pide ella. —Eso —le dice Kira a Sinapsis, en voz baja—. Eso es un juego.

#### Imagen
- Una chispa roja con cara risueña rebota por la plaza y explota en papelitos de colores en la nariz de Supernova; el dragón se ríe y se le escapan otras; Kira y Sinapsis miran.

### Micro-misión R04-N09-P7 · El récord

```meta
lugar: El salón de los récords
personajes: Supernova, Kira
carta: record.txt | el juego lo lee al empezar y lo escribe solo si lo superaron
recompensa: xp 40, oro 40
```

#### Escena
Hay una pared con nombres y números. El primero dice KIRA. Nova busca un lugar vacío. —Escribilo **vos** —dice Kira—. Si no, mañana nadie se acuerda.

#### Gheco sugiere
La memoria del programa se borra al cerrarlo. Para que el **récord** (el mejor puntaje) quede, va en un archivo.

1. Al empezar: **`fopen`** abre el archivo. Recibe el nombre y para qué: `"r"` es leer (*read*) y `"w"`, escribir de cero (*write*). Después, **`fscanf`** saca el número: es `scanf`, pero lee de un archivo, que recibe primero. La primera vez el archivo no existe y `fopen` devuelve 0: el récord es 0.
2. Al terminar: si los puntos son **más** que el récord, `fopen` para escribir y **`fprintf`**, que es `printf` pero a un archivo. **`fclose`** lo cierra; sin eso, el número puede no quedar guardado.

El programa hace tres partidas seguidas, con 2, 5 y 3 puntos, para probarlo. Esta parte no necesita ventana: es la que después se le suma al juego.

Falta la decisión: guardar solo si los puntos superan el récord.

#### Desafío
Guardá únicamente cuando se supera el récord.

#### Pasos
1. Ejecutá: la partida de 3 puntos le gana a la de 5. Mal.
2. Cambiá `; FALTA: ¿lo supero?` por estas dos líneas:
   `cmp     ebx, [record]` y `jle     .no_supera`.
3. Ejecutá: el récord final tiene que ser 5.

#### Código inicial
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn fopen
extrn fscanf
extrn fprintf
extrn fclose

section '.text' executable
main:
        push    rbx
        mov     ebx, 2                  ; tres partidas de prueba
        call    partida
        mov     ebx, 5
        call    partida
        mov     ebx, 3
        call    partida
        call    leer_record
        lea     rdi, [f_final]
        mov     esi, [record]
        xor     eax, eax
        call    printf
        xor     eax, eax                ; return 0
        pop     rbx
        ret

; partida: EBX = los puntos. Guarda el record si los puntos lo superan.
partida:
        sub     rsp, 8
        call    leer_record
        lea     rdi, [f_partida]
        mov     esi, ebx
        mov     edx, [record]
        xor     eax, eax
        call    printf
        ; FALTA: ¿lo supero?
        lea     rdi, [t_archivo]
        lea     rsi, [modo_w]           ; "w": escribir de cero
        call    fopen
        test    rax, rax
        jz      .no_supera
        mov     [archivo], rax
        mov     rdi, rax
        lea     rsi, [f_numero]
        mov     edx, ebx
        xor     eax, eax
        call    fprintf
        mov     rdi, [archivo]
        call    fclose
.no_supera:
        add     rsp, 8
        ret

; leer_record: deja en [record] lo que diga el archivo, o 0 si no existe
leer_record:
        sub     rsp, 8
        mov     dword [record], 0
        lea     rdi, [t_archivo]
        lea     rsi, [modo_r]           ; "r": leer
        call    fopen
        test    rax, rax
        jz      .no_hay                 ; la primera vez no existe
        mov     [archivo], rax
        mov     rdi, rax
        lea     rsi, [f_numero]
        lea     rdx, [record]
        xor     eax, eax
        call    fscanf
        mov     rdi, [archivo]
        call    fclose
.no_hay:
        add     rsp, 8
        ret

section '.data' writeable
archivo     dq 0
record      dd 0
t_archivo   db 'record.txt', 0
modo_r      db 'r', 0
modo_w      db 'w', 0
f_numero    db '%d', 0
f_partida   db 'Hiciste %d. El record era %d.', 10, 0
f_final     db 'El record quedo en %d.', 10, 0

section '.note.GNU-stack'
```

#### Salida esperada
```
Hiciste 2. El record era 0.
Hiciste 5. El record era 2.
Hiciste 3. El record era 5.
El record quedo en 5.
```

#### Solución
```asm
; enlazar: gcc -no-pie
format ELF64

public main
extrn printf
extrn fopen
extrn fscanf
extrn fprintf
extrn fclose

section '.text' executable
main:
        push    rbx
        mov     ebx, 2                  ; tres partidas de prueba
        call    partida
        mov     ebx, 5
        call    partida
        mov     ebx, 3
        call    partida
        call    leer_record
        lea     rdi, [f_final]
        mov     esi, [record]
        xor     eax, eax
        call    printf
        xor     eax, eax                ; return 0
        pop     rbx
        ret

; partida: EBX = los puntos. Guarda el record si los puntos lo superan.
partida:
        sub     rsp, 8
        call    leer_record
        lea     rdi, [f_partida]
        mov     esi, ebx
        mov     edx, [record]
        xor     eax, eax
        call    printf
        cmp     ebx, [record]
        jle     .no_supera              ; igual o menos: no se guarda
        lea     rdi, [t_archivo]
        lea     rsi, [modo_w]           ; "w": escribir de cero
        call    fopen
        test    rax, rax
        jz      .no_supera
        mov     [archivo], rax
        mov     rdi, rax
        lea     rsi, [f_numero]
        mov     edx, ebx
        xor     eax, eax
        call    fprintf
        mov     rdi, [archivo]
        call    fclose
.no_supera:
        add     rsp, 8
        ret

; leer_record: deja en [record] lo que diga el archivo, o 0 si no existe
leer_record:
        sub     rsp, 8
        mov     dword [record], 0
        lea     rdi, [t_archivo]
        lea     rsi, [modo_r]           ; "r": leer
        call    fopen
        test    rax, rax
        jz      .no_hay                 ; la primera vez no existe
        mov     [archivo], rax
        mov     rdi, rax
        lea     rsi, [f_numero]
        lea     rdx, [record]
        xor     eax, eax
        call    fscanf
        mov     rdi, [archivo]
        call    fclose
.no_hay:
        add     rsp, 8
        ret

section '.data' writeable
archivo     dq 0
record      dd 0
t_archivo   db 'record.txt', 0
modo_r      db 'r', 0
modo_w      db 'w', 0
f_numero    db '%d', 0
f_partida   db 'Hiciste %d. El record era %d.', 10, 0
f_final     db 'El record quedo en %d.', 10, 0

section '.note.GNU-stack'
```

#### Al superarla
Abajo de KIRA queda escrito NOVA, con letra prolija. Nova mira los dos números. —El tuyo es más alto. —Practiqué un poco más —dice Kira—. Mañana venís y me ganás.

#### Imagen
- Una pared de récords con nombres y números de neón; Supernova escribe el suyo debajo del de Kira con un dedo de luz; Kira la mira apoyada en el marco, con una media sonrisa.

### Micro-misión R04-N09-P8 · El juego entero

```meta
lugar: La plaza iluminada
personajes: Supernova, Kira, Gheco
criatura: dragon
carta: el juego completo | en Windows: eventos, mover, chocar, dibujar, esperar, ¿terminó?
recompensa: xp 60, oro 60
item: Gema de Dos Puntos
```

#### Escena
—*Quiero jugar* —dice el Dragón. Todos lo miran. —*Pero mis garras no entran en el mando.*

Kira y Nova se miran. Conectan el mando a la montaña rusa.

#### Gheco sugiere
Este es **todo el juego** junto, para Windows: las cuatro flechas, los bordes, las tres gemas, la chispa roja y los dos finales. Cada parte ya la hiciste. Está partido en rutinas, y el bucle las llama en orden.

Le falta una sola cosa: el bucle nunca llama a `chocar`. Nova pasa por arriba de las gemas y no junta nada.

Con el salto al revés adentro de `chocar` pasaría lo mismo. Por eso conviene probar cada parte por separado antes de juntarlas.

Cuando la termines, **borrá la Entrada** y jugalo vos.

#### Desafío
Poné la rutina que falta en el lugar justo.

#### Pasos
1. Ejecutá: la persona de mentira pasa por las tres gemas y no junta ninguna.
2. Cambiá `; FALTA: juntar las gemas` por `call    chocar`.
3. Ejecutá: tiene que juntarlas y ganar.

#### Código inicial
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
JUG    = 16                             ; el lado de Nova
GEMA   = 12                             ; el lado de una gema
CHISPA = 14
PASO   = 4
GEMAS  = 3

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  SDL_SetMainReady
        invoke  SDL_Init, SDL_INIT_VIDEO
        invoke  SDL_CreateWindow, t_ventana, CENTRADA, CENTRADA, ANCHO, ALTO, 0
        mov     rbx, rax                ; RBX = la ventana
        invoke  SDL_CreateRenderer, rbx, -1, 0
        mov     rsi, rax                ; RSI = el renderer

.bucle:
.eventos:
        invoke  SDL_PollEvent, evento
        test    eax, eax
        jz      .sin_eventos
        cmp     dword [evento], SDL_QUIT
        je      .terminar
        jmp     .eventos
.sin_eventos:
        call    mover
        ; FALTA: juntar las gemas
        call    dibujar
        invoke  SDL_Delay, 16

        invoke  SDL_HasIntersection, nova, chispa
        test    eax, eax
        jnz     .perdiste
        cmp     dword [juntadas], GEMAS
        jb      .bucle
        invoke  printf, t_ganaste
        jmp     .terminar
.perdiste:
        invoke  printf, t_perdiste
.terminar:
        mov     eax, [juntadas]
        invoke  printf, f_final, rax
        invoke  SDL_Quit
        invoke  exit, 0
        endf

; mover: las cuatro flechas, los bordes y la chispa
mover:
        sub     rsp, 8
        frame
        invoke  SDL_GetKeyboardState, 0
        cmp     byte [rax + 79], 0      ; derecha
        je      .no_der
        add     dword [nova], PASO
.no_der:
        cmp     byte [rax + 80], 0      ; izquierda
        je      .no_izq
        sub     dword [nova], PASO
.no_izq:
        cmp     byte [rax + 81], 0      ; abajo
        je      .no_aba
        add     dword [nova + 4], PASO
.no_aba:
        cmp     byte [rax + 82], 0      ; arriba
        je      .no_arr
        sub     dword [nova + 4], PASO
.no_arr:
        lea     rcx, [nova]
        mov     edx, ANCHO - JUG
        call    limitar
        lea     rcx, [nova + 4]
        mov     edx, ALTO - JUG
        call    limitar

        mov     eax, [chispa]           ; la chispa va y viene por el medio
        add     eax, [vx]
        mov     [chispa], eax
        cmp     eax, 100
        jle     .rebota
        cmp     eax, 200
        jl      .listo
.rebota:
        neg     dword [vx]
.listo:
        endf
        add     rsp, 8
        ret

limitar:                                ; deja [RCX] entre 0 y EDX
        mov     eax, [rcx]
        xor     r8d, r8d
        test    eax, eax
        cmovs   eax, r8d                ; menos de 0: queda en 0
        cmp     eax, edx
        cmovg   eax, edx                ; se paso: queda en el tope
        mov     [rcx], eax
        ret

; chocar: junta cada gema viva que Nova este tocando
chocar:
        push    rdi                     ; un push: alineada
        frame
        lea     rdi, [gemas]            ; RDI = la gema que toca
.gema:
        cmp     dword [rdi + 8], 0      ; ¿esta viva?
        je      .otra
        mov     eax, [nova]             ; dx, de centro a centro
        sub     eax, [rdi]
        add     eax, (JUG - GEMA) / 2
        cvtsi2ss xmm0, eax
        mulss   xmm0, xmm0
        mov     eax, [nova + 4]         ; dy, igual
        sub     eax, [rdi + 4]
        add     eax, (JUG - GEMA) / 2
        cvtsi2ss xmm1, eax
        mulss   xmm1, xmm1
        addss   xmm0, xmm1              ; la distancia al cuadrado
        comiss  xmm0, [radio2]
        jae     .otra                   ; lejos
        mov     dword [rdi + 8], 0      ; juntada
        inc     dword [juntadas]
        mov     eax, [juntadas]
        invoke  sprintf, texto, f_titulo, rax
        invoke  SDL_SetWindowTitle, rbx, texto
        invoke  puts, texto
.otra:
        add     rdi, 12
        lea     rax, [gemas + 12 * GEMAS]
        cmp     rdi, rax                ; ¿era la ultima?
        jb      .gema
        endf
        pop     rdi
        ret

; dibujar: el fondo, las gemas vivas, la chispa y Nova, en ese orden
dibujar:
        push    rdi
        frame
        invoke  SDL_SetRenderDrawColor, rsi, 18, 18, 30, 255
        invoke  SDL_RenderClear, rsi
        invoke  SDL_SetRenderDrawColor, rsi, 60, 220, 120, 255
        lea     rdi, [gemas]
.gema:
        cmp     dword [rdi + 8], 0
        je      .otra
        mov     rax, [rdi]              ; x e y, los 8 bytes juntos
        mov     qword [rect], rax
        invoke  SDL_RenderFillRect, rsi, rect
.otra:
        add     rdi, 12
        lea     rax, [gemas + 12 * GEMAS]
        cmp     rdi, rax
        jb      .gema
        invoke  SDL_SetRenderDrawColor, rsi, 255, 60, 60, 255
        invoke  SDL_RenderFillRect, rsi, chispa
        invoke  SDL_SetRenderDrawColor, rsi, 240, 220, 40, 255
        invoke  SDL_RenderFillRect, rsi, nova
        invoke  SDL_RenderPresent, rsi
        endf
        pop     rdi
        ret

section '.data' data readable writeable
nova        dd 20, 30, JUG, JUG         ; x, y, ancho, alto
chispa      dd 150, 120, CHISPA, CHISPA
vx          dd 2
;                x,   y, viva
gemas       dd 260,  40, 1
            dd 296, 200, 1
            dd  40, 214, 1
rect        dd 0, 0, GEMA, GEMA
juntadas    dd 0
radio2      dd 196.0                    ; 14 x 14
evento      rb 64
texto       rb 64
t_ventana   db 'Junta las gemas', 0
f_titulo    db 'Junta las gemas - %d', 0
t_ganaste   db 'Las juntaste todas! Ganaste.', 10, 0
t_perdiste  db 'La chispa te alcanzo.', 10, 0
f_final     db 'Fin del juego: %d gemas.', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL', sdl2, 'SDL2.DLL'
import  msvcrt, printf, 'printf', sprintf, 'sprintf', \
        puts, 'puts', exit, 'exit'
import  sdl2, SDL_SetMainReady, 'SDL_SetMainReady', SDL_Init, 'SDL_Init', \
        SDL_CreateWindow, 'SDL_CreateWindow', SDL_CreateRenderer, 'SDL_CreateRenderer', \
        SDL_SetRenderDrawColor, 'SDL_SetRenderDrawColor', SDL_RenderClear, 'SDL_RenderClear', \
        SDL_RenderFillRect, 'SDL_RenderFillRect', SDL_RenderPresent, 'SDL_RenderPresent', \
        SDL_PollEvent, 'SDL_PollEvent', SDL_Delay, 'SDL_Delay', \
        SDL_Quit, 'SDL_Quit', SDL_GetKeyboardState, 'SDL_GetKeyboardState', \
        SDL_HasIntersection, 'SDL_HasIntersection', SDL_SetWindowTitle, 'SDL_SetWindowTitle'
```

#### Entrada
```
mantener derecha 1700
mantener abajo 1100
mantener izquierda 1700
cerrar
```

#### Salida esperada
```
Junta las gemas - 1
Junta las gemas - 2
Junta las gemas - 3
Las juntaste todas! Ganaste.
Fin del juego: 3 gemas.
```

#### Solución
```asm
format PE64 console 5.0
entry inicio
include 'win64a.inc'

SDL_INIT_VIDEO = 20h
CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
SDL_QUIT       = 100h                   ; el evento de la X
ANCHO = 320
ALTO  = 240
JUG    = 16                             ; el lado de Nova
GEMA   = 12                             ; el lado de una gema
CHISPA = 14
PASO   = 4
GEMAS  = 3

section '.text' code readable executable
inicio:
        sub     rsp, 8
        frame
        invoke  SDL_SetMainReady
        invoke  SDL_Init, SDL_INIT_VIDEO
        invoke  SDL_CreateWindow, t_ventana, CENTRADA, CENTRADA, ANCHO, ALTO, 0
        mov     rbx, rax                ; RBX = la ventana
        invoke  SDL_CreateRenderer, rbx, -1, 0
        mov     rsi, rax                ; RSI = el renderer

.bucle:
.eventos:
        invoke  SDL_PollEvent, evento
        test    eax, eax
        jz      .sin_eventos
        cmp     dword [evento], SDL_QUIT
        je      .terminar
        jmp     .eventos
.sin_eventos:
        call    mover
        call    chocar
        call    dibujar
        invoke  SDL_Delay, 16

        invoke  SDL_HasIntersection, nova, chispa
        test    eax, eax
        jnz     .perdiste
        cmp     dword [juntadas], GEMAS
        jb      .bucle
        invoke  printf, t_ganaste
        jmp     .terminar
.perdiste:
        invoke  printf, t_perdiste
.terminar:
        mov     eax, [juntadas]
        invoke  printf, f_final, rax
        invoke  SDL_Quit
        invoke  exit, 0
        endf

; mover: las cuatro flechas, los bordes y la chispa
mover:
        sub     rsp, 8
        frame
        invoke  SDL_GetKeyboardState, 0
        cmp     byte [rax + 79], 0      ; derecha
        je      .no_der
        add     dword [nova], PASO
.no_der:
        cmp     byte [rax + 80], 0      ; izquierda
        je      .no_izq
        sub     dword [nova], PASO
.no_izq:
        cmp     byte [rax + 81], 0      ; abajo
        je      .no_aba
        add     dword [nova + 4], PASO
.no_aba:
        cmp     byte [rax + 82], 0      ; arriba
        je      .no_arr
        sub     dword [nova + 4], PASO
.no_arr:
        lea     rcx, [nova]
        mov     edx, ANCHO - JUG
        call    limitar
        lea     rcx, [nova + 4]
        mov     edx, ALTO - JUG
        call    limitar

        mov     eax, [chispa]           ; la chispa va y viene por el medio
        add     eax, [vx]
        mov     [chispa], eax
        cmp     eax, 100
        jle     .rebota
        cmp     eax, 200
        jl      .listo
.rebota:
        neg     dword [vx]
.listo:
        endf
        add     rsp, 8
        ret

limitar:                                ; deja [RCX] entre 0 y EDX
        mov     eax, [rcx]
        xor     r8d, r8d
        test    eax, eax
        cmovs   eax, r8d                ; menos de 0: queda en 0
        cmp     eax, edx
        cmovg   eax, edx                ; se paso: queda en el tope
        mov     [rcx], eax
        ret

; chocar: junta cada gema viva que Nova este tocando
chocar:
        push    rdi                     ; un push: alineada
        frame
        lea     rdi, [gemas]            ; RDI = la gema que toca
.gema:
        cmp     dword [rdi + 8], 0      ; ¿esta viva?
        je      .otra
        mov     eax, [nova]             ; dx, de centro a centro
        sub     eax, [rdi]
        add     eax, (JUG - GEMA) / 2
        cvtsi2ss xmm0, eax
        mulss   xmm0, xmm0
        mov     eax, [nova + 4]         ; dy, igual
        sub     eax, [rdi + 4]
        add     eax, (JUG - GEMA) / 2
        cvtsi2ss xmm1, eax
        mulss   xmm1, xmm1
        addss   xmm0, xmm1              ; la distancia al cuadrado
        comiss  xmm0, [radio2]
        jae     .otra                   ; lejos
        mov     dword [rdi + 8], 0      ; juntada
        inc     dword [juntadas]
        mov     eax, [juntadas]
        invoke  sprintf, texto, f_titulo, rax
        invoke  SDL_SetWindowTitle, rbx, texto
        invoke  puts, texto
.otra:
        add     rdi, 12
        lea     rax, [gemas + 12 * GEMAS]
        cmp     rdi, rax                ; ¿era la ultima?
        jb      .gema
        endf
        pop     rdi
        ret

; dibujar: el fondo, las gemas vivas, la chispa y Nova, en ese orden
dibujar:
        push    rdi
        frame
        invoke  SDL_SetRenderDrawColor, rsi, 18, 18, 30, 255
        invoke  SDL_RenderClear, rsi
        invoke  SDL_SetRenderDrawColor, rsi, 60, 220, 120, 255
        lea     rdi, [gemas]
.gema:
        cmp     dword [rdi + 8], 0
        je      .otra
        mov     rax, [rdi]              ; x e y, los 8 bytes juntos
        mov     qword [rect], rax
        invoke  SDL_RenderFillRect, rsi, rect
.otra:
        add     rdi, 12
        lea     rax, [gemas + 12 * GEMAS]
        cmp     rdi, rax
        jb      .gema
        invoke  SDL_SetRenderDrawColor, rsi, 255, 60, 60, 255
        invoke  SDL_RenderFillRect, rsi, chispa
        invoke  SDL_SetRenderDrawColor, rsi, 240, 220, 40, 255
        invoke  SDL_RenderFillRect, rsi, nova
        invoke  SDL_RenderPresent, rsi
        endf
        pop     rdi
        ret

section '.data' data readable writeable
nova        dd 20, 30, JUG, JUG         ; x, y, ancho, alto
chispa      dd 150, 120, CHISPA, CHISPA
vx          dd 2
;                x,   y, viva
gemas       dd 260,  40, 1
            dd 296, 200, 1
            dd  40, 214, 1
rect        dd 0, 0, GEMA, GEMA
juntadas    dd 0
radio2      dd 196.0                    ; 14 x 14
evento      rb 64
texto       rb 64
t_ventana   db 'Junta las gemas', 0
f_titulo    db 'Junta las gemas - %d', 0
t_ganaste   db 'Las juntaste todas! Ganaste.', 10, 0
t_perdiste  db 'La chispa te alcanzo.', 10, 0
f_final     db 'Fin del juego: %d gemas.', 10, 0

section '.idata' import data readable
library msvcrt, 'MSVCRT.DLL', sdl2, 'SDL2.DLL'
import  msvcrt, printf, 'printf', sprintf, 'sprintf', \
        puts, 'puts', exit, 'exit'
import  sdl2, SDL_SetMainReady, 'SDL_SetMainReady', SDL_Init, 'SDL_Init', \
        SDL_CreateWindow, 'SDL_CreateWindow', SDL_CreateRenderer, 'SDL_CreateRenderer', \
        SDL_SetRenderDrawColor, 'SDL_SetRenderDrawColor', SDL_RenderClear, 'SDL_RenderClear', \
        SDL_RenderFillRect, 'SDL_RenderFillRect', SDL_RenderPresent, 'SDL_RenderPresent', \
        SDL_PollEvent, 'SDL_PollEvent', SDL_Delay, 'SDL_Delay', \
        SDL_Quit, 'SDL_Quit', SDL_GetKeyboardState, 'SDL_GetKeyboardState', \
        SDL_HasIntersection, 'SDL_HasIntersection', SDL_SetWindowTitle, 'SDL_SetWindowTitle'
```

#### Al superarla
La montaña rusa va para donde el Dragón mira. En la pantalla, un cuadradito amarillo junta una gema, dos, tres. El rugido de alegría se escucha hasta en las Forjas.

—*Era por acá* —dice el Dragón, y se enrosca alrededor de la ciudad, con cuidado, como un gato—. *Se empezaba por un pedacito.*

Kira le devuelve la gema a Nova. Ahora tiene dos puntos adentro: uno rosa y uno blanco.

—Cuando quieras hacer juegos **grandes** —le dice—, ya sabés dónde estoy.

Nova va a contestar, pero el guantelete hace un ruido raro. Las dieciséis luces apuntan todas para el mismo lado: hacia abajo. Hacia el centro de la máquina.

—Hay un lugar al que todavía no fuiste —dice Sinapsis, muy serio—. Adonde nadie te contesta, porque **no hay nadie**. Ni Linux. Ni Windows.

#### Imagen
- El dragón de nebulosa rosa y azul, con tres gemas verdes en el pecho, enroscado como un gato alrededor de Ciudad Arcadia y jugando con la vista en la pantalla gigante; Supernova y Kira festejan en la montaña rusa.
- El guantelete de Supernova con las dieciséis luces apuntando hacia abajo, hacia una escalera oscura que se abre en el centro de la plaza; Sinapsis, serio, ilumina el primer escalón.
