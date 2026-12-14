# CURSO

```meta
slug: python
titulo: Python: El Valle de la Serpiente
lenguaje: python
nivel: desde_cero
descripcion_corta: Python completo desde cero: de la primera runa a tus propias herramientas.
precio_raiz: 10
dias_abono: 30
destacado: si
publicado: si
micromisiones_completan: si
```

### Descripción

Aprendé **Python completo, desde cero**. No hace falta saber programar: cada tema se explica antes de usarse.

Cada tema es un **nodo** del árbol. En cada uno leés la explicación, probás el ejemplo y resolvés las **micro-misiones**, que se comprueban solas (Python corre acá mismo, en tu navegador): las que vienen de una misión te dan escamas para abrir el siguiente. Algunos nodos tienen además un **proyecto** que corrige el profe. Cada rama termina con un **jefe**, que junta todo lo que aprendiste.

Al final del camino principal llegás a la **Encrucijada**, de donde salen las Sendas optativas: videojuegos con pygame y Python aplicado (datos, inteligencia artificial y robótica).

> Claridad antes que complejidad. La historia motiva; la explicación técnica enseña.

### Temario

- Primeros programas, tipos y operadores
- Textos, decisiones y bucles
- Listas, tuplas, diccionarios y conjuntos
- Funciones, alcance, recursión y módulos
- Clases, herencia y polimorfismo
- Excepciones, JSON y CSV
- Generadores, programación funcional y decoradores
- Anotaciones de tipos, asyncio y rendimiento

# DICCIONARIO

| clave | singular | plural | género | descripción | historia | ámbito |
|---|---|---|---|---|---|---|
| coin.course | escama | escamas | f | La moneda del Valle: se gana superando las micro-misiones que vienen de una misión (y aprobando los proyectos y las misiones de las Sendas) y abre los nodos del curso. | | curso |
| mentor.name | Ofidia | | f | Mujer alta de pelo verde, con un vestido de escamas esmeralda y una corona de serpientes vivas: la guardiana del Valle de la Serpiente. | Nadie sabe cuántos años tiene. Enseñó la lengua del Valle a todos los que cruzaron el portal antes que Mia, y todavía se acuerda de sus errores. | curso |
| world.region | Valle de la Serpiente | | m | La región del mundo cuya lengua arcana es Python. | | curso |
| story.course_intro | Bienvenida al Valle | | f | | Una noche, leyendo, Mia vio abrirse en la pared una espiral de luz verde. La tocó, y despertó en el {region} con un **pergamino en blanco** en la mano que no es suyo.<br><br>Soy {mentor}, la guardiana de este Valle. Acá la magia no se recita: **se escribe**. Todo lo que Mia escriba en ese pergamino, el Intérprete lo va a leer y lo va a hacer realidad, línea por línea.<br><br>Vos vas a ser su mente: cada micro-misión que resuelvas la hace avanzar, cada tema que domines rompe un sello y las micro-misiones más difíciles te dan escamas para abrir el siguiente. | curso |
| story.branch_completed | ¡Rama completada! | | f | | —Bien hecho, Mia —dice {mentor}—. Otra parte del Valle ya habla tu lengua, y otra parte de tu túnica se enciende. | curso |
| story.course_completed | ¡Dominaste la lengua del Valle! | | f | | El reloj del Valle vuelve a andar. Mia levanta el pergamino, ya lleno, contra la luz, y por fin se lee la marca de agua: un vitral y, debajo, «para quien llegue».<br><br>—Ya no sos aprendiz, Mia —dice {mentor}—. Desde la Encrucijada salen caminos que pocos recorren: las Sendas del Valle, y el que baja hacia las Forjas. Elegí el tuyo. | curso |
| story.portal_piece | Lo que vio Ofidia | | f | La pieza del misterio del portal que se lee al terminar este curso (Mis Crónicas). | Hace mucho cruzó el Valle un viajero con las manos manchadas de plomo. Me preguntó cuál era la lengua más clara del mundo, la que cualquiera pudiera leer. Le dije que la mía. Sonrió y siguió camino hacia las Forjas. | curso |
| beast.slime | slime | slimes | m | Nace de los errores de sintaxis e indentación. | Los slimes brotan de las comillas sin cerrar, los paréntesis olvidados y las sangrías torcidas. Son débiles, pero están en todos lados: el programa ni siquiera arranca hasta que los eliminás. | curso |
| beast.goblin | goblin | goblins | m | Nace de mezclar tipos que no combinan. | Los goblins roban en silencio: suman texto con números, convierten lo que no se puede convertir. Su firma es el TypeError y el ValueError. | curso |
| beast.skeleton | esqueleto | esqueletos | m | Nace de los nombres que no existen. | Los esqueletos son nombres sin cuerpo: una variable mal escrita, una mayúscula de más, algo que se usa antes de crearse. Gritan NameError y AttributeError. | curso |
| beast.orc | orco | orcos | m | Nace de los índices y las claves que no existen. | Los orcos atacan cuando pedís el elemento que no está: el índice fuera de rango, la clave que nadie guardó. Su grito es IndexError o KeyError. | curso |
| beast.ogre | ogro | ogros | m | Nace de los errores de lógica: el programa corre, pero hace otra cosa. | El ogro es el más traicionero: no hay traceback ni mensaje. El programa termina tranquilo… y el resultado está mal. Solo lo vence quien prueba sus programas. | curso |
| beast.troll | troll | trolls | m | Nace del estado compartido: dos nombres que tocan el mismo objeto. | El troll vive debajo de los puentes entre variables: cambiás una lista acá y aparece cambiada allá. Se alimenta de alias, defaults mutables y variables globales. | curso |
| beast.dragon | dragón | dragones | m | Guardián de los jefes: un problema grande hecho de problemas chicos. | Un dragón no se vence de un golpe. Se lo divide en partes, se vence cada una y recién entonces cae. | curso |

## R00-N01 · Clase 0 · Hola, Python

```meta
tipo: raiz
criatura: slime
temas: prog.entorno, prog.salida, prog.entrada
```

### Crónica

Una noche, leyendo como siempre, Mia vio abrirse en la pared de su cuarto una **espiral de luz verde**. La tocó. Ahora despierta a la orilla de un río, en un valle desconocido, con un **pergamino en blanco** en la mano que no es suyo.

Del agua sale caminando una mujer de pelo verde, con un vestido de escamas esmeralda y una corona de serpientes: **{mentor}**, la guardiana del Valle. Sobre el hombro de Mia parpadea un gecko de luz con antiparras: **Gheco**.

—Acá la magia no se recita, Mia: se **escribe** —dice {mentor}—. Todo lo que escribas en ese pergamino, el Intérprete lo va a leer y lo va a hacer realidad, línea por línea.

### Objetivos

- Escribir y ejecutar tus primeros programas en Python.
- Mostrar texto con `print`, guardar valores en variables y pedir datos con `input`.
- **Leer los mensajes de error** (el traceback) de abajo hacia arriba.

### Antes de empezar

Nada: este es el punto de partida. En la plataforma podés ejecutar Python directamente en el navegador. Si además querés tenerlo en tu compu, abajo, en **Requisitos**, está qué instalar.

### Explicación

#### Requisitos: qué instalar en tu compu
Para hacer el curso **no hace falta instalar nada**: todo corre en el navegador. Esto es **para practicar en tu compu** y para los proyectos de más adelante.

**1. Python 3** (el intérprete).
- **Windows:** entrá a [python.org/downloads](https://www.python.org/downloads/), bajá el instalador y, **antes de tocar Instalar, marcá la casilla «Add python.exe to PATH»** (si no, la consola no lo encuentra).
- **Linux (Ubuntu, Debian):** ya viene instalado. Si no está: `sudo apt install python3`.
- **Para comprobar que quedó:** abrí **PowerShell** (Windows) o la **terminal** (Linux) y escribí `python --version` (Windows) o `python3 --version` (Linux). Tiene que aparecer algo como `Python 3.12…`.

**2. Un editor.** Python trae uno simple, **IDLE** (buscalo en el menú de inicio). Más adelante podés usar [VS Code](https://code.visualstudio.com) con la extensión **Python** (de Microsoft).

**Tu primer programa en la compu:**
1. Creá una carpeta, por ejemplo `mis-programas`.
2. Adentro, un archivo `hola.py` con la línea `print("Hola")` (en IDLE: *File → New File*, y guardalo ahí).
3. En la consola, entrá a la carpeta (`cd mis-programas`) y ejecutalo: `python hola.py` (Windows) o `python3 hola.py` (Linux). En IDLE alcanza con apretar **F5**.


#### Qué es Python y qué es "ejecutar"

Un programa es un archivo de texto con instrucciones. **Python** es el lenguaje en que las escribimos, y el **intérprete** es el programa que lee ese archivo y hace lo que dice, **de arriba hacia abajo, una línea por vez**. Los archivos de Python terminan en `.py`.

```bash
python3 hola.py        # el intérprete lee y ejecuta hola.py
```

#### El REPL: probar de a una línea

Si en la terminal escribís solo `python3`, se abre el **REPL** (*Read-Eval-Print Loop*). Aparece `>>>` y cada línea que escribís se ejecuta al instante. Es ideal para probar cosas chicas:

```
>>> 2 + 3
5
>>> nombre = "Mia"
>>> nombre
'Mia'
>>> exit()
```

#### `print`: mostrar en pantalla

- `print("texto")` muestra el texto y pasa a la línea siguiente.
- `print(a, b, c)` muestra varios valores separados por un espacio.
- `sep=" | "` cambia ese separador. `end=""` evita el salto de línea final.
- El texto va entre comillas: `"así"` o `'así'`. Sin comillas, Python cree que es un **nombre** de variable.

#### Comentarios y docstrings

- `# comentario`: Python lo ignora. Es para las personas que leen el código.
- `"""texto"""` al principio de un archivo es el **docstring**: la descripción del programa.

#### Variables

Una variable es un **nombre que apunta a un valor**: `oro = 15`.

- El `=` **no** significa "es igual": significa "que `oro` apunte a 15".
- Se puede reasignar: `oro = oro + 10` calcula `oro + 10` con el valor viejo y después hace que `oro` apunte al resultado.
- Nombres válidos: letras, números y `_`, sin empezar con número. Por convención se usan minúsculas con guion bajo: `vida_maxima`, no `VidaMaxima`.
- **Mayúsculas y minúsculas importan**: `vida` y `Vida` son dos nombres distintos.

#### f-strings: texto con valores adentro

`f"Tenés {oro} monedas"`: la `f` antes de las comillas permite poner **expresiones** entre `{ }`. Python las calcula y las inserta en el texto: `f"Te faltan {100 - oro}"`.

#### `input`: pedirle datos al usuario

`nombre = input("¿Cómo te llamás? ")` muestra la pregunta, espera a que el usuario escriba y apriete Enter, y guarda lo que escribió. **Siempre devuelve texto**: si el usuario escribe `17`, recibís `"17"`. Para usarlo como número: `int(input(...))` (se ve a fondo en el próximo nodo).

En la plataforma, lo que "tipea" el usuario va en la pestaña **Entrada** de la consola: una línea por cada `input()`.

#### La indentación es parte del lenguaje

Los espacios al principio de la línea **tienen significado** en Python: marcan qué líneas pertenecen a un bloque (lo vas a usar con `if` y los bucles). Una línea con espacios de más, sin motivo, es un error.

### Código de ejemplo

```python
"""Hola Python: print, comentarios, variables y f-strings."""

# Esto es un comentario: todo lo que sigue a '#' en la línea se ignora.

# --- print: mostrar texto ---
print("Hola, Codexia")
print("Mia", "despierta", "en", "el", "Valle")

# sep= cambia el separador y end= lo que va al final.
print("fuego", "agua", "tierra", sep=" | ")
print("Cargando", end="")
print("...", end="")
print(" listo")

# --- variables: un NOMBRE que apunta a un VALOR ---
nombre = "Mia"
nivel = 1
oro = 15

print("Heroína:", nombre)
print("Nivel:", nivel, "- Oro:", oro)

# Una variable se puede reasignar.
oro = oro + 10
print("Encontró un cofre. Oro:", oro)

# --- f-strings: valores incrustados entre llaves ---
print(f"{nombre} tiene {oro} monedas de oro")
print(f"Le faltan {100 - oro} para comprar una espada")

print("Fin del primer pergamino")
```

### Salida esperada

```
Hola, Codexia
Mia despierta en el Valle
fuego | agua | tierra
Cargando... listo
Heroína: Mia
Nivel: 1 - Oro: 15
Encontró un cofre. Oro: 25
Mia tiene 25 monedas de oro
Le faltan 75 para comprar una espada
Fin del primer pergamino
```

### ¿Para qué sirve?

Todo programa, por grande que sea, empieza con esto: guardar datos en variables, mostrarlos y pedirle datos a quien lo usa. Un cajero automático te pide la clave (`input`), guarda tu saldo (una variable) y te muestra un ticket (`print` con formato). Con Python se hacen páginas web, análisis de datos, inteligencia artificial, robots y juegos: todo arranca con líneas como estas.

### Errores habituales

Cuando algo sale mal, Python muestra un **pergamino de la maldición**: el *traceback*. **Leelo de abajo hacia arriba**:

1. **La última línea** dice **qué** pasó: el tipo de error y una descripción.
2. **Arriba**, `File "...", line N` dice **dónde**: el archivo y el número de línea.
3. Las marcas `^^^^` señalan la parte exacta de la línea.

**Slime: comillas sin cerrar** (`SyntaxError`). El programa no llega a ejecutarse ni una línea:

```
  File "slime.py", line 1
    print("Un slime aparece)
          ^
SyntaxError: unterminated string literal (detected at line 1)
```

**Slime: indentación de más** (`IndentationError`):

```
  File "slime.py", line 2
    vida = 30
IndentationError: unexpected indent
```

**Esqueleto: nombre que no existe** (`NameError`). Python hasta te sugiere la corrección:

```
NameError: name 'Vida' is not defined. Did you mean: 'vida'?
```

**Goblin: convertir un texto que no es un número** (`ValueError`), por ejemplo si escribís `diez` en vez de `10`:

```
ValueError: invalid literal for int() with base 10: 'diez'
```

Otros clásicos:

- **Olvidar las comillas**: `print(Hola)` → `NameError` (busca una variable `Hola`).
- **Escribir `Print`** con mayúscula → `NameError`.
- **Sumar texto y número**: `"Oro: " + 15` da `TypeError`, así que usá una f-string.

### Micro-misión R00-N01-P1 · El pergamino habla

```meta
lugar: Orilla del río, junto a la Aldea del Script
personajes: Mia, Gheco, Ofidia
carta: print | print("texto") · print(a, b, sep=" | ")
recompensa: xp 10
```

#### Escena
Abrís los ojos. Pasto húmedo, el ruido de una cascada y un cielo verde que se mueve como agua. En tu mano hay un **pergamino en blanco** que no es tuyo. El río tiembla y se abre. Del agua sale caminando una mujer alta, de pelo verde larguísimo, con un vestido hecho de escamas esmeralda y una corona de serpientes que se mueven despacio. No se moja.

—Te estaba esperando —dice, con una voz tranquila que suena como el río—. Soy **{mentor}**, la guardiana de este Valle. Acá la magia **no se recita, Mia: se escribe**. Lo que escribas en ese pergamino, el **Intérprete** lo hace realidad.

Te quedás quieta. Hay mil preguntas en tu cabeza y ninguna respuesta en el pergamino. Algo cian parpadea sobre tu hombro: un **gecko de luz**, con antiparras de aviador, que te saluda con la cola.

—¡Hola! Soy **Gheco**. No te asustes: en este Valle todos empezamos igual. Lo primero es que el pergamino **hable**. Decile quién sos.

#### Gheco sugiere
En Python hay una **función** que se llama `print()`. Una función es una orden con nombre que hace un trabajo; `print` sirve para mostrar algo en la pantalla. Lo que querés mostrar va entre los paréntesis.

Si es un texto, va **entre comillas**:

```python
print("Hola, Valle")
```

Muestra **Hola, Valle**. Las comillas no se ven: solo marcan dónde empieza y dónde termina el texto. Sin comillas, Python cree que es el nombre de algo y se queja de que no lo conoce.

Cuando termines, tocá **Ejecutar**.

#### Desafío
Hacé que el pergamino diga exactamente: `Me llamo Mia y vengo de muy lejos.`

#### Pasos
1. Debajo del comentario, escribí `print(`.
2. Adentro, entre comillas, la frase exacta: `"Me llamo Mia y vengo de muy lejos."`
3. Cerrá con `)`. Queda: `print("Me llamo Mia y vengo de muy lejos.")`
4. Tocá **Ejecutar**. Tiene que aparecer la frase.

#### Código inicial
```python
# Escribí abajo tu primer conjuro
```

#### Salida esperada
```
Me llamo Mia y vengo de muy lejos.
```

#### Solución
```python
print("Me llamo Mia y vengo de muy lejos.")
```

#### Al superarla
Las letras aparecen solas en el pergamino, en tinta verde que brilla. {mentor} asiente despacio.
—Escribiste, y pasó. Así funciona todo acá.

#### Imagen
- Plano general: la orilla de un río en un valle verde, de noche, con auroras cian.
- Mia, sentada en el pasto, recién despierta, con su túnica violeta de runas **apagadas** y un pergamino en las manos donde brilla una línea de texto verde.
- Del río sale Ofidia: mujer alta, pelo verde larguísimo, vestido de escamas esmeralda con el símbolo de Python en el pecho, corona de serpientes; serena.
- Gheco flota sobre el hombro de Mia.

### Micro-misión R00-N01-P2 · Lo que se anota no se olvida

```meta
lugar: Orilla del río, junto a la Aldea del Script
personajes: Mia, Gheco, Ofidia
carta: Variables | nombre = valor · escamas = escamas + 5
recompensa: xp 10
```

#### Escena
{mentor} se arrodilla junto a vos, se arranca **cinco escamas brillantes** del vestido y las deja en el pasto.
—Son tuyas. En el Valle, lo que querés recordar lo anotás con un **nombre**. Anotá quién sos y cuántas escamas tenías antes… y cuántas tenés ahora.

#### Gheco sugiere
Una **variable** es un nombre que guarda un valor para usarlo después, como una etiqueta pegada en una caja:

```python
monedas = 3
```

Ojo: acá el `=` no es el «igual» de matemática. Quiere decir «guardá en `monedas` lo que está a la derecha».

Para sumarle algo, calculás con el valor que tiene y lo volvés a guardar en la misma variable:

```python
monedas = monedas + 2   # ahora vale 5
```

Python primero hace la cuenta de la derecha (3 + 2) y después la guarda.

#### Desafío
Completá la línea que falta para que Mia pase de 0 a 5 escamas.

#### Pasos
1. Buscá la línea `escamas = ___`.
2. Cambiá `___` por `escamas + 5`. Queda: `escamas = escamas + 5`
3. Tocá **Ejecutar**. Tiene que salir `Mia tiene 5 escamas` en la segunda línea.

#### Código inicial
```python
nombre = "Mia"
escamas = 0
print(nombre, "tiene", escamas, "escamas")

escamas = ___
print(nombre, "tiene", escamas, "escamas")
```

#### Salida esperada
```
Mia tiene 0 escamas
Mia tiene 5 escamas
```

#### Solución
```python
escamas = escamas + 5
```

#### Al superarla
Las cinco escamas se elevan y se pegan al borde del pergamino, como un sello.
—Ahora el pergamino sabe cuántas tenés —dice Gheco—. Y no se va a olvidar.

#### Imagen
- Primer plano de las manos de Mia sosteniendo el pergamino.
- Cinco escamas esmeralda flotan hacia él, dejando una estela de luz.
- En el pergamino brilla `escamas = escamas + 5`.
- Gheco, al lado, aplaudiendo con las patitas.

### Micro-misión R00-N01-P3 · La ficha del pergamino

```meta
lugar: Orilla del río, junto a la Aldea del Script
personajes: Mia, Gheco, Ofidia
carta: f-strings | f"Tenés {oro} monedas" · # un comentario
recompensa: xp 10
```

#### Escena
—Cada aprendiz del Valle tiene su ficha —dice {mentor}—. Una sola línea que diga quién es, qué tiene y cuánto le falta. Para romper el primer sello del Valle hacen falta **10 escamas**.

#### Gheco sugiere
Para mezclar texto y valores en un solo mensaje, se usa un **f-string**: una `f` justo antes de las comillas. Lo que pongas entre llaves `{ }` se **calcula** y se mete en el texto:

```python
vidas = 3
print(f"Te quedan {vidas} vidas y {vidas * 2} corazones")
```

Muestra `Te quedan 3 vidas y 6 corazones`.

Lo que va después de un `#` es un **comentario**: Python lo ignora. Son notas para quien lee el código.

#### Desafío
Armá la ficha en una sola línea con un f-string.

#### Pasos
1. Buscá `print(f"___")`.
2. Cambiá `___` por el texto de la ficha. Las variables van entre llaves: `{nombre}`, `{escamas}`.
3. Escribí: `{nombre} - aprendiz de maga - {escamas} escamas - le faltan {10 - escamas} para romper el primer sello`
4. Tocá **Ejecutar** y compará con la salida esperada.

#### Código inicial
```python
nombre = "Mia"
escamas = 5
# La ficha: nombre, clase, escamas y cuántas faltan para 10
print(f"___")
```

#### Salida esperada
```
Mia - aprendiz de maga - 5 escamas - le faltan 5 para romper el primer sello
```

#### Solución
```python
print(f"{nombre} - aprendiz de maga - {escamas} escamas - le faltan {10 - escamas} para romper el primer sello")
```

#### Al superarla
En la tapa del pergamino aparece tu ficha, como el título de un libro. Gheco la lee en voz alta, orgulloso, como si fuera suya.

#### Imagen
- El pergamino abierto, flotando frente a Mia.
- En su borde superior, una línea dorada con la ficha, como un título.
- Mia la mira con curiosidad, ajustándose los anteojos.
- Ofidia, de fondo, desenfocada, sonríe.

### Micro-misión R00-N01-P4 · La pregunta de Ofidia

```meta
lugar: Orilla del río, junto a la Aldea del Script
personajes: Mia, Gheco, Ofidia
carta: input | respuesta = input("¿Pregunta? ") · siempre devuelve texto
recompensa: xp 10
```

#### Escena
{mentor} se inclina hasta quedar a tu altura. Las serpientes de su corona también te miran.
—Todos los que cruzan el portal buscan algo, Mia. ¿Vos qué venís a buscar?
Querés contestar, pero el pergamino solo habla, no escucha. Todavía.

#### Gheco sugiere
`input()` hace una pregunta y **espera** a que alguien escriba la respuesta. Lo que se escribió queda guardado:

```python
color = input("¿Tu color favorito? ")
print(f"Te gusta el {color}")
```

El texto entre paréntesis es la pregunta que se muestra. Ojo: `input` **siempre devuelve texto**, aunque escriban un número.

En la plataforma no hay teclado de verdad: lo que se «tipea» va en la pestaña **Entrada**.

#### Desafío
Que el pergamino le pregunte a Mia y le conteste con lo que ella responda.

#### Pasos
1. Buscá `print(f"___")`.
2. Cambiá `___` por `Buscás {deseo}. Acá eso se consigue escribiendo.`
3. `{deseo}` se reemplaza por lo que respondió Mia.
4. Tocá **Ejecutar** y compará.

#### Código inicial
```python
deseo = input("¿Qué venís a buscar? ")
print(f"___")
```

#### Entrada
```
entender cómo funciona todo
```

#### Salida esperada
```
¿Qué venís a buscar? Buscás entender cómo funciona todo. Acá eso se consigue escribiendo.
```

#### Solución
```python
print(f"Buscás {deseo}. Acá eso se consigue escribiendo.")
```

#### Al superarla
{mentor} se ríe, un sonido como de hojas secas.
—Entender. Igual que el último que pasó por acá. Él tampoco se quedaba quieto hasta saber cómo funcionaba algo.
No te dice quién era. Todavía.

#### Imagen
- Ofidia, inclinada a la altura de Mia, mirándola a los ojos; las serpientes de su corona, curiosas.
- Entre ellas, el pergamino muestra un signo de pregunta de luz verde.
- Mia, un poco intimidada pero firme.
- Al fondo, las primeras casas de la Aldea del Script, con faroles verdes.

### Micro-misión R00-N01-P5 · El primer slime

```meta
lugar: Orilla del río, junto a la Aldea del Script
personajes: Mia, Gheco, Ofidia, un slime
criatura: slime
carta: Leer el error | el traceback se lee de abajo hacia arriba: la última línea dice QUÉ pasó; la de arriba, DÓNDE
recompensa: xp 15
```

#### Escena
Estás tan entusiasmada que escribís rápido, sin mirar. El pergamino tiembla, se mancha… y de la mancha cae al pasto **un slime**: una gota verde y temblorosa, con dos ojitos, que te muestra la lengua.

—¡Un slime! —grita Gheco—. Nacen de los hechizos mal escritos. Tranquila: son débiles, pero no se van hasta que encontrás qué escribiste mal.

#### Gheco sugiere
Cuando algo está mal escrito, Python no ejecuta y muestra un mensaje de error llamado **traceback**. Asusta un poco, pero se lee así, **de abajo hacia arriba**:

- la última línea dice **qué** pasó (`SyntaxError` es «algo mal escrito», `IndentationError` es «espacios donde no van»);
- la de arriba dice **dónde**: el número de línea.

Ojo: en Python, los espacios al principio de una línea **significan algo** (se llaman **sangría**). Una línea con espacios de más al principio, sin motivo, es un error.

Arreglá el primer error y ejecutá de nuevo: recién ahí aparece el siguiente.

#### Desafío
Ejecutalo tal como está, leé el error y corregilo. Hay **dos** errores: cuando arregles el primero, aparece el segundo.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. En la primera línea falta cerrar las comillas: agregá `"` después de `brillan`.
3. Ejecutá de nuevo. Ahora el error es de indentación.
4. Borrá los dos espacios del principio de la segunda línea (`print` tiene que empezar pegado al borde).
5. Tocá **Ejecutar**. Tienen que salir las dos líneas.

#### Código inicial
```python
print("Las escamas brillan)
  print("El slime se derrite")
```

#### Salida esperada
```
Las escamas brillan
El slime se derrite
```

#### Solución
Cerrar las comillas de la primera línea y sacar los dos espacios del principio de la segunda.

#### Al superarla
El slime se derrite en un charquito que se evapora con olor a menta.
{mentor} te mira con algo parecido al orgullo.
—Escribiste, te equivocaste y **leíste el error**. La mayoría tarda semanas en aprender eso. Ahora andá a la Aldea: en el Mercado vas a conseguir lo que necesitás para el camino.

#### Imagen
- Escena de acción cómica: un slime verde translúcido, con ojos grandes, salta frente a Mia.
- Del pergamino sale una línea roja de error, con `SyntaxError` escrito en runas.
- Mia retrocede un paso, sorprendida.
- Gheco, en el aire, señala la línea del error con una pantalla holográfica.

### Micro-misión R00-N01-P6 · La bolsa de oro

```meta
lugar: Orilla del río, junto a la Aldea del Script
personajes: Mia, Gheco, Ofidia
recompensa: xp 10, monedas 4
antes: R00-N01-M2
```

#### Escena
Antes de entrar a la Aldea, {mentor} te pone en la mano una bolsita de cuero.
—Veinticinco de oro. En el camino vas a comprar, vender y pagar. Si no anotás cada cambio, al llegar a la posada no vas a saber cuánto te queda.
Gheco se acomoda en tu hombro.
—Una sola bolsa, una sola variable. Que cambie lo de adentro, no la bolsa.

#### Gheco sugiere
Una variable se puede cambiar todas las veces que quieras: se **reasigna**. `oro = oro - 3` calcula con el valor que tiene y guarda el resultado en la misma variable.

Para ver cómo va cambiando, mostrala después de cada movimiento con un f-string: `print(f"Te quedan {oro}")`.

#### Desafío
Empezás con 25 de oro. Comprás una poción (8), vendés una piel de lobo (12) y pagás la posada (20).

Usá **una sola** variable `oro`, reasignala en cada paso y mostrá cuánto queda después de cada movimiento.

**Para superarla:**
- Usa una sola variable `oro` y la reasigna en cada paso (`oro = oro - 8`…).
- Muestra el oro después de cada movimiento.
- El resultado final es 9.

#### Pasos
1. Borrá el comentario. Escribí `oro = 25` y `print(f"Oro inicial: {oro}")`
2. La poción: `oro = oro - 8` y `print(f"Compra una poción (8): quedan {oro}")`
3. La piel: `oro = oro + 12` y `print(f"Vende una piel de lobo (12): ahora tiene {oro}")`
4. La posada: `oro = oro - 20` y `print(f"Paga la posada (20): quedan {oro}")`
5. Tocá **Ejecutar**. Tiene que terminar en 9.

#### Código inicial
```python
# Escribí tu programa acá
```

#### Salida esperada
```
Oro inicial: 25
Compra una poción (8): quedan 17
Vende una piel de lobo (12): ahora tiene 29
Paga la posada (20): quedan 9
```

#### Solución
```python
oro = 25
print(f"Oro inicial: {oro}")

oro = oro - 8
print(f"Compra una poción (8): quedan {oro}")

oro = oro + 12
print(f"Vende una piel de lobo (12): ahora tiene {oro}")

oro = oro - 20
print(f"Paga la posada (20): quedan {oro}")
```

#### Al superarla
Contás las monedas que quedan en la bolsita y coinciden con lo que dice el pergamino.
—Las cuentas claras —dice {mentor}—. Ahora sí, a la Aldea.

#### Imagen
- La orilla de un río al atardecer, con juncos altos y la Aldea del Script a lo lejos, con faroles verdes.
- Mia cuenta monedas sobre la palma de la mano; Gheco, en su hombro, señala una bolsita de cuero abierta.

### Micro-misión R00-N01-P7 · Cazar al slime

```meta
lugar: Orilla del río, junto a la Aldea del Script
personajes: Mia, Gheco, Ofidia, un slime
criatura: slime
recompensa: xp 10, monedas 4
antes: R00-N01-M3
```

#### Escena
Del barro de la orilla sale otro slime, más chico y más pegajoso que el primero. Esta vez viene con su propio hechizo, lleno de trampas.
—Tres errores —dice {mentor}—. No los adivines: **ejecutá**, leé el pergamino rojo y arreglá uno por vez.

#### Gheco sugiere
Repasá cómo se lee un traceback: **de abajo hacia arriba**. La última línea dice qué pasó y la de arriba, en qué línea. Arreglá ese error, ejecutá de nuevo y pasá al siguiente.

Los tres más comunes:

- `SyntaxError`: algo mal escrito, como unas comillas sin cerrar;
- `IndentationError`: espacios de más al principio de una línea;
- `NameError`: un nombre que Python no conoce. Ojo: Python distingue mayúsculas, así que `Puntos` y `puntos` son nombres distintos.

#### Desafío
Este programa tiene **tres** errores. Ejecutalo, leé el traceback, corregí el error y volvé a ejecutar, hasta que funcione. Encontralos **de a uno**, leyendo cada pergamino de abajo hacia arriba.

**Para superarla:**
- El programa corre sin errores.
- Se corrigieron los tres errores: la comilla sin cerrar, la indentación de más y el nombre `Vida`.

#### Pasos
1. Tocá **Ejecutar** y leé el último renglón del error.
2. Primer error: agregá `"` después de `aparece`, para cerrar las comillas.
3. Segundo error: borrá los espacios del principio de `vida = 30`.
4. Tercer error: en el último `print`, cambiá `{Vida}` por `{vida}`, con minúscula.
5. Tocá **Ejecutar** después de cada arreglo. Al final tienen que salir las dos líneas.

#### Código inicial
```python
print("Un slime aparece)
    vida = 30
print(f"Vida del slime: {Vida}")
```

#### Salida esperada
```
Un slime aparece
Vida del slime: 30
```

#### Solución
```python
# 1. faltaba cerrar las comillas
# 2. sobraba indentación al principio de la línea
# 3. 'Vida' con mayúscula no existe (Python distingue mayúsculas)
print("Un slime aparece")
vida = 30
print(f"Vida del slime: {vida}")
```

#### Al superarla
El tercer arreglo y el slime se deshace en un charquito que huele a menta.
—Tres errores, tres lecturas —dice {mentor}—. Así se caza.

#### Imagen
- Un slime verde chiquito y pegajoso salta sobre el barro de la orilla, entre juncos.
- Mia sostiene un pergamino que brilla en rojo; Gheco, a su lado, señala la última línea con la cola.

### Misión R00-N01-M1 · La ficha de personaje

```meta
entrega: codigo
monedas: 4
xp: 10
```

#### Consigna

Guardá en variables el **nombre**, la **clase**, el **nivel**, la **vida** y el **oro** de tu personaje, y mostralos como una ficha.

Al menos una línea tiene que usar `sep=`.

#### Criterio de aprobación

- Usa cinco variables (nombre, clase, nivel, vida y oro).
- Muestra los cinco datos en una ficha prolija, con un título.
- Al menos un `print` usa `sep=`.

#### Código inicial

```python
# Tu ficha de personaje
nombre = "Mia"
```

#### Solución de referencia

```python
nombre = "Mia"
clase = "maga"
nivel = 1
vida = 100
oro = 15

print("=== FICHA DE PERSONAJE ===")
print(f"Nombre: {nombre}")
print(f"Clase:  {clase}")
print(f"Nivel:  {nivel}")
print("Vida", vida, "Oro", oro, sep=" | ")
print(f"{nombre} la {clase} está lista para la aventura.")
```

### Encargo R00-N01-E1 · El ticket de la panadería

```meta
entrega: codigo
monedas: 1
xp: 15
```

#### Consigna

La panadería del pueblo necesita imprimir tickets. Con tres variables (pan $1200, facturas $900, torta $4500), calculá el total y mostrá un ticket prolijo con el nombre del negocio, cada producto con su precio y el total.

#### Criterio de aprobación

- Usa una variable por producto y calcula el total con una suma.
- El ticket muestra el nombre del negocio, los tres productos y el total ($6600).

#### Solución de referencia

```python
pan = 1200
facturas = 900
torta = 4500

total = pan + facturas + torta

print("PANADERÍA EL ROBLE")
print("------------------")
print(f"Pan ........ ${pan}")
print(f"Facturas ... ${facturas}")
print(f"Torta ...... ${torta}")
print("------------------")
print(f"TOTAL ...... ${total}")
```

### Prueba del sello

#### ¿Qué diferencia hay entre `print("oro")` y `print(oro)`?

La primera muestra el texto `oro`. La segunda muestra el **valor** de la variable `oro` (y da `NameError` si no existe).

#### ¿Qué valor tiene `oro` después de `oro = 5` y `oro = oro * 2`?

`10`: el lado derecho se calcula con el valor viejo (5 × 2) y después `oro` pasa a apuntar al resultado.

#### ¿Qué tipo de dato devuelve siempre `input()`?

Texto (`str`), aunque el usuario escriba un número. Para usarlo como número hay que convertirlo con `int()` o `float()`.

#### En un traceback, ¿dónde está el tipo de error y dónde el número de línea?

El tipo de error está en la **última línea**. El número de línea está más arriba, en `File "...", line N`.

#### ¿Por qué `Vida` y `vida` no son la misma variable?

Porque Python distingue mayúsculas de minúsculas: son dos nombres distintos.

### Soluciones (docente)

Tiempo estimado: una clase de 60 a 90 minutos. Material original: `17-Python/01-Hola-Python`.

La misión 3 es clave: que lean el traceback **antes** de tocar el código. Si corrigen los tres errores de una sola vez sin ejecutar, pedirles que cuenten qué decía cada pergamino.
