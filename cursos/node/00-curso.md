# CURSO

```meta
slug: node
titulo: Node y Express: La Central
lenguaje: node
nivel: intermedio
descripcion_corta: El otro lado de la página: armá el servidor que contesta los pedidos. HTTP, REST, Express, MySQL, bcrypt y JWT, con un servidor que corre en tu navegador.
precio_raiz: 10
dias_abono: 30
destacado: si
proximamente: no
publicado: si
micromisiones_completan: si
```

### Descripción

Cuando una página muestra una lista de productos, esa lista vino de algún lado. La página la **pidió** y del otro lado un **servidor** se la contestó. En este curso vas a escribir ese otro lado, con **Node** (JavaScript fuera del navegador) y **Express**, la biblioteca más usada para armar servidores con él.

Se aprende en orden y sin saltear nada: primero qué viaja en un pedido y en una respuesta, después qué es **REST** y cómo se nombran bien las rutas, y con eso, Express, la base de datos **MySQL**, las contraseñas con **bcrypt** y los pases con **JWT**. Es el programa de una materia universitaria de programación web, explicado desde cero.

Debajo de la Feria de las Luces hay una ciudad que nadie ve: **la Central**. Todo lo que se pide arriba baja por un cable, y alguien lo atiende. **Nima**, la arquera, se pasó la vida soltando flechas y esperando respuestas. Ahora va a conocer quién las contesta.

**Conviene saber JavaScript** hasta las promesas (`async` y `await`), por ejemplo con el curso de la Feria de las Luces. No es obligatorio: lo que hace falta de ahí se vuelve a explicar acá.

Tu servidor corre **en este navegador**, con los paquetes de verdad. No hace falta instalar nada para hacer el curso, y cada micro-misión muestra los pedidos que le llegan y lo que contesta.

> Qué hace falta: nada para empezar. Para tus propios proyectos, **Node.js**, VS Code y, desde la rama de la base de datos, **MySQL o MariaDB**. En la Clase 0 se explica cómo instalar todo, en Windows y en Linux.

### Temario

- Clase 0: Node fuera del navegador, módulos, `package.json`, archivos y tu primer servidor
- HTTP: qué viaja en un pedido y en una respuesta, los verbos y los códigos
- REST: recursos y rutas bien nombradas, las seis restricciones y lo que se gana
- Express: rutas, `Router`, *middlewares* y errores en un solo lugar
- MySQL: consultas seguras, altas, bajas y cambios, relaciones, páginas y transacciones
- Validar lo que llega y ordenar el proyecto en capas: rutas, servicio y datos
- Seguridad: bcrypt, registro, login, JWT, `passport-jwt`, roles y CORS
- Probar y publicar la API: pruebas automáticas, configuración, un servidor en internet y conectarla con una página
- Senda extra, la Biblioteca de exámenes: repaso para rendir, con verdadero o falso, opciones, rutas, códigos y errores para encontrar

# DICCIONARIO

| clave | singular | plural | género | descripción | historia | ámbito |
|---|---|---|---|---|---|---|
| coin.course | fusible | fusibles | m | La moneda de la Central: un tubito de vidrio con un hilo de luz verde adentro. Cada fusible prende un sector apagado. | | curso |
| mentor.name | Telma | | f | La Operadora de la Central: un pulpo enorme con auriculares, que atiende ocho cables a la vez. | Telma es un pulpo del color del cobre viejo, con las ventosas verdes encendidas y unos auriculares de bronce. Tiene **una sola cabeza y ocho brazos**: nunca se queda esperando que un cable termine; enchufa, sigue con otro y vuelve cuando suena. Atiende la Central desde antes de que hubiera Feria. Repite siempre lo mismo: **«Del otro lado siempre hay alguien esperando»**. | curso |
| world.region | la Central, la ciudad de abajo | | f | La región del mundo cuya lengua arcana es Node. | | curso |
| story.course_intro | Debajo de la Feria | | m | | Una noche, la Feria de las Luces parpadea. **Nima**, la arquera, suelta una flecha de luz para preguntar qué pasa, como aprendió. La flecha sale, cae por una reja de la avenida, y **no vuelve nunca**.<br><br>Nima levanta la reja y baja. Abajo hay una ciudad entera: pasillos de cobre, miles de cables y un tablero del tamaño de una plaza. Frente al tablero hay un pulpo con auriculares. —Acá llegan todas tus flechas —dice—. Soy {mentor}. Yo las contesto. O las contestaba: tengo media Central sin luz y ocho brazos que no alcanzan.<br><br>Nima siempre estuvo del lado que pide. Esta vez va a aprender a **contestar**. Esa lengua es la misma de la Feria, JavaScript, pero acá abajo no hay ventanas: se llama **Node**. Cada tema que domines te da fusibles para prender el siguiente sector de {region}. | curso |
| story.branch_completed | Un sector con luz | | m | | Los pasillos se prenden uno detrás del otro, con un zumbido verde. Arriba, en la Feria, alguien pregunta algo y esta vez le contestan. {mentor} levanta tres brazos a la vez: es su manera de aplaudir. | curso |
| story.course_completed | La silla de la Operadora | | f | | El tablero entero está encendido. {mentor} se saca los auriculares, los limpia con el borde de un brazo y se los pone a Nima. —Un rato —dice—. Hace trece años que no subo a comer pan con miel.<br><br>Nima se sienta. Suena un cable. Del otro lado siempre hay alguien esperando. | curso |
| story.portal_piece | El pedido que sigue esperando | | m | La pieza del misterio del portal que se lee al terminar este curso (Mis Crónicas). | En el registro de la Central hay un renglón de hace trece años que nunca se cerró. Dice: `GET /portal`. Lo mandó el Vidriero. Al lado, donde va el número de la respuesta, no hay nada. {mentor} apoya un brazo en ese cable todas las noches. —No se cortó —dice—. **Sigue tibio.** | curso |
| beast.slime | slime | slimes | m | Nace de la escritura: una llave sin cerrar o un JSON con una coma de más. | Los slimes de la Central son de grasa verde y se meten entre los enchufes. Una coma de más en un JSON y ya hay uno adentro: el pedido llega, pero nadie lo entiende. | curso |
| beast.goblin | goblin | goblins | m | Nace de los tipos: un `'2'` que tenía que ser `2`. | Todo lo que viene en una dirección es texto. Los goblins de la Central lo saben y lo esconden: te dan un «2» y vos creés que es un 2. | curso |
| beast.skeleton | esqueleto | esqueletos | m | Nace de lo que no existe: un módulo, un archivo o una ruta. | Son de cable pelado. Contestan `ERR_MODULE_NOT_FOUND` y señalan un pasillo que nadie construyó. | curso |
| beast.orc | orco | orcos | m | Nace de leer adentro de algo que no está. | El orco mete la mano en un cajón vacío y tira abajo el servidor entero. | curso |
| beast.ogre | ogro | ogros | m | Nace de contestar mal: el número que no es, o dos veces, o nunca. | El ogro no hace ruido. El servidor anda, pero contesta algo que no es, y quien preguntó le cree. | curso |
| beast.troll | troll | trolls | m | Nace de lo que el servidor se acuerda y no debería: el estado entre un pedido y otro. | El troll se sienta en el medio del tablero y mezcla los cables: lo que pidió uno le llega a otro. | curso |
| beast.dragon | dragón | dragones | m | Guardián de los jefes: muchos pedidos juntos, cada uno con su trampa. | Un dragón de la Central está hecho de cables enredados. Se vence contestando de a un pedido, con el número justo. | curso |

## R00-N01 · Clase 0 · La ciudad de abajo

```meta
tipo: raiz
criatura: esqueleto
temas: node.basico, node.npm, node.archivos
usa: js.modulos, js.fetch, arch.json
```

### Crónica

La Feria parpadea. Es un segundo, pero Nima lo ve: todos los faroles a la vez. Suelta una flecha de luz para preguntar qué pasa. La flecha dobla en el aire, se mete por una reja de la avenida y **no vuelve**.

Nima espera. Antes no sabía esperar; ahora sí. Pero pasa el tiempo y no vuelve nada.

Levanta la reja y baja. La escalera es de cobre y está tibia. Al fondo hay una ciudad sin cielo: miles de cables, pasillos a oscuras y un tablero enorme con ocho luces prendidas. Frente a cada luz hay un brazo. Todos los brazos son del mismo pulpo.

—Esperame —dice el pulpo, sin darse vuelta. Enchufa, desenchufa y tacha un renglón—. Ahora sí. Vos sos la de las flechas. Las contesto hace años. Soy **{mentor}**.

—La última no volvió —dice Nima.

—Porque media Central está sin luz. —Le alcanza unos auriculares—. Allá arriba aprendiste a **pedir**. Acá abajo se aprende a **contestar**. Es la misma lengua, pero no busques las ventanas: no hay.

### Objetivos

- Saber qué es **Node** y qué tiene que no tiene el navegador, y al revés.
- Separar un programa en **módulos** con `import` y `export`.
- Saber para qué sirve el **`package.json`** y qué hace **npm**.
- Leer un archivo con **`await`** y leer la **configuración** que llega de afuera.
- Encender tu **primer servidor** y contestar un pedido.
- Dejar tu compu lista para practicar, en Windows o en Linux.

### Antes de empezar

- Conviene saber lo básico de **JavaScript**: variables con `const`, funciones, objetos y listas. Está en la Feria de las Luces, R00 y R01.
- Nunca hiciste un servidor: perfecto, empezamos de cero.

### Explicación

#### Requisitos: qué instalar en tu compu
Para hacer el curso **no hace falta instalar nada**: todo corre en el navegador. Esto es **para practicar en tu compu** y para tus proyectos.

**1. Node.js** (versión 22.22 o más nueva; hoy conviene la **24 LTS**). Trae también **npm**.
- **Windows:** entrá a [nodejs.org/es/download](https://nodejs.org/es/download), bajá el instalador `.msi` de la versión **LTS** e instalalo dejando todo como viene.
- **Linux:** en esa misma página elegí Linux y **nvm**, y copiá los comandos. (Ojo: `sudo apt install nodejs` en Ubuntu suele instalar una versión vieja.)
- **Para comprobar que quedó:** abrí **PowerShell** (Windows) o la **terminal** (Linux) y escribí:

```bash
node -v
npm -v
```

La primera tiene que decir `v22.22` o un número más alto.

**2. Un editor:** [VS Code](https://code.visualstudio.com). Adentro, instalá la extensión **REST Client** (de Huachao Mao): sirve para mandar pedidos desde un archivo `.http`, igual que acá.

**3. La base de datos** (recién para la rama de la base; podés dejarlo para después):
- **Windows:** [MySQL Community](https://dev.mysql.com/downloads/installer/). El instalador trae **MySQL Workbench**. Anotá la clave que elijas para `root`.
- **Linux:** `sudo apt install mariadb-server`. MariaDB habla el mismo idioma que MySQL.
- **Para comprobar que quedó:** `mysql --version`.

**Tu primer proyecto**, en PowerShell o en la terminal:

```bash
mkdir mi-central
cd mi-central
npm init -y
npm pkg set type=module
npm install express
```

- `mkdir` crea la carpeta y `cd` entra en ella.
- `npm init -y` crea el `package.json`, la ficha del proyecto.
- `npm pkg set type=module` avisa que vas a usar `import` (más abajo se explica).
- `npm install express` baja Express. Lo vas a usar en la rama que sigue.

Después creá un archivo `index.js`, escribí tu programa y ejecutalo con `node index.js`. Un servidor queda encendido hasta que lo cortás con **Ctrl+C**.

#### Qué es Node
**Node** es un programa que ejecuta JavaScript **fuera del navegador**. La lengua es la misma: `const`, funciones, objetos, `map`, `await`. Lo que cambia es lo que hay alrededor.

| | Navegador | Node |
|---|---|---|
| `document` y `window` (la página) | sí | **no** |
| `console`, `JSON`, `fetch` | sí | sí |
| Leer y escribir archivos de la compu | no | sí |
| Atender los pedidos de otros | no | **sí** |

Un programa que atiende pedidos de otros se llama **servidor**. Quien los hace (una página, una app de celular) es el **cliente**.

#### Los módulos: un programa en varios archivos
Cada archivo es un **módulo**. Lo que hay adentro no se ve desde afuera, salvo lo que se marca con **`export`**. Para usarlo en otro archivo se pide con **`import`**:

```javascript
// saludos.js
export function saludar(nombre) {
  return `Hola, ${nombre}`;
}
```
```javascript
// index.js
import { saludar } from './saludos.js';
console.log(saludar('Nima'));
```

Hay tres clases de módulos, y se distinguen por cómo se escriben:

| Se escribe | Qué es |
|---|---|
| `'./saludos.js'` | un archivo **tuyo**: empieza con `./` y lleva la extensión `.js` |
| `'node:http'` | un módulo que **ya viene con Node**: empieza con `node:` |
| `'express'` | un paquete que **bajaste con npm**: el nombre solo |

> En código más viejo vas a ver `const express = require('express')`. Es la forma anterior de hacer lo mismo. Acá usamos `import`, que es la actual.

#### `package.json` y npm
**npm** es el programa que baja código que escribieron otros (los **paquetes**). El `package.json` es la ficha del proyecto: su nombre y qué paquetes necesita.

```json
{
  "name": "la-central",
  "type": "module",
  "scripts": { "dev": "node --watch index.js" },
  "dependencies": { "express": "^5.2.1" }
}
```

- `"type": "module"` permite usar `import`.
- `"scripts"` son atajos: `npm run dev` ejecuta lo que dice ahí. `--watch` reinicia el programa cada vez que guardás.
- `"dependencies"` son los paquetes que usa.
- Lo bajado queda en la carpeta **`node_modules`**, que es enorme y **no se sube a Git**: se vuelve a bajar con `npm install`.

#### Leer un archivo: esperar sin quedarse quieto
Leer del disco tarda. Node no se queda mirando: pide el archivo, sigue con otra cosa y vuelve cuando llegó. Por eso `readFile` (leer archivo) devuelve una **promesa**: algo que todavía no está, pero va a llegar. Con **`await`** (esperá) se espera el resultado:

```javascript
import { readFile } from 'node:fs/promises';

const texto = await readFile('pedidos.json', 'utf8');
const pedidos = JSON.parse(texto);
```

- `'utf8'` dice que el archivo es texto (con tildes y eñes).
- **JSON** es una forma de escribir datos como texto. `JSON.parse` lo convierte en objetos y listas para usar.

#### La configuración llega de afuera
Hay datos que cambian de una compu a otra, como el puerto o una clave. No se escriben en el programa: se leen de **`process.env`** (*environment*, el entorno). Suelen estar en un archivo llamado **`.env`**:

```
PUERTO=4000
```
```javascript
const puerto = process.env.PUERTO ?? 3000;
```

`??` quiere decir «y si no hay nada, esto otro». Acá el `.env` se lee solo; en tu compu se pide así: `node --env-file=.env index.js`.

#### Tu primer servidor
```javascript
import { createServer } from 'node:http';

const servidor = createServer((req, res) => {
  res.end('Hola desde la Central');
});

servidor.listen(3000);
```

- `createServer` (crear servidor) recibe **una función tuya**. Node la llama **cada vez que llega un pedido**.
- **`req`** (*request*) es el pedido que llegó. **`res`** (*response*) es la respuesta que vas a mandar.
- `res.end(…)` manda el texto y termina la respuesta.
- `listen(3000)` (escuchá) deja el servidor atento en el **puerto** 3000. Un puerto es el número de la puerta: una compu tiene miles, y cada programa atiende en la suya.

Con eso encendido en tu compu, abrís `http://localhost:3000` en el navegador y ves el texto. **`localhost`** quiere decir «esta misma compu».

#### Dónde corre acá
Al tocar **Ejecutar**, tu servidor se enciende en una caja aislada de tu navegador. Ahí mismo se le mandan los pedidos de la consigna, y en la salida ves cada uno:

```
→ GET /
← 200 OK
Hola desde la Central
```

`→` es el pedido que llegó y `←` es lo que contestó tu servidor. Ningún pedido sale a internet.

### Código de ejemplo

`index.js`

```javascript
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { saludar } from './saludos.js';

// 1. Un archivo del proyecto, convertido en objetos.
const faroles = JSON.parse(await readFile('faroles.json', 'utf8'));
console.log(`Hay ${faroles.length} faroles anotados`);

// 2. La configuración llega de afuera; si no, 3000.
const puerto = process.env.PUERTO ?? 3000;

// 3. El servidor: esta función se llama con cada pedido.
const servidor = createServer((req, res) => {
  res.end(saludar('la Central'));
});

servidor.listen(puerto, () => {
  console.log(`Escuchando en el puerto ${puerto}`);
});
```

`saludos.js`

```javascript
export function saludar(lugar) {
  return `Hola desde ${lugar}`;
}
```

`faroles.json`

```json
[
  { "id": 1, "calle": "norte" },
  { "id": 2, "calle": "sur" }
]
```

`pedidos.http`

```http
### El primer pedido
GET http://localhost:3000/
```

### Salida esperada

```
Hay 2 faroles anotados
Escuchando en el puerto 3000

→ GET /
← 200 OK
Hola desde la Central
```

### ¿Para qué sirve?

Casi todo lo que usás en internet tiene un servidor atrás: la lista de pedidos de una app de comidas, los mensajes de un chat, las notas de la facultad. La pantalla muestra; el servidor guarda, revisa y contesta. Con Node, quien ya sabe JavaScript puede hacer los dos lados sin cambiar de lenguaje.

### Errores habituales

**Esqueleto: falta el `./` o la extensión.** Sin `./`, Node cree que es un paquete de npm:
```
Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'saludos.js'
```
Va `'./saludos.js'`, completo.

**Esqueleto: `document` no existe.** En Node no hay página:
```
ReferenceError: document is not defined
```

**Ogro sin mensaje: olvidar el `await`.** El programa no falla, pero en la variable queda la promesa y no el texto. Al mostrarla sale `Promise { <pending> }` (pendiente).

**Slime: un JSON mal escrito.** JSON es más estricto que JavaScript: las claves y los textos van con comillas **dobles**, no lleva coma al final y no acepta comentarios.

**Troll: el puerto ocupado.** En tu compu, si quedó otro servidor encendido:
```
Error: listen EADDRINUSE: address already in use :::3000
```
Buscá la otra terminal y cortalo con **Ctrl+C**.

### Prueba del sello

1. ¿Qué tiene Node que no tiene el navegador? ¿Y al revés?
2. ¿Cómo se sabe, mirando el `import`, si un módulo es tuyo, de Node o de npm?
3. ¿Por qué `node_modules` no se sube a Git?
4. ¿Qué pasa si te olvidás el `await` delante de `readFile`?
5. ¿Qué son `req` y `res`?

### Referencias

- [Introducción a Node.js](https://nodejs.org/es/learn/getting-started/introduction-to-nodejs) · la guía oficial, en castellano
- [`node:http`](https://nodejs.org/docs/latest/api/http.html) · la referencia del módulo de servidores, en inglés
- [Módulos de JavaScript](https://developer.mozilla.org/es/docs/Web/JavaScript/Guide/Modules) · `import` y `export` a fondo, en MDN

### Micro-misión R00-N01-P1 · La primera luz

```meta
lugar: La escalera de cobre
personajes: Nima, Telma, Gheco
carta: console.log | console.log('texto') muestra un texto · en Node sale en la terminal · el texto va entre comillas
recompensa: xp 10, oro 10
```

#### Escena
El primer pasillo está a oscuras. Telma señala un interruptor con un brazo, mientras con los otros siete sigue atendiendo. —Si está todo bien, decilo. Acá nadie ve lo que hacés: se escucha lo que decís.

#### Gheco sugiere
**Node** ejecuta JavaScript fuera del navegador. No hay página donde mostrar algo, así que un programa habla por la **consola**: la ventana de texto donde corre.

`console.log(…)` muestra en la consola lo que le pongas entre paréntesis. Si es un texto, va entre comillas:

```javascript
console.log('Hola');
```

#### Desafío
Hacé que el programa avise: `La Central está encendida`.

#### Pasos
1. Buscá las comillas vacías, adentro de `console.log('')`.
2. Entre las dos comillas escribí `La Central está encendida`, igual, con su tilde.
3. Tocá **Ejecutar** (la primera vez tarda un poco, porque baja Node).

#### Código inicial
```javascript
console.log('');
```

#### Salida esperada
```
La Central está encendida
```

#### Solución
```javascript
console.log('La Central está encendida');
```

#### Al superarla
Una lámpara verde se prende sobre la escalera, y después otra. —Una —cuenta Telma—. Faltan cuatro mil.

#### Imagen
- Una escalera de caracol de cobre que baja a una ciudad subterránea llena de cables, con una sola lámpara verde encendida.
- Nima, de espaldas en el primer escalón de abajo, con la mano en un interruptor grande.
- Al fondo, Telma (pulpo enorme color cobre viejo, ventosas verdes encendidas, auriculares de bronce) frente a un tablero de cables.

### Micro-misión R00-N01-P2 · Acá no hay ventanas

```meta
lugar: El pasillo sin ventanas
personajes: Nima, Gheco, Telma
criatura: esqueleto
carta: Node y el navegador | document existe solo en el navegador · process existe solo en Node · typeof dice qué es algo
recompensa: xp 10, oro 10
```

#### Escena
Nima busca una ventana para orientarse. No hay ninguna. —En la Feria había **página** —dice Gheco, colgado de un cable—. Acá abajo, no. Hay otra cosa.

#### Gheco sugiere
En el navegador, `document` es la página. En Node no hay página, pero hay **`process`** (proceso): el programa que está corriendo, con sus datos.

Para preguntar qué es algo sin que el programa falle se usa **`typeof`** (tipo de). Si no existe, contesta `undefined` (sin definir); si es un objeto, contesta `object`.

```javascript
console.log(typeof document);
```

#### Desafío
Abajo del renglón que pregunta por `document`, preguntá por `process`.

#### Pasos
1. Copiá el renglón `console.log(typeof document);` y pegalo abajo.
2. En el de abajo, cambiá `document` por `process`.
3. Tocá **Ejecutar**: primero dice `undefined` y después `object`.

#### Código inicial
```javascript
console.log(typeof document);
```

#### Salida esperada
```
undefined
object
```

#### Solución
```javascript
console.log(typeof document);
console.log(typeof process);
```

#### Al superarla
—Entonces no estoy perdida —dice Nima—. Estoy en otro lado. Un esqueleto de cable pelado, que buscaba una ventana desde hacía años, se sienta a pensarlo.

#### Imagen
- Un pasillo largo de cobre con marcos de ventana tapiados por cables, iluminado por lámparas verdes.
- Nima toca con la mano un marco sin ventana; Gheco cuelga cabeza abajo de un cable.
- Un esqueleto hecho de cable pelado, sentado en el piso, pensativo.

### Micro-misión R00-N01-P3 · El saludo está en otro cajón

```meta
lugar: El armario de los saludos
personajes: Nima, Telma
criatura: esqueleto
carta: import y export | export lo deja salir · import { algo } from './archivo.js' lo trae · con ./ y con .js
recompensa: xp 15, monedas 3
```

#### Escena
Telma tiene un saludo distinto para cada cliente, guardado en un armario aparte. —No los copies —advierte—. Pedilos. Si mañana cambio uno, cambia para todos.

#### Gheco sugiere
Un programa se puede repartir en varios archivos, y cada uno es un **módulo**. En `saludos.js` (lo ves abajo del editor) hay una función con **`export`** adelante: eso la deja salir del archivo.

Para usarla desde otro archivo se la trae con **`import`**, al principio de todo:

```javascript
import { nombreDeLaFuncion } from './archivo.js';
```

- El nombre va entre **llaves** `{ }`.
- `./` quiere decir «en esta misma carpeta». Sin eso, Node la busca entre los paquetes de npm.
- La extensión `.js` también va.

#### Desafío
Traé la función `saludar` del archivo `saludos.js`. El resto ya está escrito.

#### Pasos
1. En el primer renglón, donde está el comentario, escribí `import { saludar } from './saludos.js';`.
2. Tocá **Ejecutar**.

#### Archivos
saludos.js
```javascript
export function saludar(nombre) {
  return `Central, buenas noches. Atiende ${nombre}.`;
}
```

#### Código inicial
```javascript
// Traé saludar de ./saludos.js

console.log(saludar('Nima'));
```

#### Salida esperada
```
Central, buenas noches. Atiende Nima.
```

#### Solución
```javascript
import { saludar } from './saludos.js';

console.log(saludar('Nima'));
```

#### Al superarla
—«Atiende Nima» —repite Nima, bajito. Nunca le había tocado decirlo. Telma finge que no escuchó, pero una ventosa le brilla más.

#### Imagen
- Un armario de madera y bronce con cientos de cajoncitos iluminados por dentro.
- Nima abre un cajón del que sale una cinta de luz verde; tiene puestos unos auriculares de bronce.
- Un brazo de Telma, con ventosas verdes, señala el cajón.

### Micro-misión R00-N01-P4 · La ficha del proyecto

```meta
lugar: La mesa de entradas
personajes: Nima, Gheco
criatura: slime
carta: package.json | la ficha del proyecto · "type": "module" permite usar import · "dependencies" son los paquetes de npm
recompensa: xp 15, monedas 3
```

#### Escena
En la mesa de entradas, cada proyecto tiene su ficha. La de Nima está por la mitad, y sobre el papel hay un slime verde que se acomoda justo donde falta algo.

#### Gheco sugiere
El **`package.json`** es la ficha de un proyecto de Node. Está escrito en **JSON**, que se parece a un objeto de JavaScript, pero es más estricto:

- las claves y los textos van con comillas **dobles**;
- entre un dato y el siguiente va una **coma**;
- después del último **no** va coma.

El renglón `"type": "module"` avisa que el proyecto usa `import`. El programa `index.js` (abajo del editor) lee la ficha y cuenta lo que dice.

#### Desafío
Agregale a la ficha el dato `type`, con el valor `module`.

#### Pasos
1. Al final del renglón de `"version"`, agregá una **coma**.
2. Abajo escribí `"type": "module"`, sin coma al final.
3. Tocá **Ejecutar**.

#### Archivo
package.json

#### Archivos
index.js
```javascript
import { readFile } from 'node:fs/promises';

const ficha = JSON.parse(await readFile('package.json', 'utf8'));

console.log(`Proyecto: ${ficha.name}`);
console.log(`Versión: ${ficha.version}`);
console.log(ficha.type === 'module' ? 'Puede usar import' : 'Todavía no puede usar import');
```

#### Código inicial
```json
{
  "name": "la-central",
  "version": "1.0.0"
}
```

#### Salida esperada
```
Proyecto: la-central
Versión: 1.0.0
Puede usar import
```

#### Solución
```json
{
  "name": "la-central",
  "version": "1.0.0",
  "type": "module"
}
```

#### Al superarla
El slime se queda sin lugar y se escurre por el borde de la mesa. La ficha entra en su cajón con un *clac*.

#### Imagen
- Una mesa de entradas antigua de madera con bandejas de bronce llenas de fichas luminosas (sin texto legible).
- Nima escribe en una ficha con una pluma de luz amarilla; Gheco mira por encima de su hombro.
- Un slime verde se escurre por el borde de la mesa.

### Micro-misión R00-N01-P5 · La promesa en la mano

```meta
lugar: El archivo de los pedidos
personajes: Nima, Telma
criatura: ogro
carta: await y readFile | readFile('archivo', 'utf8') lee un archivo · tarda: devuelve una promesa · await espera el resultado
recompensa: xp 15, monedas 4
```

#### Escena
Nima pide la lista de los pedidos de hoy. El archivo le devuelve un sobre cerrado que dice *pendiente*. —Lo agarraste antes de que llegara —dice Telma—. Yo creía que eso ya lo habías aprendido.

#### Gheco sugiere
Leer un archivo del disco **tarda** un instante. Node no se queda esperando de brazos cruzados: `readFile` (leer archivo) pide el archivo y sigue con lo suyo, así que **no te entrega el texto en el momento**. Te entrega una **promesa**: un vale que dice «el texto va a llegar». Si usás ese vale como si fuera el texto, no funciona: te quedás con el sobre cerrado.

**`await`** (esperá) se pone adelante y frena ahí hasta que el texto llega. Recién entonces el programa sigue, ya con el texto en la mano:

```javascript
const texto = await readFile('pedidos.json', 'utf8');
```

- **`const`** le pone un **nombre** a un dato para poder usarlo después. Acá, el texto del archivo queda guardado con el nombre `texto`.
- Mirá el archivo **`pedidos.json`**, abajo del editor: es una **lista** (va entre corchetes `[ ]`) de pedidos, y cada pedido es un objeto con sus datos (`id`, `cliente`, `pide`). Pero el archivo es texto: para el programa, por ahora, es una tira de letras.
- **`JSON.parse(texto)`** toma ese texto y lo convierte en una **lista de verdad**, con la que el programa ya puede trabajar. La guardamos con el nombre `pedidos`.

Con la lista `pedidos` en la mano:

- **`pedidos.length`** dice **cuántos** hay (acá, 3).
- **`pedidos[0]`** es el **primero** de la lista. Se cuenta desde **cero**: `pedidos[0]` es el primero y `pedidos[1]` el segundo. Y `pedidos[0].cliente` es el `cliente` de ese primer pedido.

Para armar un texto con datos adentro se usan las **comillas invertidas** (`` ` ``, la tecla que está al lado del 1), en vez de las comillas comunes. Todo lo que pongas entre `${ }` se reemplaza por su valor:

```javascript
console.log(`Hoy hay ${pedidos.length} pedidos`);   // Hoy hay 3 pedidos
```

#### Desafío
El programa falla porque no espera el archivo. Arreglalo.

#### Pasos
1. Tocá **Ejecutar** y mirá el error: `JSON.parse` recibió una promesa en lugar de un texto.
2. En el renglón de `readFile`, escribí `await` entre el `=` y `readFile`.
3. Tocá **Ejecutar** otra vez.

#### Archivos
pedidos.json
```json
[
  { "id": 1, "cliente": "Doña Mirta", "pide": "harina" },
  { "id": 2, "cliente": "Bruno", "pide": "blancos" },
  { "id": 3, "cliente": "Bengala", "pide": "mecha" }
]
```

#### Código inicial
```javascript
import { readFile } from 'node:fs/promises';

const texto = readFile('pedidos.json', 'utf8');
const pedidos = JSON.parse(texto);

console.log(`Pedidos de hoy: ${pedidos.length}`);
console.log(`El primero es de ${pedidos[0].cliente}`);
```

#### Salida esperada
```
Pedidos de hoy: 3
El primero es de Doña Mirta
```

#### Solución
```javascript
import { readFile } from 'node:fs/promises';

const texto = await readFile('pedidos.json', 'utf8');
const pedidos = JSON.parse(texto);

console.log(`Pedidos de hoy: ${pedidos.length}`);
console.log(`El primero es de ${pedidos[0].cliente}`);
```

#### Al superarla
El sobre se abre solo. Nima lee el primer nombre y sonríe: hace años que le compra pan con miel a Doña Mirta, y nunca supo que sus pedidos bajaban hasta acá.

#### Imagen
- Un archivo enorme de cajones metálicos con tubos neumáticos de cobre por donde bajan sobres de luz.
- Nima recibe un sobre brillante que se abre y deja salir una luz amarilla.
- Telma, al fondo, la mira de reojo con los brazos ocupados en cables.

### Micro-misión R00-N01-P6 · El número de la puerta

```meta
lugar: La pared de las puertas
personajes: Nima, Gheco
criatura: goblin
carta: process.env y ?? | process.env.PUERTO lee la configuración · a ?? b usa b si a no está · el .env no se sube a Git
recompensa: xp 10, oro 10
```

#### Escena
Una pared entera de puertas numeradas. —¿En cuál atiendo? —pregunta Nima. —Depende de la noche —dice Gheco—. Por eso no se escribe en la puerta: se anota en un papelito aparte.

#### Gheco sugiere
Un servidor atiende en un **puerto**: el número de la puerta. Ese número puede cambiar de una compu a otra, así que no se escribe en el programa. Se guarda en un archivo llamado **`.env`** y se lee con **`process.env`**, que es un objeto con toda esa configuración.

`process.env.PUERTO` lee el dato que se llama `PUERTO`. Por si no está anotado, se usa **`??`**, que quiere decir «y si no hay nada, esto otro»:

```javascript
const color = process.env.COLOR ?? 'verde';
```

#### Desafío
Leé `PUERTO` de la configuración. Si no está, que sea `3000`.

#### Pasos
1. Mirá el archivo `.env`, abajo del editor: dice `PUERTO=4000`.
2. Cambiá el `3000` por `process.env.PUERTO ?? 3000`.
3. Tocá **Ejecutar**: tiene que atender en el 4000.

#### Archivos
.env
```
PUERTO=4000
```

#### Código inicial
```javascript
const puerto = 3000;

console.log(`Hoy atiendo en la puerta ${puerto}`);
```

#### Salida esperada
```
Hoy atiendo en la puerta 4000
```

#### Solución
```javascript
const puerto = process.env.PUERTO ?? 3000;

console.log(`Hoy atiendo en la puerta ${puerto}`);
```

#### Al superarla
La puerta 4000 se abre con un zumbido. Atrás hay una silla, una lámpara y un cable que ya está sonando.

#### Imagen
- Una pared altísima de puertitas de bronce iguales, con lucecitas; una sola abierta, con luz verde adentro.
- Nima compara un papelito con la puerta abierta; Gheco señala desde arriba del marco.

### Micro-misión R00-N01-P7 · Tu primer servidor

```meta
lugar: La silla de Nima
personajes: Nima, Telma, Gheco
criatura: esqueleto
carta: createServer | se llama a tu función con cada pedido · req es lo que llegó, res es lo que contestás · res.end(texto) manda y termina
recompensa: xp 20, oro 15
```

#### Escena
El cable suena. Nima mira a Telma, pero Telma tiene los ocho brazos ocupados. —Atendé vos —dice—. Del otro lado siempre hay alguien esperando.

#### Gheco sugiere
Un **servidor** es un programa que espera pedidos y los contesta. `createServer` (crear servidor) recibe una función tuya, y Node la llama **cada vez que llega un pedido**. Le pasa dos cosas:

- **`req`** (*request*, pedido): lo que llegó;
- **`res`** (*response*, respuesta): con lo que vas a contestar.

`res.end('texto')` manda el texto y termina la respuesta. `listen(3000)` deja el servidor escuchando en el puerto 3000.

En la salida, `→` es el pedido que llegó y `←` es lo que contestaste. `200 OK` quiere decir «salió bien»; los números se ven en el nodo 3 de la rama que sigue.

#### Desafío
Contestá con el texto `Central, buenas noches`.

#### Pasos
1. Adentro de la función, donde está el comentario, escribí `res.end('Central, buenas noches');`.
2. Tocá **Ejecutar**. Si te olvidás ese renglón, el pedido se queda esperando para siempre.

#### Pedidos
```http
### Alguien llama desde la Feria
GET http://localhost:3000/
```

#### Código inicial
```javascript
import { createServer } from 'node:http';

const servidor = createServer((req, res) => {
  // Contestá acá
});

servidor.listen(3000);
```

#### Salida esperada
```
→ GET /
← 200 OK
Central, buenas noches
```

#### Solución
```javascript
import { createServer } from 'node:http';

const servidor = createServer((req, res) => {
  res.end('Central, buenas noches');
});

servidor.listen(3000);
```

#### Al superarla
Del otro lado hay un silencio, y después una voz que Nima conoce: —¡Contestaron! —grita Tati, allá arriba, en el puesto de tiro—. ¡Contestó alguien!

Nima se queda con la ficha del cable en la mano. Toda la vida soltó flechas. Es la primera vez que **atrapa** una.

#### Imagen
- Un puesto de operadora con una silla alta, un tablero de cables y una lámpara verde, en una ciudad subterránea.
- Nima, sentada con auriculares de bronce, sostiene una ficha de cable que brilla en amarillo, con cara de sorpresa feliz.
- Telma, al lado, con los ocho brazos ocupados, la mira de reojo; Gheco festeja sobre el tablero.
