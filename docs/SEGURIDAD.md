# Seguridad de los ejecutores (D144)

2026-12-18, pedido del docente: «que mediante esos IDEs no se pueda acceder a partes no permitidas, y si ocurre, alertar al admin».

## 1. Qué se cuida
El código del alumno **nunca** corre en el servidor: corre en el navegador (o, Java, en la compu) de quien lo ejecuta. El peligro no es el servidor sino **la sesión de quien ejecuta**. La corrección asistida (D73) ejecuta cada entrega sola al abrirla, en el navegador del docente o del administrador; también se ejecuta el código de las consultas (*Admin → Mensajes*) y de Mis prácticas. Un programa que pudiera hacer pedidos a la plataforma desde ahí lo haría **con la sesión del administrador**: ver alumnos, aprobar pagos, cambiar claves.

Con Java el riesgo era más grande: el ejecutor corre en la compu del docente, que tiene el alias SSH a producción.

## 2. La caja de cada lenguaje

| Lenguaje | Dónde corre | Qué lo encierra |
|---|---|---|
| HTML y CSS | `<iframe sandbox="">` | sin JavaScript, sin origen, CSP sin red |
| JavaScript, TypeScript, React, React Native, Node | `<iframe sandbox="allow-scripts">` | origen opaco (no ve cookies ni sesión), CSP sin red ni `eval`, mundo virtual |
| Python | Web Worker (Pyodide) | **cierre** (§ 3) antes de ejecutar; un worker nuevo para cada ejecución |
| C# | Web Worker (.NET) | **cierre** después de compilar y antes de ejecutar |
| PHP | Web Worker (php-wasm) | sin red de fábrica (sin websockets) y además **cierre** |
| C y C++ | Web Worker (WASI) | solo WASI (sin red ni JavaScript) y además **cierre** |
| Juegos con SDL3 | Web Worker | **cierre** antes de instanciar; la red del juego es de mentira y pasa por la página |
| SQL | Web Worker (sql.js) | base vacía en memoria y **cierre** |
| Ensamblador y Git | simuladores en JavaScript | no ejecutan nada del alumno como código |
| Java | `scripts/JavaRunner.java` en la compu | **bubblewrap** (§ 4); solo escucha en 127.0.0.1 y a los orígenes exactos |

## 3. El cierre de los workers
`resources/js/workers/lockdown.js`. Los workers son del mismo origen que la plataforma: antes, `import js; js.fetch('/admin')` en Python o un `HttpClient` en C# llegaban a la plataforma con la sesión. Justo antes de correr el código del alumno (cuando el ejecutor ya bajó todo lo que necesita), el cierre reemplaza para siempre `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `importScripts`, `Worker`, `SharedWorker`, `BroadcastChannel`, `caches`, `indexedDB`, `Notification`, `RTCPeerConnection` y `navigator.storage`, en el objeto global y en toda su cadena de prototipos, con propiedades no configurables: no se pueden redefinir ni recuperar desde el prototipo.

Cada intento se avisa a la página (`blocked`), que lo manda a la plataforma (`resources/js/security-report.js` → `POST /seguridad/intento`).

El ejecutor de C# guarda su propio `fetch` antes del cierre, para seguir bajando lo suyo; el código del alumno no lo alcanza.

Lo que queda: `import()` de un módulo, que solo hace GET y no deja leer la respuesta (salvo que sea JavaScript). Las rutas GET de la plataforma no cambian nada.

Prueba: `node scripts/seguridad/probar-cajas.mjs` (Chrome, plataforma local en el puerto 8123). Prueba los intentos de salir en Python, C# y PHP, y que los programas normales sigan andando en Python, C#, PHP, C y SQL. Correrla después de tocar `resources/js/workers/` o los ejecutores.

## 4. Java en una caja (JavaRunner versión 4)
En Linux, `javac` y `java` corren dentro de **bubblewrap** (`bwrap`):
- sin red;
- sin la carpeta personal (`/home` y `/root` vacíos: no ve `.ssh` ni nada del docente);
- sistema en modo lectura;
- sus propios procesos;
- sin variables de entorno;
- solo la carpeta de trabajo con permiso de escritura.

Al terminar se matan los procesos hijos que hayan quedado. `/ping` y `/run` dicen `"sandbox": "bwrap"` o `"none"`.

Si bubblewrap no está, el ejecutor avisa al arrancar (`sudo apt install bubblewrap`). En Windows y Mac corre sin caja: ahí ejecuta el alumno su propio código. Con `--sin-caja` se desactiva a propósito.

La corrección asistida **no ejecuta sola** una entrega de Java si el ejecutor no está en la caja: avisa y espera el botón *Volver a probar*.

Después de cambiar el ejecutor en la compu del docente: `systemctl --user restart javarunner`.

## 5. Avisos al administrador
Dos clases de incidentes (`security_incidents`, `App\Services\SecurityWatch`):
- **Intento bloqueado al ejecutar**: lo avisa la caja.
  - Gravedad **alta** si lo ejecutaba el staff: era código de otra persona usando su sesión.
  - Gravedad **media** si era el propio alumno.
- **Código sospechoso guardado**: al entregar, guardar en Mis prácticas, comprobar una micro-misión o mandar una consulta, `App\Support\CodeScanner` busca órdenes para salir de la caja. Por ejemplo:
  - en Python: `import js`, `pyodide`, `pyfetch`;
  - en C#: `JSHost`, `JSImport`, `Process.Start`;
  - en Java: `Runtime.exec`, `ProcessBuilder`, `user.home`, `.ssh`, `System.getenv`;
  - en PHP: `shell_exec`, `system`, `exec`, `proc_open`.

  Lo que enseñan los cursos no salta: `os`, `input`, el `->exec` de PDO, `system("pause")` de C. El mismo código de la misma cuenta se registra una vez por hora.

Cada incidente guarda:
- la cuenta y la hora;
- la IP y el navegador;
- la página;
- el código;
- la entrega, si la hay.

Al administrador le llega a la campanita: quién, cuándo, IP, qué y dónde. Le llega a lo sumo una vez cada 10 minutos por cuenta, pero todo queda registrado. También va al log (`Seguridad: …`).

*Admin → Seguridad* (solo el administrador) muestra:
- pendientes, graves o todos;
- el código de cada incidente;
- un enlace a la ficha y a la entrega;
- *Revisado* (o todos);
- *Pausar la cuenta* (cierra su sesión y no la deja entrar, como en *Alumnos*).

Si se ve un intento de verdad: pausar la cuenta, mirar el código y lo que hizo (la ficha y sus entregas) y, si llegó a ver datos, seguir [FILTRACION.md](FILTRACION.md).

## 6. Lo que falta o se acepta
- **Pyodide se baja de un CDN** (`PYODIDE_URL`, jsDelivr) y corre en el mismo origen antes del cierre: si el CDN se comprometiera, tendría la sesión. Conviene servirlo desde la plataforma (`public/toolchains/pyodide/`), como los demás compiladores.
- **La clave SSH de la compu del docente**, con frase. Si algo llegara a la carpeta personal, no la puede usar.
- **Las micro-misiones confían en el navegador**: un alumno que sabe puede marcarlas sin resolverlas. Solo dan XP y oro (nunca monedas del curso ni aperturas): es trampa, no un agujero.
- Los ejecutores de C y C++ del alumno no se revisan con `CodeScanner`: corren solo con WASI, que no tiene ningún camino hacia afuera.
