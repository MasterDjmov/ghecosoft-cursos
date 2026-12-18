# Node y Express (D142) — fases 0, 1 y 2 hechas, a probar

Pedido del docente (2026-12-16): un curso aparte de **Node y Express, con REST, MySQL, bcrypt y JWT**. Es lo que más falta para cubrir Programación IV de la UTN (la carpeta `4to UTN`, que es solo lectura), y ningún curso de la plataforma lo enseña. **Las fases 0, 1 y 2 están hechas y a probar:** el motor y *Herramientas → La Central* (§ 7), la Clase 0 con R01 (§ 8), y Express y la base de datos (§ 9). Se sube como **Próximamente**. Falta tu OK para la fase 3.

> **Material base (2026-12-16):** el capítulo `31-Node-Express` de FullCursos, creado a pedido del docente para preparar a un alumno mientras tanto. Tiene 14 prácticas probadas con MariaDB y MySQL 8.4 (Node, REST, Express, MySQL, validaciones, bcrypt, JWT, roles, la API completa, la sesión en React y el repaso de los parciales). Este curso parte de ahí. Dos cosas para no olvidar: `mysql2` con MySQL 8 pide `allowPublicKeyRetrieval` en localhost, y 403 (no 401) para quien no es administrador, avisando que la cátedra contesta 401.

## 1. Qué es

El otro lado de React: la API a la que le pide los datos. El alumno sale sabiendo hacer, de punta a punta, la API de productos de la cátedra: rutas, base de datos, validaciones, claves con bcrypt, JWT y roles. Con la Senda del Almacén de los Faroles (S05 de React), tiene los dos lados del mismo pase.

**Requisitos entre cursos (D126):** ninguno obligatorio por ahora (§ 8). Se recomienda JavaScript (hasta promesas y `async`/`await`). Se recomienda PHP R05 (REST) o SQL, pero no se pide: lo necesario se explica.

## 2. Cómo corre, sin ejecutar nada en el servidor

Es la decisión de fondo. El alumno escribe un servidor, y la regla de la plataforma es que su código corre solo en su navegador. Entonces el servidor **también vive en la caja**:

| Pieza | Cómo | 
|---|---|
| El código | la caja de JavaScript que ya existe (`sandbox="allow-scripts"`, sin red), **sin sumarle ningún permiso** |
| `express` | el Express 5 de verdad, empaquetado como se hizo con React, recibiendo pedidos de mentira. Si no se deja empaquetar, uno propio con lo que usa el curso |
| `app.listen(3000)` | no abre ningún puerto: deja la API lista para recibir pedidos en la caja |
| `mysql2/promise` | la misma forma de usarlo (`db.execute('… WHERE id = ?', [id])`), sobre el SQLite en WebAssembly que ya usan las micro-misiones de SQL |
| `jsonwebtoken`, `bcrypt` | JWT con HS256 de verdad (ya está hecho y probado en el Puerto, para la Senda S05); bcrypt en JavaScript puro |
| `express-validator`, `passport-jwt`, `cors` | los de verdad, si entran en el paquete |
| Cómo se comprueba | una lista de **pedidos** (`GET /productos`, `POST /productos` con su cuerpo y su pase) y lo que contestó cada uno: código, cuerpo y cabeceras |
| La pantalla | un panel como Postman: el alumno arma un pedido, lo manda y ve la respuesta. También lee archivos `.http`, como los de la cátedra |
| En su compu | «Para la compu»: un `.zip` con el proyecto, `.env` de ejemplo y el `.sql` de MySQL, en Windows y en Linux |

**Lo que hay que decirle al alumno:** la base de la caja habla casi el mismo SQL que MySQL, no exactamente el mismo. Donde cambie algo (`AUTO_INCREMENT`, fechas), se muestra lo de MySQL y se practica en la compu.

## 3. El temario

| Rama | Nodos | Qué se ve |
|---|---|---|
| **R00 · Clase 0** | 1 | Node fuera del navegador, `package.json`, `npm`, módulos (`import`), el primer «Hola mundo». Requisitos: Node, VS Code, un cliente HTTP y MySQL o MariaDB, en Windows y Linux |
| **R01 · HTTP y REST** | 5 + jefe | pedido y respuesta, verbos, códigos, JSON y XML, recursos y rutas bien nombradas, **las 6 restricciones de REST y sus beneficios**, body, query y params |
| **R02 · Express** | 6 + jefe | rutas, `req` y `res`, `Router`, `express.json()`, **middleware y su orden**, errores en un solo lugar, CRUD en memoria |
| **R03 · La base** | 6 + jefe | conexión y `.env`, `SELECT` con `?` (y por qué: **inyección SQL**), filtros, `INSERT`/`UPDATE`/`DELETE`, `JOIN`, **tabla intermedia**, transacciones, paginar y ordenar |
| **R04 · Validar** | 3 + jefe | `express-validator`, 400, 404 y 409, mensajes útiles, capas (rutas, servicio, datos) |
| **R05 · La seguridad** | 6 + jefe | hash y cifrado, **bcrypt**, registro y login, **JWT**, `passport-jwt`, roles (401 y 403), CORS, límites de intentos, no mostrar datos sensibles |
| **R06 · Publicar y probar** | 3 + jefe | pruebas de la API, `helmet`, variables de entorno, subirla a un servidor; la API entera conectada con un React |
| **Senda** | 4 | **La Biblioteca de exámenes**: preguntas de verdadero o falso como las de la cátedra, con el porqué de cada trampa |

Son unos 40 nodos. Para llegar a un recuperatorio alcanza con **R01, R02, R03 y R05**, así que se escriben en ese orden y R04 después.

De la guía de la cátedra salen los temas marcados en negrita como «salen siempre». El flujo de Git va en su propio curso ([GIT.md](GIT.md)).

## 4. La historia (tres caminos)

1. **Nima crece (recomendada).** JavaScript salió de la Feria: Nima, ya más grande y con un traje con líneas de neón, llega a **la Central**, la ciudad subterránea que manda la luz a todas las ferias. Es la etapa 2 que hoy le falta en la [línea de tiempo](historias/LINEA-DE-TIEMPO.md), y cuenta justo el tema: JavaScript que sale del navegador. La moneda: **fusibles**.
2. **Nilo vuelve.** Ya tiene el Puerto y los mensajeros, pero está reservado para Laravel.
3. **Herminia y Fausto**, del Almacén de los Faroles: se abre el Almacén por dentro. Conecta muy bien con la Senda, pero pide un héroe nuevo.

## 5. Las fases

| Fase | Qué | Se prueba con |
|---|---|---|
| **0** | El motor: Express, la base y los pedidos en la caja, en *Herramientas*, sin curso | la API de productos de la cátedra, sin cambiarle una línea (salvo los `import` que no entren) |
| **1** | R00 y R01, con su historia | una clase |
| **2** | R02 y R03 | un CRUD entero |
| **3** | R05 y después R04 | el parcial de la cátedra |
| **4** | R06, la Senda y «Para la compu» | la API en la compu de un alumno |
| **5** | Imágenes, ítems, enciclopedia, mapa y simulación | [ALTA-DE-CURSOS-Y-PERSONAJES.md](ALTA-DE-CURSOS-Y-PERSONAJES.md) |

## 6. Lo que se decidió

El docente dio el OK para arrancar (2026-12-16) y se tomaron las cuatro recomendaciones. La historia y el lenguaje todavía se pueden cambiar: el motor no depende de ellos.

1. **¿La historia?** Recomiendo a Nima en la Central.
2. **¿JavaScript o TypeScript?** Recomiendo JavaScript, como la cátedra, y una Senda más adelante con TypeScript.
3. **¿Es un curso con abono propio?** Recomiendo que sí, como React.
4. **¿Arranco por la fase 0?** Sin el motor no se puede escribir ninguna micro-misión, y ahí se ve si Express entra entero.

## 7. La fase 0, hecha (a probar)

**Express entró entero**, sin escribir uno propio: son los paquetes de npm de verdad, con una versión de navegador de los módulos de Node que usan.

| Pieza | Dónde |
|---|---|
| Los módulos de Node (`http`, `fs`, `crypto`, `stream`, `node:test`, `node:assert`…) | `resources/node-caja/node/` |
| `mysql2` sobre SQLite: traduce el SQL de MySQL y contesta con sus tipos, cabeceras y códigos de error | `resources/node-caja/mysql-sql.js` y `mysql.js` |
| Los pedidos `.http` (variables, `# @name`, `{{login.response.body.token}}`) y la lectura del `.env` | `resources/node-caja/caja.js` |
| El armado del paquete | `scripts/build-node-toolchain.mjs` → `public/toolchains/node/` (Express, 420 KB; la base, 600 KB, que se baja solo si el código la usa). Lo corre `deploy.sh`. **Al cambiar algo ahí, subir `NODE_VERSION`** en `runners/node-config.js`, para que los navegadores no usen el viejo |
| El ejecutor | `resources/js/runners/node.js` + `js-sandbox/nodo.js`, en la misma caja de JavaScript, sin sumarle ningún permiso |
| La pantalla | *Herramientas → La Central* (`NodeTool`, `<x-node-board>`, `resources/js/tools/node-board.js`), con 5 ejemplos en `resources/node-caja/ejemplos/` |

**Con qué se probó:**

- Los 16 programas y archivos de prueba del capítulo 31 de FullCursos corren **sin cambiarles una línea**, con los mismos resultados que en Node con MariaDB (`probar-cap31.mjs`).
- La API final de la cátedra arranca y contesta sin tocarla, con sus archivos `.http`. De paso: en su `usuarios.js`, un `POST /usuarios` sin pase da 500 (lee `req.user.esAdmin` y no hay `req.user`), no 401.
- 104 consultas dan lo mismo que en una MariaDB de verdad: filas, tipos, `insertId` y códigos de error (`probar-base.mjs`). Donde MySQL 8 y MariaDB no coinciden, se sigue a MySQL 8.

**Lo que cambia respecto de la compu** (hay que decírselo al alumno donde toque):

- La base no tiene procedimientos, vistas ni disparadores, y `ALTER TABLE` solo agrega y saca columnas. Una transacción abierta bloquea la base entera, no las filas.
- El reloj de la caja arranca el 2 de marzo de 2026 y el azar es fijo: así un JWT o una sal de bcrypt salen siempre iguales y se puede comparar la salida.
- bcrypt es JavaScript puro: con 12 vueltas tarda alrededor de un segundo por clave. En las micro-misiones conviene usar 10 o menos.
- No hay `require`, `http.request`, WebSocket, procesos ni firmas con par de llaves (RS256).
- El `.env` se lee solo; en la compu hace falta `--env-file=.env`.

## 8. La fase 1, hecha (a probar)

**El contenido**, en [cursos/node/](../cursos/node/): la Clase 0 (7 micro-misiones, con los Requisitos de Node, VS Code y MySQL en Windows y Linux) y **R01 · HTTP y REST** (5 nodos y el jefe, 29 micro-misiones). La historia, en [historias/node.md](historias/node.md).

| Nodo | Qué se ve |
|---|---|
| R00-N01 | Node y el navegador, módulos, `package.json`, `await readFile`, `.env`, el primer servidor |
| R01-N01 | pedido y respuesta, las partes de una URL, `.http`, `req.method`, `Content-Type`, contestar siempre |
| R01-N02 | los cinco verbos, el cuerpo, PUT o PATCH, seguro e idempotente |
| R01-N03 | 404, 201, 204, 400, 401, 403, 405, 409 y 500; `try` y `catch` |
| R01-N04 | recursos y rutas, ruta, query y cuerpo, JSON y XML, la tabla intermedia |
| R01-N05 | las seis restricciones (cuatro, funcionando en un servidor), beneficios y costos, y un verdadero o falso como el del examen |
| R01-N06 | jefe, el Contestador: una API entera, en cuatro fases sobre el mismo servidor |

**Cómo es una micro-misión:** un proyecto chico. El alumno escribe un archivo (casi siempre `index.js`; en siete, `pedidos.http` o `package.json`), ve los otros y los pedidos que le van a mandar, y al ejecutar sale cada pedido con su respuesta, comparada renglón por renglón. Formato: [FORMATO-CURSO.md](FORMATO-CURSO.md), **Node**.

**Con qué se probó:** `node scripts/node-micro/probar-curso.mjs cursos/node` (36 soluciones y 6 ejemplos; ningún código inicial las resuelve), `probar-nodo.mjs` (un nodo entero en Chrome, en la plataforma) y `NodeCourseTest`.

**Decidido al escribirla:**
- R01 usa `node:http`, **sin Express**: es como trabaja el capítulo 31, y al llegar a R02 se entiende qué le ahorra.
- JavaScript **se recomienda y no se exige**: quien cursa Programación IV en la UTN puede entrar directo. Si preferís exigirlo, es un renglón (`requiere: javascript:…`) en `00-curso.md`.

**Falta:** nada de la fase 5 (hecha el 2026-12-18, ver § 10).

## 9. La fase 2, hecha (a probar)

**R02 · Express** (6 nodos y el jefe, 34 micro-misiones) y **R03 · La base de datos** (7 nodos y el jefe, 39). El curso va por **22 nodos y 109 micro-misiones**.

| Nodo | Qué se ve |
|---|---|
| R02-N01 | `express()`, `app.get` y los otros verbos, `res.json`, `res.status`, el 404 propio, el orden de las rutas |
| R02-N02 | `req.params`, `req.query`, `express.json()` y `req.body`; los tipos, el cero que sí vino, `Number.isInteger` |
| R02-N03 | el CRUD en memoria: 201 con `Location`, PATCH con valores por defecto, borrar, no guardar `req.body` entero |
| R02-N04 | middlewares: `next()`, guardias en una ruta, pasar datos por `req`, el orden |
| R02-N05 | `Router`, un guardia para todo un grupo, rutas y datos en archivos separados |
| R02-N06 | el manejador de cuatro parámetros, errores con `status`, `async` en Express 5, no mostrar el detalle |
| R02-N07 | jefe, el Ogro de la Cinta Desordenada |
| R03-N01 | qué es una base, `createPool`, el `.env`, `SELECT`, `WHERE`, `ORDER BY`, `COUNT` |
| R03-N02 | los `?` y `execute`, `LIKE`, la **inyección SQL** |
| R03-N03 | `INSERT`, `UPDATE`, `DELETE`, `insertId`, `affectedRows`, el repetido (409) |
| R03-N04 | filtros opcionales, `LIMIT` y `OFFSET`, total y páginas, ordenar con una lista propia |
| R03-N05 | uno a muchos: `JOIN`, `LEFT JOIN` con `GROUP BY`, las claves foráneas (400 y 409) |
| R03-N06 | muchos a muchos: la **tabla intermedia**, desde los dos lados y sin mostrarla en la ruta |
| R03-N07 | transacciones: una sola orden, `commit` y `rollback`, `release` en `finally`, ACID |
| R03-N08 | jefe, el Falsario: cuatro puertas (valor, nombre, campos y trámite) |

**Con qué se probó:** las 109 soluciones y los 19 ejemplos en la caja (`probar-curso.mjs`, que ahora con `--fill` también escribe la salida de los ejemplos), los nodos de la fase en Chrome (`probar-nodo.mjs`) y `NodeCourseTest`.

**Decidido al escribirla:**
- R03 tiene **un nodo más** que el temario de § 3: la tabla intermedia y las transacciones van aparte, para no juntar dos temas difíciles.
- El SQL que hace falta **se explica acá**, desde `SELECT`. No se pide ningún curso antes.
- Con `LIMIT ? OFFSET ?` se usa `db.query`: hay versiones de MySQL que no lo aceptan en una consulta preparada.

**Al activarlo:** además de publicarlo en *Admin → Cursos*, pasar `proximamente` a `no` en `cursos/node/00-curso.md`; si no, la próxima importación lo vuelve a poner en Próximamente.

## 10. El texto, completo (a probar)

El docente pidió terminar todo el texto de una vez (2026-12-16), porque lo necesita para preparar alumnos. El curso queda en **41 nodos y 194 micro-misiones**.

| Rama | Qué se ve |
|---|---|
| **R04 · Validar** (4 nodos, 19 micro-misiones) | `express-validator`: reglas del cuerpo, la ruta y la query, reglas propias, `matchedData`; las capas (rutas, servicio y datos) |
| **R05 · La seguridad** (7 nodos, 34) | hashear y bcrypt, registro y login, JWT por dentro, el guardia del pase, `passport-jwt`, roles y dueño del dato, CORS y límite de intentos |
| **R06 · Probar y publicar** (4 nodos, 19) | `node:test`, configuración por entorno, `helmet`, la bitácora, servir la página, el proxy, qué no se sube; jefe: `Promise.all`, caché y topes |
| **S01 · La Biblioteca de exámenes** (senda, 4 nodos, 13) | repaso para rendir: verdadero o falso, opciones, verbo, ruta y código, leer código sin ejecutarlo, encontrar errores, y el login de memoria. Cada error trae su porqué |

**Decidido al escribirlo:**
- Las preguntas de la Senda son **propias**, con el estilo del parcial; no se copió ninguna del material de la cátedra.
- Se corrigen con un `corregir.js` que el alumno puede abrir, y ahí están las respuestas. Es para practicar, no para evaluar.
- La Senda cuelga del jefe de R05: no hace falta publicar la API para ponerse a repasar.
- Un archivo de pruebas (`app.test.js`) puede ser lo que escribe el alumno, sin `index.js`.

**Con qué se probó:** las soluciones y los ejemplos en la caja (`probar-curso.mjs`), los 19 nodos nuevos en Chrome (`probar-nodo.mjs`), `NodeCourseTest` y el repaso de palabras nuevas.

**Falta:**
- **«Para la compu»**: el `.zip` de cada ejercicio con el proyecto, el `.env.example` y el `.sql` de MySQL (es código, no texto).
- **Fase 5**, hecha salvo su temporada en las Crónicas en Inglés: las 15 hojas, las 194 escenas, el logo y el fusible (2026-12-17); y el 2026-12-18, con Stitch:
  - **Nima jugable**, etapa 2 (`protagonists.node`, slug `nima-central`, «Operadora de la Central»), con sus 6 aspectos: La Recién Bajada, Auriculares de Cobre, Silbato del Expreso, Llave del Archivo, Pase con Sello y La que Contesta (`public/img/protagonistas/nima-central/`).
  - **La tienda**: el vagón comedor del Expreso, con Quirque (desde R02-N01): 13 ítems, 3 de taller y 4 recetas (`GameItems`, `config/game.php`).
  - **Los premios de los 7 jefes** (`item:` en su última micro-misión): el Bracito del Contestador, el Silbato de Jefe de Andén, la Máscara de Papel, la Valija de Cuatro Fondos, la Pluma de Tinta Verde, la Guirnalda del Dragón y el Reloj de Arena de la Esfinge.
  - Las imágenes de los 23 ítems, en `cursos/node/items/`.
  - **Las expediciones** por 12 lugares de la Central (desde R01-N04, cuando Rulo dibuja el primer mapa), con el mapa en `img/mundos/central/mapa.webp`.
  - El fondo de la Central (`marca/mundo_telma.webp`) y el medallón de Telma.
- Nada más de texto: el súper test (`app:simulate-course node`, con el curso publicado en local) ya pasó: 5 alumnos, 41 nodos y los 9 controles bien.
