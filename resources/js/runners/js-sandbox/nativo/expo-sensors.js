// 'expo-sensors' en la caja (D133): el acelerómetro del celular de mentira. Se inclina con «inclinar izquierda»
// (derecha, adelante, atrás, plano) y se sacude con «sacudir», o con los botones que aparecen abajo del celular.
// Los valores van en g, como en Expo: plano es { x: 0, y: 0, z: -1 }; inclinado a la derecha, x = 0.7.
const C = window.__celular;

function sensor(name) {
    let interval = 100;
    const subscriptions = new Set();
    const api = {
        addListener(listener) {
            // Como en el celular: una lectura apenas se suscribe, después una cada «interval» y otra cada vez que cambia.
            const read = () => listener({ ...C.motion, timestamp: Date.now() / 1000 });
            const off = C.onMotion(listener);
            let timer = setInterval(read, interval);
            const subscription = {
                remove() {
                    off();
                    clearInterval(timer);
                    subscriptions.delete(subscription);
                },
                restart() {
                    clearInterval(timer);
                    timer = setInterval(read, interval);
                },
            };
            subscriptions.add(subscription);
            setTimeout(read, 0);
            return subscription;
        },
        removeAllListeners() {
            for (const subscription of [...subscriptions]) subscription.remove();
        },
        removeSubscription(subscription) {
            subscription?.remove();
        },
        setUpdateInterval(ms) {
            interval = Math.max(16, Number(ms) || 100);
            for (const subscription of subscriptions) subscription.restart();
        },
        hasListeners() {
            return subscriptions.size > 0;
        },
        getListenerCount() {
            return subscriptions.size;
        },
        isAvailableAsync: () => Promise.resolve(true),
        getPermissionsAsync: () => Promise.resolve({ status: 'granted', granted: true, canAskAgain: true, expires: 'never' }),
        requestPermissionsAsync: () => Promise.resolve({ status: 'granted', granted: true, canAskAgain: true, expires: 'never' }),
    };
    Object.defineProperty(api, 'name', { value: name });
    return api;
}

export const Accelerometer = sensor('Accelerometer');
