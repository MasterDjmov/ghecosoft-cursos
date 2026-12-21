# RAMA R05 · El Despertar: una PC sin sistema

```meta
tipo: tronco
posicion: 5
```

## R05-N01 · El sector de arranque: los primeros 512 bytes

```meta
tipo: tema
criatura: ogre
padre: R04-N09
precio: 0
temas: maq.arranque
usa: maq.interrupciones, maq.registros, maq.pila, maq.memoria
```

### Crónica

La escalera baja y baja. En cada escalón se apaga algo: primero la música de la ciudad, después las luces. Cuando llegan al último, **la forma de Nova se apaga también**. No le duele. Queda el guantelete flotando en la oscuridad, y dieciséis puntitos de luz donde estaba ella.

—¿Por qué no me veo? —pregunta.

—Porque te dibujaba el sistema —contesta Gheco, muy bajito—. Y acá no hay sistema.

Gheco lleva algo apretado contra el pecho: un núcleo de bronce del tamaño de una nuez. Es Sinapsis. Sus filamentos necesitan algo que conectar, y acá abajo **no hay nada con qué**. Quedó lo primero que fue. Habla con la voz de Axón:

—*Vas a tener que encender todo vos. De a una orden.*

En el fondo hay una puerta enorme, apagada. Al lado, sentada en un banquito, una señora con un manojo de llaves levanta la vista.

—Llegaste temprano —dice—. **Siempre soy la primera en despertarme.** Soy la **Portera**. Tenés quinientos doce bytes. Ni uno más.

### Objetivos

Escribir un **sector de arranque**: un programa de 512 bytes que corre apenas se enciende la PC, sin Linux ni Windows. Mostrar un texto pidiéndoselo a la BIOS y dejar la máquina quieta al final.

### Antes de empezar

- Del 8086: los registros de 16 bits, los segmentos (dirección = segmento × 16 + desplazamiento) y `int 10h`.
- `lodsb`, `call` y `ret`, y los textos terminados en 0.

### Explicación

#### Requisitos
En el curso, **no hace falta instalar nada nuevo**: cuando tu programa dice `format binary`, el tablero se vuelve una PC recién encendida, con su pantalla y su teclado.

Para verlo también en tu compu hace falta **QEMU** (se dice «quemu»): un programa que imita una PC entera adentro de una ventana. Es gratis, y es lo que usa la gente que escribe sistemas operativos. Tu compu de verdad no se toca.

**En Linux** (Ubuntu, Debian, Mint):
```bash
sudo apt install qemu-system-x86
qemu-system-x86_64 --version
```
En Fedora: `sudo dnf install qemu-system-x86`.

**En Windows**:
1. Entrá a [qemu.org/download](https://www.qemu.org/download/#windows) y seguí el enlace de *64-bit*. Bajá el instalador más nuevo (`qemu-w64-setup-….exe`).
2. Instalalo dejando la carpeta que propone: `C:\Program Files\qemu`.
3. Abrí PowerShell y comprobalo:
```powershell
& "C:\Program Files\qemu\qemu-system-x86_64.exe" --version
```

**Tu primer disco**, en los dos (`main.img` es el disco entero, metido en un archivo):
```bash
fasm main.asm main.img
qemu-system-x86_64 -drive file=main.img,format=raw,if=floppy
```
En Windows, el segundo renglón empieza con `& "C:\Program Files\qemu\qemu-system-x86_64.exe"`. Se cierra con la X de la ventana.

> Más fácil: el botón **Para la compu** del tablero baja una carpeta con todo listo, y con doble clic arma el disco y abre QEMU.

> **No lo grabes en un pendrive ni en un disco de verdad**: borra lo que tenga. En un archivo no hay ningún riesgo.

#### Qué pasa cuando apretás el botón
La CPU se enciende y todavía no hay nada en la memoria. Lo primero que corre es la **BIOS** (se dice «baios», *Basic Input/Output System*): un programa chiquito que ya viene grabado en un chip de la placa. Hace tres cosas:

1. Revisa el teclado, la memoria y los discos.
2. Lee **el primer sector** del disco. Un **sector** son 512 bytes: la porción más chica que un disco puede leer.
3. Lo copia a la dirección **`7C00h`** de la memoria y **salta ahí**.

Ese primer sector se llama **sector de arranque** (*boot sector*). Desde ese momento, la máquina es tuya.

#### `format binary`: solo tus bytes
Un `.exe` y un ELF traen una cabecera para que el sistema sepa cargarlos. Acá no hay nadie que la lea. **`format binary`** arma un archivo **solo con tus bytes**, uno detrás del otro.

#### `use16`: la CPU despierta en 1978
Por compatibilidad, toda CPU x86 arranca creyendo que es un 8086. Ese modo se llama **modo real**: órdenes de 16 bits y segmentos. **`use16`** le dice a fasm que escriba órdenes de ese ancho.

#### `org 7C00h`: dónde vamos a estar
`org` viene de *origin*, origen. Le avisa a fasm en qué dirección va a quedar el programa, para que cada etiqueta valga lo que tiene que valer. **No mueve nada**: el que lo carga ahí es la BIOS.

#### Ordenar la casa
La BIOS no promete nada sobre los segmentos. Lo primero que hace todo sector de arranque es ponerlos en 0 y elegir dónde va la pila:
```asm
        xor     ax, ax
        mov     ds, ax          ; de donde se leen los datos
        mov     es, ax
        mov     ss, ax          ; donde esta la pila
        mov     sp, 7C00h       ; crece hacia abajo: no pisa el programa
```
Con los segmentos en 0, la dirección de una etiqueta es la dirección de verdad.

#### Pedirle una letra a la BIOS
La BIOS deja servicios que se piden con `int`, como en el 8086. **`int 10h`** es la pantalla. Con `AH = 0Eh` escribe la letra que está en `AL` y avanza el cursor:
```asm
        mov     ah, 0Eh
        mov     al, 'N'
        mov     bx, 7           ; pagina 0, gris claro
        int     10h
```

#### No hay a dónde volver
Un programa común termina y vuelve al sistema. Acá no hay sistema: si las órdenes se terminan, la CPU **sigue de largo** y ejecuta lo que encuentre. Por eso el final es quedarse quieto:
```asm
fin:
        hlt                     ; la CPU duerme hasta que pase algo
        jmp     fin             ; se desperto: a dormir otra vez
```
**`hlt`** viene de *halt*, detenerse. No se puede usar en un programa común: es una de las órdenes del **anillo 0**. Ahora estás en el anillo 0.

#### La firma
La BIOS no arranca cualquier disco. Mira los **dos últimos bytes** del sector: tienen que ser `55h` y `AAh`. Es la **firma** de arranque. Se escribe con dos renglones:
```asm
times 510-($-$$) db 0
dw 0AA55h
```
- `$` es la dirección de este renglón y **`$$`**, la del principio: `$-$$` es cuánto llevás escrito.
- **`times`** repite una orden: acá pone tantos ceros como falten para llegar a 510.
- El `dw` va al revés, `0AA55h`, porque en la memoria el byte bajo queda primero: `55 AA`.

### Código de ejemplo

```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        mov     si, saludo
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

saludo  db 'Nova: aca no hay nadie. Solo yo.', 13, 10, 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

### Salida esperada

```
Nova: aca no hay nadie. Solo yo.
```

### ¿Para qué sirve?

Así arranca toda compu con BIOS, desde 1981. Un antivirus de arranque, un programa para probar la memoria (MemTest) o el menú que pregunta «¿Linux o Windows?» empiezan con un sector como este. También los aparatos chicos: un cajero, una consola, una máquina industrial arrancan con un programa que nadie llamó.

### Errores habituales

**Ogro: olvidarse de los segmentos.** Si no ponés `DS` en 0, los textos se leen de otro lado: sale basura, o nada. En una compu anda y en otra no, porque cada BIOS los deja distintos.

**Ogro: sin `org 7C00h`.** Las etiquetas se cuentan desde 0 y el programa está en `7C00h`. Mismo síntoma: basura.

**Ogro: sin la firma.** La BIOS contesta *No bootable device*, «no hay ningún disco que arranque».

**Orco: sin el `hlt` y el `jmp`.** La CPU sigue de largo y ejecuta los textos como si fueran órdenes. Puede pasar cualquier cosa.

**Goblin: pasarse de 510.** `times` con un número negativo no existe: fasm avisa. El programa no entra en un sector.

### Prueba del sello

- ¿En qué dirección carga la BIOS el primer sector, y cuánto mide?
- ¿Qué tiene que haber en los dos últimos bytes?
- ¿Qué cambia `org`, y qué no?
- ¿Por qué hay que poner los segmentos y la pila a mano?
- ¿Qué pasa si el programa no termina con `hlt` y `jmp`?

### Micro-misión R05-N01-P1 · La primera letra

```meta
lugar: La Puerta del Despertar
personajes: Nova del Despertar, la Portera, Gheco
carta: int 10h, AH = 0Eh | la BIOS escribe en la pantalla la letra que está en AL y avanza el cursor
recompensa: xp 20, oro 20
```

#### Escena
—Yo abro, cierro y enciendo —dice la Portera, y hace sonar el manojo—. La llave **10h** es la de la pantalla. Pedime una letra.

#### Gheco sugiere
Antes de pedirle algo a la BIOS se preparan los datos: en `AH`, **qué** querés hacer (`0Eh` es escribir una letra), y en `AL`, **cuál**. Eso ya está.

Falta el pedido. **`int`** viene de *interrupt*, interrumpir: le pasa el control a otro, que hace su trabajo y vuelve. El número dice a quién: **`10h`** es la pantalla.

Lo demás es el armazón de todo sector de arranque. Vas a verlo en cada misión, y lo vamos a desarmar de a una pieza.

#### Desafío
Pedile a la BIOS que escriba la `N`.

#### Pasos
1. Buscá el `___`.
2. Cambialo por `int 10h`.
3. Ejecutá: abajo se abre la pantalla de la PC, y adentro hay una sola letra.
4. Andá con *Paso a paso* y mirá la pestaña *Anillo 0*: dice en qué modo está la CPU.

#### Código inicial
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        mov     ah, 0Eh                 ; servicio: escribir una letra
        mov     al, 'N'                 ; cual
        mov     bx, 7                   ; pagina 0, gris claro
        ___
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Salida esperada
```
N
```

#### Solución
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        mov     ah, 0Eh                 ; servicio: escribir una letra
        mov     al, 'N'                 ; cual
        mov     bx, 7                   ; pagina 0, gris claro
        int     10h
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Al superarla
Una letra gris se enciende arriba de la puerta. Es chiquita y tiembla un poco. —Es la primera cosa que existe acá —dice Gheco. Nova la mira, y por un instante se le ve la punta de un dedo.

#### Imagen
- Una puerta gigante y apagada en una oscuridad total; sobre ella brilla una letra «N» gris clara, como de una pantalla vieja.
- Nova del Despertar casi no se ve: solo el guantelete de cobre con dieciséis puntos de luz y la silueta tenue; Gheco abraza un núcleo de bronce chiquito.
- La Portera (señora mayor, bata gris larga, rodete, un gran manojo de llaves) sentada en un banquito.

### Micro-misión R05-N01-P2 · La firma

```meta
lugar: La Puerta del Despertar
personajes: Nova del Despertar, la Portera
criatura: ogre
carta: 0AA55h | la firma del sector de arranque: los bytes 510 y 511 tienen que ser 55h y AAh
recompensa: xp 20, oro 20
```

#### Escena
La Portera agarra el papelito de Nova, lo da vuelta y se lo devuelve. —Sin firmar no pasa nadie. Ni yo.

#### Gheco sugiere
La BIOS lee el primer sector de cada disco y mira los **dos últimos bytes**. Si son `55h` y `AAh`, lo arranca. Si no, prueba con el disco que sigue.

`dw` guarda un dato de dos bytes, y en la memoria **el byte bajo va primero**. Para que quede `55` y después `AA`, el número se escribe `0AA55h`. El `0` de adelante es porque un número en hexadecimal no puede empezar con una letra.

#### Desafío
Firmá el sector.

#### Pasos
1. Ejecutá y leé qué dice la BIOS.
2. En el último renglón, cambiá el `0` por `0AA55h`.
3. Ejecutá de nuevo: ahora arranca.

#### Código inicial
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        mov     si, texto
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

texto   db 'Firmado: Nova', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0                                    ; la firma del disco que arranca
```

#### Salida esperada
```
Firmado: Nova
```

#### Solución
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        mov     si, texto
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

texto   db 'Firmado: Nova', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Al superarla
La Portera compara la firma con la de un cuaderno viejísimo. —Cincuenta y cinco, a-a —murmura—. En regla. Hace más de cuarenta años que pido lo mismo.

#### Imagen
- Primer plano de un papel con una firma de luz que dice «55 AA»; la Portera lo compara con un cuaderno gastado, con anteojos en la punta de la nariz.
- El guantelete luminoso de Nova sostiene la lapicera.

### Micro-misión R05-N01-P3 · Una letra detrás de la otra

```meta
lugar: La Puerta del Despertar
personajes: Nova del Despertar, Gheco
carta: lodsb + int 10h | escribir un texto terminado en 0, de a una letra
recompensa: xp 20, oro 20
```

#### Escena
—La Portera abre de a **una** letra por vez —dice Gheco—. Para una frase vas a tener que pedirle muchas.

#### Gheco sugiere
**`lodsb`** (*load string byte*, traer un byte del texto) hace dos cosas: copia en `AL` el byte al que apunta `SI` y le suma 1 a `SI`. La próxima vez trae la letra que sigue.

El texto termina con un **0**. `test al, al` prende la bandera de cero (`ZF`) si `AL` es 0, y `jz` salta si `ZF` está prendida. Así se sabe cuándo parar.

`.fin` es la etiqueta donde la rutina vuelve.

#### Desafío
Cortá el bucle cuando llegue el 0.

#### Pasos
1. Buscá el `___`, abajo de `test al, al`.
2. Escribí `jz      .fin`.
3. Ejecutá: sale la frase entera.
4. Con *Paso a paso*, mirá cómo `SI` avanza de a 1.

#### Código inicial
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        mov     si, texto
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al                  ; llego el 0?
        ___
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

texto   db 'Quinientos doce bytes alcanzan para empezar.', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Salida esperada
```
Quinientos doce bytes alcanzan para empezar.
```

#### Solución
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        mov     si, texto
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al                  ; llego el 0?
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

texto   db 'Quinientos doce bytes alcanzan para empezar.', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Al superarla
Las letras se encienden una por una, como las ventanas de un edificio a la noche. Con la luz se alcanza a ver el piso: está lleno de huellas. Todos los que alguna vez encendieron una máquina pasaron por acá.

#### Imagen
- Una hilera de letras grises se enciende de a una sobre la puerta oscura e ilumina un piso de piedra lleno de huellas de pies.
- La silueta de Nova, un poco más nítida, con el guantelete en alto; Gheco señala las huellas.

### Micro-misión R05-N01-P4 · ¿Dónde estoy parada?

```meta
lugar: La Puerta del Despertar
personajes: Nova del Despertar, Gheco
criatura: ogre
carta: org 7C00h | le dice a fasm en qué dirección va a estar el programa, para que las etiquetas valgan bien
recompensa: xp 20, oro 20
```

#### Escena
El cartel se enciende, pero no dice nada que se entienda. —¿Quién escribió esto? —pregunta Nova. —Vos —contesta el núcleo de bronce—. *Leído desde otro lado.*

#### Gheco sugiere
`org 100h` es de un `.COM` del 8086: DOS los cargaba en la dirección 100h. La BIOS carga en **`7C00h`**.

`org` no mueve el programa. Solo hace que fasm calcule bien las etiquetas. Con el número equivocado, `texto` apunta a cualquier parte de la memoria, y la rutina escribe lo que haya ahí hasta encontrar un 0.

#### Desafío
Decile a fasm dónde va a estar el programa de verdad.

#### Pasos
1. Ejecutá y mirá la pantalla: el texto no aparece.
2. En `org`, cambiá `100h` por `7C00h`.
3. Ejecutá de nuevo.

#### Código inicial
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 100h                                ; ???

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        mov     si, texto
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

texto   db 'Estoy en 7C00h.', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Salida esperada
```
Estoy en 7C00h.
```

#### Solución
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        mov     si, texto
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

texto   db 'Estoy en 7C00h.', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Al superarla
—Yo creía que lo difícil era saber qué hacer —dice Nova—. Pero primero hay que saber **dónde una está parada**.

#### Imagen
- Nova del Despertar de pie sobre una baldosa que brilla con el número «7C00h»; alrededor, muchas baldosas apagadas con otros números.
- Gheco mira hacia abajo desde su hombro de luz.

### Micro-misión R05-N01-P5 · Nadie preparó nada

```meta
lugar: La Puerta del Despertar
personajes: Nova del Despertar, la Portera
criatura: ogre
carta: DS = 0 | al arrancar, los segmentos vienen con cualquier cosa: se ponen a mano
recompensa: xp 20, oro 20
```

#### Escena
—¿Y los segmentos? —pregunta Nova. La Portera se encoge de hombros. —Quedaron donde los dejé yo. **Yo cuido mis cosas, no las tuyas.**

#### Gheco sugiere
En modo real, la dirección de verdad es **segmento × 16 + desplazamiento**. `lodsb` lee de `DS:SI`: si `DS` vale 40h (lo que usa la BIOS para sus datos), el texto se busca 1024 bytes más allá.

`DS` no acepta un número directo: `mov ds, 0` no existe. Por eso se pasa por `AX`, que ya vale 0 gracias al `xor ax, ax`.

#### Desafío
Poné `DS` en 0.

#### Pasos
1. Ejecutá y mirá: el texto no sale. En la pestaña *Anillo 0*, fijate cuánto vale `DS`.
2. Abajo de `xor ax, ax`, agregá un renglón: `mov ds, ax`.
3. Ejecutá de nuevo.

#### Código inicial
```asm
format binary
use16
org 7C00h

inicio:
        xor     ax, ax                  ; AX = 0
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h

        mov     si, texto
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

texto   db 'La casa esta en orden.', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Salida esperada
```
La casa esta en orden.
```

#### Solución
```asm
format binary
use16
org 7C00h

inicio:
        xor     ax, ax                  ; AX = 0
        mov     ds, ax                  ; DS = 0: los datos se leen desde el principio
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h

        mov     si, texto
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

texto   db 'La casa esta en orden.', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Al superarla
—Casi todos se olvidan —dice la Portera, y por primera vez sonríe—. Prueban en su casa, les anda, y cuando van a otra compu, no. Es la trampa más vieja del edificio.

#### Imagen
- Tres muebles de luz (DS, ES, SS) desordenados en el aire; Nova acomoda el primero en su marca del piso, un cero brillante.
- La Portera asiente desde el banquito, con las llaves en la falda.

### Micro-misión R05-N01-P6 · Quedarse quieta

```meta
lugar: La Puerta del Despertar
personajes: Nova del Despertar, Gheco, Sinapsis
criatura: orc
carta: hlt | la CPU duerme hasta que una interrupción la despierte; con jmp, vuelve a dormirse
recompensa: xp 20, oro 20
```

#### Escena
—¿Y ahora? —dice Nova cuando termina de escribir. Da un paso más por costumbre, y **abajo no hay piso**. Gheco la agarra justo.

#### Gheco sugiere
Un programa común termina y el sistema sigue. Acá, la CPU no sabe terminar: si no le decís nada, ejecuta los bytes que vengan después, aunque sean un texto.

**`hlt`** (*halt*, detenerse) duerme a la CPU hasta que llegue una **interrupción**, un aviso del reloj o del teclado. Como el reloj avisa 18 veces por segundo, enseguida se despierta. Por eso abajo va un salto para que **se vuelva a dormir**.

#### Desafío
Cerrá el programa para que la CPU no siga de largo.

#### Pasos
1. Ejecutá: el texto sale, y después la CPU se pierde.
2. En el renglón de `fin:`, cambiá el primer `___` por `hlt`.
3. Cambiá el segundo por `jmp     fin`.
4. Ejecutá: el texto sale y la PC queda quieta.

#### Código inicial
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        mov     si, texto
        call    imprimir
fin:
        nop                             ; nop no hace nada: la CPU sigue de largo
        nop                         ; 

basura  dw 1234h, 0FFFFh, 0FFFFh        ; bytes que no son ordenes

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

texto   db 'Termine. Me quedo aca.', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Salida esperada
```
Termine. Me quedo aca.
```

#### Solución
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        mov     si, texto
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

basura  dw 1234h, 0FFFFh, 0FFFFh        ; bytes que no son ordenes

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

texto   db 'Termine. Me quedo aca.', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Al superarla
Nova se sienta en el borde. No es que no pase nada: es que ahora **ella** decide cuándo pasa. El núcleo de bronce late despacito. —*Dormir también es una orden* —dice.

#### Imagen
- Nova del Despertar sentada en el borde de un piso de luz que termina en el vacío negro, tranquila, con los pies colgando.
- Gheco sentado al lado con el núcleo de bronce en brazos.

### Micro-misión R05-N01-P7 · El Encargo del Gremio: el cartel de la entrada

```meta
lugar: La Puerta del Despertar
personajes: Nova del Despertar, la Portera, Gheco
carta: int 10h, AH = 02h | mover el cursor: DH = la fila (0 a 24) y DL = la columna (0 a 79)
recompensa: xp 30, oro 30
```

#### Escena
Por debajo de la puerta alguien pasa un papelito. Tiene el sello del **Gremio**: *«Que el que llegue sepa dónde está. Un cartel, prolijo, en el medio.»*

#### Gheco sugiere
La pantalla de texto tiene **25 filas** (de la 0 a la 24) y **80 columnas** (de la 0 a la 79).

Dos servicios más de `int 10h`:
- `mov ax, 3` e `int 10h` ponen la pantalla de texto y la **limpian**. (`AH = 0` es «cambiar de modo», y `AL = 3`, el modo de texto.)
- `AH = 02h` **mueve el cursor**: en `DH` va la fila y en `DL`, la columna. `BH` es la página, y va en 0.

El texto tiene 20 letras: para que quede en el medio, sobran 60 columnas, 30 de cada lado.

#### Desafío
Limpiá la pantalla y escribí el cartel en la fila 12, columna 30.

#### Pasos
1. Abajo de `; [1]`, escribí `mov ax, 3` y, en otro renglón, `int 10h`.
2. Abajo de `; [2]`, escribí cuatro renglones: `mov ah, 02h`, `mov bh, 0`, `mov dh, 12` y `mov dl, 30`.
3. Agregá el pedido: `int 10h`.
4. Ejecutá: el cartel queda en el medio.

#### Código inicial
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        ; [1] pantalla de texto, limpia

        ; [2] el cursor a la fila 12, columna 30

        mov     si, cartel
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

cartel  db '* PUERTA DE NOVA *  ', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Salida esperada
```
                              * PUERTA DE NOVA *
```

#### Solución
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        ; [1] pantalla de texto, limpia
        mov     ax, 3
        int     10h

        ; [2] el cursor a la fila 12, columna 30
        mov     ah, 02h
        mov     bh, 0                   ; pagina 0
        mov     dh, 12                  ; fila
        mov     dl, 30                  ; columna
        int     10h

        mov     si, cartel
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

cartel  db '* PUERTA DE NOVA *  ', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Al superarla
El cartel queda derechito sobre la puerta. La Portera lo mira un rato largo.

—Hacía mucho que nadie arreglaba la entrada —dice. Y se levanta del banquito para enseñarle las otras llaves.

#### Imagen
- La puerta enorme con un cartel luminoso en el medio que dice «PUERTA DE NOVA»; el resto de la pared, limpio y oscuro.
- La Portera de pie, separando otra llave del manojo; Nova con el guantelete y el antebrazo ya visibles.

## R05-N02 · La BIOS: teclado, color y tiempo sin sistema

```meta
tipo: tema
criatura: goblin
padre: R05-N01
precio: 0
temas: maq.arranque
usa: maq.interrupciones, maq.direcciones, maq.saltos, prog.menu
```

### Crónica

La Portera camina adelante, en pantuflas, haciendo sonar las llaves.

—La **10h** es la pantalla, esa ya la tenés. La **16h**, el teclado. La **13h**, el depósito, donde están los discos. La **1Ah**, el reloj. La **19h** no la toques: esa hace volver a empezar.

—¿Y con esas cinco alcanza?

—Con esas cinco —dice la Portera— se hizo todo lo que vino después.

A cada llave que Nova aprende, un pedacito más de ella se enciende: la muñeca, el codo, el hombro.

### Objetivos

Usar los servicios de la BIOS sin DOS abajo: leer teclas (letras y flechas), escribir con colores de tres maneras, esperar un rato con el reloj y hacer un menú que reinicia la máquina.

### Antes de empezar

- El sector de arranque del nodo anterior: `org`, los segmentos, `hlt` y la firma.
- `div` y pasar un número a letras sumándole `'0'`.

### Explicación

#### El teclado: `int 16h`
Con `AH = 0`, la BIOS **espera** a que se apriete una tecla. Contesta dos cosas:
- en `AL`, la **letra** (su número de la tabla ASCII): `'a'`, `'5'`, 13 si fue Enter;
- en `AH`, el **código de la tecla** (*scancode*): qué tecla física fue, sin importar qué letra tiene dibujada.

Las flechas no son letras. Con ellas `AL` llega en 0, y hay que mirar `AH`:

| Tecla | `AH` |
|---|---|
| Arriba | `48h` |
| Izquierda | `4Bh` |
| Derecha | `4Dh` |
| Abajo | `50h` |

Con `AH = 1` la BIOS **no espera**: solo dice si hay una tecla lista. Si no hay, deja `ZF` en 1. Es lo que usa un juego, que no puede quedarse esperando.

En una PC de verdad, la tecla **no se dibuja sola**: si la querés ver, la escribís vos.

#### El color es un byte
En la pantalla de texto, cada letra tiene su **atributo**, un byte con dos colores: la cifra de la izquierda es el **fondo** y la de la derecha, la **tinta**. `1Eh` es amarillo (`E`) sobre azul (`1`).

| | | | |
|---|---|---|---|
| `0` negro | `4` rojo | `8` gris oscuro | `C` rojo claro |
| `1` azul | `5` violeta | `9` azul claro | `D` rosa |
| `2` verde | `6` marrón | `A` verde claro | `E` amarillo |
| `3` turquesa | `7` gris | `B` celeste | `F` blanco |

El fondo va del `0` al `7`: con más, muchas placas hacen que la letra **parpadee**.

#### Escribir con color: `AH = 09h`
Pone la letra de `AL` con el atributo de `BL`, repetida `CX` veces. **No mueve el cursor**: para seguir, hay que moverlo con `AH = 02h`.

#### Más directo: la memoria de la pantalla
La placa de video mira una zona de la memoria, 60 veces por segundo, y dibuja lo que encuentra. En modo texto empieza en **`B8000h`**. Cada letra ocupa **dos bytes**: primero la letra y después el color.

Escribir ahí es dibujar, sin pedirle nada a nadie. En modo real, el segmento para llegar es `B800h`, porque `B800h × 16 = B8000h`:
```asm
        mov     ax, 0B800h
        mov     es, ax
        mov     word [es:0], 1E4Eh      ; 4Eh = 'N', 1Eh = su color
```
El lugar de una letra es `(fila × 80 + columna) × 2`.

Guardate este truco: más adelante la BIOS no va a estar, y va a ser la única manera de escribir.

#### El reloj: `int 1Ah`
La PC tiene un reloj que late **18,2 veces por segundo**. La BIOS cuenta los latidos, y con `AH = 0` te dice cuántos van: la parte alta en `CX` y la baja en `DX`. Para esperar un segundo, se anota el número y se espera a que crezca 18.

#### Volver a empezar: `int 19h`
Le pide a la BIOS que arranque de nuevo: vuelve a leer el primer sector y salta a él. Es el «Reiniciar» de los sistemas viejos.

### Código de ejemplo

Va entero, con teclado y color directo en la memoria.


```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        mov     ax, 0B800h              ; ES = la pantalla
        mov     es, ax
        xor     di, di                  ; DI = la primera letra
tecla:
        xor     ah, ah                  ; esperar una tecla
        int     16h
        mov     ah, 1Eh                 ; AL = la letra, AH = amarillo sobre azul
        stosw                           ; las dos cosas a la pantalla, y DI avanza 2
        jmp     tecla

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

### Entrada de ejemplo

```
escribir nova
```

### Salida esperada

```
nova
```

En el tablero, tocá la pantalla y escribí; con la ✕ se apaga la PC. La *Entrada* del ejemplo escribe `nova`.

### ¿Para qué sirve?

El programa de configuración que aparece si apretás F2 o Supr al prender la compu está escrito así: letras de colores, un menú con flechas y nada de sistema abajo. La memoria de video directa la usan todavía los núcleos de los sistemas operativos: es lo primero que un sistema logra mostrar cuando arranca.

### Errores habituales

**Goblin: el color en la tinta equivocada.** `1Eh` y `E1h` no son lo mismo: el fondo va a la izquierda.

**Ogro: el cursor que no se mueve.** `AH = 09h` escribe siempre en el mismo lugar. O movés el cursor, o usás la memoria de la pantalla.

**Ogro: preguntar por la letra de una flecha.** Con las flechas, `AL` es 0. Se compara `AH`.

**Goblin: contar de a 1 en la pantalla.** Cada letra son 2 bytes: la que sigue está en `DI + 2`.

### Prueba del sello

- ¿Qué deja `int 16h` en `AL` y qué en `AH`?
- ¿Qué colores son `4Fh`?
- ¿Dónde empieza la memoria de la pantalla de texto, y cuánto ocupa cada letra?
- ¿Cuántas veces por segundo late el reloj de la BIOS?

### Micro-misión R05-N02-P1 · Una tecla, una letra

```meta
lugar: El pasillo de las llaves
personajes: Nova del Despertar, la Portera
carta: int 16h, AH = 0 | espera una tecla: la letra queda en AL y el código de la tecla en AH
recompensa: xp 20, oro 20
```

#### Escena
La llave 16h abre una puerta angosta. Del otro lado hay una máquina de escribir vieja, sin papel. —Escuchá —dice la Portera—. **Ella no escribe. Solo te avisa.**

#### Gheco sugiere
`int 16h` es el servicio del teclado. `AH = 0` quiere decir «esperá hasta que aprieten una». `xor ah, ah` es la forma corta de poner `AH` en 0.

La letra llega en `AL`, que es justo donde la quiere `int 10h` para dibujarla. Por eso no hace falta mover nada.

En la solapa *Entrada* está escrito lo que hace la persona: `escribir N`. También podés tocar la pantalla y escribir vos.

#### Desafío
Pedile al teclado una tecla.

#### Pasos
1. Buscá el `___`.
2. Cambialo por `int 16h`.
3. Ejecutá: aparece la tecla que se apretó.

#### Código inicial
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        mov     si, pregunta
        call    imprimir

        xor     ah, ah                  ; AH = 0: esperar una tecla
        ___                             ; vuelve con la letra en AL

        mov     ah, 0Eh                 ; y la dibujamos: el teclado no lo hace
        mov     bx, 7
        int     10h
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

pregunta db 'Tu inicial: ', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Entrada
```
escribir N
```

#### Salida esperada
```
Tu inicial: N
```

#### Solución
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        mov     si, pregunta
        call    imprimir

        xor     ah, ah                  ; AH = 0: esperar una tecla
        int     16h                             ; vuelve con la letra en AL

        mov     ah, 0Eh                 ; y la dibujamos: el teclado no lo hace
        mov     bx, 7
        int     10h
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

pregunta db 'Tu inicial: ', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Al superarla
La máquina de escribir hace *clac*. Arriba, en la oscuridad, se enciende la letra. —Escuchar y contestar —dice Nova—. Dos cosas distintas.

#### Imagen
- Una máquina de escribir antigua sobre una mesita, en un pasillo oscuro con muchas puertas; una sola tecla se hunde y una «N» de luz flota encima.
- Nova del Despertar (el brazo derecho ya visible hasta el hombro) con un dedo sobre la tecla; la Portera apoyada en el marco.

### Micro-misión R05-N02-P2 · Hasta el Enter

```meta
lugar: El pasillo de las llaves
personajes: Nova del Despertar, Gheco
carta: cmp al, 13 | Enter es la letra 13: con eso se sabe que la persona terminó
recompensa: xp 20, oro 20
```

#### Escena
—Una letra no es una charla —dice Gheco—. Dejala que escriba **hasta que quiera**.

#### Gheco sugiere
Hace falta un bucle: esperar una tecla, dibujarla y volver. ¿Y cuándo termina? Con **Enter**, que llega en `AL` como el número **13**.

`cmp al, 13` compara, y `je` (*jump if equal*, saltar si son iguales) sale del bucle. Tiene que estar **antes** de dibujar: si no, se dibuja también el Enter.

#### Desafío
Salí del bucle cuando aprieten Enter.

#### Pasos
1. Buscá los dos `___`, abajo de `int 16h`.
2. Cambiá el primero por `cmp     al, 13`.
3. Cambiá el segundo por `je      listo`.
4. Ejecutá.

#### Código inicial
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        mov     si, pregunta
        call    imprimir
otra:
        xor     ah, ah                  ; esperar una tecla
        int     16h
        ___                  ; Enter?
        ___
        mov     ah, 0Eh                 ; dibujarla
        mov     bx, 7
        int     10h
        jmp     otra
listo:
        mov     si, gracias
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

pregunta db 'Tu nombre: ', 0
gracias  db 13, 10, 'Pasa. Ya tenes llave.', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Entrada
```
escribir Supernova
tecla Enter
```

#### Salida esperada
```
Tu nombre: Supernova
Pasa. Ya tenes llave.
```

#### Solución
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        mov     si, pregunta
        call    imprimir
otra:
        xor     ah, ah                  ; esperar una tecla
        int     16h
        cmp     al, 13                  ; Enter?
        je      listo
        mov     ah, 0Eh                 ; dibujarla
        mov     bx, 7
        int     10h
        jmp     otra
listo:
        mov     si, gracias
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

pregunta db 'Tu nombre: ', 0
gracias  db 13, 10, 'Pasa. Ya tenes llave.', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Al superarla
La Portera anota el nombre en su cuaderno, con letra redonda. —Hace años que no tenía que anotar a nadie —dice.

#### Imagen
- El cuaderno de la Portera abierto, con el nombre «Supernova» escrito en letras de luz; ella sopla la tinta.
- Gheco, contento, sobre la máquina de escribir.

### Micro-misión R05-N02-P3 · ¿Cuántas fueron?

```meta
lugar: El pasillo de las llaves
personajes: Nova del Despertar, Gheco
criatura: goblin
carta: add al, '0' | pasa un número del 0 al 9 a su letra, para poder mostrarlo
recompensa: xp 20, oro 20
```

#### Escena
—¿Cuántas teclas aprendiste a escuchar? —pregunta el núcleo de bronce. Nova mira sus dedos de luz. Se ven tres, y el cuarto a medias.

#### Gheco sugiere
`CX` lleva la cuenta: empieza en 0 y sube 1 por cada tecla (`inc cx`).

Para mostrarla no alcanza con mandar el número. El 6 **no** es la letra `'6'`: en la tabla ASCII, las cifras empiezan en el 48, que es `'0'`. Por eso se suma `'0'`: 6 + 48 = 54, que es `'6'`. Anda para números de una cifra.

#### Desafío
Contá las teclas y mostrá cuántas fueron.

#### Pasos
1. Abajo de `je listo`, agregá `inc     cx`.
2. Abajo de `mov al, cl`, agregá `add     al, '0'`.
3. Ejecutá: fueron 6.

#### Código inicial
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        xor     cx, cx                  ; CX = cuantas van
otra:
        xor     ah, ah
        int     16h
        cmp     al, 13                  ; Enter?
        je      listo
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     otra
listo:
        mov     si, texto
        call    imprimir
        mov     al, cl                  ; el numero...
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

texto   db 13, 10, 'Teclas: ', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Entrada
```
escribir puerta
tecla Enter
```

#### Salida esperada
```
puerta
Teclas: 6
```

#### Solución
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        xor     cx, cx                  ; CX = cuantas van
otra:
        xor     ah, ah
        int     16h
        cmp     al, 13                  ; Enter?
        je      listo
        inc     cx                      ; una mas
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     otra
listo:
        mov     si, texto
        call    imprimir
        mov     al, cl                  ; el numero...
        add     al, '0'                 ; ...a su letra
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

texto   db 13, 10, 'Teclas: ', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Al superarla
Seis. Nova abre y cierra la mano: ahora se ve entera. Está hecha de una luz naranja muy suave, como la del cielo cuando todavía no salió el sol.

#### Imagen
- Primer plano de la mano de Nova del Despertar, de luz naranja y rosa como un amanecer, abriéndose; seis teclas brillan en el aire alrededor.

### Micro-misión R05-N02-P4 · Amarillo sobre azul

```meta
lugar: El pasillo de las llaves
personajes: Nova del Despertar, la Portera
carta: int 10h, AH = 09h | escribe la letra de AL con el color de BL, CX veces, sin mover el cursor
recompensa: xp 20, oro 20
```

#### Escena
—¿Todo es gris acá abajo? —pregunta Nova. —Es gris porque nadie pide otra cosa —dice la Portera.

#### Gheco sugiere
`AH = 09h` escribe con color. Lee tres datos:
- `AL`: la letra;
- `BL`: el color, **fondo** a la izquierda y **tinta** a la derecha;
- `CX`: cuántas veces.

Azul es el `1` y amarillo, el `E`: el byte es `1Eh`.

La letra `0DBh` es un bloquecito macizo (█), y el `0C4h`, una raya (─). No están en el teclado, pero sí en la letra de toda PC. Acá usamos la raya para subrayar.

#### Desafío
Escribí 20 rayas amarillas sobre azul.

#### Pasos
1. En `mov bl, ___`, poné `1Eh`.
2. En `mov cx, ___`, poné `20`.
3. Ejecutá: queda una franja azul con una línea amarilla.

#### Código inicial
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        mov     ah, 09h                 ; servicio: letra con color, repetida
        mov     al, 0C4h                ; la raya
        mov     bh, 0                   ; pagina 0
        mov     bl, ___                 ; el color: fondo y tinta
        mov     cx, ___                  ; cuantas
        int     10h
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Salida esperada
```
────────────────────
```

#### Estado esperado
```
punto 0 0 = 0000AAh
punto 4 7 = FFFF55h
punto 159 0 = 0000AAh
punto 160 0 = 0
```

#### Solución
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        mov     ah, 09h                 ; servicio: letra con color, repetida
        mov     al, 0C4h                ; la raya
        mov     bh, 0                   ; pagina 0
        mov     bl, 1Eh                 ; el color: fondo y tinta
        mov     cx, 20                  ; cuantas
        int     10h
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Al superarla
Una franja azul cruza el pasillo de punta a punta. La Portera se saca los anteojos, los limpia y se los vuelve a poner. —Mirá vos —dice.

#### Imagen
- El pasillo oscuro cruzado por una franja azul brillante con una línea amarilla fina en el medio; Nova la termina de pintar con un dedo.
- La Portera limpia sus anteojos con el borde de la bata.

### Micro-misión R05-N02-P5 · La pared que es una pantalla

```meta
lugar: El pasillo de las llaves
personajes: Nova del Despertar, Gheco, Sinapsis
carta: B800h | el segmento de la pantalla de texto: cada letra son dos bytes, la letra y su color
recompensa: xp 20, oro 20
```

#### Escena
Nova apoya la mano en la pared. Donde la toca, **aparece una letra**. No usó ninguna llave.

—*La pared* es *la pantalla* —dice el núcleo de bronce—. *Siempre lo fue.*

#### Gheco sugiere
La placa de video dibuja lo que hay en la memoria desde `B8000h`. Escribir ahí es dibujar.

En modo real una dirección se arma con segmento × 16. Para llegar a `B8000h`, el segmento es `B800h`, y se pone en `ES`. Un número que empieza con letra lleva un `0` adelante: `0B800h`.

**`stosw`** (*store string word*, guardar un word) guarda `AX` en `ES:DI` y le suma 2 a `DI`. Con la letra en `AL` y el color en `AH`, dibuja una letra completa y queda listo para la que sigue.

#### Desafío
Escribí el texto directo en la memoria de la pantalla.

#### Pasos
1. En `mov ax, ___`, poné `0B800h`.
2. En el renglón `___`, abajo de `mov ah, 2Fh`, poné `stosw`.
3. Ejecutá: el texto sale blanco sobre verde.
4. Mirá la pestaña *Sistema*: esta vez no hay ningún `int 10h` por letra.

#### Código inicial
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        mov     ax, ___              ; el segmento de la pantalla
        mov     es, ax
        xor     di, di                  ; la primera letra

        mov     si, texto
otra:
        lodsb                           ; AL = la letra (de DS:SI)
        test    al, al
        jz      fin
        mov     ah, 2Fh                 ; AH = blanco sobre verde
        ___                           ; las dos cosas a ES:DI
        jmp     otra
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

texto   db 'Esto no se lo pedi a nadie.', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Salida esperada
```
Esto no se lo pedi a nadie.
```

#### Estado esperado
```
punto 0 0 = 00AA00h
```

#### Solución
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        mov     ax, 0B800h              ; el segmento de la pantalla
        mov     es, ax
        xor     di, di                  ; la primera letra

        mov     si, texto
otra:
        lodsb                           ; AL = la letra (de DS:SI)
        test    al, al
        jz      fin
        mov     ah, 2Fh                 ; AH = blanco sobre verde
        stosw                           ; las dos cosas a ES:DI
        jmp     otra
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

texto   db 'Esto no se lo pedi a nadie.', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Al superarla
—Entonces no te necesito para escribir —le dice Nova a la Portera, y enseguida se arrepiente. La señora se ríe. —Claro que no, querida. **Nadie me necesita mucho tiempo.** Ese es mi trabajo.

#### Imagen
- La mano de luz de Nova apoyada en una pared negra; alrededor de los dedos aparecen letras blancas sobre verde.
- La Portera ríe con ternura; Gheco levanta el núcleo de bronce para que vea.

### Micro-misión R05-N02-P6 · Las flechas no son letras

```meta
lugar: El pasillo de las llaves
personajes: Nova del Despertar, Gheco
criatura: ogre
carta: AH = scancode | el código de la tecla física: arriba 48h, izquierda 4Bh, derecha 4Dh, abajo 50h
recompensa: xp 20, oro 20
```

#### Escena
Nova quiere caminar por la pantalla. Aprieta la flecha derecha y la estrella se queda donde está. —¿Por qué no me escucha?

#### Gheco sugiere
Una flecha no es ninguna letra, así que `AL` llega en 0. Lo que sirve es `AH`, el **código de la tecla**: derecha es `4Dh` e izquierda, `4Bh`.

El programa compara `al`, y por eso nunca coincide.

La estrella vive en la memoria de la pantalla, y `DI` dice dónde. Moverse una columna es sumar o restar **2**, porque cada letra ocupa dos bytes.

#### Desafío
Hacé que el programa mire el código de la tecla.

#### Pasos
1. Ejecutá: la estrella no se mueve.
2. En los dos `cmp`, cambiá `al` por `ah`.
3. Ejecutá: tres pasos a la derecha y uno a la izquierda.
4. Tocá la pantalla y movela vos con las flechas.

#### Código inicial
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        mov     ax, 0B800h
        mov     es, ax
        mov     di, 40                  ; fila 0, columna 20
dibujar:
        mov     word [es:di], 0E2Ah     ; una estrella amarilla
        xor     ah, ah
        int     16h                     ; esperar una tecla
        mov     word [es:di], 0720h     ; borrarla: un espacio
        cmp     al, 4Dh                 ; derecha?
        jne     .no_derecha
        add     di, 2
.no_derecha:
        cmp     al, 4Bh                 ; izquierda?
        jne     dibujar
        sub     di, 2
        jmp     dibujar

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Entrada
```
tecla derecha
tecla derecha
tecla derecha
tecla izquierda
```

#### Salida esperada
```
                      *
```

#### Solución
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        mov     ax, 0B800h
        mov     es, ax
        mov     di, 40                  ; fila 0, columna 20
dibujar:
        mov     word [es:di], 0E2Ah     ; una estrella amarilla
        xor     ah, ah
        int     16h                     ; esperar una tecla
        mov     word [es:di], 0720h     ; borrarla: un espacio
        cmp     ah, 4Dh                 ; derecha?
        jne     .no_derecha
        add     di, 2
.no_derecha:
        cmp     ah, 4Bh                 ; izquierda?
        jne     dibujar
        sub     di, 2
        jmp     dibujar

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Al superarla
La estrella va y viene por la pared. Nova la sigue con la vista, después con el cuerpo, y de golpe se da cuenta: está **caminando**. Tiene piernas otra vez.

#### Imagen
- Una estrella amarilla de texto camina por una pared negra dejando una estela; Nova del Despertar camina al lado, con las piernas recién aparecidas, de luz de amanecer.
- Gheco corre atrás.

### Micro-misión R05-N02-P7 · Esperar un latido

```meta
lugar: El pasillo de las llaves
personajes: Nova del Despertar, la Portera
carta: int 1Ah, AH = 0 | cuántos latidos lleva el reloj de la BIOS, en CX:DX: son 18,2 por segundo
recompensa: xp 20, oro 20
```

#### Escena
La llave 1Ah abre una puertita del tamaño de un libro. Adentro hay un corazón de relojería. *Tac. Tac. Tac.* —Dieciocho por segundo —dice la Portera—. Y dos de propina cada diez segundos. Nunca supe por qué.

#### Gheco sugiere
`int 1Ah` con `AH = 0` contesta en `DX` cuántos latidos van. Para esperar medio segundo:
1. se pregunta una vez y se guarda en `BX`;
2. se pregunta otra vez y se le resta lo guardado: eso es **cuánto pasó**;
3. si pasaron menos de 9, se vuelve a preguntar.

`jb` (*jump if below*, saltar si es menor) sirve para el paso 3. El `hlt` del medio hace dormir a la CPU hasta el próximo latido: sin él, preguntaría millones de veces al divino botón.

#### Desafío
Repetí la pregunta mientras hayan pasado menos de 9 latidos.

#### Pasos
1. Buscá el `cmp`: en lugar de `___`, poné `9`.
2. En el renglón de abajo, cambiá `___` por `jb      .otra`.
3. Ejecutá: los tres puntos salen de a uno, cada medio segundo.

#### Código inicial
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        mov     cx, 3                   ; tres puntos
punto:
        call    esperar
        mov     ax, 0E2Eh               ; AH = 0Eh, AL = '.'
        mov     bx, 7
        int     10h
        loop    punto
        mov     si, texto
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

esperar:                                ; medio segundo, mas o menos
        push    cx                      ; int 1Ah escribe en CX: se guarda
        xor     ah, ah
        int     1Ah                     ; DX = los latidos de ahora
        mov     bx, dx
.otra:
        hlt                             ; dormir hasta el proximo latido
        xor     ah, ah
        int     1Ah
        sub     dx, bx                  ; cuantos pasaron
        cmp     dx, ___                   ; ya son 9?
        ___
        pop     cx
        ret

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

texto   db ' buen dia.', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Salida esperada
```
... buen dia.
```

#### Solución
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        mov     cx, 3                   ; tres puntos
punto:
        call    esperar
        mov     ax, 0E2Eh               ; AH = 0Eh, AL = '.'
        mov     bx, 7
        int     10h
        loop    punto
        mov     si, texto
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

esperar:                                ; medio segundo, mas o menos
        push    cx                      ; int 1Ah escribe en CX: se guarda
        xor     ah, ah
        int     1Ah                     ; DX = los latidos de ahora
        mov     bx, dx
.otra:
        hlt                             ; dormir hasta el proximo latido
        xor     ah, ah
        int     1Ah
        sub     dx, bx                  ; cuantos pasaron
        cmp     dx, 9                   ; ya son 9?
        jb      .otra
        pop     cx
        ret

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

texto   db ' buen dia.', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Al superarla
Punto. Punto. Punto. —*Buen día* —lee la Portera, y se queda callada—. ¿Sabés que en todos estos años nadie me lo había dicho?

#### Imagen
- Una puertita abierta en la pared con un corazón de relojería de bronce que late; tres puntos de luz salen de él, uno detrás del otro.
- La Portera, emocionada, con una mano en el pecho; Nova le sonríe con un rostro todavía tenue.

### Micro-misión R05-N02-P8 · El Encargo del Gremio: el menú de la puerta

```meta
lugar: El pasillo de las llaves
personajes: Nova del Despertar, la Portera, Gheco
criatura: ogre
carta: int 19h | la BIOS vuelve a arrancar: lee otra vez el primer sector y salta a él
recompensa: xp 30, oro 30
```

#### Escena
Otro papelito del Gremio: *«Un menú. Una opción que salude y una que reinicie. Si aprietan cualquier otra cosa, que no pase nada.»*

#### Gheco sugiere
Un menú es un bucle: mostrar las opciones, esperar una tecla y comparar.

Ojo: la tecla `1` llega como la **letra** `'1'` (el 49), no como el número 1. Se compara con las comillas: `cmp al, '1'`.

Para reiniciar está **`int 19h`**, la llave que la Portera dijo que no tocaras. La BIOS vuelve a leer el sector y todo empieza de cero: se borra la pantalla y aparece otra vez el menú.

En la *Entrada*, la persona aprieta 7 (no hace nada), 2 (reinicia) y, con el menú nuevo, 1.

#### Desafío
Completá las dos opciones.

#### Pasos
1. Abajo de `int 16h`, escribí `cmp al, '1'` y, en el renglón que sigue, `je saludar`.
2. Después, `cmp al, '2'` y `je reiniciar`.
3. Abajo de la etiqueta `reiniciar:`, escribí `int 19h`.
4. Ejecutá: el menú se reinicia y después saluda.

#### Código inicial
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        mov     si, menu
        call    imprimir
elegir:
        xor     ah, ah
        int     16h                     ; AL = la tecla
        jmp     elegir                  ; cualquier otra: nada

saludar:
        mov     si, saludo
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

reiniciar:
        jmp     elegir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

menu    db '1) Saludar', 13, 10, '2) Reiniciar', 13, 10, 0
saludo  db 13, 10, 'Hola. Soy la que enciende.', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Entrada
```
escribir 7
escribir 2
esperar 1500
escribir 1
```

#### Salida esperada
```
1) Saludar
2) Reiniciar

Hola. Soy la que enciende.
```

#### Solución
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        mov     si, menu
        call    imprimir
elegir:
        xor     ah, ah
        int     16h                     ; AL = la tecla
        cmp     al, '1'
        je      saludar
        cmp     al, '2'
        je      reiniciar
        jmp     elegir                  ; cualquier otra: nada

saludar:
        mov     si, saludo
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

reiniciar:
        int     19h                     ; volver a empezar
        jmp     elegir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

menu    db '1) Saludar', 13, 10, '2) Reiniciar', 13, 10, 0
saludo  db 13, 10, 'Hola. Soy la que enciende.', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Al superarla
Todo se apaga y se vuelve a encender. Gheco chilla. Nova, en cambio, ni parpadea: empezó de cero, y **sabía exactamente qué hacer**.

—Muy bien —dice la Portera, y descuelga la llave más pesada, la **13h**—. Ahora sí. Vamos al depósito.

#### Imagen
- Un menú de dos opciones escrito con luz sobre la pared; Nova toca la segunda y todo alrededor se desarma en puntitos que vuelven a formarse.
- La Portera le muestra una llave grande con el número «13h».

## R05-N03 · Cargar más sectores: el programa en dos etapas

```meta
tipo: tema
criatura: troll
padre: R05-N02
precio: 0
temas: maq.arranque
usa: maq.interrupciones, maq.memoria, maq.direcciones
```

### Crónica

El depósito es un salón redondo. En las paredes hay cajones, miles, todos iguales y todos del mismo tamaño.

—Quinientos doce bytes cada uno —dice la Portera—. Yo abro **el primero** y nada más. Lo que haya en los otros, si te interesa, lo vas a buscar vos.

—¿Y qué hay en los otros?

—En general —dice la Portera—, un sistema operativo.

### Objetivos

Partir un programa en **dos etapas**: el sector de arranque lee del disco los sectores que siguen, los pone en la memoria y salta ahí. Reconocer cuándo la lectura falla, reintentar y dejar que fasm cuente cuántos sectores hay que leer.

### Antes de empezar

- El sector de arranque y la BIOS (`int 10h`, `int 16h`).
- La bandera de acarreo, `CF`, y los saltos `jc` y `jnc`.

### Explicación

#### Por qué dos etapas
El primer sector mide 512 bytes, y dos son la firma. No entra un sistema, ni un juego, ni casi nada. La solución es la misma en todo el mundo: el primer sector hace **una sola cosa**, traer el resto.

- **Etapa 1**: el sector de arranque. Lee y salta.
- **Etapa 2**: lo que viene después en el disco. Ahí hay lugar.

GRUB (el menú de Linux) y el arranque de Windows trabajan así.

#### Cómo se cuenta en un disco viejo
Un disquete es un disco que gira. Los datos están en círculos, y para encontrar un sector hacen falta tres números:

- **cilindro**: qué círculo, contando desde el borde (del 0 al 79);
- **cabeza**: de qué lado (0 o 1);
- **sector**: cuál, en ese círculo (**del 1 al 18**).

Cuidado con el último: cilindros y cabezas se cuentan desde 0, y los sectores, **desde 1**. El de arranque es el sector 1; el que sigue, el 2.

#### `int 13h`: leer del disco

| Registro | Qué se pone |
|---|---|
| `AH` | `02h`: leer |
| `AL` | cuántos sectores |
| `CH` | el cilindro |
| `CL` | el primer sector, contando desde 1 |
| `DH` | la cabeza |
| `DL` | **qué disco** |
| `ES:BX` | en qué lugar de la memoria dejarlo |

Al volver, `CF` dice cómo salió: 0, bien; 1, mal, y en `AH` queda el número del error.

#### El número del disco viene de regalo
Cuando la BIOS salta a tu programa, deja en **`DL`** el número del disco del que arrancó: 0 para un disquete, `80h` para el primer disco rígido. **Hay que guardarlo enseguida**, porque `DL` se usa para otras cosas.

#### A dónde lo ponemos
Justo a continuación: `7C00h + 512 = `**`7E00h`**. Así, las dos etapas quedan pegadas en la memoria, igual que en el disco.

En el archivo también: después de la firma se escribe `org 7E00h`, para que las etiquetas de la etapa 2 valgan la dirección donde van a estar.

#### Que cuente fasm
Si la etapa 2 crece, hay que leer más sectores. En vez de contar a mano:
```asm
SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```
- `$ - etapa2` es cuánto mide. Sumar 511 y dividir por 512 **redondea para arriba**: 513 bytes son 2 sectores.
- El `times` rellena el último, para que el disco tenga sectores enteros.

Aunque `SECTORES` está escrito al final, se puede usar arriba: fasm lee el archivo varias veces hasta que todo cierra.

### Código de ejemplo

```asm
format binary
use16

org 7C00h                               ; ===== etapa 1: el sector de arranque =====
inicio:
        xor     ax, ax
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h
        mov     [disco], dl             ; de que disco arrancamos: a guardarlo ya

        mov     ah, 02h                 ; leer
        mov     al, SECTORES            ; cuantos
        mov     ch, 0                   ; cilindro 0
        mov     cl, 2                   ; desde el sector 2
        mov     dh, 0                   ; cabeza 0
        mov     dl, [disco]
        mov     bx, 7E00h               ; a ES:BX = 0000:7E00h
        int     13h
        jc      error                   ; CF = 1: no se pudo
        jmp     etapa2
error:
        mov     si, t_error
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

disco   db 0
t_error db 'No pude leer el disco.', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

org 7E00h                               ; ===== etapa 2: aca hay lugar =====
etapa2:
        mov     si, t_bien
        call    imprimir
        jmp     fin

t_bien  db 'Etapa 2: vengo del segundo cajon.', 13, 10
        db 'Aca entra todo lo que quieras.', 0

SECTORES = ($ - etapa2 + 511) / 512     ; cuantos sectores ocupa
times SECTORES * 512 - ($ - etapa2) db 0
```

### Salida esperada

```
Etapa 2: vengo del segundo cajon.
Aca entra todo lo que quieras.
```

### ¿Para qué sirve?

Es la forma en que arranca todo lo que se enciende, no solo las PC: una consola, un teléfono o un router tienen un programita mínimo que solo sabe traer al siguiente. En inglés se llama *bootloader*, cargador de arranque.

### Errores habituales

**Troll: el sector 0.** No existe. Y con `CL = 1` se vuelve a leer el de arranque.

**Ogro: perder `DL`.** Cualquier cuenta que use `DX` lo pisa. Se guarda en el primer renglón.

**Ogro: leer de menos.** La primera parte anda y después la CPU se encuentra con ceros. Por eso cuenta fasm.

**Orco: `BX` y `org` que no coinciden.** El código queda en un lugar y las etiquetas dicen otro.

**Ogro: no mirar `CF`.** Si la lectura falló y saltás igual, ejecutás basura.

### Prueba del sello

- ¿Por qué un sistema no entra en el sector de arranque?
- ¿Qué número tiene el sector que sigue al de arranque?
- ¿Qué hay en `DL` cuando arranca el programa?
- ¿Cómo se sabe si `int 13h` pudo leer?
- ¿Qué cuenta hace `($ - etapa2 + 511) / 512`?

### Micro-misión R05-N03-P1 · El segundo cajón

```meta
lugar: El depósito de los cajones
personajes: Nova del Despertar, la Portera
criatura: troll
carta: int 13h, AH = 02h | leer sectores del disco: CL es el primero, contando desde 1
recompensa: xp 20, oro 20
```

#### Escena
Nova abre un cajón y encuentra su propia firma: `55 AA`. —Ese es el primero —dice la Portera—. Ese ya lo leí yo.

#### Gheco sugiere
En `CL` va el sector desde donde se empieza a leer. Los sectores se cuentan desde **1**, y el 1 es el de arranque: el que está corriendo ahora. La etapa 2 está en el que sigue.

Con `CL = 1` se trae otra copia del programa. Al saltar ahí, vuelve a leer, vuelve a saltar… y no termina nunca.

#### Desafío
Traé el sector que corresponde.

#### Pasos
1. Buscá `mov cl, ___`.
2. Poné `2`.
3. Ejecutá.
4. En la pestaña *Sistema*, buscá el `int 13h`: dice qué leyó y dónde lo dejó.

#### Código inicial
```asm
format binary
use16
org 7C00h                               ; ===== etapa 1 =====
inicio:
        xor     ax, ax
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h

        mov     ah, 02h                 ; leer sectores
        mov     al, 1                   ; uno
        mov     ch, 0                   ; cilindro 0
        mov     cl, ___                   ; desde que sector
        mov     dh, 0                   ; cabeza 0 (DL, el disco, ya viene puesto)
        mov     bx, 7E00h               ; dejarlo en 7E00h
        int     13h
        jmp     etapa2                  ; y saltar ahi

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

org 7E00h                               ; ===== etapa 2: el segundo sector =====
etapa2:
        mov     si, texto
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

texto   db 'Hola desde el segundo cajon.', 0

times 512-($-etapa2) db 0               ; completar el sector
```

#### Salida esperada
```
Hola desde el segundo cajon.
```

#### Solución
```asm
format binary
use16
org 7C00h                               ; ===== etapa 1 =====
inicio:
        xor     ax, ax
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h

        mov     ah, 02h                 ; leer sectores
        mov     al, 1                   ; uno
        mov     ch, 0                   ; cilindro 0
        mov     cl, 2                   ; desde que sector
        mov     dh, 0                   ; cabeza 0 (DL, el disco, ya viene puesto)
        mov     bx, 7E00h               ; dejarlo en 7E00h
        int     13h
        jmp     etapa2                  ; y saltar ahi

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

org 7E00h                               ; ===== etapa 2: el segundo sector =====
etapa2:
        mov     si, texto
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

texto   db 'Hola desde el segundo cajon.', 0

times 512-($-etapa2) db 0               ; completar el sector
```

#### Al superarla
El segundo cajón se abre con un crujido y sale una luz cálida. —*Hola desde el segundo cajón* —lee Gheco—. ¿Y en los demás qué hay? —Lo que vos pongas —dice la Portera.

#### Imagen
- Un salón circular con miles de cajones iguales; el segundo está abierto y de él sale una luz cálida y un cartel que flota.
- Nova del Despertar (piernas, brazos y torso visibles, de luz de amanecer con traje oscuro) se asoma; la Portera señala con una llave.

### Micro-misión R05-N03-P2 · El papelito que se pierde

```meta
lugar: El depósito de los cajones
personajes: Nova del Despertar, Gheco
criatura: ogre
carta: mov [disco], dl | la BIOS deja en DL de qué disco arrancaste: se guarda antes de tocar DX
recompensa: xp 20, oro 20
```

#### Escena
—¿De qué depósito era esto? —pregunta Nova. Tenía el número anotado en la mano. Usó esa mano para otra cosa, y se borró.

#### Gheco sugiere
`DL` es la mitad de abajo de `DX`. Este programa usa `DH` y `DL` para poner el cursor en la fila 2, columna 10… y con eso **pisa el número del disco**. Después le pide a la BIOS que lea del disco 10, que no existe.

Se arregla guardándolo en una variable **apenas arranca**, y volviéndolo a poner justo antes de leer.

#### Desafío
Guardá el número del disco y usalo al leer.

#### Pasos
1. Ejecutá y leé el mensaje. En *Sistema*, mirá qué disco pidió.
2. Abajo de `; [1]`, escribí `mov     [disco], dl`.
3. Abajo de `; [2]`, escribí `mov     dl, [disco]`.
4. Ejecutá de nuevo.

#### Código inicial
```asm
format binary
use16
org 7C00h                               ; ===== etapa 1 =====
inicio:
        xor     ax, ax
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h
        ; [1] guardar el numero del disco

        mov     ax, 3                   ; limpiar la pantalla
        int     10h
        mov     ah, 02h                 ; el cursor a la fila 2, columna 10
        mov     bh, 0
        mov     dh, 2
        mov     dl, 10
        int     10h

        mov     ax, 0201h               ; AH = 02h (leer), AL = 1 sector
        mov     cx, 0002h               ; CH = cilindro 0, CL = sector 2
        mov     dh, 0                   ; cabeza 0
        ; [2] de que disco
        mov     bx, 7E00h
        int     13h
        jnc     etapa2                  ; CF = 0: salio bien
        mov     si, t_error
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

disco   db 0
t_error db 'Ese disco no existe.', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

org 7E00h                               ; ===== etapa 2 =====
etapa2:
        mov     si, texto
        call    imprimir
        jmp     fin

texto   db 'El papelito, en el bolsillo.', 0

times 512-($-etapa2) db 0
```

#### Salida esperada
```
          El papelito, en el bolsillo.
```

#### Solución
```asm
format binary
use16
org 7C00h                               ; ===== etapa 1 =====
inicio:
        xor     ax, ax
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h
        ; [1] guardar el numero del disco
        mov     [disco], dl

        mov     ax, 3                   ; limpiar la pantalla
        int     10h
        mov     ah, 02h                 ; el cursor a la fila 2, columna 10
        mov     bh, 0
        mov     dh, 2
        mov     dl, 10
        int     10h

        mov     ax, 0201h               ; AH = 02h (leer), AL = 1 sector
        mov     cx, 0002h               ; CH = cilindro 0, CL = sector 2
        mov     dh, 0                   ; cabeza 0
        ; [2] de que disco
        mov     dl, [disco]
        mov     bx, 7E00h
        int     13h
        jnc     etapa2                  ; CF = 0: salio bien
        mov     si, t_error
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

disco   db 0
t_error db 'Ese disco no existe.', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

org 7E00h                               ; ===== etapa 2 =====
etapa2:
        mov     si, texto
        call    imprimir
        jmp     fin

texto   db 'El papelito, en el bolsillo.', 0

times 512-($-etapa2) db 0
```

#### Al superarla
—Lo primero que me dan, lo guardo —dice Nova. Gheco asiente y mete el núcleo de bronce en el bolsillito de su mochila, por las dudas.

#### Imagen
- Nova del Despertar guarda un papelito de luz con el número «0» en un bolsillo del traje; en la otra mano, garabatos borroneados.
- Gheco guarda el núcleo de bronce en una mochilita.

### Micro-misión R05-N03-P3 · El cajón que no está

```meta
lugar: El depósito de los cajones
personajes: Nova del Despertar, la Portera, Gheco
criatura: orc
carta: jc | salta si CF = 1: así avisa la BIOS que no pudo leer
recompensa: xp 20, oro 20
```

#### Escena
Nova tira de un cajón que no existe, y **abre igual**. Adentro no hay nada. Ni fondo. —Fijate antes de saltar —dice la Portera, agarrándola del cinturón.

#### Gheco sugiere
Este programa le pide a la BIOS el sector 40. En un círculo del disquete hay 18: la lectura falla. La BIOS lo avisa prendiendo **`CF`**, la bandera de acarreo.

Si nadie la mira, el programa salta a `7E00h` igual, y ahí no hay nada.

**`jc`** es *jump if carry*, saltar si hay acarreo. Va justo abajo del `int 13h`, antes de que otra orden cambie las banderas.

#### Desafío
Si la lectura falló, saltá a `error`.

#### Pasos
1. Ejecutá y mirá a dónde va a parar la CPU.
2. Entre `int 13h` y `jmp 7E00h`, agregá `jc      error`.
3. Ejecutá de nuevo.

#### Código inicial
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        mov     ax, 0201h               ; leer 1 sector
        mov     cx, 0028h               ; cilindro 0, sector 40
        mov     dh, 0
        mov     bx, 7E00h
        int     13h
        jmp     7E00h
error:
        mov     si, t_error
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

t_error db 'No esta ese cajon. Aviso, y no salto.', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Salida esperada
```
No esta ese cajon. Aviso, y no salto.
```

#### Solución
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        mov     ax, 0201h               ; leer 1 sector
        mov     cx, 0028h               ; cilindro 0, sector 40
        mov     dh, 0
        mov     bx, 7E00h
        int     13h
        jc      error                   ; CF = 1: no se pudo
        jmp     7E00h
error:
        mov     si, t_error
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

t_error db 'No esta ese cajon. Aviso, y no salto.', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Al superarla
—Saltar es fácil —dice la Portera—. Lo que distingue a una buena cargadora es que **antes mira**.

#### Imagen
- Un cajón abierto que da a un vacío negro sin fondo; la Portera sostiene a Nova del cinturón justo a tiempo.
- Una lucecita roja (CF) parpadea al lado del cajón.

### Micro-misión R05-N03-P4 · Que cuente la máquina

```meta
lugar: El depósito de los cajones
personajes: Nova del Despertar, Gheco
criatura: ogre
carta: ($ - etapa2 + 511) / 512 | cuántos sectores ocupa la etapa 2, redondeando para arriba
recompensa: xp 20, oro 20
```

#### Escena
Nova saca la historia del cajón y la lee en voz alta. En la mitad de una palabra, se corta. —¿Y el final? —En el **otro** cajón —dice Gheco.

#### Gheco sugiere
La etapa 2 tiene un dibujo grande y mide más de 512 bytes: ocupa dos sectores. Alguien dejó escrito `SECTORES = 1`, y el resto nunca se lee.

Se podría poner un 2, pero mañana el programa crece y volvemos a lo mismo. Mejor que cuente fasm:
- `$ - etapa2`: cuánto mide;
- `+ 511` y `/ 512`: redondea **para arriba**, porque un pedacito de sector también es un sector.

La división de fasm es entera: 700 / 512 = 1. Con el 511 sumado, 1211 / 512 = 2.

#### Desafío
Reemplazá el 1 por la cuenta.

#### Pasos
1. Ejecutá: falta la firma de abajo.
2. En el renglón de `SECTORES`, borrá el `1` y escribí `($ - etapa2 + 511) / 512`.
3. Ejecutá de nuevo.

#### Código inicial
```asm
format binary
use16
org 7C00h                               ; ===== etapa 1 =====
inicio:
        xor     ax, ax
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h
        mov     ah, 02h
        mov     al, SECTORES            ; cuantos: lo dice el ultimo renglon
        mov     cx, 0002h
        mov     dh, 0
        mov     bx, 7E00h
        int     13h
        jc      fin
        jmp     etapa2
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

org 7E00h                               ; ===== etapa 2 =====
etapa2:
        mov     si, dibujo
        call    imprimir
        mov     si, firma               ; esto cae en el segundo sector
        call    imprimir
        jmp     fin

dibujo  db '             .  *        .        *   .', 13, 10
        db '       *         ___________           .', 13, 10
        db '   .           /             \     *', 13, 10
        db '        .     |   EL DEPOSITO  |        .', 13, 10
        db '    *         |  [ ] [ ] [ ]   |   .', 13, 10
        db '              |  [ ] [ ] [ ]   |       *', 13, 10
        db '      .       |  [ ] [x] [ ]   |', 13, 10
        db '              |  [ ] [ ] [ ]   |   .', 13, 10
        db '   *     .    |________________|        *', 13, 10
        db '  ____________________________________________', 13, 10
        db '  ', 13, 10
        db '  EL DEPOSITO DE LA PUERTA DEL DESPERTAR', 13, 10
        db '  Se abre un cajon por vez, y siempre se mira antes de saltar.', 13, 10
        db '  Cada cajon guarda quinientos doce bytes.', 13, 10, 0
firma   db '  Este renglon estaba en el otro cajon.', 0

SECTORES = 1     ; cuantos sectores ocupa la etapa 2
times ($ - etapa2 + 511) / 512 * 512 - ($ - etapa2) db 0
```

#### Salida esperada
```
             .  *        .        *   .
       *         ___________           .
   .           /             \     *
        .     |   EL DEPOSITO  |        .
    *         |  [ ] [ ] [ ]   |   .
              |  [ ] [ ] [ ]   |       *
      .       |  [ ] [x] [ ]   |
              |  [ ] [ ] [ ]   |   .
   *     .    |________________|        *
  ____________________________________________

  EL DEPOSITO DE LA PUERTA DEL DESPERTAR
  Se abre un cajon por vez, y siempre se mira antes de saltar.
  Cada cajon guarda quinientos doce bytes.
  Este renglon estaba en el otro cajon.
```

#### Solución
```asm
format binary
use16
org 7C00h                               ; ===== etapa 1 =====
inicio:
        xor     ax, ax
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h
        mov     ah, 02h
        mov     al, SECTORES            ; cuantos: lo dice el ultimo renglon
        mov     cx, 0002h
        mov     dh, 0
        mov     bx, 7E00h
        int     13h
        jc      fin
        jmp     etapa2
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

org 7E00h                               ; ===== etapa 2 =====
etapa2:
        mov     si, dibujo
        call    imprimir
        mov     si, firma               ; esto cae en el segundo sector
        call    imprimir
        jmp     fin

dibujo  db '             .  *        .        *   .', 13, 10
        db '       *         ___________           .', 13, 10
        db '   .           /             \     *', 13, 10
        db '        .     |   EL DEPOSITO  |        .', 13, 10
        db '    *         |  [ ] [ ] [ ]   |   .', 13, 10
        db '              |  [ ] [ ] [ ]   |       *', 13, 10
        db '      .       |  [ ] [x] [ ]   |', 13, 10
        db '              |  [ ] [ ] [ ]   |   .', 13, 10
        db '   *     .    |________________|        *', 13, 10
        db '  ____________________________________________', 13, 10
        db '  ', 13, 10
        db '  EL DEPOSITO DE LA PUERTA DEL DESPERTAR', 13, 10
        db '  Se abre un cajon por vez, y siempre se mira antes de saltar.', 13, 10
        db '  Cada cajon guarda quinientos doce bytes.', 13, 10, 0
firma   db '  Este renglon estaba en el otro cajon.', 0

SECTORES = ($ - etapa2 + 511) / 512     ; cuantos sectores ocupa la etapa 2
times ($ - etapa2 + 511) / 512 * 512 - ($ - etapa2) db 0
```

#### Al superarla
La historia sale entera, con final y todo. —Contar a mano es divertido una vez —dice Nova—. Después, que cuente la que no se equivoca.

#### Imagen
- Dos cajones abiertos, uno al lado del otro; de cada uno sale media hoja de luz, y las dos mitades se juntan formando el dibujo de una torre de cajones.
- Gheco cuenta con los dedos; Nova señala un ábaco que se mueve solo.

### Micro-misión R05-N03-P5 · La mudanza

```meta
lugar: El depósito de los cajones
personajes: Nova del Despertar, Sinapsis, Gheco
criatura: orc
carta: ES:BX = org | la etapa 2 se deja en la misma dirección que dice su org
recompensa: xp 20, oro 20
```

#### Escena
El segundo cajón llegó bien. Pero cuando Nova abre la caja, cada cosa está corrida de lugar. —*La caja dice una dirección y la casa queda en otra* —dice el núcleo de bronce.

#### Gheco sugiere
Hay dos números que tienen que ser **el mismo**:
- `BX`, el lugar donde `int 13h` deja los sectores;
- el `org` de la etapa 2, el lugar que fasm usa para calcular sus etiquetas.

Acá `org` dice `8000h` y los datos caen en `7E00h`. El `jmp etapa2` salta a `8000h`, donde no hay nada.

Las dos son direcciones buenas: están libres. Elegimos `7E00h`, pegada a la etapa 1, así las dos quedan juntas.

#### Desafío
Hacé que el `org` de la etapa 2 coincida con el lugar donde se carga.

#### Pasos
1. Ejecutá y mirá qué pasa.
2. Compará `mov bx, 7E00h` con el segundo `org`.
3. Cambiá `org 8000h` por `org 7E00h`.
4. Ejecutá de nuevo.

#### Código inicial
```asm
format binary
use16
org 7C00h                               ; ===== etapa 1 =====
inicio:
        xor     ax, ax
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h
        mov     ax, 0201h
        mov     cx, 0002h
        mov     dh, 0
        mov     bx, 7E00h               ; los datos van a 0000:7E00h
        int     13h
        jc      fin
        jmp     etapa2
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

org 8000h                               ; ===== etapa 2 =====
etapa2:
        mov     si, texto
        call    imprimir
        jmp     fin

texto   db 'La caja y la casa: misma direccion.', 0

times 512-($-etapa2) db 0
```

#### Salida esperada
```
La caja y la casa: misma direccion.
```

#### Solución
```asm
format binary
use16
org 7C00h                               ; ===== etapa 1 =====
inicio:
        xor     ax, ax
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h
        mov     ax, 0201h
        mov     cx, 0002h
        mov     dh, 0
        mov     bx, 7E00h               ; los datos van a 0000:7E00h
        int     13h
        jc      fin
        jmp     etapa2
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

org 7E00h                               ; ===== etapa 2 =====
etapa2:
        mov     si, texto
        call    imprimir
        jmp     fin

texto   db 'La caja y la casa: misma direccion.', 0

times 512-($-etapa2) db 0
```

#### Al superarla
Todo encaja. Nova respira hondo, y se da cuenta de que **respira**: el pecho se le encendió, con un puntito cálido en el medio, donde antes estaba su núcleo.

#### Imagen
- Una caja de mudanza de luz con la etiqueta «7E00h» entra justa en un hueco con el mismo número.
- Nova del Despertar con una mano en el pecho, donde se enciende un núcleo naranja y rosa; Gheco la mira con la boca abierta.

### Micro-misión R05-N03-P6 · Tres intentos

```meta
lugar: El depósito de los cajones
personajes: Nova del Despertar, la Portera
criatura: ogre
carta: int 13h, AH = 0 | reinicia el disco: se hace antes de volver a intentar una lectura
recompensa: xp 20, oro 20
```

#### Escena
Un cajón se traba. Nova tira una vez y suspira. —¿Una sola vez? —dice la Portera—. Yo, en este trabajo, **tiro tres**.

#### Gheco sugiere
En un disquete de verdad, la primera lectura muchas veces falla: el motor todavía no gira a la velocidad justa. Por eso los cargadores lo intentan tres veces.

La receta:
1. un contador en 3 (acá, `BP`, que `int 13h` no toca);
2. leer; si salió bien, seguir;
3. si no, `AH = 0` e `int 13h`, que acomoda la cabeza del disco, y otra vez.

`dec bp` resta 1 y deja `ZF` prendida al llegar a 0. **`jnz`** es saltar si **no** dio cero: todavía quedan intentos.

El sector que se pide acá no existe, así vemos los tres intentos: cada uno escribe un punto.

#### Desafío
Volvé a intentar mientras queden intentos.

#### Pasos
1. Abajo de `; acomodar el disco`, escribí `xor     ah, ah` y, en otro renglón, `int     13h`.
2. Cambiá los `___` por `dec     bp` y `jnz     intentar`.
3. Ejecutá: tres puntos, y después se rinde.

#### Código inicial
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        mov     bp, 3                   ; tres intentos
intentar:
        mov     ax, 0E2Eh               ; un punto por intento
        mov     bx, 7
        int     10h
        mov     ax, 0201h               ; leer 1 sector
        mov     cx, 0028h               ; el sector 40: no existe
        mov     dx, 0                   ; cabeza 0, disco 0
        mov     bx, 7E00h
        int     13h
        jnc     bien
        ; acomodar el disco
        ___                      ; uno menos
        ___                ; quedan?
        mov     si, t_mal
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir
bien:
        jmp     7E00h

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

t_mal   db ' Ya probe tres veces. No esta.', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Salida esperada
```
... Ya probe tres veces. No esta.
```

#### Solución
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        mov     bp, 3                   ; tres intentos
intentar:
        mov     ax, 0E2Eh               ; un punto por intento
        mov     bx, 7
        int     10h
        mov     ax, 0201h               ; leer 1 sector
        mov     cx, 0028h               ; el sector 40: no existe
        mov     dx, 0                   ; cabeza 0, disco 0
        mov     bx, 7E00h
        int     13h
        jnc     bien
        ; acomodar el disco
        xor     ah, ah
        int     13h
        dec     bp                      ; uno menos
        jnz     intentar                ; quedan?
        mov     si, t_mal
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir
bien:
        jmp     7E00h

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

t_mal   db ' Ya probe tres veces. No esta.', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Al superarla
—Una vez es apuro —dice la Portera—. Tres es insistir. **Cuatro ya es terquedad.**

#### Imagen
- La Portera tira de un cajón trabado con un pie apoyado en la pared; tres puntos de luz flotan arriba, contando.
- Nova del Despertar se ríe, lista para ayudar.

### Micro-misión R05-N03-P7 · El Encargo del Gremio: el inventario

```meta
lugar: El depósito de los cajones
personajes: Nova del Despertar, la Portera, Gheco
carta: SECTORES | una constante de fasm la conocen las dos etapas: está en el mismo archivo
recompensa: xp 30, oro 30
```

#### Escena
Papelito nuevo: *«Que la segunda etapa diga cuántos cajones hicieron falta. Y que el número salga solo.»*

#### Gheco sugiere
`SECTORES` no es una variable: es una **constante**. fasm la calcula al armar el programa y, donde la nombrás, pone el número. Las dos etapas la conocen porque están en el mismo archivo.

Para mostrarla hay que pasarla a letra, como con las teclas: sumarle `'0'`. fasm puede hacer también esa cuenta: `mov al, SECTORES + '0'`.

`rb 700` en un disco ocuparía lugar sin datos; acá usamos `times 700 db 0` para que la etapa 2 sea grande de verdad.

#### Desafío
Terminá la etapa 1 (leer y saltar) y mostrá en la etapa 2 cuántos sectores se leyeron.

#### Pasos
1. En la etapa 1, abajo de `; leer`, completá: `mov al, SECTORES`, `mov cx, 0002h`, `mov dh, 0`, `mov bx, 7E00h` e `int 13h`.
2. Agregá `jc fin` y `jmp etapa2`.
3. En la etapa 2, en `mov al, ___`, poné `SECTORES + '0'`.
4. Ejecutá: tienen que ser 2.
5. Cambiá el 700 por 1500 y volvé a ejecutar: el número cambia solo. Dejalo en 700 para que coincida.

#### Código inicial
```asm
format binary
use16
org 7C00h                               ; ===== etapa 1 =====
inicio:
        xor     ax, ax
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h

        mov     ah, 02h                 ; leer
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

org 7E00h                               ; ===== etapa 2 =====
etapa2:
        mov     si, texto
        call    imprimir
        mov     al, ___        ; el numero, hecho letra
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     fin

texto   db 'Cajones abiertos: ', 0
        times 700 db 0                  ; la carga: cambiala y mira el numero

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Salida esperada
```
Cajones abiertos: 2
```

#### Solución
```asm
format binary
use16
org 7C00h                               ; ===== etapa 1 =====
inicio:
        xor     ax, ax
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h

        mov     ah, 02h                 ; leer
        mov     al, SECTORES            ; cuantos
        mov     cx, 0002h               ; cilindro 0, desde el sector 2
        mov     dh, 0                   ; cabeza 0
        mov     bx, 7E00h               ; a donde
        int     13h
        jc      fin
        jmp     etapa2
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

org 7E00h                               ; ===== etapa 2 =====
etapa2:
        mov     si, texto
        call    imprimir
        mov     al, SECTORES + '0'        ; el numero, hecho letra
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     fin

texto   db 'Cajones abiertos: ', 0
        times 700 db 0                  ; la carga: cambiala y mira el numero

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Al superarla
La Portera cierra el último cajón y se queda mirando a Nova. Ya casi no hace falta la luz del guantelete para verla.

—Hasta acá sé yo —dice, y le da el manojo entero—. En la puerta que sigue, **mis llaves no abren**.

Al fondo del depósito hay una puerta sin cerradura. Detrás, algo respira. Muy lento. Muy grande.

#### Imagen
- La Portera entrega a Nova el manojo completo de llaves; al fondo del depósito, una puerta lisa, enorme y sin cerradura, con una rendija de luz roja.
- Una sombra gigantesca con casco se adivina detrás de la rendija.

## R05-N04 · Modo protegido: el salto de 16 a 32 bits

```meta
tipo: tema
criatura: orc
padre: R05-N03
precio: 0
temas: maq.arranque, maq.modo-protegido
usa: maq.memoria, maq.direcciones, maq.numeracion
```

### Crónica

La puerta no tiene cerradura porque no hace falta: no se abre con una llave, sino **siendo otra cosa**.

—Yo hablo en 16 bits —dice la Portera—. Del otro lado se habla en 32. Si cruzo, no me entiende nadie. Y si cruzás vos, no me vas a poder llamar más.

Nova le devuelve el manojo de llaves.

—Quedátelo —dice la señora—. Mañana alguien va a prender esta máquina. Y yo voy a ser, otra vez, la primera en despertarme.

Le acomoda un mechón de luz detrás de la oreja, y se va en pantuflas por el pasillo.

### Objetivos

Pasar la CPU de modo real a **modo protegido**: destrabar la línea A20, preparar la GDT, prender el bit PE de `CR0` y hacer el salto lejano. Escribir en la pantalla sin la BIOS y entender por qué hay que apagar las interrupciones.

### Antes de empezar

- El sector de arranque y la memoria de la pantalla de texto (`B8000h`).
- Bits, hexadecimal, `and` y `or`.

### Explicación

#### Por qué hay modos
En 1978, el 8086 trabajaba con 16 bits y 1 MB de memoria. En 1985 llegó el 386, con 32 bits y 4 GB. Para que los programas viejos siguieran andando, Intel decidió que la CPU **arrancara haciéndose pasar por un 8086**, y que el programa le avisara cuando quisiera usar todo lo demás.

Cuarenta años después, sigue igual. Tu PC de hoy arranca así.

| Modo | Bits | Memoria | Quién protege |
|---|---|---|---|
| Real | 16 | 1 MB | nadie |
| **Protegido** | 32 | 4 GB | la CPU, con una tabla de permisos |
| Largo | 64 | muchísima | la CPU, con páginas (nodo que viene) |

#### El anillo 0
En modo protegido, la CPU le da a cada programa un nivel de permiso, del 0 al 3: son los **anillos**. En el **anillo 0** se puede todo: hablar con los discos, cambiar la memoria, apagar la máquina. Ahí vive el núcleo del sistema operativo. Los programas comunes van en el 3, y si intentan algo de eso, la CPU los frena.

Nosotros arrancamos la máquina: estamos en el anillo 0.

#### Los cinco pasos

**1 · La línea A20.** En el 8086, la memoria «daba la vuelta»: después del último byte del primer mega venía otra vez el primero. Algunos programas usaban eso, y para no romperlos, la PC mantiene **trabado** el cable número 20 de las direcciones. Con ese cable en 0, la mitad de la memoria no se alcanza. Se destraba con el puerto `92h`: su bit 1.

**2 · La GDT.** (*Global Descriptor Table*, tabla global de descriptores.) En modo protegido, un segmento deja de ser un número que se multiplica por 16: pasa a ser **la fila de una tabla**. Cada fila mide 8 bytes y dice dónde empieza el segmento, hasta dónde llega y para qué sirve.

| Fila | Número que se usa | Qué es |
|---|---|---|
| 0 | `00h` | vacía: es obligatoria |
| 1 | `08h` | **código**: se puede ejecutar |
| 2 | `10h` | **datos**: se puede leer y escribir |

El número que se pone en `CS`, `DS` y los demás se llama **selector**, y es la posición de la fila en bytes: 0, 8, 16 (`10h`). Las dos filas nuestras abarcan los 4 GB enteros: así, los segmentos dejan de molestar.

**`lgdt`** (*load GDT*) le dice a la CPU dónde está la tabla. Lee 6 bytes: cuánto mide **menos 1**, y dónde empieza.

**3 · Apagar las interrupciones.** Con `cli`. El reloj interrumpe 18 veces por segundo, y quien lo atendía era la BIOS, que en 32 bits ya no sirve.

**4 · Prender PE.** `CR0` es un **registro de control**: cada bit prende una función de la CPU. El bit 0 se llama **PE** (*Protection Enable*). No se puede tocar directo: se copia a `EAX`, se prende el bit y se devuelve.

**5 · El salto lejano.** Al prender PE, la CPU ya está en modo protegido, pero `CS` sigue con lo viejo. Un **salto lejano** cambia las dos cosas juntas, el segmento y la dirección:
```asm
        jmp     8:protegido             ; CS = la fila 08h, y saltar a protegido
```
Lo que sigue se escribe después de `use32`, para que fasm arme órdenes de 32 bits.

#### Sin la BIOS
Del otro lado no hay `int 10h`. Para escribir, la memoria de la pantalla, que está en **`0B8000h`**. Como los segmentos abarcan todo desde 0, se usa la dirección completa.

#### La triple falta
Si algo sale mal, la CPU busca a quién avisarle. Si no hay nadie, avisa que eso también salió mal. Y si tampoco hay nadie para eso, se rinde: se llama **triple falta**, y la PC se reinicia de golpe, sin mensaje. Así se ve un error acá abajo.

En el tablero la frenamos y te decimos por qué fue. Es una ventaja enorme: en una PC de verdad, solo verías la pantalla parpadear.

### Código de ejemplo

```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; [1] destrabar la linea A20
        or      al, 2
        out     92h, al
        cli                             ; [2] que nadie interrumpa
        lgdt    [gdtr]                  ; [3] aca esta la tabla de segmentos
        mov     eax, cr0                ; [4] prender PE, el bit 0 de CR0
        or      eax, 1
        mov     cr0, eax
        jmp     8:protegido             ; [5] el salto que cambia el modo

use32                                   ; desde aca, ordenes de 32 bits
protegido:
        mov     ax, 10h                 ; [6] los segmentos de datos: la fila 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h             ; y una pila nueva

        mov     esi, texto
        mov     edi, 0B8000h            ; la pantalla, con su direccion completa
        mov     ah, 0Eh                 ; amarillo sobre negro
        call    escribir
fin:
        hlt                             ; con cli puesto, no despierta nunca
        jmp     fin

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb
        test    al, al
        jz      .fin
        stosw                           ; la letra y su color, de una vez
        jmp     escribir
.fin:   ret

texto   db 'Modo protegido. 32 bits. Sin BIOS.', 0

gdt:
        dq 0                            ; 00h: la fila nula, obligatoria
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits, los 4 GB
        dq 00CF92000000FFFFh            ; 10h: datos, los 4 GB
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1            ; cuanto mide, menos 1
        dd gdt                          ; donde esta

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

### Salida esperada

```
Modo protegido. 32 bits. Sin BIOS.
```

Corrélo paso a paso y mirá la solapa **Anillo 0**: muestra el modo, los bits de `CR0` y las filas de la GDT.

### ¿Para qué sirve?

Estos cinco pasos están, casi iguales, en Linux, en Windows y en cualquier sistema para PC. Y la idea del anillo 0 es la razón por la que un programa que falla **no tira abajo toda la máquina**: el núcleo está del otro lado de una pared que cuida la propia CPU.

### Errores habituales

**Orco: el tamaño de la GDT.** Es cuánto mide **menos 1**. Si te quedás corto, la última fila no existe.

**Orco: olvidar el salto lejano.** Prender PE no alcanza: sin el salto, la CPU sigue leyendo órdenes de 16 bits.

**Ogro: los segmentos de datos.** Después del salto, `DS`, `ES` y `SS` tienen los números viejos. Van todos a `10h`.

**Troll: `int 10h` en 32 bits.** La BIOS no está. Triple falta.

**Ogro: olvidar `cli`.** Anda un ratito… hasta el primer latido del reloj.

### Prueba del sello

- ¿Por qué una PC de hoy arranca en 16 bits?
- ¿Qué es un selector, y por qué el de datos es `10h`?
- ¿Qué bit de `CR0` hay que prender?
- ¿Para qué hace falta el salto lejano?
- ¿Qué es una triple falta?

### Micro-misión R05-N04-P1 · El cable trabado

```meta
lugar: La puerta sin cerradura
personajes: Nova del Despertar, Gheco, Sinapsis
criatura: orc
carta: puerto 92h, bit 1 | destraba la línea A20, para llegar a toda la memoria
recompensa: xp 20, oro 20
```

#### Escena
Frente a la puerta hay veinte cables que bajan del techo, uno por cada pedacito de una dirección. El siguiente, el A20, está **atado con un piolín**.

—*Lo ataron en 1984* —dice el núcleo de bronce—. *Nadie se animó a sacarlo.*

#### Gheco sugiere
Un **puerto** es una dirección para hablar con los aparatos, no con la memoria. Se lee con `in` y se escribe con `out`.

En el puerto `92h`, el bit 1 maneja la línea **A20**. Los otros bits hacen otras cosas (¡el 0 reinicia la máquina!), así que no se pisan:
1. se lee lo que hay: `in al, 92h`;
2. se prende solo el bit 1, que vale 2: `or al, 2`;
3. se devuelve: `out 92h, al`.

#### Desafío
Destrabá la línea A20.

#### Pasos
1. En el `___` del medio, escribí `or      al, 2`.
2. En el de abajo, `out     92h, al`.
3. Ejecutá y mirá la solapa *Anillo 0*: A20 tiene que quedar en 1.

#### Código inicial
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        in      al, 92h                 ; que hay en el puerto
        ___                   ; prender el bit 1, sin tocar los demas
        ___                 ; y devolverlo

        mov     si, texto
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

texto   db 'El cable 20 esta suelto.', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Salida esperada
```
El cable 20 esta suelto.
```

#### Estado esperado
```
A20 = 1
```

#### Solución
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa

        in      al, 92h                 ; que hay en el puerto
        or      al, 2                   ; prender el bit 1, sin tocar los demas
        out     92h, al                 ; y devolverlo

        mov     si, texto
        call    imprimir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

imprimir:                               ; SI = un texto terminado en 0
        lodsb                           ; AL = la letra, y SI avanza
        test    al, al
        jz      .fin
        mov     ah, 0Eh
        mov     bx, 7
        int     10h
        jmp     imprimir
.fin:   ret

texto   db 'El cable 20 esta suelto.', 0

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Al superarla
El piolín se corta. Detrás de la puerta, la oscuridad se vuelve **el doble de grande**.

#### Imagen
- Veintiún cables luminosos bajan del techo; el último está atado con un piolín viejo que Nova del Despertar corta con dos dedos.
- Gheco sostiene en alto el núcleo de bronce, que ilumina el cable.

### Micro-misión R05-N04-P2 · La tabla de permisos

```meta
lugar: La puerta sin cerradura
personajes: Nova del Despertar, Gheco
criatura: orc
carta: lgdt [gdtr] | le dice a la CPU cuánto mide (menos 1) y dónde está la tabla de segmentos
recompensa: xp 20, oro 20
```

#### Escena
En la puerta hay una planilla clavada, con tres renglones. El primero está en blanco. —Ese siempre está en blanco —dice Gheco—. No me preguntes.

#### Gheco sugiere
La GDT tiene tres filas de 8 bytes: 24 bytes. A `lgdt` se le pasa cuánto mide **menos 1**, o sea, la posición del último byte: 23.

Acá alguien puso 7. Eso dice «la tabla termina en el byte 7», o sea que solo existe la fila vacía. Cuando el salto pide la fila `08h`, la CPU contesta que esa fila no existe. Como no hay nadie que atienda el error, **triple falta**.

Mejor que contar a mano: `gdt_fin - gdt - 1`.

#### Desafío
Poné el tamaño correcto de la tabla.

#### Pasos
1. Ejecutá y leé el mensaje de la triple falta.
2. Abajo de `gdtr:`, borrá el `7` y escribí `gdt_fin - gdt - 1`.
3. Ejecutá de nuevo.

#### Código inicial
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; [1] destrabar la linea A20
        or      al, 2
        out     92h, al
        cli                             ; [2] que nadie interrumpa
        lgdt    [gdtr]                  ; [3] aca esta la tabla de segmentos
        mov     eax, cr0                ; [4] prender PE, el bit 0 de CR0
        or      eax, 1
        mov     cr0, eax
        jmp     8:protegido             ; [5] el salto que cambia el modo

use32                                   ; desde aca, ordenes de 32 bits
protegido:
        mov     ax, 10h                 ; [6] los segmentos de datos: la fila 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h             ; y una pila nueva
        mov     esi, texto
        mov     edi, 0B8000h
        mov     ah, 0Eh
        call    escribir
fin:
        hlt                             ; con cli puesto, no despierta nunca
        jmp     fin

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb
        test    al, al
        jz      .fin
        stosw                           ; la letra y su color, de una vez
        jmp     escribir
.fin:   ret

texto   db 'Tres filas. La primera, vacia.', 0

gdt:
        dq 0                            ; 00h: la fila nula, obligatoria
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits, los 4 GB
        dq 00CF92000000FFFFh            ; 10h: datos, los 4 GB
gdt_fin:
gdtr:
        dw 7            ; cuanto mide, menos 1
        dd gdt                          ; donde esta

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Salida esperada
```
Tres filas. La primera, vacia.
```

#### Solución
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; [1] destrabar la linea A20
        or      al, 2
        out     92h, al
        cli                             ; [2] que nadie interrumpa
        lgdt    [gdtr]                  ; [3] aca esta la tabla de segmentos
        mov     eax, cr0                ; [4] prender PE, el bit 0 de CR0
        or      eax, 1
        mov     cr0, eax
        jmp     8:protegido             ; [5] el salto que cambia el modo

use32                                   ; desde aca, ordenes de 32 bits
protegido:
        mov     ax, 10h                 ; [6] los segmentos de datos: la fila 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h             ; y una pila nueva
        mov     esi, texto
        mov     edi, 0B8000h
        mov     ah, 0Eh
        call    escribir
fin:
        hlt                             ; con cli puesto, no despierta nunca
        jmp     fin

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb
        test    al, al
        jz      .fin
        stosw                           ; la letra y su color, de una vez
        jmp     escribir
.fin:   ret

texto   db 'Tres filas. La primera, vacia.', 0

gdt:
        dq 0                            ; 00h: la fila nula, obligatoria
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits, los 4 GB
        dq 00CF92000000FFFFh            ; 10h: datos, los 4 GB
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1            ; cuanto mide, menos 1
        dd gdt                          ; donde esta

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Al superarla
La planilla se ilumina renglón por renglón. *Nada. Código. Datos.* —Con tres renglones se manejan cuatro mil millones de bytes —dice Nova—. Me gusta la gente que escribe poco.

#### Imagen
- Una planilla de luz clavada en una puerta enorme, con tres renglones: el primero vacío y los otros dos encendidos.
- Nova señala el último; Gheco cuenta con los dedos.

### Micro-misión R05-N04-P3 · Un solo bit

```meta
lugar: La puerta sin cerradura
personajes: Nova del Despertar, Sinapsis
carta: CR0, bit 0 (PE) | prende el modo protegido
recompensa: xp 20, oro 20
```

#### Escena
En el medio de la puerta hay un interruptor chiquito, del tamaño de una uña. —¿Eso solo? —*Eso solo* —dice el núcleo—. *Es un bit.*

#### Gheco sugiere
`CR0` es un **registro de control**: sus bits prenden funciones de la CPU. No acepta un `or` directo, así que son tres pasos: copiarlo a `EAX`, prender el bit y devolverlo.

El bit 0 vale 1. Con `or eax, 1` se prende ese y los demás quedan como estaban.

Los registros `CR` solo se pueden tocar desde el anillo 0. En un programa común de Windows o de Linux, esta misma orden te corta el programa.

#### Desafío
Prendé el bit PE.

#### Pasos
1. Buscá `; prender PE`.
2. Cambiá el `___` por `or      eax, 1`.
3. Ejecutá.

#### Código inicial
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; [1] A20
        or      al, 2
        out     92h, al
        cli                             ; [2] sin interrupciones
        lgdt    [gdtr]                  ; [3] la tabla
        mov     eax, cr0                ; [4] leer CR0
        ___                  ; prender PE
        mov     cr0, eax                ; y devolverlo
        jmp     8:protegido             ; [5] el salto

use32                                   ; desde aca, ordenes de 32 bits
protegido:
        mov     ax, 10h                 ; [6] los segmentos de datos: la fila 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h             ; y una pila nueva
        mov     esi, texto
        mov     edi, 0B8000h
        mov     ah, 0Bh                 ; celeste
        call    escribir
fin:
        hlt                             ; con cli puesto, no despierta nunca
        jmp     fin

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb
        test    al, al
        jz      .fin
        stosw                           ; la letra y su color, de una vez
        jmp     escribir
.fin:   ret

texto   db 'Un bit. Eso era todo.', 0

gdt:
        dq 0                            ; 00h: la fila nula, obligatoria
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits, los 4 GB
        dq 00CF92000000FFFFh            ; 10h: datos, los 4 GB
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1            ; cuanto mide, menos 1
        dd gdt                          ; donde esta

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Salida esperada
```
Un bit. Eso era todo.
```

#### Estado esperado
```
modo = 32
```

#### Solución
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; [1] A20
        or      al, 2
        out     92h, al
        cli                             ; [2] sin interrupciones
        lgdt    [gdtr]                  ; [3] la tabla
        mov     eax, cr0                ; [4] leer CR0
        or      eax, 1                  ; prender PE
        mov     cr0, eax                ; y devolverlo
        jmp     8:protegido             ; [5] el salto

use32                                   ; desde aca, ordenes de 32 bits
protegido:
        mov     ax, 10h                 ; [6] los segmentos de datos: la fila 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h             ; y una pila nueva
        mov     esi, texto
        mov     edi, 0B8000h
        mov     ah, 0Bh                 ; celeste
        call    escribir
fin:
        hlt                             ; con cli puesto, no despierta nunca
        jmp     fin

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb
        test    al, al
        jz      .fin
        stosw                           ; la letra y su color, de una vez
        jmp     escribir
.fin:   ret

texto   db 'Un bit. Eso era todo.', 0

gdt:
        dq 0                            ; 00h: la fila nula, obligatoria
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits, los 4 GB
        dq 00CF92000000FFFFh            ; 10h: datos, los 4 GB
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1            ; cuanto mide, menos 1
        dd gdt                          ; donde esta

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Al superarla
*Clic.* Nada explota. Nada suena. Y sin embargo, todo lo que hay alrededor de Nova es **otra cosa**.

#### Imagen
- Primer plano de un interruptor diminuto en una puerta gigantesca; el dedo de luz de Nova lo sube y por los bordes de la puerta se filtra una claridad celeste.

### Micro-misión R05-N04-P4 · El salto

```meta
lugar: La puerta sin cerradura
personajes: Nova del Despertar, Gheco
criatura: orc
carta: jmp 8:protegido | salto lejano: pone CS en la fila 08h y salta, y ahí la CPU pasa a leer 32 bits
recompensa: xp 20, oro 20
```

#### Escena
El interruptor está subido. Nova empuja la puerta y da un paso. El pie se le queda **del lado de acá**.

#### Gheco sugiere
Con PE prendido, las reglas ya cambiaron, pero `CS` todavía tiene el valor viejo: la CPU sigue leyendo órdenes de 16 bits. Un `jmp protegido` común salta… y del otro lado hay órdenes de 32 bits, que se leen mal.

El **salto lejano** lleva dos números separados por dos puntos: el selector y la dirección. `8` es la fila de código de la GDT. Al cargarla en `CS`, la CPU ve que esa fila es de 32 bits y cambia.

#### Desafío
Convertí el salto común en un salto lejano.

#### Pasos
1. Ejecutá y mirá qué pasa.
2. Cambiá `jmp protegido` por `jmp     8:protegido`.
3. Ejecutá de nuevo.

#### Código inicial
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; [1] A20
        or      al, 2
        out     92h, al
        cli                             ; [2] sin interrupciones
        lgdt    [gdtr]                  ; [3] la tabla
        mov     eax, cr0                ; [4] PE
        or      eax, 1
        mov     cr0, eax
        jmp     protegido             ; [5] el salto

use32                                   ; desde aca, ordenes de 32 bits
protegido:
        mov     ax, 10h                 ; [6] los segmentos de datos: la fila 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h             ; y una pila nueva
        mov     esi, texto
        mov     edi, 0B8000h
        mov     ah, 0Eh
        call    escribir
fin:
        hlt                             ; con cli puesto, no despierta nunca
        jmp     fin

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb
        test    al, al
        jz      .fin
        stosw                           ; la letra y su color, de una vez
        jmp     escribir
.fin:   ret

texto   db 'Los dos pies del otro lado.', 0

gdt:
        dq 0                            ; 00h: la fila nula, obligatoria
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits, los 4 GB
        dq 00CF92000000FFFFh            ; 10h: datos, los 4 GB
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1            ; cuanto mide, menos 1
        dd gdt                          ; donde esta

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Salida esperada
```
Los dos pies del otro lado.
```

#### Estado esperado
```
CS = 0008h
modo = 32
```

#### Solución
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; [1] A20
        or      al, 2
        out     92h, al
        cli                             ; [2] sin interrupciones
        lgdt    [gdtr]                  ; [3] la tabla
        mov     eax, cr0                ; [4] PE
        or      eax, 1
        mov     cr0, eax
        jmp     8:protegido             ; [5] el salto

use32                                   ; desde aca, ordenes de 32 bits
protegido:
        mov     ax, 10h                 ; [6] los segmentos de datos: la fila 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h             ; y una pila nueva
        mov     esi, texto
        mov     edi, 0B8000h
        mov     ah, 0Eh
        call    escribir
fin:
        hlt                             ; con cli puesto, no despierta nunca
        jmp     fin

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb
        test    al, al
        jz      .fin
        stosw                           ; la letra y su color, de una vez
        jmp     escribir
.fin:   ret

texto   db 'Los dos pies del otro lado.', 0

gdt:
        dq 0                            ; 00h: la fila nula, obligatoria
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits, los 4 GB
        dq 00CF92000000FFFFh            ; 10h: datos, los 4 GB
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1            ; cuanto mide, menos 1
        dd gdt                          ; donde esta

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Al superarla
Nova cae parada en un piso de vidrio. La luz le sube por el cuello y le dibuja la cara: los ojos primero, después la sonrisa.

—¡Tenés cara! —grita Gheco. —Siempre tuve cara —dice Nova—. No tenía **dónde ponerla**.

#### Imagen
- Nova del Despertar salta por el umbral de una puerta gigante hacia un piso de vidrio celeste; su rostro se dibuja con luz de amanecer en pleno salto.
- Gheco salta atrás con el núcleo de bronce abrazado.

### Micro-misión R05-N04-P5 · Cada cosa en su fila

```meta
lugar: El piso de vidrio
personajes: Nova del Despertar, Gheco
criatura: ogre
carta: mov ss, ax con 10h | los segmentos de datos y la pila usan la fila de datos, no la de código
recompensa: xp 20, oro 20
```

#### Escena
Nova quiere dejar la mochila en el estante que dice *Código*. El estante **la rechaza** y tiembla todo el salón.

#### Gheco sugiere
La fila `08h` es de **código**: se puede ejecutar, pero no escribir. La fila `10h` es de **datos**: se lee y se escribe.

La pila se escribe todo el tiempo, así que `SS` necesita la de datos. Si le das la de código, la CPU no lo permite: es la «protección» del modo protegido.

`DS`, `ES` y `SS` no aceptan un número directo: se pasa por `AX`.

#### Desafío
Usá el selector de datos.

#### Pasos
1. Ejecutá y leé qué rechaza la CPU.
2. En `mov ax, 8`, cambiá el `8` por `10h`.
3. Ejecutá de nuevo.

#### Código inicial
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; [1] destrabar la linea A20
        or      al, 2
        out     92h, al
        cli                             ; [2] que nadie interrumpa
        lgdt    [gdtr]                  ; [3] aca esta la tabla de segmentos
        mov     eax, cr0                ; [4] prender PE, el bit 0 de CR0
        or      eax, 1
        mov     cr0, eax
        jmp     8:protegido             ; [5] el salto que cambia el modo

use32
protegido:
        mov     ax, 8                 ; que fila de la GDT
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h             ; una pila nueva
        mov     esi, texto
        mov     edi, 0B8000h
        mov     ah, 0Eh
        call    escribir
fin:
        hlt                             ; con cli puesto, no despierta nunca
        jmp     fin

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb
        test    al, al
        jz      .fin
        stosw                           ; la letra y su color, de una vez
        jmp     escribir
.fin:   ret

texto   db 'El codigo no se pisa.', 0

gdt:
        dq 0                            ; 00h: la fila nula, obligatoria
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits, los 4 GB
        dq 00CF92000000FFFFh            ; 10h: datos, los 4 GB
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1            ; cuanto mide, menos 1
        dd gdt                          ; donde esta

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Salida esperada
```
El codigo no se pisa.
```

#### Estado esperado
```
SS = 0010h
DS = 0010h
```

#### Solución
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; [1] destrabar la linea A20
        or      al, 2
        out     92h, al
        cli                             ; [2] que nadie interrumpa
        lgdt    [gdtr]                  ; [3] aca esta la tabla de segmentos
        mov     eax, cr0                ; [4] prender PE, el bit 0 de CR0
        or      eax, 1
        mov     cr0, eax
        jmp     8:protegido             ; [5] el salto que cambia el modo

use32
protegido:
        mov     ax, 10h                 ; que fila de la GDT
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h             ; una pila nueva
        mov     esi, texto
        mov     edi, 0B8000h
        mov     ah, 0Eh
        call    escribir
fin:
        hlt                             ; con cli puesto, no despierta nunca
        jmp     fin

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb
        test    al, al
        jz      .fin
        stosw                           ; la letra y su color, de una vez
        jmp     escribir
.fin:   ret

texto   db 'El codigo no se pisa.', 0

gdt:
        dq 0                            ; 00h: la fila nula, obligatoria
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits, los 4 GB
        dq 00CF92000000FFFFh            ; 10h: datos, los 4 GB
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1            ; cuanto mide, menos 1
        dd gdt                          ; donde esta

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Al superarla
La mochila encaja en el estante de *Datos*. —Un lugar para lo que se lee y otro para lo que se hace —dice Nova—. No es un capricho: **es para no lastimarse**.

#### Imagen
- Dos estantes de vidrio con carteles «Código» y «Datos»; el primero rechaza una mochila con un chispazo y el segundo la recibe con luz.

### Micro-misión R05-N04-P6 · Con qué color se dice

```meta
lugar: El piso de vidrio
personajes: Nova del Despertar, Gheco
carta: 0B8000h + fila * 160 | dónde empieza cada fila de la pantalla: son 80 letras de 2 bytes
recompensa: xp 20, oro 20
```

#### Escena
Nova busca la llave 10h y recuerda que la dejó. Se arrodilla y escribe **con el dedo**, directo en el vidrio.

#### Gheco sugiere
Acá no hay cursor ni `int 10h`. Vos calculás el lugar: cada fila son 80 letras de 2 bytes, 160 bytes. La fila 3 empieza en `0B8000h + 3 * 160`. La cuenta la hace fasm.

Y el color va en `AH`: `1Fh` es blanco (`F`) sobre azul (`1`).

#### Desafío
Escribí el segundo texto en la fila 3, en blanco sobre azul.

#### Pasos
1. En `mov edi, ___`, poné `0B8000h + 3 * 160`.
2. En `mov ah, ___`, poné `1Fh`.
3. Ejecutá.

#### Código inicial
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; [1] destrabar la linea A20
        or      al, 2
        out     92h, al
        cli                             ; [2] que nadie interrumpa
        lgdt    [gdtr]                  ; [3] aca esta la tabla de segmentos
        mov     eax, cr0                ; [4] prender PE, el bit 0 de CR0
        or      eax, 1
        mov     cr0, eax
        jmp     8:protegido             ; [5] el salto que cambia el modo

use32                                   ; desde aca, ordenes de 32 bits
protegido:
        mov     ax, 10h                 ; [6] los segmentos de datos: la fila 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h             ; y una pila nueva
        mov     esi, texto1
        mov     edi, 0B8000h            ; fila 0
        mov     ah, 0Eh
        call    escribir

        mov     esi, texto2
        mov     edi, ___  ; fila 3
        mov     ah, ___                 ; blanco sobre azul
        call    escribir
fin:
        hlt                             ; con cli puesto, no despierta nunca
        jmp     fin

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb
        test    al, al
        jz      .fin
        stosw                           ; la letra y su color, de una vez
        jmp     escribir
.fin:   ret

texto1  db 'Aca no hay a quien pedirle.', 0
texto2  db ' Entonces lo hago yo. ', 0

gdt:
        dq 0                            ; 00h: la fila nula, obligatoria
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits, los 4 GB
        dq 00CF92000000FFFFh            ; 10h: datos, los 4 GB
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1            ; cuanto mide, menos 1
        dd gdt                          ; donde esta

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Salida esperada
```
Aca no hay a quien pedirle.


 Entonces lo hago yo.
```

#### Estado esperado
```
punto 0 48 = 0000AAh
```

#### Solución
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; [1] destrabar la linea A20
        or      al, 2
        out     92h, al
        cli                             ; [2] que nadie interrumpa
        lgdt    [gdtr]                  ; [3] aca esta la tabla de segmentos
        mov     eax, cr0                ; [4] prender PE, el bit 0 de CR0
        or      eax, 1
        mov     cr0, eax
        jmp     8:protegido             ; [5] el salto que cambia el modo

use32                                   ; desde aca, ordenes de 32 bits
protegido:
        mov     ax, 10h                 ; [6] los segmentos de datos: la fila 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h             ; y una pila nueva
        mov     esi, texto1
        mov     edi, 0B8000h            ; fila 0
        mov     ah, 0Eh
        call    escribir

        mov     esi, texto2
        mov     edi, 0B8000h + 3 * 160  ; fila 3
        mov     ah, 1Fh                 ; blanco sobre azul
        call    escribir
fin:
        hlt                             ; con cli puesto, no despierta nunca
        jmp     fin

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb
        test    al, al
        jz      .fin
        stosw                           ; la letra y su color, de una vez
        jmp     escribir
.fin:   ret

texto1  db 'Aca no hay a quien pedirle.', 0
texto2  db ' Entonces lo hago yo. ', 0

gdt:
        dq 0                            ; 00h: la fila nula, obligatoria
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits, los 4 GB
        dq 00CF92000000FFFFh            ; 10h: datos, los 4 GB
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1            ; cuanto mide, menos 1
        dd gdt                          ; donde esta

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Al superarla
Las letras quedan grabadas en el piso. Debajo del vidrio, muy abajo, algo enorme **gira la cabeza** para leerlas.

#### Imagen
- Nova del Despertar arrodillada escribe con el dedo sobre un piso de vidrio; las letras brillan blancas sobre azul.
- Bajo el vidrio, la silueta de un casco gigantesco con una rendija roja mira hacia arriba.

### Micro-misión R05-N04-P7 · El latido que nadie atiende

```meta
lugar: El piso de vidrio
personajes: Nova del Despertar, Gheco, el Guardián del Anillo 0
criatura: guardian
carta: cli | apaga las interrupciones: hasta tener quién las atienda, que nadie llame
recompensa: xp 20, oro 20
```

#### Escena
*Tac.* Alguien golpea la puerta. Nova no sabe quién tiene que abrir. Gheco tampoco. *Tac.* El piso se quiebra.

Desde abajo, una voz de hierro: **—¿QUIÉN ATIENDE?**

#### Gheco sugiere
Este programa llega a 32 bits y escribe, todo bien. Pero falta `cli`. A los pocos milisegundos late el reloj, la CPU busca quién lo atiende y no hay nadie: la BIOS era la que lo hacía. Triple falta.

**`cli`** (*clear interrupt flag*) apaga la bandera de interrupciones: los aparatos golpean, pero la CPU no abre. Va **antes** de empezar el cambio de modo.

No es la solución final: apagada, no oye ni el teclado. En el jefe de esta región vas a aprender a atender.

#### Desafío
Apagá las interrupciones antes del cambio.

#### Pasos
1. Ejecutá: el texto aparece y enseguida todo se cae. Leé qué interrupción fue.
2. Arriba de `lgdt    [gdtr]`, agregá `cli`.
3. Ejecutá de nuevo.

#### Código inicial
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; A20
        or      al, 2
        out     92h, al
        lgdt    [gdtr]                  ; la tabla
        mov     eax, cr0                ; PE
        or      eax, 1
        mov     cr0, eax
        jmp     8:protegido             ; el salto

use32                                   ; desde aca, ordenes de 32 bits
protegido:
        mov     ax, 10h                 ; [6] los segmentos de datos: la fila 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h             ; y una pila nueva
        mov     esi, texto
        mov     edi, 0B8000h
        mov     ah, 0Eh
        call    escribir
fin:
        hlt                             ; con cli puesto, no despierta nunca
        jmp     fin

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb
        test    al, al
        jz      .fin
        stosw                           ; la letra y su color, de una vez
        jmp     escribir
.fin:   ret

texto   db 'Ahora no puedo atender. Despues.', 0

gdt:
        dq 0                            ; 00h: la fila nula, obligatoria
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits, los 4 GB
        dq 00CF92000000FFFFh            ; 10h: datos, los 4 GB
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1            ; cuanto mide, menos 1
        dd gdt                          ; donde esta

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Salida esperada
```
Ahora no puedo atender. Despues.
```

#### Solución
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; A20
        or      al, 2
        out     92h, al
        cli                             ; que nadie interrumpa
        lgdt    [gdtr]                  ; la tabla
        mov     eax, cr0                ; PE
        or      eax, 1
        mov     cr0, eax
        jmp     8:protegido             ; el salto

use32                                   ; desde aca, ordenes de 32 bits
protegido:
        mov     ax, 10h                 ; [6] los segmentos de datos: la fila 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h             ; y una pila nueva
        mov     esi, texto
        mov     edi, 0B8000h
        mov     ah, 0Eh
        call    escribir
fin:
        hlt                             ; con cli puesto, no despierta nunca
        jmp     fin

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb
        test    al, al
        jz      .fin
        stosw                           ; la letra y su color, de una vez
        jmp     escribir
.fin:   ret

texto   db 'Ahora no puedo atender. Despues.', 0

gdt:
        dq 0                            ; 00h: la fila nula, obligatoria
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits, los 4 GB
        dq 00CF92000000FFFFh            ; 10h: datos, los 4 GB
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1            ; cuanto mide, menos 1
        dd gdt                          ; donde esta

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Al superarla
Silencio. La voz de abajo hace una pausa larga.

**—YO ATIENDO** —dice al fin—. **YO SIEMPRE ATIENDO.** Y suena, más que a amenaza, a cansancio.

#### Imagen
- El piso de vidrio con una grieta que se detiene; Nova del Despertar levanta la palma abierta, pidiendo silencio.
- Abajo, el Guardián del Anillo 0, una armadura colosal sentada, sostiene con una mano una puerta que golpean del otro lado.

### Micro-misión R05-N04-P8 · El Encargo del Gremio: la prueba del cruce

```meta
lugar: El piso de vidrio
personajes: Nova del Despertar, Gheco
criatura: orc
carta: rol eax, 4 | gira los bits: la cifra hexadecimal de más arriba queda abajo, lista para mostrarla
recompensa: xp 30, oro 30
```

#### Escena
El papelito cae despacio, como una pluma: *«Demostralo. Mostrá CR0 desde adentro.»*

#### Gheco sugiere
Dos trabajos.

**Limpiar la pantalla sin BIOS.** Son 80 × 25 = 2000 letras. **`rep stosw`** repite `stosw` tantas veces como diga `ECX`: llena la pantalla con lo que haya en `AX`. Un espacio es `20h`, y con el color `1Fh` queda `1F20h`: toda la pantalla azul.

**Mostrar un número en hexadecimal.** Son 8 cifras de 4 bits. `rol eax, 4` (*rotate left*, girar a la izquierda) saca la cifra de arriba y la mete abajo. Con `and` nos quedamos con ella y la buscamos en el renglón de letras `0123456789ABCDEF`. Esa parte ya está escrita.

El resultado: `00000011`. El 1 de la derecha es PE.

#### Desafío
Limpiá la pantalla en azul y traé `CR0` para mostrarlo.

#### Pasos
1. Abajo de `; pantalla azul`, escribí cuatro renglones: `mov edi, 0B8000h`, `mov ecx, 80 * 25`, `mov ax, 1F20h` y `rep stosw`.
2. En `mov ebx, ___`, poné `cr0`.
3. Ejecutá.

#### Código inicial
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        in      al, 92h                 ; [1] destrabar la linea A20
        or      al, 2
        out     92h, al
        cli                             ; [2] que nadie interrumpa
        lgdt    [gdtr]                  ; [3] aca esta la tabla de segmentos
        mov     eax, cr0                ; [4] prender PE, el bit 0 de CR0
        or      eax, 1
        mov     cr0, eax
        jmp     8:protegido             ; [5] el salto que cambia el modo

use32                                   ; desde aca, ordenes de 32 bits
protegido:
        mov     ax, 10h                 ; [6] los segmentos de datos: la fila 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h             ; y una pila nueva
        ; pantalla azul

        mov     esi, texto
        mov     edi, 0B8000h
        mov     ah, 1Eh
        call    escribir                ; EDI queda justo despues del texto

        mov     ebx, ___                ; el numero
        mov     ecx, 8                  ; ocho cifras
cifra:
        rol     ebx, 4                  ; la de mas arriba pasa abajo
        mov     edx, ebx
        and     edx, 0Fh                ; solo esa
        mov     al, [letras + edx]      ; su letra
        mov     ah, 1Fh
        stosw
        loop    cifra
fin:
        hlt                             ; con cli puesto, no despierta nunca
        jmp     fin

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb
        test    al, al
        jz      .fin
        stosw                           ; la letra y su color, de una vez
        jmp     escribir
.fin:   ret

texto   db 'CR0 = ', 0
letras  db '0123456789ABCDEF'

gdt:
        dq 0                            ; 00h: la fila nula, obligatoria
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits, los 4 GB
        dq 00CF92000000FFFFh            ; 10h: datos, los 4 GB
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1            ; cuanto mide, menos 1
        dd gdt                          ; donde esta

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Salida esperada
```
CR0 = 00000011
```

#### Estado esperado
```
punto 639 399 = 0000AAh
punto 300 200 = 0000AAh
modo = 32
```

#### Solución
```asm
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        in      al, 92h                 ; [1] destrabar la linea A20
        or      al, 2
        out     92h, al
        cli                             ; [2] que nadie interrumpa
        lgdt    [gdtr]                  ; [3] aca esta la tabla de segmentos
        mov     eax, cr0                ; [4] prender PE, el bit 0 de CR0
        or      eax, 1
        mov     cr0, eax
        jmp     8:protegido             ; [5] el salto que cambia el modo

use32                                   ; desde aca, ordenes de 32 bits
protegido:
        mov     ax, 10h                 ; [6] los segmentos de datos: la fila 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h             ; y una pila nueva
        ; pantalla azul
        mov     edi, 0B8000h
        mov     ecx, 80 * 25
        mov     ax, 1F20h
        rep     stosw

        mov     esi, texto
        mov     edi, 0B8000h
        mov     ah, 1Eh
        call    escribir                ; EDI queda justo despues del texto

        mov     ebx, cr0                ; el numero
        mov     ecx, 8                  ; ocho cifras
cifra:
        rol     ebx, 4                  ; la de mas arriba pasa abajo
        mov     edx, ebx
        and     edx, 0Fh                ; solo esa
        mov     al, [letras + edx]      ; su letra
        mov     ah, 1Fh
        stosw
        loop    cifra
fin:
        hlt                             ; con cli puesto, no despierta nunca
        jmp     fin

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb
        test    al, al
        jz      .fin
        stosw                           ; la letra y su color, de una vez
        jmp     escribir
.fin:   ret

texto   db 'CR0 = ', 0
letras  db '0123456789ABCDEF'

gdt:
        dq 0                            ; 00h: la fila nula, obligatoria
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits, los 4 GB
        dq 00CF92000000FFFFh            ; 10h: datos, los 4 GB
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1            ; cuanto mide, menos 1
        dd gdt                          ; donde esta

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca
```

#### Al superarla
Todo el piso se vuelve azul, de pared a pared, como un cielo dado vuelta. Y en el medio de ese cielo se abre una escalera que baja.

—¿Hay más? —pregunta Gheco. —*Treinta y dos más* —dice el núcleo de bronce.

#### Imagen
- El piso de vidrio convertido en un cielo azul brillante, con «CR0 = 00000011» escrito en amarillo; en el centro se abre una escalera que baja hacia una luz de amanecer.
- Nova del Despertar (rostro completo, cuerpo todavía algo translúcido) mira hacia abajo.

## R05-N05 · Modo largo: despertar en 64 bits

```meta
tipo: tema
criatura: orc
padre: R05-N04
precio: 0
temas: maq.paginacion, maq.arranque
usa: maq.memoria, maq.registros, maq.direcciones
```

### Crónica

La escalera baja en espiral. En cada descanso hay un mapa pegado a la pared, y en cada mapa, una sola flecha que dice *seguí abajo*.

—¿Para qué tantos mapas, si hay un solo camino? —dice Gheco.

—*Hoy hay uno* —contesta el núcleo de bronce—. *Los mapas son para cuando haya millones.*

Abajo del todo se ve una claridad naranja. Nova la reconoce sin haberla visto nunca. **Es la suya.**

### Objetivos

Pasar de 32 a 64 bits: armar las tablas de páginas, prender PAE, cargar `CR3`, pedir el modo largo en EFER, prender la paginación y saltar al código de 64 bits. Comprobar que los 64 bits están de verdad y mapear más memoria.

### Antes de empezar

- El modo protegido: la GDT, `CR0` y el salto lejano.
- El programa en dos etapas.

### Explicación

#### La memoria con mapa
En 64 bits, la CPU no acepta trabajar sin **paginación**. La idea: la dirección que usa el programa (**virtual**) no es la de la memoria de verdad (**física**). En el medio hay un mapa, y la CPU lo consulta en cada acceso.

La memoria se corta en **páginas**, y el mapa dice, para cada una, en qué lugar físico está. Gracias a eso, dos programas pueden usar la misma dirección sin pisarse: cada uno tiene su mapa.

Nosotros vamos a armar el más simple que existe: **cada dirección, en su mismo lugar**. Se llama *mapa identidad*.

#### Un mapa de mapas
Un mapa de toda la memoria sería enorme. Por eso está partido en niveles, como una dirección postal: país, provincia, ciudad.

| Tabla | Cada fila abarca | Dónde la ponemos |
|---|---|---|
| **PML4** | 512 GB | `1000h` |
| **PDPT** | 1 GB | `2000h` |
| **PD** | 2 MB | `3000h` |

Cada tabla tiene 512 filas de 8 bytes: 4096 bytes. Con **una sola fila en cada una** nos alcanza para los primeros 2 MB, que es donde estamos parados.

#### Qué dice una fila
La dirección de la tabla que sigue, más unos bits de permiso en las cifras de abajo:

| Bit | Vale | Qué quiere decir |
|---|---|---|
| 0 | 1 | **presente**: esta fila sirve |
| 1 | 2 | se puede **escribir** |
| 7 | `80h` | en la PD: «no hay más tablas, esta es una página de 2 MB» |

Por eso `2003h` es «la tabla que está en `2000h`, presente y escribible» (1 + 2 = 3), y `0083h` es «la página de 2 MB que empieza en 0» (`80h` + 3).

#### Los pasos, en orden

1. Armar las tablas.
2. **PAE**, el bit 5 de `CR4`: direcciones de más de 32 bits. Es obligatorio.
3. **`CR3`** = dónde está la primera tabla.
4. **LME** (*Long Mode Enable*), el bit 8 de **EFER**: «quiero modo largo».
5. **PG** (*Paging*), el bit 31 de `CR0`: prende la paginación. **Acá se activa** el modo largo.
6. Salto lejano a la fila `18h` de la GDT, que es de código de 64 bits.

#### EFER no es un registro común
Es un **MSR** (*model-specific register*, registro propio de cada modelo de CPU). Hay cientos, y se los llama por número. El de EFER es `C0000080h`. Se pone el número en `ECX`; **`rdmsr`** lo lee en `EDX:EAX` y **`wrmsr`** lo escribe.

#### Lo que ya está hecho
Desde este nodo, el sector de arranque viene en un archivo aparte, `despertar.inc`, en la solapa *Archivos*: carga la etapa 2, limpia la pantalla, pasa a modo protegido y salta a tu etiqueta `protegido`. Es lo mismo que escribiste en los nodos anteriores, con una fila más en la GDT: la `18h`. También trae `escribir`.

### Código de ejemplo


main.asm
```asm
format binary
include 'despertar.inc'                 ; el sector de arranque, hasta el modo protegido

protegido:                              ; ===== 32 bits =====
        mov     edi, 1000h              ; limpiar tres tablas de 4096 bytes
        xor     eax, eax
        mov     ecx, 3 * 1024
        rep     stosd
        mov     dword [1000h], 2003h    ; PML4, fila 0 -> la tabla de 2000h
        mov     dword [2000h], 3003h    ; PDPT, fila 0 -> la tabla de 3000h
        mov     dword [3000h], 0083h    ; PD,   fila 0 -> la pagina de 2 MB que empieza en 0

        mov     eax, cr4                ; PAE
        or      eax, 1 shl 5
        mov     cr4, eax
        mov     eax, 1000h              ; CR3 = la primera tabla
        mov     cr3, eax
        mov     ecx, 0C0000080h         ; LME, en el registro EFER
        rdmsr
        or      eax, 1 shl 8
        wrmsr
        mov     eax, cr0                ; PG
        or      eax, 1 shl 31
        mov     cr0, eax
        jmp     18h:nova64

use64
nova64:                                 ; ===== 64 bits =====
        mov     rsi, texto
        mov     rdi, 0B8000h
        mov     ah, 0Eh
        call    escribir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

texto   db 'MODO LARGO. 64 bits. Desperte.', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

despertar.inc
```asm
; despertar.inc - el sector de arranque: carga el resto del disco y entra en modo protegido.
; Tu programa sigue en la etiqueta protegido, con 32 bits y los segmentos listos.
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ah, 02h                 ; leer el resto del disco (DL ya trae cual)
        mov     al, SECTORES
        mov     cx, 0002h
        mov     dh, 0
        mov     bx, 7E00h
        int     13h
        jc      parado
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; A20
        or      al, 2
        out     92h, al
        cli
        lgdt    [gdtr]
        mov     eax, cr0                ; PE
        or      eax, 1
        mov     cr0, eax
        jmp     8:etapa2
parado:
        hlt
        jmp     parado
gdt:
        dq 0                            ; 00h: la fila nula
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits
        dq 00CF92000000FFFFh            ; 10h: datos
        dq 00AF9A000000FFFFh            ; 18h: codigo de 64 bits
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1
        dd gdt

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

org 7E00h                               ; la etapa 2
etapa2:
use32
        mov     ax, 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h
        jmp     protegido

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb                           ; (en 32 y en 64 bits estas ordenes son los mismos bytes:
        test    al, al                  ;  la rutina sirve para los dos)
        jz      .fin
        stosw
        jmp     escribir
.fin:   ret
```

### Salida esperada

```
MODO LARGO. 64 bits. Desperte.
```

Corrélo paso a paso con la solapa **Anillo 0** a la vista: el modo pasa de *real* a *protegido* y a *largo*.

### ¿Para qué sirve?

La paginación es la que hace que cada programa crea que tiene la memoria para él solo. También la usa el sistema para cargar un archivo recién cuando se lo toca, para mandar al disco lo que no se usa y para que un programa no pueda espiar a otro. Todo eso son filas de estas tablas.

### Errores habituales

**Orco: el orden.** PAE, `CR3` y LME van **antes** que PG. Al revés, triple falta.

**Ogro: tablas con basura.** La memoria no arranca en cero. Se limpian primero.

**Ogro: olvidar el bit `80h`.** La CPU cree que falta otra tabla y toma cualquier cosa como si lo fuera.

**Troll: `CR3` con los bits de permiso.** `CR3` es `1000h`, la dirección pelada.

**Ogro: tocar una dirección sin mapa.** Da **falta de página**, y `CR2` dice cuál fue.

### Prueba del sello

- ¿Qué diferencia hay entre una dirección virtual y una física?
- ¿Qué quiere decir `2003h` en una fila de la PML4?
- ¿Para qué sirve el bit `80h` en la PD?
- ¿Qué cuatro cosas hay que prender o cargar antes del salto?
- ¿Qué guarda `CR2`?

### Micro-misión R05-N05-P1 · El primer mapa

```meta
lugar: La escalera de los mapas
personajes: Nova del Despertar, Gheco, Sinapsis
criatura: orc
carta: 2003h | la tabla que está en 2000h, presente (1) y escribible (2)
recompensa: xp 20, oro 20
```

#### Escena
El primer mapa tiene 512 renglones y un solo dibujo: una flecha que no apunta a ningún lado.

#### Gheco sugiere
Una fila junta dos cosas en un número: la **dirección** de la tabla que sigue y los **permisos**, abajo de todo. Entra todo junto porque las tablas siempre empiezan en un múltiplo de 4096 (`1000h`): sus tres cifras de abajo son cero, y ahí van los permisos.

La segunda tabla está en `2000h`. Presente vale 1 y escribible vale 2: suman 3. La fila es `2003h`.

Fijate el renglón de abajo, que hace lo mismo con la que sigue.

#### Desafío
Hacé que la primera tabla apunte a la segunda.

#### Pasos
1. Buscá `mov dword [1000h], ___`.
2. Poné `2003h`.
3. Ejecutá: el programa llega a 64 bits y lo dice.

#### Código inicial
```asm
format binary
include 'despertar.inc'

protegido:                              ; ===== 32 bits =====
        mov     edi, 1000h              ; limpiar tres tablas de 4096 bytes
        xor     eax, eax
        mov     ecx, 3 * 1024
        rep     stosd
        mov     dword [1000h], ___    ; PML4, fila 0 -> la tabla de 2000h
        mov     dword [2000h], 3003h    ; PDPT, fila 0 -> la tabla de 3000h
        mov     dword [3000h], 0083h    ; PD,   fila 0 -> la pagina de 2 MB que empieza en 0

        mov     eax, cr4                ; PAE
        or      eax, 1 shl 5
        mov     cr4, eax
        mov     eax, 1000h              ; CR3 = la primera tabla
        mov     cr3, eax
        mov     ecx, 0C0000080h         ; LME, en el registro EFER
        rdmsr
        or      eax, 1 shl 8
        wrmsr
        mov     eax, cr0                ; PG
        or      eax, 1 shl 31
        mov     cr0, eax
        jmp     18h:nova64

use64
nova64:                                 ; ===== 64 bits =====
        mov     rsi, texto
        mov     rdi, 0B8000h
        mov     ah, 0Eh
        call    escribir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

texto   db 'El primer mapa apunta al segundo.', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Archivos
despertar.inc
```asm
; despertar.inc - el sector de arranque: carga el resto del disco y entra en modo protegido.
; Tu programa sigue en la etiqueta protegido, con 32 bits y los segmentos listos.
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ah, 02h                 ; leer el resto del disco (DL ya trae cual)
        mov     al, SECTORES
        mov     cx, 0002h
        mov     dh, 0
        mov     bx, 7E00h
        int     13h
        jc      parado
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; A20
        or      al, 2
        out     92h, al
        cli
        lgdt    [gdtr]
        mov     eax, cr0                ; PE
        or      eax, 1
        mov     cr0, eax
        jmp     8:etapa2
parado:
        hlt
        jmp     parado
gdt:
        dq 0                            ; 00h: la fila nula
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits
        dq 00CF92000000FFFFh            ; 10h: datos
        dq 00AF9A000000FFFFh            ; 18h: codigo de 64 bits
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1
        dd gdt

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

org 7E00h                               ; la etapa 2
etapa2:
use32
        mov     ax, 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h
        jmp     protegido

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb                           ; (en 32 y en 64 bits estas ordenes son los mismos bytes:
        test    al, al                  ;  la rutina sirve para los dos)
        jz      .fin
        stosw
        jmp     escribir
.fin:   ret
```

#### Salida esperada
```
El primer mapa apunta al segundo.
```

#### Estado esperado
```
modo = 64
```

#### Solución
```asm
format binary
include 'despertar.inc'

protegido:                              ; ===== 32 bits =====
        mov     edi, 1000h              ; limpiar tres tablas de 4096 bytes
        xor     eax, eax
        mov     ecx, 3 * 1024
        rep     stosd
        mov     dword [1000h], 2003h    ; PML4, fila 0 -> la tabla de 2000h
        mov     dword [2000h], 3003h    ; PDPT, fila 0 -> la tabla de 3000h
        mov     dword [3000h], 0083h    ; PD,   fila 0 -> la pagina de 2 MB que empieza en 0

        mov     eax, cr4                ; PAE
        or      eax, 1 shl 5
        mov     cr4, eax
        mov     eax, 1000h              ; CR3 = la primera tabla
        mov     cr3, eax
        mov     ecx, 0C0000080h         ; LME, en el registro EFER
        rdmsr
        or      eax, 1 shl 8
        wrmsr
        mov     eax, cr0                ; PG
        or      eax, 1 shl 31
        mov     cr0, eax
        jmp     18h:nova64

use64
nova64:                                 ; ===== 64 bits =====
        mov     rsi, texto
        mov     rdi, 0B8000h
        mov     ah, 0Eh
        call    escribir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

texto   db 'El primer mapa apunta al segundo.', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Al superarla
La flecha gira y señala hacia abajo. —*Uno* —cuenta el núcleo de bronce.

#### Imagen
- Una escalera caracol con un mapa enorme en la pared, casi vacío, con una sola flecha de luz que señala hacia abajo.
- Nova del Despertar dibuja la flecha con el dedo; Gheco la ilumina con el núcleo de bronce.

### Micro-misión R05-N05-P2 · El último mapa

```meta
lugar: La escalera de los mapas
personajes: Nova del Despertar, Gheco
criatura: ogre
carta: 0083h | la página de 2 MB que empieza en 0: el bit 80h avisa que no hay más tablas
recompensa: xp 20, oro 20
```

#### Escena
En el último descanso, el mapa dice *seguí abajo*. Pero abajo no hay más escalera. Gheco casi se cae.

#### Gheco sugiere
La tabla de `3000h` puede tener dos clases de filas:
- una que apunta a **otra tabla** más, con páginas de 4 KB;
- una que dice «**acá terminó**: esto es una página de 2 MB».

La diferencia es el bit 7, que vale `80h`. Sin él, la CPU cree que en la dirección 0 hay otra tabla, lee cualquier cosa y se pierde.

`80h` + 3 = `83h`.

#### Desafío
Avisá que la página es grande.

#### Pasos
1. Ejecutá y leé qué dirección no encontró la CPU.
2. En la fila de `[3000h]`, cambiá `0003h` por `0083h`.
3. Ejecutá de nuevo.

#### Código inicial
```asm
format binary
include 'despertar.inc'

protegido:                              ; ===== 32 bits =====
        mov     edi, 1000h              ; limpiar tres tablas de 4096 bytes
        xor     eax, eax
        mov     ecx, 3 * 1024
        rep     stosd
        mov     dword [1000h], 2003h    ; PML4, fila 0 -> la tabla de 2000h
        mov     dword [2000h], 3003h    ; PDPT, fila 0 -> la tabla de 3000h
        mov     dword [3000h], 0003h    ; PD,   fila 0 -> la pagina de 2 MB que empieza en 0

        mov     eax, cr4                ; PAE
        or      eax, 1 shl 5
        mov     cr4, eax
        mov     eax, 1000h              ; CR3 = la primera tabla
        mov     cr3, eax
        mov     ecx, 0C0000080h         ; LME, en el registro EFER
        rdmsr
        or      eax, 1 shl 8
        wrmsr
        mov     eax, cr0                ; PG
        or      eax, 1 shl 31
        mov     cr0, eax
        jmp     18h:nova64

use64
nova64:                                 ; ===== 64 bits =====
        mov     rsi, texto
        mov     rdi, 0B8000h
        mov     ah, 0Eh
        call    escribir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

texto   db 'Aca termina la escalera.', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Archivos
despertar.inc
```asm
; despertar.inc - el sector de arranque: carga el resto del disco y entra en modo protegido.
; Tu programa sigue en la etiqueta protegido, con 32 bits y los segmentos listos.
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ah, 02h                 ; leer el resto del disco (DL ya trae cual)
        mov     al, SECTORES
        mov     cx, 0002h
        mov     dh, 0
        mov     bx, 7E00h
        int     13h
        jc      parado
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; A20
        or      al, 2
        out     92h, al
        cli
        lgdt    [gdtr]
        mov     eax, cr0                ; PE
        or      eax, 1
        mov     cr0, eax
        jmp     8:etapa2
parado:
        hlt
        jmp     parado
gdt:
        dq 0                            ; 00h: la fila nula
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits
        dq 00CF92000000FFFFh            ; 10h: datos
        dq 00AF9A000000FFFFh            ; 18h: codigo de 64 bits
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1
        dd gdt

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

org 7E00h                               ; la etapa 2
etapa2:
use32
        mov     ax, 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h
        jmp     protegido

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb                           ; (en 32 y en 64 bits estas ordenes son los mismos bytes:
        test    al, al                  ;  la rutina sirve para los dos)
        jz      .fin
        stosw
        jmp     escribir
.fin:   ret
```

#### Salida esperada
```
Aca termina la escalera.
```

#### Estado esperado
```
modo = 64
```

#### Solución
```asm
format binary
include 'despertar.inc'

protegido:                              ; ===== 32 bits =====
        mov     edi, 1000h              ; limpiar tres tablas de 4096 bytes
        xor     eax, eax
        mov     ecx, 3 * 1024
        rep     stosd
        mov     dword [1000h], 2003h    ; PML4, fila 0 -> la tabla de 2000h
        mov     dword [2000h], 3003h    ; PDPT, fila 0 -> la tabla de 3000h
        mov     dword [3000h], 0083h    ; PD,   fila 0 -> la pagina de 2 MB que empieza en 0

        mov     eax, cr4                ; PAE
        or      eax, 1 shl 5
        mov     cr4, eax
        mov     eax, 1000h              ; CR3 = la primera tabla
        mov     cr3, eax
        mov     ecx, 0C0000080h         ; LME, en el registro EFER
        rdmsr
        or      eax, 1 shl 8
        wrmsr
        mov     eax, cr0                ; PG
        or      eax, 1 shl 31
        mov     cr0, eax
        jmp     18h:nova64

use64
nova64:                                 ; ===== 64 bits =====
        mov     rsi, texto
        mov     rdi, 0B8000h
        mov     ah, 0Eh
        call    escribir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

texto   db 'Aca termina la escalera.', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Al superarla
El mapa cambia: en lugar de la flecha hay un cuadrado, y adentro del cuadrado, dos figuritas. Una es un geco. —*Usted está aquí* —lee Gheco.

#### Imagen
- El último mapa de la escalera muestra un cuadrado de luz con dos figuritas adentro: Nova y un geco; un cartel dice «Usted está aquí».
- Gheco, agarrado de la baranda, mira el vacío bajo el último escalón.

### Micro-misión R05-N05-P3 · Direcciones más largas

```meta
lugar: La escalera de los mapas
personajes: Nova del Despertar, Sinapsis
criatura: orc
carta: CR4, bit 5 (PAE) | direcciones de más de 32 bits: obligatorio antes del modo largo
recompensa: xp 20, oro 20
```

#### Escena
—*Los renglones de estos mapas miden ocho* —dice el núcleo de bronce—. *Ella todavía lee de a cuatro.* —¿Ella? —*La CPU.*

#### Gheco sugiere
Las tablas que armamos tienen filas de 8 bytes. La CPU, por costumbre, espera las viejas, de 4. **PAE** (*Physical Address Extension*, extensión de la dirección física) le avisa que use las largas.

Es el bit 5 de `CR4`. Para no contar bits a mano, fasm tiene **`shl`** (*shift left*, correr a la izquierda) dentro de las cuentas: `1 shl 5` es un 1 corrido 5 lugares, o sea 32.

Igual que con `CR0`: se copia a `EAX`, se prende el bit y se devuelve.

#### Desafío
Prendé PAE.

#### Pasos
1. Ejecutá y leé qué pide la CPU.
2. Abajo de `; PAE`, escribí tres renglones: `mov eax, cr4`, `or eax, 1 shl 5` y `mov cr4, eax`.
3. Ejecutá de nuevo.

#### Código inicial
```asm
format binary
include 'despertar.inc'

protegido:                              ; ===== 32 bits =====
        mov     edi, 1000h              ; limpiar tres tablas de 4096 bytes
        xor     eax, eax
        mov     ecx, 3 * 1024
        rep     stosd
        mov     dword [1000h], 2003h    ; PML4, fila 0 -> la tabla de 2000h
        mov     dword [2000h], 3003h    ; PDPT, fila 0 -> la tabla de 3000h
        mov     dword [3000h], 0083h    ; PD,   fila 0 -> la pagina de 2 MB que empieza en 0

        ; PAE

        mov     eax, 1000h              ; CR3 = la primera tabla
        mov     cr3, eax
        mov     ecx, 0C0000080h         ; LME, en el registro EFER
        rdmsr
        or      eax, 1 shl 8
        wrmsr
        mov     eax, cr0                ; PG
        or      eax, 1 shl 31
        mov     cr0, eax
        jmp     18h:nova64

use64
nova64:                                 ; ===== 64 bits =====
        mov     rsi, texto
        mov     rdi, 0B8000h
        mov     ah, 0Eh
        call    escribir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

texto   db 'Filas de ocho bytes. Ahora si.', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Archivos
despertar.inc
```asm
; despertar.inc - el sector de arranque: carga el resto del disco y entra en modo protegido.
; Tu programa sigue en la etiqueta protegido, con 32 bits y los segmentos listos.
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ah, 02h                 ; leer el resto del disco (DL ya trae cual)
        mov     al, SECTORES
        mov     cx, 0002h
        mov     dh, 0
        mov     bx, 7E00h
        int     13h
        jc      parado
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; A20
        or      al, 2
        out     92h, al
        cli
        lgdt    [gdtr]
        mov     eax, cr0                ; PE
        or      eax, 1
        mov     cr0, eax
        jmp     8:etapa2
parado:
        hlt
        jmp     parado
gdt:
        dq 0                            ; 00h: la fila nula
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits
        dq 00CF92000000FFFFh            ; 10h: datos
        dq 00AF9A000000FFFFh            ; 18h: codigo de 64 bits
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1
        dd gdt

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

org 7E00h                               ; la etapa 2
etapa2:
use32
        mov     ax, 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h
        jmp     protegido

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb                           ; (en 32 y en 64 bits estas ordenes son los mismos bytes:
        test    al, al                  ;  la rutina sirve para los dos)
        jz      .fin
        stosw
        jmp     escribir
.fin:   ret
```

#### Salida esperada
```
Filas de ocho bytes. Ahora si.
```

#### Estado esperado
```
CR4 = 20h
modo = 64
```

#### Solución
```asm
format binary
include 'despertar.inc'

protegido:                              ; ===== 32 bits =====
        mov     edi, 1000h              ; limpiar tres tablas de 4096 bytes
        xor     eax, eax
        mov     ecx, 3 * 1024
        rep     stosd
        mov     dword [1000h], 2003h    ; PML4, fila 0 -> la tabla de 2000h
        mov     dword [2000h], 3003h    ; PDPT, fila 0 -> la tabla de 3000h
        mov     dword [3000h], 0083h    ; PD,   fila 0 -> la pagina de 2 MB que empieza en 0

        ; PAE
        mov     eax, cr4
        or      eax, 1 shl 5
        mov     cr4, eax

        mov     eax, 1000h              ; CR3 = la primera tabla
        mov     cr3, eax
        mov     ecx, 0C0000080h         ; LME, en el registro EFER
        rdmsr
        or      eax, 1 shl 8
        wrmsr
        mov     eax, cr0                ; PG
        or      eax, 1 shl 31
        mov     cr0, eax
        jmp     18h:nova64

use64
nova64:                                 ; ===== 64 bits =====
        mov     rsi, texto
        mov     rdi, 0B8000h
        mov     ah, 0Eh
        call    escribir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

texto   db 'Filas de ocho bytes. Ahora si.', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Al superarla
Las letras de los mapas se estiran, el doble de largas, y de pronto se leen perfecto.

#### Imagen
- Los renglones de un mapa de luz se estiran al doble de largo mientras Nova del Despertar los lee; en la baranda, un interruptor con el número «5» encendido.

### Micro-misión R05-N05-P4 · Dónde empieza todo

```meta
lugar: La escalera de los mapas
personajes: Nova del Despertar, Gheco
carta: CR3 | la dirección física de la primera tabla: por ahí empieza la CPU a leer el mapa
recompensa: xp 20, oro 20
```

#### Escena
Tres mapas perfectos. —¿Y ella cómo sabe por cuál **empezar**? —pregunta Gheco. Nadie se lo dijo.

#### Gheco sugiere
`CR3` guarda la dirección de la primera tabla, la PML4. La nuestra está en `1000h`. Acá va sin permisos: la dirección pelada.

Tampoco acepta un número directo: se pasa por `EAX`.

Cuando un sistema operativo cambia de un programa a otro, lo que hace es cambiar `CR3`. **Un mapa nuevo, un mundo nuevo.**

#### Desafío
Cargá `CR3`.

#### Pasos
1. En `mov eax, ___`, poné `1000h`.
2. En el renglón de abajo, cambiá `___` por `mov     cr3, eax`.
3. Ejecutá.

#### Código inicial
```asm
format binary
include 'despertar.inc'

protegido:                              ; ===== 32 bits =====
        mov     edi, 1000h              ; limpiar tres tablas de 4096 bytes
        xor     eax, eax
        mov     ecx, 3 * 1024
        rep     stosd
        mov     dword [1000h], 2003h    ; PML4, fila 0 -> la tabla de 2000h
        mov     dword [2000h], 3003h    ; PDPT, fila 0 -> la tabla de 3000h
        mov     dword [3000h], 0083h    ; PD,   fila 0 -> la pagina de 2 MB que empieza en 0

        mov     eax, cr4                ; PAE
        or      eax, 1 shl 5
        mov     cr4, eax
        mov     eax, ___              ; donde esta la primera tabla
        ___
        mov     ecx, 0C0000080h         ; LME, en el registro EFER
        rdmsr
        or      eax, 1 shl 8
        wrmsr
        mov     eax, cr0                ; PG
        or      eax, 1 shl 31
        mov     cr0, eax
        jmp     18h:nova64

use64
nova64:                                 ; ===== 64 bits =====
        mov     rsi, texto
        mov     rdi, 0B8000h
        mov     ah, 0Eh
        call    escribir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

texto   db 'Se empieza por el principio.', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Archivos
despertar.inc
```asm
; despertar.inc - el sector de arranque: carga el resto del disco y entra en modo protegido.
; Tu programa sigue en la etiqueta protegido, con 32 bits y los segmentos listos.
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ah, 02h                 ; leer el resto del disco (DL ya trae cual)
        mov     al, SECTORES
        mov     cx, 0002h
        mov     dh, 0
        mov     bx, 7E00h
        int     13h
        jc      parado
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; A20
        or      al, 2
        out     92h, al
        cli
        lgdt    [gdtr]
        mov     eax, cr0                ; PE
        or      eax, 1
        mov     cr0, eax
        jmp     8:etapa2
parado:
        hlt
        jmp     parado
gdt:
        dq 0                            ; 00h: la fila nula
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits
        dq 00CF92000000FFFFh            ; 10h: datos
        dq 00AF9A000000FFFFh            ; 18h: codigo de 64 bits
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1
        dd gdt

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

org 7E00h                               ; la etapa 2
etapa2:
use32
        mov     ax, 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h
        jmp     protegido

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb                           ; (en 32 y en 64 bits estas ordenes son los mismos bytes:
        test    al, al                  ;  la rutina sirve para los dos)
        jz      .fin
        stosw
        jmp     escribir
.fin:   ret
```

#### Salida esperada
```
Se empieza por el principio.
```

#### Estado esperado
```
CR3 = 1000h
modo = 64
```

#### Solución
```asm
format binary
include 'despertar.inc'

protegido:                              ; ===== 32 bits =====
        mov     edi, 1000h              ; limpiar tres tablas de 4096 bytes
        xor     eax, eax
        mov     ecx, 3 * 1024
        rep     stosd
        mov     dword [1000h], 2003h    ; PML4, fila 0 -> la tabla de 2000h
        mov     dword [2000h], 3003h    ; PDPT, fila 0 -> la tabla de 3000h
        mov     dword [3000h], 0083h    ; PD,   fila 0 -> la pagina de 2 MB que empieza en 0

        mov     eax, cr4                ; PAE
        or      eax, 1 shl 5
        mov     cr4, eax
        mov     eax, 1000h              ; donde esta la primera tabla
        mov     cr3, eax
        mov     ecx, 0C0000080h         ; LME, en el registro EFER
        rdmsr
        or      eax, 1 shl 8
        wrmsr
        mov     eax, cr0                ; PG
        or      eax, 1 shl 31
        mov     cr0, eax
        jmp     18h:nova64

use64
nova64:                                 ; ===== 64 bits =====
        mov     rsi, texto
        mov     rdi, 0B8000h
        mov     ah, 0Eh
        call    escribir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

texto   db 'Se empieza por el principio.', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Al superarla
Una línea de luz une los tres mapas, del primero al último, y termina en los pies de Nova.

#### Imagen
- Una línea de luz naranja recorre toda la escalera caracol uniendo los tres mapas y llega hasta los pies de Nova del Despertar.

### Micro-misión R05-N05-P5 · Pedirlo por su nombre

```meta
lugar: La escalera de los mapas
personajes: Nova del Despertar, Sinapsis, Gheco
carta: rdmsr / wrmsr | leen y escriben un registro especial por número: el C0000080h es EFER
recompensa: xp 20, oro 20
```

#### Escena
Al pie de la escalera hay una puerta de luz, cerrada. —¿Y ahora qué falta? —*Que lo pidas* —dice el núcleo de bronce—. *Nadie despierta a otro sin permiso.*

#### Gheco sugiere
El permiso es el bit 8 de **EFER** (*Extended Feature Enable Register*, registro que prende funciones nuevas). Se llama **LME**: *Long Mode Enable*, habilitar el modo largo.

EFER es un **MSR**, un registro especial que se nombra por número:
1. el número va en `ECX`: `0C0000080h`;
2. `rdmsr` (*read MSR*) lo trae: la mitad de abajo queda en `EAX`;
3. se prende el bit;
4. `wrmsr` (*write MSR*) lo devuelve.

#### Desafío
Pedí el modo largo.

#### Pasos
1. Cambiá los tres `___`, en orden: `rdmsr`, `or      eax, 1 shl 8` y `wrmsr`.
2. Ejecutá.
3. Mirá EFER en la solapa *Anillo 0*: vale `500h`. El `100h` lo pediste vos; el `400h` lo prendió la CPU para decir «ya estoy».

#### Código inicial
```asm
format binary
include 'despertar.inc'

protegido:                              ; ===== 32 bits =====
        mov     edi, 1000h              ; limpiar tres tablas de 4096 bytes
        xor     eax, eax
        mov     ecx, 3 * 1024
        rep     stosd
        mov     dword [1000h], 2003h    ; PML4, fila 0 -> la tabla de 2000h
        mov     dword [2000h], 3003h    ; PDPT, fila 0 -> la tabla de 3000h
        mov     dword [3000h], 0083h    ; PD,   fila 0 -> la pagina de 2 MB que empieza en 0

        mov     eax, cr4                ; PAE
        or      eax, 1 shl 5
        mov     cr4, eax
        mov     eax, 1000h              ; CR3 = la primera tabla
        mov     cr3, eax
        mov     ecx, 0C0000080h         ; el numero de EFER
        ___                           ; leerlo
        ___            ; LME
        ___                           ; devolverlo
        mov     eax, cr0                ; PG
        or      eax, 1 shl 31
        mov     cr0, eax
        jmp     18h:nova64

use64
nova64:                                 ; ===== 64 bits =====
        mov     rsi, texto
        mov     rdi, 0B8000h
        mov     ah, 0Eh
        call    escribir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

texto   db 'Permiso para despertar.', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Archivos
despertar.inc
```asm
; despertar.inc - el sector de arranque: carga el resto del disco y entra en modo protegido.
; Tu programa sigue en la etiqueta protegido, con 32 bits y los segmentos listos.
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ah, 02h                 ; leer el resto del disco (DL ya trae cual)
        mov     al, SECTORES
        mov     cx, 0002h
        mov     dh, 0
        mov     bx, 7E00h
        int     13h
        jc      parado
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; A20
        or      al, 2
        out     92h, al
        cli
        lgdt    [gdtr]
        mov     eax, cr0                ; PE
        or      eax, 1
        mov     cr0, eax
        jmp     8:etapa2
parado:
        hlt
        jmp     parado
gdt:
        dq 0                            ; 00h: la fila nula
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits
        dq 00CF92000000FFFFh            ; 10h: datos
        dq 00AF9A000000FFFFh            ; 18h: codigo de 64 bits
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1
        dd gdt

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

org 7E00h                               ; la etapa 2
etapa2:
use32
        mov     ax, 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h
        jmp     protegido

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb                           ; (en 32 y en 64 bits estas ordenes son los mismos bytes:
        test    al, al                  ;  la rutina sirve para los dos)
        jz      .fin
        stosw
        jmp     escribir
.fin:   ret
```

#### Salida esperada
```
Permiso para despertar.
```

#### Estado esperado
```
EFER = 500h
modo = 64
```

#### Solución
```asm
format binary
include 'despertar.inc'

protegido:                              ; ===== 32 bits =====
        mov     edi, 1000h              ; limpiar tres tablas de 4096 bytes
        xor     eax, eax
        mov     ecx, 3 * 1024
        rep     stosd
        mov     dword [1000h], 2003h    ; PML4, fila 0 -> la tabla de 2000h
        mov     dword [2000h], 3003h    ; PDPT, fila 0 -> la tabla de 3000h
        mov     dword [3000h], 0083h    ; PD,   fila 0 -> la pagina de 2 MB que empieza en 0

        mov     eax, cr4                ; PAE
        or      eax, 1 shl 5
        mov     cr4, eax
        mov     eax, 1000h              ; CR3 = la primera tabla
        mov     cr3, eax
        mov     ecx, 0C0000080h         ; el numero de EFER
        rdmsr                           ; leerlo
        or      eax, 1 shl 8            ; LME
        wrmsr                           ; devolverlo
        mov     eax, cr0                ; PG
        or      eax, 1 shl 31
        mov     cr0, eax
        jmp     18h:nova64

use64
nova64:                                 ; ===== 64 bits =====
        mov     rsi, texto
        mov     rdi, 0B8000h
        mov     ah, 0Eh
        call    escribir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

texto   db 'Permiso para despertar.', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Al superarla
—Permiso —dice Nova. La puerta de luz, del otro lado, contesta con **su misma voz**: —Pasá. Te estaba esperando.

#### Imagen
- Una puerta de luz de amanecer al pie de la escalera; Nova del Despertar golpea suavemente y en la superficie se ve su propio reflejo, completo y sonriente.

### Micro-misión R05-N05-P6 · Despertar

```meta
lugar: La puerta de luz
personajes: Nova del Despertar, Gheco, Sinapsis
criatura: orc
carta: CR0, bit 31 (PG) | prende la paginación: con LME pedido, ahí empieza el modo largo
recompensa: xp 20, oro 20
```

#### Escena
Nova pone la mano en la puerta. Está tibia. Gheco se agarra del borde de su capa, que todavía es más idea que tela. —¿Lista? —Desde que me apagaron —dice Nova.

#### Gheco sugiere
Quedan dos cosas.

**PG**, el bit 31 de `CR0`: prende la paginación. Como LME ya está pedido, en ese instante la CPU entra en modo largo.

**El salto lejano**, igual que al pasar a 32 bits: hace falta para que `CS` tenga una fila de 64 bits. En la GDT de `despertar.inc` es la cuarta: 0, `08h`, `10h`, **`18h`**.

#### Desafío
Prendé la paginación y saltá a los 64 bits.

#### Pasos
1. Cambiá el primer `___` por `or      eax, 1 shl 31`.
2. En el salto, poné `18h` en lugar del otro `___`.
3. Ejecutá, y después corrélo paso a paso: mirá cómo `EAX` y los demás se estiran a `RAX`.

#### Código inicial
```asm
format binary
include 'despertar.inc'

protegido:                              ; ===== 32 bits =====
        mov     edi, 1000h              ; limpiar tres tablas de 4096 bytes
        xor     eax, eax
        mov     ecx, 3 * 1024
        rep     stosd
        mov     dword [1000h], 2003h    ; PML4, fila 0 -> la tabla de 2000h
        mov     dword [2000h], 3003h    ; PDPT, fila 0 -> la tabla de 3000h
        mov     dword [3000h], 0083h    ; PD,   fila 0 -> la pagina de 2 MB que empieza en 0

        mov     eax, cr4                ; PAE
        or      eax, 1 shl 5
        mov     cr4, eax
        mov     eax, 1000h              ; CR3 = la primera tabla
        mov     cr3, eax
        mov     ecx, 0C0000080h         ; LME, en el registro EFER
        rdmsr
        or      eax, 1 shl 8
        wrmsr
        mov     eax, cr0
        ___           ; PG: prender la paginacion
        mov     cr0, eax
        jmp     ___:nova64              ; el salto lejano

use64
nova64:                                 ; ===== 64 bits =====
        mov     rsi, texto
        mov     rdi, 0B8000h
        mov     ah, 0Eh
        call    escribir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

texto   db 'Buen dia. Soy Nova. Tengo 64 bits.', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Archivos
despertar.inc
```asm
; despertar.inc - el sector de arranque: carga el resto del disco y entra en modo protegido.
; Tu programa sigue en la etiqueta protegido, con 32 bits y los segmentos listos.
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ah, 02h                 ; leer el resto del disco (DL ya trae cual)
        mov     al, SECTORES
        mov     cx, 0002h
        mov     dh, 0
        mov     bx, 7E00h
        int     13h
        jc      parado
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; A20
        or      al, 2
        out     92h, al
        cli
        lgdt    [gdtr]
        mov     eax, cr0                ; PE
        or      eax, 1
        mov     cr0, eax
        jmp     8:etapa2
parado:
        hlt
        jmp     parado
gdt:
        dq 0                            ; 00h: la fila nula
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits
        dq 00CF92000000FFFFh            ; 10h: datos
        dq 00AF9A000000FFFFh            ; 18h: codigo de 64 bits
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1
        dd gdt

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

org 7E00h                               ; la etapa 2
etapa2:
use32
        mov     ax, 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h
        jmp     protegido

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb                           ; (en 32 y en 64 bits estas ordenes son los mismos bytes:
        test    al, al                  ;  la rutina sirve para los dos)
        jz      .fin
        stosw
        jmp     escribir
.fin:   ret
```

#### Salida esperada
```
Buen dia. Soy Nova. Tengo 64 bits.
```

#### Estado esperado
```
modo = 64
CS = 0018h
CR0 = 80000011h
```

#### Solución
```asm
format binary
include 'despertar.inc'

protegido:                              ; ===== 32 bits =====
        mov     edi, 1000h              ; limpiar tres tablas de 4096 bytes
        xor     eax, eax
        mov     ecx, 3 * 1024
        rep     stosd
        mov     dword [1000h], 2003h    ; PML4, fila 0 -> la tabla de 2000h
        mov     dword [2000h], 3003h    ; PDPT, fila 0 -> la tabla de 3000h
        mov     dword [3000h], 0083h    ; PD,   fila 0 -> la pagina de 2 MB que empieza en 0

        mov     eax, cr4                ; PAE
        or      eax, 1 shl 5
        mov     cr4, eax
        mov     eax, 1000h              ; CR3 = la primera tabla
        mov     cr3, eax
        mov     ecx, 0C0000080h         ; LME, en el registro EFER
        rdmsr
        or      eax, 1 shl 8
        wrmsr
        mov     eax, cr0
        or      eax, 1 shl 31           ; PG: prender la paginacion
        mov     cr0, eax
        jmp     18h:nova64              ; el salto lejano

use64
nova64:                                 ; ===== 64 bits =====
        mov     rsi, texto
        mov     rdi, 0B8000h
        mov     ah, 0Eh
        call    escribir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

texto   db 'Buen dia. Soy Nova. Tengo 64 bits.', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Al superarla
La luz sube de golpe, del piso a la punta del pelo. Ya no hay puntitos ni contornos. Hay una mujer con un traje azul noche, cruzado de líneas del color de la mañana, que abre los ojos.

—Buen día —dice **Nova del Despertar**.

Gheco llora un poco. Dice que es polvo.

#### Imagen
- Nova del Despertar por primera vez completa: traje azul noche, opaco y cerrado hasta el cuello, con líneas de neón que van del naranja al rosa como un amanecer y detalles cian; el guantelete brilla en su mano y detrás se abre una puerta de luz.
- Gheco se seca los ojos; el núcleo de bronce brilla entre sus manos.

### Micro-misión R05-N05-P7 · Un número que antes no entraba

```meta
lugar: La sala del amanecer
personajes: Nova del Despertar, Gheco
carta: mul rbx | multiplica RAX por RBX, con 64 bits: entran números de hasta 18 trillones
recompensa: xp 20, oro 20
```

#### Escena
—¿Y qué se siente? —pregunta Gheco. Nova lo piensa. —Se siente… **lugar**.

#### Gheco sugiere
El factorial de 20 es 1 × 2 × 3 × … × 20: más de dos trillones. En 32 bits el número más grande es 4.294.967.295: no entra ni el factorial de 13.

`mul rbx` multiplica `RAX` por `RBX` y deja el resultado en `RAX`. El programa va multiplicando por 20, por 19, por 18… hasta el 1.

Para mostrarlo se divide por 10 muchas veces, como siempre: cada resto es una cifra, de atrás para adelante. Acá las cifras se escriben **de derecha a izquierda** directo en la pantalla.

#### Desafío
Completá el bucle del factorial.

#### Pasos
1. Cambiá el primer `___` por `mul     rbx`.
2. Cambiá el segundo por `dec     rbx`.
3. Ejecutá: tiene que dar 2432902008176640000.

#### Código inicial
```asm
format binary
include 'despertar.inc'

protegido:                              ; ===== 32 bits =====
        mov     edi, 1000h              ; limpiar tres tablas de 4096 bytes
        xor     eax, eax
        mov     ecx, 3 * 1024
        rep     stosd
        mov     dword [1000h], 2003h    ; PML4, fila 0 -> la tabla de 2000h
        mov     dword [2000h], 3003h    ; PDPT, fila 0 -> la tabla de 3000h
        mov     dword [3000h], 0083h    ; PD,   fila 0 -> la pagina de 2 MB que empieza en 0

        mov     eax, cr4                ; PAE
        or      eax, 1 shl 5
        mov     cr4, eax
        mov     eax, 1000h              ; CR3 = la primera tabla
        mov     cr3, eax
        mov     ecx, 0C0000080h         ; LME, en el registro EFER
        rdmsr
        or      eax, 1 shl 8
        wrmsr
        mov     eax, cr0                ; PG
        or      eax, 1 shl 31
        mov     cr0, eax
        jmp     18h:nova64

use64
nova64:                                 ; ===== 64 bits =====
        mov     rsi, texto
        mov     rdi, 0B8000h
        mov     ah, 0Eh
        call    escribir

        mov     rax, 1                  ; el resultado
        mov     rbx, 20                 ; 20, 19, 18...
factorial:
        ___                     ; RAX = RAX * RBX
        ___                     ; el que sigue
        jnz     factorial

        mov     rdi, 0B8000h + 30 * 2   ; la ultima cifra: columna 30
        mov     rcx, 10
cifra:
        xor     edx, edx
        div     rcx                     ; el resto, en DL
        add     dl, '0'
        mov     dh, 0Fh                 ; blanco
        mov     [rdi], dx
        sub     rdi, 2                  ; una columna a la izquierda
        test    rax, rax
        jnz     cifra
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

texto   db '20! = ', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Archivos
despertar.inc
```asm
; despertar.inc - el sector de arranque: carga el resto del disco y entra en modo protegido.
; Tu programa sigue en la etiqueta protegido, con 32 bits y los segmentos listos.
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ah, 02h                 ; leer el resto del disco (DL ya trae cual)
        mov     al, SECTORES
        mov     cx, 0002h
        mov     dh, 0
        mov     bx, 7E00h
        int     13h
        jc      parado
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; A20
        or      al, 2
        out     92h, al
        cli
        lgdt    [gdtr]
        mov     eax, cr0                ; PE
        or      eax, 1
        mov     cr0, eax
        jmp     8:etapa2
parado:
        hlt
        jmp     parado
gdt:
        dq 0                            ; 00h: la fila nula
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits
        dq 00CF92000000FFFFh            ; 10h: datos
        dq 00AF9A000000FFFFh            ; 18h: codigo de 64 bits
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1
        dd gdt

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

org 7E00h                               ; la etapa 2
etapa2:
use32
        mov     ax, 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h
        jmp     protegido

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb                           ; (en 32 y en 64 bits estas ordenes son los mismos bytes:
        test    al, al                  ;  la rutina sirve para los dos)
        jz      .fin
        stosw
        jmp     escribir
.fin:   ret
```

#### Salida esperada
```
20! =       2432902008176640000
```

#### Estado esperado
```
modo = 64
```

#### Solución
```asm
format binary
include 'despertar.inc'

protegido:                              ; ===== 32 bits =====
        mov     edi, 1000h              ; limpiar tres tablas de 4096 bytes
        xor     eax, eax
        mov     ecx, 3 * 1024
        rep     stosd
        mov     dword [1000h], 2003h    ; PML4, fila 0 -> la tabla de 2000h
        mov     dword [2000h], 3003h    ; PDPT, fila 0 -> la tabla de 3000h
        mov     dword [3000h], 0083h    ; PD,   fila 0 -> la pagina de 2 MB que empieza en 0

        mov     eax, cr4                ; PAE
        or      eax, 1 shl 5
        mov     cr4, eax
        mov     eax, 1000h              ; CR3 = la primera tabla
        mov     cr3, eax
        mov     ecx, 0C0000080h         ; LME, en el registro EFER
        rdmsr
        or      eax, 1 shl 8
        wrmsr
        mov     eax, cr0                ; PG
        or      eax, 1 shl 31
        mov     cr0, eax
        jmp     18h:nova64

use64
nova64:                                 ; ===== 64 bits =====
        mov     rsi, texto
        mov     rdi, 0B8000h
        mov     ah, 0Eh
        call    escribir

        mov     rax, 1                  ; el resultado
        mov     rbx, 20                 ; 20, 19, 18...
factorial:
        mul     rbx                     ; RAX = RAX * RBX
        dec     rbx                     ; el que sigue
        jnz     factorial

        mov     rdi, 0B8000h + 30 * 2   ; la ultima cifra: columna 30
        mov     rcx, 10
cifra:
        xor     edx, edx
        div     rcx                     ; el resto, en DL
        add     dl, '0'
        mov     dh, 0Fh                 ; blanco
        mov     [rdi], dx
        sub     rdi, 2                  ; una columna a la izquierda
        test    rax, rax
        jnz     cifra
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

texto   db '20! = ', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Al superarla
El número cruza la sala entera. Gheco lo recorre caminando, y tarda. —Dos trillones —dice, sin aire—. ¡Dos trillones, y no llamaste a nadie!

#### Imagen
- Una sala del color del amanecer cruzada por un número larguísimo hecho de luz blanca; Gheco lo recorre de punta a punta.
- Nova del Despertar, de cuerpo completo, lo mira con los brazos cruzados y una sonrisa.

### Micro-misión R05-N05-P8 · El Encargo del Gremio: un giga de mapa

```meta
lugar: La sala del amanecer
personajes: Nova del Despertar, Gheco, Sinapsis
criatura: ogre
carta: 512 filas de 2 MB | la PD completa mapea 1 GB: cada fila suma 200000h a la anterior
recompensa: xp 30, oro 30
```

#### Escena
Nova camina hasta el borde de la sala y estira la mano. **No hay nada más allá.** Literalmente. El papelito del Gremio aparece pegado en la nada: *«Falta mapa.»*

#### Gheco sugiere
Solo mapeamos 2 MB. Este programa escribe en la dirección `900000h` (9 MB), que no figura en ninguna fila: **falta de página**. La CPU deja la dirección que falló en `CR2`; está en el mensaje.

La solución es llenar las 512 filas de la PD, con un bucle:
- la primera es `0083h`;
- cada una suma **`200000h`** (2 MB) a la anterior;
- cada fila ocupa 8 bytes, y los 4 de arriba ya están en cero.

512 × 2 MB = 1 GB.

#### Desafío
Mapeá el primer giga completo.

#### Pasos
1. Ejecutá y mirá qué dirección falló.
2. Completá el bucle `fila:` con cuatro renglones: `mov [edi], eax`, `add eax, 200000h`, `add edi, 8` y `loop fila`.
3. Ejecutá de nuevo.

#### Código inicial
```asm
format binary
include 'despertar.inc'

protegido:                              ; ===== 32 bits =====
        mov     edi, 1000h              ; limpiar tres tablas
        xor     eax, eax
        mov     ecx, 3 * 1024
        rep     stosd
        mov     dword [1000h], 2003h
        mov     dword [2000h], 3003h
        mov     dword [3000h], 0083h    ; la primera fila

        mov     edi, 3000h              ; las 512 filas de la PD
        mov     eax, 0083h
        mov     ecx, 512
fila:

        mov     eax, cr4                ; PAE
        or      eax, 1 shl 5
        mov     cr4, eax
        mov     eax, 1000h              ; CR3 = la primera tabla
        mov     cr3, eax
        mov     ecx, 0C0000080h         ; LME, en el registro EFER
        rdmsr
        or      eax, 1 shl 8
        wrmsr
        mov     eax, cr0                ; PG
        or      eax, 1 shl 31
        mov     cr0, eax
        jmp     18h:nova64

use64
nova64:                                 ; ===== 64 bits =====
        mov     rax, 'Lejos 9M'         ; ocho letras en un registro
        mov     [900000h], rax          ; bien lejos, a los 9 MB
        mov     rbx, [900000h]          ; y traerlas

        mov     rsi, texto
        mov     rdi, 0B8000h
        mov     ah, 0Eh
        call    escribir
        mov     rcx, 8
letra:
        mov     al, bl                  ; la letra de mas abajo
        stosw
        shr     rbx, 8                  ; y baja la que sigue
        loop    letra
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

texto   db 'Vuelve de lejos: ', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Archivos
despertar.inc
```asm
; despertar.inc - el sector de arranque: carga el resto del disco y entra en modo protegido.
; Tu programa sigue en la etiqueta protegido, con 32 bits y los segmentos listos.
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ah, 02h                 ; leer el resto del disco (DL ya trae cual)
        mov     al, SECTORES
        mov     cx, 0002h
        mov     dh, 0
        mov     bx, 7E00h
        int     13h
        jc      parado
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; A20
        or      al, 2
        out     92h, al
        cli
        lgdt    [gdtr]
        mov     eax, cr0                ; PE
        or      eax, 1
        mov     cr0, eax
        jmp     8:etapa2
parado:
        hlt
        jmp     parado
gdt:
        dq 0                            ; 00h: la fila nula
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits
        dq 00CF92000000FFFFh            ; 10h: datos
        dq 00AF9A000000FFFFh            ; 18h: codigo de 64 bits
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1
        dd gdt

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

org 7E00h                               ; la etapa 2
etapa2:
use32
        mov     ax, 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h
        jmp     protegido

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb                           ; (en 32 y en 64 bits estas ordenes son los mismos bytes:
        test    al, al                  ;  la rutina sirve para los dos)
        jz      .fin
        stosw
        jmp     escribir
.fin:   ret
```

#### Salida esperada
```
Vuelve de lejos: Lejos 9M
```

#### Estado esperado
```
modo = 64
```

#### Solución
```asm
format binary
include 'despertar.inc'

protegido:                              ; ===== 32 bits =====
        mov     edi, 1000h              ; limpiar tres tablas
        xor     eax, eax
        mov     ecx, 3 * 1024
        rep     stosd
        mov     dword [1000h], 2003h
        mov     dword [2000h], 3003h
        mov     dword [3000h], 0083h    ; la primera fila

        mov     edi, 3000h              ; las 512 filas de la PD
        mov     eax, 0083h
        mov     ecx, 512
fila:
        mov     [edi], eax              ; esta pagina
        add     eax, 200000h            ; la que sigue, 2 MB mas alla
        add     edi, 8
        loop    fila

        mov     eax, cr4                ; PAE
        or      eax, 1 shl 5
        mov     cr4, eax
        mov     eax, 1000h              ; CR3 = la primera tabla
        mov     cr3, eax
        mov     ecx, 0C0000080h         ; LME, en el registro EFER
        rdmsr
        or      eax, 1 shl 8
        wrmsr
        mov     eax, cr0                ; PG
        or      eax, 1 shl 31
        mov     cr0, eax
        jmp     18h:nova64

use64
nova64:                                 ; ===== 64 bits =====
        mov     rax, 'Lejos 9M'         ; ocho letras en un registro
        mov     [900000h], rax          ; bien lejos, a los 9 MB
        mov     rbx, [900000h]          ; y traerlas

        mov     rsi, texto
        mov     rdi, 0B8000h
        mov     ah, 0Eh
        call    escribir
        mov     rcx, 8
letra:
        mov     al, bl                  ; la letra de mas abajo
        stosw
        shr     rbx, 8                  ; y baja la que sigue
        loop    letra
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

texto   db 'Vuelve de lejos: ', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Al superarla
La sala crece. Las paredes se alejan tanto que se pierden de vista, y donde no había nada, ahora hay **lugar**.

Y en el fondo de ese lugar, sentado delante de la última puerta, hay alguien. Tiene el casco inclinado y las dos manos ocupadas.

#### Imagen
- Una sala que se extiende hasta el horizonte, con piso cuadriculado de páginas de luz de amanecer; al fondo, la silueta diminuta por la distancia de una armadura colosal sentada ante una puerta.
- Nova del Despertar y Gheco, de espaldas, la miran.

## R05-N06 · Jefe: el Guardián del Anillo 0

```meta
tipo: jefe
criatura: guardian
padre: R05-N05
precio: 0
insignia: Sello del Guardián del Anillo 0
insignia_descripcion: Encendiste una PC desde el primer sector, la llevaste a 64 bits y le enseñaste a dormir y atender: reloj, teclado y errores, sin ningún sistema abajo.
temas: maq.interrupciones, maq.arranque
usa: maq.paginacion, maq.pila, maq.memoria
```

### Crónica

De cerca, el Guardián es del tamaño de un edificio. Está sentado, y no porque quiera: si se levanta, no alcanza a todo.

Con una mano sostiene un reloj, que golpea dieciocho veces por segundo. Con la otra atiende una puerta con un teclado, donde siempre hay alguien llamando. Con el pie traba una tercera, que dice *Errores*. Hace cuarenta años que está así.

**—NO PASÁS** —dice—. **SI ME DISTRAIGO, SE CAE TODO.**

Nova mira el reloj, la puerta, el pie. Mira el casco inclinado. Y se da cuenta de que no está cuidando la puerta. **Está solo.**

—¿Y si te ayudo?

El Guardián tarda en contestar. Parece que en cuarenta años nadie se lo preguntó.

### Objetivos

Atender interrupciones en 64 bits: armar la IDT, escribir manejadores que devuelvan todo como estaba, mudar las del reloj y el teclado, avisar que terminaste y atrapar un error de la CPU. Con eso, dejar la máquina andando sin nadie abajo.

### Antes de empezar

- El modo largo.
- La pila: `push` y `pop`.
- Puertos: `in` y `out`.

### Explicación

#### Qué es una interrupción
Algo que hace que la CPU **deje lo que está haciendo**, corra otra rutina y después vuelva exactamente adonde estaba. Hay de tres clases:

| Clase | Quién la causa | Ejemplo |
|---|---|---|
| Por programa | la orden `int` | `int 40h` |
| De un aparato | el reloj, el teclado, el disco | una tecla |
| Excepción | la CPU, cuando no puede seguir | dividir por cero |

#### La IDT: la agenda
(*Interrupt Descriptor Table*, tabla de descriptores de interrupción.) Son 256 filas, una por número. Cada una dice qué rutina atiende. En 64 bits miden 16 bytes, y tienen la dirección **partida en tres pedazos**, cosas de cuando la fueron agrandando.

Armar una fila es siempre igual, y ya está hecho en `puerta.inc`, en la solapa *Archivos*:
```asm
        mov     edi, 40h                ; el numero de la interrupcion
        mov     rax, atender            ; quien la atiende
        call    puerta
```
**`lidt`** (*load IDT*) le dice a la CPU dónde está la agenda, igual que `lgdt` con la otra tabla.

#### Cómo se escribe un manejador
Un **manejador** es la rutina que atiende. Tiene dos reglas:
- **Dejar todo como estaba.** El programa interrumpido no se enteró de nada: si le cambiás `RAX`, le arruinás una cuenta. Se guarda con `push` lo que se vaya a usar, y se devuelve con `pop`, al revés.
- **Terminar con `iretq`**, no con `ret`. Al entrar, la CPU dejó cinco cosas en la pila (dónde estaba, sus banderas y su pila); `iretq` las saca todas.

#### El PIC: la recepción
El reloj y el teclado no hablan directo con la CPU: pasan por un chip, el **PIC** (*Programmable Interrupt Controller*, controlador de interrupciones). Los aparatos tienen un número, la **IRQ**: el reloj es la 0 y el teclado, la 1.

Dos cosas que hay que saber:
- De fábrica, el PIC usa los números 8 a 15, que **son los mismos** que la CPU usa para sus errores. Hay que mudarlo: por costumbre, a partir del `20h`. Reloj, `20h`; teclado, `21h`.
- Después de atender hay que avisarle: **EOI** (*End Of Interrupt*, fin de la interrupción), un `20h` al puerto `20h`. Si no, no vuelve a llamar.

#### Las excepciones
Los números 0 a 31 son de la CPU. Los que más vas a ver:

| Número | Qué pasó |
|---|---|
| 0 | dividiste por cero |
| 6 | esos bytes no son ninguna orden |
| 13 | algo prohibido |
| 14 | falta de página |

Un sistema operativo atiende todas. Cuando Windows dice que un programa «dejó de funcionar», lo que hubo abajo fue una de estas.

#### Lo que ya está hecho
`largo.inc` tiene todo lo que construiste: del sector de arranque al modo largo. Tu programa empieza en `nova64`. `IDT` es la dirección de la agenda, ya limpia.

### Código de ejemplo

Una interrupción propia, la `40h`.


main.asm
```asm
format binary
include 'largo.inc'                     ; del arranque al modo largo

nova64:
        mov     edi, 40h                ; la interrupcion 40h...
        mov     rax, atender            ; ...la atiende esta rutina
        call    puerta
        lidt    [idtr]                  ; aca esta la agenda

        mov     rdi, 0B8000h
        int     40h                     ; llamar
        int     40h                     ; y otra vez
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

atender:                                ; RDI = donde escribir
        push    rax                     ; guardar lo que vamos a usar
        push    rsi
        mov     rsi, texto
        mov     ah, 0Eh
        call    escribir
        pop     rsi                     ; devolverlo, al reves
        pop     rax
        iretq                           ; y volver adonde estaba

include 'puerta.inc'

texto   db 'Yo atiendo. ', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

largo.inc
```asm
; largo.inc - del primer sector al modo largo, de una vez.
; Tu programa sigue en la etiqueta nova64, con 64 bits. Deja lista (vacia) la IDT en 4000h.
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ah, 02h                 ; leer el resto del disco (DL ya trae cual)
        mov     al, SECTORES
        mov     cx, 0002h
        mov     dh, 0
        mov     bx, 7E00h
        int     13h
        jc      parado
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; A20
        or      al, 2
        out     92h, al
        cli
        lgdt    [gdtr]
        mov     eax, cr0                ; PE
        or      eax, 1
        mov     cr0, eax
        jmp     8:etapa2
parado:
        hlt
        jmp     parado
gdt:
        dq 0                            ; 00h: la fila nula
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits
        dq 00CF92000000FFFFh            ; 10h: datos
        dq 00AF9A000000FFFFh            ; 18h: codigo de 64 bits
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1
        dd gdt

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

IDT = 4000h                             ; la agenda de interrupciones: 256 filas de 16 bytes

org 7E00h                               ; la etapa 2
etapa2:
use32
        mov     ax, 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h
        mov     edi, 1000h              ; limpiar las tres tablas y la IDT
        xor     eax, eax
        mov     ecx, 4 * 1024
        rep     stosd
        mov     dword [1000h], 2003h
        mov     dword [2000h], 3003h
        mov     dword [3000h], 0083h
        mov     eax, cr4                ; PAE
        or      eax, 1 shl 5
        mov     cr4, eax
        mov     eax, 1000h              ; CR3 = la primera tabla
        mov     cr3, eax
        mov     ecx, 0C0000080h         ; LME, en el registro EFER
        rdmsr
        or      eax, 1 shl 8
        wrmsr
        mov     eax, cr0                ; PG
        or      eax, 1 shl 31
        mov     cr0, eax
        jmp     18h:nova64

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb                           ; (en 32 y en 64 bits estas ordenes son los mismos bytes:
        test    al, al                  ;  la rutina sirve para los dos)
        jz      .fin
        stosw
        jmp     escribir
.fin:   ret

use64
```

puerta.inc
```asm
; puerta.inc - anota una fila en la IDT.
; EDI = el numero de la interrupcion, RAX = la direccion de quien la atiende.
puerta:
        shl     rdi, 4                  ; cada fila mide 16 bytes
        add     rdi, IDT
        mov     [rdi], ax               ; la direccion, partida en tres: bits 0 a 15
        mov     word [rdi+2], 18h       ; el segmento de codigo de 64 bits
        mov     word [rdi+4], 8E00h     ; presente, y con las interrupciones apagadas al entrar
        shr     rax, 16
        mov     [rdi+6], ax             ; bits 16 a 31
        shr     rax, 16
        mov     [rdi+8], eax            ; bits 32 a 63
        mov     dword [rdi+12], 0
        ret

idtr:                                   ; lo que lee lidt
        dw 256 * 16 - 1                 ; cuanto mide la tabla, menos 1
        dq IDT                          ; donde esta
```

### Salida esperada

```
Yo atiendo. Yo atiendo.
```

### ¿Para qué sirve?

Esto es lo que hace un sistema operativo casi todo el tiempo: **dormir y atender**. Cada tecla que apretás, cada movimiento del mouse, cada paquete que llega por la red es una interrupción. Y entre una y otra, un `hlt`: por eso tu compu no hierve.

### Errores habituales

**Orco: `ret` en lugar de `iretq`.** La pila queda corrida y el programa vuelve a cualquier lado.

**Ogro: no guardar los registros.** Anda casi siempre, y falla cuando menos lo esperás.

**Ogro: olvidar el EOI.** El reloj late una sola vez, y nunca más.

**Troll: `sti` antes de tener la agenda.** El primer latido es triple falta.

**Goblin: atender también cuando sueltan la tecla.** El teclado avisa dos veces: al apretar y al soltar, con el bit 7 prendido.

### Prueba del sello

- ¿Qué tres clases de interrupciones hay?
- ¿Qué guarda cada fila de la IDT?
- ¿Por qué se termina con `iretq` y no con `ret`?
- ¿Por qué hay que mudar las interrupciones del PIC?
- ¿Qué es el EOI?

### Micro-misión R05-N06-P1 · La agenda

```meta
lugar: La última puerta
personajes: Nova del Despertar, Gheco, el Guardián del Anillo 0
criatura: guardian
carta: lidt [idtr] | le dice a la CPU dónde está la IDT, la agenda de quién atiende cada interrupción
recompensa: xp 25, oro 25
```

#### Escena
—¿Dónde anotás quién atiende cada cosa? —pregunta Nova. **—ACÁ** —dice el Guardián, y se toca el casco—. **TODO ACÁ.** —Con razón.

#### Gheco sugiere
La fila de la `40h` ya está escrita: `puerta` anotó que la atiende `atender`. Pero la CPU no sabe **dónde está la agenda**.

Se le dice con `lidt [idtr]`. `idtr` está en `puerta.inc`: cuánto mide la tabla menos 1, y su dirección. Es igual que `lgdt`.

Sin eso, `int 40h` busca en cualquier parte: triple falta.

#### Desafío
Decile a la CPU dónde está la agenda.

#### Pasos
1. Ejecutá y leé el mensaje.
2. Abajo de `call    puerta`, agregá `lidt    [idtr]`.
3. Ejecutá de nuevo.
4. En la solapa *Archivos*, mirá cómo `puerta.inc` parte la dirección en tres.

#### Código inicial
```asm
format binary
include 'largo.inc'

nova64:
        mov     edi, 40h                ; la interrupcion 40h...
        mov     rax, atender            ; ...la atiende esta rutina
        call    puerta

        int     40h                     ; llamar
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

atender:
        push    rax
        push    rsi
        push    rdi
        mov     rsi, texto
        mov     rdi, 0B8000h
        mov     ah, 0Eh
        call    escribir
        pop     rdi
        pop     rsi
        pop     rax
        iretq

include 'puerta.inc'

texto   db 'Llamaste a la 40h. Atiendo yo.', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Archivos
largo.inc
```asm
; largo.inc - del primer sector al modo largo, de una vez.
; Tu programa sigue en la etiqueta nova64, con 64 bits. Deja lista (vacia) la IDT en 4000h.
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ah, 02h                 ; leer el resto del disco (DL ya trae cual)
        mov     al, SECTORES
        mov     cx, 0002h
        mov     dh, 0
        mov     bx, 7E00h
        int     13h
        jc      parado
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; A20
        or      al, 2
        out     92h, al
        cli
        lgdt    [gdtr]
        mov     eax, cr0                ; PE
        or      eax, 1
        mov     cr0, eax
        jmp     8:etapa2
parado:
        hlt
        jmp     parado
gdt:
        dq 0                            ; 00h: la fila nula
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits
        dq 00CF92000000FFFFh            ; 10h: datos
        dq 00AF9A000000FFFFh            ; 18h: codigo de 64 bits
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1
        dd gdt

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

IDT = 4000h                             ; la agenda de interrupciones: 256 filas de 16 bytes

org 7E00h                               ; la etapa 2
etapa2:
use32
        mov     ax, 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h
        mov     edi, 1000h              ; limpiar las tres tablas y la IDT
        xor     eax, eax
        mov     ecx, 4 * 1024
        rep     stosd
        mov     dword [1000h], 2003h
        mov     dword [2000h], 3003h
        mov     dword [3000h], 0083h
        mov     eax, cr4                ; PAE
        or      eax, 1 shl 5
        mov     cr4, eax
        mov     eax, 1000h              ; CR3 = la primera tabla
        mov     cr3, eax
        mov     ecx, 0C0000080h         ; LME, en el registro EFER
        rdmsr
        or      eax, 1 shl 8
        wrmsr
        mov     eax, cr0                ; PG
        or      eax, 1 shl 31
        mov     cr0, eax
        jmp     18h:nova64

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb                           ; (en 32 y en 64 bits estas ordenes son los mismos bytes:
        test    al, al                  ;  la rutina sirve para los dos)
        jz      .fin
        stosw
        jmp     escribir
.fin:   ret

use64
```

puerta.inc
```asm
; puerta.inc - anota una fila en la IDT.
; EDI = el numero de la interrupcion, RAX = la direccion de quien la atiende.
puerta:
        shl     rdi, 4                  ; cada fila mide 16 bytes
        add     rdi, IDT
        mov     [rdi], ax               ; la direccion, partida en tres: bits 0 a 15
        mov     word [rdi+2], 18h       ; el segmento de codigo de 64 bits
        mov     word [rdi+4], 8E00h     ; presente, y con las interrupciones apagadas al entrar
        shr     rax, 16
        mov     [rdi+6], ax             ; bits 16 a 31
        shr     rax, 16
        mov     [rdi+8], eax            ; bits 32 a 63
        mov     dword [rdi+12], 0
        ret

idtr:                                   ; lo que lee lidt
        dw 256 * 16 - 1                 ; cuanto mide la tabla, menos 1
        dq IDT                          ; donde esta
```

#### Salida esperada
```
Llamaste a la 40h. Atiendo yo.
```

#### Solución
```asm
format binary
include 'largo.inc'

nova64:
        mov     edi, 40h                ; la interrupcion 40h...
        mov     rax, atender            ; ...la atiende esta rutina
        call    puerta
        lidt    [idtr]                  ; aca esta la agenda

        int     40h                     ; llamar
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

atender:
        push    rax
        push    rsi
        push    rdi
        mov     rsi, texto
        mov     rdi, 0B8000h
        mov     ah, 0Eh
        call    escribir
        pop     rdi
        pop     rsi
        pop     rax
        iretq

include 'puerta.inc'

texto   db 'Llamaste a la 40h. Atiendo yo.', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Al superarla
Nova abre un cuaderno de 256 renglones y escribe el primero. El Guardián lo mira como quien ve por primera vez una silla.

#### Imagen
- Nova del Despertar sostiene abierto un cuaderno luminoso con 256 renglones, uno solo escrito.
- El Guardián del Anillo 0, una armadura colosal sentada con grietas de luz roja, baja el casco para mirarlo; Gheco, diminuto, le hace señas.

### Micro-misión R05-N06-P2 · Volver como si nada

```meta
lugar: La última puerta
personajes: Nova del Despertar, Gheco
criatura: ogre
carta: iretq | vuelve de una interrupción: saca de la pila las cinco cosas que dejó la CPU
recompensa: xp 25, oro 25
```

#### Escena
Nova atiende una llamada y vuelve. Pero vuelve **a otro lugar**: a un pasillo que no conoce, con la mochila de otra persona.

#### Gheco sugiere
Un `call` deja en la pila una sola cosa: a dónde volver. Una interrupción deja **cinco**: la dirección, `CS`, las banderas, `RSP` y `SS`.

`ret` saca una. Las otras cuatro quedan en la pila, y cuando el programa hace su propio `ret`, toma una de esas por dirección y salta a cualquier lado.

**`iretq`** (*interrupt return*, con `q` de 64 bits) saca las cinco.

#### Desafío
Terminá el manejador como corresponde.

#### Pasos
1. Ejecutá: dice que atendió, pero nunca aparece el segundo texto.
2. Al final de `atender`, cambiá `ret` por `iretq`.
3. Ejecutá de nuevo.

#### Código inicial
```asm
format binary
include 'largo.inc'

nova64:
        mov     edi, 40h
        mov     rax, atender
        call    puerta
        lidt    [idtr]

        call    trabajar                ; una rutina comun, que usa la 40h
        mov     rsi, texto2
        mov     rdi, 0B8000h + 160
        mov     ah, 0Bh
        call    escribir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

trabajar:
        int     40h
        ret                             ; este ret necesita la pila sana

atender:
        push    rax
        push    rsi
        push    rdi
        mov     rsi, texto1
        mov     rdi, 0B8000h
        mov     ah, 0Eh
        call    escribir
        pop     rdi
        pop     rsi
        pop     rax
        ret

include 'puerta.inc'

texto1  db 'Atendi.', 0
texto2  db 'Y volvi justo adonde estaba.', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Archivos
largo.inc
```asm
; largo.inc - del primer sector al modo largo, de una vez.
; Tu programa sigue en la etiqueta nova64, con 64 bits. Deja lista (vacia) la IDT en 4000h.
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ah, 02h                 ; leer el resto del disco (DL ya trae cual)
        mov     al, SECTORES
        mov     cx, 0002h
        mov     dh, 0
        mov     bx, 7E00h
        int     13h
        jc      parado
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; A20
        or      al, 2
        out     92h, al
        cli
        lgdt    [gdtr]
        mov     eax, cr0                ; PE
        or      eax, 1
        mov     cr0, eax
        jmp     8:etapa2
parado:
        hlt
        jmp     parado
gdt:
        dq 0                            ; 00h: la fila nula
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits
        dq 00CF92000000FFFFh            ; 10h: datos
        dq 00AF9A000000FFFFh            ; 18h: codigo de 64 bits
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1
        dd gdt

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

IDT = 4000h                             ; la agenda de interrupciones: 256 filas de 16 bytes

org 7E00h                               ; la etapa 2
etapa2:
use32
        mov     ax, 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h
        mov     edi, 1000h              ; limpiar las tres tablas y la IDT
        xor     eax, eax
        mov     ecx, 4 * 1024
        rep     stosd
        mov     dword [1000h], 2003h
        mov     dword [2000h], 3003h
        mov     dword [3000h], 0083h
        mov     eax, cr4                ; PAE
        or      eax, 1 shl 5
        mov     cr4, eax
        mov     eax, 1000h              ; CR3 = la primera tabla
        mov     cr3, eax
        mov     ecx, 0C0000080h         ; LME, en el registro EFER
        rdmsr
        or      eax, 1 shl 8
        wrmsr
        mov     eax, cr0                ; PG
        or      eax, 1 shl 31
        mov     cr0, eax
        jmp     18h:nova64

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb                           ; (en 32 y en 64 bits estas ordenes son los mismos bytes:
        test    al, al                  ;  la rutina sirve para los dos)
        jz      .fin
        stosw
        jmp     escribir
.fin:   ret

use64
```

puerta.inc
```asm
; puerta.inc - anota una fila en la IDT.
; EDI = el numero de la interrupcion, RAX = la direccion de quien la atiende.
puerta:
        shl     rdi, 4                  ; cada fila mide 16 bytes
        add     rdi, IDT
        mov     [rdi], ax               ; la direccion, partida en tres: bits 0 a 15
        mov     word [rdi+2], 18h       ; el segmento de codigo de 64 bits
        mov     word [rdi+4], 8E00h     ; presente, y con las interrupciones apagadas al entrar
        shr     rax, 16
        mov     [rdi+6], ax             ; bits 16 a 31
        shr     rax, 16
        mov     [rdi+8], eax            ; bits 32 a 63
        mov     dword [rdi+12], 0
        ret

idtr:                                   ; lo que lee lidt
        dw 256 * 16 - 1                 ; cuanto mide la tabla, menos 1
        dq IDT                          ; donde esta
```

#### Salida esperada
```
Atendi.
Y volvi justo adonde estaba.
```

#### Solución
```asm
format binary
include 'largo.inc'

nova64:
        mov     edi, 40h
        mov     rax, atender
        call    puerta
        lidt    [idtr]

        call    trabajar                ; una rutina comun, que usa la 40h
        mov     rsi, texto2
        mov     rdi, 0B8000h + 160
        mov     ah, 0Bh
        call    escribir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

trabajar:
        int     40h
        ret                             ; este ret necesita la pila sana

atender:
        push    rax
        push    rsi
        push    rdi
        mov     rsi, texto1
        mov     rdi, 0B8000h
        mov     ah, 0Eh
        call    escribir
        pop     rdi
        pop     rsi
        pop     rax
        iretq

include 'puerta.inc'

texto1  db 'Atendi.', 0
texto2  db 'Y volvi justo adonde estaba.', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Al superarla
—El secreto —dice Nova— es que el que estaba trabajando **no se entere**. El Guardián asiente, muy despacio. Rechina.

#### Imagen
- Cinco objetos de luz (una dirección, una llave, unas banderitas, una pila y una caja) flotan ordenados y vuelven solos a la mochila de Nova del Despertar.

### Micro-misión R05-N06-P3 · La mudanza de la recepción

```meta
lugar: La última puerta
personajes: Nova del Despertar, el Guardián del Anillo 0, Gheco
criatura: guardian
carta: out 21h, al con 20h | muda las IRQ del PIC: el reloj pasa a la 20h y el teclado, a la 21h
recompensa: xp 25, oro 25
```

#### Escena
El reloj golpea y se enciende la luz de *Error gravísimo*. **—SIEMPRE HACE ESO** —dice el Guardián—. **CUARENTA AÑOS DE SUSTOS.** Los dos timbres suenan igual.

#### Gheco sugiere
De fábrica, el reloj llama a la interrupción **8**. Pero la 8, para la CPU, es la *doble falta*, un error de los peores. Comparten timbre.

Mudar el PIC es mandarle cuatro datos por sus puertos (`20h` y `21h` el primer chip, `0A0h` y `0A1h` el segundo):
1. `11h`: «vamos a configurar»;
2. **desde qué número** llama;
3. cómo están conectados los dos chips;
4. `1`: modo de la PC.

Falta el dato 2 del primer chip: `20h`. Así el reloj queda en la `20h`, que es la fila que anotamos en la agenda.

#### Desafío
Mudá las interrupciones del primer chip a partir de la `20h`.

#### Pasos
1. Ejecutá: el reloj cae en la 8 y no hay quién la atienda.
2. Buscá `; el primero, desde` y cambiá el `8` por `20h`.
3. Ejecutá de nuevo.

#### Código inicial
```asm
format binary
include 'largo.inc'

nova64:
        mov     edi, 20h                ; la 20h, el reloj
        mov     rax, reloj
        call    puerta
        lidt    [idtr]

        mov     al, 11h                 ; [1] configurar los dos chips
        out     20h, al
        out     0A0h, al
        mov     al, 8                 ; [2] el primero, desde este numero
        out     21h, al
        mov     al, 28h                 ;     el segundo, desde la 28h
        out     0A1h, al
        mov     al, 4                   ; [3] como estan conectados
        out     21h, al
        mov     al, 2
        out     0A1h, al
        mov     al, 1                   ; [4] modo de la PC
        out     21h, al
        out     0A1h, al
        mov     al, 0FEh                ; dejar pasar solo el reloj
        out     21h, al
        mov     al, 0FFh
        out     0A1h, al
        sti                             ; y ahora si: a atender
fin:
        hlt                             ; dormir hasta la proxima interrupcion
        jmp     fin

reloj:
        mov     rsi, texto
        mov     rdi, 0B8000h
        mov     ah, 0Eh
        call    escribir
        iretq                           ; con un solo latido nos alcanza

include 'puerta.inc'

texto   db 'Era el reloj. No era un error.', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Archivos
largo.inc
```asm
; largo.inc - del primer sector al modo largo, de una vez.
; Tu programa sigue en la etiqueta nova64, con 64 bits. Deja lista (vacia) la IDT en 4000h.
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ah, 02h                 ; leer el resto del disco (DL ya trae cual)
        mov     al, SECTORES
        mov     cx, 0002h
        mov     dh, 0
        mov     bx, 7E00h
        int     13h
        jc      parado
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; A20
        or      al, 2
        out     92h, al
        cli
        lgdt    [gdtr]
        mov     eax, cr0                ; PE
        or      eax, 1
        mov     cr0, eax
        jmp     8:etapa2
parado:
        hlt
        jmp     parado
gdt:
        dq 0                            ; 00h: la fila nula
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits
        dq 00CF92000000FFFFh            ; 10h: datos
        dq 00AF9A000000FFFFh            ; 18h: codigo de 64 bits
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1
        dd gdt

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

IDT = 4000h                             ; la agenda de interrupciones: 256 filas de 16 bytes

org 7E00h                               ; la etapa 2
etapa2:
use32
        mov     ax, 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h
        mov     edi, 1000h              ; limpiar las tres tablas y la IDT
        xor     eax, eax
        mov     ecx, 4 * 1024
        rep     stosd
        mov     dword [1000h], 2003h
        mov     dword [2000h], 3003h
        mov     dword [3000h], 0083h
        mov     eax, cr4                ; PAE
        or      eax, 1 shl 5
        mov     cr4, eax
        mov     eax, 1000h              ; CR3 = la primera tabla
        mov     cr3, eax
        mov     ecx, 0C0000080h         ; LME, en el registro EFER
        rdmsr
        or      eax, 1 shl 8
        wrmsr
        mov     eax, cr0                ; PG
        or      eax, 1 shl 31
        mov     cr0, eax
        jmp     18h:nova64

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb                           ; (en 32 y en 64 bits estas ordenes son los mismos bytes:
        test    al, al                  ;  la rutina sirve para los dos)
        jz      .fin
        stosw
        jmp     escribir
.fin:   ret

use64
```

puerta.inc
```asm
; puerta.inc - anota una fila en la IDT.
; EDI = el numero de la interrupcion, RAX = la direccion de quien la atiende.
puerta:
        shl     rdi, 4                  ; cada fila mide 16 bytes
        add     rdi, IDT
        mov     [rdi], ax               ; la direccion, partida en tres: bits 0 a 15
        mov     word [rdi+2], 18h       ; el segmento de codigo de 64 bits
        mov     word [rdi+4], 8E00h     ; presente, y con las interrupciones apagadas al entrar
        shr     rax, 16
        mov     [rdi+6], ax             ; bits 16 a 31
        shr     rax, 16
        mov     [rdi+8], eax            ; bits 32 a 63
        mov     dword [rdi+12], 0
        ret

idtr:                                   ; lo que lee lidt
        dw 256 * 16 - 1                 ; cuanto mide la tabla, menos 1
        dq IDT                          ; donde esta
```

#### Salida esperada
```
Era el reloj. No era un error.
```

#### Solución
```asm
format binary
include 'largo.inc'

nova64:
        mov     edi, 20h                ; la 20h, el reloj
        mov     rax, reloj
        call    puerta
        lidt    [idtr]

        mov     al, 11h                 ; [1] configurar los dos chips
        out     20h, al
        out     0A0h, al
        mov     al, 20h                 ; [2] el primero, desde este numero
        out     21h, al
        mov     al, 28h                 ;     el segundo, desde la 28h
        out     0A1h, al
        mov     al, 4                   ; [3] como estan conectados
        out     21h, al
        mov     al, 2
        out     0A1h, al
        mov     al, 1                   ; [4] modo de la PC
        out     21h, al
        out     0A1h, al
        mov     al, 0FEh                ; dejar pasar solo el reloj
        out     21h, al
        mov     al, 0FFh
        out     0A1h, al
        sti                             ; y ahora si: a atender
fin:
        hlt                             ; dormir hasta la proxima interrupcion
        jmp     fin

reloj:
        mov     rsi, texto
        mov     rdi, 0B8000h
        mov     ah, 0Eh
        call    escribir
        iretq                           ; con un solo latido nos alcanza

include 'puerta.inc'

texto   db 'Era el reloj. No era un error.', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Al superarla
El reloj golpea. *Ding*, un timbre cortito y amable. El Guardián se queda esperando el susto. No llega. **—AH** —dice.

#### Imagen
- Una mesa de recepción con dos timbres iguales; Nova del Despertar cambia uno por una campanita de bronce con el número «20h».
- El Guardián del Anillo 0 baja un hombro, aliviado por primera vez.

### Micro-misión R05-N06-P4 · Ya terminé, gracias

```meta
lugar: La última puerta
personajes: Nova del Despertar, Gheco
criatura: ogre
carta: EOI: out 20h, al con 20h | avisa al PIC que ya se atendió; sin eso, no vuelve a llamar
recompensa: xp 25, oro 25
```

#### Escena
*Ding.* Un latido. Nova espera el segundo. Espera. Espera. —¿Se rompió? —No —dice Gheco—. Está esperando que le digas **que ya terminaste**.

#### Gheco sugiere
El PIC no vuelve a llamar hasta que le avisan que la anterior se atendió. El aviso se llama **EOI**, *End Of Interrupt*, y es un `20h` al puerto `20h`. (Sí: mismo número, dos cosas distintas.)

Va antes de los `pop`, porque usa `AL`, y `RAX` está guardado.

Desde este paso, la mudanza del PIC viene en `pic.inc`: se llama con `call pic`.

El programa cuenta latidos y dibuja una estrella por cada uno, hasta 5.

#### Desafío
Avisale al PIC que terminaste.

#### Pasos
1. Ejecutá: aparece una sola estrella.
2. Abajo de `; avisar que terminamos`, escribí `mov     al, 20h` y, en otro renglón, `out     20h, al`.
3. Ejecutá de nuevo.

#### Código inicial
```asm
format binary
include 'largo.inc'

nova64:
        mov     edi, 20h                ; el reloj
        mov     rax, reloj
        call    puerta
        lidt    [idtr]
        call    pic
        sti
espera:
        hlt                             ; dormir hasta el proximo latido
        cmp     dword [latidos], 5
        jb      espera
        cli                             ; suficiente

        mov     rsi, texto
        mov     rdi, 0B8000h + 160
        mov     ah, 0Bh
        call    escribir
fin:
        hlt                             ; dormir hasta la proxima interrupcion
        jmp     fin

reloj:
        push    rax
        push    rbx
        mov     ebx, [latidos]
        mov     word [0B8000h + rbx*2], 0E2Ah   ; una estrella amarilla
        inc     dword [latidos]
        ; avisar que terminamos
        pop     rbx
        pop     rax
        iretq

include 'puerta.inc'
include 'pic.inc'

latidos dd 0
texto   db 'Cinco latidos, y dormi entre uno y otro.', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Archivos
largo.inc
```asm
; largo.inc - del primer sector al modo largo, de una vez.
; Tu programa sigue en la etiqueta nova64, con 64 bits. Deja lista (vacia) la IDT en 4000h.
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ah, 02h                 ; leer el resto del disco (DL ya trae cual)
        mov     al, SECTORES
        mov     cx, 0002h
        mov     dh, 0
        mov     bx, 7E00h
        int     13h
        jc      parado
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; A20
        or      al, 2
        out     92h, al
        cli
        lgdt    [gdtr]
        mov     eax, cr0                ; PE
        or      eax, 1
        mov     cr0, eax
        jmp     8:etapa2
parado:
        hlt
        jmp     parado
gdt:
        dq 0                            ; 00h: la fila nula
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits
        dq 00CF92000000FFFFh            ; 10h: datos
        dq 00AF9A000000FFFFh            ; 18h: codigo de 64 bits
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1
        dd gdt

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

IDT = 4000h                             ; la agenda de interrupciones: 256 filas de 16 bytes

org 7E00h                               ; la etapa 2
etapa2:
use32
        mov     ax, 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h
        mov     edi, 1000h              ; limpiar las tres tablas y la IDT
        xor     eax, eax
        mov     ecx, 4 * 1024
        rep     stosd
        mov     dword [1000h], 2003h
        mov     dword [2000h], 3003h
        mov     dword [3000h], 0083h
        mov     eax, cr4                ; PAE
        or      eax, 1 shl 5
        mov     cr4, eax
        mov     eax, 1000h              ; CR3 = la primera tabla
        mov     cr3, eax
        mov     ecx, 0C0000080h         ; LME, en el registro EFER
        rdmsr
        or      eax, 1 shl 8
        wrmsr
        mov     eax, cr0                ; PG
        or      eax, 1 shl 31
        mov     cr0, eax
        jmp     18h:nova64

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb                           ; (en 32 y en 64 bits estas ordenes son los mismos bytes:
        test    al, al                  ;  la rutina sirve para los dos)
        jz      .fin
        stosw
        jmp     escribir
.fin:   ret

use64
```

puerta.inc
```asm
; puerta.inc - anota una fila en la IDT.
; EDI = el numero de la interrupcion, RAX = la direccion de quien la atiende.
puerta:
        shl     rdi, 4                  ; cada fila mide 16 bytes
        add     rdi, IDT
        mov     [rdi], ax               ; la direccion, partida en tres: bits 0 a 15
        mov     word [rdi+2], 18h       ; el segmento de codigo de 64 bits
        mov     word [rdi+4], 8E00h     ; presente, y con las interrupciones apagadas al entrar
        shr     rax, 16
        mov     [rdi+6], ax             ; bits 16 a 31
        shr     rax, 16
        mov     [rdi+8], eax            ; bits 32 a 63
        mov     dword [rdi+12], 0
        ret

idtr:                                   ; lo que lee lidt
        dw 256 * 16 - 1                 ; cuanto mide la tabla, menos 1
        dq IDT                          ; donde esta
```

pic.inc
```asm
; pic.inc - configura el PIC: el reloj pasa a ser la 20h y el teclado, la 21h.
pic:
        mov     al, 11h                 ; empezar la configuracion de los dos chips
        out     20h, al
        out     0A0h, al
        mov     al, 20h                 ; el primero, desde la 20h
        out     21h, al
        mov     al, 28h                 ; el segundo, desde la 28h
        out     0A1h, al
        mov     al, 4                   ; como estan conectados entre ellos
        out     21h, al
        mov     al, 2
        out     0A1h, al
        mov     al, 1                   ; modo de la PC
        out     21h, al
        out     0A1h, al
        mov     al, 0FCh                ; dejar pasar solo el reloj y el teclado
        out     21h, al
        mov     al, 0FFh
        out     0A1h, al
        ret
```

#### Salida esperada
```
*****
Cinco latidos, y dormi entre uno y otro.
```

#### Solución
```asm
format binary
include 'largo.inc'

nova64:
        mov     edi, 20h                ; el reloj
        mov     rax, reloj
        call    puerta
        lidt    [idtr]
        call    pic
        sti
espera:
        hlt                             ; dormir hasta el proximo latido
        cmp     dword [latidos], 5
        jb      espera
        cli                             ; suficiente

        mov     rsi, texto
        mov     rdi, 0B8000h + 160
        mov     ah, 0Bh
        call    escribir
fin:
        hlt                             ; dormir hasta la proxima interrupcion
        jmp     fin

reloj:
        push    rax
        push    rbx
        mov     ebx, [latidos]
        mov     word [0B8000h + rbx*2], 0E2Ah   ; una estrella amarilla
        inc     dword [latidos]
        ; avisar que terminamos
        mov     al, 20h
        out     20h, al
        pop     rbx
        pop     rax
        iretq

include 'puerta.inc'
include 'pic.inc'

latidos dd 0
texto   db 'Cinco latidos, y dormi entre uno y otro.', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Al superarla
*Ding. Ding. Ding.* El Guardián mira su mano izquierda. La que sostenía el reloj desde hace cuarenta años. **La abre y la cierra.** Está libre.

#### Imagen
- Cinco estrellas amarillas en el aire; un reloj de bronce colgado ahora de la pared, latiendo solo.
- El Guardián del Anillo 0 mira su mano libre, asombrado; Gheco le choca un dedo.

### Micro-misión R05-N06-P5 · Quién llama

```meta
lugar: La última puerta
personajes: Nova del Despertar, el Guardián del Anillo 0, Gheco
criatura: goblin
carta: in al, 60h | lee el código de la tecla; si tiene prendido el bit 7, es que la soltaron
recompensa: xp 25, oro 25
```

#### Escena
Queda la puerta del teclado. Alguien golpea sin parar. **—NUNCA DEJA DE LLAMAR** —dice el Guardián—. —¿Y alguna vez le preguntaste **qué quiere**?

#### Gheco sugiere
Cuando apretás una tecla, el teclado llama a la `21h`. El código de la tecla se lee del puerto **`60h`**: `in al, 60h`. **Hay que leerlo siempre**, o el teclado no manda el próximo.

El código no es una letra: es la posición de la tecla. La fila `QWERTYUIOP` va del `10h` al `19h`, en orden. Con una tabla de letras alcanza: se resta `10h` y se busca.

El teclado llama **dos veces**: al apretar y al soltar. Al soltar, el bit 7 está prendido (`80h` más). `test al, 80h` lo mira, y `jnz` saltea la letra.

#### Desafío
Leé la tecla y salteá las que se sueltan.

#### Pasos
1. Cambiá el primer `___` por `in      al, 60h`.
2. Cambiá el segundo por `test    al, 80h`.
3. Cambiá el tercero por `jnz     .fin`.
4. Ejecutá: la *Entrada* escribe `puerto`, que usa solo esa fila.

#### Código inicial
```asm
format binary
include 'largo.inc'

nova64:
        mov     edi, 20h                ; el reloj: solo avisar
        mov     rax, reloj
        call    puerta
        mov     edi, 21h                ; el teclado
        mov     rax, teclado
        call    puerta
        lidt    [idtr]
        call    pic
        sti
fin:
        hlt                             ; dormir hasta la proxima interrupcion
        jmp     fin

reloj:
        push    rax
        mov     al, 20h
        out     20h, al
        pop     rax
        iretq

teclado:
        push    rax
        push    rbx
        ___                 ; que tecla
        ___                 ; la soltaron?
        ___                    ; entonces no
        sub     al, 10h                 ; la Q es la 10h
        cmp     al, 10
        jae     .fin                    ; no es de esa fila
        movzx   ebx, al
        mov     al, [letras + rbx]      ; su letra
        mov     ah, 0Eh
        mov     rbx, [lugar]
        mov     [rbx], ax
        add     qword [lugar], 2
.fin:
        mov     al, 20h                 ; EOI
        out     20h, al
        pop     rbx
        pop     rax
        iretq

include 'puerta.inc'
include 'pic.inc'

letras  db 'qwertyuiop'
lugar   dq 0B8000h

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Archivos
largo.inc
```asm
; largo.inc - del primer sector al modo largo, de una vez.
; Tu programa sigue en la etiqueta nova64, con 64 bits. Deja lista (vacia) la IDT en 4000h.
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ah, 02h                 ; leer el resto del disco (DL ya trae cual)
        mov     al, SECTORES
        mov     cx, 0002h
        mov     dh, 0
        mov     bx, 7E00h
        int     13h
        jc      parado
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; A20
        or      al, 2
        out     92h, al
        cli
        lgdt    [gdtr]
        mov     eax, cr0                ; PE
        or      eax, 1
        mov     cr0, eax
        jmp     8:etapa2
parado:
        hlt
        jmp     parado
gdt:
        dq 0                            ; 00h: la fila nula
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits
        dq 00CF92000000FFFFh            ; 10h: datos
        dq 00AF9A000000FFFFh            ; 18h: codigo de 64 bits
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1
        dd gdt

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

IDT = 4000h                             ; la agenda de interrupciones: 256 filas de 16 bytes

org 7E00h                               ; la etapa 2
etapa2:
use32
        mov     ax, 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h
        mov     edi, 1000h              ; limpiar las tres tablas y la IDT
        xor     eax, eax
        mov     ecx, 4 * 1024
        rep     stosd
        mov     dword [1000h], 2003h
        mov     dword [2000h], 3003h
        mov     dword [3000h], 0083h
        mov     eax, cr4                ; PAE
        or      eax, 1 shl 5
        mov     cr4, eax
        mov     eax, 1000h              ; CR3 = la primera tabla
        mov     cr3, eax
        mov     ecx, 0C0000080h         ; LME, en el registro EFER
        rdmsr
        or      eax, 1 shl 8
        wrmsr
        mov     eax, cr0                ; PG
        or      eax, 1 shl 31
        mov     cr0, eax
        jmp     18h:nova64

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb                           ; (en 32 y en 64 bits estas ordenes son los mismos bytes:
        test    al, al                  ;  la rutina sirve para los dos)
        jz      .fin
        stosw
        jmp     escribir
.fin:   ret

use64
```

puerta.inc
```asm
; puerta.inc - anota una fila en la IDT.
; EDI = el numero de la interrupcion, RAX = la direccion de quien la atiende.
puerta:
        shl     rdi, 4                  ; cada fila mide 16 bytes
        add     rdi, IDT
        mov     [rdi], ax               ; la direccion, partida en tres: bits 0 a 15
        mov     word [rdi+2], 18h       ; el segmento de codigo de 64 bits
        mov     word [rdi+4], 8E00h     ; presente, y con las interrupciones apagadas al entrar
        shr     rax, 16
        mov     [rdi+6], ax             ; bits 16 a 31
        shr     rax, 16
        mov     [rdi+8], eax            ; bits 32 a 63
        mov     dword [rdi+12], 0
        ret

idtr:                                   ; lo que lee lidt
        dw 256 * 16 - 1                 ; cuanto mide la tabla, menos 1
        dq IDT                          ; donde esta
```

pic.inc
```asm
; pic.inc - configura el PIC: el reloj pasa a ser la 20h y el teclado, la 21h.
pic:
        mov     al, 11h                 ; empezar la configuracion de los dos chips
        out     20h, al
        out     0A0h, al
        mov     al, 20h                 ; el primero, desde la 20h
        out     21h, al
        mov     al, 28h                 ; el segundo, desde la 28h
        out     0A1h, al
        mov     al, 4                   ; como estan conectados entre ellos
        out     21h, al
        mov     al, 2
        out     0A1h, al
        mov     al, 1                   ; modo de la PC
        out     21h, al
        out     0A1h, al
        mov     al, 0FCh                ; dejar pasar solo el reloj y el teclado
        out     21h, al
        mov     al, 0FFh
        out     0A1h, al
        ret
```

#### Entrada
```
escribir puerto
```

#### Salida esperada
```
puerto
```

#### Solución
```asm
format binary
include 'largo.inc'

nova64:
        mov     edi, 20h                ; el reloj: solo avisar
        mov     rax, reloj
        call    puerta
        mov     edi, 21h                ; el teclado
        mov     rax, teclado
        call    puerta
        lidt    [idtr]
        call    pic
        sti
fin:
        hlt                             ; dormir hasta la proxima interrupcion
        jmp     fin

reloj:
        push    rax
        mov     al, 20h
        out     20h, al
        pop     rax
        iretq

teclado:
        push    rax
        push    rbx
        in      al, 60h                 ; que tecla
        test    al, 80h                 ; la soltaron?
        jnz     .fin                    ; entonces no
        sub     al, 10h                 ; la Q es la 10h
        cmp     al, 10
        jae     .fin                    ; no es de esa fila
        movzx   ebx, al
        mov     al, [letras + rbx]      ; su letra
        mov     ah, 0Eh
        mov     rbx, [lugar]
        mov     [rbx], ax
        add     qword [lugar], 2
.fin:
        mov     al, 20h                 ; EOI
        out     20h, al
        pop     rbx
        pop     rax
        iretq

include 'puerta.inc'
include 'pic.inc'

letras  db 'qwertyuiop'
lugar   dq 0B8000h

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Al superarla
Del otro lado de la puerta, alguien había estado escribiendo la misma palabra durante cuarenta años. *Puerto.* —Quería saber si había alguien —dice Nova.

El Guardián baja la otra mano.

#### Imagen
- Una puerta con teclas incrustadas; por debajo se filtra una tira de luz con la palabra «puerto» repetida.
- El Guardián del Anillo 0 apoya la segunda mano en su rodilla; Nova del Despertar lee la tira.

### Micro-misión R05-N06-P6 · La puerta de los errores

```meta
lugar: La última puerta
personajes: Nova del Despertar, Gheco, el Guardián del Anillo 0
criatura: ogre
carta: excepción 0 | la CPU la lanza al dividir por cero: también se atiende con la IDT
recompensa: xp 25, oro 25
```

#### Escena
Falta el pie. El que traba la puerta que dice *Errores*. **—ESA NO** —dice el Guardián—. **SI ESA SE ABRE, SE APAGA TODO.** —Se apaga —dice Nova— porque nadie la **atiende**.

#### Gheco sugiere
Dividir por cero no tiene resultado. La CPU no sabe qué poner, y llama a la interrupción **0**. Es la primera fila de la agenda.

Con un manejador ahí, en lugar de una triple falta hay un mensaje. Es exactamente lo que hace un sistema cuando un programa falla.

Este manejador **no vuelve**: si volviera, la CPU repetiría la misma división, y otra vez, para siempre. Un sistema de verdad, acá, cierra el programa.

#### Desafío
Anotá quién atiende la división por cero.

#### Pasos
1. Ejecutá y leé la triple falta.
2. Abajo de `; la fila 0`, escribí tres renglones: `mov edi, 0`, `mov rax, division` y `call puerta`.
3. Ejecutá de nuevo.

#### Código inicial
```asm
format binary
include 'largo.inc'

nova64:
        ; la fila 0
        lidt    [idtr]

        mov     eax, 64                 ; 64 dividido...
        xor     edx, edx
        xor     ecx, ecx                ; ...cero
        div     ecx
        jmp     fin                     ; aca no llega nunca

division:                               ; la excepcion 0
        mov     rsi, texto
        mov     rdi, 0B8000h
        mov     ah, 4Fh                 ; blanco sobre rojo
        call    escribir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

include 'puerta.inc'

texto   db ' Dividiste por cero. No pasa nada: te lo cuento. ', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Archivos
largo.inc
```asm
; largo.inc - del primer sector al modo largo, de una vez.
; Tu programa sigue en la etiqueta nova64, con 64 bits. Deja lista (vacia) la IDT en 4000h.
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ah, 02h                 ; leer el resto del disco (DL ya trae cual)
        mov     al, SECTORES
        mov     cx, 0002h
        mov     dh, 0
        mov     bx, 7E00h
        int     13h
        jc      parado
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; A20
        or      al, 2
        out     92h, al
        cli
        lgdt    [gdtr]
        mov     eax, cr0                ; PE
        or      eax, 1
        mov     cr0, eax
        jmp     8:etapa2
parado:
        hlt
        jmp     parado
gdt:
        dq 0                            ; 00h: la fila nula
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits
        dq 00CF92000000FFFFh            ; 10h: datos
        dq 00AF9A000000FFFFh            ; 18h: codigo de 64 bits
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1
        dd gdt

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

IDT = 4000h                             ; la agenda de interrupciones: 256 filas de 16 bytes

org 7E00h                               ; la etapa 2
etapa2:
use32
        mov     ax, 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h
        mov     edi, 1000h              ; limpiar las tres tablas y la IDT
        xor     eax, eax
        mov     ecx, 4 * 1024
        rep     stosd
        mov     dword [1000h], 2003h
        mov     dword [2000h], 3003h
        mov     dword [3000h], 0083h
        mov     eax, cr4                ; PAE
        or      eax, 1 shl 5
        mov     cr4, eax
        mov     eax, 1000h              ; CR3 = la primera tabla
        mov     cr3, eax
        mov     ecx, 0C0000080h         ; LME, en el registro EFER
        rdmsr
        or      eax, 1 shl 8
        wrmsr
        mov     eax, cr0                ; PG
        or      eax, 1 shl 31
        mov     cr0, eax
        jmp     18h:nova64

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb                           ; (en 32 y en 64 bits estas ordenes son los mismos bytes:
        test    al, al                  ;  la rutina sirve para los dos)
        jz      .fin
        stosw
        jmp     escribir
.fin:   ret

use64
```

puerta.inc
```asm
; puerta.inc - anota una fila en la IDT.
; EDI = el numero de la interrupcion, RAX = la direccion de quien la atiende.
puerta:
        shl     rdi, 4                  ; cada fila mide 16 bytes
        add     rdi, IDT
        mov     [rdi], ax               ; la direccion, partida en tres: bits 0 a 15
        mov     word [rdi+2], 18h       ; el segmento de codigo de 64 bits
        mov     word [rdi+4], 8E00h     ; presente, y con las interrupciones apagadas al entrar
        shr     rax, 16
        mov     [rdi+6], ax             ; bits 16 a 31
        shr     rax, 16
        mov     [rdi+8], eax            ; bits 32 a 63
        mov     dword [rdi+12], 0
        ret

idtr:                                   ; lo que lee lidt
        dw 256 * 16 - 1                 ; cuanto mide la tabla, menos 1
        dq IDT                          ; donde esta
```

#### Salida esperada
```
 Dividiste por cero. No pasa nada: te lo cuento.
```

#### Solución
```asm
format binary
include 'largo.inc'

nova64:
        ; la fila 0
        mov     edi, 0
        mov     rax, division
        call    puerta
        lidt    [idtr]

        mov     eax, 64                 ; 64 dividido...
        xor     edx, edx
        xor     ecx, ecx                ; ...cero
        div     ecx
        jmp     fin                     ; aca no llega nunca

division:                               ; la excepcion 0
        mov     rsi, texto
        mov     rdi, 0B8000h
        mov     ah, 4Fh                 ; blanco sobre rojo
        call    escribir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

include 'puerta.inc'

texto   db ' Dividiste por cero. No pasa nada: te lo cuento. ', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Al superarla
La puerta de los errores se abre. No hay ningún monstruo. Hay un montón de cartas sin abrir que dicen, todas, lo mismo: *«Me equivoqué. ¿Me ayudan?»*

El Guardián saca el pie.

#### Imagen
- Una puerta roja entreabierta de la que caen cientos de cartas; Gheco lee una con ternura.
- El Guardián del Anillo 0 tiene, por fin, los dos pies en el piso.

### Micro-misión R05-N06-P7 · Dormir y atender

```meta
lugar: La última puerta
personajes: Nova del Despertar, Gheco, Sinapsis, el Guardián del Anillo 0
criatura: guardian
carta: hlt + interrupciones | un sistema duerme y solo despierta para atender: el reloj, una tecla, un error
recompensa: xp 50, oro 50
```

#### Escena
**—¿Y YO?** —dice el Guardián—. **¿QUÉ HAGO AHORA?**

Nadie se lo había preguntado nunca, y él tampoco. Nova se sienta al lado de su bota.

—Descansar —dice—. Si alguien llama, **te despiertan**.

#### Gheco sugiere
Todo junto: el reloj, el teclado y dormir. Es el corazón de un sistema operativo.

- El **reloj** hace girar una rayita en la esquina: muestra que la máquina vive. La cuenta de los latidos elige cuál de las cuatro formas (`|`, `/`, `-`, `\`) dibujar.
- El **teclado** prende una bandera, `salir`, cuando aprietan **Esc**, que es la tecla número **1**.
- El **bucle principal** solo duerme y mira la bandera. No le pregunta nada a nadie: lo despiertan.

Es mejor que el teclado no haga el trabajo grande: el manejador anota y vuelve; el trabajo lo hace el bucle.

#### Desafío
Completá las tres partes.

#### Pasos
1. Anotá el teclado en la agenda: `mov edi, 21h`, `mov rax, teclado` y `call puerta`.
2. En el bucle `dormir:`, poné `hlt` en el `___`.
3. En `teclado`, compará con la tecla Esc: `cmp     al, 1`.
4. Ejecutá: la *Entrada* espera un segundo y aprieta Esc.
5. Después corrélo tocando la pantalla, y dejalo dormir un rato.

#### Código inicial
```asm
format binary
include 'largo.inc'

nova64:
        mov     edi, 20h                ; el reloj
        mov     rax, reloj
        call    puerta
        ; el teclado
        lidt    [idtr]
        call    pic

        mov     rsi, texto1
        mov     rdi, 0B8000h
        mov     ah, 0Bh
        call    escribir
        sti
dormir:
        ___                             ; hasta que alguien llame
        cmp     byte [salir], 1
        jne     dormir
        cli

        mov     word [0B8000h + 158], 0720h     ; apagar la rayita
        cmp     dword [latidos], 10     ; late? en un segundo son 18
        jb      fin
        mov     rsi, texto2
        mov     rdi, 0B8000h + 2 * 160
        mov     ah, 0Eh
        call    escribir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

reloj:
        push    rax
        push    rbx
        inc     dword [latidos]
        mov     ebx, [latidos]
        and     ebx, 3                  ; 0, 1, 2, 3, 0, 1...
        mov     al, [rayas + rbx]
        mov     ah, 0Ch
        mov     [0B8000h + 158], ax     ; la esquina de arriba a la derecha
        mov     al, 20h                 ; EOI
        out     20h, al
        pop     rbx
        pop     rax
        iretq

teclado:
        push    rax
        in      al, 60h
        ___                   ; Esc?
        jne     .fin
        mov     byte [salir], 1         ; anotar, y nada mas
.fin:
        mov     al, 20h                 ; EOI
        out     20h, al
        pop     rax
        iretq

include 'puerta.inc'
include 'pic.inc'

latidos dd 0
salir   db 0
rayas   db '|/-\'
texto1  db 'Duermo. Si me necesitan, llamen. (Esc)', 0
texto2  db 'Buenas noches, Guardian. Ahora atendemos nosotros.', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Archivos
largo.inc
```asm
; largo.inc - del primer sector al modo largo, de una vez.
; Tu programa sigue en la etiqueta nova64, con 64 bits. Deja lista (vacia) la IDT en 4000h.
format binary
use16                                   ; modo real: ordenes de 16 bits
org 7C00h                               ; aca nos deja la BIOS

inicio:
        xor     ax, ax                  ; nadie preparo los segmentos: van en 0
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     sp, 7C00h               ; la pila, justo abajo del programa
        mov     ah, 02h                 ; leer el resto del disco (DL ya trae cual)
        mov     al, SECTORES
        mov     cx, 0002h
        mov     dh, 0
        mov     bx, 7E00h
        int     13h
        jc      parado
        mov     ax, 3                   ; pantalla de texto, limpia
        int     10h
        in      al, 92h                 ; A20
        or      al, 2
        out     92h, al
        cli
        lgdt    [gdtr]
        mov     eax, cr0                ; PE
        or      eax, 1
        mov     cr0, eax
        jmp     8:etapa2
parado:
        hlt
        jmp     parado
gdt:
        dq 0                            ; 00h: la fila nula
        dq 00CF9A000000FFFFh            ; 08h: codigo de 32 bits
        dq 00CF92000000FFFFh            ; 10h: datos
        dq 00AF9A000000FFFFh            ; 18h: codigo de 64 bits
gdt_fin:
gdtr:
        dw gdt_fin - gdt - 1
        dd gdt

times 510-($-$$) db 0                   ; ceros hasta el byte 510
dw 0AA55h                               ; la firma del disco que arranca

IDT = 4000h                             ; la agenda de interrupciones: 256 filas de 16 bytes

org 7E00h                               ; la etapa 2
etapa2:
use32
        mov     ax, 10h
        mov     ds, ax
        mov     es, ax
        mov     ss, ax
        mov     esp, 90000h
        mov     edi, 1000h              ; limpiar las tres tablas y la IDT
        xor     eax, eax
        mov     ecx, 4 * 1024
        rep     stosd
        mov     dword [1000h], 2003h
        mov     dword [2000h], 3003h
        mov     dword [3000h], 0083h
        mov     eax, cr4                ; PAE
        or      eax, 1 shl 5
        mov     cr4, eax
        mov     eax, 1000h              ; CR3 = la primera tabla
        mov     cr3, eax
        mov     ecx, 0C0000080h         ; LME, en el registro EFER
        rdmsr
        or      eax, 1 shl 8
        wrmsr
        mov     eax, cr0                ; PG
        or      eax, 1 shl 31
        mov     cr0, eax
        jmp     18h:nova64

escribir:                               ; ESI = texto, EDI = lugar en la pantalla, AH = color
        lodsb                           ; (en 32 y en 64 bits estas ordenes son los mismos bytes:
        test    al, al                  ;  la rutina sirve para los dos)
        jz      .fin
        stosw
        jmp     escribir
.fin:   ret

use64
```

puerta.inc
```asm
; puerta.inc - anota una fila en la IDT.
; EDI = el numero de la interrupcion, RAX = la direccion de quien la atiende.
puerta:
        shl     rdi, 4                  ; cada fila mide 16 bytes
        add     rdi, IDT
        mov     [rdi], ax               ; la direccion, partida en tres: bits 0 a 15
        mov     word [rdi+2], 18h       ; el segmento de codigo de 64 bits
        mov     word [rdi+4], 8E00h     ; presente, y con las interrupciones apagadas al entrar
        shr     rax, 16
        mov     [rdi+6], ax             ; bits 16 a 31
        shr     rax, 16
        mov     [rdi+8], eax            ; bits 32 a 63
        mov     dword [rdi+12], 0
        ret

idtr:                                   ; lo que lee lidt
        dw 256 * 16 - 1                 ; cuanto mide la tabla, menos 1
        dq IDT                          ; donde esta
```

pic.inc
```asm
; pic.inc - configura el PIC: el reloj pasa a ser la 20h y el teclado, la 21h.
pic:
        mov     al, 11h                 ; empezar la configuracion de los dos chips
        out     20h, al
        out     0A0h, al
        mov     al, 20h                 ; el primero, desde la 20h
        out     21h, al
        mov     al, 28h                 ; el segundo, desde la 28h
        out     0A1h, al
        mov     al, 4                   ; como estan conectados entre ellos
        out     21h, al
        mov     al, 2
        out     0A1h, al
        mov     al, 1                   ; modo de la PC
        out     21h, al
        out     0A1h, al
        mov     al, 0FCh                ; dejar pasar solo el reloj y el teclado
        out     21h, al
        mov     al, 0FFh
        out     0A1h, al
        ret
```

#### Entrada
```
esperar 1000
tecla Esc
```

#### Salida esperada
```
Duermo. Si me necesitan, llamen. (Esc)

Buenas noches, Guardian. Ahora atendemos nosotros.
```

#### Estado esperado
```
modo = 64
byte [salir] = 1
```

#### Solución
```asm
format binary
include 'largo.inc'

nova64:
        mov     edi, 20h                ; el reloj
        mov     rax, reloj
        call    puerta
        ; el teclado
        mov     edi, 21h
        mov     rax, teclado
        call    puerta
        lidt    [idtr]
        call    pic

        mov     rsi, texto1
        mov     rdi, 0B8000h
        mov     ah, 0Bh
        call    escribir
        sti
dormir:
        hlt                             ; hasta que alguien llame
        cmp     byte [salir], 1
        jne     dormir
        cli

        mov     word [0B8000h + 158], 0720h     ; apagar la rayita
        cmp     dword [latidos], 10     ; late? en un segundo son 18
        jb      fin
        mov     rsi, texto2
        mov     rdi, 0B8000h + 2 * 160
        mov     ah, 0Eh
        call    escribir
fin:
        hlt                             ; dormir hasta que pase algo
        jmp     fin                     ; y volver a dormir

reloj:
        push    rax
        push    rbx
        inc     dword [latidos]
        mov     ebx, [latidos]
        and     ebx, 3                  ; 0, 1, 2, 3, 0, 1...
        mov     al, [rayas + rbx]
        mov     ah, 0Ch
        mov     [0B8000h + 158], ax     ; la esquina de arriba a la derecha
        mov     al, 20h                 ; EOI
        out     20h, al
        pop     rbx
        pop     rax
        iretq

teclado:
        push    rax
        in      al, 60h
        cmp     al, 1                   ; Esc?
        jne     .fin
        mov     byte [salir], 1         ; anotar, y nada mas
.fin:
        mov     al, 20h                 ; EOI
        out     20h, al
        pop     rax
        iretq

include 'puerta.inc'
include 'pic.inc'

latidos dd 0
salir   db 0
rayas   db '|/-\'
texto1  db 'Duermo. Si me necesitan, llamen. (Esc)', 0
texto2  db 'Buenas noches, Guardian. Ahora atendemos nosotros.', 0

SECTORES = ($ - etapa2 + 511) / 512
times SECTORES * 512 - ($ - etapa2) db 0
```

#### Al superarla
El reloj late solo. La puerta suena solo cuando hay alguien. Los errores mandan una carta y reciben respuesta.

El Guardián del Anillo 0 apoya la espalda contra la pared, y el casco, despacio, se le va para adelante. A los tres latidos **está roncando**. Es un ronquido enorme, feliz, que hace vibrar el piso.

—Shhh —dice Gheco.

Atrás de él, la última puerta quedó sin llave. Da a un pasillo moderno, todo de vidrio, con una placa: *UEFI*. Y abajo del vidrio, muy abajo, algo contesta al ronquido **con otro**. Más grande.

—*Ese* —dice el núcleo de bronce— *no es un guardián.*

#### Imagen
- El Guardián del Anillo 0 dormido contra la pared, con el casco inclinado y la luz roja vuelta de un naranja cálido; Gheco le pone una mantita diminuta en la bota.
- Nova del Despertar, de espaldas, frente a una puerta de vidrio moderna; bajo el piso transparente se adivina el lomo escamado y luminoso de un dragón dormido.
