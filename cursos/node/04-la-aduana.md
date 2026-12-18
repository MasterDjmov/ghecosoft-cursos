# RAMA R04 · La aduana: validar y ordenar

```meta
tipo: tronco
posicion: 4
```

Revisar todo lo que llega antes de usarlo, avisar bien qué está mal y repartir el proyecto en capas: rutas, servicio y datos.

## R04-N01 · El hocico de Nicanora: las reglas

```meta
tipo: tema
padre: R03-N08
precio: 10
criatura: goblin
temas: node.validar
usa: node.express, node.middleware, web.seguridad
```

### Crónica

—Credenciales —repite Nima, a la mañana siguiente—. Dijiste que hoy hablábamos de credenciales.

—Después —dice {mentor}—. Primero, los paquetes. ¿De qué sirve saber **quién** los manda si nadie mira **qué** traen?

Señala la puerta por donde baja todo. Hay una mesa larga, una balanza y, detrás, una **osa hormiguera** con delantal gris y un hocico que no se termina nunca. Lo apoya en un paquete cerrado y cierra los ojos.

—Menos cinco faroles —dice—. Nadie manda **menos cinco** faroles.

Apoya el hocico en el siguiente. —Este dice «calle» y adentro no hay calle. Y este… —huele dos veces— este trae algo **que nadie declaró**.

—Se llama Nicanora —dice {mentor}—. Nunca le creyó a un paquete.

### Objetivos

- Escribir **reglas** con **`express-validator`**.
- Separar a quien **anota** los errores de quien **corta** el pedido.
- Contestar 400 con **todos** los errores juntos y con mensajes que ayudan.
- Limpiar los datos (**sanear**) y quedarse solo con los que fueron revisados.

### Antes de empezar

- R02-N04 (middlewares): `next()`, guardias y el orden.

### Explicación

#### Por qué se revisa en el servidor
«Pero si el formulario ya no deja mandar el campo vacío.» El formulario ayuda a quien escribe. A tu API se le puede hablar **sin el formulario**: con un archivo `.http`, con `curl` o con un programa. Se valida en los dos lados, y **el que manda es el servidor**.

Hasta ahora revisábamos con `if`. Con un campo está bien. Con ocho campos son veinte `if`, y cada ruta los escribe distinto.

#### Las reglas
El paquete se llama **`express-validator`** (`npm install express-validator`). Cada **regla** es un middleware que mira un campo:

```javascript
import { body } from 'express-validator';

body('calle').notEmpty()                   // el campo «calle» del cuerpo: que no esté vacío
body('potencia').isInt({ min: 0, max: 100 }) // un entero entre 0 y 100
```

Algunas que vas a usar mucho:

| Regla | Pide que sea |
|---|---|
| `.notEmpty()` | algo, no vacío |
| `.isInt({ min, max })` | un entero, entre esos límites |
| `.isFloat({ min })` | un número, con o sin decimales |
| `.isLength({ min, max })` | un texto de ese largo |
| `.isEmail()` | con forma de correo |
| `.isIn(['a', 'b'])` | uno de esa lista |

#### Las reglas anotan; no cortan
Esto confunde a todo el mundo la primera vez. Una regla que falla **anota** el error en el pedido y **lo deja seguir**. Hace falta alguien que lea lo anotado y corte:

```javascript
import { validationResult } from 'express-validator';

export function revisar(req, res, next) {
  const errores = validationResult(req);   // todo lo que anotaron las reglas
  if (errores.isEmpty()) return next();    // ¿vacío? Entonces pasa
  res.status(400).json({
    errores: errores.array().map((e) => ({ campo: e.path, mensaje: e.msg })),
  });
}
```

En la ruta van en este orden: **las reglas, el que corta, el trabajo**.

```javascript
app.post('/faroles', reglas, revisar, (req, res) => { … });
```

`reglas` puede ser una lista: Express acepta listas de middlewares.

#### Limpiar: los saneadores
Validar es **preguntar** si el dato sirve. **Sanear** es **arreglarlo**: `.trim()` le saca los espacios de las puntas y `.toInt()` lo convierte en número. Se encadenan con las reglas, y **se ejecutan en el orden en que los escribís**.

#### `bail`: basta con uno
Un campo vacío falla en `notEmpty` y también en `isLength`: dos mensajes por lo mismo. **`.bail()`** (abandonar) dice: si ya falló algo hasta acá, no sigas con este campo.

#### `matchedData`: solo lo que se revisó
`req.body` trae **todo** lo que mandaron, también lo que nadie esperaba. **`matchedData(req)`** devuelve solo los campos que tienen una regla y la pasaron, ya limpios. Es lo que conviene usar de ahí en más.

### Código de ejemplo

`index.js`

```javascript
import express from 'express';
import { body, matchedData } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const reglasPan = [
  body('gusto').trim().notEmpty().withMessage('Falta el gusto'),
  body('precio').isInt({ min: 1 }).withMessage('El precio es un entero, desde 1').toInt(),
];

app.post('/panes', reglasPan, revisar, (req, res) => {
  const pan = matchedData(req); // solo gusto y precio, ya limpios
  res.status(201).json(pan);
});

app.listen(3000);
```

`revisar.js`

```javascript
import { validationResult } from 'express-validator';

// Si alguna regla anotó un error, corta con 400 y los cuenta todos juntos
export function revisar(req, res, next) {
  const errores = validationResult(req);
  if (errores.isEmpty()) return next();
  res.status(400).json({ errores: errores.array().map((e) => ({ campo: e.path, mensaje: e.msg })) });
}
```

`pedidos.http`

```http
### Todo mal: los dos errores juntos
POST http://localhost:3000/panes
Content-Type: application/json

{ "gusto": "   ", "precio": -5 }

### Con espacios, un número como texto y un campo de más
POST http://localhost:3000/panes
Content-Type: application/json

{ "gusto": "  miel ", "precio": "900", "gratis": true }
```

### Salida esperada

```
→ POST /panes
← 400 Bad Request
{
  "errores": [
    { "campo": "gusto", "mensaje": "Falta el gusto" },
    { "campo": "precio", "mensaje": "El precio es un entero, desde 1" }
  ]
}

→ POST /panes
← 201 Created
{ "gusto": "miel", "precio": 900 }
```

### ¿Para qué sirve?

Cada formulario que completaste en tu vida pasó por algo así. Y cuando una página te dice «la clave tiene que tener 8 caracteres» y «el correo no es válido» **al mismo tiempo**, en lugar de retarte de a una, es porque alguien juntó los errores.

### Errores habituales

**Ogro: pasa todo, aunque esté mal.** Faltó `revisar`: las reglas anotan y nadie mira.

**Ogro: pasa todo, y `revisar` está.** Está **antes** que las reglas: cuando mira, todavía no hay nada anotado.

**Goblin: `isInt()` acepta el texto `"5"`.** Revisa la forma, no el tipo. Para que además quede como número, agregá `.toInt()`.

**Troll: dos mensajes del mismo campo.** Falta `.bail()`.

**Ogro: el mensaje dice `Invalid value`.** Falta `.withMessage('…')`, que va **pegado** a la regla que explica.

**Ogro: `trim` después de `notEmpty`.** Revisa primero y limpia después: un texto de puros espacios pasa.

### Prueba del sello

1. ¿Por qué hay que validar en el servidor, si el formulario ya valida?
2. ¿Qué hace una regla cuando el dato está mal?
3. ¿En qué orden van las reglas, `revisar` y la función de la ruta?
4. ¿Qué diferencia hay entre validar y sanear?
5. ¿De qué te protege `matchedData`?

### Referencias

- [express-validator](https://express-validator.github.io/docs/) · la documentación, en inglés
- [Todas las reglas](https://github.com/validatorjs/validator.js#validators) · la lista completa, en inglés

### Micro-misión R04-N01-P1 · Una sola pregunta

```meta
lugar: La mesa de la aduana
personajes: Nima, Nicanora
carta: Una regla | body('calle').notEmpty() · va en la ruta, antes de la función · la regla anota, no corta
recompensa: xp 10, oro 10
```

#### Escena
Nicanora corre la silla y le deja el lugar a Nima. —Empiece con una sola pregunta —dice—. *¿Esto trae algo?* Se sorprendería de cuántos paquetes vienen vacíos.

#### Gheco sugiere
`express-validator` es un paquete que trae **reglas** ya hechas para revisar lo que llega. **`body('precio')`** elige un campo del cuerpo, y lo que sigue es lo que se le pide:

```javascript
body('gusto').notEmpty()
```

`notEmpty` quiere decir «que no esté vacío». Una regla es un middleware: se pone en la ruta, entre la dirección y la función.

```javascript
app.post('/panes', body('gusto').notEmpty(), (req, res) => { … });
```

Si el dato está mal, la regla **lo anota** y deja seguir. Por eso adentro de la función ya está escrita la otra mitad: **`validationResult(req)`** (resultado de la validación) lee lo anotado, e `isEmpty()` pregunta si no hay nada. Si hay algo, 400.

#### Desafío
Agregale a la ruta la regla: `calle` no puede estar vacía.

#### Pasos
1. Tocá **Ejecutar**: el farol sin calle se crea igual.
2. Después de `'/faroles',` escribí `body('calle').notEmpty(),`.
3. Tocá **Ejecutar**: el primero tiene que dar 400, y el segundo, 201.

#### Pedidos
```http
### Sin calle
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "" }

### Con calle
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "norte" }
```

#### Código inicial
```javascript
import express from 'express';
import { body, validationResult } from 'express-validator';

const app = express();
app.use(express.json());

app.post('/faroles', (req, res) => {
  const errores = validationResult(req);
  if (!errores.isEmpty()) return res.status(400).json({ error: 'Hay datos que no sirven' });
  res.status(201).json({ calle: req.body.calle });
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /faroles
← 400 Bad Request
{ "error": "Hay datos que no sirven" }

→ POST /faroles
← 201 Created
{ "calle": "norte" }
```

#### Solución
```javascript
import express from 'express';
import { body, validationResult } from 'express-validator';

const app = express();
app.use(express.json());

app.post('/faroles', body('calle').notEmpty(), (req, res) => {
  const errores = validationResult(req);
  if (!errores.isEmpty()) return res.status(400).json({ error: 'Hay datos que no sirven' });
  res.status(201).json({ calle: req.body.calle });
});

app.listen(3000);
```

#### Al superarla
Nima apoya la nariz en el paquete, como vio hacer. No huele nada. —Ya le va a salir —dice Nicanora—. A mí me llevó cuarenta años.

#### Imagen
- Una aduana subterránea: mesa larga, balanza de bronce y montañas de paquetes; Nicanora, una osa hormiguera de delantal gris, con el hocico apoyado en uno.
- Nima, a su lado, acerca la nariz a otro paquete con mucha seriedad.

### Micro-misión R04-N01-P2 · Que se entienda

```meta
lugar: La mesa de la aduana
personajes: Nima, Nicanora, Rulo
criatura: ogro
carta: El mensaje de cada regla | .withMessage('…') va pegado a su regla · e.path: qué campo · e.msg: qué le pasa
recompensa: xp 10, oro 10
```

#### Escena
Un paquete vuelve a la Feria con un sello rojo: *Invalid value*. A los cinco minutos baja de nuevo, igual. Y otra vez. —El pobre no sabe qué está mal —dice Rulo—. ¿Ustedes sabrían?

#### Gheco sugiere
Si no decís nada, el mensaje de una regla es `Invalid value`: «valor inválido». No ayuda a nadie. Con **`.withMessage('…')`** (con el mensaje) se escribe uno propio, y va **pegado a la regla que explica**:

```javascript
body('gusto').notEmpty().withMessage('Falta el gusto')
```

Las reglas están en una lista, `reglas`, que se pasa entera a la ruta. La segunda usa **`isInt`**: que sea un número entero, con un mínimo (`min`) y un máximo (`max`).

De mostrar los errores se ocupa `revisar.js`, que ya está hecho: por cada uno cuenta el `campo` y el `mensaje`.

#### Desafío
Ponele su mensaje a cada regla: `Falta la calle` y `La potencia es un entero de 0 a 100`.

#### Pasos
1. Tocá **Ejecutar** y leé lo que le llega a quien pide.
2. Después de `notEmpty()`, agregá `.withMessage('Falta la calle')`.
3. Después de `isInt({ min: 0, max: 100 })`, agregá `.withMessage('La potencia es un entero de 0 a 100')`.
4. Tocá **Ejecutar**: los dos errores juntos, y claros.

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
### Los dos mal
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "", "potencia": 4000 }
```

#### Código inicial
```javascript
import express from 'express';
import { body } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const reglas = [
  body('calle').notEmpty(),
  body('potencia').isInt({ min: 0, max: 100 }),
];

app.post('/faroles', reglas, revisar, (req, res) => {
  res.status(201).json(req.body);
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /faroles
← 400 Bad Request
{
  "errores": [
    { "campo": "calle", "mensaje": "Falta la calle" },
    { "campo": "potencia", "mensaje": "La potencia es un entero de 0 a 100" }
  ]
}
```

#### Solución
```javascript
import express from 'express';
import { body } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const reglas = [
  body('calle').notEmpty().withMessage('Falta la calle'),
  body('potencia').isInt({ min: 0, max: 100 }).withMessage('La potencia es un entero de 0 a 100'),
];

app.post('/faroles', reglas, revisar, (req, res) => {
  res.status(201).json(req.body);
});

app.listen(3000);
```

#### Al superarla
El paquete sube con dos renglones prolijos. Baja una sola vez más, y baja bien. Adentro, además, viene un pan con miel. —Para la que escribe los carteles —lee Rulo.

#### Imagen
- Un paquete con una etiqueta clara de dos renglones sube por un tubo de cobre.
- Rulo muerde un pan con miel; Nicanora estira el hocico hacia él, disimulando.

### Micro-misión R04-N01-P3 · La barrera mal puesta

```meta
lugar: La cinta de la aduana
personajes: Nima, Quirque, Nicanora
criatura: ogro
carta: Reglas, revisar, trabajo | la regla anota · revisar lee lo anotado y corta · si va antes, todavía no hay nada anotado
recompensa: xp 15, monedas 3
```

#### Escena
Quirque vino de visita y ya está mirando el reloj con cara de disgusto. —La barrera —dice—. ¿La bajan **antes** de que la señora huela el paquete? ¿Y en base a qué deciden?

#### Gheco sugiere
Las reglas **anotan**; `revisar` lee lo anotado y **corta**. Son dos trabajos distintos, y uno necesita al otro.

Si `revisar` corre primero, mira una libreta en blanco: «ningún error, adelante». Después las reglas anotan todo, pero ya no hay nadie que lea.

Es el peor tipo de problema: no hay ningún mensaje y el código **parece** bien, porque están las dos cosas.

#### Desafío
Poné a `revisar` en su lugar.

#### Pasos
1. Tocá **Ejecutar**: un farol sin calle recibe un 201.
2. En `app.post`, dejá el orden `reglas, revisar,`.
3. Tocá **Ejecutar**: 400.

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
### Sin calle
POST http://localhost:3000/faroles
Content-Type: application/json

{ "potencia": 50 }
```

#### Código inicial
```javascript
import express from 'express';
import { body } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const reglas = [
  body('calle').notEmpty().withMessage('Falta la calle'),
  body('potencia').isInt({ min: 0, max: 100 }).withMessage('La potencia es un entero de 0 a 100'),
];

app.post('/faroles', revisar, reglas, (req, res) => {
  res.status(201).json(req.body);
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /faroles
← 400 Bad Request
{ "errores": [{ "campo": "calle", "mensaje": "Falta la calle" }] }
```

#### Solución
```javascript
import express from 'express';
import { body } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const reglas = [
  body('calle').notEmpty().withMessage('Falta la calle'),
  body('potencia').isInt({ min: 0, max: 100 }).withMessage('La potencia es un entero de 0 a 100'),
];

app.post('/faroles', reglas, revisar, (req, res) => {
  res.status(201).json(req.body);
});

app.listen(3000);
```

#### Al superarla
Quirque cierra la tapa del reloj. **Clic.** —El orden —dice, y acepta el mate que le ofrecen. Solo uno: tiene un tren.

#### Imagen
- Una barrera de bronce baja justo después de la mesa donde Nicanora huele un paquete.
- Quirque, con su gorra azul, asiente mirando el reloj.

### Micro-misión R04-N01-P4 · Puro espacio

```meta
lugar: La cinta de la aduana
personajes: Nima, Nicanora, Gheco
criatura: goblin
carta: trim y bail | .trim() limpia las puntas y va PRIMERO · .bail(): si ya falló, no sigas con este campo
recompensa: xp 15, monedas 3
```

#### Escena
Llega un paquete precioso, con moño. Nicanora lo huele. —Aire —dice—. Tres espacios y un moño. —Un goblin, desde atrás de la balanza, se ríe tapándose la boca.

#### Gheco sugiere
`'   '` no está vacío: tiene tres espacios. Por eso pasa `notEmpty`. **`.trim()`** (recortar) saca los espacios de las puntas. No pregunta nada: **arregla** el dato. A eso se le dice **sanear**.

Las cosas se ejecutan en el orden en que las escribís, así que limpiar va **primero**:

```javascript
body('gusto').trim().notEmpty().withMessage('Falta el gusto')
```

Queda otro problema: un texto vacío falla en `notEmpty` **y también** en `isLength` (que pide un largo). Dos retos por lo mismo. **`.bail()`** (abandonar) corta ahí: si ya falló algo, no sigue con ese campo.

#### Desafío
Que la calle de puros espacios dé un solo error, y que `  sur ` se guarde como `sur`.

#### Pasos
1. Tocá **Ejecutar**: el aire con moño pasa como si nada.
2. Después de `body('calle')`, agregá `.trim()`.
3. Tocá **Ejecutar**: ahora hay dos mensajes para el mismo campo.
4. Después de `.withMessage('Falta la calle')`, agregá `.bail()`. Tocá **Ejecutar**.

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
### Puro espacio
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "   " }

### Con espacios en las puntas
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "  sur " }
```

#### Código inicial
```javascript
import express from 'express';
import { body } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const reglas = [
  body('calle')
    .notEmpty().withMessage('Falta la calle')
    .isLength({ min: 3 }).withMessage('La calle tiene 3 letras o más'),
];

app.post('/faroles', reglas, revisar, (req, res) => {
  res.status(201).json(req.body);
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /faroles
← 400 Bad Request
{ "errores": [{ "campo": "calle", "mensaje": "Falta la calle" }] }

→ POST /faroles
← 201 Created
{ "calle": "sur" }
```

#### Solución
```javascript
import express from 'express';
import { body } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const reglas = [
  body('calle')
    .trim()
    .notEmpty().withMessage('Falta la calle').bail()
    .isLength({ min: 3 }).withMessage('La calle tiene 3 letras o más'),
];

app.post('/faroles', reglas, revisar, (req, res) => {
  res.status(201).json(req.body);
});

app.listen(3000);
```

#### Al superarla
El moño sale volando. El goblin se lo pone de corbata y se va muy digno. —Ese moño lo vi siete veces esta semana —dice Nicanora.

#### Imagen
- Una caja abierta, vacía, de la que sale solo aire; el moño vuela.
- Un goblin chiquito huye con el moño puesto de corbata.

### Micro-misión R04-N01-P5 · Lo que nadie declaró

```meta
lugar: El depósito de la aduana
personajes: Nima, Nicanora, Gheco
criatura: ogro
carta: matchedData | matchedData(req): solo los campos con regla, ya limpios · req.body trae todo, también lo que no pediste
recompensa: xp 15, monedas 4
```

#### Escena
Nicanora aparta un paquete. —Este declara una calle y una potencia. Las trae. Todo en orden. —Vuelve a oler—. Y trae **algo más**. Mire qué bien escondido.

#### Gheco sugiere
En el cuerpo puede venir cualquier cosa, también campos que nadie pidió. Acá mandan `"gratis": true`. No tiene ninguna regla, así que ninguna regla se queja, y con `req.body` se guarda igual.

**`matchedData(req)`** (los datos que coinciden) devuelve un objeto nuevo, solo con los campos que **tienen regla y la pasaron**:

```javascript
const pan = matchedData(req);
```

Otra ventaja: los datos vienen como los dejaron los saneadores. Con `.toInt()`, la potencia `"40"` llega como el número `40`.

#### Desafío
Guardá solo lo que fue revisado.

#### Pasos
1. Tocá **Ejecutar**: el farol se guardó con `gratis`.
2. Cambiá `...req.body` por `...matchedData(req)`. Los tres puntos copian adentro del objeto todos los campos del otro.
3. Tocá **Ejecutar**: `gratis` no está, y la potencia es un número, sin comillas.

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
### Con algo escondido
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "este", "potencia": "40", "gratis": true }
```

#### Código inicial
```javascript
import express from 'express';
import { body, matchedData } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const reglas = [
  body('calle').trim().notEmpty().withMessage('Falta la calle'),
  body('potencia').isInt({ min: 0, max: 100 }).withMessage('La potencia es un entero de 0 a 100').toInt(),
];

app.post('/faroles', reglas, revisar, (req, res) => {
  const farol = { id: 1, ...req.body };
  res.status(201).json(farol);
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /faroles
← 201 Created
{ "id": 1, "calle": "este", "potencia": 40 }
```

#### Solución
```javascript
import express from 'express';
import { body, matchedData } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const reglas = [
  body('calle').trim().notEmpty().withMessage('Falta la calle'),
  body('potencia').isInt({ min: 0, max: 100 }).withMessage('La potencia es un entero de 0 a 100').toInt(),
];

app.post('/faroles', reglas, revisar, (req, res) => {
  const farol = { id: 1, ...matchedData(req) };
  res.status(201).json(farol);
});

app.listen(3000);
```

#### Al superarla
Del fondo de la caja sale un papelito doblado en ocho: *gratis: sí*. La letra no es violeta. Es apretada, comercial, y huele a valija vieja.

Nicanora arruga el hocico entero, que es mucho arrugar. —**Doblefondo** —dice—. Volvió a la ruta.

#### Imagen
- Nicanora saca con el hocico un papelito escondido del doble fondo de una caja.
- Nima mira el papelito a contraluz; en la sombra, la silueta de una valija.

## R04-N02 · Las otras puertas: ruta, query y reglas propias

```meta
tipo: tema
padre: R04-N01
precio: 10
criatura: esqueleto
temas: node.validar
usa: node.express, web.http, web.api-rest
```

### Crónica

La aduana no tiene una puerta. Tiene tres.

Por la grande entran los paquetes: el **cuerpo**. Por la del costado, los que traen un número pintado en la frente: la **ruta**. Y por una ventanita, los que pasan gritando condiciones: la **query**. «¡La página dos!» «¡Los del norte!» «¡La página menos uno!»

—Durante años vigilé solo la grande —confiesa Nicanora—. ¿Por dónde cree que entraba Doblefondo?

### Objetivos

- Revisar la ruta con **`param`** y la query con **`query`**.
- Usar campos que pueden faltar, con **`optional`** y un valor por defecto.
- Aceptar solo valores de una lista con **`isIn`**.
- Escribir una regla propia con **`custom`**.
- Elegir bien entre **400**, **404** y **409**.

### Antes de empezar

- R04-N01: reglas, `revisar` y `matchedData`.

### Explicación

#### Tres puertas, las mismas reglas
| Función | Mira |
|---|---|
| `body('calle')` | el cuerpo: `req.body.calle` |
| `param('id')` | la ruta: `/faroles/:id` |
| `query('pagina')` | la query: `?pagina=2` |

Todo lo que entra por la ruta y por la query es **texto**. Por eso casi siempre van con `.toInt()`.

> En **Express 5**, `req.query` no se puede modificar: el `.toInt()` no cambia lo que hay ahí. Con `matchedData(req)` el valor llega convertido, y te olvidás del tema.

#### Lo que puede faltar
Nadie está obligado a mandar `?pagina=`. Con **`.optional()`** la regla se aplica **solo si el dato vino**. Va apenas elegís el campo:

```javascript
query('pagina').optional().isInt({ min: 1 }).toInt()
```

Y el valor por defecto se pone al leerlo: `const { pagina = 1 } = matchedData(req);`.

#### Una regla propia
Cuando no hay una regla hecha, se escribe con **`.custom`**. Recibe el valor y, aparte, el pedido entero, por si hay que comparar con otro campo:

```javascript
body('hasta').custom((hasta, { req }) => hasta > req.body.desde)
  .withMessage('«hasta» va después de «desde»')
```

Si devuelve algo verdadero, está bien. Si devuelve `false` o lanza un error, está mal. También puede ser una función `async`: ahí, para decir que está mal, tiene que **lanzar** un error.

#### ¿400, 404 o 409?
La validación mira **la forma** del dato. Que exista o no, lo sabe la base. Son preguntas distintas, con números distintos:

| Pregunta | Si falla |
|---|---|
| ¿El dato tiene sentido? (`/faroles/abc`) | **400** Bad Request |
| ¿Existe lo que pidieron? (`/faroles/999`) | **404** Not Found |
| ¿Choca con algo que ya está? (un nombre repetido) | **409** Conflict |

En ese orden: primero la forma, que es gratis, y después la base, que cuesta.

### Código de ejemplo

`index.js`

```javascript
import express from 'express';
import { matchedData, param, query } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
const panes = ['miel', 'nuez', 'queso', 'anís', 'pasas'];

const reglasLista = [
  query('pagina').optional().isInt({ min: 1 }).withMessage('La página es un entero, desde 1').toInt(),
  query('orden').optional().isIn(['nombre', 'llegada']).withMessage('Orden: nombre o llegada'),
];

app.get('/panes', reglasLista, revisar, (req, res) => {
  const { pagina = 1, orden = 'llegada' } = matchedData(req);
  const lista = orden === 'nombre' ? [...panes].sort() : panes;
  res.json({ pagina, panes: lista.slice((pagina - 1) * 2, pagina * 2) });
});

app.get('/panes/:numero', param('numero').isInt({ min: 1 }).withMessage('El número es un entero, desde 1'), revisar, (req, res) => {
  const pan = panes[req.params.numero - 1];
  if (!pan) return res.status(404).json({ error: 'No existe ese pan' });
  res.json({ pan });
});

app.listen(3000);
```

`revisar.js`

```javascript
import { validationResult } from 'express-validator';

// Si alguna regla anotó un error, corta con 400 y los cuenta todos juntos
export function revisar(req, res, next) {
  const errores = validationResult(req);
  if (errores.isEmpty()) return next();
  res.status(400).json({ errores: errores.array().map((e) => ({ campo: e.path, mensaje: e.msg })) });
}
```

`pedidos.http`

```http
### Sin nada: los valores por defecto
GET http://localhost:3000/panes

### Con condiciones
GET http://localhost:3000/panes?pagina=2&orden=nombre

### Condiciones que no existen
GET http://localhost:3000/panes?pagina=-1&orden=color

### Mal escrito: 400
GET http://localhost:3000/panes/dos

### Bien escrito, pero no está: 404
GET http://localhost:3000/panes/20
```

### Salida esperada

```
→ GET /panes
← 200 OK
{ "pagina": 1, "panes": ["miel", "nuez"] }

→ GET /panes?pagina=2&orden=nombre
← 200 OK
{ "pagina": 2, "panes": ["nuez", "pasas"] }

→ GET /panes?pagina=-1&orden=color
← 400 Bad Request
{
  "errores": [
    { "campo": "pagina", "mensaje": "La página es un entero, desde 1" },
    { "campo": "orden", "mensaje": "Orden: nombre o llegada" }
  ]
}

→ GET /panes/dos
← 400 Bad Request
{ "errores": [{ "campo": "numero", "mensaje": "El número es un entero, desde 1" }] }

→ GET /panes/20
← 404 Not Found
{ "error": "No existe ese pan" }
```

### ¿Para qué sirve?

Un programa que contesta «No existe ese turno» cuando en realidad escribiste mal la fecha te hace perder media hora. El número justo le dice a quien pide **qué tiene que hacer**: corregir, buscar otra cosa o elegir otro nombre.

### Errores habituales

**Goblin: la query convertida «no funciona».** En Express 5, leela de `matchedData(req)`, no de `req.query`.

**Ogro: sin `?pagina` da 400.** Falta `.optional()`.

**Ogro: `.optional()` al final.** Va **apenas** elegís el campo, antes que las otras reglas.

**Esqueleto: un 404 para un dato mal escrito.** Faltó la regla de `param`, y la base buscó un farol llamado «abc».

**Ogro: una regla `custom` `async` que devuelve `false`.** No se entera nadie: tiene que lanzar un error.

### Prueba del sello

1. ¿Qué función revisa `/faroles/:id`? ¿Y `?calle=sur`?
2. ¿Qué hace `.optional()`?
3. `/faroles/abc` y `/faroles/999`: ¿qué código para cada uno?
4. ¿Cuándo conviene una regla `custom`?
5. ¿Por qué se revisa la forma antes de preguntarle a la base?

### Referencias

- [Las cadenas de validación](https://express-validator.github.io/docs/guides/validation-chain) · en inglés
- [400, 404 y 409](https://developer.mozilla.org/es/docs/Web/HTTP/Status#respuestas_de_error_del_cliente) · MDN, en castellano

### Micro-misión R04-N02-P1 · El número en la frente

```meta
lugar: La puerta del costado
personajes: Nima, Nicanora
criatura: esqueleto
carta: param | param('id').isInt({ min: 1 }) revisa lo que va en la ruta · mal escrito: 400 · bien escrito y no está: 404
recompensa: xp 10, oro 10
```

#### Escena
Por la puerta del costado pasa un esqueleto de cable con un cartelito en la frente: *farol «abc»*. Rulo ya salió a buscarlo. Va por el tercer pasillo.

#### Gheco sugiere
Lo que viene en la ruta (`/faroles/:id`) también se revisa. En lugar de `body` se usa **`param`**, y el resto es igual:

```javascript
param('numero').isInt({ min: 1 }).withMessage('…')
```

¿Para qué, si igual iba a dar 404? Porque no es lo mismo. **404** dice «eso no está»: quien pide se queda pensando que lo borraron. **400** dice «lo escribiste mal»: lo corrige y listo.

#### Desafío
Agregá la regla del `id`, con el mensaje `El id es un entero, desde 1`.

#### Pasos
1. Tocá **Ejecutar**: con `abc` da 404.
2. Después de `'/faroles/:id',` escribí `param('id').isInt({ min: 1 }).withMessage('El id es un entero, desde 1'),`.
3. Tocá **Ejecutar**: `abc` da 400; 99, 404; y 2, el farol.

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
### Mal escrito
GET http://localhost:3000/faroles/abc

### Bien escrito, pero no está
GET http://localhost:3000/faroles/99

### Este sí
GET http://localhost:3000/faroles/2
```

#### Código inicial
```javascript
import express from 'express';
import { param } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
const faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

app.get('/faroles/:id', revisar, (req, res) => {
  const farol = faroles.find((f) => f.id === Number(req.params.id));
  if (!farol) return res.status(404).json({ error: 'No existe ese farol' });
  res.json(farol);
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles/abc
← 400 Bad Request
{ "errores": [{ "campo": "id", "mensaje": "El id es un entero, desde 1" }] }

→ GET /faroles/99
← 404 Not Found
{ "error": "No existe ese farol" }

→ GET /faroles/2
← 200 OK
{ "id": 2, "calle": "sur" }
```

#### Solución
```javascript
import express from 'express';
import { param } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
const faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

app.get('/faroles/:id', param('id').isInt({ min: 1 }).withMessage('El id es un entero, desde 1'), revisar, (req, res) => {
  const farol = faroles.find((f) => f.id === Number(req.params.id));
  if (!farol) return res.status(404).json({ error: 'No existe ese farol' });
  res.json(farol);
});

app.listen(3000);
```

#### Al superarla
Rulo vuelve sin aire. —¿Encontraste el farol «abc»? —No —jadea—, pero encontré una gorra. —Es la suya. Se le había caído en marzo.

#### Imagen
- Un esqueleto de cable pelado, con un cartel en la frente que dice «abc», parado frente a una puertita.
- Nicanora le señala la salida; Rulo llega corriendo con una gorra en la mano.

### Micro-misión R04-N02-P2 · La ventanita de los gritos

```meta
lugar: La ventanita de las condiciones
personajes: Nima, Rulo
criatura: goblin
carta: query y optional | query('pagina').optional().isInt({ min: 1 }).toInt() · el valor por defecto: const { pagina = 1 } = matchedData(req)
recompensa: xp 10, oro 10
```

#### Escena
—¡La página dos! —grita uno por la ventanita. —¡La página **menos uno**! —grita otro. —¡Los faroles! —grita una señora, que no tiene idea de que hay páginas, ni por qué tendría que saberlo.

#### Gheco sugiere
**`query('pagina')`** revisa lo que viene después del `?`. Como puede no venir, se le agrega **`.optional()`** (opcional): la regla se aplica **solo si el dato está**.

Al leerlo se le da un valor por defecto, con un `=` adentro de las llaves:

```javascript
const { cantidad = 10 } = matchedData(req);
```

Eso se lee: «sacá `cantidad`; y si no vino, que valga 10».

`slice(desde, hasta)` corta un pedazo de la lista. Acá muestra de a dos.

#### Desafío
Que `pagina` sea opcional y que, si no viene, valga 1.

#### Pasos
1. Tocá **Ejecutar**: la señora, que no pidió ninguna página, recibe un reto.
2. Después de `query('pagina')`, agregá `.optional()`.
3. Cambiá `{ pagina }` por `{ pagina = 1 }`. Tocá **Ejecutar**.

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
### Sin página
GET http://localhost:3000/faroles

### La dos
GET http://localhost:3000/faroles?pagina=2

### La menos uno
GET http://localhost:3000/faroles?pagina=-1
```

#### Código inicial
```javascript
import express from 'express';
import { matchedData, query } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
const faroles = ['Gota', 'Cometa', 'Brasa', 'Luna', 'Grillo'];

const reglas = [
  query('pagina').isInt({ min: 1 }).withMessage('La página es un entero, desde 1').toInt(),
];

app.get('/faroles', reglas, revisar, (req, res) => {
  const { pagina } = matchedData(req);
  res.json({ pagina, faroles: faroles.slice((pagina - 1) * 2, pagina * 2) });
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles
← 200 OK
{ "pagina": 1, "faroles": ["Gota", "Cometa"] }

→ GET /faroles?pagina=2
← 200 OK
{ "pagina": 2, "faroles": ["Brasa", "Luna"] }

→ GET /faroles?pagina=-1
← 400 Bad Request
{ "errores": [{ "campo": "pagina", "mensaje": "La página es un entero, desde 1" }] }
```

#### Solución
```javascript
import express from 'express';
import { matchedData, query } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
const faroles = ['Gota', 'Cometa', 'Brasa', 'Luna', 'Grillo'];

const reglas = [
  query('pagina').optional().isInt({ min: 1 }).withMessage('La página es un entero, desde 1').toInt(),
];

app.get('/faroles', reglas, revisar, (req, res) => {
  const { pagina = 1 } = matchedData(req);
  res.json({ pagina, faroles: faroles.slice((pagina - 1) * 2, pagina * 2) });
});

app.listen(3000);
```

#### Al superarla
—Gracias, nena —dice la señora. —¿Y la página menos uno? —pregunta el otro. Rulo se asoma a la ventanita. —Es donde guardamos a los que preguntan por la página menos uno.

#### Imagen
- Una ventanita redonda en una pared de cobre, con varias manos que asoman y gritan papelitos.
- Rulo, en puntas de pie, atiende; una señora de la Feria recibe su lista, contenta.

### Micro-misión R04-N02-P3 · Las calles que hay

```meta
lugar: La mesa de la aduana
personajes: Nima, Lucio, Nicanora
carta: isIn | .isIn(['a', 'b']) acepta solo valores de esa lista · el mensaje cuenta cuáles son
recompensa: xp 15, monedas 3
```

#### Escena
Lucio lee la etiqueta de un farol nuevo y se rasca la cabeza. —«Calle: de la esquina para allá». —La da vuelta—. ¿Para allá **dónde**?

#### Gheco sugiere
A veces un campo no puede ser cualquier texto, sino **uno de una lista corta**: un color, un estado, un turno. Para eso está **`isIn`** (está en):

```javascript
body('tamano').isIn(['chico', 'grande']).withMessage('Tamaño: chico o grande')
```

Un buen mensaje dice cuáles son las opciones. Con **`join(', ')`** se arma un texto con toda la lista, separada por comas, así no hay que escribirla dos veces. `calles` está declarada arriba.

#### Desafío
Que `calle` sea una de `calles`.

#### Pasos
1. Tocá **Ejecutar**: la calle «para allá» se crea.
2. Cambiá `.notEmpty()` por `.isIn(calles)`.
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
### Para allá
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "para allá" }

### Una que existe
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "oeste" }
```

#### Código inicial
```javascript
import express from 'express';
import { body, matchedData } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const calles = ['norte', 'sur', 'este', 'oeste'];
const reglas = [
  body('calle').notEmpty().withMessage(`La calle es una de estas: ${calles.join(', ')}`),
];

app.post('/faroles', reglas, revisar, (req, res) => {
  res.status(201).json(matchedData(req));
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /faroles
← 400 Bad Request
{
  "errores": [{ "campo": "calle", "mensaje": "La calle es una de estas: norte, sur, este, oeste" }]
}

→ POST /faroles
← 201 Created
{ "calle": "oeste" }
```

#### Solución
```javascript
import express from 'express';
import { body, matchedData } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const calles = ['norte', 'sur', 'este', 'oeste'];
const reglas = [
  body('calle').isIn(calles).withMessage(`La calle es una de estas: ${calles.join(', ')}`),
];

app.post('/faroles', reglas, revisar, (req, res) => {
  res.status(201).json(matchedData(req));
});

app.listen(3000);
```

#### Al superarla
—«Para allá» era el oeste —dice Lucio, orgulloso, cuando vuelve la etiqueta corregida—. Yo sabía. —No sabía.

#### Imagen
- Lucio, el farolero, con su libreta y un farol en la mano, mira un cartel con cuatro flechas: norte, sur, este, oeste.
- Nicanora tacha una etiqueta con un lápiz gigante.

### Micro-misión R04-N02-P4 · Se apaga antes de prenderse

```meta
lugar: La mesa de la aduana
personajes: Nima, Nicanora, Gheco
criatura: ogro
carta: Una regla propia | .custom((valor, { req }) => condición) · verdadero: pasa · con req.body se compara con otro campo
recompensa: xp 15, monedas 3
```

#### Escena
Un turno dice: *se prende a las 22, se apaga a las 6*. Otro: *se prende a las 20, se apaga a las 19*. Los números son todos buenos. El segundo farol, en cambio, no va a alumbrar nunca.

#### Gheco sugiere
Cada campo, solo, está bien. Lo que está mal es **uno comparado con el otro**. No hay una regla hecha para eso, así que se escribe con **`.custom`** (a medida).

Recibe una función con dos cosas: el valor del campo y, entre llaves, el pedido (`req`), para mirar los otros campos. Si la función devuelve `true`, pasa; si devuelve `false`, hay error:

```javascript
body('alto').custom((alto, { req }) => alto < req.body.ancho).withMessage('…')
```

Acá las horas se cuentan desde las seis de la tarde, para que la medianoche no moleste: 0 es las 18, 4 es las 22.

#### Desafío
Agregale a `apaga` una regla propia: tiene que ser mayor que `prende`.

#### Pasos
1. Tocá **Ejecutar**: los dos turnos pasan.
2. Donde está el comentario, agregá `.custom((apaga, { req }) => apaga > req.body.prende).withMessage('Se apaga después de prenderse')`.
3. Tocá **Ejecutar**: el segundo da 400.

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
### De la hora 4 a la 12
POST http://localhost:3000/turnos
Content-Type: application/json

{ "prende": 4, "apaga": 12 }

### De la hora 2 a la 1
POST http://localhost:3000/turnos
Content-Type: application/json

{ "prende": 2, "apaga": 1 }
```

#### Código inicial
```javascript
import express from 'express';
import { body, matchedData } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const reglas = [
  body('prende').isInt({ min: 0, max: 12 }).withMessage('La hora va de 0 a 12').toInt(),
  body('apaga')
    .isInt({ min: 0, max: 12 }).withMessage('La hora va de 0 a 12').toInt()
    // Acá, la regla propia: que apaga sea mayor que prende
];

app.post('/turnos', reglas, revisar, (req, res) => {
  res.status(201).json(matchedData(req));
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /turnos
← 201 Created
{ "prende": 4, "apaga": 12 }

→ POST /turnos
← 400 Bad Request
{ "errores": [{ "campo": "apaga", "mensaje": "Se apaga después de prenderse" }] }
```

#### Solución
```javascript
import express from 'express';
import { body, matchedData } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const reglas = [
  body('prende').isInt({ min: 0, max: 12 }).withMessage('La hora va de 0 a 12').toInt(),
  body('apaga')
    .isInt({ min: 0, max: 12 }).withMessage('La hora va de 0 a 12').toInt()
    .custom((apaga, { req }) => apaga > req.body.prende).withMessage('Se apaga después de prenderse')
];

app.post('/turnos', reglas, revisar, (req, res) => {
  res.status(201).json(matchedData(req));
});

app.listen(3000);
```

#### Al superarla
Nicanora mira a Nima, después al paquete, después a Nima. —Eso no lo huele cualquiera —dice—. Cada cosa estaba bien. Lo que olía mal era **la compañía**.

#### Imagen
- Dos relojes sobre la mesa: uno marca la hora de prender y otro la de apagar, al revés.
- Nicanora, impresionada, con las cejas en alto; Nima señala los dos relojes a la vez.

### Micro-misión R04-N02-P5 · Tres números para tres problemas

```meta
lugar: Las tres puertas de la aduana
personajes: Nima, Telma, Nicanora
criatura: ogro
carta: 400, 404 o 409 | 400: está mal escrito · 404: no existe · 409: choca con algo que ya está
recompensa: xp 15, monedas 4
```

#### Escena
—Le dijimos 400 a todo —cuenta Nima, contenta con la aduana nueva. Telma, sin girar la cabeza, enchufa un cable. —¿Y si lo escribió perfecto y el nombre ya estaba usado? ¿Qué tiene que corregir?

#### Gheco sugiere
Una regla revisa la **forma**. Que algo exista o esté repetido lo sabe la base, o acá, la lista. Cada problema tiene su número, porque quien pide tiene que hacer algo distinto:

- **400**: lo mandaste mal → **corregilo**.
- **404**: eso no existe → **buscá otro**.
- **409**: *conflict*, choca con algo que ya está → **elegí otro nombre**.

De la forma ya se ocupa `revisar`, que contesta 400. Las otras dos están en la función.

`some` pregunta si **alguno** de la lista cumple la condición.

#### Desafío
Poné el número que corresponde en cada `if`.

#### Pasos
1. Leé los dos `if`: ¿qué pregunta cada uno?
2. Para la calle que no existe, cambiá `400` por `404`. Para el modelo repetido, por `409`.
3. Tocá **Ejecutar**: cuatro pedidos, cuatro números distintos.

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
### Mal escrito
POST http://localhost:3000/calles/norte/faroles
Content-Type: application/json

{ "modelo": "" }

### Una calle que no existe
POST http://localhost:3000/calles/luna/faroles
Content-Type: application/json

{ "modelo": "Chispa" }

### Un modelo que ya está
POST http://localhost:3000/calles/norte/faroles
Content-Type: application/json

{ "modelo": "Gota" }

### Todo bien
POST http://localhost:3000/calles/norte/faroles
Content-Type: application/json

{ "modelo": "Chispa" }
```

#### Código inicial
```javascript
import express from 'express';
import { body } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const calles = ['norte', 'sur'];
const faroles = [{ modelo: 'Gota', calle: 'norte' }];

const regla = body('modelo').trim().notEmpty().withMessage('Falta el modelo');

app.post('/calles/:calle/faroles', regla, revisar, (req, res) => {
  const { calle } = req.params;
  const { modelo } = req.body;
  if (!calles.includes(calle)) return res.status(400).json({ error: 'No existe esa calle' });
  if (faroles.some((f) => f.modelo === modelo)) return res.status(400).json({ error: 'Ya hay un farol con ese modelo' });
  faroles.push({ modelo, calle });
  res.status(201).json({ modelo, calle });
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /calles/norte/faroles
← 400 Bad Request
{ "errores": [{ "campo": "modelo", "mensaje": "Falta el modelo" }] }

→ POST /calles/luna/faroles
← 404 Not Found
{ "error": "No existe esa calle" }

→ POST /calles/norte/faroles
← 409 Conflict
{ "error": "Ya hay un farol con ese modelo" }

→ POST /calles/norte/faroles
← 201 Created
{ "modelo": "Chispa", "calle": "norte" }
```

#### Solución
```javascript
import express from 'express';
import { body } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const calles = ['norte', 'sur'];
const faroles = [{ modelo: 'Gota', calle: 'norte' }];

const regla = body('modelo').trim().notEmpty().withMessage('Falta el modelo');

app.post('/calles/:calle/faroles', regla, revisar, (req, res) => {
  const { calle } = req.params;
  const { modelo } = req.body;
  if (!calles.includes(calle)) return res.status(404).json({ error: 'No existe esa calle' });
  if (faroles.some((f) => f.modelo === modelo)) return res.status(409).json({ error: 'Ya hay un farol con ese modelo' });
  faroles.push({ modelo, calle });
  res.status(201).json({ modelo, calle });
});

app.listen(3000);
```

#### Al superarla
Cuatro lámparas se prenden en el tablero, cada una de su color. El Contestador, desde su vagón, las va nombrando como si fueran sus hijas. —Cuatrocientos… cuatro cero cuatro… ¡**creado**!

#### Imagen
- Tres puertas de cobre con los números 400, 404 y 409 encendidos arriba, cada una de otro color.
- Nima reparte paquetes entre las tres; el Contestador, chiquito, aplaude con sus bracitos de alambre.

## R04-N03 · Tres pisos: rutas, servicio y datos

```meta
tipo: tema
padre: R04-N02
precio: 10
criatura: troll
temas: node.capas
usa: node.express, node.middleware, sql.desde-codigo, js.modulos
```

### Crónica

Detrás de la aduana hay un ascensor de tres botones: **Mostrador**, **Oficina**, **Archivo**.

—En el Mostrador se habla con la gente —explica {mentor}—. Se recibe, se contesta, se sonríe si hace falta. En la Oficina se **decide**. Y al Archivo baja uno solo, con una ficha en la mano.

Nima mira su plano. Ella puso las tres cosas en la misma habitación.

—Funciona —dice, a la defensiva.

—Funciona —acepta {mentor}—. Hasta el día que quieras cambiar el mostrador y se te venga abajo el archivo.

### Objetivos

- Repartir un proyecto en **tres capas**: rutas, servicio y datos.
- Saber **qué sabe cada una**, y qué no tiene por qué saber.
- Lanzar los errores desde el servicio y contestarlos en un solo lugar.
- Traducir los errores de la base a algo que se entienda.

### Antes de empezar

- R02-N05 (`Router` y archivos), R02-N06 (errores con su código) y R03-N03 (altas, bajas y cambios).

### Explicación

#### El problema
Una función de ruta que valida, decide, consulta la base y contesta **anda**. Pero si mañana hace falta crear un farol desde otro lado (un programa que los carga de un archivo, una prueba), no se puede: todo está pegado a `req` y a `res`.

#### Las tres capas
| Capa | Qué hace | Qué conoce |
|---|---|---|
| **Rutas** | recibe el pedido, valida la forma y contesta | `req`, `res` y al servicio |
| **Servicio** | las **decisiones**: qué se puede y qué no | los datos. **Nunca** `req` ni `res` |
| **Datos** | las consultas SQL, y nada más | la base |

Los pedidos van **hacia abajo**: la ruta llama al servicio, y el servicio a los datos. Nadie llama para arriba.

```
proyecto/
├── index.js           arma la aplicación
├── db.js              la conexión
├── fallo.js           errores con su código
├── rutas/faroles.js
├── servicios/faroles.js
└── datos/faroles.js
```

#### ¿Y cómo avisa el servicio que algo salió mal?
No puede hacer `res.status(404)`, porque no tiene `res`. **Lanza un error** con su código, como en el vagón de los errores:

```javascript
export async function obtener(id) {
  const farol = await datos.buscar(id);
  if (!farol) throw fallo(404, 'No existe ese farol');
  return farol;
}
```

Como Express 5 le lleva al manejador los errores de las funciones `async`, la ruta queda en un renglón:

```javascript
faroles.get('/:id', async (req, res) => res.json(await servicio.obtener(req.params.id)));
```

> Las palabras «ruta», «servicio» y «datos» cambian según el equipo. Vas a ver **controlador** (*controller*) para la función de la ruta, y **repositorio**, **DAO** o **modelo** para los datos. La idea es la misma: **cada cosa en su piso**.

#### ¿Siempre hacen falta tres?
No. Para una API de dos rutas, tres carpetas son más trabajo que ayuda. Se separan cuando el archivo empieza a costar: cuando buscás algo y no lo encontrás, o cuando copiaste el mismo pedazo dos veces.

### Código de ejemplo

`index.js`

```javascript
import express from 'express';
import { faroles } from './rutas/faroles.js';

const app = express();
app.use(express.json());
app.use('/faroles', faroles);

app.use((err, req, res, next) => {
  const status = err.status ?? 500;
  if (status >= 500) console.error(err.message);
  res.status(status).json({ error: status >= 500 ? 'Error en el servidor' : err.message });
});

app.listen(3000);
```

`rutas/faroles.js`

```javascript
// El mostrador: recibe y contesta
import { Router } from 'express';
import * as servicio from '../servicios/faroles.js';

export const faroles = Router();

faroles.get('/:id', async (req, res) => res.json(await servicio.obtener(req.params.id)));

faroles.delete('/:id', async (req, res) => {
  await servicio.borrar(req.params.id);
  res.status(204).end();
});
```

`servicios/faroles.js`

```javascript
// La oficina: decide
import * as datos from '../datos/faroles.js';
import { fallo } from '../fallo.js';

export async function obtener(id) {
  const farol = await datos.buscar(id);
  if (!farol) throw fallo(404, 'No existe ese farol');
  return farol;
}

export async function borrar(id) {
  const farol = await obtener(id); // si no está, ya lanza el 404
  if (farol.potencia > 0) throw fallo(409, 'Primero apagalo');
  await datos.borrar(id);
}
```

`datos/faroles.js`

```javascript
// El archivo: solo consultas
import { db } from '../db.js';

export async function buscar(id) {
  const [filas] = await db.execute('SELECT id, modelo, potencia FROM faroles WHERE id = ?', [id]);
  return filas[0];
}

export const borrar = (id) => db.execute('DELETE FROM faroles WHERE id = ?', [id]);
```

`fallo.js`

```javascript
export const fallo = (status, mensaje) => Object.assign(new Error(mensaje), { status });
```

`db.js`

```javascript
import mysql from 'mysql2/promise';

export const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_DATABASE,
});
```

`.env`

```
DB_HOST=localhost
DB_USER=central
DB_PASS=central123
DB_DATABASE=central
```

`base.sql`

```sql
CREATE DATABASE IF NOT EXISTS central;
USE central;

CREATE TABLE faroles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  modelo VARCHAR(45) NOT NULL UNIQUE,
  calle VARCHAR(30) NOT NULL,
  potencia INT NOT NULL DEFAULT 0
);

INSERT INTO faroles (modelo, calle, potencia) VALUES
  ('Gota', 'norte', 40), ('Cometa', 'sur', 60), ('Brasa', 'norte', 0),
  ('Luna', 'este', 80), ('Grillo', 'sur', 25);
```

`pedidos.http`

```http
### Uno
GET http://localhost:3000/faroles/4

### No está
GET http://localhost:3000/faroles/40

### Está prendido: no se puede
DELETE http://localhost:3000/faroles/4

### Está apagado
DELETE http://localhost:3000/faroles/3
```

### Salida esperada

```
→ GET /faroles/4
← 200 OK
{ "id": 4, "modelo": "Luna", "potencia": 80 }

→ GET /faroles/40
← 404 Not Found
{ "error": "No existe ese farol" }

→ DELETE /faroles/4
← 409 Conflict
{ "error": "Primero apagalo" }

→ DELETE /faroles/3
← 204 No Content
```

### ¿Para qué sirve?

Las empresas cambian de base, de página y de programa de celular. Las **decisiones** («no se borra un farol prendido») cambian mucho menos. Si están en su piso, se mudan enteras. Y se pueden probar sin encender ningún servidor.

`import * as datos from '…'` trae **todo** lo que exporta un archivo, en un solo objeto: se usa `datos.buscar(…)`, y al leerlo se sabe de qué piso viene.

### Errores habituales

**Troll: el servicio recibe `req` o `res`.** Ya no se puede usar desde otro lado. Pasale solo los datos que necesita.

**Orco: `Cannot read properties of undefined`** en el servicio. `datos.buscar` no encontró nada, y nadie lo revisó.

**Ogro: se contesta `{}`.** Faltó el `await` al llamar al servicio: se mandó la promesa, no el dato.

**Esqueleto: `Cannot find module '../fallo.js'`.** Desde una carpeta, para subir un piso va `../`.

**Troll: una consulta SQL en la ruta.** «Es una sola, es más rápido.» La próxima también va a ser una sola.

### Prueba del sello

1. ¿Qué hace cada una de las tres capas?
2. ¿Por qué el servicio no tiene que conocer `res`?
3. ¿Cómo avisa entonces que algo no existe?
4. ¿En qué capa va «el nombre es obligatorio»? ¿Y «no se borra un farol prendido»?
5. ¿Cuándo no conviene separar en capas?

### Referencias

- [Estructura de un proyecto de Express](https://expressjs.com/en/starter/faq.html) · Express, en inglés: no obliga a ninguna
- [Módulos de JavaScript](https://developer.mozilla.org/es/docs/Web/JavaScript/Guide/Modules) · MDN, en castellano

### Micro-misión R04-N03-P1 · El que baja solo

```meta
lugar: El ascensor, piso Archivo
personajes: Nima, Perpetua
criatura: esqueleto
carta: La capa de datos | un archivo con las consultas, y nada más · recibe un id, devuelve una fila · no sabe qué es un pedido
recompensa: xp 10, oro 10
```

#### Escena
El ascensor se abre en el archivo y bajan **once** personas, cada una con su ficha. Perpetua las mira. Las once miran a Perpetua. —Que baje **uno** —dice, al rato.

#### Gheco sugiere
Las consultas SQL van juntas en su propio archivo, dentro de la carpeta `datos`. Cada función hace **una** consulta y devuelve lo que encontró:

```javascript
export async function buscarPan(id) {
  const [filas] = await db.execute('SELECT * FROM panes WHERE id = ?', [id]);
  return filas[0];
}
```

Fijate lo que **no** hay: ni `req`, ni `res`, ni códigos. Si no encuentra nada, `filas[0]` es `undefined` y listo: qué hacer con eso lo decide otro.

Esta vez escribís `datos/faroles.js`. `index.js` ya lo usa.

#### Desafío
Completá `buscar(id)`: consulta el farol y devuelve la primera fila.

#### Pasos
1. `const [filas] = await db.execute('SELECT id, modelo, calle FROM faroles WHERE id = ?', [id]);`.
2. `return filas[0];`.
3. Tocá **Ejecutar**.

#### Archivo
datos/faroles.js

#### Archivos
index.js
```javascript
import express from 'express';
import * as datos from './datos/faroles.js';

const app = express();

app.get('/faroles/:id', async (req, res) => {
  const farol = await datos.buscar(req.params.id);
  if (!farol) return res.status(404).json({ error: 'No existe ese farol' });
  res.json(farol);
});

app.listen(3000);
```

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
DB_PASS=central123
DB_DATABASE=central
```

base.sql
```sql
CREATE DATABASE IF NOT EXISTS central;
USE central;

CREATE TABLE faroles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  modelo VARCHAR(45) NOT NULL UNIQUE,
  calle VARCHAR(30) NOT NULL,
  potencia INT NOT NULL DEFAULT 0
);

INSERT INTO faroles (modelo, calle, potencia) VALUES
  ('Gota', 'norte', 40), ('Cometa', 'sur', 60), ('Brasa', 'norte', 0),
  ('Luna', 'este', 80), ('Grillo', 'sur', 25);
```

#### Pedidos
```http
### El 2
GET http://localhost:3000/faroles/2

### El 20
GET http://localhost:3000/faroles/20
```

#### Código inicial
```javascript
import { db } from '../db.js';

export async function buscar(id) {
  // Consultá el farol por su id y devolvé la primera fila
}
```

#### Salida esperada
```
→ GET /faroles/2
← 200 OK
{ "id": 2, "modelo": "Cometa", "calle": "sur" }

→ GET /faroles/20
← 404 Not Found
{ "error": "No existe ese farol" }
```

#### Solución
```javascript
import { db } from '../db.js';

export async function buscar(id) {
  const [filas] = await db.execute('SELECT id, modelo, calle FROM faroles WHERE id = ?', [id]);
  return filas[0];
}
```

#### Al superarla
Baja uno solo, con una ficha. Perpetua la sella. Arriba, las otras diez personas descubren que tienen la tarde libre.

#### Imagen
- Un ascensor de bronce abierto en el archivo de hierro; adentro, once personas apretadas con fichas en la mano.
- Perpetua, la tortuga, levanta una pata con un dedo: uno solo.

### Micro-misión R04-N03-P2 · El que decide

```meta
lugar: El ascensor, piso Oficina
personajes: Nima, Telma
criatura: orco
carta: La capa de servicio | pide los datos, decide y devuelve · si algo está mal, lanza: throw fallo(404, '…')
recompensa: xp 10, oro 10
```

#### Escena
En la Oficina hay un escritorio, una lámpara y un sello que dice **NO**. —¿Solo «no»? —pregunta Nima. —El «sí» no hace falta sellarlo —dice Telma.

#### Gheco sugiere
El **servicio** es la capa que **decide**. Le pide los datos al archivo y resuelve: ¿existe?, ¿se puede? Si todo está bien, devuelve el resultado. Si no, **lanza** un error con su código:

```javascript
if (!pan) throw fallo(404, 'No existe ese pan');
```

`fallo` está en `fallo.js` y hace un error que lleva anotado el número. `throw` corta la función ahí mismo, y el error viaja hasta el manejador de `index.js`, que contesta.

`datos.buscar(id)` devuelve el farol, o `undefined` si no está.

#### Desafío
En `servicios/faroles.js`, lanzá el 404 si el farol no existe.

#### Pasos
1. Tocá **Ejecutar**: el 40 no existe y contesta un 200 vacío.
2. Antes del `return`, escribí `if (!farol) throw fallo(404, 'No existe ese farol');`.
3. Tocá **Ejecutar**.

#### Archivo
servicios/faroles.js

#### Archivos
index.js
```javascript
import express from 'express';
import * as servicio from './servicios/faroles.js';

const app = express();

app.get('/faroles/:id', async (req, res) => res.json(await servicio.obtener(req.params.id)));

app.use((err, req, res, next) => {
  res.status(err.status ?? 500).json({ error: err.status ? err.message : 'Error en el servidor' });
});

app.listen(3000);
```

datos/faroles.js
```javascript
import { db } from '../db.js';

export async function buscar(id) {
  const [filas] = await db.execute('SELECT id, modelo, calle FROM faroles WHERE id = ?', [id]);
  return filas[0];
}
```

fallo.js
```javascript
export const fallo = (status, mensaje) => Object.assign(new Error(mensaje), { status });
```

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
DB_PASS=central123
DB_DATABASE=central
```

base.sql
```sql
CREATE DATABASE IF NOT EXISTS central;
USE central;

CREATE TABLE faroles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  modelo VARCHAR(45) NOT NULL UNIQUE,
  calle VARCHAR(30) NOT NULL,
  potencia INT NOT NULL DEFAULT 0
);

INSERT INTO faroles (modelo, calle, potencia) VALUES
  ('Gota', 'norte', 40), ('Cometa', 'sur', 60), ('Brasa', 'norte', 0),
  ('Luna', 'este', 80), ('Grillo', 'sur', 25);
```

#### Pedidos
```http
### El 4
GET http://localhost:3000/faroles/4

### El 40
GET http://localhost:3000/faroles/40
```

#### Código inicial
```javascript
import * as datos from '../datos/faroles.js';
import { fallo } from '../fallo.js';

export async function obtener(id) {
  const farol = await datos.buscar(id);
  return farol;
}
```

#### Salida esperada
```
→ GET /faroles/4
← 200 OK
{ "id": 4, "modelo": "Luna", "calle": "este" }

→ GET /faroles/40
← 404 Not Found
{ "error": "No existe ese farol" }
```

#### Solución
```javascript
import * as datos from '../datos/faroles.js';
import { fallo } from '../fallo.js';

export async function obtener(id) {
  const farol = await datos.buscar(id);
  if (!farol) throw fallo(404, 'No existe ese farol');
  return farol;
}
```

#### Al superarla
**¡NO!**, sella Nima, y casi rompe la mesa. Le gustó. Telma le corre el sello unos centímetros, por las dudas.

#### Imagen
- Una oficina chiquita en lo alto de la Central, con una lámpara verde y un sello enorme que dice NO.
- Nima lo estampa con las dos manos; Telma, divertida, sostiene la mesa con tres brazos.

### Micro-misión R04-N03-P3 · El teléfono de otro piso

```meta
lugar: El ascensor, entre dos pisos
personajes: Nima, Rulo, Gheco
criatura: troll
carta: El servicio no conoce res | recibe datos, devuelve datos y lanza errores · así se usa desde una ruta, una prueba o un programa
recompensa: xp 15, monedas 3
```

#### Escena
Rulo quiere apagar los faroles **a mano**, sin que nadie llame. Entra a la Oficina y aprieta el botón. —¿Y el pedido? —pregunta un troll sentado en el escritorio—. ¿Y el mostrador? Yo le contesto **al mostrador**. —¡Pero si estoy yo solo! —dice Rulo.

#### Gheco sugiere
Este servicio recibe `res` y contesta él mismo. Con la ruta anda bien. Pero Rulo lo quiere usar desde un programa común, sin servidor: no tiene ningún `res` para pasarle.

La regla: el servicio recibe **datos** y devuelve **datos**. Si algo está mal, **lanza**. Contestar es trabajo de la ruta.

Mirá `index.js`: llama a `apagar(1)` y a `apagar(9)`, y al segundo lo espera con `try` y `catch`.

#### Desafío
Sacale `res` al servicio: que lance el 404 y devuelva el farol.

#### Pasos
1. Tocá **Ejecutar** y leé el error: `res` no está.
2. Cambiá `apagar(id, res)` por `apagar(id)`.
3. El renglón del 404 pasa a ser `if (!farol) throw fallo(404, 'No existe ese farol');`.
4. Al final, en lugar de `res.json(farol);` va `return farol;`. Tocá **Ejecutar**.

#### Archivo
servicios/faroles.js

#### Archivos
index.js
```javascript
// Un programa suelto: no hay servidor, ni pedidos, ni res
import { apagar } from './servicios/faroles.js';

try {
  console.log('Apagado:', apagar(1));
  console.log('Apagado:', apagar(9));
} catch (error) {
  console.log(`${error.status ?? 'Se rompió'}: ${error.message}`);
}
```

fallo.js
```javascript
export const fallo = (status, mensaje) => Object.assign(new Error(mensaje), { status });
```

#### Código inicial
```javascript
import { fallo } from '../fallo.js';

const faroles = [{ id: 1, calle: 'norte', potencia: 60 }];

export function apagar(id, res) {
  const farol = faroles.find((f) => f.id === id);
  if (!farol) return res.status(404).json({ error: 'No existe ese farol' });
  farol.potencia = 0;
  res.json(farol);
}
```

#### Salida esperada
```
Apagado: { id: 1, calle: 'norte', potencia: 0 }
404: No existe ese farol
```

#### Solución
```javascript
import { fallo } from '../fallo.js';

const faroles = [{ id: 1, calle: 'norte', potencia: 60 }];

export function apagar(id) {
  const farol = faroles.find((f) => f.id === id);
  if (!farol) throw fallo(404, 'No existe ese farol');
  farol.potencia = 0;
  return farol;
}
```

#### Al superarla
Rulo aprieta el botón y la calle norte se apaga. —¡Anda! —grita, feliz, a oscuras. Se oye que se choca con algo—. Anda **demasiado** bien.

#### Imagen
- Un troll sentado en el escritorio de la Oficina, con un teléfono sin cable, desorientado.
- Rulo aprieta un botón enorme; por la ventana, una calle de faroles se apaga.

### Micro-misión R04-N03-P4 · El mostrador flaquito

```meta
lugar: El ascensor, piso Mostrador
personajes: Nima, Nicanora, Quirque
criatura: ogro
carta: La capa de rutas | reglas, revisar y una función de dos renglones: llama al servicio y contesta
recompensa: xp 15, monedas 3
```

#### Escena
—¿Y acá arriba qué queda? —pregunta Nima. Quirque pasa el dedo por el mostrador, brillante, sin un solo papel. —Lo mejor que le puede pasar a un mostrador —dice—. **Poco**.

#### Gheco sugiere
A la ruta le quedan tres trabajos: revisar la forma, llamar al servicio y contestar con el código que toca.

```javascript
panes.post('/', reglas, revisar, async (req, res) => {
  res.status(201).json(await servicio.hornear(matchedData(req)));
});
```

Leelo de adentro para afuera: `matchedData(req)` son los datos revisados; con eso trabaja el servicio; se lo espera con **`await`**, y el resultado se contesta con 201.

Las reglas, `revisar` y el servicio ya están hechos.

#### Desafío
En `rutas/faroles.js`, escribí la función del POST en un renglón.

#### Pasos
1. Adentro de la función: `res.status(201).json(await servicio.crear(matchedData(req)));`.
2. Tocá **Ejecutar**: 201, 400 y 409. ¿En qué capa nació cada uno?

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

app.use((err, req, res, next) => {
  res.status(err.status ?? 500).json({ error: err.status ? err.message : 'Error en el servidor' });
});

app.listen(3000);
```

servicios/faroles.js
```javascript
import { fallo } from '../fallo.js';

const lista = [{ id: 1, modelo: 'Gota', calle: 'norte' }];

export async function crear({ modelo, calle }) {
  if (lista.some((f) => f.modelo === modelo)) throw fallo(409, 'Ya hay un farol con ese modelo');
  const nuevo = { id: lista.length + 1, modelo, calle };
  lista.push(nuevo);
  return nuevo;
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

fallo.js
```javascript
export const fallo = (status, mensaje) => Object.assign(new Error(mensaje), { status });
```

#### Pedidos
```http
### Uno nuevo
POST http://localhost:3000/faroles
Content-Type: application/json

{ "modelo": "Chispa", "calle": "sur" }

### Le falta la calle
POST http://localhost:3000/faroles
Content-Type: application/json

{ "modelo": "Faro" }

### Repetido
POST http://localhost:3000/faroles
Content-Type: application/json

{ "modelo": "Gota", "calle": "sur" }
```

#### Código inicial
```javascript
import { Router } from 'express';
import { body, matchedData } from 'express-validator';
import { revisar } from '../revisar.js';
import * as servicio from '../servicios/faroles.js';

export const faroles = Router();

const reglas = [
  body('modelo').trim().notEmpty().withMessage('Falta el modelo'),
  body('calle').trim().notEmpty().withMessage('Falta la calle'),
];

faroles.post('/', reglas, revisar, async (req, res) => {
  // Un renglón: que el servicio cree el farol con los datos revisados, y contestalo con 201
});
```

#### Salida esperada
```
→ POST /faroles
← 201 Created
{ "id": 2, "modelo": "Chispa", "calle": "sur" }

→ POST /faroles
← 400 Bad Request
{ "errores": [{ "campo": "calle", "mensaje": "Falta la calle" }] }

→ POST /faroles
← 409 Conflict
{ "error": "Ya hay un farol con ese modelo" }
```

#### Solución
```javascript
import { Router } from 'express';
import { body, matchedData } from 'express-validator';
import { revisar } from '../revisar.js';
import * as servicio from '../servicios/faroles.js';

export const faroles = Router();

const reglas = [
  body('modelo').trim().notEmpty().withMessage('Falta el modelo'),
  body('calle').trim().notEmpty().withMessage('Falta la calle'),
];

faroles.post('/', reglas, revisar, async (req, res) => {
  res.status(201).json(await servicio.crear(matchedData(req)));
});
```

#### Al superarla
Quirque apoya el reloj sobre el mostrador vacío y lo escucha. —¿Oye? —dice. —No se oye nada. —**Exacto**.

#### Imagen
- Un mostrador de bronce brillante y vacío, con un solo timbre.
- Quirque, emocionado, apoya la oreja en la madera; detrás, el ascensor con sus tres botones encendidos.

### Micro-misión R04-N03-P5 · Traducir a la tortuga

```meta
lugar: El ascensor, piso Oficina
personajes: Nima, Perpetua, Telma
criatura: goblin
carta: Errores de la base | error.code === 'ER_DUP_ENTRY' → 409 · si es otro: throw error, que siga su camino
recompensa: xp 15, monedas 4
```

#### Escena
Perpetua manda un papel para arriba: *ER_DUP_ENTRY*. Nima lo da vuelta. Del otro lado no hay nada. —¿Está enojada? —No —dice Telma—. Está diciendo «repetido» en su idioma.

#### Gheco sugiere
Para saber si un modelo está repetido se podría consultar antes de guardar. Pero entre la pregunta y el `INSERT`, otro puede meterse en el medio. Lo seguro es **dejar que la base decida**: la columna `modelo` es `UNIQUE` (única), y si se repite, el `INSERT` falla con un código: `ER_DUP_ENTRY`.

Ese error viene de la base y no tiene `status`, así que terminaría en un 500. El servicio lo **traduce**:

```javascript
try {
  return await datos.guardar(pan);
} catch (error) {
  if (error.code === 'ER_DUP_ENTRY') throw fallo(409, '…');
  throw error;
}
```

El último `throw error` es importante. Si el problema era **otro**, no hay que taparlo: se lo vuelve a lanzar y que siga su camino.

#### Desafío
En el `catch`, traducí el repetido a un 409 con `Ya hay un farol con ese modelo`.

#### Pasos
1. Tocá **Ejecutar**: el repetido da 500, como si el problema fuera nuestro.
2. Arriba de `throw error;` escribí `if (error.code === 'ER_DUP_ENTRY') throw fallo(409, 'Ya hay un farol con ese modelo');`.
3. Tocá **Ejecutar**.

#### Archivo
servicios/faroles.js

#### Archivos
index.js
```javascript
import express from 'express';
import * as servicio from './servicios/faroles.js';

const app = express();
app.use(express.json());

app.post('/faroles', async (req, res) => {
  const { modelo, calle } = req.body;
  res.status(201).json(await servicio.crear({ modelo, calle }));
});

app.use((err, req, res, next) => {
  res.status(err.status ?? 500).json({ error: err.status ? err.message : 'Error en el servidor' });
});

app.listen(3000);
```

datos/faroles.js
```javascript
import { db } from '../db.js';

export async function guardar({ modelo, calle }) {
  const [resultado] = await db.execute('INSERT INTO faroles (modelo, calle) VALUES (?, ?)', [modelo, calle]);
  return { id: resultado.insertId, modelo, calle };
}
```

fallo.js
```javascript
export const fallo = (status, mensaje) => Object.assign(new Error(mensaje), { status });
```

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
DB_PASS=central123
DB_DATABASE=central
```

base.sql
```sql
CREATE DATABASE IF NOT EXISTS central;
USE central;

CREATE TABLE faroles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  modelo VARCHAR(45) NOT NULL UNIQUE,
  calle VARCHAR(30) NOT NULL,
  potencia INT NOT NULL DEFAULT 0
);

INSERT INTO faroles (modelo, calle, potencia) VALUES
  ('Gota', 'norte', 40), ('Cometa', 'sur', 60), ('Brasa', 'norte', 0),
  ('Luna', 'este', 80), ('Grillo', 'sur', 25);
```

#### Pedidos
```http
### Uno nuevo
POST http://localhost:3000/faroles
Content-Type: application/json

{ "modelo": "Chispa", "calle": "oeste" }

### Uno repetido
POST http://localhost:3000/faroles
Content-Type: application/json

{ "modelo": "Luna", "calle": "oeste" }
```

#### Código inicial
```javascript
import * as datos from '../datos/faroles.js';
import { fallo } from '../fallo.js';

export async function crear(farol) {
  try {
    return await datos.guardar(farol);
  } catch (error) {
    throw error;
  }
}
```

#### Salida esperada
```
→ POST /faroles
← 201 Created
{ "id": 6, "modelo": "Chispa", "calle": "oeste" }

→ POST /faroles
← 409 Conflict
{ "error": "Ya hay un farol con ese modelo" }
```

#### Solución
```javascript
import * as datos from '../datos/faroles.js';
import { fallo } from '../fallo.js';

export async function crear(farol) {
  try {
    return await datos.guardar(farol);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') throw fallo(409, 'Ya hay un farol con ese modelo');
    throw error;
  }
}
```

#### Al superarla
Nima empieza un cuadernito: **Diccionario tortuga–gente**. Primera entrada: *ER_DUP_ENTRY: «ya hay uno, querida»*. Perpetua lo lee. Tarda. —«Querida» no dije —aclara. Pero no lo tacha.

#### Imagen
- Un papelito con un código indescifrable sube por un tubo de cobre desde el archivo.
- Nima escribe un diccionario en un cuaderno; Perpetua, desde abajo, la mira por arriba de los anteojos.

## R04-N04 · Jefe: Doblefondo

```meta
tipo: jefe
padre: R04-N03
precio: 10
criatura: goblin
insignia: Olfato de Aduana
insignia_descripcion: Nada entró sin declarar: le encontraste a Doblefondo los cuatro fondos falsos de la valija.
usa: node.validar, node.capas, node.middleware
```

### Crónica

Es un goblin petiso, de bigote finito y saco a cuadros, que arrastra una valija más grande que él. Tiene la sonrisa de quien ya te vendió algo.

—¡Señorita! —dice **Doblefondo**—. Qué aduana tan elegante. Traigo mercadería **casi** buena. Casi entera, casi nueva, casi legal.

Nicanora se para. Es la primera vez que Nima la ve parada: llega al techo.

—Doce años —dice la osa—. Doce años hace que esa valija pasa por mi mesa, y siempre hay **un fondo más**.

—Cuatro, hoy —confiesa Doblefondo, y la apoya con cariño—. Soy un profesional. Encuéntrelos, y le juro por mi bigote que me jubilo.

### Objetivos

- Encontrar por dónde se cuela un dato en una aplicación **que ya valida**.
- Juntar lo de la rama: reglas, `revisar`, `matchedData` y capas.
- Revisar una **lista** de cosas, con `isArray` y `*`.

### Antes de empezar

- R04-N01, R04-N02 y R04-N03.

### Explicación

#### Cómo encarar a este jefe
Doblefondo no ataca aduanas sin vigilancia: eso es muy fácil. Ataca las que **creen** estar cerradas. Las cuatro fases tienen reglas, y en las cuatro algo se cuela.

| Fondo | El síntoma | Dónde mirar |
|---|---|---|
| 1 | hay reglas, pero pasa cualquier cosa | ¿alguien **lee** lo anotado? |
| 2 | se guarda un campo que no tiene regla | `req.body` en lugar de `matchedData` |
| 3 | `"5"` más `3` da `53` | la regla acepta el texto: falta convertir |
| 4 | el paquete es una lista, y nadie abrió lo de adentro | `isArray` y `*` |

#### Revisar una lista
Cuando un campo es una lista, primero se revisa que lo sea y después, **cada cosa**. El asterisco quiere decir «todos los elementos»:

```javascript
body('panes').isArray({ min: 1 }).withMessage('Mandá al menos un pan')
body('panes.*.cantidad').isInt({ min: 1 }).withMessage('La cantidad es un entero, desde 1')
```

Si falla el tercero, en el error el campo es `panes[2].cantidad`: quien pide sabe cuál corregir.

### Micro-misión R04-N04-P1 · Primer fondo: la libreta que nadie lee

```meta
lugar: La mesa de la aduana
personajes: Nima, Doblefondo, Nicanora
criatura: goblin
carta: Las reglas solas no alcanzan | reglas + revisar, en CADA ruta que recibe datos
recompensa: xp 15, monedas 3
```

#### Escena
—Al crear, impecable —dice Doblefondo, abriendo la valija—. No pude. Pero al **cambiar**… —Saca un farol de potencia *muchísima*—. Al cambiar me recibieron de lo más bien.

#### Gheco sugiere
Fase 1. Hay dos rutas que reciben datos: POST crea y PATCH cambia una parte. Las dos tienen su regla. Pero una regla solo **anota**.

Compará los dos renglones, palabra por palabra. ¿Qué tiene uno que no tiene el otro?

#### Desafío
Cerrá el PATCH.

#### Pasos
1. Tocá **Ejecutar**: el cambio malo da 200.
2. En `app.patch`, después de la regla, agregá `revisar,`.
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
### Crear, mal
POST http://localhost:3000/faroles
Content-Type: application/json

{ "potencia": "muchísima" }

### Cambiar, mal
PATCH http://localhost:3000/faroles/1
Content-Type: application/json

{ "potencia": "muchísima" }

### Cambiar, bien
PATCH http://localhost:3000/faroles/1
Content-Type: application/json

{ "potencia": 80 }
```

#### Código inicial
```javascript
import express from 'express';
import { body } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const farol = { id: 1, potencia: 40 };
const regla = body('potencia').isInt({ min: 0, max: 100 }).withMessage('La potencia es un entero de 0 a 100');

app.post('/faroles', regla, revisar, (req, res) => {
  res.status(201).json({ id: 2, potencia: req.body.potencia });
});

app.patch('/faroles/1', regla, (req, res) => {
  farol.potencia = req.body.potencia;
  res.json(farol);
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /faroles
← 400 Bad Request
{ "errores": [{ "campo": "potencia", "mensaje": "La potencia es un entero de 0 a 100" }] }

→ PATCH /faroles/1
← 400 Bad Request
{ "errores": [{ "campo": "potencia", "mensaje": "La potencia es un entero de 0 a 100" }] }

→ PATCH /faroles/1
← 200 OK
{ "id": 1, "potencia": 80 }
```

#### Solución
```javascript
import express from 'express';
import { body } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const farol = { id: 1, potencia: 40 };
const regla = body('potencia').isInt({ min: 0, max: 100 }).withMessage('La potencia es un entero de 0 a 100');

app.post('/faroles', regla, revisar, (req, res) => {
  res.status(201).json({ id: 2, potencia: req.body.potencia });
});

app.patch('/faroles/1', regla, revisar, (req, res) => {
  farol.potencia = req.body.potencia;
  res.json(farol);
});

app.listen(3000);
```

#### Al superarla
**Clac.** Se cierra el primer fondo. —Ese era el de los principiantes —dice Doblefondo, alisándose el bigote. Le tembló un poquito.

#### Imagen
- Doblefondo, un goblin petiso de bigote finito y saco a cuadros, con una valija enorme abierta sobre la mesa.
- Nicanora, parada, altísima, toca el techo con el hocico; Nima cierra una tapa de la valija.

### Micro-misión R04-N04-P2 · Segundo fondo: lo que viene de regalo

```meta
lugar: La mesa de la aduana
personajes: Nima, Doblefondo, Gheco
criatura: goblin
carta: El campo de regalo | ...req.body pisa lo que ya habías puesto · ...matchedData(req), solo lo declarado
recompensa: xp 15, monedas 3
```

#### Escena
—Calle, sí. Potencia, también. ¿Ve? Declarado. —Doblefondo sonríe con todos los dientes—. Y de regalo, una cosita: el farol ya viene **pagado**. Y con el número uno, que trae suerte.

#### Gheco sugiere
Fase 2. El servidor arma el farol con su `id` y con `pagado: false`, y **después** le copia encima todo `req.body`. Si el cuerpo trae un `id` o un `pagado`, pisa los nuestros. Así se roban cosas de verdad: se llama **asignación masiva**.

No hay que perseguir campo por campo los que no querés. Se aceptan **solo los declarados**.

#### Desafío
Que nadie elija su `id` ni se dé por pagado.

#### Pasos
1. Tocá **Ejecutar** y mirá qué farol se guardó.
2. Cambiá `...req.body` por `...matchedData(req)`.
3. Tocá **Ejecutar**: `id` 2 y `pagado` en `false`.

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
### Con regalo
POST http://localhost:3000/faroles
Content-Type: application/json

{ "calle": "sur", "potencia": 60, "pagado": true, "id": 1 }
```

#### Código inicial
```javascript
import express from 'express';
import { body, matchedData } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const faroles = [{ id: 1, pagado: true, calle: 'norte', potencia: 40 }];
const reglas = [
  body('calle').trim().notEmpty().withMessage('Falta la calle'),
  body('potencia').isInt({ min: 0, max: 100 }).withMessage('La potencia es un entero de 0 a 100').toInt(),
];

app.post('/faroles', reglas, revisar, (req, res) => {
  const nuevo = { id: faroles.length + 1, pagado: false, ...req.body };
  faroles.push(nuevo);
  res.status(201).json(nuevo);
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /faroles
← 201 Created
{ "id": 2, "pagado": false, "calle": "sur", "potencia": 60 }
```

#### Solución
```javascript
import express from 'express';
import { body, matchedData } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const faroles = [{ id: 1, pagado: true, calle: 'norte', potencia: 40 }];
const reglas = [
  body('calle').trim().notEmpty().withMessage('Falta la calle'),
  body('potencia').isInt({ min: 0, max: 100 }).withMessage('La potencia es un entero de 0 a 100').toInt(),
];

app.post('/faroles', reglas, revisar, (req, res) => {
  const nuevo = { id: faroles.length + 1, pagado: false, ...matchedData(req) };
  faroles.push(nuevo);
  res.status(201).json(nuevo);
});

app.listen(3000);
```

#### Al superarla
**Clac.** Segundo fondo. El regalo queda sobre la mesa, con su moño. Nicanora lo huele de lejos. —Conozco ese moño —dice.

#### Imagen
- Un paquete de regalo con un moño muy usado, abierto: adentro, un sello falso que dice PAGADO.
- Doblefondo se seca la frente con un pañuelo a cuadros.

### Micro-misión R04-N04-P3 · Tercer fondo: un cinco que no es un cinco

```meta
lugar: La balanza de la aduana
personajes: Nima, Doblefondo, Nicanora
criatura: goblin
carta: Validar y convertir | isInt acepta "5" · con .toInt() queda 5 · '5' + 3 es '53', 5 + 3 es 8
recompensa: xp 15, monedas 4
```

#### Escena
—Cinco fusibles —declara Doblefondo. Nicanora los pone en la balanza, donde ya había tres. La aguja da tres vueltas completas. —**Cincuenta y tres** —lee Rulo, maravillado.

#### Gheco sugiere
Fase 3. La regla `isInt` revisa que el dato **tenga forma** de entero. El texto `"5"` la tiene, y pasa. Pero sigue siendo un texto, y con un texto, el `+` no suma: **pega**. `"5" + 3` es `"53"`.

Validar no alcanza: además hay que **convertir**, con el saneador `.toInt()`, y leer el dato ya convertido.

#### Desafío
Que cinco más tres sea ocho.

#### Pasos
1. Tocá **Ejecutar**: el total es `"53"`, con comillas y todo.
2. Al final de la regla, después del mensaje, agregá `.toInt()`.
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
### Cinco, con comillas
POST http://localhost:3000/fusibles
Content-Type: application/json

{ "cantidad": "5" }
```

#### Código inicial
```javascript
import express from 'express';
import { body, matchedData } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const enLaBalanza = 3;
const regla = body('cantidad').isInt({ min: 1 }).withMessage('La cantidad es un entero, desde 1');

app.post('/fusibles', regla, revisar, (req, res) => {
  const { cantidad } = matchedData(req);
  res.status(201).json({ total: cantidad + enLaBalanza });
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /fusibles
← 201 Created
{ "total": 8 }
```

#### Solución
```javascript
import express from 'express';
import { body, matchedData } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const enLaBalanza = 3;
const regla = body('cantidad').isInt({ min: 1 }).withMessage('La cantidad es un entero, desde 1').toInt();

app.post('/fusibles', regla, revisar, (req, res) => {
  const { cantidad } = matchedData(req);
  res.status(201).json({ total: cantidad + enLaBalanza });
});

app.listen(3000);
```

#### Al superarla
**Clac.** La aguja vuelve al ocho. Entre los fusibles de Doblefondo había cinco **dibujos** de fusibles. Muy bien hechos, eso sí.

#### Imagen
- Una balanza de bronce con la aguja enloquecida; de un lado, tres fusibles de verdad; del otro, cinco de cartón pintado.
- Rulo, con la boca abierta, sostiene uno de cartón; Doblefondo silba mirando al techo.

### Micro-misión R04-N04-P4 · Cuarto fondo: la caja con cajas

```meta
lugar: La mesa de la aduana
personajes: Nima, Nicanora, Doblefondo, Telma, Gheco
criatura: goblin
carta: Revisar una lista | body('cosas').isArray({ min: 1 }) · body('cosas.*.cantidad'): el * es «cada una»
recompensa: xp 30, oro 20
item: Valija de Cuatro Fondos
```

#### Escena
Queda una sola caja, atada con hilo. Adentro hay cajas. Adentro de una de las cajas… Nicanora cierra los ojos. Respira hondo, que en ella es **muy** hondo. —La segunda —le dice a Nima—. Ábrala usted.

#### Gheco sugiere
Fase 4. Una encomienda trae una **lista** de cosas. Hoy se revisa que haya una lista (`isArray`), pero nadie mira **adentro**: una de las cosas tiene cantidad `-3`.

En el nombre del campo, el asterisco **`*`** quiere decir «cada elemento de la lista»:

```javascript
body('panes.*.precio').isInt({ min: 1 })
```

Eso revisa el `precio` de **todos** los panes. Si falla el segundo, el error dice `panes[1].precio`: las listas se cuentan desde cero.

#### Desafío
Agregá las dos reglas que faltan: cada cosa tiene un `nombre` que no está vacío y una `cantidad` entera, desde 1.

#### Pasos
1. Tocá **Ejecutar**: la encomienda con `-3` pasa.
2. Abajo de la primera regla, escribí `body('cosas.*.nombre').trim().notEmpty().withMessage('Falta el nombre'),`.
3. Y después `body('cosas.*.cantidad').isInt({ min: 1 }).withMessage('La cantidad es un entero, desde 1').toInt(),`.
4. Tocá **Ejecutar**. Mirá qué campo nombra cada error.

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
### Una caja vacía
POST http://localhost:3000/encomiendas
Content-Type: application/json

{ "cosas": [] }

### Con doble fondo
POST http://localhost:3000/encomiendas
Content-Type: application/json

{ "cosas": [{ "nombre": "farol", "cantidad": 2 }, { "nombre": " ", "cantidad": -3 }] }

### Declarada
POST http://localhost:3000/encomiendas
Content-Type: application/json

{ "cosas": [{ "nombre": "farol", "cantidad": 2 }, { "nombre": "pan con miel", "cantidad": "1" }] }
```

#### Código inicial
```javascript
import express from 'express';
import { body, matchedData } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const reglas = [
  body('cosas').isArray({ min: 1 }).withMessage('Mandá al menos una cosa'),
  // Acá, las reglas de cada cosa: nombre y cantidad
];

app.post('/encomiendas', reglas, revisar, (req, res) => {
  const { cosas } = matchedData(req);
  res.status(201).json({ cosas });
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /encomiendas
← 400 Bad Request
{ "errores": [{ "campo": "cosas", "mensaje": "Mandá al menos una cosa" }] }

→ POST /encomiendas
← 400 Bad Request
{
  "errores": [
    { "campo": "cosas[1].nombre", "mensaje": "Falta el nombre" },
    { "campo": "cosas[1].cantidad", "mensaje": "La cantidad es un entero, desde 1" }
  ]
}

→ POST /encomiendas
← 201 Created
{ "cosas": [{ "nombre": "farol", "cantidad": 2 }, { "nombre": "pan con miel", "cantidad": 1 }] }
```

#### Solución
```javascript
import express from 'express';
import { body, matchedData } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const reglas = [
  body('cosas').isArray({ min: 1 }).withMessage('Mandá al menos una cosa'),
  body('cosas.*.nombre').trim().notEmpty().withMessage('Falta el nombre'),
  body('cosas.*.cantidad').isInt({ min: 1 }).withMessage('La cantidad es un entero, desde 1').toInt(),
];

app.post('/encomiendas', reglas, revisar, (req, res) => {
  const { cosas } = matchedData(req);
  res.status(201).json({ cosas });
});

app.listen(3000);
```

#### Al superarla
**Clac.** No queda ningún fondo. La valija, sin dobleces, resulta ser chiquita. Entra en una mano.

Doblefondo la mira como si la viera por primera vez. —Palabra de bigote —suspira—. Me jubilo.

—No —dice Nicanora, y le corre una silla—. Usted se queda **de este lado**. Nadie conoce mejor los escondites.

Doblefondo se sienta, muy derecho. A los cinco minutos ya encontró tres contrabandos. Al sexto paquete se pone serio: es un sobre fino, elegante, sin nada escondido. —Este está **perfecto** —dice, y no es un elogio—. Viene con nombre, con sello y con foto. Dice que lo manda **Nima**.

Todos miran a Nima.

—Yo no mandé nada —dice Nima.

Telma se saca los auriculares. —Ahora sí —dice—. **Credenciales**.

#### Imagen
- Doblefondo, con su saco a cuadros y una gorra de aduana nueva, sentado junto a Nicanora, huele un paquete con mucha concentración; la valija, chiquita, a sus pies.
- Nima sostiene un sobre elegante con una foto de ella misma; Telma, seria, con los auriculares en la mano.
