# RAMA R03 · El archivo de hierro: la base de datos

```meta
tipo: tronco
posicion: 3
```

Guardar los datos en MySQL para que no se pierdan: la conexión, consultas seguras con `?`, altas, bajas y cambios, filtros y páginas, tablas relacionadas y transacciones.

## R03-N01 · La llave del archivo: conectarse

```meta
tipo: tema
padre: R02-N07
precio: 10
criatura: esqueleto
temas: sql.desde-codigo
usa: node.express, sql.consultas, node.basico
```

### Crónica

La llave gira tres veces. Detrás de la puerta hay una escalera y, al final de la escalera, frío. Estantes de hierro hasta donde llega la luz, y en los estantes, cajones. Miles.

Algo se mueve al fondo. Muy despacio. Es una **tortuga** enorme, con anteojos en la punta del pico, y su caparazón **también tiene cajoncitos**.

—Perpetua —saluda {mentor}—. Se nos borró todo.

—A ustedes —dice la tortuga, y se toma su tiempo para cada palabra—. A mí no se me borró nada desde que abrió la Feria. Lo que entra acá, **queda**. Aunque se corte la luz. Aunque se caiga el tren.

Mira a Nima por arriba de los anteojos. —Pero a mí se me habla **en mi idioma**. Y primero, la credencial.

### Objetivos

- Saber qué es una **base de datos**, una **tabla** y una **fila**.
- Conectarse a MySQL desde Node con **`mysql2`**.
- Sacar la clave del código y ponerla en el **`.env`**.
- Escribir las primeras consultas con **`SELECT`**, `WHERE` y `ORDER BY`.
- Saber qué devuelve una consulta: **siempre una lista**.

### Antes de empezar

- La rama R02: Express, `Router` y errores.
- Nunca viste SQL: no hace falta. Se explica acá lo que se usa.

### Explicación

#### Qué es una base de datos
Hasta ahora los datos vivían en una variable. Al apagar el servidor, se perdían. Una **base de datos** es un programa aparte que los guarda en el disco, los busca rápido y los cuida cuando muchos los usan a la vez. Acá usamos **MySQL** (o MariaDB, que habla igual).

Los datos se guardan en **tablas**. Cada renglón es una **fila** y cada dato tiene su **columna**:

| id | modelo | calle | potencia |
|---|---|---|---|
| 1 | Gota | norte | 40 |
| 2 | Cometa | sur | 60 |

El `id` es la **clave primaria**: el número que distingue a cada fila, y que pone la base.

#### SQL: el idioma del archivo
**SQL** es el idioma para pedirle cosas a una base. Para leer se usa `SELECT`:

```sql
SELECT modelo, potencia        -- qué columnas (con * vienen todas)
FROM faroles                   -- de qué tabla
WHERE potencia > 0             -- qué filas (es opcional)
ORDER BY potencia DESC         -- en qué orden: DESC, de mayor a menor
```

Lo que va después de `--` es un comentario. En SQL, «es igual» se escribe con **un solo** `=`.

#### Conectarse desde Node
El paquete se llama **`mysql2`** (`npm install mysql2`). Conviene tener la conexión en su propio archivo:

```javascript
// db.js
import mysql from 'mysql2/promise';

export const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_DATABASE,
});
```

- **`/promise`** es la versión que se usa con `await`.
- **`createPool`** crea un **pool**: un grupo de conexiones abiertas. Cada consulta toma una libre y la devuelve. (En otros lados vas a ver `createConnection`, que abre una sola. Para una API conviene el pool: atiende varias consultas a la vez, y si una conexión se cae, abre otra.)

#### La clave no va en el código
El código se sube a Git y lo lee mucha gente. Los datos de la conexión van en el archivo **`.env`**, que **no se sube** (se anota en el `.gitignore`):

```
DB_HOST=localhost
DB_USER=central
DB_PASS=central123
DB_DATABASE=central
```

En el programa se leen con `process.env.DB_PASS`. En tu compu hay que avisarle a Node: `node --env-file=.env index.js`.

#### Preguntar y recibir
```javascript
const [filas] = await db.query('SELECT * FROM faroles');
```

Una consulta tarda, así que se espera con `await`. Devuelve una lista con **dos cosas**: las filas y los datos de las columnas. Los corchetes de `[filas]` se quedan con la primera.

`filas` es **siempre una lista**, aunque haya una sola fila o ninguna. Cada fila es un objeto: `filas[0].modelo`.

#### Acá y en tu compu
En este curso, la base corre **en tu navegador**, habla como MySQL y **empieza de nuevo** cada vez que tocás *Ejecutar*. El archivo `base.sql` crea las tablas. Abajo del resultado vas a ver **las tablas** y **las consultas** que hizo tu programa.

En tu compu, con MySQL instalado (Clase 0), se prepara una vez:

```bash
mysql -u root -p
```

```sql
CREATE DATABASE central CHARACTER SET utf8mb4;
CREATE USER 'central'@'localhost' IDENTIFIED BY 'central123';
GRANT ALL PRIVILEGES ON central.* TO 'central'@'localhost';
```

Eso crea la base y un usuario propio para el programa. Nunca se usa `root` (el que puede todo) desde una API. Después, en el mismo lugar, pegás el contenido de `base.sql`. En Windows podés hacer todo desde **MySQL Workbench**.

> Con **MySQL 8**, si la conexión falla y el mensaje habla de `RSA public key`, agregá `allowPublicKeyRetrieval: true` a los datos de `createPool`, solo para la base de tu compu. Con MariaDB no hace falta.

### Código de ejemplo

`index.js`

```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles', async (req, res) => {
  const [filas] = await db.query('SELECT id, modelo, potencia FROM faroles ORDER BY modelo');
  res.json(filas);
});

app.get('/faroles/encendidos', async (req, res) => {
  const [filas] = await db.query('SELECT modelo, calle FROM faroles WHERE potencia > 50');
  res.json(filas);
});

app.listen(3000);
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
### Todos, por orden alfabético
GET http://localhost:3000/faroles

### Los que más alumbran
GET http://localhost:3000/faroles/encendidos
```

### Salida esperada

```
→ GET /faroles
← 200 OK
[
  { "id": 3, "modelo": "Brasa", "potencia": 0 },
  { "id": 2, "modelo": "Cometa", "potencia": 60 },
  { "id": 1, "modelo": "Gota", "potencia": 40 },
  { "id": 5, "modelo": "Grillo", "potencia": 25 },
  { "id": 4, "modelo": "Luna", "potencia": 80 }
]

→ GET /faroles/encendidos
← 200 OK
[{ "modelo": "Cometa", "calle": "sur" }, { "modelo": "Luna", "calle": "este" }]
```

### ¿Para qué sirve?

Casi todos los programas que usás guardan sus datos en una base: tu cuenta, tus mensajes, los turnos del médico. El servidor es el que está en el medio: recibe el pedido, le pregunta a la base y contesta.

### Errores habituales

**Troll: `ER_ACCESS_DENIED_ERROR`.** El usuario o la clave del `.env` están mal.

**Troll: `ECONNREFUSED`.** MySQL está apagado, o el puerto es otro.

**Esqueleto: `Table 'central.farol' doesn't exist`.** Esa tabla no existe: suele ser el plural.

**Esqueleto: `Unknown column 'marca' in 'SELECT'`.** Esa columna no está en la tabla.

**Slime: `You have an error in your SQL syntax… near '…'`.** Mirá lo que viene **justo después** de *near* (cerca de): ahí está el error, o un poco antes.

**Orco: `filas.map is not a function`**, o los datos llegan adentro de otra lista. Faltan los corchetes: `const [filas] = …`.

### Prueba del sello

1. ¿Qué ventaja tiene una base sobre una lista en memoria?
2. ¿Qué es una clave primaria?
3. ¿Por qué se escribe `const [filas]`, con corchetes?
4. ¿Qué hay en `filas` si ninguna fila cumple?
5. ¿Por qué la clave va en el `.env`?

### Referencias

- [mysql2](https://sidorares.github.io/node-mysql2/es/docs) · la documentación, en castellano
- [Introducción a SQL](https://www.w3schools.com/sql/) · W3Schools, en inglés y con ejercicios
- [MySQL Workbench](https://www.mysql.com/products/workbench/) · el programa para ver la base, en Windows y Linux

### Micro-misión R03-N01-P1 · El idioma de la tortuga

```meta
lugar: La puerta del archivo
personajes: Nima, Perpetua
carta: La primera consulta | const [filas] = await db.query('SELECT * FROM faroles') · SELECT qué · FROM de dónde
recompensa: xp 10, oro 10
```

#### Escena
Nima pide los faroles como siempre. Perpetua ni parpadea. —Así no —dice, al rato—. *Seleccione. Todo. De. Faroles.* —Y se queda esperando.

#### Gheco sugiere
Una **base de datos** guarda **tablas**: planillas con columnas y filas. Se le habla en **SQL**, un idioma aparte, y lo que se le pide se llama **consulta**:

```sql
SELECT * FROM panes
```

`SELECT` quiere decir «traeme», el `*` es «todas las columnas», y `FROM` dice de qué tabla.

Desde JavaScript se manda como texto:

```javascript
const [filas] = await db.query('SELECT * FROM panes');
```

`db` es la conexión, que ya está hecha en `db.js`. Como la respuesta tarda, se espera con `await`. La base contesta dos cosas, y los corchetes de **`[filas]`** se quedan con la primera: la lista de filas.

#### Desafío
Traé todas las filas de la tabla `faroles` y contestalas.

#### Pasos
1. Donde está el comentario: `const [filas] = await db.query('SELECT * FROM faroles');`.
2. Abajo: `res.json(filas);`.
3. Tocá **Ejecutar**. Más abajo podés ver **la tabla** y **la consulta** que hizo tu programa.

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
### Todos
GET http://localhost:3000/faroles
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles', async (req, res) => {
  // Pedile a la base todos los faroles y contestalos
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles
← 200 OK
[
  { "id": 1, "modelo": "Gota", "calle": "norte", "potencia": 40 },
  { "id": 2, "modelo": "Cometa", "calle": "sur", "potencia": 60 },
  { "id": 3, "modelo": "Brasa", "calle": "norte", "potencia": 0 },
  { "id": 4, "modelo": "Luna", "calle": "este", "potencia": 80 },
  { "id": 5, "modelo": "Grillo", "calle": "sur", "potencia": 25 }
]
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles', async (req, res) => {
  const [filas] = await db.query('SELECT * FROM faroles');
  res.json(filas);
});

app.listen(3000);
```

#### Al superarla
Un cajón se abre solo, a diez metros de altura. Baja una bandeja con cinco fichas. —Buen acento —dice Perpetua.

#### Imagen
- Un archivo subterráneo inmenso de estantes de hierro; Perpetua, una tortuga enorme con anteojos y cajoncitos en el caparazón.
- Nima, con su vela verde, mira bajar una bandeja con fichas.

### Micro-misión R03-N01-P2 · La clave pegada en la pared

```meta
lugar: La puerta del archivo
personajes: Nima, Telma, Gheco
criatura: troll
carta: La clave, en el .env | process.env.DB_PASS lee el dato · el .env no se sube a Git · en la compu: node --env-file=.env
recompensa: xp 10, oro 10
```

#### Escena
Alguien pegó la clave del archivo con cinta **al lado de la puerta**. Encima está vieja. Un troll la copia despacito, sacando la lengua.

#### Gheco sugiere
Una clave escrita en el código la ve cualquiera que vea el código. Los datos de la conexión van aparte, en un archivo **`.env`** (*environment*, el entorno), que no se sube a Git. Cada renglón es un nombre y un valor.

En el programa se leen desde **`process.env`**:

```javascript
port: process.env.PUERTO_DEL_PAN,
```

Esto es lo que hay en `db.js`: **`createPool`** abre un grupo de conexiones con la base, y le hacen falta cuatro datos: `host` (en qué compu está; `localhost` es esta misma), `user` (el usuario), `password` (la clave) y `database` (qué base). Dos ya salen del `.env`. Para los otros, ahí están la clave buena, en `DB_PASS`, y el usuario, en `DB_USER`.

#### Desafío
En `db.js`, cambiá el usuario y la clave escritos a mano por los del `.env`.

#### Pasos
1. Tocá **Ejecutar**: la base no deja entrar.
2. Cambiá `'central'` (el de `user`) por `process.env.DB_USER`.
3. Cambiá `'cobre-88'` por `process.env.DB_PASS`. Sin comillas.
4. Tocá **Ejecutar**.

#### Archivo
db.js

#### Archivos
index.js
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles', async (req, res) => {
  const [filas] = await db.query('SELECT id, modelo FROM faroles ORDER BY id');
  res.json(filas);
});

app.use((err, req, res, next) => {
  res.status(500).json({ error: `La base no contesta: ${err.code}` });
});

app.listen(3000);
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
### Todos
GET http://localhost:3000/faroles
```

#### Código inicial
```javascript
import mysql from 'mysql2/promise';

export const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: 'central',
  password: 'cobre-88',
  database: process.env.DB_DATABASE,
});
```

#### Salida esperada
```
→ GET /faroles
← 200 OK
[
  { "id": 1, "modelo": "Gota" },
  { "id": 2, "modelo": "Cometa" },
  { "id": 3, "modelo": "Brasa" },
  { "id": 4, "modelo": "Luna" },
  { "id": 5, "modelo": "Grillo" }
]
```

#### Solución
```javascript
import mysql from 'mysql2/promise';

export const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_DATABASE,
});
```

#### Al superarla
Telma arranca el papel de la pared y se lo come. —Es la única forma segura —explica, masticando. El troll se va con una clave que ya no abre nada.

#### Imagen
- Una puerta de hierro; al lado, marcas de cinta adhesiva y un papel roto.
- Telma mastica un papelito, muy digna; un troll se aleja leyendo otro.

### Micro-misión R03-N01-P3 · De mayor a menor

```meta
lugar: Los estantes de hierro
personajes: Nima, Perpetua
carta: Elegir y ordenar | SELECT modelo, potencia · ORDER BY potencia DESC (de mayor a menor) · ASC, de menor a mayor
recompensa: xp 15, monedas 3
```

#### Escena
—Me trajo **todo** —dice Nima, tapada de fichas. —Me pidió todo —dice Perpetua—. La próxima, diga qué necesita. Y en qué orden. No tengo apuro, pero tampoco tengo rodillas.

#### Gheco sugiere
En lugar de `*` se escriben las **columnas** que hacen falta, separadas por comas. Viaja menos, y no se muestra algo de más.

**`ORDER BY`** (ordenar por) dice el orden. Con **`DESC`** (descendente) va de mayor a menor; sin nada, de menor a mayor:

```sql
SELECT gusto, precio FROM panes ORDER BY precio DESC
```

Si no pedís un orden, la base no te promete ninguno.

#### Desafío
Traé solo `modelo` y `potencia`, de la potencia más alta a la más baja.

#### Pasos
1. Cambiá el `*` por `modelo, potencia`.
2. Al final de la consulta, adentro de las comillas, agregá ` ORDER BY potencia DESC`.
3. Tocá **Ejecutar**: primero tiene que salir Luna.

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
### Los más potentes
GET http://localhost:3000/faroles
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles', async (req, res) => {
  const [filas] = await db.query('SELECT * FROM faroles');
  res.json(filas);
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles
← 200 OK
[
  { "modelo": "Luna", "potencia": 80 },
  { "modelo": "Cometa", "potencia": 60 },
  { "modelo": "Gota", "potencia": 40 },
  { "modelo": "Grillo", "potencia": 25 },
  { "modelo": "Brasa", "potencia": 0 }
]
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles', async (req, res) => {
  const [filas] = await db.query('SELECT modelo, potencia FROM faroles ORDER BY potencia DESC');
  res.json(filas);
});

app.listen(3000);
```

#### Al superarla
Las fichas bajan de a una, en fila, de la más brillante a la más apagada. La última es Brasa, en cero. Perpetua la sostiene un ratito más que a las otras.

#### Imagen
- Cinco fichas flotan en escalera, con un brillo cada vez menor.
- Perpetua sostiene con cuidado la última, apagada.

### Micro-misión R03-N01-P4 · Solo los apagados

```meta
lugar: Los estantes de hierro
personajes: Nima, Rulo
carta: WHERE | elige las filas que cumplen · en SQL, «es igual» es un solo = · también >, <, >=, <> (distinto)
recompensa: xp 15, monedas 3
```

#### Escena
—¿Cuáles están apagados? —pregunta Rulo, con la caja de fósforos lista—. Los demás no me los bajen, que después hay que subirlos.

#### Gheco sugiere
**`WHERE`** (donde) elige **qué filas** vienen. Va después de la tabla y antes del orden:

```sql
SELECT gusto FROM panes WHERE precio = 900 ORDER BY gusto
```

En SQL, «es igual» se escribe con **un solo `=`**. También están `>`, `<`, `>=`, `<=` y `<>`, que es «distinto».

Podrías traer todos y filtrar en JavaScript con `filter`. Con cinco faroles da igual. Con cuatro mil, la base lo hace mucho mejor.

#### Desafío
Traé `modelo` y `calle` de los faroles con potencia `0`.

#### Pasos
1. Al final de la consulta, adentro de las comillas, agregá ` WHERE potencia = 0`.
2. Tocá **Ejecutar**: tiene que venir uno solo. Igual llega adentro de una lista.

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
### Los apagados
GET http://localhost:3000/faroles/apagados
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles/apagados', async (req, res) => {
  const [filas] = await db.query('SELECT modelo, calle FROM faroles');
  res.json(filas);
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles/apagados
← 200 OK
[{ "modelo": "Brasa", "calle": "norte" }]
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles/apagados', async (req, res) => {
  const [filas] = await db.query('SELECT modelo, calle FROM faroles WHERE potencia = 0');
  res.json(filas);
});

app.listen(3000);
```

#### Al superarla
Rulo prende un fósforo y sale corriendo para la calle norte. Vuelve a los dos minutos: se olvidó de mirar cuál era.

#### Imagen
- Estantes con cientos de fichas; una sola iluminada.
- Rulo, con un fósforo encendido, ya con un pie en la escalera.

### Micro-misión R03-N01-P5 · ¿Cuántos son?

```meta
lugar: Los estantes de hierro
personajes: Nima, Perpetua, Gheco
criatura: orco
carta: COUNT y la primera fila | SELECT COUNT(*) AS total · filas es siempre una lista: filas[0].total
recompensa: xp 15, monedas 4
```

#### Escena
—¿Cuántos faroles hay? —pregunta Nima. Perpetua no cuenta: **sabe**. Pero la respuesta viene adentro de una caja, la caja adentro de una bandeja, y un orco ya metió la mano en la bandeja.

#### Gheco sugiere
**`COUNT(*)`** cuenta filas. Con **`AS`** (como) se le pone nombre al resultado, para poder leerlo:

```sql
SELECT COUNT(*) AS cuantos FROM panes
```

Aunque sea un solo número, la base contesta como siempre: **una lista de filas**. Acá es una lista con una fila, que tiene una columna. Para llegar al número hay que abrir todo: `filas[0]` es la primera fila y `filas[0].cuantos`, el dato.

#### Desafío
Contestá `{ total: … }` con la cantidad de faroles.

#### Pasos
1. Tocá **Ejecutar** y mirá la forma: una lista adentro de `total`.
2. Cambiá `total: filas` por `total: filas[0].total`.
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
### ¿Cuántos?
GET http://localhost:3000/faroles/cantidad
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles/cantidad', async (req, res) => {
  const [filas] = await db.query('SELECT COUNT(*) AS total FROM faroles');
  res.json({ total: filas });
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles/cantidad
← 200 OK
{ "total": 5 }
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles/cantidad', async (req, res) => {
  const [filas] = await db.query('SELECT COUNT(*) AS total FROM faroles');
  res.json({ total: filas[0].total });
});

app.listen(3000);
```

#### Al superarla
—Cinco —dice Perpetua—. Eran **seis**.

Se saca los anteojos y los limpia, despacio. —Una ficha salió de acá con una firma que no es mía. Tinta violeta. Letra muy prolija.

Nima se acuerda del sobre de Telma.

#### Imagen
- Una hilera de fichas con un hueco vacío en el medio.
- Perpetua se limpia los anteojos, seria; sobre el hierro, una manchita de tinta violeta.

## R03-N02 · La ficha con huecos: consultas seguras

```meta
tipo: tema
padre: R03-N01
precio: 10
criatura: goblin
temas: sql.inyeccion
usa: sql.desde-codigo, sql.consultas, web.seguridad
```

### Crónica

En el mostrador del archivo hay un atril con fichas impresas. Todas tienen **un hueco** en el medio.

—La ficha la escribo yo —explica Perpetua—. El dato lo traen ustedes, **en un papelito aparte**. Y yo pongo el papelito en el hueco. Nunca dejo que nadie escriba en la ficha.

—¿Por qué? —pregunta Nima.

La tortuga saca una ficha vieja de un cajón del caparazón. Alguien escribió a mano, al final del renglón, unas palabras de más. En tinta violeta. —Por **el Falsario** —dice—. No rompe cerraduras. No empuja a nadie. Agrega **una comilla**, y la puerta se abre sola.

### Objetivos

- Pasarle datos a una consulta con **`?`** y **`db.execute`**.
- Buscar uno por su `id` y contestar 404 si no está.
- Entender la **inyección SQL**: cómo entra y por qué los `?` la frenan.
- Buscar por un pedazo de texto con **`LIKE`**.

### Antes de empezar

- R03-N01. De R02-N02, `req.params` y `req.query`.

### Explicación

#### La ficha y el papelito
Cada **`?`** es un hueco. Los valores van aparte, en una lista, **en el mismo orden**:

```javascript
const [filas] = await db.execute(
  'SELECT * FROM faroles WHERE calle = ? AND potencia > ?',
  ['sur', 30],
);
```

**`AND`** es «y»: se tienen que cumplir las dos.

**`execute`** (ejecutar) le manda a la base la consulta y los datos **por separado**. Se llama **consulta preparada**. Al `?` no se le ponen comillas: de eso se ocupa la base.

#### Buscar uno
```javascript
const [filas] = await db.execute('SELECT * FROM faroles WHERE id = ?', [req.params.id]);
if (filas.length === 0) return res.status(404).json({ error: 'No existe ese farol' });
res.json(filas[0]);
```

`filas.length` es cuántas vinieron. Se contesta `filas[0]` y no `filas`, porque pidieron **uno**.

#### La inyección SQL
¿Y si el dato se pega adentro del texto?

```javascript
// MAL: nunca así
db.query(`SELECT * FROM faroles WHERE calle = '${calle}'`);
```

Con `sur` queda bien. Pero alguien puede escribir esto: `nada' OR '1'='1`. Y la consulta pasa a ser:

```sql
SELECT * FROM faroles WHERE calle = 'nada' OR '1'='1'
```

La comilla del Falsario **cerró** el texto, y lo que sigue ya no es un dato: es una **orden**. `OR` es «o», y `'1'='1'` es siempre verdadero. Devuelve todo. Con otras palabras, puede leer las contraseñas de otra tabla.

Eso es la **inyección SQL**: un dato que se convierte en código. Es uno de los ataques más viejos y todavía de los más comunes.

Con `?`, la base busca una calle que se llame, textual, `nada' OR '1'='1`. No hay ninguna. Fin del ataque.

**La regla:** todo dato que venga de afuera entra por un `?`. **Siempre**, también los que parecen inofensivos.

#### Buscar un pedazo: `LIKE`
```sql
SELECT * FROM faroles WHERE modelo LIKE '%r%'
```

**`LIKE`** (parecido a) compara con un molde, y **`%`** es «cualquier cosa». Con el hueco, los `%` van en **el valor**, no en la consulta:

```javascript
db.execute('SELECT * FROM faroles WHERE modelo LIKE ?', [`%${texto}%`]);
```

### Código de ejemplo

`index.js`

```javascript
import { db } from './db.js';

const loQueEscribieron = "nada' OR '1'='1"; // lo que puso alguien en el buscador

const pegado = `SELECT modelo FROM faroles WHERE calle = '${loQueEscribieron}'`;
const [todos] = await db.query(pegado);
console.log('MAL, pegado en el texto:');
console.log('  ' + pegado);
console.log('  Trae', todos.length, 'faroles: ¡todos!');

const [ninguno] = await db.execute('SELECT modelo FROM faroles WHERE calle = ?', [loQueEscribieron]);
console.log('BIEN, con el hueco:');
console.log('  Trae', ninguno.length, 'faroles: ninguna calle se llama así');

await db.end();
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

### Salida esperada

```
MAL, pegado en el texto:
  SELECT modelo FROM faroles WHERE calle = 'nada' OR '1'='1'
  Trae 5 faroles: ¡todos!
BIEN, con el hueco:
  Trae 0 faroles: ninguna calle se llama así
```

### ¿Para qué sirve?

Es un programa suelto, sin servidor. **`db.end()`** cierra las conexiones: si no, el programa queda esperando.

En cualquier revisión de seguridad, esto es lo primero que se mira. Y en un examen de programación web, casi siempre hay una pregunta de inyección SQL.

### Errores habituales

**Ogro: `Incorrect arguments to mysqld_stmt_execute`.** Hay más `?` que valores en la lista, o al revés.

**Goblin: `Bind parameters must not contain undefined`.** El dato no vino, o el nombre está mal escrito. Revisalo antes de consultar.

**Ogro: los valores en otro orden.** El primer `?` toma el primer valor. Si los das vuelta, no hay error: no encuentra nada.

**Slime: `LIKE '%?%'`.** Adentro de comillas, el `?` es un signo de pregunta común. Los `%` van en el valor.

**Goblin: comillas alrededor del hueco**, `calle = '?'`. Busca una calle que se llame «?».

### Prueba del sello

1. ¿Qué es la inyección SQL? Contalo con un ejemplo.
2. ¿Por qué los `?` la evitan?
3. ¿Qué devuelve `execute` si no encuentra nada?
4. ¿Dónde van los `%` cuando se usa `LIKE` con un hueco?
5. ¿Qué pasa si un valor de la lista es `undefined`?

### Referencias

- [Inyección SQL](https://owasp.org/www-community/attacks/SQL_Injection) · OWASP, en inglés: la organización de seguridad web
- [Consultas preparadas con mysql2](https://sidorares.github.io/node-mysql2/es/docs/documentation/prepared-statements) · en castellano

### Micro-misión R03-N02-P1 · El papelito en el hueco

```meta
lugar: El mostrador de Perpetua
personajes: Nima, Perpetua
carta: El hueco | db.execute('… WHERE id = ?', [id]) · filas.length === 0 → 404 · uno solo: filas[0]
recompensa: xp 10, oro 10
```

#### Escena
Perpetua pone una ficha impresa en el atril. Tiene un hueco justo donde iría el número. Estira una pata y espera el papelito.

#### Gheco sugiere
Cuando la consulta lleva un dato de afuera, se deja un hueco con **`?`** y el dato se manda aparte, en una lista:

```javascript
const [filas] = await db.execute('SELECT * FROM panes WHERE id = ?', [7]);
```

**`execute`** es como `query`, pero manda la ficha y los datos **por separado**. Usala siempre que haya datos.

Si no encuentra nada, `filas` es una lista vacía: `filas.length` (el largo) es 0. Y si encuentra uno, viene **adentro** de la lista: es `filas[0]`.

#### Desafío
Buscá el farol del `id` que pidieron: 404 con `No existe ese farol` si no está; el farol, si está.

#### Pasos
1. `const [filas] = await db.execute('SELECT * FROM faroles WHERE id = ?', [req.params.id]);`.
2. `if (filas.length === 0) return res.status(404).json({ error: 'No existe ese farol' });`.
3. `res.json(filas[0]);`. Tocá **Ejecutar**.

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
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles/:id', async (req, res) => {
  // Buscalo con un hueco: 404 si no está, o el farol
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles/4
← 200 OK
{ "id": 4, "modelo": "Luna", "calle": "este", "potencia": 80 }

→ GET /faroles/40
← 404 Not Found
{ "error": "No existe ese farol" }
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles/:id', async (req, res) => {
  const [filas] = await db.execute('SELECT * FROM faroles WHERE id = ?', [req.params.id]);
  if (filas.length === 0) return res.status(404).json({ error: 'No existe ese farol' });
  res.json(filas[0]);
});

app.listen(3000);
```

#### Al superarla
El papelito entra justo. Un cajón se abre sin hacer ruido. —Así da gusto —dice Perpetua, y sella la ficha.

#### Imagen
- Un atril de hierro con una ficha grande que tiene un hueco recortado.
- Nima coloca un papelito brillante en el hueco; Perpetua la observa con aprobación.

### Micro-misión R03-N02-P2 · Dos huecos, en orden

```meta
lugar: El mostrador de Perpetua
personajes: Nima, Rulo
criatura: ogro
carta: Varios huecos | el primer ? toma el primer valor · AND: se cumplen las dos · si los das vuelta, no avisa
recompensa: xp 10, oro 10
```

#### Escena
Rulo mete los dos papelitos de un golpe. Perpetua busca una calle llamada «50» con una potencia de «sur». Busca en serio. Tarda muchísimo. —No hay —informa.

#### Gheco sugiere
Puede haber varios `?`. Los valores se toman **en orden**: el primer `?` con el primer valor de la lista, el segundo con el segundo.

```sql
SELECT gusto FROM panes WHERE gusto = ? AND precio >= ?
```

**`AND`** es «y»: la fila tiene que cumplir las dos condiciones. **`>=`** es «mayor o igual».

Si los das vuelta no hay ningún error: la base busca lo que le pediste, y no encuentra nada. `minima` está declarada arriba, y viene de la query.

#### Desafío
Poné los dos valores en el orden de los huecos.

#### Pasos
1. Tocá **Ejecutar**: una lista vacía.
2. Mirá la consulta: primero `calle`, después `potencia`.
3. Cambiá `[minima, calle]` por `[calle, minima]`. Tocá **Ejecutar**.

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
### Los del sur con 50 o más
GET http://localhost:3000/faroles?calle=sur&minima=50
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles', async (req, res) => {
  const calle = req.query.calle;
  const minima = Number(req.query.minima);
  const [filas] = await db.execute(
    'SELECT modelo, potencia FROM faroles WHERE calle = ? AND potencia >= ?',
    [minima, calle],
  );
  res.json(filas);
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles?calle=sur&minima=50
← 200 OK
[{ "modelo": "Cometa", "potencia": 60 }]
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles', async (req, res) => {
  const calle = req.query.calle;
  const minima = Number(req.query.minima);
  const [filas] = await db.execute(
    'SELECT modelo, potencia FROM faroles WHERE calle = ? AND potencia >= ?',
    [calle, minima],
  );
  res.json(filas);
});

app.listen(3000);
```

#### Al superarla
Sale Cometa, el de la cola larga. Rulo se disculpa con Perpetua. —No se preocupe —dice ella—. Hacía tiempo que no caminaba tanto.

#### Imagen
- Rulo con dos papelitos de colores en las manos, confundido; una ficha con dos huecos de las mismas formas.
- Perpetua, muy lejos, al final de un pasillo larguísimo.

### Micro-misión R03-N02-P3 · El papelito en blanco

```meta
lugar: El mostrador de Perpetua
personajes: Nima, Gheco
criatura: goblin
carta: Un hueco no acepta undefined | si el dato no vino, 400 antes de consultar
recompensa: xp 15, monedas 3
```

#### Escena
Un goblin deja algo en el mostrador y se va silbando. Perpetua mira la ficha. Mira el hueco. Mira el papelito: **no hay papelito**. Se queda así, quieta, sin saber qué hacer.

#### Gheco sugiere
Si un dato no vino, vale `undefined` (nada). Y a un hueco no se le puede dar `undefined`: la consulta falla con *Bind parameters must not contain undefined* («los valores de los huecos no pueden ser undefined»).

Afuera se ve como un 500, o sea, culpa nuestra. Pero quien se olvidó del dato es **quien pidió**: va un **400**, y antes de molestar a la base.

```javascript
if (gusto === undefined) return res.status(400).json({ error: 'Falta el gusto' });
```

#### Desafío
Si no vino `calle`, contestá 400 con `Falta la calle`.

#### Pasos
1. Tocá **Ejecutar** y mirá el segundo pedido.
2. Donde está el comentario: `if (calle === undefined) return res.status(400).json({ error: 'Falta la calle' });`.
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
### Con la calle
GET http://localhost:3000/buscar?calle=norte

### Se la olvidaron
GET http://localhost:3000/buscar
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/buscar', async (req, res) => {
  const { calle } = req.query;
  // Si no vino la calle: 400
  const [filas] = await db.execute('SELECT modelo FROM faroles WHERE calle = ?', [calle]);
  res.json(filas);
});

app.use((err, req, res, next) => {
  console.log(`[interno] ${err.message}`);
  res.status(500).json({ error: 'Error en el servidor' });
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /buscar?calle=norte
← 200 OK
[{ "modelo": "Gota" }, { "modelo": "Brasa" }]

→ GET /buscar
← 400 Bad Request
{ "error": "Falta la calle" }
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/buscar', async (req, res) => {
  const { calle } = req.query;
  if (calle === undefined) return res.status(400).json({ error: 'Falta la calle' });
  const [filas] = await db.execute('SELECT modelo FROM faroles WHERE calle = ?', [calle]);
  res.json(filas);
});

app.use((err, req, res, next) => {
  console.log(`[interno] ${err.message}`);
  res.status(500).json({ error: 'Error en el servidor' });
});

app.listen(3000);
```

#### Al superarla
Perpetua vuelve a moverse. —Gracias —dice—. Una vez me dejaron así **un invierno**.

#### Imagen
- Perpetua inmóvil frente a un atril con un hueco vacío, con una telaraña entre la pata y la ficha.
- Un goblin se escapa en puntas de pie; Gheco lo señala.

### Micro-misión R03-N02-P4 · Me acuerdo de un pedacito

```meta
lugar: Los estantes de hierro
personajes: Nima, Lucio
criatura: slime
carta: LIKE y % | modelo LIKE ? con `%${texto}%` · % es «cualquier cosa» · va en el valor, no en la consulta
recompensa: xp 15, monedas 3
```

#### Escena
Lucio, el farolero, no se acuerda del nombre. —Tenía una «r»… —dice, rascándose la gorra—. O dos. Era de los que hacen ruidito.

#### Gheco sugiere
**`LIKE`** (parecido a) compara con un molde. En el molde, **`%`** quiere decir «cualquier cosa, o nada»:

- `'%r%'`: que tenga una r en cualquier lado;
- `'r%'`: que empiece con r.

Adentro de comillas, el `?` deja de ser un hueco. Por eso los `%` se ponen **en el valor**:

```javascript
db.execute('SELECT gusto FROM panes WHERE gusto LIKE ?', [`%${pedazo}%`]);
```

No importan las mayúsculas: para MySQL, `r` y `R` son iguales al comparar.

#### Desafío
Buscá los faroles cuyo modelo **contenga** el texto que mandaron.

#### Pasos
1. En la consulta, cambiá `modelo = ?` por `modelo LIKE ?`.
2. En la lista, cambiá `texto` por `` `%${texto}%` ``, con comillas invertidas.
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
### Los que tienen una r
GET http://localhost:3000/buscar?texto=r
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/buscar', async (req, res) => {
  const { texto = '' } = req.query;
  const [filas] = await db.execute(
    'SELECT modelo, calle FROM faroles WHERE modelo = ? ORDER BY modelo',
    [texto],
  );
  res.json(filas);
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /buscar?texto=r
← 200 OK
[{ "modelo": "Brasa", "calle": "norte" }, { "modelo": "Grillo", "calle": "sur" }]
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/buscar', async (req, res) => {
  const { texto = '' } = req.query;
  const [filas] = await db.execute(
    'SELECT modelo, calle FROM faroles WHERE modelo LIKE ? ORDER BY modelo',
    [`%${texto}%`],
  );
  res.json(filas);
});

app.listen(3000);
```

#### Al superarla
—¡**Grillo**! —dice Lucio—. Claro. El del ruidito. Se lo lleva debajo del brazo, y en la escalera se lo oye cantar: no está claro si al farol o al farolero.

#### Imagen
- Lucio, viejo y flaco, gorra de lana y abrigo largo abotonado, con un farolito verde que parece un grillo.
- Nima, con una lupa, frente a un cajón con varias fichas asomadas.

### Micro-misión R03-N02-P5 · La comilla violeta

```meta
lugar: El mostrador de Perpetua
personajes: Nima, Perpetua, Telma, El Falsario
criatura: goblin
carta: La inyección SQL | un dato pegado en la consulta se vuelve una orden · con ? es solo un texto · regla: siempre ?
recompensa: xp 15, monedas 4
```

#### Escena
Un hombre alto, de traje gris y **máscara de papel**, espera su turno como cualquiera. Entrega un papelito y sonríe. Todos los cajones del archivo se abren **a la vez**.

Cuando Nima levanta la vista, ya no está. En el papelito hay una comilla. Violeta.

#### Gheco sugiere
Esta consulta **pega** el dato adentro del texto con `${ }`. Mirá lo que mandó el Falsario:

`nada' OR '1'='1`

Su comilla cierra el texto, y lo demás pasa a ser parte de la **orden**: «…o si 1 es igual a 1». Eso es siempre verdad, así que salen todos. Es la **inyección SQL**.

Con un hueco, la base recibe la orden por un lado y el dato por otro. El dato ya no puede convertirse en orden: es solo un nombre raro de calle.

En el pedido, `%20` es un espacio, `%27` es la comilla y `%3D` es un `=`: así se escriben en una dirección.

#### Desafío
Cambiá el texto pegado por un hueco.

#### Pasos
1. Tocá **Ejecutar**: el segundo pedido se lleva todo el archivo.
2. Cambiá `db.query` por `db.execute`.
3. Cambiá el texto por `'SELECT modelo FROM faroles WHERE calle = ?'`, con comillas simples, y agregale el valor: `, [calle]`.
4. Tocá **Ejecutar**: al Falsario le toca una lista vacía.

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
### Alguien como cualquiera
GET http://localhost:3000/faroles?calle=sur

### El Falsario
GET http://localhost:3000/faroles?calle=nada'%20OR%20'1'%3D'1
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles', async (req, res) => {
  const { calle = '' } = req.query;
  const [filas] = await db.query(`SELECT modelo FROM faroles WHERE calle = '${calle}'`);
  res.json(filas);
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles?calle=sur
← 200 OK
[{ "modelo": "Cometa" }, { "modelo": "Grillo" }]

→ GET /faroles?calle=nada%27%20OR%20%271%27%3D%271
← 200 OK
[]
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles', async (req, res) => {
  const { calle = '' } = req.query;
  const [filas] = await db.execute('SELECT modelo FROM faroles WHERE calle = ?', [calle]);
  res.json(filas);
});

app.listen(3000);
```

#### Al superarla
Los cajones se cierran uno por uno. Perpetua los cuenta. No falta ninguno, esta vez. —Va a volver —dice—. Siempre busca **la única ficha** que alguien escribió a mano.

Telma ya no está mirando los cajones. Está mirando la puerta.

#### Imagen
- El archivo con todos los cajones abiertos a la vez, fichas en el aire.
- Al fondo se aleja el Falsario: alto, traje gris cerrado, máscara de papel blanca, guantes; deja una huella de tinta violeta.
- Nima sostiene un papelito con una comilla violeta.

## R03-N03 · Lo que entra, queda: guardar, corregir y tachar

```meta
tipo: tema
padre: R03-N02
precio: 10
criatura: dragon
temas: sql.abm
usa: sql.desde-codigo, web.api-rest
```

### Crónica

Lucio baja la escalera con la libreta en blanco debajo del brazo. La apoya en el mostrador, abierta, como quien lleva a un pariente al médico.

—¿Se puede arreglar? —pregunta.

Perpetua la mira un rato largo. —La libreta, no. Lo que había adentro lo pueden volver a escribir. —Le acerca una bandeja de fichas vacías—. Y esta vez, **acá**. ¿Se acuerda de alguno?

Lucio cierra los ojos. —De **todos** —dice. Y empieza.

### Objetivos

- Guardar con **`INSERT`** y saber el `id` que puso la base: **`insertId`**.
- Cambiar con **`UPDATE`** y borrar con **`DELETE`**, siempre con **`WHERE`**.
- Saber si algo cambió: **`affectedRows`**.
- Contestar **409** cuando se repite algo que no puede repetirse.

### Antes de empezar

- R03-N02, y el CRUD en memoria de R02-N03: son las mismas rutas.

### Explicación

#### Las tres órdenes que cambian cosas
```sql
INSERT INTO faroles (modelo, calle, potencia) VALUES ('Duna', 'este', 30)
UPDATE faroles SET potencia = 50 WHERE id = 2
DELETE FROM faroles WHERE id = 3
```

- **`INSERT INTO`** (insertar en): la tabla, las columnas y los valores, en el mismo orden. El `id` no se escribe: lo pone la base.
- **`UPDATE … SET`** (actualizar, poner): qué cambia, y en qué filas.
- **`DELETE FROM`** (borrar de): qué filas se van.

#### El `WHERE` que falta
`UPDATE` y `DELETE` **sin `WHERE` tocan todas las filas**. No hay error, no hay aviso y no hay vuelta atrás. Es el peor accidente que se puede tener con una base. Costumbre que salva: escribí primero el `WHERE`.

#### Qué contesta la base
Estas órdenes no devuelven filas, sino un objeto con el resultado:

```javascript
const [resultado] = await db.execute('INSERT INTO …', [...]);
```

| | Qué dice | Para qué |
|---|---|---|
| `resultado.insertId` | el `id` nuevo | contestar el 201 |
| `resultado.affectedRows` | cuántas filas tocó | si es 0 en un `UPDATE` o un `DELETE`: 404 |

No hace falta preguntar antes si existe: se intenta, y se mira `affectedRows`. Es una consulta menos.

#### Cuando la base dice que no
En la tabla, `modelo` está marcado como **`UNIQUE`** (único). Si se repite, la consulta falla, y el error trae un **`code`**:

| `err.code` | Qué pasó | Código |
|---|---|---|
| `ER_DUP_ENTRY` | se repite algo único | 409 |
| `ER_NO_REFERENCED_ROW_2` | apunta a algo que no existe | 400 |
| `ER_ROW_IS_REFERENCED_2` | otros lo están usando | 409 |

Las dos últimas aparecen en R03-N05. Es mejor dejar que la base controle esto que preguntar antes: entre tu pregunta y tu `INSERT`, otro pudo guardar el mismo.

### Código de ejemplo

`index.js`

```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/faroles', async (req, res) => {
  const { modelo, calle, potencia = 0 } = req.body;
  if (!modelo || !calle) return res.status(400).json({ error: 'Van modelo y calle' });
  const [r] = await db.execute(
    'INSERT INTO faroles (modelo, calle, potencia) VALUES (?, ?, ?)',
    [modelo, calle, potencia],
  );
  res.status(201).location(`/faroles/${r.insertId}`).json({ id: r.insertId, modelo, calle, potencia });
});

app.patch('/faroles/:id', async (req, res) => {
  const { potencia } = req.body;
  if (!Number.isInteger(potencia)) return res.status(400).json({ error: 'La potencia es un número entero' });
  const [r] = await db.execute('UPDATE faroles SET potencia = ? WHERE id = ?', [potencia, req.params.id]);
  if (r.affectedRows === 0) return res.status(404).json({ error: 'No existe ese farol' });
  res.json({ id: Number(req.params.id), potencia });
});

app.delete('/faroles/:id', async (req, res) => {
  const [r] = await db.execute('DELETE FROM faroles WHERE id = ?', [req.params.id]);
  if (r.affectedRows === 0) return res.status(404).json({ error: 'No existe ese farol' });
  res.status(204).end();
});

app.use((err, req, res, next) => {
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Ese modelo ya está' });
  res.status(500).json({ error: 'Error en el servidor' });
});

app.listen(3000);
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
### Guardar
POST http://localhost:3000/faroles
Content-Type: application/json

{ "modelo": "Duna", "calle": "este", "potencia": 30 }

### Guardar el mismo
POST http://localhost:3000/faroles
Content-Type: application/json

{ "modelo": "Duna", "calle": "sur" }

### Encender el 3
PATCH http://localhost:3000/faroles/3
Content-Type: application/json

{ "potencia": 45 }

### Borrar uno que no está
DELETE http://localhost:3000/faroles/99
```

### Salida esperada

```
→ POST /faroles
← 201 Created
{ "id": 6, "modelo": "Duna", "calle": "este", "potencia": 30 }

→ POST /faroles
← 409 Conflict
{ "error": "Ese modelo ya está" }

→ PATCH /faroles/3
← 200 OK
{ "id": 3, "potencia": 45 }

→ DELETE /faroles/99
← 404 Not Found
{ "error": "No existe ese farol" }
```

### ¿Para qué sirve?

Con esto ya tenés un CRUD que **no se olvida**. Podés apagar el servidor, reiniciar la compu y volver mañana: los datos siguen ahí. (Acá, en el navegador, la base empieza de nuevo en cada prueba, para que siempre practiques sobre lo mismo.)

### Errores habituales

**Dragón: `UPDATE` o `DELETE` sin `WHERE`.** Los toca a todos.

**Ogro: contestar 200 sin mirar `affectedRows`.** Decís «listo» y no cambió nada.

**Slime: `Column count doesn't match value count`.** Hay distinta cantidad de columnas que de `?`.

**Esqueleto: `Field 'calle' doesn't have a default value`.** Esa columna es obligatoria (`NOT NULL`) y no la mandaste.

**Ogro: un 500 por un repetido.** Es 409, y hay que decir qué se repite.

### Prueba del sello

1. ¿Qué pasa si te olvidás del `WHERE` en un `DELETE`?
2. ¿De dónde sale el `id` de lo que acabás de guardar?
3. ¿Cómo sabés, sin preguntar antes, si el farol que querías borrar existía?
4. ¿Qué código va cuando se repite algo único?
5. ¿Por qué conviene que lo controle la base, y no un `SELECT` previo?

### Referencias

- [`INSERT`](https://www.w3schools.com/sql/sql_insert.asp), [`UPDATE`](https://www.w3schools.com/sql/sql_update.asp) y [`DELETE`](https://www.w3schools.com/sql/sql_delete.asp) · W3Schools, en inglés
- [409 Conflict](https://developer.mozilla.org/es/docs/Web/HTTP/Reference/Status/409) · MDN

### Micro-misión R03-N03-P1 · La primera ficha

```meta
lugar: La mesa de las fichas vacías
personajes: Nima, Lucio, Perpetua
carta: INSERT | INSERT INTO tabla (columnas) VALUES (?, ?) · el id lo pone la base: resultado.insertId
recompensa: xp 10, oro 10
```

#### Escena
—**Duna** —dicta Lucio, con los ojos cerrados—. Calle este. Hacía una luz como de arena. Nima escribe, y Perpetua prepara el sello del número.

#### Gheco sugiere
**`INSERT INTO`** (insertar en) agrega una fila. Se escriben las columnas y, en `VALUES` (valores), un hueco por cada una, en el mismo orden:

```sql
INSERT INTO panes (gusto, precio) VALUES (?, ?)
```

El `id` no va: lo pone la base. La respuesta no son filas, es un **resultado**, y ahí viene el número que le tocó:

```javascript
const [resultado] = await db.execute('INSERT INTO …', [gusto, precio]);
console.log(resultado.insertId);
```

#### Desafío
Guardá el farol con su `modelo` y su `calle`, y contestá 201 con el `id` nuevo, el modelo y la calle.

#### Pasos
1. `const [resultado] = await db.execute('INSERT INTO faroles (modelo, calle) VALUES (?, ?)', [modelo, calle]);`.
2. `res.status(201).json({ id: resultado.insertId, modelo, calle });`.
3. Tocá **Ejecutar**. Mirá la tabla, más abajo: tiene una fila más, y en potencia quedó 0, que es su valor por defecto.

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
### Guardar Duna
POST http://localhost:3000/faroles
Content-Type: application/json

{ "modelo": "Duna", "calle": "este" }
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/faroles', async (req, res) => {
  const { modelo, calle } = req.body;
  // Guardalo y contestá 201 con el id que puso la base
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /faroles
← 201 Created
{ "id": 6, "modelo": "Duna", "calle": "este" }
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/faroles', async (req, res) => {
  const { modelo, calle } = req.body;
  const [resultado] = await db.execute('INSERT INTO faroles (modelo, calle) VALUES (?, ?)', [modelo, calle]);
  res.status(201).json({ id: resultado.insertId, modelo, calle });
});

app.listen(3000);
```

#### Al superarla
**Toc.** El sello cae: 6. —Duna vuelve a existir —dice Perpetua. Lucio aplaude bajito, con los guantes puestos.

#### Imagen
- Una mesa con fichas en blanco; Perpetua baja un sello de hierro sobre una.
- Lucio, con los ojos cerrados, dicta; sobre su cabeza, el recuerdo de un farol color arena.

### Micro-misión R03-N03-P2 · Corregir una, y solo una

```meta
lugar: La mesa de las fichas
personajes: Nima, Lucio
carta: UPDATE | UPDATE faroles SET potencia = ? WHERE id = ? · affectedRows === 0 → no estaba: 404
recompensa: xp 10, oro 10
```

#### Escena
—Brasa ya no está apagado —cuenta Lucio—. Le cambié la mecha. Cuarenta y cinco, le puse. Nima busca la ficha 3 y pide la goma.

#### Gheco sugiere
**`UPDATE`** (actualizar) cambia filas que ya están. **`SET`** (poner) dice qué cambia, y `WHERE`, en cuáles:

```sql
UPDATE panes SET precio = ? WHERE id = ?
```

¿Y si ese `id` no existe? No hay error: la base cambia **cero** filas y lo cuenta en **`affectedRows`** (filas afectadas). Con eso sabés si va un 404, sin preguntar antes.

#### Desafío
Cambiá la potencia del farol que pidieron. Si no tocó ninguna fila, 404 con `No existe ese farol`.

#### Pasos
1. `const [resultado] = await db.execute('UPDATE faroles SET potencia = ? WHERE id = ?', [potencia, req.params.id]);`.
2. `if (resultado.affectedRows === 0) return res.status(404).json({ error: 'No existe ese farol' });`.
3. Dejá el `res.json` que ya está. Tocá **Ejecutar**.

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
### Encender Brasa
PATCH http://localhost:3000/faroles/3
Content-Type: application/json

{ "potencia": 45 }

### Uno que no está
PATCH http://localhost:3000/faroles/30
Content-Type: application/json

{ "potencia": 45 }
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.patch('/faroles/:id', async (req, res) => {
  const { potencia } = req.body;
  // Cambialo en la base: 404 si no tocó ninguna fila
  res.json({ id: Number(req.params.id), potencia });
});

app.listen(3000);
```

#### Salida esperada
```
→ PATCH /faroles/3
← 200 OK
{ "id": 3, "potencia": 45 }

→ PATCH /faroles/30
← 404 Not Found
{ "error": "No existe ese farol" }
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.patch('/faroles/:id', async (req, res) => {
  const { potencia } = req.body;
  const [resultado] = await db.execute('UPDATE faroles SET potencia = ? WHERE id = ?', [potencia, req.params.id]);
  if (resultado.affectedRows === 0) return res.status(404).json({ error: 'No existe ese farol' });
  res.json({ id: Number(req.params.id), potencia });
});

app.listen(3000);
```

#### Al superarla
La ficha de Brasa se entibia entre los dedos de Nima. Arriba, en la calle norte, alguien abre una ventana para mirar.

#### Imagen
- Una ficha con un brillo naranja recién encendido en las manos de Nima.
- Arriba, por un tragaluz, una calle de la Feria donde un farol acaba de prenderse.

### Micro-misión R03-N03-P3 · El dragón sin WHERE

```meta
lugar: El pasillo de los cien cajones
personajes: Nima, Perpetua, Gheco
criatura: dragon
carta: Sin WHERE, los toca a todos | UPDATE y DELETE siempre con WHERE · no avisa y no se puede deshacer
recompensa: xp 15, monedas 3
```

#### Escena
Perpetua levanta una pata. Es lo más rápido que la vieron moverse. —**Quieta** —le dice a Nima—. No termine esa frase. Léala de nuevo.

Nima la lee. Le corre frío por la espalda. Atrás de los estantes, un dragón abre un ojo.

#### Gheco sugiere
Esta ruta apaga **un** farol. Pero a la consulta le falta la parte que dice cuál:

```sql
UPDATE panes SET precio = 0
```

Sin `WHERE`, `UPDATE` cambia **todas** las filas. `DELETE`, sin `WHERE`, **las borra todas**. No da error, no pregunta «¿estás seguro?» y no se puede deshacer.

Costumbre que salva: escribí primero el `WHERE`, y después lo demás.

#### Desafío
Completá la consulta para que apague solo el farol que pidieron.

#### Pasos
1. Tocá **Ejecutar**: pediste apagar el 1 y se apagaron todos.
2. Al final de la consulta agregá ` WHERE id = ?`.
3. Agregá el valor: `, [req.params.id]`, después de la comilla que cierra.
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
### Apagar el 1
PATCH http://localhost:3000/faroles/1/apagar

### ¿Cómo quedaron?
GET http://localhost:3000/faroles
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles', async (req, res) => {
  const [filas] = await db.query('SELECT modelo, potencia FROM faroles ORDER BY id');
  res.json(filas);
});

app.patch('/faroles/:id/apagar', async (req, res) => {
  await db.execute('UPDATE faroles SET potencia = 0');
  res.json({ apagado: Number(req.params.id) });
});

app.listen(3000);
```

#### Salida esperada
```
→ PATCH /faroles/1/apagar
← 200 OK
{ "apagado": 1 }

→ GET /faroles
← 200 OK
[
  { "modelo": "Gota", "potencia": 0 },
  { "modelo": "Cometa", "potencia": 60 },
  { "modelo": "Brasa", "potencia": 0 },
  { "modelo": "Luna", "potencia": 80 },
  { "modelo": "Grillo", "potencia": 25 }
]
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles', async (req, res) => {
  const [filas] = await db.query('SELECT modelo, potencia FROM faroles ORDER BY id');
  res.json(filas);
});

app.patch('/faroles/:id/apagar', async (req, res) => {
  await db.execute('UPDATE faroles SET potencia = 0 WHERE id = ?', [req.params.id]);
  res.json({ apagado: Number(req.params.id) });
});

app.listen(3000);
```

#### Al superarla
El dragón cierra el ojo. Perpetua baja la pata, de a poco. —Una vez no llegué a tiempo —dice—. Fue en el sector oeste. Por eso ya no hay sector oeste.

#### Imagen
- Un pasillo larguísimo de cajones; entre los estantes, el ojo enorme de un dragón hecho de cables.
- Perpetua con una pata en alto; Nima, inmóvil, con una ficha en la mano.

### Micro-misión R03-N03-P4 · Dejar ir

```meta
lugar: La mesa de las fichas
personajes: Nima, Lucio, Rulo
carta: DELETE | DELETE FROM faroles WHERE id = ? · affectedRows dice si había algo · 204 sin cuerpo
recompensa: xp 15, monedas 3
```

#### Escena
—Gota no —dice Lucio, y le cuesta—. A Gota lo regalé. Está en lo de una nena que le tenía miedo a la oscuridad. Ya no es nuestro.

#### Gheco sugiere
**`DELETE FROM`** (borrar de) saca filas. Lleva la tabla y el `WHERE`, y nada más: se va la fila entera, así que no hay columnas para elegir.

```sql
DELETE FROM panes WHERE id = ?
```

Igual que antes, `affectedRows` dice si había algo para borrar. Si fue bien, se contesta **204** y sin cuerpo, con `.end()`.

#### Desafío
Borrá el farol que pidieron: 404 si no estaba, 204 si se borró.

#### Pasos
1. `const [resultado] = await db.execute('DELETE FROM faroles WHERE id = ?', [req.params.id]);`.
2. `if (resultado.affectedRows === 0) return res.status(404).json({ error: 'No existe ese farol' });`.
3. `res.status(204).end();`. Tocá **Ejecutar**.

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
### Borrar el 1
DELETE http://localhost:3000/faroles/1

### Otra vez
DELETE http://localhost:3000/faroles/1
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.delete('/faroles/:id', async (req, res) => {
  // Borralo: 404 si no estaba, 204 si se borró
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
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.delete('/faroles/:id', async (req, res) => {
  const [resultado] = await db.execute('DELETE FROM faroles WHERE id = ?', [req.params.id]);
  if (resultado.affectedRows === 0) return res.status(404).json({ error: 'No existe ese farol' });
  res.status(204).end();
});

app.listen(3000);
```

#### Al superarla
Perpetua le da a Lucio la ficha vieja, para que se la quede. No es lo que dice el reglamento. Nadie menciona el reglamento.

#### Imagen
- Lucio guarda una ficha en el bolsillo del abrigo, cerca del corazón.
- En una ventanita redonda, una nena duerme con un farolito con forma de gota en la mesa de luz.

### Micro-misión R03-N03-P5 · Dos veces el mismo nombre

```meta
lugar: La mesa de las fichas
personajes: Nima, Perpetua, El Contestador
criatura: ogro
carta: UNIQUE y el 409 | la base no deja repetir · err.code === 'ER_DUP_ENTRY' → 409 · lo controla ella, no un SELECT previo
recompensa: xp 15, monedas 4
```

#### Escena
Llega otra ficha para guardar: se llama **Luna**. Perpetua la rechaza. —Luna hay **una** —dice. El Contestador, que la escuchó, escribe «perdón, es nuestro» y prende la luz del 500.

#### Gheco sugiere
En `base.sql`, la columna `modelo` dice **`UNIQUE`** (único): la base no acepta dos iguales. Si alguien lo intenta, la consulta lanza un error, y Express lo lleva al manejador.

Ese error trae un **`code`** (código) con la causa: **`ER_DUP_ENTRY`**, «entrada duplicada». No es un problema nuestro: es un **409** (*Conflict*), «eso choca con lo que ya hay».

¿Por qué no preguntar antes si existe? Porque entre tu pregunta y tu `INSERT`, otro pudo guardar el mismo. La base no se distrae.

#### Desafío
En el manejador, contestá 409 con `Ya hay un farol con ese nombre` cuando se repite.

#### Pasos
1. Tocá **Ejecutar**: el repetido da 500.
2. Como primer renglón del manejador: `if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Ya hay un farol con ese nombre' });`.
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

{ "modelo": "Bruma", "calle": "norte" }

### Uno repetido
POST http://localhost:3000/faroles
Content-Type: application/json

{ "modelo": "Luna", "calle": "norte" }
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/faroles', async (req, res) => {
  const { modelo, calle } = req.body;
  const [r] = await db.execute('INSERT INTO faroles (modelo, calle) VALUES (?, ?)', [modelo, calle]);
  res.status(201).json({ id: r.insertId, modelo, calle });
});

app.use((err, req, res, next) => {
  res.status(500).json({ error: 'Error en el servidor' });
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /faroles
← 201 Created
{ "id": 6, "modelo": "Bruma", "calle": "norte" }

→ POST /faroles
← 409 Conflict
{ "error": "Ya hay un farol con ese nombre" }
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/faroles', async (req, res) => {
  const { modelo, calle } = req.body;
  const [r] = await db.execute('INSERT INTO faroles (modelo, calle) VALUES (?, ?)', [modelo, calle]);
  res.status(201).json({ id: r.insertId, modelo, calle });
});

app.use((err, req, res, next) => {
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Ya hay un farol con ese nombre' });
  res.status(500).json({ error: 'Error en el servidor' });
});

app.listen(3000);
```

#### Al superarla
El Contestador arma un cajón nuevo: «ese ya está». Lucio terminó de dictar. Son **ciento doce** faroles, todos de memoria. Se queda dormido en la silla, con la gorra sobre los ojos, y nadie lo despierta.

#### Imagen
- Lucio dormido en una silla, tapado con una manta; a su lado, una torre de fichas ordenadas.
- Perpetua apaga una lámpara; el Contestador, en puntas de pie, pide silencio.

## R03-N04 · Filtrar, ordenar y de a páginas

```meta
tipo: tema
padre: R03-N03
precio: 10
criatura: goblin
temas: sql.consultas
usa: sql.desde-codigo, sql.inyeccion, web.api-rest
```

### Crónica

Ciento doce faroles de Lucio, más los de las otras calles, más los de la Feria vieja. En el mostrador hay una montaña de fichas, y la pidió una sola persona. «Todos», decía el pedido.

—¿Las va a leer **todas**? —pregunta Perpetua.

La persona mira la montaña. —Las primeras diez —reconoce, en voz baja—. Las de mi calle. Y si puede ser, ordenadas.

—Eso —dice la tortuga— ya es una pregunta.

### Objetivos

- Armar un `WHERE` con filtros que **pueden venir o no**.
- Partir una lista larga en **páginas**, con `LIMIT` y `OFFSET`.
- Contestar cuántas páginas hay.
- Dejar elegir el orden **sin abrir otra inyección**.

### Antes de empezar

- R03-N02 (huecos) y R01-N04 (qué va en la query).

### Explicación

#### Filtros opcionales
Quien pide puede mandar `?calle=sur`, `?minima=50`, los dos o ninguno. La consulta se arma **de a partes**: en una lista van las condiciones, siempre con `?`, y en otra, los valores:

```javascript
const condiciones = [];
const valores = [];

if (calle) {
  condiciones.push('calle = ?');
  valores.push(calle);
}
if (minima !== undefined) {
  condiciones.push('potencia >= ?');
  valores.push(Number(minima));
}

const donde = condiciones.length ? ' WHERE ' + condiciones.join(' AND ') : '';
const [filas] = await db.execute('SELECT * FROM faroles' + donde, valores);
```

- **`push`** agrega algo al final de una lista.
- **`join(' AND ')`** une los textos de una lista y pone ` AND ` entre ellos.
- Los textos que se pegan los escribiste **vos**. Lo que mandó la otra persona va siempre en `valores`.

#### De a páginas
```sql
SELECT * FROM faroles ORDER BY id LIMIT 10 OFFSET 20
```

**`LIMIT`** (límite) dice cuántas filas, y **`OFFSET`** (desplazamiento), cuántas se **saltean** antes. La página 3, de a 10, saltea las 20 de las dos primeras:

```
OFFSET = (página - 1) × límite
```

Siempre con `ORDER BY`. Sin orden, una fila puede salir en dos páginas o en ninguna.

> En este caso usá **`db.query`** y no `db.execute`: hay versiones de MySQL que no aceptan `LIMIT ?` en una consulta preparada. `query` también reemplaza los `?` de manera segura. Eso sí: pasale **números** (con `Number`), no textos.

#### Contestar el total
Con la lista sola, la página web no sabe si hay más. Se manda todo junto:

```json
{ "faroles": [], "pagina": 2, "total": 12, "paginas": 3 }
```

`Math.ceil(total / limite)` da la cantidad de páginas. **`Math.ceil`** redondea para arriba: 12 faroles de a 5 son 3 páginas.

#### Ordenar por lo que pidan
`?sort=potencia`. El nombre de una columna **no puede ir en un `?`**: los huecos son para valores. Y pegarlo tal cual es otra inyección. La salida es una **lista propia**:

```javascript
const COLUMNAS = ['id', 'modelo', 'potencia'];
if (!COLUMNAS.includes(sort)) return res.status(400).json({ error: 'No se puede ordenar por eso' });
```

**`includes`** dice si algo está en la lista. Lo que no está, no pasa. Después de ese control, pegarlo es seguro: solo puede ser una de tus tres palabras.

### Código de ejemplo

`index.js`

```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
const COLUMNAS = ['id', 'modelo', 'potencia'];

app.get('/faroles', async (req, res) => {
  const { calle, sort = 'id' } = req.query;
  const pagina = Number(req.query.page ?? 1);
  const limite = Number(req.query.limit ?? 2);
  if (!Number.isInteger(pagina) || !Number.isInteger(limite) || pagina < 1 || limite < 1 || limite > 100) {
    return res.status(400).json({ error: 'page y limit son enteros desde 1 (limit, hasta 100)' });
  }
  if (!COLUMNAS.includes(sort)) return res.status(400).json({ error: `Se ordena por: ${COLUMNAS.join(', ')}` });

  const donde = calle ? ' WHERE calle = ?' : '';
  const valores = calle ? [calle] : [];
  const [faroles] = await db.query(
    `SELECT id, modelo, potencia FROM faroles${donde} ORDER BY ${sort} LIMIT ? OFFSET ?`,
    [...valores, limite, (pagina - 1) * limite],
  );
  const [[{ total }]] = await db.execute(`SELECT COUNT(*) AS total FROM faroles${donde}`, valores);
  res.json({ faroles, pagina, total, paginas: Math.ceil(total / limite) });
});

app.listen(3000);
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
### La primera página
GET http://localhost:3000/faroles

### La última, por potencia
GET http://localhost:3000/faroles?page=3&sort=potencia

### Los del sur
GET http://localhost:3000/faroles?calle=sur

### Un orden que no existe
GET http://localhost:3000/faroles?sort=clave
```

### Salida esperada

```
→ GET /faroles
← 200 OK
{
  "faroles": [{ "id": 1, "modelo": "Gota", "potencia": 40 }, { "id": 2, "modelo": "Cometa", "potencia": 60 }],
  "pagina": 1,
  "total": 5,
  "paginas": 3
}

→ GET /faroles?page=3&sort=potencia
← 200 OK
{
  "faroles": [{ "id": 4, "modelo": "Luna", "potencia": 80 }],
  "pagina": 3,
  "total": 5,
  "paginas": 3
}

→ GET /faroles?calle=sur
← 200 OK
{
  "faroles": [{ "id": 2, "modelo": "Cometa", "potencia": 60 }, { "id": 5, "modelo": "Grillo", "potencia": 25 }],
  "pagina": 1,
  "total": 2,
  "paginas": 1
}

→ GET /faroles?sort=clave
← 400 Bad Request
{ "error": "Se ordena por: id, modelo, potencia" }
```

### ¿Para qué sirve?

`const [[{ total }]]` abre todo de una vez: la respuesta, la primera fila y su dato `total`. Es lo mismo que `filas[0].total`.

Todo listado que crece se pagina: productos, mensajes, resultados de una búsqueda. Sin un límite, un día alguien pide «todos», y el servidor se arrodilla.

### Errores habituales

**Goblin: `LIMIT '10'`.** El límite viene de la query como texto. Convertilo con `Number`.

**Ogro: `OFFSET` igual al número de página.** La página 1 se saltea una fila. Es `(página - 1) × límite`.

**Ogro: paginar sin `ORDER BY`.** Hay filas repetidas y filas que no salen nunca.

**Troll: `` ORDER BY ${req.query.sort} `` sin control.** Es una inyección, aunque no haya comillas.

**Ogro: sin tope.** `?limit=1000000` es un pedido válido si nadie lo frena.

### Prueba del sello

1. Con `page=4` y `limit=25`, ¿cuánto vale `OFFSET`?
2. ¿Por qué hace falta `ORDER BY` para paginar?
3. ¿Por qué el nombre de una columna no puede ir en un `?`? ¿Cómo se resuelve?
4. ¿Qué devuelve `Math.ceil(11 / 5)`?

### Referencias

- [`LIMIT`](https://www.w3schools.com/mysql/mysql_limit.asp) · W3Schools, en inglés
- [`Math.ceil`](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Global_Objects/Math/ceil) · MDN

### Micro-misión R03-N04-P1 · Las primeras dos

```meta
lugar: El mostrador de Perpetua
personajes: Nima, Perpetua
carta: LIMIT | ORDER BY … LIMIT ? trae como mucho esa cantidad · con db.query y números
recompensa: xp 10, oro 10
```

#### Escena
—Deme los **dos** más potentes —pide Nima. Perpetua deja en el piso los otros ciento diez, con un suspiro que suena a alivio.

#### Gheco sugiere
**`LIMIT`** (límite) dice cuántas filas como mucho. Va **al final**, después del orden:

```sql
SELECT gusto FROM panes ORDER BY precio LIMIT ?
```

El número también es un dato, así que va con su hueco. Acá se usa `db.query`, que acepta el hueco en `LIMIT` en todas las versiones de MySQL, y reemplaza los `?` con la misma seguridad. Solo pide que sea un **número**: ya lo convierte el primer renglón, con `Number`.

#### Desafío
Que traiga solo la cantidad que pidieron en `limit`.

#### Pasos
1. Al final de la consulta agregá ` LIMIT ?`.
2. Después de la comilla que cierra, agregá el valor: `, [limite]`.
3. Tocá **Ejecutar**: tienen que ser dos, Luna y Cometa.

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
### Los dos más potentes
GET http://localhost:3000/faroles?limit=2
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles', async (req, res) => {
  const limite = Number(req.query.limit ?? 10);
  const [filas] = await db.query('SELECT modelo, potencia FROM faroles ORDER BY potencia DESC');
  res.json(filas);
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles?limit=2
← 200 OK
[{ "modelo": "Luna", "potencia": 80 }, { "modelo": "Cometa", "potencia": 60 }]
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles', async (req, res) => {
  const limite = Number(req.query.limit ?? 10);
  const [filas] = await db.query('SELECT modelo, potencia FROM faroles ORDER BY potencia DESC LIMIT ?', [limite]);
  res.json(filas);
});

app.listen(3000);
```

#### Al superarla
Dos fichas sobre el mostrador. Caben en una mano. Perpetua, agradecida, le convida a Nima una hoja de lechuga de su propio cajoncito.

#### Imagen
- Una montaña de fichas en el piso y solo dos sobre el mostrador, brillantes.
- Perpetua le ofrece a Nima una hoja de lechuga que saca de un cajoncito del caparazón.

### Micro-misión R03-N04-P2 · Dar vuelta la página

```meta
lugar: El mostrador de Perpetua
personajes: Nima, Rulo
criatura: ogro
carta: OFFSET | saltea filas · (pagina - 1) * limite · página 1 saltea 0 · página 2 saltea las de la 1
recompensa: xp 10, oro 10
```

#### Escena
Rulo pide la página 2 y le dan la 1. Pide la 3 y le dan la 1. —Este libro tiene **una sola hoja** —concluye.

#### Gheco sugiere
**`OFFSET`** (desplazamiento) dice cuántas filas se saltean antes de empezar. Va después de `LIMIT`:

```sql
SELECT gusto FROM panes ORDER BY id LIMIT 10 OFFSET 20
```

¿Cuántas hay que saltear? Todas las de las páginas anteriores:

| Página | De a 2 | Saltea |
|---|---|---|
| 1 | (1 - 1) × 2 | 0 |
| 2 | (2 - 1) × 2 | 2 |
| 3 | (3 - 1) × 2 | 4 |

En JavaScript, multiplicar es `*`.

#### Desafío
Calculá cuántas saltear y agregá el `OFFSET`.

#### Pasos
1. Cambiá `const saltear = 0;` por `const saltear = (pagina - 1) * limite;`.
2. Al final de la consulta agregá ` OFFSET ?`.
3. En la lista, sumá el valor: `[limite, saltear]`.
4. Tocá **Ejecutar**: cada página trae otros.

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
### La 1
GET http://localhost:3000/faroles?page=1

### La 2
GET http://localhost:3000/faroles?page=2

### La 3
GET http://localhost:3000/faroles?page=3
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles', async (req, res) => {
  const limite = 2;
  const pagina = Number(req.query.page ?? 1);
  const saltear = 0;
  const [filas] = await db.query('SELECT id, modelo FROM faroles ORDER BY id LIMIT ?', [limite]);
  res.json(filas);
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles?page=1
← 200 OK
[{ "id": 1, "modelo": "Gota" }, { "id": 2, "modelo": "Cometa" }]

→ GET /faroles?page=2
← 200 OK
[{ "id": 3, "modelo": "Brasa" }, { "id": 4, "modelo": "Luna" }]

→ GET /faroles?page=3
← 200 OK
[{ "id": 5, "modelo": "Grillo" }]
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles', async (req, res) => {
  const limite = 2;
  const pagina = Number(req.query.page ?? 1);
  const saltear = (pagina - 1) * limite;
  const [filas] = await db.query('SELECT id, modelo FROM faroles ORDER BY id LIMIT ? OFFSET ?', [limite, saltear]);
  res.json(filas);
});

app.listen(3000);
```

#### Al superarla
Rulo pasa la hoja, y la otra, y la última, que tiene un farol solo. Vuelve a la primera. Todavía están los mismos dos. Le parece un truco buenísimo.

#### Imagen
- Rulo, sentado en el piso, pasa las páginas de un libro enorme de hierro con fichas de faroles.
- Un ogro le sostiene el libro.

### Micro-misión R03-N04-P3 · ¿Cuántas faltan?

```meta
lugar: El mostrador de Perpetua
personajes: Nima, Perpetua, Rulo
carta: El total y las páginas | SELECT COUNT(*) · Math.ceil(total / limite) redondea para arriba
recompensa: xp 15, monedas 3
```

#### Escena
—¿Falta mucho? —pregunta Rulo, por la mitad. —Depende —dice Perpetua. —¿De qué? —De que alguien le diga **cuántas son**.

#### Gheco sugiere
La página web que muestra la lista necesita saber si hay un botón «Siguiente». Para eso, junto con las filas se manda el **total** y la cantidad de **páginas**.

Con 5 faroles de a 2 hacen falta 3 páginas, aunque 5 / 2 sea 2,5: la última va medio vacía, pero va. **`Math.ceil`** (*ceil*, techo) redondea siempre para arriba.

```javascript
Math.ceil(7 / 3)   // 3
```

El total ya está contado en la variable `total`.

#### Desafío
Agregá `paginas` a la respuesta.

#### Pasos
1. Abajo del `COUNT`, escribí `const paginas = Math.ceil(total / limite);`.
2. En la respuesta, sumá `paginas`: `res.json({ faroles, pagina, total, paginas });`.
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
### La última
GET http://localhost:3000/faroles?page=3
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles', async (req, res) => {
  const limite = 2;
  const pagina = Number(req.query.page ?? 1);
  const [faroles] = await db.query(
    'SELECT id, modelo FROM faroles ORDER BY id LIMIT ? OFFSET ?',
    [limite, (pagina - 1) * limite],
  );
  const [cuenta] = await db.query('SELECT COUNT(*) AS total FROM faroles');
  const total = cuenta[0].total;
  res.json({ faroles, pagina, total });
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles?page=3
← 200 OK
{ "faroles": [{ "id": 5, "modelo": "Grillo" }], "pagina": 3, "total": 5, "paginas": 3 }
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles', async (req, res) => {
  const limite = 2;
  const pagina = Number(req.query.page ?? 1);
  const [faroles] = await db.query(
    'SELECT id, modelo FROM faroles ORDER BY id LIMIT ? OFFSET ?',
    [limite, (pagina - 1) * limite],
  );
  const [cuenta] = await db.query('SELECT COUNT(*) AS total FROM faroles');
  const total = cuenta[0].total;
  const paginas = Math.ceil(total / limite);
  res.json({ faroles, pagina, total, paginas });
});

app.listen(3000);
```

#### Al superarla
—Tres de tres —lee Rulo, y cierra el libro con cuidado—. Me gustan los libros que avisan.

#### Imagen
- El mismo libro de hierro, con tres señaladores de colores; el último, arriba.
- Rulo lo abraza; Perpetua, dormida de pie.

### Micro-misión R03-N04-P4 · Puede venir o puede no venir

```meta
lugar: El mostrador de Perpetua
personajes: Nima, Perpetua, Gheco
criatura: goblin
carta: Filtros opcionales | dos listas: condiciones (con ?) y valores · condiciones.join(' AND ')
recompensa: xp 15, monedas 3
```

#### Escena
Uno pide por calle. Otro, por potencia. Otro, por las dos cosas. Otro, por ninguna. Perpetua tiene cuatro fichas impresas y mira la imprenta con desconfianza. —¿Y si mañana inventan **otro** filtro?

#### Gheco sugiere
En lugar de una consulta para cada caso, se arma **de a partes**, con dos listas. En `condiciones` va el pedazo de SQL, con su hueco. En `valores`, el dato:

```javascript
if (gusto) {
  condiciones.push('gusto = ?');
  valores.push(gusto);
}
```

**`push`** agrega al final. Después, **`join(' AND ')`** une las condiciones con un «y» en el medio. Si no hay ninguna, no se escribe `WHERE`.

La inyección no entra: lo que se pega es tu texto, y lo que mandaron va en `valores`.

#### Desafío
Agregá el segundo filtro: `minima`, la potencia mínima.

#### Pasos
1. Donde está el comentario: `if (minima !== undefined) {`.
2. Adentro: `condiciones.push('potencia >= ?');`.
3. Y `valores.push(Number(minima));`. Cerrá la llave.
4. Tocá **Ejecutar**: los tres pedidos usan la misma ruta.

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
### Los dos filtros
GET http://localhost:3000/faroles?calle=sur&minima=50

### Solo la potencia
GET http://localhost:3000/faroles?minima=50

### Ninguno
GET http://localhost:3000/faroles
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles', async (req, res) => {
  const { calle, minima } = req.query;
  const condiciones = [];
  const valores = [];

  if (calle) {
    condiciones.push('calle = ?');
    valores.push(calle);
  }
  // Si vino la mínima: potencia >= ?

  const donde = condiciones.length ? ' WHERE ' + condiciones.join(' AND ') : '';
  const [filas] = await db.execute(`SELECT modelo, potencia FROM faroles${donde} ORDER BY id`, valores);
  res.json(filas);
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles?calle=sur&minima=50
← 200 OK
[{ "modelo": "Cometa", "potencia": 60 }]

→ GET /faroles?minima=50
← 200 OK
[{ "modelo": "Cometa", "potencia": 60 }, { "modelo": "Luna", "potencia": 80 }]

→ GET /faroles
← 200 OK
[
  { "modelo": "Gota", "potencia": 40 },
  { "modelo": "Cometa", "potencia": 60 },
  { "modelo": "Brasa", "potencia": 0 },
  { "modelo": "Luna", "potencia": 80 },
  { "modelo": "Grillo", "potencia": 25 }
]
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles', async (req, res) => {
  const { calle, minima } = req.query;
  const condiciones = [];
  const valores = [];

  if (calle) {
    condiciones.push('calle = ?');
    valores.push(calle);
  }
  if (minima !== undefined) {
    condiciones.push('potencia >= ?');
    valores.push(Number(minima));
  }

  const donde = condiciones.length ? ' WHERE ' + condiciones.join(' AND ') : '';
  const [filas] = await db.execute(`SELECT modelo, potencia FROM faroles${donde} ORDER BY id`, valores);
  res.json(filas);
});

app.listen(3000);
```

#### Al superarla
Perpetua tira las cuatro fichas impresas y se queda con una sola, de piezas que se encajan. —Esto —dice, probándola— me va a durar **trescientos años**.

#### Imagen
- Una ficha armada con piezas encastrables de colores, como un rompecabezas, sobre el mostrador.
- Perpetua encaja una pieza con la pata; Nima y Gheco miran.

### Micro-misión R03-N04-P5 · El orden que eligen ellos

```meta
lugar: El mostrador de Perpetua
personajes: Nima, Telma, El Falsario
criatura: troll
carta: Ordenar sin inyección | el nombre de una columna no va en ? · se elige de una lista propia con includes · si no está: 400
recompensa: xp 15, monedas 4
```

#### Escena
Un papelito pide ordenar por «potencia». El siguiente, por «modelo». El tercero está escrito en violeta, y la palabra por la que quiere ordenar **tiene un paréntesis**.

#### Gheco sugiere
La columna por la que quieren ordenar viene en la query, como `sort` (*sort*, ordenar). El nombre de una columna no es un valor: no puede ir en un `?`. Y pegar en la consulta lo que mandaron es otra inyección, aunque no haya comillas.

La salida es una **lista propia** con las columnas permitidas. **`includes`** dice si algo está en la lista:

```javascript
if (!GUSTOS.includes(gusto)) return res.status(400).json({ error: 'Ese no hay' });
```

Si no está, 400. Si está, es una palabra que escribiste vos, y entonces sí se puede pegar.

#### Desafío
Antes de consultar, rechazá con 400 (`No se puede ordenar por eso`) todo lo que no esté en `COLUMNAS`.

#### Pasos
1. Tocá **Ejecutar**: el segundo pedido llega hasta la base, y da 500.
2. Donde está el comentario: `if (!COLUMNAS.includes(sort)) return res.status(400).json({ error: 'No se puede ordenar por eso' });`.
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
### Por potencia
GET http://localhost:3000/faroles?sort=potencia

### El Falsario
GET http://localhost:3000/faroles?sort=(SELECT%20clave%20FROM%20usuarios)
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
const COLUMNAS = ['id', 'modelo', 'potencia'];

app.get('/faroles', async (req, res) => {
  const { sort = 'id' } = req.query;
  // Si no está en la lista: 400
  const [filas] = await db.query(`SELECT modelo, potencia FROM faroles ORDER BY ${sort}`);
  res.json(filas);
});

app.use((err, req, res, next) => {
  console.log(`[interno] ${err.code}`);
  res.status(500).json({ error: 'Error en el servidor' });
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles?sort=potencia
← 200 OK
[
  { "modelo": "Brasa", "potencia": 0 },
  { "modelo": "Grillo", "potencia": 25 },
  { "modelo": "Gota", "potencia": 40 },
  { "modelo": "Cometa", "potencia": 60 },
  { "modelo": "Luna", "potencia": 80 }
]

→ GET /faroles?sort=(SELECT%20clave%20FROM%20usuarios)
← 400 Bad Request
{ "error": "No se puede ordenar por eso" }
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
const COLUMNAS = ['id', 'modelo', 'potencia'];

app.get('/faroles', async (req, res) => {
  const { sort = 'id' } = req.query;
  if (!COLUMNAS.includes(sort)) return res.status(400).json({ error: 'No se puede ordenar por eso' });
  const [filas] = await db.query(`SELECT modelo, potencia FROM faroles ORDER BY ${sort}`);
  res.json(filas);
});

app.use((err, req, res, next) => {
  console.log(`[interno] ${err.code}`);
  res.status(500).json({ error: 'Error en el servidor' });
});

app.listen(3000);
```

#### Al superarla
El papelito violeta vuelve por donde vino. En el dorso, Nima encuentra un dibujo chiquito: una puerta con un número. **`/portal`**.

Telma se lo saca de la mano más rápido de lo necesario. —Basura —dice. Pero no lo tira.

#### Imagen
- Un papelito con un dibujo de tinta violeta: una puerta antigua (sin texto legible).
- Telma lo esconde con un brazo mientras con otro sigue trabajando; Nima la mira.

## R03-N05 · Los hilos: una calle, muchos faroles

```meta
tipo: tema
padre: R03-N04
precio: 10
criatura: esqueleto
temas: sql.joins
usa: sql.modelo, sql.desde-codigo
```

### Crónica

La calle norte cambia de nombre. Ahora se llama Calle del Vidriero. Lucio agarra el lápiz: hay que corregir **cuarenta fichas**, una por una.

—¿Por qué está escrita cuarenta veces? —pregunta Nima.

Perpetua no contesta. Abre un cajón nuevo, chico, y pone adentro **una** ficha: *1, norte*. Después toma cuarenta hilos finitos de cobre y ata cada farol a ese cajón.

—La calle se escribe una vez —dice—. Los faroles guardan **su número**. ¿Cambió de nombre? Se corrige acá. Y tiran todos del mismo hilo.

### Objetivos

- Entender por qué los datos se separan en **tablas relacionadas**.
- Juntarlas con **`JOIN`**.
- Escribir la ruta «los faroles de esta calle».
- Contestar bien cuando la base rechaza una **clave foránea**.
- Contar cuántos tiene cada uno, también los que no tienen: **`LEFT JOIN`**.

### Antes de empezar

- R03-N02 y R03-N03. De R01-N04, las rutas de relaciones.

### Explicación

#### Uno a muchos
Una calle tiene muchos faroles, y un farol está en una calle. En lugar de repetir el nombre, hay dos tablas:

| calles | |
|---|---|
| **id** | nombre |
| 1 | norte |
| 2 | sur |

| faroles | | | |
|---|---|---|---|
| **id** | modelo | potencia | **calle_id** |
| 1 | Gota | 40 | 1 |
| 3 | Brasa | 0 | 1 |

`calle_id` es una **clave foránea**: guarda el `id` de una fila de otra tabla. Va siempre del lado de «los muchos». En la tabla se declara así, y la base no deja que apunte a una calle que no existe:

```sql
FOREIGN KEY (calle_id) REFERENCES calles (id)
```

#### Juntarlas: `JOIN`
```sql
SELECT f.modelo, c.nombre AS calle
FROM faroles f
JOIN calles c ON c.id = f.calle_id
```

- **`JOIN`** (unir) pega a cada farol la fila de su calle. **`ON`** (donde) dice cómo se encuentran.
- `f` y `c` son **apodos** de las tablas, para no escribir el nombre entero.
- `f.modelo` es «la columna `modelo` de los faroles». Hace falta cuando las dos tablas tienen una columna igual, como `id`.
- `AS calle` le cambia el nombre a la columna en el resultado.

#### Los que no tienen pareja: `LEFT JOIN`
`JOIN` trae solo las filas que encontraron pareja. Una calle sin faroles **no aparece**. Con **`LEFT JOIN`** salen todas las de la primera tabla, y lo que falta viene en `NULL` (nada).

```sql
SELECT c.nombre, COUNT(f.id) AS faroles
FROM calles c
LEFT JOIN faroles f ON f.calle_id = c.id
GROUP BY c.id, c.nombre
```

**`GROUP BY`** (agrupar por) junta las filas de cada calle en un solo renglón, y `COUNT(f.id)` cuenta las de cada grupo. Cuenta `f.id` y no `*`, porque en una calle vacía `f.id` es `NULL`, y `NULL` no se cuenta: da 0.

#### En la API
Los faroles de la calle 2: `GET /calles/2/faroles`. Dos casos que se confunden:

| | Se contesta |
|---|---|
| la calle existe y no tiene faroles | 200 y `[]` |
| la calle **no existe** | 404 |

Para distinguirlos hay que preguntar primero por la calle.

#### Lo que la base no deja hacer
| `err.code` | Qué pasó | Código |
|---|---|---|
| `ER_NO_REFERENCED_ROW_2` | guardar un farol en una calle que no existe | 400 |
| `ER_ROW_IS_REFERENCED_2` | borrar una calle que tiene faroles | 409 |

### Código de ejemplo

`index.js`

```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

// Cada farol, con el nombre de su calle
app.get('/faroles', async (req, res) => {
  const [filas] = await db.query(`
    SELECT f.id, f.modelo, c.nombre AS calle
    FROM faroles f
    JOIN calles c ON c.id = f.calle_id
    ORDER BY f.id`);
  res.json(filas);
});

// Los faroles de una calle
app.get('/calles/:calleId/faroles', async (req, res) => {
  const { calleId } = req.params;
  const [calles] = await db.execute('SELECT id FROM calles WHERE id = ?', [calleId]);
  if (calles.length === 0) return res.status(404).json({ error: 'No existe esa calle' });
  const [filas] = await db.execute('SELECT id, modelo FROM faroles WHERE calle_id = ?', [calleId]);
  res.json(filas);
});

app.listen(3000);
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

CREATE TABLE calles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL UNIQUE
);
CREATE TABLE faroles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  modelo VARCHAR(45) NOT NULL,
  potencia INT NOT NULL DEFAULT 0,
  calle_id INT NOT NULL,
  FOREIGN KEY (calle_id) REFERENCES calles (id)
);

INSERT INTO calles (nombre) VALUES ('norte'), ('sur'), ('este'), ('oeste');
INSERT INTO faroles (modelo, potencia, calle_id) VALUES
  ('Gota', 40, 1), ('Cometa', 60, 2), ('Brasa', 0, 1), ('Luna', 80, 3), ('Grillo', 25, 2);
```

`pedidos.http`

```http
### Todos, con su calle
GET http://localhost:3000/faroles

### Los del sur
GET http://localhost:3000/calles/2/faroles

### La del oeste existe, pero está vacía
GET http://localhost:3000/calles/4/faroles

### Esa calle no existe
GET http://localhost:3000/calles/99/faroles
```

### Salida esperada

```
→ GET /faroles
← 200 OK
[
  { "id": 1, "modelo": "Gota", "calle": "norte" },
  { "id": 2, "modelo": "Cometa", "calle": "sur" },
  { "id": 3, "modelo": "Brasa", "calle": "norte" },
  { "id": 4, "modelo": "Luna", "calle": "este" },
  { "id": 5, "modelo": "Grillo", "calle": "sur" }
]

→ GET /calles/2/faroles
← 200 OK
[{ "id": 2, "modelo": "Cometa" }, { "id": 5, "modelo": "Grillo" }]

→ GET /calles/4/faroles
← 200 OK
[]

→ GET /calles/99/faroles
← 404 Not Found
{ "error": "No existe esa calle" }
```

### ¿Para qué sirve?

Casi toda base de datos real es esto: pedidos de un cliente, notas de un alumno, comentarios de una foto. Guardar cada cosa **una sola vez** y unirla con un número es la idea más útil de todo SQL.

### Errores habituales

**Esqueleto: `Column 'id' in SELECT is ambiguous`.** Las dos tablas tienen `id`, y no sabe cuál querés. Escribí `f.id` o `c.id`.

**Ogro: un `JOIN` sin `ON`.** Junta cada farol con **todas** las calles: cinco faroles por cuatro calles, veinte filas.

**Ogro: las calles vacías no salen.** Es `LEFT JOIN`, no `JOIN`.

**Goblin: `COUNT(*)` con `LEFT JOIN`.** Una calle vacía da 1 en lugar de 0. Contá una columna de la otra tabla: `COUNT(f.id)`.

**Orco: `Cannot add or update a child row`.** La clave foránea apunta a algo que no existe.

### Prueba del sello

1. ¿En qué tabla va la clave foránea: en `calles` o en `faroles`? ¿Por qué?
2. ¿Qué diferencia hay entre `JOIN` y `LEFT JOIN`?
3. ¿Qué contestás si la calle existe y no tiene faroles? ¿Y si no existe?
4. ¿Qué código va si quieren borrar una calle que tiene faroles?

### Referencias

- [`JOIN`](https://www.w3schools.com/sql/sql_join.asp) · W3Schools, en inglés, con dibujos
- [Claves foráneas](https://www.w3schools.com/sql/sql_foreignkey.asp) · W3Schools, en inglés

### Micro-misión R03-N05-P1 · Tirar del hilo

```meta
lugar: El cajón de las calles
personajes: Nima, Perpetua
carta: JOIN | FROM faroles f JOIN calles c ON c.id = f.calle_id · f.modelo, c.nombre AS calle
recompensa: xp 10, oro 10
```

#### Escena
La ficha de Gota ya no dice «norte». Dice **1**. Nima la da vuelta, por si atrás dice algo más. —Tire del hilo —le recuerda Perpetua.

#### Gheco sugiere
Ahora hay dos tablas. Cada farol guarda `calle_id`, el número de su calle. Para ver el nombre hay que **unirlas** con **`JOIN`**:

```sql
SELECT p.gusto, h.nombre AS horno
FROM panes p
JOIN hornos h ON h.id = p.horno_id
```

`p` y `h` son apodos de las tablas: se escriben después del nombre. **`ON`** dice cómo se encuentran: «el `id` del horno es igual al `horno_id` del pan». Y `AS horno` le pone ese nombre a la columna en la respuesta.

#### Desafío
Traé el `modelo` de cada farol con el nombre de su calle, llamado `calle`.

#### Pasos
1. Cambiá `f.calle_id` por `c.nombre AS calle`.
2. Abajo de `FROM faroles f`, agregá un renglón: `JOIN calles c ON c.id = f.calle_id`.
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

CREATE TABLE calles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL UNIQUE
);
CREATE TABLE faroles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  modelo VARCHAR(45) NOT NULL,
  potencia INT NOT NULL DEFAULT 0,
  calle_id INT NOT NULL,
  FOREIGN KEY (calle_id) REFERENCES calles (id)
);

INSERT INTO calles (nombre) VALUES ('norte'), ('sur'), ('este'), ('oeste');
INSERT INTO faroles (modelo, potencia, calle_id) VALUES
  ('Gota', 40, 1), ('Cometa', 60, 2), ('Brasa', 0, 1), ('Luna', 80, 3), ('Grillo', 25, 2);
```

#### Pedidos
```http
### Cada uno con su calle
GET http://localhost:3000/faroles
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles', async (req, res) => {
  const [filas] = await db.query(`
    SELECT f.modelo, f.calle_id
    FROM faroles f
    ORDER BY f.id`);
  res.json(filas);
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles
← 200 OK
[
  { "modelo": "Gota", "calle": "norte" },
  { "modelo": "Cometa", "calle": "sur" },
  { "modelo": "Brasa", "calle": "norte" },
  { "modelo": "Luna", "calle": "este" },
  { "modelo": "Grillo", "calle": "sur" }
]
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/faroles', async (req, res) => {
  const [filas] = await db.query(`
    SELECT f.modelo, c.nombre AS calle
    FROM faroles f
    JOIN calles c ON c.id = f.calle_id
    ORDER BY f.id`);
  res.json(filas);
});

app.listen(3000);
```

#### Al superarla
El hilo se tensa, y del otro lado alguien tira. En la bandeja aparecen las dos fichas, juntas. Lucio guarda el lápiz: no hay cuarenta nada que corregir.

#### Imagen
- Hilos finos de cobre que salen de muchas fichas de faroles y llegan a un cajoncito solo.
- Nima tira de uno con dos dedos; Perpetua asiente.

### Micro-misión R03-N05-P2 · Vacía no es lo mismo que nada

```meta
lugar: El cajón de las calles
personajes: Nima, Lucio
criatura: esqueleto
carta: Los de una calle | WHERE calle_id = ? · la calle existe y está vacía: 200 y [] · la calle no existe: 404
recompensa: xp 10, oro 10
```

#### Escena
—¿Y los del oeste? —pregunta Lucio. El cajón del oeste está, pero adentro no hay nada. —¿Y los de la calle 99? —Esa —dice Nima— **ni cajón tiene**.

#### Gheco sugiere
«Los faroles de la calle 4» se pide así: `GET /calles/4/faroles`. Con `WHERE calle_id = ?` alcanza para traerlos.

Pero una lista vacía puede querer decir dos cosas distintas: que la calle no tiene faroles, o que **no hay tal calle**. La primera es una buena respuesta (200 y `[]`); la segunda, un **404**.

Para saberlo, primero se busca la calle. `calles` es la lista que volvió: si su largo es 0, no existe.

#### Desafío
Si la calle no existe, contestá 404 con `No existe esa calle`.

#### Pasos
1. Tocá **Ejecutar**: la 4 y la 99 contestan igual, y no son lo mismo.
2. Donde está el comentario: `const [calles] = await db.execute('SELECT id FROM calles WHERE id = ?', [calleId]);`.
3. Abajo: `if (calles.length === 0) return res.status(404).json({ error: 'No existe esa calle' });`.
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

CREATE TABLE calles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL UNIQUE
);
CREATE TABLE faroles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  modelo VARCHAR(45) NOT NULL,
  potencia INT NOT NULL DEFAULT 0,
  calle_id INT NOT NULL,
  FOREIGN KEY (calle_id) REFERENCES calles (id)
);

INSERT INTO calles (nombre) VALUES ('norte'), ('sur'), ('este'), ('oeste');
INSERT INTO faroles (modelo, potencia, calle_id) VALUES
  ('Gota', 40, 1), ('Cometa', 60, 2), ('Brasa', 0, 1), ('Luna', 80, 3), ('Grillo', 25, 2);
```

#### Pedidos
```http
### Los del sur
GET http://localhost:3000/calles/2/faroles

### El oeste, vacío
GET http://localhost:3000/calles/4/faroles

### Una que no existe
GET http://localhost:3000/calles/99/faroles
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/calles/:calleId/faroles', async (req, res) => {
  const { calleId } = req.params;
  // ¿Existe la calle? Si no, 404
  const [faroles] = await db.execute('SELECT modelo FROM faroles WHERE calle_id = ? ORDER BY id', [calleId]);
  res.json(faroles);
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /calles/2/faroles
← 200 OK
[{ "modelo": "Cometa" }, { "modelo": "Grillo" }]

→ GET /calles/4/faroles
← 200 OK
[]

→ GET /calles/99/faroles
← 404 Not Found
{ "error": "No existe esa calle" }
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/calles/:calleId/faroles', async (req, res) => {
  const { calleId } = req.params;
  const [calles] = await db.execute('SELECT id FROM calles WHERE id = ?', [calleId]);
  if (calles.length === 0) return res.status(404).json({ error: 'No existe esa calle' });
  const [faroles] = await db.execute('SELECT modelo FROM faroles WHERE calle_id = ? ORDER BY id', [calleId]);
  res.json(faroles);
});

app.listen(3000);
```

#### Al superarla
Lucio se queda frente al cajón del oeste, vacío. —Acá van a ir —dice, y golpea la madera con los nudillos, dos veces, como quien llama a una puerta.

#### Imagen
- Tres cajones: uno con dos fichas brillantes, uno vacío pero limpio y, en lugar del tercero, la pared de hierro con un esqueleto de cable pintado.
- Lucio apoya la mano en el vacío.

### Micro-misión R03-N05-P3 · Una calle que nadie construyó

```meta
lugar: La mesa de las fichas
personajes: Nima, Perpetua, El Contestador
criatura: esqueleto
carta: La clave foránea | err.code === 'ER_NO_REFERENCED_ROW_2' → la calle no existe → 400
recompensa: xp 15, monedas 3
```

#### Escena
Alguien quiere colgar un farol en la calle **77**. Perpetua ata el hilo, busca dónde va la otra punta y se queda con el hilo en la pata. No hay dónde atarlo.

#### Gheco sugiere
`calle_id` es una **clave foránea**: tiene que ser el `id` de una calle que exista. Lo controla la base. Si no existe, la consulta falla con el código **`ER_NO_REFERENCED_ROW_2`**: «no está la fila a la que apunta».

¿De quién es el error? De quien mandó una calle inventada. Entonces va un **400**, con un mensaje que lo ayude.

#### Desafío
En el manejador, contestá 400 con `Esa calle no existe`.

#### Pasos
1. Tocá **Ejecutar**: el segundo da 500.
2. Como primer renglón del manejador: `if (err.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ error: 'Esa calle no existe' });`.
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

CREATE TABLE calles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL UNIQUE
);
CREATE TABLE faroles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  modelo VARCHAR(45) NOT NULL,
  potencia INT NOT NULL DEFAULT 0,
  calle_id INT NOT NULL,
  FOREIGN KEY (calle_id) REFERENCES calles (id)
);

INSERT INTO calles (nombre) VALUES ('norte'), ('sur'), ('este'), ('oeste');
INSERT INTO faroles (modelo, potencia, calle_id) VALUES
  ('Gota', 40, 1), ('Cometa', 60, 2), ('Brasa', 0, 1), ('Luna', 80, 3), ('Grillo', 25, 2);
```

#### Pedidos
```http
### En el oeste, por fin
POST http://localhost:3000/faroles
Content-Type: application/json

{ "modelo": "Duna", "calleId": 4 }

### En una calle inventada
POST http://localhost:3000/faroles
Content-Type: application/json

{ "modelo": "Niebla", "calleId": 77 }
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/faroles', async (req, res) => {
  const { modelo, calleId } = req.body;
  const [r] = await db.execute('INSERT INTO faroles (modelo, calle_id) VALUES (?, ?)', [modelo, calleId]);
  res.status(201).json({ id: r.insertId, modelo, calleId });
});

app.use((err, req, res, next) => {
  res.status(500).json({ error: 'Error en el servidor' });
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /faroles
← 201 Created
{ "id": 6, "modelo": "Duna", "calleId": 4 }

→ POST /faroles
← 400 Bad Request
{ "error": "Esa calle no existe" }
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/faroles', async (req, res) => {
  const { modelo, calleId } = req.body;
  const [r] = await db.execute('INSERT INTO faroles (modelo, calle_id) VALUES (?, ?)', [modelo, calleId]);
  res.status(201).json({ id: r.insertId, modelo, calleId });
});

app.use((err, req, res, next) => {
  if (err.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ error: 'Esa calle no existe' });
  res.status(500).json({ error: 'Error en el servidor' });
});

app.listen(3000);
```

#### Al superarla
Duna queda atado a la calle oeste: el primero en muchos años. El cajón ya no está vacío. Perpetua hace un nudo doble, por las dudas, y otro más, porque sí.

#### Imagen
- Perpetua sostiene un hilo de cobre que cuelga en el vacío, sin dónde atarlo.
- Al lado, otro hilo recién atado a un cajón que se ilumina.

### Micro-misión R03-N05-P4 · El censo

```meta
lugar: El cajón de las calles
personajes: Nima, Rulo, Perpetua
criatura: goblin
carta: LEFT JOIN y GROUP BY | salen todas las calles, también las vacías · COUNT(f.id) da 0 · GROUP BY c.id, c.nombre
recompensa: xp 15, monedas 3
```

#### Escena
—¿Cuántos hay en cada calle? —pregunta Rulo, con un cuaderno. Le dictan tres. —Las calles son **cuatro** —protesta—. Yo barrí las cuatro.

#### Gheco sugiere
Para contar por calle, **`GROUP BY`** (agrupar por) junta las filas de cada una en un solo renglón, y `COUNT(f.id)` dice cuántas juntó.

Falta la del oeste: `JOIN` trae solo las que tienen pareja, y esa calle no tiene faroles. Con **`LEFT JOIN`** salen **todas** las de la tabla de la izquierda (la que está en `FROM`), tengan pareja o no.

#### Desafío
Hacé que salgan las cuatro calles.

#### Pasos
1. Tocá **Ejecutar**: son tres.
2. Cambiá `JOIN` por `LEFT JOIN`.
3. Tocá **Ejecutar**: el oeste aparece con 0.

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

CREATE TABLE calles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL UNIQUE
);
CREATE TABLE faroles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  modelo VARCHAR(45) NOT NULL,
  potencia INT NOT NULL DEFAULT 0,
  calle_id INT NOT NULL,
  FOREIGN KEY (calle_id) REFERENCES calles (id)
);

INSERT INTO calles (nombre) VALUES ('norte'), ('sur'), ('este'), ('oeste');
INSERT INTO faroles (modelo, potencia, calle_id) VALUES
  ('Gota', 40, 1), ('Cometa', 60, 2), ('Brasa', 0, 1), ('Luna', 80, 3), ('Grillo', 25, 2);
```

#### Pedidos
```http
### Cuántos por calle
GET http://localhost:3000/calles
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/calles', async (req, res) => {
  const [filas] = await db.query(`
    SELECT c.nombre, COUNT(f.id) AS faroles
    FROM calles c
    JOIN faroles f ON f.calle_id = c.id
    GROUP BY c.id, c.nombre
    ORDER BY c.id`);
  res.json(filas);
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /calles
← 200 OK
[
  { "nombre": "norte", "faroles": 2 },
  { "nombre": "sur", "faroles": 2 },
  { "nombre": "este", "faroles": 1 },
  { "nombre": "oeste", "faroles": 0 }
]
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/calles', async (req, res) => {
  const [filas] = await db.query(`
    SELECT c.nombre, COUNT(f.id) AS faroles
    FROM calles c
    LEFT JOIN faroles f ON f.calle_id = c.id
    GROUP BY c.id, c.nombre
    ORDER BY c.id`);
  res.json(filas);
});

app.listen(3000);
```

#### Al superarla
—Oeste: cero —anota Rulo, y subraya el cero dos veces—. Cero también es un número. Lo aprendió en el tren.

#### Imagen
- Rulo con un cuaderno hace un censo frente a cuatro cajones; en el cuarto, un cero brillante.
- Un goblin intenta tapar el cuarto cajón con una manta.

### Micro-misión R03-N05-P5 · La calle que sostiene

```meta
lugar: El cajón de las calles
personajes: Nima, Perpetua, Telma
criatura: orco
carta: Borrar con hilos atados | err.code === 'ER_ROW_IS_REFERENCED_2' → tiene faroles → 409
recompensa: xp 15, monedas 4
```

#### Escena
Llega un pedido: **borrar la calle sur**. Un orco ya la está descolgando. Perpetua pone una pata encima del cajón, y con la otra le muestra los hilos, tirantes, vibrando.

#### Gheco sugiere
Si se borrara la calle sur, Cometa y Grillo quedarían apuntando a nada. La base no lo permite: la consulta falla con **`ER_ROW_IS_REFERENCED_2`**, «hay filas que la usan».

No es un pedido mal escrito: choca con cómo están las cosas ahora. Para eso está el **409** (*Conflict*). El mensaje tiene que decir **por qué** no se pudo.

#### Desafío
En el manejador, contestá 409 con `Esa calle tiene faroles`.

#### Pasos
1. Tocá **Ejecutar**: borrar la 2 da 500.
2. Como primer renglón del manejador: `if (err.code === 'ER_ROW_IS_REFERENCED_2') return res.status(409).json({ error: 'Esa calle tiene faroles' });`.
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

CREATE TABLE calles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL UNIQUE
);
CREATE TABLE faroles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  modelo VARCHAR(45) NOT NULL,
  potencia INT NOT NULL DEFAULT 0,
  calle_id INT NOT NULL,
  FOREIGN KEY (calle_id) REFERENCES calles (id)
);

INSERT INTO calles (nombre) VALUES ('norte'), ('sur'), ('este'), ('oeste');
INSERT INTO faroles (modelo, potencia, calle_id) VALUES
  ('Gota', 40, 1), ('Cometa', 60, 2), ('Brasa', 0, 1), ('Luna', 80, 3), ('Grillo', 25, 2);
```

#### Pedidos
```http
### Una vacía
DELETE http://localhost:3000/calles/4

### Una con faroles
DELETE http://localhost:3000/calles/2
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.delete('/calles/:id', async (req, res) => {
  const [r] = await db.execute('DELETE FROM calles WHERE id = ?', [req.params.id]);
  if (r.affectedRows === 0) return res.status(404).json({ error: 'No existe esa calle' });
  res.status(204).end();
});

app.use((err, req, res, next) => {
  res.status(500).json({ error: 'Error en el servidor' });
});

app.listen(3000);
```

#### Salida esperada
```
→ DELETE /calles/4
← 204 No Content

→ DELETE /calles/2
← 409 Conflict
{ "error": "Esa calle tiene faroles" }
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.delete('/calles/:id', async (req, res) => {
  const [r] = await db.execute('DELETE FROM calles WHERE id = ?', [req.params.id]);
  if (r.affectedRows === 0) return res.status(404).json({ error: 'No existe esa calle' });
  res.status(204).end();
});

app.use((err, req, res, next) => {
  if (err.code === 'ER_ROW_IS_REFERENCED_2') return res.status(409).json({ error: 'Esa calle tiene faroles' });
  res.status(500).json({ error: 'Error en el servidor' });
});

app.listen(3000);
```

#### Al superarla
El orco suelta el cajón. Los hilos dejan de vibrar. —Antes de sacar algo —le dice Telma, no sin ternura—, fijate **quién está colgado de ahí**.

#### Imagen
- Un orco intenta arrancar un cajón; decenas de hilos de cobre tirantes lo sostienen.
- Perpetua, con una pata encima; Telma, del otro lado, sujeta los hilos con varios brazos.

## R03-N06 · El fichero del medio: muchos a muchos

```meta
tipo: tema
padre: R03-N05
precio: 10
criatura: troll
temas: sql.modelo
usa: sql.joins, web.api-rest
```

### Crónica

Doña Mirta vende pan en la calle norte, a la tarde, y en la sur, a la noche. Bruno trabaja en la sur. En la sur están los dos.

Perpetua mira sus hilos. Si ata la calle al puestero, no puede atar al otro. Si ata el puestero a la calle, Mirta se queda con una sola. Los hilos se enredan. Un troll ayuda, o sea, los enreda más.

La tortuga suspira y saca de su caparazón un fichero diminuto. Lo pone **en el medio**. —Una fichita por cada par —dice—. *Mirta, norte, tarde.* *Mirta, sur, noche.* *Bruno, sur, noche.*

Corta los hilos enredados y ata los nuevos. Todo queda derecho.

—Y de este fichero —agrega, en voz baja—, arriba **nadie tiene por qué saber**.

### Objetivos

- Reconocer una relación de **muchos a muchos**.
- Entender la **tabla intermedia** y su clave de dos columnas.
- Consultarla desde los dos lados.
- Agregar, cambiar y sacar una relación, con rutas que **no la nombran**.

### Antes de empezar

- R03-N05 (claves foráneas y `JOIN`) y R01-N04 (la tabla intermedia no va en la ruta).

### Explicación

#### Cuándo es muchos a muchos
Un puestero trabaja en **muchas** calles, y una calle tiene **muchos** puesteros. Con una sola clave foránea no alcanza. Hace falta una **tabla intermedia**, con una fila por cada par:

| puesteros_calles | | |
|---|---|---|
| **puestero_id** | **calle_id** | turno |
| 1 (Mirta) | 1 (norte) | tarde |
| 1 (Mirta) | 2 (sur) | noche |
| 2 (Bruno) | 2 (sur) | noche |

```sql
CREATE TABLE puesteros_calles (
  puestero_id INT NOT NULL,
  calle_id INT NOT NULL,
  turno VARCHAR(10) NOT NULL DEFAULT 'noche',
  PRIMARY KEY (puestero_id, calle_id),
  FOREIGN KEY (puestero_id) REFERENCES puesteros (id),
  FOREIGN KEY (calle_id) REFERENCES calles (id)
);
```

- La **clave primaria son las dos columnas juntas**: el mismo par no se puede repetir.
- **`turno` vive acá.** No es un dato de Mirta (tiene dos) ni de la calle (tiene varios). Es **del par**.

#### Consultar desde los dos lados
Se empieza por la tabla del medio y se une la que falta:

```sql
-- las calles de un puestero
SELECT c.nombre, pc.turno
FROM puesteros_calles pc
JOIN calles c ON c.id = pc.calle_id
WHERE pc.puestero_id = ?
```

Para los puesteros de una calle es lo mismo, dado vuelta: se une `puesteros` y se filtra por `pc.calle_id`.

#### Las rutas
| Quiero… | Ruta |
|---|---|
| las calles de un puestero | `GET /puesteros/1/calles` |
| los puesteros de una calle | `GET /calles/2/puesteros` |
| sumarlo a una calle | `POST /puesteros/1/calles` con `{ "calleId": 3 }` |
| cambiarle el turno ahí | `PUT /puesteros/1/calles/2` |
| sacarlo de esa calle | `DELETE /puesteros/1/calles/2` |

`puesteros_calles` **no aparece nunca**. Es un asunto de la base. Y el `DELETE` del final borra **la relación**: ni a Mirta ni a la calle les pasa nada.

### Código de ejemplo

`index.js`

```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.get('/puesteros/:puesteroId/calles', async (req, res) => {
  const [filas] = await db.execute(`
    SELECT c.id, c.nombre, pc.turno
    FROM puesteros_calles pc
    JOIN calles c ON c.id = pc.calle_id
    WHERE pc.puestero_id = ?
    ORDER BY c.nombre`, [req.params.puesteroId]);
  res.json(filas);
});

app.post('/puesteros/:puesteroId/calles', async (req, res) => {
  const puesteroId = Number(req.params.puesteroId);
  const { calleId, turno = 'noche' } = req.body;
  await db.execute(
    'INSERT INTO puesteros_calles (puestero_id, calle_id, turno) VALUES (?, ?, ?)',
    [puesteroId, calleId, turno],
  );
  res.status(201).json({ puesteroId, calleId, turno });
});

app.use((err, req, res, next) => {
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Ya trabaja en esa calle' });
  if (err.code === 'ER_NO_REFERENCED_ROW_2') return res.status(404).json({ error: 'No existe ese puestero o esa calle' });
  res.status(500).json({ error: 'Error en el servidor' });
});

app.listen(3000);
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

CREATE TABLE calles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL UNIQUE
);
CREATE TABLE puesteros (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(45) NOT NULL
);
CREATE TABLE puesteros_calles (
  puestero_id INT NOT NULL,
  calle_id INT NOT NULL,
  turno VARCHAR(10) NOT NULL DEFAULT 'noche',
  PRIMARY KEY (puestero_id, calle_id),
  FOREIGN KEY (puestero_id) REFERENCES puesteros (id),
  FOREIGN KEY (calle_id) REFERENCES calles (id)
);

INSERT INTO calles (nombre) VALUES ('norte'), ('sur'), ('este');
INSERT INTO puesteros (nombre) VALUES ('Doña Mirta'), ('Bruno'), ('Tati');
INSERT INTO puesteros_calles (puestero_id, calle_id, turno) VALUES
  (1, 1, 'tarde'), (1, 2, 'noche'), (2, 2, 'noche');
```

`pedidos.http`

```http
### Las calles de Mirta
GET http://localhost:3000/puesteros/1/calles

### Tati empieza en la sur
POST http://localhost:3000/puesteros/3/calles
Content-Type: application/json

{ "calleId": 2, "turno": "tarde" }

### Otra vez
POST http://localhost:3000/puesteros/3/calles
Content-Type: application/json

{ "calleId": 2 }
```

### Salida esperada

```
→ GET /puesteros/1/calles
← 200 OK
[{ "id": 1, "nombre": "norte", "turno": "tarde" }, { "id": 2, "nombre": "sur", "turno": "noche" }]

→ POST /puesteros/3/calles
← 201 Created
{ "puesteroId": 3, "calleId": 2, "turno": "tarde" }

→ POST /puesteros/3/calles
← 409 Conflict
{ "error": "Ya trabaja en esa calle" }
```

### ¿Para qué sirve?

Alumnos y materias, películas y actores, pedidos y productos, usuarios y permisos. La tabla intermedia aparece en todos lados, y en los exámenes también: suelen preguntar **dónde se guarda la nota** de un alumno en una materia. En el medio, porque es del par.

### Errores habituales

**Troll: guardar una lista adentro de una columna** (`calles: '1,2,5'`). No se puede buscar, ni controlar, ni contar. Va una tabla intermedia.

**Ogro: el nombre de la tabla en la ruta.** `/puesteros_calles/1` cuenta cómo está guardado, y no se puede cambiar más.

**Dragón: borrar con una sola condición.** `DELETE FROM puesteros_calles WHERE puestero_id = ?` la saca de **todas** las calles. Van las dos.

**Ogro: poner el dato del par en una de las puntas.** El turno en `puesteros` sirve mientras haya una sola calle.

### Prueba del sello

1. ¿Cómo reconocés una relación de muchos a muchos?
2. ¿Dónde se guarda la nota de un alumno en una materia, y por qué?
3. ¿Qué evita que la clave primaria sean las dos columnas?
4. Escribí las rutas para los libros de un autor, si un libro puede tener varios autores.

### Referencias

- [Relaciones de muchos a muchos](https://learn.microsoft.com/es-es/power-bi/guidance/relationships-many-to-many) · Microsoft, en castellano: la idea vale para cualquier base
- [`PRIMARY KEY` de varias columnas](https://www.w3schools.com/sql/sql_primarykey.asp) · W3Schools, en inglés

### Micro-misión R03-N06-P1 · Las calles de Doña Mirta

```meta
lugar: El fichero diminuto
personajes: Nima, Doña Mirta, Perpetua
carta: La tabla intermedia | una fila por par · FROM puesteros_calles pc JOIN calles c ON c.id = pc.calle_id WHERE pc.puestero_id = ?
recompensa: xp 10, oro 10
```

#### Escena
Doña Mirta baja con harina hasta en las pestañas. —¿Hoy dónde me toca, nena? —pregunta. Perpetua abre el fichero diminuto con la punta de una uña.

#### Gheco sugiere
Un puestero está en muchas calles, y en una calle hay muchos puesteros. Para anotarlo hay una **tabla intermedia**, `puesteros_calles`, con una fila por cada par: el número del puestero, el de la calle y el turno.

Se empieza por la del medio, y con `JOIN` se busca el nombre que falta. En otro lugar sería así:

```sql
SELECT a.nombre
FROM peliculas_actores pa
JOIN actores a ON a.id = pa.actor_id
WHERE pa.pelicula_id = ?
```

#### Desafío
Completá la consulta para traer el nombre y el turno de las calles de ese puestero.

#### Pasos
1. Abajo de `FROM`, agregá `JOIN calles c ON c.id = pc.calle_id`.
2. Abajo, `WHERE pc.puestero_id = ?`.
3. Cambiá `pc.calle_id` (el del `SELECT`) por `c.nombre`.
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

CREATE TABLE calles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL UNIQUE
);
CREATE TABLE puesteros (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(45) NOT NULL
);
CREATE TABLE puesteros_calles (
  puestero_id INT NOT NULL,
  calle_id INT NOT NULL,
  turno VARCHAR(10) NOT NULL DEFAULT 'noche',
  PRIMARY KEY (puestero_id, calle_id),
  FOREIGN KEY (puestero_id) REFERENCES puesteros (id),
  FOREIGN KEY (calle_id) REFERENCES calles (id)
);

INSERT INTO calles (nombre) VALUES ('norte'), ('sur'), ('este');
INSERT INTO puesteros (nombre) VALUES ('Doña Mirta'), ('Bruno'), ('Tati');
INSERT INTO puesteros_calles (puestero_id, calle_id, turno) VALUES
  (1, 1, 'tarde'), (1, 2, 'noche'), (2, 2, 'noche');
```

#### Pedidos
```http
### Las de Mirta
GET http://localhost:3000/puesteros/1/calles

### Las de Bruno
GET http://localhost:3000/puesteros/2/calles
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/puesteros/:id/calles', async (req, res) => {
  const [filas] = await db.query(`
    SELECT pc.calle_id, pc.turno
    FROM puesteros_calles pc
    ORDER BY pc.calle_id`, [req.params.id]);
  res.json(filas);
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /puesteros/1/calles
← 200 OK
[{ "nombre": "norte", "turno": "tarde" }, { "nombre": "sur", "turno": "noche" }]

→ GET /puesteros/2/calles
← 200 OK
[{ "nombre": "sur", "turno": "noche" }]
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/puesteros/:id/calles', async (req, res) => {
  const [filas] = await db.query(`
    SELECT c.nombre, pc.turno
    FROM puesteros_calles pc
    JOIN calles c ON c.id = pc.calle_id
    WHERE pc.puestero_id = ?
    ORDER BY pc.calle_id`, [req.params.id]);
  res.json(filas);
});

app.listen(3000);
```

#### Al superarla
—Norte a la tarde, sur a la noche —repite Doña Mirta, y deja arriba del mostrador un pan con miel, envuelto. Perpetua lo huele con los ojos cerrados durante un minuto entero.

#### Imagen
- Un fichero diminuto, del tamaño de una caja de fósforos, entre dos muebles enormes, con hilos a los dos lados.
- Doña Mirta, petisa y redonda, pañuelo en la cabeza y delantal floreado cerrado, deja un pan con miel.

### Micro-misión R03-N06-P2 · Del otro lado

```meta
lugar: El fichero diminuto
personajes: Nima, Rulo
carta: La misma tabla, dada vuelta | unir puesteros y filtrar por pc.calle_id · GET /calles/2/puesteros
recompensa: xp 10, oro 10
```

#### Escena
Rulo mira el fichero desde atrás. —Desde acá —dice— se ve **quién está en cada calle**. Y es verdad. El fichero es el mismo. Cambió Rulo.

#### Gheco sugiere
La tabla del medio se puede leer desde las dos puntas. Antes: «de este puestero, las calles». Ahora: «de esta calle, los puesteros».

Cambian dos cosas: **qué tabla se une** (la que tiene el nombre que querés mostrar) y **por qué columna se filtra** (la del dato que ya sabés).

#### Desafío
Escribí la consulta entera: `nombre` y `turno` de los puesteros de una calle, ordenados por nombre.

#### Pasos
1. Borrá `SELECT ? AS falta`, que está solo para ocupar el lugar, y ahí escribí: `SELECT p.nombre, pc.turno`.
2. Abajo: `FROM puesteros_calles pc`.
3. `JOIN puesteros p ON p.id = pc.puestero_id`.
4. `WHERE pc.calle_id = ?` y, abajo, `ORDER BY p.nombre`.
5. Tocá **Ejecutar**.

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

CREATE TABLE calles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL UNIQUE
);
CREATE TABLE puesteros (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(45) NOT NULL
);
CREATE TABLE puesteros_calles (
  puestero_id INT NOT NULL,
  calle_id INT NOT NULL,
  turno VARCHAR(10) NOT NULL DEFAULT 'noche',
  PRIMARY KEY (puestero_id, calle_id),
  FOREIGN KEY (puestero_id) REFERENCES puesteros (id),
  FOREIGN KEY (calle_id) REFERENCES calles (id)
);

INSERT INTO calles (nombre) VALUES ('norte'), ('sur'), ('este');
INSERT INTO puesteros (nombre) VALUES ('Doña Mirta'), ('Bruno'), ('Tati');
INSERT INTO puesteros_calles (puestero_id, calle_id, turno) VALUES
  (1, 1, 'tarde'), (1, 2, 'noche'), (2, 2, 'noche');
```

#### Pedidos
```http
### Los de la calle sur
GET http://localhost:3000/calles/2/puesteros
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/calles/:id/puesteros', async (req, res) => {
  const [filas] = await db.execute(`
    SELECT ? AS falta
  `, [req.params.id]);
  res.json(filas);
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /calles/2/puesteros
← 200 OK
[{ "nombre": "Bruno", "turno": "noche" }, { "nombre": "Doña Mirta", "turno": "noche" }]
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/calles/:id/puesteros', async (req, res) => {
  const [filas] = await db.execute(`
    SELECT p.nombre, pc.turno
    FROM puesteros_calles pc
    JOIN puesteros p ON p.id = pc.puestero_id
    WHERE pc.calle_id = ?
    ORDER BY p.nombre
  `, [req.params.id]);
  res.json(filas);
});

app.listen(3000);
```

#### Al superarla
Bruno y Doña Mirta, los dos en la sur, los dos de noche. —Con razón —dice Rulo— que Bruno siempre tiene miel en la gorra.

#### Imagen
- Rulo (chico con gorra verde, overol verde y camisa clara), agachado detrás de un fichero diminuto, espía por un agujerito; del otro lado se ve una calle de la Feria de noche, con guirnaldas de luces y sin carteles.
- En la calle, Bruno (muchacho de 15 años, gorra al revés, chaleco rojo) come pan con miel al lado de Doña Mirta.

### Micro-misión R03-N06-P3 · Una fichita nueva

```meta
lugar: El fichero diminuto
personajes: Nima, Tati, Perpetua
criatura: ogro
carta: Sumar una relación | INSERT en la tabla del medio · el par repetido: ER_DUP_ENTRY → 409
recompensa: xp 15, monedas 3
```

#### Escena
—Yo quiero la calle **este** —dice Tati, de catorce años y dos colitas, con los brazos cruzados—. Y la quiero sellada. Perpetua le alcanza el sello. Tati sella la ficha, el mostrador y a un ogro que pasaba.

#### Gheco sugiere
Sumar a alguien a una calle es agregar **una fila en la tabla del medio**. Son dos números: el puestero viene en la ruta y la calle, en el cuerpo.

La clave primaria de esa tabla son **las dos columnas juntas**. Si el par ya está, la base no lo repite: lanza `ER_DUP_ENTRY`, y en el manejador ya está escrito el 409.

El turno no se manda: la tabla tiene un valor por defecto, `'noche'`.

#### Desafío
Guardá el par en `puesteros_calles` y contestá 201 con `puesteroId` y `calleId`.

#### Pasos
1. `await db.execute('INSERT INTO puesteros_calles (puestero_id, calle_id) VALUES (?, ?)', [puesteroId, calleId]);`.
2. `res.status(201).json({ puesteroId, calleId });`.
3. Tocá **Ejecutar**: el segundo tiene que dar 409.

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

CREATE TABLE calles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL UNIQUE
);
CREATE TABLE puesteros (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(45) NOT NULL
);
CREATE TABLE puesteros_calles (
  puestero_id INT NOT NULL,
  calle_id INT NOT NULL,
  turno VARCHAR(10) NOT NULL DEFAULT 'noche',
  PRIMARY KEY (puestero_id, calle_id),
  FOREIGN KEY (puestero_id) REFERENCES puesteros (id),
  FOREIGN KEY (calle_id) REFERENCES calles (id)
);

INSERT INTO calles (nombre) VALUES ('norte'), ('sur'), ('este');
INSERT INTO puesteros (nombre) VALUES ('Doña Mirta'), ('Bruno'), ('Tati');
INSERT INTO puesteros_calles (puestero_id, calle_id, turno) VALUES
  (1, 1, 'tarde'), (1, 2, 'noche'), (2, 2, 'noche');
```

#### Pedidos
```http
### Tati, en la este
POST http://localhost:3000/puesteros/3/calles
Content-Type: application/json

{ "calleId": 3 }

### Tati insiste
POST http://localhost:3000/puesteros/3/calles
Content-Type: application/json

{ "calleId": 3 }
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/puesteros/:id/calles', async (req, res) => {
  const puesteroId = Number(req.params.id);
  const { calleId } = req.body;
  // Guardá el par y contestá 201
});

app.use((err, req, res, next) => {
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Ya trabaja en esa calle' });
  res.status(500).json({ error: 'Error en el servidor' });
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /puesteros/3/calles
← 201 Created
{ "puesteroId": 3, "calleId": 3 }

→ POST /puesteros/3/calles
← 409 Conflict
{ "error": "Ya trabaja en esa calle" }
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.post('/puesteros/:id/calles', async (req, res) => {
  const puesteroId = Number(req.params.id);
  const { calleId } = req.body;
  await db.execute('INSERT INTO puesteros_calles (puestero_id, calle_id) VALUES (?, ?)', [puesteroId, calleId]);
  res.status(201).json({ puesteroId, calleId });
});

app.use((err, req, res, next) => {
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Ya trabaja en esa calle' });
  res.status(500).json({ error: 'Error en el servidor' });
});

app.listen(3000);
```

#### Al superarla
Tati se va con su calle. El ogro se mira el sello en la frente en el reflejo de un cajón. Le queda bien.

#### Imagen
- Tati, 14 años, alta y delgada, dos colitas bajas y delantal amarillo, apoya con las dos manos un sello grande de madera sobre una fichita, en el mostrador, con muchísima fuerza.
- Un ogro verde, vestido con camisa clara de mangas largas abotonada y overol marrón, con la marca redonda de un sello en la frente, sorprendido; Perpetua se aguanta la risa.

### Micro-misión R03-N06-P4 · De quién es el turno

```meta
lugar: El fichero diminuto
personajes: Nima, Doña Mirta
criatura: dragon
carta: El dato del par | turno vive en la tabla del medio · UPDATE … WHERE puestero_id = ? AND calle_id = ? (las dos)
recompensa: xp 15, monedas 3
```

#### Escena
—En la sur quiero pasar a la **mañana** —pide Doña Mirta—. Solo en la sur, eh. La norte no me la toquen, que tengo mis clientes.

#### Gheco sugiere
El turno no es de Mirta: tiene dos distintos. Tampoco es de la calle: hay varios puesteros. Es **del par**, y por eso es una columna de la tabla intermedia.

Para cambiarlo hay que decir **qué par**, con las dos condiciones. Con una sola, cambiaría el turno en todas sus calles:

```sql
UPDATE peliculas_actores SET papel = ? WHERE pelicula_id = ? AND actor_id = ?
```

En la ruta van los dos números: `PUT /puesteros/1/calles/2`. Se leen con `req.params`.

#### Desafío
Completá el `WHERE` para que cambie el turno **solo** en esa calle.

#### Pasos
1. Tocá **Ejecutar**: la norte también cambió, y no tenía que cambiar.
2. En la consulta, agregá al final ` AND calle_id = ?`.
3. En la lista de valores, sumá `calleId` al final.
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

CREATE TABLE calles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL UNIQUE
);
CREATE TABLE puesteros (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(45) NOT NULL
);
CREATE TABLE puesteros_calles (
  puestero_id INT NOT NULL,
  calle_id INT NOT NULL,
  turno VARCHAR(10) NOT NULL DEFAULT 'noche',
  PRIMARY KEY (puestero_id, calle_id),
  FOREIGN KEY (puestero_id) REFERENCES puesteros (id),
  FOREIGN KEY (calle_id) REFERENCES calles (id)
);

INSERT INTO calles (nombre) VALUES ('norte'), ('sur'), ('este');
INSERT INTO puesteros (nombre) VALUES ('Doña Mirta'), ('Bruno'), ('Tati');
INSERT INTO puesteros_calles (puestero_id, calle_id, turno) VALUES
  (1, 1, 'tarde'), (1, 2, 'noche'), (2, 2, 'noche');
```

#### Pedidos
```http
### En la sur, a la mañana
PUT http://localhost:3000/puesteros/1/calles/2
Content-Type: application/json

{ "turno": "mañana" }

### ¿Cómo quedó?
GET http://localhost:3000/puesteros/1/calles
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.get('/puesteros/:id/calles', async (req, res) => {
  const [filas] = await db.execute(`
    SELECT c.nombre, pc.turno
    FROM puesteros_calles pc JOIN calles c ON c.id = pc.calle_id
    WHERE pc.puestero_id = ? ORDER BY c.id`, [req.params.id]);
  res.json(filas);
});

app.put('/puesteros/:puesteroId/calles/:calleId', async (req, res) => {
  const { puesteroId, calleId } = req.params;
  const { turno } = req.body;
  const [r] = await db.execute(
    'UPDATE puesteros_calles SET turno = ? WHERE puestero_id = ?',
    [turno, puesteroId],
  );
  if (r.affectedRows === 0) return res.status(404).json({ error: 'No trabaja en esa calle' });
  res.json({ turno });
});

app.listen(3000);
```

#### Salida esperada
```
→ PUT /puesteros/1/calles/2
← 200 OK
{ "turno": "mañana" }

→ GET /puesteros/1/calles
← 200 OK
[{ "nombre": "norte", "turno": "tarde" }, { "nombre": "sur", "turno": "mañana" }]
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.get('/puesteros/:id/calles', async (req, res) => {
  const [filas] = await db.execute(`
    SELECT c.nombre, pc.turno
    FROM puesteros_calles pc JOIN calles c ON c.id = pc.calle_id
    WHERE pc.puestero_id = ? ORDER BY c.id`, [req.params.id]);
  res.json(filas);
});

app.put('/puesteros/:puesteroId/calles/:calleId', async (req, res) => {
  const { puesteroId, calleId } = req.params;
  const { turno } = req.body;
  const [r] = await db.execute(
    'UPDATE puesteros_calles SET turno = ? WHERE puestero_id = ? AND calle_id = ?',
    [turno, puesteroId, calleId],
  );
  if (r.affectedRows === 0) return res.status(404).json({ error: 'No trabaja en esa calle' });
  res.json({ turno });
});

app.listen(3000);
```

#### Al superarla
—Norte a la tarde, sur a la mañana —canta Doña Mirta por la escalera—. Los clientes de la norte, que no se enteraron de nada, siguen siendo suyos.

#### Imagen
- Dos relojes sobre dos calles: uno marca la tarde, el otro, la mañana.
- Doña Mirta sube la escalera con una canasta; Nima ajusta una fichita con una pinza.

### Micro-misión R03-N06-P5 · Cortar un hilo

```meta
lugar: El fichero diminuto
personajes: Nima, Bruno, Perpetua, Telma
criatura: dragon
carta: Sacar una relación | DELETE de la tabla del medio con las dos condiciones · las puntas no se tocan
recompensa: xp 15, monedas 4
```

#### Escena
Bruno deja la calle sur: lo llaman de otro puesto. —¿Me **borran**? —pregunta, con un hilo de voz. Perpetua niega, despacio, y agarra la tijera más chica que tiene.

#### Gheco sugiere
`DELETE /puesteros/2/calles/2` no borra a Bruno ni a la calle sur: borra **la fichita que los une**. En la base es un `DELETE` de la tabla intermedia, con las dos condiciones.

Con una sola condición se cortarían hilos ajenos. Acá, si faltara `puestero_id`, se quedaría sin calle también Doña Mirta.

#### Desafío
Borrá el par: 404 con `No trabaja en esa calle` si no existía, 204 si se borró.

#### Pasos
1. `const [r] = await db.execute('DELETE FROM puesteros_calles WHERE puestero_id = ? AND calle_id = ?', [puesteroId, calleId]);`.
2. `if (r.affectedRows === 0) return res.status(404).json({ error: 'No trabaja en esa calle' });`.
3. `res.status(204).end();`. Tocá **Ejecutar** y mirá la lista del final: Bruno sigue ahí.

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

CREATE TABLE calles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL UNIQUE
);
CREATE TABLE puesteros (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(45) NOT NULL
);
CREATE TABLE puesteros_calles (
  puestero_id INT NOT NULL,
  calle_id INT NOT NULL,
  turno VARCHAR(10) NOT NULL DEFAULT 'noche',
  PRIMARY KEY (puestero_id, calle_id),
  FOREIGN KEY (puestero_id) REFERENCES puesteros (id),
  FOREIGN KEY (calle_id) REFERENCES calles (id)
);

INSERT INTO calles (nombre) VALUES ('norte'), ('sur'), ('este');
INSERT INTO puesteros (nombre) VALUES ('Doña Mirta'), ('Bruno'), ('Tati');
INSERT INTO puesteros_calles (puestero_id, calle_id, turno) VALUES
  (1, 1, 'tarde'), (1, 2, 'noche'), (2, 2, 'noche');
```

#### Pedidos
```http
### Bruno deja la sur
DELETE http://localhost:3000/puesteros/2/calles/2

### Otra vez
DELETE http://localhost:3000/puesteros/2/calles/2

### Los puesteros
GET http://localhost:3000/puesteros
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/puesteros', async (req, res) => {
  const [filas] = await db.query('SELECT id, nombre FROM puesteros ORDER BY id');
  res.json(filas);
});

app.delete('/puesteros/:puesteroId/calles/:calleId', async (req, res) => {
  const { puesteroId, calleId } = req.params;
  // Borrá solo esa relación: 404 si no estaba, 204 si se borró
});

app.listen(3000);
```

#### Salida esperada
```
→ DELETE /puesteros/2/calles/2
← 204 No Content

→ DELETE /puesteros/2/calles/2
← 404 Not Found
{ "error": "No trabaja en esa calle" }

→ GET /puesteros
← 200 OK
[{ "id": 1, "nombre": "Doña Mirta" }, { "id": 2, "nombre": "Bruno" }, { "id": 3, "nombre": "Tati" }]
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/puesteros', async (req, res) => {
  const [filas] = await db.query('SELECT id, nombre FROM puesteros ORDER BY id');
  res.json(filas);
});

app.delete('/puesteros/:puesteroId/calles/:calleId', async (req, res) => {
  const { puesteroId, calleId } = req.params;
  const [r] = await db.execute('DELETE FROM puesteros_calles WHERE puestero_id = ? AND calle_id = ?', [puesteroId, calleId]);
  if (r.affectedRows === 0) return res.status(404).json({ error: 'No trabaja en esa calle' });
  res.status(204).end();
});

app.listen(3000);
```

#### Al superarla
**Tic.** Un hilo menos. Bruno se palpa los brazos, la gorra, la nariz. Está entero. —Sacarte de una calle no es sacarte **de la Feria** —le dice Perpetua.

Telma la escucha. Ella tiene un cable que no corta hace trece años.

#### Imagen
- Perpetua corta un solo hilo finito con una tijera diminuta.
- Bruno (muchacho de 15 años, alto, de piernas largas y cara de adolescente), en primer plano, aliviado, se toca la gorra; Telma, atrás, apoya un brazo en un cable viejo que brilla apenas.

## R03-N07 · Todo o nada: transacciones

```meta
tipo: tema
padre: R03-N06
precio: 10
criatura: orco
temas: sql.transacciones
usa: sql.abm, sql.desde-codigo
```

### Crónica

El sector norte tiene diez fusibles. El sur, dos. Hay que pasar cinco.

Rulo los saca del norte, los pone en una bolsa, corre por el pasillo… y se corta la luz. Cuando vuelve, la bolsa no está. En el norte hay cinco. En el sur, dos. **Cinco fusibles no están en ningún lado.**

—Los saqué —jura Rulo—. ¡Y los iba a poner!

—Lo sé, hijo —dice Perpetua. Saca una pizarra del caparazón—. Los trámites largos no se hacen directo en el hierro. Se hacen **acá**, con tiza. Si sale todo bien, yo lo paso. Si algo falla… —Borra la pizarra de un soplido. —No pasó nada. **Nunca** pasó nada.

### Objetivos

- Saber qué es una **transacción** y cuándo hace falta.
- Usar `beginTransaction`, `commit` y `rollback`, por **una sola conexión**.
- Devolver siempre la conexión, con `finally`.
- Resolver en **una sola orden** lo que se puede resolver así.

### Antes de empezar

- R03-N03. De R01-N03, `try` y `catch`.

### Explicación

#### El problema
Pasar fusibles son **dos** órdenes: restar de un lado y sumar en el otro. Si la segunda falla, la primera ya quedó hecha. Lo mismo pasa con la plata de una transferencia o con los lugares de un curso.

#### Transacción
Es un grupo de órdenes que vale como **una sola**: o quedan **todas**, o no queda **ninguna**.

| Orden | Qué hace |
|---|---|
| `beginTransaction()` | empieza: desde acá, todo se escribe «en la pizarra» |
| `commit()` | confirma: pasa todo al hierro |
| `rollback()` | vuelve atrás: borra la pizarra |

#### Por la misma conexión
El pool da una conexión distinta en cada consulta. Pero la pizarra es **de una** conexión. Por eso se pide una y se usa esa para todo el trámite:

```javascript
const conexion = await db.getConnection();
try {
  await conexion.beginTransaction();
  await conexion.execute('UPDATE …');
  await conexion.execute('UPDATE …');
  await conexion.commit();
} catch (error) {
  await conexion.rollback();
  throw error;
} finally {
  conexion.release();
}
```

- **`try`** (intentá): el trámite. Si algo falla, salta al `catch`.
- **`catch`** (atrapá): deshace, y vuelve a lanzar el error, para que lo atienda el manejador.
- **`finally`** (al final): corre **siempre**, haya fallado o no. Ahí se devuelve la conexión con **`release()`** (soltar).

Si te olvidás del `release`, la conexión queda ocupada para siempre. Después de diez pedidos no queda ninguna libre, y la API deja de contestar.

#### Dos a la vez
Queda un lugar, y dos personas se anotan en el mismo instante. Las dos leen «queda uno» y las dos se anotan. Para evitarlo hay dos caminos:

1. **Una sola orden con la condición adentro.** La base la hace entera, sin que nadie se meta en el medio:

```sql
UPDATE sectores SET fusibles = fusibles - 5 WHERE id = 1 AND fusibles >= 5
```

Si no alcanzaba, `affectedRows` es 0. Es lo más simple: si se puede, es lo mejor.

2. **`SELECT … FOR UPDATE`**, adentro de una transacción: «lo leo porque lo voy a cambiar». Mientras dure el trámite, quien quiera leer esa fila de la misma manera **espera**.

#### ACID, la sigla del examen
Es lo que promete una transacción: **A**tomicidad (todo o nada), **C**onsistencia (se respetan las reglas de las tablas), a**I**slamiento (los trámites no se mezclan) y **D**urabilidad (lo confirmado queda, aunque se corte la luz).

### Código de ejemplo

`index.js`

```javascript
import { db } from './db.js';

async function pasar(cantidad, desde, hasta) {
  const conexion = await db.getConnection();
  try {
    await conexion.beginTransaction();
    const [sale] = await conexion.execute(
      'UPDATE sectores SET fusibles = fusibles - ? WHERE id = ? AND fusibles >= ?',
      [cantidad, desde, cantidad],
    );
    if (sale.affectedRows === 0) throw new Error('No alcanzan los fusibles');
    const [entra] = await conexion.execute('UPDATE sectores SET fusibles = fusibles + ? WHERE id = ?', [cantidad, hasta]);
    if (entra.affectedRows === 0) throw new Error('Ese sector no existe');
    await conexion.commit();
    console.log(`✓ ${cantidad} pasaron del ${desde} al ${hasta}`);
  } catch (error) {
    await conexion.rollback();
    console.log(`✗ ${error.message}: no se movió nada`);
  } finally {
    conexion.release();
  }
}

async function mostrar() {
  const [filas] = await db.query('SELECT nombre, fusibles FROM sectores ORDER BY id');
  console.log('  ' + filas.map((s) => `${s.nombre}: ${s.fusibles}`).join(' · '));
}

await mostrar();
await pasar(5, 1, 2);
await mostrar();
await pasar(5, 1, 99);
await mostrar();
await db.end();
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

CREATE TABLE sectores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL,
  fusibles INT NOT NULL
);

INSERT INTO sectores (nombre, fusibles) VALUES ('norte', 10), ('sur', 2), ('este', 0);
```

### Salida esperada

```
  norte: 10 · sur: 2 · este: 0
✓ 5 pasaron del 1 al 2
  norte: 5 · sur: 7 · este: 0
✗ Ese sector no existe: no se movió nada
  norte: 5 · sur: 7 · este: 0
```

### ¿Para qué sirve?

Mirá el último: ya había restado los cinco del norte cuando descubrió que el sector 99 no existe. El `rollback` los devolvió.

Transferencias, compras (se descuenta el stock **y** se crea el pedido), inscripciones, reservas. Siempre que dos cambios tengan que ir juntos, van en una transacción.

### Errores habituales

**Ogro: `db.execute` en medio del trámite.** Va por otra conexión, y queda **afuera** de la pizarra. Adentro, todo con `conexion`.

**Troll: olvidar el `release()`.** Anda las primeras veces, y después deja de contestar.

**Ogro: olvidar el `commit()`.** El trámite termina y no quedó nada.

**Ogro: contestar antes del `commit()`.** Dijiste «listo», y puede fallar.

**Orco: el `rollback` sin volver a lanzar el error.** Nadie se entera de que falló: agregá `throw error`.

### Prueba del sello

1. ¿Qué pasa con la primera orden si falla la segunda, adentro de una transacción? ¿Y afuera?
2. ¿Por qué todo el trámite va por la misma conexión?
3. ¿Para qué está el `finally`?
4. ¿Qué dice cada letra de ACID?
5. ¿Cómo evitás que el stock quede en negativo con una sola orden?

### Referencias

- [Transacciones](https://dev.mysql.com/doc/refman/8.4/en/commit.html) · el manual de MySQL, en inglés
- [`try…catch…finally`](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Statements/try...catch) · MDN

### Micro-misión R03-N07-P1 · Que alcance

```meta
lugar: El depósito de fusibles
personajes: Nima, Rulo
criatura: ogro
carta: La condición adentro | UPDATE … SET fusibles = fusibles - ? WHERE id = ? AND fusibles >= ? · affectedRows 0: no alcanzaba
recompensa: xp 10, oro 10
```

#### Escena
Rulo saca cinco fusibles de una caja que tenía dos. Queda en **menos tres**. Todos miran la caja. Nadie sabe cómo se ve un menos tres.

#### Gheco sugiere
Un `UPDATE` puede calcular con lo que ya hay: `SET precio = precio - 10` le resta diez al valor guardado.

Falta que **no reste si no alcanza**. Se agrega como una condición más del `WHERE`: si no se cumple, no toca ninguna fila, y `affectedRows` es 0.

Ponerlo en la misma orden es mejor que preguntar antes: aunque dos pidan a la vez, la base hace una y después la otra.

#### Desafío
Que saque solo si alcanzan. El 409 ya está escrito.

#### Pasos
1. Tocá **Ejecutar**: el sur queda en -3.
2. Al final de la consulta agregá ` AND fusibles >= ?`.
3. En los valores, repetí la cantidad al final: `[cantidad, req.params.id, cantidad]`.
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

CREATE TABLE sectores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL,
  fusibles INT NOT NULL
);

INSERT INTO sectores (nombre, fusibles) VALUES ('norte', 10), ('sur', 2), ('este', 0);
```

#### Pedidos
```http
### Del norte, cinco
POST http://localhost:3000/sectores/1/sacar
Content-Type: application/json

{ "cantidad": 5 }

### Del sur, cinco
POST http://localhost:3000/sectores/2/sacar
Content-Type: application/json

{ "cantidad": 5 }

### Cómo quedaron
GET http://localhost:3000/sectores
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.get('/sectores', async (req, res) => {
  const [filas] = await db.query('SELECT nombre, fusibles FROM sectores ORDER BY id');
  res.json(filas);
});

app.post('/sectores/:id/sacar', async (req, res) => {
  const { cantidad } = req.body;
  const [r] = await db.execute(
    'UPDATE sectores SET fusibles = fusibles - ? WHERE id = ?',
    [cantidad, req.params.id],
  );
  if (r.affectedRows === 0) return res.status(409).json({ error: 'No alcanzan los fusibles' });
  res.json({ sacados: cantidad });
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /sectores/1/sacar
← 200 OK
{ "sacados": 5 }

→ POST /sectores/2/sacar
← 409 Conflict
{ "error": "No alcanzan los fusibles" }

→ GET /sectores
← 200 OK
[
  { "nombre": "norte", "fusibles": 5 },
  { "nombre": "sur", "fusibles": 2 },
  { "nombre": "este", "fusibles": 0 }
]
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.get('/sectores', async (req, res) => {
  const [filas] = await db.query('SELECT nombre, fusibles FROM sectores ORDER BY id');
  res.json(filas);
});

app.post('/sectores/:id/sacar', async (req, res) => {
  const { cantidad } = req.body;
  const [r] = await db.execute(
    'UPDATE sectores SET fusibles = fusibles - ? WHERE id = ? AND fusibles >= ?',
    [cantidad, req.params.id, cantidad],
  );
  if (r.affectedRows === 0) return res.status(409).json({ error: 'No alcanzan los fusibles' });
  res.json({ sacados: cantidad });
});

app.listen(3000);
```

#### Al superarla
La caja no se abre. Es su forma de decir «no hay». Rulo lo intenta con cara de bueno, y tampoco.

#### Imagen
- Una caja con solo dos fusibles; Rulo mete la mano, y la tapa se le cierra con suavidad.
- Nima anota en una pizarrita.

### Micro-misión R03-N07-P2 · La bolsa que se perdió

```meta
lugar: El pasillo entre el norte y el sur
personajes: Nima, Rulo, Perpetua
criatura: orco
carta: Transacción | beginTransaction → las órdenes → commit · si algo falla: rollback, y no pasó nada
recompensa: xp 10, oro 10
```

#### Escena
Rulo tiene que llevar cinco fusibles al sector **99**. Los saca del norte. Corre. Corre más. El pasillo termina en una pared. Mira la bolsa. La bolsa ya no está.

#### Gheco sugiere
Pasar fusibles son dos órdenes. Si falla la segunda, la primera **ya quedó hecha**. Una **transacción** las convierte en un solo paquete: o quedan las dos, o ninguna.

- **`beginTransaction()`** (empezar): desde acá, los cambios son provisorios;
- **`commit()`** (confirmar): quedan para siempre;
- **`rollback()`** (volver atrás): se deshace todo.

Se usa una sola conexión para todo el trámite, la que da `db.getConnection()`. Está el esqueleto armado: `try` intenta, y si algo falla salta a `catch`. El `finally` del final corre siempre, y ahí se devuelve la conexión con `release()`: en la misión que viene se ve por qué.

#### Desafío
Poné las tres órdenes en su lugar.

#### Pasos
1. Tocá **Ejecutar**: el traspaso falla, y al norte le faltan cinco.
2. Donde dice *empezar*: `await conexion.beginTransaction();`.
3. Donde dice *confirmar*: `await conexion.commit();`.
4. Donde dice *volver atrás*: `await conexion.rollback();`.
5. Tocá **Ejecutar**: al norte le faltan solo los tres que llegaron al sur.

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

CREATE TABLE sectores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL,
  fusibles INT NOT NULL
);

INSERT INTO sectores (nombre, fusibles) VALUES ('norte', 10), ('sur', 2), ('este', 0);
```

#### Pedidos
```http
### Al sector 99, que no existe
POST http://localhost:3000/traspasos
Content-Type: application/json

{ "desde": 1, "hasta": 99, "cantidad": 5 }

### Al sur, que sí existe
POST http://localhost:3000/traspasos
Content-Type: application/json

{ "desde": 1, "hasta": 2, "cantidad": 3 }

### Cómo quedaron
GET http://localhost:3000/sectores
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.get('/sectores', async (req, res) => {
  const [filas] = await db.query('SELECT nombre, fusibles FROM sectores ORDER BY id');
  res.json(filas);
});

app.post('/traspasos', async (req, res) => {
  const { desde, hasta, cantidad } = req.body;
  const conexion = await db.getConnection();
  try {
    // 1. empezar
    await conexion.execute('UPDATE sectores SET fusibles = fusibles - ? WHERE id = ?', [cantidad, desde]);
    const [entra] = await conexion.execute('UPDATE sectores SET fusibles = fusibles + ? WHERE id = ?', [cantidad, hasta]);
    if (entra.affectedRows === 0) throw new Error('Ese sector no existe');
    // 2. confirmar
    res.status(201).json({ desde, hasta, cantidad });
  } catch (error) {
    // 3. volver atrás
    res.status(400).json({ error: error.message });
  } finally {
    conexion.release();
  }
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /traspasos
← 400 Bad Request
{ "error": "Ese sector no existe" }

→ POST /traspasos
← 201 Created
{ "desde": 1, "hasta": 2, "cantidad": 3 }

→ GET /sectores
← 200 OK
[
  { "nombre": "norte", "fusibles": 7 },
  { "nombre": "sur", "fusibles": 5 },
  { "nombre": "este", "fusibles": 0 }
]
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.get('/sectores', async (req, res) => {
  const [filas] = await db.query('SELECT nombre, fusibles FROM sectores ORDER BY id');
  res.json(filas);
});

app.post('/traspasos', async (req, res) => {
  const { desde, hasta, cantidad } = req.body;
  const conexion = await db.getConnection();
  try {
    await conexion.beginTransaction();
    await conexion.execute('UPDATE sectores SET fusibles = fusibles - ? WHERE id = ?', [cantidad, desde]);
    const [entra] = await conexion.execute('UPDATE sectores SET fusibles = fusibles + ? WHERE id = ?', [cantidad, hasta]);
    if (entra.affectedRows === 0) throw new Error('Ese sector no existe');
    await conexion.commit();
    res.status(201).json({ desde, hasta, cantidad });
  } catch (error) {
    await conexion.rollback();
    res.status(400).json({ error: error.message });
  } finally {
    conexion.release();
  }
});

app.listen(3000);
```

#### Al superarla
Perpetua sopla la pizarra. Los cinco fusibles están en el norte, de donde nunca salieron. Rulo los cuenta igual. —Yo los **llevé** —dice. —Lo soñó —dice la tortuga, y le guiña un ojo muy, muy lento.

#### Imagen
- Rulo frente a una pared sin salida, con una bolsa vacía.
- Perpetua sopla una pizarra y la tiza se convierte en fusibles de vidrio verde que vuelven a su caja.

### Micro-misión R03-N07-P3 · Devolver la llave

```meta
lugar: El tablero de las conexiones
personajes: Nima, Telma
criatura: troll
carta: release() en finally | finally corre siempre, falle o no · sin release(), se acaban las conexiones y la API no contesta
recompensa: xp 15, monedas 3
```

#### Escena
Hay **dos** llaves para entrar al archivo. Entró uno. Entró otro. Ahora hay once personas en la puerta y ninguna llave. Telma tamborilea en el mostrador con tres brazos a la vez.

#### Gheco sugiere
`getConnection()` **presta** una conexión del pool. Cuando terminás, hay que devolverla con **`release()`** (soltar). Si no, queda ocupada para siempre. Acá el pool tiene solo dos (`connectionLimit: 2`), así que se nota rápido: el tercer pedido no contesta.

¿Dónde se escribe? Si va al final del `try`, no corre cuando algo falla. Hay un lugar que corre **siempre**:

```javascript
try {
  // el trámite
} finally {
  // esto pasa sí o sí
}
```

#### Desafío
Devolvé la conexión en un `finally`.

#### Pasos
1. Tocá **Ejecutar**: los dos primeros contestan, y el tercero se queda esperando.
2. Después de la llave que cierra el `catch`, escribí `finally {`.
3. Adentro: `conexion.release();`. Cerrá la llave.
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
  connectionLimit: 2,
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

CREATE TABLE sectores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL,
  fusibles INT NOT NULL
);

INSERT INTO sectores (nombre, fusibles) VALUES ('norte', 10), ('sur', 2), ('este', 0);
```

#### Pedidos
```http
### Uno
POST http://localhost:3000/sectores/1/sumar

### Dos
POST http://localhost:3000/sectores/2/sumar

### Tres
POST http://localhost:3000/sectores/3/sumar
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.post('/sectores/:id/sumar', async (req, res) => {
  const conexion = await db.getConnection();
  try {
    await conexion.beginTransaction();
    await conexion.execute('UPDATE sectores SET fusibles = fusibles + 1 WHERE id = ?', [req.params.id]);
    await conexion.commit();
    res.json({ sector: Number(req.params.id), sumado: 1 });
  } catch (error) {
    await conexion.rollback();
    throw error;
  }
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /sectores/1/sumar
← 200 OK
{ "sector": 1, "sumado": 1 }

→ POST /sectores/2/sumar
← 200 OK
{ "sector": 2, "sumado": 1 }

→ POST /sectores/3/sumar
← 200 OK
{ "sector": 3, "sumado": 1 }
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.post('/sectores/:id/sumar', async (req, res) => {
  const conexion = await db.getConnection();
  try {
    await conexion.beginTransaction();
    await conexion.execute('UPDATE sectores SET fusibles = fusibles + 1 WHERE id = ?', [req.params.id]);
    await conexion.commit();
    res.json({ sector: Number(req.params.id), sumado: 1 });
  } catch (error) {
    await conexion.rollback();
    throw error;
  } finally {
    conexion.release();
  }
});

app.listen(3000);
```

#### Al superarla
La llave vuelve al gancho. La toma el que sigue. La devuelve. La toma otro. Telma deja de tamborilear, y en el silencio se escucha que la fila **avanza**.

#### Imagen
- Una puerta de hierro con dos ganchos para llaves y una fila larguísima de gente esperando.
- Nima cuelga una llave en su gancho; la fila se mueve.

### Micro-misión R03-N07-P4 · Las dos cosas, juntas

```meta
lugar: El depósito de fusibles
personajes: Nima, Rulo, Perpetua
criatura: ogro
carta: Juntar condición y transacción | si affectedRows es 0, throw · el throw lleva al rollback
recompensa: xp 15, monedas 3
```

#### Escena
Ahora el camino está bien y el sector existe. Pero en el sur hay dos fusibles y Rulo pidió sacar cinco. La mitad del trámite ya está escrita en la pizarra. Perpetua infla los cachetes, lista para soplar. Alguien tiene que **avisarle**.

#### Gheco sugiere
Adentro de un `try`, **`throw`** (lanzar) corta el trámite y salta al `catch`, donde está el `rollback`. Entonces, cada vez que una orden no hizo lo que esperabas, la forma de frenar es lanzar un error:

```javascript
if (r.affectedRows === 0) throw new Error('No hay más pan');
```

Primero se **resta** controlando que alcance. Después se suma. Si lo primero no se pudo, nunca se llega a lo segundo.

#### Desafío
Si la primera orden no tocó ninguna fila, lanzá un error con `No alcanzan los fusibles`.

#### Pasos
1. Tocá **Ejecutar**: del sur no salió nada, pero al este le aparecieron cinco.
2. Donde está el comentario: `if (sale.affectedRows === 0) throw new Error('No alcanzan los fusibles');`.
3. Tocá **Ejecutar**: 409, 201 y las cuentas cierran.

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

CREATE TABLE sectores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL,
  fusibles INT NOT NULL
);

INSERT INTO sectores (nombre, fusibles) VALUES ('norte', 10), ('sur', 2), ('este', 0);
```

#### Pedidos
```http
### Del sur al este, cinco: no alcanzan
POST http://localhost:3000/traspasos
Content-Type: application/json

{ "desde": 2, "hasta": 3, "cantidad": 5 }

### Del norte al este, cinco
POST http://localhost:3000/traspasos
Content-Type: application/json

{ "desde": 1, "hasta": 3, "cantidad": 5 }

### Cómo quedaron
GET http://localhost:3000/sectores
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.get('/sectores', async (req, res) => {
  const [filas] = await db.query('SELECT nombre, fusibles FROM sectores ORDER BY id');
  res.json(filas);
});

app.post('/traspasos', async (req, res) => {
  const { desde, hasta, cantidad } = req.body;
  const conexion = await db.getConnection();
  try {
    await conexion.beginTransaction();
    const [sale] = await conexion.execute(
      'UPDATE sectores SET fusibles = fusibles - ? WHERE id = ? AND fusibles >= ?',
      [cantidad, desde, cantidad],
    );
    // Si no salió ninguno, cortá el trámite
    await conexion.execute('UPDATE sectores SET fusibles = fusibles + ? WHERE id = ?', [cantidad, hasta]);
    await conexion.commit();
    res.status(201).json({ desde, hasta, cantidad });
  } catch (error) {
    await conexion.rollback();
    res.status(409).json({ error: error.message });
  } finally {
    conexion.release();
  }
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /traspasos
← 409 Conflict
{ "error": "No alcanzan los fusibles" }

→ POST /traspasos
← 201 Created
{ "desde": 1, "hasta": 3, "cantidad": 5 }

→ GET /sectores
← 200 OK
[
  { "nombre": "norte", "fusibles": 5 },
  { "nombre": "sur", "fusibles": 2 },
  { "nombre": "este", "fusibles": 5 }
]
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.get('/sectores', async (req, res) => {
  const [filas] = await db.query('SELECT nombre, fusibles FROM sectores ORDER BY id');
  res.json(filas);
});

app.post('/traspasos', async (req, res) => {
  const { desde, hasta, cantidad } = req.body;
  const conexion = await db.getConnection();
  try {
    await conexion.beginTransaction();
    const [sale] = await conexion.execute(
      'UPDATE sectores SET fusibles = fusibles - ? WHERE id = ? AND fusibles >= ?',
      [cantidad, desde, cantidad],
    );
    if (sale.affectedRows === 0) throw new Error('No alcanzan los fusibles');
    await conexion.execute('UPDATE sectores SET fusibles = fusibles + ? WHERE id = ?', [cantidad, hasta]);
    await conexion.commit();
    res.status(201).json({ desde, hasta, cantidad });
  } catch (error) {
    await conexion.rollback();
    res.status(409).json({ error: error.message });
  } finally {
    conexion.release();
  }
});

app.listen(3000);
```

#### Al superarla
Había doce fusibles al empezar, y hay doce al terminar. Perpetua los suma dos veces y sonríe. En las tortugas, sonreír lleva unos cuatro segundos.

#### Imagen
- Tres cajas con fusibles de vidrio verde y una balanza equilibrada.
- Perpetua, con los cachetes inflados, a punto de soplar la pizarra; Nima le hace una seña con la mano.

### Micro-misión R03-N07-P5 · El trámite entero

```meta
lugar: La pizarra de Perpetua
personajes: Nima, Lucio, Perpetua, Gheco
criatura: orco
carta: Crear dos cosas unidas | INSERT, tomar insertId y usarlo en el segundo INSERT · todo con conexion, no con db
recompensa: xp 15, monedas 4
```

#### Escena
Lucio abre una calle nueva: la **del Vidriero**. Tiene que nacer con su primer farol puesto. —Una calle sin farol —dice— es un pasillo. O nacen juntos, o no nace ninguno.

#### Gheco sugiere
Primero se guarda la calle. La base le pone un número, que viene en `insertId`. Con ese número se guarda el farol. Si el farol falla, la calle no tiene que quedar.

Para que las dos órdenes estén en la misma pizarra, van por la **misma conexión**: `conexion.execute`. Si una va con `db.execute`, sale por otra puerta y queda afuera del trámite.

#### Desafío
Guardá la calle y su farol, y confirmá. Lo demás ya está.

#### Pasos
1. `const [calle] = await conexion.execute('INSERT INTO calles (nombre) VALUES (?)', [nombre]);`.
2. `await conexion.execute('INSERT INTO faroles (modelo, calle_id) VALUES (?, ?)', [modelo, calle.insertId]);`.
3. `await conexion.commit();` y `res.status(201).json({ id: calle.insertId, nombre, modelo });`.
4. Tocá **Ejecutar**: la segunda calle no tiene modelo, falla, y en la lista no queda ni el rastro.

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

CREATE TABLE calles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL UNIQUE
);
CREATE TABLE faroles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  modelo VARCHAR(45) NOT NULL,
  potencia INT NOT NULL DEFAULT 0,
  calle_id INT NOT NULL,
  FOREIGN KEY (calle_id) REFERENCES calles (id)
);

INSERT INTO calles (nombre) VALUES ('norte'), ('sur'), ('este'), ('oeste');
INSERT INTO faroles (modelo, potencia, calle_id) VALUES
  ('Gota', 40, 1), ('Cometa', 60, 2), ('Brasa', 0, 1), ('Luna', 80, 3), ('Grillo', 25, 2);
```

#### Pedidos
```http
### Nacen juntos
POST http://localhost:3000/calles
Content-Type: application/json

{ "nombre": "del Vidriero", "modelo": "Primero" }

### Una calle sin farol
POST http://localhost:3000/calles
Content-Type: application/json

{ "nombre": "a medias", "modelo": null }

### Las calles
GET http://localhost:3000/calles
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.get('/calles', async (req, res) => {
  const [filas] = await db.query('SELECT nombre FROM calles ORDER BY id');
  res.json(filas);
});

app.post('/calles', async (req, res) => {
  const { nombre, modelo } = req.body;
  const conexion = await db.getConnection();
  try {
    await conexion.beginTransaction();
    // Guardá la calle, después su farol, confirmá y contestá 201
  } catch (error) {
    await conexion.rollback();
    res.status(400).json({ error: 'Una calle nace con su farol, o no nace' });
  } finally {
    conexion.release();
  }
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /calles
← 201 Created
{ "id": 5, "nombre": "del Vidriero", "modelo": "Primero" }

→ POST /calles
← 400 Bad Request
{ "error": "Una calle nace con su farol, o no nace" }

→ GET /calles
← 200 OK
[
  { "nombre": "norte" },
  { "nombre": "sur" },
  { "nombre": "este" },
  { "nombre": "oeste" },
  { "nombre": "del Vidriero" }
]
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.get('/calles', async (req, res) => {
  const [filas] = await db.query('SELECT nombre FROM calles ORDER BY id');
  res.json(filas);
});

app.post('/calles', async (req, res) => {
  const { nombre, modelo } = req.body;
  const conexion = await db.getConnection();
  try {
    await conexion.beginTransaction();
    const [calle] = await conexion.execute('INSERT INTO calles (nombre) VALUES (?)', [nombre]);
    await conexion.execute('INSERT INTO faroles (modelo, calle_id) VALUES (?, ?)', [modelo, calle.insertId]);
    await conexion.commit();
    res.status(201).json({ id: calle.insertId, nombre, modelo });
  } catch (error) {
    await conexion.rollback();
    res.status(400).json({ error: 'Una calle nace con su farol, o no nace' });
  } finally {
    conexion.release();
  }
});

app.listen(3000);
```

#### Al superarla
La calle del Vidriero aparece en el mapa de Rulo, con una lucecita en la punta. Telma la mira demasiado tiempo.

Entonces se apaga una luz en el fondo del archivo. Después, otra. Alguien camina entre los estantes **sin hacer ruido**, y a su paso los nombres de las fichas cambian de letra.

#### Imagen
- Un mapa dibujado a tiza donde aparece una calle nueva con un farolito encendido.
- Lucio y Rulo lo miran; al fondo del archivo, una luz que se apaga y una silueta alta con máscara de papel.

## R03-N08 · Jefe: el Falsario

```meta
tipo: jefe
padre: R03-N07
precio: 10
criatura: goblin
insignia: Guardián del Archivo
insignia_descripcion: Le cerraste al Falsario las cuatro puertas: ningún dato de afuera volvió a convertirse en una orden.
usa: sql.inyeccion, sql.abm, sql.transacciones, sql.desde-codigo
```

### Crónica

No corre. No grita. Camina entre los estantes con las manos en la espalda, como quien visita un museo. Traje gris, guantes blancos, una **máscara de papel** con una sonrisa dibujada en tinta violeta.

—No vine a robar —dice el Falsario. Tiene una voz amable, y eso es lo peor—. Robar es vulgar. Yo solo **corrijo**.

Pasa un dedo por una ficha, y «Luna» dice «Lana». Pasa otro, y un cuarenta es un cuatro mil.

—Ustedes escriben puertas hermosas —sigue—. Con cerradura, con guardia, con cartel. Y después, en **una sola**, por apuro, dejan que el visitante termine la frase. Yo termino frases. Es todo lo que hago.

Perpetua se planta en el medio del pasillo. No es rápida. Pero es muy, muy ancha.

—Hay cuatro fichas escritas a mano en este archivo —le dice a Nima, sin dejar de mirarlo—. Él ya las encontró. **Llegue antes.**

### Objetivos

- Encontrar y cerrar las puertas por las que entra un dato convertido en orden.
- Juntar lo de la rama: huecos, listas propias, campos conocidos y transacciones.
- Pensar como quien ataca, para defender mejor.

### Antes de empezar

- Todos los nodos de la rama (R03-N01 a R03-N07).

### Explicación

#### Cómo encarar a este jefe
Son cuatro fichas, o sea, cuatro rutas. Cada una anda bien cuando la usa alguien de buena fe. En cada una hay **un dato de afuera que decide algo que no debería**.

| Puerta | Qué deja abierto | Cómo se cierra |
|---|---|---|
| 1. El buscador | el texto pegado en la consulta | un hueco, `?` |
| 2. El orden | el nombre de la columna | una lista propia, con `includes` |
| 3. La corrección | **qué campos** se guardan | tomar solo los que conocés |
| 4. El traspaso | una cantidad que nadie revisó, y un trámite por la mitad | validar, y una transacción |

#### La pregunta que sirve para todas
Frente a cada consulta, preguntate: **¿qué parte de esto la escribió otra persona?** Si es un **valor**, va en un `?`. Si es un **nombre** (una columna, una tabla, un orden), sale de una lista tuya. No hay un tercer caso.

#### En un proyecto de verdad
El Falsario prueba todo, y lo prueba solo: hay programas que recorren las rutas de un sitio mandando comillas. Por eso no alcanza con cuidar «las importantes». Y una cosa más: el usuario con el que tu API entra a la base tendría que poder **solo** lo que necesita. Si alguien se cuela, que encuentre poco.

### Micro-misión R03-N08-P1 · La primera puerta: el buscador

```meta
lugar: El pasillo de las fichas cambiadas
personajes: Nima, Perpetua, El Falsario
criatura: goblin
carta: Un LIKE con hueco | LIKE ? y [`%${texto}%`] · la comilla del Falsario queda como una letra más
recompensa: xp 15, monedas 3
```

#### Escena
El Falsario apoya un papelito en el buscador. No empuja. No fuerza. Solo **termina la frase**, y el pasillo entero se ilumina de violeta.

#### Gheco sugiere
Fase 1. El buscador pega el texto adentro del `LIKE`. El Falsario mandó `zzz' OR '1'='1' -- `: su comilla cierra el texto, el `OR` deja pasar a todos y los dos guiones (`--`), que en SQL empiezan un comentario, **borran** lo que seguía.

La salida es la de siempre: un hueco. Con `LIKE`, los `%` van en el valor:

```javascript
db.execute('… WHERE gusto LIKE ?', [`%${texto}%`]);
```

#### Desafío
Cerrá la puerta sin que el buscador deje de andar.

#### Pasos
1. Tocá **Ejecutar**: el segundo pedido se lleva todo.
2. Cambiá `db.query` por `db.execute`.
3. Cambiá `'%${texto}%'` por `?`.
4. Después del texto de la consulta, agregá el valor: `` , [`%${texto}%`] ``.
5. Tocá **Ejecutar**.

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
### Alguien que busca
GET http://localhost:3000/buscar?texto=lu

### El Falsario
GET http://localhost:3000/buscar?texto=zzz'%20OR%20'1'%3D'1'%20--%20
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/buscar', async (req, res) => {
  const { texto = '' } = req.query;
  const [filas] = await db.query(`SELECT modelo FROM faroles WHERE modelo LIKE '%${texto}%' ORDER BY id`);
  res.json(filas);
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /buscar?texto=lu
← 200 OK
[{ "modelo": "Luna" }]

→ GET /buscar?texto=zzz%27%20OR%20%271%27%3D%271%27%20--%20
← 200 OK
[]
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/buscar', async (req, res) => {
  const { texto = '' } = req.query;
  const [filas] = await db.execute(`SELECT modelo FROM faroles WHERE modelo LIKE ? ORDER BY id`, [`%${texto}%`]);
  res.json(filas);
});

app.listen(3000);
```

#### Al superarla
**Clac.** La luz violeta se apaga. El Falsario levanta el papelito, lo mira de los dos lados y asiente, como un maestro de ajedrez. —Bien —dice—. Quedan tres.

#### Imagen
- El Falsario: alto, traje gris cerrado, guantes blancos, máscara de papel con una sonrisa violeta; apoya un papelito en un buzón de hierro.
- Nima cierra el buzón justo a tiempo; Perpetua, ancha, bloquea el pasillo.

### Micro-misión R03-N08-P2 · La segunda puerta: el orden

```meta
lugar: El pasillo de las fichas cambiadas
personajes: Nima, Rulo, El Falsario
criatura: goblin
carta: Nombres, de una lista propia | COLUMNAS.includes(sort) · el sentido se elige: order === 'desc' ? 'DESC' : 'ASC'
recompensa: xp 15, monedas 3
```

#### Escena
—Ordéneme los faroles —pide el Falsario, muy educado— por **lo que yo diga**. Rulo estira la mano para recibir el papel. Nima le baja la mano.

#### Gheco sugiere
Fase 2. Acá hay **dos** nombres que vienen de afuera: la columna (`sort`) y el sentido (`order`). Ninguno puede ir en un `?`.

- Para la columna, la lista propia con **`includes`**, como en R03-N04: si no está, 400.
- Para el sentido hay solo dos posibilidades, así que se **elige**, sin pegar nunca lo que mandaron:

```javascript
const tamanio = pedido === 'grande' ? 'XL' : 'S';
```

Se lee: «si pidieron grande, XL; si no, S». Venga lo que venga, solo puede salir una de las dos.

#### Desafío
Rechazá las columnas que no están en la lista (400, `No se puede ordenar por eso`) y elegí el sentido entre `DESC` y `ASC`.

#### Pasos
1. `if (!COLUMNAS.includes(sort)) return res.status(400).json({ error: 'No se puede ordenar por eso' });`.
2. Abajo: `const sentido = order === 'desc' ? 'DESC' : 'ASC';`.
3. En la consulta, cambiá `${order}` por `${sentido}`.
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
### Por potencia, de mayor a menor
GET http://localhost:3000/faroles?sort=potencia&order=desc

### El Falsario, en el sentido
GET http://localhost:3000/faroles?sort=modelo&order=asc,(SELECT%20clave%20FROM%20usuarios)

### El Falsario, en la columna
GET http://localhost:3000/faroles?sort=clave&order=asc
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
const COLUMNAS = ['id', 'modelo', 'potencia'];

app.get('/faroles', async (req, res) => {
  const { sort = 'id', order = 'asc' } = req.query;
  // La columna, de la lista. El sentido, uno de dos
  const [filas] = await db.query(`SELECT modelo, potencia FROM faroles ORDER BY ${sort} ${order}`);
  res.json(filas);
});

app.use((err, req, res, next) => {
  res.status(500).json({ error: 'Error en el servidor' });
});

app.listen(3000);
```

#### Salida esperada
```
→ GET /faroles?sort=potencia&order=desc
← 200 OK
[
  { "modelo": "Luna", "potencia": 80 },
  { "modelo": "Cometa", "potencia": 60 },
  { "modelo": "Gota", "potencia": 40 },
  { "modelo": "Grillo", "potencia": 25 },
  { "modelo": "Brasa", "potencia": 0 }
]

→ GET /faroles?sort=modelo&order=asc,(SELECT%20clave%20FROM%20usuarios)
← 200 OK
[
  { "modelo": "Brasa", "potencia": 0 },
  { "modelo": "Cometa", "potencia": 60 },
  { "modelo": "Gota", "potencia": 40 },
  { "modelo": "Grillo", "potencia": 25 },
  { "modelo": "Luna", "potencia": 80 }
]

→ GET /faroles?sort=clave&order=asc
← 400 Bad Request
{ "error": "No se puede ordenar por eso" }
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
const COLUMNAS = ['id', 'modelo', 'potencia'];

app.get('/faroles', async (req, res) => {
  const { sort = 'id', order = 'asc' } = req.query;
  if (!COLUMNAS.includes(sort)) return res.status(400).json({ error: 'No se puede ordenar por eso' });
  const sentido = order === 'desc' ? 'DESC' : 'ASC';
  const [filas] = await db.query(`SELECT modelo, potencia FROM faroles ORDER BY ${sort} ${sentido}`);
  res.json(filas);
});

app.use((err, req, res, next) => {
  res.status(500).json({ error: 'Error en el servidor' });
});

app.listen(3000);
```

#### Al superarla
El Falsario abre la boca para terminar la frase, y descubre que la frase **ya está terminada**. La sonrisa de la máscara se corre un poquito. Es solo tinta, pero se corre.

#### Imagen
- Nima, con el brazo extendido, sostiene una lista corta de metal; detrás, Rulo protegido.
- El Falsario, con la tinta de la máscara un poco corrida.

### Micro-misión R03-N08-P3 · La tercera puerta: la corrección

```meta
lugar: El pasillo de las fichas cambiadas
personajes: Nima, Lucio, El Falsario
criatura: goblin
carta: Qué campos se guardan | SET ? con req.body deja que otro elija las columnas · const { potencia } = req.body
recompensa: xp 15, monedas 4
```

#### Escena
—Quiero corregir una potencia —dice el Falsario—. Una pavada. Y al final del renglón, en chiquito, agrega **otro nombre**. Lucio ve cómo a Gota le cambian la calle delante de sus ojos.

#### Gheco sugiere
Fase 3. Esta consulta es cómoda: `SET ?` recibe un objeto y cambia **todas las columnas que traiga**. El problema es que el objeto es `req.body`, y lo escribió otra persona: ella decide **qué columnas** se tocan.

No hay ninguna comilla rara. La consulta es válida. Y, sin embargo, cambió algo que no tenía que cambiar.

Se arregla como en la libreta de R02: tomar solo lo que conocés. Esta ruta corrige **la potencia** y nada más.

#### Desafío
Que la corrección guarde solo `potencia`, venga lo que venga en el cuerpo.

#### Pasos
1. Tocá **Ejecutar**: a Gota le cambió la calle.
2. Arriba de la consulta: `const { potencia } = req.body;`.
3. Cambiá la consulta por `'UPDATE faroles SET potencia = ? WHERE id = ?'`, `db.query` por `db.execute` y, en los valores, `req.body` por `potencia`.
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
### El Falsario corrige «una potencia»
PATCH http://localhost:3000/faroles/1
Content-Type: application/json

{ "potencia": 50, "calle": "ninguna" }

### ¿Cómo quedó Gota?
GET http://localhost:3000/faroles/1
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.get('/faroles/:id', async (req, res) => {
  const [filas] = await db.execute('SELECT * FROM faroles WHERE id = ?', [req.params.id]);
  if (filas.length === 0) return res.status(404).json({ error: 'No existe ese farol' });
  res.json(filas[0]);
});

app.patch('/faroles/:id', async (req, res) => {
  const [r] = await db.query('UPDATE faroles SET ? WHERE id = ?', [req.body, req.params.id]);
  if (r.affectedRows === 0) return res.status(404).json({ error: 'No existe ese farol' });
  res.json({ corregido: Number(req.params.id) });
});

app.listen(3000);
```

#### Salida esperada
```
→ PATCH /faroles/1
← 200 OK
{ "corregido": 1 }

→ GET /faroles/1
← 200 OK
{ "id": 1, "modelo": "Gota", "calle": "norte", "potencia": 50 }
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.get('/faroles/:id', async (req, res) => {
  const [filas] = await db.execute('SELECT * FROM faroles WHERE id = ?', [req.params.id]);
  if (filas.length === 0) return res.status(404).json({ error: 'No existe ese farol' });
  res.json(filas[0]);
});

app.patch('/faroles/:id', async (req, res) => {
  const { potencia } = req.body;
  const [r] = await db.execute('UPDATE faroles SET potencia = ? WHERE id = ?', [potencia, req.params.id]);
  if (r.affectedRows === 0) return res.status(404).json({ error: 'No existe ese farol' });
  res.json({ corregido: Number(req.params.id) });
});

app.listen(3000);
```

#### Al superarla
Gota sigue en la calle norte. Lucio le habla bajito a la ficha, como si fuera un pájaro. —Nadie te va a mover —le dice.

El Falsario se ajusta un guante. —La última —dice— **no me la van a cerrar a tiempo**.

#### Imagen
- Una ficha de farol con un renglón violeta que se borra solo.
- Lucio la protege con las dos manos; el Falsario se ajusta un guante, ya sin sonreír.

### Micro-misión R03-N08-P4 · La última puerta: el traspaso

```meta
lugar: La pizarra de Perpetua
personajes: Nima, Perpetua, Telma, Rulo, Lucio, El Falsario, Gheco
criatura: goblin
carta: Validar y todo o nada | Number.isInteger(cantidad) && cantidad > 0 · throw si no alcanza · beginTransaction, commit, rollback
recompensa: xp 30, oro 20
item: Máscara de Papel
```

#### Escena
—Pasen **menos cien** fusibles del norte al sur —pide el Falsario.

Hay un silencio. Rulo hace la cuenta con los dedos. Sacar menos cien es… **poner** cien. Y ponerle menos cien al sur… —¡Le está **robando** al sur! —grita.

#### Gheco sugiere
Fase 4, la última. Hay dos puertas en una:

**La cantidad.** Es un número y va en su hueco: no hay inyección. Pero nadie revisó que tenga **sentido**. Tiene que ser un entero mayor que cero. Se junta con **`||`** (o): si pasa una cosa **o** la otra, 400.

```javascript
if (!Number.isInteger(edad) || edad <= 0) { … }
```

**El trámite.** Son dos órdenes sueltas. Hay que convertirlas en una transacción, como en la pizarra de Perpetua: empezar, confirmar, y volver atrás si algo falla. El `if` que controla si alcanzan ya lanza su error.

#### Desafío
Validá la cantidad y convertí el traspaso en una transacción.

#### Pasos
1. Arriba de todo, en la ruta: `if (!Number.isInteger(cantidad) || cantidad <= 0) return res.status(400).json({ error: 'La cantidad es un entero mayor que cero' });`.
2. Al empezar el `try`: `await conexion.beginTransaction();`.
3. Después del segundo `UPDATE` y su control: `await conexion.commit();`.
4. En el `catch`, arriba: `await conexion.rollback();`.
5. Tocá **Ejecutar**. Al final tiene que haber doce fusibles en total, ni uno más ni uno menos.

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

CREATE TABLE sectores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL,
  fusibles INT NOT NULL
);

INSERT INTO sectores (nombre, fusibles) VALUES ('norte', 10), ('sur', 2), ('este', 0);
```

#### Pedidos
```http
### El Falsario
POST http://localhost:3000/traspasos
Content-Type: application/json

{ "desde": 1, "hasta": 2, "cantidad": -100 }

### Otra vez, hacia ningún lado
POST http://localhost:3000/traspasos
Content-Type: application/json

{ "desde": 1, "hasta": 99, "cantidad": 3 }

### Rulo, como corresponde
POST http://localhost:3000/traspasos
Content-Type: application/json

{ "desde": 1, "hasta": 3, "cantidad": 4 }

### Cómo quedó todo
GET http://localhost:3000/sectores
```

#### Código inicial
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.get('/sectores', async (req, res) => {
  const [filas] = await db.query('SELECT nombre, fusibles FROM sectores ORDER BY id');
  res.json(filas);
});

app.post('/traspasos', async (req, res) => {
  const { desde, hasta, cantidad } = req.body;
  // ¿La cantidad tiene sentido? Si no, 400

  const conexion = await db.getConnection();
  try {
    // empezar
    const [sale] = await conexion.execute(
      'UPDATE sectores SET fusibles = fusibles - ? WHERE id = ? AND fusibles >= ?',
      [cantidad, desde, cantidad],
    );
    if (sale.affectedRows === 0) throw new Error('No alcanzan los fusibles');
    const [entra] = await conexion.execute('UPDATE sectores SET fusibles = fusibles + ? WHERE id = ?', [cantidad, hasta]);
    if (entra.affectedRows === 0) throw new Error('Ese sector no existe');
    // confirmar
    res.status(201).json({ desde, hasta, cantidad });
  } catch (error) {
    // volver atrás
    res.status(409).json({ error: error.message });
  } finally {
    conexion.release();
  }
});

app.listen(3000);
```

#### Salida esperada
```
→ POST /traspasos
← 400 Bad Request
{ "error": "La cantidad es un entero mayor que cero" }

→ POST /traspasos
← 409 Conflict
{ "error": "Ese sector no existe" }

→ POST /traspasos
← 201 Created
{ "desde": 1, "hasta": 3, "cantidad": 4 }

→ GET /sectores
← 200 OK
[
  { "nombre": "norte", "fusibles": 6 },
  { "nombre": "sur", "fusibles": 2 },
  { "nombre": "este", "fusibles": 4 }
]
```

#### Solución
```javascript
import express from 'express';
import { db } from './db.js';

const app = express();
app.use(express.json());

app.get('/sectores', async (req, res) => {
  const [filas] = await db.query('SELECT nombre, fusibles FROM sectores ORDER BY id');
  res.json(filas);
});

app.post('/traspasos', async (req, res) => {
  const { desde, hasta, cantidad } = req.body;
  if (!Number.isInteger(cantidad) || cantidad <= 0) return res.status(400).json({ error: 'La cantidad es un entero mayor que cero' });

  const conexion = await db.getConnection();
  try {
    await conexion.beginTransaction();
    const [sale] = await conexion.execute(
      'UPDATE sectores SET fusibles = fusibles - ? WHERE id = ? AND fusibles >= ?',
      [cantidad, desde, cantidad],
    );
    if (sale.affectedRows === 0) throw new Error('No alcanzan los fusibles');
    const [entra] = await conexion.execute('UPDATE sectores SET fusibles = fusibles + ? WHERE id = ?', [cantidad, hasta]);
    if (entra.affectedRows === 0) throw new Error('Ese sector no existe');
    await conexion.commit();
    res.status(201).json({ desde, hasta, cantidad });
  } catch (error) {
    await conexion.rollback();
    res.status(409).json({ error: error.message });
  } finally {
    conexion.release();
  }
});

app.listen(3000);
```

#### Al superarla
Las cuatro puertas se cierran. **Clac, clac, clac, clac.** El Falsario queda del lado de afuera, con la mano todavía en el aire y una frase sin terminar.

No se enoja. Hace una reverencia. —Muy bien escrito —reconoce—. De verdad. —Y mientras se aleja, sin darse vuelta:— ¿Y cómo saben **quién** les escribe? ¿Le miran la cara a alguien? La próxima no voy a tocar las fichas. La próxima voy a venir siendo **uno de ustedes**.

Se saca la máscara de papel, la deja doblada sobre un estante y se va. Abajo de la máscara había otra.

Perpetua cuenta las fichas. Están todas. También la sexta, la que faltaba: volvió sola a su cajón. No es un farol. Es un pedido viejo, de hace trece años, escrito por **el Vidriero**.

Telma la lee. Se la guarda. Por primera vez desde que Nima la conoce, los ocho brazos le quedan quietos.

—Mañana —dice— vamos a hablar de **credenciales**.

#### Imagen
- Cuatro puertas de hierro que se cierran; el Falsario, del otro lado, hace una reverencia; sobre un estante queda su máscara de papel doblada.
- Nima, Perpetua, Lucio, Rulo y Gheco, del lado de adentro.
- Telma, aparte, sostiene una ficha antigua que le ilumina la cara.
