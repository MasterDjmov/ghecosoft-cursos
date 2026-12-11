// 'expo-haptics' en la caja (D133): las vibraciones cortas quedan en «vibró» (en una compu no hay motor).
const C = window.__celular;

export const ImpactFeedbackStyle = { Light: 'light', Medium: 'medium', Heavy: 'heavy', Soft: 'soft', Rigid: 'rigid' };
export const NotificationFeedbackType = { Success: 'success', Warning: 'warning', Error: 'error' };
const IMPACT = { light: 'impacto suave', medium: 'impacto medio', heavy: 'impacto fuerte', soft: 'impacto blando', rigid: 'impacto seco' };
const NOTIFICATION = { success: 'aviso de éxito', warning: 'aviso de cuidado', error: 'aviso de error' };

export function impactAsync(style = 'medium') {
    C.vibrate(IMPACT[style] ?? `impacto ${style}`);
    return Promise.resolve();
}
export function notificationAsync(type = 'success') {
    C.vibrate(NOTIFICATION[type] ?? `aviso ${type}`);
    return Promise.resolve();
}
export function selectionAsync() {
    C.vibrate('selección');
    return Promise.resolve();
}
