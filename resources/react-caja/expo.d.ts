// Los tipos de los módulos de Expo que simula la caja (D133, js-sandbox/nativo/): los nombres y las props son los de
// Expo, con lo que se usa en el curso de React Native. Si un curso necesita algo más, se suma acá y se vuelve a armar
// el paquete (node scripts/build-react-toolchain.mjs).
declare module 'react-native-safe-area-context' {
    import type { ComponentType, Context, ReactNode } from 'react';
    import type { ViewProps } from 'react-native';

    export interface EdgeInsets { top: number; right: number; bottom: number; left: number }
    export interface Rect { x: number; y: number; width: number; height: number }
    export type Edge = 'top' | 'right' | 'bottom' | 'left';

    export const SafeAreaProvider: ComponentType<{ children?: ReactNode; style?: ViewProps['style'] }>;
    export const SafeAreaView: ComponentType<ViewProps & { edges?: readonly Edge[] }>;
    export function useSafeAreaInsets(): EdgeInsets;
    export function useSafeAreaFrame(): Rect;
    export const SafeAreaInsetsContext: Context<EdgeInsets | null>;
    export const initialWindowMetrics: { insets: EdgeInsets; frame: Rect };
}

declare module 'expo-status-bar' {
    import type { ComponentType } from 'react';

    export type StatusBarStyle = 'auto' | 'inverted' | 'light' | 'dark';
    // Como en el SDK 58: la app ocupa toda la pantalla y la barra es transparente (se ve el fondo de la app detrás),
    // así que ya no tiene backgroundColor ni translucent.
    export const StatusBar: ComponentType<{ style?: StatusBarStyle; hidden?: boolean; animated?: boolean }>;
    export function setStatusBarStyle(style: StatusBarStyle): void;
    export function setStatusBarHidden(hidden: boolean): void;
}

declare module '@react-native-async-storage/async-storage' {
    const AsyncStorage: {
        getItem(key: string): Promise<string | null>;
        setItem(key: string, value: string): Promise<void>;
        removeItem(key: string): Promise<void>;
        mergeItem(key: string, value: string): Promise<void>;
        clear(): Promise<void>;
        getAllKeys(): Promise<readonly string[]>;
        multiGet(keys: readonly string[]): Promise<readonly [string, string | null][]>;
        multiSet(pairs: ReadonlyArray<readonly [string, string]>): Promise<void>;
        multiRemove(keys: readonly string[]): Promise<void>;
    };
    export default AsyncStorage;
    export function useAsyncStorage(key: string): { getItem(): Promise<string | null>; setItem(value: string): Promise<void>; removeItem(): Promise<void> };
}

declare module 'expo-speech' {
    export interface SpeechOptions {
        language?: string;
        pitch?: number;
        rate?: number;
        voice?: string;
        onStart?: () => void;
        onDone?: () => void;
        onStopped?: () => void;
        onError?: (error: Error) => void;
    }
    export interface Voice { identifier: string; name: string; language: string; quality: string }
    export function speak(text: string, options?: SpeechOptions): void;
    export function stop(): Promise<void>;
    export function isSpeakingAsync(): Promise<boolean>;
    export function getAvailableVoicesAsync(): Promise<Voice[]>;
    export const maxSpeechInputLength: number;
}

declare module 'expo-haptics' {
    export enum ImpactFeedbackStyle { Light = 'light', Medium = 'medium', Heavy = 'heavy', Soft = 'soft', Rigid = 'rigid' }
    export enum NotificationFeedbackType { Success = 'success', Warning = 'warning', Error = 'error' }
    export function impactAsync(style?: ImpactFeedbackStyle): Promise<void>;
    export function notificationAsync(type?: NotificationFeedbackType): Promise<void>;
    export function selectionAsync(): Promise<void>;
}

declare module 'expo-sensors' {
    export interface AccelerometerMeasurement { x: number; y: number; z: number; timestamp: number }
    export interface EventSubscription { remove(): void }
    export interface SensorPermission { status: 'granted' | 'denied' | 'undetermined'; granted: boolean; canAskAgain: boolean; expires: 'never' | number }
    export const Accelerometer: {
        addListener(listener: (measurement: AccelerometerMeasurement) => void): EventSubscription;
        removeAllListeners(): void;
        removeSubscription(subscription: EventSubscription): void;
        setUpdateInterval(intervalMs: number): void;
        hasListeners(): boolean;
        getListenerCount(): number;
        isAvailableAsync(): Promise<boolean>;
        getPermissionsAsync(): Promise<SensorPermission>;
        requestPermissionsAsync(): Promise<SensorPermission>;
    };
}

declare module 'expo-clipboard' {
    export function setStringAsync(text: string): Promise<boolean>;
    export function getStringAsync(): Promise<string>;
    export function hasStringAsync(): Promise<boolean>;
}

declare module '@react-native-community/netinfo' {
    export interface NetInfoState {
        isConnected: boolean | null;
        isInternetReachable: boolean | null;
        type: 'wifi' | 'cellular' | 'none' | 'unknown';
        details: unknown;
    }
    const NetInfo: {
        fetch(): Promise<NetInfoState>;
        addEventListener(listener: (state: NetInfoState) => void): () => void;
    };
    export default NetInfo;
    export function fetch(): Promise<NetInfoState>;
    export function addEventListener(listener: (state: NetInfoState) => void): () => void;
    export function useNetInfo(): NetInfoState;
}

declare module 'expo-location' {
    export enum Accuracy { Lowest = 1, Low = 2, Balanced = 3, High = 4, Highest = 5, BestForNavigation = 6 }
    export enum PermissionStatus { GRANTED = 'granted', DENIED = 'denied', UNDETERMINED = 'undetermined' }
    export interface PermissionResponse { status: PermissionStatus | 'granted' | 'denied' | 'undetermined'; granted: boolean; canAskAgain: boolean; expires: 'never' | number }
    export interface LocationObjectCoords { latitude: number; longitude: number; altitude: number | null; accuracy: number | null; altitudeAccuracy: number | null; heading: number | null; speed: number | null }
    export interface LocationObject { coords: LocationObjectCoords; timestamp: number; mocked?: boolean }
    export interface LocationGeocodedAddress { name: string | null; street: string | null; city: string | null; region: string | null; country: string | null; isoCountryCode: string | null; postalCode: string | null }
    export function requestForegroundPermissionsAsync(): Promise<PermissionResponse>;
    export function getForegroundPermissionsAsync(): Promise<PermissionResponse>;
    export function getCurrentPositionAsync(options?: { accuracy?: Accuracy }): Promise<LocationObject>;
    export function getLastKnownPositionAsync(): Promise<LocationObject | null>;
    export function watchPositionAsync(options: { accuracy?: Accuracy; timeInterval?: number; distanceInterval?: number }, callback: (location: LocationObject) => void): Promise<{ remove(): void }>;
    export function reverseGeocodeAsync(location: { latitude: number; longitude: number }): Promise<LocationGeocodedAddress[]>;
}

declare module 'expo-image-picker' {
    export enum MediaTypeOptions { All = 'All', Images = 'Images', Videos = 'Videos' }
    export enum PermissionStatus { GRANTED = 'granted', DENIED = 'denied', UNDETERMINED = 'undetermined' }
    export interface PermissionResponse { status: PermissionStatus | 'granted' | 'denied' | 'undetermined'; granted: boolean; canAskAgain: boolean; expires: 'never' | number }
    export interface ImagePickerAsset { uri: string; width: number; height: number; fileName?: string | null; mimeType?: string; type?: 'image' | 'video' }
    export type ImagePickerResult = { canceled: false; assets: ImagePickerAsset[] } | { canceled: true; assets: null };
    export interface ImagePickerOptions { mediaTypes?: MediaTypeOptions | 'images' | 'videos' | Array<'images' | 'videos'>; allowsEditing?: boolean; aspect?: [number, number]; quality?: number }
    export function requestCameraPermissionsAsync(): Promise<PermissionResponse>;
    export function getCameraPermissionsAsync(): Promise<PermissionResponse>;
    export function requestMediaLibraryPermissionsAsync(): Promise<PermissionResponse>;
    export function getMediaLibraryPermissionsAsync(): Promise<PermissionResponse>;
    export function launchCameraAsync(options?: ImagePickerOptions): Promise<ImagePickerResult>;
    export function launchImageLibraryAsync(options?: ImagePickerOptions): Promise<ImagePickerResult>;
}

declare module 'expo-notifications' {
    export enum SchedulableTriggerInputTypes { TIME_INTERVAL = 'timeInterval', DATE = 'date', DAILY = 'daily' }
    export enum AndroidImportance { DEFAULT = 3, HIGH = 4, MAX = 5 }
    export interface PermissionResponse { status: 'granted' | 'denied' | 'undetermined'; granted: boolean; canAskAgain: boolean; expires: 'never' | number }
    export interface NotificationContentInput { title?: string; body?: string; data?: Record<string, unknown>; sound?: boolean | string }
    export type NotificationTriggerInput = null | { type?: SchedulableTriggerInputTypes | 'timeInterval' | 'date'; seconds?: number; date?: Date | number; repeats?: boolean; channelId?: string };
    export interface Notification { request: { identifier: string; content: { title: string; body: string; data?: Record<string, unknown> } }; date: number }
    export function requestPermissionsAsync(): Promise<PermissionResponse>;
    export function getPermissionsAsync(): Promise<PermissionResponse>;
    export function setNotificationHandler(handler: { handleNotification: (notification: Notification) => Promise<{ shouldShowBanner?: boolean; shouldShowList?: boolean; shouldPlaySound?: boolean; shouldSetBadge?: boolean; shouldShowAlert?: boolean }> } | null): void;
    export function setNotificationChannelAsync(id: string, channel: { name: string; importance: AndroidImportance }): Promise<unknown>;
    export function scheduleNotificationAsync(request: { content: NotificationContentInput; trigger: NotificationTriggerInput }): Promise<string>;
    export function cancelScheduledNotificationAsync(id: string): Promise<void>;
    export function cancelAllScheduledNotificationsAsync(): Promise<void>;
    export function getAllScheduledNotificationsAsync(): Promise<Array<{ identifier: string; content: NotificationContentInput }>>;
    export function addNotificationReceivedListener(listener: (notification: Notification) => void): { remove(): void };
}

declare module 'expo-router' {
    import type { ComponentType, ReactElement, ReactNode } from 'react';
    import type { TextProps, StyleProp, ViewStyle, TextStyle } from 'react-native';
    type Params = Record<string, string | number | boolean | Array<string | number> | undefined>;
    export type Href = string | { pathname: string; params?: Params };
    interface NavigateOptions { replace?: boolean; push?: boolean }
    export interface Router {
        push(href: Href): void;
        navigate(href: Href): void;
        replace(href: Href): void;
        back(): void;
        canGoBack(): boolean;
        dismiss(count?: number): void;
        dismissAll(): void;
        dismissTo(href: Href): void;
        canDismiss(): boolean;
        setParams(params: Params): void;
    }
    export const router: Router;
    export function useRouter(): Router;
    export function useLocalSearchParams<T extends Record<string, string | string[]> = Record<string, string | string[]>>(): Partial<T>;
    export function useGlobalSearchParams<T extends Record<string, string | string[]> = Record<string, string | string[]>>(): Partial<T>;
    export function useSearchParams<T extends Record<string, string | string[]> = Record<string, string | string[]>>(): Partial<T>;
    export function usePathname(): string;
    export function useSegments(): string[];
    export function useIsFocused(): boolean;
    export function useFocusEffect(effect: () => void | (() => void)): void;
    export function useRootNavigationState(): { key: string; index: number; routes: Array<{ key: string; name: string; params: Params }> };
    export function useNavigation(): {
        setOptions(options: ScreenOptions): void;
        goBack(): void;
        canGoBack(): boolean;
        navigate(name: string, params?: Params): void;
        isFocused(): boolean;
    };
    export interface ScreenOptions {
        title?: string;
        headerShown?: boolean;
        headerTitle?: string | ((props: { children: string; tintColor?: string }) => ReactNode);
        headerTitleAlign?: 'left' | 'center';
        headerTintColor?: string;
        headerStyle?: { backgroundColor?: string };
        headerTitleStyle?: StyleProp<TextStyle>;
        headerShadowVisible?: boolean;
        headerBackVisible?: boolean;
        headerLeft?: (props: { tintColor?: string; canGoBack: boolean }) => ReactNode;
        headerRight?: (props: { tintColor?: string; canGoBack: boolean }) => ReactNode;
        contentStyle?: StyleProp<ViewStyle>;
        presentation?: 'card' | 'modal' | 'transparentModal' | 'fullScreenModal';
        animation?: string;
        // Tabs
        href?: Href | null;
        tabBarLabel?: string;
        tabBarIcon?: (props: { focused: boolean; color: string; size: number }) => ReactNode;
        tabBarActiveTintColor?: string;
        tabBarInactiveTintColor?: string;
        tabBarBadge?: string | number;
        tabBarStyle?: StyleProp<ViewStyle> & { display?: 'flex' | 'none' };
    }
    type OptionsOrFn = ScreenOptions | ((props: { route: { name: string; params: Params } }) => ScreenOptions);
    interface ScreenProps { name?: string; options?: OptionsOrFn }
    interface NavigatorProps { screenOptions?: OptionsOrFn; children?: ReactNode; initialRouteName?: string }
    export const Stack: ComponentType<NavigatorProps> & { Screen: ComponentType<ScreenProps>; Protected: ComponentType<{ guard: boolean; children?: ReactNode }> };
    export const Tabs: ComponentType<NavigatorProps> & { Screen: ComponentType<ScreenProps> };
    export function Slot(): ReactElement;
    export function Redirect(props: { href: Href }): null;
    export interface LinkProps extends Omit<TextProps, 'onPress'> {
        href: Href;
        replace?: boolean;
        push?: boolean;
        asChild?: boolean;
        onPress?: (event: unknown) => void;
        children?: ReactNode;
    }
    export const Link: ComponentType<LinkProps> & { resolveHref(href: Href): string };
    export function ExpoRoot(props: { routes: Array<{ file: string; module: unknown }> }): ReactElement;
    export const SplashScreen: { preventAutoHideAsync(): Promise<boolean>; hideAsync(): Promise<void> };
}

// React Navigation (R03): lo que hay debajo de Expo Router, la pila con createNativeStackNavigator.
declare module '@react-navigation/native' {
    import type { ReactNode, ReactElement } from 'react';
    export type ParamListBase = Record<string, object | undefined>;
    export function NavigationContainer(props: { children?: ReactNode }): ReactElement;
    export function useNavigation<T = import('@react-navigation/native-stack').NativeStackNavigationProp<ParamListBase>>(): T;
    export function useRoute<T = { key: string; name: string; params?: object }>(): T;
    export function useIsFocused(): boolean;
}

declare module '@react-navigation/native-stack' {
    import type { ComponentType, ReactNode, ReactElement } from 'react';
    import type { ParamListBase } from '@react-navigation/native';
    export interface NativeStackNavigationOptions {
        title?: string;
        headerShown?: boolean;
        headerTintColor?: string;
        headerStyle?: { backgroundColor?: string };
        headerBackVisible?: boolean;
        headerRight?: (props: { tintColor?: string; canGoBack: boolean }) => ReactNode;
        presentation?: 'card' | 'modal' | 'formSheet';
    }
    type Args<P extends ParamListBase, K extends keyof P> = undefined extends P[K] ? [screen: K, params?: P[K]] : [screen: K, params: P[K]];
    export interface NativeStackNavigationProp<P extends ParamListBase, K extends keyof P = keyof P> {
        navigate<R extends keyof P>(...args: Args<P, R>): void;
        push<R extends keyof P>(...args: Args<P, R>): void;
        replace<R extends keyof P>(...args: Args<P, R>): void;
        goBack(): void;
        popToTop(): void;
        canGoBack(): boolean;
        isFocused(): boolean;
        setOptions(options: NativeStackNavigationOptions): void;
        setParams(params: Partial<NonNullable<P[K]>>): void;
    }
    export interface NativeStackScreenProps<P extends ParamListBase, K extends keyof P = keyof P> {
        navigation: NativeStackNavigationProp<P, K>;
        route: { key: string; name: K; params: P[K] };
    }
    type Options<P extends ParamListBase> = NativeStackNavigationOptions | ((props: { route: { key: string; name: keyof P; params?: object } }) => NativeStackNavigationOptions);
    export function createNativeStackNavigator<P extends ParamListBase = ParamListBase>(): {
        Navigator: (props: { initialRouteName?: keyof P & string; screenOptions?: Options<P>; children?: ReactNode }) => ReactElement;
        Screen: <K extends keyof P & string>(props: { name: K; component: ComponentType<any>; options?: Options<P>; initialParams?: Partial<NonNullable<P[K]>> }) => ReactElement | null;
    };
}

// Las pruebas de una app (R04): la Testing Library de React Native, con el vitest de la caja (nativo/testing-library.js).
declare module '@testing-library/react-native' {
    import type { ReactElement } from 'react';
    type Texto = string | RegExp;
    type Opciones = { exact?: boolean };
    type Rol = { name?: Texto; disabled?: boolean };
    interface Consultas {
        getByText(texto: Texto, opciones?: Opciones): HTMLElement;
        getAllByText(texto: Texto, opciones?: Opciones): HTMLElement[];
        queryByText(texto: Texto, opciones?: Opciones): HTMLElement | null;
        queryAllByText(texto: Texto, opciones?: Opciones): HTMLElement[];
        findByText(texto: Texto, opciones?: Opciones): Promise<HTMLElement>;
        findAllByText(texto: Texto, opciones?: Opciones): Promise<HTMLElement[]>;
        getByTestId(id: Texto): HTMLElement;
        getAllByTestId(id: Texto): HTMLElement[];
        queryByTestId(id: Texto): HTMLElement | null;
        queryAllByTestId(id: Texto): HTMLElement[];
        findByTestId(id: Texto): Promise<HTMLElement>;
        findAllByTestId(id: Texto): Promise<HTMLElement[]>;
        getByRole(rol: string, opciones?: Rol): HTMLElement;
        getAllByRole(rol: string, opciones?: Rol): HTMLElement[];
        queryByRole(rol: string, opciones?: Rol): HTMLElement | null;
        queryAllByRole(rol: string, opciones?: Rol): HTMLElement[];
        findByRole(rol: string, opciones?: Rol): Promise<HTMLElement>;
        findAllByRole(rol: string, opciones?: Rol): Promise<HTMLElement[]>;
        getByLabelText(texto: Texto, opciones?: Opciones): HTMLElement;
        getAllByLabelText(texto: Texto, opciones?: Opciones): HTMLElement[];
        queryByLabelText(texto: Texto, opciones?: Opciones): HTMLElement | null;
        queryAllByLabelText(texto: Texto, opciones?: Opciones): HTMLElement[];
        findByLabelText(texto: Texto, opciones?: Opciones): Promise<HTMLElement>;
        findAllByLabelText(texto: Texto, opciones?: Opciones): Promise<HTMLElement[]>;
        getByPlaceholderText(texto: Texto, opciones?: Opciones): HTMLElement;
        getAllByPlaceholderText(texto: Texto, opciones?: Opciones): HTMLElement[];
        queryByPlaceholderText(texto: Texto, opciones?: Opciones): HTMLElement | null;
        queryAllByPlaceholderText(texto: Texto, opciones?: Opciones): HTMLElement[];
        findByPlaceholderText(texto: Texto, opciones?: Opciones): Promise<HTMLElement>;
        findAllByPlaceholderText(texto: Texto, opciones?: Opciones): Promise<HTMLElement[]>;
        getByDisplayValue(texto: Texto, opciones?: Opciones): HTMLElement;
        getAllByDisplayValue(texto: Texto, opciones?: Opciones): HTMLElement[];
        queryByDisplayValue(texto: Texto, opciones?: Opciones): HTMLElement | null;
        queryAllByDisplayValue(texto: Texto, opciones?: Opciones): HTMLElement[];
        findByDisplayValue(texto: Texto, opciones?: Opciones): Promise<HTMLElement>;
        findAllByDisplayValue(texto: Texto, opciones?: Opciones): Promise<HTMLElement[]>;
    }
    export const screen: Consultas;
    export function render(elemento: ReactElement): Consultas & { unmount(): void; rerender(elemento: ReactElement): void; debug(): void };
    export const fireEvent: {
        (elemento: HTMLElement, evento: 'press' | 'changeText' | 'longPress', ...datos: unknown[]): void;
        press(elemento: HTMLElement): void;
        changeText(elemento: HTMLElement, texto: string): void;
        longPress(elemento: HTMLElement): void;
        scroll(elemento: HTMLElement, datos?: unknown): void;
    };
    export const userEvent: {
        setup(): {
            press(elemento: HTMLElement): Promise<void>;
            type(elemento: HTMLElement, texto: string): Promise<void>;
            clear(elemento: HTMLElement): Promise<void>;
        };
    };
    export function waitFor<T>(fn: () => T | Promise<T>, opciones?: { timeout?: number }): Promise<T>;
    export function within(elemento: HTMLElement): Consultas;
    export function act(fn: () => void | Promise<void>): Promise<void>;
    export function cleanup(): void;
}

// En un proyecto de Expo las pruebas corren con Jest: describe, it y expect se importan de '@jest/globals'.
declare module '@jest/globals' {
    export { describe, it, test, expect, beforeEach, afterEach } from 'vitest';
    import type { Mock } from 'vitest';
    export const jest: { fn<A extends unknown[] = any[], R = any>(impl?: (...args: A) => R): Mock<A, R> };
}
