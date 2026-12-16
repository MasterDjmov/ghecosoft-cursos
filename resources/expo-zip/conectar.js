// El Puerto de Elefa adentro de tu app: el mismo de la página (las mismas direcciones, datos y errores). No hay un
// servidor: este archivo cambia el fetch de la app para que lo que va a '/puerto/…' lo conteste el Puerto, en el
// mismo celular. Todo lo demás (https://…) sale a internet como siempre. Cada pedido se anota en la terminal de
// Expo. Cuando la app se cierra, sus datos vuelven a empezar.
import { crearPuerto } from './rutas';
import rutasDeLaMision from './rutas-de-la-mision';
/* @señal */

const puerto = crearPuerto();
const fetchDeVerdad = globalThis.fetch;
let cookies = [];

function direccion(entrada) {
    const texto = typeof entrada === 'string' ? entrada : String(entrada?.url ?? entrada);
    if (texto.startsWith('/puerto')) return new URL(texto, 'http://puerto.local');
    return null;
}

// Como fetch lo manda: JSON, o un formulario (a=1&b=2).
function interpretar(texto) {
    if (texto === null || texto === undefined || texto === '') return null;
    try {
        return JSON.parse(texto);
    } catch {
        return String(texto).includes('=') ? Object.fromEntries(new URLSearchParams(String(texto))) : texto;
    }
}

globalThis.fetch = async function fetch(entrada, opciones = {}) {
    const url = direccion(entrada);
    if (!url) return fetchDeVerdad(entrada, opciones);
    /* @sin-señal */
    const metodo = String(opciones.method ?? 'GET').toUpperCase();
    const camino = url.pathname.replace(/\/$/, '') || '/';
    const ruta = puerto.matchRoute(metodo, camino, rutasDeLaMision);
    const cabeceras = Object.fromEntries([...new Headers(opciones.headers).entries()].map(([k, v]) => [k.toLowerCase(), v]));
    let respuesta = ruta
        ? ruta(interpretar(opciones.body), cookies.join('; '), url.searchParams, cabeceras)
        : puerto.json(404, { error: `El Puerto no tiene esa dirección: ${url.pathname}` }, 200);
    if (url.searchParams.get('falla') === '1') respuesta = puerto.json(503, { error: 'El Puerto está cerrado por tormenta.' });
    const demora = url.searchParams.has('demora') ? Number(url.searchParams.get('demora')) || 0 : respuesta.delay ?? 0;
    for (const cookie of respuesta.cookies ?? []) {
        const [par] = cookie.split(';');
        const nombre = par.split('=')[0].trim();
        cookies = cookies.filter((c) => !c.startsWith(`${nombre}=`));
        if (!/max-age=0/i.test(cookie)) cookies.push(par.trim());
    }
    await new Promise((listo) => setTimeout(listo, demora));
    console.log(`Puerto: ${metodo} ${url.pathname}${url.search} → ${respuesta.status} (${demora} ms)`);
    return new Response(respuesta.status === 204 ? null : respuesta.body, {
        status: respuesta.status,
        headers: { 'Content-Type': respuesta.type ?? 'application/json; charset=utf-8' },
    });
};
