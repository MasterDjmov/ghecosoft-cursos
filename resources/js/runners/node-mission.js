// Qué se enciende en una micro-misión o un ejemplo de Node (D142): el archivo principal (index.js, o el que escribe el alumno
// si no hay otro), los demás y los pedidos. Lo usan el tablero (app.js) y scripts/node-micro/probar-curso.mjs.
const isHttp = (name) => name.endsWith('.http');

/**
 * @param {Record<string, string>} files el proyecto, con lo que escribió el alumno en su archivo
 * @param {string} edited el archivo que escribe el alumno
 * @param {string} [requests] los pedidos de la consigna (`#### Pedidos`), además de los de los archivos .http
 */
export function nodeProject(files, edited = 'index.js', requests = '') {
    const main = files['index.js'] !== undefined ? 'index.js' : edited;

    return {
        main,
        edited,
        code: files[main] ?? '',
        requests: [requests, ...Object.keys(files).filter(isHttp).map((name) => files[name])].filter(Boolean).join('\n\n###\n'),
        files: Object.fromEntries(Object.entries(files).filter(([name]) => name !== main && !isHttp(name))),
    };
}
