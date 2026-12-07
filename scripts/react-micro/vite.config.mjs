// Servidor de Vite solo para las pruebas de React en la caja (D132): sirve resources/js/runners (con ?raw y los
// workers) y public/toolchains, sin el plugin de Laravel (así no deja public/hot ni cambia la plataforma local).
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

export default {
    root: ROOT,
    publicDir: path.join(ROOT, 'public'),
    logLevel: 'error',
    server: { host: '127.0.0.1', strictPort: true, hmr: false },
};
