// 'expo-status-bar' en la caja (D133): la barra de arriba del celular, como la usa Expo.
// style: 'auto' (texto oscuro con la app clara), 'light', 'dark' o 'inverted'. Como en el SDK 58, la barra es
// transparente (la app ocupa toda la pantalla y se ve detrás): no tiene fondo propio.
const C = window.__celular;
const STYLE = { auto: 'dark', light: 'light', dark: 'dark', inverted: 'light' };

export function StatusBar({ style, hidden }) {
    C.setBar({
        style: STYLE[style ?? 'auto'] ?? 'dark',
        ...(hidden !== undefined ? { hidden: Boolean(hidden) } : {}),
    });
    return null;
}
Object.defineProperty(StatusBar, '__caja', { value: true });

export const setStatusBarStyle = (style) => C.setBar({ style: STYLE[style] ?? 'dark' });
export const setStatusBarHidden = (hidden) => C.setBar({ hidden: Boolean(hidden) });
