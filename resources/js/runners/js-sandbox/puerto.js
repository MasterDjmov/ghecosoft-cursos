// El Puerto de Elefa (D115): la API de mentira de los cursos de JavaScript, TypeScript y React, con sus rutas, sus datos
// y sus errores. Lo usan dos lugares, así es uno solo:
//   - la caja (js-sandbox/world.js): javascript.js lo pone adentro del mundo virtual, en lugar de «/* @puerto */»,
//     y el fetch de mentira le pregunta acá;
//   - «Para la compu» de React (react-zip.js): va en el .zip como el servidor del Puerto de `npm run dev`.
//   - «Al celular» de React Native (expo-zip.js): va en el .zip adentro de la app, y le contesta a su fetch.
// Por eso es una sola función sin nada de afuera (ni import ni export) y la fecha y la hora se le pasan.
// Devuelve matchRoute(method, path, custom): una función (body, cookies, query, headers) => { status, body, type,
// delay, cookies? } (headers: un objeto con los nombres en minúscula), o null si el Puerto no tiene esa dirección; `custom` son las rutas propias de la micro-misión.
function crearPuerto(Fecha = Date, ahora = () => Fecha.now()) {
    const portState = {
        mensajes: [
            { id: 1, de: 'Sila', texto: '¿Dónde estás, Nima? Tu ficha sigue en el Archivo.' },
            { id: 2, de: 'Tizón', texto: 'Vi pasar las luces por las Forjas. Iban al norte.' },
        ],
        palomas: [],
        siguiente: 3,
    };
    // El Invernadero de Cristal (Senda S03 de React): las plantas de vidrio de Brizna, con sesión (la cookie
    // «invernadero»), y los errores de una API de gestión: 401 sin sesión o vencida, 404, 409 y 422 con su campo.
    const invernadero = {
        plantas: [
            { id: 1, nombre: 'Helecho de prisma', especie: 'helecho', luz: 60, floreciendo: false },
            { id: 2, nombre: 'Rosa de vitral', especie: 'rosa', luz: 35, floreciendo: false },
            { id: 3, nombre: 'Orquídea de neón', especie: 'orquídea', luz: 90, floreciendo: true },
            { id: 4, nombre: 'Cactus de cuarzo', especie: 'cactus', luz: 15, floreciendo: false },
        ],
        siguiente: 5,
    };
    const ESPECIES = ['helecho', 'rosa', 'orquídea', 'cactus', 'musgo'];
    const sesionInvernadero = (cookies) => {
        const m = String(cookies ?? '').match(/(?:^|; )invernadero=([^;]*)/);
        if (!m) return json(401, { error: 'Primero entrá al Invernadero.' });
        if (m[1] !== 'brizna-3c9e') return json(401, { error: 'La sesión venció: volvé a entrar.' });
        return null;
    };
    // La Estación de los Tranvías de Luz (Senda S04 de React): las salidas de la mañana, con filtros, orden y páginas.
    // Buscar con menos letras tarda más (más resultados), así las respuestas pueden llegar desordenadas.
    const SALIDAS = [
        ['Azul', 'Arcade de Luz', '08:05', 1], ['Roja', 'Aduana', '08:10', 2], ['Verde', 'Invernadero de Cristal', '08:20', 3],
        ['Azul', 'Talleres de Piezas', '08:25', 1], ['Roja', 'Borde', '08:40', 2], ['Violeta', 'Muelle de los Espejos', '08:45', 4],
        ['Azul', 'Núcleo Prisma', '09:00', 1], ['Roja', 'Gran Antena', '09:15', 2], ['Violeta', 'Torre del Vidriero', '09:20', 4],
        ['Azul', 'Avenidas de Carteles', '09:30', 1], ['Roja', 'Borde', '09:45', 2], ['Verde', 'Invernadero de Cristal', '10:00', 3],
        ['Azul', 'Arcade de Luz', '10:05', 1], ['Violeta', 'Muelle de los Espejos', '10:30', 4], ['Roja', 'Aduana', '10:40', 2],
        ['Azul', 'Talleres de Piezas', '11:00', 1], ['Roja', 'Gran Antena', '11:20', 2], ['Violeta', 'Torre del Vidriero', '11:45', 4],
    ].map(([linea, destino, hora, anden], i) => ({ id: i + 1, linea, destino, hora, anden }));
    const sinTildes = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const REGIONES = ['Valle', 'Forjas', 'Talleres', 'Puerto'];
    const PUESTOS = [
        { id: 1, nombre: 'Tiro al blanco', precio: 2, abierto: true },
        { id: 2, nombre: 'Pan con miel', precio: 1, abierto: true },
        { id: 3, nombre: 'La calesita', precio: 3, abierto: false },
        { id: 4, nombre: 'Títeres de luz', precio: 2, abierto: true },
    ];
    const FICHAS = Array.from({ length: 12 }, (_, i) => ({ id: i + 1, puesto: PUESTOS[i % 4].nombre, valor: (i % 3) + 1 }));
    const json = (status, body, delay = 300, extra = {}) => ({ status, body: JSON.stringify(body), type: 'application/json; charset=utf-8', delay, ...extra });

    // El Almacén de los Faroles (Senda S05 de React): la sesión con un JWT. El pase se firma y se revisa con HMAC-SHA256
    // de verdad (el mismo HS256 de cualquier servidor), escrito acá a mano porque el Puerto no puede importar nada.
    // La clave del sello está a la vista porque este Puerto es de práctica: en un servidor va en una variable de entorno.
    const SELLO = 'la-mecha-secreta-de-herminia';
    const DURACION_PASE = 900;
    const almacen = {
        usuarios: [
            { id: 1, usuario: 'herminia', clave: 'farol', esAdmin: true },
            { id: 2, usuario: 'fausto', clave: 'mecha', esAdmin: false },
        ],
        faroles: [
            { id: 1, nombre: 'Farol de esquina', cantidad: 12 },
            { id: 2, nombre: 'Farol de proa', cantidad: 3 },
            { id: 3, nombre: 'Linterna de bolsillo', cantidad: 40 },
            { id: 4, nombre: 'Lámpara de escritorio', cantidad: 7 },
        ],
        siguiente: 5,
    };
    const aBytes = (texto) => Array.from(unescape(encodeURIComponent(texto)), (c) => c.charCodeAt(0));
    const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    const base64url = (bytes) => {
        let salida = '';
        for (let i = 0; i < bytes.length; i += 3) {
            const n = (bytes[i] << 16) | ((bytes[i + 1] ?? 0) << 8) | (bytes[i + 2] ?? 0);
            salida += ABC[(n >> 18) & 63] + ABC[(n >> 12) & 63] + (i + 1 < bytes.length ? ABC[(n >> 6) & 63] : '') + (i + 2 < bytes.length ? ABC[n & 63] : '');
        }
        return salida;
    };
    const deBase64url = (texto) => {
        let n = 0, bits = 0, salida = '';
        for (const c of texto) {
            n = (n << 6) | ABC.indexOf(c);
            bits += 6;
            if (bits >= 8) {
                bits -= 8;
                salida += String.fromCharCode((n >> bits) & 255);
                n &= (1 << bits) - 1;
            }
        }
        return decodeURIComponent(escape(salida));
    };
    const sha256 = (bytes) => {
        const primos = [];
        for (let n = 2; primos.length < 64; n++) if (primos.every((q) => n % q)) primos.push(n);
        const fraccion = (x) => ((x - Math.floor(x)) * 4294967296) | 0;
        const K = primos.map((q) => fraccion(Math.cbrt(q)));
        const H = primos.slice(0, 8).map((q) => fraccion(Math.sqrt(q)));
        const largo = bytes.length * 8;
        const m = [...bytes, 128];
        while (m.length % 64 !== 56) m.push(0);
        for (let i = 7; i >= 0; i--) m.push(Math.floor(largo / 2 ** (8 * i)) & 255);
        const rot = (x, n) => (x >>> n) | (x << (32 - n));
        for (let b = 0; b < m.length; b += 64) {
            const w = Array.from({ length: 16 }, (_, i) => (m[b + 4 * i] << 24) | (m[b + 4 * i + 1] << 16) | (m[b + 4 * i + 2] << 8) | m[b + 4 * i + 3]);
            for (let i = 16; i < 64; i++) {
                const s0 = rot(w[i - 15], 7) ^ rot(w[i - 15], 18) ^ (w[i - 15] >>> 3);
                const s1 = rot(w[i - 2], 17) ^ rot(w[i - 2], 19) ^ (w[i - 2] >>> 10);
                w.push((w[i - 16] + s0 + w[i - 7] + s1) | 0);
            }
            let [a, c1, c2, d, e, f, g, h] = H;
            for (let i = 0; i < 64; i++) {
                const t1 = (h + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
                const t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & c1) ^ (a & c2) ^ (c1 & c2))) | 0;
                [h, g, f, e, d, c2, c1, a] = [g, f, e, (d + t1) | 0, c2, c1, a, (t1 + t2) | 0];
            }
            [a, c1, c2, d, e, f, g, h].forEach((v, i) => { H[i] = (H[i] + v) | 0; });
        }
        return H.flatMap((v) => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255]);
    };
    const sellar = (texto) => {
        const clave = [...aBytes(SELLO), ...Array(64).fill(0)].slice(0, 64);
        const adentro = sha256([...clave.map((x) => x ^ 54), ...aBytes(texto)]);
        return base64url(sha256([...clave.map((x) => x ^ 92), ...adentro]));
    };
    const hacerPase = ({ id, usuario, esAdmin }) => {
        const segundos = Math.floor(ahora() / 1000);
        const lamina = (datos) => base64url(aBytes(JSON.stringify(datos)));
        const texto = `${lamina({ alg: 'HS256', typ: 'JWT' })}.${lamina({ sub: id, usuario, esAdmin, iat: segundos, exp: segundos + DURACION_PASE })}`;
        return `${texto}.${sellar(texto)}`;
    };
    // Devuelve { datos } si el pase sirve, o { error } con el porqué.
    const revisarPase = (token) => {
        const laminas = String(token ?? '').split('.');
        if (laminas.length !== 3) return { error: 'Eso no es un pase: le faltan láminas.' };
        if (sellar(`${laminas[0]}.${laminas[1]}`) !== laminas[2]) return { error: 'El sello no coincide: alguien tocó este pase.' };
        const datos = JSON.parse(deBase64url(laminas[1]));
        if (datos.exp <= ahora() / 1000) return { error: 'El pase venció: volvé a entrar.' };
        return { datos };
    };
    // Lo que hace un middleware en un servidor: primero quién sos (401) y después si podés (403).
    const conPase = (headers, seguir, soloAdmin = false) => {
        const cabecera = String(headers?.authorization ?? '');
        if (!cabecera) return json(401, { error: 'Falta el pase: mandalo en la cabecera Authorization.' });
        if (!cabecera.startsWith('Bearer ')) return json(401, { error: 'La cabecera tiene que decir: Bearer, un espacio y el pase.' });
        const { datos, error } = revisarPase(cabecera.slice(7).trim());
        if (error) return json(401, { error });
        if (soloAdmin && !datos.esAdmin) return json(403, { error: `${datos.usuario}, eso es solo para administradores.` });
        return seguir(datos);
    };

    // La Biblioteca del Gremio (React, R06): la red del Vidriero, con las mismas reglas que el modelo del curso.
    // El día está fijo, como el «hoy» que se pasa por parámetro en el curso.
    const BIBLIOTECA_HOY = '2026-12-07';
    const biblioteca = {
        libros: [
            { id: 'l1', titulo: 'Manual del Vidriero', autor: 'El Vidriero', ejemplares: 1 },
            { id: 'l2', titulo: 'Cartas de neón', autor: 'Tesela', ejemplares: 2 },
            { id: 'l3', titulo: 'Los hilos de Jexa', autor: 'Ohm', ejemplares: 1 },
            { id: 'l4', titulo: 'Planos de piezas', autor: 'El Vidriero', ejemplares: 1 },
        ],
        socios: [
            { id: 's1', nombre: 'Ohm' },
            { id: 's2', nombre: 'Flux' },
            { id: 's3', nombre: 'Lía' },
            { id: 's4', nombre: 'Reacta, del Archipiélago' },
        ],
        prestamos: [
            { id: 'p1', libroId: 'l3', socioId: 's2', desde: '2026-11-17', vence: '2026-12-01', devuelto: null },
            { id: 'p2', libroId: 'l2', socioId: 's3', desde: '2026-12-04', vence: '2026-12-18', devuelto: null },
            { id: 'p3', libroId: 'l4', socioId: 's4', desde: '2026-06-01', vence: '2026-06-15', devuelto: null },
        ],
        siguiente: 4,
    };
    const sumarDias = (fecha, dias) => new Fecha(Fecha.parse(`${fecha}T00:00:00Z`) + dias * 86400000).toISOString().slice(0, 10);
    function motivoParaNoPrestar(libro, socio) {
        const activos = biblioteca.prestamos.filter((p) => p.devuelto === null);
        const delSocio = activos.filter((p) => p.socioId === socio.id);
        if (delSocio.some((p) => p.libroId === libro.id)) return `${socio.nombre} ya tiene «${libro.titulo}»`;
        if (delSocio.some((p) => p.vence < BIBLIOTECA_HOY)) return `${socio.nombre} tiene un préstamo vencido: primero tiene que devolverlo`;
        if (delSocio.length >= 3) return `${socio.nombre} ya tiene 3 libros prestados`;
        if (libro.ejemplares - activos.filter((p) => p.libroId === libro.id).length <= 0) return `No quedan ejemplares de «${libro.titulo}»`;
        return null;
    }

    const ROUTES = [
        ['GET', '/puerto/hola', () => json(200, { mensaje: '¡Hola, Nima! Te escribe Elefa desde el Puerto.', de: 'Elefa' })],
        ['GET', '/puerto/puestos', () => json(200, PUESTOS, 400)],
        ['GET', '/puerto/puestos/:id', ({ id }) => {
            const puesto = PUESTOS.find((p) => String(p.id) === id);
            return puesto ? json(200, puesto) : json(404, { error: `No hay ningún puesto con el número ${id}.` });
        }],
        ['GET', '/puerto/heroes', () => json(200, [
            { nombre: 'Mia', region: 'Valle de la Serpiente', nivel: 5 },
            { nombre: 'Kira', region: 'Forjas de Hierro', nivel: 6 },
            { nombre: 'Nilo', region: 'Puerto de los Mensajeros', nivel: 4 },
            { nombre: 'Nima', region: 'Feria de las Luces', nivel: 1 },
        ], 500)],
        ['GET', '/puerto/clima', () => json(200, { noche: true, viento: 'suave', temperatura: 18, luciernagas: 120 }, 200)],
        ['GET', '/puerto/mensajes', () => json(200, portState.mensajes)],
        ['POST', '/puerto/mensajes', (params, body) => {
            if (!body || typeof body !== 'object' || !body.texto) return json(422, { error: 'Falta el texto del mensaje.' });
            const mensaje = { id: portState.siguiente++, de: String(body.de ?? 'Nima'), texto: String(body.texto) };
            portState.mensajes.push(mensaje);
            return json(201, mensaje);
        }],
        ['GET', '/puerto/mensajes/:id', ({ id }) => {
            const mensaje = portState.mensajes.find((m) => String(m.id) === id);
            return mensaje ? json(200, mensaje) : json(404, { error: `No hay ningún mensaje con el número ${id}.` });
        }],
        ['PATCH', '/puerto/mensajes/:id', ({ id }, body) => {
            const mensaje = portState.mensajes.find((m) => String(m.id) === id);
            if (!mensaje) return json(404, { error: `No hay ningún mensaje con el número ${id}.` });
            if (!body || typeof body !== 'object' || !body.texto) return json(422, { error: 'Falta el texto del mensaje.' });
            mensaje.texto = String(body.texto);
            return json(200, mensaje);
        }],
        ['DELETE', '/puerto/mensajes/:id', ({ id }) => {
            const at = portState.mensajes.findIndex((m) => String(m.id) === id);
            if (at === -1) return json(404, { error: `No hay ningún mensaje con el número ${id}.` });
            portState.mensajes.splice(at, 1);
            return { status: 204, body: null, type: 'application/json; charset=utf-8', delay: 300 };
        }],
        // El Palomar (Senda S02): las palomas salen solo con la sesión iniciada.
        ['GET', '/puerto/palomas', (params, body, method, cookies) => (/(^|; )sesion=/.test(cookies)
            ? json(200, portState.palomas)
            : json(401, { error: 'Primero iniciá sesión.' }))],
        ['POST', '/puerto/palomas', (params, body, method, cookies) => {
            if (!/(^|; )sesion=/.test(cookies)) return json(401, { error: 'Primero iniciá sesión.' });
            if (!body || typeof body !== 'object' || !body.para || !body.texto) return json(422, { error: 'Una paloma necesita a quién (para) y qué (texto).' });
            if (!REGIONES.includes(body.para)) return json(422, { error: `Las palomas no saben llegar a «${body.para}». Destinos: ${REGIONES.join(', ')}.` });
            const paloma = { id: portState.palomas.length + 1, para: body.para, texto: String(body.texto), vuelo: 1000 * (REGIONES.indexOf(body.para) + 1) };
            portState.palomas.push(paloma);
            return json(201, paloma, 500);
        }],
        // La Biblioteca del Gremio (React, R06-N08)
        ['GET', '/puerto/biblioteca/libros', () => json(200, biblioteca.libros)],
        ['GET', '/puerto/biblioteca/libros/:id', ({ id }) => {
            const libro = biblioteca.libros.find((l) => l.id === id);
            return libro ? json(200, libro) : json(404, { error: `No existe el libro «${id}»` });
        }],
        ['GET', '/puerto/biblioteca/socios', () => json(200, biblioteca.socios)],
        ['GET', '/puerto/biblioteca/prestamos', () => json(200, biblioteca.prestamos)],
        ['POST', '/puerto/biblioteca/prestamos', (params, body) => {
            if (!body || typeof body !== 'object' || !body.libroId || !body.socioId) return json(400, { error: 'Faltan el libro o el socio' });
            const libro = biblioteca.libros.find((l) => l.id === String(body.libroId));
            if (!libro) return json(404, { error: `No existe el libro «${body.libroId}»` });
            const socio = biblioteca.socios.find((s) => s.id === String(body.socioId));
            if (!socio) return json(404, { error: `No existe el socio «${body.socioId}»` });
            const motivo = motivoParaNoPrestar(libro, socio);
            if (motivo) return json(409, { error: motivo });
            const prestamo = { id: `p${biblioteca.siguiente++}`, libroId: libro.id, socioId: socio.id, desde: BIBLIOTECA_HOY, vence: sumarDias(BIBLIOTECA_HOY, 14), devuelto: null };
            biblioteca.prestamos.push(prestamo);
            return json(201, prestamo);
        }],
        ['POST', '/puerto/biblioteca/prestamos/:id/devolver', ({ id }) => {
            const prestamo = biblioteca.prestamos.find((p) => p.id === id);
            if (!prestamo) return json(404, { error: `No existe el préstamo «${id}»` });
            if (prestamo.devuelto !== null) return json(409, { error: 'Ese préstamo ya se devolvió' });
            prestamo.devuelto = BIBLIOTECA_HOY;
            return json(200, prestamo);
        }],
        ['POST', '/puerto/invernadero/entrar', (params, body) => {
            if (body && body.usuario === 'brizna' && body.clave === 'semilla') {
                return json(200, { usuario: 'brizna', nombre: 'Brizna' }, 400, { cookies: ['invernadero=brizna-3c9e; Max-Age=3600; HttpOnly'] });
            }
            return json(401, { error: 'Usuario o clave incorrectos.' }, 400);
        }],
        ['POST', '/puerto/invernadero/salir', () => json(200, { ok: true }, 200, { cookies: ['invernadero=; Max-Age=0'] })],
        ['GET', '/puerto/invernadero/yo', (params, body, method, cookies) => sesionInvernadero(cookies) ?? json(200, { usuario: 'brizna', nombre: 'Brizna' })],
        ['GET', '/puerto/invernadero/plantas', (params, body, method, cookies) => sesionInvernadero(cookies) ?? json(200, invernadero.plantas)],
        ['POST', '/puerto/invernadero/plantas', (params, body, method, cookies) => {
            const sin = sesionInvernadero(cookies);
            if (sin) return sin;
            const nombre = String(body?.nombre ?? '').trim();
            const especie = String(body?.especie ?? '').trim();
            if (nombre.length < 3) return json(422, { error: 'El nombre tiene que tener 3 letras o más.', campo: 'nombre' });
            if (!ESPECIES.includes(especie)) return json(422, { error: `No hay semillas de «${especie || '(nada)'}»: elegí ${ESPECIES.join(', ')}.`, campo: 'especie' });
            if (invernadero.plantas.some((p) => p.nombre.toLowerCase() === nombre.toLowerCase())) return json(409, { error: `Ya hay una planta que se llama «${nombre}».`, campo: 'nombre' });
            const planta = { id: invernadero.siguiente++, nombre, especie, luz: 10, floreciendo: false };
            invernadero.plantas.push(planta);
            return json(201, planta);
        }],
        ['POST', '/puerto/invernadero/plantas/:id/regar', ({ id }, body, method, cookies) => {
            const sin = sesionInvernadero(cookies);
            if (sin) return sin;
            const planta = invernadero.plantas.find((p) => String(p.id) === id);
            if (!planta) return json(404, { error: `No hay ninguna planta con el número ${id}.` });
            if (planta.luz >= 100) return json(409, { error: `«${planta.nombre}» ya tiene toda la luz: si la regás, se quiebra.` });
            planta.luz = Math.min(100, planta.luz + 25);
            return json(200, planta);
        }],
        ['DELETE', '/puerto/invernadero/plantas/:id', ({ id }, body, method, cookies) => {
            const sin = sesionInvernadero(cookies);
            if (sin) return sin;
            const planta = invernadero.plantas.find((p) => String(p.id) === id);
            if (!planta) return json(404, { error: `No hay ninguna planta con el número ${id}.` });
            if (planta.floreciendo) return json(409, { error: `«${planta.nombre}» está floreciendo: no se puede sacar ahora.` });
            invernadero.plantas = invernadero.plantas.filter((p) => p !== planta);
            return json(200, planta);
        }],
        ['GET', '/puerto/tranvias', (params, body, method, cookies, query) => {
            const linea = query.get('linea') ?? '';
            const q = (query.get('q') ?? '').trim();
            const orden = query.get('orden') === 'destino' ? 'destino' : 'hora';
            const porPagina = 5;
            let lista = SALIDAS.filter((s) => (!linea || linea === 'todas' || s.linea === linea) && sinTildes(s.destino).includes(sinTildes(q)));
            lista = [...lista].sort((a, b) => a[orden].localeCompare(b[orden], 'es') || a.hora.localeCompare(b.hora));
            const paginas = Math.max(1, Math.ceil(lista.length / porPagina));
            const pagina = Math.min(Math.max(1, Number(query.get('pagina')) || 1), paginas);
            const demora = q ? Math.max(200, 900 - 200 * q.length) : 300;
            return json(200, { pagina, paginas, total: lista.length, datos: lista.slice((pagina - 1) * porPagina, pagina * porPagina) }, demora);
        }],
        ['POST', '/puerto/almacen/entrar', (params, body) => {
            const ficha = almacen.usuarios.find((u) => u.usuario === body?.usuario && u.clave === body?.clave);
            if (!ficha) return json(401, { error: 'Usuario o clave incorrectos.' }, 400);
            return json(200, { token: hacerPase(ficha), usuario: ficha.usuario, esAdmin: ficha.esAdmin }, 400);
        }],
        ['POST', '/puerto/almacen/revisar', (params, body) => {
            const { datos, error } = revisarPase(body?.token);
            return error ? json(401, { vale: false, error }) : json(200, { vale: true, usuario: datos.usuario, esAdmin: datos.esAdmin });
        }],
        ['GET', '/puerto/almacen/faroles', (params, body, method, cookies, query, headers) => conPase(headers, () => {
            const nombre = sinTildes((query.get('nombre') ?? '').trim());
            const min = Number(query.get('min')) || 0;
            return json(200, almacen.faroles.filter((f) => sinTildes(f.nombre).includes(nombre) && f.cantidad >= min));
        })],
        ['GET', '/puerto/almacen/faroles/:id', ({ id }, body, method, cookies, query, headers) => conPase(headers, () => {
            const farol = almacen.faroles.find((f) => String(f.id) === id);
            return farol ? json(200, farol) : json(404, { error: `No hay ningún farol con el número ${id}.` });
        })],
        ['POST', '/puerto/almacen/faroles', (params, body, method, cookies, query, headers) => conPase(headers, () => {
            const nombre = String(body?.nombre ?? '').trim();
            const cantidad = Number(body?.cantidad);
            if (!nombre) return json(422, { error: 'Poné un nombre.', campo: 'nombre' });
            if (!Number.isInteger(cantidad) || cantidad < 0) return json(422, { error: 'La cantidad es un número entero, 0 o más.', campo: 'cantidad' });
            const farol = { id: almacen.siguiente++, nombre, cantidad };
            almacen.faroles.push(farol);
            return json(201, farol, 400);
        })],
        ['DELETE', '/puerto/almacen/faroles/:id', ({ id }, body, method, cookies, query, headers) => conPase(headers, () => {
            const farol = almacen.faroles.find((f) => String(f.id) === id);
            if (!farol) return json(404, { error: `No hay ningún farol con el número ${id}.` });
            almacen.faroles = almacen.faroles.filter((f) => f !== farol);
            return json(200, { ok: true });
        }, true)],
        // Sin la clave: ni siquiera para quien administra.
        ['GET', '/puerto/almacen/usuarios', (params, body, method, cookies, query, headers) => conPase(headers,
            () => json(200, almacen.usuarios.map(({ id, usuario, esAdmin }) => ({ id, usuario, esAdmin }))), true)],
        ['GET', '/puerto/lento', () => json(200, { mensaje: 'Perdón la demora: la marea estaba alta.' }, 3000)],
        ['GET', '/puerto/error', () => json(500, { error: 'Se cayó una grúa en el muelle. Probá más tarde.' })],
        ['GET', '/puerto/roto', () => ({ status: 200, body: '{"mensaje": "esto se cortó a la mit', type: 'application/json; charset=utf-8', delay: 300 })],
        ['GET', '/puerto/texto', () => ({ status: 200, body: 'Feria de las Luces', type: 'text/plain; charset=utf-8', delay: 200 })],
        ['POST', '/puerto/eco', (params, body, method) => json(200, { recibido: body, metodo: method })],
        ['POST', '/puerto/login', (params, body) => {
            if (body && body.usuario === 'nima' && body.clave === 'luciernaga') {
                return json(200, { ok: true, usuario: 'nima' }, 400, { cookies: ['sesion=farol-7f3a; Max-Age=3600; HttpOnly'] });
            }
            return json(401, { error: 'Usuario o clave incorrectos.' }, 400);
        }],
        ['GET', '/puerto/perfil', (params, body, method, cookies) => (/(^|; )sesion=/.test(cookies)
            ? json(200, { usuario: 'nima', nombre: 'Nima', fichas: 12 })
            : json(401, { error: 'Primero iniciá sesión.' }))],
        ['POST', '/puerto/salir', () => json(200, { ok: true }, 200, { cookies: ['sesion=; Max-Age=0'] })],
        ['GET', '/puerto/fichas', (params, body, method, cookies, query) => {
            const pagina = Math.max(1, Number(query.get('pagina')) || 1);
            return json(200, { pagina, porPagina: 5, total: FICHAS.length, datos: FICHAS.slice((pagina - 1) * 5, pagina * 5) });
        }],
    ];

    function matchRoute(method, path, custom = []) {
        for (const route of custom ?? []) {
            if (route.method.toUpperCase() === method && route.path === path) {
                const body = typeof route.body === 'string' ? route.body : JSON.stringify(route.body ?? null);
                return () => ({ status: route.status ?? 200, body, type: route.type ?? 'application/json; charset=utf-8', delay: route.delay ?? 300 });
            }
        }
        let wrongMethod = null;
        for (const [m, pattern, handler] of ROUTES) {
            const names = [];
            const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (all, name) => { names.push(name); return '([^/]+)'; }) + '/?$');
            const found = path.match(re);
            if (found) {
                const params = Object.fromEntries(names.map((n, i) => [n, decodeURIComponent(found[i + 1])]));
                if (m !== method) {
                    wrongMethod ??= m;
                    continue;
                }
                return (body, cookies, query, headers = {}) => handler(params, body, method, cookies, query, headers);
            }
        }
        return wrongMethod ? () => json(405, { error: `${path} no atiende ${method} (probá con ${wrongMethod}).` }, 200) : null;
    }

    const STATUS = { 200: 'OK', 201: 'Created', 204: 'No Content', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 422: 'Unprocessable Content', 500: 'Internal Server Error', 503: 'Service Unavailable' };

    return { matchRoute, json, STATUS };
}
