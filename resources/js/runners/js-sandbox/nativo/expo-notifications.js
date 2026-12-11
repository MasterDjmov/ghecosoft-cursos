// 'expo-notifications' en la caja (D133): avisos locales. El permiso se pide con un diálogo; el aviso aparece arriba
// del celular cuando llega su hora (con el reloj de la caja: «esperar 5000») y queda en «notificaciones».
const C = window.__celular;

export const SchedulableTriggerInputTypes = { TIME_INTERVAL: 'timeInterval', DATE: 'date', DAILY: 'daily' };
export const AndroidImportance = { DEFAULT: 3, HIGH: 4, MAX: 5 };

export const requestPermissionsAsync = () => C.askPermission('avisos', 'los avisos');
export const getPermissionsAsync = () => Promise.resolve(C.permission('avisos'));
export const setNotificationHandler = () => {};
export const setNotificationChannelAsync = () => Promise.resolve(null);

function seconds(trigger) {
    if (trigger === null || trigger === undefined) return 0;
    if (typeof trigger.seconds === 'number') return trigger.seconds;
    if (trigger.date) return Math.max(0, (new Date(trigger.date).getTime() - Date.now()) / 1000);
    return 0;
}

export function scheduleNotificationAsync({ content, trigger }) {
    if (C.permission('avisos').status !== 'granted') {
        C.note('notificación', `no se mostró «${content?.title ?? ''}»: la app no tiene permiso para avisar`);
        return Promise.resolve('sin-permiso');
    }
    return Promise.resolve(C.schedule(content, seconds(trigger)));
}
export function cancelScheduledNotificationAsync(id) {
    C.cancel(id);
    return Promise.resolve();
}
export function cancelAllScheduledNotificationsAsync() {
    for (const id of [...C.scheduled.keys()]) C.cancel(id);
    return Promise.resolve();
}
export const getAllScheduledNotificationsAsync = () => Promise.resolve([...C.scheduled].map(([identifier, item]) => ({ identifier, content: item.content })));
export function addNotificationReceivedListener(listener) {
    C.notificationListeners.add(listener);
    return { remove: () => C.notificationListeners.delete(listener) };
}
