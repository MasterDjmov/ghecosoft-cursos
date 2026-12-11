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
