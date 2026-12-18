// El cierre de los workers que ejecutan código de alumnos (Python, C#, PHP, C y C++, SQL, los juegos con SDL3).
//
// Los workers viven en el mismo origen que la plataforma: sin este cierre, un programa (por ejemplo, Python con
// `import js` o `pyodide.http`, o C# con HttpClient) podría hacer pedidos a la plataforma con la sesión de quien lo
// ejecuta. Eso es grave cuando quien ejecuta es el docente o el administrador (la corrección asistida corre las
// entregas solas al abrirlas). Se llama justo antes de ejecutar el código del alumno, cuando el ejecutor ya bajó todo
// lo que necesita; desde ahí el worker no tiene red, no puede crear otros workers (que nacerían sin el cierre), no
// habla con las páginas de la plataforma (BroadcastChannel) ni toca su almacenamiento. No hay vuelta atrás: las
// propiedades quedan fijas (no configurables), también en los prototipos, para que no se puedan recuperar.
//
// Cada intento se avisa con `report(api)`: el ejecutor lo manda a la página, que lo registra (SecurityWatch, avisa al
// administrador). Queda un único camino: `import()` de un módulo, que solo hace GET y no deja leer la respuesta
// salvo que sea JavaScript; las rutas GET de la plataforma no cambian nada.

const BLOCKED = [
    'fetch', 'XMLHttpRequest', 'WebSocket', 'WebSocketStream', 'WebTransport', 'EventSource', 'importScripts',
    'Worker', 'SharedWorker', 'BroadcastChannel', 'caches', 'indexedDB', 'Notification', 'RTCPeerConnection',
];

let locked = false;

/** @param {(api: string) => void} report */
export function lockdown(report) {
    if (locked) return;
    locked = true;
    for (const name of BLOCKED) {
        const blocked = function () {
            report(name);
            throw new Error(`«${name}» no está permitido en la plataforma: el programa no puede usar la red ni salir de su caja.`);
        };
        // En el objeto global y en toda su cadena de prototipos (fetch vive en WorkerGlobalScope.prototype).
        for (let target = self; target; target = Object.getPrototypeOf(target)) {
            const descriptor = Object.getOwnPropertyDescriptor(target, name);
            if (!descriptor) continue;
            const getter = descriptor.get || !('value' in descriptor);
            try {
                Object.defineProperty(target, name, getter
                    ? { get: blocked, set: blocked, configurable: false, enumerable: false }
                    : { value: blocked, writable: false, configurable: false, enumerable: false });
            } catch {
                // Una propiedad que ya era fija: se intenta al menos taparla en el objeto global.
            }
        }
        if (!Object.getOwnPropertyDescriptor(self, name)) {
            try {
                Object.defineProperty(self, name, { value: blocked, writable: false, configurable: false });
            } catch {
                // Nada más que hacer.
            }
        }
    }
    // El almacenamiento del origen (archivos privados, cuotas): el alumno no lo necesita.
    for (let target = self.navigator; target; target = Object.getPrototypeOf(target)) {
        if (Object.getOwnPropertyDescriptor(target, 'storage')) {
            try {
                Object.defineProperty(target, 'storage', { get: () => { report('navigator.storage'); return undefined; }, configurable: false });
            } catch {
                // Sigue.
            }
        }
    }
}

export function isLocked() {
    return locked;
}
