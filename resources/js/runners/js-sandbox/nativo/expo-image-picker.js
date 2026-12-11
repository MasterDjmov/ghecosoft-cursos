// 'expo-image-picker' en la caja (D133): la cámara y la galería. El permiso se pide con un diálogo y la foto es siempre
// la misma: el faro (la cámara) o el muelle (la galería); se toca «Sacar foto», «Elegir» o «Cancelar».
const C = window.__celular;

export const MediaTypeOptions = { All: 'All', Images: 'Images', Videos: 'Videos' };
export const PermissionStatus = { GRANTED: 'granted', DENIED: 'denied', UNDETERMINED: 'undetermined' };

export const requestCameraPermissionsAsync = () => C.askPermission('cámara', 'la cámara');
export const getCameraPermissionsAsync = () => Promise.resolve(C.permission('cámara'));
export const requestMediaLibraryPermissionsAsync = () => C.askPermission('galería', 'tus fotos');
export const getMediaLibraryPermissionsAsync = () => Promise.resolve(C.permission('galería'));

export function launchCameraAsync() {
    if (C.permission('cámara').status !== 'granted') return Promise.reject(new Error('Missing camera permission. (Pedí el permiso antes con requestCameraPermissionsAsync.)'));
    return C.pick('camera');
}
// Como en Android: elegir de la galería no necesita permiso.
export const launchImageLibraryAsync = () => C.pick('library');
