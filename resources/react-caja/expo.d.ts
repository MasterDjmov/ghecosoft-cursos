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
    export const StatusBar: ComponentType<{ style?: StatusBarStyle; backgroundColor?: string; hidden?: boolean; translucent?: boolean; animated?: boolean }>;
    export function setStatusBarStyle(style: StatusBarStyle): void;
    export function setStatusBarBackgroundColor(color: string): void;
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
    export interface Notification { request: { identifier: string; content: { title: string; body: string; data: Record<string, unknown> } }; date: number }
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
