# RAMA R06 · El último vagón: probar y publicar

```meta
tipo: tronco
posicion: 6
```

Escribir pruebas que revisan la API solas, prepararla para salir de tu compu y conectarla con una página.

## R06-N01 · El banco de pruebas

```meta
tipo: tema
padre: R05-N07
precio: 10
criatura: ogro
temas: node.pruebas
usa: node.express, node.basico, js.fetch
```

### Crónica

La Central anda. Todo contesta, las puertas se abren y se cierran cuando deben. Nima camina por los pasillos sin tocar nada, casi sin respirar.

—¿Qué hacés? —pregunta {mentor}.

—No quiero romperla.

—Entonces no vas a poder **mejorarla** nunca. —{mentor} abre un cuarto lleno de maniquíes de madera, cada uno con un cable en la mano—. Estos llaman todas las noches. Preguntan siempre lo mismo y saben qué les tienen que contestar. Si un día les contestan otra cosa, gritan.

Uno de los maniquíes levanta la cabeza. Tiene pintada una cara amable.

—Así dormís tranquila —dice {mentor}—. Y cambiás lo que quieras.

### Objetivos

- Entender qué es una **prueba automática** y para qué sirve.
- Escribir pruebas con **`node:test`** y **`node:assert`**, que vienen con Node.
- Probar una API entera, con pedidos de verdad.
- Elegir **qué** probar: también lo que tiene que salir mal.

### Antes de empezar

- R02 (Express), R04 (validar) y R05 (guardias).

### Explicación

#### Qué es una prueba
Es un programita que usa tu código y revisa que el resultado sea el esperado. Tiene un nombre, y al ejecutarla dice ✔ o ✖:

```javascript
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sumar } from './sumar.js';

test('suma dos números', () => {
  assert.equal(sumar(2, 3), 5);
});
```

- **`test(nombre, función)`** define una prueba.
- **`assert`** (asegurar) compara: si no es lo que tiene que ser, lanza un error y la prueba falla.

| | Revisa |
|---|---|
| `assert.equal(a, b)` | que dos valores simples sean iguales |
| `assert.deepEqual(a, b)` | que dos objetos o listas tengan lo mismo adentro |
| `assert.ok(a)` | que sea verdadero |

Primero va lo que **salió** y después lo que **esperabas**.

En tu compu, los archivos se llaman `algo.test.js` y se corren todos juntos con `node --test`.

#### Probar la API
Para probar una API hace falta tenerla encendida. Por eso conviene separar dos archivos:

- **`app.js`** arma la aplicación y la **exporta**, sin `listen`;
- **`index.js`** la importa y la enciende.

Así la prueba la enciende por su cuenta. El puerto **0** quiere decir «el primero que esté libre», para no chocar con nada:

```javascript
let servidor, url;
before(async () => {                     // antes de todas las pruebas
  servidor = app.listen(0);
  await new Promise((listo) => servidor.once('listening', listo)); // espera que encienda
  url = `http://localhost:${servidor.address().port}`;
});
after(() => servidor.close());           // al final, lo apaga
```

Después, pedidos comunes con **`fetch`**, como en la Feria.

#### Qué probar
Lo que tiene que salir bien es lo fácil. Los problemas están en lo otro:

- datos que faltan, vacíos, negativos o con letras: **400**;
- algo que no existe: **404**;
- sin pase: **401**; con un pase que no alcanza: **403**;
- los **bordes**: si el máximo es 100, probá 100 y 101.

Cada vez que aparece un error de verdad, se escribe primero la prueba que lo muestra y después se arregla. Así no vuelve.

### Código de ejemplo

`index.js`

```javascript
// En tu compu este archivo se llama app.test.js y se corre con: node --test
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { app } from './app.js';

let servidor, url;
before(async () => {
  servidor = app.listen(0);
  await new Promise((listo) => servidor.once('listening', listo));
  url = `http://localhost:${servidor.address().port}`;
});
after(() => servidor.close());

test('GET /faroles/1 trae el farol', async () => {
  const respuesta = await fetch(`${url}/faroles/1`);
  assert.equal(respuesta.status, 200);
  assert.deepEqual(await respuesta.json(), { id: 1, calle: 'norte' });
});

test('uno que no existe da 404', async () => {
  const respuesta = await fetch(`${url}/faroles/99`);
  assert.equal(respuesta.status, 404);
});
```

`app.js`

```javascript
import express from 'express';

export const app = express();
const faroles = [{ id: 1, calle: 'norte' }];

app.get('/faroles/:id', (req, res) => {
  const farol = faroles.find((f) => f.id === Number(req.params.id));
  if (!farol) return res.status(404).json({ error: 'No existe ese farol' });
  res.json(farol);
});
```

### Salida esperada

```
✔ GET /faroles/1 trae el farol
✔ uno que no existe da 404

ℹ tests 2
ℹ pass 2
ℹ fail 0
```

### ¿Para qué sirve?

En un trabajo, antes de aceptar un cambio se corren **todas** las pruebas, solas, en otra compu. Si una falla, el cambio no entra. Es lo que permite que veinte personas toquen el mismo proyecto.

### Errores habituales

**Ogro: la prueba pasa siempre.** Falta el `await`, o no tiene ningún `assert`. Rompé el código a propósito: si no grita, no sirve.

**Troll: `node --test` no termina nunca.** El servidor quedó encendido: falta `servidor.close()` en el `after`.

**Goblin: `equal` con dos objetos.** Dice que son distintos aunque se vean iguales. Para lo de adentro, `deepEqual`.

**Troll: `EADDRINUSE`.** El puerto ya está ocupado. Usá el 0.

**Troll: una prueba depende de otra.** Si la primera falla, caen todas. Que cada una prepare lo suyo.

### Prueba del sello

1. ¿Qué hace `assert` cuando algo no coincide?
2. ¿Por qué se separa `app.js` de `index.js`?
3. ¿Qué es el puerto 0?
4. Si el máximo es 100, ¿qué dos valores conviene probar?
5. ¿Cómo sabés que una prueba sirve?

### Referencias

- [El módulo de pruebas de Node](https://nodejs.org/api/test.html) · en inglés
- [assert](https://nodejs.org/api/assert.html) · en inglés

### Micro-misión R06-N01-P1 · El primer maniquí

```meta
lugar: El cuarto de los maniquíes
personajes: Nima, Telma
carta: Una prueba | test('nombre', () => { … }) · assert.equal(lo que salió, lo que esperabas) · ✔ o ✖
recompensa: xp 10, oro 10
```

#### Escena
Telma le da a Nima un maniquí sin pintar. —Enseñale **una** pregunta —dice—. Y la respuesta. Nada más. Son de madera.

#### Gheco sugiere
Una **prueba** es un programa chiquito que revisa a otro. Node trae todo lo necesario. Con **`test`** se define: un nombre y una función. Adentro, **`assert.equal`** («asegurate de que sean iguales») compara dos cosas:

```javascript
test('el doble de 4 es 8', () => {
  assert.equal(doble(4), 8);
});
```

Primero va lo que da tu código; después, lo que tenía que dar. Si coinciden, ✔. Si no, ✖, y te muestra los dos.

Abajo salen las cuentas: `pass` son las que pasaron y `fail`, las que fallaron.

Esta vez el archivo es una prueba: `faroles.test.js`. La función que se prueba, `encendidos`, cuenta los faroles con luz.

#### Desafío
Asegurate de que, en esa lista, los encendidos sean 2.

#### Pasos
1. Adentro de la prueba, cambiá el renglón `assert.ok(false, …)`, que falla siempre, por `assert.equal(encendidos(lista), 2);`.
2. Tocá **Ejecutar**: ✔.
3. Probá con un 3, para verla gritar. Después volvé al 2.

#### Archivo
faroles.test.js

#### Archivos
faroles.js
```javascript
export const encendidos = (lista) => lista.filter((f) => f.potencia > 0).length;
```

#### Código inicial
```javascript
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { encendidos } from './faroles.js';

const lista = [{ potencia: 40 }, { potencia: 0 }, { potencia: 80 }];

test('cuenta solo los encendidos', () => {
  assert.ok(false, 'Esta prueba todavía no revisa nada');
});
```

#### Salida esperada
```
✔ cuenta solo los encendidos

ℹ tests 1
ℹ pass 1
ℹ fail 0
```

#### Solución
```javascript
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { encendidos } from './faroles.js';

const lista = [{ potencia: 40 }, { potencia: 0 }, { potencia: 80 }];

test('cuenta solo los encendidos', () => {
  assert.equal(encendidos(lista), 2);
});
```

#### Al superarla
El maniquí levanta el cable, pregunta, escucha y asiente. Nima le pinta una sonrisa. Torcida. Telma la aprueba.

#### Imagen
- Un cuarto de cobre con una hilera de maniquíes de madera, cada uno con un cable en la mano.
- Nima le pinta una sonrisa a uno con un pincel finito, sacando la lengua.

### Micro-misión R06-N01-P2 · El que grita

```meta
lugar: El cuarto de los maniquíes
personajes: Nima, Rulo, Gheco
criatura: ogro
carta: Arreglar con una prueba | la prueba en rojo muestra el error · se arregla el código, no la prueba · los bordes: 100 y 101
recompensa: xp 10, oro 10
```

#### Escena
A las tres de la mañana, un maniquí **grita**. Rulo sale disparado de la cama con una sola zapatilla. —¿Qué pasó? ¿Se incendia? —No —dice Nima, leyendo el cartelito—. Cien faroles no entran. Y tendrían que entrar.

#### Gheco sugiere
Una prueba en ✖ es una buena noticia: te dice qué está mal **antes** de que lo encuentre otro. Te muestra el nombre, lo que esperaba y lo que llegó.

Los errores se esconden en los **bordes**, justo donde termina lo permitido. Si el máximo es 100, hay que probar el 100 (entra) y el 101 (no entra).

`<` es «menor». `<=` es «menor **o igual**».

Se arregla el **código**. La prueba dice lo que tiene que pasar, y no se toca.

#### Desafío
Que la potencia 100 sea válida.

#### Pasos
1. Tocá **Ejecutar** y leé cuál falla.
2. En `potencia.js`, cambiá `< 100` por `<= 100`.
3. Tocá **Ejecutar**: las tres en ✔.

#### Archivo
potencia.js

#### Archivos
index.js
```javascript
// Las pruebas
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sirve } from './potencia.js';

test('40 sirve', () => assert.equal(sirve(40), true));
test('100 es el máximo, y sirve', () => assert.equal(sirve(100), true));
test('101 no sirve', () => assert.equal(sirve(101), false));
```

#### Código inicial
```javascript
export const sirve = (potencia) => Number.isInteger(potencia) && potencia >= 0 && potencia < 100;
```

#### Salida esperada
```
✔ 40 sirve
✔ 100 es el máximo, y sirve
✔ 101 no sirve

ℹ tests 3
ℹ pass 3
ℹ fail 0
```

#### Solución
```javascript
export const sirve = (potencia) => Number.isInteger(potencia) && potencia >= 0 && potencia <= 100;
```

#### Al superarla
El maniquí se calla, satisfecho. Rulo vuelve a la cama. A los diez minutos baja: se había puesto la zapatilla de Nima.

#### Imagen
- De noche, un maniquí con la boca abierta y una luz roja; el resto duerme.
- Rulo llega en pijama, con una sola zapatilla y un balde de agua; Nima lee un cartelito con una vela.

### Micro-misión R06-N01-P3 · Llamar de verdad

```meta
lugar: El cuarto de los maniquíes
personajes: Nima, El Contestador
carta: Probar la API | const respuesta = await fetch(url) · assert.equal(respuesta.status, 404) · la función de la prueba, async
recompensa: xp 15, monedas 3
```

#### Escena
Nima le enseña a un maniquí a llamar a la Central. —Central, buenas noches —atiende el Contestador. El maniquí pregunta por el farol 99. El Contestador, nervioso, sabe que es **un examen**.

#### Gheco sugiere
Una API se prueba pidiéndole cosas, con **`fetch`**, que hace un pedido y espera la respuesta. Como tarda, la función de la prueba es `async` y se usa `await`:

```javascript
test('hay panes', async () => {
  const respuesta = await fetch(`${url}/panes`);
  assert.equal(respuesta.status, 200);
});
```

`respuesta.status` es el número.

De encender y apagar el servidor se ocupan **`before`** (antes) y **`after`** (después), que ya están escritos. La `url` también.

Si te da curiosidad el `before`: `listen(0)` pide un puerto libre cualquiera, el `new Promise` espera el aviso de que ya está escuchando, y `close()` lo apaga.

#### Desafío
Escribí la segunda prueba: el farol 99 da 404.

#### Pasos
1. Adentro de la segunda prueba, borrá el renglón `assert.ok(false, …)`, que falla siempre, y escribí: ``const respuesta = await fetch(`${url}/faroles/99`);``, con comillas invertidas.
2. `assert.equal(respuesta.status, 404);`.
3. Tocá **Ejecutar**.

#### Archivo
app.test.js

#### Archivos
app.js
```javascript
import express from 'express';

export const app = express();
const faroles = [{ id: 1, calle: 'norte' }];

app.get('/faroles/:id', (req, res) => {
  const farol = faroles.find((f) => f.id === Number(req.params.id));
  if (!farol) return res.status(404).json({ error: 'No existe ese farol' });
  res.json(farol);
});
```

#### Código inicial
```javascript
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { app } from './app.js';

let servidor, url;
before(async () => {
  servidor = app.listen(0); // 0: el primer puerto libre
  await new Promise((listo) => servidor.once('listening', listo));
  url = `http://localhost:${servidor.address().port}`;
});
after(() => servidor.close());

test('el farol 1 está', async () => {
  const respuesta = await fetch(`${url}/faroles/1`);
  assert.equal(respuesta.status, 200);
});

test('el farol 99 no existe: 404', async () => {
  assert.ok(false, 'Falta escribir esta prueba');
});
```

#### Salida esperada
```
✔ el farol 1 está
✔ el farol 99 no existe: 404

ℹ tests 2
ℹ pass 2
ℹ fail 0
```

#### Solución
```javascript
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { app } from './app.js';

let servidor, url;
before(async () => {
  servidor = app.listen(0); // 0: el primer puerto libre
  await new Promise((listo) => servidor.once('listening', listo));
  url = `http://localhost:${servidor.address().port}`;
});
after(() => servidor.close());

test('el farol 1 está', async () => {
  const respuesta = await fetch(`${url}/faroles/1`);
  assert.equal(respuesta.status, 200);
});

test('el farol 99 no existe: 404', async () => {
  const respuesta = await fetch(`${url}/faroles/99`);
  assert.equal(respuesta.status, 404);
});
```

#### Al superarla
—¡Cuatro cero cuatro! —dice el Contestador, de un tirón. El maniquí asiente. El Contestador cuelga y se abanica con un bracito—. Estudié **toda la semana**.

#### Imagen
- Un maniquí con un cable en la oreja; del otro lado, el Contestador transpira tornillitos.
- Nima, en el medio, sostiene una planilla con dos casilleros.

### Micro-misión R06-N01-P4 · Lo que tiene que salir mal

```meta
lugar: El cuarto de los maniquíes
personajes: Nima, Doblefondo, Nicanora
criatura: goblin
carta: Los casos feos | una lista de datos malos y un for: para cada uno, 400
recompensa: xp 15, monedas 3
```

#### Escena
—Yo les enseño a esos —se ofrece Doblefondo, remangándose—. Ustedes prueban con faroles **buenos**. ¿Quién manda faroles buenos? —Y saca una lista de once metros, escrita en letra chiquita.

#### Gheco sugiere
Probar cinco datos malos no es escribir cinco pruebas iguales. Se arma una **lista** y se recorre con `for`: adentro se define una prueba para cada dato.

Para mandar un POST con `fetch`, va un segundo dato con el verbo (`method`), las cabeceras (`headers`) y el cuerpo (`body`). **`JSON.stringify`** convierte el objeto en texto. Eso ya está escrito, en `crear`.

```javascript
for (const gusto of ['', 7, null]) {
  test(`el gusto ${JSON.stringify(gusto)} no sirve`, async () => { … });
}
```

#### Desafío
Completá la lista `malos` con cuatro potencias que no sirven: `-1`, `101`, `'mucha'` y `null`, en ese orden.

#### Pasos
1. Entre los corchetes: `-1, 101, 'mucha', null`.
2. Tocá **Ejecutar**: cinco pruebas. Todas en ✔ quiere decir que la API las rechazó.

#### Archivo
app.test.js

#### Archivos
app.js
```javascript
import express from 'express';
import { body } from 'express-validator';
import { revisar } from './revisar.js';

export const app = express();
app.use(express.json());

const regla = body('potencia').isInt({ min: 0, max: 100 }).withMessage('La potencia es un entero de 0 a 100');

app.post('/faroles', regla, revisar, (req, res) => res.status(201).json({ potencia: req.body.potencia }));
```

revisar.js
```javascript
import { validationResult } from 'express-validator';

// Si alguna regla anotó un error, corta con 400 y los cuenta todos juntos
export function revisar(req, res, next) {
  const errores = validationResult(req);
  if (errores.isEmpty()) return next();
  res.status(400).json({ errores: errores.array().map((e) => ({ campo: e.path, mensaje: e.msg })) });
}
```

#### Código inicial
```javascript
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { app } from './app.js';

let servidor, url;
before(async () => {
  servidor = app.listen(0);
  await new Promise((listo) => servidor.once('listening', listo));
  url = `http://localhost:${servidor.address().port}`;
});
after(() => servidor.close());

const crear = (farol) => fetch(`${url}/faroles`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(farol),
});

test('la potencia 100 sirve', async () => {
  assert.equal((await crear({ potencia: 100 })).status, 201);
});

const malos = [];
for (const potencia of malos) {
  test(`la potencia ${JSON.stringify(potencia)} no sirve: 400`, async () => {
    assert.equal((await crear({ potencia })).status, 400);
  });
}
```

#### Salida esperada
```
✔ la potencia 100 sirve
✔ la potencia -1 no sirve: 400
✔ la potencia 101 no sirve: 400
✔ la potencia "mucha" no sirve: 400
✔ la potencia null no sirve: 400

ℹ tests 5
ℹ pass 5
ℹ fail 0
```

#### Solución
```javascript
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { app } from './app.js';

let servidor, url;
before(async () => {
  servidor = app.listen(0);
  await new Promise((listo) => servidor.once('listening', listo));
  url = `http://localhost:${servidor.address().port}`;
});
after(() => servidor.close());

const crear = (farol) => fetch(`${url}/faroles`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(farol),
});

test('la potencia 100 sirve', async () => {
  assert.equal((await crear({ potencia: 100 })).status, 201);
});

const malos = [-1, 101, 'mucha', null];
for (const potencia of malos) {
  test(`la potencia ${JSON.stringify(potencia)} no sirve: 400`, async () => {
    assert.equal((await crear({ potencia })).status, 400);
  });
}
```

#### Al superarla
—Me falta la **potencia con moño** —dice Doblefondo, decepcionado. —Esa la pruebo yo —dice Nicanora.

#### Imagen
- Doblefondo, remangado, desenrolla una lista larguísima que cruza todo el cuarto.
- Cinco maniquíes en fila, cada uno con un cartel raro; Nicanora los huele uno por uno.

### Micro-misión R06-N01-P5 · Los porteros, a prueba

```meta
lugar: El cuarto de los maniquíes
personajes: Nima, Quién, Podés, Evaristo
criatura: ogro
carta: Probar los guardias | sin pase: 401 · con pase de otro rol: 403 · la cabecera: { headers: { Authorization: `Bearer ${pase}` } }
recompensa: xp 15, monedas 4
```

#### Escena
Evaristo, con su tarjeta nueva en el pecho, levanta la mano. —Yo podría… intentar entrar —ofrece—. Todas las noches. Digo, para **probar**. —Los porteros se miran. Es la mejor idea que escucharon en años.

#### Gheco sugiere
Un guardia que falta no da ningún error: la ruta anda **de más**. Por eso las pruebas más valiosas son las que intentan entrar sin permiso.

Para mandar un pase con `fetch` se agrega la cabecera:

```javascript
await fetch(`${url}/panes`, { headers: { Authorization: `Bearer ${pase}` } });
```

El pase de Evaristo se firma ahí mismo, con `jwt.sign`: es un usuario común. La ruta `/tablero` es solo para administradores.

#### Desafío
Corregí los dos números que se esperan: sin pase, y con el pase de Evaristo.

#### Pasos
1. Tocá **Ejecutar**: las pruebas esperan 200, y no llega. ¿Quién está mal, la API o las pruebas?
2. En la primera, cambiá `200` por `401`. En la segunda, por `403`.
3. Tocá **Ejecutar**.

#### Archivo
app.test.js

#### Archivos
app.js
```javascript
import express from 'express';
import { conPase, soloAdmin } from './guardias.js';

export const app = express();

app.get('/tablero', conPase, soloAdmin, (req, res) => res.json({ palanca: 'roja' }));
```

guardias.js
```javascript
import jwt from 'jsonwebtoken';

// La primera puerta: ¿quién sos? Si no se sabe, 401
export function conPase(req, res, next) {
  const [tipo, token] = (req.headers.authorization ?? '').split(' ');
  if (tipo !== 'Bearer' || !token) return res.status(401).json({ error: 'Falta el pase' });
  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'El pase no sirve' });
  }
}

// La segunda: ¿y podés? Si no, 403
export function soloAdmin(req, res, next) {
  if (!req.usuario.esAdmin) return res.status(403).json({ error: 'Solo para administradores' });
  next();
}
```

.env
```
JWT_SECRET=un-texto-largo-y-al-azar-que-nadie-mas-sabe
```

#### Código inicial
```javascript
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { app } from './app.js';

let servidor, url;
before(async () => {
  servidor = app.listen(0);
  await new Promise((listo) => servidor.once('listening', listo));
  url = `http://localhost:${servidor.address().port}`;
});
after(() => servidor.close());

const anselmo = jwt.sign({ userId: 4, esAdmin: false }, process.env.JWT_SECRET);
const telma = jwt.sign({ userId: 1, esAdmin: true }, process.env.JWT_SECRET);
const entrar = (pase) => fetch(`${url}/tablero`, { headers: pase ? { Authorization: `Bearer ${pase}` } : {} });

test('sin pase', async () => {
  assert.equal((await entrar()).status, 200);
});

test('Evaristo, que no es administrador', async () => {
  assert.equal((await entrar(anselmo)).status, 200);
});

test('Telma, que sí', async () => {
  assert.equal((await entrar(telma)).status, 200);
});
```

#### Salida esperada
```
✔ sin pase
✔ Evaristo, que no es administrador
✔ Telma, que sí

ℹ tests 3
ℹ pass 3
ℹ fail 0
```

#### Solución
```javascript
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { app } from './app.js';

let servidor, url;
before(async () => {
  servidor = app.listen(0);
  await new Promise((listo) => servidor.once('listening', listo));
  url = `http://localhost:${servidor.address().port}`;
});
after(() => servidor.close());

const anselmo = jwt.sign({ userId: 4, esAdmin: false }, process.env.JWT_SECRET);
const telma = jwt.sign({ userId: 1, esAdmin: true }, process.env.JWT_SECRET);
const entrar = (pase) => fetch(`${url}/tablero`, { headers: pase ? { Authorization: `Bearer ${pase}` } : {} });

test('sin pase', async () => {
  assert.equal((await entrar()).status, 401);
});

test('Evaristo, que no es administrador', async () => {
  assert.equal((await entrar(anselmo)).status, 403);
});

test('Telma, que sí', async () => {
  assert.equal((await entrar(telma)).status, 200);
});
```

#### Al superarla
Evaristo se cuelga un cartelito: **Probador de puertas**. Lo escribió él, con tinta verde. La letra es horrible. Está orgullosísimo.

#### Imagen
- Evaristo, con chaleco verde y un cartelito escrito a mano, empuja una puerta; Podés lo frena con un dedo, y los dos sonríen.
- Nima anota en una planilla; Quién sostiene la lámpara.

## R06-N02 · La valija: lista para salir

```meta
tipo: tema
padre: R06-N01
precio: 10
criatura: esqueleto
temas: node.publicar
usa: node.express, node.defensas, node.basico
```

### Crónica

Quirque abre una puerta que Nima creía que era un armario. Del otro lado hay vías. Vías **nuevas**, que se pierden en lo oscuro.

—Hasta ahora, la Central atendió a la Feria —dice el maquinista—. Hay otras ciudades. Sin luz. Y piden.

—¿Vamos a mudarla?

—A **copiarla**. La misma, en otro lugar. —Saca una valija y la apoya abierta en el andén—. La cuestión, señorita, es qué va adentro de la valija… y qué **no**. Allá el puerto es otro. La clave es otra. Y si algo falla, usted no va a estar para mirar la pantalla.

### Objetivos

- Sacar del código todo lo que **cambia** de un lugar a otro.
- Que el servidor **avise al arrancar** si le falta algo.
- Poner las cabeceras de seguridad con **`helmet`**.
- Saber cómo está sin mirarlo: una ruta de **estado** y un **registro**.

### Antes de empezar

- El `.env` (R00 y R03-N01) y los middlewares (R02-N04).

### Explicación

#### Desarrollo y producción
Tu compu es **desarrollo** (*development*): ahí se prueba y se rompe. **Producción** (*production*) es donde la usa la gente. El código es **el mismo**. Cambia la configuración: el puerto, la base, el secreto, la dirección de la página.

Por eso todo eso va en **variables de entorno**. En tu compu las da el `.env`. En un servidor se cargan en su panel, y el `.env` no se sube nunca.

```javascript
const PUERTO = process.env.PORT ?? 3000;
```

**`PORT`** se llama así en casi todos los servidores: te lo dan ellos.

Conviene subir un **`.env.example`**: los mismos nombres, sin los valores. Es para que quien baje el proyecto sepa qué completar.

#### Que falle temprano
Si falta el secreto de los pases, el servidor arranca igual y se rompe **cuando alguien quiere entrar**. Mejor que ni arranque, y que diga qué falta:

```javascript
const faltan = ['DB_HOST', 'DB_PASS', 'JWT_SECRET'].filter((nombre) => !process.env[nombre]);
if (faltan.length > 0) {
  console.error('Faltan en el .env:', faltan.join(', '));
  process.exit(1); // termina el programa; el 1 avisa que fue por un error
}
```

#### `helmet`: el casco
**helmet** (casco) es un middleware que agrega una docena de cabeceras de seguridad, y saca `X-Powered-By`, la que le cuenta a todo el mundo que usás Express. Es un renglón: `app.use(helmet());`.

#### ¿Estás bien?
Los servidores preguntan cada tanto si tu programa sigue vivo. Para eso se deja una ruta, **`/salud`** (en inglés, `/health`), que contesta 200 si todo anda y **503** (*Service Unavailable*, servicio no disponible) si, por ejemplo, la base no responde.

#### El registro
En producción nadie mira la pantalla, pero lo que se imprime se guarda. Un renglón por pedido alcanza para entender qué pasó: verbo, dirección, código y cuánto tardó.

Lo que **nunca** va en el registro: claves, pases, cuerpos enteros.

### Código de ejemplo

`index.js`

```javascript
import express from 'express';
import helmet from 'helmet';

const faltan = ['JWT_SECRET'].filter((nombre) => !process.env[nombre]);
if (faltan.length > 0) {
  console.error('Faltan en el .env:', faltan.join(', '));
  process.exit(1);
}

const app = express();
app.use(helmet());

// El registro: un renglón cuando termina cada pedido
app.use((req, res, next) => {
  res.on('finish', () => console.log(`${req.method} ${req.originalUrl} ${res.statusCode}`));
  next();
});

app.get('/salud', (req, res) => res.json({ estado: 'bien' }));

const PUERTO = process.env.PORT ?? 3000;
app.listen(PUERTO, () => console.log(`La Central escucha en el puerto ${PUERTO}`));
```

`.env`

```
PORT=8080
JWT_SECRET=un-texto-largo-y-al-azar-que-nadie-mas-sabe
```

`pedidos.http`

```http
### ¿Estás bien?
# @cabeceras X-Powered-By, X-Content-Type-Options
GET http://localhost:8080/salud

### Esto no existe
GET http://localhost:8080/portal
```

### Salida esperada

```
La Central escucha en el puerto 8080

→ GET /salud
GET /salud 200
← 200 OK
X-Powered-By: (no vino)
X-Content-Type-Options: nosniff
{ "estado": "bien" }

→ GET /portal
GET /portal 404
← 404 Not Found
(página HTML) Cannot GET /portal
```

### ¿Para qué sirve?

«En mi compu anda» es la frase más repetida de este oficio. Casi siempre la diferencia está en una de estas cosas: un puerto fijo, un dato que falta o una clave escrita en el código.

**`res.on('finish', …)`** quiere decir: «cuando la respuesta termine de salir, hacé esto». Recién ahí se sabe el código.

### Errores habituales

**Esqueleto: en el servidor no arranca, y en tu compu sí.** Puerto fijo, o falta una variable.

**Ogro: se subió el `.env` a Git.** Borrarlo no alcanza: queda en la historia. Hay que **cambiar** las claves.

**Goblin: `process.env.PORT` es texto.** Para `listen` está bien. Para hacer cuentas, `Number(…)`.

**Ogro: el registro guarda la clave.** Alguien puso `console.log(req.body)`. Sacalo.

**Troll: `/salud` contesta 200 con la base caída.** Está contestando «estoy prendido», no «ando».

### Prueba del sello

1. ¿Qué cambia entre desarrollo y producción?
2. ¿Para qué sirve un `.env.example`?
3. ¿Por qué conviene que el servidor no arranque si falta algo?
4. ¿Qué saca y qué agrega `helmet`?
5. Nombrá tres cosas que nunca van en un registro.

### Referencias

- [Seguridad en producción](https://expressjs.com/es/advanced/best-practice-security.html) · Express, en castellano
- [helmet](https://helmetjs.github.io/) · en inglés
- [La configuración, en el entorno](https://12factor.net/es/config) · Los doce factores, en castellano

### Micro-misión R06-N02-P1 · El puerto que te dan

```meta
lugar: El andén de las vías nuevas
personajes: Nima, Quirque
criatura: esqueleto
carta: process.env.PORT | process.env.PORT ?? 3000 · el servidor de afuera elige el puerto; en tu compu, 3000
recompensa: xp 10, oro 10
```

#### Escena
—Andén 3000, por favor —pide Nima. El jefe de andén de la otra ciudad, un esqueleto con gorra, revisa la lista. —Acá no hay 3000. Le tocó el **8080**. —Pero el tren dice 3000. —Entonces no entra.

#### Gheco sugiere
En tu compu elegís el puerto. En un servidor, **te lo dan**, y te lo avisan con una variable de entorno que se llama **`PORT`**. Si tu programa escucha en otro, nadie lo encuentra.

Con **`??`** se elige: «esto, y si no está, esto otro».

```javascript
const IDIOMA = process.env.IDIOMA ?? 'es';
```

En este ejercicio el `.env` hace de servidor: dice `PORT=8080`, y el pedido llega a ese.

#### Desafío
Tomá el puerto de `PORT`, y si no está, el 3000.

#### Pasos
1. Tocá **Ejecutar**: en el 8080 no hay nadie.
2. Cambiá `3000` por `process.env.PORT ?? 3000`.
3. Tocá **Ejecutar**.

#### Archivos
.env
```
PORT=8080
```

#### Pedidos
```http
### En el puerto que tocó
GET http://localhost:8080/faroles
```

#### Código inicial
```javascript
import express from 'express';

const app = express();
const PUERTO = 3000;

app.get('/faroles', (req, res) => res.json(['Gota', 'Cometa']));

app.listen(PUERTO, () => console.log(`Escucho en el ${PUERTO}`));
```

#### Salida esperada
```
Escucho en el 8080

→ GET /faroles
← 200 OK
["Gota", "Cometa"]
```

#### Solución
```javascript
import express from 'express';

const app = express();
const PUERTO = process.env.PORT ?? 3000;

app.get('/faroles', (req, res) => res.json(['Gota', 'Cometa']));

app.listen(PUERTO, () => console.log(`Escucho en el ${PUERTO}`));
```

#### Al superarla
El tren entra al 8080 con un suspiro de vapor. —A mí los números me dan igual —miente Quirque, y los anota.

#### Imagen
- Un andén nuevo con un cartel 8080; un esqueleto de cable con gorra de jefe agita una bandera.
- El tren de bronce entra despacio; Nima asoma medio cuerpo por la ventanilla.

### Micro-misión R06-N02-P2 · Falta algo en la valija

```meta
lugar: El andén de las vías nuevas
personajes: Nima, Quirque, Rulo
criatura: esqueleto
carta: Fallar temprano | filter((n) => !process.env[n]) · si faltan: console.error y process.exit(1) · mejor al salir que a mitad de camino
recompensa: xp 10, oro 10
```

#### Escena
—¿Pasajes? —Sí. —¿Linterna? —Sí. —¿El secreto de los pases? —Silencio. Rulo mira la valija. Mira a Nima. —Está en la mesa de la cocina —dice, con un hilito de voz. El tren **todavía no salió**. Por suerte.

#### Gheco sugiere
Conviene revisar la valija **antes** de salir. Se arma una lista con los nombres que hacen falta y con `filter` se queda uno con los que **no** están.

`process.env[nombre]`, con corchetes, busca la variable cuyo nombre está guardado en `nombre`. Con `!` adelante: «la que no está».

Si falta alguna, se avisa y se termina el programa con **`process.exit(1)`** (salir). El número 1 quiere decir «salí por un problema»; 0 sería «todo bien».

#### Desafío
Juntá en `faltan` los nombres que no están.

#### Pasos
1. Tocá **Ejecutar**: arranca como si nada, y falta el secreto.
2. Cambiá `[]` por `necesarias.filter((nombre) => !process.env[nombre])`.
3. Tocá **Ejecutar**: tiene que avisar y no arrancar.

#### Archivos
.env
```
PORT=8080
DB_HOST=localhost
DB_PASS=central123
```

#### Código inicial
```javascript
import express from 'express';

const necesarias = ['DB_HOST', 'DB_PASS', 'JWT_SECRET'];
const faltan = [];

if (faltan.length > 0) {
  console.log('No salgo. Falta en la valija:', faltan.join(', '));
  process.exit(1);
}

const app = express();
app.listen(process.env.PORT ?? 3000, () => console.log('Saliendo…'));
```

#### Salida esperada
```
No salgo. Falta en la valija: JWT_SECRET
```

#### Solución
```javascript
import express from 'express';

const necesarias = ['DB_HOST', 'DB_PASS', 'JWT_SECRET'];
const faltan = necesarias.filter((nombre) => !process.env[nombre]);

if (faltan.length > 0) {
  console.log('No salgo. Falta en la valija:', faltan.join(', '));
  process.exit(1);
}

const app = express();
app.listen(process.env.PORT ?? 3000, () => console.log('Saliendo…'));
```

#### Al superarla
Rulo vuelve con el secreto apretado contra el pecho y un pan con miel. —Estaba al lado —se justifica.

#### Imagen
- Una valija abierta en el andén con siluetas recortadas para cada cosa; una, con forma de sobre, vacía.
- Rulo llega corriendo por la escalera con un sobre en una mano y un pan en la otra; Quirque frena el tren con la palanca.

### Micro-misión R06-N02-P3 · El casco

```meta
lugar: El andén de las vías nuevas
personajes: Nima, Quirque, Gheco
criatura: goblin
carta: helmet | app.use(helmet()) · agrega cabeceras de seguridad y saca X-Powered-By
recompensa: xp 15, monedas 3
```

#### Escena
En el costado del tren hay un cartel enorme: **FUNCIONA CON EXPRESS**. —Lindo —dice Gheco—. Así el que sepa abrir un Express ya sabe qué ganzúa traer. —Quirque mira el cartel con otros ojos.

#### Gheco sugiere
Express agrega sola una cabecera, `X-Powered-By: Express` («funciona con Express»). No hace falta contarlo. Y hay otras, de seguridad, que convendría poner y que nadie recuerda.

El paquete **`helmet`** (casco) hace las dos cosas. Es un middleware, y va arriba de todo:

```javascript
app.use(helmet());
```

En los pedidos vas a ver dos cabeceras: la que se va y una de las que llegan, `X-Content-Type-Options: nosniff`, que le pide al navegador que no adivine de qué tipo es un archivo.

#### Desafío
Ponele el casco a la aplicación.

#### Pasos
1. Tocá **Ejecutar** y mirá las dos cabeceras.
2. Debajo de `const app`, escribí `app.use(helmet());`.
3. Tocá **Ejecutar**.

#### Pedidos
```http
### ¿Qué cuenta de más?
# @cabeceras X-Powered-By, X-Content-Type-Options
GET http://localhost:3000/faroles
```

#### Código inicial
```javascript
import express from 'express';
import helmet from 'helmet';

const app = express();

app.get('/faroles', (req, res) => res.json(['Gota']));

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles
← 200 OK
X-Powered-By: (no vino)
X-Content-Type-Options: nosniff
["Gota"]
```

#### Solución
```javascript
import express from 'express';
import helmet from 'helmet';

const app = express();
app.use(helmet());

app.get('/faroles', (req, res) => res.json(['Gota']));

app.listen(3000);
```

#### Al superarla
Quirque guarda el cartel debajo del asiento. No lo tira: lo pintó él, hace mucho, y le había quedado muy parejo.

#### Imagen
- El tren de bronce con un casco de bronce sobre la chimenea.
- Quirque, en una escalera, descuelga un cartel pintado a mano; Gheco le pasa las herramientas.

### Micro-misión R06-N02-P4 · ¿Estás bien?

```meta
lugar: La cabina del telégrafo
personajes: Nima, Perpetua, El Contestador
criatura: troll
carta: La ruta de estado | GET /salud · se le pregunta algo a la base: db.query('SELECT 1') · 200 si anda, 503 si no
recompensa: xp 15, monedas 3
```

#### Escena
Desde la otra ciudad preguntan cada cinco minutos: *¿bien?* El Contestador contesta: *¡bien!* Abajo, en el archivo, se cortó la luz hace una hora. Perpetua, a oscuras, escucha: *¡bien!* —No —dice Perpetua—. **No** tan bien.

#### Gheco sugiere
Una ruta de estado no tiene que decir «estoy prendido», sino «**ando**». Y la API no anda sin su base. Se le pregunta lo más barato que existe: **`SELECT 1`**, que devuelve un 1 sin leer ninguna tabla.

Si la base contesta, 200. Si falla, la consulta lanza un error, y en el `catch` va **503**: «ahora no puedo».

En este ejercicio la clave de la base está mal a propósito: se tiene que notar.

#### Desafío
Preguntale a la base antes de decir que está todo bien.

#### Pasos
1. Tocá **Ejecutar**: 200, y es mentira.
2. Adentro del `try`, arriba: `await db.query('SELECT 1');`.
3. Tocá **Ejecutar**: 503.

#### Archivos
db.js
```javascript
import mysql from 'mysql2/promise';

export const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_DATABASE,
});
```

.env
```
DB_HOST=localhost
DB_USER=central
DB_PASS=una-clave-vieja
DB_DATABASE=central
```

#### Pedidos
```http
### ¿Bien?
GET http://localhost:3000/salud
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/salud', async (req, res) => {
  try {
    res.json({ estado: 'bien' });
  } catch {
    res.status(503).json({ estado: 'la base no contesta' });
  }
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /salud
← 503 Service Unavailable
{ "estado": "la base no contesta" }
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/salud', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ estado: 'bien' });
  } catch {
    res.status(503).json({ estado: 'la base no contesta' });
  }
});

app.listen(3000);
```

#### Al superarla
—***No disponible*** —ensaya el Contestador—. ¡Es **larga**! —A los cinco minutos bajan con una linterna, una clave nueva y una manta. Perpetua acepta la manta.

#### Imagen
- El archivo de hierro a oscuras; solo se ven los anteojos de Perpetua y una vela.
- Arriba, el Contestador, con una luz amarilla, habla por el telégrafo con cara de preocupación.

### Micro-misión R06-N02-P5 · La bitácora del viaje

```meta
lugar: La cabina del telégrafo
personajes: Nima, Quirque, Evaristo
carta: El registro | res.on('finish', …) corre cuando la respuesta salió · verbo, dirección y código · nunca claves ni pases
recompensa: xp 15, monedas 4
```

#### Escena
—¿Qué pasó anoche a las dos? —pregunta Quirque. Nadie sabe. Evaristo levanta la mano: él puede **anotar**. Es lo que mejor hace. —Pero solo lo justo —aclara, mirándose los dedos—. Esta vez, solo lo justo.

#### Gheco sugiere
El registro (*log*) es un renglón por pedido. Va en un middleware, arriba de todo, para que los vea a todos.

El problema es el **código**: cuando el pedido entra, todavía no se sabe. Por eso se espera el final. **`res.on('finish', función)`** dice: «cuando la respuesta termine, ejecutá esto».

```javascript
res.on('finish', () => console.log('Listo'));
```

Los tres datos: `req.method` es el verbo; `req.originalUrl`, la dirección completa; `res.statusCode`, el número que se contestó.

Y el `next()`, abajo: si no, no pasa nadie.

#### Desafío
Anotá verbo, dirección y código, cuando la respuesta termina.

#### Pasos
1. Donde está el comentario: `res.on('finish', () => console.log(req.method, req.originalUrl, res.statusCode));`.
2. Tocá **Ejecutar**: dos renglones nuevos.

#### Pedidos
```http
### Uno
GET http://localhost:3000/faroles?calle=norte

### Otro
DELETE http://localhost:3000/portal
```

#### Código inicial
```javascript
import express from 'express';

const app = express();

app.use((req, res, next) => {
  // Cuando la respuesta termine, anotá: verbo, dirección y código
  next();
});

app.get('/faroles', (req, res) => res.json(['Gota']));
app.use((req, res) => res.status(404).json({ error: 'Eso no existe' }));

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles?calle=norte
GET /faroles?calle=norte 200
← 200 OK
["Gota"]

→ DELETE /portal
DELETE /portal 404
← 404 Not Found
{ "error": "Eso no existe" }
```

#### Solución
```javascript
import express from 'express';

const app = express();

app.use((req, res, next) => {
  res.on('finish', () => console.log(req.method, req.originalUrl, res.statusCode));
  next();
});

app.get('/faroles', (req, res) => res.json(['Gota']));
app.use((req, res) => res.status(404).json({ error: 'Eso no existe' }));

app.listen(3000);
```

#### Al superarla
Quirque lee la bitácora: renglones parejos, sin una palabra de más. —Señor Evaristo —dice, y se saca la gorra—. Esto es **puntualidad**. —A Evaristo se le moja el papel.

#### Imagen
- Una cabina de telégrafo con una cinta de papel larguísima y prolija.
- Evaristo escribe con tinta verde; Quirque, con la gorra contra el pecho, lee por encima de su hombro.

## R06-N03 · Las otras ciudades: publicar y conectar

```meta
tipo: tema
padre: R06-N02
precio: 10
criatura: troll
temas: node.publicar
usa: node.npm, node.express, node.jwt, node.defensas, js.fetch
```

### Crónica

El tren sale de noche. Nima va en la locomotora, con los auriculares puestos y la valija entre los pies. Afuera está todo negro: ciudades enteras donde alguien pregunta y no le contesta nadie.

Frenan en la primera. Bajan la valija, la abren, enchufan **un** cable.

Pasa un rato. Se prende una ventana. Después, otra.

Suena. Nima se lleva la mano a la oreja. —Central —dice, y le tiembla la voz—, buenas noches.

Del otro lado hay un silencio. Después, una nena: —*¿Hola? ¿Hay alguien?*

—Sí —dice Nima—. **Acá estoy.**

### Objetivos

- Conocer los pasos para **publicar** una API.
- Preparar `package.json` para que otro pueda encenderla.
- Servir la **página** desde el mismo servidor.
- Escribir el lado de la página: un **`fetch` con pase**.
- Saber qué se sube a Git y qué no.

### Antes de empezar

- R06-N02. Y de la Clase 0, `package.json` y `npm`.

### Explicación

#### Publicar, paso a paso
Publicar (*deploy*, desplegar) es hacer que tu programa corra en una compu que está siempre prendida y que cualquiera alcanza. Se puede hacer en un **servidor** propio o alquilado, o en un servicio que se ocupa de casi todo.

En un servidor con Linux, los pasos son estos:

```bash
git clone https://github.com/vos/la-central.git
cd la-central
npm ci --omit=dev            # instala justo lo que dice package-lock.json
cp .env.example .env         # y se completan los valores
mysql -u root -p < base.sql  # crea las tablas
npm start
```

- **`npm ci`** es como `npm install`, pero instala **exactamente** las versiones anotadas en `package-lock.json`. `--omit=dev` deja afuera lo que solo sirve para desarrollar.
- **`npm start`** corre lo que diga `"start"` en `package.json`.

En un servicio en la nube (Render, Railway y otros) hacés casi lo mismo desde una página: conectás tu repositorio, cargás las variables y le decís cuál es el comando de inicio.

#### Que no se caiga
Si cerrás la terminal, `npm start` se termina. Hace falta quien lo mantenga: un **gestor de procesos**, como **PM2** (`pm2 start index.js`), que lo vuelve a levantar si se cae o si se reinicia la máquina.

#### El que está adelante
Casi nunca se habla directo con Node. Adelante hay un **proxy inverso** (*reverse proxy*), como Nginx: recibe los pedidos, se ocupa del **HTTPS** y se los pasa a tu programa. Es el «sistema en capas» de REST.

Trae un detalle: para Express, todos los pedidos vienen **del proxy**. Con `app.set('trust proxy', 1)` («confiá en el que está adelante») lee la dirección verdadera, y el límite de intentos vuelve a contar bien.

#### La página y la API
Dos formas, las dos buenas:

1. **Separadas**: la página en un lado y la API en otro. Hace falta CORS.
2. **Juntas**: Express sirve también los archivos de la página, con **`express.static('dist')`**. `dist` es la carpeta que arma `npm run build` en React. Es un solo origen: sin CORS.

#### Del lado de la página
Cada pedido lleva su pase. Para no repetirlo, se escribe una sola función:

```javascript
async function pedir(ruta, opciones = {}) {
  const respuesta = await fetch(API + ruta, {
    ...opciones,
    headers: { 'Content-Type': 'application/json', ...opciones.headers, Authorization: `Bearer ${token}` },
  });
  if (respuesta.status === 401) salir(); // venció: a entrar de nuevo
  return respuesta;
}
```

Ojo: `fetch` **no lanza un error** con un 404 o un 500. Hay que mirar `respuesta.ok`.

#### Qué va a Git
| Sí | No (va al `.gitignore`) |
|---|---|
| tu código, `package.json`, `package-lock.json` | `node_modules` |
| `.env.example`, `base.sql` | `.env` |
| el `README.md`, que cuenta cómo se enciende | registros y copias de la base |

### Código de ejemplo

`index.js`

```javascript
import express from 'express';

const app = express();
app.set('trust proxy', 1);

app.get('/api/faroles', (req, res) => res.json([{ id: 1, calle: 'norte' }]));
app.get('/api/quien', (req, res) => res.json({ ip: req.ip }));

// La página, desde el mismo servidor
app.use(express.static('dist'));

app.listen(process.env.PORT ?? 3000);
```

`dist/app.js`

```javascript
const respuesta = await fetch('/api/faroles');
console.log(await respuesta.json());
```

`pedidos.http`

```http
### La API
GET http://localhost:3000/api/faroles

### Un archivo de la página
# @cabeceras Content-Type
GET http://localhost:3000/app.js

### A través de un proxy
GET http://localhost:3000/api/quien
X-Forwarded-For: 200.45.10.7
```

### Salida esperada

```
→ GET /api/faroles
← 200 OK
[{ "id": 1, "calle": "norte" }]

→ GET /app.js
← 200 OK
Content-Type: text/javascript; charset=utf-8
const respuesta = await fetch('/api/faroles');
console.log(await respuesta.json());

→ GET /api/quien
← 200 OK
{ "ip": "200.45.10.7" }
```

### ¿Para qué sirve?

Es la diferencia entre «hice un programa» y «**mirá**, entrá desde tu teléfono».

### Errores habituales

**Esqueleto: `Missing script: "start"`.** Falta en `package.json`.

**Troll: anda en Windows y en el servidor no encuentra un archivo.** Linux distingue mayúsculas: `Faroles.js` y `faroles.js` son dos. Escribí los `import` igual que el archivo.

**Ogro: el límite de intentos frena a todos a la vez.** Falta `trust proxy`.

**Goblin: `fetch` «no falla» y los datos están mal.** Con un 500 tampoco lanza error: mirá `respuesta.ok`.

**Ogro: la API contesta con la página.** `express.static` está bien, pero una ruta `/api` mal escrita cayó más abajo.

### Prueba del sello

1. ¿Qué diferencia hay entre `npm install` y `npm ci`?
2. ¿Para qué sirve un gestor de procesos?
3. ¿Qué es un proxy inverso? ¿A cuál de las seis reglas de REST te hace acordar?
4. ¿Cuándo hace falta CORS y cuándo no?
5. ¿Qué hace `fetch` cuando le contestan un 500?

### Referencias

- [Consejos para producción](https://expressjs.com/es/advanced/best-practice-performance.html) · Express, en castellano
- [PM2](https://pm2.keymetrics.io/docs/usage/quick-start/) · en inglés
- [Usar fetch](https://developer.mozilla.org/es/docs/Web/API/Fetch_API/Using_Fetch) · MDN, en castellano

### Micro-misión R06-N03-P1 · Que lo encienda cualquiera

```meta
lugar: La primera ciudad
personajes: Nima, Quirque
criatura: slime
carta: Los scripts | "start": "node index.js" · "test": "node --test" · se corren con npm start y npm test
recompensa: xp 10, oro 10
```

#### Escena
Nadie de esta ciudad vio nunca una Central. Miran la valija. Miran la palanca. —¿Y esto cómo se **prende**? —pregunta una señora. Nima se da cuenta de que solo lo sabe ella.

#### Gheco sugiere
En `package.json`, la parte **`"scripts"`** guarda comandos con nombre. Así nadie tiene que adivinar cómo se enciende tu proyecto:

```json
"scripts": {
  "dev": "node --watch index.js"
}
```

Dos nombres los conoce todo el mundo: **`start`**, que lo enciende (`npm start`), y **`test`**, que corre las pruebas (`npm test`). Los servicios en la nube los buscan solos.

Es un JSON: comillas dobles, y una coma **entre** los renglones, pero no después del último.

#### Desafío
Agregá `start`, con `node --env-file=.env index.js`, y `test`, con `node --test`.

#### Pasos
1. Debajo del renglón de `dev`, agregá `"start": "node --env-file=.env index.js",`.
2. Y `"test": "node --test"`, sin coma al final. Fijate que el de `dev` quede **con** coma.
3. Tocá **Ejecutar**.

#### Archivo
package.json

#### Archivos
index.js
```javascript
import { readFile } from 'node:fs/promises';

const { scripts } = JSON.parse(await readFile('package.json', 'utf8'));
for (const nombre of ['start', 'test']) {
  console.log(`npm ${nombre} →`, scripts[nombre] ?? '(nadie sabe cómo)');
}
```

#### Código inicial
```json
{
  "name": "la-central",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "node --watch --env-file=.env index.js"
  }
}
```

#### Salida esperada
```
npm start → node --env-file=.env index.js
npm test → node --test
```

#### Solución
```json
{
  "name": "la-central",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "node --watch --env-file=.env index.js",
    "start": "node --env-file=.env index.js",
    "test": "node --test"
  }
}
```

#### Al superarla
La señora lee el cartelito, baja la palanca y la plaza entera se enciende. Se queda mirando su propia mano. —¿Lo hice **yo**? —Lo hizo usted —dice Quirque.

#### Imagen
- La plaza oscura de otra ciudad; una señora con pañuelo baja una palanca de bronce y se prende el primer farol verde.
- Nima y Quirque, a un costado, la miran sin tocar nada.

### Micro-misión R06-N03-P2 · Todo en el mismo tren

```meta
lugar: La primera ciudad
personajes: Nima, Rulo
criatura: esqueleto
carta: express.static | app.use(express.static('dist')) sirve los archivos de esa carpeta · un solo origen: sin CORS
recompensa: xp 10, oro 10
```

#### Escena
Rulo armó una pantalla para que la gente pida desde la plaza. Es hermosa. Está en su mochila. —¿Y cómo la **ven**? —pregunta Nima. Rulo mira la mochila.

#### Gheco sugiere
Una página son archivos: HTML, CSS y JavaScript. Express los puede servir con un middleware que ya trae, **`express.static`** (estático: archivos que se mandan tal cual):

```javascript
app.use(express.static('publico'));
```

Si piden `/logo.png`, lo busca en esa carpeta y lo manda. Para `/`, manda `index.html`.

La de Rulo está en `dist` (de *distribution*), que es donde React deja la página armada. Como la página y la API salen del mismo lugar, son **un solo origen**, y no hace falta CORS.

#### Desafío
Serví los archivos de la carpeta `dist`.

#### Pasos
1. Tocá **Ejecutar**: la página da 404.
2. Debajo de la ruta de la API: `app.use(express.static('dist'));`.
3. Tocá **Ejecutar**: ahora sale el tipo del archivo, y la API sigue andando.

#### Archivos
dist/index.html
```html
<!doctype html>
<h1>¿Qué farol querés prender?</h1>
<script type="module" src="/app.js"></script>
```

dist/app.js
```javascript
const respuesta = await fetch('/api/faroles');
console.log(await respuesta.json());
```

#### Pedidos
```http
### La página
# @cabeceras Content-Type
GET http://localhost:3000/

### La API
GET http://localhost:3000/api/faroles
```

#### Código inicial
```javascript
import express from 'express';

const app = express();

app.get('/api/faroles', (req, res) => res.json(['Gota', 'Cometa']));

app.use((req, res) => res.status(404).json({ error: 'Eso no existe' }));

app.listen(3000);
```

#### Salida esperada
```
→ GET /
← 200 OK
Content-Type: text/html; charset=utf-8
<!doctype html>
<h1>¿Qué farol querés prender?</h1>
<script type="module" src="/app.js"></script>

→ GET /api/faroles
← 200 OK
["Gota", "Cometa"]
```

#### Solución
```javascript
import express from 'express';

const app = express();

app.get('/api/faroles', (req, res) => res.json(['Gota', 'Cometa']));
app.use(express.static('dist'));

app.use((req, res) => res.status(404).json({ error: 'Eso no existe' }));

app.listen(3000);
```

#### Al superarla
En la plaza se enciende un cartel: **¿Qué farol querés prender?** Se arma una fila. Rulo la mira desde atrás de un banco, colorado hasta las pecas.

#### Imagen
- Una plaza de noche con una gran pantalla de luz; una fila de gente de todas las edades espera su turno.
- Rulo, escondido detrás de un banco, espía feliz.

### Micro-misión R06-N03-P3 · Del lado del que pide, otra vez

```meta
lugar: La pantalla de la plaza
personajes: Nima, Gheco
criatura: goblin
carta: fetch con pase | headers: { ...opciones.headers, Authorization: `Bearer ${token}` } · fetch no falla con 404: mirá respuesta.ok
recompensa: xp 15, monedas 3
```

#### Escena
Nima se para del otro lado de la pantalla. Del lado que conoce de toda la vida: el que **pide**. Saca una flecha. Esta vez sabe exactamente a dónde va.

#### Gheco sugiere
En la página se escribe una función que agrega el pase a todos los pedidos, para no repetirlo veinte veces. El detalle es **no perder** las cabeceras que ya venían. Los tres puntos copian lo que había, y después se agrega la nuestra:

```javascript
headers: { ...opciones.headers, 'X-Color': 'verde' }
```

Las comillas invertidas permiten meter una variable en el texto: `` `Bearer ${token}` ``.

Acá el servidor y la «página» están en el mismo programa, para verlos hablar. El servidor contesta qué cabeceras le llegaron.

#### Desafío
Agregale el pase a `pedir`, sin perder el `Content-Type`.

#### Pasos
1. Tocá **Ejecutar**: el servidor no recibe el pase.
2. Debajo de `...opciones,` agregá ``headers: { ...opciones.headers, Authorization: `Bearer ${token}` },``, con comillas invertidas.
3. Tocá **Ejecutar**: tienen que llegar los dos.

#### Archivos
servidor.js
```javascript
import express from 'express';

const app = express();
app.post('/faroles', (req, res) => {
  res.status(201).json({ pase: req.headers.authorization ?? 'no llegó', tipo: req.headers['content-type'] ?? 'no llegó' });
});

await new Promise((listo) => app.listen(3000, listo));
```

#### Código inicial
```javascript
import './servidor.js';

const token = 'el-pase-de-nima';

// En tu página de React esto va en su propio archivo
function pedir(ruta, opciones = {}) {
  return fetch('http://localhost:3000' + ruta, {
    ...opciones,
  });
}

const respuesta = await pedir('/faroles', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ calle: 'sur' }),
});
console.log(respuesta.status, await respuesta.json());
```

#### Salida esperada
```
201 { pase: 'Bearer el-pase-de-nima', tipo: 'application/json' }
```

#### Solución
```javascript
import './servidor.js';

const token = 'el-pase-de-nima';

// En tu página de React esto va en su propio archivo
function pedir(ruta, opciones = {}) {
  return fetch('http://localhost:3000' + ruta, {
    ...opciones,
    headers: { ...opciones.headers, Authorization: `Bearer ${token}` },
  });
}

const respuesta = await pedir('/faroles', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ calle: 'sur' }),
});
console.log(respuesta.status, await respuesta.json());
```

#### Al superarla
La flecha entra por la reja, cruza la Central entera y vuelve. Nima la ataja en el aire. Es la primera vez que ve **los dos lados** de la misma flecha.

#### Imagen
- Nima, con el arco desplegado, ataja en el aire una flecha de luz verde que vuelve.
- Detrás, en corte, se ve el recorrido: la plaza, la reja, los cables y el tablero.

### Micro-misión R06-N03-P4 · El que está adelante

```meta
lugar: La boca del túnel
personajes: Nima, Quién, Quirque
criatura: troll
carta: trust proxy | app.set('trust proxy', 1) · sin eso, todos parecen venir de la misma dirección, y el límite los frena juntos
recompensa: xp 15, monedas 3
```

#### Escena
En esta ciudad todos los mensajes llegan por un solo túnel, en la mano de un mismo cartero. Quién, el portero, lo ve pasar diez veces. —**Usted otra vez** —dice, y cierra—. Demasiados intentos. —Afuera había diez personas **distintas**.

#### Gheco sugiere
En un servidor de verdad, adelante de Node hay otro programa, un **proxy inverso**, que recibe todo y se lo pasa. Para Express, todos los pedidos vienen de él: la misma dirección para todo el mundo. Y el límite de intentos se confunde.

El proxy anota la dirección verdadera en una cabecera, `X-Forwarded-For` («reenviado de parte de»). Express no le cree, porque cualquiera podría escribirla, salvo que le digas que adelante hay **uno** de confianza:

```javascript
app.set('trust proxy', 1);
```

`app.set` guarda un ajuste de la aplicación.

(`validate: false`, en el límite, apaga los avisos que el paquete escribe en la consola cuando nota algo raro con el proxy.)

#### Desafío
Decile a Express que confíe en el proxy.

#### Pasos
1. Tocá **Ejecutar**: la segunda persona queda frenada sin haber hecho nada.
2. Debajo de `const app`, escribí `app.set('trust proxy', 1);`.
3. Tocá **Ejecutar**: ahora frena solo a quien insiste.

#### Pedidos
```http
### Una persona
POST http://localhost:3000/auth/login
X-Forwarded-For: 200.45.10.7

### Otra persona
POST http://localhost:3000/auth/login
X-Forwarded-For: 181.20.3.99

### La primera, otra vez
POST http://localhost:3000/auth/login
X-Forwarded-For: 200.45.10.7
```

#### Código inicial
```javascript
import express from 'express';
import { rateLimit } from 'express-rate-limit';

const app = express();

const pocosIntentos = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 1, // uno solo, para verlo rápido
  message: { error: 'Demasiados intentos' },
  validate: false,
});

app.post('/auth/login', pocosIntentos, (req, res) => res.status(401).json({ error: 'Usuario o contraseña incorrectos' }));

app.listen(3000);
```

#### Salida esperada
```
→ POST /auth/login
← 401 Unauthorized
{ "error": "Usuario o contraseña incorrectos" }

→ POST /auth/login
← 401 Unauthorized
{ "error": "Usuario o contraseña incorrectos" }

→ POST /auth/login
← 429 Too Many Requests
{ "error": "Demasiados intentos" }
```

#### Solución
```javascript
import express from 'express';
import { rateLimit } from 'express-rate-limit';

const app = express();
app.set('trust proxy', 1);

const pocosIntentos = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 1, // uno solo, para verlo rápido
  message: { error: 'Demasiados intentos' },
  validate: false,
});

app.post('/auth/login', pocosIntentos, (req, res) => res.status(401).json({ error: 'Usuario o contraseña incorrectos' }));

app.listen(3000);
```

#### Al superarla
El cartero, aliviado, se sienta en un banco. —Yo solo las **traigo** —dice. Quién le alcanza un mate. Es su forma de disculparse.

#### Imagen
- La boca de un túnel de cobre; un cartero cargado con cientos de sobres de distintos colores.
- Quién, el portero de bronce, mira los remitentes con su monóculo y separa los sobres en pilas.

### Micro-misión R06-N03-P5 · Qué va en la valija

```meta
lugar: El vagón de carga
personajes: Nima, Rulo, Gheco
criatura: ogro
carta: A Git | sí: código, package.json, package-lock.json, .env.example, base.sql · no: node_modules, .env
recompensa: xp 15, monedas 4
```

#### Escena
Rulo metió **todo** en la valija. No cierra. Se sentó encima. —¿Ciento cuarenta mil archivos? —lee Nima. —Son **node_modules** —dice Rulo, asfixiado—. Por las dudas.

#### Gheco sugiere
Antes de publicar, el proyecto se sube a Git. No va todo. Para cada cosa, preguntate:

- ¿se puede **volver a hacer** con un comando? Entonces no va;
- ¿es un **secreto**? Entonces no va, nunca;
- ¿lo necesita quien lo baje? Entonces sí.

Los archivos que no van se anotan en **`.gitignore`**, un archivo con un nombre por renglón. En el curso de Git y GitHub está todo el tema.

Contestá con `true` (va) o `false` (no va).

#### Desafío
Decidí qué va a Git.

#### Pasos
1. Cambiá cada `null` por `true` o `false`.
2. Tocá **Ejecutar** y leé las pistas.

#### Archivos
corregir.js
```javascript
const claves = {
  'index.js': [true, 'es tu código: sin él no hay proyecto'],
  'node_modules': [false, 'se vuelve a hacer con npm ci, y pesa muchísimo'],
  '.env': [false, 'tiene las claves: quien vea el repositorio, las tiene'],
  '.env.example': [true, 'dice qué nombres completar, sin los valores'],
  'package-lock.json': [true, 'anota las versiones exactas: npm ci lo necesita'],
  'base.sql': [true, 'sin las tablas, quien lo baje no lo puede encender'],
};

export function corregir(respuestas) {
  for (const [archivo, [clave, porque]] of Object.entries(claves)) {
    console.log(`${respuestas[archivo] === clave ? '✓' : '✗'} ${archivo}${respuestas[archivo] === clave ? '' : `: pensalo, ${porque}`}`);
  }
}
```

#### Código inicial
```javascript
import { corregir } from './corregir.js';

corregir({
  'index.js': null,
  'node_modules': null,
  '.env': null,
  '.env.example': null,
  'package-lock.json': null,
  'base.sql': null,
});
```

#### Salida esperada
```
✓ index.js
✓ node_modules
✓ .env
✓ .env.example
✓ package-lock.json
✓ base.sql
```

#### Solución
```javascript
import { corregir } from './corregir.js';

corregir({
  'index.js': true,
  'node_modules': false,
  '.env': false,
  '.env.example': true,
  'package-lock.json': true,
  'base.sql': true,
});
```

#### Al superarla
La valija cierra con un dedo. **Clic.** Nima la levanta: no pesa nada.

En eso, muy lejos, las vías empiezan a temblar. No es un tren. Son **todas** las ciudades, que se enteraron de que hay alguien que contesta.

#### Imagen
- Un vagón de carga con una montaña de cajas que dicen node_modules; en el medio, una valija chiquita y cerrada.
- Rulo, despeinado, sentado en el piso; Nima mira hacia el túnel, de donde viene una luz que tiembla.

## R06-N04 · Jefe: el Dragón de los Mil Pedidos

```meta
tipo: jefe
padre: R06-N03
precio: 10
criatura: dragon
insignia: Operadora de la Central
insignia_descripcion: Mil pedidos a la vez, y a cada uno le llegó su respuesta. Del otro lado siempre hay alguien esperando, y ahora del otro lado estás vos.
usa: node.express, node.defensas, node.publicar, web.http
```

### Crónica

Sale del túnel despacio, porque es muy largo. Está hecho de cables. Miles, trenzados, de todos los colores, y en la punta de cada uno hay una boca que dice lo mismo:

—*¿Hola? ¿Hay alguien?*

No es malo. No quiere romper nada. Es **todo el mundo, preguntando al mismo tiempo**.

Telma enchufa ocho. Suenan ochenta. Enchufa otros ocho. Suenan ochocientos. Por primera vez en trece años, se le escapa un cable de la mano.

Se saca los auriculares. Los limpia con el borde de un brazo. Mira a Nima.

—No doy abasto —dice. Le costó trece años decir eso.

Nima se sienta en la silla de la Operadora. Le queda enorme. —Yo tampoco —dice—. Pero vos me enseñaste a armar una que sí.

### Objetivos

- Que una API aguante **muchos** pedidos: hacer cosas a la vez, usar la caché y poner topes.
- Armar una aplicación **completa**, de memoria.
- Cerrar el curso.

### Antes de empezar

- Todo el tronco.

### Explicación

#### Cómo encarar a este jefe
No se lo vence contestando más rápido. Se lo vence contestando **mejor**:

| Fase | Idea | Herramienta |
|---|---|---|
| 1 | lo que no depende entre sí, **a la vez** | `Promise.all` |
| 2 | si no cambió, que **no pregunten** de nuevo | `Cache-Control` |
| 3 | nadie se lleva **todo** | un tope en la página |
| 4 | **todo junto**, en orden | la aplicación entera |

#### A la vez, no en fila
Con `await` uno detrás del otro, cada consulta espera que termine la anterior. Tres consultas de 100 milisegundos son 300. Si ninguna necesita a otra, salen juntas:

```javascript
const [faroles, calles] = await Promise.all([traerFaroles(), traerCalles()]);
```

#### La caché
Es la tercera regla de REST. Con `Cache-Control: public, max-age=60`, el navegador guarda la respuesta 60 segundos y en ese rato **ni pregunta**. Sirve para lo que cambia poco y es igual para todos. Para lo de cada usuario: `private` o `no-store`.

#### La aplicación entera, en orden
```
helmet → cors → express.json → rutas públicas → rutas con guardias → 404 → errores
```

Si podés escribirla en una hoja en blanco, **aprendiste Express**.

### Micro-misión R06-N04-P1 · Ocho brazos a la vez

```meta
lugar: El tablero, bajo la tormenta
personajes: Nima, Telma
criatura: dragon
carta: Promise.all | await Promise.all([a(), b(), c()]) · salen juntas y se espera una sola vez · si una necesita a otra, no sirve
recompensa: xp 15, monedas 3
```

#### Escena
Nima enchufa, espera, desenchufa. Enchufa, espera. —¿Cuántos brazos tengo? —le pregunta Telma. —Ocho. —¿Y cuántas veces me viste esperar a que termine uno para usar **el otro**?

#### Gheco sugiere
Fase 1. La portada necesita tres cosas, y cada una tarda 100 milisegundos. Con tres `await` seguidos, la segunda sale recién cuando termina la primera: 300 en total.

Como ninguna depende de otra, pueden salir **juntas**. **`Promise.all`** («todas las promesas») recibe una lista, las espera a todas y devuelve los resultados en el mismo orden:

```javascript
const [pan, miel] = await Promise.all([traerPan(), traerMiel()]);
```

El tiempo total es el de **la más lenta**, no la suma.

Para medir, `Date.now()` da la hora en milisegundos: la de ahora menos la de cuando empezó es lo que tardó.

#### Desafío
Pedí las tres cosas a la vez.

#### Pasos
1. Tocá **Ejecutar** y mirá `tardo`.
2. Cambiá los tres renglones por `const [faroles, calles, gente] = await Promise.all([traerFaroles(), traerCalles(), traerGente()]);`.
3. Tocá **Ejecutar**.

#### Archivos
datos.js
```javascript
import { setTimeout as esperar } from 'node:timers/promises';

// Cada consulta tarda 100 milisegundos
export const traerFaroles = async () => { await esperar(100); return 112; };
export const traerCalles = async () => { await esperar(100); return 4; };
export const traerGente = async () => { await esperar(100); return 1000; };
```

#### Pedidos
```http
### La portada
GET http://localhost:3000/portada
```

#### Código inicial
```javascript
import express from 'express';
import { traerCalles, traerFaroles, traerGente } from './datos.js';

const app = express();

app.get('/portada', async (req, res) => {
  const empieza = Date.now();
  const faroles = await traerFaroles();
  const calles = await traerCalles();
  const gente = await traerGente();
  res.json({ faroles, calles, gente, tardo: `${Date.now() - empieza} ms` });
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /portada
← 200 OK
{ "faroles": 112, "calles": 4, "gente": 1000, "tardo": "100 ms" }
```

#### Solución
```javascript
import express from 'express';
import { traerCalles, traerFaroles, traerGente } from './datos.js';

const app = express();

app.get('/portada', async (req, res) => {
  const empieza = Date.now();
  const [faroles, calles, gente] = await Promise.all([traerFaroles(), traerCalles(), traerGente()]);
  res.json({ faroles, calles, gente, tardo: `${Date.now() - empieza} ms` });
});

app.listen(3000);
```

#### Al superarla
Cien cables contestados. Mil. El dragón afloja una vuelta. —Ahora sí **parecés un pulpo** —dice Telma. Es lo más lindo que le dijo a nadie.

#### Imagen
- El Dragón de los Mil Pedidos: un dragón inmenso hecho de cables de colores trenzados, con cientos de bocas que son enchufes, sale de un túnel.
- Nima, en la silla enorme de la Operadora, maneja tres cables a la vez; Telma, a su lado, otros ocho.

### Micro-misión R06-N04-P2 · Ya te lo dije

```meta
lugar: El tablero, bajo la tormenta
personajes: Nima, Rulo, El Contestador
criatura: dragon
carta: Cache-Control | res.set('Cache-Control', 'public, max-age=60') · 60 segundos sin volver a preguntar · solo para lo que es igual para todos
recompensa: xp 15, monedas 3
```

#### Escena
—¿Qué calles hay? —pregunta una boca. Cuatro, contesta Nima. —¿Qué calles hay? —pregunta **la misma** boca—. ¿Qué calles hay? ¿Qué calles hay? —¡Las mismas! —grita Rulo—. ¡No construyeron ninguna en este segundo!

#### Gheco sugiere
Fase 2. La lista de calles cambia una vez por año, y la piden mil veces por minuto. Con la cabecera **`Cache-Control`** (control de la caché) le decís al navegador que la **guarde**:

- **`public`**: es igual para todos, la puede guardar cualquiera que esté en el medio;
- **`max-age=60`**: vale por 60 segundos.

Las cabeceras de la respuesta se ponen con **`res.set(nombre, valor)`**, antes del `json`:

```javascript
res.set('Content-Language', 'es').json(panes);
```

Ojo: lo que es **de cada uno** (el perfil, la libreta) no se guarda así, o le mostrás a una persona lo de otra.

#### Desafío
Que las calles se puedan guardar 60 segundos.

#### Pasos
1. Tocá **Ejecutar**: no hay `Cache-Control`.
2. Cambiá `res.json(calles)` por `res.set('Cache-Control', 'public, max-age=60').json(calles)`.
3. Tocá **Ejecutar**.

#### Pedidos
```http
### Las calles
# @cabeceras Cache-Control
GET http://localhost:3000/calles

### Mi perfil: este no
# @cabeceras Cache-Control
GET http://localhost:3000/perfil
```

#### Código inicial
```javascript
import express from 'express';

const app = express();
const calles = ['norte', 'sur', 'este', 'oeste'];

app.get('/calles', (req, res) => res.json(calles));
app.get('/perfil', (req, res) => res.set('Cache-Control', 'no-store').json({ username: 'nima' }));

app.listen(3000);
```

#### Salida esperada
```
→ GET /calles
← 200 OK
Cache-Control: public, max-age=60
["norte", "sur", "este", "oeste"]

→ GET /perfil
← 200 OK
Cache-Control: no-store
{ "username": "nima" }
```

#### Solución
```javascript
import express from 'express';

const app = express();
const calles = ['norte', 'sur', 'este', 'oeste'];

app.get('/calles', (req, res) => res.set('Cache-Control', 'public, max-age=60').json(calles));
app.get('/perfil', (req, res) => res.set('Cache-Control', 'no-store').json({ username: 'nima' }));

app.listen(3000);
```

#### Al superarla
La mitad de las bocas se queda callada, con la respuesta en la mano, leyéndola. El dragón es la mitad de largo. Resulta que muchas no necesitaban llamar: necesitaban **acordarse**.

#### Imagen
- Cientos de cables del dragón se apagan; en la punta de cada uno, una tarjetita con la respuesta.
- Rulo, parado en una silla, dirige el tránsito con dos banderas; el Contestador reparte tarjetitas.

### Micro-misión R06-N04-P3 · Nadie se lleva todo

```meta
lugar: El tablero, bajo la tormenta
personajes: Nima, Perpetua, Nicanora
criatura: dragon
carta: Un tope | query('limite').optional().isInt({ min: 1, max: 100 }).toInt() · sin tope, un solo pedido se lleva la base entera
recompensa: xp 15, monedas 4
```

#### Escena
Una boca más grande que las otras: —***TODOS LOS FAROLES. TODOS. UN MILLÓN POR PÁGINA.*** —Abajo, Perpetua empieza a bajar cajones. Uno. Otro. La fila detrás de ese pedido ya dobla la esquina.

#### Gheco sugiere
Fase 3. La ruta tiene páginas, pero quien pide elige **cuántos** vienen en cada una. Con `?limite=1000000`, un solo pedido ocupa la base, la memoria y el cable.

Todo lo que elige quien pide necesita un **tope**. La regla `isInt` ya sabe hacerlo: además de `min`, acepta **`max`**.

#### Desafío
Que `limite` vaya de 1 a 100.

#### Pasos
1. Tocá **Ejecutar**: el millón pasa.
2. En `isInt`, agregá `max: 100`, después de `min: 1` y una coma.
3. Tocá **Ejecutar**.

#### Archivos
revisar.js
```javascript
import { validationResult } from 'express-validator';

// Si alguna regla anotó un error, corta con 400 y los cuenta todos juntos
export function revisar(req, res, next) {
  const errores = validationResult(req);
  if (errores.isEmpty()) return next();
  res.status(400).json({ errores: errores.array().map((e) => ({ campo: e.path, mensaje: e.msg })) });
}
```

#### Pedidos
```http
### Un millón
GET http://localhost:3000/faroles?limite=1000000

### Tres
GET http://localhost:3000/faroles?limite=3

### Sin decir cuántos
GET http://localhost:3000/faroles
```

#### Código inicial
```javascript
import express from 'express';
import { matchedData, query } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
const faroles = Array.from({ length: 112 }, (_, i) => i + 1); // los números del 1 al 112

const regla = query('limite').optional()
  .isInt({ min: 1 }).withMessage('El límite va de 1 a 100').toInt();

app.get('/faroles', regla, revisar, (req, res) => {
  const { limite = 5 } = matchedData(req);
  res.json(faroles.slice(0, limite));
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles?limite=1000000
← 400 Bad Request
{ "errores": [{ "campo": "limite", "mensaje": "El límite va de 1 a 100" }] }

→ GET /faroles?limite=3
← 200 OK
[1, 2, 3]

→ GET /faroles
← 200 OK
[1, 2, 3, 4, 5]
```

#### Solución
```javascript
import express from 'express';
import { matchedData, query } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
const faroles = Array.from({ length: 112 }, (_, i) => i + 1); // los números del 1 al 112

const regla = query('limite').optional()
  .isInt({ min: 1, max: 100 }).withMessage('El límite va de 1 a 100').toInt();

app.get('/faroles', regla, revisar, (req, res) => {
  const { limite = 5 } = matchedData(req);
  res.json(faroles.slice(0, limite));
});

app.listen(3000);
```

#### Al superarla
La boca grande recibe un *400* y un mensaje amable. Lo lee. Se achica. Pide cinco. Eran los que necesitaba. Perpetua vuelve a subir los cajones, uno por uno. **Mirándola.**

#### Imagen
- Perpetua, con una torre de cajones en equilibrio sobre el caparazón, frena en la escalera.
- Una cabeza enorme del dragón se desinfla hasta quedar del tamaño de un gato.

### Micro-misión R06-N04-P4 · La Central entera

```meta
lugar: La silla de la Operadora
personajes: Nima, Telma, Rulo, Quirque, Perpetua, Evaristo, El Contestador, Gheco
criatura: dragon
carta: De punta a punta | helmet → express.json → rutas públicas → guardias → 404 → errores
recompensa: xp 30, oro 20
item: Guirnalda del Dragón
```

#### Escena
Queda un solo cable del dragón, grueso como un árbol. Todos están alrededor del tablero: Rulo, Quirque, Perpetua, Evaristo, los porteros, la osa, el goblin de la valija. Nadie dice nada. Nima tiene **todas las piezas** sobre la mesa.

#### Gheco sugiere
Fase 4. No hay nada nuevo. Las piezas están hechas e importadas, y `index.js` está casi vacío: falta ponerlas **en orden**.

1. el casco: `app.use(helmet());`
2. abrir los paquetes: `app.use(express.json());`
3. lo público: `app.use('/auth', auth);`
4. con los dos porteros, los faroles: `app.use('/faroles', conPase, faroles);` (el rol lo mira cada ruta);
5. lo que no existe: `app.use(noExiste);`
6. y en la cola, los errores: `app.use(manejador);`

Si dudás con alguno, pensá qué pasaría si fuera antes.

#### Desafío
Armá la aplicación.

#### Pasos
1. Escribí los seis renglones, en orden, donde está el comentario.
2. Tocá **Ejecutar**: 200, 401, 200, 403, 201, 400 y 404.
3. Si alguno no da, mirá **cuál**: el número te dice qué pieza está fuera de lugar.

#### Archivos
auth.js
```javascript
import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { usuarios } from './usuarios.js';

export const auth = Router();

auth.post('/login', async (req, res) => {
  const { username = '', password = '' } = req.body;
  const usuario = usuarios.find((u) => u.username === username);
  const coincide = usuario && await bcrypt.compare(password, usuario.password);
  if (!coincide) return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
  res.json({ token: jwt.sign({ userId: usuario.id, esAdmin: usuario.esAdmin }, process.env.JWT_SECRET, { noTimestamp: true }) });
});
```

faroles.js
```javascript
import { Router } from 'express';
import { body, matchedData } from 'express-validator';
import { soloAdmin } from './guardias.js';
import { revisar } from './revisar.js';

export const faroles = Router();
const lista = [{ id: 1, calle: 'norte' }];
const regla = body('calle').trim().notEmpty().withMessage('Falta la calle');

faroles.get('/', (req, res) => res.json(lista));

faroles.post('/', soloAdmin, regla, revisar, (req, res) => {
  const nuevo = { id: lista.length + 1, ...matchedData(req) };
  lista.push(nuevo);
  res.status(201).json(nuevo);
});
```

final.js
```javascript
export const noExiste = (req, res) => res.status(404).json({ error: 'Eso no existe' });

export function manejador(err, req, res, next) {
  res.status(err.status ?? 500).json({ error: err.status ? err.message : 'Error en el servidor' });
}
```

guardias.js
```javascript
import jwt from 'jsonwebtoken';

// La primera puerta: ¿quién sos? Si no se sabe, 401
export function conPase(req, res, next) {
  const [tipo, token] = (req.headers.authorization ?? '').split(' ');
  if (tipo !== 'Bearer' || !token) return res.status(401).json({ error: 'Falta el pase' });
  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'El pase no sirve' });
  }
}

// La segunda: ¿y podés? Si no, 403
export function soloAdmin(req, res, next) {
  if (!req.usuario.esAdmin) return res.status(403).json({ error: 'Solo para administradores' });
  next();
}
```

revisar.js
```javascript
import { validationResult } from 'express-validator';

// Si alguna regla anotó un error, corta con 400 y los cuenta todos juntos
export function revisar(req, res, next) {
  const errores = validationResult(req);
  if (errores.isEmpty()) return next();
  res.status(400).json({ errores: errores.array().map((e) => ({ campo: e.path, mensaje: e.msg })) });
}
```

usuarios.js
```javascript
// Cada clave, ya picada con bcrypt. (En tu API, esto sale de la base.)
export const usuarios = [
  { id: 1, username: 'telma', password: '$2b$08$gFWzvK7h7Z6HTZDiT1ZKT.TPacFG2MdyZ5a9MeWLoSOpU0xvyE1Cq', esAdmin: true },
  { id: 2, username: 'nima', password: '$2b$08$85eyC5mlyjXopIvbpea7m.xqJk9tXB0f3srA5cnnav9g4yrwsVwiK', esAdmin: false },
  { id: 3, username: 'lucio', password: '$2b$08$73iHww6LffrDkmbDQ7ZxKeag7c1an5AoCqYRCgfjjrGAptu.Gt3r2', esAdmin: false },
];
```

.env
```
JWT_SECRET=un-texto-largo-y-al-azar-que-nadie-mas-sabe
```

#### Pedidos
```http
@lucio=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjMsImVzQWRtaW4iOmZhbHNlfQ._QShsgEKiWDDacDOR5BX8AvrHAozErd5goxExf0OwhU

### Telma entra
# @name login
POST http://localhost:3000/auth/login
Content-Type: application/json

{ "username": "telma", "password": "ochobrazos" }

### Los faroles, sin pase
GET http://localhost:3000/faroles

### Lucio los mira
GET http://localhost:3000/faroles
Authorization: Bearer {{lucio}}

### Lucio quiere agregar uno
POST http://localhost:3000/faroles
Authorization: Bearer {{lucio}}
Content-Type: application/json

{ "calle": "sur" }

### Telma agrega uno
POST http://localhost:3000/faroles
Authorization: Bearer {{login.response.body.token}}
Content-Type: application/json

{ "calle": "sur" }

### Telma, apurada
POST http://localhost:3000/faroles
Authorization: Bearer {{login.response.body.token}}
Content-Type: application/json

{ "calle": " " }

### Algo que no existe
GET http://localhost:3000/dragones
```

#### Código inicial
```javascript
import express from 'express';
import helmet from 'helmet';
import { auth } from './auth.js';
import { faroles } from './faroles.js';
import { manejador, noExiste } from './final.js';
import { conPase } from './guardias.js';

const app = express();

// La Central entera: seis renglones, en orden

app.listen(3000);
```

#### Salida esperada
```
→ POST /auth/login
← 200 OK
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVzQWRtaW4iOnRydWV9.2pKB0vsou4Op_MI3cveS5B_M3E_4Vh4aSzsDwbL9E4w"
}

→ GET /faroles
← 401 Unauthorized
{ "error": "Falta el pase" }

→ GET /faroles
← 200 OK
[{ "id": 1, "calle": "norte" }]

→ POST /faroles
← 403 Forbidden
{ "error": "Solo para administradores" }

→ POST /faroles
← 201 Created
{ "id": 2, "calle": "sur" }

→ POST /faroles
← 400 Bad Request
{ "errores": [{ "campo": "calle", "mensaje": "Falta la calle" }] }

→ GET /dragones
← 404 Not Found
{ "error": "Eso no existe" }
```

#### Solución
```javascript
import express from 'express';
import helmet from 'helmet';
import { auth } from './auth.js';
import { faroles } from './faroles.js';
import { manejador, noExiste } from './final.js';
import { conPase } from './guardias.js';

const app = express();

app.use(helmet());
app.use(express.json());
app.use('/auth', auth);
app.use('/faroles', conPase, faroles);
app.use(noExiste);
app.use(manejador);

app.listen(3000);
```

#### Al superarla
El último cable entra. **Clac.**

Y el dragón se queda quieto, porque ya nadie pregunta si hay alguien. Las mil bocas se cierran, una por una, y lo que queda es una guirnalda de luces, larguísima, que va de ciudad en ciudad.

Telma no dice nada por un rato. Después se levanta. Nadie la había visto de pie. —Voy a subir —dice—. Hace trece años que quiero un **pan con miel**.

Nima se queda sola frente al tablero. Todo encendido. Todo en silencio. No: casi. Hay un cable al costado, el más viejo, que tiembla un poquito. Ella se acomoda los auriculares.

Suena.

—Central —dice—, buenas noches. Atiende **Nima**.

#### Imagen
- El tablero entero encendido en verde y dorado; Nima, de espaldas, sola, en la silla de la Operadora, con los auriculares de bronce.
- El dragón, ya en calma, es una guirnalda de luces que cruza un mapa de ciudades.
- Arriba, en un cuadro chico: Telma, en la Feria, muerde un pan con miel con los ojos cerrados.
