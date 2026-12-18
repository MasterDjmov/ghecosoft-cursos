// Ejecuta Python en un Web Worker con Pyodide (D5). Si el programa tarda más
// del límite (un while True, por ejemplo), se mata el worker y se crea otro.
//
// Un worker por programa (seguridad, 2026-12-18): el worker se cierra antes de correr el código (sin red ni nada de
// la plataforma, workers/lockdown.js) y queda así, así que al terminar se descarta y se precalienta otro para la
// próxima. Los intentos bloqueados se avisan con el evento «code-blocked» (security-report.js los registra).
import { reportBlocked } from '../security-report.js';

let worker = null;
let loaded = false;
let sequence = 0;
let lastUrl = null;

function spawn(url) {
    const created = new Worker(new URL('../workers/python.worker.js', import.meta.url), { type: 'module' });
    if (url) created.postMessage({ type: 'warm', url });
    return created;
}

function getWorker(url) {
    worker ??= spawn(url);
    return worker;
}

/** El worker usado no sirve más (quedó cerrado): se descarta y se deja otro precalentado. */
function retire(current) {
    current.terminate();
    if (worker === current) worker = lastUrl ? spawn(lastUrl) : null;
}

/**
 * @returns {Promise<{output: string, error: string|null, ms: number, timedOut?: boolean}>}
 */
export function runPython(code, { stdin = '', url, timeout = 5000, onReady } = {}) {
    const id = ++sequence;
    lastUrl = url ?? lastUrl;
    const current = getWorker(url);

    return new Promise((resolve) => {
        let timer = null;
        // El primer uso descarga Python (~10 MB): el reloj arranca cuando está listo.
        const startTimer = () => {
            timer = setTimeout(() => {
                retire(current);
                resolve({ output: '', error: `Se cortó a los ${timeout / 1000} segundos. ¿Hay un bucle que no termina?`, ms: timeout, timedOut: true });
            }, timeout);
        };

        current.onmessage = ({ data }) => {
            if (data.id !== id) return;
            if (data.type === 'blocked') {
                reportBlocked({ language: 'python', api: data.api, code });
                return;
            }
            if (data.type === 'ready') {
                if (!loaded) onReady?.();
                loaded = true;
                startTimer();
                return;
            }
            clearTimeout(timer);
            if (data.loadFailed) {
                current.terminate();
                if (worker === current) worker = null;
            } else {
                retire(current);
            }
            resolve(data);
        };

        current.postMessage({ id, code, stdin, url });
    });
}

export function isPythonLoaded() {
    return loaded;
}
