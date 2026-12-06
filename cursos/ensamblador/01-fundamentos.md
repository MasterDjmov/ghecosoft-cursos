# RAMA R01 · Fundamentos: Nova aprende a hablar y a guardar

```meta
tipo: tronco
posicion: 1
```

## R01-N01 · La voz del Gólem: mostrar textos

```meta
tipo: tema
criatura: orc
padre: R00-N01
precio: 0
temas: prog.salida, maq.interrupciones, maq.direcciones
```

### Crónica

Nova ya mueve palancas, pero nadie se entera: el Gólem sigue mudo. En su cara hay un **ojo** redondo de cristal, apagado.

—Ese ojo es mi pantalla —dice {mentor}—. Lo enciendo cuando me pedís una **interrupción**: una llamada a DOS, el viejo guardián que sabe escribir en él.

Gheco se cuelga del borde del ojo. —El número mágico es **21h** —dice—. Ponés el pedido en AH, los datos donde corresponda, y decís `int 21h`. Es como llamar a una función que ya viene hecha.

### Objetivos

Mostrar texto en pantalla con `INT 21h`: un carácter con la función **02h** y una cadena con la **09h**.
Entender la diferencia entre la **dirección** de un texto (`offset`) y el texto mismo, el **`'$'`** que marca
dónde termina y los códigos **13 y 10** que bajan de renglón. Al final, mostrar un **dígito** sumándole `'0'`.

### Antes de empezar

- La Clase 0: registros, `mov`, hexadecimal, AH y AL.

### Explicación

#### Interrupciones: pedirle algo a DOS
El Gólem no sabe dibujar letras solo: le pide ayuda a **DOS** con la orden `int 21h` («interrupción 21h»).
Antes de llamarla, en **AH** va el **número de pedido** (qué querés que haga) y en otros registros, los datos.

> **Puente con otras lenguas.** `int 21h` es lo que hay debajo de un `print()` de Python o un `printf` de C:
> una llamada a una rutina que ya viene hecha, que sabe escribir en la pantalla.

#### Un carácter: la función 02h
```asm
mov dl, 'N'      ; DL = el carácter a mostrar (su código ASCII)
mov ah, 02h      ; pedido 02h: «mostrá el carácter de DL»
int 21h          ; ¡llamada!
```
`'N'` entre comillas simples es el **código ASCII** de la letra N (78, o 4Eh). Para el Gólem, las letras
son números.

#### Una cadena: la función 09h
Un texto se guarda en los cajones, en la sección `.data`, con un **nombre**:
```asm
.data
saludo db 'Hola, soy Nova$'
```
`db` quiere decir *define byte*: guarda un byte por cada letra, una al lado de la otra. El **`'$'`** del final
marca dónde termina el texto: la función 09h escribe letras **hasta encontrar un `$`**.

Para mostrarlo, la función 09h necesita saber **dónde empieza** el texto: su **dirección**, que se consigue con
`offset`:
```asm
mov dx, offset saludo   ; DX = la DIRECCIÓN de saludo (dónde está el primer cajón)
mov ah, 09h             ; pedido 09h: «mostrá la cadena que empieza en DX, hasta el $»
int 21h
```

#### Dirección y contenido
Es la idea más importante del ensamblador, y la vas a ver en todos los nodos:
- `offset saludo` es **dónde está** el texto (un número de cajón).
- `saludo` solo es **lo que hay** en ese cajón (la letra `H`).

La función 09h quiere el **dónde**. Si te olvidás del `offset`, DOS va a escribir desde un cajón cualquiera
y sale basura.

> **Puente con otras lenguas.** Es la misma idea que los **punteros** de C: `char *p` guarda una dirección y
> `*p` lo que hay ahí. En Python no se ve, pero pasa igual por debajo.

#### Bajar de renglón: 13 y 10
Para empezar un renglón nuevo se usan dos códigos: **13** (volver al principio del renglón) y **10** (bajar
uno). Van en el texto, separados por comas:
```asm
dos_lineas db 'Primera', 13, 10, 'Segunda$'
```

#### Mostrar un dígito: sumar `'0'`
Si DL vale 3, la función 02h muestra el carácter de código 3, que no es el **3** que vemos. El carácter `'3'`
tiene el código 51. El truco: los dígitos están seguidos en la tabla ASCII (`'0'` = 48, `'1'` = 49…), así que
**sumando `'0'`** el número se convierte en su dígito:
```asm
mov dl, 3
add dl, '0'      ; DL = 3 + 48 = 51 = '3'
mov ah, 02h
int 21h          ; muestra 3
```
`add` suma, y `add destino, valor` es como `destino = destino + valor`. Este truco solo sirve para un dígito (0 a 9); los números más grandes vienen más adelante.

> **Puente con otras lenguas.** Es lo que hace `str(3)` en Python o `%d` en el `printf` de C: convertir un
> número en los caracteres que lo representan.

### Código de ejemplo

```asm
.model small
.stack 100h
.data
saludo db 'Hola, soy Nova', 13, 10, '$'
.code
main proc
    mov ax, @data
    mov ds, ax

    mov dx, offset saludo   ; dónde empieza el texto
    mov ah, 09h             ; mostrar cadena
    int 21h

    mov dl, 'N'             ; un carácter
    mov ah, 02h
    int 21h

    mov dl, 7               ; un dígito: 7 + '0' = '7'
    add dl, '0'
    mov ah, 02h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

### Salida esperada

```
Hola, soy Nova
N7
```

### ¿Para qué sirve?

Mostrar resultados es lo primero que hace cualquier programa. Además, la idea de **dirección y contenido**
es la base de los punteros de C, de los arreglos en todas las lenguas y de cómo se pasan datos grandes a una
función sin copiarlos.

### Errores habituales

**Orco: el texto sin `$`.** Si falta el `'$'`, DOS sigue escribiendo cajones de más hasta toparse con uno por casualidad. Sale basura, o el Gólem se detiene con `INT 21h/09h: la cadena no termina en '$'`.

**Ogro: el `offset` que falta.** Con `mov dx, saludo`, para el ensamblador `saludo` es un **byte** (la H) y DX es de 16 bits, así que aparece un goblin: `Operands must be the same size: 2 - 1`. Lo que se quería era la **dirección**, o sea, `mov dx, offset saludo`.

**Ogro: el dígito sin `'0'`.** Con `mov dl, 5` y la función 02h sale un símbolo raro (el carácter de código 5), no un 5.

### Referencias

- [Lista de interrupciones del DOS y de la BIOS](https://dosasm.github.io/docs/references/list_Interrupt.en) (en inglés):
  qué hace cada `INT` y cada servicio de `INT 21h`, según el número que se pone en `AH`. Sirve para consultar cuando
  aparece una que no conocés. En este curso usamos, sobre todo, `INT 21h` con `AH = 09h` (mostrar un texto terminado
  en `$`), `AH = 02h` (mostrar una letra), `AH = 01h` (leer una tecla) y `AH = 4Ch` (terminar el programa).

### Micro-misión R01-N01-P1 · El ojo se enciende

```meta
lugar: El ojo del Gólem
personajes: Nova, Gheco, Axón
carta: INT 21h, 02h | DL = el carácter · AH = 02h · int 21h · como print() de un solo carácter
recompensa: xp 10, oro 10
```

#### Escena
Nova junta coraje y le pide al Gólem que muestre su inicial en el ojo. —Una sola letra —dice—. La **N**.

#### Gheco sugiere
Para mostrar algo en la pantalla, el programa le **pide** un servicio a DOS (el sistema que corre el Gólem). El pedido se hace con `int 21h` (*interrupción 21h*), y antes se deja en `AH` **qué** se pide:

- `AH = 02h` quiere decir «mostrá un carácter»;
- el carácter va en `DL`, entre comillas simples.

```asm
mov dl, 'A'
mov ah, 02h
int 21h
```

Muestra una **A**.

#### Desafío
Completá la orden que falta para que el ojo muestre la letra **N**.

#### Pasos
1. Buscá `mov dl, ___`.
2. Cambiá `___` por `'N'`, con comillas simples (la letra).
3. Tocá **Ejecutar**. El ojo tiene que mostrar `N`.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov dl, ___
    mov ah, 02h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
N
```

#### Solución
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov dl, 'N'
    mov ah, 02h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
El ojo del Gólem se enciende con una **N** verde, temblorosa. Nova se queda mirándola un rato largo. —Es mi nombre. Bueno, el principio.

#### Imagen
- La cara de un gólem de bronce gigante con un único ojo redondo de cristal que brilla con una letra N verde.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) mira el ojo desde adentro, con las manos juntas.
- Gheco (gecko de luz cian con antiparras, chiquito) colgado del borde del ojo.

### Micro-misión R01-N01-P2 · Una frase entera

```meta
lugar: El ojo del Gólem
personajes: Nova, Gheco
carta: INT 21h, 09h | DX = offset texto · AH = 09h · int 21h · escribe hasta el $
recompensa: xp 10, oro 10
```

#### Escena
Letra por letra tarda una eternidad. —¿No puedo mostrar una frase de una vez? —pregunta Nova.

#### Gheco sugiere
La función `09h` de DOS muestra un **texto entero**, no un solo carácter. Necesita saber **dónde empieza** el texto en la memoria: su **dirección**, que va en `DX`.

```asm
mov dx, offset saludo
mov ah, 09h
int 21h
```

`offset saludo` es la dirección del cajón donde empieza `saludo`.

¿Y `saludo` de dónde sale? Arriba, en `.data`, dice `saludo db 'Hola, soy Nova$'`: **`db`** (*define byte*) guarda el texto en cajones seguidos, una letra por cajón, y le pone el nombre `saludo` al primero. El **`$`** del final marca dónde termina: la `09h` muestra letras hasta encontrarlo.

#### Desafío
El texto ya está guardado en `saludo`. Completá la orden para que DX tenga **su dirección** y el ojo muestre la frase.

#### Pasos
1. Buscá `mov dx, ___`.
2. Cambiá `___` por `offset saludo`. `offset` da la dirección donde empieza el texto.
3. Tocá **Ejecutar**. Tiene que salir `Hola, soy Nova`.

#### Código inicial
```asm
.model small
.stack 100h
.data
saludo db 'Hola, soy Nova$'
.code
main proc
    mov ax, @data
    mov ds, ax

    mov dx, ___
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
Hola, soy Nova
```

#### Solución
```asm
.model small
.stack 100h
.data
saludo db 'Hola, soy Nova$'
.code
main proc
    mov ax, @data
    mov ds, ax

    mov dx, offset saludo
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
«Hola, soy Nova» aparece en el ojo, de una sola vez. Desde arriba, en las Forjas, alguien deja caer un martillo. —¿El Gólem… habló? —se oye a lo lejos.

#### Imagen
- El ojo redondo de cristal de un gólem de bronce, encendido con una línea de luz verde, vista desde adentro de la cabeza.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) saluda con la mano hacia el ojo.
- Gheco (gecko de luz cian con antiparras, chiquito) sobre su hombro.

### Micro-misión R01-N01-P3 · El orco del dólar

```meta
lugar: La pared de los cajones
personajes: Nova, Gheco
criatura: orc
carta: El $ final | La función 09h escribe hasta encontrar un $ · sin $, sigue de largo
recompensa: xp 10, oro 10
```

#### Escena
Nova guarda una frase nueva, pero el ojo se llena de símbolos raros y el Gólem se frena. Detrás de los cajones gruñe un **orco**.

#### Gheco sugiere
La función 09h escribe **hasta el `$`**. Si falta, sigue leyendo los cajones de al lado. Agregalo al final del texto, adentro de las comillas.

#### Desafío
Arreglá el texto para que el ojo muestre solo **Despierta** y nada más.

#### Pasos
1. Buscá `grito db 'Despierta'`, arriba en `.data`.
2. Agregá `$` al final, adentro de las comillas: `'Despierta$'`. El `$` marca dónde termina el texto.
3. Tocá **Ejecutar**. Tiene que salir solo `Despierta`.

#### Código inicial
```asm
.model small
.stack 100h
.data
grito db 'Despierta'
.code
main proc
    mov ax, @data
    mov ds, ax

    mov dx, offset grito
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
Despierta
```

#### Solución
```asm
.model small
.stack 100h
.data
grito db 'Despierta$'
.code
main proc
    mov ax, @data
    mov ds, ax

    mov dx, offset grito
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
El orco se queda sin cajones que revolver y se va refunfuñando. Nova anota en su memoria: *todo texto termina en `$`*.

#### Imagen
- Una pared enorme de cajoncitos de bronce, algunos abiertos y desordenados.
- Un orco verde y gruñón revuelve los cajones.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) le cierra un cajón en la cara, decidida.
- Gheco (gecko de luz cian con antiparras, chiquito) sostiene una moneda de bronce lisa.

### Micro-misión R01-N01-P4 · Dos renglones

```meta
lugar: El ojo del Gólem
personajes: Nova, Gheco
carta: 13, 10 | 13 vuelve al principio del renglón · 10 baja uno · como el \n de Python y C
recompensa: xp 10, oro 10
```

#### Escena
Nova quiere escribir su nombre y abajo el del Gólem, pero los dos le salen pegados en el mismo renglón.

#### Gheco sugiere
Para bajar de renglón se ponen los códigos **13** y **10** dentro del texto, separados por comas: `'uno', 13, 10, 'dos$'`.

#### Desafío
Completá el texto para que **Nova** quede en un renglón y **Axón** en el siguiente.

#### Pasos
1. Buscá `nombres db 'Nova', ___, ___, 'Axon$'`.
2. El primer `___` es `13` (vuelve al principio del renglón).
3. El segundo es `10` (baja un renglón).
4. Tocá **Ejecutar**. Tienen que salir dos renglones.

#### Código inicial
```asm
.model small
.stack 100h
.data
nombres db 'Nova', ___, ___, 'Axon$'
.code
main proc
    mov ax, @data
    mov ds, ax

    mov dx, offset nombres
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
Nova
Axon
```

#### Solución
```asm
.model small
.stack 100h
.data
nombres db 'Nova', 13, 10, 'Axon$'
.code
main proc
    mov ax, @data
    mov ds, ax

    mov dx, offset nombres
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Dos renglones, prolijos. —Así se escribe una lista —dice Nova—. Ahora puedo presentarnos a los dos.

#### Imagen
- El ojo de cristal de un gólem de bronce con dos líneas de luz verde, una debajo de la otra.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) señala la línea de abajo.
- Gheco (gecko de luz cian con antiparras, chiquito) baja por una escalerita de luz entre las dos líneas.

### Micro-misión R01-N01-P5 · El número que no era número

```meta
lugar: El ojo del Gólem
personajes: Nova, Gheco, Axón
criatura: ogre
carta: Dígito | add dl, '0' · convierte 0..9 en '0'..'9' · como str(n) en Python
recompensa: xp 15, oro 15
```

#### Escena
Nova quiere mostrar cuántas palancas aprendió: **4**. Pero el ojo muestra un símbolo con forma de diamante. —Yo te pedí un 4 —dice. —Y yo te mostré el carácter número 4 —responde {mentor}—. Exactamente lo que me ordenaste.

#### Gheco sugiere
El carácter `'4'` no tiene el código 4 sino el 52. Sumando `'0'` (48) se pasa del número al dígito: `add dl, '0'`.

#### Desafío
Agregá la orden que falta para que el ojo muestre el dígito **4**.

#### Pasos
1. Buscá el `___` solo, debajo de `mov dl, 4`.
2. Cambialo por `add dl, '0'`, que suma el código del carácter `0`; así el número pasa a ser el dígito.
3. Tocá **Ejecutar**. El ojo tiene que mostrar `4`.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov dl, 4
    ___
    mov ah, 02h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
4
```

#### Solución
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov dl, 4
    add dl, '0'
    mov ah, 02h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
El diamante se convierte en un **4** limpito. Un ogro que espiaba desde la torre se va, aburrido: con Nova atenta no tiene nada que hacer.

#### Imagen
- El ojo de cristal de un gólem de bronce que muestra un diamante de luz transformándose en un dígito brillante.
- Un ogro grandote y verde espía desde un costado, con cara de fastidio.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) sonríe con un dedo levantado.
- Gheco (gecko de luz cian con antiparras, chiquito) sobre el borde del ojo.

### Micro-misión R01-N01-P6 · La presentación de Nova

```meta
lugar: El ojo del Gólem
personajes: Nova, Gheco, Axón
carta: 09h y 02h juntas | Primero la cadena con 09h, después el dígito con 02h · cada int 21h pisa AL
recompensa: xp 20, oro 20
```

#### Escena
Ahora sí: Nova quiere presentarse completa. Un texto y, al final, un número.

#### Gheco sugiere
Juntá lo que aprendiste: la cadena con la función `09h` y el dígito con `add dl, '0'` y la función `02h`. Ojo: antes de cada `int 21h`, AH tiene que tener el pedido correcto.

#### Desafío
Completá el programa para que el ojo muestre **Palancas: 5** (el texto ya termina con el espacio después de los dos puntos).

#### Pasos
1. Hay dos `mov ah, ___`.
2. El primero (después de `offset etiqueta`) muestra un texto entero, así que va `09h`.
3. El segundo (después de `add dl, '0'`) muestra un solo carácter, así que va `02h`.
4. Tocá **Ejecutar**. Tiene que salir `Palancas: 5`.

#### Código inicial
```asm
.model small
.stack 100h
.data
etiqueta db 'Palancas: $'
.code
main proc
    mov ax, @data
    mov ds, ax

    mov dx, offset etiqueta
    mov ah, ___
    int 21h

    mov dl, 5
    add dl, '0'
    mov ah, ___
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
Palancas: 5
```

#### Solución
```asm
.model small
.stack 100h
.data
etiqueta db 'Palancas: $'
.code
main proc
    mov ax, @data
    mov ds, ax

    mov dx, offset etiqueta
    mov ah, 09h
    int 21h

    mov dl, 5
    add dl, '0'
    mov ah, 02h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
«Palancas: 5». Desde las Forjas baja corriendo una chica con un visor cian: **Kira**. Mira el ojo encendido, mira al Gólem y dice despacito: —Te escucho.

#### Imagen
- La cara de un gólem de bronce gigante con su ojo de cristal encendido con una línea de luz verde.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) mira el ojo desde abajo, asombrada.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) se asoma por la grieta del pecho del gólem.
- Gheco (gecko de luz cian con antiparras, chiquito) en el hombro de Kira.

### Prueba del sello

#### ¿Qué va en AH antes de `int 21h` para mostrar un carácter? ¿Y para mostrar una cadena?
02h para un carácter (en DL) y 09h para una cadena (con su dirección en DX).

#### ¿Qué diferencia hay entre `offset saludo` y `saludo`?
`offset saludo` es la dirección donde empieza el texto; `saludo` es lo que hay en ese cajón (la primera letra).

#### ¿Para qué sirve el `$` al final de un texto?
Le marca a la función 09h dónde termina.

#### Si DL = 6, ¿qué hay que hacer para que la función 02h muestre un 6?
Sumarle `'0'`: `add dl, '0'`.

## R01-N02 · Los cajones con nombre: variables

```meta
tipo: tema
criatura: goblin
padre: R01-N01
precio: 0
temas: prog.variables, maq.memoria
```

### Crónica

Las palancas no alcanzan: Nova tiene que recordar muchas cosas y el Gólem tiene solo un puñado de manos. —Lo demás lo guardo en mis **cajones** —dice {mentor}, y abre una pared llena de cajoncitos numerados, miles y miles.

—¿Y cómo sé cuál es cuál? —pregunta Nova.

—Les ponés **nombre**. Pero cuidado —agrega Gheco, mostrando dos cajones—: hay cajones de **un byte** y cajones de **dos**. Si mezclás tamaños, aparecen los goblins.

### Objetivos

Declarar **variables** en `.data` con `db` (un byte) y `dw` (dos bytes, un *word*), leerlas y escribirlas con
`mov`, operar directo sobre ellas con `inc`, **intercambiar** dos valores (con una palanca de apoyo y con `xchg`),
declarar **constantes** con `equ`, y entender por qué los tamaños tienen que coincidir.

### Antes de empezar

- Registros, `mov`, AH y AL (Clase 0).
- La función 02h y el truco de `'0'` (nodo anterior).

### Explicación

#### Una variable es un cajón con nombre
En la sección `.data`, cada variable es un **nombre** para un cajón de la memoria:
```asm
.data
pociones db 3       ; un cajón de 1 byte, con un 3 adentro
vida     dw 300     ; un cajón de 2 bytes (un word), con 300 adentro
```

| Directiva | Ocupa | Guarda |
|---|---|---|
| `db` (*define byte*) | 1 byte | 0 a 255, o un carácter |
| `dw` (*define word*) | 2 bytes | 0 a 65535 |

> **Puente con otras lenguas.** Es exactamente `char pociones = 3;` y `short vida = 300;` en C, o
> `pociones = 3` en Python. La diferencia es que acá **vos elegís el tamaño** de cada cajón.

#### Leer y escribir una variable
```asm
mov al, pociones    ; leer:    AL = lo que hay en el cajón pociones
mov pociones, 5     ; escribir: el cajón pociones pasa a tener un 5
```
Y se puede operar **directo sobre el cajón**, sin pasar por una palanca:
```asm
inc pociones        ; pociones = pociones + 1  (como pociones++ en C)
dec pociones        ; pociones = pociones - 1
```

En el tablero, la pestaña **Cajones** muestra los bytes de la memoria; el lugar donde empieza cada variable
aparece **subrayado** (pasá el mouse para ver su nombre).

#### Los tamaños tienen que coincidir
`pociones` es de 1 byte y `AX` de 2: `mov ax, pociones` no se puede (¿qué haría con el byte que falta?). Hay que
usar una palanca del mismo tamaño:
```asm
mov al, pociones    ; byte con byte: bien
mov ax, vida        ; word con word: bien
mov ax, pociones    ; ✗ goblin: Operands must be the same size: 2 - 1
```

#### De memoria a memoria, no
El Gólem no puede pasar algo de un cajón a otro de una sola vez: siempre **pasa por una palanca**.
```asm
mov al, pociones    ; del cajón a la palanca
mov guardadas, al   ; de la palanca al otro cajón
```

#### Intercambiar dos valores
Para cambiar de lugar lo que tienen AL y BL, dos `mov` no alcanzan: `mov al, bl` **pisa** lo que había en AL y
se pierde. Hace falta una palanca de **apoyo** que lo guarde un momento:
```asm
mov cl, al          ; CL guarda lo de AL
mov al, bl          ; AL recibe lo de BL
mov bl, cl          ; BL recibe lo que guardó CL
```
Como se cambia tan seguido, el 8086 tiene una orden que lo hace **de una sola vez**, sin palanca de apoyo:
```asm
xchg al, bl         ; exchange: AL y BL se intercambian
```
`xchg` acepta dos palancas o una palanca y un cajón (`xchg al, pociones`), siempre del **mismo tamaño**. Lo que
no acepta es un número (`xchg al, 5`) ni **dos cajones** (como `mov`, una de las dos tiene que ser palanca).

> **Puente con otras lenguas.** La forma con la palanca de apoyo es la de C: `int aux = a; a = b; b = aux;`.
> `xchg` es el `swap` de C++ (`std::swap(a, b)`), y lo mismo que `a, b = b, a` en Python o `[a, b] = [b, a]`
> en JavaScript: en esas lenguas también se ve como «una sola orden», pero por dentro alguien guarda uno de los
> dos un momento.

#### Constantes con `equ`
```asm
MAXIMO equ 9
```
Una constante **no ocupa cajón**: el ensamblador reemplaza el nombre por el número antes de empezar. Sirve para
no repetir números mágicos.

> **Puente con otras lenguas.** Es el `#define MAXIMO 9` o el `const int MAXIMO = 9;` de C, o una constante
> en mayúsculas de Python.

### Código de ejemplo

```asm
.model small
.stack 100h
MAXIMO equ 9
.data
pociones db 3
vida     dw 300
.code
main proc
    mov ax, @data
    mov ds, ax

    inc pociones          ; pociones = 4
    mov al, pociones      ; AL = 4
    mov ax, vida          ; AX = 300 = 012Ch
    mov bl, MAXIMO        ; BL = 9

    mov dl, pociones      ; mostrar pociones como dígito
    add dl, '0'
    mov ah, 02h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

### Salida esperada

```
4
```

### ¿Para qué sirve?

Toda variable de cualquier lengua es, por debajo, un cajón con un tamaño. Entender los tamaños explica por qué
un número «se da vuelta» cuando se pasa de largo (el overflow), por qué en C hay `char`, `short`, `int` y
`long`, y cuánta memoria usa un programa.

### Errores habituales

**Goblin: tamaños distintos.** `mov ax, pociones` (`pociones` es byte):
```
main.asm(11) : Error A2048: Operands must be the same size: 2 - 1
```

**Goblin: de memoria a memoria.** `mov guardadas, pociones` no se puede, porque el 8086 no copia de un cajón a otro: hace falta pasar por una palanca.

**Goblin: `xchg` entre dos cajones.** `xchg llave1, llave2` tampoco existe:
```
main.asm(12) : Error A2049: Invalid instruction operands
```
Se trae uno a una palanca, se intercambia con el otro cajón y se devuelve: `mov al, llave1`,
`xchg al, llave2`, `mov llave1, al`.

**Ogro: el intercambio que pierde un valor.** `mov al, bl` y después `mov bl, al` deja los **dos** iguales, porque el primer `mov` ya pisó lo que había en AL.

**Esqueleto: el nombre que no existe.** Un error de tipeo (`pocion` en vez de `pociones`):
```
main.asm(11) : Error A2102: Symbol not defined : pocion
```

**Slime: palabras reservadas.** Algunos nombres ya los usa el ensamblador (`name`, `size`, `type`, `length`…):
```
main.asm(4) : Error A2209: Syntax error: size
```

### Micro-misión R01-N02-P1 · El primer cajón

```meta
lugar: La pared de los cajones
personajes: Nova, Gheco, Axón
carta: db | nombre db valor · un cajón de 1 byte · como char pociones = 3; en C
recompensa: xp 10, oro 10
```

#### Escena
Nova encuentra un cajón vacío y le pone una etiqueta: **pociones**. Adentro guarda tres frasquitos de luz.

#### Gheco sugiere
Además de las palancas, el Gólem tiene **cajones**: lugares de la memoria con nombre, para guardar datos. Se declaran en la sección `.data`:

```asm
pociones db 3
```

`db` (*define byte*) reserva un cajón de 1 byte con un 3 adentro. Después, `mov al, pociones` copia lo que hay en el cajón a la palanca `AL`. Es como en Python `pociones = 3`.

#### Desafío
Declará la variable `pociones` con el valor **3** y copiala en **AL**.

#### Pasos
1. Hay dos `___`.
2. En `.data`, `pociones db ___`: cambiá `___` por `3`.
3. Abajo, `mov al, ___`: cambiá `___` por `pociones`.
4. Tocá **Ejecutar**. AL tiene que valer 3.

#### Código inicial
```asm
.model small
.stack 100h
.data
pociones db ___
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, ___

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
AL = 3
[pociones] = 3
```

#### Solución
```asm
.model small
.stack 100h
.data
pociones db 3
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, pociones

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
El cajón **pociones** brilla en la pared. Nova abre la pestaña Cajones del tablero y lo encuentra: un **03** subrayado. —Ese soy yo guardando algo.

#### Imagen
- Una pared de cajoncitos de bronce; uno brilla con una etiqueta de luz lisa con el dibujo de un frasquito.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) guarda tres frasquitos de luz dentro del cajón.
- Gheco (gecko de luz cian con antiparras, chiquito) sostiene la etiqueta.

### Micro-misión R01-N02-P2 · Cambiar lo que hay adentro

```meta
lugar: La pared de los cajones
personajes: Nova, Gheco
carta: Escribir una variable | mov variable, valor · como pociones = 5
recompensa: xp 10, oro 10
```

#### Escena
Nova encuentra dos pociones más tiradas en un pasillo. Ahora tiene **5**, y el cajón todavía dice 3.

#### Gheco sugiere
Para escribir en un cajón, el nombre va de destino: `mov pociones, 5`, como `pociones = 5` en Python.

#### Desafío
Completá la orden para que el cajón **pociones** pase a tener **5**.

#### Pasos
1. Buscá `mov ___, ___`.
2. El primero es el cajón, `pociones`, y el segundo, el valor nuevo, `5`.
3. Queda `mov pociones, 5`. Tocá **Ejecutar**.

#### Código inicial
```asm
.model small
.stack 100h
.data
pociones db 3
.code
main proc
    mov ax, @data
    mov ds, ax

    mov ___, ___

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
[pociones] = 5
```

#### Solución
```asm
.model small
.stack 100h
.data
pociones db 3
.code
main proc
    mov ax, @data
    mov ds, ax

    mov pociones, 5

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
El 03 del cajón se vuelve 05. —No hace falta pasar por una palanca para poner un número —se sorprende Nova.

#### Imagen
- Un cajón de bronce abierto con cinco frasquitos de luz ámbar.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) agrega dos frasquitos con cuidado.
- Gheco (gecko de luz cian con antiparras, chiquito) cuenta con los dedos sentado en el borde del cajón.

### Micro-misión R01-N02-P3 · Una más

```meta
lugar: La pared de los cajones
personajes: Nova, Gheco
carta: inc y dec | inc pociones = pociones + 1 · dec = - 1 · como pociones++ en C
recompensa: xp 10, oro 10
```

#### Escena
Gheco aparece con una poción más en la cola. —¿Hay que sacar todo, sumar y volver a guardar?

#### Gheco sugiere
No hace falta: `inc pociones` suma 1 **directo en el cajón**, y `dec` resta 1. Es el `pociones++` de C o el `pociones += 1` de Python.

#### Desafío
Agregá la orden que suma **una** poción, para que el cajón quede en **4**.

#### Pasos
1. Buscá el `___` solo.
2. Cambialo por `inc pociones` (`inc` suma 1).
3. Tocá **Ejecutar**. El cajón tiene que quedar en 4.

#### Código inicial
```asm
.model small
.stack 100h
.data
pociones db 3
.code
main proc
    mov ax, @data
    mov ds, ax

    ___

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
[pociones] = 4
```

#### Solución
```asm
.model small
.stack 100h
.data
pociones db 3
.code
main proc
    mov ax, @data
    mov ds, ax

    inc pociones

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Cuatro pociones. Nova prueba `dec` también, solo para ver, y vuelve a poner `inc`. —Uno más, uno menos. Lo voy a usar todo el tiempo.

#### Imagen
- Un cajón de bronce con cuatro frasquitos de luz y un quinto frasquito flotando hacia adentro.
- Gheco (gecko de luz cian con antiparras, chiquito) empuja el frasquito con la cola.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) aplaude.

### Micro-misión R01-N02-P4 · El cajón doble

```meta
lugar: La pared de los cajones
personajes: Nova, Gheco, Axón
carta: dw | nombre dw valor · 2 bytes (un word) · va con palancas de 16 bits (AX, BX…)
recompensa: xp 10, oro 10
```

#### Escena
La vida del Gólem es **300**, y no entra en un cajón chico (hasta 255). {mentor} le muestra a Nova un cajón **doble**.

#### Gheco sugiere
`dw` declara un *word*, que ocupa dos bytes y llega hasta 65535. Se lee con una palanca entera de 16 bits: `mov ax, vida`.

#### Desafío
Declará `vida` como **word** con el valor **300** y copiala en **AX**.

#### Pasos
1. Hay dos `___`.
2. En `.data`, `vida ___ 300`: cambiá `___` por `dw` (word: dos bytes, entra el 300).
3. Abajo, `mov ___, vida`: cambiá `___` por `ax` (también es de dos bytes).
4. Tocá **Ejecutar**. AX tiene que valer 300.

#### Código inicial
```asm
.model small
.stack 100h
.data
vida ___ 300
.code
main proc
    mov ax, @data
    mov ds, ax

    mov ___, vida

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
AX = 300
word [vida] = 300
```

#### Solución
```asm
.model small
.stack 100h
.data
vida dw 300
.code
main proc
    mov ax, @data
    mov ds, ax

    mov ax, vida

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
El visor de AX marca **012C**: 300 en hexadecimal. En la pestaña Cajones, Nova ve que `vida` ocupa **dos** cajones: `2C` y `01`. —¿Están al revés? —Así guardo los words —dice {mentor}—: primero la mitad baja.

#### Imagen
- Un cajón de bronce doble, el doble de ancho que los demás, con una etiqueta de luz lisa con el dibujo de un corazón.
- Axón (gólem de bronce gigante con un único ojo redondo de cristal) lo señala con un dedo enorme.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) abre el cajón doble con las dos manos.
- Gheco (gecko de luz cian con antiparras, chiquito) mira por la rendija.

### Micro-misión R01-N02-P5 · El goblin de los tamaños

```meta
lugar: La pared de los cajones
personajes: Nova, Gheco
criatura: goblin
carta: Mismo tamaño | byte con byte (AL, BL…) · word con word (AX, BX…) · si no: Operands must be the same size
recompensa: xp 15, oro 15
```

#### Escena
Nova intenta llevar sus pociones a la palanca AX y aparece un **goblin**, riéndose: *«Operands must be the same size: 2 - 1»*.

#### Gheco sugiere
`pociones` es de **1 byte** y `AX` de **2**, así que hay que usar la mitad de 1 byte, `AL`. El mensaje dice los tamaños: 2 (AX) contra 1 (pociones).

#### Desafío
Tocá **Ejecutar** para ver el error del goblin. Después arreglá la orden para que las pociones queden en **AL**.

#### Pasos
1. Tocá **Ejecutar** y leé el error: `pociones` es de un byte y AX es de dos.
2. Buscá `mov ax, pociones`.
3. Cambiá `ax` por `al` (la mitad de un byte).
4. Tocá **Ejecutar**. AL tiene que valer 3.

#### Código inicial
```asm
.model small
.stack 100h
.data
pociones db 3
.code
main proc
    mov ax, @data
    mov ds, ax

    mov ax, pociones

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
AL = 3
```

#### Solución
```asm
.model small
.stack 100h
.data
pociones db 3
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, pociones

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
El goblin se queda sin chiste y desaparece entre los cajones. Nova ya sabe leer el mensaje: *el primer número es el tamaño de la izquierda; el segundo, el de la derecha*.

#### Imagen
- Un goblin verde y flaco que se ríe colgado de una palanca de bronce grande.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) le muestra un cajón chico y una palanca chica que encajan perfecto.
- Gheco (gecko de luz cian con antiparras, chiquito) le saca la lengua al goblin.

### Micro-misión R01-N02-P6 · El número que no cambia

```meta
lugar: El núcleo del Gólem
personajes: Nova, Gheco, Axón
carta: equ | NOMBRE equ 9 · no ocupa cajón · como #define o const en C
recompensa: xp 20, oro 20
```

#### Escena
—¿Cuántas pociones puedo cargar como máximo? —pregunta Nova. —**Nueve** —responde {mentor}—. Siempre nueve. Eso no es un cajón: es una regla.

#### Gheco sugiere
`MAXIMO equ 9` define una **constante**. No ocupa cajón, porque el ensamblador cambia el nombre por el 9, y se usa como un número: `mov bl, MAXIMO`.

#### Desafío
Completá la constante con el valor **9** y cargala en **BL**. Después mostrala en el ojo como dígito (las órdenes de mostrar ya están).

#### Pasos
1. Hay dos `___`.
2. Arriba, `MAXIMO equ ___`: cambiá `___` por `9`.
3. Abajo, `mov bl, ___`: cambiá `___` por `MAXIMO`.
4. Tocá **Ejecutar**. El ojo tiene que mostrar `9`.

#### Código inicial
```asm
.model small
.stack 100h
MAXIMO equ ___
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov bl, ___

    mov dl, bl
    add dl, '0'
    mov ah, 02h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
9
```

#### Estado esperado
```
BL = 9
```

#### Solución
```asm
.model small
.stack 100h
MAXIMO equ 9
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov bl, MAXIMO

    mov dl, bl
    add dl, '0'
    mov ah, 02h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Un 9 aparece en el ojo. {mentor} graba una etiqueta de bronce y se la pega en el pecho: **MAXIMO = 9**. —Las reglas no se guardan en cajones —dice—. Se escriben una vez y se respetan siempre.

#### Imagen
- Un gólem de bronce gigante con una placa de bronce lisa en el pecho, con el dibujo grabado de nueve frasquitos.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) toca la placa con la punta de los dedos.
- Gheco (gecko de luz cian con antiparras, chiquito) lustra la placa con la cola.

### Micro-misión R01-N02-P7 · El cambio de manos

```meta
lugar: La pared de los cajones
personajes: Nova, Gheco
criatura: ogre
carta: Intercambiar | mov cl, al · mov al, bl · mov bl, cl · hace falta una palanca de apoyo · como aux en C
recompensa: xp 15, oro 15
```

#### Escena
Nova tiene la antorcha (**1**) en la palanca AL y el mapa (**2**) en la palanca BL, y quiere cambiarlos de mano. Lo intenta con dos `mov`… y aparece un **ogro** con dos mapas iguales, uno en cada mano. ¿Y la antorcha?

#### Gheco sugiere
`mov al, bl` copia el 2 en AL y **pisa** el 1: la antorcha se perdió antes de llegar a BL. Por eso hace falta una tercera palanca que la **guarde** un momento:

```asm
mov cl, al      ; CL guarda la antorcha
mov al, bl      ; AL recibe el mapa
mov bl, cl      ; BL recibe la antorcha que guardó CL
```

Es lo mismo que en C: `int aux = a; a = b; b = aux;`. CL hace de `aux`.

#### Desafío
Tocá **Ejecutar** y mirá AL y BL en el tablero: los dos quedan en 2. Después arreglá el intercambio usando **CL** de apoyo, para que AL quede en **2** y BL en **1**.

#### Pasos
1. Antes de `mov al, bl`, agregá una línea: `mov cl, al` (guarda AL en CL).
2. Cambiá `mov bl, al` por `mov bl, cl` (usa lo guardado).
3. Tocá **Ejecutar**. AL tiene que quedar en 2 y BL en 1.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, 1           ; la antorcha
    mov bl, 2           ; el mapa

    mov al, bl
    mov bl, al

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
AL = 2
BL = 1
```

#### Solución
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, 1           ; la antorcha
    mov bl, 2           ; el mapa

    mov cl, al
    mov al, bl
    mov bl, cl

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
La antorcha pasa a la otra mano y el mapa también. El ogro mira sus dos mapas iguales, no entiende de dónde salió el segundo, y se va con los dos. —Tres pasos —cuenta Nova—. Y uno es solo para no olvidarme.

#### Imagen
- Una pared de cajoncitos de bronce; delante, tres palancas de bronce en fila con visores de luz.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) sostiene una antorcha en una mano y un mapa enrollado en la otra, cruzando los brazos para cambiarlos.
- Gheco (gecko de luz cian con antiparras, chiquito) sostiene la antorcha un momento sobre la palanca del medio.
- Un ogro grandote y torpe se rasca la cabeza con dos mapas enrollados iguales, uno en cada mano.

### Micro-misión R01-N02-P8 · De una sola vez

```meta
lugar: La pared de los cajones
personajes: Nova, Gheco, Axón
carta: xchg | xchg al, bl · intercambia en una sola orden · como swap en C++ o a, b = b, a en Python
recompensa: xp 10, oro 10
```

#### Escena
—Tres órdenes cada vez que quiero cambiar de mano —protesta Nova—. ¿No hay algo más corto? {mentor} hace girar dos de sus palancas a la vez, y los visores se cruzan.

#### Gheco sugiere
`xchg` (*exchange*, intercambiar) cambia lo que tienen dos palancas **en una sola orden**, sin palanca de apoyo:

```asm
xchg al, bl
```

Es el `std::swap(a, b)` de C++ o el `a, b = b, a` de Python. Las dos tienen que ser del **mismo tamaño**: `xchg al, bl` se puede (byte con byte), pero `xchg al, bx`, no.

#### Desafío
Completá la orden que intercambia **AL** y **BL** de una sola vez.

#### Pasos
1. Buscá `___ al, bl`.
2. Cambiá `___` por `xchg` (intercambia los dos).
3. Tocá **Ejecutar**. AL tiene que quedar en 2 y BL en 1.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, 1           ; la antorcha
    mov bl, 2           ; el mapa

    ___ al, bl

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
AL = 2
BL = 1
```

#### Solución
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, 1           ; la antorcha
    mov bl, 2           ; el mapa

    xchg al, bl

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Los visores de AL y BL giran a la vez y se cruzan: 2 y 1. —Una sola orden —sonríe Nova—. Y CL quedó libre para otra cosa.

#### Imagen
- Dos palancas de bronce con visores de luz, girando a la vez y cruzando dos chispas de luz cian en el aire.
- Axón (gólem de bronce gigante con un único ojo redondo de cristal) mueve las dos palancas con una sola mano enorme.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) mira las chispas cruzarse, asombrada.
- Gheco (gecko de luz cian con antiparras, chiquito) sigue las chispas con la cabeza, mareado.

### Micro-misión R01-N02-P9 · Las dos llaves

```meta
lugar: La pared de los cajones
personajes: Nova, Gheco
criatura: goblin
carta: xchg con un cajón | xchg al, llave2 sí · xchg llave1, llave2 no · uno de los dos tiene que ser palanca
recompensa: xp 20, oro 20
```

#### Escena
En dos cajones, las llaves quedaron al revés: en `llave1` está la del cofre (**C**) y en `llave2` la de la puerta (**P**). Nova escribe `xchg llave1, llave2` y salta un **goblin**: *«Invalid instruction operands»*.

#### Gheco sugiere
Como `mov`, `xchg` no trabaja entre **dos cajones**: uno de los dos tiene que ser una palanca. Pero sí puede intercambiar una palanca con un cajón. Entonces:

```asm
mov al, llave1      ; traigo la primera llave a AL
xchg al, llave2     ; AL y llave2 se intercambian
mov llave1, al      ; y AL vuelve al primer cajón
```

#### Desafío
Tocá **Ejecutar** para ver el error del goblin. Después reemplazá esa orden por las tres de arriba, para que `llave1` quede con la **P** y `llave2` con la **C**.

#### Pasos
1. Tocá **Ejecutar** y leé el error: `xchg` no puede usar dos cajones de memoria.
2. Borrá la línea `xchg llave1, llave2`.
3. En su lugar, tres líneas: `mov al, llave1`, `xchg al, llave2` y `mov llave1, al`.
4. Tocá **Ejecutar**. `llave1` tiene que tener la P y `llave2` la C.

#### Código inicial
```asm
.model small
.stack 100h
.data
llave1 db 'C'
llave2 db 'P'
.code
main proc
    mov ax, @data
    mov ds, ax

    xchg llave1, llave2

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
[llave1] = 'P'
[llave2] = 'C'
```

#### Solución
```asm
.model small
.stack 100h
.data
llave1 db 'C'
llave2 db 'P'
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, llave1
    xchg al, llave2
    mov llave1, al

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
En la pestaña Cajones, los dos bytes se cruzan: `50` (la P) y `43` (la C). El goblin se queda con la boca abierta. —De cajón a cajón, nunca —repite Nova—. Siempre pasa por una palanca.

#### Imagen
- Dos cajoncitos de bronce abiertos en una pared de cajones, cada uno con una llave de bronce adentro: una con el dibujito de un cofre y otra con el de una puerta.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) saca una llave para cambiarla de cajón.
- Un goblin verde y flaco, sorprendido, con la boca abierta, colgado del borde de un cajón.
- Gheco (gecko de luz cian con antiparras, chiquito) espía desde adentro de un cajón.

### Prueba del sello

#### ¿Qué diferencia hay entre `db` y `dw`?
`db` reserva 1 byte (hasta 255); `dw` reserva 2 bytes, un word (hasta 65535).

#### ¿Por qué `mov ax, pociones` da error si `pociones` es `db`?
Porque AX es de 2 bytes y pociones, de 1, y los tamaños tienen que coincidir. Se usa AL.

#### ¿Cómo se pasa el valor de un cajón a otro?
Pasando por una palanca: `mov al, uno` y después `mov otro, al`.

#### ¿Ocupa memoria una constante declarada con `equ`?
No: el ensamblador reemplaza el nombre por su valor antes de traducir.

#### ¿Por qué `mov al, bl` y después `mov bl, al` no intercambian?
Porque el primer `mov` pisa lo que tenía AL: los dos quedan iguales. Hace falta una palanca de apoyo o `xchg`.

#### ¿Se puede hacer `xchg uno, otro` con dos variables?
No. Como con `mov`, uno de los dos tiene que ser una palanca: `mov al, uno`, `xchg al, otro` y `mov uno, al`.

## R01-N03 · Dirección y contenido: dónde vive cada cajón

```meta
tipo: tema
criatura: ogre
padre: R01-N02
precio: 0
temas: maq.direcciones, maq.memoria
```

### Crónica

Nova ya les pone nombre a sus cajones, pero cuando le pide a {mentor} que muestre su nombre en el ojo, el Gólem contesta:

—No me des el nombre. Dame **dónde** está.

Nova no entiende. Gheco se para frente a la pared de cajones y la recorre con la cola: —Cada cajón tiene un **número**, empezando por el 0. El nombre es la etiqueta que vos le pegaste; el número es su **dirección**. A veces el Gólem quiere lo que hay **adentro**, y a veces quiere saber **dónde** está.

### Objetivos

Distinguir la **dirección** de una variable (`offset`, `lea`) de su **contenido** (el nombre solo), reservar
varios cajones de una vez con `dup` y `?`, llegar al cajón siguiente con `nombre+1`, y entender por qué los
words se guardan «al revés» (*little endian*) y para qué sirve `byte ptr`.

### Antes de empezar

- Variables con `db`, `dw` y `equ` (nodo anterior).
- La función 09h, que pide la dirección del texto en DX (La voz del Gólem).

### Explicación

#### La pared de cajones
La memoria es una fila larguísima de cajones de **un byte**, numerados desde el 0. Cada variable de `.data`
ocupa uno o más cajones seguidos, en el orden en que la declarás:

```asm
.data
nombre   db 'Nova$'     ; cajones 0, 1, 2, 3 y 4
pociones db 3           ; cajón 5
```

```
dirección:   0    1    2    3    4    5
contenido:  'N'  'o'  'v'  'a'  '$'   3
            └──────── nombre ───────┘ pociones
```

#### Dirección y contenido
- `mov al, pociones` → AL recibe el **contenido**: 3.
- `mov bx, offset pociones` → BX recibe la **dirección**: 5.

`offset` quiere decir «¿en qué cajón empieza?». Por eso la función 09h pide `offset saludo`: DOS necesita saber
**dónde** empieza el texto para ir leyendo cajón por cajón hasta el `'$'`.

> **Puente con otras lenguas.** `offset pociones` es el `&pociones` de C: la dirección de la variable. Un
> **puntero** no es más que una palanca que guarda una dirección, como BX acá.

#### `lea`: la otra forma de pedir la dirección
```asm
lea dx, saludo          ; igual que mov dx, offset saludo
```
`lea` (*load effective address*, «cargá la dirección») hace lo mismo que `offset`. Vas a ver las dos en
programas ajenos; elegí la que te resulte más clara.

#### Muchos cajones de una vez: `dup` y `?`
```asm
mochila db 5 dup('-'), '$'   ; cinco '-' seguidos y un '$': seis cajones
puntos  dw 10 dup(0)         ; diez words en 0: veinte cajones
llave   db ?                 ; un cajón sin valor elegido
```
- `N dup(x)` repite `x` N veces.
- `?` reserva el lugar sin elegir qué hay adentro: no confíes en lo que tiene hasta que lo escribas.

> **Puente con otras lenguas.** `mochila db 5 dup('-')` es el `char mochila[5]` de C o la lista
> `['-'] * 5` de Python: un **arreglo** es una fila de cajones seguidos.

#### El cajón siguiente: `nombre+1`
`mochila` es el primer cajón de la mochila; `mochila+1`, el segundo; `mochila+2`, el tercero…

```asm
mov mochila+1, 'P'      ; el segundo cajón pasa a tener una P
```

Es el `mochila[1] = 'P'` de C o Python: el índice es cuántos cajones avanzás desde el primero.

#### Little endian: los words al revés
Un `dw` ocupa **dos** cajones, y el 8086 guarda **primero el byte bajo**:

```asm
monedas dw 4142h
```
```
dirección:   monedas   monedas+1
contenido:     42h        41h
```

Si lo leés entero (`mov bx, monedas`), vuelve a ser `4142h`. Si lo leés de a un byte, aparecen al revés. Las
PC de hoy guardan los números igual.

#### `byte ptr`: tomá solo un byte
`monedas` es un word, así que `mov al, monedas` despierta al goblin (AL es de 1 byte). Con `byte ptr` le
decís al ensamblador «de esta variable, tomá **un solo** byte»:

```asm
mov al, byte ptr monedas       ; AL = 42h (el primer cajón)
mov ah, byte ptr monedas+1     ; AH = 41h (el segundo)
```

### Código de ejemplo

```asm
.model small
.stack 100h
.data
nombre   db 'Nova$'
mochila  db 5 dup('-'), '$'
monedas  dw 4142h
salto    db 13, 10, '$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, nombre            ; la dirección del texto
    mov ah, 09h
    int 21h
    mov dx, offset salto
    int 21h

    mov mochila, 'E'          ; el primer cajón de la mochila
    mov mochila+1, 'P'        ; el segundo
    lea dx, mochila
    int 21h
    mov dx, offset salto
    int 21h

    mov dl, byte ptr monedas    ; los dos bytes de monedas, en el orden de la memoria
    mov ah, 02h
    int 21h
    mov dl, byte ptr monedas+1
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

### Salida esperada

```
Nova
EP---
BA
```

### ¿Para qué sirve?

La diferencia entre dirección y contenido es **la** idea detrás de los punteros de C y C++, de las
referencias de Java y Python y de cómo se pasa un arreglo a una función (se pasa dónde empieza, no una copia).
El little endian aparece cada vez que se leen archivos binarios o se mandan números por la red.

### Errores habituales

**Goblin: el contenido en vez de la dirección.** `mov dx, nombre` antes de la 09h (`nombre` es `db` y DX es
de 2 bytes):
```
main.asm(12) : Error A2048: Operands must be the same size: 2 - 1
```
Faltó `offset`: `mov dx, offset nombre` (o `lea dx, nombre`).

**Ogro: la dirección en vez del contenido.** Querías las pociones en BL (`mov bl, pociones`) y escribiste
`mov bx, offset pociones`: no da error, pero BL queda con el número del cajón (5), no con las pociones (3). El programa corre y da otra cosa. Se
descubre con el paso a paso.

**Goblin: un byte de un word.** `mov al, monedas` (`monedas` es `dw`):
```
main.asm(12) : Error A2048: Operands must be the same size: 1 - 2
```
Se arregla con `byte ptr monedas`.

**Orco: el texto sin `'$'`.** Si `mochila db 5 dup('-')` queda sin el `'$'` final, la 09h sigue mostrando los cajones que vienen después, hasta encontrar un `'$'` en cualquier lado.

### Micro-misión R01-N03-P1 · ¿En qué cajón vivís?

```meta
lugar: La pared de los cajones
personajes: Nova, Gheco, Axón
carta: offset | offset x = la dirección (el número del cajón) · x solo = el contenido · como &x en C
recompensa: xp 10, oro 10
```

#### Escena
Nova señala el cajón de las pociones. —Adentro hay 3. Pero ¿cuál es su **número** en la pared? {mentor} espera, inmóvil: quiere las dos cosas.

#### Gheco sugiere
`mov al, pociones` copia lo que hay **adentro**. `mov bx, offset pociones` copia **dónde está**. Contá: la pared empieza en el cajón 0, y `nombre` ocupa los cinco primeros (`N`, `o`, `v`, `a` y `$`).

#### Desafío
Completá las dos órdenes: que **BX** quede con la **dirección** de `pociones` y **AL** con su **contenido**. Antes de ejecutar, adiviná cuánto va a valer BX.

#### Pasos
1. Hay dos `___`.
2. En `mov bx, ___ pociones`, cambiá `___` por `offset`, para que BX guarde la dirección.
3. En `mov al, ___`, cambiá `___` por `pociones`, para que AL guarde lo que hay adentro.
4. Tocá **Ejecutar** y mirá BX y AL en el tablero.

#### Código inicial
```asm
.model small
.stack 100h
.data
nombre   db 'Nova$'
pociones db 3
.code
main proc
    mov ax, @data
    mov ds, ax

    mov bx, ___ pociones     ; la dirección
    mov al, ___              ; el contenido

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
BX = 5
AL = 3
```

#### Solución
```asm
.model small
.stack 100h
.data
nombre   db 'Nova$'
pociones db 3
.code
main proc
    mov ax, @data
    mov ds, ax

    mov bx, offset pociones
    mov al, pociones

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
BX marca 0005 y AL marca 03. —El cajón **cinco** tiene **tres** pociones —dice Nova despacito, para no confundirse—. Dónde y qué. Son dos preguntas distintas.

#### Imagen
- Una pared de cajoncitos de bronce; uno brilla, con cinco rayitas grabadas en el marco y tres frasquitos de luz adentro.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) señala con una mano el marco y con la otra los frasquitos.
- Gheco (gecko de luz cian con antiparras, chiquito) camina por el borde de los cajones contando con la cola.

### Micro-misión R01-N03-P2 · La otra forma de señalar

```meta
lugar: El ojo del Gólem
personajes: Nova, Gheco
carta: lea | lea dx, texto = mov dx, offset texto · carga la dirección, no el contenido
recompensa: xp 10, oro 10
```

#### Escena
—Siempre escribo `offset` antes del texto —dice Nova—. ¿Hay otra forma? Gheco saca de la cola una palabra corta: **lea**.

#### Gheco sugiere
`lea dx, saludo` deja en DX la dirección de `saludo`, igual que `mov dx, offset saludo`. Es justo lo que la 09h necesita.

#### Desafío
Completá la orden con `lea` para que el ojo muestre el saludo de Nova.

#### Pasos
1. Buscá `lea ___, ___`.
2. El primero es el registro que recibe la dirección, `dx`.
3. El segundo es el texto, `saludo`.
4. Queda `lea dx, saludo`. Tocá **Ejecutar**.

#### Código inicial
```asm
.model small
.stack 100h
.data
saludo db 'Ya se donde vivo$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea ___, ___
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
Ya se donde vivo
```

#### Solución
```asm
.model small
.stack 100h
.data
saludo db 'Ya se donde vivo$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, saludo
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
El ojo del Gólem escribe la frase de Nova. —`offset` o `lea` —dice Gheco—. Las dos señalan el mismo cajón. Usá la que te salga más natural.

#### Imagen
- El ojo redondo de cristal de un gólem de bronce, encendido con una línea de luz cian.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) apunta al ojo con el dedo, y del dedo sale un hilo de luz.
- Gheco (gecko de luz cian con antiparras, chiquito) sigue el hilo de luz caminando por el aire.

### Micro-misión R01-N03-P3 · La mochila de cinco bolsillos

```meta
lugar: La pared de los cajones
personajes: Nova, Gheco
carta: dup | nombre db 5 dup('-') · cinco cajones seguidos iguales · como ['-'] * 5 en Python
recompensa: xp 10, oro 10
```

#### Escena
Nova quiere una mochila con **cinco** bolsillos vacíos. —¿Tengo que declarar cinco cajones, uno por uno?

#### Gheco sugiere
`5 dup('-')` repite el `'-'` cinco veces, en cinco cajones seguidos. Después va el `'$'`, para que la 09h sepa dónde termina.

#### Desafío
Completá la declaración para que la mochila tenga **cinco** guiones (los bolsillos vacíos) y el ojo los muestre.

#### Pasos
1. Buscá `mochila db ___ dup(___), '$'`.
2. El primer `___` es cuántos: `5`.
3. El segundo es qué va en cada uno: `'-'`, con comillas simples.
4. Tocá **Ejecutar**. Tienen que salir cinco guiones.

#### Código inicial
```asm
.model small
.stack 100h
.data
mochila db ___ dup(___), '$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, mochila
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
-----
```

#### Estado esperado
```
[mochila+4] = '-'
[mochila+5] = '$'
```

#### Solución
```asm
.model small
.stack 100h
.data
mochila db 5 dup('-'), '$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, mochila
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Cinco bolsillos vacíos, uno al lado del otro. —Es una **fila** de cajones —dice Nova—. Con un solo nombre.

#### Imagen
- Una mochila de bronce con cinco bolsillos iguales en fila, todos vacíos, colgada de una pared de cajoncitos.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) se cuelga la mochila al hombro, contenta.
- Gheco (gecko de luz cian con antiparras, chiquito) se asoma desde el último bolsillo.

### Micro-misión R01-N03-P4 · El segundo bolsillo

```meta
lugar: La pared de los cajones
personajes: Nova, Gheco
carta: nombre+1 | mochila = el primer cajón · mochila+1 = el segundo · como mochila[1] en C o Python
recompensa: xp 10, oro 10
```

#### Escena
Nova encuentra una pluma de luz y la quiere guardar en el **segundo** bolsillo de la mochila, sin tocar los demás.

#### Gheco sugiere
`mochila` es el primer cajón; `mochila+1`, el que sigue. `mov mochila+1, 'P'` escribe una P solo ahí. Es el `mochila[1] = 'P'` de C o Python.

#### Desafío
Completá la orden para que el **segundo** bolsillo tenga una **P** (de pluma). El ojo tiene que mostrar `-P---`.

#### Pasos
1. Buscá `mov ___, 'P'`.
2. El primer bolsillo es `mochila`; el segundo, `mochila+1`.
3. Cambiá `___` por `mochila+1`.
4. Tocá **Ejecutar**. Tiene que salir `-P---`.

#### Código inicial
```asm
.model small
.stack 100h
.data
mochila db 5 dup('-'), '$'
.code
main proc
    mov ax, @data
    mov ds, ax

    mov ___, 'P'

    lea dx, mochila
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
-P---
```

#### Estado esperado
```
[mochila] = '-'
[mochila+1] = 'P'
```

#### Solución
```asm
.model small
.stack 100h
.data
mochila db 5 dup('-'), '$'
.code
main proc
    mov ax, @data
    mov ds, ax

    mov mochila+1, 'P'

    lea dx, mochila
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
La pluma brilla en el segundo bolsillo. —El primero es el **cero** —se da cuenta Nova—: `mochila+0`. Por eso el segundo es el `+1`.

#### Imagen
- Una mochila de bronce con cinco bolsillos en fila; solo el segundo tiene una pluma de luz cian que asoma.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) guarda la pluma con cuidado.
- Gheco (gecko de luz cian con antiparras, chiquito) señala el primer bolsillo, vacío.

### Micro-misión R01-N03-P5 · Las monedas al revés

```meta
lugar: La pared de los cajones
personajes: Nova, Gheco, Axón
carta: Little endian | un dw se guarda con el byte bajo primero · 4142h queda 42h, 41h
recompensa: xp 15, oro 15
```

#### Escena
Nova guarda `4142h` monedas en un cajón doble y mira la pestaña **Cajones**: ve un `42` y **después** un `41`. —¡Se dio vuelta! —Así guardo los words —dice {mentor}—: la mitad baja, primero.

#### Gheco sugiere
Antes, dos palabras nuevas del código:

- **`byte ptr`** quiere decir «de acá, tomá **un solo** cajón». `monedas` es un `dw` (dos cajones), y DL tiene lugar para uno solo: sin `byte ptr`, el Gólem no sabe cuál de los dos querés y da error. `mov dl, byte ptr monedas` copia solo el **primero**.
- **`monedas+1`** es «el cajón que sigue a `monedas`»: el **segundo** de los dos.

Ahora, la pregunta: en `4142h`, la mitad **baja** son las dos cifras de la derecha, `42h`. Esa va en el primer cajón. Si dudás, ejecutá el programa: el ojo muestra los dos bytes en el orden en que están guardados (`41h` es la letra A y `42h` la B).

#### Desafío
Predecí: ¿qué byte está en el **primer** cajón de `monedas`? Escribilo en hexa en lugar de `___`, para que **BL** quede con ese byte.

#### Pasos
1. Una palabra (`dw`) se guarda al revés en memoria: primero el byte de abajo.
2. Mirá cómo está declarada `monedas` y fijate cuál es su mitad de abajo (los dos últimos dígitos hexa).
3. En `mov bl, ___`, cambiá `___` por `42h`.
4. Tocá **Ejecutar**. BL tiene que valer 42h.

#### Código inicial
```asm
.model small
.stack 100h
.data
monedas dw 4142h
.code
main proc
    mov ax, @data
    mov ds, ax

    mov dl, byte ptr monedas      ; el primer cajón
    mov ah, 02h
    int 21h
    mov dl, byte ptr monedas+1    ; el segundo
    int 21h

    mov bl, ___      ; ¿qué byte está primero?

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
BA
```

#### Estado esperado
```
BL = 42h
[monedas] = 42h
[monedas+1] = 41h
```

#### Solución
```asm
.model small
.stack 100h
.data
monedas dw 4142h
.code
main proc
    mov ax, @data
    mov ds, ax

    mov dl, byte ptr monedas      ; el primer cajón
    mov ah, 02h
    int 21h
    mov dl, byte ptr monedas+1    ; el segundo
    int 21h

    mov bl, 42h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
El ojo muestra **BA**, no AB. —Leído de a uno, al revés —dice Nova—. Leído entero, al derecho. {mentor} asiente con un crujido: las PC de hoy, siglos después, guardan los números igual que él.

#### Imagen
- Un cajón doble de bronce abierto: en la mitad izquierda una moneda dorada con una estrella, en la derecha una moneda dorada con una luna.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) inclina la cabeza, desconcertada, como leyendo al revés.
- Gheco (gecko de luz cian con antiparras, chiquito) hace la vertical sobre el cajón.

### Micro-misión R01-N03-P6 · El goblin del cajón doble

```meta
lugar: La pared de los cajones
personajes: Nova, Gheco
criatura: goblin
carta: byte ptr | byte ptr variable = tomá un solo byte · byte ptr x+1 = el segundo
recompensa: xp 15, oro 15
```

#### Escena
Nova quiere solo la mitad **alta** de las monedas (el `41h`, la letra A) en AL. Escribe `mov al, monedas` y aparece un goblin: *«Operands must be the same size: 1 - 2»*.

#### Gheco sugiere
`monedas` es un word (2 bytes) y AL es de 1. Con `byte ptr` tomás un solo byte: `byte ptr monedas` es el primer cajón y `byte ptr monedas+1` el segundo. La mitad alta está en el **segundo** (acordate del little endian).

#### Desafío
Tocá **Ejecutar** para ver al goblin. Después arreglá la orden para que **AL** quede con la mitad alta de `monedas` (`41h`), y el ojo muestre la A.

#### Pasos
1. Tocá **Ejecutar** y leé el error: `monedas` es de dos bytes y AL es de uno.
2. Buscá `mov al, monedas`.
3. Cambiala por `mov al, byte ptr monedas+1`, que es el byte de arriba (está segundo).
4. Tocá **Ejecutar**. El ojo tiene que mostrar `A`.

#### Código inicial
```asm
.model small
.stack 100h
.data
monedas dw 4142h
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, monedas

    mov bl, al
    mov dl, bl
    mov ah, 02h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
A
```

#### Estado esperado
```
BL = 41h
```

#### Solución
```asm
.model small
.stack 100h
.data
monedas dw 4142h
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, byte ptr monedas+1

    mov bl, al
    mov dl, bl
    mov ah, 02h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Una A en el ojo. El goblin se rasca la cabeza: no esperaba que Nova supiera pedir **un pedazo** de un cajón doble. Se va refunfuñando.

#### Imagen
- Un goblin verde y flaco sentado sobre un cajón doble de bronce, con cara de enojado.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) saca una sola moneda dorada de la mitad derecha del cajón, sin abrir la otra.
- Gheco (gecko de luz cian con antiparras, chiquito) le sostiene una lupa.

### Micro-misión R01-N03-P7 · La mochila de Nova

```meta
lugar: El núcleo del Gólem
personajes: Nova, Gheco, Axón
carta: Dirección y contenido | offset y lea = dónde · el nombre = qué hay · nombre+1 = el cajón siguiente
recompensa: xp 20, oro 20
item: Mochila de Cinco Bolsillos
```

#### Escena
Antes de seguir, Nova arma su mochila de viaje: una **E** (de espada de luz) en el primer bolsillo y una **P** (la pluma) en el segundo. {mentor} quiere verla en el ojo.

#### Gheco sugiere
Necesitás tres cosas que ya sabés: escribir en `mochila` y en `mochila+1`, dejar en DX la **dirección** de la mochila (`lea` u `offset`) y pedir la 09h.

#### Desafío
Escribí las órdenes desde cero, donde dice `; tus órdenes`, para que el ojo muestre `EP---`.

#### Pasos
1. Borrá `; tus órdenes`. Vas a escribir cinco órdenes.
2. El primer bolsillo: `mov mochila, 'E'`.
3. El segundo: `mov mochila+1, 'P'`.
4. Mostrala: `lea dx, mochila`, `mov ah, 09h` e `int 21h`.
5. Tocá **Ejecutar**. Tiene que salir `EP---`.

#### Código inicial
```asm
.model small
.stack 100h
.data
mochila db 5 dup('-'), '$'
.code
main proc
    mov ax, @data
    mov ds, ax

    ; tus órdenes

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
EP---
```

#### Estado esperado
```
[mochila] = 'E'
[mochila+1] = 'P'
```

#### Solución
```asm
.model small
.stack 100h
.data
mochila db 5 dup('-'), '$'
.code
main proc
    mov ax, @data
    mov ds, ax

    mov mochila, 'E'
    mov mochila+1, 'P'
    lea dx, mochila
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
**EP---** brilla en el ojo. La pared de cajones entera se ilumina por un instante, de punta a punta: Nova ya sabe **dónde** vive cada cosa. —Ahora me falta escuchar —dice—. Hasta ahora solo hablo yo.

#### Imagen
- Una pared enorme de cajoncitos de bronce que se ilumina de punta a punta con luz cian.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) con una mochila de bronce al hombro, de la que asoman una espada de luz y una pluma.
- Axón (gólem de bronce gigante con un único ojo redondo de cristal) la mira desde arriba con el ojo encendido.
- Gheco (gecko de luz cian con antiparras, chiquito) sobre la mochila.

### Prueba del sello

#### ¿Qué diferencia hay entre `mov al, pociones` y `mov bx, offset pociones`?
La primera copia el contenido del cajón (lo que hay adentro); la segunda, su dirección (en qué cajón está).

#### ¿Qué hace `lea dx, saludo`?
Deja en DX la dirección de `saludo`, igual que `mov dx, offset saludo`.

#### ¿Cuántos cajones ocupa `mochila db 5 dup('-'), '$'`?
Seis: cinco guiones y el `'$'`.

#### Si `monedas dw 1234h`, ¿qué byte está primero en la memoria?
34h: el 8086 guarda primero el byte bajo (little endian).

#### ¿Para qué sirve `byte ptr`?
Para tomar un solo byte de una variable más grande, como un word.

## R01-N04 · La boca de bronce: leer del teclado

```meta
tipo: tema
criatura: orc
padre: R01-N03
precio: 0
temas: prog.entrada, maq.interrupciones, maq.direcciones
```

### Crónica

Afuera, en el pecho de {mentor}, Kira encuentra una **boca de bronce**: una fila de teclas viejas, cubiertas de polvo. Aprieta una, y adentro, en el núcleo, Nova ve llegar una letra de luz.

—¡Te oigo! —grita Nova—. Pero se me escapan: llegan y se van.

Gheco se sube a la tecla más grande, la del Enter. —Hay que **atraparlas** —dice—. Una por una, o una frase entera en una bolsa. Y lo que no guardes enseguida, el Gólem lo pisa.

### Objetivos

Leer del teclado con DOS: **una tecla** con eco (`01h`) y sin eco (`07h`), y **una frase entera** con `0Ah` y
su *buffer*; guardar lo leído antes de que se pise, ponerle el `'$'` al final con `byte ptr [si]` y mostrarlo.

### Antes de empezar

- `offset`, `lea`, `dup`, `nombre+1` y `byte ptr` (nodo anterior).
- Las funciones 02h y 09h (La voz del Gólem).

### Explicación

#### Una tecla: `01h` y `07h`
```asm
mov ah, 01h
int 21h          ; espera una tecla, la muestra (eco) y deja su código en AL
```
- **`01h`**: espera una tecla, **la muestra** y deja su código ASCII en **AL**.
- **`07h`**: igual, pero **sin mostrarla**. Sirve para claves y para juegos.

> **Puente con otras lenguas.** `01h` es el `getchar()` de C; `07h`, el `getch()` de `conio.h`, que no muestra
> la tecla.

#### Guardala enseguida
AL es una palanca muy usada: en cuanto volvés a llamar a DOS, se pisa (después de una `09h`, AL queda con
`'$'`). Por eso lo leído se **guarda enseguida** en otra palanca o en una variable:
```asm
mov ah, 01h
int 21h
mov bl, al       ; la tecla, a salvo en BL
```

#### Una frase entera: `0Ah` y su bolsa (el *buffer*)
Para leer una frase, DOS necesita una **bolsa** de cajones con este formato:
```asm
nombre db 21, ?, 21 dup(?)
;         |   |   └── acá DOS deja las letras (y al final un 13: el Enter)
;         |   └────── acá DOS escribe cuántas letras se tipearon
;         └────────── cuántas entran como máximo, contando el Enter
```
```asm
mov ah, 0Ah
lea dx, nombre   ; la dirección de la bolsa
int 21h          ; DOS muestra lo que se tipea y deja borrar; termina con Enter
```
Si Kira escribe `Kira`, la bolsa queda así:
```
cajón:       nombre  nombre+1  nombre+2  nombre+3  nombre+4  nombre+5  nombre+6
contenido:     21       4        'K'       'i'       'r'       'a'       13
```
El texto empieza en **`nombre+2`** y la cantidad está en **`nombre+1`**.

> **Puente con otras lenguas.** Es el `input()` de Python o el `fgets(nombre, 21, stdin)` de C. La diferencia:
> acá la cantidad viene en un cajón aparte, y en lugar del `'\0'` de C queda un 13 (el Enter).

#### Ponerle el `'$'` a mano
La `0Ah` **no** pone `'$'`. Para mostrar la frase con la `09h` hay que escribirlo justo después de la última
letra, en `nombre+2+cantidad`:
```asm
mov bl, nombre+1          ; BL = cuántas letras
mov bh, 0                 ; BX = esa cantidad, en 16 bits
lea si, nombre+2          ; SI = dónde está la primera letra
add si, bx                ; SI = el cajón que sigue a la última
mov byte ptr [si], '$'    ; en ESE cajón, un '$'
```
`[si]` quiere decir «**el cajón cuya dirección está en SI**» (más adelante vas a usarlo mucho). `byte ptr`
aclara que se escribe **un** byte: sin él, el Gólem no sabe si es un cajón o dos.

#### El Enter que no baja
Al apretar Enter, DOS vuelve al principio del renglón, pero **no baja**. Por eso el mensaje siguiente empieza con
`13, 10`: si no, sale en el mismo renglón que lo que se tipeó.

### Código de ejemplo

```asm
.model small
.stack 100h
.data
nombre    db 21, ?, 21 dup(?)
preg_nom  db 'Axon: Quien anda ahi? $'
txt_hola  db 13, 10, 'Axon: Hola, $'
preg_abr  db '.', 13, 10, 'Axon: Abro la compuerta? (s/n) $'
txt_teca  db 13, 10, 'Apretaste: $'
preg_cla  db 13, 10, 'Axon: Decime la runa secreta: $'
txt_cla   db '*', 13, 10, 'Axon: La runa era: $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, preg_nom          ; una frase entera (0Ah)
    mov ah, 09h
    int 21h
    mov ah, 0Ah
    lea dx, nombre
    int 21h

    mov bl, nombre+1          ; el '$' después de la última letra
    mov bh, 0
    lea si, nombre+2
    add si, bx
    mov byte ptr [si], '$'

    lea dx, txt_hola
    mov ah, 09h
    int 21h
    lea dx, nombre+2          ; el texto empieza dos cajones después
    int 21h

    lea dx, preg_abr          ; una tecla con eco (01h)
    int 21h
    mov ah, 01h
    int 21h
    mov bl, al                ; guardarla antes de llamar otra vez a DOS
    lea dx, txt_teca
    mov ah, 09h
    int 21h
    mov dl, bl
    mov ah, 02h
    int 21h

    lea dx, preg_cla          ; una tecla sin eco (07h)
    mov ah, 09h
    int 21h
    mov ah, 07h
    int 21h
    mov bl, al
    lea dx, txt_cla
    mov ah, 09h
    int 21h
    mov dl, bl
    mov ah, 02h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

### Entrada de ejemplo

```
Kira
s
R
```

### Salida esperada

```
Axon: Quien anda ahi? Kira
Axon: Hola, Kira.
Axon: Abro la compuerta? (s/n) s
Apretaste: s
Axon: Decime la runa secreta: *
Axon: La runa era: R
```

### ¿Para qué sirve?

Todo programa que conversa con una persona lee del teclado: un menú, una clave, un nombre. Por debajo, el
`input()` de Python, el `scanf` de C y el `Scanner` de Java hacen lo mismo que vos acá: le piden al sistema
operativo las teclas, las guardan en una bolsa de cajones y averiguan dónde termina la frase.

### Errores habituales

**Orco: la bolsa sin formato.** Con `nombre db 20 dup(?)`, el primer cajón (el máximo) queda con cualquier valor, y DOS puede escribir de más y pisar las variables que siguen. Siempre va `máximo, ?, máximo dup(?)`.

**Ogro: mostrar desde `nombre`.** El texto empieza en `nombre+2`: si se muestra desde `nombre`, aparecen dos
signos raros antes (el máximo y la cantidad).

**Orco: el `'$'` que falta.** Sin el `'$'` a mano, la `09h` sigue mostrando lo que haya en los cajones hasta
encontrar algún `'$'`.

**Ogro: la tecla perdida.** Si leés con `01h` y llamás a la `09h` antes de guardar AL, cuando la querés usar AL ya vale `'$'`.

**Goblin: el cajón sin tamaño.** `mov [si], '$'` no dice si es uno o dos cajones:
```
main.asm(23) : Error A2182: Instruction operand must have size
```
Se arregla con `mov byte ptr [si], '$'`.

### Micro-misión R01-N04-P1 · La primera tecla

```meta
lugar: La boca de bronce
personajes: Nova, Gheco, Kira
carta: 01h | mov ah, 01h · int 21h = esperá una tecla, mostrala y dejala en AL · como getchar() en C
recompensa: xp 10, oro 10
```

#### Escena
Kira, frente a la boca de bronce, quiere contestarle al Gólem. {mentor} pregunta en el ojo si ya despertó del todo; Kira apoya el dedo sobre la tecla **s**.

#### Gheco sugiere
Para **leer** una tecla se le pide a DOS la función `01h`:

```asm
mov ah, 01h
int 21h
```

El Gólem espera a que se apriete una tecla, la muestra, y deja su código en `AL`. Guardala enseguida en otra palanca (por ejemplo, `mov bl, al`): la próxima orden que use `AL` la pisa.

#### Desafío
Completá la función para que el Gólem **lea una tecla con eco** y la guarde en **BL**. Kira va a apretar la `s`.

#### Pasos
1. Buscá `mov ah, ___`.
2. Cambiá `___` por `01h` (leer una tecla y mostrarla).
3. Tocá **Ejecutar**. BL tiene que quedar con la `s`.

#### Código inicial
```asm
.model small
.stack 100h
.data
pregunta db 'Axon: Despierto del todo? (s/n) $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pregunta
    mov ah, 09h
    int 21h

    mov ah, ___      ; leer una tecla, con eco
    int 21h
    mov bl, al       ; guardarla

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Entrada
```
s
```

#### Salida esperada
```
Axon: Despierto del todo? (s/n) s
```

#### Estado esperado
```
BL = 's'
```

#### Solución
```asm
.model small
.stack 100h
.data
pregunta db 'Axon: Despierto del todo? (s/n) $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pregunta
    mov ah, 09h
    int 21h

    mov ah, 01h
    int 21h
    mov bl, al

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Una **s** de luz cruza el pecho del Gólem y llega al núcleo. Nova la atrapa con las dos manos. —¡Sí! Dijo que sí. —Bueno —corrige Gheco—: dijo **s**.

#### Imagen
- El pecho de un gólem de bronce gigante, con una fila de teclas viejas de bronce empotradas, como una boca.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) aprieta una tecla con un dedo; de la tecla sube una chispa cian.
- Gheco (gecko de luz cian con antiparras, chiquito) sentado sobre la tecla de al lado.

### Micro-misión R01-N04-P2 · La tecla perdida

```meta
lugar: La boca de bronce
personajes: Nova, Gheco, Kira
criatura: ogre
carta: Guardá la tecla | después de leer, mov bl, al · la próxima int 21h pisa AL
recompensa: xp 15, oro 15
```

#### Escena
Kira elige su arma apretando la **E** (de espada), pero el ojo responde «Elegiste: $». Detrás de los cajones, un **ogro** se ríe sin hacer ruido: el programa corre, pero dice otra cosa.

#### Gheco sugiere
La `09h` usa AL y lo deja con `'$'`. Cuando llega el `mov dl, al`, la E ya no está. Guardá la tecla en BL **apenas la leés**, y mostrá BL al final.

#### Desafío
Tocá **Ejecutar** y mirá qué sale. Después arreglá el programa para que diga `Elegiste: E`.

#### Pasos
1. Tocá **Ejecutar**: la tecla se pierde porque AL se pisa después.
2. Debajo del primer `int 21h` (el que lee la tecla), agregá `mov bl, al` para guardarla.
3. Más abajo, cambiá `mov dl, al` por `mov dl, bl`.
4. Tocá **Ejecutar**. Tiene que salir `Elegiste: E`.

#### Código inicial
```asm
.model small
.stack 100h
.data
pregunta  db 'Elegi tu arma (E/A/B): $'
respuesta db 13, 10, 'Elegiste: $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pregunta
    mov ah, 09h
    int 21h
    mov ah, 01h
    int 21h

    lea dx, respuesta
    mov ah, 09h
    int 21h
    mov dl, al
    mov ah, 02h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Entrada
```
E
```

#### Salida esperada
```
Elegi tu arma (E/A/B): E
Elegiste: E
```

#### Solución
```asm
.model small
.stack 100h
.data
pregunta  db 'Elegi tu arma (E/A/B): $'
respuesta db 13, 10, 'Elegiste: $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pregunta
    mov ah, 09h
    int 21h
    mov ah, 01h
    int 21h
    mov bl, al

    lea dx, respuesta
    mov ah, 09h
    int 21h
    mov dl, bl
    mov ah, 02h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
«Elegiste: E». El ogro deja de reírse. —Lo que no guardás, se pierde —dice Nova, y anota la E en un cajón propio, por las dudas.

#### Imagen
- Un ogro grandote y torpe, escondido a medias detrás de una pared de cajoncitos de bronce, tapándose la boca para no reírse.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) guarda una espada de luz chiquita en un cajón y lo cierra con cuidado.
- Gheco (gecko de luz cian con antiparras, chiquito) le hace burla al ogro con la lengua afuera.

### Micro-misión R01-N04-P3 · La runa que no se ve

```meta
lugar: La boca de bronce
personajes: Nova, Gheco, Kira
carta: 07h | mov ah, 07h · int 21h = esperá una tecla SIN mostrarla · como getch() en C
recompensa: xp 10, oro 10
```

#### Escena
{mentor} le pide a Kira la runa secreta para abrir una compuerta. —Si la escribo, la ve todo el mundo —dice ella, mirando para atrás.

#### Gheco sugiere
La `07h` lee una tecla igual que la `01h`, pero **no la muestra**. El programa pone un `*` en su lugar, para que se sepa que llegó.

#### Desafío
Completá la función para que la runa se lea **sin eco**. Kira va a apretar la `R`: en el ojo tiene que aparecer solo el `*`.

#### Pasos
1. Buscá `mov ah, ___`.
2. Cambiá `___` por `07h` (leer una tecla sin mostrarla).
3. Tocá **Ejecutar**. En el ojo tiene que aparecer solo el `*`.

#### Código inicial
```asm
.model small
.stack 100h
.data
pide db 'Kira, la runa secreta: $'
tapa db '*', 13, 10, 'Axon: La runa era: $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pide
    mov ah, 09h
    int 21h

    mov ah, ___      ; leer una tecla, SIN eco
    int 21h
    mov bl, al

    lea dx, tapa
    mov ah, 09h
    int 21h
    mov dl, bl
    mov ah, 02h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Entrada
```
R
```

#### Salida esperada
```
Kira, la runa secreta: *
Axon: La runa era: R
```

#### Solución
```asm
.model small
.stack 100h
.data
pide db 'Kira, la runa secreta: $'
tapa db '*', 13, 10, 'Axon: La runa era: $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pide
    mov ah, 09h
    int 21h

    mov ah, 07h
    int 21h
    mov bl, al

    lea dx, tapa
    mov ah, 09h
    int 21h
    mov dl, bl
    mov ah, 02h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Una estrellita en el ojo, y la compuerta se abre con un suspiro de vapor. —Así se escriben las claves en todas las lenguas —dice Gheco—: con asteriscos.

#### Imagen
- Una compuerta redonda de bronce que se abre soltando vapor, con un asterisco de luz cian flotando delante.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) tapa con la otra mano la tecla que aprieta, mirando de reojo.
- Gheco (gecko de luz cian con antiparras, chiquito) se tapa los ojos con las patitas, para no espiar.

### Micro-misión R01-N04-P4 · La bolsa de palabras

```meta
lugar: El núcleo del Gólem
personajes: Nova, Gheco
carta: Buffer de 0Ah | nombre db 21, ?, 21 dup(?) · máximo, cantidad, letras · el texto empieza en nombre+2
recompensa: xp 15, oro 15
```

#### Escena
Kira quiere decir su nombre entero, y las letras llegan tan rápido que Nova no da abasto. Gheco le trae una **bolsa** con tres partes: un cajón para el máximo, uno para la cantidad y una fila para las letras.

#### Gheco sugiere
La bolsa de la `0Ah` se declara `máximo, ?, máximo dup(?)`. El primer número dice cuántas letras entran (contando el Enter); el `?` lo llena DOS con la cantidad; la fila es para las letras.

#### Desafío
Completá la bolsa para que entren **hasta 20 letras** (más el Enter: 21) y ejecutá. Kira va a escribir `Kira`, así que al final el cajón de la cantidad tiene que tener un **4**.

#### Pasos
1. Buscá `nombre db ___, ?, ___ dup(?)`.
2. El primer `___` es cuántas letras entran, contando el Enter: `21`.
3. El segundo es el espacio para guardarlas: `21`.
4. Tocá **Ejecutar**. El cajón `nombre+1` tiene que tener un 4.

#### Código inicial
```asm
.model small
.stack 100h
.data
nombre   db ___, ?, ___ dup(?)
pregunta db 'Axon: Quien anda ahi? $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pregunta
    mov ah, 09h
    int 21h

    mov ah, 0Ah
    lea dx, nombre
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Entrada
```
Kira
```

#### Salida esperada
```
Axon: Quien anda ahi? Kira
```

#### Estado esperado
```
[nombre+1] = 4
[nombre+2] = 'K'
[nombre+6] = 13
```

#### Solución
```asm
.model small
.stack 100h
.data
nombre   db 21, ?, 21 dup(?)
pregunta db 'Axon: Quien anda ahi? $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pregunta
    mov ah, 09h
    int 21h

    mov ah, 0Ah
    lea dx, nombre
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
En la pestaña **Cajones**, la bolsa quedó llena: un 21, un 4, la K, la i, la r, la a y un 13. —Cuatro letras —cuenta Nova—, y el Enter al final, como un punto.

#### Imagen
- Una bolsa de cuero y bronce abierta, con cuatro piedritas de luz cian adentro en fila y una quinta piedrita distinta, ámbar, al final.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) atrapa en el aire las piedritas que caen y las mete en la bolsa.
- Gheco (gecko de luz cian con antiparras, chiquito) sostiene la boca de la bolsa abierta.

### Micro-misión R01-N04-P5 · El goblin del dólar

```meta
lugar: El núcleo del Gólem
personajes: Nova, Gheco
criatura: goblin
carta: byte ptr [si] | [si] = el cajón cuya dirección está en SI · mov byte ptr [si], '$'
recompensa: xp 15, oro 15
```

#### Escena
Nova ya tiene el nombre en la bolsa, pero para mostrarlo le falta el `'$'`. Calcula dónde va, escribe `mov [si], '$'`, y salta un goblin: *«Instruction operand must have size»*.

#### Gheco sugiere
Las líneas de antes calculan **dónde** va el `'$'`:

- `mov bl, nombre+1`: BL = cuántas letras se escribieron.
- `mov bh, 0`: BH es la mitad **alta** de BX (como AH lo es de AX). Al ponerla en 0, BX vale exactamente esa cantidad, ahora en 16 bits.
- `lea si, nombre+2` y `add si, bx`: SI apunta al cajón que sigue a la última letra.

`[si]` es el cajón cuya dirección está en SI. Pero `'$'` no dice si ocupa un cajón o dos, y `[si]` tampoco. Con `byte ptr [si]` le aclarás que es **uno**.

#### Desafío
Tocá **Ejecutar** para ver al goblin. Después arreglá la orden para que el Gólem salude a Kira por su nombre.

#### Pasos
1. Tocá **Ejecutar** y leé el error: no sabe si `[si]` es un byte o una palabra.
2. Buscá `mov [si], '$'`.
3. Cambiala por `mov byte ptr [si], '$'`.
4. Tocá **Ejecutar**. Tiene que salir `Axon: Hola, Kira`.

#### Código inicial
```asm
.model small
.stack 100h
.data
nombre   db 21, ?, 21 dup(?)
pregunta db 'Axon: Quien anda ahi? $'
saludo   db 13, 10, 'Axon: Hola, $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pregunta
    mov ah, 09h
    int 21h
    mov ah, 0Ah
    lea dx, nombre
    int 21h

    mov bl, nombre+1
    mov bh, 0
    lea si, nombre+2
    add si, bx
    mov [si], '$'

    lea dx, saludo
    mov ah, 09h
    int 21h
    lea dx, nombre+2
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Entrada
```
Kira
```

#### Salida esperada
```
Axon: Quien anda ahi? Kira
Axon: Hola, Kira
```

#### Solución
```asm
.model small
.stack 100h
.data
nombre   db 21, ?, 21 dup(?)
pregunta db 'Axon: Quien anda ahi? $'
saludo   db 13, 10, 'Axon: Hola, $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pregunta
    mov ah, 09h
    int 21h
    mov ah, 0Ah
    lea dx, nombre
    int 21h

    mov bl, nombre+1
    mov bh, 0
    lea si, nombre+2
    add si, bx
    mov byte ptr [si], '$'

    lea dx, saludo
    mov ah, 09h
    int 21h
    lea dx, nombre+2
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
«Hola, Kira». Afuera, Kira se ríe sola frente al pecho del Gólem. El goblin, que esperaba una pelea más larga, se va pateando una tuerca.

#### Imagen
- Un goblin verde y flaco, enojado, pateando una tuerca de bronce, de espaldas, yéndose.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) coloca una monedita dorada con forma de escudo justo al final de una fila de piedritas de luz.
- Gheco (gecko de luz cian con antiparras, chiquito) señala la monedita con la cola.

### Micro-misión R01-N04-P6 · Dos signos raros

```meta
lugar: El ojo del Gólem
personajes: Nova, Gheco, Kira
criatura: ogre
carta: nombre+2 | la 0Ah deja el texto en nombre+2 · nombre y nombre+1 son el máximo y la cantidad
recompensa: xp 15, oro 15
```

#### Escena
Kira le presenta a {mentor} a su compañero: escribe `Gheco`. Pero en el ojo aparecen **dos signos raros** antes del nombre. Un ogro asoma la cabeza.

#### Gheco sugiere
Los dos primeros cajones de la bolsa no son letras: son el **máximo** y la **cantidad**. El nombre empieza dos cajones después.

#### Desafío
Tocá **Ejecutar** y mirá los dos signos raros. Después arreglá desde dónde se muestra el nombre para que el ojo diga `Axon: Hola, Gheco`.

#### Pasos
1. Tocá **Ejecutar**: los signos raros son los dos primeros bytes de la bolsa (el tamaño y la cantidad).
2. Buscá `lea dx, nombre` (el segundo, el que muestra el nombre).
3. Cambialo por `lea dx, nombre+2`, porque las letras empiezan dos lugares después.
4. Tocá **Ejecutar**. Tiene que salir `Axon: Hola, Gheco`.

#### Código inicial
```asm
.model small
.stack 100h
.data
nombre   db 21, ?, 21 dup(?)
pregunta db 'Axon: Y tu amigo? $'
saludo   db 13, 10, 'Axon: Hola, $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pregunta
    mov ah, 09h
    int 21h
    mov ah, 0Ah
    lea dx, nombre
    int 21h

    mov bl, nombre+1
    mov bh, 0
    lea si, nombre+2
    add si, bx
    mov byte ptr [si], '$'

    lea dx, saludo
    mov ah, 09h
    int 21h
    lea dx, nombre
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Entrada
```
Gheco
```

#### Salida esperada
```
Axon: Y tu amigo? Gheco
Axon: Hola, Gheco
```

#### Solución
```asm
.model small
.stack 100h
.data
nombre   db 21, ?, 21 dup(?)
pregunta db 'Axon: Y tu amigo? $'
saludo   db 13, 10, 'Axon: Hola, $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pregunta
    mov ah, 09h
    int 21h
    mov ah, 0Ah
    lea dx, nombre
    int 21h

    mov bl, nombre+1
    mov bh, 0
    lea si, nombre+2
    add si, bx
    mov byte ptr [si], '$'

    lea dx, saludo
    mov ah, 09h
    int 21h
    lea dx, nombre+2
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
«Hola, Gheco». El gecko se pone colorado (bueno, más cian) y hace una reverencia. El ogro se va sin que nadie lo vea irse.

#### Imagen
- La cara de un gólem de bronce gigante con su ojo redondo de cristal encendido con luz cian.
- Gheco (gecko de luz cian con antiparras, chiquito) hace una reverencia exagerada delante del ojo, sobre una cornisa de bronce.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) aplaude, mirando hacia arriba.
- Detrás de una columna, la cabeza de un ogro grandote que se esconde.

### Micro-misión R01-N04-P7 · La puerta se abre

```meta
lugar: La boca de bronce
personajes: Nova, Gheco, Kira, Axón
carta: Leer una frase | 0Ah con la bolsa · '$' en nombre+2+cantidad · mostrar desde nombre+2
recompensa: xp 20, oro 20
```

#### Escena
Para dejar entrar a Kira, {mentor} quiere su nombre completo y darle la bienvenida como corresponde. Nova tiene que hacerlo todo sola: preguntar, atrapar el nombre en la bolsa, cerrarlo con un `'$'` y saludar.

#### Gheco sugiere
Son cuatro pasos que ya hiciste: la pregunta con la `09h`; la `0Ah` con `lea dx, nombre`; el `'$'` en `nombre+2` más la cantidad (con `byte ptr [si]`); y el saludo, el nombre desde `nombre+2` y el punto.

#### Desafío
Escribí las órdenes desde cero, donde dice `; tus órdenes`. Kira va a escribir `Kira`, y el ojo tiene que terminar diciendo `Axon: Bienvenida, Kira.`

#### Pasos
1. Borrá `; tus órdenes`. Mostrá la pregunta: `lea dx, pregunta`, `mov ah, 09h`, `int 21h`.
2. Leé el nombre: `mov ah, 0Ah`, `lea dx, nombre`, `int 21h`.
3. Poné el `$` al final del nombre: `mov bl, nombre+1`, `mov bh, 0`, `lea si, nombre+2`, `add si, bx` y `mov byte ptr [si], '$'`.
4. Mostrá el saludo: `lea dx, saludo`, `mov ah, 09h`, `int 21h`.
5. Mostrá el nombre: `lea dx, nombre+2` e `int 21h`.
6. Mostrá el punto: `lea dx, punto` e `int 21h`.
7. Tocá **Ejecutar**. Tiene que salir `Axon: Bienvenida, Kira.`

#### Código inicial
```asm
.model small
.stack 100h
.data
nombre   db 21, ?, 21 dup(?)
pregunta db 'Axon: Quien anda ahi? $'
saludo   db 13, 10, 'Axon: Bienvenida, $'
punto    db '.$'
.code
main proc
    mov ax, @data
    mov ds, ax

    ; tus órdenes

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Entrada
```
Kira
```

#### Salida esperada
```
Axon: Quien anda ahi? Kira
Axon: Bienvenida, Kira.
```

#### Estado esperado
```
[nombre+1] = 4
[nombre+6] = '$'
```

#### Solución
```asm
.model small
.stack 100h
.data
nombre   db 21, ?, 21 dup(?)
pregunta db 'Axon: Quien anda ahi? $'
saludo   db 13, 10, 'Axon: Bienvenida, $'
punto    db '.$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pregunta
    mov ah, 09h
    int 21h
    mov ah, 0Ah
    lea dx, nombre
    int 21h

    mov bl, nombre+1
    mov bh, 0
    lea si, nombre+2
    add si, bx
    mov byte ptr [si], '$'

    lea dx, saludo
    mov ah, 09h
    int 21h
    lea dx, nombre+2
    int 21h
    lea dx, punto
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
El pecho de {mentor} se abre con un chirrido de siglos, y Kira entra al Gólem por primera vez. Arriba, en el núcleo, Nova la espera flotando. —Bienvenida —le dice en persona—. Ahora que sé escuchar, quiero aprender a **contar**.

#### Imagen
- El pecho de un gólem de bronce gigante abriéndose como dos puertas, con luz ámbar saliendo desde adentro.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) entra con cuidado, mirando hacia arriba.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) flota adentro, más arriba, con la mano extendida para recibirla.
- Gheco (gecko de luz cian con antiparras, chiquito) en el hombro de Kira.

### Prueba del sello

#### ¿Qué diferencia hay entre la función 01h y la 07h?
Las dos esperan una tecla y la dejan en AL; la 01h la muestra (eco) y la 07h no.

#### ¿Por qué hay que guardar AL enseguida después de leer una tecla?
Porque la próxima llamada a DOS lo pisa: después de una 09h, AL queda con `'$'`.

#### En `buf db 10, ?, 10 dup(?)`, ¿cuántas letras se pueden escribir como máximo?
Nueve, porque el máximo (10) cuenta también el Enter.

#### Después de una 0Ah, ¿dónde está la cantidad de letras y dónde empieza el texto?
La cantidad, en `buf+1`; el texto, en `buf+2`.

#### ¿Por qué hay que agregar el `'$'` a mano, y por qué con `byte ptr`?
Porque la 0Ah no lo pone (deja un 13 al final); `byte ptr` aclara que se escribe un solo cajón.

## R01-N05 · Las cuentas del Gólem: sumar, restar, multiplicar y dividir

```meta
tipo: tema
criatura: ogre
padre: R01-N04
precio: 0
temas: prog.operadores, maq.banderas
usa: maq.registros
```

### Crónica

Kira trae del Puerto un saco de monedas para repartir entre los que ayudaron a despertar al Gólem. —Yo hago las cuentas —ofrece {mentor}—. Sumo, resto, multiplico y divido.

Nova se entusiasma, pero el Gólem agrega algo raro: —Para multiplicar y dividir uso siempre **la misma mano**. —Y Gheco, por las dudas, le pide a Nova que anote cuál.

### Objetivos

Sumar y restar con `add`, `sub`, `inc`, `dec` y `neg`; multiplicar y dividir con `mul` y `div` sabiendo **en qué
palancas** quedan el resultado, el cociente y el resto; leer las banderas que deja cada cuenta (ZF, SF, CF) y
mostrar un resultado de dos cifras.

### Antes de empezar

- Registros, AH y AL, y el truco de `'0'` para mostrar un dígito (Clase 0 y La voz del Gólem).
- Variables (Los cajones con nombre) y el teclado (La boca de bronce).

### Explicación

#### Sumar y restar
| Orden | Hace | Como en C |
|---|---|---|
| `add destino, fuente` | destino = destino + fuente | `a += b;` |
| `sub destino, fuente` | destino = destino − fuente | `a -= b;` |
| `inc destino` | destino + 1 | `a++;` |
| `dec destino` | destino − 1 | `a--;` |
| `neg destino` | le cambia el signo | `a = -a;` |

Valen las mismas reglas que con `mov`: mismo tamaño, y nada de cajón con cajón.

#### Los interruptores (banderas)
Después de cada cuenta, el Gólem prende o apaga unos **interruptores** que dicen cómo salió. En el tablero están
en la pestaña **Interruptores**:

| Bandera | Se prende (1) cuando… |
|---|---|
| **ZF** (cero) | el resultado dio 0 |
| **SF** (signo) | el resultado es negativo (su bit más alto es 1) |
| **CF** (acarreo) | una suma se pasó del máximo o una resta «pidió prestado» |

Todavía no las usás para decidir (eso viene con el `cmp` y los saltos), pero ya las podés mirar: son la forma en
que el Gólem **recuerda** cómo le fue en la última cuenta.

#### Los números negativos
Un byte va de 0 a 255… **o** de −128 a 127, según cómo lo mires. −1 se guarda como `FFh`, y −2, como `FEh`. El Gólem no sabe si un número «tiene signo»: sos vos quien elige cómo leerlo. `neg al` le da vuelta el signo.

#### Dar la vuelta
Si una cuenta se pasa del cajón, el número **da la vuelta**, como un cuentakilómetros: `AL = 250` más `10` da
`4`, y se prende **CF** para avisar. Si el número puede crecer, usá una palanca de 16 bits (AX va hasta 65535).

#### `mul`: la mano fija
`mul` tiene **un solo operando**; el otro factor es siempre **AL** (o AX):
```asm
mov al, 3
mov bl, 3
mul bl           ; AX = AL * BL = 9
```
| Tamaño | Multiplica | Resultado |
|---|---|---|
| byte (`mul bl`) | AL × operando | AX |
| word (`mul bx`) | AX × operando | DX:AX (DX tiene la parte alta) |

`mul 5` no existe: el número va primero en una palanca o en un cajón.

#### `div`: cociente y resto a la vez
```asm
mov ax, 9        ; el dividendo es AX ENTERO
mov bl, 2
div bl           ; AL = 4 (cociente), AH = 1 (resto)
```
| Tamaño | Divide | Cociente | Resto |
|---|---|---|---|
| byte (`div bl`) | AX | AL | AH |
| word (`div bx`) | DX:AX | AX | DX |

El dividendo es **AX completo**, así que si AH tiene algo, el Gólem divide otro número. Por eso, antes de un `div` de un byte va `mov ah, 0`.

> **Puente con otras lenguas.** `div bl` hace el `/` y el `%` de C, Python o Java **en una sola orden**. Y
> dividir por cero acá detiene todo, igual que en C (el famoso «Divide overflow» es esa misma excepción del
> procesador).

#### Mostrar dos cifras
Dividir por 10 separa las decenas de las unidades: `42 / 10` da cociente 4 y resto 2. Cada uno se muestra
con `+ '0'`. Guardá el resto antes de usar AH para la `02h`.

### Código de ejemplo

```asm
.model small
.stack 100h
.data
t_suma  db '4 + 3 = $'
t_div   db 13, 10, '9 / 2 = $'
t_resto db ', sobra $'
t_mul   db 13, 10, '7 x 6 = $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, t_suma
    mov ah, 09h
    int 21h
    mov dl, 4
    add dl, 3              ; DL = 7
    add dl, '0'
    mov ah, 02h
    int 21h

    lea dx, t_div
    mov ah, 09h
    int 21h
    mov ax, 9              ; el dividendo: AX entero
    mov bl, 2
    div bl                 ; AL = 4, AH = 1
    mov cx, ax             ; CL = cociente, CH = resto (a salvo)
    mov dl, cl
    add dl, '0'
    mov ah, 02h
    int 21h
    lea dx, t_resto
    mov ah, 09h
    int 21h
    mov dl, ch
    add dl, '0'
    mov ah, 02h
    int 21h

    lea dx, t_mul
    mov ah, 09h
    int 21h
    mov al, 7
    mov bl, 6
    mul bl                 ; AX = 42
    mov bl, 10
    div bl                 ; AL = 4 (decenas), AH = 2 (unidades)
    mov cx, ax
    mov dl, cl
    add dl, '0'
    mov ah, 02h
    int 21h
    mov dl, ch
    add dl, '0'
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

### Salida esperada

```
4 + 3 = 7
9 / 2 = 4, sobra 1
7 x 6 = 42
```

### ¿Para qué sirve?

Toda cuenta de cualquier lenguaje termina en estas órdenes. Entender que un byte «da la vuelta» explica por qué
un contador de C se vuelve negativo de golpe (el *overflow*), por qué hay tipos más grandes, y por qué `/` y `%`
suelen ir juntos: el procesador los calcula en la misma orden.

### Errores habituales

**Goblin: `mul` o `div` con un número.** `div 5`:
```
main.asm(11) : Error A2049: Invalid instruction operands
```
Primero `mov bl, 5` y después `div bl`.

**Ogro: AH sucio antes de dividir.** Si AH vale cualquier cosa, `div bl` divide un número enorme; si el cociente no entra en AL (o dividís por 0), el Gólem se detiene con *Divide overflow*. Por eso, antes de `div bl` va `mov ah, 0`.

**Ogro: buscar el resultado en la palanca equivocada.** Después de `mul bl` el resultado está en AX, no en BL;
después de `div bl`, el resto está en AH.

**Ogro: el resto pisado.** `mov ah, 02h` borra el resto que estaba en AH, así que hay que guardarlo antes en otra palanca.

**Ogro: se pasó de 255.** `add al, 200` con `AL = 100` da 44 (y CF = 1), porque el byte dio la vuelta.

### Micro-misión R01-N05-P1 · El botín

```meta
lugar: El núcleo del Gólem
personajes: Nova, Gheco, Kira
carta: add y sub | add bl, 3 = bl += 3 · sub bl, 2 = bl -= 2 · mismo tamaño, como mov
recompensa: xp 10, oro 10
```

#### Escena
Kira tiene **4** pociones, compra **3** en el Puerto y usa **2** subiendo por las escaleras del Gólem. Nova quiere que {mentor} lleve la cuenta.

#### Gheco sugiere
Para hacer cuentas:

- `add bl, 3` suma 3 a lo que hay en `BL`;
- `sub bl, 2` le resta 2.

El resultado queda en la misma palanca. Es el `bl += 3` y el `bl -= 2` de C o Python.

#### Desafío
Completá las dos órdenes que faltan para que BL termine con las pociones que le quedan a Kira, y el ojo las muestre.

#### Pasos
1. Hay dos `___`, al principio de dos órdenes.
2. En la que compra 3 va `add` (suma), y queda `add bl, 3`.
3. En la que usa 2 va `sub` (resta), y queda `sub bl, 2`.
4. Tocá **Ejecutar**. Tiene que salir `Pociones: 5`.

#### Código inicial
```asm
.model small
.stack 100h
.data
texto db 'Pociones: $'
.code
main proc
    mov ax, @data
    mov ds, ax

    mov bl, 4
    ___ bl, 3        ; compra 3
    ___ bl, 2        ; usa 2

    lea dx, texto
    mov ah, 09h
    int 21h
    mov dl, bl
    add dl, '0'
    mov ah, 02h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
Pociones: 5
```

#### Estado esperado
```
BL = 5
```

#### Solución
```asm
.model small
.stack 100h
.data
texto db 'Pociones: $'
.code
main proc
    mov ax, @data
    mov ds, ax

    mov bl, 4
    add bl, 3
    sub bl, 2

    lea dx, texto
    mov ah, 09h
    int 21h
    mov dl, bl
    add dl, '0'
    mov ah, 02h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
«Pociones: 5». Kira hace la cuenta con los dedos y le da la razón al Gólem. —Nunca dudé —miente.

#### Imagen
- Una mesa de bronce adentro de un gólem con cinco frasquitos de luz en fila.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) cuenta con los dedos de una mano.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) acomoda el último frasquito.
- Gheco (gecko de luz cian con antiparras, chiquito) sentado sobre la mesa.

### Micro-misión R01-N05-P2 · El interruptor del cero

```meta
lugar: El núcleo del Gólem
personajes: Nova, Gheco
carta: ZF | la bandera del cero · se prende cuando una cuenta da 0 · inc y dec también la mueven
recompensa: xp 10, oro 10
```

#### Escena
En la pared del núcleo hay una fila de **interruptores**. Gheco señala uno: —Ese se prende solo cuando una cuenta da **cero**. Nova quiere verlo encendido.

#### Gheco sugiere
`dec cl` le resta 1 a CL. Cuando CL llega a 0, el Gólem prende **ZF**. Ejecutá **paso a paso** y mirá la pestaña **Interruptores** después de cada `dec`.

#### Desafío
CL empieza en 3. Agregá lo que falta para que llegue a **0** y se prenda **ZF**.

#### Pasos
1. Buscá las órdenes `dec cl` (cada una resta 1).
2. CL empieza en 3, así que hacen falta tres. Agregá otra línea `dec cl` debajo de la última.
3. Tocá **Ejecutar**. CL tiene que quedar en 0 y ZF en 1.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov cl, 3
    dec cl
    dec cl

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
CL = 0
ZF = 1
```

#### Solución
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov cl, 3
    dec cl
    dec cl
    dec cl

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
El interruptor se enciende con un clic. —Se acuerda de que dio cero —dice Nova—. Eso me va a servir para algo, ¿no? —Para **decidir** —contesta Gheco—. Pronto.

#### Imagen
- Una fila de interruptores de bronce en una pared, con una lucecita encima de cada uno; solo una lucecita está encendida, cian.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) acaba de bajar la palanquita de ese interruptor.
- Gheco (gecko de luz cian con antiparras, chiquito) aplaude con la cola.

### Micro-misión R01-N05-P3 · Las monedas que dan la vuelta

```meta
lugar: El núcleo del Gólem
personajes: Nova, Gheco, Kira
criatura: ogre
carta: CF | se prende cuando una cuenta se pasa del máximo · un byte va hasta 255 · usá 16 bits si crece
recompensa: xp 15, oro 15
```

#### Escena
Kira cuenta las monedas del saco: **250**, y le regalan **10** más. Nova suma en AL… y el Gólem dice que hay **4**. Un ogro se ríe: el programa corrió perfecto.

#### Gheco sugiere
AL es de un byte, así que llega hasta 255 y después da la vuelta (y prende **CF**). AX, que es de dos bytes, llega hasta 65535. Hacé la cuenta en **AX**.

#### Desafío
Ejecutalo y mirá AL y CF. Después cambiá el programa para que la cuenta se haga en **AX** y dé **260**, sin que se prenda CF.

#### Pasos
1. Tocá **Ejecutar**: AL es de un byte, llega hasta 255 y da la vuelta (se prende CF).
2. Borrá `mov ax, 0` y cambiá `mov al, 250` por `mov ax, 250`.
3. Cambiá `add al, 10` por `add ax, 10`.
4. Tocá **Ejecutar**. AX tiene que valer 260 y CF quedar en 0.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov ax, 0
    mov al, 250
    add al, 10

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
AX = 260
CF = 0
```

#### Solución
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov ax, 250
    add ax, 10

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
260 monedas, justas. El ogro deja de reírse y se va a contar las suyas. —Un cajón chico se llena rápido —anota Nova.

#### Imagen
- Un cuentakilómetros de bronce gigante con ruedas numeradas lisas, sin números, dando la vuelta, con chispas.
- Un ogro grandote y torpe se ríe tapándose la boca detrás de una columna.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) sostiene un saco de monedas doradas desbordado.
- Gheco (gecko de luz cian con antiparras, chiquito) sobre el saco.

### Micro-misión R01-N05-P4 · Tres cofres de tres

```meta
lugar: El núcleo del Gólem
personajes: Nova, Gheco
criatura: goblin
carta: mul | mul bl = AX = AL * BL · un solo operando · nunca un número directo
recompensa: xp 15, oro 15
```

#### Escena
Hay **3** cofres con **3** monedas cada uno. Nova escribe `mul 3`, y un goblin salta de un cofre: *«Invalid instruction operands»*.

#### Gheco sugiere
`mul` multiplica AL por **una palanca o un cajón**, nunca por un número suelto. Poné el 3 en BL y usá `mul bl`: el resultado queda en AX.

#### Desafío
Tocá **Ejecutar** para ver al goblin. Después arreglá la multiplicación para que AX quede con **9** y el ojo lo muestre.

#### Pasos
1. Tocá **Ejecutar** y leé el error: `mul` no acepta un número suelto.
2. Cambiá `mul 3` por dos órdenes: `mov bl, 3` y `mul bl`.
3. Tocá **Ejecutar**. Tiene que salir `Monedas: 9`.

#### Código inicial
```asm
.model small
.stack 100h
.data
texto db 'Monedas: $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, texto
    mov ah, 09h
    int 21h

    mov al, 3
    mul 3

    mov bx, ax
    mov dl, bl
    add dl, '0'
    mov ah, 02h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
Monedas: 9
```

#### Estado esperado
```
BX = 9
```

#### Solución
```asm
.model small
.stack 100h
.data
texto db 'Monedas: $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, texto
    mov ah, 09h
    int 21h

    mov al, 3
    mov bl, 3
    mul bl

    mov bx, ax
    mov dl, bl
    add dl, '0'
    mov ah, 02h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Nueve monedas, y el goblin no encuentra dónde esconderse: los tres cofres están abiertos. —La mano fija es **AL** —anota Nova—. Y el resultado, en **AX**.

#### Imagen
- Tres cofres de bronce abiertos en fila, cada uno con tres monedas doradas brillando.
- Un goblin verde y flaco sale a los saltos de uno de los cofres, enojado.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) señala los cofres uno por uno.
- Gheco (gecko de luz cian con antiparras, chiquito) sobre la tapa del cofre del medio.

### Micro-misión R01-N05-P5 · El reparto

```meta
lugar: El núcleo del Gólem
personajes: Nova, Gheco, Kira
carta: div | div bl = AX / BL · AL = cociente · AH = resto · como / y % en una sola orden
recompensa: xp 15, oro 15
```

#### Escena
Hay que repartir **8** monedas entre **3** ayudantes. Kira quiere saber cuánto le toca a cada uno y cuánto sobra para la caja del Gólem.

#### Gheco sugiere
`div bl` divide **AX** por BL: el cociente queda en AL y el resto en AH. Poné el 8 en AX entero (`mov ax, 8`), el 3 en BL, y dividí.

#### Desafío
Completá la división para que AL quede con lo que le toca a cada uno y AH con lo que sobra.

#### Pasos
1. Hay tres `___`.
2. En `mov ax, ___` va lo que se reparte: `8`.
3. En `mov bl, ___`, entre cuántos se reparte: `3`.
4. En `div ___`, dividí por `bl`.
5. Tocá **Ejecutar**. AL tiene que valer 2 y AH también 2.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov ax, ___
    mov bl, ___
    div ___

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
AL = 2
AH = 2
```

#### Solución
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov ax, 8
    mov bl, 3
    div bl

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Dos para cada uno y dos para la caja. Kira reparte; Gheco se queda mirando las dos que sobran con cara de «¿y yo?».

#### Imagen
- Tres montoncitos iguales de dos monedas doradas sobre una mesa de bronce, y aparte una cajita con dos monedas más.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) reparte las monedas con cuidado.
- Gheco (gecko de luz cian con antiparras, chiquito) mira la cajita con ojos grandes.

### Micro-misión R01-N05-P6 · El ogro de la división

```meta
lugar: El núcleo del Gólem
personajes: Nova, Gheco
criatura: ogre
carta: mov ah, 0 | antes de div bl, AH en 0 · el dividendo es AX entero · si no: Divide overflow
recompensa: xp 15, oro 15
```

#### Escena
Nova muestra un título y después divide **9** monedas entre **2**… y el Gólem se detiene de golpe con un estruendo: *«Divide overflow»*. Detrás del estruendo, un ogro.

#### Gheco sugiere
La `09h` dejó un **9** en AH (el `mov ah, 09h`). Al hacer `mov al, 9`, AX no vale 9: vale `0909h`, y el cociente no entra en AL. Poné AH en **0** justo antes de dividir.

#### Desafío
Tocá **Ejecutar** para ver el error. Después agregá la orden que falta para que la división dé **4** y sobre **1**.

#### Pasos
1. Tocá **Ejecutar** y leé el error: `div` divide AX entero, y AH tiene basura.
2. Debajo de `mov al, 9`, agregá `mov ah, 0`.
3. Tocá **Ejecutar**. AL tiene que valer 4 y AH 1.

#### Código inicial
```asm
.model small
.stack 100h
.data
titulo db 'Reparto listo$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, titulo
    mov ah, 09h
    int 21h

    mov al, 9
    mov bl, 2
    div bl

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
Reparto listo
```

#### Estado esperado
```
AL = 4
AH = 1
```

#### Solución
```asm
.model small
.stack 100h
.data
titulo db 'Reparto listo$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, titulo
    mov ah, 09h
    int 21h

    mov al, 9
    mov ah, 0
    mov bl, 2
    div bl

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
El Gólem se recupera con un suspiro de vapor. —Si la mano grande tiene algo, divido otra cosa —explica {mentor}—. Yo no adivino.

#### Imagen
- Un engranaje gigante de bronce trabado, echando vapor y chispas.
- Un ogro grandote y torpe se rasca la cabeza al lado del engranaje.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) saca con las dos manos una piedra que traba el engranaje.
- Gheco (gecko de luz cian con antiparras, chiquito) se tapa los oídos con las patitas.

### Micro-misión R01-N05-P7 · El cuarenta y dos

```meta
lugar: El ojo del Gólem
personajes: Nova, Gheco, Axón
carta: Dos cifras | div por 10 · AL = decenas, AH = unidades · guardá AH antes de la 02h
recompensa: xp 20, oro 20
```

#### Escena
{mentor} quiere mostrar en el ojo cuántas palancas tiene su brazo izquierdo: **7** filas de **6**. Pero el ojo solo muestra un dígito por vez.

#### Gheco sugiere
Multiplicá 7 × 6 con `mul` (queda en AX). Después dividí por 10: AL tiene las **decenas** y AH las **unidades**. Guardá las dos en otra palanca (por ejemplo `mov cx, ax`) antes de mostrar cada una con `+ '0'` y la `02h`: después de copiar, **CL** es la mitad baja de CX (lo que estaba en AL) y **CH** la mitad alta (lo que estaba en AH).

#### Desafío
Escribí las órdenes desde cero, donde dice `; tus órdenes`, para que el ojo diga `Palancas: 42`.

#### Pasos
1. Borrá `; tus órdenes`. Multiplicá: `mov al, 7`, `mov bl, 6` y `mul bl` (AX = 42).
2. Separá las cifras: `mov bl, 10` y `div bl` (AL = 4, AH = 2).
3. Guardalas: `mov cx, ax`.
4. Primera cifra: `mov dl, cl`, `add dl, '0'`, `mov ah, 02h`, `int 21h`.
5. Segunda cifra: `mov dl, ch`, `add dl, '0'`, `int 21h`.
6. Tocá **Ejecutar**. Tiene que salir `Palancas: 42`.

#### Código inicial
```asm
.model small
.stack 100h
.data
texto db 'Palancas: $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, texto
    mov ah, 09h
    int 21h

    ; tus órdenes

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
Palancas: 42
```

#### Solución
```asm
.model small
.stack 100h
.data
texto db 'Palancas: $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, texto
    mov ah, 09h
    int 21h

    mov al, 7
    mov bl, 6
    mul bl
    mov bl, 10
    div bl
    mov cx, ax
    mov dl, cl
    add dl, '0'
    mov ah, 02h
    int 21h
    mov dl, ch
    add dl, '0'
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
**42** brilla en el ojo, en dos cifras. El brazo izquierdo del Gólem se mueve por primera vez, apenas, como quien se despereza. Y en ese instante, todas las palancas del brazo se ponen pegajosas: algo verde y blando empieza a trepar por ellas.

#### Imagen
- El brazo izquierdo de un gólem de bronce gigante, cubierto de palancas en filas, moviéndose apenas.
- Una baba verde brillante empieza a trepar por las palancas de abajo.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) mira hacia abajo, preocupada.
- Gheco (gecko de luz cian con antiparras, chiquito) en su hombro, con la cola erizada.

### Micro-misión R01-N05-P8 · Lo que lee el Gólem

```meta
lugar: El ojo del Gólem
personajes: Nova, Axón, Gheco
carta: Código máquina | cada orden es un puñado de bytes · el primero dice qué orden es · mov ax, número → B8
recompensa: xp 20, oro 20
```

#### Escena
Antes de que la baba llegue arriba, {mentor} detiene a Nova. «Vos me escribís `mov ax, 1234h`», dice, «pero yo no leo palabras. Leo **bytes**: números en mis cajones de órdenes. Si querés vencer a lo que se mete en mis palancas, tenés que ver lo que yo veo».

#### Gheco sugiere
Tocá **Paso a paso** y, en «La última orden», abrí la **Vista técnica**: ahí aparece el **código máquina** de cada orden. El primer byte dice *qué* orden es; los que siguen son el número, con el byte bajo primero. En el ensamblador, un número hexa que empieza con letra lleva un `0` adelante: `0B8h`, no `B8h`.

#### Desafío
Corré paso a paso hasta `mov ax, 1234h` y mirá su código máquina en la Vista técnica. Después, donde dice `; tus órdenes`, guardá en **AL** el **primer byte** de esa orden.

#### Pasos
1. Tocá **Paso a paso** hasta la orden `mov ax, 1234h`.
2. Abrí la Vista técnica y mirá el primer byte de su código máquina: es `B8`.
3. Borrá `; tus órdenes` y escribí `mov al, 0B8h` (con el 0 adelante, porque empieza con letra).
4. Tocá **Ejecutar**. AL tiene que valer B8h.

#### Código inicial
```asm
.model small
.stack 100h
.code
main proc
    mov ax, 1234h

    ; tus órdenes

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
AL = B8h
```

#### Solución
```asm
.model small
.stack 100h
.code
main proc
    mov ax, 1234h

    mov al, 0B8h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
«**B8**», murmura Nova, y {mentor} asiente: «B8 quiere decir "llevá a AX el número que viene". Y el número viene al revés: **34**, después **12**». Por primera vez, Nova ve sus propias órdenes como las ve el Gólem: hileras de bytes que brillan en los cajones. Justo entonces, la baba verde asoma por el borde del ojo.

#### Imagen
- El interior del ojo de un gólem de bronce gigante: hileras de cajoncitos de bronce encendidos, cada uno con un brillo cian distinto, como bytes de luz, sin ningún número ni letra.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) toca uno de los cajoncitos, asombrada.
- Gheco (gecko de luz cian con antiparras, chiquito) en su hombro, señalando el primer cajoncito.
- Al borde de la imagen, una baba verde brillante asoma por abajo.

### Prueba del sello

#### ¿Dónde queda el resultado de `mul bl`? ¿Y el de `mul bx`?
En AX; con `mul bx`, en DX:AX (DX tiene la parte alta).

#### ¿Qué se divide en `div bl`, y dónde quedan el cociente y el resto?
Se divide AX completo por BL: el cociente queda en AL y el resto en AH.

#### ¿Por qué hay que poner AH en 0 antes de `div bl`?
Porque el dividendo es AX entero: si AH tiene algo, se divide otro número (y puede dar Divide overflow).

#### ¿Qué valor guarda un byte con −1?
`FFh` (255, si se lo lee sin signo).

#### ¿Qué bandera se prende si una cuenta da 0? ¿Y si una suma se pasa de 255 en un byte?
ZF. Y si se pasa de 255, CF.

## R01-N06 · Jefe: el Slime de las Palancas

```meta
tipo: jefe
criatura: slime
padre: R01-N05
precio: 0
insignia: Sello del Slime
insignia_descripcion: Venciste al Slime de las Palancas: leés los errores del ensamblador y los arreglás sin miedo.
usa: prog.salida, prog.entrada, prog.operadores, maq.registros, maq.memoria
temas: cal.depuracion
```

### Crónica

La baba verde cubre ya todo el brazo izquierdo de {mentor}. Es el **Slime de las Palancas**: se alimenta de órdenes mal escritas. Cada coma que falta, cada palabra mal tipeada, cada bloque sin cerrar lo hace más grande.

—No lo voy a poder mover hasta que lo saques —dice el Gólem—. Y no te va a dejar escribir nada sin una trampa.

Gheco se pone las antiparras. —Los slimes no muerden —le dice a Nova—. Pegotean. Leé lo que dice el error, buscá la línea, y despegalo de a uno.

### Objetivos

Vencer al jefe de la rama: **leer un error del ensamblador** (la línea y el mensaje), reconocer qué criatura
lo causó y arreglarlo; y armar un programa que use todo lo de la rama: leer, guardar, hacer una cuenta y mostrar
el resultado.

### Antes de empezar

Todo lo de esta rama: mostrar textos, variables, dirección y contenido, el teclado y las cuentas.

### Explicación

#### Cómo se lee un error
Cuando el Gólem no entiende una orden, no ejecuta **nada** y avisa:
```
Línea 9: A la expresión le falta un operador (¿falta una coma o un «+»?)
(main.asm(9) : Error A2150: Missing operator in expression)
```
- **La línea** (9): ahí está el problema, o en la de arriba.
- **El mensaje en español**, con una pista.
- **El mensaje original** entre paréntesis: es el mismo que vas a ver en emu8086 o en MASM.

Arreglá **el primer error** y volvé a ejecutar: a veces un error arrastra a otros.

#### Los slimes más comunes
| Error | Qué pasó |
|---|---|
| `Missing operator in expression` | falta una coma: `mov bl 5` |
| `Syntax error: mvo` | una palabra mal escrita, o una palabra reservada usada como nombre (`size`, `name`, `type`) |
| `Symbol not defined : FFh` | un número hexa que empieza con letra: se escribe `0FFh` |
| `Unmatched block nesting: main` | falta el `main endp` |
| `END directive required` | falta el `end main` del final |

> **Puente con otras lenguas.** Es lo mismo que el `SyntaxError` de Python o el `error: expected ';'` de C:
> el programa no corre hasta que el texto está bien escrito. La diferencia es que acá cada orden es una línea, así
> que el error casi siempre está justo en la línea que te dice.

### Código de ejemplo

```asm
.model small
.stack 100h
.data
pide  db 'Dos cofres (de 0 a 9): $'
suma  db 13, 10, 'Total: $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pide
    mov ah, 09h
    int 21h
    mov ah, 01h
    int 21h
    sub al, '0'          ; de carácter a número: '7' -> 7
    mov bl, al
    mov ah, 01h
    int 21h
    sub al, '0'
    add bl, al           ; BL = la suma

    lea dx, suma
    mov ah, 09h
    int 21h
    mov al, bl
    mov ah, 0
    mov bl, 10
    div bl
    mov cx, ax
    mov dl, cl
    add dl, '0'
    mov ah, 02h
    int 21h
    mov dl, ch
    add dl, '0'
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

### Entrada de ejemplo

```
7
8
```

### Salida esperada

```
Dos cofres (de 0 a 9): 78
Total: 15
```

### ¿Para qué sirve?

Leer errores es la mitad del trabajo de cualquier programador, en cualquier lenguaje. El que aprende a buscar la
línea, leer el mensaje y arreglar **un error por vez**, sin borrar todo y empezar de nuevo, programa el doble de
rápido.

### Errores habituales

**Slime: la coma.** `mov bl 5`:
```
main.asm(9) : Error A2150: Missing operator in expression
```

**Slime: la palabra reservada.** `size db 3`:
```
main.asm(4) : Error A2209: Syntax error: size
```

**Esqueleto: el hexa que empieza con letra.** `mov cl, FFh`: el Gólem cree que `FFh` es un nombre.
```
main.asm(10) : Error A2102: Symbol not defined : FFh
```

**Slime: el bloque abierto.** Sin `main endp`:
```
main.asm(6) : Error A2142: Unmatched block nesting: main
```

### Micro-misión R01-N06-P1 · La coma que falta

```meta
lugar: El brazo del Gólem
personajes: Nova, Gheco
criatura: slime
carta: Leer un error | la línea + el mensaje · arreglá el primero y volvé a ejecutar
recompensa: xp 15, oro 15
```

#### Escena
La primera gota del Slime está pegada en una orden: el Gólem no quiere mostrar nada. Gheco le alcanza a Nova una espátula de luz.

#### Gheco sugiere
Ejecutá y leé el error: dice la **línea** y que **falta un operador**. Entre el destino y la fuente de un `mov` va siempre una **coma**.

#### Desafío
Tocá **Ejecutar**, buscá la línea del error y arreglala para que el ojo muestre la `N` de Nova.

#### Pasos
1. Tocá **Ejecutar** y mirá en qué línea está el error.
2. Buscá `mov dl 'N'`: le falta la coma.
3. Cambiala por `mov dl, 'N'`.
4. Tocá **Ejecutar**. El ojo tiene que mostrar `N`.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov dl 'N'
    mov ah, 02h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
N
```

#### Solución
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov dl, 'N'
    mov ah, 02h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
La gota se despega con un *plop* y cae al vacío. El Slime tiembla entero, ofendido.

#### Imagen
- Un slime verde brillante, enorme y gelatinoso, abrazado a una fila de palancas de bronce.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) despega una gota verde de una palanca con una espátula de luz cian.
- Gheco (gecko de luz cian con antiparras, chiquito) sostiene un frasquito vacío para guardar la gota.

### Micro-misión R01-N06-P2 · El número disfrazado

```meta
lugar: El brazo del Gólem
personajes: Nova, Gheco
criatura: skeleton
carta: 0FFh | un hexa que empieza con letra lleva un 0 adelante · si no, parece un nombre
recompensa: xp 15, oro 15
```

#### Escena
Detrás del Slime asoma un **esqueleto**: el Gólem busca un cajón llamado `FFh` y no lo encuentra. —Ese no es un nombre —dice Gheco—. Es un número disfrazado.

#### Gheco sugiere
Para el ensamblador, todo lo que empieza con letra es un **nombre**. Un número en hexa que empieza con letra (`FFh`, `A0h`) lleva un **0** adelante: `0FFh`.

#### Desafío
Tocá **Ejecutar**, leé el error y arreglá el número para que CL quede con **255**.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. Buscá `mov cl, FFh`. Un hexa que empieza con letra lleva un `0` adelante.
3. Cambialo por `mov cl, 0FFh`.
4. Tocá **Ejecutar**. CL tiene que valer 255.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov bl, 0Fh
    mov cl, FFh

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
BL = 15
CL = 255
```

#### Solución
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov bl, 0Fh
    mov cl, 0FFh

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
El esqueleto se desarma en un montoncito de huesos con forma de **F**. Nova los barre a un costado. —Un cero adelante —repite—. Y deja de ser un nombre.

#### Imagen
- Un esqueleto flaco desarmándose en un montón de huesos sobre un piso de bronce.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) barre los huesos con una escoba de luz cian.
- Gheco (gecko de luz cian con antiparras, chiquito) se esconde detrás de una palanca, espiando.
- Al fondo, un slime verde enorme abrazado a las palancas.

### Micro-misión R01-N06-P3 · La palabra prohibida

```meta
lugar: El brazo del Gólem
personajes: Nova, Gheco
criatura: slime
carta: Palabras reservadas | size, name, type, length… ya son del ensamblador · elegí otro nombre
recompensa: xp 15, oro 15
```

#### Escena
Nova quiere guardar el tamaño de la mochila en un cajón llamado `size`. El Slime se infla de golpe: le encantan las palabras prohibidas.

#### Gheco sugiere
`size` ya es una palabra del ensamblador, y no se puede usar como nombre. Cambiale el nombre al cajón (por ejemplo, `talla`) **en los dos lugares** donde aparece.

#### Desafío
Tocá **Ejecutar**, leé el error y cambiá el nombre para que BL quede con lo que hay en el cajón (**5**).

#### Pasos
1. Tocá **Ejecutar** y leé el error: `size` es una palabra reservada.
2. Arriba, cambiá `size db 5` por `talla db 5`.
3. Abajo, cambiá `mov bl, size` por `mov bl, talla`.
4. Tocá **Ejecutar**. BL tiene que valer 5.

#### Código inicial
```asm
.model small
.stack 100h
.data
size db 5
.code
main proc
    mov ax, @data
    mov ds, ax

    mov bl, size

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
BL = 5
```

#### Solución
```asm
.model small
.stack 100h
.data
talla db 5
.code
main proc
    mov ax, @data
    mov ds, ax

    mov bl, talla

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
El Slime se desinfla un poco. Ya no cubre el codo del Gólem: la articulación cruje y se mueve, libre.

#### Imagen
- El codo de bronce de un gólem gigante liberándose de una baba verde que se retira.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) pega una etiqueta lisa nueva, con un dibujito de estrella, sobre un cajón.
- Gheco (gecko de luz cian con antiparras, chiquito) tira la etiqueta vieja a un tacho.

### Micro-misión R01-N06-P4 · Tres gotas a la vez

```meta
lugar: El brazo del Gólem
personajes: Nova, Gheco
criatura: slime
carta: Un error por vez | arreglá el primero, ejecutá de nuevo · el siguiente aparece solo
recompensa: xp 20, oro 20
```

#### Escena
El Slime escupe tres gotas de una: una **coma** que falta, un **texto sin cerrar** y un **bloque abierto**. El ojo del Gólem muestra un solo error por vez.

#### Gheco sugiere
No intentes ver los tres a la vez. Ejecutá, arreglá **el que te muestra**, y volvé a ejecutar. Pistas: entre destino y fuente va una coma; un texto empieza y termina con comilla simple; todo `main proc` cierra con `main endp`.

#### Desafío
Arreglá los tres errores, de a uno, para que el ojo diga `Brazo libre`.

#### Pasos
1. Tocá **Ejecutar** y arreglá el primer error: en `texto db 'Brazo libre$`, falta cerrar la comilla, así que queda `'Brazo libre$'`.
2. Ejecutá de nuevo. El segundo error es que `mov ds ax` necesita coma, así que queda `mov ds, ax`.
3. Ejecutá de nuevo. Para el tercer error, agregá la línea `main endp` antes de `end main`.
4. Tocá **Ejecutar**. Tiene que salir `Brazo libre`.

#### Código inicial
```asm
.model small
.stack 100h
.data
texto db 'Brazo libre$
.code
main proc
    mov ax, @data
    mov ds ax

    lea dx, texto
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
end main
```

#### Salida esperada
```
Brazo libre
```

#### Solución
```asm
.model small
.stack 100h
.data
texto db 'Brazo libre$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, texto
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Las tres gotas caen juntas. El Slime, ya chiquito, se arrastra hasta la mano del Gólem y se aferra a la última palanca, la del pulgar.

#### Imagen
- Tres gotas verdes cayendo al vacío desde un brazo de bronce gigante.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) con la espátula de luz en alto, triunfante.
- Gheco (gecko de luz cian con antiparras, chiquito) atrapa una de las gotas en un frasquito.
- Un slime verde pequeño huye hacia la mano del gólem.

### Micro-misión R01-N06-P5 · La última palanca

```meta
lugar: La mano del Gólem
personajes: Nova, Gheco, Kira, Axón
criatura: slime
carta: Todo junto | leer (01h) · sub al, '0' · add · div por 10 · mostrar dos cifras
recompensa: xp 30, oro 30
item: Espátula de Luz
```

#### Escena
El Slime se agarra de la palanca del pulgar: para soltarla, el Gólem tiene que **sumar** el oro de dos cofres que Kira le dicta tecla por tecla. Si la cuenta sale bien, la mano se cierra y el Slime sale volando.

#### Gheco sugiere
Leé cada tecla con la `01h` y pasala de carácter a número con `sub al, '0'` (`'7'` → 7). Guardá la primera en BL y sumale la segunda. Después: AH en 0, dividí por 10, guardá AX en CX y mostrá las dos cifras con `+ '0'`.

#### Desafío
Escribí las órdenes desde cero, donde dice `; tus órdenes`. Kira va a tipear `7` y `8`, y el ojo tiene que terminar diciendo `Oro: 15`.

#### Pasos
1. Borrá `; tus órdenes`. Primera tecla: `mov ah, 01h`, `int 21h`, `sub al, '0'` (de carácter a número) y `mov bl, al`.
2. Segunda tecla: `mov ah, 01h`, `int 21h`, `sub al, '0'` y `add bl, al` (BL = 15).
3. Mostrá el texto: `lea dx, oro`, `mov ah, 09h`, `int 21h`.
4. Separá las cifras: `mov al, bl`, `mov ah, 0`, `mov bl, 10`, `div bl` y `mov cx, ax`.
5. Primera cifra: `mov dl, cl`, `add dl, '0'`, `mov ah, 02h`, `int 21h`.
6. Segunda cifra: `mov dl, ch`, `add dl, '0'`, `int 21h`.
7. Tocá **Ejecutar**. Tiene que salir `Oro: 15`.

#### Código inicial
```asm
.model small
.stack 100h
.data
pide db 'Dos cofres: $'
oro  db 13, 10, 'Oro: $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pide
    mov ah, 09h
    int 21h

    ; tus órdenes

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Entrada
```
7
8
```

#### Salida esperada
```
Dos cofres: 78
Oro: 15
```

#### Solución
```asm
.model small
.stack 100h
.data
pide db 'Dos cofres: $'
oro  db 13, 10, 'Oro: $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pide
    mov ah, 09h
    int 21h

    mov ah, 01h
    int 21h
    sub al, '0'
    mov bl, al
    mov ah, 01h
    int 21h
    sub al, '0'
    add bl, al

    lea dx, oro
    mov ah, 09h
    int 21h
    mov al, bl
    mov ah, 0
    mov bl, 10
    div bl
    mov cx, ax
    mov dl, cl
    add dl, '0'
    mov ah, 02h
    int 21h
    mov dl, ch
    add dl, '0'
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
**Oro: 15**. La mano de {mentor} se cierra con un estruendo de siglos y el Slime sale despedido, convertido en mil gotitas que se evaporan antes de tocar el piso. El brazo izquierdo entero se levanta, lento, y saluda.

—Lo hiciste vos —dice Kira.

—Lo hicimos —corrige Nova. Y en el núcleo, una fila nueva de **interruptores** se enciende por primera vez.

#### Imagen
- La mano de bronce gigante de un gólem cerrándose en un puño, y un slime verde estallando en mil gotitas que se evaporan.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) flota delante del puño, con los brazos en alto.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) festeja más abajo, sobre el antebrazo del gólem.
- Gheco (gecko de luz cian con antiparras, chiquito) da una voltereta en el aire.

### Prueba del sello

#### ¿Qué hay que mirar primero en un error del ensamblador?
La línea que indica y el mensaje: el problema está en esa línea (o en la de arriba).

#### Si hay varios errores, ¿cuál se arregla primero?
El primero que muestra; después se vuelve a ejecutar, porque un error puede arrastrar a otros.

#### ¿Por qué `mov cl, FFh` da «Symbol not defined»?
Porque empieza con letra y el ensamblador lo toma como un nombre; se escribe `0FFh`.

#### ¿Cómo se pasa la tecla `'7'` al número 7?
Restándole `'0'`, con `sub al, '0'`.
