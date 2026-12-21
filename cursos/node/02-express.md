# RAMA R02 · El Expreso: rutas y middlewares

```meta
tipo: tronco
posicion: 2
```

Express, la biblioteca con la que se escriben los servidores de Node: rutas, datos que llegan, un CRUD entero, la cinta de *middlewares*, `Router` y los errores en un solo lugar.

## R02-N01 · El primer tren: Express

```meta
tipo: tema
padre: R01-N06
precio: 10
criatura: ogro
temas: node.express
usa: web.http, web.api-rest, node.npm
```

### Crónica

El tren entra en la Central despacio, con un suspiro de vapor verde. Es de bronce y mide más que tres pasillos. Del primer vagón baja un **quirquincho** de gorra azul, con un reloj en cada bolsillo.

—Doce y cuatro —dice—. Cuatro minutos tarde. No se repite. Soy **Quirque**, maquinista del **Expreso**.

Mira los renglones que Nima escribió para el Contestador: el verbo, la ruta, el código, la cabecera, el texto. Todo a mano, uno por uno.

—Muy prolijo —reconoce—. ¿Y va a hacer eso para cuatro mil faroles?

Nima niega con la cabeza. Quirque abre la puerta del vagón. Adentro hay rieles, palancas y una fila de carteles en blanco. —Suba. Usted diga **qué verbo, qué ruta y quién atiende**. Del resto se encarga el tren.

### Objetivos

- Saber qué es **Express** y qué trabajo ahorra.
- Crear la aplicación y escribir rutas con **`app.get`** y **`app.post`**.
- Contestar con **`res.json`** y elegir el código con **`res.status`**.
- Saber que Express revisa las rutas **en orden**.

### Antes de empezar

- La rama R01 completa: verbos, rutas y códigos.

### Explicación

#### Qué es Express
Con `node:http` escribiste todo a mano: comparar el verbo y la ruta, poner el código, avisar que es JSON, convertir a texto. **Express** es una biblioteca que hace esas tareas repetidas. No cambia lo que viaja por el cable: siguen siendo los mismos pedidos y las mismas respuestas. Por dentro, usa el `node:http` que ya conocés.

Se baja con npm, una vez por proyecto. En tu compu:

```bash
npm install express
```

#### El servidor más chico
```javascript
import express from 'express';

const app = express();

app.get('/faroles', (req, res) => {
  res.json([{ id: 1, calle: 'norte' }]);
});

app.listen(3000);
```

- **`express()`** crea la aplicación. Por costumbre se guarda en `app`.
- **`app.get(ruta, función)`** dice: «cuando llegue un GET a esta ruta, atendelo con esta función».
- **`res.json(datos)`** convierte los datos a JSON, pone el `Content-Type` y contesta.
- **`app.listen(3000)`** deja la aplicación escuchando en el puerto 3000.

Hay un método por verbo: `app.get`, `app.post`, `app.put`, `app.patch` y `app.delete`.

#### Lo mismo, antes y ahora
| Con `node:http` | Con Express |
|---|---|
| `if (req.method === 'GET' && req.url === '/faroles')` | `app.get('/faroles', …)` |
| `res.statusCode = 404;` | `res.status(404)` |
| `res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(x));` | `res.json(x)` |
| `res.statusCode = 204; res.end();` | `res.status(204).end()` |

Los métodos se pueden **encadenar**, uno atrás del otro: `res.status(404).json({ error: 'No está' })`.

#### El orden de las rutas
Express compara el pedido con las rutas **de arriba hacia abajo** y se queda con la primera que coincide. Si ninguna coincide, contesta solo un 404, pero con una página de texto que dice `Cannot GET /x`. Una API contesta siempre JSON, así que conviene escribir uno propio, al final:

```javascript
app.use((req, res) => {
  res.status(404).json({ error: 'Eso no existe' });
});
```

**`app.use`** (usá) vale para cualquier verbo y cualquier ruta. Por eso va **último**: si fuera primero, se quedaría con todo.

### Código de ejemplo

`index.js`

```javascript
import express from 'express';

const app = express();
const faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

app.get('/', (req, res) => {
  res.json({ mensaje: 'Central, buenas noches' });
});

app.get('/faroles', (req, res) => {
  res.json(faroles);
});

app.delete('/faroles', (req, res) => {
  res.status(405).json({ error: 'Todos juntos, no' });
});

app.use((req, res) => {
  res.status(404).json({ error: `No existe ${req.method} ${req.url}` });
});

app.listen(3000, () => console.log('El Expreso está en el andén 3000'));
```

`pedidos.http`

```http
### La portada
GET http://localhost:3000/

### La lista
GET http://localhost:3000/faroles

### Borrar todo
DELETE http://localhost:3000/faroles

### Nada
GET http://localhost:3000/dragones
```

### Salida esperada

```
El Expreso está en el andén 3000

→ GET /
← 200 OK
{ "mensaje": "Central, buenas noches" }

→ GET /faroles
← 200 OK
[{ "id": 1, "calle": "norte" }, { "id": 2, "calle": "sur" }]

→ DELETE /faroles
← 405 Method Not Allowed
{ "error": "Todos juntos, no" }

→ GET /dragones
← 404 Not Found
{ "error": "No existe GET /dragones" }
```

### ¿Para qué sirve?

Express es la biblioteca más usada para armar servidores con Node. La vas a encontrar en tutoriales, en trabajos y en la mayoría de los proyectos. Otras más nuevas (Fastify, Hono, Nest) usan las mismas ideas: una ruta, una función, `req` y `res`.

### Errores habituales

**Esqueleto: `Cannot find package 'express'`.** Falta `npm install express` en la carpeta del proyecto.

**Ogro: contestar dos veces.** Da `Cannot set headers after they are sent to the client`. Falta un `return` antes de la primera respuesta.

**Ogro: el 404 arriba de todo.** `app.use` sin ruta se queda con todos los pedidos. Va al final.

**Ogro: nadie contesta.** Una función que no llama a `res.json` ni a `res.end` deja al cliente esperando.

**Slime: `res.status(204).json({…})`.** 204 quiere decir «sin cuerpo»: lo que mandes se descarta. Va `res.status(204).end()`.

### Prueba del sello

1. ¿Qué trabajo hace `res.json` que antes hacías a mano?
2. ¿En qué orden revisa Express las rutas?
3. ¿Por qué el 404 propio va al final?
4. ¿Qué diferencia hay entre `app.get` y `app.use`?
5. Escribí la línea que contesta 201 con `{ "id": 7 }`.

### Referencias

- [Hola mundo con Express](https://expressjs.com/es/starter/hello-world.html) · la guía oficial, en castellano
- [Direccionamiento](https://expressjs.com/es/guide/routing.html) · las rutas, en la guía oficial

### Micro-misión R02-N01-P1 · Todos a bordo

```meta
lugar: El andén del Expreso
personajes: Nima, Quirque
criatura: ogro
carta: La primera ruta | app.get('/ruta', (req, res) => …) atiende un GET · res.json(datos) contesta en JSON
recompensa: xp 10, oro 10
```

#### Escena
Quirque le da a Nima un cartel en blanco y una palanca. —Cada parada del Expreso se arma con tres cosas —dice—. En el **cartel** se escribe adónde va el pedido: la **ruta**, como `/saludo`. La **palanca** dice qué clase de pedido es: el **verbo**, `get` para pedir algo. Y atrás del cartel se para usted, que es **quien contesta**: esa es la **función**. Las tres juntas forman una ruta de Express.

#### Gheco sugiere
**Express** es una biblioteca: código que ya escribieron otros y que se baja con npm. `express()` crea tu **aplicación**, y la guardamos en `app`.

Para atender un pedido se escribe el verbo como un método, la ruta y una función:

```javascript
app.get('/panes', (req, res) => {
  res.json({ gusto: 'miel' });
});
```

Se lee: «si llega un GET a `/panes`, contestá esto». Son las tres cosas de Quirque: la palanca es `get`, el cartel es `'/panes'` y quien contesta es la función `(req, res) => { … }`. **`res.json`** convierte el objeto en JSON, avisa que es JSON y contesta. Los tres trabajos en uno.

#### Desafío
Escribí la ruta `GET /saludo`, que conteste `{ mensaje: 'Central, buenas noches' }`.

#### Pasos
1. Donde está el comentario escribí `app.get('/saludo', (req, res) => {`.
2. En el renglón de abajo: `res.json({ mensaje: 'Central, buenas noches' });`.
3. Cerrá con `});`. Son dos cierres: la llave de la función y el paréntesis de `get`.
4. Tocá **Ejecutar**.

#### Pedidos
```http
### Saludar
GET http://localhost:3000/saludo
```

#### Código inicial
```javascript
import express from 'express';

const app = express();

// Atendé GET /saludo

app.listen(3000);
```

#### Salida esperada
```
→ GET /saludo
← 200 OK
{ "mensaje": "Central, buenas noches" }
```

#### Solución
```javascript
import express from 'express';

const app = express();

app.get('/saludo', (req, res) => {
  res.json({ mensaje: 'Central, buenas noches' });
});

app.listen(3000);
```

#### Al superarla
El tren da un tirón y se mueve un metro. —¿Vio? —dice Quirque, mirando el reloj—. Tres renglones. Antes le llevaba ocho.

#### Imagen
- Una estación subterránea de cobre con un tren de bronce enorme; vapor verde.
- Quirque, un quirquincho de gorra azul con dos relojes de bolsillo, le da un cartel en blanco a Nima.

### Micro-misión R02-N01-P2 · Dos carteles más

```meta
lugar: El andén del Expreso
personajes: Nima, Rulo
carta: Un método por verbo | app.get, app.post, app.put, app.patch y app.delete · la misma ruta puede tener varios
recompensa: xp 10, oro 10
```

#### Escena
Rulo cuelga dos carteles iguales, uno al lado del otro. —Dicen lo mismo —protesta. —La ruta, sí —dice Nima—. Mirá las palancas.

#### Gheco sugiere
Hay un método de `app` por cada verbo: `app.get` para pedir, **`app.post`** para crear, `app.delete` para borrar. La misma ruta puede tener una función para cada uno:

```javascript
app.get('/panes', verPanes);
app.post('/panes', crearPan);
```

Antes lo separabas con un `if` sobre `req.method`. Ahora lo separa Express.

El código se elige con **`res.status(número)`**, y se **encadena** con un punto: `res.status(201).json(…)`. Si no lo escribís, es 200.

#### Desafío
Escribí dos rutas para `/faroles`: con GET, la lista; con POST, un 201 con `{ id: 3, calle: 'este' }`.

#### Pasos
1. La primera: `app.get('/faroles', (req, res) => {`, adentro `res.json(faroles);`, y cerrá con `});`.
2. La segunda: `app.post('/faroles', (req, res) => {`.
3. Adentro: `res.status(201).json({ id: 3, calle: 'este' });`, y cerrá con `});`.
4. Tocá **Ejecutar**: un 200 y un 201.

#### Pedidos
```http
### Ver
GET http://localhost:3000/faroles

### Crear
POST http://localhost:3000/faroles
```

#### Código inicial
```javascript
import express from 'express';

const app = express();
const faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

// GET /faroles: la lista

// POST /faroles: 201 y el farol nuevo

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles
← 200 OK
[{ "id": 1, "calle": "norte" }, { "id": 2, "calle": "sur" }]

→ POST /faroles
← 201 Created
{ "id": 3, "calle": "este" }
```

#### Solución
```javascript
import express from 'express';

const app = express();
const faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

app.get('/faroles', (req, res) => {
  res.json(faroles);
});

app.post('/faroles', (req, res) => {
  res.status(201).json({ id: 3, calle: 'este' });
});

app.listen(3000);
```

#### Al superarla
Rulo mueve una palanca y después la otra. Del mismo cartel salen dos cosas distintas. Lo hace once veces más, para estar seguro.

#### Imagen
- Dos carteles iguales con el dibujo de un farol y dos palancas distintas, una verde y una ámbar.
- Rulo, subido a una valija, mueve una; Nima se ríe.

### Micro-misión R02-N01-P3 · El vagón que no existe

```meta
lugar: El andén del Expreso
personajes: Nima, El Contestador
criatura: esqueleto
carta: El 404 propio | app.use(función) atiende cualquier verbo y ruta · va último · contesta JSON, no una página
recompensa: xp 15, monedas 3
```

#### Escena
El Contestador ahora trabaja en el andén, del tamaño de un velador, muy orgulloso de su gorrita. Alguien pide un vagón que no existe y el tren escupe una página entera de texto raro. —Permiso —dice él—. **Esa me la sé.**

#### Gheco sugiere
Si ninguna ruta coincide, Express contesta solo un 404, pero con una **página HTML** que dice `Cannot GET /dragones`. Quien usa una API espera JSON siempre, también cuando algo sale mal.

**`app.use`** (usá) atiende **cualquier** verbo y **cualquier** ruta:

```javascript
app.use((req, res) => {
  res.status(418).json({ error: 'Soy una tetera' });
});
```

Express mira las rutas de arriba hacia abajo y se queda con la primera que coincide. Por eso este va **último**: solo le llega lo que nadie atendió.

#### Desafío
Al final de las rutas, contestá 404 con `{ error: 'Eso no existe' }` para todo lo demás.

#### Pasos
1. Tocá **Ejecutar** y mirá la página que manda Express.
2. Donde está el comentario: `app.use((req, res) => {`.
3. Adentro: `res.status(404).json({ error: 'Eso no existe' });`. Cerrá con `});`.
4. Tocá **Ejecutar** otra vez.

#### Pedidos
```http
### Existe
GET http://localhost:3000/faroles

### No existe
GET http://localhost:3000/dragones

### Tampoco, y con otro verbo
DELETE http://localhost:3000/dragones/8
```

#### Código inicial
```javascript
import express from 'express';

const app = express();

app.get('/faroles', (req, res) => {
  res.json([{ id: 1, calle: 'norte' }]);
});

// Todo lo demás: 404 en JSON

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles
← 200 OK
[{ "id": 1, "calle": "norte" }]

→ GET /dragones
← 404 Not Found
{ "error": "Eso no existe" }

→ DELETE /dragones/8
← 404 Not Found
{ "error": "Eso no existe" }
```

#### Solución
```javascript
import express from 'express';

const app = express();

app.get('/faroles', (req, res) => {
  res.json([{ id: 1, calle: 'norte' }]);
});

app.use((req, res) => {
  res.status(404).json({ error: 'Eso no existe' });
});

app.listen(3000);
```

#### Al superarla
—Cuatrocientos cuatro —dice el Contestador, y se acomoda la gorra—. Pero con cariño.

#### Imagen
- El Contestador (caja gris del tamaño de un velador, lucecitas de colores) con una gorrita de maquinista, en un mostrador del andén.
- Un esqueleto de cable señala una vía que termina en una pared.

### Micro-misión R02-N01-P4 · El cartel de adelante

```meta
lugar: El cambio de vías
personajes: Nima, Quirque
criatura: ogro
carta: El orden de las rutas | gana la primera que coincide, de arriba hacia abajo · lo general (app.use) va último
recompensa: xp 15, monedas 3
```

#### Escena
El tren sale y vuelve vacío. Sale otra vez y vuelve vacío. Quirque baja con el reloj en la mano. —Alguien puso el cartel de «Fin del recorrido» **en la primera estación**.

#### Gheco sugiere
Express prueba las rutas en el orden en que las escribiste. Cuando una coincide, atiende esa y **no sigue mirando**.

Acá las tres funciones están bien escritas. Lo que está mal es el **lugar**: un `app.use` sin ruta coincide con todo, así que lo que está abajo no se usa nunca.

Para mover un bloque entero: marcalo, cortalo con **Ctrl+X** y pegalo con **Ctrl+V** en el lugar nuevo.

#### Desafío
Cambiá de lugar el 404 para que las dos rutas vuelvan a andar.

#### Pasos
1. Tocá **Ejecutar**: todo da 404, hasta lo que existe.
2. Cortá los tres renglones de `app.use(…)`, desde `app.use` hasta `});`.
3. Pegalos abajo de la ruta `/calles`, antes de `app.listen`.
4. Tocá **Ejecutar**.

#### Pedidos
```http
### Los faroles
GET http://localhost:3000/faroles

### Las calles
GET http://localhost:3000/calles

### Nada
GET http://localhost:3000/nada
```

#### Código inicial
```javascript
import express from 'express';

const app = express();

app.use((req, res) => {
  res.status(404).json({ error: 'Eso no existe' });
});

app.get('/faroles', (req, res) => {
  res.json([{ id: 1, calle: 'norte' }]);
});

app.get('/calles', (req, res) => {
  res.json(['norte', 'sur']);
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles
← 200 OK
[{ "id": 1, "calle": "norte" }]

→ GET /calles
← 200 OK
["norte", "sur"]

→ GET /nada
← 404 Not Found
{ "error": "Eso no existe" }
```

#### Solución
```javascript
import express from 'express';

const app = express();

app.get('/faroles', (req, res) => {
  res.json([{ id: 1, calle: 'norte' }]);
});

app.get('/calles', (req, res) => {
  res.json(['norte', 'sur']);
});

app.use((req, res) => {
  res.status(404).json({ error: 'Eso no existe' });
});

app.listen(3000);
```

#### Al superarla
Quirque mueve el cartel hasta la última estación y tacha algo en su libreta. —El orden —murmura—. Siempre es el orden. Acuérdese de esta noche, que lo va a necesitar.

#### Imagen
- Vías que se cruzan, con un gran cartel redondo puesto en la primera estación; el tren, frenado delante.
- Quirque y Nima lo empujan hacia el fondo.

### Micro-misión R02-N01-P5 · La mudanza

```meta
lugar: El vagón de carga
personajes: Nima, Telma, Quirque
carta: De node:http a Express | mismo resultado, menos renglones · return corta cuando ya se contestó
recompensa: xp 15, monedas 4
```

#### Escena
Telma pone un servidor viejo arriba de la mesa, con sus quince renglones y sus cables al aire. —Este anda hace veinte años —dice—. Pasalo al tren. **Arriba no se tienen que enterar.**

#### Gheco sugiere
Cambiar cómo está hecho algo sin cambiar lo que hace se llama **refactorizar**. Los pedidos son los mismos y las respuestas tienen que salir iguales.

Cada `if` del servidor viejo se convierte en una ruta. Mirá `viejo.js` (está abajo, entre los archivos) y buscá en cada `if`: el verbo, la ruta, el código y los datos.

Sin cuerpo se contesta con **`.end()`** (terminar): `res.status(204).end()`.

#### Desafío
Escribí en Express las tres respuestas de `viejo.js`: el GET, el DELETE y el 404.

#### Pasos
1. `app.get('/reloj', (req, res) => {`, adentro `res.json({ hora: '12:04' });` y `});`.
2. `app.delete('/reloj', (req, res) => {`, adentro `res.status(204).end();` y `});`.
3. `app.use((req, res) => {`, adentro `res.status(404).json({ error: 'Eso no existe' });` y `});`.
4. Tocá **Ejecutar**.

#### Archivos
viejo.js
```javascript
import { createServer } from 'node:http';

createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/reloj') {
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ hora: '12:04' }));
  }
  if (req.method === 'DELETE' && req.url === '/reloj') {
    res.statusCode = 204;
    return res.end();
  }
  res.statusCode = 404;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ error: 'Eso no existe' }));
}).listen(3000);
```

#### Pedidos
```http
### La hora
GET http://localhost:3000/reloj

### Sacar el reloj
DELETE http://localhost:3000/reloj

### Otra cosa
GET http://localhost:3000/almanaque
```

#### Código inicial
```javascript
import express from 'express';

const app = express();

// 1. GET /reloj
// 2. DELETE /reloj
// 3. Todo lo demás

app.listen(3000);
```

#### Salida esperada
```
→ GET /reloj
← 200 OK
{ "hora": "12:04" }

→ DELETE /reloj
← 204 No Content

→ GET /almanaque
← 404 Not Found
{ "error": "Eso no existe" }
```

#### Solución
```javascript
import express from 'express';

const app = express();

app.get('/reloj', (req, res) => {
  res.json({ hora: '12:04' });
});

app.delete('/reloj', (req, res) => {
  res.status(204).end();
});

app.use((req, res) => {
  res.status(404).json({ error: 'Eso no existe' });
});

app.listen(3000);
```

#### Al superarla
Telma escucha la línea con los ojos cerrados. Arriba preguntan la hora, agradecen y cuelgan. —No notaron nada —dice—. **Eso** es una buena mudanza.

#### Imagen
- Sobre una mesa, una caja vieja con cables al aire y, al lado, una cajita de bronce lisa que hace lo mismo.
- Telma escucha con sus auriculares; Quirque controla el reloj.

## R02-N02 · Los tres bolsillos: params, query y body

```meta
tipo: tema
padre: R02-N01
precio: 10
criatura: goblin
temas: node.express
usa: web.api-rest, arch.json
```

### Crónica

Cada pasajero del Expreso lleva un sobretodo con **tres bolsillos**. Quirque los revisa con dos dedos, rapidísimo.

—En el de arriba, **cuál**. En el del costado, **cómo lo quiere**. En el grande, **lo que trae**. —Le muestra uno a Nima—. El que busca en el bolsillo equivocado jura que el pasajero no trajo nada.

Un goblin se asoma del tercer bolsillo, guiña un ojo y cambia un `5` por un `'5'`.

### Objetivos

- Leer el dato de la ruta con **`req.params`**.
- Leer los filtros con **`req.query`**.
- Leer el cuerpo con **`req.body`**, después de **`express.json()`**.
- Saber qué llega como **texto** y qué conserva su tipo.
- Distinguir «no vino» de «vino un cero».

### Antes de empezar

- R01-N04: ruta, query y cuerpo. R02-N01: las rutas de Express.

### Explicación

#### Los tres lugares
| Dónde | Ejemplo | Se lee con | Para qué | Tipo |
|---|---|---|---|---|
| **params** | `/faroles/5` | `req.params.id` | **cuál** | siempre **texto** |
| **query** | `?calle=norte` | `req.query.calle` | filtrar, ordenar, paginar | siempre **texto** |
| **body** | `{ "potencia": 40 }` | `req.body.potencia` | los datos que se guardan | el que tenía en el JSON |

#### Params: un hueco en la ruta
Los dos puntos marcan un hueco con nombre:

```javascript
app.get('/faroles/:id', (req, res) => {
  res.json({ pediste: req.params.id });
});
```

Con `/faroles/5`, `req.params.id` vale `'5'`. Puede haber varios: `/calles/:calleId/faroles/:farolId`.

**Lo fijo va antes que el hueco.** Si `/faroles/:id` está arriba de `/faroles/apagados`, se queda con los dos, y el segundo llega con `id = 'apagados'`.

#### Query: los opcionales
Express ya la trae separada en un objeto. Lo que no vino es `undefined`. En la ruta **no se escribe**: `app.get('/faroles', …)` atiende `/faroles` y también `/faroles?calle=norte`.

#### Body: hay que abrir el paquete
El cuerpo llega cerrado. Esta línea lo abre, y va **antes** que las rutas:

```javascript
app.use(express.json());
```

Sin ella, `req.body` es `undefined`. Además, quien manda tiene que avisar que es JSON con `Content-Type: application/json`.

#### Convertir y revisar
En una dirección todo es texto, y `'2' + '3'` da `'23'`. Se convierte con `Number`, y se revisa, porque `Number('hola')` da `NaN`:

```javascript
const id = Number(req.params.id);
if (!Number.isInteger(id)) return res.status(400).json({ error: 'El id es un número entero' });
```

`Number.isInteger(x)` (¿es un entero?) da falso con `NaN`, con `2.5` y con cualquier texto.

#### La trampa del cero
Para JavaScript, `0`, `''` (texto vacío), `false`, `null`, `undefined` y `NaN` cuentan como falsos. Entonces `if (!potencia)` rechaza un `0`, que es un dato correcto: un farol apagado.

| Quiero saber… | Se escribe |
|---|---|
| si no vino | `potencia === undefined` |
| un valor por defecto | `req.query.page ?? 1` |

**`??`** se lee «y si no hay, esto». Usa el segundo solo cuando el primero es `null` o `undefined`. En cambio, `||` también lo usa con `0` y con `''`.

### Código de ejemplo

`index.js`

```javascript
import express from 'express';

const app = express();
app.use(express.json());

// params: cuál
app.get('/faroles/:id', (req, res) => {
  res.json({ id: req.params.id, tipo: typeof req.params.id });
});

// query: cómo lo quiere
app.get('/sumas', (req, res) => {
  const { a, b } = req.query;
  const suma = Number(a) + Number(b);
  if (Number.isNaN(suma)) return res.status(400).json({ error: 'a y b tienen que ser números' });
  res.json({ sinConvertir: a + b, convertida: suma });
});

// body: lo que trae
app.post('/faroles', (req, res) => {
  const { potencia } = req.body;
  res.status(201).json({ potencia, tipo: typeof potencia });
});

app.listen(3000);
```

`pedidos.http`

```http
### Uno
GET http://localhost:3000/faroles/5

### Una suma
GET http://localhost:3000/sumas?a=2&b=3

### Una suma imposible
GET http://localhost:3000/sumas?a=2&b=hola

### Crear
POST http://localhost:3000/faroles
Content-Type: application/json

{ "potencia": 40 }
```

### Salida esperada

```
→ GET /faroles/5
← 200 OK
{ "id": "5", "tipo": "string" }

→ GET /sumas?a=2&b=3
← 200 OK
{ "sinConvertir": "23", "convertida": 5 }

→ GET /sumas?a=2&b=hola
← 400 Bad Request
{ "error": "a y b tienen que ser números" }

→ POST /faroles
← 201 Created
{ "potencia": 40, "tipo": "number" }
```

### ¿Para qué sirve?

`typeof` dice de qué tipo es un valor: `string` es texto y `number`, número.

Toda página que muestra un producto por su número, busca con filtros o manda un formulario usa estos tres lugares. Saber en cuál va cada dato es la mitad del diseño de una API.

### Errores habituales

**Orco: `Cannot destructure property 'calle' of 'req.body' as it is undefined`.** Falta `app.use(express.json())`, está después de las rutas, o el pedido no avisa que manda JSON.

**Goblin: `'2' + '3'`.** Da `'23'`. Convertí antes de sumar.

**Goblin: `if (!potencia)` con un cero.** Rechaza un dato válido. Preguntá por `undefined`.

**Goblin: `'false'` es verdadero.** Un texto que no está vacío cuenta como verdadero. Compará: `req.query.encendido === 'true'`.

**Ogro: la ruta con hueco, primera.** `/faroles/:id` se queda con `/faroles/apagados`.

### Prueba del sello

1. ¿Qué tipo tiene `req.query.page` en `?page=2`? ¿Y un número que viene en el cuerpo?
2. ¿Qué pasa si falta `app.use(express.json())`?
3. ¿Por qué `if (!req.body.potencia)` está mal?
4. ¿Qué diferencia hay entre `??` y `||`?
5. ¿Cuál va primero: `/faroles/:id` o `/faroles/apagados`?

### Referencias

- [`express.json()`](https://expressjs.com/en/5x/api.html#express.json) · la documentación de Express 5, en inglés
- [Operador `??`](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing) · MDN

### Micro-misión R02-N02-P1 · El bolsillo de arriba

```meta
lugar: El vagón de los pasajeros
personajes: Nima, Quirque
carta: Params | '/faroles/:id' deja un hueco con nombre · se lee con req.params.id · siempre llega como texto
recompensa: xp 10, oro 10
```

#### Escena
—El bolsillo de arriba dice **cuál** —explica Quirque—. Ni más ni menos. Si le pide algo más, ese no es el bolsillo.

#### Gheco sugiere
En la ruta, los dos puntos marcan un **hueco con nombre**:

```javascript
app.get('/panes/:gusto', (req, res) => {
  res.json({ elegiste: req.params.gusto });
});
```

Con `/panes/miel`, `req.params.gusto` vale `'miel'`. *Params* viene de «parámetros»: los datos que cambian de un pedido a otro.

Ya no hace falta cortar la ruta con `split`.

#### Desafío
Escribí la ruta `GET /faroles/:id`, que conteste `{ pediste: … }` con lo que vino en la ruta.

#### Pasos
1. `app.get('/faroles/:id', (req, res) => {`.
2. Adentro: `res.json({ pediste: req.params.id });`.
3. Cerrá con `});` y tocá **Ejecutar**. Mirá las comillas de la respuesta: es texto.

#### Pedidos
```http
### El 2
GET http://localhost:3000/faroles/2

### El 40
GET http://localhost:3000/faroles/40
```

#### Código inicial
```javascript
import express from 'express';

const app = express();

// GET /faroles/:id

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles/2
← 200 OK
{ "pediste": "2" }

→ GET /faroles/40
← 200 OK
{ "pediste": "40" }
```

#### Solución
```javascript
import express from 'express';

const app = express();

app.get('/faroles/:id', (req, res) => {
  res.json({ pediste: req.params.id });
});

app.listen(3000);
```

#### Al superarla
Quirque pica el boleto. El agujerito tiene forma de número, pero sale entre dos comillas chiquitas. Nima las mira fijo. Se las conoce de algún lado.

#### Imagen
- Un vagón con asientos de cuero verde y pasajeros de sobretodo con tres bolsillos.
- Quirque saca un boleto del bolsillo de arriba de uno; Nima toma nota.

### Micro-misión R02-N02-P2 · El bolsillo del costado

```meta
lugar: El vagón de los pasajeros
personajes: Nima, Rulo
carta: Query | req.query.calle trae el filtro, o undefined si no vino · en la ruta no se escribe
recompensa: xp 10, oro 10
```

#### Escena
—Busco un farol de la calle sur —dice una pasajera—. Y si no hay, muéstreme todos. Rulo le revisa el bolsillo del costado: hay un papelito con una sola palabra.

#### Gheco sugiere
Lo que va después del `?` Express ya lo trae separado, en **`req.query`**. Con `/panes?gusto=miel`, `req.query.gusto` vale `'miel'`. Si no vino, vale `undefined` (nada).

La ruta se escribe **sin** la query: `app.get('/panes', …)` atiende las dos formas.

Sacarle un dato a un objeto y ponerlo en una variable se puede escribir así:

```javascript
const { gusto } = req.query;
```

#### Desafío
Si vino `calle`, contestá solo los faroles de esa calle. Si no, todos.

#### Pasos
1. Arriba de `res.json(faroles)`, escribí `const { calle } = req.query;`.
2. Abajo: `if (calle) return res.json(faroles.filter((f) => f.calle === calle));`.
3. Tocá **Ejecutar**: primero uno, después todos.

#### Pedidos
```http
### Los del sur
GET http://localhost:3000/faroles?calle=sur

### Todos
GET http://localhost:3000/faroles
```

#### Código inicial
```javascript
import express from 'express';

const app = express();
const faroles = [
  { id: 1, calle: 'norte' },
  { id: 2, calle: 'sur' },
  { id: 3, calle: 'norte' },
];

app.get('/faroles', (req, res) => {
  // Si vino la calle, filtrá
  res.json(faroles);
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles?calle=sur
← 200 OK
[{ "id": 2, "calle": "sur" }]

→ GET /faroles
← 200 OK
[{ "id": 1, "calle": "norte" }, { "id": 2, "calle": "sur" }, { "id": 3, "calle": "norte" }]
```

#### Solución
```javascript
import express from 'express';

const app = express();
const faroles = [
  { id: 1, calle: 'norte' },
  { id: 2, calle: 'sur' },
  { id: 3, calle: 'norte' },
];

app.get('/faroles', (req, res) => {
  const { calle } = req.query;
  if (calle) return res.json(faroles.filter((f) => f.calle === calle));
  res.json(faroles);
});

app.listen(3000);
```

#### Al superarla
La pasajera guarda su farol en la cartera, que parece no tener fondo. Rulo se queda mirando la cartera hasta que el tren arranca.

#### Imagen
- Una señora de sobretodo con un papelito en la mano; Rulo le alcanza un farol.
- Detrás, un estante con faroles de varios colores.

### Micro-misión R02-N02-P3 · El bolsillo grande

```meta
lugar: El vagón de encomiendas
personajes: Nima, Quirque
criatura: orco
carta: Body | app.use(express.json()) abre el cuerpo · va antes que las rutas · después, req.body
recompensa: xp 15, monedas 3
```

#### Escena
El paquete está arriba del mostrador, cerrado con tres vueltas de hilo. Un orco mete la mano igual, no encuentra nada y tira el mostrador abajo. —Primero se **abre** —dice Quirque, cansado.

#### Gheco sugiere
El cuerpo de un pedido llega como un paquete cerrado: un montón de letras. Express lo abre con una línea, que va arriba, **antes** que las rutas:

```javascript
app.use(express.json());
```

**`express.json()`** lee el cuerpo, lo convierte en un objeto y lo deja en **`req.body`**. Sin esa línea, `req.body` es `undefined`, y pedirle algo da error: no se puede leer adentro de algo que no está.

#### Desafío
Abrí los paquetes con una línea, y contestá 201 con `id: 3` y la `calle` que mandaron.

#### Pasos
1. Tocá **Ejecutar**: da 500, porque `req.body` está vacío.
2. Abajo de `const app = express();` escribí `app.use(express.json());`.
3. En la ruta, cambiá `calle: '¿?'` por `calle: req.body.calle`.
4. Tocá **Ejecutar**.

#### Pedidos
```http
### Crear uno
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "este" }
```

#### Código inicial
```javascript
import express from 'express';

const app = express();

app.post('/faroles', (req, res) => {
  console.log(`Llegó un paquete para la calle ${req.body.calle}`);
  res.status(201).json({ id: 3, calle: '¿?' });
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /faroles
Llegó un paquete para la calle este
← 201 Created
{ "id": 3, "calle": "este" }
```

#### Solución
```javascript
import express from 'express';

const app = express();
app.use(express.json());

app.post('/faroles', (req, res) => {
  console.log(`Llegó un paquete para la calle ${req.body.calle}`);
  res.status(201).json({ id: 3, calle: req.body.calle });
});

app.listen(3000);
```

#### Al superarla
Adentro hay un farol envuelto en diario y una nota de Doña Mirta: «Con cuidado, es de mi abuela». Quirque lo pone en el asiento de la ventanilla.

#### Imagen
- Un vagón lleno de paquetes atados con hilo; uno abierto, con un farol antiguo adentro.
- Un orco sentado en el piso, rodeado de papel, avergonzado.

### Micro-misión R02-N02-P4 · El cero también viaja

```meta
lugar: El vagón de encomiendas
personajes: Nima, Gheco
criatura: goblin
carta: ¿No vino o es cero? | if (!x) también rechaza el 0 · si falta: x === undefined
recompensa: xp 15, monedas 3
```

#### Escena
Un farol apagado quiere subir al tren. Potencia: cero. El goblin de la puerta no lo deja. —No trae nada —se ríe. —Trae un **cero** —dice Gheco—. Es distinto.

#### Gheco sugiere
En un `if`, JavaScript trata algunos valores como si fueran falsos: `0`, `''` (un texto vacío), `null`, `undefined`, `NaN` y `false`.

Entonces `if (!potencia)` quiere decir «si no hay potencia **o si es cero**». Y un farol con potencia `0` es un farol correcto: está apagado.

Para saber si un dato **no vino**, se pregunta justo eso:

```javascript
if (precio === undefined) { … }
```

#### Desafío
Corregí el `if` para que rechace solo cuando falta la potencia.

#### Pasos
1. Tocá **Ejecutar**: el farol apagado da 400, y no debería.
2. Cambiá `!potencia` por `potencia === undefined`.
3. Tocá **Ejecutar**: 201 con el cero y 400 cuando falta.

#### Pedidos
```http
### Un farol apagado
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "este", "potencia": 0 }

### Se olvidaron la potencia
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "este" }
```

#### Código inicial
```javascript
import express from 'express';

const app = express();
app.use(express.json());

app.post('/faroles', (req, res) => {
  const { calle, potencia } = req.body;
  if (!potencia) {
    return res.status(400).json({ error: 'Falta la potencia' });
  }
  res.status(201).json({ id: 3, calle, potencia });
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /faroles
← 201 Created
{ "id": 3, "calle": "este", "potencia": 0 }

→ POST /faroles
← 400 Bad Request
{ "error": "Falta la potencia" }
```

#### Solución
```javascript
import express from 'express';

const app = express();
app.use(express.json());

app.post('/faroles', (req, res) => {
  const { calle, potencia } = req.body;
  if (potencia === undefined) {
    return res.status(400).json({ error: 'Falta la potencia' });
  }
  res.status(201).json({ id: 3, calle, potencia });
});

app.listen(3000);
```

#### Al superarla
El farol apagado sube y se sienta, derechito. Nadie se lo dice, pero en la próxima estación lo espera alguien con un fósforo.

#### Imagen
- Un goblin portero frena a un farolito apagado, chiquito, con una valija.
- Gheco, con una lupa, le muestra al goblin un cero dibujado.

### Micro-misión R02-N02-P5 · El vagón de los apagados

```meta
lugar: El cambio de vías
personajes: Nima, Quirque, Rulo
criatura: ogro
carta: Lo fijo, antes que el hueco | /faroles/apagados va arriba de /faroles/:id · convertir el id y revisarlo con Number.isInteger
recompensa: xp 15, monedas 4
```

#### Escena
—¿El vagón de los apagados? —pregunta Rulo. —No existe el farol número «apagados» —contesta el tren, muy serio. Nima se agarra la cabeza.

#### Gheco sugiere
`/faroles/:id` coincide con **cualquier cosa** después de la barra, también con la palabra `apagados`. Como gana la primera ruta, **lo fijo va antes que el hueco**.

Y falta revisar el `id`. Con `Number('hola')` queda `NaN` (no es un número). **`Number.isInteger(x)`** contesta si algo es un número **entero**: da falso con `NaN`, con `2.5` y con textos. El **`!`** adelante lo da vuelta: «si **no** es un entero».

#### Desafío
Poné `/faroles/apagados` primero, y que un `id` que no es un entero dé 400.

#### Pasos
1. Cortá la ruta `/faroles/apagados` entera (tres renglones) y pegala **arriba** de `/faroles/:id`.
2. Donde está el comentario: `if (!Number.isInteger(id)) return res.status(400).json({ error: 'El id es un número entero' });`.
3. Tocá **Ejecutar**: 200, 200, 400 y 404.

#### Pedidos
```http
### Los apagados
GET http://localhost:3000/faroles/apagados

### El 2
GET http://localhost:3000/faroles/2

### Un id que no es un número
GET http://localhost:3000/faroles/hola

### Uno que no está
GET http://localhost:3000/faroles/99
```

#### Código inicial
```javascript
import express from 'express';

const app = express();
const faroles = [{ id: 1, potencia: 40 }, { id: 2, potencia: 0 }];

app.get('/faroles/:id', (req, res) => {
  const id = Number(req.params.id);
  // Si no es un entero: 400
  const farol = faroles.find((f) => f.id === id);
  if (!farol) return res.status(404).json({ error: 'No existe ese farol' });
  res.json(farol);
});

app.get('/faroles/apagados', (req, res) => {
  res.json(faroles.filter((f) => f.potencia === 0));
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles/apagados
← 200 OK
[{ "id": 2, "potencia": 0 }]

→ GET /faroles/2
← 200 OK
{ "id": 2, "potencia": 0 }

→ GET /faroles/hola
← 400 Bad Request
{ "error": "El id es un número entero" }

→ GET /faroles/99
← 404 Not Found
{ "error": "No existe ese farol" }
```

#### Solución
```javascript
import express from 'express';

const app = express();
const faroles = [{ id: 1, potencia: 40 }, { id: 2, potencia: 0 }];

app.get('/faroles/apagados', (req, res) => {
  res.json(faroles.filter((f) => f.potencia === 0));
});

app.get('/faroles/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'El id es un número entero' });
  const farol = faroles.find((f) => f.id === id);
  if (!farol) return res.status(404).json({ error: 'No existe ese farol' });
  res.json(farol);
});

app.listen(3000);
```

#### Al superarla
Quirque anota en la libreta, debajo de lo otro: «El orden. **Otra vez** el orden». Ya van dos renglones, y el tren recién sale.

#### Imagen
- Un vagón con farolitos apagados dormidos en sus asientos, con mantas.
- Rulo entra en puntas de pie con un dedo sobre los labios.

## R02-N03 · La libreta de Lucio: un CRUD entero

```meta
tipo: tema
padre: R02-N02
precio: 10
criatura: ogro
temas: node.express
usa: web.api-rest
```

### Crónica

Lucio, el farolero, baja de la Feria con la escalera al hombro, el abrigo lleno de hollín y una libreta sin tapa. —Acá anoto los faroles que arreglo —dice—. Quiero **anotar**, **mirar**, **corregir** y **tachar**. Nada más.

—Nada más —repite Telma, y sonríe con media boca—. Toda la Central hace esas cuatro cosas. Los bancos, los hospitales, el correo. Les cambian el nombre para cobrar más caro.

Quirque desengancha un vagón vacío, lo empuja hasta el taller y le pone llave. —Es suyo —le dice a Nima—. Ahí va la libreta.

### Objetivos

- Escribir las cuatro operaciones de un recurso: el **CRUD**.
- Contestar al crear con **201** y la cabecera **`Location`**.
- Cambiar un dato con **PATCH** y reemplazar con **PUT**.
- Guardar **solo** los campos que conocés, nunca `req.body` entero.

### Antes de empezar

- R01-N02 y R01-N03 (verbos y códigos), y R02-N02.

### Explicación

#### Qué es un CRUD
Son las cuatro cosas que se hacen con cualquier dato. El nombre son sus iniciales en inglés: *Create, Read, Update, Delete*.

| | Verbo y ruta | Bien | Mal |
|---|---|---|---|
| **Crear** | `POST /faroles` | 201, el creado y `Location` | 400 |
| **Leer** | `GET /faroles` | 200 (una lista vacía si no hay) | |
| | `GET /faroles/:id` | 200 | 404 |
| **Cambiar** | `PUT` o `PATCH /faroles/:id` | 200 y cómo quedó | 400, 404 |
| **Borrar** | `DELETE /faroles/:id` | 204, sin cuerpo | 404 |

**Una lista vacía no es un 404.** Si piden los faroles de una calle y no hay ninguno, la pregunta estuvo bien y la respuesta es «ninguno»: 200 y `[]`.

#### Crear: 201 y dónde quedó
```javascript
res.status(201).location(`/faroles/${nuevo.id}`).json(nuevo);
```

**`res.location(ruta)`** pone la cabecera `Location`: dónde se puede ver lo que se acaba de crear.

#### PUT o PATCH
- **PUT** reemplaza: mandás el farol **completo**.
- **PATCH** toca solo lo que mandás.

Para el PATCH viene justo esta forma de sacar datos, con un valor **por defecto** (el que se usa si no vino):

```javascript
const { calle = farol.calle, potencia = farol.potencia } = req.body;
```

Se lee: «la calle que mandaron; si no mandaron, la que ya tenía».

#### Nunca guardes `req.body` entero
Quien manda el pedido escribe lo que quiere. Si guardás todo, alguien puede mandar `{ "calle": "sur", "id": 1, "esAdmin": true }`. Tomá **solo** los campos que conocés. Y el `id` lo pone siempre el servidor.

#### En memoria
La lista vive en una variable. Cuando el servidor se apaga, **se pierde todo**. Por ahora alcanza. En la rama que viene se guarda en una base de datos.

### Código de ejemplo

`index.js`

```javascript
import express from 'express';

const app = express();
app.use(express.json());

let faroles = [{ id: 1, calle: 'norte', potencia: 40 }];
let proximoId = 2;

app.get('/faroles', (req, res) => res.json(faroles));

app.post('/faroles', (req, res) => {
  const { calle, potencia = 0 } = req.body; // solo lo que conocemos
  if (!calle) return res.status(400).json({ error: 'Falta la calle' });
  const nuevo = { id: proximoId++, calle, potencia };
  faroles.push(nuevo);
  res.status(201).location(`/faroles/${nuevo.id}`).json(nuevo);
});

app.patch('/faroles/:id', (req, res) => {
  const farol = faroles.find((f) => f.id === Number(req.params.id));
  if (!farol) return res.status(404).json({ error: 'No existe ese farol' });
  const { calle = farol.calle, potencia = farol.potencia } = req.body;
  Object.assign(farol, { calle, potencia });
  res.json(farol);
});

app.delete('/faroles/:id', (req, res) => {
  const quedan = faroles.filter((f) => f.id !== Number(req.params.id));
  if (quedan.length === faroles.length) return res.status(404).json({ error: 'No existe ese farol' });
  faroles = quedan;
  res.status(204).end();
});

app.listen(3000);
```

`pedidos.http`

```http
### Crear, con un dato de más
# @cabeceras Location
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "sur", "potencia": 60, "id": 1, "esAdmin": true }

### Cambiar solo la potencia
PATCH http://localhost:3000/faroles/2
Content-Type: application/json

{ "potencia": 0 }

### Borrar el 1
DELETE http://localhost:3000/faroles/1

### Cómo quedó
GET http://localhost:3000/faroles
```

### Salida esperada

```
→ POST /faroles
← 201 Created
Location: /faroles/2
{ "id": 2, "calle": "sur", "potencia": 60 }

→ PATCH /faroles/2
← 200 OK
{ "id": 2, "calle": "sur", "potencia": 0 }

→ DELETE /faroles/1
← 204 No Content

→ GET /faroles
← 200 OK
[{ "id": 2, "calle": "sur", "potencia": 0 }]
```

### ¿Para qué sirve?

**`Object.assign(destino, datos)`** copia esos datos adentro del objeto que ya existe.

La gran mayoría de las API que vas a escribir son CRUD: usuarios, turnos, productos, notas. Cuando sale de memoria, te queda la cabeza libre para lo que cada proyecto tiene de distinto.

### Errores habituales

**Goblin: comparar `f.id === req.params.id`.** Un número contra un texto: no encuentra nunca.

**Ogro: `faroles.length + 1` como `id`.** Después de borrar uno, se repite. Llevá un contador aparte.

**Ogro: `Assignment to constant variable`.** Si vas a reemplazar la lista entera, se declara con `let`, no con `const`.

**Ogro: guardar `req.body` tal cual.** Se cuelan campos que nadie revisó.

**Ogro: un 404 por una lista vacía.** Es 200 y `[]`.

### Prueba del sello

1. ¿Qué cuatro operaciones son un CRUD y qué verbo le toca a cada una?
2. ¿Por qué al crear se contesta 201 y no 200? ¿Qué dice `Location`?
3. ¿Qué diferencia hay entre PUT y PATCH?
4. ¿Por qué no conviene guardar `req.body` entero?
5. ¿Qué contestás si piden los faroles de una calle que no tiene ninguno?

### Referencias

- [Métodos HTTP](https://developer.mozilla.org/es/docs/Web/HTTP/Reference/Methods) · MDN
- [La respuesta (`res`) en Express](https://expressjs.com/en/5x/api.html#res) · la documentación, en inglés

### Micro-misión R02-N03-P1 · Mirar

```meta
lugar: El taller de Lucio, en el vagón
personajes: Nima, Lucio
carta: Leer uno | find busca por id · si no está: 404 y return · si está: res.json(farol)
recompensa: xp 10, oro 10
```

#### Escena
Lucio abre la libreta. Las hojas están numeradas con lápiz de carpintero. —¿Me mostrás la dos? —pide—. Y la nueve, si está.

#### Gheco sugiere
Para buscar uno en una lista se usa **`find`** (encontrá): devuelve el primero que cumple, o `undefined` si no hay ninguno.

```javascript
const pan = panes.find((p) => p.id === Number(req.params.id));
```

Si no está, se contesta 404 **y se corta ahí** con `return`. Si no cortás, el código sigue y contesta dos veces.

#### Desafío
Completá `GET /faroles/:id`: 404 con `No existe ese farol` si no está, y el farol si está.

#### Pasos
1. `const farol = faroles.find((f) => f.id === Number(req.params.id));`.
2. `if (!farol) return res.status(404).json({ error: 'No existe ese farol' });`.
3. `res.json(farol);`. Tocá **Ejecutar**.

#### Pedidos
```http
### El 2
GET http://localhost:3000/faroles/2

### El 9
GET http://localhost:3000/faroles/9
```

#### Código inicial
```javascript
import express from 'express';

const app = express();
const faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

app.get('/faroles/:id', (req, res) => {
  // Buscalo: 404 si no está, o el farol
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles/2
← 200 OK
{ "id": 2, "calle": "sur" }

→ GET /faroles/9
← 404 Not Found
{ "error": "No existe ese farol" }
```

#### Solución
```javascript
import express from 'express';

const app = express();
const faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

app.get('/faroles/:id', (req, res) => {
  const farol = faroles.find((f) => f.id === Number(req.params.id));
  if (!farol) return res.status(404).json({ error: 'No existe ese farol' });
  res.json(farol);
});

app.listen(3000);
```

#### Al superarla
—La nueve no está —dice Nima. —Claro que no —dice Lucio—. Todavía no la escribí. Quería ver si me mentías.

#### Imagen
- El interior de un vagón convertido en taller de faroles, con faroles a medio arreglar y herramientas.
- Lucio, flaco y viejo, de gorra de lana y abrigo largo abotonado, muestra una libreta sin tapa; Nima la mira.

### Micro-misión R02-N03-P2 · Anotar

```meta
lugar: El taller de Lucio, en el vagón
personajes: Nima, Lucio, Gheco
carta: Crear bien | el id lo pone el servidor · res.status(201).location(ruta).json(nuevo)
recompensa: xp 10, oro 10
```

#### Escena
Lucio arregló uno. Lo anota Nima, le pone número y lo cuelga de un gancho. —¿Y dónde quedó? —pregunta Lucio, que pierde hasta el lápiz que tiene en la oreja.

#### Gheco sugiere
Cuando se crea algo, la respuesta completa tiene tres partes:

- el código **201**;
- la cabecera **`Location`** (ubicación), con la ruta de lo nuevo;
- lo que quedó guardado, con su `id`.

Se encadenan con puntos:

```javascript
res.status(201).location(`/panes/${pan.id}`).json(pan);
```

El `id` sale de `proximoId++`: usa el número y después le suma uno. Así no se repite nunca, aunque borres.

#### Desafío
Guardá el farol nuevo en la lista y contestá con las tres partes.

#### Pasos
1. `const nuevo = { id: proximoId++, calle: req.body.calle };`.
2. `faroles.push(nuevo);` (lo agrega al final de la lista).
3. ``res.status(201).location(`/faroles/${nuevo.id}`).json(nuevo);``. Las comillas son las invertidas.
4. Tocá **Ejecutar**: en la lista tiene que haber tres.

#### Pedidos
```http
### Anotar uno
# @cabeceras Location
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "este" }

### La lista
GET http://localhost:3000/faroles
```

#### Código inicial
```javascript
import express from 'express';

const app = express();
app.use(express.json());

const faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];
let proximoId = 3;

app.get('/faroles', (req, res) => res.json(faroles));

app.post('/faroles', (req, res) => {
  // Armalo, guardalo y contestá 201, Location y el farol
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /faroles
← 201 Created
Location: /faroles/3
{ "id": 3, "calle": "este" }

→ GET /faroles
← 200 OK
[{ "id": 1, "calle": "norte" }, { "id": 2, "calle": "sur" }, { "id": 3, "calle": "este" }]
```

#### Solución
```javascript
import express from 'express';

const app = express();
app.use(express.json());

const faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];
let proximoId = 3;

app.get('/faroles', (req, res) => res.json(faroles));

app.post('/faroles', (req, res) => {
  const nuevo = { id: proximoId++, calle: req.body.calle };
  faroles.push(nuevo);
  res.status(201).location(`/faroles/${nuevo.id}`).json(nuevo);
});

app.listen(3000);
```

#### Al superarla
Lucio va derecho al gancho 3 y lo encuentra. Se toca la oreja: el lápiz también estaba ahí, todo el tiempo.

#### Imagen
- Una pared de ganchos numerados con faroles; el tercero, recién colgado y brillante.
- Lucio con un lápiz en la oreja; Gheco señala el lápiz.

### Micro-misión R02-N03-P3 · Corregir

```meta
lugar: El taller de Lucio, en el vagón
personajes: Nima, Lucio
criatura: ogro
carta: PATCH con valores por defecto | const { calle = farol.calle } = req.body · lo que no mandan, queda como estaba
recompensa: xp 15, monedas 3
```

#### Escena
—El uno cambió de calle —dice Lucio—. La potencia es la misma. Un ogro agarra la goma y, por las dudas, borra la hoja **entera**.

#### Gheco sugiere
Con **PATCH** se cambia solo lo que mandaron. Lo demás queda como estaba.

Acá el código pone lo que vino en el cuerpo, y lo que no vino queda vacío (en JSON, desaparece). Se arregla dándole a cada dato un **valor por defecto**, que se usa cuando no vino:

```javascript
const { gusto = pan.gusto, precio = pan.precio } = req.body;
```

«El gusto que mandaron; si no mandaron, el que el pan ya tenía».

#### Desafío
Agregale a cada dato su valor por defecto para que no se borre nada.

#### Pasos
1. Tocá **Ejecutar**: el farol 1 se queda sin potencia.
2. Cambiá `{ calle, potencia }` por `{ calle = farol.calle, potencia = farol.potencia }`, en el renglón que termina en `req.body`.
3. Tocá **Ejecutar** otra vez.

#### Pedidos
```http
### Cambió de calle
PATCH http://localhost:3000/faroles/1
Content-Type: application/json

{ "calle": "oeste" }

### Ahora, solo la potencia
PATCH http://localhost:3000/faroles/1
Content-Type: application/json

{ "potencia": 75 }
```

#### Código inicial
```javascript
import express from 'express';

const app = express();
app.use(express.json());

const faroles = [{ id: 1, calle: 'norte', potencia: 40 }];

app.patch('/faroles/:id', (req, res) => {
  const farol = faroles.find((f) => f.id === Number(req.params.id));
  if (!farol) return res.status(404).json({ error: 'No existe ese farol' });

  const { calle, potencia } = req.body;
  farol.calle = calle;
  farol.potencia = potencia;
  res.json(farol);
});

app.listen(3000);
```

#### Salida esperada
```
→ PATCH /faroles/1
← 200 OK
{ "id": 1, "calle": "oeste", "potencia": 40 }

→ PATCH /faroles/1
← 200 OK
{ "id": 1, "calle": "oeste", "potencia": 75 }
```

#### Solución
```javascript
import express from 'express';

const app = express();
app.use(express.json());

const faroles = [{ id: 1, calle: 'norte', potencia: 40 }];

app.patch('/faroles/:id', (req, res) => {
  const farol = faroles.find((f) => f.id === Number(req.params.id));
  if (!farol) return res.status(404).json({ error: 'No existe ese farol' });

  const { calle = farol.calle, potencia = farol.potencia } = req.body;
  farol.calle = calle;
  farol.potencia = potencia;
  res.json(farol);
});

app.listen(3000);
```

#### Al superarla
Lucio le saca la goma al ogro y le da un lápiz. —Para corregir se **escribe** —le explica—. El ogro lo mira como si le hubieran regalado un barco.

#### Imagen
- Un ogro grandote y triste con una goma de borrar enorme frente a una hoja en blanco.
- Lucio le alcanza un lápiz.

### Micro-misión R02-N03-P4 · Tachar

```meta
lugar: El taller de Lucio, en el vagón
personajes: Nima, Lucio, Rulo
carta: Borrar | filter se queda con los demás · si no cambió el largo, no estaba: 404 · si se borró: 204 y .end()
recompensa: xp 15, monedas 3
```

#### Escena
El farol 1 no tiene arreglo. Rulo lo despide con un discurso corto, pero sentido. Nima agarra la regla para tachar el renglón.

#### Gheco sugiere
**`filter`** arma una lista nueva con los que cumplen. Para borrar el 1, uno se queda con todos los que **no** son el 1 (`!==` es «distinto de»):

```javascript
const quedan = panes.filter((p) => p.id !== 1);
```

¿Estaba? Si la lista nueva tiene el **mismo largo** que la de antes, no se sacó nada: 404.

Después hay que **guardar** el resultado: `filter` no toca la lista original. Por eso `faroles` está declarada con `let`, que permite cambiarla.

#### Desafío
Completá el DELETE: 404 si no estaba; si estaba, guardá la lista nueva y contestá 204.

#### Pasos
1. `if (quedan.length === faroles.length) return res.status(404).json({ error: 'No existe ese farol' });`.
2. `faroles = quedan;`.
3. `res.status(204).end();`. Tocá **Ejecutar**.

#### Pedidos
```http
### Tachar el 1
DELETE http://localhost:3000/faroles/1

### Tacharlo otra vez
DELETE http://localhost:3000/faroles/1

### Los que quedan
GET http://localhost:3000/faroles
```

#### Código inicial
```javascript
import express from 'express';

const app = express();
let faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

app.get('/faroles', (req, res) => res.json(faroles));

app.delete('/faroles/:id', (req, res) => {
  const quedan = faroles.filter((f) => f.id !== Number(req.params.id));
  // ¿No estaba? 404. Si estaba, guardá la lista nueva y 204
});

app.listen(3000);
```

#### Salida esperada
```
→ DELETE /faroles/1
← 204 No Content

→ DELETE /faroles/1
← 404 Not Found
{ "error": "No existe ese farol" }

→ GET /faroles
← 200 OK
[{ "id": 2, "calle": "sur" }]
```

#### Solución
```javascript
import express from 'express';

const app = express();
let faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

app.get('/faroles', (req, res) => res.json(faroles));

app.delete('/faroles/:id', (req, res) => {
  const quedan = faroles.filter((f) => f.id !== Number(req.params.id));
  if (quedan.length === faroles.length) return res.status(404).json({ error: 'No existe ese farol' });
  faroles = quedan;
  res.status(204).end();
});

app.listen(3000);
```

#### Al superarla
Un renglón tachado, prolijo. Rulo se guarda la perilla del farol de recuerdo. Ya tiene un cajón entero de perillas.

#### Imagen
- Rulo, solemne, con la gorra en el pecho, frente a un farolito roto sobre un almohadón.
- Nima tacha un renglón con una regla; Lucio disimula una sonrisa.

### Micro-misión R02-N03-P5 · Lo que no estaba en la lista

```meta
lugar: El taller de Lucio, en el vagón
personajes: Nima, Telma, Gheco
criatura: troll
carta: Solo los campos que conocés | tomar calle y potencia de req.body · nunca guardar req.body entero
recompensa: xp 15, monedas 4
```

#### Escena
Llega un farol nuevo para anotar. Trae la calle, la potencia y, al final, un renglón escrito con otra letra: **`"dueño": "yo"`**. Telma baja la mano que tenía levantada. —¿Y eso quién lo pidió?

#### Gheco sugiere
**`...req.body`** (tres puntos adelante) copia **todos** los datos de un objeto adentro de otro. Es cómodo, y acá es peligroso: guarda lo que sea que hayan mandado. Hasta pisa el `id`.

La regla es tomar **solo** lo que conocés, por su nombre:

```javascript
const { gusto, precio } = req.body;
const pan = { id: 4, gusto, precio };
```

Lo demás no se mira, y entonces no existe. `{ gusto }` es la forma corta de `{ gusto: gusto }`.

#### Desafío
Guardá solo `calle` y `potencia`, con el `id` que pone el servidor.

#### Pasos
1. Tocá **Ejecutar** y mirá lo que se guardó: el `id` es 1, que ya existe, y hay un dueño.
2. Arriba de `const nuevo`, escribí `const { calle, potencia } = req.body;`.
3. Cambiá `{ id: proximoId++, ...req.body }` por `{ id: proximoId++, calle, potencia }`.
4. Tocá **Ejecutar**.

#### Pedidos
```http
### Uno con datos de más
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "este", "potencia": 60, "id": 1, "dueño": "yo" }
```

#### Código inicial
```javascript
import express from 'express';

const app = express();
app.use(express.json());

const faroles = [{ id: 1, calle: 'norte', potencia: 40 }];
let proximoId = 2;

app.post('/faroles', (req, res) => {
  const nuevo = { id: proximoId++, ...req.body };
  faroles.push(nuevo);
  res.status(201).json(nuevo);
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /faroles
← 201 Created
{ "id": 2, "calle": "este", "potencia": 60 }
```

#### Solución
```javascript
import express from 'express';

const app = express();
app.use(express.json());

const faroles = [{ id: 1, calle: 'norte', potencia: 40 }];
let proximoId = 2;

app.post('/faroles', (req, res) => {
  const { calle, potencia } = req.body;
  const nuevo = { id: proximoId++, calle, potencia };
  faroles.push(nuevo);
  res.status(201).json(nuevo);
});

app.listen(3000);
```

#### Al superarla
Telma corta el renglón de más con una tijera y lo mira a contraluz. La letra es muy prolija. Demasiado. Lo guarda en un sobre y en el sobre escribe una palabra sola: *¿quién?*

#### Imagen
- Telma sostiene una tira de papel a contraluz; el último renglón tiene una letra distinta, violeta (sin texto legible).
- Nima y Gheco la miran preocupados.

## R02-N04 · La cinta: los middlewares

```meta
tipo: tema
padre: R02-N03
precio: 10
criatura: ogro
temas: node.middleware
usa: node.express
```

### Crónica

A lo largo del Expreso corre una **cinta** de cuero. Cada pedido se apoya en una punta y viaja hasta la otra. Al costado hay gente: una anota la hora, otro abre los paquetes, un guardia mira la placa.

—Cada uno hace **una** cosa —explica Quirque—. Y después dice «siga». Si alguien se olvida de decirlo, la cinta se frena, y acá no se frena nada.

Nima camina al lado de un pedido, de punta a punta. Cuando llega al final, alguien ya lo anotó, lo abrió y lo revisó. Solo le queda contestar.

### Objetivos

- Saber qué es un **middleware** y qué tres cosas puede hacer.
- Usar **`next()`** para dejar pasar.
- Escribir un guardia que corte con **401**.
- Pasarle datos de un puesto de la cinta al siguiente.
- Explicar por qué **el orden** decide todo.

### Antes de empezar

- R02-N01 a R02-N03. Ya usaste un middleware: `express.json()`.

### Explicación

#### Qué es un middleware
Un **middleware** (lo que va en el medio) es una función que corre **entre** que llega el pedido y sale la respuesta. Recibe tres cosas:

```javascript
function registrar(req, res, next) {
  console.log(req.method, req.url);
  next();
}
```

**`next`** (siguiente) es la función que dice «que siga el próximo». Cada middleware tiene que hacer **una** de estas tres cosas:

| Hace | Qué pasa |
|---|---|
| `next()` | el pedido sigue al próximo puesto |
| contesta (`res.json`, `res.end`) | la cinta termina ahí |
| `next(error)`, o lanza un error | salta al puesto de los errores (nodo R02-N06) |

Si no hace ninguna, el pedido queda **colgado** y el cliente espera para siempre.

#### Dónde se ponen
```javascript
app.use(registrar);                             // en todos los pedidos
app.use('/faroles', revisarHorario);            // en los que empiezan con /faroles
app.delete('/faroles/:id', pedirPlaca, borrar); // solo en esta ruta
```

En la última, las funciones corren de izquierda a derecha. Si `pedirPlaca` contesta, `borrar` **no corre**.

Las funciones se pasan **sin paréntesis**: `pedirPlaca`, no `pedirPlaca()`. Se entrega la función; quien la llama es Express.

#### Pasar datos por la cinta
`req` y `res` son **los mismos** de punta a punta. Si un puesto anota algo en `req`, los que siguen lo ven:

```javascript
function cargarFarol(req, res, next) {
  req.farol = faroles.find((f) => f.id === Number(req.params.id));
  if (!req.farol) return res.status(404).json({ error: 'No existe ese farol' });
  next();
}
```

Así, las tres rutas que necesitan un farol no repiten la búsqueda.

#### El orden de siempre
1. registrar lo que llega;
2. abrir el cuerpo, con `express.json()`;
3. las rutas;
4. el 404;
5. el manejador de errores.

Si el guardia está **después** del depósito, ya te robaron.

### Código de ejemplo

`index.js`

```javascript
import express from 'express';

const app = express();
let faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

function registrar(req, res, next) {
  console.log(`· ${req.method} ${req.url}`);
  next();
}

function pedirPlaca(req, res, next) {
  if (req.headers['x-placa'] !== 'central') return res.status(401).json({ error: 'Falta la placa' });
  next();
}

function cargarFarol(req, res, next) {
  req.farol = faroles.find((f) => f.id === Number(req.params.id));
  if (!req.farol) return res.status(404).json({ error: 'No existe ese farol' });
  next();
}

app.use(registrar);
app.get('/faroles/:id', cargarFarol, (req, res) => res.json(req.farol));
app.delete('/faroles/:id', pedirPlaca, cargarFarol, (req, res) => {
  faroles = faroles.filter((f) => f !== req.farol);
  res.status(204).end();
});

app.listen(3000);
```

`pedidos.http`

```http
### Mirar no pide placa
GET http://localhost:3000/faroles/1

### Borrar, sin placa
DELETE http://localhost:3000/faroles/99

### Con placa, uno que no está
DELETE http://localhost:3000/faroles/99
X-Placa: central

### Con placa
DELETE http://localhost:3000/faroles/1
X-Placa: central
```

### Salida esperada

```
→ GET /faroles/1
· GET /faroles/1
← 200 OK
{ "id": 1, "calle": "norte" }

→ DELETE /faroles/99
· DELETE /faroles/99
← 401 Unauthorized
{ "error": "Falta la placa" }

→ DELETE /faroles/99
· DELETE /faroles/99
← 404 Not Found
{ "error": "No existe ese farol" }

→ DELETE /faroles/1
· DELETE /faroles/1
← 204 No Content
```

### ¿Para qué sirve?

Mirá el segundo: el farol 99 no existe, pero a quien no tiene placa **no se lo contamos**. Eso también lo decide el orden.

Casi todo lo que se le agrega a Express es un middleware: leer el cuerpo, CORS, los límites de intentos, revisar el pase de un usuario. Cuando los entendés, instalar uno ajeno es una línea.

### Errores habituales

**Ogro: olvidar `next()`.** El pedido queda colgado y no hay ningún mensaje.

**Ogro: `next()` y seguir.** Después de `next()`, el resto de la función corre igual. Si adentro de un `if` dejás pasar, poné `return next()`.

**Orco: `express.json()` después de las rutas.** `req.body` es `undefined`.

**Ogro: pasar la función con paréntesis.** `app.use(registrar())` la llama en el momento, sin pedido. Da error al encender.

**Ogro: el guardia, último.** La respuesta ya salió.

### Prueba del sello

1. ¿Qué tres cosas puede hacer un middleware?
2. ¿Qué pasa si no hace ninguna?
3. En `app.delete('/x', a, b, c)`, si `b` contesta, ¿corre `c`?
4. ¿Cómo le pasa un dato un middleware al siguiente?
5. ¿En qué orden van: rutas, `express.json()`, 404 y registro?

### Referencias

- [Escribir middlewares](https://expressjs.com/es/guide/writing-middleware.html) · la guía oficial, en castellano
- [Utilizar middlewares](https://expressjs.com/es/guide/using-middleware.html) · la guía oficial, en castellano

### Micro-misión R02-N04-P1 · El que anota la hora

```meta
lugar: La cinta del Expreso
personajes: Nima, Quirque
carta: Middleware | (req, res, next) => … corre entre el pedido y la respuesta · next() deja pasar
recompensa: xp 10, oro 10
```

#### Escena
En el primer puesto hay una silla vacía, un cuaderno y un lápiz. —Ese era mi primo —dice Quirque—. Se jubiló. Alguien tiene que anotar lo que pasa.

#### Gheco sugiere
Un **middleware** (lo que va en el medio) es una función que corre antes de la respuesta. Además de `req` y `res`, recibe **`next`** (siguiente):

```javascript
app.use((req, res, next) => {
  console.log('Pasó alguien');
  next();
});
```

**`next()`** quiere decir «ya está, que siga el próximo». `app.use` lo pone en todos los pedidos.

#### Desafío
Anotá en la consola el verbo y la ruta de cada pedido, y dejalo seguir.

#### Pasos
1. Donde está el comentario: `app.use((req, res, next) => {`.
2. Adentro: ``console.log(`· ${req.method} ${req.url}`);``.
3. Abajo: `next();`. Cerrá con `});`.
4. Tocá **Ejecutar**: antes de cada respuesta aparece tu renglón.

#### Pedidos
```http
### Uno
GET http://localhost:3000/faroles

### Otro
DELETE http://localhost:3000/faroles/1
```

#### Código inicial
```javascript
import express from 'express';

const app = express();

// Anotá el verbo y la ruta, y dejalo seguir

app.get('/faroles', (req, res) => res.json([{ id: 1, calle: 'norte' }]));
app.delete('/faroles/:id', (req, res) => res.status(204).end());

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles
· GET /faroles
← 200 OK
[{ "id": 1, "calle": "norte" }]

→ DELETE /faroles/1
· DELETE /faroles/1
← 204 No Content
```

#### Solución
```javascript
import express from 'express';

const app = express();

app.use((req, res, next) => {
  console.log(`· ${req.method} ${req.url}`);
  next();
});

app.get('/faroles', (req, res) => res.json([{ id: 1, calle: 'norte' }]));
app.delete('/faroles/:id', (req, res) => res.status(204).end());

app.listen(3000);
```

#### Al superarla
Nima llena un renglón, después otro. Quirque lee por encima de su hombro. —Mejor letra que mi primo —admite. Es lo más cerca que estuvo de un elogio en años.

#### Imagen
- Una cinta transportadora de cuero atraviesa un vagón; sobre ella, tiras de papel verde.
- Nima sentada en el primer puesto, anota en un cuaderno; Quirque espía con su reloj en la mano.

### Micro-misión R02-N04-P2 · La cinta trabada

```meta
lugar: La cinta del Expreso
personajes: Nima, Rulo
criatura: ogro
carta: Sin next(), se cuelga | cada middleware contesta o llama a next() · si no hace nada, el cliente espera para siempre
recompensa: xp 10, oro 10
```

#### Escena
La cinta está quieta. Hay once pedidos encimados y nadie dice nada. Rulo recorre los puestos, uno por uno, hasta que encuentra a un ogro que mira un pedido, muy concentrado, **y no lo suelta**.

#### Gheco sugiere
Cada middleware tiene que hacer algo con el pedido: contestarlo o pasarlo con `next()`. Si no hace ninguna de las dos, el pedido queda **colgado**. No hay ningún mensaje de error: solo silencio.

Cuando un servidor «no contesta», buscá un middleware sin `next()`.

Este agrega una cabecera a todas las respuestas, y eso está bien hecho. **`res.set(nombre, valor)`** es la forma de Express de escribir `setHeader`.

#### Desafío
Destrabá la cinta.

#### Pasos
1. Tocá **Ejecutar**: avisa que el servidor recibió el pedido y nunca contestó.
2. Abajo de `res.set(…)`, agregá `next();`.
3. Tocá **Ejecutar**.

#### Pedidos
```http
### La lista
# @cabeceras X-Tren
GET http://localhost:3000/faroles
```

#### Código inicial
```javascript
import express from 'express';

const app = express();

app.use((req, res, next) => {
  res.set('X-Tren', 'Expreso');
});

app.get('/faroles', (req, res) => res.json([{ id: 1, calle: 'norte' }]));

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles
← 200 OK
X-Tren: Expreso
[{ "id": 1, "calle": "norte" }]
```

#### Solución
```javascript
import express from 'express';

const app = express();

app.use((req, res, next) => {
  res.set('X-Tren', 'Expreso');
  next();
});

app.get('/faroles', (req, res) => res.json([{ id: 1, calle: 'norte' }]));

app.listen(3000);
```

#### Al superarla
El ogro suelta el pedido con un suspiro. —Era tan lindo —dice. Los otros diez salen atrás, todos juntos, como cuando abre la puerta de la escuela.

#### Imagen
- Una cinta atascada con tiras amontonadas; un ogro sostiene una con ternura.
- Rulo, con linterna, lo encuentra.

### Micro-misión R02-N04-P3 · La placa

```meta
lugar: La puerta del depósito
personajes: Nima, Quirque
criatura: ogro
carta: Un guardia en una ruta | app.delete(ruta, guardia, función) · si el guardia contesta, la función no corre · return next() deja pasar
recompensa: xp 15, monedas 3
```

#### Escena
Para mirar los faroles no hace falta nada. Para **borrarlos**, hay que mostrar una placa de bronce. —¿Quién la pide? —pregunta Nima. Quirque le pone una silla al lado de la puerta.

#### Gheco sugiere
Un middleware puede ir en **una sola ruta**: se escribe entre la ruta y la función que atiende.

```javascript
app.delete('/panes/:id', pedirLlave, borrarPan);
```

Corren de izquierda a derecha. Si `pedirLlave` contesta, `borrarPan` **no llega a correr**. Fijate que van sin paréntesis: se entrega la función, no se la llama. Acá está escrita con **`function pedirPlaca(…) { … }`**: es una función con nombre, y hace lo mismo que las de flecha (`=>`).

La placa viaja en una cabecera. En `req.headers` los nombres están siempre en **minúsculas**: `req.headers['x-placa']`. Sin placa, el código es **401**: «no sé quién sos».

#### Desafío
Completá `pedirPlaca` y ponela en la ruta de borrar.

#### Pasos
1. En `pedirPlaca`: `if (req.headers['x-placa'] !== 'central') return res.status(401).json({ error: 'Falta la placa' });`.
2. Abajo: `next();`.
3. En la ruta, agregala en el medio: `app.delete('/faroles/:id', pedirPlaca, (req, res) => {`.
4. Tocá **Ejecutar**.

#### Pedidos
```http
### Mirar, sin placa
GET http://localhost:3000/faroles

### Borrar, sin placa
DELETE http://localhost:3000/faroles/1

### Borrar, con la placa
DELETE http://localhost:3000/faroles/1
X-Placa: central
```

#### Código inicial
```javascript
import express from 'express';

const app = express();

function pedirPlaca(req, res, next) {
  // Sin la placa 'central': 401. Con la placa: que siga
}

app.get('/faroles', (req, res) => res.json([{ id: 1, calle: 'norte' }]));

app.delete('/faroles/:id', (req, res) => {
  res.status(204).end();
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles
← 200 OK
[{ "id": 1, "calle": "norte" }]

→ DELETE /faroles/1
← 401 Unauthorized
{ "error": "Falta la placa" }

→ DELETE /faroles/1
← 204 No Content
```

#### Solución
```javascript
import express from 'express';

const app = express();

function pedirPlaca(req, res, next) {
  if (req.headers['x-placa'] !== 'central') return res.status(401).json({ error: 'Falta la placa' });
  next();
}

app.get('/faroles', (req, res) => res.json([{ id: 1, calle: 'norte' }]));

app.delete('/faroles/:id', pedirPlaca, (req, res) => {
  res.status(204).end();
});

app.listen(3000);
```

#### Al superarla
Un señor muy apurado protesta, revuelve los bolsillos y encuentra la placa adentro del sombrero. Nima lo deja pasar. La silla es incómoda, pero se ve todo.

#### Imagen
- Una puerta de depósito con remaches; Nima, seria, en una silla alta al lado.
- Un señor busca algo adentro de su sombrero; una placa de bronce brilla.

### Micro-misión R02-N04-P4 · El que va a buscarlo

```meta
lugar: La cinta del Expreso
personajes: Nima, Lucio, Rulo
carta: Pasar datos por req | req.farol = … lo ven todos los que siguen · la búsqueda y el 404, una sola vez
recompensa: xp 15, monedas 3
```

#### Escena
Tres rutas, y las tres empiezan igual: buscar el farol, ver si está, avisar si no. —Lo busco tres veces por día —se queja Lucio—. ¿No puede ir **uno** y traerlo?

#### Gheco sugiere
`req` es **el mismo objeto** a lo largo de toda la cinta. Si un puesto le agrega algo, los que siguen lo encuentran ahí:

```javascript
function cargarPan(req, res, next) {
  req.pan = panes.find((p) => p.id === Number(req.params.id));
  if (!req.pan) return res.status(404).json({ error: 'No hay' });
  next();
}
```

Las rutas que lo usan ya saben que `req.pan` existe: si no estaba, la cinta se cortó antes.

#### Desafío
Escribí `cargarFarol`, que deja el farol en `req.farol` o contesta 404 con `No existe ese farol`.

#### Pasos
1. En el lugar del comentario, escribí: `req.farol = faroles.find((f) => f.id === Number(req.params.id));`.
2. Abajo: `if (!req.farol) return res.status(404).json({ error: 'No existe ese farol' });`.
3. El `next();` ya está escrito: dejalo último, abajo de esos dos renglones.
4. Tocá **Ejecutar**: las dos rutas ya lo estaban esperando.

#### Pedidos
```http
### Ver el 2
GET http://localhost:3000/faroles/2

### Apagar el 1
PATCH http://localhost:3000/faroles/1/apagar

### Apagar uno que no está
PATCH http://localhost:3000/faroles/9/apagar
```

#### Código inicial
```javascript
import express from 'express';

const app = express();
const faroles = [{ id: 1, potencia: 40 }, { id: 2, potencia: 60 }];

function cargarFarol(req, res, next) {
  // Dejá el farol en req.farol, o 404
  next();
}

app.get('/faroles/:id', cargarFarol, (req, res) => res.json(req.farol));

app.patch('/faroles/:id/apagar', cargarFarol, (req, res) => {
  req.farol.potencia = 0;
  res.json(req.farol);
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles/2
← 200 OK
{ "id": 2, "potencia": 60 }

→ PATCH /faroles/1/apagar
← 200 OK
{ "id": 1, "potencia": 0 }

→ PATCH /faroles/9/apagar
← 404 Not Found
{ "error": "No existe ese farol" }
```

#### Solución
```javascript
import express from 'express';

const app = express();
const faroles = [{ id: 1, potencia: 40 }, { id: 2, potencia: 60 }];

function cargarFarol(req, res, next) {
  req.farol = faroles.find((f) => f.id === Number(req.params.id));
  if (!req.farol) return res.status(404).json({ error: 'No existe ese farol' });
  next();
}

app.get('/faroles/:id', cargarFarol, (req, res) => res.json(req.farol));

app.patch('/faroles/:id/apagar', cargarFarol, (req, res) => {
  req.farol.potencia = 0;
  res.json(req.farol);
});

app.listen(3000);
```

#### Al superarla
Rulo se ofrece para el puesto. Ahora conoce todos los ganchos de memoria. El chico que se perdía es el que va a buscar las cosas.

#### Imagen
- Rulo corre por la cinta con un farol en cada mano; los demás puestos lo esperan.
- Lucio, sentado, toma mate por primera vez en el día.

### Micro-misión R02-N04-P5 · El orden de la cinta

```meta
lugar: La cinta del Expreso
personajes: Nima, Quirque, Telma
criatura: ogro
carta: El orden de la cinta | registro → express.json() → rutas → 404 · lo que está después de la ruta no llega a correr
recompensa: xp 15, monedas 4
```

#### Escena
Alguien cambió los puestos de lugar mientras dormían. Quien abre los paquetes está al final, y quien los lee, adelante, leyendo papel de envolver. Quirque tiembla. —¿Quién… tocó… **mi orden**?

#### Gheco sugiere
Los middlewares corren en el orden en que los escribiste, igual que las rutas. El orden de siempre es:

1. **anotar** lo que llega;
2. **abrir** el cuerpo (`express.json()`);
3. las **rutas**;
4. el **404**.

Acá están los cuatro, bien escritos. Hay que acomodarlos. Como marca, cada bloque tiene su comentario.

#### Desafío
Poné los cuatro bloques en el orden correcto.

#### Pasos
1. Tocá **Ejecutar**: todo da 404.
2. Llevá el bloque **A · anotar** arriba de todo y, abajo, el **B · abrir**.
3. Después, la **C · ruta**. Y al final, el **D · 404**.
4. Tocá **Ejecutar**.

#### Pedidos
```http
### Crear
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "oeste" }

### Nada
GET http://localhost:3000/dragones
```

#### Código inicial
```javascript
import express from 'express';

const app = express();

// D · 404
app.use((req, res) => res.status(404).json({ error: 'Eso no existe' }));

// C · ruta
app.post('/faroles', (req, res) => {
  res.status(201).json({ id: 3, calle: req.body.calle });
});

// B · abrir
app.use(express.json());

// A · anotar
app.use((req, res, next) => {
  console.log(`· ${req.method} ${req.url}`);
  next();
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /faroles
· POST /faroles
← 201 Created
{ "id": 3, "calle": "oeste" }

→ GET /dragones
· GET /dragones
← 404 Not Found
{ "error": "Eso no existe" }
```

#### Solución
```javascript
import express from 'express';

const app = express();

// A · anotar
app.use((req, res, next) => {
  console.log(`· ${req.method} ${req.url}`);
  next();
});

// B · abrir
app.use(express.json());

// C · ruta
app.post('/faroles', (req, res) => {
  res.status(201).json({ id: 3, calle: req.body.calle });
});

// D · 404
app.use((req, res) => res.status(404).json({ error: 'Eso no existe' }));

app.listen(3000);
```

#### Al superarla
La cinta vuelve a correr con su ruidito de siempre. Debajo de la última silla, Telma encuentra una huella enorme, de bota. —No fue un descuido —dice en voz baja—. **Alguien disfruta** de esto.

#### Imagen
- Una cinta con los puestos desordenados y los empleados confundidos; tiras por el piso.
- Quirque, con los pelos de punta, mira sus dos relojes; Telma examina una huella gigante.

## R02-N05 · Vagones: `Router` y los archivos

```meta
tipo: tema
padre: R02-N04
precio: 10
criatura: esqueleto
temas: node.express
usa: node.middleware, js.modulos
```

### Crónica

El vagón único mide ya tres cuadras. Faroles, calles, puesteros y relojes viajan apilados hasta el techo. Para encontrar una calle, Rulo tiene que correr once faroles.

—Un tren con un solo vagón —dice Quirque— es un galpón con ruedas.

Saca una tiza y dibuja en el piso: un vagón para los faroles, otro para las calles, otro para la gente. Entre vagón y vagón, un **enganche**. —Cada uno con su puerta. Y la locomotora, liviana. Que lo único que sepa es qué lleva atrás.

### Objetivos

- Separar las rutas de un recurso en su archivo con **`Router`**.
- Engancharlo con **`app.use('/faroles', router)`**.
- Poner un middleware en **todo** un vagón.
- Saber por qué `app.js` e `index.js` van separados.
- Repartir el código: rutas por un lado y datos por otro.

### Antes de empezar

- R02-N04, y los módulos de la Clase 0 (`import` y `export`).

### Explicación

#### Un `Router` es una mini aplicación
Tiene los mismos métodos que `app`, pero no escucha en ningún puerto. Se escribe en su propio archivo y se exporta:

```javascript
// rutas/faroles.js
import { Router } from 'express';

export const faroles = Router();

faroles.get('/', (req, res) => res.json([]));
faroles.get('/:id', (req, res) => res.json({ id: req.params.id }));
```

Y en el archivo principal se **engancha**:

```javascript
// index.js
import { faroles } from './rutas/faroles.js';

app.use('/faroles', faroles);
```

Todo lo que empieza con `/faroles` va a ese vagón. **Adentro, la ruta se escribe sin el principio:** `/` es `/faroles`, y `/:id` es `/faroles/:id`.

#### Un guardia para todo el vagón
```javascript
app.use('/usuarios', pedirPlaca, usuarios);
```

El middleware corre antes que cualquier ruta de ese vagón. También se puede poner adentro, con `usuarios.use(pedirPlaca)`.

#### Cómo se ordena un proyecto
```
index.js            ← enciende: app.listen
app.js              ← arma la cinta y engancha los vagones
rutas/faroles.js    ← qué ruta llama a qué
datos/faroles.js    ← buscar, guardar, borrar
```

**`app.js` e `index.js` van separados** para poder probar la aplicación sin ocupar un puerto: las pruebas importan `app` y le mandan pedidos, sin encenderla.

**Las rutas y los datos, también.** La ruta sabe de pedidos y códigos. El archivo de datos sabe guardar y buscar, y no sabe qué es un 404. El día que la lista pase a una base de datos, se cambia **un** archivo.

### Código de ejemplo

`index.js`

```javascript
import { app } from './app.js';

app.listen(3000, () => console.log('En el andén 3000'));
```

`app.js`

```javascript
import express from 'express';
import { faroles } from './rutas/faroles.js';

export const app = express();
app.use(express.json());
app.use('/faroles', faroles);
app.use((req, res) => res.status(404).json({ error: 'Eso no existe' }));
```

`rutas/faroles.js`

```javascript
import { Router } from 'express';
import { buscar, todos } from '../datos/faroles.js';

export const faroles = Router();

faroles.get('/', (req, res) => res.json(todos()));

faroles.get('/:id', (req, res) => {
  const farol = buscar(Number(req.params.id));
  if (!farol) return res.status(404).json({ error: 'No existe ese farol' });
  res.json(farol);
});
```

`datos/faroles.js`

```javascript
const lista = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

export const todos = () => lista;
export const buscar = (id) => lista.find((f) => f.id === id);
```

`pedidos.http`

```http
### Todos
GET http://localhost:3000/faroles

### Uno
GET http://localhost:3000/faroles/2

### Nada
GET http://localhost:3000/relojes
```

### Salida esperada

```
En el andén 3000

→ GET /faroles
← 200 OK
[{ "id": 1, "calle": "norte" }, { "id": 2, "calle": "sur" }]

→ GET /faroles/2
← 200 OK
{ "id": 2, "calle": "sur" }

→ GET /relojes
← 404 Not Found
{ "error": "Eso no existe" }
```

### ¿Para qué sirve?

Desde `rutas/`, para llegar a `datos/` hay que subir una carpeta: **`../`** quiere decir «la carpeta de arriba».

En un equipo, cada persona trabaja en su archivo sin pisar a las demás. Y cuando algo falla en los faroles, ya sabés en qué vagón buscar.

### Errores habituales

**Ogro: repetir el principio adentro.** Con `app.use('/faroles', faroles)` y, adentro, `faroles.get('/faroles', …)`, la ruta termina siendo `/faroles/faroles`.

**Esqueleto: `ERR_MODULE_NOT_FOUND`.** El camino está mal: falta el `./`, el `../` o el `.js`.

**Esqueleto: `does not provide an export named 'faroles'`.** El archivo no lo exporta, o se llama distinto.

**Ogro: enganchar después del 404.** El vagón queda afuera del tren.

### Prueba del sello

1. Con `app.use('/calles', calles)`, ¿a qué dirección responde `calles.get('/:id', …)`?
2. ¿Por qué se separan `app.js` e `index.js`?
3. ¿Qué archivo tendría que cambiar si la lista pasa a una base de datos?
4. ¿Qué quiere decir `../`?

### Referencias

- [`express.Router`](https://expressjs.com/es/guide/routing.html#express-router) · la guía oficial, en castellano
- [Módulos de JavaScript](https://developer.mozilla.org/es/docs/Web/JavaScript/Guide/Modules) · MDN

### Micro-misión R02-N05-P1 · El primer enganche

```meta
lugar: El patio de maniobras
personajes: Nima, Quirque
carta: Router | un grupo de rutas en su archivo · app.use('/faroles', faroles) lo engancha
recompensa: xp 10, oro 10
```

#### Escena
Un vagón nuevo, pintado de verde, espera solo en la vía. Adentro está todo en su lugar. Lo único que falta es **engancharlo**.

#### Gheco sugiere
Un **`Router`** es un grupo de rutas que vive en su propio archivo. Es un vagón: tiene de todo, menos motor.

Para usarlo, en `index.js` se **importa** y se engancha con `app.use`, diciendo con qué empieza su dirección:

```javascript
import { panes } from './rutas/panes.js';

app.use('/panes', panes);
```

Desde ahí, todo lo que empiece con `/panes` lo atiende ese archivo. Abrí `rutas/faroles.js`, más abajo: ya está escrito.

#### Desafío
Importá el vagón de los faroles y enganchalo en `/faroles`.

#### Pasos
1. Abajo del primer `import`: `import { faroles } from './rutas/faroles.js';`.
2. Donde está el comentario: `app.use('/faroles', faroles);`.
3. Tocá **Ejecutar**.

#### Archivos
rutas/faroles.js
```javascript
import { Router } from 'express';

export const faroles = Router();

faroles.get('/', (req, res) => res.json([{ id: 1 }, { id: 2 }]));
faroles.get('/:id', (req, res) => res.json({ id: Number(req.params.id) }));
```

#### Pedidos
```http
### Todos
GET http://localhost:3000/faroles

### Uno
GET http://localhost:3000/faroles/2
```

#### Código inicial
```javascript
import express from 'express';

const app = express();

// Enganchá el vagón en /faroles

app.use((req, res) => res.status(404).json({ error: 'Eso no existe' }));

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles
← 200 OK
[{ "id": 1 }, { "id": 2 }]

→ GET /faroles/2
← 200 OK
{ "id": 2 }
```

#### Solución
```javascript
import express from 'express';
import { faroles } from './rutas/faroles.js';

const app = express();

app.use('/faroles', faroles);

app.use((req, res) => res.status(404).json({ error: 'Eso no existe' }));

app.listen(3000);
```

#### Al superarla
**Clanc.** Es el sonido preferido de Quirque. Cierra los ojos y lo escucha hasta que se apaga del todo.

#### Imagen
- Un patio de vías con un vagón verde nuevo a punto de engancharse a la locomotora de bronce.
- Nima baja la palanca del enganche; Quirque escucha con los ojos cerrados.

### Micro-misión R02-N05-P2 · Un vagón propio

```meta
lugar: El patio de maniobras
personajes: Nima, Rulo
criatura: esqueleto
carta: Adentro del Router | const calles = Router() · '/' es el principio del enganche, sin repetirlo · se exporta
recompensa: xp 10, oro 10
```

#### Escena
—Este es el de las calles —dice Rulo. Es un vagón pelado, sin asientos ni puerta. Trae un balde, una escoba y cara de tener ideas.

#### Gheco sugiere
Esta vez escribís **el vagón**: el archivo `rutas/calles.js`. `index.js` ya lo tiene enganchado en `/calles`.

```javascript
import { Router } from 'express';

export const panes = Router();

panes.get('/', (req, res) => res.json(['miel', 'anís']));
```

Dos cosas para mirar:

- **`export`** lo deja a la vista de los otros archivos. Sin eso, nadie lo puede enganchar.
- La ruta es **`/`**, y no `/panes`: el principio ya lo puso quien lo enganchó.

#### Desafío
Creá el router `calles` con `GET /` (la lista) y `GET /:nombre` (la que pidieron).

#### Pasos
1. `export const calles = Router();`.
2. `calles.get('/', (req, res) => res.json(['norte', 'sur']));`.
3. `calles.get('/:nombre', (req, res) => res.json({ calle: req.params.nombre }));`.
4. Tocá **Ejecutar**.

#### Archivo
rutas/calles.js

#### Archivos
index.js
```javascript
import express from 'express';
import { calles } from './rutas/calles.js';

const app = express();

app.use('/calles', calles);
app.use((req, res) => res.status(404).json({ error: 'Eso no existe' }));

app.listen(3000);
```

#### Pedidos
```http
### Todas
GET http://localhost:3000/calles

### Una
GET http://localhost:3000/calles/sur
```

#### Código inicial
```javascript
import { Router } from 'express';

// El router se llama calles, y se exporta
```

#### Salida esperada
```
→ GET /calles
← 200 OK
["norte", "sur"]

→ GET /calles/sur
← 200 OK
{ "calle": "sur" }
```

#### Solución
```javascript
import { Router } from 'express';

export const calles = Router();

calles.get('/', (req, res) => res.json(['norte', 'sur']));
calles.get('/:nombre', (req, res) => res.json({ calle: req.params.nombre }));
```

#### Al superarla
Rulo le colgó cortinas. Son dos mapas viejos, los de cuando se perdía. Quedan muy bien.

#### Imagen
- El interior de un vagón recién limpio, con dos mapas dibujados a tiza como cortinas.
- Rulo, orgulloso, con la escoba; Nima aplaude desde la puerta.

### Micro-misión R02-N05-P3 · Calle calle

```meta
lugar: El patio de maniobras
personajes: Nima, Quirque
criatura: ogro
carta: El principio no se repite | app.use('/relojes', relojes) y adentro '/' · si lo repetís, queda /relojes/relojes
recompensa: xp 15, monedas 3
```

#### Escena
El cartel dice `/relojes`. La puerta del vagón, también. Para entrar hay que decirlo dos veces, como en un trabalenguas. Quirque no le ve la gracia.

#### Gheco sugiere
La dirección final es **lo del enganche más lo de adentro**:

| Enganche | Adentro | Dirección |
|---|---|---|
| `/panes` | `/` | `/panes` |
| `/panes` | `/:id` | `/panes/:id` |
| `/panes` | `/panes` | `/panes/panes` |

El último es el error más común al pasar rutas de `index.js` a un router: se copian con el principio puesto.

#### Desafío
Sacale el principio repetido a las dos rutas del vagón.

#### Pasos
1. Tocá **Ejecutar**: las dos dan 404.
2. En la primera, cambiá `'/relojes'` por `'/'`.
3. En la segunda, cambiá `'/relojes/:id'` por `'/:id'`.
4. Tocá **Ejecutar**.

#### Archivo
rutas/relojes.js

#### Archivos
index.js
```javascript
import express from 'express';
import { relojes } from './rutas/relojes.js';

const app = express();

app.use('/relojes', relojes);
app.use((req, res) => res.status(404).json({ error: 'Eso no existe' }));

app.listen(3000);
```

#### Pedidos
```http
### Todos
GET http://localhost:3000/relojes

### El 1
GET http://localhost:3000/relojes/1
```

#### Código inicial
```javascript
import { Router } from 'express';

export const relojes = Router();

relojes.get('/relojes', (req, res) => {
  res.json([{ id: 1, hora: '12:04' }]);
});

relojes.get('/relojes/:id', (req, res) => {
  res.json({ id: Number(req.params.id), hora: '12:04' });
});
```

#### Salida esperada
```
→ GET /relojes
← 200 OK
[{ "id": 1, "hora": "12:04" }]

→ GET /relojes/1
← 200 OK
{ "id": 1, "hora": "12:04" }
```

#### Solución
```javascript
import { Router } from 'express';

export const relojes = Router();

relojes.get('/', (req, res) => {
  res.json([{ id: 1, hora: '12:04' }]);
});

relojes.get('/:id', (req, res) => {
  res.json({ id: Number(req.params.id), hora: '12:04' });
});
```

#### Al superarla
Quirque entra diciendo el nombre una sola vez. Adentro hay cuarenta relojes y todos marcan lo mismo. Se queda un rato largo.

#### Imagen
- Un vagón lleno de relojes de todos los tamaños, todos a la misma hora.
- Quirque, emocionado, en el centro.

### Micro-misión R02-N05-P4 · Un guardia para todo el vagón

```meta
lugar: El vagón de los puesteros
personajes: Nima, Telma
carta: Middleware en un enganche | app.use('/puesteros', pedirPlaca, puesteros) · protege todas sus rutas de una vez
recompensa: xp 15, monedas 3
```

#### Escena
En este vagón viajan las fichas de la gente: nombres, teléfonos. Telma baja la voz. —Faroles mira cualquiera. **Esto no.** Y no quiero un guardia por asiento. Quiero uno en la puerta.

#### Gheco sugiere
En `app.use` también puede haber varias funciones, y corren de izquierda a derecha. Si el guardia va **antes** del vagón, cuida todas sus rutas:

```javascript
app.use('/caja', pedirLlave, caja);
```

Así no hay que acordarse de ponerlo en cada ruta. Las que se agreguen mañana también quedan cuidadas. `pedirPlaca` ya está importada.

#### Desafío
Cuidá el vagón entero de los puesteros con `pedirPlaca`. El de los faroles queda abierto.

#### Pasos
1. En el renglón de `/puesteros`, agregá `pedirPlaca,` antes de `puesteros`.
2. Tocá **Ejecutar**: faroles anda sin placa; puesteros, solo con ella.

#### Archivos
guardias.js
```javascript
export function pedirPlaca(req, res, next) {
  if (req.headers['x-placa'] !== 'central') {
    return res.status(401).json({ error: 'Falta la placa' });
  }
  next();
}
```

rutas/faroles.js
```javascript
import { Router } from 'express';

export const faroles = Router();
faroles.get('/', (req, res) => res.json([{ id: 1, calle: 'norte' }]));
```

rutas/puesteros.js
```javascript
import { Router } from 'express';

export const puesteros = Router();
puesteros.get('/', (req, res) => res.json([{ id: 1, nombre: 'Tati' }]));
puesteros.get('/:id', (req, res) => res.json({ id: 1, nombre: 'Tati' }));
```

#### Pedidos
```http
### Los faroles, sin placa
GET http://localhost:3000/faroles

### Los puesteros, sin placa
GET http://localhost:3000/puesteros

### Uno solo, tampoco
GET http://localhost:3000/puesteros/1

### Con placa
GET http://localhost:3000/puesteros
X-Placa: central
```

#### Código inicial
```javascript
import express from 'express';
import { pedirPlaca } from './guardias.js';
import { faroles } from './rutas/faroles.js';
import { puesteros } from './rutas/puesteros.js';

const app = express();

app.use('/faroles', faroles);
app.use('/puesteros', puesteros);

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles
← 200 OK
[{ "id": 1, "calle": "norte" }]

→ GET /puesteros
← 401 Unauthorized
{ "error": "Falta la placa" }

→ GET /puesteros/1
← 401 Unauthorized
{ "error": "Falta la placa" }

→ GET /puesteros
← 200 OK
[{ "id": 1, "nombre": "Tati" }]
```

#### Solución
```javascript
import express from 'express';
import { pedirPlaca } from './guardias.js';
import { faroles } from './rutas/faroles.js';
import { puesteros } from './rutas/puesteros.js';

const app = express();

app.use('/faroles', faroles);
app.use('/puesteros', pedirPlaca, puesteros);

app.listen(3000);
```

#### Al superarla
Telma prueba la puerta con un brazo, después con otro. Con los ocho. No cede. —Bien —dice—. Así se cuida a la gente.

#### Imagen
- Un vagón con una puerta maciza y una lucecita roja; Telma la empuja con varios brazos.
- Nima, satisfecha, con la placa colgada del cuello.

### Micro-misión R02-N05-P5 · Cada cosa en su vagón

```meta
lugar: El patio de maniobras
personajes: Nima, Quirque, Lucio
carta: Rutas y datos, separados | la ruta sabe de pedidos y códigos · los datos saben buscar y guardar, y no conocen el 404
recompensa: xp 15, monedas 4
```

#### Escena
Lucio quiere cambiar la libreta por un fichero. —¿Hay que tocar las puertas? ¿Los carteles? —pregunta Quirque, con un hilo de voz. —Depende —dice Nima— de si los separé bien.

#### Gheco sugiere
En las rutas hay dos trabajos mezclados: **hablar con quien pide** (leer `req`, elegir el código) y **manejar los datos** (buscar, guardar). Se separan en dos archivos.

El de datos exporta funciones simples, que no saben nada de `req` ni de `res`:

```javascript
export const buscar = (id) => panes.find((p) => p.id === id);
```

Si no encuentra, devuelve `undefined`. **Qué código va** lo decide la ruta. El día que los datos vivan en otro lado, se cambia este archivo, y la ruta ni se entera.

#### Desafío
Escribí en `datos/faroles.js` las tres funciones que usan las rutas: `todos`, `buscar` y `agregar`.

#### Pasos
1. `export const todos = () => lista;`.
2. `export const buscar = (id) => lista.find((f) => f.id === id);`.
3. `export function agregar(calle) {` y adentro: `const nuevo = { id: proximoId++, calle };`, `lista.push(nuevo);` y `return nuevo;`.
4. Tocá **Ejecutar**.

#### Archivo
datos/faroles.js

#### Archivos
index.js
```javascript
import express from 'express';
import { faroles } from './rutas/faroles.js';

const app = express();
app.use(express.json());
app.use('/faroles', faroles);

app.listen(3000);
```

rutas/faroles.js
```javascript
import { Router } from 'express';
import { agregar, buscar, todos } from '../datos/faroles.js';

export const faroles = Router();

faroles.get('/', (req, res) => res.json(todos()));

faroles.get('/:id', (req, res) => {
  const farol = buscar(Number(req.params.id));
  if (!farol) return res.status(404).json({ error: 'No existe ese farol' });
  res.json(farol);
});

faroles.post('/', (req, res) => {
  if (!req.body.calle) return res.status(400).json({ error: 'Falta la calle' });
  res.status(201).json(agregar(req.body.calle));
});
```

#### Pedidos
```http
### Agregar
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "este" }

### El nuevo
GET http://localhost:3000/faroles/2

### Uno que no está
GET http://localhost:3000/faroles/7
```

#### Código inicial
```javascript
const lista = [{ id: 1, calle: 'norte' }];
let proximoId = 2;

// todos(), buscar(id) y agregar(calle)
```

#### Salida esperada
```
→ POST /faroles
← 201 Created
{ "id": 2, "calle": "este" }

→ GET /faroles/2
← 200 OK
{ "id": 2, "calle": "este" }

→ GET /faroles/7
← 404 Not Found
{ "error": "No existe ese farol" }
```

#### Solución
```javascript
const lista = [{ id: 1, calle: 'norte' }];
let proximoId = 2;

export const todos = () => lista;

export const buscar = (id) => lista.find((f) => f.id === id);

export function agregar(calle) {
  const nuevo = { id: proximoId++, calle };
  lista.push(nuevo);
  return nuevo;
}
```

#### Al superarla
Lucio cambia la libreta por un fichero, y el fichero por una lata de galletitas. Ninguna puerta se entera. Quirque respira.

#### Imagen
- El Expreso, ahora con varios vagones de distintos colores, cada uno con un dibujo en la puerta (farol, calle, persona, reloj).
- Lucio lleva una lata de galletitas con fichas; Quirque, aliviado, se seca la frente.

## R02-N06 · El vagón de los errores

```meta
tipo: tema
padre: R02-N05
precio: 10
criatura: troll
temas: node.middleware
usa: node.express, web.http
```

### Crónica

En la cola del tren hay un vagón sin ventanas. Adentro, en una mesita, trabaja el Contestador. Le llegan todas las cosas que salen mal en los otros vagones.

—Antes, cada uno las arreglaba como podía —cuenta, con su voz de lata—. Uno gritaba. Otro se quedaba mudo. Uno contaba **todo**: dónde está la llave, qué tornillo falta. Ahora me las mandan a mí.

Levanta un papel chamuscado, lo lee entero y lo guarda en un cajón. Después escribe otro, cortito y amable, y lo manda arriba. —El largo es **para nosotros** —explica—. El corto es para quien pidió.

### Objetivos

- Escribir el **manejador de errores**, con sus **cuatro** parámetros.
- Lanzar un error con su código desde cualquier ruta.
- Saber que en **Express 5** los errores de las funciones `async` llegan solos.
- No mostrarle a quien pide lo que solo te sirve a vos.

### Antes de empezar

- R02-N04 y R02-N05.

### Explicación

#### El problema
Una función lanza un error y nadie lo atrapa. Express contesta solo un 500, con una página que, en tu compu, muestra el mensaje y hasta las carpetas de tu proyecto. Una API no puede contestar eso.

#### El manejador: cuatro parámetros
```javascript
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(500).json({ error: 'Algo se rompió en la Central' });
});
```

Va **último de todo**, después del 404. Express lo reconoce porque tiene **cuatro** parámetros, con el error primero. Con tres, cree que es un middleware común. Por eso `next` va aunque no lo uses.

#### Cómo llegan los errores
| Forma | Ejemplo |
|---|---|
| Se lanza | `throw new Error('…')` |
| Se pasa | `next(error)` |
| Falla algo con `await` | en Express 5 llega **solo** |

> En **Express 4**, que todavía se usa mucho, un error dentro de una función `async` no llegaba. Había que atraparlo a mano con `try` y `catch` y llamar a `next(error)`. Si ves código así, es por eso.

#### Errores con su código
No todo es un 500. Al error se le puede anotar el código que corresponde:

```javascript
function fallo(status, mensaje) {
  return Object.assign(new Error(mensaje), { status });
}

throw fallo(404, 'No existe ese farol');
```

Y el manejador decide:

```javascript
app.use((err, req, res, next) => {
  const status = err.status ?? 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'Error en el servidor' : err.message });
});
```

- Si el error trae código (4xx), es algo que **quien pide** puede corregir: se le cuenta.
- Si no trae, es un problema **nuestro**: se anota en el servidor, y afuera va un mensaje general.

`express.json()` usa esta misma idea: si el JSON está mal escrito, lanza un error con `status` 400.

#### Por qué no se muestra el detalle
El mensaje de un error de adentro puede decir el nombre de una tabla, una carpeta o una consulta entera. Para quien pide no sirve de nada. Para quien quiere entrar sin permiso, es un mapa.

### Código de ejemplo

`index.js`

```javascript
import express from 'express';
import { readFile } from 'node:fs/promises';

const app = express();
app.use(express.json());

const fallo = (status, mensaje) => Object.assign(new Error(mensaje), { status });

app.post('/faroles', (req, res) => {
  if (!req.body.calle) throw fallo(400, 'Falta la calle');
  res.status(201).json({ id: 1, calle: req.body.calle });
});

app.get('/plano', async (req, res) => {
  const texto = await readFile('plano-secreto.txt', 'utf8'); // no existe
  res.json({ texto });
});

app.use((req, res, next) => next(fallo(404, `No existe ${req.url}`)));

app.use((err, req, res, next) => {
  const status = err.status ?? 500;
  if (status >= 500) console.log('[solo para nosotros]', err.code);
  res.status(status).json({ error: status >= 500 ? 'Error en el servidor' : err.message });
});

app.listen(3000);
```

`pedidos.http`

```http
### Falta un dato
POST http://localhost:3000/faroles
Content-Type: application/json

{ }

### Se rompe algo nuestro
GET http://localhost:3000/plano

### No existe
GET http://localhost:3000/dragones
```

### Salida esperada

```
→ POST /faroles
← 400 Bad Request
{ "error": "Falta la calle" }

→ GET /plano
[solo para nosotros] ENOENT
← 500 Internal Server Error
{ "error": "Error en el servidor" }

→ GET /dragones
← 404 Not Found
{ "error": "No existe /dragones" }
```

### ¿Para qué sirve?

Con un solo lugar para los errores, todas las respuestas malas tienen la misma forma, y la página que usa tu API las puede mostrar siempre igual. Además, todo lo que falla queda anotado en un sitio.

### Errores habituales

**Troll: el manejador con tres parámetros.** Express no lo usa para los errores. Van cuatro.

**Ogro: el manejador antes de las rutas.** No se entera de lo que falla después.

**Troll: `res.json({ error: err.message })` con un 500.** Le cuenta a cualquiera cómo está hecho tu servidor.

**Ogro: `throw` adentro de un `setTimeout`.** Ese error no lo atrapa Express: el servidor se cae.

### Prueba del sello

1. ¿Cómo sabe Express cuál es el manejador de errores?
2. ¿Dónde va, y por qué?
3. ¿Qué se le cuenta a quien pide cuando es un 400? ¿Y cuando es un 500?
4. ¿Qué cambió entre Express 4 y Express 5 con las funciones `async`?

### Referencias

- [Manejo de errores](https://expressjs.com/es/guide/error-handling.html) · la guía oficial, en castellano
- [`throw`](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Statements/throw) · MDN

### Micro-misión R02-N06-P1 · Cuatro manos

```meta
lugar: El vagón sin ventanas
personajes: Nima, El Contestador
criatura: troll
carta: El manejador de errores | app.use((err, req, res, next) => …) · cuatro parámetros, y va último
recompensa: xp 10, oro 10
```

#### Escena
Algo explota en el vagón tres. Un papel chamuscado cae en la mesita, pero el Contestador no lo ve: está mirando para otro lado. —Me falta una mano —dice—. Con tres no lo agarro.

#### Gheco sugiere
Cuando una función lanza un error (`throw new Error('…')`), la cinta se corta y Express busca un puesto especial: el **manejador de errores**. Lo reconoce porque recibe **cuatro** cosas, y la primera es el error:

```javascript
app.use((err, req, res, next) => {
  res.status(418).json({ error: 'Se volcó el té' });
});
```

`err` es el error. `next` no se usa, pero **tiene que estar**: sin él serían tres, y Express lo tomaría por un middleware común. Va al final de todo.

#### Desafío
Escribí el manejador: 500, con `{ error: 'Algo se rompió en la Central' }`.

#### Pasos
1. Tocá **Ejecutar** y mirá lo que sale sin manejador.
2. Donde está el comentario: `app.use((err, req, res, next) => {`.
3. Adentro: `res.status(500).json({ error: 'Algo se rompió en la Central' });`. Cerrá con `});`.
4. Tocá **Ejecutar**.

#### Pedidos
```http
### Anda
GET http://localhost:3000/faroles

### Explota
GET http://localhost:3000/caldera
```

#### Código inicial
```javascript
import express from 'express';

const app = express();

app.get('/faroles', (req, res) => res.json([{ id: 1 }]));

app.get('/caldera', (req, res) => {
  throw new Error('La válvula 7 está rota');
});

// El manejador de errores

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles
← 200 OK
[{ "id": 1 }]

→ GET /caldera
← 500 Internal Server Error
{ "error": "Algo se rompió en la Central" }
```

#### Solución
```javascript
import express from 'express';

const app = express();

app.get('/faroles', (req, res) => res.json([{ id: 1 }]));

app.get('/caldera', (req, res) => {
  throw new Error('La válvula 7 está rota');
});

app.use((err, req, res, next) => {
  res.status(500).json({ error: 'Algo se rompió en la Central' });
});

app.listen(3000);
```

#### Al superarla
Rulo le consigue un cuarto bracito de alambre. El Contestador lo mueve para un lado, para el otro, y ataja el papel siguiente en el aire. —¡La tengo!

#### Imagen
- Un vagón sin ventanas con una mesita y una lámpara; el Contestador estrena un cuarto brazo de alambre y ataja un papel chamuscado.
- Nima, a su lado, con las herramientas.

### Micro-misión R02-N06-P2 · El largo y el corto

```meta
lugar: El vagón sin ventanas
personajes: Nima, El Contestador, Telma
criatura: troll
carta: No mostrar el detalle | console.log(err.message) para nosotros · afuera, un mensaje general
recompensa: xp 10, oro 10
```

#### Escena
Un troll lee en voz alta lo que el tren contestó recién: «No abre la caja con la clave cobre-88». Toda la Feria lo escuchó. Telma se tapa la cara con cuatro brazos.

#### Gheco sugiere
**`err.message`** es el texto del error. Sirve para **arreglarlo**, así que va a la consola del servidor, que solo ve quien lo maneja.

A quien pide no le sirve, y a veces cuenta de más: una clave, una carpeta, el nombre de una tabla. A esa persona se le dice algo corto, que no explique cómo está hecho todo por dentro.

#### Desafío
Mandá el detalle a la consola y contestá solo `Error en el servidor`.

#### Pasos
1. En el manejador, arriba de `res`, escribí ``console.log(`[interno] ${err.message}`);``.
2. En la respuesta, cambiá `err.message` por `'Error en el servidor'`.
3. Tocá **Ejecutar**.

#### Pedidos
```http
### La caja
GET http://localhost:3000/caja
```

#### Código inicial
```javascript
import express from 'express';

const app = express();

app.get('/caja', (req, res) => {
  throw new Error('No abre la caja con la clave cobre-88');
});

app.use((err, req, res, next) => {
  res.status(500).json({ error: err.message });
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /caja
[interno] No abre la caja con la clave cobre-88
← 500 Internal Server Error
{ "error": "Error en el servidor" }
```

#### Solución
```javascript
import express from 'express';

const app = express();

app.get('/caja', (req, res) => {
  throw new Error('No abre la caja con la clave cobre-88');
});

app.use((err, req, res, next) => {
  console.log(`[interno] ${err.message}`);
  res.status(500).json({ error: 'Error en el servidor' });
});

app.listen(3000);
```

#### Al superarla
Telma cambia la clave de la caja. Por las dudas, cambia también la de al lado. El troll sigue con la oreja pegada a la puerta, pero ahora escucha siempre lo mismo.

#### Imagen
- Un troll con una bocina lee un papel ante una multitud; Telma, horrorizada, se cubre la cara.
- El Contestador guarda otro papel en un cajón con llave.

### Micro-misión R02-N06-P3 · Cada error con su número

```meta
lugar: El vagón sin ventanas
personajes: Nima, El Contestador
carta: Errores con status | error.status = 404 · el manejador usa err.status ?? 500
recompensa: xp 15, monedas 3
```

#### Escena
—Este dice que falta un dato —lee el Contestador—. Y este, que no existe. Y los dos me llegan como **500**. ¡Pero no es culpa nuestra! —Prende tres luces a la vez, indignado.

#### Gheco sugiere
Un error es un objeto, y se le puede anotar lo que haga falta. Acá, `fallo(404, 'No está')` crea un error y le pone el código en `status` (estado).

En el manejador, se usa ese código si vino, y si no, 500. Para eso está **`??`**: «y si no hay, esto otro»:

```javascript
const color = farol.color ?? 'blanco';
```

#### Desafío
Hacé que el manejador use el código que trae el error. Y si es menor que 500, que muestre su mensaje.

#### Pasos
1. En el manejador, arriba: `const status = err.status ?? 500;`.
2. Abajo: `const mensaje = status < 500 ? err.message : 'Error en el servidor';`. El `?` y el `:` eligen: si es menor que 500, el primero; si no, el segundo.
3. Cambiá la respuesta por `res.status(status).json({ error: mensaje });`.
4. Tocá **Ejecutar**: 404, 400 y 500.

#### Archivos
fallo.js
```javascript
export function fallo(status, mensaje) {
  const error = new Error(mensaje);
  error.status = status;
  return error;
}
```

#### Pedidos
```http
### Uno que no está
GET http://localhost:3000/faroles/9

### Un id raro
GET http://localhost:3000/faroles/hola

### Algo nuestro
GET http://localhost:3000/caldera
```

#### Código inicial
```javascript
import express from 'express';
import { fallo } from './fallo.js';

const app = express();

app.get('/faroles/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw fallo(400, 'El id es un número entero');
  throw fallo(404, 'No existe ese farol');
});

app.get('/caldera', (req, res) => {
  throw new Error('La válvula 7 está rota');
});

app.use((err, req, res, next) => {
  res.status(500).json({ error: 'Error en el servidor' });
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles/9
← 404 Not Found
{ "error": "No existe ese farol" }

→ GET /faroles/hola
← 400 Bad Request
{ "error": "El id es un número entero" }

→ GET /caldera
← 500 Internal Server Error
{ "error": "Error en el servidor" }
```

#### Solución
```javascript
import express from 'express';
import { fallo } from './fallo.js';

const app = express();

app.get('/faroles/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw fallo(400, 'El id es un número entero');
  throw fallo(404, 'No existe ese farol');
});

app.get('/caldera', (req, res) => {
  throw new Error('La válvula 7 está rota');
});

app.use((err, req, res, next) => {
  const status = err.status ?? 500;
  const mensaje = status < 500 ? err.message : 'Error en el servidor';
  res.status(status).json({ error: mensaje });
});

app.listen(3000);
```

#### Al superarla
El Contestador arma tres cajones: «corregilo vos», «no está» y «perdón, es nuestro». El tercero es el más chico. Le puso un moño.

#### Imagen
- Tres cajones con dibujos simples (un lápiz, una lupa, una llave inglesa con un moño).
- El Contestador reparte papeles con sus cuatro brazos.

### Micro-misión R02-N06-P4 · Lo que tarda también falla

```meta
lugar: El vagón del archivo
personajes: Nima, Rulo
criatura: esqueleto
carta: Errores con await | en Express 5 llegan solos al manejador · err.code === 'ENOENT': el archivo no existe
recompensa: xp 15, monedas 3
```

#### Escena
Rulo fue a buscar un plano. Tarda. Vuelve con las manos vacías y cara de «no sé cómo decirlo». Un esqueleto de cable se encoge de hombros atrás de él.

#### Gheco sugiere
Leer un archivo tarda, por eso se espera con `await`. Si el archivo no existe, en ese momento **falla**: lanza un error, aunque vos no hayas escrito ningún `throw`. En **Express 5** ese error llega solo al manejador.

Los errores de Node traen un **`code`** con la causa. **`ENOENT`** quiere decir «ese archivo no existe» (*Error NO ENTry*). Acá, eso es un 404. (`trim()`, en la ruta, saca los espacios y renglones vacíos de las puntas del texto.)

> En un proyecto de verdad, antes de usar un dato de la ruta como nombre de archivo hay que revisarlo: con `../`, alguien puede salirse de la carpeta y leer otra cosa.

#### Desafío
En el manejador, si `err.code` es `'ENOENT'`, contestá 404 con `No existe ese plano`.

#### Pasos
1. Tocá **Ejecutar**: el segundo pedido da 500.
2. Como primer renglón del manejador: `if (err.code === 'ENOENT') return res.status(404).json({ error: 'No existe ese plano' });`.
3. Tocá **Ejecutar**.

#### Archivos
planos/norte.txt
```txt
Calle norte: doce faroles y una fuente.
```

#### Pedidos
```http
### Está
GET http://localhost:3000/planos/norte

### No está
GET http://localhost:3000/planos/luna
```

#### Código inicial
```javascript
import express from 'express';
import { readFile } from 'node:fs/promises';

const app = express();

app.get('/planos/:calle', async (req, res) => {
  const texto = await readFile(`planos/${req.params.calle}.txt`, 'utf8');
  res.json({ plano: texto.trim() });
});

app.use((err, req, res, next) => {
  res.status(500).json({ error: 'Error en el servidor' });
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /planos/norte
← 200 OK
{ "plano": "Calle norte: doce faroles y una fuente." }

→ GET /planos/luna
← 404 Not Found
{ "error": "No existe ese plano" }
```

#### Solución
```javascript
import express from 'express';
import { readFile } from 'node:fs/promises';

const app = express();

app.get('/planos/:calle', async (req, res) => {
  const texto = await readFile(`planos/${req.params.calle}.txt`, 'utf8');
  res.json({ plano: texto.trim() });
});

app.use((err, req, res, next) => {
  if (err.code === 'ENOENT') return res.status(404).json({ error: 'No existe ese plano' });
  res.status(500).json({ error: 'Error en el servidor' });
});

app.listen(3000);
```

#### Al superarla
—No hay plano de la luna —anuncia Rulo, y después lo piensa—. **Todavía.** Saca la tiza.

#### Imagen
- Un vagón con estantes de planos enrollados; un hueco vacío iluminado.
- Rulo, con las manos vacías; un esqueleto de cable se encoge de hombros.

### Micro-misión R02-N06-P5 · La coma de más

```meta
lugar: El vagón sin ventanas
personajes: Nima, El Contestador, Gheco
criatura: slime
carta: JSON mal escrito | express.json() lanza un error con status 400 · el 404 también puede ir con next(error)
recompensa: xp 15, monedas 4
```

#### Escena
El paquete viene cerrado, pero algo se mueve adentro. Nima lo abre: un slime verde, feliz, abrazado a **una coma**. El Contestador lo saca con una pinza. —Esto no es nuestro —dictamina.

#### Gheco sugiere
Si el JSON que mandaron está mal escrito, `express.json()` lanza un error que ya trae su código: `err.status` es 400. Con el manejador que usa `err.status`, sale bien solo. Pero el mensaje original está en inglés y habla de letras y posiciones. Se lo puede reconocer por su **`type`** (tipo): `'entity.parse.failed'`, «no se pudo leer».

Y para juntar **todo** en un solo lugar, el 404 también puede avisar con **`next(error)`**: pasa el error a la cinta, directo al manejador.

#### Desafío
Que el JSON roto conteste `El JSON está mal escrito`, y que el 404 pase por el manejador.

#### Pasos
1. En el middleware del 404, cambiá lo de adentro por `next(fallo(404, 'Eso no existe'));`.
2. En el manejador, arriba de `const status`: `if (err.type === 'entity.parse.failed') err.message = 'El JSON está mal escrito';`.
3. Tocá **Ejecutar**.

#### Archivos
fallo.js
```javascript
export function fallo(status, mensaje) {
  const error = new Error(mensaje);
  error.status = status;
  return error;
}
```

#### Pedidos
```http
### Una coma de más
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "este", }

### Eso no existe
GET http://localhost:3000/dragones
```

#### Código inicial
```javascript
import express from 'express';
import { fallo } from './fallo.js';

const app = express();
app.use(express.json());

app.post('/faroles', (req, res) => res.status(201).json(req.body));

app.use((req, res, next) => {
  res.status(404).send('Cannot GET');
});

app.use((err, req, res, next) => {
  const status = err.status ?? 500;
  const mensaje = status < 500 ? err.message : 'Error en el servidor';
  res.status(status).json({ error: mensaje });
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /faroles
← 400 Bad Request
{ "error": "El JSON está mal escrito" }

→ GET /dragones
← 404 Not Found
{ "error": "Eso no existe" }
```

#### Solución
```javascript
import express from 'express';
import { fallo } from './fallo.js';

const app = express();
app.use(express.json());

app.post('/faroles', (req, res) => res.status(201).json(req.body));

app.use((req, res, next) => {
  next(fallo(404, 'Eso no existe'));
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') err.message = 'El JSON está mal escrito';
  const status = err.status ?? 500;
  const mensaje = status < 500 ? err.message : 'Error en el servidor';
  res.status(status).json({ error: mensaje });
});

app.listen(3000);
```

#### Al superarla
El slime se va saltando con su coma. Todo lo que sale mal en el tren pasa ahora por una sola mesa, y sale de ahí con la misma letra. El Contestador afila el lápiz. Afuera, en la cinta, algo **cruje**.

#### Imagen
- Un paquete abierto con un slime verde que abraza una coma brillante; el Contestador lo levanta con una pinza.
- Al fondo, por la puerta entreabierta, una sombra enorme sobre la cinta.

## R02-N07 · Jefe: el Ogro de la Cinta Desordenada

```meta
tipo: jefe
padre: R02-N06
precio: 10
criatura: ogro
insignia: Jefe de Andén
insignia_descripcion: Pusiste en orden la cinta del Expreso: cada pedido pasa por quien tiene que pasar, cuando tiene que pasar.
usa: node.express, node.middleware, web.api-rest
```

### Crónica

La cinta cruje, se tuerce y se frena. En el medio está parado un **ogro** con botas de maquinista, del alto de dos vagones. Agarra un puesto, con empleado y todo, y lo cambia de lugar. Da un paso atrás, lo mira, se ríe, y cambia otro.

—¡NO ROMPO NADA! —avisa—. ¡ESTÁ TODO! ¡CONTÁ!

Y es verdad. No falta ningún puesto. El guardia está, pero después del depósito. Quien abre los paquetes está, pero al final. El cartel de «Fin del recorrido» está, en la primera estación.

Quirque saca la libreta y le muestra a Nima los renglones que fue juntando: *el orden, el orden, otra vez el orden*. —Lo de él no es maldad —dice—. Le gusta cómo suena cuando todos se confunden.

Nima se arremanga. —A mí me gusta más cómo suena un enganche.

### Objetivos

- Ordenar una aplicación de Express entera, de punta a punta.
- Juntar lo de la rama: rutas, `Router`, guardias, 404 y errores.
- Encontrar el problema mirando **el síntoma**, sin que nada avise.

### Antes de empezar

- Todos los nodos de la rama (R02-N01 a R02-N06).

### Explicación

#### Cómo encarar a este jefe
Son cuatro fases sobre **la misma aplicación**. Este ogro no rompe el código: lo cambia de lugar. Por eso casi no hay mensajes de error, y hay que guiarse por el síntoma.

| Síntoma | Dónde mirar |
|---|---|
| `req.body` es `undefined` | `express.json()` está después de las rutas |
| todo da 404 | el 404 está antes que las rutas |
| pasa sin placa | el guardia está después de la función |
| sale una página en lugar de JSON | el manejador no tiene cuatro parámetros, o no está último |
| no contesta nunca | falta un `next()` |

#### El orden, por última vez
```
registrar → express.json() → rutas (con sus guardias) → 404 → errores
```

Si lo sabés de memoria, ya ganaste.

### Micro-misión R02-N07-P1 · El paquete cerrado

```meta
lugar: La cinta torcida
personajes: Nima, Quirque
criatura: ogro
carta: Primero se abre | express.json() va antes que cualquier ruta que use req.body
recompensa: xp 15, monedas 3
```

#### Escena
El ogro levanta a la señora que abre los paquetes, con silla y tijera, y la deja al final de todo. —¡Acá tiene más luz! —dice.

#### Gheco sugiere
Fase 1. Los POST dan error porque el paquete llega cerrado: `req.body` es `undefined`. La línea que lo abre **está**, pero corre después de las rutas, cuando ya es tarde.

El vagón de los faroles está en `rutas/faroles.js`. Ahí no hay que tocar nada: el problema es el orden de `index.js`.

#### Desafío
Dejá `express.json()` en su lugar.

#### Pasos
1. Tocá **Ejecutar**: crear da 500.
2. Cortá el renglón `app.use(express.json());`.
3. Pegalo abajo de `const app = express();`, antes del vagón.
4. Tocá **Ejecutar**.

#### Archivos
rutas/faroles.js
```javascript
import { Router } from 'express';

export const faroles = Router();
const lista = [{ id: 1, calle: 'norte' }];

faroles.get('/', (req, res) => res.json(lista));

faroles.post('/', (req, res) => {
  const nuevo = { id: lista.length + 1, calle: req.body.calle };
  lista.push(nuevo);
  res.status(201).json(nuevo);
});
```

#### Pedidos
```http
### Crear
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "sur" }

### La lista
GET http://localhost:3000/faroles
```

#### Código inicial
```javascript
import express from 'express';
import { faroles } from './rutas/faroles.js';

const app = express();

app.use('/faroles', faroles);
app.use(express.json());

app.listen(3000);
```

#### Salida esperada
```
→ POST /faroles
← 201 Created
{ "id": 2, "calle": "sur" }

→ GET /faroles
← 200 OK
[{ "id": 1, "calle": "norte" }, { "id": 2, "calle": "sur" }]
```

#### Solución
```javascript
import express from 'express';
import { faroles } from './rutas/faroles.js';

const app = express();
app.use(express.json());

app.use('/faroles', faroles);

app.listen(3000);
```

#### Al superarla
La señora vuelve a su puesto sin haber soltado la tijera. —Allá no había más luz —le aclara al ogro. El ogro resopla y busca otra cosa para mover.

#### Imagen
- Un ogro enorme con botas de maquinista sostiene en alto a una señora sentada en su silla, con una tijera.
- Nima lo enfrenta, chiquita, con las manos en la cintura; la cinta, torcida.

### Micro-misión R02-N07-P2 · Fin del recorrido

```meta
lugar: La cinta torcida
personajes: Nima, Rulo
criatura: ogro
carta: El 404, último | app.use sin ruta se queda con todo lo que llega · los vagones van antes
recompensa: xp 15, monedas 3
```

#### Escena
¡Pum! El cartel redondo cae en la primera estación. El tren frena. —¡Fin del recorrido! —canta el ogro—. ¡Todos abajo!

#### Gheco sugiere
Fase 2. Todo da 404, hasta lo que existe. Un `app.use` sin ruta atiende **cualquier** pedido, y está primero.

Además, el ogro desenganchó el vagón de las calles: está importado, pero nadie lo usa. Se engancha igual que el otro.

#### Desafío
Enganchá las calles en `/calles` y mandá el 404 al final.

#### Pasos
1. Cortá el renglón del 404 y pegalo abajo del vagón de los faroles.
2. Entre los dos, escribí `app.use('/calles', calles);`.
3. Tocá **Ejecutar**: 200, 200 y 404.

#### Archivos
rutas/faroles.js
```javascript
import { Router } from 'express';

export const faroles = Router();
faroles.get('/', (req, res) => res.json([{ id: 1, calle: 'norte' }]));
```

rutas/calles.js
```javascript
import { Router } from 'express';

export const calles = Router();
calles.get('/', (req, res) => res.json(['norte', 'sur']));
```

#### Pedidos
```http
### Faroles
GET http://localhost:3000/faroles

### Calles
GET http://localhost:3000/calles

### Dragones
GET http://localhost:3000/dragones
```

#### Código inicial
```javascript
import express from 'express';
import { calles } from './rutas/calles.js';
import { faroles } from './rutas/faroles.js';

const app = express();
app.use(express.json());

app.use((req, res) => res.status(404).json({ error: 'Eso no existe' }));
app.use('/faroles', faroles);

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles
← 200 OK
[{ "id": 1, "calle": "norte" }]

→ GET /calles
← 200 OK
["norte", "sur"]

→ GET /dragones
← 404 Not Found
{ "error": "Eso no existe" }
```

#### Solución
```javascript
import express from 'express';
import { calles } from './rutas/calles.js';
import { faroles } from './rutas/faroles.js';

const app = express();
app.use(express.json());

app.use('/faroles', faroles);
app.use('/calles', calles);
app.use((req, res) => res.status(404).json({ error: 'Eso no existe' }));

app.listen(3000);
```

#### Al superarla
**Clanc.** El vagón de las calles entra en su lugar, con las cortinas de mapas al viento. El ogro se rasca la oreja: ese ruido no lo tenía. No suena nada mal.

#### Imagen
- Un cartel redondo gigante cruzado en las vías; Nima y Rulo lo hacen rodar hacia el fondo.
- El ogro se rasca la oreja, intrigado.

### Micro-misión R02-N07-P3 · El guardia de espaldas

```meta
lugar: La cinta torcida
personajes: Nima, Telma
criatura: ogro
carta: El guardia, primero | en una ruta corren de izquierda a derecha: el guardia va antes de la función · y siempre next()
recompensa: xp 15, monedas 4
```

#### Escena
El guardia está en su silla, muy serio, mirando **la pared**. Atrás de él, la gente entra y sale con faroles abajo del brazo. El ogro le hizo girar la silla.

#### Gheco sugiere
Fase 3. Hay dos cosas mal en `rutas/faroles.js`:

1. En el DELETE, `pedirPlaca` está **después** de la función que borra. Corren de izquierda a derecha: cuando le toca, la respuesta ya salió.
2. Con la placa correcta, el pedido queda colgado: al guardia le falta decir «siga».

#### Desafío
Poné el guardia antes de la función que borra, y que deje pasar a quien muestra la placa.

#### Pasos
1. En `pedirPlaca`, abajo del `if`, agregá `next();`.
2. En la ruta, cambiá `borrar, pedirPlaca` por `pedirPlaca, borrar`.
3. Tocá **Ejecutar**: 401, 204 y la lista con uno menos.

#### Archivo
rutas/faroles.js

#### Archivos
index.js
```javascript
import express from 'express';
import { faroles } from './rutas/faroles.js';

const app = express();
app.use(express.json());
app.use('/faroles', faroles);
app.use((req, res) => res.status(404).json({ error: 'Eso no existe' }));

app.listen(3000);
```

#### Pedidos
```http
### Sin placa
DELETE http://localhost:3000/faroles/1

### Con placa
DELETE http://localhost:3000/faroles/2
X-Placa: central

### Los que quedan
GET http://localhost:3000/faroles
```

#### Código inicial
```javascript
import { Router } from 'express';

export const faroles = Router();
let lista = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

function pedirPlaca(req, res, next) {
  if (req.headers['x-placa'] !== 'central') {
    return res.status(401).json({ error: 'Falta la placa' });
  }
}

function borrar(req, res) {
  lista = lista.filter((f) => f.id !== Number(req.params.id));
  res.status(204).end();
}

faroles.get('/', (req, res) => res.json(lista));
faroles.delete('/:id', borrar, pedirPlaca);
```

#### Salida esperada
```
→ DELETE /faroles/1
← 401 Unauthorized
{ "error": "Falta la placa" }

→ DELETE /faroles/2
← 204 No Content

→ GET /faroles
← 200 OK
[{ "id": 1, "calle": "norte" }]
```

#### Solución
```javascript
import { Router } from 'express';

export const faroles = Router();
let lista = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

function pedirPlaca(req, res, next) {
  if (req.headers['x-placa'] !== 'central') {
    return res.status(401).json({ error: 'Falta la placa' });
  }
  next();
}

function borrar(req, res) {
  lista = lista.filter((f) => f.id !== Number(req.params.id));
  res.status(204).end();
}

faroles.get('/', (req, res) => res.json(lista));
faroles.delete('/:id', pedirPlaca, borrar);
```

#### Al superarla
Telma gira la silla del guardia con un solo brazo. Los faroles vuelven solos a sus ganchos, un poco avergonzados. Al ogro le quedan pocos puestos para mover, y empieza a mirarlos con cariño.

#### Imagen
- Un guardia sentado de cara a la pared; detrás, gente en puntas de pie con faroles.
- Telma gira la silla con un brazo; el ogro disimula, silbando.

### Micro-misión R02-N07-P4 · El último enganche

```meta
lugar: La cinta del Expreso
personajes: Nima, Quirque, Telma, Rulo, El Contestador, Gheco
criatura: ogro
carta: La cinta entera | registrar → json → rutas → 404 → errores (cuatro parámetros)
recompensa: xp 30, oro 20
item: Silbato de Jefe de Andén
```

#### Escena
El ogro se sienta en la cinta, y la cinta baja medio metro. —Si está todo ordenado —dice, sin gritar por primera vez—, **¿yo qué hago?**

Quirque lo mira. Se saca uno de los relojes y se lo pone en la mano. —Hace treinta años que busco un jefe de andén.

#### Gheco sugiere
Fase 4, la última. Está todo en el piso: hay que armar la cinta entera. Las piezas ya existen y están importadas. El orden lo sabés:

1. `registrar` (anota cada pedido);
2. `express.json()`;
3. el vagón, en `/faroles`;
4. `noExiste` (el 404);
5. `errores` (el manejador, con cuatro parámetros).

Cada una se pone con `app.use(…)`. Las funciones van **sin paréntesis**. La única que los lleva es `express.json()`, porque al llamarla *fabrica* el middleware.

#### Desafío
Armá la cinta con las cinco piezas, en orden.

#### Pasos
1. `app.use(registrar);` y abajo `app.use(express.json());`.
2. `app.use('/faroles', faroles);`.
3. `app.use(noExiste);` y, al final, `app.use(errores);`.
4. Tocá **Ejecutar**: son cinco pedidos. Los cinco tienen que contestar JSON.

#### Archivos
cinta.js
```javascript
export function registrar(req, res, next) {
  console.log(`· ${req.method} ${req.url}`);
  next();
}

export function noExiste(req, res, next) {
  next(Object.assign(new Error('Eso no existe'), { status: 404 }));
}

export function errores(err, req, res, next) {
  const status = err.status ?? 500;
  res.status(status).json({ error: status < 500 ? err.message : 'Error en el servidor' });
}
```

rutas/faroles.js
```javascript
import { Router } from 'express';

export const faroles = Router();
const lista = [{ id: 1, calle: 'norte' }];

faroles.get('/', (req, res) => res.json(lista));

faroles.get('/caldera', () => {
  throw new Error('La válvula 7 está rota');
});

faroles.post('/', (req, res) => {
  const { calle } = req.body;
  if (!calle) throw Object.assign(new Error('Falta la calle'), { status: 400 });
  const nuevo = { id: lista.length + 1, calle };
  lista.push(nuevo);
  res.status(201).location(`/faroles/${nuevo.id}`).json(nuevo);
});
```

#### Pedidos
```http
### Crear
# @cabeceras Location
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "sur" }

### Crear, sin la calle
POST http://localhost:3000/faroles
Content-Type: application/json

{ }

### La lista
GET http://localhost:3000/faroles

### Algo nuestro que falla
GET http://localhost:3000/faroles/caldera

### Nada
GET http://localhost:3000/dragones
```

#### Código inicial
```javascript
import express from 'express';
import { errores, noExiste, registrar } from './cinta.js';
import { faroles } from './rutas/faroles.js';

const app = express();

// La cinta: cinco piezas, en orden

app.listen(3000);
```

#### Salida esperada
```
→ POST /faroles
· POST /faroles
← 201 Created
Location: /faroles/2
{ "id": 2, "calle": "sur" }

→ POST /faroles
· POST /faroles
← 400 Bad Request
{ "error": "Falta la calle" }

→ GET /faroles
· GET /faroles
← 200 OK
[{ "id": 1, "calle": "norte" }, { "id": 2, "calle": "sur" }]

→ GET /faroles/caldera
· GET /faroles/caldera
← 500 Internal Server Error
{ "error": "Error en el servidor" }

→ GET /dragones
· GET /dragones
← 404 Not Found
{ "error": "Eso no existe" }
```

#### Solución
```javascript
import express from 'express';
import { errores, noExiste, registrar } from './cinta.js';
import { faroles } from './rutas/faroles.js';

const app = express();

app.use(registrar);
app.use(express.json());
app.use('/faroles', faroles);
app.use(noExiste);
app.use(errores);

app.listen(3000);
```

#### Al superarla
El ogro mira pasar los pedidos, uno atrás del otro, cada uno por su puesto. Suena parejo, como una canción. —Es **lindo** —dice, sorprendido. Se acomoda el reloj, que en su muñeca parece un anillo, y toca el silbato.

El Expreso sale. En hora.

Ya casi en la calle del este, el tren da un salto y las luces parpadean un segundo. Cuando vuelven, la libreta de Lucio está **en blanco**. Los faroles, las calles, los nombres: todo lo que guardaban en memoria se borró.

Telma no se sorprende. Saca una llave de hierro que le cuelga del cuello. —Era hora —dice—. Hay que bajar **al archivo**.

#### Imagen
- El Expreso sale de la estación entre vapor verde; el ogro, con gorra de jefe de andén y un relojito en la muñeca, toca el silbato.
- Quirque, emocionado, le hace la venia; Nima, Rulo, Telma y el Contestador, en la ventanilla.
- En la mano de Telma, una llave de hierro antigua.
