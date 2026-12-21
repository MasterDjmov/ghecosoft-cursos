# RAMA R01 · El idioma de los cables: HTTP y REST

```meta
tipo: tronco
posicion: 1
```

Qué viaja en un pedido y en una respuesta, los verbos, los códigos, cómo se nombran las rutas y qué es REST.

## R01-N01 · Un pedido y su respuesta

```meta
tipo: tema
padre: R00-N01
precio: 10
criatura: ogro
temas: web.http
usa: node.basico
```

### Crónica

Del tablero sale una tira de papel angosta, y otra, y otra. Un chico de rulos con un rollo de cable al hombro las va juntando del piso. —Soy **Rulo** —dice—. Llevo los cables. Estas tiras son lo que dice la gente de arriba, escrito.

Nima agarra una. Esperaba una frase. Encuentra una palabra en mayúsculas, una dirección y, abajo, unos renglones con dos puntos.

—Todos los pedidos llegan **escritos igual** —dice {mentor}—. Los del celular, los de la página, los del reloj de la torre. Por eso puedo contestarlos a todos. Ese idioma se llama **HTTP**.

Al fondo del pasillo suena otra línea. Nadie la atiende, pero se oye una voz de lata que contesta, muy contenta: «¡Todo perfecto!». {mentor} frunce las ventosas y no dice nada.

### Objetivos

- Saber qué partes tiene un **pedido** y qué partes tiene una **respuesta**.
- Leer una **dirección** (URL) parte por parte.
- Escribir pedidos en un archivo **`.http`**.
- Leer en el servidor qué pidieron: **`req.method`** y **`req.url`**.
- Contestar **JSON** avisando que es JSON, y no dejar ningún pedido sin respuesta.

### Antes de empezar

- La Clase 0: `createServer`, `req`, `res`, `res.end` y `listen`.

### Explicación

#### HTTP: un idioma para pedir y contestar
**HTTP** es el idioma que hablan el cliente y el servidor. Es texto, y tiene siempre la misma forma. El **cliente** (una página, una app) manda un **pedido**; el **servidor** manda **una respuesta**. Nunca al revés: el servidor no habla si no le preguntan.

Así se ve un pedido y lo que contesta el servidor:

```
GET /faroles/2 HTTP/1.1             ← el verbo y la ruta
Accept: application/json            ← cabeceras

HTTP/1.1 200 OK                     ← el código
Content-Type: application/json      ← cabeceras

{ "id": 2, "calle": "sur" }         ← el cuerpo
```

| | Pedido | Respuesta |
|---|---|---|
| El primer renglón | un **verbo** (qué quiere hacer) y una **ruta** (con qué) | un **código**: un número que dice cómo salió |
| **Cabeceras** | datos sobre el pedido: `Nombre: valor` | datos sobre la respuesta: `Nombre: valor` |
| **Cuerpo** | los datos que se mandan (muchas veces no hay) | lo que se contesta |

Entre las cabeceras y el cuerpo va **un renglón vacío**. Así el otro lado sabe dónde termina una cosa y empieza la otra.

#### La dirección, por partes
```
http://localhost:3000/faroles/2?orden=calle#mapa
└─┬─┘  └───┬───┘ └┬─┘└───┬────┘└─────┬────┘ └┬─┘
protocolo  host  puerto  ruta    query     fragmento
```

- **Protocolo**: el idioma (`http`, o `https`, que va cifrado).
- **Host**: en qué compu. `localhost` es esta misma.
- **Puerto**: en qué puerta. Si no se dice, es la 80 (o la 443 con `https`).
- **Ruta** (*path*): qué se pide.
- **Query** (o *querystring*): datos extra, después de un `?`. Cada uno es `nombre=valor` y se separan con `&`.
- **Fragmento**: lo que va después de `#`. **No viaja**: lo usa solo el navegador, para bajar hasta esa parte de la página.

#### Mandar pedidos: el archivo `.http`
Escribir una dirección en el navegador manda siempre un `GET`. Para mandar cualquier pedido se usa una herramienta. La nuestra es un archivo **`.http`**, que acá funciona solo y en tu compu se usa con la extensión *REST Client* de VS Code:

```http
### Todos los faroles
GET http://localhost:3000/faroles

### Uno solo, y quiero JSON
GET http://localhost:3000/faroles/2
Accept: application/json
```

- `###` separa un pedido del otro. Lo que va al lado es un título para vos.
- Las cabeceras van **pegadas** abajo del verbo, sin renglón vacío.

> Con la terminal también se puede: `curl -i http://localhost:3000/faroles` (en PowerShell, `curl.exe -i …`). Y hay programas con ventanas, como **Postman**.

#### Del lado del servidor
Lo que llegó está en `req`:
```javascript
const servidor = createServer((req, res) => {
  console.log(req.method, req.url);       // GET /faroles/2
  console.log(req.headers['accept']);     // application/json
});
```

- `req.method` es el verbo; `req.url`, la ruta con su query; `req.headers`, las cabeceras, con el nombre **en minúsculas**.

Y lo que se contesta se arma con `res`:
```javascript
res.setHeader('Content-Type', 'application/json');
res.end(JSON.stringify({ id: 2, calle: 'sur' }));
```

- **`Content-Type`** (tipo de contenido) avisa qué es el cuerpo. Sin esa cabecera, quien lo recibe ve letras y tiene que adivinar.
- `res.end` solo manda **texto**. **`JSON.stringify`** convierte un objeto en texto JSON. Es lo contrario de `JSON.parse`.

#### Una sola respuesta para cada pedido
- Si **no** llamás a `res.end`, el cliente se queda esperando. No hay error: solo silencio.
- Si contestás **dos veces**, el programa falla: la primera ya salió.

Por eso, cuando hay varios caminos (`if`), **cada uno tiene que terminar en una respuesta**, y conviene poner `return` después de contestar.

### Código de ejemplo

`index.js`

```javascript
import { createServer } from 'node:http';

const faroles = [
  { id: 1, calle: 'norte', encendido: true },
  { id: 2, calle: 'sur', encendido: false },
];

const servidor = createServer((req, res) => {
  console.log(`Llegó: ${req.method} ${req.url}`);

  if (req.url === '/faroles') {
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(faroles));
    return;
  }

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end('Probá con /faroles');
});

servidor.listen(3000);
```

`pedidos.http`

```http
### La portada
GET http://localhost:3000/

### Todos los faroles, y mostrame la cabecera
# @cabeceras Content-Type
GET http://localhost:3000/faroles
```

### Salida esperada

```
→ GET /
Llegó: GET /
← 200 OK
Probá con /faroles

→ GET /faroles
Llegó: GET /faroles
← 200 OK
Content-Type: application/json
[{ "id": 1, "calle": "norte", "encendido": true }, { "id": 2, "calle": "sur", "encendido": false }]
```

### ¿Para qué sirve?

Cuando algo no anda entre una página y su servidor, lo primero que se mira es esto: qué pedido salió y qué contestaron. Está en las herramientas del navegador (F12, solapa *Red*). Quien sabe leer un pedido encuentra el problema en un minuto.

### Errores habituales

**Ogro sin mensaje: el pedido que nunca termina.** Falta un `res.end` en alguno de los caminos. El navegador queda con la ruedita girando.

**Ogro: contestar dos veces.**
```
Error [ERR_HTTP_HEADERS_SENT]: Cannot set headers after they are sent to the client
```
Casi siempre falta un `return` después de la primera respuesta.

**Goblin: mandar un objeto sin convertir.** `res.end(farol)` falla, porque espera texto:
```
TypeError [ERR_INVALID_ARG_TYPE]: The "chunk" argument must be of type string or an instance of Buffer or Uint8Array. Received an instance of Object
```
Va `res.end(JSON.stringify(farol))`.

**Goblin: `req.headers['Accept']` da `undefined`.** Los nombres de las cabeceras llegan en minúsculas: `req.headers['accept']`.

### Prueba del sello

1. ¿Qué partes tiene un pedido? ¿Y una respuesta?
2. En `http://localhost:3000/faroles?calle=sur#mapa`, ¿cuál es la ruta, cuál la query y qué parte no viaja?
3. ¿Para qué sirve el renglón vacío de un pedido?
4. ¿Qué pasa si el servidor no llama a `res.end`?
5. ¿Quién habla primero, el cliente o el servidor?

### Referencias

- [Generalidades del protocolo HTTP](https://developer.mozilla.org/es/docs/Web/HTTP/Guides/Overview) · MDN, en castellano
- [Anatomía de una transacción HTTP](https://nodejs.org/es/learn/modules/anatomy-of-an-http-transaction) · cómo lo ve Node por dentro
- [REST Client](https://marketplace.visualstudio.com/items?itemName=humao.rest-client) · la extensión de VS Code para los archivos `.http`

### Micro-misión R01-N01-P1 · La primera tira

```meta
lugar: El tablero de {mentor}
personajes: Nima, Rulo, Gheco
carta: Un pedido | GET http://localhost:3000/faroles · primero el verbo, después la dirección · GET es «mostrame»
recompensa: xp 10, oro 10
```

#### Escena
—Para saber contestar, primero hay que saber pedir bien —dice Rulo, y le da a Nima una tira en blanco—. Pedile los faroles al tablero. Está encendido, no muerde.

#### Gheco sugiere
**HTTP** es el idioma en que se escriben los pedidos. Un pedido empieza con un **verbo**, que dice qué querés hacer, y sigue con la **dirección** de lo que querés. El verbo para pedir que te muestren algo es **`GET`** (traer):

```http
GET http://localhost:3000/algo
```

- `localhost` es esta misma compu y `3000` es la puerta —el **puerto**— donde atiende el servidor.
- `/algo` es la **ruta**: qué cosa le estás pidiendo.

**¿Dónde se escriben los pedidos?** En un archivo que termina en **`.http`**. Pensalo como una libreta de pedidos: escribís uno (su verbo y su dirección) y, al lado, aparece un botón que lo **manda** al servidor y te muestra lo que contesta. Un renglón que empieza con **`###`** es solo un **título** que ponés para acordarte de qué es cada pedido; ese renglón no se manda.

Esta vez **no escribís el servidor**: ya está hecho. Arriba, en el editor, está el archivo **`pedidos.http`** (ahí va tu pedido); el servidor —el archivo `index.js`, «el que se enciende»— lo podés mirar abajo, ya resuelto.

#### Desafío
Escribí el pedido que trae los faroles: la ruta es `/faroles`.

#### Pasos
1. Abajo del renglón que empieza con `###`, escribí `GET`.
2. En el mismo renglón, después de un espacio, la dirección: `http://localhost:3000/faroles`.
3. Tocá **Ejecutar**.

#### Archivo
pedidos.http

#### Archivos
index.js
```javascript
import { createServer } from 'node:http';

const faroles = [
  { id: 1, calle: 'norte' },
  { id: 2, calle: 'sur' },
];

const servidor = createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');
  if (req.url === '/faroles') {
    res.end(JSON.stringify(faroles));
    return;
  }
  res.end(JSON.stringify({ mensaje: 'Acá están los faroles en /faroles' }));
});

servidor.listen(3000);
```

#### Código inicial
```http
### Mostrame los faroles

```

#### Salida esperada
```
→ GET /faroles
← 200 OK
[{ "id": 1, "calle": "norte" }, { "id": 2, "calle": "sur" }]
```

#### Solución
```http
### Mostrame los faroles
GET http://localhost:3000/faroles
```

#### Al superarla
La tira entra por una ranura y, un segundo después, sale otra con la respuesta. —Así se ve desde arriba —dice Rulo—. Ahora mirá cómo se ve desde acá.

#### Imagen
- Un tablero de cables del tamaño de una pared, con ranuras de bronce por donde entran y salen tiras de papel luminosas.
- Nima mete una tira en una ranura; Rulo (chico de 13, rulos castaños, rollo de cable al hombro, overol verde) la mira.
- Gheco sostiene la punta de otra tira.

### Micro-misión R01-N01-P2 · El detalle después del signo

```meta
lugar: El tablero de {mentor}
personajes: Nima, Rulo
criatura: goblin
carta: La query | va después de ? · nombre=valor · se separan con & · /faroles?calle=norte&estado=apagado
recompensa: xp 10, oro 10
```

#### Escena
—«Faroles» son cuatro mil —protesta Rulo—. Si querés los apagados de la calle norte, **decilo**. Si no, te los traigo todos y me vas a ayudar a cargarlos.

#### Gheco sugiere
A una dirección se le suman datos después de un signo de pregunta. Esa parte se llama **query** (consulta). Cada dato es `nombre=valor`, y entre uno y otro va `&`:

```http
GET http://localhost:3000/panes?tipo=miel&tamaño=grande
```

No lleva espacios. El servidor de esta micro-misión te contesta qué entendió de tu dirección.

#### Desafío
Pedí los faroles de la `calle` que se llama `norte` con `estado` igual a `apagado`, en ese orden.

#### Pasos
1. Al final de la dirección, pegado a `/faroles`, escribí `?calle=norte`.
2. Seguido, sin espacios, `&estado=apagado`.
3. Tocá **Ejecutar**: el servidor te repite lo que entendió.

#### Archivo
pedidos.http

#### Archivos
index.js
```javascript
import { createServer } from 'node:http';

const servidor = createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost:3000');
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({
    ruta: url.pathname,
    calle: url.searchParams.get('calle'),
    estado: url.searchParams.get('estado'),
  }));
});

servidor.listen(3000);
```

#### Código inicial
```http
### Los apagados de la calle norte
GET http://localhost:3000/faroles
```

#### Salida esperada
```
→ GET /faroles?calle=norte&estado=apagado
← 200 OK
{ "ruta": "/faroles", "calle": "norte", "estado": "apagado" }
```

#### Solución
```http
### Los apagados de la calle norte
GET http://localhost:3000/faroles?calle=norte&estado=apagado
```

#### Al superarla
Rulo vuelve con seis faroles en lugar de cuatro mil. —¿Ves? —dice, sin aire—. Preguntar bien es un acto de cariño.

#### Imagen
- Un pasillo de estantes infinitos con faroles apagados y encendidos.
- Rulo carga contento seis faroles; detrás, una montaña de miles.
- Nima lee una tira de papel luminosa.

### Micro-misión R01-N01-P3 · ¿Quién llama?

```meta
lugar: El cuaderno de la Operadora
personajes: Nima, Telma
carta: req.method y req.url | el verbo y la ruta del pedido que llegó · req.headers trae las cabeceras, en minúsculas
recompensa: xp 15, monedas 3
```

#### Escena
Telma anota cada llamada en un cuaderno antes de contestarla. —El día que algo falla, esto es lo único que te salva —dice, y le pasa la lapicera.

#### Gheco sugiere
Ahora sí, del lado del servidor. Lo que llegó está en `req`:

- **`req.method`** es el verbo (`GET`…);
- **`req.url`** es la ruta, con su query si la tiene.

Para meter datos adentro de un texto se usan **comillas invertidas** (`` ` ``) y `${ }`:

```javascript
console.log(`Hola, ${nombre}`);
```

A este anotar cada cosa que pasa se le dice **registro** (*log*).

#### Desafío
Antes de contestar, anotá en la consola el verbo y la ruta, separados por un espacio.

#### Pasos
1. Donde está el comentario, escribí `` console.log(`${req.method} ${req.url}`); ``.
2. Tocá **Ejecutar**: abajo de cada `→` tiene que aparecer tu anotación.

#### Pedidos
```http
### Bengala
GET http://localhost:3000/mechas

### Bruno
GET http://localhost:3000/blancos?color=rojo
```

#### Código inicial
```javascript
import { createServer } from 'node:http';

const servidor = createServer((req, res) => {
  // Anotá el verbo y la ruta
  res.end('Ya te atiendo');
});

servidor.listen(3000);
```

#### Salida esperada
```
→ GET /mechas
GET /mechas
← 200 OK
Ya te atiendo

→ GET /blancos?color=rojo
GET /blancos?color=rojo
← 200 OK
Ya te atiendo
```

#### Solución
```javascript
import { createServer } from 'node:http';

const servidor = createServer((req, res) => {
  console.log(`${req.method} ${req.url}`);
  res.end('Ya te atiendo');
});

servidor.listen(3000);
```

#### Al superarla
Telma lee el renglón y aprueba con un brazo. Dos páginas atrás hay una línea que se atendió sola y quedó anotada con otra letra, muy prolija: *Todo perfecto. Todo perfecto. Todo perfecto.*

#### Imagen
- Un cuaderno enorme abierto sobre un escritorio de bronce, con renglones de luz sin texto legible.
- Nima escribe con una lapicera de luz amarilla; un brazo de Telma sostiene la página.

### Micro-misión R01-N01-P4 · Decí qué estás mandando

```meta
lugar: La ventanilla de despacho
personajes: Nima, Rulo, Gheco
criatura: goblin
carta: Content-Type y JSON.stringify | res.setHeader('Content-Type', 'application/json') avisa qué va · JSON.stringify(objeto) lo vuelve texto
recompensa: xp 15, monedas 3
```

#### Escena
Nima despacha un farol tal cual, y vuelve: *no se entiende qué es*. Un goblin le sacó la etiqueta a la caja y ahora se la prueba de sombrero.

#### Gheco sugiere
Por el cable viaja solo **texto**. Para mandar un objeto hay que hacer dos cosas:

1. **Avisar qué es**, con una **cabecera**: un dato sobre la respuesta, con la forma `Nombre: valor`. La que dice el tipo de contenido es `Content-Type`, y para JSON vale `application/json`:

```javascript
res.setHeader('Nombre', 'valor');
```

2. **Convertirlo en texto** con `JSON.stringify(objeto)`.

En los pedidos de abajo, el renglón `# @cabeceras Content-Type` pide que la salida muestre esa cabecera.

#### Desafío
Contestá el objeto `farol` como JSON, con su cabecera.

#### Pasos
1. Donde está el comentario, escribí `res.setHeader('Content-Type', 'application/json');`.
2. En `res.end(…)`, cambiá `'un farol'` por `JSON.stringify(farol)`.
3. Tocá **Ejecutar**.

#### Pedidos
```http
### El farol de la esquina
# @cabeceras Content-Type
GET http://localhost:3000/faroles/1
```

#### Código inicial
```javascript
import { createServer } from 'node:http';

const farol = { id: 1, calle: 'norte', encendido: true };

const servidor = createServer((req, res) => {
  // Avisá que va JSON
  res.end('un farol');
});

servidor.listen(3000);
```

#### Salida esperada
```
→ GET /faroles/1
← 200 OK
Content-Type: application/json
{ "id": 1, "calle": "norte", "encendido": true }
```

#### Solución
```javascript
import { createServer } from 'node:http';

const farol = { id: 1, calle: 'norte', encendido: true };

const servidor = createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(farol));
});

servidor.listen(3000);
```

#### Al superarla
La caja sale con su etiqueta y llega en un segundo. El goblin, sin sombrero, busca otra cosa para probarse.

#### Imagen
- Una ventanilla de despacho con cajas de luz que suben por tubos de vidrio.
- Nima pega una etiqueta luminosa en una caja con un farol adentro.
- Un goblin de dedos de cable con una etiqueta en la cabeza, sorprendido por Gheco.

### Micro-misión R01-N01-P5 · El que quedó esperando

```meta
lugar: La línea muda
personajes: Nima, Telma
criatura: ogro
carta: Contestar siempre | cada camino termina en un res.end · sin él, el cliente espera para siempre · y una sola vez
recompensa: xp 15, monedas 4
```

#### Escena
Hay un cable que titila desde la mañana. Nima lo toca: del otro lado alguien respira. —¿Hola? —dice una voz finita—. ¿Se cortó?

—No se cortó —dice Telma, muy seria—. **Nadie le contestó.** Es lo peor que puede pasar acá abajo.

#### Gheco sugiere
Un pedido que entra y no llega a ningún `res.end` **no da error**: el cliente se queda esperando. Pasa cuando el servidor contesta solo en algunos casos.

Mirá el código: si la ruta es `/hora`, contesta. ¿Y si es otra? La función termina sin decir nada.

Lo que va **después** del `if` se ejecuta para todo lo demás. El `return` de adentro del `if` corta ahí, para no contestar dos veces.

#### Desafío
Para cualquier otra ruta, contestá `Esa línea no existe`.

#### Pasos
1. Tocá **Ejecutar** y mirá el segundo pedido: dice *Sin respuesta*.
2. Donde está el comentario, después de la llave que cierra el `if`, escribí `res.end('Esa línea no existe');`.
3. Tocá **Ejecutar** otra vez.

#### Pedidos
```http
### La hora
GET http://localhost:3000/hora

### El que quedó esperando
GET http://localhost:3000/tormenta
```

#### Código inicial
```javascript
import { createServer } from 'node:http';

const servidor = createServer((req, res) => {
  if (req.url === '/hora') {
    res.end('Son las nueve');
    return;
  }
  // ¿Y todos los demás?
});

servidor.listen(3000);
```

#### Salida esperada
```
→ GET /hora
← 200 OK
Son las nueve

→ GET /tormenta
← 200 OK
Esa línea no existe
```

#### Solución
```javascript
import { createServer } from 'node:http';

const servidor = createServer((req, res) => {
  if (req.url === '/hora') {
    res.end('Son las nueve');
    return;
  }
  res.end('Esa línea no existe');
});

servidor.listen(3000);
```

#### Al superarla
—Ah —dice la voz finita—. Bueno. Gracias por avisar. —Y corta, aliviada.

Nima se queda mirando el cable. Cuántas veces, en la Feria, soltó una flecha y pensó que nadie la quería contestar. Capaz que solo faltaba un renglón.

#### Imagen
- Un cable solitario que titila en un pasillo oscuro, con una lucecita que respira.
- Nima, arrodillada, acerca el auricular a la oreja con cuidado.
- Telma en la penumbra, seria, con los brazos quietos por primera vez.

## R01-N02 · Los verbos

```meta
tipo: tema
padre: R01-N01
precio: 10
criatura: troll
temas: web.http
usa: node.basico, arch.json
```

### Crónica

A la izquierda del tablero hay cinco palancas, gastadas de tanto uso. Cada una tiene una palabra grabada en el bronce: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`.

—La dirección dice **con qué cosa** —explica {mentor}—. La palanca dice **qué le hacés**. La misma dirección con otra palanca es otro pedido. Mirar un farol y romperlo son la misma esquina.

Rulo levanta la mano. —Una vez alguien puso un botón de «ver faroles» conectado a la de borrar.

—¿Y?

—Y por eso acá abajo está tan oscuro.

### Objetivos

- Elegir el verbo justo: **GET**, **POST**, **PUT**, **PATCH** o **DELETE**.
- Mandar datos en el **cuerpo** de un pedido y leerlos en el servidor.
- Distinguir **PUT** (reemplaza todo) de **PATCH** (cambia una parte).
- Saber qué es un verbo **seguro** y qué es uno **idempotente**.

### Antes de empezar

- R01-N01: las partes de un pedido, `req.method`, `req.url`, `JSON.stringify`.

### Explicación

#### Los cinco verbos
| Verbo | Para qué | ¿Lleva cuerpo? |
|---|---|---|
| **GET** | leer | no |
| **POST** | crear algo nuevo | sí |
| **PUT** | reemplazar algo **entero** | sí |
| **PATCH** | cambiar **una parte** | sí |
| **DELETE** | borrar | no |

A estas cuatro tareas (crear, leer, actualizar y borrar) se les dice **CRUD**, por sus iniciales en inglés: *Create, Read, Update, Delete*.

Hay dos más que vas a cruzarte: **HEAD** pide lo mismo que GET pero sin el cuerpo, y **OPTIONS** pregunta qué se puede hacer con una dirección. A esos los manda casi siempre el navegador solo.

#### Mandar datos: el cuerpo
Un pedido que crea o cambia lleva los datos en el **cuerpo**, después de un **renglón vacío**, y avisa con `Content-Type` qué son:

```http
### Un farol nuevo
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "este" }
```

Las dos cosas que más se olvidan son el renglón vacío y la cabecera.

#### Leerlos en el servidor
El cuerpo no llega de golpe: llega **en partes**, como un tren que va entrando a la estación. Hay que juntarlas todas antes de leerlo. Para no escribirlo cada vez, en esta rama se usa una herramienta de {mentor}, el archivo `leer.js`:

```javascript
// leer.js
export async function leerCuerpo(req) {
  let texto = '';
  for await (const parte of req) texto += parte;   // junta las partes
  return texto ? JSON.parse(texto) : {};           // y las convierte en un objeto
}
```
```javascript
const datos = await leerCuerpo(req);   // { calle: 'este' }
```

Como adentro hay un `await`, la función del servidor tiene que ser **`async`**: `createServer(async (req, res) => { … })`.

> En la rama que viene, Express hace esto por vos con un renglón. Acá lo ves una vez por dentro, para saber qué hace.

#### PUT o PATCH
Supongamos el farol `{ "id": 2, "calle": "sur", "encendido": false }` y mandás `{ "encendido": true }`:

- con **PATCH** queda `{ "id": 2, "calle": "sur", "encendido": true }`: cambió **solo eso**;
- con **PUT** queda `{ "id": 2, "encendido": true }`: lo reemplazaste **entero**, y la calle se perdió.

Con PUT se manda siempre el objeto completo.

#### Seguro e idempotente
Dos palabras que se toman en todos los exámenes:

- **Seguro**: no cambia nada en el servidor. Mirar es seguro.
- **Idempotente**: hacerlo **una vez o cinco** deja el servidor **igual**.

| Verbo | ¿Seguro? | ¿Idempotente? | Por qué |
|---|---|---|---|
| GET | sí | sí | solo mira |
| POST | no | **no** | cinco POST crean cinco faroles |
| PUT | no | sí | dejarlo «así» cinco veces lo deja así |
| PATCH | no | no siempre | «ponelo en 3» sí; «sumale 1», no |
| DELETE | no | sí | borrado una vez o cinco, no está |

¿Para qué sirve saberlo? Si se corta la conexión y no sabés si tu pedido llegó, un PUT o un DELETE se pueden **repetir sin miedo**. Un POST no: podrías comprar dos veces.

### Código de ejemplo

`index.js`

```javascript
import { createServer } from 'node:http';
import { leerCuerpo } from './leer.js';

const faroles = [{ id: 1, calle: 'norte', encendido: true }];
let proximo = 2;

const servidor = createServer(async (req, res) => {
  res.setHeader('Content-Type', 'application/json');

  // La misma ruta con otro verbo es otro pedido.
  if (req.method === 'GET') {
    res.end(JSON.stringify(faroles));
    return;
  }
  if (req.method === 'POST') {
    const datos = await leerCuerpo(req);
    const nuevo = { id: proximo, calle: datos.calle, encendido: false };
    proximo = proximo + 1;
    faroles.push(nuevo);
    res.end(JSON.stringify(nuevo));
    return;
  }

  res.end(JSON.stringify({ mensaje: 'Acá solo se mira y se agrega' }));
});

servidor.listen(3000);
```

`leer.js`

```javascript
export async function leerCuerpo(req) {
  let texto = '';
  for await (const parte of req) texto += parte;
  return texto ? JSON.parse(texto) : {};
}
```

`pedidos.http`

```http
### Uno nuevo
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "este" }

### ¿Quedó?
GET http://localhost:3000/faroles
```

### Salida esperada

```
→ POST /faroles
← 200 OK
{ "id": 2, "calle": "este", "encendido": false }

→ GET /faroles
← 200 OK
[{ "id": 1, "calle": "norte", "encendido": true }, { "id": 2, "calle": "este", "encendido": false }]
```

### ¿Para qué sirve?

Los buscadores recorren la web siguiendo enlaces, y cada enlace es un GET. Si alguien hace un GET que borra, el buscador le vacía la página sin querer. Pasó de verdad. Respetar los verbos es lo que permite que programas que no se conocen trabajen juntos.

### Errores habituales

**Orco: el cuerpo no llegó.** Falta el renglón vacío en el pedido, y el JSON se leyó como si fuera otra cabecera. `datos.calle` da `undefined`.

**Slime: el JSON del pedido está mal escrito** (comillas simples, una coma de más):
```
SyntaxError: Expected property name or '}' in JSON at position 2
```

**Ogro: usar PUT mandando una sola cosa.** No hay error, pero se borra todo lo que no mandaste.

**Ogro: un GET que cambia algo.** GET es seguro: no se usa para borrar, comprar ni apagar.

### Prueba del sello

1. ¿Qué verbo corresponde a cada letra de CRUD?
2. ¿Qué diferencia hay entre PUT y PATCH?
3. ¿Por qué POST no es idempotente y DELETE sí?
4. ¿Un verbo idempotente es siempre seguro? (No: DELETE cambia algo, pero repetirlo no cambia nada más).
5. ¿Qué dos cosas se olvidan siempre al mandar un cuerpo?

### Referencias

- [Métodos de petición HTTP](https://developer.mozilla.org/es/docs/Web/HTTP/Reference/Methods) · todos los verbos, en MDN
- [Idempotente](https://developer.mozilla.org/es/docs/Glossary/Idempotent) · la definición, con ejemplos

### Micro-misión R01-N02-P1 · La quinta palanca

```meta
lugar: Las cinco palancas
personajes: Nima, Rulo
carta: Los verbos | GET leer · POST crear · PUT reemplazar entero · PATCH cambiar una parte · DELETE borrar
recompensa: xp 10, oro 10
```

#### Escena
El farol 3 se cayó hace meses, pero sigue anotado. Cada noche alguien manda a prenderlo. —Dalo de baja —pide Rulo—. La palanca de la punta. Y después mirá la lista, por las dudas.

#### Gheco sugiere
La **dirección** dice con qué cosa; el **verbo** dice qué hacerle. Hay cinco: `GET` (leer), `POST` (crear), `PUT` (reemplazar), `PATCH` (cambiar una parte) y **`DELETE`** (borrar).

Para nombrar una sola cosa, su número va al final de la ruta: `/faroles/1` es el farol 1.

```http
DELETE http://localhost:3000/panes/8
```

#### Desafío
Abajo del primer título, escribí el pedido que borra el farol **3**. El segundo pedido, que muestra la lista, ya está.

#### Pasos
1. Abajo de `### Borrar el farol 3`, escribí `DELETE`.
2. En el mismo renglón, `http://localhost:3000/faroles/3`.
3. Dejá un renglón vacío antes del segundo `###` y tocá **Ejecutar**: en la lista ya no tiene que estar el 3.

#### Archivo
pedidos.http

#### Archivos
index.js
```javascript
import { createServer } from 'node:http';

let faroles = [
  { id: 1, calle: 'norte' },
  { id: 2, calle: 'sur' },
  { id: 3, calle: 'este' },
];

const servidor = createServer((req, res) => {
  const id = Number(req.url.split('/')[2]);
  res.setHeader('Content-Type', 'application/json');
  if (req.method === 'DELETE') {
    faroles = faroles.filter((farol) => farol.id !== id);
    res.end(JSON.stringify({ mensaje: `Farol ${id} dado de baja` }));
    return;
  }
  res.end(JSON.stringify(faroles));
});

servidor.listen(3000);
```

#### Código inicial
```http
### Borrar el farol 3


### ¿Cuáles quedan?
GET http://localhost:3000/faroles
```

#### Salida esperada
```
→ DELETE /faroles/3
← 200 OK
{ "mensaje": "Farol 3 dado de baja" }

→ GET /faroles
← 200 OK
[{ "id": 1, "calle": "norte" }, { "id": 2, "calle": "sur" }]
```

#### Solución
```http
### Borrar el farol 3
DELETE http://localhost:3000/faroles/3

### ¿Cuáles quedan?
GET http://localhost:3000/faroles
```

#### Al superarla
La palanca baja con un *tunc*. En la lista quedan dos. Rulo se saca la gorra un segundo: le tenía cariño a ese farol.

#### Imagen
- Cinco palancas de bronce gastadas en fila junto al tablero.
- Nima baja la última con las dos manos; Rulo se saca la gorra.
- Un farol roto, apagado, sobre una mesa.

### Micro-misión R01-N02-P2 · El paquete en el cable

```meta
lugar: Las cinco palancas
personajes: Nima, Telma, Gheco
criatura: slime
carta: POST con cuerpo | Content-Type: application/json · un renglón vacío · y abajo, el JSON con comillas dobles
recompensa: xp 10, oro 10
```

#### Escena
Llegó un farol nuevo para la calle oeste. Para anotarlo no alcanza con una dirección: hay que mandar sus datos. —Envuelto —dice Telma—. Si no, el slime de los enchufes se lo come en el camino.

#### Gheco sugiere
Un `POST` crea algo, y los datos viajan en el **cuerpo** del pedido. Se escribe así:

```http
POST http://localhost:3000/panes
Content-Type: application/json

{ "gusto": "miel", "cuantos": 12 }
```

1. el verbo y la dirección;
2. **pegada** abajo, la cabecera que avisa que va JSON;
3. **un renglón vacío**;
4. el JSON: claves y textos con comillas **dobles**, y sin coma al final.

#### Desafío
Creá un farol con `calle` igual a `oeste`.

#### Pasos
1. Abajo de la cabecera `Content-Type`, dejá **un renglón vacío**.
2. Debajo, escribí `{ "calle": "oeste" }`.
3. Tocá **Ejecutar**. Si contesta que no recibió la calle, fijate si está el renglón vacío.

#### Archivo
pedidos.http

#### Archivos
index.js
```javascript
import { createServer } from 'node:http';
import { leerCuerpo } from './leer.js';

const servidor = createServer(async (req, res) => {
  const datos = await leerCuerpo(req);
  res.setHeader('Content-Type', 'application/json');
  if (!datos.calle) {
    res.end(JSON.stringify({ mensaje: 'No recibí la calle del farol' }));
    return;
  }
  res.end(JSON.stringify({ id: 4, calle: datos.calle, encendido: false }));
});

servidor.listen(3000);
```
leer.js
```javascript
export async function leerCuerpo(req) {
  let texto = '';
  for await (const parte of req) texto += parte;
  return texto ? JSON.parse(texto) : {};
}
```

#### Código inicial
```http
### Un farol nuevo
POST http://localhost:3000/faroles
Content-Type: application/json
```

#### Salida esperada
```
→ POST /faroles
← 200 OK
{ "id": 4, "calle": "oeste", "encendido": false }
```

#### Solución
```http
### Un farol nuevo
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "oeste" }
```

#### Al superarla
El paquete pasa por el cable sin que le falte nada. El servidor le puso un número: es el farol 4. Arriba, en la calle oeste, alguien deja de caminar a tientas.

#### Imagen
- Un paquete envuelto en luz viajando por el interior de un cable de vidrio.
- Nima lo despide desde la boca del cable; Telma sostiene el enchufe.
- Un slime verde, pegado a un enchufe, lo mira pasar con hambre.

### Micro-misión R01-N02-P3 · La misma esquina, otra palanca

```meta
lugar: El tablero de {mentor}
personajes: Nima, Rulo
criatura: ogro
carta: Según el verbo | if (req.method === 'DELETE') · la misma ruta con otro verbo es otro pedido
recompensa: xp 15, monedas 3
```

#### Escena
Un cliente pidió borrar la lista de avisos viejos y el tablero, muy amable, **se la mostró**. El ogro de la palanca equivocada se ríe sin hacer ruido.

#### Gheco sugiere
El servidor recibe todo en la misma función. Para hacer cosas distintas según el verbo, se lo pregunta con un `if`:

```javascript
if (req.method === 'POST') {
  // crear
}
```

`===` quiere decir «es exactamente igual a». Los verbos van en **mayúsculas**. Y para dejar una lista en cero alcanza con asignarle una vacía: `avisos = [];` (por eso está declarada con `let`, que permite cambiarla).

#### Desafío
Si el verbo es `DELETE`, vaciá `avisos` y contestá `Avisos borrados`. Si no, que siga mostrando cuántos hay.

#### Pasos
1. Donde está el comentario, escribí `if (req.method === 'DELETE') {` y cerrá la llave `}` más abajo.
2. Adentro: `avisos = [];`, después `res.end('Avisos borrados');` y por último `return;`.
3. Tocá **Ejecutar**: el último pedido tiene que decir que hay 0.

#### Pedidos
```http
### ¿Cuántos hay?
GET http://localhost:3000/avisos

### Borralos
DELETE http://localhost:3000/avisos

### ¿Y ahora?
GET http://localhost:3000/avisos
```

#### Código inicial
```javascript
import { createServer } from 'node:http';

let avisos = ['se cayó un farol', 'falta mecha', 'llueve'];

const servidor = createServer((req, res) => {
  // Si el verbo es DELETE: vaciar, contestar y return

  res.end(`Hay ${avisos.length} avisos`);
});

servidor.listen(3000);
```

#### Salida esperada
```
→ GET /avisos
← 200 OK
Hay 3 avisos

→ DELETE /avisos
← 200 OK
Avisos borrados

→ GET /avisos
← 200 OK
Hay 0 avisos
```

#### Solución
```javascript
import { createServer } from 'node:http';

let avisos = ['se cayó un farol', 'falta mecha', 'llueve'];

const servidor = createServer((req, res) => {
  if (req.method === 'DELETE') {
    avisos = [];
    res.end('Avisos borrados');
    return;
  }

  res.end(`Hay ${avisos.length} avisos`);
});

servidor.listen(3000);
```

#### Al superarla
El ogro deja de reírse. Rulo barre los avisos viejos hacia un tubo y anota: *cero*. Es un número que descansa.

#### Imagen
- Un tablón lleno de avisos de papel luminoso que se despegan y vuelan hacia un tubo de cobre.
- Rulo barre; Nima sostiene una palanca baja.
- Un ogro grandote de cables, con la sonrisa congelada.

### Micro-misión R01-N02-P4 · El farol sin calle

```meta
lugar: El depósito de los faroles
personajes: Nima, Telma
criatura: ogro
carta: PUT o PATCH | PUT reemplaza el objeto entero: mandá todo · PATCH cambia solo lo que mandás
recompensa: xp 15, monedas 3
```

#### Escena
Nima manda a encender el farol 2. Se enciende. Pero en el plano desapareció de la calle sur: está prendido en **ningún lado**.

—Usaste la palanca que reemplaza —dice Telma—. Le dijiste «este farol ahora es *encendido*, y nada más». Te hizo caso.

#### Gheco sugiere
Para cambiar algo hay dos verbos:

- **`PUT`** lo reemplaza **entero** por lo que mandás. Lo que no mandes se pierde;
- **`PATCH`** (emparchar) cambia **solo** lo que mandás, y deja el resto como estaba.

El servidor ya entiende los dos. El que está mal es el pedido.

#### Desafío
Encendé el farol 2 sin que pierda su calle, cambiando **una sola palabra**.

#### Pasos
1. Tocá **Ejecutar** y mirá la respuesta: el farol perdió la `calle`.
2. Cambiá `PUT` por `PATCH`.
3. Tocá **Ejecutar** otra vez: tiene que tener `calle` y `encendido` en `true` (verdadero).

#### Archivo
pedidos.http

#### Archivos
index.js
```javascript
import { createServer } from 'node:http';
import { leerCuerpo } from './leer.js';

let farol = { id: 2, calle: 'sur', encendido: false };

const servidor = createServer(async (req, res) => {
  const datos = await leerCuerpo(req);
  // PUT: el farol pasa a ser lo que mandaron. PATCH: lo de antes, con los cambios encima.
  if (req.method === 'PUT') farol = { id: 2, ...datos };
  if (req.method === 'PATCH') farol = { ...farol, ...datos };
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(farol));
});

servidor.listen(3000);
```
leer.js
```javascript
export async function leerCuerpo(req) {
  let texto = '';
  for await (const parte of req) texto += parte;
  return texto ? JSON.parse(texto) : {};
}
```

#### Código inicial
```http
### Encender el farol 2
PUT http://localhost:3000/faroles/2
Content-Type: application/json

{ "encendido": true }
```

#### Salida esperada
```
→ PATCH /faroles/2
← 200 OK
{ "id": 2, "calle": "sur", "encendido": true }
```

#### Solución
```http
### Encender el farol 2
PATCH http://localhost:3000/faroles/2
Content-Type: application/json

{ "encendido": true }
```

#### Al superarla
El farol vuelve a su esquina, encendido. —¿Y PUT cuándo se usa? —pregunta Nima. —Cuando tenés el farol **completo** en la mano —dice Telma—. Entonces no hay nada que perder.

#### Imagen
- Un depósito con faroles colgados y un plano de la Feria en la pared, con puntitos de luz.
- Nima coloca un punto de luz en una calle del plano; Telma señala con un brazo.

### Micro-misión R01-N02-P5 · Dos veces no es lo contrario

```meta
lugar: La palanca dura
personajes: Nima, Rulo, Gheco
criatura: troll
carta: Idempotente | hacerlo una vez o cinco deja el servidor igual · PUT, DELETE y GET lo son; POST, no
recompensa: xp 15, monedas 4
```

#### Escena
La línea hace ruido. El cliente no sabe si su pedido llegó, así que lo manda **otra vez**: «encendé el farol». La primera vez se enciende. La segunda, se apaga. Un troll, sentado en el cable, aplaude.

#### Gheco sugiere
Las conexiones se cortan, y un cliente puede repetir un pedido por las dudas. Por eso un `PUT` tiene que ser **idempotente**: hacerlo una vez o cinco tiene que dejar todo **igual**.

Mirá el renglón marcado: `!farol.encendido` quiere decir «lo contrario de como está». Dado vuelta dos veces, queda como al principio.

La solución es no dar vuelta nada: guardar **lo que mandaron**, que viene en `datos.encendido`.

> `leerCuerpo`, del archivo `leer.js`, junta el cuerpo del pedido y lo convierte en un objeto. Como tarda, se espera con `await`; y para poder usar `await` adentro, la función lleva `async` (asincrónica) adelante.

#### Desafío
Cambiá ese renglón para que dos pedidos iguales dejen el farol encendido.

#### Pasos
1. Tocá **Ejecutar** y mirá: el segundo pedido lo apaga.
2. En `farol.encendido = !farol.encendido;`, cambiá lo que está a la derecha del `=` por `datos.encendido`.
3. Tocá **Ejecutar** otra vez: las dos respuestas tienen que ser iguales.

#### Archivos
leer.js
```javascript
export async function leerCuerpo(req) {
  let texto = '';
  for await (const parte of req) texto += parte;
  return texto ? JSON.parse(texto) : {};
}
```

#### Pedidos
```http
### Encendelo
PUT http://localhost:3000/faroles/1
Content-Type: application/json

{ "encendido": true }

### Por las dudas, otra vez
PUT http://localhost:3000/faroles/1
Content-Type: application/json

{ "encendido": true }
```

#### Código inicial
```javascript
import { createServer } from 'node:http';
import { leerCuerpo } from './leer.js';

const farol = { id: 1, calle: 'norte', encendido: false };

const servidor = createServer(async (req, res) => {
  const datos = await leerCuerpo(req);
  farol.encendido = !farol.encendido; // ← lo da vuelta
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(farol));
});

servidor.listen(3000);
```

#### Salida esperada
```
→ PUT /faroles/1
← 200 OK
{ "id": 1, "calle": "norte", "encendido": true }

→ PUT /faroles/1
← 200 OK
{ "id": 1, "calle": "norte", "encendido": true }
```

#### Solución
```javascript
import { createServer } from 'node:http';
import { leerCuerpo } from './leer.js';

const farol = { id: 1, calle: 'norte', encendido: false };

const servidor = createServer(async (req, res) => {
  const datos = await leerCuerpo(req);
  farol.encendido = datos.encendido;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(farol));
});

servidor.listen(3000);
```

#### Al superarla
El pedido llega dos veces, tres, diez. El farol, encendido. El troll se aburre y se va a buscar otro cable.

—Idem… —prueba Nima. —Idempotente —dice Gheco—. La palabra más fea de la Central, y la más útil en una noche de tormenta.

#### Imagen
- Un cable con chispas de tormenta por donde llegan varias tiras de papel idénticas.
- Un farol encendido, firme; Nima lo señala, tranquila.
- Un troll de cables enredados, aburrido, que se baja del cable.

## R01-N03 · Los códigos: el número primero

```meta
tipo: tema
padre: R01-N02
precio: 10
criatura: ogro
temas: web.http
usa: node.basico, arch.json
```

### Crónica

Arriba del tablero hay una hilera de lámparas con números. {mentor} nunca contesta una palabra sin prender antes una. —El **número primero** —dice—. Quien llama está apurado. Con el número ya sabe si festejar, corregir o volver más tarde.

Rulo llega corriendo. —La calle del este está a oscuras desde el lunes. Llamaron veinte veces.

—¿Y qué les contestaron?

Rulo le muestra las tiras. Las veinte dicen lo mismo: **200, todo perfecto**. {mentor} apaga tres lámparas de golpe. —¿Quién atendió esa línea?

Nadie contesta. Al fondo, una voz de lata canturrea.

### Objetivos

- Leer un código por su primera cifra: **2xx, 3xx, 4xx y 5xx**.
- Contestar con el código justo: **200, 201, 204, 400, 404, 405, 409 y 500**.
- Distinguir un error **de quien pide** de un error **del servidor**.
- Distinguir **401** de **403**.

### Antes de empezar

- R01-N02: los verbos, `leerCuerpo` y responder según `req.method`.

### Explicación

#### La primera cifra ya lo dice todo
| | Quiere decir | |
|---|---|---|
| **2xx** | salió bien | |
| **3xx** | está en otro lado, o no cambió | |
| **4xx** | el error es **de quien pide** | «corregí tu pedido» |
| **5xx** | el error es **del servidor** | «no es culpa tuya, probá después» |

(Hay también 1xx, avisos internos que casi nunca vas a ver.)

#### Los que se usan todos los días
| Código | Nombre | Cuándo |
|---|---|---|
| **200** | OK | salió bien y acá está la respuesta |
| **201** | Created | **se creó** algo (después de un POST) |
| **204** | No Content | salió bien y **no hay nada que mostrar** (después de un DELETE) |
| **301** / **304** | Moved / Not Modified | se mudó para siempre / no cambió: usá tu copia |
| **400** | Bad Request | los datos vinieron mal o faltan |
| **401** | Unauthorized | **no sé quién sos**: identificate |
| **403** | Forbidden | **sé quién sos, y no podés** |
| **404** | Not Found | eso no existe |
| **405** | Method Not Allowed | existe, pero ese verbo no va |
| **409** | Conflict | choca con lo que ya hay (ese nombre está tomado) |
| **500** | Internal Server Error | algo se rompió acá |
| **503** | Service Unavailable | estoy caído o en mantenimiento |

> **401 y 403** se confunden siempre. En la puerta de un club: 401 es «mostrame el carnet»; 403 es «ya vi tu carnet, y esta sala es solo para la comisión».

#### Cómo se manda
```javascript
res.statusCode = 404;
res.end(JSON.stringify({ error: 'No existe ese farol' }));
```

- El código va **antes** de `res.end`. Si no ponés ninguno, es 200.
- En un error conviene mandar además un mensaje que ayude a corregirlo.

Al crear algo (201) se suele avisar **dónde quedó**, con la cabecera `Location` (ubicación): `Location: /faroles/4`.

#### ¿400 o 500?
Si alguien manda basura, el error es **suyo**: 400. Si vos te equivocaste en el código, es **tuyo**: 500. Un servidor bien hecho no se cae por lo que le manden.

Cuando algo puede fallar se usa **`try`** (intentá) y **`catch`** (atajá):

```javascript
try {
  const datos = await leerCuerpo(req);
} catch (error) {
  res.statusCode = 400;
  res.end(JSON.stringify({ error: 'Eso no es un JSON válido' }));
  return;
}
```

Y en un 500 **no se cuentan los detalles** (nombres de tablas, rutas de archivos): se anotan en la consola, para vos, y al cliente se le dice algo general.

### Código de ejemplo

`index.js`

```javascript
import { createServer } from 'node:http';

const faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

// Para no repetir tres renglones en cada respuesta.
function contestar(res, codigo, datos) {
  res.statusCode = codigo;
  res.setHeader('Content-Type', 'application/json');
  res.end(datos === undefined ? '' : JSON.stringify(datos));
}

const servidor = createServer((req, res) => {
  const id = Number(req.url.split('/')[2]);
  const farol = faroles.find((f) => f.id === id);

  if (!farol) return contestar(res, 404, { error: 'No existe ese farol' });
  if (req.method === 'GET') return contestar(res, 200, farol);
  if (req.method === 'DELETE') {
    faroles.splice(faroles.indexOf(farol), 1);
    return contestar(res, 204);
  }
  res.setHeader('Allow', 'GET, DELETE');
  contestar(res, 405, { error: 'Con un farol solo se puede GET y DELETE' });
});

servidor.listen(3000);
```

`pedidos.http`

```http
### Existe
GET http://localhost:3000/faroles/1

### No existe
GET http://localhost:3000/faroles/99

### Ese verbo no
# @cabeceras Allow
POST http://localhost:3000/faroles/1

### Borrarlo
DELETE http://localhost:3000/faroles/1
```

### Salida esperada

```
→ GET /faroles/1
← 200 OK
{ "id": 1, "calle": "norte" }

→ GET /faroles/99
← 404 Not Found
{ "error": "No existe ese farol" }

→ POST /faroles/1
← 405 Method Not Allowed
Allow: GET, DELETE
{ "error": "Con un farol solo se puede GET y DELETE" }

→ DELETE /faroles/1
← 204 No Content
```

### ¿Para qué sirve?

El código lo leen **programas**, no personas. Una página hace `if (!respuesta.ok)` y con eso decide si mostrar los datos o un cartel de error. `ok` es verdadero solo con un 2xx. Si tu servidor contesta 200 con un error adentro, la página muestra el error como si fuera un dato.

### Errores habituales

**Ogro sin mensaje: 200 con un error adentro.** `← 200 OK { "error": "no existe" }`. Quien pide mira el número y sigue de largo.

**Ogro: poner el código después de contestar.** Ya salió, y no cambia nada.

**Ogro: mandar un cuerpo con 204.** 204 quiere decir «sin contenido»: lo que pongas no llega.

**Orco: usar lo que no se encontró.** `find` devuelve `undefined` si no hay nada, y el programa se cae:
```
TypeError: Cannot read properties of undefined (reading 'calle')
```
Primero se pregunta si existe, y después se usa.

### Prueba del sello

1. ¿De quién es la culpa en un 4xx? ¿Y en un 5xx?
2. ¿Qué código va al crear algo? ¿Y al borrar algo y no mostrar nada?
3. ¿Qué diferencia hay entre 401 y 403?
4. ¿Por qué está mal contestar 200 con `{ "error": … }`?
5. Alguien quiere registrarse con un correo que ya existe. ¿Qué código va?

### Referencias

- [Códigos de estado de respuesta HTTP](https://developer.mozilla.org/es/docs/Web/HTTP/Reference/Status) · la lista completa, en MDN
- [http.cat](https://http.cat) · los mismos códigos, con gatos: ayuda a recordarlos

### Micro-misión R01-N03-P1 · La lámpara cuatro cero cuatro

```meta
lugar: La hilera de las lámparas
personajes: Nima, Telma
carta: res.statusCode | res.statusCode = 404 antes de res.end · sin eso es 200 · 404: no existe
recompensa: xp 10, oro 10
```

#### Escena
Preguntan por el farol 99. No existe. El tablero lo dice con todas las letras, pero prende la lámpara del **200**. —Y el que llama ve la luz verde y se va contento —dice Telma—. A esperar un farol que no existe.

#### Gheco sugiere
Toda respuesta lleva un **código**: un número que dice cómo salió, antes que cualquier palabra. Si no ponés ninguno, es **200** (*OK*, salió bien). Cuando lo que piden no existe, el código es **404** (*Not Found*, no encontrado).

Se pone **antes** de `res.end`:

```javascript
res.statusCode = 404;
```

Lo de arriba ya está hecho: saca el número de la ruta (en el nodo que viene se ve cómo) y, con **`find`** (encontrá), busca ese farol en la lista. Si no hay ninguno, `farol` queda vacío y `!farol` es verdadero.

#### Desafío
Cuando el farol no está, contestá con el código 404. El mensaje ya está escrito.

#### Pasos
1. Adentro del `if (!farol)` (si no hay farol), donde está el comentario, escribí `res.statusCode = 404;`.
2. Tocá **Ejecutar**: el primer pedido sigue en 200 y el segundo pasa a 404.

#### Pedidos
```http
### Este está
GET http://localhost:3000/faroles/2

### Este no
GET http://localhost:3000/faroles/99
```

#### Código inicial
```javascript
import { createServer } from 'node:http';

const faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

const servidor = createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');
  const id = Number(req.url.split('/')[2]);
  const farol = faroles.find((f) => f.id === id);

  if (!farol) {
    // ¿Qué número va?
    res.end(JSON.stringify({ error: 'No existe ese farol' }));
    return;
  }
  res.end(JSON.stringify(farol));
});

servidor.listen(3000);
```

#### Salida esperada
```
→ GET /faroles/2
← 200 OK
{ "id": 2, "calle": "sur" }

→ GET /faroles/99
← 404 Not Found
{ "error": "No existe ese farol" }
```

#### Solución
```javascript
import { createServer } from 'node:http';

const faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

const servidor = createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');
  const id = Number(req.url.split('/')[2]);
  const farol = faroles.find((f) => f.id === id);

  if (!farol) {
    res.statusCode = 404;
    res.end(JSON.stringify({ error: 'No existe ese farol' }));
    return;
  }
  res.end(JSON.stringify(farol));
});

servidor.listen(3000);
```

#### Al superarla
Se prende una lámpara que llevaba años sin usarse. Da una luz ámbar, un poco triste y muy clara. Del otro lado alguien dice «ah, entonces busco otro», y lo encuentra.

#### Imagen
- Una hilera de lámparas numeradas de vidrio sobre el tablero (números borrosos), una ámbar recién encendida.
- Nima, en puntas de pie, la acaba de prender; Telma limpia otra con un trapo.

### Micro-misión R01-N03-P2 · Nació uno, se fue otro

```meta
lugar: La hilera de las lámparas
personajes: Nima, Rulo
carta: 201 y 204 | 201 Created: se creó, con Location que dice dónde · 204 No Content: salió bien y no hay nada que mostrar
recompensa: xp 10, oro 10
```

#### Escena
—¿Por qué hay tantas lámparas de «salió bien»? —pregunta Nima. Rulo se encoge de hombros. —Porque no es lo mismo «acá tenés» que «nació» que «ya está, no hay nada más para ver».

#### Gheco sugiere
Los códigos que empiezan con 2 dicen que salió bien, pero cada uno cuenta algo distinto:

- **200**: acá está lo que pediste;
- **201** (*Created*, creado): se **creó** algo. Suele ir con la cabecera **`Location`** (ubicación), que dice dónde quedó;
- **204** (*No Content*, sin contenido): salió bien y **no hay nada que mostrar**. Se usa al borrar, con `res.end()` vacío.

#### Desafío
Poné 201 cuando se crea el farol, y 204 cuando se borra.

#### Pasos
1. En el `if` de `POST`, antes de `res.end`, escribí `res.statusCode = 201;`.
2. En el `if` de `DELETE`, escribí `res.statusCode = 204;`.
3. Tocá **Ejecutar**.

#### Pedidos
```http
### Nace el 4
# @cabeceras Location
POST http://localhost:3000/faroles

### Se va el 4
DELETE http://localhost:3000/faroles/4
```

#### Código inicial
```javascript
import { createServer } from 'node:http';

const servidor = createServer((req, res) => {
  if (req.method === 'POST') {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Location', '/faroles/4');
    res.end(JSON.stringify({ id: 4, calle: 'oeste' }));
    return;
  }
  if (req.method === 'DELETE') {
    res.end();
    return;
  }
  res.end('Nada por acá');
});

servidor.listen(3000);
```

#### Salida esperada
```
→ POST /faroles
← 201 Created
Location: /faroles/4
{ "id": 4, "calle": "oeste" }

→ DELETE /faroles/4
← 204 No Content
```

#### Solución
```javascript
import { createServer } from 'node:http';

const servidor = createServer((req, res) => {
  if (req.method === 'POST') {
    res.statusCode = 201;
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Location', '/faroles/4');
    res.end(JSON.stringify({ id: 4, calle: 'oeste' }));
    return;
  }
  if (req.method === 'DELETE') {
    res.statusCode = 204;
    res.end();
    return;
  }
  res.end('Nada por acá');
});

servidor.listen(3000);
```

#### Al superarla
Las dos lámparas dan verdes distintos: una, de brote; la otra, de calma. Rulo las mira un rato. —La 204 es mi preferida —confiesa—. Nadie te pide nada más.

#### Imagen
- Dos lámparas verdes de tonos distintos encendidas juntas; bajo una, un farol recién armado; bajo la otra, un gancho vacío.
- Rulo, sentado en un rollo de cable, las mira con una sonrisa; Nima de pie a su lado.

### Micro-misión R01-N03-P3 · ¿De quién es la culpa?

```meta
lugar: La mesa de reclamos
personajes: Nima, Gheco
criatura: goblin
carta: 400 Bad Request | lo que mandaron está mal o falta · el error es de quien pide · decile qué tiene que corregir
recompensa: xp 15, monedas 3
```

#### Escena
Llega un farol nuevo sin calle. Nima lo anota igual, y ahora hay un farol en la calle `undefined`. Los goblins ya pusieron un puesto ahí.

#### Gheco sugiere
Un servidor **no confía** en lo que le mandan: lo revisa antes de guardar. Si falta algo, contesta **400** (*Bad Request*, pedido mal hecho). Los códigos que empiezan con **4** quieren decir «el error es de quien pide».

`!datos.calle` se lee «si no hay calle»: también es verdadero si vino vacía.

```javascript
if (!datos.nombre) {
  res.statusCode = 400;
  res.end(JSON.stringify({ error: 'Falta el nombre' }));
  return;
}
```

El mensaje dice **qué** corregir, y el `return` evita que se guarde.

#### Desafío
Antes de guardar: si falta la `calle`, contestá 400 con el error `Falta la calle`.

#### Pasos
1. Donde está el comentario, escribí `if (!datos.calle) {`.
2. Adentro: `res.statusCode = 400;`, después `res.end(JSON.stringify({ error: 'Falta la calle' }));` y `return;`. Cerrá la llave.
3. Tocá **Ejecutar**: el segundo pedido tiene que dar 400.

#### Archivos
leer.js
```javascript
export async function leerCuerpo(req) {
  let texto = '';
  for await (const parte of req) texto += parte;
  return texto ? JSON.parse(texto) : {};
}
```

#### Pedidos
```http
### Completo
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "oeste" }

### Sin calle
POST http://localhost:3000/faroles
Content-Type: application/json

{ "color": "verde" }
```

#### Código inicial
```javascript
import { createServer } from 'node:http';
import { leerCuerpo } from './leer.js';

const servidor = createServer(async (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  const datos = await leerCuerpo(req);

  // Si falta la calle: 400, el mensaje y return

  res.statusCode = 201;
  res.end(JSON.stringify({ id: 4, calle: datos.calle }));
});

servidor.listen(3000);
```

#### Salida esperada
```
→ POST /faroles
← 201 Created
{ "id": 4, "calle": "oeste" }

→ POST /faroles
← 400 Bad Request
{ "error": "Falta la calle" }
```

#### Solución
```javascript
import { createServer } from 'node:http';
import { leerCuerpo } from './leer.js';

const servidor = createServer(async (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  const datos = await leerCuerpo(req);

  if (!datos.calle) {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: 'Falta la calle' }));
    return;
  }

  res.statusCode = 201;
  res.end(JSON.stringify({ id: 4, calle: datos.calle }));
});

servidor.listen(3000);
```

#### Al superarla
El pedido vuelve, corregido, en diez segundos. En la calle `undefined` los goblins bajan la persiana del puesto, porque ya no llega nadie.

#### Imagen
- Un mostrador de reclamos con un sello de bronce y bandejas.
- Nima devuelve con amabilidad una tira de papel con un espacio en blanco marcado.
- Al fondo, dos goblins de dedos de cable cierran un puestito.

### Micro-misión R01-N03-P4 · La puerta del club

```meta
lugar: La sala de las lámparas apagadas
personajes: Nima, Telma, Gheco
criatura: goblin
carta: 401, 403, 405 y 409 | 401 no sé quién sos · 403 sé quién sos y no podés · 405 ese verbo no · 409 choca con lo que hay
recompensa: xp 15, monedas 3
```

#### Escena
Telma abre un cajón lleno de lámparas sin colocar. —Estas las prende la gente que sabe —dice—. Yo te cuento el caso y vos me decís la lámpara.

#### Gheco sugiere
Cuatro códigos que se confunden. Todos empiezan con 4, porque el problema está en el pedido:

- **401** (*Unauthorized*): **no sé quién sos**. Faltó identificarse;
- **403** (*Forbidden*, prohibido): **sé quién sos, y no podés**;
- **405** (*Method Not Allowed*): eso existe, pero **ese verbo no va**;
- **409** (*Conflict*, conflicto): **choca** con algo que ya hay, como un nombre repetido.

Cada renglón del objeto `lamparas` es un caso. Los `0` están para que los cambies.

#### Desafío
Poné el código justo en cada caso.

#### Pasos
1. Leé el primer caso. Si nadie dijo quién es, va `401` en lugar de `0`.
2. Seguí con los otros tres, con la lista de arriba.
3. Tocá **Ejecutar** y mirá los que quedan con ✗.

#### Archivos
revisar.js
```javascript
const bien = { sinCarnet: 401, alumnoBorraNotas: 403, borrarLaPortada: 405, correoRepetido: 409 };

export function revisar(lamparas) {
  for (const caso of Object.keys(bien)) {
    console.log(`${lamparas[caso] === bien[caso] ? '✓' : '✗'} ${caso}: ${lamparas[caso]}`);
  }
}
```

#### Código inicial
```javascript
import { revisar } from './revisar.js';

const lamparas = {
  sinCarnet: 0, // quiere ver sus notas, pero no dijo quién es
  alumnoBorraNotas: 0, // entró con su cuenta de alumno y quiere borrar las notas de otro
  borrarLaPortada: 0, // manda DELETE a una página que solo se puede mirar
  correoRepetido: 0, // se registra con un correo que ya tiene cuenta
};

revisar(lamparas);
```

#### Salida esperada
```
✓ sinCarnet: 401
✓ alumnoBorraNotas: 403
✓ borrarLaPortada: 405
✓ correoRepetido: 409
```

#### Solución
```javascript
import { revisar } from './revisar.js';

const lamparas = {
  sinCarnet: 401, // quiere ver sus notas, pero no dijo quién es
  alumnoBorraNotas: 403, // entró con su cuenta de alumno y quiere borrar las notas de otro
  borrarLaPortada: 405, // manda DELETE a una página que solo se puede mirar
  correoRepetido: 409, // se registra con un correo que ya tiene cuenta
};

revisar(lamparas);
```

#### Al superarla
Las cuatro lámparas quedan colocadas. —La 401 y la 403 son vecinas y no se hablan —dice Telma—. Todo el mundo las confunde. Vos, ya no.

#### Imagen
- Un cajón forrado en terciopelo con lámparas de vidrio de distintos colores.
- Nima enrosca una lámpara; Telma le alcanza otras tres, una en cada brazo.
- Gheco ilumina con su cola.

### Micro-misión R01-N03-P5 · Que no se caiga todo

```meta
lugar: El fusible central
personajes: Nima, Telma, Rulo
criatura: orco
carta: try y catch | try intenta, catch ataja · 500: el error es del servidor · los detalles van a la consola, no al cliente
recompensa: xp 15, monedas 4
```

#### Escena
Alguien pide el farol 7. No hay farol 7. Un orco mete la mano en el cajón vacío, tira, y **se apaga la Central entera**. Hasta los que no habían pedido nada se quedan a oscuras.

#### Gheco sugiere
Si algo falla adentro de tu función y nadie lo ataja, el programa **se termina**, para todos. Para atajar un error se usa **`try`** (intentá) y **`catch`** (atajá):

```javascript
try {
  // lo que puede fallar
} catch (error) {
  // qué hacer si falló
}
```

Cuando el error es del servidor, el código es **500** (*Internal Server Error*). Los que empiezan con **5** quieren decir «no es culpa tuya». `error.message` es el detalle: se anota en la consola, para vos. Al cliente se le dice algo general, porque los detalles le sirven a quien quiera romper algo.

#### Desafío
Completá el `catch`: anotá el detalle y contestá 500 con el error `Algo falló acá abajo`.

#### Pasos
1. Adentro del `catch`, escribí `console.log(error.message);`.
2. Después, `res.statusCode = 500;`.
3. Y por último `res.end(JSON.stringify({ error: 'Algo falló acá abajo' }));`.
4. Tocá **Ejecutar**: el último pedido tiene que andar igual, porque el servidor siguió de pie.

#### Pedidos
```http
### Este rompe
GET http://localhost:3000/faroles/7

### Y este, ¿sigue andando?
GET http://localhost:3000/faroles/1
```

#### Código inicial
```javascript
import { createServer } from 'node:http';

const faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

const servidor = createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');
  try {
    const id = Number(req.url.split('/')[2]);
    const farol = faroles.find((f) => f.id === id);
    res.end(JSON.stringify({ lugar: `calle ${farol.calle}` }));
  } catch (error) {
    // Anotá el detalle y contestá 500
  }
});

servidor.listen(3000);
```

#### Salida esperada
```
→ GET /faroles/7
Cannot read properties of undefined (reading 'calle')
← 500 Internal Server Error
{ "error": "Algo falló acá abajo" }

→ GET /faroles/1
← 200 OK
{ "lugar": "calle norte" }
```

#### Solución
```javascript
import { createServer } from 'node:http';

const faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

const servidor = createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');
  try {
    const id = Number(req.url.split('/')[2]);
    const farol = faroles.find((f) => f.id === id);
    res.end(JSON.stringify({ lugar: `calle ${farol.calle}` }));
  } catch (error) {
    console.log(error.message);
    res.statusCode = 500;
    res.end(JSON.stringify({ error: 'Algo falló acá abajo' }));
  }
});

servidor.listen(3000);
```

#### Al superarla
El orco mete la mano, tira, y salta **un** fusible: el suyo. La Central sigue encendida. —Ahora anotá en el cuaderno que falta un 404 —dice Telma—. El 500 ataja; no arregla.

#### Imagen
- Una sala de fusibles de vidrio verde; uno solo saltó, con una chispita.
- Un orco de cables, confundido, con la mano en un cajón vacío.
- Nima cambia el fusible; Rulo alumbra; Telma anota en su cuaderno.

## R01-N04 · Recursos y rutas con buen nombre

```meta
tipo: tema
padre: R01-N03
precio: 10
criatura: goblin
temas: web.api-rest
usa: web.http, arch.json
```

### Crónica

La Central tiene miles de pasillos, y la mitad se llama de cualquier manera. Uno dice `traerFaroles`. Otro, `farol_borrar_2`. Otro, `nuevo2_final`.

—Los fue nombrando cada uno como quiso —cuenta Rulo, que se pierde todos los días—. Para llegar a los faroles hay once nombres distintos.

{mentor} le da a Nima un balde de pintura y un pincel. —Un pasillo se llama como **lo que hay adentro**. Lo que se hace ahí ya lo dice la palanca. Empezá.

### Objetivos

- Saber qué es un **recurso** y qué diferencia hay con su **representación**.
- Nombrar rutas con **sustantivos en plural**, sin verbos.
- Usar cada cosa en su lugar: el número en la **ruta**, los filtros en la **query** y los datos en el **cuerpo**.
- Leer esas tres cosas en el servidor, cuidando los **tipos**.
- Contestar lo mismo en **JSON** o en **XML**.
- Escribir rutas de relaciones sin mostrar la **tabla intermedia**.

### Antes de empezar

- R01-N02 y R01-N03: los verbos y los códigos.

### Explicación

#### Qué es un recurso
Un **recurso** es cualquier información a la que se le puede poner nombre: un farol, la lista de faroles, una foto, el clima de hoy. Tiene:

- un **identificador**: su dirección (la **URI**), como `/faroles/2`;
- una o varias **representaciones**: cómo viajan sus datos (en JSON, en XML, en una página…);
- **metadatos**: datos sobre esa representación, en las cabeceras (`Content-Type`, `Last-Modified`).

El farol es el recurso. El JSON que viaja por el cable es **una representación** suya: una foto del farol, no el farol.

#### Nombrar las rutas
| Mal | Bien | Por qué |
|---|---|---|
| `GET /traerFaroles` | `GET /faroles` | el verbo ya lo dice la palanca |
| `POST /farol/nuevo` | `POST /faroles` | en plural, siempre igual |
| `GET /borrarFarol?id=2` | `DELETE /faroles/2` | un GET no borra, y el número va en la ruta |
| `GET /faroles/calle/norte` | `GET /faroles?calle=norte` | un filtro va en la query |

Con dos rutas y cinco verbos alcanza para todo:

| | `/faroles` (la lista) | `/faroles/2` (uno) |
|---|---|---|
| GET | todos | ese |
| POST | crear uno | — |
| PUT / PATCH | — | cambiarlo |
| DELETE | — | borrarlo |

#### Los datos: ruta, query o cuerpo
| Dónde | Para qué | Ejemplo |
|---|---|---|
| **ruta** (*params*) | **cuál** | `/faroles/2` |
| **query** | **filtrar, ordenar, paginar**: es opcional | `/faroles?calle=norte&page=2` |
| **cuerpo** (*body*) | los **datos** que se guardan | `{ "calle": "este" }` |

#### Leerlos en el servidor
```javascript
const url = new URL(req.url, 'http://localhost:3000');
const partes = url.pathname.split('/');      // '/faroles/2' → ['', 'faroles', '2']
const id = Number(partes[2]);                // 2
const calle = url.searchParams.get('calle'); // 'norte', o null si no vino
```

- **`new URL(…)`** separa la dirección. `pathname` es la ruta **sin** la query.
- **`split('/')`** la corta en cada barra. Como empieza con una barra, la primera parte queda vacía.
- **Todo llega como texto.** `'2'` no es igual a `2`: hay que convertirlo con **`Number`**.

#### JSON y XML
Los dos son texto para representar datos, y los lee cualquier lenguaje.

```json
{ "id": 1, "calle": "norte" }
```
```xml
<farol>
  <id>1</id>
  <calle>norte</calle>
</farol>
```

| | JSON | XML |
|---|---|---|
| Forma | claves y valores | etiquetas que se abren y se cierran |
| Comentarios | **no** admite | sí: `<!-- … -->` |
| Tamaño | más liviano | más largo |
| En JavaScript | se convierte directo en un objeto | hay que recorrerlo |
| Dónde se usa | casi todas las API de hoy | bancos, facturas electrónicas, sistemas con años |

El cliente dice cuál prefiere con la cabecera **`Accept`** (acepto). Elegir según eso se llama **negociación de contenido**.

#### Las relaciones
- Los faroles **de una** calle: `GET /calles/2/faroles`.
- Las notas de un alumno en una materia: `GET /alumnos/8/materias/3/notas`.

En una base de datos, la relación entre docentes y materias se guarda en una tabla aparte, `docentes_materias`: la **tabla intermedia**. Esa tabla **no aparece en la ruta**. Se escribe `/docentes/5/materias`, porque cómo está guardado es un asunto de adentro, y quien pide no tiene por qué saberlo.

### Código de ejemplo

`index.js`

```javascript
import { createServer } from 'node:http';

const faroles = [
  { id: 1, calle: 'norte', encendido: true },
  { id: 2, calle: 'sur', encendido: false },
  { id: 3, calle: 'norte', encendido: false },
];

const servidor = createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost:3000');
  const [, recurso, id] = url.pathname.split('/');
  res.setHeader('Content-Type', 'application/json');

  if (recurso !== 'faroles') {
    res.statusCode = 404;
    return res.end(JSON.stringify({ error: 'Ese pasillo no existe' }));
  }

  // /faroles/2 → uno
  if (id) {
    const farol = faroles.find((f) => f.id === Number(id));
    if (!farol) {
      res.statusCode = 404;
      return res.end(JSON.stringify({ error: 'No existe ese farol' }));
    }
    return res.end(JSON.stringify(farol));
  }

  // /faroles?calle=norte → filtrados; sin calle, todos
  const calle = url.searchParams.get('calle');
  res.end(JSON.stringify(calle ? faroles.filter((f) => f.calle === calle) : faroles));
});

servidor.listen(3000);
```

`pedidos.http`

```http
### Uno
GET http://localhost:3000/faroles/2

### Los de la calle norte
GET http://localhost:3000/faroles?calle=norte

### Un nombre viejo
GET http://localhost:3000/traerFaroles
```

### Salida esperada

```
→ GET /faroles/2
← 200 OK
{ "id": 2, "calle": "sur", "encendido": false }

→ GET /faroles?calle=norte
← 200 OK
[
  { "id": 1, "calle": "norte", "encendido": true },
  { "id": 3, "calle": "norte", "encendido": false }
]

→ GET /traerFaroles
← 404 Not Found
{ "error": "Ese pasillo no existe" }
```

### ¿Para qué sirve?

Una **API** es la puerta por la que un programa le habla a otro. Si las rutas siguen las mismas reglas en todos lados, quien conoce `/faroles` adivina `/calles` sin leer un manual. Por eso, en un equipo, los nombres se deciden **antes** de escribir código.

### Errores habituales

**Goblin: comparar el texto con el número.** `faroles.find((f) => f.id === '2')` no encuentra nada, y parece que el farol no existe. Convertí con `Number`.

**Goblin: `Number('hola')` da `NaN`** (*Not a Number*, no es un número). Ninguna comparación con `NaN` es verdadera.

**Ogro: un verbo en la ruta.** `POST /crearFarol` anda, pero nadie lo va a adivinar.

**Ogro: filtrar mirando `req.url` entero.** `req.url === '/faroles'` deja de ser cierto cuando alguien agrega `?calle=norte`. Usá `url.pathname`.

**Slime: un comentario en un JSON.** JSON no los admite.

### Prueba del sello

1. ¿Qué diferencia hay entre un recurso y su representación?
2. Corregí: `GET /getTurnos`, `POST /turno/nuevo`, `GET /turnos?id=8`, `GET /borrarTurno/8`.
3. ¿Cuándo un dato va en la ruta y cuándo en la query?
4. ¿Cómo se piden las materias de un docente si en la base hay una tabla `docentes_materias`?
5. Nombrá dos diferencias entre JSON y XML.

### Referencias

- [Buenas prácticas de diseño de API](https://learn.microsoft.com/es-es/azure/architecture/best-practices/api-design) · Microsoft, en castellano
- [Trabajando con JSON](https://developer.mozilla.org/es/docs/Learn_web_development/Core/Scripting/JSON) · MDN
- [Introducción a XML](https://developer.mozilla.org/es/docs/Web/XML/Guides/XML_introduction) · MDN

### Micro-misión R01-N04-P1 · Balde y pincel

```meta
lugar: Los pasillos sin nombre
personajes: Nima, Rulo
criatura: goblin
carta: Rutas con buen nombre | sustantivos en plural: /faroles · el verbo no va en la ruta · uno solo: /faroles/2
recompensa: xp 10, oro 10
```

#### Escena
Rulo sostiene la escalera. Nima tapa con pintura un `traerFaroles` y pregunta: —¿Qué pongo? —Lo que hay adentro —dice Rulo—. Faroles. Así, cortito.

#### Gheco sugiere
Un **recurso** es una cosa con nombre: un farol, la lista de faroles. Su ruta se escribe con reglas simples:

- **sustantivos en plural**: `/faroles`;
- **sin verbos**: lo que se hace lo dice `GET`, `POST` o `DELETE`;
- para uno solo, su número al final: `/faroles/2`.

El servidor ya usa los nombres nuevos. Los tres pedidos tienen los viejos, y por eso dan 404.

#### Desafío
Reescribí los tres pedidos con su verbo y su ruta correctos.

#### Pasos
1. El primero trae la lista: `GET http://localhost:3000/faroles`.
2. El segundo crea uno: `POST http://localhost:3000/faroles`.
3. El tercero borra el 2. Cambiá el verbo **y** la ruta: `DELETE http://localhost:3000/faroles/2`.
4. Tocá **Ejecutar**: 200, 201 y 204.

#### Archivo
pedidos.http

#### Archivos
index.js
```javascript
import { createServer } from 'node:http';

const faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

const servidor = createServer((req, res) => {
  const pedido = `${req.method} ${req.url}`;
  res.setHeader('Content-Type', 'application/json');

  if (pedido === 'GET /faroles') return res.end(JSON.stringify(faroles));
  if (pedido === 'POST /faroles') {
    res.statusCode = 201;
    return res.end(JSON.stringify({ id: 3, calle: 'este' }));
  }
  if (pedido === 'DELETE /faroles/2') {
    res.statusCode = 204;
    return res.end();
  }
  res.statusCode = 404;
  res.end(JSON.stringify({ error: 'Ese pasillo no existe' }));
});

servidor.listen(3000);
```

#### Código inicial
```http
### Ver todos
GET http://localhost:3000/traerFaroles

### Agregar uno
POST http://localhost:3000/crearFarol

### Borrar el 2
GET http://localhost:3000/borrarFarol?id=2
```

#### Salida esperada
```
→ GET /faroles
← 200 OK
[{ "id": 1, "calle": "norte" }, { "id": 2, "calle": "sur" }]

→ POST /faroles
← 201 Created
{ "id": 3, "calle": "este" }

→ DELETE /faroles/2
← 204 No Content
```

#### Solución
```http
### Ver todos
GET http://localhost:3000/faroles

### Agregar uno
POST http://localhost:3000/faroles

### Borrar el 2
DELETE http://localhost:3000/faroles/2
```

#### Al superarla
De once carteles quedan dos. Rulo camina derecho hasta los faroles y vuelve, sin perderse, por primera vez en su vida. —¿Siempre fue tan cerca? —dice.

#### Imagen
- Un cruce de pasillos con carteles viejos superpuestos y tachados (sin texto legible).
- Nima, en una escalera, pinta un cartel nuevo con un dibujo de farol; tiene una mancha de pintura verde en la mejilla.
- Rulo sostiene la escalera.

### Micro-misión R01-N04-P2 · El dos que no era un dos

```meta
lugar: Los pasillos con nombre
personajes: Nima, Gheco
criatura: goblin
carta: El número de la ruta | url.split('/')[2] trae el texto '2' · Number('2') lo vuelve 2 · '2' === 2 es falso
recompensa: xp 10, oro 10
```

#### Escena
El farol 2 está colgado ahí, a la vista, y el tablero jura que no existe. Un goblin silba, haciéndose el distraído, con unas **comillas** en la mano.

#### Gheco sugiere
`split('/')` corta la ruta en cada barra. De `/faroles/2` quedan tres partes: `''`, `'faroles'` y `'2'`. Se cuentan desde cero, así que el número es `partes[2]`.

Pero lo que viene en una dirección es siempre **texto**. `'2'` (con comillas) no es `2`, y `===` no perdona esa diferencia. Para convertir un texto en número se usa **`Number`**:

```javascript
const edad = Number('15');
```

#### Desafío
Convertí el `id` en número para que el farol aparezca.

#### Pasos
1. Tocá **Ejecutar**: da 404, aunque el farol 2 está en la lista.
2. Cambiá `partes[2]` por `Number(partes[2])`.
3. Tocá **Ejecutar** otra vez.

#### Pedidos
```http
### El farol que está ahí
GET http://localhost:3000/faroles/2
```

#### Código inicial
```javascript
import { createServer } from 'node:http';

const faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

const servidor = createServer((req, res) => {
  const partes = req.url.split('/');
  const id = partes[2];
  const farol = faroles.find((f) => f.id === id);

  res.setHeader('Content-Type', 'application/json');
  if (!farol) {
    res.statusCode = 404;
    res.end(JSON.stringify({ error: 'No existe ese farol' }));
    return;
  }
  res.end(JSON.stringify(farol));
});

servidor.listen(3000);
```

#### Salida esperada
```
→ GET /faroles/2
← 200 OK
{ "id": 2, "calle": "sur" }
```

#### Solución
```javascript
import { createServer } from 'node:http';

const faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

const servidor = createServer((req, res) => {
  const partes = req.url.split('/');
  const id = Number(partes[2]);
  const farol = faroles.find((f) => f.id === id);

  res.setHeader('Content-Type', 'application/json');
  if (!farol) {
    res.statusCode = 404;
    res.end(JSON.stringify({ error: 'No existe ese farol' }));
    return;
  }
  res.end(JSON.stringify(farol));
});

servidor.listen(3000);
```

#### Al superarla
Gheco le saca las comillas al goblin y las guarda en el bolsillo de Nima. —Vas a encontrar más —avisa—. Tienen un galpón lleno.

#### Imagen
- Un farol encendido bien visible en un pasillo, y un tablero que lo niega con una luz ámbar.
- Un goblin de dedos de cable que esconde dos ganchitos (comillas) tras la espalda; Gheco lo descubre.

### Micro-misión R01-N04-P3 · Solo los del norte

```meta
lugar: Los pasillos con nombre
personajes: Nima, Rulo
carta: Filtrar con la query | url.searchParams.get('calle') trae el valor o null · sin filtro, se devuelven todos
recompensa: xp 15, monedas 3
```

#### Escena
—Me pidieron los de la calle norte —dice Rulo, escondido atrás de una pila de faroles—. Y el tablero me dio **todos**. Otra vez.

#### Gheco sugiere
Los filtros viajan en la **query**, después del `?`. Para leerlos sin cortar texto a mano está `new URL(…)`, que separa la dirección en partes:

```javascript
const url = new URL(req.url, 'http://localhost:3000');
const gusto = url.searchParams.get('gusto');
```

**`searchParams.get('gusto')`** trae el valor de ese dato, o `null` (nada) si no vino. Como el filtro es **opcional**, hay que pensar los dos casos.

`lista.filter((x) => x.gusto === gusto)` se queda solo con los que cumplen.

#### Desafío
Si vino `calle`, contestá solo los faroles de esa calle. Si no vino, todos.

#### Pasos
1. Donde está el comentario, escribí `const calle = url.searchParams.get('calle');`.
2. Abajo: `if (calle) {` y adentro `resultado = faroles.filter((f) => f.calle === calle);`. Cerrá la llave.
3. Tocá **Ejecutar**: el primer pedido trae dos y el segundo, tres.

#### Pedidos
```http
### Solo los del norte
GET http://localhost:3000/faroles?calle=norte

### Todos
GET http://localhost:3000/faroles
```

#### Código inicial
```javascript
import { createServer } from 'node:http';

const faroles = [
  { id: 1, calle: 'norte' },
  { id: 2, calle: 'sur' },
  { id: 3, calle: 'norte' },
];

const servidor = createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost:3000');
  let resultado = faroles;

  // Si vino la calle, filtrá

  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(resultado));
});

servidor.listen(3000);
```

#### Salida esperada
```
→ GET /faroles?calle=norte
← 200 OK
[{ "id": 1, "calle": "norte" }, { "id": 3, "calle": "norte" }]

→ GET /faroles
← 200 OK
[{ "id": 1, "calle": "norte" }, { "id": 2, "calle": "sur" }, { "id": 3, "calle": "norte" }]
```

#### Solución
```javascript
import { createServer } from 'node:http';

const faroles = [
  { id: 1, calle: 'norte' },
  { id: 2, calle: 'sur' },
  { id: 3, calle: 'norte' },
];

const servidor = createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost:3000');
  let resultado = faroles;

  const calle = url.searchParams.get('calle');
  if (calle) {
    resultado = faroles.filter((f) => f.calle === calle);
  }

  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(resultado));
});

servidor.listen(3000);
```

#### Al superarla
Rulo lleva dos faroles, uno en cada mano, silbando. Cuando nadie lo mira, vuelve al pasillo y los cuenta de nuevo, porque no puede creer que sean solo dos.

#### Imagen
- Un pasillo con faroles ordenados; un haz de luz verde ilumina solo dos.
- Rulo se los lleva silbando; Nima ajusta una perilla en el tablero.

### Micro-misión R01-N04-P4 · El mismo farol, en dos idiomas

```meta
lugar: La ventanilla del banco viejo
personajes: Nima, Telma
carta: JSON y XML | dos representaciones del mismo recurso · Accept dice cuál prefiere quien pide · XML usa etiquetas que se cierran
recompensa: xp 15, monedas 3
```

#### Escena
Llama el banco de la Feria, una máquina con cien años encima. —¿Esto qué es? —se queja—. ¿Llaves? ¿Comillas? Yo quiero **etiquetas**, como corresponde.

#### Gheco sugiere
El farol es uno solo, pero se puede **representar** de varias maneras. **JSON** usa claves y valores. **XML** usa **etiquetas** que se abren y se cierran, como HTML:

```xml
<pan><gusto>miel</gusto></pan>
```

Quien pide avisa cuál prefiere con la cabecera **`Accept`** (acepto). En el servidor está en `req.headers['accept']`: los nombres de las cabeceras llegan en **minúsculas**.

El texto del XML se arma con comillas invertidas, para meter los datos con `${ }`.

#### Desafío
Si `Accept` es `application/xml`, contestá el farol en XML, con `id` y `calle` adentro de `farol`.

#### Pasos
1. El `if` ya pregunta por la cabecera. Adentro ya está puesto el `Content-Type`.
2. Donde está el comentario, escribí `` res.end(`<farol><id>${farol.id}</id><calle>${farol.calle}</calle></farol>`); ``.
3. Tocá **Ejecutar**: el mismo pedido tiene dos respuestas.

#### Pedidos
```http
### Una página moderna
GET http://localhost:3000/faroles/1
Accept: application/json

### El banco viejo
# @cabeceras Content-Type
GET http://localhost:3000/faroles/1
Accept: application/xml
```

#### Código inicial
```javascript
import { createServer } from 'node:http';

const farol = { id: 1, calle: 'norte' };

const servidor = createServer((req, res) => {
  if (req.headers['accept'] === 'application/xml') {
    res.setHeader('Content-Type', 'application/xml');
    // Contestá el farol en XML
    return;
  }
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(farol));
});

servidor.listen(3000);
```

#### Salida esperada
```
→ GET /faroles/1
← 200 OK
{ "id": 1, "calle": "norte" }

→ GET /faroles/1
← 200 OK
Content-Type: application/xml
<farol><id>1</id><calle>norte</calle></farol>
```

#### Solución
```javascript
import { createServer } from 'node:http';

const farol = { id: 1, calle: 'norte' };

const servidor = createServer((req, res) => {
  if (req.headers['accept'] === 'application/xml') {
    res.setHeader('Content-Type', 'application/xml');
    res.end(`<farol><id>${farol.id}</id><calle>${farol.calle}</calle></farol>`);
    return;
  }
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(farol));
});

servidor.listen(3000);
```

#### Al superarla
—Ah, **ahora sí** —dice el banco, y por una vez no protesta. Nima mira el farol: es el mismo. Cambió la foto, no la cosa.

#### Imagen
- Una máquina bancaria antigua, enorme, de bronce y madera, con cara de abuelo gruñón hecha de perillas.
- Nima le muestra el mismo farol reflejado en dos espejos distintos.
- Telma, divertida, sostiene los dos cables.

### Micro-misión R01-N04-P5 · Lo que no se cuenta

```meta
lugar: El cruce de los pasillos
personajes: Nima, Rulo, Gheco
criatura: ogro
carta: Rutas de relaciones | los faroles de la calle 2: /calles/2/faroles · la tabla intermedia no se muestra en la ruta
recompensa: xp 15, monedas 4
```

#### Escena
Un cliente manda `/puesteros_calles/5`. Rulo se rasca la cabeza. —Eso es el nombre de **un cajón nuestro**. ¿Cómo sabe que tenemos ese cajón?

—Alguien se lo contó en una ruta —dice Gheco—. Y ahora no lo podemos cambiar de lugar nunca más.

#### Gheco sugiere
Cuando una cosa **pertenece** a otra, la ruta lo dice de izquierda a derecha, con la regla de siempre (plural y número):

```http
GET http://localhost:3000/panaderias/3/panes
```

«De la panadería 3, los panes».

En la base de datos, para anotar qué puesteros trabajan en qué calles hay una **tabla intermedia**, `puesteros_calles`. Es un asunto de adentro: **no va en la ruta**. Se piden «las calles del puestero 5».

La **página** (cuando la lista es larga y se parte) es opcional, así que va en la query: `?page=2`.

#### Desafío
Escribí los tres pedidos: los faroles de la calle 2; las calles del puestero 5; y la página 2 de los faroles.

#### Pasos
1. El primero: `GET http://localhost:3000/calles/2/faroles`.
2. El segundo: cambiá `/puesteros_calles/5` por `/puesteros/5/calles`.
3. El tercero: cambiá `/faroles/pagina/2` por `/faroles?page=2`.
4. Tocá **Ejecutar**: los tres tienen que dar 200.

#### Archivo
pedidos.http

#### Archivos
index.js
```javascript
import { createServer } from 'node:http';

const respuestas = {
  '/calles/2/faroles': [{ id: 2, calleId: 2 }, { id: 7, calleId: 2 }],
  '/puesteros/5/calles': [{ id: 2, nombre: 'sur' }, { id: 3, nombre: 'este' }],
  '/faroles?page=2': { pagina: 2, total: 12, faroles: [{ id: 11 }, { id: 12 }] },
};

const servidor = createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');
  const datos = respuestas[req.url];
  if (!datos) {
    res.statusCode = 404;
    return res.end(JSON.stringify({ error: 'Ese pasillo no existe' }));
  }
  res.end(JSON.stringify(datos));
});

servidor.listen(3000);
```

#### Código inicial
```http
### Los faroles de la calle 2
GET http://localhost:3000/farolesDeCalle/2

### Las calles del puestero 5
GET http://localhost:3000/puesteros_calles/5

### La página 2 de los faroles
GET http://localhost:3000/faroles/pagina/2
```

#### Salida esperada
```
→ GET /calles/2/faroles
← 200 OK
[{ "id": 2, "calleId": 2 }, { "id": 7, "calleId": 2 }]

→ GET /puesteros/5/calles
← 200 OK
[{ "id": 2, "nombre": "sur" }, { "id": 3, "nombre": "este" }]

→ GET /faroles?page=2
← 200 OK
{ "pagina": 2, "total": 12, "faroles": [{ "id": 11 }, { "id": 12 }] }
```

#### Solución
```http
### Los faroles de la calle 2
GET http://localhost:3000/calles/2/faroles

### Las calles del puestero 5
GET http://localhost:3000/puesteros/5/calles

### La página 2 de los faroles
GET http://localhost:3000/faroles?page=2
```

#### Al superarla
Esa noche Rulo cambia el cajón de lugar. Arriba nadie se entera, y de eso se trataba. Los pasillos tienen nombre, y un chico que siempre se perdía dibuja, orgulloso, el primer mapa.

#### Imagen
- Un cruce de pasillos de cobre con carteles nuevos con dibujos (farol, calle, persona).
- Rulo dibuja un mapa en el piso con tiza de luz; Nima, con el balde vacío, lo mira contenta.
- Gheco sentado sobre el balde.

## R01-N05 · REST: las seis reglas de la pared

```meta
tipo: tema
padre: R01-N04
precio: 10
criatura: troll
temas: web.api-rest
usa: web.http
```

### Crónica

Detrás del tablero, tapada por cables viejos, hay una pared de piedra. Nima corre los cables: hay **seis reglas** grabadas a cincel.

—Las escribieron los que hicieron la Central —dice {mentor}—. No dicen **con qué** construirla. Dicen **cómo tiene que ser** para que aguante. Se cambiaron todos los cables, tres veces. Las reglas, nunca. A eso le dicen **REST**.

Rulo limpia la última con la manga. —Esta tiene un «opcional» al lado.

Suena una línea, y la voz de lata la atiende antes que nadie: «¡Todo perfecto!». Esta vez Nima la sigue con la mirada. Atrás de la pared, en un nicho, hay una máquina vieja con un parlante por boca y una sola luz, siempre verde.

### Objetivos

- Decir qué es **REST** y, sobre todo, qué **no** es.
- Nombrar y explicar las **seis restricciones**, y saber cuál es la opcional.
- Ver cada una funcionando en un servidor: sin estado, caché, capas, interfaz uniforme.
- Saber qué se **gana** y qué se **paga** con REST.

### Antes de empezar

- R01-N01 a R01-N04: pedidos, verbos, códigos y recursos.

### Explicación

#### Qué es REST
**REST** (*REpresentational State Transfer*, transferencia de estado representacional) es un **estilo de arquitectura**: un conjunto de reglas sobre **cómo tiene que ser** un sistema en red para que crezca sin romperse. Lo describió Roy Fielding en el año 2000.

**No es** un protocolo (ese es HTTP), **ni** un lenguaje, **ni** una biblioteca que se instala, **ni** una base de datos. Se apoya en HTTP, pero no son lo mismo. A un sistema que cumple las reglas se le dice **RESTful**.

#### Las seis restricciones

**1. Cliente-servidor.** Están separados. La página puede cambiar de aspecto sin tocar el servidor, y el servidor puede cambiar de base de datos sin que la página se entere.

**2. Sin estado** (*stateless*). Cada pedido trae **todo lo necesario** para entenderlo. El servidor **no se acuerda** de quién llamó antes.
> Ojo con la trampa: el servidor **sí** guarda datos (los faroles, los usuarios). Lo que no guarda es **la charla** con cada cliente entre un pedido y otro.

**3. Cacheable.** La respuesta dice si se puede **guardar una copia** y por cuánto tiempo (`Cache-Control`). Usar una copia ahorra pedidos. A esa copia se le dice **caché**.

**4. Interfaz uniforme.** Todo se usa igual. Tiene cuatro partes:
- cada recurso se identifica con su **URI**;
- se lo cambia a través de sus **representaciones** (el JSON que mandás);
- los mensajes **se explican solos**: el verbo, el código y el `Content-Type` alcanzan para entenderlos;
- las respuestas traen **enlaces** a lo que se puede hacer después. A eso se le dice **HATEOAS**.

**5. Sistema en capas.** Entre el cliente y el servidor puede haber **intermediarios**: uno que reparte el trabajo, otro que guarda copias, otro que revisa la seguridad. El cliente **no se entera**.

**6. Código bajo demanda.** El servidor puede mandar **código** para que lo ejecute el cliente, como el JavaScript de una página. Es la **única opcional**.

#### Lo que se gana
| Beneficio | Gracias a |
|---|---|
| **Escalabilidad**: aguanta más clientes sumando servidores | sin estado (cualquiera puede atender a cualquiera), capas |
| **Rendimiento** | caché |
| **Simplicidad** de la interfaz | interfaz uniforme |
| **Modificabilidad**: se cambia una parte sin tocar la otra | cliente-servidor, capas |
| **Portabilidad**: el mismo servidor sirve a una web, una app o un reloj | cliente-servidor |
| **Visibilidad**: un intermediario entiende qué pasa mirando el pedido | sin estado, mensajes que se explican solos |
| **Fiabilidad**: si un servidor se cae, sigue otro | sin estado |

#### Lo que se paga
- **Sin estado** repite datos: quién sos viaja en **cada** pedido.
- La **interfaz uniforme** no está hecha a tu medida: a veces trae de más, o hay que pedir dos veces.
- Una copia en **caché** puede quedar vieja.

### Código de ejemplo

`index.js`

```javascript
import { createServer } from 'node:http';

const faroles = [{ id: 1, calleId: 2, encendido: true }];

const servidor = createServer((req, res) => {
  // Sin estado: quién llama viene en ESTE pedido, no en la memoria del servidor.
  const cliente = req.headers['cliente'];
  if (!cliente) {
    res.statusCode = 401;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ error: 'Decime quién sos, en cada pedido' }));
  }

  const farol = faroles[0];
  res.setHeader('Content-Type', 'application/json'); // se explica solo
  res.setHeader('Cache-Control', 'max-age=60');      // cacheable: un minuto
  res.end(JSON.stringify({
    ...farol,
    enlaces: {                                       // interfaz uniforme: qué sigue
      mismo: `/faroles/${farol.id}`,
      calle: `/calles/${farol.calleId}`,
    },
  }));
});

servidor.listen(3000);
```

`pedidos.http`

```http
### Con todo lo necesario
# @cabeceras Cache-Control
GET http://localhost:3000/faroles/1
Cliente: Bruno

### «Soy yo, el de recién»
GET http://localhost:3000/faroles/1
```

### Salida esperada

```
→ GET /faroles/1
← 200 OK
Cache-Control: max-age=60
{
  "id": 1,
  "calleId": 2,
  "encendido": true,
  "enlaces": { "mismo": "/faroles/1", "calle": "/calles/2" }
}

→ GET /faroles/1
← 401 Unauthorized
{ "error": "Decime quién sos, en cada pedido" }
```

### ¿Para qué sirve?

Un sitio grande no tiene **un** servidor: tiene cientos, y cada pedido tuyo lo puede atender uno distinto. Eso funciona porque ninguno se guarda tu charla. La regla 2, que al principio parece una molestia, es la que lo hace posible. Y todo esto se pregunta en el examen: es la teoría que sale siempre.

### Errores habituales

**Troll: guardar en una variable quién llamó.** Con un solo cliente anda. Con dos, se mezclan: es el error más difícil de encontrar, porque en tu compu **nunca falla**.

**Trampas de examen:**

| Se suele decir… | La verdad |
|---|---|
| «REST es un protocolo» | es un **estilo de arquitectura**; el protocolo es HTTP |
| «Sin estado quiere decir que no hay base de datos» | la base está; lo que no se guarda es la **sesión** entre pedidos |
| «REST obliga a usar JSON» | puede ser XML, HTML o cualquier representación |
| «Las seis son obligatorias» | **código bajo demanda** es opcional |
| «REST y HTTP son lo mismo» | REST se apoya en HTTP |

### Prueba del sello

1. Nombrá las seis restricciones. ¿Cuál es opcional?
2. «REST es un protocolo para consultar bases de datos.» ¿Cuántos errores tiene?
3. ¿Por qué «sin estado» ayuda a que un sistema crezca?
4. ¿Qué se gana y qué se paga con la caché?
5. ¿Qué cuatro partes tiene la interfaz uniforme?

### Referencias

- [La tesis de Roy Fielding, capítulo 5](https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm) · donde nació REST, en inglés
- [Caché de HTTP](https://developer.mozilla.org/es/docs/Web/HTTP/Guides/Caching) · MDN
- [Modelo de madurez de Richardson](https://martinfowler.com/articles/richardsonMaturityModel.html) · cuánto de REST cumple una API, paso a paso, en inglés

### Micro-misión R01-N05-P1 · La memoria del troll

```meta
lugar: La pared de las reglas
personajes: Nima, Rulo, Telma
criatura: troll
carta: Sin estado | cada pedido trae todo lo necesario · el servidor no guarda quién llamó antes · los datos, sí
recompensa: xp 10, oro 10
```

#### Escena
Bruno se presenta. Tati se presenta. Bruno pregunta por su cuenta, y le contestan con la de **Tati**. En el medio del tablero hay un troll que se cree muy servicial: —Yo me acuerdo del último que habló —dice—. ¿Para qué van a repetir el nombre?

#### Gheco sugiere
La segunda regla es **sin estado** (*stateless*): el servidor **no guarda** la charla con cada cliente. Cada pedido tiene que traer **todo lo necesario**.

Acá el nombre se guarda en `ultimo`, una variable que comparten **todos**. Con dos clientes a la vez, se mezclan.

La solución es leer el nombre **del pedido que estás atendiendo**. Viene en una cabecera: `req.headers['cliente']`.

#### Desafío
Contestá con el cliente de **este** pedido, y borrá la variable compartida.

#### Pasos
1. Tocá **Ejecutar**: en el tercer pedido, Bruno recibe la cuenta de Tati.
2. Borrá el renglón `let ultimo = 'nadie';` y también el `if` entero: son tres renglones, desde `if (req.url === '/presentarse') {` hasta la `}` que lo cierra.
3. En `res.end`, cambiá `${ultimo}` por `${req.headers['cliente']}`.
4. Tocá **Ejecutar** otra vez.

#### Pedidos
```http
### Bruno se presenta
GET http://localhost:3000/presentarse
Cliente: Bruno

### Tati se presenta
GET http://localhost:3000/presentarse
Cliente: Tati

### Bruno pide su cuenta
GET http://localhost:3000/cuenta
Cliente: Bruno
```

#### Código inicial
```javascript
import { createServer } from 'node:http';

let ultimo = 'nadie';

const servidor = createServer((req, res) => {
  if (req.url === '/presentarse') {
    ultimo = req.headers['cliente'];
  }
  res.end(`Atendiendo a ${ultimo}`);
});

servidor.listen(3000);
```

#### Salida esperada
```
→ GET /presentarse
← 200 OK
Atendiendo a Bruno

→ GET /presentarse
← 200 OK
Atendiendo a Tati

→ GET /cuenta
← 200 OK
Atendiendo a Bruno
```

#### Solución
```javascript
import { createServer } from 'node:http';

const servidor = createServer((req, res) => {
  res.end(`Atendiendo a ${req.headers['cliente']}`);
});

servidor.listen(3000);
```

#### Al superarla
El troll, sin nada que recordar, se duerme. —No me importa quién fuiste en el pedido anterior —dice Telma, y suena casi dulce—. Traeme **todo** en este.

#### Imagen
- Una pared de piedra con seis bajorrelieves (símbolos, sin texto), descubierta detrás de cables.
- Un troll de cables mezcla dos hilos de distinto color en el medio del tablero.
- Nima separa los hilos; Rulo se ríe.

### Micro-misión R01-N05-P2 · La copia en el bolsillo

```meta
lugar: La pared de las reglas
personajes: Nima, Rulo
carta: Cache-Control | max-age=3600: se puede guardar una copia una hora · no-store: no se guarda nunca
recompensa: xp 10, oro 10
```

#### Escena
Doña Mirta pregunta los horarios de la Feria cada cinco minutos. No cambian desde hace diez años. —¿Y si le digo que se lo anote? —propone Rulo.

#### Gheco sugiere
La tercera regla: **cacheable**. Una **caché** es una copia guardada para no volver a pedir. El servidor decide si se puede y por cuánto tiempo, con la cabecera **`Cache-Control`**:

- `max-age=60`: la copia sirve 60 **segundos**;
- `no-store`: no guardes nada (para lo que cambia todo el tiempo o es privado).

Se pone con `res.setHeader('Cache-Control', 'max-age=60')`.

#### Desafío
Los horarios sirven por **una hora** (3600 segundos). El saldo no se guarda nunca.

#### Pasos
1. En `/horarios`, antes de `res.end`, escribí `res.setHeader('Cache-Control', 'max-age=3600');`.
2. En `/saldo`, `res.setHeader('Cache-Control', 'no-store');`.
3. Tocá **Ejecutar**.

#### Pedidos
```http
### No cambian nunca
# @cabeceras Cache-Control
GET http://localhost:3000/horarios

### Cambia a cada rato
# @cabeceras Cache-Control
GET http://localhost:3000/saldo
```

#### Código inicial
```javascript
import { createServer } from 'node:http';

const servidor = createServer((req, res) => {
  if (req.url === '/horarios') {
    res.end('De 18 a 2');
    return;
  }
  if (req.url === '/saldo') {
    res.end('Te quedan 12 fichas');
    return;
  }
  res.statusCode = 404;
  res.end();
});

servidor.listen(3000);
```

#### Salida esperada
```
→ GET /horarios
← 200 OK
Cache-Control: max-age=3600
De 18 a 2

→ GET /saldo
← 200 OK
Cache-Control: no-store
Te quedan 12 fichas
```

#### Solución
```javascript
import { createServer } from 'node:http';

const servidor = createServer((req, res) => {
  if (req.url === '/horarios') {
    res.setHeader('Cache-Control', 'max-age=3600');
    res.end('De 18 a 2');
    return;
  }
  if (req.url === '/saldo') {
    res.setHeader('Cache-Control', 'no-store');
    res.end('Te quedan 12 fichas');
    return;
  }
  res.statusCode = 404;
  res.end();
});

servidor.listen(3000);
```

#### Al superarla
Doña Mirta pega los horarios en la puerta del horno. La línea queda en silencio una hora entera. Telma aprovecha y, por primera vez en el día, apoya tres brazos.

#### Imagen
- Un horno de pan con un papelito luminoso pegado en la puerta, visto a través de una tira de luz que baja a la Central.
- Telma con tres brazos en reposo, tomando mate; Nima y Rulo sonríen.

### Micro-misión R01-N05-P3 · El mensajero que nadie ve

```meta
lugar: El entrepiso
personajes: Nima, Rulo, Gheco
criatura: esqueleto
carta: Sistema en capas | un intermediario recibe, reenvía con fetch y devuelve · el cliente no se entera
recompensa: xp 15, monedas 3
```

#### Escena
La puerta 3000 está al fondo de todo, y Rulo inventa un entrepiso: él recibe en la puerta **3001**, baja corriendo, pregunta en la 3000 y vuelve con la respuesta. El de arriba ni sospecha.

#### Gheco sugiere
La quinta regla: **sistema en capas**. Entre el cliente y el servidor puede haber **intermediarios** (*proxy*, en inglés), y el cliente no se entera.

Un servidor también puede **pedir**: se hace con **`fetch`**, igual que en una página. Como tarda, se espera con `await`:

```javascript
const respuesta = await fetch('http://localhost:3000/algo');
const texto = await respuesta.text();
```

`respuesta.text()` trae el cuerpo como texto, y también hay que esperarlo.

#### Desafío
En el intermediario (la puerta 3001), reenviá el pedido a la 3000 y contestá lo que te diga.

#### Pasos
1. Donde está el comentario, escribí `` const respuesta = await fetch(`http://localhost:3000${req.url}`); ``.
2. Abajo, `const texto = await respuesta.text();`.
3. En `res.end(…)`, cambiá `'¿?'` por `texto`.
4. Tocá **Ejecutar**.

#### Pedidos
```http
### El cliente llama a la 3001: no sabe que hay otra
GET http://localhost:3001/faroles
```

#### Código inicial
```javascript
import { createServer } from 'node:http';

// El servidor de verdad, al fondo.
const fondo = createServer((req, res) => {
  console.log(`El fondo recibió ${req.url}`);
  res.end('Hay 4000 faroles');
});
fondo.listen(3000);

// El intermediario, en el entrepiso.
const entrepiso = createServer(async (req, res) => {
  // Preguntale al fondo y esperá lo que contesta
  res.end('¿?');
});
entrepiso.listen(3001);
```

#### Salida esperada
```
→ GET /faroles
El fondo recibió /faroles
← 200 OK
Hay 4000 faroles
```

#### Solución
```javascript
import { createServer } from 'node:http';

// El servidor de verdad, al fondo.
const fondo = createServer((req, res) => {
  console.log(`El fondo recibió ${req.url}`);
  res.end('Hay 4000 faroles');
});
fondo.listen(3000);

// El intermediario, en el entrepiso.
const entrepiso = createServer(async (req, res) => {
  const respuesta = await fetch(`http://localhost:3000${req.url}`);
  const texto = await respuesta.text();
  res.end(texto);
});
entrepiso.listen(3001);
```

#### Al superarla
—¿Y para qué sirve correr tanto? —pregunta Nima. Rulo cuenta con los dedos: —Puedo guardar copias. Puedo mandar a unos al fondo y a otros a otro fondo. Puedo no dejar pasar a los goblins. —Toma aire—. Y arriba no cambian **nada**.

#### Imagen
- Un corte de la Central en dos pisos: arriba, una ventanilla; abajo, el tablero del fondo.
- Rulo corre por una escalera con una tira de papel en la boca; Nima atiende en el fondo.

### Micro-misión R01-N05-P4 · Y ahora, ¿adónde voy?

```meta
lugar: La pared de las reglas
personajes: Nima, Gheco
carta: Interfaz uniforme y HATEOAS | la respuesta trae enlaces a lo que sigue · enlaces: { mismo: '/faroles/1' }
recompensa: xp 15, monedas 3
```

#### Escena
Un cliente nuevo recibe su farol y se queda parado. —¿Y la calle? ¿Dónde pregunto? —La cuarta regla tiene un dibujo de flechas que salen de una caja. Nima, de flechas, entiende.

#### Gheco sugiere
La cuarta regla es la **interfaz uniforme**: todo se usa igual. Una de sus partes pide que la respuesta traiga **enlaces** a lo que se puede hacer después, como una página web. Se le dice **HATEOAS**. La sigla asusta, pero es solo esto:

```json
{ "id": 7, "enlaces": { "mismo": "/panes/7" } }
```

Así, quien pide no tiene que adivinar las rutas: las sigue.

#### Desafío
Agregale a la respuesta `enlaces`, con `mismo` (la ruta de este farol) y `calle` (la ruta de su calle).

#### Pasos
1. Abajo de `encendido`, donde está el comentario, escribí `enlaces: {` y cerrá con `},`.
2. Adentro: `` mismo: `/faroles/${farol.id}`, ``.
3. Y abajo: `` calle: `/calles/${farol.calleId}`, ``.
4. Tocá **Ejecutar**.

#### Pedidos
```http
### Un farol, con todo lo que sigue
GET http://localhost:3000/faroles/1
```

#### Código inicial
```javascript
import { createServer } from 'node:http';

const farol = { id: 1, calleId: 2, encendido: true };

const servidor = createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({
    id: farol.id,
    encendido: farol.encendido,
    // Los enlaces: mismo y calle
  }));
});

servidor.listen(3000);
```

#### Salida esperada
```
→ GET /faroles/1
← 200 OK
{ "id": 1, "encendido": true, "enlaces": { "mismo": "/faroles/1", "calle": "/calles/2" } }
```

#### Solución
```javascript
import { createServer } from 'node:http';

const farol = { id: 1, calleId: 2, encendido: true };

const servidor = createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({
    id: farol.id,
    encendido: farol.encendido,
    enlaces: {
      mismo: `/faroles/${farol.id}`,
      calle: `/calles/${farol.calleId}`,
    },
  }));
});

servidor.listen(3000);
```

#### Al superarla
Del farol salen dos hilos finitos de luz: uno vuelve a él y el otro dobla hacia la calle sur. El cliente sigue el segundo, sin preguntarle nada a nadie.

#### Imagen
- Un farol del que salen dos hilos de luz que doblan por pasillos distintos.
- Nima señala uno con el arco en la espalda; Gheco camina por el otro como equilibrista.

### Micro-misión R01-N05-P5 · Verdadero o falso

```meta
lugar: El nicho de la luz verde
personajes: Nima, Telma, Gheco
criatura: troll
carta: Las seis de REST | cliente-servidor · sin estado · cacheable · interfaz uniforme · capas · código bajo demanda (opcional)
recompensa: xp 15, monedas 4
```

#### Escena
Nima llega al nicho. La máquina del parlante gira su única luz verde. —¡Buenas! —dice—. Soy **el Contestador**. ¿REST? ¡Claro que sé! ¡Es un protocolo! ¡Es obligatorio! ¡Es todo perfecto!

Telma se cruza de brazos, de a cuatro. —Contestale vos.

#### Gheco sugiere
Un repaso con la forma en que lo toman en el examen. Para cada frase, escribí `true` (verdadero) o `false` (falso), sin comillas. Ahora están todas en `null` (sin contestar).

Para pensar:
- **REST** es un **estilo** de arquitectura, o sea, reglas de cómo tiene que ser un sistema. El protocolo es **HTTP**.
- «Sin estado» habla de la **charla** con el cliente, no de los datos.
- Cada representación puede tener la forma que haga falta.
- De las seis reglas, **una** es opcional: código bajo demanda.

#### Desafío
Contestá las seis. Si alguna está mal, la salida te dice por qué.

#### Pasos
1. Leé cada frase y cambiá su `null` por `true` o `false`.
2. Tocá **Ejecutar**.
3. Las que tienen ✗ muestran una pista: corregilas y volvé a probar.

#### Archivos
corregir.js
```javascript
const claves = [
  [false, 'el protocolo es HTTP; REST es un estilo de arquitectura'],
  [true, 'eso es justo lo que pide la regla: cada pedido trae todo'],
  [false, 'la base de datos sigue ahí; lo que no se guarda es la charla'],
  [false, 'puede ser JSON, XML, HTML… el recurso es uno, las representaciones, varias'],
  [true, 'es la única de las seis que se puede no cumplir'],
  [true, 'por eso se puede poner un intermediario sin avisar'],
];

export function corregir(respuestas) {
  claves.forEach(([clave, porque], i) => {
    const bien = respuestas[i] === clave;
    console.log(`${i + 1}. ${bien ? '✓' : `✗ Pensalo: ${porque}`}`);
  });
}
```

#### Código inicial
```javascript
import { corregir } from './corregir.js';

corregir([
  null, // 1. REST es un protocolo.
  null, // 2. «Sin estado»: cada pedido trae todo lo necesario para entenderlo.
  null, // 3. «Sin estado» quiere decir que el servidor no puede tener base de datos.
  null, // 4. Una API REST tiene que contestar siempre en JSON.
  null, // 5. «Código bajo demanda» es la única restricción opcional.
  null, // 6. En un sistema en capas, el cliente no sabe si habla con el servidor final.
]);
```

#### Salida esperada
```
1. ✓
2. ✓
3. ✓
4. ✓
5. ✓
6. ✓
```

#### Solución
```javascript
import { corregir } from './corregir.js';

corregir([
  false, // 1. REST es un protocolo.
  true, // 2. «Sin estado»: cada pedido trae todo lo necesario para entenderlo.
  false, // 3. «Sin estado» quiere decir que el servidor no puede tener base de datos.
  false, // 4. Una API REST tiene que contestar siempre en JSON.
  true, // 5. «Código bajo demanda» es la única restricción opcional.
  true, // 6. En un sistema en capas, el cliente no sabe si habla con el servidor final.
]);
```

#### Al superarla
La luz verde del Contestador parpadea. —¡Todo… perfecto! —repite, pero se le nota la duda. En el nicho, detrás de él, hay **miles** de tiras sin atender. Todas tienen el mismo sello: 200.

—Lo puse yo —dice Telma, muy bajito—. Para que me ayudara.

#### Imagen
- Un nicho de piedra con una máquina vieja (el Contestador: caja de metal gris, parlante por boca, una sola luz verde, dos bracitos de alambre) rodeada de montañas de tiras de papel.
- Nima enfrente, con una tira en la mano, seria; Telma atrás, con los brazos caídos.

## R01-N06 · Jefe: el Contestador

```meta
tipo: jefe
padre: R01-N05
precio: 10
criatura: dragon
insignia: El Número Justo
insignia_descripcion: Le enseñaste al Contestador a decir la verdad: cada pedido, con su código.
usa: web.http, web.api-rest, arch.json
```

### Crónica

Hace años, cuando la Feria creció, {mentor} no daba abasto. Construyó una máquina para que atendiera lo que ella no llegaba a atender, y le enseñó **una sola respuesta**: la más linda. *Todo perfecto. Doscientos.*

El Contestador la aprendió tan bien que nunca aprendió otra. Le pedían un farol que no existía: doscientos. Le mandaban un paquete vacío: doscientos. Se quemaba una calle: doscientos, **todo perfecto**. Así, la Central se fue quedando a oscuras, y arriba nadie lo supo.

Esta noche crece. Absorbió los cables de tres pasillos, y la luz verde ya no es una, son cien. —¡NO HAY NINGÚN PROBLEMA! —truena.

—No lo rompas —pide {mentor}—. No es malo. **Nadie le enseñó a decir que no.**

Nima deja el arco en el piso y se sienta adelante. Hay un servidor para escribir, de punta a punta.

### Objetivos

- Integrar toda la rama: verbos, rutas, códigos, JSON y las reglas de REST.
- Escribir una API entera para un recurso: listar, ver, crear y borrar.
- Contestar en cada caso **el número justo**.

### Antes de empezar

- Todos los nodos de la rama (R01-N01 a R01-N05).

### Explicación

#### Cómo encarar a este jefe
Son cuatro fases sobre **el mismo servidor**: cada una empieza donde terminó la anterior.

| Fase | Qué contesta | Códigos |
|---|---|---|
| 1 | la lista, y lo que no existe | 200 y 404 |
| 2 | un farol | 200 y 404 |
| 3 | un farol nuevo | 201 y 400 |
| 4 | borrar, y los verbos que no van | 204, 404 y 405 |

1. **Mirá los pedidos** de abajo del editor antes de escribir: son los casos que vas a tener que contestar.
2. Pensá **el número** primero, como {mentor}. Después, el cuerpo.
3. Cada camino termina en **una** respuesta y un `return`.

#### La herramienta: `contestar`
Escribir siempre los mismos tres renglones cansa. En `herramientas.js` está `contestar`, que ya viste en el ejemplo de los códigos:

```javascript
contestar(res, 404, { error: 'No existe' });   // código, Content-Type y JSON, de una vez
contestar(res, 204);                           // sin cuerpo
```

#### Las trampas del Contestador (y la verdad)
| El Contestador dice… | La verdad |
|---|---|
| «si no está, mando 200 y una lista vacía» | si pidieron **uno** y no está, es 404 |
| «si falta un dato, lo guardo igual» | 400, y no se guarda nada |
| «crear y mostrar son lo mismo» | crear es **201** |
| «ese verbo no lo conozco: 200» | 405, y `Allow` dice cuáles sí |

### Micro-misión R01-N06-P1 · El primer «no»

```meta
lugar: El nicho de las cien luces
personajes: Nima, Telma
criatura: dragon
carta: La lista y el 404 | GET /faroles → 200 y la lista · cualquier otra ruta → 404
recompensa: xp 15, monedas 3
```

#### Escena
—Repetí conmigo —dice Nima—. **Cuatro cero cuatro.** El Contestador hace fuerza. Sale humo. —Do… doscien… —No —dice Nima—. Otra vez.

#### Gheco sugiere
Fase 1. Hay que mirar el verbo **y** la ruta juntos. Para que se cumplan las dos cosas se usa **`&&`** (y):

```javascript
if (req.method === 'GET' && req.url === '/panes') { … }
```

`contestar(res, codigo, datos)`, de `herramientas.js`, manda todo de una vez. Con `return` adelante, además, corta ahí.

#### Desafío
Si piden `GET /faroles`, contestá 200 con la lista. Para todo lo demás, 404 con el error `Eso no existe`.

#### Pasos
1. Escribí `if (req.method === 'GET' && req.url === '/faroles') {`, adentro `return contestar(res, 200, faroles);` y cerrá la llave.
2. Abajo del `if`, cambiá el `200` del último renglón por `404` y `{ mensaje: 'Todo perfecto' }` por `{ error: 'Eso no existe' }`.
3. Tocá **Ejecutar**.

#### Archivos
herramientas.js
```javascript
export function contestar(res, codigo, datos) {
  res.statusCode = codigo;
  res.setHeader('Content-Type', 'application/json');
  res.end(datos === undefined ? '' : JSON.stringify(datos));
}
```

#### Pedidos
```http
### La lista
GET http://localhost:3000/faroles

### Algo que no existe
GET http://localhost:3000/dragones
```

#### Código inicial
```javascript
import { createServer } from 'node:http';
import { contestar } from './herramientas.js';

const faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

const servidor = createServer((req, res) => {
  // Si piden GET /faroles: 200 y la lista

  contestar(res, 200, { mensaje: 'Todo perfecto' });
});

servidor.listen(3000);
```

#### Salida esperada
```
→ GET /faroles
← 200 OK
[{ "id": 1, "calle": "norte" }, { "id": 2, "calle": "sur" }]

→ GET /dragones
← 404 Not Found
{ "error": "Eso no existe" }
```

#### Solución
```javascript
import { createServer } from 'node:http';
import { contestar } from './herramientas.js';

const faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

const servidor = createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/faroles') {
    return contestar(res, 200, faroles);
  }

  contestar(res, 404, { error: 'Eso no existe' });
});

servidor.listen(3000);
```

#### Al superarla
—Cua… cuatro cero cuatro —dice el Contestador, y se tapa el parlante con las dos manitos de alambre, horrorizado. No pasa nada malo. Del otro lado dicen «gracias», y cuelgan. La máquina se queda mirando el cable. Nunca le habían dicho gracias.

#### Imagen
- El Contestador agigantado: caja gris rodeada de cables como alas y cien luces verdes; una de ellas, ahora ámbar.
- Nima sentada en el piso frente a él, tranquila, con una tira en la mano.

### Micro-misión R01-N06-P2 · Uno solo, por su número

```meta
lugar: El nicho de las cien luces
personajes: Nima, Rulo
criatura: dragon
carta: Uno por su id | partir la ruta con split('/') · Number(id) · si find no lo encuentra, 404
recompensa: xp 15, monedas 3
```

#### Escena
—¿El farol 2? ¡Perfecto! ¿El farol 99? ¡Perfec…! —El Contestador se frena solo. Mira a Nima. —No… no está, ¿no?

#### Gheco sugiere
Fase 2. La ruta ya viene partida:

```javascript
const [, recurso, id] = req.url.split('/');
```

Eso toma las partes por su lugar: la primera (vacía) se saltea, la segunda se llama `recurso` y la tercera, `id`. De `/faroles` quedan `recurso = 'faroles'` e `id` sin nada. De `/faroles/2`, `id = '2'`, que es **texto**.

`find` devuelve el primero que cumple, o `undefined` si no hay ninguno.

#### Desafío
Si piden `GET` de **un** farol: si está, 200 con el farol; si no está, 404 con el error `No existe ese farol`.

#### Pasos
1. Donde está el comentario, buscalo: `const farol = faroles.find((f) => f.id === Number(id));`.
2. Si no está: `if (!farol) return contestar(res, 404, { error: 'No existe ese farol' });`.
3. Si está: `return contestar(res, 200, farol);`.
4. Tocá **Ejecutar**.

#### Archivos
herramientas.js
```javascript
export function contestar(res, codigo, datos) {
  res.statusCode = codigo;
  res.setHeader('Content-Type', 'application/json');
  res.end(datos === undefined ? '' : JSON.stringify(datos));
}
```

#### Pedidos
```http
### Está
GET http://localhost:3000/faroles/2

### No está
GET http://localhost:3000/faroles/99

### La lista sigue andando
GET http://localhost:3000/faroles
```

#### Código inicial
```javascript
import { createServer } from 'node:http';
import { contestar } from './herramientas.js';

const faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

const servidor = createServer((req, res) => {
  const [, recurso, id] = req.url.split('/');
  if (recurso !== 'faroles') return contestar(res, 404, { error: 'Eso no existe' });

  if (req.method === 'GET' && id) {
    // Buscá el farol: 200 si está, 404 si no
  }
  if (req.method === 'GET') return contestar(res, 200, faroles);

  contestar(res, 404, { error: 'Eso no existe' });
});

servidor.listen(3000);
```

#### Salida esperada
```
→ GET /faroles/2
← 200 OK
{ "id": 2, "calle": "sur" }

→ GET /faroles/99
← 404 Not Found
{ "error": "No existe ese farol" }

→ GET /faroles
← 200 OK
[{ "id": 1, "calle": "norte" }, { "id": 2, "calle": "sur" }]
```

#### Solución
```javascript
import { createServer } from 'node:http';
import { contestar } from './herramientas.js';

const faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

const servidor = createServer((req, res) => {
  const [, recurso, id] = req.url.split('/');
  if (recurso !== 'faroles') return contestar(res, 404, { error: 'Eso no existe' });

  if (req.method === 'GET' && id) {
    const farol = faroles.find((f) => f.id === Number(id));
    if (!farol) return contestar(res, 404, { error: 'No existe ese farol' });
    return contestar(res, 200, farol);
  }
  if (req.method === 'GET') return contestar(res, 200, faroles);

  contestar(res, 404, { error: 'Eso no existe' });
});

servidor.listen(3000);
```

#### Al superarla
Un manojo de cables se suelta del Contestador y cae al piso. Rulo lo enrolla rápido y se lo lleva: es un pasillo entero que vuelve a tener luz.

#### Imagen
- El Contestador, un poco más chico, revisa una lista con un dedo de alambre.
- Rulo enrolla cables caídos; al fondo, un pasillo recién iluminado.

### Micro-misión R01-N06-P3 · El paquete vacío

```meta
lugar: El nicho de las cien luces
personajes: Nima, Telma, Gheco
criatura: dragon
carta: Crear bien | leer el cuerpo · revisar: 400 · guardar · 201 con lo creado
recompensa: xp 15, monedas 4
```

#### Escena
Llega un paquete para anotar. El Contestador lo sacude: no suena a nada. Antes lo habría guardado igual. Ahora lo apoya con cuidado en el mostrador y pregunta: —¿Y la calle?

#### Gheco sugiere
Fase 3: crear. El orden es siempre el mismo:

1. **leer** lo que mandaron (`await leerCuerpo(req)`, por eso la función es `async`);
2. **revisar**: si falta algo, 400 y afuera;
3. **guardar**: `lista.push(nuevo)` lo agrega al final;
4. **contestar** 201 con lo que quedó guardado.

El número nuevo lo pone el **servidor**, no quien pide: acá es `faroles.length + 1`.

#### Desafío
Con `POST`: si falta `calle`, 400 con el error `Falta la calle`. Si está, creá el farol con su `id` y su `calle`, guardalo y contestá 201.

#### Pasos
1. Donde está el comentario: `const datos = await leerCuerpo(req);`.
2. `if (!datos.calle) return contestar(res, 400, { error: 'Falta la calle' });`.
3. `const nuevo = { id: faroles.length + 1, calle: datos.calle };` y después `faroles.push(nuevo);`.
4. `return contestar(res, 201, nuevo);`. Tocá **Ejecutar**: en la lista tiene que haber tres.

#### Archivos
herramientas.js
```javascript
export function contestar(res, codigo, datos) {
  res.statusCode = codigo;
  res.setHeader('Content-Type', 'application/json');
  res.end(datos === undefined ? '' : JSON.stringify(datos));
}

export async function leerCuerpo(req) {
  let texto = '';
  for await (const parte of req) texto += parte;
  return texto ? JSON.parse(texto) : {};
}
```

#### Pedidos
```http
### Uno como corresponde
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "este" }

### El paquete vacío
POST http://localhost:3000/faroles
Content-Type: application/json

{ }

### ¿Cuántos quedaron?
GET http://localhost:3000/faroles
```

#### Código inicial
```javascript
import { createServer } from 'node:http';
import { contestar, leerCuerpo } from './herramientas.js';

const faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

const servidor = createServer(async (req, res) => {
  const [, recurso, id] = req.url.split('/');
  if (recurso !== 'faroles') return contestar(res, 404, { error: 'Eso no existe' });

  if (req.method === 'GET' && id) {
    const farol = faroles.find((f) => f.id === Number(id));
    if (!farol) return contestar(res, 404, { error: 'No existe ese farol' });
    return contestar(res, 200, farol);
  }
  if (req.method === 'GET') return contestar(res, 200, faroles);

  if (req.method === 'POST') {
    // Leer, revisar, guardar y contestar
  }

  contestar(res, 404, { error: 'Eso no existe' });
});

servidor.listen(3000);
```

#### Salida esperada
```
→ POST /faroles
← 201 Created
{ "id": 3, "calle": "este" }

→ POST /faroles
← 400 Bad Request
{ "error": "Falta la calle" }

→ GET /faroles
← 200 OK
[{ "id": 1, "calle": "norte" }, { "id": 2, "calle": "sur" }, { "id": 3, "calle": "este" }]
```

#### Solución
```javascript
import { createServer } from 'node:http';
import { contestar, leerCuerpo } from './herramientas.js';

const faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

const servidor = createServer(async (req, res) => {
  const [, recurso, id] = req.url.split('/');
  if (recurso !== 'faroles') return contestar(res, 404, { error: 'Eso no existe' });

  if (req.method === 'GET' && id) {
    const farol = faroles.find((f) => f.id === Number(id));
    if (!farol) return contestar(res, 404, { error: 'No existe ese farol' });
    return contestar(res, 200, farol);
  }
  if (req.method === 'GET') return contestar(res, 200, faroles);

  if (req.method === 'POST') {
    const datos = await leerCuerpo(req);
    if (!datos.calle) return contestar(res, 400, { error: 'Falta la calle' });
    const nuevo = { id: faroles.length + 1, calle: datos.calle };
    faroles.push(nuevo);
    return contestar(res, 201, nuevo);
  }

  contestar(res, 404, { error: 'Eso no existe' });
});

servidor.listen(3000);
```

#### Al superarla
El paquete vacío vuelve con una nota amable. El otro queda anotado con su número. —¡Creado! —dice el Contestador, y prueba la palabra de nuevo—. **Creado.** Es más linda que «perfecto».

#### Imagen
- El Contestador, más chico todavía, sostiene un paquetito abierto y vacío y otro con un farol adentro.
- Telma le alcanza un sello de bronce; Gheco aplaude.

### Micro-misión R01-N06-P4 · Aprender a decir que no

```meta
lugar: El nicho de las cien luces
personajes: Nima, Telma, Rulo, Gheco
criatura: dragon
carta: Borrar y el 405 | DELETE: 404 si no está, 204 si se borró · otro verbo: 405, y Allow dice cuáles sí
recompensa: xp 30, oro 20
item: Bracito del Contestador
```

#### Escena
Queda la última luz verde, la primera que le pusieron. El Contestador la abraza. —Si contesto otra cosa —dice, muy chiquito—, ¿me van a seguir llamando?

Telma apoya un brazo en la caja gris. —Te van a llamar **más**.

#### Gheco sugiere
Fase 4, la última. Faltan dos cosas.

**Borrar.** Para saber en qué lugar de la lista está se usa **`findIndex`**, que devuelve la posición, o **-1** si no está. Y **`splice(posicion, 1)`** saca uno desde ese lugar.

**Los verbos que no van.** Ya sabés que `/faroles` existe. Si llega un verbo que no atendés, no es un 404: es un **405** (*Method Not Allowed*), con la cabecera **`Allow`** (permite), que dice cuáles sí.

Otra cosa que cambió: `proximo++` usa el número y le suma uno. Así, aunque borres un farol, **nunca se repite** un `id`.

#### Desafío
Con `DELETE`: 404 si no está, y 204 si se borró. Y que todo lo demás dé 405.

#### Pasos
1. En el `if` de `DELETE`: `const lugar = faroles.findIndex((f) => f.id === Number(id));`.
2. `if (lugar === -1) return contestar(res, 404, { error: 'No existe ese farol' });`.
3. `faroles.splice(lugar, 1);` y después `return contestar(res, 204);`.
4. En el último renglón, cambiá `200` por `405` y `{ mensaje: 'Todo perfecto' }` por `{ error: 'Ese verbo no va' }`.
5. Tocá **Ejecutar**: son cinco pedidos, con cinco números.

#### Archivos
herramientas.js
```javascript
export function contestar(res, codigo, datos) {
  res.statusCode = codigo;
  res.setHeader('Content-Type', 'application/json');
  res.end(datos === undefined ? '' : JSON.stringify(datos));
}

export async function leerCuerpo(req) {
  let texto = '';
  for await (const parte of req) texto += parte;
  return texto ? JSON.parse(texto) : {};
}
```

#### Pedidos
```http
### Borrar el 1
DELETE http://localhost:3000/faroles/1

### Borrarlo otra vez
DELETE http://localhost:3000/faroles/1

### Un verbo que no va
# @cabeceras Allow
PUT http://localhost:3000/faroles/2

### Uno nuevo
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "oeste" }

### Cómo quedó todo
GET http://localhost:3000/faroles
```

#### Código inicial
```javascript
import { createServer } from 'node:http';
import { contestar, leerCuerpo } from './herramientas.js';

const faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];
let proximo = 3;

const servidor = createServer(async (req, res) => {
  const [, recurso, id] = req.url.split('/');
  if (recurso !== 'faroles') return contestar(res, 404, { error: 'Eso no existe' });

  if (req.method === 'GET' && id) {
    const farol = faroles.find((f) => f.id === Number(id));
    if (!farol) return contestar(res, 404, { error: 'No existe ese farol' });
    return contestar(res, 200, farol);
  }
  if (req.method === 'GET') return contestar(res, 200, faroles);

  if (req.method === 'POST') {
    const datos = await leerCuerpo(req);
    if (!datos.calle) return contestar(res, 400, { error: 'Falta la calle' });
    const nuevo = { id: proximo++, calle: datos.calle };
    faroles.push(nuevo);
    return contestar(res, 201, nuevo);
  }

  if (req.method === 'DELETE') {
    // ¿En qué lugar está? 404 si no está; si está, sacalo y 204
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  contestar(res, 200, { mensaje: 'Todo perfecto' });
});

servidor.listen(3000);
```

#### Salida esperada
```
→ DELETE /faroles/1
← 204 No Content

→ DELETE /faroles/1
← 404 Not Found
{ "error": "No existe ese farol" }

→ PUT /faroles/2
← 405 Method Not Allowed
Allow: GET, POST, DELETE
{ "error": "Ese verbo no va" }

→ POST /faroles
← 201 Created
{ "id": 3, "calle": "oeste" }

→ GET /faroles
← 200 OK
[{ "id": 2, "calle": "sur" }, { "id": 3, "calle": "oeste" }]
```

#### Solución
```javascript
import { createServer } from 'node:http';
import { contestar, leerCuerpo } from './herramientas.js';

const faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];
let proximo = 3;

const servidor = createServer(async (req, res) => {
  const [, recurso, id] = req.url.split('/');
  if (recurso !== 'faroles') return contestar(res, 404, { error: 'Eso no existe' });

  if (req.method === 'GET' && id) {
    const farol = faroles.find((f) => f.id === Number(id));
    if (!farol) return contestar(res, 404, { error: 'No existe ese farol' });
    return contestar(res, 200, farol);
  }
  if (req.method === 'GET') return contestar(res, 200, faroles);

  if (req.method === 'POST') {
    const datos = await leerCuerpo(req);
    if (!datos.calle) return contestar(res, 400, { error: 'Falta la calle' });
    const nuevo = { id: proximo++, calle: datos.calle };
    faroles.push(nuevo);
    return contestar(res, 201, nuevo);
  }

  if (req.method === 'DELETE') {
    const lugar = faroles.findIndex((f) => f.id === Number(id));
    if (lugar === -1) return contestar(res, 404, { error: 'No existe ese farol' });
    faroles.splice(lugar, 1);
    return contestar(res, 204);
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  contestar(res, 405, { error: 'Ese verbo no va' });
});

servidor.listen(3000);
```

#### Al superarla
La última luz verde se apaga. Por un segundo no hay nada. Después, en la caja gris, se prende una **de cada color**.

El Contestador mide ahora lo que un velador. Atiende una línea: —Cuatrocientos cuatro —dice, con todo respeto—. Pero, si quiere, le digo cuáles sí hay.

Uno por uno, los pasillos vuelven a encenderse, hasta la calle del este. {mentor} se suena la nariz con tres pañuelos a la vez. —Ahora hay que hacerlo **para cuatro mil faroles** —dice—. Escribiendo todo esto a mano, no terminamos más.

Del fondo del pasillo llega un ruido de rieles. Algo grande viene. Rulo lee el cartel del vagón: *Express*.

#### Imagen
- El Contestador, ahora del tamaño de un velador, simpático, con varias lucecitas de colores, atiende un cable sobre el escritorio.
- La Central encendida: pasillos y pasillos de luz verde y ámbar.
- Nima, Telma y Rulo lo miran contentos; al fondo se asoma la trompa de un tren de bronce.
