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

### Referencias

- [La secuencia de arranque](https://wiki.osdev.org/Boot_Sequence) · qué pasa desde que apretás el botón · OSDev, en inglés
- [El sector de arranque](https://wiki.osdev.org/MBR_%28x86%29) · los 512 bytes, uno por uno · OSDev, en inglés
- [QEMU](https://www.qemu.org/docs/master/) · una PC de mentira para probar lo tuyo sin reiniciar la de verdad, en inglés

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
- Nova del Despertar casi no se ve: solo el guantelete blanco de metal con dieciséis puntos de luz y la silueta tenue; Gheco abraza un núcleo de bronce chiquito.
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

### Referencias

- [Lista de servicios de `int 10h`](https://www.ctyme.com/intr/int-10.htm) · la pantalla · la lista de Ralf Brown, en inglés
- [La BIOS](https://wiki.osdev.org/BIOS) · sus servicios más usados · OSDev, en inglés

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

### Referencias

- [Lista de servicios de `int 13h`](https://www.ctyme.com/intr/int-13.htm) · los discos · la lista de Ralf Brown, en inglés
- [La secuencia de arranque](https://wiki.osdev.org/Boot_Sequence) · la carga en dos etapas · OSDev, en inglés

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
- Nova del Despertar (piernas, brazos y torso visibles, con su capa corta y el núcleo naranja) se asoma; la Portera señala con una llave.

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

### Referencias

- [Modo protegido](https://wiki.osdev.org/Protected_Mode) · los pasos para entrar · OSDev, en inglés
- [La GDT](https://wiki.osdev.org/Global_Descriptor_Table) · cada bit de un descriptor · OSDev, en inglés
- [Los anillos de protección](https://es.wikipedia.org/wiki/Anillo_%28seguridad_inform%C3%A1tica%29) · del anillo 3 al 0 · Wikipedia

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

### Referencias

- [Entrar en modo largo](https://wiki.osdev.org/Setting_Up_Long_Mode) · los pasos, uno por uno · OSDev, en inglés
- [La paginación](https://wiki.osdev.org/Paging) · las tablas de páginas, con dibujos · OSDev, en inglés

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
La luz sube de golpe, del piso a la punta del pelo. Ya no hay puntitos ni contornos. Hay una chica de capa corta, con un núcleo naranja que le late en el pecho como un amanecer, que abre los ojos.

—Buen día —dice **Nova del Despertar**.

Gheco llora un poco. Dice que es polvo.

#### Imagen
- Nova del Despertar por primera vez completa: capa corta oscura con borde dorado y circuitos cian, cuello alto, el núcleo naranja encendido en el pecho y el guantelete blanco de metal brillando en su antebrazo derecho; detrás se abre una puerta de luz color amanecer.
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

### Referencias

- [La IDT](https://wiki.osdev.org/Interrupt_Descriptor_Table) · quién atiende cada interrupción · OSDev, en inglés
- [El 8259](https://wiki.osdev.org/8259_PIC) · el que avisa del reloj y del teclado · OSDev, en inglés
- [`hlt`](https://www.felixcloutier.com/x86/hlt) · dormir hasta la próxima interrupción · referencia de órdenes x86, en inglés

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
item: Agenda del Guardián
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

## R05-N07 · UEFI: la puerta de vidrio

```meta
tipo: tema
criatura: goblin
padre: R05-N06
precio: 0
temas: maq.uefi
usa: maq.arranque, maq.convenciones, maq.direcciones, maq.modo-protegido
```

### Crónica

Del otro lado de la última puerta todo es nuevo. El piso es de vidrio, hay plantas, y suena una musiquita. En el mostrador, detrás de un cartelito que dice *UEFI*, está sentada…

—¡**La Portera**! —dice Gheco.

—Me modernicé —contesta ella, y se acomoda unos anteojos nuevos—. Las llaves pesaban mucho, querido. Cuarenta años cargándolas. Ahora está todo **en una tabla**.

Nova se apoya en el mostrador y recién ahí se da cuenta: se ve la mano. Se ve entera. Nadie le pidió que armara tablas de páginas, ni que saltara a ningún lado.

—¿Y eso? —pregunta.

—Eso ya te lo hago yo.

Abajo del vidrio, muy abajo, algo enorme ronca.

### Objetivos

Escribir una **aplicación UEFI**: el programa que arranca una PC de hoy. Encontrar los servicios del firmware en la tabla del sistema, escribir en la pantalla con color y en el lugar que quieras, entender sus respuestas y comprobar que la CPU ya está en 64 bits.

### Antes de empezar

- La convención de llamada de Windows de 64 bits: `RCX`, `RDX`, `R8`, `R9`, la sombra y la pila alineada.
- Direcciones y corchetes: `[rdx + 64]` es lo que hay guardado ahí.
- Los bits de `CR0` y de EFER, del modo largo.

### Explicación

#### Requisitos
En el curso, **no hace falta instalar nada nuevo**: cuando tu programa dice `format PE64 efi`, el tablero se vuelve una PC moderna recién encendida.

Para verlo también en tu compu hacen falta **QEMU**, que ya instalaste en el primer nodo de esta rama, y **OVMF**: un firmware UEFI libre, para que QEMU imite una PC moderna y no una vieja.

**En Linux** (Ubuntu, Debian, Mint):
```bash
sudo apt install qemu-system-x86 ovmf
ls /usr/share/ovmf/OVMF.fd
```
El segundo renglón es para comprobarlo: tiene que mostrar el archivo. En Fedora: `sudo dnf install qemu-system-x86 edk2-ovmf`.

**En Windows** no hay que bajar nada más: el instalador de QEMU ya trae el firmware, en `C:\Program Files\qemu\share\edk2-x86_64-code.fd`. Para comprobarlo, en PowerShell:
```powershell
Test-Path "C:\Program Files\qemu\share\edk2-x86_64-code.fd"
```
Tiene que decir `True`.

**Tu primer arranque UEFI**, en Linux:
```bash
mkdir -p pendrive/EFI/BOOT
fasm2 main.asm pendrive/EFI/BOOT/BOOTX64.EFI
qemu-system-x86_64 -bios /usr/share/ovmf/OVMF.fd -drive file=fat:rw:pendrive,format=raw -net none
```
La carpeta `pendrive` hace de pendrive, y el nombre `BOOTX64.EFI` tiene que ser exactamente ese.

> Más fácil, y es lo que conviene en Windows: el botón **Para la compu** del tablero baja una carpeta con el ensamblador incluido. Con doble clic en `Armar.bat` (en Linux, `./armar.sh`) arma el programa y abre QEMU.

#### Qué es UEFI
**UEFI** (*Unified Extensible Firmware Interface*, interfaz unificada y ampliable del firmware) es lo que reemplazó a la BIOS. El **firmware** es el programa que ya viene grabado en la placa. Toda PC de los últimos doce años arranca así.

| | BIOS | UEFI |
|---|---|---|
| Qué carga | los primeros 512 bytes del disco | **un archivo**, `EFI\BOOT\BOOTX64.EFI` |
| En qué modo te deja | 16 bits | **64 bits**, con las tablas armadas |
| Cómo se le pide algo | `int` y un número | se **llama a una función** |
| Tamaño | 512 bytes, y arreglate | el que quieras |

#### `format PE64 efi`: un primo del `.exe`
El archivo que carga el firmware es un **PE**, el mismo formato de los programas de Windows. Lo que cambia es una marca en la cabecera que dice «soy una aplicación UEFI». No tiene tabla de importaciones: no hay ninguna DLL.

Sí lleva una sección `.reloc`. El firmware puede cargarte en cualquier dirección, y ahí está la lista de lo que hay que corregir si te mueve.

#### Lo que recibís
Tu programa es **una función** que el firmware llama, con dos datos:
- **`RCX`**: tu *manija*, un número que te identifica.
- **`RDX`**: la dirección de la **tabla del sistema**. De ahí sale todo.

| Lugar en la tabla | Qué hay |
|---|---|
| 48 | **ConIn**, el teclado |
| 64 | **ConOut**, la pantalla de texto |
| 88 | los servicios que quedan siempre (la hora, apagar) |
| 96 | los servicios de arranque (esperar, pedir memoria) |

#### Tablas de funciones
ConOut es una tabla de direcciones de funciones, una cada 8 bytes:

| Lugar | Función | Qué hace |
|---|---|---|
| 8 | `OutputString` | escribe un texto |
| 40 | `SetAttribute` | elige el color |
| 48 | `ClearScreen` | limpia la pantalla |
| 56 | `SetCursorPosition` | elige el lugar |

Se llaman así: `call qword [r12 + 8]`. Quiere decir «andá a la dirección que está **guardada** en `R12 + 8`». Es lo mismo que hacías con la tabla de importaciones de Windows, y en lenguajes como C++ se llama *método* de un objeto. Por eso el primer dato (`RCX`) es siempre la propia tabla.

#### Un programa que termina
Podés quedarte quieto (`jmp fin`) o devolverle la PC al firmware con `ret`. En ese caso, sigue con lo próximo de su lista: el disco, la red o su menú.

### Código de ejemplo

```asm
format PE64 efi
entry inicio

section '.text' code executable readable
inicio:
        sub     rsp, 40                 ; 32 de sombra + 8 para alinear
        mov     r12, [rdx + 64]         ; la tabla del sistema -> ConOut

        mov     rcx, r12
        call    qword [r12 + 48]        ; ClearScreen

        mov     rcx, r12
        mov     edx, 0Bh                ; celeste sobre negro
        call    qword [r12 + 40]        ; SetAttribute

        mov     rcx, r12
        lea     rdx, [saludo]
        call    qword [r12 + 8]         ; OutputString
fin:
        jmp     fin                     ; la PC queda asi, con su pantalla

section '.data' data readable writeable
saludo  du 'Arranque UEFI, en 64 bits.', 13, 10
        du 'Sin sistema operativo.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

### Salida esperada

```
Arranque UEFI, en 64 bits.
Sin sistema operativo.
```

### ¿Para qué sirve?

**Todo lo que arranca una PC de hoy es esto**: el gestor de arranque de Windows, GRUB (el de Linux) y los menús para instalar un sistema son aplicaciones UEFI, con la misma entrada y la misma tabla que la tuya.

### Errores habituales

**Troll: la pila sin sombra o desalineada.** Faltan los `sub rsp, 40`. En algunas PC anda igual, y en otras se cuelga.

**Slime: `db` en lugar de `du`.** El firmware lee letras de 2 bytes: salen garabatos.

**Goblin: el lugar equivocado en la tabla.** `[r12 + 16]` es otra función. No avisa: hace otra cosa.

**Ogro: olvidar `RCX`.** El primer dato es siempre la propia tabla, y se pierde en cada llamada.

**Ogro: no mirar `RAX`.** El firmware dijo que no, y tu programa sigue como si nada.

### Prueba del sello

- ¿Qué archivo busca el firmware UEFI en un pendrive?
- ¿Qué hay en `RDX` cuando arranca tu programa?
- ¿Por qué los textos van con `du`?
- ¿Por qué se restan 40 de la pila y no 32?
- ¿Cómo sabés si una función del firmware anduvo?

### Referencias

- [La tabla del sistema](https://uefi.org/specs/UEFI/2.10/04_EFI_System_Table.html) · la tarjeta que entrega la Portera · la especificación oficial, en inglés
- [UEFI](https://wiki.osdev.org/UEFI) · la primera aplicación · OSDev, en inglés

### Micro-misión R05-N07-P1 · Una sola llave

```meta
lugar: La puerta de vidrio
personajes: Nova del Despertar, la Portera
criatura: goblin
carta: mov rcx, [rdx + 64] | saca de la tabla del sistema la dirección de la pantalla de texto (ConOut)
recompensa: xp 25, oro 25
```

#### Escena
La Portera se corre los anteojos nuevos. —¿Y tu manojo? —pregunta Nova. —Lo jubilé, querida. Ahora entrego **una sola llave**. —Le da una tarjeta de vidrio. Tiene grabada una letra y un número: *RDX*.

#### Gheco sugiere
Cuando el firmware llama a tu programa, deja en `RDX` la dirección de la **tabla del sistema**: una lista de direcciones, de a 8 bytes. En el lugar **64** está la de **ConOut** (*console output*, salida de la consola), la pantalla de texto.

ConOut es otra tabla, esta vez de **funciones**. En el lugar 8 está `OutputString`, que escribe un texto. Pide dos datos:
- `RCX`: con quién hablás (la propia ConOut).
- `RDX`: la dirección del texto.

Los corchetes quieren decir «lo que hay guardado en esa dirección».

El primer renglón, `format PE64 efi`, le dice a fasm que arme una **aplicación UEFI**: un archivo parecido a un `.exe`, que el firmware sabe cargar.

#### Desafío
Guardá en `RCX` la dirección de ConOut.

#### Pasos
1. Ejecutá y leé el mensaje: `RCX` no es ConOut.
2. Borrá la línea `; aca falta una linea`.
3. En su lugar escribí `mov     rcx, [rdx + 64]`.
4. Ejecutá. Tiene que ir **antes** del `lea`, porque el `lea` cambia `RDX`.

#### Código inicial
```asm
format PE64 efi
entry inicio

section '.text' code executable readable
inicio:
        sub     rsp, 40                 ; 32 de sombra + 8 para alinear
        ; aca falta una linea
        lea     rdx, [saludo]           ; segundo dato: el texto
        call    qword [rcx + 8]         ; OutputString
fin:
        jmp     fin                     ; quedarse aca

section '.data' data readable writeable
saludo  du 'Buen dia, puerta de vidrio.', 0

section '.reloc' fixups data readable discardable
```

#### Salida esperada
```
Buen dia, puerta de vidrio.
```

#### Solución
```asm
format PE64 efi
entry inicio

section '.text' code executable readable
inicio:
        sub     rsp, 40                 ; 32 de sombra + 8 para alinear
        mov     rcx, [rdx + 64]         ; ConOut, la pantalla de texto
        lea     rdx, [saludo]           ; segundo dato: el texto
        call    qword [rcx + 8]         ; OutputString
fin:
        jmp     fin                     ; quedarse aca

section '.data' data readable writeable
saludo  du 'Buen dia, puerta de vidrio.', 0

section '.reloc' fixups data readable discardable
```

#### Al superarla
Una frase aparece sobre el vidrio, como escrita con el dedo.

—¿Ves? —dice la Portera—. Ya no gritás un número al aire. **Buscás en la tabla y llamás.**

#### Imagen
- La Portera, ahora detrás de un mostrador de vidrio moderno, con anteojos nuevos de marco celeste, le alcanza a Nova del Despertar una tarjeta transparente que brilla.
- Un dedo de luz escribe sobre un vidrio empañado, desde adentro.

### Micro-misión R05-N07-P2 · Letras de dos bytes

```meta
lugar: La puerta de vidrio
personajes: Nova del Despertar, Gheco
criatura: slime
carta: du 'texto', 0 | guarda cada letra en 2 bytes (UTF-16), como las quiere el firmware
recompensa: xp 25, oro 25
```

#### Escena
Nova escribe su nombre en el vidrio y salen garabatos. —Es que tus letras miden **la mitad** —dice Gheco, poniendo una al lado de la otra.

#### Gheco sugiere
`db` guarda cada letra en **1 byte**. El firmware lee de a **2 bytes** por letra: junta dos de las tuyas y ve un signo que no existe.

Ese formato se llama **UTF-16**. fasm lo escribe con **`du`** (*define unicode*): cada letra ocupa 2 bytes, y el `0` del final también.

`13, 10` es el cambio de renglón, y son dos pedidos: el 13 vuelve al principio y el 10 baja. Acá hacen falta los dos.

#### Desafío
Pasá los dos renglones del texto a letras de 2 bytes.

#### Pasos
1. Ejecutá: no se entiende nada.
2. En `saludo`, cambiá el `db` por `du`.
3. Cambiá también el `db` del renglón de abajo.
4. Al final alcanza con un solo `0`: con `du` ya mide 2 bytes. Borrá el que sobra.

#### Código inicial
```asm
format PE64 efi
entry inicio

section '.text' code executable readable
inicio:
        sub     rsp, 40
        mov     rcx, [rdx + 64]
        lea     rdx, [saludo]
        call    qword [rcx + 8]
fin:
        jmp     fin

section '.data' data readable writeable
saludo  db 'Soy Nova.', 13, 10
        db 'Vengo de abajo.', 0, 0

section '.reloc' fixups data readable discardable
```

#### Salida esperada
```
Soy Nova.
Vengo de abajo.
```

#### Solución
```asm
format PE64 efi
entry inicio

section '.text' code executable readable
inicio:
        sub     rsp, 40
        mov     rcx, [rdx + 64]
        lea     rdx, [saludo]
        call    qword [rcx + 8]
fin:
        jmp     fin

section '.data' data readable writeable
saludo  du 'Soy Nova.', 13, 10
        du 'Vengo de abajo.', 0

section '.reloc' fixups data readable discardable
```

#### Al superarla
—¡Ahora sí se lee! —Gheco pega la nariz al vidrio—. ¿Y por qué dos bytes?

—Porque con uno entran 256 letras —contesta la Portera—. Y acá viene gente **de todo el mundo**.

#### Imagen
- Gheco compara dos letras de luz: una angosta y otra el doble de ancha, sobre el mostrador de vidrio.
- Garabatos sin sentido se deshacen en el vidrio y se vuelven un renglón prolijo.

### Micro-misión R05-N07-P3 · El lugar de la sombra

```meta
lugar: La puerta de vidrio
personajes: Nova del Despertar, el núcleo de Sinapsis
criatura: troll
carta: sub rsp, 40 | 32 bytes de sombra para la función, y 8 para que la pila quede alineada
recompensa: xp 25, oro 25
```

#### Escena
El vidrio tiembla cuando Nova llama. —*Falta la sombra* —dice el núcleo de bronce—. *Las reglas de esta casa las conocés. Son las del Reino de las Ventanas.*

#### Gheco sugiere
UEFI usa la misma **convención de llamada** que Windows de 64 bits, la de Supernova:
- los datos van en `RCX`, `RDX`, `R8` y `R9`;
- antes de llamar se dejan **32 bytes libres** en la pila (la *sombra*), para que la función los use;
- en el `call`, `RSP` tiene que ser múltiplo de 16.

Cuando arranca tu programa, `RSP` termina en 8, porque quien te llamó dejó su dirección de vuelta. Por eso se restan **40** y no 32: 8 para emparejar y 32 de sombra.

#### Desafío
Hacé lugar en la pila antes de llamar.

#### Pasos
1. Ejecutá: la llamada falla por la pila.
2. Debajo de `inicio:`, como primera orden, escribí `sub     rsp, 40`.
3. Ejecutá. Probá después con 32 para ver qué dice el tablero, y volvé a 40.

#### Código inicial
```asm
format PE64 efi
entry inicio

section '.text' code executable readable
inicio:
        mov     rcx, [rdx + 64]
        lea     rdx, [saludo]
        call    qword [rcx + 8]
fin:
        jmp     fin

section '.data' data readable writeable
saludo  du 'La sombra esta en su lugar.', 0

section '.reloc' fixups data readable discardable
```

#### Salida esperada
```
La sombra esta en su lugar.
```

#### Solución
```asm
format PE64 efi
entry inicio

section '.text' code executable readable
inicio:
        sub     rsp, 40                 ; 8 para alinear + 32 de sombra
        mov     rcx, [rdx + 64]
        lea     rdx, [saludo]
        call    qword [rcx + 8]
fin:
        jmp     fin

section '.data' data readable writeable
saludo  du 'La sombra esta en su lugar.', 0

section '.reloc' fixups data readable discardable
```

#### Al superarla
El vidrio queda quieto.

—En muchas máquinas la llamada desalineada **anda igual** —dice la Portera—. Hasta que un día no anda, y nadie sabe por qué. Acá te lo digo en la cara, querida.

#### Imagen
- Nova apoya la mano en un mostrador de vidrio y debajo se dibuja, prolija, una sombra de cuatro casilleros.
- El Troll de la Pila, chiquito, intenta sentarse en un hueco de la pila que ya está reservado.

### Micro-misión R05-N07-P4 · Tu propia manera de hablar

```meta
lugar: La puerta de vidrio
personajes: Nova del Despertar, Gheco
criatura: troll
carta: call qword [r12 + 8] | llama a la función cuya dirección está guardada en R12 + 8
recompensa: xp 25, oro 25
```

#### Escena
—Cuatro órdenes cada vez que querés decir algo —cuenta Gheco con los dedos, y se le acaban—. ¿No se puede decir más corto?

#### Gheco sugiere
Guardamos ConOut en **`R12`** porque es uno de los registros que las funciones devuelven como estaban. `RCX`, en cambio, se pierde en cada llamada.

Falta armar `escribir`, que recibe el texto en `RDX`. Ojo con la pila: al entrar a una rutina, el `call` dejó 8 bytes más. Vuelve a terminar en 8, así que otra vez se restan **40**. Antes del `ret` hay que **devolverlos**.

#### Desafío
Completá `escribir`: hacer lugar, decir con quién hablás, llamar y devolver el lugar.

#### Pasos
1. En `escribir`, borrá `; aca faltan cuatro lineas`.
2. Escribí `sub     rsp, 40`.
3. Abajo, `mov     rcx, r12`: con quién hablás.
4. Abajo, `call    qword [r12 + 8]`: `OutputString`.
5. Abajo, `add     rsp, 40`, y después viene el `ret` que ya está.

#### Código inicial
```asm
format PE64 efi
entry inicio

section '.text' code executable readable
inicio:
        sub     rsp, 40
        mov     r12, [rdx + 64]         ; R12 = ConOut, para todo el programa
        mov     rcx, r12
        call    qword [r12 + 48]        ; ClearScreen: limpiar la pantalla
        lea     rdx, [linea1]
        call    escribir
        lea     rdx, [linea2]
        call    escribir
        lea     rdx, [linea3]
        call    escribir
fin:
        jmp     fin

escribir:                               ; RDX = el texto
        ; aca faltan cuatro lineas
        ret

section '.data' data readable writeable
linea1  du 'Uno: la tabla.', 13, 10, 0
linea2  du 'Dos: la funcion.', 13, 10, 0
linea3  du 'Tres: la sombra.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Salida esperada
```
Uno: la tabla.
Dos: la funcion.
Tres: la sombra.
```

#### Solución
```asm
format PE64 efi
entry inicio

section '.text' code executable readable
inicio:
        sub     rsp, 40
        mov     r12, [rdx + 64]         ; R12 = ConOut, para todo el programa
        mov     rcx, r12
        call    qword [r12 + 48]        ; ClearScreen: limpiar la pantalla
        lea     rdx, [linea1]
        call    escribir
        lea     rdx, [linea2]
        call    escribir
        lea     rdx, [linea3]
        call    escribir
fin:
        jmp     fin

escribir:                               ; RDX = el texto
        sub     rsp, 40                 ; otra vez: 8 + 32
        mov     rcx, r12                ; con quien hablo
        call    qword [r12 + 8]         ; OutputString
        add     rsp, 40
        ret

section '.data' data readable writeable
linea1  du 'Uno: la tabla.', 13, 10, 0
linea2  du 'Dos: la funcion.', 13, 10, 0
linea3  du 'Tres: la sombra.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Al superarla
Tres renglones, uno abajo del otro.

—*Guardala* —dice el núcleo—. *Es la primera pieza de tu biblioteca. Acá abajo, la biblioteca sos vos.*

#### Imagen
- Tres renglones de luz caen ordenados sobre el vidrio mientras Nova chasquea los dedos.
- Gheco, con los deditos abiertos, contando hasta que se queda sin dedos.

### Micro-misión R05-N07-P5 · El cartel

```meta
lugar: La puerta de vidrio
personajes: Gheco, la Portera
criatura: ogre
carta: SetCursorPosition(ConOut, columna, renglón) | elige dónde cae la próxima letra: [r12 + 56]
recompensa: xp 25, oro 25
```

#### Escena
Bajo el piso de vidrio, algo enorme se da vuelta dormido. La Portera le pasa a Gheco un cartel en blanco. —Escribilo **grande**, querido. Que lo vean.

#### Gheco sugiere
Dos funciones más de ConOut:

`SetAttribute`, en el lugar 40, elige el color. Es el mismo byte de la BIOS: la cifra de la izquierda es el fondo (0 a 7) y la de la derecha, la letra (0 a 15). **`1Eh`** es fondo azul (1) y letra amarilla (Eh).

`SetCursorPosition`, en el lugar 56, elige el lugar. Pide la columna en `RDX` y el renglón en `R8`, que se cuentan desde 0. El **cursor** es la rayita que marca dónde cae la próxima letra.

#### Desafío
Poné el cartel en amarillo sobre azul, en la columna 35, renglón 3.

#### Pasos
1. En `mov     edx, 07h`, cambiá el color por `1Eh`.
2. Borrá `; aca falta elegir el lugar`.
3. Ahí escribí `mov     rcx, r12`.
4. Abajo, `mov     edx, 35` (la columna) y `mov     r8d, 3` (el renglón).
5. Abajo, `call    qword [r12 + 56]`.

#### Código inicial
```asm
format PE64 efi
entry inicio

section '.text' code executable readable
inicio:
        sub     rsp, 40
        mov     r12, [rdx + 64]
        mov     rcx, r12
        call    qword [r12 + 48]        ; ClearScreen

        mov     rcx, r12
        mov     edx, 07h                ; el color
        call    qword [r12 + 40]        ; SetAttribute

        ; aca falta elegir el lugar

        lea     rdx, [cartel]
        call    escribir
fin:
        jmp     fin

escribir:                               ; RDX = el texto
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + 8]
        add     rsp, 40
        ret

section '.data' data readable writeable
cartel  du '  SILENCIO: DRAGON DURMIENDO  ', 0

section '.reloc' fixups data readable discardable
```

#### Salida esperada
```



                                     SILENCIO: DRAGON DURMIENDO
```

#### Estado esperado
```
punto 522 164 = 000098h
```

#### Solución
```asm
format PE64 efi
entry inicio

section '.text' code executable readable
inicio:
        sub     rsp, 40
        mov     r12, [rdx + 64]
        mov     rcx, r12
        call    qword [r12 + 48]        ; ClearScreen

        mov     rcx, r12
        mov     edx, 1Eh                ; el color
        call    qword [r12 + 40]        ; SetAttribute

        mov     rcx, r12
        mov     edx, 35                 ; columna
        mov     r8d, 3                  ; renglon
        call    qword [r12 + 56]        ; SetCursorPosition

        lea     rdx, [cartel]
        call    escribir
fin:
        jmp     fin

escribir:                               ; RDX = el texto
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + 8]
        add     rsp, 40
        ret

section '.data' data readable writeable
cartel  du '  SILENCIO: DRAGON DURMIENDO  ', 0

section '.reloc' fixups data readable discardable
```

#### Al superarla
El cartel queda perfecto. Gheco lo mira orgulloso, da un paso atrás, se tropieza y hace un ruido tremendo.

Todos contienen la respiración. Abajo, el ronquido **sigue**.

#### Imagen
- Gheco cuelga un cartel azul con letras amarillas en una pared de vidrio, subido a una banqueta (sin texto legible).
- Vista desde abajo: bajo el piso transparente, el lomo escamado de un dragón enorme que duerme.

### Micro-misión R05-N07-P6 · Ya estaba encendida

```meta
lugar: La puerta de vidrio
personajes: Nova del Despertar, la Portera
criatura: goblin
carta: test eax, 1 shl 31 | mira un solo bit: 1 shl 31 es un 1 corrido 31 lugares
recompensa: xp 25, oro 25
```

#### Escena
Nova se mira las manos: enteras. Las piernas: enteras. —Pero… yo no hice nada. ¿Quién me despertó? —**Yo** —dice la Portera, muy campante.

#### Gheco sugiere
¿Te acordás de todo lo que costó llegar a 64 bits? La GDT, las tablas de páginas, `CR0`, EFER. **El firmware ya lo hizo** antes de llamarte. Vamos a comprobarlo.

`test` hace un `and` y no guarda el resultado: solo deja las banderas. Con un número que tiene **un solo bit** prendido, el resultado da cero si ese bit está apagado, y ahí salta `jz`.

`1 shl 31` lo calcula fasm: es un 1 corrido 31 lugares a la izquierda.

#### Desafío
Leé `CR0` y mirá su bit 31, el de la paginación.

#### Pasos
1. Cambiá `xor     eax, eax` por `mov     rax, cr0`.
2. Borrá `; aca falta mirar el bit 31`.
3. En su lugar escribí `test    eax, 1 shl 31`.
4. Ejecutá, y mirá la pestaña **Anillo 0** del tablero: están `CR0`, `CR3` y `EFER`.

#### Código inicial
```asm
format PE64 efi
entry inicio

section '.text' code executable readable
inicio:
        sub     rsp, 40
        mov     r12, [rdx + 64]
        mov     rcx, r12
        call    qword [r12 + 48]

        xor     eax, eax                ; aca va la pregunta
        test    eax, 1                  ; bit 0: modo protegido
        jz      .paginas
        lea     rdx, [texto1]
        call    escribir
.paginas:
        mov     rax, cr0
        ; aca falta mirar el bit 31
        jz      .largo
        lea     rdx, [texto2]
        call    escribir
.largo:
        mov     ecx, 0C0000080h         ; el registro EFER
        rdmsr                           ; queda en EDX:EAX
        test    eax, 1 shl 10           ; LMA: el modo largo esta andando
        jz      fin
        lea     rdx, [texto3]
        call    escribir
fin:
        jmp     fin

escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + 8]
        add     rsp, 40
        ret

section '.data' data readable writeable
texto1  du 'Modo protegido: ya estaba.', 13, 10, 0
texto2  du 'Paginacion: ya estaba.', 13, 10, 0
texto3  du 'Modo largo: ya estaba.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Salida esperada
```
Modo protegido: ya estaba.
Paginacion: ya estaba.
Modo largo: ya estaba.
```

#### Solución
```asm
format PE64 efi
entry inicio

section '.text' code executable readable
inicio:
        sub     rsp, 40
        mov     r12, [rdx + 64]
        mov     rcx, r12
        call    qword [r12 + 48]

        mov     rax, cr0                ; aca va la pregunta
        test    eax, 1                  ; bit 0: modo protegido
        jz      .paginas
        lea     rdx, [texto1]
        call    escribir
.paginas:
        mov     rax, cr0
        test    eax, 1 shl 31           ; PG: la paginacion
        jz      .largo
        lea     rdx, [texto2]
        call    escribir
.largo:
        mov     ecx, 0C0000080h         ; el registro EFER
        rdmsr                           ; queda en EDX:EAX
        test    eax, 1 shl 10           ; LMA: el modo largo esta andando
        jz      fin
        lea     rdx, [texto3]
        call    escribir
fin:
        jmp     fin

escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + 8]
        add     rsp, 40
        ret

section '.data' data readable writeable
texto1  du 'Modo protegido: ya estaba.', 13, 10, 0
texto2  du 'Paginacion: ya estaba.', 13, 10, 0
texto3  du 'Modo largo: ya estaba.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Al superarla
Tres veces «ya estaba».

Nova se queda callada. Tanta escalera, tanto mapa, y la señora lo hace antes del desayuno.

—No te enojes —dice la Portera—. Vos sos de las pocas que saben **qué es** lo que hago.

#### Imagen
- Nova del Despertar, ya entera, se mira las manos sorprendida; atrás, la Portera toma mate muy tranquila.
- Tres lucecitas verdes prendidas en un tablero de vidrio, junto a tres palancas que nadie tuvo que mover.

### Micro-misión R05-N07-P7 · Cuando dice que no

```meta
lugar: La puerta de vidrio
personajes: Nova del Despertar, la Portera
criatura: ogre
carta: test rax, rax | 0 quiere decir que anduvo; con el bit más alto prendido, es un error
recompensa: xp 30, oro 30
```

#### Escena
—¿Y si te pido algo que no se puede? —pregunta Nova. —Te digo que no. **Siempre contesto.** El problema, querida, es que nadie me escucha.

#### Gheco sugiere
Toda función del firmware contesta en **`RAX`**: `0` es «anduvo». Un error tiene **prendido el bit más alto** (el 63) y, abajo, un número: `8000000000000003h` es «eso no lo ofrezco».

Tu programa también es una función: el firmware la llamó. Con `ret` le devolvés la PC, y en `RAX` le contestás cómo te fue. Si volvés con un error, el firmware prueba con el próximo arranque de su lista.

Antes del `ret`, la pila tiene que quedar como estaba: lo que se restó se suma, y lo que se guardó con `push` se saca con `pop`, en orden inverso.

#### Desafío
Preguntá si la llamada anduvo y, al volver, pasale al firmware esa misma respuesta.

#### Pasos
1. Ejecutá: dice `Listo.`, y es mentira.
2. Cambiá `xor     eax, eax` (el que dice *aca falta preguntar*) por `test    rax, rax`.
3. Más abajo, en `.volver`, cambiá `xor     eax, eax` por `mov     rax, rbx`: ahí quedó guardada la respuesta.
4. Ejecutá. El código de salida es la parte baja: 3.

#### Código inicial
```asm
format PE64 efi
entry inicio

section '.text' code executable readable
inicio:
        push    rbx
        push    r12                     ; 8 de la vuelta + 16: termina en 8
        sub     rsp, 40
        mov     r12, [rdx + 64]

        mov     rcx, r12
        mov     edx, 500                ; esa columna no existe
        mov     r8d, 0
        call    qword [r12 + 56]        ; SetCursorPosition
        mov     rbx, rax                ; la respuesta del firmware

        xor     eax, eax                ; aca falta preguntar si anduvo
        jz      .bien
        lea     rdx, [texto1]
        call    escribir
        jmp     .volver
.bien:
        lea     rdx, [texto2]
        call    escribir
.volver:
        xor     eax, eax                ; la respuesta para el firmware
        add     rsp, 40
        pop     r12
        pop     rbx
        ret                             ; le devuelve la PC al firmware

escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + 8]
        add     rsp, 40
        ret

section '.data' data readable writeable
texto1  du 'El firmware dijo que no.', 13, 10, 0
texto2  du 'Listo.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Salida esperada
```
El firmware dijo que no.
```

#### Estado esperado
```
código = 3
```

#### Solución
```asm
format PE64 efi
entry inicio

section '.text' code executable readable
inicio:
        push    rbx
        push    r12                     ; 8 de la vuelta + 16: termina en 8
        sub     rsp, 40
        mov     r12, [rdx + 64]

        mov     rcx, r12
        mov     edx, 500                ; esa columna no existe
        mov     r8d, 0
        call    qword [r12 + 56]        ; SetCursorPosition
        mov     rbx, rax                ; la respuesta del firmware

        test    rax, rax                ; 0 = anduvo
        jz      .bien
        lea     rdx, [texto1]
        call    escribir
        jmp     .volver
.bien:
        lea     rdx, [texto2]
        call    escribir
.volver:
        mov     rax, rbx                ; la respuesta para el firmware
        add     rsp, 40
        pop     r12
        pop     rbx
        ret                             ; le devuelve la PC al firmware

escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + 8]
        add     rsp, 40
        ret

section '.data' data readable writeable
texto1  du 'El firmware dijo que no.', 13, 10, 0
texto2  du 'Listo.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Al superarla
—No —dice la Portera, y sonríe—. ¿Viste que no pasa nada?

El vidrio de la puerta se vuelve transparente del todo. Del otro lado no hay un pasillo: hay **una pared enorme, llena de ventanitas apagadas**. Más de un millón.

#### Imagen
- La Portera, sonriente, levanta una mano con amabilidad para decir que no; Nova anota en una libreta de luz.
- Una puerta de vidrio se abre hacia una pared inmensa cubierta de miles de ventanitas apagadas; Nova y Gheco se ven diminutos al pie.

## R05-N08 · El GOP: un millón de ventanitas

```meta
tipo: tema
criatura: ogre
padre: R05-N07
precio: 0
temas: maq.uefi
usa: maq.memoria, maq.direcciones, maq.convenciones
```

### Crónica

La pared llega hasta donde se pierde la vista. Está hecha de ventanitas cuadradas, una pegada a la otra, todas apagadas. Gheco intenta contarlas, se pierde, y empieza de nuevo.

—Las letras están bien —dice Nova—. Pero lo que duerme ahí abajo no sabe leer. Hay que **mostrarle** algo.

—*Cada ventanita es un número en la memoria* —dice el núcleo de bronce, tibio en las manos de Gheco—. *Vos sabés escribir en la memoria.*

Nova mira la pared. Mira su mano.

—Entonces es solo eso —dice—. Son un millón de `mov`.

### Objetivos

Pedirle al firmware la pantalla de puntos, encontrar su memoria y pintar en ella: un punto, una fila, una raya vertical, una caja, un degradé y una forma calculada.

### Antes de empezar

- La tabla del sistema y cómo se llama a una función del firmware.
- `rep stosd`, `shl`, `shr` y `or`.
- `lea` para hacer cuentas con direcciones.

### Explicación

#### El protocolo de la pantalla
Un **protocolo** es una tabla de funciones y datos que alguien ofrece: la pantalla, el disco, la red. Se lo pide por su **GUID**, un nombre de 16 bytes que nadie más usa. El de la pantalla es el **GOP** (*Graphics Output Protocol*).

```asm
        lea     rcx, [gop_guid]         ; a quien busco
        xor     edx, edx
        lea     r8, [gop]               ; donde dejar su direccion
        call    qword [r13 + LocateProtocol]
```

#### Tres flechas hasta el primer punto

| De acá | En el lugar | Sale |
|---|---|---|
| GOP | 24 | **Mode**, cómo está la pantalla ahora |
| Mode | 24 | la dirección del **framebuffer** |
| Mode | 8 | **Info**, las medidas |
| Info | 4 y 8 | el ancho y el alto |
| Info | 32 | **PixelsPerScanLine**, cuánto mide una fila en la memoria |

#### La pantalla es memoria
El **framebuffer** es la memoria que la placa de video lee, sesenta veces por segundo, para dibujar. Cada **píxel** son 4 bytes: azul, verde, rojo y uno de relleno. Como el byte más bajo va primero, escrito de un tirón queda `0RRGGBBh`.

#### Dónde está el punto (x, y)
```
dirección = framebuffer + (y × pps + x) × 4
```
Se usa **`pps`** y no el ancho: algunas placas dejan un sobrante al final de cada fila. Con el ancho, en esas pantallas todo sale torcido, y en la tuya no te enterás.

#### `lea`, la calculadora
`lea rdi, [rdi + rcx*4]` se escribe como una lectura, pero **no lee nada**: calcula la dirección y la guarda. Sirve para hacer una suma y una multiplicación en una sola orden.

#### Lo que ya está hecho
`efi.inc` trae la cabecera, los lugares de las tablas con nombre, y las rutinas `abrir` y `escribir`. Desde la tercera micro-misión, `pantalla.inc` trae `abrir_pantalla`, que sigue las tres flechas por vos. Los dos están en la solapa *Archivos*: abrilos, no tienen nada que no hayas escrito.

### Código de ejemplo

main.asm
```asm
include 'efi.inc'
include 'pantalla.inc'

inicio:
        sub     rsp, 40
        call    abrir                   ; las tablas y la pantalla limpia
        call    abrir_pantalla          ; [fb] y [pps]

        mov     eax, 380                ; empieza en x = 0, y = 380
        imul    eax, [pps]
        mov     rdi, [fb]
        lea     rdi, [rdi + rax*4]
        mov     edx, 40                 ; 40 filas de alto
        mov     eax, 0FFB347h           ; naranja
.fila:
        push    rdi
        mov     ecx, 1280
        rep     stosd
        pop     rdi
        mov     ecx, [pps]
        lea     rdi, [rdi + rcx*4]
        dec     edx
        jnz     .fila

        lea     rdx, [texto]
        call    escribir
fin:
        jmp     fin

section '.data' data readable writeable
texto   du 'Una franja de amanecer.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

pantalla.inc
```asm
; pantalla.inc - la pantalla de puntos. Va despues de efi.inc y se llama despues de abrir.
section '.gop' data readable writeable
gop      dq 0
fb       dq 0                           ; la direccion del primer punto
pps      dd 0                           ; cuantos puntos mide una fila en la memoria
gop_guid dd 09042A9DEh                  ; el nombre del GOP: 16 bytes que nadie mas usa
         dw 023DCh, 04A38h
         db 096h, 0FBh, 07Ah, 0DEh, 0D0h, 080h, 051h, 06Ah

section '.pinta' code executable readable

; abrir_pantalla: llena [fb] y [pps]
abrir_pantalla:
        sub     rsp, 40
        lea     rcx, [gop_guid]
        xor     edx, edx
        lea     r8, [gop]
        call    qword [r13 + LocateProtocol]
        mov     rax, [gop]
        mov     rax, [rax + 24]         ; Mode
        mov     rcx, [rax + 24]         ; FrameBufferBase
        mov     [fb], rcx
        mov     rcx, [rax + 8]          ; Info
        mov     ecx, [rcx + 32]         ; PixelsPerScanLine
        mov     [pps], ecx
        add     rsp, 40
        ret
```

### Salida esperada

```
Una franja de amanecer.
```

### ¿Para qué sirve?

El logo que ves al prender la compu, la ruedita de carga y el menú del firmware se dibujan así. Cuando arranca un sistema, hereda esta misma memoria y sigue pintando ahí **hasta que carga el controlador de la placa de video**.

### Errores habituales

**Ogro: usar el ancho en lugar de `pps`.** Anda en tu pantalla, y en otra sale todo inclinado.

**Orco: olvidar el `× 4`.** Cada punto son 4 bytes. Sin eso, todo queda apretado a la izquierda y pisado.

**Orco: pintar afuera.** Más allá de la última fila ya no es la pantalla.

**Esqueleto: el GUID con un byte cambiado.** El firmware contesta «no lo encuentro», y si no mirás `RAX`, seguís con una dirección en 0.

**Goblin: el color al revés.** `0RRGGBBh`: primero el rojo.

### Prueba del sello

- ¿Qué es un protocolo y cómo se lo pide?
- ¿Cuántos bytes ocupa un punto, y en qué orden?
- ¿Cómo se calcula la dirección del punto (x, y)?
- ¿Por qué se usa `pps` y no el ancho?
- ¿Qué hace `lea rdi, [rdi + rcx*4]`?

### Referencias

- [El GOP](https://wiki.osdev.org/GOP) · la pantalla de puntos en UEFI · OSDev, en inglés
- [Los protocolos de consola](https://uefi.org/specs/UEFI/2.10/12_Protocols_Console_Support.html) · la pantalla, el texto y el teclado · la especificación oficial, en inglés

### Micro-misión R05-N08-P1 · Preguntar por su nombre

```meta
lugar: La pared de las ventanitas
personajes: Nova del Despertar, la Portera
criatura: skeleton
carta: LocateProtocol(quién, 0, dónde lo dejo) | busca un servicio del firmware por su GUID
recompensa: xp 25, oro 25
```

#### Escena
Más de un millón de ventanitas apagadas. —¿Quién las maneja? —pregunta Nova. —Se llama **GOP** —dice la Portera—. Pero no atiende por el nombre corto. Es de los formales.

#### Gheco sugiere
El **GOP** (*Graphics Output Protocol*, protocolo de salida gráfica) es el servicio que maneja los puntos de la pantalla. Un **protocolo**, en UEFI, es una tabla de funciones que alguien ofrece.

A los protocolos se los pide por su **GUID** (*globally unique identifier*, identificador único en el mundo): 16 bytes que no usa nadie más. El del GOP ya está en `gop_guid`.

Se busca con `LocateProtocol`, de los servicios de arranque (`R13`). Pide tres datos: `RCX`, la dirección del GUID; `RDX`, 0; y `R8`, **dónde dejar** la dirección que encuentre.

Desde este nodo, `efi.inc` (solapa *Archivos*) trae lo que ya sabés: la cabecera, `abrir`, `escribir`, y los lugares de las tablas **con nombre**. Podés escribir `[r13 + LocateProtocol]` en vez de `[r13 + 320]`.

#### Desafío
Pedile al firmware el GOP y que lo deje en `gop`.

#### Pasos
1. Mirá `efi.inc` en la solapa *Archivos*: son las rutinas del nodo anterior.
2. Borrá `; aca faltan dos lineas`.
3. Escribí `lea     r8, [gop]`: dónde lo tiene que dejar.
4. Abajo, `call    qword [r13 + LocateProtocol]`.

#### Código inicial
```asm
include 'efi.inc'

inicio:
        sub     rsp, 40
        call    abrir                   ; R12 = ConOut, R13 = BootServices

        lea     rcx, [gop_guid]         ; que busco
        xor     edx, edx                ; (no se usa: 0)
        ; aca faltan dos lineas
        test    rax, rax                ; 0 = lo encontro
        jnz     .no
        cmp     [gop], 0
        je      .no
        lea     rdx, [texto1]
        call    escribir
        jmp     fin
.no:
        lea     rdx, [texto2]
        call    escribir
fin:
        jmp     fin

section '.data' data readable writeable
gop      dq 0                           ; aca queda la direccion
gop_guid dd 09042A9DEh                  ; el nombre del GOP: 16 bytes
         dw 023DCh, 04A38h
         db 096h, 0FBh, 07Ah, 0DEh, 0D0h, 080h, 051h, 06Ah
texto1   du 'La pared contesta.', 13, 10, 0
texto2   du 'Nadie contesta.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Archivos
efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

#### Salida esperada
```
La pared contesta.
```

#### Solución
```asm
include 'efi.inc'

inicio:
        sub     rsp, 40
        call    abrir                   ; R12 = ConOut, R13 = BootServices

        lea     rcx, [gop_guid]         ; que busco
        xor     edx, edx                ; (no se usa: 0)
        lea     r8, [gop]               ; donde dejar la direccion
        call    qword [r13 + LocateProtocol]
        test    rax, rax                ; 0 = lo encontro
        jnz     .no
        cmp     [gop], 0
        je      .no
        lea     rdx, [texto1]
        call    escribir
        jmp     fin
.no:
        lea     rdx, [texto2]
        call    escribir
fin:
        jmp     fin

section '.data' data readable writeable
gop      dq 0                           ; aca queda la direccion
gop_guid dd 09042A9DEh                  ; el nombre del GOP: 16 bytes
         dw 023DCh, 04A38h
         db 096h, 0FBh, 07Ah, 0DEh, 0D0h, 080h, 051h, 06Ah
texto1   du 'La pared contesta.', 13, 10, 0
texto2   du 'Nadie contesta.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Al superarla
Una ventanita, una sola, parpadea.

—Te escuchó —dice la Portera—. Ahora preguntale **dónde vive**.

#### Imagen
- Una pared colosal de ventanitas cuadradas apagadas; una sola parpadea en celeste mientras Nova la mira desde abajo.
- La Portera lee con mucha formalidad un nombre larguísimo escrito en una tarjeta que cae hasta el piso.

### Micro-misión R05-N08-P2 · Un punto de luz

```meta
lugar: La pared de las ventanitas
personajes: Nova del Despertar, Gheco
criatura: orc
carta: mov dword [rdi], 0FFFFFFh | un punto de la pantalla son 4 bytes de memoria: 0RRGGBBh
recompensa: xp 25, oro 25
```

#### Escena
—¿Y si toco una? —Gheco estira un dedito. —Cada ventanita es **un lugar de la memoria** —le explica Nova—. Se prende escribiendo.

#### Gheco sugiere
La pantalla es un pedazo de memoria, el **framebuffer** (depósito de la imagen). Cada punto, o **píxel**, ocupa 4 bytes: azul, verde, rojo y uno que no se usa. Escrito como número queda `0RRGGBBh`: `0FFFFFFh` es blanco.

¿Dónde empieza? Se siguen tres flechas:
1. `[gop]`: la dirección del GOP.
2. En su lugar 24, **Mode**: la descripción de la pantalla.
3. En el lugar 24 de Mode, **la dirección del framebuffer**.

Las dos primeras ya están.

#### Desafío
Buscá la dirección de la pantalla y prendé el primer punto en blanco.

#### Pasos
1. Borrá `; aca faltan dos lineas`.
2. Escribí `mov     rdi, [rax + 24]`: la dirección del primer punto.
3. Abajo, `mov     dword [rdi], 0FFFFFFh`: blanco.
4. Ejecutá y mirá **bien** la esquina de arriba a la izquierda. Es un punto solo.

#### Código inicial
```asm
include 'efi.inc'

inicio:
        sub     rsp, 40
        call    abrir

        lea     rcx, [gop_guid]
        xor     edx, edx
        lea     r8, [gop]
        call    qword [r13 + LocateProtocol]

        mov     rax, [gop]
        mov     rax, [rax + 24]         ; GOP -> Mode: como esta la pantalla ahora
        ; aca faltan dos lineas

        lea     rdx, [texto]
        call    escribir
fin:
        jmp     fin

section '.data' data readable writeable
gop      dq 0
gop_guid dd 09042A9DEh                  ; el nombre del GOP: 16 bytes
         dw 023DCh, 04A38h
         db 096h, 0FBh, 07Ah, 0DEh, 0D0h, 080h, 051h, 06Ah
texto    du 'Mira la esquina de arriba a la izquierda.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Archivos
efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

#### Salida esperada
```
Mira la esquina de arriba a la izquierda.
```

#### Estado esperado
```
punto 0 0 = FFFFFFh
punto 1 0 = 000000h
```

#### Solución
```asm
include 'efi.inc'

inicio:
        sub     rsp, 40
        call    abrir

        lea     rcx, [gop_guid]
        xor     edx, edx
        lea     r8, [gop]
        call    qword [r13 + LocateProtocol]

        mov     rax, [gop]
        mov     rax, [rax + 24]         ; GOP -> Mode: como esta la pantalla ahora
        mov     rdi, [rax + 24]         ; Mode -> la direccion del primer punto
        mov     dword [rdi], 0FFFFFFh   ; blanco

        lea     rdx, [texto]
        call    escribir
fin:
        jmp     fin

section '.data' data readable writeable
gop      dq 0
gop_guid dd 09042A9DEh                  ; el nombre del GOP: 16 bytes
         dw 023DCh, 04A38h
         db 096h, 0FBh, 07Ah, 0DEh, 0D0h, 080h, 051h, 06Ah
texto    du 'Mira la esquina de arriba a la izquierda.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Al superarla
—No la veo —dice Gheco.

—Ahí. Arriba. A la izquierda de todo.

Gheco trepa, trepa, y pega la cara al vidrio. Una luz del tamaño de una cabeza de alfiler le ilumina la nariz.

—**¡LA VEO!**

#### Imagen
- Gheco trepado en lo más alto de la pared, con la nariz pegada a una única ventanita blanca encendida.
- Tres flechas de luz encadenadas, una lleva a la otra, y la última termina en un punto blanco.

### Micro-misión R05-N08-P3 · Una fila entera

```meta
lugar: La pared de las ventanitas
personajes: Nova del Despertar, el núcleo de Sinapsis
criatura: goblin
carta: rep stosd | escribe EAX en [RDI], avanza 4, y repite ECX veces
recompensa: xp 25, oro 25
```

#### Escena
—*De a una vas a tardar hasta el año que viene* —dice el núcleo de bronce—. *¿No tenías una orden que **repetía**?*

#### Gheco sugiere
`stosd` escribe los 4 bytes de `EAX` donde apunta `RDI` y corre `RDI` al que sigue. Con **`rep`** adelante, lo repite tantas veces como diga `ECX`.

Los puntos de una fila están uno al lado del otro en la memoria. Esta pantalla tiene **1280** puntos de ancho por 800 de alto.

Desde ahora, `pantalla.inc` hace las búsquedas de los dos ejercicios anteriores: deja en `[fb]` la dirección del primer punto, y en `[pps]`, cuántos puntos mide una fila.

#### Desafío
Pintá la primera fila completa, los 1280 puntos.

#### Pasos
1. Cambiá `mov     ecx, 1` por `mov     ecx, 1280`.
2. Delante de `stosd` escribí `rep`: queda `rep     stosd`.
3. Ejecutá: una raya naranja, finita, arriba de todo.

#### Código inicial
```asm
include 'efi.inc'
include 'pantalla.inc'

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla          ; llena [fb] y [pps]

        mov     rdi, [fb]               ; desde el primer punto
        mov     eax, 0FF8040h           ; naranja
        mov     ecx, 1                  ; cuantos
        stosd                           ; escribe EAX y avanza 4 bytes
fin:
        jmp     fin

section '.reloc' fixups data readable discardable
```

#### Archivos
efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

pantalla.inc
```asm
; pantalla.inc - la pantalla de puntos. Va despues de efi.inc y se llama despues de abrir.
section '.gop' data readable writeable
gop      dq 0
fb       dq 0                           ; la direccion del primer punto
pps      dd 0                           ; cuantos puntos mide una fila en la memoria
gop_guid dd 09042A9DEh                  ; el nombre del GOP: 16 bytes que nadie mas usa
         dw 023DCh, 04A38h
         db 096h, 0FBh, 07Ah, 0DEh, 0D0h, 080h, 051h, 06Ah

section '.pinta' code executable readable

; abrir_pantalla: llena [fb] y [pps]
abrir_pantalla:
        sub     rsp, 40
        lea     rcx, [gop_guid]
        xor     edx, edx
        lea     r8, [gop]
        call    qword [r13 + LocateProtocol]
        mov     rax, [gop]
        mov     rax, [rax + 24]         ; Mode
        mov     rcx, [rax + 24]         ; FrameBufferBase
        mov     [fb], rcx
        mov     rcx, [rax + 8]          ; Info
        mov     ecx, [rcx + 32]         ; PixelsPerScanLine
        mov     [pps], ecx
        add     rsp, 40
        ret
```

#### Estado esperado
```
punto 1279 0 = FF8040h
punto 0 1 = 000000h
```

#### Solución
```asm
include 'efi.inc'
include 'pantalla.inc'

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla          ; llena [fb] y [pps]

        mov     rdi, [fb]               ; desde el primer punto
        mov     eax, 0FF8040h           ; naranja
        mov     ecx, 1280               ; cuantos
        rep     stosd                           ; escribe EAX y avanza 4 bytes
fin:
        jmp     fin

section '.reloc' fixups data readable discardable
```

#### Al superarla
Una raya naranja cruza la pared de punta a punta.

—Parece un horizonte —dice Nova.

Abajo, el ronquido hace una pausa. Después sigue.

#### Imagen
- Una línea naranja finísima cruza de lado a lado una pared oscura y gigante, como un horizonte antes de amanecer.
- Fichas de dominó de luz naranja que caen una tras otra prendiendo ventanitas.

### Micro-misión R05-N08-P4 · Fila y columna

```meta
lugar: La pared de las ventanitas
personajes: Nova del Despertar, Gheco
criatura: ogre
carta: dirección = fb + (y × pps + x) × 4 | el lugar de un punto en la memoria de la pantalla
recompensa: xp 30, oro 30
```

#### Escena
Gheco quiere una raya **parada**, para usarla de mástil. Nova la dibuja y le sale acostada, otra vez. —Bajar un escalón —dice— no es ir al de al lado. Es dar **toda la vuelta**.

#### Gheco sugiere
Las filas están una detrás de la otra en la memoria. Para llegar al punto (`x`, `y`) hay que saltear `y` filas enteras y después `x` puntos:

`(y × pps + x) × 4`

**`pps`** (*pixels per scan line*, puntos por renglón) es cuánto mide una fila **en la memoria**. A veces es más que el ancho que se ve, así que nunca se usa el 1280 a mano.

Y para bajar un punto derecho, se avanza una fila: `pps × 4` bytes. Se escribe `lea rdi, [rdi + rdx*4]`: `lea` hace la cuenta y no toca la memoria.

#### Desafío
Dibujá una raya vertical de 400 puntos que empiece en (640, 200).

#### Pasos
1. Borrá `; aca falta multiplicar` y escribí `imul    eax, [pps]`.
2. Ejecutá: arranca en el lugar justo, pero acostada.
3. Cambiá `add     rdi, 4` por `lea     rdi, [rdi + rdx*4]`.

#### Código inicial
```asm
include 'efi.inc'
include 'pantalla.inc'

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla

        mov     eax, 200                ; y = 200
        ; aca falta multiplicar
        add     eax, 640                ; + x
        mov     rdi, [fb]
        lea     rdi, [rdi + rax*4]      ; cada punto son 4 bytes

        mov     edx, [pps]              ; cuanto hay que bajar por fila, en puntos
        mov     ecx, 400                ; 400 puntos de alto
.otro:
        mov     dword [rdi], 40E0FFh    ; celeste
        add     rdi, 4                  ; el punto de al lado
        dec     ecx
        jnz     .otro
fin:
        jmp     fin

section '.reloc' fixups data readable discardable
```

#### Archivos
efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

pantalla.inc
```asm
; pantalla.inc - la pantalla de puntos. Va despues de efi.inc y se llama despues de abrir.
section '.gop' data readable writeable
gop      dq 0
fb       dq 0                           ; la direccion del primer punto
pps      dd 0                           ; cuantos puntos mide una fila en la memoria
gop_guid dd 09042A9DEh                  ; el nombre del GOP: 16 bytes que nadie mas usa
         dw 023DCh, 04A38h
         db 096h, 0FBh, 07Ah, 0DEh, 0D0h, 080h, 051h, 06Ah

section '.pinta' code executable readable

; abrir_pantalla: llena [fb] y [pps]
abrir_pantalla:
        sub     rsp, 40
        lea     rcx, [gop_guid]
        xor     edx, edx
        lea     r8, [gop]
        call    qword [r13 + LocateProtocol]
        mov     rax, [gop]
        mov     rax, [rax + 24]         ; Mode
        mov     rcx, [rax + 24]         ; FrameBufferBase
        mov     [fb], rcx
        mov     rcx, [rax + 8]          ; Info
        mov     ecx, [rcx + 32]         ; PixelsPerScanLine
        mov     [pps], ecx
        add     rsp, 40
        ret
```

#### Estado esperado
```
punto 640 200 = 40E0FFh
punto 640 599 = 40E0FFh
punto 641 200 = 000000h
```

#### Solución
```asm
include 'efi.inc'
include 'pantalla.inc'

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla

        mov     eax, 200                ; y = 200
        imul    eax, [pps]              ; y filas enteras
        add     eax, 640                ; + x
        mov     rdi, [fb]
        lea     rdi, [rdi + rax*4]      ; cada punto son 4 bytes

        mov     edx, [pps]              ; cuanto hay que bajar por fila, en puntos
        mov     ecx, 400                ; 400 puntos de alto
.otro:
        mov     dword [rdi], 40E0FFh    ; celeste
        lea     rdi, [rdi + rdx*4]      ; el de abajo: una fila entera
        dec     ecx
        jnz     .otro
fin:
        jmp     fin

section '.reloc' fixups data readable discardable
```

#### Al superarla
Un mástil de luz, derechito.

—¿Y la bandera? —pregunta Gheco.

—Una bandera es **muchas filas**. Ya casi.

#### Imagen
- Un mástil vertical de luz celeste en medio de la pared oscura; Gheco lo saluda con mucha seriedad.
- Nova baja por una escalera de vidrio dando la vuelta entera a la torre en cada piso.

### Micro-misión R05-N08-P5 · La bandera

```meta
lugar: La pared de las ventanitas
personajes: Nova del Despertar, Gheco
criatura: troll
carta: push rdi … pop rdi | guarda dónde empezó la fila, para bajar derecho desde ahí
recompensa: xp 30, oro 30
```

#### Escena
—Fila, bajar, fila, bajar —canta Nova, moviendo la mano. Gheco espera abajo con el palo listo.

#### Gheco sugiere
Una caja es **una fila repetida**. `rep stosd` pinta la fila, pero deja `RDI` al final. Por eso se guarda antes con `push` y se recupera con `pop`: así volvemos al principio de la fila.

Falta el paso a la que sigue:
1. bajar `RDI` una fila entera;
2. restar 1 a las que faltan (`R11D`);
3. si quedan, repetir. El `jnz` ya está, y mira el resultado del `dec`.

#### Desafío
Completá `caja` para que pinte todas las filas.

#### Pasos
1. Ejecutá: pinta siempre la misma fila y no termina nunca. Detenelo.
2. Borrá `; aca faltan tres lineas`.
3. Escribí `mov     ecx, [pps]`.
4. Abajo, `lea     rdi, [rdi + rcx*4]`: el mismo lugar, una fila más abajo.
5. Abajo, `dec     r11d`.

#### Código inicial
```asm
include 'efi.inc'
include 'pantalla.inc'

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla

        mov     r8d, 540                ; x
        mov     r9d, 300                ; y
        mov     r10d, 200               ; ancho
        mov     r11d, 120               ; alto
        mov     eax, 0FF5A8Ah           ; rosa
        call    caja

        mov     r8d, 560
        mov     r9d, 320
        mov     r10d, 160
        mov     r11d, 80
        mov     eax, 0FFB347h           ; naranja
        call    caja
fin:
        jmp     fin

; caja: R8D = x, R9D = y, R10D = ancho, R11D = alto, EAX = color
caja:
        mov     edx, r9d
        imul    edx, [pps]
        add     edx, r8d
        mov     rdi, [fb]
        lea     rdi, [rdi + rdx*4]      ; el primer punto de la caja
.fila:
        push    rdi                     ; donde empieza esta fila
        mov     ecx, r10d
        rep     stosd
        pop     rdi
        ; aca faltan tres lineas
        jnz     .fila
        ret

section '.reloc' fixups data readable discardable
```

#### Archivos
efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

pantalla.inc
```asm
; pantalla.inc - la pantalla de puntos. Va despues de efi.inc y se llama despues de abrir.
section '.gop' data readable writeable
gop      dq 0
fb       dq 0                           ; la direccion del primer punto
pps      dd 0                           ; cuantos puntos mide una fila en la memoria
gop_guid dd 09042A9DEh                  ; el nombre del GOP: 16 bytes que nadie mas usa
         dw 023DCh, 04A38h
         db 096h, 0FBh, 07Ah, 0DEh, 0D0h, 080h, 051h, 06Ah

section '.pinta' code executable readable

; abrir_pantalla: llena [fb] y [pps]
abrir_pantalla:
        sub     rsp, 40
        lea     rcx, [gop_guid]
        xor     edx, edx
        lea     r8, [gop]
        call    qword [r13 + LocateProtocol]
        mov     rax, [gop]
        mov     rax, [rax + 24]         ; Mode
        mov     rcx, [rax + 24]         ; FrameBufferBase
        mov     [fb], rcx
        mov     rcx, [rax + 8]          ; Info
        mov     ecx, [rcx + 32]         ; PixelsPerScanLine
        mov     [pps], ecx
        add     rsp, 40
        ret
```

#### Estado esperado
```
punto 540 419 = FF5A8Ah
punto 640 360 = FFB347h
punto 740 360 = 000000h
```

#### Solución
```asm
include 'efi.inc'
include 'pantalla.inc'

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla

        mov     r8d, 540                ; x
        mov     r9d, 300                ; y
        mov     r10d, 200               ; ancho
        mov     r11d, 120               ; alto
        mov     eax, 0FF5A8Ah           ; rosa
        call    caja

        mov     r8d, 560
        mov     r9d, 320
        mov     r10d, 160
        mov     r11d, 80
        mov     eax, 0FFB347h           ; naranja
        call    caja
fin:
        jmp     fin

; caja: R8D = x, R9D = y, R10D = ancho, R11D = alto, EAX = color
caja:
        mov     edx, r9d
        imul    edx, [pps]
        add     edx, r8d
        mov     rdi, [fb]
        lea     rdi, [rdi + rdx*4]      ; el primer punto de la caja
.fila:
        push    rdi                     ; donde empieza esta fila
        mov     ecx, r10d
        rep     stosd
        pop     rdi
        mov     ecx, [pps]
        lea     rdi, [rdi + rcx*4]      ; el mismo lugar, una fila mas abajo
        dec     r11d                    ; una menos
        jnz     .fila
        ret

section '.reloc' fixups data readable discardable
```

#### Al superarla
Una bandera rosa con el centro naranja. Gheco la iza, se pone la mano en el pecho y espera un himno. **Nadie le sabe la letra**, así que tararea él.

#### Imagen
- Gheco sostiene un mástil de luz con una bandera rosa y naranja hecha de cuadraditos brillantes, muy solemne.
- Nova pinta con la palma de la mano franjas de luz, una debajo de la otra.

### Micro-misión R05-N08-P6 · El cielo cambia de a poco

```meta
lugar: La pared de las ventanitas
personajes: Nova del Despertar, el núcleo de Sinapsis
criatura: ogre
carta: shl edx, 8 | corre el número 8 lugares: del casillero del azul al del verde
recompensa: xp 30, oro 30
```

#### Escena
—Un cielo de un solo color no es un cielo —dice Nova. —*Entonces que el color dependa de **dónde está*** —contesta el núcleo.

#### Gheco sugiere
Un color que cambia de a poco se llama **degradé**. Alcanza con que una de sus tres partes dependa de la fila.

La fila va de 0 a 799, y cada parte del color, de 0 a 255. Corriendo 2 lugares a la derecha (`shr`), se divide por 4: queda de 0 a 199.

En `0RRGGBBh` el verde está en el medio, 8 bits más arriba que el azul. Se lo lleva ahí corriendo **8 lugares a la izquierda** (`shl`).

El `or` junta las partes, porque ninguna pisa a la otra.

#### Desafío
Que el verde crezca con la fila.

#### Pasos
1. Borrá `xor     edx, edx` (la que dice *aca falta el color*).
2. Escribí `mov     edx, r8d`: la fila.
3. Abajo, `shr     edx, 2`: dividir por 4.
4. Abajo, `shl     edx, 8`: al lugar del verde.

#### Código inicial
```asm
include 'efi.inc'
include 'pantalla.inc'

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla

        mov     rdi, [fb]
        xor     r8d, r8d                ; R8D = la fila, de 0 a 799
.fila:
        xor     edx, edx                ; aca falta el color de esta fila
        mov     eax, 200030h            ; rojo y azul fijos
        or      eax, edx                ; y le sumo el verde

        push    rdi
        mov     ecx, 1280
        rep     stosd
        pop     rdi
        mov     ecx, [pps]
        lea     rdi, [rdi + rcx*4]
        inc     r8d
        cmp     r8d, 800
        jb      .fila
fin:
        jmp     fin

section '.reloc' fixups data readable discardable
```

#### Archivos
efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

pantalla.inc
```asm
; pantalla.inc - la pantalla de puntos. Va despues de efi.inc y se llama despues de abrir.
section '.gop' data readable writeable
gop      dq 0
fb       dq 0                           ; la direccion del primer punto
pps      dd 0                           ; cuantos puntos mide una fila en la memoria
gop_guid dd 09042A9DEh                  ; el nombre del GOP: 16 bytes que nadie mas usa
         dw 023DCh, 04A38h
         db 096h, 0FBh, 07Ah, 0DEh, 0D0h, 080h, 051h, 06Ah

section '.pinta' code executable readable

; abrir_pantalla: llena [fb] y [pps]
abrir_pantalla:
        sub     rsp, 40
        lea     rcx, [gop_guid]
        xor     edx, edx
        lea     r8, [gop]
        call    qword [r13 + LocateProtocol]
        mov     rax, [gop]
        mov     rax, [rax + 24]         ; Mode
        mov     rcx, [rax + 24]         ; FrameBufferBase
        mov     [fb], rcx
        mov     rcx, [rax + 8]          ; Info
        mov     ecx, [rcx + 32]         ; PixelsPerScanLine
        mov     [pps], ecx
        add     rsp, 40
        ret
```

#### Estado esperado
```
punto 100 0 = 200030h
punto 100 799 = 20C730h
```

#### Solución
```asm
include 'efi.inc'
include 'pantalla.inc'

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla

        mov     rdi, [fb]
        xor     r8d, r8d                ; R8D = la fila, de 0 a 799
.fila:
        mov     edx, r8d
        shr     edx, 2                  ; de 0 a 199
        shl     edx, 8                  ; al lugar del verde
        mov     eax, 200030h            ; rojo y azul fijos
        or      eax, edx                ; y le sumo el verde

        push    rdi
        mov     ecx, 1280
        rep     stosd
        pop     rdi
        mov     ecx, [pps]
        lea     rdi, [rdi + rcx*4]
        inc     r8d
        cmp     r8d, 800
        jb      .fila
fin:
        jmp     fin

section '.reloc' fixups data readable discardable
```

#### Al superarla
El millón de ventanitas está prendido. La sala entera se pone de un violeta que se va aclarando hacia abajo.

—Son **1.024.000** puntos —dice Gheco—. Los conté.

—No los contaste.

—1280 por 800.

—*…Los contó* —admite el núcleo.

#### Imagen
- La pared entera encendida en un degradé de violeta oscuro a verde agua, con Nova y Gheco recortados en contraluz.
- Gheco muy orgulloso junto a una cuenta dibujada con luz.

### Micro-misión R05-N08-P7 · La primera gema

```meta
lugar: La pared de las ventanitas
personajes: Nova del Despertar, Gheco
criatura: ogre
carta: |x − cx| + |y − cy| ≤ radio | los puntos que cumplen esto forman un rombo
recompensa: xp 35, oro 35
```

#### Escena
Nova junta las manos y las abre despacio. Entre las dos palmas quiere que haya algo **con forma**. No una caja: una gema.

#### Gheco sugiere
No todo es rectángulos. Otra manera de dibujar: recorrer los puntos de una zona y preguntarle a cada uno «¿vos estás adentro?».

Para un **rombo**, la pregunta es fácil: cuánto te alejás del centro de costado, **más** cuánto te alejás para arriba o para abajo. Si la suma no pasa del radio, estás adentro.

Las dos distancias ya están calculadas y sin signo: la primera en `EDX` y la segunda en `EAX`. `ja` salta si dio más (*jump if above*).

Miramos solo los 300 × 300 puntos del medio: son 90.000 preguntas, y alcanza.

#### Desafío
Pintá solo los puntos cuya distancia, sumadas las dos, no pase de `RADIO`.

#### Pasos
1. Ejecutá: aparece una raya acostada, no un rombo.
2. Cambiá `cmp     eax, 0` por `add     eax, edx`: las dos distancias juntas.
3. Abajo, escribí `cmp     eax, RADIO`.
4. Ejecutá. Probá con otro `RADIO`.

#### Código inicial
```asm
include 'efi.inc'
include 'pantalla.inc'

CENTRO_X = 640                          ; el centro
CENTRO_Y = 400
RADIO = 100

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla

        mov     r9d, 250                ; y: solo la zona del medio
.fila:
        mov     edi, r9d
        imul    edi, [pps]
        mov     rax, [fb]
        lea     rdi, [rax + rdi*4]      ; el principio de la fila
        mov     r8d, 490                ; x
.punto:
        mov     eax, r8d                ; cuanto se aleja del centro, de costado
        sub     eax, CENTRO_X
        call    sin_signo
        mov     edx, eax
        mov     eax, r9d                ; y cuanto, para arriba o para abajo
        sub     eax, CENTRO_Y
        call    sin_signo
        cmp     eax, 0                  ; aca falta la cuenta
        ja      .afuera
        mov     dword [rdi + r8*4], 0FFB347h
.afuera:
        inc     r8d
        cmp     r8d, 790
        jb      .punto
        inc     r9d
        cmp     r9d, 550
        jb      .fila
fin:
        jmp     fin

sin_signo:                              ; EAX = EAX sin el signo
        test    eax, eax
        jns     @f
        neg     eax
@@:     ret

section '.reloc' fixups data readable discardable
```

#### Archivos
efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

pantalla.inc
```asm
; pantalla.inc - la pantalla de puntos. Va despues de efi.inc y se llama despues de abrir.
section '.gop' data readable writeable
gop      dq 0
fb       dq 0                           ; la direccion del primer punto
pps      dd 0                           ; cuantos puntos mide una fila en la memoria
gop_guid dd 09042A9DEh                  ; el nombre del GOP: 16 bytes que nadie mas usa
         dw 023DCh, 04A38h
         db 096h, 0FBh, 07Ah, 0DEh, 0D0h, 080h, 051h, 06Ah

section '.pinta' code executable readable

; abrir_pantalla: llena [fb] y [pps]
abrir_pantalla:
        sub     rsp, 40
        lea     rcx, [gop_guid]
        xor     edx, edx
        lea     r8, [gop]
        call    qword [r13 + LocateProtocol]
        mov     rax, [gop]
        mov     rax, [rax + 24]         ; Mode
        mov     rcx, [rax + 24]         ; FrameBufferBase
        mov     [fb], rcx
        mov     rcx, [rax + 8]          ; Info
        mov     ecx, [rcx + 32]         ; PixelsPerScanLine
        mov     [pps], ecx
        add     rsp, 40
        ret
```

#### Estado esperado
```
punto 640 301 = FFB347h
punto 739 400 = FFB347h
punto 700 460 = 000000h
```

#### Solución
```asm
include 'efi.inc'
include 'pantalla.inc'

CENTRO_X = 640                          ; el centro
CENTRO_Y = 400
RADIO = 100

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla

        mov     r9d, 250                ; y: solo la zona del medio
.fila:
        mov     edi, r9d
        imul    edi, [pps]
        mov     rax, [fb]
        lea     rdi, [rax + rdi*4]      ; el principio de la fila
        mov     r8d, 490                ; x
.punto:
        mov     eax, r8d                ; cuanto se aleja del centro, de costado
        sub     eax, CENTRO_X
        call    sin_signo
        mov     edx, eax
        mov     eax, r9d                ; y cuanto, para arriba o para abajo
        sub     eax, CENTRO_Y
        call    sin_signo
        add     eax, edx                ; las dos distancias juntas
        cmp     eax, RADIO              ; adentro del rombo?
        ja      .afuera
        mov     dword [rdi + r8*4], 0FFB347h
.afuera:
        inc     r8d
        cmp     r8d, 790
        jb      .punto
        inc     r9d
        cmp     r9d, 550
        jb      .fila
fin:
        jmp     fin

sin_signo:                              ; EAX = EAX sin el signo
        test    eax, eax
        jns     @f
        neg     eax
@@:     ret

section '.reloc' fixups data readable discardable
```

#### Al superarla
Una gema naranja, enorme, flota en el medio de la oscuridad.

Y entonces, **abajo del vidrio**, un párpado del tamaño de una puerta se mueve. No se abre. Tiembla, como cuando uno sueña.

—*La vio* —dice el núcleo, muy bajito—. *Con los ojos cerrados, pero la vio.*

#### Imagen
- Una gema romboidal naranja de luz flota entre las palmas abiertas de Nova del Despertar.
- Bajo el piso de vidrio, el párpado cerrado y escamado de un dragón gigante, con un reflejo naranja encima.

## R05-N09 · Teclado y tiempo sin sistema

```meta
tipo: tema
criatura: ogre
padre: R05-N08
precio: 0
temas: maq.uefi
usa: maq.convenciones, juegos.bucle, juegos.entrada
```

### Crónica

La sala es redonda y está casi a oscuras. El piso de vidrio queda justo arriba de lo que duerme.

—Hace *pum* —dice Gheco.

—¿Qué cosa?

—El piso.

Los tres escuchan. Pasa un rato larguísimo. *Pum.*

—*Está vivo* —dice el núcleo de bronce—. *Y está soñando. Si quieren que despierte, hay que aprender a **esperarlo**.*

### Objetivos

Usar el teclado y el tiempo que da el firmware: preguntar por una tecla, esperar un rato, dormir hasta que pase algo, distinguir letras de flechas, poner un reloj que se repite y atender varias cosas en un bucle de eventos.

### Antes de empezar

- La tabla del sistema, con los nombres de `efi.inc`.
- `caja`, para pintar.
- El quinto dato de una función va en la pila, arriba de la sombra.

### Explicación

#### Preguntar no es esperar

| Servicio | Dónde | Qué hace |
|---|---|---|
| `ReadKeyStroke` | ConIn | da la tecla **si hay**; si no, contesta un error |
| `Stall` | BootServices | espera tantos microsegundos |
| `WaitForEvent` | BootServices | duerme hasta que pase algo de una lista |

Preguntar sin parar en un bucle funciona, pero la CPU trabaja al cien por ciento para nada. Se llama *espera activa*. **Dormir hasta que pase algo** es lo que hace un programa bien educado: el ventilador, agradecido.

#### Una tecla son dos números
`ReadKeyStroke` deja 4 bytes:

| Bytes | Nombre | Para qué |
|---|---|---|
| 0 y 1 | **ScanCode** | las especiales: 1 arriba, 2 abajo, 3 derecha, 4 izquierda, 17h Esc |
| 2 y 3 | **UnicodeChar** | la letra, en UTF-16. Enter es 13 |

En cada tecla, uno de los dos es 0.

#### Eventos
Un **evento** es algo que puede pasar. Hay uno ya hecho, «hay una tecla», guardado en ConIn. Los de reloj se crean con `CreateEvent` y se ponen en hora con `SetTimer`, que cuenta de a **100 nanosegundos**:

| Tiempo | `Stall` (µs) | `SetTimer` (100 ns) |
|---|---|---|
| 1 segundo | 1.000.000 | 10.000.000 |
| 0,1 segundos | 100.000 | 1.000.000 |

#### El bucle de eventos
```
repetir:
    dormir hasta que pase algo
    ¿qué pasó?
        una tecla  → moverse
        el reloj   → mover lo demás
```
Es el mismo de las ventanas de Windows y el de SDL. Allá te lo daba el sistema; **acá lo armás vos**.

### Código de ejemplo

main.asm
```asm
include 'efi.inc'

inicio:
        sub     rsp, 40
        call    abrir
        mov     r14d, 3
.otro:
        lea     eax, [r14 + '0']        ; el numero, hecho letra
        mov     [cifra], ax
        lea     rdx, [cifra]
        call    escribir
        mov     ecx, 1000000            ; un segundo
        call    qword [r13 + Stall]
        dec     r14d
        jnz     .otro
        lea     rdx, [texto]
        call    escribir
fin:
        jmp     fin

section '.data' data readable writeable
cifra   du '0 ', 0
texto   du 13, 10, 'Buen dia.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

### Salida esperada

```
3 2 1
Buen dia.
```

### ¿Para qué sirve?

El menú del firmware que dice «apretá F2 para entrar» espera **con estos mismos servicios**: pone un reloj, escucha el teclado, y hace lo que pase primero.

### Errores habituales

**Ogro: leer sin esperar.** `ReadKeyStroke` contesta en el acto. Si preguntás una sola vez, casi nunca hay nada.

**Goblin: buscar la flecha en la letra.** Está en el ScanCode, los primeros 2 bytes.

**Ogro: confundir las unidades.** `SetTimer` con 1.000.000 es una décima de segundo, no un segundo.

**Orco: `lea` en lugar de `mov` con el evento.** `SetTimer` quiere **el evento** (`mov rcx, [latido]`). `WaitForEvent` quiere **la dirección de la lista** (`lea rdx, [latido]`).

**Troll: el quinto dato fuera de lugar.** Va en `[rsp + 32]`, después de la sombra.

### Prueba del sello

- ¿Qué contesta `ReadKeyStroke` si no hay tecla?
- ¿Cuál es la diferencia entre `Stall` y `WaitForEvent`?
- ¿Dónde viene una flecha, y dónde una letra?
- ¿En qué unidad cuenta `SetTimer`?
- ¿Qué anota `WaitForEvent` en su tercer dato?

### Referencias

- [Los protocolos de consola](https://uefi.org/specs/UEFI/2.10/12_Protocols_Console_Support.html) · `ReadKeyStroke` y las teclas especiales · la especificación oficial, en inglés
- [Los servicios que siguen andando](https://uefi.org/specs/UEFI/2.10/08_Services_Runtime_Services.html) · la hora y apagar la máquina · la especificación oficial, en inglés

### Micro-misión R05-N09-P1 · ¿Hay alguien?

```meta
lugar: La sala del latido
personajes: Nova del Despertar, Gheco
criatura: goblin
carta: ReadKeyStroke(ConIn, dónde) | pregunta por una tecla y no espera: si no hay, contesta con un error
recompensa: xp 25, oro 25
```

#### Escena
Gheco apoya la oreja en el piso de vidrio. —¿Hola? —dice bajito—. ¿Hay alguien despierto? —Silencio. —Bueno. **Silencio también es una respuesta.**

#### Gheco sugiere
**ConIn** (*console input*, entrada de la consola) es el teclado. Está en el lugar 48 de la tabla del sistema, que `abrir` dejó en `RBX`.

Su función `ReadKeyStroke` (*leer una tecla apretada*) **no espera**. Mira si hay una tecla y contesta en el acto:
- `RAX` = 0: había, y quedó guardada donde dijiste;
- un error: no había ninguna. Se llama *not ready*, «todavía no».

`tecla` son 4 bytes: 2 para las teclas especiales y 2 para las letras.

#### Desafío
Preguntale al teclado si hay una tecla.

#### Pasos
1. Ejecutá: dice que sí, pero nadie tocó nada.
2. Borrá `xor     eax, eax` (la que dice *aca falta la llamada*).
3. En su lugar escribí `call    qword [rcx + ReadKeyStroke]`.
4. Ejecutá.

#### Código inicial
```asm
include 'efi.inc'

inicio:
        sub     rsp, 40
        call    abrir
        lea     rdx, [texto1]
        call    escribir

        mov     rcx, [rbx + ConIn]      ; el teclado
        lea     rdx, [tecla]            ; donde dejar la tecla
        xor     eax, eax                ; aca falta la llamada

        test    rax, rax
        jnz     .nadie
        lea     rdx, [texto2]
        call    escribir
        jmp     fin
.nadie:
        lea     rdx, [texto3]
        call    escribir
fin:
        jmp     fin

section '.data' data readable writeable
tecla   dd 0
texto1  du 'Hay alguien? ', 0
texto2  du 'Si!', 13, 10, 0
texto3  du 'Nadie toco nada.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Archivos
efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

#### Salida esperada
```
Hay alguien? Nadie toco nada.
```

#### Solución
```asm
include 'efi.inc'

inicio:
        sub     rsp, 40
        call    abrir
        lea     rdx, [texto1]
        call    escribir

        mov     rcx, [rbx + ConIn]      ; el teclado
        lea     rdx, [tecla]            ; donde dejar la tecla
        call    qword [rcx + ReadKeyStroke]

        test    rax, rax
        jnz     .nadie
        lea     rdx, [texto2]
        call    escribir
        jmp     fin
.nadie:
        lea     rdx, [texto3]
        call    escribir
fin:
        jmp     fin

section '.data' data readable writeable
tecla   dd 0
texto1  du 'Hay alguien? ', 0
texto2  du 'Si!', 13, 10, 0
texto3  du 'Nadie toco nada.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Al superarla
Nadie.

—Es que preguntaste **un instante** —dice Nova—. Lo que duerme ahí abajo tarda más que un instante en contestar.

#### Imagen
- Gheco acostado con la oreja pegada al piso de vidrio, en una sala circular en penumbra.
- Un teclado de vidrio enorme, vacío, con una pregunta de luz flotando encima.

### Micro-misión R05-N09-P2 · Tres segundos de paciencia

```meta
lugar: La sala del latido
personajes: Nova del Despertar, Gheco
criatura: ogre
carta: Stall(microsegundos) | la PC espera sin hacer nada: 1.000.000 es un segundo
recompensa: xp 25, oro 25
```

#### Escena
—Preguntá y **esperá** —dice Nova. Gheco aguanta la respiración para contar. A los dos segundos está violeta.

#### Gheco sugiere
`Stall` (*demorar*) es un servicio de arranque: está en `R13`. Pide un solo dato en `RCX`, cuánto esperar, en **microsegundos**. Un segundo son 1.000.000.

Mientras tanto, las teclas que se toquen no se pierden: el firmware las guarda, y `ReadKeyStroke` las encuentra después.

La *Entrada* de este ejercicio toca una tecla al segundo.

#### Desafío
Esperá tres segundos antes de preguntar.

#### Pasos
1. Cambiá `mov     ecx, 0` por `mov     ecx, 3000000`.
2. Borrá `; aca falta la llamada`.
3. Escribí `call    qword [r13 + Stall]`.
4. Ejecutá, y tocá una tecla en la pantalla antes de que pasen los tres segundos.

#### Código inicial
```asm
include 'efi.inc'

inicio:
        sub     rsp, 40
        call    abrir
        lea     rdx, [texto1]
        call    escribir

        mov     ecx, 0                  ; cuanto esperar, en microsegundos
        ; aca falta la llamada

        mov     rcx, [rbx + ConIn]
        lea     rdx, [tecla]
        call    qword [rcx + ReadKeyStroke]
        test    rax, rax
        jnz     .nadie
        lea     rdx, [texto2]
        call    escribir
        jmp     fin
.nadie:
        lea     rdx, [texto3]
        call    escribir
fin:
        jmp     fin

section '.data' data readable writeable
tecla   dd 0
texto1  du 'Tenes tres segundos... ', 0
texto2  du 'Te escuche!', 13, 10, 0
texto3  du 'Nadie toco nada.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Archivos
efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

#### Entrada
```
esperar 1000
tecla a
```

#### Salida esperada
```
Tenes tres segundos... Te escuche!
```

#### Solución
```asm
include 'efi.inc'

inicio:
        sub     rsp, 40
        call    abrir
        lea     rdx, [texto1]
        call    escribir

        mov     ecx, 3000000            ; cuanto esperar, en microsegundos
        call    qword [r13 + Stall]

        mov     rcx, [rbx + ConIn]
        lea     rdx, [tecla]
        call    qword [rcx + ReadKeyStroke]
        test    rax, rax
        jnz     .nadie
        lea     rdx, [texto2]
        call    escribir
        jmp     fin
.nadie:
        lea     rdx, [texto3]
        call    escribir
fin:
        jmp     fin

section '.data' data readable writeable
tecla   dd 0
texto1  du 'Tenes tres segundos... ', 0
texto2  du 'Te escuche!', 13, 10, 0
texto3  du 'Nadie toco nada.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Al superarla
—¡Te escuché! —grita Gheco, y respira.

Del otro lado del vidrio algo hizo *pum*. Uno solo. Grave.

—*Eso* —dice el núcleo— *no fue una tecla.*

#### Imagen
- Gheco violeta de aguantar la respiración, con los cachetes inflados, mientras Nova cuenta tres con los dedos.
- Un reloj de arena de luz sobre un piso de vidrio, bajo el cual se adivina algo que late.

### Micro-misión R05-N09-P3 · Dormir hasta la tecla

```meta
lugar: La sala del latido
personajes: Nova del Despertar, la Portera
criatura: ogre
carta: WaitForEvent(cuántos, lista, cuál) | duerme hasta que pase alguna de las cosas de la lista
recompensa: xp 30, oro 30
```

#### Escena
—¿Y si no sé cuánto va a tardar? —pregunta Nova. —Entonces no cuentes —dice la Portera—. Decime **qué esperás**, y yo te aviso.

#### Gheco sugiere
Para el firmware, un **evento** es algo que puede pasar: una tecla, que se cumpla un tiempo. `WaitForEvent` (*esperar un evento*) duerme hasta que pase alguno de una lista. Pide:
- `RCX`: cuántos eventos hay en la lista;
- `RDX`: la dirección de la lista;
- `R8`: dónde anotar cuál pasó.

El evento «hay una tecla» ya existe: está guardado en ConIn, en el lugar `WaitForKey`. La lista es de uno solo, así que alcanza con **su dirección**: `lea rdx, [rax + WaitForKey]`.

Después se lee la tecla con `ReadKeyStroke`, como antes. La letra está en `tecla + 2`.

#### Desafío
Dormí hasta que haya una tecla, y recién ahí leela.

#### Pasos
1. Borrá `; aca faltan cinco lineas: esperar`.
2. Escribí `mov     ecx, 1`: un solo evento.
3. Abajo, `mov     rax, [rbx + ConIn]` y `lea     rdx, [rax + WaitForKey]`: la lista.
4. Abajo, `lea     r8, [cual]`.
5. Abajo, `call    qword [r13 + WaitForEvent]`.

#### Código inicial
```asm
include 'efi.inc'

inicio:
        sub     rsp, 40
        call    abrir
        lea     rdx, [texto1]
        call    escribir
otra:
        ; aca faltan cinco lineas: esperar

        mov     rcx, [rbx + ConIn]
        lea     rdx, [tecla]
        call    qword [rcx + ReadKeyStroke]
        test    rax, rax
        jnz     fin
        cmp     word [tecla + 2], 13    ; Enter?
        je      .listo
        lea     rdx, [tecla + 2]        ; la letra, y el 0 que le sigue
        call    escribir
        jmp     otra
.listo:
        lea     rdx, [texto2]
        call    escribir
fin:
        jmp     fin

section '.data' data readable writeable
tecla   dw 0, 0                         ; la tecla especial, la letra
        dw 0                            ; para que la letra termine como un texto
cual    dq 0
texto1  du 'Nombre: ', 0
texto2  du 13, 10, 'Anotado.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Archivos
efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

#### Entrada
```
esperar 2000
escribir nova
tecla Enter
```

#### Salida esperada
```
Nombre: nova
Anotado.
```

#### Solución
```asm
include 'efi.inc'

inicio:
        sub     rsp, 40
        call    abrir
        lea     rdx, [texto1]
        call    escribir
otra:
        mov     ecx, 1                  ; un solo evento
        mov     rax, [rbx + ConIn]
        lea     rdx, [rax + WaitForKey] ; la lista
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]

        mov     rcx, [rbx + ConIn]
        lea     rdx, [tecla]
        call    qword [rcx + ReadKeyStroke]
        test    rax, rax
        jnz     fin
        cmp     word [tecla + 2], 13    ; Enter?
        je      .listo
        lea     rdx, [tecla + 2]        ; la letra, y el 0 que le sigue
        call    escribir
        jmp     otra
.listo:
        lea     rdx, [texto2]
        call    escribir
fin:
        jmp     fin

section '.data' data readable writeable
tecla   dw 0, 0                         ; la tecla especial, la letra
        dw 0                            ; para que la letra termine como un texto
cual    dq 0
texto1  du 'Nombre: ', 0
texto2  du 13, 10, 'Anotado.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Al superarla
Nova escribe su nombre, letra por letra, sin apuro.

*Pum*, hace el piso. Un rato después: *pum*. **Es un corazón.** Y late más lento que el de cualquiera.

#### Imagen
- La Portera anota un nombre en un cuaderno de vidrio mientras Nova escribe con luz, letra por letra.
- Bajo el piso transparente, un resplandor naranja que se agranda y se achica: un corazón enorme.

### Micro-misión R05-N09-P4 · Las flechas no son letras

```meta
lugar: La sala del latido
personajes: Nova del Despertar, Gheco
criatura: goblin
carta: ScanCode | el número de una tecla especial: 1 arriba, 2 abajo, 3 derecha, 4 izquierda
recompensa: xp 30, oro 30
```

#### Escena
Gheco camina de costado sobre el vidrio, y abajo la luz naranja **lo sigue con la vista cerrada**. Para un lado va. Para el otro, no.

#### Gheco sugiere
Las flechas no tienen letra. Por eso la tecla viene en dos partes:
- los primeros 2 bytes son el **ScanCode**, el número de las teclas especiales;
- los otros 2, la letra. En una flecha, 0.

En UEFI, arriba es 1, abajo 2, derecha 3 e izquierda 4. **No son los números de la BIOS**: es otra tabla.

`movzx` lee 2 bytes y completa con ceros el resto del registro.

`pintar.inc`, en *Archivos*, trae la `caja` que armaste en el nodo anterior.

#### Desafío
Hacé que la flecha izquierda también mueva la luz.

#### Pasos
1. Ejecutá, tocá la pantalla y probá las dos flechas.
2. Borrá `; aca falta la izquierda`.
3. Escribí `cmp     eax, 4`.
4. Abajo, `je      .izquierda`.

#### Código inicial
```asm
include 'efi.inc'
include 'pantalla.inc'
include 'pintar.inc'

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla
        call    dibujar
otra:
        mov     ecx, 1
        mov     rax, [rbx + ConIn]
        lea     rdx, [rax + WaitForKey]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        mov     rcx, [rbx + ConIn]
        lea     rdx, [tecla]
        call    qword [rcx + ReadKeyStroke]

        movzx   eax, word [tecla]       ; 1 arriba, 2 abajo, 3 derecha, 4 izquierda
        cmp     eax, 3
        je      .derecha
        ; aca falta la izquierda
        jmp     otra
.derecha:
        add     dword [x], 40
        jmp     .listo
.izquierda:
        sub     dword [x], 40
.listo:
        call    dibujar
        jmp     otra

dibujar:
        mov     r8d, [x]
        mov     r9d, 380
        mov     r10d, 40
        mov     r11d, 40
        mov     eax, 0FFB347h
        jmp     caja                    ; caja hace el ret por nosotros

section '.data' data readable writeable
tecla   dw 0, 0
cual    dq 0
x       dd 620

section '.reloc' fixups data readable discardable
```

#### Archivos
efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

pantalla.inc
```asm
; pantalla.inc - la pantalla de puntos. Va despues de efi.inc y se llama despues de abrir.
section '.gop' data readable writeable
gop      dq 0
fb       dq 0                           ; la direccion del primer punto
pps      dd 0                           ; cuantos puntos mide una fila en la memoria
gop_guid dd 09042A9DEh                  ; el nombre del GOP: 16 bytes que nadie mas usa
         dw 023DCh, 04A38h
         db 096h, 0FBh, 07Ah, 0DEh, 0D0h, 080h, 051h, 06Ah

section '.pinta' code executable readable

; abrir_pantalla: llena [fb] y [pps]
abrir_pantalla:
        sub     rsp, 40
        lea     rcx, [gop_guid]
        xor     edx, edx
        lea     r8, [gop]
        call    qword [r13 + LocateProtocol]
        mov     rax, [gop]
        mov     rax, [rax + 24]         ; Mode
        mov     rcx, [rax + 24]         ; FrameBufferBase
        mov     [fb], rcx
        mov     rcx, [rax + 8]          ; Info
        mov     ecx, [rcx + 32]         ; PixelsPerScanLine
        mov     [pps], ecx
        add     rsp, 40
        ret
```

pintar.inc
```asm
; pintar.inc - una caja de color. Va despues de pantalla.inc.
; R8D = x, R9D = y, R10D = ancho, R11D = alto, EAX = color
caja:
        push    rdi
        mov     edx, r9d                ; el primer punto: y * pps + x
        imul    edx, [pps]
        add     edx, r8d
        mov     rdi, [fb]
        lea     rdi, [rdi + rdx*4]
        mov     edx, r11d               ; cuantas filas faltan
.fila:
        push    rdi
        mov     ecx, r10d
        rep     stosd                   ; una fila entera
        pop     rdi
        mov     ecx, [pps]
        lea     rdi, [rdi + rcx*4]      ; el mismo lugar, una fila mas abajo
        dec     edx
        jnz     .fila
        pop     rdi
        ret
```

#### Entrada
```
tecla derecha
tecla izquierda
tecla izquierda
tecla izquierda
```

#### Estado esperado
```
punto 670 400 = FFB347h
punto 550 400 = FFB347h
punto 530 400 = 000000h
```

#### Solución
```asm
include 'efi.inc'
include 'pantalla.inc'
include 'pintar.inc'

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla
        call    dibujar
otra:
        mov     ecx, 1
        mov     rax, [rbx + ConIn]
        lea     rdx, [rax + WaitForKey]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        mov     rcx, [rbx + ConIn]
        lea     rdx, [tecla]
        call    qword [rcx + ReadKeyStroke]

        movzx   eax, word [tecla]       ; 1 arriba, 2 abajo, 3 derecha, 4 izquierda
        cmp     eax, 3
        je      .derecha
        cmp     eax, 4
        je      .izquierda
        jmp     otra
.derecha:
        add     dword [x], 40
        jmp     .listo
.izquierda:
        sub     dword [x], 40
.listo:
        call    dibujar
        jmp     otra

dibujar:
        mov     r8d, [x]
        mov     r9d, 380
        mov     r10d, 40
        mov     r11d, 40
        mov     eax, 0FFB347h
        jmp     caja                    ; caja hace el ret por nosotros

section '.data' data readable writeable
tecla   dw 0, 0
cual    dq 0
x       dd 620

section '.reloc' fixups data readable discardable
```

#### Al superarla
Un paso a la derecha, tres a la izquierda. La luz lo acompaña y **deja un camino** encendido.

—¿No tendría que borrarse? —pregunta Gheco.

—En un juego, sí. Acá abajo, dejalo. Que sepa por dónde anduvimos.

#### Imagen
- Gheco camina de costado sobre el vidrio y una luz naranja enorme lo sigue desde abajo.
- Un camino de cuadrados naranjas encendidos sobre un piso oscuro.

### Micro-misión R05-N09-P5 · El latido

```meta
lugar: La sala del latido
personajes: Nova del Despertar, el núcleo de Sinapsis
criatura: ogre
carta: SetTimer(evento, 1, cada cuánto) | pone el evento en hora; el tiempo va de a 100 nanosegundos
recompensa: xp 30, oro 30
```

#### Escena
—*Late cada un segundo* —dice el núcleo, que se quedó escuchando—. *Es un reloj. Y vos sabés atender relojes.*

#### Gheco sugiere
Los eventos de tiempo se fabrican. `CreateEvent` crea uno y deja su dirección en `latido`. Su quinto dato va en la pila, arriba de los 32 bytes de sombra: en `[rsp + 32]`.

Pero un reloj recién creado está parado. `SetTimer` lo pone en hora:
- `RCX`: el evento;
- `EDX`: **1** si se repite, 2 si suena una vez;
- `R8`: cada cuánto, contado **de a 100 nanosegundos**. Un segundo son 10.000.000.

(Un *nanosegundo* es la milésima parte de un microsegundo.) Sí: `Stall` cuenta en una unidad y `SetTimer`, en otra.

#### Desafío
Poné el reloj para que lata una vez por segundo.

#### Pasos
1. Ejecutá: nunca suena, porque el reloj está parado.
2. Borrá `; aca faltan cuatro lineas: ponerlo en hora`.
3. Escribí `mov     rcx, [latido]`: el evento, con corchetes.
4. Abajo, `mov     edx, 1` (se repite) y `mov     r8d, 10000000` (cada segundo).
5. Abajo, `call    qword [r13 + SetTimer]`.

#### Código inicial
```asm
include 'efi.inc'

inicio:
        sub     rsp, 40
        call    abrir

        mov     ecx, 80000000h          ; un evento de reloj
        xor     edx, edx
        xor     r8d, r8d
        xor     r9d, r9d
        lea     rax, [latido]
        mov     [rsp + 32], rax         ; el quinto dato va en la pila
        call    qword [r13 + CreateEvent]

        ; aca faltan cuatro lineas: ponerlo en hora

        mov     r14d, 5
.otro:
        mov     ecx, 1
        lea     rdx, [latido]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        lea     rdx, [pum]
        call    escribir
        dec     r14d
        jnz     .otro
        lea     rdx, [texto]
        call    escribir
fin:
        jmp     fin

section '.data' data readable writeable
align 8
latido  dq 0
cual    dq 0
pum     du 'pum ', 0
texto   du 13, 10, 'Late.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Archivos
efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

#### Salida esperada
```
pum pum pum pum pum
Late.
```

#### Solución
```asm
include 'efi.inc'

inicio:
        sub     rsp, 40
        call    abrir

        mov     ecx, 80000000h          ; un evento de reloj
        xor     edx, edx
        xor     r8d, r8d
        xor     r9d, r9d
        lea     rax, [latido]
        mov     [rsp + 32], rax         ; el quinto dato va en la pila
        call    qword [r13 + CreateEvent]

        mov     rcx, [latido]
        mov     edx, 1                  ; se repite
        mov     r8d, 10000000           ; cada segundo
        call    qword [r13 + SetTimer]

        mov     r14d, 5
.otro:
        mov     ecx, 1
        lea     rdx, [latido]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        lea     rdx, [pum]
        call    escribir
        dec     r14d
        jnz     .otro
        lea     rdx, [texto]
        call    escribir
fin:
        jmp     fin

section '.data' data readable writeable
align 8
latido  dq 0
cual    dq 0
pum     du 'pum ', 0
texto   du 13, 10, 'Late.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Al superarla
*Pum. Pum. Pum. Pum. Pum.*

Los dos laten **a la vez**: el reloj de Nova y lo que duerme abajo.

—*Ahora te escucha* —dice el núcleo.

#### Imagen
- Nova del Despertar con la mano en el pecho; su núcleo cálido y el resplandor bajo el piso brillan al mismo ritmo.
- Cinco ondas de luz naranja que se abren en círculos sobre el vidrio.

### Micro-misión R05-N09-P6 · Dos cosas a la vez

```meta
lugar: La sala del latido
personajes: Nova del Despertar, Gheco
criatura: ogre
carta: cmp qword [cual], 1 | WaitForEvent anota el lugar de la lista: 0 el primero, 1 el segundo
recompensa: xp 30, oro 30
```

#### Escena
—Yo escucho el corazón —propone Gheco— y vos, el teclado. —O escucho **los dos** —dice Nova—, y me fijo cuál sonó.

#### Gheco sugiere
La lista puede tener varios eventos. `WaitForEvent` vuelve con **el primero que pase**, y anota en `cual` su lugar en la lista, contando desde 0.

Acá el 0 es el latido y el 1, una tecla. Así trabaja todo programa interactivo: duerme, lo despiertan, mira **qué** lo despertó, lo atiende y vuelve a dormir. Se llama **bucle de eventos**.

#### Desafío
Escuchá los dos eventos y salí del bucle cuando sea una tecla.

#### Pasos
1. En `mov     ecx, 1`, cambiá el 1 por 2: ahora son dos eventos.
2. Borrá `; aca falta mirar cual fue`.
3. Escribí `cmp     qword [cual], 1`.
4. Abajo, `je      .tecla`.
5. Ejecutá, esperá unos latidos y tocá una tecla en la pantalla.

#### Código inicial
```asm
include 'efi.inc'

inicio:
        sub     rsp, 40
        call    abrir

        mov     ecx, 80000000h
        xor     edx, edx
        xor     r8d, r8d
        xor     r9d, r9d
        lea     rax, [eventos]
        mov     [rsp + 32], rax
        call    qword [r13 + CreateEvent]
        mov     rcx, [eventos]
        mov     edx, 1
        mov     r8d, 5000000            ; dos por segundo
        call    qword [r13 + SetTimer]

        mov     rax, [rbx + ConIn]
        mov     rax, [rax + WaitForKey]
        mov     [eventos + 8], rax      ; el segundo de la lista: una tecla
.otro:
        mov     ecx, 1                  ; cuantos eventos
        lea     rdx, [eventos]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        ; aca falta mirar cual fue
        lea     rdx, [pum]
        call    escribir
        jmp     .otro
.tecla:
        lea     rdx, [texto]
        call    escribir
fin:
        jmp     fin

section '.data' data readable writeable
align 8
eventos dq 0, 0
cual    dq 0
pum     du 'pum ', 0
texto   du 13, 10, 'Alguien toco el vidrio.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Archivos
efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

#### Entrada
```
esperar 2300
tecla x
```

#### Salida esperada
```
pum pum pum pum
Alguien toco el vidrio.
```

#### Solución
```asm
include 'efi.inc'

inicio:
        sub     rsp, 40
        call    abrir

        mov     ecx, 80000000h
        xor     edx, edx
        xor     r8d, r8d
        xor     r9d, r9d
        lea     rax, [eventos]
        mov     [rsp + 32], rax
        call    qword [r13 + CreateEvent]
        mov     rcx, [eventos]
        mov     edx, 1
        mov     r8d, 5000000            ; dos por segundo
        call    qword [r13 + SetTimer]

        mov     rax, [rbx + ConIn]
        mov     rax, [rax + WaitForKey]
        mov     [eventos + 8], rax      ; el segundo de la lista: una tecla
.otro:
        mov     ecx, 2                  ; cuantos eventos
        lea     rdx, [eventos]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        cmp     qword [cual], 1         ; una tecla?
        je      .tecla
        lea     rdx, [pum]
        call    escribir
        jmp     .otro
.tecla:
        lea     rdx, [texto]
        call    escribir
fin:
        jmp     fin

section '.data' data readable writeable
align 8
eventos dq 0, 0
cual    dq 0
pum     du 'pum ', 0
texto   du 13, 10, 'Alguien toco el vidrio.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Al superarla
*Pum, pum, pum…* y un toquecito en el vidrio.

Los latidos **se aceleran**. Apenas. Como cuando alguien está por despertarse y todavía no quiere.

#### Imagen
- Gheco golpea el vidrio con un nudillo, muy suave, y una onda de luz baja hacia la oscuridad.
- Nova con los ojos cerrados y las manos abiertas: en una late un corazón de luz, en la otra brilla una tecla.

### Micro-misión R05-N09-P7 · La luz que va y viene

```meta
lugar: La sala del latido
personajes: Nova del Despertar, Gheco
criatura: ogre
carta: neg dword [paso] | cambia el signo: lo que sumaba, ahora resta
recompensa: xp 35, oro 35
```

#### Escena
La luz naranja empieza a pasear bajo el piso, sola. Va hasta el borde… y sigue de largo. —¡Volvé! —le grita Gheco.

#### Gheco sugiere
Ahora todo junto: el reloj mueve la luz, y una tecla la frena.

Para mover algo en una pantalla hay que **borrarlo** (pintarlo del color del fondo), cambiarle el lugar y volver a pintarlo. Eso ya está.

Falta el rebote. La luz avanza lo que diga `paso`. Cuando llega al borde, se le cambia el signo con `neg` (*negate*): si avanzaba 40, ahora avanza −40, o sea, retrocede.

#### Desafío
Que la luz dé la vuelta al llegar al borde.

#### Pasos
1. Ejecutá: la luz se va por la derecha y no vuelve.
2. Borrá `; aca falta dar la vuelta`.
3. Escribí `neg     dword [paso]`.
4. Ejecutá. Va y viene… hasta que retrocede demasiado: el borde de la izquierda te queda de regalo.

#### Código inicial
```asm
include 'efi.inc'
include 'pantalla.inc'
include 'pintar.inc'

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla

        mov     ecx, 80000000h
        xor     edx, edx
        xor     r8d, r8d
        xor     r9d, r9d
        lea     rax, [eventos]
        mov     [rsp + 32], rax
        call    qword [r13 + CreateEvent]
        mov     rcx, [eventos]
        mov     edx, 1
        mov     r8d, 1000000            ; diez por segundo
        call    qword [r13 + SetTimer]
        mov     rax, [rbx + ConIn]
        mov     rax, [rax + WaitForKey]
        mov     [eventos + 8], rax

        mov     eax, 0FFB347h
        call    luz
.otro:
        mov     ecx, 2
        lea     rdx, [eventos]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        cmp     qword [cual], 1
        je      .fin
        xor     eax, eax                ; borrar: pintar de negro
        call    luz
        mov     eax, [paso]
        add     [x], eax
        cmp     dword [x], 640          ; el borde
        jb      .dentro
        ; aca falta dar la vuelta
.dentro:
        mov     eax, 0FFB347h
        call    luz
        jmp     .otro
.fin:
        lea     rdx, [texto]
        call    escribir
fin:
        jmp     fin

luz:                                    ; EAX = color
        mov     r8d, [x]
        mov     r9d, 380
        mov     r10d, 40
        mov     r11d, 40
        jmp     caja

section '.data' data readable writeable
align 8
eventos dq 0, 0
cual    dq 0
x       dd 560
paso    dd 40
texto   du 'Quieta.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Archivos
efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

pantalla.inc
```asm
; pantalla.inc - la pantalla de puntos. Va despues de efi.inc y se llama despues de abrir.
section '.gop' data readable writeable
gop      dq 0
fb       dq 0                           ; la direccion del primer punto
pps      dd 0                           ; cuantos puntos mide una fila en la memoria
gop_guid dd 09042A9DEh                  ; el nombre del GOP: 16 bytes que nadie mas usa
         dw 023DCh, 04A38h
         db 096h, 0FBh, 07Ah, 0DEh, 0D0h, 080h, 051h, 06Ah

section '.pinta' code executable readable

; abrir_pantalla: llena [fb] y [pps]
abrir_pantalla:
        sub     rsp, 40
        lea     rcx, [gop_guid]
        xor     edx, edx
        lea     r8, [gop]
        call    qword [r13 + LocateProtocol]
        mov     rax, [gop]
        mov     rax, [rax + 24]         ; Mode
        mov     rcx, [rax + 24]         ; FrameBufferBase
        mov     [fb], rcx
        mov     rcx, [rax + 8]          ; Info
        mov     ecx, [rcx + 32]         ; PixelsPerScanLine
        mov     [pps], ecx
        add     rsp, 40
        ret
```

pintar.inc
```asm
; pintar.inc - una caja de color. Va despues de pantalla.inc.
; R8D = x, R9D = y, R10D = ancho, R11D = alto, EAX = color
caja:
        push    rdi
        mov     edx, r9d                ; el primer punto: y * pps + x
        imul    edx, [pps]
        add     edx, r8d
        mov     rdi, [fb]
        lea     rdi, [rdi + rdx*4]
        mov     edx, r11d               ; cuantas filas faltan
.fila:
        push    rdi
        mov     ecx, r10d
        rep     stosd                   ; una fila entera
        pop     rdi
        mov     ecx, [pps]
        lea     rdi, [rdi + rcx*4]      ; el mismo lugar, una fila mas abajo
        dec     edx
        jnz     .fila
        pop     rdi
        ret
```

#### Entrada
```
esperar 550
tecla x
```

#### Salida esperada
```
Quieta.
```

#### Estado esperado
```
punto 500 400 = FFB347h
punto 660 400 = 000000h
punto 780 400 = 000000h
```

#### Solución
```asm
include 'efi.inc'
include 'pantalla.inc'
include 'pintar.inc'

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla

        mov     ecx, 80000000h
        xor     edx, edx
        xor     r8d, r8d
        xor     r9d, r9d
        lea     rax, [eventos]
        mov     [rsp + 32], rax
        call    qword [r13 + CreateEvent]
        mov     rcx, [eventos]
        mov     edx, 1
        mov     r8d, 1000000            ; diez por segundo
        call    qword [r13 + SetTimer]
        mov     rax, [rbx + ConIn]
        mov     rax, [rax + WaitForKey]
        mov     [eventos + 8], rax

        mov     eax, 0FFB347h
        call    luz
.otro:
        mov     ecx, 2
        lea     rdx, [eventos]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        cmp     qword [cual], 1
        je      .fin
        xor     eax, eax                ; borrar: pintar de negro
        call    luz
        mov     eax, [paso]
        add     [x], eax
        cmp     dword [x], 640          ; el borde
        jb      .dentro
        neg     dword [paso]
.dentro:
        mov     eax, 0FFB347h
        call    luz
        jmp     .otro
.fin:
        lea     rdx, [texto]
        call    escribir
fin:
        jmp     fin

luz:                                    ; EAX = color
        mov     r8d, [x]
        mov     r9d, 380
        mov     r10d, 40
        mov     r11d, 40
        jmp     caja

section '.data' data readable writeable
align 8
eventos dq 0, 0
cual    dq 0
x       dd 560
paso    dd 40
texto   du 'Quieta.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Al superarla
La luz va, viene, y se queda quieta cuando Nova toca el vidrio.

—Teclado, reloj, pantalla —cuenta Gheco—. ¡Eso es un **juego**!

—Casi. Primero hay alguien que tenemos que visitar —dice Nova. Al fondo de la sala hay una puertita de madera, igual a la de cualquier casa. Tiene un cartel: */init*.

#### Imagen
- Una luz naranja rebota de lado a lado bajo el piso de vidrio, con Gheco corriendo detrás.
- Una puertita de madera común, de casa de pueblo, al fondo de una sala futurista de vidrio.

## R05-N10 · Tu propio Linux: ser el primero

```meta
tipo: tema
criatura: skeleton
padre: R05-N09
precio: 0
temas: maq.primer-proceso
usa: maq.llamadas-sistema, maq.arranque, arch.texto
```

### Crónica

Detrás de una puertita de madera hay un pueblo. Tiene plaza, tiene faroles y tiene una biblioteca. Está recién hecho: todavía huele a pintura.

—¿Quién vive acá? —pregunta Gheco.

—*Nadie* —dice el núcleo de bronce—. *El núcleo de Linux construye el pueblo entero en un segundo. Las calles, las luces, las reglas. Después golpea una puerta y espera que salga alguien.*

—¿Qué puerta?

—*La que dice `/init`.*

Nova se da vuelta. La puertita por la que entraron tiene ese cartel, del lado de adentro.

### Objetivos

Escribir el **primer programa** que corre un Linux: saber que sos el proceso 1, por qué no podés terminar, conectar `/proc`, leer lo que cuenta el núcleo, atender el teclado y apagar la PC.

### Antes de empezar

- Las llamadas al sistema de Linux en 64 bits: el número en `RAX`, los datos en `RDI`, `RSI`, `RDX`, `R10` y `R8`, y `syscall`.
- `read`, `write` y `open`.
- Los textos terminados en 0.

### Explicación

#### Dos programas, no uno
Lo que llamamos Linux son dos cosas. El **núcleo** (*kernel*) maneja la máquina: la memoria, los discos, quién corre y cuándo. **Todo lo demás** son programas comunes, que le piden cosas.

Cuando el núcleo termina de arrancar, ejecuta **un solo programa**. Se llama `/init`, y es el proceso número 1. En tu Linux es `systemd`; en este nodo, el tuyo. Todos los demás procesos nacen de él, directa o indirectamente.

#### Lo que cambia por ser el primero
- **No podés terminar.** Si el proceso 1 se va, el núcleo entra en pánico.
- **No hay nada preparado.** Ni `/proc`, ni disco, ni consola: lo que haga falta, se conecta.
- **Podés todo.** Sos el usuario 0, *root*. Por eso `reboot` te hace caso.

#### De dónde sale el archivo
El núcleo todavía no sabe leer discos. Por eso le dan un paquetito con archivos, el **initramfs** (*sistema de archivos inicial, en la memoria*), y ahí adentro va `/init`. Tu Linux también usa uno.

En tu compu, el botón **Para la compu** arma ese paquetito y abre QEMU con un núcleo de verdad. En Linux usa el que ya tenés en `/boot`, y en Windows baja uno chiquito de Tiny Core Linux.

#### Las llamadas de este nodo

| Número | Nombre | Qué hace |
|---|---|---|
| 0, 1 y 2 | `read`, `write`, `open` | leer, escribir, abrir |
| 34 | `pause` | dormir hasta que pase algo |
| 39 | `getpid` | qué número soy |
| 83 | `mkdir` | crear una carpeta |
| 165 | `mount` | conectar un sistema de archivos |
| 169 | `reboot` | reiniciar o apagar |

#### `/proc`: el núcleo contando
Los archivos de `/proc` no están en ningún disco. Cuando los abrís, el núcleo **escribe la respuesta en ese momento**: la versión, la memoria, los procesos.

#### Estático, sin nadie más
Tu programa no puede usar `printf` ni ninguna biblioteca: en ese paquetito no hay nada más que él. Se dice que es **estático**: trae adentro todo lo que necesita.

### Código de ejemplo

main.asm
```asm
; arrancar: /init
include 'init.inc'

inicio:
        lea     rsi, [texto]
        call    decir
        call    apagar                  ; el proceso 1 nunca termina: apaga

segment readable writeable
texto   db 'El nucleo termino. Ahora empiezo yo.', 10, 0
```

init.inc
```asm
; init.inc - para un /init: decir un texto y apagar la PC.
format ELF64 executable 3
entry inicio

segment readable executable

; decir: RSI = un texto terminado en 0
decir:
        mov     rdx, rsi
.contar:
        cmp     byte [rdx], 0
        je      .listo
        inc     rdx
        jmp     .contar
.listo:
        sub     rdx, rsi                ; cuantas letras son
        mov     eax, 1                  ; write
        mov     edi, 1
        syscall
        ret

; apagar: no vuelve
apagar:
        mov     eax, 169                ; reboot
        mov     edi, 0FEE1DEADh         ; los dos numeros magicos
        mov     esi, 28121969h
        mov     edx, 4321FEDCh          ; apagar
        syscall
```

### Salida esperada

```
El nucleo termino. Ahora empiezo yo.
```

### ¿Para qué sirve?

Los contenedores de Docker, los routers y los televisores arrancan **así**: un núcleo de Linux y un `/init` hecho a medida. A veces, de un solo archivo.

### Errores habituales

**Troll: terminar.** `exit` en el proceso 1 es un pánico. Se duerme (`pause`) o se apaga (`reboot`).

**Troll: el error también te mata.** Un programa común que se cae, se cae solo. Si se cae el 1, se cae todo.

**Esqueleto: leer `/proc` sin conectarla.** `open` contesta que no existe.

**Goblin: el Enter que viaja con el texto.** `read` lo trae al final. Sin sacarlo, ningún pedido coincide.

**Slime: olvidar un número mágico.** `reboot` contesta que el dato no vale, y la PC sigue prendida.

### Prueba del sello

- ¿Qué programa ejecuta el núcleo cuando termina de arrancar?
- ¿Qué pasa si el proceso 1 termina?
- ¿Qué hay adentro de `/proc`?
- ¿Para qué sirven los números mágicos de `reboot`?
- ¿Qué hace una consola, en cuatro pasos?

### Referencias

- [El `initramfs`](https://docs.kernel.org/filesystems/ramfs-rootfs-initramfs.html) · de dónde sale tu `/init` · la documentación del kernel, en inglés
- [`reboot`](https://man7.org/linux/man-pages/man2/reboot.2.html) · apagar la máquina desde el primer programa · el manual de Linux, en inglés

### Micro-misión R05-N10-P1 · El número uno

```meta
lugar: El pueblo vacío
personajes: Nova del Despertar, Gheco
criatura: slime
carta: getpid | la llamada 39 de Linux: contesta en RAX el número de tu proceso
recompensa: xp 25, oro 25
```

#### Escena
Nova empuja la puertita de madera. Del otro lado hay **un pueblo entero**: casas, faroles, una plaza. Todo prendido, todo limpio, y nadie. —Llegamos primeros —dice Gheco—. ¡Elijo casa!

#### Gheco sugiere
Acá el núcleo de Linux ya arrancó y está solo. El primer programa que ejecuta es un archivo llamado **`/init`**. Y `/init` es **el tuyo**.

El **PID** (*process identifier*) es el número de cada proceso. Se pregunta con `getpid`, la llamada 39. En Linux de 64 bits: el número va en `RAX`, y el pedido se hace con **`syscall`**. La respuesta vuelve en `RAX`.

El primer renglón, `; arrancar: /init`, le dice al tablero que este programa es el primero de la máquina.

#### Desafío
Hacé el pedido a Linux para saber qué número te tocó.

#### Pasos
1. Borrá `; aca falta el pedido`.
2. En su lugar escribí `syscall`.
3. Ejecutá. Mirá la bitácora: el núcleo arranca y te llama a vos.

#### Código inicial
```asm
; arrancar: /init
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 39                 ; getpid: que numero soy?
        ; aca falta el pedido
        add     al, '0'                 ; de numero a letra
        mov     [cifra], al

        mov     eax, 1                  ; write
        mov     edi, 1
        lea     rsi, [texto]
        mov     edx, largo
        syscall

quieto:
        mov     eax, 34                 ; pause: dormir hasta que pase algo
        syscall
        jmp     quieto

segment readable writeable
texto   db 'Soy el proceso numero '
cifra   db '?', 10
largo = $ - texto
```

#### Salida esperada
```
Soy el proceso numero 1
```

#### Solución
```asm
; arrancar: /init
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 39                 ; getpid: que numero soy?
        syscall
        add     al, '0'                 ; de numero a letra
        mov     [cifra], al

        mov     eax, 1                  ; write
        mov     edi, 1
        lea     rsi, [texto]
        mov     edx, largo
        syscall

quieto:
        mov     eax, 34                 ; pause: dormir hasta que pase algo
        syscall
        jmp     quieto

segment readable writeable
texto   db 'Soy el proceso numero '
cifra   db '?', 10
largo = $ - texto
```

#### Al superarla
—Uno —lee Nova—. Soy la número uno.

—¿Y yo?

—Vos sos el cero, Gheco. El que estaba antes que todos.

Gheco lo piensa. Le encanta.

#### Imagen
- Un pueblito de piedra con los faroles prendidos y ni un alma en la calle; Nova y Gheco entran por un arco.
- Una casa con el número 1 en la puerta y Nova probando la llave.

### Micro-misión R05-N10-P2 · La que no se puede ir

```meta
lugar: El pueblo vacío
personajes: Nova del Despertar, el núcleo de Sinapsis
criatura: troll
carta: reboot(FEE1DEADh, 28121969h, 4321FEDCh) | apaga la PC; solo se le permite a quien manda
recompensa: xp 30, oro 30
```

#### Escena
Nova se despide y va para la puerta. **Los faroles se apagan de golpe.** El piso tiembla, el cielo se llena de letras blancas. —*¡Volvé!* —grita el núcleo—. *¡Si vos te vas, no queda nadie que sostenga el pueblo!*

#### Gheco sugiere
El proceso 1 es especial: **no puede terminar**. Todos los demás dependen de él. Si se va, el núcleo entra en **pánico** (*kernel panic*): escribe qué pasó y se detiene.

Para terminar bien, se le pide que **apague la PC**: la llamada 169, `reboot`. Para que nadie la use por accidente, exige dos **números mágicos** (una contraseña a la vista, en los fuentes de Linux):
- `EDI` = `0FEE1DEADh`. Se lee *feel dead*, «sentirse muerto».
- `ESI` = `28121969h`. Es una fecha: la del nacimiento de Linus Torvalds, el creador de Linux.
- `EDX` = `4321FEDCh`: apagar.

#### Desafío
En lugar de terminar, pedí que se apague la PC.

#### Pasos
1. Ejecutá y leé el pánico.
2. Cambiá `mov     eax, 60` por `mov     eax, 169`.
3. Cambiá `mov     edi, 0` por `mov     edi, 0FEE1DEADh`.
4. Abajo agregá `mov     esi, 28121969h`.
5. Abajo, `mov     edx, 4321FEDCh`. El `syscall` ya está.

#### Código inicial
```asm
; arrancar: /init
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 1
        mov     edi, 1
        lea     rsi, [texto]
        mov     edx, largo
        syscall

        mov     eax, 60                 ; exit: terminar
        mov     edi, 0
        syscall

segment readable writeable
texto   db 'Buenas noches. Apago todo.', 10
largo = $ - texto
```

#### Salida esperada
```
Buenas noches. Apago todo.
```

#### Solución
```asm
; arrancar: /init
format ELF64 executable 3
entry inicio

segment readable executable
inicio:
        mov     eax, 1
        mov     edi, 1
        lea     rsi, [texto]
        mov     edx, largo
        syscall

        mov     eax, 169                ; reboot
        mov     edi, 0FEE1DEADh         ; los dos numeros magicos
        mov     esi, 28121969h
        mov     edx, 4321FEDCh          ; apagar
        syscall

segment readable writeable
texto   db 'Buenas noches. Apago todo.', 10
largo = $ - texto
```

#### Al superarla
Los faroles se apagan **de a uno**, en orden, y el pueblo queda oscuro y tranquilo.

—Así sí —dice Nova—. No es lo mismo irse que cerrar bien la casa.

#### Imagen
- Un pueblo sacudido por un temblor, con letras blancas cayendo del cielo oscuro y Gheco abrazado a un farol.
- Nova apaga con cuidado, uno por uno, los faroles de la plaza, bajo un cielo estrellado.

### Micro-misión R05-N10-P3 · La carpeta de los cuentos

```meta
lugar: El pueblo vacío
personajes: Nova del Despertar, Gheco
criatura: skeleton
carta: mount(qué, dónde, tipo, 0, 0) | conecta un sistema de archivos en una carpeta
recompensa: xp 30, oro 30
```

#### Escena
Nova abre la puerta de la biblioteca del pueblo: estantes vacíos hasta el techo. —¿Y los libros? —Los cuenta **el núcleo** —dice Gheco—. Pero hay que prestarle un lugar donde contarlos.

#### Gheco sugiere
En los Linux que conocés, la carpeta `/proc` siempre está. Pero no son archivos de verdad: es **el núcleo contando cosas**. Alguien la conecta al arrancar. Hoy te toca a vos.

Son dos pedidos:
1. **`mkdir`** (*make directory*), la 83: crear la carpeta. En `RDI`, el nombre; en `ESI`, los permisos.
2. **`mount`** (*montar*), la 165: conectar algo ahí. Pide qué (`RDI`), dónde (`RSI`), de qué tipo (`RDX`), opciones (`R10`) y datos (`R8`). Estos dos últimos, en 0.

`init.inc`, en *Archivos*, trae dos rutinas: `decir` y `apagar`.

#### Desafío
Creá la carpeta `/proc` y conectá ahí el sistema de archivos `proc`.

#### Pasos
1. Borrá `; aca falta crear la carpeta` y escribí `mov     eax, 83`, `lea     rdi, [carpeta]`, `mov     esi, 555o` y `syscall`, uno por renglón. La `o` es de octal: leer y entrar, para todos.
2. Borrá `; aca falta conectarla` y escribí `mov     eax, 165`.
3. Abajo, `lea     rdi, [tipo]`, `lea     rsi, [carpeta]` y `lea     rdx, [tipo]`.
4. Abajo, `xor     r10d, r10d` y `xor     r8d, r8d`.
5. Abajo, `syscall`.

#### Código inicial
```asm
; arrancar: /init
include 'init.inc'

inicio:
        ; aca falta crear la carpeta
        ; aca falta conectarla

        mov     eax, 2                  ; open
        lea     rdi, [archivo]
        xor     esi, esi                ; solo leer
        syscall
        test    rax, rax
        js      .no                     ; negativo: no se pudo
        mov     edi, eax
        xor     eax, eax                ; read
        lea     rsi, [bufer]
        mov     edx, 13                 ; las primeras 13 letras
        syscall
        lea     rsi, [bufer]
        call    decir
        jmp     .fin
.no:
        lea     rsi, [texto]
        call    decir
.fin:
        call    apagar

segment readable writeable
carpeta db '/proc', 0
tipo    db 'proc', 0
archivo db '/proc/version', 0
texto   db 'Aca no hay nada todavia.', 0
bufer   rb 64
```

#### Archivos
init.inc
```asm
; init.inc - para un /init: decir un texto y apagar la PC.
format ELF64 executable 3
entry inicio

segment readable executable

; decir: RSI = un texto terminado en 0
decir:
        mov     rdx, rsi
.contar:
        cmp     byte [rdx], 0
        je      .listo
        inc     rdx
        jmp     .contar
.listo:
        sub     rdx, rsi                ; cuantas letras son
        mov     eax, 1                  ; write
        mov     edi, 1
        syscall
        ret

; apagar: no vuelve
apagar:
        mov     eax, 169                ; reboot
        mov     edi, 0FEE1DEADh         ; los dos numeros magicos
        mov     esi, 28121969h
        mov     edx, 4321FEDCh          ; apagar
        syscall
```

#### Salida esperada
```
Linux version
```

#### Solución
```asm
; arrancar: /init
include 'init.inc'

inicio:
        mov     eax, 83                 ; mkdir
        lea     rdi, [carpeta]
        mov     esi, 555o               ; leer y entrar, para todos
        syscall
        mov     eax, 165                ; mount
        lea     rdi, [tipo]
        lea     rsi, [carpeta]
        lea     rdx, [tipo]
        xor     r10d, r10d
        xor     r8d, r8d
        syscall

        mov     eax, 2                  ; open
        lea     rdi, [archivo]
        xor     esi, esi                ; solo leer
        syscall
        test    rax, rax
        js      .no                     ; negativo: no se pudo
        mov     edi, eax
        xor     eax, eax                ; read
        lea     rsi, [bufer]
        mov     edx, 13                 ; las primeras 13 letras
        syscall
        lea     rsi, [bufer]
        call    decir
        jmp     .fin
.no:
        lea     rsi, [texto]
        call    decir
.fin:
        call    apagar

segment readable writeable
carpeta db '/proc', 0
tipo    db 'proc', 0
archivo db '/proc/version', 0
texto   db 'Aca no hay nada todavia.', 0
bufer   rb 64
```

#### Al superarla
Los estantes se llenan solos. No son libros: son **ventanas** a lo que el núcleo está haciendo en ese momento.

Gheco abre uno. Las letras cambian mientras las lee.

—¡Este cuento se escribe ahora! —dice, fascinado.

#### Imagen
- Una biblioteca vacía cuyos estantes se llenan de golpe con libros de luz.
- Gheco lee un libro cuyas páginas se escriben solas mientras las mira.

### Micro-misión R05-N10-P4 · Golpean la puerta

```meta
lugar: El pueblo vacío
personajes: Nova del Despertar, Gheco
criatura: goblin
carta: mov byte [bufer + rax - 1], 0 | la última letra que llegó es el Enter: se la cambia por el final del texto
recompensa: xp 30, oro 30
```

#### Escena
*Toc, toc.* En un pueblo sin nadie. Nova y Gheco se miran. —¿Abrimos? —Primero **preguntamos quién es** —dice Nova.

#### Gheco sugiere
Leer del teclado es la llamada 0, `read`, sobre el archivo 0. En `RAX` vuelve cuántas letras llegaron, y la última es **el Enter** (el 10).

Si no lo sacás, el texto queda partido en dos renglones. Como es la última de `RAX` letras y se cuenta desde 0, está en `bufer + rax - 1`. Ahí se escribe un **0**, que es donde `decir` termina.

#### Desafío
Sacale el Enter a lo que escribió la visita.

#### Pasos
1. Ejecutá, escribí un nombre y Enter: la frase sale cortada.
2. Borrá `; aca falta sacar el Enter`.
3. Escribí `mov     byte [bufer + rax - 1], 0`.
4. Ejecutá otra vez.

#### Código inicial
```asm
; arrancar: /init
include 'init.inc'

inicio:
        lea     rsi, [pregunta]
        call    decir

        xor     eax, eax                ; read
        xor     edi, edi                ; 0 = el teclado
        lea     rsi, [bufer]
        mov     edx, 60
        syscall                         ; RAX = cuantas letras, con el Enter

        ; aca falta sacar el Enter
        push    rsi
        lea     rsi, [hola]
        call    decir
        pop     rsi
        call    decir
        lea     rsi, [fin_]
        call    decir
        call    apagar

segment readable writeable
pregunta db 'Quien anda ahi? ', 0
hola    db 'Pasa, ', 0
fin_    db '. Hay lugar de sobra.', 10, 0
bufer   rb 64
```

#### Archivos
init.inc
```asm
; init.inc - para un /init: decir un texto y apagar la PC.
format ELF64 executable 3
entry inicio

segment readable executable

; decir: RSI = un texto terminado en 0
decir:
        mov     rdx, rsi
.contar:
        cmp     byte [rdx], 0
        je      .listo
        inc     rdx
        jmp     .contar
.listo:
        sub     rdx, rsi                ; cuantas letras son
        mov     eax, 1                  ; write
        mov     edi, 1
        syscall
        ret

; apagar: no vuelve
apagar:
        mov     eax, 169                ; reboot
        mov     edi, 0FEE1DEADh         ; los dos numeros magicos
        mov     esi, 28121969h
        mov     edx, 4321FEDCh          ; apagar
        syscall
```

#### Entrada
```
Dragon
```

#### Salida esperada
```
Quien anda ahi? Pasa, Dragon. Hay lugar de sobra.
```

#### Solución
```asm
; arrancar: /init
include 'init.inc'

inicio:
        lea     rsi, [pregunta]
        call    decir

        xor     eax, eax                ; read
        xor     edi, edi                ; 0 = el teclado
        lea     rsi, [bufer]
        mov     edx, 60
        syscall                         ; RAX = cuantas letras, con el Enter

        mov     byte [bufer + rax - 1], 0   ; el Enter, afuera
        push    rsi
        lea     rsi, [hola]
        call    decir
        pop     rsi
        call    decir
        lea     rsi, [fin_]
        call    decir
        call    apagar

segment readable writeable
pregunta db 'Quien anda ahi? ', 0
hola    db 'Pasa, ', 0
fin_    db '. Hay lugar de sobra.', 10, 0
bufer   rb 64
```

#### Al superarla
La puerta se abre y no hay nadie. Solo una corriente de aire tibia, con olor a brasas, y una voz dormida que viene de abajo:

—*…cinco minutitos más…*

Gheco cierra la puerta **muy** despacio.

#### Imagen
- Una puerta de madera entreabierta por la que entra una brisa de luz naranja; Nova y Gheco se asoman con cuidado.
- Gheco cierra la puerta en puntitas de pie, con un dedo en la boca.

### Micro-misión R05-N10-P5 · Una intendenta que atiende

```meta
lugar: El pueblo vacío
personajes: Nova del Despertar, Gheco
criatura: ogre
carta: leer, comparar, hacer, repetir | el bucle de toda consola
recompensa: xp 30, oro 30
```

#### Escena
Si es la número uno, le toca **atender**. Nova pone una mesita en la plaza y se sienta. Gheco hace de fila: se va al final, da la vuelta y vuelve a ser el primero.

#### Gheco sugiere
Una **consola** (*shell*) es un bucle: mostrar que espera, leer un renglón, compararlo con los pedidos que conoce, hacerlo y volver a empezar.

`iguales` ya está: compara dos textos letra por letra y deja la bandera de cero prendida si son iguales. Por eso después va un `je`.

Mirá cómo está hecho `hola` y hacé lo mismo con `apagar`.

#### Desafío
Sumá el pedido `apagar`.

#### Pasos
1. Ejecutá y escribí `hola` y después `apagar`: el segundo no lo conoce.
2. Borrá `; aca falta el comando apagar`.
3. Escribí `lea     rsi, [bufer]` y `lea     rdi, [c_apagar]`.
4. Abajo, `call    iguales`.
5. Abajo, `je      .apagar`.

#### Código inicial
```asm
; arrancar: /init
include 'init.inc'

inicio:
        lea     rsi, [pueblo]
        call    decir
        xor     eax, eax
        xor     edi, edi
        lea     rsi, [bufer]
        mov     edx, 60
        syscall
        test    eax, eax
        jle     .apagar                 ; no hay mas entrada
        mov     byte [bufer + rax - 1], 0

        lea     rsi, [bufer]
        lea     rdi, [c_hola]
        call    iguales
        je      .hola
        ; aca falta el comando apagar
        lea     rsi, [no_se]
        call    decir
        jmp     inicio
.hola:
        lea     rsi, [saludo]
        call    decir
        jmp     inicio
.apagar:
        lea     rsi, [chau]
        call    decir
        call    apagar

iguales:                                ; RSI y RDI = dos textos. Bandera Z = iguales
        mov     al, [rsi]
        cmp     al, [rdi]
        jne     .fin
        test    al, al
        je      .fin
        inc     rsi
        inc     rdi
        jmp     iguales
.fin:   ret

segment readable writeable
pueblo  db 'pueblo> ', 0
c_hola  db 'hola', 0
c_apagar db 'apagar', 0
saludo  db 'Hola, vecina.', 10, 0
no_se   db 'No conozco ese pedido.', 10, 0
chau    db 'Buenas noches.', 10, 0
bufer   rb 64
```

#### Archivos
init.inc
```asm
; init.inc - para un /init: decir un texto y apagar la PC.
format ELF64 executable 3
entry inicio

segment readable executable

; decir: RSI = un texto terminado en 0
decir:
        mov     rdx, rsi
.contar:
        cmp     byte [rdx], 0
        je      .listo
        inc     rdx
        jmp     .contar
.listo:
        sub     rdx, rsi                ; cuantas letras son
        mov     eax, 1                  ; write
        mov     edi, 1
        syscall
        ret

; apagar: no vuelve
apagar:
        mov     eax, 169                ; reboot
        mov     edi, 0FEE1DEADh         ; los dos numeros magicos
        mov     esi, 28121969h
        mov     edx, 4321FEDCh          ; apagar
        syscall
```

#### Entrada
```
hola
volar
apagar
```

#### Salida esperada
```
pueblo> Hola, vecina.
pueblo> No conozco ese pedido.
pueblo> Buenas noches.
```

#### Solución
```asm
; arrancar: /init
include 'init.inc'

inicio:
        lea     rsi, [pueblo]
        call    decir
        xor     eax, eax
        xor     edi, edi
        lea     rsi, [bufer]
        mov     edx, 60
        syscall
        test    eax, eax
        jle     .apagar                 ; no hay mas entrada
        mov     byte [bufer + rax - 1], 0

        lea     rsi, [bufer]
        lea     rdi, [c_hola]
        call    iguales
        je      .hola
        lea     rsi, [bufer]
        lea     rdi, [c_apagar]
        call    iguales
        je      .apagar
        lea     rsi, [no_se]
        call    decir
        jmp     inicio
.hola:
        lea     rsi, [saludo]
        call    decir
        jmp     inicio
.apagar:
        lea     rsi, [chau]
        call    decir
        call    apagar

iguales:                                ; RSI y RDI = dos textos. Bandera Z = iguales
        mov     al, [rsi]
        cmp     al, [rdi]
        jne     .fin
        test    al, al
        je      .fin
        inc     rsi
        inc     rdi
        jmp     iguales
.fin:   ret

segment readable writeable
pueblo  db 'pueblo> ', 0
c_hola  db 'hola', 0
c_apagar db 'apagar', 0
saludo  db 'Hola, vecina.', 10, 0
no_se   db 'No conozco ese pedido.', 10, 0
chau    db 'Buenas noches.', 10, 0
bufer   rb 64
```

#### Al superarla
—¡Hola! —Hola, vecina. —¡Quiero volar! —No conozco ese pedido. —¡Apagar! —Buenas noches.

—¿Viste? —dice Nova—. Cuando abrís una terminal, **esto** es lo que te está esperando.

#### Imagen
- Nova sentada detrás de una mesita en la plaza vacía, muy seria, atendiendo a Gheco.
- Gheco repetido varias veces en una misma fila: es él mismo, dando la vuelta.

### Micro-misión R05-N10-P6 · ¿Entra todo el pueblo?

```meta
lugar: El pueblo vacío
personajes: Nova del Despertar, el núcleo de Sinapsis
criatura: ogre
carta: número = número × 10 + cifra | arma un número a partir de sus cifras escritas
recompensa: xp 30, oro 30
```

#### Escena
—Si vienen todos, ¿entran? —pregunta Gheco, mirando la plaza. —*Hay un libro que lo dice* —contesta el núcleo—. *Pero lo dice **con letras**.*

#### Gheco sugiere
`/proc/meminfo` empieza con un renglón así:
```
MemTotal:         220000 kB
```
Es texto: el `2` es el carácter 50, no el número 2. Para usarlo hay que pasarlo a número, cifra por cifra: lo que llevás, **por 10, más la cifra nueva**. Con 220: 2, después 22, después 220.

El programa ya encontró dónde empieza y deja cada cifra en `ECX`. Falta la cuenta. **kB** son *kilobytes*, miles de bytes.

#### Desafío
Armá el número en `EAX` a medida que llegan las cifras.

#### Pasos
1. Ejecutá: dice que hay poca, porque `EAX` quedó en 0.
2. Borrá `; aca faltan dos lineas`.
3. Escribí `imul    eax, 10`.
4. Abajo, `add     eax, ecx`.

#### Código inicial
```asm
; arrancar: /init
include 'init.inc'

inicio:
        mov     eax, 83
        lea     rdi, [carpeta]
        mov     esi, 555o
        syscall
        mov     eax, 165
        lea     rdi, [tipo]
        lea     rsi, [carpeta]
        lea     rdx, [tipo]
        xor     r10d, r10d
        xor     r8d, r8d
        syscall

        mov     eax, 2                  ; open
        lea     rdi, [archivo]
        xor     esi, esi
        syscall
        mov     edi, eax
        xor     eax, eax                ; read
        lea     rsi, [bufer]
        mov     edx, 200
        syscall

        lea     rsi, [bufer]            ; saltear "MemTotal:" y los espacios
.buscar:
        cmp     byte [rsi], '0'
        jb      .seguir
        cmp     byte [rsi], '9'
        jbe     .numero
.seguir:
        inc     rsi
        jmp     .buscar
.numero:
        xor     eax, eax                ; de texto a numero
.cifra:
        movzx   ecx, byte [rsi]
        sub     ecx, '0'
        cmp     ecx, 9
        ja      .listo
        ; aca faltan dos lineas
        inc     rsi
        jmp     .cifra
.listo:
        lea     rsi, [poco]
        cmp     eax, 50000              ; mas de 50 MB?
        jb      .decir
        lea     rsi, [mucho]
.decir:
        call    decir
        call    apagar

segment readable writeable
carpeta db '/proc', 0
tipo    db 'proc', 0
archivo db '/proc/meminfo', 0
poco    db 'Queda poca memoria.', 10, 0
mucho   db 'Hay memoria para todo el pueblo.', 10, 0
bufer   rb 256
```

#### Archivos
init.inc
```asm
; init.inc - para un /init: decir un texto y apagar la PC.
format ELF64 executable 3
entry inicio

segment readable executable

; decir: RSI = un texto terminado en 0
decir:
        mov     rdx, rsi
.contar:
        cmp     byte [rdx], 0
        je      .listo
        inc     rdx
        jmp     .contar
.listo:
        sub     rdx, rsi                ; cuantas letras son
        mov     eax, 1                  ; write
        mov     edi, 1
        syscall
        ret

; apagar: no vuelve
apagar:
        mov     eax, 169                ; reboot
        mov     edi, 0FEE1DEADh         ; los dos numeros magicos
        mov     esi, 28121969h
        mov     edx, 4321FEDCh          ; apagar
        syscall
```

#### Salida esperada
```
Hay memoria para todo el pueblo.
```

#### Solución
```asm
; arrancar: /init
include 'init.inc'

inicio:
        mov     eax, 83
        lea     rdi, [carpeta]
        mov     esi, 555o
        syscall
        mov     eax, 165
        lea     rdi, [tipo]
        lea     rsi, [carpeta]
        lea     rdx, [tipo]
        xor     r10d, r10d
        xor     r8d, r8d
        syscall

        mov     eax, 2                  ; open
        lea     rdi, [archivo]
        xor     esi, esi
        syscall
        mov     edi, eax
        xor     eax, eax                ; read
        lea     rsi, [bufer]
        mov     edx, 200
        syscall

        lea     rsi, [bufer]            ; saltear "MemTotal:" y los espacios
.buscar:
        cmp     byte [rsi], '0'
        jb      .seguir
        cmp     byte [rsi], '9'
        jbe     .numero
.seguir:
        inc     rsi
        jmp     .buscar
.numero:
        xor     eax, eax                ; de texto a numero
.cifra:
        movzx   ecx, byte [rsi]
        sub     ecx, '0'
        cmp     ecx, 9
        ja      .listo
        imul    eax, 10
        add     eax, ecx
        inc     rsi
        jmp     .cifra
.listo:
        lea     rsi, [poco]
        cmp     eax, 50000              ; mas de 50 MB?
        jb      .decir
        lea     rsi, [mucho]
.decir:
        call    decir
        call    apagar

segment readable writeable
carpeta db '/proc', 0
tipo    db 'proc', 0
archivo db '/proc/meminfo', 0
poco    db 'Queda poca memoria.', 10, 0
mucho   db 'Hay memoria para todo el pueblo.', 10, 0
bufer   rb 256
```

#### Al superarla
—Entran —dice Nova—. Entran todos los que vengan.

—*Los programas que muestran la memoria hacen justo esto* —dice el núcleo—. *No le preguntan a nadie más. Leen este mismo cuento.*

#### Imagen
- Nova cuenta casas y ventanas desde la torre del pueblo, con un libro de luz abierto.
- Cifras de luz que se acomodan una detrás de otra hasta formar un número grande.

### Micro-misión R05-N10-P7 · La libreta del pueblo

```meta
lugar: El pueblo vacío
personajes: Nova del Despertar, Gheco
criatura: ogre
carta: call qword [r12 + 8] | llama a la rutina cuya dirección está anotada en la fila de la tabla
recompensa: xp 35, oro 35
```

#### Escena
La fila de Gheco crece: ahora pide de todo. Nova saca una libreta, traza dos columnas y escribe arriba: *qué piden* y *quién lo hace*.

#### Gheco sugiere
Con muchos pedidos, un `je` para cada uno es larguísimo. Mejor una **tabla**: cada fila tiene dos direcciones de 8 bytes, la del nombre y la de la rutina. Al final, un 0.

Se recorre fila por fila. Si el nombre coincide, se llama a lo que diga la segunda columna: `call qword [r12 + 8]`. **Es lo mismo que hace el firmware con ConOut.**

Falta pasar a la fila que sigue: cada una mide **16 bytes**. Y volver a mirar.

#### Desafío
Hacé que la búsqueda recorra toda la tabla.

#### Pasos
1. Ejecutá: solo conoce `hola`, la primera fila.
2. Borrá `; aca falta pasar a la fila que sigue`.
3. Escribí `add     r12, 16`.
4. Cambiá el `jmp     .no_se` de abajo por `jmp     .buscar`.

#### Código inicial
```asm
; arrancar: /init
include 'init.inc'

inicio:
        lea     rsi, [bienvenida]
        call    decir
.otro:
        lea     rsi, [pueblo]
        call    decir
        xor     eax, eax
        xor     edi, edi
        lea     rsi, [bufer]
        mov     edx, 60
        syscall
        test    eax, eax
        jle     .apagar
        mov     byte [bufer + rax - 1], 0

        lea     r12, [pedidos]          ; la tabla: nombre, rutina
.buscar:
        mov     rdi, [r12]
        test    rdi, rdi
        jz      .no_se                  ; se termino la tabla
        lea     rsi, [bufer]
        call    iguales
        je      .hacer
        ; aca falta pasar a la fila que sigue
        jmp     .no_se
.hacer:
        call    qword [r12 + 8]
        jmp     .otro
.no_se:
        lea     rsi, [t_no_se]
        call    decir
        jmp     .otro
.apagar:
        call    dormir

hola:
        lea     rsi, [t_hola]
        jmp     decir
quien:
        lea     rsi, [t_quien]
        jmp     decir
dormir:
        lea     rsi, [t_dormir]
        call    decir
        jmp     apagar

iguales:                                ; RSI y RDI = dos textos. Bandera Z = iguales
        mov     al, [rsi]
        cmp     al, [rdi]
        jne     .fin
        test    al, al
        je      .fin
        inc     rsi
        inc     rdi
        jmp     iguales
.fin:   ret

segment readable writeable
align 8
pedidos dq p_hola, hola
        dq p_quien, quien
        dq p_dormir, dormir
        dq 0
p_hola  db 'hola', 0
p_quien db 'quien', 0
p_dormir db 'dormir', 0
bienvenida db 'Bienvenida al pueblo. Hay: hola, quien, dormir.', 10, 0
pueblo  db 'pueblo> ', 0
t_hola  db 'Hola, vecina.', 10, 0
t_quien db 'Soy Nova. El proceso 1.', 10, 0
t_dormir db 'Que duerman bien.', 10, 0
t_no_se db 'No conozco ese pedido.', 10, 0
bufer   rb 64
```

#### Archivos
init.inc
```asm
; init.inc - para un /init: decir un texto y apagar la PC.
format ELF64 executable 3
entry inicio

segment readable executable

; decir: RSI = un texto terminado en 0
decir:
        mov     rdx, rsi
.contar:
        cmp     byte [rdx], 0
        je      .listo
        inc     rdx
        jmp     .contar
.listo:
        sub     rdx, rsi                ; cuantas letras son
        mov     eax, 1                  ; write
        mov     edi, 1
        syscall
        ret

; apagar: no vuelve
apagar:
        mov     eax, 169                ; reboot
        mov     edi, 0FEE1DEADh         ; los dos numeros magicos
        mov     esi, 28121969h
        mov     edx, 4321FEDCh          ; apagar
        syscall
```

#### Entrada
```
quien
bailar
hola
dormir
```

#### Salida esperada
```
Bienvenida al pueblo. Hay: hola, quien, dormir.
pueblo> Soy Nova. El proceso 1.
pueblo> No conozco ese pedido.
pueblo> Hola, vecina.
pueblo> Que duerman bien.
```

#### Solución
```asm
; arrancar: /init
include 'init.inc'

inicio:
        lea     rsi, [bienvenida]
        call    decir
.otro:
        lea     rsi, [pueblo]
        call    decir
        xor     eax, eax
        xor     edi, edi
        lea     rsi, [bufer]
        mov     edx, 60
        syscall
        test    eax, eax
        jle     .apagar
        mov     byte [bufer + rax - 1], 0

        lea     r12, [pedidos]          ; la tabla: nombre, rutina
.buscar:
        mov     rdi, [r12]
        test    rdi, rdi
        jz      .no_se                  ; se termino la tabla
        lea     rsi, [bufer]
        call    iguales
        je      .hacer
        add     r12, 16                 ; la fila que sigue
        jmp     .buscar
.hacer:
        call    qword [r12 + 8]
        jmp     .otro
.no_se:
        lea     rsi, [t_no_se]
        call    decir
        jmp     .otro
.apagar:
        call    dormir

hola:
        lea     rsi, [t_hola]
        jmp     decir
quien:
        lea     rsi, [t_quien]
        jmp     decir
dormir:
        lea     rsi, [t_dormir]
        call    decir
        jmp     apagar

iguales:                                ; RSI y RDI = dos textos. Bandera Z = iguales
        mov     al, [rsi]
        cmp     al, [rdi]
        jne     .fin
        test    al, al
        je      .fin
        inc     rsi
        inc     rdi
        jmp     iguales
.fin:   ret

segment readable writeable
align 8
pedidos dq p_hola, hola
        dq p_quien, quien
        dq p_dormir, dormir
        dq 0
p_hola  db 'hola', 0
p_quien db 'quien', 0
p_dormir db 'dormir', 0
bienvenida db 'Bienvenida al pueblo. Hay: hola, quien, dormir.', 10, 0
pueblo  db 'pueblo> ', 0
t_hola  db 'Hola, vecina.', 10, 0
t_quien db 'Soy Nova. El proceso 1.', 10, 0
t_dormir db 'Que duerman bien.', 10, 0
t_no_se db 'No conozco ese pedido.', 10, 0
bufer   rb 64
```

#### Al superarla
Un pueblo chiquito, con una intendenta que atiende y una libreta. Un sistema operativo **es eso**, con más filas.

Nova arranca la hoja y se la deja a la número uno que venga después.

Afuera, el cielo del pueblo es de vidrio, y del otro lado del vidrio **hay un ojo cerrado**, gigante. El pueblo entero estaba adentro de su sueño.

—*Ya está todo listo* —dice el núcleo de bronce—. *Hay que despertarlo.*

#### Imagen
- Nova anota en una libreta de dos columnas mientras Gheco, en la fila, trae disfraces distintos cada vez.
- El cielo del pueblo es un techo de vidrio y detrás se adivina el ojo cerrado, inmenso y luminoso, de un dragón.

## R05-N11 · Jefe: el Dragón del Despertar · El juego que arranca la PC

```meta
tipo: jefe
criatura: dragon
padre: R05-N10
precio: 0
insignia: Sello del Dragón del Despertar
insignia_descripcion: Despertaste al Dragón con un juego entero en ensamblador que arranca una PC sin ningún sistema: pantalla, teclado, reloj, choques y un amanecer.
temas: maq.uefi, juegos.bucle, juegos.colisiones
usa: juegos.entrada, juegos.estados, col.arrays, maq.convenciones
```

### Crónica

No está enojado. No cuida nada. No quiere pelear.

**Está dormido.**

Hace muchísimo, le pidieron encender todas las máquinas de la Constelación a la vez. El Dragón del Despertar las encendió, se quedó sin aliento y se acostó un ratito. Nadie supo cómo. Le hablaron a los gritos, y no oye. Le escribieron cartas, y no lee.

—Solo ve lo que sueña —dice Nova.

—¿Y qué soñaría? —pregunta Gheco.

Por la escalera baja alguien a los saltos, con un casco bajo el brazo.

—¡Un **juego**! —dice Kira—. ¿Qué otra cosa?

### Objetivos

Hacer un juego completo que arranca una PC sin sistema operativo: escenario, personajes, movimiento sin huella, bordes, choques, marcador, algo que se mueve solo y un final.

### Antes de empezar

- UEFI: `efi.inc`, `pantalla.inc` y `pintar.inc`.
- Los eventos: el teclado y el reloj en una misma lista.
- «Junta las gemas» con SDL2, de la rama anterior: es el mismo juego.

### Explicación

#### Lo mismo, sin nada abajo
Este juego ya lo hiciste, con SDL2. Vale la pena mirarlos uno al lado del otro:

| Lo que necesita un juego | Con SDL2 | Acá |
|---|---|---|
| Un lugar donde dibujar | `SDL_CreateWindow` | el GOP |
| Pintar una caja | `SDL_RenderFillRect` | **tu** `caja` |
| El teclado | `SDL_PollEvent` | `ReadKeyStroke` |
| El tiempo | `SDL_Delay` | `SetTimer` y `WaitForEvent` |
| Mostrar el cuadro | `SDL_RenderPresent` | no hace falta: lo escrito, ya se ve |

Las **reglas** son idénticas: la tabla de gemas, los bordes, la distancia. Eso es el juego. Lo otro es quién te presta el lápiz.

#### Pintar solo lo que cambia
Con SDL2 se dibujaba todo de nuevo en cada cuadro. Acá la CPU pinta punto por punto, y la pantalla entera son más de un millón. Conviene **borrar y dibujar solo lo que se movió**.

El orden importa: borrar, mover, dibujar.

#### Dos eventos, un bucle

```asm
        mov     ecx, 2                  ; el reloj y el teclado
        lea     rdx, [eventos]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        cmp     qword [cual], 0
        je      .reloj
```
La nube se mueve con el reloj, aunque no toques nada. Nova se mueve cuando hay una tecla. Y si no pasa nada, la CPU duerme.

#### Tocar
- **Círculos** (Nova y una gema): la distancia entre los centros, al cuadrado.
- **Cajas** (Nova y la nube): se tocan si *no* está una toda a un lado de la otra.

### Código de ejemplo

main.asm
```asm
include 'efi.inc'
include 'pantalla.inc'
include 'pintar.inc'

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla
        mov     r8d, 440                ; el sueno del Dragon
        mov     r9d, 250
        mov     r10d, 400
        mov     r11d, 300
        mov     eax, 0C1830h
        call    caja
        mov     r8d, 628
        mov     r9d, 388
        mov     r10d, 24
        mov     r11d, 24
        mov     eax, 0FFB347h
        call    caja
        lea     rdx, [texto]
        call    escribir
fin:
        jmp     fin

section '.data' data readable writeable
texto   du 'Una luz en la oscuridad.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

pantalla.inc
```asm
; pantalla.inc - la pantalla de puntos. Va despues de efi.inc y se llama despues de abrir.
section '.gop' data readable writeable
gop      dq 0
fb       dq 0                           ; la direccion del primer punto
pps      dd 0                           ; cuantos puntos mide una fila en la memoria
gop_guid dd 09042A9DEh                  ; el nombre del GOP: 16 bytes que nadie mas usa
         dw 023DCh, 04A38h
         db 096h, 0FBh, 07Ah, 0DEh, 0D0h, 080h, 051h, 06Ah

section '.pinta' code executable readable

; abrir_pantalla: llena [fb] y [pps]
abrir_pantalla:
        sub     rsp, 40
        lea     rcx, [gop_guid]
        xor     edx, edx
        lea     r8, [gop]
        call    qword [r13 + LocateProtocol]
        mov     rax, [gop]
        mov     rax, [rax + 24]         ; Mode
        mov     rcx, [rax + 24]         ; FrameBufferBase
        mov     [fb], rcx
        mov     rcx, [rax + 8]          ; Info
        mov     ecx, [rcx + 32]         ; PixelsPerScanLine
        mov     [pps], ecx
        add     rsp, 40
        ret
```

pintar.inc
```asm
; pintar.inc - una caja de color. Va despues de pantalla.inc.
; R8D = x, R9D = y, R10D = ancho, R11D = alto, EAX = color
caja:
        push    rdi
        mov     edx, r9d                ; el primer punto: y * pps + x
        imul    edx, [pps]
        add     edx, r8d
        mov     rdi, [fb]
        lea     rdi, [rdi + rdx*4]
        mov     edx, r11d               ; cuantas filas faltan
.fila:
        push    rdi
        mov     ecx, r10d
        rep     stosd                   ; una fila entera
        pop     rdi
        mov     ecx, [pps]
        lea     rdi, [rdi + rcx*4]      ; el mismo lugar, una fila mas abajo
        dec     edx
        jnz     .fila
        pop     rdi
        ret
```

### Salida esperada

```
Una luz en la oscuridad.
```

### ¿Para qué sirve?

Los primeros juegos de PC se vendían así: metías el disquete, prendías la máquina y **arrancaba el juego**. No había sistema en el medio. Las consolas hicieron lo mismo durante veinte años.

### Errores habituales

**Ogro: mover antes de borrar.** Queda la huella, y se borra un lugar donde no había nada.

**Orco: pintar fuera de la pantalla.** Sin bordes, una tecla de más escribe en memoria ajena.

**Ogro: borrar algo y llevarse lo de abajo.** Lo que se borra se lleva también lo que tenga encima: por eso las gemas se redibujan en cada vuelta.

**Troll: usar un registro que `caja` cambia.** Los recorridos van en `R14` y `R15`, que nadie toca.

**Goblin: mostrar el número sin hacerlo letra.** El 3 no es el carácter `3`.

### Prueba del sello

- ¿Qué parte del juego es igual a la de SDL2 y qué parte cambió?
- ¿Por qué se borra antes de mover?
- ¿Cómo se sabe si dos cajas se tocan?
- ¿Por qué se puede comparar la distancia al cuadrado?
- ¿Qué hace la CPU mientras no pasa nada?

### Referencias

- [El GOP](https://wiki.osdev.org/GOP) · dibujar cuadro por cuadro · OSDev, en inglés
- [QEMU](https://www.qemu.org/docs/master/) · una PC de mentira para probar lo tuyo sin reiniciar la de verdad, en inglés

### Micro-misión R05-N11-P1 · El escenario

```meta
lugar: El ojo del Dragón
personajes: Nova del Despertar, Kira
criatura: slime
carta: C_NOVA = 40E0E0h | un nombre para un color: si no te gusta, se cambia en un solo lugar
recompensa: xp 30, oro 30
```

#### Escena
Nova apoya las dos manos en el vidrio. Del otro lado, el ojo cerrado es más grande que ella. —Solo ve lo que sueña —dice Kira, que llegó corriendo desde Ciudad Arcadia con el casco bajo el brazo—. Entonces **hacele un sueño lindo**.

#### Gheco sugiere
Vamos a hacer **un juego que arranca la PC**. Primero, el escenario: la plaza, y Nova, que es una caja celeste.

Arriba hay una lista de **constantes**: `X0 = 320` le pone nombre a un número. No ocupa memoria; fasm lo reemplaza al armar. Cambiar el tamaño de la plaza es tocar un renglón.

`caja` recibe el lugar en `R8D` y `R9D`, el ancho en `R10D`, el alto en `R11D` y el color en `EAX`.

#### Desafío
Terminá la rutina `nova` y llamala.

#### Pasos
1. Borrá `; aca falta el tamano` y escribí `mov     r10d, NOVA`.
2. Abajo, `mov     r11d, NOVA`: es un cuadrado.
3. Arriba, borrá `; aca falta dibujar a Nova`.
4. Ahí escribí `mov     eax, C_NOVA` y, abajo, `call    nova`.

#### Código inicial
```asm
include 'efi.inc'
include 'pantalla.inc'
include 'pintar.inc'

X0    = 320                             ; la plaza: donde empieza...
Y0    = 170
ANCHO = 640                             ; ...y cuanto mide
ALTO  = 480
NOVA  = 24                              ; el lado de Nova
GEMA  = 16                              ; el lado de una gema
PASO  = 32                              ; cuanto camina por tecla
C_PLAZA = 0C1830h                       ; azul noche
C_NOVA  = 40E0E0h                       ; celeste
C_GEMA  = 0FFB347h                      ; naranja

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla
        call    plaza
        ; aca falta dibujar a Nova
fin:
        jmp     fin

plaza:                                  ; el fondo
        mov     r8d, X0
        mov     r9d, Y0
        mov     r10d, ANCHO
        mov     r11d, ALTO
        mov     eax, C_PLAZA
        jmp     caja

nova:                                   ; EAX = color
        mov     r8d, [nova_x]
        mov     r9d, [nova_y]
        ; aca falta el tamano
        jmp     caja

section '.data' data readable writeable
nova_x  dd 628
nova_y  dd 398

section '.reloc' fixups data readable discardable
```

#### Archivos
efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

pantalla.inc
```asm
; pantalla.inc - la pantalla de puntos. Va despues de efi.inc y se llama despues de abrir.
section '.gop' data readable writeable
gop      dq 0
fb       dq 0                           ; la direccion del primer punto
pps      dd 0                           ; cuantos puntos mide una fila en la memoria
gop_guid dd 09042A9DEh                  ; el nombre del GOP: 16 bytes que nadie mas usa
         dw 023DCh, 04A38h
         db 096h, 0FBh, 07Ah, 0DEh, 0D0h, 080h, 051h, 06Ah

section '.pinta' code executable readable

; abrir_pantalla: llena [fb] y [pps]
abrir_pantalla:
        sub     rsp, 40
        lea     rcx, [gop_guid]
        xor     edx, edx
        lea     r8, [gop]
        call    qword [r13 + LocateProtocol]
        mov     rax, [gop]
        mov     rax, [rax + 24]         ; Mode
        mov     rcx, [rax + 24]         ; FrameBufferBase
        mov     [fb], rcx
        mov     rcx, [rax + 8]          ; Info
        mov     ecx, [rcx + 32]         ; PixelsPerScanLine
        mov     [pps], ecx
        add     rsp, 40
        ret
```

pintar.inc
```asm
; pintar.inc - una caja de color. Va despues de pantalla.inc.
; R8D = x, R9D = y, R10D = ancho, R11D = alto, EAX = color
caja:
        push    rdi
        mov     edx, r9d                ; el primer punto: y * pps + x
        imul    edx, [pps]
        add     edx, r8d
        mov     rdi, [fb]
        lea     rdi, [rdi + rdx*4]
        mov     edx, r11d               ; cuantas filas faltan
.fila:
        push    rdi
        mov     ecx, r10d
        rep     stosd                   ; una fila entera
        pop     rdi
        mov     ecx, [pps]
        lea     rdi, [rdi + rcx*4]      ; el mismo lugar, una fila mas abajo
        dec     edx
        jnz     .fila
        pop     rdi
        ret
```

#### Estado esperado
```
punto 640 410 = 40E0E0h
punto 330 180 = 0C1830h
```

#### Solución
```asm
include 'efi.inc'
include 'pantalla.inc'
include 'pintar.inc'

X0    = 320                             ; la plaza: donde empieza...
Y0    = 170
ANCHO = 640                             ; ...y cuanto mide
ALTO  = 480
NOVA  = 24                              ; el lado de Nova
GEMA  = 16                              ; el lado de una gema
PASO  = 32                              ; cuanto camina por tecla
C_PLAZA = 0C1830h                       ; azul noche
C_NOVA  = 40E0E0h                       ; celeste
C_GEMA  = 0FFB347h                      ; naranja

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla
        call    plaza
        mov     eax, C_NOVA
        call    nova
fin:
        jmp     fin

plaza:                                  ; el fondo
        mov     r8d, X0
        mov     r9d, Y0
        mov     r10d, ANCHO
        mov     r11d, ALTO
        mov     eax, C_PLAZA
        jmp     caja

nova:                                   ; EAX = color
        mov     r8d, [nova_x]
        mov     r9d, [nova_y]
        mov     r10d, NOVA
        mov     r11d, NOVA
        jmp     caja

section '.data' data readable writeable
nova_x  dd 628
nova_y  dd 398

section '.reloc' fixups data readable discardable
```

#### Al superarla
Una plaza azul noche, y en el medio una lucecita celeste.

El ojo no se abre, pero **se mueve** bajo el párpado, como el de quien empieza a soñar.

#### Imagen
- Nova del Despertar apoya las manos en un vidrio inmenso; detrás, el ojo cerrado de un dragón gigante. Kira llega corriendo con el casco bajo el brazo.
- Una plaza azul noche hecha de píxeles, con un cuadradito celeste en el centro.

### Micro-misión R05-N11-P2 · Tres luces del amanecer

```meta
lugar: El ojo del Dragón
personajes: Nova del Despertar, Gheco
criatura: goblin
carta: r14 + 4 | dentro de una fila: x está en 0, y está en 4, viva está en 8
recompensa: xp 30, oro 30
```

#### Escena
—¿Con qué sueña un dragón? —pregunta Gheco. —Con **su tesoro** —dice Kira, como si fuera obvio. Nova sonríe, y dibuja tres gemas del color del amanecer.

#### Gheco sugiere
Cada gema es una fila de tres números de 4 bytes: `x`, `y` y 1 si todavía está. La fila mide **12 bytes**.

`R14` apunta a la fila. `[r14]` es la `x`; la `y` está 4 bytes más allá. Al terminar con una, `R14` avanza una fila entera.

(El `sub rsp, 8` del principio empareja la pila; `caja` no lo necesita, pero es buena costumbre.)

#### Desafío
Corregí la lectura de `y` y el paso a la fila que sigue.

#### Pasos
1. Ejecutá: las gemas salen en cualquier lado.
2. En `mov     r9d, [r14]`, poné `[r14 + 4]`.
3. En `add     r14, 4`, cambiá el 4 por 12.

#### Código inicial
```asm
include 'efi.inc'
include 'pantalla.inc'
include 'pintar.inc'

X0    = 320                             ; la plaza: donde empieza...
Y0    = 170
ANCHO = 640                             ; ...y cuanto mide
ALTO  = 480
NOVA  = 24                              ; el lado de Nova
GEMA  = 16                              ; el lado de una gema
PASO  = 32                              ; cuanto camina por tecla
C_PLAZA = 0C1830h                       ; azul noche
C_NOVA  = 40E0E0h                       ; celeste
C_GEMA  = 0FFB347h                      ; naranja

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla
        call    plaza
        call    dibujar_gemas
        mov     eax, C_NOVA
        call    nova
fin:
        jmp     fin

dibujar_gemas:
        sub     rsp, 8
        lea     r14, [gemas]
        mov     r15d, 3
.otra:
        cmp     dword [r14 + 8], 0      ; esta?
        je      .sigue
        mov     r8d, [r14]              ; x
        mov     r9d, [r14]              ; y
        mov     r10d, GEMA
        mov     r11d, GEMA
        mov     eax, C_GEMA
        call    caja
.sigue:
        add     r14, 4                  ; la fila que sigue
        dec     r15d
        jnz     .otra
        add     rsp, 8
        ret

plaza:                                  ; el fondo
        mov     r8d, X0
        mov     r9d, Y0
        mov     r10d, ANCHO
        mov     r11d, ALTO
        mov     eax, C_PLAZA
        jmp     caja

nova:                                   ; EAX = color
        mov     r8d, [nova_x]
        mov     r9d, [nova_y]
        mov     r10d, NOVA
        mov     r11d, NOVA
        jmp     caja

section '.data' data readable writeable
nova_x  dd 628
nova_y  dd 398
gemas   dd 540, 342, 1                  ; x, y, 1 = esta
        dd 764, 310, 1
        dd 668, 526, 1

section '.reloc' fixups data readable discardable
```

#### Archivos
efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

pantalla.inc
```asm
; pantalla.inc - la pantalla de puntos. Va despues de efi.inc y se llama despues de abrir.
section '.gop' data readable writeable
gop      dq 0
fb       dq 0                           ; la direccion del primer punto
pps      dd 0                           ; cuantos puntos mide una fila en la memoria
gop_guid dd 09042A9DEh                  ; el nombre del GOP: 16 bytes que nadie mas usa
         dw 023DCh, 04A38h
         db 096h, 0FBh, 07Ah, 0DEh, 0D0h, 080h, 051h, 06Ah

section '.pinta' code executable readable

; abrir_pantalla: llena [fb] y [pps]
abrir_pantalla:
        sub     rsp, 40
        lea     rcx, [gop_guid]
        xor     edx, edx
        lea     r8, [gop]
        call    qword [r13 + LocateProtocol]
        mov     rax, [gop]
        mov     rax, [rax + 24]         ; Mode
        mov     rcx, [rax + 24]         ; FrameBufferBase
        mov     [fb], rcx
        mov     rcx, [rax + 8]          ; Info
        mov     ecx, [rcx + 32]         ; PixelsPerScanLine
        mov     [pps], ecx
        add     rsp, 40
        ret
```

pintar.inc
```asm
; pintar.inc - una caja de color. Va despues de pantalla.inc.
; R8D = x, R9D = y, R10D = ancho, R11D = alto, EAX = color
caja:
        push    rdi
        mov     edx, r9d                ; el primer punto: y * pps + x
        imul    edx, [pps]
        add     edx, r8d
        mov     rdi, [fb]
        lea     rdi, [rdi + rdx*4]
        mov     edx, r11d               ; cuantas filas faltan
.fila:
        push    rdi
        mov     ecx, r10d
        rep     stosd                   ; una fila entera
        pop     rdi
        mov     ecx, [pps]
        lea     rdi, [rdi + rcx*4]      ; el mismo lugar, una fila mas abajo
        dec     edx
        jnz     .fila
        pop     rdi
        ret
```

#### Estado esperado
```
punto 544 346 = FFB347h
punto 768 314 = FFB347h
punto 672 538 = FFB347h
```

#### Solución
```asm
include 'efi.inc'
include 'pantalla.inc'
include 'pintar.inc'

X0    = 320                             ; la plaza: donde empieza...
Y0    = 170
ANCHO = 640                             ; ...y cuanto mide
ALTO  = 480
NOVA  = 24                              ; el lado de Nova
GEMA  = 16                              ; el lado de una gema
PASO  = 32                              ; cuanto camina por tecla
C_PLAZA = 0C1830h                       ; azul noche
C_NOVA  = 40E0E0h                       ; celeste
C_GEMA  = 0FFB347h                      ; naranja

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla
        call    plaza
        call    dibujar_gemas
        mov     eax, C_NOVA
        call    nova
fin:
        jmp     fin

dibujar_gemas:
        sub     rsp, 8
        lea     r14, [gemas]
        mov     r15d, 3
.otra:
        cmp     dword [r14 + 8], 0      ; esta?
        je      .sigue
        mov     r8d, [r14]              ; x
        mov     r9d, [r14 + 4]          ; y
        mov     r10d, GEMA
        mov     r11d, GEMA
        mov     eax, C_GEMA
        call    caja
.sigue:
        add     r14, 12                 ; la fila que sigue
        dec     r15d
        jnz     .otra
        add     rsp, 8
        ret

plaza:                                  ; el fondo
        mov     r8d, X0
        mov     r9d, Y0
        mov     r10d, ANCHO
        mov     r11d, ALTO
        mov     eax, C_PLAZA
        jmp     caja

nova:                                   ; EAX = color
        mov     r8d, [nova_x]
        mov     r9d, [nova_y]
        mov     r10d, NOVA
        mov     r11d, NOVA
        jmp     caja

section '.data' data readable writeable
nova_x  dd 628
nova_y  dd 398
gemas   dd 540, 342, 1                  ; x, y, 1 = esta
        dd 764, 310, 1
        dd 668, 526, 1

section '.reloc' fixups data readable discardable
```

#### Al superarla
Tres brasas naranjas en la plaza oscura.

*Pum*, hace el corazón. Y enseguida otro. *Pum, pum.* **El Dragón soñó algo que le gustó.**

#### Imagen
- Tres gemas naranjas brillan en una plaza nocturna de píxeles; Gheco intenta agarrar una y es luz.
- El Dragón dormido sonríe apenas, con una brasa entre los dientes.

### Micro-misión R05-N11-P3 · Un paso sin huella

```meta
lugar: El ojo del Dragón
personajes: Nova del Despertar, Kira
criatura: ogre
carta: borrar, mover, dibujar | en ese orden, siempre
recompensa: xp 35, oro 35
```

#### Escena
La lucecita camina… y deja un reguero celeste por toda la plaza. —Parece un caracol —dice Gheco. —Primero se borra, **después** se camina —recuerda Kira—. ¡Te lo digo desde los marcianitos!

#### Gheco sugiere
Nadie limpia la pantalla por vos: lo que pintaste, queda.

Repintar la plaza entera en cada paso anda, pero son 307.200 puntos para mover una caja de 24. Es mejor borrar **solo donde estaba Nova**: pintarla del color de la plaza, antes de cambiarle el lugar.

Fijate que `nova` recibe el color en `EAX`. Sirve para dibujarla y también para borrarla.

#### Desafío
Borrá a Nova antes de moverla.

#### Pasos
1. Ejecutá, tocá la pantalla y caminá con las flechas: queda el reguero.
2. Borrá `; aca falta borrar a Nova`.
3. Escribí `mov     eax, C_PLAZA`.
4. Abajo, `call    nova`.

#### Código inicial
```asm
include 'efi.inc'
include 'pantalla.inc'
include 'pintar.inc'

X0    = 320                             ; la plaza: donde empieza...
Y0    = 170
ANCHO = 640                             ; ...y cuanto mide
ALTO  = 480
NOVA  = 24                              ; el lado de Nova
GEMA  = 16                              ; el lado de una gema
PASO  = 32                              ; cuanto camina por tecla
C_PLAZA = 0C1830h                       ; azul noche
C_NOVA  = 40E0E0h                       ; celeste
C_GEMA  = 0FFB347h                      ; naranja

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla
        call    plaza
bucle:
        call    dibujar_gemas
        mov     eax, C_NOVA
        call    nova
        mov     ecx, 1                  ; dormir hasta la tecla
        mov     rax, [rbx + ConIn]
        lea     rdx, [rax + WaitForKey]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        mov     rcx, [rbx + ConIn]
        lea     rdx, [tecla]
        call    qword [rcx + ReadKeyStroke]

        ; aca falta borrar a Nova

        movzx   eax, word [tecla]
        cmp     eax, 1
        je      .arriba
        cmp     eax, 2
        je      .abajo
        cmp     eax, 3
        je      .derecha
        cmp     eax, 4
        je      .izquierda
        jmp     .listo
.arriba:
        sub     dword [nova_y], PASO
        jmp     .listo
.abajo:
        add     dword [nova_y], PASO
        jmp     .listo
.derecha:
        add     dword [nova_x], PASO
        jmp     .listo
.izquierda:
        sub     dword [nova_x], PASO
.listo:
        jmp     bucle

dibujar_gemas:
        sub     rsp, 8
        lea     r14, [gemas]
        mov     r15d, 3
.otra:
        cmp     dword [r14 + 8], 0      ; esta?
        je      .sigue
        mov     r8d, [r14]
        mov     r9d, [r14 + 4]
        mov     r10d, GEMA
        mov     r11d, GEMA
        mov     eax, C_GEMA
        call    caja
.sigue:
        add     r14, 12
        dec     r15d
        jnz     .otra
        add     rsp, 8
        ret

plaza:                                  ; el fondo
        mov     r8d, X0
        mov     r9d, Y0
        mov     r10d, ANCHO
        mov     r11d, ALTO
        mov     eax, C_PLAZA
        jmp     caja

nova:                                   ; EAX = color
        mov     r8d, [nova_x]
        mov     r9d, [nova_y]
        mov     r10d, NOVA
        mov     r11d, NOVA
        jmp     caja

section '.data' data readable writeable
align 8
cual    dq 0
tecla   dw 0, 0
nova_x  dd 628
nova_y  dd 398
gemas   dd 540, 342, 1                  ; x, y, 1 = esta
        dd 764, 310, 1
        dd 668, 526, 1

section '.reloc' fixups data readable discardable
```

#### Archivos
efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

pantalla.inc
```asm
; pantalla.inc - la pantalla de puntos. Va despues de efi.inc y se llama despues de abrir.
section '.gop' data readable writeable
gop      dq 0
fb       dq 0                           ; la direccion del primer punto
pps      dd 0                           ; cuantos puntos mide una fila en la memoria
gop_guid dd 09042A9DEh                  ; el nombre del GOP: 16 bytes que nadie mas usa
         dw 023DCh, 04A38h
         db 096h, 0FBh, 07Ah, 0DEh, 0D0h, 080h, 051h, 06Ah

section '.pinta' code executable readable

; abrir_pantalla: llena [fb] y [pps]
abrir_pantalla:
        sub     rsp, 40
        lea     rcx, [gop_guid]
        xor     edx, edx
        lea     r8, [gop]
        call    qword [r13 + LocateProtocol]
        mov     rax, [gop]
        mov     rax, [rax + 24]         ; Mode
        mov     rcx, [rax + 24]         ; FrameBufferBase
        mov     [fb], rcx
        mov     rcx, [rax + 8]          ; Info
        mov     ecx, [rcx + 32]         ; PixelsPerScanLine
        mov     [pps], ecx
        add     rsp, 40
        ret
```

pintar.inc
```asm
; pintar.inc - una caja de color. Va despues de pantalla.inc.
; R8D = x, R9D = y, R10D = ancho, R11D = alto, EAX = color
caja:
        push    rdi
        mov     edx, r9d                ; el primer punto: y * pps + x
        imul    edx, [pps]
        add     edx, r8d
        mov     rdi, [fb]
        lea     rdi, [rdi + rdx*4]
        mov     edx, r11d               ; cuantas filas faltan
.fila:
        push    rdi
        mov     ecx, r10d
        rep     stosd                   ; una fila entera
        pop     rdi
        mov     ecx, [pps]
        lea     rdi, [rdi + rcx*4]      ; el mismo lugar, una fila mas abajo
        dec     edx
        jnz     .fila
        pop     rdi
        ret
```

#### Entrada
```
tecla derecha
tecla derecha
tecla abajo
```

#### Estado esperado
```
punto 704 442 = 40E0E0h
punto 640 410 = 0C1830h
punto 704 410 = 0C1830h
```

#### Solución
```asm
include 'efi.inc'
include 'pantalla.inc'
include 'pintar.inc'

X0    = 320                             ; la plaza: donde empieza...
Y0    = 170
ANCHO = 640                             ; ...y cuanto mide
ALTO  = 480
NOVA  = 24                              ; el lado de Nova
GEMA  = 16                              ; el lado de una gema
PASO  = 32                              ; cuanto camina por tecla
C_PLAZA = 0C1830h                       ; azul noche
C_NOVA  = 40E0E0h                       ; celeste
C_GEMA  = 0FFB347h                      ; naranja

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla
        call    plaza
bucle:
        call    dibujar_gemas
        mov     eax, C_NOVA
        call    nova
        mov     ecx, 1                  ; dormir hasta la tecla
        mov     rax, [rbx + ConIn]
        lea     rdx, [rax + WaitForKey]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        mov     rcx, [rbx + ConIn]
        lea     rdx, [tecla]
        call    qword [rcx + ReadKeyStroke]

        mov     eax, C_PLAZA            ; borrarla de donde estaba
        call    nova

        movzx   eax, word [tecla]
        cmp     eax, 1
        je      .arriba
        cmp     eax, 2
        je      .abajo
        cmp     eax, 3
        je      .derecha
        cmp     eax, 4
        je      .izquierda
        jmp     .listo
.arriba:
        sub     dword [nova_y], PASO
        jmp     .listo
.abajo:
        add     dword [nova_y], PASO
        jmp     .listo
.derecha:
        add     dword [nova_x], PASO
        jmp     .listo
.izquierda:
        sub     dword [nova_x], PASO
.listo:
        jmp     bucle

dibujar_gemas:
        sub     rsp, 8
        lea     r14, [gemas]
        mov     r15d, 3
.otra:
        cmp     dword [r14 + 8], 0      ; esta?
        je      .sigue
        mov     r8d, [r14]
        mov     r9d, [r14 + 4]
        mov     r10d, GEMA
        mov     r11d, GEMA
        mov     eax, C_GEMA
        call    caja
.sigue:
        add     r14, 12
        dec     r15d
        jnz     .otra
        add     rsp, 8
        ret

plaza:                                  ; el fondo
        mov     r8d, X0
        mov     r9d, Y0
        mov     r10d, ANCHO
        mov     r11d, ALTO
        mov     eax, C_PLAZA
        jmp     caja

nova:                                   ; EAX = color
        mov     r8d, [nova_x]
        mov     r9d, [nova_y]
        mov     r10d, NOVA
        mov     r11d, NOVA
        jmp     caja

section '.data' data readable writeable
align 8
cual    dq 0
tecla   dw 0, 0
nova_x  dd 628
nova_y  dd 398
gemas   dd 540, 342, 1                  ; x, y, 1 = esta
        dd 764, 310, 1
        dd 668, 526, 1

section '.reloc' fixups data readable discardable
```

#### Al superarla
La luz camina limpita.

—¿Con qué la muevo? —pregunta Gheco.

—Con las flechas.

—¿Y **quién** les hace caso a las flechas?

Nova se señala. Ningún sistema. Ninguna biblioteca. Ella.

#### Imagen
- Un cuadradito celeste deja un camino de baba brillante, y Gheco lo mira al lado de un caracol de verdad.
- Kira, con los brazos cruzados y sonriendo, señala una pizarra con tres dibujos: goma, flecha, pincel.

### Micro-misión R05-N11-P4 · El borde del sueño

```meta
lugar: El ojo del Dragón
personajes: Nova del Despertar, Gheco
criatura: orc
carta: X0 + ANCHO − NOVA | hasta dónde puede llegar su esquina sin que se salga el cuerpo
recompensa: xp 35, oro 35
```

#### Escena
Nova camina, camina… y se sale de la plaza. Del otro lado no hay sueño: hay **memoria de nadie**. —¡Volvé, volvé, volvé! —grita Gheco.

#### Gheco sugiere
Escribir fuera de la pantalla es escribir en la memoria de otra cosa. Acá no hay sistema que te frene.

`limitar` recibe un lugar en `EAX`, el menor permitido en `ECX` y el mayor en `EDX`, y devuelve en `EAX` uno que valga. El menor ya está. El mayor es igual, pero al revés: si se pasó, queda en `EDX`. `jle` salta si es menor o igual.

El lugar de Nova es el de **su esquina de arriba a la izquierda**. Por eso el mayor es `ANCHO − NOVA`.

#### Desafío
Completá `limitar` y usala también para la altura.

#### Pasos
1. En `limitar`, borrá `; aca falta el otro borde` y dejá el `@@:`.
2. Al lado de `@@:` escribí `cmp     eax, edx`. Abajo, `jle     @f`, `mov     eax, edx`, y un `@@:` nuevo delante del `ret`.
3. Arriba, borrá `; aca falta lo mismo con la altura`.
4. Copiá los cinco renglones de arriba y cambiá: `nova_x` por `nova_y`, `X0` por `Y0` y `ANCHO` por `ALTO`.

#### Código inicial
```asm
include 'efi.inc'
include 'pantalla.inc'
include 'pintar.inc'

X0    = 320                             ; la plaza: donde empieza...
Y0    = 170
ANCHO = 640                             ; ...y cuanto mide
ALTO  = 480
NOVA  = 24                              ; el lado de Nova
GEMA  = 16                              ; el lado de una gema
PASO  = 32                              ; cuanto camina por tecla
C_PLAZA = 0C1830h                       ; azul noche
C_NOVA  = 40E0E0h                       ; celeste
C_GEMA  = 0FFB347h                      ; naranja

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla
        call    plaza
bucle:
        call    dibujar_gemas
        mov     eax, C_NOVA
        call    nova
        mov     ecx, 1                  ; dormir hasta la tecla
        mov     rax, [rbx + ConIn]
        lea     rdx, [rax + WaitForKey]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        mov     rcx, [rbx + ConIn]
        lea     rdx, [tecla]
        call    qword [rcx + ReadKeyStroke]

        mov     eax, C_PLAZA
        call    nova
        movzx   eax, word [tecla]
        cmp     eax, 1
        je      .arriba
        cmp     eax, 2
        je      .abajo
        cmp     eax, 3
        je      .derecha
        cmp     eax, 4
        je      .izquierda
        jmp     .listo
.arriba:
        sub     dword [nova_y], PASO
        jmp     .listo
.abajo:
        add     dword [nova_y], PASO
        jmp     .listo
.derecha:
        add     dword [nova_x], PASO
        jmp     .listo
.izquierda:
        sub     dword [nova_x], PASO
.listo:
        mov     eax, [nova_x]           ; que no se salga de costado
        mov     ecx, X0
        mov     edx, X0 + ANCHO - NOVA
        call    limitar
        mov     [nova_x], eax
        ; aca falta lo mismo con la altura
        jmp     bucle

limitar:                                ; EAX = lugar, ECX = el menor, EDX = el mayor
        cmp     eax, ecx
        jge     @f
        mov     eax, ecx
@@:     ; aca falta el otro borde
        ret

dibujar_gemas:
        sub     rsp, 8
        lea     r14, [gemas]
        mov     r15d, 3
.otra:
        cmp     dword [r14 + 8], 0      ; esta?
        je      .sigue
        mov     r8d, [r14]
        mov     r9d, [r14 + 4]
        mov     r10d, GEMA
        mov     r11d, GEMA
        mov     eax, C_GEMA
        call    caja
.sigue:
        add     r14, 12
        dec     r15d
        jnz     .otra
        add     rsp, 8
        ret

plaza:                                  ; el fondo
        mov     r8d, X0
        mov     r9d, Y0
        mov     r10d, ANCHO
        mov     r11d, ALTO
        mov     eax, C_PLAZA
        jmp     caja

nova:                                   ; EAX = color
        mov     r8d, [nova_x]
        mov     r9d, [nova_y]
        mov     r10d, NOVA
        mov     r11d, NOVA
        jmp     caja

section '.data' data readable writeable
align 8
cual    dq 0
tecla   dw 0, 0
nova_x  dd 628
nova_y  dd 398
gemas   dd 540, 342, 1                  ; x, y, 1 = esta
        dd 764, 310, 1
        dd 668, 526, 1

section '.reloc' fixups data readable discardable
```

#### Archivos
efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

pantalla.inc
```asm
; pantalla.inc - la pantalla de puntos. Va despues de efi.inc y se llama despues de abrir.
section '.gop' data readable writeable
gop      dq 0
fb       dq 0                           ; la direccion del primer punto
pps      dd 0                           ; cuantos puntos mide una fila en la memoria
gop_guid dd 09042A9DEh                  ; el nombre del GOP: 16 bytes que nadie mas usa
         dw 023DCh, 04A38h
         db 096h, 0FBh, 07Ah, 0DEh, 0D0h, 080h, 051h, 06Ah

section '.pinta' code executable readable

; abrir_pantalla: llena [fb] y [pps]
abrir_pantalla:
        sub     rsp, 40
        lea     rcx, [gop_guid]
        xor     edx, edx
        lea     r8, [gop]
        call    qword [r13 + LocateProtocol]
        mov     rax, [gop]
        mov     rax, [rax + 24]         ; Mode
        mov     rcx, [rax + 24]         ; FrameBufferBase
        mov     [fb], rcx
        mov     rcx, [rax + 8]          ; Info
        mov     ecx, [rcx + 32]         ; PixelsPerScanLine
        mov     [pps], ecx
        add     rsp, 40
        ret
```

pintar.inc
```asm
; pintar.inc - una caja de color. Va despues de pantalla.inc.
; R8D = x, R9D = y, R10D = ancho, R11D = alto, EAX = color
caja:
        push    rdi
        mov     edx, r9d                ; el primer punto: y * pps + x
        imul    edx, [pps]
        add     edx, r8d
        mov     rdi, [fb]
        lea     rdi, [rdi + rdx*4]
        mov     edx, r11d               ; cuantas filas faltan
.fila:
        push    rdi
        mov     ecx, r10d
        rep     stosd                   ; una fila entera
        pop     rdi
        mov     ecx, [pps]
        lea     rdi, [rdi + rcx*4]      ; el mismo lugar, una fila mas abajo
        dec     edx
        jnz     .fila
        pop     rdi
        ret
```

#### Entrada
```
tecla arriba
tecla arriba
tecla arriba
tecla arriba
tecla arriba
tecla arriba
tecla arriba
tecla arriba
tecla arriba
tecla derecha
tecla derecha
tecla derecha
tecla derecha
tecla derecha
tecla derecha
tecla derecha
tecla derecha
tecla derecha
tecla derecha
```

#### Estado esperado
```
punto 948 182 = 40E0E0h
punto 970 182 = 000000h
punto 948 160 = 000000h
```

#### Solución
```asm
include 'efi.inc'
include 'pantalla.inc'
include 'pintar.inc'

X0    = 320                             ; la plaza: donde empieza...
Y0    = 170
ANCHO = 640                             ; ...y cuanto mide
ALTO  = 480
NOVA  = 24                              ; el lado de Nova
GEMA  = 16                              ; el lado de una gema
PASO  = 32                              ; cuanto camina por tecla
C_PLAZA = 0C1830h                       ; azul noche
C_NOVA  = 40E0E0h                       ; celeste
C_GEMA  = 0FFB347h                      ; naranja

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla
        call    plaza
bucle:
        call    dibujar_gemas
        mov     eax, C_NOVA
        call    nova
        mov     ecx, 1                  ; dormir hasta la tecla
        mov     rax, [rbx + ConIn]
        lea     rdx, [rax + WaitForKey]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        mov     rcx, [rbx + ConIn]
        lea     rdx, [tecla]
        call    qword [rcx + ReadKeyStroke]

        mov     eax, C_PLAZA
        call    nova
        movzx   eax, word [tecla]
        cmp     eax, 1
        je      .arriba
        cmp     eax, 2
        je      .abajo
        cmp     eax, 3
        je      .derecha
        cmp     eax, 4
        je      .izquierda
        jmp     .listo
.arriba:
        sub     dword [nova_y], PASO
        jmp     .listo
.abajo:
        add     dword [nova_y], PASO
        jmp     .listo
.derecha:
        add     dword [nova_x], PASO
        jmp     .listo
.izquierda:
        sub     dword [nova_x], PASO
.listo:
        mov     eax, [nova_x]           ; que no se salga de costado
        mov     ecx, X0
        mov     edx, X0 + ANCHO - NOVA
        call    limitar
        mov     [nova_x], eax
        mov     eax, [nova_y]           ; ni para arriba o para abajo
        mov     ecx, Y0
        mov     edx, Y0 + ALTO - NOVA
        call    limitar
        mov     [nova_y], eax
        jmp     bucle

limitar:                                ; EAX = lugar, ECX = el menor, EDX = el mayor
        cmp     eax, ecx
        jge     @f
        mov     eax, ecx
@@:     cmp     eax, edx
        jle     @f
        mov     eax, edx
@@:     ret

dibujar_gemas:
        sub     rsp, 8
        lea     r14, [gemas]
        mov     r15d, 3
.otra:
        cmp     dword [r14 + 8], 0      ; esta?
        je      .sigue
        mov     r8d, [r14]
        mov     r9d, [r14 + 4]
        mov     r10d, GEMA
        mov     r11d, GEMA
        mov     eax, C_GEMA
        call    caja
.sigue:
        add     r14, 12
        dec     r15d
        jnz     .otra
        add     rsp, 8
        ret

plaza:                                  ; el fondo
        mov     r8d, X0
        mov     r9d, Y0
        mov     r10d, ANCHO
        mov     r11d, ALTO
        mov     eax, C_PLAZA
        jmp     caja

nova:                                   ; EAX = color
        mov     r8d, [nova_x]
        mov     r9d, [nova_y]
        mov     r10d, NOVA
        mov     r11d, NOVA
        jmp     caja

section '.data' data readable writeable
align 8
cual    dq 0
tecla   dw 0, 0
nova_x  dd 628
nova_y  dd 398
gemas   dd 540, 342, 1                  ; x, y, 1 = esta
        dd 764, 310, 1
        dd 668, 526, 1

section '.reloc' fixups data readable discardable
```

#### Al superarla
Nova llega al borde y ahí se queda, por más que empujen la flecha.

—Los sueños también tienen paredes —dice—. Por suerte.

#### Imagen
- Un cuadradito celeste apoyado contra el borde de la plaza; más allá, solo oscuridad con números sueltos.
- Gheco tira de la mano de Nova para que no se caiga por el borde de un sueño.

### Micro-misión R05-N11-P5 · Tocar una luz

```meta
lugar: El ojo del Dragón
personajes: Nova del Despertar, Gheco
criatura: ogre
carta: dx² + dy² ≤ cerca² | la distancia, sin raíz cuadrada: se comparan los cuadrados
recompensa: xp 35, oro 35
```

#### Escena
Nova pasa por encima de la gema y la gema ni se entera. —Es que nadie le preguntó **si está cerca** —dice Gheco.

#### Gheco sugiere
La distancia entre dos puntos es la de Pitágoras: `dx² + dy² = distancia²`. No hace falta la raíz: si `distancia²` es menor que `cerca²`, también lo es sin el cuadrado.

Las dos partes ya están al cuadrado: la de costado en `EAX` y la otra en `ECX`. Falta sumarlas y compararlas con `CERCA * CERCA`, que lo multiplica fasm al armar.

Como un número al cuadrado nunca es negativo, sirve `ja`.

#### Desafío
Sumá las dos partes y comparalas con la distancia que cuenta como tocar.

#### Pasos
1. Ejecutá: por más que pases, no se junta.
2. Cambiá `cmp     eax, 0` por `add     eax, ecx`.
3. Abajo, escribí `cmp     eax, CERCA * CERCA`.

#### Código inicial
```asm
include 'efi.inc'
include 'pantalla.inc'
include 'pintar.inc'

X0    = 320                             ; la plaza: donde empieza...
Y0    = 170
ANCHO = 640                             ; ...y cuanto mide
ALTO  = 480
NOVA  = 24                              ; el lado de Nova
GEMA  = 16                              ; el lado de una gema
PASO  = 32                              ; cuanto camina por tecla
C_PLAZA = 0C1830h                       ; azul noche
C_NOVA  = 40E0E0h                       ; celeste
C_GEMA  = 0FFB347h                      ; naranja
CERCA = 24                              ; a esta distancia se toca

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla
        call    plaza
bucle:
        call    dibujar_gemas
        mov     eax, C_NOVA
        call    nova
        mov     ecx, 1                  ; dormir hasta la tecla
        mov     rax, [rbx + ConIn]
        lea     rdx, [rax + WaitForKey]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        mov     rcx, [rbx + ConIn]
        lea     rdx, [tecla]
        call    qword [rcx + ReadKeyStroke]

        mov     eax, C_PLAZA
        call    nova
        movzx   eax, word [tecla]
        cmp     eax, 1
        je      .arriba
        cmp     eax, 2
        je      .abajo
        cmp     eax, 3
        je      .derecha
        cmp     eax, 4
        je      .izquierda
        jmp     .listo
.arriba:
        sub     dword [nova_y], PASO
        jmp     .listo
.abajo:
        add     dword [nova_y], PASO
        jmp     .listo
.derecha:
        add     dword [nova_x], PASO
        jmp     .listo
.izquierda:
        sub     dword [nova_x], PASO
.listo:
        mov     eax, [nova_x]
        mov     ecx, X0
        mov     edx, X0 + ANCHO - NOVA
        call    limitar
        mov     [nova_x], eax
        mov     eax, [nova_y]
        mov     ecx, Y0
        mov     edx, Y0 + ALTO - NOVA
        call    limitar
        mov     [nova_y], eax
        call    juntar
        jmp     bucle

juntar:                                 ; la gema que Nova toque, se va
        lea     r14, [gemas]
        mov     r15d, 3
.otra:
        cmp     dword [r14 + 8], 0
        je      .sigue
        mov     eax, [r14]              ; de centro a centro, de costado
        add     eax, GEMA / 2 - NOVA / 2
        sub     eax, [nova_x]
        imul    eax, eax
        mov     ecx, [r14 + 4]          ; y para arriba o para abajo
        add     ecx, GEMA / 2 - NOVA / 2
        sub     ecx, [nova_y]
        imul    ecx, ecx
        cmp     eax, 0                  ; aca falta la cuenta
        ja      .sigue
        mov     dword [r14 + 8], 0      ; ya no esta
        inc     dword [juntadas]
        mov     r8d, [r14]              ; borrarla de la plaza
        mov     r9d, [r14 + 4]
        mov     r10d, GEMA
        mov     r11d, GEMA
        mov     eax, C_PLAZA
        call    caja
.sigue:
        add     r14, 12
        dec     r15d
        jnz     .otra
        ret

limitar:                                ; EAX = lugar, ECX = el menor, EDX = el mayor
        cmp     eax, ecx
        jge     @f
        mov     eax, ecx
@@:     cmp     eax, edx
        jle     @f
        mov     eax, edx
@@:     ret

dibujar_gemas:
        sub     rsp, 8
        lea     r14, [gemas]
        mov     r15d, 3
.otra:
        cmp     dword [r14 + 8], 0      ; esta?
        je      .sigue
        mov     r8d, [r14]
        mov     r9d, [r14 + 4]
        mov     r10d, GEMA
        mov     r11d, GEMA
        mov     eax, C_GEMA
        call    caja
.sigue:
        add     r14, 12
        dec     r15d
        jnz     .otra
        add     rsp, 8
        ret

plaza:                                  ; el fondo
        mov     r8d, X0
        mov     r9d, Y0
        mov     r10d, ANCHO
        mov     r11d, ALTO
        mov     eax, C_PLAZA
        jmp     caja

nova:                                   ; EAX = color
        mov     r8d, [nova_x]
        mov     r9d, [nova_y]
        mov     r10d, NOVA
        mov     r11d, NOVA
        jmp     caja

section '.data' data readable writeable
align 8
cual    dq 0
tecla   dw 0, 0
nova_x  dd 628
nova_y  dd 398
gemas   dd 540, 342, 1                  ; x, y, 1 = esta
        dd 764, 310, 1
        dd 668, 526, 1
juntadas dd 0

section '.reloc' fixups data readable discardable
```

#### Archivos
efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

pantalla.inc
```asm
; pantalla.inc - la pantalla de puntos. Va despues de efi.inc y se llama despues de abrir.
section '.gop' data readable writeable
gop      dq 0
fb       dq 0                           ; la direccion del primer punto
pps      dd 0                           ; cuantos puntos mide una fila en la memoria
gop_guid dd 09042A9DEh                  ; el nombre del GOP: 16 bytes que nadie mas usa
         dw 023DCh, 04A38h
         db 096h, 0FBh, 07Ah, 0DEh, 0D0h, 080h, 051h, 06Ah

section '.pinta' code executable readable

; abrir_pantalla: llena [fb] y [pps]
abrir_pantalla:
        sub     rsp, 40
        lea     rcx, [gop_guid]
        xor     edx, edx
        lea     r8, [gop]
        call    qword [r13 + LocateProtocol]
        mov     rax, [gop]
        mov     rax, [rax + 24]         ; Mode
        mov     rcx, [rax + 24]         ; FrameBufferBase
        mov     [fb], rcx
        mov     rcx, [rax + 8]          ; Info
        mov     ecx, [rcx + 32]         ; PixelsPerScanLine
        mov     [pps], ecx
        add     rsp, 40
        ret
```

pintar.inc
```asm
; pintar.inc - una caja de color. Va despues de pantalla.inc.
; R8D = x, R9D = y, R10D = ancho, R11D = alto, EAX = color
caja:
        push    rdi
        mov     edx, r9d                ; el primer punto: y * pps + x
        imul    edx, [pps]
        add     edx, r8d
        mov     rdi, [fb]
        lea     rdi, [rdi + rdx*4]
        mov     edx, r11d               ; cuantas filas faltan
.fila:
        push    rdi
        mov     ecx, r10d
        rep     stosd                   ; una fila entera
        pop     rdi
        mov     ecx, [pps]
        lea     rdi, [rdi + rcx*4]      ; el mismo lugar, una fila mas abajo
        dec     edx
        jnz     .fila
        pop     rdi
        ret
```

#### Entrada
```
tecla izquierda
tecla arriba
tecla izquierda
tecla arriba
tecla izquierda
tecla abajo
```

#### Estado esperado
```
punto 555 357 = 0C1830h
punto 544 378 = 40E0E0h
dword [juntadas] = 1
```

#### Solución
```asm
include 'efi.inc'
include 'pantalla.inc'
include 'pintar.inc'

X0    = 320                             ; la plaza: donde empieza...
Y0    = 170
ANCHO = 640                             ; ...y cuanto mide
ALTO  = 480
NOVA  = 24                              ; el lado de Nova
GEMA  = 16                              ; el lado de una gema
PASO  = 32                              ; cuanto camina por tecla
C_PLAZA = 0C1830h                       ; azul noche
C_NOVA  = 40E0E0h                       ; celeste
C_GEMA  = 0FFB347h                      ; naranja
CERCA = 24                              ; a esta distancia se toca

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla
        call    plaza
bucle:
        call    dibujar_gemas
        mov     eax, C_NOVA
        call    nova
        mov     ecx, 1                  ; dormir hasta la tecla
        mov     rax, [rbx + ConIn]
        lea     rdx, [rax + WaitForKey]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        mov     rcx, [rbx + ConIn]
        lea     rdx, [tecla]
        call    qword [rcx + ReadKeyStroke]

        mov     eax, C_PLAZA
        call    nova
        movzx   eax, word [tecla]
        cmp     eax, 1
        je      .arriba
        cmp     eax, 2
        je      .abajo
        cmp     eax, 3
        je      .derecha
        cmp     eax, 4
        je      .izquierda
        jmp     .listo
.arriba:
        sub     dword [nova_y], PASO
        jmp     .listo
.abajo:
        add     dword [nova_y], PASO
        jmp     .listo
.derecha:
        add     dword [nova_x], PASO
        jmp     .listo
.izquierda:
        sub     dword [nova_x], PASO
.listo:
        mov     eax, [nova_x]
        mov     ecx, X0
        mov     edx, X0 + ANCHO - NOVA
        call    limitar
        mov     [nova_x], eax
        mov     eax, [nova_y]
        mov     ecx, Y0
        mov     edx, Y0 + ALTO - NOVA
        call    limitar
        mov     [nova_y], eax
        call    juntar
        jmp     bucle

juntar:                                 ; la gema que Nova toque, se va
        lea     r14, [gemas]
        mov     r15d, 3
.otra:
        cmp     dword [r14 + 8], 0
        je      .sigue
        mov     eax, [r14]              ; de centro a centro, de costado
        add     eax, GEMA / 2 - NOVA / 2
        sub     eax, [nova_x]
        imul    eax, eax
        mov     ecx, [r14 + 4]          ; y para arriba o para abajo
        add     ecx, GEMA / 2 - NOVA / 2
        sub     ecx, [nova_y]
        imul    ecx, ecx
        add     eax, ecx                ; la distancia, al cuadrado
        cmp     eax, CERCA * CERCA
        ja      .sigue
        mov     dword [r14 + 8], 0      ; ya no esta
        inc     dword [juntadas]
        mov     r8d, [r14]              ; borrarla de la plaza
        mov     r9d, [r14 + 4]
        mov     r10d, GEMA
        mov     r11d, GEMA
        mov     eax, C_PLAZA
        call    caja
.sigue:
        add     r14, 12
        dec     r15d
        jnz     .otra
        ret

limitar:                                ; EAX = lugar, ECX = el menor, EDX = el mayor
        cmp     eax, ecx
        jge     @f
        mov     eax, ecx
@@:     cmp     eax, edx
        jle     @f
        mov     eax, edx
@@:     ret

dibujar_gemas:
        sub     rsp, 8
        lea     r14, [gemas]
        mov     r15d, 3
.otra:
        cmp     dword [r14 + 8], 0      ; esta?
        je      .sigue
        mov     r8d, [r14]
        mov     r9d, [r14 + 4]
        mov     r10d, GEMA
        mov     r11d, GEMA
        mov     eax, C_GEMA
        call    caja
.sigue:
        add     r14, 12
        dec     r15d
        jnz     .otra
        add     rsp, 8
        ret

plaza:                                  ; el fondo
        mov     r8d, X0
        mov     r9d, Y0
        mov     r10d, ANCHO
        mov     r11d, ALTO
        mov     eax, C_PLAZA
        jmp     caja

nova:                                   ; EAX = color
        mov     r8d, [nova_x]
        mov     r9d, [nova_y]
        mov     r10d, NOVA
        mov     r11d, NOVA
        jmp     caja

section '.data' data readable writeable
align 8
cual    dq 0
tecla   dw 0, 0
nova_x  dd 628
nova_y  dd 398
gemas   dd 540, 342, 1                  ; x, y, 1 = esta
        dd 764, 310, 1
        dd 668, 526, 1
juntadas dd 0

section '.reloc' fixups data readable discardable
```

#### Al superarla
La gema se deshace en chispas naranjas, y las chispas atraviesan el vidrio.

El párpado sube. **Un milímetro.** Por la rendija sale una luz tan fuerte que los tres se tapan los ojos.

#### Imagen
- Una gema de luz se deshace en chispas que atraviesan el vidrio hacia el Dragón.
- El párpado gigante del Dragón apenas entreabierto, con una línea de luz naranja intensa.

### Micro-misión R05-N11-P6 · Faltan dos, falta una

```meta
lugar: El ojo del Dragón
personajes: Nova del Despertar, Kira, Gheco
criatura: ogre
carta: add eax, '0' | del número a su letra: el 3 pasa a ser el carácter «3»
recompensa: xp 40, oro 40
```

#### Escena
—¿Cuántas faltan? —pregunta Gheco. —Dos. —¿Y ahora? —Dos. —¿Y ahora? —Kira le pone un cartel **arriba de la plaza**, para no volver a contestar.

#### Gheco sugiere
Un número para mostrar tiene que ser una letra. Los caracteres del `0` al `9` están seguidos, así que alcanza con sumar `'0'`. Como el firmware lee letras de 2 bytes, se guarda `AX` y no `AL`.

El marcador se escribe siempre en el mismo lugar: la cifra nueva cae arriba de la vieja.

Y el juego tiene que terminar: cuando `juntadas` llega a 3, salta a `gano`.

#### Desafío
Mostrá cuántas faltan y terminá cuando estén las tres.

#### Pasos
1. En `marcador`, borrá `; aca falta hacerlo letra`.
2. Escribí `add     eax, '0'` y, abajo, `mov     [cifra], ax`.
3. En el bucle, borrá `; aca falta preguntar si estan las tres`.
4. Escribí `cmp     dword [juntadas], 3` y, abajo, `je      gano`.

#### Código inicial
```asm
include 'efi.inc'
include 'pantalla.inc'
include 'pintar.inc'

X0    = 320                             ; la plaza: donde empieza...
Y0    = 170
ANCHO = 640                             ; ...y cuanto mide
ALTO  = 480
NOVA  = 24                              ; el lado de Nova
GEMA  = 16                              ; el lado de una gema
PASO  = 32                              ; cuanto camina por tecla
C_PLAZA = 0C1830h                       ; azul noche
C_NOVA  = 40E0E0h                       ; celeste
C_GEMA  = 0FFB347h                      ; naranja
CERCA = 24                              ; a esta distancia se toca

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla
        call    plaza
bucle:
        call    marcador
        call    dibujar_gemas
        mov     eax, C_NOVA
        call    nova
        ; aca falta preguntar si estan las tres
        mov     ecx, 1                  ; dormir hasta la tecla
        mov     rax, [rbx + ConIn]
        lea     rdx, [rax + WaitForKey]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        mov     rcx, [rbx + ConIn]
        lea     rdx, [tecla]
        call    qword [rcx + ReadKeyStroke]

        mov     eax, C_PLAZA
        call    nova
        movzx   eax, word [tecla]
        cmp     eax, 1
        je      .arriba
        cmp     eax, 2
        je      .abajo
        cmp     eax, 3
        je      .derecha
        cmp     eax, 4
        je      .izquierda
        jmp     .listo
.arriba:
        sub     dword [nova_y], PASO
        jmp     .listo
.abajo:
        add     dword [nova_y], PASO
        jmp     .listo
.derecha:
        add     dword [nova_x], PASO
        jmp     .listo
.izquierda:
        sub     dword [nova_x], PASO
.listo:
        mov     eax, [nova_x]
        mov     ecx, X0
        mov     edx, X0 + ANCHO - NOVA
        call    limitar
        mov     [nova_x], eax
        mov     eax, [nova_y]
        mov     ecx, Y0
        mov     edx, Y0 + ALTO - NOVA
        call    limitar
        mov     [nova_y], eax
        call    juntar
        jmp     bucle
gano:
        mov     rcx, r12
        mov     edx, 40
        mov     r8d, 30
        call    qword [r12 + SetCursorPosition]
        lea     rdx, [texto]
        call    escribir
fin:
        jmp     fin

marcador:                               ; las que faltan, arriba de la plaza
        sub     rsp, 40
        mov     rcx, r12
        mov     edx, 45
        mov     r8d, 1
        call    qword [r12 + SetCursorPosition]
        mov     eax, 3
        sub     eax, [juntadas]
        ; aca falta hacerlo letra
        lea     rdx, [faltan]
        call    escribir
        add     rsp, 40
        ret

juntar:                                 ; la gema que Nova toque, se va
        lea     r14, [gemas]
        mov     r15d, 3
.otra:
        cmp     dword [r14 + 8], 0
        je      .sigue
        mov     eax, [r14]              ; de centro a centro, de costado
        add     eax, GEMA / 2 - NOVA / 2
        sub     eax, [nova_x]
        imul    eax, eax
        mov     ecx, [r14 + 4]          ; y para arriba o para abajo
        add     ecx, GEMA / 2 - NOVA / 2
        sub     ecx, [nova_y]
        imul    ecx, ecx
        add     eax, ecx                ; la distancia, al cuadrado
        cmp     eax, CERCA * CERCA
        ja      .sigue
        mov     dword [r14 + 8], 0      ; ya no esta
        inc     dword [juntadas]
        mov     r8d, [r14]              ; borrarla de la plaza
        mov     r9d, [r14 + 4]
        mov     r10d, GEMA
        mov     r11d, GEMA
        mov     eax, C_PLAZA
        call    caja
.sigue:
        add     r14, 12
        dec     r15d
        jnz     .otra
        ret

limitar:                                ; EAX = lugar, ECX = el menor, EDX = el mayor
        cmp     eax, ecx
        jge     @f
        mov     eax, ecx
@@:     cmp     eax, edx
        jle     @f
        mov     eax, edx
@@:     ret

dibujar_gemas:
        sub     rsp, 8
        lea     r14, [gemas]
        mov     r15d, 3
.otra:
        cmp     dword [r14 + 8], 0      ; esta?
        je      .sigue
        mov     r8d, [r14]
        mov     r9d, [r14 + 4]
        mov     r10d, GEMA
        mov     r11d, GEMA
        mov     eax, C_GEMA
        call    caja
.sigue:
        add     r14, 12
        dec     r15d
        jnz     .otra
        add     rsp, 8
        ret

plaza:                                  ; el fondo
        mov     r8d, X0
        mov     r9d, Y0
        mov     r10d, ANCHO
        mov     r11d, ALTO
        mov     eax, C_PLAZA
        jmp     caja

nova:                                   ; EAX = color
        mov     r8d, [nova_x]
        mov     r9d, [nova_y]
        mov     r10d, NOVA
        mov     r11d, NOVA
        jmp     caja

section '.data' data readable writeable
align 8
cual    dq 0
tecla   dw 0, 0
nova_x  dd 628
nova_y  dd 398
gemas   dd 540, 342, 1                  ; x, y, 1 = esta
        dd 764, 310, 1
        dd 668, 526, 1
juntadas dd 0
faltan  du 'Faltan '
cifra   du '3', 0
texto   du 'El Dragon abre un ojo.', 0

section '.reloc' fixups data readable discardable
```

#### Archivos
efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

pantalla.inc
```asm
; pantalla.inc - la pantalla de puntos. Va despues de efi.inc y se llama despues de abrir.
section '.gop' data readable writeable
gop      dq 0
fb       dq 0                           ; la direccion del primer punto
pps      dd 0                           ; cuantos puntos mide una fila en la memoria
gop_guid dd 09042A9DEh                  ; el nombre del GOP: 16 bytes que nadie mas usa
         dw 023DCh, 04A38h
         db 096h, 0FBh, 07Ah, 0DEh, 0D0h, 080h, 051h, 06Ah

section '.pinta' code executable readable

; abrir_pantalla: llena [fb] y [pps]
abrir_pantalla:
        sub     rsp, 40
        lea     rcx, [gop_guid]
        xor     edx, edx
        lea     r8, [gop]
        call    qword [r13 + LocateProtocol]
        mov     rax, [gop]
        mov     rax, [rax + 24]         ; Mode
        mov     rcx, [rax + 24]         ; FrameBufferBase
        mov     [fb], rcx
        mov     rcx, [rax + 8]          ; Info
        mov     ecx, [rcx + 32]         ; PixelsPerScanLine
        mov     [pps], ecx
        add     rsp, 40
        ret
```

pintar.inc
```asm
; pintar.inc - una caja de color. Va despues de pantalla.inc.
; R8D = x, R9D = y, R10D = ancho, R11D = alto, EAX = color
caja:
        push    rdi
        mov     edx, r9d                ; el primer punto: y * pps + x
        imul    edx, [pps]
        add     edx, r8d
        mov     rdi, [fb]
        lea     rdi, [rdi + rdx*4]
        mov     edx, r11d               ; cuantas filas faltan
.fila:
        push    rdi
        mov     ecx, r10d
        rep     stosd                   ; una fila entera
        pop     rdi
        mov     ecx, [pps]
        lea     rdi, [rdi + rcx*4]      ; el mismo lugar, una fila mas abajo
        dec     edx
        jnz     .fila
        pop     rdi
        ret
```

#### Entrada
```
tecla izquierda
tecla arriba
tecla izquierda
tecla arriba
tecla izquierda
tecla derecha
tecla derecha
tecla derecha
tecla derecha
tecla derecha
tecla derecha
tecla derecha
tecla arriba
tecla abajo
tecla abajo
tecla abajo
tecla abajo
tecla abajo
tecla abajo
tecla abajo
tecla izquierda
tecla izquierda
tecla izquierda
```

#### Salida esperada
```

                                             Faltan 0




























                                        El Dragon abre un ojo.
```

#### Estado esperado
```
dword [juntadas] = 3
```

#### Solución
```asm
include 'efi.inc'
include 'pantalla.inc'
include 'pintar.inc'

X0    = 320                             ; la plaza: donde empieza...
Y0    = 170
ANCHO = 640                             ; ...y cuanto mide
ALTO  = 480
NOVA  = 24                              ; el lado de Nova
GEMA  = 16                              ; el lado de una gema
PASO  = 32                              ; cuanto camina por tecla
C_PLAZA = 0C1830h                       ; azul noche
C_NOVA  = 40E0E0h                       ; celeste
C_GEMA  = 0FFB347h                      ; naranja
CERCA = 24                              ; a esta distancia se toca

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla
        call    plaza
bucle:
        call    marcador
        call    dibujar_gemas
        mov     eax, C_NOVA
        call    nova
        cmp     dword [juntadas], 3
        je      gano
        mov     ecx, 1                  ; dormir hasta la tecla
        mov     rax, [rbx + ConIn]
        lea     rdx, [rax + WaitForKey]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        mov     rcx, [rbx + ConIn]
        lea     rdx, [tecla]
        call    qword [rcx + ReadKeyStroke]

        mov     eax, C_PLAZA
        call    nova
        movzx   eax, word [tecla]
        cmp     eax, 1
        je      .arriba
        cmp     eax, 2
        je      .abajo
        cmp     eax, 3
        je      .derecha
        cmp     eax, 4
        je      .izquierda
        jmp     .listo
.arriba:
        sub     dword [nova_y], PASO
        jmp     .listo
.abajo:
        add     dword [nova_y], PASO
        jmp     .listo
.derecha:
        add     dword [nova_x], PASO
        jmp     .listo
.izquierda:
        sub     dword [nova_x], PASO
.listo:
        mov     eax, [nova_x]
        mov     ecx, X0
        mov     edx, X0 + ANCHO - NOVA
        call    limitar
        mov     [nova_x], eax
        mov     eax, [nova_y]
        mov     ecx, Y0
        mov     edx, Y0 + ALTO - NOVA
        call    limitar
        mov     [nova_y], eax
        call    juntar
        jmp     bucle
gano:
        mov     rcx, r12
        mov     edx, 40
        mov     r8d, 30
        call    qword [r12 + SetCursorPosition]
        lea     rdx, [texto]
        call    escribir
fin:
        jmp     fin

marcador:                               ; las que faltan, arriba de la plaza
        sub     rsp, 40
        mov     rcx, r12
        mov     edx, 45
        mov     r8d, 1
        call    qword [r12 + SetCursorPosition]
        mov     eax, 3
        sub     eax, [juntadas]
        add     eax, '0'
        mov     [cifra], ax
        lea     rdx, [faltan]
        call    escribir
        add     rsp, 40
        ret

juntar:                                 ; la gema que Nova toque, se va
        lea     r14, [gemas]
        mov     r15d, 3
.otra:
        cmp     dword [r14 + 8], 0
        je      .sigue
        mov     eax, [r14]              ; de centro a centro, de costado
        add     eax, GEMA / 2 - NOVA / 2
        sub     eax, [nova_x]
        imul    eax, eax
        mov     ecx, [r14 + 4]          ; y para arriba o para abajo
        add     ecx, GEMA / 2 - NOVA / 2
        sub     ecx, [nova_y]
        imul    ecx, ecx
        add     eax, ecx                ; la distancia, al cuadrado
        cmp     eax, CERCA * CERCA
        ja      .sigue
        mov     dword [r14 + 8], 0      ; ya no esta
        inc     dword [juntadas]
        mov     r8d, [r14]              ; borrarla de la plaza
        mov     r9d, [r14 + 4]
        mov     r10d, GEMA
        mov     r11d, GEMA
        mov     eax, C_PLAZA
        call    caja
.sigue:
        add     r14, 12
        dec     r15d
        jnz     .otra
        ret

limitar:                                ; EAX = lugar, ECX = el menor, EDX = el mayor
        cmp     eax, ecx
        jge     @f
        mov     eax, ecx
@@:     cmp     eax, edx
        jle     @f
        mov     eax, edx
@@:     ret

dibujar_gemas:
        sub     rsp, 8
        lea     r14, [gemas]
        mov     r15d, 3
.otra:
        cmp     dword [r14 + 8], 0      ; esta?
        je      .sigue
        mov     r8d, [r14]
        mov     r9d, [r14 + 4]
        mov     r10d, GEMA
        mov     r11d, GEMA
        mov     eax, C_GEMA
        call    caja
.sigue:
        add     r14, 12
        dec     r15d
        jnz     .otra
        add     rsp, 8
        ret

plaza:                                  ; el fondo
        mov     r8d, X0
        mov     r9d, Y0
        mov     r10d, ANCHO
        mov     r11d, ALTO
        mov     eax, C_PLAZA
        jmp     caja

nova:                                   ; EAX = color
        mov     r8d, [nova_x]
        mov     r9d, [nova_y]
        mov     r10d, NOVA
        mov     r11d, NOVA
        jmp     caja

section '.data' data readable writeable
align 8
cual    dq 0
tecla   dw 0, 0
nova_x  dd 628
nova_y  dd 398
gemas   dd 540, 342, 1                  ; x, y, 1 = esta
        dd 764, 310, 1
        dd 668, 526, 1
juntadas dd 0
faltan  du 'Faltan '
cifra   du '3', 0
texto   du 'El Dragon abre un ojo.', 0

section '.reloc' fixups data readable discardable
```

#### Al superarla
Dos… una… **ninguna**.

Un ojo del tamaño de una plaza se abre detrás del vidrio. Es dorado. Tiene un amanecer adentro.

Las mira. Parpadea. Y **se vuelve a cerrar**.

—*…cinco minutitos…*

—¡NO! —dicen los tres a la vez.

#### Imagen
- Un ojo inmenso y dorado de dragón, con un amanecer reflejado adentro, mira a tres figuritas diminutas.
- Nova, Kira y Gheco, con cara de horror cómico, ven que el ojo se vuelve a cerrar.

### Micro-misión R05-N11-P7 · La nube de sueño

```meta
lugar: El ojo del Dragón
personajes: Nova del Despertar, Gheco, Kira
criatura: ogre
carta: dos cajas NO se tocan si una está toda a un lado de la otra | cuatro preguntas
recompensa: xp 45, oro 45
```

#### Escena
El Dragón **bosteza**. Del bostezo sale una nube violeta, blandita, que se pone a pasear por la plaza. Gheco la toca con un dedo y se queda dormido parado.

#### Gheco sugiere
La nube la mueve el reloj; a Nova, las teclas. Los dos eventos están en la misma lista, como en el nodo del teclado.

Si la nube la toca, a Nova le da sueño y vuelve al centro. ¿Cómo se sabe si dos cajas se tocan? Es más fácil preguntar cuándo **no**:
1. Nova está toda arriba;
2. toda abajo;
3. toda a la izquierda;
4. **toda a la derecha**: su lugar es mayor o igual que donde termina la nube, `nube_x + NUBE_A`.

Si ninguna se cumple, se tocan. Falta la última.

#### Desafío
Escribí la cuarta pregunta: ¿Nova está toda a la derecha de la nube?

#### Pasos
1. Ejecutá: Nova atraviesa la nube como si nada.
2. Cambiá `cmp     eax, eax` por `mov     eax, [nube_x]`.
3. Abajo, `add     eax, NUBE_A`: donde termina la nube.
4. Abajo, `cmp     [nova_x], eax`. El `jge` ya está.

#### Código inicial
```asm
include 'efi.inc'
include 'pantalla.inc'
include 'pintar.inc'

X0    = 320                             ; la plaza: donde empieza...
Y0    = 170
ANCHO = 640                             ; ...y cuanto mide
ALTO  = 480
NOVA  = 24                              ; el lado de Nova
GEMA  = 16                              ; el lado de una gema
PASO  = 32                              ; cuanto camina por tecla
C_PLAZA = 0C1830h                       ; azul noche
C_NOVA  = 40E0E0h                       ; celeste
C_GEMA  = 0FFB347h                      ; naranja
CERCA = 24                              ; a esta distancia se toca
NUBE_A = 96                             ; la nube: ancho, alto y altura
NUBE_H = 24
NUBE_Y = 462
C_NUBE = 6A5A90h                        ; violeta gris

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla
        mov     ecx, 80000000h          ; el reloj de la nube
        xor     edx, edx
        xor     r8d, r8d
        xor     r9d, r9d
        lea     rax, [eventos]
        mov     [rsp + 32], rax
        call    qword [r13 + CreateEvent]
        mov     rcx, [eventos]
        mov     edx, 1
        mov     r8d, 1000000            ; diez por segundo
        call    qword [r13 + SetTimer]
        mov     rax, [rbx + ConIn]
        mov     rax, [rax + WaitForKey]
        mov     [eventos + 8], rax
        call    plaza
bucle:
        call    bostezo
        call    marcador
        call    dibujar_gemas
        mov     eax, C_NOVA
        call    nova
        cmp     dword [juntadas], 3
        je      gano
        mov     ecx, 2                  ; dormir hasta el reloj o una tecla
        lea     rdx, [eventos]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        cmp     qword [cual], 0
        je      .reloj
        mov     rcx, [rbx + ConIn]
        lea     rdx, [tecla]
        call    qword [rcx + ReadKeyStroke]

        mov     eax, C_PLAZA
        call    nova
        movzx   eax, word [tecla]
        cmp     eax, 1
        je      .arriba
        cmp     eax, 2
        je      .abajo
        cmp     eax, 3
        je      .derecha
        cmp     eax, 4
        je      .izquierda
        jmp     .listo
.arriba:
        sub     dword [nova_y], PASO
        jmp     .listo
.abajo:
        add     dword [nova_y], PASO
        jmp     .listo
.derecha:
        add     dword [nova_x], PASO
        jmp     .listo
.izquierda:
        sub     dword [nova_x], PASO
.listo:
        mov     eax, [nova_x]
        mov     ecx, X0
        mov     edx, X0 + ANCHO - NOVA
        call    limitar
        mov     [nova_x], eax
        mov     eax, [nova_y]
        mov     ecx, Y0
        mov     edx, Y0 + ALTO - NOVA
        call    limitar
        mov     [nova_y], eax
        call    juntar
        jmp     bucle
.reloj:
        call    mover_nube
        jmp     bucle
gano:
        mov     rcx, r12
        mov     edx, 40
        mov     r8d, 30
        call    qword [r12 + SetCursorPosition]
        lea     rdx, [texto]
        call    escribir
fin:
        jmp     fin

nube:                                   ; EAX = color
        mov     r8d, [nube_x]
        mov     r9d, NUBE_Y
        mov     r10d, NUBE_A
        mov     r11d, NUBE_H
        jmp     caja

mover_nube:
        sub     rsp, 8
        mov     eax, C_PLAZA
        call    nube
        mov     eax, [nube_x]
        add     eax, [nube_v]
        mov     [nube_x], eax
        cmp     eax, X0                 ; los dos bordes
        jle     .vuelta
        cmp     eax, X0 + ANCHO - NUBE_A
        jl      .listo
.vuelta:
        neg     dword [nube_v]
.listo:
        mov     eax, C_NUBE
        call    nube
        add     rsp, 8
        ret

bostezo:                                ; si la nube toca a Nova, vuelve al centro
        mov     eax, [nova_y]
        add     eax, NOVA
        cmp     eax, NUBE_Y             ; Nova esta toda arriba?
        jle     .no
        cmp     dword [nova_y], NUBE_Y + NUBE_H ; toda abajo?
        jge     .no
        mov     eax, [nova_x]
        add     eax, NOVA
        cmp     eax, [nube_x]           ; toda a la izquierda?
        jle     .no
        cmp     eax, eax                ; aca falta el ultimo lado
        jge     .no
        mov     eax, C_PLAZA
        call    nova
        mov     dword [nova_x], 628
        mov     dword [nova_y], 398
        mov     eax, C_NUBE
        call    nube
.no:    ret

marcador:                               ; las que faltan, arriba de la plaza
        sub     rsp, 40
        mov     rcx, r12
        mov     edx, 45
        mov     r8d, 1
        call    qword [r12 + SetCursorPosition]
        mov     eax, 3
        sub     eax, [juntadas]
        add     eax, '0'
        mov     [cifra], ax
        lea     rdx, [faltan]
        call    escribir
        add     rsp, 40
        ret

juntar:                                 ; la gema que Nova toque, se va
        lea     r14, [gemas]
        mov     r15d, 3
.otra:
        cmp     dword [r14 + 8], 0
        je      .sigue
        mov     eax, [r14]              ; de centro a centro, de costado
        add     eax, GEMA / 2 - NOVA / 2
        sub     eax, [nova_x]
        imul    eax, eax
        mov     ecx, [r14 + 4]          ; y para arriba o para abajo
        add     ecx, GEMA / 2 - NOVA / 2
        sub     ecx, [nova_y]
        imul    ecx, ecx
        add     eax, ecx                ; la distancia, al cuadrado
        cmp     eax, CERCA * CERCA
        ja      .sigue
        mov     dword [r14 + 8], 0      ; ya no esta
        inc     dword [juntadas]
        mov     r8d, [r14]              ; borrarla de la plaza
        mov     r9d, [r14 + 4]
        mov     r10d, GEMA
        mov     r11d, GEMA
        mov     eax, C_PLAZA
        call    caja
.sigue:
        add     r14, 12
        dec     r15d
        jnz     .otra
        ret

limitar:                                ; EAX = lugar, ECX = el menor, EDX = el mayor
        cmp     eax, ecx
        jge     @f
        mov     eax, ecx
@@:     cmp     eax, edx
        jle     @f
        mov     eax, edx
@@:     ret

dibujar_gemas:
        sub     rsp, 8
        lea     r14, [gemas]
        mov     r15d, 3
.otra:
        cmp     dword [r14 + 8], 0      ; esta?
        je      .sigue
        mov     r8d, [r14]
        mov     r9d, [r14 + 4]
        mov     r10d, GEMA
        mov     r11d, GEMA
        mov     eax, C_GEMA
        call    caja
.sigue:
        add     r14, 12
        dec     r15d
        jnz     .otra
        add     rsp, 8
        ret

plaza:                                  ; el fondo
        mov     r8d, X0
        mov     r9d, Y0
        mov     r10d, ANCHO
        mov     r11d, ALTO
        mov     eax, C_PLAZA
        jmp     caja

nova:                                   ; EAX = color
        mov     r8d, [nova_x]
        mov     r9d, [nova_y]
        mov     r10d, NOVA
        mov     r11d, NOVA
        jmp     caja

section '.data' data readable writeable
align 8
eventos dq 0, 0
cual    dq 0
tecla   dw 0, 0
nova_x  dd 628
nova_y  dd 398
nube_x  dd 360
nube_v  dd 8
gemas   dd 540, 342, 1                  ; x, y, 1 = esta
        dd 764, 310, 1
        dd 668, 526, 1
juntadas dd 0
faltan  du 'Faltan '
cifra   du '3', 0
texto   du 'El Dragon abre un ojo.', 0

section '.reloc' fixups data readable discardable
```

#### Archivos
efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

pantalla.inc
```asm
; pantalla.inc - la pantalla de puntos. Va despues de efi.inc y se llama despues de abrir.
section '.gop' data readable writeable
gop      dq 0
fb       dq 0                           ; la direccion del primer punto
pps      dd 0                           ; cuantos puntos mide una fila en la memoria
gop_guid dd 09042A9DEh                  ; el nombre del GOP: 16 bytes que nadie mas usa
         dw 023DCh, 04A38h
         db 096h, 0FBh, 07Ah, 0DEh, 0D0h, 080h, 051h, 06Ah

section '.pinta' code executable readable

; abrir_pantalla: llena [fb] y [pps]
abrir_pantalla:
        sub     rsp, 40
        lea     rcx, [gop_guid]
        xor     edx, edx
        lea     r8, [gop]
        call    qword [r13 + LocateProtocol]
        mov     rax, [gop]
        mov     rax, [rax + 24]         ; Mode
        mov     rcx, [rax + 24]         ; FrameBufferBase
        mov     [fb], rcx
        mov     rcx, [rax + 8]          ; Info
        mov     ecx, [rcx + 32]         ; PixelsPerScanLine
        mov     [pps], ecx
        add     rsp, 40
        ret
```

pintar.inc
```asm
; pintar.inc - una caja de color. Va despues de pantalla.inc.
; R8D = x, R9D = y, R10D = ancho, R11D = alto, EAX = color
caja:
        push    rdi
        mov     edx, r9d                ; el primer punto: y * pps + x
        imul    edx, [pps]
        add     edx, r8d
        mov     rdi, [fb]
        lea     rdi, [rdi + rdx*4]
        mov     edx, r11d               ; cuantas filas faltan
.fila:
        push    rdi
        mov     ecx, r10d
        rep     stosd                   ; una fila entera
        pop     rdi
        mov     ecx, [pps]
        lea     rdi, [rdi + rcx*4]      ; el mismo lugar, una fila mas abajo
        dec     edx
        jnz     .fila
        pop     rdi
        ret
```

#### Entrada
```
tecla izquierda
tecla izquierda
tecla izquierda
tecla izquierda
tecla abajo
tecla abajo
esperar 1500
```

#### Salida esperada
```

                                             Faltan 3
```

#### Estado esperado
```
punto 640 410 = 40E0E0h
dword [nova_x] = 628
dword [nova_y] = 398
```

#### Solución
```asm
include 'efi.inc'
include 'pantalla.inc'
include 'pintar.inc'

X0    = 320                             ; la plaza: donde empieza...
Y0    = 170
ANCHO = 640                             ; ...y cuanto mide
ALTO  = 480
NOVA  = 24                              ; el lado de Nova
GEMA  = 16                              ; el lado de una gema
PASO  = 32                              ; cuanto camina por tecla
C_PLAZA = 0C1830h                       ; azul noche
C_NOVA  = 40E0E0h                       ; celeste
C_GEMA  = 0FFB347h                      ; naranja
CERCA = 24                              ; a esta distancia se toca
NUBE_A = 96                             ; la nube: ancho, alto y altura
NUBE_H = 24
NUBE_Y = 462
C_NUBE = 6A5A90h                        ; violeta gris

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla
        mov     ecx, 80000000h          ; el reloj de la nube
        xor     edx, edx
        xor     r8d, r8d
        xor     r9d, r9d
        lea     rax, [eventos]
        mov     [rsp + 32], rax
        call    qword [r13 + CreateEvent]
        mov     rcx, [eventos]
        mov     edx, 1
        mov     r8d, 1000000            ; diez por segundo
        call    qword [r13 + SetTimer]
        mov     rax, [rbx + ConIn]
        mov     rax, [rax + WaitForKey]
        mov     [eventos + 8], rax
        call    plaza
bucle:
        call    bostezo
        call    marcador
        call    dibujar_gemas
        mov     eax, C_NOVA
        call    nova
        cmp     dword [juntadas], 3
        je      gano
        mov     ecx, 2                  ; dormir hasta el reloj o una tecla
        lea     rdx, [eventos]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        cmp     qword [cual], 0
        je      .reloj
        mov     rcx, [rbx + ConIn]
        lea     rdx, [tecla]
        call    qword [rcx + ReadKeyStroke]

        mov     eax, C_PLAZA
        call    nova
        movzx   eax, word [tecla]
        cmp     eax, 1
        je      .arriba
        cmp     eax, 2
        je      .abajo
        cmp     eax, 3
        je      .derecha
        cmp     eax, 4
        je      .izquierda
        jmp     .listo
.arriba:
        sub     dword [nova_y], PASO
        jmp     .listo
.abajo:
        add     dword [nova_y], PASO
        jmp     .listo
.derecha:
        add     dword [nova_x], PASO
        jmp     .listo
.izquierda:
        sub     dword [nova_x], PASO
.listo:
        mov     eax, [nova_x]
        mov     ecx, X0
        mov     edx, X0 + ANCHO - NOVA
        call    limitar
        mov     [nova_x], eax
        mov     eax, [nova_y]
        mov     ecx, Y0
        mov     edx, Y0 + ALTO - NOVA
        call    limitar
        mov     [nova_y], eax
        call    juntar
        jmp     bucle
.reloj:
        call    mover_nube
        jmp     bucle
gano:
        mov     rcx, r12
        mov     edx, 40
        mov     r8d, 30
        call    qword [r12 + SetCursorPosition]
        lea     rdx, [texto]
        call    escribir
fin:
        jmp     fin

nube:                                   ; EAX = color
        mov     r8d, [nube_x]
        mov     r9d, NUBE_Y
        mov     r10d, NUBE_A
        mov     r11d, NUBE_H
        jmp     caja

mover_nube:
        sub     rsp, 8
        mov     eax, C_PLAZA
        call    nube
        mov     eax, [nube_x]
        add     eax, [nube_v]
        mov     [nube_x], eax
        cmp     eax, X0                 ; los dos bordes
        jle     .vuelta
        cmp     eax, X0 + ANCHO - NUBE_A
        jl      .listo
.vuelta:
        neg     dword [nube_v]
.listo:
        mov     eax, C_NUBE
        call    nube
        add     rsp, 8
        ret

bostezo:                                ; si la nube toca a Nova, vuelve al centro
        mov     eax, [nova_y]
        add     eax, NOVA
        cmp     eax, NUBE_Y             ; Nova esta toda arriba?
        jle     .no
        cmp     dword [nova_y], NUBE_Y + NUBE_H ; toda abajo?
        jge     .no
        mov     eax, [nova_x]
        add     eax, NOVA
        cmp     eax, [nube_x]           ; toda a la izquierda?
        jle     .no
        mov     eax, [nube_x]           ; toda a la derecha?
        add     eax, NUBE_A
        cmp     [nova_x], eax
        jge     .no
        mov     eax, C_PLAZA
        call    nova
        mov     dword [nova_x], 628
        mov     dword [nova_y], 398
        mov     eax, C_NUBE
        call    nube
.no:    ret

marcador:                               ; las que faltan, arriba de la plaza
        sub     rsp, 40
        mov     rcx, r12
        mov     edx, 45
        mov     r8d, 1
        call    qword [r12 + SetCursorPosition]
        mov     eax, 3
        sub     eax, [juntadas]
        add     eax, '0'
        mov     [cifra], ax
        lea     rdx, [faltan]
        call    escribir
        add     rsp, 40
        ret

juntar:                                 ; la gema que Nova toque, se va
        lea     r14, [gemas]
        mov     r15d, 3
.otra:
        cmp     dword [r14 + 8], 0
        je      .sigue
        mov     eax, [r14]              ; de centro a centro, de costado
        add     eax, GEMA / 2 - NOVA / 2
        sub     eax, [nova_x]
        imul    eax, eax
        mov     ecx, [r14 + 4]          ; y para arriba o para abajo
        add     ecx, GEMA / 2 - NOVA / 2
        sub     ecx, [nova_y]
        imul    ecx, ecx
        add     eax, ecx                ; la distancia, al cuadrado
        cmp     eax, CERCA * CERCA
        ja      .sigue
        mov     dword [r14 + 8], 0      ; ya no esta
        inc     dword [juntadas]
        mov     r8d, [r14]              ; borrarla de la plaza
        mov     r9d, [r14 + 4]
        mov     r10d, GEMA
        mov     r11d, GEMA
        mov     eax, C_PLAZA
        call    caja
.sigue:
        add     r14, 12
        dec     r15d
        jnz     .otra
        ret

limitar:                                ; EAX = lugar, ECX = el menor, EDX = el mayor
        cmp     eax, ecx
        jge     @f
        mov     eax, ecx
@@:     cmp     eax, edx
        jle     @f
        mov     eax, edx
@@:     ret

dibujar_gemas:
        sub     rsp, 8
        lea     r14, [gemas]
        mov     r15d, 3
.otra:
        cmp     dword [r14 + 8], 0      ; esta?
        je      .sigue
        mov     r8d, [r14]
        mov     r9d, [r14 + 4]
        mov     r10d, GEMA
        mov     r11d, GEMA
        mov     eax, C_GEMA
        call    caja
.sigue:
        add     r14, 12
        dec     r15d
        jnz     .otra
        add     rsp, 8
        ret

plaza:                                  ; el fondo
        mov     r8d, X0
        mov     r9d, Y0
        mov     r10d, ANCHO
        mov     r11d, ALTO
        mov     eax, C_PLAZA
        jmp     caja

nova:                                   ; EAX = color
        mov     r8d, [nova_x]
        mov     r9d, [nova_y]
        mov     r10d, NOVA
        mov     r11d, NOVA
        jmp     caja

section '.data' data readable writeable
align 8
eventos dq 0, 0
cual    dq 0
tecla   dw 0, 0
nova_x  dd 628
nova_y  dd 398
nube_x  dd 360
nube_v  dd 8
gemas   dd 540, 342, 1                  ; x, y, 1 = esta
        dd 764, 310, 1
        dd 668, 526, 1
juntadas dd 0
faltan  du 'Faltan '
cifra   du '3', 0
texto   du 'El Dragon abre un ojo.', 0

section '.reloc' fixups data readable discardable
```

#### Al superarla
Nova choca con la nube, bosteza y aparece otra vez en el medio de la plaza.

—¿Estás bien? —pregunta Kira.

—Soñé que… que estaba acá.

—**Estás** acá.

—Ah. Buenísimo.

#### Imagen
- Una nube violeta mullida cruza la plaza de píxeles; Gheco duerme parado con un dedo adentro de la nube.
- Nova bosteza con la mano en la boca, en el medio de la plaza, y Kira la mira divertida.

### Micro-misión R05-N11-P8 · El amanecer

```meta
lugar: El ojo del Dragón
personajes: Nova del Despertar, Gheco, Kira, el núcleo de Sinapsis
criatura: dragon
carta: un juego que arranca la PC | sin sistema: solo el firmware y vos
recompensa: xp 60, oro 60
item: Escama del Amanecer
```

#### Escena
—No alcanza con el tesoro —entiende Nova—. A nadie lo despierta el tesoro. Lo despierta **la luz**. Cierra los ojos y junta las manos sobre el vidrio.

#### Gheco sugiere
El juego está completo: el título, las gemas, la nube, el marcador. Falta el final.

`amanecer` pinta las 800 filas de la pantalla, cada una de un color un poco distinto. Es el degradé que ya hiciste: la fila dividida por 4 queda en `EAX`, de 0 a 199, y se lleva al lugar del verde.

Con el rojo entero (`FF`) y el verde creciendo, el color va del rojo al amarillo: `0FF0040h`, y se le suma el verde con `or`.

#### Desafío
Armá el color de cada fila y, al ganar, hacé que amanezca.

#### Pasos
1. En `amanecer`, borrá `; aca falta armar el color`.
2. Escribí `shl     eax, 8` y, abajo, `or      eax, 0FF0040h`.
3. En `gano`, borrá `; aca falta llamar al amanecer` y escribí `call    amanecer`.
4. Ejecutá y **jugá**. Después bajalo con *Para la compu*: es tuyo, y arranca una PC.

#### Código inicial
```asm
include 'efi.inc'
include 'pantalla.inc'
include 'pintar.inc'

X0    = 320                             ; la plaza: donde empieza...
Y0    = 170
ANCHO = 640                             ; ...y cuanto mide
ALTO  = 480
NOVA  = 24                              ; el lado de Nova
GEMA  = 16                              ; el lado de una gema
PASO  = 32                              ; cuanto camina por tecla
C_PLAZA = 0C1830h                       ; azul noche
C_NOVA  = 40E0E0h                       ; celeste
C_GEMA  = 0FFB347h                      ; naranja
CERCA = 24                              ; a esta distancia se toca
NUBE_A = 96                             ; la nube: ancho, alto y altura
NUBE_H = 24
NUBE_Y = 462
C_NUBE = 6A5A90h                        ; violeta gris

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla
        mov     ecx, 80000000h          ; el reloj de la nube
        xor     edx, edx
        xor     r8d, r8d
        xor     r9d, r9d
        lea     rax, [eventos]
        mov     [rsp + 32], rax
        call    qword [r13 + CreateEvent]
        mov     rcx, [eventos]
        mov     edx, 1
        mov     r8d, 1000000            ; diez por segundo
        call    qword [r13 + SetTimer]
        mov     rax, [rbx + ConIn]
        mov     rax, [rax + WaitForKey]
        mov     [eventos + 8], rax
        lea     rdx, [titulo]
        call    escribir
        call    plaza
bucle:
        call    bostezo
        call    marcador
        call    dibujar_gemas
        mov     eax, C_NOVA
        call    nova
        cmp     dword [juntadas], 3
        je      gano
        mov     ecx, 2                  ; dormir hasta el reloj o una tecla
        lea     rdx, [eventos]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        cmp     qword [cual], 0
        je      .reloj
        mov     rcx, [rbx + ConIn]
        lea     rdx, [tecla]
        call    qword [rcx + ReadKeyStroke]

        mov     eax, C_PLAZA
        call    nova
        movzx   eax, word [tecla]
        cmp     eax, 1
        je      .arriba
        cmp     eax, 2
        je      .abajo
        cmp     eax, 3
        je      .derecha
        cmp     eax, 4
        je      .izquierda
        jmp     .listo
.arriba:
        sub     dword [nova_y], PASO
        jmp     .listo
.abajo:
        add     dword [nova_y], PASO
        jmp     .listo
.derecha:
        add     dword [nova_x], PASO
        jmp     .listo
.izquierda:
        sub     dword [nova_x], PASO
.listo:
        mov     eax, [nova_x]
        mov     ecx, X0
        mov     edx, X0 + ANCHO - NOVA
        call    limitar
        mov     [nova_x], eax
        mov     eax, [nova_y]
        mov     ecx, Y0
        mov     edx, Y0 + ALTO - NOVA
        call    limitar
        mov     [nova_y], eax
        call    juntar
        jmp     bucle
.reloj:
        call    mover_nube
        jmp     bucle
gano:
        ; aca falta llamar al amanecer
        mov     rcx, r12
        mov     edx, 0Eh                ; amarillo
        call    qword [r12 + SetAttribute]
        mov     rcx, r12
        mov     edx, 38
        mov     r8d, 15
        call    qword [r12 + SetCursorPosition]
        lea     rdx, [texto]
        call    escribir
fin:
        jmp     fin

amanecer:                               ; toda la pantalla, de naranja a rosa
        mov     rdi, [fb]
        xor     r8d, r8d
.fila:
        mov     eax, r8d
        shr     eax, 2                  ; de 0 a 199
        ; aca falta armar el color
        push    rdi
        mov     ecx, 1280
        rep     stosd
        pop     rdi
        mov     ecx, [pps]
        lea     rdi, [rdi + rcx*4]
        inc     r8d
        cmp     r8d, 800
        jb      .fila
        ret

nube:                                   ; EAX = color
        mov     r8d, [nube_x]
        mov     r9d, NUBE_Y
        mov     r10d, NUBE_A
        mov     r11d, NUBE_H
        jmp     caja

mover_nube:
        sub     rsp, 8
        mov     eax, C_PLAZA
        call    nube
        mov     eax, [nube_x]
        add     eax, [nube_v]
        mov     [nube_x], eax
        cmp     eax, X0                 ; los dos bordes
        jle     .vuelta
        cmp     eax, X0 + ANCHO - NUBE_A
        jl      .listo
.vuelta:
        neg     dword [nube_v]
.listo:
        mov     eax, C_NUBE
        call    nube
        add     rsp, 8
        ret

bostezo:                                ; si la nube toca a Nova, vuelve al centro
        mov     eax, [nova_y]
        add     eax, NOVA
        cmp     eax, NUBE_Y             ; Nova esta toda arriba?
        jle     .no
        cmp     dword [nova_y], NUBE_Y + NUBE_H ; toda abajo?
        jge     .no
        mov     eax, [nova_x]
        add     eax, NOVA
        cmp     eax, [nube_x]           ; toda a la izquierda?
        jle     .no
        mov     eax, [nube_x]           ; toda a la derecha?
        add     eax, NUBE_A
        cmp     [nova_x], eax
        jge     .no
        mov     eax, C_PLAZA
        call    nova
        mov     dword [nova_x], 628
        mov     dword [nova_y], 398
        mov     eax, C_NUBE
        call    nube
.no:    ret

marcador:                               ; las que faltan, arriba de la plaza
        sub     rsp, 40
        mov     rcx, r12
        mov     edx, 45
        mov     r8d, 1
        call    qword [r12 + SetCursorPosition]
        mov     eax, 3
        sub     eax, [juntadas]
        add     eax, '0'
        mov     [cifra], ax
        lea     rdx, [faltan]
        call    escribir
        add     rsp, 40
        ret

juntar:                                 ; la gema que Nova toque, se va
        lea     r14, [gemas]
        mov     r15d, 3
.otra:
        cmp     dword [r14 + 8], 0
        je      .sigue
        mov     eax, [r14]              ; de centro a centro, de costado
        add     eax, GEMA / 2 - NOVA / 2
        sub     eax, [nova_x]
        imul    eax, eax
        mov     ecx, [r14 + 4]          ; y para arriba o para abajo
        add     ecx, GEMA / 2 - NOVA / 2
        sub     ecx, [nova_y]
        imul    ecx, ecx
        add     eax, ecx                ; la distancia, al cuadrado
        cmp     eax, CERCA * CERCA
        ja      .sigue
        mov     dword [r14 + 8], 0      ; ya no esta
        inc     dword [juntadas]
        mov     r8d, [r14]              ; borrarla de la plaza
        mov     r9d, [r14 + 4]
        mov     r10d, GEMA
        mov     r11d, GEMA
        mov     eax, C_PLAZA
        call    caja
.sigue:
        add     r14, 12
        dec     r15d
        jnz     .otra
        ret

limitar:                                ; EAX = lugar, ECX = el menor, EDX = el mayor
        cmp     eax, ecx
        jge     @f
        mov     eax, ecx
@@:     cmp     eax, edx
        jle     @f
        mov     eax, edx
@@:     ret

dibujar_gemas:
        sub     rsp, 8
        lea     r14, [gemas]
        mov     r15d, 3
.otra:
        cmp     dword [r14 + 8], 0      ; esta?
        je      .sigue
        mov     r8d, [r14]
        mov     r9d, [r14 + 4]
        mov     r10d, GEMA
        mov     r11d, GEMA
        mov     eax, C_GEMA
        call    caja
.sigue:
        add     r14, 12
        dec     r15d
        jnz     .otra
        add     rsp, 8
        ret

plaza:                                  ; el fondo
        mov     r8d, X0
        mov     r9d, Y0
        mov     r10d, ANCHO
        mov     r11d, ALTO
        mov     eax, C_PLAZA
        jmp     caja

nova:                                   ; EAX = color
        mov     r8d, [nova_x]
        mov     r9d, [nova_y]
        mov     r10d, NOVA
        mov     r11d, NOVA
        jmp     caja

section '.data' data readable writeable
align 8
eventos dq 0, 0
cual    dq 0
tecla   dw 0, 0
nova_x  dd 628
nova_y  dd 398
nube_x  dd 360
nube_v  dd 8
gemas   dd 540, 342, 1                  ; x, y, 1 = esta
        dd 764, 310, 1
        dd 668, 526, 1
juntadas dd 0
faltan  du 'Faltan '
cifra   du '3', 0
titulo  du 'JUNTA LAS GEMAS', 0
texto   du ' Buen dia, Dragon. ', 0

section '.reloc' fixups data readable discardable
```

#### Archivos
efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

pantalla.inc
```asm
; pantalla.inc - la pantalla de puntos. Va despues de efi.inc y se llama despues de abrir.
section '.gop' data readable writeable
gop      dq 0
fb       dq 0                           ; la direccion del primer punto
pps      dd 0                           ; cuantos puntos mide una fila en la memoria
gop_guid dd 09042A9DEh                  ; el nombre del GOP: 16 bytes que nadie mas usa
         dw 023DCh, 04A38h
         db 096h, 0FBh, 07Ah, 0DEh, 0D0h, 080h, 051h, 06Ah

section '.pinta' code executable readable

; abrir_pantalla: llena [fb] y [pps]
abrir_pantalla:
        sub     rsp, 40
        lea     rcx, [gop_guid]
        xor     edx, edx
        lea     r8, [gop]
        call    qword [r13 + LocateProtocol]
        mov     rax, [gop]
        mov     rax, [rax + 24]         ; Mode
        mov     rcx, [rax + 24]         ; FrameBufferBase
        mov     [fb], rcx
        mov     rcx, [rax + 8]          ; Info
        mov     ecx, [rcx + 32]         ; PixelsPerScanLine
        mov     [pps], ecx
        add     rsp, 40
        ret
```

pintar.inc
```asm
; pintar.inc - una caja de color. Va despues de pantalla.inc.
; R8D = x, R9D = y, R10D = ancho, R11D = alto, EAX = color
caja:
        push    rdi
        mov     edx, r9d                ; el primer punto: y * pps + x
        imul    edx, [pps]
        add     edx, r8d
        mov     rdi, [fb]
        lea     rdi, [rdi + rdx*4]
        mov     edx, r11d               ; cuantas filas faltan
.fila:
        push    rdi
        mov     ecx, r10d
        rep     stosd                   ; una fila entera
        pop     rdi
        mov     ecx, [pps]
        lea     rdi, [rdi + rcx*4]      ; el mismo lugar, una fila mas abajo
        dec     edx
        jnz     .fila
        pop     rdi
        ret
```

#### Entrada
```
tecla izquierda
tecla arriba
tecla izquierda
tecla arriba
tecla izquierda
tecla derecha
tecla derecha
tecla derecha
tecla derecha
tecla derecha
tecla derecha
tecla derecha
tecla arriba
tecla abajo
tecla abajo
tecla abajo
tecla abajo
tecla abajo
tecla abajo
tecla abajo
tecla izquierda
tecla izquierda
tecla izquierda
```

#### Salida esperada
```
JUNTA LAS GEMAS
                                             Faltan 0













                                       Buen dia, Dragon.
```

#### Estado esperado
```
punto 100 799 = FFC740h
dword [juntadas] = 3
```

#### Solución
```asm
include 'efi.inc'
include 'pantalla.inc'
include 'pintar.inc'

X0    = 320                             ; la plaza: donde empieza...
Y0    = 170
ANCHO = 640                             ; ...y cuanto mide
ALTO  = 480
NOVA  = 24                              ; el lado de Nova
GEMA  = 16                              ; el lado de una gema
PASO  = 32                              ; cuanto camina por tecla
C_PLAZA = 0C1830h                       ; azul noche
C_NOVA  = 40E0E0h                       ; celeste
C_GEMA  = 0FFB347h                      ; naranja
CERCA = 24                              ; a esta distancia se toca
NUBE_A = 96                             ; la nube: ancho, alto y altura
NUBE_H = 24
NUBE_Y = 462
C_NUBE = 6A5A90h                        ; violeta gris

inicio:
        sub     rsp, 40
        call    abrir
        call    abrir_pantalla
        mov     ecx, 80000000h          ; el reloj de la nube
        xor     edx, edx
        xor     r8d, r8d
        xor     r9d, r9d
        lea     rax, [eventos]
        mov     [rsp + 32], rax
        call    qword [r13 + CreateEvent]
        mov     rcx, [eventos]
        mov     edx, 1
        mov     r8d, 1000000            ; diez por segundo
        call    qword [r13 + SetTimer]
        mov     rax, [rbx + ConIn]
        mov     rax, [rax + WaitForKey]
        mov     [eventos + 8], rax
        lea     rdx, [titulo]
        call    escribir
        call    plaza
bucle:
        call    bostezo
        call    marcador
        call    dibujar_gemas
        mov     eax, C_NOVA
        call    nova
        cmp     dword [juntadas], 3
        je      gano
        mov     ecx, 2                  ; dormir hasta el reloj o una tecla
        lea     rdx, [eventos]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        cmp     qword [cual], 0
        je      .reloj
        mov     rcx, [rbx + ConIn]
        lea     rdx, [tecla]
        call    qword [rcx + ReadKeyStroke]

        mov     eax, C_PLAZA
        call    nova
        movzx   eax, word [tecla]
        cmp     eax, 1
        je      .arriba
        cmp     eax, 2
        je      .abajo
        cmp     eax, 3
        je      .derecha
        cmp     eax, 4
        je      .izquierda
        jmp     .listo
.arriba:
        sub     dword [nova_y], PASO
        jmp     .listo
.abajo:
        add     dword [nova_y], PASO
        jmp     .listo
.derecha:
        add     dword [nova_x], PASO
        jmp     .listo
.izquierda:
        sub     dword [nova_x], PASO
.listo:
        mov     eax, [nova_x]
        mov     ecx, X0
        mov     edx, X0 + ANCHO - NOVA
        call    limitar
        mov     [nova_x], eax
        mov     eax, [nova_y]
        mov     ecx, Y0
        mov     edx, Y0 + ALTO - NOVA
        call    limitar
        mov     [nova_y], eax
        call    juntar
        jmp     bucle
.reloj:
        call    mover_nube
        jmp     bucle
gano:
        call    amanecer
        mov     rcx, r12
        mov     edx, 0Eh                ; amarillo
        call    qword [r12 + SetAttribute]
        mov     rcx, r12
        mov     edx, 38
        mov     r8d, 15
        call    qword [r12 + SetCursorPosition]
        lea     rdx, [texto]
        call    escribir
fin:
        jmp     fin

amanecer:                               ; toda la pantalla, de naranja a rosa
        mov     rdi, [fb]
        xor     r8d, r8d
.fila:
        mov     eax, r8d
        shr     eax, 2                  ; de 0 a 199
        shl     eax, 8                  ; al lugar del verde
        or      eax, 0FF0040h           ; rojo entero, un poco de azul
        push    rdi
        mov     ecx, 1280
        rep     stosd
        pop     rdi
        mov     ecx, [pps]
        lea     rdi, [rdi + rcx*4]
        inc     r8d
        cmp     r8d, 800
        jb      .fila
        ret

nube:                                   ; EAX = color
        mov     r8d, [nube_x]
        mov     r9d, NUBE_Y
        mov     r10d, NUBE_A
        mov     r11d, NUBE_H
        jmp     caja

mover_nube:
        sub     rsp, 8
        mov     eax, C_PLAZA
        call    nube
        mov     eax, [nube_x]
        add     eax, [nube_v]
        mov     [nube_x], eax
        cmp     eax, X0                 ; los dos bordes
        jle     .vuelta
        cmp     eax, X0 + ANCHO - NUBE_A
        jl      .listo
.vuelta:
        neg     dword [nube_v]
.listo:
        mov     eax, C_NUBE
        call    nube
        add     rsp, 8
        ret

bostezo:                                ; si la nube toca a Nova, vuelve al centro
        mov     eax, [nova_y]
        add     eax, NOVA
        cmp     eax, NUBE_Y             ; Nova esta toda arriba?
        jle     .no
        cmp     dword [nova_y], NUBE_Y + NUBE_H ; toda abajo?
        jge     .no
        mov     eax, [nova_x]
        add     eax, NOVA
        cmp     eax, [nube_x]           ; toda a la izquierda?
        jle     .no
        mov     eax, [nube_x]           ; toda a la derecha?
        add     eax, NUBE_A
        cmp     [nova_x], eax
        jge     .no
        mov     eax, C_PLAZA
        call    nova
        mov     dword [nova_x], 628
        mov     dword [nova_y], 398
        mov     eax, C_NUBE
        call    nube
.no:    ret

marcador:                               ; las que faltan, arriba de la plaza
        sub     rsp, 40
        mov     rcx, r12
        mov     edx, 45
        mov     r8d, 1
        call    qword [r12 + SetCursorPosition]
        mov     eax, 3
        sub     eax, [juntadas]
        add     eax, '0'
        mov     [cifra], ax
        lea     rdx, [faltan]
        call    escribir
        add     rsp, 40
        ret

juntar:                                 ; la gema que Nova toque, se va
        lea     r14, [gemas]
        mov     r15d, 3
.otra:
        cmp     dword [r14 + 8], 0
        je      .sigue
        mov     eax, [r14]              ; de centro a centro, de costado
        add     eax, GEMA / 2 - NOVA / 2
        sub     eax, [nova_x]
        imul    eax, eax
        mov     ecx, [r14 + 4]          ; y para arriba o para abajo
        add     ecx, GEMA / 2 - NOVA / 2
        sub     ecx, [nova_y]
        imul    ecx, ecx
        add     eax, ecx                ; la distancia, al cuadrado
        cmp     eax, CERCA * CERCA
        ja      .sigue
        mov     dword [r14 + 8], 0      ; ya no esta
        inc     dword [juntadas]
        mov     r8d, [r14]              ; borrarla de la plaza
        mov     r9d, [r14 + 4]
        mov     r10d, GEMA
        mov     r11d, GEMA
        mov     eax, C_PLAZA
        call    caja
.sigue:
        add     r14, 12
        dec     r15d
        jnz     .otra
        ret

limitar:                                ; EAX = lugar, ECX = el menor, EDX = el mayor
        cmp     eax, ecx
        jge     @f
        mov     eax, ecx
@@:     cmp     eax, edx
        jle     @f
        mov     eax, edx
@@:     ret

dibujar_gemas:
        sub     rsp, 8
        lea     r14, [gemas]
        mov     r15d, 3
.otra:
        cmp     dword [r14 + 8], 0      ; esta?
        je      .sigue
        mov     r8d, [r14]
        mov     r9d, [r14 + 4]
        mov     r10d, GEMA
        mov     r11d, GEMA
        mov     eax, C_GEMA
        call    caja
.sigue:
        add     r14, 12
        dec     r15d
        jnz     .otra
        add     rsp, 8
        ret

plaza:                                  ; el fondo
        mov     r8d, X0
        mov     r9d, Y0
        mov     r10d, ANCHO
        mov     r11d, ALTO
        mov     eax, C_PLAZA
        jmp     caja

nova:                                   ; EAX = color
        mov     r8d, [nova_x]
        mov     r9d, [nova_y]
        mov     r10d, NOVA
        mov     r11d, NOVA
        jmp     caja

section '.data' data readable writeable
align 8
eventos dq 0, 0
cual    dq 0
tecla   dw 0, 0
nova_x  dd 628
nova_y  dd 398
nube_x  dd 360
nube_v  dd 8
gemas   dd 540, 342, 1                  ; x, y, 1 = esta
        dd 764, 310, 1
        dd 668, 526, 1
juntadas dd 0
faltan  du 'Faltan '
cifra   du '3', 0
titulo  du 'JUNTA LAS GEMAS', 0
texto   du ' Buen dia, Dragon. ', 0

section '.reloc' fixups data readable discardable
```

#### Al superarla
La luz naranja entra por el vidrio, le toca los párpados, y el **Dragón del Despertar** abre los dos ojos.

No ruge. Se estira. Le crujen mil escamas, y cada escama que cruje es una máquina, en algún lado, **que se enciende**.

—*Buen día* —dice, con una voz como de estufa—. *¿Quién me despertó?*

—Yo —dice Nova—. Soy Nova. Desde el primer byte.

El Dragón baja la cabeza enorme hasta ponerla a su altura. Mira el núcleo de bronce que sostiene Gheco y **sopla**, despacito, como quien aviva una brasa. Los filamentos cian vuelven a encenderse, uno por uno. **Sinapsis** abre los ojos de luz.

—*Yo no adivino* —dice—. *Pero sabía que ibas a llegar.*

#### Imagen
- El Dragón del Despertar, enorme y luminoso, de escamas azul noche con bordes naranjas, estirándose en un amanecer; Nova, Kira y Gheco diminutos frente a él.
- El Dragón sopla con suavidad sobre un núcleo de bronce en las manos de Gheco, y filamentos de luz cian se despliegan otra vez.

## R05-N12 · El pendrive: encender una PC de verdad

```meta
tipo: tema
criatura: ogre
padre: R05-N11
precio: 0
temas: maq.uefi, juegos.estados
usa: juegos.guardado, maq.arranque
```

### Crónica

El Dragón está despierto y no para de hablar. Tiene cuarenta años de cuentos atrasados.

La Portera le ceba un mate del tamaño de un balde. El Guardián del Anillo 0 bajó, con la mantita de Gheco todavía enganchada en la bota. Sinapsis estira los filamentos, uno por uno, para acordarse de cómo era tener brazos.

—¿Y ahora? —pregunta Gheco.

Nova mira la máquina que está en el medio de la sala. Es la única que sigue apagada. Tiene una ranura chiquita, del ancho de una uña.

—Ahora —dice—, una **de verdad**.

### Objetivos

Llevar tu programa a un pendrive y encender con él una PC de verdad, sin riesgos. Terminar el juego como un producto: pantalla de inicio, jugar otra vez, un récord que sobrevive al apagado y un apagado prolijo.

### Antes de empezar

- El juego del nodo anterior.
- Una PC de 64 bits (de los últimos doce años, más o menos) y un pendrive, **si querés** hacer la prueba. Con QEMU alcanza para completar el nodo.

### Explicación

#### Requisitos para la prueba real
- **Un pendrive** de cualquier tamaño. Si hay que formatearlo, **se borra todo lo que tenga**: copiá antes lo que te importe.
- **Una PC con procesador Intel o AMD de 64 bits y firmware UEFI**: casi cualquiera desde 2012. No sirven los teléfonos, las tablets ni las Mac con chip M1 o más nuevo: hablan otro idioma (ARM).
- Permiso, si la PC no es tuya.

Tu programa **no toca el disco de la PC**: no sabe ni que existe. Cuando la apagás y sacás el pendrive, queda como estaba.

#### Paso 1 · Probarlo antes en QEMU
Con el programa listo, tocá **Para la compu**, descomprimí el `.zip` y corré `Armar.bat` (Windows) o `./armar.sh` (Linux). Se abre QEMU con tu juego. Si ahí no anda, en el pendrive tampoco.

De paso te deja la carpeta `pendrive`, con el archivo en su lugar:
```
pendrive/
  EFI/
    BOOT/
      BOOTX64.EFI
```
Los nombres tienen que ser **exactamente** esos. El firmware busca ese archivo y ningún otro.

#### Paso 2 · Preparar el pendrive
Tiene que estar en formato **FAT32**, el único que todo firmware sabe leer.

**En Windows:**
1. Enchufalo y abrí *Este equipo*. Mirá bien **qué letra** le tocó (por ejemplo, `E:`) y su tamaño.
2. Clic derecho en el pendrive → *Propiedades*. Si en *Sistema de archivos* dice **FAT32**, no hace falta formatear: pasá al paso 3.
3. Si dice NTFS o exFAT: clic derecho → *Formatear…* → *Sistema de archivos*: **FAT32** → *Iniciar*. **Borra todo lo que haya en esa unidad**: fijate otra vez que sea la letra del pendrive.
4. Si tiene más de 32 GB, puede que Windows no te ofrezca FAT32. Lo más simple es usar uno más chico.

**En Linux:**
1. Enchufalo y abrí **Discos** (*gnome-disks*). A la izquierda, elegí el pendrive: mirá el nombre y **el tamaño**, para no confundirlo con el disco de la PC.
2. Si la partición ya dice FAT, no hace falta formatear.
3. Si no: el botón de los engranajes → *Formatear partición* → *Para usar con todos los sistemas y dispositivos (FAT)*.

Hay comandos que hacen lo mismo, pero equivocarse en una letra ahí **borra otro disco**. Para esto, mejor las ventanas.

#### Paso 3 · Copiar un archivo
Copiá la carpeta **`EFI`** entera (la que está *adentro* de `pendrive`) a la raíz del pendrive. Eso es todo. No hace falta Rufus ni ningún programa para «grabar».

Comprobalo: en Windows tiene que existir `E:\EFI\BOOT\BOOTX64.EFI`. Después, expulsalo con *Quitar hardware de forma segura* o *Expulsar*.

#### Paso 4 · Secure Boot
**Secure Boot** (*arranque seguro*) es una defensa: el firmware solo arranca programas **firmados** por alguien en quien confía. El tuyo no tiene firma, así que lo rechaza. Es bueno que exista: por eso se apaga un ratito, y **se vuelve a prender al terminar**.

> **Antes, en Windows:** si el disco está cifrado (*BitLocker* o *Cifrado de dispositivo*), al cambiar esto la PC puede pedir la **clave de recuperación**. Buscala primero en [account.microsoft.com/devices/recoverykey](https://account.microsoft.com/devices/recoverykey) y anotala. Si no la encontrás, no sigas en esa PC: usá otra, o quedate con QEMU.

1. Entrá a la configuración del firmware. En Windows: *Inicio* → mantené **Shift** y tocá *Reiniciar* → *Solucionar problemas* → *Opciones avanzadas* → *Configuración de firmware UEFI*. O, al prender, tocá varias veces **F2** o **Supr**.
2. Buscá *Secure Boot* (en *Boot* o *Security*) y ponelo en **Disabled**.
3. Guardá y salí: casi siempre es **F10**. No toques nada más.

#### Paso 5 · Arrancar
Con la PC apagada, enchufá el pendrive. Prendela y tocá varias veces la tecla del **menú de arranque**:

| Marca | Tecla |
|---|---|
| Dell, Lenovo, Acer | F12 |
| HP | F9 (o Esc y después F9) |
| Asus | F8 en las de escritorio, Esc en las notebooks |
| MSI, ASRock | F11 |
| Gigabyte | F12 |

Elegí el pendrive (a veces dice *UEFI:* y la marca). **Y ahí está. Tu programa, en una PC sin sistema.**

#### Paso 6 · Dejar todo como estaba
Apagá, sacá el pendrive, entrá a la configuración y volvé a prender **Secure Boot**. La PC arranca como siempre.

#### Si no anda

| Qué pasa | Qué mirar |
|---|---|
| El pendrive no aparece en el menú | que sea FAT32 y que la ruta sea `EFI\BOOT\BOOTX64.EFI` |
| Dice *Security violation* o *Invalid signature* | Secure Boot sigue prendido |
| La pantalla queda negra | probalo en QEMU; si ahí anda, probá en otra PC |
| Todo sale inclinado | en algún lado usaste el ancho en lugar de `pps` |
| Los colores están cambiados | algunas placas guardan rojo, verde, azul al revés; lo dice *Info*, en el lugar 12 (0 o 1) |

#### Recordar sin disco: la NVRAM
La placa tiene una memoria chiquita que no se borra al apagar. Ahí van las **variables del firmware**. Cada una tiene un nombre, un GUID de quién es, opciones y unos pocos bytes. Se usan con `GetVariable` y `SetVariable`, de `RuntimeServices`.

Es para cosas chicas, y se gasta con las escrituras: guardá **solo si cambió**, nunca en un bucle.

### Código de ejemplo

main.asm
```asm
include 'efi.inc'

inicio:
        sub     rsp, 40
        call    abrir
        mov     rcx, r12
        mov     edx, 0Eh                ; amarillo
        call    qword [r12 + SetAttribute]
        mov     rcx, r12
        mov     edx, 34
        mov     r8d, 12
        call    qword [r12 + SetCursorPosition]
        lea     rdx, [texto]
        call    escribir
fin:
        jmp     fin

section '.data' data readable writeable
texto   du 'Esta PC la encendi yo.', 0

section '.reloc' fixups data readable discardable
```

efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

### Salida esperada

```












                                  Esta PC la encendi yo.
```

### ¿Para qué sirve?

Los pendrives para instalar Windows o Linux, los programas para probar la memoria y los que rescatan una PC rota son **esto mismo**: un FAT32 con un archivo en `EFI\BOOT`.

### Errores habituales

**Troll: formatear la unidad equivocada.** Es el único paso con el que se puede perder algo. Mirá la letra **y** el tamaño, dos veces.

**Esqueleto: el nombre cambiado.** `BOOTX64.EFI.exe`, o la carpeta `pendrive` copiada entera adentro del pendrive: el firmware no lo encuentra.

**Ogro: esperar una tecla y no leerla.** La próxima espera vuelve en el acto.

**Ogro: olvidarse de prender Secure Boot otra vez.** La PC anda, pero queda con una defensa menos.

**Orco: guardar en la NVRAM en un bucle.** Aguanta una cantidad limitada de escrituras.

### Prueba del sello

- ¿Qué formato y qué ruta tiene que tener el pendrive?
- ¿Para qué sirve Secure Boot y por qué hay que apagarlo un rato?
- ¿Qué hay que tener a mano antes, si el disco está cifrado?
- ¿Qué diferencia hay entre `WaitForEvent` y `ReadKeyStroke`?
- ¿Dónde se puede guardar algo si no hay disco?

### Referencias

- [El gestor de arranque](https://uefi.org/specs/UEFI/2.10/03_Boot_Manager.html) · por qué busca `\EFI\BOOT\BOOTX64.EFI` · la especificación oficial, en inglés
- [UEFI](https://wiki.osdev.org/UEFI) · probar en una máquina de verdad · OSDev, en inglés

### Micro-misión R05-N12-P1 · Tocá una tecla para empezar

```meta
lugar: La Puerta del Despertar
personajes: Nova del Despertar, Gheco, Kira
criatura: ogre
carta: esperar no es leer | WaitForEvent avisa que hay una tecla; ReadKeyStroke la saca de la fila
recompensa: xp 30, oro 30
```

#### Escena
—Un juego no arranca así, de golpe —opina Kira—. Tiene **pantalla de inicio**. Gheco toca una tecla para empezar… y el juego se termina. —¡Yo toqué **una**!

#### Gheco sugiere
`WaitForEvent` avisa que hay una tecla, pero **no la saca**: queda ahí, esperando que alguien la lea. La próxima vez que esperes, vuelve en el acto, por la misma tecla.

Después de esperar hay que leerla con `ReadKeyStroke`, aunque no te importe cuál fue.

#### Desafío
Sacá la tecla de la fila cada vez que esperás una.

#### Pasos
1. Ejecutá y tocá una sola tecla: pasa las dos pantallas.
2. En `esperar`, borrá `; aca falta sacar la tecla`.
3. Escribí `mov     rcx, [rbx + ConIn]`.
4. Abajo, `lea     rdx, [tecla]` y `call    qword [rcx + ReadKeyStroke]`.

#### Código inicial
```asm
include 'efi.inc'

inicio:
        sub     rsp, 40
        call    abrir
        lea     rdx, [titulo]
        call    escribir
        call    esperar
        lea     rdx, [nivel]
        call    escribir
        call    esperar
        lea     rdx, [final]
        call    escribir
fin:
        jmp     fin

esperar:                                ; dormir hasta que haya una tecla
        sub     rsp, 40
        mov     ecx, 1
        mov     rax, [rbx + ConIn]
        lea     rdx, [rax + WaitForKey]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        ; aca falta sacar la tecla
        add     rsp, 40
        ret

section '.data' data readable writeable
align 8
cual    dq 0
tecla   dw 0, 0
titulo  du 'JUNTA LAS GEMAS', 13, 10, 'Toca una tecla para empezar.', 13, 10, 0
nivel   du 13, 10, 'Nivel 1. Otra tecla para seguir.', 13, 10, 0
final   du 13, 10, 'Eso es todo.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Archivos
efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

#### Entrada
```
tecla x
```

#### Salida esperada
```
JUNTA LAS GEMAS
Toca una tecla para empezar.

Nivel 1. Otra tecla para seguir.
```

#### Solución
```asm
include 'efi.inc'

inicio:
        sub     rsp, 40
        call    abrir
        lea     rdx, [titulo]
        call    escribir
        call    esperar
        lea     rdx, [nivel]
        call    escribir
        call    esperar
        lea     rdx, [final]
        call    escribir
fin:
        jmp     fin

esperar:                                ; dormir hasta que haya una tecla
        sub     rsp, 40
        mov     ecx, 1
        mov     rax, [rbx + ConIn]
        lea     rdx, [rax + WaitForKey]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        mov     rcx, [rbx + ConIn]
        lea     rdx, [tecla]
        call    qword [rcx + ReadKeyStroke]
        add     rsp, 40
        ret

section '.data' data readable writeable
align 8
cual    dq 0
tecla   dw 0, 0
titulo  du 'JUNTA LAS GEMAS', 13, 10, 'Toca una tecla para empezar.', 13, 10, 0
nivel   du 13, 10, 'Nivel 1. Otra tecla para seguir.', 13, 10, 0
final   du 13, 10, 'Eso es todo.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Al superarla
Una tecla, una pantalla.

—Ahora parece un juego **de verdad** —dice Kira.

—*Es* un juego de verdad —dice Gheco, ofendidísimo.

#### Imagen
- Kira le muestra a Gheco una máquina de arcade de vidrio con la pantalla de inicio encendida (sin texto).
- Una fila de teclas de luz esperando turno frente a una ventanilla.

### Micro-misión R05-N12-P2 · ¿Otra?

```meta
lugar: La Puerta del Despertar
personajes: Nova del Despertar, Gheco
criatura: ogre
carta: or ax, 20h | pasa una letra a minúscula: entre la «S» y la «s» hay un solo bit
recompensa: xp 30, oro 30
```

#### Escena
Gheco gana. El juego le pregunta si quiere otra. Gheco aprieta **S**, bien grande, con mayúscula, porque está emocionado. *Gracias por jugar*, dice el juego. —¡PERO SI DIJE QUE SÍ!

#### Gheco sugiere
Para la máquina, `S` es el carácter 53h y `s`, el 73h: son distintos.

La diferencia entre una mayúscula y su minúscula es **siempre 20h**, un solo bit. `or ax, 20h` lo prende: si era mayúscula pasa a minúscula, y si ya era minúscula queda igual.

Así alcanza con comparar una sola vez.

#### Desafío
Aceptá la S mayúscula y la minúscula.

#### Pasos
1. Ejecutá: con `S` mayúscula se despide.
2. Borrá `; aca falta que de lo mismo mayuscula o minuscula`.
3. Escribí `or      ax, 20h`.

#### Código inicial
```asm
include 'efi.inc'

inicio:
        sub     rsp, 40
        call    abrir
partida:
        inc     word [cifra]            ; de '0' a '1', de '1' a '2'...
        lea     rdx, [jugar]
        call    escribir
        lea     rdx, [otra]
        call    escribir
        call    esperar
        mov     ax, [tecla + 2]         ; la letra
        ; aca falta que de lo mismo mayuscula o minuscula
        cmp     ax, 's'
        je      partida
        lea     rdx, [chau]
        call    escribir
fin:
        jmp     fin

esperar:                                ; dormir hasta que haya una tecla
        sub     rsp, 40
        mov     ecx, 1
        mov     rax, [rbx + ConIn]
        lea     rdx, [rax + WaitForKey]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        mov     rcx, [rbx + ConIn]
        lea     rdx, [tecla]
        call    qword [rcx + ReadKeyStroke]
        add     rsp, 40
        ret

section '.data' data readable writeable
align 8
cual    dq 0
tecla   dw 0, 0
jugar   du 'Partida '
cifra   du '0', '. ', 0
otra    du 'Otra? (S/N)', 13, 10, 0
chau    du 'Gracias por jugar.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Archivos
efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

#### Entrada
```
escribir Ssn
```

#### Salida esperada
```
Partida 1. Otra? (S/N)
Partida 2. Otra? (S/N)
Partida 3. Otra? (S/N)
Gracias por jugar.
```

#### Solución
```asm
include 'efi.inc'

inicio:
        sub     rsp, 40
        call    abrir
partida:
        inc     word [cifra]            ; de '0' a '1', de '1' a '2'...
        lea     rdx, [jugar]
        call    escribir
        lea     rdx, [otra]
        call    escribir
        call    esperar
        mov     ax, [tecla + 2]         ; la letra
        or      ax, 20h                 ; siempre minuscula
        cmp     ax, 's'
        je      partida
        lea     rdx, [chau]
        call    escribir
fin:
        jmp     fin

esperar:                                ; dormir hasta que haya una tecla
        sub     rsp, 40
        mov     ecx, 1
        mov     rax, [rbx + ConIn]
        lea     rdx, [rax + WaitForKey]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        mov     rcx, [rbx + ConIn]
        lea     rdx, [tecla]
        call    qword [rcx + ReadKeyStroke]
        add     rsp, 40
        ret

section '.data' data readable writeable
align 8
cual    dq 0
tecla   dw 0, 0
jugar   du 'Partida '
cifra   du '0', '. ', 0
otra    du 'Otra? (S/N)', 13, 10, 0
chau    du 'Gracias por jugar.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Al superarla
Partida 1. Partida 2. Partida 3. Partida 4.

—*¿Cuántas más?* —pregunta Sinapsis.

—*Shhh* —dice el Dragón, con la nariz pegada al vidrio—. *Está por ganar.*

#### Imagen
- Gheco, los ojos brillantes, aprieta una tecla enorme con las dos manos.
- El Dragón del Despertar y Sinapsis miran por encima del hombro de Gheco cómo juega.

### Micro-misión R05-N12-P3 · La memoria que no se borra

```meta
lugar: La Puerta del Despertar
personajes: Nova del Despertar, Sinapsis
criatura: skeleton
carta: SetVariable(nombre, de quién, 7, bytes, dato) | guarda algo en la memoria de la placa
recompensa: xp 40, oro 40
```

#### Escena
—¿Y mi récord? —Se apagó la PC, Gheco. —¿Y? —Que no hay disco. No hay archivos. **No hay dónde anotarlo**. Sinapsis levanta un filamento. —*Hay un lugar. Chiquito.*

#### Gheco sugiere
La placa tiene una memoria que no se borra al apagar: la **NVRAM** (*non-volatile RAM*, memoria no volátil). Ahí el firmware guarda, por ejemplo, desde qué disco arrancar.

Se escribe con `SetVariable`: el nombre, un GUID (para no pisar las de otro), las **opciones**, cuántos bytes y la dirección del dato. Está en los servicios que quedan siempre, `RuntimeServices`.

Las opciones se suman:
- 1: que **no se borre** al apagar;
- 2: que se vea en el arranque;
- 4: que la vea también el sistema.

Con 2 solo, se pierde: el programa guarda, reinicia, no encuentra nada, guarda, reinicia…

Para reiniciar se usa `ResetSystem`, también de `RuntimeServices`, con un 0 en `ECX`. En la próxima micro-misión vas a ver la otra: apagar.

#### Desafío
Guardá el récord para que siga ahí después de reiniciar.

#### Pasos
1. Ejecutá: la PC se reinicia una y otra vez.
2. En `mov     r8d, 2`, cambiá el 2 por **7** (1 + 2 + 4).
3. Ejecutá y mirá la bitácora: arranca, no encuentra nada, guarda, reinicia, **y se acuerda**.

#### Código inicial
```asm
include 'efi.inc'

inicio:
        sub     rsp, 40
        call    abrir
        mov     r14, [rbx + RuntimeServices]

        lea     rcx, [nombre]           ; leer: como se llama
        lea     rdx, [mi_guid]          ; de quien es
        xor     r8d, r8d
        lea     r9, [cuanto]            ; cuanto lugar tengo
        lea     rax, [record]
        mov     [rsp + 32], rax         ; donde dejarlo
        call    qword [r14 + GetVariable]
        test    rax, rax
        jz      .estaba

        mov     dword [record], '9'     ; primera vez: guardar un 9
        lea     rcx, [nombre]
        lea     rdx, [mi_guid]
        mov     r8d, 2                  ; que se pierda al apagar
        mov     r9d, 4                  ; cuantos bytes
        lea     rax, [record]
        mov     [rsp + 32], rax
        call    qword [r14 + SetVariable]

        xor     ecx, ecx                ; 0 = reiniciar
        xor     edx, edx
        xor     r8d, r8d
        xor     r9d, r9d
        call    qword [r14 + ResetSystem]
.estaba:
        lea     rdx, [texto]
        call    escribir
        lea     rdx, [record]
        call    escribir
fin:
        jmp     fin

section '.data' data readable writeable
align 8
cuanto  dq 4
record  dd 0
mi_guid dd 04E6F7661h                   ; un GUID propio: 16 bytes elegidos al azar
        dw 04765h, 0A15Fh
        db 8Bh, 21h, 0D0h, 3Eh, 77h, 5Ch, 19h, 0E4h
nombre  du 'RecordDeNova', 0
texto   du 'Me apague, volvi, y me acuerdo. Record: ', 0

section '.reloc' fixups data readable discardable
```

#### Archivos
efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

#### Salida esperada
```
Me apague, volvi, y me acuerdo. Record: 9
```

#### Solución
```asm
include 'efi.inc'

inicio:
        sub     rsp, 40
        call    abrir
        mov     r14, [rbx + RuntimeServices]

        lea     rcx, [nombre]           ; leer: como se llama
        lea     rdx, [mi_guid]          ; de quien es
        xor     r8d, r8d
        lea     r9, [cuanto]            ; cuanto lugar tengo
        lea     rax, [record]
        mov     [rsp + 32], rax         ; donde dejarlo
        call    qword [r14 + GetVariable]
        test    rax, rax
        jz      .estaba

        mov     dword [record], '9'     ; primera vez: guardar un 9
        lea     rcx, [nombre]
        lea     rdx, [mi_guid]
        mov     r8d, 7                  ; 1 no se borra + 2 en el arranque + 4 en el sistema
        mov     r9d, 4                  ; cuantos bytes
        lea     rax, [record]
        mov     [rsp + 32], rax
        call    qword [r14 + SetVariable]

        xor     ecx, ecx                ; 0 = reiniciar
        xor     edx, edx
        xor     r8d, r8d
        xor     r9d, r9d
        call    qword [r14 + ResetSystem]
.estaba:
        lea     rdx, [texto]
        call    escribir
        lea     rdx, [record]
        call    escribir
fin:
        jmp     fin

section '.data' data readable writeable
align 8
cuanto  dq 4
record  dd 0
mi_guid dd 04E6F7661h                   ; un GUID propio: 16 bytes elegidos al azar
        dw 04765h, 0A15Fh
        db 8Bh, 21h, 0D0h, 3Eh, 77h, 5Ch, 19h, 0E4h
nombre  du 'RecordDeNova', 0
texto   du 'Me apague, volvi, y me acuerdo. Record: ', 0

section '.reloc' fixups data readable discardable
```

#### Al superarla
La máquina se apaga. Vuelve. Y lo primero que dice es el récord.

—¡Se acordó de **mí**! —dice Gheco, y se le escapa una lagrimita.

#### Imagen
- Un cajoncito luminoso en una placa de vidrio donde Sinapsis guarda una ficha con un filamento de luz.
- Gheco emocionado abraza una máquina que acaba de encenderse.

### Micro-misión R05-N12-P4 · Buenas noches

```meta
lugar: La Puerta del Despertar
personajes: Nova del Despertar, Gheco, Sinapsis, la Portera, el Dragón del Despertar
criatura: troll
carta: ResetSystem(2, 0, 0, 0) | 0 reinicia; 2 apaga la PC
recompensa: xp 45, oro 45
item: Pendrive del Despertar
```

#### Escena
Es tarde. El Dragón bosteza (sin nube, esta vez). —Hay que saber encender —dice la Portera, buscando el abrigo— **y hay que saber apagar**, querida.

#### Gheco sugiere
Un programa sin sistema no puede «cerrarse»: no hay a dónde volver. Lo prolijo es apagar la PC con `ResetSystem`, de `RuntimeServices`. Su primer dato dice cómo: **0** reinicia y **2** apaga.

Antes conviene esperar un segundo, para que se llegue a leer la despedida. `Stall` cuenta en microsegundos y está en `R13`.

#### Desafío
Hacé que la opción A espere un segundo y apague la PC de verdad.

#### Pasos
1. Ejecutá y tocá `a`: se reinicia y vuelve al menú.
2. Borrá `; aca falta esperar un segundo`.
3. Escribí `mov     ecx, 1000000` y, abajo, `call    qword [r13 + Stall]`.
4. Más abajo, cambiá `mov     ecx, 0` por `mov     ecx, 2`.

#### Código inicial
```asm
include 'efi.inc'

inicio:
        sub     rsp, 40
        call    abrir
menu:
        lea     rdx, [opciones]
        call    escribir
        call    esperar
        mov     ax, [tecla + 2]
        or      ax, 20h
        cmp     ax, 'a'
        je      apagar
        lea     rdx, [jugando]
        call    escribir
        jmp     menu

apagar:
        lea     rdx, [chau]
        call    escribir
        ; aca falta esperar un segundo
        mov     rax, [rbx + RuntimeServices]
        mov     ecx, 0                  ; 0 = reiniciar
        xor     edx, edx
        xor     r8d, r8d
        xor     r9d, r9d
        call    qword [rax + ResetSystem]

esperar:                                ; dormir hasta que haya una tecla
        sub     rsp, 40
        mov     ecx, 1
        mov     rax, [rbx + ConIn]
        lea     rdx, [rax + WaitForKey]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        mov     rcx, [rbx + ConIn]
        lea     rdx, [tecla]
        call    qword [rcx + ReadKeyStroke]
        add     rsp, 40
        ret

section '.data' data readable writeable
align 8
cual    dq 0
tecla   dw 0, 0
opciones du 'J = jugar   A = apagar', 13, 10, 0
jugando du 'Jugaste. Muy bien.', 13, 10, 0
chau    du 'Buenas noches.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Archivos
efi.inc
```asm
; efi.inc - el comienzo de todo programa UEFI: el formato, los desplazamientos y dos rutinas.
format PE64 efi
entry inicio

; en la tabla del sistema (llega en RDX)
ConIn           = 48                    ; el teclado
ConOut          = 64                    ; la pantalla de texto
RuntimeServices = 88                    ; los servicios que quedan siempre
BootServices    = 96                    ; los servicios de arranque
; en ConOut
OutputString      = 8
SetAttribute      = 40
ClearScreen       = 48
SetCursorPosition = 56
EnableCursor      = 64
; en ConIn
ReadKeyStroke = 8
WaitForKey    = 16
; en BootServices
CreateEvent    = 80
SetTimer       = 88
WaitForEvent   = 96
Stall          = 248
LocateProtocol = 320
; en RuntimeServices
GetVariable = 72
SetVariable = 88
ResetSystem = 104

section '.text' code executable readable

; abrir: RBX = la tabla del sistema, R12 = ConOut, R13 = BootServices. Limpia la pantalla.
abrir:
        sub     rsp, 40
        mov     rbx, rdx
        mov     r12, [rbx + ConOut]
        mov     r13, [rbx + BootServices]
        mov     rcx, r12
        call    qword [r12 + ClearScreen]
        add     rsp, 40
        ret

; escribir: RDX = un texto hecho con du, terminado en 0
escribir:
        sub     rsp, 40
        mov     rcx, r12
        call    qword [r12 + OutputString]
        add     rsp, 40
        ret
```

#### Entrada
```
tecla j
tecla a
```

#### Salida esperada
```
J = jugar   A = apagar
Jugaste. Muy bien.
J = jugar   A = apagar
Buenas noches.
```

#### Solución
```asm
include 'efi.inc'

inicio:
        sub     rsp, 40
        call    abrir
menu:
        lea     rdx, [opciones]
        call    escribir
        call    esperar
        mov     ax, [tecla + 2]
        or      ax, 20h
        cmp     ax, 'a'
        je      apagar
        lea     rdx, [jugando]
        call    escribir
        jmp     menu

apagar:
        lea     rdx, [chau]
        call    escribir
        mov     ecx, 1000000            ; un segundo
        call    qword [r13 + Stall]
        mov     rax, [rbx + RuntimeServices]
        mov     ecx, 2                  ; 2 = apagar
        xor     edx, edx
        xor     r8d, r8d
        xor     r9d, r9d
        call    qword [rax + ResetSystem]

esperar:                                ; dormir hasta que haya una tecla
        sub     rsp, 40
        mov     ecx, 1
        mov     rax, [rbx + ConIn]
        lea     rdx, [rax + WaitForKey]
        lea     r8, [cual]
        call    qword [r13 + WaitForEvent]
        mov     rcx, [rbx + ConIn]
        lea     rdx, [tecla]
        call    qword [rcx + ReadKeyStroke]
        add     rsp, 40
        ret

section '.data' data readable writeable
align 8
cual    dq 0
tecla   dw 0, 0
opciones du 'J = jugar   A = apagar', 13, 10, 0
jugando du 'Jugaste. Muy bien.', 13, 10, 0
chau    du 'Buenas noches.', 13, 10, 0

section '.reloc' fixups data readable discardable
```

#### Al superarla
Las luces se apagan una por una. Quedan ellos, y una máquina oscura en el medio de la sala: **la Puerta del Despertar**. Nunca la encendió nadie.

Nova saca del guantelete una cosita de metal, del tamaño de una uña. Un pendrive. Adentro hay un solo archivo.

—¿Entra todo ahí? —pregunta Gheco.

—Sobra lugar.

Lo apoya en la máquina. No dice ninguna palabra mágica. No le pide permiso a nadie. Un punto de luz, una raya, una caja, un amanecer. La máquina respira.

—*Las encendí todas juntas una sola vez* —cuenta el Dragón, mirándola—. *Me lo pidieron. Apuntaban todas al mismo lugar: a un portal.*

—¿Quién te lo pidió?

El Dragón piensa largo rato.

—*No me dijo el nombre. Pero escribía las órdenes igual que vos. **De a una.***

Nova mira para arriba. El rayo del vitral sigue subiendo. Empezó con un `mov`, adentro de un gólem de bronce que no sabía caminar.

—Bueno —dice, y se acomoda el guantelete—. Entonces ya sé el idioma.

#### Imagen
- Nova del Despertar apoya un pendrive diminuto en una máquina antigua y oscura, y de ella sale una luz de amanecer que ilumina a Gheco, Sinapsis, Kira, la Portera, el Guardián dormido y el Dragón.
- Plano desde abajo: el rayo de luz del vitral sube y se pierde entre las estrellas de la Constelación, con todas las máquinas encendidas apuntando al mismo lugar.
