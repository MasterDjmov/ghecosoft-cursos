// '@react-navigation/native' en la caja (D133, R03): lo que hay debajo de Expo Router, para la micro-misión que lo
// muestra sin archivos de app/. NavigationContainer envuelve la app; useNavigation y useRoute dan la pantalla de
// ahora. La pila la arma '@react-navigation/native-stack' (react-navigation-stack.js), que usa estos contextos.
import { createContext, createElement, useContext } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export const NavigationContext = createContext(null);
export const NavigationRouteContext = createContext(null);

export function NavigationContainer({ children }) {
    return createElement(SafeAreaProvider, null, children);
}

export function useNavigation() {
    const navigation = useContext(NavigationContext);
    if (!navigation) throw new Error('useNavigation tiene que usarse adentro de una pantalla del navegador (dentro de <NavigationContainer>).');
    return navigation;
}

export function useRoute() {
    return useContext(NavigationRouteContext);
}

export function useIsFocused() {
    return useContext(NavigationContext)?.isFocused() ?? true;
}
