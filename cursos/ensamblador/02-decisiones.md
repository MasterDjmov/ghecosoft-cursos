# RAMA R02 · Decisiones y repeticiones: las compuertas del Gólem

```meta
tipo: tronco
posicion: 2
```

## R02-N01 · Las compuertas: comparar y saltar

```meta
tipo: tema
criatura: skeleton
padre: R01-N06
precio: 0
temas: maq.saltos, maq.banderas, prog.condicionales
```

### Crónica

Con el brazo libre, {mentor} quiere bajar a ver sus piernas. Nova se desliza por un tubo de bronce hasta las rodillas del Gólem y encuentra un pasillo lleno de **compuertas** cerradas, una detrás de otra.

—Hasta ahora hice todo en orden, de arriba abajo —dice Nova—. ¿Cómo hago para **elegir** un camino?

—Yo no elijo —contesta el Gólem—. Pero puedo **mirar un interruptor** y, según cómo esté, seguir derecho o **saltar** a otra parte.

### Objetivos

Marcar lugares del programa con **etiquetas**, saltar siempre con `jmp`, comparar con `cmp` (que solo prende
interruptores) y saltar **según cómo salió** la comparación con `je` y `jne`: el `if` de todas las lenguas.

### Antes de empezar

- Las banderas ZF, SF y CF (Las cuentas del Gólem).
- Leer una tecla con la `01h` y la `07h` (La boca de bronce).

### Explicación

#### Etiquetas y `jmp`
Una **etiqueta** es un nombre seguido de dos puntos que marca un lugar del programa (como `fin:`, que ya
conocés). `jmp etiqueta` **salta siempre** ahí: el Gólem deja de seguir en orden y continúa desde la etiqueta.
```asm
    mov bl, 1
    jmp listo        ; salta por encima de la orden siguiente
    mov bl, 9        ; esta nunca se ejecuta
listo:
```

#### `cmp`: comparar sin cambiar nada
`cmp a, b` hace la resta `a − b` **sin guardar el resultado**: solo prende o apaga los interruptores. Si `a` y `b`
son iguales, la resta da 0 y se prende **ZF**.
```asm
mov al, 7
cmp al, 7        ; AL sigue valiendo 7; ZF = 1
```

#### Saltar según el interruptor
| Salto | Salta si… | Mira |
|---|---|---|
| `je etiqueta` (*jump if equal*) | eran iguales | ZF = 1 |
| `jne etiqueta` (*jump if not equal*) | eran distintos | ZF = 0 |

Si la condición **no** se cumple, el Gólem sigue con la orden de abajo, como si el salto no estuviera.

#### El `if` por dentro
```asm
    cmp al, 's'
    je  abrir            ; if (al == 's') goto abrir
    lea dx, t_no         ; si no: el mensaje de "no"
    jmp mostrar          ; y saltar por encima del otro camino
abrir:
    lea dx, t_si         ; el mensaje de "sí"
mostrar:                 ; los dos caminos se juntan acá
    mov ah, 09h
    int 21h
```

> **Puente con otras lenguas.** Esto es exactamente lo que hacen el `if` de Python y el `if (…) { } else { }` de
> C y Java: un `cmp` y un salto. Cada `if` que escribiste en tu vida, el procesador lo ejecutó así.

### Código de ejemplo

```asm
.model small
.stack 100h
.data
pide db 'Abro la compuerta? (s/n) $'
t_si db 13, 10, 'Se abre la compuerta.$'
t_no db 13, 10, 'Sigue cerrada.$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pide
    mov ah, 09h
    int 21h
    mov ah, 01h
    int 21h

    cmp al, 's'
    je  abrir
    lea dx, t_no
    jmp mostrar
abrir:
    lea dx, t_si
mostrar:
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

### Entrada de ejemplo

```
s
```

### Salida esperada

```
Abro la compuerta? (s/n) s
Se abre la compuerta.
```

### ¿Para qué sirve?

Sin saltos, un programa hace siempre lo mismo. Con un `cmp` y un salto ya puede **decidir**: responder distinto
según lo que tipea una persona, frenar si algo salió mal, elegir un camino. Todas las decisiones de todos los
programas, por debajo, son esto.

### Errores habituales

**Esqueleto: la etiqueta que no existe.** `jmp abirr` (con la etiqueta escrita `abrir:`):
```
main.asm(17) : Error A2102: Symbol not defined : abirr
```

**Slime: la etiqueta repetida.** Cada etiqueta existe una sola vez:
```
main.asm(20) : Error A2056: Symbol already defined: mostrar
```
Usá nombres distintos: `mostrar2`, `fin_menu`…

**Ogro: el salto al revés.** Si ponés `je` donde iba `jne`, el programa corre, pero hace lo contrario.

**Ogro: las banderas pisadas.** Si entre el `cmp` y el salto hay un `add`, `sub`, `inc` o `dec`, los interruptores ya son otros. (`mov` y `lea` no los tocan.)

### Micro-misión R02-N01-P1 · La primera comparación

```meta
lugar: Las compuertas
personajes: Nova, Gheco
carta: cmp | cmp a, b = resta a - b sin guardar · solo cambia los interruptores · iguales: ZF = 1
recompensa: xp 10, oro 10
```

#### Escena
La primera compuerta tiene una cerradura con un número grabado: el **7**. Nova tiene un 7 en AL. —¿Cómo le pregunto al Gólem si son iguales?

#### Gheco sugiere
Para decidir, el Gólem primero **compara**. `cmp al, 7` resta 7 a `AL` en secreto, **sin cambiar AL**: solo mira cómo dio la cuenta y prende unos **interruptores** (en la compu de verdad se llaman **banderas**, *flags*).

El más usado es **ZF** (*zero flag*): se prende si la resta dio 0, o sea, si los dos eran **iguales**. Mirá la pestaña **Interruptores** después del `cmp`.

#### Desafío
Completá la comparación para que se prenda **ZF**, y fijate que AL siga valiendo 7.

#### Pasos
1. Buscá `cmp al, ___`.
2. Cambiá `___` por `7`. Si son iguales, se prende ZF.
3. Tocá **Ejecutar**. ZF tiene que quedar en 1 y AL seguir en 7 (`cmp` no cambia nada).

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, 7
    cmp al, ___

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
AL = 7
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

    mov al, 7
    cmp al, 7

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Clic: la luz de ZF se enciende sobre la cerradura. La compuerta no se abre todavía, pero ahora **sabe** que el número es el correcto.

#### Imagen
- Una compuerta redonda de bronce con una cerradura en el centro grabada con siete puntitos.
- Una lucecita cian encendida sobre la cerradura.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) acerca a la cerradura una llave de luz con siete puntitos iguales.
- Gheco (gecko de luz cian con antiparras, chiquito) sobre su hombro, mirando la lucecita.

### Micro-misión R02-N01-P2 · El salto que siempre salta

```meta
lugar: Las compuertas
personajes: Nova, Gheco
carta: jmp | jmp etiqueta = seguí desde ahí, siempre · etiqueta: nombre con dos puntos
recompensa: xp 10, oro 10
```

#### Escena
Detrás de la primera compuerta hay una trampa: una orden que pone un **9** en BL. Nova la quiere esquivar entera, sin borrarla.

#### Gheco sugiere
Un **salto** hace que el Gólem siga en otra parte del programa, en vez de la línea de abajo. Las partes se marcan con **etiquetas**: un nombre con dos puntos, como `listo:`.

`jmp listo` salta **siempre** a `listo:`, y lo que queda en el medio no se ejecuta.

#### Desafío
Completá el salto para que el Gólem pase por encima de la trampa y BL se quede en **1**.

#### Pasos
1. Buscá `jmp ___`.
2. Cambiá `___` por `listo` (el nombre de la etiqueta de abajo).
3. Tocá **Ejecutar**. BL tiene que quedar en 1.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov bl, 1
    jmp ___
    mov bl, 9        ; la trampa
listo:

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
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

    mov bl, 1
    jmp listo
    mov bl, 9        ; la trampa
listo:

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Nova pasa por arriba de la trampa de un salto. Ejecutá **paso a paso**: la flechita de la línea actual también salta, y la orden del medio queda sin tocar.

#### Imagen
- Un pasillo de bronce con una trampa de pinchos en el piso, a medio camino.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) salta por encima de la trampa dejando una estela de luz cian en arco.
- Gheco (gecko de luz cian con antiparras, chiquito) la espera del otro lado, aplaudiendo.

### Micro-misión R02-N01-P3 · El esqueleto de la etiqueta

```meta
lugar: Las compuertas
personajes: Nova, Gheco
criatura: skeleton
carta: Symbol not defined | el salto y la etiqueta tienen que llamarse igual, letra por letra
recompensa: xp 15, oro 15
```

#### Escena
Nova escribe un salto a toda velocidad y aparece un **esqueleto**: *«Symbol not defined»*. El Gólem busca un lugar que no existe.

#### Gheco sugiere
Leé el error: dice la línea y el nombre que no encuentra. Comparalo letra por letra con la etiqueta que sí existe.

#### Desafío
Tocá **Ejecutar**, leé el error y arreglá el nombre para que el ojo diga `Compuerta abierta`.

#### Pasos
1. Tocá **Ejecutar** y leé el error: la etiqueta no existe.
2. Buscá `jmp abirr` y cambialo por `jmp abrir` (la etiqueta se llama `abrir`).
3. Tocá **Ejecutar**. Tiene que salir `Compuerta abierta`.

#### Código inicial
```asm
.model small
.stack 100h
.data
t_cerrada db 'Cerrada$'
t_abierta db 'Compuerta abierta$'
.code
main proc
    mov ax, @data
    mov ds, ax

    jmp abirr
    lea dx, t_cerrada
    jmp mostrar
abrir:
    lea dx, t_abierta
mostrar:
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
Compuerta abierta
```

#### Solución
```asm
.model small
.stack 100h
.data
t_cerrada db 'Cerrada$'
t_abierta db 'Compuerta abierta$'
.code
main proc
    mov ax, @data
    mov ds, ax

    jmp abrir
    lea dx, t_cerrada
    jmp mostrar
abrir:
    lea dx, t_abierta
mostrar:
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
El esqueleto se desarma: era un nombre sin cuerpo. La compuerta se abre con un siseo de vapor.

#### Imagen
- Un esqueleto flaco desarmándose delante de una compuerta redonda de bronce que se abre echando vapor.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) sostiene un cartel liso con un dibujito de flecha.
- Gheco (gecko de luz cian con antiparras, chiquito) se asoma por la compuerta abierta.

### Micro-misión R02-N01-P4 · Si dice que sí

```meta
lugar: Las compuertas
personajes: Nova, Gheco, Kira
carta: je | cmp + je = si son iguales, saltá · si no, seguí de largo
recompensa: xp 15, oro 15
```

#### Escena
Kira llega a la segunda compuerta y {mentor} le pregunta si quiere pasar. Si aprieta la **s**, la compuerta tiene que abrirse; con cualquier otra tecla, no.

#### Gheco sugiere
Compará la tecla con `'s'` y, si son iguales (`je`), saltá a `abrir`, donde BL se pone en 1. Si no, el Gólem sigue de largo y BL queda en 0.

#### Desafío
Completá la comparación y el salto para que, con la `s`, BL termine en **1**.

#### Pasos
1. Hay dos `___`.
2. En `cmp al, ___` va `'s'`, con comillas simples.
3. En `je ___` va `abrir`, para que salte si son iguales.
4. Tocá **Ejecutar**. BL tiene que quedar en 1.

#### Código inicial
```asm
.model small
.stack 100h
.data
pide db 'Pasas? (s/n) $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pide
    mov ah, 09h
    int 21h
    mov ah, 01h
    int 21h

    mov bl, 0
    cmp al, ___
    je  ___
    jmp listo
abrir:
    mov bl, 1
listo:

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
Pasas? (s/n) s
```

#### Estado esperado
```
BL = 1
```

#### Solución
```asm
.model small
.stack 100h
.data
pide db 'Pasas? (s/n) $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pide
    mov ah, 09h
    int 21h
    mov ah, 01h
    int 21h

    mov bl, 0
    cmp al, 's'
    je  abrir
    jmp listo
abrir:
    mov bl, 1
listo:

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
La compuerta se abre y Kira pasa. —El Gólem no decidió nada —dice Gheco—. Miró un interruptor y saltó. Vos decidiste **qué** mirar.

#### Imagen
- Una compuerta de bronce abierta a la mitad, con luz ámbar saliendo por la rendija.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) pasa agachándose por la rendija.
- Gheco (gecko de luz cian con antiparras, chiquito) sostiene la compuerta desde arriba, exagerando el esfuerzo.

### Micro-misión R02-N01-P5 · La runa equivocada

```meta
lugar: Las compuertas
personajes: Nova, Gheco, Kira
carta: jne | cmp + jne = si son distintos, saltá · los caminos se juntan en una etiqueta
recompensa: xp 20, oro 20
```

#### Escena
La última compuerta del pasillo pide una runa secreta: la **R**. Si la runa es otra, el ojo tiene que avisar «Runa equivocada»; si es la R, dejar pasar a Nova.

#### Gheco sugiere
Compará con `'R'`. Con `jne equivocada` saltás al mensaje malo; si no saltó, cargá el bueno y hacé `jmp mostrar` para no pasar por el malo. En `mostrar:` los dos caminos se juntan y se muestra el que quedó en DX.

#### Desafío
Escribí las órdenes desde cero, donde dice `; tus órdenes`. Kira va a apretar la `R`.

#### Pasos
1. Borrá `; tus órdenes`. Compará con `cmp al, 'R'` y `jne equivocada`, que salta si no es la R.
2. Si es la R, van `lea dx, bien` y `jmp mostrar`.
3. La etiqueta `equivocada:` (sola en su renglón) y debajo `lea dx, mal`.
4. La etiqueta `mostrar:` y debajo `mov ah, 09h` e `int 21h`.
5. Tocá **Ejecutar**. Tiene que salir `Pasa, Nova.`

#### Código inicial
```asm
.model small
.stack 100h
.data
pide db 'Runa: $'
bien db '*', 13, 10, 'Pasa, Nova.$'
mal  db '*', 13, 10, 'Runa equivocada.$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pide
    mov ah, 09h
    int 21h
    mov ah, 07h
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
R
```

#### Salida esperada
```
Runa: *
Pasa, Nova.
```

#### Solución
```asm
.model small
.stack 100h
.data
pide db 'Runa: $'
bien db '*', 13, 10, 'Pasa, Nova.$'
mal  db '*', 13, 10, 'Runa equivocada.$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pide
    mov ah, 09h
    int 21h
    mov ah, 07h
    int 21h

    cmp al, 'R'
    jne equivocada
    lea dx, bien
    jmp mostrar
equivocada:
    lea dx, mal
mostrar:
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
La última compuerta se abre y, del otro lado, Nova encuentra la **rodilla** del Gólem: una articulación enorme, quieta desde hace siglos. —Si aprendo a decidir bien —piensa—, voy a poder caminar.

#### Imagen
- La articulación de la rodilla de un gólem de bronce gigante, vista desde adentro: engranajes enormes quietos, cubiertos de polvo.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) apoya la mano en un engranaje, pensativa.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) ilumina los engranajes con una linterna.
- Gheco (gecko de luz cian con antiparras, chiquito) sopla el polvo de un diente del engranaje.

### Prueba del sello

#### ¿Qué hace `cmp al, 5`?
Resta 5 a AL sin guardar el resultado: solo cambia los interruptores (ZF = 1 si AL valía 5).

#### ¿Qué diferencia hay entre `jmp` y `je`?
`jmp` salta siempre; `je` salta solo si la última comparación dio igual (ZF = 1).

#### Si un salto condicional no se cumple, ¿qué hace el Gólem?
Sigue con la orden de abajo, como si el salto no estuviera.

#### ¿Para qué va el `jmp mostrar` al final de un camino?
Para saltar por encima del otro camino; si no, se ejecutan los dos.

## R02-N02 · Dos caminos: el if y el else

```meta
tipo: tema
criatura: ogre
padre: R02-N01
precio: 0
temas: prog.condicionales, maq.saltos
```

### Crónica

En la rodilla del Gólem hay dos engranajes: uno la dobla para **adelante**, el otro para **atrás**. —Tengo que elegir uno —dice Nova—, y **nunca** los dos a la vez, o me rompo la pierna.

Gheco se ríe nervioso. —Eso es un **if** y un **else**. Y el ogro que vive acá se alimenta de los que se olvidan de saltar al final del primero.

### Objetivos

Armar un **if/else** completo (un camino u otro, nunca los dos), usar los saltos de **mayor y menor** para
cantidades (`ja`, `jae`, `jb`, `jbe`), saltar con la **condición contraria** para ejecutar un bloque solo si algo
se cumple, y encadenar varios saltos después de un mismo `cmp`.

### Antes de empezar

- Etiquetas, `jmp`, `cmp`, `je` y `jne` (Las compuertas).
- `div` y el resto en AH (Las cuentas del Gólem).

### Explicación

#### Mayor y menor
| Salto | Salta si `a` es… | Como en C |
|---|---|---|
| `ja` (*above*) | mayor que `b` | `a > b` |
| `jae` | mayor o igual | `a >= b` |
| `jb` (*below*) | menor que `b` | `a < b` |
| `jbe` | menor o igual | `a <= b` |

Estos son para **cantidades y letras** (números sin signo). Para números que pueden ser negativos hay otros: los
vas a ver en un nodo que viene.

#### El if/else completo
```asm
    cmp pociones, 3
    ja  sobran           ; if (pociones > 3) goto sobran
    lea dx, t_faltan     ; else: el camino de abajo
    jmp listo            ; ¡saltar por encima del otro camino!
sobran:
    lea dx, t_sobran
listo:
```

#### Un bloque que se hace solo a veces: la condición contraria
Para «si la tecla es `x`, hacé esto», se salta **por encima** del bloque cuando **no** se cumple:
```asm
    cmp al, 'x'
    jne sigue            ; si NO es 'x', saltá el bloque
    mov bl, 1            ; el bloque del if
sigue:
```
Es la forma más corta del `if` sin `else`: el salto lleva la condición **al revés**.

#### Varios saltos después de un `cmp`
Los interruptores siguen igual hasta la próxima cuenta, así que después de un `cmp` se pueden poner varios saltos
seguidos: `ja gana` y enseguida `je empate`. Así se arma el **else if**.

> **Puente con otras lenguas.** `if … elif … else` de Python, `if … else if … else` de C y Java, o un `switch`:
> todos se traducen en una fila de comparaciones y saltos, y cada caso termina con un salto al final común.

### Código de ejemplo

```asm
.model small
.stack 100h
.data
pide    db 'Un numero: $'
t_par   db 13, 10, 'Es par.$'
t_impar db 13, 10, 'Es impar.$'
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

    mov ah, 0
    mov bl, 2
    div bl               ; AH = el resto de dividir por 2
    cmp ah, 0
    je  par
    lea dx, t_impar
    jmp mostrar
par:
    lea dx, t_par
mostrar:
    mov ah, 09h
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
```

### Salida esperada

```
Un numero: 7
Es impar.
```

### ¿Para qué sirve?

El if/else está en todos lados: un menú, un juego que decide quién gana, un formulario que valida lo que se
escribió. Saber que por debajo es «saltá por encima de lo que no va» ayuda a leer cualquier código, y explica por
qué en C un `if` sin llaves se «come» solo la primera línea.

### Errores habituales

**Ogro: se cayó por el borde.** Si te olvidás el `jmp` al final del primer camino, se ejecuta también el de abajo, y salen los dos mensajes.

**Ogro: la condición al revés.** Con un `je` donde iba `jne` (o `ja` donde iba `jbe`), el bloque se ejecuta justo cuando no tenía que hacerlo.

**Ogro: uno de más o uno de menos.** Con `ja` donde iba `jae`, el caso del borde (el 3 justo) cae del lado equivocado. Probá siempre el valor del borde.

**Ogro: las banderas pisadas.** Un `add` o `dec` entre el `cmp` y el salto cambia los interruptores.

### Micro-misión R02-N02-P1 · ¿Sobran o faltan?

```meta
lugar: La rodilla del Gólem
personajes: Nova, Gheco
carta: ja | cmp a, b + ja = si a es mayor que b, saltá · jb: menor · jae y jbe: con el igual
recompensa: xp 10, oro 10
```

#### Escena
Para mover la rodilla, el Gólem necesita **más de 3** pociones de aceite. Nova tiene 5 en el cajón. ¿Sobran o faltan?

#### Gheco sugiere
`cmp pociones, 3` y después `ja sobran`: si hay más de 3, salta. Si no, sigue de largo hasta el mensaje de «faltan», que ya salta al final con `jmp`.

#### Desafío
Completá el salto para que, con 5 pociones, el ojo diga `Sobran pociones`.

#### Pasos
1. Buscá `___ sobran`.
2. Cambiá `___` por `ja` («salta si es mayor»).
3. Tocá **Ejecutar**. Tiene que salir `Sobran pociones`.

#### Código inicial
```asm
.model small
.stack 100h
.data
pociones db 5
t_sobran db 'Sobran pociones$'
t_faltan db 'Faltan pociones$'
.code
main proc
    mov ax, @data
    mov ds, ax

    cmp pociones, 3
    ___ sobran
    lea dx, t_faltan
    jmp mostrar
sobran:
    lea dx, t_sobran
mostrar:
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
Sobran pociones
```

#### Solución
```asm
.model small
.stack 100h
.data
pociones db 5
t_sobran db 'Sobran pociones$'
t_faltan db 'Faltan pociones$'
.code
main proc
    mov ax, @data
    mov ds, ax

    cmp pociones, 3
    ja  sobran
    lea dx, t_faltan
    jmp mostrar
sobran:
    lea dx, t_sobran
mostrar:
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Nova vierte el aceite en la rodilla y el engranaje gira un diente. —**Above** es «arriba de» —anota—: `ja`, mayor. **Below**, «abajo de»: `jb`, menor.

#### Imagen
- Un engranaje enorme de bronce en la rodilla de un gólem, con gotas de aceite dorado cayendo sobre sus dientes.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) vierte aceite de un frasquito.
- A su lado, en una repisa, otros frasquitos de luz en fila.
- Gheco (gecko de luz cian con antiparras, chiquito) sobre la repisa, contando los frasquitos con la cola.

### Micro-misión R02-N02-P2 · El ogro que se cae por el borde

```meta
lugar: La rodilla del Gólem
personajes: Nova, Gheco
criatura: ogre
carta: jmp al final | cada camino del if termina saltando al final común · si no, se ejecutan los dos
recompensa: xp 15, oro 15
```

#### Escena
Ahora quedan **2** pociones, y el ojo dice «Faltan pociones**Sobran pociones**», todo junto. La rodilla intenta doblarse para los dos lados a la vez. Un ogro se ríe.

#### Gheco sugiere
Seguí el programa **paso a paso**: después de mostrar «Faltan», el Gólem sigue de largo y entra en el camino de «Sobran». Al final del primer camino falta un salto **por encima** del segundo.

#### Desafío
Tocá **Ejecutar** y mirá los dos mensajes. Después agregá lo que falta para que, con 2 pociones, el ojo diga solo `Faltan pociones`.

#### Pasos
1. Tocá **Ejecutar**: sale también el otro mensaje, porque el programa sigue de largo.
2. Antes de la etiqueta `sobran:`, agregá `jmp listo`.
3. Tocá **Ejecutar**. Tiene que salir solo `Faltan pociones`.

#### Código inicial
```asm
.model small
.stack 100h
.data
pociones db 2
t_sobran db 'Sobran pociones$'
t_faltan db 'Faltan pociones$'
.code
main proc
    mov ax, @data
    mov ds, ax

    cmp pociones, 3
    ja  sobran
    lea dx, t_faltan
    mov ah, 09h
    int 21h
sobran:
    lea dx, t_sobran
    mov ah, 09h
    int 21h
listo:

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
Faltan pociones
```

#### Solución
```asm
.model small
.stack 100h
.data
pociones db 2
t_sobran db 'Sobran pociones$'
t_faltan db 'Faltan pociones$'
.code
main proc
    mov ax, @data
    mov ds, ax

    cmp pociones, 3
    ja  sobran
    lea dx, t_faltan
    mov ah, 09h
    int 21h
    jmp listo
sobran:
    lea dx, t_sobran
    mov ah, 09h
    int 21h
listo:

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
La rodilla deja de temblar. El ogro, que esperaba ver al Gólem en el piso, se va arrastrando los pies. —Cada camino, con su salida —dice Nova.

#### Imagen
- La rodilla de bronce de un gólem gigante, con dos engranajes: uno girando y el otro quieto.
- Un ogro grandote y torpe se aleja de espaldas, decepcionado, arrastrando los pies.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) traba con una barra de luz cian el engranaje quieto.
- Gheco (gecko de luz cian con antiparras, chiquito) le saca la lengua al ogro.

### Micro-misión R02-N02-P3 · Solo si es la x

```meta
lugar: La rodilla del Gólem
personajes: Nova, Gheco
carta: Condición contraria | if sin else: saltá POR ENCIMA del bloque cuando NO se cumple · jne sigue
recompensa: xp 15, oro 15
```

#### Escena
Gheco quiere ponerse su sombrero de explorador (BL = 1), pero solo si Nova aprieta la **x**. Con cualquier otra tecla, nada.

#### Gheco sugiere
Para hacer algo **solo** si es la `x`, saltá **por encima** del bloque cuando **no** es la `x`: `jne sigue`. Si es la `x`, el salto no se cumple y el Gólem entra al bloque.

#### Desafío
Completá el salto para que, con la `x`, BL termine en **1**.

#### Pasos
1. Buscá `___ sigue`.
2. Cambiá `___` por `jne` («salta si no es igual»). Si no es la x, saltea el sombrero.
3. Tocá **Ejecutar**. BL tiene que quedar en 1.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov bl, 0
    mov ah, 07h
    int 21h

    cmp al, 'x'
    ___ sigue
    mov bl, 1        ; el sombrero
sigue:

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Entrada
```
x
```

#### Estado esperado
```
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

    mov bl, 0
    mov ah, 07h
    int 21h

    cmp al, 'x'
    jne sigue
    mov bl, 1        ; el sombrero
sigue:

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Gheco se pone el sombrero, que le queda grande y le tapa las antiparras. —Para hacer algo **si** pasa —anota Nova—, salto por encima **cuando no** pasa.

#### Imagen
- Gheco (gecko de luz cian con antiparras, chiquito) con un sombrero de explorador enorme que le tapa media cara, sentado sobre un engranaje de bronce.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) se ríe tapándose la boca.
- Fondo: el interior de la rodilla de un gólem, con engranajes y luz ámbar.

### Micro-misión R02-N02-P4 · Par o impar

```meta
lugar: La rodilla del Gólem
personajes: Nova, Gheco, Kira
carta: Par o impar | div por 2 · AH = el resto · resto 0: par · como n % 2 == 0
recompensa: xp 15, oro 15
```

#### Escena
Kira inventa un juego: dice un número y el Gólem tiene que contestar si es **par** o **impar**. —Si es par, la rodilla se dobla para adelante —propone.

#### Gheco sugiere
Dividí por 2 y mirá el **resto**, que queda en AH: si es 0, el número es par. Compará AH con 0 y saltá a `par` si son iguales.

#### Desafío
Completá la comparación y el salto. Kira va a decir el `7`.

#### Pasos
1. Hay dos `___`.
2. En `cmp ah, ___` va `0`, porque AH tiene el resto de dividir por 2.
3. En `___ par` va `je`: si el resto es 0, es par.
4. Tocá **Ejecutar**. Con el 7 tiene que salir `Es impar.`

#### Código inicial
```asm
.model small
.stack 100h
.data
pide    db 'Un numero: $'
t_par   db 13, 10, 'Es par.$'
t_impar db 13, 10, 'Es impar.$'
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

    mov ah, 0
    mov bl, 2
    div bl
    cmp ah, ___
    ___ par
    lea dx, t_impar
    jmp mostrar
par:
    lea dx, t_par
mostrar:
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Entrada
```
7
```

#### Salida esperada
```
Un numero: 7
Es impar.
```

#### Solución
```asm
.model small
.stack 100h
.data
pide    db 'Un numero: $'
t_par   db 13, 10, 'Es par.$'
t_impar db 13, 10, 'Es impar.$'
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

    mov ah, 0
    mov bl, 2
    div bl
    cmp ah, 0
    je  par
    lea dx, t_impar
    jmp mostrar
par:
    lea dx, t_par
mostrar:
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
—¡Impar! —grita Kira, y la rodilla se dobla para atrás, con un crujido. Nova se ríe: es la primera vez que la pierna del Gólem se mueve.

#### Imagen
- La pierna de bronce de un gólem gigante doblando la rodilla hacia atrás, levantando polvo.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) levanta siete dedos, divertida.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) se ríe, flotando.
- Gheco (gecko de luz cian con antiparras, chiquito) se agarra fuerte a la rodilla.

### Micro-misión R02-N02-P5 · El pulso

```meta
lugar: La rodilla del Gólem
personajes: Nova, Gheco, Kira
carta: else if | un cmp y varios saltos seguidos: ja gana · je empate · si no, pierde
recompensa: xp 20, oro 20
```

#### Escena
Kira desafía a un ogro a una pulseada sobre la rodilla del Gólem. Cada uno dice su fuerza, de 0 a 9. El Gólem tiene que anunciar: «Gana Kira», «Empate» o «Gana el ogro».

#### Gheco sugiere
Después de leer, la fuerza de Kira está en BL y la del ogro en AL. Un solo `cmp bl, al` y dos saltos seguidos: `ja gana` y `je empate`. Si no saltó ninguno, ganó el ogro. Cada caso carga su mensaje en DX y salta a `mostrar`.

#### Desafío
Escribí las órdenes desde cero, donde dice `; tus órdenes`. Kira y el ogro van a decir `5` y `5`.

#### Pasos
1. Borrá `; tus órdenes` y compará con `cmp bl, al`.
2. Después, `ja gana` (BL es mayor) y `je empate` (son iguales).
3. Si no saltó, `lea dx, t_pierd` y `jmp mostrar`.
4. `gana:` → `lea dx, t_gana` y `jmp mostrar`.
5. `empate:` → `lea dx, t_empa`.
6. `mostrar:` → `mov ah, 09h` e `int 21h`.
7. Tocá **Ejecutar**. Con 5 y 5 tiene que salir `Empate.`

#### Código inicial
```asm
.model small
.stack 100h
.data
pide    db 'Kira y el ogro: $'
t_gana  db 13, 10, 'Gana Kira.$'
t_empa  db 13, 10, 'Empate.$'
t_pierd db 13, 10, 'Gana el ogro.$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pide
    mov ah, 09h
    int 21h
    mov ah, 01h
    int 21h
    mov bl, al       ; la fuerza de Kira
    mov ah, 01h
    int 21h          ; la del ogro, en AL

    ; tus órdenes

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Entrada
```
5
5
```

#### Salida esperada
```
Kira y el ogro: 55
Empate.
```

#### Solución
```asm
.model small
.stack 100h
.data
pide    db 'Kira y el ogro: $'
t_gana  db 13, 10, 'Gana Kira.$'
t_empa  db 13, 10, 'Empate.$'
t_pierd db 13, 10, 'Gana el ogro.$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pide
    mov ah, 09h
    int 21h
    mov ah, 01h
    int 21h
    mov bl, al       ; la fuerza de Kira
    mov ah, 01h
    int 21h          ; la del ogro, en AL

    cmp bl, al
    ja  gana
    je  empate
    lea dx, t_pierd
    jmp mostrar
gana:
    lea dx, t_gana
    jmp mostrar
empate:
    lea dx, t_empa
mostrar:
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
«Empate». El ogro y Kira se dan la mano, sorprendidos. —Con un solo `cmp` —dice Nova— el Gólem eligió entre **tres** caminos.

#### Imagen
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) y un ogro grandote haciendo una pulseada sobre un engranaje de bronce que hace de mesa, los dos con la cara roja de esfuerzo.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) hace de árbitro con la mano levantada.
- Gheco (gecko de luz cian con antiparras, chiquito) mira con las patitas en la cara, nervioso.

### Prueba del sello

#### ¿Qué diferencia hay entre `ja` y `jae`?
`ja` salta si es mayor; `jae`, si es mayor o igual.

#### ¿Qué pasa si te olvidás el `jmp` al final del primer camino de un if/else?
El Gólem sigue de largo y ejecuta también el segundo camino.

#### Para hacer algo solo si AL es `'x'`, ¿qué salto va antes del bloque?
`jne`: el salto contrario, para pasar por encima del bloque cuando no es `'x'`.

#### ¿Se pueden poner dos saltos seguidos después de un `cmp`?
Sí: los interruptores no cambian hasta la próxima cuenta.

## R02-N03 · Rangos y menús

```meta
tipo: tema
criatura: ogre
padre: R02-N02
precio: 0
temas: prog.condicionales, prog.menu, err.validacion
```

### Crónica

Al pie del Gólem hay una **taberna** de los enanos de las Forjas, construida entre los dedos del pie hace tanto que nadie se acuerda. La tabernera, al enterarse de que el Gólem habla, le pide un favor: —¿Me atendés las mesas? La gente aprieta cualquier tecla.

Nova acepta. Gheco le advierte: —Lo primero que hay que aprender en una taberna es a decir «eso no está en el menú».

### Objetivos

Validar que una tecla esté **dentro de un rango** (un dígito, una letra) con dos comparaciones, armar un **menú**
con varias opciones y un mensaje para las teclas inválidas, y probar siempre **los bordes** del rango.

### Antes de empezar

- `ja`, `jb`, `jae`, `jbe` y el if/else (Dos caminos).

### Explicación

#### Un rango: dos preguntas
«Es un dígito» quiere decir «no es menor que `'0'` **y** no es mayor que `'9'`». En ensamblador, se descarta lo
que queda afuera por cada lado:
```asm
    cmp al, '0'
    jb  no_digito        ; menor que '0': afuera
    cmp al, '9'
    ja  no_digito        ; mayor que '9': afuera
    ...                  ; si llegó acá, es un dígito
```
Las letras son iguales: de `'A'` a `'Z'` las mayúsculas, de `'a'` a `'z'` las minúsculas (los códigos ASCII de
cada grupo están seguidos).

#### Un menú
Una comparación y un salto por opción, y un caso final para lo que no coincidió con nada:
```asm
    cmp al, '1'
    je  sopa
    cmp al, '2'
    je  pan
    lea dx, t_invalida   ; ninguna de las anteriores
    jmp mostrar
sopa:
    ...
```

#### Los bordes
Los errores casi siempre están en los bordes: el `'0'`, el `'9'`, la primera y la última opción. `jae` en vez de
`ja` deja afuera justo el `'9'`. Probá siempre el primero, el último y uno de afuera.

> **Puente con otras lenguas.** `if '0' <= c <= '9'` de Python, `if (c >= '0' && c <= '9')` de C o
> `isdigit(c)`: por dentro, dos comparaciones. El menú es un `switch`/`match` con su `default`.

### Código de ejemplo

```asm
.model small
.stack 100h
.data
pide      db 'Una tecla: $'
t_digito  db 13, 10, 'Es un digito.$'
t_otra    db 13, 10, 'No es un digito.$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pide
    mov ah, 09h
    int 21h
    mov ah, 01h
    int 21h

    cmp al, '0'
    jb  no_digito
    cmp al, '9'
    ja  no_digito
    lea dx, t_digito
    jmp mostrar
no_digito:
    lea dx, t_otra
mostrar:
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

### Entrada de ejemplo

```
4
```

### Salida esperada

```
Una tecla: 4
Es un digito.
```

### ¿Para qué sirve?

Nunca se confía en lo que tipea una persona: una edad de 300 años, una opción 7 en un menú de 3, una letra donde
iba un número. Validar rangos es lo que separa un programa que se rompe de uno que dice «probá de nuevo».

### Errores habituales

**Ogro: el borde que queda afuera.** Con `jae` donde iba `ja` (o `jbe` donde iba `jb`), el `'9'` o el `'0'` quedan del lado equivocado.

**Ogro: el menú sin caso final.** Si ninguna comparación coincide y no hay un mensaje de «inválida», el Gólem
sigue de largo y entra al primer caso que encuentre abajo.

**Ogro: comparar el número en vez del carácter.** Después de la `01h`, AL tiene el **carácter** `'4'` (34h), no el número 4. Por eso se compara con `'4'`, o primero se hace `sub al, '0'`.

### Micro-misión R02-N03-P1 · ¿Es un dígito?

```meta
lugar: La taberna del pie
personajes: Nova, Gheco
carta: Rango | cmp al, '0' + jb afuera · cmp al, '9' + ja afuera · lo que queda, adentro
recompensa: xp 10, oro 10
```

#### Escena
El primer cliente tiene que decir cuántas sopas quiere, pero aprieta la **k**. Nova tiene que darse cuenta de que eso no es un número.

#### Gheco sugiere
Son dos preguntas. Si es **menor** que `'0'`, está afuera (`jb`), y si es **mayor** que `'9'`, también (`ja`). Las dos saltan al mismo lugar: `no_digito`.

#### Desafío
Completá los dos saltos. El cliente va a apretar la `k`.

#### Pasos
1. Hay dos `___`, cada uno después de un `cmp`.
2. Después de `cmp al, '0'` va `jb` («salta si es menor»), porque está antes del 0.
3. Después de `cmp al, '9'` va `ja` («salta si es mayor»), porque está después del 9.
4. Tocá **Ejecutar**. Con la `k` tiene que salir `Eso no es un numero.`

#### Código inicial
```asm
.model small
.stack 100h
.data
pide      db 'Cuantas sopas? $'
t_digito  db 13, 10, 'Ya salen.$'
t_otra    db 13, 10, 'Eso no es un numero.$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pide
    mov ah, 09h
    int 21h
    mov ah, 01h
    int 21h

    cmp al, '0'
    ___ no_digito
    cmp al, '9'
    ___ no_digito
    lea dx, t_digito
    jmp mostrar
no_digito:
    lea dx, t_otra
mostrar:
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Entrada
```
k
```

#### Salida esperada
```
Cuantas sopas? k
Eso no es un numero.
```

#### Solución
```asm
.model small
.stack 100h
.data
pide      db 'Cuantas sopas? $'
t_digito  db 13, 10, 'Ya salen.$'
t_otra    db 13, 10, 'Eso no es un numero.$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pide
    mov ah, 09h
    int 21h
    mov ah, 01h
    int 21h

    cmp al, '0'
    jb  no_digito
    cmp al, '9'
    ja  no_digito
    lea dx, t_digito
    jmp mostrar
no_digito:
    lea dx, t_otra
mostrar:
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
El cliente se rasca la cabeza y aprieta el **3**. La tabernera asiente: el Gólem ya no se confunde.

#### Imagen
- Una taberna rústica de enanos construida entre los dedos de bronce de un pie gigante, con mesas de madera y faroles.
- Un enano cliente rascándose la cabeza, confundido, delante de una tecla de bronce.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) le explica algo con paciencia, con una bandeja en la mano.
- Gheco (gecko de luz cian con antiparras, chiquito) sobre la bandeja.

### Micro-misión R02-N03-P2 · El nueve que no entraba

```meta
lugar: La taberna del pie
personajes: Nova, Gheco
criatura: ogre
carta: Los bordes | ja = mayor (el 9 queda adentro) · jae = mayor o igual (el 9 queda afuera) · probá el borde
recompensa: xp 15, oro 15
```

#### Escena
Una mesa grande pide **9** sopas, y el Gólem contesta «Eso no es un numero». La tabernera frunce el ceño. Un ogro, en la mesa del fondo, se ríe en la sopa.

#### Gheco sugiere
Mirá la segunda comparación: `jae` salta si es **mayor o igual** a `'9'`, así que el `'9'` queda afuera. Para dejarlo adentro, alcanza con saltar solo si es **mayor**.

#### Desafío
Tocá **Ejecutar** con el `9` y mirá el error del ogro. Después arreglá el salto del borde.

#### Pasos
1. Tocá **Ejecutar**: el 9 queda afuera porque `jae` salta también cuando es igual.
2. Buscá `jae no_digito` (después de `cmp al, '9'`).
3. Cambiá `jae` por `ja`.
4. Tocá **Ejecutar**. Con el 9 tiene que salir `Ya salen.`

#### Código inicial
```asm
.model small
.stack 100h
.data
pide      db 'Cuantas sopas? $'
t_digito  db 13, 10, 'Ya salen.$'
t_otra    db 13, 10, 'Eso no es un numero.$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pide
    mov ah, 09h
    int 21h
    mov ah, 01h
    int 21h

    cmp al, '0'
    jb  no_digito
    cmp al, '9'
    jae no_digito
    lea dx, t_digito
    jmp mostrar
no_digito:
    lea dx, t_otra
mostrar:
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Entrada
```
9
```

#### Salida esperada
```
Cuantas sopas? 9
Ya salen.
```

#### Solución
```asm
.model small
.stack 100h
.data
pide      db 'Cuantas sopas? $'
t_digito  db 13, 10, 'Ya salen.$'
t_otra    db 13, 10, 'Eso no es un numero.$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pide
    mov ah, 09h
    int 21h
    mov ah, 01h
    int 21h

    cmp al, '0'
    jb  no_digito
    cmp al, '9'
    ja  no_digito
    lea dx, t_digito
    jmp mostrar
no_digito:
    lea dx, t_otra
mostrar:
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Nueve sopas humeantes llegan a la mesa grande. El ogro, sin nada de qué reírse, pide una para él.

#### Imagen
- Una mesa larga de madera en una taberna de enanos, con nueve tazones de sopa humeante en fila.
- Un ogro grandote sentado al fondo, con una cuchara, mirando la sopa con ganas.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) apoya el último tazón.
- Gheco (gecko de luz cian con antiparras, chiquito) se asoma por el borde de un tazón.

### Micro-misión R02-N03-P3 · El menú de la taberna

```meta
lugar: La taberna del pie
personajes: Nova, Gheco, Kira
carta: Menú | cmp + je por opción · un caso final para lo inválido · como switch con default
recompensa: xp 15, oro 15
```

#### Escena
La tabernera cuelga el menú: **1** Sopa, **2** Pan, **3** Jugo. Kira se sienta y aprieta el **2**.

#### Gheco sugiere
Ya están los casos de la sopa y del jugo. Falta el del pan: una comparación con `'2'` y un `je pan`, **antes** del caso inválido.

#### Desafío
Agregá la comparación que falta para que, con el `2`, el ojo diga `Pan caliente.`

#### Pasos
1. Buscá el comentario `; falta el pan`.
2. Cambialo por dos órdenes: `cmp al, '2'` y `je pan`.
3. Tocá **Ejecutar**. Con el 2 tiene que salir `Pan caliente.`

#### Código inicial
```asm
.model small
.stack 100h
.data
menu   db '1) Sopa 2) Pan 3) Jugo: $'
t_sopa db 13, 10, 'Sopa de hongos.$'
t_pan  db 13, 10, 'Pan caliente.$'
t_jugo db 13, 10, 'Jugo de manzana.$'
t_mal  db 13, 10, 'Eso no esta en el menu.$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, menu
    mov ah, 09h
    int 21h
    mov ah, 01h
    int 21h

    cmp al, '1'
    je  sopa
    ; falta el pan
    cmp al, '3'
    je  jugo
    lea dx, t_mal
    jmp mostrar
sopa:
    lea dx, t_sopa
    jmp mostrar
pan:
    lea dx, t_pan
    jmp mostrar
jugo:
    lea dx, t_jugo
mostrar:
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Entrada
```
2
```

#### Salida esperada
```
1) Sopa 2) Pan 3) Jugo: 2
Pan caliente.
```

#### Solución
```asm
.model small
.stack 100h
.data
menu   db '1) Sopa 2) Pan 3) Jugo: $'
t_sopa db 13, 10, 'Sopa de hongos.$'
t_pan  db 13, 10, 'Pan caliente.$'
t_jugo db 13, 10, 'Jugo de manzana.$'
t_mal  db 13, 10, 'Eso no esta en el menu.$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, menu
    mov ah, 09h
    int 21h
    mov ah, 01h
    int 21h

    cmp al, '1'
    je  sopa
    cmp al, '2'
    je  pan
    cmp al, '3'
    je  jugo
    lea dx, t_mal
    jmp mostrar
sopa:
    lea dx, t_sopa
    jmp mostrar
pan:
    lea dx, t_pan
    jmp mostrar
jugo:
    lea dx, t_jugo
mostrar:
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Pan caliente para Kira, que lo parte en dos y le da la mitad a Gheco. La tabernera le guiña un ojo al Gólem.

#### Imagen
- Una pizarra de taberna colgada con tres dibujitos de tiza: un tazón, un pan y una jarra, sin letras.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) parte un pan caliente en dos, sentada a una mesa.
- Gheco (gecko de luz cian con antiparras, chiquito) recibe su mitad con las dos patitas.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) con una bandeja, sonriendo.

### Micro-misión R02-N03-P4 · Mayúscula o minúscula

```meta
lugar: La taberna del pie
personajes: Nova, Gheco
carta: Letras | 'A' a 'Z' mayúsculas · 'a' a 'z' minúsculas · cada grupo, seguido en ASCII
recompensa: xp 15, oro 15
```

#### Escena
La tabernera anota los pedidos con una letra por mesa, pero se le mezclan mayúsculas y minúsculas. Le pide al Gólem que le diga qué es cada una.

#### Gheco sugiere
Las mayúsculas van de `'A'` a `'Z'` y las minúsculas de `'a'` a `'z'`. Probá primero si está en el rango de las mayúsculas; si no, en el de las minúsculas; si no, es otra cosa. Ya está hecho el de las mayúsculas: copiá la idea.

#### Desafío
Completá el rango de las minúsculas. La tabernera va a apretar la `g`.

#### Pasos
1. Debajo de `no_mayus:` hay dos `cmp al, ___`.
2. El primero es `'a'` (la primera minúscula).
3. El segundo es `'z'` (la última).
4. Tocá **Ejecutar**. Con la `g` tiene que salir `Minuscula.`

#### Código inicial
```asm
.model small
.stack 100h
.data
pide    db 'Letra: $'
t_mayus db 13, 10, 'Mayuscula.$'
t_minus db 13, 10, 'Minuscula.$'
t_otra  db 13, 10, 'No es una letra.$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pide
    mov ah, 09h
    int 21h
    mov ah, 01h
    int 21h

    cmp al, 'A'
    jb  no_mayus
    cmp al, 'Z'
    ja  no_mayus
    lea dx, t_mayus
    jmp mostrar
no_mayus:
    cmp al, ___
    jb  otra
    cmp al, ___
    ja  otra
    lea dx, t_minus
    jmp mostrar
otra:
    lea dx, t_otra
mostrar:
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Entrada
```
g
```

#### Salida esperada
```
Letra: g
Minuscula.
```

#### Solución
```asm
.model small
.stack 100h
.data
pide    db 'Letra: $'
t_mayus db 13, 10, 'Mayuscula.$'
t_minus db 13, 10, 'Minuscula.$'
t_otra  db 13, 10, 'No es una letra.$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pide
    mov ah, 09h
    int 21h
    mov ah, 01h
    int 21h

    cmp al, 'A'
    jb  no_mayus
    cmp al, 'Z'
    ja  no_mayus
    lea dx, t_mayus
    jmp mostrar
no_mayus:
    cmp al, 'a'
    jb  otra
    cmp al, 'z'
    ja  otra
    lea dx, t_minus
    jmp mostrar
otra:
    lea dx, t_otra
mostrar:
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
—Minúscula —confirma Nova—. Y entre la `Z` y la `a` hay unos signos raros: por eso no alcanza con un solo rango de la `A` a la `z`.

#### Imagen
- Una libreta cerrada de cuero sobre una mesa de taberna, y al lado dos fichas de madera lisas, una grande y una chica, con un dibujito de hoja cada una.
- La tabernera, una enana robusta de delantal, sostiene la ficha grande.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) señala la ficha chica.
- Gheco (gecko de luz cian con antiparras, chiquito) sentado en la libreta.

### Micro-misión R02-N03-P5 · La libreta de la escuela

```meta
lugar: La taberna del pie
personajes: Nova, Gheco
carta: Rangos en fila | primero lo inválido · después cada tramo con jbe · como if / elif / else
recompensa: xp 20, oro 20
```

#### Escena
La hija de la tabernera trae su libreta: quiere saber cómo le fue según la nota, de 0 a 9. De **0 a 3**, desaprobada; de **4 a 6**, aprobada; de **7 a 9**, promocionada. Cualquier otra tecla, nota inválida.

#### Gheco sugiere
Primero descartá lo que no es un dígito (dos comparaciones). Después, los tramos en orden: si es `jbe '3'`, desaprobada; si no, si es `jbe '6'`, aprobada; si no, promocionada. Cada caso carga su mensaje y salta a `mostrar`.

#### Desafío
Escribí las órdenes desde cero, donde dice `; tus órdenes`. La nota va a ser un `7`.

#### Pasos
1. Borrá `; tus órdenes`. Para lo que no es dígito: `cmp al, '0'`, `jb invalida`, `cmp al, '9'` y `ja invalida`.
2. Hasta 3, `cmp al, '3'` y `jbe desaprobada`. Hasta 6, `cmp al, '6'` y `jbe aprobada`.
3. Si no, `lea dx, t_pro` y `jmp mostrar`.
4. `desaprobada:` → `lea dx, t_des` y `jmp mostrar`. `aprobada:` → `lea dx, t_apr` y `jmp mostrar`.
5. `invalida:` → `lea dx, t_inv`.
6. `mostrar:` → `mov ah, 09h` e `int 21h`.
7. Tocá **Ejecutar**. Con el 7 tiene que salir `Promocionada.`

#### Código inicial
```asm
.model small
.stack 100h
.data
pide   db 'Nota: $'
t_des  db 13, 10, 'Desaprobada.$'
t_apr  db 13, 10, 'Aprobada.$'
t_pro  db 13, 10, 'Promocionada.$'
t_inv  db 13, 10, 'Nota invalida.$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pide
    mov ah, 09h
    int 21h
    mov ah, 01h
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
```

#### Salida esperada
```
Nota: 7
Promocionada.
```

#### Solución
```asm
.model small
.stack 100h
.data
pide   db 'Nota: $'
t_des  db 13, 10, 'Desaprobada.$'
t_apr  db 13, 10, 'Aprobada.$'
t_pro  db 13, 10, 'Promocionada.$'
t_inv  db 13, 10, 'Nota invalida.$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pide
    mov ah, 09h
    int 21h
    mov ah, 01h
    int 21h

    cmp al, '0'
    jb  invalida
    cmp al, '9'
    ja  invalida
    cmp al, '3'
    jbe desaprobada
    cmp al, '6'
    jbe aprobada
    lea dx, t_pro
    jmp mostrar
desaprobada:
    lea dx, t_des
    jmp mostrar
aprobada:
    lea dx, t_apr
    jmp mostrar
invalida:
    lea dx, t_inv
mostrar:
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
«Promocionada». La nena sale saltando entre las mesas. La tabernera, emocionada, le regala al Gólem un barril de aceite para las rodillas.

#### Imagen
- Una nena enana con trenzas, de vestido largo y delantal, salta de alegría entre las mesas de una taberna, levantando una libreta cerrada.
- Su madre, la tabernera, rueda un barril de aceite hacia un pie de bronce gigante.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) aplaude.
- Gheco (gecko de luz cian con antiparras, chiquito) da una voltereta sobre una mesa.

### Prueba del sello

#### ¿Cómo se pregunta si AL es un dígito?
Con dos comparaciones: `cmp al, '0'` con `jb` hacia afuera, y `cmp al, '9'` con `ja` hacia afuera.

#### ¿Qué pasa en un menú si falta el caso de «inválida»?
Si ninguna opción coincide, el Gólem sigue de largo y entra en el primer caso que haya abajo.

#### ¿Qué valores conviene probar en un rango?
El primero, el último y uno de afuera de cada lado (los bordes).

#### Después de la `01h`, ¿con qué se compara la tecla `4`: con `4` o con `'4'`?
Con `'4'`, porque AL tiene el carácter, no el número.

## R02-N04 · Con signo y sin signo

```meta
tipo: tema
criatura: ogre
padre: R02-N03
precio: 0
temas: maq.banderas, maq.numeracion, maq.saltos
```

### Crónica

Afuera, en las Forjas, empieza a nevar: algo rarísimo. Kira mira el termómetro de bronce que el Gólem tiene en el tobillo: marca **−1**. Pero el Gólem anuncia, muy seguro: «Hace calor».

—¿Cómo puede equivocarse? —se enoja Nova—. ¡Él no adivina!

—No se equivocó —dice Gheco—. Hizo exactamente lo que le pediste. El problema es **cómo** le pediste que mire el número.

### Objetivos

Entender que un mismo byte se puede leer **sin signo** (0 a 255) o **con signo** (−128 a 127), elegir el salto
según el caso (`ja`/`jb` para cantidades y letras, `jg`/`jl` para números que pueden ser negativos) y conocer la
bandera **OF** (desborde con signo).

### Antes de empezar

- Los números negativos y `neg` (Las cuentas del Gólem).
- `ja`, `jb` y el if/else (Dos caminos).

### Explicación

#### Un byte, dos lecturas
`FFh` es **255** si lo leés sin signo, y **−1** si lo leés con signo. El Gólem no sabe cuál de las dos querías:
**vos** se lo decís con el salto que elegís.

| Sin signo (cantidades, letras) | Con signo (temperaturas, saldos) | Salta si `a` es… |
|---|---|---|
| `ja` (*above*) | `jg` (*greater*) | mayor |
| `jae` | `jge` | mayor o igual |
| `jb` (*below*) | `jl` (*less*) | menor |
| `jbe` | `jle` | menor o igual |

`je` y `jne` sirven para los dos: igual es igual.

```asm
mov al, 0FFh
cmp al, 1
ja  mayor      ; salta: 255 es mayor que 1
jg  mayor      ; NO salta: −1 es menor que 1
```

#### OF: el desborde con signo
Así como **CF** avisa que una cuenta sin signo se pasó, **OF** (*overflow*) avisa que una cuenta **con signo** no
entra: `127 + 1` en un byte da `−128` y prende OF. Los saltos con signo miran OF y SF; los sin signo, CF.

#### Saltos que miran una sola bandera
Además de los de la tabla, hay saltos que miran **un interruptor** solo:

| Salto | Salta si… | Para… |
|---|---|---|
| `js` / `jns` | SF = 1 / SF = 0 | el resultado dio negativo / no negativo |
| `jo` / `jno` | OF = 1 / OF = 0 | la cuenta con signo desbordó / no desbordó |
| `jc` / `jnc` | CF = 1 / CF = 0 | la cuenta sin signo se pasó (ya los conocés) |

`add al, bl` + `jo error` es la forma de avisar «el número no entra» cuando trabajás con signo, como `jc` sin
signo.

> **Puente con otras lenguas.** Es la diferencia entre `unsigned char` y `signed char` en C, o entre `int` y
> `unsigned int`. En C, comparar un número con signo con uno sin signo da resultados raros justamente por esto.

### Código de ejemplo

```asm
.model small
.stack 100h
.data
t_sin db 'Sin signo: FFh es MAYOR que 1$'
t_con db 13, 10, 'Con signo: FFh es MENOR que 1$'
t_x   db 13, 10, '?$'
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, 0FFh
    cmp al, 1
    ja  sin_mayor
    lea dx, t_x
    jmp muestra1
sin_mayor:
    lea dx, t_sin
muestra1:
    mov ah, 09h
    int 21h

    mov al, 0FFh
    cmp al, 1
    jl  con_menor
    lea dx, t_x
    jmp muestra2
con_menor:
    lea dx, t_con
muestra2:
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

### Salida esperada

```
Sin signo: FFh es MAYOR que 1
Con signo: FFh es MENOR que 1
```

### ¿Para qué sirve?

Saldos, temperaturas, coordenadas, velocidades: todo lo que puede ser negativo necesita los saltos con signo. Los
errores de signo son de los más difíciles de encontrar en C y C++, y entender el byte «con dos lecturas» los
vuelve obvios.

### Errores habituales

**Ogro: `ja` donde iba `jg`.** Si comparás números negativos con saltos sin signo, −1 (`FFh`) «es mayor» que 1.

**Ogro: `jg` para letras o cantidades grandes.** Es al revés: un 200 leído con signo es −56, y `jg` dice que es menor que 1.

**Ogro: el desborde que no se mira.** `127 + 1` en un byte da −128 (y OF = 1). Si el número puede crecer, usá 16 bits.

### Micro-misión R02-N04-P1 · El termómetro mentiroso

```meta
lugar: El tobillo del Gólem
personajes: Nova, Gheco, Kira
criatura: ogre
carta: jg | mayor CON signo · para números que pueden ser negativos · ja es sin signo
recompensa: xp 15, oro 15
```

#### Escena
El termómetro marca **−1** y el Gólem dice «Hace calor». Un ogro, abrigado hasta las orejas, se ríe a carcajadas mientras tiembla de frío.

#### Gheco sugiere
`ja` lee el `−1` como **255**, y 255 es mayor que 0. Para una temperatura, que puede ser negativa, el salto tiene que ser **con signo**: `jg`.

#### Desafío
Tocá **Ejecutar** y mirá lo que dice. Después cambiá el salto para que, con −1, el ojo diga `Hace frio`.

#### Pasos
1. `ja` compara sin signo, y para él −1 es un número enorme.
2. Cambiá `ja  calor` por `jg  calor` (el que entiende negativos).
3. Tocá **Ejecutar**. Tiene que salir `Hace frio`.

#### Código inicial
```asm
.model small
.stack 100h
.data
temp    db -1
t_calor db 'Hace calor$'
t_frio  db 'Hace frio$'
.code
main proc
    mov ax, @data
    mov ds, ax

    cmp temp, 0
    ja  calor
    lea dx, t_frio
    jmp mostrar
calor:
    lea dx, t_calor
mostrar:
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
Hace frio
```

#### Solución
```asm
.model small
.stack 100h
.data
temp    db -1
t_calor db 'Hace calor$'
t_frio  db 'Hace frio$'
.code
main proc
    mov ax, @data
    mov ds, ax

    cmp temp, 0
    jg  calor
    lea dx, t_frio
    jmp mostrar
calor:
    lea dx, t_calor
mostrar:
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
«Hace frio». Kira se pone la bufanda, satisfecha. El ogro deja de reírse y estornuda.

#### Imagen
- Un termómetro de bronce con una columna de líquido cian bajita, en el tobillo de un gólem gigante, con copos de nieve cayendo.
- Un ogro grandote y torpe abrigado hasta las orejas, estornudando.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) se acomoda una bufanda.
- Gheco (gecko de luz cian con antiparras, chiquito) con un gorrito de lana.

### Micro-misión R02-N04-P2 · El desborde

```meta
lugar: El tobillo del Gólem
personajes: Nova, Gheco
carta: OF | desborde con signo · 127 + 1 en un byte da -128 · CF es el desborde sin signo
recompensa: xp 15, oro 15
```

#### Escena
El termómetro sube y sube con el sol: ya marca **127**, lo máximo que entra con signo en un cajón chico. Nova le suma un grado más y el termómetro marca… −128.

#### Gheco sugiere
`127 + 1` no entra en un byte con signo: da la vuelta a −128 y el Gólem prende **OF**, el interruptor del desborde. También se prende **SF**, porque el resultado quedó «negativo».

#### Desafío
Completá la suma para que AL pase de 127 al desborde, y mirá en **Interruptores** cómo se prenden OF y SF.

#### Pasos
1. Hay un `___` en `add al, ___`.
2. Sumale `1`, así 127 + 1 se pasa del máximo con signo.
3. Tocá **Ejecutar**. AL tiene que quedar en −128, con OF y SF en 1.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, 127
    add al, ___

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
AL = -128
OF = 1
SF = 1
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

    mov al, 127
    add al, 1

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
El termómetro se rompe con un *ping* y la columna cian cae de golpe hasta abajo. —Se pasó por arriba y apareció por abajo —dice Nova—. Como una vuelta al mundo.

#### Imagen
- Un termómetro de bronce rajado, con la columna de líquido cian cayendo de arriba abajo en espiral.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) se cubre la cara con un brazo, sorprendida.
- Gheco (gecko de luz cian con antiparras, chiquito) atrapa una gota cian con un frasquito.

### Micro-misión R02-N04-P3 · La deuda de Gheco

```meta
lugar: El tobillo del Gólem
personajes: Nova, Gheco
carta: jl | menor CON signo · jl = less · jb = below, sin signo
recompensa: xp 15, oro 15
```

#### Escena
Gheco le debe **5** monedas a la tabernera: su saldo es **−5**. Nova quiere que el Gólem avise «Gheco debe monedas» cuando el saldo sea **menor que 0**.

#### Gheco sugiere
El saldo puede ser negativo, así que el salto va **con signo**: *menor* con signo es `jl` (*less*).

#### Desafío
Completá el salto para que, con −5, el ojo diga `Gheco debe monedas.`

#### Pasos
1. Hay un `___` antes de `debe`.
2. Para «menor que» con signo va `jl`.
3. Tocá **Ejecutar**. Tiene que salir `Gheco debe monedas.`

#### Código inicial
```asm
.model small
.stack 100h
.data
saldo   dw -5
t_debe  db 'Gheco debe monedas.$'
t_libre db 'Gheco no debe nada.$'
.code
main proc
    mov ax, @data
    mov ds, ax

    cmp saldo, 0
    ___ debe
    lea dx, t_libre
    jmp mostrar
debe:
    lea dx, t_debe
mostrar:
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
Gheco debe monedas.
```

#### Solución
```asm
.model small
.stack 100h
.data
saldo   dw -5
t_debe  db 'Gheco debe monedas.$'
t_libre db 'Gheco no debe nada.$'
.code
main proc
    mov ax, @data
    mov ds, ax

    cmp saldo, 0
    jl  debe
    lea dx, t_libre
    jmp mostrar
debe:
    lea dx, t_debe
mostrar:
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Gheco agacha la cabeza. Nova le presta cinco monedas, y él promete devolverlas. (Spoiler: tarda bastante.)

#### Imagen
- Gheco (gecko de luz cian con antiparras, chiquito) con cara de culpa, recibiendo cinco monedas doradas en sus patitas.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) se las da con una sonrisa paciente.
- Al fondo, la tabernera enana de brazos cruzados.

### Micro-misión R02-N04-P4 · El más grande

```meta
lugar: El tobillo del Gólem
personajes: Nova, Gheco
carta: Máximo con signo | cmp a, b + jg · el mayor queda en BL · con ja, -3 parece 253
recompensa: xp 20, oro 20
```

#### Escena
Dos termómetros marcan **−3** y **2**. El Gólem tiene que guardar en BL **la temperatura más alta**, para decidir si encender la caldera.

#### Gheco sugiere
Poné la primera en AL y compará con la segunda. Si AL es **mayor con signo** (`jg`), el máximo es AL; si no, es la otra. Al final, el máximo tiene que quedar en BL.

#### Desafío
Escribí las órdenes desde cero, donde dice `; tus órdenes`, para que BL quede con la temperatura más alta.

#### Pasos
1. Borrá `; tus órdenes` y escribí `mov al, temp1` y `cmp al, temp2`.
2. Si la primera es mayor (con signo), `jg  primera`.
3. Si no, `mov bl, temp2` y `jmp listo`.
4. `primera:` → `mov bl, al`. Después, la etiqueta `listo:`.
5. Tocá **Ejecutar**. BL tiene que quedar en 2.

#### Código inicial
```asm
.model small
.stack 100h
.data
temp1 db -3
temp2 db 2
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

#### Estado esperado
```
BL = 2
```

#### Solución
```asm
.model small
.stack 100h
.data
temp1 db -3
temp2 db 2
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, temp1
    cmp al, temp2
    jg  primera
    mov bl, temp2
    jmp listo
primera:
    mov bl, al
listo:

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
BL = 2. La caldera del tobillo no hace falta: con 2 grados alcanza. Nova anota en sus cajones la regla de oro: **letras y cantidades, `ja` y `jb`; lo que puede ser negativo, `jg` y `jl`**.

#### Imagen
- Dos termómetros de bronce lado a lado: uno con la columna cian bajita bajo una línea, el otro un poco más alto.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) señala el más alto.
- Gheco (gecko de luz cian con antiparras, chiquito) abrazado al más alto, para calentarse.

### Micro-misión R02-N04-P5 · Justo en cero

```meta
lugar: El tobillo del Gólem
personajes: Nova, Gheco, Kira
carta: jle y jge | menor o igual / mayor o igual CON signo · incluyen el caso igual · jl y jg no
recompensa: xp 15, oro 15
```

#### Escena
Kira quiere saber si el agua del tobillo se congela. El termómetro marca **0** justo, y el Gólem dice «No se congela». Kira, con la bufanda puesta, no le cree.

#### Gheco sugiere
`jl` salta si es **menor**: con 0 contra 0 no salta, porque 0 no es menor que 0. El agua se congela a 0 grados **o menos**, y para eso está **`jle`** (*jump if less or equal*): menor **o igual**, con signo.

Su espejo es **`jge`**: mayor **o igual**, con signo. Sin signo, los mismos son `jbe` y `jae`.

#### Desafío
Tocá **Ejecutar** y mirá qué dice. Después cambiá el salto para que, con 0 grados, el ojo diga `Se congela`.

#### Pasos
1. `jl` salta solo si es menor, y con 0 justo no salta.
2. Cambiá `jl  hielo` por `jle hielo` (menor o igual).
3. Tocá **Ejecutar**. Tiene que salir `Se congela`.

#### Código inicial
```asm
.model small
.stack 100h
.data
temp     db 0
t_hielo  db 'Se congela$'
t_agua   db 'No se congela$'
.code
main proc
    mov ax, @data
    mov ds, ax

    cmp temp, 0
    jl  hielo
    lea dx, t_agua
    jmp mostrar
hielo:
    lea dx, t_hielo
mostrar:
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
Se congela
```

#### Solución
```asm
.model small
.stack 100h
.data
temp     db 0
t_hielo  db 'Se congela$'
t_agua   db 'No se congela$'
.code
main proc
    mov ax, @data
    mov ds, ax

    cmp temp, 0
    jle hielo
    lea dx, t_agua
    jmp mostrar
hielo:
    lea dx, t_hielo
mostrar:
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
«Se congela». Kira asiente y patina un poco sobre el charco duro del tobillo. Nova suma una línea a su regla de oro: **si el igual cuenta, va la `e`: `jle`, `jge`, `jbe`, `jae`**.

#### Imagen
- Un charco congelado sobre una placa de bronce del tobillo de un gólem gigante, con un termómetro de bronce al lado cuya columna cian llega justo a una línea marcada, sin números.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian, bufanda) patina un poco sobre el hielo, sonriendo.
- Gheco (gecko de luz cian con antiparras, chiquito) se desliza sobre el hielo con las patitas abiertas.

### Prueba del sello

#### ¿Qué vale `FFh` sin signo? ¿Y con signo?
255 sin signo; −1 con signo.

#### ¿Qué salto usás para «mayor» en una temperatura? ¿Y en una cantidad de pociones?
`jg` para la temperatura (puede ser negativa); `ja` para las pociones.

#### ¿Qué avisa OF?
Que una cuenta con signo no entró (por ejemplo, 127 + 1 en un byte).

#### ¿Sirven `je` y `jne` con signo y sin signo?
Sí: igual es igual en las dos lecturas.

## R02-N05 · Repetir: `loop`

```meta
tipo: tema
criatura: ogre
padre: R02-N04
precio: 0
temas: prog.bucles, maq.saltos
```

### Crónica

Para que la pierna se mueva, alguien tiene que darle **cuerda** al resorte del muslo: girar la manivela una vez, y otra, y otra. Nova la gira cinco veces escribiendo cinco órdenes iguales y se cansa.

—¿Y si fueran cien? —protesta.

{mentor} hace sonar un engranaje, divertido. —Decime **cuántas veces**, decime **qué**, y yo lo repito. Para eso tengo la palanca **CX**: la palanca de contar.

### Objetivos

Repetir un bloque una cantidad fija de veces con `loop` y CX, acumular un resultado dentro de un bucle, evitar el
`loop` con CX en 0 (`jcxz`) y anidar dos bucles sin que se pisen el contador.

### Antes de empezar

- Etiquetas y saltos (Las compuertas).
- `add`, `inc`, `dec` y el truco de las dos cifras (Las cuentas del Gólem).

### Explicación

#### `loop`: repetir CX veces
```asm
    mov cx, 5            ; cuántas vueltas
vuelta:
    ...                  ; el cuerpo
    loop vuelta          ; CX = CX - 1; si CX no llegó a 0, vuelve a "vuelta"
```
`loop` resta 1 a CX y, si no llegó a 0, salta a la etiqueta. Dentro del cuerpo, CX va valiendo 5, 4, 3, 2, 1:
se puede usar para mostrar una cuenta regresiva.

#### Acumular
Un **acumulador** es una palanca que empieza en 0 y en cada vuelta suma algo:
```asm
    mov bl, 0
    mov cx, 5
suma:
    add bl, cl           ; 5 + 4 + 3 + 2 + 1
    loop suma            ; BL = 15
```

#### `loop` con CX en 0: 65.536 vueltas
`loop` **primero resta** y después mira: si CX valía 0, pasa a 65535 y da la vuelta completa. Si la cantidad puede
ser 0, poné antes `jcxz` (*jump if CX is zero*), que salta por encima del bucle:
```asm
    jcxz sin_vueltas
vuelta:
    ...
    loop vuelta
sin_vueltas:
```

#### Bucles anidados
Si los dos bucles usan `loop`, comparten CX: el de adentro lo deja en 0 y rompe al de afuera. Que el de afuera
cuente con **otra palanca** (BL, por ejemplo) con `dec` y `jnz`:
```asm
    mov bl, 3            ; 3 filas
filas:
    mov cx, 6            ; 6 ladrillos por fila
ladrillos:
    ...
    loop ladrillos
    dec bl
    jnz filas            ; jnz: salta si el dec no dio 0
```

#### Dos primos de `loop`
`loope` (*loop while equal*) resta 1 a CX y vuelve **solo si** CX no llegó a 0 **y** ZF = 1 (el último `cmp` dio
igual). `loopne` es al revés: vuelve mientras CX no sea 0 y el último `cmp` haya dado **distinto**. Sirven para
«recorrer hasta encontrar»: `cmp al, [si]` + `loopne` sigue buscando mientras no lo encuentre y no se acaben las
vueltas. En este curso alcanza con `loop` y un salto, pero si los ves en un programa ya sabés qué hacen.

> **Puente con otras lenguas.** `loop` es el `for i in range(5)` de Python o el `for (int i = 5; i > 0; i--)` de
> C, contado hacia atrás. Y el «acumulador» es el `total += x` de siempre.

### Código de ejemplo

```asm
.model small
.stack 100h
.data
t_cuenta db 'Cuenta regresiva: $'
t_muro   db 13, 10, 'Muralla:', 13, 10, '$'
salto    db 13, 10, '$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, t_cuenta
    mov ah, 09h
    int 21h
    mov cx, 5
cuenta:
    mov dl, cl
    add dl, '0'
    mov ah, 02h
    int 21h
    mov dl, ' '
    int 21h
    loop cuenta

    lea dx, t_muro
    mov ah, 09h
    int 21h
    mov bl, 2
filas:
    mov cx, 4
ladrillos:
    mov dl, '#'
    mov ah, 02h
    int 21h
    loop ladrillos
    lea dx, salto
    mov ah, 09h
    int 21h
    dec bl
    jnz filas

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

### Salida esperada

```
Cuenta regresiva: 5 4 3 2 1
Muralla:
####
####
```

### ¿Para qué sirve?

Recorrer una lista, dibujar una fila, repetir un intento, sumar todos los precios de un carrito: todo bucle de
todo lenguaje termina siendo un contador, una comparación y un salto hacia atrás.

### Errores habituales

**Ogro: `loop` con CX en 0.** Da 65.536 vueltas. Si la cantidad puede ser 0, poné `jcxz` antes del bucle.

**Ogro: el CX compartido.** Con dos `loop` anidados y el mismo CX, el de afuera da una sola vuelta (o infinitas). Usá otra palanca para el de afuera.

**Ogro: pisar CX adentro del cuerpo.** Un `mov cx, …` dentro del bucle (para otra cosa) arruina la cuenta.

**Ogro: el `mov cx` adentro de la etiqueta.** Si `mov cx, 5` queda **después** de `vuelta:`, cada vuelta vuelve a
poner 5 y el bucle no termina nunca: «El Gólem se quedó dando vueltas».

### Micro-misión R02-N05-P1 · Cuenta regresiva

```meta
lugar: El muslo del Gólem
personajes: Nova, Gheco
carta: loop | mov cx, n · cuerpo · loop etiqueta = CX - 1 y, si no es 0, volvé · como for
recompensa: xp 10, oro 10
```

#### Escena
Antes de girar la manivela, Nova quiere contar para atrás, como en las carreras: 5, 4, 3, 2, 1.

#### Gheco sugiere
Poné en CX cuántas vueltas querés. Adentro, CX va valiendo 5, 4, 3, 2 y 1, y lo mostrás con `+ '0'`. Al final del cuerpo va `loop` con el nombre de la etiqueta.

#### Desafío
Completá la cantidad de vueltas y el `loop` para que el ojo muestre la cuenta regresiva.

#### Pasos
1. Hay dos `___`.
2. En `mov cx, ___` van las vueltas: `5`.
3. En `loop ___` va la etiqueta del bucle, `cuenta`.
4. Tocá **Ejecutar**. Tiene que salir `5 4 3 2 1`.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov cx, ___
cuenta:
    mov dl, cl
    add dl, '0'
    mov ah, 02h
    int 21h
    mov dl, ' '
    int 21h
    loop ___

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
5 4 3 2 1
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

    mov cx, 5
cuenta:
    mov dl, cl
    add dl, '0'
    mov ah, 02h
    int 21h
    mov dl, ' '
    int 21h
    loop cuenta

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
¡Uno! Nova gira la manivela de un tirón. Ejecutá **paso a paso** y mirá cómo CX baja en la pestaña **Palancas**, vuelta por vuelta.

#### Imagen
- Una manivela de bronce enorme en el muslo de un gólem, con un resorte en espiral a la vista.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) agarra la manivela con las dos manos, lista para girar.
- Gheco (gecko de luz cian con antiparras, chiquito) levanta una banderita lisa, como largador de carrera.

### Micro-misión R02-N05-P2 · Cinco vueltas de cuerda

```meta
lugar: El muslo del Gólem
personajes: Nova, Gheco
carta: Acumulador | empieza en 0 · en cada vuelta suma algo · como total += x
recompensa: xp 15, oro 15
```

#### Escena
Cada vuelta de manivela le da al resorte tanta fuerza como el número de la vuelta: la quinta da 5, la cuarta 4… Nova quiere saber cuánta fuerza juntó en total.

#### Gheco sugiere
BL es el **acumulador**, y empieza en 0. En cada vuelta, sumale CL (que va 5, 4, 3, 2, 1).

#### Desafío
Completá la suma de adentro del bucle para que BL termine con la fuerza total.

#### Pasos
1. Hay un `___` en `add bl, ___`.
2. Sumá el contador de vueltas, `cl`.
3. Tocá **Ejecutar**. BL tiene que quedar en 15.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov bl, 0
    mov cx, 5
cuerda:
    add bl, ___
    loop cuerda

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
BL = 15
CX = 0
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

    mov bl, 0
    mov cx, 5
cuerda:
    add bl, cl
    loop cuerda

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Quince de fuerza. El resorte del muslo queda tenso, vibrando. —Un `total += x` —dice Nova—, pero con mis propias palancas.

#### Imagen
- Un resorte de bronce enorme, tenso y brillante, dentro del muslo de un gólem.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) se seca la frente, cansada pero contenta, apoyada en la manivela.
- Gheco (gecko de luz cian con antiparras, chiquito) mide el resorte con una cinta métrica lisa.

### Micro-misión R02-N05-P3 · Cero vueltas

```meta
lugar: El muslo del Gólem
personajes: Nova, Gheco
criatura: ogre
carta: jcxz | salta si CX = 0 · ponelo antes de un loop si la cantidad puede ser 0
recompensa: xp 15, oro 15
```

#### Escena
Kira dejó anotado en un cajón cuántas estrellas hay que dibujar en el muslo: **0**. Nova arma el bucle… y el Gólem empieza a dibujar estrellas sin parar. Un ogro aplaude.

#### Gheco sugiere
`loop` primero resta: con CX en 0, pasa a 65535 y da la vuelta entera. Antes del bucle, `jcxz sin_estrellas` salta por encima si CX vale 0.

#### Desafío
Tocá **Ejecutar** y mirá lo que pasa. Después agregá el `jcxz` para que, con 0 estrellas, no se dibuje ninguna.

#### Pasos
1. Con CX en 0, `loop` da 65536 vueltas.
2. Antes de `estrella:`, agregá `jcxz sin_estrellas`.
3. Tocá **Ejecutar**. Tiene que salir `Estrellas:` sin ninguna.

#### Código inicial
```asm
.model small
.stack 100h
.data
cuantas db 0
titulo  db 'Estrellas: $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, titulo
    mov ah, 09h
    int 21h

    mov cl, cuantas
    mov ch, 0
estrella:
    mov dl, '*'
    mov ah, 02h
    int 21h
    loop estrella
sin_estrellas:

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
Estrellas:
```

#### Solución
```asm
.model small
.stack 100h
.data
cuantas db 0
titulo  db 'Estrellas: $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, titulo
    mov ah, 09h
    int 21h

    mov cl, cuantas
    mov ch, 0
    jcxz sin_estrellas
estrella:
    mov dl, '*'
    mov ah, 02h
    int 21h
    loop estrella
sin_estrellas:

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Ninguna estrella, como pedía Kira. El ogro se queda con las manos en el aire, a mitad del aplauso.

#### Imagen
- El muslo de bronce de un gólem gigante cubierto de estrellitas cian dibujadas, demasiadas, una al lado de otra.
- Un ogro grandote y torpe aplaudiendo, encantado.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) borra las estrellas con un trapo de luz.
- Gheco (gecko de luz cian con antiparras, chiquito) se tapa los ojos.

### Micro-misión R02-N05-P4 · La muralla

```meta
lugar: El muslo del Gólem
personajes: Nova, Gheco
carta: Bucles anidados | el de adentro con loop (CX) · el de afuera con otra palanca: dec bl + jnz
recompensa: xp 15, oro 15
```

#### Escena
Para proteger el resorte, Nova quiere levantar una muralla de **3** filas de **6** ladrillos cada una.

#### Gheco sugiere
El bucle de adentro dibuja una fila con `loop` (CX = 6). El de afuera cuenta las filas con **BL**: después de cada fila van el salto de renglón, `dec bl` y `jnz filas`, que salta si BL no llegó a 0. Ojo, el `mov cx, 6` va **adentro** del bucle de afuera, para que cada fila empiece de nuevo.

#### Desafío
Completá las tres órdenes que faltan para que se dibujen las 3 filas.

#### Pasos
1. Hay tres `___`.
2. En `mov bl, ___` van las filas: `3`.
3. En `mov cx, ___`, los ladrillos por fila: `6`.
4. Antes de `filas` (después del `dec bl`) va `jnz`.
5. Tocá **Ejecutar**. Tienen que salir tres filas de `######`.

#### Código inicial
```asm
.model small
.stack 100h
.data
salto db 13, 10, '$'
.code
main proc
    mov ax, @data
    mov ds, ax

    mov bl, ___
filas:
    mov cx, ___
ladrillos:
    mov dl, '#'
    mov ah, 02h
    int 21h
    loop ladrillos
    lea dx, salto
    mov ah, 09h
    int 21h
    dec bl
    ___ filas

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
######
######
######
```

#### Solución
```asm
.model small
.stack 100h
.data
salto db 13, 10, '$'
.code
main proc
    mov ax, @data
    mov ds, ax

    mov bl, 3
filas:
    mov cx, 6
ladrillos:
    mov dl, '#'
    mov ah, 02h
    int 21h
    loop ladrillos
    lea dx, salto
    mov ah, 09h
    int 21h
    dec bl
    jnz filas

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Tres filas parejas. —Un bucle adentro de otro —dice Nova—, cada uno con su propia palanca de contar.

#### Imagen
- Una muralla chica de ladrillos de bronce, tres filas de seis, delante de un resorte enorme.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) coloca el último ladrillo.
- Gheco (gecko de luz cian con antiparras, chiquito) camina por arriba de la muralla, como un equilibrista.

### Micro-misión R02-N05-P5 · La feria de los números

```meta
lugar: El muslo del Gólem
personajes: Nova, Gheco, Kira
carta: loop + acumulador | sumar 1 + 2 + … + 9 · mostrar el resultado en dos cifras
recompensa: xp 20, oro 20
```

#### Escena
En la feria de las Forjas hay un juego: el que diga cuánto da **1 + 2 + 3 + … + 9** se lleva un premio. Kira desafía al Gólem.

#### Gheco sugiere
Un `loop` con CX = 9 y un acumulador en BL que suma CL en cada vuelta. Después, el truco de las dos cifras: AL = BL, AH en 0, dividí por 10, guardá AX en CX y mostrá las dos.

#### Desafío
Escribí las órdenes desde cero, donde dice `; tus órdenes`, para que el ojo diga `Suma: 45`.

#### Pasos
1. Borrá `; tus órdenes`. Sumá de 9 a 1: `mov bl, 0`, `mov cx, 9`, la etiqueta `sumar:`, `add bl, cl` y `loop sumar`.
2. Separá decenas y unidades: `mov al, bl`, `mov ah, 0`, `mov bl, 10` y `div bl`.
3. Guardá el resultado: `mov cx, ax` (CL queda con las decenas y CH con las unidades).
4. Mostrá las decenas: `mov dl, cl`, `add dl, '0'`, `mov ah, 02h` e `int 21h`.
5. Mostrá las unidades: `mov dl, ch`, `add dl, '0'` e `int 21h`.
6. Tocá **Ejecutar**. Tiene que salir `Suma: 45`.

#### Código inicial
```asm
.model small
.stack 100h
.data
texto db 'Suma: $'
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
Suma: 45
```

#### Solución
```asm
.model small
.stack 100h
.data
texto db 'Suma: $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, texto
    mov ah, 09h
    int 21h

    mov bl, 0
    mov cx, 9
sumar:
    add bl, cl
    loop sumar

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
«Suma: 45». El feriante le entrega a Kira un muñequito de bronce del Gólem. Ella se lo regala a Nova, que no tiene manos de verdad para agarrarlo, pero lo guarda en un cajón igual.

#### Imagen
- Un puesto de feria de las Forjas, con banderines lisos de colores y faroles.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) recibe un muñequito de bronce con forma de gólem de manos del feriante, un enano sonriente.
- Gheco (gecko de luz cian con antiparras, chiquito) sobre el mostrador.
- Al fondo, el ojo de un gólem gigante encendido, mirando la feria.

### Prueba del sello

#### ¿Qué hace `loop vuelta`?
Le resta 1 a CX y, si CX no llegó a 0, salta a `vuelta`.

#### ¿Qué pasa si se entra a un `loop` con CX en 0?
Da 65.536 vueltas, porque `loop` primero resta. Se evita con `jcxz` antes del bucle.

#### En dos bucles anidados, ¿por qué el de afuera no puede usar `loop` también?
Porque compartirían CX: el de adentro lo deja en 0 y arruina la cuenta del de afuera.

#### ¿Qué es un acumulador?
Una palanca (o variable) que empieza en 0 y en cada vuelta suma algo.

## R02-N06 · Mientras y hasta que

```meta
tipo: tema
criatura: ogre
padre: R02-N05
precio: 0
temas: prog.bucles, maq.saltos
```

### Crónica

En la cadera del Gólem hay un **horno** pequeño que calienta el aceite de las piernas. Hay que soplar el fuelle **mientras** el horno esté frío, y no se sabe de antemano cuántas veces.

Kira, del otro lado de una puerta, golpea para entrar. —¿Cuántas veces va a golpear? —pregunta Nova. —No sé —dice Gheco—. **Hasta que** diga basta.

### Objetivos

Repetir mientras se cumpla una condición (**mientras**, que pregunta antes de cada vuelta) y repetir hasta que
algo pase (**hacer… hasta que**, que pregunta al final y se ejecuta al menos una vez); evitar el bucle infinito y
el «uno de más»; leer teclas hasta un terminador.

### Antes de empezar

- `loop` y los bucles anidados (Repetir).
- `ja`, `jae`, `jb`, `jbe` (Dos caminos).

### Explicación

#### Mientras: la pregunta va antes
```asm
mientras:
    cmp calor, 8
    jae fin_mientras     ; si NO se cumple "calor < 8", se termina
    add calor, 3         ; el cuerpo
    jmp mientras         ; volver a preguntar
fin_mientras:
```
Se compara al principio y se **sale** con el salto **contrario** a la condición. Si de entrada no se cumple, el
cuerpo no se ejecuta nunca.

#### Hacer… hasta que: la pregunta va al final
```asm
hacer:
    mov ah, 01h          ; el cuerpo: leer una tecla
    int 21h
    cmp al, 'x'
    jne hacer            ; repetir hasta que sea 'x'
```
El cuerpo va primero y la pregunta al final, así que se ejecuta **al menos una vez**. Es lo ideal para menús y
para leer hasta que el usuario diga basta.

#### Algo tiene que cambiar
En un «mientras», el cuerpo tiene que cambiar algo que la condición mira. Si no, la condición nunca deja de
cumplirse: el Gólem se queda dando vueltas para siempre.

> **Puente con otras lenguas.** El primero es el `while` de C, Python y Java; el segundo, el `do { } while` de C
> y Java (Python no lo tiene: se arma con `while True` y un `break`).

### Código de ejemplo

```asm
.model small
.stack 100h
.data
calor   db 0
golpes  db 0
t_fuel  db 'Fuelle: $'
t_golpe db 13, 10, 'Golpes (x para terminar): $'
t_total db 13, 10, 'Golpes dados: $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, t_fuel
    mov ah, 09h
    int 21h
mientras:
    cmp calor, 8
    jae fin_mientras
    add calor, 3
    mov dl, calor
    add dl, '0'
    mov ah, 02h
    int 21h
    mov dl, ' '
    int 21h
    jmp mientras
fin_mientras:

    lea dx, t_golpe
    mov ah, 09h
    int 21h
hacer:
    mov ah, 01h
    int 21h
    cmp al, 'g'
    jne no_golpe
    inc golpes
no_golpe:
    cmp al, 'x'
    jne hacer

    lea dx, t_total
    mov ah, 09h
    int 21h
    mov dl, golpes
    add dl, '0'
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
g
g
z
g
x
```

### Salida esperada

```
Fuelle: 3 6 9
Golpes (x para terminar): ggzgx
Golpes dados: 3
```

### ¿Para qué sirve?

La mayoría de los bucles reales no saben de antemano cuántas vueltas van a dar: leer un archivo hasta el final,
esperar que el jugador apriete una tecla, reintentar hasta que la conexión ande. Para eso están el «mientras» y
el «hasta que».

### Errores habituales

**Ogro: el bucle infinito.** Es un «mientras» en el que nada cambia la condición (falta el `add calor, 3`), y el Gólem avisa: «El Gólem se quedó dando vueltas».

**Ogro: uno de más.** Un `ja` donde iba `jae` da una vuelta extra. Revisá siempre el primer y el último valor.

**Ogro: el «mientras» que nunca entra.** Si la condición ya no se cumple de entrada, el cuerpo no se ejecuta ni
una vez. Si tiene que ejecutarse al menos una vez, es un «hasta que».

### Micro-misión R02-N06-P1 · El fuelle

```meta
lugar: La cadera del Gólem
personajes: Nova, Gheco
carta: Mientras | pregunta antes · se sale con el salto contrario · jmp para volver a preguntar
recompensa: xp 10, oro 10
```

#### Escena
El horno de la cadera necesita llegar a **8** de calor. Cada soplido del fuelle suma 3. Nova sopla **mientras** el calor sea menor que 8.

#### Gheco sugiere
Arriba de todo va la pregunta: `cmp calor, 8` y, si ya es **mayor o igual**, salir (`jae fin_mientras`). Al final del cuerpo, `jmp mientras` vuelve a preguntar.

#### Desafío
Completá el salto de salida y el de vuelta.

#### Pasos
1. Hay dos `___`.
2. El de salida, después de `cmp calor, 8`, es `jae fin_mientras` (si ya llegó a 8 o más).
3. El de vuelta, después del `add`, es `jmp mientras`.
4. Tocá **Ejecutar**. `[calor]` tiene que quedar en 9.

#### Código inicial
```asm
.model small
.stack 100h
.data
calor db 0
.code
main proc
    mov ax, @data
    mov ds, ax

mientras:
    cmp calor, 8
    ___ fin_mientras
    add calor, 3
    ___ mientras
fin_mientras:

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
[calor] = 9
```

#### Solución
```asm
.model small
.stack 100h
.data
calor db 0
.code
main proc
    mov ax, @data
    mov ds, ax

mientras:
    cmp calor, 8
    jae fin_mientras
    add calor, 3
    jmp mientras
fin_mientras:

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Tres soplidos: 3, 6, 9. El horno ruge. —No sabía cuántas veces iba a soplar —dice Nova—. El Gólem preguntó cada vez.

#### Imagen
- Un horno pequeño de bronce con la boca encendida de luz naranja, en la cadera de un gólem.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) aprieta un fuelle de cuero y bronce.
- Gheco (gecko de luz cian con antiparras, chiquito) se calienta las patitas delante del horno.

### Micro-misión R02-N06-P2 · El fuelle que no termina

```meta
lugar: La cadera del Gólem
personajes: Nova, Gheco
criatura: ogre
carta: Bucle infinito | algo del cuerpo tiene que cambiar lo que mira la condición
recompensa: xp 15, oro 15
```

#### Escena
Nova vuelve a escribir el bucle del fuelle de memoria, ejecuta… y el Gólem se queda soplando para siempre. Un ogro, muerto de risa, se sienta a mirar.

#### Gheco sugiere
Ejecutá **paso a paso**: ¿qué cambia en cada vuelta? Si `calor` no sube nunca, la pregunta da siempre igual y el bucle no termina. Falta la orden que **sopla**.

#### Desafío
Tocá **Ejecutar** y mirá el aviso. Después agregá lo que falta para que el calor suba de a 3 y el bucle termine.

#### Pasos
1. Dentro del bucle nada cambia el calor, y por eso no termina.
2. Después de `jae fin_mientras`, agregá `add calor, 3`.
3. Tocá **Ejecutar**. `[calor]` tiene que quedar en 9.

#### Código inicial
```asm
.model small
.stack 100h
.data
calor db 0
.code
main proc
    mov ax, @data
    mov ds, ax

mientras:
    cmp calor, 8
    jae fin_mientras
    jmp mientras
fin_mientras:

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
[calor] = 9
```

#### Solución
```asm
.model small
.stack 100h
.data
calor db 0
.code
main proc
    mov ax, @data
    mov ds, ax

mientras:
    cmp calor, 8
    jae fin_mientras
    add calor, 3
    jmp mientras
fin_mientras:

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
El fuelle se detiene a tiempo. El ogro, aburrido, se va a buscar otro bucle donde reírse.

#### Imagen
- Un fuelle de cuero y bronce gastado, echando humo, con remiendos.
- Un ogro grandote y torpe sentado en el piso, con los codos en las rodillas, mirando divertido.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) frena el fuelle con las dos manos.
- Gheco (gecko de luz cian con antiparras, chiquito) mareado, con los ojitos en espiral.

### Micro-misión R02-N06-P3 · Los escalones

```meta
lugar: La cadera del Gólem
personajes: Nova, Gheco
criatura: ogre
carta: Uno de más | ja = mayor · jae = mayor o igual · probá el primer y el último valor
recompensa: xp 15, oro 15
```

#### Escena
Una escalera sube de la cadera a la cintura: **5** escalones. Nova los numera mientras sube, pero el ojo muestra **123456**: un escalón de más, que no existe. Un ogro lo subió y se cayó.

#### Gheco sugiere
Con `ja`, el bucle sigue también cuando el escalón ya es 5. Para salir apenas llega a 5, el salto tiene que ser **mayor o igual**.

#### Desafío
Tocá **Ejecutar** y mirá el escalón de más. Después arreglá el salto para que muestre `12345`.

#### Pasos
1. `ja` sale recién cuando pasa de 5, y por eso sube un escalón de más.
2. Cambialo por `jae arriba` (sale al llegar a 5).
3. Tocá **Ejecutar**. Tiene que salir `12345`.

#### Código inicial
```asm
.model small
.stack 100h
.data
escalon db 0
.code
main proc
    mov ax, @data
    mov ds, ax

subir:
    cmp escalon, 5
    ja  arriba
    inc escalon
    mov dl, escalon
    add dl, '0'
    mov ah, 02h
    int 21h
    jmp subir
arriba:

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
12345
```

#### Solución
```asm
.model small
.stack 100h
.data
escalon db 0
.code
main proc
    mov ax, @data
    mov ds, ax

subir:
    cmp escalon, 5
    jae arriba
    inc escalon
    mov dl, escalon
    add dl, '0'
    mov ah, 02h
    int 21h
    jmp subir
arriba:

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Cinco escalones, justos. El ogro, sentado en el piso con un chichón, se rasca la cabeza.

#### Imagen
- Una escalera de bronce de cinco escalones que sube por el interior de un gólem, con un hueco de aire donde estaría un sexto.
- Un ogro grandote sentado en el piso al pie de la escalera, con un chichón en la cabeza.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) parada en el quinto escalón, mirando hacia abajo, preocupada.
- Gheco (gecko de luz cian con antiparras, chiquito) le alcanza al ogro una curita.

### Micro-misión R02-N06-P4 · Los golpes en la puerta

```meta
lugar: La cadera del Gólem
personajes: Nova, Gheco, Kira
carta: Hasta que | cuerpo primero · cmp + salto al final · se ejecuta al menos una vez · como do-while
recompensa: xp 15, oro 15
```

#### Escena
Kira golpea la puerta de la cadera para que le abran: cada **g** es un golpe, y la **x** quiere decir «basta». El Gólem tiene que contar los golpes **hasta que** llegue la x.

#### Gheco sugiere
El cuerpo va primero: leer una tecla y, si es `'g'`, sumar un golpe. Al final va la pregunta: si **no** es la `'x'`, volver a `hacer`.

#### Desafío
Completá la comparación del final y el salto de vuelta. Kira va a golpear `g`, `g`, `z`, `g` y `x`.

#### Pasos
1. Hay dos `___` después de `no_golpe:`.
2. Compará con la tecla de salida, `cmp al, 'x'`.
3. Si no es esa, volvé con `jne hacer`.
4. Tocá **Ejecutar**. Tiene que salir `Golpes: 3`.

#### Código inicial
```asm
.model small
.stack 100h
.data
golpes db 0
t_tot  db 13, 10, 'Golpes: $'
.code
main proc
    mov ax, @data
    mov ds, ax

hacer:
    mov ah, 01h
    int 21h
    cmp al, 'g'
    jne no_golpe
    inc golpes
no_golpe:
    cmp al, ___
    ___ hacer

    lea dx, t_tot
    mov ah, 09h
    int 21h
    mov dl, golpes
    add dl, '0'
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
g
g
z
g
x
```

#### Salida esperada
```
ggzgx
Golpes: 3
```

#### Solución
```asm
.model small
.stack 100h
.data
golpes db 0
t_tot  db 13, 10, 'Golpes: $'
.code
main proc
    mov ax, @data
    mov ds, ax

hacer:
    mov ah, 01h
    int 21h
    cmp al, 'g'
    jne no_golpe
    inc golpes
no_golpe:
    cmp al, 'x'
    jne hacer

    lea dx, t_tot
    mov ah, 09h
    int 21h
    mov dl, golpes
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
Tres golpes, y la puerta se abre. Kira entra frotándose los nudillos. —La **z** fue sin querer —se excusa.

#### Imagen
- Una puerta redonda de bronce abriéndose en la cadera de un gólem gigante.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) entra frotándose los nudillos.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) la recibe del otro lado, contando con los dedos.
- Gheco (gecko de luz cian con antiparras, chiquito) con tres rayitas dibujadas en una pizarrita lisa.

### Micro-misión R02-N06-P5 · Las aes del hechizo

```meta
lugar: La cadera del Gólem
personajes: Nova, Gheco, Kira
carta: Leer hasta un terminador | hacer… hasta que la tecla sea '.' · contar las que cumplen algo
recompensa: xp 20, oro 20
```

#### Escena
Kira encontró un hechizo grabado en la cadera, pero solo funciona si se cuentan sus **aes**. Le va a dictar al Gólem las letras una por una, y un **punto** al final.

#### Gheco sugiere
Un «hasta que»: leer una tecla; si es `'a'`, sumar 1 a un contador; repetir hasta que la tecla sea `'.'`. Al final, mostrar el contador con `+ '0'`.

#### Desafío
Escribí las órdenes desde cero, donde dice `; tus órdenes`. Kira va a dictar `h`, `a`, `d`, `a`, `a` y `.`, y el ojo tiene que terminar diciendo `Aes: 3`.

#### Pasos
1. Borrá `; tus órdenes`. La etiqueta `leer:`, `mov ah, 01h` e `int 21h` (lee una tecla en AL).
2. `cmp al, 'a'` y `jne no_a`. Si es una a, `inc aes`.
3. `no_a:` → `cmp al, '.'` y `jne leer`.
4. Mostrá el texto: `lea dx, t_aes`, `mov ah, 09h` e `int 21h`.
5. Mostrá el número: `mov dl, aes`, `add dl, '0'`, `mov ah, 02h` e `int 21h`.
6. Tocá **Ejecutar**. Tiene que salir `Aes: 3`.

#### Código inicial
```asm
.model small
.stack 100h
.data
aes   db 0
t_aes db 13, 10, 'Aes: $'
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
h
a
d
a
a
.
```

#### Salida esperada
```
hadaa.
Aes: 3
```

#### Solución
```asm
.model small
.stack 100h
.data
aes   db 0
t_aes db 13, 10, 'Aes: $'
.code
main proc
    mov ax, @data
    mov ds, ax

leer:
    mov ah, 01h
    int 21h
    cmp al, 'a'
    jne no_a
    inc aes
no_a:
    cmp al, '.'
    jne leer

    lea dx, t_aes
    mov ah, 09h
    int 21h
    mov dl, aes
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
«Aes: 3». El hechizo se activa: las piernas del Gólem se calientan de golpe y, por primera vez en siglos, los dedos del pie se mueven. Abajo, en la taberna, se caen todos los vasos.

#### Imagen
- Los dedos de bronce de un pie gigante moviéndose, y una taberna de enanos entre ellos con vasos de madera volando por el aire.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) se asoma desde arriba, tapándose la boca, entre culpable y divertida.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) se ríe a carcajadas.
- Gheco (gecko de luz cian con antiparras, chiquito) atrapa un vaso en el aire.

### Prueba del sello

#### ¿Qué diferencia hay entre un «mientras» y un «hacer… hasta que»?
El «mientras» pregunta antes (puede no ejecutarse nunca); el «hasta que» pregunta al final (se ejecuta al menos una vez).

#### ¿Por qué un «mientras» puede no terminar nunca?
Porque nada en el cuerpo cambia lo que mira la condición.

#### En un «mientras calor < 8», ¿con qué salto se sale?
Con el contrario, `jae` (mayor o igual).

#### ¿Qué conviene usar para leer teclas hasta que el usuario escriba un punto?
Con un «hacer… hasta que», que lee primero y pregunta al final.

## R02-N07 · Bits y máscaras: los interruptores de a uno

```meta
tipo: tema
criatura: goblin
padre: R02-N06
precio: 0
temas: prog.bits, maq.numeracion
```

### Crónica

En la cintura del Gólem hay un tablero con **ocho** interruptores chiquitos en fila, uno por cada bit de un cajón. Cada uno controla algo distinto: una luz, una válvula, un freno.

—Quiero prender **solo** el de la válvula —dice Nova—, sin tocar los demás.

Gheco saca de la cola un cartoncito con agujeros. —Para eso se usa una **máscara**: tapa los que no querés tocar y deja pasar el que sí.

### Objetivos

Operar **bit por bit** con `and`, `or`, `xor`, `not` y `test`; usar **máscaras** para apagar, prender, invertir o
consultar bits; escribir números en binario (`00100000b`); y multiplicar o dividir por 2 corriendo los bits con
`shl`, `shr` y `sar`.

### Antes de empezar

- Binario y hexadecimal (Clase 0).
- `cmp`, `je`, `jne` y `loop` (nodos anteriores).

### Explicación

#### Bit por bit
Estas órdenes comparan cada bit del destino con el de la fuente, de a uno:

| a | b | `and` | `or` | `xor` |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 |
| 0 | 1 | 0 | 1 | 1 |
| 1 | 0 | 0 | 1 | 1 |
| 1 | 1 | 1 | 1 | 0 |

`not` invierte **todos** los bits: los 0 pasan a 1 y los 1 a 0 (no lleva máscara, tiene un solo operando). Un
número en binario se escribe con `b` al final: `00100000b`.

`not` y `neg` se parecen pero no son iguales: `not` da vuelta los bits (`5` → `FAh`, que con signo es −6) y `neg`
cambia el signo (`5` → `FBh`, −5). Por eso `neg` es lo mismo que `not` y después `inc`.

#### Las máscaras
| Para… | Orden | La máscara tiene… | Ejemplo |
|---|---|---|---|
| **apagar** bits | `and` | 0 en los bits a apagar | `and x, 11111101b` apaga el bit 1 |
| **prender** bits | `or` | 1 en los bits a prender | `or x, 00000100b` prende el bit 2 |
| **invertir** bits | `xor` | 1 en los bits a invertir | `xor x, 00000001b` |
| **consultar** un bit | `test` | 1 en el bit a mirar | `test x, 1` + `jz` / `jnz` |

Los bits se numeran desde la **derecha**, empezando por el 0. `test` es un `and` que no guarda el resultado, así que solo prende ZF si el bit estaba en 0.

#### Mayúsculas y minúsculas
`'A'` es `01000001b` y `'a'` es `01100001b`, así que solo cambia el **bit 5** (que vale 32). `or al, 00100000b` pasa a minúscula, `and al, 11011111b` pasa a mayúscula y `xor al, 00100000b` la invierte.

#### Correr los bits
Correr los bits es moverlos todos juntos un lugar, como una fila de personas que da un paso al costado.

- `shl x, 1` (*shift left*, «correr a la izquierda») los corre a la izquierda: por la **derecha entra un 0** y el bit de la punta izquierda se cae (va a **CF**). Es **× 2**, igual que en decimal agregar un 0 a la derecha es × 10 (`5` → `50`):

| | Binario | Decimal |
|---|---|---|
| AL al principio | `00000011b` | 3 |
| después de `shl al, 1` | `00000110b` | 6 (3 × 2) |
| otra vez `shl al, 1` | `00001100b` | 12 (3 × 4) |
| otra vez `shl al, 1` | `00011000b` | 24 (3 × 8) |

- Correr **n** lugares a la izquierda mete **n ceros** por la derecha y multiplica por **2ⁿ** (2 multiplicado n veces): 1 lugar es × 2, 2 lugares × 4, 3 lugares × 8, 4 lugares × 16. Ojo: si un 1 se cae por la izquierda, el número ya no entra en el registro y la cuenta da mal.
- `shr x, 1` (*shift right*) los corre a la **derecha**: entra un 0 por la izquierda y el bit de la derecha se cae a CF. Es **÷ 2** sin signo, y lo que sobra se pierde: `00000111b` (7) pasa a `00000011b` (3). Correr n lugares es ÷ 2ⁿ. `sar x, 1` hace lo mismo con signo: en vez de un 0, por la izquierda repite el bit de signo, así un negativo sigue negativo.
- En el 8086, `shl` y `shr` aceptan un número **solo si es 1**. Para correr **más de un lugar**, la cantidad va primero en **CL**: `mov cl, 3` y después `shl al, cl` (no sirve otro registro: tiene que ser CL).

> **Puente con otras lenguas.** `&`, `|`, `^`, `~`, `<<` y `>>` de C, Python, Java y JavaScript son exactamente
> estas órdenes. Los permisos de un archivo (`rwx`), los colores (`0xFF00FF`) y las teclas presionadas en un juego
> se guardan así: un bit por cosa.

### Código de ejemplo

```asm
.model small
.stack 100h
.data
t_letra db 'K en binario: $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, t_letra
    mov ah, 09h
    int 21h

    mov bl, 'K'
    mov cx, 8
bits:
    shl bl, 1            ; el bit más alto cae en CF
    mov dl, '0'
    jnc es_cero          ; jnc: salta si CF = 0
    mov dl, '1'
es_cero:
    mov ah, 02h
    int 21h
    loop bits

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

### Salida esperada

```
K en binario: 01001011
```

### ¿Para qué sirve?

Los bits están en todos lados: permisos de archivos, banderas de configuración, colores, compresión, gráficos,
protocolos de red. Y `shl`/`shr` son la forma más rápida de multiplicar y dividir por 2: los compiladores los
usan solos cuando escribís `x * 8`.

### Errores habituales

**Goblin: `shl` de más de un lugar.** `shl al, 3` no existe en el 8086:
```
main.asm(9) : Error A2030: Instruction or register not accepted in current CPU mode
```
Se arregla con `mov cl, 3` y `shl al, cl`.

**Ogro: la máscara al revés.** Usar `and x, 00000100b` para «apagar el bit 2» apaga **todos los demás** y deja solo ese. Para apagar, la máscara tiene 0 donde se apaga.

**Ogro: `test` y el salto equivocado.** `jz` salta si el bit es **0**; `jnz`, si es 1.

**Ogro: `shr` a un negativo.** `shr` mete ceros, así que −8 (`F8h`) pasa a 124. Para dividir con signo se usa `sar`.

### Micro-misión R02-N07-P1 · Apagar el freno

```meta
lugar: La cintura del Gólem
personajes: Nova, Gheco
carta: and | apaga bits · máscara con 0 donde se apaga y 1 en el resto
recompensa: xp 10, oro 10
```

#### Escena
El tablero de la cintura tiene prendidos tres interruptores: `00000111b`. El del **bit 1** es el freno de la pierna, y hay que **apagarlo** sin tocar los otros dos.

#### Gheco sugiere
`and` con una máscara que tenga **0** en el bit a apagar y **1** en todos los demás: lo que tiene 1 en la máscara queda como estaba. Los bits se cuentan desde la derecha, empezando en 0.

#### Desafío
Completá la máscara para que el tablero quede en `00000101b` (5).

#### Pasos
1. Hay un `___` en `and tablero, ___`.
2. Para apagar solo el bit 1 (el freno), la máscara tiene todos en 1 menos ese, o sea, `11111101b`.
3. Tocá **Ejecutar**. `[tablero]` tiene que quedar en 5.

#### Código inicial
```asm
.model small
.stack 100h
.data
tablero db 00000111b
.code
main proc
    mov ax, @data
    mov ds, ax

    and tablero, ___

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
[tablero] = 5
```

#### Solución
```asm
.model small
.stack 100h
.data
tablero db 00000111b
.code
main proc
    mov ax, @data
    mov ds, ax

    and tablero, 11111101b

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Clic: se apaga una sola lucecita, la del medio. La pierna del Gólem, sin freno, se balancea suave.

#### Imagen
- Un tablero de bronce con ocho interruptores chiquitos en fila, cada uno con una lucecita: la primera y la tercera de la derecha encendidas en cian, la del medio recién apagada.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) sostiene sobre el tablero un cartoncito con agujeros.
- Gheco (gecko de luz cian con antiparras, chiquito) mira por uno de los agujeros.

### Micro-misión R02-N07-P2 · La letra chiquita

```meta
lugar: La cintura del Gólem
personajes: Nova, Gheco
carta: or | prende bits · 'A' or 00100000b = 'a' · el bit 5 separa mayúsculas de minúsculas
recompensa: xp 15, oro 15
```

#### Escena
En el tablero hay grabada una **K** mayúscula, pero el hechizo de la cintura pide la **k** minúscula. Gheco recuerda que entre las dos hay **un solo** bit de diferencia.

#### Gheco sugiere
`'K'` y `'k'` solo difieren en el **bit 5**. Prendelo con `or` y una máscara que tenga un 1 solo ahí: `00100000b`.

#### Desafío
Completá la máscara para que AL pase de `'K'` a `'k'` y el ojo la muestre.

#### Pasos
1. Hay un `___` en `or  al, ___`.
2. La minúscula tiene prendido el bit 5, así que va `00100000b`.
3. Tocá **Ejecutar**. Tiene que salir `k`.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, 'K'
    or  al, ___

    mov dl, al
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
k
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

    mov al, 'K'
    or  al, 00100000b

    mov dl, al
    mov ah, 02h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
La K grabada se achica sola en el bronce. —Una mayúscula es una minúscula con un interruptor apagado —dice Nova, maravillada.

#### Imagen
- Una placa de bronce con dos rombos grabados, uno grande y uno chico, y una chispa cian saltando del grande al chico.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) toca la placa con un dedo.
- Gheco (gecko de luz cian con antiparras, chiquito) se achica a propósito, haciéndose bolita.

### Micro-misión R02-N07-P3 · ¿Par o impar? Con un bit

```meta
lugar: La cintura del Gólem
personajes: Nova, Gheco, Kira
carta: test | test x, 1 = mira el bit 0 · jz: estaba en 0 (par) · jnz: estaba en 1 (impar)
recompensa: xp 15, oro 15
```

#### Escena
Kira vuelve con su juego del par o impar. Esta vez Gheco tiene un truco: no hace falta dividir. Alcanza con mirar **un bit**.

#### Gheco sugiere
Todo número impar tiene el **bit 0** prendido. `test al, 1` lo consulta sin cambiar AL: si estaba en 0, se prende ZF y `jz` salta.

#### Desafío
Completá el `test` y el salto. Kira va a decir el `6`.

#### Pasos
1. Hay dos `___`.
2. En `test al, ___` va el bit de más a la derecha, `1`.
3. En el salto, si dio cero es par, así que va `jz  par`.
4. Tocá **Ejecutar**. Tiene que salir `Es par.`

#### Código inicial
```asm
.model small
.stack 100h
.data
pide    db 'Un numero: $'
t_par   db 13, 10, 'Es par.$'
t_impar db 13, 10, 'Es impar.$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pide
    mov ah, 09h
    int 21h
    mov ah, 01h
    int 21h

    test al, ___
    ___ par
    lea dx, t_impar
    jmp mostrar
par:
    lea dx, t_par
mostrar:
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Entrada
```
6
```

#### Salida esperada
```
Un numero: 6
Es par.
```

#### Solución
```asm
.model small
.stack 100h
.data
pide    db 'Un numero: $'
t_par   db 13, 10, 'Es par.$'
t_impar db 13, 10, 'Es impar.$'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, pide
    mov ah, 09h
    int 21h
    mov ah, 01h
    int 21h

    test al, 1
    jz  par
    lea dx, t_impar
    jmp mostrar
par:
    lea dx, t_par
mostrar:
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
—¡Ni siquiera tuviste que restar el `'0'`! —se sorprende Kira. —El `'6'` también es par —explica Gheco—: su bit 0 está apagado igual.

#### Imagen
- Un tablero de bronce con ocho interruptores en fila; el de la derecha de todo, apagado, iluminado por una lupa cian.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) levanta seis dedos.
- Gheco (gecko de luz cian con antiparras, chiquito) sostiene la lupa.

### Micro-misión R02-N07-P4 · El goblin del corrimiento

```meta
lugar: La cintura del Gólem
personajes: Nova, Gheco
criatura: goblin
carta: shl con CL | shl x, 1 = x · 2 · para correr más lugares: mov cl, n + shl x, cl
recompensa: xp 15, oro 15
```

#### Escena
Para multiplicar la fuerza de la pierna por **8**, Nova corre los bits tres lugares: `shl al, 3`. Un goblin aparece gritando *«not accepted in current CPU mode»*.

#### Gheco sugiere
Cada lugar que corrés a la izquierda mete un **0 por la derecha** y multiplica por 2. Tres lugares son tres ceros: × 2 × 2 × 2 = × 8, o sea × 2³. Con AL = 3:

- `00000011b` (3) → corrido 3 lugares → `00011000b` (24). Los dos unos se movieron tres lugares, y entraron tres ceros por la derecha.

Pero en el 8086, `shl` acepta un número solo si es **1**. Para correr más lugares, la cantidad va primero en **CL** (tiene que ser CL, no otro registro): `mov cl, 3` y después `shl al, cl`.

#### Desafío
Tocá **Ejecutar** para ver al goblin. Después arreglalo para que AL pase de 3 a **24**.

#### Pasos
1. En el 8086, `shl` corre de a 1 o con la cantidad en CL.
2. Cambiá `shl al, 3` por dos órdenes: `mov cl, 3` y `shl al, cl`.
3. Tocá **Ejecutar**. AL tiene que quedar en 24.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, 3
    shl al, 3

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
AL = 24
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

    mov al, 3
    mov cl, 3
    shl al, cl

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
La pierna se tensa con fuerza de 24. El goblin se va gruñendo: en un procesador más nuevo le habría ganado.

#### Imagen
- Un goblin verde y flaco, enojado, empujando una fila de bloquecitos de bronce que se corren hacia la izquierda.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) sostiene una palanquita con tres rayitas.
- Gheco (gecko de luz cian con antiparras, chiquito) se cae de un bloquecito que se corrió.

### Micro-misión R02-N07-P5 · El nombre en binario

```meta
lugar: La cintura del Gólem
personajes: Nova, Gheco
carta: Mostrar en binario | 8 vueltas · shl bl, 1 · el bit cae en CF · jnc elige '0' o '1'
recompensa: xp 20, oro 20
```

#### Escena
Nova quiere ver cómo se escribe **su** inicial en el idioma de los interruptores: la **N**, bit por bit.

#### Gheco sugiere
Un `loop` de 8 vueltas. En cada una, `shl bl, 1` empuja el bit más alto a **CF**. Si CF quedó en 0 (`jnc`), mostrás `'0'`; si no, `'1'`.

#### Desafío
Escribí las órdenes desde cero, donde dice `; tus órdenes`, para que el ojo muestre la N en binario.

#### Pasos
1. Borrá `; tus órdenes`. `mov cx, 8` y la etiqueta `bits:`.
2. `shl bl, 1` hace caer el bit de la izquierda en el acarreo (CF).
3. `mov dl, '0'`. Si no hubo acarreo, `jnc cero`; si hubo, `mov dl, '1'`.
4. `cero:` → `mov ah, 02h`, `int 21h` y `loop bits`.
5. Tocá **Ejecutar**. Tiene que salir `N = 01001110`.

#### Código inicial
```asm
.model small
.stack 100h
.data
texto db 'N = $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, texto
    mov ah, 09h
    int 21h

    mov bl, 'N'
    ; tus órdenes

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
N = 01001110
```

#### Solución
```asm
.model small
.stack 100h
.data
texto db 'N = $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, texto
    mov ah, 09h
    int 21h

    mov bl, 'N'
    mov cx, 8
bits:
    shl bl, 1
    mov dl, '0'
    jnc cero
    mov dl, '1'
cero:
    mov ah, 02h
    int 21h
    loop bits

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
**01001110**. Los ocho interruptores de la cintura se acomodan solos en ese orden y la cintura del Gólem gira, por primera vez, de un lado al otro.

#### Imagen
- Un tablero de bronce con ocho interruptores en fila, cuatro encendidos en cian y cuatro apagados, alternados.
- La cintura de un gólem gigante girando, con engranajes en movimiento.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) con los brazos abiertos, girando con la cintura.
- Gheco (gecko de luz cian con antiparras, chiquito) agarrado a un interruptor encendido.

### Micro-misión R02-N07-P6 · La letra que se da vuelta

```meta
lugar: La cintura del Gólem
personajes: Nova, Gheco
carta: xor | invierte bits · 1 en la máscara = se da vuelta · dos veces = como estaba
recompensa: xp 15, oro 15
```

#### Escena
Gheco descubre un truco: con una sola orden, una letra cambia de minúscula a mayúscula… y con la misma orden, vuelve.

#### Gheco sugiere
`xor` **invierte** los bits que tienen **1** en la máscara: el 0 pasa a 1 y el 1 a 0. Los demás quedan igual.

El bit 5 (`00100000b`) es el que separa mayúsculas de minúsculas. Con `xor dl, 00100000b`, una `'n'` pasa a `'N'`; si lo hacés de nuevo, vuelve a `'n'`.

#### Desafío
Completá la máscara de las dos órdenes `xor` para que el ojo muestre `Nn`.

#### Pasos
1. Hay dos `___`, uno en cada `xor`.
2. Los dos van con la misma máscara, la del bit 5: `00100000b`.
3. Tocá **Ejecutar**. Tiene que salir `Nn`.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov dl, 'n'
    xor dl, ___        ; se da vuelta: 'N'
    mov ah, 02h
    int 21h
    xor dl, ___        ; vuelve: 'n'
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
Nn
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

    mov dl, 'n'
    xor dl, 00100000b  ; se da vuelta: 'N'
    mov ah, 02h
    int 21h
    xor dl, 00100000b  ; vuelve: 'n'
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
N, n. Gheco lo repite diez veces seguidas, fascinado: la letra sube y baja como una palanca. —Ni `or` ni `and` hacen eso —dice Nova—. Ellos eligen un lado; `xor` da vuelta.

#### Imagen
- Una palanca de bronce con un cristal en la punta que muestra una letra grande que cambia entre dos tamaños, con un destello cian en cada cambio, en una sala mecánica de bronce.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) mueve la palanca, sonriendo.
- Gheco (gecko de luz cian con antiparras, chiquito) se cuelga de la palanca, divertido.

### Micro-misión R02-N07-P7 · La mitad de una deuda

```meta
lugar: La cintura del Gólem
personajes: Nova, Gheco
criatura: ogre
carta: sar | ÷ 2 CON signo · conserva el bit de signo · shr mete un 0 y rompe los negativos
recompensa: xp 15, oro 15
```

#### Escena
Gheco le debe **8** chispas a Nova: en su cajón dice `−8`. Nova le perdona la mitad y corre los bits a la derecha con `shr`. Un ogro aplaude: ¡ahora Gheco debe… 124!

#### Gheco sugiere
`−8` en un byte es `F8h` = `11111000b`. El bit de más a la izquierda en 1 dice «negativo».

- `shr` corre todo a la derecha y mete un **0** por la izquierda, así que queda `01111100b` = 124. El signo se perdió.
- **`sar`** (*shift arithmetic right*) corre igual, pero **copia el bit de signo**: `11111100b` = `FCh` = −4.

Para dividir por 2 algo que puede ser negativo, `sar`. Para cantidades sin signo, `shr`.

#### Desafío
Tocá **Ejecutar** y mirá AL en el tablero (`7Ch`, o sea 124). Después cambiá la orden para que AL quede en `FCh` (−4).

#### Pasos
1. `shr` mete un 0 a la izquierda y se pierde el signo.
2. Cambialo por `sar al, 1`, que conserva el signo.
3. Tocá **Ejecutar**. AL tiene que quedar en `FCh`.

#### Código inicial
```asm
.model small
.stack 100h
.data
deuda db -8
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, deuda
    shr al, 1

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
AL = FCh
```

#### Solución
```asm
.model small
.stack 100h
.data
deuda db -8
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, deuda
    sar al, 1

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
AL = `FCh`, o sea, −4. Gheco debe la mitad, no ciento veinticuatro. El ogro, que esperaba quedarse con la diferencia, se va rascándose la cabeza.

#### Imagen
- Una fila de ocho lucecitas de bronce en la pared de la cintura de un gólem, corriéndose un lugar a la derecha, con la primera de la izquierda que se copia encendida, en una sala mecánica de bronce.
- Un ogro grandote y torpe se va rascándose la cabeza, decepcionado.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) señala las lucecitas; Gheco (gecko de luz cian con antiparras, chiquito), en su hombro, suspira aliviado.

### Micro-misión R02-N07-P8 · Todo al revés

```meta
lugar: La cintura del Gólem
personajes: Nova, Gheco, Axón
carta: not | invierte TODOS los bits · sin máscara · como ~x en C · neg = not + inc
recompensa: xp 15, oro 15
```

#### Escena
Es de noche en las Forjas y el Gólem tiene que cambiar de guardia: las luces de la cintura que estaban prendidas se apagan y las apagadas se prenden. Todas a la vez.

#### Gheco sugiere
`not` invierte **todos** los bits, sin máscara: `not luces` convierte `10100101b` en `01011010b` (`5Ah`). Es el `~luces` de C, Java o JavaScript.

Y un detalle: `not` **no** es cambiar el signo. `not` de 5 da `FAh` (−6 con signo); para llegar a −5 hay que sumarle 1 después. Eso es exactamente lo que hace `neg`: `not` y después `inc`.

#### Desafío
Completá las dos órdenes: la que da vuelta todas las luces del cajón `luces`, y la que, después del `not al`, deja AL en **−5** (`FBh`).

#### Pasos
1. Hay dos `___`.
2. El primero da vuelta todos los bits, con `not luces`.
3. El segundo suma uno, con `inc al`.
4. Tocá **Ejecutar**. `[luces]` tiene que quedar en `5Ah` y AL en `FBh`.

#### Código inicial
```asm
.model small
.stack 100h
.data
luces db 10100101b
.code
main proc
    mov ax, @data
    mov ds, ax

    ___ luces           ; todas al revés

    mov al, 5
    not al              ; AL = FAh (-6)
    ___ al              ; AL = FBh (-5)

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
[luces] = 5Ah
AL = FBh
```

#### Solución
```asm
.model small
.stack 100h
.data
luces db 10100101b
.code
main proc
    mov ax, @data
    mov ds, ax

    not luces           ; todas al revés

    mov al, 5
    not al              ; AL = FAh (-6)
    inc al              ; AL = FBh (-5)

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Las ocho luces de la cintura cambian a la vez: las que dormían se despiertan. {mentor} hace girar su ojo, conforme. —Y ya sé cómo hace `neg` por dentro —dice Nova—: da vuelta todo y le suma uno.

#### Imagen
- Una fila de ocho lucecitas de bronce en la cintura de un gólem: cuatro que se apagan y cuatro que se prenden a la vez, alternadas, con destellos cian, de noche.
- Axón (gólem de bronce gigante con un único ojo redondo de cristal) mira las luces desde arriba con su ojo brillando.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) baja una palanca grande con las dos manos.
- Gheco (gecko de luz cian con antiparras, chiquito) se tapa los ojos con las patitas por el destello.

### Prueba del sello

#### ¿Qué orden y qué máscara apagan el bit 0 de AL?
`and al, 11111110b`.

#### ¿Qué diferencia hay entre `and` y `test`?
`test` hace el mismo `and` pero no guarda el resultado: solo cambia los interruptores.

#### ¿Qué hace `shl al, 1` con el número?
Lo multiplica por 2 (y el bit que se cae queda en CF).

#### ¿Qué bit separa las mayúsculas de las minúsculas?
El bit 5 (vale 32).

#### ¿Qué diferencia hay entre `not` y `neg`?
`not` da vuelta todos los bits; `neg` cambia el signo. `neg` es `not` y después sumar 1.

## R02-N08 · Arreglos e índices: muchos cajones, un nombre

```meta
tipo: tema
criatura: orc
padre: R02-N07
precio: 0
temas: col.arrays, col.matrices, maq.direcciones
```

### Crónica

En el muslo derecho del Gólem hay un **arsenal**: una fila de cajones con las armas de los antiguos guardianes, y al lado otra fila con el daño de cada una. Kira quiere saber cuál es la más débil, para no elegirla.

—Son muchas —dice Nova—. No voy a escribir una orden por cajón.

—No hace falta —dice Gheco—. Una palanca que **señale** el cajón, y un bucle que la vaya corriendo.

### Objetivos

Recorrer un **arreglo** con un puntero (`[si]`) o con un índice (`danio[si]`), saber cuánto avanzar en arreglos
de bytes y de words, buscar el mínimo guardando su **posición**, y ubicar un elemento en una **matriz** guardada
fila tras fila.

### Antes de empezar

- `offset`, `dup`, `nombre+1` y `byte ptr` (Dirección y contenido).
- `[si]` (La boca de bronce).
- `loop` (Repetir).

### Explicación

#### Un arreglo es una fila de cajones
```asm
armas   db 'E', 'A', 'B', 'L', 'D'    ; 5 bytes seguidos
danio   db 3, 5, 2, 7, 4
escudos dw 6, 9, 4                    ; 3 words: 6 bytes
```
`armas` es el **primer** cajón, y el elemento `i` está en `armas + i`. En un arreglo de **words**, cada elemento ocupa 2 cajones, así que el elemento `i` está en `escudos + 2*i`.

#### Recorrer con un puntero
```asm
    lea si, armas          ; SI señala el primero
    mov cx, 5
ver:
    mov dl, [si]           ; el cajón que señala SI
    ...
    inc si                 ; el siguiente (en words: add si, 2)
    loop ver
```

#### Recorrer con un índice
```asm
    mov si, 3
    mov al, danio[si]      ; el cajón danio + 3: AL = 7
```
Las dos formas valen; la del índice deja a mano la **posición**, útil para saber **dónde** está algo.

#### Las palancas que pueden señalar
Entre corchetes solo pueden ir **BX, SI, DI y BP**. Se pueden combinar: `[bx + si]`, `[bx + 2]`, `danio[si]`.

#### Matrices
Una matriz de 3 filas × 4 columnas se guarda **fila tras fila**. El elemento `[fila][col]` está en `mapa + fila * 4 + col`. Y al revés, si sabés la posición, dividila por 4: el cociente es la fila y el resto, la columna.

> **Puente con otras lenguas.** `danio[si]` es el `danio[i]` de C, Python o Java; `[si]` con `inc si` es recorrer
> con un puntero (`*p++` en C). Y la fórmula de la matriz es la que usa C por dentro con `mapa[fila][col]`.

### Código de ejemplo

```asm
.model small
.stack 100h
.data
armas  db 'E', 'A', 'B', 'L', 'D'
danio  db 3, 5, 2, 7, 4
t_arm  db 'Armas: $'
t_tot  db 13, 10, 'Dano total: $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, t_arm
    mov ah, 09h
    int 21h
    lea si, armas
    mov cx, 5
ver:
    mov dl, [si]
    mov ah, 02h
    int 21h
    inc si
    loop ver

    mov bl, 0
    mov si, 0
    mov cx, 5
sumar:
    add bl, danio[si]
    inc si
    loop sumar

    lea dx, t_tot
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

### Salida esperada

```
Armas: EABLD
Dano total: 21
```

### ¿Para qué sirve?

Las listas de Python, los arrays de C y Java, los textos, las imágenes (una matriz de puntos) y los mapas de los
juegos son, por debajo, cajones seguidos y una palanca que los recorre. Entender esto explica por qué en C un
índice fuera de rango no avisa y rompe cosas lejos de donde ocurrió.

### Errores habituales

**Orco: el word recorrido de a 1.** `inc si` en un arreglo de words lee medio elemento y medio del siguiente. En
words: `add si, 2`.

**Orco: salirse del arreglo.** Con CX o la condición de fin mal puestos, el bucle lee (o escribe) los cajones que
siguen: las otras variables. El 8086 **no avisa**.

**Goblin: una palanca que no puede señalar.** `mov al, [ax]` o `[cx]`:
```
main.asm(11) : Error A2033: Must be index or base register
```
Usá BX, SI, DI o BP.

**Goblin: tamaño ambiguo.** `inc [si]`: ¿un cajón o dos?
```
main.asm(11) : Error A2182: Instruction operand must have size
```
Se arregla con `inc byte ptr [si]` o `inc word ptr [si]`.

### Micro-misión R02-N08-P1 · El cuarto cajón

```meta
lugar: El arsenal del muslo
personajes: Nova, Gheco
carta: Índice | danio[si] = el cajón danio + SI · el primero es el 0 · como danio[3]
recompensa: xp 10, oro 10
```

#### Escena
Kira quiere saber cuánto daño hace la **cuarta** arma del arsenal. Nova cuenta: primera, segunda, tercera, cuarta…

#### Gheco sugiere
El primer elemento está en el índice **0**. El cuarto, entonces, en el índice 3. Poné ese número en SI y leé `danio[si]`.

#### Desafío
Completá el índice para que AL quede con el daño de la cuarta arma.

#### Pasos
1. Hay un `___` en `mov si, ___`.
2. Se cuenta desde 0, así que la cuarta arma está en la posición `3`.
3. Tocá **Ejecutar**. AL tiene que quedar en 7.

#### Código inicial
```asm
.model small
.stack 100h
.data
danio db 3, 5, 2, 7, 4
.code
main proc
    mov ax, @data
    mov ds, ax

    mov si, ___
    mov al, danio[si]

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
AL = 7
```

#### Solución
```asm
.model small
.stack 100h
.data
danio db 3, 5, 2, 7, 4
.code
main proc
    mov ax, @data
    mov ds, ax

    mov si, 3
    mov al, danio[si]

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Siete de daño: la lanza. —El cuarto está en el **tres** —repite Nova—. Como la mochila: el primero es el cero.

#### Imagen
- Una fila de cinco cajones de bronce abiertos en un arsenal, cada uno con un arma distinta: una espada, un arco, un bastón, una lanza y una daga.
- La cuarta, la lanza, brilla con luz cian.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) señala la lanza.
- Gheco (gecko de luz cian con antiparras, chiquito) sentado en el primer cajón.

### Micro-misión R02-N08-P2 · El inventario

```meta
lugar: El arsenal del muslo
personajes: Nova, Gheco
carta: Puntero | lea si, arreglo · [si] = el cajón que señala · inc si = el siguiente
recompensa: xp 15, oro 15
```

#### Escena
Nova quiere que el ojo del Gólem muestre la inicial de cada arma del arsenal, una al lado de la otra.

#### Gheco sugiere
SI empieza señalando el primer cajón. En cada vuelta: mostrar lo que hay en `[si]` y correr SI al siguiente con `inc si`.

#### Desafío
Completá la lectura y el avance para que el ojo muestre `EABLD`.

#### Pasos
1. Hay dos `___`.
2. En `mov dl, [___]` va el índice, `si`.
3. En `inc ___`, avanzá el índice: `si`.
4. Tocá **Ejecutar**. Tiene que salir `EABLD`.

#### Código inicial
```asm
.model small
.stack 100h
.data
armas db 'E', 'A', 'B', 'L', 'D'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea si, armas
    mov cx, 5
ver:
    mov dl, [___]
    mov ah, 02h
    int 21h
    inc ___
    loop ver

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
EABLD
```

#### Solución
```asm
.model small
.stack 100h
.data
armas db 'E', 'A', 'B', 'L', 'D'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea si, armas
    mov cx, 5
ver:
    mov dl, [si]
    mov ah, 02h
    int 21h
    inc si
    loop ver

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Espada, arco, bastón, lanza, daga. Kira las anota en su libreta. —Ahora quiero saber cuál pega menos —dice.

#### Imagen
- Un arsenal con cinco armas colgadas en fila en una pared de bronce, y un haz de luz cian que las recorre de izquierda a derecha.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) sigue el haz con el dedo.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) toma notas en una libreta cerrada, apoyada en la rodilla.
- Gheco (gecko de luz cian con antiparras, chiquito) montado sobre el haz de luz.

### Micro-misión R02-N08-P3 · Los escudos partidos

```meta
lugar: El arsenal del muslo
personajes: Nova, Gheco
criatura: orc
carta: Words | cada elemento ocupa 2 cajones · avanzar con add si, 2 · inc si lee medio y medio
recompensa: xp 15, oro 15
```

#### Escena
En el arsenal también hay escudos, con su resistencia guardada en **cajones dobles**: 6, 9 y 4. Nova suma las tres y el Gólem dice un número rarísimo. Un orco, del otro lado del arreglo, se relame.

#### Gheco sugiere
Los escudos son **words**: cada uno ocupa 2 cajones. Con `inc si`, SI avanza medio escudo y lee pedazos mezclados (y hasta se sale del arreglo). Hay que avanzar de a **2**.

#### Desafío
Ejecutá y mirá AX. Después arreglá el avance para que AX termine con la resistencia total: **19**.

#### Pasos
1. Los escudos son palabras, y cada uno ocupa 2 bytes.
2. Cambiá `inc si` por `add si, 2`.
3. Tocá **Ejecutar**. AX tiene que quedar en 19.

#### Código inicial
```asm
.model small
.stack 100h
.data
escudos dw 6, 9, 4
.code
main proc
    mov ax, @data
    mov ds, ax

    mov ax, 0
    lea si, escudos
    mov cx, 3
sumar:
    add ax, [si]
    inc si
    loop sumar

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
AX = 19
```

#### Solución
```asm
.model small
.stack 100h
.data
escudos dw 6, 9, 4
.code
main proc
    mov ax, @data
    mov ds, ax

    mov ax, 0
    lea si, escudos
    mov cx, 3
sumar:
    add ax, [si]
    add si, 2
    loop sumar

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Diecinueve de resistencia, justos. El orco se queda sin cajones ajenos para morder y se va.

#### Imagen
- Tres escudos redondos de bronce colgados en fila, cada uno ocupando dos cajones de una pared.
- Un orco robusto asomándose al final de la fila, con cara de hambre.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) salta de escudo en escudo, de a dos cajones.
- Gheco (gecko de luz cian con antiparras, chiquito) se aferra a su espalda.

### Micro-misión R02-N08-P4 · Afilar todas

```meta
lugar: El arsenal del muslo
personajes: Nova, Gheco
criatura: goblin
carta: inc byte ptr [si] | [si] no tiene tamaño · byte ptr aclara que es un cajón
recompensa: xp 15, oro 15
```

#### Escena
Kira afila las cinco armas: cada una gana **1** de daño. Nova escribe `inc [si]` dentro del bucle y un goblin protesta: *«Instruction operand must have size»*.

#### Gheco sugiere
`[si]` es un cajón… ¿o dos? El Gólem no lo sabe. Con `byte ptr [si]` le aclarás que es uno.

#### Desafío
Tocá **Ejecutar** para ver al goblin. Después arreglá la orden para que cada daño suba 1.

#### Pasos
1. `inc [si]` no dice si es un byte o una palabra.
2. Cambialo por `inc byte ptr [si]`.
3. Tocá **Ejecutar** y mirá los daños en el tablero.

#### Código inicial
```asm
.model small
.stack 100h
.data
danio db 3, 5, 2, 7, 4
.code
main proc
    mov ax, @data
    mov ds, ax

    lea si, danio
    mov cx, 5
afilar:
    inc [si]
    inc si
    loop afilar

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
[danio] = 4
[danio+2] = 3
[danio+4] = 5
```

#### Solución
```asm
.model small
.stack 100h
.data
danio db 3, 5, 2, 7, 4
.code
main proc
    mov ax, @data
    mov ds, ax

    lea si, danio
    mov cx, 5
afilar:
    inc byte ptr [si]
    inc si
    loop afilar

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Las cinco armas brillan, afiladas. El goblin se lleva una piedra de afilar de recuerdo, sin que nadie lo vea.

#### Imagen
- Cinco armas brillando en fila después de ser afiladas, con chispitas cian en los filos.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) pasa una piedra de afilar por la espada.
- Un goblin verde y flaco se escapa de puntillas con otra piedra de afilar bajo el brazo.
- Gheco (gecko de luz cian con antiparras, chiquito) señala al goblin, indignado.

### Micro-misión R02-N08-P5 · Al revés

```meta
lugar: El arsenal del muslo
personajes: Nova, Gheco
carta: Recorrer al revés | SI empieza en el último (n - 1) · dec si en cada vuelta
recompensa: xp 15, oro 15
```

#### Escena
Para devolver las armas a su lugar, Kira quiere recorrer el arsenal **desde la última hasta la primera**.

#### Gheco sugiere
Hay 5 armas, así que la última está en el índice **4**. Empezá SI ahí, mostrá `armas[si]` y **bajá** SI en cada vuelta.

#### Desafío
Completá el índice inicial y la orden que lo hace bajar, para que el ojo muestre `DLBAE`.

#### Pasos
1. Hay dos `___`.
2. En `mov si, ___` va el último lugar, `4`.
3. En `___ si` va `dec`, para que baje.
4. Tocá **Ejecutar**. Tiene que salir `DLBAE`.

#### Código inicial
```asm
.model small
.stack 100h
.data
armas db 'E', 'A', 'B', 'L', 'D'
.code
main proc
    mov ax, @data
    mov ds, ax

    mov si, ___
    mov cx, 5
ver:
    mov dl, armas[si]
    mov ah, 02h
    int 21h
    ___ si
    loop ver

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
DLBAE
```

#### Solución
```asm
.model small
.stack 100h
.data
armas db 'E', 'A', 'B', 'L', 'D'
.code
main proc
    mov ax, @data
    mov ds, ax

    mov si, 4
    mov cx, 5
ver:
    mov dl, armas[si]
    mov ah, 02h
    int 21h
    dec si
    loop ver

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Daga, lanza, bastón, arco, espada: cada una vuelve a su gancho, en orden inverso. Gheco aplaude la prolijidad.

#### Imagen
- Un arsenal con cinco ganchos en una pared de bronce y armas volviendo a colgarse de derecha a izquierda.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) cuelga la espada en el primer gancho.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) le alcanza el arma siguiente.
- Gheco (gecko de luz cian con antiparras, chiquito) aplaude desde un gancho.

### Micro-misión R02-N08-P6 · La más débil

```meta
lugar: El arsenal del muslo
personajes: Nova, Gheco, Kira
carta: Mínimo | el primero es el mínimo provisorio · si alguno es menor (jb), se guarda él y su posición
recompensa: xp 20, oro 20
```

#### Escena
Por fin, la pregunta de Kira: ¿cuál es el arma **más débil**? El ojo tiene que mostrar su inicial y su daño.

#### Gheco sugiere
Guardá en BL el **daño mínimo** y en DI su **posición**. Empezá con el primero (BL = `danio[0]`, DI = 0). Recorré con SI desde 1: si `danio[si]` es **menor** que BL (`jb`), actualizá BL y DI. Al final, la letra es `armas[di]`.

#### Desafío
Escribí las órdenes desde cero, donde dice `; tus órdenes`, para que el ojo diga `Mas debil: B 2`.

#### Pasos
1. Borrá `; tus órdenes`. Arrancá con la primera: `mov bl, danio` y `mov di, 0`. Seguí desde la segunda: `mov si, 1` y `mov cx, 4`.
2. `buscar:` → `mov al, danio[si]`, `cmp al, bl` y `jae no_menor`. Si es menor: `mov bl, al` y `mov di, si`.
3. `no_menor:` → `inc si` y `loop buscar`.
4. Mostrá la letra: `mov dl, armas[di]`, `mov ah, 02h` e `int 21h`. Un espacio: `mov dl, ' '` e `int 21h`.
5. El daño: `mov dl, bl`, `add dl, '0'` e `int 21h`.
6. Tocá **Ejecutar**. Tiene que salir `Mas debil: B 2`.

#### Código inicial
```asm
.model small
.stack 100h
.data
armas  db 'E', 'A', 'B', 'L', 'D'
danio  db 3, 5, 2, 7, 4
titulo db 'Mas debil: $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, titulo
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
Mas debil: B 2
```

#### Estado esperado
```
BL = 2
DI = 2
```

#### Solución
```asm
.model small
.stack 100h
.data
armas  db 'E', 'A', 'B', 'L', 'D'
danio  db 3, 5, 2, 7, 4
titulo db 'Mas debil: $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, titulo
    mov ah, 09h
    int 21h

    mov bl, danio
    mov di, 0
    mov si, 1
    mov cx, 4
buscar:
    mov al, danio[si]
    cmp al, bl
    jae no_menor
    mov bl, al
    mov di, si
no_menor:
    inc si
    loop buscar

    mov dl, armas[di]
    mov ah, 02h
    int 21h
    mov dl, ' '
    int 21h
    mov dl, bl
    add dl, '0'
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
«Mas debil: B 2». El bastón. Kira lo deja colgado y elige la lanza. Y en ese momento, desde la cadera, se oye un rugido: alguien está **dando vuelta** todos los interruptores del Gólem.

#### Imagen
- Un bastón de madera sencillo colgado solo en una pared de bronce, mientras una lanza brillante es descolgada.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) empuña la lanza, mirando hacia arriba, alerta.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) mira hacia el mismo lado, asustada.
- Gheco (gecko de luz cian con antiparras, chiquito) con la cola erizada.

### Prueba del sello

#### En `danio db 3, 5, 2, 7, 4`, ¿qué hay en `danio[2]`?
Un 2: el tercer elemento (el primero es el índice 0).

#### ¿Cuánto avanza SI en un arreglo de words?
De a 2 (`add si, 2`), porque cada elemento ocupa dos cajones.

#### ¿Qué palancas pueden ir entre corchetes?
BX, SI, DI y BP.

#### En una matriz de 3 × 4, ¿dónde está el elemento de la fila 2, columna 1?
En `mapa + 2 * 4 + 1`, es decir `mapa + 9`.

## R02-N09 · Jefe: el Ogro de las Banderas

```meta
tipo: jefe
criatura: ogre
padre: R02-N08
precio: 0
insignia: Sello del Ogro
insignia_descripcion: Venciste al Ogro de las Banderas: decidís y repetís sin que nadie te dé vuelta los interruptores.
usa: prog.condicionales, prog.bucles, col.arrays, maq.saltos, maq.banderas
temas: cal.depuracion
```

### Crónica

En la cadera del Gólem, sentado sobre el tablero de los interruptores, hay un ogro enorme: el **Ogro de las Banderas**. No rompe nada. No grita. Solo da vuelta un interruptor acá y otro allá, y espera.

—El programa corre —dice Gheco en voz baja—. Pero hace otra cosa. Así trabajan los ogros.

{mentor} habla despacio: —Para pararme sobre mis piernas necesito que cada decisión y cada vuelta sean exactas. Si él me cambia un interruptor, me caigo.

### Objetivos

Vencer al jefe de la rama: encontrar **errores de lógica** (los que no dan ningún mensaje) siguiendo el programa
**paso a paso** y mirando los interruptores; y armar programas que combinen decisiones, bucles y arreglos.

### Antes de empezar

Toda la rama: comparar y saltar, if/else, rangos, con signo y sin signo, `loop`, mientras y hasta que, bits y
arreglos.

### Explicación

#### Cómo se caza un ogro
Un ogro no deja mensaje: el programa termina, pero el resultado está mal. El método:

1. **Ejecutá paso a paso** y mirá la flechita: ¿entra donde esperabas? ¿salta donde esperabas?
2. **Mirá los interruptores** justo antes de cada salto: ¿son los del `cmp` que vos pensás, o algo los cambió en el
   medio?
3. **Probá los bordes**: el primero, el último, el cero, el negativo.
4. **Cambiá una sola cosa** por vez y volvé a ejecutar.

#### Los ogros más comunes de esta rama
| Ogro | Pista |
|---|---|
| Las banderas pisadas | entre el `cmp` y el salto hay un `inc`, `dec`, `add` o `sub` |
| El signo equivocado | `ja`/`jb` con números negativos (o `jg`/`jl` con cantidades) |
| Uno de más o de menos | `ja` donde iba `jae`, o CX con un número equivocado |
| CX pisado | un `mov cx` o `loop` adentro del cuerpo de otro `loop` |

> **Puente con otras lenguas.** El «paso a paso» del tablero es el **depurador** de cualquier entorno (el *debugger*
> de VS Code, de PyCharm, `gdb` en C): se ejecuta de a una línea mirando cómo cambian las variables. Es la
> herramienta más poderosa para cazar ogros en cualquier lenguaje.

### Código de ejemplo

```asm
.model small
.stack 100h
.data
ventas  dw 4, 7, 6, 2, 9, 5, 8
t_dias  db 'Dias de mas de 5: $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, t_dias
    mov ah, 09h
    int 21h

    mov bl, 0
    lea si, ventas
    mov cx, 7
contar:
    cmp word ptr [si], 5
    jbe no_cuenta
    inc bl
no_cuenta:
    add si, 2
    loop contar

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

### Salida esperada

```
Dias de mas de 5: 4
```

### ¿Para qué sirve?

Los errores de lógica son los más caros de cualquier programa: el código corre, nadie se entera, y el resultado
está mal. Aprender a buscarlos con método (paso a paso, mirando el estado, probando los bordes) es lo que separa
a un programador que adivina de uno que encuentra.

### Errores habituales

**Ogro: las banderas pisadas.** Si hay un `inc` entre el `cmp` y el salto, el salto mira el `inc`, no el `cmp`.

**Ogro: el signo equivocado.** Si usás `jb` para contar temperaturas bajo cero, −2 (`FEh`) no es menor que 0 sin signo.

**Ogro: CX pisado.** Un `mov cx` adentro de un bucle con `loop` lo reinicia en cada vuelta.

### Micro-misión R02-N09-P1 · El interruptor pisado

```meta
lugar: La cadera del Gólem
personajes: Nova, Gheco
criatura: ogre
carta: Banderas pisadas | entre el cmp y el salto no va ninguna cuenta · mov y lea sí pueden ir
recompensa: xp 20, oro 20
```

#### Escena
El Ogro de las Banderas se sienta al lado del primer programa: cuenta cuántas pociones hay **iguales a 3** en el estante. Hay dos, pero el Gólem dice otra cosa. El ogro sonríe.

#### Gheco sugiere
Ejecutá **paso a paso** y mirá ZF justo antes del `je`. El `inc si` está entre el `cmp` y el salto, y cambia los interruptores. Movelo a otro lugar del bucle.

#### Desafío
Ejecutá, mirá BL y encontrá al ogro. Arreglá el programa para que BL cuente bien: **2**.

#### Pasos
1. El `inc si` está entre el `cmp` y el `jne`, y cambia las banderas que mira el salto.
2. Sacalo de ahí y ponelo después de `no_es:`, antes del `loop`.
3. Tocá **Ejecutar**. BL tiene que quedar en 2.

#### Código inicial
```asm
.model small
.stack 100h
.data
estante db 3, 1, 3, 5
.code
main proc
    mov ax, @data
    mov ds, ax

    mov bl, 0
    mov si, 0
    mov cx, 4
contar:
    cmp estante[si], 3
    inc si
    jne no_es
    inc bl
no_es:
    loop contar

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
BL = 2
```

#### Solución
```asm
.model small
.stack 100h
.data
estante db 3, 1, 3, 5
.code
main proc
    mov ax, @data
    mov ds, ax

    mov bl, 0
    mov si, 0
    mov cx, 4
contar:
    cmp estante[si], 3
    jne no_es
    inc bl
no_es:
    inc si
    loop contar

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
El Ogro de las Banderas pierde la sonrisa. Da vuelta otro interruptor, más lejos, y espera.

#### Imagen
- Un ogro enorme y robusto sentado sobre un tablero de interruptores de bronce, con un dedo sobre uno, sonriendo con malicia.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) lo enfrenta con una lupa de luz cian en la mano.
- Gheco (gecko de luz cian con antiparras, chiquito) sobre el hombro de Nova, desafiante.

### Micro-misión R02-N09-P2 · Las noches heladas

```meta
lugar: La cadera del Gólem
personajes: Nova, Gheco
criatura: ogre
carta: Signo | temperaturas, saldos: jl y jg · cantidades y letras: jb y ja
recompensa: xp 20, oro 20
```

#### Escena
El segundo programa cuenta cuántas noches de la semana hizo **menos de 0** grados. Fueron tres, pero el Gólem dice cero. El ogro silba, mirando para otro lado.

#### Gheco sugiere
Las temperaturas pueden ser negativas. ¿Qué salto está usando para «menor»? Acordate: `jb` mira sin signo, y para él −2 es 254.

#### Desafío
Encontrá al ogro y arreglá el salto para que BL cuente bien: **3**.

#### Pasos
1. `jb` compara sin signo y no ve los negativos.
2. Cambialo por `jl  helada`.
3. Tocá **Ejecutar**. BL tiene que quedar en 3.

#### Código inicial
```asm
.model small
.stack 100h
.data
noches db 4, -2, 0, -5, 3, -1, 2
.code
main proc
    mov ax, @data
    mov ds, ax

    mov bl, 0
    mov si, 0
    mov cx, 7
contar:
    cmp noches[si], 0
    jb  helada
    jmp sigue
helada:
    inc bl
sigue:
    inc si
    loop contar

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
BL = 3
```

#### Solución
```asm
.model small
.stack 100h
.data
noches db 4, -2, 0, -5, 3, -1, 2
.code
main proc
    mov ax, @data
    mov ds, ax

    mov bl, 0
    mov si, 0
    mov cx, 7
contar:
    cmp noches[si], 0
    jl  helada
    jmp sigue
helada:
    inc bl
sigue:
    inc si
    loop contar

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Tres noches heladas. El ogro gruñe: ya no le quedan muchos interruptores para dar vuelta.

#### Imagen
- Una fila de siete termómetros de bronce chiquitos; tres con escarcha y la columna cian muy baja.
- El ogro enorme con los brazos cruzados, de mal humor.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) señala los tres termómetros con escarcha.
- Gheco (gecko de luz cian con antiparras, chiquito) con bufanda, tiritando.

### Micro-misión R02-N09-P3 · La muralla que no crece

```meta
lugar: La cadera del Gólem
personajes: Nova, Gheco
criatura: ogre
carta: CX pisado | un loop adentro de otro loop comparte CX · el de afuera cuenta con otra palanca
recompensa: xp 20, oro 20
```

#### Escena
El tercer programa tendría que levantar una muralla de **2** filas de **3** ladrillos, pero el Gólem se queda dando vueltas para siempre. El ogro se estira, cómodo: este truco le encanta.

#### Gheco sugiere
Los dos bucles usan `loop`, y los dos cuentan con CX. Cuando termina el de adentro, CX vale 0, y el `loop filas` lo pasa a 65535… La fila de afuera tiene que contar con **otra palanca**, con `dec` y `jnz`.

#### Desafío
Tocá **Ejecutar** y mirá el aviso. Después arreglá el bucle de afuera para que use BL y la muralla salga bien.

#### Pasos
1. El bucle de adentro también usa CX y pisa la cuenta de las filas.
2. Contá las filas con BL. Para eso, cambiá `mov cx, 2` por `mov bl, 2`.
3. Al final, cambiá `loop filas` por `dec bl` y `jnz filas`.
4. Tocá **Ejecutar**. Tienen que salir dos filas de `###`.

#### Código inicial
```asm
.model small
.stack 100h
.data
salto db 13, 10, '$'
.code
main proc
    mov ax, @data
    mov ds, ax

    mov cx, 2
filas:
    mov cx, 3
ladrillos:
    mov dl, '#'
    mov ah, 02h
    int 21h
    loop ladrillos
    lea dx, salto
    mov ah, 09h
    int 21h
    loop filas

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
###
###
```

#### Solución
```asm
.model small
.stack 100h
.data
salto db 13, 10, '$'
.code
main proc
    mov ax, @data
    mov ds, ax

    mov bl, 2
filas:
    mov cx, 3
ladrillos:
    mov dl, '#'
    mov ah, 02h
    int 21h
    loop ladrillos
    lea dx, salto
    mov ah, 09h
    int 21h
    dec bl
    jnz filas

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Dos filas de tres. El ogro se pone de pie, furioso: es la primera vez que alguien le gana tres veces seguidas.

#### Imagen
- Una muralla chica de ladrillos de bronce, dos filas de tres, perfecta.
- El ogro enorme poniéndose de pie, furioso, con los puños cerrados.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) parada detrás de la muralla, firme.
- Gheco (gecko de luz cian con antiparras, chiquito) se esconde detrás de un ladrillo.

### Micro-misión R02-N09-P4 · La suma de la piedra

```meta
lugar: La cadera del Gólem
personajes: Nova, Gheco, Kira, Axón
criatura: ogre
carta: Todo junto | hasta que '.' · validar el rango · acumular · par o impar con test · dos cifras
recompensa: xp 30, oro 30
item: Interruptor del Ogro
```

#### Escena
El ogro juega su última carta: una **piedra** con un acertijo. —Te dicto números y letras mezclados, hasta un punto. Sumá **solo los dígitos**, decime la suma y si es **par** o **impar**. Si te equivocás, me quedo con tus piernas.

Kira se pone al lado de Nova. —Yo te dicto —le dice—. Vos no te equivoques.

#### Gheco sugiere
Es un «hasta que» con la `01h` hasta el `'.'`. Adentro, si la tecla es un dígito (entre `'0'` y `'9'`), restale `'0'` y sumala a BL; si no, ignorala. Al final, mostrá BL en dos cifras (guardá antes una copia, porque el `div` la rompe) y usá `test` con el bit 0 para elegir «par» o «impar».

#### Desafío
Escribí las órdenes desde cero, donde dice `; tus órdenes`. Kira va a dictar `3`, `x`, `5`, `8` y `.`.

#### Pasos
1. Borrá `; tus órdenes`. `leer:` → `mov ah, 01h` e `int 21h`. Si `cmp al, '.'`, `je  listo`.
2. Si no es dígito, volvé a leer: `cmp al, '0'`, `jb  leer`, `cmp al, '9'` y `ja  leer`.
3. `sub al, '0'`, `add bl, al` y `jmp leer`.
4. `listo:` → mostrá `t_suma` con `lea dx, t_suma`, `mov ah, 09h` e `int 21h`. Guardá una copia: `mov bh, bl`.
5. Separá y mostrá los dos dígitos como en la feria: `mov al, bl`, `mov ah, 0`, `mov bl, 10`, `div bl`, `mov cx, ax`, y `mov dl, cl`/`mov dl, ch` con `add dl, '0'` y `int 21h`.
6. `test bh, 1` y `jz  es_par`. Si es impar, `lea dx, t_impar` y `jmp mostrar`. `es_par:` → `lea dx, t_par`. `mostrar:` → `mov ah, 09h` e `int 21h`.
7. Tocá **Ejecutar**. Tiene que salir `Suma: 16, par.`

#### Código inicial
```asm
.model small
.stack 100h
.data
t_suma  db 13, 10, 'Suma: $'
t_par   db ', par.$'
t_impar db ', impar.$'
.code
main proc
    mov ax, @data
    mov ds, ax

    mov bl, 0
    ; tus órdenes

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Entrada
```
3
x
5
8
.
```

#### Salida esperada
```
3x58.
Suma: 16, par.
```

#### Solución
```asm
.model small
.stack 100h
.data
t_suma  db 13, 10, 'Suma: $'
t_par   db ', par.$'
t_impar db ', impar.$'
.code
main proc
    mov ax, @data
    mov ds, ax

    mov bl, 0
leer:
    mov ah, 01h
    int 21h
    cmp al, '.'
    je  listo
    cmp al, '0'
    jb  leer
    cmp al, '9'
    ja  leer
    sub al, '0'
    add bl, al
    jmp leer
listo:

    lea dx, t_suma
    mov ah, 09h
    int 21h
    mov bh, bl           ; una copia para el par o impar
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

    test bh, 1
    jz  es_par
    lea dx, t_impar
    jmp mostrar
es_par:
    lea dx, t_par
mostrar:
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
«Suma: 16, par.» La piedra se parte en dos. El Ogro de las Banderas se queda mirando los pedazos un rato largo, y después, por primera vez, se ríe de verdad: una carcajada enorme, sin malicia. —Bien jugado, chispita —dice, y se va caminando por el pasillo de las compuertas.

Entonces el Gólem tiembla de pies a cabeza. Las rodillas se doblan, los pies se apoyan, la cintura gira… y {mentor} **se pone de pie**. Desde arriba, en las Forjas, se oyen gritos de asombro.

—Todavía no camino —dice el Gólem—. Para caminar tengo que acordarme de **dónde estaba** a cada paso.

#### Imagen
- Un gólem de bronce gigante poniéndose de pie por primera vez en una caverna enorme, con polvo y piedras cayendo de sus hombros.
- En su pecho abierto se ve una lucecita cian: Nova, adentro.
- Abajo, un ogro enorme se aleja riendo, de espaldas.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) y Gheco (gecko de luz cian con antiparras, chiquito) miran hacia arriba, boquiabiertos, desde el piso.

### Prueba del sello

#### ¿Qué es un error de lógica y cómo se encuentra?
Un programa que corre pero da otro resultado. Se encuentra ejecutando paso a paso, mirando registros e interruptores y probando los bordes.

#### ¿Qué pasa si se pone un `inc` entre un `cmp` y su salto?
El salto mira los interruptores del `inc`, no los del `cmp`.

#### ¿Con qué salto se cuentan las temperaturas bajo cero?
Con `jl` (menor con signo).

#### ¿Por qué el bucle de afuera no puede usar `loop` si el de adentro también lo usa?
Porque comparten CX: el de adentro lo deja en 0 y rompe la cuenta del de afuera.

## R02-N10 · Cuentas con signo y números grandes: `imul`, `idiv`, `cbw`, `cwd`, `adc` y `sbb`

```meta
tipo: extra
criatura: ogre
padre: R02-N04
precio: 0
temas: maq.banderas, maq.numeracion, prog.operadores
```

### Crónica

Kira baja a la bóveda del Gólem con las cuentas del Gremio de las Forjas. Trae deudas para repartir y un tesoro para sumar. —Las deudas son números negativos —dice—, y el tesoro es tan grande que no entra en ninguna palanca.

—`mul` y `div` no entienden de deudas —advierte Gheco—. Y una palanca llega hasta 65535. Vamos a necesitar órdenes nuevas.

### Objetivos

Multiplicar y dividir **con signo** con `imul` e `idiv`; preparar el dividendo con `cbw` (de byte a word) y
`cwd` (de word a DX:AX) sin perder el signo; y sumar y restar números de **32 bits** repartidos en dos palancas
con `adc` y `sbb`.

### Antes de empezar

- `mul` y `div` (Las cuentas del Gólem).
- El byte con dos lecturas, `jg`/`jl` y la bandera OF (Con signo y sin signo).
- CF, el acarreo (Las cuentas del Gólem).

### Explicación

#### `imul` e `idiv`: `mul` y `div` con signo
`mul` y `div` leen los números **sin signo**, así que para ellos `−7` (`F9h`) es 249. Sus primos con **i** (*integer*, entero con signo) sí los leen con signo:

```asm
mov al, -7
mov bl, 3
mul bl           ; AX = 249 × 3 = 747 (02EBh): mal, si era una deuda
imul bl          ; AX = −7 × 3 = −21 (FFEBh): bien
```

Usan las mismas palancas que `mul` y `div`:

| Orden | Byte | Word |
|---|---|---|
| `imul fuente` | AX = AL × fuente | DX:AX = AX × fuente |
| `idiv fuente` | AL = AX ÷ fuente, AH = resto | AX = DX:AX ÷ fuente, DX = resto |

#### `cbw` y `cwd`: estirar sin perder el signo
`idiv bl` divide **AX entero**. Si AL tiene −7 (`F9h`) y ponés `mov ah, 0`, AX queda en `00F9h`, que es **249**, y el Gólem termina dividiendo otro número. Para que AX sea −7 (`FFF9h`), AH tiene que llenarse con **unos** cuando AL es negativo,
y con ceros cuando es positivo. Eso es lo que hace **`cbw`** (*convert byte to word*): estira AL hasta AX y copia el signo.

`cwd` (*convert word to double word*) hace lo mismo un piso más arriba: estira AX hasta **DX:AX**, para un
`idiv` de 16 bits.

| Antes de… | Sin signo | Con signo |
|---|---|---|
| dividir AX por un byte | `mov ah, 0` + `div` | `cbw` + `idiv` |
| dividir DX:AX por un word | `mov dx, 0` + `div` | `cwd` + `idiv` |

#### El resto con signo
`idiv` corta el cociente **hacia el cero**. Por eso −7 ÷ 2 da **−3**, y el resto se queda con el signo del dividendo:
**−1** (porque −3 × 2 − 1 = −7).

#### Números que no entran: `adc` y `sbb`
Una palanca llega hasta 65535. Para números más grandes se usan **dos**: DX guarda la parte alta y AX la baja (DX:AX, igual que deja `mul`). Para sumar dos números así, primero se suman las partes bajas con `add`, y si se pasan, se prende **CF**. Después se suman las altas con **`adc`** (*add with carry*), que además suma ese CF. Es el «me llevo uno» de la escuela.

```asm
add ax, bx       ; las partes bajas (CF = 1 si se pasaron)
adc dx, cx       ; las altas, más el 1 que me llevé
```

Para restar es igual: `sub` para las bajas y **`sbb`** (*subtract with borrow*) para las altas, que además resta el «pedí prestado».

> **Puente con otras lenguas.** `imul` e `idiv` son el `*` y el `/` de C con `int`; `mul` y `div`, con
> `unsigned`. C y Java también cortan hacia el cero: `-7 / 2` da `-3` y `-7 % 2` da `-1`. Python no: `-7 // 2`
> da `-4` y `-7 % 2` da `1` (redondea hacia abajo). `cbw` es lo que hace C cuando pasás un `signed char` a
> `int`. Y `adc` es como suma un `long` de 32 bits un compilador de 16 bits; los enteros sin límite de Python
> hacen exactamente esto, word por word, todas las veces que haga falta.

### Código de ejemplo

```asm
.model small
.stack 100h
.data
t1 db '-7 x 3 = $'
t2 db 13, 10, '-7 / 2 = $'
t3 db ', resto $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, t1
    mov ah, 09h
    int 21h
    mov al, -7
    mov bl, 3
    imul bl            ; AX = -21 (FFEBh)
    neg ax             ; 21, para mostrar las cifras
    mov bl, 10
    div bl             ; AL = 2, AH = 1
    mov cx, ax         ; CL = 2, CH = 1
    mov ah, 02h
    mov dl, '-'
    int 21h
    mov dl, cl
    add dl, '0'
    int 21h
    mov dl, ch
    add dl, '0'
    int 21h

    lea dx, t2
    mov ah, 09h
    int 21h
    mov al, -7
    cbw                ; AX = FFF9h: -7 en 16 bits
    mov bl, 2
    idiv bl            ; AL = -3 (cociente), AH = -1 (resto)
    mov cx, ax
    mov ah, 02h
    mov dl, '-'
    int 21h
    neg cl
    mov dl, cl
    add dl, '0'
    int 21h
    lea dx, t3
    mov ah, 09h
    int 21h
    mov ah, 02h
    mov dl, '-'
    int 21h
    neg ch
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
-7 x 3 = -21
-7 / 2 = -3, resto -1
```

### ¿Para qué sirve?

Todo lo que puede ser negativo (saldos, temperaturas, coordenadas de un juego) se multiplica y divide con signo.
Y los números de más de 16 bits están en todos lados: en una compu de 16 bits, un `long` de C, la fecha en
segundos o el tamaño de un archivo se sumaban así, con `add` y `adc`. Hoy los procesadores tienen palancas más
grandes, pero los números enormes (las claves de la criptografía) se siguen sumando con acarreo, de a pedazos.

### Errores habituales

**Ogro: `mul` con una deuda.** `mul` lee −7 como 249, y el resultado sale enorme y positivo. Para multiplicar con signo se usa `imul`.

**Ogro: `mov ah, 0` antes de `idiv`.** Si AL es negativo, AX deja de ser el mismo número. Antes de `idiv bl` va `cbw`.

**Ogro: el `cwd` que falta.** Si DX tiene basura (o un 0 con AX negativo), `idiv bx` divide otro número. A veces el cociente no entra y el Gólem se detiene con *«Divide overflow»*.

**Ogro: `add` donde iba `adc`.** Si las partes altas se suman con `add`, se pierde el «me llevo uno» y el resultado queda 65536 por debajo.

**Goblin: `cbw` con operandos.** `cbw al` no existe. `cbw` y `cwd` no llevan operandos: siempre trabajan con AL, AX y DX.

### Micro-misión R02-N10-P1 · La deuda que se triplica

```meta
lugar: La bóveda del Gólem
personajes: Nova, Gheco, Kira
criatura: ogre
carta: imul | mul CON signo · AX = AL × fuente · mul lee -7 como 249
recompensa: xp 15, oro 15
```

#### Escena
Gheco le debe **7** chispas al Gremio, y por cada día de atraso la deuda se triplica. Nova multiplica con `mul` y un ogro aparece contento: según el Gólem, ¡el Gremio le debe 747 chispas a Gheco!

#### Gheco sugiere
La deuda es **−7**, que en un byte se guarda como `F9h`. `mul` no sabe de signos, así que lee 249, y 249 × 3 = 747 (`02EBh`).

**`imul`** es `mul` **con signo**: lee −7 y da −21, que en AX es `FFEBh`. Usa las mismas palancas: el otro factor va en AL y el resultado queda en AX.

#### Desafío
Tocá **Ejecutar** y mirá AX en el tablero (`02EBh`). Después cambiá la orden para que AX quede en **−21** (`FFEBh`).

#### Pasos
1. `mul` multiplica sin signo y toma −7 como 249.
2. Cambiá `mul bl` por `imul bl`, que entiende el signo.
3. Tocá **Ejecutar**. AX tiene que quedar en `FFEBh`.

#### Código inicial
```asm
.model small
.stack 100h
.data
deuda db -7
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, deuda
    mov bl, 3
    mul bl

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
AX = FFEBh
```

#### Solución
```asm
.model small
.stack 100h
.data
deuda db -7
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, deuda
    mov bl, 3
    imul bl

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
AX = `FFEBh`: −21. La deuda creció, pero en la dirección correcta. El ogro se va refunfuñando y Gheco, por primera vez, se alegra de deber algo bien calculado.

#### Imagen
- Una bóveda de bronce con pilas de monedas doradas lisas y una balanza grande de bronce.
- Un ogro grandote y torpe se aleja refunfuñando, con los brazos cruzados.
- Gheco (gecko de luz cian con antiparras, chiquito), sentado sobre una moneda, mira un papel enrollado larguísimo que le cuelga de las patitas.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) y Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) se miran con una sonrisa.

### Micro-misión R02-N10-P2 · Repartir una deuda

```meta
lugar: La bóveda del Gólem
personajes: Nova, Gheco
criatura: ogre
carta: cbw | estira AL hasta AX copiando el signo · antes de idiv · mov ah, 0 rompe los negativos
recompensa: xp 15, oro 15
```

#### Escena
Gheco y Nova deciden repartir la deuda de **−7** entre los dos. Nova divide con `idiv`, que entiende de signos… y el Gólem dice que a cada uno le toca **124**. El ogro vuelve corriendo.

#### Gheco sugiere
`idiv bl` divide **AX entero**, no solo AL. Con `mov ah, 0`, AX queda en `00F9h`, que es 249 y no −7.

Para que AX sea −7 (`FFF9h`), AH tiene que llenarse con **unos**, porque AL es negativo. **`cbw`** (*convert byte to word*) lo hace solo: si AL es negativo, AH = `FFh`; si es positivo, AH = 0. No lleva operandos.

#### Desafío
Tocá **Ejecutar** y mirá AL (`7Ch`, 124). Después reemplazá el `mov ah, 0` por `cbw`, para que AL quede en **−3** (`FDh`) y AH, el resto, en **−1** (`FFh`).

#### Pasos
1. `mov ah, 0` borra el signo de la deuda antes de dividir.
2. Cambialo por `cbw`, que copia el signo de AL a AH.
3. Tocá **Ejecutar**. AL tiene que quedar en `FDh` y AH en `FFh`.

#### Código inicial
```asm
.model small
.stack 100h
.data
deuda db -7
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, deuda
    mov ah, 0
    mov bl, 2
    idiv bl

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
AL = FDh
AH = FFh
```

#### Solución
```asm
.model small
.stack 100h
.data
deuda db -7
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, deuda
    cbw
    mov bl, 2
    idiv bl

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
−3 para cada uno, y sobra −1. —¿Y quién se queda con la chispa de deuda que sobra? —pregunta Gheco. Nova lo mira fijo. —Bueno, bueno —dice el gecko—. Yo.

#### Imagen
- Una balanza grande de bronce en una bóveda, con un papel enrollado en cada platillo, perfectamente equilibrada.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) sostiene un tercer papel enrollado, chiquito.
- Gheco (gecko de luz cian con antiparras, chiquito) levanta la pata, resignado, para quedarse con el papelito.
- Al fondo, un ogro grandote y torpe se va arrastrando los pies.

### Micro-misión R02-N10-P3 · La deuda del Gremio

```meta
lugar: La bóveda del Gólem
personajes: Nova, Gheco, Kira
criatura: ogre
carta: cwd | estira AX hasta DX:AX copiando el signo · antes de un idiv de 16 bits
recompensa: xp 15, oro 15
```

#### Escena
El Gremio entero debe **700** chispas, y la deuda se reparte entre **3** talleres. Es un número grande, así que va en un word y la división es de 16 bits, es decir, divide **DX:AX**.

#### Gheco sugiere
Con un word, `idiv bx` divide el número de 32 bits que forman **DX:AX**. Con `mov dx, 0` y AX = −700, DX:AX es un número positivo enorme.

**`cwd`** (*convert word to double word*) es el `cbw` de un piso más arriba: si AX es negativo, DX = `FFFFh`; si es positivo, DX = 0.

#### Desafío
Reemplazá el `mov dx, 0` por la orden que estira AX hasta DX:AX con su signo, para que AX quede en **−233** (`FF17h`) y DX, el resto, en **−1** (`FFFFh`).

#### Pasos
1. `mov dx, 0` borra el signo.
2. Cambialo por `cwd`, que estira AX hasta DX:AX con su signo.
3. Tocá **Ejecutar**. AX tiene que quedar en `FF17h` y DX en `FFFFh`.

#### Código inicial
```asm
.model small
.stack 100h
.data
deuda dw -700
.code
main proc
    mov ax, @data
    mov ds, ax

    mov ax, deuda
    mov dx, 0
    mov bx, 3
    idiv bx

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
AX = FF17h
DX = FFFFh
```

#### Solución
```asm
.model small
.stack 100h
.data
deuda dw -700
.code
main proc
    mov ax, @data
    mov ds, ax

    mov ax, deuda
    cwd
    mov bx, 3
    idiv bx

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
A cada taller le tocan −233, y sobra −1. Kira lo anota en su libreta. —Con un byte va `cbw`, y con un word, `cwd` —repasa Nova—. Siempre antes de `idiv`.

#### Imagen
- Tres yunques de bronce en fila en una bóveda, cada uno con una pila igual de monedas doradas lisas.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) anota en una libreta de cuero.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) reparte las monedas.
- Gheco (gecko de luz cian con antiparras, chiquito) sostiene una moneda sobrante, sin saber dónde ponerla.

### Micro-misión R02-N10-P4 · Me llevo uno

```meta
lugar: La bóveda del Gólem
personajes: Nova, Gheco, Axón
criatura: ogre
carta: adc | suma y además CF · para la parte alta de un número de 32 bits · el «me llevo uno»
recompensa: xp 15, oro 15
```

#### Escena
El tesoro del Gólem es tan grande que ocupa dos palancas: DX tiene la parte alta y AX la baja. Nova le suma una moneda… y el tesoro, en vez de crecer, se achica 65535 monedas.

#### Gheco sugiere
DX:AX vale `0001h:FFFFh` (131.071 monedas). `add ax, 1` hace que AX dé la vuelta (`0000h`) y prende **CF**, el «me llevo uno». Pero `add dx, 0` no lo mira, y ese uno se pierde.

**`adc`** (*add with carry*) suma lo que le pedís **más CF**, así que `adc dx, 0` suma el uno que se llevó la parte baja, como cuando sumás en columnas en la escuela.

#### Desafío
Cambiá la orden de la parte alta para que sume el acarreo y DX:AX quede en `0002h:0000h` (131.072 monedas).

#### Pasos
1. `add dx, 0` no suma el acarreo que dejó la parte baja.
2. Cambialo por `adc dx, 0`.
3. Tocá **Ejecutar**. DX tiene que quedar en 2 y AX en 0.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov dx, 1          ; parte alta
    mov ax, 0FFFFh     ; parte baja
    add ax, 1
    add dx, 0

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
DX = 2
AX = 0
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

    mov dx, 1          ; parte alta
    mov ax, 0FFFFh     ; parte baja
    add ax, 1
    adc dx, 0

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
DX vale 2 y AX, 0: son 131.072 monedas, una más que antes. {mentor} hace sonar algo en su pecho, como una risa. —Así sumaba yo los números grandes cuando era joven —dice—. De a pedazos, llevándome uno.

#### Imagen
- Dos pilas enormes de monedas doradas lisas en una bóveda de bronce, una muy alta y otra baja, con una sola moneda brillante pasando de una a la otra por el aire.
- Axón (gólem de bronce gigante con un único ojo redondo de cristal) mira desde arriba con el ojo brillando.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) acompaña la moneda con la mano.
- Gheco (gecko de luz cian con antiparras, chiquito) trepa a la pila alta.

### Micro-misión R02-N10-P5 · Pedir prestado

```meta
lugar: La bóveda del Gólem
personajes: Nova, Gheco
criatura: ogre
carta: sbb | resta y además CF · el «pedí prestado» para la parte alta · va después de sub
recompensa: xp 15, oro 15
```

#### Escena
Ahora hay que **pagar** una moneda del tesoro de 131.072 (`0002h:0000h`). La parte baja está en cero: va a tener que pedirle prestado a la alta.

#### Gheco sugiere
Con AX en 0, `sub ax, 1` da la vuelta hacia abajo (`FFFFh`) y prende **CF**, el «pedí prestado». La parte alta tiene que devolverlo, y para eso está **`sbb`** (*subtract with borrow*), que resta lo que le pedís **más CF**. Es el `adc` de las restas.

#### Desafío
Cambiá la orden de la parte alta para que reste el préstamo y DX:AX quede en `0001h:FFFFh` (131.071).

#### Pasos
1. `sub dx, 0` no resta el préstamo.
2. Cambialo por `sbb dx, 0`.
3. Tocá **Ejecutar**. DX tiene que quedar en 1 y AX en `FFFFh`.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov dx, 2          ; parte alta
    mov ax, 0          ; parte baja
    sub ax, 1
    sub dx, 0

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
DX = 1
AX = FFFFh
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

    mov dx, 2          ; parte alta
    mov ax, 0          ; parte baja
    sub ax, 1
    sbb dx, 0

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
DX:AX queda en `0001h:FFFFh`: el tesoro bajó exactamente una moneda. —`add` con `adc`, `sub` con `sbb` —dice Nova—. Siempre de a dos, y siempre la parte baja primero.

#### Imagen
- Una pila de monedas doradas lisas en una bóveda de bronce; una moneda se va flotando hacia afuera por una ventanilla de bronce.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) despide la moneda con la mano.
- Gheco (gecko de luz cian con antiparras, chiquito) la mira irse, triste.

### Micro-misión R02-N10-P6 · Dos tesoros

```meta
lugar: La bóveda del Gólem
personajes: Nova, Gheco, Kira
carta: Sumar 32 bits | add ax, bx (las bajas) · adc dx, cx (las altas + CF) · siempre en ese orden
recompensa: xp 20, oro 20
```

#### Escena
Kira trae el tesoro del Gremio para guardarlo junto al del Gólem. Cada uno tiene **70.000** monedas, y ninguno de los dos entra en una sola palanca. La suma, tampoco.

#### Gheco sugiere
En hexadecimal, 70.000 es `0001h:1170h`. El tesoro del Gólem está en DX:AX y el del Gremio en CX:BX. Sumá primero las partes **bajas** (AX con BX) y después las **altas** (DX con CX) **llevándote** el acarreo.

#### Desafío
Escribí las dos órdenes donde dice `; tus órdenes`, para que DX:AX quede con la suma, que es **140.000** (`0002h:22E0h`).

#### Pasos
1. Borrá `; tus órdenes`.
2. Sumá las partes bajas: `add ax, bx`.
3. Sumá las altas con el acarreo: `adc dx, cx`.
4. Tocá **Ejecutar**. DX tiene que quedar en 2 y AX en `22E0h`.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov dx, 1          ; el tesoro del Gólem: 70.000
    mov ax, 1170h
    mov cx, 1          ; el tesoro del Gremio: 70.000
    mov bx, 1170h
    ; tus órdenes

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
DX = 2
AX = 22E0h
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

    mov dx, 1          ; el tesoro del Gólem: 70.000
    mov ax, 1170h
    mov cx, 1          ; el tesoro del Gremio: 70.000
    mov bx, 1170h
    add ax, bx
    adc dx, cx

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
DX:AX queda en `0002h:22E0h`, o sea, 140.000 monedas. Kira silba. —Es más de lo que el Gremio vio junto en toda su historia. —Y entra en dos palancas —dice Nova—. Si hiciera falta, con `adc` sumaría en tres, o en diez.

#### Imagen
- Dos montañas de monedas doradas lisas juntándose en una sola, enorme, en una bóveda de bronce.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) vacía un cofre de madera sobre la montaña.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) flota arriba de la montaña, con los brazos abiertos.
- Gheco (gecko de luz cian con antiparras, chiquito) se zambulle entre las monedas.

### Prueba del sello

#### ¿Qué diferencia hay entre `mul` e `imul`?
`mul` lee los números sin signo; `imul`, con signo. Con −7, `mul` multiplica 249.

#### ¿Por qué hace falta `cbw` antes de `idiv bl`?
Porque `idiv bl` divide AX entero: `cbw` llena AH con el signo de AL. Con `mov ah, 0`, un negativo se vuelve positivo.

#### ¿Cuánto da −7 ÷ 2 con `idiv`? ¿Y el resto?
Cociente −3 y resto −1: corta hacia el cero, como C y Java (Python da −4 y 1).

#### ¿Para qué sirve `adc`?
Para sumar la parte alta de un número de dos palancas sumando también el acarreo (CF) que dejó la parte baja.

## R02-N11 · Ruedas de bits y tablas: `rol`, `ror`, `rcl`, `rcr` y `xlat`

```meta
tipo: extra
criatura: goblin
padre: R02-N08
precio: 0
temas: prog.bits, maq.numeracion
```

### Crónica

En la espalda del Gólem hay una puerta redonda con una cerradura de **ruedas**: ocho lucecitas en círculo que giran. Si una se cae por un lado, vuelve a entrar por el otro.

—`shl` no sirve acá —dice Nova—. Lo que se cae, se pierde.

—Para las ruedas hay órdenes que **giran** —responde {mentor}—. Y al lado de la puerta hay una tabla con los dieciséis dígitos del hexadecimal. Con las dos cosas, voy a poder mostrarte mis números como los veo yo.

### Objetivos

Girar los bits con `rol` y `ror` (sin perder ninguno), dar vuelta las dos mitades de un byte, correr un número
de 32 bits pasando el bit por CF con `rcl` y `rcr`, buscar en una tabla con `xlat`, y combinar todo para
**mostrar un número en hexadecimal**.

### Antes de empezar

- `shl`, `shr`, `and` y las máscaras (Bits y máscaras).
- Un arreglo y `lea bx, arreglo` (Arreglos e índices).
- `xchg` (Los cajones con nombre).

### Explicación

#### Girar en vez de correr
`shl` y `shr` corren los bits y el que se cae **se pierde** (solo queda en CF). `rol` (*rotate left*) y `ror`
(*rotate right*) los **giran**: el que se cae por un lado vuelve a entrar por el otro.

```asm
mov al, 10000001b
shl al, 1          ; AL = 00000010b: el 1 de la izquierda se perdió
mov al, 10000001b
rol al, 1          ; AL = 00000011b: el 1 de la izquierda entró por la derecha
```

Ocho `rol al, 1` dejan AL como estaba, porque es una rueda. Como con `shl`, para girar más de un lugar la cantidad va en **CL**: `mov cl, 3` y `rol al, cl`.

#### Las dos mitades de un byte
Cada dígito hexadecimal son **4 bits**. Girar un byte 4 lugares cambia de lugar sus dos dígitos: `3Ch` pasa a
`C3h`.

```asm
mov cl, 4
rol al, cl         ; AL = 3Ch  →  C3h
xchg ah, al        ; AX = 1234h  →  3412h: los dos bytes de un word
```

Para un word, los dos bytes se cambian con `xchg ah, al` (o con `rol ax, cl` y CL = 8).

#### Girar pasando por el acarreo: `rcl` y `rcr`
`rcl` (*rotate through carry left*) y `rcr` (*right*) giran una rueda de **9** bits: los 8 del byte más **CF**.
El bit que se cae va a CF, y lo que había en CF entra por el otro lado. Sirven para correr un número que ocupa
**dos palancas**: el bit que se cae de la parte baja pasa, por CF, a la parte alta.

```asm
shl ax, 1          ; DX:AX × 2: la parte baja; el bit de arriba cae en CF
rcl dx, 1          ; la parte alta, y el CF entra por la derecha
```

Para dividir por 2 es al revés: `shr dx, 1` y después `rcr ax, 1`. Es el mismo «me llevo uno» que `adc`, pero
para correr bits.

#### Buscar en una tabla: `xlat`
`xlat` (*translate*) reemplaza AL por el byte de una tabla que está en la posición AL. La tabla la señala **BX**:

```asm
hexa db '0123456789ABCDEF'
...
lea bx, hexa
mov al, 11
xlat               ; AL = hexa[11] = 'B'
```

Es lo mismo que `mov al, [bx + al]`, que el 8086 no deja escribir (AL no puede ir entre corchetes).

#### Mostrar en hexadecimal
Con las dos cosas juntas se muestra cualquier número dígito por dígito: girar 4 lugares para traer el dígito
de más a la izquierda a la derecha, quedarse con él (`and al, 0Fh`) y buscar su letra en la tabla.

> **Puente con otras lenguas.** C no tiene un operador de giro: se escribe `(x << 1) | (x >> 7)`, y C++20 trae
> `std::rotl` y `std::rotr` (que el compilador traduce a `rol` y `ror`). `xlat` es el clásico
> `"0123456789ABCDEF"[n]` de C, y mostrar en hexadecimal es lo que hacen por dentro `printf("%X")`, `hex()` de
> Python y `toString(16)` de JavaScript.

### Código de ejemplo

```asm
.model small
.stack 100h
.data
hexa   db '0123456789ABCDEF'
vida   dw 300
t_k    db 'Codigo de K: $'
t_vida db 13, 10, 'Vida: $'
.code
main proc
    mov ax, @data
    mov ds, ax
    lea bx, hexa

    lea dx, t_k
    mov ah, 09h
    int 21h
    mov ch, 'K'        ; 4Bh
    mov cl, 4
    mov al, ch
    shr al, cl         ; AL = 4: el dígito de la izquierda
    xlat               ; AL = '4'
    mov dl, al
    mov ah, 02h
    int 21h
    mov al, ch
    and al, 0Fh        ; AL = 0Bh: el de la derecha
    xlat               ; AL = 'B'
    mov dl, al
    mov ah, 02h
    int 21h

    lea dx, t_vida
    mov ah, 09h
    int 21h
    mov si, vida       ; 012Ch
    mov ch, 4          ; cuatro dígitos
digito:
    rol si, cl         ; trae el dígito de la izquierda a la derecha
    mov ax, si
    and al, 0Fh
    xlat
    mov dl, al
    mov ah, 02h
    int 21h
    dec ch
    jnz digito

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

### Salida esperada

```
Codigo de K: 4B
Vida: 012C
```

### ¿Para qué sirve?

Los depuradores, los editores hexadecimales y los mensajes de error de los sistemas muestran la memoria en
hexadecimal: alguien escribió esta misma rutina. Los giros están en la criptografía y en las funciones de *hash*
(SHA, MD5 giran bits todo el tiempo), en los generadores de números al azar y en la compresión. Y las tablas
como la de `xlat` son la forma más rápida de traducir: códigos de teclas, colores, letras de un alfabeto a otro.

### Errores habituales

**Goblin: girar más de un lugar con un número.** `rol al, 4` no existe en el 8086:
```
main.asm(9) : Error A2030: Instruction or register not accepted in current CPU mode
```
Se arregla con `mov cl, 4` y `rol al, cl`.

**Ogro: `xlat` sin la tabla en BX.** `xlat` siempre mira BX, así que si BX señala otra cosa, devuelve cualquier byte. Antes va `lea bx, hexa`.

**Ogro: CL compartido.** Si CL tiene la cantidad de giro, no lo uses también para contar vueltas con `loop` (usa CX). Contá con otra palanca (`dec ch` + `jnz`).

**Ogro: el dígito sin máscara.** Después de girar, AL tiene los dos dígitos, y sin `and al, 0Fh`, `xlat` busca en la posición 75 en vez de la 11.

### Micro-misión R02-N11-P1 · La rueda de la cerradura

```meta
lugar: La puerta de las ruedas
personajes: Nova, Gheco
carta: rol | gira a la izquierda · el bit que se cae entra por la derecha · shl lo pierde
recompensa: xp 15, oro 15
```

#### Escena
La cerradura tiene dos lucecitas prendidas, una en cada punta: `10000001b`. Para abrirla, la rueda tiene que girar un lugar a la izquierda. Nova usa `shl`… y una lucecita se apaga para siempre.

#### Gheco sugiere
`shl` corre los bits y el que se cae por la izquierda **se pierde**. **`rol`** (*rotate left*) los **gira**: el que se cae por la izquierda vuelve a entrar por la derecha. Con `rol al, 1`, `10000001b` pasa a `00000011b`.

#### Desafío
Tocá **Ejecutar** y mirá AL: vale `02h`, porque se perdió una luz. Después cambiá la orden para que AL quede en `03h`.

#### Pasos
1. `shl` tira el bit que sale por la izquierda.
2. Cambialo por `rol al, 1`, que lo hace entrar por la derecha.
3. Tocá **Ejecutar**. AL tiene que quedar en `03h`.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, 10000001b
    shl al, 1

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
AL = 03h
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

    mov al, 10000001b
    rol al, 1

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
La rueda gira un lugar y las dos luces siguen prendidas, ahora una al lado de la otra. Un engranaje de la puerta hace *clic*.

#### Imagen
- Una puerta redonda de bronce con una rueda de ocho lucecitas en círculo, dos encendidas una al lado de la otra, en una sala mecánica de bronce.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) gira la rueda con las dos manos.
- Gheco (gecko de luz cian con antiparras, chiquito) sigue el giro con la cabeza, colgado de un engranaje.

### Micro-misión R02-N11-P2 · Tres lugares

```meta
lugar: La puerta de las ruedas
personajes: Nova, Gheco
criatura: goblin
carta: ror con CL | ror al, cl · más de un lugar: la cantidad va en CL · ror al, 3 no existe en el 8086
recompensa: xp 15, oro 15
```

#### Escena
La segunda rueda tiene tres luces juntas a la derecha (`00000111b`) y hay que girarla **tres** lugares a la derecha. Nova escribe `ror al, 3` y un **goblin** se ríe desde la cerradura: *«Instruction or register not accepted in current CPU mode»*.

#### Gheco sugiere
**`ror`** (*rotate right*) gira a la derecha: lo que se cae por la derecha entra por la izquierda. Pero, igual que `shl`, en el 8086 solo gira **un** lugar con un número; para más, la cantidad va en **CL**:

```asm
mov cl, 3
ror al, cl
```

#### Desafío
Tocá **Ejecutar** para ver el error del goblin. Después arreglalo con CL, para que AL quede en `11100000b` (`E0h`).

#### Pasos
1. En el 8086, para girar más de un lugar la cantidad va en CL.
2. Cambiá `ror al, 3` por `mov cl, 3` y `ror al, cl`.
3. Tocá **Ejecutar**. AL tiene que quedar en `E0h`.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, 00000111b
    ror al, 3

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
AL = E0h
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

    mov al, 00000111b
    mov cl, 3
    ror al, cl

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Las tres luces dan la vuelta y aparecen del otro lado: `11100000b`. El goblin se cae de la cerradura por la sorpresa. Otro *clic*.

#### Imagen
- Una rueda de ocho lucecitas de bronce en una puerta redonda, con tres luces juntas girando con una estela cian.
- Un goblin verde y flaco cayéndose de espaldas desde el borde de la cerradura, sorprendido.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) señala la rueda, contenta.
- Gheco (gecko de luz cian con antiparras, chiquito) se ríe tapándose la boca.

### Micro-misión R02-N11-P3 · Las dos mitades

```meta
lugar: La puerta de las ruedas
personajes: Nova, Gheco, Axón
carta: Dar vuelta mitades | rol al, cl con CL = 4: 3Ch → C3h · xchg ah, al: 1234h → 3412h
recompensa: xp 15, oro 15
```

#### Escena
La tercera rueda muestra dos dígitos hexadecimales, `3C`, y para abrir tiene que mostrar `C3`. Al lado hay una cuarta, doble, que muestra `1234` y tiene que mostrar `3412`.

#### Gheco sugiere
Cada dígito hexadecimal son 4 bits. Si girás un byte **4** lugares, sus dos dígitos se cambian de lugar: `rol al, cl` con CL = 4.

Para un word es todavía más fácil: sus dos bytes son BH y BL. Para cambiarlos de lugar ya tenés una orden: `xchg bh, bl`.

#### Desafío
Completá las dos órdenes: la que gira AL para que quede en **C3h**, y la que deja BX en **3412h**.

#### Pasos
1. Hay dos `___`.
2. El primero gira las dos mitades de AL con `rol al, cl` (CL ya vale 4).
3. El segundo intercambia las dos mitades de BX con `xchg bh, bl`.
4. Tocá **Ejecutar**. AL tiene que quedar en `C3h` y BX en `3412h`.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, 3Ch
    mov cl, 4
    ___ al, cl

    mov bx, 1234h
    ___ bh, bl

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
AL = C3h
BX = 3412h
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

    mov al, 3Ch
    mov cl, 4
    rol al, cl

    mov bx, 1234h
    xchg bh, bl

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Las dos ruedas muestran lo que tenían que mostrar, y la puerta se entreabre. —`xchg` otra vez —dice Nova—. Sirve para mucho más que cambiar de mano.

#### Imagen
- Dos ruedas de bronce con lucecitas en una puerta redonda: una simple y una doble, con sus mitades intercambiándose de lugar en un destello cian.
- Axón (gólem de bronce gigante con un único ojo redondo de cristal) mira desde arriba, con el ojo brillando.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) empuja la puerta, que se entreabre con luz ámbar.
- Gheco (gecko de luz cian con antiparras, chiquito) en su hombro.

### Micro-misión R02-N11-P4 · La tabla de los dígitos

```meta
lugar: La puerta de las ruedas
personajes: Nova, Gheco
carta: xlat | AL = tabla[AL] · la tabla la señala BX · lea bx, tabla antes
recompensa: xp 15, oro 15
```

#### Escena
Al lado de la puerta hay una tabla de bronce con los dieciséis dígitos del hexadecimal en fila: `0123456789ABCDEF`. —Si quiero el dígito del 11 —piensa Nova—, cuento once lugares desde el principio.

#### Gheco sugiere
**`xlat`** hace exactamente eso: reemplaza AL por el byte que está en la posición AL de la tabla que señala **BX**.

```asm
lea bx, hexa
mov al, 11
xlat            ; AL = hexa[11] = 'B'
```

Es el `"0123456789ABCDEF"[11]` de C.

#### Desafío
Completá la orden que busca en la tabla, para que el ojo muestre **B**.

#### Pasos
1. Hay un `___` después de `mov al, 11`.
2. La orden que busca AL en la tabla que señala BX es `xlat`.
3. Tocá **Ejecutar**. Tiene que salir `B`.

#### Código inicial
```asm
.model small
.stack 100h
.data
hexa db '0123456789ABCDEF'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea bx, hexa
    mov al, 11
    ___

    mov dl, al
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
B
```

#### Estado esperado
```
DL = 'B'
```

#### Solución
```asm
.model small
.stack 100h
.data
hexa db '0123456789ABCDEF'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea bx, hexa
    mov al, 11
    xlat

    mov dl, al
    mov ah, 02h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Una **B** aparece en el ojo. Nova prueba con 15 y aparece una F; con 0, un 0. —La tabla traduce —dice—. Le doy un número y me devuelve su dígito.

#### Imagen
- Una tabla larga de bronce con dieciséis casilleros en fila, uno de ellos encendido con luz cian, al lado de una puerta redonda.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) cuenta los casilleros con el dedo.
- Gheco (gecko de luz cian con antiparras, chiquito) está sentado en el casillero encendido.

### Micro-misión R02-N11-P5 · El Gólem en hexadecimal

```meta
lugar: La puerta de las ruedas
personajes: Nova, Gheco, Axón
carta: Mostrar en hexadecimal | shr al, cl (CL = 4) = el dígito de la izquierda · and al, 0Fh = el de la derecha · xlat = su letra
recompensa: xp 20, oro 20
```

#### Escena
La puerta pide la contraseña final: el código de la letra **Z** en hexadecimal. {mentor} la sabe de memoria, pero quiere que Nova se la haga mostrar al ojo.

#### Gheco sugiere
`'Z'` es un byte con dos dígitos hexadecimales. Para mostrarlos:

1. **El de la izquierda:** copiá la letra en AL y corréla 4 lugares a la derecha (`shr al, cl`, con CL = 4). Buscá su letra con `xlat` y mostrala.
2. **El de la derecha:** copiá la letra otra vez en AL y quedate con los 4 bits de la derecha (`and al, 0Fh`). Buscala con `xlat` y mostrala.

Guardá la letra en CH, porque la `02h` cambia AL.

#### Desafío
Escribí las órdenes desde cero, donde dice `; tus órdenes`, para que el ojo muestre el código de la Z: **5A**.

#### Pasos
1. Borrá `; tus órdenes`. Para la cifra de arriba, `mov al, ch` y `shr al, cl` (CL vale 4).
2. Buscala en la tabla y mostrala: `xlat`, `mov dl, al`, `mov ah, 02h` e `int 21h`.
3. Para la cifra de abajo, `mov al, ch` y `and al, 0Fh`.
4. Y lo mismo que antes: `xlat`, `mov dl, al`, `mov ah, 02h` e `int 21h`.
5. Tocá **Ejecutar**. Tiene que salir `5A`.

#### Código inicial
```asm
.model small
.stack 100h
.data
hexa db '0123456789ABCDEF'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea bx, hexa
    mov ch, 'Z'
    mov cl, 4
    ; tus órdenes

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
5A
```

#### Solución
```asm
.model small
.stack 100h
.data
hexa db '0123456789ABCDEF'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea bx, hexa
    mov ch, 'Z'
    mov cl, 4
    mov al, ch
    shr al, cl
    xlat
    mov dl, al
    mov ah, 02h
    int 21h
    mov al, ch
    and al, 0Fh
    xlat
    mov dl, al
    mov ah, 02h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
«5A». La puerta redonda gira sobre sí misma y se abre del todo. Del otro lado, la espalda del Gólem está llena de números: todos en hexadecimal, y ahora Nova los puede leer. —Así me ves —le dice a {mentor}. —Así te veo —responde él.

#### Imagen
- Una puerta redonda de bronce abierta de par en par, con una pared llena de lucecitas y engranajes detrás, bañada de luz ámbar.
- Axón (gólem de bronce gigante con un único ojo redondo de cristal) inclina la cabeza, con el ojo brillando cálido.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) entra flotando por la puerta, maravillada.
- Gheco (gecko de luz cian con antiparras, chiquito) corre adelante, hacia la luz.

### Micro-misión R02-N11-P6 · La rueda de nueve

```meta
lugar: La puerta de las ruedas
personajes: Nova, Gheco, Axón
criatura: goblin
carta: rcl | gira 9 bits: el byte + CF · shl ax, 1 + rcl dx, 1 = DX:AX × 2 · rcr es al revés
recompensa: xp 20, oro 20
```

#### Escena
Del otro lado de la puerta hay un contador de pasos del Gólem tan grande que ocupa dos ruedas: DX tiene la parte alta y AX la baja. Hay que **duplicarlo**. Nova corre las dos ruedas con `shl`… y un goblin se queda con un bit en el bolsillo.

#### Gheco sugiere
DX:AX = `0001h:8000h`. `shl ax, 1` deja AX en 0, y el bit de arriba cae en **CF**. Pero `shl dx, 1` mete un **0** por la derecha, así que el bit que cayó de AX se pierde y DX queda en 2 en vez de 3.

**`rcl`** (*rotate through carry left*) gira pasando por CF: lo que había en CF entra por la derecha. Con `rcl dx, 1`, el bit que se cayó de AX llega a DX. Para dividir por 2 es al revés: `shr dx, 1` y `rcr ax, 1`.

#### Desafío
Tocá **Ejecutar** y mirá DX (`0002h`). Después cambiá la orden de la parte alta para que DX:AX quede en `0003h:0000h`, el doble.

#### Pasos
1. `shl dx, 1` no recibe el bit que salió de AX.
2. Cambialo por `rcl dx, 1`, que mete el acarreo por la derecha.
3. Tocá **Ejecutar**. DX tiene que quedar en 3 y AX en 0.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov dx, 1          ; parte alta
    mov ax, 8000h      ; parte baja
    shl ax, 1
    shl dx, 1

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
DX = 3
AX = 0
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

    mov dx, 1          ; parte alta
    mov ax, 8000h      ; parte baja
    shl ax, 1
    rcl dx, 1

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
DX:AX = `0003h:0000h`, el doble exacto. El goblin se revisa el bolsillo y está vacío: el bit pasó por CF y llegó a destino. —Una rueda de nueve —dice Nova—. La novena es el interruptor.

#### Imagen
- Dos ruedas de lucecitas de bronce una al lado de la otra en una pared mecánica, con una chispa cian saltando de la rueda de la derecha a la de la izquierda a través de una perilla en el medio.
- Un goblin verde y flaco revisándose los bolsillos vacíos, sorprendido.
- Axón (gólem de bronce gigante con un único ojo redondo de cristal) mira desde arriba con el ojo brillando.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) sigue la chispa con el dedo; Gheco (gecko de luz cian con antiparras, chiquito), en su hombro, aplaude.

### Prueba del sello

#### ¿Qué diferencia hay entre `shl` y `rol`?
`shl` pierde el bit que se cae; `rol` lo vuelve a meter por el otro lado.

#### ¿Cómo se gira AL tres lugares en el 8086?
Con `mov cl, 3` y `rol al, cl` (o `ror`), porque `rol al, 3` no existe.

#### ¿Qué hace `xlat`?
Reemplaza AL por el byte de la tabla que señala BX, en la posición AL.

#### ¿Cómo se cambian de lugar los dos bytes de AX?
Con `xchg ah, al`.

#### ¿Qué diferencia hay entre `rol` y `rcl`?
`rol` gira los 8 bits, y el que cae entra por el otro lado. `rcl` gira 9: el que cae va a CF y lo que había en CF entra. Sirve para correr números de dos palancas.

## R02-N12 · Las órdenes de fila: `lodsb`, `stosb`, `movsb`, `scasb`, `cmpsb` y `rep`

```meta
tipo: extra
criatura: goblin
padre: R02-N08
precio: 0
temas: col.arrays, prog.cadenas, maq.direcciones
```

### Crónica

En el brazo izquierdo del Gólem corren dos **cintas** de bronce, una al lado de la otra, cargadas de cajoncitos. Sobre cada cinta hay una mano mecánica: la de la izquierda **toma** de su cinta, la de la derecha **deja** en la suya. Y cada vez que una mano trabaja, su cinta avanza sola un lugar.

—Esto es un bucle que ya viene armado —dice Nova, fascinada.

—Son mis órdenes de **fila** —dice {mentor}—. Una sola orden, y la cinta se mueve sola.

### Objetivos

Recorrer, llenar, copiar, buscar y comparar filas de cajones con las órdenes de fila (`lodsb`, `stosb`, `movsb`,
`scasb`, `cmpsb`), repetirlas con `rep`, `repne` y `repe`, saber qué hacen SI, DI, CX y la bandera DF, y no
olvidarse de **ES**.

### Antes de empezar

- Arreglos, `lea si, arreglo` y `[si]` (Arreglos e índices).
- `loop` y CX (Repetir).
- `cmp` y ZF (Las compuertas).

### Explicación

#### Dos manos y dos cintas
Las órdenes de fila trabajan siempre con las mismas palancas:

| Palanca | Es… |
|---|---|
| **SI** (*source index*) | la mano que **toma**: señala el cajón de origen (en el segmento DS) |
| **DI** (*destination index*) | la mano que **deja**: señala el cajón de destino (en el segmento **ES**) |
| **AL** (o AX) | lo que lleva la mano |
| **CX** | cuántas veces repetir (con `rep`) |

Después de cada una, SI y DI **avanzan solos** al siguiente cajón (1 lugar con `b`, 2 con `w`).

| Orden | Hace | Como hacer… |
|---|---|---|
| `lodsb` (*load string byte*) | AL = [SI], y SI avanza | `mov al, [si]` + `inc si` |
| `stosb` (*store string byte*) | [DI] = AL, y DI avanza | `mov [di], al` + `inc di` |
| `movsb` (*move string byte*) | [DI] = [SI], y avanzan los dos | ¡de cajón a cajón! |
| `scasb` (*scan string byte*) | compara AL con [DI], y DI avanza | `cmp al, [di]` + `inc di` |
| `cmpsb` (*compare string bytes*) | compara [SI] con [DI], y avanzan los dos | `cmp` de cajón a cajón |

Con `w` al final (`lodsw`, `stosw`, `movsw`…) trabajan con words y AX.

#### Repetir: `rep`, `repne` y `repe`
Delante de una orden de fila, **`rep`** la repite CX veces (y deja CX en 0):

```asm
mov cx, 10
rep stosb        ; llena 10 cajones con AL
```

Para buscar y comparar hay dos más: **`repne`** (*repeat while not equal*) repite mientras **no** encuentre y
queden vueltas; **`repe`** (*repeat while equal*), mientras sean **iguales** y queden vueltas. Al terminar, ZF
dice cómo terminó: con `repne scasb`, ZF = 1 si lo encontró.

#### DF: hacia adelante o hacia atrás
La bandera **DF** (*direction*) elige el sentido: `cld` la apaga (avanzar, lo de siempre) y `std` la prende
(retroceder). Poné `cld` antes de usarlas, para no depender de cómo quedó.

#### No olvidarse de ES
DI señala dentro del segmento **ES**, no de DS. En `.model small`, al empezar, ES **no** apunta a `.data`: hay
que hacerlo a mano, junto con DS:

```asm
mov ax, @data
mov ds, ax
mov es, ax       ; para stosb, movsb, scasb y cmpsb
```

Sin esa línea, lo que deja la mano derecha va a parar a otro lado de la memoria.

> **Puente con otras lenguas.** `rep stosb` es el `memset` de C (`memset(muro, '#', 10)`) y `rep movsb` es
> `memcpy`; `repne scasb` es `memchr` (buscar un carácter) y `repe cmpsb` es `memcmp`/`strcmp`. `lodsb` es el
> `*p++` de C. En Python son `[x] * 10`, `copia = lista[:]`, `.index()` y `==` entre dos textos; en JavaScript,
> `fill`, `slice`, `indexOf` y `===`. Muchos `memcpy` y `memset` de verdad, todavía hoy, terminan siendo un
> `rep movsb` y un `rep stosb`.

### Código de ejemplo

```asm
.model small
.stack 100h
.data
nombre db 'NOVA$'
copia  db 5 dup(?)
muro   db 8 dup(?), '$'
t1     db 'Copia: $'
t2     db 13, 10, 'Muro: $'
.code
main proc
    mov ax, @data
    mov ds, ax
    mov es, ax
    cld

    lea si, nombre
    lea di, copia
    mov cx, 5          ; las 4 letras y el '$'
    rep movsb          ; copia = nombre

    lea di, muro
    mov al, '#'
    mov cx, 8
    rep stosb          ; 8 ladrillos

    lea dx, t1
    mov ah, 09h
    int 21h
    lea dx, copia
    int 21h
    lea dx, t2
    int 21h
    lea dx, muro
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

### Salida esperada

```
Copia: NOVA
Muro: ########
```

### ¿Para qué sirve?

Copiar, llenar, buscar y comparar bloques de memoria es lo que más hace una compu: copiar un archivo, borrar la
pantalla, buscar una palabra en un texto, comparar una contraseña. Por eso el 8086 tiene órdenes especiales para
eso, y por eso las funciones de C que lo hacen (`memcpy`, `memset`, `strlen`, `strcmp`) son de las más usadas y
de las más cuidadas de toda la programación.

### Errores habituales

**Goblin: el ES que falta.** Sin `mov es, ax`, `stosb`, `movsb`, `scasb` y `cmpsb` trabajan en otro lado de la
memoria: el destino queda vacío y, al mostrarlo, el Gólem dice *«la cadena no termina en '$'»*.

**Ogro: CX sin cargar.** `rep` repite CX veces. Si CX quedó en 0, no hace nada, y si quedó con basura, recorre miles de cajones.

**Ogro: `rep` con `scasb` o `cmpsb`.** `rep scasb` no se detiene al encontrar. Para buscar va `repne`, y para comparar, `repe`.

**Ogro: DI pasado de largo.** Después de `repne scasb`, DI quedó **uno después** de lo que encontró, así que la posición es DI − 1.

**Ogro: el sentido olvidado.** Si alguien dejó DF en 1 (`std`), todo va para atrás. Un `cld` antes no cuesta nada.

### Micro-misión R02-N12-P1 · La mano que toma

```meta
lugar: Las cintas del brazo
personajes: Nova, Gheco, Kira
carta: lodsb | AL = [SI] y SI avanza solo · como mov al, [si] + inc si · como *p++ en C
recompensa: xp 15, oro 15
```

#### Escena
Por la cinta de la izquierda pasa un nombre, letra por letra, y la mano mecánica las va tomando una por una: **K**, **I**, **R**, **A**. Kira se ríe: es el suyo.

#### Gheco sugiere
**`lodsb`** toma el cajón que señala SI, lo deja en AL y corre SI al siguiente. Es `mov al, [si]` y `inc si` en una sola orden (el `*p++` de C). Para leer no hace falta ES, porque SI trabaja con DS.

En el código, `cld` («limpiar la dirección») apaga la bandera **DF**: así `lodsb` corre SI **para adelante** (si estuviera prendida, iría para atrás).

#### Desafío
Completá la orden que toma la letra, para que el ojo muestre **KIRA**.

#### Pasos
1. Hay un `___` después de `letra:`.
2. La orden que toma un byte de `[SI]` en AL y avanza es `lodsb`.
3. Tocá **Ejecutar**. Tiene que salir `KIRA`.

#### Código inicial
```asm
.model small
.stack 100h
.data
nombre db 'KIRA'
.code
main proc
    mov ax, @data
    mov ds, ax
    cld

    lea si, nombre
    mov cx, 4
letra:
    ___
    mov dl, al
    mov ah, 02h
    int 21h
    loop letra

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
KIRA
```

#### Solución
```asm
.model small
.stack 100h
.data
nombre db 'KIRA'
.code
main proc
    mov ax, @data
    mov ds, ax
    cld

    lea si, nombre
    mov cx, 4
letra:
    lodsb
    mov dl, al
    mov ah, 02h
    int 21h
    loop letra

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
«KIRA», letra por letra. La cinta se detiene sola cuando se acaban las vueltas. —Ni siquiera tuve que escribir `inc si` —dice Nova.

#### Imagen
- Una cinta transportadora de bronce cargada de cajoncitos lisos, con una mano mecánica de bronce que toma uno, dentro del brazo de un gólem.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) mira la cinta riéndose.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) maneja una palanca al lado de la cinta.
- Gheco (gecko de luz cian con antiparras, chiquito) viaja sentado sobre un cajoncito de la cinta.

### Micro-misión R02-N12-P2 · El muro de una orden

```meta
lugar: Las cintas del brazo
personajes: Nova, Gheco
carta: rep stosb | llena CX cajones con AL desde DI · como memset en C · necesita mov es, ax
recompensa: xp 15, oro 15
```

#### Escena
Hay que levantar un muro de **10** ladrillos para frenar el viento que entra por el codo. Con un bucle, Nova tendría que escribir cuatro órdenes; la mano derecha lo puede hacer en **una**.

#### Gheco sugiere
**`stosb`** deja AL en el cajón que señala DI y corre DI al siguiente. Con **`rep`** delante, lo repite CX veces: `rep stosb` llena una fila entera. Es el `memset` de C.

Ojo: DI trabaja con el segmento **ES**, por eso el programa tiene `mov es, ax` arriba.

#### Desafío
Completá la orden repetida, para que el muro quede con **10** ladrillos `#`.

#### Pasos
1. Hay un `___` después de `rep`.
2. La orden que guarda AL en `[DI]` y avanza es `stosb`.
3. Tocá **Ejecutar**. Tienen que salir diez `#`.

#### Código inicial
```asm
.model small
.stack 100h
.data
muro db 10 dup(?), '$'
.code
main proc
    mov ax, @data
    mov ds, ax
    mov es, ax
    cld

    lea di, muro
    mov al, '#'
    mov cx, 10
    rep ___

    lea dx, muro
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
##########
```

#### Solución
```asm
.model small
.stack 100h
.data
muro db 10 dup(?), '$'
.code
main proc
    mov ax, @data
    mov ds, ax
    mov es, ax
    cld

    lea di, muro
    mov al, '#'
    mov cx, 10
    rep stosb

    lea dx, muro
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
Diez ladrillos, de una sola vez. El viento deja de silbar. —Cuatro órdenes en un bucle, o dos palabras —dice Nova—. Me quedo con las dos palabras.

#### Imagen
- Un muro de diez ladrillos de bronce iguales, recién puesto, tapando una abertura por donde entra viento, dentro del brazo de un gólem.
- Una mano mecánica de bronce deja el último ladrillo.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) se sacude el polvo de las manos.
- Gheco (gecko de luz cian con antiparras, chiquito), despeinado por el viento, se agarra del muro.

### Micro-misión R02-N12-P3 · La copia que se perdió

```meta
lugar: Las cintas del brazo
personajes: Nova, Gheco
criatura: goblin
carta: rep movsb y ES | copia CX cajones de [SI] a [DI] · como memcpy · sin mov es, ax la copia va a otro lado
recompensa: xp 15, oro 15
```

#### Escena
Nova quiere una copia del nombre `NOVA` para guardarla en otra fila. Usa `rep movsb`, pero cuando la muestra, un **goblin** se ríe: *«la cadena no termina en '$'»*. La copia nunca llegó.

#### Gheco sugiere
**`movsb`** copia el cajón de [SI] al de [DI] y corre los dos. ¡Es la única orden que va de cajón a cajón! Con `rep`, copia CX cajones. Es el `memcpy` de C.

Pero DI trabaja con **ES**, y al empezar ES no señala `.data`. La copia se fue a otro lado de la memoria y `copia` quedó vacía. Falta `mov es, ax` al lado de `mov ds, ax`.

#### Desafío
Tocá **Ejecutar** para ver el error. Después agregá la orden que falta, para que el ojo muestre `NOVA`.

#### Pasos
1. Las órdenes de cadena escriben en ES:DI, y ES no está cargado.
2. Debajo de `mov ds, ax`, agregá `mov es, ax`.
3. Tocá **Ejecutar**. Tiene que salir `NOVA`.

#### Código inicial
```asm
.model small
.stack 100h
.data
nombre db 'NOVA$'
copia  db 5 dup(?)
.code
main proc
    mov ax, @data
    mov ds, ax
    cld

    lea si, nombre
    lea di, copia
    mov cx, 5
    rep movsb

    lea dx, copia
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
NOVA
```

#### Solución
```asm
.model small
.stack 100h
.data
nombre db 'NOVA$'
copia  db 5 dup(?)
.code
main proc
    mov ax, @data
    mov ds, ax
    mov es, ax
    cld

    lea si, nombre
    lea di, copia
    mov cx, 5
    rep movsb

    lea dx, copia
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
«NOVA», en la fila nueva. El goblin busca otra cosa de qué reírse y no encuentra nada. —DS para la mano que toma, ES para la que deja —repite Nova—. Las dos con `@data`.

#### Imagen
- Dos cintas transportadoras de bronce paralelas; cuatro cajoncitos pasan de una a la otra por el aire, en fila, con una estela cian.
- Un goblin verde y flaco, de brazos cruzados y aburrido, sentado sobre una de las cintas.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) ajusta una perilla en el medio de las dos cintas.
- Gheco (gecko de luz cian con antiparras, chiquito) atrapa un cajoncito al vuelo.

### Micro-misión R02-N12-P4 · Buscar la letra

```meta
lugar: Las cintas del brazo
personajes: Nova, Gheco
carta: repne scasb | busca AL desde DI · se detiene al encontrarlo (ZF = 1) · la posición es DI - 1 · como memchr
recompensa: xp 15, oro 15
```

#### Escena
En la cinta pasa la palabra `FORJAS` y Nova quiere saber **en qué lugar** está la **J**, sin mirar cajón por cajón.

#### Gheco sugiere
**`scasb`** compara AL con el cajón que señala DI y corre DI. Para buscar, delante va **`repne`**: repite mientras **no** sea igual y queden vueltas en CX. Al terminar:

- ZF = 1 si la encontró.
- DI quedó **uno después** de la letra: la posición es DI − 1 − el principio de la palabra.

Es el `memchr` de C, o el `.index()` de Python.

#### Desafío
Completá el prefijo que repite **mientras no encuentre**, para que BX quede con la posición de la J (**3**, contando desde 0).

#### Pasos
1. Hay un `___` antes de `scasb`.
2. «Repetir mientras no sea igual» es `repne`.
3. Tocá **Ejecutar**. BX tiene que quedar en 3.

#### Código inicial
```asm
.model small
.stack 100h
.data
palabra db 'FORJAS'
.code
main proc
    mov ax, @data
    mov ds, ax
    mov es, ax
    cld

    lea di, palabra
    mov al, 'J'
    mov cx, 6
    ___ scasb

    mov bx, di
    sub bx, offset palabra
    dec bx              ; DI quedó uno después

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
BX = 3
```

#### Solución
```asm
.model small
.stack 100h
.data
palabra db 'FORJAS'
.code
main proc
    mov ax, @data
    mov ds, ax
    mov es, ax
    cld

    lea di, palabra
    mov al, 'J'
    mov cx, 6
    repne scasb

    mov bx, di
    sub bx, offset palabra
    dec bx              ; DI quedó uno después

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
BX = 3, porque la J es la cuarta letra (la 0 es la F). La cinta se detuvo justo después de ella, sin recorrer el resto. —Para cuando la encuentra —dice Nova—. No pierde tiempo.

#### Imagen
- Una cinta transportadora de bronce detenida, con seis cajoncitos lisos; uno de ellos brilla con luz cian.
- Una lupa grande de bronce flota sobre el cajoncito que brilla.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) señala el cajoncito.
- Gheco (gecko de luz cian con antiparras, chiquito) mira a través de la lupa con un ojo enorme.

### Micro-misión R02-N12-P5 · La contraseña del codo

```meta
lugar: Las cintas del brazo
personajes: Nova, Gheco, Axón
carta: repe cmpsb | compara [SI] con [DI] mientras sean iguales · ZF = 1 al final si todas coincidieron · como strcmp
recompensa: xp 20, oro 20
```

#### Escena
La compuerta del codo tiene una contraseña de cinco letras grabada (`GOLEM`), y Nova tiene la suya en otra fila. La compuerta solo se abre si las dos filas son **iguales**, letra por letra.

#### Gheco sugiere
**`cmpsb`** compara el cajón de [SI] con el de [DI] y corre los dos. Con **`repe`** delante, sigue mientras sean **iguales** y queden vueltas. Al terminar, si todas coincidieron, ZF = 1, así que un `jne` después sabe si hubo alguna distinta.

Es el `strcmp` o el `memcmp` de C, o el `==` entre dos textos de Python.

#### Desafío
Escribí las órdenes donde dice `; tus órdenes`: que SI señale `clave`, DI señale `intento`, CX tenga **5**, y la comparación repetida. Si son iguales, el ojo tiene que mostrar `Adelante`.

#### Pasos
1. Borrá `; tus órdenes`.
2. `lea si, clave` y `lea di, intento`.
3. `mov cx, 5`.
4. Compará mientras sean iguales, con `repe cmpsb`.
5. Tocá **Ejecutar**. Tiene que salir `Adelante`.

#### Código inicial
```asm
.model small
.stack 100h
.data
clave   db 'GOLEM'
intento db 'GOLEM'
t_si    db 'Adelante$'
t_no    db 'Cerrado$'
.code
main proc
    mov ax, @data
    mov ds, ax
    mov es, ax
    cld

    ; tus órdenes

    jne distinto
    lea dx, t_si
    jmp mostrar
distinto:
    lea dx, t_no
mostrar:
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
Adelante
```

#### Estado esperado
```
ZF = 1
```

#### Solución
```asm
.model small
.stack 100h
.data
clave   db 'GOLEM'
intento db 'GOLEM'
t_si    db 'Adelante$'
t_no    db 'Cerrado$'
.code
main proc
    mov ax, @data
    mov ds, ax
    mov es, ax
    cld

    lea si, clave
    lea di, intento
    mov cx, 5
    repe cmpsb

    jne distinto
    lea dx, t_si
    jmp mostrar
distinto:
    lea dx, t_no
mostrar:
    mov ah, 09h
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
«Adelante». La compuerta del codo se abre con un suspiro de vapor y el brazo entero de {mentor} se estira, por primera vez en siglos. Nova cambia una letra del intento, solo para probar: «Cerrado». La vuelve a poner. «Adelante».

#### Imagen
- Una compuerta de bronce en el codo de un gólem, abriéndose con vapor, con dos cintas de cajoncitos lisos alineadas delante.
- Axón (gólem de bronce gigante con un único ojo redondo de cristal) estira el brazo, con el ojo brillando.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) flota delante de la compuerta abierta, sonriendo.
- Gheco (gecko de luz cian con antiparras, chiquito) salta de una cinta a la otra.

### Prueba del sello

#### ¿Qué palancas usan las órdenes de fila?
SI (origen, con DS), DI (destino, con ES), AL o AX (lo que se lleva) y CX (cuántas veces, con `rep`).

#### ¿Por qué hay que hacer `mov es, ax` al empezar?
Porque DI trabaja con ES, y en `.model small` ES no señala `.data` al empezar.

#### ¿Qué orden de C es `rep movsb`? ¿Y `rep stosb`?
Con `memcpy` y `memset`.

#### Después de `repne scasb`, ¿cómo sabés si encontró la letra y dónde?
Si ZF = 1, la encontró; está un cajón antes de donde quedó DI.

## R02-N13 · Números en BCD: `aam`, `aad`, `aaa`, `aas`, `daa` y `das`

```meta
tipo: extra
criatura: goblin
padre: R02-N10
precio: 0
temas: maq.numeracion, prog.operadores
```

### Crónica

En el pecho de {mentor} hay un reloj de bronce que nunca se detuvo. Muestra la hora con cifras de luz, pero cuando Nova mira su cajón por dentro, encuentra algo raro: la hora 19 no está guardada como `13h` (que sería 19 en hexa), sino como `19h`.

—Los relojes de antes guardan cada cifra en su **medio byte** —explica {mentor}—. Se llama **BCD**. Para mí es más fácil mostrarlo; para hacer cuentas, necesito unas órdenes de ajuste.

### Objetivos

Entender el **BCD** (decimal codificado en binario, una cifra por medio byte), separar y juntar cifras con `aam` y
`aad`, y ajustar sumas y restas de cifras con `aaa`, `aas`, `daa` y `das`.

### Antes de empezar

- Hexadecimal y medio byte (Clase 0 y Ruedas de bits y tablas).
- `shr` y las máscaras con `and` (Bits y máscaras). Si todavía no pasaste por ahí, acá abajo se explica lo que hace falta.
- `add`, `sub` y la bandera CF (Las cuentas del Gólem).
- `div` por 10 para separar cifras (Las cuentas del Gólem).

### Explicación

#### Una cifra por medio byte
En **BCD** (*binary coded decimal*), cada cifra decimal se guarda en 4 bits, sin convertirla a binario de verdad:

| Número | En binario normal | En BCD empaquetado (dos cifras por byte) | En BCD desempaquetado (una por byte) |
|---|---|---|---|
| 19 | `13h` | `19h` | `01h 09h` |
| 47 | `2Fh` | `47h` | `04h 07h` |

La ventaja es que para mostrar `19h` alcanza con mirar cada medio byte, sin dividir. La desventaja es que las cuentas comunes dan cualquier cosa (`19h + 1` da `1Ah`, que no es una cifra), y hay que **ajustarlas**.

#### Separar y juntar cifras: `aam` y `aad`
- **`aam`** (*ASCII adjust after multiply*) divide AL por 10: deja las **decenas en AH** y las **unidades en AL**.
  Con AL = 47, `aam` deja AX = `0407h`. Es el `div` por 10 de siempre, en una sola orden y sin preparar AH.
- **`aad`** (*ASCII adjust before division*) hace lo contrario: AL = AH × 10 + AL, y AH = 0. Con AH = 3 y AL = 8,
  `aad` deja AL = 38 (`26h`). Sirve para armar un número con dos teclas.

#### Sumar y restar cifra con cifra: `aaa` y `aas`
Con BCD **desempaquetado** (una cifra por byte): `7 + 5` da `0Ch`. **`aaa`** (*ASCII adjust after addition*) lo
ajusta: AL = 2 y AH sube 1 (se lleva uno), o sea `0102h`: el 12. **`aas`** es lo mismo para las restas.

#### Sumar y restar dos cifras por byte: `daa` y `das`
Con BCD **empaquetado**: `19h + 1` da `1Ah`. **`daa`** (*decimal adjust after addition*) lo ajusta a `20h`. Si
el resultado pasa de 99, prende CF. **`das`** es lo mismo para las restas: `20h − 1` da `1Fh`, y `das` lo deja en
`19h`.

Las seis van **después** de la cuenta, y siempre trabajan con AL (y AH).

#### Mostrar las dos cifras de un byte: `shr` y `and`
En `20h` hay dos cifras, una en cada mitad del byte: el **2** en los 4 bits de la izquierda y el **0** en los 4 de
la derecha. Para mostrarlas hay que separarlas, y para eso alcanzan dos órdenes:

```
20h        = 0010 0000b
```

- **`shr`** (*shift right*, correr a la derecha) mueve todos los bits hacia la derecha. Los de la punta derecha se
  pierden y por la izquierda entran ceros. Corriendo **4 lugares**, la mitad de la izquierda pasa a la derecha:
  `0010 0000b` → `0000 0010b` = **2**, las decenas. En el 8086, para correr más de un lugar, la cantidad va en CL:
  `mov cl, 4` y después `shr al, cl` (`shr al, 4` da error).
- **`and`** compara bit por bit y deja un 1 solo donde los **dos** tienen 1. Con `0Fh` (`0000 1111b`, una
  **máscara**), los 4 bits de la izquierda quedan en 0 y los de la derecha quedan como estaban:
  `0010 0000b` and `0000 1111b` → `0000 0000b` = **0**, las unidades.

Como `shr` cambia el número, antes se guarda una copia (`mov bl, al`) para sacar después las unidades de ahí.
A cada cifra se le suma `'0'` para mostrarla, como siempre.

> **Puente con otras lenguas.** El BCD sigue vivo en los relojes de las placas madre (la BIOS da la hora en BCD
> con `INT 1Ah`), en las calculadoras y en los sistemas de bancos escritos en COBOL, donde un centavo no se puede
> perder por redondeo. Python tiene `decimal.Decimal` y Java `BigDecimal` por la misma razón: hacer cuentas en
> decimal de verdad, no en binario. Y `aam` es el `divmod(n, 10)` de Python en una sola orden.

### Código de ejemplo

```asm
.model small
.stack 100h
.data
t1 db 'Con aam: $'
t2 db 13, 10, 'Reloj: $'
.code
main proc
    mov ax, @data
    mov ds, ax

    lea dx, t1
    mov ah, 09h
    int 21h
    mov al, 47
    aam                ; AH = 4, AL = 7
    mov bx, ax
    mov dl, bh
    add dl, '0'
    mov ah, 02h
    int 21h
    mov dl, bl
    add dl, '0'
    int 21h

    lea dx, t2
    mov ah, 09h
    int 21h
    mov al, 19h        ; 19 en BCD
    add al, 1          ; 1Ah: no es una cifra
    daa                ; 20h: ahora sí
    mov bl, al         ; una copia, para las unidades
    mov cl, 4
    shr al, cl         ; corre 4 bits a la derecha: queda el 2 (las decenas)
    add al, '0'
    mov dl, al
    mov ah, 02h
    int 21h
    mov dl, bl
    and dl, 0Fh        ; la máscara apaga la mitad de la izquierda: queda el 0 (las unidades)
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
Con aam: 47
Reloj: 20
```

### ¿Para qué sirve?

Mostrar números en relojes, visores de siete segmentos y calculadoras (cada cifra va directo a su lugar), leer la
hora del reloj de la compu, y hacer cuentas de plata sin errores de redondeo. Y `aam` es un atajo muy usado en
emu8086 para mostrar números de dos cifras.

### Errores habituales

**Ogro: el ajuste antes de la cuenta.** `daa` y `aaa` van **después** del `add`. Antes no ajustan nada.

**Ogro: mezclar las dos formas.** `aaa` es para una cifra por byte; `daa`, para dos. Con el ajuste equivocado, el
resultado no es BCD.

**Goblin: `aam` con un número de más de dos cifras.** Con AL = 150, `aam` deja AH = 15, y el 15 no es una cifra. Para tres cifras, primero dividí por 100.

**Ogro: CF olvidado.** Si `daa` da más de 99, la cifra que sobra queda en CF, y hay que llevarla al byte siguiente.

### Micro-misión R02-N13-P1 · Las dos cifras de una vez

```meta
lugar: El reloj del pecho
personajes: Nova, Gheco, Axón
carta: aam | AL ÷ 10: decenas en AH, unidades en AL · como divmod(n, 10) en Python
recompensa: xp 15, oro 15
```

#### Escena
El reloj del pecho de {mentor} marca **47** minutos, y Nova quiere mostrarlos en el ojo. —Con `div` tengo que poner AH en cero, preparar el 10 en una palanca… —suspira.

#### Gheco sugiere
**`aam`** divide AL por 10 en una sola orden: deja las **decenas en AH** y las **unidades en AL**. Con AL = 47, AX queda en `0407h`. Después, cada cifra se muestra con `+ '0'`.

#### Desafío
Completá la orden que separa las cifras, para que el ojo muestre **47**.

#### Pasos
1. Hay un `___` después de `mov al, 47`.
2. La orden que separa AL en decenas (AH) y unidades (AL) es `aam`.
3. Tocá **Ejecutar**. Tiene que salir `47`.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, 47
    ___
    mov bx, ax          ; BH = decenas, BL = unidades
    mov dl, bh
    add dl, '0'
    mov ah, 02h
    int 21h
    mov dl, bl
    add dl, '0'
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Salida esperada
```
47
```

#### Estado esperado
```
BX = 0407h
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

    mov al, 47
    aam
    mov bx, ax          ; BH = decenas, BL = unidades
    mov dl, bh
    add dl, '0'
    mov ah, 02h
    int 21h
    mov dl, bl
    add dl, '0'
    int 21h

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
«47» en el ojo, con una orden menos. {mentor} hace sonar el reloj de su pecho, conforme. —Así me mostraban la hora mis constructores —dice.

#### Imagen
- Un reloj redondo de bronce en el pecho de un gólem gigante, con dos cifras de luz cian lisas (sin números legibles) que se separan en dos ventanitas.
- Axón (gólem de bronce gigante con un único ojo redondo de cristal) se mira el pecho con el ojo brillando.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) toca el reloj con un dedo.
- Gheco (gecko de luz cian con antiparras, chiquito) en su hombro.

### Micro-misión R02-N13-P2 · Juntar las cifras

```meta
lugar: El reloj del pecho
personajes: Nova, Gheco
carta: aad | AL = AH × 10 + AL · AH = 0 · para armar un número con dos teclas
recompensa: xp 15, oro 15
```

#### Escena
Kira dejó escritas dos cifras para poner el reloj en hora: un **3** y un **8**. El reloj quiere un solo número: el 38.

#### Gheco sugiere
**`aad`** hace lo contrario que `aam`: junta las decenas de AH y las unidades de AL en un solo número. Es decir, AL = AH × 10 + AL, y AH queda en 0. Con AH = 3 y AL = 8, AL queda en 38 (`26h`).

#### Desafío
Completá la orden que junta las cifras, para que AX quede en **38** (`0026h`).

#### Pasos
1. Hay un `___` después de cargar las unidades.
2. La orden que junta AH y AL en un número es `aad`.
3. Tocá **Ejecutar**. AX tiene que quedar en 38.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov ah, 3           ; las decenas
    mov al, 8           ; las unidades
    ___

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
AX = 38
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

    mov ah, 3           ; las decenas
    mov al, 8           ; las unidades
    aad

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
AX = `0026h`, o sea, 38. El reloj del pecho se acomoda solo. —Una tecla y otra tecla, y un número —dice Nova—. Me sirve para leer números del teclado.

#### Imagen
- Dos ventanitas de bronce con cifras de luz lisas que se juntan en una sola, en un reloj redondo de bronce.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) junta las manos frente al reloj.
- Gheco (gecko de luz cian con antiparras, chiquito) aplaude sobre el borde del reloj.

### Micro-misión R02-N13-P3 · Me llevo uno, en BCD

```meta
lugar: El reloj del pecho
personajes: Nova, Gheco
carta: aaa | después de add con una cifra por byte · si pasa de 9: AL - 10 y AH + 1 · aas para restar
recompensa: xp 15, oro 15
```

#### Escena
El contador de segundos guarda una cifra por byte: AL tiene un **7**. Nova le suma **5**, y en vez de 12 aparece `0Ch`. —¡Eso no es una cifra!

#### Gheco sugiere
Con una cifra por byte (BCD desempaquetado), después del `add` va **`aaa`**. Si AL pasó de 9, le resta 10 y suma 1 en AH (se lleva uno), así que `7 + 5` queda AH = 1 y AL = 2: el 12. Para las restas está `aas`.

#### Desafío
Completá la orden de ajuste, para que AX quede en `0102h` (un 1 y un 2).

#### Pasos
1. Hay un `___` después de la suma.
2. El ajuste de la suma en BCD desempaquetado es `aaa`.
3. Tocá **Ejecutar**. AX tiene que quedar en `0102h`.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov ax, 7
    add al, 5           ; 0Ch
    ___

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
AX = 0102h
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

    mov ax, 7
    add al, 5           ; 0Ch
    aaa

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
AH = 1, AL = 2. El contador de segundos marca **12**, cifra por cifra. —Como en la escuela —dice Nova—: siete más cinco, dos y me llevo uno.

#### Imagen
- Dos ruedas de bronce con cifras de luz lisas, una al lado de la otra, la de la izquierda girando un lugar, en el reloj de un gólem.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) cuenta con los dedos.
- Gheco (gecko de luz cian con antiparras, chiquito) empuja la rueda de la izquierda.

### Micro-misión R02-N13-P4 · El reloj que no sabe pasar del 19

```meta
lugar: El reloj del pecho
personajes: Nova, Gheco, Axón
criatura: goblin
carta: daa | después de add con dos cifras por byte · 19h + 1 = 1Ah → daa → 20h · das para restar
recompensa: xp 15, oro 15
```

#### Escena
El reloj marca las **19h**, en BCD. Pasa una hora, Nova le suma 1… y el reloj muestra un **1A**. Un goblin se ríe desde las agujas.

#### Gheco sugiere
`19h + 1` da `1Ah` para el procesador, que suma en binario. Con dos cifras por byte (BCD empaquetado), después del `add` va **`daa`**: si la cifra de la derecha pasó de 9, la corrige y se lleva uno a la de la izquierda. `1Ah` queda en `20h`.

#### Desafío
Agregá la orden de ajuste después de la suma, para que AL quede en `20h`.

#### Pasos
1. Después de `add al, 1`, agregá el ajuste del BCD empaquetado: `daa`.
2. Tocá **Ejecutar**. AL tiene que quedar en `20h`.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, 19h         ; las 19, en BCD
    add al, 1

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
AL = 20h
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

    mov al, 19h         ; las 19, en BCD
    add al, 1
    daa

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
El reloj pasa a las **20**. El goblin se cae de las agujas. {mentor} se ríe por dentro: —Hacía siglos que no me acomodaba la hora.

#### Imagen
- Un reloj redondo de bronce en el pecho de un gólem, con las agujas moviéndose y una chispa cian en la ventanita de las cifras.
- Un goblin verde y flaco de caricatura, con ropa de tela cerrada, cayéndose de las agujas.
- Axón (gólem de bronce gigante con un único ojo redondo de cristal) mira hacia abajo, divertido.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) gira una perilla del reloj; Gheco (gecko de luz cian con antiparras, chiquito) se agarra de la perilla.

### Micro-misión R02-N13-P5 · La cuenta regresiva

```meta
lugar: El reloj del pecho
personajes: Nova, Gheco, Kira
carta: das | después de sub con dos cifras por byte · 20h - 1 = 1Fh → das → 19h
recompensa: xp 20, oro 20
```

#### Escena
Kira programa una cuenta regresiva en el reloj para la próxima carrera del Gremio: faltan **20** minutos. Pasa uno, y hay que restarlo.

#### Gheco sugiere
`20h − 1` da `1Fh`: otra vez una cifra que no existe. Para restas en BCD empaquetado está **`das`** (*decimal adjust after subtraction*): `1Fh` queda en `19h`.

#### Desafío
Escribí las dos órdenes donde dice `; tus órdenes`: la resta de un minuto y su ajuste, para que AL quede en `19h`.

#### Pasos
1. Borrá `; tus órdenes`.
2. Restá un minuto con `sub al, 1`.
3. Ajustá la resta con `das`.
4. Tocá **Ejecutar**. AL tiene que quedar en `19h`.

#### Código inicial
```asm
.model small
.stack 100h
.data
.code
main proc
    mov ax, @data
    mov ds, ax

    mov al, 20h         ; faltan 20 minutos, en BCD
    ; tus órdenes

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Estado esperado
```
AL = 19h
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

    mov al, 20h         ; faltan 20 minutos, en BCD
    sub al, 1
    das

fin:
    mov ax, 4C00h
    int 21h
main endp
end main
```

#### Al superarla
**19**. Kira pone a andar la cuenta regresiva y sale corriendo a avisarle al Gremio. —Ahora sé por qué los relojes nunca muestran un 1F —dice Nova.

#### Imagen
- Un reloj redondo de bronce con cifras de luz lisas que bajan, con un destello cian.
- Kira (pelo negro corto con un mechón cian, visor cian sobre la oreja izquierda, traje negro ajustado con líneas cian) sale corriendo, saludando con la mano.
- Nova (chica de 15 años con capa oscura de cuello alto con circuitos cian y detalles dorados, túnica cerrada, calzas oscuras, botas con suela cian, pelo rubio flotando, ojos cian) mira el reloj, contenta.
- Gheco (gecko de luz cian con antiparras, chiquito) sentado en la punta de una aguja.

### Prueba del sello

#### ¿Cómo se guarda el 47 en BCD empaquetado?
Como `47h`: un 4 en el medio byte de arriba y un 7 en el de abajo.

#### ¿Qué hace `aam`?
Divide AL por 10. Las decenas quedan en AH, y las unidades, en AL.

#### ¿Por qué hace falta `daa` después de `add` en BCD?
Porque el procesador suma en binario: `19h + 1` da `1Ah`, y `daa` lo corrige a `20h`.

#### ¿Qué diferencia hay entre `aaa` y `daa`?
`aaa` ajusta una cifra por byte; `daa`, dos cifras por byte.
