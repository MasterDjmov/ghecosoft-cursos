// 'expo-speech' en la caja (D133): lo que la app dice en voz alta queda en «voz»; en vivo, se escucha con la voz del
// navegador. onDone llega cuando termina (según lo largo del texto, con el reloj de la caja).
const C = window.__celular;
let speaking = 0;

export function speak(text, options = {}) {
    speaking++;
    C.speak(text, { ...options, onDone: () => { speaking--; options.onDone?.(); } });
}
export function stop() {
    speaking = 0;
    return Promise.resolve();
}
export const isSpeakingAsync = () => Promise.resolve(speaking > 0);
export const getAvailableVoicesAsync = () => Promise.resolve([
    { identifier: 'es-AR', name: 'Voz del Archipiélago', language: 'es-AR', quality: 'Default' },
    { identifier: 'en-US', name: 'Island Voice', language: 'en-US', quality: 'Default' },
]);
export const maxSpeechInputLength = 4000;
