// '@react-navigation/native-stack' en la caja (D133, R03): createNativeStackNavigator, la pila de React Navigation.
// Las pantallas se declaran con <Stack.Screen name component>; cada una recibe { navigation, route }. Como en Expo
// Router, las de abajo siguen montadas (no pierden su estado), el botón «atrás» del celular saca la de arriba, el
// estado «ruta» dice el nombre de la de arriba y «pantallas», los de toda la pila.
import { Children, createElement, isValidElement, useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationContext, NavigationRouteContext } from '@react-navigation/native';

const C = window.__celular;
let counter = 0;

function Header({ options, name, canGoBack, goBack }) {
    const insets = useSafeAreaInsets();
    if (options.headerShown === false) return null;
    const tint = options.headerTintColor ?? '#111827';
    const modal = options.presentation === 'modal' || options.presentation === 'formSheet';
    return createElement(View, {
        role: 'banner',
        style: { paddingTop: insets.top, backgroundColor: options.headerStyle?.backgroundColor ?? '#ffffff', borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
    }, createElement(View, { style: { height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, gap: 8 } },
        canGoBack && options.headerBackVisible !== false
            ? createElement(Pressable, { role: 'button', 'aria-label': modal ? 'Cerrar' : 'Volver', onPress: goBack, style: { padding: 8 } },
                createElement(Text, { style: { fontSize: 22, color: tint } }, modal ? '✕' : '←'))
            : null,
        createElement(Text, { role: 'heading', numberOfLines: 1, style: { flex: 1, paddingLeft: canGoBack ? 0 : 8, fontSize: 20, fontWeight: '600', color: tint } },
            String(options.title ?? name)),
        options.headerRight?.({ tintColor: tint, canGoBack }) ?? null));
}

export function createNativeStackNavigator() {
    function Screen() {
        return null;
    }

    function Navigator({ initialRouteName, screenOptions, children }) {
        const screens = [];
        Children.forEach(children, (child) => {
            if (isValidElement(child) && child.type === Screen) screens.push(child.props);
        });
        const [stack, setStack] = useState(() => [{ key: `pantalla-${++counter}`, name: initialRouteName ?? screens[0]?.name, params: screens.find((s) => s.name === (initialRouteName ?? screens[0]?.name))?.initialParams }]);
        const [own, setOwn] = useState({});
        const current = useRef(stack);
        current.current = stack;

        const known = (name) => {
            if (screens.some((s) => s.name === name)) return true;
            throw new Error(`No hay ninguna pantalla que se llame «${name}» en el navegador. Las que hay: ${screens.map((s) => s.name).join(', ')}.`);
        };
        const fresh = (name, params) => ({ key: `pantalla-${++counter}`, name, params: { ...(screens.find((s) => s.name === name)?.initialParams ?? {}), ...(params ?? {}) } });
        const goBack = () => {
            if (current.current.length > 1) setStack((s) => s.slice(0, -1));
            else C.note('celular', 'atrás en la primera pantalla: la app se cerraría');
        };
        const actions = (route) => ({
            navigate: (name, params) => known(name) && setStack((s) => {
                const i = s.findIndex((r) => r.name === name);
                return i === -1 ? [...s, fresh(name, params)] : [...s.slice(0, i), { ...s[i], params: params ? { ...s[i].params, ...params } : s[i].params }];
            }),
            push: (name, params) => known(name) && setStack((s) => [...s, fresh(name, params)]),
            replace: (name, params) => known(name) && setStack((s) => [...s.slice(0, -1), fresh(name, params)]),
            goBack,
            popToTop: () => setStack((s) => s.slice(0, 1)),
            canGoBack: () => current.current.length > 1,
            setOptions: (more) => setOwn((all) => ({ ...all, [route.key]: { ...(all[route.key] ?? {}), ...more } })),
            setParams: (params) => setStack((s) => s.map((r) => (r.key === route.key ? { ...r, params: { ...r.params, ...params } } : r))),
            isFocused: () => current.current.at(-1)?.key === route.key,
        });

        useEffect(() => {
            window.__cajaRuta?.(stack.at(-1).name);
        }, [stack]);
        useEffect(() => {
            C.navigator = { canGoBack: () => current.current.length > 1, goBack, screens: () => current.current.map((r) => r.name) };
            return () => {
                C.navigator = null;
            };
        }, []);

        return createElement(View, { style: { flex: 1 } }, stack.map((route, i) => {
            const screen = screens.find((s) => s.name === route.name);
            const pick = (options) => (typeof options === 'function' ? options({ route }) : options ?? {});
            const options = { ...pick(screenOptions), ...pick(screen?.options), ...(own[route.key] ?? {}) };
            const navigation = actions(route);
            const last = i === stack.length - 1;
            return createElement(View, { key: route.key, style: { flex: 1, display: last ? 'flex' : 'none' } },
                createElement(NavigationContext.Provider, { value: navigation },
                    createElement(NavigationRouteContext.Provider, { value: route },
                        createElement(Header, { options, name: route.name, canGoBack: i > 0, goBack }),
                        createElement(View, { style: { flex: 1 } }, screen ? createElement(screen.component, { navigation, route }) : null))));
        }));
    }

    return { Navigator, Screen };
}
