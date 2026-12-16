# RAMA R01 · Guardar: el trabajo de una sola persona

```meta
tipo: tronco
posicion: 1
```

## R01-N01 · Los tres lugares

```meta
tipo: tema
criatura: ogre
padre: R00-N01
precio: 0
temas: herr.git
usa: herr.terminal
```

### Crónica

—Anoche se comió media receta —dice {mentor}, y te muestra una hoja mordida justo por la mitad.

—¡Pero si la guardamos!

—Guardamos **la de ayer**. Esta mañana alguien le agregó tres renglones y los dejó arriba de la mesa, sin coser. —Señala con la aguja—. Hay tres lugares. Si no sabés en cuál está cada cosa, ella sí.

### Objetivos

Saber en todo momento **dónde está cada cambio** (la carpeta, la mesa o la historia), ver **qué cambió** antes de guardarlo y elegir qué entra en cada commit.

### Antes de empezar

- Los dos pasos para guardar: `git add` y `git commit`.
- `git status`.

### Explicación

#### Los tres lugares
Todo lo que hagas con Git pasa entre tres lugares. El dibujo de al lado de la terminal los muestra siempre:

| | Lugar | En inglés | Qué hay |
|---|---|---|---|
| 1 | **La carpeta** | *working directory* | los archivos como están **ahora** |
| 2 | **La mesa** | *staging area* o *index* | lo que va a entrar en el **próximo** commit |
| 3 | **La historia** | *repository* | los commits: lo que ya está a salvo |

`git add` lleva de 1 a 2. `git commit` lleva de 2 a 3.

#### ¿Por qué hace falta la mesa?
Para **elegir**. Imaginá que corregiste un error y, de paso, empezaste algo nuevo que todavía no anda. Con la mesa guardás solo la corrección, y lo otro queda esperando. Un commit con **una sola idea** se entiende y, si hace falta, se deshace sin llevarse nada más.

#### La mesa guarda una foto
Cuando hacés `git add`, la mesa se lleva **una copia del archivo en ese momento**. Si después lo seguís cambiando, la mesa tiene la versión vieja. `git status` muestra entonces el mismo archivo **dos veces**: una para guardar y otra como cambiado. Se arregla con otro `git add`.

#### Ver qué cambió: git diff
`git status` dice **qué archivos** cambiaron. `git diff` (*diferencia*) dice **qué renglones**:
```
@@ -1,2 +1,2 @@
 Había una vez un tejón.
-Vivía entre libros.
+Vivía entre libros viejos.
```
- con **`-`**, lo que se fue;
- con **`+`**, lo que llegó;
- sin nada, los renglones de alrededor, que no cambiaron.

| Comando | Compara |
|---|---|
| `git diff` | la carpeta con la mesa: lo que **todavía no** preparaste |
| `git diff --staged` | la mesa con el último commit: lo que **vas a** guardar |

#### Mirar la historia
`git log` muestra todo. `git log --oneline` (*un renglón*), un commit por renglón, con los primeros siete caracteres de su código. Ese código se llama **hash** y es único: sirve para nombrar el commit. `git show` muestra el último commit con sus cambios, y `git show 1a2b3c4`, el de ese hash.

**HEAD** aparece en todos lados. Quiere decir «**donde estás parado**»: casi siempre, el último commit de tu rama.

#### El atajo -a
`git commit -am "Mensaje"` pone en la mesa y guarda de una vez todos los archivos **que Git ya conoce**. Los nuevos no entran: esos necesitan su primer `git add`.

### Código de ejemplo

```git
$ mkdir libro
$ cd libro
$ git init
$ echo "Había una vez un tejón." > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ echo "Vivía entre libros." >> cuento.txt
$ git diff
$ git add cuento.txt
$ git diff --staged
$ git commit -m "Cuento dónde vivía"
$ git log --oneline
```

### ¿Para qué sirve?

Para que tu historia se pueda **leer**. Cuando algo deja de andar, mirás los commits uno por uno hasta encontrar el que lo rompió. Si cada uno tiene una sola idea, es fácil; si hay uno que dice «cambios» y toca veinte archivos, suerte.

En un trabajo en equipo, otra persona va a leer tu `git diff` antes de aceptarlo.

### Errores habituales

**Ogro: guardaste la versión vieja.** Cambiaste el archivo después del `git add`. `git status` lo muestra dos veces:
```
Changes to be committed:
	modified:   cuento.txt

Changes not staged for commit:
	modified:   cuento.txt
```
Otro `git add` y listo.

**Esqueleto: el archivo no está donde creés** (mal escrito, o en otra carpeta):
```
fatal: pathspec 'cuentos.txt' did not match any files
```

**Goblin: `git add .` sin mirar.** Entra todo, también lo que no iba. Antes, `git status`.

**`git diff` no muestra nada** y sabés que cambiaste algo: ya está en la mesa (probá `git diff --staged`), o el archivo es nuevo y Git todavía no lo sigue.

### Prueba del sello

- Nombrá los tres lugares. ¿Qué comando lleva de uno al otro?
- ¿Por qué un archivo puede aparecer dos veces en `git status`?
- ¿Qué diferencia hay entre `git diff` y `git diff --staged`?
- ¿Qué archivos **no** entran con `git commit -am`?
- ¿Qué es HEAD?

### Referencias

- [Guardar cambios en el repositorio](https://git-scm.com/book/es/v2/Fundamentos-de-Git-Guardando-cambios-en-el-Repositorio) (Pro Git, en español).

### Micro-misión R01-N01-P1 · Una hoja sí, la otra todavía no

```meta
lugar: La mesa de encuadernar
personajes: Colofón, Gheco
carta: Elegir | git add archivo · solo ese va a la mesa · lo demás espera
recompensa: xp 15, oro 10
```

#### Escena
Hay dos papeles nuevos: el **cuento**, que avanzó, y una **receta** de guiso a medio escribir.

—El cuento está listo —dice {mentor}—. A la receta le falta la sal. ¿Vas a coser una receta sin sal?

#### Gheco sugiere
No hace falta guardar todo junto. Si nombrás un archivo en `git add`, va **solo ese**.

Lo que no pusiste en la mesa no se pierde: sigue en la carpeta, esperando el próximo commit.

#### Desafío
Guardá en un commit **solamente** `cuento.txt`. `receta.txt` tiene que quedar en la carpeta, sin guardar.

#### Pasos
1. Mirá cómo está todo: `git status`.
2. Poné solo el cuento: `git add cuento.txt` (sin el punto).
3. Guardalo: `git commit -m "Sigo el cuento"`.
4. Otro `git status`: `receta.txt` sigue ahí, esperando.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ echo "Había una vez un tejón." > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ echo "Vivía entre libros." >> cuento.txt
$ echo "Guiso de lentejas" > receta.txt
```

#### Estado esperado
```
commits = 2
guardado cuento.txt contiene «libros» = sí
carpeta = receta.txt
```

#### Solución
```git
git add cuento.txt
git commit -m "Sigo el cuento"
```

#### Al superarla
{mentor} cose el cuento y deja la receta debajo de un pisapapeles. —Mañana, con sal —dice.

#### Imagen
- La mesa de encuadernar: una hoja cosida brilla con hilo plateado; al lado, otra hoja a medio escribir espera debajo de un pisapapeles de bronce. Colofón la señala con la aguja.

### Micro-misión R01-N01-P2 · ¿Qué cambió?

```meta
lugar: La mesa de encuadernar
personajes: Colofón, Gheco
carta: git diff | git diff · lo que falta preparar · git diff --staged · lo que vas a guardar
recompensa: xp 15, oro 10
```

#### Escena
Alguien tocó el cuento durante la noche. Se nota: la tinta está fresca. Pero ¿dónde?

—No leas todo de nuevo —dice {mentor}, y te alcanza una lupa con mango de hueso—. Preguntale a Git **qué renglones** cambiaron.

#### Gheco sugiere
`git diff` muestra solo los renglones distintos: con `-` lo que había y con `+` lo que hay ahora.

Cuando el cambio ya está en la mesa, `git diff` no lo muestra más. Para verlo ahí: `git diff --staged` (*staged* quiere decir «puesto en la mesa»).

#### Desafío
Mirá qué cambió en el cuento con `git diff`. Ponelo en la mesa y miralo otra vez **ahí**, con `git diff --staged`. No hagas el commit todavía.

#### Pasos
1. Escribí `git diff` y buscá el renglón con `-` y el renglón con `+`.
2. Poné el cambio en la mesa: `git add cuento.txt`.
3. Probá `git diff` otra vez: no muestra nada.
4. Escribí `git diff --staged`: ahí está.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\nVivía entre libros.\nNunca dormía.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ printf "Había una vez un tejón.\nVivía entre libros.\nDormía de a ratos.\n" > cuento.txt
```

#### Estado esperado
```
usó git diff = sí
usó git diff --staged = sí
mesa = cuento.txt
```

#### Solución
```git
git diff
git add cuento.txt
git diff --staged
```

#### Al superarla
Bajo la lupa, el renglón viejo se ve rojo y el nuevo, verde. —«Dormía de a ratos» —lee {mentor}, y se pone colorado hasta las orejas—. Eso lo escribí yo. Dejalo.

#### Imagen
- Colofón y Gheco miran una hoja con una lupa de mango de hueso: bajo el vidrio, un renglón se ve rojo y otro verde. Colofón está avergonzado, con la pata en la nuca.

### Micro-misión R01-N01-P3 · La foto vieja

```meta
lugar: La mesa de encuadernar
personajes: Colofón, Gheco
carta: La mesa es una foto | si cambiás el archivo después del add, hace falta otro git add
recompensa: xp 20, oro 15
```

#### Escena
—Está en la mesa —decís—. Ya lo coso.

—Esperá. —{mentor} levanta la hoja a la luz—. Pusiste esta, y **después** le escribiste el final. La de la mesa no lo tiene.

#### Gheco sugiere
La mesa guarda el archivo **como estaba** cuando hiciste `git add`. Si después lo cambiaste, el commit se lleva la versión vieja.

`git status` te avisa: muestra el mismo archivo dos veces. Otro `git add` actualiza la foto.

Después del commit, `git show` (*mostrar*) te deja ver qué entró.

#### Desafío
El cuento ya está en la mesa, pero el final se escribió después. Guardá un commit que tenga **también el final**.

#### Pasos
1. Mirá `git status`: `cuento.txt` aparece dos veces.
2. Actualizá la foto de la mesa: `git add cuento.txt`.
3. Guardá: `git commit -m "Termino el cuento"`.
4. Con `git show` ves qué entró: tiene que estar «Y colorín colorado».

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ echo "Había una vez un tejón." > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ echo "Vivía entre libros." >> cuento.txt
$ git add cuento.txt
$ echo "Y colorín colorado, este cuento se ha guardado." >> cuento.txt
```

#### Estado esperado
```
commits = 2
guardado cuento.txt contiene «Y colorín colorado» = sí
carpeta = limpia
```

#### Solución
```git
git add cuento.txt
git commit -m "Termino el cuento"
```

#### Al superarla
—Media noche de trabajo salvada por un comando —dice {mentor}—. La mitad de las hojas mordidas que ves ahí son de gente que se olvidó de ese segundo `add`.

#### Imagen
- Colofón levanta una hoja contra la luz de una vela: en la hoja de la mesa falta el último renglón, que sí está en la que tiene en la mano. En un rincón, una pila de hojas mordidas.

### Micro-misión R01-N01-P4 · Eso no iba

```meta
lugar: La mesa de encuadernar
personajes: Colofón, Gheco
carta: git restore --staged | saca un archivo de la mesa · el archivo queda igual
recompensa: xp 15, oro 10
```

#### Escena
Un `git add .` apurado, y en la mesa quedó de todo: el cuento… y tu lista de **chistes sobre tejones**.

{mentor} todavía no la vio. Viene para acá.

#### Gheco sugiere
`git restore --staged` saca un archivo **de la mesa**, sin tocarlo: vuelve a estar como antes del `git add`.

```bash
git restore --staged archivo.txt
```

Es el mismo consejo que da `git status`: `use "git restore --staged <file>..." to unstage`. *Unstage* es sacar de la mesa.

#### Desafío
Sacá `chistes.txt` de la mesa, sin borrarlo. En la mesa tiene que quedar solo `cuento.txt`.

#### Pasos
1. Mirá qué hay: `git status`.
2. Sacá los chistes: `git restore --staged chistes.txt`.
3. Otro `git status`: están en `Untracked files`. Siguen en la carpeta, pero no van a entrar.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ echo "Había una vez un tejón." > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ echo "Vivía entre libros." >> cuento.txt
$ echo "¿Qué hace un tejón en la biblioteca? Se la pasa en el sótano." > chistes.txt
$ git add .
```

#### Estado esperado
```
mesa = cuento.txt
archivo chistes.txt = existe
carpeta = chistes.txt
```

#### Solución
```git
git restore --staged chistes.txt
```

#### Al superarla
Guardás los chistes en el bolsillo justo a tiempo. {mentor} mira la mesa, mira tu bolsillo y sigue de largo. Antes de doblar el pasillo, se le escapa una risita.

#### Imagen
- Gheco esconde un papel detrás de la espalda mientras Colofón pasa al lado de la mesa, mirándolo de reojo con una sonrisa.

### Micro-misión R01-N01-P5 · El atajo y la historia

```meta
lugar: La mesa de encuadernar
personajes: Colofón, Gheco
carta: git commit -am | prepara y guarda lo que Git ya conoce · git log --oneline · la historia, en renglones cortos
recompensa: xp 20, oro 15
```

#### Escena
—Hay un punto más rápido —admite {mentor}—. Sirve cuando cambiaste hojas que **ya están en el libro** y van todas juntas. No lo uses dormido.

#### Gheco sugiere
`git commit -am "Mensaje"` hace el `add` y el `commit` de una vez, con todos los archivos que Git ya sigue. Los **nuevos** no entran.

Para ver la historia cortita, `git log --oneline`. Para ver qué trajo el último commit, `git show`.

#### Desafío
Cambiaron el cuento y la receta, y las dos ya están en el libro. Guardalas juntas en un solo commit con el atajo, y mirá la historia de a un renglón.

#### Pasos
1. Mirá qué cambió: `git status`.
2. Guardá los dos de una vez: `git commit -am "Agrego la sal y el título"`.
3. Mirá la historia: `git log --oneline`.
4. Contá los commits: tienen que ser tres.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ echo "Había una vez un tejón." > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ echo "Guiso de lentejas" > receta.txt
$ git add receta.txt
$ git commit -m "Empiezo la receta"
$ echo "Una pizca de sal" >> receta.txt
$ echo "El tejón y la polilla" > cuento.txt
```

#### Estado esperado
```
commits = 3
carpeta = limpia
usó git log --oneline = sí
```

#### Solución
```git
git commit -am "Agrego la sal y el título"
git log --oneline
```

#### Al superarla
Tres renglones, tres puntadas. {mentor} los lee en voz baja, como quien lee un poema. —Se entiende todo —dice—. No hace falta preguntarle nada a nadie.

#### Imagen
- Un libro abierto muestra una línea de tiempo: tres puntadas plateadas, cada una con su etiqueta de papel. Colofón la recorre con el dedo.

## R01-N02 · Volver atrás sin miedo

```meta
tipo: tema
criatura: skeleton
padre: R01-N01
precio: 0
temas: herr.git-deshacer
usa: herr.git
```

### Crónica

Un ruido de alas, muy cerca. Cuando prendés la vela, la hoja del cuento está **en blanco**.

Se te cae la aguja. {mentor} ni se mueve.

—¿Estaba cosida?

—Sí.

—Entonces no pasó nada. —Y por primera vez desde que llegaste, sonríe del todo—. Esta es la parte linda.

### Objetivos

Recuperar un archivo roto o borrado, traer una versión vieja, corregir el último commit, deshacer uno sin borrar la historia y encontrar algo que parecía perdido.

### Antes de empezar

- Los tres lugares.
- `git log --oneline` y qué es HEAD.

### Explicación

Casi nada de lo que guardaste con Git se pierde. Lo difícil no es volver, sino elegir **cómo**. La pregunta es siempre la misma: **¿dónde está lo que quiero deshacer?**

| Lo que querés deshacer está en… | Comando |
|---|---|
| la carpeta (todavía no lo preparaste) | `git restore archivo` |
| la mesa | `git restore --staged archivo` |
| el último commit, y solo querés corregirlo | `git commit --amend` |
| un commit que **ya compartiste** | `git revert` |
| commits que **solo tenés vos** | `git reset` |

#### Nombrar un commit del pasado
- `HEAD` es el último; `HEAD~1`, el anterior; `HEAD~2`, dos atrás. El signo `~` se llama **virgulilla** (en un teclado español, **AltGr + 4** en Windows o **AltGr + Ñ** en Linux).
- También con su hash: los siete caracteres de `git log --oneline`.

#### git restore: el archivo como estaba
```bash
git restore cuento.txt                      # como en el último commit (o en la mesa)
git restore --source=HEAD~1 cuento.txt      # como en el commit anterior
```
⚠️ Lo que había en la carpeta **y no estaba guardado** se pierde: es lo único que Git no puede devolverte.

#### git commit --amend: corregir el último
*Amend* es enmendar. Cambia el mensaje del último commit, o le suma lo que esté en la mesa:
```bash
git commit --amend -m "El mensaje correcto"
```
En realidad fabrica **otro commit** que reemplaza al anterior. Por eso, solo si todavía no lo compartiste.

#### git revert: deshacer sin borrar
Crea un commit **nuevo** que hace lo contrario de otro. La historia queda entera: se ve el error y se ve el arreglo. Es la forma segura cuando ya lo compartiste:
```bash
git revert HEAD --no-edit
```
Sin `--no-edit`, abre el editor para que cambies el mensaje.

#### git reset: mover la historia para atrás
Hace de cuenta que los últimos commits no existieron. Cambia según qué hace con lo que tenían:

| | La historia | La mesa | La carpeta |
|---|---|---|---|
| `git reset --soft HEAD~1` | vuelve | los cambios quedan **en la mesa** | igual |
| `git reset HEAD~1` | vuelve | vacía | los cambios quedan acá |
| `git reset --hard HEAD~1` | vuelve | vacía | **se borran los cambios** ⚠️ |

#### git reflog: el cuaderno secreto
Git anota cada lugar por donde pasó HEAD, también los commits que ya no están en la historia. `git reflog` muestra esa lista, y con `git reset --hard HEAD@{1}` volvés adonde estabas un paso antes. Es la salida de emergencia después de un `--hard` apurado. (En tu compu, Git los guarda al menos 30 días).

### Código de ejemplo

```git
$ mkdir libro
$ cd libro
$ git init
$ echo "Había una vez un tejón." > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ echo "Vivía entre libros." >> cuento.txt
$ git commit -am "Cuento dónde vivía"
$ echo "Se cayó la tinta" > cuento.txt
$ git restore cuento.txt
$ cat cuento.txt
$ git revert HEAD --no-edit
$ git log --oneline
```

### ¿Para qué sirve?

Para animarte a probar. Programar es romper cosas y entender por qué se rompieron. Con un commit antes de cada prueba, lo peor que puede pasar es escribir `git restore`.

### Errores habituales

**Esqueleto: ese archivo no está en la historia.** Nunca se guardó, o está mal escrito:
```
error: pathspec 'cuentto.txt' did not match any file(s) known to git
```

**Esqueleto: no hay tantos commits para atrás:**
```
fatal: ambiguous argument 'HEAD~5': unknown revision or path not in the working tree.
```

**Dragón: `git reset --hard` con cambios sin guardar.** Esos no vuelven, ni con reflog. Antes, `git status`.

**Ogro: `reset` o `--amend` en algo que ya compartiste.** Tu historia y la de los demás dejan de coincidir. Para lo compartido, `git revert`.

### Prueba del sello

- Borraste un archivo sin querer, y estaba en el último commit. ¿Qué escribís?
- ¿Qué diferencia hay entre `git revert` y `git reset`? ¿Cuál usás si ya lo compartiste?
- ¿Qué hace `--hard` que no hace `--soft`?
- ¿Para qué sirve `git reflog`?
- ¿Qué es lo único que Git no puede recuperar?

### Referencias

- [Deshacer cosas](https://git-scm.com/book/es/v2/Fundamentos-de-Git-Deshacer-Cosas) (Pro Git, en español).
- [Reset, explicado](https://git-scm.com/book/es/v2/Herramientas-de-Git-Reiniciar-Desmitificado) (Pro Git): con dibujos de los tres lugares.

### Micro-misión R01-N02-P1 · La hoja en blanco

```meta
lugar: La mesa, de noche
personajes: Colofón, Gheco
carta: git restore | git restore archivo · vuelve a como estaba guardado · lo no guardado se pierde
recompensa: xp 15, oro 10
```

#### Escena
Donde estaba el cuento hay una hoja vacía, con los bordes mordidos.

—Ella se comió lo que estaba **en la carpeta** —dice {mentor}—. La historia está en otro lado, y tiene cerradura.

#### Gheco sugiere
`git restore` (*restaurar*) trae un archivo como estaba en el último commit:

```bash
git restore cuento.txt
```

Ojo: lo que hubieras cambiado **sin guardar** en ese archivo se pierde. Acá no importa: lo que hay es una mordida.

Para leer un archivo sin abrirlo, `cat cuento.txt` muestra lo que dice en la terminal.

#### Desafío
Recuperá `cuento.txt` como estaba en el último commit.

#### Pasos
1. Mirá el desastre: `cat cuento.txt` y `git diff`.
2. Recuperalo: `git restore cuento.txt`.
3. Otra vez `cat cuento.txt`: ahí está.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ printf "Había una vez un tejón.\nVivía entre libros.\n" > cuento.txt
$ git commit -am "Cuento dónde vivía"
$ echo "(mordida)" > cuento.txt
```

#### Estado esperado
```
archivo cuento.txt contiene «Vivía entre libros» = sí
carpeta = limpia
commits = 2
```

#### Solución
```git
git restore cuento.txt
```

#### Al superarla
La tinta vuelve sola, letra por letra, desde el lomo del libro hacia afuera. En algún lugar del techo, un zumbido de fastidio.

#### Imagen
- De noche: una hoja mordida se rellena sola, con letras de tinta dorada que salen del lomo del libro. Gheco, con los ojos enormes; Colofón, tranquilo, sostiene la vela.

### Micro-misión R01-N02-P2 · Como era antes

```meta
lugar: La mesa, de noche
personajes: Colofón, Gheco
carta: git restore --source | --source=HEAD~1 · trae el archivo de un commit anterior
recompensa: xp 20, oro 15
```

#### Escena
—El título de hoy no me gusta —dice {mentor}—. El de **ayer** era mejor. Traeme esa hoja. Solo esa hoja: lo demás dejalo como está.

#### Gheco sugiere
`HEAD` es el último commit y `HEAD~1`, **el anterior**. Con `--source` (*origen*) elegís de dónde traer el archivo:

```bash
git restore --source=HEAD~1 titulo.txt
```

El archivo cambia en la carpeta, y la historia queda igual. Si te gusta cómo quedó, lo guardás en un commit nuevo.

#### Desafío
Traé `titulo.txt` como estaba en el **commit anterior** y guardalo en un commit nuevo. El cuento no se toca.

#### Pasos
1. Mirá la historia: `git log --oneline`.
2. Traé el título de ayer: `git restore --source=HEAD~1 titulo.txt`.
3. Miralo: `cat titulo.txt`.
4. Guardalo: `git commit -am "Vuelvo al título de antes"`.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ echo "El tejón que no dormía" > titulo.txt
$ echo "Había una vez un tejón." > cuento.txt
$ git add .
$ git commit -m "Empiezo el libro"
$ echo "Cuento número 1" > titulo.txt
$ echo "Vivía entre libros." >> cuento.txt
$ git commit -am "Cambio el título y sigo"
```

#### Estado esperado
```
commits = 3
guardado titulo.txt contiene «que no dormía» = sí
guardado cuento.txt contiene «Vivía entre libros» = sí
carpeta = limpia
```

#### Solución
```git
git restore --source=HEAD~1 titulo.txt
git commit -am "Vuelvo al título de antes"
```

#### Al superarla
—«El tejón que no dormía» —lee {mentor}—. Ese soy yo. —Se queda callado un momento—. Ese era yo.

#### Imagen
- Colofón sostiene una tapa de libro vieja con un título en letras doradas, emocionado. Detrás, hojas de distintos días flotan unidas por un hilo plateado.

### Micro-misión R01-N02-P3 · El mensaje con errores

```meta
lugar: La mesa, de noche
personajes: Colofón, Gheco
carta: git commit --amend | corrige el último commit · solo si todavía no lo compartiste
recompensa: xp 15, oro 10
```

#### Escena
«Agrgo el sgundo capitlo», dice la etiqueta.

—Tenías sueño —dice {mentor}—. Por suerte la cola todavía está fresca.

#### Gheco sugiere
`--amend` (*enmendar*) reemplaza el **último** commit. Con `-m` le cambiás el mensaje:

```bash
git commit --amend -m "El mensaje correcto"
```

También sirve si te olvidaste un archivo: lo ponés en la mesa y hacés `git commit --amend --no-edit`, que deja el mismo mensaje.

#### Desafío
Corregí el mensaje del último commit: tiene que decir **Agrego el segundo capítulo**. No tiene que haber un commit de más.

#### Pasos
1. Miralo: `git log --oneline`.
2. Corregilo: `git commit --amend -m "Agrego el segundo capítulo"`.
3. Otra vez `git log --oneline`: siguen siendo dos, y cambió el código del último (es otro commit).

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ echo "Había una vez un tejón." > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ echo "Capítulo 2" >> cuento.txt
$ git commit -am "Agrgo el sgundo capitlo"
```

#### Estado esperado
```
commits = 2
título = Agrego el segundo capítulo
```

#### Solución
```git
git commit --amend -m "Agrego el segundo capítulo"
```

#### Al superarla
{mentor} despega la etiqueta, pega la nueva y la alisa con el pulgar. —Nadie vio nada.

#### Imagen
- Colofón despega con cuidado una etiqueta torcida y llena de tachones de una página recién cosida, y Gheco le alcanza una nueva.

### Micro-misión R01-N02-P4 · Deshacer sin borrar

```meta
lugar: La mesa, de noche
personajes: Colofón, Gheco
carta: git revert | un commit nuevo que hace lo contrario · la historia queda entera
recompensa: xp 20, oro 15
```

#### Escena
Alguien cosió una página que dice **«Todos los tejones son aburridos»**. Y el libro ya lo leyó medio pueblo.

—Arrancala —decís.

—No. —{mentor} cruza los brazos—. La gente ya la vio. Si la arranco, van a creer que escondo algo. Se cose **otra** que la corrija.

#### Gheco sugiere
`git revert` (*revertir*) crea un commit **nuevo** que hace lo contrario del que le digas:

```bash
git revert HEAD --no-edit
```

El error sigue en la historia, con su arreglo al lado. Cuando otros ya tienen tus commits, es la forma correcta.

`--no-edit` usa el mensaje que propone Git, que empieza con `Revert` (*revierte*). Sin eso, se abre el editor para que lo cambies: guardá y listo.

#### Desafío
Deshacé el último commit con `git revert`, sin borrarlo de la historia.

#### Pasos
1. Mirá qué hizo: `git show`.
2. Deshacelo: `git revert HEAD --no-edit`.
3. Mirá la historia: `git log --oneline`. Hay uno más, y empieza con `Revert`.
4. Con `cat cuento.txt` confirmás que la frase ya no está.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ printf "Había una vez un tejón.\nVivía entre libros.\n" > cuento.txt
$ git commit -am "Cuento dónde vivía"
$ echo "Todos los tejones son aburridos." >> cuento.txt
$ git commit -am "Opino sobre los tejones"
```

#### Estado esperado
```
commits = 4
historia contiene «Revert» = sí
guardado cuento.txt contiene «aburridos» = no
```

#### Solución
```git
git revert HEAD --no-edit
```

#### Al superarla
La página nueva dice, con letra prolija: «Nos equivocamos». {mentor} la cose justo después de la otra. —Un libro que muestra sus errores —dice— es un libro en el que se puede confiar.

#### Imagen
- Dos páginas cosidas una al lado de la otra: una tachada con una línea roja, la otra con un sello verde. Colofón, de brazos cruzados, asiente.

### Micro-misión R01-N02-P5 · Una puntada para atrás

```meta
lugar: La mesa, de noche
personajes: Colofón, Gheco
carta: git reset --soft | la historia retrocede · los cambios quedan en la mesa
recompensa: xp 20, oro 15
```

#### Escena
Te apuraste: cosiste el capítulo **sin terminar**. Nadie lo vio todavía.

—Ahí sí se puede descoser —concede {mentor}—. Con cuidado, sin romper la hoja.

#### Gheco sugiere
`git reset` mueve la historia para atrás. Con `--soft` (*suave*), los cambios del commit que deshacés **vuelven a la mesa**, listos para guardarlos de nuevo:

```bash
git reset --soft HEAD~1
```

`HEAD~1` es «un commit antes». (Con `--hard`, *duro*, los cambios se borran. No es lo que queremos).

#### Desafío
Deshacé el último commit, pero sin perder lo que escribiste: el capítulo tiene que quedar **en la mesa**.

#### Pasos
1. Mirá la historia: `git log --oneline`.
2. Descosé el último: `git reset --soft HEAD~1`.
3. Mirá el dibujo: hay un commit menos y `cuento.txt` está en la mesa.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ echo "Había una vez un tejón." > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ echo "Capítulo 2: una noche, el tejón" >> cuento.txt
$ git commit -am "Termino el capítulo 2"
```

#### Estado esperado
```
commits = 1
mesa = cuento.txt
archivo cuento.txt contiene «Capítulo 2» = sí
```

#### Solución
```git
git reset --soft HEAD~1
```

#### Al superarla
El hilo sale entero, sin un solo tirón. La hoja queda sobre la mesa, tibia, esperando el final de la frase.

#### Imagen
- Primer plano de las patas de Colofón, que sacan un hilo plateado de una página sin romperla. La hoja queda apoyada en la mesa.

### Micro-misión R01-N02-P6 · El cuaderno secreto

```meta
lugar: Detrás del último estante
personajes: Colofón, la Polilla, Gheco
carta: git reflog | por dónde pasó HEAD · git reset --hard HEAD@{1} · vuelve un paso
recompensa: xp 25, oro 20
item: Cuaderno secreto
```

#### Escena
—Hice algo feo —decís, muy bajito.

Escribiste `git reset --hard` y los dos últimos capítulos **desaparecieron**: de la carpeta, de la mesa y de la historia.

{mentor} te mira un rato largo. Después corre el último estante. Atrás hay una puertita. —Nadie sabe de este cuaderno —dice—. Ahora sí.

#### Gheco sugiere
Git anota **cada lugar donde estuvo HEAD**, aunque después hayas retrocedido. Es el *reflog* (registro de referencias):

```bash
git reflog
```

Cada renglón tiene un nombre: `HEAD@{0}` es ahora, `HEAD@{1}` es **un paso antes**, justo antes del desastre. Para volver ahí:

```bash
git reset --hard HEAD@{1}
```

#### Desafío
Un `git reset --hard` borró dos capítulos. Encontralos en el `reflog` y volvé adonde estabas antes: la historia tiene que tener otra vez **tres** commits.

#### Pasos
1. Mirá lo que queda: `git log --oneline`. Hay uno solo.
2. Abrí el cuaderno secreto: `git reflog`.
3. El renglón de arriba es el `reset`. El segundo, `HEAD@{1}`, es donde estabas antes.
4. Volvé: `git reset --hard HEAD@{1}`.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ printf "Había una vez un tejón.\nVivía entre libros.\n" > cuento.txt
$ git commit -am "Cuento dónde vivía"
$ echo "Capítulo 3: la polilla." >> cuento.txt
$ git commit -am "Escribo el capítulo 3"
$ git reset --hard HEAD~2
```

#### Estado esperado
```
commits = 3
guardado cuento.txt contiene «Capítulo 3» = sí
carpeta = limpia
```

#### Solución
```git
git reflog
git reset --hard HEAD@{1}
```

#### Al superarla
Los capítulos vuelven al estante como si nunca se hubieran ido. Arriba, la Polilla se queda muy quieta. **No sabía** que existía ese cuaderno.

—Ahora ella también lo sabe —dice {mentor}—. Vamos a tener que apurarnos.

#### Imagen
- Detrás de un estante corrido hay una puertita iluminada, con un cuaderno chiquito de tapas azules sobre un atril. Gheco y Colofón lo miran. Desde una viga, la Polilla del Olvido (gris, ojos brillantes) los espía, sorprendida.

## R01-N03 · Lo que no se sube nunca

```meta
tipo: tema
criatura: orc
padre: R01-N02
precio: 0
temas: herr.git, herr.secretos
usa: herr.git-deshacer
```

### Crónica

En la puerta del taller hay un cajón con llave. {mentor} lo abre apenas: adentro hay sobres lacrados.

—Esto **no se cose** —dice—. Las claves de las casas de la gente. Una vez, un aprendiz cosió un sobre de estos en un libro de la biblioteca pública. —Cierra el cajón—. Hubo que cambiar la cerradura de **todo el pueblo**.

### Objetivos

Decirle a Git qué archivos **tiene que ignorar** con `.gitignore`, saber qué cosas no se guardan nunca y qué hacer si una clave ya se coló.

### Antes de empezar

- `git add`, `git commit` y `git status`.
- Que la historia guarda **todo** lo que pasó, aunque después se borre.

### Explicación

#### Qué no va en un repositorio
| | Ejemplos | Por qué no |
|---|---|---|
| **Secretos** | `.env`, contraseñas, claves de servicios | cualquiera que vea el repositorio los puede usar |
| **Lo que se baja o se fabrica solo** | `node_modules/`, `*.exe`, `*.o`, `__pycache__/`, `dist/` | pesa mucho y se vuelve a generar |
| **Lo tuyo, de tu compu** | `.vscode/`, `Thumbs.db`, registros (`*.log`) | a los demás no les sirve |

**`.env`** (de *environment*, entorno) es el archivo donde los programas guardan su configuración: entre otras cosas, la contraseña de la base de datos. Empieza con punto, y los archivos que empiezan con punto están **ocultos** (`ls -a` los muestra).

#### .gitignore
Es un archivo de texto que se llama **exactamente así**, con el punto adelante y sin extensión. Va en la carpeta del repositorio, y cada renglón es algo para ignorar:
```
# Secretos
.env

# Lo que se baja solo
node_modules/

# Los registros
*.log
```
- un nombre (`.env`) ignora ese archivo en cualquier carpeta;
- con **`/`** al final (`node_modules/`), una carpeta entera;
- **`*`** es «cualquier cosa»: `*.log` son todos los que terminan en `.log`;
- con **`#`** empieza un comentario.

El `.gitignore` **sí se guarda** en un commit: es parte del proyecto, y así les sirve a todos.

En <https://github.com/github/gitignore> hay uno armado para cada lenguaje.

#### .gitignore no hace olvidar
Solo funciona con archivos que Git **todavía no sigue**. Si ya lo guardaste alguna vez, hay que sacarlo:
```bash
git rm --cached .env
```
*Rm* es de *remove* (sacar) y `--cached` quiere decir «solo de Git»: el archivo **queda en tu compu**.

#### Si una clave ya se coló
Sacarla en un commit nuevo **no alcanza**: sigue en los commits viejos, y cualquiera puede mirar la historia. Si ya la compartiste:
1. **Cambiá la clave**, en el servicio de verdad. Es lo único que la deja sin efecto, y es lo primero.
2. Después, sacala de Git y sumala al `.gitignore`.

En GitHub hay programas que buscan claves publicadas todo el tiempo. Tardan segundos, no días.

#### El ejemplo, para los demás
Si nadie ve tu `.env`, ¿cómo saben qué tiene que tener? Se guarda una copia **sin los valores secretos**, por costumbre `.env.ejemplo` (o `.env.example`).

### Código de ejemplo

```git
$ mkdir libro
$ cd libro
$ git init
$ echo "CLAVE=tejon-secreto" > .env
$ echo "Había una vez un tejón." > cuento.txt
$ git status
$ echo ".env" > .gitignore
$ git status
$ git add .
$ git commit -m "Empiezo el cuento, con su .gitignore"
```

### ¿Para qué sirve?

Para no publicar contraseñas, que es uno de los errores más comunes y más caros del oficio. Y para que el repositorio sea liviano: un proyecto de JavaScript pesa 200 MB con `node_modules` y 2 MB sin ella.

Es de lo primero que mira quien te corrige una entrega.

### Errores habituales

**Orco: está en el `.gitignore` y Git lo sigue mostrando.** Ya lo habías guardado antes: falta `git rm --cached`.

**Esqueleto: el nombre mal puesto.** En Windows, el Bloc de notas guarda `.gitignore.txt` sin avisar. Tiene que ser `.gitignore`, sin nada más. Lo más seguro es crearlo desde el editor de código o la terminal.

**Git avisa que lo estás ignorando** (y está bien):
```
The following paths are ignored by one of your .gitignore files:
.env
```

**Goblin: `git rm` sin `--cached`.** Borra el archivo también de tu compu.

### Prueba del sello

- Nombrá tres cosas que no van en un repositorio y por qué.
- ¿El `.gitignore` se guarda en un commit?
- Ya guardaste `.env` en un commit. ¿Alcanza con sumarlo al `.gitignore`?
- Subiste una contraseña y la borraste en el commit siguiente. ¿Ya está a salvo?
- ¿Para qué sirve `.env.ejemplo`?

### Referencias

- [Ignorar archivos](https://git-scm.com/book/es/v2/Fundamentos-de-Git-Guardando-cambios-en-el-Repositorio#_ignorar_archivos) (Pro Git, en español).
- [Los .gitignore de cada lenguaje](https://github.com/github/gitignore) (GitHub).

### Micro-misión R01-N03-P1 · El sobre lacrado

```meta
lugar: El cajón con llave
personajes: Colofón, Gheco
carta: .gitignore | cada renglón es algo para ignorar · el archivo .gitignore sí se guarda
recompensa: xp 20, oro 15
item: Sobre lacrado
```

#### Escena
En la carpeta nueva hay un sobre con lacre: `.env`. Adentro está la clave del cajón.

—`git add .` y lo cosés sin darte cuenta —dice {mentor}—. Poné un cartel en la puerta **antes** de empezar.

#### Gheco sugiere
El cartel es un archivo que se llama `.gitignore` (*ignorar*, con un punto adelante). Un renglón por cada cosa que Git no tiene que mirar:

```bash
echo ".env" > .gitignore
```

Después, `git status` ya no muestra el `.env`: para Git no existe. El `.gitignore` sí se guarda, como cualquier otro archivo.

#### Desafío
Hacé que Git ignore `.env`. Después guardá en un commit el cuento **y** el `.gitignore`.

#### Pasos
1. Mirá `git status`: `.env` aparece en la lista, en peligro.
2. Poné el cartel: `echo ".env" > .gitignore`.
3. Otro `git status`: el `.env` desapareció de la lista y está el `.gitignore`.
4. Guardá: `git add .` y `git commit -m "Empiezo el cuento"`.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ echo "CLAVE_DEL_CAJON=tejon-secreto" > .env
$ echo "Había una vez un tejón." > cuento.txt
```

#### Estado esperado
```
ignora .env = sí
guardado .gitignore = sí
guardado cuento.txt = sí
guardado .env = no
archivo .env = existe
```

#### Solución
```git
echo ".env" > .gitignore
git add .
git commit -m "Empiezo el cuento"
```

#### Al superarla
El sobre sigue en su lugar, pero el hilo de plata lo esquiva, como el agua a una piedra. —Así —dice {mentor}—. Antes. Siempre antes.

#### Imagen
- Un cajón de madera con sobres lacrados en rojo. El hilo plateado que cose las hojas rodea el sobre sin tocarlo. En la tapa, un cartel de bronce. Colofón tiene la llave en la mano.

### Micro-misión R01-N03-P2 · Todo lo que sobra

```meta
lugar: El cajón con llave
personajes: Colofón, Gheco
carta: Patrones | *.log · todos los que terminan así · node_modules/ · la carpeta entera
recompensa: xp 20, oro 15
```

#### Escena
Detrás de la puerta hay una montaña de recortes: registros viejos, virutas, una carpeta enorme que se llama `node_modules`.

—Eso se barre —dice {mentor}—. Coser la basura también es perder tiempo.

#### Gheco sugiere
En el `.gitignore` se puede nombrar de a muchos:

```
*.log
node_modules/
```

- `*` es «cualquier cosa»: `*.log` son **todos** los que terminan en `.log`;
- con `/` al final, es **una carpeta** con todo lo que tenga adentro.

Con `nano .gitignore` escribís los dos renglones de una vez. Con `echo`, usá `>>` para el segundo: uno solo reemplaza lo que había.

#### Desafío
Hacé que Git ignore **todos los `.log`** y la carpeta **`node_modules`**. Guardá lo demás en un commit.

#### Pasos
1. Mirá qué hay: `git status`.
2. Abrí el cartel: `nano .gitignore`.
3. Escribí dos renglones, `*.log` y `node_modules/`, y tocá **Guardar**.
4. Con `git status` confirmás que solo quedan `.gitignore` y `pagina.txt`.
5. Guardá: `git add .` y `git commit -m "Empiezo la página"`.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ mkdir node_modules
$ echo "un montón de código ajeno" > node_modules/libreria.js
$ echo "todo mal" > error.log
$ echo "todo bien" > acceso.log
$ echo "Mi página" > pagina.txt
```

#### Estado esperado
```
ignora error.log = sí
ignora acceso.log = sí
ignora node_modules/libreria.js = sí
guardado pagina.txt = sí
guardado .gitignore = sí
carpeta = limpia
```

#### Solución
```git
echo "*.log" > .gitignore
echo "node_modules/" >> .gitignore
git add .
git commit -m "Empiezo la página"
```

#### Al superarla
Una escoba pasa sola por el piso del taller. Quedan dos hojas: las que importan. {mentor} respira hondo. —Qué lindo es ver la mesa.

#### Imagen
- El taller a medio ordenar: una montaña de recortes y virutas barrida contra la pared, y la mesa limpia con solo dos hojas. Colofón, con una escoba, satisfecho.

### Micro-misión R01-N03-P3 · Ya estaba cosido

```meta
lugar: El cajón con llave
personajes: Colofón, Gheco
carta: git rm --cached | Git deja de seguirlo · el archivo queda en tu compu
recompensa: xp 25, oro 20
```

#### Escena
Das vuelta una página y se te hiela la sangre: ahí está, cosido entre dos capítulos, **un sobre lacrado**.

—El cartel no sirve para esto —dice {mentor}, muy serio—. El cartel es para lo que todavía no entró.

#### Gheco sugiere
El `.gitignore` no hace olvidar lo que Git **ya sigue**. Primero hay que sacarlo:

```bash
git rm --cached .env
```

`--cached` es «solo de Git»: el archivo queda en la carpeta. Sin eso, lo borra de verdad.

`ls` muestra los archivos de la carpeta, y `ls -a`, también los **ocultos**: los que empiezan con punto, como `.env`.

Después sí, el `.env` al `.gitignore`, y un commit con las dos cosas.

#### Desafío
`.env` se guardó por error. Sacalo de Git **sin borrarlo de la carpeta**, ignoralo de ahora en más y guardá el arreglo en un commit.

#### Pasos
1. Sacalo de Git: `git rm --cached .env`.
2. Poné el cartel: `echo ".env" > .gitignore`.
3. Agregalo a la mesa: `git add .gitignore`.
4. Guardá: `git commit -m "Saco el .env del repositorio"`.
5. Con `ls -a` ves que el archivo sigue en la carpeta.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ echo "CLAVE_DEL_CAJON=tejon-secreto" > .env
$ echo "Había una vez un tejón." > cuento.txt
$ git add .
$ git commit -m "Guardo todo"
```

#### Estado esperado
```
archivo .env = existe
guardado .env = no
ignora .env = sí
carpeta = limpia
```

#### Solución
```git
git rm --cached .env
echo ".env" > .gitignore
git add .gitignore
git commit -m "Saco el .env del repositorio"
```

#### Al superarla
Descosés el sobre sin romperle el lacre. {mentor} lo guarda en el cajón… y después saca una lima y empieza a hacer una **llave nueva**.

—¿Pero no lo sacamos?

—De la página de hoy. En la historia de ayer sigue estando, y cualquiera la puede leer. —No levanta la vista—. Lo que se mostró, se cambia.

#### Imagen
- Colofón lima una llave nueva en un banco de trabajo. Sobre la mesa, un sobre lacrado recién descosido de un libro abierto. Gheco, preocupado.

### Micro-misión R01-N03-P4 · El sobre de muestra

```meta
lugar: El cajón con llave
personajes: Colofón, la encuadernadora de la mañana, Gheco
carta: .env.ejemplo | los nombres sin los valores · ese sí se guarda
recompensa: xp 20, oro 15
```

#### Escena
Una encuadernadora nueva llega del turno de la mañana. —¿Y qué claves hacen falta para trabajar acá? —pregunta.

{mentor} mira el cajón cerrado. No se las puede mostrar. Pero puede mostrarle **un sobre vacío con las etiquetas puestas**.

#### Gheco sugiere
Se guarda un archivo con los mismos nombres y **sin los valores**. Por costumbre, `.env.ejemplo`:

```
CLAVE_DEL_CAJON=
```

Quien baja el proyecto lo copia como `.env` y completa lo suyo. El `.gitignore` de esta carpeta ya ignora `.env`, y `.env.ejemplo` no: son nombres distintos.

#### Desafío
Creá `.env.ejemplo` con el renglón `CLAVE_DEL_CAJON=`, **sin la clave**, y guardalo en un commit.

#### Pasos
1. Mirá el original: `cat .env`.
2. Creá el de muestra: `echo "CLAVE_DEL_CAJON=" > .env.ejemplo`.
3. Ponelo en la mesa: `git add .env.ejemplo`.
4. Guardá: `git commit -m "Agrego el .env de ejemplo"`.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ echo "CLAVE_DEL_CAJON=tejon-secreto" > .env
$ echo ".env" > .gitignore
$ git add .gitignore
$ git commit -m "Ignoro el .env"
```

#### Estado esperado
```
guardado .env.ejemplo contiene «CLAVE_DEL_CAJON=» = sí
guardado .env.ejemplo contiene «tejon-secreto» = no
guardado .env = no
carpeta = limpia
```

#### Solución
```git
echo "CLAVE_DEL_CAJON=" > .env.ejemplo
git add .env.ejemplo
git commit -m "Agrego el .env de ejemplo"
```

#### Al superarla
La chica mira el sobre vacío, lee la etiqueta y sonríe. —Entendido. La clave te la pido a vos.

—En voz baja —dice {mentor}—. Y nunca por escrito.

#### Imagen
- Colofón le muestra a una encuadernadora joven (delantal de cuero cerrado sobre camisa y pantalón) un sobre abierto y vacío, con etiquetas. El cajón con llave queda cerrado detrás.

## R01-N04 · Ramas: probar sin romper

```meta
tipo: tema
criatura: troll
padre: R01-N03
precio: 0
temas: herr.git-ramas
usa: herr.git, herr.git-deshacer
```

### Crónica

—¿Y si el tejón no muere en el último capítulo? —preguntás.

{mentor} deja la aguja. —No muere en el último capítulo.

—Ya sé. Pero ¿y si probamos **otro** final, sin tocar este?

Se queda pensando. Después trae un segundo hilo, de color cobre, y lo ata en la mitad de la historia. —Dos hilos, el mismo libro —dice—. Escribí el tuyo. El mío no se entera.

### Objetivos

Abrir una rama para probar algo, pasar de una a otra, **juntarlas** con un merge y resolver un **conflicto** sin asustarte.

### Antes de empezar

- Guardar commits y leer `git log --oneline`.
- `git status`: en un conflicto es tu mejor amigo.

### Explicación

#### Qué es una rama
Una **rama** (*branch*) es una línea de commits que sale de otra. La principal se llama **`main`**. Abrís una rama para hacer algo nuevo, y mientras tanto `main` sigue andando como estaba.

En realidad, una rama es **una etiqueta que apunta a un commit**. Por eso crearla es instantáneo y no copia nada. Cuando hacés un commit, la etiqueta de la rama donde estás avanza sola.

| | Comando |
|---|---|
| ver las ramas (la tuya, con `*`) | `git branch` |
| crear una y pasarte | `git switch -c final-feliz` |
| pasarte a una que ya existe | `git switch main` |
| juntar otra rama **con la que estás** | `git merge final-feliz` |
| borrar una que ya juntaste | `git branch -d final-feliz` |

`-c` es de *create*, crear. En textos más viejos vas a ver `git checkout -b`, que hace lo mismo que `git switch -c`.

Los nombres van sin espacios: `final-feliz`, `arreglo-login`, `agregar-buscador`.

#### Cambiar de rama cambia la carpeta
Cuando te pasás de rama, los archivos de la carpeta **se transforman** en los de esa rama. No se perdió nada: volvés y ahí están.

Con cambios sin guardar, Git a veces no te deja pasar, para no pisarlos. Guardalos en un commit primero, o dejalos en un cajón con `git stash` y recuperalos después con `git stash pop`.

#### Juntar: git merge
Primero te parás en la rama que **recibe** (casi siempre `main`), y desde ahí traés la otra:
```bash
git switch main
git merge final-feliz
```
Hay dos casos:
- **Nadie tocó `main` mientras tanto.** Git solo adelanta la etiqueta: es un ***fast-forward*** (avance rápido). No hay commit nuevo.
- **Las dos avanzaron.** Git junta los cambios en un **commit de merge**, que tiene **dos padres**. En el dibujo se ven las dos líneas que se unen. Abre el editor para el mensaje: con `--no-edit` usa el que propone.

#### El conflicto
Si las dos ramas cambiaron **el mismo renglón**, Git no puede elegir por vos. Frena y te lo marca adentro del archivo:
```
<<<<<<< HEAD
Vivía en una biblioteca.
=======
Vivía en un molino.
>>>>>>> molino
```
- entre `<<<<<<<` y `=======`, **lo tuyo**: la rama donde estás;
- entre `=======` y `>>>>>>>`, **lo que viene** de la otra.

No es un error: es una pregunta. Se contesta en tres pasos:
1. **Editás** el archivo: dejás lo que tiene que quedar (lo tuyo, lo otro o una mezcla) y **borrás los tres renglones con marcas**.
2. `git add` de ese archivo: le dice a Git «ya lo resolví».
3. `git commit --no-edit` para terminar el merge.

Si te arrepentís a mitad de camino, `git merge --abort` deja todo como antes del merge.

### Código de ejemplo

```git
$ mkdir libro
$ cd libro
$ git init
$ echo "Había una vez un tejón." > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git switch -c final-feliz
$ echo "Y vivió feliz." >> cuento.txt
$ git commit -am "Escribo un final feliz"
$ git switch main
$ cat cuento.txt
$ git merge final-feliz
$ cat cuento.txt
$ git branch -d final-feliz
```

### ¿Para qué sirve?

Para trabajar en algo nuevo sin dejar el programa roto por tres días. En un equipo, cada persona trabaja en su rama, y a `main` entra solo lo que ya anda.

También para probar una idea loca: si no sale, borrás la rama y no pasó nada.

### Errores habituales

**Ogro: juntaste al revés.** Te paraste en la rama nueva e hiciste `git merge main`. Antes de un merge, `git branch`: ¿estás en la que **recibe**?

**Troll: quedaron las marcas en el archivo.** Guardaste con los `<<<<<<<` adentro, y el programa no anda. Buscalas siempre antes del `git add`.

**Esqueleto: un merge a medio terminar.** Git no te deja seguir:
```
error: Merging is not possible because you have unmerged files.
```
Terminalo (`add` y `commit`), o volvé atrás con `git merge --abort`.

**No te deja borrar la rama** porque tiene commits que no juntaste (con `-D` mayúscula la borra igual):
```
error: the branch 'molino' is not fully merged
```

### Prueba del sello

- ¿Qué es una rama, en realidad?
- Querés traer `buscador` a `main`. ¿En cuál te parás?
- ¿Qué diferencia hay entre un *fast-forward* y un commit de merge?
- ¿Qué quiere decir cada parte de un conflicto?
- ¿Cómo salís de un merge del que te arrepentiste?

### Referencias

- [Procedimientos básicos para ramificar y fusionar](https://git-scm.com/book/es/v2/Ramificaciones-en-Git-Procedimientos-B%C3%A1sicos-para-Ramificar-y-Fusionar) (Pro Git, en español).
- [Learn Git Branching](https://learngitbranching.js.org/?locale=es_AR): un juego para practicar ramas, en español.

### Micro-misión R01-N04-P1 · El hilo de cobre

```meta
lugar: El atril de dos caras
personajes: Colofón, Gheco
carta: git switch -c | crea una rama y te pasa · git branch · las muestra, la tuya con *
recompensa: xp 15, oro 10
item: Hilo de cobre
```

#### Escena
{mentor} te alcanza la punta del hilo de cobre. —Ponele nombre —dice—. Los hilos sin nombre se enredan.

#### Gheco sugiere
Una **rama** es una línea de commits aparte, para probar sin tocar la principal (`main`).

`git switch -c nombre` la crea y te pasa a ella. *Switch* es cambiar, y `-c` es de *create*, crear. El nombre va sin espacios.

`git branch` muestra todas: la que tiene `*` es donde estás.

#### Desafío
Creá una rama que se llame `final-feliz` y quedate en ella.

#### Pasos
1. Mirá dónde estás: `git branch`.
2. Creala y pasate: `git switch -c final-feliz`.
3. Otra vez `git branch`: el `*` se mudó.
4. En el dibujo, las dos etiquetas apuntan al mismo commit: todavía no cambió nada.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
```

#### Estado esperado
```
rama = final-feliz
ramas = final-feliz, main
```

#### Solución
```git
git switch -c final-feliz
```

#### Al superarla
El hilo de cobre queda atado al mismo nudo que el de plata. Por ahora van juntos. Por ahora.

#### Imagen
- Dos hilos, uno plateado y otro de cobre, atados al mismo nudo sobre un libro abierto en un atril. Gheco sostiene la punta del de cobre.

### Micro-misión R01-N04-P2 · Dos finales

```meta
lugar: El atril de dos caras
personajes: Colofón, Gheco
carta: git switch | te pasa de rama · la carpeta cambia con vos
recompensa: xp 20, oro 15
```

#### Escena
Escribís el final nuevo. {mentor} da vuelta el atril: del otro lado, el libro sigue **sin** final.

—Magia —decís.

—Orden —corrige.

#### Gheco sugiere
Un commit va a la rama **donde estás parado**. La otra no se entera.

Para volver, `git switch main`, sin `-c` porque ya existe. Los archivos de la carpeta cambian solos: los de cada rama.

#### Desafío
Estás en `final-feliz`. Agregale al cuento el renglón **Y vivió feliz.**, guardalo en un commit y volvé a `main`. Mirá que ahí el cuento sigue sin el final.

#### Pasos
1. Agregá el renglón: `echo "Y vivió feliz." >> cuento.txt`.
2. Guardá: `git commit -am "Escribo un final feliz"`.
3. Volvé: `git switch main`.
4. Mirá: `cat cuento.txt`. El final no está acá… está en la otra rama.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git switch -c final-feliz
```

#### Estado esperado
```
rama = main
commits de final-feliz = 2
commits de main = 1
archivo cuento.txt contiene «feliz» = no
```

#### Solución
```git
echo "Y vivió feliz." >> cuento.txt
git commit -am "Escribo un final feliz"
git switch main
```

#### Al superarla
Das vuelta el atril una vez, dos, tres. Con final, sin final, con final. {mentor} te saca las patas del atril. —Se gasta —dice.

#### Imagen
- Un atril que gira: de un lado un libro con la última página escrita en cobre, del otro el mismo libro con esa página vacía. Gheco lo hace girar, fascinado.

### Micro-misión R01-N04-P3 · El final se queda

```meta
lugar: El atril de dos caras
personajes: Colofón, Gheco
carta: git merge | primero te parás en la que recibe · fast-forward · main avanza y alcanza a la otra
recompensa: xp 20, oro 15
```

#### Escena
{mentor} lee el final nuevo. Lo lee otra vez. Se suena la nariz.

—Es el polvo —aclara—. Coselo en el libro de verdad.

#### Gheco sugiere
*Merge* es juntar. Primero te parás en la rama que **recibe**, y desde ahí traés la otra:

```bash
git switch main
git merge final-feliz
```

Como nadie tocó `main` mientras tanto, Git solo la adelanta. Va a decir `Fast-forward` (avance rápido).

Cuando la rama ya está juntada, la etiqueta sobra: `git branch -d nombre` la borra (*delete*). Los commits quedan.

#### Desafío
Traé el final feliz a `main` y después borrá la rama `final-feliz`.

#### Pasos
1. Fijate dónde estás: `git branch`.
2. Pasate a la que recibe: `git switch main`.
3. Juntá: `git merge final-feliz`.
4. Borrá la etiqueta: `git branch -d final-feliz`.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git switch -c final-feliz
$ echo "Y vivió feliz." >> cuento.txt
$ git commit -am "Escribo un final feliz"
```

#### Estado esperado
```
rama = main
ramas = main
commits = 2
guardado cuento.txt contiene «vivió feliz» = sí
```

#### Solución
```git
git switch main
git merge final-feliz
git branch -d final-feliz
```

#### Al superarla
El hilo de plata corre por la página, alcanza al de cobre y se vuelven uno. La última hoja del cuento queda cosida. Ahora es verdad.

#### Imagen
- Los hilos de plata y de cobre se trenzan en uno solo al llegar a la última página del libro. Colofón se suena la nariz con un pañuelo.

### Micro-misión R01-N04-P4 · Los dos avanzaron

```meta
lugar: El atril de dos caras
personajes: Colofón, Gheco
carta: Commit de merge | tiene dos padres · junta dos líneas · --no-edit usa el mensaje que propone Git
recompensa: xp 20, oro 15
```

#### Escena
Mientras vos escribías la receta, {mentor} siguió con el cuento. Los dos trabajaron **a la vez**.

—¿Quién pierde? —preguntás.

—Nadie. Tocamos hojas distintas.

#### Gheco sugiere
Si las dos ramas tienen commits nuevos, no alcanza con adelantar una etiqueta: Git fabrica un **commit de merge**, que une las dos líneas y tiene **dos padres**.

Abre el editor para que escribas el mensaje. Con `--no-edit` usa el que propone:

```bash
git merge receta --no-edit
```

Para ver el dibujo en la terminal: `git log --oneline --graph`.

#### Desafío
Juntá la rama `receta` con `main`. Al final, `main` tiene que tener el cuento **y** la receta.

#### Pasos
1. Fijate que estés en `main`: `git branch`.
2. Juntá: `git merge receta --no-edit`.
3. Mirá el dibujo: las dos líneas se unen en un commit nuevo.
4. En la terminal: `git log --oneline --graph`.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git switch -c receta
$ echo "Guiso de lentejas" > receta.txt
$ git add receta.txt
$ git commit -m "Escribo la receta"
$ git switch main
$ echo "Vivía entre libros." >> cuento.txt
$ git commit -am "Sigo el cuento"
```

#### Estado esperado
```
rama = main
junta receta = sí
commits = 4
guardado receta.txt = sí
guardado cuento.txt contiene «Vivía entre libros» = sí
```

#### Solución
```git
git merge receta --no-edit
```

#### Al superarla
Dos hilos entran en el nudo y sale uno. {mentor} lo prueba con un tirón. —Este nudo se llama **merge** —dice—. Y no se suelta.

#### Imagen
- Primer plano de un nudo de encuadernación: entran dos hilos, uno de plata y otro de cobre, y sale uno trenzado. Detrás, desenfocados, Colofón y Gheco.

### Micro-misión R01-N04-P5 · El mismo renglón

```meta
lugar: El atril de dos caras
personajes: Colofón, la Polilla, Gheco
carta: Conflicto | <<<<<<< lo tuyo · ======= · lo que viene >>>>>>> · editar, add y commit
recompensa: xp 30, oro 25
```

#### Escena
—¡Vivía en una **biblioteca**! —dice {mentor}.

—¡En un **molino**! —decís vos.

El hilo se tensa entre los dos y frena. No se corta: espera. En la hoja aparecen unas marcas raras.

—Esto no lo decide el hilo —dice {mentor}, más bajo—. Lo decidimos nosotros.

#### Gheco sugiere
Las dos ramas cambiaron **el mismo renglón**. Git frena, y deja las dos versiones en el archivo con marcas:

```
<<<<<<< HEAD
Vivía en una biblioteca.
=======
Vivía en un molino.
>>>>>>> molino
```

Arriba, lo de la rama donde estás. Abajo, lo que viene. Para resolverlo:
1. Editá el archivo: dejá el texto que va y **borrá los tres renglones con marcas**.
2. `git add cuento.txt`: «ya lo resolví».
3. `git commit --no-edit`: termina el merge.

#### Desafío
Juntá la rama `molino` con `main` y resolvé el conflicto: tiene que quedar **Vivía en un molino lleno de libros.**, sin ninguna marca.

#### Pasos
1. Juntá: `git merge molino`. Git avisa `CONFLICT`: está bien.
2. Mirá qué pasó: `git status` y `cat cuento.txt`.
3. Abrilo: `nano cuento.txt`. Borrá los renglones con `<<<<<<<`, `=======` y `>>>>>>>` y las dos versiones, y escribí `Vivía en un molino lleno de libros.`. Guardá.
4. Avisale a Git: `git add cuento.txt`.
5. Terminá: `git commit --no-edit`.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\nVivía por ahí.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git switch -c molino
$ printf "Había una vez un tejón.\nVivía en un molino.\n" > cuento.txt
$ git commit -am "Vive en un molino"
$ git switch main
$ printf "Había una vez un tejón.\nVivía en una biblioteca.\n" > cuento.txt
$ git commit -am "Vive en una biblioteca"
```

#### Estado esperado
```
rama = main
junta molino = sí
conflicto = no
guardado cuento.txt contiene «Vivía en un molino lleno de libros.» = sí
guardado cuento.txt contiene «<<<<<<<» = no
guardado cuento.txt contiene «=======» = no
guardado cuento.txt contiene «>>>>>>>» = no
carpeta = limpia
```

#### Solución
```git
git merge molino
printf "Había una vez un tejón.\nVivía en un molino lleno de libros.\n" > cuento.txt
git add cuento.txt
git commit --no-edit
```

#### Al superarla
—Un molino lleno de libros —repite {mentor}, y prueba cómo suena—. Es mejor que el mío. —Mira tu hoja—. Y que el tuyo.

El hilo afloja y sigue cosiendo. La Polilla, que había bajado a ver la pelea, se vuelve a la viga con hambre.

#### Imagen
- Colofón y Gheco tironean de un hilo tensado sobre un libro; entre los dos, la página muestra dos renglones enfrentados, uno de plata y otro de cobre. En la viga, la Polilla mira con esperanza.

## R01-N05 · La Polilla del Olvido

```meta
tipo: jefe
criatura: dragon
padre: R01-N04
precio: 0
insignia: Aguja de la Memoria
insignia_descripcion: Venciste a la Polilla del Olvido: arreglás un repositorio enredado mirando primero y de a una cosa por vez.
temas: herr.git
usa: herr.git-deshacer, herr.git-ramas, herr.secretos
```

### Crónica

Se apagan todas las velas a la vez.

Cuando los ojos se acostumbran, la ves: ocupa la mitad del techo. Las alas están hechas de hojas arrancadas, y en cada una hay algo que alguien **olvidó guardar**. Un trabajo final. Una carta. La primera versión de un juego.

—Cuadernos secretos. Hilos. Copias —dice la Polilla del Olvido. La voz es de papel que se rompe—. ¿Para qué tanto trabajo? Todo se olvida. Es más fácil.

{mentor} te pone la aguja en la pata. La suya tiembla; la tuya no.

—Cinco libros —te dice al oído—. Los está comiendo **ahora**. Vos sabés.

### Objetivos

Usar todo lo de la rama junto, en situaciones que pasan de verdad: un merge a medias, archivos rotos, conflictos en dos lugares, una clave que se coló. Y hacer tu primer repositorio **en tu compu**.

### Antes de empezar

- Los nodos R01-N01 a R01-N04.
- Si algo no te sale, el Grimorio de cada nodo está para eso.

### Explicación

#### Antes de tocar nada
Cuando un repositorio está raro, las tres primeras órdenes son siempre las mismas. **Miran y no rompen nada**:
```bash
git status
git log --oneline --graph --all
git branch
```
`--all` muestra todas las ramas, no solo la tuya.

Y `git status` casi siempre te dice cómo seguir: leelo entero.

#### ¿Qué está roto? ¿Qué escribo?

| Lo que pasa | Lo que hacés |
|---|---|
| rompí un archivo y no lo guardé | `git restore archivo` |
| puse en la mesa algo que no iba | `git restore --staged archivo` |
| estoy en un merge que no quiero | `git merge --abort` |
| hay un conflicto | editar, `git add`, `git commit --no-edit` |
| el último mensaje está mal | `git commit --amend -m "…"` |
| un commit estuvo mal y ya lo compartí | `git revert` |
| borré commits sin querer | `git reflog` y `git reset --hard HEAD@{1}` |
| se coló un secreto | cambiar la clave, `git rm --cached`, `.gitignore` |

#### Ponerle nombre a una versión: git tag
Una **etiqueta** (*tag*) es un nombre fijo para un commit importante: una entrega, una versión.
```bash
git tag v1
```
A diferencia de una rama, **no se mueve**: `v1` va a ser siempre ese commit.

#### En tu compu: el encargo de {mentor}
Lo de acá es un taller de práctica. Lo de verdad pasa en tu compu, y no hay nada que entregar: es para vos.

1. Instalá Git, si no lo hiciste: está en la Clase 0, en **Requisitos**, para Linux y para Windows. Comprobalo con `git --version`.
2. Buscá algo tuyo: un programa de otro curso, un trabajo práctico, un cuento. Abrí la terminal **en esa carpeta** (en Windows: clic derecho en la carpeta, **Open Git Bash here**).
3. Antes que nada, el `.gitignore`.
4. `git init`, `git add .`, `git status` (¿entró algo que no iba?) y `git commit -m "Primera versión"`.
5. Cambiá algo, mirá `git diff` y guardá otro commit.
6. Rompé algo **a propósito** y recuperalo con `git restore`.
7. Abrí una rama, probá una idea y juntala.

Cuando el paso 6 te salga sin mirar, ya está: no volvés a perder un trabajo.

### Código de ejemplo

```git
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git switch -c final
$ echo "Y vivió feliz." >> cuento.txt
$ git commit -am "Escribo el final"
$ git switch main
$ git merge final
$ git tag v1
$ git log --oneline --graph --all
```

### ¿Para qué sirve?

Para los días malos. Nadie usa Git bien cuando todo anda; lo importante es saber qué escribir cuando algo se rompió, es tarde y hay que entregar.

### Errores habituales

**Dragón: arreglar a los manotazos.** Probar comandos de internet sin mirar `git status` convierte un problema en tres. Primero mirar.

**Goblin: borrar la carpeta `.git` «para empezar de nuevo».** Ahí adentro está toda tu historia. Casi nunca hace falta.

**Esqueleto: crear el repositorio en la carpeta equivocada** (en el Escritorio entero, por ejemplo). `git status` muestra miles de archivos que no son. Antes de `git init`, fijate dónde estás con `pwd`.

### Prueba del sello

- ¿Cuáles son las tres órdenes que miran y no rompen nada?
- ¿Qué diferencia hay entre una rama y una etiqueta?
- Explicale a alguien, sin mirar, los tres lugares de Git.
- ¿Ya hiciste tu primer repositorio en tu compu?

### Referencias

- [Hoja de referencia de Git](https://training.github.com/downloads/es_ES/github-git-cheat-sheet/) (GitHub, en español): para imprimir y pegar al lado del monitor.
- [¡Oh, mierda, Git!](https://ohshitgit.com/es) (en español, con malas palabras): qué hacer en cada desastre.

### Micro-misión R01-N05-P1 · La costura a medias

```meta
lugar: El techo del taller
personajes: Colofón, la Polilla, Gheco
carta: git merge --abort | cancela el merge · todo queda como antes
recompensa: xp 25, oro 20
```

#### Escena
El primer libro cuelga del techo, abierto por la mitad. Alguien empezó a juntar dos historias y **se fue**: hay marcas por todos lados.

—Ese es mi favorito —dice la Polilla—. La gente se asusta, cierra todo y no vuelve nunca más.

#### Gheco sugiere
Hay un merge empezado y sin terminar. `git status` lo dice: `You have unmerged paths`.

No siempre hay que resolverlo. Si no es el momento, se cancela, y todo queda como antes de empezar: `git merge --abort` (*abortar*).

#### Desafío
Alguien dejó un merge a medias con la rama `borrador`, que no sirve. Cancelalo: el cuento tiene que quedar como estaba en `main`.

#### Pasos
1. Mirá qué pasa: `git status`. Leé el consejo entre paréntesis.
2. Cancelá: `git merge --abort`.
3. Otro `git status`: todo limpio.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\nVivía entre libros.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git switch -c borrador
$ printf "Había una vez un tejón.\nbla bla bla\n" > cuento.txt
$ git commit -am "Algo, después lo veo"
$ git switch main
$ printf "Había una vez un tejón.\nVivía en un molino.\n" > cuento.txt
$ git commit -am "Se muda al molino"
$ git merge borrador
```

#### Estado esperado
```
conflicto = no
junta borrador = no
carpeta = limpia
commits = 2
guardado cuento.txt contiene «Vivía en un molino» = sí
```

#### Solución
```git
git merge --abort
```

#### Al superarla
El libro se cierra con un golpe seco y cae en las patas de {mentor}. Un ala de la Polilla pierde una hoja.

—Uno —contás.

#### Imagen
- La Polilla del Olvido, enorme, con alas hechas de hojas arrancadas, ocupa el techo del taller a oscuras. Un libro cae de una de sus alas hacia los brazos de Colofón. Gheco, firme, con la aguja en la mano.

### Micro-misión R01-N05-P2 · La mordida y el contrabando

```meta
lugar: El techo del taller
personajes: Colofón, la Polilla, Gheco
carta: Dos arreglos | git restore · recupera lo roto · git restore --staged · saca lo que no iba
recompensa: xp 25, oro 20
```

#### Escena
El segundo libro está mordido. Y la Polilla, muy amable, ya te dejó algo preparado en la mesa.

—Coselo así —dice—. Te ahorré el trabajo.

Es una hoja que dice `olvidar.txt`.

#### Gheco sugiere
Son dos problemas, en dos lugares distintos:
- un archivo **roto en la carpeta**;
- un archivo **en la mesa** que no tiene que entrar.

`git status` te muestra los dos, y al lado de cada uno, qué comando lo arregla.

#### Desafío
Recuperá `cuento.txt` como estaba guardado y sacá `olvidar.txt` de la mesa. No hagas ningún commit.

#### Pasos
1. Mirá: `git status`.
2. Sacá el contrabando de la mesa: `git restore --staged olvidar.txt`.
3. Recuperá el cuento: `git restore cuento.txt`.
4. Con otro `git status`, en la mesa no queda nada.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ echo "(mordida)" > cuento.txt
$ echo "Todo se olvida" > olvidar.txt
$ git add olvidar.txt
```

#### Estado esperado
```
mesa = vacía
archivo cuento.txt contiene «Había una vez un tejón» = sí
commits = 1
```

#### Solución
```git
git restore --staged olvidar.txt
git restore cuento.txt
```

#### Al superarla
La hoja de contrabando vuelve volando al techo, sola. A la Polilla no le gusta nada. —Dos —decís.

#### Imagen
- Gheco sopla una hoja gris fuera de la mesa; el cuento mordido se rellena con letras doradas. La Polilla, arriba, se encoge molesta.

### Micro-misión R01-N05-P3 · El sobre escondido

```meta
lugar: El techo del taller
personajes: Colofón, la Polilla, Gheco
carta: Un secreto adentro | git rm --cached · .gitignore · commit · y cambiar la clave
recompensa: xp 30, oro 25
```

#### Escena
El tercer libro parece sano. Demasiado sano. La Polilla se mira las patas.

—¿Qué? No dije nada.

Das vuelta las hojas hasta la última: ahí, cosido en la rama `entrega`, hay **un sobre lacrado**.

#### Gheco sugiere
Un `.env` ya guardado. El `.gitignore` solo no alcanza: primero hay que sacarlo de Git **sin borrarlo de la carpeta**, con `git rm --cached`.

Acordate de que sigue en los commits viejos: si esto ya estuviera compartido, además habría que cambiar la clave.

#### Desafío
En la rama `entrega`, sacá `.env` de Git sin borrarlo, hacé que se ignore y guardalo en un commit.

#### Pasos
1. Fijate dónde estás: `git branch`.
2. Pasate a la rama: `git switch entrega`.
3. Sacá el `.env`: `git rm --cached .env`.
4. Ignoralo: `echo ".env" > .gitignore`.
5. Guardá las dos cosas: `git add .gitignore` y `git commit -m "Saco el .env"`.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git switch -c entrega
$ echo "CLAVE=tejon-secreto" > .env
$ git add .env
$ git commit -m "Preparo la entrega"
$ git switch main
```

#### Estado esperado
```
rama = entrega
archivo .env = existe
guardado .env = no
ignora .env = sí
commits de entrega = 3
```

#### Solución
```git
git switch entrega
git rm --cached .env
echo ".env" > .gitignore
git add .gitignore
git commit -m "Saco el .env"
```

#### Al superarla
—Tres —dice {mentor}, y ya tiene la lima en la mano para hacer la llave nueva.

La Polilla pierde altura. Se le ven los bordes: es más chica de lo que parecía.

#### Imagen
- Gheco levanta un sobre lacrado que estaba escondido entre las últimas hojas de un libro. La Polilla del Olvido disimula mirando para otro lado. Colofón ya está limando una llave.

### Micro-misión R01-N05-P4 · Dos peleas a la vez

```meta
lugar: El techo del taller
personajes: Colofón, la Polilla, Gheco
carta: Varios conflictos | se resuelven de a un archivo · cada uno con su git add · un solo commit al final
recompensa: xp 35, oro 30
```

#### Escena
La Polilla baja en picada y junta de un manotazo dos historias que no tenían nada que ver.

—A ver cómo arreglás **esto** —silba.

Hay marcas en dos hojas. Respirás. Una por vez.

#### Gheco sugiere
Cuando hay conflicto en dos archivos, se resuelve **de a uno**: editar, `git add`. Después el otro: editar, `git add`. Recién al final, **un solo** `git commit --no-edit`.

`git status` te dice cuáles faltan: están en `Unmerged paths`.

#### Desafío
Juntá la rama `noche` con `main`. Donde chocan, quedate con esto:
- en `cuento.txt`: **Dormía de noche.**
- en `receta.txt`: **Sopa de calabaza**

Sin ninguna marca, y con el merge terminado.

#### Pasos
1. Juntá: `git merge noche`. Avisa dos conflictos.
2. Mirá cuáles: `git status`.
3. Arreglá el primero con `nano cuento.txt`: dejá solo `Dormía de noche.`. Después, `git add cuento.txt`.
4. Arreglá el segundo con `nano receta.txt`: dejá solo `Sopa de calabaza`. Después, `git add receta.txt`.
5. Terminá: `git commit --no-edit`.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ echo "Dormía." > cuento.txt
$ echo "Sopa" > receta.txt
$ git add .
$ git commit -m "Empiezo el libro"
$ git switch -c noche
$ echo "Dormía de noche." > cuento.txt
$ echo "Sopa de piedras" > receta.txt
$ git commit -am "Escribo de noche"
$ git switch main
$ echo "Dormía de día." > cuento.txt
$ echo "Sopa de calabaza" > receta.txt
$ git commit -am "Escribo de día"
```

#### Estado esperado
```
rama = main
junta noche = sí
conflicto = no
guardado cuento.txt contiene «Dormía de noche.» = sí
guardado cuento.txt contiene «de día» = no
guardado receta.txt contiene «Sopa de calabaza» = sí
guardado receta.txt contiene «piedras» = no
guardado cuento.txt contiene «<<<<<<<» = no
guardado receta.txt contiene «<<<<<<<» = no
guardado cuento.txt contiene «=======» = no
guardado receta.txt contiene «=======» = no
guardado cuento.txt contiene «>>>>>>>» = no
guardado receta.txt contiene «>>>>>>>» = no
```

#### Solución
```git
git merge noche
echo "Dormía de noche." > cuento.txt
git add cuento.txt
echo "Sopa de calabaza" > receta.txt
git add receta.txt
git commit --no-edit
```

#### Al superarla
—Cuatro —dicen vos y {mentor} al mismo tiempo.

La Polilla retrocede hasta la última viga. Ya no habla. Las hojas de las alas se le sueltan de a una y **vuelven solas** a los estantes.

#### Imagen
- Dos libros flotan a los costados de Gheco, cada uno con un nudo a medio resolver que brilla; Gheco cose uno y Colofón le alcanza el hilo. La Polilla retrocede, y de sus alas se sueltan hojas que vuelan a los estantes.

### Micro-misión R01-N05-P5 · El último nudo

```meta
lugar: El techo del taller
personajes: Colofón, la Polilla, Gheco
carta: git tag | un nombre fijo para un commit · v1 no se mueve
recompensa: xp 40, oro 40
item: Aguja de la Memoria
```

#### Escena
Queda uno. Es **tu** libro: el primero que cosiste, el que empezó con un tejón.

Tiene el final en una rama y el título en otra. La Polilla lo abraza con lo que le queda de alas.

—Si lo terminás —dice, muy bajito—, ya no es mío.

#### Gheco sugiere
Dos ramas para juntar con `main`, de a una. La primera entra derecho; con la segunda hay un conflicto en `cuento.txt`.

Cuando esté todo junto, borrá las ramas y ponele nombre a la versión terminada:

```bash
git tag v1
```

Una **etiqueta** (*tag*) marca un commit para siempre: aunque sigas escribiendo, `v1` va a ser este.

#### Desafío
En `main`, juntá primero la rama `final` y después la rama `titulo`. En el conflicto, el cuento tiene que quedar con **los dos renglones**, en este orden:

```
El tejón que no dormía
Vivía en paz, y dormía.
```

Borrá las dos ramas y etiquetá la versión como `v1`.

#### Pasos
1. Mirá todo: `git log --oneline --graph --all`.
2. Juntá la primera: `git merge final`.
3. Juntá la segunda: `git merge titulo`. Hay un conflicto.
4. Con `nano cuento.txt`, dejá el renglón del título arriba y el del final abajo, sin marcas. Guardá.
5. Terminá el merge: `git add cuento.txt` y `git commit --no-edit`.
6. Borrá las ramas: `git branch -d final` y `git branch -d titulo`.
7. Ponele nombre a la versión: `git tag v1`.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ echo "Un tejón" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git switch -c titulo
$ echo "El tejón que no dormía" > cuento.txt
$ git commit -am "Le pongo título"
$ git switch main
$ git switch -c final
$ echo "Vivía en paz, y dormía." > cuento.txt
$ git commit -am "Escribo el final"
$ git switch main
```

#### Estado esperado
```
ramas = main
conflicto = no
historia contiene «Le pongo título» = sí
historia contiene «Escribo el final» = sí
guardado cuento.txt contiene «El tejón que no dormía» = sí
guardado cuento.txt contiene «Vivía en paz, y dormía.» = sí
guardado cuento.txt contiene «<<<<<<<» = no
guardado cuento.txt contiene «=======» = no
guardado cuento.txt contiene «>>>>>>>» = no
etiqueta v1 = sí
carpeta = limpia
```

#### Solución
```git
git merge final
git merge titulo
printf "El tejón que no dormía\nVivía en paz, y dormía.\n" > cuento.txt
git add cuento.txt
git commit --no-edit
git branch -d final
git branch -d titulo
git tag v1
```

#### Al superarla
El último nudo se cierra con un clic suavecito. La Polilla se deshace en el aire: era toda **hojas sueltas**, y cada una encuentra su libro. Donde estaba ella queda una polillita gris, común, que da una vuelta a la vela y se va por la ventana.

{mentor} cuelga el delantal. Tiene los ojos rojos de no dormir en años. —El libro dice que duermo en paz —dice—. Y yo, lo que está escrito, lo respeto.

Apoya la cabeza en la mesa. Ronca antes de que termines de sacarle los lentes.

Por la ventana entra un viento con olor a sal, y una voz que viene de muy lejos: «¿Hay alguien ahí? ¿Este taller tiene **puerto**?».

#### Imagen
- Amanece en el taller: las hojas vuelan solas a sus estantes y una polillita gris común sale por la ventana. Colofón duerme sobre la mesa abrazado a su libro terminado, con una etiqueta de bronce que dice «v1». Gheco le saca los lentes con cuidado. Por la ventana, a lo lejos, un faro.

