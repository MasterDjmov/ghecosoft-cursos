# RAMA R01 · La Isla de los Telares: la pantalla del celular

```meta
tipo: tronco
posicion: 1
```

## R01-N01 · La muesca y la barra: la zona segura

```meta
tipo: tema
padre: R00-N01
precio: 10
criatura: goblin
temas: rn.pantalla
usa: react.native
```

### Crónica

El puente de cuerda termina en una isla de rocas llena de **telares gigantes** de madera, al aire libre. Entre los postes hay redes de luz tendidas, y el viento las hace brillar. Dos chicos con gorros de pompón, **Mareo y Ola**, tejen una red y se pelean por quién tiene la punta.

En el centro de la isla, colgada entre dos telares, está **Reacta**: una araña de cristal celeste, grande como un carro, redondeada, con ojos grandes como anteojos. Teje sin parar con sus ocho patas finas, y cada hilo que suelta es de luz. —Llegaste —dice, con una voz suave—. Mostrame tu espejo.

Vex le muestra el marco. Arriba, el cartel se mete debajo de la hora y de la batería; abajo, el botón queda pegado al borde. —Un espejo no es una hoja —dice Reacta—. Tiene bordes que muerden. Primero, aprendé dónde se puede tejer.

### Objetivos

- Saber qué es la **zona segura**: la parte de la pantalla que no tapan la muesca, la barra de arriba ni la barra de gestos de abajo.
- Usar `SafeAreaView` de `react-native-safe-area-context` y `useSafeAreaInsets`.
- Configurar la barra de estado con `StatusBar` de Expo.
- Preguntar en qué sistema corre la app con `Platform`.

### Antes de empezar

- La Clase 0 (la primera app, `StyleSheet` y `StatusBar`).

### Explicación

#### Lo que muerde
Los celulares no son rectángulos perfectos: arriba tienen la **muesca** (el recorte de la cámara) y la **barra de estado** (hora, señal, batería); abajo, en muchos, una **barra de gestos**. Lo que dibujes ahí queda tapado. La parte que se ve entera se llama **zona segura** (*safe area*).

#### `SafeAreaView`
`SafeAreaView` es un `View` que se corre solo para quedar adentro de la zona segura. Hay dos:

- el de `'react-native'`: **solo funciona en iPhone**; en Android no hace nada;
- el de `'react-native-safe-area-context'`: funciona en los dos. Es el que trae Expo, y el que se usa.

```tsx
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }}>
        {/* la pantalla */}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
```

`SafeAreaProvider` va una vez, afuera de todo: es el que mide los bordes del celular.

#### `useSafeAreaInsets`
A veces no querés correr toda la pantalla, sino una pieza: un botón flotante abajo, por ejemplo. `useSafeAreaInsets()` te dice cuánto muerde cada borde (`top`, `bottom`, `left`, `right`), en números:

```tsx
const bordes = useSafeAreaInsets();
<View style={{ position: 'absolute', bottom: bordes.bottom + 16 }} />
```

#### `Platform`
`Platform.OS` dice dónde corre la app: `'android'`, `'ios'` o `'web'`. El Espejo es un Android, así que dice `'android'` (con Expo, en la web, diría `'web'`). `Platform.select` elige un valor según el sistema:

```tsx
const color = Platform.select({ android: 'verde', ios: 'azul', default: 'gris' });
```

### Código de ejemplo

```tsx
import { View, Text, Platform, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

export default function Telares() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={estilos.pantalla}>
        <StatusBar style="light" />
        <Text style={estilos.titulo}>La Isla de los Telares</Text>
        <Text style={estilos.texto}>Corre en {Platform.OS}</Text>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, padding: 16, backgroundColor: '#0f172a' },
  titulo: { fontSize: 22, fontWeight: 'bold', color: '#67e8f9' },
  texto: { color: '#e2e8f0' },
});
```

### ¿Para qué sirve?

Cada celular tiene la muesca y las barras en un lugar distinto. Con la zona segura, tu app se ve bien en todos sin tener que medir a mano.

### Errores habituales

**El `SafeAreaView` de `'react-native'` en Android.** No hace nada: usá el de `'react-native-safe-area-context'`.

**Olvidarse del `SafeAreaProvider`.** Sin él, los bordes no se miden.

**Medir a mano** (`paddingTop: 40`): en otro celular queda mal.

### Referencias

- [react-native-safe-area-context en Expo](https://docs.expo.dev/versions/latest/sdk/safe-area-context/) (en inglés).
- [StatusBar de Expo](https://docs.expo.dev/versions/latest/sdk/status-bar/) (en inglés).
- [Platform](https://reactnative.dev/docs/platform) (en inglés).

### Micro-misión R01-N01-P1 · El cartel mordido

```meta
lugar: La Isla de los Telares
personajes: Vex, Gheco, Reacta
carta: Zona segura | SafeAreaProvider afuera de todo · SafeAreaView de 'react-native-safe-area-context' · se corre solo
recompensa: xp 10, oro 10
```

#### Escena
El cartel de Vex se mete debajo de la hora y de la batería. Reacta estira una pata y señala el borde de arriba del espejo. —Ahí no se teje —dice.

#### Gheco sugiere
La **zona segura** es la parte de la pantalla que no tapan la muesca ni las barras. `SafeAreaView` (de `'react-native-safe-area-context'`) se corre solo para quedar adentro, y `SafeAreaProvider` va afuera de todo, una vez:

```tsx
<SafeAreaProvider>
  <SafeAreaView style={{ flex: 1 }}>
    …
  </SafeAreaView>
</SafeAreaProvider>
```

#### Desafío
Hacé que el cartel quede adentro de la zona segura.

#### Pasos
1. Importá `SafeAreaProvider` y `SafeAreaView` de `'react-native-safe-area-context'`.
2. Cambiá el `View` de afuera por un `SafeAreaView` (dejale el `nativeID` y el `style`).
3. Envolvé todo en un `SafeAreaProvider`.
4. Tocá **Ejecutar**: el cartel baja.

#### Estado
```
estilo #pantalla { padding-top }
```

#### Código inicial
```tsx
import { View, Text } from 'react-native';

export default function App() {
  return (
    <View nativeID="pantalla" style={{ flex: 1, backgroundColor: '#0f172a' }}>
      <Text style={{ fontSize: 22, color: '#67e8f9' }}>La Isla de los Telares</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
estilo #pantalla { padding-top }: 32px
```

#### Solución
```tsx
import { Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView nativeID="pantalla" style={{ flex: 1, backgroundColor: '#0f172a' }}>
        <Text style={{ fontSize: 22, color: '#67e8f9' }}>La Isla de los Telares</Text>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
```

#### Al superarla
El cartel baja solo, justo debajo de la barra. Reacta suelta un hilo que marca el borde de la zona segura, como una costura. —Ahora sí —dice—. Ahí adentro, todo se ve.

#### Imagen
- La Isla de los Telares: una isla de rocas con telares gigantes de madera al aire libre, redes de luz tendidas entre postes y casitas de piedra; el mar color pizarra alrededor.
- Reacta (araña de cristal celeste translúcido, del tamaño de un carro, redondeada y amable, ojos grandes como anteojos, ocho patas finas como agujas de tejer, chal de hilos de luz) cose con un hilo el borde de un espejo.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) sostiene el marco de espejo; Gheco.

### Micro-misión R01-N01-P2 · El que no hace nada

```meta
lugar: La Isla de los Telares
personajes: Vex, Gheco, Mareo, Ola
criatura: goblin
carta: Dos SafeAreaView | el de 'react-native' solo anda en iPhone · en Android no corre nada · el de safe-area-context anda en los dos
recompensa: xp 10, oro 10
```

#### Escena
Mareo copió la pantalla de un libro viejo y usó `SafeAreaView`, pero en su espejo el cartel sigue mordido. —¡Pero lo puse! —se queja. Ola se ríe.

#### Gheco sugiere
Hay dos `SafeAreaView`. El que viene de `'react-native'` **solo funciona en iPhone**: en Android (como el Espejo, y la mayoría de los celulares) no hace nada. El que funciona en los dos es el de `'react-native-safe-area-context'`, con su `SafeAreaProvider` afuera.

#### Desafío
Arreglá la pantalla de Mareo para que funcione en Android.

#### Pasos
1. Sacá `SafeAreaView` del import de `'react-native'`.
2. Importalo, con `SafeAreaProvider`, de `'react-native-safe-area-context'`.
3. Envolvé todo en un `SafeAreaProvider`.
4. Tocá **Ejecutar**.

#### Estado
```
estilo #red { padding-top }
```

#### Código inicial
```tsx
import { Text, SafeAreaView } from 'react-native';

export default function App() {
  return (
    <SafeAreaView nativeID="red" style={{ flex: 1, backgroundColor: '#14532d' }}>
      <Text style={{ fontSize: 20, color: '#bbf7d0' }}>La red de Mareo</Text>
    </SafeAreaView>
  );
}
```

#### Salida esperada
```
── Estado ──
estilo #red { padding-top }: 32px
```

#### Solución
```tsx
import { Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView nativeID="red" style={{ flex: 1, backgroundColor: '#14532d' }}>
        <Text style={{ fontSize: 20, color: '#bbf7d0' }}>La red de Mareo</Text>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
```

#### Al superarla
El cartel de Mareo baja. —¡Ahora sí! —grita, y le saca la lengua a Ola. Ola anota en su red: *el de react-native, solo en iPhone*.

#### Imagen
- La Isla de los Telares (telares gigantes de madera al aire libre, redes de luz entre postes).
- Mareo y Ola (mellizos de 10 años, buzos de lana cerrados verde y naranja, gorros con pompón, una red al hombro); Mareo festeja con el espejo en la mano.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho, chaqueta obsidiana) y Gheco; un goblin pescador de algas que se escapa.

### Micro-misión R01-N01-P3 · El botón de abajo

```meta
lugar: La Isla de los Telares
personajes: Vex, Gheco, Reacta
carta: useSafeAreaInsets | const bordes = useSafeAreaInsets() · top, bottom, left, right · para correr una sola pieza
recompensa: xp 10, oro 10
```

#### Escena
El botón **Tejer** flota abajo, pero queda pegado a la barra de gestos y cuesta tocarlo. Reacta lo empuja un poquito con una pata. —Más arriba —dice.

#### Gheco sugiere
`useSafeAreaInsets()` dice cuánto muerde cada borde del celular, en números: `top`, `bottom`, `left` y `right`. Sirve para correr **una sola pieza**, como un botón flotante:

```tsx
const bordes = useSafeAreaInsets();

<Pressable style={{ position: 'absolute', bottom: bordes.bottom + 16 }} />
```

Se usa adentro de un `SafeAreaProvider`.

#### Desafío
Hacé que el botón quede 16 más arriba que el borde de abajo de la zona segura.

#### Pasos
1. En `Telar`, en lugar de `___`, escribí `bordes.bottom + 16`.
2. Tocá **Ejecutar**.

#### Estado
```
estilo #tejer { bottom }
```

#### Código inicial
```tsx
import { View, Text, Pressable } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

function Telar() {
  const bordes = useSafeAreaInsets();

  return (
    <View style={{ flex: 1, backgroundColor: '#0f172a' }}>
      <Pressable nativeID="tejer" style={{ position: 'absolute', right: 16, bottom: ___, padding: 16, borderRadius: 32, backgroundColor: '#22d3ee' }}>
        <Text>Tejer</Text>
      </Pressable>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Telar />
    </SafeAreaProvider>
  );
}
```

#### Salida esperada
```
── Estado ──
estilo #tejer { bottom }: 32px
```

#### Solución
```tsx
import { View, Text, Pressable } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

function Telar() {
  const bordes = useSafeAreaInsets();

  return (
    <View style={{ flex: 1, backgroundColor: '#0f172a' }}>
      <Pressable nativeID="tejer" style={{ position: 'absolute', right: 16, bottom: bordes.bottom + 16, padding: 16, borderRadius: 32, backgroundColor: '#22d3ee' }}>
        <Text>Tejer</Text>
      </Pressable>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Telar />
    </SafeAreaProvider>
  );
}
```

#### Al superarla
El botón sube y queda flotando, fácil de tocar. Reacta lo toca con la punta de una pata y del espejo sale un hilo. —Así se teje cómodo —dice.

#### Imagen
- Un telar gigante de madera con una red de luz a medio tejer.
- Reacta (araña de cristal celeste, redondeada y amable, ojos grandes como anteojos, patas como agujas de tejer) toca con una pata un botón redondo del espejo.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho, chaqueta obsidiana) y Gheco.

### Micro-misión R01-N01-P4 · ¿Qué espejo es?

```meta
lugar: La Isla de los Telares
personajes: Vex, Gheco, Mareo, Ola
carta: Platform.OS | 'android', 'ios' o 'web' · el Espejo dice 'android' · import { Platform } from 'react-native'
recompensa: xp 10, oro 10, monedas 5
```

#### Escena
—El mío es de la isla de arriba —dice Ola—. El de Mareo, de la de abajo. ¿El tuyo de dónde es? Vex no sabe qué contestar.

#### Gheco sugiere
`Platform.OS` dice en qué sistema corre la app: `'android'`, `'ios'` (iPhone) o `'web'`. Se importa de `'react-native'`:

```tsx
import { Platform } from 'react-native';

<Text>Corre en {Platform.OS}</Text>
```

El Espejo es un celular Android, así que dice `'android'`.

#### Desafío
Mostrá en qué sistema corre el espejo.

#### Pasos
1. Importá `Platform` de `'react-native'`.
2. En lugar de `___`, escribí `{Platform.OS}`.
3. Tocá **Ejecutar**.

#### Estado
```
#sistema
```

#### Código inicial
```tsx
import { View, Text } from 'react-native';

export default function App() {
  return (
    <View style={{ padding: 24 }}>
      <Text nativeID="sistema">Este espejo es ___</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#sistema: Este espejo es android
```

#### Solución
```tsx
import { View, Text, Platform } from 'react-native';

export default function App() {
  return (
    <View style={{ padding: 24 }}>
      <Text nativeID="sistema">Este espejo es {Platform.OS}</Text>
    </View>
  );
}
```

#### Al superarla
*Este espejo es android.* —Como el mío —dice Ola, contenta. Mareo mira el suyo: también.

#### Imagen
- Tres espejos de bolsillo juntos sobre una roca, cada uno con un texto distinto.
- Mareo y Ola (mellizos de 10 años, buzos de lana verde y naranja, gorros con pompón) comparan sus espejos.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R01-N01-P5 · Un color para cada isla

```meta
lugar: La Isla de los Telares
personajes: Vex, Gheco, Reacta
carta: Platform.select | Platform.select({ android: …, ios: …, default: … }) · elige según el sistema
recompensa: xp 10, oro 10
```

#### Escena
Reacta teje redes verdes para los espejos de un lado del mar y azules para los del otro. Quiere que el espejo de Vex elija solo.

#### Gheco sugiere
`Platform.select` recibe un objeto con un valor por sistema y devuelve el que corresponde. `default` es para los demás:

```tsx
const red = Platform.select({ android: 'verde', ios: 'azul', default: 'gris' });
```

#### Desafío
Hacé que la red sea verde en Android, azul en iPhone y gris en lo demás.

#### Pasos
1. En lugar de `___`, escribí el `Platform.select` de arriba.
2. Tocá **Ejecutar**.

#### Estado
```
#red
```

#### Código inicial
```tsx
import { View, Text, Platform } from 'react-native';

export default function App() {
  const red = ___;

  return (
    <View style={{ padding: 24 }}>
      <Text nativeID="red">Red {red}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#red: Red verde
```

#### Solución
```tsx
import { View, Text, Platform } from 'react-native';

export default function App() {
  const red = Platform.select({ android: 'verde', ios: 'azul', default: 'gris' });

  return (
    <View style={{ padding: 24 }}>
      <Text nativeID="red">Red {red}</Text>
    </View>
  );
}
```

#### Al superarla
*Red verde.* Reacta teje una red verde y la cuelga en el marco de Vex. —Cada espejo, lo suyo —dice.

#### Imagen
- Redes de luz verdes y azules colgadas de un telar gigante.
- Reacta (araña de cristal celeste, redondeada y amable, ojos grandes como anteojos, patas como agujas de tejer) cuelga una red verde en el marco de Vex.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R01-N01-P6 · La barra del telar

```meta
lugar: La Isla de los Telares
personajes: Vex, Gheco, Mareo, Ola
carta: StatusBar a fondo | la barra es transparente: detrás se ve el fondo de tu pantalla · style elige el color de las letras: "light" (claras) o "dark" (oscuras)
recompensa: xp 10, oro 10, monedas 5
```

#### Escena
Ola pintó su espejo de azul oscuro de punta a punta, pero arriba no se ve la hora: las letras de la barra son oscuras sobre el azul.

#### Gheco sugiere
En los celulares de ahora, la app ocupa **toda la pantalla**, también detrás de la barra de arriba. La barra es **transparente**: no tiene fondo propio, se ve el fondo de tu pantalla. Por eso, lo único que elegís es el color de **las letras** (la hora, la señal, la batería):

- `style="light"`: letras claras, para un fondo oscuro;
- `style="dark"`: letras oscuras, para un fondo claro.

```tsx
<StatusBar style="light" />
```

#### Desafío
La pantalla de Ola es azul oscuro (`#0f172a`): poné la barra con letras claras.

#### Pasos
1. Cambiá `style="dark"` por `style="light"` en el `StatusBar`.
2. Tocá **Ejecutar** y mirá la hora arriba.

#### Estado
```
barra
```

#### Código inicial
```tsx
import { Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, padding: 16, backgroundColor: '#0f172a' }}>
        <StatusBar style="dark" />
        <Text style={{ fontSize: 20, color: '#fdba74' }}>La red de Ola</Text>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
```

#### Salida esperada
```
── Estado ──
barra: texto claro
```

#### Solución
```tsx
import { Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, padding: 16, backgroundColor: '#0f172a' }}>
        <StatusBar style="light" />
        <Text style={{ fontSize: 20, color: '#fdba74' }}>La red de Ola</Text>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
```

#### Al superarla
La barra y la pantalla quedan del mismo azul, sin costura. Ola le muestra el espejo a Mareo, que se queda mirándolo con envidia.

#### Imagen
- Un espejo de bolsillo con la pantalla azul oscuro de punta a punta y la hora en blanco.
- Mareo y Ola (mellizos de 10 años, buzos de lana verde y naranja, gorros con pompón); Ola muestra el espejo, orgullosa.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

## R01-N02 · Girar el espejo: useWindowDimensions

```meta
tipo: tema
padre: R01-N01
precio: 10
criatura: ogro
temas: rn.pantalla
usa: react.native, react.estado
```

### Crónica

Mareo da vuelta el espejo de costado para ver la red más ancha. La pantalla gira… pero el cartel queda cortado y los cuadraditos de la red se amontonan a un lado. —¡Se rompió! —dice.

—No se rompió —dice Reacta, sin dejar de tejer—. Cambió de forma. Un espejo puede estar parado o acostado, y lo que tejés tiene que darse cuenta.

### Objetivos

- Saber el ancho y el alto de la pantalla con `useWindowDimensions`.
- Darse cuenta de si el celular está **vertical** u **horizontal**.
- Acomodar la pantalla cuando se gira (columnas, filas, tamaños).
- Saber por qué `Dimensions.get` no se entera del giro.

### Antes de empezar

- La zona segura (R01-N01) y el estado de React.

### Explicación

#### El ancho y el alto
`useWindowDimensions()` devuelve el tamaño de la pantalla, en números: `{ width, height }`. Es un **hook**: cuando el celular gira, la pieza se vuelve a dibujar sola con las medidas nuevas.

```tsx
const { width, height } = useWindowDimensions();
const horizontal = width > height;
```

El Espejo mide 360 de ancho y 740 de alto; girado, 740 × 360. Con el botón **⟳ Girar** (o el evento `girar` de las pruebas) se da vuelta.

#### `Dimensions.get`, la trampa
`Dimensions.get('window')` también da el tamaño, pero **una sola vez**: si lo leés afuera de la pieza, queda con la medida del principio y no se entera del giro. Para lo que cambia, usá el hook.

#### Acomodar
Con `horizontal` decidís: más columnas, una fila en vez de una columna, imágenes más chicas. Por ejemplo, `flexDirection: horizontal ? 'row' : 'column'`.

### Código de ejemplo

```tsx
import { View, Text, useWindowDimensions } from 'react-native';

export default function Red() {
  const { width, height } = useWindowDimensions();
  const horizontal = width > height;
  const columnas = horizontal ? 6 : 3;

  return (
    <View style={{ padding: 16, gap: 8 }}>
      <Text>{width} × {height}: {horizontal ? 'acostado' : 'parado'}</Text>
      <Text>La red tiene {columnas} columnas</Text>
    </View>
  );
}
```

### ¿Para qué sirve?

Un celular se gira todo el tiempo (para ver un video, un juego, una tabla). Una app que se acomoda sola se usa mejor; una que no, se corta.

### Errores habituales

**Ogro: `Dimensions.get` afuera de la pieza.** La medida queda vieja y la pantalla no cambia al girar.

**Medidas fijas** (`width: 360`): en otro celular, o girado, no entran.

### Referencias

- [useWindowDimensions](https://reactnative.dev/docs/usewindowdimensions) (en inglés).
- [Dimensions](https://reactnative.dev/docs/dimensions) (en inglés).

### Micro-misión R01-N02-P1 · Cuánto mide el espejo

```meta
lugar: La Isla de los Telares
personajes: Vex, Gheco, Reacta
carta: useWindowDimensions | const { width, height } = useWindowDimensions() · en números · se vuelve a dibujar al girar
recompensa: xp 10, oro 10
```

#### Escena
Reacta quiere tejer una red del tamaño exacto del espejo de Vex. —¿Cuánto mide? —pregunta.

#### Gheco sugiere
`useWindowDimensions()` devuelve el ancho y el alto de la pantalla:

```tsx
const { width, height } = useWindowDimensions();
<Text>{width} × {height}</Text>
```

Se importa de `'react-native'`.

#### Desafío
Mostrá cuánto mide el espejo.

#### Pasos
1. Importá `useWindowDimensions` de `'react-native'`.
2. Adentro de `App`, escribí `const { width, height } = useWindowDimensions();`.
3. En el `Text`, mostrá `{width} × {height}`.
4. Tocá **Ejecutar**.

#### Estado
```
#medida
```

#### Código inicial
```tsx
import { View, Text } from 'react-native';

export default function App() {
  return (
    <View style={{ padding: 24 }}>
      <Text nativeID="medida">___</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#medida: 360 × 740
```

#### Solución
```tsx
import { View, Text, useWindowDimensions } from 'react-native';

export default function App() {
  const { width, height } = useWindowDimensions();

  return (
    <View style={{ padding: 24 }}>
      <Text nativeID="medida">{width} × {height}</Text>
    </View>
  );
}
```

#### Al superarla
*360 × 740.* Reacta mide con dos patas, como con un metro, y teje una red de esa medida exacta.

#### Imagen
- Reacta (araña de cristal celeste, redondeada y amable, ojos grandes como anteojos, patas como agujas de tejer) mide el espejo de Vex con dos patas, como con un metro.
- La Isla de los Telares de fondo (telares gigantes de madera, redes de luz).
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R01-N02-P2 · Parado o acostado

```meta
lugar: La Isla de los Telares
personajes: Vex, Gheco, Mareo
carta: Girar | horizontal = width > height · el evento girar da vuelta el Espejo · la pieza se vuelve a dibujar sola
recompensa: xp 10, oro 10
```

#### Escena
Mareo da vuelta el espejo de costado una y otra vez. —¿Cómo sabe que lo acosté? —pregunta.

#### Gheco sugiere
Si el ancho es más grande que el alto, el celular está **acostado** (horizontal):

```tsx
const { width, height } = useWindowDimensions();
const horizontal = width > height;
```

Cuando el celular gira, `useWindowDimensions` da las medidas nuevas y la pieza se vuelve a dibujar. En el Espejo, el botón **⟳ Girar** lo da vuelta.

#### Desafío
Mostrá *acostado* o *parado* según cómo esté el espejo.

#### Pasos
1. En lugar de `___`, escribí `width > height`.
2. Tocá **Ejecutar**: el espejo se gira.

#### Eventos
```
girar
```

#### Estado
```
#posicion
orientación
```

#### Código inicial
```tsx
import { View, Text, useWindowDimensions } from 'react-native';

export default function App() {
  const { width, height } = useWindowDimensions();
  const horizontal = ___;

  return (
    <View style={{ padding: 24 }}>
      <Text nativeID="posicion">{horizontal ? 'acostado' : 'parado'}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#posicion: acostado
orientación: horizontal
```

#### Solución
```tsx
import { View, Text, useWindowDimensions } from 'react-native';

export default function App() {
  const { width, height } = useWindowDimensions();
  const horizontal = width > height;

  return (
    <View style={{ padding: 24 }}>
      <Text nativeID="posicion">{horizontal ? 'acostado' : 'parado'}</Text>
    </View>
  );
}
```

#### Al superarla
*Acostado.* Mareo lo vuelve a parar y el espejo dice *parado*. Se ríe y lo gira diez veces seguidas, hasta que Ola se lo saca.

#### Imagen
- Mareo (chico de 10 años, buzo de lana verde cerrado, gorro con pompón) gira un espejo de bolsillo de costado.
- La Isla de los Telares (telares gigantes, redes de luz).
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R01-N02-P3 · Más columnas acostado

```meta
lugar: La Isla de los Telares
personajes: Vex, Gheco, Reacta
carta: Acomodar | horizontal ? 6 : 3 · más lugar, más columnas · se decide con las medidas
recompensa: xp 10, oro 10
```

#### Escena
Acostado, el espejo tiene el doble de ancho, pero la red sigue teniendo tres columnas y sobra lugar a los costados.

#### Gheco sugiere
Con las medidas, decidís cómo se acomoda. Por ejemplo, más columnas cuando hay más ancho:

```tsx
const columnas = horizontal ? 6 : 3;
```

#### Desafío
Hacé que la red tenga 6 columnas acostada y 3 parada.

#### Pasos
1. En lugar de `___`, escribí `horizontal ? 6 : 3`.
2. Tocá **Ejecutar**: el espejo se gira.

#### Eventos
```
girar
```

#### Estado
```
#columnas
```

#### Código inicial
```tsx
import { View, Text, useWindowDimensions } from 'react-native';

export default function App() {
  const { width, height } = useWindowDimensions();
  const horizontal = width > height;
  const columnas = ___;

  return (
    <View style={{ padding: 24 }}>
      <Text nativeID="columnas">La red tiene {columnas} columnas</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#columnas: La red tiene 6 columnas
```

#### Solución
```tsx
import { View, Text, useWindowDimensions } from 'react-native';

export default function App() {
  const { width, height } = useWindowDimensions();
  const horizontal = width > height;
  const columnas = horizontal ? 6 : 3;

  return (
    <View style={{ padding: 24 }}>
      <Text nativeID="columnas">La red tiene {columnas} columnas</Text>
    </View>
  );
}
```

#### Al superarla
La red se estira y se llena de cuadraditos de luz de punta a punta. Reacta asiente con todas las patas a la vez.

#### Imagen
- Un espejo de bolsillo acostado con una red de luz de seis columnas, de punta a punta.
- Reacta (araña de cristal celeste, redondeada y amable, ojos grandes como anteojos, patas como agujas de tejer) asiente.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R01-N02-P4 · La medida vieja

```meta
lugar: La Isla de los Telares
personajes: Vex, Gheco, Ola
criatura: ogro
carta: Dimensions.get | se lee una sola vez · afuera de la pieza no se entera del giro · para lo que cambia, useWindowDimensions
recompensa: xp 10, oro 10, monedas 5
```

#### Escena
Ola midió el espejo con `Dimensions.get`, como decía un libro viejo. Pero cuando lo acuesta, el ancho sigue diciendo *360*. Un ogro de algas se ríe detrás del telar.

#### Gheco sugiere
`Dimensions.get('window')` da el tamaño **una sola vez**. Si se lee afuera de la pieza, la medida queda vieja y no se entera del giro. Para lo que cambia, el hook:

```tsx
export default function App() {
  const { width } = useWindowDimensions();
  …
}
```

#### Desafío
Hacé que el ancho se actualice al girar.

#### Pasos
1. Borrá la línea de `Dimensions.get` de arriba.
2. Adentro de `App`, escribí `const { width } = useWindowDimensions();` (e importalo).
3. Tocá **Ejecutar**: el espejo se gira.

#### Eventos
```
girar
```

#### Estado
```
#ancho
```

#### Código inicial
```tsx
import { View, Text, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

export default function App() {
  return (
    <View style={{ padding: 24 }}>
      <Text nativeID="ancho">Ancho: {width}</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#ancho: Ancho: 740
```

#### Solución
```tsx
import { View, Text, useWindowDimensions } from 'react-native';

export default function App() {
  const { width } = useWindowDimensions();

  return (
    <View style={{ padding: 24 }}>
      <Text nativeID="ancho">Ancho: {width}</Text>
    </View>
  );
}
```

#### Al superarla
*Ancho: 740.* El ogro se esconde entre las redes, ofendido. Ola tacha la página del libro viejo y escribe al costado: *useWindowDimensions*.

#### Imagen
- Un libro viejo abierto sobre una roca, con una página tachada.
- Ola (chica de 10 años, buzo de lana naranja cerrado, gorro con pompón) escribe en el margen; un ogro de algas (criatura de estática verde y pesada) se esconde detrás de un telar.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R01-N02-P5 · En fila, acostado

```meta
lugar: La Isla de los Telares
personajes: Vex, Gheco, Mareo, Ola
carta: Fila o columna | flexDirection: horizontal ? 'row' : 'column' · el estilo también depende de las medidas
recompensa: xp 10, oro 10
```

#### Escena
Los mellizos tienen cada uno su red en el espejo, una arriba de la otra. Acostado, quieren verlas una al lado de la otra.

#### Gheco sugiere
El estilo también puede depender de las medidas. En React Native las cosas van **en columna** (`'column'`); para ponerlas una al lado de la otra, `'row'`:

```tsx
<View style={{ flexDirection: horizontal ? 'row' : 'column' }}>
```

#### Desafío
Hacé que las dos redes queden en fila cuando el espejo está acostado.

#### Pasos
1. En el estilo de `redes`, en lugar de `___`, escribí `horizontal ? 'row' : 'column'`.
2. Tocá **Ejecutar**: el espejo se gira.

#### Eventos
```
girar
```

#### Estado
```
estilo #redes { flex-direction }
```

#### Código inicial
```tsx
import { View, Text, useWindowDimensions } from 'react-native';

export default function App() {
  const { width, height } = useWindowDimensions();
  const horizontal = width > height;

  return (
    <View nativeID="redes" style={{ flex: 1, padding: 16, gap: 12, flexDirection: ___ }}>
      <View style={{ flex: 1, backgroundColor: '#166534', padding: 12 }}><Text style={{ color: 'white' }}>Red de Mareo</Text></View>
      <View style={{ flex: 1, backgroundColor: '#c2410c', padding: 12 }}><Text style={{ color: 'white' }}>Red de Ola</Text></View>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
estilo #redes { flex-direction }: row
```

#### Solución
```tsx
import { View, Text, useWindowDimensions } from 'react-native';

export default function App() {
  const { width, height } = useWindowDimensions();
  const horizontal = width > height;

  return (
    <View nativeID="redes" style={{ flex: 1, padding: 16, gap: 12, flexDirection: horizontal ? 'row' : 'column' }}>
      <View style={{ flex: 1, backgroundColor: '#166534', padding: 12 }}><Text style={{ color: 'white' }}>Red de Mareo</Text></View>
      <View style={{ flex: 1, backgroundColor: '#c2410c', padding: 12 }}><Text style={{ color: 'white' }}>Red de Ola</Text></View>
    </View>
  );
}
```

#### Al superarla
Acostado, las dos redes quedan una al lado de la otra, iguales. Por primera vez en el día, los mellizos no se pelean.

#### Imagen
- Un espejo de bolsillo acostado, con dos redes de luz una al lado de la otra, una verde y una naranja.
- Mareo y Ola (mellizos de 10 años, buzos de lana verde y naranja, gorros con pompón) miran el espejo juntos, en paz.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R01-N02-P6 · Puntos que entran justo

```meta
lugar: La Isla de los Telares
personajes: Vex, Gheco, Reacta
carta: Calcular el tamaño | (width - 32) / columnas · el ancho menos los bordes, repartido · Math.floor para que no se pase
recompensa: xp 15, oro 10, monedas 5
```

#### Escena
Reacta quiere que cada punto de la red mida justo lo que le toca: ni uno de más, ni uno de menos, parado o acostado.

#### Gheco sugiere
Para repartir el ancho: se le restan los bordes (16 de cada lado: 32) y se divide por las columnas. `Math.floor` redondea para abajo, así no se pasa:

```tsx
const lado = Math.floor((width - 32) / columnas);
```

#### Desafío
Calculá el lado de cada punto.

#### Pasos
1. En lugar de `___`, escribí `Math.floor((width - 32) / columnas)`.
2. Tocá **Ejecutar**: el espejo se gira.

#### Eventos
```
girar
```

#### Estado
```
#lado
estilo #punto { width }
```

#### Código inicial
```tsx
import { View, Text, useWindowDimensions } from 'react-native';

export default function App() {
  const { width, height } = useWindowDimensions();
  const columnas = width > height ? 6 : 3;
  const lado = ___;

  return (
    <View style={{ padding: 16, gap: 8 }}>
      <Text nativeID="lado">Cada punto mide {lado}</Text>
      <View nativeID="punto" style={{ width: lado, height: lado, backgroundColor: '#22d3ee' }} />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#lado: Cada punto mide 118
estilo #punto { width }: 118px
```

#### Solución
```tsx
import { View, Text, useWindowDimensions } from 'react-native';

export default function App() {
  const { width, height } = useWindowDimensions();
  const columnas = width > height ? 6 : 3;
  const lado = Math.floor((width - 32) / columnas);

  return (
    <View style={{ padding: 16, gap: 8 }}>
      <Text nativeID="lado">Cada punto mide {lado}</Text>
      <View nativeID="punto" style={{ width: lado, height: lado, backgroundColor: '#22d3ee' }} />
    </View>
  );
}
```

#### Al superarla
Los puntos de la red entran justo, sin un hueco. Reacta teje el último y suspira, satisfecha. —Eso es tejer —dice.

#### Imagen
- Una red de luz perfecta, de puntos cuadrados iguales, colgada entre dos telares.
- Reacta (araña de cristal celeste, redondeada y amable, ojos grandes como anteojos, patas como agujas de tejer) teje el último punto.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

## R01-N03 · Flexbox a fondo: filas, que se doblen y encima

```meta
tipo: tema
padre: R01-N02
precio: 10
criatura: goblin
temas: rn.flexbox
usa: react.native
```

### Crónica

En el taller más grande de la isla, Reacta tiene cientos de **hilos de colores** colgados en fila. Quiere ordenarlos en el espejo como en el taller: en filas, que bajen solos cuando no entran, con el mismo espacio entre todos, y con una etiqueta en la esquina del que está por terminarse.

—En el espejo todo se apila de arriba para abajo —dice Gheco—. Para tejer en fila, hay que pedirlo.

### Objetivos

- Recordar que en React Native las cosas van **en columna** por defecto.
- Acomodar en fila con `flexDirection: 'row'`, repartir con `justifyContent` y alinear con `alignItems`.
- Que una fila se **doble** con `flexWrap: 'wrap'`, y separar con `gap`.
- Que una pieza ocupe lo que sobra con `flex: 1`.
- Poner algo **encima** con `position: 'absolute'`.

### Antes de empezar

- Los estilos del Muelle de los Espejos (React, R07-N03) y la Clase 0.

### Explicación

#### En columna
En la web, las cajas van una al lado de la otra si son de línea, y una abajo de la otra si son de bloque. En React Native **todo es Flexbox**, y la dirección por defecto es **columna** (`flexDirection: 'column'`).

| Estilo | Qué hace |
|---|---|
| `flexDirection: 'row'` | una al lado de la otra |
| `justifyContent` | reparte en la dirección principal: `'center'`, `'space-between'`, `'flex-end'` |
| `alignItems` | alinea en la otra dirección: `'center'`, `'flex-start'`, `'stretch'` |
| `flexWrap: 'wrap'` | si no entran, bajan a otra línea |
| `gap: 8` | 8 de espacio entre una y otra |
| `flex: 1` | ocupa todo lo que sobra |

#### Encima
`position: 'absolute'` saca una pieza del orden y la pone **encima**, medida desde los bordes de la caja que la contiene (`top`, `right`, `bottom`, `left`). Sirve para etiquetas, insignias y botones flotantes.

### Código de ejemplo

```tsx
import { View, Text, StyleSheet } from 'react-native';

const HILOS = ['rojo', 'azul', 'verde', 'oro', 'violeta', 'blanco', 'negro', 'gris'];

export default function Taller() {
  return (
    <View style={estilos.taller}>
      {HILOS.map((hilo) => (
        <View key={hilo} style={estilos.hilo}>
          <Text>{hilo}</Text>
        </View>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  taller: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 16 },
  hilo: { width: 100, padding: 8, borderRadius: 8, backgroundColor: '#e2e8f0' },
});
```

### ¿Para qué sirve?

Casi todas las pantallas de un celular son filas y columnas: barras con botones, grillas de fotos, listas con una etiqueta. Con estos pocos estilos se arman todas.

### Errores habituales

**Esperar una fila sin pedirla.** En React Native, sin `flexDirection: 'row'`, va en columna.

**Una fila que se sale de la pantalla.** Si no entra, sumá `flexWrap: 'wrap'`.

**`position: 'absolute'` sin bordes.** Sin `top`, `right`… queda donde estaba, encima de las otras.

### Referencias

- [Flexbox en React Native](https://reactnative.dev/docs/flexbox) (en inglés).

### Micro-misión R01-N03-P1 · Los hilos en fila

```meta
lugar: La Isla de los Telares, el taller grande
personajes: Vex, Gheco, Reacta
carta: En fila | en React Native todo va en columna · flexDirection: 'row' para ponerlas una al lado de la otra
recompensa: xp 10, oro 10
```

#### Escena
Los tres hilos aparecen uno abajo del otro en el espejo, como una escalera. —En el taller van uno al lado del otro —dice Reacta.

#### Gheco sugiere
En React Native todo va **en columna**. Para ponerlos uno al lado del otro, en el estilo de la caja de afuera:

```tsx
fila: { flexDirection: 'row' }
```

#### Desafío
Poné los tres hilos en fila.

#### Pasos
1. En el estilo `fila`, escribí `flexDirection: 'row'`.
2. Tocá **Ejecutar**.

#### Estado
```
estilo #fila { flex-direction }
```

#### Código inicial
```tsx
import { View, Text, StyleSheet } from 'react-native';

export default function App() {
  return (
    <View nativeID="fila" style={estilos.fila}>
      <Text style={estilos.hilo}>Rojo</Text>
      <Text style={estilos.hilo}>Azul</Text>
      <Text style={estilos.hilo}>Oro</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  fila: { gap: 8, padding: 16 },
  hilo: { padding: 8, backgroundColor: '#e2e8f0', borderRadius: 8 },
});
```

#### Salida esperada
```
── Estado ──
estilo #fila { flex-direction }: row
```

#### Solución
```tsx
import { View, Text, StyleSheet } from 'react-native';

export default function App() {
  return (
    <View nativeID="fila" style={estilos.fila}>
      <Text style={estilos.hilo}>Rojo</Text>
      <Text style={estilos.hilo}>Azul</Text>
      <Text style={estilos.hilo}>Oro</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: 'row', gap: 8, padding: 16 },
  hilo: { padding: 8, backgroundColor: '#e2e8f0', borderRadius: 8 },
});
```

#### Al superarla
Los tres hilos se acomodan uno al lado del otro, como en el taller. Reacta los toca con tres patas a la vez.

#### Imagen
- El taller grande de la Isla de los Telares: un galpón de madera abierto con cientos de hilos de colores colgados en fila.
- Reacta (araña de cristal celeste, redondeada y amable, ojos grandes como anteojos, patas como agujas de tejer) toca tres hilos a la vez.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R01-N03-P2 · Uno en cada punta

```meta
lugar: La Isla de los Telares, el taller grande
personajes: Vex, Gheco, Mareo
carta: Repartir | justifyContent: 'space-between' · el primero en una punta, el último en la otra · alignItems: 'center' los centra en la otra dirección
recompensa: xp 10, oro 10
```

#### Escena
Mareo arma la barra de arriba de su espejo: la flecha **‹** a la izquierda, el título en el medio y la estrella **★** a la derecha. Pero quedan todos amontonados a la izquierda.

#### Gheco sugiere
En una fila, `justifyContent` reparte en la dirección de la fila. Con `'space-between'`, el primero va a una punta, el último a la otra y lo que sobra queda en el medio. `alignItems: 'center'` los centra de alto:

```tsx
barra: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }
```

#### Desafío
Repartí la barra de Mareo.

#### Pasos
1. En el estilo `barra`, agregá `justifyContent: 'space-between'` y `alignItems: 'center'`.
2. Tocá **Ejecutar**.

#### Estado
```
estilo #barra { justify-content }
estilo #barra { align-items }
```

#### Código inicial
```tsx
import { View, Text, StyleSheet } from 'react-native';

export default function App() {
  return (
    <View nativeID="barra" style={estilos.barra}>
      <Text style={estilos.icono}>‹</Text>
      <Text style={estilos.titulo}>Mi red</Text>
      <Text style={estilos.icono}>★</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  barra: { flexDirection: 'row', padding: 16, backgroundColor: '#14532d' },
  icono: { fontSize: 24, color: '#bbf7d0' },
  titulo: { fontSize: 18, fontWeight: 'bold', color: 'white' },
});
```

#### Salida esperada
```
── Estado ──
estilo #barra { justify-content }: space-between
estilo #barra { align-items }: center
```

#### Solución
```tsx
import { View, Text, StyleSheet } from 'react-native';

export default function App() {
  return (
    <View nativeID="barra" style={estilos.barra}>
      <Text style={estilos.icono}>‹</Text>
      <Text style={estilos.titulo}>Mi red</Text>
      <Text style={estilos.icono}>★</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  barra: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: '#14532d' },
  icono: { fontSize: 24, color: '#bbf7d0' },
  titulo: { fontSize: 18, fontWeight: 'bold', color: 'white' },
});
```

#### Al superarla
La flecha a la izquierda, el título en el medio, la estrella a la derecha. Mareo la toca para ver si funciona. Todavía no hace nada, pero se ve como una app de verdad.

#### Imagen
- Un espejo de bolsillo con una barra verde arriba: una flecha a la izquierda, un título en el medio y una estrella a la derecha.
- Mareo (chico de 10 años, buzo de lana verde cerrado, gorro con pompón) toca la estrella.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R01-N03-P3 · Los que no entran bajan

```meta
lugar: La Isla de los Telares, el taller grande
personajes: Vex, Gheco, Reacta
criatura: goblin
carta: Doblar | flexWrap: 'wrap' · si no entran en la fila, bajan a la siguiente · sin wrap, se salen de la pantalla
recompensa: xp 10, oro 10
```

#### Escena
Reacta tiene ocho hilos, y en fila se salen del espejo por la derecha. Un goblin tira de la punta del último, como si fuera una soga.

#### Gheco sugiere
Una fila no se dobla sola: si no entra, se sale de la pantalla. Con `flexWrap: 'wrap'`, los que no entran bajan a otra línea, como las palabras de un texto:

```tsx
taller: { flexDirection: 'row', flexWrap: 'wrap' }
```

#### Desafío
Hacé que los hilos que no entran bajen.

#### Pasos
1. En el estilo `taller`, agregá `flexWrap: 'wrap'`.
2. Tocá **Ejecutar**.

#### Estado
```
estilo #taller { flex-wrap }
```

#### Código inicial
```tsx
import { View, Text, StyleSheet } from 'react-native';

const HILOS = ['rojo', 'azul', 'verde', 'oro', 'violeta', 'blanco', 'negro', 'gris'];

export default function App() {
  return (
    <View nativeID="taller" style={estilos.taller}>
      {HILOS.map((hilo) => (
        <Text key={hilo} style={estilos.hilo}>{hilo}</Text>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  taller: { flexDirection: 'row', gap: 8, padding: 16 },
  hilo: { width: 90, padding: 8, backgroundColor: '#e2e8f0', borderRadius: 8 },
});
```

#### Salida esperada
```
── Estado ──
estilo #taller { flex-wrap }: wrap
```

#### Solución
```tsx
import { View, Text, StyleSheet } from 'react-native';

const HILOS = ['rojo', 'azul', 'verde', 'oro', 'violeta', 'blanco', 'negro', 'gris'];

export default function App() {
  return (
    <View nativeID="taller" style={estilos.taller}>
      {HILOS.map((hilo) => (
        <Text key={hilo} style={estilos.hilo}>{hilo}</Text>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  taller: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 16 },
  hilo: { width: 90, padding: 8, backgroundColor: '#e2e8f0', borderRadius: 8 },
});
```

#### Al superarla
Los hilos bajan solos, de a tres por fila. El goblin se queda con la soga en la mano y nada del otro lado, y se va al agua.

#### Imagen
- Un espejo con ocho rectángulos de colores ordenados en filas de tres.
- Reacta (araña de cristal celeste, redondeada y amable, ojos grandes como anteojos, patas como agujas de tejer); un goblin pescador de algas con una soga vacía en la mano.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R01-N03-P4 · El que ocupa el resto

```meta
lugar: La Isla de los Telares, el taller grande
personajes: Vex, Gheco, Ola
carta: Ocupar lo que sobra | flex: 1 · en una fila, se estira hasta llenar · los otros quedan de su tamaño
recompensa: xp 10, oro 10, monedas 5
```

#### Escena
Ola arma la fila del buscador: la lupa chiquita a la izquierda, el campo para escribir y el botón **Buscar** a la derecha. Pero el campo queda chiquito, como la lupa.

#### Gheco sugiere
`flex: 1` hace que una pieza **ocupe todo lo que sobra** en la fila. Los demás quedan de su tamaño:

```tsx
campo: { flex: 1 }
```

#### Desafío
Hacé que el campo ocupe todo el lugar libre.

#### Pasos
1. En el estilo `campo`, agregá `flex: 1`.
2. Tocá **Ejecutar**.

#### Estado
```
estilo #campo { flex-grow }
```

#### Código inicial
```tsx
import { View, Text, TextInput, StyleSheet } from 'react-native';

export default function App() {
  return (
    <View style={estilos.fila}>
      <Text>🔍</Text>
      <TextInput nativeID="campo" placeholder="Buscar hilo" style={estilos.campo} />
      <Text style={estilos.boton}>Buscar</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 16 },
  campo: { borderWidth: 1, borderColor: '#94a3b8', borderRadius: 8, padding: 8 },
  boton: { padding: 8, backgroundColor: '#c2410c', color: 'white', borderRadius: 8 },
});
```

#### Salida esperada
```
── Estado ──
estilo #campo { flex-grow }: 1
```

#### Solución
```tsx
import { View, Text, TextInput, StyleSheet } from 'react-native';

export default function App() {
  return (
    <View style={estilos.fila}>
      <Text>🔍</Text>
      <TextInput nativeID="campo" placeholder="Buscar hilo" style={estilos.campo} />
      <Text style={estilos.boton}>Buscar</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 16 },
  campo: { flex: 1, borderWidth: 1, borderColor: '#94a3b8', borderRadius: 8, padding: 8 },
  boton: { padding: 8, backgroundColor: '#c2410c', color: 'white', borderRadius: 8 },
});
```

#### Al superarla
El campo se estira entre la lupa y el botón. Ola escribe *oro* y se pone a buscar el hilo dorado en el taller, aunque el botón todavía no busque nada.

#### Imagen
- Un espejo con una fila: una lupa, un campo largo para escribir y un botón naranja.
- Ola (chica de 10 años, buzo de lana naranja cerrado, gorro con pompón) busca entre los hilos colgados del taller.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R01-N03-P5 · La etiqueta en la esquina

```meta
lugar: La Isla de los Telares, el taller grande
personajes: Vex, Gheco, Reacta
carta: Encima | position: 'absolute' · top, right, bottom, left desde la caja que la contiene · sale del orden y queda arriba
recompensa: xp 10, oro 10
```

#### Escena
Al hilo dorado le quedan pocas vueltas. Reacta quiere una etiqueta roja en su esquina de arriba a la derecha que diga *¡Últimas!*.

#### Gheco sugiere
`position: 'absolute'` saca la pieza del orden y la pone **encima**, medida desde los bordes de la caja que la contiene:

```tsx
etiqueta: { position: 'absolute', top: -8, right: -8 }
```

Con números negativos, se sale un poquito del borde, como una insignia.

#### Desafío
Poné la etiqueta en la esquina de arriba a la derecha del hilo.

#### Pasos
1. En el estilo `etiqueta`, agregá `position: 'absolute', top: -8, right: -8`.
2. Tocá **Ejecutar**.

#### Estado
```
estilo #etiqueta { position }
estilo #etiqueta { top }
estilo #etiqueta { right }
```

#### Código inicial
```tsx
import { View, Text, StyleSheet } from 'react-native';

export default function App() {
  return (
    <View style={{ padding: 32 }}>
      <View style={estilos.hilo}>
        <Text>Hilo dorado</Text>
        <Text nativeID="etiqueta" style={estilos.etiqueta}>¡Últimas!</Text>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  hilo: { width: 160, padding: 16, borderRadius: 8, backgroundColor: '#fde68a' },
  etiqueta: { paddingHorizontal: 6, borderRadius: 8, backgroundColor: '#dc2626', color: 'white', fontSize: 12 },
});
```

#### Salida esperada
```
── Estado ──
estilo #etiqueta { position }: absolute
estilo #etiqueta { top }: -8px
estilo #etiqueta { right }: -8px
```

#### Solución
```tsx
import { View, Text, StyleSheet } from 'react-native';

export default function App() {
  return (
    <View style={{ padding: 32 }}>
      <View style={estilos.hilo}>
        <Text>Hilo dorado</Text>
        <Text nativeID="etiqueta" style={estilos.etiqueta}>¡Últimas!</Text>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  hilo: { width: 160, padding: 16, borderRadius: 8, backgroundColor: '#fde68a' },
  etiqueta: { position: 'absolute', top: -8, right: -8, paddingHorizontal: 6, borderRadius: 8, backgroundColor: '#dc2626', color: 'white', fontSize: 12 },
});
```

#### Al superarla
La etiqueta roja queda en la esquina, medio afuera, como un moño. Reacta corre a tejer más hilo dorado antes de que se acabe.

#### Imagen
- Un carrete de hilo dorado con una etiqueta roja en la esquina que dice «¡Últimas!».
- Reacta (araña de cristal celeste, redondeada y amable, ojos grandes como anteojos, patas como agujas de tejer) teje hilo dorado apurada.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R01-N03-P6 · El tablero del taller

```meta
lugar: La Isla de los Telares, el taller grande
personajes: Vex, Gheco, Reacta, Mareo, Ola
carta: Todo junto | fila con space-between · grilla con wrap y gap · flex: 1 · una insignia con absolute
recompensa: xp 15, oro 10, monedas 5
```

#### Escena
Reacta quiere el tablero entero del taller en el espejo: arriba, una barra con el título y la cantidad de hilos; abajo, todos los hilos en grilla. A la grilla le falta doblarse.

#### Gheco sugiere
Es todo lo del nodo junto. La barra ya está; la grilla necesita ir en fila, doblarse y tener espacio entre los hilos:

```tsx
grilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }
```

#### Desafío
Completá el estilo de la grilla.

#### Pasos
1. En `grilla`, escribí `flexDirection: 'row', flexWrap: 'wrap', gap: 8`.
2. Tocá **Ejecutar**.

#### Estado
```
estilo #grilla { flex-direction }
estilo #grilla { flex-wrap }
#cantidad
```

#### Código inicial
```tsx
import { View, Text, StyleSheet } from 'react-native';

const HILOS = ['rojo', 'azul', 'verde', 'oro', 'violeta', 'blanco'];

export default function App() {
  return (
    <View style={estilos.pantalla}>
      <View style={estilos.barra}>
        <Text style={estilos.titulo}>Taller</Text>
        <Text nativeID="cantidad" style={estilos.titulo}>{HILOS.length} hilos</Text>
      </View>
      <View nativeID="grilla" style={estilos.grilla}>
        {HILOS.map((hilo) => (
          <View key={hilo} style={estilos.hilo}>
            <Text>{hilo}</Text>
            {hilo === 'oro' && <Text style={estilos.etiqueta}>¡Últimas!</Text>}
          </View>
        ))}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, padding: 16, gap: 16 },
  barra: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  titulo: { fontSize: 18, fontWeight: 'bold' },
  grilla: { },
  hilo: { width: 96, padding: 12, borderRadius: 8, backgroundColor: '#e2e8f0' },
  etiqueta: { position: 'absolute', top: -8, right: -8, paddingHorizontal: 4, backgroundColor: '#dc2626', color: 'white', fontSize: 10, borderRadius: 6 },
});
```

#### Salida esperada
```
── Estado ──
estilo #grilla { flex-direction }: row
estilo #grilla { flex-wrap }: wrap
#cantidad: 6 hilos
```

#### Solución
```tsx
import { View, Text, StyleSheet } from 'react-native';

const HILOS = ['rojo', 'azul', 'verde', 'oro', 'violeta', 'blanco'];

export default function App() {
  return (
    <View style={estilos.pantalla}>
      <View style={estilos.barra}>
        <Text style={estilos.titulo}>Taller</Text>
        <Text nativeID="cantidad" style={estilos.titulo}>{HILOS.length} hilos</Text>
      </View>
      <View nativeID="grilla" style={estilos.grilla}>
        {HILOS.map((hilo) => (
          <View key={hilo} style={estilos.hilo}>
            <Text>{hilo}</Text>
            {hilo === 'oro' && <Text style={estilos.etiqueta}>¡Últimas!</Text>}
          </View>
        ))}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, padding: 16, gap: 16 },
  barra: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  titulo: { fontSize: 18, fontWeight: 'bold' },
  grilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  hilo: { width: 96, padding: 12, borderRadius: 8, backgroundColor: '#e2e8f0' },
  etiqueta: { position: 'absolute', top: -8, right: -8, paddingHorizontal: 4, backgroundColor: '#dc2626', color: 'white', fontSize: 10, borderRadius: 6 },
});
```

#### Al superarla
El tablero del taller aparece entero en el espejo, igual al de madera. Mareo y Ola lo miran, después miran el de madera, y se ponen a discutir cuál es más lindo.

#### Imagen
- El taller grande con un tablero de madera lleno de hilos; al lado, el espejo de Vex muestra el mismo tablero en grilla.
- Reacta (araña de cristal celeste, redondeada y amable, ojos grandes como anteojos, patas como agujas de tejer); Mareo y Ola (mellizos de 10 años, buzos de lana verde y naranja, gorros con pompón) discuten.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

## R01-N04 · Imágenes, scroll y ventanas

```meta
tipo: tema
padre: R01-N03
precio: 10
criatura: esqueleto
temas: rn.media
usa: react.native, react.estado, react.efectos
```

### Crónica

Al atardecer, Vatio se acurruca al lado de un telar. Vex quiere guardarlo en el espejo: una **foto** de él, la lista de todas las redes de la isla (son muchas, no entran), una **ventanita** que se abra para ver una red de cerca, y una ruedita que gire mientras el espejo piensa.

—Eso ya es un espejo de verdad —dice Reacta, y le teje un hilo más largo que los otros.

### Objetivos

- Mostrar una imagen con `Image` (siempre con tamaño y con descripción).
- Hacer que algo largo se deslice con `ScrollView`, también de costado.
- Abrir una ventana encima con `Modal`.
- Mostrar que algo está cargando con `ActivityIndicator`.

### Antes de empezar

- Flexbox (R01-N03), el estado y los efectos de React (`useEffect`).

### Explicación

#### `Image`
```tsx
<Image
  source={{ uri: '/img/monturas/cristal/n1.webp' }}
  style={{ width: 120, height: 120 }}
  accessibilityLabel="Vatio, el lince de cristal"
/>
```

- `source={{ uri: … }}` es la dirección de la imagen. En un proyecto de Expo también se usa `source={require('./vatio.png')}` para una imagen del proyecto.
- **Sin tamaño no se ve**: una imagen de internet no sabe cuánto mide hasta que llega.
- `resizeMode`: `'cover'` (llena el cuadro y recorta) o `'contain'` (entra entera).
- `accessibilityLabel` es lo que dice el lector de pantalla (como el `alt` de la web).

#### `ScrollView`
En un celular la pantalla no se desliza sola: si algo es más largo, se corta. `ScrollView` es una caja que **se desliza**. Con `horizontal`, de costado. Para listas muy largas, mejor `FlatList` (lo ves en R02).

#### `Modal`
Una ventana que se abre **encima** de todo. Se muestra con `visible`, y `onRequestClose` es lo que pasa cuando tocan **atrás** en Android:

```tsx
<Modal visible={abierta} onRequestClose={() => setAbierta(false)} transparent animationType="fade">
  …
</Modal>
```

#### `ActivityIndicator`
La ruedita que gira mientras algo carga: `<ActivityIndicator size="large" color="#22d3ee" />`.

### Código de ejemplo

```tsx
import { useState } from 'react';
import { View, Text, Image, Pressable, Modal } from 'react-native';

export default function Vatio() {
  const [abierta, setAbierta] = useState(false);

  return (
    <View style={{ padding: 24, gap: 12, alignItems: 'center' }}>
      <Image source={{ uri: '/img/monturas/cristal/n1.webp' }} style={{ width: 160, height: 160 }} accessibilityLabel="Vatio, el lince de cristal" />
      <Pressable onPress={() => setAbierta(true)}>
        <Text>Ver de cerca</Text>
      </Pressable>
      <Modal visible={abierta} onRequestClose={() => setAbierta(false)} transparent>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000a' }}>
          <Text style={{ color: 'white' }}>Vatio duerme</Text>
          <Pressable onPress={() => setAbierta(false)}>
            <Text style={{ color: '#67e8f9' }}>Cerrar</Text>
          </Pressable>
        </View>
      </Modal>
    </View>
  );
}
```

### ¿Para qué sirve?

Fotos, listas largas, ventanas de confirmación y ruedas de carga están en casi todas las apps. Con estas cuatro piezas armás la mayoría de las pantallas.

### Errores habituales

**Esqueleto: `Image` sin importar.** El compilador dice que no existe.

**Una imagen sin `width` y `height`.** No se ve.

**Algo largo en un `View`.** Se corta: usá `ScrollView`.

**Un `Modal` sin `onRequestClose`.** En Android, el botón atrás no lo cierra.

### Referencias

- [Image](https://reactnative.dev/docs/image) (en inglés).
- [ScrollView](https://reactnative.dev/docs/scrollview) (en inglés).
- [Modal](https://reactnative.dev/docs/modal) (en inglés).
- [ActivityIndicator](https://reactnative.dev/docs/activityindicator) (en inglés).

### Micro-misión R01-N04-P1 · La foto de Vatio

```meta
lugar: La Isla de los Telares, al atardecer
personajes: Vex, Gheco, Vatio
carta: Image | source={{ uri: '…' }} · con width y height · accessibilityLabel: lo que dice el lector de pantalla
recompensa: xp 10, oro 10
```

#### Escena
Vatio se acurruca al lado de un telar, con la luz del atardecer en el cristal. Vex quiere guardarlo en el espejo.

#### Gheco sugiere
`Image` muestra una imagen. La dirección va en `source`, siempre con un tamaño, y con `accessibilityLabel` (lo que dice el lector de pantalla a quien no ve):

```tsx
<Image
  source={{ uri: '/img/monturas/cristal/n1.webp' }}
  style={{ width: 160, height: 160 }}
  accessibilityLabel="Vatio, el lince de cristal"
/>
```

#### Desafío
Mostrá la foto de Vatio, de 160 × 160, con su descripción.

#### Pasos
1. Importá `Image` de `'react-native'`.
2. En lugar del comentario, escribí la `Image` de arriba.
3. Tocá **Ejecutar**.

#### Estado
```
accesible
```

#### Código inicial
```tsx
import { View, Text } from 'react-native';

export default function App() {
  return (
    <View style={{ padding: 24, gap: 12, alignItems: 'center' }}>
      {/* acá, la foto de Vatio */}
      <Text>Vatio, al atardecer</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
accesible: imagen "Vatio, el lince de cristal"
```

#### Solución
```tsx
import { View, Text, Image } from 'react-native';

export default function App() {
  return (
    <View style={{ padding: 24, gap: 12, alignItems: 'center' }}>
      <Image
        source={{ uri: '/img/monturas/cristal/n1.webp' }}
        style={{ width: 160, height: 160 }}
        accessibilityLabel="Vatio, el lince de cristal"
      />
      <Text>Vatio, al atardecer</Text>
    </View>
  );
}
```

#### Al superarla
Vatio aparece en el espejo, chiquito, con los mechones de luz en las orejas. El de verdad abre un ojo, se mira en el espejo y lo vuelve a cerrar, satisfecho.

#### Imagen
- La Isla de los Telares al atardecer; Vatio (lince de cristal con vetas de neón celeste y mechones de luz en las orejas) acurrucado al lado de un telar.
- El espejo de Vex muestra la foto de Vatio.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho, chaqueta obsidiana) y Gheco.

### Micro-misión R01-N04-P2 · La foto que no se ve

```meta
lugar: La Isla de los Telares, al atardecer
personajes: Vex, Gheco, Ola
criatura: esqueleto
carta: Sin tamaño no se ve | una imagen de afuera no sabe cuánto mide · width y height siempre · resizeMode: 'cover' o 'contain'
recompensa: xp 10, oro 10
```

#### Escena
Ola puso la foto de Vatio en su espejo, pero no se ve nada. Un esqueleto de coral se asoma por el borde, burlón.

#### Gheco sugiere
Una imagen que viene de una dirección no sabe cuánto mide hasta que llega: **sin `width` y `height` no se ve**. Además, `resizeMode` dice cómo entra en su cuadro: `'cover'` lo llena y recorta, `'contain'` la muestra entera:

```tsx
style={{ width: 200, height: 120 }}
resizeMode="contain"
```

#### Desafío
Hacé que la foto se vea entera en un cuadro de 200 × 120.

#### Pasos
1. En el estilo de la `Image`, agregá `width: 200, height: 120`.
2. Agregale `resizeMode="contain"`.
3. Tocá **Ejecutar**.

#### Estado
```
estilo #foto { width }
estilo #foto { height }
```

#### Código inicial
```tsx
import { View, Image } from 'react-native';

export default function App() {
  return (
    <View style={{ padding: 24, alignItems: 'center' }}>
      <Image nativeID="foto" source={{ uri: '/img/monturas/cristal/n1.webp' }} style={{ borderRadius: 12 }} accessibilityLabel="Vatio, el lince de cristal" />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
estilo #foto { width }: 200px
estilo #foto { height }: 120px
```

#### Solución
```tsx
import { View, Image } from 'react-native';

export default function App() {
  return (
    <View style={{ padding: 24, alignItems: 'center' }}>
      <Image nativeID="foto" source={{ uri: '/img/monturas/cristal/n1.webp' }} style={{ width: 200, height: 120, borderRadius: 12 }} resizeMode="contain" accessibilityLabel="Vatio, el lince de cristal" />
    </View>
  );
}
```

#### Al superarla
La foto aparece, entera, sin recortar las orejas. El esqueleto se deshace en polvo de coral.

#### Imagen
- El espejo de Ola muestra la foto de Vatio entera, con bordes redondeados.
- Ola (chica de 10 años, buzo de lana naranja cerrado, gorro con pompón) festeja; un esqueleto de coral blanco que se deshace en polvo.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R01-N04-P3 · Todas las redes

```meta
lugar: La Isla de los Telares, al atardecer
personajes: Vex, Gheco, Reacta
carta: ScrollView | una caja que se desliza · en un View, lo largo se corta · onScroll con scrollEventThrottle para saber cuánto
recompensa: xp 10, oro 10
```

#### Escena
Reacta tiene treinta redes colgadas en la isla. En el espejo se ven las primeras doce y las demás quedan cortadas abajo.

#### Gheco sugiere
En un celular, lo que no entra **se corta**: la pantalla no se desliza sola. `ScrollView` es una caja que se desliza con el dedo. Para saber cuánto se deslizó, `onScroll` (con `scrollEventThrottle`, que dice cada cuánto avisar):

```tsx
<ScrollView onScroll={(e) => setY(e.nativeEvent.contentOffset.y)} scrollEventThrottle={16}>
```

#### Desafío
Hacé que la lista de redes se pueda deslizar.

#### Pasos
1. Importá `ScrollView` de `'react-native'`.
2. Cambiá el `View` de la lista (el que tiene `nativeID="lista"`) por un `ScrollView`, y pasale el `onScroll` y el `scrollEventThrottle` de arriba.
3. Tocá **Ejecutar**: el dedo desliza 300 para abajo.

#### Eventos
```
deslizar abajo 300
```

#### Estado
```
#y
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text } from 'react-native';

const REDES = Array.from({ length: 30 }, (_, i) => `Red ${i + 1}`);

export default function App() {
  const [y, setY] = useState(0);

  return (
    <View style={{ flex: 1 }}>
      <Text nativeID="y" style={{ padding: 8, fontWeight: 'bold' }}>Deslizaste {Math.round(y)}</Text>
      <View nativeID="lista" style={{ flex: 1 }}>
        {REDES.map((red) => (
          <Text key={red} style={{ padding: 16, borderBottomWidth: 1, borderColor: '#e2e8f0' }}>{red}</Text>
        ))}
      </View>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#y: Deslizaste 300
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, ScrollView } from 'react-native';

const REDES = Array.from({ length: 30 }, (_, i) => `Red ${i + 1}`);

export default function App() {
  const [y, setY] = useState(0);

  return (
    <View style={{ flex: 1 }}>
      <Text nativeID="y" style={{ padding: 8, fontWeight: 'bold' }}>Deslizaste {Math.round(y)}</Text>
      <ScrollView nativeID="lista" style={{ flex: 1 }} onScroll={(e) => setY(e.nativeEvent.contentOffset.y)} scrollEventThrottle={16}>
        {REDES.map((red) => (
          <Text key={red} style={{ padding: 16, borderBottomWidth: 1, borderColor: '#e2e8f0' }}>{red}</Text>
        ))}
      </ScrollView>
    </View>
  );
}
```

#### Al superarla
Las redes pasan bajo el dedo de Vex, una tras otra, hasta la treinta. Reacta las cuenta en voz baja, para ver si falta alguna.

#### Imagen
- Treinta redes de luz colgadas en postes por toda la isla, en fila hasta perderse de vista.
- Reacta (araña de cristal celeste, redondeada y amable, ojos grandes como anteojos, patas como agujas de tejer) las cuenta.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) desliza el espejo con el dedo; Gheco.

### Micro-misión R01-N04-P4 · De costado

```meta
lugar: La Isla de los Telares, al atardecer
personajes: Vex, Gheco, Mareo
carta: horizontal | <ScrollView horizontal> · se desliza de costado · contentOffset.x dice cuánto
recompensa: xp 10, oro 10, monedas 5
```

#### Escena
Mareo quiere una fila de colores para elegir el hilo, que se deslice de costado como un carrusel.

#### Gheco sugiere
`ScrollView` con `horizontal` se desliza **de costado**. Lo deslizado de costado está en `contentOffset.x`:

```tsx
<ScrollView horizontal onScroll={(e) => setX(e.nativeEvent.contentOffset.x)} scrollEventThrottle={16}>
```

#### Desafío
Hacé que la fila de colores se deslice de costado.

#### Pasos
1. Agregale `horizontal` al `ScrollView`.
2. En el `onScroll`, guardá `e.nativeEvent.contentOffset.x` (en lugar de `y`).
3. Tocá **Ejecutar**: el dedo desliza 200 a la derecha.

#### Eventos
```
deslizar derecha 200
```

#### Estado
```
#x
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, ScrollView } from 'react-native';

const COLORES = ['rojo', 'naranja', 'amarillo', 'verde', 'celeste', 'azul', 'violeta', 'rosa', 'blanco', 'negro'];

export default function App() {
  const [x, setX] = useState(0);

  return (
    <View style={{ paddingVertical: 24, gap: 12 }}>
      <Text nativeID="x" style={{ paddingHorizontal: 16 }}>Deslizaste {Math.round(x)}</Text>
      <ScrollView onScroll={(e) => setX(e.nativeEvent.contentOffset.y)} scrollEventThrottle={16} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
        {COLORES.map((color) => (
          <Text key={color} style={{ width: 96, padding: 16, borderRadius: 8, backgroundColor: '#e2e8f0', textAlign: 'center' }}>{color}</Text>
        ))}
      </ScrollView>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#x: Deslizaste 200
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, ScrollView } from 'react-native';

const COLORES = ['rojo', 'naranja', 'amarillo', 'verde', 'celeste', 'azul', 'violeta', 'rosa', 'blanco', 'negro'];

export default function App() {
  const [x, setX] = useState(0);

  return (
    <View style={{ paddingVertical: 24, gap: 12 }}>
      <Text nativeID="x" style={{ paddingHorizontal: 16 }}>Deslizaste {Math.round(x)}</Text>
      <ScrollView horizontal onScroll={(e) => setX(e.nativeEvent.contentOffset.x)} scrollEventThrottle={16} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
        {COLORES.map((color) => (
          <Text key={color} style={{ width: 96, padding: 16, borderRadius: 8, backgroundColor: '#e2e8f0', textAlign: 'center' }}>{color}</Text>
        ))}
      </ScrollView>
    </View>
  );
}
```

#### Al superarla
Los colores pasan de costado como un carrusel. Mareo frena en el violeta, lo toca y dice: —Este. (No pasa nada, pero él está contento.)

#### Imagen
- Un espejo con una fila de cuadrados de colores que se desliza de costado, como un carrusel.
- Mareo (chico de 10 años, buzo de lana verde cerrado, gorro con pompón) desliza con el dedo.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R01-N04-P5 · La red de cerca

```meta
lugar: La Isla de los Telares, al atardecer
personajes: Vex, Gheco, Reacta
carta: Modal | visible={abierta} · onRequestClose: lo que hace atrás en Android · transparent para ver lo de abajo
recompensa: xp 10, oro 10
```

#### Escena
Reacta quiere que, al tocar una red, se abra una ventanita encima para verla de cerca. Y que se cierre con el botón **atrás** del celular.

#### Gheco sugiere
`Modal` es una ventana que se abre **encima** de todo. Se muestra cuando `visible` es `true`. `onRequestClose` es lo que pasa cuando tocan **atrás** en Android (casi siempre, cerrarla):

```tsx
<Modal visible={abierta} onRequestClose={() => setAbierta(false)} transparent>
  …
</Modal>
```

#### Desafío
Hacé que la ventana se abra al tocar la red y se cierre con atrás.

#### Pasos
1. Al `Modal`, pasale `visible={abierta}` y `onRequestClose={() => setAbierta(false)}`.
2. Tocá **Ejecutar**: se abre la red y se toca atrás.

#### Eventos
```
tocar #red
atrás
```

#### Estado
```
#estado
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable, Modal } from 'react-native';

export default function App() {
  const [abierta, setAbierta] = useState(false);
  const [veces, setVeces] = useState(0);

  function abrir() {
    setAbierta(true);
    setVeces(veces + 1);
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable testID="red" onPress={abrir} style={{ padding: 16, backgroundColor: '#164e63', borderRadius: 8 }}>
        <Text style={{ color: 'white' }}>La red del atardecer</Text>
      </Pressable>
      <Text nativeID="estado">{abierta ? 'Abierta' : 'Cerrada'} (la abriste {veces} vez)</Text>
      <Modal transparent>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000a' }}>
          <Text style={{ color: 'white', fontSize: 20 }}>La red, de cerca</Text>
        </View>
      </Modal>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#estado: Cerrada (la abriste 1 vez)
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable, Modal } from 'react-native';

export default function App() {
  const [abierta, setAbierta] = useState(false);
  const [veces, setVeces] = useState(0);

  function abrir() {
    setAbierta(true);
    setVeces(veces + 1);
  }

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Pressable testID="red" onPress={abrir} style={{ padding: 16, backgroundColor: '#164e63', borderRadius: 8 }}>
        <Text style={{ color: 'white' }}>La red del atardecer</Text>
      </Pressable>
      <Text nativeID="estado">{abierta ? 'Abierta' : 'Cerrada'} (la abriste {veces} vez)</Text>
      <Modal visible={abierta} onRequestClose={() => setAbierta(false)} transparent>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000a' }}>
          <Text style={{ color: 'white', fontSize: 20 }}>La red, de cerca</Text>
        </View>
      </Modal>
    </View>
  );
}
```

#### Al superarla
La red se abre grande, encima de todo, con cada punto de luz a la vista. Vex toca atrás y vuelve a la isla. Reacta aplaude con cuatro patas.

#### Imagen
- Una ventana de luz abierta encima del espejo, con una red tejida vista de cerca, punto por punto.
- Reacta (araña de cristal celeste, redondeada y amable, ojos grandes como anteojos, patas como agujas de tejer) aplaude con cuatro patas.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R01-N04-P6 · La ruedita del telar

```meta
lugar: La Isla de los Telares, al anochecer
personajes: Vex, Gheco, Reacta
carta: ActivityIndicator | la ruedita que gira mientras algo carga · {cargando ? <ActivityIndicator /> : …} · size y color
recompensa: xp 15, oro 10, monedas 5
```

#### Escena
Cuando Reacta teje una red grande, el espejo tarda un segundo y se queda en blanco. Vex quiere que, mientras tanto, gire una ruedita.

#### Gheco sugiere
`ActivityIndicator` es la ruedita que gira mientras algo carga. Se muestra según el estado:

```tsx
{cargando ? <ActivityIndicator size="large" color="#22d3ee" /> : <Text>Lista</Text>}
```

El `useEffect` de este código espera un segundo (con `setTimeout`) y pone `cargando` en `false`, como si la red hubiera llegado.

#### Desafío
Mostrá la ruedita mientras carga y el texto cuando termina.

#### Pasos
1. Importá `ActivityIndicator` de `'react-native'`.
2. En lugar de `___`, escribí `<ActivityIndicator size="large" color="#22d3ee" />`.
3. Tocá **Ejecutar**: se espera un segundo y medio.

#### Eventos
```
esperar 1500
```

#### Estado
```
#red
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { View, Text } from 'react-native';

export default function App() {
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const espera = setTimeout(() => setCargando(false), 1000);
    return () => clearTimeout(espera);
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      {cargando ? ___ : <Text nativeID="red" style={{ fontSize: 20 }}>La red está lista</Text>}
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
#red: La red está lista
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';

export default function App() {
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const espera = setTimeout(() => setCargando(false), 1000);
    return () => clearTimeout(espera);
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      {cargando ? <ActivityIndicator size="large" color="#22d3ee" /> : <Text nativeID="red" style={{ fontSize: 20 }}>La red está lista</Text>}
    </View>
  );
}
```

#### Al superarla
La ruedita gira un segundo y aparece la red. Reacta mira el espejo de Vex: el marco, el vidrio, las fotos, las listas, las ventanas. —Ya muestra de verdad —dice—. Mañana, el Gólem.

#### Imagen
- La Isla de los Telares al anochecer, con las redes de luz brillando más fuerte.
- El espejo de Vex muestra una ruedita celeste que gira.
- Reacta (araña de cristal celeste, redondeada y amable, ojos grandes como anteojos, patas como agujas de tejer) mira el espejo.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

## R01-N05 · Jefe: el Gólem de Cristal

```meta
tipo: jefe
padre: R01-N04
precio: 10
criatura: dragon
insignia: Hilo del Gólem
insignia_descripcion: Acomodaste al Gólem de Cristal pedazo por pedazo: tu espejo respeta los bordes, gira y muestra.
temas: rn.pantalla, rn.flexbox, rn.media
usa: react.native, react.estado
```

### Crónica

Al amanecer, el puente que sale de la isla está tapado. Encima hay un **gigante hecho de espejos rotos**, encastrados mal: los pedazos se le salen por los bordes, se le meten debajo de la barra de arriba, y cuando se da vuelta, se le amontonan todos de un lado. Es el **Gólem de Cristal**.

—No es malo —dice Reacta, preocupada—. Está mal tejido. Cada vez que alguien hace un espejo sin pensar en los bordes, se le suma un pedazo. Acomodalo, pedazo por pedazo.

### Objetivos

- Juntar todo lo de la Isla de los Telares en una sola pantalla: zona segura, girar, Flexbox, imágenes, scroll y ventanas.

### Antes de empezar

- Los cuatro nodos de la Isla de los Telares.

### Explicación

#### Pedazo por pedazo
El Gólem es una pantalla entera con un error en cada parte. En cada micro-misión se acomoda uno:

1. el cartel debajo de la barra (zona segura);
2. los pedazos que se amontonan al girar (`useWindowDimensions`);
3. la fila que se sale de la pantalla (`flexWrap`);
4. la imagen que no se ve (tamaño y descripción);
5. la ventana que no se cierra con atrás (`Modal`).

### Código de ejemplo

```tsx
import { View, Text, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

export default function Golem() {
  const { width, height } = useWindowDimensions();
  const horizontal = width > height;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, padding: 16 }}>
        <Text>El Gólem está {horizontal ? 'acostado' : 'parado'}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Text>pedazo</Text>
          <Text>pedazo</Text>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
```

### ¿Para qué sirve?

Una app de verdad tiene todo esto a la vez. Acomodar una pantalla entera, pieza por pieza, es lo que se hace todos los días.

### Errores habituales

**Arreglar todo de golpe.** Un pedazo por vez, ejecutando después de cada cambio.

### Referencias

- [Diseñar para pantallas distintas (Expo)](https://docs.expo.dev/develop/user-interface/safe-areas/) (en inglés).

### Micro-misión R01-N05-P1 · El pedazo de arriba

```meta
lugar: El puente de la Isla de los Telares, al amanecer
personajes: Vex, Gheco, Reacta
criatura: dragon
carta: Zona segura | SafeAreaProvider + SafeAreaView · el primer pedazo del Gólem
recompensa: xp 15, oro 10
```

#### Escena
La cabeza del Gólem es un cartel que se le mete debajo de la barra de arriba. Cada vez que lo intenta leer, Vex ve solo la mitad.

#### Gheco sugiere
Es la zona segura (R01-N01): `SafeAreaView` de `'react-native-safe-area-context'`, con su `SafeAreaProvider` afuera.

#### Desafío
Acomodá la cabeza del Gólem adentro de la zona segura.

#### Pasos
1. Importá `SafeAreaProvider` y `SafeAreaView` de `'react-native-safe-area-context'`.
2. Cambiá el `View` de afuera por un `SafeAreaView` y envolvé todo en un `SafeAreaProvider`.
3. Tocá **Ejecutar**.

#### Estado
```
estilo #golem { padding-top }
#cabeza
```

#### Código inicial
```tsx
import { View, Text } from 'react-native';

export default function App() {
  return (
    <View nativeID="golem" style={{ flex: 1, backgroundColor: '#1e1b4b' }}>
      <Text nativeID="cabeza" style={{ fontSize: 24, color: '#c4b5fd' }}>El Gólem de Cristal</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
estilo #golem { padding-top }: 32px
#cabeza: El Gólem de Cristal
```

#### Solución
```tsx
import { Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView nativeID="golem" style={{ flex: 1, backgroundColor: '#1e1b4b' }}>
        <Text nativeID="cabeza" style={{ fontSize: 24, color: '#c4b5fd' }}>El Gólem de Cristal</Text>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
```

#### Al superarla
El pedazo de la cabeza se acomoda con un *clic* de vidrio. El Gólem parpadea, sorprendido, y por primera vez se le ven los dos ojos.

#### Imagen
- El puente de cuerda de la Isla de los Telares al amanecer, tapado por el Gólem de Cristal: un gigante hecho de espejos rotos encastrados mal, con pedazos que se le salen por los bordes.
- Su cabeza, un espejo que se acomoda con un destello.
- Reacta (araña de cristal celeste, redondeada y amable, ojos grandes como anteojos, patas como agujas de tejer), preocupada.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho, chaqueta obsidiana) y Gheco.

### Micro-misión R01-N05-P2 · Los pedazos que se amontonan

```meta
lugar: El puente de la Isla de los Telares
personajes: Vex, Gheco, Reacta
criatura: dragon
carta: Girar | useWindowDimensions adentro de la pieza · horizontal = width > height · fila acostado, columna parado
recompensa: xp 15, oro 10
```

#### Escena
El Gólem se da vuelta y los pedazos de su pecho se le amontonan de un lado: sigue usando la medida que tenía al despertarse.

#### Gheco sugiere
Es `Dimensions.get` afuera de la pieza (R01-N02-P4): la medida queda vieja. Con `useWindowDimensions` adentro, el Gólem se entera del giro.

#### Desafío
Hacé que los pedazos queden en fila cuando el Gólem está acostado.

#### Pasos
1. Borrá la línea de `Dimensions.get`.
2. Adentro de `App`, leé `width` y `height` con `useWindowDimensions()`.
3. Tocá **Ejecutar**: el espejo se gira.

#### Eventos
```
girar
```

#### Estado
```
estilo #pecho { flex-direction }
```

#### Código inicial
```tsx
import { View, Text, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export default function App() {
  const horizontal = width > height;

  return (
    <View nativeID="pecho" style={{ flex: 1, padding: 16, gap: 8, flexDirection: horizontal ? 'row' : 'column' }}>
      <Text style={{ flex: 1, backgroundColor: '#c4b5fd', padding: 8 }}>Pedazo 1</Text>
      <Text style={{ flex: 1, backgroundColor: '#a5b4fc', padding: 8 }}>Pedazo 2</Text>
      <Text style={{ flex: 1, backgroundColor: '#93c5fd', padding: 8 }}>Pedazo 3</Text>
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
estilo #pecho { flex-direction }: row
```

#### Solución
```tsx
import { View, Text, useWindowDimensions } from 'react-native';

export default function App() {
  const { width, height } = useWindowDimensions();
  const horizontal = width > height;

  return (
    <View nativeID="pecho" style={{ flex: 1, padding: 16, gap: 8, flexDirection: horizontal ? 'row' : 'column' }}>
      <Text style={{ flex: 1, backgroundColor: '#c4b5fd', padding: 8 }}>Pedazo 1</Text>
      <Text style={{ flex: 1, backgroundColor: '#a5b4fc', padding: 8 }}>Pedazo 2</Text>
      <Text style={{ flex: 1, backgroundColor: '#93c5fd', padding: 8 }}>Pedazo 3</Text>
    </View>
  );
}
```

#### Al superarla
El Gólem se da vuelta y los pedazos del pecho se reparten parejo, uno al lado del otro. Se mira, sorprendido, y se da vuelta de nuevo, para probar.

#### Imagen
- El Gólem de Cristal (gigante de espejos rotos) acostado de costado sobre el puente, con los pedazos del pecho ordenados en fila.
- Reacta (araña de cristal celeste, redondeada y amable, ojos grandes como anteojos) lo mira.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R01-N05-P3 · Los brazos que se salen

```meta
lugar: El puente de la Isla de los Telares
personajes: Vex, Gheco, Mareo, Ola
criatura: dragon
carta: Doblar | flexWrap: 'wrap' y gap · lo que no entra baja · los brazos del Gólem, en grilla
recompensa: xp 15, oro 10, monedas 5
```

#### Escena
Los brazos del Gólem son una fila de espejitos que se salen del puente. Mareo y Ola, desde la orilla, le gritan instrucciones contradictorias.

#### Gheco sugiere
Es una fila que no se dobla (R01-N03-P3): con `flexWrap: 'wrap'` los que no entran bajan, y `gap` los separa.

#### Desafío
Hacé que los espejitos de los brazos se doblen en grilla.

#### Pasos
1. En el estilo `brazos`, agregá `flexWrap: 'wrap'` y `gap: 8`.
2. Tocá **Ejecutar**.

#### Estado
```
estilo #brazos { flex-wrap }
```

#### Código inicial
```tsx
import { View, Text, StyleSheet } from 'react-native';

const ESPEJITOS = Array.from({ length: 9 }, (_, i) => i + 1);

export default function App() {
  return (
    <View nativeID="brazos" style={estilos.brazos}>
      {ESPEJITOS.map((n) => (
        <Text key={n} style={estilos.espejito}>{n}</Text>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  brazos: { flexDirection: 'row', padding: 16 },
  espejito: { width: 96, height: 64, textAlign: 'center', lineHeight: 64, backgroundColor: '#c4b5fd', borderRadius: 8 },
});
```

#### Salida esperada
```
── Estado ──
estilo #brazos { flex-wrap }: wrap
```

#### Solución
```tsx
import { View, Text, StyleSheet } from 'react-native';

const ESPEJITOS = Array.from({ length: 9 }, (_, i) => i + 1);

export default function App() {
  return (
    <View nativeID="brazos" style={estilos.brazos}>
      {ESPEJITOS.map((n) => (
        <Text key={n} style={estilos.espejito}>{n}</Text>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  brazos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 16 },
  espejito: { width: 96, height: 64, textAlign: 'center', lineHeight: 64, backgroundColor: '#c4b5fd', borderRadius: 8 },
});
```

#### Al superarla
Los brazos del Gólem se pliegan en grilla, prolijos, de a tres. Mareo y Ola se callan por primera vez en el día.

#### Imagen
- El Gólem de Cristal con los brazos plegados en una grilla de espejitos de a tres.
- Mareo y Ola (mellizos de 10 años, buzos de lana verde y naranja, gorros con pompón) miran desde la orilla, con la boca abierta.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R01-N05-P4 · El ojo que no se ve

```meta
lugar: El puente de la Isla de los Telares
personajes: Vex, Gheco, Reacta
criatura: dragon
carta: Image | width y height siempre · accessibilityLabel para quien no ve · el ojo del Gólem
recompensa: xp 15, oro 10
```

#### Escena
En el centro del pecho, el Gólem tiene un espejo que debería mostrar el mar. Pero está vacío: la imagen no tiene tamaño ni descripción.

#### Gheco sugiere
Es la imagen que no se ve (R01-N04-P2): necesita `width` y `height`, y `accessibilityLabel` para el lector de pantalla.

#### Desafío
Hacé que el ojo del Gólem se vea, de 200 × 120, con la descripción *El mar del Archipiélago*.

#### Pasos
1. Al estilo de la `Image`, sumale `width: 200, height: 120`.
2. Agregale `accessibilityLabel="El mar del Archipiélago"`.
3. Tocá **Ejecutar**.

#### Estado
```
estilo #ojo { width }
accesible
```

#### Código inicial
```tsx
import { View, Image } from 'react-native';

export default function App() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1e1b4b' }}>
      <Image nativeID="ojo" source={{ uri: '/img/mundos/puerto/mapa.webp' }} style={{ borderRadius: 16 }} />
    </View>
  );
}
```

#### Salida esperada
```
── Estado ──
estilo #ojo { width }: 200px
accesible: imagen "El mar del Archipiélago"
```

#### Solución
```tsx
import { View, Image } from 'react-native';

export default function App() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1e1b4b' }}>
      <Image nativeID="ojo" source={{ uri: '/img/mundos/puerto/mapa.webp' }} style={{ width: 200, height: 120, borderRadius: 16 }} accessibilityLabel="El mar del Archipiélago" />
    </View>
  );
}
```

#### Al superarla
El espejo del pecho del Gólem se llena de mar. El gigante se lo mira, quieto, como si fuera la primera vez que ve algo lindo.

#### Imagen
- El Gólem de Cristal con un espejo encendido en el centro del pecho, que muestra el mar.
- Reacta (araña de cristal celeste, redondeada y amable, ojos grandes como anteojos) sonríe.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho) y Gheco.

### Micro-misión R01-N05-P5 · El Gólem acomodado

```meta
lugar: El puente de la Isla de los Telares
personajes: Vex, Gheco, Reacta, Mareo, Ola, Anselmo
criatura: dragon
carta: Todo junto | zona segura, girar, Flexbox, imagen y Modal · onRequestClose para que atrás cierre
recompensa: xp 25, oro 20, monedas 5
item: Esquirla Quieta
```

#### Escena
Queda un solo pedazo: una ventana en la frente del Gólem que se abre al tocarla y no se cierra nunca. Cada vez que alguien la toca, el Gólem se queda trabado.

#### Gheco sugiere
Es el `Modal` sin `onRequestClose` (R01-N04-P5): en Android, el botón **atrás** no lo cierra. Pasale `onRequestClose={() => setAbierta(false)}`.

#### Desafío
Hacé que la ventana de la frente se cierre con atrás.

#### Pasos
1. Al `Modal`, agregale `onRequestClose={() => setAbierta(false)}`.
2. Tocá **Ejecutar**: se abre la ventana y se toca atrás.

#### Eventos
```
tocar #frente
atrás
```

#### Estado
```
#ventana
```

#### Código inicial
```tsx
import { useState } from 'react';
import { View, Text, Pressable, Modal } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

export default function App() {
  const [abierta, setAbierta] = useState(false);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, padding: 16, gap: 12, backgroundColor: '#1e1b4b' }}>
        <Pressable testID="frente" onPress={() => setAbierta(true)} style={{ padding: 16, borderRadius: 8, backgroundColor: '#4c1d95' }}>
          <Text style={{ color: 'white' }}>La frente del Gólem</Text>
        </Pressable>
        <Text nativeID="ventana" style={{ color: '#c4b5fd' }}>{abierta ? 'La ventana sigue abierta' : 'La ventana está cerrada'}</Text>
        <Modal visible={abierta} transparent>
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000a' }}>
            <Text style={{ color: 'white', fontSize: 20 }}>Gracias por acomodarme</Text>
          </View>
        </Modal>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
```

#### Salida esperada
```
── Estado ──
#ventana: La ventana está cerrada
```

#### Solución
```tsx
import { useState } from 'react';
import { View, Text, Pressable, Modal } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

export default function App() {
  const [abierta, setAbierta] = useState(false);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, padding: 16, gap: 12, backgroundColor: '#1e1b4b' }}>
        <Pressable testID="frente" onPress={() => setAbierta(true)} style={{ padding: 16, borderRadius: 8, backgroundColor: '#4c1d95' }}>
          <Text style={{ color: 'white' }}>La frente del Gólem</Text>
        </Pressable>
        <Text nativeID="ventana" style={{ color: '#c4b5fd' }}>{abierta ? 'La ventana sigue abierta' : 'La ventana está cerrada'}</Text>
        <Modal visible={abierta} onRequestClose={() => setAbierta(false)} transparent>
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000a' }}>
            <Text style={{ color: 'white', fontSize: 20 }}>Gracias por acomodarme</Text>
          </View>
        </Modal>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
```

#### Al superarla
La ventana de la frente se abre, dice *Gracias por acomodarme*, y se cierra. El Gólem se queda quieto, prolijo, con todos los pedazos en su lugar. Despacio, se corre del puente y se planta en la entrada de la isla, como un portón.

Reacta se acerca a Vex y teje, en el marco de su espejo, un hilo largo y brillante: **el vidrio**. El espejo deja de ser un marco vacío. —Ahora tu espejo muestra —dice—. Seguí al Mercado Flotante: ahí vas a aprender a tocarlo.

Desde la otra orilla, Mareo y Ola saludan con la red. Y del otro lado del mar, en el faro, Anselmo prende la luz dos veces, como diciendo *bien*.

#### Imagen
- El Gólem de Cristal acomodado, prolijo, plantado como un portón en la entrada de la isla; el puente libre detrás.
- Reacta (araña de cristal celeste, redondeada y amable, ojos grandes como anteojos, patas como agujas de tejer) teje un hilo largo y brillante en el espejo de Vex, que ahora tiene vidrio.
- Mareo y Ola (mellizos de 10 años, buzos de lana verde y naranja, gorros con pompón) saludan con una red desde la orilla; a lo lejos, el faro de Anselmo encendido.
- Vex (androide de vitral, capa de neón, hueco oscuro en el pecho, chaqueta obsidiana) y Gheco.
