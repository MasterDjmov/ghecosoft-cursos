// Los tipos de 'react-native' en la caja (R07 de React y el curso de React Native, D133). La caja usa react-native-web,
// que no trae tipos: estos son los de la plataforma, con lo que se usa en los cursos (los nombres y las props son los de
// React Native). Si un curso necesita algo más, se suma acá y se vuelve a armar el paquete
// (node scripts/build-react-toolchain.mjs).
declare module 'react-native' {
    import type { ComponentType, ReactElement, ReactNode, Ref, RefObject } from 'react';
    import { Component } from 'react';

    // ── Estilos ──
    type Dimension = number | `${number}%` | 'auto';
    type Color = string;

    export interface FlexStyle {
        flex?: number;
        flexDirection?: 'row' | 'column' | 'row-reverse' | 'column-reverse';
        flexWrap?: 'wrap' | 'nowrap' | 'wrap-reverse';
        flexGrow?: number;
        flexShrink?: number;
        flexBasis?: Dimension;
        justifyContent?: 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around' | 'space-evenly';
        alignItems?: 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline';
        alignSelf?: 'auto' | 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline';
        alignContent?: 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'space-between' | 'space-around';
        gap?: number;
        rowGap?: number;
        columnGap?: number;
        width?: Dimension;
        height?: Dimension;
        minWidth?: Dimension;
        maxWidth?: Dimension;
        minHeight?: Dimension;
        maxHeight?: Dimension;
        aspectRatio?: number;
        margin?: Dimension;
        marginTop?: Dimension;
        marginBottom?: Dimension;
        marginLeft?: Dimension;
        marginRight?: Dimension;
        marginHorizontal?: Dimension;
        marginVertical?: Dimension;
        padding?: Dimension;
        paddingTop?: Dimension;
        paddingBottom?: Dimension;
        paddingLeft?: Dimension;
        paddingRight?: Dimension;
        paddingHorizontal?: Dimension;
        paddingVertical?: Dimension;
        position?: 'absolute' | 'relative';
        top?: Dimension;
        bottom?: Dimension;
        left?: Dimension;
        right?: Dimension;
        zIndex?: number;
        overflow?: 'visible' | 'hidden' | 'scroll';
        display?: 'flex' | 'none';
    }

    export interface TransformStyle {
        transform?: Array<{ rotate: string } | { scale: number } | { translateX: number } | { translateY: number }>;
    }

    export interface ViewStyle extends FlexStyle, TransformStyle {
        backgroundColor?: Color;
        opacity?: number;
        borderWidth?: number;
        borderTopWidth?: number;
        borderBottomWidth?: number;
        borderLeftWidth?: number;
        borderRightWidth?: number;
        borderColor?: Color;
        borderBottomColor?: Color;
        borderRadius?: number;
        borderStyle?: 'solid' | 'dotted' | 'dashed';
        shadowColor?: Color;
        shadowOpacity?: number;
        shadowRadius?: number;
        shadowOffset?: { width: number; height: number };
        elevation?: number;
    }

    export interface TextStyle extends ViewStyle {
        color?: Color;
        fontSize?: number;
        fontWeight?: 'normal' | 'bold' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900';
        fontStyle?: 'normal' | 'italic';
        fontFamily?: string;
        lineHeight?: number;
        letterSpacing?: number;
        textAlign?: 'auto' | 'left' | 'right' | 'center' | 'justify';
        textDecorationLine?: 'none' | 'underline' | 'line-through' | 'underline line-through';
        textTransform?: 'none' | 'capitalize' | 'uppercase' | 'lowercase';
    }

    export interface ImageStyle extends ViewStyle {
        resizeMode?: 'cover' | 'contain' | 'stretch' | 'center';
        tintColor?: Color;
    }

    type Falsy = undefined | null | false;
    export type StyleProp<T> = T | Falsy | ReadonlyArray<StyleProp<T>>;

    type NamedStyles<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };

    export const StyleSheet: {
        create<T extends NamedStyles<T>>(styles: T & NamedStyles<any>): T;
        flatten<T>(style: StyleProp<T>): T;
        compose<T>(a: StyleProp<T>, b: StyleProp<T>): StyleProp<T>;
        readonly hairlineWidth: number;
        readonly absoluteFill: ViewStyle;
        readonly absoluteFillObject: ViewStyle;
    };

    // ── Eventos ──
    export interface GestureResponderEvent {
        nativeEvent: { locationX: number; locationY: number; pageX: number; pageY: number; timestamp: number };
    }
    export interface NativeScrollEvent {
        contentOffset: { x: number; y: number };
        contentSize: { width: number; height: number };
        layoutMeasurement: { width: number; height: number };
    }
    export interface NativeSyntheticEvent<T> {
        nativeEvent: T;
    }
    export interface LayoutChangeEvent {
        nativeEvent: { layout: { x: number; y: number; width: number; height: number } };
    }

    // ── Accesibilidad (las mismas props en todas las piezas) ──
    export interface AccessibilityProps {
        accessible?: boolean;
        accessibilityLabel?: string;
        accessibilityHint?: string;
        accessibilityRole?: 'none' | 'button' | 'link' | 'header' | 'image' | 'text' | 'search' | 'checkbox' | 'switch' | 'alert' | 'list' | 'summary';
        accessibilityState?: { disabled?: boolean; selected?: boolean; checked?: boolean | 'mixed'; busy?: boolean; expanded?: boolean };
        accessibilityLiveRegion?: 'none' | 'polite' | 'assertive';
        'aria-label'?: string;
        'aria-live'?: 'off' | 'polite' | 'assertive';
        'aria-hidden'?: boolean;
        role?: string;
    }

    export interface ViewProps extends AccessibilityProps {
        children?: ReactNode;
        style?: StyleProp<ViewStyle>;
        testID?: string;
        nativeID?: string;
        pointerEvents?: 'auto' | 'none' | 'box-none' | 'box-only';
        onLayout?: (event: LayoutChangeEvent) => void;
        ref?: Ref<any>;
    }
    export const View: ComponentType<ViewProps>;
    export const SafeAreaView: ComponentType<ViewProps>;

    export interface TextProps extends AccessibilityProps {
        children?: ReactNode;
        style?: StyleProp<TextStyle>;
        testID?: string;
        nativeID?: string;
        numberOfLines?: number;
        selectable?: boolean;
        onPress?: (event: GestureResponderEvent) => void;
        ref?: Ref<any>;
    }
    export const Text: ComponentType<TextProps>;

    export interface PressableState {
        pressed: boolean;
        hovered?: boolean;
        focused?: boolean;
    }
    export interface PressableProps extends AccessibilityProps {
        children?: ReactNode | ((state: PressableState) => ReactNode);
        style?: StyleProp<ViewStyle> | ((state: PressableState) => StyleProp<ViewStyle>);
        testID?: string;
        nativeID?: string;
        disabled?: boolean;
        onPress?: (event: GestureResponderEvent) => void;
        onPressIn?: (event: GestureResponderEvent) => void;
        onPressOut?: (event: GestureResponderEvent) => void;
        onLongPress?: (event: GestureResponderEvent) => void;
        hitSlop?: number;
        ref?: Ref<any>;
    }
    export const Pressable: ComponentType<PressableProps>;

    export interface TouchableOpacityProps extends AccessibilityProps {
        children?: ReactNode;
        style?: StyleProp<ViewStyle>;
        testID?: string;
        nativeID?: string;
        disabled?: boolean;
        activeOpacity?: number;
        onPress?: (event: GestureResponderEvent) => void;
        onLongPress?: (event: GestureResponderEvent) => void;
    }
    export const TouchableOpacity: ComponentType<TouchableOpacityProps>;

    export interface ButtonProps {
        title: string;
        onPress: (event: GestureResponderEvent) => void;
        color?: Color;
        disabled?: boolean;
        testID?: string;
        accessibilityLabel?: string;
    }
    export const Button: ComponentType<ButtonProps>;

    export interface TextInputProps extends AccessibilityProps {
        style?: StyleProp<TextStyle>;
        testID?: string;
        nativeID?: string;
        value?: string;
        defaultValue?: string;
        placeholder?: string;
        placeholderTextColor?: Color;
        onChangeText?: (text: string) => void;
        onSubmitEditing?: () => void;
        onFocus?: () => void;
        onBlur?: () => void;
        editable?: boolean;
        multiline?: boolean;
        numberOfLines?: number;
        maxLength?: number;
        secureTextEntry?: boolean;
        autoFocus?: boolean;
        autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
        autoCorrect?: boolean;
        keyboardType?: 'default' | 'numeric' | 'number-pad' | 'decimal-pad' | 'email-address' | 'phone-pad' | 'url';
        returnKeyType?: 'done' | 'go' | 'next' | 'search' | 'send';
        ref?: Ref<TextInputInstance>;
    }
    // Como en React Native 0.88: TextInput es el componente y TextInputInstance, lo que queda en su ref
    // (`useRef<TextInputInstance>(null)`); `useRef<TextInput>` no compila, igual que en un proyecto de Expo.
    export interface TextInputInstance {
        focus(): void;
        blur(): void;
        clear(): void;
        isFocused(): boolean;
    }
    export const TextInput: ComponentType<TextInputProps>;

    export interface SwitchProps extends AccessibilityProps {
        value?: boolean;
        onValueChange?: (value: boolean) => void;
        disabled?: boolean;
        testID?: string;
        nativeID?: string;
        trackColor?: { false?: Color; true?: Color };
        thumbColor?: Color;
    }
    export const Switch: ComponentType<SwitchProps>;

    export interface ActivityIndicatorProps extends ViewProps {
        animating?: boolean;
        color?: Color;
        size?: 'small' | 'large' | number;
    }
    export const ActivityIndicator: ComponentType<ActivityIndicatorProps>;

    export type ImageSource = { uri: string; width?: number; height?: number } | number;
    export interface ImageProps extends AccessibilityProps {
        source: ImageSource;
        style?: StyleProp<ImageStyle>;
        testID?: string;
        nativeID?: string;
        alt?: string;
        resizeMode?: 'cover' | 'contain' | 'stretch' | 'center';
        onLoad?: () => void;
        onError?: () => void;
    }
    export const Image: ComponentType<ImageProps>;
    export const ImageBackground: ComponentType<ImageProps & { children?: ReactNode }>;

    export interface ScrollViewProps extends ViewProps {
        contentContainerStyle?: StyleProp<ViewStyle>;
        horizontal?: boolean;
        showsVerticalScrollIndicator?: boolean;
        showsHorizontalScrollIndicator?: boolean;
        keyboardShouldPersistTaps?: 'always' | 'never' | 'handled';
        onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
        scrollEventThrottle?: number;
        pagingEnabled?: boolean;
        refreshControl?: ReactElement<RefreshControlProps>;
    }
    export const ScrollView: ComponentType<ScrollViewProps>;

    export interface RefreshControlProps extends ViewProps {
        refreshing: boolean;
        onRefresh?: () => void;
        colors?: Color[];
        tintColor?: Color;
        title?: string;
    }
    export const RefreshControl: ComponentType<RefreshControlProps>;

    export interface ListRenderItemInfo<T> {
        item: T;
        index: number;
    }
    export interface FlatListProps<T> extends ScrollViewProps {
        data: ReadonlyArray<T> | null | undefined;
        renderItem: (info: ListRenderItemInfo<T>) => ReactElement | null;
        keyExtractor?: (item: T, index: number) => string;
        ItemSeparatorComponent?: ComponentType<any> | null;
        ListEmptyComponent?: ComponentType<any> | ReactElement | null;
        ListHeaderComponent?: ComponentType<any> | ReactElement | null;
        ListFooterComponent?: ComponentType<any> | ReactElement | null;
        numColumns?: number;
        columnWrapperStyle?: StyleProp<ViewStyle>;
        initialNumToRender?: number;
        extraData?: unknown;
        onEndReached?: (info: { distanceFromEnd: number }) => void;
        onEndReachedThreshold?: number;
        refreshing?: boolean;
        onRefresh?: () => void;
    }
    export function FlatList<T>(props: FlatListProps<T>): ReactElement | null;

    export interface SectionListProps<T, S = { title: string }> extends ScrollViewProps {
        sections: ReadonlyArray<S & { data: ReadonlyArray<T> }>;
        renderItem: (info: ListRenderItemInfo<T>) => ReactElement | null;
        renderSectionHeader?: (info: { section: S & { data: ReadonlyArray<T> } }) => ReactElement | null;
        keyExtractor?: (item: T, index: number) => string;
    }
    export function SectionList<T, S = { title: string }>(props: SectionListProps<T, S>): ReactElement | null;

    export interface ModalProps {
        visible?: boolean;
        transparent?: boolean;
        animationType?: 'none' | 'slide' | 'fade';
        onRequestClose?: () => void;
        children?: ReactNode;
    }
    export const Modal: ComponentType<ModalProps>;

    export interface KeyboardAvoidingViewProps extends ViewProps {
        behavior?: 'height' | 'position' | 'padding';
    }
    export const KeyboardAvoidingView: ComponentType<KeyboardAvoidingViewProps>;

    type BarStyle = 'default' | 'light-content' | 'dark-content';
    export const StatusBar: ComponentType<{ barStyle?: BarStyle; backgroundColor?: Color; hidden?: boolean; translucent?: boolean }> & {
        setBarStyle(style: BarStyle): void;
        setBackgroundColor(color: Color): void;
        setHidden(hidden: boolean): void;
        currentHeight?: number;
    };

    // ── Lo que no es una pieza ──
    export const Platform: {
        OS: 'ios' | 'android' | 'web';
        Version: number | string;
        isTV: boolean;
        constants: { Release?: string; Model?: string; Brand?: string; [key: string]: unknown };
        select<T>(options: { ios?: T; android?: T; web?: T; native?: T; default?: T }): T;
    };

    export interface ScaledSize {
        width: number;
        height: number;
        scale: number;
        fontScale: number;
    }
    export function useWindowDimensions(): ScaledSize;
    export const Dimensions: {
        get(dim: 'window' | 'screen'): ScaledSize;
        addEventListener(type: 'change', handler: (sizes: { window: ScaledSize; screen: ScaledSize }) => void): { remove(): void };
    };
    // El botón «atrás» de Android: el que devuelve true lo atendió (la app no vuelve ni se cierra).
    export const BackHandler: {
        addEventListener(type: 'hardwareBackPress', handler: () => boolean | null | undefined): { remove(): void };
        exitApp(): void;
    };
    export function useColorScheme(): 'light' | 'dark' | null;

    export const Alert: {
        alert(title: string, message?: string, buttons?: Array<{ text: string; onPress?: () => void; style?: 'default' | 'cancel' | 'destructive' }>): void;
    };
    export const Keyboard: { dismiss(): void };
    export const Linking: { openURL(url: string): Promise<void>; canOpenURL(url: string): Promise<boolean>; getInitialURL(): Promise<string | null>; openSettings(): Promise<void> };
    export const Share: {
        share(content: { title?: string; message?: string; url?: string }): Promise<{ action: string; activityType?: string | null }>;
        sharedAction: 'sharedAction';
        dismissedAction: 'dismissedAction';
    };
    export const Vibration: { vibrate(pattern?: number | number[]): void; cancel(): void };
    export const AppRegistry: { registerComponent(name: string, getComponent: () => ComponentType<any>): void; runApplication(name: string, options: { rootTag: Element | null; initialProps?: object }): void };

    // ── Arrastrar con el dedo ──
    export interface PanResponderGestureState {
        stateID: number;
        moveX: number;
        moveY: number;
        x0: number;
        y0: number;
        dx: number;
        dy: number;
        vx: number;
        vy: number;
        numberActiveTouches: number;
    }
    type PanHandler<R = void> = (event: GestureResponderEvent, gestureState: PanResponderGestureState) => R;
    export interface PanResponderCallbacks {
        onStartShouldSetPanResponder?: PanHandler<boolean>;
        onStartShouldSetPanResponderCapture?: PanHandler<boolean>;
        onMoveShouldSetPanResponder?: PanHandler<boolean>;
        onMoveShouldSetPanResponderCapture?: PanHandler<boolean>;
        onPanResponderGrant?: PanHandler;
        onPanResponderStart?: PanHandler;
        onPanResponderMove?: PanHandler;
        onPanResponderEnd?: PanHandler;
        onPanResponderRelease?: PanHandler;
        onPanResponderTerminate?: PanHandler;
        onPanResponderTerminationRequest?: PanHandler<boolean>;
        onShouldBlockNativeResponder?: PanHandler<boolean>;
    }
    export interface PanResponderInstance {
        panHandlers: Record<string, unknown>;
    }
    export const PanResponder: { create(config: PanResponderCallbacks): PanResponderInstance };

    export namespace Animated {
        class Value {
            constructor(value: number);
            setValue(value: number): void;
            setOffset(offset: number): void;
            flattenOffset(): void;
            interpolate(config: { inputRange: number[]; outputRange: number[] | string[] }): Value;
        }
        interface CompositeAnimation {
            start(callback?: (result: { finished: boolean }) => void): void;
            stop(): void;
        }
        type Point = { x: number; y: number };
        function timing(value: Value, config: { toValue: number; duration?: number; delay?: number; useNativeDriver: boolean }): CompositeAnimation;
        function timing(value: ValueXY, config: { toValue: Point; duration?: number; delay?: number; useNativeDriver: boolean }): CompositeAnimation;
        function spring(value: Value, config: { toValue: number; useNativeDriver: boolean; friction?: number; tension?: number; bounciness?: number; speed?: number }): CompositeAnimation;
        function spring(value: ValueXY, config: { toValue: Point; useNativeDriver: boolean; friction?: number; tension?: number; bounciness?: number; speed?: number }): CompositeAnimation;
        function sequence(animations: CompositeAnimation[]): CompositeAnimation;
        function parallel(animations: CompositeAnimation[]): CompositeAnimation;
        function delay(time: number): CompositeAnimation;
        function loop(animation: CompositeAnimation, config?: { iterations?: number; resetBeforeIteration?: boolean }): CompositeAnimation;
        class ValueXY {
            constructor(value?: { x: number; y: number });
            x: Value;
            y: Value;
            setValue(value: { x: number; y: number }): void;
            setOffset(value: { x: number; y: number }): void;
            flattenOffset(): void;
            extractOffset(): void;
            getLayout(): { left: Value; top: Value };
            getTranslateTransform(): [{ translateX: Value }, { translateY: Value }];
        }
        function event(argMapping: unknown[], config?: { useNativeDriver: boolean; listener?: (...args: any[]) => void }): (...args: any[]) => void;
        const View: ComponentType<Omit<ViewProps, 'style'> & { style?: any }>;
        const Text: ComponentType<Omit<TextProps, 'style'> & { style?: any }>;
        const Image: ComponentType<any>;
    }

    export type { RefObject };
}
