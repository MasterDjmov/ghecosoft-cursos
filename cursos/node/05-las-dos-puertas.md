# RAMA R05 · Las dos puertas: la seguridad

```meta
tipo: tronco
posicion: 5
```

Guardar claves con bcrypt, registrar y reconocer usuarios, darles un pase con JWT, decidir quién puede qué y cerrar lo que queda abierto.

## R05-N01 · La picadora: guardar claves con bcrypt

```meta
tipo: tema
padre: R04-N04
precio: 10
criatura: esqueleto
temas: node.bcrypt
usa: web.auth, node.basico, js.fetch
```

### Crónica

El sobre está sobre la mesa. Tiene la foto de Nima, la firma de Nima y, adentro, una orden: *Abran la línea del portal*. Nima no la escribió.

—El Falsario —dice Rulo, muy bajito.

—Avisó que iba a venir siendo uno de nosotros —recuerda {mentor}—. Y nosotros no tenemos **ninguna** forma de demostrar que no lo es. Vení.

La lleva a un cuartito donde hay una máquina con dos rodillos y una manija. —Todos en la Central van a tener una clave —dice—. Y yo no voy a guardar **ninguna**.

—¿Cómo que ninguna?

{mentor} escribe una palabra en un papel, lo pasa por los rodillos y saca un puñado de **confeti**. —Guardo esto. Del confeti no se vuelve al papel. Cuando vengas, pico la tuya otra vez y comparo confeti con confeti.

### Objetivos

- Saber qué es un **hash** y cuáles son sus propiedades.
- Diferenciar **codificar**, **encriptar** y **hashear**.
- Entender por qué un hash rápido **no** alcanza para una clave: **sal** y **costo**.
- Guardar y comparar claves con **bcrypt**.

### Antes de empezar

- `async` y `await`.

### Explicación

#### Nunca se guarda la clave
Las bases de datos se filtran. Le pasó a empresas enormes. Si las claves están escritas tal cual, quien se lleve la base entra en todas las cuentas. Y como mucha gente usa la misma clave en todos lados, entra también en su correo.

La solución es no tenerlas. Se guarda su **hash**.

#### Qué es un hash
Una **función de hash** toma un texto de cualquier largo y devuelve otro de **largo fijo**. Sus propiedades salen en todos los exámenes:

- **Unidireccional**: del hash no se vuelve al texto.
- **Consistente**: el mismo texto da siempre el mismo hash.
- **Sensible**: cambiás una letra y cambia todo.

#### Tres palabras que se confunden
| | ¿Se puede volver? | Para qué sirve |
|---|---|---|
| **Codificar** (Base64) | Sí, cualquiera | Transportar datos. **No protege nada** |
| **Encriptar** (AES) | Sí, con la clave | Un secreto que después hay que **leer** |
| **Hashear** (bcrypt) | **No** | **Comparar** sin guardar el original |

Una clave no hace falta leerla nunca. Solo compararla. Por eso se hashea.

#### Por qué no alcanza SHA-256
**SHA-256** es un hash muy usado, y muy bueno para otras cosas. Para claves tiene dos problemas:

1. Es **rapidísimo**. Una compu prueba millones por segundo: todas las claves comunes, en un rato.
2. Dos personas con la misma clave tienen **el mismo hash**. Con una lista de hashes ya calculados, se buscan y listo.

#### bcrypt: sal y costo
**bcrypt** está hecho para claves, y arregla las dos cosas:

- La **sal** es un texto al azar, distinto cada vez, que se mezcla con la clave. Así, la misma clave da hashes **distintos** y las listas calculadas no sirven.
- El **costo** lo hace **lento a propósito**. Con 10 da 2¹⁰ vueltas: 1024. Sumarle uno **duplica** el trabajo. A vos, una vez por día, no te molesta. A quien prueba millones, sí.

```
$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
 └┬┘└┬┘└─────────┬──────────┘└─────────────┬─────────────┘
versión costo  sal (22)                 hash (31)
```

Son **60 caracteres**. La sal va a la vista y no es un secreto: hace falta para volver a hacer la cuenta.

#### Cómo se usa
```javascript
import bcrypt from 'bcrypt';

const hash = await bcrypt.hash(clave, 12);          // al registrarse
const coincide = await bcrypt.compare(clave, hash); // al entrar: true o false
```

**`compare`** no da vuelta nada. Lee la sal del hash guardado, pica la clave que le diste y compara. Las dos funciones tardan: van con **`await`**.

Hoy se usa un costo de **12**. En este curso vas a ver 8 o 10, porque la cuenta la hace tu navegador.

### Código de ejemplo

`index.js`

```javascript
import { createHash } from 'node:crypto';
import bcrypt from 'bcrypt';

const sha = (texto) => createHash('sha256').update(texto).digest('hex');

console.log('SHA-256, dos veces la misma clave:');
console.log(' ', sha('pan con miel').slice(0, 20) + '…');
console.log(' ', sha('pan con miel').slice(0, 20) + '…');

const uno = await bcrypt.hash('pan con miel', 10);
const dos = await bcrypt.hash('pan con miel', 10);
console.log('bcrypt, dos veces la misma clave:');
console.log('  ¿Son iguales?', uno === dos);
console.log('  Empiezan con', uno.slice(0, 7), 'y miden', uno.length);

console.log('¿Coincide «pan con miel»?', await bcrypt.compare('pan con miel', uno));
console.log('¿Coincide «pan con queso»?', await bcrypt.compare('pan con queso', uno));
```

### Salida esperada

```
SHA-256, dos veces la misma clave:
  c7c2dcf0097e8153d14a…
  c7c2dcf0097e8153d14a…
bcrypt, dos veces la misma clave:
  ¿Son iguales? false
  Empiezan con $2b$10$ y miden 60
¿Coincide «pan con miel»? true
¿Coincide «pan con queso»? false
```

### ¿Para qué sirve?

Si un sitio te manda **tu clave** por correo cuando te la olvidás, la tiene guardada tal cual: desconfiá. Uno bien hecho no puede, porque no la conoce. Te manda un enlace para elegir una nueva.

`slice(0, 7)` corta los primeros siete caracteres, y `digest('hex')` pide el resultado en **hexadecimal**: números y letras de la `a` a la `f`.

### Errores habituales

**Goblin: `data and hash arguments required`.** A `compare` le faltó un dato: no encontraste al usuario, o no pediste su columna `password`.

**Ogro: entra cualquiera con cualquier clave.** Falta el `await` en `compare`. Una promesa cuenta como verdadera.

**Ogro: comparar hashes con `===`.** Con bcrypt nunca son iguales, por la sal. Siempre `compare`.

**Esqueleto: nadie puede entrar.** La columna mide menos de 60 y el hash quedó cortado.

**Ogro: «bcrypt encripta la clave».** No: la **hashea**. Lo encriptado se puede recuperar.

### Prueba del sello

1. Nombrá tres propiedades de un hash.
2. ¿En qué se diferencia hashear de encriptar? ¿Y de codificar?
3. ¿Para qué sirve la sal? ¿Es secreta?
4. Si el costo pasa de 10 a 12, ¿cuántas veces más tarda?
5. ¿Cómo hace `compare`, si del hash no se vuelve?

### Referencias

- [bcrypt para Node](https://github.com/kelektiv/node.bcrypt.js) · en inglés
- [Cómo guardar contraseñas](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) · OWASP, en inglés

### Micro-misión R05-N01-P1 · El primer confeti

```meta
lugar: El cuartito de la picadora
personajes: Nima, Telma
criatura: esqueleto
carta: Un hash | createHash('sha256').update(texto).digest('hex') · mismo texto, mismo hash · cambia una letra, cambia todo
recompensa: xp 10, oro 10
```

#### Escena
Nima escribe *farol* y gira la manija. Escribe *farol* otra vez y vuelve a girar. Pone los dos montoncitos uno al lado del otro y los mira con la nariz pegada. Son **el mismo** confeti.

#### Gheco sugiere
Un **hash** (picadillo) es el resultado de pasar un texto por una cuenta que no se puede deshacer. Siempre mide lo mismo, sea una letra o un libro entero.

Node trae varias de esas cuentas en el módulo **`node:crypto`**. Esta se llama **SHA-256**:

```javascript
createHash('sha256').update('miel').digest('hex')
```

Se lee en tres pasos: **`createHash`** prepara la máquina, **`update`** le mete el texto y **`digest`** saca el resultado. `'hex'` es la forma de escribirlo: con números y letras de la `a` a la `f`.

#### Desafío
Completá `picar`: que devuelva el hash del texto.

#### Pasos
1. Adentro de la función: `return createHash('sha256').update(texto).digest('hex');`.
2. Tocá **Ejecutar**.
3. Mirá los dos últimos renglones: el mismo texto da lo mismo; con una mayúscula, ya no.

#### Código inicial
```javascript
import { createHash } from 'node:crypto';

function picar(texto) {
  // Devolvé el hash SHA-256 del texto, en hexadecimal
}

console.log(picar('farol'));
console.log('Mide', picar('farol').length, 'y con un texto largo,', picar('farol de la calle norte').length);
console.log('farol y farol:', picar('farol') === picar('farol'));
console.log('farol y Farol:', picar('farol') === picar('Farol'));
```

#### Salida esperada
```
b5962be931bfd4cb06f53b8c29eb19a82bca8d2c5e824aceeee3a847904fe45d
Mide 64 y con un texto largo, 64
farol y farol: true
farol y Farol: false
```

#### Solución
```javascript
import { createHash } from 'node:crypto';

function picar(texto) {
  return createHash('sha256').update(texto).digest('hex');
}

console.log(picar('farol'));
console.log('Mide', picar('farol').length, 'y con un texto largo,', picar('farol de la calle norte').length);
console.log('farol y farol:', picar('farol') === picar('farol'));
console.log('farol y Farol:', picar('farol') === picar('Farol'));
```

#### Al superarla
Nima intenta rearmar el papel con el confeti y cinta adhesiva. Veinte minutos. Le sale una palabra: *rfoal*. —Suficiente —dice Telma, y le saca la cinta.

#### Imagen
- Un cuartito de cobre con una picadora de dos rodillos y manija; sobre la mesa, dos montoncitos idénticos de confeti brillante.
- Nima intenta pegar papelitos con cinta, concentradísima; Telma la mira con paciencia.

### Micro-misión R05-N01-P2 · Dado vuelta no es escondido

```meta
lugar: El cuartito de la picadora
personajes: Nima, Doblefondo, Gheco
criatura: goblin
carta: Codificar no protege | Base64 se da vuelta sin ninguna clave: Buffer.from(texto, 'base64').toString() · encriptar: se vuelve con clave · hashear: no se vuelve
recompensa: xp 10, oro 10
```

#### Escena
Doblefondo trae la lista de claves de su pensión. —Están **encriptadas** —dice, orgulloso, y muestra: `ZmFyb2wyMDI2`. Gheco la lee, parpadea, y la dice en voz alta. Doblefondo palidece.

#### Gheco sugiere
Eso no está encriptado: está **codificado** en **Base64**, que es otra forma de escribir lo mismo, para que viaje sin problemas. No tiene ninguna clave. Lo da vuelta cualquiera:

```javascript
Buffer.from('cGFuIGNvbiBtaWVs', 'base64').toString()
```

**`Buffer`** es como Node guarda datos en crudo. `from` lo arma a partir del texto en Base64, y `toString` lo muestra como texto común.

Para recordar: **codificar** se da vuelta sin clave; **encriptar**, con la clave; **hashear**, no se da vuelta.

#### Desafío
Mostrá qué dice la clave «encriptada» de Doblefondo.

#### Pasos
1. Cambiá `guardada` (en el `console.log`) por `Buffer.from(guardada, 'base64').toString()`.
2. Tocá **Ejecutar**.

#### Código inicial
```javascript
const guardada = 'ZmFyb2wyMDI2';

console.log('Lo que hay guardado:', guardada);
```

#### Salida esperada
```
Lo que hay guardado: farol2026
```

#### Solución
```javascript
const guardada = 'ZmFyb2wyMDI2';

console.log('Lo que hay guardado:', Buffer.from(guardada, 'base64').toString());
```

#### Al superarla
—Pero si tenía **letras raras** —se defiende Doblefondo. —Yo también —dice Gheco—, y no guardo claves.

#### Imagen
- Doblefondo, con su gorra de aduana, muestra orgulloso una libreta con garabatos.
- Gheco la lee con una lupa y una ceja levantada; Nima se tapa la risa.

### Micro-misión R05-N01-P3 · El diccionario del Falsario

```meta
lugar: El cuartito de la picadora
personajes: Nima, Telma, Perpetua
criatura: troll
carta: Por qué SHA-256 no alcanza | es muy rápido · sin sal, la misma clave da el mismo hash · se calcula antes una lista y se busca
recompensa: xp 15, monedas 3
```

#### Escena
Perpetua sube —es la primera vez en años— con un cuaderno que encontró detrás de un estante. Tinta violeta. De un lado, palabras comunes. Del otro, su confeti, ya calculado. —No rompe la picadora —dice—. La usa **antes** que usted.

#### Gheco sugiere
Del hash no se vuelve. Pero se puede **adivinar**: picás las claves más usadas (`123456`, `hola1234`…), anotás cada resultado, y después buscás el robado en tu lista. A eso se le dice **ataque de diccionario**. Vamos a hacerlo con una lista nuestra, para ver que SHA-256 solo no alcanza.

Un objeto sirve de diccionario: la llave es el hash y el valor, la palabra.

```javascript
diccionario[picar('miel')] = 'miel';
```

Para buscar: `diccionario[hashRobado]`. Si no está, da `undefined`.

Al final, `Object.entries(robados)` convierte el objeto en una lista de pares, `['mirta', '3f…']`, para recorrerla de a uno con `for … of`.

#### Desafío
Llená el diccionario adentro del `for`.

#### Pasos
1. Tocá **Ejecutar**: ninguna clave descubierta.
2. Donde está el comentario: `diccionario[picar(clave)] = clave;`.
3. Tocá **Ejecutar**. ¿Cuál se salvó, y por qué?

#### Código inicial
```javascript
import { createHash } from 'node:crypto';

const picar = (texto) => createHash('sha256').update(texto).digest('hex');

const comunes = ['123456', 'hola1234', 'panconmiel', 'central'];
const diccionario = {};
for (const clave of comunes) {
  // Anotá: en la llave, el hash; en el valor, la clave
}

// Lo único que se llevaron de la base: los hashes
const robados = {
  mirta: picar('panconmiel'),
  tati: picar('hola1234'),
  bruno: picar('un grillo azul en el tercer farol'),
};

for (const [quien, hash] of Object.entries(robados)) {
  console.log(`${quien}: ${diccionario[hash] ?? 'no está en el cuaderno'}`);
}
```

#### Salida esperada
```
mirta: panconmiel
tati: hola1234
bruno: no está en el cuaderno
```

#### Solución
```javascript
import { createHash } from 'node:crypto';

const picar = (texto) => createHash('sha256').update(texto).digest('hex');

const comunes = ['123456', 'hola1234', 'panconmiel', 'central'];
const diccionario = {};
for (const clave of comunes) {
  diccionario[picar(clave)] = clave;
}

// Lo único que se llevaron de la base: los hashes
const robados = {
  mirta: picar('panconmiel'),
  tati: picar('hola1234'),
  bruno: picar('un grillo azul en el tercer farol'),
};

for (const [quien, hash] of Object.entries(robados)) {
  console.log(`${quien}: ${diccionario[hash] ?? 'no está en el cuaderno'}`);
}
```

#### Al superarla
Bruno se salvó: su clave es una frase larga que no está en ninguna lista. —Es de una canción —explica. —No nos digas **cuál** —dicen todos a la vez.

#### Imagen
- Perpetua sostiene un cuaderno viejo escrito en tinta violeta, con dos columnas.
- Nima y Telma lo leen, preocupadas; alrededor, confeti.

### Micro-misión R05-N01-P4 · Una pizca de sal

```meta
lugar: El cuartito de la picadora
personajes: Nima, Telma, Gheco
carta: bcrypt.hash | await bcrypt.hash(clave, 10) · el 10 es el costo · la sal es al azar: la misma clave da hashes distintos
recompensa: xp 15, monedas 3
```

#### Escena
Telma cambia los rodillos por unos más gruesos y saca un salero. —Lenta —dice, girando la manija con esfuerzo—. Y **con sal**. Que le lleve toda la vida llenar el cuaderno.

#### Gheco sugiere
**bcrypt** es un hash hecho para claves. Se diferencia en dos cosas:

- le agrega una **sal**: un texto al azar, distinto cada vez. La misma clave da resultados **distintos**, y los cuadernos calculados de antes no sirven;
- es **lento a propósito**. El segundo dato es el **costo**: cuánto trabajo hace. Cada punto más, el doble.

```javascript
const hash = await bcrypt.hash('miel', 10);
```

Como tarda, devuelve una promesa y se espera con `await`.

El resultado dice todo: `$2b$` es la versión; `10$`, el costo; después vienen la sal y el hash. Mide 60 caracteres.

#### Desafío
Picá la **misma** clave dos veces, con costo 10.

#### Pasos
1. En `uno`, cambiá `clave` por `await bcrypt.hash(clave, 10)`.
2. En `dos`, lo mismo.
3. Tocá **Ejecutar**: la misma clave, y no son iguales.

#### Código inicial
```javascript
import bcrypt from 'bcrypt';

const clave = 'panconmiel';
const uno = clave;
const dos = clave;

console.log('Empieza con:', uno.slice(0, 7));
console.log('Mide:', uno.length);
console.log('¿Son iguales?', uno === dos);
```

#### Salida esperada
```
Empieza con: $2b$10$
Mide: 60
¿Son iguales? false
```

#### Solución
```javascript
import bcrypt from 'bcrypt';

const clave = 'panconmiel';
const uno = await bcrypt.hash(clave, 10);
const dos = await bcrypt.hash(clave, 10);

console.log('Empieza con:', uno.slice(0, 7));
console.log('Mide:', uno.length);
console.log('¿Son iguales?', uno === dos);
```

#### Al superarla
Dos montoncitos de confeti, de la misma palabra, completamente distintos. Nima prueba uno. —Salado —confirma.

#### Imagen
- Telma echa sal con un salero de bronce sobre los rodillos de la picadora, que giran despacio y brillan.
- Dos montoncitos de confeti de colores distintos; Nima tiene un papelito en la punta de la lengua.

### Micro-misión R05-N01-P5 · Una promesa no es un sí

```meta
lugar: El cuartito de la picadora
personajes: Nima, Telma, Gheco
criatura: ogro
carta: bcrypt.compare | await bcrypt.compare(clave, hash) da true o false · sin await es una promesa, y una promesa siempre cuenta como verdadera
recompensa: xp 15, monedas 4
```

#### Escena
—Probá con cualquier cosa —dice Telma. Nima escribe *zapallo*. La máquina dice: **¡PASÁ!** Escribe *asdf*. **¡PASÁ!** No escribe nada. **¡PASÁ!** El ogro que está adentro de la máquina saluda con la mano.

#### Gheco sugiere
Para saber si una clave es la correcta se usa **`bcrypt.compare`** (comparar). Recibe la clave que escribieron y el hash guardado, y contesta `true` o `false`:

```javascript
const coincide = await bcrypt.compare('miel', hash);
```

¿Y sin el `await`? Entonces no es ni `true` ni `false`: es **una promesa**, un «después te digo». Y en un `if`, cualquier objeto cuenta como verdadero. Entra todo el mundo, y no hay ningún error.

Es **el** error más peligroso de esta rama, y es una sola palabra.

#### Desafío
Arreglá la máquina.

#### Pasos
1. Tocá **Ejecutar**: entra cualquiera.
2. Antes de `bcrypt.compare`, escribí `await`.
3. Tocá **Ejecutar**: solo pasa una.

#### Código inicial
```javascript
import bcrypt from 'bcrypt';

const guardado = '$2b$08$85eyC5mlyjXopIvbpea7m.xqJk9tXB0f3srA5cnnav9g4yrwsVwiK'; // la de Nima

for (const intento of ['zapallo', 'flecha2026', 'Flecha2026']) {
  const coincide = bcrypt.compare(intento, guardado);
  console.log(`${intento}: ${coincide ? '¡Pasá!' : 'No es esa'}`);
}
```

#### Salida esperada
```
zapallo: No es esa
flecha2026: ¡Pasá!
Flecha2026: No es esa
```

#### Solución
```javascript
import bcrypt from 'bcrypt';

const guardado = '$2b$08$85eyC5mlyjXopIvbpea7m.xqJk9tXB0f3srA5cnnav9g4yrwsVwiK'; // la de Nima

for (const intento of ['zapallo', 'flecha2026', 'Flecha2026']) {
  const coincide = await bcrypt.compare(intento, guardado);
  console.log(`${intento}: ${coincide ? '¡Pasá!' : 'No es esa'}`);
}
```

#### Al superarla
El ogro baja la mano, ofendido, y se va a saludar a otra máquina. —Ahora sí —dice Telma—. Ahora necesitamos **un libro** donde anotar a la gente.

#### Imagen
- La picadora con una lucecita roja y otra verde; un ogro, adentro, saluda por una ventanita.
- Nima señala, con cara de haber entendido algo importante, un cartelito que dice «esperar».

## R05-N02 · El libro de la gente: registrarse y entrar

```meta
tipo: tema
padre: R05-N01
precio: 10
criatura: ogro
temas: node.bcrypt
usa: node.bcrypt, node.validar, sql.desde-codigo, sql.abm, web.auth
```

### Crónica

{mentor} abre un libro en blanco, tan ancho como la mesa. —Nombre y confeti —dice—. Nada más.

La fila llega hasta la escalera. Está Lucio con su libreta, doña Mirta con una bandeja, Bruno tarareando una canción que no puede decir cuál es. Y **dos Nimas**.

Las dos tienen trenza. Las dos tienen cicatriz en la ceja. Las dos dicen, al mismo tiempo: —Yo soy Nima.

—Perfecto —dice {mentor}, sin levantar la vista—. Entonces las dos saben **la clave**.

Una de las dos sonríe apenas. Le queda una manchita violeta en el guante.

### Objetivos

- Armar el **registro**: validar, hashear, guardar y contestar 201 **sin la clave**.
- Armar el **login**: buscar, comparar y contestar 401 si algo falla.
- Dar **el mismo mensaje** falle lo que falle.
- Cambiar una clave pidiendo la anterior.

### Antes de empezar

- R05-N01 (bcrypt), R04-N01 (reglas) y R03-N03 (altas y cambios en la base).

### Explicación

#### La tabla
```sql
CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(30) NOT NULL UNIQUE,
  password CHAR(60) NOT NULL,
  es_admin BOOLEAN NOT NULL DEFAULT FALSE
);
```

- `username` es **`UNIQUE`**: no hay dos iguales.
- `password` mide **60**, el largo exacto de un hash de bcrypt. Se llama `password` por costumbre, pero adentro **nunca** hay una clave.
- `es_admin` es verdadero o falso (`BOOLEAN`), y por defecto falso. MySQL lo guarda como 1 y 0.

#### Registrarse
1. Se **valida**: un nombre, y una clave de 8 o más. (Y de no más de 72: bcrypt ignora lo que sigue.)
2. Se **hashea** la clave.
3. Se **guarda** el hash.
4. Se contesta **201**, sin la clave y sin el hash.

Si el nombre ya está, 409.

#### Entrar
1. Se **busca** al usuario por su nombre.
2. Si está, se **compara** la clave con su hash.
3. Si no está **o** no coincide, **401**, con **el mismo mensaje**.

```javascript
const coincide = usuario && await bcrypt.compare(password, usuario.password);
if (!coincide) return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
```

`usuario && …` quiere decir: si no hay usuario, ni sigas. Así `compare` no recibe un hash que no existe.

#### ¿Por qué el mismo mensaje?
«Ese usuario no existe» parece más amable. Pero le cuenta a un extraño **quién tiene cuenta y quién no**: prueba mil nombres y se queda con los que existen. Se contesta «usuario o contraseña incorrectos», en los dos casos.

#### ¿POST para entrar?
Sí. La clave va en el cuerpo. En una dirección (`?clave=…`) quedaría escrita en el historial y en los registros del servidor. Y en una API de verdad, todo viaja por **HTTPS**, que encripta el pedido completo en el camino.

### Código de ejemplo

`index.js`

```javascript
import express from 'express';
import bcrypt from 'bcrypt';
import { body, matchedData } from 'express-validator';
import { db } from './db.js';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const reglas = [
  body('username').trim().isLength({ min: 3, max: 30 }).withMessage('El usuario tiene de 3 a 30 letras'),
  body('password').isLength({ min: 8, max: 72 }).withMessage('La clave tiene de 8 a 72 letras'),
];

app.post('/usuarios', reglas, revisar, async (req, res) => {
  const { username, password } = matchedData(req);
  const hash = await bcrypt.hash(password, 10);
  const [resultado] = await db.execute('INSERT INTO usuarios (username, password) VALUES (?, ?)', [username, hash]);
  res.status(201).json({ id: resultado.insertId, username });
});

app.post('/auth/login', async (req, res) => {
  const { username = '', password = '' } = req.body;
  const [[usuario]] = await db.execute('SELECT id, username, password FROM usuarios WHERE username = ?', [username]);
  const coincide = usuario && await bcrypt.compare(password, usuario.password);
  if (!coincide) return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
  res.json({ mensaje: `Hola, ${usuario.username}` });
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

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(30) NOT NULL UNIQUE,
  password CHAR(60) NOT NULL,
  es_admin BOOLEAN NOT NULL DEFAULT FALSE
);

INSERT INTO usuarios (username, password, es_admin) VALUES
  ('telma', '$2b$08$gFWzvK7h7Z6HTZDiT1ZKT.TPacFG2MdyZ5a9MeWLoSOpU0xvyE1Cq', TRUE),
  ('nima', '$2b$08$85eyC5mlyjXopIvbpea7m.xqJk9tXB0f3srA5cnnav9g4yrwsVwiK', FALSE),
  ('lucio', '$2b$08$73iHww6LffrDkmbDQ7ZxKeag7c1an5AoCqYRCgfjjrGAptu.Gt3r2', FALSE);
```

`pedidos.http`

```http
### Una clave corta
POST http://localhost:3000/usuarios
Content-Type: application/json

{ "username": "mirta", "password": "miel" }

### Registrarse
POST http://localhost:3000/usuarios
Content-Type: application/json

{ "username": "mirta", "password": "panconmiel" }

### Entrar
POST http://localhost:3000/auth/login
Content-Type: application/json

{ "username": "mirta", "password": "panconmiel" }

### Con otra clave
POST http://localhost:3000/auth/login
Content-Type: application/json

{ "username": "mirta", "password": "panconqueso" }
```

### Salida esperada

```
→ POST /usuarios
← 400 Bad Request
{ "errores": [{ "campo": "password", "mensaje": "La clave tiene de 8 a 72 letras" }] }

→ POST /usuarios
← 201 Created
{ "id": 4, "username": "mirta" }

→ POST /auth/login
← 200 OK
{ "mensaje": "Hola, mirta" }

→ POST /auth/login
← 401 Unauthorized
{ "error": "Usuario o contraseña incorrectos" }
```

### ¿Para qué sirve?

Es lo primero que se arma en casi cualquier sistema, y donde más caro sale equivocarse.

`const [[usuario]] = …`, con **dos** pares de corchetes, saca la primera fila de la primera respuesta, en un solo paso. Si no vino ninguna, `usuario` es `undefined`.

### Errores habituales

**Ogro: contestar el usuario entero.** Con `SELECT *` viaja también el hash. Elegí las columnas.

**Goblin: `data and hash arguments required`.** El `SELECT` no pidió `password`, o el usuario no existe y nadie lo revisó.

**Esqueleto: `Data too long for column 'password'`.** La columna mide menos de 60.

**Ogro: 404 cuando el usuario no existe.** En el login va 401, con el mismo mensaje que la clave mala.

**Troll: guardar la clave «por las dudas», en otra columna.** No. Nunca. Tampoco en un `console.log`.

### Prueba del sello

1. ¿Qué pasos tiene un registro?
2. ¿Por qué el login contesta el mismo mensaje en los dos casos?
3. ¿Cuánto mide la columna de la clave, y por qué?
4. Alguien se olvidó la clave. ¿Se la podés mandar por correo?
5. ¿Por qué la clave va en el cuerpo y no en la dirección?

### Referencias

- [Autenticación](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) · OWASP, en inglés: la lista de buenas costumbres
- [401 Unauthorized](https://developer.mozilla.org/es/docs/Web/HTTP/Status/401) · MDN, en castellano

### Micro-misión R05-N02-P1 · Nombre y confeti

```meta
lugar: El libro de la gente
personajes: Nima, Telma, Perpetua
criatura: ogro
carta: El registro | const hash = await bcrypt.hash(password, 10) · se guarda el hash, nunca la clave
recompensa: xp 10, oro 10
```

#### Escena
La primera en anotarse es doña Mirta. Un ogro escribano, muy servicial, copia: *mirta, panconmiel*. Con letra grande. Para que se lea bien. Desde lejos.

#### Gheco sugiere
Registrar es un `INSERT`, como los de siempre. Lo nuevo es el paso del medio: antes de guardar, la clave se pica con **`bcrypt.hash`**, y a la base va **el resultado**.

En este ejercicio hay una ruta de más, `GET /revision`, que mira la columna y dice si lo guardado empieza con `$2b$`, como los hashes de bcrypt. Es solo para comprobar.

Fijate también lo que se contesta: el `id` y el nombre. La clave no vuelve nunca.

(`username` es el nombre de usuario, y `startsWith` quiere decir «empieza con»: contesta sí o no.)

#### Desafío
Guardá el hash de la clave.

#### Pasos
1. Tocá **Ejecutar**: la revisión dice que la clave está escrita tal cual.
2. Arriba del `INSERT`: `const hash = await bcrypt.hash(password, 10);`.
3. En la lista de valores, cambiá `password` por `hash`. Tocá **Ejecutar**.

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
DB_PASS=central123
DB_DATABASE=central
```

base.sql
```sql
CREATE DATABASE IF NOT EXISTS central;
USE central;

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(30) NOT NULL UNIQUE,
  password CHAR(60) NOT NULL,
  es_admin BOOLEAN NOT NULL DEFAULT FALSE
);

INSERT INTO usuarios (username, password, es_admin) VALUES
  ('telma', '$2b$08$gFWzvK7h7Z6HTZDiT1ZKT.TPacFG2MdyZ5a9MeWLoSOpU0xvyE1Cq', TRUE),
  ('nima', '$2b$08$85eyC5mlyjXopIvbpea7m.xqJk9tXB0f3srA5cnnav9g4yrwsVwiK', FALSE),
  ('lucio', '$2b$08$73iHww6LffrDkmbDQ7ZxKeag7c1an5AoCqYRCgfjjrGAptu.Gt3r2', FALSE);
```

#### Pedidos
```http
### Anotarse
POST http://localhost:3000/usuarios
Content-Type: application/json

{ "username": "mirta", "password": "panconmiel" }

### ¿Cómo quedó guardada?
GET http://localhost:3000/revision
```

#### Código inicial
```javascript
import express from 'express';
import bcrypt from 'bcrypt';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/usuarios', async (req, res) => {
  const { username, password } = req.body;
  const [resultado] = await db.execute('INSERT INTO usuarios (username, password) VALUES (?, ?)', [username, password]);
  res.status(201).json({ id: resultado.insertId, username });
});

app.get('/revision', async (req, res) => {
  const [[mirta]] = await db.query("SELECT password FROM usuarios WHERE username = 'mirta'");
  res.json({ guardada: mirta.password.startsWith('$2b$') ? 'picada' : 'ESCRITA TAL CUAL' });
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /usuarios
← 201 Created
{ "id": 4, "username": "mirta" }

→ GET /revision
← 200 OK
{ "guardada": "picada" }
```

#### Solución
```javascript
import express from 'express';
import bcrypt from 'bcrypt';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/usuarios', async (req, res) => {
  const { username, password } = req.body;
  const hash = await bcrypt.hash(password, 10);
  const [resultado] = await db.execute('INSERT INTO usuarios (username, password) VALUES (?, ?)', [username, hash]);
  res.status(201).json({ id: resultado.insertId, username });
});

app.get('/revision', async (req, res) => {
  const [[mirta]] = await db.query("SELECT password FROM usuarios WHERE username = 'mirta'");
  res.json({ guardada: mirta.password.startsWith('$2b$') ? 'picada' : 'ESCRITA TAL CUAL' });
});

app.listen(3000);
```

#### Al superarla
El ogro escribano mira el confeti pegado en el libro. —No se lee —se queja. —**Exacto** —dicen Telma y Perpetua, a la vez. Se miran. No suele pasarles.

#### Imagen
- Un libro enorme abierto; en cada renglón, un nombre y un puñadito de confeti brillante pegado.
- Un ogro con pluma y lentes, confundido; doña Mirta, con una bandeja de pan, firma.

### Micro-misión R05-N02-P2 · Ni muy corta ni con permiso de más

```meta
lugar: El libro de la gente
personajes: Nima, Nicanora, Doblefondo
carta: Validar el registro | username de 3 a 30 · password de 8 a 72: .isLength({ min: 8, max: 72 })
recompensa: xp 10, oro 10
```

#### Escena
—Mi clave es **«a»** —dice Doblefondo—. Elegante. Breve. Nadie la espera. —Nicanora le pasa el hocico por al lado sin decir nada. Es peor que si dijera algo.

#### Gheco sugiere
La aduana también vale acá. Con **`isLength`** (que el largo sea) se pide un mínimo y un máximo de letras:

```javascript
body('apodo').isLength({ min: 2, max: 10 }).withMessage('…')
```

Para una clave, el mínimo razonable es **8**. El máximo es **72**: bcrypt mira solo eso, y lo que sobra lo ignora sin avisar.

A la clave **no** se le pone `trim`: si alguien eligió un espacio, es parte de su clave.

#### Desafío
Agregá la regla de la clave: de 8 a 72 letras, con el mensaje `La clave tiene de 8 a 72 letras`.

#### Pasos
1. Donde está el comentario: `body('password').isLength({ min: 8, max: 72 }).withMessage('La clave tiene de 8 a 72 letras'),`.
2. Tocá **Ejecutar**: la primera tiene que dar 400.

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
### Breve y elegante
POST http://localhost:3000/usuarios
Content-Type: application/json

{ "username": "doblefondo", "password": "a" }

### Mejor
POST http://localhost:3000/usuarios
Content-Type: application/json

{ "username": "doblefondo", "password": "valija chiquita" }
```

#### Código inicial
```javascript
import express from 'express';
import bcrypt from 'bcrypt';
import { body, matchedData } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());
const usuarios = [];

const reglas = [
  body('username').trim().isLength({ min: 3, max: 30 }).withMessage('El usuario tiene de 3 a 30 letras'),
  // Acá, la regla de la clave
];

app.post('/usuarios', reglas, revisar, async (req, res) => {
  const { username, password = '' } = matchedData(req);
  const nuevo = { id: usuarios.length + 1, username, password: await bcrypt.hash(password, 8) };
  usuarios.push(nuevo);
  res.status(201).json({ id: nuevo.id, username: nuevo.username });
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /usuarios
← 400 Bad Request
{ "errores": [{ "campo": "password", "mensaje": "La clave tiene de 8 a 72 letras" }] }

→ POST /usuarios
← 201 Created
{ "id": 1, "username": "doblefondo" }
```

#### Solución
```javascript
import express from 'express';
import bcrypt from 'bcrypt';
import { body, matchedData } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());
const usuarios = [];

const reglas = [
  body('username').trim().isLength({ min: 3, max: 30 }).withMessage('El usuario tiene de 3 a 30 letras'),
  body('password').isLength({ min: 8, max: 72 }).withMessage('La clave tiene de 8 a 72 letras'),
];

app.post('/usuarios', reglas, revisar, async (req, res) => {
  const { username, password = '' } = matchedData(req);
  const nuevo = { id: usuarios.length + 1, username, password: await bcrypt.hash(password, 8) };
  usuarios.push(nuevo);
  res.status(201).json({ id: nuevo.id, username: nuevo.username });
});

app.listen(3000);
```

#### Al superarla
—«Valija chiquita» —susurra Doblefondo, encantado con su clave nueva. —Ahora hay que cambiarla —dice Nicanora—. La escuchó toda la fila.

#### Imagen
- Doblefondo, muy digno, escribe en el libro tapando el papel con el brazo.
- Detrás, toda la fila mira para otro lado, silbando.

### Micro-misión R05-N02-P3 · Las dos Nimas

```meta
lugar: El libro de la gente
personajes: Nima, El Falsario, Telma
criatura: ogro
carta: El login | buscar por username · await bcrypt.compare(password, usuario.password) · si no, 401
recompensa: xp 15, monedas 3
```

#### Escena
Las dos Nimas se paran frente al mostrador. Telma les alcanza un papelito a cada una. —La clave —dice—. Escrita. **Sin mirar a la otra.**

#### Gheco sugiere
Entrar son dos preguntas: ¿existe este usuario?, ¿la clave es la suya? La base contesta la primera; `bcrypt.compare`, la segunda.

Con **`&&`** («y») se encadenan. Si la izquierda es falsa, la derecha **ni se ejecuta**:

```javascript
const coincide = pan && await hornear(pan.masa);
```

Así, si el usuario no existe, `compare` no se llama con un hash que no está.

Si no coincide, la respuesta es **401**: «no sé quién sos».

#### Desafío
Compará la clave y contestá 401 si no coincide.

#### Pasos
1. Tocá **Ejecutar**: entran las dos.
2. Debajo de la consulta: `const coincide = usuario && await bcrypt.compare(password, usuario.password);`.
3. `if (!coincide) return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });`.
4. Tocá **Ejecutar**.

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
DB_PASS=central123
DB_DATABASE=central
```

base.sql
```sql
CREATE DATABASE IF NOT EXISTS central;
USE central;

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(30) NOT NULL UNIQUE,
  password CHAR(60) NOT NULL,
  es_admin BOOLEAN NOT NULL DEFAULT FALSE
);

INSERT INTO usuarios (username, password, es_admin) VALUES
  ('telma', '$2b$08$gFWzvK7h7Z6HTZDiT1ZKT.TPacFG2MdyZ5a9MeWLoSOpU0xvyE1Cq', TRUE),
  ('nima', '$2b$08$85eyC5mlyjXopIvbpea7m.xqJk9tXB0f3srA5cnnav9g4yrwsVwiK', FALSE),
  ('lucio', '$2b$08$73iHww6LffrDkmbDQ7ZxKeag7c1an5AoCqYRCgfjjrGAptu.Gt3r2', FALSE);
```

#### Pedidos
```http
### Una Nima
POST http://localhost:3000/auth/login
Content-Type: application/json

{ "username": "nima", "password": "flecha1234" }

### La otra Nima
POST http://localhost:3000/auth/login
Content-Type: application/json

{ "username": "nima", "password": "flecha2026" }
```

#### Código inicial
```javascript
import express from 'express';
import bcrypt from 'bcrypt';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/auth/login', async (req, res) => {
  const { username = '', password = '' } = req.body;
  const [[usuario]] = await db.execute('SELECT id, username, password FROM usuarios WHERE username = ?', [username]);
  // Compará la clave: si no coincide, 401
  res.json({ mensaje: `Hola, ${usuario.username}` });
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /auth/login
← 401 Unauthorized
{ "error": "Usuario o contraseña incorrectos" }

→ POST /auth/login
← 200 OK
{ "mensaje": "Hola, nima" }
```

#### Solución
```javascript
import express from 'express';
import bcrypt from 'bcrypt';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/auth/login', async (req, res) => {
  const { username = '', password = '' } = req.body;
  const [[usuario]] = await db.execute('SELECT id, username, password FROM usuarios WHERE username = ?', [username]);
  const coincide = usuario && await bcrypt.compare(password, usuario.password);
  if (!coincide) return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
  res.json({ mensaje: `Hola, ${usuario.username}` });
});

app.listen(3000);
```

#### Al superarla
Una lámpara verde y una roja. La Nima de la roja se encoge de hombros, hace una reverencia y se despega la cara por el borde, como un sobre. Abajo hay papel.

—Buen intento —dice la voz amable del Falsario, ya desde el pasillo—. Necesito estudiar un poco más el **personaje**.

#### Imagen
- Dos Nimas idénticas frente a un mostrador; sobre una se enciende una lámpara verde y sobre la otra, una roja.
- A la de la roja se le despega una esquina de la cara: es de papel.

### Micro-misión R05-N02-P4 · Lo que cuenta un mensaje amable

```meta
lugar: El mostrador de las claves
personajes: Nima, Telma, Gheco
criatura: ogro
carta: El mismo mensaje | «Usuario o contraseña incorrectos», falle lo que falle · un mensaje distinto revela quién tiene cuenta
recompensa: xp 15, monedas 3
```

#### Escena
Alguien llama toda la noche. —¿Está **bruno**? *Ese usuario no existe.* ¿Está **tati**? *Ese usuario no existe.* ¿Está **lucio**? *La contraseña es incorrecta.* Hay un silencio. Del otro lado se oye una pluma que anota: *lucio*.

#### Gheco sugiere
Los dos mensajes son verdad y son amables. El problema es que son **distintos**: quien llama aprende quién tiene cuenta, sin saber ninguna clave. Después prueba solo con esos.

En el login se contesta **una sola cosa**, falle lo que falle, y con el mismo número: 401. Los dos `if` se convierten en uno.

#### Desafío
Un solo `if`, un solo mensaje: `Usuario o contraseña incorrectos`.

#### Pasos
1. Tocá **Ejecutar** y compará las dos respuestas.
2. Borrá los dos `if`, con el renglón de `coincide` que está en el medio.
3. Escribí `const coincide = usuario && await bcrypt.compare(password, usuario.password);`.
4. Y `if (!coincide) return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });`. Tocá **Ejecutar**.

#### Archivos
usuarios.js
```javascript
// Cada clave, ya picada con bcrypt. (En tu API, esto sale de la base.)
export const usuarios = [
  { id: 1, username: 'telma', password: '$2b$08$gFWzvK7h7Z6HTZDiT1ZKT.TPacFG2MdyZ5a9MeWLoSOpU0xvyE1Cq', esAdmin: true },
  { id: 2, username: 'nima', password: '$2b$08$85eyC5mlyjXopIvbpea7m.xqJk9tXB0f3srA5cnnav9g4yrwsVwiK', esAdmin: false },
  { id: 3, username: 'lucio', password: '$2b$08$73iHww6LffrDkmbDQ7ZxKeag7c1an5AoCqYRCgfjjrGAptu.Gt3r2', esAdmin: false },
];
```

#### Pedidos
```http
### Este no existe
POST http://localhost:3000/auth/login
Content-Type: application/json

{ "username": "tati", "password": "hola1234" }

### Este sí, con otra clave
POST http://localhost:3000/auth/login
Content-Type: application/json

{ "username": "lucio", "password": "hola1234" }
```

#### Código inicial
```javascript
import express from 'express';
import bcrypt from 'bcrypt';
import { usuarios } from './usuarios.js';

const app = express();
app.use(express.json());

app.post('/auth/login', async (req, res) => {
  const { username = '', password = '' } = req.body;
  const usuario = usuarios.find((u) => u.username === username);
  if (!usuario) return res.status(404).json({ error: 'Ese usuario no existe' });
  const coincide = await bcrypt.compare(password, usuario.password);
  if (!coincide) return res.status(401).json({ error: 'La contraseña es incorrecta' });
  res.json({ mensaje: `Hola, ${usuario.username}` });
});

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
```

#### Solución
```javascript
import express from 'express';
import bcrypt from 'bcrypt';
import { usuarios } from './usuarios.js';

const app = express();
app.use(express.json());

app.post('/auth/login', async (req, res) => {
  const { username = '', password = '' } = req.body;
  const usuario = usuarios.find((u) => u.username === username);
  const coincide = usuario && await bcrypt.compare(password, usuario.password);
  if (!coincide) return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
  res.json({ mensaje: `Hola, ${usuario.username}` });
});

app.listen(3000);
```

#### Al superarla
Del otro lado, la pluma espera. *Usuario o contraseña incorrectos.* Otra vez. *Usuario o contraseña incorrectos.* Se oye un suspiro, y cuelgan con muchísima educación.

#### Imagen
- El tablero de noche, con un solo cable violeta encendido.
- El Contestador atiende con cara de póquer; a Nima se le escapa una sonrisa.

### Micro-misión R05-N02-P5 · La clave nueva

```meta
lugar: El mostrador de las claves
personajes: Nima, Lucio, Telma
criatura: goblin
carta: Cambiar la clave | comparar la ACTUAL · hashear la nueva · UPDATE usuarios SET password = ? WHERE id = ?
recompensa: xp 15, monedas 4
```

#### Escena
—Me la olvidé —dice Lucio—. ¿Me la leen? —No la tenemos —dice Nima. —¿Cómo que no la tienen? —Tenemos confeti. —Lucio lo piensa—. Ah —dice—. Está en la tapa de la libreta. Quiero **otra**.

#### Gheco sugiere
Para cambiar la clave se pide también **la actual**, aunque la persona ya esté adentro. Si dejó la compu abierta, quien pase no puede cambiársela.

Son las dos funciones que ya conocés, en orden: **`compare`** con la actual, y si está bien, **`hash`** de la nueva. Después, un `UPDATE`.

Es PUT porque se reemplaza la clave entera, y contesta **204**: salió bien y no hay nada para contar.

#### Desafío
Hasheá la clave nueva antes de guardarla.

#### Pasos
1. Tocá **Ejecutar**: cambia la clave… y después Lucio no puede entrar.
2. ¿Qué se está guardando? Arriba del `UPDATE` escribí `const hash = await bcrypt.hash(nueva, 8);`.
3. En los valores, cambiá `nueva` por `hash`. Tocá **Ejecutar**.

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
DB_PASS=central123
DB_DATABASE=central
```

base.sql
```sql
CREATE DATABASE IF NOT EXISTS central;
USE central;

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(30) NOT NULL UNIQUE,
  password CHAR(60) NOT NULL,
  es_admin BOOLEAN NOT NULL DEFAULT FALSE
);

INSERT INTO usuarios (username, password, es_admin) VALUES
  ('telma', '$2b$08$gFWzvK7h7Z6HTZDiT1ZKT.TPacFG2MdyZ5a9MeWLoSOpU0xvyE1Cq', TRUE),
  ('nima', '$2b$08$85eyC5mlyjXopIvbpea7m.xqJk9tXB0f3srA5cnnav9g4yrwsVwiK', FALSE),
  ('lucio', '$2b$08$73iHww6LffrDkmbDQ7ZxKeag7c1an5AoCqYRCgfjjrGAptu.Gt3r2', FALSE);
```

#### Pedidos
```http
### Con la actual mal
PUT http://localhost:3000/usuarios/3/password
Content-Type: application/json

{ "actual": "no me acuerdo", "nueva": "farolito azul" }

### Con la actual bien
PUT http://localhost:3000/usuarios/3/password
Content-Type: application/json

{ "actual": "farol2026", "nueva": "farolito azul" }

### Entrar con la nueva
POST http://localhost:3000/auth/login
Content-Type: application/json

{ "username": "lucio", "password": "farolito azul" }
```

#### Código inicial
```javascript
import express from 'express';
import bcrypt from 'bcrypt';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.put('/usuarios/:id/password', async (req, res) => {
  const { actual = '', nueva = '' } = req.body;
  const [[usuario]] = await db.execute('SELECT password FROM usuarios WHERE id = ?', [req.params.id]);
  const coincide = usuario && await bcrypt.compare(actual, usuario.password);
  if (!coincide) return res.status(401).json({ error: 'La clave actual no es esa' });
  await db.execute('UPDATE usuarios SET password = ? WHERE id = ?', [nueva, req.params.id]);
  res.status(204).end();
});

app.post('/auth/login', async (req, res) => {
  const { username = '', password = '' } = req.body;
  const [[usuario]] = await db.execute('SELECT username, password FROM usuarios WHERE username = ?', [username]);
  const coincide = usuario && await bcrypt.compare(password, usuario.password);
  if (!coincide) return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
  res.json({ mensaje: `Hola, ${usuario.username}` });
});

app.listen(3000);
```

#### Salida esperada
```
→ PUT /usuarios/3/password
← 401 Unauthorized
{ "error": "La clave actual no es esa" }

→ PUT /usuarios/3/password
← 204 No Content

→ POST /auth/login
← 200 OK
{ "mensaje": "Hola, lucio" }
```

#### Solución
```javascript
import express from 'express';
import bcrypt from 'bcrypt';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.put('/usuarios/:id/password', async (req, res) => {
  const { actual = '', nueva = '' } = req.body;
  const [[usuario]] = await db.execute('SELECT password FROM usuarios WHERE id = ?', [req.params.id]);
  const coincide = usuario && await bcrypt.compare(actual, usuario.password);
  if (!coincide) return res.status(401).json({ error: 'La clave actual no es esa' });
  const hash = await bcrypt.hash(nueva, 8);
  await db.execute('UPDATE usuarios SET password = ? WHERE id = ?', [hash, req.params.id]);
  res.status(204).end();
});

app.post('/auth/login', async (req, res) => {
  const { username = '', password = '' } = req.body;
  const [[usuario]] = await db.execute('SELECT username, password FROM usuarios WHERE username = ?', [username]);
  const coincide = usuario && await bcrypt.compare(password, usuario.password);
  if (!coincide) return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
  res.json({ mensaje: `Hola, ${usuario.username}` });
});

app.listen(3000);
```

#### Al superarla
Lucio arranca la tapa de la libreta y se la da a Rulo, que se la come. —Aprendió de mí —dice Telma, con los ojos húmedos.

Después mira la fila. Ciento doce personas, y cada una va a tener que decir su clave **en cada ventanilla**. —Así no llegamos a la noche —dice—. Hace falta un **pase**.

#### Imagen
- Lucio entrega la tapa arrancada de su libreta; Rulo mastica, muy serio.
- Detrás, una fila larguísima de gente de la Feria; Telma levanta una tarjeta brillante.

## R05-N03 · El pase con sello: JWT

```meta
tipo: tema
padre: R05-N02
precio: 10
criatura: goblin
temas: node.jwt
usa: node.bcrypt, react.jwt, arch.json
```

### Crónica

{mentor} le da a Nima una tarjeta larga y finita, dividida en tres por dos puntitos. Nima la da vuelta, la pone a contraluz y se asusta.

—¡Se lee **todo**! Dice quién soy. Dice que no soy administradora. ¡Lo puede leer cualquiera!

—Que se lea no importa —dice {mentor}, y apoya un tentáculo en la última parte, donde brilla un sello verde—. Importa **esto**. Si alguien cambia **una letra** de adelante, el sello de atrás no coincide. Y para hacer el sello hace falta un secreto que tengo yo.

En el pasillo, alguien guarda una lapicera violeta.

### Objetivos

- Saber qué es un **JWT** y cuáles son sus **tres partes**.
- Entender qué garantiza la firma… y qué **no**.
- Crear uno con **`sign`** y revisarlo con **`verify`**.
- Ponerle un **vencimiento**.

### Antes de empezar

- R05-N01: codificar, encriptar y hashear. De R01-N05, «sin estado».

### Explicación

#### El problema
REST es **sin estado**: el servidor no recuerda quién entró. ¿Mandamos usuario y clave en cada pedido? Habría que guardar la clave en la página y hacer la cuenta lenta de bcrypt cada vez.

Mejor: al entrar, el servidor da un **pase firmado**. El cliente lo muestra en cada pedido, y el servidor solo revisa la firma.

#### Tres partes
**JWT** quiere decir *JSON Web Token*, y es una norma (**RFC 7519**). Es un texto largo con dos puntos:

```
eyJhbGciOiJIUzI1NiJ9.eyJ1c2VySWQiOjIsImVzQWRtaW4iOmZhbHNlfQ.d0MP6h8A9GF8VotKusj9…
       header                        payload                        firma
```

| Parte | Qué tiene |
|---|---|
| **Header** (encabezado) | el tipo y con qué se firma: `{ "alg": "HS256", "typ": "JWT" }` |
| **Payload** (carga) | los datos: `{ "userId": 2, "esAdmin": false }`. Cada uno se llama ***claim*** |
| **Firma** (*signature*) | una cuenta hecha con las otras dos partes **y el secreto** |

#### Se lee, pero no se cambia
Las dos primeras partes están en **Base64**: **codificadas, no encriptadas**. Cualquiera las lee. Entonces:

- en el payload **nunca** va una clave ni un dato privado;
- la firma no esconde nada. Asegura que **nadie lo cambió** (integridad) y que lo hizo **quien tiene el secreto** (autenticidad).

#### Firmar, verificar y leer
```javascript
import jwt from 'jsonwebtoken';

const token = jwt.sign({ userId: 2 }, SECRETO, { expiresIn: '30m' }); // lo hace y lo firma
const datos = jwt.verify(token, SECRETO); // revisa; si algo está mal, LANZA un error
const ojo = jwt.decode(token);            // solo lee: NO revisa NADA
```

**`decode` no sirve para dejar entrar a nadie.** Lee cualquier pase, también uno inventado.

#### El vencimiento
Con **`expiresIn`** (vence en) se agrega el claim `exp`. También se agrega solo `iat`, el momento en que se hizo. Los dos son **segundos** contados desde 1970 (`Date.now()`, en cambio, da milisegundos).

¿Por qué vence? Porque un JWT **no se puede anular**. El servidor no tiene una lista de pases. Si le sacás un permiso a alguien, su pase viejo lo sigue teniendo hasta que venza. Por eso dura poco: 30 minutos es común.

#### El secreto
Quien lo tenga puede fabricar el pase que quiera, también de administrador. Va en el `.env`, es largo y es al azar. Para inventar uno:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Código de ejemplo

`index.js`

```javascript
import jwt from 'jsonwebtoken';

const SECRETO = process.env.JWT_SECRET;
const token = jwt.sign({ userId: 2, esAdmin: false }, SECRETO, { expiresIn: '30m' });

const partes = token.split('.');
console.log('Tiene', partes.length, 'partes');
console.log('Cualquiera lee el header:', Buffer.from(partes[0], 'base64').toString());

const datos = jwt.verify(token, SECRETO);
console.log('Con el secreto:', datos.userId, datos.esAdmin, '· dura', (datos.exp - datos.iat) / 60, 'minutos');

// Alguien cambia el payload y deja la misma firma
const falso = Buffer.from(JSON.stringify({ userId: 2, esAdmin: true })).toString('base64url');
const cambiado = [partes[0], falso, partes[2]].join('.');
console.log('decode le cree:', jwt.decode(cambiado));
try {
  jwt.verify(cambiado, SECRETO);
} catch (error) {
  console.log('verify no:', error.message);
}
```

`.env`

```
JWT_SECRET=un-texto-largo-y-al-azar-que-nadie-mas-sabe
```

### Salida esperada

```
Tiene 3 partes
Cualquiera lee el header: {"alg":"HS256","typ":"JWT"}
Con el secreto: 2 false · dura 30 minutos
decode le cree: { userId: 2, esAdmin: true }
verify no: invalid signature
```

### ¿Para qué sirve?

Cada vez que entrás a una página y seguís «adentro» al día siguiente, hay un pase guardado en algún lado. Con JWT, además, **cualquier** servidor que tenga el secreto puede revisarlo: no hace falta preguntarle a nadie. Por eso encaja tan bien con REST.

Podés pegar un pase **de prueba** en [jwt.io](https://jwt.io) y ver sus partes. Uno de verdad, nunca: es como prestar la llave.

### Errores habituales

**Esqueleto: `secretOrPrivateKey must have a value`.** El secreto es `undefined`: falta en el `.env`, o en tu compu faltó `--env-file=.env`.

**Goblin: `invalid signature`.** Lo cambiaron, o se firmó con otro secreto.

**Goblin: `jwt malformed`.** Eso no es un JWT. A veces es el texto `undefined`.

**Troll: `jwt expired`.** Venció. No es una falla: hay que entrar de nuevo.

**Ogro: usar `decode` para dejar pasar.** Acepta cualquier cosa. Siempre `verify`.

**Ogro: «el payload está encriptado».** Está **codificado**. Es la pregunta trampa preferida de los exámenes.

### Prueba del sello

1. ¿Cuáles son las tres partes? ¿Cuál depende del secreto?
2. «El payload está encriptado.» ¿Verdadero o falso?
3. ¿Qué pasa si cambio `esAdmin` a `true` en mi pase?
4. ¿Qué diferencia hay entre `verify` y `decode`?
5. ¿Por qué conviene que venza pronto?

### Referencias

- [Introducción a JWT](https://jwt.io/introduction) · en inglés, con dibujos
- [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken) · la biblioteca, en inglés

### Micro-misión R05-N03-P1 · Fabricar un pase

```meta
lugar: El taller de los pases
personajes: Nima, Telma
carta: jwt.sign | jwt.sign(datos, SECRETO) devuelve el pase · tres partes separadas por puntos: header, payload y firma
recompensa: xp 10, oro 10
```

#### Escena
El taller de los pases es un banco, una lámpara y un sello colgado de una cadena. La cadena es corta. —Para que no salga de paseo —dice Telma.

#### Gheco sugiere
Un **JWT** es un pase firmado: un texto con datos adentro y un sello al final. Lo hace la función **`jwt.sign`** (firmar), que recibe dos cosas: los **datos** y un **secreto** que solo sabe el servidor.

```javascript
const pase = jwt.sign({ panId: 7 }, SECRETO);
```

`split('.')` corta el texto en cada punto y devuelve una lista. Sirve para contar las partes.

Van los datos **mínimos**: quién es y si es administrador.

El secreto no se escribe en el código: está en el `.env`, con el nombre `JWT_SECRET`, y se lee con `process.env.JWT_SECRET`.

#### Desafío
Firmá un pase con `userId: 2` y `esAdmin: false`.

#### Pasos
1. Cambiá `''` por `jwt.sign({ userId: 2, esAdmin: false }, SECRETO)`.
2. Tocá **Ejecutar**: tres partes.

#### Archivos
.env
```
JWT_SECRET=un-texto-largo-y-al-azar-que-nadie-mas-sabe
```

#### Código inicial
```javascript
import jwt from 'jsonwebtoken';

const SECRETO = process.env.JWT_SECRET;

const pase = '';

const partes = pase.split('.');
console.log('Partes:', partes.length);
console.log('Header:', partes[0]);
```

#### Salida esperada
```
Partes: 3
Header: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9
```

#### Solución
```javascript
import jwt from 'jsonwebtoken';

const SECRETO = process.env.JWT_SECRET;

const pase = jwt.sign({ userId: 2, esAdmin: false }, SECRETO);

const partes = pase.split('.');
console.log('Partes:', partes.length);
console.log('Header:', partes[0]);
```

#### Al superarla
El sello cae con un golpe seco: **toc**. La tarjeta queda tibia. Nima la sopla, como si fuera pan.

#### Imagen
- Un banco de trabajo con una lámpara verde y un sello de bronce colgado de una cadena corta.
- Nima sopla una tarjeta larga y brillante, dividida en tres partes por dos puntos de luz.

### Micro-misión R05-N03-P2 · Se lee todo

```meta
lugar: El taller de los pases
personajes: Nima, Gheco, Telma
criatura: ogro
carta: El payload se lee | jwt.decode(pase) lee sin el secreto · codificado, no encriptado · nunca una clave ahí adentro
recompensa: xp 10, oro 10
```

#### Escena
—Le puse **todo** —dice Nima, contenta—. Así no hay que ir a la base. —Gheco agarra el pase, lo mira a contraluz y lee en voz alta: —«Flecha dos mil…» —Nima se lo saca de las manos.

#### Gheco sugiere
**`jwt.decode`** (decodificar) lee los datos de un pase **sin pedir el secreto**. Cualquiera puede hacer lo mismo, hasta sin programar. El payload está **codificado** en Base64, como la lista de Doblefondo. No está encriptado.

Entonces, la regla: en el payload va lo necesario para saber **quién es** y **qué puede**. Nunca una clave, un documento, un teléfono.

(`noTimestamp` le pide que no anote la hora en que se hizo, para ver solo nuestros datos.)

#### Desafío
Sacá del pase lo que no tiene que estar.

#### Pasos
1. Tocá **Ejecutar**: se lee la clave.
2. En `jwt.sign`, borrá `password: 'flecha2026',` y `dni: '30111222',`.
3. Tocá **Ejecutar**.

#### Archivos
.env
```
JWT_SECRET=un-texto-largo-y-al-azar-que-nadie-mas-sabe
```

#### Código inicial
```javascript
import jwt from 'jsonwebtoken';

const pase = jwt.sign({
  userId: 2,
  password: 'flecha2026',
  dni: '30111222',
  esAdmin: false,
}, process.env.JWT_SECRET, { noTimestamp: true });

// Alguien encuentra el pase tirado en la escalera. No sabe el secreto.
console.log('Lo que se lee:', jwt.decode(pase));
```

#### Salida esperada
```
Lo que se lee: { userId: 2, esAdmin: false }
```

#### Solución
```javascript
import jwt from 'jsonwebtoken';

const pase = jwt.sign({
  userId: 2,
  esAdmin: false,
}, process.env.JWT_SECRET, { noTimestamp: true });

// Alguien encuentra el pase tirado en la escalera. No sabe el secreto.
console.log('Lo que se lee:', jwt.decode(pase));
```

#### Al superarla
—Entonces, ¿qué esconde? —pregunta Nima. —Nada —dice Telma—. **Demuestra**. Es otra cosa.

#### Imagen
- Gheco sostiene una tarjeta a contraluz: se transparentan las letras de adentro.
- Nima se estira para sacársela, colorada.

### Micro-misión R05-N03-P3 · Una letra

```meta
lugar: El taller de los pases
personajes: Nima, Telma, El Falsario
criatura: goblin
carta: verify, no decode | jwt.verify(pase, SECRETO) revisa la firma y LANZA si no coincide · decode le cree a cualquiera
recompensa: xp 15, monedas 3
```

#### Escena
Bajo la puerta aparece un pase. Es de Nima, con su firma. Solo que donde decía `false`, ahora dice `true`. Está **tan** bien hecho que la tinta violeta casi no se nota.

#### Gheco sugiere
`decode` lee y no revisa nada. Para revisar está **`jwt.verify`** (verificar), que recibe el pase y el secreto. Vuelve a hacer la firma y la compara. Si coincide, devuelve los datos. Si no, **lanza un error**, y por eso se usa adentro de un `try`:

```javascript
const datos = jwt.verify(pase, SECRETO);
```

`error.message` dice qué pasó: `invalid signature` es «la firma no es válida».

#### Desafío
Que la puerta revise en lugar de solo leer.

#### Pasos
1. Tocá **Ejecutar**: el pase falso entra como administrador.
2. Cambiá `jwt.decode(pase)` por `jwt.verify(pase, process.env.JWT_SECRET)`.
3. Tocá **Ejecutar**.

#### Archivos
pases.js
```javascript
export const bueno = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjIsImVzQWRtaW4iOmZhbHNlfQ.d0MP6h8A9GF8VotKusj9UFrl1oYwdYa9YCN1WJ2Xz_0';
// El mismo, con el false cambiado por true. La firma es la de antes.
export const cambiado = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjIsImVzQWRtaW4iOnRydWV9.d0MP6h8A9GF8VotKusj9UFrl1oYwdYa9YCN1WJ2Xz_0';
```

.env
```
JWT_SECRET=un-texto-largo-y-al-azar-que-nadie-mas-sabe
```

#### Código inicial
```javascript
import jwt from 'jsonwebtoken';
import { bueno, cambiado } from './pases.js';

function puerta(pase) {
  try {
    const datos = jwt.decode(pase);
    console.log('Pasa el usuario', datos.userId, '· administrador:', datos.esAdmin);
  } catch (error) {
    console.log('No pasa:', error.message);
  }
}

puerta(bueno);
puerta(cambiado);
```

#### Salida esperada
```
Pasa el usuario 2 · administrador: false
No pasa: invalid signature
```

#### Solución
```javascript
import jwt from 'jsonwebtoken';
import { bueno, cambiado } from './pases.js';

function puerta(pase) {
  try {
    const datos = jwt.verify(pase, process.env.JWT_SECRET);
    console.log('Pasa el usuario', datos.userId, '· administrador:', datos.esAdmin);
  } catch (error) {
    console.log('No pasa:', error.message);
  }
}

puerta(bueno);
puerta(cambiado);
```

#### Al superarla
El sello falso se vuelve gris y se deshace. Del otro lado de la puerta alguien dice, sin enojo: —Ah. **La firma**. Claro.

#### Imagen
- Dos pases idénticos sobre el banco: uno con el sello verde encendido; el otro, gris, se deshace en ceniza violeta.
- Nima los compara con una lupa; por debajo de la puerta se ve la sombra de dos zapatos elegantes.

### Micro-misión R05-N03-P4 · Treinta minutos

```meta
lugar: El taller de los pases
personajes: Nima, Quirque, Telma
criatura: troll
carta: El vencimiento | { expiresIn: '30m' } · agrega exp, en segundos · vencido: verify lanza «jwt expired»
recompensa: xp 15, monedas 3
```

#### Escena
Quirque encuentra un pase en el andén. Lo da vuelta. —¿Y esto hasta **cuándo** sirve? —pregunta. Nadie contesta. Quirque se sienta, despacio. —¿Para **siempre**?

#### Gheco sugiere
Un pase firmado no se puede anular: el servidor no tiene ninguna lista. Si se pierde, sirve para quien lo encuentre. Por eso se le pone un **vencimiento**, en el tercer dato de `sign`:

```javascript
jwt.sign({ panId: 7 }, SECRETO, { expiresIn: '2h' });
```

**`expiresIn`** es «vence en». `'30m'` son treinta minutos; `'2h'`, dos horas; `'7d'`, siete días.

Adentro del pase aparecen dos datos nuevos: `iat` (cuándo se hizo) y `exp` (cuándo vence), en segundos. La resta es cuánto dura.

#### Desafío
Que el pase dure 30 minutos.

#### Pasos
1. Tocá **Ejecutar**: no tiene vencimiento.
2. Después de `SECRETO`, agregá `, { expiresIn: '30m' }`.
3. Tocá **Ejecutar**. El segundo pase se hizo en enero: mirá qué le pasa.

#### Archivos
viejo.js
```javascript
// Un pase de verdad, bien firmado, de enero
export const viejo = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjIsImVzQWRtaW4iOmZhbHNlLCJpYXQiOjE3NjcyMjU2MDAsImV4cCI6MTc2NzIyNzQwMH0.PIN62c4OSD34ZBLxlKl45FQbRBmbbN98JL9hgGZY_kM';
```

.env
```
JWT_SECRET=un-texto-largo-y-al-azar-que-nadie-mas-sabe
```

#### Código inicial
```javascript
import jwt from 'jsonwebtoken';
import { viejo } from './viejo.js';

const SECRETO = process.env.JWT_SECRET;
const pase = jwt.sign({ userId: 2, esAdmin: false }, SECRETO);

const { iat, exp } = jwt.verify(pase, SECRETO);
console.log(exp ? `Dura ${(exp - iat) / 60} minutos` : 'No vence nunca');

try {
  jwt.verify(viejo, SECRETO);
} catch (error) {
  console.log('El de enero:', error.message);
}
```

#### Salida esperada
```
Dura 30 minutos
El de enero: jwt expired
```

#### Solución
```javascript
import jwt from 'jsonwebtoken';
import { viejo } from './viejo.js';

const SECRETO = process.env.JWT_SECRET;
const pase = jwt.sign({ userId: 2, esAdmin: false }, SECRETO, { expiresIn: '30m' });

const { iat, exp } = jwt.verify(pase, SECRETO);
console.log(exp ? `Dura ${(exp - iat) / 60} minutos` : 'No vence nunca');

try {
  jwt.verify(viejo, SECRETO);
} catch (error) {
  console.log('El de enero:', error.message);
}
```

#### Al superarla
Quirque ajusta sus dos relojes al pase de Nima. —Treinta minutos —repite, como quien dice el nombre de un hijo—. **Exactos**.

#### Imagen
- Una tarjeta con un relojito de luz que corre en una esquina; al lado, otra opaca y con telarañas.
- Quirque, sentado en el andén, se abanica con la gorra, aliviado.

### Micro-misión R05-N03-P5 · Verdadero o falso: el sello

```meta
lugar: El taller de los pases
personajes: Nima, Telma, Gheco
criatura: troll
carta: Lo que siempre preguntan | hashear no es encriptar · el payload se lee · la firma detecta cambios · un JWT no se anula: vence
recompensa: xp 15, monedas 4
```

#### Escena
Telma apaga la lámpara. —Ahora contámelo vos —dice, en la oscuridad—. Sin mirar.

#### Gheco sugiere
Seis frases, como las del examen. Escribí `true` o `false` en lugar de cada `null`.

Leé **dos veces** cada una. Las trampas clásicas:
- cambiar una palabra por otra parecida: *encriptar* por *hashear*, *codificado* por *encriptado*;
- dar vuelta quién hace qué;
- los «siempre», «nunca» y «cualquiera».

#### Desafío
Contestá las seis. Si alguna está mal, la salida te dice por qué.

#### Pasos
1. Cambiá cada `null` por `true` o `false`.
2. Tocá **Ejecutar** y leé las pistas de las que tengan ✗.

#### Archivos
corregir.js
```javascript
const claves = [
  [false, 'la hashea: lo encriptado se puede recuperar, y un hash no'],
  [true, 'la sal es al azar y distinta cada vez: de eso se trata'],
  [false, 'está codificado en Base64: lo lee cualquiera, sin ninguna clave'],
  [true, 'la firma se calcula con las otras dos partes y el secreto'],
  [false, 'no hay ninguna lista: hay que esperar a que venza, y por eso dura poco'],
  [false, 'decode solo lee; el que revisa la firma es verify'],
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
  null, // 1. bcrypt encripta la contraseña.
  null, // 2. Dos usuarios con la misma clave tienen hashes de bcrypt distintos.
  null, // 3. El payload de un JWT está encriptado.
  null, // 4. Si cambio una letra del payload, la firma deja de coincidir.
  null, // 5. El servidor puede anular un JWT borrándolo de su lista.
  null, // 6. jwt.decode() comprueba que el pase sea auténtico.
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
  false, // 1. bcrypt encripta la contraseña.
  true, // 2. Dos usuarios con la misma clave tienen hashes de bcrypt distintos.
  false, // 3. El payload de un JWT está encriptado.
  true, // 4. Si cambio una letra del payload, la firma deja de coincidir.
  false, // 5. El servidor puede anular un JWT borrándolo de su lista.
  false, // 6. jwt.decode() comprueba que el pase sea auténtico.
]);
```

#### Al superarla
La lámpara se prende sola. —Ya podés explicárselo a otro —dice Telma—. Es la única forma de saber si lo sabés. —Y mira, por encima del hombro de Nima, a dos estatuas de bronce que hay al fondo del pasillo—. Vamos a **despertarlos**.

#### Imagen
- El taller a oscuras: solo se ven los ojos dorados de Telma y seis lucecitas que se encienden.
- Al fondo del pasillo, dos estatuas de bronce custodian dos puertas cerradas.

## R05-N04 · Quién: la puerta del pase

```meta
tipo: tema
padre: R05-N03
precio: 10
criatura: esqueleto
temas: node.jwt
usa: node.jwt, node.middleware, web.http
```

### Crónica

Las estatuas son dos porteros de bronce, del alto de una puerta cada uno. Telma les da cuerda con una llave. El primero abre un ojo.

—**¿Quién sos?** —dice. La voz sale de muy adentro.

—Nima —dice Nima.

—**¿Quién sos?** —repite el portero, y estira la mano.

—No entiende nombres —explica {mentor}—. Se llama **Quién**. Entiende pases. Y no se acuerda de nadie: si volvés en un minuto, te pregunta de nuevo.

—¿Y el otro?

El otro portero sigue dormido. Tiene los brazos cruzados. —Al otro lo despertamos mañana —dice {mentor}—. Es **más difícil**.

### Objetivos

- Que el **login** entregue un pase.
- Mandar el pase en la cabecera **`Authorization: Bearer …`**.
- Escribir el **guardia** que lo revisa y contesta **401** si no sirve.
- Saber quién hizo el pedido, con **`req.usuario`**.

### Antes de empezar

- R05-N02 (login), R05-N03 (JWT) y R02-N04 (guardias).

### Explicación

#### El recorrido completo
Esto se pregunta en todos los exámenes. Aprendelo como una historia:

1. El cliente manda usuario y clave a `POST /auth/login`.
2. El servidor busca al usuario y compara con `bcrypt.compare`.
3. Si está bien, **firma** un pase con `jwt.sign` y lo contesta.
4. El cliente lo guarda y lo manda en **cada** pedido.
5. Un guardia lo **verifica** y deja los datos en `req.usuario`.
6. Cuando vence, contesta **401**, y hay que entrar de nuevo.

#### Dónde viaja
En una cabecera, con una palabra adelante:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIs…
```

***Bearer*** es «portador»: «dejá pasar a quien **traiga** esto». Va con mayúscula, un espacio y el pase.

#### El guardia
Es un middleware como los del Expreso:

```javascript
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
```

- `split(' ')` separa la palabra del pase.
- `verify` lanza un error si la firma no coincide **o** si venció.
- Los datos quedan en **`req.usuario`**, para quien venga después.

Se pone en las rutas que lo necesitan: `app.get('/perfil', conPase, …)`.

#### ¿Dónde lo guarda la página?
En la Senda del Almacén de los Faroles, del curso de React, está el otro lado: guardarlo, mandarlo en cada `fetch` y volver al ingreso cuando llega un 401.

### Código de ejemplo

`index.js`

```javascript
import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { conPase } from './guardias.js';
import { usuarios } from './usuarios.js';

const app = express();
app.use(express.json());

app.post('/auth/login', async (req, res) => {
  const { username = '', password = '' } = req.body;
  const usuario = usuarios.find((u) => u.username === username);
  const coincide = usuario && await bcrypt.compare(password, usuario.password);
  if (!coincide) return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
  const token = jwt.sign({ userId: usuario.id, esAdmin: usuario.esAdmin }, process.env.JWT_SECRET, { expiresIn: '30m' });
  res.json({ token });
});

app.get('/perfil', conPase, (req, res) => {
  const { username } = usuarios.find((u) => u.id === req.usuario.userId);
  res.json({ username, esAdmin: req.usuario.esAdmin });
});

app.listen(3000);
```

`guardias.js`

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

`usuarios.js`

```javascript
// Cada clave, ya picada con bcrypt. (En tu API, esto sale de la base.)
export const usuarios = [
  { id: 1, username: 'telma', password: '$2b$08$gFWzvK7h7Z6HTZDiT1ZKT.TPacFG2MdyZ5a9MeWLoSOpU0xvyE1Cq', esAdmin: true },
  { id: 2, username: 'nima', password: '$2b$08$85eyC5mlyjXopIvbpea7m.xqJk9tXB0f3srA5cnnav9g4yrwsVwiK', esAdmin: false },
  { id: 3, username: 'lucio', password: '$2b$08$73iHww6LffrDkmbDQ7ZxKeag7c1an5AoCqYRCgfjjrGAptu.Gt3r2', esAdmin: false },
];
```

`.env`

```
JWT_SECRET=un-texto-largo-y-al-azar-que-nadie-mas-sabe
```

`pedidos.http`

```http
### Entrar
# @name login
POST http://localhost:3000/auth/login
Content-Type: application/json

{ "username": "nima", "password": "flecha2026" }

### Sin pase
GET http://localhost:3000/perfil

### Con pase
GET http://localhost:3000/perfil
Authorization: Bearer {{login.response.body.token}}

### Con un pase inventado
GET http://localhost:3000/perfil
Authorization: Bearer dejame.pasar.porfa
```

### Salida esperada

```
→ POST /auth/login
← 200 OK
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjIsImVzQWRtaW4iOmZhbHNlLCJpYXQiOjE3NzI0OTYwMDAsImV4cCI6MTc3MjQ5NzgwMH0.4g0Xzd1e5wv4QzvWO5lvVpknFVSd4Af4XgdJHbR9Wp4"
}

→ GET /perfil
← 401 Unauthorized
{ "error": "Falta el pase" }

→ GET /perfil
← 200 OK
{ "username": "nima", "esAdmin": false }

→ GET /perfil
← 401 Unauthorized
{ "error": "El pase no sirve" }
```

### ¿Para qué sirve?

En el archivo de pedidos, `# @name login` le pone nombre a un pedido, y `{{login.response.body.token}}` usa un dato de su respuesta. Así no hay que copiar el pase a mano. Es la forma de REST Client, en VS Code.

### Errores habituales

**Esqueleto: 401 siempre, con un pase bueno.** Falta la palabra `Bearer`, o el espacio. O el secreto con que se firmó no es el mismo con que se revisa.

**Goblin: `jwt malformed`.** Le pasaste a `verify` la cabecera entera, con `Bearer` adelante.

**Orco: `Cannot read properties of undefined (reading 'userId')`.** La ruta usa `req.usuario`, pero el guardia no está puesto.

**Ogro: el pedido no termina nunca.** Falta el `next()` en el guardia.

**Ogro: el `fetch` no manda el pase.** No viaja solo: hay que poner la cabecera en cada pedido.

### Prueba del sello

1. Contá el recorrido de un pase, en seis pasos.
2. ¿En qué cabecera viaja, y con qué palabra adelante?
3. ¿Qué deja el guardia en `req.usuario`?
4. ¿Qué contesta si el pase venció?
5. ¿Por qué el portero te pregunta cada vez?

### Referencias

- [La cabecera Authorization](https://developer.mozilla.org/es/docs/Web/HTTP/Headers/Authorization) · MDN, en castellano
- [REST Client](https://marketplace.visualstudio.com/items?itemName=humao.rest-client) · la extensión de VS Code para los `.http`

### Micro-misión R05-N04-P1 · El pase, al entrar

```meta
lugar: La puerta de Quién
personajes: Nima, Telma, Quién
criatura: esqueleto
carta: El login da un pase | jwt.sign({ userId, esAdmin }, process.env.JWT_SECRET, { expiresIn: '30m' }) · se contesta { token }
recompensa: xp 10, oro 10
```

#### Escena
Nima dice su clave. El portero asiente. Nima avanza un paso. —**¿Quién sos?** —¡Recién te lo dije! —**¿Quién sos?**

#### Gheco sugiere
El login ya comprueba la clave, pero después no entrega nada: en el pedido siguiente, nadie se acuerda. Falta **firmar un pase** y dárselo.

Es el `jwt.sign` del nodo anterior, con los datos del usuario que se encontró en la lista:

```javascript
jwt.sign({ panId: pan.id }, process.env.JWT_SECRET, { expiresIn: '2h' });
```

Para probarlo hay un segundo pedido, `GET /perfil`, que ya sabe revisar pases. En los pedidos, `{{login.response.body.token}}` quiere decir: «el `token` que contestó el login».

#### Desafío
Firmá el pase, que dure 30 minutos, con `userId` y `esAdmin`.

#### Pasos
1. Cambiá `''` por `jwt.sign({ userId: usuario.id, esAdmin: usuario.esAdmin }, process.env.JWT_SECRET, { expiresIn: '30m' })`.
2. Tocá **Ejecutar**: el portero te tiene que reconocer.

#### Archivos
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
### Entrar
# @name login
POST http://localhost:3000/auth/login
Content-Type: application/json

{ "username": "nima", "password": "flecha2026" }

### ¿Quién soy?
GET http://localhost:3000/perfil
Authorization: Bearer {{login.response.body.token}}
```

#### Código inicial
```javascript
import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { conPase } from './guardias.js';
import { usuarios } from './usuarios.js';

const app = express();
app.use(express.json());

app.post('/auth/login', async (req, res) => {
  const { username = '', password = '' } = req.body;
  const usuario = usuarios.find((u) => u.username === username);
  const coincide = usuario && await bcrypt.compare(password, usuario.password);
  if (!coincide) return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
  const token = '';
  res.json({ token });
});

app.get('/perfil', conPase, (req, res) => {
  const { userId, esAdmin } = req.usuario;
  res.json({ userId, esAdmin });
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /auth/login
← 200 OK
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjIsImVzQWRtaW4iOmZhbHNlLCJpYXQiOjE3NzI0OTYwMDAsImV4cCI6MTc3MjQ5NzgwMH0.4g0Xzd1e5wv4QzvWO5lvVpknFVSd4Af4XgdJHbR9Wp4"
}

→ GET /perfil
← 200 OK
{ "userId": 2, "esAdmin": false }
```

#### Solución
```javascript
import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { conPase } from './guardias.js';
import { usuarios } from './usuarios.js';

const app = express();
app.use(express.json());

app.post('/auth/login', async (req, res) => {
  const { username = '', password = '' } = req.body;
  const usuario = usuarios.find((u) => u.username === username);
  const coincide = usuario && await bcrypt.compare(password, usuario.password);
  if (!coincide) return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
  const token = jwt.sign({ userId: usuario.id, esAdmin: usuario.esAdmin }, process.env.JWT_SECRET, { expiresIn: '30m' });
  res.json({ token });
});

app.get('/perfil', conPase, (req, res) => {
  const { userId, esAdmin } = req.usuario;
  res.json({ userId, esAdmin });
});

app.listen(3000);
```

#### Al superarla
Nima muestra la tarjeta. —**¿Quién s…?** —El portero la mira, inclina la cabeza y se corre. No dice nada. En él, es efusivo.

#### Imagen
- Quién, un portero de bronce del alto de una puerta, con un solo ojo abierto y verde, extiende la mano.
- Nima le muestra la tarjeta brillante, en puntas de pie.

### Micro-misión R05-N04-P2 · Sin pase no hay puerta

```meta
lugar: La puerta de Quién
personajes: Nima, Quién, Rulo
criatura: esqueleto
carta: Leer la cabecera | (req.headers.authorization ?? '').split(' ') da [tipo, token] · si falta, 401
recompensa: xp 10, oro 10
```

#### Escena
Rulo pasa corriendo, como siempre, con su rollo de cable. El portero estira un brazo. Rulo queda colgado de los tiradores, todavía moviendo los pies.

#### Gheco sugiere
El pase viene en la cabecera `Authorization`, así: `Bearer eyJhb…`. Hay que separar la palabra del pase. **`split(' ')`** corta el texto en el espacio y da una lista de dos, que se guarda en dos nombres:

```javascript
const [tipo, token] = 'Bearer abc'.split(' '); // tipo: 'Bearer' · token: 'abc'
```

¿Y si la cabecera no vino? Es `undefined`, y no se puede cortar. Con **`?? ''`** (si no hay, un texto vacío) no se rompe.

Esta vez se escribe `guardias.js`. La mitad que revisa la firma ya está.

#### Desafío
Si el tipo no es `Bearer` o no hay token, contestá 401 con `Falta el pase`.

#### Pasos
1. Tocá **Ejecutar**: los tres contestan lo mismo, y no ayuda.
2. Debajo de `const [tipo, token]…` escribí `if (tipo !== 'Bearer' || !token) return res.status(401).json({ error: 'Falta el pase' });`. Las dos rayas `||` son «o».
3. Tocá **Ejecutar**.

#### Archivo
guardias.js

#### Archivos
index.js
```javascript
import express from 'express';
import { conPase } from './guardias.js';

const app = express();

app.get('/tablero', conPase, (req, res) => res.json({ fusibles: 12 }));

app.listen(3000);
```

.env
```
JWT_SECRET=un-texto-largo-y-al-azar-que-nadie-mas-sabe
```

#### Pedidos
```http
### Rulo, corriendo
GET http://localhost:3000/tablero

### Con otra cosa
GET http://localhost:3000/tablero
Authorization: Clave flecha2026

### Con un pase inventado
GET http://localhost:3000/tablero
Authorization: Bearer soy.rulo.posta
```

#### Código inicial
```javascript
import jwt from 'jsonwebtoken';

export function conPase(req, res, next) {
  const [tipo, token] = (req.headers.authorization ?? '').split(' ');
  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'El pase no sirve' });
  }
}
```

#### Salida esperada
```
→ GET /tablero
← 401 Unauthorized
{ "error": "Falta el pase" }

→ GET /tablero
← 401 Unauthorized
{ "error": "Falta el pase" }

→ GET /tablero
← 401 Unauthorized
{ "error": "El pase no sirve" }
```

#### Solución
```javascript
import jwt from 'jsonwebtoken';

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
```

#### Al superarla
—¡Trabajo acá! ¡Hace **años**! —protesta Rulo, en el aire. —**¿Quién sos?** —pregunta el portero, muy interesado.

#### Imagen
- El portero de bronce sostiene a Rulo de los tiradores con dos dedos; el rollo de cable se desenrolla por el piso.
- Nima llega con una tarjeta nueva en la mano.

### Micro-misión R05-N04-P3 · La firma y la hora

```meta
lugar: La puerta de Quién
personajes: Nima, Quién, El Falsario
criatura: goblin
carta: verify en el guardia | try { req.usuario = jwt.verify(…); next(); } catch { 401 } · sirve para firma falsa y para vencido
recompensa: xp 15, monedas 3
```

#### Escena
Tres tarjetas en la bandeja del portero. Una, buena. Una, de enero. Y una tan, tan prolija que da miedo.

#### Gheco sugiere
Ahora la otra mitad del guardia. **`jwt.verify`** devuelve los datos si todo está bien, y **lanza** un error si la firma no coincide o si el pase venció. Con `try` y `catch` se separan los dos caminos:

- **salió bien**: se guardan los datos en `req.usuario` y se llama a `next()`, que es «que pase el que sigue»;
- **algo falló**: 401.

`catch` sin paréntesis es válido: acá no hace falta saber **qué** falló. Tampoco conviene contarlo.

#### Desafío
Revisá el pase, anotá los datos y dejá seguir.

#### Pasos
1. Tocá **Ejecutar**: los tres quedan afuera.
2. Adentro del `try`: `req.usuario = jwt.verify(token, process.env.JWT_SECRET);`.
3. Debajo: `next();`. Borrá el renglón del `throw`. Tocá **Ejecutar**.

#### Archivo
guardias.js

#### Archivos
index.js
```javascript
import express from 'express';
import { conPase } from './guardias.js';

const app = express();

app.get('/tablero', conPase, (req, res) => res.json({ usuario: req.usuario.userId, fusibles: 12 }));

app.listen(3000);
```

.env
```
JWT_SECRET=un-texto-largo-y-al-azar-que-nadie-mas-sabe
```

#### Pedidos
```http
### La buena
GET http://localhost:3000/tablero
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjIsImVzQWRtaW4iOmZhbHNlfQ.d0MP6h8A9GF8VotKusj9UFrl1oYwdYa9YCN1WJ2Xz_0

### La de enero
GET http://localhost:3000/tablero
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjIsImVzQWRtaW4iOmZhbHNlLCJpYXQiOjE3NjcyMjU2MDAsImV4cCI6MTc2NzIyNzQwMH0.PIN62c4OSD34ZBLxlKl45FQbRBmbbN98JL9hgGZY_kM

### La demasiado prolija
GET http://localhost:3000/tablero
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjIsImVzQWRtaW4iOnRydWV9.d0MP6h8A9GF8VotKusj9UFrl1oYwdYa9YCN1WJ2Xz_0
```

#### Código inicial
```javascript
import jwt from 'jsonwebtoken';

export function conPase(req, res, next) {
  const [tipo, token] = (req.headers.authorization ?? '').split(' ');
  if (tipo !== 'Bearer' || !token) return res.status(401).json({ error: 'Falta el pase' });
  try {
    throw new Error('Todavía no reviso pases');
  } catch {
    res.status(401).json({ error: 'El pase no sirve' });
  }
}
```

#### Salida esperada
```
→ GET /tablero
← 200 OK
{ "usuario": 2, "fusibles": 12 }

→ GET /tablero
← 401 Unauthorized
{ "error": "El pase no sirve" }

→ GET /tablero
← 401 Unauthorized
{ "error": "El pase no sirve" }
```

#### Solución
```javascript
import jwt from 'jsonwebtoken';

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
```

#### Al superarla
El portero devuelve dos tarjetas con dos dedos, como quien devuelve un pescado. La tercera la sostiene contra la luz y asiente. Nima juraría que le guiñó el ojo. Tiene uno solo abierto, así que no es seguro.

#### Imagen
- Una bandeja con tres tarjetas: una brilla en verde, una está opaca con telarañas y otra larga humo violeta.
- El portero las examina con su único ojo abierto, como una lámpara.

### Micro-misión R05-N04-P4 · El libro de cada uno

```meta
lugar: La puerta de Quién
personajes: Nima, Lucio, Quién
criatura: orco
carta: El guardia va en la ruta | app.get('/mi-libreta', conPase, …) · sin él, req.usuario es undefined
recompensa: xp 15, monedas 3
```

#### Escena
Lucio pide **su** libreta. El orco del estante le trae una al azar. —Esta tampoco es —dice Lucio, por sexta vez—. ¿Usted sabe quién soy? —El orco se encoge de hombros. No le dijeron.

#### Gheco sugiere
La ruta usa `req.usuario.userId` para buscar la libreta de quien pide. Pero `req.usuario` lo pone **el guardia**, y en esta ruta no hay ninguno. Leer algo adentro de lo que no existe da un error, y sale un 500.

Se agrega entre la dirección y la función, como todos los guardias:

```javascript
app.get('/mi-pan', conPase, (req, res) => { … });
```

Fijate que en la dirección **no** va el número del usuario. No hace falta: el pase ya dice quién es, y no se puede mentir.

#### Desafío
Poné el guardia en `/mi-libreta`.

#### Pasos
1. Tocá **Ejecutar**: 500.
2. Después de `'/mi-libreta',` agregá `conPase,`.
3. Tocá **Ejecutar**: a cada uno, la suya. Y sin pase, 401.

#### Archivos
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

#### Pedidos
```http
### Lucio
GET http://localhost:3000/mi-libreta
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjMsImVzQWRtaW4iOmZhbHNlfQ._QShsgEKiWDDacDOR5BX8AvrHAozErd5goxExf0OwhU

### Nima
GET http://localhost:3000/mi-libreta
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjIsImVzQWRtaW4iOmZhbHNlfQ.d0MP6h8A9GF8VotKusj9UFrl1oYwdYa9YCN1WJ2Xz_0

### Nadie
GET http://localhost:3000/mi-libreta
```

#### Código inicial
```javascript
import express from 'express';
import { conPase } from './guardias.js';

const app = express();

const libretas = [
  { userId: 2, notas: ['Preguntar por el portal'] },
  { userId: 3, notas: ['Farol 88: cambiar el vidrio', 'Comprar mecha'] },
];

app.get('/mi-libreta', (req, res) => {
  const libreta = libretas.find((l) => l.userId === req.usuario.userId);
  res.json(libreta.notas);
});

app.use((err, req, res, next) => {
  res.status(500).json({ error: 'Error en el servidor' });
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /mi-libreta
← 200 OK
["Farol 88: cambiar el vidrio", "Comprar mecha"]

→ GET /mi-libreta
← 200 OK
["Preguntar por el portal"]

→ GET /mi-libreta
← 401 Unauthorized
{ "error": "Falta el pase" }
```

#### Solución
```javascript
import express from 'express';
import { conPase } from './guardias.js';

const app = express();

const libretas = [
  { userId: 2, notas: ['Preguntar por el portal'] },
  { userId: 3, notas: ['Farol 88: cambiar el vidrio', 'Comprar mecha'] },
];

app.get('/mi-libreta', conPase, (req, res) => {
  const libreta = libretas.find((l) => l.userId === req.usuario.userId);
  res.json(libreta.notas);
});

app.use((err, req, res, next) => {
  res.status(500).json({ error: 'Error en el servidor' });
});

app.listen(3000);
```

#### Al superarla
—¡**Esta**! —Lucio abraza la libreta. Nima mira la suya: *Preguntar por el portal*. La cierra rápido. Telma, al fondo, hace como que no vio.

#### Imagen
- Un orco bibliotecario, aliviado, entrega dos libretas a la vez, cada una a su dueño.
- Nima aprieta la suya contra el pecho; Telma mira para otro lado.

### Micro-misión R05-N04-P5 · Del lado del que pide

```meta
lugar: La avenida, arriba, en la Feria
personajes: Nima, Bruno, Gheco
criatura: slime
carta: El pedido con pase | Authorization: Bearer {{login.response.body.token}} · debajo del verbo, sin renglón vacío en el medio
recompensa: xp 15, monedas 4
```

#### Escena
Nima sube un rato a la Feria. Bruno le pide a su teléfono la libreta, y el teléfono le muestra un **401** gigante. —Está roto —dice Bruno. —No —dice Nima—. Pediste y no dijiste quién sos.

#### Gheco sugiere
Ahora del otro lado: el de quien pide. Esta vez escribís el archivo **`pedidos.http`**.

Las **cabeceras** van debajo del renglón del verbo, una por renglón, **sin** ninguno vacío en el medio. Un renglón vacío significa «ahora viene el cuerpo».

```http
GET http://localhost:3000/panes
Authorization: Bearer {{entrada.response.body.token}}
```

Lo de las llaves es «el `token` de la respuesta del pedido llamado `entrada`». Acá el pedido se llama `login`: lo dice el renglón `# @name login`.

#### Desafío
Mandá el pase en el segundo pedido.

#### Pasos
1. Tocá **Ejecutar**: 401.
2. Debajo del `GET`, pegado, escribí `Authorization: Bearer {{login.response.body.token}}`.
3. Tocá **Ejecutar**.

#### Archivo
pedidos.http

#### Archivos
index.js
```javascript
import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { conPase } from './guardias.js';
import { usuarios } from './usuarios.js';

const app = express();
app.use(express.json());

app.post('/auth/login', async (req, res) => {
  const { username = '', password = '' } = req.body;
  const usuario = usuarios.find((u) => u.username === username);
  const coincide = usuario && await bcrypt.compare(password, usuario.password);
  if (!coincide) return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
  res.json({ token: jwt.sign({ userId: usuario.id, esAdmin: usuario.esAdmin }, process.env.JWT_SECRET, { expiresIn: '30m' }) });
});

app.get('/perfil', conPase, (req, res) => res.json({ soy: req.usuario.userId }));

app.listen(3000);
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

#### Código inicial
```http
### Entrar
# @name login
POST http://localhost:3000/auth/login
Content-Type: application/json

{ "username": "lucio", "password": "farol2026" }

### ¿Quién soy?
GET http://localhost:3000/perfil
```

#### Salida esperada
```
→ POST /auth/login
← 200 OK
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjMsImVzQWRtaW4iOmZhbHNlLCJpYXQiOjE3NzI0OTYwMDAsImV4cCI6MTc3MjQ5NzgwMH0.-8GOya5Ue4jXqU40Pd2CbIgCd81hkoyaqDPIpAKVamI"
}

→ GET /perfil
← 200 OK
{ "soy": 3 }
```

#### Solución
```http
### Entrar
# @name login
POST http://localhost:3000/auth/login
Content-Type: application/json

{ "username": "lucio", "password": "farol2026" }

### ¿Quién soy?
GET http://localhost:3000/perfil
Authorization: Bearer {{login.response.body.token}}
```

#### Al superarla
El teléfono de Bruno se pone verde. —¿Y por qué entraste como **Lucio**? —pregunta Nima. Bruno mira el techo. —Es un farol muy interesante —dice—. El techo.

Nima deja de sonreír. Abajo, el portero dejó pasar a Bruno. El pase era **bueno**. Solo que no era suyo. Baja corriendo a despertar al **segundo portero**.

#### Imagen
- Al aire libre, en la avenida de la Feria, de noche, con cielo estrellado, faroles prendidos, puestos de toldos rayados y una calesita al fondo (no es un pasillo, no hay puertas ni techo); Bruno (muchacho de 15 años) muestra un teléfono con la pantalla verde.
- Nima, con los auriculares de bronce puestos, lo mira de costado.

## R05-N05 · Y podés: roles y dueños

```meta
tipo: tema
padre: R05-N04
precio: 10
criatura: ogro
temas: node.jwt
usa: node.jwt, node.middleware, web.seguridad
```

### Crónica

El segundo portero abre los dos ojos al mismo tiempo. Es igual al otro, pero mira distinto. El otro te mira la cara. Este te mira **las manos**.

—**¿Y podés?** —dice.

—Sé quién es —avisa el primero, señalando a Lucio—. Es Lucio. Tiene pase. Es bueno.

—**¿Y podés?** —repite el segundo, sin moverse. Lucio quiere entrar al cuarto del tablero maestro. Lucio es un amor. Lucio no sabe nada de tableros maestros.

—Son dos preguntas —dice {mentor}—. Y tienen dos números. La mayoría de los desastres que vi fueron por hacer **solo la primera**.

### Objetivos

- Diferenciar **autenticación** (¿quién sos?) de **autorización** (¿podés?).
- Contestar **401** y **403** cuando corresponde.
- Ordenar bien los guardias de una ruta.
- Usar **`passport-jwt`**, como en muchos proyectos (y en la facultad).
- Revisar que el dato sea **de quien lo pide**.

### Antes de empezar

- R05-N04: el guardia del pase y `req.usuario`.

### Explicación

#### Dos preguntas
| | Pregunta | Con qué se resuelve | Si falla |
|---|---|---|---|
| **Autenticación** | ¿quién sos? | login y pase | **401** Unauthorized |
| **Autorización** | ¿podés hacer esto? | el rol, o si es tuyo | **403** Forbidden |

Los nombres confunden: 401 dice *Unauthorized*, pero significa **no autenticado**. Una forma de recordarlo: con un **401**, entrar de nuevo lo arregla. Con un **403**, no.

> En algunos apuntes y proyectos vas a ver que a quien no es administrador se le contesta **401**. Según la norma, corresponde **403**. Si en tu materia lo hacen de otra forma, sabé las dos y preguntá cuál esperan.

#### El segundo guardia
```javascript
export function soloAdmin(req, res, next) {
  if (!req.usuario.esAdmin) return res.status(403).json({ error: 'Solo para administradores' });
  next();
}
```

Usa `req.usuario`, que lo pone el primero. Por eso el orden no se toca:

```javascript
app.delete('/faroles/:id', conPase, soloAdmin, reglas, revisar, borrar);
//                         401      403        ────400────     el trabajo
```

Quién sos, si podés, si lo que mandaste sirve, y recién ahí el trabajo.

#### El mismo guardia, con passport
**passport** es una biblioteca de autenticación con «estrategias»: una para JWT, otra para entrar con Google, y así. La de JWT se configura **una vez**:

```javascript
import passport from 'passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

passport.use(new Strategy(
  {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), // de dónde saca el pase
    secretOrKey: process.env.JWT_SECRET,                       // con qué lo revisa
  },
  (payload, done) => done(null, payload),                      // lo que queda en req.user
));

export const conPase = passport.authenticate('jwt', { session: false });
```

- Hace lo mismo que el guardia hecho a mano: lee `Authorization`, verifica la firma y el vencimiento, y contesta 401.
- Los datos quedan en **`req.user`** (en inglés, y con ese nombre).
- **`done(error, usuario)`** es la forma de contestarle a passport. Con `done(null, false)`, no lo deja pasar.
- **`session: false`**: que no guarde nada en el servidor. Sin estado.

#### De quién es
El rol no alcanza. Lucio tiene un pase bueno, y puede ver libretas. ¿Puede ver **cualquiera**? Si la ruta es `/libretas/:id` y nadie mira de quién es, cambiando el número se leen todas. Es **el agujero más común** de las APIs de verdad:

```javascript
if (libreta.userId !== req.usuario.userId && !req.usuario.esAdmin) {
  return res.status(403).json({ error: 'No es tuya' });
}
```

### Código de ejemplo

`index.js`

```javascript
import express from 'express';
import { conPase, soloAdmin } from './pasaporte.js';

const app = express();
const faroles = [{ id: 1, calle: 'norte' }, { id: 2, calle: 'sur' }];

app.get('/faroles', (req, res) => res.json(faroles));       // cualquiera
app.get('/perfil', conPase, (req, res) => res.json(req.user)); // con pase

app.delete('/faroles/:id', conPase, soloAdmin, (req, res) => { // con pase y administrador
  const i = faroles.findIndex((f) => f.id === Number(req.params.id));
  if (i === -1) return res.status(404).json({ error: 'No existe ese farol' });
  faroles.splice(i, 1);
  res.status(204).end();
});

app.listen(3000);
```

`pasaporte.js`

```javascript
import passport from 'passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

passport.use(new Strategy(
  { jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), secretOrKey: process.env.JWT_SECRET },
  (payload, done) => done(null, { userId: payload.userId, esAdmin: payload.esAdmin }),
));

export const conPase = passport.authenticate('jwt', { session: false });

export function soloAdmin(req, res, next) {
  if (!req.user.esAdmin) return res.status(403).json({ error: 'Solo para administradores' });
  next();
}
```

`.env`

```
JWT_SECRET=un-texto-largo-y-al-azar-que-nadie-mas-sabe
```

`pedidos.http`

```http
@telma=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVzQWRtaW4iOnRydWV9.2pKB0vsou4Op_MI3cveS5B_M3E_4Vh4aSzsDwbL9E4w
@lucio=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjMsImVzQWRtaW4iOmZhbHNlfQ._QShsgEKiWDDacDOR5BX8AvrHAozErd5goxExf0OwhU

### Pública
GET http://localhost:3000/faroles

### Borrar sin pase: 401
DELETE http://localhost:3000/faroles/1

### Borrar con el pase de Lucio: 403
DELETE http://localhost:3000/faroles/1
Authorization: Bearer {{lucio}}

### Borrar con el de Telma
DELETE http://localhost:3000/faroles/1
Authorization: Bearer {{telma}}
```

### Salida esperada

```
→ GET /faroles
← 200 OK
[{ "id": 1, "calle": "norte" }, { "id": 2, "calle": "sur" }]

→ DELETE /faroles/1
← 401 Unauthorized
Unauthorized

→ DELETE /faroles/1
← 403 Forbidden
{ "error": "Solo para administradores" }

→ DELETE /faroles/1
← 204 No Content
```

### ¿Para qué sirve?

En el campus de la facultad, un alumno y un docente entran por la misma puerta, con la misma pantalla. Uno **ve** las notas; el otro las **pone**. Y cada alumno ve solo las suyas.

En el `.http`, los renglones `@telma=…` guardan un valor con nombre, para usarlo después con `{{telma}}`.

### Errores habituales

**Orco: `Cannot read properties of undefined (reading 'esAdmin')`.** `soloAdmin` está sin el otro guardia, o antes.

**Esqueleto: `Unknown authentication strategy "jwt"`.** No se llegó a ejecutar `passport.use(…)`: falta importar ese archivo.

**Goblin: `req.usuario` es `undefined` con passport.** Passport lo deja en `req.user`.

**Ogro: 401 para quien no es administrador.** Si ya sabés quién es, va 403.

**Ogro: cambiar el número de la dirección y ver lo ajeno.** Falta mirar de quién es el dato.

### Prueba del sello

1. ¿401 o 403? a) sin pase; b) pase vencido; c) un alumno quiere borrar un curso.
2. Ordená: función, reglas, `soloAdmin`, `revisar`, `conPase`.
3. ¿Qué hace `session: false`?
4. ¿Quién pone `req.user`?
5. Lucio cambia `/libretas/3` por `/libretas/2`. ¿Qué tiene que pasar?

### Referencias

- [passport-jwt](https://www.passportjs.org/packages/passport-jwt/) · en inglés
- [403 Forbidden](https://developer.mozilla.org/es/docs/Web/HTTP/Status/403) · MDN, en castellano
- [Autorización rota por objeto](https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/) · OWASP, en inglés: el número 1 de su lista para APIs

### Micro-misión R05-N05-P1 · El número de la segunda puerta

```meta
lugar: La puerta de Podés
personajes: Nima, Lucio, Podés
criatura: ogro
carta: 401 y 403 | 401: no sé quién sos (entrá de nuevo) · 403: sé quién sos, y esto no podés
recompensa: xp 10, oro 10
```

#### Escena
Lucio le muestra su pase a Podés. *401*, se enciende arriba. Lucio vuelve a la primera puerta, hace otro pase y regresa. *401*. Vuelve. Va por el cuarto pase. —¡Ya sé quién es! —grita Quién, desde la otra punta—. ¡Es **Lucio**!

#### Gheco sugiere
**401** quiere decir «no sé quién sos». Quien lo recibe entra de nuevo, y con eso se arregla. Acá no es el caso: el pase es bueno y sabemos que es Lucio. Solo que esto **no le toca**.

Para eso está **403** (*Forbidden*, prohibido): «sé quién sos, y no podés». Entrar de nuevo no cambia nada.

`!req.usuario.esAdmin` se lee «si **no** es administrador».

#### Desafío
Corregí el número en `soloAdmin`.

#### Pasos
1. Tocá **Ejecutar**: dos 401 por motivos distintos.
2. En `soloAdmin`, cambiá `401` por `403`.
3. Tocá **Ejecutar**.

#### Archivo
guardias.js

#### Archivos
index.js
```javascript
import express from 'express';
import { conPase, soloAdmin } from './guardias.js';

const app = express();

app.get('/tablero-maestro', conPase, soloAdmin, (req, res) => res.json({ palanca: 'roja' }));

app.listen(3000);
```

.env
```
JWT_SECRET=un-texto-largo-y-al-azar-que-nadie-mas-sabe
```

#### Pedidos
```http
### Sin pase
GET http://localhost:3000/tablero-maestro

### Lucio
GET http://localhost:3000/tablero-maestro
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjMsImVzQWRtaW4iOmZhbHNlfQ._QShsgEKiWDDacDOR5BX8AvrHAozErd5goxExf0OwhU

### Telma
GET http://localhost:3000/tablero-maestro
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVzQWRtaW4iOnRydWV9.2pKB0vsou4Op_MI3cveS5B_M3E_4Vh4aSzsDwbL9E4w
```

#### Código inicial
```javascript
import jwt from 'jsonwebtoken';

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

export function soloAdmin(req, res, next) {
  if (!req.usuario.esAdmin) return res.status(401).json({ error: 'Solo para administradores' });
  next();
}
```

#### Salida esperada
```
→ GET /tablero-maestro
← 401 Unauthorized
{ "error": "Falta el pase" }

→ GET /tablero-maestro
← 403 Forbidden
{ "error": "Solo para administradores" }

→ GET /tablero-maestro
← 200 OK
{ "palanca": "roja" }
```

#### Solución
```javascript
import jwt from 'jsonwebtoken';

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

export function soloAdmin(req, res, next) {
  if (!req.usuario.esAdmin) return res.status(403).json({ error: 'Solo para administradores' });
  next();
}
```

#### Al superarla
*403*. Lucio lo lee, lo entiende y guarda los cinco pases en el bolsillo. —Me quedo con los faroles —dice—. Ahí **sí** puedo.

#### Imagen
- Dos puertas de bronce gemelas: sobre una brilla 401 y sobre la otra, 403; cada una con su portero.
- Lucio, frente a la segunda, con un abanico de pases en la mano, sonríe resignado.

### Micro-misión R05-N05-P2 · Primero quién, después podés

```meta
lugar: El pasillo de los dos porteros
personajes: Nima, Quirque, Quién, Podés
criatura: orco
carta: El orden de los guardias | conPase, soloAdmin, reglas, revisar, trabajo · 401 → 403 → 400
recompensa: xp 10, oro 10
```

#### Escena
Alguien cambió de lugar a los porteros de noche. Podés mira a Lucio. —**¿Y podés?** —¿Quién? —pregunta Lucio. —**No sé** —dice Podés, y se cae de espaldas, entero, con un ruido espantoso.

#### Gheco sugiere
`soloAdmin` lee `req.usuario.esAdmin`. Ese `req.usuario` lo escribe `conPase`. Si `soloAdmin` va primero, todavía no existe: el servidor se rompe y contesta 500.

No se puede saber si **alguien** puede hasta saber **quién** es.

#### Desafío
Poné a los porteros en orden.

#### Pasos
1. Tocá **Ejecutar**: 500 hasta para Telma.
2. En la ruta, dejá `conPase, soloAdmin,`.
3. Tocá **Ejecutar**.

#### Archivos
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

#### Pedidos
```http
### Nadie
DELETE http://localhost:3000/faroles/1

### Telma
DELETE http://localhost:3000/faroles/1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVzQWRtaW4iOnRydWV9.2pKB0vsou4Op_MI3cveS5B_M3E_4Vh4aSzsDwbL9E4w
```

#### Código inicial
```javascript
import express from 'express';
import { conPase, soloAdmin } from './guardias.js';

const app = express();

app.delete('/faroles/:id', soloAdmin, conPase, (req, res) => {
  res.status(204).end();
});

app.use((err, req, res, next) => {
  res.status(500).json({ error: 'Error en el servidor' });
});

app.listen(3000);
```

#### Salida esperada
```
→ DELETE /faroles/1
← 401 Unauthorized
{ "error": "Falta el pase" }

→ DELETE /faroles/1
← 204 No Content
```

#### Solución
```javascript
import express from 'express';
import { conPase, soloAdmin } from './guardias.js';

const app = express();

app.delete('/faroles/:id', conPase, soloAdmin, (req, res) => {
  res.status(204).end();
});

app.use((err, req, res, next) => {
  res.status(500).json({ error: 'Error en el servidor' });
});

app.listen(3000);
```

#### Al superarla
Entre ocho personas y un quirquincho paran a Podés. Quirque pinta dos números en el piso, **1** y **2**, y los repasa tres veces.

#### Imagen
- Un portero de bronce tirado de espaldas en el pasillo; varias personas empujan para levantarlo.
- Quirque, con un pincel, pinta un 1 y un 2 enormes en el piso.

### Micro-misión R05-N05-P3 · El pasaporte

```meta
lugar: El pasillo de los dos porteros
personajes: Nima, Telma, Quién, Gheco
criatura: esqueleto
carta: passport-jwt | jwtFromRequest: de dónde sale el pase · secretOrKey: con qué se revisa · los datos quedan en req.user
recompensa: xp 15, monedas 3
```

#### Escena
Llega un portero nuevo, de fábrica, en una caja con instrucciones. —Viene **hecho** —dice Telma—. Muchos lo usan. Solo hay que decirle dos cosas: de dónde agarrar el pase, y cuál es el secreto.

#### Gheco sugiere
**passport** es una biblioteca con porteros ya hechos. Cada forma de entrar es una **estrategia** (`Strategy`), y `passport-jwt` es la de los pases. Hace lo mismo que tu `conPase`, y se usa muchísimo.

Se configura con un objeto de dos datos:

- **`jwtFromRequest`**: de dónde saca el pase del pedido. **`ExtractJwt`** trae las formas ya escritas. La de `Authorization: Bearer …` se llama `fromAuthHeaderAsBearerToken()`: «de la cabecera Authorization, como pase de portador»;
- **`secretOrKey`**: el secreto o la llave para revisar la firma.

Después viene una función que recibe los datos del pase (`payload`) y avisa con **`done`** (listo): el primer dato es el error, `null` si no hay, y el segundo, lo que va a quedar en **`req.user`**.

El último renglón ya está: **`passport.authenticate('jwt', …)`** («autenticar») fabrica el middleware con esa estrategia, y **`session: false`** le pide que no guarde nada en el servidor.

#### Desafío
Completá los dos datos de la estrategia.

#### Pasos
1. En `jwtFromRequest`, cambiá `() => null` por `ExtractJwt.fromAuthHeaderAsBearerToken()`.
2. En `secretOrKey`, cambiá `'cambiame'` por `process.env.JWT_SECRET`.
3. Tocá **Ejecutar**: sin pase, 401; con pase, los datos.

#### Archivo
pasaporte.js

#### Archivos
index.js
```javascript
import express from 'express';
import { conPase } from './pasaporte.js';

const app = express();

app.get('/perfil', conPase, (req, res) => res.json(req.user));

app.listen(3000);
```

.env
```
JWT_SECRET=un-texto-largo-y-al-azar-que-nadie-mas-sabe
```

#### Pedidos
```http
### Sin pase
GET http://localhost:3000/perfil

### Con el de Nima
GET http://localhost:3000/perfil
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjIsImVzQWRtaW4iOmZhbHNlfQ.d0MP6h8A9GF8VotKusj9UFrl1oYwdYa9YCN1WJ2Xz_0
```

#### Código inicial
```javascript
import passport from 'passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

passport.use(new Strategy(
  {
    jwtFromRequest: () => null,
    secretOrKey: 'cambiame',
  },
  (payload, done) => done(null, { userId: payload.userId, esAdmin: payload.esAdmin }),
));

// session: false → que no guarde nada en el servidor: el pase viene en cada pedido
export const conPase = passport.authenticate('jwt', { session: false });
```

#### Salida esperada
```
→ GET /perfil
← 401 Unauthorized
Unauthorized

→ GET /perfil
← 200 OK
{ "userId": 2, "esAdmin": false }
```

#### Solución
```javascript
import passport from 'passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

passport.use(new Strategy(
  {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: process.env.JWT_SECRET,
  },
  (payload, done) => done(null, { userId: payload.userId, esAdmin: payload.esAdmin }),
));

// session: false → que no guarde nada en el servidor: el pase viene en cada pedido
export const conPase = passport.authenticate('jwt', { session: false });
```

#### Al superarla
El portero de fábrica saluda: —***Unauthorized*** —dice, muy educado. —Habla en inglés —nota Nima. Quién, el de bronce, lo mira de arriba abajo. —**¿Quién sos?** —le pregunta.

#### Imagen
- Una caja abierta con un portero nuevo, reluciente, con un manual en la mano.
- Quién, el viejo portero de bronce, lo mira con desconfianza; Nima lee las instrucciones.

### Micro-misión R05-N05-P4 · La libreta de otro

```meta
lugar: El estante de las libretas
personajes: Nima, Lucio, Bruno, Podés
criatura: ogro
carta: De quién es | if (libreta.userId !== req.usuario.userId && !req.usuario.esAdmin) → 403 · tener pase no alcanza
recompensa: xp 15, monedas 3
```

#### Escena
Bruno tiene su propio pase, recién hecho, legítimo. Pide `/libretas/4`, la suya. Después mira el **4**. Mira el estante. Prueba con un **3**. —¡«Comprar mecha»! —lee, encantado.

#### Gheco sugiere
El pase de Bruno es bueno, y ver libretas está permitido. Lo que nadie miró es **de quién** es esta libreta. Cambiando un número, lee todas.

La pregunta se hace **después** de buscarla, porque recién ahí se sabe de quién es. Se frena si se cumplen **las dos** cosas (`&&`): no es suya **y** tampoco es administrador.

```javascript
if (pan.panaderoId !== req.usuario.userId && !req.usuario.esAdmin) return …403…;
```

`!==` es «distinto de».

#### Desafío
Que cada uno vea solo su libreta, y el administrador, todas. Si no, 403 con `Esa libreta no es tuya`.

#### Pasos
1. Tocá **Ejecutar**: Lucio lee la de Nima.
2. Después del 404: `if (libreta.userId !== req.usuario.userId && !req.usuario.esAdmin) return res.status(403).json({ error: 'Esa libreta no es tuya' });`.
3. Tocá **Ejecutar**: la ajena, 403; la propia y la del administrador, 200.

#### Archivos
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

#### Pedidos
```http
@telma=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVzQWRtaW4iOnRydWV9.2pKB0vsou4Op_MI3cveS5B_M3E_4Vh4aSzsDwbL9E4w
@lucio=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjMsImVzQWRtaW4iOmZhbHNlfQ._QShsgEKiWDDacDOR5BX8AvrHAozErd5goxExf0OwhU

### Lucio, la de Nima
GET http://localhost:3000/libretas/1
Authorization: Bearer {{lucio}}

### Lucio, la suya
GET http://localhost:3000/libretas/2
Authorization: Bearer {{lucio}}

### Telma, la de Lucio
GET http://localhost:3000/libretas/2
Authorization: Bearer {{telma}}
```

#### Código inicial
```javascript
import express from 'express';
import { conPase } from './guardias.js';

const app = express();

const libretas = [
  { id: 1, userId: 2, notas: ['Preguntar por el portal'] },
  { id: 2, userId: 3, notas: ['Farol 88: cambiar el vidrio', 'Comprar mecha'] },
];

app.get('/libretas/:id', conPase, (req, res) => {
  const libreta = libretas.find((l) => l.id === Number(req.params.id));
  if (!libreta) return res.status(404).json({ error: 'No existe esa libreta' });
  res.json(libreta.notas);
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /libretas/1
← 403 Forbidden
{ "error": "Esa libreta no es tuya" }

→ GET /libretas/2
← 200 OK
["Farol 88: cambiar el vidrio", "Comprar mecha"]

→ GET /libretas/2
← 200 OK
["Farol 88: cambiar el vidrio", "Comprar mecha"]
```

#### Solución
```javascript
import express from 'express';
import { conPase } from './guardias.js';

const app = express();

const libretas = [
  { id: 1, userId: 2, notas: ['Preguntar por el portal'] },
  { id: 2, userId: 3, notas: ['Farol 88: cambiar el vidrio', 'Comprar mecha'] },
];

app.get('/libretas/:id', conPase, (req, res) => {
  const libreta = libretas.find((l) => l.id === Number(req.params.id));
  if (!libreta) return res.status(404).json({ error: 'No existe esa libreta' });
  if (libreta.userId !== req.usuario.userId && !req.usuario.esAdmin) return res.status(403).json({ error: 'Esa libreta no es tuya' });
  res.json(libreta.notas);
});

app.listen(3000);
```

#### Al superarla
Podés levanta a Bruno de los tiradores. Hay un gancho en la pared, y a esta altura ya están colgados Rulo y Bruno. —**¿Y podés?** —No —admite Bruno. —No —dice Rulo. Se hicieron amigos.

#### Imagen
- Un estante lleno de libretas, cada una con un candadito y un nombre.
- Rulo y Bruno cuelgan de un perchero por los tiradores, conversando; Podés, al lado, de brazos cruzados.

### Micro-misión R05-N05-P5 · Firmá por vos

```meta
lugar: El estante de las libretas
personajes: Nima, El Falsario, Telma
criatura: goblin
carta: Quién es, lo dice el pase | userId: req.usuario.userId · nunca req.body.userId: en el cuerpo, cualquiera escribe cualquier cosa
recompensa: xp 15, monedas 4
```

#### Escena
Aparece una nota nueva en la libreta de Nima: *Abrir la línea del portal*. Con fecha de hoy. Quien la mandó tenía un pase bueno, a nombre de un tal «Señor Gris». Y en el cuerpo del pedido escribió: *de parte de Nima*.

#### Gheco sugiere
Al crear algo hay que anotar de quién es. ¿De dónde sale ese dato? Si sale de `req.body`, lo elige quien escribe: puede poner el número de cualquiera.

El único lugar donde no se puede mentir es **el pase**, porque está firmado:

```javascript
const pan = { panaderoId: req.usuario.userId, gusto: req.body.gusto };
```

La regla: **qué** se quiere hacer viene en el cuerpo; **quién** lo hace sale del pase.

#### Desafío
Que la nota quede a nombre de quien la mandó.

#### Pasos
1. Tocá **Ejecutar**: el usuario 4 firmó como el 2.
2. Cambiá `req.body.userId` por `req.usuario.userId`.
3. Tocá **Ejecutar**.

#### Archivos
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

#### Pedidos
```http
### El usuario 4, haciéndose pasar por el 2
POST http://localhost:3000/notas
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjQsImVzQWRtaW4iOmZhbHNlfQ.N8SRRa63lDNTT80eFIPPKCBBPbGz6Es0wXwgSsjdOHg
Content-Type: application/json

{ "userId": 2, "texto": "Abrir la línea del portal" }
```

#### Código inicial
```javascript
import express from 'express';
import { conPase } from './guardias.js';

const app = express();
app.use(express.json());

const notas = [];

app.post('/notas', conPase, (req, res) => {
  const nota = { id: notas.length + 1, userId: req.body.userId, texto: req.body.texto };
  notas.push(nota);
  res.status(201).json(nota);
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /notas
← 201 Created
{ "id": 1, "userId": 4, "texto": "Abrir la línea del portal" }
```

#### Solución
```javascript
import express from 'express';
import { conPase } from './guardias.js';

const app = express();
app.use(express.json());

const notas = [];

app.post('/notas', conPase, (req, res) => {
  const nota = { id: notas.length + 1, userId: req.usuario.userId, texto: req.body.texto };
  notas.push(nota);
  res.status(201).json(nota);
});

app.listen(3000);
```

#### Al superarla
La tinta se corre sola y aparece el nombre verdadero de quien escribió: *Señor Gris*. Abajo, como si ya supiera que lo iban a leer: *Le están saliendo muy bien las puertas. ¿Revisaron **las ventanas**?*

#### Imagen
- Una hoja de libreta donde las letras violetas se reacomodan y forman otra firma.
- Nima levanta la vista: en la pared del fondo hay una fila de ventanas que nunca había notado.

## R05-N06 · Las ventanas: lo que queda abierto

```meta
tipo: tema
padre: R05-N05
precio: 10
criatura: ogro
temas: node.defensas
usa: node.jwt, node.middleware, web.seguridad, web.http
```

### Crónica

La Central tiene cuarenta ventanas. Nadie las había contado.

Por una entra un mensajero del **Almacén de los Faroles**, que está en otra ciudad: trae un pedido legítimo, y se quedó trabado a la mitad. Por otra, alguien prueba claves: una, otra, otra, sin cansarse. Y por una tercera no entra nadie. Al contrario. **Sale** papel: con cada respuesta, se vuela un poco de lo que hay adentro.

—Una puerta con dos porteros —dice {mentor}, contando ventanas— y cuarenta agujeros al lado. Muy propio de nosotros.

### Objetivos

- Entender qué es un **origen** y para qué está **CORS**.
- Saber que **CORS no protege la API**: protege a quien navega.
- Frenar a quien prueba claves, con un **límite de intentos** (429).
- Mirar qué **sale** en cada respuesta.

### Antes de empezar

- R05-N04 y R05-N05. De JavaScript, `fetch`.

### Explicación

#### El origen
Un **origen** es el esquema, el dominio y el puerto, juntos: `http://localhost:5173`. Si cambia uno de los tres, es **otro** origen. Tu página de React en `localhost:5173` y tu API en `localhost:3000` son dos orígenes distintos.

Por seguridad, **el navegador** no deja que una página lea las respuestas de otro origen. Si no fuera así, cualquier página que abrieras podría leer tu correo con tu sesión.

#### CORS: el permiso
**CORS** (*Cross-Origin Resource Sharing*, compartir recursos entre orígenes) es la forma de dar permiso: la API contesta con una cabecera que dice a quién deja leer.

```javascript
import cors from 'cors';
app.use(cors({ origin: 'http://localhost:5173' }));
```

```
Access-Control-Allow-Origin: http://localhost:5173
```

`cors()` sin nada pone un `*`: deja leer a **cualquiera**. Está bien para una API pública. Para una con usuarios, se dice cuál.

#### El pedido de antes
Si el pedido lleva `Authorization`, o manda JSON, el navegador primero **pregunta**: manda un **`OPTIONS`** a la misma dirección. Se llama ***preflight*** («antes de volar»). Si la API no da permiso, el pedido de verdad nunca sale.

Ese `OPTIONS` **no lleva el pase**. Por eso `cors` va **antes** que los guardias: si no, el guardia le contesta 401 y el navegador se rinde.

#### Lo que CORS no hace
CORS lo cumplen **los navegadores**. Con un archivo `.http`, con `curl` o con un programa, tu API contesta igual. No es un portero: los porteros son los guardias.

#### Frenar a los insistentes
Una clave se puede adivinar probando. bcrypt lo hace lento; un **límite de intentos** lo hace imposible:

```javascript
import { rateLimit } from 'express-rate-limit';

const pocosIntentos = rateLimit({
  windowMs: 15 * 60 * 1000, // en 15 minutos (en milisegundos)
  limit: 5,                 // hasta 5 pedidos por persona
  message: { error: 'Demasiados intentos. Probá más tarde' },
});

app.post('/auth/login', pocosIntentos, entrar);
```

Al sexto contesta **429** (*Too Many Requests*, demasiados pedidos).

#### Lo que sale
Revisá tus respuestas como si las leyera un extraño. No tienen que salir:
- el **hash** de la clave: es la razón para no usar `SELECT *` en usuarios;
- los **errores de adentro**: consultas, carpetas, versiones;
- datos de **otros**: el correo o el teléfono de quien publicó algo.

### Código de ejemplo

`index.js`

```javascript
import express from 'express';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

const pocosIntentos = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 2,
  message: { error: 'Demasiados intentos. Probá más tarde' },
});

app.post('/auth/login', pocosIntentos, (req, res) => {
  res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
});

app.listen(3000);
```

`pedidos.http`

```http
### El navegador pregunta antes
# @cabeceras Access-Control-Allow-Origin
OPTIONS http://localhost:3000/auth/login
Origin: http://localhost:5173
Access-Control-Request-Method: POST

### Uno
POST http://localhost:3000/auth/login

### Dos
POST http://localhost:3000/auth/login

### Tres: basta
POST http://localhost:3000/auth/login
```

### Salida esperada

```
→ OPTIONS /auth/login
← 204 No Content
Access-Control-Allow-Origin: http://localhost:5173

→ POST /auth/login
← 401 Unauthorized
{ "error": "Usuario o contraseña incorrectos" }

→ POST /auth/login
← 401 Unauthorized
{ "error": "Usuario o contraseña incorrectos" }

→ POST /auth/login
← 429 Too Many Requests
{ "error": "Demasiados intentos. Probá más tarde" }
```

### ¿Para qué sirve?

El mensaje de CORS es, probablemente, el error más visto por quien hace su primera página con su primera API. Ahora sabés que se arregla **en la API**, y no en la página.

### Errores habituales

**Troll: `blocked by CORS policy: No 'Access-Control-Allow-Origin' header`.** Lo dice la consola del navegador. Falta `cors` en la API, o el origen está mal escrito: con una barra al final ya es otro.

**Ogro: con `.http` anda y desde la página no.** Es CORS. Solo lo mira el navegador.

**Ogro: el `OPTIONS` da 401.** `cors` está después del guardia.

**Goblin: `cors({ origin: '*' })` «para que ande».** Deja leer a cualquier página. Poné la tuya.

**Troll: el límite frena a todos a la vez.** Detrás de un intermediario, todos parecen venir de la misma dirección. Se ve en la rama que sigue.

### Prueba del sello

1. ¿Qué tres cosas forman un origen?
2. ¿Quién hace cumplir CORS?
3. ¿CORS protege tu API de alguien con `curl`?
4. ¿Qué es el *preflight*, y por qué `cors` va antes que los guardias?
5. ¿Qué número se contesta cuando alguien prueba demasiadas veces?

### Referencias

- [CORS](https://developer.mozilla.org/es/docs/Web/HTTP/CORS) · MDN, en castellano
- [express-rate-limit](https://express-rate-limit.mintlify.app/overview) · en inglés
- [Los 10 riesgos de las APIs](https://owasp.org/API-Security/editions/2023/en/0x11-t10/) · OWASP, en inglés

### Micro-misión R05-N06-P1 · El mensajero de otra ciudad

```meta
lugar: La ventana del Almacén
personajes: Nima, Telma, Gheco
criatura: troll
carta: CORS | app.use(cors({ origin: 'http://localhost:5173' })) · le da permiso al navegador para leer la respuesta
recompensa: xp 10, oro 10
```

#### Escena
Un mensajero con un farolito bordado en la gorra golpea el vidrio. Recibió la respuesta. La tiene en la mano. Y no la puede **abrir**: su navegador no lo deja, porque es de otra ciudad.

#### Gheco sugiere
Para un navegador, `localhost:5173` (tu página) y `localhost:3000` (tu API) son lugares distintos: dos **orígenes**. Una página no puede leer lo que contesta otro origen, **salvo** que ese origen dé permiso.

El permiso se llama **CORS** y es una cabecera en la respuesta: `Access-Control-Allow-Origin` (control de acceso: origen permitido). La pone el paquete **`cors`**, que es un middleware:

```javascript
app.use(cors({ origin: 'http://mi-pagina.com' }));
```

Acá los pedidos muestran esa cabecera, si está. El renglón `Origin` es el que agrega el navegador para decir de dónde viene.

#### Desafío
Dale permiso a `http://localhost:5173`.

#### Pasos
1. Tocá **Ejecutar**: no hay ninguna cabecera.
2. Debajo de `const app`, escribí `app.use(cors({ origin: 'http://localhost:5173' }));`.
3. Tocá **Ejecutar**.

#### Pedidos
```http
### Desde la página
# @cabeceras Access-Control-Allow-Origin
GET http://localhost:3000/faroles
Origin: http://localhost:5173
```

#### Código inicial
```javascript
import express from 'express';
import cors from 'cors';

const app = express();
// Acá, el permiso para la página

app.get('/faroles', (req, res) => res.json([{ id: 1, calle: 'norte' }]));

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles
← 200 OK
Access-Control-Allow-Origin: http://localhost:5173
[{ "id": 1, "calle": "norte" }]
```

#### Solución
```javascript
import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));

app.get('/faroles', (req, res) => res.json([{ id: 1, calle: 'norte' }]));

app.listen(3000);
```

#### Al superarla
El mensajero abre el sobre, lee y levanta el pulgar. —Saludos de **Herminia** —dice por la ventana—. Que los faroles llegaron enteros.

#### Imagen
- Una ventana redonda de vidrio grueso; del otro lado, un mensajero con un farolito bordado en la gorra sostiene un sobre con un sello verde.
- Nima, de este lado, firma un permiso.

### Micro-misión R05-N06-P2 · El que viene a preguntar

```meta
lugar: La ventana del Almacén
personajes: Nima, Quién, Quirque
criatura: ogro
carta: El preflight | antes de un pedido con pase, el navegador manda OPTIONS, sin el pase · cors va ANTES que los guardias
recompensa: xp 10, oro 10
```

#### Escena
Antes de cada entrega, el Almacén manda a un chico a preguntar: «¿puedo mandar esto?». —**¿Quién sos?** —le dice el portero. El chico no trae pase: vino **a preguntar**. Se vuelve. Y la entrega no llega nunca.

#### Gheco sugiere
Cuando un pedido lleva `Authorization`, el navegador primero manda otro, chiquito, con el verbo **`OPTIONS`**: «¿me dejás mandarte esto?». Se llama ***preflight***. Va **sin el pase**.

Acá el guardia está puesto para **toda** la aplicación con `app.use(conPase)`, y `cors` viene después. Entonces el portero le contesta 401 al que solo venía a preguntar, y el navegador ni manda el pedido de verdad.

`cors` contesta los `OPTIONS` él solo, con un 204. Pero tiene que llegar primero.

#### Desafío
Poné `cors` antes que el guardia.

#### Pasos
1. Tocá **Ejecutar**: el `OPTIONS` da 401.
2. Mové el renglón de `cors` arriba del de `conPase`.
3. Tocá **Ejecutar**: 204 para la pregunta, y 401 para quien pide de verdad sin pase.

#### Archivos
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

#### Pedidos
```http
### El navegador pregunta
# @cabeceras Access-Control-Allow-Origin
OPTIONS http://localhost:3000/faroles
Origin: http://localhost:5173
Access-Control-Request-Method: GET
Access-Control-Request-Headers: authorization

### Un pedido de verdad, sin pase
GET http://localhost:3000/faroles
Origin: http://localhost:5173
```

#### Código inicial
```javascript
import express from 'express';
import cors from 'cors';
import { conPase } from './guardias.js';

const app = express();
app.use(conPase);
app.use(cors({ origin: 'http://localhost:5173' }));

app.get('/faroles', (req, res) => res.json([{ id: 1, calle: 'norte' }]));

app.listen(3000);
```

#### Salida esperada
```
→ OPTIONS /faroles
← 204 No Content
Access-Control-Allow-Origin: http://localhost:5173

→ GET /faroles
← 401 Unauthorized
{ "error": "Falta el pase" }
```

#### Solución
```javascript
import express from 'express';
import cors from 'cors';
import { conPase } from './guardias.js';

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(conPase);

app.get('/faroles', (req, res) => res.json([{ id: 1, calle: 'norte' }]));

app.listen(3000);
```

#### Al superarla
El chico pregunta, le dicen que sí y vuelve corriendo a avisar. Quirque, que pasaba, tacha algo en su libreta: *el orden*. Ya van once.

#### Imagen
- Un chico con gorra del Almacén pregunta en una ventanilla baja, al costado de los porteros.
- Quién lo mira por arriba, sin intervenir; Quirque anota en su libreta.

### Micro-misión R05-N06-P3 · Tres y basta

```meta
lugar: La ventana de las claves
personajes: Nima, El Contestador, Telma
criatura: troll
carta: El límite de intentos | rateLimit({ windowMs, limit, message }) · va en la ruta del login · al pasarse: 429
recompensa: xp 15, monedas 3
```

#### Escena
—¿Es «farol1»? *No.* ¿Es «farol2»? *No.* ¿Es «farol3»? —El Contestador atiende desde hace seis horas. Tiene la luz roja gastada—. *No* —dice, con un hilo de voz de lata—. *No. No. No.*

#### Gheco sugiere
Quien prueba claves una por una tarda, pero llega. Se lo frena con un **límite de intentos**. El paquete **`express-rate-limit`** trae un middleware ya hecho:

```javascript
const tranquilo = rateLimit({ windowMs: 60 * 1000, limit: 10, message: { error: '…' } });
```

- **`windowMs`**: cada cuánto vuelve a contar, en milisegundos. `15 * 60 * 1000` son quince minutos;
- **`limit`**: cuántos pedidos acepta de cada persona en ese rato;
- **`message`**: lo que contesta al que se pasa, con el código **429**, «demasiados pedidos».

Va solo en el login. Los faroles se pueden pedir cuanto quieras.

#### Desafío
Poné el límite en la ruta del login.

#### Pasos
1. Tocá **Ejecutar**: los cuatro intentos pasan.
2. Después de `'/auth/login',` agregá `pocosIntentos,`.
3. Tocá **Ejecutar**: el cuarto da 429, aunque la clave fuera la buena.

#### Pedidos
```http
### Uno
POST http://localhost:3000/auth/login
Content-Type: application/json

{ "password": "farol1" }

### Dos
POST http://localhost:3000/auth/login
Content-Type: application/json

{ "password": "farol2" }

### Tres
POST http://localhost:3000/auth/login
Content-Type: application/json

{ "password": "farol3" }

### Cuatro
POST http://localhost:3000/auth/login
Content-Type: application/json

{ "password": "farol4" }
```

#### Código inicial
```javascript
import express from 'express';
import { rateLimit } from 'express-rate-limit';

const app = express();
app.use(express.json());

const pocosIntentos = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  message: { error: 'Demasiados intentos. Probá en un rato' },
});

app.post('/auth/login', (req, res) => {
  res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
});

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
← 401 Unauthorized
{ "error": "Usuario o contraseña incorrectos" }

→ POST /auth/login
← 429 Too Many Requests
{ "error": "Demasiados intentos. Probá en un rato" }
```

#### Solución
```javascript
import express from 'express';
import { rateLimit } from 'express-rate-limit';

const app = express();
app.use(express.json());

const pocosIntentos = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  message: { error: 'Demasiados intentos. Probá en un rato' },
});

app.post('/auth/login', pocosIntentos, (req, res) => {
  res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
});

app.listen(3000);
```

#### Al superarla
—***Demasiados*** —dice el Contestador, saboreando la palabra. Se la aprendió enseguida. Apaga la luz roja, se tapa con una frazada chiquita y cuelga el cartel: *Vuelvo en 15 minutos*.

#### Imagen
- El Contestador, del tamaño de un velador, dormido bajo una frazada, con un cartelito colgado.
- Por la ventana, una silueta de traje gris mira su reloj, molesta.

### Micro-misión R05-N06-P4 · Lo que se vuela

```meta
lugar: La ventana que pierde papel
personajes: Nima, Perpetua, Gheco
criatura: ogro
carta: Lo que sale | en usuarios, nunca SELECT * · elegí las columnas: id, username · el hash no sale de la base
recompensa: xp 15, monedas 3
```

#### Escena
Por la tercera ventana vuela **confeti**. Nima atrapa uno. Está salado. —Es de Lucio —dice Perpetua, que los conoce a todos—. ¿Quién pidió la lista de usuarios? —Nadie importante —dice Nima—. La página, para saludar.

#### Gheco sugiere
`SELECT *` trae **todas** las columnas, también `password`. Aunque sea un hash, no tiene que salir: con él se pueden probar claves tranquilamente, en otra compu, sin ningún límite de intentos.

Se piden solo las columnas que hacen falta:

```sql
SELECT id, gusto FROM panes
```

Es la misma idea que en la aduana, al revés: allá se elige qué **entra**; acá, qué **sale**.

#### Desafío
Que la lista muestre solo `id` y `username`.

#### Pasos
1. Tocá **Ejecutar** y mirá todo lo que sale.
2. Cambiá `*` por `id, username`.
3. Tocá **Ejecutar**.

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
DB_PASS=central123
DB_DATABASE=central
```

base.sql
```sql
CREATE DATABASE IF NOT EXISTS central;
USE central;

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(30) NOT NULL UNIQUE,
  password CHAR(60) NOT NULL,
  es_admin BOOLEAN NOT NULL DEFAULT FALSE
);

INSERT INTO usuarios (username, password, es_admin) VALUES
  ('telma', '$2b$08$gFWzvK7h7Z6HTZDiT1ZKT.TPacFG2MdyZ5a9MeWLoSOpU0xvyE1Cq', TRUE),
  ('nima', '$2b$08$85eyC5mlyjXopIvbpea7m.xqJk9tXB0f3srA5cnnav9g4yrwsVwiK', FALSE),
  ('lucio', '$2b$08$73iHww6LffrDkmbDQ7ZxKeag7c1an5AoCqYRCgfjjrGAptu.Gt3r2', FALSE);
```

#### Pedidos
```http
### La gente de la Central
GET http://localhost:3000/usuarios
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/usuarios', async (req, res) => {
  const [filas] = await db.query('SELECT * FROM usuarios ORDER BY id');
  res.json(filas);
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /usuarios
← 200 OK
[
  { "id": 1, "username": "telma" },
  { "id": 2, "username": "nima" },
  { "id": 3, "username": "lucio" }
]
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/usuarios', async (req, res) => {
  const [filas] = await db.query('SELECT id, username FROM usuarios ORDER BY id');
  res.json(filas);
});

app.listen(3000);
```

#### Al superarla
Nima junta el confeti del piso, de rodillas, hasta el último papelito. Tarda dos horas. Es la clase de cosa que se hace **una sola vez** en la vida.

#### Imagen
- Una ventana abierta por la que se escapan papelitos de confeti brillante.
- Nima, en cuatro patas, los junta; Perpetua cierra la ventana con una pata.

### Micro-misión R05-N06-P5 · Verdadero o falso: las puertas

```meta
lugar: El pasillo de los dos porteros
personajes: Nima, Quién, Podés, Telma
criatura: troll
carta: Para el examen | autenticación: quién, 401 · autorización: podés, 403 · CORS lo cumple el navegador · el guardia del pase va primero
recompensa: xp 15, monedas 4
```

#### Escena
Los dos porteros se sientan, uno a cada lado de Nima. Es su hora del mate. —**¿Quién…?** —empieza uno. —**¿…y puede?** —termina el otro. Se ríen. Es un chiste de porteros.

#### Gheco sugiere
Siete frases de las que toman. Cambiá cada `null` por `true` o `false`.

Cuidado con las dadas vuelta: *autenticación* y *autorización* son palabras largas y parecidas, y por eso las eligen. Pensá en los porteros: **quién** es la autenticación; **y podés**, la autorización.

#### Desafío
Contestá las siete.

#### Pasos
1. Cambiá cada `null` por `true` o `false`.
2. Tocá **Ejecutar** y leé las pistas de las que tengan ✗.

#### Archivos
corregir.js
```javascript
const claves = [
  [false, 'está dada vuelta: la identidad la verifica la autenticación'],
  [true, 'sé quién sos, y eso no te toca: 403'],
  [false, 'un pase vencido es 401: entrando de nuevo se arregla'],
  [true, 'el que pregunta si podés necesita saber quién sos'],
  [false, 'CORS lo cumple el navegador: curl lo ignora'],
  [false, 'el servidor no lo recuerda: el cliente lo manda cada vez'],
  [true, 'probando el número de otro se lee lo ajeno: hay que mirar de quién es'],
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
  null, // 1. La autorización verifica la identidad del usuario.
  null, // 2. Un usuario común que quiere borrar lo de otro recibe un 403.
  null, // 3. Con un pase vencido corresponde un 403.
  null, // 4. El guardia que revisa el pase va antes que el que revisa el rol.
  null, // 5. CORS impide que alguien use mi API con curl.
  null, // 6. Después del login, el servidor recuerda al usuario y ya no hace falta el pase.
  null, // 7. Tener un pase válido no alcanza para ver el dato de cualquiera.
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
7. ✓
```

#### Solución
```javascript
import { corregir } from './corregir.js';

corregir([
  false, // 1. La autorización verifica la identidad del usuario.
  true, // 2. Un usuario común que quiere borrar lo de otro recibe un 403.
  false, // 3. Con un pase vencido corresponde un 403.
  true, // 4. El guardia que revisa el pase va antes que el que revisa el rol.
  false, // 5. CORS impide que alguien use mi API con curl.
  false, // 6. Después del login, el servidor recuerda al usuario y ya no hace falta el pase.
  true, // 7. Tener un pase válido no alcanza para ver el dato de cualquiera.
]);
```

#### Al superarla
Los porteros chocan los puños: suena como una campana. Con la última vibración, en la otra punta del pasillo, alguien empieza a aplaudir, despacio. Guantes blancos. Trenza negra. Cicatriz en la ceja.

Tiene **los auriculares de bronce** puestos.

#### Imagen
- Los dos porteros de bronce, sentados, chocan los puños sobre la cabeza de Nima, que se tapa los oídos.
- Al fondo del pasillo, a contraluz, una segunda Nima aplaude con guantes blancos.

## R05-N07 · Jefe: la otra Nima

```meta
tipo: jefe
padre: R05-N06
precio: 10
criatura: goblin
insignia: Guardián de las Dos Puertas
insignia_descripcion: El Falsario vino siendo vos, con tu cara y tu pase. Le hiciste las cuatro preguntas que no supo contestar.
usa: node.jwt, node.bcrypt, node.validar, node.defensas
```

### Crónica

Esta vez es **perfecta**. La trenza, la cicatriz, la brújula. Hasta la forma de pararse. Tiene los auriculares en las orejas y una mano sobre la palanca del cable más viejo de la Central, el que nadie toca hace trece años.

—Central, buenas noches —dice la otra Nima, con la voz de Nima—. Atiende Nima.

Rulo mira a una. Mira a la otra. Se le llenan los ojos de lágrimas. —No sé cuál es —dice.

—No hace falta que sepas —le dice Nima, la de verdad. O la que nosotros creemos—. Para eso están **las puertas**.

La otra sonríe. —Adelante. Pregunten. Estudié **muchísimo**.

### Objetivos

- Reconocer cuatro formas de hacerse pasar por otro, y cerrarlas.
- Armar una ruta protegida **completa**, con todos sus guardias en orden.
- Juntar lo de la rama: bcrypt, JWT, 401, 403, dueños y `matchedData`.

### Antes de empezar

- Todos los nodos de la rama (R05-N01 a R05-N06).

### Explicación

#### Cómo encarar a este jefe
El Falsario ya no rompe consultas: ahora **es** alguien. En cada fase hay un pase, o un pedido, que parece bueno.

| Fase | Qué trae | Qué pregunta falta |
|---|---|---|
| 1 | un pase con una letra cambiada | ¿alguien revisa la firma? |
| 2 | se registra y se nombra administrador | ¿quién decide el rol? |
| 3 | su propio pase, bueno, y el número de Nima | ¿es suyo lo que toca? |
| 4 | todo junto, en la palanca del portal | ¿están todos los guardias, y en orden? |

#### La ruta protegida, completa
```javascript
app.post('/ruta', conPase, soloAdmin, reglas, revisar, async (req, res) => { … });
//                401      403        ─────400─────    el trabajo
```

Escribila en papel, de memoria. Es lo que más se pide.

### Micro-misión R05-N07-P1 · ¿Quién firmó esto?

```meta
lugar: El tablero maestro
personajes: Nima, El Falsario, Quién
criatura: goblin
carta: Verificar siempre | jwt.verify(token, secreto), nunca jwt.decode, para dejar pasar
recompensa: xp 15, monedas 3
```

#### Escena
La otra Nima le extiende su pase a Quién. El portero lee el nombre, lee el rol, asiente. Alguien, de noche, le cambió el monóculo por **uno de vidrio común**.

#### Gheco sugiere
Fase 1. El guardia está, lee la cabecera, contesta 401 si falta el pase. Todo parece bien. Pero ¿**revisa** el pase, o solo lo **lee**?

Hay dos funciones de nombre parecido. Una de las dos no necesita el secreto. Eso ya te dice cuál no sirve para una puerta.

#### Desafío
Devolvele al portero su monóculo.

#### Pasos
1. Tocá **Ejecutar**: el pase falso entra como administrador.
2. En `guardias.js`, cambiá `jwt.decode(token)` por `jwt.verify(token, process.env.JWT_SECRET)`.
3. Tocá **Ejecutar**.

#### Archivo
guardias.js

#### Archivos
index.js
```javascript
import express from 'express';
import { conPase } from './guardias.js';

const app = express();

app.get('/tablero', conPase, (req, res) => res.json({ pasa: req.usuario.userId, esAdmin: req.usuario.esAdmin }));

app.listen(3000);
```

.env
```
JWT_SECRET=un-texto-largo-y-al-azar-que-nadie-mas-sabe
```

#### Pedidos
```http
### La otra Nima
GET http://localhost:3000/tablero
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjIsImVzQWRtaW4iOnRydWV9.d0MP6h8A9GF8VotKusj9UFrl1oYwdYa9YCN1WJ2Xz_0

### Nima
GET http://localhost:3000/tablero
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjIsImVzQWRtaW4iOmZhbHNlfQ.d0MP6h8A9GF8VotKusj9UFrl1oYwdYa9YCN1WJ2Xz_0
```

#### Código inicial
```javascript
import jwt from 'jsonwebtoken';

export function conPase(req, res, next) {
  const [tipo, token] = (req.headers.authorization ?? '').split(' ');
  if (tipo !== 'Bearer' || !token) return res.status(401).json({ error: 'Falta el pase' });
  try {
    req.usuario = jwt.decode(token);
    next();
  } catch {
    res.status(401).json({ error: 'El pase no sirve' });
  }
}
```

#### Salida esperada
```
→ GET /tablero
← 401 Unauthorized
{ "error": "El pase no sirve" }

→ GET /tablero
← 200 OK
{ "pasa": 2, "esAdmin": false }
```

#### Solución
```javascript
import jwt from 'jsonwebtoken';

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
```

#### Al superarla
**Clac.** El monóculo enfoca y el sello falso se apaga. —**¿Quién sos?** —pregunta el portero. La otra Nima abre la boca y, por primera vez, tarda en contestar.

#### Imagen
- Dos Nimas idénticas, frente a frente; una con los auriculares de bronce.
- Quién, con un monóculo verde brillante, sostiene un pase cuyo sello se apaga.

### Micro-misión R05-N07-P2 · El cargo que uno se da

```meta
lugar: El tablero maestro
personajes: Nima, El Falsario, Nicanora
criatura: goblin
carta: El rol no se pide | matchedData(req) deja afuera esAdmin · el rol lo pone el servidor: esAdmin: false
recompensa: xp 15, monedas 3
```

#### Escena
—Muy bien —dice la otra—. Entonces me registro, como cualquiera. Nombre, clave… —Escribe con letra prolijísima—. Y en «observaciones» pongo: *administradora*.

#### Gheco sugiere
Fase 2. Es el truco de Doblefondo, pero mucho más caro. El usuario nuevo nace con `esAdmin: false`, y **después** se le copia encima todo el cuerpo. Si el cuerpo trae `"esAdmin": true`, listo: se ascendió solo.

Ya conocés la herramienta que se queda **solo con lo declarado**.

#### Desafío
Que nadie elija su propio rol.

#### Pasos
1. Tocá **Ejecutar** y mirá con qué rol quedó.
2. Cambiá `req.body` por `matchedData(req)`, en el renglón que saca los datos.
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
### Registrarse, con una observación
POST http://localhost:3000/usuarios
Content-Type: application/json

{ "username": "señor gris", "password": "tinta violeta", "esAdmin": true }
```

#### Código inicial
```javascript
import express from 'express';
import bcrypt from 'bcrypt';
import { body, matchedData } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());
const usuarios = [];

const reglas = [
  body('username').trim().isLength({ min: 3, max: 30 }).withMessage('El usuario tiene de 3 a 30 letras'),
  body('password').isLength({ min: 8, max: 72 }).withMessage('La clave tiene de 8 a 72 letras'),
];

app.post('/usuarios', reglas, revisar, async (req, res) => {
  const datos = req.body;
  const nuevo = { id: usuarios.length + 1, esAdmin: false, ...datos, password: await bcrypt.hash(datos.password, 8) };
  usuarios.push(nuevo);
  res.status(201).json({ id: nuevo.id, username: nuevo.username, esAdmin: nuevo.esAdmin });
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /usuarios
← 201 Created
{ "id": 1, "username": "señor gris", "esAdmin": false }
```

#### Solución
```javascript
import express from 'express';
import bcrypt from 'bcrypt';
import { body, matchedData } from 'express-validator';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());
const usuarios = [];

const reglas = [
  body('username').trim().isLength({ min: 3, max: 30 }).withMessage('El usuario tiene de 3 a 30 letras'),
  body('password').isLength({ min: 8, max: 72 }).withMessage('La clave tiene de 8 a 72 letras'),
];

app.post('/usuarios', reglas, revisar, async (req, res) => {
  const datos = matchedData(req);
  const nuevo = { id: usuarios.length + 1, esAdmin: false, ...datos, password: await bcrypt.hash(datos.password, 8) };
  usuarios.push(nuevo);
  res.status(201).json({ id: nuevo.id, username: nuevo.username, esAdmin: nuevo.esAdmin });
});

app.listen(3000);
```

#### Al superarla
**Clac.** Nicanora le devuelve el formulario con un sello: *OBSERVACIONES: NINGUNA*. A la otra Nima se le afloja la trenza. Debajo de la pintura negra hay papel.

#### Imagen
- Nicanora estampa un sello enorme sobre un formulario.
- A la falsa Nima se le desarma la trenza en tiras de papel; intenta sostenerla con la mano.

### Micro-misión R05-N07-P3 · El número ajeno

```meta
lugar: El tablero maestro
personajes: Nima, El Falsario, Podés
criatura: goblin
carta: ¿Es tuyo? | Number(req.params.id) !== req.usuario.userId && !req.usuario.esAdmin → 403
recompensa: xp 15, monedas 4
```

#### Escena
—Tengo un pase bueno —dice—. Legítimo. A nombre del Señor Gris, usuario cuatro. Nadie me lo puede negar. —Y con ese pase bueno, pide: *cambiar el nombre del usuario **dos***.

#### Gheco sugiere
Fase 3. El pase es auténtico: la primera puerta está bien. Lo que falta es la segunda. `/usuarios/2` es de Nima, y quien pide es el 4.

Ojo con un detalle: `req.params.id` es **texto** (`'2'`) y `userId` es un **número**. Con `!==`, `'2'` y `2` son distintos siempre. Se convierte primero con `Number(…)`.

#### Desafío
Que cada uno cambie solo sus datos, o un administrador, los de cualquiera. Si no, 403 con `Esa cuenta no es tuya`.

#### Pasos
1. Tocá **Ejecutar**: el 4 le cambió el nombre a Nima.
2. Donde está el comentario: `if (Number(req.params.id) !== req.usuario.userId && !req.usuario.esAdmin) return res.status(403).json({ error: 'Esa cuenta no es tuya' });`.
3. Tocá **Ejecutar**.

#### Archivos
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

#### Pedidos
```http
### El 4 cambia al 2
PATCH http://localhost:3000/usuarios/2
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjQsImVzQWRtaW4iOmZhbHNlfQ.N8SRRa63lDNTT80eFIPPKCBBPbGz6Es0wXwgSsjdOHg
Content-Type: application/json

{ "username": "la falsa nima" }

### El 2 se cambia a sí mismo
PATCH http://localhost:3000/usuarios/2
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjIsImVzQWRtaW4iOmZhbHNlfQ.d0MP6h8A9GF8VotKusj9UFrl1oYwdYa9YCN1WJ2Xz_0
Content-Type: application/json

{ "username": "nima, la arquera" }
```

#### Código inicial
```javascript
import express from 'express';
import { conPase } from './guardias.js';

const app = express();
app.use(express.json());

const nombres = { 2: 'nima', 4: 'señor gris' };

app.patch('/usuarios/:id', conPase, (req, res) => {
  // ¿Es su cuenta, o es administrador? Si no, 403
  nombres[req.params.id] = req.body.username;
  res.json({ id: Number(req.params.id), username: req.body.username });
});

app.listen(3000);
```

#### Salida esperada
```
→ PATCH /usuarios/2
← 403 Forbidden
{ "error": "Esa cuenta no es tuya" }

→ PATCH /usuarios/2
← 200 OK
{ "id": 2, "username": "nima, la arquera" }
```

#### Solución
```javascript
import express from 'express';
import { conPase } from './guardias.js';

const app = express();
app.use(express.json());

const nombres = { 2: 'nima', 4: 'señor gris' };

app.patch('/usuarios/:id', conPase, (req, res) => {
  if (Number(req.params.id) !== req.usuario.userId && !req.usuario.esAdmin) return res.status(403).json({ error: 'Esa cuenta no es tuya' });
  nombres[req.params.id] = req.body.username;
  res.json({ id: Number(req.params.id), username: req.body.username });
});

app.listen(3000);
```

#### Al superarla
**Clac.** —**¿Y podés?** —pregunta Podés. La otra Nima mira sus propias manos. Son guantes. Siempre fueron guantes. —No —dice, con su voz de siempre, la amable—. Parece que no.

#### Imagen
- Podés, de brazos cruzados, bloquea el paso; su mirada ilumina dos guantes blancos.
- La cara de la falsa Nima se dobla en las esquinas, como una hoja.

### Micro-misión R05-N07-P4 · La palanca del portal

```meta
lugar: El cable más viejo de la Central
personajes: Nima, El Falsario, Telma, Quién, Podés, Gheco
criatura: goblin
carta: La ruta completa | conPase, soloAdmin, reglas, revisar, trabajo · 401 → 403 → 400 → 201
recompensa: xp 30, oro 20
item: Pluma de Tinta Verde
```

#### Escena
Le queda una. Suelta la cara de Nima, que cae planeando, y con las dos manos agarra **la palanca**. —Yo solo quería leer la respuesta —dice, y no está mintiendo—. Trece años esperando una respuesta. ¿A ustedes **no les da curiosidad**?

#### Gheco sugiere
Fase 4. La palanca no tiene **nada** adelante. Los guardias están hechos e importados, y también las reglas: falta ponerlos, en orden.

Pensalo como preguntas, de la más barata a la más cara:
1. ¿quién sos? (`conPase`, 401)
2. ¿y podés? (`soloAdmin`, 403)
3. ¿lo que mandaste sirve? (`reglas` y `revisar`, 400)
4. recién ahora, el trabajo.

#### Desafío
Protegé `POST /lineas` con los cuatro, en orden.

#### Pasos
1. Tocá **Ejecutar**: se abre para cualquiera.
2. Después de `'/lineas',` agregá `conPase, soloAdmin, reglas, revisar,`.
3. Tocá **Ejecutar**: 401, 403, 400 y 201. Uno de cada uno.

#### Archivos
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

.env
```
JWT_SECRET=un-texto-largo-y-al-azar-que-nadie-mas-sabe
```

#### Pedidos
```http
@telma=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVzQWRtaW4iOnRydWV9.2pKB0vsou4Op_MI3cveS5B_M3E_4Vh4aSzsDwbL9E4w
@gris=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjQsImVzQWRtaW4iOmZhbHNlfQ.N8SRRa63lDNTT80eFIPPKCBBPbGz6Es0wXwgSsjdOHg

### Sin pase
POST http://localhost:3000/lineas
Content-Type: application/json

{ "destino": "portal" }

### El Señor Gris, con su pase
POST http://localhost:3000/lineas
Authorization: Bearer {{gris}}
Content-Type: application/json

{ "destino": "portal" }

### Telma, apurada
POST http://localhost:3000/lineas
Authorization: Bearer {{telma}}
Content-Type: application/json

{ "destino": "" }

### Telma
POST http://localhost:3000/lineas
Authorization: Bearer {{telma}}
Content-Type: application/json

{ "destino": "calle norte" }
```

#### Código inicial
```javascript
import express from 'express';
import { body, matchedData } from 'express-validator';
import { conPase, soloAdmin } from './guardias.js';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const reglas = body('destino').trim().notEmpty().withMessage('Falta el destino');

app.post('/lineas', (req, res) => {
  const { destino } = matchedData(req);
  res.status(201).json({ abierta: destino });
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /lineas
← 401 Unauthorized
{ "error": "Falta el pase" }

→ POST /lineas
← 403 Forbidden
{ "error": "Solo para administradores" }

→ POST /lineas
← 400 Bad Request
{ "errores": [{ "campo": "destino", "mensaje": "Falta el destino" }] }

→ POST /lineas
← 201 Created
{ "abierta": "calle norte" }
```

#### Solución
```javascript
import express from 'express';
import { body, matchedData } from 'express-validator';
import { conPase, soloAdmin } from './guardias.js';
import { revisar } from './revisar.js';

const app = express();
app.use(express.json());

const reglas = body('destino').trim().notEmpty().withMessage('Falta el destino');

app.post('/lineas', conPase, soloAdmin, reglas, revisar, (req, res) => {
  const { destino } = matchedData(req);
  res.status(201).json({ abierta: destino });
});

app.listen(3000);
```

#### Al superarla
**Clac.** La palanca no se mueve.

El Falsario la suelta. Sin la cara de Nima, sin la máscara de papel y sin la otra máscara, no hay un monstruo. Hay un señor flaco, de unos sesenta años, con tinta en los dedos.

—Yo era **copista** —dice—. Copiaba las cartas del Vidriero, porque él tenía una letra horrible. Copié el último pedido. `GET /portal`. Me fui a dormir pensando que a la mañana iba a leer la respuesta. —Se mira las manos—. Uno copia tanto tiempo a los demás que un día no encuentra la letra propia.

Nadie dice nada. Quién se inclina, hasta quedar a su altura.

—**¿Quién sos?** —pregunta. Y por primera vez suena a pregunta de verdad.

El hombre tarda. —**Evaristo** —dice.

Telma le alcanza una tarjeta en blanco y una lapicera. Verde. —El registro está abierto —dice—. Con su nombre, y con su letra. Eso sí: administrador, **no**.

#### Imagen
- El Falsario, sin máscaras: un hombre flaco de unos sesenta años, traje gris gastado, dedos manchados de tinta violeta, sostiene una tarjeta en blanco.
- Nima, con los auriculares de bronce recuperados, le ofrece una lapicera verde; Quién, agachado, lo mira a los ojos.
- Detrás, el cable más viejo de la Central brilla apenas, tibio.
