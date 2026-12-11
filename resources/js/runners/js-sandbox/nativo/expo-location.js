// 'expo-location' en la caja (D133): el permiso se pide con un diálogo («tocar "Permitir"» o «tocar "No permitir"») y
// la ubicación es siempre la misma: la plaza 25 de Mayo de La Rioja.
const C = window.__celular;
const PLACE = { latitude: -29.4131, longitude: -66.8558, altitude: 498, accuracy: 5, altitudeAccuracy: 3, heading: 0, speed: 0 };

export const Accuracy = { Lowest: 1, Low: 2, Balanced: 3, High: 4, Highest: 5, BestForNavigation: 6 };
export const PermissionStatus = { GRANTED: 'granted', DENIED: 'denied', UNDETERMINED: 'undetermined' };

export const requestForegroundPermissionsAsync = () => C.askPermission('ubicación', 'tu ubicación');
export const getForegroundPermissionsAsync = () => Promise.resolve(C.permission('ubicación'));

function position() {
    if (C.permission('ubicación').status !== 'granted') {
        return Promise.reject(new Error('Not authorized to use location services. (La app no tiene permiso: pedilo antes con requestForegroundPermissionsAsync.)'));
    }
    return Promise.resolve({ coords: { ...PLACE }, timestamp: Date.now(), mocked: false });
}

export const getCurrentPositionAsync = () => position();
export const getLastKnownPositionAsync = () => position().catch(() => null);
export async function watchPositionAsync(options, callback) {
    const first = await position();
    callback(first);
    const id = setInterval(() => callback({ coords: { ...PLACE }, timestamp: Date.now(), mocked: false }), options?.timeInterval ?? 5000);
    return { remove: () => clearInterval(id) };
}
export const reverseGeocodeAsync = () => Promise.resolve([{ name: 'Plaza 25 de Mayo', street: '25 de Mayo', city: 'La Rioja', region: 'La Rioja', country: 'Argentina', isoCountryCode: 'AR', postalCode: '5300' }]);
