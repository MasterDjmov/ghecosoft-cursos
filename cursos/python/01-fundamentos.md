# RAMA R01 · Fundamentos: el despertar en el Valle

```meta
tipo: tronco
posicion: 1
```

## R01-N01 · Tipos de datos y conversiones

```meta
tipo: tema
padre: R00-N01
precio: 10
criatura: goblin
temas: prog.variables
```

### Crónica

{mentor} la mandó a la Aldea del Script a conseguir lo necesario para el camino. En el Mercado, **Baldo**, el mercader, le anota tres precios en un papelito: "12", "3.5", "7". Mia los suma y le dice "123.57". Baldo se ríe, y un **goblin** se asoma entre las cajas.

—Sumaste **letras**, no números —le susurra Gheco—. En este mundo cada valor tiene un **tipo**. Aprendé a reconocerlos y a convertirlos, o los goblins te van a robar hasta la última escama.

Y en una bolsita olvidada del puesto hay algo que nadie sabe explicar: **un vitral dibujado en tinta**.

### Objetivos

Reconocer los tipos básicos de Python, saber de qué tipo es un valor, convertir
entre tipos y mostrar números con formato.

### Antes de empezar

- Variables, `print`, f-strings e `input` (01).

### Explicación

#### Los cinco tipos básicos
| Tipo | Qué guarda | Ejemplos |
|---|---|---|
| `int` | números enteros | `100`, `-3`, `1_250_000` |
| `float` | números con decimales | `3.5`, `-0.25`, `1.5e3` (= 1500.0) |
| `str` | texto | `"Mia"`, `'hola'`, `""` (texto vacío) |
| `bool` | verdadero o falso | `True`, `False` (con mayúscula) |
| `NoneType` | "no hay valor" | `None` |

- `type(valor)` dice el tipo: `type(3.5)` → `<class 'float'>`.
- `isinstance(valor, tipo)` pregunta si es de ese tipo: `isinstance(3, int)` → `True`.

#### Tipado dinámico
En Python **la variable no tiene tipo; el valor sí**. La misma variable puede
apuntar a un `int` y después a un `str`. Eso da flexibilidad, pero también
significa que Python **no te avisa de antemano** si mezclás tipos: el error
aparece recién cuando se ejecuta esa línea.

#### `int`: enteros sin límite
Un `int` puede ser tan grande como quieras (`2 ** 100` funciona). Los `_` dentro
de un número son solo para leerlo mejor: `1_000_000`.

#### `float`: decimales con una trampa
Se escriben con **punto**, nunca con coma. La computadora guarda los decimales
en binario, así que algunos no son exactos:
`0.1 + 0.2` da `0.30000000000000004`. Para mostrar, redondeá con
`round(x, 2)` o con formato (`f"{x:.2f}"`). Para dinero exacto existe el módulo
`decimal` (se ve en 11).

#### `None`
Representa "todavía no hay valor" (un objetivo que no se eligió, un resultado
que no existe). Para preguntar si algo es `None` se usa `is None` (lo vas a
entender en 03 y 08).

#### Conversiones
| Función | Convierte a | Ejemplo | Resultado |
|---|---|---|---|
| `int(x)` | entero | `int("7")`, `int(3.99)` | `7`, `3` (**corta**, no redondea) |
| `float(x)` | decimal | `float("12.50")` | `12.5` |
| `str(x)` | texto | `str(7)` | `"7"` |
| `bool(x)` | verdadero/falso | `bool("")` | `False` |
| `round(x, n)` | redondea | `round(3.99)`, `round(2.567, 1)` | `4`, `2.6` |

#### Verdadero y falso ("truthy" y "falsy")
Cualquier valor se puede convertir a `bool`. Son **falsos**: `0`, `0.0`, `""`,
`None` y las colecciones vacías (se ven en 06–07). **Todo lo demás es
verdadero**. Esto se vuelve muy útil en los `if` (05).

#### Formato de números en f-strings
`f"{valor:formato}"`:
| Formato | Significa | `f"{1234.5:...}"` |
|---|---|---|
| `.2f` | 2 decimales | `1234.50` |
| `,.2f` | separador de miles + 2 decimales | `1,234.50` |
| `.0%` | porcentaje (multiplica por 100) | con `0.75` → `75%` |
| `5` | ancho mínimo 5 | `[    7]` |
| `05` | ancho 5 rellenado con ceros | `[00007]` |

### Código de ejemplo

```python
"""02 - Tipos de datos y conversiones.

Cada VALOR tiene un tipo: numero entero, numero con decimales, texto,
verdadero/falso o "nada". La variable no tiene tipo: solo apunta a un valor.
"""

# =========================================================
# Los cinco tipos basicos
# =========================================================
vida = 100              # int   -> numero entero
velocidad = 3.5         # float -> numero con decimales (punto, no coma)
nombre = "Mia"         # str   -> texto (string)
viva = True             # bool  -> True o False (con mayuscula)
objetivo = None         # None  -> "no hay valor todavia"

# type() dice de que tipo es un valor
print(type(vida), type(velocidad), type(nombre), type(viva), type(objetivo))

# isinstance() pregunta "¿es de este tipo?" y responde True o False
print("¿vida es int?", isinstance(vida, int))
print("¿nombre es int?", isinstance(nombre, int))

# =========================================================
# int: enteros sin limite de tamaño
# =========================================================
oro_del_reino = 2 ** 100          # ** es "elevado a"
print("oro del reino:", oro_del_reino)
poblacion = 1_250_000             # los _ solo ayudan a leer; Python los ignora
print("poblacion:", poblacion)

# =========================================================
# float: decimales (con una trampa)
# =========================================================
print("0.1 + 0.2 =", 0.1 + 0.2)            # 0.30000000000000004 !
print("redondeado:", round(0.1 + 0.2, 2))  # round(valor, decimales)
distancia = 1.5e3                          # notacion cientifica: 1.5 x 10^3
print("distancia:", distancia)

# =========================================================
# Tipado dinamico: el nombre puede apuntar a otro tipo
# =========================================================
recompensa = 50
print("recompensa:", recompensa, type(recompensa))
recompensa = "una espada"
print("recompensa:", recompensa, type(recompensa))

# =========================================================
# Conversiones explicitas
# =========================================================
texto_nivel = "7"                   # lo que devolveria input()
nivel = int(texto_nivel)            # str -> int
print("nivel + 1 =", nivel + 1)

precio = float("12.50")             # str -> float
print("precio x 2 =", precio * 2)

print("int(3.99) =", int(3.99))     # int() CORTA los decimales, no redondea
print("round(3.99) =", round(3.99)) # round() si redondea

mensaje = "Nivel " + str(nivel)     # int -> str para poder unir textos
print(mensaje)

# =========================================================
# bool(): que se considera "verdadero" y que "falso"
# =========================================================
# Son FALSOS: 0, 0.0, "" (texto vacio), None, y las colecciones vacias.
# Todo lo demas es VERDADERO.
print("bool(0) =", bool(0), "| bool(15) =", bool(15))
print('bool("") =', bool(""), '| bool("Mia") =', bool("Mia"))
print("bool(None) =", bool(None))

# =========================================================
# Formato de numeros en f-strings:  {valor:formato}
# =========================================================
oro = 1234567.891
print(f"oro: {oro:.2f}")          # 2 decimales
print(f"oro: {oro:,.2f}")         # separador de miles
porcentaje_vida = 0.75
print(f"vida: {porcentaje_vida:.0%}")   # como porcentaje (multiplica por 100)
print(f"[{nivel:5}]")             # ancho 5 (los numeros se alinean a la derecha)
print(f"[{nivel:05}]")            # ancho 5, rellenado con ceros
```

### Salida esperada

```
<class 'int'> <class 'float'> <class 'str'> <class 'bool'> <class 'NoneType'>
¿vida es int? True
¿nombre es int? False
oro del reino: 1267650600228229401496703205376
poblacion: 1250000
0.1 + 0.2 = 0.30000000000000004
redondeado: 0.3
distancia: 1500.0
recompensa: 50 <class 'int'>
recompensa: una espada <class 'str'>
nivel + 1 = 8
precio x 2 = 25.0
int(3.99) = 3
round(3.99) = 4
Nivel 7
bool(0) = False | bool(15) = True
bool("") = False | bool("Mia") = True
bool(None) = False
oro: 1234567.89
oro: 1,234,567.89
vida: 75%
[    7]
[00007]
```

### ¿Para qué sirve?

Todo formulario de internet recibe **texto**: el precio, la edad, la cantidad. Antes de hacer cuentas hay que convertirlo, y antes de mostrar un resultado hay que darle formato: el total de una compra con dos decimales, el porcentaje de batería de un celular, la temperatura de una estación meteorológica. Confundir tipos es uno de los errores más caros de la programación real: sistemas de cobro que "suman" `"100" + "50"` y cobran 10050.

### Errores habituales

**Goblin: sumar texto y número** (`TypeError`):
```python
print("Nivel " + 7)
```
```
TypeError: can only concatenate str (not "int") to str
```
Solución: `"Nivel " + str(7)` o, mejor, `f"Nivel {7}"`.

**Goblin: convertir algo que no es un entero** (`ValueError`):
```
>>> int("7.5")
ValueError: invalid literal for int() with base 10: '7.5'
>>> int("")
ValueError: invalid literal for int() with base 10: ''
```
`int()` solo acepta texto con un entero. Para `"7.5"` usá `float()`. El texto
vacío aparece cuando el usuario aprieta Enter sin escribir nada.

**Ogro: el programa corre, pero calcula mal:**
- Sumar lo que devuelve `input()` sin convertirlo: `"12" + "3"` da `"123"`.
- Esperar que `int(3.99)` dé `4`: da `3`. Para redondear, `round()`.
- Comparar floats con `==`: `0.1 + 0.2 == 0.3` es `False`. Compará con
  `round(...)` o con `math.isclose` (11).
- Escribir decimales con coma: `precio = 12,5` no da error, pero crea **otra
  cosa** (una tupla, se ve en 06). Siempre punto: `12.5`.

### Micro-misión R01-N01-P1 · El papel del mercader

```meta
lugar: El Mercado de la Aldea del Script
personajes: Mia, Gheco, Baldo
carta: Los 5 tipos | int 12 · float 3.5 · str "7" · bool True · None · type(valor)
recompensa: xp 10
```

#### Escena
El Mercado de la Aldea es un enredo de toldos verdes, faroles y serpientes de piedra que hacen de columnas. Detrás de un puesto lleno de cajitas brillantes, un hombrecito de orejas puntiagudas y antiparras en la frente se frota las manos.
—¡Una cara nueva! **Baldo**, para servirte. Para el camino vas a necesitar una bolsa, una cantimplora y una capa. Te anoto los precios.
Te da un papelito: `"12"`, `"3.5"`, `"7"`.

Gheco entrecierra los ojos.
—Antes de sumar nada… ¿de qué **tipo** es cada cosa?

#### Gheco sugiere
Cada valor de Python tiene un **tipo**, que dice qué clase de dato es:

- `int`: números enteros, como `7`;
- `float`: números con decimales, como `2.5` (con punto, no con coma);
- `str`: texto, siempre entre comillas, como `"hola"`. Ojo: `"7"` con comillas es texto, no número;
- `bool`: verdadero o falso, `True` o `False`;
- `None`: «nada», la ausencia de valor.

`type(valor)` te dice de qué tipo es: `print(type(3.5))` muestra `<class 'float'>`.

#### Desafío
Mostrá el tipo de cada uno de estos cinco valores, uno por línea.

#### Pasos
1. Hay dos `___`.
2. El primero (tercera línea) tiene que ser un texto: cambialo por `"7"`, con comillas.
3. El segundo (última línea) es «nada»: cambialo por `None`, con N mayúscula.
4. Tocá **Ejecutar**. Tienen que salir `str` y `NoneType` donde estaban los `___`.

#### Código inicial
```python
print(type(12))
print(type(3.5))
print(type(___))
print(type(True))
print(type(___))
```

#### Salida esperada
```
<class 'int'>
<class 'float'>
<class 'str'>
<class 'bool'>
<class 'NoneType'>
```

#### Solución
`type("7")` y `type(None)`.

#### Al superarla
Ves que los números del papel tienen **comillas**: no son números, son texto. Baldo se rasca la oreja, incómodo.

#### Imagen
- El Mercado de la Aldea de noche: toldos verdes, faroles, columnas con forma de serpiente.
- Baldo detrás de su puesto, con una caja de gemas.
- Mia sostiene un papelito con tres números entre comillas, que brillan en rojo.
- Gheco, con una lupa holográfica sobre el papel.

### Micro-misión R01-N01-P2 · Sumar números, no letras

```meta
lugar: El Mercado de la Aldea del Script
personajes: Mia, Gheco, Baldo, un goblin
criatura: goblin
carta: Conversiones | int("12") → 12 · float("3.5") → 3.5 · str(7) → "7"
recompensa: xp 15, oro 15
item: Bolsa de cuero
se abre: el oro del jugador (la bolsa de cuero en el inventario)
```

#### Escena
Sumás los tres precios como vienen y el pergamino dice `123.57`. Baldo abre grande los ojos, demasiado contento.
—¡Ciento veintitrés con cincuenta y siete! Justo, justo.
Y debajo del puesto, algo se ríe: un **goblin** verde y flaco, con los bolsillos llenos de escamas ajenas.
—¡Te estaban cobrando de más! —grita Gheco—. Los goblins nacen de **mezclar tipos**: sumaste **letras**, no números.

#### Gheco sugiere
Un número entre comillas es **texto**, y con texto `+` no suma: **pega**. `"4" + "5"` da `"45"`.

Para hacer cuentas, primero hay que **convertir** el texto a número:

- `int("4")` da el entero `4`;
- `float("2.5")` da el decimal `2.5`.

```python
print(int("4") + int("5"))   # 9
```

#### Desafío
Convertí los precios antes de sumar.

#### Pasos
1. Buscá la línea `total = ___`.
2. Convertí cada texto a número: `int(a)`, `float(b)` (tiene decimales) e `int(c)`.
3. Queda: `total = int(a) + float(b) + int(c)`
4. Tocá **Ejecutar**. Tiene que salir `Total: 22.5`.

#### Código inicial
```python
a = "12"
b = "3.5"
c = "7"
print(a + b + c)          # lo que te quería cobrar
total = ___
print(f"Total: {total}")
```

#### Salida esperada
```
123.57
Total: 22.5
```

#### Solución
```python
total = int(a) + float(b) + int(c)
```

#### Al superarla
El goblin suelta las escamas y sale corriendo entre los toldos. Baldo, colorado, te cobra lo justo y te regala una **bolsa de cuero** «por las molestias».
—Para que guardes tu oro, que en este mercado no falta quien se lo quiera llevar.

**Se abre:** el **oro** del jugador (la bolsa de cuero en el inventario).

#### Imagen
- Un goblin flaco y verde huye entre los toldos, con escamas que se le caen de los bolsillos.
- En el pergamino de Mia, `int("12") + float("3.5")` brilla en verde.
- Baldo, avergonzado, le entrega una bolsa de cuero.
- Gheco, triunfante, con los brazos en alto.

### Micro-misión R01-N01-P3 · El vuelto que no da justo

```meta
lugar: El Mercado de la Aldea del Script
personajes: Mia, Gheco, Baldo
carta: Decimales | 0.1 + 0.2 → 0.30000000000000004 · round(x, 2)
recompensa: xp 10, oro 10
```

#### Escena
Baldo te da el vuelto en dos monedas: una de 0.1 y otra de 0.2. Le pedís al pergamino que confirme que son 0.3, y el pergamino, muy serio, dice que **no**.
—¿Me estás estafando otra vez? —le preguntás.
—¡Esta vez no, lo juro por mis orejas!

#### Gheco sugiere
Los `float` no son exactos: `0.1 + 0.2` da `0.30000000000000004`. No es un error de Python: la computadora guarda los decimales en binario, y algunos no se pueden guardar justos (como 1/3 en decimal, que es 0,333… para siempre).

Para mostrar o comparar, **redondeá**: `round(x, 2)` deja 2 decimales.

#### Desafío
Mostrá el vuelto tal cual y después compará el vuelto **redondeado** con 0.3.

#### Pasos
1. Buscá la línea `print(___ == 0.3)`.
2. Cambiá `___` por `round(vuelto, 2)`: redondea a 2 decimales.
3. Tocá **Ejecutar**. La segunda línea tiene que decir `True`.

#### Código inicial
```python
vuelto = 0.1 + 0.2
print(vuelto)
print(___ == 0.3)
```

#### Salida esperada
```
0.30000000000000004
True
```

#### Solución
```python
print(round(vuelto, 2) == 0.3)
```

#### Al superarla
Baldo respira aliviado.
—Ves que soy honesto… a veces. —Y te agrega 10 de oro de propina, por la paciencia.

#### Imagen
- Primer plano de dos monedas brillantes sobre el mostrador de Baldo.
- Sobre ellas flota el número `0.30000000000000004`, partido en dos por una grieta de luz.
- Mia lo mira con el ceño fruncido; Baldo, con las manos en alto, inocente.

### Micro-misión R01-N01-P4 · ¿Hay algo en la bolsa?

```meta
lugar: El Mercado de la Aldea del Script
personajes: Mia, Gheco, Baldo
carta: Verdadero y falso | bool("") → False · bool("0") → True · 0, None y "" son falsos
recompensa: xp 10, oro 10
```

#### Escena
Baldo vacía sobre el mostrador cuatro bolsitas que le dejaron otros viajeros: una con una nota en blanco, otra con un papel que dice «0», una con cero monedas y otra que nadie sabe qué tiene.
—¿Cuáles tienen **algo**? —te pregunta—. Las vacías las tiro.

#### Gheco sugiere
Python puede tratar cualquier valor como verdadero o falso. `bool(valor)` te dice cuál:

- son **falsos**: `0`, `0.0`, el texto vacío `""` y `None` (y las colecciones vacías, que vas a ver más adelante);
- **todo lo demás es verdadero**. ¡Hasta el texto `"0"`, porque no está vacío!

#### Desafío
Mostrá en una línea qué bolsas tienen algo.

#### Pasos
1. Hay un `___` adentro del tercer `bool(...)`.
2. Cambialo por `0`, el número cero, sin comillas.
3. Tocá **Ejecutar**. Tiene que salir `False True False False`.

#### Código inicial
```python
print(bool(""), bool("0"), bool(___), bool(None))
```

#### Salida esperada
```
False True False False
```

#### Solución
```python
bool(0)
```

#### Al superarla
Baldo está por tirar la del papel «0», y lo frenás: **tiene algo**. Adentro, doblado, hay un dibujito: **un vitral pequeño, en tinta**. Baldo se encoge de hombros.
—Lo dejó un viajero hace muchísimo. Nunca volvió a buscarlo.
Lo guardás en el pergamino.

#### Imagen
- Cuatro bolsitas de tela sobre el mostrador, cada una con una etiqueta de luz: `False`, `True`, `False`, `False`.
- Mia sostiene la bolsa marcada `True` y saca un papel con un vitral dibujado en tinta.
- Gheco, intrigado, se asoma por encima.

### Micro-misión R01-N01-P5 · El cartel del puesto

```meta
lugar: El Mercado de la Aldea del Script
personajes: Mia, Gheco, Baldo
carta: Formato de números | f"{x:,.2f}" → 15,230.50 · f"{n:03}" → 007 · f"{p:.0%}" → 15%
recompensa: xp 15, oro 15
```

#### Escena
—Ya que sabés tanto —dice Baldo—, haceme un cartel nuevo. Que se lea lo que hay en la caja, el número de mi puesto y el descuento de hoy. **Prolijo**, que los clientes desconfían de los números feos.

#### Gheco sugiere
En un f-string, después del valor podés poner `:` y un **formato** que dice cómo mostrarlo:

- `{x:,.2f}`: con separador de miles y 2 decimales (`1,234.50`);
- `{n:03}`: completa con ceros hasta 3 cifras (`007`);
- `{p:.0%}`: lo muestra como porcentaje, sin decimales (`0.25` se ve `25%`).

#### Desafío
Completá los tres `___` con el formato justo para que el cartel quede prolijo.

#### Pasos
1. Hay tres `___`, uno en cada `print`, después de los dos puntos.
2. En la caja: `,.2f` (separador de miles y 2 decimales).
3. En el puesto: `03` (3 cifras, con ceros adelante).
4. En el descuento: `.0%` (como porcentaje, sin decimales).
5. Tocá **Ejecutar** y compará.

#### Código inicial
```python
caja = 15230.5
puesto = 7
descuento = 0.15
print(f"Escamas en la caja: {caja:___}")
print(f"Puesto N.º {puesto:___}")
print(f"Descuento: {descuento:___}")
```

#### Salida esperada
```
Escamas en la caja: 15,230.50
Puesto N.º 007
Descuento: 15%
```

#### Solución
`,.2f`, `03` y `.0%`.

#### Al superarla
El cartel nuevo se ilumina sobre el puesto y se forma una fila de clientes. Baldo, feliz, te señala el camino.
—Para salir de la Aldea hay que cruzar **el Puente del Juicio**. El guardián no deja pasar a cualquiera: hay que saber **calcular**. Suerte, maguita.

#### Imagen
- El puesto de Baldo con un cartel holográfico nuevo, prolijo, en verde y dorado.
- Una fila de aldeanos curiosos.
- Al fondo, entre la niebla, se ve un puente de piedra con una gran serpiente tallada: el Puente del Juicio.
- Mia, de espaldas, mirando hacia el puente, con su bolsa de cuero al cinturón.

### Micro-misión R01-N01-P6 · El tasador

```meta
lugar: El Mercado de la Aldea del Script
personajes: Mia, Gheco, Baldo
recompensa: xp 10, monedas 4
antes: R01-N01-M1
```

#### Escena
Con el cartel nuevo funcionando, Baldo tiene más clientes de los que puede atender. Te pasa una tablita.
—Hacé de tasadora un rato, maguita. Los precios me los dictan de palabra y los anoto como texto. Mostrá qué pasa si los juntás así nomás, y después el total de verdad.

#### Gheco sugiere
Acordate de que `+` entre textos los pega: `"10" + "2.5"` da `"102.5"`. Para sumar, convertí cada precio con `int()` o `float()` antes.

Para mostrar el total con dos decimales, el formato del f-string: `f"{total:.2f}"`.

#### Desafío
El mercader te pasa tres precios como texto: `"12"`, `"3.5"` y
`"7"`. Mostrá qué pasa si los "sumás" sin convertir y después el total real,
con 2 decimales.

**Para superarla:**
- Muestra qué pasa al unir los tres textos sin convertir.
- Convierte con `int()`/`float()` antes de sumar.
- Muestra el total real con 2 decimales (22.50).

#### Pasos
1. Borrá el comentario. Escribí `espada = "12"`, `escudo = "3.5"` y `pocion = "7"`.
2. Calculá: `total = int(espada) + float(escudo) + int(pocion)`
3. Mostrá: `print("Sin convertir:", espada + escudo + pocion)`
4. Mostrá: `print("Total real:", total)`
5. Mostrá: `print(f"Total con formato: {total:.2f} monedas")`
6. Tocá **Ejecutar**. La última línea tiene que decir `22.50 monedas`.

#### Código inicial
```python
# Escribí tu programa acá
```

#### Salida esperada
```
Sin convertir: 123.57
Total real: 22.5
Total con formato: 22.50 monedas
```

#### Solución
```python
"""Mision 1 - El tasador.

El mercader anota los precios como TEXTO. Hay que convertirlos a numero
antes de sumarlos: si no, "12" + "3.5" pegaria los textos ("123.5").
"""

espada = "12"
escudo = "3.5"
pocion = "7"

total = int(espada) + float(escudo) + int(pocion)
print("Sin convertir:", espada + escudo + pocion)   # une textos: '123.57'
print("Total real:", total)
print(f"Total con formato: {total:.2f} monedas")
```

#### Al superarla
Baldo compara tu total con lo que tenía en la caja y se le cae la sonrisa de pícaro.
—Justo, justo de verdad esta vez. Te contrataría.

#### Imagen
- El puesto de Baldo en el Mercado de la Aldea, con toldos verdes y cajitas de gemas.
- Mia apoya una tablita sobre el mostrador; Baldo, detrás, se rasca la cabeza; Gheco mira desde una caja.

### Micro-misión R01-N01-P7 · La ficha con formato

```meta
lugar: El Mercado de la Aldea del Script
personajes: Mia, Gheco, Baldo
recompensa: xp 10, monedas 4
antes: R01-N01-M2
```

#### Escena
Baldo saca una ficha de cliente toda desprolija: el oro con decimales que no terminan nunca, la vida como dos números sueltos y el nivel apretado en un rincón.
—Los clientes ricos quieren ver su ficha **linda**. Con puntitos de miles, con porcentaje, con el nivel de tres cifras. ¿Me la dejás presentable?

#### Gheco sugiere
Repasá los formatos del f-string, que van después de `:`:

- `{x:,.2f}` separador de miles y 2 decimales;
- `{x:.0%}` porcentaje;
- `{x:03}` completa con ceros hasta 3 cifras.

Para el porcentaje de vida, la cuenta va adentro de las llaves: `{vida / vida_max:.0%}`.

#### Desafío
Con `oro = 15230.5`, `vida = 63` y `vida_max = 90`,
mostrá el oro con separador de miles y 2 decimales, la vida como `63/90 (70%)`
y el nivel 3 como `003`.

**Para superarla:**
- El oro se ve con separador de miles y 2 decimales (15,230.50).
- La vida se ve como `63/90 (70%)`, calculando el porcentaje.
- El nivel 3 se ve como `003`.

#### Pasos
1. Borrá el comentario. Escribí `nombre = "Mia"`, `oro = 15230.5`, `vida = 63` y `vida_max = 90`.
2. `print(f"Heroína: {nombre}")`
3. `print(f"Oro:     {oro:,.2f}")` (copiá los espacios de la salida esperada).
4. `print(f"Vida:    {vida}/{vida_max} ({vida / vida_max:.0%})")`
5. `print(f"Nivel:   {3:03}")`
6. Tocá **Ejecutar** y compará, espacios incluidos.

#### Código inicial
```python
# Escribí tu programa acá
```

#### Salida esperada
```
Heroína: Mia
Oro:     15,230.50
Vida:    63/90 (70%)
Nivel:   003
```

#### Solución
```python
"""Mision 2 - La ficha con formato."""

nombre = "Mia"
oro = 15230.5
vida = 63
vida_max = 90

print(f"Heroína: {nombre}")
print(f"Oro:     {oro:,.2f}")
print(f"Vida:    {vida}/{vida_max} ({vida / vida_max:.0%})")
print(f"Nivel:   {3:03}")
```

#### Al superarla
Baldo cuelga la ficha en el puesto y un cliente de capa bordada se acerca enseguida.
—¿Ves? La gente paga más si los números se ven bien.

#### Imagen
- Una ficha de cliente de pergamino clavada en un poste del puesto, con una cinta dorada.
- Baldo se frota las manos mientras un cliente con capa bordada se acerca; Mia y Gheco miran desde el costado.

### Micro-misión R01-N01-P8 · ¿Qué tipo es?

```meta
lugar: El Mercado de la Aldea del Script
personajes: Mia, Gheco, Baldo
recompensa: xp 10, monedas 4
antes: R01-N01-M3
```

#### Escena
Baldo te propone un juego mientras cierra el puesto.
—Cinco cuentas raras. Antes de ejecutarlas, decime qué **tipo** sale de cada una. Si acertás todas, te regalo un dulce de miel.
Gheco se relame.
—Ese dulce es mío. Pensá bien.

#### Gheco sugiere
Algunas trampas para predecir antes de ejecutar:

- `/` **siempre** da `float`, aunque la división sea exacta: `8 / 2` da `4.0`;
- `True` vale `1` y `False` vale `0` cuando se suman;
- `int("08")` sí funciona: los ceros a la izquierda en un texto no molestan.

Anotá tu predicción y después verificá con `type()`.

#### Desafío
Antes de ejecutar, anotá qué tipo y qué valor da cada
expresión: `10 / 2`, `"7" + "2"`, `True + True`, `int("08")`, `3 * 1.0`. Después
verificalo con `type()`.

**Para superarla:**
- Muestra con `type()` el tipo y el valor de cada una de las cinco expresiones.
- Deja anotada (en comentarios) la predicción de cada línea antes de ejecutar.

#### Pasos
1. Borrá el comentario. Un `print` por expresión, con su tipo y su valor.
2. El primero: `print(type(10 / 2), 10 / 2)`
3. Igual con `"7" + "2"`, `True + True`, `int("08")` y `3 * 1.0`.
4. El último: `print(type(None), None)`
5. Al lado de cada uno, con `#`, anotá qué creés que da antes de ejecutar.
6. Tocá **Ejecutar** y fijate en cuáles acertaste.

#### Código inicial
```python
# Escribí tu programa acá
```

#### Salida esperada
```
<class 'float'> 5.0
<class 'str'> 72
<class 'int'> 2
<class 'int'> 8
<class 'float'> 3.0
<class 'NoneType'> None
```

#### Solución
```python
"""Mision 3 - ¿Que tipo es? Primero predecilo, despues correlo."""

print(type(10 / 2), 10 / 2)            # float: la division / SIEMPRE da float
print(type("7" + "2"), "7" + "2")      # str: une textos -> '72'
print(type(True + True), True + True)  # int: True vale 1 -> 2
print(type(int("08")), int("08"))      # int: los ceros a la izquierda se ignoran -> 8
print(type(3 * 1.0), 3 * 1.0)          # float: int mezclado con float da float
print(type(None), None)                # NoneType
```

#### Al superarla
Cinco de cinco. Baldo te da el dulce de miel y Gheco se lo come antes de que llegues a probarlo.
—Los tipos no mienten —dice con la boca llena.

#### Imagen
- El Mercado de la Aldea al cerrar, con faroles encendidos y toldos plegados.
- Baldo le da a Mia un dulce envuelto en hoja; Gheco, con la boca abierta, salta hacia el dulce.

### Encargo R01-N01-E1 · El termómetro del herrero

```meta
entrega: codigo
monedas: 1
xp: 15
```

#### Consigna

El herrero mide la forja en Celsius, pero su manual está en Fahrenheit. Hacé un
programa que pida los grados Celsius (`input`) y muestre el equivalente con un
decimal: `F = C * 9 / 5 + 32`.

#### Criterio de aprobación

- Lee los grados con `input()` y los convierte con `float()`.
- Aplica `F = C * 9 / 5 + 32`.
- Muestra el resultado con un decimal.

#### Entrada de ejemplo

```
1250
```

#### Salida esperada

```
Temperatura en °C: 1250.0 °C son 2282.0 °F
```

#### Solución de referencia

```python
"""Encargo del Gremio - El termometro del herrero.

La forja necesita pasar grados Celsius a Fahrenheit:  F = C * 9 / 5 + 32
"""

celsius = float(input("Temperatura en °C: "))
fahrenheit = celsius * 9 / 5 + 32
print(f"{celsius:.1f} °C son {fahrenheit:.1f} °F")
```

#### Pruebas

##### Cero
```entrada
0
```
```salida
Temperatura en °C: 0.0 °C son 32.0 °F
```

##### Bajo cero
```entrada
-40
```
```salida
Temperatura en °C: -40.0 °C son -40.0 °F
```

##### Con decimales
```entrada
36.6
```
```salida
Temperatura en °C: 36.6 °C son 97.9 °F
```

### Prueba del sello

#### ¿Qué tipo tiene el valor que devuelve `input()`? ¿Cómo lo pasás a número?

Siempre `str` (texto). Se pasa a número con `int(...)` o `float(...)`.

#### ¿Qué diferencia hay entre `int(2.7)` y `round(2.7)`?

`int(2.7)` **corta** los decimales y da `2`; `round(2.7)` redondea y da `3`.

#### Nombrá cuatro valores que sean "falsos" al convertirlos con `bool()`.

Por ejemplo `0`, `0.0`, `""` (texto vacío) y `None`. También las colecciones vacías.

#### ¿Por qué `0.1 + 0.2` no da exactamente `0.3`?

Porque la computadora guarda los decimales en binario y algunos, como 0.1, no tienen una representación exacta: queda un error mínimo.

#### ¿Qué muestra `f"{0.456:.1%}"`?

`45.6%`: multiplica por 100 y deja un decimal.

### Soluciones (docente)

Material original: `17-Python/02-Tipos` (soluciones completas en `soluciones/`).

Clave pedagógica: la diferencia entre el tipo del **valor** y la variable. Si alguien pregunta por `Decimal`, se ve en Módulos (R01-N10).

## R01-N02 · Operadores

```meta
tipo: tema
padre: R01-N01
precio: 10
criatura: ogro
temas: prog.operadores
```

### Crónica

Para salir de la Aldea hay que cruzar **el Puente del Juicio**, de piedra negra, con una serpiente tallada en el arco. El Guardián del Puente solo deja pasar a quien sabe **calcular** su daño, **comparar** fuerzas y **combinar** condiciones sin equivocarse: «nivel 5 o más, con llave o con magia, y sin maldición».

—Un error en el orden de las palabras —retumba el Guardián— y el puente se derrumba.

### Objetivos

Usar todos los operadores de Python: aritméticos, de asignación, de comparación,
lógicos, de pertenencia y de identidad, y saber en qué orden se evalúan.

### Antes de empezar

- Variables y f-strings (01).
- Tipos `int`, `float`, `str`, `bool`, `None` (02).

### Explicación

#### Aritméticos
| Operador | Nombre | `17 ? 5` |
|---|---|---|
| `+` `-` `*` | suma, resta, producto | `22`, `12`, `85` |
| `/` | división | `3.4` (**siempre** da `float`, incluso `10 / 2` → `5.0`) |
| `//` | división entera | `3` (redondea **hacia abajo**: `-7 // 2` → `-4`) |
| `%` | resto (módulo) | `2` |
| `**` | potencia | `2 ** 10` → `1024` |

Usos típicos: `n % 2 == 0` (¿es par?), `seg // 60` y `seg % 60` (minutos y
segundos), `turno % 3 == 0` (cada 3 turnos).

Con textos: `"ab" + "cd"` → `"abcd"` y `"ja" * 3` → `"jajaja"` (se ve en 04).

#### Asignación aumentada
`oro += 25` es lo mismo que `oro = oro + 25`. Existen `+=`, `-=`, `*=`, `/=`,
`//=`, `%=` y `**=`. (Python **no** tiene `++` ni `--`.)

#### Comparación
`==` (igual), `!=` (distinto), `<`, `<=`, `>`, `>=`. Siempre devuelven `True` o `False`.
- **`=` asigna y `==` compara.** Confundirlos es el error más común.
- Se pueden **encadenar**: `30 <= vida < 70` equivale a `30 <= vida and vida < 70`.
- Los textos se comparan en orden alfabético, letra por letra, según el código
  de cada carácter: las **mayúsculas van antes que las minúsculas** (`"Baldo" < "ana"`).

#### Lógicos: `and`, `or`, `not`
| Expresión | Es verdadera cuando… |
|---|---|
| `a and b` | las dos son verdaderas |
| `a or b` | al menos una es verdadera |
| `not a` | `a` es falsa |

- **Cortocircuito:** en `a and b`, si `a` es falsa, `b` **ni se evalúa**. En
  `a or b`, si `a` es verdadera, tampoco. Sirve para proteger operaciones
  peligrosas: `oro > 0 and 100 / oro > 10` nunca divide por cero.
- **Devuelven uno de los operandos**, no necesariamente `True`/`False`.
  `apodo or "Anónimo"` da `apodo` si no está vacío y `"Anónimo"` si lo está: es
  la forma corta de poner un **valor por defecto**.

#### Pertenencia: `in` y `not in`
`"r" in "orco"` → `True`. Pregunta si algo está **dentro** de otra cosa. Funciona
con textos y con todas las colecciones (06–07).

#### Identidad: `is` y `is not`
`==` pregunta si dos cosas **valen lo mismo**; `is` pregunta si son **el mismo
objeto**. Por ahora, la regla es simple:
- Para `None` usá **siempre** `is`: `if objetivo is None`.
- Para números, textos y todo lo demás usá **siempre** `==`.

La diferencia de fondo se entiende en 08 (referencias).

#### Precedencia (de mayor a menor)
| Prioridad | Operadores |
|---|---|
| 1 | `( )` |
| 2 | `**` (se agrupa de derecha a izquierda: `2 ** 3 ** 2` = `2 ** 9`) |
| 3 | `-x` (signo) |
| 4 | `*` `/` `//` `%` |
| 5 | `+` `-` |
| 6 | comparaciones: `<` `<=` `>` `>=` `==` `!=` `in` `not in` `is` `is not` |
| 7 | `not` |
| 8 | `and` |
| 9 | `or` |

Trampas: `-2 ** 2` da `-4` (la potencia va antes que el signo), y `and` va antes
que `or`. **Ante la duda, usá paréntesis**: no cuestan nada y hacen el código más
claro.

### Código de ejemplo

```python
"""03 - Operadores.

Los operadores combinan valores: hacen cuentas (+ - * /), comparan (< == !=),
combinan condiciones (and or not) y preguntan pertenencia (in) o identidad (is).
"""

# =========================================================
# Aritmeticos
# =========================================================
ataque = 17
defensa = 5
print("suma       ", ataque + defensa)    # 22
print("resta      ", ataque - defensa)    # 12
print("producto   ", ataque * defensa)    # 85
print("division   ", ataque / defensa)    # 3.4  -> SIEMPRE da float
print("div entera ", ataque // defensa)   # 3    -> descarta los decimales (redondea hacia abajo)
print("resto      ", ataque % defensa)    # 2    -> lo que sobra de la division entera
print("potencia   ", 2 ** 10)             # 1024

# // redondea hacia ABAJO (hacia menos infinito), tambien con negativos
print("-7 // 2 =", -7 // 2)               # -4, no -3

# Usos tipicos de // y %
segundos = 135
print(f"{segundos} s = {segundos // 60} min {segundos % 60} s")
turno = 7
print("¿turno par?", turno % 2 == 0)

# =========================================================
# Asignacion aumentada: modificar una variable usando su propio valor
# =========================================================
oro = 100
oro += 25       # igual que oro = oro + 25
oro -= 10       # oro = oro - 10
oro *= 2        # oro = oro * 2
oro //= 3       # oro = oro // 3
print("oro final:", oro)

# =========================================================
# Comparacion: siempre devuelven True o False
# =========================================================
vida = 35
print("vida == 35 ->", vida == 35)    # igual (dos signos =)
print("vida != 0  ->", vida != 0)     # distinto
print("vida < 30  ->", vida < 30)
print("vida >= 30 ->", vida >= 30)

# Comparaciones encadenadas: se leen como en matematica
print("¿vida entre 30 y 70?", 30 <= vida < 70)

# Los textos se comparan en orden alfabetico (por codigo de cada letra)
print('"ana" < "tilo" ->', "ana" < "tilo")
print('"Baldo" < "ana"  ->', "Baldo" < "ana")    # las MAYUSCULAS van antes que las minusculas

# =========================================================
# Logicos: and, or, not
# =========================================================
tiene_llave = True
es_de_noche = False
print("abre la puerta:", tiene_llave and not es_de_noche)
print("hay luz:", es_de_noche or tiene_llave)

# Cortocircuito: Python deja de evaluar en cuanto sabe el resultado.
# Aca, como oro_en_bolsa es 0, la division NUNCA se hace (no hay error).
oro_en_bolsa = 0
print("¿puede repartir?", oro_en_bolsa > 0 and 100 / oro_en_bolsa > 10)

# and / or devuelven UNO DE LOS VALORES, no necesariamente True/False.
# 'or' devuelve el primero que sea verdadero: sirve para dar un valor por defecto.
apodo = ""
print("se presenta como:", apodo or "Viajero anónimo")

# =========================================================
# Pertenencia: in / not in
# =========================================================
print("¿'r' está en 'orco'?", "r" in "orco")
print("¿'dragon' está en 'jefe dragon rojo'?", "dragon" in "jefe dragon rojo")
print("¿'z' NO está en 'slime'?", "z" not in "slime")

# =========================================================
# Identidad: is  (¿es EL MISMO objeto?)  vs  ==  (¿vale lo mismo?)
# =========================================================
objetivo = None
print("objetivo is None:", objetivo is None)   # para None se usa SIEMPRE 'is'
# Para comparar valores (numeros, textos) se usa SIEMPRE '=='.
# La diferencia entre 'is' y '==' se ve a fondo en 08.

# =========================================================
# Precedencia: que se calcula primero
# =========================================================
print("2 + 3 * 4   =", 2 + 3 * 4)        # 14: * antes que +
print("(2 + 3) * 4 =", (2 + 3) * 4)      # 20: los parentesis mandan
print("-2 ** 2     =", -2 ** 2)          # -4: ** antes que el signo menos
print("2 ** 3 ** 2 =", 2 ** 3 ** 2)      # 512: ** se agrupa de derecha a izquierda

# Formula de daño del Valle: se lee mejor con parentesis aunque no hagan falta
multiplicador_critico = 2
danio = (ataque - defensa) * multiplicador_critico
print("daño:", danio)
```

### Salida esperada

```
suma        22
resta       12
producto    85
division    3.4
div entera  3
resto       2
potencia    1024
-7 // 2 = -4
135 s = 2 min 15 s
¿turno par? False
oro final: 76
vida == 35 -> True
vida != 0  -> True
vida < 30  -> False
vida >= 30 -> True
¿vida entre 30 y 70? True
"ana" < "tilo" -> True
"Baldo" < "ana"  -> True
abre la puerta: True
hay luz: True
¿puede repartir? False
se presenta como: Viajero anónimo
¿'r' está en 'orco'? True
¿'dragon' está en 'jefe dragon rojo'? True
¿'z' NO está en 'slime'? True
objetivo is None: True
2 + 3 * 4   = 14
(2 + 3) * 4 = 20
-2 ** 2     = -4
2 ** 3 ** 2 = 512
daño: 24
```

### ¿Para qué sirve?

Los operadores están en cada regla de negocio: "envío gratis si la compra supera $30.000 **o** es cliente premium", "descuento si es jubilado **y** paga en efectivo". El `%` sirve para saber si un número es par, repartir turnos o armar relojes (`segundos // 60`, `segundos % 60`), y el cortocircuito evita divisiones por cero en planillas y reportes.

### Errores habituales

**Slime: `=` en lugar de `==`.** Python lo detecta y hasta sugiere el arreglo:
```
    if x = 5:
       ^^^^^
SyntaxError: invalid syntax. Maybe you meant '==' or ':=' instead of '='?
```

**Goblin: dividir por cero** (`ZeroDivisionError: division by zero`). Protegé la
división con cortocircuito (`n != 0 and total / n`) o con un `if` (05).

**Ogros (corre, pero calcula mal):**
- Esperar un entero de `/`: `10 / 2` es `5.0`. Si necesitás un entero, usá `//`.
- Olvidar que `and` va antes que `or`: `a and b or c` es `(a and b) or c`.
- `x == 1 or 2` **siempre** es verdadero (`2` es verdadero). Lo correcto es
  `x == 1 or x == 2` (o `x in (1, 2)`, en 06).
- Comparar números que vienen de `input()` sin convertir: `"10" < "9"` es
  `True` (compara letras, no números).
- `-7 // 2` da `-4`, no `-3`: `//` redondea hacia abajo, no "corta".

### Micro-misión R01-N02-P1 · Los golpes que hacen falta

```meta
lugar: El Puente del Juicio
personajes: Mia, Gheco, el Guardián del Puente
carta: Aritméticos | + - * / · // división entera · % resto · ** potencia
recompensa: xp 10, oro 10
```

#### Escena
El cartel de Baldo tenía razón: el puente es de piedra negra, y en el arco se enrosca una **serpiente tallada** tan grande como el río. Cuando ponés un pie encima, sus ojos de musgo se encienden.
—Nadie cruza sin saber **calcular** —retumba—. Primera pregunta, aprendiz: si cada golpe tuyo quita 7 de vida, ¿cuántos golpes **enteros** necesitás para un enemigo de 50? ¿Y cuánta vida le queda después?

#### Gheco sugiere
Python tiene tres formas de dividir:

- `/` divide con decimales: `17 / 5` da `3.4`;
- `//` da la **división entera**, cuántas veces entra: `17 // 5` da `3`;
- `%` da el **resto**, lo que sobra: `17 % 5` da `2`.

Como repartir 17 caramelos en bolsitas de 5: salen 3 bolsitas y sobran 2. `//` y `%` son la pareja que más se usa para repartir y contar.

#### Desafío
Completá con los operadores que faltan.

#### Pasos
1. Hay dos `___`.
2. En `Golpes enteros`, cambiá `___` por `//` (división entera).
3. En `Le queda`, cambiá `___` por `%` (lo que sobra).
4. Tocá **Ejecutar**. Tienen que salir 7 y 1.

#### Código inicial
```python
vida = 50
golpe = 7
print(f"Golpes enteros: {vida ___ golpe}")
print(f"Le queda: {vida ___ golpe}")
print(f"Golpes exactos: {vida / golpe:.2f}")
```

#### Salida esperada
```
Golpes enteros: 7
Le queda: 1
Golpes exactos: 7.14
```

#### Solución
```python
vida = 50
golpe = 7
print(f"Golpes enteros: {vida // golpe}")
print(f"Le queda: {vida % golpe}")
print(f"Golpes exactos: {vida / golpe:.2f}")
```

#### Al superarla
Se enciende la primera de las cinco runas talladas en la baranda del puente. El Guardián gruñe, que en piedra es lo más parecido a estar conforme.

#### Imagen
- El Puente del Juicio de noche: piedra negra sobre un río que brilla verde, con una serpiente gigante tallada en el arco y ojos de musgo encendidos.
- Mia, chiquita frente a la escultura, con el pergamino abierto donde brillan `//` y `%`.
- Gheco flota a su lado contando con los dedos.
- En la baranda, cinco runas: la primera encendida.

### Micro-misión R01-N02-P2 · La cuenta de la energía

```meta
lugar: El Puente del Juicio
personajes: Mia, Gheco, el Guardián del Puente
carta: Asignación aumentada | x += 3 · x -= 5 · x *= 2 · x //= 2 (es x = x + 3, etc.)
recompensa: xp 10, oro 10
```

#### Escena
—Segunda pregunta. —El Guardián entrecierra los ojos—. Tenés 20 de energía. Cruzar el primer tramo te cuesta 5. En el medio hay una fuente que te devuelve 3. Y si llegás al final, el puente **duplica** lo que te quede. ¿Con cuánto llegás?

#### Gheco sugiere
Para cambiar una variable usando su propio valor hay atajos:

- `puntos += 10` es lo mismo que `puntos = puntos + 10`;
- `puntos -= 3` resta 3;
- también existen `*=`, `//=` y `%=`.

#### Desafío
Escribí cada paso con un atajo y mostrá la energía después de cada uno.

#### Pasos
1. Hay tres `___`, uno por paso.
2. El primero resta 5: `-=`. El segundo suma 3: `+=`. El tercero duplica: `*=`.
3. Quedan: `energia -= 5`, `energia += 3` y `energia *= 2`.
4. Tocá **Ejecutar**. Tienen que salir 15, 18 y 36.

#### Código inicial
```python
energia = 20
energia ___ 5
print(f"Primer tramo: {energia}")
energia ___ 3
print(f"La fuente: {energia}")
energia ___ 2
print(f"Al final: {energia}")
```

#### Salida esperada
```
Primer tramo: 15
La fuente: 18
Al final: 36
```

#### Solución
```python
energia = 20
energia -= 5
print(f"Primer tramo: {energia}")
energia += 3
print(f"La fuente: {energia}")
energia *= 2
print(f"Al final: {energia}")
```

#### Al superarla
Se enciende la segunda runa. Del medio del puente brota, de verdad, una fuente chiquita de agua verde. Gheco mete la cola y se ríe porque le hace cosquillas.

#### Imagen
- El medio del Puente del Juicio: una fuente pequeña de agua verde luminosa brota de la piedra.
- Gheco moja la cola en la fuente y se ríe.
- Mia anota en el pergamino `energia += 3`.
- Dos runas encendidas en la baranda.

### Micro-misión R01-N02-P3 · ¿Quién es más fuerte?

```meta
lugar: El Puente del Juicio
personajes: Mia, Gheco, el Guardián del Puente
carta: Comparación | == != < > <= >= · encadenadas: 10 <= x < 20 · dan True o False
recompensa: xp 10, oro 10
```

#### Escena
—Tercera. —La voz del Guardián hace temblar el agua—. Tu fuerza es 12; la mía, 15. Decime sin miedo si sos más fuerte que yo. Decime si tu fuerza está entre 10 y 20, que es lo que pide el puente. Y decime si «Mia» y «mia» son el mismo nombre.

#### Gheco sugiere
Una **comparación** es una pregunta que Python contesta con `True` (verdad) o `False` (mentira):

- `>` mayor, `<` menor, `>=` mayor o igual, `<=` menor o igual;
- `==` ¿son iguales? (dos signos);
- `!=` ¿son distintos?

Se pueden encadenar como en matemática: `0 <= edad < 18`. Ojo: un solo `=` **guarda**; dos `==` **preguntan**. Y las mayúsculas cuentan: `"Ana" == "ana"` es `False`.

#### Desafío
Escribí las tres comparaciones.

#### Pasos
1. Hay tres `___`.
2. El primero pregunta si Mia es más fuerte: `>`.
3. El segundo, si está entre 10 y 20: `<`. Queda `10 <= fuerza_mia < 20`.
4. El tercero, si los textos son iguales: `==`.
5. Tocá **Ejecutar**. Tienen que salir `False`, `True` y `False`.

#### Código inicial
```python
fuerza_mia = 12
fuerza_guardian = 15
print(fuerza_mia ___ fuerza_guardian)
print(10 <= fuerza_mia ___ 20)
print("Mia" ___ "mia")
```

#### Salida esperada
```
False
True
False
```

#### Solución
```python
fuerza_mia = 12
fuerza_guardian = 15
print(fuerza_mia > fuerza_guardian)
print(10 <= fuerza_mia < 20)
print("Mia" == "mia")
```

#### Al superarla
—No sos más fuerte que yo —dice el Guardián, y por primera vez suena divertido—. Pero no mentiste. Eso vale más.
Se enciende la tercera runa.

#### Imagen
- Primer plano de la cabeza de piedra del Guardián, a centímetros de Mia.
- Entre los dos flotan tres resultados de luz: `False`, `True`, `False`.
- Mia sostiene la mirada, con las manos apretando el pergamino; Gheco se esconde detrás de su coleta.

### Micro-misión R01-N02-P4 · La regla del puente

```meta
lugar: El Puente del Juicio
personajes: Mia, Gheco, el Guardián del Puente
carta: Lógicos | and · or · not · cortocircuito · valor por defecto: nombre or "Anónimo"
recompensa: xp 15, oro 15
```

#### Escena
En la piedra del arco aparece grabada la regla del puente:
*«Pasa quien tenga nivel 5 o más y una llave, **o** quien sea maga y no esté maldita.»*
Tenés nivel 3, no tenés llave, sos aprendiz de maga y, que sepas, no estás maldita.
—¿Y cómo te llamo? —agrega el Guardián—. No me dijiste tu título. Si no tenés, te llamo «Aprendiz».

#### Gheco sugiere
Para juntar preguntas:

- `and`: tienen que cumplirse **las dos**;
- `or`: alcanza con **una**;
- `not`: da vuelta la respuesta.

`and` se hace antes que `or`; los paréntesis lo dejan más claro.

Un truco útil: `apodo or "Sin nombre"` da `apodo` si tiene algo y, si está vacío, `"Sin nombre"`.

#### Desafío
Escribí la regla del puente con `and`, `or` y `not`, y el título con `or`.

#### Pasos
1. Buscá `pasa = ___`.
2. Cambiá `___` por `(nivel >= 5 and tiene_llave) or (es_maga and not maldita)`.
3. Buscá `{___}` en la última línea.
4. Cambiá `___` por `titulo or 'Aprendiz'` (con comillas simples adentro).
5. Tocá **Ejecutar**. Tienen que salir `True` y `Aprendiz`.

#### Código inicial
```python
nivel = 3
tiene_llave = False
es_maga = True
maldita = False
titulo = ""
pasa = ___
print(f"¿Pasa? {pasa}")
print(f"Te llaman: {___}")
```

#### Salida esperada
```
¿Pasa? True
Te llaman: Aprendiz
```

#### Solución
```python
nivel = 3
tiene_llave = False
es_maga = True
maldita = False
titulo = ""
pasa = (nivel >= 5 and tiene_llave) or (es_maga and not maldita)
print(f"¿Pasa? {pasa}")
print(f"Te llaman: {titulo or 'Aprendiz'}")
```

#### Al superarla
La cuarta runa se enciende con un brillo violeta, del mismo color que tu túnica. Por un segundo, **una de las runas apagadas de tu túnica parpadea**, como si te reconociera. Después se apaga.

#### Imagen
- La regla del puente grabada en la piedra del arco, con `and`, `or` y `not` brillando.
- Mia mira sorprendida el borde de su túnica: una runa bordada parpadea en violeta.
- Cuatro runas encendidas en la baranda.

### Micro-misión R01-N02-P5 · La llave del puente

```meta
lugar: El Puente del Juicio
personajes: Mia, Gheco, el Guardián del Puente
carta: Pertenencia e identidad | "x" in texto · x is None · precedencia: * antes que +
recompensa: xp 15, oro 20
item: Llave del Puente
```

#### Escena
—Última —dice el Guardián, y abre la boca de piedra. Adentro, sobre la lengua, hay una **llave verde**—. Es tuya si me decís tres cosas: si la palabra «serpiente» está en mi nombre, si de verdad **no** tenías llave (si tu llave era `None`) y cuánto da `2 + 3 * 4`, que los apurados siempre contestan mal.

#### Gheco sugiere
Tres preguntas más:

- `"sol" in texto` pregunta si un texto está **adentro** de otro;
- para saber si algo es `None` se usa `is`: `valor is None`;
- las cuentas siguen el orden de la escuela: primero `*` y `/`, después `+` y `-`. Si dudás, paréntesis: `(2 + 3) * 4`.

#### Desafío
Completá las tres preguntas del Guardián.

#### Pasos
1. Hay tres `___`.
2. El primero pregunta si una palabra está adentro del texto: `in`.
3. El segundo pregunta si es «nada»: `is`. Queda `llave is None`.
4. El tercero es la misma cuenta con paréntesis: `(2 + 3) * 4`.
5. Tocá **Ejecutar**. Tienen que salir `True`, `True` y `14 20`.

#### Código inicial
```python
nombre = "Guardián del puente, la serpiente de piedra"
llave = None
print("serpiente" ___ nombre)
print(llave ___ None)
print(2 + 3 * 4, ___)
```

#### Salida esperada
```
True
True
14 20
```

#### Solución
```python
nombre = "Guardián del puente, la serpiente de piedra"
llave = None
print("serpiente" in nombre)
print(llave is None)
print(2 + 3 * 4, (2 + 3) * 4)
```

#### Al superarla
Las cinco runas brillan a la vez. El Guardián deja caer la **Llave del Puente** en tu mano y se vuelve a quedar quieto, piedra otra vez.
Del otro lado del río, entre los faroles de la Aldea, hay una casa con la puerta abierta y montañas de carteles afuera: **la Casa de los Copistas**. Alguien adentro está gritando que nadie entiende lo que escribe.

#### Imagen
- El Guardián de piedra con la boca abierta; sobre su lengua, una llave verde brillante.
- Mia estira la mano para tomarla.
- Las cinco runas de la baranda encendidas.
- Al fondo, cruzando el río, una casa con carteles amontonados en la puerta.

### Micro-misión R01-N02-P6 · El reloj de arena

```meta
lugar: El Puente del Juicio
personajes: Mia, Gheco
recompensa: xp 10, monedas 4
antes: R01-N02-M1
```

#### Escena
Ya del otro lado del puente, encontrás un reloj de arena enorme clavado en la piedra, con una marca: lleva cuatro mil segundos corriendo. Gheco golpea el vidrio.
—¿Cuántas horas son eso? Sin ir contando de a uno, eh.

#### Gheco sugiere
Para pasar segundos a horas, minutos y segundos, `//` (cuántas veces entra) y `%` (lo que sobra):

- una hora tiene 3600 segundos: `total // 3600` son las horas y `total % 3600` lo que sobra;
- con lo que sobra, `// 60` da los minutos y `% 60` los segundos.

Para que se vea `05` y no `5`: `{m:02}` en el f-string.

#### Desafío
Pasá 4000 segundos a horas, minutos y segundos usando
solo `//` y `%`, y mostralo también como `01:06:40`.

**Para superarla:**
- Usa solo `//` y `%` para calcular horas, minutos y segundos.
- Muestra `4000 segundos = 1 h 6 min 40 s`.
- Muestra el formato reloj `01:06:40`.

#### Pasos
1. Borrá el comentario. Escribí `total = 4000`.
2. `horas = total // 3600` y `resto = total % 3600`
3. `minutos = resto // 60` y `segundos = resto % 60`
4. Mostrá: `print(f"{total} segundos = {horas} h {minutos} min {segundos} s")`
5. Mostrá: `print(f"Formato reloj: {horas:02}:{minutos:02}:{segundos:02}")`
6. Tocá **Ejecutar**. Tiene que salir `01:06:40`.

#### Código inicial
```python
# Escribí tu programa acá
```

#### Salida esperada
```
4000 segundos = 1 h 6 min 40 s
Formato reloj: 01:06:40
```

#### Solución
```python
"""Mision 1 - El reloj de arena: pasar segundos a horas, minutos y segundos."""

total = 4000

horas = total // 3600
resto = total % 3600          # los segundos que no llegaron a formar una hora
minutos = resto // 60
segundos = resto % 60

print(f"{total} segundos = {horas} h {minutos} min {segundos} s")
print(f"Formato reloj: {horas:02}:{minutos:02}:{segundos:02}")
```

#### Al superarla
Una hora, seis minutos y cuarenta segundos. La arena termina de caer justo cuando lo decís.
—Puntual —dice Gheco—. Me gusta.

#### Imagen
- Un reloj de arena gigante de bronce clavado en la piedra junto al Puente del Juicio, de noche.
- Mia mira la arena caer; Gheco golpea el vidrio con la pata.

### Micro-misión R01-N02-P7 · El Puente del Juicio

```meta
lugar: El Puente del Juicio
personajes: Mia, Gheco
recompensa: xp 10, monedas 4
antes: R01-N02-M2
```

#### Escena
Grabada en la baranda del puente está la regla completa del Guardián. Gheco la lee en voz alta y se enreda.
—Nivel cinco o más, **y** llave **o** magia, **y no** maldito… ¿Vos pasabas? ¿Y Sila? ¿Y Baldo, con la cara de maldito que tiene?
—Probala con los tres —le decís—. Y después sin paréntesis, a ver qué pasa.

#### Gheco sugiere
`and` se hace antes que `or`. Sin paréntesis, `a and b or c` se lee `(a and b) or c`, y eso puede dejar pasar a quien no debería.

Escribí la regla con paréntesis para que diga exactamente lo que quiere decir: lo que va junto, entre paréntesis.

#### Desafío
Pasa quien tiene nivel 5 o más, **y** (llave **o**
magia), **y no** está maldito. Evaluá la regla para Mia (nivel 6, con llave),
Sila (nivel 5, maga, sin llave) y Baldo (nivel 8, con llave, maldito). Después
probá la regla **sin paréntesis** con un aprendiz mago de nivel 1 y explicá
por qué cambia el resultado.

**Para superarla:**
- Evalúa la regla con paréntesis para Mia (True), Sila (True) y Baldo (False).
- Prueba la regla sin paréntesis con el aprendiz y muestra que cambia el resultado.
- Explica en un comentario que `and` se evalúa antes que `or`.

#### Pasos
1. Borrá el comentario. Mia: `nivel = 6`, `tiene_llave = True`, `es_mago = False`, `maldito = False`.
2. `print("Mia puede entrar:", nivel >= 5 and (tiene_llave or es_mago) and not maldito)`
3. Sila: cambiá `nivel = 5`, `tiene_llave = False`, `es_mago = True`, y el mismo `print` con `"Sila puede entrar: "` (con un espacio al final del texto).
4. Baldo: `nivel = 8`, `tiene_llave = True`, `es_mago = False`, `maldito = True`, y el `print` con `"Baldo puede entrar: "`.
5. El aprendiz: `nivel = 1`, `tiene_llave = False`, `es_mago = True`, `maldito = False`.
6. Sin paréntesis: `print("Aprendiz, SIN parentesis:", nivel >= 5 and tiene_llave or es_mago and not maldito)`. Y con paréntesis, la regla de siempre con `"Aprendiz, CON parentesis:"`.
7. En un comentario `#`, explicá que `and` se hace antes que `or`.
8. Tocá **Ejecutar** y compará renglón por renglón.

#### Código inicial
```python
# Escribí tu programa acá
```

#### Salida esperada
```
Mia puede entrar: True
Sila puede entrar:  True
Baldo puede entrar:  False
Aprendiz, SIN parentesis: True
Aprendiz, CON parentesis: False
```

#### Solución
```python
"""Mision 2 - ¿Quien puede entrar a la mazmorra?

Regla: nivel 5 o mas, Y (tener la llave O ser mago), Y NO estar maldito.
Los parentesis son OBLIGATORIOS: 'and' se evalua antes que 'or'.
"""

# Mia: nivel 6, con llave, todavia sin magia, no esta maldita
nivel = 6
tiene_llave = True
es_mago = False
maldito = False
print("Mia puede entrar:", nivel >= 5 and (tiene_llave or es_mago) and not maldito)

# Sila: nivel 5, sin llave, pero es maga
nivel = 5
tiene_llave = False
es_mago = True
print("Sila puede entrar: ", nivel >= 5 and (tiene_llave or es_mago) and not maldito)

# Baldo: nivel 8, con llave, pero MALDITO
nivel = 8
tiene_llave = True
es_mago = False
maldito = True
print("Baldo puede entrar: ", nivel >= 5 and (tiene_llave or es_mago) and not maldito)

# Un aprendiz mago de nivel 1: sin parentesis la condicion cambia de significado.
#   nivel >= 5 and tiene_llave or es_mago and not maldito
#   se agrupa como:  (nivel >= 5 and tiene_llave) or (es_mago and not maldito)
nivel = 1
tiene_llave = False
es_mago = True
maldito = False
print("Aprendiz, SIN parentesis:", nivel >= 5 and tiene_llave or es_mago and not maldito)
print("Aprendiz, CON parentesis:", nivel >= 5 and (tiene_llave or es_mago) and not maldito)
```

#### Al superarla
Con paréntesis, la regla deja pasar a quien tiene que pasar. Sin ellos, cualquier aprendiz con un poco de magia cruzaría el puente.
—Por eso el Guardián los talló tan grandes —dice Gheco.

#### Imagen
- La baranda de piedra del Puente del Juicio, con runas talladas grandes que brillan en violeta.
- Mia pasa la mano por las runas; Gheco, sobre la baranda, cuenta con los dedos.

### Micro-misión R01-N02-P8 · Predicción

```meta
lugar: El Puente del Juicio
personajes: Mia, Gheco
recompensa: xp 10, monedas 4
antes: R01-N02-M3
```

#### Escena
Al pie del puente hay un muñeco de práctica con una espada de madera. Gheco le pone números: veinte de ataque, seis de defensa.
—Seis cuentas. Antes de ejecutar, adiviná qué da cada una. El que pierde, carga la mochila hasta la Aldea.

#### Gheco sugiere
El orden en que Python hace las cosas:

1. lo que está entre paréntesis;
2. `**` (potencia);
3. `*`, `/`, `//` y `%`;
4. `+` y `-`;
5. las comparaciones;
6. `not`, después `and` y al final `or`.

`1 < x < 10` es una comparación encadenada: las dos tienen que cumplirse.

#### Desafío
Con `ataque = 20` y `defensa = 6`, anotá qué da cada línea antes
de ejecutarla: `ataque - defensa * 2`, `(ataque - defensa) * 2`,
`ataque // defensa + 1`, `ataque % defensa ** 2`,
`not ataque > 10 or defensa`, `1 < ataque < 10`.

**Para superarla:**
- Anota en comentarios la predicción de cada una de las seis líneas.
- Ejecuta y compara: explica al menos las que no acertó.

#### Pasos
1. Borrá el comentario. Escribí `ataque = 20` y `defensa = 6`.
2. Un `print` por expresión, en el orden del desafío. El primero: `print(ataque - defensa * 2)`
3. Son seis: `ataque - defensa * 2`, `(ataque - defensa) * 2`, `ataque // defensa + 1`, `ataque % defensa ** 2`, `not ataque > 10 or defensa` y `1 < ataque < 10`.
4. Al lado de cada uno, con `#`, anotá qué creés que da antes de ejecutar.
5. Tocá **Ejecutar** y explicá con un comentario las que no acertaste.

#### Código inicial
```python
# Escribí tu programa acá
```

#### Salida esperada
```
8
28
4
20
6
False
```

#### Solución
```python
"""Mision 3 - Predecir el resultado (precedencia). Anotalos ANTES de correr."""

ataque = 20
defensa = 6
print(ataque - defensa * 2)          # 8:   * antes que -
print((ataque - defensa) * 2)        # 28
print(ataque // defensa + 1)         # 4:   20 // 6 = 3, mas 1
print(ataque % defensa ** 2)         # 20:  6 ** 2 = 36; 20 % 36 = 20
print(not ataque > 10 or defensa)    # 6:   (not True) or 6 -> False or 6 -> 6
print(1 < ataque < 10)               # False: 20 no es menor que 10
```

#### Al superarla
Ganaste. Gheco se trepa a la mochila y protesta todo el camino de vuelta.
—La próxima pongo yo los números.

#### Imagen
- Un muñeco de práctica de paja con una espada de madera, al pie del Puente del Juicio.
- Mia apunta con el dedo al muñeco; Gheco, encima de una mochila enorme, la mira con fastidio.

### Encargo R01-N02-E1 · El calendario del escriba

```meta
entrega: codigo
monedas: 1
xp: 15
```

#### Consigna

El escriba necesita saber si un año es **bisiesto**: lo es si es divisible por 4
y no por 100, **o** si es divisible por 400. Escribí la expresión y probala con
1900, 2000, 2024 y 2026 (resultado: `False`, `True`, `True`, `False`).

#### Criterio de aprobación

- Escribe la regla del bisiesto en una sola expresión, con paréntesis.
- Da False, True, True y False para 1900, 2000, 2024 y 2026.

#### Salida esperada

```
1900 False
2000 True
2024 True
2026 False
```

#### Solución de referencia

```python
"""Encargo del Gremio - El calendario del escriba: ¿el anio es bisiesto?

Es bisiesto si es divisible por 4 y NO por 100, o si es divisible por 400.
"""

anio = 1900
print(anio, (anio % 4 == 0 and anio % 100 != 0) or anio % 400 == 0)
anio = 2000
print(anio, (anio % 4 == 0 and anio % 100 != 0) or anio % 400 == 0)
anio = 2024
print(anio, (anio % 4 == 0 and anio % 100 != 0) or anio % 400 == 0)
anio = 2026
print(anio, (anio % 4 == 0 and anio % 100 != 0) or anio % 400 == 0)
```

### Prueba del sello

#### ¿Qué dan `7 / 2`, `7 // 2` y `7 % 2`?

`3.5`, `3` y `1`.

#### ¿Qué diferencia hay entre `=` y `==`?

`=` **asigna** un valor a un nombre; `==` **compara** dos valores y da `True` o `False`.

#### ¿Qué devuelve `"" or "Anónimo"`? ¿Y `"Mia" or "Anónimo"`?

`"" or "Anónimo"` da `"Anónimo"` (el texto vacío es falso). `"Mia" or "Anónimo"` da `"Mia"`.

#### ¿Por qué `oro > 0 and 100 / oro > 10` no falla cuando `oro` es 0?

Por el cortocircuito: como `oro > 0` es falso, el `and` ya sabe que el resultado es falso y no evalúa la división.

#### ¿Cuándo se usa `is` y cuándo `==`?

`is` para preguntar por `None` (`x is None`); `==` para comparar valores (números, textos y todo lo demás).

#### ¿Cuánto vale `2 + 3 * 2 ** 2`?

`14`: primero `2 ** 2 = 4`, después `3 * 4 = 12`, y al final `2 + 12`.

### Soluciones (docente)

Material original: `17-Python/03-Operadores` (soluciones completas en `soluciones/`).

La misión 2 es la que más cuesta: pedir que escriban la condición del aprendiz agrupada a mano (`(a and b) or (c and not d)`) antes de ejecutar.

## R01-N03 · Strings: el texto

```meta
tipo: tema
padre: R01-N02
precio: 10
criatura: orco
temas: prog.cadenas
```

### Crónica

Del otro lado del río, la **Casa de los Copistas** está tapada de carteles: espacios de más, mayúsculas mezcladas, mensajes que solo se leen al revés. La Copista no da abasto y le pide ayuda a Mia.

—Un texto es una **fila de letras** —le explica Gheco—. Si sabés contarlas, cortarlas y transformarlas, ningún cartel se te va a resistir.

En un cartel viejo, escrito con una claridad perfecta, aparece otra vez **el vitral** del papelito de Baldo. Esta vez, como firma.

### Objetivos

Manejar texto con soltura: acceder a caracteres por posición, cortar pedazos,
transformar con métodos, buscar y reemplazar, partir y unir, y alinear en
columnas.

### Antes de empezar

- Variables, `print`, f-strings (01).
- El tipo `str` y las conversiones (02).
- Los operadores `+`, `*` e `in` (03).

### Explicación

#### Crear textos
- Comillas simples o dobles: `'hola'` o `"hola"`. Elegí las que **no** aparezcan
  dentro del texto: `"el 'apóstrofo'"`.
- **Secuencias de escape** con `\`: `\n` (salto de línea), `\t` (tabulación),
  `\"` (comilla), `\\` (una barra invertida).
- **Triples comillas** (`"""..."""`): texto de varias líneas tal cual se escribe.

#### Largo, índices y cortes
Un texto es una **secuencia**: cada carácter tiene una posición (**índice**).

```
 S   E   R   P   I   E   N   T   E
 0   1   2   3   4   5   6   7   8     <- índices positivos
-9  -8  -7  -6  -5  -4  -3  -2  -1     <- índices negativos
```

- `len(runa)` → 9. `runa[0]` → `"S"` (**se empieza a contar desde 0**).
  `runa[-1]` → `"E"` (el último).
- **Slicing** `texto[inicio:fin:paso]`: desde `inicio` **hasta `fin` sin
  incluirlo**.
  - `runa[0:4]` → `"SERP"`, `runa[:4]` (desde el principio), `runa[4:]` (hasta el final).
  - `runa[-5:]` → los últimos 5.
  - `runa[::2]` → uno sí y uno no. `runa[::-1]` → **al revés**.
- Un índice fuera de rango es un error (`runa[20]`), pero un **corte** fuera de
  rango no: `runa[5:100]` devuelve lo que haya.

#### Los textos son inmutables
No se puede cambiar un carácter: `runa[0] = "Z"` da `TypeError`. Hay que armar un
texto nuevo: `"Z" + runa[1:]`. Por eso **todos los métodos devuelven un texto
nuevo** y el original queda igual: si querés conservar el cambio, **asignalo**:
`nombre = nombre.strip()`.

#### Métodos principales
| Método | Hace | `"  el Orco  "` → |
|---|---|---|
| `strip()` / `lstrip()` / `rstrip()` | saca espacios de los bordes (ambos / izquierda / derecha) | `"el Orco"` |
| `upper()` / `lower()` | todo en mayúsculas / minúsculas | `"  EL ORCO  "` |
| `title()` / `capitalize()` | Cada Palabra / solo la primera letra | |
| `replace(a, b)` | reemplaza todas las apariciones de `a` por `b` | |
| `count(x)` | cuántas veces aparece `x` | |
| `find(x)` | posición donde empieza `x`, o `-1` si no está | |
| `index(x)` | igual que `find`, pero da **error** si no está | |
| `startswith(x)` / `endswith(x)` | ¿empieza / termina con `x`? | |
| `isdigit()` / `isalpha()` | ¿son todos dígitos / todas letras? | |
| `split(sep)` | parte el texto en una **lista** de pedazos | |
| `sep.join(lista)` | une los pedazos de una lista con `sep` en el medio | |

Los métodos se pueden **encadenar**: `grito.strip().title()` aplica `strip` y al
resultado le aplica `title`.

`split` y `join` trabajan con **listas**, que se ven en 06. Por ahora alcanza con
saber que `"a,b,c".split(",")` da `['a', 'b', 'c']` y que `"-".join(...)` las
vuelve a unir.

#### Alinear en columnas (f-strings)
`{valor:<10}` a la izquierda, `{valor:>10}` a la derecha, `{valor:^10}`
centrado, en un ancho de 10. Se puede elegir el relleno: `{valor:*^10}`.

#### Unicode
Los acentos, la `ñ` y los símbolos son caracteres como cualquier otro:
`len("Ñandú")` es 5 y `"ñ".upper()` es `"Ñ"`.

### Código de ejemplo

```python
"""04 - Strings (texto).

Un str es una SECUENCIA de caracteres: se puede medir, recorrer por posicion,
cortar en pedazos y transformar con sus metodos. Es INMUTABLE: ningun metodo
cambia el texto original, todos devuelven uno nuevo.
"""

# =========================================================
# Crear textos
# =========================================================
simple = 'comillas simples'
doble = "comillas dobles: sirven si el texto tiene un 'apóstrofo'"
print(simple)
print(doble)

# Caracteres especiales con \  (secuencias de escape)
print("Línea 1\nLínea 2")          # \n = salto de linea
print("Nombre:\tMia")             # \t = tabulacion
print("Ofidia dijo: \"escribí\"")  # \" = comilla dentro del texto
print("C:\\valle\\mapa.txt")       # \\ = una barra invertida

# Texto de varias lineas con triples comillas
cartel = """=== POSADA DEL ROBLE ===
Cama: 5 monedas
Sopa: 2 monedas"""
print(cartel)

# =========================================================
# Largo, posiciones (indices) y cortes (slicing)
# =========================================================
runa = "SERPIENTE"
print("largo:", len(runa))         # 9 caracteres
print("primera:", runa[0])         # los indices empiezan en 0
print("tercera:", runa[2])
print("última:", runa[-1])         # indices negativos: desde el final
print("anteúltima:", runa[-2])

# texto[inicio:fin]  -> desde inicio HASTA fin, SIN incluir fin
print("runa[0:4] =", runa[0:4])    # 'SERP'
print("runa[:4]  =", runa[:4])     # sin inicio: desde el principio
print("runa[4:]  =", runa[4:])     # sin fin: hasta el final
print("runa[-5:] =", runa[-5:])    # los ultimos 5
print("runa[::2] =", runa[::2])    # de 2 en 2 (el tercer numero es el paso)
print("runa[::-1] =", runa[::-1])  # paso negativo: al reves

# =========================================================
# Operar con textos
# =========================================================
print("fuego" + "bola")            # concatenar (unir)
print("-" * 20)                    # repetir
print("¿'PIEN' en la runa?", "PIEN" in runa)

# Inmutable: no se puede cambiar un caracter. Se arma un texto NUEVO.
# runa[0] = "Z"                    # -> TypeError
nueva = "Z" + runa[1:]
print(runa, "->", nueva)

# =========================================================
# Metodos: texto.metodo(...)
# =========================================================
grito = "  mia LA valiente  "
print(f"[{grito.strip()}]")        # saca espacios de los bordes
print(f"[{grito.upper()}]")        # MAYUSCULAS
print(f"[{grito.lower()}]")        # minusculas
print(f"[{grito.strip().title()}]")        # Cada Palabra Con Mayuscula
print(f"[{grito.strip().capitalize()}]")   # Solo la primera
print(f"[{grito}]  <- el original no cambió")

frase = "el orco ataca, el orco huye"
print("replace:", frase.replace("orco", "ogro"))
print("count:", frase.count("orco"))
print("find:", frase.find("ataca"))       # posicion donde empieza
print("find (no está):", frase.find("dragon"))   # -1 si no lo encuentra
print("startswith:", frase.startswith("el"))
print("endswith:", frase.endswith("huye"))

# Preguntas sobre el contenido
print('"123".isdigit():', "123".isdigit())
print('"12a".isdigit():', "12a".isdigit())
print('"Mia".isalpha():', "Mia".isalpha())

# split parte el texto y join lo vuelve a unir.
# split devuelve una LISTA de textos: las listas se ven en 06.
partes = "espada,escudo,poción".split(",")
print("split:", partes)
print("join:", " + ".join(partes))
print("palabras:", "el   valle    duerme".split())   # sin argumento: por espacios

# =========================================================
# Alinear texto en f-strings:  {valor:<ancho}  {valor:>ancho}  {valor:^ancho}
# =========================================================
print(f"|{'Mia':<10}|{'Tilo':>10}|{'Sila':^10}|")
print(f"|{'Baldo':*^10}|")           # rellenar con un caracter

# =========================================================
# Unicode: acentos, ñ y simbolos son caracteres normales
# =========================================================
lugar = "Ñandú del Sur"
print(lugar, "- largo:", len(lugar), "- mayúsculas:", lugar.upper())
```

### Salida esperada

```
comillas simples
comillas dobles: sirven si el texto tiene un 'apóstrofo'
Línea 1
Línea 2
Nombre:	Mia
Ofidia dijo: "escribí"
C:\valle\mapa.txt
=== POSADA DEL ROBLE ===
Cama: 5 monedas
Sopa: 2 monedas
largo: 9
primera: S
tercera: R
última: E
anteúltima: T
runa[0:4] = SERP
runa[:4]  = SERP
runa[4:]  = IENTE
runa[-5:] = IENTE
runa[::2] = SRINE
runa[::-1] = ETNEIPRES
fuegobola
--------------------
¿'PIEN' en la runa? True
SERPIENTE -> ZERPIENTE
[mia LA valiente]
[  MIA LA VALIENTE  ]
[  mia la valiente  ]
[Mia La Valiente]
[Mia la valiente]
[  mia LA valiente  ]  <- el original no cambió
replace: el ogro ataca, el ogro huye
count: 2
find: 8
find (no está): -1
startswith: True
endswith: True
"123".isdigit(): True
"12a".isdigit(): False
"Mia".isalpha(): True
split: ['espada', 'escudo', 'poción']
join: espada + escudo + poción
palabras: ['el', 'valle', 'duerme']
|Mia       |      Tilo|   Sila   |
|**Baldo***|
Ñandú del Sur - largo: 13 - mayúsculas: ÑANDÚ DEL SUR
```

### ¿Para qué sirve?

Casi todos los datos llegan como texto y **sucios**: un DNI con puntos, un correo con mayúsculas y espacios, un nombre escrito en minúscula. Limpiarlos (`strip`, `lower`, `replace`), separarlos (`split`) y darles formato para un reporte o un ticket (`ljust`, f-strings) es trabajo de todos los días en formularios, planillas, chats y bases de datos.

### Errores habituales

**Troll de la inmutabilidad** (`TypeError`):
```
>>> runa = "SERP"
>>> runa[0] = "Z"
TypeError: 'str' object does not support item assignment
```

**Orco: índice fuera de rango** (`IndexError`). Si el texto tiene 4 letras, los
índices válidos van de 0 a 3:
```
IndexError: string index out of range
```

**Goblin: `index` de algo que no está** (`ValueError: substring not found`).
Si no estás seguro de que esté, usá `find` y fijate si da `-1`.

**Ogros (corre, pero hace otra cosa):**
- Llamar al método y no guardar el resultado: `nombre.strip()` sola **no cambia**
  `nombre`. Hay que escribir `nombre = nombre.strip()`.
- Olvidar los paréntesis: `nombre.upper` (sin `()`) no llama al método; muestra
  algo como `<built-in method upper ...>`.
- Pensar que `texto[2:5]` incluye la posición 5: no la incluye.
- Comparar sin normalizar: `"Mia" == "mia"` es `False`, así que compará `a.lower() == b.lower()`.

### Micro-misión R01-N03-P1 · El cartel que no se entiende

```meta
lugar: La Casa de los Copistas
personajes: Mia, Gheco, la Copista
carta: Crear textos | "…" o '…' · \n salto de línea · \" comilla adentro · """varias líneas"""
recompensa: xp 10, oro 10
```

#### Escena
Adentro hay carteles por todos lados: colgados, apilados, pegados al techo. Una mujer alta de túnica lila, con el pelo negro recogido con horquillas, pasea entre ellos con una pluma en la mano.
—¡Por fin alguien que sabe runas! Soy **la Copista**. Me encargaron un cartel para la Posada y me sale todo en una sola línea, y con las comillas rotas. Tiene que decir *Se busca* arriba y, abajo, *"aprendiz" que sepa runas*, con las comillas.

#### Gheco sugiere
Adentro de un texto, la barra invertida `\` anuncia un carácter especial (una **secuencia de escape**):

- `\n` es un **salto de línea**, como un Enter;
- `\"` es una comilla que **no** cierra el texto.

También se puede escribir un texto de varias líneas entre comillas triples `"""…"""`.

#### Desafío
Arreglá el cartel con `\n` y `\"`.

#### Pasos
1. Buscá la línea `cartel = "Se busca: "aprendiz" que sepa runas"`.
2. Cambiá el espacio después de `Se busca:` por `\n` (salto de línea).
3. Delante de cada comilla de `aprendiz` poné una barra: `\"aprendiz\"`.
4. Queda: `cartel = "Se busca:\n\"aprendiz\" que sepa runas"`
5. Tocá **Ejecutar**. Tienen que salir dos líneas.

#### Código inicial
```python
cartel = "Se busca: "aprendiz" que sepa runas"
print(cartel)
```

#### Salida esperada
```
Se busca:
"aprendiz" que sepa runas
```

#### Solución
```python
cartel = "Se busca:\n\"aprendiz\" que sepa runas"
print(cartel)
```

#### Al superarla
El cartel se dobla solo en dos renglones prolijos. La Copista aplaude con la pluma.
—¡Eso! Ahora, el resto…

#### Imagen
- Interior de la Casa de los Copistas: carteles colgados del techo, pilas de pergaminos, faroles verdes.
- La Copista, alta, túnica lila con cintas de texto holográfico flotando, pelo negro con horquillas, pluma en mano.
- Mia sostiene un cartel que se acomoda en dos renglones de luz.

### Micro-misión R01-N03-P2 · El mensaje al revés

```meta
lugar: La Casa de los Copistas
personajes: Mia, Gheco, la Copista
carta: Índices y cortes | t[0] primero · t[-1] último · t[2:5] del 2 al 4 · t[::-1] al revés
recompensa: xp 10, oro 10
```

#### Escena
La Copista te pasa un papel viejo.
—Este llegó así. Todos los mensajes de la Aldea vienen al derecho, menos los de **un** cliente, que los escribe al revés para que no los lean los curiosos.
El papel dice: `otnirebaL le ne somev soN`.

#### Gheco sugiere
Cada letra de un texto tiene una **posición** (un **índice**), y se cuenta desde **0**:

- `t[0]` es la primera letra y `t[-1]` la última (los negativos cuentan desde el final);
- `t[1:4]` corta un pedazo: de la posición 1 a la 3 (la 4 no entra);
- `t[::-1]` recorre todo hacia atrás: lo da vuelta.

```python
t = "perro"
print(t[0], t[-1])   # p o
```

#### Desafío
Mostrá la primera letra, la última y el mensaje al derecho.

#### Pasos
1. Hay tres `___`.
2. La primera letra es la posición `0`. La última, la `-1`.
3. Para darlo vuelta, el tercer `___` es `::-1`.
4. Tocá **Ejecutar**. Tiene que salir `o N` y la frase al derecho.

#### Código inicial
```python
mensaje = "otnirebaL le ne somev soN"
print(mensaje[___], mensaje[___])
print(mensaje[___])
```

#### Salida esperada
```
o N
Nos vemos en el Laberinto
```

#### Solución
```python
mensaje = "otnirebaL le ne somev soN"
print(mensaje[0], mensaje[-1])
print(mensaje[::-1])
```

#### Al superarla
*Nos vemos en el Laberinto.* La Copista se encoge de hombros.
—Así firma ese cliente. Nunca le vi la cara: deja los pedidos por debajo de la puerta.

#### Imagen
- Primer plano de un papel amarillento con letras al revés; sobre él, el mismo mensaje se da vuelta en el aire, letra por letra, en luz verde.
- La mano de Mia sostiene el papel; Gheco cuelga cabeza abajo de su brazo para leerlo «al derecho».

### Micro-misión R01-N03-P3 · La tinta que no se borra

```meta
lugar: La Casa de los Copistas
personajes: Mia, Gheco, la Copista
carta: Textos inmutables | nombre.upper() da un texto NUEVO · para guardarlo: nombre = nombre.upper()
recompensa: xp 10, oro 10
```

#### Escena
—Los títulos van en mayúsculas —dice la Copista—. Pasá este a mayúsculas.
Escribís `titulo.upper()`, mostrás `titulo`… y sigue en minúsculas. Gheco suspira.

#### Gheco sugiere
Los textos de Python **no se pueden modificar**: son como tinta que no se borra. Por eso `t[0] = "X"` da error.

Los **métodos** de texto (funciones que se usan con un punto, como `t.upper()`) no cambian el original: **devuelven uno nuevo**. Si lo querés conservar, guardalo:

```python
nombre = nombre.upper()
```

#### Desafío
Hacé que el título quede guardado en mayúsculas.

#### Pasos
1. Buscá la línea `titulo.upper()`.
2. `upper()` no cambia la variable: hay que guardar el resultado.
3. Cambiala por `titulo = titulo.upper()`
4. Tocá **Ejecutar**. Tiene que salir en mayúsculas.

#### Código inicial
```python
titulo = "casa de los copistas"
titulo.upper()
print(titulo)
```

#### Salida esperada
```
CASA DE LOS COPISTAS
```

#### Solución
```python
titulo = "casa de los copistas"
titulo = titulo.upper()
print(titulo)
```

#### Al superarla
—Tinta que no se borra —repite la Copista, como si fuera un refrán—. Mi maestra decía que por eso se copia: el original no se toca nunca.

#### Imagen
- Un letrero de madera sobre la puerta de la Casa, que pasa de minúsculas a mayúsculas: CASA DE LOS COPISTAS, en letras de luz.
- La Copista lo mira con aprobación; Mia, con el pergamino en alto.

### Micro-misión R01-N03-P4 · Ordenar los carteles

```meta
lugar: La Casa de los Copistas
personajes: Mia, Gheco, la Copista
carta: Métodos de texto | strip() saca espacios de las puntas · lower() · upper() · title() · replace("a", "b")
recompensa: xp 15, oro 15
```

#### Escena
El cartel más feo de todos es el de una oficina de la Aldea: tiene espacios por todos lados y mayúsculas mezcladas, como si lo hubiera escrito un goblin.
`"   oFIcina de LAS runas   "`
—Necesito que quede *Oficina De Las Runas*, sin espacios en las puntas.

#### Gheco sugiere
Dos métodos para ordenar textos:

- `strip()` saca los espacios de las puntas;
- `title()` pone en mayúscula la primera letra de cada palabra.

Como cada uno devuelve un texto nuevo, se pueden **encadenar**: `texto.strip().title()` primero limpia y después pone las mayúsculas.

#### Desafío
Limpiá el cartel encadenando los dos métodos. Los corchetes muestran dónde empieza y termina.

#### Pasos
1. Buscá la línea `limpio = cartel`.
2. Agregale al final `.strip().title()`: `strip` saca los espacios de los bordes y `title` pone mayúscula en cada palabra.
3. Queda: `limpio = cartel.strip().title()`
4. Tocá **Ejecutar**. Tiene que salir `[Oficina De Las Runas]`.

#### Código inicial
```python
cartel = "   oFIcina de LAS runas   "
limpio = cartel
print(f"[{limpio}]")
```

#### Salida esperada
```
[Oficina De Las Runas]
```

#### Solución
```python
cartel = "   oFIcina de LAS runas   "
limpio = cartel.strip().title()
print(f"[{limpio}]")
```

#### Al superarla
Los carteles de toda la casa se acomodan solos, como si hubieran estado esperando que alguien les dijera cómo. Uno, viejísimo, cae de un estante a tus pies.

#### Imagen
- Decenas de carteles que se ordenan solos en el aire de la Casa, letras que se acomodan.
- Uno muy viejo cae a los pies de Mia; la Copista se agacha a mirarlo.

### Micro-misión R01-N03-P5 · La firma del vitral

```meta
lugar: La Casa de los Copistas
personajes: Mia, Gheco, la Copista
carta: Alinear | f"{t:<10}" izquierda · f"{t:>8}" derecha · f"{t:^12}" centro · len() cuenta letras (también ñ y tildes)
recompensa: xp 15, oro 15
se abre: la primera nota del viajero en el grimorio (el cartel viejo con la firma del vitral)
```

#### Escena
El cartel viejo no es un cartel: es una **tabla de pedidos**, con tres columnas perfectas, escrita con una letra tan clara que da gusto leerla. Abajo, en una esquina, **el mismo vitral** del papelito de Baldo.
—Lo hizo un cliente hace muchísimos años —dice la Copista—. Me lo dejó como modelo: *«así se ordena un pedido»*. Nunca supe cómo lo hacía tan prolijo.
Gheco se frota las patas.
—Yo sí. Probemos.

#### Gheco sugiere
En un f-string, después de `:` también podés decir el **ancho** y la **alineación**:

- `{x:<10}` ocupa 10 lugares, pegado a la izquierda;
- `{x:>8}` ocupa 8, pegado a la derecha;
- `{x:^12}` ocupa 12, centrado.

Así las columnas de una tabla quedan derechas. Y `len(texto)` cuenta las letras: la ñ y las letras con tilde cuentan como una.

#### Desafío
Armá la tabla con las columnas alineadas: el pedido a la izquierda (10 lugares) y la cantidad a la derecha (5 lugares).

#### Pasos
1. En las tres primeras líneas, a cada texto de la izquierda agregale `:<10` antes de la `}`. Ejemplo: `{'Pedido':<10}`
2. A cada cosa de la derecha agregale `:>5`. Ejemplo: `{'Cant.':>5}` y `{3:>5}`
3. No toques la última línea (`len`).
4. Tocá **Ejecutar** y fijate que las barras `|` queden una debajo de la otra.

#### Código inicial
```python
print(f"{'Pedido'}|{'Cant.'}")
print(f"{'Tinta'}|{3}")
print(f"{'Pergamino'}|{12}")
print(len("ñandú"))
```

#### Salida esperada
```
Pedido    |Cant.
Tinta     |    3
Pergamino |   12
5
```

#### Solución
```python
print(f"{'Pedido':<10}|{'Cant.':>5}")
print(f"{'Tinta':<10}|{3:>5}")
print(f"{'Pergamino':<10}|{12:>5}")
print(len("ñandú"))
```

#### Al superarla
Tu tabla queda igual de derecha que la del viajero. Le mostrás a la Copista el papelito de Baldo: el mismo vitral. Ella abre grandes los ojos.
—Ese cliente decía siempre una cosa: que el camino a las Terrazas de las Funciones **cruza el Laberinto de las Siete Salas**. Y que quien no sabe decidir, no sale.
Te guarda el cartel viejo en el pergamino, como quien entrega una herencia.

#### Imagen
- Un pergamino antiguo con una tabla de tres columnas perfectamente alineadas, letra clarísima; en la esquina inferior, un pequeño vitral dibujado en tinta.
- Mia sostiene al lado el papelito de Baldo con el mismo dibujo: los dos vitrales se iluminan a la vez.
- La Copista, sorprendida, con la mano en el pecho.

### Micro-misión R01-N03-P6 · El nombre del héroe

```meta
lugar: La Casa de los Copistas
personajes: Mia, Gheco, la Copista
recompensa: xp 10, monedas 4
antes: R01-N03-M1
```

#### Escena
Antes de que te vayas, la Copista te pide un último favor: un viajero dejó su nombre escrito con espacios de más y mayúsculas por cualquier lado.
—Lo quiero bien escrito, con sus iniciales y centrado en la tapa del registro. Las copistas somos así.

#### Gheco sugiere
Algunos métodos de texto más:

- `split()` parte el texto en palabras y devuelve una lista;
- `palabra[0]` es la primera letra de una palabra;
- `center(30)` centra el texto en 30 lugares.

Con `strip().title()` lo dejás limpio, y de ahí sacás las iniciales.

#### Desafío
A partir de `"   mia la VALIENTE   "`, obtené
`"Mia La Valiente"`, sus iniciales (`M.L.V.`) usando índices, el largo y el
nombre en mayúsculas centrado en 30 caracteres.

**Para superarla:**
- Limpia el texto y lo muestra como `Mia La Valiente`.
- Arma las iniciales `M.L.V.` usando índices.
- Muestra el largo y el nombre en mayúsculas centrado en 30 caracteres.

#### Pasos
1. Borrá el comentario. Escribí `entrada = "   mia la VALIENTE   "`.
2. Limpiá: `limpio = entrada.strip().title()` y mostrá `print(f"Nombre: [{limpio}]")`
3. Iniciales: las letras están en las posiciones 0, 4 y 7. `print(f"Iniciales: {limpio[0]}.{limpio[4]}.{limpio[7]}.")`
4. El largo: `print(f"Largo sin espacios de borde: {len(limpio)}")`
5. Centrado: `print(f"Para el cartel: {limpio.upper():^30}|")`
6. Tocá **Ejecutar** y compará.

#### Código inicial
```python
# Escribí tu programa acá
```

#### Salida esperada
```
Nombre: [Mia La Valiente]
Iniciales: M.L.V.
Largo sin espacios de borde: 15
Para el cartel:        MIA LA VALIENTE        |
```

#### Solución
```python
"""Mision 1 - El nombre del heroe, prolijo."""

entrada = "   mia la VALIENTE   "

limpio = entrada.strip().title()
print(f"Nombre: [{limpio}]")
print(f"Iniciales: {limpio[0]}.{limpio[4]}.{limpio[7]}.")
print(f"Largo sin espacios de borde: {len(limpio)}")
print(f"Para el cartel: {limpio.upper():^30}|")
```

#### Al superarla
La Copista pasa el dedo por el nombre centrado, de punta a punta.
—Perfecto. Esto va a la tapa.

#### Imagen
- Un escritorio de copista lleno de plumas y tinteros, con un libro grande de tapa de cuero.
- La Copista sostiene el libro abierto hacia Mia; Gheco, sobre la tapa, se mira en un tintero.

### Micro-misión R01-N03-P7 · La runa espejo

```meta
lugar: La Casa de los Copistas
personajes: Mia, Gheco, la Copista
recompensa: xp 10, monedas 4
antes: R01-N03-M2
```

#### Escena
En la pared de la Casa hay un espejo con una frase grabada en el marco. La Copista dice que es una **runa espejo**: se lee igual al derecho y al revés.
—Hay otra frase que juran que también lo es. Yo no les creo. Comprobalo.

#### Gheco sugiere
Un **palíndromo** se lee igual al derecho y al revés, como «Neuquén».

Antes de comparar, emparejá la frase: pasala a minúsculas (`lower()`) y sacale los espacios con `replace(" ", "")` (reemplaza cada espacio por nada). Después compará con la frase dada vuelta, `texto[::-1]`. Si son iguales, es palíndromo.

#### Desafío
Un **palíndromo** se lee igual al derecho y al revés.
Comprobá si `"Anita lava la tina"` lo es, ignorando mayúsculas y espacios.
Probá también con `"El orco ataca"`.

**Para superarla:**
- Normaliza el texto (minúsculas y sin espacios) antes de comparar.
- Compara con el texto dado vuelta (`[::-1]`).
- Dice que "Anita lava la tina" es palíndromo y "El orco ataca" no.

#### Pasos
1. Borrá el comentario. Escribí `frase = "Anita lava la tina"`.
2. Normalizá: `normalizada = frase.lower().replace(" ", "")`
3. Mostrá: `print(f'"{frase}" -> "{normalizada}"')` (afuera comillas simples, adentro dobles).
4. Compará con el texto dado vuelta: `print("¿Es palíndromo?", normalizada == normalizada[::-1])`
5. Repetí los pasos 2 a 4 con `frase = "El orco ataca"`.
6. Tocá **Ejecutar**. Tienen que salir `True` y `False`.

#### Código inicial
```python
# Escribí tu programa acá
```

#### Salida esperada
```
"Anita lava la tina" -> "anitalavalatina"
¿Es palíndromo? True
"El orco ataca" -> "elorcoataca"
¿Es palíndromo? False
```

#### Solución
```python
"""Mision 2 - La runa espejo: ¿la frase es un palindromo?

Un palindromo se lee igual al derecho y al reves (ignorando espacios y
mayusculas). Invertir un texto: texto[::-1]
"""

frase = "Anita lava la tina"
normalizada = frase.lower().replace(" ", "")
print(f'"{frase}" -> "{normalizada}"')
print("¿Es palíndromo?", normalizada == normalizada[::-1])

frase = "El orco ataca"
normalizada = frase.lower().replace(" ", "")
print(f'"{frase}" -> "{normalizada}"')
print("¿Es palíndromo?", normalizada == normalizada[::-1])
```

#### Al superarla
Una sí, la otra no. La Copista asiente, satisfecha.
—Lo sabía. Los orcos no saben escribir al revés.

#### Imagen
- Un espejo ovalado con marco de madera tallada colgado en la pared de la Casa de los Copistas.
- Mia se refleja en el espejo y su reflejo le sonríe; la Copista mira con los brazos cruzados.

### Micro-misión R01-N03-P8 · La tabla de la compañía

```meta
lugar: La Casa de los Copistas
personajes: Mia, Gheco, la Copista
recompensa: xp 10, monedas 4
antes: R01-N03-M3
```

#### Escena
La Copista te muestra la lista de la compañía que se está formando: nombres y clases todos amontonados.
—Una tabla derecha, como la del viajero. Nombres y clases contra la izquierda; el nivel, contra la derecha. Y con su encabezado.

#### Gheco sugiere
Para una tabla alineada, usá los **mismos anchos** en el encabezado y en cada fila: `{nombre:<10}` pegado a la izquierda y `{nivel:>5}` a la derecha.

Una línea de separación se arma repitiendo un carácter: `"-" * 26` da 26 guiones.

#### Desafío
Mostrá una tabla alineada con encabezados
`NOMBRE`, `CLASE` y `NIVEL`, con Mia (maga, 3), Tilo (guerrero, 5),
Sila (maga, 4) y Baldo (pícaro, 2). Los nombres y las clases, a la izquierda; el
nivel, a la derecha.

**Para superarla:**
- Muestra los encabezados NOMBRE, CLASE y NIVEL.
- Nombres y clases alineados a la izquierda; el nivel, a la derecha.
- Las columnas quedan parejas en todas las filas.

#### Pasos
1. Borrá el comentario. Encabezado: `print(f"{'NOMBRE':<8}{'CLASE':<12}{'NIVEL':>6}")`
2. La raya: `print("-" * 26)`
3. Una fila por personaje con los mismos anchos: `print(f"{'Mia':<8}{'maga':<12}{3:>6}")`
4. Seguí con Tilo (guerrero, 5), Sila (maga, 4) y Baldo (picaro, 2; sin tilde).
5. Tocá **Ejecutar** y compará columna por columna.

#### Código inicial
```python
# Escribí tu programa acá
```

#### Salida esperada
```
NOMBRE  CLASE        NIVEL
--------------------------
Mia     maga             3
Tilo    guerrero         5
Sila    maga             4
Baldo   picaro           2
```

#### Solución
```python
"""Mision 3 - La tabla de la compania, alineada con f-strings."""

print(f"{'NOMBRE':<8}{'CLASE':<12}{'NIVEL':>6}")
print("-" * 26)
print(f"{'Mia':<8}{'maga':<12}{3:>6}")
print(f"{'Tilo':<8}{'guerrero':<12}{5:>6}")
print(f"{'Sila':<8}{'maga':<12}{4:>6}")
print(f"{'Baldo':<8}{'picaro':<12}{2:>6}")
```

#### Al superarla
Las columnas quedan rectas como cañas. La Copista la copia en su registro sin cambiar ni una letra.

#### Imagen
- Un registro grande abierto sobre un atril, con columnas rectas trazadas en tinta.
- La Copista copia con una pluma larga; Mia y Gheco se asoman por encima de su hombro.

### Encargo R01-N03-E1 · Los correos del Gremio

```meta
entrega: codigo
monedas: 1
xp: 15
```

#### Consigna

El Gremio guarda los correos de sus socios, pero cada uno lo escribe como
quiere: `"   Mia.Runas@Valle.COM "`. Normalizalo (sin espacios y en minúsculas),
separá el **usuario** (lo que va antes de la `@`) y el **dominio** (lo que va
después) usando `find` y cortes, y verificá que tenga una sola `@`.

#### Criterio de aprobación

- Normaliza el correo con `strip()` y `lower()`.
- Separa usuario y dominio con `find` y cortes.
- Verifica que tenga exactamente una `@`.

#### Salida esperada

```
normalizado: mia.runas@valle.com
usuario: mia.runas
dominio: valle.com
¿es del Valle? True
¿tiene una sola @? True
```

#### Solución de referencia

```python
"""Encargo del Gremio - El padron de correos del Gremio.

Los socios escriben su email de cualquier manera. Hay que normalizarlo y
separar usuario y dominio.
"""

email = "   Mia.Runas@Valle.COM "

email = email.strip().lower()
arroba = email.find("@")
usuario = email[:arroba]
dominio = email[arroba + 1:]

print("normalizado:", email)
print("usuario:", usuario)
print("dominio:", dominio)
print("¿es del Valle?", dominio.endswith("valle.com"))
print("¿tiene una sola @?", email.count("@") == 1)
```

### Prueba del sello

#### Si `t = "DRAGON"`, ¿qué dan `t[1]`, `t[-1]`, `t[1:4]` y `t[::-1]`?

`t[1]` es `"R"`, `t[-1]` es `"N"`, `t[1:4]` es `"RAG"` y `t[::-1]` es `"NOGARD"`.

#### ¿Por qué `nombre.upper()` no cambia `nombre`? ¿Cómo hacés para que sí cambie?

Porque los textos son **inmutables**: `upper()` devuelve un texto nuevo. Para que cambie hay que reasignar: `nombre = nombre.upper()`.

#### ¿Qué diferencia hay entre `find` e `index` cuando el texto no aparece?

`find` devuelve `-1`; `index` lanza `ValueError`.

#### ¿Qué devuelve `"a-b-c".split("-")`? ¿Y `"+".join(...)` sobre eso?

`["a", "b", "c"]`. Y `"+".join(["a", "b", "c"])` da `"a+b+c"`.

#### ¿Cómo mostrás un texto alineado a la derecha en 12 caracteres?

Con `f"{texto:>12}"` o `texto.rjust(12)`.

### Soluciones (docente)

Material original: `17-Python/04-Strings` (soluciones completas en `soluciones/`).

## R01-N04 · Decidir y repetir

```meta
tipo: tema
padre: R01-N03
precio: 10
criatura: ogro
temas: prog.condicionales, prog.bucles, err.validacion
```

### Crónica

El cartel firmado decía que el camino a las Terrazas cruza **el Laberinto de las Siete Salas**. En cada sala hay que **decidir**: si hay trampa, esquivar; si hay cofre, abrir; si aparece el jefe, huir. Y hay que **repetir**: avanzar sala por sala hasta encontrar la salida.

Es la primera vez que Mia escribe un plan que no leyó antes en ningún libro. Gheco le enseña las runas del camino: `if` para elegir, `while` y `for` para insistir, `break` para escapar a tiempo.

### Objetivos

Controlar qué se ejecuta y cuántas veces: condicionales (`if`/`elif`/`else`,
`match`), bucles (`while`, `for`, `range`), `break`/`continue`, `for ... else`, y
validar lo que escribe el usuario.

### Antes de empezar

- Tipos y valores "verdaderos"/"falsos" (02).
- Operadores de comparación y lógicos (03).
- Recorrer y cortar textos, `split`, `isdigit` (04).

### Explicación

#### Bloques e indentación
Una línea que termina en `:` abre un **bloque**: las líneas de abajo, con 4
espacios más de indentación, le pertenecen. El bloque termina cuando la
indentación vuelve atrás.

```python
if vida < 30:
    print("¡cuidado!")      # dentro del if
    print("tomá una poción")  # dentro del if
print("sigue el juego")     # fuera: se ejecuta siempre
```

#### `if` / `elif` / `else`
- Se evalúan **en orden** y se ejecuta **solo el primer** bloque cuya condición se
  cumple. `elif` y `else` son opcionales.
- La condición puede ser cualquier valor: se usa su verdad (02). `if not nombre:`
  significa "si el nombre está vacío".
- Se pueden **anidar** (`if` dentro de `if`), pero más de dos o tres niveles se
  vuelven difíciles de leer: conviene combinar condiciones con `and`/`or`.
- **Expresión condicional**: `a if condición else b` elige un valor en una línea:
  `mensaje = "pagás" if oro >= 5 else "dormís afuera"`.

#### `while`: repetir mientras se cumpla
```python
while antorchas > 0:
    antorchas -= 1
```
Si nada dentro del bucle cambia la condición, el bucle es **infinito** (se corta
con Ctrl+C). El patrón `while True:` + `break` sirve cuando la condición de salida
está en el medio del bloque.

#### `for`: repetir por cada elemento
`for letra in "ORCO":` ejecuta el bloque una vez por cada letra. **No es un
contador**: recorre los elementos de una secuencia (textos, y en 06–07 listas,
diccionarios…).

Para repetir **N veces** o recorrer números se usa `range`:
| Llamada | Genera |
|---|---|
| `range(3)` | 0, 1, 2 |
| `range(1, 4)` | 1, 2, 3 (el final **no** se incluye) |
| `range(10, 0, -3)` | 10, 7, 4, 1 |

Si no te interesa el número de vuelta, llamá `_` a la variable: `for _ in range(5):`.

#### `break` y `continue`
- `break` **termina** el bucle entero.
- `continue` **saltea** el resto de la vuelta actual y pasa a la siguiente.

#### `for ... else`
El `else` de un bucle se ejecuta **solo si el bucle terminó sin `break`**. Es la
forma de decir "busqué en todos lados y no lo encontré". **El `else` va alineado
con el `for`**, no con el `if` de adentro.

#### `match` / `case`
Compara un valor contra varios casos, en orden:
- `case "norte" | "n":` → uno u otro.
- `case "atacar" if vida > 30:` → una **guarda**: el caso solo aplica si se cumple.
- `case otro:` → **captura** cualquier valor en la variable `otro`.
- `case _:` → cualquier otra cosa, sin guardarla (el "por defecto").

Se ejecuta **solo el primer** caso que coincide.

#### Azar reproducible: `random`
`import random` trae el módulo de números al azar (los módulos se ven en 11).
`random.randint(1, 6)` da un entero entre 1 y 6, **ambos incluidos**.
`random.seed(42)` fija la **semilla**: con la misma semilla, la secuencia "al azar"
es **siempre la misma**. Sirve para repetir una partida o probar un programa.

#### Validar la entrada del usuario (`menu.py`)
El usuario puede escribir cualquier cosa. En vez de dejar que el programa se
rompa, **preguntá de nuevo** hasta recibir algo válido:
```python
cantidad_texto = input("¿Cuántas? ")
while not cantidad_texto.isdigit():
    cantidad_texto = input("Tiene que ser un número. ¿Cuántas? ")
```
El **operador morsa** `:=` asigna un valor y a la vez lo usa en la condición:
`while (opcion := input("> ")) != "0":` lee la opción, la guarda y la compara.

### Código de ejemplo

```python
"""05 - Control de flujo: decidir (if, match) y repetir (while, for).

Un BLOQUE es el grupo de lineas indentadas (4 espacios) debajo de una linea
que termina en ':'. El bloque se ejecuta o se repite segun la condicion.
"""

import random   # 'import' trae herramientas extra de Python (se ve en 11)

# =========================================================
# if / elif / else: elegir UN camino
# =========================================================
vida = 35
if vida <= 0:
    estado = "caída"
elif vida < 30:
    estado = "crítica"
elif vida < 70:
    estado = "herida"
else:
    estado = "sana"
print(f"vida {vida} -> {estado}")

# Se revisan en orden y se ejecuta SOLO el primero que se cumple.

# Un if dentro de otro (anidado)
tiene_llave = True
cofre_con_trampa = True
if tiene_llave:
    print("abrís el cofre...")
    if cofre_con_trampa:
        print("  ¡una aguja envenenada!")
else:
    print("el cofre está cerrado")

# La condicion puede ser cualquier valor: se usa su "verdad" (visto en 02)
nombre_del_gremio = ""
if not nombre_del_gremio:
    print("todavía no te uniste a ningún gremio")

# Expresion condicional (if en una linea): valor_si_si if condicion else valor_si_no
oro = 12
mensaje = "podés pagar la posada" if oro >= 5 else "dormís afuera"
print(mensaje)

# =========================================================
# while: repetir MIENTRAS la condicion sea verdadera
# =========================================================
antorchas = 3
while antorchas > 0:
    print(f"quedan {antorchas} antorchas")
    antorchas -= 1          # si no cambia nada, el bucle nunca termina
print("oscuridad total")

# =========================================================
# for: repetir UNA VEZ POR CADA elemento de una secuencia
# =========================================================
for letra in "ORCO":        # un texto es una secuencia de letras
    print("letra:", letra)

# range genera una secuencia de numeros
for turno in range(3):              # 0, 1, 2  (el final no se incluye)
    print("turno", turno)
for nivel in range(1, 4):           # 1, 2, 3
    print("nivel", nivel)
for cuenta in range(10, 0, -3):     # 10, 7, 4, 1  (paso negativo: hacia atras)
    print("cuenta", cuenta)

# Bucles anidados: por cada fila, todas las columnas
for fila in range(1, 4):
    linea = ""
    for columna in range(1, 4):
        linea += f"{fila * columna:4}"
    print(linea)

# =========================================================
# break y continue
# =========================================================
for sala in range(1, 8):
    if sala == 2:
        print(f"sala {sala}: vacía, seguís de largo")
        continue            # saltea el resto de ESTA vuelta
    if sala == 5:
        print(f"sala {sala}: ¡el jefe! salís del laberinto")
        break               # termina el bucle entero
    print(f"sala {sala}: explorada")

# =========================================================
# for ... else: el else corre si el bucle NO termino con break
# ("busque en todos lados y no lo encontre")
# =========================================================
buscado = "Z"
for letra in "SLIME":
    if letra == buscado:
        print(f"'{buscado}' encontrada")
        break
else:                       # alineado con el 'for', NO con el 'if'
    print(f"'{buscado}' no está en SLIME")

# =========================================================
# match: comparar un valor contra varios casos
# =========================================================
for comando in "norte n atacar huir bailar".split():   # split() visto en 04
    match comando:
        case "norte" | "n":                 # | = "o este o este"
            accion = "caminás hacia el norte"
        case "atacar" if vida > 30:         # guarda: el caso solo aplica si se cumple el if
            accion = "atacás con la espada"
        case "atacar":
            accion = "estás muy débil para atacar"
        case "huir":
            accion = "escapás"
        case otro:                          # captura cualquier otro valor en 'otro'
            accion = f"no conocés el comando '{otro}'"
    print(f"{comando:>7} -> {accion}")

# =========================================================
# random: azar reproducible con una semilla
# =========================================================
random.seed(42)             # misma semilla -> misma secuencia de "azar" siempre
tiradas = ""
for _ in range(10):         # '_' = no me interesa el numero de vuelta
    tiradas += str(random.randint(1, 6)) + " "
print("tiradas del dado:", tiradas.strip())

# Combate hasta que alguien cae
vida_mia = 20
vida_goblin = 15
ronda = 1
while vida_mia > 0 and vida_goblin > 0:
    golpe = random.randint(3, 7)
    vida_goblin -= golpe
    # max(a, b) devuelve el mayor: asi la vida no se muestra negativa
    print(f"ronda {ronda}: Mia pega {golpe}, goblin queda en {max(vida_goblin, 0)}")
    if vida_goblin <= 0:
        break
    golpe = random.randint(1, 5)
    vida_mia -= golpe
    print(f"          goblin pega {golpe}, Mia queda en {max(vida_mia, 0)}")
    ronda += 1
print("gana Mia" if vida_mia > 0 else "gana el goblin")
```

### Salida esperada

```
vida 35 -> herida
abrís el cofre...
  ¡una aguja envenenada!
todavía no te uniste a ningún gremio
podés pagar la posada
quedan 3 antorchas
quedan 2 antorchas
quedan 1 antorchas
oscuridad total
letra: O
letra: R
letra: C
letra: O
turno 0
turno 1
turno 2
nivel 1
nivel 2
nivel 3
cuenta 10
cuenta 7
cuenta 4
cuenta 1
   1   2   3
   2   4   6
   3   6   9
sala 1: explorada
sala 2: vacía, seguís de largo
sala 3: explorada
sala 4: explorada
sala 5: ¡el jefe! salís del laberinto
'Z' no está en SLIME
  norte -> caminás hacia el norte
      n -> caminás hacia el norte
 atacar -> atacás con la espada
   huir -> escapás
 bailar -> no conocés el comando 'bailar'
tiradas del dado: 6 1 1 6 3 2 2 2 6 1
ronda 1: Mia pega 7, goblin queda en 8
          goblin pega 1, Mia queda en 19
ronda 2: Mia pega 7, goblin queda en 1
          goblin pega 4, Mia queda en 15
ronda 3: Mia pega 3, goblin queda en 0
gana Mia
```

### ¿Para qué sirve?

Todo programa que "piensa" usa decisiones y bucles: un cajero automático repite el menú hasta que elegís salir, una app valida tu clave hasta que sea correcta, un sistema de alarmas revisa sensores cada segundo y decide si sonar. Recorrer una lista de ventas para sumar las del mes, o reintentar una conexión tres veces antes de rendirse, son bucles con `break`.

### Errores habituales

**Slime: olvidar los `:`**:
```
    if vida < 30
                ^
SyntaxError: expected ':'
```

**Slime: bloque sin indentar**:
```
    print("¡cuidado!")
    ^
IndentationError: expected an indented block after 'if' statement on line 1
```

**Ogros (corre, pero hace otra cosa):**
- **Bucle infinito**: un `while` cuya condición nunca cambia. Cortalo con Ctrl+C
  y revisá qué variable debería modificarse dentro del bucle.
- **`elif` en el orden equivocado**: si `vida < 70` va antes que `vida < 30`, el
  segundo nunca se ejecuta.
- **`else` del `for` mal indentado**: si queda alineado con el `if`, se ejecuta en
  **cada** vuelta que no coincide (este era un bug real de una versión anterior
  de este ejemplo).
- **`range(1, 10)` no incluye el 10.**
- **Error por uno** (*off-by-one*): dar una vuelta de más o de menos. Probá los
  bordes: la primera y la última vuelta.

### Micro-misión R01-N04-P1 · Sala 1: trampa o cofre

```meta
lugar: El Laberinto de las Siete Salas
personajes: Mia, Gheco
carta: if / elif / else | se revisan en orden y corre SOLO el primero que se cumple · el bloque va indentado
recompensa: xp 10, oro 10
```

#### Escena
La primera sala es un cuadrado de piedra con tres baldosas brillantes en el piso. La runa de la puerta dice: *«Pisá la que te convenga.»*
Gheco olfatea.
—Si la baldosa tiene trampa, esquivala. Si no, y tiene un cofre, abrilo. Y si no hay nada… seguí caminando. Una sola decisión, Mia, en orden.

#### Gheco sugiere
Con `if` el programa **decide**: hace algo solo si una condición es verdad.

```python
if lluvia:
    print("Llevá paraguas")
elif sol:
    print("Llevá gorra")
else:
    print("Salí tranquilo")
```

- `if` pregunta; si se cumple, corre su **bloque**: las líneas de abajo que tienen sangría (cuatro espacios al principio).
- `elif` es «si no, ¿y esto?».
- `else` es «en cualquier otro caso».

Python revisa en orden y ejecuta **solo el primero** que se cumple. Fijate en los dos puntos `:` al final de cada línea que pregunta.

#### Desafío
Completá la decisión para la baldosa del medio, que no tiene trampa pero sí cofre.

#### Pasos
1. Hay dos `___`, al principio de dos renglones.
2. El primero (antes de `cofre:`) es `elif`: «si no, y si…».
3. El segundo es `else`: «si no, en cualquier otro caso». Queda `else:`
4. Tocá **Ejecutar**. Tiene que salir `Abrís el cofre: 15 de oro.`

#### Código inicial
```python
trampa = False
cofre = True
if trampa:
    print("¡Esquivás la trampa!")
___ cofre:
    print("Abrís el cofre: 15 de oro.")
___:
    print("Seguís caminando.")
```

#### Salida esperada
```
Abrís el cofre: 15 de oro.
```

#### Solución
```python
trampa = False
cofre = True
if trampa:
    print("¡Esquivás la trampa!")
elif cofre:
    print("Abrís el cofre: 15 de oro.")
else:
    print("Seguís caminando.")
```

#### Al superarla
El cofre se abre con un chasquido y la puerta de la sala 1 se corre. Detrás, oscuridad total.

#### Imagen
- Una sala cuadrada de piedra con tres baldosas brillantes; un cofre abierto sobre la del medio.
- Mia de pie al lado, con el pergamino donde brillan `if`, `elif` y `else` como tres caminos.
- Gheco ilumina la sala con su propio brillo cian.

### Micro-misión R01-N04-P2 · Sala 2: hasta ver la luz

```meta
lugar: El Laberinto de las Siete Salas
personajes: Mia, Gheco
carta: while | repite MIENTRAS se cumpla · lo de adentro tiene que cambiar la condición (o no termina nunca)
recompensa: xp 10, oro 10
```

#### Escena
La segunda sala es un pasillo oscuro. No se ve el final. La runa dice: *«Avanzá mientras no veas la luz.»*
—No sabemos cuántos pasos son —dice Gheco—. Pero sí sabemos **cuándo frenar**.

#### Gheco sugiere
Un **bucle** repite instrucciones. `while condicion:` repite su bloque **mientras** la condición sea verdad:

```python
agua = 0
while agua < 10:
    agua += 3
```

Antes de cada vuelta pregunta; cuando la respuesta es «no», sigue con lo de abajo. Adentro algo tiene que cambiar para que alguna vez deje de cumplirse. Si no, el bucle no termina nunca (y la plataforma lo corta a los 5 segundos).

#### Desafío
La luz aparece cuando la distancia llega a 0. Cada paso acorta 3 metros. Completá la condición y el paso.

#### Pasos
1. Hay dos `___`.
2. En el `while`, cambiá `___` por `distancia > 0` (repetí mientras falte camino).
3. Adentro, cambiá `___` por `-=`. Queda `distancia -= 3`.
4. Tocá **Ejecutar**. Tienen que salir 4 pasos y `¡Se ve la luz!`.

#### Código inicial
```python
distancia = 12
pasos = 0
while ___:
    distancia ___ 3
    pasos += 1
    print(f"Paso {pasos}: faltan {distancia} m")
print("¡Se ve la luz!")
```

#### Salida esperada
```
Paso 1: faltan 9 m
Paso 2: faltan 6 m
Paso 3: faltan 3 m
Paso 4: faltan 0 m
¡Se ve la luz!
```

#### Solución
```python
distancia = 12
pasos = 0
while distancia > 0:
    distancia -= 3
    pasos += 1
    print(f"Paso {pasos}: faltan {distancia} m")
print("¡Se ve la luz!")
```

#### Al superarla
Al cuarto paso, una línea de luz verde aparece en el piso y marca la puerta de la sala 3.

#### Imagen
- Un pasillo de piedra oscurísimo; Mia avanza con una mano en la pared.
- Gheco ilumina apenas un metro adelante.
- Al fondo, una línea de luz verde en el piso marca la salida.

### Micro-misión R01-N04-P3 · Salas 3 y 4: contar las losas

```meta
lugar: El Laberinto de las Siete Salas
personajes: Mia, Gheco
carta: for y range | for x in secuencia: · range(5) → 0..4 · range(1, 6) → 1..5 · range(0, 10, 2) de 2 en 2
recompensa: xp 10, oro 10
```

#### Escena
La tercera sala tiene cinco losas numeradas y la runa dice: *«Pisá cada una, en orden, y decí su número.»* La cuarta tiene losas solo en los números pares hasta el 8.
—Acá sí sabemos cuántas son —dice Gheco—. Eso es trabajo para `for`.

#### Gheco sugiere
`for` repite una vez por cada número de un `range`:

```python
for n in range(1, 4):
    print(n)
```

Muestra 1, 2 y 3: `range(1, 4)` va del 1 al 3, el último **no entra**. Con un tercer número, salta: `range(0, 10, 5)` da 0 y 5.

Usá `for` cuando sabés cuántas vueltas hay, y `while` cuando no.

`print(x, end=" ")` termina con un espacio en vez de bajar de línea, así quedan todos en la misma línea.

#### Desafío
Completá los dos `range`. En la sala 4, mostrá los números en una sola línea separados por espacio.

#### Pasos
1. Hay dos `range(___)`.
2. El primero cuenta de 1 a 5: `range(1, 6)` (el último número no se incluye).
3. El segundo va de 0 a 8 de dos en dos: `range(0, 9, 2)`.
4. Tocá **Ejecutar**. La última línea tiene que ser `0 2 4 6 8`.

#### Código inicial
```python
for losa in range(___):
    print(f"Losa {losa}")
for losa in range(___):
    print(losa, end=" ")
print()
```

#### Salida esperada
```
Losa 1
Losa 2
Losa 3
Losa 4
Losa 5
0 2 4 6 8 
```

#### Solución
```python
for losa in range(1, 6):
    print(f"Losa {losa}")
for losa in range(0, 9, 2):
    print(losa, end=" ")
print()
```

#### Al superarla
Las losas se encienden una tras otra, como teclas de un piano de piedra. Dos puertas se abren seguidas.

#### Imagen
- Un piso de losas numeradas que se encienden en secuencia bajo los pies de Mia.
- Gheco salta de losa par en losa par.
- Números de luz flotan sobre cada losa.

### Micro-misión R01-N04-P4 · Sala 5: el jefe y la salida

```meta
lugar: El Laberinto de las Siete Salas
personajes: Mia, Gheco
criatura: ogro
carta: break y continue | break corta el bucle · continue salta a la vuelta siguiente · for…else: el else corre si no hubo break
recompensa: xp 15, oro 15
```

#### Escena
La quinta sala tiene seis puertas numeradas. Gheco escucha detrás de cada una: la 2 y la 4 están vacías, y detrás de la 5 ronca un **ogro**. La runa dice: *«Revisá las puertas en orden. Las vacías, salteálas. Si llegás al ogro, no pelees: salí corriendo.»*
—Y si revisamos todas y no está… —susurra Gheco— mejor todavía.

#### Gheco sugiere
Dos órdenes para controlar un bucle desde adentro:

- `continue` **saltea** el resto de esta vuelta y pasa a la siguiente;
- `break` **corta** el bucle entero.

Un `for` puede tener un `else` abajo: corre **solo si el bucle terminó sin `break`**. Sirve para «busqué en todos lados y no estaba».

#### Desafío
Las vacías (2 y 4) se saltean con `continue`; en la del ogro (5), `break`. Completá.

#### Pasos
1. Hay dos `___`, solos en su renglón.
2. El primero (puertas 2 y 4): `continue` (saltea y sigue con la próxima).
3. El segundo (puerta 5, el ogro): `break` (corta el bucle).
4. Tocá **Ejecutar**. Tienen que salir las puertas 1, 3 y 5.

#### Código inicial
```python
for puerta in range(1, 7):
    if puerta == 2 or puerta == 4:
        ___
    if puerta == 5:
        print(f"Puerta {puerta}: ¡el ogro! A correr.")
        ___
    print(f"Puerta {puerta}: un cofre")
else:
    print("No había ningún ogro.")
```

#### Salida esperada
```
Puerta 1: un cofre
Puerta 3: un cofre
Puerta 5: ¡el ogro! A correr.
```

#### Solución
```python
for puerta in range(1, 7):
    if puerta == 2 or puerta == 4:
        continue
    if puerta == 5:
        print(f"Puerta {puerta}: ¡el ogro! A correr.")
        break
    print(f"Puerta {puerta}: un cofre")
else:
    print("No había ningún ogro.")
```

#### Al superarla
Salís de la sala 5 sin hacer ruido, con el corazón en la garganta. El ogro ronca detrás de la puerta 5 y no se entera de nada. La puerta 6 queda sin abrir… y no importa.

#### Imagen
- Seis puertas de piedra en semicírculo; detrás de la quinta, entreabierta, se ve la sombra de un ogro enorme dormido.
- Mia y Gheco en puntas de pie, alejándose con el dedo en los labios.

### Micro-misión R01-N04-P5 · Sala 6: la puerta de los comandos

```meta
lugar: El Laberinto de las Siete Salas
personajes: Mia, Gheco
carta: match / case | match valor: case "a": … case "b" | "c": … case _: (cualquier otro)
recompensa: xp 15, oro 15
```

#### Escena
La sexta puerta no tiene picaporte: tiene una **boca de piedra** que espera una palabra. Al lado, grabado: *«norte», «sur», «este» u «oeste». Cualquier otra cosa: la boca se ríe.*
—Es como un menú —dice Gheco—. Para cada palabra, una respuesta.

#### Gheco sugiere
`match` compara un valor contra varios casos y corre el primero que coincide:

```python
match dia:
    case "sábado" | "domingo":
        print("finde")
    case "lunes":
        print("a la escuela")
    case _:
        print("otro día")
```

- `|` acepta cualquiera de las opciones;
- `case _:` es «cualquier otra cosa».

Es más claro que una cadena larga de `elif`.

#### Desafío
La salida está al norte. Completá los casos.

#### Pasos
1. Hay dos `case ___:`.
2. El primero junta este y oeste: `case "este" | "oeste":`
3. El segundo atrapa todo lo demás: `case _:` (un guion bajo solo).
4. Tocá **Ejecutar**. Con `norte` tiene que salir `¡la salida!`.

#### Código inicial
```python
orden = input("¿Hacia dónde? ")
match orden:
    case "norte":
        print("La boca se abre: ¡la salida!")
    case "sur":
        print("Volvés por donde viniste.")
    case ___:
        print("Un muro. Probá otra dirección.")
    case ___:
        print("La boca se ríe de vos.")
```

#### Entrada
```
norte
```

#### Salida esperada
```
¿Hacia dónde? La boca se abre: ¡la salida!
```

#### Solución
```python
orden = input("¿Hacia dónde? ")
match orden:
    case "norte":
        print("La boca se abre: ¡la salida!")
    case "sur":
        print("Volvés por donde viniste.")
    case "este" | "oeste":
        print("Un muro. Probá otra dirección.")
    case _:
        print("La boca se ríe de vos.")
```

#### Al superarla
La boca de piedra se abre de par en par. Detrás, la última sala: una mesa redonda con **dos dados de hueso** y una runa más.

#### Imagen
- Una enorme boca de piedra en la pared que se abre; adentro, luz.
- Cuatro direcciones grabadas alrededor como una rosa de los vientos; «norte» brilla.
- Mia de pie frente a ella; Gheco cubre la cabeza por las dudas.

### Micro-misión R01-N04-P6 · Sala 7: los dados de la salida

```meta
lugar: El Laberinto de las Siete Salas
personajes: Mia, Gheco
carta: Azar reproducible | import random · random.seed(7) · random.randint(1, 6) · misma semilla → mismos números
recompensa: xp 15, oro 20
item: Espiral de Junco
se abre: el primer ítem que sirve en el juego: la Espiral de Junco (+2 vueltas en las expediciones, cuando se abran)
```

#### Escena
En la mesa hay dos dados y una runa: *«Tirá tres veces. Si la suma pasa de 8, el Laberinto te deja salir.»*
—¿Y si sale poco? —preguntás.
Gheco señala un número diminuto grabado en el borde de la mesa: **7**.
—Pista: estos dados están **hechizados con una semilla**. Con la misma semilla, siempre sale lo mismo. Así se prueban los programas con azar.

#### Gheco sugiere
`import random` trae una **biblioteca**: herramientas que vienen con Python pero hay que pedir. Esta es la del azar.

- `random.randint(1, 6)` da un número entre 1 y 6, los dos incluidos, como un dado.
- `random.seed(7)` fija la **semilla**: con la misma semilla, los números salen **siempre iguales**. Parece raro para el azar, pero es ideal para probar un programa.

#### Desafío
Fijá la semilla 7, tirá tres dados, mostralos y decí si salís.

#### Pasos
1. Buscá el `___` debajo de `import random`.
2. Cambialo por `random.seed(7)`: fija la semilla para que los dados salgan siempre igual.
3. Tocá **Ejecutar**. Tiene que salir `suma 9`.

#### Código inicial
```python
import random
___
dado1 = random.randint(1, 6)
dado2 = random.randint(1, 6)
dado3 = random.randint(1, 6)
suma = dado1 + dado2 + dado3
print(f"Tiradas: {dado1} {dado2} {dado3} - suma {suma}")
if suma > 8:
    print("¡Salís del Laberinto!")
else:
    print("Seguís adentro.")
```

#### Salida esperada
```
Tiradas: 3 2 4 - suma 9
¡Salís del Laberinto!
```

#### Solución
```python
import random
random.seed(7)
dado1 = random.randint(1, 6)
dado2 = random.randint(1, 6)
dado3 = random.randint(1, 6)
suma = dado1 + dado2 + dado3
print(f"Tiradas: {dado1} {dado2} {dado3} - suma {suma}")
if suma > 8:
    print("¡Salís del Laberinto!")
else:
    print("Seguís adentro.")
```

#### Al superarla
Los dados se quedan quietos y el piso de la sala gira despacio, como una escalera de caracol. Te deja afuera, en la ladera, bajo las estrellas. En la mesa quedó, enrollado, un **junco con forma de espiral**: lo guardás.
Ya es de noche y estás agotada. Allá abajo, junto al puente viejo, se ven las luces de **la Posada de la Serpiente**.

#### Imagen
- Una mesa redonda de piedra con dos dados de hueso; el número 7 grabado en el borde.
- El piso de la sala gira como una escalera de caracol de luz.
- Afuera, desde la ladera de noche, se ven las luces cálidas de la Posada de la Serpiente junto al río.
- Mia sostiene un junco enrollado en espiral; Gheco bosteza.

### Micro-misión R01-N04-P7 · El ritmo de la forja

```meta
lugar: El Laberinto de las Siete Salas
personajes: Mia, Gheco
recompensa: xp 10, monedas 4
antes: R01-N04-M1
```

#### Escena
En la salida del Laberinto hay una forja abandonada con un martillo y un yunque que golpean solos, siguiendo un ritmo raro. Gheco escucha con la cabeza ladeada.
—Del uno al treinta… en los múltiplos de tres suena el martillo, en los de cinco el yunque. ¿Y si es de los dos?

#### Gheco sugiere
Para saber si un número es **múltiplo** de otro, usá el resto: `n % 3 == 0` quiere decir «al dividir por 3 no sobra nada».

El orden de las preguntas importa: el 15 es múltiplo de 3 **y** de 5. Si preguntás primero por el 3, entra ahí y nunca llega al caso de los dos. Por eso, primero el de los dos a la vez (`n % 15 == 0`), después cada uno, y si no, el número.

#### Desafío
Del 1 al 30, mostrá `Martillo` si el número es
múltiplo de 3, `Yunque` si es de 5, `MartilloYunque` si es de ambos, y el
número si no es de ninguno.

**Para superarla:**
- Recorre del 1 al 30 con `for` y `range`.
- Revisa primero el caso de múltiplo de 3 **y** de 5.
- Muestra Martillo, Yunque, MartilloYunque o el número, según corresponda.

#### Pasos
1. Borrá el comentario. Escribí `for n in range(1, 31):`
2. Adentro, primero el caso de los dos: `if n % 3 == 0 and n % 5 == 0:` → `print("MartilloYunque")`
3. `elif n % 3 == 0:` → `print("Martillo")`
4. `elif n % 5 == 0:` → `print("Yunque")`
5. `else:` → `print(n)`
6. Ojo con la sangría: todo lo de adentro del `for` va corrido 4 espacios, y lo de adentro de cada `if`, 8.
7. Tocá **Ejecutar**. El 15 y el 30 tienen que decir `MartilloYunque`.

#### Código inicial
```python
# Escribí tu programa acá
```

#### Salida esperada
```
1
2
Martillo
4
Yunque
Martillo
7
8
Martillo
Yunque
11
Martillo
13
14
MartilloYunque
16
17
Martillo
19
Yunque
Martillo
22
23
Martillo
Yunque
26
Martillo
28
29
MartilloYunque
```

#### Solución
```python
"""Mision 1 - El ritmo de la forja (el clasico FizzBuzz).

Del 1 al 30: multiplo de 3 -> "Martillo", de 5 -> "Yunque", de ambos -> "MartilloYunque".
Ojo con el ORDEN: el caso "de ambos" tiene que ir primero.
"""

for n in range(1, 31):
    if n % 3 == 0 and n % 5 == 0:
        print("MartilloYunque")
    elif n % 3 == 0:
        print("Martillo")
    elif n % 5 == 0:
        print("Yunque")
    else:
        print(n)
```

#### Al superarla
El martillo y el yunque terminan juntos en el treinta y se quedan quietos. Del yunque cae una chispa que se apaga en el piso.
—Ritmo perfecto —dice Gheco, moviendo la cola.

#### Imagen
- Una forja abandonada en una sala de piedra, con un martillo que flota sobre un yunque y chispas en el aire.
- Mia lleva el ritmo con la mano; Gheco baila sobre una piedra.

### Micro-misión R01-N04-P8 · Combate con pociones

```meta
lugar: El Laberinto de las Siete Salas
personajes: Mia, Gheco, un orco
criatura: orco
recompensa: xp 10, monedas 4
antes: R01-N04-M2
```

#### Escena
En la última sala, un orco bloquea la salida. Tenés treinta de vida y dos pociones en el cinturón.
—Una regla —dice Gheco—: si te queda poca vida y tenés poción, tomala. Si no, pegá. Y que el azar sea siempre el mismo, así sabemos si la regla sirve.

#### Gheco sugiere
Un `while` que sigue mientras **los dos** estén vivos (`and`). `random.seed(7)` al principio hace que `randint` dé siempre la misma serie.

En cada turno de Mia, un `if`: si tiene menos de 10 de vida y le quedan pociones, toma una; si no, ataca. Después ataca el orco.

#### Desafío
Mia (30 de vida, 2 pociones) pelea contra un orco
(40 de vida). En su turno, si tiene menos de 10 de vida y le quedan pociones,
toma una (+15); si no, ataca con `randint(4, 9)`. El orco pega con
`randint(3, 8)`. Usá `random.seed(7)` para que siempre salga igual.

**Para superarla:**
- Usa `random.seed(7)` para que el combate salga siempre igual.
- El bucle sigue mientras los dos tengan vida.
- Toma poción solo con menos de 10 de vida y si le quedan; si no, ataca.
- Muestra quién gana.

#### Pasos
1. Debajo de `import random`, borrá el comentario. Escribí `random.seed(7)`, `vida_mia = 30`, `vida_orco = 40`, `pociones = 2` y `turno = 1`.
2. `while vida_mia > 0 and vida_orco > 0:`
3. Adentro: si `vida_mia < 10 and pociones > 0`, restá una poción, sumá 15 de vida y mostrá `f"turno {turno}: Mia toma una poción -> vida {vida_mia} (quedan {pociones})"`.
4. Si no (`else`): `golpe = random.randint(4, 9)`, restalo al orco, mostrá `f"turno {turno}: Mia pega {golpe} -> orco {max(vida_orco, 0)}"` y, si `vida_orco <= 0`, `break`.
5. Después (afuera del `if`/`else`, adentro del `while`): el orco pega `random.randint(3, 8)`, restalo a Mia y mostrá `f"         orco pega {golpe} -> Mia {max(vida_mia, 0)}"` (9 espacios al principio). Sumá `turno += 1`.
6. Afuera del `while`: `print("¡Victoria!" if vida_mia > 0 else "Mia cae... fin de la partida")`
7. Tocá **Ejecutar** y compará turno por turno.

#### Código inicial
```python
import random

# Escribí tu programa acá
```

#### Salida esperada
```
turno 1: Mia pega 6 -> orco 34
         orco pega 4 -> Mia 26
turno 2: Mia pega 7 -> orco 27
         orco pega 8 -> Mia 18
turno 3: Mia pega 4 -> orco 23
         orco pega 3 -> Mia 15
turno 4: Mia pega 8 -> orco 15
         orco pega 3 -> Mia 12
turno 5: Mia pega 6 -> orco 9
         orco pega 7 -> Mia 5
turno 6: Mia toma una poción -> vida 20 (quedan 1)
         orco pega 3 -> Mia 17
turno 7: Mia pega 8 -> orco 1
         orco pega 4 -> Mia 13
turno 8: Mia pega 4 -> orco 0
¡Victoria!
```

#### Solución
```python
"""Mision 2 - Combate con pociones.

Mia (30 de vida, 2 pociones) contra un orco (40 de vida). Si en su turno
Mia tiene menos de 10 de vida y le quedan pociones, toma una (+15) en vez de atacar.
"""

import random

random.seed(7)
vida_mia = 30
vida_orco = 40
pociones = 2
turno = 1

while vida_mia > 0 and vida_orco > 0:
    if vida_mia < 10 and pociones > 0:
        pociones -= 1
        vida_mia += 15
        print(f"turno {turno}: Mia toma una poción -> vida {vida_mia} (quedan {pociones})")
    else:
        golpe = random.randint(4, 9)
        vida_orco -= golpe
        print(f"turno {turno}: Mia pega {golpe} -> orco {max(vida_orco, 0)}")
        if vida_orco <= 0:
            break
    golpe = random.randint(3, 8)
    vida_mia -= golpe
    print(f"         orco pega {golpe} -> Mia {max(vida_mia, 0)}")
    turno += 1

print("¡Victoria!" if vida_mia > 0 else "Mia cae... fin de la partida")
```

#### Al superarla
El orco cae de espaldas y hace temblar la sala entera.
—La regla funcionó —dice Gheco—. Y te sobró una poción.

#### Imagen
- Un orco grande de piel verde y armadura de cuero tirado en el piso de una sala de piedra.
- Mia guarda una poción roja en el cinturón; Gheco se para encima del orco, triunfante.

### Micro-misión R01-N04-P9 · El acertijo de la serpiente

```meta
lugar: El Laberinto de las Siete Salas
personajes: Mia, Gheco
recompensa: xp 10, monedas 4
antes: R01-N04-M3
```

#### Escena
En una puerta del Laberinto hay una serpiente de piedra con la boca abierta. Piensa un número del uno al cincuenta y solo contesta «más alto» o «más bajo».
—Y no le hables en idioma raro —dice Gheco—, que se ofende. Si no sabés, podés decir «me rindo».

#### Gheco sugiere
`while True:` repite para siempre, hasta que un `break` lo corte. Adentro:

- pedí el número con `input`;
- si escriben `me rindo`, cortá con `break`;
- antes de convertir con `int()`, fijate que sea un número con `texto.isdigit()` (devuelve `True` si son todos dígitos). Si no, avisá y volvé a preguntar con `continue`, así el programa no se corta;
- si acierta, `break`; si no, decí «más alto» o «más bajo».

#### Desafío
Elegí un número secreto del 1 al 50 con
`random.seed(2026)` y `randint`. Pedile números al usuario hasta que acierte,
diciéndole "más alto" o "más bajo". Rechazá lo que no sea un número, contá los
intentos y dejá que escriba `me rindo` para terminar.

**Para superarla:**
- Elige el número con `random.seed(2026)` y `randint(1, 50)`.
- Rechaza lo que no sea un número sin cortar el programa.
- Dice "más alto" o "más bajo", cuenta los intentos y acepta `me rindo`.

#### Pasos
1. Debajo de `import random`, borrá el comentario. Escribí `random.seed(2026)`, `secreto = random.randint(1, 50)` e `intentos = 0`.
2. `while True:` y adentro: `texto = input("Tu número (o 'me rindo'): ").strip().lower()`
3. Si `texto == "me rindo"`: mostrá `f"El número era {secreto}."` y `break`.
4. Si `not texto.isdigit()`: `print("  Eso no es un número.")` y `continue` (dos espacios al principio del mensaje).
5. Si es número: `intentos += 1` y `numero = int(texto)`.
6. Si es menor: `print("  Más alto.")`; si es mayor: `print("  Más bajo.")`; si no: `print(f"¡Correcto! Lo adivinaste en {intentos} intentos.")` y `break`.
7. Tocá **Ejecutar** y compará renglón por renglón.

#### Código inicial
```python
import random

# Escribí tu programa acá
```

#### Entrada
```
25
mucho
4
10
8
```

#### Salida esperada
```
Tu número (o 'me rindo'):   Más bajo.
Tu número (o 'me rindo'):   Eso no es un número.
Tu número (o 'me rindo'):   Más alto.
Tu número (o 'me rindo'):   Más bajo.
Tu número (o 'me rindo'): ¡Correcto! Lo adivinaste en 4 intentos.
```

#### Solución
```python
"""Mision 3 - El acertijo de Ofidia: adivinar un numero del 1 al 50.

Pide numeros hasta acertar, avisa si es mayor o menor, rechaza lo que no sea
numero y cuenta los intentos. Si el usuario escribe 'me rindo', termina.
"""

import random

random.seed(2026)
secreto = random.randint(1, 50)
intentos = 0

while True:
    texto = input("Tu número (o 'me rindo'): ").strip().lower()
    if texto == "me rindo":
        print(f"El número era {secreto}.")
        break
    if not texto.isdigit():
        print("  Eso no es un número.")
        continue
    intentos += 1
    numero = int(texto)
    if numero < secreto:
        print("  Más alto.")
    elif numero > secreto:
        print("  Más bajo.")
    else:
        print(f"¡Correcto! Lo adivinaste en {intentos} intentos.")
        break
```

#### Al superarla
La serpiente de piedra cierra la boca y la puerta se abre con un ruido de engranajes.
—Contaste los intentos —dice Gheco—. Eso le gusta.

#### Imagen
- Una puerta de piedra con una gran serpiente tallada con la boca abierta y ojos verdes encendidos.
- Mia habla hacia la boca de la serpiente; Gheco se esconde detrás de su pierna.

### Encargo R01-N04-E1 · El vuelto del cajero

```meta
entrega: codigo
monedas: 1
xp: 15
```

#### Consigna

El cajero del mercado tiene que dar el vuelto con la **menor cantidad de
billetes** posible. Para un precio de $3270 pagado con $10000, mostrá cuántos
billetes de 1000, 500, 200, 100, 50, 20 y 10 entrega. Pista: `//` da cuántos
billetes entran y `%` lo que queda.

#### Criterio de aprobación

- Calcula el vuelto (6730) y recorre la lista de billetes con un bucle.
- Usa `//` para la cantidad de cada billete y `%` para lo que resta.
- Muestra solo los billetes que se entregan.

#### Salida esperada

```
Vuelto: $6730
  6 x $1000
  1 x $500
  1 x $200
  1 x $20
  1 x $10
```

#### Solución de referencia

```python
"""Encargo del Gremio - El cajero del mercado: dar el vuelto con la menor
cantidad de billetes posible.
"""

precio = 3270
pago = 10000
vuelto = pago - precio
print(f"Vuelto: ${vuelto}")

for texto in "1000 500 200 100 50 20 10".split():
    billete = int(texto)
    cantidad = vuelto // billete
    if cantidad > 0:
        print(f"  {cantidad} x ${billete}")
        vuelto = vuelto % billete

if vuelto > 0:
    print(f"  (quedan ${vuelto} en monedas)")
```

### Prueba del sello

#### ¿Qué números genera `range(2, 11, 3)`?

`2, 5, 8`: arranca en 2, suma 3 y se detiene antes de 11.

#### ¿Qué diferencia hay entre `break` y `continue`?

`break` **termina** el bucle; `continue` saltea lo que falta de esa vuelta y pasa a la siguiente.

#### ¿Cuándo se ejecuta el `else` de un `for`?

Cuando el `for` termina **sin** haber pasado por un `break`.

#### En un `match`, ¿qué diferencia hay entre `case _:` y `case otro:`?

`case _:` atrapa cualquier valor sin guardarlo; `case otro:` también atrapa cualquier valor, pero lo guarda en la variable `otro`.

#### ¿Para qué sirve `random.seed(...)`?

Para que los números "al azar" salgan siempre iguales: sirve para probar y comparar resultados.

#### ¿Cómo harías para pedir un número hasta que el usuario escriba uno válido?

Con un `while True:` que pide el dato, intenta convertirlo y hace `break` solo cuando la conversión funciona (por ejemplo, revisando con `.isdigit()` o con `try`/`except`).

### Soluciones (docente)

Material original: `17-Python/05-Control` (soluciones completas en `soluciones/`).

La misión 3 usa la pestaña Entrada: la de ejemplo prueba un texto inválido y "más alto/más bajo". Si ya vieron `try`/`except` por su cuenta, aceptarlo; el tema formal está en R02.

## R01-N05 · Listas y tuplas

```meta
tipo: tema
padre: R01-N04
precio: 10
criatura: orco
temas: col.listas, col.registros, col.matrices
```

### Crónica

Mia sale del Laberinto de noche, agotada, frente a **la Posada de la Serpiente**. Junto al fuego conoce a **Tilo**, un chico de la Aldea, hijo de un balsero, que sueña con subir a las Terrazas y no sabe leer las runas. Se suma a la compañía.

Ahora hay que llevar la cuenta de quién viaja, qué hay en la mochila y el mapa del camino.

—Para guardar **muchos** valores juntos —dice Gheco—, el Valle tiene dos caravanas: la **lista**, que carga y descarga en cada pueblo, y la **tupla**, sellada con cera: lo que entra, no cambia.

### Objetivos

Guardar varios valores en una lista o en una tupla, modificarlos, ordenarlos,
recorrerlos, armar listas nuevas con *comprehensions*, manejar listas de listas
(mapas) y desempaquetar.

### Antes de empezar

- Índices y slicing en textos (04): funcionan igual en listas y tuplas.
- `for`, `if` y `match` (05).

### Explicación

#### Listas: `[...]`
Una **lista** es una secuencia **ordenada** y **modificable**:
`compania = ["Mia", "Tilo", "Sila"]`. Se accede por índice (`compania[0]`,
`compania[-1]`), se corta (`compania[:2]`), se mide con `len` y se pregunta con
`in`, igual que un texto. `list("abc")` convierte un texto en la lista de sus
letras: `['a', 'b', 'c']`.

#### Métodos que modifican la lista
| Método | Hace |
|---|---|
| `lista[i] = x` | reemplaza el elemento de la posición `i` |
| `append(x)` | agrega `x` al final |
| `insert(i, x)` | inserta `x` en la posición `i` |
| `extend(otra)` o `+= otra` | agrega todos los elementos de `otra` |
| `remove(x)` | saca el **primer** `x` (error si no está) |
| `pop()` / `pop(i)` | saca y **devuelve** el último / el de la posición `i` |
| `sort()` / `sort(reverse=True)` | ordena la **misma** lista |
| `reverse()` | la invierte |
| `clear()` | la vacía |

Y los que solo consultan: `count(x)` (cuántas veces aparece), `index(x)` (en qué
posición está), más las funciones `len`, `min`, `max` y `sum`.

#### `sort()` o `sorted()`
- `lista.sort()` **modifica** la lista y **devuelve `None`**.
- `sorted(lista)` **no la toca** y devuelve una **lista nueva** ordenada.
- Las dos aceptan `reverse=True` y `key=función` (el criterio de orden, a fondo
  en 10). `key=str.lower` ordena sin distinguir mayúsculas.

#### Recorrer
- `for x in lista:` da cada elemento.
- `for i, x in enumerate(lista, start=1):` da la **posición y el elemento** en
  cada vuelta. Es mucho mejor que `for i in range(len(lista))`.

#### List comprehensions
La forma corta de armar una lista **a partir de otra**:
```python
[expresión  for elemento in secuencia  if condición]
dobles  = [d * 2 for d in danios]
fuertes = [d for d in danios if d >= 10]
```
Es lo mismo que un `for` con `append`, en una línea. Si queda muy larga o
difícil de leer, usá el `for` normal.

#### Listas anidadas: mapas y tablas
Una lista puede contener listas: `mapa[fila][columna]`. Es la forma natural de
representar un tablero, un mapa o una matriz. Para recorrerla, un `for` dentro de
otro (05).

#### Tuplas: `(...)`
Como una lista, pero **inmutable**: no se puede agregar, sacar ni cambiar
elementos. Se usan para datos que van juntos y no cambian: coordenadas
`(x, y)`, colores `(r, g, b)`, o un registro `(puntos, nombre)`.
- **La coma hace la tupla**, no los paréntesis: `(42,)` es una tupla;
  `(42)` es solo el número 42. `3, 7` también es una tupla.
- Las tuplas **se comparan elemento por elemento**: `(95, "Tilo") > (95, "Ana")`,
  porque empatan en 95 y `"Tilo"` > `"Ana"`. Por eso ordenar tuplas
  `(puntos, nombre)` ordena por puntos y desempata por nombre.

**¿Lista o tupla?** Si la colección **crece o cambia**, lista. Si es un
**registro fijo** de pocos valores, tupla. Además, las tuplas pueden ser claves
de diccionario (07) y las listas no.

#### Desempaquetado
Repartir los elementos de una secuencia en variables:
- `x, y = posicion` (tiene que haber tantas variables como elementos).
- `a, b = b, a` intercambia dos variables.
- `primero, *resto = lista`: el `*` junta en una lista "lo que sobra".
- En un `for`: `for nombre, nivel in [("Mia", 3), ("Tilo", 5)]:`.
- Anidado: `for i, (puntos, nombre) in enumerate(ranking):`.

#### `match` con secuencias
`match` puede reconocer la **forma** de una tupla o lista y desempaquetarla:
```python
match orden:
    case ("mover", dx, dy):   # tres elementos y el primero es "mover"
    case ("atacar", objetivo):
    case ("descansar",):
```

### Código de ejemplo

```python
"""06 - Listas y tuplas: secuencias de valores.

list  -> secuencia que se puede MODIFICAR (agregar, sacar, cambiar).
tuple -> secuencia que NO se puede modificar (inmutable).
Las dos se indexan y se cortan igual que los textos (04).
"""

# =========================================================
# Crear listas y acceder por indice
# =========================================================
compania = ["Mia", "Tilo", "Sila"]
vacia = []
mezcla = ["Mia", 3, 12.5, True]        # puede mezclar tipos (mejor no abusar)
print(compania, vacia, mezcla)
print("cantidad:", len(compania))
print("primera:", compania[0], "- última:", compania[-1])
print("las dos primeras:", compania[:2])

# =========================================================
# Modificar una lista
# =========================================================
compania[1] = "Tilo el Balsero"           # reemplazar por indice
compania.append("Baldo")                  # agregar al final
compania.insert(0, "Ofidia")            # insertar en una posicion
print("después de agregar:", compania)

compania.remove("Ofidia")               # sacar por VALOR (el primero que encuentre)
ultimo = compania.pop()                 # sacar el ultimo y devolverlo
print("salió:", ultimo, "->", compania)
segundo = compania.pop(1)               # sacar por POSICION
print("salió:", segundo, "->", compania)

botin = ["poción", "llave"]
botin.extend(["gema", "gema"])          # agregar VARIOS (de otra lista)
botin += ["mapa"]                       # lo mismo con +=
print("botín:", botin)
print("¿cuántas gemas?", botin.count("gema"))
print("¿dónde está la llave?", botin.index("llave"))
print("¿hay mapa?", "mapa" in botin)

# =========================================================
# Ordenar: sort() cambia la lista; sorted() devuelve una NUEVA
# =========================================================
puntajes = [120, 45, 300, 87, 210]
ordenados = sorted(puntajes)            # nueva lista; 'puntajes' no cambia
print("sorted:", ordenados, "| original:", puntajes)
puntajes.sort(reverse=True)             # ordena la MISMA lista (de mayor a menor)
print("sort(reverse=True):", puntajes)
print("top 3:", puntajes[:3])
print("min / max / suma:", min(puntajes), max(puntajes), sum(puntajes))

nombres = ["baldo", "Mia", "tilo", "Sila"]
print("sorted:", sorted(nombres))                   # mayusculas primero (03)
# key= recibe una FUNCION que dice por que valor ordenar (se ve a fondo en 10)
print("sin distinguir mayúsculas:", sorted(nombres, key=str.lower))

# =========================================================
# Recorrer
# =========================================================
for nombre in compania:
    print("en la compañía:", nombre)

# enumerate da la posicion Y el valor en cada vuelta
for i, item in enumerate(botin, start=1):
    print(f"  {i}. {item}")

# =========================================================
# List comprehension: armar una lista nueva desde otra, en una linea
#   [expresion  for elemento in secuencia  if condicion]
# =========================================================
danios = [12, 3, 25, 8, 17]
dobles = [d * 2 for d in danios]
fuertes = [d for d in danios if d >= 10]
etiquetas = [f"{d}!" if d >= 20 else str(d) for d in danios]
print("dobles:", dobles)
print("fuertes:", fuertes)
print("etiquetas:", etiquetas)

# =========================================================
# Listas anidadas: el mapa de una mazmorra (lista de filas)
# =========================================================
mapa = [
    ["#", "#", "#", "#", "#"],
    ["#", "K", ".", "G", "#"],
    ["#", ".", "#", ".", "#"],
    ["#", "#", "#", "#", "#"],
]
print("fila 1:", mapa[1])
print("celda (1, 3):", mapa[1][3])      # mapa[fila][columna]
mapa[2][1] = "P"                        # dejar una pocion
for fila in mapa:
    print("".join(fila))                # join une la fila en un texto (04)
pisos = sum([fila.count(".") for fila in mapa])
print("casillas de piso libres:", pisos)

# =========================================================
# Tuplas: como una lista, pero inmutable
# =========================================================
posicion = (3, 7)
colores = ("rojo", "verde", "azul")
solo_uno = (42,)                        # la COMA hace la tupla, no el parentesis
tambien_tupla = 3, 7                    # los parentesis son opcionales
print(posicion, colores, solo_uno, tambien_tupla, type(solo_uno))
print("x =", posicion[0], "| y =", posicion[1])
# posicion[0] = 9                       # -> TypeError: las tuplas no se modifican

# =========================================================
# Desempaquetado: repartir los elementos en variables
# =========================================================
x, y = posicion
print(f"x={x} y={y}")

a = "espada"
b = "escudo"
a, b = b, a                             # intercambiar sin variable auxiliar
print("intercambio:", a, b)

primero, *resto = [10, 20, 30, 40]      # * junta "lo que sobra" en una lista
print("primero:", primero, "| resto:", resto)
*otros, ultimo = "S", "L", "I", "M", "E"
print("otros:", otros, "| último:", ultimo)

for nombre, nivel in [("Mia", 3), ("Tilo", 5)]:   # desempaquetar en el for
    print(f"{nombre} es nivel {nivel}")

# =========================================================
# match con secuencias: reconocer la FORMA de un comando
# =========================================================
for orden in [("mover", 2, -1), ("atacar", "orco"), ("descansar",), ("volar", 1, 2, 3)]:
    match orden:
        case ("mover", dx, dy):
            print(f"te movés {dx} en x y {dy} en y")
        case ("atacar", objetivo):
            print(f"atacás al {objetivo}")
        case ("descansar",):
            print("descansás")
        case _:
            print(f"orden desconocida: {orden}")
```

### Salida esperada

```
['Mia', 'Tilo', 'Sila'] [] ['Mia', 3, 12.5, True]
cantidad: 3
primera: Mia - última: Sila
las dos primeras: ['Mia', 'Tilo']
después de agregar: ['Ofidia', 'Mia', 'Tilo el Balsero', 'Sila', 'Baldo']
salió: Baldo -> ['Mia', 'Tilo el Balsero', 'Sila']
salió: Tilo el Balsero -> ['Mia', 'Sila']
botín: ['poción', 'llave', 'gema', 'gema', 'mapa']
¿cuántas gemas? 2
¿dónde está la llave? 1
¿hay mapa? True
sorted: [45, 87, 120, 210, 300] | original: [120, 45, 300, 87, 210]
sort(reverse=True): [300, 210, 120, 87, 45]
top 3: [300, 210, 120]
min / max / suma: 45 300 762
sorted: ['Mia', 'Sila', 'baldo', 'tilo']
sin distinguir mayúsculas: ['baldo', 'Mia', 'Sila', 'tilo']
en la compañía: Mia
en la compañía: Sila
  1. poción
  2. llave
  3. gema
  4. gema
  5. mapa
dobles: [24, 6, 50, 16, 34]
fuertes: [12, 25, 17]
etiquetas: ['12', '3', '25!', '8', '17']
fila 1: ['#', 'K', '.', 'G', '#']
celda (1, 3): G
#####
#K.G#
#P#.#
#####
casillas de piso libres: 2
(3, 7) ('rojo', 'verde', 'azul') (42,) (3, 7) <class 'tuple'>
x = 3 | y = 7
x=3 y=7
intercambio: escudo espada
primero: 10 | resto: [20, 30, 40]
otros: ['S', 'L', 'I', 'M'] | último: E
Mia es nivel 3
Tilo es nivel 5
te movés 2 en x y -1 en y
atacás al orco
descansás
orden desconocida: ('volar', 1, 2, 3)
```

### ¿Para qué sirve?

Las listas están en todas partes: los productos de un carrito, los mensajes de un chat, las notas de un curso, las canciones de una playlist. Ordenar (`sorted`), filtrar (comprehensions) y sacar promedios son las operaciones que hace cualquier planilla. Las tuplas guardan datos que van juntos y no cambian: una coordenada `(lat, lon)`, una fecha `(día, mes, año)`, un registro `(puntos, nombre)`.

### Errores habituales

**Orco: índice fuera de rango** (`IndexError: list index out of range`). Con 3
elementos, los índices válidos van de 0 a 2 (o de -1 a -3).

**Orco: sacar de una lista vacía** (`IndexError: pop from empty list`).

**Goblin: `remove` de algo que no está** (`ValueError: list.remove(x): x not in
list`). Preguntá antes con `if x in lista:`.

**Troll: modificar una tupla**
(`TypeError: 'tuple' object does not support item assignment`).

**Goblin: desempaquetar con otra cantidad**
(`ValueError: too many values to unpack (expected 2)`).

**Ogros (corre, pero hace otra cosa):**
- `ordenada = lista.sort()` → `ordenada` vale `None`, porque `sort()` no
  devuelve nada. Usá `sorted(lista)`.
- `lista.append(otra_lista)` mete la lista **entera como un solo elemento**. Para
  agregar sus elementos, `extend`.
- Sacar elementos de una lista **mientras la recorrés con `for`** saltea
  elementos. Armá una lista nueva con una comprehension.
- `(42)` no es una tupla: falta la coma.

### Micro-misión R01-N05-P1 · Lo que hay en la mochila

```meta
lugar: La Posada de la Serpiente
personajes: Mia, Gheco
carta: Listas | [a, b, c] · lista[0] primero · lista[-1] último · len(lista)
recompensa: xp 10, oro 10
```

#### Escena
La Posada huele a pan y a río. Te sentás junto al fuego y vaciás la mochila sobre la mesa: el pergamino, la llave del puente y la espiral de junco.
—Anotalo —dice Gheco—. Un aventurero que no sabe qué lleva, no sabe qué puede hacer.

#### Gheco sugiere
Una **lista** guarda varios valores en orden, entre corchetes y separados por comas:

```python
colores = ["rojo", "verde", "azul"]
```

Cada uno tiene su posición, contando desde **0** como en los textos: `colores[0]` es el primero y `colores[-1]` el último. `len(colores)` dice cuántos hay (3).

#### Desafío
Mostrá lo primero, lo último y cuántas cosas hay.

#### Pasos
1. Hay tres `___`.
2. Lo primero es la posición `0`. Lo último, la `-1`.
3. En `len(___)`, poné el nombre de la lista: `mochila`.
4. Tocá **Ejecutar**. Tienen que salir `pergamino`, `espiral de junco` y `3`.

#### Código inicial
```python
mochila = ["pergamino", "llave del puente", "espiral de junco"]
print(mochila[___])
print(mochila[___])
print(len(___))
```

#### Salida esperada
```
pergamino
espiral de junco
3
```

#### Solución
```python
mochila = ["pergamino", "llave del puente", "espiral de junco"]
print(mochila[0])
print(mochila[-1])
print(len(mochila))
```

#### Al superarla
Un chico descalzo, con un farol verde en la punta de una pértiga, mira tu mochila desde la mesa de al lado. No deja de mirar el pergamino.

#### Imagen
- Interior cálido de la Posada de la Serpiente: fuego, mesas de madera, faroles verdes.
- Sobre la mesa de Mia: un pergamino, una llave verde y un junco en espiral.
- En la mesa de al lado, Tilo (14, pelo castaño con una hoja enredada, pañuelo verde, pértiga con farol verde) mira con curiosidad.

### Micro-misión R01-N05-P2 · Tilo se suma

```meta
lugar: La Posada de la Serpiente
personajes: Mia, Gheco, Tilo
carta: Agregar a una lista | lista.append(x) al final · lista.insert(0, x) al principio
recompensa: xp 10, oro 10
```

#### Escena
—Soy **Tilo** —dice el chico—. Sé todo del río, pero no sé leer las runas. Quiero subir a las Terrazas. ¿Me llevan?
Gheco te mira. Vos mirás la lista de la compañía, que hasta ahora tenía dos nombres.

#### Gheco sugiere
`lista.append(x)` agrega `x` **al final** de la lista. La lista cambia ahí mismo: no hace falta volver a guardarla (a diferencia de los textos, las listas **sí** se pueden modificar).

#### Desafío
Sumá a Tilo a la compañía.

#### Pasos
1. Buscá el `___` solo en su renglón.
2. Cambialo por `compania.append("Tilo")`: `append` agrega al final.
3. Tocá **Ejecutar**. Tiene que salir `Somos 3`.

#### Código inicial
```python
compania = ["Mia", "Gheco"]
___
print(compania)
print(f"Somos {len(compania)}")
```

#### Salida esperada
```
['Mia', 'Gheco', 'Tilo']
Somos 3
```

#### Solución
```python
compania = ["Mia", "Gheco"]
compania.append("Tilo")
print(compania)
print(f"Somos {len(compania)}")
```

#### Al superarla
Tilo sonríe con toda la cara. —¿Y eso para qué sirve? —pregunta, señalando el pergamino. Es la primera de muchas veces que lo va a preguntar.

#### Imagen
- Tilo, de pie, con la pértiga y el farol verde, extiende la mano a Mia.
- Sobre la mesa, el pergamino muestra una lista que crece: Mia, Gheco, Tilo.
- Gheco, sobre el hombro de Mia, desconfiado pero sonriendo.

### Micro-misión R01-N05-P3 · Sacar lo que sobra

```meta
lugar: La Posada de la Serpiente
personajes: Mia, Gheco, Tilo
carta: Sacar de una lista | lista.remove(x) por valor · lista.pop() el último · x in lista para preguntar
recompensa: xp 10, oro 10
```

#### Escena
Tilo vacía su bolsa: un anzuelo, una piedra lisa, **otra piedra lisa** y un pan.
—Dos piedras no —dice Gheco—. Pesan.

#### Gheco sugiere
Dos formas de sacar:

- `lista.remove(x)` saca **la primera** vez que aparece `x`. Si no está, da error: preguntá antes con `x in lista`.
- `lista.pop()` saca el **último** y lo devuelve, así lo podés guardar: `ultimo = lista.pop()`.

#### Desafío
Sacá una de las piedras y comé el pan (el último).

#### Pasos
1. Hay dos `___`, después de `bolsa.`.
2. El primero saca una cosa por su nombre: `remove`.
3. El segundo saca la última: `pop`.
4. Tocá **Ejecutar**. Tiene que salir `Te comés: pan`.

#### Código inicial
```python
bolsa = ["anzuelo", "piedra lisa", "piedra lisa", "pan"]
bolsa.___("piedra lisa")
comido = bolsa.___()
print(f"Te comés: {comido}")
print(bolsa)
```

#### Salida esperada
```
Te comés: pan
['anzuelo', 'piedra lisa']
```

#### Solución
```python
bolsa = ["anzuelo", "piedra lisa", "piedra lisa", "pan"]
bolsa.remove("piedra lisa")
comido = bolsa.pop()
print(f"Te comés: {comido}")
print(bolsa)
```

#### Al superarla
Tilo se guarda la piedra que queda. —Es para hacer sapito en el río —explica, muy serio.

#### Imagen
- Primer plano de la mesa: un anzuelo, un pan y dos piedras lisas; una de ellas se desvanece en partículas.
- Tilo masticando el pan; Mia anotando en el pergamino.

### Micro-misión R01-N05-P4 · El orden de la guardia

```meta
lugar: La Posada de la Serpiente
personajes: Mia, Gheco, Tilo
carta: Ordenar | lista.sort() cambia la lista · sorted(lista) devuelve una nueva · reverse=True al revés
recompensa: xp 10, oro 10
```

#### Escena
Para dormir tranquilos, alguien tiene que hacer guardia. Deciden ir por orden alfabético… pero Gheco quiere ver también el orden al revés, «por si acaso».

#### Gheco sugiere
Dos formas de ordenar:

- `sorted(lista)` devuelve una lista **nueva** ordenada y deja la original como estaba;
- `lista.sort()` ordena la misma lista, **ahí mismo**.

Las dos aceptan `reverse=True` para ordenar al revés.

#### Desafío
Mostrá la guardia en orden y al revés, sin cambiar la lista original.

#### Pasos
1. Hay dos `print(___)`.
2. El primero: `sorted(compania)` (devuelve una copia ordenada).
3. El segundo: `sorted(compania, reverse=True)` (al revés).
4. Tocá **Ejecutar**. La última línea tiene que mostrar la lista original sin cambios.

#### Código inicial
```python
compania = ["Tilo", "Mia", "Gheco"]
print(___)
print(___)
print(compania)
```

#### Salida esperada
```
['Gheco', 'Mia', 'Tilo']
['Tilo', 'Mia', 'Gheco']
['Tilo', 'Mia', 'Gheco']
```

#### Solución
```python
compania = ["Tilo", "Mia", "Gheco"]
print(sorted(compania))
print(sorted(compania, reverse=True))
print(compania)
```

#### Al superarla
Le toca a Gheco la primera guardia. Se duerme a los tres minutos.

#### Imagen
- La Posada de noche, casi a oscuras; Gheco «de guardia» dormido sobre una silla, brillando suave.
- Mia y Tilo durmiendo en catres; sobre la mesa, el pergamino con la lista ordenada.

### Micro-misión R01-N05-P5 · Pasar lista

```meta
lugar: La Posada de la Serpiente
personajes: Mia, Gheco, Tilo
carta: Recorrer | for x in lista: · for i, x in enumerate(lista, start=1): posición y valor
recompensa: xp 10, oro 10
```

#### Escena
—Antes de salir se pasa lista —dice Tilo—. Mi papá lo hace con los balseros: uno, dos, tres.

#### Gheco sugiere
`for x in lista:` recorre los elementos de a uno, en orden.

Si además querés el número de cada uno, `enumerate(lista, start=1)` te da la **posición y el valor** juntos, contando desde 1:

```python
for numero, fruta in enumerate(frutas, start=1):
    print(numero, fruta)
```

#### Desafío
Pasá lista numerando desde 1.

#### Pasos
1. Buscá `for ___ in ___:`.
2. El primer `___`: `numero, nombre` (dos variables).
3. El segundo: `enumerate(compania, start=1)` (numera desde 1).
4. Tocá **Ejecutar**. Tienen que salir los tres nombres numerados.

#### Código inicial
```python
compania = ["Mia", "Gheco", "Tilo"]
for ___ in ___:
    print(f"{numero}. {nombre}: ¡presente!")
```

#### Salida esperada
```
1. Mia: ¡presente!
2. Gheco: ¡presente!
3. Tilo: ¡presente!
```

#### Solución
```python
compania = ["Mia", "Gheco", "Tilo"]
for numero, nombre in enumerate(compania, start=1):
    print(f"{numero}. {nombre}: ¡presente!")
```

#### Al superarla
«¡Presente!», grita Gheco tan fuerte que despierta a medio salón.

#### Imagen
- Amanecer en la puerta de la Posada: Mia, Tilo y Gheco en fila, como soldaditos.
- Números de luz (1, 2, 3) flotan sobre sus cabezas.

### Micro-misión R01-N05-P6 · Provisiones para el doble

```meta
lugar: La Posada de la Serpiente
personajes: Mia, Gheco, Tilo
carta: Comprehension | [expresión for x in lista] · con filtro: [x for x in lista if condición]
recompensa: xp 15, oro 15
item: Morral de la Posada
```

#### Escena
El posadero les vende provisiones, pero el camino es largo: hace falta el **doble** de cada cosa. Y de paso, quedarse solo con lo que cueste menos de 5.

#### Gheco sugiere
Una *comprehension* arma una lista nueva a partir de otra, en una sola línea:

```python
triples = [n * 3 for n in numeros]
```

Se lee: «`n * 3` para cada `n` de `numeros`». Con un `if` al final, además **filtra**: `[n for n in numeros if n > 10]` deja solo los mayores que 10.

#### Desafío
Doblá las cantidades y filtrá los precios baratos.

#### Pasos
1. Hay dos `___`.
2. `dobles = [c * 2 for c in cantidades]` (cada cantidad por 2).
3. `baratos = [p for p in precios if p < 5]` (solo los menores que 5).
4. Tocá **Ejecutar**. Tienen que salir `[4, 2, 6]` y `[3, 4]`.

#### Código inicial
```python
cantidades = [2, 1, 3]
precios = [3, 8, 4, 12]
dobles = ___
baratos = ___
print(dobles)
print(baratos)
```

#### Salida esperada
```
[4, 2, 6]
[3, 4]
```

#### Solución
```python
cantidades = [2, 1, 3]
precios = [3, 8, 4, 12]
dobles = [c * 2 for c in cantidades]
baratos = [p for p in precios if p < 5]
print(dobles)
print(baratos)
```

#### Al superarla
El posadero, sorprendido por lo rápido de la cuenta, les regala un **morral** de cuero con muchos bolsillos.

#### Imagen
- El mostrador de la Posada con bolsas de provisiones que se duplican en el aire.
- El posadero entrega un morral de cuero lleno de bolsillos a Mia.

### Micro-misión R01-N05-P7 · El mapa del camino

```meta
lugar: La Posada de la Serpiente
personajes: Mia, Gheco, Tilo
carta: Listas anidadas | mapa[fila][columna] · una lista de filas, cada fila una lista
recompensa: xp 15, oro 15
```

#### Escena
Tilo dibuja en la mesa el camino a la Ermita como una grilla: `.` es camino y `#` es piedra. La ermita está en la última fila, a la derecha.

#### Gheco sugiere
Una lista puede tener listas adentro: un **mapa** es una lista de filas, y cada fila una lista de casillas.

`mapa[1][2]`: el primer número es la fila y el segundo, la columna. Los dos se cuentan desde 0, y `-1` es la última.

#### Desafío
Mostrá qué hay en la esquina de la ermita (última fila, última columna) y en la casilla del medio.

#### Pasos
1. Hay cuatro `___`: dos en cada `print`. El primero es la fila y el segundo la columna.
2. La ermita está en la última fila y la última columna: `mapa[2][2]`.
3. El medio: `mapa[1][1]`.
4. Tocá **Ejecutar**. Tienen que salir `E` y `.`.

#### Código inicial
```python
mapa = [
    [".", "#", "."],
    [".", ".", "#"],
    ["#", ".", "E"],
]
print(mapa[___][___])
print(mapa[___][___])
```

#### Salida esperada
```
E
.
```

#### Solución
```python
mapa = [
    [".", "#", "."],
    [".", ".", "#"],
    ["#", ".", "E"],
]
print(mapa[2][2])
print(mapa[1][1])
```

#### Al superarla
—E de Ermita —dice Tilo—. Ahí vive un viejo que sabe el nombre de todos los bichos.

#### Imagen
- Una grilla de 3×3 dibujada con tiza sobre la mesa de la Posada; una casilla con una E brilla.
- Tilo con la tiza en la mano; Mia sigue el dedo de Tilo sobre la grilla.

### Micro-misión R01-N05-P8 · Coordenadas que no cambian

```meta
lugar: La Posada de la Serpiente
personajes: Mia, Gheco, Tilo, el Profe
carta: Tuplas | (x, y) como una lista que no se cambia · desempaquetar: fila, col = posicion
recompensa: xp 15, oro 20
se abre: las expediciones del jugador (el Profe explica el mapa, el temporizador y los establos)
```

#### Escena
Un hombre de barba canosa y sobretodo negro con líneas cian se sienta a la mesa sin pedir permiso. Toma notas en una tableta de luz.
—Soy **el Profe**, el Cronista del Gremio. Anoto las hazañas de los aprendices. La ermita está fija en el mapa, chicos: anótenla como algo que **no cambia**.

#### Gheco sugiere
Una **tupla** es como una lista, pero entre paréntesis y **no se puede modificar**. Es ideal para datos que van juntos y no cambian, como unas coordenadas: `(3, 5)`.

Se puede **desempaquetar**: repartir cada valor en su variable de una vez.

```python
x, y = (3, 5)   # x vale 3, y vale 5
```

#### Desafío
Guardá la ermita como tupla y desempaquetala.

#### Pasos
1. Hay dos `___`.
2. En `ermita = ___`, escribí la tupla `(2, 2)`.
3. En `fila, col = ___`, escribí `ermita`: así se separa en dos variables.
4. Tocá **Ejecutar**. Tiene que salir `Fila 2, columna 2`.

#### Código inicial
```python
ermita = ___
fila, col = ___
print(f"Fila {fila}, columna {col}")
```

#### Salida esperada
```
Fila 2, columna 2
```

#### Solución
```python
ermita = (2, 2)
fila, col = ermita
print(f"Fila {fila}, columna {col}")
```

#### Al superarla
El Profe asiente y les muestra su tablero: un mapa del Valle con lugares que se pueden **recorrer**.
—Mientras estudian, pueden mandar a explorar. Les explico cómo funcionan los establos y las expediciones.
Antes de irse, comenta al pasar que vio bajar hacia las Forjas a una espadachina de pelo corto, con un mechón cian.

#### Imagen
- El Profe (barba canosa, anteojos, sobretodo negro con líneas cian) sentado a la mesa con su tableta holográfica.
- Sobre la tableta, un mapa del Valle con puntos brillantes para explorar.
- Mia y Tilo inclinados para ver; Gheco, fascinado.

### Micro-misión R01-N05-P9 · La mochila

```meta
lugar: La Posada de la Serpiente
personajes: Mia, Gheco, Tilo
recompensa: xp 10, monedas 4
antes: R01-N05-M1
```

#### Escena
Antes de salir de la Posada, Tilo te ayuda a ordenar la mochila.
—Antorcha, cuerda, poción… y ahora sumamos dos gemas, una llave oxidada y pan. La poción la usás si está. Lo último que agarraste, lo tirás: siempre agarrás cosas raras.

#### Gheco sugiere
Repasá los métodos de las listas:

- `append(x)` agrega uno al final; `extend([...])` agrega varios;
- `remove(x)` saca uno (preguntá antes con `in`); `pop()` saca el último;
- `sort()` ordena;
- `count(x)` cuenta cuántas veces está `x`.

Para mostrarla numerada, `enumerate(mochila, 1)`.

#### Desafío
Empezá con `["antorcha", "cuerda", "poción"]`. Agregá
dos gemas, una llave oxidada y pan. Usá la poción (sacala solo si está), tirá
lo último que agarró, ordená la mochila y mostrala numerada con `enumerate`,
junto con cuántas gemas tiene.

**Para superarla:**
- Agrega los objetos con `append`/`extend`.
- Saca la poción solo si está (`in`) y tira lo último con `pop()`.
- Muestra la mochila ordenada y numerada con `enumerate`, y cuántas gemas hay (`count`).

#### Pasos
1. Borrá el comentario. Escribí `mochila = ["antorcha", "cuerda", "poción"]` y `print("al salir:", mochila)`.
2. Agregá: dos veces `mochila.append("gema")` y `mochila.extend(["llave oxidada", "pan"])`. Mostrá `print("después del cofre:", mochila)`.
3. La poción: `if "poción" in mochila:` → `mochila.remove("poción")` y `print("tomó la poción")`.
4. Lo último: `tirado = mochila.pop()` y `print("tiró:", tirado)`.
5. Ordená: `mochila.sort()` y `print(f"mochila ordenada ({len(mochila)} objetos):")`.
6. Numerá: `for i, objeto in enumerate(mochila, start=1):` → `print(f"  {i}. {objeto}")` (dos espacios al principio).
7. Al final: `print("gemas:", mochila.count("gema"))`.
8. Tocá **Ejecutar** y compará renglón por renglón.

#### Código inicial
```python
# Escribí tu programa acá
```

#### Salida esperada
```
al salir: ['antorcha', 'cuerda', 'poción']
después del cofre: ['antorcha', 'cuerda', 'poción', 'gema', 'gema', 'llave oxidada', 'pan']
tomó la poción
tiró: pan
mochila ordenada (5 objetos):
  1. antorcha
  2. cuerda
  3. gema
  4. gema
  5. llave oxidada
gemas: 2
```

#### Solución
```python
"""Mision 1 - La mochila de Mia."""

mochila = ["antorcha", "cuerda", "poción"]
print("al salir:", mochila)

mochila.append("gema")
mochila.append("gema")
mochila.extend(["llave oxidada", "pan"])
print("después del cofre:", mochila)

# Usar la poción: sacarla SOLO si está (remove da error si no la encuentra)
if "poción" in mochila:
    mochila.remove("poción")
    print("tomó la poción")

# Tirar lo último que agarró
tirado = mochila.pop()
print("tiró:", tirado)

mochila.sort()
print(f"mochila ordenada ({len(mochila)} objetos):")
for i, objeto in enumerate(mochila, start=1):
    print(f"  {i}. {objeto}")
print("gemas:", mochila.count("gema"))
```

#### Al superarla
La mochila queda ordenada por primera vez desde que salió de la Aldea.
—Así da gusto viajar —dice Tilo, y se la cuelga él.

#### Imagen
- Una mesa de madera de la Posada de la Serpiente con una mochila abierta y objetos ordenados en fila.
- Tilo acomoda una antorcha en la mochila; Mia sostiene dos gemas; Gheco duerme sobre un pan.

### Micro-misión R01-N05-P10 · El ranking del torneo

```meta
lugar: La Posada de la Serpiente
personajes: Mia, Gheco, Tilo
recompensa: xp 10, monedas 4
antes: R01-N05-M2
```

#### Escena
En la Posada se jugó un torneo de pulseadas y el posadero tiene los resultados anotados como pares: puntos y nombre.
—Ordenalos de mayor a menor, con los puestos —pide Tilo—. Y fijate en qué orden quedamos Ana y yo, que empatamos.

#### Gheco sugiere
Un truco: guardá cada resultado como una tupla `(puntos, nombre)`. Las tuplas se comparan elemento por elemento: primero los puntos y, si empatan, el nombre. Así `sorted(resultados, reverse=True)` ordena por puntos sin nada extra.

Para el podio, los 3 primeros con `ranking[:3]`, y una *comprehension* que se quede con los nombres: `[nombre for puntos, nombre in ranking[:3]]`.

Para el promedio, `sum(lista)` **suma** todos los números de una lista, y `len(lista)` dice cuántos hay.

#### Desafío
Con los resultados
`[(120, "Mia"), (95, "Tilo"), (150, "Sila"), (95, "Ana"), (60, "Baldo")]`,
mostrá el ranking de mayor a menor con puestos, el podio (solo nombres, con
una comprehension) y el promedio de puntos. ¿En qué orden quedan Tilo y Ana, y
por qué?

**Para superarla:**
- Ordena de mayor a menor con `sorted(..., reverse=True)`.
- Arma el podio con una comprehension.
- Calcula el promedio de puntos.
- Explica en un comentario el orden de Tilo y Ana (desempata por el segundo valor de la tupla).

#### Pasos
1. Borrá el comentario. Copiá la lista: `resultados = [(120, "Mia"), (95, "Tilo"), (150, "Sila"), (95, "Ana"), (60, "Baldo")]`
2. Ordená: `ranking = sorted(resultados, reverse=True)` y `print("RANKING")`.
3. `for puesto, (puntos, nombre) in enumerate(ranking, start=1):` → `print(f"{puesto}. {nombre:<5} {puntos:>4}")`
4. El podio: `podio = [nombre for puntos, nombre in ranking[:3]]` y `print("podio:", podio)`.
5. El promedio: `promedio = sum([puntos for puntos, nombre in resultados]) / len(resultados)` y `print(f"promedio: {promedio:.1f}")`.
6. En un comentario `#`, explicá por qué Tilo queda antes que Ana: empatan en puntos y se desempata por el nombre.
7. Tocá **Ejecutar** y compará.

#### Código inicial
```python
# Escribí tu programa acá
```

#### Salida esperada
```
RANKING
1. Sila   150
2. Mia    120
3. Tilo    95
4. Ana     95
5. Baldo   60
podio: ['Sila', 'Mia', 'Tilo']
promedio: 104.0
```

#### Solución
```python
"""Mision 2 - El ranking del torneo.

Truco: guardar cada resultado como (puntos, nombre). Las tuplas se comparan
elemento por elemento: primero por puntos y, si empatan, por nombre.
Asi sorted() ordena por puntos sin nada extra.
"""

resultados = [(120, "Mia"), (95, "Tilo"), (150, "Sila"), (95, "Ana"), (60, "Baldo")]

ranking = sorted(resultados, reverse=True)
print("RANKING")
for puesto, (puntos, nombre) in enumerate(ranking, start=1):
    print(f"{puesto}. {nombre:<5} {puntos:>4}")

podio = [nombre for puntos, nombre in ranking[:3]]
print("podio:", podio)
promedio = sum([puntos for puntos, nombre in resultados]) / len(resultados)
print(f"promedio: {promedio:.1f}")
```

#### Al superarla
Tilo y Ana quedan en el orden de sus nombres: a igual puntaje, desempata la segunda parte de la tupla.
—Me ganó por el abecedario —protesta Tilo.

#### Imagen
- Una pizarra de madera con muescas en la pared de la posada y jarras de agua sobre las mesas.
- Tilo hace pulseadas con una muchacha de trenzas; Mia anota; Gheco hace de árbitro sobre la mesa.

### Micro-misión R01-N05-P11 · El mapa de la mazmorra

```meta
lugar: La Posada de la Serpiente
personajes: Mia, Gheco, Tilo
recompensa: xp 10, monedas 4
antes: R01-N05-M3
```

#### Escena
En el sótano de la Posada hay una mazmorrita de práctica: un mapa de baldosas con piso, paredes y gemas. Tilo lo dibuja en una servilleta.
—Encontrá dónde estás parada, contá las gemas y, si a tu derecha hay piso, da un paso.

#### Gheco sugiere
El mapa es una lista de listas: `mapa[fila][columna]`. `list("#K..")` convierte un texto en una lista de letras.

Para encontrar la `K`, dos `for` anidados con `enumerate` (así tenés la fila y la columna). Para moverla a la derecha, si la casilla siguiente es piso (`.`): ponés `"."` donde estaba y `"K"` en la nueva.

`"".join(fila)` junta las letras de la lista en un solo texto, poniendo entre cada una lo que va antes del punto (acá, nada).

#### Desafío
Armá el mapa como lista de listas (`list("#K..G.#")`
convierte cada fila). Encontrá la posición de Mia (`K`) con dos `for` y
`enumerate`, contá las gemas (`G`) y, si a su derecha hay piso (`.`), movela.
Mostrá el mapa antes y después.

**Para superarla:**
- Arma el mapa como lista de listas.
- Encuentra a K con dos `for` y `enumerate`.
- Cuenta las gemas y mueve a K solo si a la derecha hay piso.
- Muestra el mapa antes y después.

#### Pasos
1. Borrá el comentario. Armá el mapa, una fila por renglón con `list(...)`: `"#######"`, `"#K..G.#"`, `"#.#G#.#"`, `"#G....#"`, `"#######"`.
2. Escribí `fila_k = -1`, `col_k = -1` y `gemas = 0`.
3. Recorré: `for f, fila in enumerate(mapa):` y adentro `for c, celda in enumerate(fila):`
4. Si `celda == "K"`, guardá `fila_k = f` y `col_k = c`. Si `celda == "G"`, `gemas += 1`.
5. Mostrá `print(f"Mia está en fila {fila_k}, columna {col_k}")` y `print("gemas en el mapa:", gemas)`.
6. Si `mapa[fila_k][col_k + 1] == "."`: poné `"."` donde estaba K, `"K"` a la derecha y `print("Mia avanza a la derecha")`.
7. Mostrá el mapa: `for fila in mapa:` → `print("".join(fila))`.
8. Tocá **Ejecutar** y compará.

#### Código inicial
```python
# Escribí tu programa acá
```

#### Salida esperada
```
Mia está en fila 1, columna 1
gemas en el mapa: 3
Mia avanza a la derecha
#######
#.K.G.#
#.#G#.#
#G....#
#######
```

#### Solución
```python
"""Mision 3 - El mapa de la mazmorra.

Encontrar a Mia (K), contar las gemas (G) y moverla una casilla a la derecha
si ahi hay piso ('.').
"""

mapa = [
    list("#######"),
    list("#K..G.#"),
    list("#.#G#.#"),
    list("#G....#"),
    list("#######"),
]

fila_k = -1
col_k = -1
gemas = 0
for f, fila in enumerate(mapa):
    for c, celda in enumerate(fila):
        if celda == "K":
            fila_k = f
            col_k = c
        elif celda == "G":
            gemas += 1

print(f"Mia está en fila {fila_k}, columna {col_k}")
print("gemas en el mapa:", gemas)

if mapa[fila_k][col_k + 1] == ".":
    mapa[fila_k][col_k] = "."
    mapa[fila_k][col_k + 1] = "K"
    print("Mia avanza a la derecha")

for fila in mapa:
    print("".join(fila))
```

#### Al superarla
Das el paso y la baldosa se hunde un poquito con un clic. Detrás de la pared se oye a Tilo aplaudir.

#### Imagen
- Un sótano de piedra con un piso de baldosas en grilla, algunas con gemas verdes encima.
- Mia da un paso sobre una baldosa; Tilo aplaude desde la escalera; Gheco cuenta las gemas.

### Encargo R01-N05-E1 · Las notas de la escuela

```meta
entrega: codigo
monedas: 1
xp: 15
```

#### Consigna

La escuela del pueblo tiene las notas `[7, 4, 9, 6, 10, 3, 8, 6, 5]`. Calculá el
promedio, la nota más alta y la más baja, cuántos aprobaron (nota 6 o más), las
notas desaprobadas de mayor a menor y las tres mejores notas.

#### Criterio de aprobación

- Calcula promedio, máxima y mínima con `sum`, `len`, `max` y `min`.
- Cuenta los aprobados (6 o más).
- Muestra las desaprobadas de mayor a menor y las tres mejores notas.

#### Salida esperada

```
notas: [7, 4, 9, 6, 10, 3, 8, 6, 5]
promedio: 6.44
más alta: 10 | más baja: 3
aprobados: 6 de 9
desaprobadas (de mayor a menor): [5, 4, 3]
las 3 mejores: [10, 9, 8]
```

#### Solución de referencia

```python
"""Encargo del Gremio - Las notas de la escuela del pueblo."""

notas = [7, 4, 9, 6, 10, 3, 8, 6, 5]

promedio = sum(notas) / len(notas)
aprobadas = [n for n in notas if n >= 6]
desaprobadas = [n for n in notas if n < 6]

print("notas:", notas)
print(f"promedio: {promedio:.2f}")
print("más alta:", max(notas), "| más baja:", min(notas))
print(f"aprobados: {len(aprobadas)} de {len(notas)}")
print("desaprobadas (de mayor a menor):", sorted(desaprobadas, reverse=True))
print("las 3 mejores:", sorted(notas, reverse=True)[:3])
```

### Prueba del sello

#### ¿Qué diferencia hay entre `append` y `extend`? ¿Y entre `remove` y `pop`?

`append` agrega **un** elemento (aunque sea una lista); `extend` agrega **cada** elemento de otra colección. `remove` saca por **valor**; `pop` saca por **posición** (la última si no se dice) y la devuelve.

#### ¿Qué devuelve `lista.sort()`? ¿Y `sorted(lista)`?

`lista.sort()` ordena la misma lista y devuelve `None`; `sorted(lista)` devuelve una lista **nueva** ordenada y no toca la original.

#### Si `m = [[1, 2], [3, 4]]`, ¿cuánto vale `m[1][0]`?

`3`: la fila 1 es `[3, 4]` y su elemento 0 es 3.

#### ¿Cómo creás una tupla de un solo elemento?

Con una coma: `(5,)`. Sin la coma, `(5)` es solo el número 5.

#### ¿Qué valen `a` y `resto` después de `a, *resto = "SLIME"`?

`a` vale `"S"` y `resto` vale `["L", "I", "M", "E"]`.

#### ¿Cuándo conviene una tupla en lugar de una lista?

Cuando los datos van juntos y **no deberían cambiar** (una coordenada, una fecha), o cuando hace falta usarlos como clave de un diccionario.

### Soluciones (docente)

Material original: `17-Python/06-Listas-Tuplas` (soluciones completas en `soluciones/`).

## R01-N06 · Diccionarios y conjuntos

```meta
tipo: tema
padre: R01-N05
precio: 10
criatura: orco
temas: col.mapas, col.conjuntos
```

### Crónica

En el camino vive un ermitaño que conoce todas las criaturas del Valle. **El Ermitaño** los recibe con un monóculo de luz cian y les muestra **el Bestiario**: cada criatura tiene su página, con su vida, su ataque y sus debilidades.

—No lo lean de principio a fin —les advierte—. **Busquen por el nombre**.

Esa noche, Mia anota qué sabe hacer cada integrante de la compañía, sin repetir nada, para ver qué comparten y qué les falta.

### Objetivos

Usar diccionarios para buscar por clave, modificarlos, recorrerlos, anidarlos y
contar con ellos; usar conjuntos para eliminar repetidos y comparar grupos; y
elegir la estructura correcta para cada problema.

### Antes de empezar

- Listas, tuplas, desempaquetado y comprehensions (06).
- `for`, `if` (05).

### Explicación

#### Diccionarios: `{clave: valor}`
Un diccionario guarda **pares clave → valor**. En lugar de buscar por posición
(como en una lista), **se busca por clave**:
```python
mia = {"nombre": "Mia", "vida": 100, "nivel": 3}
mia["vida"]        # 100
```
- Las claves **no se repiten**. Si asignás una clave que ya existe, se reemplaza
  su valor.
- Las claves tienen que ser **inmutables**: textos, números, tuplas. Una lista no
  puede ser clave (`TypeError: unhashable type: 'list'`).
- Los valores pueden ser **cualquier cosa**, incluso listas u otros diccionarios.
- Mantienen el **orden en que se insertaron** las claves.

#### Leer sin romperse
| Forma | Si la clave no existe |
|---|---|
| `d[clave]` | error `KeyError` |
| `d.get(clave)` | devuelve `None` |
| `d.get(clave, defecto)` | devuelve `defecto` |
| `clave in d` | `False` (pregunta **por claves**, no por valores) |

#### Modificar
| Operación | Hace |
|---|---|
| `d[clave] = valor` | agrega o reemplaza |
| `d.update({...})` | agrega o reemplaza varias a la vez |
| `d.pop(clave)` | saca la clave y **devuelve** su valor |
| `del d[clave]` | borra la clave |
| `d.setdefault(clave, defecto)` | si no existe, la crea con `defecto`; devuelve el valor |

#### Recorrer
- `for clave in d:` recorre las **claves**.
- `d.keys()`, `d.values()` y `d.items()` dan claves, valores y pares.
- `for clave, valor in d.items():` es la forma más común.
- **No agregues ni borres claves mientras recorrés el mismo diccionario**
  (`RuntimeError`). Recorré una copia (`list(d)`) o armá uno nuevo.

#### Dict comprehension
`{clave: valor for ... in ... if ...}`:
```python
baratos = {item: p for item, p in precios.items() if p < 50}
```

#### Estructuras anidadas
Un diccionario de diccionarios (o de listas) modela datos reales:
`bestiario["orco"]["vida"]`, `bestiario["orco"]["debil_a"][0]`. Se lee de
izquierda a derecha: primero la criatura, después el dato.

#### Contar
El patrón más común: `conteo[x] = conteo.get(x, 0) + 1`. El módulo
`collections` de la biblioteca de Python trae dos ayudas:
- **`Counter(lista)`** cuenta todo de una vez; `.most_common(n)` da los n más
  frecuentes.
- **`defaultdict(list)`** crea automáticamente el valor inicial (una lista vacía)
  la primera vez que usás una clave: sirve para **agrupar**.

(`from collections import Counter` trae esas herramientas; los imports se ven
en 11.)

#### Conjuntos: `{a, b, c}`
Un **set** guarda valores **sin repetir** y **sin orden** (no tiene índices).
- `set()` crea uno vacío. **Ojo**: `{}` es un diccionario vacío, no un set.
- `add(x)`, `remove(x)` (error si no está), `discard(x)` (sin error).
- `set(lista)` elimina los repetidos de una lista.
- Para mostrarlo siempre en el mismo orden, `sorted(conjunto)`.

| Operación | Símbolo | Da |
|---|---|---|
| intersección | `a & b` | lo que está en los dos |
| unión | `a \| b` | lo que está en alguno |
| diferencia | `a - b` | lo de `a` que no está en `b` |
| diferencia simétrica | `a ^ b` | lo que está en uno solo |
| subconjunto | `a <= b` | ¿todo `a` está en `b`? |

Y la *set comprehension*: `{nombre[0] for nombre in nombres}`.

#### ¿Qué estructura elijo?
| Necesito… | Uso | Buscar si algo está |
|---|---|---|
| una secuencia ordenada que cambia | `list` | lento con muchos datos (revisa uno por uno) |
| un registro fijo de pocos valores | `tuple` | lento (igual que la lista) |
| buscar datos por un nombre o id | `dict` | **rápido** (no importa el tamaño) |
| saber si algo está, sin repetidos | `set` | **rápido** |

Buscar con `in` en una lista de un millón de elementos puede revisarlos todos;
en un `set` o un `dict` es prácticamente instantáneo, gracias a una técnica
llamada *hashing*. Por eso las claves tienen que ser inmutables. Cuánto tarda
cada operación se mide en 31 (Rendimiento).

### Código de ejemplo

```python
"""07 - Diccionarios y conjuntos.

dict -> guarda pares CLAVE: VALOR. Se busca por clave, no por posicion.
set  -> guarda valores SIN repetir y sin orden. Ideal para "¿esta o no esta?".
"""

# "from modulo import nombre" trae herramientas de la biblioteca de Python (se ve en 11)
from collections import Counter, defaultdict

# =========================================================
# Crear un diccionario y leer valores
# =========================================================
mia = {"nombre": "Mia", "clase": "maga", "vida": 100, "nivel": 3}
print(mia)
print("nombre:", mia["nombre"])
print("cantidad de claves:", len(mia))

# get: leer SIN error si la clave no existe (devuelve None o un valor por defecto)
print("armadura:", mia.get("armadura"))
print("armadura:", mia.get("armadura", 0))
print("¿tiene 'vida'?", "vida" in mia)      # 'in' pregunta por CLAVES

# =========================================================
# Modificar
# =========================================================
mia["vida"] -= 25                  # cambiar el valor de una clave existente
mia["mana"] = 40                   # clave nueva -> se agrega
mia.update({"nivel": 4, "oro": 15})   # varias a la vez
print("después de la pelea:", mia)

oro = mia.pop("oro")               # sacar una clave y devolver su valor
del mia["mana"]                    # borrar una clave
print(f"sacó {oro} de oro ->", mia)

# setdefault: devuelve el valor; si la clave no existe, antes la crea con el defecto
mia.setdefault("hechizos", 0)
mia.setdefault("vida", 999)        # ya existe: no la cambia
print("setdefault:", mia)

# =========================================================
# Recorrer
# =========================================================
for clave in mia:                  # recorre las CLAVES
    print("clave:", clave)
print("claves:", list(mia.keys()))
print("valores:", list(mia.values()))
for clave, valor in mia.items():   # pares (clave, valor)
    print(f"  {clave:>9}: {valor}")

# =========================================================
# Dict comprehension y diccionarios anidados
# =========================================================
precios = {"poción": 8, "antorcha": 3, "espada": 120, "escudo": 90}
baratos = {item: p for item, p in precios.items() if p < 50}
con_descuento = {item: round(p * 0.9) for item, p in precios.items()}
print("baratos:", baratos)
print("con 10% off:", con_descuento)

bestiario = {
    "slime": {"vida": 10, "ataque": 2, "debil_a": ["fuego"]},
    "orco": {"vida": 45, "ataque": 8, "debil_a": ["hielo", "rayo"]},
}
print("vida del orco:", bestiario["orco"]["vida"])
print("el orco es débil a:", ", ".join(bestiario["orco"]["debil_a"]))
bestiario["ogro"] = {"vida": 90, "ataque": 12, "debil_a": []}
for criatura, datos in bestiario.items():
    print(f"  {criatura:<6} vida {datos['vida']:>3}  ataque {datos['ataque']:>2}")

# Las claves tienen que ser INMUTABLES: textos, numeros, tuplas. Listas no.
tesoros = {(2, 3): "cofre", (5, 1): "gema"}     # posicion (fila, col) -> objeto
print("en (2, 3) hay:", tesoros[(2, 3)])

# =========================================================
# Contar: el patron mas comun con diccionarios
# =========================================================
botin = ["gema", "poción", "gema", "oro", "gema", "poción"]
conteo = {}
for item in botin:
    conteo[item] = conteo.get(item, 0) + 1
print("conteo a mano:", conteo)

# collections.Counter hace lo mismo (y mas)
contador = Counter(botin)
print("Counter:", contador)
print("lo más común:", contador.most_common(1))

# collections.defaultdict: crea el valor por defecto solo, al acceder
por_puesto = defaultdict(list)          # si la clave no existe, arranca con una lista vacia
for nombre, puesto in [("Mia", "vanguardia"), ("Sila", "retaguardia"), ("Tilo", "vanguardia")]:
    por_puesto[puesto].append(nombre)
print("formación:", dict(por_puesto))

# =========================================================
# Conjuntos (set): sin repetidos, sin orden
# =========================================================
vistos = {"slime", "orco", "slime", "goblin"}   # el repetido desaparece
print("criaturas vistas:", sorted(vistos))       # sorted para mostrarlo ordenado
vacio = set()                                    # OJO: {} es un DICT vacio
print("set vacío:", vacio, "| {} es:", type({}))
vistos.add("ogro")
vistos.discard("dragón")         # discard: no da error si no esta (remove si)
print("¿vio un orco?", "orco" in vistos)
print("cantidad:", len(vistos))

# Sacar repetidos de una lista
tiradas = [3, 6, 3, 1, 6, 6, 2]
print("valores distintos:", sorted(set(tiradas)))

# Operaciones de conjuntos
mia_sabe = {"espada", "escudo", "fuego"}
sila_sabe = {"fuego", "hielo", "curación"}
print("las dos saben:", sorted(mia_sabe & sila_sabe))    # interseccion
print("entre las dos:", sorted(mia_sabe | sila_sabe))    # union
print("solo Mia:", sorted(mia_sabe - sila_sabe))        # diferencia
print("una sola:", sorted(mia_sabe ^ sila_sabe))         # diferencia simetrica
print("¿{'fuego'} está incluido en lo de Mia?", {"fuego"} <= mia_sabe)

# Set comprehension
iniciales = {nombre[0] for nombre in ["Mia", "Kael", "Sila", "Tilo"]}
print("iniciales:", sorted(iniciales))
```

### Salida esperada

```
{'nombre': 'Mia', 'clase': 'maga', 'vida': 100, 'nivel': 3}
nombre: Mia
cantidad de claves: 4
armadura: None
armadura: 0
¿tiene 'vida'? True
después de la pelea: {'nombre': 'Mia', 'clase': 'maga', 'vida': 75, 'nivel': 4, 'mana': 40, 'oro': 15}
sacó 15 de oro -> {'nombre': 'Mia', 'clase': 'maga', 'vida': 75, 'nivel': 4}
setdefault: {'nombre': 'Mia', 'clase': 'maga', 'vida': 75, 'nivel': 4, 'hechizos': 0}
clave: nombre
clave: clase
clave: vida
clave: nivel
clave: hechizos
claves: ['nombre', 'clase', 'vida', 'nivel', 'hechizos']
valores: ['Mia', 'maga', 75, 4, 0]
     nombre: Mia
      clase: maga
       vida: 75
      nivel: 4
   hechizos: 0
baratos: {'poción': 8, 'antorcha': 3}
con 10% off: {'poción': 7, 'antorcha': 3, 'espada': 108, 'escudo': 81}
vida del orco: 45
el orco es débil a: hielo, rayo
  slime  vida  10  ataque  2
  orco   vida  45  ataque  8
  ogro   vida  90  ataque 12
en (2, 3) hay: cofre
conteo a mano: {'gema': 3, 'poción': 2, 'oro': 1}
Counter: Counter({'gema': 3, 'poción': 2, 'oro': 1})
lo más común: [('gema', 3)]
formación: {'vanguardia': ['Mia', 'Tilo'], 'retaguardia': ['Sila']}
criaturas vistas: ['goblin', 'orco', 'slime']
set vacío: set() | {} es: <class 'dict'>
¿vio un orco? True
cantidad: 4
valores distintos: [1, 2, 3, 6]
las dos saben: ['fuego']
entre las dos: ['curación', 'escudo', 'espada', 'fuego', 'hielo']
solo Mia: ['escudo', 'espada']
una sola: ['curación', 'escudo', 'espada', 'hielo']
¿{'fuego'} está incluido en lo de Mia? True
iniciales: ['K', 'M', 'S', 'T']
```

### ¿Para qué sirve?

Un diccionario es la forma de buscar **por clave**: el DNI de una persona, el código de un producto, el usuario de una cuenta. Contar palabras de un texto, votos de una elección o ventas por vendedor se hace con diccionarios (`Counter`). Los conjuntos sacan repetidos al instante y comparan grupos: qué alumnos cursan las dos materias, qué permisos le faltan a un usuario.

### Errores habituales

**Orco: clave que no existe** (`KeyError: 'b'`). Usá `get` o preguntá con `in`.

**Goblin: lista como clave** (`TypeError: unhashable type: 'list'`). Usá una
tupla.

**Goblin: acceder a un set por índice**
(`TypeError: 'set' object is not subscriptable`). Los sets no tienen posiciones.

**Troll: modificar el diccionario mientras lo recorrés**
(`RuntimeError: dictionary changed size during iteration`).

**Ogros (corre, pero hace otra cosa):**
- `vacio = {}` y después `vacio.add(x)`: es un diccionario, no un set.
- `"Mia" in personaje` busca entre las **claves**, no entre los valores. Para
  valores: `"Mia" in personaje.values()`.
- Esperar que un `set` mantenga el orden de inserción: no lo hace.

### Micro-misión R01-N06-P1 · La página del slime

```meta
lugar: La Ermita del Bestiario
personajes: Mia, Gheco, Tilo, el Ermitaño
carta: Diccionarios | {clave: valor} · d["clave"] lee · las claves no se repiten
recompensa: xp 10, oro 10
```

#### Escena
El Ermitaño los mira con un solo ojo; el otro es un monóculo de luz cian.
—¿Quieren el Bestiario? Primero lean una página. Cada criatura tiene sus datos con nombre: vida, ataque, debilidad.

#### Gheco sugiere
Un **diccionario** guarda pares **clave: valor**, entre llaves. En vez de buscar por posición (como en las listas), se busca por la **clave**, como en un diccionario de verdad:

```python
perro = {"nombre": "Toby", "edad": 4}
print(perro["edad"])   # 4
```

#### Desafío
Mostrá la vida y la debilidad del slime.

#### Pasos
1. Hay dos `___`.
2. El primero: `"vida"`, con comillas (es el nombre de la clave).
3. El segundo: `"debilidad"`.
4. Tocá **Ejecutar**. Tienen que salir `10` y `fuego`.

#### Código inicial
```python
slime = {"vida": 10, "ataque": 2, "debilidad": "fuego"}
print(slime[___])
print(slime[___])
```

#### Salida esperada
```
10
fuego
```

#### Solución
```python
slime = {"vida": 10, "ataque": 2, "debilidad": "fuego"}
print(slime["vida"])
print(slime["debilidad"])
```

#### Al superarla
—Lee —gruñe el Ermitaño—. Bien. Una página no es un libro.

#### Imagen
- Interior de una ermita de madera llena de libros y frascos; un bicho de luz revolotea.
- El Ermitaño (capa de musgo con capucha, barba gris, monóculo cian, bastón con orbe) sostiene un libro abierto en la página del slime.
- Mia, Tilo y Gheco leen por encima de su hombro.

### Micro-misión R01-N06-P2 · La página que falta

```meta
lugar: La Ermita del Bestiario
personajes: Mia, Gheco, Tilo, el Ermitaño
criatura: orco
carta: get | d.get(clave) da None si no está · d.get(clave, "por defecto") · d[clave] da KeyError
recompensa: xp 10, oro 10
```

#### Escena
Tilo busca la página del **troll**, que es la que más miedo le da. El libro tiembla y no la encuentra: un orco chiquito asoma entre las hojas.

#### Gheco sugiere
Si pedís una clave que no está con `d[clave]`, Python da un error `KeyError`.

Para preguntar sin riesgo, `d.get(clave, "algo")`: devuelve el valor si la clave está y, si no, lo que le pases como segundo dato.

#### Desafío
Buscá al troll sin que aparezca el orco.

#### Pasos
1. Buscá `print(vida["troll"])`: da error porque el troll no está.
2. Cambiá `vida["troll"]` por `vida.get("troll", "No está anotado")`.
3. `get` devuelve el segundo valor cuando la clave no existe.
4. Tocá **Ejecutar**. Tiene que salir `No está anotado`.

#### Código inicial
```python
vida = {"slime": 10, "goblin": 15, "orco": 30}
print(vida["troll"])
```

#### Salida esperada
```
No está anotado
```

#### Solución
```python
vida = {"slime": 10, "goblin": 15, "orco": 30}
print(vida.get("troll", "No está anotado"))
```

#### Al superarla
—No está anotado porque nadie volvió para contarlo —dice el Ermitaño. Tilo traga saliva.

#### Imagen
- Un orco diminuto asoma entre las páginas del Bestiario con la boca abierta, gritando KeyError.
- Tilo da un salto hacia atrás; Mia escribe `get` en el pergamino y el orco se esconde.

### Micro-misión R01-N06-P3 · Anotar lo que viste

```meta
lugar: La Ermita del Bestiario
personajes: Mia, Gheco, Tilo, el Ermitaño
carta: Modificar un diccionario | d[clave] = valor agrega o cambia · del d[clave] borra
recompensa: xp 10, oro 10
```

#### Escena
Le contás al Ermitaño el goblin del mercado. Era más fuerte de lo que dice el libro: tenía 20 de vida, no 15. Y el murciélago de la cueva, que nadie anotó, tenía 8.

#### Gheco sugiere
`d[clave] = valor` sirve para dos cosas:

- si la clave ya existe, **cambia** su valor;
- si no existe, la **agrega**.

#### Desafío
Corregí al goblin y agregá al murciélago.

#### Pasos
1. Hay dos `___`, cada uno en su renglón.
2. El primero corrige al goblin: `vida["goblin"] = 20`
3. El segundo agrega al murciélago: `vida["murciélago"] = 8`
4. Tocá **Ejecutar** y compará.

#### Código inicial
```python
vida = {"slime": 10, "goblin": 15}
___
___
print(vida)
```

#### Salida esperada
```
{'slime': 10, 'goblin': 20, 'murciélago': 8}
```

#### Solución
```python
vida = {"slime": 10, "goblin": 15}
vida["goblin"] = 20
vida["murciélago"] = 8
print(vida)
```

#### Al superarla
El Ermitaño moja la pluma y lo anota él mismo, con letra temblorosa. —Nadie me había traído datos nuevos en años.

#### Imagen
- El Ermitaño escribe en el Bestiario a la luz de su bastón; una página nueva muestra un murciélago.
- Gheco imita a un murciélago colgado de una viga.

### Micro-misión R01-N06-P4 · Leer el Bestiario entero

```meta
lugar: La Ermita del Bestiario
personajes: Mia, Gheco, Tilo, el Ermitaño
carta: Recorrer un diccionario | for clave, valor in d.items(): · d.keys() · d.values()
recompensa: xp 10, oro 10
```

#### Escena
—Si lo van a llevar, sepan qué hay adentro —dice el Ermitaño—. Léanmelo en voz alta.

#### Gheco sugiere
Para recorrer un diccionario entero, `d.items()` da los pares **clave y valor** juntos:

```python
for nombre, edad in edades.items():
    print(nombre, edad)
```

#### Desafío
Mostrá cada criatura con su vida.

#### Pasos
1. Buscá `for ___ in ___:`.
2. El primer `___`: `nombre, v`.
3. El segundo: `vida.items()` (da cada clave con su valor).
4. Tocá **Ejecutar**. Tienen que salir las tres criaturas.

#### Código inicial
```python
vida = {"slime": 10, "goblin": 20, "murciélago": 8}
for ___ in ___:
    print(f"{nombre}: {v} de vida")
```

#### Salida esperada
```
slime: 10 de vida
goblin: 20 de vida
murciélago: 8 de vida
```

#### Solución
```python
vida = {"slime": 10, "goblin": 20, "murciélago": 8}
for nombre, v in vida.items():
    print(f"{nombre}: {v} de vida")
```

#### Al superarla
El bicho de luz se posa en el hombro de Gheco. Se miran. Se caen bien.

#### Imagen
- Mia lee en voz alta el Bestiario; nombres de criaturas flotan en el aire como fantasmas de luz.
- El bicho de luz y Gheco, frente a frente, curiosos.

### Micro-misión R01-N06-P5 · Contar las huellas

```meta
lugar: La Ermita del Bestiario
personajes: Mia, Gheco, Tilo, el Ermitaño
carta: Contar con un diccionario | cuenta[x] = cuenta.get(x, 0) + 1
recompensa: xp 15, oro 15
```

#### Escena
Afuera de la ermita hay huellas en el barro. Tilo, que sabe leer huellas aunque no runas, las va nombrando. El Ermitaño quiere saber **cuántas de cada una**.

#### Gheco sugiere
El patrón para contar cuántas veces aparece cada cosa:

1. un diccionario vacío, `cuenta = {}`;
2. por cada cosa, `cuenta[x] = cuenta.get(x, 0) + 1`.

La primera vez que aparece `x`, `get` da 0 (no estaba) y queda en 1. Las siguientes, suma uno a lo que había.

#### Desafío
Completá la línea que cuenta.

#### Pasos
1. Adentro del `for` hay un `___`.
2. Cambialo por `cuenta[h] = cuenta.get(h, 0) + 1`
3. Toma lo que había (o 0 si es la primera vez) y le suma 1.
4. Tocá **Ejecutar** y compará.

#### Código inicial
```python
huellas = ["slime", "goblin", "slime", "slime", "goblin", "troll"]
cuenta = {}
for h in huellas:
    ___
print(cuenta)
```

#### Salida esperada
```
{'slime': 3, 'goblin': 2, 'troll': 1}
```

#### Solución
```python
huellas = ["slime", "goblin", "slime", "slime", "goblin", "troll"]
cuenta = {}
for h in huellas:
    cuenta[h] = cuenta.get(h, 0) + 1
print(cuenta)
```

#### Al superarla
Hay **una** huella de troll. Fresca. Tilo deja de sonreír.

#### Imagen
- Barro con huellas de distintos tamaños; una enorme, de troll, en primer plano.
- Tilo agachado señalando las huellas; contadores de luz flotan sobre cada tipo.

### Micro-misión R01-N06-P6 · El contador del Ermitaño

```meta
lugar: La Ermita del Bestiario
personajes: Mia, Gheco, Tilo, el Ermitaño
carta: Counter | from collections import Counter · Counter(lista) · .most_common(1)
recompensa: xp 10, oro 10
```

#### Escena
El Ermitaño se ríe por primera vez. —Eso que hicieron a mano ya existe hecho. Miren.

#### Gheco sugiere
Contar es tan común que Python trae una herramienta: `Counter`, de la biblioteca `collections` (se trae con `from collections import Counter`).

`Counter(lista)` cuenta todo de una vez, y `.most_common(1)` da el más repetido con su cantidad.

#### Desafío
Usá `Counter` para saber cuál huella aparece más.

#### Pasos
1. Buscá `cuenta = ___`.
2. Cambiá `___` por `Counter(huellas)`.
3. Tocá **Ejecutar**. Tiene que salir `[('slime', 3)]`.

#### Código inicial
```python
from collections import Counter
huellas = ["slime", "goblin", "slime", "slime", "goblin", "troll"]
cuenta = ___
print(cuenta.most_common(1))
```

#### Salida esperada
```
[('slime', 3)]
```

#### Solución
```python
from collections import Counter
huellas = ["slime", "goblin", "slime", "slime", "goblin", "troll"]
cuenta = Counter(huellas)
print(cuenta.most_common(1))
```

#### Al superarla
—Los slimes siempre ganan en cantidad —dice el Ermitaño—. Por eso hay que aprender a vencerlos rápido.

#### Imagen
- El Ermitaño con el bastón en alto; del orbe sale un contador holográfico.
- Mia, admirada; Tilo, todavía mirando la huella del troll.

### Micro-misión R01-N06-P7 · Sin repetir

```meta
lugar: La Ermita del Bestiario
personajes: Mia, Gheco, Tilo, el Ermitaño
carta: Conjuntos | set(lista) sin repetidos ni orden · {a, b} · x in conjunto es muy rápido
recompensa: xp 10, oro 10
```

#### Escena
—Para el índice del libro, cada criatura una sola vez —pide el Ermitaño.

#### Gheco sugiere
Un **conjunto** (`set`) guarda cada valor **una sola vez**, sin orden. `set(lista)` arma un conjunto con los elementos de la lista, sin repetidos.

Como no tiene orden, para mostrarlo prolijo usá `sorted(conjunto)`, que devuelve una lista ordenada.

#### Desafío
Armá el índice sin repetidos y en orden alfabético.

#### Pasos
1. Buscá `indice = ___`.
2. Cambiá `___` por `set(huellas)`: un `set` no guarda repetidos.
3. Tocá **Ejecutar**. Tienen que salir tres nombres.

#### Código inicial
```python
huellas = ["slime", "goblin", "slime", "slime", "goblin", "troll"]
indice = ___
print(sorted(indice))
```

#### Salida esperada
```
['goblin', 'slime', 'troll']
```

#### Solución
```python
huellas = ["slime", "goblin", "slime", "slime", "goblin", "troll"]
indice = set(huellas)
print(sorted(indice))
```

#### Al superarla
El índice del Bestiario se escribe solo en la primera página.

#### Imagen
- La primera página del Bestiario con un índice que se escribe solo, en tinta verde.
- El bicho de luz ilumina cada palabra a medida que aparece.

### Micro-misión R01-N06-P8 · Las debilidades en común

```meta
lugar: La Ermita del Bestiario
personajes: Mia, Gheco, Tilo, el Ermitaño
carta: Operaciones de conjuntos | a & b los dos · a | b alguno · a - b solo el primero
recompensa: xp 15, oro 20
item: El Bestiario
se abre: la ficha de criaturas del Bestiario en el inventario
```

#### Escena
—Última lección —dice el Ermitaño—. El troll es débil al fuego y a la luz. El goblin, a la luz y al agua. ¿Qué les sirve contra los dos?

#### Gheco sugiere
Los conjuntos se combinan como en matemática:

- `a & b`: lo que está **en los dos** (intersección);
- `a | b`: lo que está **en alguno** (unión);
- `a - b`: lo que está en `a` pero **no** en `b` (diferencia).

#### Desafío
Mostrá lo que sirve contra los dos y lo que sirve solo contra el troll.

#### Pasos
1. Hay dos `___`.
2. El primero (lo que sirve contra los dos): `&`.
3. El segundo (solo contra el troll): `-`.
4. Tocá **Ejecutar**. Tienen que salir `{'luz'}` y `{'fuego'}`.

#### Código inicial
```python
troll = {"fuego", "luz"}
goblin = {"luz", "agua"}
print(troll ___ goblin)
print(troll ___ goblin)
```

#### Salida esperada
```
{'luz'}
{'fuego'}
```

#### Solución
```python
troll = {"fuego", "luz"}
goblin = {"luz", "agua"}
print(troll & goblin)
print(troll - goblin)
```

#### Al superarla
El Ermitaño cierra el libro y te lo pone en las manos: **el Bestiario** es tuyo.
—La luz sirve contra los dos. Y la van a necesitar: el camino a las Terrazas pasa por **debajo del puente viejo**. Ahí vive el troll de la huella.

#### Imagen
- El Ermitaño entrega el Bestiario a Mia; el libro brilla al cambiar de manos.
- Dos círculos de luz se cruzan en el aire: en la intersección, la palabra «luz».
- Por la ventana, a lo lejos, se ve un puente viejo de piedra sobre el río.

### Micro-misión R01-N06-P9 · El bestiario

```meta
lugar: La Ermita del Bestiario
personajes: Mia, Gheco, el Ermitaño
recompensa: xp 10, monedas 4
antes: R01-N06-M1
```

#### Escena
El Ermitaño te pide que pases sus apuntes al Bestiario nuevo: cada criatura con su vida, su ataque y lo que la debilita.
—Agregá al ogro, que me olvidé. Y si alguien pregunta por el dragón, que el libro no se rompa: todavía no lo vi.

#### Gheco sugiere
Un diccionario puede tener diccionarios adentro: cada criatura con su ficha. `bestiario["slime"]["vida"]` primero busca la criatura y después el dato.

Para filtrar, una *comprehension* sobre `bestiario.items()`, preguntando por un dato de cada ficha. Y `get("dragón")` devuelve `None` si no está, en vez de dar error.

#### Desafío
Armá un diccionario de criaturas (slime, goblin, orco), cada
una con `vida`, `ataque` y una lista `debil_a`. Agregá el ogro, listá con una
comprehension las criaturas débiles al fuego, encontrá la de más vida
recorriendo el diccionario y buscá `"dragón"` sin que el programa falle.

**Para superarla:**
- Cada criatura es un diccionario con `vida`, `ataque` y `debil_a`.
- Lista las débiles al fuego con una comprehension.
- Encuentra la de más vida recorriendo el diccionario.
- Busca "dragón" con `get` o `in`, sin que el programa falle.

#### Pasos
1. Borrá el comentario. Armá `bestiario = { ... }` con tres claves. Cada una es otro diccionario:
2. `"slime": {"vida": 10, "ataque": 2, "debil_a": ["fuego"]}`, `"goblin": {"vida": 20, "ataque": 5, "debil_a": ["luz"]}`, `"orco": {"vida": 45, "ataque": 8, "debil_a": ["hielo", "rayo"]}`.
3. Agregá el ogro: `bestiario["ogro"] = {"vida": 90, "ataque": 12, "debil_a": ["fuego", "veneno"]}`
4. Los débiles al fuego: `debiles_fuego = [nombre for nombre, datos in bestiario.items() if "fuego" in datos["debil_a"]]` y `print("débiles al fuego:", debiles_fuego)`.
5. El de más vida: `mas_fuerte = ""`, `vida_max = -1` y un `for nombre, datos in bestiario.items():` que guarda el mayor. Mostrá `print(f"la más resistente: {mas_fuerte} ({vida_max} de vida)")`.
6. El dragón: `datos = bestiario.get("dragón")`; si `datos is None`, `print("'dragón' no está en el bestiario todavía")`.
7. Tocá **Ejecutar** y compará.

#### Código inicial
```python
# Escribí tu programa acá
```

#### Salida esperada
```
débiles al fuego: ['slime', 'ogro']
la más resistente: ogro (90 de vida)
'dragón' no está en el bestiario todavía
```

#### Solución
```python
"""Mision 1 - El bestiario del Valle."""

bestiario = {
    "slime": {"vida": 10, "ataque": 2, "debil_a": ["fuego"]},
    "goblin": {"vida": 20, "ataque": 5, "debil_a": ["luz"]},
    "orco": {"vida": 45, "ataque": 8, "debil_a": ["hielo", "rayo"]},
}

# agregar una criatura nueva
bestiario["ogro"] = {"vida": 90, "ataque": 12, "debil_a": ["fuego", "veneno"]}

# ¿quienes son debiles al fuego?
debiles_fuego = [nombre for nombre, datos in bestiario.items() if "fuego" in datos["debil_a"]]
print("débiles al fuego:", debiles_fuego)

# la criatura con mas vida (recorriendo y recordando la mejor)
mas_fuerte = ""
vida_max = -1
for nombre, datos in bestiario.items():
    if datos["vida"] > vida_max:
        vida_max = datos["vida"]
        mas_fuerte = nombre
print(f"la más resistente: {mas_fuerte} ({vida_max} de vida)")

# buscar sin error aunque no exista
buscada = "dragón"
datos = bestiario.get(buscada)
if datos is None:
    print(f"'{buscada}' no está en el bestiario todavía")
```

#### Al superarla
El Ermitaño hojea el Bestiario nuevo y se detiene en la página en blanco del dragón.
—Algún día la vas a llenar vos.

#### Imagen
- Una ermita de piedra con estantes llenos de frascos y dibujos de criaturas, a la luz de una vela.
- El Ermitaño, viejo y barbudo, le muestra a Mia una página en blanco; Gheco se asoma por el lomo del libro.

### Micro-misión R01-N06-P10 · El reparto del botín

```meta
lugar: La Ermita del Bestiario
personajes: Mia, Gheco, Tilo, el Ermitaño
recompensa: xp 10, monedas 4
antes: R01-N06-M2
```

#### Escena
Tilo vacía en la mesa todo lo que soltaron las criaturas del camino: colmillos, escamas, pieles, una cosa pegajosa.
—¿Cuánto vale todo esto? —pregunta.
El Ermitaño saca una lista de precios.
—Lo que no está en la lista no vale nada. Y la cosa pegajosa, menos.

#### Gheco sugiere
`Counter(lista)` cuenta cuántos hay de cada cosa, y `most_common(2)` da los dos más repetidos.

Para el valor de cada uno: el precio por la cantidad. Si un objeto no tiene precio, `precios.get(objeto, 0)` da 0 y no rompe nada.

`dict(botin)` muestra el contador como un diccionario común, y `botin.values()` da solo los valores (las cantidades): `sum(...)` los suma.

#### Desafío
De la lista de objetos que soltaron los enemigos,
contá cuántos hay de cada uno con `Counter`, mostrá los dos más comunes y
calculá el valor total con un diccionario de precios (lo que no tiene precio
vale 0).

**Para superarla:**
- Cuenta los objetos con `Counter` y muestra los dos más comunes.
- Calcula el valor total con el diccionario de precios, usando 0 para lo que no tiene precio (`get(obj, 0)`).

#### Pasos
1. Debajo del `import`, borrá el comentario. La lista: `caidas = ["oro", "gema", "oro", "poción", "oro", "gema", "hueso", "oro", "poción"]`
2. Contá: `botin = Counter(caidas)`. Mostrá `print("botín:", dict(botin))`, `print("total de objetos:", sum(botin.values()))` y `print("los 2 más comunes:", botin.most_common(2))`.
3. Los precios: `precios = {"oro": 1, "gema": 25, "poción": 8}` y `total = 0`.
4. `for objeto, cantidad in botin.items():` → `precio = precios.get(objeto, 0)` y `total += precio * cantidad`.
5. En el mismo `for`: `print(f"  {objeto:<7} x{cantidad}  = {precio * cantidad}")`
6. Al final: `print("valor total:", total)`.
7. Tocá **Ejecutar**. Tiene que salir `valor total: 70`.

#### Código inicial
```python
from collections import Counter

# Escribí tu programa acá
```

#### Salida esperada
```
botín: {'oro': 4, 'gema': 2, 'poción': 2, 'hueso': 1}
total de objetos: 9
los 2 más comunes: [('oro', 4), ('gema', 2)]
  oro     x4  = 4
  gema    x2  = 50
  poción  x2  = 16
  hueso   x1  = 0
valor total: 70
```

#### Solución
```python
"""Mision 2 - El reparto del botin."""

from collections import Counter

caidas = ["oro", "gema", "oro", "poción", "oro", "gema", "hueso", "oro", "poción"]

botin = Counter(caidas)
print("botín:", dict(botin))
print("total de objetos:", sum(botin.values()))
print("los 2 más comunes:", botin.most_common(2))

# precio de cada objeto y valor total del botin
precios = {"oro": 1, "gema": 25, "poción": 8}
total = 0
for objeto, cantidad in botin.items():
    precio = precios.get(objeto, 0)          # el hueso no vale nada
    total += precio * cantidad
    print(f"  {objeto:<7} x{cantidad}  = {precio * cantidad}")
print("valor total:", total)
```

#### Al superarla
Suma redonda. Tilo guarda los colmillos para vender y la cosa pegajosa se la da a Gheco, que la rechaza ofendido.

#### Imagen
- Una mesa de madera cubierta de colmillos, escamas y pieles, con una balanza de bronce.
- Tilo separa el botín en montoncitos; el Ermitaño lee una lista; Gheco esquiva una baba verde.

### Micro-misión R01-N06-P11 · Las habilidades de la compañía

```meta
lugar: La Ermita del Bestiario
personajes: Mia, Gheco, Tilo, el Ermitaño
recompensa: xp 10, monedas 4
antes: R01-N06-M3
```

#### Escena
En el Bestiario hay un mapa de la Torre del Hielo con una advertencia: solo entra quien sabe hielo, escudo y sigilo.
—Entre los tres sabemos un montón de cosas —dice Tilo—. ¿Alcanza?
El Ermitaño sonríe.
—Los conjuntos te lo dicen en una línea.

#### Gheco sugiere
Con conjuntos se responde rápido:

- lo que saben todos: `a & b & c`;
- lo de todos juntos: `a | b | c`;
- lo que tiene uno y el otro no: `a - b`.

`requisitos <= todos` pregunta si `requisitos` está **contenido** en `todos` (si se cubren). Y `requisitos - todos` dice lo que falta.

#### Desafío
Con los conjuntos de habilidades de Mia,
Sila y Tilo: ¿qué saben los tres?, ¿qué saben entre todos?, ¿qué sabe solo
Sila? La Torre del Hielo exige `{"hielo", "escudo", "sigilo"}`: ¿la compañía lo
cubre? ¿Qué les falta?

**Para superarla:**
- Responde las tres preguntas con `&`, `|` y `-`.
- Verifica si la compañía cubre la Torre del Hielo con `<=` (o `issubset`).
- Muestra lo que les falta.

#### Pasos
1. Borrá el comentario. Los conjuntos: `mia = {"espada", "escudo", "fuego"}`, `sila = {"fuego", "hielo", "curación", "rayo"}` y `tilo = {"hacha", "escudo", "fuego"}`.
2. `print("los tres saben:", sorted(mia & sila & tilo))`
3. `print("entre todos:", sorted(mia | sila | tilo))`
4. `print("solo Sila:", sorted(sila - mia - tilo))`
5. La torre: `requeridas = {"hielo", "escudo", "sigilo"}` y `tiene_la_compania = mia | sila | tilo`.
6. `print("¿la compañía cubre todo?", requeridas <= tiene_la_compania)` y `print("les falta aprender:", sorted(requeridas - tiene_la_compania))`.
7. Tocá **Ejecutar** y compará.

#### Código inicial
```python
# Escribí tu programa acá
```

#### Salida esperada
```
los tres saben: ['fuego']
entre todos: ['curación', 'escudo', 'espada', 'fuego', 'hacha', 'hielo', 'rayo']
solo Sila: ['curación', 'hielo', 'rayo']
¿la compañía cubre todo? False
les falta aprender: ['sigilo']
```

#### Solución
```python
"""Mision 3 - Las habilidades de la compania."""

mia = {"espada", "escudo", "fuego"}
sila = {"fuego", "hielo", "curación", "rayo"}
tilo = {"hacha", "escudo", "fuego"}

print("los tres saben:", sorted(mia & sila & tilo))
print("entre todos:", sorted(mia | sila | tilo))
print("solo Sila:", sorted(sila - mia - tilo))

# habilidades que exige la Torre del Hielo
requeridas = {"hielo", "escudo", "sigilo"}
tiene_la_compania = mia | sila | tilo
print("¿la compañía cubre todo?", requeridas <= tiene_la_compania)
print("les falta aprender:", sorted(requeridas - tiene_la_compania))
```

#### Al superarla
Falta una sola habilidad. Tilo se anota en un papel «aprender sigilo» y lo guarda en la bota.

#### Imagen
- Un mapa de una torre de hielo dibujado en el Bestiario abierto, con tres símbolos: un copo, un escudo y una huella.
- Mia, Tilo y Gheco miran el mapa a la luz de la vela; el Ermitaño señala la huella.

### Encargo R01-N06-E1 · Las estadísticas del pregonero

```meta
entrega: codigo
monedas: 1
xp: 15
```

#### Consigna

El pregonero quiere estadísticas de un aviso del pueblo: cantidad de palabras,
cuántas son distintas, las tres más repetidas y si aparece la palabra "oro".
Pasá todo a minúsculas y sacá los signos de puntuación antes de contar.

#### Criterio de aprobación

- Pasa a minúsculas y saca los signos de puntuación antes de contar.
- Muestra la cantidad de palabras, las distintas (con un set) y las tres más repetidas.
- Dice si aparece "oro".

#### Salida esperada

```
palabras en total: 23
palabras distintas: 15
las 3 más repetidas: [('se', 3), ('herrero', 3), ('el', 2)]
¿aparece 'oro'? True
```

#### Solución de referencia

```python
"""Encargo del Gremio - Contar palabras en un aviso del pueblo."""

from collections import Counter

aviso = """Se busca herrero. El herrero debe saber forjar espadas,
y el herrero debe saber templar escudos. Se paga bien, se paga en oro."""

# normalizar: minusculas y sin signos de puntuacion
limpio = aviso.lower()
for signo in ".,;:":
    limpio = limpio.replace(signo, "")
palabras = limpio.split()

conteo = Counter(palabras)
print("palabras en total:", len(palabras))
print("palabras distintas:", len(set(palabras)))
print("las 3 más repetidas:", conteo.most_common(3))
print("¿aparece 'oro'?", "oro" in conteo)
```

### Prueba del sello

#### ¿Qué diferencia hay entre `d["x"]` y `d.get("x")` cuando la clave no existe?

`d["x"]` lanza `KeyError`; `d.get("x")` devuelve `None` (o el valor por defecto que le pases).

#### ¿Por qué una tupla puede ser clave y una lista no?

Porque las claves tienen que ser **inmutables** (hasheables): una tupla no cambia; una lista sí.

#### ¿Qué recorre `for x in diccionario`?

Las **claves**. Para los valores, `.values()`; para los dos, `.items()`.

#### ¿Cómo sacás los repetidos de una lista?

Convirtiéndola en conjunto: `set(lista)` (o `list(dict.fromkeys(lista))` si importa el orden).

#### ¿Qué da `{1, 2, 3} - {2, 3, 4}`? ¿Y `{1, 2} <= {1, 2, 3}`?

`{1}` (lo que está en el primero y no en el segundo). Y `True`: `{1, 2}` está incluido en `{1, 2, 3}`.

#### Tenés que guardar 10.000 nombres de usuario y preguntar muchas veces si uno

Un **set**: preguntar si algo está (`in`) es casi instantáneo, mientras que en una lista hay que recorrerla entera.

### Soluciones (docente)

Material original: `17-Python/07-Diccionarios-Conjuntos` (soluciones completas en `soluciones/`).

## R01-N07 · Referencias, mutabilidad y copias

```meta
tipo: tema
padre: R01-N06
precio: 10
criatura: troll
temas: prog.referencias
```

### Crónica

El Ermitaño tenía razón: bajo el puente viejo vive un troll. Antes de entrar a su cueva, Mia anota la lista de la compañía «por las dudas». Cuando **Tilo** cae en una trampa y lo tacha de la lista, descubre con horror que su anotación **también** lo perdió. No escribió dos listas: escribió **dos nombres para la misma lista**.

Mia, que siempre creyó que leer alcanzaba, entiende algo nuevo: hay que **probar** para saber.

—Ese es el troll más traicionero del Valle —dice Gheco—. No lo vas a ver venir: el programa no da error, simplemente hace otra cosa.

### Objetivos

Entender qué es realmente una variable en Python, distinguir **modificar** de
**reasignar**, reconocer qué tipos son mutables e inmutables, y copiar datos
correctamente (copia superficial y profunda).

### Antes de empezar

- Listas, tuplas y listas anidadas (06).
- Diccionarios y conjuntos (07).
- El operador `is` (03).

### Explicación

#### Las variables son etiquetas, no cajas
`compania = ["Mia", "Tilo"]` crea **un objeto lista** y le pega la etiqueta
`compania`. Después, `equipo = compania` **no copia nada**: pega una segunda
etiqueta **al mismo objeto**.

```
compania ──┐
           ├──►  ["Mia", "Tilo"]
equipo  ───┘
```

Si modificás el objeto por un nombre (`equipo.append("Sila")`), el cambio **se ve
por el otro**, porque es el mismo objeto. A esto se le dice **alias**.

#### Identidad: `is` e `id()`
- `id(x)` da un número que identifica al objeto (su "documento").
- `a is b` pregunta si son **el mismo objeto** (`id(a) == id(b)`).
- `a == b` pregunta si **valen lo mismo**.

Dos listas `[1, 2, 3]` creadas por separado son `==` pero **no** son `is`. Por
eso la regla de 03: `is` solo para `None`, `==` para comparar valores.

#### Modificar o reasignar
| Operación | Qué hace | ¿Lo ven los alias? |
|---|---|---|
| `lista.append(x)`, `lista[0] = x`, `d["k"] = v`, `lista += [x]` | **modifica** el objeto | **sí** |
| `lista = [...]`, `x = x + 1` | **reasigna**: la etiqueta pasa a otro objeto | no |

#### Mutables e inmutables
| Inmutables (no se pueden modificar) | Mutables (se pueden modificar) |
|---|---|
| `int`, `float`, `bool`, `str`, `tuple`, `None`, `frozenset` | `list`, `dict`, `set` |

Con los inmutables el problema del alias **no existe**: `vida -= 30` crea un
número nuevo y mueve la etiqueta; cualquier otro nombre sigue apuntando al valor
viejo. `nombre.upper()` crea un texto nuevo.

**Una tupla es inmutable, pero sus elementos pueden no serlo**:
`("Mia", ["poción"])` no deja cambiar qué hay en cada posición, pero la lista de
adentro sí se puede modificar.

#### Copias superficiales (*shallow*)
Crean un **objeto nuevo** con **los mismos elementos adentro**:
- Listas: `lista.copy()`, `lista[:]`, `list(lista)`.
- Diccionarios: `d.copy()`, `dict(d)`. Sets: `s.copy()`.

Alcanza cuando los elementos son inmutables (números, textos). **Pero si hay
listas o diccionarios adentro, esos se comparten**:
```
mapa ────────►  [ fila0, fila1 ]
mapa_copia ──►  [ fila0, fila1 ]     <- lista nueva, pero las MISMAS filas
```

#### Copias profundas (*deep*)
`copy.deepcopy(x)` (del módulo `copy`) copia **todo, en todos los niveles**. Es lo
que necesitás para un punto de guardado, un "deshacer" o una plantilla que se
reutiliza.

#### La trampa de la grilla
`[["."] * 3] * 3` **no** crea 3 filas: crea **una** fila y 3 referencias a ella.
Lo correcto es `[["."] * 3 for _ in range(3)]`: la comprehension crea una fila
nueva en cada vuelta.

#### ¿Y al pasar datos a una función?
Pasa exactamente lo mismo: la función recibe **otra etiqueta al mismo objeto**.
Si la función modifica una lista que recibió, el cambio se ve afuera. Lo vas a
practicar en 09.

### Código de ejemplo

```python
"""08 - Referencias, mutabilidad y copias.

En Python una variable NO es una caja que contiene un valor: es una ETIQUETA
pegada a un objeto. Dos etiquetas pueden estar pegadas al MISMO objeto.
Si ese objeto se puede modificar (lista, dict, set), el cambio se ve desde
las dos etiquetas. Ese es el troll mas traicionero del Valle.
"""

import copy

# =========================================================
# 1. Dos nombres, un mismo objeto (alias)
# =========================================================
compania = ["Mia", "Tilo"]
equipo = compania                 # NO copia: 'equipo' es otra etiqueta del MISMO objeto
equipo.append("Sila")
print("compania:", compania)      # ¡tambien tiene a Sila!
print("¿mismo objeto?", equipo is compania)          # is: ¿es el mismo objeto?
print("¿mismo id?", id(equipo) == id(compania))      # id(): identidad del objeto

# =========================================================
# 2. Reasignar NO es modificar
# =========================================================
equipo = ["Baldo"]                  # la etiqueta 'equipo' pasa a OTRO objeto nuevo
print("compania:", compania, "| equipo:", equipo)    # compania no cambio

# =========================================================
# 3. Los inmutables no tienen este problema
# =========================================================
vida = 100
vida_guardada = vida
vida -= 30                        # crea un int NUEVO y mueve la etiqueta 'vida'
print("vida:", vida, "| guardada:", vida_guardada)   # la guardada sigue en 100

nombre = "mia"
otro = nombre
nombre = nombre.upper()           # los str tampoco se modifican: se crea uno nuevo
print("nombre:", nombre, "| otro:", otro)

# =========================================================
# 4. == compara VALORES; is compara IDENTIDAD
# =========================================================
a = [1, 2, 3]
b = [1, 2, 3]
print("a == b:", a == b)          # True: valen lo mismo
print("a is b:", a is b)          # False: son dos listas distintas
c = a
print("a is c:", a is c)          # True: misma lista

# =========================================================
# 5. Copias superficiales (shallow): una lista NUEVA con los MISMOS elementos
# =========================================================
original = ["espada", "escudo"]
copia1 = original.copy()
copia2 = original[:]              # un corte completo tambien copia
copia3 = list(original)
copia1.append("arco")
print("original:", original, "| copia1:", copia1)
print("¿son el mismo objeto?", copia1 is original, copia2 is original, copia3 is original)

# =========================================================
# 6. La trampa: copia superficial de algo ANIDADO
# =========================================================
mapa = [["#", "."], [".", "#"]]
mapa_copia = mapa.copy()          # copia la lista de afuera, NO las filas de adentro
mapa_copia[0][1] = "K"            # modifica una fila... compartida
print("mapa original:", mapa)     # ¡el original tambien cambio!
print("¿la fila 0 es la misma?", mapa[0] is mapa_copia[0])

# 7. copy.deepcopy: copia TODO, en profundidad
mapa = [["#", "."], [".", "#"]]
mapa_profundo = copy.deepcopy(mapa)
mapa_profundo[0][1] = "K"
print("original:", mapa, "| copia profunda:", mapa_profundo)

# Lo mismo con diccionarios que tienen listas adentro
mia = {"nombre": "Mia", "mochila": ["poción"]}
clon_sup = mia.copy()            # superficial: comparte la mochila
clon_prof = copy.deepcopy(mia)   # profunda: mochila propia
clon_sup["mochila"].append("gema")
clon_prof["mochila"].append("mapa")
print("mia:", mia)
print("clon superficial:", clon_sup)
print("clon profundo:", clon_prof)

# =========================================================
# 8. La trampa de la grilla:  [[0] * 3] * 3
# =========================================================
mala = [["."] * 3] * 3            # ¡3 etiquetas a la MISMA fila!
mala[0][0] = "X"
print("grilla mala:", mala)       # la X aparece en las 3 filas

buena = [["."] * 3 for _ in range(3)]    # la comprehension crea una fila NUEVA por vuelta
buena[0][0] = "X"
print("grilla buena:", buena)

# =========================================================
# 9. Una tupla inmutable... que contiene algo mutable
# =========================================================
registro = ("Mia", ["poción"])
# registro[1] = []                # TypeError: la tupla no deja cambiar SUS elementos
registro[1].append("gema")        # pero la lista de adentro SI se puede modificar
print("registro:", registro)
```

### Salida esperada

```
compania: ['Mia', 'Tilo', 'Sila']
¿mismo objeto? True
¿mismo id? True
compania: ['Mia', 'Tilo', 'Sila'] | equipo: ['Baldo']
vida: 70 | guardada: 100
nombre: MIA | otro: mia
a == b: True
a is b: False
a is c: True
original: ['espada', 'escudo'] | copia1: ['espada', 'escudo', 'arco']
¿son el mismo objeto? False False False
mapa original: [['#', 'K'], ['.', '#']]
¿la fila 0 es la misma? True
original: [['#', '.'], ['.', '#']] | copia profunda: [['#', 'K'], ['.', '#']]
mia: {'nombre': 'Mia', 'mochila': ['poción', 'gema']}
clon superficial: {'nombre': 'Mia', 'mochila': ['poción', 'gema']}
clon profundo: {'nombre': 'Mia', 'mochila': ['poción', 'mapa']}
grilla mala: [['X', '.', '.'], ['X', '.', '.'], ['X', '.', '.']]
grilla buena: [['X', '.', '.'], ['.', '.', '.'], ['.', '.', '.']]
registro: ('Mia', ['poción', 'gema'])
```

### ¿Para qué sirve?

Entender las referencias evita los bugs más difíciles de encontrar: una plantilla de factura que "se ensucia" con los datos del cliente anterior, un "deshacer" que no deshace porque el respaldo era la misma lista, una configuración compartida que un módulo cambia sin avisar. Copiar bien (`copy`, `deepcopy`) es lo que permite guardar partidas, versiones de un documento o el estado anterior de un formulario.

### Errores habituales

Este tema casi nunca da error: da **resultados equivocados**. Es territorio del
**troll**.
- **«Hice una copia» con `=`**: `respaldo = lista` no copia, así que usá `lista.copy()`.
- **Copia superficial de datos anidados**: `mapa.copy()` comparte las filas, así que usá `copy.deepcopy(mapa)`.
- **`[[0] * n] * m`**: todas las filas son la misma, así que usá una comprehension.
- **Confundir `is` con `==`**: `a is b` puede ser `False` aunque `a == b` sea
  `True`.
- **Esperar que `+=` se comporte igual en todos los tipos**: en una lista
  modifica el objeto (lo ven los alias); en un número, un texto o una tupla crea
  uno nuevo.

Para cazar al troll: `print(a is b)` o `print(id(a), id(b))` te dicen si dos
nombres son el mismo objeto.

### Micro-misión R01-N07-P1 · La anotación de respaldo

```meta
lugar: La Cueva del Troll
personajes: Mia, Gheco, Tilo
criatura: troll
carta: Alias | b = a NO copia: son dos nombres para la MISMA lista · lo que cambia por uno, cambia por el otro
recompensa: xp 15, oro 15
```

#### Escena
Antes de entrar, anotás la compañía «por las dudas», en una segunda lista. Adentro, el piso cede y **Tilo cae** por un pozo. Lo sacás de la lista… y al mirar la de respaldo, **Tilo tampoco está**.
Desde la oscuridad, el troll se ríe.

#### Gheco sugiere
En Python, una variable no es una caja: es una **etiqueta** pegada a un valor. `copia = lista` **no copia** nada: pega una segunda etiqueta a **la misma** lista. Lo que le hagas por un nombre, se ve por el otro.

Ejecutalo y fijate.

Para una copia de verdad, una lista nueva con los mismos elementos: `lista.copy()`.

#### Desafío
Ejecutá el código y completá lo que imprime el respaldo. Después, cambiá la segunda línea para que el respaldo sea una copia de verdad: `compania.copy()`.

#### Pasos
1. Tocá **Ejecutar** una vez y mirá: el respaldo también perdió a Tilo.
2. Buscá la línea `respaldo = compania`.
3. Cambiala por `respaldo = compania.copy()`.
4. Tocá **Ejecutar**. El respaldo tiene que seguir teniendo a Tilo.

#### Código inicial
```python
compania = ["Mia", "Gheco", "Tilo"]
respaldo = compania
compania.remove("Tilo")
print(compania)
print(respaldo)
```

#### Salida esperada
```
['Mia', 'Gheco']
['Mia', 'Gheco', 'Tilo']
```

#### Solución
```python
compania = ["Mia", "Gheco", "Tilo"]
respaldo = compania.copy()
compania.remove("Tilo")
print(compania)
print(respaldo)
```

#### Al superarla
En el respaldo verdadero, Tilo sigue anotado. Y desde el fondo del pozo se escucha su voz: —¡Estoy bien! ¡Me raspé!
Te das cuenta de algo: **leíste** que `=` no copia, y aun así te equivocaste. Hasta que no lo **probaste**, no lo entendiste.

#### Imagen
- Boca de una cueva bajo un puente viejo de piedra, oscura, con ojos amarillos al fondo.
- Mia, de rodillas al borde de un pozo, con el pergamino donde dos listas brillan unidas por un mismo hilo.
- Gheco ilumina el pozo; abajo, la mano de Tilo saludando.

### Micro-misión R01-N07-P2 · Reasignar no es modificar

```meta
lugar: La Cueva del Troll
personajes: Mia, Gheco, Tilo
criatura: troll
carta: Reasignar | a = a + [x] crea una lista NUEVA (el alias no la ve) · a.append(x) cambia la MISMA
recompensa: xp 10, oro 10
```

#### Escena
Gheco quiere entender la trampa del troll. —¿Y si en lugar de `append` sumo con `+`?

#### Gheco sugiere
Hay una diferencia importante entre **modificar** y **reasignar**:

- `a.append(x)` **modifica** la lista: la cambia ahí mismo, y todos los nombres que apuntan a ella ven el cambio.
- `a = a + [x]` arma una lista **nueva** y le pega la etiqueta `a`. El otro nombre sigue pegado a la vieja, que no cambió.

#### Desafío
Completá: el primer resultado tiene que mostrar que `b` no cambió.

#### Pasos
1. Buscá `a = ___`.
2. Cambiá `___` por `a + ["bestiario"]`: arma una lista nueva y `b` queda como estaba.
3. Tocá **Ejecutar**. La segunda línea tiene que ser `['llave']`.

#### Código inicial
```python
a = ["llave"]
b = a
a = ___
print(a)
print(b)
```

#### Salida esperada
```
['llave', 'bestiario']
['llave']
```

#### Solución
```python
a = ["llave"]
b = a
a = a + ["bestiario"]
print(a)
print(b)
```

#### Al superarla
—Entonces el troll no me engaña si sé si estoy **cambiando** algo o **apuntando** a otra cosa —dice Gheco, orgulloso de la frase.

#### Imagen
- Dos etiquetas de luz con flechas: una apunta a una caja vieja, la otra a una caja nueva.
- Gheco explicándole a Tilo con gestos exagerados.

### Micro-misión R01-N07-P3 · ¿El mismo o igual?

```meta
lugar: La Cueva del Troll
personajes: Mia, Gheco, Tilo
criatura: troll
carta: == frente a is | == ¿valen lo mismo? · is ¿son el MISMO objeto? · is solo para None
recompensa: xp 10, oro 10
```

#### Escena
En la cueva hay dos cofres idénticos. El troll susurra: «Son el mismo». Gheco no le cree.

#### Gheco sugiere
Dos preguntas que parecen iguales:

- `==` pregunta si **valen lo mismo** (mismo contenido);
- `is` pregunta si son **el mismo objeto** (la misma lista, no una igual).

Dos listas con lo mismo adentro son `==`, pero si se crearon por separado, no son `is`. Para comparar valores usá siempre `==` (y `is` solo para `None`).

#### Desafío
Completá las dos comparaciones.

#### Pasos
1. Hay dos `___`.
2. El primero pregunta si tienen lo mismo adentro: `==`.
3. El segundo pregunta si son el mismo cofre: `is`.
4. Tocá **Ejecutar**. Tienen que salir `True` y `False`.

#### Código inicial
```python
cofre1 = ["oro", "gema"]
cofre2 = ["oro", "gema"]
print(cofre1 ___ cofre2)
print(cofre1 ___ cofre2)
```

#### Salida esperada
```
True
False
```

#### Solución
```python
cofre1 = ["oro", "gema"]
cofre2 = ["oro", "gema"]
print(cofre1 == cofre2)
print(cofre1 is cofre2)
```

#### Al superarla
—Iguales, pero no el mismo —dice Tilo—. Como dos piedras lisas.

#### Imagen
- Dos cofres idénticos uno al lado del otro, iluminados por Gheco.
- Sobre ellos, `==` brilla en verde y `is` en rojo.
- Unos ojos amarillos miran desde la oscuridad.

### Micro-misión R01-N07-P4 · La copia que no alcanza

```meta
lugar: La Cueva del Troll
personajes: Mia, Gheco, Tilo
criatura: troll
carta: Copia superficial | lista.copy() copia la de afuera, pero las de ADENTRO siguen compartidas
recompensa: xp 15, oro 15
```

#### Escena
Copiás el mapa de la cueva antes de marcar el camino. Marcás una casilla en el original… y **la copia también aparece marcada**. El troll se ríe más fuerte.

#### Gheco sugiere
`.copy()` copia la lista de afuera, pero si adentro hay otras listas (como las filas de un mapa), esas **no** se copian: la copia y el original **comparten** las mismas filas. Es una copia **superficial**.

Ejecutalo y mirá cómo cambiar una casilla del original también cambia la copia.

#### Desafío
Ejecutalo y mirá cómo la copia también cambia. No hay que arreglar nada todavía: completá el `print` de la copia.

#### Pasos
1. No hay que cambiar nada de lo que está.
2. Agregá una línea al final: `print(copia)`.
3. Tocá **Ejecutar**. La copia también tiene la `X`: eso es lo que hay que ver.

#### Código inicial
```python
mapa = [[".", "."], [".", "."]]
copia = mapa.copy()
mapa[0][0] = "X"
print(mapa)
```

#### Salida esperada
```
[['X', '.'], ['.', '.']]
[['X', '.'], ['.', '.']]
```

#### Solución
```python
mapa = [[".", "."], [".", "."]]
copia = mapa.copy()
mapa[0][0] = "X"
print(mapa)
print(copia)
```

#### Al superarla
—Las filas son las mismas —dice Mia—. Necesito copiar **todo**, hasta el fondo.

#### Imagen
- Dos mapas de piedra lado a lado; la misma X aparece en los dos a la vez, unida por un hilo de luz.
- Mia frunce el ceño, pensando.

### Micro-misión R01-N07-P5 · Copiar hasta el fondo

```meta
lugar: La Cueva del Troll
personajes: Mia, Gheco, Tilo
criatura: troll
carta: Copia profunda | import copy · copy.deepcopy(x) copia todo, también lo de adentro
recompensa: xp 15, oro 20
item: Espejo del Troll
```

#### Escena
El troll sale de la sombra: enorme, con piel de piedra y musgo. Para vencerlo hay que cruzar marcando el camino **sin arruinar** el mapa de respaldo.

#### Gheco sugiere
Para copiar una lista **y todo lo que tiene adentro**, la biblioteca `copy` trae `copy.deepcopy(lista)`: una copia **profunda**. Después de eso, lo que cambies en el original ya no toca la copia.

Acordate de traer la biblioteca con `import copy`.

#### Desafío
Usá `deepcopy` para que el respaldo quede limpio.

#### Pasos
1. Buscá `respaldo = mapa.copy()`.
2. Cambiala por `respaldo = copy.deepcopy(mapa)`.
3. Tocá **Ejecutar**. El respaldo tiene que salir sin la `X`.

#### Código inicial
```python
import copy
mapa = [[".", "."], [".", "."]]
respaldo = mapa.copy()
mapa[0][0] = "X"
print(respaldo)
```

#### Salida esperada
```
[['.', '.'], ['.', '.']]
```

#### Solución
```python
import copy
mapa = [[".", "."], [".", "."]]
respaldo = copy.deepcopy(mapa)
mapa[0][0] = "X"
print(respaldo)
```

#### Al superarla
Con el mapa limpio encontrás la salida, y con la luz de Gheco (la debilidad del Bestiario) el troll retrocede hasta convertirse en piedra. Donde estaba, queda un **espejo** de bordes de musgo.
Tilo, raspado, se apoya en vos para caminar. —Dicen que en las Terrazas hay un hechizo de curación que se escribe **una sola vez** —dice, apretando los dientes.

#### Imagen
- El troll (enorme, piel de piedra y musgo, ojos amarillos) se vuelve estatua bajo la luz cian de Gheco.
- En el suelo, un espejo con bordes de musgo refleja a Mia.
- Tilo, raspado, apoyado en el hombro de Mia.

### Micro-misión R01-N07-P6 · El bug del troll

```meta
lugar: La Cueva del Troll
personajes: Mia, Gheco, Tilo
recompensa: xp 10, monedas 4
antes: R01-N07-M1
```

#### Escena
Saliendo de la cueva, Tilo revisa la lista de la compañía que dejaste como respaldo… y él tampoco está.
—¡Me borraste de los dos lados!
Gheco mira el código y se tapa los ojos.
—El respaldo no era un respaldo. Era la **misma** lista con otro nombre.

#### Gheco sugiere
`respaldo = compania` no copia: las dos variables son etiquetas de la misma lista, y lo que le pasa a una le pasa a la otra.

Para una copia de verdad: `compania.copy()` (o `list(compania)`). Mostrá las dos listas y usá `is` para comprobar si son el mismo objeto.

#### Desafío
Este código pierde a Tilo también en el respaldo.
Explicá por qué y arreglalo:
```python
compania = ["Mia", "Tilo", "Sila", "Baldo"]
respaldo = compania
compania.remove("Tilo")
compania = respaldo
```

**Para superarla:**
- Explica en un comentario por qué `respaldo = compania` no copia la lista.
- Arregla el respaldo con `.copy()` (o `list(...)`).
- Muestra que el respaldo conserva a Tilo.

#### Pasos
1. Borrá la última línea (`print(compania)`) y la de `compania = respaldo`: las vas a volver a escribir.
2. Cambiá `respaldo = compania` por `respaldo = compania.copy()`.
3. Arriba, en un comentario `#`, explicá que `respaldo = compania` no copia: las dos variables apuntan a la misma lista.
4. Después del `remove`, mostrá `print("después de la batalla:", compania)` y `print("respaldo:", respaldo)`.
5. Restaurá: `compania = respaldo` y `print("compañía restaurada:", compania)`.
6. Tocá **Ejecutar** y compará.

#### Código inicial
```python
compania = ["Mia", "Tilo", "Sila", "Baldo"]
respaldo = compania
compania.remove("Tilo")
compania = respaldo
print(compania)
```

#### Salida esperada
```
después de la batalla: ['Mia', 'Sila', 'Baldo']
respaldo: ['Mia', 'Tilo', 'Sila', 'Baldo']
compañía restaurada: ['Mia', 'Tilo', 'Sila', 'Baldo']
```

#### Solución
```python
"""Mision 1 - El bug del troll.

Version con el bug: el "respaldo" era un alias, asi que se perdia junto con
la compania original:

    respaldo = compania          # <- no copia nada
    compania.remove("Tilo")      # Tilo cae en batalla...
    compania = respaldo          # ...y el respaldo TAMBIEN lo perdio

Arreglo: hacer una COPIA antes de la batalla.
"""

compania = ["Mia", "Tilo", "Sila", "Baldo"]

respaldo = compania.copy()       # lista nueva con los mismos nombres
compania.remove("Tilo")
print("después de la batalla:", compania)
print("respaldo:", respaldo)

compania = respaldo              # ahora si se recupera
print("compañía restaurada:", compania)
```

#### Al superarla
Con la copia, Tilo vuelve al respaldo y respira tranquilo.
—Nunca más me borres sin copia.

#### Imagen
- La salida de la Cueva del Troll, con musgo en la roca y la luz del día entrando.
- Tilo, vendado, señala indignado un pergamino; Mia se ríe; Gheco se tapa los ojos con las patas.

### Micro-misión R01-N07-P7 · El punto de guardado

```meta
lugar: La Cueva del Troll
personajes: Mia, Gheco, Tilo
recompensa: xp 10, monedas 4
antes: R01-N07-M2
```

#### Escena
En la cueva todavía hay un cuarto sin explorar con una gema. Gheco propone guardar la partida antes de entrar.
—Si sale mal, volvemos al punto de guardado. Pero ojo: si el punto de guardado es una copia **de mentira**, se rompe junto con el mapa.

#### Gheco sugiere
El mapa es una lista de listas.

- `copy.copy(mapa)` copia solo la lista de afuera: las filas siguen siendo las mismas, compartidas.
- `copy.deepcopy(mapa)` copia todo, filas incluidas.

Guardá un punto de guardado de cada forma, cambiá el mapa y mostrá qué le pasó a cada copia.

#### Desafío
Guardá un checkpoint de un mapa (lista de listas)
antes de mover a Mia y juntar la gema, y después volvé al checkpoint.
Mostrá también qué habría pasado con una copia superficial.

**Para superarla:**
- Guarda el checkpoint con `copy.deepcopy`.
- Mueve a K y junta la gema; después vuelve al checkpoint y lo muestra igual que al principio.
- Muestra qué habría pasado con una copia superficial.

#### Pasos
1. Debajo del `import`, borrá el comentario. El mapa: `mapa = [list("#####"), list("#K.G#"), list("#####")]`
2. Guardá: `checkpoint = copy.deepcopy(mapa)`.
3. Mové a Mia: `mapa[1][1] = "."` y `mapa[1][3] = "K"`.
4. Mostrá: `print("mapa actual:")` y `for fila in mapa:` → `print("  " + "".join(fila))`.
5. Volvé: `mapa = copy.deepcopy(checkpoint)`, `print("vuelta al checkpoint:")` y el mismo `for` para mostrarlo.
6. La copia superficial: `malo = mapa.copy()`, `mapa[1][2] = "X"` y `print("¿la copia superficial se ensució?", malo[1][2] == "X")`.
7. Tocá **Ejecutar** y compará.

#### Código inicial
```python
import copy

# Escribí tu programa acá
```

#### Salida esperada
```
mapa actual:
  #####
  #..K#
  #####
vuelta al checkpoint:
  #####
  #K.G#
  #####
¿la copia superficial se ensució? True
```

#### Solución
```python
"""Mision 2 - El punto de guardado del mapa.

El mapa es una lista de listas: una copia superficial compartiria las filas.
Para un checkpoint de verdad hace falta deepcopy.
"""

import copy

mapa = [
    list("#####"),
    list("#K.G#"),
    list("#####"),
]

checkpoint = copy.deepcopy(mapa)

# Mia avanza y junta la gema
mapa[1][1] = "."
mapa[1][3] = "K"
print("mapa actual:")
for fila in mapa:
    print("  " + "".join(fila))

# ¡trampa! vuelve al checkpoint
mapa = copy.deepcopy(checkpoint)     # otra copia: el checkpoint queda intacto para la proxima
print("vuelta al checkpoint:")
for fila in mapa:
    print("  " + "".join(fila))

# Con .copy() el checkpoint se habria "ensuciado":
malo = mapa.copy()
mapa[1][2] = "X"
print("¿la copia superficial se ensució?", malo[1][2] == "X")
```

#### Al superarla
Juntás la gema, volvés al punto de guardado y el mapa aparece como antes, con la gema en su lugar.
—Magia —dice Tilo.
—Copia profunda —corrige Gheco.

#### Imagen
- Un cuarto de la cueva con una gema verde brillando en el piso y un círculo de luz cian en la entrada.
- Mia agarra la gema; Gheco brilla dentro del círculo de luz como un faro; Tilo espera en la puerta.

### Micro-misión R01-N07-P8 · Predicción

```meta
lugar: La Cueva del Troll
personajes: Mia, Gheco, Tilo
recompensa: xp 10, monedas 4
antes: R01-N07-M3
```

#### Escena
Descansando en la entrada de la cueva, Gheco te tira cinco acertijos sobre copias y referencias.
—Primero decí qué sale, después ejecutá. Si acertás los cinco, te cedo el lugar más blando para dormir.

#### Gheco sugiere
Para predecir, acordate:

- las **listas** y los **diccionarios** cambian en el lugar (todos los nombres ven el cambio);
- las **tuplas** y los **números** no se pueden cambiar: `y += (3,)` arma una tupla nueva y solo `y` la ve;
- `[[0] * 2] * 2` repite **la misma** fila dos veces (cambiar una cambia las dos);
- `.copy()` de un diccionario no copia las listas que tiene adentro.

#### Desafío
Anotá qué muestra cada bloque antes de ejecutarlo:
```python
a = [1, 2]; b = a; b += [3]; print(a)
x = (1, 2); y = x; y += (3,); print(x, y)
n = 5; m = n; m += 1; print(n, m)
filas = [[0] * 2] * 2; filas[1][0] = 9; print(filas)
d = {"items": []}; e = d.copy(); e["items"].append("gema"); print(d)
```

**Para superarla:**
- Anota la predicción de cada bloque en un comentario.
- Ejecuta y explica los casos que no acertó (sobre todo `[[0] * 2] * 2` y `d.copy()`).

#### Pasos
1. Borrá el comentario. Copiá los cinco bloques del desafío, uno por renglón (podés separar con `;` o en varias líneas).
2. Al lado de cada `print`, con `#`, anotá qué creés que muestra antes de ejecutar.
3. Tocá **Ejecutar** y compará con lo que anotaste.
4. Explicá con un comentario los que no acertaste: `[[0] * 2] * 2` repite la misma fila, y `d.copy()` comparte la lista de adentro.

#### Código inicial
```python
# Escribí tu programa acá
```

#### Salida esperada
```
[1, 2, 3]
(1, 2) (1, 2, 3)
5 6
[[9, 0], [9, 0]]
{'items': ['gema']}
```

#### Solución
```python
"""Mision 3 - Predecir antes de correr (respuestas en los comentarios)."""

a = [1, 2]
b = a
b += [3]            # += en una lista MODIFICA el objeto (como extend)
print(a)            # [1, 2, 3]

x = (1, 2)
y = x
y += (3,)           # las tuplas son inmutables: += crea una tupla NUEVA
print(x, y)         # (1, 2) (1, 2, 3)

n = 5
m = n
m += 1
print(n, m)         # 5 6

filas = [[0] * 2] * 2
filas[1][0] = 9
print(filas)        # [[9, 0], [9, 0]]  -> la misma fila dos veces

d = {"items": []}
e = d.copy()
e["items"].append("gema")
print(d)            # {'items': ['gema']}  -> copia superficial
```

#### Al superarla
Cinco de cinco. Gheco te cede la piedra con musgo y se acurruca en tu mochila, refunfuñando.

#### Imagen
- La entrada de la cueva de noche, con una fogata chiquita y piedras con musgo.
- Mia se acomoda sobre una piedra con musgo; Gheco se mete en la mochila; Tilo duerme sentado.

### Encargo R01-N07-E1 · Las facturas de la herrería

```meta
entrega: codigo
monedas: 1
xp: 15
```

#### Consigna

La herrería tiene una **plantilla de factura** (un diccionario con el negocio,
el cliente y una lista de ítems vacía). Generá una factura para Mia (espada
$120, afilado $10) y otra para Tilo (hacha $95) **a partir de la plantilla**,
mostralas con su total y comprobá que la plantilla quedó vacía.

#### Criterio de aprobación

- Genera cada factura con `copy.deepcopy` de la plantilla.
- Muestra las dos facturas con su total.
- Comprueba que la plantilla sigue con la lista de ítems vacía.

#### Salida esperada

```
Herrería del Roble - cliente: Mia
   espada     $  120
   afilado    $   10
   TOTAL      $  130
Herrería del Roble - cliente: Tilo
   hacha      $   95
   TOTAL      $   95
¿la plantilla quedó vacía? True
```

#### Solución de referencia

```python
"""Encargo del Gremio - Facturas a partir de una plantilla.

Cada cliente necesita su PROPIA factura. Si se usara la plantilla (o una
copia superficial), todos compartirian la misma lista de items.
"""

import copy

plantilla = {"negocio": "Herrería del Roble", "cliente": "", "items": []}

clientes = {
    "Mia": [("espada", 120), ("afilado", 10)],
    "Tilo": [("hacha", 95)],
}

facturas = []
for cliente, compras in clientes.items():
    factura = copy.deepcopy(plantilla)
    factura["cliente"] = cliente
    for item in compras:
        factura["items"].append(item)
    facturas.append(factura)

for f in facturas:
    total = sum([precio for nombre, precio in f["items"]])
    print(f"{f['negocio']} - cliente: {f['cliente']}")
    for nombre, precio in f["items"]:
        print(f"   {nombre:<10} ${precio:>5}")
    print(f"   {'TOTAL':<10} ${total:>5}")

print("¿la plantilla quedó vacía?", plantilla["items"] == [])
```

### Prueba del sello

#### Después de `a = [1]` y `b = a`, ¿cuántas listas hay?

**Una sola** lista, con dos nombres (`a` y `b`) que apuntan a ella.

#### ¿Qué diferencia hay entre `b = a`, `b = a.copy()` y `b = copy.deepcopy(a)`?

`b = a` no copia nada: son dos nombres para el mismo objeto. `a.copy()` copia el contenedor pero comparte lo de adentro (copia superficial). `copy.deepcopy(a)` copia todo, también lo anidado.

#### ¿Por qué `x = 5; y = x; y += 1` no cambia `x`, pero con listas sí?

Porque los números son **inmutables**: `y += 1` crea un número nuevo y `y` pasa a apuntarlo. Las listas son **mutables**: `+=` las modifica en el lugar, y los dos nombres ven el cambio.

#### ¿Qué tiene de malo `[[0] * 3] * 3`? ¿Cómo se escribe bien?

Crea **una** fila y la repite tres veces: cambiar una fila cambia "las tres". Se escribe `[[0] * 3 for _ in range(3)]`.

#### ¿Se puede modificar una lista que está dentro de una tupla?

Sí: la tupla no cambia (sigue apuntando a la misma lista), pero la lista de adentro sí se puede modificar.

### Soluciones (docente)

Material original: `17-Python/08-Referencias-Copias` (soluciones completas en `soluciones/`).

## R01-N08 · Funciones

```meta
tipo: tema
padre: R01-N07
precio: 10
criatura: troll
temas: prog.funciones
```

### Crónica

Mia llega a **las Terrazas de las Funciones** con Tilo lastimado, colgado de su hombro. Está cansada de escribir el mismo hechizo de curación, runa por runa, cada vez que hace falta. {mentor} los espera junto a una cascada y le muestra un truco antiguo: escribir el hechizo **una sola vez**, ponerle un **nombre** y, desde entonces, invocarlo diciendo a quién y cuánto curar.

—Así nacen los **conjuros**, Mia. Un buen conjuro hace una sola cosa y la hace bien.

### Objetivos

Definir y llamar funciones, pasarles datos de todas las formas que permite
Python, devolver resultados, documentarlas, evitar la trampa del valor por
defecto mutable y dividir un programa en funciones chicas.

### Antes de empezar

- Control de flujo (05).
- Listas, tuplas, desempaquetado (06) y diccionarios (07).
- Referencias y mutabilidad (08): explica qué pasa cuando una función recibe una
  lista.

### Explicación

#### Definir y llamar
```python
def calcular_danio(ataque, defensa):     # definición: nombre + parámetros + ':'
    danio = ataque - defensa             # cuerpo indentado
    return danio                         # resultado

golpe = calcular_danio(12, 5)            # llamada: la función se ejecuta ahora
```
- Definir una función **no la ejecuta**: solo la guarda con ese nombre.
- Los **parámetros** (`ataque`, `defensa`) son los nombres que usa la función; los
  **argumentos** (`12`, `5`) son los valores que se le pasan al llamarla.
- **`return`** devuelve un valor y **termina** la función en ese momento. Una
  función sin `return` devuelve `None`.
- La función tiene que estar **definida antes** de la línea que la llama.

#### Formas de pasar argumentos
| Forma | Ejemplo | Para qué |
|---|---|---|
| por posición | `crear_enemigo("orco", 45, 8)` | pocos argumentos, orden obvio |
| por nombre | `crear_enemigo("ogro", jefe=True)` | claridad; el orden no importa |
| valor por defecto | `def f(nombre, vida=30)` | argumentos opcionales |
| solo por nombre | `def f(objeto, *, cantidad)` | obligar a escribir `cantidad=` |
| cantidad variable | `def f(*golpes)` | llega como **tupla** |
| nombrados variables | `def f(**atributos)` | llega como **diccionario** |

Al **llamar**, `*` y `**` hacen lo contrario: `f(*lista)` pasa cada elemento como
argumento y `f(**dic)` pasa cada clave como argumento con nombre.

Los parámetros con valor por defecto van **después** de los que no tienen.

#### Devolver varios valores
`return x + dx, y + dy` devuelve **una tupla**, que se desempaqueta al recibirla:
`nx, ny = mover(3, 4, 1, -1)`.

#### Docstrings
El texto entre `"""` en la primera línea del cuerpo es la **documentación** de la
función. Explica **qué hace**, qué recibe y qué devuelve. `help(curar)` la
muestra, los editores la usan al autocompletar y también queda guardada en
`curar.__doc__`.

#### Qué recibe realmente una función (conexión con 08)
Un parámetro es **otra etiqueta al mismo objeto** que se le pasó:
- Si la función **modifica** una lista o un diccionario (`append`, `d[k] = v`),
  el cambio **se ve afuera**.
- Si **reasigna** el parámetro (`mochila = []`), solo cambia la etiqueta local;
  afuera no pasa nada.

Si una función no debería tocar los datos que recibe, que trabaje sobre una
**copia** y devuelva el resultado nuevo.

#### La trampa del valor por defecto mutable
El valor por defecto se crea **una sola vez**, cuando se define la función. Con
`def f(x, mochila=[])`, **todas las llamadas comparten la misma lista**. La forma
correcta es usar `None` y crear la lista adentro:
```python
def bien_agregar(objeto, mochila=None):
    if mochila is None:
        mochila = []
```

#### ¿Cuándo crear una función?
- Cuando un bloque de código **se repite**.
- Cuando un bloque hace **una tarea con nombre propio** ("calcular el daño",
  "mostrar el ranking"): aunque se use una sola vez, el programa se lee mejor.
- Cuando una función **se hace larga** (más de 20–30 líneas) o hace varias cosas,
  partila en funciones más chicas.

Una buena función tiene un **nombre que es un verbo** (`calcular_danio`,
`mostrar_turnos`), hace **una sola cosa**, recibe lo que necesita por parámetros
y **devuelve** el resultado, en lugar de imprimirlo o modificar variables de
afuera.

### Código de ejemplo

```python
"""09 - Funciones.

Una funcion es un bloque de codigo con NOMBRE: se define una vez y se usa
(se "llama") todas las veces que haga falta. Recibe datos (parametros) y
puede devolver un resultado (return).
"""


# =========================================================
# Definir y llamar
# =========================================================
def saludar():
    print("¡Bienvenida al Valle!")


saludar()           # llamar = nombre + parentesis
saludar()


# =========================================================
# Parametros y return
# =========================================================
def calcular_danio(ataque, defensa):
    """Devuelve el daño de un golpe. Nunca menos de 1."""
    danio = ataque - defensa
    if danio < 1:
        return 1            # return termina la funcion en ese momento
    return danio


golpe = calcular_danio(12, 5)        # el resultado se puede guardar...
print("golpe:", golpe)
print("golpe débil:", calcular_danio(3, 10))    # ...o usar directo

# Sin return, la funcion devuelve None
resultado = saludar()
print("saludar() devolvió:", resultado)


# =========================================================
# Argumentos por posicion y por nombre, valores por defecto
# =========================================================
def crear_enemigo(nombre, vida=30, ataque=5, jefe=False):
    return {"nombre": nombre, "vida": vida, "ataque": ataque, "jefe": jefe}


print(crear_enemigo("slime"))                       # usa los valores por defecto
print(crear_enemigo("orco", 45, 8))                 # por posicion
print(crear_enemigo("ogro", jefe=True, vida=90))    # por nombre: el orden no importa


# Solo por nombre: los parametros despues de * se TIENEN que nombrar
def comprar(objeto, *, cantidad, precio_unitario):
    return cantidad * precio_unitario


print("total:", comprar("poción", cantidad=3, precio_unitario=8))
# comprar("poción", 3, 8)   -> TypeError: obliga a escribir cantidad= y precio_unitario=


# =========================================================
# Devolver varios valores (en realidad, una tupla)
# =========================================================
def mover(x, y, dx, dy):
    return x + dx, y + dy


nx, ny = mover(3, 4, 1, -1)          # desempaquetado (06)
print("nueva posición:", nx, ny)


# =========================================================
# *args y **kwargs: cantidad variable de argumentos
# =========================================================
def danio_total(*golpes):            # golpes llega como TUPLA
    return sum(golpes)


print("combo:", danio_total(5, 8, 3, 10))


def describir(nombre, **atributos):  # atributos llega como DICCIONARIO
    print(f"{nombre}:")
    for clave, valor in atributos.items():
        print(f"  {clave} = {valor}")


describir("Sila", clase="maga", nivel=4, hechizo="rayo")

# Al LLAMAR, * y ** hacen lo contrario: desarman una lista o un dict en argumentos
golpes = [2, 2, 6]
print("combo:", danio_total(*golpes))
stats = {"vida": 60, "ataque": 9}
print(crear_enemigo("troll", **stats))


# =========================================================
# Docstrings: la documentacion de la funcion
# =========================================================
def curar(vida, cantidad, vida_maxima=100):
    """Cura 'cantidad' puntos sin pasarse de la vida maxima.

    Recibe la vida actual y devuelve la vida nueva.
    """
    return min(vida + cantidad, vida_maxima)


print("curada:", curar(85, 30))
print("docstring:", curar.__doc__.splitlines()[0])     # help(curar) la muestra entera


# =========================================================
# Pasar datos a una funcion: recibe una etiqueta al MISMO objeto (08)
# =========================================================
def agregar_botin(mochila, objeto):
    mochila.append(objeto)           # MODIFICA la lista que le pasaron


def reiniciar(mochila):
    mochila = []                     # REASIGNA solo la etiqueta local: afuera no cambia nada


mochila_mia = ["antorcha"]
agregar_botin(mochila_mia, "gema")
reiniciar(mochila_mia)
print("mochila de Mia:", mochila_mia)


# =========================================================
# La trampa del valor por defecto mutable
# =========================================================
# El valor por defecto se crea UNA sola vez, cuando se define la funcion.
def mal_agregar(objeto, mochila=[]):     # NO hagas esto
    mochila.append(objeto)
    return mochila


print(mal_agregar("poción"))             # ['poción']
print(mal_agregar("llave"))              # ['poción', 'llave']  <- ¡la misma lista!


def bien_agregar(objeto, mochila=None):  # la forma correcta
    if mochila is None:
        mochila = []
    mochila.append(objeto)
    return mochila


print(bien_agregar("poción"))            # ['poción']
print(bien_agregar("llave"))             # ['llave']


# =========================================================
# Dividir un programa en funciones chicas
# =========================================================
def tirar_iniciativa(nombre, agilidad):
    return agilidad * 2 + len(nombre)


def ordenar_turnos(personajes):
    """Recibe [(nombre, agilidad), ...] y devuelve los nombres en orden de turno."""
    con_iniciativa = [(tirar_iniciativa(n, a), n) for n, a in personajes]
    return [nombre for iniciativa, nombre in sorted(con_iniciativa, reverse=True)]


def mostrar_turnos(orden):
    for i, nombre in enumerate(orden, start=1):
        print(f"  turno {i}: {nombre}")


compania = [("Mia", 7), ("Tilo", 4), ("Sila", 6), ("Baldo", 9)]
mostrar_turnos(ordenar_turnos(compania))
```

### Salida esperada

```
¡Bienvenida al Valle!
¡Bienvenida al Valle!
golpe: 7
golpe débil: 1
¡Bienvenida al Valle!
saludar() devolvió: None
{'nombre': 'slime', 'vida': 30, 'ataque': 5, 'jefe': False}
{'nombre': 'orco', 'vida': 45, 'ataque': 8, 'jefe': False}
{'nombre': 'ogro', 'vida': 90, 'ataque': 5, 'jefe': True}
total: 24
nueva posición: 4 3
combo: 26
Sila:
  clase = maga
  nivel = 4
  hechizo = rayo
combo: 10
{'nombre': 'troll', 'vida': 60, 'ataque': 9, 'jefe': False}
curada: 100
docstring: Cura 'cantidad' puntos sin pasarse de la vida maxima.
mochila de Mia: ['antorcha', 'gema']
['poción']
['poción', 'llave']
['poción']
['llave']
  turno 1: Baldo
  turno 2: Mia
  turno 3: Sila
  turno 4: Tilo
```

### ¿Para qué sirve?

Las funciones son la forma de no repetirse y de dividir un problema grande en partes chicas que se prueban por separado: `calcular_iva(precio)`, `validar_dni(texto)`, `enviar_correo(destino, mensaje)`. Todo sistema real es un montón de funciones que se llaman entre sí; las bibliotecas que vas a usar (para web, datos o juegos) son colecciones de funciones que escribió otra persona.

### Errores habituales

**Goblin: faltan argumentos**
(`TypeError: f() missing 1 required positional argument: 'b'`).

**Goblin: argumentos de más o por posición cuando van por nombre**
(`TypeError: comprar() takes 1 positional argument but 3 were given`).

**Esqueleto: usar afuera una variable que se creó adentro de la función**
(`NameError: name 'x' is not defined`). Lo que se crea en una función es
**local** (se ve a fondo en 10): para usarlo afuera, **devolvelo** con `return`.

**Ogros (corre, pero hace otra cosa):**
- **Olvidar el `return`**: la función calcula todo, pero devuelve `None`.
- **Imprimir en lugar de devolver**: `print(resultado)` adentro de la función no
  permite usar el resultado afuera.
- **Olvidar los paréntesis**: `saludar` (sin `()`) no llama a la función.
- **El valor por defecto mutable** (`mochila=[]`).
- **Modificar sin querer** una lista o un diccionario que recibió la función.

### Micro-misión R01-N08-P1 · El hechizo con nombre

```meta
lugar: Las Terrazas de las Funciones
personajes: Mia, Gheco, Tilo, Ofidia
carta: def | def nombre(): define · nombre() la llama · se escribe UNA vez y se usa muchas
recompensa: xp 10, oro 10
```

#### Escena
Llegás a las Terrazas con Tilo colgado de tu hombro. {mentor} los espera junto a una cascada.
—Cansada de escribir runa por runa el mismo hechizo, ¿no? Escribilo **una vez**, ponele **nombre** y llamalo cuando quieras.

#### Gheco sugiere
Una **función** es un bloque de código con nombre, que escribís una vez y usás todas las veces que quieras:

```python
def saludar():
    print("¡Hola!")

saludar()
saludar()
```

`def` la **define**: le pone nombre y guarda el bloque (las líneas con sangría). No hace nada hasta que la **llamás** escribiendo su nombre con paréntesis. Este ejemplo saluda dos veces.

#### Desafío
Definí `curar` y llamala dos veces.

#### Pasos
1. Buscá el `___` del primer renglón.
2. Cambialo por `def curar():` (con los dos puntos al final).
3. La línea de abajo ya está corrida 4 espacios: eso la mete adentro de la función.
4. Tocá **Ejecutar**. Tiene que salir la frase dos veces.

#### Código inicial
```python
___
    print("Una luz verde cierra un raspón.")

curar()
curar()
```

#### Salida esperada
```
Una luz verde cierra un raspón.
Una luz verde cierra un raspón.
```

#### Solución
```python
def curar():
    print("Una luz verde cierra un raspón.")

curar()
curar()
```

#### Al superarla
Dos raspones de Tilo se cierran. —Me quedan como diez —se queja, pero se le escapa una sonrisa.

#### Imagen
- Terrazas verdes escalonadas con cascadas; Ofidia, de pie junto al agua, serena.
- Mia apoya la mano en el brazo de Tilo: una luz verde sale de su pergamino.
- Gheco hace de enfermero con una venda en la cola.

### Micro-misión R01-N08-P2 · A quién y cuánto

```meta
lugar: Las Terrazas de las Funciones
personajes: Mia, Gheco, Tilo, Ofidia
carta: Parámetros | def curar(nombre, puntos): · se llama con curar("Tilo", 5) · cada llamada, sus valores
recompensa: xp 10, oro 10
```

#### Escena
—Un hechizo que siempre hace lo mismo sirve poco —dice {mentor}—. Decile **a quién** curar y **cuánto**.

#### Gheco sugiere
Entre los paréntesis de `def` van los **parámetros**: nombres que reciben los datos que le pasás al llamar.

```python
def saludar(nombre, veces):
    print(f"¡Hola, {nombre}!" * veces)

saludar("Ana", 2)
```

Al llamar, los valores se reparten en orden: `nombre` recibe `"Ana"` y `veces` recibe `2`.

#### Desafío
Agregá los parámetros y curá a Tilo con 5 y a Gheco con 1.

#### Pasos
1. Buscá `def curar(___):`.
2. Cambiá `___` por `nombre, puntos` (los dos datos que recibe).
3. Tocá **Ejecutar**. Tienen que salir Tilo con 5 y Gheco con 1.

#### Código inicial
```python
def curar(___):
    print(f"{nombre} recupera {puntos} de vida.")

curar("Tilo", 5)
curar("Gheco", 1)
```

#### Salida esperada
```
Tilo recupera 5 de vida.
Gheco recupera 1 de vida.
```

#### Solución
```python
def curar(nombre, puntos):
    print(f"{nombre} recupera {puntos} de vida.")

curar("Tilo", 5)
curar("Gheco", 1)
```

#### Al superarla
—¿Y a mí por qué? —pregunta Gheco. —Por las dudas —contesta Tilo.

#### Imagen
- Dos haces de luz verde salen del pergamino: uno grande hacia Tilo, uno chiquito hacia Gheco.
- Ofidia observa, con las serpientes de su corona atentas.

### Micro-misión R01-N08-P3 · El hechizo que devuelve

```meta
lugar: Las Terrazas de las Funciones
personajes: Mia, Gheco, Tilo, Ofidia
carta: return | return valor devuelve un resultado · sin return, la función devuelve None
recompensa: xp 15, oro 15
```

#### Escena
—Mostrar no alcanza —dice {mentor}—. Quiero que el hechizo me **dé** la vida nueva, para anotarla.

#### Gheco sugiere
`return` hace que la función **devuelva** un valor a quien la llamó, y ahí termina:

```python
def doble(n):
    return n * 2

resultado = doble(7)   # 14
```

No es lo mismo que `print`: `print` solo **muestra** en pantalla; `return` **entrega** el valor para que lo guardes o lo uses. Sin `return`, la función devuelve `None`.

#### Desafío
Hacé que `curar` devuelva la vida nueva.

#### Pasos
1. Adentro de la función hay un `___`.
2. Cambialo por `return vida + puntos`.
3. Tocá **Ejecutar**. Tiene que salir `Tilo tiene 14 de vida.`

#### Código inicial
```python
def curar(vida, puntos):
    ___

vida_tilo = 4
vida_tilo = curar(vida_tilo, 10)
print(f"Tilo tiene {vida_tilo} de vida.")
```

#### Salida esperada
```
Tilo tiene 14 de vida.
```

#### Solución
```python
def curar(vida, puntos):
    return vida + puntos

vida_tilo = 4
vida_tilo = curar(vida_tilo, 10)
print(f"Tilo tiene {vida_tilo} de vida.")
```

#### Al superarla
Tilo se para solo, por primera vez desde la cueva. Sin `return`, el pergamino había dicho «Tilo tiene None de vida», y Gheco casi se desmaya.

#### Imagen
- Tilo de pie por sus propios medios, con la pértiga.
- Sobre el pergamino, un número que vuelve volando hacia Mia como una flecha de luz: `return 14`.

### Micro-misión R01-N08-P4 · Por defecto, una poción chica

```meta
lugar: Las Terrazas de las Funciones
personajes: Mia, Gheco, Tilo, Ofidia
carta: Valores por defecto | def f(x, y=10): · f(1) usa 10 · f(1, y=25) por nombre
recompensa: xp 10, oro 10
```

#### Escena
—Casi siempre curás 10 —observa Gheco—. ¿Y si el 10 viniera solo, y solo lo decís cuando es otra cosa?

#### Gheco sugiere
Un parámetro puede tener un valor **por defecto**: el que usa si no se lo pasás.

```python
def saludar(nombre, saludo="Hola"):
    print(f"{saludo}, {nombre}")

saludar("Ana")                  # Hola, Ana
saludar("Ana", saludo="Chau")   # Chau, Ana
```

Al llamar, podés nombrar el dato (`saludo="Chau"`): se lee mejor.

#### Desafío
Poné 10 por defecto y usá el nombre en la segunda llamada.

#### Pasos
1. Hay dos `___`.
2. El primero, pegado a `puntos`: `=10`. Queda `def curar(vida, puntos=10):`
3. El segundo, en la última línea: `puntos=25`. Queda `curar(4, puntos=25)`.
4. Tocá **Ejecutar**. Tienen que salir 14 y 29.

#### Código inicial
```python
def curar(vida, puntos___):
    return vida + puntos

print(curar(4))
print(curar(4, ___))
```

#### Salida esperada
```
14
29
```

#### Solución
```python
def curar(vida, puntos=10):
    return vida + puntos

print(curar(4))
print(curar(4, puntos=25))
```

#### Al superarla
{mentor} asiente. —Ya escribís hechizos como los del Valle. Subamos.

#### Imagen
- Ofidia sube por una escalera de piedra entre cascadas; Mia, Tilo y Gheco la siguen.
- En el aire, dos frascos de poción: uno chico (10) y uno grande (25).

### Micro-misión R01-N08-P5 · Dos resultados

```meta
lugar: Las Terrazas de las Funciones
personajes: Mia, Gheco, Tilo, Ofidia
carta: Devolver varios | return a, b devuelve una tupla · se desempaqueta: x, y = f()
recompensa: xp 10, oro 10
```

#### Escena
En el segundo nivel, una fuente revisa a quien bebe y dice dos cosas: cuánta vida tiene y si está **en peligro** (menos de 10).

#### Gheco sugiere
Una función puede devolver varios valores separados por coma: `return a, b`. Llegan juntos en una tupla, y los desempaquetás en dos variables:

```python
def dividir(a, b):
    return a // b, a % b

cociente, resto = dividir(17, 5)
```

#### Desafío
Devolvé los dos valores.

#### Pasos
1. Buscá `return ___`.
2. Cambiá `___` por `vida, vida < 10`: devuelve dos cosas separadas por coma.
3. Tocá **Ejecutar**. Tiene que salir `¿En peligro? True`.

#### Código inicial
```python
def revisar(vida):
    return ___

v, peligro = revisar(7)
print(f"Vida {v}. ¿En peligro? {peligro}")
```

#### Salida esperada
```
Vida 7. ¿En peligro? True
```

#### Solución
```python
def revisar(vida):
    return vida, vida < 10

v, peligro = revisar(7)
print(f"Vida {v}. ¿En peligro? {peligro}")
```

#### Al superarla
Tilo bebe. La fuente dice 14 y «no». Él insiste en que se siente en peligro igual.

#### Imagen
- Una fuente de piedra con forma de serpiente que muestra dos números de luz sobre el agua.
- Tilo bebiendo con las manos; Gheco controlando el resultado.

### Micro-misión R01-N08-P6 · Tantas pociones como quieras

```meta
lugar: Las Terrazas de las Funciones
personajes: Mia, Gheco, Tilo, Ofidia
carta: *args | def f(*valores): recibe cualquier cantidad · adentro, valores es una tupla
recompensa: xp 15, oro 15
```

#### Escena
—¿Y si quiero tomar dos pociones? ¿Y tres? —pregunta Tilo—. ¿Hay que escribir un hechizo para cada cantidad?

#### Gheco sugiere
Con un `*` antes del parámetro, la función acepta **cualquier cantidad** de valores:

```python
def sumar(*numeros):
    ...

sumar(1)
sumar(1, 2, 3)
```

Adentro, `numeros` es una tupla con todos los que llegaron, y la podés recorrer con un `for`.

#### Desafío
Completá el parámetro y el total.

#### Pasos
1. Buscá `def tomar(___):`.
2. Cambiá `___` por `*pociones`: el asterisco junta todos los valores que le pasen.
3. Tocá **Ejecutar**. Tienen que salir 10 y 40.

#### Código inicial
```python
def tomar(___):
    total = 0
    for p in pociones:
        total += p
    return total

print(tomar(10))
print(tomar(10, 25, 5))
```

#### Salida esperada
```
10
40
```

#### Solución
```python
def tomar(*pociones):
    total = 0
    for p in pociones:
        total += p
    return total

print(tomar(10))
print(tomar(10, 25, 5))
```

#### Al superarla
—Tres juntas no —advierte {mentor}—. Dan hipo de magia. —Tilo ya las tomó.

#### Imagen
- Tilo con tres frascos vacíos y un hipo que suelta burbujas verdes.
- Ofidia se tapa la boca para no reírse.

### Micro-misión R01-N08-P7 · La bolsa que nadie vació

```meta
lugar: Las Terrazas de las Funciones
personajes: Mia, Gheco, Tilo, Ofidia
carta: Default mutable | NUNCA def f(x, bolsa=[]) · usar bolsa=None y adentro: if bolsa is None: bolsa = []
recompensa: xp 15, oro 20
item: Poción de Curación x3
```

#### Escena
{mentor} te da su hechizo para armar bolsas de pociones. Lo usás para Tilo y después para Gheco… y **la bolsa de Gheco aparece con la poción de Tilo adentro**.
—Ah —dice {mentor}—. La trampa más vieja del Valle.

#### Gheco sugiere
Una trampa famosa: el valor por defecto se crea **una sola vez**, cuando se define la función, no en cada llamada. Si es una lista, **todas las llamadas comparten la misma**, y se va llenando.

La solución: poné `None` por defecto, y adentro creá la lista nueva si llegó `None`:

```python
def agregar(x, lista=None):
    if lista is None:
        lista = []
```

#### Desafío
Arreglá la función para que cada bolsa sea nueva.

#### Pasos
1. En el `def`, cambiá `bolsa=[]` por `bolsa=None`.
2. Abajo del `def`, agregá: `if bolsa is None:` y, corrida 4 espacios más, `bolsa = []`.
3. Así cada llamada arma una bolsa nueva.
4. Tocá **Ejecutar**. Tienen que salir `['vida']` y `['maná']`.

#### Código inicial
```python
def armar_bolsa(pocion, bolsa=[]):
    bolsa.append(pocion)
    return bolsa

print(armar_bolsa("vida"))
print(armar_bolsa("maná"))
```

#### Salida esperada
```
['vida']
['maná']
```

#### Solución
```python
def armar_bolsa(pocion, bolsa=None):
    if bolsa is None:
        bolsa = []
    bolsa.append(pocion)
    return bolsa

print(armar_bolsa("vida"))
print(armar_bolsa("maná"))
```

#### Al superarla
Cada uno con su bolsa, y en cada bolsa **pociones de curación** de verdad. Tilo, curado, salta en una pierna para demostrarlo.
{mentor} señala hacia arriba, donde las terrazas se meten en la montaña. —Ahí hay una cueva donde las palabras solo existen adentro. Cuidado con lo que gritan.

#### Imagen
- Dos bolsas de cuero, cada una con su poción brillante; un hilo de luz que las unía se corta.
- Tilo saltando en una pierna, curado.
- Ofidia señala hacia la boca de una cueva en lo alto de las terrazas.

### Micro-misión R01-N08-P8 · La bolsa de dados

```meta
lugar: Las Terrazas de las Funciones
personajes: Mia, Gheco, Tilo
recompensa: xp 10, monedas 4
antes: R01-N08-M1
```

#### Escena
En una terraza, unos aprendices juegan a los dados y se pelean porque cada uno tira distinto.
—Hagan una sola función para tirar —les dice Tilo—. Que se pueda pedir la cantidad de dados y, si quieren, las caras.

#### Gheco sugiere
`tirar(cantidad, caras=6)`: si no le decís las caras, son 6. Adentro, un `for` de `cantidad` vueltas que va sumando `random.randint(1, caras)`, y al final `return` de la suma.

Cuando no vas a usar el número de vuelta, se suele llamar `_`: `for _ in range(cantidad):`.

`random.seed(10)` al principio hace que salga siempre igual.

#### Desafío
Escribí `tirar(cantidad, caras=6)`, que tire `cantidad`
dados de `caras` lados y devuelva la suma. Probá `tirar(3)` y
`tirar(2, caras=20)` con `random.seed(10)`.

**Para superarla:**
- Define `tirar(cantidad, caras=6)` y devuelve la suma con `return`.
- Prueba `tirar(3)` y `tirar(2, caras=20)` con `random.seed(10)`.

#### Pasos
1. Debajo del `import`, borrá el comentario. Escribí `def tirar(cantidad, caras=6):`
2. Adentro: `total = 0`, `for _ in range(cantidad):` → `total += random.randint(1, caras)`, y `return total`.
3. Afuera de la función: `random.seed(10)`.
4. Probá: `print("3 dados de 6:", tirar(3))`, `print("2 dados de 20:", tirar(2, caras=20))` y `print("1 dado de 4:", tirar(1, 4))`.
5. Tocá **Ejecutar**. Tienen que salir 10, 35 y 1.

#### Código inicial
```python
import random

# Escribí tu programa acá
```

#### Salida esperada
```
3 dados de 6: 10
2 dados de 20: 35
1 dado de 4: 1
```

#### Solución
```python
"""Mision 1 - La bolsa de dados."""

import random


def tirar(cantidad, caras=6):
    """Tira 'cantidad' dados de 'caras' lados y devuelve la suma."""
    total = 0
    for _ in range(cantidad):
        total += random.randint(1, caras)
    return total


random.seed(10)
print("3 dados de 6:", tirar(3))
print("2 dados de 20:", tirar(2, caras=20))
print("1 dado de 4:", tirar(1, 4))
```

#### Al superarla
Los aprendices usan tu función y se terminan las peleas. Ahora se pelean por quién tiene más suerte.

#### Imagen
- Una terraza de piedra en la ladera, con jardines escalonados y aprendices sentados en ronda.
- Dados de colores sobre una manta; Tilo hace de juez; Mia y Gheco miran rodar un dado de veinte caras.

### Micro-misión R01-N08-P9 · Formar la compañía

```meta
lugar: Las Terrazas de las Funciones
personajes: Mia, Gheco, Tilo
recompensa: xp 10, monedas 4
antes: R01-N08-M2
```

#### Escena
{mentor} te pide una función para anotar compañías: que reciba todos los nombres que le den, uno o diez, y arme una ficha por cada uno con la vida inicial.
—¿Y si no le dan ninguno? —pregunta Tilo.
—Que no explote. Eso también es una respuesta.

#### Gheco sugiere
`*nombres` junta todos los argumentos sueltos en una tupla. `vida=100` va **después**, y para cambiarla hay que nombrarla al llamar: `crear_compania("Mia", vida=80)`.

Con una *comprehension* armás un diccionario por cada nombre. Si no llega ningún nombre, la tupla está vacía y la lista queda vacía.

#### Desafío
Escribí `crear_compania(*nombres, vida=100)`, que
devuelva una lista de diccionarios, uno por nombre. ¿Qué devuelve si no le
pasás nombres?

**Para superarla:**
- Define `crear_compania(*nombres, vida=100)`.
- Devuelve una lista de diccionarios, uno por nombre.
- Muestra qué devuelve sin nombres (una lista vacía).

#### Pasos
1. Borrá el comentario. Escribí `def crear_compania(*nombres, vida=100):`
2. Adentro, una sola línea: `return [{"nombre": nombre, "vida": vida} for nombre in nombres]`
3. Probá: `print(crear_compania("Mia", "Tilo", "Sila"))`
4. `print(crear_compania("Baldo", vida=70))`
5. Y sin nombres: `print(crear_compania())`
6. Tocá **Ejecutar**. La última línea tiene que ser `[]`.

#### Código inicial
```python
# Escribí tu programa acá
```

#### Salida esperada
```
[{'nombre': 'Mia', 'vida': 100}, {'nombre': 'Tilo', 'vida': 100}, {'nombre': 'Sila', 'vida': 100}]
[{'nombre': 'Baldo', 'vida': 70}]
[]
```

#### Solución
```python
"""Mision 2 - Formar la compania."""


def crear_compania(*nombres, vida=100):
    """Devuelve una lista con un personaje (dict) por cada nombre."""
    return [{"nombre": nombre, "vida": vida} for nombre in nombres]


print(crear_compania("Mia", "Tilo", "Sila"))
print(crear_compania("Baldo", vida=70))
print(crear_compania())                 # sin nombres: lista vacia
```

#### Al superarla
Tu función arma compañías de cualquier tamaño, y la vacía también, sin quejarse.
—Una compañía de nadie —dice Tilo—. Qué triste.

#### Imagen
- Una mesa de piedra en las Terrazas con fichas de pergamino apiladas en fila.
- Tilo cuenta fichas con el dedo; Mia escribe; Gheco sostiene una ficha en blanco con cara de pena.

### Micro-misión R01-N08-P10 · La bendición del templo

```meta
lugar: Las Terrazas de las Funciones
personajes: Mia, Gheco, Tilo
recompensa: xp 10, monedas 4
antes: R01-N08-M3
```

#### Escena
En el templo de la última terraza, los monjes dan bendiciones que suben las estadísticas. Pero el monje viejo se equivoca: le cambia los números al héroe para siempre.
—La bendición tiene que dar un héroe **nuevo** —dice Gheco—. El de antes, que quede igual.

#### Gheco sugiere
`**cambios` (dos asteriscos) junta los argumentos **con nombre** en un diccionario: `aplicar_buff(stats, fuerza=2, vida=10)` llega como `{"fuerza": 2, "vida": 10}`.

Para no tocar el original, empezá con una copia: `nuevo = dict(stats)`. Después, por cada cambio, sumá con `nuevo.get(clave, 0) + valor` (si la clave no estaba, arranca en 0).

#### Desafío
Escribí `aplicar_buff(stats, **cambios)`, que sume
cada valor de `cambios` a la estadística correspondiente y **devuelva un
diccionario nuevo** sin modificar el original. Si la estadística no existía,
empieza en 0.

**Para superarla:**
- Define `aplicar_buff(stats, **cambios)`.
- Devuelve un diccionario **nuevo** y el original queda igual.
- Una estadística que no existía empieza en 0.

#### Pasos
1. Borrá el comentario. Escribí `def aplicar_buff(stats, **cambios):`
2. Adentro: `nuevos = stats.copy()` (así no tocás el original).
3. `for clave, extra in cambios.items():` → `nuevos[clave] = nuevos.get(clave, 0) + extra`
4. `return nuevos`
5. Afuera: `mia = {"vida": 80, "ataque": 12, "defensa": 4}` y `bendecida = aplicar_buff(mia, ataque=5, defensa=2, suerte=1)`.
6. Mostrá `print("original:", mia)` y `print("bendecida:", bendecida)`.
7. Tocá **Ejecutar** y compará.

#### Código inicial
```python
# Escribí tu programa acá
```

#### Salida esperada
```
original: {'vida': 80, 'ataque': 12, 'defensa': 4}
bendecida: {'vida': 80, 'ataque': 17, 'defensa': 6, 'suerte': 1}
```

#### Solución
```python
"""Mision 3 - La bendicion del templo (aplicar un buff).

Devuelve un diccionario NUEVO: el original no se modifica (ver 08).
"""


def aplicar_buff(stats, **cambios):
    nuevos = stats.copy()                # copia: no tocamos el dict que nos pasaron
    for clave, extra in cambios.items():
        nuevos[clave] = nuevos.get(clave, 0) + extra
    return nuevos


mia = {"vida": 80, "ataque": 12, "defensa": 4}
bendecida = aplicar_buff(mia, ataque=5, defensa=2, suerte=1)
print("original:", mia)
print("bendecida:", bendecida)
```

#### Al superarla
Tilo sale del templo con la fuerza bendecida y la ficha vieja intacta, por si acaso.
—Me siento nuevo —dice. Y es literal.

#### Imagen
- Un templo chiquito de piedra blanca en lo alto de las Terrazas, con velas y una campana.
- Un monje anciano levanta las manos sobre Tilo, que brilla con una luz dorada; Mia y Gheco miran desde la puerta.

### Encargo R01-N08-E1 · El precio del mercado

```meta
entrega: codigo
monedas: 1
xp: 15
```

#### Consigna

El mercado necesita `precio_final(precio, *, descuento=0.0, iva=0.21)`: primero
aplica el descuento y después el IVA, redondeando a 2 decimales. `descuento` e
`iva` se pasan **solo por nombre** para no confundirlos. Documentala con un
docstring. Con $1000 da `1210.0`; con 10 % de descuento, `1089.0`.

#### Criterio de aprobación

- `descuento` e `iva` son solo por nombre (el `*` en la firma).
- Aplica primero el descuento y después el IVA, redondeando a 2 decimales.
- Tiene docstring. Con $1000 da 1210.0 y con 10 % de descuento, 1089.0.

#### Salida esperada

```
1210.0
1089.0
994.5
Aplica primero el descuento y despues el IVA.
```

#### Solución de referencia

```python
"""Encargo del Gremio - El precio final en el mercado."""


def precio_final(precio, *, descuento=0.0, iva=0.21):
    """Aplica primero el descuento y despues el IVA.

    descuento e iva van como fraccion: 0.10 = 10 %.
    Se tienen que pasar por nombre para no confundirlos.
    """
    con_descuento = precio * (1 - descuento)
    return round(con_descuento * (1 + iva), 2)


print(precio_final(1000))
print(precio_final(1000, descuento=0.10))
print(precio_final(1000, descuento=0.10, iva=0.105))
print(precio_final.__doc__.splitlines()[0])
```

### Prueba del sello

#### ¿Qué devuelve una función que no tiene `return`?

`None`.

#### ¿Qué diferencia hay entre un parámetro y un argumento?

El **parámetro** es el nombre en la definición (`def curar(vida)`); el **argumento** es el valor que se pasa al llamarla (`curar(30)`).

#### En `def f(a, *args, b=1, **kwargs)`, ¿qué llega en `args` y qué en `kwargs`?

En `args`, una **tupla** con los argumentos posicionales que sobran; en `kwargs`, un **diccionario** con los argumentos por nombre que no tienen parámetro propio.

#### ¿Para qué sirve el `*` solo en `def comprar(objeto, *, cantidad)`?

Obliga a pasar `cantidad` **por nombre**: `comprar("poción", cantidad=2)`.

#### Si una función hace `lista.append(x)` sobre la lista que recibió, ¿se ve el

Con `append`, sí: modifica la misma lista que tiene quien llamó. Con `lista = []`, no: solo cambia el nombre local, la lista de afuera queda igual.

#### ¿Por qué no se usa `[]` como valor por defecto?

Porque el valor por defecto se crea **una sola vez**, al definir la función, y todas las llamadas comparten esa misma lista. Se usa `None` y se crea la lista adentro.

### Soluciones (docente)

Material original: `17-Python/09-Funciones` (soluciones completas en `soluciones/`).

## R01-N09 · Alcance, funciones como objetos y recursión

```meta
tipo: tema
padre: R01-N08
precio: 10
criatura: esqueleto
temas: prog.alcance, prog.recursion, func.lambdas, func.orden-superior
```

### Crónica

Más arriba, en las Terrazas, está **la Cueva de los Ecos**: cada palabra que se pronuncia adentro de una cámara **solo existe en esa cámara**. Mia descubre que sus conjuros se pueden guardar en el grimorio y pasar de mano en mano, como cualquier otro objeto. Y Tilo encuentra un cofre que tiene cofres adentro, que a su vez tienen más cofres…

—Para abrirlos todos —dice Gheco—, hace falta un conjuro que se invoque **a sí mismo**.

### Objetivos

Saber dónde existe cada variable (alcance), usar funciones como valores
(guardarlas, pasarlas, devolverlas), escribir `lambda` para criterios de orden
y resolver problemas con recursión.

### Antes de empezar

- Funciones: parámetros, `return`, docstrings (09).
- Listas anidadas y diccionarios (06, 07).
- Referencias (08): las funciones también son objetos con etiquetas.

### Explicación

#### Alcance (*scope*): dónde existe cada nombre
Cuando usás un nombre, Python lo busca en este orden (**LEGB**):
1. **L**ocal: dentro de la función actual.
2. **E**nvolvente (*enclosing*): en la función que contiene a la actual, si hay una.
3. **G**lobal: en el archivo, afuera de toda función.
4. **B**uilt-in: lo que trae Python (`print`, `len`, `max`…).

Reglas prácticas:
- Una variable creada **adentro** de una función es **local**: nace cuando se
  llama a la función y desaparece cuando termina.
- Una función puede **leer** variables globales sin hacer nada especial.
- Si una función **asigna** un nombre, ese nombre es **local** en toda la función,
  aunque exista una global con el mismo nombre. Por eso `n += 1` sobre una global
  da `UnboundLocalError`.
- **`global x`** permite reasignar una variable global. Casi siempre es mejor
  **recibir el valor por parámetro y devolver el nuevo**: el código queda más
  claro y más fácil de probar.
- **`nonlocal x`** permite reasignar una variable de la función envolvente.
- **Cuidado con tapar nombres de Python**: `max = 10` hace que `max(...)` deje de
  funcionar en ese archivo. No uses `list`, `dict`, `max`, `sum`, `input` ni
  `id` como nombres de variables.

#### Las funciones son objetos
`def fuego(...)` crea un objeto función y le pega la etiqueta `fuego`. Por eso:
- Se puede asignar: `hechizo = fuego` (sin paréntesis) y después `hechizo("orco")`.
- Se puede guardar en listas y diccionarios: un **grimorio**
  `{"fuego": fuego, "rayo": rayo}` reemplaza una cadena larga de `if`/`elif`.
- Se puede **pasar como argumento**: `lanzar_a_todos(rayo, objetivos)`.
- Se puede **devolver** desde otra función: `crear_contador_de_golpes()` devuelve
  la función `golpear`, que además **recuerda** la variable `total` de la función
  que la creó. Eso se llama **closure** y es la base de los decoradores (23).

`fuego` es la función; `fuego("orco")` es **llamarla** y obtener su resultado.

#### `lambda`
Una función chica, sin nombre, de **una sola expresión**:
`lambda p: p["vida"]` equivale a `def f(p): return p["vida"]`.
Su uso típico es el parámetro `key=` de `sorted`, `min` y `max`, que recibe **una
función que dice por qué valor comparar**:
```python
sorted(compania, key=lambda p: p["vida"], reverse=True)
sorted(compania, key=lambda p: (-p["nivel"], p["nombre"]))   # dos criterios
max(compania, key=lambda p: p["vida"])
```
Si la lógica necesita más de una expresión, o se va a reutilizar, escribí un
`def` con nombre. Guardar una lambda en una variable (`doble = lambda x: ...`)
funciona, pero la guía de estilo prefiere `def` (se ve en 28).

#### Recursión
Una función **recursiva** se llama a sí misma con un problema **más chico**.
Siempre tiene dos partes:
1. **Caso base**: el problema es tan chico que se resuelve directo, **sin**
   llamarse de nuevo (`n == 0`, casilla que es pared, cofre vacío).
2. **Caso recursivo**: se llama a sí misma con un problema que se **acerca** al
   caso base (`n - 1`, la casilla vecina, el cofre de adentro).

Brilla con estructuras **anidadas o ramificadas**: cofres dentro de cofres,
carpetas dentro de carpetas, mapas (*flood fill*: explorar todo lo conectado),
árboles de decisiones (la IA de 41).

Cada llamada ocupa memoria hasta que termina. Python limita la profundidad
(`sys.getrecursionlimit()`, normalmente 1000): pasarse da `RecursionError`. Para
repetir algo miles de veces seguidas, un bucle es mejor.

### Código de ejemplo

```python
"""10 - Alcance, funciones como objetos y recursion.

1. Alcance: DONDE existe cada nombre (local, de la funcion que envuelve,
   global, o de Python).
2. Las funciones son valores: se guardan, se pasan y se devuelven.
3. Recursion: una funcion que se llama a si misma para resolver un problema
   mas chico.
"""

# =========================================================
# 1. Alcance (scope): regla LEGB
#    Python busca un nombre en: Local -> Envolvente -> Global -> Built-in
# =========================================================
reino = "Valle de la Serpiente"          # GLOBAL: definido afuera de toda funcion


def presentarse():
    nombre = "Mia"                       # LOCAL: solo existe dentro de presentarse
    print(f"{nombre} del {reino}")        # 'reino' no es local: lo encuentra en global


presentarse()

# Una asignacion adentro de una funcion crea una variable LOCAL nueva,
# aunque exista una global con el mismo nombre (la "tapa").
nivel = 1


def subir_nivel_mal():
    nivel = 99                            # otra variable, local; la global no cambia
    return nivel


subir_nivel_mal()
print("nivel global:", nivel)

# 'global' permite REASIGNAR la variable global. Usalo poco: es mejor devolver valores.
enemigos_derrotados = 0


def registrar_victoria():
    global enemigos_derrotados
    enemigos_derrotados += 1


registrar_victoria()
registrar_victoria()
print("derrotados:", enemigos_derrotados)

# Mejor: sin global, recibir el valor y devolver el nuevo
def sumar_victoria(total):
    return total + 1


victorias = sumar_victoria(sumar_victoria(0))
print("victorias:", victorias)

# Built-in: print, len, max, sum... tambien son nombres. Se pueden TAPAR sin querer.
print("max de la lista:", max([3, 9, 4]))
# max = 10               <- a partir de aca, max(...) daria TypeError: 'int' object is not callable


# =========================================================
# Funciones dentro de funciones y 'nonlocal'
# =========================================================
def crear_contador_de_golpes():
    total = 0                             # variable de la funcion ENVOLVENTE

    def golpear(danio):
        nonlocal total                    # reasignar la variable de la funcion de afuera
        total += danio
        return total

    return golpear                        # devuelve LA FUNCION, sin llamarla


contar = crear_contador_de_golpes()
print("golpes acumulados:", contar(5), contar(8), contar(3))
# 'golpear' recuerda 'total' aunque crear_contador_de_golpes ya termino: eso es un CLOSURE (23)


# =========================================================
# 2. Las funciones son objetos: se guardan en variables...
# =========================================================
def bola_de_fuego(objetivo):
    return f"🔥 {objetivo} arde"


def rayo(objetivo):
    return f"⚡ {objetivo} queda aturdido"


def curacion(objetivo):
    return f"✨ {objetivo} recupera vida"


hechizo = bola_de_fuego                   # SIN parentesis: la funcion misma, no su resultado
print(hechizo("el orco"))

# ...en diccionarios (una "tabla de acciones", en lugar de muchos if/elif)
grimorio = {"fuego": bola_de_fuego, "rayo": rayo, "cura": curacion}
for palabra, objetivo in [("rayo", "el goblin"), ("cura", "Tilo"), ("fuego", "el slime")]:
    print(grimorio[palabra](objetivo))


# ...y se pasan como argumento a otras funciones
def lanzar_a_todos(hechizo, objetivos):
    return [hechizo(o) for o in objetivos]


print(lanzar_a_todos(rayo, ["orco", "ogro"]))

# =========================================================
# lambda: una funcion chica, sin nombre, de UNA expresion
# =========================================================
doble = lambda x: x * 2                   # igual que: def doble(x): return x * 2
print("doble de 21:", doble(21))

compania = [("Mia", 3, 90), ("Tilo", 5, 140), ("Sila", 4, 70)]   # (nombre, nivel, vida)
por_nivel = sorted(compania, key=lambda p: p[1])        # key: que valor usar para ordenar
print("por nivel:", [p[0] for p in por_nivel])
print("más vida:", max(compania, key=lambda p: p[2])[0])


# =========================================================
# 3. Recursion: la funcion se llama a si misma
# =========================================================
def cuenta_regresiva(n):
    if n == 0:                            # CASO BASE: aca se corta
        print("¡se abre el portal!")
        return
    print(n)
    cuenta_regresiva(n - 1)               # CASO RECURSIVO: un problema mas chico


cuenta_regresiva(3)


def factorial(n):
    """n! = n * (n-1) * ... * 1"""
    if n <= 1:
        return 1
    return n * factorial(n - 1)


print("5! =", factorial(5))


def contar_tesoros(cofre):
    """Un cofre puede tener monedas (int) y otros cofres (listas) adentro."""
    total = 0
    for cosa in cofre:
        if isinstance(cosa, list):
            total += contar_tesoros(cosa)     # abrir el cofre de adentro
        else:
            total += cosa
    return total


cofre_del_rey = [10, [5, 5, [20]], 3, [[1, 1], 50]]
print("tesoro total:", contar_tesoros(cofre_del_rey))

# Recursion sobre un mapa: explorar todas las casillas conectadas (flood fill)
cueva = [
    list("#########"),
    list("#..#....#"),
    list("#..#.##.#"),
    list("####.#..#"),
    list("#....#..#"),
    list("#########"),
]


def explorar(mapa, f, c):
    """Marca con '~' todas las casillas de piso alcanzables desde (f, c)."""
    if mapa[f][c] != ".":                 # pared o ya visitada: caso base
        return 0
    mapa[f][c] = "~"
    return 1 + (explorar(mapa, f + 1, c) + explorar(mapa, f - 1, c)
                + explorar(mapa, f, c + 1) + explorar(mapa, f, c - 1))


print("casillas de la cámara grande:", explorar(cueva, 1, 4))
for fila in cueva:
    print("".join(fila))

# Toda llamada ocupa memoria hasta que termina. Python pone un limite de profundidad:
import sys

print("límite de recursión:", sys.getrecursionlimit())
# factorial(5000)   -> RecursionError: maximum recursion depth exceeded
```

### Salida esperada

```
Mia del Valle de la Serpiente
nivel global: 1
derrotados: 2
victorias: 2
max de la lista: 9
golpes acumulados: 5 13 16
🔥 el orco arde
⚡ el goblin queda aturdido
✨ Tilo recupera vida
🔥 el slime arde
['⚡ orco queda aturdido', '⚡ ogro queda aturdido']
doble de 21: 42
por nivel: ['Mia', 'Sila', 'Tilo']
más vida: Tilo
3
2
1
¡se abre el portal!
5! = 120
tesoro total: 95
casillas de la cámara grande: 15
#########
#..#~~~~#
#..#~##~#
####~#~~#
#~~~~#~~#
#########
límite de recursión: 1000
```

### ¿Para qué sirve?

Pasar funciones como valores es lo que hace un botón en una app ("cuando lo toquen, llamá a esta función"), o `sorted(..., key=...)` para ordenar productos por precio. La recursión recorre estructuras que tienen cosas adentro de cosas: carpetas con subcarpetas, comentarios con respuestas, el menú de una página web, un árbol genealógico.

### Errores habituales

**Esqueleto: modificar una global sin `global`**:
```
UnboundLocalError: cannot access local variable 'n' where it is not associated with a value
```

**Goblin: tapar una función de Python** (`max = 10` y después `max([1, 2])`):
```
TypeError: 'int' object is not callable
```

**Recursión sin caso base, o que no se acerca a él**:
```
RecursionError: maximum recursion depth exceeded
```

**Ogros (corre, pero hace otra cosa):**
- Guardar `hechizo = fuego()` (con paréntesis): guardás el **resultado**, no la
  función.
- Asignar adentro de una función creyendo que cambia la global: se crea una
  local con el mismo nombre y la global queda igual.
- Un caso recursivo que **no devuelve** el resultado de la llamada
  (`factorial(n - 1)` sin `return n * ...`).

### Micro-misión R01-N09-P1 · Lo que se dice adentro

```meta
lugar: La Cueva de los Ecos
personajes: Mia, Gheco, Tilo
criatura: esqueleto
carta: Alcance local | lo que se crea dentro de una función solo existe ahí · para sacarlo: return
recompensa: xp 10, oro 10
```

#### Escena
Tilo grita «¡HOLA!» dentro de la primera cámara y el eco responde. Afuera, le pide al eco que repita… y aparece un **esqueleto**: un nombre sin cuerpo.

#### Gheco sugiere
Una variable creada **adentro** de una función es **local**: existe solo mientras la función corre, y afuera no se conoce (por eso da `NameError`).

Si necesitás el valor afuera, la función lo **devuelve** con `return`, y quien la llama lo guarda en una variable.

#### Desafío
Hacé que la cámara devuelva el eco y guardalo afuera.

#### Pasos
1. Adentro de `camara`, debajo de `eco = ...`, agregá `return eco` (corrido 4 espacios, igual que la línea de arriba).
2. Afuera, cambiá `camara()` por `eco = camara()`.
3. Tocá **Ejecutar**. Tiene que salir el eco.

#### Código inicial
```python
def camara():
    eco = "¡HOLA! ¡hola! hola…"

camara()
print(eco)
```

#### Salida esperada
```
¡HOLA! ¡hola! hola…
```

#### Solución
```python
def camara():
    eco = "¡HOLA! ¡hola! hola…"
    return eco

eco = camara()
print(eco)
```

#### Al superarla
El esqueleto se desarma en huesitos que se caen en las piedras. Tilo los junta de recuerdo; Gheco le dice que no.

#### Imagen
- Una cámara redonda de piedra con ondas de sonido visibles rebotando en las paredes.
- Afuera, un esqueleto torpe hecho de letras sueltas se desarma.
- Tilo con las manos llenas de huesitos; Gheco negando con la cabeza.

### Micro-misión R01-N09-P2 · El contador de la cueva

```meta
lugar: La Cueva de los Ecos
personajes: Mia, Gheco, Tilo
carta: global | para CAMBIAR una variable de afuera desde una función: global x · mejor: recibir y devolver
recompensa: xp 10, oro 10
```

#### Escena
Gheco quiere contar cuántas veces gritaron en la cueva. Escribe una función que suma 1… y el pergamino se queja.

#### Gheco sugiere
Si una función **asigna** una variable (con `=` o `+=`), Python la toma como local, aunque haya una con el mismo nombre afuera. Por eso `+=` da `UnboundLocalError`: intenta sumar a una local que todavía no tiene valor.

`global nombre` al principio de la función avisa que es la de afuera. Funciona, pero se usa poco: casi siempre es mejor recibir el valor como parámetro y devolverlo.

#### Desafío
Agregá la línea que falta.

#### Pasos
1. Adentro de `gritar`, antes de `gritos += 1`, agregá una línea: `global gritos`.
2. Tiene que quedar corrida 4 espacios, igual que la de abajo.
3. Tocá **Ejecutar**. Tiene que salir `Gritaron 2 veces`.

#### Código inicial
```python
gritos = 0

def gritar():
    gritos += 1

gritar()
gritar()
print(f"Gritaron {gritos} veces")
```

#### Salida esperada
```
Gritaron 2 veces
```

#### Solución
```python
gritos = 0

def gritar():
    global gritos
    gritos += 1

gritar()
gritar()
print(f"Gritaron {gritos} veces")
```

#### Al superarla
—Funciona —dice Gheco—, pero ahora la cueva entera sabe cuánto gritamos. Prefiero que los secretos queden en su cámara.

#### Imagen
- Gheco con un ábaco de piedra contando gritos; números de eco flotan.
- Tilo con las manos alrededor de la boca, gritando.

### Micro-misión R01-N09-P3 · El grimorio de conjuros

```meta
lugar: La Cueva de los Ecos
personajes: Mia, Gheco, Tilo
carta: Funciones como valores | se guardan en variables y diccionarios · acciones["luz"]() la llama
recompensa: xp 15, oro 15
```

#### Escena
En una cámara hay un atril con un libro: cada página tiene un nombre y, al decirlo, el conjuro se lanza solo. Mia se da cuenta de que **sus** hechizos también se pueden guardar así.

#### Gheco sugiere
En Python, una función es un valor más: se puede guardar en una variable o en un diccionario. Se guarda **sin paréntesis** (con paréntesis, la estarías llamando):

```python
acciones = {"saltar": saltar, "correr": correr}
acciones["saltar"]()   # ahora sí la llama
```

Es una tabla de acciones: reemplaza una cadena larga de `if`.

#### Desafío
Completá la tabla y llamá al conjuro que pide la orden.

#### Pasos
1. Hay tres `___`.
2. En el diccionario: `luz` y `calma`, sin comillas y sin paréntesis (la función misma).
3. En la última línea, cambiá `___` por `()`: los paréntesis la ejecutan.
4. Tocá **Ejecutar**. Tiene que salir `La cueva se ilumina.`

#### Código inicial
```python
def luz():
    print("La cueva se ilumina.")

def calma():
    print("Los ecos se callan.")

acciones = {"luz": ___, "calma": ___}
orden = "luz"
acciones[orden]___
```

#### Salida esperada
```
La cueva se ilumina.
```

#### Solución
```python
def luz():
    print("La cueva se ilumina.")

def calma():
    print("Los ecos se callan.")

acciones = {"luz": luz, "calma": calma}
orden = "luz"
acciones[orden]()
```

#### Al superarla
La cueva se ilumina y, por primera vez, ven el fondo: un pasillo que sube.

#### Imagen
- Un atril de piedra con un libro abierto; de sus páginas salen conjuros como luciérnagas.
- La cueva iluminada de golpe; Mia con el pergamino en alto.

### Micro-misión R01-N09-P4 · Hechizos de una línea

```meta
lugar: La Cueva de los Ecos
personajes: Mia, Gheco, Tilo
carta: lambda | lambda x: expresión · función chica sin nombre · típico en sorted(lista, key=lambda x: x[1])
recompensa: xp 15, oro 15
```

#### Escena
Para cruzar el pasillo hay que enfrentar a las criaturas de la menos a la más fuerte. Tilo tiene la lista de criaturas con su vida.

#### Gheco sugiere
`lambda` arma una función chiquita, de una línea y sin nombre:

```python
lambda p: p[1]
```

Recibe `p` y devuelve `p[1]`. Sirve mucho con `sorted`: el `key` le dice **por qué valor** ordenar cada elemento.

```python
sorted(alumnos, key=lambda a: a[1])
```

Ordena las tuplas por su segundo valor.

#### Desafío
Ordená por vida, de menor a mayor.

#### Pasos
1. Buscá `key=___`.
2. Cambiá `___` por `lambda c: c[1]`: ordena por el segundo dato de cada tupla (la vida).
3. Tocá **Ejecutar**. El primero tiene que ser el murciélago.

#### Código inicial
```python
criaturas = [("murciélago", 8), ("goblin", 20), ("slime", 10)]
for nombre, vida in sorted(criaturas, key=___):
    print(nombre, vida)
```

#### Salida esperada
```
murciélago 8
slime 10
goblin 20
```

#### Solución
```python
criaturas = [("murciélago", 8), ("goblin", 20), ("slime", 10)]
for nombre, vida in sorted(criaturas, key=lambda c: c[1]):
    print(nombre, vida)
```

#### Al superarla
Murciélago, slime, goblin: uno por uno, cada vez más fácil porque cada vez saben más. Al final del pasillo hay un cofre.

#### Imagen
- Un pasillo de piedra que sube; tres siluetas de criaturas en fila de menor a mayor.
- Al final, un cofre que brilla.

### Micro-misión R01-N09-P5 · Cofres dentro de cofres

```meta
lugar: La Cueva de los Ecos
personajes: Mia, Gheco, Tilo
carta: Recursión | una función que se llama a sí misma · siempre con un caso que termina
recompensa: xp 15, oro 20
item: Cofre de los Ecos
```

#### Escena
Tilo abre el cofre: adentro hay monedas **y otro cofre**. Y adentro de ese, monedas y otro cofre más. —¿Cuántas monedas hay en total?

#### Gheco sugiere
Una función **recursiva** se llama a sí misma con algo más chico. Para contar lo que hay en un cofre que puede tener cofres adentro:

- si la cosa es un número, se suma;
- si es otro cofre (una lista), la función **se llama a sí misma** con ese cofre y suma lo que devuelve.

`isinstance(x, list)` pregunta si `x` es una lista. La recursión termina sola cuando ya no quedan cofres adentro.

#### Desafío
Completá la llamada recursiva.

#### Pasos
1. Buscá `total += ___`.
2. Cambiá `___` por `contar(cosa)`: la función se llama a sí misma con el cofre de adentro.
3. Tocá **Ejecutar**. Tiene que salir `15`.

#### Código inicial
```python
def contar(cofre):
    total = 0
    for cosa in cofre:
        if isinstance(cosa, list):
            total += ___
        else:
            total += cosa
    return total

cofre = [5, [3, [2, 1]], 4]
print(contar(cofre))
```

#### Salida esperada
```
15
```

#### Solución
```python
def contar(cofre):
    total = 0
    for cosa in cofre:
        if isinstance(cosa, list):
            total += contar(cosa)
        else:
            total += cosa
    return total

cofre = [5, [3, [2, 1]], 4]
print(contar(cofre))
```

#### Al superarla
Quince monedas. El cofre más chico, del tamaño de una nuez, se queda con vos: cuando lo acercás al oído, repite lo último que dijiste.
Tu pergamino, mientras tanto, se enrolla solo: ya es tan largo que no encontrás nada. Arriba de la cueva, en la cima de las Terrazas, está **la Casa de los Tomos**.

#### Imagen
- Una serie de cofres uno dentro de otro, abiertos como muñecas rusas, con monedas brillando en cada uno.
- Mia sostiene el cofre más pequeño junto a su oreja.
- El pergamino de Mia, larguísimo, enrollado en el piso.

### Micro-misión R01-N09-P6 · El grimorio de Mia

```meta
lugar: La Cueva de los Ecos
personajes: Mia, Gheco, Tilo
recompensa: xp 10, monedas 4
antes: R01-N09-M1
```

#### Escena
En la Cueva de los Ecos tus hechizos rebotan y vuelven. Tilo te sugiere ordenarlos en un grimorio.
—Una palabra para cada hechizo. Decís la palabra y sale el hechizo. Y si decís una que no existe, que el eco te avise en vez de explotar.

#### Gheco sugiere
Guardá los hechizos en un diccionario, cada palabra con su función, **sin paréntesis**: `{"fuego": fuego, ...}`.

Para usar uno, `hechizos.get(palabra)` devuelve la función o `None` si no existe. Si existe, la llamás con sus datos: `hechizo(objetivo, poder)`.

#### Desafío
Escribí tres hechizos como funciones
`(objetivo, poder)`, guardalos en un diccionario y escribí
`lanzar(palabra, objetivo, poder=2)`, que busque el hechizo con `get` y lo
ejecute, o avise si no existe.

**Para superarla:**
- Define tres hechizos como funciones `(objetivo, poder)`.
- Los guarda en un diccionario (sin paréntesis: la función, no su resultado).
- `lanzar` busca con `get` y avisa si el hechizo no existe.

#### Pasos
1. Borrá el comentario. Tres funciones con `(objetivo, poder)`:
2. `fuego` devuelve `f"{objetivo} recibe {poder * 3} de daño de fuego"`; `hielo`, `f"{objetivo} queda congelado {poder} turnos"`; `curar`, `f"{objetivo} recupera {poder * 5} de vida"`.
3. El diccionario: `GRIMORIO = {"fuego": fuego, "hielo": hielo, "curar": curar}`
4. `def lanzar(palabra, objetivo, poder=2):` → `hechizo = GRIMORIO.get(palabra)`. Si `hechizo is None`, devolvé `f"'{palabra}' no es un hechizo conocido"`; si no, `return hechizo(objetivo, poder)`.
5. Probá: `print(lanzar("fuego", "el ogro"))`, `print(lanzar("hielo", "el troll", poder=3))`, `print(lanzar("curar", "Tilo"))` y `print(lanzar("volar", "Sila"))`.
6. Tocá **Ejecutar** y compará.

#### Código inicial
```python
# Escribí tu programa acá
```

#### Salida esperada
```
el ogro recibe 6 de daño de fuego
el troll queda congelado 3 turnos
Tilo recupera 10 de vida
'volar' no es un hechizo conocido
```

#### Solución
```python
"""Mision 1 - El grimorio de Mia: una tabla de hechizos."""


def fuego(objetivo, poder):
    return f"{objetivo} recibe {poder * 3} de daño de fuego"


def hielo(objetivo, poder):
    return f"{objetivo} queda congelado {poder} turnos"


def curar(objetivo, poder):
    return f"{objetivo} recupera {poder * 5} de vida"


GRIMORIO = {"fuego": fuego, "hielo": hielo, "curar": curar}


def lanzar(palabra, objetivo, poder=2):
    hechizo = GRIMORIO.get(palabra)          # la FUNCION, o None si no existe
    if hechizo is None:
        return f"'{palabra}' no es un hechizo conocido"
    return hechizo(objetivo, poder)


print(lanzar("fuego", "el ogro"))
print(lanzar("hielo", "el troll", poder=3))
print(lanzar("curar", "Tilo"))
print(lanzar("volar", "Sila"))
```

#### Al superarla
Decís «fuego» y la cueva se ilumina. Decís «pizza» y el eco contesta, muy serio, que ese hechizo no existe.

#### Imagen
- Una cueva con paredes llenas de ecos visibles: ondas de luz que rebotan en la roca.
- Mia levanta una mano con una llama naranja; Gheco se tapa las orejas; Tilo se ríe.

### Micro-misión R01-N09-P7 · Ordenar la compañía

```meta
lugar: La Cueva de los Ecos
personajes: Mia, Gheco, Tilo
recompensa: xp 10, monedas 4
antes: R01-N09-M2
```

#### Escena
Antes de salir de la cueva, Tilo quiere saber quién va adelante. Hace una lista de la compañía con nivel y vida.
—Ordenala por vida, por nombre, y por nivel con desempate. Y decime quién está más golpeado, que ese va al medio.

#### Gheco sugiere
`sorted(lista, key=lambda h: h["vida"], reverse=True)` ordena por vida, de mayor a menor.

Para desempatar, la `key` devuelve una **tupla**: se ordena por el primer valor y, si empatan, por el segundo. Un truco: `-h["nivel"]` (con un menos) ordena el nivel de mayor a menor aunque el resto vaya de menor a mayor.

`min(lista, key=...)` encuentra al de menos vida.

#### Desafío
Con una lista de diccionarios (`nombre`, `nivel`,
`vida`), ordenala por vida (de mayor a menor), por nombre y por nivel (de
mayor a menor, desempatando por nombre), y encontrá la de menos vida. Todo
con `key=lambda`.

**Para superarla:**
- Ordena por vida (de mayor a menor), por nombre y por nivel desempatando por nombre.
- Usa `key=lambda` en todos los casos.
- Encuentra la de menos vida con `min(..., key=...)`.

#### Pasos
1. Borrá el comentario. La lista `compania` con cuatro diccionarios: Mia (nivel 3, vida 90), Tilo (5, 140), Sila (4, 70) y Baldo (4, 85). Cada uno: `{"nombre": "Mia", "nivel": 3, "vida": 90}`.
2. Por vida: `por_vida = sorted(compania, key=lambda p: p["vida"], reverse=True)` y `print("por vida:", [p["nombre"] for p in por_vida])`.
3. Por nombre: igual con `key=lambda p: p["nombre"]` y `"por nombre:"`.
4. Por nivel: `key=lambda p: (-p["nivel"], p["nombre"])` y `print("por nivel:", [(p["nombre"], p["nivel"]) for p in por_nivel])`.
5. La de menos vida: `print("la de menos vida:", min(compania, key=lambda p: p["vida"])["nombre"])`.
6. Tocá **Ejecutar** y compará.

#### Código inicial
```python
# Escribí tu programa acá
```

#### Salida esperada
```
por vida: ['Tilo', 'Mia', 'Baldo', 'Sila']
por nombre: ['Baldo', 'Mia', 'Sila', 'Tilo']
por nivel: [('Tilo', 5), ('Baldo', 4), ('Sila', 4), ('Mia', 3)]
la de menos vida: Sila
```

#### Solución
```python
"""Mision 2 - Ordenar la compania de varias formas (key= con lambda)."""

compania = [
    {"nombre": "Mia", "nivel": 3, "vida": 90},
    {"nombre": "Tilo", "nivel": 5, "vida": 140},
    {"nombre": "Sila", "nivel": 4, "vida": 70},
    {"nombre": "Baldo", "nivel": 4, "vida": 85},
]

por_vida = sorted(compania, key=lambda p: p["vida"], reverse=True)
print("por vida:", [p["nombre"] for p in por_vida])

por_nombre = sorted(compania, key=lambda p: p["nombre"])
print("por nombre:", [p["nombre"] for p in por_nombre])

# dos criterios: nivel de mayor a menor y, a igual nivel, por nombre
por_nivel = sorted(compania, key=lambda p: (-p["nivel"], p["nombre"]))
print("por nivel:", [(p["nombre"], p["nivel"]) for p in por_nivel])

print("la de menos vida:", min(compania, key=lambda p: p["vida"])["nombre"])
```

#### Al superarla
Tilo, el más golpeado, va al medio. Protesta, pero se deja.

#### Imagen
- La boca de la Cueva de los Ecos de noche, con estrellas afuera.
- Mia ordena a la compañía en fila; Tilo, vendado, queda en el medio; Gheco marcha adelante con una antorcha.

### Micro-misión R01-N09-P8 · Las cámaras de la cueva

```meta
lugar: La Cueva de los Ecos
personajes: Mia, Gheco, Tilo
recompensa: xp 10, monedas 4
antes: R01-N09-M3
```

#### Escena
Tilo encuentra un mapa de la cueva entera, con pisos y paredes. Hay partes que no se tocan entre sí.
—¿Cuántas cámaras separadas hay? Si sabemos eso, sabemos cuántas veces nos vamos a perder.

#### Gheco sugiere
Recorré todas las casillas de la cueva con dos `for`. Cada vez que encuentres un piso que **todavía no exploraste**, es una cámara nueva: contala y llamá a `explorar` desde ahí. La recursión marca toda esa cámara (así no la contás dos veces) y devuelve su tamaño.

#### Desafío
Usá la función `explorar` para contar **cuántas
cámaras separadas** tiene una cueva y el tamaño de cada una. Pista: recorré
todas las casillas y, cada vez que encuentres un piso sin explorar, es una
cámara nueva.

**Para superarla:**
- Recorre todas las casillas y cuenta una cámara nueva por cada piso sin explorar.
- Usa la función recursiva `explorar` para marcar cada cámara entera.
- Muestra la cantidad de cámaras (3) y el tamaño de cada una.

#### Pasos
1. No toques la cueva ni `explorar`. Trabajá debajo del último comentario.
2. Escribí `camaras = []`.
3. Recorré todas las casillas: `for f in range(len(cueva)):` y adentro `for c in range(len(cueva[f])):`
4. Si `cueva[f][c] == "."`, es una cámara nueva: `camaras.append(explorar(cueva, f, c))`.
5. Mostrá: `print("cámaras encontradas:", len(camaras))` y `print("tamaño de cada una:", camaras)`.
6. Tocá **Ejecutar**. Tienen que salir 3 y `[4, 18, 2]`.

#### Código inicial
```python
cueva = [
    list("###########"),
    list("#..#...#..#"),
    list("#..#.#.####"),
    list("####.#....#"),
    list("#.......#.#"),
    list("###########"),
]


def explorar(mapa, f, c):
    """Marca con '~' todas las casillas de piso alcanzables desde (f, c) y devuelve cuántas son."""
    if mapa[f][c] != ".":
        return 0
    mapa[f][c] = "~"
    return 1 + (explorar(mapa, f + 1, c) + explorar(mapa, f - 1, c)
                + explorar(mapa, f, c + 1) + explorar(mapa, f, c - 1))


# Tu código: contá las cámaras separadas y el tamaño de cada una
```

#### Salida esperada
```
cámaras encontradas: 3
tamaño de cada una: [4, 18, 2]
```

#### Solución
```python
"""Mision 3 - ¿Cuantas camaras separadas tiene la cueva?

Recorrer todas las casillas: cada vez que se encuentra un piso sin explorar,
es una camara nueva; se explora entera (flood fill) para no contarla dos veces.
"""

cueva = [
    list("###########"),
    list("#..#...#..#"),
    list("#..#.#.####"),
    list("####.#....#"),
    list("#.......#.#"),
    list("###########"),
]


def explorar(mapa, f, c):
    if mapa[f][c] != ".":
        return 0
    mapa[f][c] = "~"
    return 1 + (explorar(mapa, f + 1, c) + explorar(mapa, f - 1, c)
                + explorar(mapa, f, c + 1) + explorar(mapa, f, c - 1))


camaras = []
for f in range(len(cueva)):
    for c in range(len(cueva[f])):
        if cueva[f][c] == ".":
            camaras.append(explorar(cueva, f, c))

print("cámaras encontradas:", len(camaras))
print("tamaño de cada una:", camaras)
```

#### Al superarla
Las cámaras quedan contadas y medidas. Tilo dobla el mapa con cuidado.
—Ya no nos perdemos. Bueno, menos.

#### Imagen
- Un mapa de pergamino de una cueva con varias cámaras sombreadas de colores distintos.
- Tilo sostiene el mapa abierto; Mia marca una cámara con tiza; Gheco recorre el borde con la cola.

### Encargo R01-N09-E1 · El archivo del escriba

```meta
entrega: codigo
monedas: 1
xp: 15
```

#### Consigna

El escriba guarda su archivo en carpetas dentro de carpetas: un diccionario
donde cada valor es un número (un archivo, en KB) u otro diccionario (una
subcarpeta). Escribí una función recursiva que calcule el **tamaño total** y otra
que muestre el árbol **con sangría** según la profundidad, con el tamaño de cada
carpeta.

#### Criterio de aprobación

- Una función recursiva calcula el tamaño total (caso base: un número).
- Otra muestra el árbol con sangría según la profundidad y el tamaño de cada carpeta.

#### Salida esperada

```
cartas.txt  12 KB
mapas/  (555 KB)
    valle.png  340 KB
    cuevas/  (215 KB)
        cueva1.png  120 KB
        cueva2.png  95 KB
cuentas/  (99 KB)
    2025.csv  48 KB
    2026.csv  51 KB
TOTAL: 666 KB
```

#### Solución de referencia

```python
"""Encargo del Gremio - El archivo del escriba: tamano total de carpetas anidadas.

Una carpeta es un dict: nombre -> tamano en KB (archivo) o otro dict (subcarpeta).
"""

archivo = {
    "cartas.txt": 12,
    "mapas": {
        "valle.png": 340,
        "cuevas": {"cueva1.png": 120, "cueva2.png": 95},
    },
    "cuentas": {"2025.csv": 48, "2026.csv": 51},
}


def tamanio(carpeta):
    total = 0
    for contenido in carpeta.values():
        if isinstance(contenido, dict):
            total += tamanio(contenido)      # recursion: sumar la subcarpeta
        else:
            total += contenido
    return total


def mostrar(carpeta, nivel=0):
    for nombre, contenido in carpeta.items():
        sangria = "    " * nivel
        if isinstance(contenido, dict):
            print(f"{sangria}{nombre}/  ({tamanio(contenido)} KB)")
            mostrar(contenido, nivel + 1)
        else:
            print(f"{sangria}{nombre}  {contenido} KB")


mostrar(archivo)
print("TOTAL:", tamanio(archivo), "KB")
```

### Prueba del sello

#### ¿En qué orden busca Python un nombre (LEGB)?

**L**ocal (la función), **E**nclosing (las funciones que la contienen), **G**lobal (el archivo) y **B**uilt-in (lo que trae Python).

#### ¿Por qué `contador += 1` adentro de una función da error si `contador` es

Porque `+=` asigna, y toda asignación adentro de una función crea una variable **local**; al leerla antes de asignarla, no existe. Se resuelve con `global contador` o, mejor, pasando el valor como parámetro y devolviendo el nuevo con `return`.

#### ¿Qué diferencia hay entre `f` y `f()`?

`f` es la función misma (un objeto que se puede guardar o pasar); `f()` la **llama** y da su resultado.

#### Escribí una `lambda` que, dado un personaje `(nombre, nivel)`, devuelva su nivel.

`lambda p: p[1]`.

#### ¿Cuáles son las dos partes de toda función recursiva?

El **caso base** (cuándo termina sin volver a llamarse) y el **caso recursivo** (se llama a sí misma con un problema más chico).

#### ¿Qué pasa si la recursión nunca llega al caso base?

Se llama sin fin hasta superar el límite de Python y aparece `RecursionError: maximum recursion depth exceeded`.

### Soluciones (docente)

Material original: `17-Python/10-Alcance-Recursion` (soluciones completas en `soluciones/`).

## R01-N10 · Módulos y paquetes

```meta
tipo: tema
padre: R01-N09
precio: 10
criatura: esqueleto
temas: prog.modulos
```

### Crónica

El pergamino de Mia ya es tan largo que se enrolla solo, y no hay forma de encontrar nada. En la cima de las Terrazas está **la Casa de los Tomos**: cada saber tiene su **tomo** (un módulo) y los tomos de un mismo tema comparten **estante** (un paquete).

—Además —dice la Copista, entre estantes que llegan al techo—, acá hay cientos de tomos escritos por otros magos. **No reinventes lo que ya está escrito**.

En el estante más viejo espera un tomo firmado con **el vitral**.

### Objetivos

Partir un programa en varios archivos, importar de todas las formas, armar un
paquete, entender `__name__ == "__main__"`, evitar los imports circulares y
conocer la biblioteca estándar de Python.

### Antes de empezar

- Funciones (09) y alcance (10).
- Listas y diccionarios (06, 07): los personajes del paquete `juego` son
  diccionarios.
- Ya usaste `import random` (05) y `from collections import Counter` (07): acá
  se explica qué hacen.

### Explicación

#### Módulo = un archivo `.py`
Cualquier archivo `.py` es un **módulo**. `import dados` busca `dados.py`, **lo
ejecuta una sola vez** (la primera vez que se importa) y te da acceso a sus
nombres como `dados.tirar(...)`.

#### Formas de importar
| Forma | Se usa como | Cuándo |
|---|---|---|
| `import math` | `math.sqrt(2)` | la forma más clara: se ve de dónde viene cada cosa |
| `from math import sqrt, pi` | `sqrt(2)` | pocos nombres muy usados |
| `import juego.combate as cmb` | `cmb.pelea(...)` | nombres largos; alias muy conocidos (`import numpy as np`) |
| `from math import *` | `sqrt(2)` | **evitalo**: trae todo sin avisar y puede tapar tus nombres |

Los imports van **arriba de todo** en el archivo, en este orden: primero la
biblioteca estándar, después las bibliotecas externas y al final tus módulos.

#### Paquete = una carpeta con `__init__.py`
```
juego/
  __init__.py      <- corre al hacer 'import juego'
  __main__.py      <- corre con 'python3 -m juego'
  personajes.py    <- juego.personajes
  combate.py       <- juego.combate
```
- `__init__.py` suele **re-exportar** lo principal: así se puede escribir
  `from juego import pelea` sin saber en qué archivo está.
- `__all__` lista lo que el paquete considera público.
- **Import relativo**: dentro del paquete, `from .personajes import describir`
  (el `.` significa "este paquete"). **Import absoluto**:
  `from juego.personajes import describir`. Los dos funcionan **dentro** del
  paquete; el relativo evita repetir el nombre del paquete.

#### `if __name__ == "__main__":`
Cada módulo tiene la variable `__name__`:
- Vale `"__main__"` en el archivo que **ejecutaste** (`python3 main.py`).
- Vale el **nombre del módulo** (`"juego.personajes"`) cuando se **importa**.

Por eso este bloque permite que un archivo sea a la vez **biblioteca** (se
importa sin que pase nada) y **programa** (hace algo al ejecutarlo): una prueba
rápida o una demo.

#### Cómo encuentra Python los módulos
Busca en `sys.path`, en orden:
1. **La carpeta del archivo que ejecutaste** (por eso `import dados` funciona si
   `dados.py` está al lado).
2. La biblioteca estándar.
3. Las bibliotecas instaladas con `pip` (se ve en 25).

Consecuencia: si llamás a tu archivo `random.py` o `math.py`, **tapás** el módulo
de Python. No uses nombres de módulos existentes para tus archivos.

#### `python3 -m`
`python3 -m juego` ejecuta el paquete (su `__main__.py`); `python3 -m json.tool`
ejecuta un módulo de la biblioteca. Con `-m`, Python arma los imports **desde la
carpeta actual**, como si el paquete se importara.

#### Imports circulares
Si `tienda.py` importa `inventario.py` **e** `inventario.py` importa
`tienda.py`, al arrancar uno de los dos queda **a medio cargar** y aparece:
```
ImportError: cannot import name 'stock' from partially initialized module 'inventario' (most likely due to a circular import)
```
Casi siempre significa que el diseño está enredado. **Solución**: mover lo que
comparten a un **tercer módulo** que no importe a ninguno de los dos
(`tienda → precios ← inventario`).

#### La biblioteca estándar (`stdlib.py`)
Python viene con "las pilas incluidas":
| Módulo | Para qué |
|---|---|
| `math` | raíces, `pi`, `floor`/`ceil`, `hypot`, `isclose` |
| `random` | azar: `randint`, `choice`, `sample`, `shuffle`, `uniform`, `seed` |
| `statistics` | `mean`, `median`, `mode` |
| `datetime` | fechas (`date`), fecha y hora (`datetime`), duraciones (`timedelta`), `strftime`/`strptime` |
| `decimal` | dinero y decimales **exactos** (`Decimal("0.1")`) |
| `collections` | `Counter`, `defaultdict` (07), `namedtuple`, `deque` (31) |
| `copy` | `copy`, `deepcopy` (08) |
| `pathlib`, `json`, `csv` | archivos y datos (17, 18) |
| `os`, `sys`, `shutil`, `subprocess` | el sistema operativo (36) |
| `re` | expresiones regulares (37) |

**Biblioteca estándar o externa**: la estándar viene con Python. Las externas
(`pygame`, `numpy`, `requests`…) se instalan aparte con `pip` o `apt` (25).

### Código de ejemplo

```python
"""11 - Recorrido por la biblioteca estandar ("pilas incluidas").

Python trae cientos de modulos listos para usar, sin instalar nada.
Aca, los que mas vas a necesitar al principio.
"""

import math
import random
import statistics
from collections import namedtuple
from datetime import date, datetime, timedelta
from decimal import Decimal

# =========================================================
# math: funciones matematicas
# =========================================================
print("raíz de 144:", math.sqrt(144))
print("pi:", round(math.pi, 4))
print("floor(2.7) / ceil(2.1):", math.floor(2.7), math.ceil(2.1))   # hacia abajo / hacia arriba
print("distancia de (0,0) a (3,4):", math.hypot(3, 4))
print("0.1 + 0.2 == 0.3?", 0.1 + 0.2 == 0.3, "| isclose:", math.isclose(0.1 + 0.2, 0.3))

# =========================================================
# random: azar (con semilla, para que la salida sea siempre igual)
# =========================================================
random.seed(3)
cofre = ["gema", "oro", "poción", "llave", "mapa"]
print("choice:", random.choice(cofre))           # uno al azar
print("sample:", random.sample(cofre, 2))        # 2 distintos al azar
random.shuffle(cofre)                            # mezcla la lista (la modifica)
print("shuffle:", cofre)
print("uniform:", round(random.uniform(1.0, 2.0), 3))   # decimal entre 1 y 2

# =========================================================
# statistics: estadistica basica
# =========================================================
tiempos = [182, 95, 240, 130, 95, 310]
print("media:", round(statistics.mean(tiempos), 1), "| mediana:", statistics.median(tiempos),
      "| moda:", statistics.mode(tiempos))

# =========================================================
# datetime: fechas y duraciones
# =========================================================
llegada = date(2026, 9, 7)                       # anio, mes, dia
hoy = date(2026, 9, 26)                          # fija para que la salida no cambie
print("días en el Valle:", (hoy - llegada).days)
print("dentro de 30 días:", hoy + timedelta(days=30))
print("formateada:", hoy.strftime("%d/%m/%Y"))
momento = datetime(2026, 9, 26, 21, 5)
print("hora del ritual:", momento.strftime("%H:%M"))
print("desde texto:", datetime.strptime("07/09/2026 08:30", "%d/%m/%Y %H:%M"))
# date.today() y datetime.now() dan la fecha y hora reales

# =========================================================
# decimal: cuentas de dinero EXACTAS (sin el error de float, visto en 02)
# =========================================================
print("float:", 0.1 + 0.2, "| Decimal:", Decimal("0.1") + Decimal("0.2"))
precio = Decimal("19.99")
print("3 espadas:", precio * 3)

# =========================================================
# collections.namedtuple: una tupla con nombres de campo
# =========================================================
Punto = namedtuple("Punto", ["x", "y"])
p = Punto(3, 7)
print(p, "| x =", p.x, "| y =", p[1])
```

### Salida esperada

```
raíz de 144: 12.0
pi: 3.1416
floor(2.7) / ceil(2.1): 2 3
distancia de (0,0) a (3,4): 5.0
0.1 + 0.2 == 0.3? False | isclose: True
choice: oro
sample: ['mapa', 'oro']
shuffle: ['oro', 'gema', 'mapa', 'llave', 'poción']
uniform: 1.606
media: 175.3 | mediana: 156.0 | moda: 95
días en el Valle: 19
dentro de 30 días: 2026-10-26
formateada: 26/09/2026
hora del ritual: 21:05
desde texto: 2026-09-07 08:30:00
float: 0.30000000000000004 | Decimal: 0.3
3 espadas: 59.97
Punto(x=3, y=7) | x = 3 | y = 7
```

### ¿Para qué sirve?

Ningún programa real vive en un solo archivo: una tienda online separa usuarios, productos y pagos en módulos distintos. La biblioteca estándar resuelve lo de todos los días (fechas con `datetime`, archivos con `pathlib`, dinero exacto con `decimal`, azar con `random`) y las bibliotecas externas suman el resto: web, datos, juegos. Saber importar y organizar es lo que permite trabajar en equipo.

### Errores habituales

**Esqueleto: el módulo no existe o no está donde Python busca**:
```
ModuleNotFoundError: No module named 'dragones'
```
Revisá el nombre, que el archivo esté en la misma carpeta que el que ejecutás, o
que la biblioteca esté instalada.

**Import relativo en un archivo ejecutado directamente**:
```
$ python3 juego/combate.py
ImportError: attempted relative import with no known parent package
```
Un archivo con `from .algo import ...` es parte de un paquete: ejecutá el
programa principal (`python3 main.py`) o usá `python3 -m juego`.

**Import circular**: ver la explicación de arriba.

**Ogros (corre, pero hace otra cosa):**
- **Un archivo tuyo que se llama como un módulo de Python** (`random.py`):
  `import random` importa el tuyo, y `random.randint` "no existe".
- **Código suelto en un módulo** (sin `if __name__ == "__main__":`): se ejecuta
  cada vez que alguien lo importa.
- **`from x import *`**: un nombre importado tapa uno tuyo sin avisar.

### Micro-misión R01-N10-P1 · El tomo de los números

```meta
lugar: La Casa de los Tomos
personajes: Mia, Gheco, Tilo, la Copista
carta: import | import math · math.sqrt(16) · math.ceil(2.1) → 3 · math.pi
recompensa: xp 10, oro 10
```

#### Escena
—¡Ustedes! —La Copista los recibe entre estantes que llegan al techo—. Acá cada saber tiene su **tomo**. No hace falta escribirlo todo de nuevo: se pide prestado.
Tilo quiere saber cuántos viajes de balsa necesita para 21 pasajeros si entran 5 por viaje.

#### Gheco sugiere
Python trae muchas **bibliotecas**: herramientas ya hechas que se piden con `import`. `import math` trae la de matemática, y sus funciones se usan con un punto adelante:

- `math.ceil(x)` redondea **hacia arriba**: `math.ceil(2.1)` da 3;
- `math.sqrt(x)` es la raíz cuadrada.

#### Desafío
Calculá los viajes redondeando hacia arriba.

#### Pasos
1. Hay un `___` en el primer renglón.
2. Traé el módulo de matemática: `import math`.
3. Tocá **Ejecutar**. Tiene que salir `5`.

#### Código inicial
```python
___
pasajeros = 21
lugares = 5
print(math.ceil(pasajeros / lugares))
```

#### Salida esperada
```
5
```

#### Solución
```python
import math
pasajeros = 21
lugares = 5
print(math.ceil(pasajeros / lugares))
```

#### Al superarla
—Cinco viajes —dice Tilo—. Mi papá siempre decía cuatro y dejaba a uno en la orilla.

#### Imagen
- Una biblioteca circular en la cima de las terrazas: estantes altísimos, tomos con lomos de colores, una cúpula con estrellas.
- La Copista (túnica lila, horquillas) baja un tomo con el símbolo π.
- Tilo contando con los dedos.

### Micro-misión R01-N10-P2 · Traer solo lo que usás

```meta
lugar: La Casa de los Tomos
personajes: Mia, Gheco, Tilo, la Copista
carta: from … import | from statistics import mean · import algo as alias
recompensa: xp 10, oro 10
```

#### Escena
—No hace falta bajar el tomo entero si querés una sola página —dice la Copista—. Quiero el promedio de las vidas del Bestiario.

#### Gheco sugiere
Si solo necesitás una herramienta de una biblioteca, la podés traer sola:

```python
from statistics import mean
```

Y se usa sin el nombre de la biblioteca adelante: `mean(lista)` da el promedio.

#### Desafío
Traé `mean` y calculá el promedio.

#### Pasos
1. Arriba de todo, antes de `vidas = ...`, agregá: `from statistics import mean`.
2. Tocá **Ejecutar**. Tiene que salir `17`.

#### Código inicial
```python
vidas = [10, 20, 8, 30]
print(mean(vidas))
```

#### Salida esperada
```
17
```

#### Solución
```python
from statistics import mean
vidas = [10, 20, 8, 30]
print(mean(vidas))
```

#### Al superarla
La Copista anota «17» en una ficha y la guarda en el tomo del Bestiario. —Promedio de criaturas: diecisiete. Lindo número.

#### Imagen
- Una sola página que sale volando de un tomo cerrado hacia las manos de Mia.
- La Copista anotando en una ficha.

### Micro-misión R01-N10-P3 · El calendario del viaje

```meta
lugar: La Casa de los Tomos
personajes: Mia, Gheco, Tilo, la Copista
carta: datetime | from datetime import date, timedelta · date(2026, 10, 7) + timedelta(days=30) · .strftime("%d/%m/%Y")
recompensa: xp 15, oro 15
```

#### Escena
—Si salimos hoy, el 7 de octubre, y el viaje a la Gran Biblioteca dura 30 días… ¿qué día llegamos? —pregunta Mia.

#### Gheco sugiere
La biblioteca `datetime` maneja fechas:

- `date(2026, 3, 1)` es una fecha (año, mes, día);
- `timedelta(days=10)` es una duración, y se puede sumar a una fecha;
- `.strftime("%d/%m/%Y")` la muestra como día/mes/año.

#### Desafío
Calculá la llegada y mostrala en formato argentino.

#### Pasos
1. Hay dos `___`.
2. En `llegada = ___`: la salida más 30 días, `salida + timedelta(days=30)`.
3. En el `strftime`: día/mes/año, `"%d/%m/%Y"`.
4. Tocá **Ejecutar**. Tiene que salir `06/11/2026`.

#### Código inicial
```python
from datetime import date, timedelta
salida = date(2026, 10, 7)
llegada = ___
print(llegada.strftime(___))
```

#### Salida esperada
```
06/11/2026
```

#### Solución
```python
from datetime import date, timedelta
salida = date(2026, 10, 7)
llegada = salida + timedelta(days=30)
print(llegada.strftime("%d/%m/%Y"))
```

#### Al superarla
—Seis de noviembre —dice la Copista—. Si no se demoran en el Paso. —Y se queda callada, mirando por la ventana.

#### Imagen
- Un calendario de piedra con días que pasan como hojas al viento.
- La Copista mira por la ventana con preocupación.

### Micro-misión R01-N10-P4 · El vuelto exacto

```meta
lugar: La Casa de los Tomos
personajes: Mia, Gheco, Tilo, la Copista
carta: Decimal | from decimal import Decimal · Decimal("0.1") con comillas · cuentas de dinero exactas
recompensa: xp 10, oro 10
```

#### Escena
Te acordás del vuelto de Baldo: `0.1 + 0.2` no daba `0.3`. La Copista sonríe. —Para la plata hay un tomo especial.

#### Gheco sugiere
Los `float` no son exactos (`0.1 + 0.2` no da justo `0.3`). Para plata, donde un centavo importa, la biblioteca `decimal` trae `Decimal`, que guarda los decimales **exactos**.

Se escribe con el número entre comillas: `Decimal("0.1")`. Con `Decimal`, `0.1 + 0.2` da justo `0.3`.

#### Desafío
Rehacé la cuenta de Baldo con `Decimal`.

#### Pasos
1. Arriba de todo: `from decimal import Decimal`.
2. Cambiá `a = 0.1` por `a = Decimal("0.1")` y `b = 0.2` por `b = Decimal("0.2")`. Van con comillas.
3. En el último `print`, compará con `Decimal("0.3")` en lugar de `0.3`.
4. Tocá **Ejecutar**. Tienen que salir `0.3` y `True`.

#### Código inicial
```python
a = 0.1
b = 0.2
print(a + b)
print(a + b == 0.3)
```

#### Salida esperada
```
0.3
True
```

#### Solución
```python
from decimal import Decimal
a = Decimal("0.1")
b = Decimal("0.2")
print(a + b)
print(a + b == Decimal("0.3"))
```

#### Al superarla
—La próxima vez que veas a Baldo, decíselo —ríe Gheco—. Va a tener que inventar otra excusa.

#### Imagen
- Dos monedas que se suman en el aire dando un 0.3 perfecto, sin grietas.
- Gheco riéndose a carcajadas.

### Micro-misión R01-N10-P5 · Fichas con nombre

```meta
lugar: La Casa de los Tomos
personajes: Mia, Gheco, Tilo, la Copista
carta: namedtuple | from collections import namedtuple · Criatura = namedtuple("Criatura", "nombre vida") · c.vida
recompensa: xp 10, oro 10
item: Estante Portátil
```

#### Escena
—Las tuplas son prolijas —dice la Copista—, pero `c[1]` no dice nada. ¿No sería mejor `c.vida`?

#### Gheco sugiere
`namedtuple` (de `collections`) crea un tipo de tupla cuyos campos tienen **nombre**:

```python
Punto = namedtuple("Punto", "x y")
p = Punto(3, 5)
print(p.x)   # 3
```

Es más claro escribir `p.x` que `p[0]`.

#### Desafío
Creá el tipo y mostrá los campos por su nombre.

#### Pasos
1. Hay un `___` en `Criatura = ___`.
2. Escribí `namedtuple("Criatura", "nombre vida")`: el nombre del tipo y sus campos separados por espacio.
3. Tocá **Ejecutar**. Tiene que salir `slime tiene 10 de vida`.

#### Código inicial
```python
from collections import namedtuple
Criatura = ___
c = Criatura("slime", 10)
print(f"{c.nombre} tiene {c.vida} de vida")
```

#### Salida esperada
```
slime tiene 10 de vida
```

#### Solución
```python
from collections import namedtuple
Criatura = namedtuple("Criatura", "nombre vida")
c = Criatura("slime", 10)
print(f"{c.nombre} tiene {c.vida} de vida")
```

#### Al superarla
La Copista te deja ordenar tu pergamino en **tomos**: uno de textos, uno de listas, uno de hechizos. Por fin encontrás todo.

#### Imagen
- El pergamino de Mia se separa en tres tomos pequeños que se acomodan en un estante portátil.
- La Copista aprueba con la cabeza.

### Micro-misión R01-N10-P6 · El tomo firmado

```meta
lugar: La Casa de los Tomos
personajes: Mia, Gheco, Tilo, la Copista
carta: __name__ | if __name__ == "__main__": · lo de adentro corre solo si ejecutás ESE archivo, no si lo importan
recompensa: xp 15, oro 20
se abre: la segunda nota del viajero en el grimorio
```

#### Escena
En el estante más alto, Tilo encuentra un tomo finito con **el vitral** en el lomo. Es un módulo, escrito con la letra clarísima del viajero. Termina con una línea que Mia no entiende: `if __name__ == "__main__":`.

#### Gheco sugiere
Cada archivo de Python tiene un nombre interno, `__name__`:

- si lo **ejecutás** directamente, vale `"__main__"`;
- si otro archivo lo **importa**, vale el nombre del archivo.

Por eso `if __name__ == "__main__":` separa lo que el archivo hace cuando lo ejecutan, de lo que solo presta cuando lo importan.

#### Desafío
Ejecutalo así como está: el pergamino es el archivo que se ejecuta. Completá la condición.

#### Pasos
1. Hay un `___` en el `if`.
2. Cuando el archivo se ejecuta directo, `__name__` vale `"__main__"`: `if __name__ == "__main__":`
3. Tocá **Ejecutar**. Tiene que salir `Para quien llegue.`

#### Código inicial
```python
def saludo():
    return "Para quien llegue."

if __name__ == ___:
    print(saludo())
```

#### Salida esperada
```
Para quien llegue.
```

#### Solución
```python
def saludo():
    return "Para quien llegue."

if __name__ == "__main__":
    print(saludo())
```

#### Al superarla
*Para quien llegue.* Es la misma frase que todavía no pudiste leer en la marca de agua de tu pergamino; lo sentís aunque no sepas por qué. Guardás el tomo en el grimorio: **la segunda nota del viajero**.
Por la ventana de la Casa se ve el **Paso** que sube al Bastión de las Escamas. Algo enorme se mueve ahí. Tiene muchas cabezas.

#### Imagen
- Un tomo finito con un vitral en el lomo, abierto en las manos de Mia; la última línea brilla.
- Por la ventana circular, a lo lejos, la silueta de una hidra de muchas cabezas sobre un paso de montaña.
- Tilo y Gheco pegados al vidrio.

### Micro-misión R01-N10-P7 · El calendario de la aventura

```meta
lugar: La Casa de los Tomos
personajes: Mia, Gheco, Tilo
recompensa: xp 10, monedas 4
antes: R01-N10-M2
```

#### Escena
En la Casa de los Tomos hay un calendario de piedra que marca la luna llena. Tilo quiere saber cuánto les falta.
—Y armá las guardias: una cada tres días. Con el día de la semana, en castellano, que en la Casa todo está en otro idioma.

#### Gheco sugiere
Con `datetime`:

- `date(2026, 9, 7)` arma una fecha;
- restar dos fechas da un `timedelta`, y `.days` dice cuántos días son;
- `timedelta(days=3)` suma días;
- `.weekday()` da el día de la semana como número: 0 es lunes.

Para el nombre del día en castellano, armá una lista `["lunes", "martes", ...]` y usá ese número como índice.

#### Desafío
Con `datetime`: Mia llegó el 7/9/2026, hoy
es 26/9/2026 y la luna llena es el 26/10/2026. ¿Cuántos días lleva? ¿Cuántos
faltan? Mostrá las próximas 4 guardias (una cada 3 días) con la fecha y el día
de la semana **en castellano** (pista: `fecha.weekday()` da 0 para el lunes).

**Para superarla:**
- Usa `date` y `timedelta`.
- Muestra los días de viaje (19) y los que faltan para la luna llena (30).
- Muestra las próximas 4 guardias con la fecha y el día en castellano (una lista propia con `weekday()`).

#### Pasos
1. Borrá el comentario. Escribí las tres fechas: `inicio = date(2026, 9, 7)`, `hoy = date(2026, 9, 26)` y `luna_llena = date(2026, 10, 26)`.
2. La lista `DIAS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"]`.
3. `print("días de viaje:", (hoy - inicio).days)` y `print("faltan para la luna llena:", (luna_llena - hoy).days, "días")`.
4. `for i in range(1, 5):` → `guardia = hoy + timedelta(days=3 * i)`.
5. Adentro: `print(f"  guardia {i}: {guardia.strftime('%d/%m')} ({DIAS[guardia.weekday()]})")`.
6. Tocá **Ejecutar** y compará.

#### Código inicial
```python
from datetime import date, timedelta

# Escribí tu programa acá
```

#### Salida esperada
```
días de viaje: 19
faltan para la luna llena: 30 días
  guardia 1: 29/09 (martes)
  guardia 2: 02/10 (viernes)
  guardia 3: 05/10 (lunes)
  guardia 4: 08/10 (jueves)
```

#### Solución
```python
"""Mision 2 - El calendario de la aventura (datetime)."""

from datetime import date, timedelta

inicio = date(2026, 9, 7)
luna_llena = date(2026, 10, 26)
hoy = date(2026, 9, 26)
# %A daria el dia en ingles (depende del idioma del sistema): mejor una lista propia
DIAS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"]

print("días de viaje:", (hoy - inicio).days)
print("faltan para la luna llena:", (luna_llena - hoy).days, "días")

# una guardia cada 3 dias, las proximas 4
for i in range(1, 5):
    guardia = hoy + timedelta(days=3 * i)
    print(f"  guardia {i}: {guardia.strftime('%d/%m')} ({DIAS[guardia.weekday()]})")
```

#### Al superarla
Las guardias quedan repartidas. Tilo se anota en la del sábado.
—Los sábados el cocinero hace tortas.

#### Imagen
- Un calendario circular de piedra en la pared de la Casa de los Tomos, con una luna llena tallada.
- Mia señala la luna; Tilo cuenta los días con los dedos; Gheco duerme sobre un tomo abierto.

### Misión R01-N10-M1 · Tu propio módulo

```meta
entrega: archivo
monedas: 4
xp: 10
entorno: local
extensiones: py, zip
```

#### Consigna

Escribí `dados.py` con `tirar(caras=6)`, `tirar_varios(cantidad, caras=6)` y `con_ventaja(caras=20)` (tira dos y se queda con el mayor), con una prueba en el bloque `__main__`. Usalo desde otro archivo con `import dados` y con `from dados import con_ventaja`.

Esta misión se resuelve **en tu compu**, porque necesita dos archivos: comprimilos en un .zip y subilo.

#### Criterio de aprobación

- `dados.py` tiene `tirar`, `tirar_varios` y `con_ventaja`, con una prueba en el bloque `if __name__ == "__main__":`.
- Otro archivo lo usa con `import dados` y con `from dados import con_ventaja`.
- Se entrega un .zip con los dos archivos (o los dos .py).

#### Solución de referencia

```python
# ===== dados.py =====
"""Mision 1 - Modulo propio 'dados': herramientas de azar reutilizables.

Se usa desde otro archivo con:   import dados
Probarlo solo:                   python3 dados.py
"""

import random


def tirar(caras=6):
    return random.randint(1, caras)


def tirar_varios(cantidad, caras=6):
    return [tirar(caras) for _ in range(cantidad)]


def con_ventaja(caras=20):
    """Tira dos dados y se queda con el mayor."""
    return max(tirar(caras), tirar(caras))


if __name__ == "__main__":
    random.seed(0)
    print("prueba de dados.py:", tirar_varios(5))

# ===== mision1_usar_dados.py =====
"""Mision 1 - Usar el modulo propio 'dados' (tiene que estar en la misma carpeta)."""

import random

import dados
from dados import con_ventaja

random.seed(42)          # dados usa el mismo modulo random: la semilla lo afecta
print("un d6:", dados.tirar())
print("tres d8:", dados.tirar_varios(3, caras=8))
print("con ventaja:", con_ventaja())
print("dados.__name__ desde acá:", dados.__name__)
```

### Misión R01-N10-M3 · Romper el círculo

```meta
entrega: archivo
monedas: 4
xp: 10
entorno: local
extensiones: py, zip
```

#### Consigna

`tienda.py` importa `inventario.py` y viceversa, y el programa no arranca. Reorganizalo con un tercer módulo `precios` para que ninguno de los dos se importe mutuamente.

Se resuelve **en tu compu** (son varios archivos): entregá un .zip con los módulos.

#### Criterio de aprobación

- Ni `tienda.py` ni `inventario.py` se importan entre sí.
- Lo que compartían pasa a un tercer módulo `precios.py`.
- El programa arranca y funciona igual que antes.

#### Solución de referencia

```python
# ===== mision3_precios.py =====
"""Mision 3 - Romper un import circular.

Antes:  tienda.py importaba inventario.py (para ver el stock) e inventario.py
importaba tienda.py (para saber los precios). Al arrancar, Python queda con un
modulo a medio cargar y da:
    ImportError: cannot import name 'stock' from partially initialized module
    'inventario' (most likely due to a circular import)

Arreglo: lo que los dos necesitan (los precios) se mueve a un TERCER modulo,
que no importa a ninguno. Ahora tienda -> precios <- inventario.
"""

PRECIOS = {"poción": 8, "antorcha": 3, "espada": 120}


def precio(objeto):
    return PRECIOS.get(objeto, 0)

# ===== mision3_inventario.py =====
"""Mision 3 - El inventario: usa precios, sin importar la tienda."""

from mision3_precios import precio

mochila = {"poción": 3, "antorcha": 5}
valor = sum([precio(objeto) * cantidad for objeto, cantidad in mochila.items()])
print("valor de la mochila:", valor)

# ===== mision3_tienda.py =====
"""Mision 3 - La tienda: usa precios, sin importar el inventario."""

from mision3_precios import precio

carrito = ["poción", "poción", "espada"]
print("total del carrito:", sum([precio(o) for o in carrito]))
```

### Encargo R01-N10-E1 · El módulo de los comerciantes

```meta
entrega: archivo
monedas: 1
xp: 15
entorno: local
extensiones: py, zip
```

#### Consigna

Los comerciantes quieren un módulo `conversiones.py` que todos puedan importar:
`celsius_a_fahrenheit(c)` y `convertir_moneda(cantidad, de, a)` entre cobre,
plata y oro (1 oro = 10 plata = 100 cobre), con `Decimal` y 2 decimales exactos.
Usalo desde otro archivo con un alias.

#### Criterio de aprobación

- `conversiones.py` tiene `celsius_a_fahrenheit(c)` y `convertir_moneda(cantidad, de, a)`.
- La moneda usa `Decimal` y 2 decimales exactos (1 oro = 10 plata = 100 cobre).
- Otro archivo lo importa con un alias (`import conversiones as conv`).

#### Solución de referencia

```python
# ===== conversiones.py =====
"""Encargo del Gremio - Modulo 'conversiones' para todos los comerciantes."""

from decimal import ROUND_HALF_UP, Decimal

# cuantas monedas de cobre vale cada moneda
TASAS = {"cobre": Decimal("1"), "plata": Decimal("10"), "oro": Decimal("100")}


def celsius_a_fahrenheit(c):
    return c * 9 / 5 + 32


def convertir_moneda(cantidad, de, a):
    """Convierte entre monedas del Valle con decimales exactos (2 decimales)."""
    en_cobre = Decimal(str(cantidad)) * TASAS[de]
    resultado = en_cobre / TASAS[a]
    return resultado.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


if __name__ == "__main__":
    print("prueba:", convertir_moneda(1, "oro", "plata"))

# ===== gremio_usar_conversiones.py =====
"""Encargo del Gremio - Dos comerciantes usan el mismo modulo."""

import conversiones as conv

print("forja a 1250 °C =", conv.celsius_a_fahrenheit(1250), "°F")
print("3.5 de oro =", conv.convertir_moneda(3.5, "oro", "plata"), "de plata")
print("47 de cobre =", conv.convertir_moneda(47, "cobre", "oro"), "de oro")
```

### Prueba del sello

#### ¿Qué diferencia hay entre `import math` y `from math import sqrt`?

`import math` trae el módulo entero y se usa con el prefijo (`math.sqrt`); `from math import sqrt` trae solo ese nombre y se usa directo (`sqrt`).

#### ¿Para qué sirve `__init__.py`? ¿Y `__main__.py`?

`__init__.py` marca una carpeta como **paquete** (y se ejecuta al importarlo); `__main__.py` es lo que se ejecuta al correr el paquete con `python -m paquete`.

#### ¿Cuánto vale `__name__` en el archivo que ejecutás? ¿Y en uno importado?

En el archivo que ejecutás vale `"__main__"`; en uno importado vale el nombre del módulo (por ejemplo `"dados"`).

#### ¿Por qué no conviene llamar `random.py` a un archivo tuyo?

Porque `import random` importaría **tu** archivo en lugar del de la biblioteca estándar (Python busca primero en la carpeta del programa).

#### ¿Qué es un import circular y cómo se resuelve?

Dos módulos que se importan entre sí: uno queda a medio cargar cuando el otro lo necesita. Se resuelve moviendo lo compartido a un tercer módulo.

#### ¿Qué diferencia hay entre la biblioteca estándar y una biblioteca externa?

La **estándar** viene con Python (`math`, `datetime`, `random`); una **externa** hay que instalarla con `pip` (por ejemplo `pygame` o `pandas`).

### Soluciones (docente)

Material original: `17-Python/11-Modulos` (soluciones completas en `soluciones/`).

El ejemplo del nodo es `stdlib.py` (corre en el navegador). El de paquetes (`main.py` + `juego/`) necesita varios archivos: mostrarlo en clase desde la carpeta original. Las misiones 1 y 3 y el encargo se entregan como archivo porque requieren varios módulos.

## R01-N11 · Jefe: la Hidra de las Mil Runas

```meta
tipo: jefe
padre: R01-N10
precio: 10
criatura: dragon
insignia: Sello de la Hidra
insignia_descripcion: Venciste a la Hidra de las Mil Runas: dominás los fundamentos de Python.
usa: prog.funciones, err.validacion, col.mapas
```

### Crónica

Desde la Casa de los Tomos se ve **el Paso** que sube al Bastión de las Escamas, tapado por algo enorme: la **Hidra de las Mil Runas**. Todas las runas torcidas del Valle bajo se juntaron en ella, y cada hechizo mal escrito le hace crecer dos cabezas.

—No se la vence con un solo conjuro —dice {mentor}—. Se la vence con **todo** lo que aprendiste, bien ordenado: **dividí** el problema en funciones chicas y **probá** cada parte.

### Objetivos

- Resolver un problema completo combinando todo lo del bloque.
- Dividir el programa en funciones chicas, cada una con una sola tarea.
- Validar lo que escribe el usuario sin que el programa se corte.

### Antes de empezar

Todos los nodos de Fundamentos. Este es un **proyecto integrador**: no hay teoría nueva.

### Explicación

#### Cómo se enfrenta a un jefe

Un problema grande asusta; varios problemas chicos, no. Antes de escribir código:

1. **Leé la consigna entera** y anotá qué datos hay (precios, inventario, oro) y qué estructura conviene para cada uno (¿lista? ¿diccionario?).
2. **Partí el problema en funciones**: una para comprar, otra para vender, otra para mostrar. Cada una recibe lo que necesita y **devuelve** el resultado.
3. **Armá el bucle principal** al final: lee una orden, decide qué función llamar y muestra el mensaje.
4. **Probá de a poco**: primero que compre, después que venda, después los errores. Usá la pestaña **Entrada** con varias órdenes, una por línea.

#### Un bucle de órdenes

Casi todos los programas interactivos tienen la misma forma:

```python
while True:
    partes = input("> ").strip().lower().split()
    if not partes:
        continue                      # línea vacía: pedir otra
    if partes[0] == "salir":
        break
    # … decidir qué hacer con partes[0], partes[1]…
```

`split()` separa la orden en palabras: `"comprar pocion 3"` → `["comprar", "pocion", "3"]`.

#### Funciones que no mienten

Una función que puede fallar (no alcanza el oro, el objeto no existe) **no debería cambiar nada** cuando falla. Revisá primero, modificá después:

```python
def comprar(inventario, oro, objeto, cantidad):
    if objeto not in PRECIOS:
        return oro, f"No vendemos {objeto}."   # nada cambió
    ...
```

### ¿Para qué sirve?

Este es el esqueleto de muchísimos programas reales: el sistema de caja de un kiosco, un gestor de stock, un bot que responde órdenes en un chat, la consola de administración de un servidor. Leer órdenes, validarlas, llamar a la función correcta y mostrar un resultado claro es lo que hace cualquier software que atiende a una persona.

### Errores habituales

La Hidra combina a todas las criaturas del bloque:

- **Goblin**: comparar `"3"` con un número. Convertí con `int()` **después** de verificar con `.isdigit()`.
- **Orco**: `partes[2]` cuando el usuario escribió solo `comprar pocion` → `IndexError`. Revisá `len(partes)` antes de usar las posiciones.
- **Orco**: `inventario[objeto]` de un objeto que no tenés da `KeyError`. Usá `inventario.get(objeto, 0)`.
- **Ogro**: descontar el oro **antes** de revisar si alcanza, y quedar con oro negativo.
- **Troll**: una función que modifica el inventario "a medias" y después falla.

### Micro-misión R01-N11-P1 · La cabeza del esqueleto

```meta
lugar: El Paso de la Hidra
personajes: Mia, Gheco, Tilo
criatura: esqueleto
carta: Leer un NameError | «name 'x' is not defined»: una variable mal escrita o usada antes de crearla
recompensa: xp 15, oro 15
```

#### Escena
La primera cabeza de la Hidra tiene forma de calavera. Grita `NameError` y tu hechizo de luz se apaga.

#### Gheco sugiere
Un `NameError` dice que usaste un nombre que Python no conoce. Leé el error de abajo hacia arriba: dice **qué nombre** es. Casi siempre es una letra cambiada o una mayúscula (`Fuerza` y `fuerza` son distintos).

#### Desafío
Encontrá el nombre mal escrito y corregilo.

#### Pasos
1. En el último `print`, `arma_Mia` está con mayúscula, pero la variable se llama `arma_mia`.
2. Cambiala por `arma_mia`.
3. Tocá **Ejecutar**. Tiene que salir `17`.

#### Código inicial
```python
def ataque(fuerza, arma):
    return fuerza + arma

fuerza_mia = 12
arma_mia = 5
print(ataque(fuerza_mia, arma_Mia))
```

#### Salida esperada
```
17
```

#### Solución
```python
def ataque(fuerza, arma):
    return fuerza + arma

fuerza_mia = 12
arma_mia = 5
print(ataque(fuerza_mia, arma_mia))
```

#### Al superarla
La cabeza de calavera se deshace. La Hidra ruge con las que le quedan.

#### Imagen
- La Hidra de las Mil Runas en el paso de montaña: cuerpo de serpiente gigante, cabezas distintas; una con forma de calavera grita «NameError».
- Mia, firme, con el pergamino en alto; Tilo detrás con la pértiga; Gheco ilumina.

### Micro-misión R01-N11-P2 · La cabeza del goblin

```meta
lugar: El Paso de la Hidra
personajes: Mia, Gheco, Tilo
criatura: goblin
carta: Leer un TypeError | «can only concatenate str (not "int") to str»: mezclaste texto y número
recompensa: xp 15, oro 15
```

#### Escena
La segunda cabeza es verde y flaca, con sonrisa de goblin. Tu hechizo de daño explota en chispas: `TypeError`.

#### Gheco sugiere
Un `TypeError` dice que mezclaste tipos que no se combinan, como texto y número con `+` (`"Hola" + 5`).

La solución más clara para armar mensajes con números es un f-string: `f"Tenés {puntos} puntos"`.

#### Desafío
Arreglá el mensaje del daño.

#### Pasos
1. No se puede sumar texto con un número (`"..." + danio`).
2. Cambiá el `print` por uno con f-string: `print(f"Le hacés {danio} de daño")`.
3. Tocá **Ejecutar**.

#### Código inicial
```python
danio = 17
print("Le hacés " + danio + " de daño")
```

#### Salida esperada
```
Le hacés 17 de daño
```

#### Solución
```python
danio = 17
print(f"Le hacés {danio} de daño")
```

#### Al superarla
La cabeza del goblin cae. Tilo grita de alegría y la Hidra lo mira; él se esconde detrás de vos.

#### Imagen
- Una cabeza verde de la Hidra con sonrisa de goblin explota en chispas.
- Tilo festejando y escondiéndose a la vez.

### Micro-misión R01-N11-P3 · La cabeza del orco

```meta
lugar: El Paso de la Hidra
personajes: Mia, Gheco, Tilo
criatura: orco
carta: Leer un IndexError | «list index out of range»: pediste una posición que no existe (se cuenta desde 0)
recompensa: xp 15, oro 15
```

#### Escena
La tercera cabeza tiene colmillos de orco. Para cortarla hay que golpear **cada** cabeza de una lista, pero tu bucle siempre se pasa de una.

#### Gheco sugiere
Un `IndexError` dice que pediste una posición que no existe. Si una lista tiene 3 elementos, las posiciones son 0, 1 y 2: `range(len(lista) + 1)` llega hasta 3, que se pasa.

Lo más simple: recorrer la lista directamente (`for x in lista:`), sin usar posiciones.

#### Desafío
Arreglá el bucle.

#### Pasos
1. `range(len(cabezas) + 1)` da una vuelta de más y se pasa de la lista.
2. Recorré la lista directo: `for cabeza in cabezas:`
3. En el `print`, usá `{cabeza}` en lugar de `{cabezas[i]}`.
4. Tocá **Ejecutar**. Tienen que salir las tres cabezas.

#### Código inicial
```python
cabezas = ["orco", "ogro", "hidra"]
for i in range(len(cabezas) + 1):
    print(f"Golpe a la cabeza {cabezas[i]}")
```

#### Salida esperada
```
Golpe a la cabeza orco
Golpe a la cabeza ogro
Golpe a la cabeza hidra
```

#### Solución
```python
cabezas = ["orco", "ogro", "hidra"]
for cabeza in cabezas:
    print(f"Golpe a la cabeza {cabeza}")
```

#### Al superarla
La cabeza de orco cae. Quedan dos: la del ogro y la central, la más grande.

#### Imagen
- Una cabeza con colmillos de orco cae; las cabezas restantes se agitan.
- Mia corre entre las rocas del paso.

### Micro-misión R01-N11-P4 · La cabeza del ogro

```meta
lugar: El Paso de la Hidra
personajes: Mia, Gheco, Tilo
criatura: ogro
carta: Errores de lógica | el programa corre sin errores… y da mal · se vencen probando con un caso que sabés calcular
recompensa: xp 20, oro 20
```

#### Escena
La cabeza del ogro no grita. Tu hechizo corre, no explota, no da error… y la cabeza no cae. El promedio de tus golpes da cualquier cosa.

#### Gheco sugiere
Hay errores que no muestran ningún mensaje: el programa termina tranquilo, pero el resultado está **mal**. Son errores de **lógica**, y se encuentran **probando** con datos de los que sabés la respuesta.

Con 10, 20 y 30, el promedio tiene que dar 20. ¿Da? Mirá la cuenta con cuidado: ¿qué se suma y por qué se divide?

#### Desafío
Encontrá el error de lógica.

#### Pasos
1. Mirá el renglón del `promedio`: tiene un `+ 1` que sobra.
2. Borralo: `promedio = sum(golpes) / len(golpes)`.
3. Tocá **Ejecutar**. Tiene que salir `Promedio: 20.0`.

#### Código inicial
```python
golpes = [10, 20, 30]
promedio = sum(golpes) / len(golpes) + 1
print(f"Promedio: {promedio}")
```

#### Salida esperada
```
Promedio: 20.0
```

#### Solución
```python
golpes = [10, 20, 30]
promedio = sum(golpes) / len(golpes)
print(f"Promedio: {promedio}")
```

#### Al superarla
La cabeza del ogro se derrumba en silencio, como cayó cada uno de sus errores: sin avisar.

#### Imagen
- Una cabeza de ogro de la Hidra se derrumba sin ruido.
- Mia, concentrada, comprueba una cuenta en el pergamino con el dedo.

### Micro-misión R01-N11-P5 · La cabeza central

```meta
lugar: El Paso de la Hidra
personajes: Mia, Gheco, Tilo, Ofidia
criatura: dragón
carta: Dividir para vencer | un problema grande = funciones chicas, cada una probada
recompensa: xp 25, oro 30
```

#### Escena
Queda la cabeza central, la más grande. Cada vez que le pegás con un hechizo largo y enredado, le crecen dos. {mentor}, desde lejos, dice una sola frase:
—Dividí.

#### Gheco sugiere
Un problema grande se vence **en partes**: funciones chicas que hacen una sola cosa cada una, y una que las junta. Cada parte se puede probar sola.

Acá, `danio` calcula el golpe y `sigue_viva` contesta si la vida es mayor que 0. La tercera, `combate`, ya las usa.

#### Desafío
Completá las dos funciones chicas; la tercera ya las usa.

#### Pasos
1. Hay dos `___`.
2. En `danio`: `return fuerza + arma`.
3. En `sigue_viva`: `return vida > 0`.
4. Tocá **Ejecutar**. Tiene que salir `Cae en 6 turnos`.

#### Código inicial
```python
def danio(fuerza, arma):
    ___

def sigue_viva(vida):
    ___

def combate(vida, fuerza, arma):
    turnos = 0
    while sigue_viva(vida):
        vida -= danio(fuerza, arma)
        turnos += 1
    return turnos

print(f"Cae en {combate(100, 12, 5)} turnos")
```

#### Salida esperada
```
Cae en 6 turnos
```

#### Solución
```python
def danio(fuerza, arma):
    return fuerza + arma

def sigue_viva(vida):
    return vida > 0

def combate(vida, fuerza, arma):
    turnos = 0
    while sigue_viva(vida):
        vida -= danio(fuerza, arma)
        turnos += 1
    return turnos

print(f"Cae en {combate(100, 12, 5)} turnos")
```

#### Al superarla
Seis golpes limpios, uno detrás de otro. La Hidra cae y el Paso queda en silencio.
Mirás tu túnica: **las runas del borde, desde los pies hasta la cintura, brillan en violeta**. Ya no se apagan.
{mentor} se acerca despacio. —En el Valle bajo aprendiste lo más difícil: que se aprende **escribiendo**. Arriba está el Bastión de las Escamas, y adentro, la Gran Biblioteca. Ahí te esperan cosas que no vas a poder leer sin equivocarte.

#### Imagen
- La cabeza central de la Hidra se desploma en el paso de montaña; polvo y runas que se apagan.
- Mia de pie, con la túnica encendida en violeta desde los pies hasta la cintura.
- Ofidia se acerca; Tilo y Gheco abrazados de alegría.
- Al fondo, el Bastión de las Escamas recortado contra la aurora.

### Micro-misión R01-N11-P6 · La tienda del Valle

```meta
lugar: El Paso de la Hidra
personajes: Mia, Gheco, Tilo
recompensa: xp 30, monedas 6
antes: R01-N11-M1
```

#### Escena
Al pie del Paso, un mercader aprovecha que la Hidra cayó y arma una tienda. Pero no sabe cobrar: se le mezclan las cuentas.
—Que se pueda comprar, vender a mitad de precio y ver el inventario —dice Tilo—. Y que avise si no te alcanza.

#### Gheco sugiere
Un `while` que lee órdenes con `input` y las parte en palabras con `split()` (por ejemplo, `"comprar pocion 2".split()` da `["comprar", "pocion", "2"]`).

Con `if` / `elif` elegís qué hacer según la primera palabra. Antes de cambiar el oro o el inventario, revisá que se pueda (que alcance, que el objeto exista, que la cantidad sea un número); si no, avisá y no toques nada.

#### Desafío
Escribí la tienda del Valle. Empezás con **100 de oro** y el inventario vacío. Los precios son:

```python
PRECIOS = {"pocion": 12, "antorcha": 3, "cuerda": 5, "espada": 60}
```

El programa lee órdenes hasta que escribas `salir`:

- `comprar <objeto> <cantidad>`: descuenta el oro y suma al inventario. Si el objeto no existe o no alcanza el oro, avisa y no cambia nada.
- `vender <objeto> <cantidad>`: se vende a **la mitad** del precio (división entera). Si no tenés suficientes, avisa.
- `inventario`: muestra el oro y los objetos, ordenados y alineados.
- Cualquier otra cosa: muestra cómo se usa, sin cortar el programa.

Al salir, muestra el inventario final. Usá **una función por orden**.

**Para superarla:**
- Tiene funciones separadas para comprar, vender y mostrar; el bucle principal solo decide cuál llamar.
- Nunca queda oro negativo ni cantidades negativas.
- Una orden mal escrita (objeto inexistente, cantidad que no es número, faltan palabras) muestra un aviso y el programa sigue.
- Con la entrada de ejemplo, el resultado final es 70 de oro y 2 pociones.

#### Pasos
1. `def comprar(inventario, oro, objeto, cantidad):` devuelve `oro, mensaje`. Si el objeto no está en `PRECIOS`: `return oro, f"No vendemos {objeto}."`. Calculá `costo = PRECIOS[objeto] * cantidad`; si es mayor que el oro, `return oro, f"No te alcanza: {cantidad} {objeto} cuestan {costo}."`. Si alcanza, sumalo al inventario con `inventario.get(objeto, 0) + cantidad` y `return oro - costo, f"Compraste {cantidad} {objeto} por {costo}."`
2. `def vender(...)`: si `inventario.get(objeto, 0) < cantidad`, `return oro, f"No tenés {cantidad} {objeto}."`. Si no, restá la cantidad (y borrá el objeto si queda en 0), `pago = PRECIOS[objeto] // 2 * cantidad` y `return oro + pago, f"Vendiste {cantidad} {objeto} por {pago}."`
3. `def mostrar(inventario, oro):` → `print(f"Oro: {oro}")` y cada objeto de `sorted(inventario.items())` con `print(f"  {objeto:<10}{cantidad:>3}")`.
4. Borrá los comentarios. `while True:` → `partes = input("> ").strip().lower().split()`. Si está vacío, `continue`.
5. Si `partes[0] == "salir"`, `break`. Si es `"inventario"`, `mostrar(...)` y `continue`.
6. Si la orden no es comprar ni vender, o `len(partes) != 3`, o `not partes[2].isdigit()`: mostrá el `"Usá: ..."` de la salida y `continue`.
7. Llamá a `comprar` o `vender` con `partes[1]` y `int(partes[2])`, guardá `oro, mensaje = ...` y `print(mensaje)`.
8. Después del bucle: `print("¡Hasta la próxima!")` y `mostrar(inventario, oro)`.
9. Tocá **Ejecutar** y compará.

#### Código inicial
```python
PRECIOS = {"pocion": 12, "antorcha": 3, "cuerda": 5, "espada": 60}

inventario = {}
oro = 100

# 1. Escribí las funciones comprar, vender y mostrar.
# 2. Escribí el bucle que lee órdenes hasta "salir".
```

#### Entrada
```
comprar pocion 3
comprar espada 2
comprar dragon 1
vender pocion 1
comprar cuerda muchas
inventario
salir
```

#### Salida esperada
```
> Compraste 3 pocion por 36.
> No te alcanza: 2 espada cuestan 120.
> No vendemos dragon.
> Vendiste 1 pocion por 6.
> Usá: comprar <objeto> <cantidad>, vender <objeto> <cantidad>, inventario o salir.
> Oro: 70
  pocion      2
> ¡Hasta la próxima!
Oro: 70
  pocion      2
```

#### Solución
```python
"""Jefe de Fundamentos - La tienda del Valle."""

PRECIOS = {"pocion": 12, "antorcha": 3, "cuerda": 5, "espada": 60}


def comprar(inventario, oro, objeto, cantidad):
    """Devuelve el oro que queda y un mensaje. No cambia nada si no alcanza."""
    if objeto not in PRECIOS:
        return oro, f"No vendemos {objeto}."
    costo = PRECIOS[objeto] * cantidad
    if costo > oro:
        return oro, f"No te alcanza: {cantidad} {objeto} cuestan {costo}."
    inventario[objeto] = inventario.get(objeto, 0) + cantidad
    return oro - costo, f"Compraste {cantidad} {objeto} por {costo}."


def vender(inventario, oro, objeto, cantidad):
    """Se vende a la mitad del precio. No cambia nada si no tenés suficientes."""
    if inventario.get(objeto, 0) < cantidad:
        return oro, f"No tenés {cantidad} {objeto}."
    inventario[objeto] -= cantidad
    if inventario[objeto] == 0:
        del inventario[objeto]
    pago = PRECIOS[objeto] // 2 * cantidad
    return oro + pago, f"Vendiste {cantidad} {objeto} por {pago}."


def mostrar(inventario, oro):
    print(f"Oro: {oro}")
    for objeto, cantidad in sorted(inventario.items()):
        print(f"  {objeto:<10}{cantidad:>3}")


inventario = {}
oro = 100
while True:
    partes = input("> ").strip().lower().split()
    if not partes:
        continue
    orden = partes[0]
    if orden == "salir":
        break
    if orden == "inventario":
        mostrar(inventario, oro)
        continue
    if orden not in ("comprar", "vender") or len(partes) != 3 or not partes[2].isdigit():
        print("Usá: comprar <objeto> <cantidad>, vender <objeto> <cantidad>, inventario o salir.")
        continue
    objeto, cantidad = partes[1], int(partes[2])
    if orden == "comprar":
        oro, mensaje = comprar(inventario, oro, objeto, cantidad)
    else:
        oro, mensaje = vender(inventario, oro, objeto, cantidad)
    print(mensaje)

print("¡Hasta la próxima!")
mostrar(inventario, oro)
```

#### Al superarla
La tienda cierra el día con las cuentas justas. El mercader te regala una cuerda.
—Por las dudas, para el Bastión.

#### Imagen
- Una tienda de campaña con toldo verde al pie de un paso de montaña, con barriles y sogas.
- Un mercader bajito cuenta monedas; Tilo carga una espada nueva; Mia y Gheco revisan una lista.

### Micro-misión R01-N11-P7 · El informe de la batalla

```meta
lugar: El Paso de la Hidra
personajes: Mia, Gheco, Ofidia, Tilo
recompensa: xp 30, monedas 6
antes: R01-N11-M2
```

#### Escena
{mentor} quiere un informe de la batalla del Valle bajo. Tilo anotó cada golpe en una tira larga de papel: criatura, daño y turno.
—Cuánto daño recibió cada una, cuál cayó y en qué turno pegamos más —dice {mentor}—. Lo que pasó, contado con números.

#### Gheco sugiere
Una función que recorra los golpes y sume el daño de cada criatura en un diccionario, con el patrón de contar: `danio[criatura] = danio.get(criatura, 0) + golpe`.

Después, para cada criatura, compará su daño total con su vida: si el daño llegó a la vida, cayó.

#### Desafío
La compañía anotó cada golpe de la batalla como una tupla `(criatura, daño, turno)`:

```python
golpes = [
    ("slime", 12, 1), ("goblin", 7, 1), ("slime", 9, 2), ("orco", 15, 2),
    ("goblin", 11, 3), ("slime", 4, 3), ("orco", 20, 4), ("hidra", 30, 4),
    ("hidra", 25, 5), ("goblin", 6, 5),
]
VIDA = {"slime": 20, "goblin": 30, "orco": 40, "hidra": 80}
```

Armá el informe:

1. Una función `danio_por_criatura(registro)` que devuelva un diccionario con el daño total de cada criatura.
2. Mostrá cada criatura con su daño, de mayor a menor, y qué porcentaje de su vida representa.
3. La criatura que recibió más golpes (con `Counter`) y el daño promedio por golpe con un decimal.
4. Una función `derrotadas(totales, vidas)` que devuelva un **conjunto** con las criaturas cuyo daño alcanzó su vida. Mostrá las derrotadas y las que siguen en pie.

**Para superarla:**
- `danio_por_criatura` y `derrotadas` son funciones que reciben los datos y **devuelven** el resultado (no usan variables globales).
- El listado está ordenado de mayor a menor daño con `sorted(..., key=lambda ...)`.
- `derrotadas` devuelve un `set` y las que siguen en pie se calculan con una resta de conjuntos.

#### Pasos
1. Borrá el comentario. Copiá `golpes` y `VIDA` de la consigna.
2. `def danio_por_criatura(registro):` → `total = {}`, `for criatura, danio, _turno in registro:` → `total[criatura] = total.get(criatura, 0) + danio`, y `return total`.
3. `def derrotadas(totales, vidas):` → `return {criatura for criatura, danio in totales.items() if danio >= vidas[criatura]}`.
4. `totales = danio_por_criatura(golpes)`, `print("Daño por criatura:")` y un `for` con `sorted(totales.items(), key=lambda par: par[1], reverse=True)`. Mostrá cada una con `print(f"  {criatura:<8}{danio:>4}  ({danio / VIDA[criatura]:.0%} de su vida)")`.
5. `golpeadas = Counter(criatura for criatura, _d, _t in golpes)` y `print("La más golpeada:", golpeadas.most_common(1)[0][0])`.
6. El promedio: `sum(d for _c, d, _t in golpes) / len(golpes)` con `:.1f`.
7. `print("Derrotadas:", sorted(derrotadas(totales, VIDA)))` y `print("Siguen en pie:", sorted(set(VIDA) - derrotadas(totales, VIDA)))`.
8. Tocá **Ejecutar** y compará.

#### Código inicial
```python
from collections import Counter

# Escribí tu programa acá
```

#### Salida esperada
```
Daño por criatura:
  hidra     55  (69% de su vida)
  orco      35  (88% de su vida)
  slime     25  (125% de su vida)
  goblin    24  (80% de su vida)
La más golpeada: slime
Daño promedio por golpe: 13.9
Derrotadas: ['slime']
Siguen en pie: ['goblin', 'hidra', 'orco']
```

#### Solución
```python
"""Jefe de Fundamentos - El informe de la batalla."""
from collections import Counter

# (criatura, daño que recibió, turno)
golpes = [
    ("slime", 12, 1), ("goblin", 7, 1), ("slime", 9, 2), ("orco", 15, 2),
    ("goblin", 11, 3), ("slime", 4, 3), ("orco", 20, 4), ("hidra", 30, 4),
    ("hidra", 25, 5), ("goblin", 6, 5),
]
VIDA = {"slime": 20, "goblin": 30, "orco": 40, "hidra": 80}


def danio_por_criatura(registro):
    total = {}
    for criatura, danio, _turno in registro:
        total[criatura] = total.get(criatura, 0) + danio
    return total


def derrotadas(totales, vidas):
    return {criatura for criatura, danio in totales.items() if danio >= vidas[criatura]}


totales = danio_por_criatura(golpes)
print("Daño por criatura:")
for criatura, danio in sorted(totales.items(), key=lambda par: par[1], reverse=True):
    print(f"  {criatura:<8}{danio:>4}  ({danio / VIDA[criatura]:.0%} de su vida)")

golpeadas = Counter(criatura for criatura, _d, _t in golpes)
print("La más golpeada:", golpeadas.most_common(1)[0][0])
print(f"Daño promedio por golpe: {sum(d for _c, d, _t in golpes) / len(golpes):.1f}")
print("Derrotadas:", sorted(derrotadas(totales, VIDA)))
print("Siguen en pie:", sorted(set(VIDA) - derrotadas(totales, VIDA)))
```

#### Al superarla
{mentor} lee el informe de punta a punta y lo enrolla.
—Esto queda en el Valle. Para quien venga después.

#### Imagen
- El Paso de la Hidra en calma, con escamas violetas desparramadas en las rocas.
- Ofidia enrolla un pergamino largo; Tilo señala una escama; Mia y Gheco miran el cielo despejado.

### Encargo R01-N11-E1 · La libreta del almacén

```meta
entrega: codigo
monedas: 2
xp: 20
```

#### Consigna

El almacén del pueblo anota los fiados en una libreta. Escribí un programa que lea órdenes hasta `cerrar`:

- `anotar <cliente> <monto>`: suma el monto a la deuda del cliente.
- `pagar <cliente> <monto>`: la resta (sin dejarla negativa).
- `libreta`: muestra los clientes que deben algo, de mayor a menor deuda, y el total.

#### Criterio de aprobación

- Usa un diccionario cliente → deuda y funciones para cada orden.
- Valida las órdenes y los montos sin cortar el programa.
- La libreta sale ordenada de mayor a menor deuda, con el total.

### Prueba del sello

#### ¿Por qué conviene que `comprar` revise todo antes de modificar el inventario?

Para que, si algo falla (no existe el objeto, no alcanza el oro), el estado quede exactamente como estaba. Si modifica primero y falla después, queda "a medias".

#### ¿Qué estructura usarías para el inventario y por qué?

Un diccionario objeto → cantidad: se busca por nombre al instante y se actualiza con `get(objeto, 0) + cantidad`.

#### ¿Cómo evitás el `IndexError` cuando el usuario escribe una orden incompleta?

Revisando `len(partes)` antes de usar `partes[1]` o `partes[2]`.

#### ¿Qué ventaja tiene que las funciones devuelvan el oro en lugar de modificar una variable global?

Se pueden probar por separado y no hay sorpresas: todo lo que cambia entra por los parámetros y sale por el `return`.

### Soluciones (docente)

Proyecto integrador nuevo (no está en la carpeta original). Tiempo estimado: una clase y media. Sugerencia: resolver en clase la primera función (`comprar`) entre todos y dejar el resto como misión.
