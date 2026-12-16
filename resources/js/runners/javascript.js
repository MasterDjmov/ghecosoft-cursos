// JavaScript en el navegador de quien ejecuta (D115): el alumno con su código y el docente al corregir. Corre en la
// caja de js-caja.js (sandbox sin mismo origen, sin red) con el mundo virtual de js-sandbox/world.js. Nada corre
// en el servidor.
import MUNDO from './js-sandbox/world.js?raw';
import PUERTO from './js-sandbox/puerto.js?raw';
import NATIVO from './js-sandbox/nativo.js?raw';
import NODO from './js-sandbox/nodo.js?raw';
import { execute, stopCaja } from './js-caja.js';

// El Puerto (js-sandbox/puerto.js) va adentro del mundo virtual, en su lugar.
// El celular de mentira de React Native (js-sandbox/nativo.js, D133), también.
const WORLD = MUNDO.replace('/* @puerto */', () => PUERTO).replace('/* @nativo */', () => NATIVO).replace('/* @nodo */', () => NODO);

/**
 * @param {string} code
 * @param {object} options ver execute() en js-caja.js
 */
export function runJavaScript(code, options = {}) {
    return execute(WORLD, code, options);
}

export { stopCaja };
