# RAMA R02 · Entre varios: el taller tiene puerto

```meta
tipo: tronco
posicion: 2
```

## R02-N01 · El taller tiene puerto

```meta
tipo: tema
criatura: skeleton
padre: R01-N05
precio: 0
temas: herr.git-remotos
usa: herr.git, herr.git-ramas
```

### Crónica

La voz venía de la ventana. Abajo, donde ayer había una calle, hay **agua**, y un bote cargado de libros golpea contra la pared.

Del bote baja una chica de pelo rojizo y muy enrulado, atado con un lápiz. Tiene una pluma de cristal en la mano y tinta hasta en las pecas.

—Soy **Ada** —dice—. Escribo las crónicas del otro lado del mar. Leí tu cuento del tejón. Bueno… la mitad: se lo llevó el viento antes de que lo terminara.

{mentor} se despierta con un libro marcado en la mejilla. —Para eso está el **puerto** —bosteza—. Ya es hora de que aprendas a mandar libros.

### Objetivos

Conectar tu repositorio con **GitHub**, subir tu trabajo (`push`), bajar el de otro (`clone`) y traer lo nuevo (`fetch` y `pull`).

### Antes de empezar

- Guardar commits y trabajar con ramas.
- `main` es la rama principal.

### Explicación

#### Git no es GitHub
**Git** es el programa que guarda tu historia, en tu compu y sin internet. **GitHub** es un **sitio web** que aloja copias de repositorios, para compartirlos. Hay otros (GitLab, Bitbucket), y los comandos son los mismos.

Git es **distribuido**: cada persona tiene el repositorio **entero**, con toda su historia. Si GitHub desapareciera mañana, no perderías nada.

#### Un remoto
Un **remoto** es la dirección de otra copia de tu repositorio, con un apodo corto. Por costumbre, el principal se llama **`origin`** (origen).
```bash
git remote add origin https://github.com/taller/libro.git
git remote -v
```
`-v` es de *verbose* (con detalle): muestra las direcciones.

#### Los cinco comandos

| Comando | Qué hace |
|---|---|
| `git clone dirección` | baja un repositorio entero, con su historia, en una carpeta nueva. Ya deja puesto `origin` |
| `git push` | **sube** tus commits |
| `git fetch` | **baja** los commits nuevos, pero **no toca tus archivos** |
| `git merge origin/main` | junta lo que bajaste con lo tuyo |
| `git pull` | las dos cosas de una vez: `fetch` + `merge` |

La primera vez que subís una rama, se usa `-u`:
```bash
git push -u origin main
```
`-u` es de *upstream* (río arriba): Git se acuerda de que tu `main` va con el `main` de `origin`. Desde ahí, alcanza con `git push` y `git pull`.

#### origin/main no es main
- **`main`** es tu rama.
- **`origin/main`** es **una foto** de cómo estaba `main` en GitHub la última vez que miraste. Se actualiza con `fetch`, `pull` o `push`.

Por eso `git status` puede decir *up to date* (al día) cuando hace una hora que otra persona subió algo: todavía no miraste. Primero, `git fetch`.

#### Requisitos: tu cuenta de GitHub
Acá GitHub es de mentira y no hace falta cuenta. Para tus trabajos de verdad, en Windows y en Linux:

1. Entrá a <https://github.com/signup> y creá la cuenta (es gratis). Elegí bien el nombre de usuario: es público y te va a acompañar.
2. En GitHub, tocá **+ → New repository**, ponele nombre y **no** marques *Add a README*: así queda vacío, listo para tu primer `push`.
3. La primera vez que hagas `git push`, GitHub te pide que demuestres que sos vos. **Con la contraseña de la cuenta no funciona**:
   - **En Windows**, Git for Windows abre el navegador: iniciás sesión y listo.
   - **En Linux**, instalá el programa de GitHub e iniciá sesión una vez:
     ```bash
     sudo apt install gh
     gh auth login
     ```
     Contestá *GitHub.com*, *HTTPS*, *Yes* y *Login with a web browser*.
4. Para comprobarlo: hacé un `git push` y mirá tu repositorio en la página.

### Código de ejemplo

```git
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ echo "Vivía entre libros." >> cuento.txt
$ git diff
$ git commit -am "Cuento dónde vivía"
$ git remote add origin https://github.com/alfa/libro.git
$ git remote -v
$ git branch -a
```

### ¿Para qué sirve?

Para tener una copia a salvo fuera de tu compu, para pasar tu trabajo de la compu de la escuela a la de tu casa y para trabajar con otros.

Además, tu perfil de GitHub es tu carpeta de trabajos: mucha gente lo mira antes de contratarte.

### Errores habituales

**Esqueleto: todavía no hay a dónde subir.** Falta el `git remote add`:
```
fatal: No configured push destination.
```

**Esqueleto: la dirección está mal escrita**, o el repositorio no existe:
```
remote: Repository not found.
```

**Goblin: la rama nueva no tiene pareja en GitHub.** Git te da el comando hecho (`git push --set-upstream` es lo mismo que `-u`):
```
fatal: The current branch idea has no upstream branch.
```

**Orco: subir sin mirar.** Lo que subís lo puede ver cualquiera, si el repositorio es público. Antes, `git status`, y el `.env` en el `.gitignore`.

### Prueba del sello

- ¿Qué diferencia hay entre Git y GitHub?
- ¿Qué quiere decir que Git es *distribuido*?
- ¿Qué diferencia hay entre `git fetch` y `git pull`?
- ¿Qué es `origin`? ¿Y `origin/main`?
- ¿Para qué sirve `-u` la primera vez?

### Referencias

- [Trabajar con remotos](https://git-scm.com/book/es/v2/Fundamentos-de-Git-Trabajar-con-Remotos) (Pro Git, en español).
- [Hello World](https://docs.github.com/es/get-started/start-your-journey/hello-world) (GitHub, en español): tu primer repositorio en la página.

### Micro-misión R02-N01-P1 · La dirección del otro puerto

```meta
lugar: El muelle de la Encuadernadora
personajes: Ada, Colofón, Gheco
carta: git remote add | le pone un apodo a una dirección · origin · el apodo de siempre
recompensa: xp 15, oro 10
item: Papelito del puerto
```

#### Escena
Ada dibuja una dirección en un papelito. —Es larguísima —dice—. Nadie la escribe entera cada vez. Ponele un **apodo**.

#### Gheco sugiere
**GitHub** es un sitio web donde se guardan copias de repositorios, para compartirlas. Ya hay uno vacío esperándote.

Un **remoto** es la dirección de esa copia, con un apodo. El de siempre es `origin` (origen):

```bash
git remote add origin https://github.com/taller/libro.git
```

Con `git remote -v` ves los que hay.

#### Desafío
Conectá tu repositorio con `https://github.com/taller/libro.git`, con el apodo `origin`.

#### Pasos
1. Escribí `git remote add origin https://github.com/taller/libro.git`.
2. Comprobalo: `git remote -v`. Sale dos veces: una para traer (*fetch*) y otra para subir (*push*).
3. Mirá la pestaña **GitHub**: todavía está vacío. Conectar no sube nada.

#### Código inicial
```git
github: nuevo taller/libro
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
```

#### Estado esperado
```
remoto origin = https://github.com/taller/libro.git
```

#### Solución
```git
git remote add origin https://github.com/taller/libro.git
```

#### Al superarla
Ada sopla la tinta del papelito y lo clava en el marco de la ventana: **origin**. —Ahora tu taller sabe dónde queda el mío.

#### Imagen
- Una ventana de taller que da a un muelle con agua: Ada (pelo rojizo enrulado atado con un lápiz, capa azul petróleo) clava un papelito con una dirección en el marco. Un bote cargado de libros espera abajo. Colofón bosteza.

### Micro-misión R02-N01-P2 · El primer bote

```meta
lugar: El muelle de la Encuadernadora
personajes: Ada, Colofón, Gheco
carta: git push | sube tus commits · -u · la primera vez, une tu rama con la de GitHub
recompensa: xp 20, oro 15
```

#### Escena
El cuento entra en el bote con todas sus puntadas. No viaja solo la última hoja: viaja **la historia entera**.

—¿Y si se hunde? —preguntás.

—Vos te quedás con la tuya —dice Ada—. Esa es la gracia.

#### Gheco sugiere
`git push` (*empujar*) sube tus commits. La primera vez hay que decirle adónde y qué rama:

```bash
git push -u origin main
```

`-u` une tu `main` con el de `origin`, y Git se lo acuerda. Las próximas veces alcanza con `git push`.

#### Desafío
Subí tu rama `main` a GitHub, y dejala unida con `-u`.

#### Pasos
1. Escribí `git push -u origin main`.
2. Mirá la pestaña **GitHub**: ahí está tu commit, con el mismo código.
3. En **Los commits** apareció un cartel nuevo, `origin/main`: es la foto de lo que hay en GitHub.

#### Código inicial
```git
github: nuevo taller/libro
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git remote add origin https://github.com/taller/libro.git
```

#### Estado esperado
```
en taller/libro, commits de main = 1
al día = sí
```

#### Solución
```git
git push -u origin main
```

#### Al superarla
El bote se pierde en la niebla. Un rato después, del otro lado del mar, se prende una lucecita. —Llegó —dice Ada, y se nota que nunca se cansa de ver eso.

#### Imagen
- Un bote de madera cargado con un libro que brilla se aleja del muelle entre la niebla; a lo lejos se prende la luz de un faro. Ada y Gheco miran desde el borde.

### Micro-misión R02-N01-P3 · Una puntada más, otro viaje

```meta
lugar: El muelle de la Encuadernadora
personajes: Ada, Colofón, Gheco
carta: ahead | tenés commits que GitHub no tiene · git push · los sube
recompensa: xp 15, oro 10
```

#### Escena
Cosiste una página nueva. Del otro lado siguen leyendo la versión vieja.

—Coser no es mandar —te recuerda {mentor}.

#### Gheco sugiere
Cada commit queda **solo en tu compu** hasta que hacés `push`. `git status` te lo dice:

```
Your branch is ahead of 'origin/main' by 1 commit.
```

*Ahead* es «adelante»: tenés un commit que GitHub no tiene.

#### Desafío
Agregale al cuento el renglón **Vivía entre libros.**, guardalo en un commit y subilo.

#### Pasos
1. Agregá el renglón: `echo "Vivía entre libros." >> cuento.txt`.
2. Guardá: `git commit -am "Cuento dónde vivía"`.
3. Mirá `git status`: dice *ahead*.
4. Subilo: `git push`, sin nada más.

#### Código inicial
```git
github: nuevo taller/libro
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git remote add origin https://github.com/taller/libro.git
$ git push -u origin main
```

#### Estado esperado
```
en taller/libro, guardado cuento.txt de main contiene «Vivía entre libros» = sí
al día = sí
```

#### Solución
```git
echo "Vivía entre libros." >> cuento.txt
git commit -am "Cuento dónde vivía"
git push
```

#### Al superarla
—¡«Vivía entre libros»! —grita Ada desde el muelle, leyendo lo que acaba de llegarle a su copia—. ¿Y no se le caían encima?

#### Imagen
- Ada lee un libro sentada sobre unos cajones en el muelle, riéndose; una página nueva aparece brillando. Colofón la mira desde la ventana, orgulloso y serio.

### Micro-misión R02-N01-P4 · El libro de Ada

```meta
lugar: El muelle de la Encuadernadora
personajes: Ada, Colofón, Gheco
carta: git clone | baja un repositorio entero, con su historia · crea la carpeta
recompensa: xp 15, oro 10
```

#### Escena
—Ahora te toca —dice Ada—. Llevate **el mío**. Entero.

—¿Solo la última versión?

—¿Para qué querrías solo la última?

#### Gheco sugiere
`git clone` (*clonar*) baja un repositorio con **toda** su historia, en una carpeta nueva que se llama como él. El remoto `origin` ya queda puesto:

```bash
git clone https://github.com/ada/cronicas.git
```

Después hay que entrar a la carpeta con `cd` (*change directory*, cambiar de carpeta).

#### Desafío
Cloná `https://github.com/ada/cronicas.git` y entrá a la carpeta.

#### Pasos
1. Escribí `git clone https://github.com/ada/cronicas.git`.
2. Entrá: `cd cronicas`.
3. Mirá lo que bajaste: `git log --oneline`. No es un archivo: es la historia.

#### Código inicial
```git
github: nuevo ada/cronicas
ada$ git clone https://github.com/ada/cronicas.git
ada$ cd cronicas
ada$ echo "Cada palabra es un puente." > faro.txt
ada$ git add faro.txt
ada$ git commit -m "Abro las crónicas"
ada$ echo "Hoy llovió tinta." >> faro.txt
ada$ git commit -am "Cuento la tormenta"
ada$ git push
```

#### Estado esperado
```
remoto origin = https://github.com/ada/cronicas.git
commits = 2
usó cd cronicas = sí
```

#### Solución
```git
git clone https://github.com/ada/cronicas.git
cd cronicas
git log --oneline
```

#### Al superarla
«Cada palabra es un puente», dice la primera página. La segunda está arrugada: la escribió bajo la lluvia. Las dos son tuyas también, ahora.

#### Imagen
- Un libro de tapas azul petróleo se abre en dos libros iguales, unidos por un hilo de luz cian; Ada le entrega uno a Gheco. Entre las páginas se ve un faro bajo la lluvia.

### Micro-misión R02-N01-P5 · Mirar antes de mezclar

```meta
lugar: El muelle de la Encuadernadora
personajes: Ada, Colofón, Gheco
carta: git fetch | baja lo nuevo sin tocar tus archivos · git merge origin/main · lo junta
recompensa: xp 20, oro 15
```

#### Escena
Llegó un bote mientras dormías. Está atado al muelle, cargado, y nadie lo descargó.

—Primero **se mira** qué trae —dice {mentor}—. Después, si conviene, se mezcla.

#### Gheco sugiere
`git fetch` (*ir a buscar*) baja los commits nuevos y los deja en `origin/main`. **Tus archivos no cambian.**

Después `git status` dice *behind* (atrás): GitHub tiene algo que vos no. Para ver qué es:

```bash
git log origin/main --oneline
```

Y para juntarlo con lo tuyo: `git merge origin/main`.

#### Desafío
Ada subió una página. Traela con `fetch`, mirá qué es y después juntala con tu `main`.

#### Pasos
1. Traé lo nuevo: `git fetch`.
2. Mirá cómo quedaste: `git status` dice *behind*. Con `cat cuento.txt` ves que tu archivo no cambió.
3. Mirá qué hay: `git log origin/main --oneline`.
4. Juntalo: `git merge origin/main`.

#### Código inicial
```git
github: nuevo taller/libro
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git remote add origin https://github.com/taller/libro.git
$ git push -u origin main
ada$ git clone https://github.com/taller/libro.git
ada$ cd libro
ada$ echo "Le gustaba el olor a tinta." >> cuento.txt
ada$ git commit -am "Cuento qué le gustaba"
ada$ git push
```

#### Estado esperado
```
usó git fetch = sí
archivo cuento.txt contiene «olor a tinta» = sí
al día = sí
```

#### Solución
```git
git fetch
git log origin/main --oneline
git merge origin/main
```

#### Al superarla
La hoja de Ada se acomoda después de la tuya. La letra es distinta; el cuento, el mismo. {mentor} la huele. —Tinta de faro —aprueba.

#### Imagen
- Un bote cargado de hojas atado al muelle al amanecer; Colofón las revisa con una lupa antes de dejarlas entrar al taller. Gheco sostiene el libro abierto.

### Micro-misión R02-N01-P6 · Todo junto: pull

```meta
lugar: El muelle de la Encuadernadora
personajes: Ada, Colofón, Gheco
carta: git pull | fetch + merge en uno · behind · GitHub tiene algo que vos no
recompensa: xp 15, oro 10
```

#### Escena
—¿Siempre hay que hacer las dos cosas? —preguntás, con el tercer bote en la puerta.

—Cuando confiás en quien manda —dice {mentor}—, hay un atajo.

#### Gheco sugiere
`git pull` (*tirar*) hace las dos cosas: `fetch` y `merge`.

Costumbre sana: un `git pull` **antes de empezar a trabajar**, cada vez.

#### Desafío
Ada subió otra página. Traela de una vez.

#### Pasos
1. Escribí `git pull`.
2. Mirá qué llegó: `git log --oneline`.

#### Código inicial
```git
github: nuevo taller/libro
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git remote add origin https://github.com/taller/libro.git
$ git push -u origin main
ada$ git clone https://github.com/taller/libro.git
ada$ cd libro
ada$ echo "Y los días de lluvia." >> cuento.txt
ada$ git commit -am "Sumo la lluvia"
ada$ git push
```

#### Estado esperado
```
archivo cuento.txt contiene «días de lluvia» = sí
al día = sí
```

#### Solución
```git
git pull
```

#### Al superarla
El tercer bote se descarga solo. —Mañana —dice Ada, ya con un pie en el agua—, los dos a la vez. A ver qué pasa.

A {mentor} no le gusta nada cómo lo dijo.

#### Imagen
- Ada, con un pie en el bote y sonrisa traviesa, saluda; las hojas vuelan solas del bote al libro. Colofón frunce el ceño desde la ventana.

## R02-N02 · El push rechazado

```meta
tipo: tema
criatura: troll
padre: R02-N01
precio: 0
temas: herr.git-remotos
usa: herr.git-ramas
```

### Crónica

Empujás el bote. **No se mueve.** Empujás más fuerte. El agua le pone un sello rojo a tu libro: *rejected*.

—Ya entró otro antes —dice {mentor}—. El de Ada.

—¿Y qué hago? ¿Empujo más?

Se pone pálido. Todo lo pálido que puede ponerse un tejón. —**Nunca** empujes más.

### Objetivos

Entender por qué GitHub a veces **rechaza** tu `push` y resolverlo sin pisar el trabajo de nadie, con y sin conflicto.

### Antes de empezar

- `push`, `fetch`, `merge` y `pull`.
- Resolver un conflicto (R01-N04).

### Explicación

#### Qué pasó
Los dos partieron del mismo commit. Ada subió primero. Cuando subís vos, en GitHub hay un commit que tu compu **no conoce**, y GitHub no acepta:
```
 ! [rejected]        main -> main (fetch first)
error: failed to push some refs to 'https://github.com/taller/libro.git'
hint: Updates were rejected because the remote contains work that you do not
hint: have locally.
```
*Rejected* es «rechazado», y *fetch first*, «primero traé». Tu trabajo está bien: sigue en tu compu. GitHub **te está cuidando**, porque aceptarlo borraría lo de Ada.

A veces dice *non-fast-forward* en lugar de *fetch first*: es el mismo problema, pero ya habías traído lo nuevo y todavía no lo juntaste.

#### La solución, siempre la misma
```bash
git fetch origin            # 1. traé lo que falta
git merge origin/main       # 2. juntalo con lo tuyo (si hay conflicto, resolvelo)
git push                    # 3. ahora sí
```
O, en dos: `git pull --no-rebase` y `git push`.

#### ¿Por qué --no-rebase?
Cuando los dos avanzaron, Git no sabe cómo querés juntarlos, y `git pull` a secas frena:
```
fatal: Need to specify how to reconcile divergent branches.
```
Hay dos maneras:

| | Qué hace | Cómo queda la historia |
|---|---|---|
| `git pull --no-rebase` | un **merge**, con su commit de dos padres | se ve que hubo dos trabajos a la vez |
| `git pull --rebase` | saca tus commits, pone los de Ada y **vuelve a escribir los tuyos arriba** | una sola línea, derecha |

Para no escribirlo cada vez, se elige una vez por compu: `git config --global pull.rebase false` (siempre merge). Si recién empezás, merge.

**La regla del rebase:** reescribe commits. Solo con los tuyos que **todavía no subiste**.

#### Lo que no se hace: --force
`git push --force` (*a la fuerza*) hace que GitHub quede **igual a tu compu**, y borra lo que Ada subió. En una rama compartida, nunca.

### Código de ejemplo

```git
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git switch -c ada
$ echo "Le gustaba la tinta." >> cuento.txt
$ git commit -am "Lo que subió Ada"
$ git switch main
$ echo "Receta de cola" > cola.txt
$ git add cola.txt
$ git commit -m "Lo que hice yo, a la vez"
$ git merge ada --no-edit
$ git log --oneline --graph
```

### ¿Para qué sirve?

Es lo que más pasa al trabajar en equipo, y lo que más asusta. Quien lo entiende es a quien los demás llaman cuando «no me deja subir».

Cuanto más seguido subas y traigas, más chicos son los choques.

### Errores habituales

**Dragón: `git push --force` para que «me deje».** Te deja, y el trabajo de la otra persona desaparece de GitHub. (Está en su compu, si todavía no hizo `pull`).

**Troll: un conflicto al traer.** No es un error. Se resuelve igual que siempre: editar, `git add`, `git commit`, y después `git push`.

**Ogro: volver a clonar y copiar los archivos a mano.** Anda, pero perdés tus commits. Con tres comandos se arregla bien.

**Esqueleto: cambios sin guardar.** Antes de traer, hacé el commit:
```
error: Your local changes to the following files would be overwritten by merge
```

### Prueba del sello

- GitHub rechazó tu `push`. ¿Perdiste algo?
- ¿Cuáles son los tres comandos para resolverlo?
- ¿Qué diferencia hay entre *fetch first* y *non-fast-forward*?
- ¿Qué hace `git pull --rebase` distinto de `--no-rebase`?
- ¿Por qué no se usa `--force` en una rama compartida?

### Referencias

- [Contribuir a un proyecto: un pequeño equipo privado](https://git-scm.com/book/es/v2/Git-en-entornos-distribuidos-Contribuyendo-a-un-Proyecto) (Pro Git, en español): este mismo caso, con dibujos.
- [Reorganizar el trabajo realizado](https://git-scm.com/book/es/v2/Ramificaciones-en-Git-Reorganizar-el-Trabajo-Realizado) (Pro Git): el *rebase*, en detalle.

### Micro-misión R02-N02-P1 · El sello rojo

```meta
lugar: El muelle de la Encuadernadora
personajes: Ada, Colofón, Gheco
carta: rejected | otro subió antes · fetch first · primero traé lo suyo
recompensa: xp 15, oro 10
```

#### Escena
Empujá el bote. Dale, sin miedo. Alguna vez tiene que pasar.

#### Gheco sugiere
Si otra persona subió algo que tu compu no conoce, GitHub **rechaza** tu `push`:

```
! [rejected]        main -> main (fetch first)
```

*Fetch first*: «primero traé». No perdiste nada. Con `git fetch` bajás lo suyo, y en el dibujo **Los commits** vas a ver cómo se abrieron los dos caminos.

#### Desafío
Tenés un commit listo, y Ada subió otro antes. Intentá subir el tuyo, leé el rechazo y traé lo de ella con `fetch`. No lo juntes todavía.

#### Pasos
1. Probá: `git push`. Lo rechaza, y está bien.
2. Leé el renglón con `!` y los que empiezan con `hint` (*pista*).
3. Traé lo de Ada: `git fetch`.
4. Mirá la pestaña **Los commits**: salen dos caminos del mismo lugar.

#### Código inicial
```git
github: nuevo taller/libro
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git remote add origin https://github.com/taller/libro.git
$ git push -u origin main
ada$ git clone https://github.com/taller/libro.git
ada$ cd libro
ada$ echo "Mapa del puerto" > mapa.txt
ada$ git add mapa.txt
ada$ git commit -m "Dibujo el mapa"
ada$ git push
$ echo "Vivía entre libros." >> cuento.txt
$ git commit -am "Cuento dónde vivía"
```

#### Estado esperado
```
probó git push = sí
usó git fetch = sí
junta origin/main = no
```

#### Solución
```git
git push
git fetch
```

#### Al superarla
—Rejected —leés—. Suena a que no me quieren.

—Suena a que **alguien más está trabajando** —dice {mentor}—. Es una buena noticia, si lo pensás.

#### Imagen
- Un bote con un sello rojo estampado en la proa, trabado en el muelle contra otro bote que entró antes. Gheco lo empuja con las dos manos; Colofón lo frena con un gesto.

### Micro-misión R02-N02-P2 · Primero lo suyo, después lo nuestro

```meta
lugar: El muelle de la Encuadernadora
personajes: Ada, Colofón, Gheco
carta: fetch, merge, push | los tres pasos de siempre cuando rechaza
recompensa: xp 25, oro 20
```

#### Escena
Ada llega remando, con cara de «yo no fui». —Es mi mapa —explica—. Tu cuento, mi mapa. No se pelean.

#### Gheco sugiere
Los tres pasos, siempre los mismos:

```bash
git fetch origin
git merge origin/main
git push
```

Como tocaron archivos distintos, el merge sale solo. Queda un commit con dos padres: el tuyo y el de Ada.

#### Desafío
Traé lo de Ada, juntalo con lo tuyo y subí todo. En GitHub tienen que quedar **los dos trabajos**.

#### Pasos
1. Traé: `git fetch origin`.
2. Juntá: `git merge origin/main`.
3. Subí: `git push`. Ahora sí.
4. En la pestaña **GitHub** están los dos.

#### Código inicial
```git
github: nuevo taller/libro
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git remote add origin https://github.com/taller/libro.git
$ git push -u origin main
ada$ git clone https://github.com/taller/libro.git
ada$ cd libro
ada$ echo "Mapa del puerto" > mapa.txt
ada$ git add mapa.txt
ada$ git commit -m "Dibujo el mapa"
ada$ git push
$ echo "Vivía entre libros." >> cuento.txt
$ git commit -am "Cuento dónde vivía"
```

#### Estado esperado
```
al día = sí
en taller/libro, historia de main contiene «Dibujo el mapa» = sí
en taller/libro, historia de main contiene «Cuento dónde vivía» = sí
```

#### Solución
```git
git fetch origin
git merge origin/main --no-edit
git push
```

#### Al superarla
Los dos botes salen juntos, atados. Ada te choca los cinco y te deja la palma manchada de azul.

#### Imagen
- Dos botes atados uno al otro salen del muelle; en uno va un cuento, en el otro un mapa enrollado. Ada y Gheco chocan los cinco con las manos manchadas de tinta azul.

### Micro-misión R02-N02-P3 · El atajo, cuando los dos avanzaron

```meta
lugar: El muelle de la Encuadernadora
personajes: Ada, Colofón, Gheco
carta: git pull --no-rebase | trae y junta con un merge · después, push
recompensa: xp 20, oro 15
```

#### Escena
Otro sello rojo. Esta vez ni te inmutás.

—Lo mismo de antes, en un solo paso —pide {mentor}—. Tengo sueño atrasado.

#### Gheco sugiere
`git pull` hace el `fetch` y el `merge`. Si los dos avanzaron, hay que decirle **cómo** juntar, o frena con *Need to specify how to reconcile divergent branches* (hay que elegir cómo unir ramas que se separaron).

```bash
git pull --no-rebase
```

`--no-rebase` es «con un merge, como siempre».

#### Desafío
Ada subió antes otra vez. Traé y juntá con un solo comando, y subí lo tuyo.

#### Pasos
1. Si querés, probá `git pull` a secas y leé lo que pide.
2. Traé y juntá: `git pull --no-rebase`.
3. Subí: `git push`.

#### Código inicial
```git
github: nuevo taller/libro
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git remote add origin https://github.com/taller/libro.git
$ git push -u origin main
ada$ git clone https://github.com/taller/libro.git
ada$ cd libro
ada$ echo "La luz gira cada diez segundos" > faro.txt
ada$ git add faro.txt
ada$ git commit -m "Describo el faro"
ada$ git push
$ echo "Vivía entre libros." >> cuento.txt
$ git commit -am "Cuento dónde vivía"
```

#### Estado esperado
```
al día = sí
en taller/libro, historia de main contiene «Describo el faro» = sí
en taller/libro, historia de main contiene «Cuento dónde vivía» = sí
```

#### Solución
```git
git pull --no-rebase
git push
```

#### Al superarla
—«La luz gira cada diez segundos» —lee {mentor}. Se queda mirando por la ventana. Diez segundos después, ahí está.

#### Imagen
- De noche, desde la ventana del taller, Colofón y Gheco ven girar la luz de un faro lejano que ilumina el agua y los botes.

### Micro-misión R02-N02-P4 · El mismo renglón, con el mar en el medio

```meta
lugar: El muelle de la Encuadernadora
personajes: Ada, Colofón, Gheco
carta: Conflicto al traer | editar · git add · git commit · git push
recompensa: xp 30, oro 25
```

#### Escena
—¡Le gustaba **el té**! —escribió Ada.

—¡Le gustaba **la sopa**! —escribiste vos.

Esta vez no están en la misma mesa para discutirlo. Pero el nudo es el mismo.

#### Gheco sugiere
Es el conflicto que ya conocés. Cambia solo el principio (lo trae el `pull`) y el final (hay que subirlo):

1. `git pull --no-rebase` avisa `CONFLICT`.
2. Editás el archivo y borrás las marcas. Abajo, al lado de `>>>>>>>`, está lo que vino de GitHub.
3. `git add`, `git commit --no-edit`.
4. `git push`.

#### Desafío
Traé lo de Ada y resolvé el conflicto: el cuento tiene que decir **Le gustaban el té y la sopa.**, sin marcas. Después subilo.

#### Pasos
1. Traé: `git pull --no-rebase`. Avisa el conflicto.
2. Abrilo: `nano cuento.txt`. Dejá el primer renglón y, abajo, solo `Le gustaban el té y la sopa.`. Guardá.
3. Avisale a Git: `git add cuento.txt`.
4. Terminá: `git commit --no-edit`.
5. Subí: `git push`.

#### Código inicial
```git
github: nuevo taller/libro
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git remote add origin https://github.com/taller/libro.git
$ git push -u origin main
ada$ git clone https://github.com/taller/libro.git
ada$ cd libro
ada$ echo "Le gustaba el té." >> cuento.txt
ada$ git commit -am "Le gusta el té"
ada$ git push
$ echo "Le gustaba la sopa." >> cuento.txt
$ git commit -am "Le gusta la sopa"
```

#### Estado esperado
```
conflicto = no
al día = sí
en taller/libro, guardado cuento.txt de main contiene «Le gustaban el té y la sopa.» = sí
en taller/libro, guardado cuento.txt de main contiene «<<<<<<<» = no
en taller/libro, guardado cuento.txt de main contiene «=======» = no
en taller/libro, guardado cuento.txt de main contiene «>>>>>>>» = no
```

#### Solución
```git
git pull --no-rebase
printf "Había una vez un tejón.\nLe gustaban el té y la sopa.\n" > cuento.txt
git add cuento.txt
git commit --no-edit
git push
```

#### Al superarla
Del otro lado del mar, Ada lee la página nueva y contesta con una sola palabra, en un papelito: «**Deal**». Trato hecho.

{mentor} pone a calentar agua. Y la sopa.

#### Imagen
- Pantalla partida por el mar: de un lado Ada con una taza de té, del otro Gheco con un plato de sopa; entre los dos, un hilo tensado con un nudo que brilla.

### Micro-misión R02-N02-P5 · Una sola línea

```meta
lugar: El muelle de la Encuadernadora
personajes: Ada, Colofón, Gheco
carta: git pull --rebase | pone tus commits arriba de los de GitHub · historia derecha
recompensa: xp 25, oro 20
item: Brújula del muelle
```

#### Escena
—A mí me gusta **derecho** —dice Ada, mirando el dibujo lleno de nudos—. En mi faro, cada hoja va detrás de la otra.

—Se puede —admite {mentor}, como si le doliera—. Con cuidado.

#### Gheco sugiere
*Rebase* es «cambiar la base». Con `--rebase`, Git saca tus commits, pone los de GitHub y **vuelve a escribir los tuyos arriba**. No hay commit de merge: queda una sola línea.

```bash
git pull --rebase
```

Tus commits cambian de código: son otros. Por eso se hace solo con los que **todavía no subiste**.

#### Desafío
Traé lo de Ada con `--rebase` y subí lo tuyo. La historia tiene que quedar en **una sola línea** de tres commits.

#### Pasos
1. Traé: `git pull --rebase`.
2. Mirá el dibujo: no hay ningún nudo, y tu commit quedó arriba del de Ada.
3. Subí: `git push`.

#### Código inicial
```git
github: nuevo taller/libro
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git remote add origin https://github.com/taller/libro.git
$ git push -u origin main
ada$ git clone https://github.com/taller/libro.git
ada$ cd libro
ada$ echo "Mapa del puerto" > mapa.txt
ada$ git add mapa.txt
ada$ git commit -m "Dibujo el mapa"
ada$ git push
$ echo "Vivía entre libros." >> cuento.txt
$ git commit -am "Cuento dónde vivía"
```

#### Estado esperado
```
commits = 3
título = Cuento dónde vivía
junta origin/main = sí
al día = sí
```

#### Solución
```git
git pull --rebase
git push
```

#### Al superarla
Las tres hojas quedan una detrás de la otra, parejitas. Ada suspira de gusto. {mentor} mira el nudo que **no** está y se rasca la oreja.

—A mí me gustan los nudos —murmura—. Cuentan quién estuvo.

Tienen razón los dos.

#### Imagen
- Tres hojas perfectamente alineadas en un hilo recto que une el taller con el faro. Ada, encantada; Colofón, rascándose la oreja, mira un nudo suelto que tiene en la mano.

## R02-N03 · Fork y pull request

```meta
tipo: tema
criatura: goblin
padre: R02-N02
precio: 0
temas: herr.git-remotos
usa: herr.git-ramas
```

### Crónica

En la segunda página del libro de Ada hay un error. Chiquito. «Hoy llovio tinta», sin tilde.

Agarrás la pluma para arreglarlo, y la página **se cierra** sola. Casi te muerde.

—Es mío —dice Ada, sin enojarse—. No cualquiera puede escribir en mi libro. ¿Te imaginás? —Piensa un poco—. Pero si me mostrás el arreglo, y me gusta… lo coso **yo**.

### Objetivos

Mejorar un proyecto que **no es tuyo**: hacer tu copia (*fork*), proponer el cambio (*pull request*), contestar una revisión y aceptar la propuesta de otro.

### Antes de empezar

- `clone`, `push` y ramas.
- Que en GitHub cada repositorio tiene dueño.

### Explicación

#### El problema
Podés **leer** y clonar cualquier repositorio público. Pero solo suben quienes tienen permiso. Si lo intentás:
```
remote: Permission to ada/cronicas.git denied to alfa.
fatal: unable to access '…': The requested URL returned error: 403
```

#### La solución, en cinco pasos
1. **Fork** (*bifurcación*): un botón de GitHub que hace **una copia del repositorio en tu cuenta**. Ahí sí podés subir. Es de GitHub, no de Git: no hay un comando `git fork`.
2. **Clone** de **tu copia**.
3. **Una rama** para el cambio, los commits, y `git push` **a tu copia**.
4. **Pull request** (*pedido de que traigan*; se abrevia **PR**): le proponés a la dueña que traiga tu rama. En GitHub el botón dice **Compare & pull request**. Es una página con tu cambio, donde se conversa.
5. La dueña lo **revisa**, pide cambios o lo acepta con **Merge pull request**.

Si te piden un cambio, hacés otro commit **en la misma rama** y lo subís: el pull request se actualiza solo. No se abre otro.

#### ¿Por qué una rama, y no main?
Para poder proponer dos cosas por separado, y para que tu `main` siga igual al original.

#### Los dos remotos
Tu copia no se entera de lo que pasa en el original. Para ponerla al día, se suma un segundo remoto. Por costumbre:

| Apodo | A dónde apunta | Para qué |
|---|---|---|
| `origin` | **tu** copia | subir tus ramas |
| `upstream` (río arriba) | el original | traer lo nuevo |

```bash
git remote add upstream https://github.com/ada/cronicas.git
git fetch upstream
git merge upstream/main
git push
```
En GitHub hay un botón que hace lo mismo con tu copia: **Sync fork**.

#### También adentro de un equipo
Aunque todos tengan permiso para subir, muchos equipos usan pull requests entre ramas del **mismo** repositorio: nadie sube directo a `main`, y siempre lo lee alguien más. Ahí no hace falta el fork.

### Código de ejemplo

```git
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git switch -c tilde
$ echo "Dormía de día." >> cuento.txt
$ git commit -am "Cuento cuándo dormía"
$ git log main..tilde --oneline
$ git diff main tilde
```

### ¿Para qué sirve?

Es como se trabaja en casi todo el software libre, y en la mayoría de las empresas. Tu primer pull request aceptado en un proyecto ajeno es un momento que no se olvida.

Se puede empezar por algo chico: una tilde, un enlace roto, una explicación que faltaba.

### Errores habituales

**Esqueleto: clonaste el original en lugar de tu copia.** El `push` da *403*. Con `git remote -v` se ve enseguida: tiene que estar **tu** usuario.

**Goblin: todo en `main`, y diez cosas en un mismo pull request.** Nadie lo quiere revisar. Una rama y un pull request por idea.

**Ogro: abrir otro pull request para corregir el primero.** No hace falta: otro commit en la misma rama, y `git push`.

**Troll: *This branch has conflicts that must be resolved*.** El original cambió mientras tanto. Traé `upstream/main` a tu rama, resolvé y subí.

### Prueba del sello

- ¿Qué diferencia hay entre *fork* y *clone*?
- ¿Por qué no existe el comando `git pull-request`?
- Te pidieron un cambio en tu pull request. ¿Qué hacés?
- ¿Qué es `origin` y qué es `upstream` cuando trabajás con un fork?
- ¿Quién hace el merge de un pull request?

### Referencias

- [Hacer un fork](https://docs.github.com/es/pull-requests/collaborating-with-pull-requests/working-with-forks/fork-a-repo) (GitHub, en español).
- [First Contributions](https://github.com/firstcontributions/first-contributions/blob/main/docs/translations/README.es.md) (en español): un repositorio hecho para que practiques tu primer pull request de verdad.

### Micro-misión R02-N03-P1 · Una copia con tu nombre

```meta
lugar: El faro de Ada
personajes: Ada, Colofón, Gheco
carta: Fork | botón de GitHub · copia el repositorio en tu cuenta · después, clone de TU copia
recompensa: xp 20, oro 15
```

#### Escena
Ada apoya su libro sobre el tuyo, en blanco. La luz del faro da una vuelta, y en la tapa del tuyo aparece: **alfa/cronicas**.

—Ese es igual al mío, pero **manda vos** —dice.

#### Gheco sugiere
**Fork** (*bifurcación*) es un botón de GitHub: hace una copia del repositorio de otra persona **en tu cuenta**. En la copia sí podés subir. Acá tu cuenta se llama `alfa`.

Fork es en GitHub; `clone` es a tu compu. Primero uno, después el otro, y **de tu copia**:

```bash
git clone https://github.com/alfa/cronicas.git
```

#### Desafío
Hacé un fork de `ada/cronicas` y cloná **tu copia**.

#### Pasos
1. Abrí la pestaña **GitHub** y tocá **Fork** en el repositorio de Ada. Aparece `alfa/cronicas`.
2. Cloná la tuya: `git clone https://github.com/alfa/cronicas.git`.
3. Entrá: `cd cronicas`.
4. Con `git remote -v` confirmás que `origin` es la tuya.

#### Código inicial
```git
github: nuevo ada/cronicas
ada$ git clone https://github.com/ada/cronicas.git
ada$ cd cronicas
ada$ printf "Cada palabra es un puente.\nHoy llovio tinta.\n" > faro.txt
ada$ git add faro.txt
ada$ git commit -m "Abro las crónicas"
ada$ git push
github: cerrado ada/cronicas
```

#### Estado esperado
```
en alfa/cronicas = existe
remoto origin = https://github.com/alfa/cronicas.git
```

#### Solución
```git
github: fork ada/cronicas
git clone https://github.com/alfa/cronicas.git
cd cronicas
```

#### Al superarla
Los dos libros respiran igual un momento. Después, cada uno sigue por su lado.

#### Imagen
- En lo alto de un faro, la luz atraviesa un libro azul petróleo y copia sus letras en otro de tapas violetas que sostiene Gheco. Ada guía la luz con su pluma de cristal.

### Micro-misión R02-N03-P2 · Una tilde para Ada

```meta
lugar: El faro de Ada
personajes: Ada, Colofón, Gheco
carta: Pull request | proponés tu rama a la dueña · Compare & pull request · ella decide
recompensa: xp 30, oro 25
```

#### Escena
Escribís la tilde en **tu** copia. Perfecta. Ahora hay que mostrársela.

—No me la mandes a los gritos —pide Ada—. Dejámela en el buzón, con una nota.

#### Gheco sugiere
El cambio va en una rama, y la rama se sube a **tu** copia. Después, en GitHub, el botón **Compare & pull request** se la propone a la dueña.

Un ***pull request*** (PR) es «te pido que traigas esto». No cambia nada en el libro de Ada hasta que ella lo acepte.

#### Desafío
En una rama que se llame `tilde`, corregí la segunda línea de `faro.txt`: tiene que decir **Hoy llovió tinta.**. Guardá, subí la rama a tu copia y abrí el pull request.

#### Pasos
1. Creá la rama: `git switch -c tilde`.
2. Corregí: `nano faro.txt`, y ponele la tilde a *llovió*.
3. Guardá: `git commit -am "Corrijo la tilde de llovió"`.
4. Subí la rama: `git push -u origin tilde`.
5. En la pestaña **GitHub** tocá **Compare & pull request**.

#### Código inicial
```git
github: nuevo ada/cronicas
ada$ git clone https://github.com/ada/cronicas.git
ada$ cd cronicas
ada$ printf "Cada palabra es un puente.\nHoy llovio tinta.\n" > faro.txt
ada$ git add faro.txt
ada$ git commit -m "Abro las crónicas"
ada$ git push
github: cerrado ada/cronicas
github: fork ada/cronicas
$ git clone https://github.com/alfa/cronicas.git
$ cd cronicas
```

#### Estado esperado
```
en alfa/cronicas, guardado faro.txt de tilde contiene «Hoy llovió tinta.» = sí
pull request = abierto
```

#### Solución
```git
git switch -c tilde
printf "Cada palabra es un puente.\nHoy llovió tinta.\n" > faro.txt
git commit -am "Corrijo la tilde de llovió"
git push -u origin tilde
github: pull request alfa/cronicas tilde
```

#### Al superarla
El buzón de bronce se traga la página y suena una campanita. Arriba, en el faro, se prende una luz verde: **abierto**.

#### Imagen
- Gheco deja una página con una tilde dorada que brilla en un buzón de bronce al pie del faro; arriba se prende una luz verde.

### Micro-misión R02-N03-P3 · ¿Le cambiarías algo?

```meta
lugar: El faro de Ada
personajes: Ada, Colofón, Gheco
carta: Revisión | otro commit en la misma rama · push · el pull request se actualiza solo
recompensa: xp 25, oro 20
```

#### Escena
Vuelve tu página, con una nota en tinta azul: «La tilde, **perfecta**. ¿Le sumás qué pasó después de la lluvia? — A.»

—¿Está enojada? —preguntás.

—Está **leyéndote** —dice {mentor}—. Es lo mejor que le puede pasar a una página.

#### Gheco sugiere
Que te pidan un cambio es lo normal. No se abre otro pull request: hacés **otro commit en la misma rama** y lo subís. El pull request lo toma solo.

#### Desafío
Tu pull request ya está abierto. En la rama `tilde`, agregale a `faro.txt` el renglón **Y al otro día, todo estaba escrito.**, guardalo y subilo.

#### Pasos
1. Fijate que estés en `tilde`: `git branch`.
2. Agregá el renglón: `echo "Y al otro día, todo estaba escrito." >> faro.txt`.
3. Guardá: `git commit -am "Cuento qué pasó después"`.
4. Subí: `git push`.

#### Código inicial
```git
github: nuevo ada/cronicas
ada$ git clone https://github.com/ada/cronicas.git
ada$ cd cronicas
ada$ printf "Cada palabra es un puente.\nHoy llovio tinta.\n" > faro.txt
ada$ git add faro.txt
ada$ git commit -m "Abro las crónicas"
ada$ git push
github: cerrado ada/cronicas
github: fork ada/cronicas
$ git clone https://github.com/alfa/cronicas.git
$ cd cronicas
$ git switch -c tilde
$ printf "Cada palabra es un puente.\nHoy llovió tinta.\n" > faro.txt
$ git commit -am "Corrijo la tilde de llovió"
$ git push -u origin tilde
github: pull request alfa/cronicas tilde
```

#### Estado esperado
```
pull request = abierto
en alfa/cronicas, guardado faro.txt de tilde contiene «todo estaba escrito» = sí
en alfa/cronicas, commits de tilde = 3
```

#### Solución
```git
echo "Y al otro día, todo estaba escrito." >> faro.txt
git commit -am "Cuento qué pasó después"
git push
```

#### Al superarla
Otra nota, más corta: «**!!!**». {mentor} la da vuelta buscando el resto. No hay más. Es eso.

#### Imagen
- Una página con una nota en tinta azul pegada con un alfiler; Gheco agrega un renglón mientras, a lo lejos, Ada saluda desde el balcón del faro.

### Micro-misión R02-N03-P4 · Aceptado, y al día

```meta
lugar: El faro de Ada
personajes: Ada, Colofón, Gheco
carta: upstream | el remoto del original · fetch upstream · merge upstream/main · push
recompensa: xp 30, oro 25
item: Sello del faro
```

#### Escena
La luz verde se vuelve violeta. **Merged.** Tu tilde vive en el libro de Ada, con tu firma, para siempre.

—Mirá tu copia, ahora —dice {mentor}—. Se quedó vieja.

#### Gheco sugiere
Ada aceptó, y tu cambio está en el `main` **de ella**. Tu copia no se entera sola: hay que traerlo. Para eso se suma un segundo remoto, que apunta al original. Se llama `upstream` (*río arriba*) por costumbre:

```bash
git remote add upstream https://github.com/ada/cronicas.git
```

Después: traer de `upstream`, juntar en tu `main` y subir a `origin`.

#### Desafío
Hacé que Ada acepte tu pull request, y después poné al día tu `main`: el de tu compu y el de tu copia en GitHub.

#### Pasos
1. Tocá el botón **Ada acepta tu pull request**.
2. Volvé a tu rama principal: `git switch main`.
3. Sumá el original: `git remote add upstream https://github.com/ada/cronicas.git`.
4. Traé lo nuevo: `git fetch upstream`.
5. Juntalo: `git merge upstream/main`.
6. Subí a tu copia: `git push`.

#### Código inicial
```git
github: nuevo ada/cronicas
ada$ git clone https://github.com/ada/cronicas.git
ada$ cd cronicas
ada$ printf "Cada palabra es un puente.\nHoy llovio tinta.\n" > faro.txt
ada$ git add faro.txt
ada$ git commit -m "Abro las crónicas"
ada$ git push
github: cerrado ada/cronicas
github: fork ada/cronicas
$ git clone https://github.com/alfa/cronicas.git
$ cd cronicas
$ git switch -c tilde
$ printf "Cada palabra es un puente.\nHoy llovió tinta.\n" > faro.txt
$ git commit -am "Corrijo la tilde de llovió"
$ git push -u origin tilde
github: pull request alfa/cronicas tilde
botón Ada acepta tu pull request :: github: merge ada/cronicas 1
```

#### Estado esperado
```
pull request = aceptado
rama = main
remoto upstream = https://github.com/ada/cronicas.git
junta upstream/main = sí
archivo faro.txt contiene «llovió» = sí
al día = sí
```

#### Solución
```git
botón: Ada acepta tu pull request
git switch main
git remote add upstream https://github.com/ada/cronicas.git
git fetch upstream
git merge upstream/main
git push
```

#### Al superarla
En la última hoja del libro de Ada, donde firman los que ayudaron, hay un nombre nuevo. Lo leés tres veces, para asegurarte.

Es el tuyo.

#### Imagen
- La página de los agradecimientos del libro de Ada, con una firma nueva en letras doradas. Gheco la mira con los ojos enormes; detrás, la luz del faro es violeta.

### Micro-misión R02-N03-P5 · Ahora te piden a vos

```meta
lugar: El muelle de la Encuadernadora
personajes: Ada, Colofón, Gheco
carta: Revisar | git fetch · git switch la-rama · mirar · Merge pull request · git pull
recompensa: xp 25, oro 20
```

#### Escena
Suena la campanita… del lado **tuyo**. Hay una página en el buzón del taller. Es de Ada.

—No la cosas sin leerla —advierte {mentor}—. Ni siquiera a ella.

#### Gheco sugiere
Cuando el pull request es para vos, primero **se prueba**. Bajás la rama y te parás en ella:

```bash
git fetch
git switch remate
```

Si está bien, en GitHub tocás **Merge pull request**. Después volvés a `main` y traés el resultado con `git pull`.

#### Desafío
Ada propuso la rama `remate` en tu repositorio. Bajala, leé qué cambia, aceptala en GitHub y traé el resultado a tu `main`.

#### Pasos
1. Traé las ramas nuevas: `git fetch`.
2. Parate en la de Ada: `git switch remate`.
3. Mirá qué cambia: `git diff main` (compara con tu `main`).
4. Si te gusta, en la pestaña **GitHub** tocá **Merge pull request**.
5. Volvé y traé: `git switch main` y `git pull`.

#### Código inicial
```git
github: nuevo taller/libro
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git remote add origin https://github.com/taller/libro.git
$ git push -u origin main
ada$ git clone https://github.com/taller/libro.git
ada$ cd libro
ada$ git switch -c remate
ada$ echo "Y el puerto nunca más se quedó sin cuentos." >> cuento.txt
ada$ git commit -am "Propongo un remate"
ada$ git push -u origin remate
github: pull request taller/libro remate
```

#### Estado esperado
```
usó git switch remate = sí
rama = main
en taller/libro, historia de main contiene «Merge pull request #1» = sí
archivo cuento.txt contiene «nunca más se quedó sin cuentos» = sí
al día = sí
```

#### Solución
```git
git fetch
git switch remate
git diff main
github: merge taller/libro 1
git switch main
git pull
```

#### Al superarla
{mentor} la lee en voz alta, de pie, con los lentes en la punta del hocico. Al final no dice nada: busca el hilo bueno, el que guarda para las ocasiones.

#### Imagen
- Colofón lee en voz alta una página recién llegada, de pie junto a un buzón de bronce; saca de un cajón un carretel de hilo dorado. Gheco escucha sentado sobre unos libros.

## R02-N04 · Los tres flujos de trabajo

```meta
tipo: tema
criatura: orc
padre: R02-N03
precio: 0
temas: herr.git-flujos
usa: herr.git-remotos, herr.git-ramas
```

### Crónica

La noticia corre por el agua: **hay un taller donde los libros no se pierden**. A la mañana siguiente el muelle está lleno.

Está Mia, con polvo de tiza en la capa. Kira, con olor a metal caliente. Bron, que no entra por la puerta. Todos con hojas en la mano, todos hablando a la vez.

—¡**Orden**! —grita {mentor}, que nunca grita—. Hay tres maneras de hacer un libro entre muchos. Elijamos **una**.

### Objetivos

Conocer las tres formas de organizar un equipo con Git —**centralizado**, **administrador de integración**, **dictador y tenientes**—, saber cuándo conviene cada una, y trabajar con **parches** por correo.

### Antes de empezar

- Remotos, push rechazado, fork y pull request.

### Explicación

Como Git es distribuido, cada persona tiene el repositorio entero. Entonces hay que ponerse de acuerdo: **¿quién sube, y adónde?** Eso es un **flujo de trabajo** (*workflow*). Hay tres clásicos.

#### 1. Centralizado
**Un solo repositorio compartido.** Todos lo clonan y todos suben ahí. Si alguien subió antes, tu `push` se rechaza: traés, juntás y subís.

```
   Ada ⇄ ┌──────────┐ ⇄ Kira
         │  central │
   Vos ⇄ └──────────┘ ⇄ Bron
```
- **A favor:** es el más simple.
- **En contra:** nadie revisa antes de que entre, y todos necesitan permiso para subir.
- **Cuándo:** equipos chicos, que se conocen.

#### 2. Administrador de integración
Cada persona tiene **dos** repositorios: uno **privado**, en su compu, y uno **público**, donde solo sube ella y los demás leen. Hay además uno **oficial**, donde sube solo **el administrador** (*integration manager*).

1. Ada clona el oficial, trabaja y sube a **su** público.
2. Le avisa al administrador.
3. El administrador suma el de Ada como remoto, lo trae, lo prueba y lo junta.
4. Sube el resultado al **oficial**.

- **A favor:** cada uno trabaja a su ritmo y no hace falta darle permiso a nadie.
- **En contra:** todo pasa por una persona.
- **Cuándo:** es el de **GitHub** (fork + pull request) y el del software libre.

#### 3. Dictador y tenientes
Para proyectos **enormes**, como el núcleo de Linux, con miles de personas. Una sola no alcanza a revisar todo, así que hay **dos niveles**:

1. Los **desarrolladores** trabajan en sus ramas.
2. Los **tenientes** (*lieutenants*) son administradores de integración de **una parte**: revisan y juntan lo de su gente.
3. El **dictador benevolente** (*benevolent dictator*) junta lo de los tenientes y sube al oficial.
4. Todos se ponen al día desde el oficial.

- **A favor:** reparte la revisión.
- **En contra:** es complicado; para un equipo chico no tiene sentido.

#### ¿Cuál es cuál?

| | Centralizado | Administrador | Dictador y tenientes |
|---|---|---|---|
| Quién sube al oficial | todos | **uno** | el dictador |
| Niveles de revisión | ninguno | uno | **dos** |
| Repositorios | uno compartido | el oficial y uno público por persona | el oficial, los de los tenientes y los de cada persona |
| Para | equipos chicos | software libre, GitHub | proyectos gigantes |

#### Parches: cambios por correo
Un **parche** (*patch*) es un archivo de texto con un commit adentro: quién, cuándo, el mensaje y el `diff`. Sirve para mandar un cambio a alguien **sin compartir un repositorio**. Así trabaja Linux todavía hoy: quien colabora desde afuera manda parches por correo.

| | Comando |
|---|---|
| crear uno por cada commit que no está en `main` | `git format-patch main` |
| dejarlos en otra carpeta | `git format-patch main -o carpeta` |
| aplicarlos, con su autor y su mensaje | `git am 0001-archivo.patch` |

*Am* es de *apply mailbox*: aplicar el buzón. El commit queda **firmado por quien lo escribió**, no por quien lo aplicó.

### Código de ejemplo

```git
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git switch -c coma
$ echo "Vivía, claro, entre libros." >> cuento.txt
$ git commit -am "Cuento dónde vivía"
$ git format-patch main
$ cat 0001-Cuento-d-nde-viv-a.patch
$ git switch main
$ git am 0001-Cuento-d-nde-viv-a.patch
$ git log
```

### ¿Para qué sirve?

Para saber **qué se espera de vos** cuando entrás a un equipo. Lo primero que se pregunta es: «¿trabajamos con pull requests o subimos directo?».

Para un trabajo práctico de a dos o tres, centralizado. Para un proyecto abierto, administrador de integración.

### Errores habituales

**Confundir al teniente con un colaborador de afuera.** El teniente **integra**: revisa y junta lo de su parte. Quien manda parches por correo y no tiene permiso es un colaborador externo.

**Creer que en el centralizado no hay conflictos.** Los hay igual; los resuelve quien llega segundo.

**Ogro: el parche no entra.** El archivo cambió desde que se hizo:
```
error: patch does not apply
```
Se vuelve atrás con `git am --abort`, y se le pide a quien lo mandó que lo haga de nuevo sobre la versión actual.

**Goblin: guardar los `.patch` en un commit.** Son el sobre, no la carta. Borralos después de aplicarlos.

### Prueba del sello

- En el flujo centralizado, ¿quién puede subir?
- En el de administrador, ¿cuántos repositorios tiene cada persona, y quién sube al oficial?
- ¿Qué hace un teniente?
- ¿Qué flujo es el del fork y el pull request?
- ¿Qué tiene adentro un parche? ¿Quién queda como autor después de `git am`?

### Referencias

- [Flujos de trabajo distribuidos](https://git-scm.com/book/es/v2/Git-en-entornos-distribuidos-Flujos-de-Trabajo-Distribuidos) (Pro Git, en español): los tres, con sus dibujos.
- [Mantener un proyecto](https://git-scm.com/book/es/v2/Git-en-entornos-distribuidos-Manteniendo-un-Proyecto) (Pro Git): remotos de otros y `git am`.

### Micro-misión R02-N04-P1 · Todos a la misma mesa

```meta
lugar: La mesa larga
personajes: Ada, Mia, Kira, Bron, Colofón, Gheco
carta: Centralizado | un repositorio · todos suben · quien llega segundo, junta
recompensa: xp 25, oro 20
```

#### Escena
—**Uno** —cuenta {mentor} con los dedos—. Un solo libro en el medio de la mesa. Todos escriben.

Todos se miran. Todos agarran la pluma a la vez.

#### Gheco sugiere
**Flujo centralizado:** un solo repositorio, y todos suben ahí.

El día a día: trabajás en una rama tuya, la juntás con tu `main`, traés lo de los demás, lo juntás y subís.

Si una rama se llama `pagina-54`, es la costumbre de ponerle el número de la tarea.

#### Desafío
Terminaste tu trabajo en la rama `pagina-54`, y Ada subió otra cosa a `main`. Juntá tu rama con tu `main`, juntá lo de Ada y subí todo.

#### Pasos
1. Pasate a `main`: `git switch main`.
2. Juntá tu rama: `git merge pagina-54`.
3. Traé lo de Ada: `git fetch origin`.
4. Juntalo: `git merge origin/main`.
5. Subí: `git push origin main`.

#### Código inicial
```git
github: nuevo taller/libro
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git remote add origin https://github.com/taller/libro.git
$ git push -u origin main
ada$ git clone https://github.com/taller/libro.git
ada$ cd libro
$ git switch -c pagina-54
$ echo "La página 54 es la mejor." > pagina.txt
$ git add pagina.txt
$ git commit -m "Escribo la página 54"
ada$ echo "Mapa del puerto" > mapa.txt
ada$ git add mapa.txt
ada$ git commit -m "Dibujo el mapa"
ada$ git push
```

#### Estado esperado
```
rama = main
junta pagina-54 = sí
en taller/libro, historia de main contiene «Escribo la página 54» = sí
en taller/libro, historia de main contiene «Dibujo el mapa» = sí
al día = sí
```

#### Solución
```git
git switch main
git merge pagina-54
git fetch origin
git merge origin/main --no-edit
git push origin main
```

#### Al superarla
Funciona. Con cuatro. Bron vuelca el tintero con el codo, y nadie sabe de quién es la mancha.

—Para un equipo chico, alcanza —dice {mentor}, secando.

#### Imagen
- Una mesa larga con un solo libro enorme en el centro: Ada, Mia, Kira y Bron escriben a la vez desde los cuatro lados; un tintero volcado. Colofón seca con un trapo.

### Micro-misión R02-N04-P2 · Solo una aguja

```meta
lugar: La mesa larga
personajes: Mia, Colofón, Gheco
carta: Administrador de integración | cada uno, su repositorio público · uno solo junta y sube al oficial
recompensa: xp 30, oro 25
```

#### Escena
—**Dos** —sigue {mentor}, y guarda todas las agujas menos una—. Cada uno escribe en **su** libro. Y uno solo cose el oficial.

Te pone la aguja en la pata.

—¿Yo?

—Vos.

#### Gheco sugiere
**Administrador de integración:** cada persona tiene su repositorio público, y **uno solo** junta todo en el oficial. Hoy sos vos.

Para traer lo de alguien, sumás su repositorio como remoto, con su nombre de apodo:

```bash
git remote add mia https://github.com/mia/libro.git
git fetch mia
git merge mia/main
```

#### Desafío
Mia dejó un hechizo en su repositorio, `https://github.com/mia/libro.git`. Sumalo como remoto con el apodo `mia`, traelo, juntalo y subilo al oficial.

#### Pasos
1. Sumá el remoto: `git remote add mia https://github.com/mia/libro.git`.
2. Traé lo suyo: `git fetch mia`.
3. Miralo antes de juntarlo: `git log mia/main --oneline`.
4. Juntalo: `git merge mia/main`.
5. Subí al oficial: `git push`.

#### Código inicial
```git
github: nuevo alfa/libro
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git remote add origin https://github.com/alfa/libro.git
$ git push -u origin main
github: cerrado alfa/libro
github: fork alfa/libro mia/libro
mia$ git clone https://github.com/mia/libro.git
mia$ cd libro
mia$ echo "print('luz')" > hechizo.txt
mia$ git add hechizo.txt
mia$ git commit -m "Sumo un hechizo de luz"
mia$ git push
```

#### Estado esperado
```
remoto mia = https://github.com/mia/libro.git
junta mia/main = sí
en alfa/libro, historia de main contiene «Sumo un hechizo de luz» = sí
al día = sí
```

#### Solución
```git
git remote add mia https://github.com/mia/libro.git
git fetch mia
git log mia/main --oneline
git merge mia/main
git push
```

#### Al superarla
Mia mira cómo cosés su página, sin respirar. Queda derecha. —Gracias —susurra, y la vela del taller se prende sola.

—Es el de GitHub —explica {mentor}—. El fork, el pull request: es **este**.

#### Imagen
- Gheco cose con una aguja de plata una página que brilla en un libro grande de tapas doradas; Mia (la aprendiz de maga) observa conteniendo la respiración. Los demás esperan en fila, cada uno con su propio libro.

### Micro-misión R02-N04-P3 · La dictadora de la mesa chica

```meta
lugar: La mesa larga
personajes: Kira, Bron, Colofón, Gheco
carta: Dictador y tenientes | los tenientes juntan su parte · el dictador junta a los tenientes
recompensa: xp 30, oro 25
```

#### Escena
La fila llega hasta el muelle. Son **cien**.

—**Tres** —dice {mentor}—. Cuando no alcanza con uno. Kira revisa todo lo de metal. Bron, todo lo de piedra. Y vos, solamente lo de ellos dos.

Alguien te pone una corona de papel. Nadie se hace cargo.

#### Gheco sugiere
**Dictador y tenientes:** los **tenientes** revisan y juntan lo de su parte. El **dictador benevolente** junta a los tenientes y sube al oficial. Así se hace Linux.

Los remotos `kira` y `bron` ya están puestos. `git fetch --all` trae de **todos** los remotos de una vez.

#### Desafío
Sos quien manda en el oficial. Traé lo de tus dos tenientes, `kira` y `bron`, juntá los dos `main` y subí.

#### Pasos
1. Mirá los remotos: `git remote -v`.
2. Traé todo: `git fetch --all`.
3. Juntá lo de Kira: `git merge kira/main`.
4. Juntá lo de Bron: `git merge bron/main`.
5. Subí: `git push`.

#### Código inicial
```git
github: nuevo alfa/libro
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git remote add origin https://github.com/alfa/libro.git
$ git push -u origin main
github: cerrado alfa/libro
github: fork alfa/libro kira/libro
kira$ git clone https://github.com/kira/libro.git
kira$ cd libro
github: fork alfa/libro bron/libro
bron$ git clone https://github.com/bron/libro.git
bron$ cd libro
kira$ echo "Forjar en frío" > metal.txt
kira$ git add metal.txt
kira$ git commit -m "Reviso lo de metal"
kira$ git push
bron$ echo "Cimientos" > piedra.txt
bron$ git add piedra.txt
bron$ git commit -m "Reviso lo de piedra"
bron$ git push
$ git remote add kira https://github.com/kira/libro.git
$ git remote add bron https://github.com/bron/libro.git
```

#### Estado esperado
```
junta kira/main = sí
junta bron/main = sí
en alfa/libro, historia de main contiene «Reviso lo de metal» = sí
en alfa/libro, historia de main contiene «Reviso lo de piedra» = sí
al día = sí
```

#### Solución
```git
git fetch --all
git merge kira/main
git merge bron/main --no-edit
git push
```

#### Al superarla
Cien páginas, dos revisiones, un libro. Te sacás la corona de papel.

—Con cuatro personas era una ridiculez —reconoce {mentor}—. Con cien, es la única manera.

#### Imagen
- Gheco con una corona de papel torcida recibe dos libros, uno de manos de Kira (la herrera) y otro de Bron (el artesano corpulento); detrás de cada uno hay una fila larguísima de gente con hojas.

### Micro-misión R02-N04-P4 · Un sobre, sin puerto

```meta
lugar: La mesa larga
personajes: Ada, Colofón, Gheco
carta: git format-patch main | un archivo .patch por cada commit que no está en main · viaja por correo
recompensa: xp 25, oro 20
```

#### Escena
En la montaña no hay muelle. Ni faro. Hay una paloma, y de mal humor.

—¿Y a ellos cómo les mandamos la página? —pregunta Ada.

{mentor} saca un sobre. —Como antes del mar.

#### Gheco sugiere
Un **parche** (*patch*) es un commit metido en un archivo de texto: quién, cuándo, el mensaje y los renglones que cambian. Se manda por correo.

```bash
git format-patch main
```

Crea un archivo por cada commit de tu rama que **no está en `main`**. Con `-o carpeta` los deja en otra carpeta.

#### Desafío
Estás en la rama `carta`, con un commit nuevo. Convertilo en un parche con `format-patch`.

#### Pasos
1. Mirá qué tiene tu rama: `git log --oneline`.
2. Creá el parche: `git format-patch main`. Contesta con el nombre del archivo.
3. Mirá qué tiene adentro: escribí `cat 0001` y tocá **Tab** para completar el nombre.

#### Código inicial
```git
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git switch -c carta
$ echo "En la montaña, las palomas leen." > palomas.txt
$ git add palomas.txt
$ git commit -m "Escribo sobre palomas"
```

#### Estado esperado
```
archivo 0001-Escribo-sobre-palomas.patch contiene «Subject: [PATCH] Escribo sobre palomas» = sí
rama = carta
```

#### Solución
```git
git format-patch main
cat 0001-Escribo-sobre-palomas.patch
```

#### Al superarla
La paloma huele el sobre, te mira de costado y sale volando. Hacia el lado contrario. A las dos cuadras se acuerda y da la vuelta.

#### Imagen
- Una paloma malhumorada con una gorra de cartero lleva un sobre lacrado; Ada y Colofón la despiden desde la ventana. Al fondo, una montaña nevada.

### Micro-misión R02-N04-P5 · La respuesta de la montaña

```meta
lugar: La mesa larga
personajes: Bron, Colofón, Gheco
carta: git am | aplica un parche · el commit queda firmado por quien lo escribió
recompensa: xp 25, oro 20
item: Pluma de paloma
```

#### Escena
Al atardecer la paloma vuelve, despeinada, con otro sobre. Adentro hay una página de Bron, que subió a ver si era cierto.

—Cosela —dice {mentor}—. Pero con **su** firma. Acá no robamos páginas.

#### Gheco sugiere
`git am` (*apply mailbox*, aplicar el buzón) toma el parche y hace el commit. Queda con el mensaje y **el autor** de quien lo escribió.

Con un parche suelto, `git apply archivo.patch` cambia los archivos **sin** hacer el commit.

Después de aplicarlo, el `.patch` ya no sirve: se borra con `rm` (*remove*, quitar).

#### Desafío
Aplicá el parche que mandó Bron y borrá el archivo `.patch`.

#### Pasos
1. Mirá qué llegó: `ls`.
2. Aplicalo: `git am 0001-Las-palomas-s-leen.patch` (con **Tab** se completa).
3. Mirá quién firma: `git log`.
4. Borrá el sobre: `rm 0001-Las-palomas-s-leen.patch`.

#### Código inicial
```git
github: nuevo alfa/libro
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git remote add origin https://github.com/alfa/libro.git
$ git push -u origin main
github: cerrado alfa/libro
github: fork alfa/libro bron/libro
bron$ git clone https://github.com/bron/libro.git
bron$ cd libro
bron$ echo "Confirmado: las palomas sí leen." > palomas.txt
bron$ git add palomas.txt
bron$ git commit -m "Las palomas sí leen"
bron$ git format-patch -1
correo: bron
```

#### Estado esperado
```
autor = Bron
título = Las palomas sí leen
carpeta = limpia
```

#### Solución
```git
git am 0001-Las-palomas-s-leen.patch
rm 0001-Las-palomas-s-leen.patch
```

#### Al superarla
La página queda cosida, y abajo, en letra grandota: **Bron**. {mentor} cierra el libro.

Entonces las luces del muelle parpadean. Todas. Y el agua, de golpe, **deja de moverse**.

#### Imagen
- Gheco cose una página firmada con letra enorme por Bron; la paloma duerme sobre el sobre vacío. Por la ventana, las luces del muelle parpadean y el agua está inmóvil, como de vidrio.

## R02-N05 · El Nudo Ciego

```meta
tipo: jefe
criatura: dragon
padre: R02-N04
precio: 0
insignia: Señalador del Nudo Ciego
insignia_descripcion: Aflojaste el Nudo Ciego: traés, juntás y subís el trabajo de un equipo entero sin cortar el hilo de nadie.
temas: herr.git-remotos
usa: herr.git-flujos, herr.git-ramas, herr.git-deshacer
```

### Crónica

Lo que sale del agua no tiene cara. Es **soga**. Cien sogas de cien barcos, mojadas, apretadas, cada una tirando para su lado. En el centro, atrapado, tu libro.

—Tiraron los cuatro al mismo tiempo —dice {mentor}—. Y ninguno quiso soltar. Así nace un **Nudo Ciego**.

—¡YO SUBÍ PRIMERO! —gritan las sogas, con las voces de Ada, de Mia, de Kira y de Bron—. ¡YO! ¡YO!

Ada se tapa la boca. Kira mira el piso.

—Un nudo así no se corta —dice el tejón, y te da la aguja—. Si lo cortás, perdés las hojas. Se afloja. **Uno por uno.**

### Objetivos

Resolver lo que pasa de verdad en un equipo: traer con cambios sin guardar, deshacer algo que ya está compartido, un conflicto con otra persona, un *pull request* y un parche el mismo día, y dejar publicada una versión.

### Antes de empezar

- Los nodos R02-N01 a R02-N04.
- Si algo no te sale, el Grimorio de cada nodo está para eso.

### Explicación

#### Antes de tirar de la soga
```bash
git status
git fetch
git log --oneline --graph --all
```
Con `fetch` mirás sin mezclar. Recién después decidís.

#### ¿Qué pasó? ¿Qué escribo?

| Lo que pasa | Lo que hacés |
|---|---|
| me rechazó el `push` | `git pull --no-rebase` y `git push` |
| no me deja traer: tengo cambios sin guardar | commit (o `git stash`) y después `git pull` |
| un commit **ya compartido** rompió algo | `git revert` y `git push`. Nunca `reset` |
| conflicto al traer | editar, `git add`, `git commit --no-edit`, `git push` |
| me mandaron un pull request | `fetch`, probar la rama, **Merge pull request**, `git pull` |
| me mandaron un `.patch` | `git am` |
| `error 403` | no es tu repositorio: fork |
| quiero publicar una versión | `git tag v2` y `git push origin v2` |

#### Las etiquetas no viajan solas
`git push` sube ramas, no etiquetas. Hay que nombrarla (`git push origin v2`) o mandarlas todas (`git push --tags`).

#### Limpiar el muelle
Una rama ya juntada se borra también de GitHub:
```bash
git push origin --delete remate
```

#### En tu compu: el segundo encargo de {mentor}
Lo de acá es de práctica. Esto es de verdad, y no hay nada que entregar:

1. Creá tu cuenta en GitHub, si no la tenés (los pasos están en **R02-N01, Requisitos**).
2. Tocá **+ → New repository**, ponele un nombre y creálo **vacío**.
3. En la carpeta del repositorio que hiciste al final de R01: `git remote add origin …` y `git push -u origin main`. Antes, revisá que no haya ningún `.env`.
4. Entrá a la página y mirá tus commits. Están ahí.
5. Sumá un archivo `README.md` que cuente qué es: GitHub lo muestra en la portada.
6. **De a dos** (lo mejor de todo): invitá a alguien (*Settings → Collaborators*), cambien los dos algo y suban a la vez. El segundo va a ver el sello rojo. Ya sabe qué hacer.

### Código de ejemplo

```git
$ mkdir libro
$ cd libro
$ git init
$ printf "Había una vez un tejón.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git tag v1
$ echo "Segunda edición" >> cuento.txt
$ git commit -am "Preparo la segunda edición"
$ git tag v2
$ git tag
$ git show v1
$ git log --oneline
```

### ¿Para qué sirve?

Para el primer trabajo en grupo, y para el último. Todo lo demás de Git se busca cuando hace falta; **esto** se usa todos los días.

### Errores habituales

**Dragón: `push --force` para ganar la pelea.** Es cortar el nudo: tu hilo queda, y los de los demás se caen al agua.

**Ogro: `git reset` en algo que ya subiste.** Los demás ya lo tienen, y va a volver con el próximo merge. Para lo compartido, `git revert`.

**El silencio.** La mayoría de los nudos ciegos se evitan con un mensaje: «Voy a tocar el capítulo 3, ¿nadie más?».

### Prueba del sello

- Subiste un error y ya lo bajaron tres personas. ¿Qué hacés, y por qué no un `reset`?
- ¿Por qué tu etiqueta `v2` no aparece en GitHub?
- Explicale a alguien, sin mirar, por qué se rechaza un `push`.
- ¿Ya está tu repositorio en GitHub?

### Referencias

- [Guía de GitHub](https://docs.github.com/es/get-started) (en español).
- [Markdown](https://docs.github.com/es/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax) (GitHub, en español): para que tu `README.md` quede lindo.

### Micro-misión R02-N05-P1 · La soga de Ada

```meta
lugar: El muelle, bajo la niebla
personajes: El Nudo Ciego, Ada, Mia, Kira, Bron, Colofón, Gheco
carta: Traer con cambios sin guardar | primero commit · después pull · después push
recompensa: xp 35, oro 30
```

#### Escena
La primera soga está enredada en **tu** pata: tenés una página a medio guardar, y Ada ya subió la suya.

—¡Dice que no puede traer nada! —gritás.

—¡Claro que no! —grita {mentor}—. ¡Tenés las manos ocupadas!

#### Gheco sugiere
Si tenés cambios sin guardar en un archivo que también cambió en GitHub, `git pull` se niega, para no pisártelos:

```
error: Your local changes to the following files would be overwritten by merge
```

Primero guardá lo tuyo en un commit. Después traé y subí.

#### Desafío
Tenés un renglón sin guardar en `cuento.txt`, y Ada le cambió el título. Dejá **los dos cambios** en GitHub.

#### Pasos
1. Mirá cómo estás: `git status`.
2. Guardá lo tuyo: `git commit -am "Sumo el final"`.
3. Traé y juntá: `git pull --no-rebase`. Son renglones distintos: se junta solo.
4. Subí: `git push`.

#### Código inicial
```git
github: nuevo taller/libro
$ mkdir libro
$ cd libro
$ git init
$ printf "El tejón que no dormía\n\nHabía una vez un tejón.\nVivía entre libros.\n\nFin, por ahora.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git remote add origin https://github.com/taller/libro.git
$ git push -u origin main
ada$ git clone https://github.com/taller/libro.git
ada$ cd libro
ada$ printf "El tejón que, por fin, duerme\n\nHabía una vez un tejón.\nVivía entre libros.\n\nFin, por ahora.\n" > cuento.txt
ada$ git commit -am "Cambio el título"
ada$ git push
$ echo "Continuará." >> cuento.txt
```

#### Estado esperado
```
al día = sí
carpeta = limpia
en taller/libro, guardado cuento.txt de main contiene «por fin, duerme» = sí
en taller/libro, guardado cuento.txt de main contiene «Continuará.» = sí
```

#### Solución
```git
git commit -am "Sumo el final"
git pull --no-rebase
git push
```

#### Al superarla
La soga azul se afloja y cae al agua con un suspiro. —Perdón —dice Ada, la de verdad—. Tendría que haberte avisado.

#### Imagen
- Una criatura enorme hecha de sogas mojadas enredadas sale del agua inmóvil, con un libro atrapado en el centro. Gheco afloja una soga azul petróleo con la aguja de plata; Ada, avergonzada, lo ayuda.

### Micro-misión R02-N05-P2 · La soga de Bron

```meta
lugar: El muelle, bajo la niebla
personajes: El Nudo Ciego, Ada, Mia, Kira, Bron, Colofón, Gheco
carta: Deshacer lo compartido | git revert · y push · los demás lo reciben
recompensa: xp 35, oro 30
```

#### Escena
La soga de Bron es gruesa como una pierna. —Yo… ordené un poco —confiesa él—. Había un mapa viejo. Lo tiré.

Era **el** mapa. Y ya lo bajó todo el mundo.

#### Gheco sugiere
El commit malo ya está en GitHub y otros lo tienen. Si lo borraras con `reset`, volvería con el próximo merge. Se deshace con un commit **nuevo**, y se sube:

```bash
git revert HEAD --no-edit
git push
```

#### Desafío
Traé lo de Bron, deshacé su último commit **sin borrarlo de la historia** y subilo. El mapa tiene que volver.

#### Pasos
1. Traé: `git pull`.
2. Mirá qué hizo: `git show`.
3. Deshacelo: `git revert HEAD --no-edit`.
4. Confirmá que volvió: `ls`.
5. Subí: `git push`.

#### Código inicial
```git
github: nuevo taller/libro
$ mkdir libro
$ cd libro
$ git init
$ printf "El tejón que no dormía\n\nHabía una vez un tejón.\nVivía entre libros.\n\nFin, por ahora.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git remote add origin https://github.com/taller/libro.git
$ git push -u origin main
$ echo "Mapa del puerto" > mapa.txt
$ git add mapa.txt
$ git commit -m "Dibujo el mapa"
$ git push
bron$ git clone https://github.com/taller/libro.git
bron$ cd libro
bron$ git rm mapa.txt
bron$ git commit -m "Ordeno un poco"
bron$ git push
```

#### Estado esperado
```
archivo mapa.txt = existe
historia contiene «Revert» = sí
historia contiene «Ordeno un poco» = sí
al día = sí
```

#### Solución
```git
git pull
git revert HEAD --no-edit
git push
```

#### Al superarla
El mapa se dibuja solo otra vez, línea por línea. Bron se seca los ojos con un dedo del tamaño de un libro. —No vuelvo a ordenar nunca más.

—Eso ya te lo habíamos pedido —dice Kira.

#### Imagen
- Bron, enorme y arrepentido, sostiene con cuidado un mapa del puerto que se redibuja solo con líneas doradas; una soga gruesa cae al agua detrás de él.

### Micro-misión R02-N05-P3 · La soga de Kira

```meta
lugar: El muelle, bajo la niebla
personajes: El Nudo Ciego, Ada, Mia, Kira, Bron, Colofón, Gheco
carta: Conflicto al traer | se elige hablando · editar, add, commit, push
recompensa: xp 40, oro 35
```

#### Escena
La tercera no afloja. Vos tirás de una punta. Kira, de la otra.

—¡Vivía entre **yunques**! —¡Entre **mapas**!

—¿Y si en vez de tirar —dice Mia, bajito— **hablan**?

#### Gheco sugiere
Un conflicto se resuelve **hablando** primero, y con Git después. Quedaron en esto: vivía entre libros, mapas y yunques.

Los pasos, los de siempre: `pull`, editar, `add`, `commit`, `push`.

#### Desafío
Traé lo de Kira y resolvé el conflicto. El renglón tiene que quedar así: **Vivía entre libros, mapas y yunques.** Sin marcas, y subido.

#### Pasos
1. Traé: `git pull --no-rebase`.
2. Abrí el archivo: `nano cuento.txt`.
3. Donde están las marcas, dejá solo `Vivía entre libros, mapas y yunques.`. Guardá.
4. Terminá: `git add cuento.txt` y `git commit --no-edit`.
5. Subí: `git push`.

#### Código inicial
```git
github: nuevo taller/libro
$ mkdir libro
$ cd libro
$ git init
$ printf "El tejón que no dormía\n\nHabía una vez un tejón.\nVivía entre libros.\n\nFin, por ahora.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git remote add origin https://github.com/taller/libro.git
$ git push -u origin main
kira$ git clone https://github.com/taller/libro.git
kira$ cd libro
kira$ printf "El tejón que no dormía\n\nHabía una vez un tejón.\nVivía entre yunques.\n\nFin, por ahora.\n" > cuento.txt
kira$ git commit -am "Lo mudo a la fragua"
kira$ git push
$ printf "El tejón que no dormía\n\nHabía una vez un tejón.\nVivía entre mapas.\n\nFin, por ahora.\n" > cuento.txt
$ git commit -am "Lo mudo al puerto"
```

#### Estado esperado
```
conflicto = no
al día = sí
en taller/libro, guardado cuento.txt de main contiene «Vivía entre libros, mapas y yunques.» = sí
en taller/libro, guardado cuento.txt de main contiene «Fin, por ahora.» = sí
en taller/libro, guardado cuento.txt de main contiene «<<<<<<<» = no
en taller/libro, guardado cuento.txt de main contiene «=======» = no
en taller/libro, guardado cuento.txt de main contiene «>>>>>>>» = no
```

#### Solución
```git
git pull --no-rebase
printf "El tejón que no dormía\n\nHabía una vez un tejón.\nVivía entre libros, mapas y yunques.\n\nFin, por ahora.\n" > cuento.txt
git add cuento.txt
git commit --no-edit
git push
```

#### Al superarla
Los dos sueltan al mismo tiempo. La soga, sin nadie que tire, no sabe qué hacer. Se cae.

—Yunques me gustaba —dice Kira.

—Está —le mostrás—. Al final.

#### Imagen
- Gheco y Kira sueltan a la vez los extremos de una soga tensa, que cae floja entre los dos; Mia, en el medio, sonríe. El Nudo Ciego es ahora mucho más chico.

### Micro-misión R02-N05-P4 · La soga de Mia y la paloma

```meta
lugar: El muelle, bajo la niebla
personajes: El Nudo Ciego, Ada, Mia, Kira, Bron, Colofón, Gheco
carta: Dos caminos, un libro | Merge pull request + git pull · git am · un solo push
recompensa: xp 45, oro 40
```

#### Escena
Mia no tiró de nada. Mia **pidió permiso**: su página está en el buzón desde ayer. Nadie la vio, con tanto grito.

Y en ese momento aterriza la paloma. Con un sobre.

#### Gheco sugiere
Dos cosas, dos caminos, en orden:
1. El pull request de Mia se acepta en **GitHub** con **Merge pull request**, y se trae con `git pull`.
2. El parche de Ada ya está en tu carpeta: `git am`. Después se borra el sobre y se sube.

#### Desafío
Aceptá el pull request de Mia y traelo. Después aplicá el parche de Ada, borrá el `.patch` y subí todo.

#### Pasos
1. En la pestaña **GitHub**, tocá **Merge pull request**.
2. Traé el resultado: `git pull`.
3. Mirá el nombre del parche: `ls`.
4. Aplicalo: `git am 0001-Cuento-la-niebla.patch`.
5. Borrá el sobre: `rm 0001-Cuento-la-niebla.patch`.
6. Subí: `git push`.

#### Código inicial
```git
github: nuevo taller/libro
$ mkdir libro
$ cd libro
$ git init
$ printf "El tejón que no dormía\n\nHabía una vez un tejón.\nVivía entre libros.\n\nFin, por ahora.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git remote add origin https://github.com/taller/libro.git
$ git push -u origin main
mia$ git clone https://github.com/taller/libro.git
mia$ cd libro
ada$ git clone https://github.com/taller/libro.git
ada$ cd libro
mia$ git switch -c velas
mia$ echo "Las velas se prenden solas." > velas.txt
mia$ git add velas.txt
mia$ git commit -m "Enciendo las velas"
mia$ git push -u origin velas
github: pull request taller/libro velas
ada$ echo "La niebla huele a soga." > niebla.txt
ada$ git add niebla.txt
ada$ git commit -m "Cuento la niebla"
ada$ git format-patch -1
correo: ada
```

#### Estado esperado
```
al día = sí
carpeta = limpia
en taller/libro, historia de main contiene «Enciendo las velas» = sí
en taller/libro, historia de main contiene «Cuento la niebla» = sí
```

#### Solución
```git
github: merge taller/libro 1
git pull
git am 0001-Cuento-la-niebla.patch
rm 0001-Cuento-la-niebla.patch
git push
```

#### Al superarla
Las velas del muelle se prenden, una detrás de otra. La niebla se levanta. Del Nudo queda una sola soga, corta, hecha un ovillo, que tiembla.

—No era malo —dice Mia—. Nadie le decía por turno.

#### Imagen
- Las velas del muelle se encienden en fila y la niebla se levanta; Mia sostiene una vela y la paloma aterriza con un sobre. En el piso, un ovillo de soga chiquito tiembla.

### Micro-misión R02-N05-P5 · La segunda edición

```meta
lugar: El muelle, al amanecer
personajes: El Nudo Ciego, Ada, Mia, Kira, Bron, Colofón, Gheco
carta: Publicar | git tag v2 · git push origin v2 · git push origin --delete rama
recompensa: xp 50, oro 50
item: Señalador del Nudo
```

#### Escena
El libro está entero. Tiene cinco letras distintas, dos manchas y un mapa. Es el más lindo que salió del taller.

—Falta una cosa —dice {mentor}, y te alcanza la chapita de bronce—. Ponele nombre. Que se vea **desde el otro lado**.

#### Gheco sugiere
`git tag v2` marca la versión en tu compu. Las etiquetas **no viajan con el push**: hay que nombrarlas.

```bash
git push origin v2
```

Y una rama que ya se juntó se borra también de GitHub: `git push origin --delete velas`.

#### Desafío
Etiquetá la versión como `v2` y subí la etiqueta. Después borrá de GitHub la rama `velas`, que ya está juntada.

#### Pasos
1. Ponele nombre: `git tag v2`.
2. Subila: `git push origin v2`.
3. Borrá la rama de GitHub: `git push origin --delete velas`.
4. En la pestaña **GitHub** queda solo `main`, con su etiqueta.

#### Código inicial
```git
github: nuevo taller/libro
$ mkdir libro
$ cd libro
$ git init
$ printf "El tejón que no dormía\n\nHabía una vez un tejón.\nVivía entre libros.\n\nFin, por ahora.\n" > cuento.txt
$ git add cuento.txt
$ git commit -m "Empiezo el cuento"
$ git remote add origin https://github.com/taller/libro.git
$ git push -u origin main
mia$ git clone https://github.com/taller/libro.git
mia$ cd libro
mia$ git switch -c velas
mia$ echo "Las velas se prenden solas." > velas.txt
mia$ git add velas.txt
mia$ git commit -m "Enciendo las velas"
mia$ git push -u origin velas
github: pull request taller/libro velas
github: merge taller/libro 1
$ git pull
```

#### Estado esperado
```
etiqueta v2 = sí
en taller/libro, etiqueta v2 = sí
en taller/libro, ramas = main
al día = sí
```

#### Solución
```git
git tag v2
git push origin v2
git push origin --delete velas
```

#### Al superarla
La chapita suena en los dos puertos a la vez.

El Nudo Ciego, que ya es apenas un cordoncito, se acerca y se ata solo al lomo del libro. Es un **señalador**. Le queda perfecto.

Uno por uno, suben a los botes. Ada es la última. —¿Seguimos mañana? —pregunta.

{mentor} mira el mar, el libro, la aguja en tu mano. —Antes hay que coser esto —dice—. Pero sí. Mañana.

#### Imagen
- Amanecer en el muelle: todos (Ada, Mia, Kira, Bron, Colofón y Gheco) alrededor de un libro terminado con una chapita de bronce que dice «v2» y un cordón de soga como señalador. Los botes esperan; el faro brilla a lo lejos.

