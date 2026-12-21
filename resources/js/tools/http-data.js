// Los códigos de respuesta HTTP (Herramientas → Códigos HTTP y errores): lo que quiere decir cada uno, cuándo se usa y cómo
// se manda en Express y en PHP. `seen` es el nodo del curso de Node donde aparece por primera vez (D142); los demás cursos
// que hablan con una API (PHP, JavaScript, React) usan los mismos números.

export const GROUPS = [
    { key: '2', title: '2xx · Salió bien', tone: 'success' },
    { key: '3', title: '3xx · Está en otro lado, o no cambió', tone: 'info' },
    { key: '4', title: '4xx · El error es de quien pide: «corregí tu pedido»', tone: 'warning' },
    { key: '5', title: '5xx · El error es del servidor: «no es culpa tuya»', tone: 'danger' },
];

/** `body: false`: ese código no lleva cuerpo, y lo que se mande no llega. */
export const CODES = [
    { code: 200, name: 'OK', means: 'Salió bien, y acá está la respuesta.', when: 'Un GET que encontró lo que pedían, o un PUT o PATCH que devuelve cómo quedó. Una lista vacía también es 200, con []: no es un 404.', seen: 'R01-N01' },
    { code: 201, name: 'Created', means: 'Se creó algo nuevo.', when: 'Después de un POST que guardó. Se contesta lo que se creó (con su id) y, si se puede, la cabecera Location con su dirección.', seen: 'R01-N03', express: "res.status(201).location(`/faroles/${id}`).json(farol);", php: "http_response_code(201);\nheader(\"Location: /faroles/$id\");\necho json_encode($farol);" },
    { code: 204, name: 'No Content', means: 'Salió bien, y no hay nada que mostrar.', when: 'Después de un DELETE, o de un PUT que no devuelve nada.', body: false, seen: 'R01-N03', express: 'res.status(204).end();', php: 'http_response_code(204);' },
    { code: 301, name: 'Moved Permanently', means: 'Se mudó para siempre: usá la dirección nueva.', when: 'Cuando cambia una dirección y no querés romper los enlaces viejos. Los buscadores aprenden la nueva.', seen: 'R01-N03', express: "res.redirect(301, '/faroles');", php: "header('Location: /faroles', true, 301);" },
    { code: 302, name: 'Found', means: 'Por ahora está en otro lado.', when: 'Una redirección de un rato: después de entrar, ir al panel. Es lo que hace redirect() si no le decís el número.', express: "res.redirect('/panel');", php: "header('Location: /panel');" },
    { code: 304, name: 'Not Modified', means: 'No cambió desde la última vez: usá tu copia.', when: 'Lo arma el servidor solo cuando el navegador pregunta si cambió (ETag). Casi nunca se manda a mano.', body: false, seen: 'R01-N03' },
    { code: 400, name: 'Bad Request', means: 'Los datos vinieron mal o faltan.', when: 'Falta un campo, un número vino como texto, el JSON está mal escrito. express.json() ya contesta 400 si el JSON no se puede leer.', seen: 'R01-N03', express: "res.status(400).json({ error: 'Falta la calle' });", php: "http_response_code(400);\necho json_encode(['error' => 'Falta la calle']);" },
    { code: 401, name: 'Unauthorized', means: 'No sé quién sos: identificate.', when: 'No mandó el pase (token), venció o es falso. En el login, si el usuario no existe o la clave está mal, también 401, y con el mismo mensaje para los dos.', seen: 'R01-N05', express: "res.status(401).json({ error: 'Tenés que entrar' });", php: "http_response_code(401);\necho json_encode(['error' => 'Tenés que entrar']);" },
    { code: 403, name: 'Forbidden', means: 'Sé quién sos, y esto no lo podés hacer.', when: 'Entró bien, pero no es administrador, o el dato es de otro. En la puerta de un club: 401 es «mostrame el carnet»; 403, «ya lo vi, y esta sala es solo para la comisión».', seen: 'R05-N04', express: "res.status(403).json({ error: 'Solo el administrador' });", php: "http_response_code(403);\necho json_encode(['error' => 'Solo el administrador']);" },
    { code: 404, name: 'Not Found', means: 'Eso no existe.', when: 'La dirección no existe, o pidieron /faroles/9 y no hay farol 9. Va también al final de todas las rutas, para lo que no encontró nadie.', seen: 'R01-N03', express: "res.status(404).json({ error: 'No existe ese farol' });", php: "http_response_code(404);\necho json_encode(['error' => 'No existe ese farol']);" },
    { code: 405, name: 'Method Not Allowed', means: 'La dirección existe, pero ese verbo no va.', when: 'Un DELETE a una dirección que solo se lee. Se puede avisar cuáles sí, con la cabecera Allow.', seen: 'R01-N03', express: "res.status(405).set('Allow', 'GET, POST').json({ error: 'Acá solo GET y POST' });", php: "http_response_code(405);\nheader('Allow: GET, POST');" },
    { code: 409, name: 'Conflict', means: 'Choca con lo que ya hay: un dato repetido, o algo que está en uso.', when: 'Ese nombre o ese mail ya está tomado (en MySQL, ER_DUP_ENTRY), o se quiere borrar algo que otros están usando.', seen: 'R03-N03', express: "res.status(409).json({ error: 'Ese mail ya está registrado' });", php: "http_response_code(409);\necho json_encode(['error' => 'Ese mail ya está registrado']);" },
    { code: 413, name: 'Payload Too Large', means: 'Lo que mandaste es demasiado grande.', when: 'Un archivo o un cuerpo que pasa el tope. express.json() lo contesta solo si el cuerpo pasa su límite (100 kB).' },
    { code: 415, name: 'Unsupported Media Type', means: 'No entiendo ese formato.', when: 'Mandaron XML o un formulario donde se espera JSON (falta Content-Type: application/json).' },
    { code: 418, name: "I'm a teapot", means: 'Soy una tetera. Es un chiste de 1998.', when: 'Nunca en serio. En el curso aparece para ver de dónde salió cada respuesta.', seen: 'R02-N01' },
    { code: 422, name: 'Unprocessable Content', means: 'Se entiende el pedido, pero los datos no cumplen las reglas.', when: 'Algunas API (Laravel, por ejemplo) lo usan para los errores de validación en lugar de 400. Elegí uno y usá siempre el mismo.', express: "res.status(422).json({ errores });", php: "http_response_code(422);\necho json_encode(['errores' => $errores]);" },
    { code: 429, name: 'Too Many Requests', means: 'Demasiados pedidos: esperá un poco.', when: 'El límite de intentos: alguien prueba claves sin parar. Se puede avisar cuándo volver con Retry-After.', seen: 'R05-N06', express: "res.status(429).json({ error: 'Probá de nuevo en un minuto' });", php: "http_response_code(429);\nheader('Retry-After: 60');" },
    { code: 500, name: 'Internal Server Error', means: 'Algo se rompió acá.', when: 'Un error que nadie esperaba. Al cliente se le dice algo general; el detalle (tablas, carpetas) se anota en la consola, para vos, y nunca sale.', seen: 'R01-N03', express: "res.status(500).json({ error: 'Error en el servidor' });", php: "http_response_code(500);\necho json_encode(['error' => 'Error en el servidor']);" },
    { code: 502, name: 'Bad Gateway', means: 'El que está adelante no pudo hablar con tu servidor.', when: 'Lo contesta el intermediario (Nginx, el hosting) cuando tu programa está caído o contestó cualquier cosa. Si lo ves, mirá si tu servidor arrancó.' },
    { code: 503, name: 'Service Unavailable', means: 'Estoy caído o en mantenimiento.', when: 'El servidor anda, pero no puede atender: la base no responde, o está en mantenimiento. Un /salud honesto lo contesta si la base está caída.', seen: 'R06-N02', express: "res.status(503).json({ error: 'La base no responde' });", php: "http_response_code(503);" },
    { code: 504, name: 'Gateway Timeout', means: 'Tu servidor tardó demasiado en contestar.', when: 'Lo contesta el intermediario. Una consulta lentísima o un pedido que nunca llama a res.json.' },
];

/** Las dudas de siempre, con la respuesta corta. */
export const DOUBTS = [
    { q: '¿401 o 403?', a: '401 si no sé quién sos (sin pase, vencido, falso). 403 si ya sé quién sos y no podés.' },
    { q: '¿400 o 500?', a: 'Si mandaron algo mal, es de ellos: 400. Si falló tu código o la base, es tuyo: 500. Un servidor bien hecho no se cae por lo que le manden.' },
    { q: '¿404 o 200 con []?', a: 'Una lista vacía es 200 y []. 404 es para una cosa puntual que no existe (/faroles/9) o una dirección que no existe.' },
    { q: '¿400 o 422?', a: 'Los dos sirven para datos que no cumplen las reglas. El curso de Node usa 400; Laravel usa 422. Lo importante es usar siempre el mismo.' },
    { q: '¿400 o 409?', a: '400: el dato está mal escrito. 409: el dato está bien, pero choca con lo que ya hay (repetido).' },
    { q: '¿El login con clave mala?', a: '401, con el mismo mensaje si el usuario no existe: así nadie averigua qué mails están registrados.' },
    { q: '¿Y el error adentro de un 200?', a: 'No: «200 OK { error: … }» engaña a quien mira el número. Si falló, el número lo dice.' },
    { q: '¿fetch lanza un error con un 404 o un 500?', a: 'No. fetch solo falla si no hay red. Hay que mirar respuesta.ok (true del 200 al 299) o respuesta.status.' },
];

/** Para buscar: el número, el nombre o lo que quiere decir. */
export function searchCodes(query) {
    const q = query.trim().toLowerCase();
    if (!q) return CODES;
    // Un número (o 4xx) busca por el código; lo demás, también en lo que dice.
    if (/^\d{1,3}$|^[1-5]x{1,2}$/.test(q)) return CODES.filter((c) => String(c.code).startsWith(q.replace(/x/g, '')));
    const plain = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const words = plain(q).split(/\s+/);
    return CODES.filter((c) => words.every((word) => plain(`${c.code} ${c.name} ${c.means} ${c.when}`).includes(word)));
}
