# Node y Express (D142) — propuesta 1, a revisar

Pedido del docente (2026-12-16): un curso aparte de **Node y Express, con REST, MySQL, bcrypt y JWT**. Es lo que más falta para cubrir Programación IV de la UTN (la carpeta `4to UTN`, que es solo lectura), y ningún curso de la plataforma lo enseña. **Sin programar.** Con tu OK se arranca por la fase 0.

> **Material base (2026-12-16):** el capítulo `31-Node-Express` de FullCursos, creado a pedido del docente para preparar a un alumno mientras tanto. Tiene 14 prácticas probadas con MariaDB y MySQL 8.4 (Node, REST, Express, MySQL, validaciones, bcrypt, JWT, roles, la API completa, la sesión en React y el repaso de los parciales). Este curso parte de ahí. Dos cosas para no olvidar: `mysql2` con MySQL 8 pide `allowPublicKeyRetrieval` en localhost, y 403 (no 401) para quien no es administrador, avisando que la cátedra contesta 401.

## 1. Qué es

El otro lado de React: la API a la que le pide los datos. El alumno sale sabiendo hacer, de punta a punta, la API de productos de la cátedra: rutas, base de datos, validaciones, claves con bcrypt, JWT y roles. Con la Senda del Almacén de los Faroles (S05 de React), tiene los dos lados del mismo pase.

**Requisitos entre cursos (D126):** JavaScript (hasta promesas y `async`/`await`). Se recomienda PHP R05 (REST) o SQL, pero no se pide: lo necesario se explica.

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

## 6. Lo que necesito que decidas

1. **¿La historia?** Recomiendo a Nima en la Central.
2. **¿JavaScript o TypeScript?** Recomiendo JavaScript, como la cátedra, y una Senda más adelante con TypeScript.
3. **¿Es un curso con abono propio?** Recomiendo que sí, como React.
4. **¿Arranco por la fase 0?** Sin el motor no se puede escribir ninguna micro-misión, y ahí se ve si Express entra entero.
