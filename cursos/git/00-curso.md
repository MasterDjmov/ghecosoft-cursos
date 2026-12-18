# CURSO

```meta
slug: git
titulo: Git y GitHub: La Encuadernadora
lenguaje: git
nivel: inicial
descripcion_corta: Guardá tu trabajo sin miedo a perderlo: Git desde cero, con una terminal en tu navegador que dibuja lo que pasa. Sirve para cualquier lenguaje.
precio_raiz: 0
dias_abono: 30
destacado: no
proximamente: no
publicado: no
incluido_con_cualquier_abono: si
```

### Descripción

¿Alguna vez tuviste una carpeta con `tp_final.c`, `tp_final2.c` y `tp_final_AHORA_SI.c`? **Git** es la solución a eso. Guarda cada versión de tu trabajo con su fecha y su porqué, te deja volver a cualquiera y permite que varias personas trabajen en lo mismo sin pisarse.

Lo usa casi todo el mundo que programa, en cualquier lenguaje. Y no sirve solo para código: también para un cuento, un apunte o una página web.

Acá escribís los **comandos de verdad** en una terminal que corre en tu navegador, y al lado ves **qué pasó**: dónde está cada archivo, cómo crece la historia y cómo se separan y se juntan las ramas. Nada se puede romper: si algo sale mal, *Empezar de nuevo*.

**Para quién es:** para cualquiera, aunque nunca hayas abierto una terminal. No hace falta saber programar.

**Es gratis con cualquier abono vigente**: si estás cursando otro curso, este ya está incluido.

> Qué hace falta: este navegador. Para usar Git también en tu compu, la Clase 0 explica cómo instalarlo en Windows y en Linux.

### Temario

- Clase 0: instalar Git, presentarte y tu primer commit
- Los tres lugares: la carpeta, la mesa y la historia
- Volver atrás sin miedo: recuperar, corregir y deshacer
- Lo que no se sube nunca: `.gitignore`, claves y contraseñas
- Ramas, juntar trabajos y resolver conflictos
- Entre varios, con GitHub: subir, traer, el push rechazado, fork y *pull request*, y los flujos de trabajo en equipo

# DICCIONARIO

| clave | singular | plural | género | descripción | historia | ámbito |
|---|---|---|---|---|---|---|
| coin.course | puntada | puntadas | f | Cada hoja cosida deja una puntada. | | curso |
| mentor.name | Colofón | | m | Un tejón encuadernador: cose las páginas de todos los libros del Mundo del Código. | Lleva siglos en los sótanos de la biblioteca, con sus lentes redondos, su delantal de cuero y su aguja de plata. No se apura nunca. Su lema: «Lo que se cose, no se pierde». | curso |
| world.region | La Encuadernadora | | f | El taller de los sótanos de la biblioteca, donde se cose la historia de cada libro del mundo. | | curso |
| story.course_intro | El taller de abajo | | m | | Debajo de la biblioteca del Mundo del Código hay un taller que casi nadie conoce. Ahí se cose la historia de todos los libros: no solo cómo son hoy, sino **cómo fueron cada día**.<br><br>El encargado es **{mentor}**, un tejón de lentes redondos. Desde hace unas noches faltan hojas. No las robaron: alguien **se las come**. Es la **Polilla del Olvido**, y solo puede comer lo que nadie cosió.<br><br>{mentor} necesita manos nuevas en **{region}**. Esta vez son **las tuyas**. | curso |
| story.branch_completed | Un cuaderno más en el estante | | m | | {mentor} pasa el dedo por el lomo del cuaderno, cuenta las puntadas y lo apoya en el estante. —Este ya no se pierde —dice. | curso |
| story.course_completed | La última hoja | | f | | La Polilla revolotea entre los estantes y no encuentra nada suelto. Todo está cosido, con su fecha y su firma.<br><br>—¿Y ahora qué como? —pregunta, chiquita.<br><br>{mentor} le alcanza un cuaderno en blanco. —Escribí —dice—. Y cosé. | curso |
| story.portal_piece | La hoja con dos fechas | | f | La pieza del misterio del portal que se lee al terminar este curso (Mis Crónicas). | En el fondo del taller, {mentor} guarda la primera historia del mundo. Alguien abrió en ella una rama, hace mucho, y nunca la volvió a juntar. El último commit de esa rama se llama «Abro el portal». No tiene firma. | curso |
| beast.slime | slime | slimes | m | Nace de los comandos mal escritos. | Git no adivina, pero sugiere: si escribís «git comit», pregunta si quisiste decir «commit». | curso |
| beast.goblin | goblin | goblins | m | Nace de apurarse: un commit sin mensaje, o con cosas que no iban. | Los goblins meten papeles de más en la mesa cuando nadie mira. | curso |
| beast.skeleton | esqueleto | esqueletos | m | Nace de lo que no existe: un archivo, una rama o un repositorio que no están donde creías. | «Did not match any files», murmuran. Casi siempre es la carpeta equivocada. | curso |
| beast.orc | orco | orcos | m | Nace de subir lo que no se sube: claves, contraseñas y carpetas gigantes. | El orco grita los secretos por la ventana. | curso |
| beast.ogre | ogro | ogros | m | Nace de los cambios a medio guardar: modificaste algo después de prepararlo. | El ogro no avisa: guarda la versión vieja y se queda mirándote. | curso |
| beast.troll | troll | trolls | m | Nace de dos manos en el mismo renglón: los conflictos. | El troll se para en el medio del puente y no deja pasar hasta que alguien decida. | curso |
| beast.dragon | dragón | dragones | m | Guardián de los jefes: varios problemas enredados a la vez. | Un dragón no se vence de un golpe: se mira, se separa y se resuelve de a uno. | curso |

## R00-N01 · Clase 0 · El taller de abajo

```meta
tipo: raiz
criatura: slime
temas: herr.git, herr.terminal
```

### Crónica

Bajás una escalera de caracol que no figura en ningún plano. Al fondo hay olor a cola, a cuero y a papel viejo, y un tejón con lentes que no levanta la vista.

—Llegás tarde —dice—. Anoche se comió tres capítulos.

—¿Quién?

—La **Polilla del Olvido**. —Se saca los lentes y los limpia con el delantal—. No come cualquier cosa. Come solo **lo que nadie cosió**. Yo soy {mentor}. Agarrá una aguja.

### Objetivos

Entender **para qué sirve Git**, instalarlo en tu compu, decirle quién sos y guardar tu primera versión: tu primer **commit**.

### Antes de empezar

- Nada. Si nunca usaste una terminal, acá se explica.

### Explicación

#### El problema: «final», «final2», «final_ahora_sí»
Cuando trabajás varios días en algo, pasan tres cosas:
1. Cambiás una parte, deja de andar y **no te acordás cómo estaba**.
2. Para no perder nada, copiás la carpeta entera y terminás con cinco copias sin saber cuál es la buena.
3. Trabajás con otra persona, y una le pisa los cambios a la otra.

**Git** es un programa que resuelve las tres. Es un **sistema de control de versiones**: guarda cada versión de una carpeta, con la fecha, quién la hizo y un mensaje que dice qué cambió. Se puede volver a cualquiera.

**GitHub** es otra cosa: un **sitio web** donde se guardan copias de carpetas cuidadas con Git, para compartirlas y trabajar entre varios. Git funciona sin GitHub, y sin internet. GitHub aparece en la segunda parte del curso.

#### Requisitos: instalar Git en tu compu
Para hacer el curso **no hace falta instalar nada**: la terminal de acá trae su propio Git. Esto es para usarlo con tus trabajos de verdad, que es la idea.

**En Windows:**
1. Entrá a <https://git-scm.com/downloads> y bajá **Git for Windows**.
2. Abrí el instalador y aceptá todo como viene. La única pantalla para cambiar es la del **editor** (*Choosing the default editor*): elegí **Visual Studio Code** si lo tenés; si no, **Nano**. (Vim, el que viene marcado, es difícil de cerrar la primera vez).
3. Al terminar tenés un programa nuevo, **Git Bash**: una terminal con los mismos comandos que vas a usar acá. También anda desde la consola de Windows y desde la terminal de VS Code.

**En Linux** (Ubuntu, Mint, Debian…):
```bash
sudo apt install git
```

**Para comprobar que quedó**, en los dos:
```bash
git --version
```
Tiene que contestar algo como `git version 2.43.0`.

**Presentarte, una sola vez por compu** (con tu nombre y tu correo de verdad):
```bash
git config --global user.name "Tu Nombre"
git config --global user.email "tucorreo@ejemplo.com"
```

**Tu primer proyecto:** creá una carpeta, entrá y decile a Git que la cuide:
```bash
mkdir mi-proyecto
cd mi-proyecto
git init
```
En Windows podés crear la carpeta con el Explorador, hacer clic derecho adentro y elegir *Open Git Bash here*.

**Una cuenta de GitHub** (<https://github.com/signup>): es gratis. No hace falta todavía; la vas a usar en la segunda parte.

#### La terminal, en cinco minutos
Una **terminal** es una ventana donde se le habla a la compu escribiendo. Escribís un **comando** (una orden), tocás **Enter** y te contesta. El signo `$` del principio solo dice «te escucho»: no se escribe.

| Comando | Qué hace |
|---|---|
| `pwd` | dice en qué carpeta estás |
| `ls` | muestra los archivos de la carpeta |
| `cd libro` | entra en la carpeta `libro` (`cd ..` sale) |
| `mkdir libro` | crea la carpeta `libro` |
| `cat cuento.txt` | muestra lo que dice un archivo |
| `nano cuento.txt` | abre el archivo para escribir (si no existe, lo crea) |

Con la flecha **↑** vuelve el comando anterior, y con **Tab** se completan los nombres.

#### Las tres palabras del día
- Un **repositorio** es una carpeta cuidada por Git. Se crea con `git init`, y todo lo que Git recuerda queda en una carpeta escondida, `.git`.
- Un **commit** es una versión guardada: una hoja cosida al libro. Tiene un mensaje, una fecha y una firma.
- La **mesa** (en inglés, *staging area*) es donde se apoya lo que va a entrar en el próximo commit.

Guardar lleva siempre **dos pasos**: primero se pone en la mesa con `git add` y después se cose con `git commit`.
```bash
git add cuento.txt
git commit -m "Empiezo el cuento"
```
La `-m` es de *message*: el mensaje va entre comillas.

Y cuando no sepas dónde estás parado, `git status` (*estado*) te lo dice siempre, y hasta sugiere el comando que sigue. Es el que más vas a usar.

### Código de ejemplo

```git
$ mkdir libro
$ cd libro
$ git init
$ echo "Había una vez un tejón." > cuento.txt
$ git status
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git log
```

### ¿Para qué sirve?

Para todo lo que se escribe y cambia: los trabajos prácticos, una página web, un juego, la tesis. Es de las primeras cosas que te van a pedir en un trabajo de programación, y en la facultad cada vez más materias piden **entregar por GitHub**.

También es una red de seguridad. Con todo guardado en commits podés probar una idea loca: si sale mal, volvés.

### Errores habituales

**Slime: el comando mal escrito.** Git sugiere el parecido:
```
git: 'comit' is not a git command. See 'git --help'.

The most similar command is
	commit
```

**Esqueleto: no estás en un repositorio.** Te olvidaste de `git init`, o estás en otra carpeta (fijate con `pwd`):
```
fatal: not a git repository (or any of the parent directories): .git
```

**Goblin: la mesa está vacía.** Hiciste `git commit` sin `git add`:
```
nothing added to commit but untracked files present (use "git add" to track)
```

**Git no sabe quién sos.** Falta el `git config` de los Requisitos:
```
Author identity unknown

*** Please tell me who you are.
```

### Prueba del sello

- ¿Qué diferencia hay entre Git y GitHub?
- ¿Qué es un repositorio? ¿Y un commit?
- ¿Cuáles son los dos pasos para guardar?
- ¿Qué comando te dice siempre cómo está todo?

### Referencias

- [Descargar Git](https://git-scm.com/downloads): la página oficial, para Windows, Linux y Mac.
- [Pro Git, en español](https://git-scm.com/book/es/v2): el libro oficial, completo y gratis. El capítulo 1 acompaña esta clase.

### Micro-misión R00-N01-P1 · La aguja y el hilo

```meta
lugar: La Encuadernadora, en los sótanos
personajes: Colofón, Gheco
carta: git init | git init · Git empieza a cuidar la carpeta donde estás
recompensa: xp 10, oro 10
item: Aguja de plata
```

#### Escena
{mentor} apoya sobre la mesa una carpeta de cartón. Se llama **libro** y está vacía.

—Esto es una carpeta cualquiera —dice—. Si la Polilla entra ahora, acá no hay nadie mirando.

#### Gheco sugiere
Para que Git empiece a cuidar una carpeta, parate adentro y escribí:

```bash
git init
```

*Init* viene de *initialize*: empezar. Se hace **una sola vez** por carpeta. Desde ese momento la carpeta es un **repositorio**: Git recuerda lo que le pidas guardar.

Escribí el comando abajo, donde está el signo `$`, y tocá **Enter**.

#### Desafío
Ya estás adentro de la carpeta `libro`. Hacé que Git la cuide.

#### Pasos
1. Tocá el renglón de abajo de la terminal, al lado del `$`.
2. Escribí `git init` y tocá **Enter**.
3. Git contesta `Initialized empty Git repository`: creó un repositorio vacío.
4. Mirá el lugar **3 · La historia**: ahora dice en qué rama estás.

#### Código inicial
```git
$ mkdir libro
$ cd libro
```

#### Estado esperado
```
repositorio = sí
```

#### Solución
```git
git init
```

#### Al superarla
Un hilo plateado recorre el borde de la carpeta y se queda brillando. —Ahora sí —dice {mentor}—. Ahora hay alguien mirando.

#### Imagen
- El taller: un sótano de piedra con estantes hasta el techo, velas y prensas de madera. Colofón (un tejón de lentes redondos y delantal de cuero) pasa un hilo plateado que brilla por el borde de una carpeta abierta sobre la mesa.
- Gheco, sentado sobre una pila de libros, mira el hilo.

### Micro-misión R00-N01-P2 · ¿Quién firma?

```meta
lugar: La Encuadernadora
personajes: Colofón, Gheco
carta: git config | git config --global user.name "Nombre" · cada commit lleva tu firma · se hace una vez por compu
recompensa: xp 10, oro 10
```

#### Escena
—Cada hoja lleva una firma —dice {mentor}—. Si dentro de diez años alguien pregunta quién escribió esto, el libro tiene que poder contestar.

#### Gheco sugiere
Git firma cada commit con un **nombre** y un **correo**. Se los decís con `git config` (*configurar*):

```bash
git config --global user.name "Mia"
git config --global user.email "mia@biblioteca.test"
```

`--global` quiere decir «para todas mis carpetas», así no lo repetís. Las comillas hacen falta si el nombre tiene espacios.

Acá podés inventar el correo. En tu compu, poné el de verdad.

#### Desafío
Esta compu está recién instalada y Git no sabe quién sos. Decile tu **nombre** y tu **correo**.

#### Pasos
1. Escribí `git config --global user.name "Tu Nombre"` con tu nombre entre las comillas, y Enter.
2. No contesta nada: en la terminal, el silencio quiere decir que salió bien.
3. Escribí `git config --global user.email "tu@correo.test"` y Enter.
4. Si querés ver cómo quedó: `git config user.name`.

#### Código inicial
```git
sin identidad
$ mkdir libro
$ cd libro
$ git init
```

#### Estado esperado
```
identidad = sí
```

#### Solución
```git
git config --global user.name "Alfa"
git config --global user.email "alfa@codigo.test"
```

#### Al superarla
{mentor} moja una pluma y anota tu nombre en la primera hoja del registro. Es la primera letra nueva en muchos años.

#### Imagen
- Colofón escribe con una pluma en un registro enorme, abierto, iluminado por una vela. Gheco sostiene el tintero.

### Micro-misión R00-N01-P3 · La primera hoja

```meta
lugar: La Encuadernadora
personajes: Colofón, Gheco
carta: git status | git status · qué cambió, qué está en la mesa y qué falta
recompensa: xp 10, oro 10
```

#### Escena
—¿Y la historia? —preguntás.

—Todavía no hay. Escribí algo. Lo que quieras: un cuento, una receta, tu nombre. —{mentor} empuja una hoja en blanco—. Después preguntale a Git qué ve.

#### Gheco sugiere
Para crear un archivo y escribir adentro: `nano cuento.txt`. Se abre una ventana, escribís y tocás **Guardar**. (En tu compu podés usar el editor que quieras: a Git le da igual).

También hay un atajo de la terminal: `echo` muestra un texto, y el `>` lo manda a un archivo en vez de a la pantalla:

```bash
echo "Había una vez un tejón." > cuento.txt
```

Después, `git status` te cuenta cómo está todo. Va a decir **Untracked files**: «archivos que no sigo». Git ve el archivo nuevo, pero todavía no lo guarda.

#### Desafío
Creá el archivo `cuento.txt` con lo que quieras adentro. Después preguntale a Git cómo está todo.

#### Pasos
1. Escribí `nano cuento.txt` y Enter.
2. En la ventana, escribí un renglón cualquiera y tocá **Guardar**.
3. Escribí `git status` y Enter.
4. Buscá `Untracked files` en la respuesta: ahí está tu archivo.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
```

#### Estado esperado
```
archivo cuento.txt = existe
usó git status = sí
```

#### Solución
```git
echo "Había una vez un tejón." > cuento.txt
git status
```

#### Al superarla
La hoja quedó escrita, pero suelta. En algún lugar del techo se oye un aleteo muy suave. —No mires para arriba —dice {mentor}—. Seguí trabajando.

#### Imagen
- Una hoja recién escrita, suelta sobre la mesa. Arriba, entre las vigas oscuras, la silueta apenas visible de una polilla grande y gris con ojos brillantes. Colofón se ajusta los lentes, serio.

### Micro-misión R00-N01-P4 · A la mesa

```meta
lugar: La Encuadernadora
personajes: Colofón, Gheco
carta: git add | git add archivo · lo pone en la mesa: va a entrar en el próximo commit
recompensa: xp 10, oro 10
```

#### Escena
—No se cose cualquier papel que ande dando vueltas —explica {mentor}—. Primero lo apoyás en la **mesa**. La mesa es lo que decidiste guardar.

#### Gheco sugiere
`git add` (*agregar*) pone un archivo en la **mesa**:

```bash
git add cuento.txt
```

Con `git add .` (el punto quiere decir «esta carpeta») van todos los que cambiaron. Es cómodo, pero mirá antes qué hay con `git status`.

#### Desafío
Poné `cuento.txt` en la mesa.

#### Pasos
1. Escribí `git add cuento.txt` y Enter. No contesta nada: salió bien.
2. Mirá el dibujo: el archivo bajó del lugar **1** al **2 · La mesa**.
3. Si querés, probá `git status`: ahora dice `Changes to be committed`, «cambios listos para guardar».

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ echo "Había una vez un tejón." > cuento.txt
```

#### Estado esperado
```
mesa = cuento.txt
```

#### Solución
```git
git add cuento.txt
```

#### Al superarla
{mentor} alinea la hoja con los dedos y le pone una regla encima. El aleteo se aleja un poco.

#### Imagen
- Colofón alinea una hoja sobre una mesa de encuadernar, con una regla de bronce encima. Al lado, el hilo plateado y la aguja, listos.

### Micro-misión R00-N01-P5 · La primera puntada

```meta
lugar: La Encuadernadora
personajes: Colofón, Gheco
carta: git commit | git commit -m "Mensaje" · guarda lo que está en la mesa, con fecha y firma
recompensa: xp 15, oro 15
```

#### Escena
—Ahora, la puntada. —{mentor} te da la aguja—. Y decí **qué** estás cosiendo. Una hoja sin título es una hoja que nadie va a encontrar.

#### Gheco sugiere
`git commit` guarda **lo que está en la mesa**. El mensaje va con `-m`, entre comillas:

```bash
git commit -m "Empiezo el cuento"
```

Un buen mensaje es corto y dice **qué hace** el cambio: «Agrego el segundo capítulo», y no «cambios» ni «asdf». Lo vas a leer vos, dentro de tres meses.

#### Desafío
Guardá lo que está en la mesa en tu primer commit, con un mensaje que diga qué es.

#### Pasos
1. Escribí `git commit -m "Empiezo el cuento"` (podés cambiar el texto entre las comillas) y Enter.
2. Git contesta con la rama, un código corto y tu mensaje.
3. Mirá **3 · La historia**: ahí está tu primer commit.
4. Probá `git status`: `nothing to commit, working tree clean`. No queda nada suelto.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ echo "Había una vez un tejón." > cuento.txt
$ git add cuento.txt
```

#### Estado esperado
```
commits = 1
mesa = vacía
carpeta = limpia
```

#### Solución
```git
git commit -m "Empiezo el cuento"
```

#### Al superarla
La aguja entra y sale sola. Cuando el hilo se cierra, la hoja deja de ser una hoja: es **la página 1**.

Arriba, algo choca contra un vidrio, se enoja y se va. —Esa ya no la puede comer —dice {mentor}.

#### Imagen
- Primer plano: la aguja de plata cose una hoja al lomo de un libro, y el hilo brilla con luz dorada. Detrás, la polilla gris se aleja de la ventana, frustrada.

### Micro-misión R00-N01-P6 · La segunda página, sin ayuda

```meta
lugar: La Encuadernadora
personajes: Colofón, Gheco
carta: El ritmo de Git | escribir → git add → git commit · git log muestra la historia
recompensa: xp 20, oro 20
```

#### Escena
{mentor} se sienta, cruza las patas y cierra los ojos. —La segunda la hacés sin mí. Escuchar una aguja que va bien me da sueño.

#### Gheco sugiere
Es el ritmo de siempre: **escribir → `git add` → `git commit`**.

Para agregar un renglón al final sin borrar lo que hay, `>>` (dos veces: con uno solo, **reemplaza** todo):

```bash
echo "Vivía entre libros." >> cuento.txt
```

Y para ver la historia entera, `git log` (*registro*): de la más nueva a la más vieja, con su código, su firma, su fecha y su mensaje.

#### Desafío
Agregale un renglón a `cuento.txt`, guardalo en un **segundo commit** y mirá la historia con `git log`.

#### Pasos
1. Agregá un renglón: con `nano cuento.txt`, o con `echo "Vivía entre libros." >> cuento.txt`.
2. Ponelo en la mesa: `git add cuento.txt`.
3. Cosélo: `git commit -m "Cuento dónde vivía"`.
4. Mirá la historia: `git log`.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ echo "Había una vez un tejón." > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
```

#### Estado esperado
```
commits = 2
carpeta = limpia
mesa = vacía
usó git log = sí
```

#### Solución
```git
echo "Vivía entre libros." >> cuento.txt
git add cuento.txt
git commit -m "Cuento dónde vivía"
git log
```

#### Al superarla
—Dos puntadas —dice {mentor} sin abrir los ojos—. Derechas. —Y en el estante, un libro que no estaba se acomoda solo entre los demás: en el lomo tiene tu nombre.

#### Imagen
- Colofón, sentado con las patas cruzadas y los ojos cerrados, sonríe. En el estante de atrás brilla un libro nuevo y fino entre tomos enormes. Gheco lo señala, contento.
