// El Puerto de Elefa en tu compu: el mismo de la página (las mismas direcciones, datos y errores), ahora como un
// servidor de verdad adentro de Vite. Atiende lo que empieza con /puerto/ mientras corre `npm run dev` (o
// `npm run preview`) y anota cada pedido en la terminal. Cada vez que arranca, sus datos vuelven a empezar.
import { crearPuerto } from './rutas.js';
import rutasDeLaMision from './rutas-de-la-mision.js';

function leerCuerpo(req) {
    return new Promise((resolve) => {
        const partes = [];
        req.on('data', (parte) => partes.push(parte));
        req.on('end', () => resolve(partes.length ? Buffer.concat(partes).toString('utf8') : null));
    });
}

// Como fetch lo manda: JSON, o un formulario (a=1&b=2).
function interpretar(texto) {
    if (texto === null || texto === '') return null;
    try {
        return JSON.parse(texto);
    } catch {
        return texto.includes('=') ? Object.fromEntries(new URLSearchParams(texto)) : texto;
    }
}

export default function puerto() {
    let atender = null;
    const middleware = async (req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost');
        const path = url.pathname;
        if (path !== '/puerto' && !path.startsWith('/puerto/')) return next();
        const metodo = String(req.method ?? 'GET').toUpperCase();
        const cuerpo = interpretar(await leerCuerpo(req));
        const ruta = atender.matchRoute(metodo, path.replace(/\/$/, '') || '/', rutasDeLaMision);
        let respuesta = ruta
            ? ruta(cuerpo, req.headers.cookie ?? '', url.searchParams, req.headers)
            : atender.json(404, { error: `El Puerto no tiene esa dirección: ${path}` }, 200);
        if (url.searchParams.get('falla') === '1') respuesta = atender.json(503, { error: 'El Puerto está cerrado por tormenta.' });
        const demora = url.searchParams.has('demora') ? Number(url.searchParams.get('demora')) || 0 : respuesta.delay ?? 0;

        setTimeout(() => {
            res.statusCode = respuesta.status;
            res.setHeader('Content-Type', respuesta.type ?? 'application/json; charset=utf-8');
            // Las cookies de la sesión: para todo el sitio, como las del Puerto de la página.
            const cookies = (respuesta.cookies ?? []).map((c) => (/;\s*path=/i.test(c) ? c : `${c}; Path=/`));
            if (cookies.length) res.setHeader('Set-Cookie', cookies);
            res.end(respuesta.status === 204 ? undefined : respuesta.body);
            console.log(`  Puerto: ${metodo} ${path}${url.search} → ${respuesta.status} (${demora} ms)`);
        }, demora);
    };
    return {
        name: 'puerto-de-elefa',
        configureServer(server) {
            atender = crearPuerto();
            server.middlewares.use(middleware);
        },
        configurePreviewServer(server) {
            atender = crearPuerto();
            server.middlewares.use(middleware);
        },
    };
}
