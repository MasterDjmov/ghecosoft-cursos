// Avisos de seguridad (2026-12-18): cuando el código de un alumno intenta algo que su caja no permite (la red, otro
// worker, el almacenamiento de la plataforma), el ejecutor llama a reportBlocked y acá se manda al servidor, que lo
// registra con la cuenta, la hora, la página y el código, y avisa al administrador (SecurityWatch). Un aviso por
// lenguaje y cosa intentada en cada página: un bucle que reintenta no manda cien.

const sent = new Set();

function xsrfToken() {
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : '';
}

/** @param {{language: string, api: string, code?: string}} attempt */
export function reportBlocked({ language, api, code = '' }) {
    const key = `${language}|${api}|${location.pathname}`;
    if (sent.has(key)) return;
    sent.add(key);
    window.dispatchEvent(new CustomEvent('code-blocked', { detail: { language, api } }));
    fetch('/seguridad/intento', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-XSRF-TOKEN': xsrfToken(), 'X-Requested-With': 'XMLHttpRequest' },
        body: JSON.stringify({ language, api: String(api).slice(0, 60), page: location.pathname + location.search, code: String(code).slice(0, 20000) }),
    }).catch(() => {
        // Sin conexión: el bloqueo ya pasó igual, solo no queda registrado.
    });
}
